import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
// Perf (Lighthouse) : effets d'audit, postprocessing et marked (~1 Mo de JS) sont chargés à la demande,
// pas au démarrage. Seuls three, GLTFLoader et le petit module son restent dans le chargement initial.
import { sound } from './sound.js';

const $ = (id) => document.getElementById(id);
const FOLDERS = 10;           // intercalaires dans le modèle (Folder1..Folder10)
// Le dossier actif glisse vers le côté des onglets (+X) et non vers le haut : monter le ferait
// recouvrir l'onglet du dessus.
const LIFT = 0.022;
// Onglets d'origine (35 × 20 mm) illisibles à l'écran : on les allonge vers l'extérieur pour y écrire le nom.
const TAB_SCALE_X = 3.8;
const TAB_W = 1216, TAB_H = 192;  // canvas de l'étiquette, au ratio de l'onglet allongé
// Les onglets sont sur le flanc +X du trieur : on le tourne de trois quarts pour les montrer.
const BASE_YAW = -0.85;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
// Mouvement réduit : préférence système OU choix fait dans la page (bouton « Animations », WCAG 2.3.3).
let motionOff = localStorage.getItem('trieur-motion') === 'off';
let reduceMotion = motionQuery.matches || motionOff;
document.documentElement.classList.toggle('no-motion', motionOff);
motionQuery.addEventListener('change', (e) => { reduceMotion = e.matches || motionOff; kick(); });
// Pas de survol sur écran tactile : l'indice change de verbe.
const coarse = matchMedia('(hover: none)').matches;

// ---------- Scène ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
// PMREM calculé une fois : on libère le générateur et la scène source, seule la texture reste utile.
const pmrem = new THREE.PMREMGenerator(renderer);
const room = new RoomEnvironment();
scene.environment = pmrem.fromScene(room, 0.04).texture;
pmrem.dispose();
room.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); [o.material].flat().forEach((m) => m.dispose()); } });
scene.environmentIntensity = 0.9;
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(0.6, 1.2, 1);
scene.add(key);

const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
// Mode nuit : on baisse l'éclairage d'ambiance pour que seuls le scanner et les particules brillent
// (le papier en pleine lumière dépassait le seuil du bloom et tout devenait blanc).
const ambient = new THREE.AmbientLight(0xffffff, 0.35);
function night(on) {
  scene.environmentIntensity = on ? 0.18 : 0.9;
  key.intensity = on ? 0.5 : 1.6;
  ambient.intensity = on ? 0.05 : 0.35;
}
scene.add(ambient);
// Effets d'image (bloom, aberration, ondes de choc) : actifs seulement pendant l'audit.
let post = null;   // post-traitement (post.js), chargé au premier audit
const loadFxModules = () => Promise.all([import('./post.js'), import('./fx.js')]);
async function loadEffects() {
  if (post) return;
  const [{ createPost }, { createAuditFx }] = await loadFxModules();
  post = createPost(renderer, scene, camera);
  post.setSize(innerWidth, innerHeight);
  fx = createAuditFx({ scene, camera, sliders, center: fit.center, palette: tabs.map((tab) => tab.color) });
}
const rig = new THREE.Group();   // tourne lentement + suit la souris
rig.rotation.y = BASE_YAW;
scene.add(rig);

const sliders = [];   // Folder{n}Slider, n = 1..10
const tabs = [];      // { front, back, edge } matériaux de chaque onglet
const tabMeshes = []; // Folder{n}Tab, cibles du survol
const lift = new Array(FOLDERS).fill(0);
let model;
let fx = null;     // animation d'audit (fx.js), créée une fois le modèle chargé
const demo = new URLSearchParams(location.search).has('demo');
let fit = null;   // { center, corners } du trieur à BASE_YAW, onglets allongés et intercalaire sorti compris

// Direction de vue (trois quarts plongeant) : on ne garde que l'angle de l'ancienne caméra fixe.
const VIEW_DIR = new THREE.Vector3(-0.15, 0.31, 1.05).normalize();

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  post?.setSize(w, h);
  camera.aspect = w / h;
  // Zone libre réelle entre l'en-tête et le cadre du titre (et à gauche du panneau latéral en desktop) :
  // les valeurs codées en dur coupaient le trieur à 390 px.
  const top = $('top').getBoundingClientRect().bottom + 12;
  const bottom = $('frame').getBoundingClientRect().top - 12;
  const side = $('side');
  // offsetParent vaut toujours null pour un élément fixed : on teste l'affichage.
  const right = getComputedStyle(side).display !== 'none' ? side.getBoundingClientRect().left - 12 : w;
  const freeW = Math.max(120, right), freeH = Math.max(120, bottom - top);
  const cx = freeW / 2, cy = top + freeH / 2;
  // Décale le centre de projection sur le centre de la zone libre (sans déplacer la caméra).
  let ox = w / 2 - cx, oy = h / 2 - cy;
  if (fit) {
    // Ajustement itératif sur la projection réelle des 8 coins : la sphère englobante laissait trop de vide.
    // 0.9 garde une marge pour le balancement et le suivi de la souris.
    let dist = 1;
    // Grand écran : la boîte englobante contient beaucoup de vide (éventail des feuilles), on peut remplir davantage.
    const fill = w >= 1440 ? 1.42 : w >= 1024 ? 1.27 : 0.9;
    const v = new THREE.Vector3();
    for (let it = 0; it < 4; it++) {
      camera.position.copy(fit.center).addScaledVector(VIEW_DIR, dist);
      camera.lookAt(fit.center);
      camera.setViewOffset(w, h, ox, oy, w, h);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const c of fit.corners) {
        v.copy(c).project(camera);
        const px = (v.x + 1) / 2 * w, py = (1 - v.y) / 2 * h;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      dist *= Math.max((x1 - x0) / freeW, (y1 - y0) / freeH) / fill;
      ox += (x0 + x1) / 2 - cx; oy += (y0 + y1) / 2 - cy;
    }
    camera.position.copy(fit.center).addScaledVector(VIEW_DIR, dist);
    camera.lookAt(fit.center);
  }
  camera.setViewOffset(w, h, ox, oy, w, h);
  camera.updateProjectionMatrix();
  // Indice centré sous le trieur, dans la zone libre (pas sous le panneau latéral).
  $('hint').style.setProperty('--hint-top', `${Math.round(bottom - 24)}px`);
  $('hint').style.width = `${freeW}px`;
  fitName();
  kick();
}
addEventListener('resize', resize);

