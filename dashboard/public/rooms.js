// Salles intérieures du siège onepoint, une par étage / axe d'audit, dans le même style low poly que
// le bâtiment : mêmes matériaux (repris du modèle par leur nom : Brick, Steel, Glass, Wood…), ombrage plat.
//   - Green IT : plateau bois, plantes en jardinières, baies vitrées acier, baie de serveurs à LED vertes.
//   - Sécurité : salle sombre type SOC, baies de serveurs, grand écran mural, développeurs en sweat à capuche.
//   - Accessibilité : salle claire, rampe, bande podotactile, signalétique, poste en fauteuil roulant.
// Chaque constat de l'axe occupe un poste (bureau + écran + développeur) ; au-delà des postes, les constats
// restants sont des notes sur un tableau mural. Unités : mètres, comme le bâtiment.
import * as THREE from 'three';

const W = 14, D = 9, H = 4.2;   // salle : largeur (X), profondeur (Z, vers -Z), hauteur
const SEV = { critique: '#c8322a', majeure: '#d98b16', mineure: '#6f7f8f' };
const MAX_DESKS = 10;

/**
 * @param {'green'|'security'|'a11y'} axis
 * @param {{id:string, severity:string, file:string, line?:number, description:string}[]} findings
 * @param {Record<string, THREE.Material>} mats matériaux du bâtiment, par nom
 */
