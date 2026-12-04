// Serveur local du trieur : liste les projets git du poste et lance l'agent d'audit (../audit.sh).
// Écoute uniquement sur 127.0.0.1 : il expose des chemins locaux et lance des commandes.
import { createServer } from 'node:http';
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn, execFile } from 'node:child_process';
import { homedir } from 'node:os';
import { join, extname, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompressSync, gzipSync, constants as zlib } from 'node:zlib';

const run = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const agentDir = join(here, '..');
const repoRoot = join(agentDir, '..');
// L'analyse utilise l'agent de l'équipe (agent/audit.py, branche main) ; rapports des projets du poste rangés à part.
const AUDIT = join(repoRoot, 'agent', 'audit.py');
const reportPath = (name) => join(agentDir, 'rapports', name, 'report.md');
// En démo, le rapport affiché est celui de l'équipe sur le dépôt d'échauffement.
const DEMO_REPORT = join(repoRoot, 'reports', 'audit-00-echauffement', 'report.md');
// Dépôts du hackathon clonés dans targets/ (ignoré par git) : affichés en tête du trieur.
const HACKATHON_DIR = join(repoRoot, 'targets');
// Rapport le plus récent : celui lancé depuis le trieur, sinon celui commité par l'équipe dans reports/.
const teamReport = (name) => join(repoRoot, 'reports', name, 'report.md');
const latestReport = (name) => (existsSync(reportPath(name)) ? reportPath(name) : teamReport(name));
const reportFor = (proj, url) => (url.searchParams.has('demo') ? DEMO_REPORT : latestReport(proj.name));
const PORT = Number(process.env.PORT ?? 4173);
// Dossiers parcourus, surchargeables : PROJECT_ROOTS="~/code:~/TEK"
const ROOTS = (process.env.PROJECT_ROOTS ?? '~/code:~/TEK')
  .split(':').map((p) => p.replace(/^~/, homedir()));
const MAX_DEPTH = 4;
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'vendor', '.next', 'Library', 'targets']);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.png': 'image/png' };

async function findRepos(dir, depth, out) {
  if (depth > MAX_DEPTH) return;
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  if (entries.some((e) => e.name === '.git')) { out.push(dir); return; }
  await Promise.all(entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !SKIP.has(e.name))
    .map((e) => findRepos(join(dir, e.name), depth + 1, out)));
}

async function describe(path) {
  const has = (f) => existsSync(join(path, f));
  const stack = [];
  if (has('package.json')) {
    try {
      const pkg = JSON.parse(await readFile(join(path, 'package.json'), 'utf8'));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      for (const [k, label] of [['next', 'Next'], ['react', 'React'], ['vue', 'Vue'], ['express', 'Express'],
        ['@nestjs/core', 'NestJS'], ['vite', 'Vite'], ['three', 'Three']]) if (deps[k]) stack.push(label);
      if (!stack.length) stack.push('Node');
    } catch { stack.push('Node'); }
  }
  if (has('requirements.txt') || has('pyproject.toml')) stack.push('Python');
  if (has('Cargo.toml')) stack.push('Rust');
  if (has('go.mod')) stack.push('Go');
  if (has('Dockerfile') || has('docker-compose.yml')) stack.push('Docker');
  if (has('index.html') && !stack.length) stack.push('HTML');
  let lastCommit = null;
  try {
    const { stdout } = await run('git', ['-C', path, 'log', '-1', '--format=%cI'], { timeout: 3000 });
    lastCommit = stdout.trim() || null;
  } catch { /* dépôt sans commit */ }
  return { name: basename(path), path: path.replace(homedir(), '~'), stack, lastCommit, hasReport: existsSync(latestReport(basename(path))) };
}

// Constats du rapport (findings.json à côté de report.md), triés par sévérité. Secrets déjà masqués par l'agent.
async function loadFindings(reportFile) {
  try {
    const { findings } = JSON.parse(await readFile(join(dirname(reportFile), 'findings.json'), 'utf8'));
    const rank = { critique: 0, majeure: 1, mineure: 2 };
    return findings.slice().sort((a, b) => rank[a.severity] - rank[b.severity]);
  } catch { return []; }
}

