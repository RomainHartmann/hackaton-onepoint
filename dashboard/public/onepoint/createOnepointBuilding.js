/**
 * createOnepointBuilding — bâtiment Onepoint, 29 rue des Sablons (Paris 16e), low poly.
 *
 * Module autonome : il n'importe que `three` et génère ses textures (appareillage
 * de brique, fenêtres des bâtiments de fond, plaques, bannière) en CanvasTexture.
 * Il suffit de copier ce fichier dans un autre projet Three.js (r170+).
 *
 * Unités : mètres. Repère de `building.object` :
 *   origine au pied de la façade sur rue, au milieu de sa longueur ;
 *   X le long de la rue, Y vers le haut, +Z vers la rue (le bâtiment s'étend en -Z).
 *
 * Proportions estimées d'après les photos (Street View + vue aérienne) : aucun
 * relevé ni plan n'a été trouvé, voir README pour les hypothèses.
 */
import * as THREE from 'three';

// --- Gabarit de la façade sur rue (m) -------------------------------------------
// 7 travées d'ossature acier : rythme compté sur les photos (entrée n° 29 dans la
// 3e travée depuis la gauche, bannière dans la dernière à droite).
const BAY_COUNT = 7;
const BAY_WIDTH = 5.0;
const END_PIER = 0.9; // trumeaux de brique qui encadrent la verrière
const FACADE_LENGTH = BAY_COUNT * BAY_WIDTH + 2 * END_PIER; // 36,8 m
const HALF = FACADE_LENGTH / 2;
const WALL_DEPTH = 0.6;

const GROUND_CORNICE_BOTTOM = 5.35; // corniche de pierre entre socle et verrière
const GROUND_CORNICE_TOP = 5.75;
const HALL_SILL = 6.75; // haut de l'allège en brique (grilles d'aération, lampes)
const HALL_BAND_BOTTOM = 10.9; // bandeau de panneaux opaques entre les 2 niveaux
const HALL_BAND_TOP = 11.9;
const HALL_TOP = 15.0;
const CORNICE_TOP = 16.15;
const STREET_BUILDING_DEPTH = 14;
const RIDGE_Z = -7;
const RIDGE_HEIGHT = 18.6;

const WINDOW_SILL = 0.95;
const WINDOW_SPRING = 4.0; // naissance des arcs surbaissés
// Largeur de baie par travée ; 'portal' = entrée du n° 29.
const GROUND_BAYS = [2.4, 2.4, 'portal', 1.4, 1.4, 1.4, 2.4];
const PORTAL_WIDTH = 2.8;

// Style low poly : peu de segments + ombrage plat.
const LOW_POLY_ARC_SEGMENTS = 4; // arcs surbaissés en 4 pans
const LOW_POLY_RADIAL_SEGMENTS = 8; // tables, parasols, lampes
const LOW_POLY_THIN_SEGMENTS = 6; // tiges, troncs
const LOW_POLY_CORNER_SEGMENTS = 3; // angle arrondi → 4 pans (absarc double les divisions)

// Palette en aplats.
const PALETTE = {
  brick: '#d9c08a',
  brickArch: '#d8bf8f', // même brique, posée de chant : à peine plus sombre
  stone: '#e2d4b8',
  stoneLight: '#eee5d1', // clés de voûte : pierre plus claire que les bandeaux
  stoneRough: '#c9b993',
  steel: '#3d4a48',
  glass: '#7fa6c9',
  glassPanel: '#2f3a42',
  windowDark: '#2a3036',
  wood: '#3b2a20',
  zinc: '#929699',
  vegetation: '#7c8c4a',
  deck: '#55585a',
  courtyard: '#3f4241',
  render: '#d8c3a0',
  lRender: '#d4b994',
  roofConcrete: '#8d8f8c',
  turquoise: '#5fc4b8',
  plaqueBlue: '#1d3f8f',
  neighborStone: '#e3d6bd',
  neighborBase: '#d2c3a6',
  redRoof: '#a5473a',
  white: '#f2f1ec',
  solar: '#26344d',
  trunk: '#5a4632',
  lamp: '#1b1d1f',
  warmLight: '#ffcf8a',
};

const BANNER_GREY = '#e9ebee';
const BANNER_INK = '#1d2733';
const BANNER_DOT = '#00a3e0';

// --- Utilitaires -------------------------------------------------------------------

/** PRNG déterministe : le modèle est identique à chaque chargement. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function canvasTexture(canvas, { repeatW = 1, repeatH = 1, wrap = true } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (wrap) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    // UV en mètres : une répétition = une tuile de repeatW × repeatH m.
    texture.repeat.set(1 / repeatW, 1 / repeatH);
  }
  return texture;
}

/** Appareillage de brique discret (4 assises × 4 briques par tuile de 0,9 × 0,3 m). */
function createBrickTexture() {
  const canvas = createCanvas(512, 256);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(29);
  ctx.fillStyle = '#e2d5b6'; // joint clair
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const rows = 4;
  const cols = 4;
  const bw = canvas.width / cols;
  const bh = canvas.height / rows;
  const base = new THREE.Color(PALETTE.brick);
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 ? bw / 2 : 0; // appareil en panneresse
    for (let c = -1; c <= cols; c++) {
      const tint = base.clone().offsetHSL((rand() - 0.5) * 0.02, (rand() - 0.5) * 0.06, (rand() - 0.5) * 0.06);
      ctx.fillStyle = `#${tint.getHexString()}`;
      ctx.fillRect(c * bw + offset + 2, r * bh + 3, bw - 4, bh - 6);
    }
  }
  return canvasTexture(canvas, { repeatW: 0.9, repeatH: 0.3 });
}

/**
 * Façade fenêtrée des bâtiments de fond : couleur + carte émissive (fenêtres
 * allumées le soir, une sur trois éteinte). Tuile = cols fenêtres × rows étages.
 */
function createFacadeTextures({ base, frame, cols = 4, rows = 2, winW = 0.42, winTop = 0.15, winBottom = 0.75, balcony = false, seed = 1, tileW, tileH }) {
  const W = 512;
  const H = 512;
  const color = createCanvas(W, H);
  const glow = createCanvas(W, H);
  const c = color.getContext('2d');
  const g = glow.getContext('2d');
  const rand = mulberry32(seed);
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  g.fillStyle = '#000000';
  g.fillRect(0, 0, W, H);
  const cw = W / cols;
  const rh = H / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const x = k * cw + cw * (0.5 - winW / 2);
      const y = r * rh + rh * winTop;
      const w = cw * winW;
      const h = rh * (winBottom - winTop);
      c.fillStyle = frame;
      c.fillRect(x - 4, y - 4, w + 8, h + 8);
      c.fillStyle = PALETTE.windowDark;
      c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(255,255,255,0.12)';
      c.fillRect(x + w / 2 - 1, y, 2, h);
      if (balcony) {
        c.fillStyle = '#2b2b2b';
        c.fillRect(x - 10, y + h * 0.62, w + 20, 5);
        c.fillRect(x - 10, y + h - 3, w + 20, 6);
      }
      if (rand() > 0.33) {
        g.fillStyle = PALETTE.warmLight;
        g.fillRect(x, y, w, h);
      }
    }
  }
  return {
    map: canvasTexture(color, { repeatW: tileW, repeatH: tileH }),
    emissiveMap: canvasTexture(glow, { repeatW: tileW, repeatH: tileH }),
  };
}

