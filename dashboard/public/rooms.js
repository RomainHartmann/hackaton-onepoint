// Salles intérieures du siège onepoint, une par étage / axe d'audit, en low poly à ombrage plat comme le
// bâtiment (matériaux repris du modèle quand ils existent). Ambiances d'après des photos de référence :
//   - Green IT : espace de coworking sous verrière, poutres bois, lierre suspendu, grandes jardinières rondes
//     avec banquettes vertes, tables rondes en bois, gaines de ventilation, taches de soleil sur un parquet clair.
//   - Sécurité : salle de supervision sombre, sol noir brillant, mur d'écrans (cartes du monde), postes
//     multi-écrans, bandeaux lumineux cyan au plafond, parois en verre fumé.
//   - Accessibilité : open space blanc et lumineux, plafond béton avec panneaux acoustiques suspendus et rails
//     de spots, grandes fenêtres, bureaux blancs avec cloisons grises, caissons et casiers jaunes, étagère
//     ouverte avec plantes ; plus rampe, bande podotactile et postes en fauteuil roulant.
// Chaque constat de l'axe occupe un poste (bureau + écran + développeur) ; au-delà, notes sur un tableau mural.
// Unités : mètres, comme le bâtiment.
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
  const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const m = {
    steel: mats.Steel ?? flat('#3d4a48', { metalness: 0.35, roughness: 0.55 }),
    glass: mats.Glass ?? flat('#7fa6c9', { metalness: 0.7, roughness: 0.1 }),
    leaf: mats.Vegetation ?? flat('#7c8c4a'),
    white: flat('#f4f3ef'),
    dark: flat('#22262d'),
    duct: flat('#c9ccd0', { metalness: 0.5, roughness: 0.4 }),
  };
  const box = (w, h, d, mat, x, y, z, parent = scene) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  const cyl = (rt, rb, h, mat, x, y, z, seg = 16, parent = scene) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };

  const look = new THREE.Vector3(0, 1.4, -4.5);
  let desk, shirts;
  if (axis === 'green') greenRoom();
  else if (axis === 'security') socRoom();
  else openSpace();
  // Sol prolongé vers la caméra : elle recule de quelques mètres pour voir toute la salle sans voir le vide.
  const floorMesh = scene.children[0];
  const front = floorMesh.clone(); front.position.z = D / 2; scene.add(front);

  // ---- Postes : un constat par poste, développeur assis devant son écran.
  const stations = [];
  findings.slice(0, MAX_DESKS).forEach((f, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const g = new THREE.Group(); g.position.set(-4.6 + col * 2.3, 0, -3.1 - row * 2.6); scene.add(g);
    const screen = desk(g, f, i);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glow(SEV[f.severity] ?? '#888'));
    lamp.position.set(0.38, 1.52, -0.26); g.add(lamp);
    person(g, shirts[i % shirts.length], axis === 'a11y' && i % 3 === 1, i);
    g.userData = { finding: f, screen, lamp };
    stations.push(g);
  });

  // ---- Tableau mural pour les constats en surplus (notes colorées par sévérité).
  const extra = findings.slice(MAX_DESKS);
  if (extra.length) {
    box(0.05, 1.8, 3.2, flat('#f4efe3'), W / 2 - 0.2, 1.9, -6.8);
    extra.slice(0, 24).forEach((f, i) => {
      const note = box(0.02, 0.32, 0.32, flat(SEV[f.severity] ?? '#888'), W / 2 - 0.25, 2.6 - Math.floor(i / 6) * 0.4, -5.6 - (i % 6) * 0.45);
      note.userData = { finding: f, note: true };
      stations.push(note);
    });
  }

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 3.1, 4.2);
  camera.lookAt(look);
  return { scene, camera, look, stations };

  // =================================================================================
  // Green IT : coworking sous verrière, tout en bois et en plantes.
  function greenRoom() {
    scene.background = new THREE.Color('#e9f1f4');
    const parquet = flat('#cfa978'), wood = flat('#c98a4b'), woodDark = flat('#9c6a3a'), sage = flat('#5d7a46'), cushion = flat('#4f7a3a');
    box(W, 0.2, D, parquet, 0, -0.1, -D / 2);
    // Lames du parquet : fines rainures plus sombres.
    for (let i = 0; i < 18; i++) box(W, 0.005, 0.02, woodDark, 0, 0.002, -0.25 - i * 0.5);
    // Murs : vitrines à cadres bois (gauche), béton clair (droite et fond bas).
    box(0.3, H, D, flat('#b9b2a6'), W / 2, H / 2, -D / 2);
    box(W, H, 0.3, flat('#c4bdb0'), 0, H / 2, -D);
    box(0.1, H - 0.4, D, m.glass, -W / 2, (H - 0.4) / 2 + 0.2, -D / 2);
    for (let i = 0; i <= 6; i++) box(0.18, H, 0.18, wood, -W / 2 + 0.05, H / 2, -i * (D / 6));
    box(0.18, 0.18, D, wood, -W / 2 + 0.05, 2.4, -D / 2);
    // Verrière : vitrage pâle lumineux + grille de poutres bois, et lierre qui pend des poutres.
    box(W, 0.05, D, new THREE.MeshBasicMaterial({ color: '#f6fbff' }), 0, H + 0.4, -D / 2);
    const ivy = new THREE.IcosahedronGeometry(0.09, 0);
    for (let i = 0; i <= 7; i++) box(0.22, 0.32, D, wood, -W / 2 + i * (W / 7), H + 0.2, -D / 2);
    for (let j = 0; j <= 4; j++) box(W, 0.32, 0.22, wood, 0, H + 0.2, -j * (D / 4));
    const rnd = mulberry(7);
    for (let k = 0; k < 46; k++) {
      const x = -W / 2 + 0.6 + rnd() * (W - 1.2), z = -0.4 - rnd() * (D - 0.8), len = 4 + Math.floor(rnd() * 7);
      for (let s = 0; s < len; s++) {
        const leaf = new THREE.Mesh(ivy, m.leaf);
        leaf.position.set(x + Math.sin(s * 1.7) * 0.05, H + 0.05 - s * 0.12, z + Math.cos(s * 1.3) * 0.05);
        scene.add(leaf);
      }
    }
    // Gaines de ventilation argentées le long du plafond.
    // (le long des murs latéraux : en travers, la plus proche barrait la vue depuis l'entrée)
    for (const x of [-W / 2 + 0.7, W / 2 - 0.7]) cyl(0.28, 0.28, D, m.duct, x, H - 0.35, -D / 2, 14).rotation.x = Math.PI / 2;
    // Taches de soleil au sol.
    const sunMat = new THREE.MeshBasicMaterial({ color: '#fff4d6', transparent: true, opacity: 0.35, depthWrite: false });
    for (let k = 0; k < 9; k++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1 + rnd() * 1.4, 0.6 + rnd()), sunMat);
      p.rotation.x = -Math.PI / 2; p.position.set(-5 + rnd() * 10, 0.01, -1 - rnd() * 7); scene.add(p);
    }
    // Grandes jardinières rondes avec banquette verte et plante tropicale.
    for (const [x, z] of [[-3.4, -7.2], [3.4, -7.2], [0, -8.2]]) bigPlanter(x, z);
    // Comptoir bois le long de la vitrine, avec bac à plantes.
    box(0.9, 0.9, 5, wood, -W / 2 + 0.8, 0.45, -4.5);
    box(0.6, 0.35, 4.6, sage, -W / 2 + 0.8, 1.07, -4.5);
    for (let k = 0; k < 7; k++) bush(-W / 2 + 0.8, 1.35, -2.4 - k * 0.7, 0.32);
    light(0xfff1dd, 1.5, 0.7);

    function bigPlanter(x, z) {
      cyl(1.05, 1.05, 0.38, wood, x, 0.19, z, 20);
      cyl(1.12, 1.12, 0.14, cushion, x, 0.45, z, 20);
      cyl(0.78, 0.78, 1.1, sage, x, 0.95, z, 20);
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * Math.PI * 2;
        const leafM = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.2, 4), m.leaf);
        leafM.position.set(x + Math.cos(a) * 0.35, 2.0, z + Math.sin(a) * 0.35);
        leafM.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
        scene.add(leafM);
      }
      bush(x, 1.8, z, 0.5);
    }
    function bush(x, y, z, r) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), m.leaf); b.position.set(x, y, z); scene.add(b);
    }
    // Poste : table bois, écran, tabouret-chaise.
    desk = (g, f) => {
      box(1.6, 0.07, 0.8, wood, 0, 0.75, 0, g);
      box(0.12, 0.75, 0.12, woodDark, 0, 0.375, 0, g);
      box(0.7, 0.04, 0.5, woodDark, 0, 0.02, 0, g);
      return monitor(g, f, 0, 1.18, -0.25, 0.9);
    };
    shirts = ['#5f8a3c', '#e8e1d2', '#3f6b4a', '#c98a4b'];
  }

  // =================================================================================
  // Sécurité : salle de supervision.
  function socRoom() {
    scene.background = new THREE.Color('#06080c');
    const floorM = flat('#0d1116', { metalness: 0.7, roughness: 0.18 });
    box(W, 0.2, D, floorM, 0, -0.1, -D / 2);
    const smoked = flat('#111821', { metalness: 0.6, roughness: 0.25 });
    box(0.3, H, D, smoked, -W / 2, H / 2, -D / 2);
    box(0.3, H, D, smoked, W / 2, H / 2, -D / 2);
    box(W, H, 0.3, smoked, 0, H / 2, -D);
    box(W, 0.2, D, flat('#0a0d12'), 0, H, -D / 2);
    // Bandeaux lumineux cyan au plafond et en pied de mur.
    const cyan = glow('#7fe3ff');
    for (let i = 0; i < 4; i++) box(0.08, 0.04, D - 1, cyan, -4.5 + i * 3, H - 0.1, -D / 2);
    box(W - 0.6, 0.03, 0.05, glow('#2a9fd6'), 0, 0.05, -D + 0.2);
    for (const sx of [-1, 1]) box(0.05, 0.03, D - 0.6, glow('#2a9fd6'), sx * (W / 2 - 0.2), 0.05, -D / 2);
    // Montants verticaux lumineux sur les parois (comme les colonnes de la photo).
    for (let i = 0; i < 5; i++) box(0.04, H - 0.4, 0.04, glow('#9fd9ff'), -W / 2 + 0.2, H / 2, -1 - i * 1.8);
    // Mur d'écrans : 4 × 2 dalles avec cartes du monde et graphes.
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: wallTexture(c + r * 4), toneMapped: false }));
      s.position.set(-4.05 + c * 2.7, 1.6 + r * 1.38, -D + 0.17); scene.add(s);
      box(2.66, 1.36, 0.04, m.dark, s.position.x, s.position.y, -D + 0.15);
    }
    light(0x9fc4ff, 0.7, 0.35);
    const rim = new THREE.DirectionalLight(0x5fb8ff, 1.1); rim.position.set(3, 3, 6); scene.add(rim);
    // Poste : bureau noir, trois écrans (celui du centre porte le constat), clavier.
    desk = (g, f, i) => {
      box(1.8, 0.06, 0.85, flat('#15191f', { metalness: 0.4, roughness: 0.35 }), 0, 0.75, 0, g);
      box(1.7, 0.72, 0.06, m.dark, 0, 0.38, -0.38, g);
      for (const sx of [-0.82, 0.82]) box(0.06, 0.72, 0.8, m.dark, sx, 0.38, 0, g);
      box(0.5, 0.02, 0.16, glow('#334455'), 0, 0.79, 0.15, g);
      for (const side of [-1, 1]) {
        const s = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), new THREE.MeshBasicMaterial({ map: wallTexture(i * 2 + (side + 1) / 2), toneMapped: false }));
        s.position.set(side * 0.72, 1.12, -0.2); s.rotation.y = -side * 0.45; g.add(s);
      }
      return monitor(g, f, 0, 1.15, -0.28, 0.78);
    };
    shirts = ['#46506a', '#5a4b6e', '#3d5a6a'];
  }

  // =================================================================================
  // Accessibilité : open space blanc, casiers jaunes, panneaux acoustiques.
  function openSpace() {
    scene.background = new THREE.Color('#eef2f5');
    const floorM = flat('#d6d9dc'), yellow = flat('#f2c200'), grey = flat('#a7acb3'), concrete = flat('#8c8f92');
    box(W, 0.2, D, floorM, 0, -0.1, -D / 2);
    box(0.3, H, D, m.white, W / 2, H / 2, -D / 2);
    box(0.3, H, D, m.white, -W / 2, H / 2, -D / 2);
    // Fond : grandes fenêtres à cadres blancs.
    box(W, 0.7, 0.3, m.white, 0, 0.35, -D);
    box(W, 0.5, 0.3, m.white, 0, H - 0.25, -D);
    box(W, H - 1.2, 0.08, m.glass, 0, 0.7 + (H - 1.2) / 2, -D - 0.05);
    for (let i = 0; i <= 6; i++) box(0.14, H - 1.2, 0.2, m.white, -W / 2 + i * (W / 6), 0.7 + (H - 1.2) / 2, -D + 0.05);
    // Plafond béton brut + panneaux acoustiques blancs suspendus + rails de spots.
    box(W, 0.2, D, concrete, 0, H + 0.1, -D / 2);
    for (let i = 0; i < 3; i++) {
      const panel = box(2.6, 0.08, D - 1.4, m.white, -4 + i * 4, H - 0.5, -D / 2); panel.rotation.z = (i - 1) * 0.05;
      box(0.06, 0.06, D - 1.6, m.dark, -4 + i * 4 - 1.45, H - 0.55, -D / 2);
      for (let k = 0; k < 6; k++) box(0.08, 0.08, 0.08, glow('#fff6dc'), -4 + i * 4 - 1.45, H - 0.62, -1.2 - k * 1.2);
    }
    // Pilier béton à gauche.
    box(0.6, H, 0.6, concrete, -W / 2 + 0.6, H / 2, -1.2);
    // Grand casier jaune et étagère ouverte blanche avec plantes et fonds turquoise.
    box(0.7, 1.9, 2.2, yellow, -W / 2 + 0.55, 0.95, -4.2);
    const shelf = new THREE.Group(); shelf.position.set(W / 2 - 0.7, 0, -6.6); scene.add(shelf);
    for (let r = 0; r <= 4; r++) box(0.5, 0.04, 2.6, m.white, 0, r * 0.55, 0, shelf);
    for (let c = 0; c <= 3; c++) box(0.5, 2.2, 0.04, m.white, 0, 1.1, -1.3 + c * 0.866, shelf);
    for (let k = 0; k < 4; k++) box(0.02, 0.5, 0.8, flat('#7cc8c2'), 0.24, 0.3 + k * 0.55, -0.9 + (k % 3) * 0.86, shelf);
    for (let k = 0; k < 6; k++) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 8), flat('#c96f4a'));
      pot.position.set(0, 0.64 + Math.floor(k / 2) * 0.55, -1 + (k % 2) * 1.6); shelf.add(pot);
      const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), m.leaf); p.position.set(0, 0.82 + Math.floor(k / 2) * 0.55, pot.position.z); shelf.add(p);
    }
    // Canapé gris au fond à droite.
    box(2.2, 0.45, 0.9, grey, 4.2, 0.22, -7.8); box(2.2, 0.5, 0.2, grey, 4.2, 0.65, -8.2);
    // Accessibilité : rampe, bande podotactile jaune, pictogramme.
    const ramp = box(2.2, 0.08, 3, flat('#9aa3ab'), -W / 2 + 2.2, 0.25, -6.8); ramp.rotation.x = 0.17;
    box(0.4, 0.02, 7.5, yellow, 0.15, 0.01, -D / 2);
    sign(W / 2 - 0.2, 2.8, -3.2);
    light(0xffffff, 1.2, 0.85);
    // Poste : bureau blanc, cloison grise, caisson jaune.
    desk = (g, f) => {
      box(1.6, 0.05, 0.8, m.white, 0, 0.75, 0, g);
      for (const sx of [-0.75, 0.75]) box(0.05, 0.75, 0.7, m.white, sx, 0.375, 0, g);
      box(1.6, 0.42, 0.05, grey, 0, 0.98, -0.42, g);
      box(0.42, 0.58, 0.55, yellow, 0.52, 0.3, 0.02, g);
      return monitor(g, f, 0, 1.2, -0.3, 0.86);
    };
    shirts = ['#1d4d9c', '#3c6fc1', '#2b2f3a', '#e8e1d2'];
  }

  // ---- Communs ---------------------------------------------------------------------
  function light(color, sunI, ambI) {
    scene.add(new THREE.AmbientLight(0xffffff, ambI));
    const sun = new THREE.DirectionalLight(color, sunI); sun.position.set(-4, 8, 6); scene.add(sun);
  }
  function monitor(g, f, x, y, z, w) {
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62), new THREE.MeshBasicMaterial({ map: screenTexture(f, axis), toneMapped: false }));
    screen.position.set(x, y, z); g.add(screen);
    box(w + 0.03, w * 0.62 + 0.03, 0.04, m.dark, x, y, z - 0.025, g);
    box(0.06, 0.3, 0.06, m.dark, x, y - w * 0.31 - 0.12, z - 0.03, g);
    return screen;
  }
  function sign(x, y, z) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1d4d9c'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.arc(120, 52, 18, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(118, 80); g.lineTo(118, 140); g.lineTo(170, 140); g.lineTo(190, 190); g.stroke();
    g.beginPath(); g.arc(120, 170, 46, 0.3, Math.PI * 1.75); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: t }));
    s.position.set(x, y, z); s.rotation.y = -Math.PI / 2; scene.add(s);
  }
  function person(parent, shirt, wheelchair, seed) {
    const skin = ['#f1c9a5', '#c68b5e', '#8d5a3b', '#e0ac7e'][seed % 4];
    const hair = ['#2b1d14', '#5a3b22', '#111', '#a0632b'][(seed * 7) % 4];
    const p = new THREE.Group(); p.position.set(0, 0, 0.75); parent.add(p);
    const cloth = flat(shirt), skinM = flat(skin), hairM = flat(hair), chair = flat('#1d2024');
    if (wheelchair) {
      for (const sx of [-0.3, 0.3]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 16), m.steel);
        wheel.position.set(sx, 0.32, 0.05); wheel.rotation.y = Math.PI / 2; p.add(wheel);
      }
      box(0.55, 0.06, 0.5, chair, 0, 0.5, 0, p);
      box(0.55, 0.5, 0.06, chair, 0, 0.78, 0.25, p);
    } else {
      // Chaise de bureau : piètement en étoile, assise, dossier résille.
      for (let k = 0; k < 5; k++) { const leg = box(0.04, 0.03, 0.3, chair, 0, 0.05, 0, p); leg.rotation.y = k * Math.PI * 0.4; leg.translateZ(0.13); }
      box(0.05, 0.42, 0.05, m.steel, 0, 0.26, 0, p);
      box(0.5, 0.06, 0.5, chair, 0, 0.48, 0, p);
      box(0.48, 0.55, 0.04, chair, 0, 0.82, 0.26, p);
    }
    box(0.36, 0.14, 0.5, flat('#2c3038'), 0, 0.58, -0.2, p);
    box(0.4, 0.55, 0.26, cloth, 0, 0.88, 0, p);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), skinM); head.position.set(0, 1.3, -0.02); p.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), hairM);
    hairCap.position.set(0, 1.32, 0.01); p.add(hairCap);
    if (axis === 'security') {
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI * 2, 0, Math.PI / 1.6), cloth);
      hood.position.set(0, 1.28, 0.05); p.add(hood);
    }
    for (const sx of [-0.24, 0.24]) { const arm = box(0.1, 0.1, 0.42, cloth, sx, 0.9, -0.2, p); arm.rotation.x = 0.35; }
  }
}