// ---------- Étiquettes d'onglets ----------
// Face avant de l'onglet : UV de BoxGeometry avec flipY=false, donc le canvas est retourné verticalement.
function drawTab(tab, text, index, color, highlight) {
  const c = tab.canvas;
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, -1, 0, TAB_H);
  g.fillStyle = color; g.fillRect(0, 0, TAB_W, TAB_H);
  // Texte foncé sur les onglets clairs (jaune, vert clair, bleu ciel) pour garder un contraste lisible.
  const { r, g: gr, b } = new THREE.Color(color);
  const ink = 0.2126 * r + 0.7152 * gr + 0.0722 * b > 0.35 ? '#141414' : '#fff';
  if (highlight) { g.fillStyle = ink; g.fillRect(0, 0, TAB_W, 14); g.fillRect(0, TAB_H - 14, TAB_W, 14); }
  g.fillStyle = ink;
  g.textBaseline = 'middle';
  g.font = '700 64px Plex, monospace';
  const num = String(index).padStart(2, '0');
  // La moitié gauche de l'onglet est cachée dans la pile de dossiers : le texte commence au milieu.
  const x0 = TAB_W * 0.4;
  g.globalAlpha = 0.7; g.fillText(num, x0, TAB_H / 2); g.globalAlpha = 1;
  const x1 = x0 + g.measureText(num).width + 24, maxW = TAB_W - x1 - 24;
  let size = 104;
  const font = () => `800 ${size}px Archivo, sans-serif`;
  g.font = font();
  while (g.measureText(text).width > maxW && size > 60) { size -= 2; g.font = font(); }
  let label = text;
  while (g.measureText(label + '…').width > maxW && label.length > 3) label = label.slice(0, -1);
  g.fillText(label === text ? text : label + '…', x1, TAB_H / 2 + 4);
  tab.texture.needsUpdate = true;
}

function makeTabTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = TAB_W; canvas.height = TAB_H;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return { canvas, texture };
}

// ---------- Données ----------
let projects = [];
let active = 0;
let running = false;

const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const pad = (n) => String(n).padStart(2, '0');

function tabColor(i) {
  const m = tabs[i % FOLDERS]?.edge;
  return m ? '#' + m.color.getHexString(THREE.SRGBColorSpace) : '#2f6fe0';
}

// Contraste WCAG entre deux couleurs données en composantes sRGB 0..1.
const luminance = ([r, g, b]) => [r, g, b]
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const srgb = (c) => { const o = {}; c.getRGB(o, THREE.SRGBColorSpace); return [o.r, o.g, o.b]; };

// Fond papier fixe ; seule la couleur d'accent suit l'onglet actif. On la fonce jusqu'à 4.5:1 sur le papier
// (texte en accent) et avec le blanc (bouton plein), sans changer sa teinte. Seuil AAA : 7:1.
const PAPER = [0xf3 / 255, 0xef / 255, 0xe7 / 255];
function applyTheme(hex) {
  const c = new THREE.Color(hex);
  const hsl = {}; c.getHSL(hsl, THREE.SRGBColorSpace);
  const accent = new THREE.Color();
  for (let l = Math.min(hsl.l, 0.5); l > 0.05; l -= 0.01) {
    accent.setHSL(hsl.h, Math.max(0.6, hsl.s), l, THREE.SRGBColorSpace);
    const a = srgb(accent);
    // AAA (1.4.6) : 7:1 pour l'accent en texte sur le papier et pour le blanc sur un bouton accent.
    if (contrast(a, PAPER) >= 7 && contrast(a, [1, 1, 1]) >= 7) break;
  }
  const root = document.documentElement.style;
  root.setProperty('--accent', '#' + accent.getHexString(THREE.SRGBColorSpace));
  // Lueur du titre en mode nuit : la couleur d'origine de l'onglet, plus vive que l'accent foncé.
  root.setProperty('--accent-glow', hex);
}

function labelTabs() {
  // Les 10 intercalaires affichent la « page » de projets qui contient le projet actif.
  // Seuls les onglets dont le contenu change sont redessinés (ancien et nouvel actif, ou changement de page).
  const page = Math.floor(active / FOLDERS) * FOLDERS;
  tabs.forEach((tab, k) => {
    const p = projects[page + k];
    const key = `${p ? p.name : ''}|${page + k}|${page + k === active}`;
    sliders[k].visible = Boolean(p);
    if (tab.key === key) return;
    tab.key = key;
    if (p) drawTab(tab, p.name, page + k + 1, tab.color, page + k === active);
  });
}

// Nom complet du projet : on réduit la police jusqu'à tenir sur une ligne, puis on autorise le retour à la ligne.
function fitName() {
  const el = $('name');
  el.style.fontSize = '';
  el.classList.remove('is-wrapped');
  let size = parseFloat(getComputedStyle(el).fontSize);
  const min = innerWidth < 768 ? 22 : 34;
  while (el.scrollWidth > el.clientWidth + 1 && size > min) { size -= 2; el.style.fontSize = `${size}px`; }
  if (el.scrollWidth > el.clientWidth + 1) el.classList.add('is-wrapped');
}

// Annonce lecteur d'écran différée : molette et flèches font défiler vite, on n'annonce que le projet où l'on s'arrête.
let announceTimer = 0;
function announce(text, delay = 0) {
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => { $('announce').textContent = text; }, delay);
}

// Rapport déjà là : le bouton principal ouvre les résultats au lieu de relancer un audit (qui coûte du quota) ;
// relancer reste possible avec le second bouton. En démo, le bouton principal joue toujours l'audit simulé.
const reuseReport = (p) => Boolean(p?.hasReport) && !demo;
function syncActions(p) {
  const reuse = reuseReport(p);
  $('run').textContent = reuse ? 'Voir les résultats' : "Lancer l'audit";
  $('open').textContent = reuse ? "Relancer l'audit" : 'Voir le rapport';
  $('open').disabled = !p?.hasReport;
}

