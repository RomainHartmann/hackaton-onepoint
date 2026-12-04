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
  // flip : pivot placé aux hanches pour le salto de sortie ; le reste du temps il reste à l'origine.
  const flip = new THREE.Group(); actor.add(flip);
  const person = new THREE.Group(); flip.add(person);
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

  // Fenêtre : une vraie case de la verrière (entre deux montants et deux traverses du modèle), avec le verre
  // et l'acier du bâtiment. Le battant recouvre la case, l'intérieur sombre apparaît quand il s'ouvre.
  const sash = new THREE.Group(); actor.add(sash);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#141a20' }));
  actor.add(hole);
  const glassMat = model.getObjectByName('LowerGlazing')?.material ?? flat('#7fa6c9');
  const steelMat = model.getObjectByName('Mullions')?.material ?? flat('#3d4a48');
  const instances = (name) => {
    const im = model.getObjectByName(name); const out = [];
    if (!im?.isInstancedMesh) return out;
    const mtx = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    im.updateWorldMatrix(true, false);
    for (let k = 0; k < im.count; k++) {
      im.getMatrixAt(k, mtx); mtx.premultiply(im.matrixWorld).decompose(p, q, sc);
      out.push({ x: p.x, y: p.y, z: p.z, sx: sc.x, sy: sc.y });
    }
    return out;
  };
  const verticals = [...instances('Mullions'), ...instances('Pillars')];
  const horizontals = instances('Transoms');
  /** Case de vitrage du niveau `glazingName` la plus proche de `nearX` : { x0, x1, y0, y1, z }. */
  function windowCell(glazingName, nearX) {
    const g = new THREE.Box3().setFromObject(model.getObjectByName(glazingName));
    const xs = verticals.filter((v) => v.y > g.min.y && v.y < g.max.y)
      .map((v) => [v.x - v.sx / 2, v.x + v.sx / 2]).sort((a, b) => a[0] - b[0]);
    const ys = [[g.min.y, g.min.y], ...horizontals.filter((h) => h.y > g.min.y + 0.2 && h.y < g.max.y - 0.2)
      .map((h) => [h.y - h.sy / 2, h.y + h.sy / 2]), [g.max.y, g.max.y]].sort((a, b) => a[0] - b[0]);
    let best = null;
    for (let k = 0; k + 1 < xs.length; k++) {
      const x0 = xs[k][1], x1 = xs[k + 1][0];
      if (x1 - x0 < 0.4) continue;
      const d = Math.abs((x0 + x1) / 2 - nearX);
      if (!best || d < best.d) best = { d, x0, x1 };
    }
    // Rangée la plus haute du niveau (la grande vitre) : en bas de la halle, la première rangée n'est qu'une
    // petite imposte.
    let y0 = ys[0][1], y1 = ys[1][0];
    for (let k = 0; k + 1 < ys.length; k++) if (ys[k + 1][0] - ys[k][1] > y1 - y0) { y0 = ys[k][1]; y1 = ys[k + 1][0]; }
    return { x0: best?.x0 ?? nearX - 0.8, x1: best?.x1 ?? nearX + 0.8, y0, y1, z: g.max.z };
  }
  function fitSash(c) {
    const w = c.x1 - c.x0, h = c.y1 - c.y0;
    sash.clear();
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat); pane.position.set(w / 2, 0, 0); sash.add(pane);
    for (const [bw, bh, x, y] of [[w, 0.06, w / 2, h / 2], [w, 0.06, w / 2, -h / 2], [0.06, h, 0, 0], [0.06, h, w, 0]]) box(bw, bh, 0.05, steelMat, x, y, 0.02, sash);
    sash.position.set(c.x0, (c.y0 + c.y1) / 2, c.z + 0.03);
    hole.scale.set(w, h, 1); hole.position.set((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, c.z + 0.015);
  }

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
        // On bascule dans la salle dès que la caméra passe la porte (sinon on voyait l'intérieur vide du modèle).
        if (t > 2.75) this.finish();
      },
      end() { hinge.rotation.y = 0; },
    };
  }

  // ---- Échelle : arrivée (0–1,6 s), pose (1,6–2,6 s), montée (2,6–4,4 s), fenêtre (4,4–5,1 s), entrée (5–6 s).
  function ladderAnim(i, from, resolve) {
    const cell = windowCell(i === 1 ? 'LowerGlazing' : 'UpperGlazing', lerp(facade.min.x, facade.max.x, i === 1 ? 0.28 : 0.62));
    fitSash(cell);
    const winY = (cell.y0 + cell.y1) / 2;
    const x = (cell.x0 + cell.x1) / 2;
    const baseZ = front + 1.6;                                        // pied de l'échelle sur le trottoir
    // L'échelle s'appuie juste sous la case : ses montants arrivent au bas du vitrage.
    const len = Math.hypot(cell.y0 + 0.3, baseZ - front);
    const tilt = Math.atan2(baseZ - front, cell.y0 + 0.3);            // inclinaison contre la façade
    buildLadder(len);
    actor.visible = true;
    sash.rotation.y = 0;
    // Plan large : on voit le trottoir, l'échelle entière et la fenêtre visée.
    const camNear = new THREE.Vector3(x + 5, winY * 0.55, front + 26);
    // Légèrement de côté et au-dessus de l'ouvrier : la caméra ne traverse pas son casque.
    const camWin = new THREE.Vector3(x + 0.9, winY + 0.5, front + 2.2);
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
        legL.rotation.x = swing; legR.rotation.x = -swing;
        if (t < 2.6) {
          // Marche en portant l'échelle sur l'épaule, les deux mains sur le montant ; puis il la redresse
          // en la gardant en main, bras tendus vers le haut.
          person.position.set(lerp(x - 9, x, walk), 0, baseZ + 0.5);
          person.rotation.y = t < 1.6 ? Math.PI / 2 : lerp(Math.PI / 2, Math.PI, stand);
          armR.rotation.x = lerp(-2.7, -2.4, stand); armL.rotation.x = lerp(-1.3, -2.4, stand);
          armR.rotation.z = armL.rotation.z = 0;
          // Échelle couchée sur l'épaule (montant à hauteur des mains), dont le bout avant dépasse devant lui.
          ladder.position.set(person.position.x + lerp(1.2, 0, stand), lerp(1.62, 0, stand), baseZ + lerp(0.5, 0, stand));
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
        // Bascule au moment où la caméra franchit la fenêtre.
        if (t > 5.55) this.finish();
      },
      end() { actor.visible = false; sash.rotation.y = 0; },
    };
  }

  // ---- Éclats de verre de la fenêtre brisée (sortie par la fenêtre).
  const SHARDS = 60;
  const shardGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.09, 0), new THREE.Vector3(-0.07, -0.06, 0), new THREE.Vector3(0.08, -0.04, 0)]);
  shardGeo.computeVertexNormals();
  const shardMat = new THREE.MeshStandardMaterial({ color: '#cfe4f5', metalness: 0.7, roughness: 0.1, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, SHARDS); shards.visible = false; scene.add(shards);
  const shardState = Array.from({ length: SHARDS }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3() }));
  const dummy = new THREE.Object3D();
  function burst(c) {
    shards.visible = true;
    shardState.forEach((st) => {
      st.p.set(lerp(c.x0, c.x1, Math.random()), lerp(c.y0, c.y1, Math.random()), c.z + 0.05);
      st.v.set((Math.random() - 0.5) * 3, Math.random() * 2.5, 2 + Math.random() * 4);
      st.w.set(Math.random() * 12, Math.random() * 12, Math.random() * 12);
    });
  }
  function stepShards(dt) {
    if (!shards.visible) return;
    shardState.forEach((st, k) => {
      st.v.y -= 9.8 * dt; st.p.addScaledVector(st.v, dt);
      if (st.p.y < 0.02) { st.p.y = 0.02; st.v.set(0, 0, 0); }   // les éclats restent au sol
      st.r.x += st.w.x * dt; st.r.y += st.w.y * dt; st.r.z += st.w.z * dt;
      dummy.position.copy(st.p); dummy.rotation.copy(st.r); dummy.updateMatrix(); shards.setMatrixAt(k, dummy.matrix);
    });
    shards.instanceMatrix.needsUpdate = true;
  }

  /**
   * Sortie de la salle : l'ouvrier saute par la fenêtre en la brisant (étages) ou bondit par la porte
   * (rez-de-chaussée), fait un salto arrière et retombe sur le trottoir. La chute dure selon la hauteur.
   */
  function exit(i, reduceMotion) {
    if (reduceMotion) return Promise.resolve();
    return new Promise((resolve) => {
      const finish = () => {
        removeEventListener('pointerdown', skip, true);
        const a = anim; anim = null; a?.end(); resolve();
      };
      const skip = () => finish();
      setTimeout(() => addEventListener('pointerdown', skip, true), 50);
      anim = exitAnim(i);
      anim.finish = finish;
    });
  }

  function exitAnim(i) {
    const door = i === 0;
    const c = door
      ? { x0: doorBox.min.x, x1: doorBox.max.x, y0: doorBox.min.y, y1: doorBox.max.y, z: doorBox.max.z }
      : windowCell(i === 1 ? 'LowerGlazing' : 'UpperGlazing', lerp(facade.min.x, facade.max.x, i === 1 ? 0.28 : 0.62));
    if (!door) fitSash(c);
    const x = (c.x0 + c.x1) / 2, sill = door ? 0 : c.y0 + 0.05;
    const landZ = front + 3.2;
    // Durée de vol selon la hauteur (chute libre, ralentie d'un tiers pour qu'on profite du salto).
    const T = Math.max(1.1, Math.sqrt((2 * (sill + 1.2)) / 9.8) * 1.35);
    const g = 2 * 9.8 / (1.35 * 1.35) / 2;                          // gravité « ralentie » cohérente avec T
    const vy = (0 - sill + g * T * T) / T;
    const camPos = new THREE.Vector3(x + 7, Math.max(2.5, sill * 0.55), front + 18 + sill * 0.8);
    const camLook = new THREE.Vector3(x, sill * 0.5 + 0.8, front + 1);
    camera.position.copy(camPos); camera.lookAt(camLook); camera.updateMatrixWorld();
    actor.visible = true; ladder.visible = false;
    sash.visible = !door; hole.visible = !door; sash.rotation.y = 0;
    person.position.set(0, -0.9, 0); person.rotation.set(0, 0, 0);
    flip.rotation.set(0, 0, 0);
    const t0 = performance.now(); let last = t0, broke = false;
    return {
      update(now) {
        const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
        // 0–0,45 s : élan depuis l'intérieur, bras en avant ; bris de la vitre (ou porte qui s'ouvre).
        if (t < 0.45) {
          const k = t / 0.45;
          flip.position.set(x, sill + 0.9, lerp(c.z - 1.2, c.z + 0.4, k));
          armL.rotation.x = armR.rotation.x = -1.4; legL.rotation.x = Math.sin(t * 20) * 0.7; legR.rotation.x = -legL.rotation.x;
          if (door) hinge.rotation.y = -1.7 * ease(k * 2);
          if (!door && t > 0.3 && !broke) { broke = true; sash.visible = false; burst(c); }
        } else if (t < 0.45 + T) {
          // Vol balistique jusqu'au trottoir, salto arrière complet, corps groupé au milieu du salto.
          const u = t - 0.45;
          flip.position.set(x, sill + 0.9 + vy * u - g * u * u, lerp(c.z + 0.4, landZ, u / T));
          flip.rotation.x = -Math.PI * 2 * ease(u / T);
          const tuck = Math.sin(Math.PI * Math.min(1, u / T));
          legL.rotation.x = legR.rotation.x = -1.6 * tuck; armL.rotation.x = armR.rotation.x = -2.2 * tuck - 0.4;
        } else {
          // Réception « super-héros » façon Spider-Man : il s'écrase en douceur en posture basse (un genou à terre,
          // une main au sol, l'autre bras tendu en arrière), tient la pose, puis se relève. Tout est interpolé
          // depuis la fin du vol : aucune position ne saute d'une image à l'autre.
          const u = t - 0.45 - T;
          const down = ease(u / 0.28);                 // 0 → 1 : descente dans la pose
          const up = ease((u - 1.0) / 0.55);           // 0 → 1 : relevé
          const k = down * (1 - up);                   // poids de la pose au sol
          // Accroupi bas, jambes écartées, une main plaquée au sol devant lui, l'autre bras levé en arrière.
          flip.rotation.x = 0.6 * k;                   // buste très penché vers l'avant
          flip.position.set(x, 0.9 - 0.58 * k, landZ + 0.2 * k);
          legL.rotation.x = -1.9 * k; legL.rotation.z = -0.4 * k;    // cuisses relevées devant, écartées
          legR.rotation.x = -1.7 * k; legR.rotation.z = 0.4 * k;
          armR.rotation.x = -1.25 * k; armR.rotation.z = 0.1 * k;    // main droite au sol, devant, entre les pieds
          armL.rotation.x = 2.1 * k; armL.rotation.z = 0.7 * k;      // bras gauche tendu en arrière, vers le haut
          if (u > 1.7) this.finish();
        }
        stepShards(dt);
      },
      end() {
        actor.visible = false; ladder.visible = true; sash.visible = true; hole.visible = true; shards.visible = false;
        flip.position.set(0, 0, 0); flip.rotation.set(0, 0, 0); person.position.set(0, 0, 0);
        armL.rotation.z = armR.rotation.z = legL.rotation.z = legR.rotation.z = 0; hinge.rotation.y = 0;
      },
    };
  }

  return {
    play,
    exit,
    get running() { return Boolean(anim); },
    update(now) { anim?.update(now); },
  };
}
