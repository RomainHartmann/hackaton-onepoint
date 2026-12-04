// Scène de transition avant l'écran de résultats : le siège onepoint (29 rue des Sablons) vu de face,
// chaque étage portant un axe de l'audit, du bas vers le haut : Accessibilité (rez-de-chaussée, l'entrée),
// Sécurité (niveau bas de la halle vitrée), Green IT (niveau haut + toit, terrasses végétalisées et solaire).
// Les étages s'allument tour à tour avec leur score, puis la scène laisse place au rapport.
// Les hauteurs d'étage sont lues sur le modèle lui-même (nœuds LowerGlazing, UpperGlazing, Roof).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const FLOORS = ['Accessibilité', 'Sécurité', 'Green IT'];
const AXIS_VAR = { Accessibilité: 'a11y', Sécurité: 'security', 'Green IT': 'green' };
let modelPromise = null;

// Préchargement possible dès le lancement de l'audit : la scène est prête quand l'animation se termine.
export function preloadBuilding() {
  modelPromise ??= new GLTFLoader().loadAsync('/onepoint/onepoint.glb').then((g) => g.scene);
  return modelPromise;
}

/**
 * Joue la scène et se résout quand l'utilisateur continue (bouton, Échap, Entrée) ou au bout de la séquence.
 * @param {{ axes: {label:string, score:number, critique:number, majeure:number, mineure:number, total:number}[] }} data
 * @param {{ reduceMotion: boolean, onFloor?: (i:number) => void }} opts
 */
