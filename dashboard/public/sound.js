// Sons synthétisés en direct (Web Audio) : aucun fichier audio, aucune dépendance.
// Direction « cinéma spatial » : nappe grave qui accompagne l'audit, cloches douces en gamme pentatonique,
// aspiration du trou noir puis impact grave + scintillement réverbéré pour le résultat.
// Tout passe par une réverbération (réponse impulsionnelle générée) pour un rendu ample et feutré.
let ctx = null, master = null, dry = null, wet = null;
let muted = localStorage.getItem('trieur-muted') === '1';
const VOLUME = 0.7;

// Réponse impulsionnelle : bruit stéréo à décroissance exponentielle (grande salle, ~3 s).
function impulse(seconds = 3.2, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay;
  }
  return buf;
}

function ensure() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : VOLUME;
    // Compresseur doux en sortie : l'impact final et la nappe ne saturent pas.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    dry = ctx.createGain(); dry.gain.value = 0.8; dry.connect(master);
    const verb = ctx.createConvolver(); verb.buffer = impulse();
    wet = ctx.createGain(); wet.gain.value = 0.45;
    wet.connect(verb).connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, ensure, { once: true });

const ready = () => ctx && ctx.state === 'running' && !muted;
// Envoie un nœud vers le son direct et la réverbération (dose de réverbération réglable).
function out(node, send = 0.5) {
  const s = ctx.createGain(); s.gain.value = send;
  node.connect(dry); node.connect(s).connect(wet);
}

// Note avec enveloppe douce (attaque, déclin exponentiel), optionnellement filtrée.
function note(freq, { type = 'sine', dur = 1, vol = 0.1, at = 0, attack = 0.01, glide = 0, send = 0.5, cutoff = 0 } = {}) {
  if (!ready()) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o.connect(g);
  if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; node = g.connect(f); }
  out(node, send);
  o.start(t); o.stop(t + dur + 0.05);
}

// Cloche : fondamentale + partiels inharmoniques qui s'éteignent plus vite (timbre de verre / métal).
function bell(freq, { vol = 0.06, at = 0, dur = 2.4 } = {}) {
  note(freq, { vol, at, dur, send: 0.8 });
  note(freq * 2.76, { vol: vol * 0.35, at, dur: dur * 0.5, send: 0.8 });
  note(freq * 5.4, { vol: vol * 0.15, at, dur: dur * 0.25, send: 0.9 });
}

// Souffle filtré : la coupure glisse de `from` à `to` (aspiration, vent).
function air({ dur = 1, vol = 0.08, from = 300, to = 3000, q = 0.7, at = 0, attack = 0.3, send = 0.6 } = {}) {
  if (!ready()) return;
  const t = ctx.currentTime + at;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  out(src.connect(f).connect(g), send);
  src.start(t); src.stop(t + dur);
}

// ---- Nappe continue pendant l'audit : 3 dents de scie désaccordées en ré grave, filtre qui s'ouvre avec la progression.
let drone = null;
function droneStart() {
  if (!ready() || drone) return;
  const t = ctx.currentTime;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 2.5);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; f.Q.value = 4;
  const oscs = [73.4, 73.4 * 1.004, 110].map((hz, i) => {
    const o = ctx.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.value = hz;
    o.connect(f); o.start(t); return o;
  });
  // Lent battement de filtre : la nappe respire.
  const lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
  lfo.frequency.value = 0.15; lfoGain.gain.value = 60; lfo.connect(lfoGain).connect(f.frequency); lfo.start(t);
  out(f.connect(g), 0.7);
  drone = { g, f, oscs, lfo };
}
function droneStop(release = 1.5) {
  if (!drone) return;
  const { g, oscs, lfo } = drone, t = ctx.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, release / 4);
  [...oscs, lfo].forEach((o) => o.stop(t + release + 0.2));
  drone = null;
}

// Gamme pentatonique de ré (ré, mi, fa#, la, si) sur deux octaves : les cloches restent toujours consonantes.
const PENTA = [587.3, 659.3, 740, 880, 987.8, 1174.7, 1318.5, 1480, 1760];

