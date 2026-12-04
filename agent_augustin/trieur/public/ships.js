// Petits vaisseaux générés en 3D (aucun modèle chargé) qui passent en hyperespace pendant l'audit :
// ils apparaissent en haut de l'écran, près de la caméra, puis accélèrent vers le fond de la scène,
// derrière le trieur, en laissant une traînée lumineuse qui s'étire avec la vitesse.
import * as THREE from 'three';

const POOL = 14;
const LIFE = 1.7;          // durée d'un passage (s)
const SPAWN_EVERY = 0.38;  // un vaisseau toutes les ~0,4 s

export function createShips({ scene, camera, center, palette }) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const hull = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, metalness: 0.8, roughness: 0.35 });
  const trailTex = (() => {
    // Dégradé le long de la traînée : opaque au réacteur, transparent à la queue.
    const c = document.createElement('canvas'); c.width = 4; c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 4, 128);
    return new THREE.CanvasTexture(c);
  })();
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };

  // Un vaisseau : fuselage en pointe, deux ailes en flèche, réacteur lumineux et traînée.
  // Construit le long de +Z (nez vers +Z) pour pouvoir l'orienter avec lookAt.
  function build(color) {
    const ship = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.034, 8), hull);
    body.rotation.x = Math.PI / 2;
    const wingGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0.004), new THREE.Vector3(0.02, 0, -0.012), new THREE.Vector3(0, 0, -0.01),
    ]);
    wingGeo.computeVertexNormals();
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x3a4150, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide });
    const wingR = new THREE.Mesh(wingGeo, wingMat);
    const wingL = wingR.clone(); wingL.scale.x = -1;
    const glow = new THREE.Color(color).multiplyScalar(5);
    const engine = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 10, 8), new THREE.MeshBasicMaterial({ color: glow, toneMapped: false }));
    engine.position.z = -0.017;
    const trail = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 1),
      new THREE.MeshBasicMaterial({ map: trailTex, color: glow.clone().multiplyScalar(0.6), side: THREE.DoubleSide, ...additive }));
    // Plan vertical aligné sur l'axe du vaisseau, qui part du réacteur vers l'arrière.
    trail.rotation.x = Math.PI / 2;
    trail.geometry.translate(0, -0.5, 0);
    trail.position.z = -0.017;
    const trail2 = trail.clone(); trail2.rotation.set(Math.PI / 2, Math.PI / 2, 0);   // croix : visible sous tous les angles
    ship.add(body, wingR, wingL, engine, trail, trail2);
    ship.userData = { trails: [trail, trail2], t: -1, from: new THREE.Vector3(), to: new THREE.Vector3() };
    ship.visible = false;
    group.add(ship);
    return ship;
  }
  const ships = Array.from({ length: POOL }, (_, i) => build(palette[i % palette.length]));

  const back = new THREE.Vector3();
  const v = new THREE.Vector3();
  let clock = 0, active = false;

  function launch(ship) {
    // Départ : haut de l'écran (un peu au-dessus du bord), à faible distance de la caméra.
    v.set(-0.9 + Math.random() * 1.8, 1.05 + Math.random() * 0.1, 0.5).unproject(camera).sub(camera.position).normalize();
    ship.userData.from.copy(camera.position).addScaledVector(v, 0.35 + Math.random() * 0.25);
    // Arrivée : loin derrière le trieur, dans l'axe de la caméra, avec un peu de dispersion (point de fuite).
    back.copy(center).sub(camera.position).normalize();
    ship.userData.to.copy(center).addScaledVector(back, 4 + Math.random() * 2)
      .add(v.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 3));   // dispersion large : pas tous cachés derrière le trieur
    ship.userData.t = 0;
    ship.userData.life = LIFE * (0.8 + Math.random() * 0.4);
    ship.position.copy(ship.userData.from);
    ship.lookAt(ship.userData.to);
    ship.visible = true;
  }

  return {
    start() { active = true; group.visible = true; clock = SPAWN_EVERY; },   // premier vaisseau immédiat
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
        // Hyperespace : quasi immobile puis accélération brutale (courbe puissance 4).
        const k = u.t ** 4;
        ship.position.lerpVectors(u.from, u.to, k);
        // Traînée proportionnelle à la vitesse, et vaisseau qui s'éteint au loin.
        const speed = 4 * u.t ** 3;
        u.trails.forEach((tr) => { tr.scale.y = 0.02 + speed * 0.9; tr.material.opacity = Math.min(1, 0.3 + speed); });
      }
      if (!active && !flying) group.visible = false;
    },
  };
}
