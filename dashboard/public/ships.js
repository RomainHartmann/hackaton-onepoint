// Trafic de vaisseaux 3D générés en code (aucun modèle chargé) pendant l'audit, comme une voie d'hyperespace :
// petits vaisseaux de tailles variées, à des intervalles irréguliers (parfois en convoi), sur plusieurs couloirs
// et dans les deux sens. Trois allures : croisière (vitesse constante), saut (dérive puis passage en hyperespace,
// coque étirée et traînée lumineuse) et traversée déjà en hyperespace (trait de lumière rapide).
// À la fin d'un audit réussi, le trou noir les capture : ils spiralent vers lui, s'étirent et disparaissent.
// Coque en coin type croiseur, tour de commandement, détails de surface et hublots lumineux.
import * as THREE from 'three';

const POOL = 14;
const rand = (a, b) => a + Math.random() * (b - a);
// Intervalle avant le prochain départ : loi exponentielle (trafic aléatoire), bornée ; parfois un convoi serré.
const nextGap = () => (Math.random() < 0.18 ? rand(0.12, 0.35) : Math.min(2.6, 0.25 - Math.log(1 - Math.random()) * 0.75));
const LANES = [-0.22, -0.08, 0.06, 0.2];   // couloirs (hauteur relative à la caméra)

