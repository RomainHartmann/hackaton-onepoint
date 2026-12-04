// Serveur local du dashboard : liste les projets git du poste et lance l'agent d'audit du dépôt (agent/audit.py).
// Écoute uniquement sur 127.0.0.1 : il expose des chemins locaux et lance des commandes.
import { createServer } from 'node:http';
import { readdir, readFile, stat, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn, execFile } from 'node:child_process';
import { homedir } from 'node:os';
import { join, extname, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompressSync, gzipSync, constants as zlib } from 'node:zlib';

const run = promisify(execFile);
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');
const reportsDir = join(here, 'rapports');  // audits des projets du poste, ignorés par git : reports/ ne garde que les dépôts cibles
const AUDIT = join(repoRoot, 'agent', 'audit.py');
const reportPath = (name) => join(reportsDir, name, 'report.md');
// En démo, le rapport affiché est celui de l'équipe sur le dépôt d'échauffement.
const DEMO_REPORT = join(repoRoot, 'reports', 'audit-00-echauffement', 'report.md');
// Dépôts du hackathon clonés dans targets/ (ignoré par git) : affichés en tête du dashboard.
const HACKATHON_DIR = join(repoRoot, 'targets');
// Dépôts GitHub ajoutés depuis la page (bouton « Ajouter un dépôt ») : clonés ici, ignorés par git.
const ADDED_DIR = join(here, 'depots');
// URL acceptée : https://github.com/<propriétaire>/<dépôt>[.git][/], rien d'autre (pas de ssh, pas d'autre hôte).
const GITHUB_URL = /^https:\/\/github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?\/?$/;
// Rapport le plus récent : celui lancé depuis le dashboard, sinon celui de l'équipe dans reports/.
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

// Note globale et tableau des axes, tels que l'agent les écrit dans report.md. null si le format n'est pas reconnu.
async function summarize(file) {
  const md = await readFile(file, 'utf8');
  const note = md.match(/Note globale : ([A-E])\*\* \((\d+)\/100\)/);
  const axes = [...md.matchAll(/^\| (Accessibilité|Sécurité|Green IT) \| (\d+)\/100 \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$/gm)]
    .map(([, label, score, critique, majeure, mineure, total]) =>
      ({ label, score: +score, critique: +critique, majeure: +majeure, mineure: +mineure, total: +total }));
  return note && axes.length ? { grade: note[1], score: +note[2], axes } : null;
}

// Environnement sans les variables d'un Claude Code parent (app desktop), qui détournent l'auth du CLI claude.
const cleanEnv = () => Object.fromEntries(Object.entries(process.env)
  .filter(([k]) => !/^(CLAUDECODE|CLAUDE_CODE_|CLAUDE_AGENT_SDK_|ANTHROPIC_BASE_URL$)/.test(k)));

