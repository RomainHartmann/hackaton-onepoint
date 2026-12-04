// Animations d'entrée dans les salles depuis la façade du siège onepoint :
//   - rez-de-chaussée : la caméra s'approche de la porte du n° 29, la porte s'ouvre, on entre ;
//   - étages : un personnage arrive avec une échelle, la pose contre la façade, grimpe, ouvre une fenêtre,
//     et la caméra entre par la fenêtre.
// Tout est construit en code (low poly, ombrage plat) et joué dans la scène du bâtiment ; un clic ou Échap
// passe directement à la fin. Unités : mètres, comme le modèle.
import * as THREE from 'three';

const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;

export function createEntry({ scene, camera, model, bands, front, facade }) {
  const flat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
  const box = (w, h, d, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m;
  };

  // ---- Porte du n° 29 : on la fait pivoter autour de son bord gauche (charnière).
  const doorMeshes = ['Door', 'DoorPanels'].map((n) => model.getObjectByName(n)).filter(Boolean);
  const doorBox = new THREE.Box3();
  doorMeshes.forEach((m) => doorBox.expandByObject(m));
  const hinge = new THREE.Group();
  hinge.position.set(doorBox.min.x, 0, doorBox.max.z);
  model.add(hinge);
  doorMeshes.forEach((m) => hinge.attach(m));
  const doorCenter = doorBox.getCenter(new THREE.Vector3());

  // ---- Personnage, échelle et volet de fenêtre (cachés hors animation).
  const actor = new THREE.Group(); actor.visible = false; scene.add(actor);
  const person = new THREE.Group(); actor.add(person);
  const jacket = flat('#e2602d'), pants = flat('#2c3442'), skin = flat('#e0ac7e'), helmet = flat('#f2c200');
  const legL = box(0.16, 0.85, 0.18, pants, -0.1, 0.43, 0, person);
  const legR = box(0.16, 0.85, 0.18, pants, 0.1, 0.43, 0, person);
  box(0.46, 0.65, 0.26, jacket, 0, 1.2, 0, person);
  const armL = box(0.13, 0.6, 0.14, jacket, -0.3, 1.2, 0, person);
  const armR = box(0.13, 0.6, 0.14, jacket, 0.3, 1.2, 0, person);
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), skin); head.position.set(0, 1.68, 0); person.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), helmet); hat.position.set(0, 1.72, 0); person.add(hat);
  [legL, legR, armL, armR].forEach((l) => l.geometry.translate(0, -l.geometry.parameters.height / 2 + 0.05, 0));
  legL.position.y = legR.position.y = 0.88; armL.position.y = armR.position.y = 1.5;

  const ladderMat = flat('#b8bcc2');
  const ladder = new THREE.Group(); actor.add(ladder);
  let ladderLen = 8;
  function buildLadder(len) {
    ladder.clear(); ladderLen = len;
    for (const sx of [-0.28, 0.28]) box(0.07, len, 0.07, ladderMat, sx, len / 2, 0, ladder);
    for (let y = 0.3; y < len; y += 0.35) box(0.56, 0.05, 0.05, ladderMat, 0, y, 0, ladder);
  }

  const sash = new THREE.Group(); actor.add(sash);   // battant de fenêtre, charnière à gauche
  const glassMat = new THREE.MeshStandardMaterial({ color: '#9cc0dd', metalness: 0.6, roughness: 0.15, transparent: true, opacity: 0.85 });
  const frameMat = flat('#3d4a48');
  const pane = box(1.6, 2.2, 0.06, glassMat, 0.8, 0, 0, sash);
  for (const [w, h, x, y] of [[1.7, 0.08, 0.8, 1.1], [1.7, 0.08, 0.8, -1.1], [0.08, 2.3, 0, 0], [0.08, 2.3, 1.6, 0]]) box(w, h, 0.08, frameMat, x, y, 0.02, sash);
  const hole = box(1.6, 2.2, 0.02, new THREE.MeshBasicMaterial({ color: '#0d1014' }), 0.8, 0, -0.05, sash.parent);
  void pane;

  let anim = null;

  /** Joue l'entrée vers l'étage i ; se résout à la fin (ou au premier clic / Échap). */
  function play(i, reduceMotion) {
    if (reduceMotion) return Promise.resolve();
    return new Promise((resolve) => {
      const from = { pos: camera.position.clone(), look: lookAtPoint() };
      anim = i === 0 ? doorAnim(from, resolve) : ladderAnim(i, from, resolve);
      const skip = () => finish();
      const finish = () => {
        removeEventListener('pointerdown', skip, true); removeEventListener('keydown', onKey, true);
        const a = anim; anim = null; a?.end(); resolve();
      };
      const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } };
      // Laisse passer le clic qui a lancé l'animation, puis écoute les suivants.
      setTimeout(() => { addEventListener('pointerdown', skip, true); addEventListener('keydown', onKey, true); }, 50);
      anim.finish = finish;
    });
  }

  function lookAtPoint() {
    const d = new THREE.Vector3(); camera.getWorldDirection(d);
    return camera.position.clone().addScaledVector(d, 30);
  }
  const look = new THREE.Vector3();
  function moveCamera(from, toPos, toLook, k) {
    camera.position.lerpVectors(from.pos, toPos, k);
    look.lerpVectors(from.look, toLook, k);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  }

  // ---- Porte : approche (0–1,4 s), ouverture (1,2–2,2 s), entrée (2,1–3,1 s).
  function doorAnim(from, resolve) {
    const t0 = performance.now();
    const near = new THREE.Vector3(doorCenter.x, doorCenter.y + 0.3, front + 6);
    const inside = new THREE.Vector3(doorCenter.x, doorCenter.y, doorBox.min.z - 2);
    return {
      update(now) {
        const t = (now - t0) / 1000;
        if (t < 2.1) moveCamera(from, near, doorCenter, ease(t / 1.4));
        else moveCamera({ pos: near, look: doorCenter }, inside, new THREE.Vector3(doorCenter.x, doorCenter.y, -20), ease((t - 2.1) / 1));
        hinge.rotation.y = -1.7 * ease((t - 1.2) / 1);
        if (t > 3.1) this.finish();
      },
      end() { hinge.rotation.y = 0; },
    };
  }

  // ---- Échelle : arrivée (0–1,6 s), pose (1,6–2,6 s), montée (2,6–4,4 s), fenêtre (4,4–5,1 s), entrée (5–6 s).
  function ladderAnim(i, from, resolve) {
    const [y0, y1] = bands[i];
    const winY = y0 + Math.min(2.6, (y1 - y0) * 0.55);              // milieu de la fenêtre de l'étage
    const x = lerp(facade.min.x, facade.max.x, i === 1 ? 0.28 : 0.62);
    const baseZ = front + 1.6;                                        // pied de l'échelle sur le trottoir
    const len = Math.hypot(winY - 1.2, baseZ - front);
    const tilt = Math.atan2(baseZ - front, winY - 1.2);               // inclinaison contre la façade
    buildLadder(len);
    actor.visible = true;
    sash.position.set(x - 0.8, winY, front - 0.02); sash.rotation.y = 0;
    hole.position.set(x, winY, front - 0.06);
    // Plan large : on voit le trottoir, l'échelle entière et la fenêtre visée.
    const camNear = new THREE.Vector3(x + 5, winY * 0.55, front + 26);
    const camWin = new THREE.Vector3(x, winY + 0.2, front + 2.2);
    const t0 = performance.now();
    return {
      update(now) {
        const t = (now - t0) / 1000;
        // Caméra : plan large sur la scène, puis approche de la fenêtre, puis entrée.
        if (t < 4.6) moveCamera(from, camNear, new THREE.Vector3(x, winY * 0.6, front), ease(t / 1.6));
        else if (t < 5.2) moveCamera({ pos: camNear, look: new THREE.Vector3(x, winY * 0.6, front) }, camWin, new THREE.Vector3(x, winY, front), ease((t - 4.6) / 0.6));
        else moveCamera({ pos: camWin, look: new THREE.Vector3(x, winY, front) }, new THREE.Vector3(x, winY, front - 3), new THREE.Vector3(x, winY, -30), ease((t - 5.2) / 0.8));

        // Personnage et échelle.
        const walk = ease(t / 1.6);
        const stand = ease((t - 1.6) / 1);
        const climb = ease((t - 2.6) / 1.8);
        const swing = Math.sin(t * 9) * 0.5 * (t < 1.6 ? 1 : 0);
        legL.rotation.x = swing; legR.rotation.x = -swing; armL.rotation.x = -swing; armR.rotation.x = swing;
        if (t < 2.6) {
          // Marche le long de la façade en portant l'échelle à l'horizontale, puis la redresse.
          person.position.set(lerp(x - 9, x, walk), 0, baseZ + 0.5);
          person.rotation.y = t < 1.6 ? Math.PI / 2 : lerp(Math.PI / 2, Math.PI, stand);
          ladder.position.set(person.position.x, 1.3 * (1 - stand), baseZ + 0.25);
          ladder.rotation.set(-tilt * stand, 0, (1 - stand) * Math.PI / 2);
        } else {
          // Montée le long de l'échelle (barreau après barreau : petit balancement des bras).
          ladder.position.set(x, 0, baseZ); ladder.rotation.set(-tilt, 0, 0);
          const up = climb * (len - 1.9);
          person.rotation.y = Math.PI;
          person.position.set(x, Math.cos(tilt) * up, baseZ - Math.sin(tilt) * up + 0.35);
          const rung = Math.sin(t * 10) * 0.6 * (climb < 1 ? 1 : 0);
          armL.rotation.x = -2.6 + rung; armR.rotation.x = -2.6 - rung; legL.rotation.x = rung * 0.6; legR.rotation.x = -rung * 0.6;
        }
        // Fenêtre : le battant pivote vers l'extérieur.
        sash.rotation.y = 1.5 * ease((t - 4.4) / 0.7);
        if (t > 6) this.finish();
      },
      end() { actor.visible = false; sash.rotation.y = 0; },
    };
  }

  return {
    play,
    get running() { return Boolean(anim); },
    update(now) { anim?.update(now); },
  };
}