function createPlaqueTexture(number) {
  const canvas = createCanvas(128, 96);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = PALETTE.plaqueBlue;
  ctx.fillRect(0, 0, 128, 96);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 112, 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 60px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 64, 52);
  return canvasTexture(canvas, { wrap: false });
}

/** Bannière verticale « onepoint. » : texte lu de bas en haut, point bleu. */
function createBannerTexture() {
  const canvas = createCanvas(256, 1024);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = BANNER_GREY;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(-Math.PI / 2);
  let size = 170;
  const font = (s) => `700 ${s}px "Helvetica Neue", Arial, system-ui, sans-serif`;
  ctx.font = font(size);
  while (ctx.measureText('onepoint').width > canvas.height * 0.72 && size > 60) {
    size -= 4;
    ctx.font = font(size);
  }
  const textWidth = ctx.measureText('onepoint').width;
  const dotR = size * 0.11;
  const total = textWidth + dotR * 3;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = BANNER_INK;
  ctx.fillText('onepoint', -total / 2, 0);
  ctx.fillStyle = BANNER_DOT;
  ctx.beginPath();
  ctx.arc(-total / 2 + textWidth + dotR * 1.6, size * 0.26, dotR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return canvasTexture(canvas, { wrap: false });
}

/**
 * BoxGeometry avec UV en mètres (u horizontal, v = hauteur absolue si vBase est
 * le bas de la boîte) : les textures répétées gardent la même échelle partout.
 */
function worldBoxGeometry(w, h, d, { vBase = 0, uOffset = 0 } = {}) {
  const geometry = new THREE.BoxGeometry(w, h, d);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const face = Math.floor(i / 4); // ordre three : +X, -X, +Y, -Y, +Z, -Z
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u;
    let v = y + h / 2 + vBase;
    if (face === 0) u = -z;
    else if (face === 1) u = z;
    else if (face === 4) u = x;
    else if (face === 5) u = -x;
    else {
      u = x;
      v = z;
    }
    uv.setXY(i, u + uOffset, v);
  }
  return geometry;
}

/** Prisme trapézoïdal unitaire (base 0,8, haut 1) : clé de voûte évasée. */
function createKeystoneGeometry() {
  const shape = new THREE.Shape([
    new THREE.Vector2(-0.4, -0.5),
    new THREE.Vector2(0.4, -0.5),
    new THREE.Vector2(0.5, 0.5),
    new THREE.Vector2(-0.5, 0.5),
  ]);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
  geometry.translate(0, 0, -0.5);
  return geometry;
}

/**
 * Bloc bossagé unitaire : boîte dont la face avant est subdivisée puis bosselée
 * (sommets intérieurs seulement, pour ne pas ouvrir les arêtes) → facettes low poly.
 */