function select(i, { silent = false } = {}) {
  if (!projects.length || running) return;
  active = (i + projects.length) % projects.length;
  const p = projects[active];
  if (tabs.length) labelTabs();
  $('picker').value = String(active);
  $('name').textContent = p.name;
  fitName();
  $('year').textContent = p.lastCommit ? new Date(p.lastCommit).getFullYear() : '—';
  $('counter').textContent = `${pad(active + 1)} / ${pad(projects.length)}`;
  $('path').textContent = p.path;
  $('stack').textContent = [p.hackathon && 'Dépôt du hackathon', p.added && 'Ajouté depuis GitHub', ...p.stack].filter(Boolean).join(' · ') || 'Inconnue';
  $('last').textContent = fmtDate(p.lastCommit);
  $('report-state').textContent = p.hasReport ? 'Disponible' : 'Aucun';
  $('side-title').textContent = `Dossier ${pad(active + 1)}`;
  syncActions(p);
  $('status').textContent = 'Projet à auditer';
  applyTheme(tabColor(active));
  // Le select natif s'annonce déjà lui-même.
  if (!silent) announce(`${p.name}, projet ${active + 1} sur ${projects.length}`, 500);
  kick();
}

// Requête lancée dès le chargement du module, en parallèle des polices et du modèle 3D.
const projectsRequest = fetch('/api/projects');
async function loadProjects() {
  const res = await projectsRequest;
  if (!res.ok) throw new Error('Impossible de lister les projets');
  projects = await res.json();
  const picker = $('picker');
  picker.replaceChildren(...projects.map((p, i) => new Option(`${pad(i + 1)} · ${p.name}`, String(i))));
  if (!projects.length) {
    $('name').textContent = 'Aucun projet';
    $('status').textContent = 'Aucun dépôt git trouvé';
    $('counter').textContent = '00 / 00';
    $('hint').classList.add('is-off');
    ['run', 'prev', 'next'].forEach((id) => { $(id).disabled = true; });
    fitName();
    return;
  }
  ['picker', 'run', 'prev', 'next'].forEach((id) => { $(id).disabled = false; });
  select(0, { silent: true });
}

// ---------- Avancement en direct ----------
// Lu dans le journal de l'agent : « … J appels LLM (a11y A, security S, green G) », puis par appel
// « fichier [axe] k/n vérifiés », précédé de « + sévérité [axe] fichier:ligne : description » pour chaque constat grave.
const AXES = ['a11y', 'security', 'green'];
const live = { total: {}, done: {}, found: {}, graves: 0, t0: 0, calls: 0, checked: 0 };
function liveReset() {
  for (const a of AXES) { live.total[a] = 0; live.done[a] = 0; live.found[a] = 0; }
  Object.assign(live, { graves: 0, t0: 0, calls: 0, checked: 0 });
  $('live-findings').replaceChildren();
  $('live-count').textContent = '';
  $('eta').textContent = '';
  $('live-axes').replaceChildren(...AXES.map((a) => {
    const li = document.createElement('li');
    li.style.setProperty('--axis', `var(--axis-${a})`);
    li.dataset.axis = a;
    li.innerHTML = '<span class="l"></span><span class="n"></span><span class="bar"><span></span></span>';
    li.querySelector('.l').textContent = AXIS_KEY[a];
    return li;
  }));
  liveRender();
  $('live').hidden = false;
}
function liveRender() {
  for (const li of $('live-axes').children) {
    const a = li.dataset.axis, t = live.total[a], d = live.done[a];
    li.querySelector('.n').textContent = t ? `${d}/${t} · ${live.found[a]} constat${live.found[a] > 1 ? 's' : ''}` : '—';
    li.querySelector('.bar span').style.setProperty('--w', `${t ? (d / t) * 100 : 0}%`);
  }
  // Temps restant : vitesse moyenne des appels déjà faits, plus ~15 % pour la cohérence et la consolidation.
  if (live.calls && live.checked >= 2 && live.checked < live.calls) {
    const per = (performance.now() - live.t0) / live.checked;
    const left = Math.round((per * (live.calls - live.checked) * 1.15) / 1000);
    $('eta').textContent = `≈ ${left >= 60 ? `${Math.floor(left / 60)} min ${pad(left % 60)} s` : `${left} s`} restantes`;
  } else if (live.calls && live.checked >= live.calls) $('eta').textContent = 'Finalisation : cohérence et consolidation…';
}
// Renvoie true si la ligne a été consommée par le suivi en direct (elle n'est alors pas recopiée dans le journal).
function liveLine(line) {
  const start = line.match(/(\d+) appels LLM \(([^)]*)\)/);
  if (start) {
    live.calls = Number(start[1]); live.t0 = performance.now();
    for (const [, a, n] of start[2].matchAll(/(a11y|security|green) (\d+)/g)) live.total[a] = Number(n);
    liveRender();
    return false;
  }
  const grave = line.match(/^\s*\+ (critique|majeure) \[(a11y|security|green)\] (\S+) : (.*)$/);
  if (grave) {
    const [, sev, a, where, desc] = grave;
    const li = document.createElement('li');
    li.style.setProperty('--axis', `var(--axis-${a})`);
    const head = document.createElement('span'); head.className = 'where';
    const tag = document.createElement('span'); tag.className = `sev ${sev}`; tag.textContent = sev;
    head.append(tag, ` · ${AXIS_KEY[a]} · ${where}`);
    li.append(head, desc);
    $('live-findings').prepend(li);
    live.graves++;
    $('live-count').textContent = `(${live.graves})`;
    if (sev === 'critique') announce(`Constat critique, ${AXIS_KEY[a]} : ${desc}`);
    return true;
  }
  const call = line.match(/\[(a11y|security|green)\] (\d+)\/\d+ vérifiés$/);
  if (call) { live.done[call[1]]++; live.found[call[1]] += Number(call[2]); live.checked++; liveRender(); }
  return false;
}

