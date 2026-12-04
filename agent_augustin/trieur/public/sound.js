// Petits sons synthétisés en direct (Web Audio) : aucun fichier audio à charger, aucune dépendance.
// Le navigateur n'autorise le son qu'après une interaction : le contexte est créé au premier clic ou touche.
let ctx = null, master = null;
let muted = localStorage.getItem('trieur-muted') === '1';

function ensure() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    // Compresseur en sortie : évite qu'un empilement de sons (vortex + battements) ne sature.
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, ensure, { once: true });

const ready = () => ctx && ctx.state === 'running' && !muted;

// Note simple avec enveloppe : attaque courte, déclin exponentiel.
function tone(freq, { type = 'sine', dur = 0.15, vol = 0.2, at = 0, glide = 0 } = {}) {
  if (!ready()) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

// Bruit filtré (souffle) : montée ou descente de fréquence de coupure.
function noise({ dur = 0.6, vol = 0.15, from = 400, to = 4000, q = 1, at = 0 } = {}) {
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
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t); src.stop(t + dur);
}

export const sound = {
  get muted() { return muted; },
  toggle() {
    muted = !muted;
    localStorage.setItem('trieur-muted', muted ? '1' : '0');
    ensure();
    master.gain.setTargetAtTime(muted ? 0 : 0.6, ctx.currentTime, 0.05);
    return muted;
  },
  // Survol d'un onglet : petit « tic » de papier.
  tick() { tone(1800, { type: 'triangle', dur: 0.04, vol: 0.05, glide: 0.6 }); },
  // Lancement : souffle qui monte + note grave.
  start() {
    noise({ dur: 1.2, vol: 0.12, from: 200, to: 3000, q: 0.8 });
    tone(110, { type: 'sine', dur: 1.2, vol: 0.18, glide: 2 });
  },
  // Un fichier vérifié : bip discret, hauteur selon la progression.
  blip(p) { tone(600 + p * 900, { type: 'sine', dur: 0.08, vol: 0.06 }); },
  // Battement de cœur : coup sourd (1er) puis plus léger (2e).
  thump(second) { tone(second ? 52 : 60, { type: 'sine', dur: 0.22, vol: second ? 0.35 : 0.55, glide: 0.5 }); },
  // Trou noir : grondement qui descend.
  hole() {
    tone(80, { type: 'sawtooth', dur: 1.6, vol: 0.08, glide: 0.35 });
    noise({ dur: 1.6, vol: 0.1, from: 1200, to: 80, q: 2 });
  },
  // Effondrement : boum + souffle.
  boom() {
    tone(70, { type: 'sine', dur: 0.9, vol: 0.7, glide: 0.3 });
    noise({ dur: 0.7, vol: 0.2, from: 3000, to: 120, q: 0.6 });
  },
  // Résultat : arpège majeur lumineux pour A/B, plus neutre pour C, mineur grave pour D/E.
  reveal(grade) {
    const chords = { A: [523, 659, 784, 1047], B: [494, 622, 740, 988], C: [440, 554, 659], D: [392, 466, 587], E: [262, 311, 392] };
    (chords[grade] ?? chords.C).forEach((f, i) => tone(f, { type: 'triangle', dur: 0.6, vol: 0.12, at: i * 0.09 }));
  },
  // Échec : deux notes qui descendent.
  fail() { tone(330, { type: 'square', dur: 0.25, vol: 0.06 }); tone(220, { type: 'square', dur: 0.4, vol: 0.06, at: 0.2 }); },
};