export function createShips({ scene, camera, center, palette }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  // La scène est très sombre pendant l'audit : légère émission bleutée pour que la coque reste lisible.
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x9aa2b0, metalness: 0.6, roughness: 0.45, emissive: 0x3a4458, emissiveIntensity: 0.9 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x4a515e, metalness: 0.7, roughness: 0.5, emissive: 0x1c2230, emissiveIntensity: 0.9 });
  const plumeTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,.45)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };

  // Un croiseur, nez vers +Z, longueur ~1 (mis à l'échelle ensuite).
  function build(accent) {
    const ship = new THREE.Group();
    // Coque : coin vu de dessus (triangle allongé), extrudé avec biseau, posé à plat, nez vers +Z.
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.5); shape.lineTo(0.26, -0.42); shape.lineTo(0.18, -0.5); shape.lineTo(-0.18, -0.5); shape.lineTo(-0.26, -0.42); shape.closePath();
    const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2 });
    // rotateX(+90°) : (x, y, z) → (x, -z, y) : nez (y = 0.5) vers +Z, épaisseur vers le bas.
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, hullMat);
    const belly = new THREE.Mesh(hullGeo, darkMat); belly.scale.set(0.92, 0.9, 0.92); belly.position.y = -0.03;
    // Superstructure en gradins vers l'arrière + tour de commandement.
    const steps = [0.34, 0.24, 0.15].map((w, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.035, 0.32 - i * 0.07), i % 2 ? darkMat : hullMat);
      m.position.set(0, 0.035 + i * 0.03, -0.18 - i * 0.03); return m;
    });
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), hullMat); tower.position.set(0, 0.15, -0.3);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.04), darkMat); neck.position.set(0, 0.11, -0.3);
    const domes = [-1, 1].map((sx) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), hullMat); d.position.set(sx * 0.06, 0.18, -0.3); return d;
    });
    // Détails de surface (« greebles ») : petits blocs aléatoires sur le pont.
    const greebles = [];
    for (let i = 0; i < 26; i++) {
      const z = -0.4 + Math.random() * 0.75;
      const halfW = 0.26 * (0.5 - z) / 0.92;
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.01 + Math.random() * 0.03, 0.006 + Math.random() * 0.014, 0.01 + Math.random() * 0.04), Math.random() > 0.5 ? darkMat : hullMat);
      g.position.set((Math.random() * 2 - 1) * halfW * 0.8, 0.03, z);
      greebles.push(g);
    }
    // Hublots : centaines de points lumineux sur les flancs (InstancedMesh, un seul appel de rendu).
    const WINDOWS = 220;
    const win = new THREE.InstancedMesh(new THREE.BoxGeometry(0.004, 0.003, 0.004),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.4, 1.0), toneMapped: false }), WINDOWS);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < WINDOWS; i++) {
      const t = Math.random();
      const sx = i % 2 ? 1 : -1;
      m4.makeTranslation(sx * (0.02 + 0.26 * t * 0.95) * 1.01, -0.005 + (Math.random() > 0.5 ? 0.012 : -0.012), 0.48 - t * 0.9);
      win.setMatrixAt(i, m4);
    }
    // Réacteurs : trois tuyères à l'arrière, cœur HDR + panache qui brille avec le bloom.
    const glow = new THREE.Color(accent).lerp(new THREE.Color(0.6, 0.8, 1), 0.5).multiplyScalar(6);
    const engines = [-0.11, 0, 0.11].map((x) => {
      const e = new THREE.Group();
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.06, 16, 1, true), darkMat);
      nozzle.rotation.x = Math.PI / 2;
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.033, 20), new THREE.MeshBasicMaterial({ color: glow, toneMapped: false, side: THREE.DoubleSide }));
      core.position.z = -0.02;
      const plume = new THREE.Sprite(new THREE.SpriteMaterial({ map: plumeTex, color: glow.clone().multiplyScalar(0.5), ...additive }));
      plume.scale.setScalar(0.16); plume.position.z = -0.08;
      e.add(nozzle, core, plume);
      e.position.set(x, 0.03, -0.52);
      e.userData.plume = plume;
      return e;
    });
    // Traînée d'hyperespace : longue bande lumineuse derrière la coque, visible seulement pendant le saut.
    const streakTex = (() => {
      const c = document.createElement('canvas'); c.width = 4; c.height = 128;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 0, 128);
      grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 4, 128);
      return new THREE.CanvasTexture(c);
    })();
    const streaks = [0, Math.PI / 2].map((rz) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1).translate(0, -0.5, 0),
        new THREE.MeshBasicMaterial({ map: streakTex, color: glow.clone().multiplyScalar(0.35), opacity: 0, side: THREE.DoubleSide, ...additive }));
      m.rotation.set(Math.PI / 2, rz, 0); m.position.z = -0.5;
      return m;
    });
    ship.add(hull, belly, ...steps, tower, neck, ...domes, ...greebles, win, ...engines, ...streaks);
    ship.userData = { t: -1, from: new THREE.Vector3(), to: new THREE.Vector3(), engines, streaks, life: 3, size: 1, mode: 'jump', drift: 0.55 };
    ship.visible = false;
    group.add(ship);
    return ship;
  }
  const ships = Array.from({ length: POOL }, (_, i) => build(palette[(i * 3) % palette.length]));

  const v = new THREE.Vector3(), fwd = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3();
  let clock = 0, gap = 0, active = false;
  // Capture par le trou noir : null, ou { center, normal, t } (t en secondes depuis la capture).
  let hole = null;
  const CAPTURE_START = 0.6, CAPTURE_LEN = 1.7;   // aligné sur fx.js : le cœur noir apparaît à ~0,9 s, s'effondre à ~2,3 s
  const q = new THREE.Quaternion(), off = new THREE.Vector3(), prev = new THREE.Vector3();
  const laneDir = LANES.map((_, i) => (i % 2 ? 1 : -1));   // chaque couloir a un sens dominant

  function launch(ship) {
    camera.getWorldDirection(fwd);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
    side.crossVectors(fwd, up).normalize();
    const u = ship.userData;
    // Un couloir au hasard, son sens dominant (85 %), une profondeur variable : plus loin = plus petit à l'écran.
    const lane = Math.floor(Math.random() * LANES.length);
    const dir = Math.random() < 0.85 ? laneDir[lane] : -laneDir[lane];
    const depth = rand(1.0, 2.6);
    const height = LANES[lane] * depth * 0.6 + rand(-0.04, 0.04);
    const span = depth * 0.75 + 0.6;   // un peu au-delà du bord de l'écran à cette profondeur
    u.from.copy(camera.position).addScaledVector(fwd, depth).addScaledVector(side, -dir * span).addScaledVector(up, height);
    u.to.copy(camera.position).addScaledVector(fwd, depth + rand(-0.4, 0.8)).addScaledVector(side, dir * span).addScaledVector(up, height + rand(-0.06, 0.06));
    // Gabarits : surtout des chasseurs et cargos, de temps en temps un croiseur.
    const r = Math.random();
    u.size = r < 0.6 ? rand(0.09, 0.15) : r < 0.92 ? rand(0.15, 0.22) : rand(0.24, 0.32);
    const m = Math.random();
    u.mode = m < 0.45 ? 'cruise' : m < 0.75 ? 'jump' : 'streak';
    u.drift = rand(0.35, 0.7);
    // Les gros sont plus lents ; chaque vaisseau a sa propre vitesse.
    const slow = 1 + (u.size - 0.09) * 3;
    u.life = u.mode === 'streak' ? rand(0.35, 0.8) : u.mode === 'jump' ? rand(2.2, 4.5) * slow : rand(3.5, 8) * slow;
    u.t = 0;
    ship.scale.setScalar(u.size);
    ship.position.copy(u.from);
    ship.lookAt(u.to);
    ship.visible = true;
  }

  return {
    start() { active = true; group.visible = true; clock = 0; gap = 0.3; hole = null; ships.forEach((s) => { s.userData.cap = null; }); },   // premier passage presque tout de suite
    stop() { active = false; },   // les vaisseaux en vol terminent leur passage
    // Audit réussi : plus de départs, quelques retardataires entrent, et tous les vaisseaux sont aspirés.
    capture(center, tilt) {
      active = false;
      hole = { center: center.clone(), normal: new THREE.Vector3(0, Math.cos(tilt), Math.sin(tilt)), t: 0 };
      let extra = 4;
      for (const ship of ships) if (ship.userData.t < 0 && extra-- > 0) { launch(ship); ship.userData.t = Math.random() * 0.3; }
      for (const ship of ships) {
        const u = ship.userData;
        if (u.t < 0) continue;
        u.cap = { delay: Math.random() * 0.5, spin: 0, d0: ship.position.clone().sub(hole.center) };
      }
    },
    update(dt) {
      if (!group.visible) return;
      clock += dt;
      if (active && clock >= gap) {
        clock = 0;
        gap = nextGap();
        const free = ships.find((s) => s.userData.t < 0);
        if (free) launch(free);
      }
      let flying = 0;
      if (hole) hole.t += dt;
      for (const ship of ships) {
        const u = ship.userData;
        if (u.t < 0) continue;
        flying++;
        if (hole && u.cap) {
          // Spirale vers le centre : rayon qui fond, rotation qui s'emballe autour de l'axe du disque, le vaisseau
          // se couche dans le plan du disque, s'étire vers le trou (spaghettification) et rétrécit.
          const c = Math.min(1, Math.max(0, (hole.t - CAPTURE_START - u.cap.delay) / CAPTURE_LEN));
          const k = c * c * (3 - 2 * c);
          u.cap.spin += dt * (0.6 + 9 * k * k);
          q.setFromAxisAngle(hole.normal, u.cap.spin);
          off.copy(u.cap.d0).applyQuaternion(q);
          off.addScaledVector(hole.normal, -off.dot(hole.normal) * k);   // aplatissement vers le disque
          off.multiplyScalar((1 - k) ** 1.6);
          prev.copy(ship.position);
          ship.position.copy(hole.center).add(off);
          if (ship.position.distanceToSquared(prev) > 1e-10) ship.lookAt(v.copy(ship.position).multiplyScalar(2).sub(prev));
          const shrink = Math.max(0.001, 1 - k);
          ship.scale.set(u.size * shrink, u.size * shrink, u.size * shrink * (1 + 5 * k));
          u.streaks.forEach((m) => { m.material.opacity = Math.min(1, k * 3) * (1 - k) * 0.9; m.scale.y = 0.3 + k * 2; });
          u.engines.forEach((e) => e.userData.plume.scale.setScalar(0.16 * (1 - k)));
          if (c >= 1) { u.t = -1; u.cap = null; ship.visible = false; }
          continue;
        }
        u.t += dt / u.life;
        if (u.t >= 1) { u.t = -1; ship.visible = false; continue; }
        // croisière : vitesse constante, pas de traînée. saut : dérive lente puis accélération cubique, coque
        // étirée, traînée et réacteurs qui s'emballent. traversée : déjà en hyperespace, étirée du début à la fin.
        let k, jump;
        if (u.mode === 'cruise') { k = u.t; jump = 0; }
        else if (u.mode === 'streak') { k = u.t; jump = 0.55; }
        else {
          const D = u.drift;
          jump = u.t < D ? 0 : (u.t - D) / (1 - D);
          k = u.t < D ? 0.08 * (u.t / D) : 0.08 + 0.92 * jump ** 3;
        }
        ship.position.lerpVectors(u.from, u.to, k);
        ship.scale.set(u.size, u.size, u.size * (1 + 3 * jump * jump));
        // Traînée fine qui s'allume au saut puis s'éteint en fin de course.
        u.streaks.forEach((m) => { m.material.opacity = Math.min(1, jump * 4) * (1 - jump) * 0.9; m.scale.y = 0.3 + jump * 2.5; });
        const flick = (0.85 + Math.random() * 0.3) * (1 + jump * 2.5);
        u.engines.forEach((e) => e.userData.plume.scale.setScalar(0.16 * flick));
      }
      if (!active && !flying) { group.visible = false; hole = null; }
    },
  };
}