// PRNG déterministe : la salle est identique à chaque ouverture.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Dalles du mur d'écrans de la salle de supervision : carte du monde en points, graphes, colonnes de données.
function wallTexture(n) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#071521'; g.fillRect(0, 0, 256, 128);
  const rnd = mulberry(n + 11);
  if (n % 3 === 0) {
    // Continents approximés par des nuages de points.
    g.fillStyle = '#4fc3ff';
    for (const [cx, cy, rx, ry] of [[60, 50, 28, 20], [80, 90, 14, 22], [130, 45, 18, 16], [140, 80, 18, 24], [190, 50, 40, 20], [215, 95, 14, 10]]) {
      for (let k = 0; k < 70; k++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()); g.fillRect(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 2, 2); }
    }
    g.fillStyle = '#ff5a5a'; for (let k = 0; k < 6; k++) g.fillRect(20 + rnd() * 220, 20 + rnd() * 90, 4, 4);
  } else if (n % 3 === 1) {
    g.strokeStyle = '#5fe0c0'; g.lineWidth = 2; g.beginPath();
    for (let x = 0; x <= 256; x += 8) g.lineTo(x, 70 + Math.sin(x / 20 + n) * 25 + rnd() * 10);
    g.stroke();
    g.fillStyle = '#2a7fb8'; for (let k = 0; k < 12; k++) g.fillRect(10 + k * 20, 120 - rnd() * 40, 12, 40);
  } else {
    g.fillStyle = '#6fd3a0'; g.font = '10px monospace';
    for (let r = 0; r < 11; r++) g.fillText(Array.from({ length: 30 }, () => '01abcdef'[Math.floor(rnd() * 8)]).join(''), 6, 12 + r * 11);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Écran d'un poste : bandeau de sévérité, identifiant, emplacement et quelques lignes de « code ».
function screenTexture(f, axis) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200;
  const g = c.getContext('2d');
  g.fillStyle = axis === 'security' ? '#071521' : '#1b2129'; g.fillRect(0, 0, 320, 200);
  g.fillStyle = SEV[f.severity] ?? '#888'; g.fillRect(0, 0, 320, 34);
  g.fillStyle = '#fff'; g.font = '700 20px monospace';
  g.fillText(`${f.id} · ${f.severity}`, 10, 24);
  g.fillStyle = '#c9d3dd'; g.font = '16px monospace';
  g.fillText(`${f.file}${f.line ? ':' + f.line : ''}`.slice(0, 30), 10, 60);
  const colors = ['#7fb4ff', '#b7e08a', '#f2c36b', '#d9a0ff'];
  for (let i = 0; i < 6; i++) { g.fillStyle = colors[i % 4]; g.fillRect(10 + (i % 3) * 12, 80 + i * 18, 60 + ((i * 53) % 180), 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