let projects = [];
let scanning = null;
let cloning = false;
async function scan() {
  const found = [];
  const hackathon = [];
  const added = [];
  await Promise.all([findRepos(HACKATHON_DIR, 1, hackathon), findRepos(ADDED_DIR, 1, added), ...ROOTS.map((r) => findRepos(r, 0, found))]);
  const describeAll = (paths, extra) => Promise.all(paths.map(async (p) => ({ ...(await describe(p)), abs: p, ...extra })));
  const mine = await describeAll(found, { hackathon: false });
  mine.sort((a, b) => (b.lastCommit ?? '').localeCompare(a.lastCommit ?? ''));
  // Ordre du sujet : audit-00 (boulangerie) … audit-finale.
  const ours = (await describeAll(hackathon, { hackathon: true })).sort((a, b) => a.name.localeCompare(b.name));
  const fromGithub = (await describeAll(added, { hackathon: false, added: true })).sort((a, b) => a.name.localeCompare(b.name));
  projects = [...ours, ...fromGithub, ...mine].map((p, id) => ({ id, ...p }));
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
      const sum = await summarize(file);
      if (!sum) return send(res, 200, null);
      const findings = (await loadFindings(file))
        .map(({ id, severity, axis, file: f, line, description, fix }) => ({ id, severity, axis, file: f, line, description, fix }));
      return send(res, 200, { ...sum, findings, demo: url.searchParams.has('demo') });
    } catch { return send(res, 404, { error: 'Rapport introuvable' }); }
  }

  // Tableau de bord : note et scores du dernier rapport de chaque projet qui en a un (lecture seule, sans LLM).
  // Ajout d'un dépôt GitHub public : clone dans dashboard/depots/, puis nouveau scan. Seule une URL https github.com
  // est acceptée ; git est lancé sans shell, sans invite d'identifiants (un dépôt privé échoue au lieu de bloquer).
  if (p === '/api/clone' && req.method === 'POST') {
    if (cloning) return send(res, 409, { error: 'Un clonage est déjà en cours' });
    let body = '';
    for await (const chunk of req) { body += chunk; if (body.length > 2000) return send(res, 413, { error: 'Requête trop longue' }); }
    let raw = '';
    try { raw = String(JSON.parse(body).url ?? '').trim(); } catch { return send(res, 400, { error: 'Requête invalide' }); }
    const m = raw.match(GITHUB_URL);
    if (!m || m[2] === '.' || m[2] === '..') return send(res, 400, { error: 'URL attendue : https://github.com/propriétaire/dépôt' });
    const [, owner, repo] = m;
    const url = `https://github.com/${owner}/${repo}.git`;
    // Même nom de dossier que le dépôt (les rapports sont rangés par nom) ; propriétaire en préfixe si le nom est pris.
    const taken = (dir) => existsSync(dir) || projects.some((x) => x.name === basename(dir) && x.abs !== dir);
    let dest = join(ADDED_DIR, repo);
    const sameOrigin = async (dir) => {
      try { return (await run('git', ['-C', dir, 'remote', 'get-url', 'origin'], { timeout: 3000 })).stdout.trim().replace(/\.git$/, '') === url.replace(/\.git$/, ''); }
      catch { return false; }
    };
    if (existsSync(dest) && !(await sameOrigin(dest))) dest = join(ADDED_DIR, `${owner}-${repo}`);
    let existed = existsSync(dest) && (await sameOrigin(dest));
    if (!existed && taken(dest)) dest = join(ADDED_DIR, `${owner}-${repo}`);
    existed = existsSync(dest) && (await sameOrigin(dest));
    if (!existed) {
      cloning = true;
      try {
        await mkdir(ADDED_DIR, { recursive: true });
        // Historique complet : le pré-scan cherche aussi les secrets dans l'historique git.
        await run('git', ['clone', '--quiet', '--no-tags', '--', url, dest], {
          timeout: 180000, maxBuffer: 1 << 20,
          env: { ...cleanEnv(), GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: 'true', GCM_INTERACTIVE: 'never' } });
      } catch (e) {
        await rm(dest, { recursive: true, force: true }).catch(() => {});
        const msg = /not found|could not read Username|Authentication|403|401/i.test(String(e.stderr ?? e.message))
          ? 'Dépôt introuvable ou privé : seuls les dépôts publics peuvent être ajoutés.'
          : e.killed ? 'Clonage trop long (plus de 3 minutes), abandonné.' : 'Clonage impossible.';
        return send(res, 502, { error: msg });
      } finally { cloning = false; }
    }
    scanning = scan();
    const list = await scanning;
    const proj = list.find((x) => x.abs === dest);
    return send(res, 200, { id: proj?.id ?? null, name: basename(dest), existed });
  }

  if (p === '/api/overview') {
    if (!scanning) scanning = scan();
    const list = await scanning;
    const rows = await Promise.all(list.map(async (proj) => {
      const file = latestReport(proj.name);
      const sum = existsSync(file) ? await summarize(file).catch(() => null) : null;
      if (!sum) return null;
      const date = (await stat(file).catch(() => null))?.mtime ?? null;
      return { id: proj.id, name: proj.name, hackathon: proj.hackathon, date, ...sum };
    }));
    return send(res, 200, rows.filter(Boolean));
  }

  // Démo (?demo dans l'URL de la page) : rejoue un audit factice pour montrer l'animation sans consommer de quota.
  // Les résultats affichés sont ceux du rapport d'équipe sur audit-00-echauffement.
  if (p === '/api/audit' && req.method === 'POST' && url.searchParams.has('demo')) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    // Même journal que l'agent : un appel par fichier × axe, et les constats graves annoncés en direct
    // (tirés du rapport de démo), pour exercer la progression par axe et la liste en direct.
    const demoFindings = await loadFindings(DEMO_REPORT);
    const files = ['index.html', 'style.css', 'script.js', 'horaires.json'];
    const jobs = files.flatMap((f) => ['a11y', 'security', 'green'].map((a) => [f, a]));
    const count = (a) => jobs.filter(([, x]) => x === a).length;
    const steps = [`demo: 9 fichiers, ${jobs.length} appels LLM (a11y ${count('a11y')}, security ${count('security')}, green ${count('green')})`,
      ...jobs.flatMap(([f, a]) => {
        const mine = demoFindings.filter((x) => x.file === f && x.axis === a);
        const grave = mine.filter((x) => x.severity !== 'mineure')
          .map((x) => `  + ${x.severity} [${a}] ${x.line ? `${x.file}:${x.line}` : x.file} : ${x.description.slice(0, 140)}`);
        return [...grave, `  ${f} [${a}] ${mine.length}/${mine.length} vérifiés`];
      }),
      '  cohérence inter-fichiers : 0/0 vérifiés', '  consolidation : 3 regroupements, 1 sévérités recalibrées, 0 écartés',
      `${demoFindings.length} constats -> reports/demo/report.md`];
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
  if (p === '/api/audit' && req.method === 'POST') {
    const proj = projects[Number(url.searchParams.get('id'))];
    if (!proj) return send(res, 404, { error: 'Projet inconnu' });
    if (job) return send(res, 409, { error: `Audit déjà en cours sur ${job.name}` });
    // Flux SSE : le front affiche la progression puis charge le rapport.
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    const env = cleanEnv();
    const child = spawn('python3', ['-u', AUDIT, proj.abs, '--out', join(reportsDir, proj.name)],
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