// URL https du dépôt GitHub (remote origin), pour préremplir une issue. null si le dépôt n'est pas sur GitHub.
async function githubUrl(path) {
  try {
    const { stdout } = await run('git', ['-C', path, 'remote', 'get-url', 'origin'], { timeout: 3000 });
    const m = stdout.trim().match(/github\.com[:/]([^/]+)\/(.+?)(\.git)?$/);
    return m ? `https://github.com/${m[1]}/${m[2]}` : null;
  } catch { return null; }
}

// Environnement sans les variables d'un Claude Code parent (app desktop), qui détournent l'auth du CLI claude.
const cleanEnv = () => Object.fromEntries(Object.entries(process.env)
  .filter(([k]) => !/^(CLAUDECODE|CLAUDE_CODE_|CLAUDE_AGENT_SDK_|ANTHROPIC_BASE_URL$)/.test(k)));

let projects = [];
let scanning = null;
async function scan() {
  const found = [];
  const hackathon = [];
  await Promise.all([findRepos(HACKATHON_DIR, 1, hackathon), ...ROOTS.map((r) => findRepos(r, 0, found))]);
  const describeAll = (paths, extra) => Promise.all(paths.map(async (p) => ({ ...(await describe(p)), abs: p, ...extra })));
  const mine = await describeAll(found, { hackathon: false });
  mine.sort((a, b) => (b.lastCommit ?? '').localeCompare(a.lastCommit ?? ''));
  // Ordre du sujet : audit-00 (boulangerie) … audit-finale.
  const ours = (await describeAll(hackathon, { hackathon: true })).sort((a, b) => a.name.localeCompare(b.name));
  projects = [...ours, ...mine].map((p, id) => ({ id, ...p }));
  return projects;
}

// Un seul audit à la fois : chaque audit consomme le quota de l'abonnement Claude.
let job = null;

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