export function createRoom(axis, findings, mats) {
  const scene = new THREE.Scene();
  const flat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...extra });
  const m = {
    brick: mats.Brick ?? flat('#d9c08a'),
    steel: mats.Steel ?? flat('#3d4a48', { metalness: 0.35, roughness: 0.55 }),
    glass: mats.Glass ?? flat('#7fa6c9', { metalness: 0.7, roughness: 0.1 }),
    wood: mats.Wood ?? flat('#3b2a20'),
    deck: mats.Deck ?? flat('#55585a'),
    stone: mats.StoneLight ?? flat('#eee5d1'),
    white: mats.TerraceWhite ?? flat('#f2f1ec'),
    plant: mats.Vegetation ?? flat('#7c8c4a'),
    planter: mats.Planter ?? flat('#6b5a48'),
    solar: mats.Solar ?? flat('#26344d'),
  };
  const theme = {
    green: { floor: m.wood, wall: m.brick, light: 0xfff1dd, amb: 0.55, shirt: ['#5f8a3c', '#3f6b4a', '#8aa35a'] },
    security: { floor: flat('#2b3036'), wall: flat('#3a4048'), light: 0x9fb8ff, amb: 0.5, shirt: ['#46506a', '#5a4b6e', '#3d5a6a'] },
    a11y: { floor: m.stone, wall: m.white, light: 0xffffff, amb: 0.7, shirt: ['#1d4d9c', '#3c6fc1', '#f2b134'] },
  }[axis];

  // ---- Coque : sol, mur du fond en baies vitrées acier (comme la halle), murs latéraux, poutres.
  const box = (w, h, d, mat, x, y, z, parent = scene) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  box(W, 0.2, D, theme.floor, 0, -0.1, -D / 2);
  box(0.3, H, D, theme.wall, -W / 2, H / 2, -D / 2);
  box(0.3, H, D, theme.wall, W / 2, H / 2, -D / 2);
  // Fond : allège + vitrage découpé en travées par des montants acier (rythme de la façade).
  box(W, 0.9, 0.3, theme.wall, 0, 0.45, -D);
  box(W, H - 0.9, 0.1, m.glass, 0, 0.9 + (H - 0.9) / 2, -D - 0.05);
  for (let i = 0; i <= 7; i++) box(0.16, H - 0.9, 0.25, m.steel, -W / 2 + i * (W / 7), 0.9 + (H - 0.9) / 2, -D + 0.05);
  box(W, 0.14, 0.25, m.steel, 0, 2.7, -D + 0.05);
  for (let i = 0; i < 5; i++) box(W, 0.25, 0.25, m.steel, 0, H - 0.12, -0.8 - i * 2);   // poutres au plafond

  // ---- Lumière : douce, teintée selon la salle.
  scene.add(new THREE.AmbientLight(0xffffff, theme.amb));
  const sun = new THREE.DirectionalLight(theme.light, axis === 'security' ? 0.9 : 1.3);
  sun.position.set(-4, 8, 6);
  scene.add(sun);
  // Salle sécurité : lumière d'appoint bleutée de face, sinon les développeurs se fondent dans le noir.
  if (axis === 'security') { const fill = new THREE.DirectionalLight(0x8fb0ff, 0.9); fill.position.set(2, 4, 8); scene.add(fill); }
  scene.background = new THREE.Color(axis === 'security' ? '#0d1117' : '#cfd9e2');

  // ---- Décor propre à chaque salle.
  if (axis === 'green') {
    for (let i = 0; i < 6; i++) plant(-W / 2 + 1 + i * 2.4, -D + 0.9);
    box(2.2, 0.08, 1.2, m.solar, 4.6, 1.2, -D + 0.6).rotation.x = -0.5;
    serverRack(W / 2 - 1, -3, 0x46d36a);
    // Mur végétal sur le flanc gauche.
    for (let y = 0; y < 5; y++) for (let z = 0; z < 7; z++) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), m.plant);
      leaf.position.set(-W / 2 + 0.3, 0.6 + y * 0.7, -1 - z * 1.1); scene.add(leaf);
    }
  } else if (axis === 'security') {
    for (let i = 0; i < 4; i++) serverRack(W / 2 - 1, -1.2 - i * 1.6, i % 2 ? 0xff4b4b : 0x4b8bff);
    wallScreen();
  } else {
    // Rampe d'accès + bande podotactile jaune jusqu'aux postes, signalétique fort contraste.
    const ramp = box(2.2, 0.08, 3, flat('#9aa3ab'), -W / 2 + 1.6, 0.25, -1.8); ramp.rotation.x = 0.17;
    box(0.4, 0.02, 7, flat('#f2c200'), 0, 0.01, -D / 2);
    sign(-W / 2 + 0.2, 2.4, -4.5);
  }

  // ---- Postes : un constat par poste, développeur assis devant son écran.
  const stations = [];
  const desks = findings.slice(0, MAX_DESKS);
  desks.forEach((f, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const x = -4.6 + col * 2.3, z = -3 - row * 2.6;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    box(1.6, 0.06, 0.8, m.white, 0, 0.75, 0, g);                     // plateau
    for (const sx of [-0.72, 0.72]) box(0.06, 0.75, 0.7, m.steel, sx, 0.375, 0, g);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56),
      new THREE.MeshBasicMaterial({ map: screenTexture(f, axis) }));
    screen.position.set(0, 1.18, -0.25); g.add(screen);
    box(0.92, 0.58, 0.04, m.steel, 0, 1.18, -0.28, g);                 // cadre
    box(0.06, 0.3, 0.06, m.steel, 0, 0.92, -0.28, g);                  // pied
    // Témoin de sévérité au-dessus de l'écran.
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: SEV[f.severity] ?? '#888' }));
    lamp.position.set(0.38, 1.52, -0.26); g.add(lamp);
    // Développeur : en fauteuil roulant pour un poste sur trois dans la salle accessibilité.
    person(g, theme.shirt[i % theme.shirt.length], axis === 'a11y' && i % 3 === 1, i);
    g.userData = { finding: f, screen, lamp };
    stations.push(g);
  });

  // ---- Tableau mural pour les constats en surplus (notes colorées par sévérité).
  const extra = findings.slice(MAX_DESKS);
  if (extra.length) {
    box(3.2, 1.8, 0.05, flat('#f4efe3'), W / 2 - 0.2, 1.9, -6.8).rotation.y = -Math.PI / 2;
    extra.slice(0, 24).forEach((f, i) => {
      const note = box(0.32, 0.32, 0.02, flat(SEV[f.severity] ?? '#888'), W / 2 - 0.25, 2.6 - Math.floor(i / 6) * 0.4, -5.6 - (i % 6) * 0.45);
      note.rotation.y = -Math.PI / 2;
      note.userData = { finding: f, note: true };
      stations.push(note);
    });
  }

  // ---- Caméra : depuis l'entrée, un peu en hauteur, regard vers les baies du fond.
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 3.1, 4.2);
  const look = new THREE.Vector3(0, 1.1, -4.5);
  camera.lookAt(look);

  return { scene, camera, look, stations };

  // ---- Fabriques -----------------------------------------------------------------
  function plant(x, z) {
    box(0.7, 0.6, 0.7, m.planter, x, 0.3, z);
    for (let k = 0; k < 3; k++) {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 - k * 0.08, 0), m.plant);
      c.position.set(x + (k - 1) * 0.15, 0.9 + k * 0.35, z); scene.add(c);
    }
  }
  function serverRack(x, z, led) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    box(1, 2.4, 0.9, flat('#1c2026', { metalness: 0.4, roughness: 0.5 }), 0, 1.2, 0, g);
    const ledMat = new THREE.MeshBasicMaterial({ color: led });
    for (let r = 0; r < 9; r++) box(0.04, 0.05, 0.5, ledMat, -0.52, 0.3 + r * 0.22, 0, g);
  }
  function wallScreen() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#0b1620'; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#4b8bff'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(256, 40); g.lineTo(330, 70); g.lineTo(320, 160); g.lineTo(256, 210); g.lineTo(192, 160); g.lineTo(182, 70); g.closePath(); g.stroke();
    g.fillStyle = '#e8eef5'; g.font = '700 30px monospace'; g.fillText('SOC · onepoint', 140, 245);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshBasicMaterial({ map: t }));
    s.position.set(-W / 2 + 0.2, 2.4, -4.5); s.rotation.y = Math.PI / 2; scene.add(s);
  }
  function sign(x, y, z) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1d4d9c'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round';
    // Pictogramme fauteuil roulant simplifié : tête, buste, assise, roue.
    g.beginPath(); g.arc(120, 52, 18, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(118, 80); g.lineTo(118, 140); g.lineTo(170, 140); g.lineTo(190, 190); g.stroke();
    g.beginPath(); g.arc(120, 170, 46, 0.3, Math.PI * 1.75); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: t }));
    s.position.set(x, y, z); s.rotation.y = Math.PI / 2; scene.add(s);
  }
  function person(parent, shirt, wheelchair, seed) {
    const skin = ['#f1c9a5', '#c68b5e', '#8d5a3b', '#e0ac7e'][seed % 4];
    const hair = ['#2b1d14', '#5a3b22', '#111', '#a0632b'][(seed * 7) % 4];
    const p = new THREE.Group(); p.position.set(0, 0, 0.75); parent.add(p);
    const cloth = flat(shirt), skinM = flat(skin), hairM = flat(hair), dark = flat('#262a31');
    if (wheelchair) {
      for (const sx of [-0.3, 0.3]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 16), m.steel);
        wheel.position.set(sx, 0.32, 0.05); wheel.rotation.y = Math.PI / 2; p.add(wheel);
      }
      box(0.55, 0.06, 0.5, dark, 0, 0.5, 0, p);
      box(0.55, 0.5, 0.06, dark, 0, 0.78, 0.25, p);
    } else {
      box(0.5, 0.06, 0.5, dark, 0, 0.48, 0, p);                       // assise
      box(0.06, 0.48, 0.06, m.steel, 0, 0.24, 0, p);                  // pied de chaise
      box(0.5, 0.5, 0.06, dark, 0, 0.78, 0.25, p);                     // dossier
    }
    box(0.36, 0.14, 0.5, dark, 0, 0.58, -0.2, p);                     // cuisses
    box(0.4, 0.55, 0.26, cloth, 0, 0.88, 0, p);                       // buste
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), skinM); head.position.set(0, 1.3, -0.02); p.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), hairM);
    hairCap.position.set(0, 1.32, 0.01); p.add(hairCap);
    if (axis === 'security') {   // capuche
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI / 1.6), cloth);
      hood.position.set(0, 1.28, 0.05); p.add(hood);
    }
    for (const sx of [-0.24, 0.24]) {                                   // bras vers le clavier
      const arm = box(0.1, 0.1, 0.42, cloth, sx, 0.9, -0.2, p); arm.rotation.x = 0.35;
    }
  }
}

// Écran d'un poste : bandeau de sévérité, identifiant, emplacement et quelques lignes de « code ».
function screenTexture(f, axis) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200;
  const g = c.getContext('2d');
  g.fillStyle = axis === 'security' ? '#0b1218' : '#1b2129'; g.fillRect(0, 0, 320, 200);
  g.fillStyle = SEV[f.severity] ?? '#888'; g.fillRect(0, 0, 320, 34);
  g.fillStyle = '#fff'; g.font = '700 20px monospace';
  g.fillText(`${f.id} · ${f.severity}`, 10, 24);
  g.fillStyle = '#c9d3dd'; g.font = '16px monospace';
  g.fillText(`${f.file}${f.line ? ':' + f.line : ''}`.slice(0, 30), 10, 60);
  const colors = ['#7fb4ff', '#b7e08a', '#f2c36b', '#d9a0ff'];
  for (let i = 0; i < 6; i++) {
    g.fillStyle = colors[i % 4];
    g.fillRect(10 + (i % 3) * 12, 80 + i * 18, 60 + ((i * 53) % 180), 8);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
