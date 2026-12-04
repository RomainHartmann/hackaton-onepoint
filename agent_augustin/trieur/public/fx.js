// Animation pendant l'audit (scène en mode nuit, voir post.js pour le bloom et les effets d'image) :
// vortex de particules aux couleurs des onglets, aspirées par le trieur ; intercalaires qui ondulent ;
// battement de cœur ; à la fin, un trou noir se forme, absorbe le trieur et s'effondre en flash
// (échec : les particules retombent). Couleurs > 1 (HDR) : ce sont elles que le bloom fait briller.
import * as THREE from 'three';

const COUNT = 2200;
// Battement de cœur : « poum-poum » toutes les 0,85 s (≈ 70 bpm), deuxième coup plus faible.
const BEAT_PERIOD = 0.85;
export function heartbeat(t) {
  const x = t % BEAT_PERIOD;
  const bump = (c, w) => Math.exp(-(((x - c) / w) ** 2));
  return Math.min(1, bump(0.05, 0.045) + 0.6 * bump(0.24, 0.05));
}

export function createAuditFx({ scene, sliders, center, palette }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  // ---- Vortex : particules colorées avec les teintes des onglets, en spirale vers le centre.
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const seed = Array.from({ length: COUNT }, (_, i) => {
    const c = new THREE.Color(palette[i % palette.length]).multiplyScalar(2.2 + Math.random() * 2);
    col.set([c.r, c.g, c.b], i * 3);
    return { r: 0, a: 0, y: 0, speed: 0.5 + Math.random() * 1.8, v: new THREE.Vector3() };
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dotTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.3, 'rgba(255,255,255,.5)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.011, map: dotTex, vertexColors: true, ...additive }));
  group.add(dots);

  // ---- Trou noir de fin : cœur noir + halo HDR derrière (le bloom en fait un anneau de lumière) ;
  // les particules deviennent son disque d'accrétion.
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  core.visible = false;
  const haloTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    // Anneau de photons : centre vide (le cœur noir s'y place), bord fin et brillant, fondu vers l'extérieur.
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(0.3, 'rgba(255,255,255,0)');
    grad.addColorStop(0.36, 'rgba(255,240,220,1)'); grad.addColorStop(0.45, 'rgba(255,170,90,.08)'); grad.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: new THREE.Color(1.6, 1.15, 0.85), ...additive }));
  halo.visible = false;
  group.add(halo, core);
  const DISK_TILT = 0.35;   // disque légèrement incliné vers la caméra

  let beat = 0, lastPhase = 0, holeHeard = false;
  let state = 'idle';   // idle | run | burst
  let t0 = 0, burstT = 0, activeK = 0, intensity = 0, progress = 0, onBurstEnd = null, ok = true, collapsed = false;
  const ease = (x) => Math.min(1, Math.max(0, x)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, x)));

  function spawn(s, far) {
    s.r = (far ? 0.35 : 0.05) + Math.random() * 0.45;
    s.a = Math.random() * Math.PI * 2;
    s.y = Math.random() * 0.55 - 0.15;
  }

  return {
    get running() { return state !== 'idle'; },
    get beat() { return beat; },
    get level() { return state === 'run' ? intensity * (0.5 + progress * 0.5) : 0; },
    start(k, now) {
      activeK = k; t0 = now; state = 'run'; progress = 0; intensity = 0;
      seed.forEach((s) => spawn(s, false));
      group.visible = true;
    },
    progress(p) { progress = p; },
    stop(success, now, done) {
      ok = success; state = success ? 'hole' : 'burst'; burstT = now; onBurstEnd = done; collapsed = false; holeHeard = false;
      if (success) {
        // Chaque particule rejoint une orbite du disque d'accrétion.
        seed.forEach((s) => { s.v.set(0.07 + Math.random() * 0.25, 0, 0); });
        return;
      }
      seed.forEach((s, i) => {
        s.v.set(pos[i * 3] - center.x, pos[i * 3 + 1] - center.y, pos[i * 3 + 2] - center.z)
          .normalize().multiplyScalar(success ? 0.5 + Math.random() * 1.8 : 0.1);
        if (!success) s.v.y = -0.5 - Math.random();   // échec : tout retombe
      });
    },
    // Appelé à chaque image ; renvoie les décalages à appliquer au trieur.
    update(now, dt) {
      if (state === 'idle') return null;
      const t = now - t0;
      intensity = Math.min(1, intensity + dt * 0.6);
      const out = { yaw: 0, scale: 1, offsets: new Array(sliders.length).fill(0) };

      if (state === 'run') {
        const boost = 1 + progress * 2;
        for (let i = 0; i < COUNT; i++) {
          const s = seed[i];
          s.a += dt * s.speed * boost * (0.9 / (s.r + 0.08));
          s.r -= dt * 0.06 * s.speed * boost;
          if (s.r < 0.02) spawn(s, true);
          pos[i * 3] = center.x + Math.cos(s.a) * s.r;
          pos[i * 3 + 1] = center.y + s.y * (0.3 + s.r * 1.4);
          pos[i * 3 + 2] = center.z + Math.sin(s.a) * s.r;
        }
        dots.material.opacity = intensity;
        sliders.forEach((_, i) => {
          out.offsets[i] = i === activeK
            ? 0.075 + Math.sin(t * 1.6) * 0.006
            : Math.max(0, Math.sin(t * 5 - i * 0.7)) ** 3 * 0.02 * intensity;
        });
        out.yaw = Math.sin(t * 0.5) * 0.35 * intensity;
        beat = heartbeat(t) * intensity;
        // Signale chaque coup du battement (pour le son) quand la phase passe sur un pic.
        const phase = t % BEAT_PERIOD;
        if (lastPhase < 0.05 && phase >= 0.05) out.thump = 1;
        if (lastPhase < 0.24 && phase >= 0.24) out.thump = 2;
        lastPhase = phase;
        out.scale = 1 + beat * 0.03;
        // Les particules se dilatent à chaque battement.
        dots.material.size = 0.011 * (1 + beat * 0.8);
      } else if (state === 'hole') {
        // 0 → 1 s : le trou noir se forme ; 1 → 2,3 s : il absorbe le trieur ; 2,3 → 2,7 s : effondrement et flash.
        const b = now - burstT;
        beat = 0;
        const form = ease(b / 1), absorb = ease((b - 1) / 1.3), collapse = ease((b - 2.3) / 0.35);
        core.visible = halo.visible = b > 0.9;
        if (b > 0.9 && !holeHeard) { holeHeard = true; out.hole = true; }
        // Le cœur noir n'apparaît qu'avec l'absorption : pendant la formation, seul le disque de particules se met en place.
        const r = 0.065 * ease((b - 0.9) / 0.9) * (1 - collapse);
        core.scale.setScalar(Math.max(r, 1e-4)); core.position.copy(center);
        halo.scale.setScalar(r * 3.6 + collapse * 0.2 * (1 - ease((b - 2.55) / 0.2)));
        halo.position.copy(center);
        const cosT = Math.cos(DISK_TILT), sinT = Math.sin(DISK_TILT);
        for (let i = 0; i < COUNT; i++) {
          const s = seed[i];
          const target = s.v.x * (1 - absorb * 0.85) * (1 - collapse);
          s.r += (target - s.r) * Math.min(1, dt * 3);
          s.a += dt * (2 + 6 * absorb) * (0.12 / (s.r + 0.02));
          s.y += (0 - s.y) * Math.min(1, dt * 4);
          const x = Math.cos(s.a) * s.r, z = Math.sin(s.a) * s.r, y = s.y * s.r;
          pos[i * 3] = center.x + x;
          pos[i * 3 + 1] = center.y + y * cosT - z * sinT;
          pos[i * 3 + 2] = center.z + y * sinT + z * cosT;
        }
        dots.material.opacity = 1 - collapse;
        dots.material.size = 0.011 * (1 + absorb);
        // Le trieur tourne de plus en plus vite et se réduit vers le centre du trou noir.
        out.scale = Math.max(0.001, 1 - absorb);
        out.yaw = absorb * absorb * 9;
        out.flash = collapse * (1 - ease((b - 2.55) / 0.2));
        if (b > 2.35 && !collapsed) { collapsed = true; out.collapse = true; }
        if (b > 2.75) {
          state = 'idle'; group.visible = false; core.visible = halo.visible = false;
          const cb = onBurstEnd; onBurstEnd = null; cb?.();
        }
      } else {
        const b = now - burstT;
        beat = 0;
        for (let i = 0; i < COUNT; i++) {
          const s = seed[i];
          pos[i * 3] += s.v.x * dt; pos[i * 3 + 1] += s.v.y * dt; pos[i * 3 + 2] += s.v.z * dt;
          s.v.multiplyScalar(0.975);
        }
        dots.material.opacity = Math.max(0, 1 - b / 1.6);
        out.yaw = 0;
        if (b > 1.7) {
          state = 'idle'; group.visible = false;
          const cb = onBurstEnd; onBurstEnd = null; cb?.();
        }
      }
      geo.attributes.position.needsUpdate = true;
      return out;
    },
  };
}