export async function playBuilding(data, { reduceMotion, onFloor } = {}) {
  let model;
  try { model = (await preloadBuilding()).clone(true); } catch { return; }   // modèle absent : on passe au rapport

  const stage = document.createElement('section');
  stage.className = 'building-stage';
  stage.setAttribute('role', 'dialog');
  stage.setAttribute('aria-modal', 'true');
  stage.setAttribute('aria-label', 'Résultats par étage du siège onepoint');
  stage.innerHTML = `<canvas aria-hidden="true"></canvas>
    <p class="building-title label"><span class="sq" aria-hidden="true"></span> onepoint · 29 rue des Sablons</p>
    <ol class="building-floors"></ol>
    <button type="button" class="primary building-next">Voir le rapport</button>`;
  document.body.append(stage);
  const canvas = stage.querySelector('canvas');
  const list = stage.querySelector('.building-floors');
  const next = stage.querySelector('.building-next');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight(0xfff1dd, 1.4); sun.position.set(-20, 30, 40);
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25), model);

  // Étages lus sur le modèle : bas/haut de chaque niveau, emprise de la façade sur rue.
  const box = (name) => new THREE.Box3().setFromObject(model.getObjectByName(name));
  const facade = box('StreetFacade').union(box('GlassHall'));
  const lower = box('LowerGlazing'), upper = box('UpperGlazing'), roof = box('Roof');
  const bands = [
    [facade.min.y, lower.min.y],          // rez-de-chaussée en pierre, entrée du n° 29
    [lower.min.y, upper.min.y],           // halle vitrée, niveau bas (bandeau opaque compris)
    [upper.min.y, roof.max.y],            // halle vitrée, niveau haut + toit
  ];
  const front = facade.max.z + 0.4;
  const width = facade.max.x - facade.min.x + 1;
  const cx = (facade.max.x + facade.min.x) / 2;

  // Un « plateau » lumineux par étage, posé devant la façade : il s'allume quand l'étage est révélé.
  const css = getComputedStyle(document.documentElement);
  const slabs = bands.map(([y0, y1], i) => {
    const color = new THREE.Color(css.getPropertyValue(`--axis-${AXIS_VAR[FLOORS[i]]}`).trim() || '#888');
    const g = new THREE.Group();
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(width, y1 - y0 - 0.2),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(fill.geometry),
      new THREE.LineBasicMaterial({ color: color.clone().multiplyScalar(1.6), transparent: true, opacity: 0 }));
    g.add(fill, edges);
    g.position.set(cx, (y0 + y1) / 2, front);
    scene.add(g);
    return { fill, edges, y: (y0 + y1) / 2, x: facade.max.x };
  });

  // Caméra de face, cadrée sur la façade (et le toit) avec de la marge pour les étiquettes à droite.
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
  const target = new THREE.Vector3(cx + width * 0.12, (facade.min.y + roof.max.y) / 2, front);
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 768;
    // Distance pour faire tenir la largeur (avec marge pour les étiquettes) ou la hauteur, selon l'écran.
    const needW = width * (narrow ? 1.15 : 1.6), needH = (roof.max.y - facade.min.y) * (narrow ? 2.2 : 1.35);
    const fovV = THREE.MathUtils.degToRad(camera.fov);
    const dist = Math.max(needH / 2 / Math.tan(fovV / 2), needW / 2 / (Math.tan(fovV / 2) * camera.aspect));
    target.x = cx + (narrow ? 0 : width * 0.18);
    // Mobile : le bâtiment remonte dans le tiers haut, les étiquettes s'empilent dessous (voir CSS).
    target.y = (facade.min.y + roof.max.y) / 2 - (narrow ? (roof.max.y - facade.min.y) * 0.55 : 0);
    camera.position.set(target.x, target.y + dist * 0.08, front + dist);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    // Matrices à jour avant de projeter les étiquettes (sinon elles se calent sur l'ancien cadrage).
    camera.updateMatrixWorld();
    place();
  }

  // Étiquettes HTML accrochées au bord droit de chaque étage (projection écran).
  const labels = data.axes
    .slice().sort((a, b) => FLOORS.indexOf(a.label) - FLOORS.indexOf(b.label))
    .map((a, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--axis', `var(--axis-${AXIS_VAR[a.label]})`);
      li.innerHTML = `<span class="floor-n">Étage ${i}</span><span class="floor-name"></span>
        <span class="floor-score"><b>0</b>/100</span><span class="floor-sev"></span>`;
      li.querySelector('.floor-name').textContent = a.label;
      li.querySelector('.floor-sev').textContent = `${a.critique} critique${a.critique > 1 ? 's' : ''} · ${a.total} constat${a.total > 1 ? 's' : ''}`;
      list.append(li);
      return { li, a };
    });
  const v = new THREE.Vector3();
  function place() {
    const narrow = innerWidth < 768;
    labels.forEach(({ li }, i) => {
      v.set(slabs[i].x + 0.8, slabs[i].y, front).project(camera);
      const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
      li.style.left = narrow ? '' : `${Math.round(x)}px`;
      li.style.top = narrow ? '' : `${Math.round(y)}px`;
    });
  }
  addEventListener('resize', resize);
  resize();

  // Séquence : chaque étage s'allume à son tour (bas → haut), score qui monte, puis attente de l'utilisateur.
  const t0 = performance.now();
  const STEP = reduceMotion ? 0 : 900, HOLD = 4200;
  const shown = new Set();
  let raf = 0, done;
  const finished = new Promise((r) => { done = r; });
  function frame(now) {
    const t = now - t0;
    slabs.forEach((s, i) => {
      const k = reduceMotion ? 1 : Math.min(1, Math.max(0, (t - 400 - i * STEP) / 500));
      s.fill.material.opacity = 0.28 * k + (k === 1 && !reduceMotion ? Math.sin(now / 400 + i) * 0.04 : 0);
      s.edges.material.opacity = k;
      if (k > 0 && !shown.has(i)) {
        shown.add(i);
        labels[i].li.classList.add('is-on');
        countUp(labels[i].li.querySelector('b'), labels[i].a.score, reduceMotion ? 0 : 900);
        onFloor?.(i);
      }
    });
    if (!reduceMotion) model.rotation.y = Math.sin(now / 3000) * 0.04;
    renderer.render(scene, camera);
    place();
    if (t > 400 + 3 * STEP + HOLD) return done();
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  const onKey = (e) => { if (e.key === 'Escape') done(); };
  addEventListener('keydown', onKey);
  next.onclick = () => done();
  for (const el of document.body.children) if (el !== stage && el.tagName !== 'SCRIPT') el.inert = true;
  next.focus({ preventScroll: true });

  await finished;
  cancelAnimationFrame(raf);
  removeEventListener('resize', resize);
  removeEventListener('keydown', onKey);
  for (const el of document.body.children) el.inert = false;
  stage.classList.add('is-leaving');
  await new Promise((r) => setTimeout(r, reduceMotion ? 0 : 450));
  renderer.dispose();
  stage.remove();
}

function countUp(el, to, ms) {
  if (!ms) { el.textContent = String(to); return; }
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = String(Math.round(to * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
