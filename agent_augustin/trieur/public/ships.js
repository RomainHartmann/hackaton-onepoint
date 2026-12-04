// Gros vaisseaux 3D générés en code (aucun modèle chargé) qui passent pendant l'audit, de côté :
// chacun entre par un bord de l'écran et dérive lentement, puis saute en hyperespace vers l'autre bord
// (accélération brutale, coque étirée, traînée lumineuse). Coque en coin type croiseur, tour de commandement,
// détails de surface et des centaines de hublots lumineux : c'est ce qui donne l'échelle.
import * as THREE from 'three';

const POOL = 3;
const LIFE = 3.4;          // durée d'un passage (s)
const SPAWN_EVERY = 2.3;   // un vaisseau toutes les ~2,3 s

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
    ship.userData = { t: -1, from: new THREE.Vector3(), to: new THREE.Vector3(), engines, streaks, life: LIFE, size: 1 };
    ship.visible = false;
    group.add(ship);
    return ship;
  }
  const ships = Array.from({ length: POOL }, (_, i) => build(palette[(i * 3) % palette.length]));

  const v = new THREE.Vector3(), fwd = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3();
  let clock = 0, active = false, flip = 1;

  function launch(ship) {
    camera.getWorldDirection(fwd);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
    side.crossVectors(fwd, up).normalize();
    const u = ship.userData;
    // Passage de côté, alterné gauche → droite / droite → gauche, à une profondeur variable.
    flip = -flip;
    const depth = 0.9 + Math.random() * 0.6;
    const height = (Math.random() - 0.3) * 0.25;
    u.from.copy(camera.position).addScaledVector(fwd, depth).addScaledVector(side, flip * -depth * 0.55).addScaledVector(up, height);
    u.to.copy(camera.position).addScaledVector(fwd, depth + 2.5).addScaledVector(side, flip * 6).addScaledVector(up, height + 0.2);
    u.size = 0.4 + Math.random() * 0.15;
    u.t = 0;
    u.life = LIFE * (0.9 + Math.random() * 0.2);
    ship.scale.setScalar(u.size);
    ship.position.copy(u.from);
    ship.lookAt(u.to);
    ship.visible = true;
  }

  return {
    start() { active = true; group.visible = true; clock = SPAWN_EVERY - 0.6; },   // premier passage presque tout de suite
    stop() { active = false; },   // les vaisseaux en vol terminent leur passage
    update(dt) {
      if (!group.visible) return;
      clock += dt;
      if (active && clock >= SPAWN_EVERY) {
        clock = 0;
        const free = ships.find((s) => s.userData.t < 0);
        if (free) launch(free);
      }
      let flying = 0;
      for (const ship of ships) {
        const u = ship.userData;
        if (u.t < 0) continue;
        flying++;
        u.t += dt / u.life;
        if (u.t >= 1) { u.t = -1; ship.visible = false; continue; }
        // Dérive lente (55 % du temps, 8 % du trajet), puis saut : accélération cubique, coque étirée le long
        // de son axe, traînée qui s'allume et réacteurs qui s'emballent.
        const DRIFT = 0.55;
        const jump = u.t < DRIFT ? 0 : (u.t - DRIFT) / (1 - DRIFT);
        const k = u.t < DRIFT ? 0.08 * (u.t / DRIFT) : 0.08 + 0.92 * jump ** 3;
        ship.position.lerpVectors(u.from, u.to, k);
        ship.scale.set(u.size, u.size, u.size * (1 + 3 * jump * jump));
        // Traînée fine qui s'allume au saut puis s'éteint en fin de course.
        u.streaks.forEach((m) => { m.material.opacity = Math.min(1, jump * 4) * (1 - jump) * 0.9; m.scale.y = 0.3 + jump * 2.5; });
        const flick = (0.85 + Math.random() * 0.3) * (1 + jump * 2.5);
        u.engines.forEach((e) => e.userData.plume.scale.setScalar(0.16 * flick));
      }
      if (!active && !flying) group.visible = false;
    },
  };
}
