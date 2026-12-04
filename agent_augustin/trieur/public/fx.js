// Animation pendant l'audit (scène en mode nuit, voir post.js pour le bloom et les effets d'image) :
// vortex de particules aux couleurs des onglets, aspirées par le trieur ; intercalaires qui ondulent ;
// lumière de scanner qui balaie la page analysée (RectAreaLight, sans barre visible) ;
// explosion finale. Couleurs > 1 (HDR) : ce sont elles que le bloom fait briller.
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

const COUNT = 2200;
// Battement de cœur : « poum-poum » toutes les 0,85 s (≈ 70 bpm), deuxième coup plus faible.
const BEAT_PERIOD = 0.85;
export function heartbeat(t) {
  const x = t % BEAT_PERIOD;
  const bump = (c, w) => Math.exp(-(((x - c) / w) ** 2));
  return Math.min(1, bump(0.05, 0.045) + 0.6 * bump(0.24, 0.05));
}
RectAreaLightUniformsLib.init();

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

  // ---- Lumière de scanner : seule la lumière rectangulaire tournée vers la page reste (barre retirée à la demande).
  // Elle avance lentement puis revient vite, comme un scanner à plat.
  const head = new THREE.Group();
  const SCAN = new THREE.Color(0.75, 0.9, 1);
  const light = new THREE.RectAreaLight(SCAN, 60, 0.23, 0.012);
  light.position.z = 0.012;
  light.lookAt(0, 0, 0);
  head.add(light);

  let beat = 0;
  let state = 'idle';   // idle | run | burst
  let t0 = 0, burstT = 0, activeK = 0, intensity = 0, progress = 0, onBurstEnd = null, ok = true;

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
      sliders[k].add(head);
    },
    progress(p) { progress = p; },
    stop(success, now, done) {
      ok = success; state = 'burst'; burstT = now; onBurstEnd = done;
      seed.forEach((s, i) => {
        s.v.set(pos[i * 3] - center.x, pos[i * 3 + 1] - center.y, pos[i * 3 + 2] - center.z)
          .normalize().multiplyScalar(success ? 0.5 + Math.random() * 1.8 : 0.1);
        if (!success) s.v.y = -0.5 - Math.random();   // échec : tout retombe
      });
      head.removeFromParent();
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
        // Aller lent (2,4 s) puis retour rapide (0,6 s) : rythme d'un scanner à plat.
        const cycle = (t % 3) / 3;
        const u = cycle < 0.8 ? cycle / 0.8 : 1 - (cycle - 0.8) / 0.2;
        const ease = u * u * (3 - 2 * u);
        head.position.set(0, 0.01 + ease * 0.3, 0.0025);
        light.intensity = (cycle < 0.8 ? 70 : 25) * intensity;
        out.yaw = Math.sin(t * 0.5) * 0.35 * intensity;
        beat = heartbeat(t) * intensity;
        out.scale = 1 + beat * 0.03;
        // Les particules se dilatent à chaque battement.
        dots.material.size = 0.011 * (1 + beat * 0.8);
        light.intensity *= 1 + beat * 0.6;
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