// ---------- Audit ----------
let progTicker = 0;   // animation du pourcentage, arrêtée dans settle() quelle que soit l'issue
async function runAudit() {
  const p = projects[active];
  running = true;
  ['run', 'prev', 'next', 'open', 'picker', 'overview-open', 'add-open'].forEach((id) => { $(id).disabled = true; });
  $('run').textContent = 'Audit en cours…';
  $('hint').classList.add('is-off');
  $('log').replaceChildren();
  liveReset();
  $('status').textContent = 'Audit en cours';
  document.body.classList.add('is-auditing');
  // Progression lue dans le journal de l'agent : « N fichiers, J appels LLM » puis une ligne par fichier × axe.
  let calls = 0, checked = 0;
  // Pourcentage fluide : le journal n'arrive que par à-coups (un appel LLM toutes les quelques secondes). Entre deux
  // lignes, le compteur avance linéairement vers le jalon suivant, au rythme moyen des appels déjà faits, sans jamais
  // l'atteindre (95 %) ni reculer ; une ligne arrivée en avance le fait rattraper en douceur.
  const prog = { shown: 0, base: 0, next: 0.03, since: performance.now(), dur: 20000, first: 0, pct: -1 };
  const render = (v) => {
    const pct = Math.floor(v * 100);
    if (pct === prog.pct) return;
    prog.pct = pct;
    $('name').textContent = `${String(pct).padStart(2, '0')}%`;
    fitName();
    fx?.progress(v);
    sound.progress(v);
  };
  const step = (base, next, dur) => { Object.assign(prog, { base, next, dur: Math.max(300, dur), since: performance.now() }); };
  clearInterval(progTicker);
  progTicker = setInterval(() => {
    const k = Math.min(0.95, (performance.now() - prog.since) / prog.dur);
    const creep = prog.base + (prog.next - prog.base) * k;
    const target = Math.max(prog.base, creep);
    prog.shown = Math.max(prog.shown, prog.shown + (target - prog.shown) * 0.2);
    render(prog.shown);
  }, 50);
  const perCall = () => (checked ? (performance.now() - prog.first) / checked : 6000);
  const setProgress = (v) => { clearInterval(progTicker); prog.shown = v; render(v); };   // valeur finale (fin, échec)
  render(0);
  sound.start();
  // Bâtiment de fin préchargé pendant l'audit : la transition vers le rapport est immédiate.
  import('./building.js').then((m) => m.preloadBuilding()).catch(() => {});
  // Effets indisponibles (WebGL limité…) : l'audit continue sans animation.
  if (!reduceMotion && fit) await loadEffects().catch((e) => console.warn('Effets indisponibles', e));
  if (fx && !reduceMotion) { fx.start(active % FOLDERS, clock.getElapsedTime()); post.enable(fit.center); night(true); kick(); }
  announce(`Audit de ${p.name} lancé, cela peut prendre plusieurs minutes`);
  // scrollIntoView ferait défiler la page entière : on ne fait défiler que la liste.
  const log = (text, error = false) => {
    const li = document.createElement('li'); li.textContent = text;
    if (error) li.className = 'is-error';
    $('log').append(li); $('log').scrollTop = $('log').scrollHeight;
  };

  let res;
  try { res = await fetch(`/api/audit?id=${p.id}${demo ? '&demo' : ''}`, { method: 'POST' }); } catch { res = null; }
  if (!res) { log('Serveur injoignable', true); return finish(false, 'Serveur injoignable'); }
  if (!res.ok || !res.body) {
    const { error } = await res.json().catch(() => ({ error: 'Erreur serveur' }));
    log(error, true);
    return finish(false, error);
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    const events = buf.split('\n\n');
    buf = events.pop();
    for (const raw of events) {
      const ev = raw.match(/^event: (\w+)/)?.[1];
      const data = JSON.parse(raw.match(/^data: (.*)$/m)?.[1] ?? 'null');
      if (ev === 'log') {
        if (liveLine(data)) continue;
        log(data);
        const total = data.match(/(\d+) appels LLM/);
        if (total) {
          calls = Number(total[1]);
          prog.first = performance.now();
          // Les appels partent par lots parallèles : le premier résultat arrive après ~un appel complet.
          step(0.03, 0.03 + 0.87 / calls, perCall());
        } else if (/\[(a11y|security|green)\] \d+\/\d+ vérifiés$/.test(data) && calls) {
          checked++;
          if (post?.on) post.shock();
          sound.blip(checked / calls);
          $('status').textContent = data.trim().replace(/ \d+\/\d+ vérifiés$/, '');
          // Les appels par fichier vont de 3 à 90 % ; cohérence et consolidation se partagent la fin.
          const at = 0.03 + 0.87 * Math.min(1, checked / calls);
          if (checked < calls) step(at, 0.03 + 0.87 * (checked + 1) / calls, perCall());
          else step(0.9, 0.97, Math.max(4000, (performance.now() - prog.first) * 0.15));
        } else if (/cohérence|consolidation/.test(data)) {
          if (/consolidation/.test(data)) step(0.97, 0.99, 3000); else step(0.93, 0.97, Math.max(3000, perCall() * 2));
        }
      }
      if (ev === 'tick') {
        const s = Math.round(data.elapsed / 1000);
        $('timer').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
      }
      if (ev === 'done') {
        p.hasReport = p.hasReport || data.code === 0 || Boolean(data.demo);
        if (data.code === 0) setProgress(1);
        return finish(data.code === 0);
      }
    }
  }
  finish(false);
}

function finish(ok, reason = '') {
  // L'explosion finale joue d'abord ; l'écran de résultats s'ouvre quand elle se termine.
  if (fx?.running) {
    const now = clock.getElapsedTime();
    fx.stop(ok, now, () => { post.disable(); night(false); settle(ok, reason); });
    kick();
    return;
  }
  settle(ok, reason);
}

function settle(ok, reason) {
  running = false;
  clearInterval(progTicker);
  sound.stop();   // sécurité : la nappe ne doit jamais survivre à l'audit (animations coupées, erreur…)
  document.body.classList.remove('is-auditing');
  $('live').hidden = true;
  $('timer').textContent = '';
  ['run', 'prev', 'next', 'picker', 'overview-open', 'add-open'].forEach((id) => { $(id).disabled = false; });
  syncActions(projects[active]);
  $('hint').classList.remove('is-off');
  select(active, { silent: true });
  // Sur mobile le journal (panneau latéral) est masqué : le motif d'échec doit rester visible dans le statut.
  $('status').textContent = ok ? 'Audit terminé' : `Audit échoué${reason ? ' · ' + reason : ''}`;
  announce(ok ? `Audit de ${projects[active].name} terminé, ouverture du rapport` : `Audit échoué${reason ? ' : ' + reason : ''}`);
  if (ok) showResults({ building: true });
  else { sound.fail(); $('run').focus(); }
}

