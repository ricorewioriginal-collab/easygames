// Bild-Motor: Renderer, Himmel mit passender Umgebungsspiegelung, Nachbearbeitung (AO, Leuchten, Farbstimmung, SMAA), Qualitätsstufen mit Automatik.
import * as T from 'three'; import { EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, SMAAEffect, SMAAPreset, HueSaturationEffect, BrightnessContrastEffect } from 'postprocessing'; import { N8AOPostPass } from 'n8ao'; import { SHARED } from './models.js';
export const Q = ['Sparsam', 'Mittel', 'Hoch', 'Ultra'];
const TIER = [{ dpr: 1, sm: 1024, post: 0 }, { dpr: 1.25, sm: 1024, post: 1 }, { dpr: 1.5, sm: 2048, post: 2 }, { dpr: 2, sm: 4096, post: 3 }];
export const E = { T, tier: 1, scale: 1, auto: true };
export function initEngine(canvas, tier) {
  const r = E.r = new T.WebGLRenderer({ canvas, antialias: tier === 0, powerPreference: 'high-performance', stencil: false }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.info.autoReset = false;
  E.scene = new T.Scene(); E.cam = new T.PerspectiveCamera(50, 1, .1, 900); E.hemi = new T.HemisphereLight('#fff', '#444', .3); E.sun = new T.DirectionalLight('#fff', 3); E.sun.castShadow = true; Object.assign(E.sun.shadow, { bias: -.0004, normalBias: .035, radius: 3 }); E.fill = new T.DirectionalLight('#fff', .6); E.scene.add(E.hemi, E.sun, E.sun.target, E.fill, E.fill.target); E.pm = new T.PMREMGenerator(r);
  E.sky = new T.Mesh(new T.SphereGeometry(1, 48, 32), skyMat()); E.sky.frustumCulled = false; E.sky.renderOrder = -10; E.scene.add(E.sky); E.skyS = new T.Scene(); setTier(tier);
}
export function setTier(t) {
  E.tier = t = Math.max(0, Math.min(3, t)); const q = TIER[t], r = E.r; E.sun.shadow.mapSize.set(q.sm, q.sm); if (E.sun.shadow.map) { E.sun.shadow.map.dispose(); E.sun.shadow.map = null; } if (E.comp) { E.comp.dispose(); E.comp = null; }
  if (q.post) { const c = E.comp = new EffectComposer(r, { frameBufferType: T.HalfFloatType, multisampling: 0 }); r.toneMapping = T.NoToneMapping; c.addPass(new RenderPass(E.scene, E.cam)); E.ao = null; if (q.post > 1) { const a = E.ao = new N8AOPostPass(E.scene, E.cam, 64, 64); a.configuration.aoRadius = 1.1; a.configuration.distanceFalloff = 1; a.configuration.intensity = 2.4; a.configuration.halfRes = q.post < 3; a.configuration.gammaCorrection = false; a.setQualityMode(q.post < 3 ? 'Performance' : 'Medium'); c.addPass(a); }
    E.bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1, luminanceSmoothing: .25, intensity: .75, radius: .72 }); E.sat = new HueSaturationEffect({ saturation: .1 }); E.bc = new BrightnessContrastEffect({ contrast: .06 }); c.addPass(new EffectPass(E.cam, E.bloom, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), E.sat, E.bc, new VignetteEffect({ darkness: .38, offset: .28 }))); c.addPass(new EffectPass(E.cam, new SMAAEffect({ preset: q.post > 1 ? SMAAPreset.HIGH : SMAAPreset.MEDIUM }))); }
  else r.toneMapping = T.ACESFilmicToneMapping; E.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); resize(E.w || 640, E.h || 360);
}
export function resize(w, h) { E.w = w; E.h = h; const d = Math.min(window.devicePixelRatio || 1, TIER[E.tier].dpr) * E.scale; E.r.setPixelRatio(d); E.r.setSize(w, h, false); if (E.comp) E.comp.setSize(w, h, false); E.cam.aspect = w / h; E.cam.updateProjectionMatrix(); }
// Automatik: erst Auflösung senken, dann Stufe (nie wieder hoch während einer Show – kein Pumpen)
let slow = 0; export function governor(dt) { if (!E.auto) return; if (dt > .029) slow += dt; else slow = Math.max(0, slow - dt * .7); if (slow < 2.2) return; slow = 0; if (E.scale > .72) { E.scale -= .14; resize(E.w, E.h); } else if (E.tier > 0) { E.scale = 1; setTier(E.tier - 1); if (E.onTier) E.onTier(E.tier); } }
export function render(dt) { E.r.info.reset(); E.sky.position.copy(E.cam.position); E.sky.scale.setScalar(E.cam.far * .92); if (E.comp) E.comp.render(dt); else E.r.render(E.scene, E.cam); }