// Perf : fichiers texte compressés (brotli, sinon gzip) une fois puis gardés en mémoire jusqu'à leur modification ;
// three + postprocessing pèsent ~2 Mo bruts, ~400 Ko compressés.
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.md', '.glb']);
const compressed = new Map();   // chemin -> { mtime, br, gz }
async function serveFile(res, file) {
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error();
    const ext = extname(file);
    const headers = { 'Content-Type': MIME[ext] ?? 'application/octet-stream', Vary: 'Accept-Encoding' };
    // Bibliothèques et modèle 3D : versions figées, cache navigateur d'un jour. Code de l'app : revalidé à chaque fois.
    headers['Cache-Control'] = file.includes('node_modules') || ['.glb', '.png', '.woff2'].includes(ext)
      ? 'public, max-age=86400' : 'no-cache';
    const accept = res.req?.headers['accept-encoding'] ?? '';
    if (COMPRESSIBLE.has(ext) && /\b(br|gzip)\b/.test(accept)) {
      let entry = compressed.get(file);
      if (!entry || entry.mtime !== info.mtimeMs) {
        const raw = await readFile(file);
        entry = { mtime: info.mtimeMs,
          br: brotliCompressSync(raw, { params: { [zlib.BROTLI_PARAM_QUALITY]: 9 } }), gz: gzipSync(raw, { level: 9 }) };
        compressed.set(file, entry);
      }
      const br = /\bbr\b/.test(accept);
      res.writeHead(200, { ...headers, 'Content-Encoding': br ? 'br' : 'gzip' });
      return res.end(br ? entry.br : entry.gz);
    }
    res.writeHead(200, headers);
    res.end(await readFile(file));
  } catch { send(res, 404, 'Not found', 'text/plain'); }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = decodeURIComponent(url.pathname);
  if (p.includes('..')) return send(res, 400, 'Bad path', 'text/plain');

  if (p === '/api/projects') {
    // Le parcours disque + un `git log` par dépôt coûte plusieurs centaines de ms : on garde le résultat en mémoire
    // et ?refresh=1 force un nouveau scan. La promesse partagée évite deux scans concurrents.
    if (!scanning || url.searchParams.has('refresh')) scanning = scan().catch((e) => { scanning = null; throw e; });
    return send(res, 200, (await scanning).map(({ abs, ...rest }) => rest));
  }

  if (p === '/api/report') {
    const proj = projects[Number(url.searchParams.get('id'))];
    if (!proj) return send(res, 404, { error: 'Projet inconnu' });
    return serveFile(res, reportFor(proj, url));
  }

  // Résumé pour l'écran de résultats, lu dans le rapport de l'agent (agent/audit.py) : la note et les scores
  // y sont déjà calculés, on ne recopie pas le barème ici.
  if (p === '/api/results') {
    const proj = projects[Number(url.searchParams.get('id'))];
    if (!proj) return send(res, 404, { error: 'Projet inconnu' });
    try {
      const file = reportFor(proj, url);
      const md = await readFile(file, 'utf8');
      const note = md.match(/Note globale : ([A-E])\*\* \((\d+)\/100\)/);
      const axes = [...md.matchAll(/^\| (Accessibilité|Sécurité|Green IT) \| (\d+)\/100 \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$/gm)]
        .map(([, label, score, critique, majeure, mineure, total]) =>
          ({ label, score: +score, critique: +critique, majeure: +majeure, mineure: +mineure, total: +total }));
      const findings = (await loadFindings(file))
        .map(({ id, severity, axis, file: f, line, description, fix }) => ({ id, severity, axis, file: f, line, description, fix }));
      if (!note || !axes.length) return send(res, 200, null);
      return send(res, 200, { grade: note[1], score: +note[2], axes, findings, github: await githubUrl(proj.abs), demo: url.searchParams.has('demo') });
    } catch { return send(res, 404, { error: 'Rapport introuvable' }); }
  }

  // Démo (?demo dans l'URL de la page) : rejoue un audit factice pour montrer l'animation sans consommer de quota.
  // Les résultats affichés sont ceux du rapport d'équipe sur audit-00-echauffement.
  if (p === '/api/audit' && req.method === 'POST' && url.searchParams.has('demo')) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    const files = ['index.html', 'style.css', 'script.js', 'horaires.json', 'img/devanture.png'];
    const steps = [`demo: 9 fichiers, ${files.length * 2} appels LLM`,
      ...files.flatMap((f) => [`  ${f} [a11y] 2/2 vérifiés`, `  ${f} [security] 1/1 vérifiés`]),
      '  cohérence inter-fichiers : 0/0 vérifiés', '  consolidation : 3 regroupements, 1 sévérités recalibrées, 0 écartés',
      '25 constats -> reports/demo/report.md'];
    const started = Date.now();
    let i = 0;
    const timer = setInterval(() => {
      if (i < steps.length) { emit('log', steps[i++]); emit('tick', { elapsed: Date.now() - started }); return; }
      clearInterval(timer);
      emit('done', { code: 0, elapsed: Date.now() - started, demo: true });
      res.end();
    }, 650);
    res.on('close', () => clearInterval(timer));
    return;
  }
  // Agent de correction : corrige UN constat dans le projet, sur une branche dédiée, et commite.
  // Ne pousse rien : la relecture et le push restent à l'utilisateur.
  if (p === '/api/fix' && req.method === 'POST') {
    const proj = projects[Number(url.searchParams.get('id'))];
    if (!proj) return send(res, 404, { error: 'Projet inconnu' });
    if (url.searchParams.has('demo')) return send(res, 400, { error: 'Pas de correction en démo' });
    if (job) return send(res, 409, { error: `Agent déjà en cours sur ${job.name}` });
    const finding = (await loadFindings(latestReport(proj.name))).find((f) => f.id === url.searchParams.get('finding'));
    if (!finding) return send(res, 404, { error: 'Constat introuvable' });
    const git = (...args) => run('git', ['-C', proj.abs, ...args], { timeout: 15000 });
    // Arbre de travail propre exigé : la correction doit être isolée dans son propre commit.
    if ((await git('status', '--porcelain')).stdout.trim()) return send(res, 409, { error: 'Le projet a des modifications non commitées : commite-les ou remise-les avant.' });
    const branch = `fix/audit-${finding.id.toLowerCase()}-${Date.now().toString(36)}`;
    const base = (await git('rev-parse', '--abbrev-ref', 'HEAD')).stdout.trim();
    try { await git('switch', '-c', branch); } catch (e) { return send(res, 500, { error: `Impossible de créer la branche : ${e.message}` }); }

    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    emit('log', `Branche ${branch} créée depuis ${base}`);
    const prompt = [
      'Tu corriges UN problème signalé par un audit dans ce dépôt (répertoire courant).',
      `Constat ${finding.id} [${finding.axis}, ${finding.severity}] dans ${finding.file}${finding.line ? ':' + finding.line : ''}.`,
      `Problème : ${finding.description}`,
      finding.snippet ? `Extrait concerné : ${finding.snippet}` : '',
      `Piste de correction : ${finding.fix}`,
      'Règles : changement minimal et ciblé, uniquement ce problème ; garde le style du code existant ;',
      "n'ajoute pas de dépendance ; ne touche à aucun autre fichier sans nécessité.",
      'Termine par un résumé en 2 lignes de ce que tu as modifié.',
    ].filter(Boolean).join('\n');
    const child = spawn('claude', ['-p', prompt, '--allowedTools', 'Read', 'Edit', 'Write', 'Grep', 'Glob',
      '--permission-mode', 'dontAsk', '--model', 'sonnet'], { cwd: proj.abs, env: cleanEnv(), stdio: ['ignore', 'pipe', 'pipe'] });
    job = { name: proj.name, child };
    const started = Date.now();
    const tick = setInterval(() => emit('tick', { elapsed: Date.now() - started }), 1000);
    const forward = (buf) => buf.toString().split('\n').filter(Boolean).forEach((line) => emit('log', line));
    child.stdout.on('data', forward);
    child.stderr.on('data', forward);
    child.on('close', async (code) => {
      clearInterval(tick);
      let commit = null, stat = '';
      try {
        stat = (await git('diff', '--stat')).stdout.trim();
        if (code === 0 && stat) {
          await git('add', '-A');
          await git('commit', '-m', `fix(audit): ${finding.id} ${finding.description.slice(0, 50)}`);
          commit = (await git('rev-parse', '--short', 'HEAD')).stdout.trim();
        }
        // Commit fait (ou rien changé) : on rend le projet sur sa branche d'origine, la correction reste sur sa branche.
        // Sinon (échec avec fichiers modifiés), on reste sur la branche pour ne rien perdre.
        if (commit || !stat) await git('switch', base);
      } catch (e) { emit('log', `git : ${e.message}`); }
      job = null;
      emit('done', { code, branch, base, commit, stat, elapsed: Date.now() - started });
      res.end();
    });
    res.on('close', () => { if (!res.writableEnded && job?.child === child) child.kill(); });
    return;
  }

  if (p === '/api/audit' && req.method === 'POST') {
    const proj = projects[Number(url.searchParams.get('id'))];
    if (!proj) return send(res, 404, { error: 'Projet inconnu' });
    if (job) return send(res, 409, { error: `Audit déjà en cours sur ${job.name}` });
    // Flux SSE : le front affiche la progression puis charge le rapport.
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    const env = cleanEnv();
    const child = spawn('python3', ['-u', AUDIT, proj.abs, '--out', join(agentDir, 'rapports', proj.name)],
      { cwd: repoRoot, env: { ...env, PYTHONUNBUFFERED: '1' } });
    job = { name: proj.name, child };
    const started = Date.now();
    const tick = setInterval(() => emit('tick', { elapsed: Date.now() - started }), 1000);
    const forward = (buf) => buf.toString().split('\n').filter(Boolean).forEach((line) => emit('log', line));
    child.stdout.on('data', forward);
    child.stderr.on('data', forward);
    child.on('close', (code) => {
      clearInterval(tick);
      job = null;
      if (code === 0) proj.hasReport = true;
      emit('done', { code, elapsed: Date.now() - started });
      res.end();
    });
    // Onglet fermé pendant l'audit : on arrête l'agent pour ne pas consommer le quota pour rien.
    res.on('close', () => { if (!res.writableEnded && job?.child === child) child.kill(); });
    return;
  }

  if (p.startsWith('/vendor/three/')) return serveFile(res, join(here, 'node_modules/three', p.slice('/vendor/three/'.length)));
  if (p === '/vendor/postprocessing.js') return serveFile(res, join(here, 'node_modules/postprocessing/build/index.js'));
  if (p === '/vendor/marked.js') return serveFile(res, join(here, 'node_modules/marked/lib/marked.esm.js'));
  if (p.startsWith('/vendor/fonts/plex/')) return serveFile(res, join(here, 'node_modules/@fontsource/ibm-plex-mono/files', basename(p)));
  if (p.startsWith('/vendor/fonts/archivo/')) return serveFile(res, join(here, 'node_modules/@fontsource-variable/archivo/files', basename(p)));
  return serveFile(res, join(here, 'public', p === '/' ? 'index.html' : p));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Trieur : http://127.0.0.1:${PORT}`);
  // Scan des dépôts lancé au démarrage : la première ouverture de la page n'attend pas les ~40 appels git.
  scanning = scan().catch(() => { scanning = null; return []; });
});