// ---------- Résultats ----------
const AXIS_VAR = { Accessibilité: 'a11y', Sécurité: 'security', 'Green IT': 'green' };
const AXIS_KEY = { a11y: 'Accessibilité', security: 'Sécurité', green: 'Green IT' };
const animate = (el, to, ms, fmt = (v) => String(Math.round(v))) => {
  if (reduceMotion) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - (1 - k) ** 3;
    el.textContent = fmt(to * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

async function showResults({ building = false } = {}) {
  const p = projects[active];
  let data = null;
  try { const r = await fetch(`/api/results?id=${p.id}${demo ? '&demo' : ''}`); if (r.ok) data = await r.json(); } catch { /* rapport sans synthèse */ }
  // Rapport sans note (ancien agent audit.sh) : on ouvre directement le rapport complet.
  if (!data) return openReport($('open'));
  // Juste après un audit, avant le rapport : le siège onepoint de face, un étage par axe (building.js).
  if (building) {
    const { playBuilding } = await import('./building.js');
    await playBuilding(data, { reduceMotion, onFloor: (i) => sound.blip(0.3 + i * 0.3) });
  }
  const box = $('results');
  $('results-title').textContent = p.name;
  const grade = $('grade');
  grade.textContent = data.grade;
  grade.dataset.grade = data.grade;
  animate($('score'), data.score, 1400);
  $('axes').replaceChildren(...data.axes.map((a, i) => {
    const li = document.createElement('li');
    li.style.setProperty('--i', i);
    li.innerHTML = `<span class="axis-name"></span><span class="bar"><span style="--w:${a.score}%"></span></span>
      <span class="axis-score"></span><span class="sev"><b class="c"></b><b class="m"></b><b class="n"></b></span>`;
    li.style.setProperty('--axis', `var(--axis-${AXIS_VAR[a.label]})`);
    li.querySelector('.axis-name').textContent = a.label;
    // Mots entiers plutôt qu'abréviations (« crit. ») : plus clair, y compris au lecteur d'écran.
    const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
    li.querySelector('.c').textContent = plural(a.critique, 'critique');
    li.querySelector('.m').textContent = plural(a.majeure, 'majeure');
    li.querySelector('.n').textContent = plural(a.mineure, 'mineure');
    animate(li.querySelector('.axis-score'), a.score, 1200 + i * 200, (v) => `${Math.round(v)}/100`);
    return li;
  }));
  $('top-block').hidden = !data.findings.length;
  $('top-list').replaceChildren(...data.findings.map((f, i) => findingItem(f, i)));
  box.hidden = false;
  for (const el of document.body.children) if (el !== box && el.tagName !== 'SCRIPT') el.inert = true;
  announce(`Note ${data.grade}, ${data.score} sur 100`);
  sound.reveal(data.grade);
  box.scrollTop = 0;
  // preventScroll : sinon le panneau s'ouvre défilé jusqu'au bouton du bas et la note est cachée.
  $('results-report').focus({ preventScroll: true });
}

// Un constat du rapport : sévérité, axe, emplacement, problème et piste de correction. Aucune action sur le dépôt
// audité : on n'en a en général qu'un accès en lecture.
function findingItem(f, i) {
  const li = document.createElement('li');
  li.style.setProperty('--i', Math.min(i, 8));
  li.style.setProperty('--axis', `var(--axis-${f.axis})`);
  const where = f.line ? `${f.file}:${f.line}` : f.file;
  const head = document.createElement('p'); head.className = 'finding-head';
  const tag = document.createElement('span'); tag.className = `tag ${f.severity}`; tag.textContent = f.severity;
  const axis = document.createElement('span'); axis.className = 'axis-tag'; axis.textContent = AXIS_KEY[f.axis] ?? f.axis;
  const code = document.createElement('code'); code.textContent = where;
  head.append(tag, axis, code);
  const desc = document.createElement('p'); desc.textContent = f.description;
  li.append(head, desc);
  if (f.fix) {
    const fix = document.createElement('p'); fix.className = 'finding-fix';
    const b = document.createElement('strong'); b.textContent = 'Correction : ';
    fix.append(b, f.fix);
    li.append(fix);
  }
  return li;
}

function closeResults() {
  $('results').hidden = true;
  for (const el of document.body.children) el.inert = false;
  $('run').focus();
  kick();
}

let reportOpener = null;
async function openReport(opener = document.activeElement) {
  const p = projects[active];
  let res;
  try { res = await fetch(`/api/report?id=${p.id}${demo ? '&demo' : ''}`); } catch { res = null; }
  if (!res?.ok) { $('status').textContent = 'Rapport introuvable'; announce('Rapport introuvable'); return; }
  $('report-title').textContent = `Rapport · ${p.name}`;
  const { Marked } = await import('marked');
  // Sécurité : les rapports citent du code audité (ex. « <img src=x onerror=…> ») : le HTML brut du markdown
  // est affiché comme du texte, jamais interprété (sinon la charge XSS citée s'exécute dans le trieur).
  const escapeHtml = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const md = new Marked({ renderer: {
    html: ({ text }) => escapeHtml(text),
    // Liens : seulement http(s), ancres et chemins relatifs (pas de javascript: ni data:).
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens);
      return /^(https?:|#|\.?\/|[\w-]+\.md)/i.test(href ?? '') ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${label}</a>` : label;
    },
    image: ({ text }) => escapeHtml(text ?? ''),
  } });
  $('report-body').innerHTML = md.parse(await res.text());
  $('report-body').scrollTop = 0;
  reportOpener = opener instanceof HTMLElement ? opener : $('run');
  $('report').hidden = false;
  // Le reste de la page devient inerte : focus et lecteur d'écran restent dans le panneau.
  for (const el of document.body.children) if (el !== $('report') && el.tagName !== 'SCRIPT') el.inert = true;
  $('close').focus();
}

function closeReport() {
  $('report').hidden = true;
  for (const el of document.body.children) el.inert = false;
  // Retour du focus sur le bouton qui a ouvert le panneau (ou « Lancer » s'il est désactivé).
  const back = reportOpener && !reportOpener.disabled ? reportOpener : $('run');
  back.focus();
  kick();
}

// ---------- Tableau de bord ----------
// Dernier rapport de chaque projet (/api/overview), dans un tableau triable. Un clic sur un dépôt ouvre ses résultats.
const OV_COLS = [
  { key: 'name', label: 'Dépôt', get: (r) => r.name.toLowerCase() },
  { key: 'grade', label: 'Note', get: (r) => r.grade },
  { key: 'score', label: 'Score', get: (r) => r.score, num: true },
  ...AXES.map((a) => ({ key: a, label: AXIS_KEY[a], axis: a, get: (r) => r.axes.find((x) => AXIS_VAR[x.label] === a)?.score ?? -1, num: true })),
  { key: 'crit', label: 'Critiques', get: (r) => r.axes.reduce((n, x) => n + x.critique, 0), num: true },
  { key: 'date', label: 'Audité le', get: (r) => r.date ?? '' },
];
let ovRows = [], ovSort = { key: 'score', dir: 1 }, ovOpener = null;
async function openOverview() {
  ovOpener = document.activeElement;
  let rows = null;
  try { const r = await fetch('/api/overview'); if (r.ok) rows = await r.json(); } catch { /* serveur injoignable */ }
  if (!rows) {
    // Cas typique : serveur lancé avant l'ajout de /api/overview. Message visible, pas seulement dans le statut.
    const msg = 'Tableau de bord indisponible : relance le serveur (node dashboard/server.mjs).';
    $('status').textContent = msg; announce(msg);
    $('error').textContent = msg; $('error').hidden = false;
    setTimeout(() => { $('error').hidden = true; }, 5000);
    return;
  }
  ovRows = rows;
  renderOverview();
  $('overview').hidden = false;
  for (const el of document.body.children) if (el !== $('overview') && el.tagName !== 'SCRIPT') el.inert = true;
  $('overview-close').focus();
}
function renderOverview() {
  const col = OV_COLS.find((c) => c.key === ovSort.key);
  const rows = ovRows.slice().sort((a, b) => {
    const x = col.get(a), y = col.get(b);
    return (x < y ? -1 : x > y ? 1 : 0) * ovSort.dir || a.name.localeCompare(b.name);
  });
  const crit = ovRows.reduce((n, r) => n + r.axes.reduce((m, x) => m + x.critique, 0), 0);
  const avg = ovRows.length ? Math.round(ovRows.reduce((n, r) => n + r.score, 0) / ovRows.length) : 0;
  $('overview-summary').textContent = ovRows.length
    ? `${ovRows.length} projet${ovRows.length > 1 ? 's' : ''} audité${ovRows.length > 1 ? 's' : ''} · score moyen ${avg}/100 · ${crit} constat${crit > 1 ? 's' : ''} critique${crit > 1 ? 's' : ''} au total.`
    : 'Aucun rapport pour l\'instant : lance un audit.';
  $('overview-head').replaceChildren(...OV_COLS.map((c) => {
    const th = document.createElement('th'); th.scope = 'col';
    if (c.num) th.className = 'num';
    if (c.key === ovSort.key) th.setAttribute('aria-sort', ovSort.dir > 0 ? 'ascending' : 'descending');
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c.label;
    b.onclick = () => { ovSort = { key: c.key, dir: ovSort.key === c.key ? -ovSort.dir : 1 }; renderOverview(); $('overview-head').querySelector(`[data-k="${c.key}"]`)?.focus(); };
    b.dataset.k = c.key;
    th.append(b);
    return th;
  }));
  $('overview-body').replaceChildren(...rows.map((r, i) => {
    const tr = document.createElement('tr'); tr.style.setProperty('--i', Math.min(i, 12));
    const td = (cls, content) => { const c = document.createElement('td'); if (cls) c.className = cls; c.append(...[].concat(content)); tr.append(c); return c; };
    const open = document.createElement('button'); open.type = 'button'; open.textContent = r.name;
    open.setAttribute('aria-label', `Ouvrir les résultats de ${r.name}`);
    open.onclick = () => { closeOverview(); const i = projects.findIndex((p) => p.id === r.id); if (i >= 0) { select(i, { silent: true }); showResults(); } };
    const where = document.createElement('small'); where.textContent = r.hackathon ? 'Dépôt du hackathon' : r.added ? 'Ajouté depuis GitHub' : 'Projet du poste';
    td('name-cell', [open, where]);
    td('grade-cell', r.grade).dataset.grade = r.grade;
    td('num', `${r.score}`);
    for (const a of AXES) {
      const x = r.axes.find((y) => AXIS_VAR[y.label] === a);
      const c = td('num axis-cell', x ? `${x.score}` : '—');
      c.style.setProperty('--axis', `var(--axis-${a})`);
      if (x) { const m = document.createElement('span'); m.className = 'mini'; m.setAttribute('aria-hidden', 'true');
        const f = document.createElement('span'); f.style.setProperty('--w', `${x.score}%`); m.append(f); c.append(m); }
    }
    const n = r.axes.reduce((m, x) => m + x.critique, 0);
    const cc = td('num', `${n}`); if (n) cc.classList.add('crit');
    td('', r.date ? fmtDate(r.date) : '—');
    return tr;
  }));
}
function closeOverview() {
  $('overview').hidden = true;
  for (const el of document.body.children) el.inert = false;
  (ovOpener instanceof HTMLElement && !ovOpener.disabled ? ovOpener : $('run')).focus();
  kick();
}

// ---------- Ajout d'un dépôt GitHub ----------
let addOpener = null;
function openAdd() {
  addOpener = document.activeElement;
  $('add-status').textContent = ''; $('add-status').classList.remove('is-error');
  $('add-url').removeAttribute('aria-invalid');
  $('add').hidden = false;
  for (const el of document.body.children) if (el !== $('add') && el.tagName !== 'SCRIPT') el.inert = true;
  $('add-url').focus();
}
function closeAdd() {
  if ($('add-submit').disabled) return;   // clonage en cours : on attend la réponse
  $('add').hidden = true;
  for (const el of document.body.children) el.inert = false;
  (addOpener instanceof HTMLElement && !addOpener.disabled ? addOpener : $('run')).focus();
  kick();
}
const addError = (msg) => {
  $('add-status').textContent = msg; $('add-status').classList.add('is-error');
  $('add-url').setAttribute('aria-invalid', 'true'); $('add-url').focus();
};
$('add-form').onsubmit = async (e) => {
  e.preventDefault();
  const url = $('add-url').value.trim();
  if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(url)) return addError('Format attendu : https://github.com/propriétaire/dépôt');
  $('add-url').removeAttribute('aria-invalid'); $('add-status').classList.remove('is-error');
  $('add-submit').disabled = true; $('add-submit').textContent = 'Clonage en cours…';
  $('add-status').textContent = 'Clonage du dépôt, cela peut prendre quelques secondes…';
  let res = null, data = null;
  try { res = await fetch('/api/clone', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
    data = await res.json(); } catch { /* serveur injoignable ou ancien serveur */ }
  $('add-submit').disabled = false; $('add-submit').textContent = 'Cloner et ajouter';
  if (!res?.ok || !data) return addError(data?.error ?? (res?.status === 404 ? 'Serveur pas à jour : relance node dashboard/server.mjs.' : 'Serveur injoignable.'));
  // Liste rechargée (le serveur vient de la rescanner) puis sélection du dépôt ajouté.
  try { projects = await (await fetch('/api/projects')).json(); } catch { return addError('Dépôt cloné, mais la liste n\'a pas pu être rechargée.'); }
  $('picker').replaceChildren(...projects.map((p, i) => new Option(`${pad(i + 1)} · ${p.name}`, String(i))));
  ['picker', 'run', 'prev', 'next'].forEach((id) => { $(id).disabled = false; });
  const i = Math.max(0, projects.findIndex((p) => p.id === data.id));
  $('add-url').value = '';
  closeAdd();
  select(i, { silent: true });
  announce(`${data.name} ${data.existed ? 'était déjà ajouté' : 'ajouté'} : projet ${i + 1} sur ${projects.length}`);
  $('status').textContent = data.existed ? 'Dépôt déjà présent' : 'Dépôt ajouté';
};

// ---------- Interactions ----------
$('prev').onclick = () => select(active - 1);
$('next').onclick = () => select(active + 1);
$('run').onclick = () => (reuseReport(projects[active]) ? showResults() : runAudit());
// Rapport existant (par exemple celui de l'équipe sur les dépôts du hackathon) : même écran de résultats qu'après un audit.
$('open').onclick = () => (reuseReport(projects[active]) ? runAudit() : showResults());
$('close').onclick = closeReport;
// Bouton son : état mémorisé entre les visites.
const syncSound = () => { $('sound').setAttribute('aria-pressed', String(!sound.muted)); $('sound').textContent = sound.muted ? 'Son : coupé' : 'Son : activé'; };
$('sound').onclick = () => { sound.toggle(); syncSound(); };
syncSound();
const syncMotion = () => { $('motion').setAttribute('aria-pressed', String(!motionOff)); $('motion').textContent = motionOff ? 'Animations : coupées' : 'Animations : activées'; };
$('motion').onclick = () => {
  motionOff = !motionOff;
  localStorage.setItem('trieur-motion', motionOff ? 'off' : 'on');
  reduceMotion = motionQuery.matches || motionOff;
  document.documentElement.classList.toggle('no-motion', motionOff);
  syncMotion(); kick();
};
syncMotion();
$('results-close').onclick = closeResults;
$('overview-open').onclick = openOverview;
$('add-open').onclick = openAdd;
$('add-close').onclick = closeAdd;
$('overview-close').onclick = closeOverview;
$('results-report').onclick = () => { closeResults(); openReport($('open')); };
// Revenir au siège onepoint (étages et salles) après l'avoir quitté : la scène se rejoue, puis les résultats reviennent.
$('results-building').onclick = () => { closeResults(); showResults({ building: true }); };
$('report-building').onclick = () => { closeReport(); showResults({ building: true }); };
$('picker').onchange = (e) => select(Number(e.target.value), { silent: true });

let wheelLock = 0;
addEventListener('wheel', (e) => {
  if (!$('report').hidden || !$('results').hidden || !$('overview').hidden || !$('add').hidden || Math.abs(e.deltaY) < 8 || performance.now() < wheelLock) return;
  wheelLock = performance.now() + 380;
  select(active + Math.sign(e.deltaY));
}, { passive: true });
addEventListener('keydown', (e) => {
  if (!$('report').hidden) {
    if (e.key === 'Escape') closeReport();
    return;
  }
  if (!$('results').hidden) {
    if (e.key === 'Escape') closeResults();
    return;
  }
  if (!$('overview').hidden) {
    if (e.key === 'Escape') closeOverview();
    return;
  }
  if (!$('add').hidden) {
    if (e.key === 'Escape') closeAdd();
    return;
  }
  // Les flèches gardent leur rôle natif dans le select et ne doivent pas changer de projet deux fois.
  if (e.target instanceof HTMLSelectElement || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') select(active + 1);
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') select(active - 1);
});
let touchY = null;
addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => {
  if (touchY === null || !$('report').hidden || !$('results').hidden || !$('overview').hidden || !$('add').hidden) return;
  const dy = touchY - e.changedTouches[0].clientY;
  if (Math.abs(dy) > 40) select(active + Math.sign(dy));
  touchY = null;
});

// Survol d'un onglet : sélectionne le projet. Petit délai pour ne pas tout faire défiler en traversant le trieur.
const ray = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hoverTimer = 0, hovered = -1;
// Écran tactile : pas de survol, un appui sur l'onglet fait la même chose.
canvas.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') pick(e, 0); });
// Raycast au plus une fois par image : pointermove peut tirer bien plus souvent que l'écran ne se rafraîchit.
let pendingMove = null;
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  if (!pendingMove) requestAnimationFrame(() => { const ev = pendingMove; pendingMove = null; pick(ev, 90); });
  pendingMove = e;
});
function pick(e, delay) {
  if (running || !$('report').hidden || !tabMeshes.length) return;
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(pointer, camera);
  // Onglet ou page : les deux sélectionnent le dossier.
  const hit = ray.intersectObjects(sliders.filter((sl) => sl.visible), true)[0];
  let o = hit?.object; while (o && o.userData.k === undefined) o = o.parent;
  const k = o ? o.userData.k : -1;
  canvas.style.cursor = k >= 0 ? 'pointer' : '';
  if (k === hovered) return;
  hovered = k;
  clearTimeout(hoverTimer);
  if (k >= 0) {
    // Premier survol réussi : l'indice a rempli son rôle.
    $('hint').classList.add('is-off');
    hoverTimer = setTimeout(() => { select(Math.floor(active / FOLDERS) * FOLDERS + k); sound.tick(); }, delay);
  }
}
canvas.addEventListener('pointerleave', () => { hovered = -1; clearTimeout(hoverTimer); canvas.style.cursor = ''; });