/* ---------- Himmel ---------- */
const SKY_U = () => ({ uT: SHARED.uT, top: { value: new T.Color() }, mid: { value: new T.Color() }, bot: { value: new T.Color() }, sunC: { value: new T.Color() }, sunD: { value: new T.Vector3(0, 1, 0) }, cl: { value: 0 }, clC: { value: new T.Color('#fff') }, stars: { value: 0 }, aur: { value: 0 }, neb: { value: 0 }, soft: { value: 0 } });
function skyMat() {
  return new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: SKY_U(), vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p; }',
    fragmentShader: `varying vec3 d; uniform float uT, cl, stars, aur, neb, soft; uniform vec3 top, mid, bot, sunC, sunD, clC;
    float h(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
    float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 5.; a *= .5; } return s; }
    void main(){ vec3 v = normalize(d); float y = v.y; vec3 c = y > 0. ? mix(mid, top, pow(smoothstep(0., .75, y), .65)) : mix(mid, bot, smoothstep(0., .35, -y)); float s = max(dot(v, sunD), 0.);
      if (neb > 0.) { float a = fbm(v * 2.2 + 3.), b = fbm(v * 4.4 - 7.); c += neb * (vec3(.75, .16, .8) * pow(a, 2.2) * 1.5 + vec3(.1, .45, .95) * pow(b, 2.6) * 1.4) * smoothstep(.25, .75, fbm(v * 1.3 + 9.)); }
      if (stars > 0.) { vec3 g = v * 130.; vec3 i = floor(g); float r = h(i); float k = step(.985, r) * smoothstep(.5, .05, length(fract(g) - .5)); c += k * stars * (1.5 + 1.2 * sin(uT * 2. + r * 900.)) * mix(vec3(.7, .85, 1.), vec3(1., .85, .7), fract(r * 77.)); }
      if (aur > 0. && y > .02) { vec2 q = v.xz / (y + .25); float a = 0.; for (int i = 0; i < 4; i++) { float f = float(i); float w = sin(q.x * (1.2 + f * .4) + sin(q.y * .9 + uT * .12 + f) * 1.5 + uT * .08 * (f + 1.)) * .5 + .5; a += pow(w, 9.) * (.5 - f * .08); } c += aur * a * smoothstep(.02, .3, y) * mix(vec3(.1, 1., .55), vec3(.55, .25, 1.), smoothstep(.15, .7, y)); }
      c += sunC * (pow(s, 900.) * 12. * (1. - soft) + pow(s, 48.) * .35 + pow(s, 6.) * .16);
      if (cl > 0. && y > .01) { vec3 q = vec3(v.x, 0., v.z) / (y + .12) * .8; q.x += uT * .012; float a = fbm(q), b = fbm(q + sunD * .22); float k = smoothstep(1. - cl, 1.25 - cl, a) * smoothstep(.01, .16, y); vec3 cc = clC * (.62 + .55 * smoothstep(-.12, .18, a - b)) + sunC * pow(s, 9.) * .35; c = mix(c, cc, k * .92); }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
}
export function setSky(o) {
  const u = E.sky.material.uniforms, D = { top: '#2f7fe0', mid: '#bfe3ff', bot: '#7a8a80', sunC: '#fff0d0', sun: [.4, .7, .5], cl: 0, clC: '#ffffff', stars: 0, aur: 0, neb: 0, soft: 0, sunI: 3.2, hemi: .35, env: 1, fog: null, near: 60, far: 260, fillC: '#8fb4ff', fillI: .5, exp: 1, bloom: .75, sat: .1 }; o = Object.assign(D, o);
  for (const k of ['top', 'mid', 'bot', 'sunC', 'clC']) u[k].value.set(o[k]); u.sunD.value.set(...o.sun).normalize(); for (const k of ['cl', 'stars', 'aur', 'neb', 'soft']) u[k].value = o[k];
  E.sunDir = u.sunD.value.clone(); E.sun.color.set(o.sunL || o.sunC); E.sun.intensity = o.sunI; E.hemi.color.set(o.top).lerp(new T.Color('#fff'), .4); E.hemi.groundColor.set(o.bot); E.hemi.intensity = o.hemi; E.fill.color.set(o.fillC); E.fill.intensity = o.fillI; E.fill.position.set(-o.sun[0], .5, -o.sun[2]);
  E.scene.fog = new T.Fog(new T.Color(o.fog || o.mid), o.near, o.far); E.r.toneMappingExposure = o.exp; if (E.bloom) E.bloom.intensity = o.bloom; if (E.sat) E.sat.saturation = o.sat; E.last = o;
  // Umgebung: Himmel + weiche Flächenlichter (für schöne Glanzlichter)
  const S = E.skyS, tm = E.r.toneMapping; E.r.toneMapping = T.NoToneMapping; S.clear(); const dome = new T.Mesh(E.sky.geometry, E.sky.material); dome.scale.setScalar(50); S.add(dome); const bx = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m); };
  (o.boxes || [['#ffffff', 5, 0, 22, 8, 16, 5], ['#ffffff', 2.5, -22, 9, 6, 7, 12]]).forEach(b => bx(...b)); const old = E.scene.environment; E.scene.environment = E.pm.fromScene(S, .015, .1, 200).texture; E.scene.environmentIntensity = o.env; if (old) old.dispose(); S.children.slice(1).forEach(m => { m.geometry.dispose(); m.material.dispose(); }); E.r.toneMapping = tm; if (o.boxes) E.fill.intensity = o.fillI;
}
// Schattenbereich um einen Punkt
export function sunAt(x, y, z, r) { const s = E.sun, c = s.shadow.camera; s.target.position.set(x, y, z); s.position.set(x, y, z).addScaledVector(E.sunDir, 90); if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 180; c.updateProjectionMatrix(); } s.target.updateMatrixWorld(); }