export const sound = {
  get muted() { return muted; },
  toggle() {
    muted = !muted;
    localStorage.setItem('trieur-muted', muted ? '1' : '0');
    ensure();
    master.gain.setTargetAtTime(muted ? 0 : VOLUME, ctx.currentTime, 0.05);
    if (muted) droneStop(0.3);
    return muted;
  },
  // Survol d'un onglet : tintement de verre très court et discret.
  tick() { note(2350, { vol: 0.025, dur: 0.18, send: 0.6 }); },
  // Lancement : montée d'air + accord grave qui s'installe, puis la nappe prend le relais.
  start() {
    air({ dur: 2.2, vol: 0.06, from: 120, to: 1800, attack: 0.7 });
    [146.8, 220, 293.7].forEach((hz, i) => note(hz, { type: 'triangle', vol: 0.05, dur: 3, attack: 1.2, at: i * 0.08, send: 0.8 }));
    droneStart();
  },
  // Progression : la nappe s'ouvre (filtre) et monte légèrement.
  progress(p) {
    if (!drone) return;
    const t = ctx.currentTime;
    drone.f.frequency.setTargetAtTime(220 + p * 900, t, 0.8);
    drone.oscs.forEach((o, i) => o.detune.setTargetAtTime(p * 200 + (i === 1 ? 7 : 0), t, 1));
  },
  // Un fichier vérifié : une cloche douce, plus aiguë à mesure que l'audit avance.
  blip(p) {
    const i = Math.min(PENTA.length - 1, Math.floor(p * PENTA.length * 0.9 + Math.random() * 2));
    bell(PENTA[i], { vol: 0.035, dur: 1.8 });
  },
  // Trou noir : la nappe plonge d'une octave pendant qu'un souffle est aspiré (montée de volume, coupure qui descend).
  hole() {
    if (drone) {
      const t = ctx.currentTime;
      drone.oscs.forEach((o) => o.detune.setTargetAtTime(-1200, t, 0.6));
      drone.f.frequency.setTargetAtTime(120, t, 0.5);
      drone.g.gain.setTargetAtTime(0.11, t, 0.5);
    }
    air({ dur: 1.5, vol: 0.12, from: 4000, to: 90, attack: 0.95, send: 0.5 });
    note(55, { type: 'sine', vol: 0.15, dur: 1.6, attack: 1.2, glide: 0.6, send: 0.2 });
  },
  // Effondrement → résultat : une vraie détonation, ample et feutrée plutôt que brutale.
  // 1) inspiration : la nappe se coupe net (silence d'un quart de seconde, qui fait ressentir l'impact) ;
  // 2) impact : souffle large stéréo dont le filtre se referme de 7 kHz à 150 Hz, avec longue réverbération ;
  // 3) sub qui plonge de 55 à 26 Hz ; 4) craquements graves ; 5) traîne : scintillement de cloches et air qui s'éloigne.
  boom() {
    droneStop(0.05);
    if (!ready()) return;
    const t0 = ctx.currentTime + 0.22;
    // Souffle stéréo : deux bruits filtrés panoramiqués à gauche et à droite.
    for (const pan of [-0.7, 0.7]) {
      const len = Math.ceil(ctx.sampleRate * 3.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(7000, t0); f.frequency.exponentialRampToValueAtTime(150, t0 + 2.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.1);
      const p = ctx.createStereoPanner(); p.pan.value = pan;
      out(src.connect(f).connect(g).connect(p), 0.9);
      src.start(t0); src.stop(t0 + 3.2);
    }
    // Sub : coup de grosse caisse cinéma qui plonge.
    note(55, { vol: 0.7, dur: 2.8, glide: 0.47, send: 0.25, cutoff: 160, at: 0.22, attack: 0.008 });
    note(110, { type: 'triangle', vol: 0.14, dur: 0.9, glide: 0.4, send: 0.5, at: 0.22, attack: 0.005 });
    // Craquements : rafales courtes de bruit grave dans la première seconde.
    for (let i = 0; i < 5; i++) air({ dur: 0.25, vol: 0.06, from: 400, to: 90, q: 1.5, attack: 0.05, at: 0.3 + i * 0.14 + Math.random() * 0.05, send: 0.7 });
    // Traîne : scintillement aigu et cloches graves qui résonnent dans la réverbération.
    air({ dur: 3.5, vol: 0.035, from: 9000, to: 3000, q: 2, attack: 0.3, at: 0.4, send: 1 });
    [587.3, 880, 1174.7, 1760].forEach((hz, i) => bell(hz, { vol: 0.022, at: 0.45 + i * 0.09, dur: 3.2 }));
  },
  // Résultat : accord tenu + arpège de cloches ; lumineux (ré majeur 9) pour A/B, suspendu pour C, mineur grave pour D/E.
  reveal(grade) {
    const chords = {
      A: [293.7, 370, 440, 659.3], B: [293.7, 370, 440, 554.4], C: [293.7, 392, 440, 587.3],
      D: [261.6, 311.1, 392, 466.2], E: [196, 233.1, 293.7, 349.2],
    };
    const ch = chords[grade] ?? chords.C;
    ch.forEach((hz) => note(hz, { type: 'triangle', vol: 0.045, dur: 4, attack: 0.6, send: 0.85, cutoff: 2200 }));
    ch.forEach((hz, i) => bell(hz * 2, { vol: 0.04, at: 0.15 + i * 0.12, dur: 2.6 }));
  },
  // Échec : la nappe retombe, deux notes graves mineures, sans dureté.
  fail() {
    droneStop(1.2);
    note(146.8, { type: 'triangle', vol: 0.07, dur: 1.6, attack: 0.1, send: 0.7 });
    note(174.6, { type: 'triangle', vol: 0.06, dur: 1.8, attack: 0.1, at: 0.25, send: 0.7 });
  },
  stop() { droneStop(); },
};