const mouse = new THREE.Vector2();
let interacted = false;
for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) {
  addEventListener(ev, () => { if (!interacted) { interacted = true; kick(); } }, { passive: true, once: true });
}
// Préchargement des effets dès que l'utilisateur s'approche du bouton : le lancement reste instantané.
for (const ev of ['pointerenter', 'focus']) $('run').addEventListener(ev, () => { loadFxModules(); }, { once: true });
addEventListener('pointermove', (e) => {
  mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  if (!reduceMotion) kick();
});

// ---------- Boucle ----------
// Rendu à la demande : la boucle s'arrête quand tout est immobile (mouvement réduit) ou quand l'onglet est caché,
// et kick() la relance au moindre changement.
const clock = new THREE.Clock();
let rafId = 0;
function kick() {
  if (!rafId && model && !document.hidden) rafId = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; } else kick();
});
let lastT = 0;
function frame() {
  rafId = 0;
  const t = clock.getElapsedTime();
  const dt = Math.min(0.05, t - lastT); lastT = t;
  const boost = fx?.update(t, dt);
  const before = rig.rotation.y + rig.rotation.x + lift.reduce((a, b) => a + b, 0);
  const target = BASE_YAW + (boost ? boost.yaw : 0) + (reduceMotion ? 0 : Math.sin(t * 0.25) * 0.08 + mouse.x * 0.15);
  rig.rotation.y += (target - rig.rotation.y) * (boost ? 0.12 : 0.05);
  // Absorption par le trou noir : le trieur rétrécit vers le centre de la scène, puis regrandit une fois fini.
  const sc = boost ? boost.scale : rig.scale.x + (1 - rig.scale.x) * 0.08;
  rig.scale.setScalar(sc);
  if (fit) rig.position.copy(fit.center).multiplyScalar(1 - sc);
  rig.rotation.x += ((reduceMotion ? 0 : mouse.y * 0.06) - rig.rotation.x) * 0.05;
  const k = active % FOLDERS;
  sliders.forEach((s, i) => {
    const goal = boost ? boost.offsets[i] : i === k ? LIFT : 0;
    lift[i] += (goal - lift[i]) * (reduceMotion ? 1 : 0.12);
    s.position.y = s.userData.y0;
    s.position.x = lift[i];
  });
  if (post?.on) {
    if (boost?.collapse) { post.shock(); sound.boom(); }
    if (boost?.hole) sound.hole();
    post.render(t, dt, fx.level, fx.beat, boost?.flash ?? 0);
  } else renderer.render(scene, camera);
  const after = rig.rotation.y + rig.rotation.x + lift.reduce((a, b) => a + b, 0);
  // Le balancement lent ne s'arrête jamais sauf en mouvement réduit : on ne boucle que s'il reste du mouvement.
  // Le balancement continu ne démarre qu'après une première interaction : au chargement on ne rend que
  // tant que quelque chose bouge (perf : moins de travail sur le thread principal pendant le chargement).
  if ((!reduceMotion && interacted) || fx?.running || Math.abs(after - before) > 1e-5) kick();
}

