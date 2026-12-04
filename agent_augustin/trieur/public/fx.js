// Fond pastel clair : mélange normal (l'additif rendait tout blanc et invisible).
// Animation pendant l'audit : vortex de particules aspirées par le trieur, intercalaires qui ondulent,
// laser qui balaie la page analysée, anneaux en orbite, onde de choc à chaque fichier vérifié,
// puis explosion finale. Tout vit dans la scène Three.js existante, rien n'est chargé en plus.
import * as THREE from 'three';

const COUNT = 1600;

export function createAuditFx({ scene, rig, sliders, center }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);
  const color = new THREE.Color();

  // ---- Vortex : chaque particule tourne autour de l'axe vertical en se rapprochant du centre.
  const pos = new Float32Array(COUNT * 3);
  const seed = Array.from({ length: COUNT }, () => ({
    r: 0.15 + Math.random() * 0.55, a: Math.random() * Math.PI * 2, y: Math.random() * 0.5 - 0.1,
    speed: 0.6 + Math.random() * 1.6, v: new THREE.Vector3(),
  }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.35, 'rgba(255,255,255,.6)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.016, map: dotTex, transparent: true, depthWrite: false, blending: THREE.NormalBlending, color,
  }));
  group.add(dots);

  // ---- Anneaux en orbite, inclinés différemment.
  const rings = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.34 + i * 0.07, 0.0018, 8, 160),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.NormalBlending, depthWrite: false }));
    m.rotation.set(Math.PI / 2 + (i - 1) * 0.5, i * 0.7, 0);
    group.add(m);
    return m;
  });

  // ---- Ondes de choc : un pool d'anneaux plats réutilisés.
  const shocks = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 96),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.NormalBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.visible = false; m.userData.t = 1;
    group.add(m);
    return m;
  });
  let nextShock = 0;

  // ---- Laser : barre lumineuse attachée à l'intercalaire analysé.
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.006),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, blending: THREE.NormalBlending, depthWrite: false }));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.05),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, side: THREE.DoubleSide, blending: THREE.NormalBlending, depthWrite: false }));
  laser.add(glow);
  laser.renderOrder = glow.renderOrder = 2;

  let state = 'idle';   // idle | run | burst
  let t0 = 0, burstT = 0, activeK = 0, intensity = 0, progress = 0, onBurstEnd = null, ok = true;

  function reset() {
    seed.forEach((s, i) => {
      s.r = 0.25 + Math.random() * 0.5; s.a = Math.random() * Math.PI * 2; s.y = Math.random() * 0.5 - 0.1;
      pos.set([0, 0, 0], i * 3);
    });
  }

  return {
    get running() { return state !== 'idle'; },
    start(hex, k, now) {
      color.set(hex);
      // Les matériaux copient la couleur à leur création : on la repousse dans chacun.
      group.traverse((o) => o.material?.color?.copy(color));
      laser.material.color.copy(color); glow.material.color.copy(color);
      activeK = k; t0 = now; state = 'run'; progress = 0; intensity = 0;
      reset();
      group.visible = true;
      sliders[k].add(laser);
      laser.position.set(0.0, 0.15, 0.002);
    },
    progress(p) { progress = p; },
    shock() {
      const m = shocks[nextShock++ % shocks.length];
      m.visible = true; m.userData.t = 0;
    },
    stop(success, now, done) {
      ok = success; state = 'burst'; burstT = now; onBurstEnd = done;
      // Explosion : chaque particule part tout droit depuis sa position actuelle.
      seed.forEach((s, i) => {
        s.v.set(pos[i * 3] - center.x, pos[i * 3 + 1] - center.y, pos[i * 3 + 2] - center.z)
          .normalize().multiplyScalar(0.4 + Math.random() * 1.4);
        if (!success) s.v.multiplyScalar(0.15).setY(-0.6 - Math.random());   // échec : tout retombe
      });
      laser.removeFromParent();
    },
    // Appelé à chaque image ; renvoie les décalages à appliquer au trieur.
    update(now, dt) {
      if (state === 'idle') return null;
      const t = now - t0;
      intensity = Math.min(1, intensity + dt * 0.8);
      const out = { yaw: 0, scale: 1, offsets: new Array(sliders.length).fill(0) };

      if (state === 'run') {
        // Plus l'audit avance, plus le vortex accélère.
        const boost = 1 + progress * 2.5;
        for (let i = 0; i < COUNT; i++) {
          const s = seed[i];
          s.a += dt * s.speed * boost * (1.2 / (s.r + 0.1));
          s.r -= dt * 0.08 * s.speed * boost;
          s.y += Math.sin(t * 3 + i) * dt * 0.05;
          if (s.r < 0.03) { s.r = 0.45 + Math.random() * 0.3; s.y = Math.random() * 0.5 - 0.1; }
          pos[i * 3] = center.x + Math.cos(s.a) * s.r;
          pos[i * 3 + 1] = center.y + s.y * (0.4 + s.r);
          pos[i * 3 + 2] = center.z + Math.sin(s.a) * s.r;
        }
        dots.material.opacity = intensity;
        // Vague dans les intercalaires, l'intercalaire analysé sort et respire.
        sliders.forEach((_, i) => {
          out.offsets[i] = i === activeK
            ? 0.07 + Math.sin(t * 2.2) * 0.012
            : Math.max(0, Math.sin(t * 7 - i * 0.8)) * 0.018 * intensity;
        });
        laser.position.y = 0.16 + Math.sin(t * 3.4) * 0.15;
        laser.material.opacity = 0.7 + Math.sin(t * 40) * 0.25;
        out.yaw = Math.sin(t * 0.9) * 0.55 * intensity + Math.sin(t * 13) * 0.01 * intensity;
        out.scale = 1 + Math.sin(t * 4) * 0.015 * intensity;
      } else {
        const b = now - burstT;
        for (let i = 0; i < COUNT; i++) {
          const s = seed[i];
          pos[i * 3] += s.v.x * dt; pos[i * 3 + 1] += s.v.y * dt; pos[i * 3 + 2] += s.v.z * dt;
          s.v.multiplyScalar(ok ? 0.985 : 1);
        }
        dots.material.opacity = Math.max(0, 1 - b / 1.4);
        rings.forEach((r) => { r.scale.setScalar(1 + b * (ok ? 2.5 : 0.2)); r.material.opacity = Math.max(0, 0.55 - b * 0.4); });
        out.scale = ok ? 1 + Math.max(0, 0.06 - b * 0.1) : 1;
        out.yaw = ok ? Math.sin(b * 10) * 0.05 * Math.max(0, 1 - b) : Math.sin(b * 40) * 0.03 * Math.max(0, 1 - b * 2);
        if (b > 1.5) {
          state = 'idle'; group.visible = false;
          rings.forEach((r) => { r.scale.setScalar(1); r.material.opacity = 0.55; });
          const cb = onBurstEnd; onBurstEnd = null; cb?.();
        }
      }
      geo.attributes.position.needsUpdate = true;

      rings.forEach((r, i) => { r.rotation.z += dt * (0.6 + i * 0.4) * (i % 2 ? -1 : 1); r.position.copy(center); });
      shocks.forEach((m) => {
        if (!m.visible) return;
        m.userData.t += dt * 1.3;
        const s = 0.05 + m.userData.t * 0.6;
        m.scale.setScalar(s); m.position.set(center.x, center.y - 0.05, center.z);
        m.material.opacity = Math.max(0, 0.8 * (1 - m.userData.t));
        if (m.userData.t >= 1) m.visible = false;
      });
      return out;
    },
  };
}