function createBossageGeometry() {
  const geometry = new THREE.BoxGeometry(1, 1, 1, 4, 3, 1);
  const pos = geometry.attributes.position;
  const rand = mulberry32(7);
  const bumps = new Map(); // même déplacement pour les sommets dupliqués
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (z < 0.49 || Math.abs(x) > 0.49 || Math.abs(y) > 0.49) continue;
    const key = `${x.toFixed(3)}:${y.toFixed(3)}`;
    if (!bumps.has(key)) bumps.set(key, [(rand() - 0.5) * 0.08, (rand() - 0.5) * 0.08, 0.15 + rand() * 0.55]);
    const [dx, dy, dz] = bumps.get(key);
    pos.setXYZ(i, x + dx, y + dy, z + dz);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Contour d'une baie à arc surbaissé (polygone, sens trigonométrique). */
function archOutline(cx, width, yBottom, ySpring, rise, segments = LOW_POLY_ARC_SEGMENTS) {
  const half = width / 2;
  const R = (half * half + rise * rise) / (2 * rise);
  const yc = ySpring + rise - R;
  const a0 = Math.asin(half / R);
  const pts = [new THREE.Vector2(cx - half, yBottom), new THREE.Vector2(cx + half, yBottom), new THREE.Vector2(cx + half, ySpring)];
  for (let s = 1; s < segments; s++) {
    const a = -a0 + (2 * a0 * s) / segments; // de droite à gauche
    pts.push(new THREE.Vector2(cx + R * Math.sin(-a), yc + R * Math.cos(a)));
  }
  pts.push(new THREE.Vector2(cx - half, ySpring));
  const heightAt = (x) => yc + Math.sqrt(Math.max(0, R * R - (x - cx) * (x - cx)));
  return { pts, heightAt, top: ySpring + rise, center: yc, radius: R };
}

/**
 * Les murs d'une ExtrudeGeometry ont v = 1 - profondeur (WorldUVGenerator) :
 * on remet v = hauteur pour que les fenêtres texturées soient à l'endroit.
 */
function flipSideWallV(geometry) {
  const side = geometry.groups[1];
  const uv = geometry.attributes.uv;
  for (let i = side.start; i < side.start + side.count; i++) uv.setY(i, 1 - uv.getY(i));
}

/** Empreinte rectangulaire avec un angle arrondi (coin x1/z0, côté cour). */
function roundedFootprintShape(x0, x1, z0, z1, radius) {
  // Shape en (x, -z) : après rotateX(-π/2), y du shape devient -z monde.
  const s = new THREE.Shape();
  s.moveTo(x0, -z1);
  s.lineTo(x1, -z1);
  s.lineTo(x1, -z0 - radius);
  s.absarc(x1 - radius, -z0 - radius, radius, 0, Math.PI / 2, false);
  s.lineTo(x0, -z0);
  s.lineTo(x0, -z1);
  return s;
}

// --- Factory -------------------------------------------------------------------------

/**
 * @param {object} [options]
 * @param {boolean} [options.withBlock=true]  bâtiments de l'îlot (cour, angle arrondi, L, terrasses)
 * @param {boolean} [options.withNeighbors=true]  immeubles haussmanniens voisins
 * @param {boolean} [options.withBanner=true]  bannière « onepoint. » en drapeau
 */
export function createOnepointBuilding({ withBlock = true, withNeighbors = true, withBanner = true } = {}) {
  const disposables = new Set();
  const track = (resource) => {
    disposables.add(resource);
    return resource;
  };

  const object = new THREE.Group();
  object.name = 'OnepointSablons';

  // --- Matériaux --------------------------------------------------------------------
  const std = (name, color, extra = {}) =>
    track(new THREE.MeshStandardMaterial({ name, color, roughness: 0.85, metalness: 0, flatShading: true, ...extra }));

  const brickTexture = track(createBrickTexture());
  const mat = {
    // Le multiplicateur assombrit la texture : sous soleil direct, l'ocre des photos
    // ressortait crème avec la couleur brute.
    brick: std('Brick', '#efdbb0', { map: brickTexture }),
    brickArch: std('BrickArch', PALETTE.brickArch, { map: brickTexture }),
    stone: std('Stone', PALETTE.stone, { roughness: 0.9 }),
    stoneLight: std('StoneLight', PALETTE.stoneLight, { roughness: 0.85 }),
    stoneRough: std('StoneRough', PALETTE.stoneRough, { roughness: 1 }),
    steel: std('Steel', PALETTE.steel, { roughness: 0.55, metalness: 0.35 }),
    // Verre bleuté qui reflète le ciel (environnement fourni par la scène).
    glass: std('Glass', PALETTE.glass, { roughness: 0.08, metalness: 0.75, emissive: PALETTE.warmLight, emissiveIntensity: 0 }),
    glassPanel: std('GlassPanel', PALETTE.glassPanel, { roughness: 0.25, metalness: 0.5 }),
    windowDark: std('WindowDark', PALETTE.windowDark, { roughness: 0.2, metalness: 0.5, emissive: PALETTE.warmLight, emissiveIntensity: 0 }),
    wood: std('Wood', PALETTE.wood, { roughness: 0.7 }),
    zinc: std('Zinc', PALETTE.zinc, { roughness: 0.6, metalness: 0.2 }),
    lamp: std('Lamp', PALETTE.lamp, { roughness: 0.4, metalness: 0.3, emissive: PALETTE.warmLight, emissiveIntensity: 0 }),
  };

  const unitBox = track(new THREE.BoxGeometry(1, 1, 1));
  const dummy = new THREE.Object3D();

  function addMesh(parent, name, geometry, material, { cast = true, receive = true } = {}) {
    const mesh = new THREE.Mesh(track(geometry), material);
    mesh.name = name;
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  /**
   * InstancedMesh à partir d'une liste [cx, cy, cz, sx, sy, sz, rx?, ry?, rz?].
   * Une seule géométrie, un seul appel de rendu par type de détail.
   */
  function addInstances(parent, name, geometry, material, list, { cast = true, receive = true } = {}) {
    if (!list.length) return null;
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    mesh.name = name;
    list.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(sx, sy, sz);
      dummy.rotation.set(rx, ry, rz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  /** Boîte alignée définie par ses bornes → entrée de liste d'instances. */
  const span = (x0, x1, y0, y1, z0, z1) => [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0];

  function addBrickBox(parent, name, x0, x1, y0, y1, z0, z1, material = mat.brick) {
    const geometry = worldBoxGeometry(x1 - x0, y1 - y0, z1 - z0, { vBase: y0, uOffset: x0 });
    const mesh = addMesh(parent, name, geometry, material);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return mesh;
  }

  const bayCenter = (i) => -HALF + END_PIER + BAY_WIDTH * (i + 0.5);
  const pillarX = (j) => -HALF + END_PIER + BAY_WIDTH * j;

  // ==================================================================================
  // Façade sur rue : socle en brique (RDC), baies cintrées, grilles, portail
  // ==================================================================================
  const streetFacade = new THREE.Group();
  streetFacade.name = 'StreetFacade';
  object.add(streetFacade);

  const wallShape = new THREE.Shape([
    new THREE.Vector2(-HALF, 0),
    new THREE.Vector2(HALF, 0),
    new THREE.Vector2(HALF, GROUND_CORNICE_BOTTOM),
    new THREE.Vector2(-HALF, GROUND_CORNICE_BOTTOM),
  ]);
  const openings = []; // { cx, width, sill, outline, portal }
  GROUND_BAYS.forEach((spec, i) => {
    const cx = bayCenter(i);
    const portal = spec === 'portal';
    const width = portal ? PORTAL_WIDTH : spec;
    const sill = portal ? 0 : WINDOW_SILL;
    const rise = portal ? 0.45 : width > 2 ? 0.4 : 0.25;
    const outline = archOutline(cx, width, sill, WINDOW_SPRING, rise);
    wallShape.holes.push(new THREE.Path(outline.pts));
    openings.push({ cx, width, sill, outline, portal });
  });

  const wallGeometry = new THREE.ExtrudeGeometry(wallShape, { depth: WALL_DEPTH, bevelEnabled: false });
  wallGeometry.translate(0, 0, -WALL_DEPTH);
  addMesh(streetFacade, 'GroundFloorWall', wallGeometry, mat.brick);

  // Vitrages sombres en fond de baie (un seul mesh pour toutes les baies).
  const glassShapes = openings.map((o) => new THREE.Shape(o.outline.pts));
  const recessGlass = addMesh(streetFacade, 'GroundFloorGlass', new THREE.ShapeGeometry(glassShapes), mat.windowDark, { cast: false });
  recessGlass.position.z = -WALL_DEPTH + 0.12;

  // Arcs en brique de chant (couronne légèrement saillante) : bande entre 2 arcs.
  const ARCH_RING = 0.45; // brique de chant + boutisse : arc bien marqué
  const archRings = openings.map((o) => {
    const inner = o.outline.pts.slice(2); // naissance droite → arc → naissance gauche
    const center = new THREE.Vector2(o.cx, o.outline.center);
    const outerArc = inner.map((p) => p.clone().sub(center).setLength(o.outline.radius + ARCH_RING).add(center)).reverse();
    return new THREE.Shape([...inner, ...outerArc]);
  });
  const archGeometry = new THREE.ExtrudeGeometry(archRings, { depth: 0.07, bevelEnabled: false });
  addMesh(streetFacade, 'BrickArches', archGeometry, mat.brickArch);

  // Clés de voûte (bloc de pierre jusqu'à la corniche), appuis saillants, bossages.
  const keystones = [];
  const sills = [];
  const bossages = [];
  openings.forEach((o) => {
    // Clé saillante qui monte jusqu'à la corniche (trapèze évasé vers le haut).
    keystones.push([o.cx, (o.outline.top - 0.08 + GROUND_CORNICE_BOTTOM) / 2, 0.06, 0.62, GROUND_CORNICE_BOTTOM - o.outline.top + 0.08, 0.24]);
    if (!o.portal) sills.push(span(o.cx - o.width / 2 - 0.18, o.cx + o.width / 2 + 0.18, o.sill - 0.16, o.sill, -0.2, 0.16));
  });
  for (let j = 1; j < BAY_COUNT; j++) {
    const x = pillarX(j);
    // Bloc bossagé en console sous chaque poteau de la verrière (cf. photos 2 et 4) ;
    // retourné une fois sur deux pour varier les facettes.
    bossages.push([x, 4.95, 0.04, 1.15, 0.7, 0.2, 0, 0, j % 2 ? Math.PI : 0]);
  }
  // Chaînes d'angle en pierre aux deux extrémités (harpes alternées).
  const quoins = [];
  for (let k = 0; k < 11; k++) {
    const y0 = k * 0.47;
    const w = k % 2 ? 0.35 : 0.6;
    quoins.push(span(-HALF, -HALF + w, y0 + 0.02, y0 + 0.45, -0.02, 0.03));
    quoins.push(span(HALF - w, HALF, y0 + 0.02, y0 + 0.45, -0.02, 0.03));
  }
  addInstances(streetFacade, 'Keystones', track(createKeystoneGeometry()), mat.stoneLight, keystones);
  addInstances(streetFacade, 'WindowSills', unitBox, mat.stone, sills);
  addInstances(streetFacade, 'Bossages', track(createBossageGeometry()), mat.stoneRough, bossages);
  addInstances(streetFacade, 'Quoins', unitBox, mat.stone, quoins);

  // Corniche de pierre entre le socle et la verrière (filet + bandeau + larmier).
  addInstances(streetFacade, 'GroundCornice', unitBox, mat.stone, [
    span(-HALF, HALF, GROUND_CORNICE_BOTTOM - 0.08, GROUND_CORNICE_BOTTOM, -0.1, 0.05),
    span(-HALF - 0.05, HALF + 0.05, GROUND_CORNICE_BOTTOM, GROUND_CORNICE_BOTTOM + 0.25, -0.6, 0.14),
    span(-HALF - 0.1, HALF + 0.1, GROUND_CORNICE_BOTTOM + 0.25, GROUND_CORNICE_TOP, -0.6, 0.26),
  ]);

  // Grilles en fer : barreaux, lisses, frise d'anneaux, pointes.
  const bars = [];
  const rails = [];
  const rings = [];
  const spikes = [];
  const frames = [];
  openings.forEach((o) => {
    if (o.portal) return;
    const zG = -0.06;
    const inner = o.width - 0.16;
    const n = Math.max(4, Math.round(inner / 0.17));
    for (let b = 0; b <= n; b++) {
      const x = o.cx - inner / 2 + (inner * b) / n;
      const top = o.outline.heightAt(x) - 0.03;
      bars.push(span(x - 0.026, x + 0.026, o.sill + 0.02, top, zG - 0.026, zG + 0.026));
      // Pointes tournées vers le bas sous la lisse basse.
      spikes.push([x, o.sill + 0.22, zG, 0.05, 0.18, 0.05, 0, 0, Math.PI]);
    }
    const friezeLow = WINDOW_SPRING - 0.62;
    const friezeHigh = WINDOW_SPRING - 0.3;
    for (const y of [o.sill + 0.32, o.sill + 1.0, friezeLow, friezeHigh]) {
      rails.push(span(o.cx - inner / 2, o.cx + inner / 2, y - 0.035, y + 0.035, zG - 0.03, zG + 0.03));
    }
    const ringCount = Math.max(3, Math.round(inner / 0.3));
    for (let r = 0; r < ringCount; r++) {
      const x = o.cx - inner / 2 + (inner * (r + 0.5)) / ringCount;
      rings.push([x, (friezeLow + friezeHigh) / 2, zG, 0.135, 0.135, 0.135]);
    }
    // Menuiserie sombre derrière la grille : meneau + traverse à la naissance de l'arc.
    frames.push(span(o.cx - 0.04, o.cx + 0.04, o.sill, o.outline.top, -0.5, -0.44));
    frames.push(span(o.cx - o.width / 2, o.cx + o.width / 2, WINDOW_SPRING - 0.04, WINDOW_SPRING + 0.04, -0.5, -0.44));
  });
  addInstances(streetFacade, 'GrilleBars', unitBox, mat.steel, bars);
  addInstances(streetFacade, 'GrilleRails', unitBox, mat.steel, rails);
  const ringGeometry = track(new THREE.TorusGeometry(1, 0.2, 3, LOW_POLY_RADIAL_SEGMENTS));
  addInstances(streetFacade, 'GrilleRings', ringGeometry, mat.steel, rings, { cast: false });
  const spikeGeometry = track(new THREE.ConeGeometry(1, 1, 4));
  addInstances(streetFacade, 'GrilleSpikes', spikeGeometry, mat.steel, spikes, { cast: false });
  addInstances(streetFacade, 'WindowFrames', unitBox, mat.steel, frames, { cast: false });

  // Portail d'entrée en pierre (n° 29) : pilastres, entablement, corniche, ornement.
  const portal = openings.find((o) => o.portal);
  const portalGroup = new THREE.Group();
  portalGroup.name = 'EntrancePortal';
  streetFacade.add(portalGroup);
  {
    const cx = portal.cx;
    const pw = PORTAL_WIDTH;
    addInstances(portalGroup, 'PortalStone', unitBox, mat.stone, [
      span(cx - pw / 2 - 0.05, cx - pw / 2 + 0.42, 0, 3.15, -0.6, 0.12), // pilastre gauche
      span(cx + pw / 2 - 0.42, cx + pw / 2 + 0.05, 0, 3.15, -0.6, 0.12), // pilastre droit
      span(cx - pw / 2 - 0.12, cx + pw / 2 + 0.12, 3.15, 3.55, -0.6, 0.2), // entablement
      span(cx - pw / 2 - 0.25, cx + pw / 2 + 0.25, 3.55, 3.72, -0.6, 0.36), // corniche
      span(cx - pw / 2 + 0.6, cx + pw / 2 - 0.6, 3.15, 3.55, 0.2, 0.24), // table de l'entablement
      span(cx - 0.2, cx + 0.2, 3.72, 3.95, -0.1, 0.18), // socle de l'ornement
    ]);
    // Cannelure creuse des pilastres (filet sombre).
    addInstances(portalGroup, 'PortalGrooves', unitBox, mat.stoneRough, [
      span(cx - pw / 2 + 0.12, cx - pw / 2 + 0.24, 0.5, 2.9, 0.12, 0.13),
      span(cx + pw / 2 - 0.24, cx + pw / 2 - 0.12, 0.5, 2.9, 0.12, 0.13),
    ], { cast: false });
    const ornament = addMesh(portalGroup, 'PortalOrnament', new THREE.CylinderGeometry(0.12, 0.2, 0.36, 4), mat.stone);
    // Sous la clé de voûte de la baie du portail (pas d'interpénétration).
    ornament.position.set(cx, 4.13, 0.04);
    ornament.rotation.y = Math.PI / 4;
    const door = addMesh(portalGroup, 'Door', new THREE.BoxGeometry(pw - 0.84, 3.1, 0.1), mat.wood);
    door.position.set(cx, 1.55, -0.38);
    addInstances(portalGroup, 'DoorPanels', unitBox, mat.wood, [
      span(cx - 0.85, cx - 0.08, 0.3, 1.6, -0.33, -0.3),
      span(cx + 0.08, cx + 0.85, 0.3, 1.6, -0.33, -0.3),
      span(cx - 0.85, cx - 0.08, 1.8, 2.9, -0.33, -0.3),
      span(cx + 0.08, cx + 0.85, 1.8, 2.9, -0.33, -0.3),
    ], { cast: false });
    // Plaques bleues émaillées « 29 » et « 31 ».
    for (const [num, x] of [[29, cx - pw / 2 - 0.55], [31, cx + pw / 2 + 0.55]]) {
      const plaqueMat = std(`Plaque${num}`, '#ffffff', { map: track(createPlaqueTexture(num)), roughness: 0.3 });
      const plaque = addMesh(portalGroup, `Plaque${num}`, new THREE.PlaneGeometry(0.32, 0.24), plaqueMat, { cast: false });
      plaque.position.set(x, 2.7, 0.012);
    }
  }

  // Grilles d'aération carrées à croix : bas de façade et allège de la verrière.
  const vents = [];
  const ventCross = [];
  const addVent = (x, y, size) => {
    vents.push(span(x - size / 2, x + size / 2, y - size / 2, y + size / 2, -0.02, 0.012));
    ventCross.push([x, y, 0.016, size * 1.25, 0.025, 0.01, 0, 0, Math.PI / 4]);
    ventCross.push([x, y, 0.016, size * 1.25, 0.025, 0.01, 0, 0, -Math.PI / 4]);
  };
  openings.forEach((o) => {
    if (!o.portal) addVent(o.cx, 0.42, 0.24);
  });
  const lamps = [];
  for (let i = 0; i < BAY_COUNT; i++) {
    const cx = bayCenter(i);
    addVent(cx - 1.4, 6.05, 0.2);
    addVent(cx + 1.4, 6.05, 0.2);
    lamps.push([cx + 0.35, 5.92, -0.02, 0.11, 0.26, 0.11, Math.PI / 2.6, 0, 0]);
  }
  const ventMaterial = std('Vent', '#2c2f2e', { roughness: 0.9 });
  addInstances(streetFacade, 'Vents', unitBox, ventMaterial, vents, { cast: false });
  addInstances(streetFacade, 'VentCrosses', unitBox, mat.steel, ventCross, { cast: false });
  const lampGeometry = track(new THREE.CylinderGeometry(1, 1, 1, LOW_POLY_RADIAL_SEGMENTS));
  addInstances(streetFacade, 'Lamps', lampGeometry, mat.lamp, lamps);

  // Allège en brique sous la verrière + trumeaux d'extrémité.
  addBrickBox(streetFacade, 'HallSillWall', -HALF + END_PIER, HALF - END_PIER, GROUND_CORNICE_TOP, HALL_SILL - 0.15, -WALL_DEPTH, 0);
  addBrickBox(streetFacade, 'EndPierLeft', -HALF, -HALF + END_PIER, GROUND_CORNICE_TOP, HALL_TOP, -WALL_DEPTH, 0.02);
  addBrickBox(streetFacade, 'EndPierRight', HALF - END_PIER, HALF, GROUND_CORNICE_TOP, HALL_TOP, -WALL_DEPTH, 0.02);
  addInstances(streetFacade, 'EndPierStone', unitBox, mat.stone, [
    span(-HALF - 0.02, -HALF + 0.3, GROUND_CORNICE_TOP, HALL_TOP, -0.02, 0.05),
    span(HALF - 0.3, HALF + 0.02, GROUND_CORNICE_TOP, HALL_TOP, -0.02, 0.05),
  ]);

  // ==================================================================================
  // Verrière industrielle : ossature acier rivetée, 2 niveaux de vitrage
  // ==================================================================================
  const glassHall = new THREE.Group();
  glassHall.name = 'GlassHall';
  object.add(glassHall);

  const hallX0 = -HALF + END_PIER;
  const hallX1 = HALF - END_PIER;
  const hallWidth = hallX1 - hallX0;
  // Vitrage : 2 grands plans (le verre est opaque et réfléchissant, rien à voir derrière).
  const lowerGlass = addMesh(glassHall, 'LowerGlazing', new THREE.PlaneGeometry(hallWidth, HALL_BAND_BOTTOM - HALL_SILL), mat.glass, { cast: false });
  lowerGlass.position.set(0, (HALL_SILL + HALL_BAND_BOTTOM) / 2, -0.3);
  const upperGlass = addMesh(glassHall, 'UpperGlazing', new THREE.PlaneGeometry(hallWidth, HALL_TOP - HALL_BAND_TOP), mat.glass, { cast: false });
  upperGlass.position.set(0, (HALL_BAND_TOP + HALL_TOP) / 2, -0.3);
  const band = addMesh(glassHall, 'OpaqueBand', new THREE.PlaneGeometry(hallWidth, HALL_BAND_TOP - HALL_BAND_BOTTOM), mat.glassPanel, { cast: false });
  band.position.set(0, (HALL_BAND_BOTTOM + HALL_BAND_TOP) / 2, -0.27);

  const beams = [
    span(hallX0, hallX1, HALL_SILL - 0.2, HALL_SILL + 0.02, -0.4, -0.04),
    span(hallX0, hallX1, HALL_BAND_BOTTOM - 0.08, HALL_BAND_BOTTOM + 0.08, -0.32, -0.12),
    span(hallX0, hallX1, HALL_BAND_TOP - 0.08, HALL_BAND_TOP + 0.08, -0.32, -0.12),
    span(hallX0, hallX1, HALL_TOP - 0.2, HALL_TOP, -0.4, -0.04),
  ];
  const pillars = [];
  const pillarFlanges = [];
  const rivets = [];
  for (let j = 0; j <= BAY_COUNT; j++) {
    const x = pillarX(j);
    pillars.push(span(x - 0.25, x + 0.25, GROUND_CORNICE_TOP, HALL_TOP, -0.4, 0.06));
    // Platine en pied de poteau, posée sur la corniche.
    pillarFlanges.push(span(x - 0.34, x + 0.34, GROUND_CORNICE_TOP, GROUND_CORNICE_TOP + 0.55, -0.4, 0.1));
    // Rivets suggérés : 2 files sur la face avant du poteau.
    // Éclisses rivetées au droit du bandeau opaque (photo 2).
    pillarFlanges.push(span(x - 0.31, x + 0.31, HALL_BAND_BOTTOM - 0.35, HALL_BAND_TOP + 0.35, -0.4, 0.09));
    for (let y = GROUND_CORNICE_TOP + 0.7; y < HALL_TOP - 0.2; y += 0.3) {
      const z = y > HALL_BAND_BOTTOM - 0.35 && y < HALL_BAND_TOP + 0.35 ? 0.105 : 0.075;
      rivets.push([x - 0.17, y, z, 0.036, 0.036, 0.036]);
      rivets.push([x + 0.17, y, z, 0.036, 0.036, 0.036]);
    }
  }
  const mullions = [];
  const transoms = [];
  for (let i = 0; i < BAY_COUNT; i++) {
    const x0 = pillarX(i) + 0.25;
    const x1 = pillarX(i + 1) - 0.25;
    const cols = 4;
    for (let k = 1; k < cols; k++) {
      const x = x0 + ((x1 - x0) * k) / cols;
      mullions.push(span(x - 0.035, x + 0.035, HALL_SILL, HALL_TOP - 0.2, -0.3, -0.18));
    }
    // Petits bois intermédiaires (grille fine) dans le niveau bas.
    for (let k = 0; k < cols; k++) {
      const x = x0 + ((x1 - x0) * (k + 0.5)) / cols;
      mullions.push(span(x - 0.018, x + 0.018, HALL_SILL + 0.6, HALL_BAND_BOTTOM - 0.7, -0.29, -0.22));
    }
    for (const y of [HALL_SILL + 0.6, HALL_BAND_BOTTOM - 0.7, HALL_BAND_TOP + 1.55, HALL_TOP - 0.75]) {
      transoms.push(span(x0, x1, y - 0.03, y + 0.03, -0.3, -0.19));
    }
  }
  addInstances(glassHall, 'Beams', unitBox, mat.steel, beams);
  addInstances(glassHall, 'Pillars', unitBox, mat.steel, pillars);
  addInstances(glassHall, 'PillarFlanges', unitBox, mat.steel, pillarFlanges);
  const rivetGeometry = track(new THREE.OctahedronGeometry(1, 0));
  addInstances(glassHall, 'Rivets', rivetGeometry, mat.steel, rivets, { cast: false });
  addInstances(glassHall, 'Mullions', unitBox, mat.steel, mullions, { cast: false });
  addInstances(glassHall, 'Transoms', unitBox, mat.steel, transoms, { cast: false });

  // ==================================================================================
  // Corniche haute à denticules / modillons
  // ==================================================================================
  const cornice = new THREE.Group();
  cornice.name = 'Cornice';
  object.add(cornice);
  addInstances(cornice, 'CorniceBands', unitBox, mat.stone, [
    span(-HALF, HALF, HALL_TOP, HALL_TOP + 0.22, -0.6, 0.1), // bandeau de base
    span(-HALF, HALF, HALL_TOP + 0.22, HALL_TOP + 0.72, -0.6, -0.02), // fond de la frise
    span(-HALF - 0.08, HALF + 0.08, HALL_TOP + 0.72, HALL_TOP + 0.92, -0.6, 0.42), // larmier
    span(-HALF - 0.15, HALF + 0.15, HALL_TOP + 0.92, CORNICE_TOP - 0.04, -0.6, 0.6), // couronnement
  ]);
  const dentils = [];
  for (let x = -HALF + 0.2; x <= HALF - 0.15; x += 0.28) {
    dentils.push(span(x - 0.06, x + 0.06, HALL_TOP + 0.24, HALL_TOP + 0.72, -0.02, 0.32));
  }
  addInstances(cornice, 'Dentils', unitBox, mat.stone, dentils);
  addInstances(cornice, 'Gutter', unitBox, mat.zinc, [span(-HALF - 0.15, HALF + 0.15, CORNICE_TOP - 0.04, CORNICE_TOP + 0.08, 0.45, 0.62)]);

  // ==================================================================================
  // Toit en zinc à faible pente, nervuré (joints debout)
  // ==================================================================================
  const roof = new THREE.Group();
  roof.name = 'Roof';
  object.add(roof);
  {
    // Section dans le plan (s = -z, y), extrudée le long de X.
    const section = new THREE.Shape([
      new THREE.Vector2(-0.6, CORNICE_TOP),
      new THREE.Vector2(STREET_BUILDING_DEPTH + 0.2, CORNICE_TOP),
      new THREE.Vector2(-RIDGE_Z, RIDGE_HEIGHT),
    ]);
    const roofGeometry = new THREE.ExtrudeGeometry(section, { depth: FACADE_LENGTH, bevelEnabled: false });
    roofGeometry.rotateY(Math.PI / 2); // x local → -z monde, profondeur → +x monde
    roofGeometry.translate(-HALF, 0, 0);
    // Groupe 0 = faces d'extrémité (pignons en brique), groupe 1 = versants en zinc.
    addMesh(roof, 'ZincRoof', roofGeometry, [mat.brick, mat.zinc]);

    const seams = [];
    const front = { z0: 0.6, z1: RIDGE_Z };
    const back = { z0: -(STREET_BUILDING_DEPTH + 0.2), z1: RIDGE_Z };
    for (const { z0, z1 } of [front, back]) {
      const dz = Math.abs(z1 - z0);
      const dy = RIDGE_HEIGHT - CORNICE_TOP;
      const length = Math.hypot(dz, dy);
      const angle = Math.atan2(dy, dz); // pente du versant
      for (let x = -HALF + 0.4; x < HALF; x += 0.6) {
        seams.push([x, (CORNICE_TOP + RIDGE_HEIGHT) / 2 + 0.03, (z0 + z1) / 2, 0.05, 0.05, length, z0 > z1 ? angle : -angle, 0, 0]);
      }
    }
    addInstances(roof, 'StandingSeams', unitBox, mat.zinc, seams, { cast: false });
    addInstances(roof, 'RidgeCap', unitBox, mat.zinc, [span(-HALF, HALF, RIDGE_HEIGHT - 0.05, RIDGE_HEIGHT + 0.12, RIDGE_Z - 0.18, RIDGE_Z + 0.18)]);
  }

  // Volume du bâtiment sur rue derrière la façade (pignons et façade sur cour).
  const shell = new THREE.Group();
  shell.name = 'BuildingShell';
  object.add(shell);
  addBrickBox(shell, 'StreetBuildingBody', -HALF, HALF, 0, CORNICE_TOP, -STREET_BUILDING_DEPTH, -WALL_DEPTH);

  // ==================================================================================
  // Bannière « onepoint. » en drapeau
  // ==================================================================================
  if (withBanner) {
    const banner = new THREE.Group();
    banner.name = 'Banner';
    object.add(banner);
    const x = bayCenter(BAY_COUNT - 1) + 1.6;
    const y0 = 8.6;
    const y1 = 14.4;
    const bannerTexture = track(createBannerTexture());
    const bannerMaterial = std('Banner', '#ffffff', { map: bannerTexture, roughness: 0.75, side: THREE.FrontSide });
    for (const side of [1, -1]) {
      const plane = new THREE.PlaneGeometry(1.25, y1 - y0);
      plane.rotateY((side * Math.PI) / 2);
      const mesh = addMesh(banner, side > 0 ? 'BannerFaceEast' : 'BannerFaceWest', plane, bannerMaterial);
      mesh.position.set(x + side * 0.012, (y0 + y1) / 2, 0.95);
    }
    addInstances(banner, 'BannerArms', unitBox, mat.steel, [
      span(x - 0.03, x + 0.03, y1 - 0.02, y1 + 0.05, 0.0, 1.65),
      span(x - 0.03, x + 0.03, y0 - 0.05, y0 + 0.02, 0.0, 1.65),
      span(x - 0.08, x + 0.08, y1 - 0.15, y1 + 0.15, 0.04, 0.1),
      span(x - 0.08, x + 0.08, y0 - 0.15, y0 + 0.15, 0.04, 0.1),
    ]);
  }

  // ==================================================================================
  // Îlot : cour, bâtiment à angle arrondi, verrière turquoise, bâtiment en L, terrasses
  // ==================================================================================
  const nightMaterials = []; // matériaux à fenêtres allumables le soir

  function facadeMaterial(name, base, opts) {
    const { map, emissiveMap } = createFacadeTextures({ base, frame: '#b9a684', ...opts });
    track(map);
    track(emissiveMap);
    const material = std(name, '#ffffff', { map, emissiveMap, emissive: '#ffffff', emissiveIntensity: 0 });
    nightMaterials.push(material);
    return material;
  }

  /** Bloc fenêtré : boîte texturée (murs) + toit plat ; textures en coordonnées monde. */
  function addBlock(parent, name, x0, x1, z0, z1, height, wallMaterial, roofMaterial, y0 = 0) {
    const geometry = worldBoxGeometry(x1 - x0, height, z1 - z0, { vBase: y0, uOffset: x0 + z0 });
    const mesh = addMesh(parent, name, geometry, [wallMaterial, wallMaterial, roofMaterial, roofMaterial, wallMaterial, wallMaterial]);
    mesh.position.set((x0 + x1) / 2, y0 + height / 2, (z0 + z1) / 2);
    return mesh;
  }

  const terraces = new THREE.Group();
  terraces.name = 'RoofTerraces';
  const tables = [];
  const parasols = [];
  const poles = [];
  const planters = [];
  const plants = [];
  const decks = [];
  const greenRoofs = [];
  const solar = [];

  function scatterTerrace(x0, x1, z0, z1, y, { count, seed, parasolRatio = 0.5 }) {
    const r = mulberry32(seed);
    decks.push(span(x0, x1, y, y + 0.06, z0, z1));
    for (let k = 0; k < count; k++) {
      const x = x0 + 1 + r() * (x1 - x0 - 2);
      const z = z0 + 1 + r() * (z1 - z0 - 2);
      tables.push([x, y + 0.75, z, 0.45, 0.05, 0.45]);
      poles.push([x, y + 0.42, z, 0.04, 0.75, 0.04]);
      if (r() < parasolRatio) {
        parasols.push([x, y + 2.35, z, 1.2, 0.45, 1.2]);
        poles.push([x, y + 1.6, z, 0.03, 1.5, 0.03]);
      }
    }
    // Bacs de plantes le long du bord côté cour.
    for (let x = x0 + 0.8; x < x1 - 0.6; x += 2.2) {
      planters.push(span(x - 0.5, x + 0.5, y, y + 0.55, z1 - 0.9, z1 - 0.3));
      plants.push([x, y + 0.75, z1 - 0.6, 0.55, 0.4, 0.4, r(), r(), 0]);
    }
  }

  if (withBlock) {
    const block = new THREE.Group();
    block.name = 'Block';
    object.add(block);

    const roofConcrete = std('RoofConcrete', PALETTE.roofConcrete, { roughness: 1 });
    const vegetation = std('Vegetation', PALETTE.vegetation, { roughness: 1 });

    // Cour profonde et sombre derrière le bâtiment sur rue.
    const courtyard = new THREE.Group();
    courtyard.name = 'Courtyard';
    block.add(courtyard);
    const courtGround = addMesh(courtyard, 'CourtyardGround', new THREE.PlaneGeometry(FACADE_LENGTH, 22), std('CourtyardGround', PALETTE.courtyard, { roughness: 1 }), { cast: false });
    courtGround.rotation.x = -Math.PI / 2;
    courtGround.position.set(0, 0.02, -STREET_BUILDING_DEPTH - 11);
    const trunks = [];
    const crowns = [];
    for (const [x, z, s] of [[-4, -31, 1.2], [3, -33, 1], [7, -29, 0.9], [-6.5, -27.5, 0.8]]) {
      trunks.push([x, 1.5 * s, z, 0.18 * s, 3 * s, 0.18 * s]);
      crowns.push([x, 3.6 * s, z, 1.9 * s, 1.6 * s, 1.9 * s]);
    }
    addInstances(courtyard, 'TreeTrunks', track(new THREE.CylinderGeometry(1, 1, 1, LOW_POLY_THIN_SEGMENTS)), std('Trunk', PALETTE.trunk), trunks);
    addInstances(courtyard, 'TreeCrowns', track(new THREE.IcosahedronGeometry(1, 0)), vegetation, crowns);

    // Aile basse côté gauche (toit plat, verrière zénithale).
    const wing = new THREE.Group();
    wing.name = 'CourtyardWing';
    block.add(wing);
    const wingFacade = facadeMaterial('CourtyardWingFacade', PALETTE.render, { tileW: 7.2, tileH: 6.2, seed: 5 });
    addBlock(wing, 'CourtyardWingBody', -HALF, -8, -30, -STREET_BUILDING_DEPTH, 12, wingFacade, std('GravelRoof', '#9a8a6c', { roughness: 1 }));
    addInstances(wing, 'Skylight', unitBox, mat.windowDark, [span(-16, -11, 12, 12.35, -26, -18.5)]);
    const skyRibs = [];
    for (let x = -15.4; x < -11; x += 0.9) skyRibs.push(span(x - 0.04, x + 0.04, 12.35, 12.42, -26, -18.5));
    addInstances(wing, 'SkylightRibs', unitBox, mat.steel, skyRibs, { cast: false });

    // Bâtiment beige à angle arrondi, terrasse sur le toit.
    const rounded = new THREE.Group();
    rounded.name = 'RoundedCornerBuilding';
    block.add(rounded);
    const roundedHeight = 19;
    const roundedFacade = facadeMaterial('RoundedFacade', PALETTE.render, { tileW: 7.2, tileH: 6.4, seed: 7, winW: 0.5 });
    const roundedGeometry = new THREE.ExtrudeGeometry(roundedFootprintShape(-8, 4, -26, -STREET_BUILDING_DEPTH, 5.5), {
      depth: roundedHeight,
      bevelEnabled: false,
      curveSegments: LOW_POLY_CORNER_SEGMENTS,
    });
    flipSideWallV(roundedGeometry);
    roundedGeometry.rotateX(-Math.PI / 2);
    addMesh(rounded, 'RoundedBody', roundedGeometry, [roofConcrete, roundedFacade]);
    const parapetShape = roundedFootprintShape(-8.1, 4.1, -26.1, -STREET_BUILDING_DEPTH, 5.6);
    parapetShape.holes.push(roundedFootprintShape(-7.8, 3.8, -25.8, -STREET_BUILDING_DEPTH - 0.3, 5.3));
    const parapetGeometry = new THREE.ExtrudeGeometry(parapetShape, {
      depth: 0.6,
      bevelEnabled: false,
      curveSegments: LOW_POLY_CORNER_SEGMENTS,
    });
    parapetGeometry.rotateX(-Math.PI / 2);
    parapetGeometry.translate(0, roundedHeight - 0.3, 0);
    addMesh(rounded, 'RoundedParapet', parapetGeometry, mat.stone);
    scatterTerrace(-7.4, 2.2, -24.5, -15, roundedHeight, { count: 6, seed: 11 });

    // Petite verrière turquoise entre l'angle arrondi et le L.
    const canopy = new THREE.Group();
    canopy.name = 'GlassCanopy';
    block.add(canopy);
    const turquoise = std('TurquoiseGlass', PALETTE.turquoise, { roughness: 0.15, metalness: 0.5 });
    addBlock(canopy, 'CanopyVolume', 4.2, 10, -23, -STREET_BUILDING_DEPTH, 9, turquoise, turquoise);
    const canopyRibs = [];
    for (let x = 4.2; x <= 10.01; x += 0.97) canopyRibs.push(span(x - 0.05, x + 0.05, 0, 9.05, -23.05, -22.95));
    for (let y = 1.5; y < 9; y += 1.5) canopyRibs.push(span(4.2, 10, y - 0.04, y + 0.04, -23.06, -22.94));
    addInstances(canopy, 'CanopyFrame', unitBox, mat.steel, canopyRibs, { cast: false });

    // Grand bâtiment en L (fond de parcelle + aile droite), toiture-terrasse.
    const lBuilding = new THREE.Group();
    lBuilding.name = 'LBuilding';
    block.add(lBuilding);
    const lHeight = 22;
    const lFacade = facadeMaterial('LBuildingFacade', PALETTE.lRender, { tileW: 7.2, tileH: 6.2, seed: 13, winW: 0.55 });
    addBlock(lBuilding, 'LBuildingBack', -HALF, HALF, -50, -36, lHeight, lFacade, roofConcrete);
    addBlock(lBuilding, 'LBuildingWing', 10, HALF, -36, -STREET_BUILDING_DEPTH, lHeight, lFacade, roofConcrete);
    addInstances(lBuilding, 'LParapets', unitBox, mat.stone, [
      span(-HALF, HALF, lHeight, lHeight + 0.5, -36.2, -35.9),
      span(9.8, 10.1, lHeight, lHeight + 0.5, -36, -STREET_BUILDING_DEPTH - 0.3),
      span(-HALF, HALF, lHeight, lHeight + 0.5, -50, -49.7),
    ]);
    // Panneaux solaires inclinés, toiture végétalisée, terrasse meublée.
    for (let x = -3; x < 9; x += 1.4) {
      for (let z = -48.5; z < -44; z += 2.2) solar.push([x, lHeight + 0.5, z, 1.2, 0.06, 1.8, -0.3, 0, 0]);
    }
    greenRoofs.push(span(-HALF + 0.4, -5, lHeight, lHeight + 0.18, -49.5, -36.5));
    greenRoofs.push(span(10.5, HALF - 0.4, lHeight, lHeight + 0.18, -35.5, -22));
    addInstances(lBuilding, 'RoofBox', unitBox, roofConcrete, [span(-2, 6, lHeight, lHeight + 2.4, -43.5, -40)]); // édicule technique
    scatterTerrace(10.5, HALF - 0.5, -49.5, -36.5, lHeight, { count: 7, seed: 17, parasolRatio: 0.3 });
    scatterTerrace(10.5, HALF - 0.5, -21.5, -15, lHeight, { count: 3, seed: 19, parasolRatio: 0.7 });

    // Terrasses : tout le mobilier en InstancedMesh partagés.
    block.add(terraces);
    const white = std('TerraceWhite', PALETTE.white, { roughness: 0.6 });
    addInstances(terraces, 'Decks', unitBox, std('Deck', PALETTE.deck, { roughness: 1 }), decks, { cast: false });
    addInstances(terraces, 'GreenRoofs', unitBox, vegetation, greenRoofs, { cast: false });
    addInstances(terraces, 'Tables', track(new THREE.CylinderGeometry(1, 1, 1, LOW_POLY_RADIAL_SEGMENTS)), white, tables);
    addInstances(terraces, 'Poles', track(new THREE.CylinderGeometry(1, 1, 1, 4)), mat.steel, poles, { cast: false });
    addInstances(terraces, 'Parasols', track(new THREE.ConeGeometry(1, 1, LOW_POLY_RADIAL_SEGMENTS)), white, parasols);
    addInstances(terraces, 'Planters', unitBox, std('Planter', '#6b6f70', { roughness: 0.9 }), planters);
    addInstances(terraces, 'Plants', track(new THREE.IcosahedronGeometry(1, 0)), vegetation, plants);
    addInstances(terraces, 'SolarPanels', unitBox, std('Solar', PALETTE.solar, { roughness: 0.25, metalness: 0.6 }), solar);
  }

  // ==================================================================================
  // Voisins : immeubles haussmanniens (pierre beige, combles en zinc, lucarnes)
  // ==================================================================================
  if (withNeighbors) {
    const neighbors = new THREE.Group();
    neighbors.name = 'Neighbors';
    object.add(neighbors);
    const hausFacade = facadeMaterial('HaussmannFacade', PALETTE.neighborStone, {
      tileW: 6.4, tileH: 6, seed: 23, cols: 2, rows: 2, winW: 0.42, winTop: 0.12, winBottom: 0.8, balcony: true,
    });
    const backFacade = facadeMaterial('BackBlockFacade', '#d9ccb4', { tileW: 7.2, tileH: 6, seed: 29 });
    const neighborRoof = std('NeighborRoof', '#7a756f', { roughness: 1 });
    const redRoof = std('RedRoof', PALETTE.redRoof, { roughness: 0.9 });
    const neighborBase = std('NeighborBase', PALETTE.neighborBase, { roughness: 0.95 });

    const NEIGHBOR_WIDTH = 22;
    const NEIGHBOR_DEPTH = 16;
    const CORNICE = 18.5;
    const MANSARD = 22.3;
    const lucarnes = [];
    const chimneys = [];
    // Seul l'immeuble de gauche est modélisé : celui de droite a été retiré à la
    // demande (le pignon droit du bâtiment sur rue reste donc visible).
    for (const [name, x0, x1] of [['HaussmannLeft', -HALF - NEIGHBOR_WIDTH, -HALF]]) {
      addBlock(neighbors, `${name}Body`, x0, x1, -NEIGHBOR_DEPTH, 0, CORNICE - 4.2, hausFacade, neighborRoof, 4.2);
      addBrickBox(neighbors, `${name}Base`, x0, x1, 0, 4.2, -NEIGHBOR_DEPTH, 0.08, neighborBase);
      addInstances(neighbors, `${name}Cornice`, unitBox, mat.stone, [
        span(x0, x1, 4.2, 4.45, -0.3, 0.25),
        span(x0, x1, 10.1, 10.25, -0.3, 0.55), // balcon filant du 2e
        span(x0, x1, CORNICE - 0.4, CORNICE, -0.3, 0.45),
      ]);
      addInstances(neighbors, `${name}Railings`, unitBox, mat.steel, [
        span(x0, x1, 10.25, 11.15, 0.5, 0.55),
        span(x0, x1, CORNICE, CORNICE + 0.85, 0.4, 0.45),
      ], { cast: false });
      // Comble brisé en zinc (section trapézoïdale extrudée le long de X).
      const section = new THREE.Shape([
        new THREE.Vector2(0, CORNICE),
        new THREE.Vector2(NEIGHBOR_DEPTH, CORNICE),
        new THREE.Vector2(NEIGHBOR_DEPTH - 3, MANSARD),
        new THREE.Vector2(2.2, MANSARD),
      ]);
      const mansard = new THREE.ExtrudeGeometry(section, { depth: x1 - x0, bevelEnabled: false });
      mansard.rotateY(Math.PI / 2);
      mansard.translate(x0, 0, 0);
      addMesh(neighbors, `${name}Mansard`, mansard, mat.zinc);
      for (let x = x0 + 1.6; x < x1 - 1; x += 3.2) {
        lucarnes.push([x, CORNICE + 1.3, -0.6, 1.1, 1.8, 1.4]);
      }
      for (let x = x0 + 3; x < x1; x += 7) chimneys.push(span(x - 0.6, x + 0.6, MANSARD - 0.2, MANSARD + 1.6, -9, -7.5));
    }
    addInstances(neighbors, 'Lucarnes', unitBox, mat.stone, lucarnes);
    addInstances(neighbors, 'LucarneGlass', unitBox, mat.windowDark, lucarnes.map(([x, y, z]) => [x, y - 0.1, z + 0.71, 0.6, 1.1, 0.02]), { cast: false });
    addInstances(neighbors, 'Chimneys', unitBox, std('Chimney', '#c79c78', { roughness: 0.9 }), chimneys);

    // Fond d'îlot : volumes simples (dont le toit rouge vu du ciel).
    addBlock(neighbors, 'BackBlockLeft', -HALF - NEIGHBOR_WIDTH, -HALF, -56, -NEIGHBOR_DEPTH, 17, backFacade, neighborRoof);
    addBlock(neighbors, 'BackBlockRight', HALF, HALF + NEIGHBOR_WIDTH, -40, -NEIGHBOR_DEPTH, 19.5, backFacade, redRoof);
    addBlock(neighbors, 'BackBlockRightRear', HALF, HALF + NEIGHBOR_WIDTH, -56, -40, 21, backFacade, neighborRoof);
    addBlock(neighbors, 'BackBlockRear', -HALF, HALF, -56, -50, 20, backFacade, neighborRoof);
  }

  // --- Jour / soir ------------------------------------------------------------------
  let timeOfDay = 0;
  /**
   * @param {number} t  0 = plein jour, 1 = soir (verrière et fenêtres éclairées).
   */
  function setTimeOfDay(t) {
    timeOfDay = Math.min(1, Math.max(0, t));
    const glow = timeOfDay * timeOfDay;
    mat.glass.emissiveIntensity = 0.28 * glow;
    mat.windowDark.emissiveIntensity = 0.7 * glow;
    mat.lamp.emissiveIntensity = 4 * glow;
    for (const material of nightMaterials) material.emissiveIntensity = 0.9 * glow;
  }

  function getTriangleCount() {
    let total = 0;
    object.traverse((node) => {
      if (!node.isMesh || !node.visible) return;
      const g = node.geometry;
      const tris = (g.index ? g.index.count : g.attributes.position.count) / 3;
      total += tris * (node.isInstancedMesh ? node.count : 1);
    });
    return Math.round(total);
  }

  function dispose() {
    object.removeFromParent();
    object.traverse((node) => {
      if (node.isInstancedMesh) node.dispose();
    });
    for (const resource of disposables) resource.dispose();
    disposables.clear();
  }

  return {
    object,
    setTimeOfDay,
    get timeOfDay() {
      return timeOfDay;
    },
    getTriangleCount,
    dispose,
    /** Repères utiles (m) pour cadrer la caméra. */
    dimensions: {
      facadeLength: FACADE_LENGTH,
      facadeHeight: CORNICE_TOP,
      ridgeHeight: RIDGE_HEIGHT,
      streetBuildingDepth: STREET_BUILDING_DEPTH,
      blockCenter: new THREE.Vector3(0, 0, withBlock ? -25 : -STREET_BUILDING_DEPTH / 2),
    },
  };
}

export default createOnepointBuilding;