new GLTFLoader().load('/trieur.glb', (gltf) => {
  model = gltf.scene;
  // Centre le trieur sur l'origine du rig.
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(new THREE.Vector3(center.x, box.min.y, center.z));
  rig.add(model);
  for (let n = 1; n <= FOLDERS; n++) {
    const s = model.getObjectByName(`Folder${n}Slider`);
    // Le .glb a été exporté avec Folder4 sorti de 12,7 cm : tous les intercalaires repartent rangés.
    s.userData.y0 = 0;
    sliders.push(s);
    const tab = model.getObjectByName(`Folder${n}Tab`);
    tab.userData.k = n - 1;
    s.userData.k = n - 1;
    // Allonge l'onglet vers l'extérieur (bord gauche fixe) pour faire de la place au nom.
    const half = 0.0175;
    tab.scale.x = TAB_SCALE_X;
    tab.position.x += half * (TAB_SCALE_X - 1);
    tabMeshes.push(tab);
    // Onglet multi-primitives : GLTFLoader en fait un groupe de maillages (un par matériau).
    const mats = [];
    tab.traverse((o) => { if (o.isMesh) mats.push(...[o.material].flat()); });
    const edge = mats.find((m) => m.name.endsWith('Edge'));
    // Une seule texture par onglet, partagée par les deux faces et redessinée en place (pas de recréation).
    const tabState = { edge, color: '#' + edge.color.getHexString(THREE.SRGBColorSpace), key: '', ...makeTabTexture() };
    for (const m of [mats.find((x) => x.name.endsWith('Front')), mats.find((x) => x.name.endsWith('Back'))]) {
      m.map = tabState.texture; m.color.set(0xffffff); m.needsUpdate = true;
    }
    tabs.push(tabState);
  }
  // Cadrage calculé sur le trieur réel (onglets allongés + marge de l'intercalaire sorti) plutôt qu'à la main.
  // Boîte prise dans le repère du rig (non tourné) puis tournée de BASE_YAW : une AABB monde serait trop large.
  rig.rotation.set(0, 0, 0); rig.updateMatrixWorld(true);
  const frameBox = new THREE.Box3().setFromObject(model);
  frameBox.max.x += LIFT;
  rig.rotation.y = BASE_YAW; rig.updateMatrixWorld(true);
  const corners = [];
  for (let i = 0; i < 8; i++) corners.push(new THREE.Vector3(i & 1 ? frameBox.max.x : frameBox.min.x, i & 2 ? frameBox.max.y : frameBox.min.y, i & 4 ? frameBox.max.z : frameBox.min.z).applyMatrix4(rig.matrixWorld));
  fit = { center: frameBox.getCenter(new THREE.Vector3()).applyMatrix4(rig.matrixWorld), corners };
  if (projects.length) select(active, { silent: true });
  resize();
}, undefined, () => showError('Modèle 3D introuvable'));

function showError(msg) {
  $('error').textContent = msg; $('error').hidden = false;
  $('status').textContent = 'Erreur';
}

$('hint').textContent = coarse ? 'Touche un onglet' : 'Survole un onglet';
// Mode démo bien visible : il rejoue toujours le même faux audit (rapport d'équipe audit-00, note C 67/100).
if (demo) {
  const badge = document.createElement('p');
  badge.className = 'demo-badge';
  badge.innerHTML = 'Mode démo : audit simulé, résultat toujours identique (C · 67/100). <a href="/">Quitter la démo</a>';
  document.body.append(badge);
}
resize();
document.fonts.ready.then(() => { fitName(); return loadProjects(); }).catch((e) => {
  showError(e.message);
  $('name').textContent = 'Indisponible';
  ['run', 'prev', 'next'].forEach((id) => { $(id).disabled = true; });
  fitName();
});
