// Scène de transition avant l'écran de résultats : le siège onepoint (29 rue des Sablons) vu de face,
// chaque étage portant un axe de l'audit, du bas vers le haut : Accessibilité (rez-de-chaussée, l'entrée),
// Sécurité (niveau bas de la halle vitrée), Green IT (niveau haut + toit, terrasses végétalisées et solaire).
// Les étages s'allument tour à tour avec leur score. Un clic sur un étage fait entrer dans sa salle
// (rooms.js), où chaque constat de l'axe occupe un poste ; « Voir le rapport » mène à l'écran de résultats.
// Les hauteurs d'étage sont lues sur le modèle lui-même (nœuds LowerGlazing, UpperGlazing, Roof).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createRoom } from './rooms.js';
import { createEntry } from './entry.js';

const FLOORS = ['Accessibilité', 'Sécurité', 'Green IT'];
const AXIS_VAR = { Accessibilité: 'a11y', Sécurité: 'security', 'Green IT': 'green' };
let modelPromise = null;

// Préchargement possible dès le lancement de l'audit : la scène est prête quand l'animation se termine.
export function preloadBuilding() {
  modelPromise ??= new GLTFLoader().loadAsync('/onepoint/onepoint.glb').then((g) => g.scene);
  return modelPromise;
}

