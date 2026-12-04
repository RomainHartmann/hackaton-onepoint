import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { marked } from 'marked';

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
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Scène ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.9;
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(0.6, 1.2, 1);
scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
const rig = new THREE.Group();   // tourne lentement + suit la souris
rig.rotation.y = -0.85;
scene.add(rig);

const sliders = [];   // Folder{n}Slider, n = 1..10
const tabs = [];      // { front, back, edge } matériaux de chaque onglet
const tabMeshes = []; // Folder{n}Tab, cibles du survol
const lift = new Array(FOLDERS).fill(0);
let model;

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Sur mobile on recule pour garder le trieur entier entre l'en-tête et le titre.
  const mobile = w < 768;
  // Caméra serrée sur les onglets : c'est là que l'on choisit le projet.
  camera.position.set(0, mobile ? 0.6 : 0.45, mobile ? 1.75 : 1.05);
  camera.lookAt(mobile ? 0.13 : 0.15, mobile ? 0.1 : 0.14, 0);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ---------- Étiquettes d'onglets ----------
// Face avant de l'onglet : UV de BoxGeometry avec flipY=false, donc le canvas est retourné verticalement.
function tabTexture(text, index, color, highlight) {
  const c = document.createElement('canvas');
  c.width = TAB_W; c.height = TAB_H;
  const g = c.getContext('2d');
  g.translate(0, TAB_H); g.scale(1, -1);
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
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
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

function applyTheme(hex) {
  const c = new THREE.Color(hex);
  const hsl = {}; c.getHSL(hsl);
  // Duotone : encre saturée, fond très clair de la même teinte (comme le site de référence).
  const ink = new THREE.Color().setHSL(hsl.h, Math.max(0.55, hsl.s), 0.38);
  const bg = new THREE.Color().setHSL(hsl.h, 0.55, 0.9);
  document.documentElement.style.setProperty('--ink', '#' + ink.getHexString());
  document.documentElement.style.setProperty('--bg', '#' + bg.getHexString());
}

function labelTabs() {
  // Les 10 intercalaires affichent la « page » de projets qui contient le projet actif.
  const page = Math.floor(active / FOLDERS) * FOLDERS;
  tabs.forEach((tab, k) => {
    const p = projects[page + k];
    const color = '#' + tab.edge.color.getHexString(THREE.SRGBColorSpace);
    const map = tabTexture(p ? p.name : '—', p ? page + k + 1 : 0, color, page + k === active);
    for (const m of [tab.front, tab.back]) { m.map?.dispose(); m.map = map; m.color.set(0xffffff); m.needsUpdate = true; }
    sliders[k].visible = Boolean(p);
  });
}

let lastPage = -1;
function select(i) {
  if (!projects.length || running) return;
  active = (i + projects.length) % projects.length;
  const p = projects[active];
  const page = Math.floor(active / FOLDERS);
  if (tabs.length) { labelTabs(); lastPage = page; }
  $('name').textContent = p.name;
  $('year').textContent = p.lastCommit ? new Date(p.lastCommit).getFullYear() : '—';
  $('counter').textContent = `${pad(active + 1)} / ${pad(projects.length)}`;
  $('path').textContent = p.path;
  $('stack').textContent = p.stack.join(' · ') || 'Inconnue';
  $('last').textContent = fmtDate(p.lastCommit);
  $('report-state').textContent = p.hasReport ? 'Disponible' : 'Aucun';
  $('side-title').textContent = `Dossier ${pad(active + 1)}`;
  $('open').disabled = !p.hasReport;
  $('status').textContent = 'Projet à auditer';
  applyTheme(tabColor(active));
}

async function loadProjects() {
  const res = await fetch('/api/projects');
  if (!res.ok) throw new Error('Impossible de lister les projets');
  projects = await res.json();
  if (!projects.length) {
    $('name').textContent = 'Aucun projet';
    $('run').disabled = true;
    return;
  }
  select(0);
}

// ---------- Audit ----------
async function runAudit() {
  const p = projects[active];
  running = true;
  ['run', 'prev', 'next', 'open'].forEach((id) => { $(id).disabled = true; });
  $('log').replaceChildren();
  $('status').textContent = 'Audit en cours';
  const log = (text) => { const li = document.createElement('li'); li.textContent = text; $('log').append(li); li.scrollIntoView({ block: 'end' }); };

  const res = await fetch(`/api/audit?id=${p.id}`, { method: 'POST' });
  if (!res.ok || !res.body) {
    const { error } = await res.json().catch(() => ({ error: 'Erreur serveur' }));
    log(error);
    return finish(false);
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
      if (ev === 'log') log(data);
      if (ev === 'tick') {
        const s = Math.round(data.elapsed / 1000);
        $('status').textContent = `Audit en cours · ${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
      }
      if (ev === 'done') {
        p.hasReport = p.hasReport || data.code === 0;
        return finish(data.code === 0);
      }
    }
  }
  finish(false);
}

function finish(ok) {
  running = false;
  ['run', 'prev', 'next'].forEach((id) => { $(id).disabled = false; });
  select(active);
  $('status').textContent = ok ? 'Audit terminé' : 'Audit échoué';
  if (ok) openReport();
}

async function openReport() {
  const p = projects[active];
  const res = await fetch(`/api/report?id=${p.id}`);
  if (!res.ok) return;
  $('report-title').textContent = `Rapport · ${p.name}`;
  $('report-body').innerHTML = marked.parse(await res.text());
  $('report').hidden = false;
  $('close').focus();
}

// ---------- Interactions ----------
$('prev').onclick = () => select(active - 1);
$('next').onclick = () => select(active + 1);
$('run').onclick = runAudit;
$('open').onclick = openReport;
$('close').onclick = () => { $('report').hidden = true; $('run').focus(); };

let wheelLock = 0;
addEventListener('wheel', (e) => {
  if (!$('report').hidden || Math.abs(e.deltaY) < 8 || performance.now() < wheelLock) return;
  wheelLock = performance.now() + 380;
  select(active + Math.sign(e.deltaY));
}, { passive: true });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('report').hidden) return $('close').click();
  if (!$('report').hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') select(active + 1);
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') select(active - 1);
});
let touchY = null;
addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => {
  if (touchY === null || !$('report').hidden) return;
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
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pick(e, 90); });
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
  if (k >= 0) hoverTimer = setTimeout(() => select(Math.floor(active / FOLDERS) * FOLDERS + k), delay);
}
canvas.addEventListener('pointerleave', () => { hovered = -1; clearTimeout(hoverTimer); canvas.style.cursor = ''; });

const mouse = new THREE.Vector2();
addEventListener('pointermove', (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));

// ---------- Boucle ----------
const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime();
  const target = BASE_YAW + (reduceMotion ? 0 : Math.sin(t * 0.25) * 0.08 + mouse.x * 0.15);
  rig.rotation.y += (target - rig.rotation.y) * 0.05;
  rig.rotation.x += ((reduceMotion ? 0 : mouse.y * 0.06) - rig.rotation.x) * 0.05;
  const k = active % FOLDERS;
  sliders.forEach((s, i) => {
    const goal = i === k ? LIFT : 0;
    lift[i] += (goal - lift[i]) * (reduceMotion ? 1 : 0.12);
    s.position.y = s.userData.y0;
    s.position.x = lift[i];
  });
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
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
    tabs.push({ front: mats.find((m) => m.name.endsWith('Front')), back: mats.find((m) => m.name.endsWith('Back')), edge: mats.find((m) => m.name.endsWith('Edge')) });
  }
  window.__trieur = { model, THREE, camera, sliders };
  if (projects.length) { lastPage = -1; select(active); }
  frame();
}, undefined, () => showError('Modèle 3D introuvable'));

function showError(msg) { $('error').textContent = msg; $('error').hidden = false; }

document.fonts.ready.then(loadProjects).catch((e) => showError(e.message));
