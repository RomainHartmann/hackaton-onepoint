// Post-traitement de la scène pendant l'audit, avec la bibliothèque `postprocessing` (pmndrs) :
// bloom HDR, aberration chromatique, grain, vignette, ondes de choc et glitch final.
// Hors audit la page reste en rendu direct (fond transparent sur le papier CSS) : le tone mapping
// du composer décalerait la couleur du papier, et c'est inutile quand rien ne brille.
import * as THREE from 'three';
import {
  EffectComposer, RenderPass, EffectPass, BloomEffect, ChromaticAberrationEffect, NoiseEffect,
  VignetteEffect, ToneMappingEffect, ToneMappingMode, ShockWaveEffect, GlitchEffect, GlitchMode, BlendFunction,
} from 'postprocessing';

const NIGHT = new THREE.Color('#0c0e13');

export function createPost(renderer, scene, camera) {
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
  composer.addPass(new RenderPass(scene, camera));

  const shock = new ShockWaveEffect(camera, new THREE.Vector3(), { speed: 0.9, maxRadius: 0.35, waveSize: 0.05, amplitude: 0.008 });
  const glitch = new GlitchEffect({ delay: new THREE.Vector2(0, 0), duration: new THREE.Vector2(0.1, 0.25), strength: new THREE.Vector2(0.2, 0.5) });
  glitch.mode = GlitchMode.DISABLED;
  // Seuil haut : seuls les éléments volontairement HDR (scanner, particules, anneaux) brillent.
  const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.15, intensity: 1.2, radius: 0.6 });
  const chroma = new ChromaticAberrationEffect({ offset: new THREE.Vector2(0.0012, 0.0008), radialModulation: true, modulationOffset: 0.25 });
  const noise = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: true });
  noise.blendMode.opacity.value = 0.18;
  const vignette = new VignetteEffect({ offset: 0.3, darkness: 0.75 });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });

  // Effets qui déforment les UV (onde de choc, glitch) : chacun dans sa passe, ils ne se combinent pas.
  composer.addPass(new EffectPass(camera, shock));
  composer.addPass(new EffectPass(camera, bloom, chroma, vignette, noise, tone));
  composer.addPass(new EffectPass(camera, glitch));

  let on = false, glitchUntil = 0;
  const savedBackground = scene.background;

  return {
    get on() { return on; },
    enable(center) {
      on = true;
      shock.position.copy(center);
      scene.background = NIGHT;
      renderer.toneMapping = THREE.NoToneMapping;   // le ToneMappingEffect s'en charge
      composer.setSize(renderer.domElement.width / renderer.getPixelRatio(), renderer.domElement.height / renderer.getPixelRatio(), false);
    },
    disable() {
      on = false;
      scene.background = savedBackground;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      glitch.mode = GlitchMode.DISABLED;
    },
    shock() { shock.explode(); },
    glitch(now, seconds) { glitch.mode = GlitchMode.CONSTANT_WILD; glitchUntil = now + seconds; },
    // k : intensité 0..1 (montée en puissance avec la progression de l'audit).
    render(now, dt, k, beat = 0, flash = 0) {
      if (glitch.mode !== GlitchMode.DISABLED && now > glitchUntil) glitch.mode = GlitchMode.DISABLED;
      bloom.intensity = 0.8 + k * 1.2 + beat * 1.4 + flash * 6;
      chroma.offset.set(0.0004 + k * 0.0012 + beat * 0.002, 0.0003 + k * 0.0008 + beat * 0.0012);
      vignette.darkness = 0.75 + beat * 0.2;
      composer.render(dt);
    },
    setSize(w, h) { composer.setSize(w, h, false); },
  };
}