/**
 * Joue la scène et se résout quand l'utilisateur continue (« Voir le rapport » ou Échap depuis le bâtiment).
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
    <ol class="building-floors" aria-label="Étages : entrer dans une salle"></ol>
    <div class="room-ui" hidden>
      <button type="button" class="ghost room-back">← Retour au bâtiment</button>
      <h2 class="room-title"></h2>
      <section class="room-panel" aria-label="Constats de la salle">
        <p class="help room-help">Clique un poste dans la salle, ou un constat ci-dessous.</p>
        <ol class="room-list"></ol>
        <div class="room-detail" role="status" aria-live="polite"></div>
      </section>
    </div>
    <button type="button" class="primary building-next">Voir le rapport</button>`;
  document.body.append(stage);
  // La bannière « onepoint. » est en drapeau (perpendiculaire à la façade) : vue de face, on n'en voyait que la tranche.
  // On la fait pivoter d'un quart de tour autour de son propre centre pour la présenter face à la caméra.
  const banner = model.getObjectByName('Banner');
  if (banner) {
    const pivot = new THREE.Group();
    new THREE.Box3().setFromObject(banner).getCenter(pivot.position);
    banner.parent.add(pivot);
    pivot.attach(banner);
    pivot.rotation.y = -Math.PI / 2;
  }
  const canvas = stage.querySelector('canvas');
  const list = stage.querySelector('.building-floors');
  const next = stage.querySelector('.building-next');
  const roomUi = stage.querySelector('.room-ui');
  const KEY = { Accessibilité: 'a11y', Sécurité: 'security', 'Green IT': 'green' };
  // Matériaux du bâtiment par nom : les salles les réutilisent pour garder exactement le même style.
  const mats = {};
  model.traverse((o) => { if (o.isMesh) [o.material].flat().forEach((mt) => { if (mt.name) mats[mt.name] ??= mt; }); });
  let room = null;              // salle affichée (null = vue du bâtiment)
  const rooms = {};             // salles déjà construites, par axe
  const mouse = new THREE.Vector2();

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
  // Animations d'entrée : porte du rez-de-chaussée, échelle et fenêtre pour les étages (entry.js).
  const entry = createEntry({ scene, camera, model, bands, front, facade });
  const target = new THREE.Vector3(cx + width * 0.12, (facade.min.y + roof.max.y) / 2, front);
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    if (room) {
      // Écran en portrait : champ plus large et recul, pour voir la salle entière au-dessus du panneau.
      room.camera.aspect = w / h;
      room.camera.fov = w / h < 1 ? 80 : 62;
      // Hauteur d'yeux (≈ 1,7 m) : la vue plongeante écrasait les salles.
      // Recul et un peu plus haut que les yeux : on voit les dix postes d'un coup, sans vue plongeante.
      room.camera.position.set(0, w / h < 1 ? 2.8 : 2.4, w / h < 1 ? 4.5 : 3.6);
      // Portrait : vue plongeante, les postes apparaissent dans la moitié haute, au-dessus du panneau.
      // Desktop : le panneau des constats occupe la droite, on décale la vue pour garder les postes visibles.
      const shift = w / h < 1 ? 0 : 1.2;
      room.camera.position.x = shift;
      room.look.set(shift, w / h < 1 ? 0.9 : 1.2, -4.5);
      room.camera.lookAt(room.look);
      room.camera.updateProjectionMatrix();
    }
    camera.aspect = w / h;
    const narrow = w < 768;
    // Distance pour faire tenir la largeur (avec marge pour les étiquettes) ou la hauteur, selon l'écran.
    const needW = width * (narrow ? 1.15 : 1.6), needH = (roof.max.y - facade.min.y) * (narrow ? 2.2 : 1.35);
    const fovV = THREE.MathUtils.degToRad(camera.fov);
    const dist = Math.max(needH / 2 / Math.tan(fovV / 2), needW / 2 / (Math.tan(fovV / 2) * camera.aspect));
    target.x = cx + (narrow ? 0 : width * 0.18);
    // Mobile : le bâtiment remonte dans le tiers haut, les étiquettes s'empilent dessous (voir CSS).
    target.y = (facade.min.y + roof.max.y) / 2 - (narrow ? (roof.max.y - facade.min.y) * 0.55 : 0);
    if (entry.running) return;   // la caméra est pilotée par l'animation d'entrée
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
      li.innerHTML = `<button type="button" class="floor-btn"><span class="floor-n">Étage ${i} · entrer</span><span class="floor-name"></span>
        <span class="floor-score"><b>0</b>/100</span><span class="floor-sev"></span></button>`;
      li.querySelector('button').setAttribute('aria-label', `Entrer dans la salle ${a.label}, score ${a.score} sur 100`);
      li.querySelector('button').onclick = () => enterRoom(i);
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
  const STEP = reduceMotion ? 0 : 900;
  const shown = new Set();
  let raf = 0, done;
  const finished = new Promise((r) => { done = r; });
  function frame(now) {
    const t = now - t0;
    slabs.forEach((s, i) => {
      const k = reduceMotion ? 1 : Math.min(1, Math.max(0, (t - 400 - i * STEP) / 500));
      // Opacité fixe une fois allumé : la pulsation faisait « bouger » des ombres sur la façade.
      s.fill.material.opacity = 0.28 * k;
      s.edges.material.opacity = k;
      if (k > 0 && !shown.has(i)) {
        shown.add(i);
        labels[i].li.classList.add('is-on');
        countUp(labels[i].li.querySelector('b'), labels[i].a.score, reduceMotion ? 0 : 900);
        onFloor?.(i);
      }
    });
    if (room) {
      // Léger mouvement de tête avec la souris dans la salle.
      if (!reduceMotion) {
        room.camera.position.x += ((room.look.x + mouse.x * 0.6) - room.camera.position.x) * 0.05;
        room.camera.lookAt(room.look);
      }
      renderer.render(room.scene, room.camera);
    } else {
      // Bâtiment immobile : sa rotation faisait glisser la lumière et les ombres sur la façade.
      entry.update(now);
      renderer.render(scene, camera);
      if (!entry.running) place();
    }
    // Plus de fermeture automatique : l'utilisateur explore les salles à son rythme (WCAG 2.2.3).
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  // ---- Salles ---------------------------------------------------------------------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const findingsOf = (key) => (data.findings ?? []).filter((f) => f.axis === key);

  async function swap(fn, { fade = true } = {}) {
    // Sans fondu (fin d'une animation d'entrée ou de sortie) : bascule dans la même image, sinon une image
    // de la caméra au milieu du bâtiment s'intercale.
    if (fade) {
      stage.classList.add('is-switching');
      await new Promise((r) => setTimeout(r, reduceMotion ? 0 : 280));
    }
    fn();
    resize();
    stage.classList.remove('is-switching');
  }

  let currentFloor = 0;
  async function enterRoom(i) {
    if (entry.running || room) return;
    currentFloor = i;
    const label = labels[i].a.label, key = KEY[label];
    // Étiquettes et bouton masqués pendant l'animation d'entrée (porte ou échelle).
    list.hidden = true; next.hidden = true;
    // Salle préparée pendant l'animation (géométries et shaders compilés) : à la fin, on y est directement.
    rooms[key] ??= createRoom(key, findingsOf(key), mats);
    renderer.compile(rooms[key].scene, rooms[key].camera);
    const played = entry.running || !reduceMotion;
    await entry.play(i, reduceMotion);
    next.hidden = false;
    swap(() => {
      room = rooms[key];
      stage.classList.add('in-room');
      list.hidden = true; roomUi.hidden = false;
      roomUi.querySelector('.room-title').textContent = `Étage ${i} · ${label}`;
      const ol = roomUi.querySelector('.room-list');
      ol.replaceChildren(...room.stations.map((st) => {
        const f = st.userData.finding;
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button'; b.className = `room-item sev-${f.severity}`;
        b.textContent = `${f.id} · ${f.severity} · ${f.file}${f.line ? ':' + f.line : ''}`;
        b.onclick = () => focusStation(st);
        li.append(b);
        return li;
      }));
      roomUi.querySelector('.room-detail').textContent = room.stations.length ? '' : 'Aucun constat sur cet axe : salle en ordre.';
      roomUi.querySelector('.room-back').focus({ preventScroll: true });
      onFloor?.(i);
    }, { fade: !played });
  }

  // Sortie : retour immédiat devant la façade, puis l'ouvrier sort par la fenêtre (ou la porte) en salto ;
  // les étiquettes des étages reviennent à la fin.
  async function leaveRoom() {
    if (entry.running) return;
    const floor = currentFloor;
    await swap(() => {
      room = null;
      stage.classList.remove('in-room');
      roomUi.hidden = true; list.hidden = true; next.hidden = true;
    }, { fade: false });
    await entry.exit(floor, reduceMotion);
    resize();
    list.hidden = false; next.hidden = false;
    list.querySelectorAll('button')[floor]?.focus({ preventScroll: true });
  }
  roomUi.querySelector('.room-back').onclick = leaveRoom;

  let selected = null;
  function focusStation(st) {
    if (selected?.userData.lamp) selected.userData.lamp.scale.setScalar(1);
    selected = st;
    st.userData.lamp?.scale.setScalar(2.2);
    const f = st.userData.finding;
    const box2 = roomUi.querySelector('.room-detail');
    box2.replaceChildren();
    const h = document.createElement('p'); h.className = 'room-detail-head';
    h.textContent = `${f.id} · ${f.severity} · ${f.file}${f.line ? ':' + f.line : ''}`;
    const d = document.createElement('p'); d.textContent = f.description;
    const fix = document.createElement('p'); fix.className = 'help'; fix.textContent = f.fix ? `Correction : ${f.fix}` : '';
    box2.append(h, d, fix);
  }

  // Clic dans la scène : un étage (bâtiment) ou un poste (salle).
  canvas.addEventListener('pointermove', (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1));
  canvas.addEventListener('click', (e) => {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    if (room) {
      ray.setFromCamera(ndc, room.camera);
      const hit = ray.intersectObjects(room.stations, true)[0];
      let o = hit?.object; while (o && !o.userData.finding) o = o.parent;
      if (o) focusStation(o);
    } else {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(slabs.map((s) => s.fill))[0];
      if (hit) enterRoom(slabs.findIndex((s) => s.fill === hit.object));
    }
  });

  const onKey = (e) => { if (e.key === 'Escape') { if (room) leaveRoom(); else done(); } };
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
