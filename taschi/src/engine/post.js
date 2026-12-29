// Bildnachbearbeitung für einen weichen, „konsolenhaften“ Look: Szene in ein
// Zwischenbild (mit Kantenglättung), heller Schein um Lichter (Bloom über eine
// kleine Unschärfe-Kette), Farbabstimmung (Sättigung, Kontrast, warme Lichter,
// kühle Schatten) und eine leichte Vignette. Eigene, kleine Umsetzung ohne
// zusätzliche Bibliotheken; auf der Stufe „Leistung“ ausgeschaltet.
import { THREE } from './three.js';

const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BRIGHT = `uniform sampler2D tSrc; uniform float uThreshold; varying vec2 vUv;
void main() { vec3 c = texture2D(tSrc, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); float k = smoothstep(uThreshold, uThreshold + 0.45, max(l, max(c.r, max(c.g, c.b)) * 0.8)); gl_FragColor = vec4(min(c * k, vec3(4.0)) * 0.55, 1.0); }`;
const BLUR = `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv).rgb * 0.227027;
  c += (texture2D(tSrc, vUv + uDir * 1.3846153).rgb + texture2D(tSrc, vUv - uDir * 1.3846153).rgb) * 0.3162162;
  c += (texture2D(tSrc, vUv + uDir * 3.2307692).rgb + texture2D(tSrc, vUv - uDir * 3.2307692).rgb) * 0.0702703;
  gl_FragColor = vec4(c, 1.0);
}`;
// Sanfte Lichter: bis 0,62 bleibt jede Farbe unverändert, darüber läuft sie weich
// aus, der Farbton bleibt erhalten (Schnee, Sand und gelbes Gras brennen nicht aus).
export const SHOULDER_GLSL = `vec3 softShoulder(vec3 c) {
  float m = max(c.r, max(c.g, c.b));
  if (m <= 0.62) return max(c, vec3(0.0));
  float k = 0.62 + 0.38 * (1.0 - exp(-(m - 0.62) / 0.52));
  return mix(c * (k / m), vec3(k), smoothstep(1.4, 4.0, m) * 0.6);
}`;
const FINAL = `uniform sampler2D tScene; uniform sampler2D tBloom1; uniform sampler2D tBloom2; uniform vec2 uPx;
uniform float uBloom; uniform float uSat; uniform float uContrast; uniform float uVignette; uniform vec3 uLift; uniform vec3 uGain; varying vec2 vUv;
${SHOULDER_GLSL}
float lum(vec3 c) { return dot(min(c, vec3(1.0)), vec3(0.299, 0.587, 0.114)); }
vec3 sampleScene() {
#if FXAA
  // Kantenglättung in der Nachbearbeitung (Handys rendern ohne Mehrfachabtastung)
  vec3 cM = texture2D(tScene, vUv).rgb;
  float nw = lum(texture2D(tScene, vUv + vec2(-1.0, -1.0) * uPx).rgb), ne = lum(texture2D(tScene, vUv + vec2(1.0, -1.0) * uPx).rgb);
  float sw = lum(texture2D(tScene, vUv + vec2(-1.0, 1.0) * uPx).rgb), se = lum(texture2D(tScene, vUv + vec2(1.0, 1.0) * uPx).rgb), m = lum(cM);
  float lo = min(m, min(min(nw, ne), min(sw, se))), hi = max(m, max(max(nw, ne), max(sw, se)));
  if (hi - lo < max(0.04, hi * 0.1)) return cM;
  vec2 dir = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
  float red = max((nw + ne + sw + se) * 0.03125, 0.0078125);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * uPx;
  vec3 a = 0.5 * (texture2D(tScene, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tScene, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tScene, vUv - dir * 0.5).rgb + texture2D(tScene, vUv + dir * 0.5).rgb);
  float lb = lum(b);
  return lb < lo || lb > hi ? a : b;
#else
  return texture2D(tScene, vUv).rgb;
#endif
}
void main() {
  vec3 c = sampleScene();
  c += (texture2D(tBloom1, vUv).rgb * 0.6 + texture2D(tBloom2, vUv).rgb * 0.8) * uBloom;
  c = softShoulder(c * uGain + uLift);                        // warme Lichter, kühle Schatten, weicher Auslauf
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  float vs = (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) / max(0.08, max(c.r, max(c.g, c.b))); float gy = smoothstep(0.02, 0.2, min(c.g - c.b, c.g - c.r * 0.72));
  c = mix(vec3(l), c, uSat * (1.0 - smoothstep(0.42, 0.95, vs) * (0.12 + 0.24 * gy)));   // Sättigung: grelle Töne, vor allem Grün, werden natürlicher
  c = mix(c, c * c * (3.0 - 2.0 * c), (uContrast - 1.0) * 2.4); // Kontrast als S-Kurve: Schwarz und Weiß behalten Zeichnung
  vec2 d = vUv - 0.5; c *= 1.0 - dot(d, d) * uVignette;       // Vignette
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;   // gegen Farbstufen im Himmel
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export const GRADES = {
  day: { bloom: 0.5, threshold: 1.02, sat: 1.1, contrast: 1.08, vignette: 0.42, lift: [0.0, 0.004, 0.016], gain: [1.0, 0.99, 0.96] },
  battle: { bloom: 0.6, threshold: 1.0, sat: 1.12, contrast: 1.1, vignette: 0.55, lift: [0.0, 0.004, 0.018], gain: [1.01, 0.99, 0.95] },
  indoor: { bloom: 0.3, threshold: 1.05, sat: 1.1, contrast: 1.1, vignette: 0.5, lift: [0.0, 0.0, 0.006], gain: [0.9, 0.87, 0.83] }
};

export class Post {
  constructor(renderer, { lite = false } = {}) {
    this.r = renderer; this.lite = lite;
    const gl2 = renderer.capabilities.isWebGL2;
    // HDR-Zwischenbild (16 Bit): helle Stellen behalten ihre Farbe bis zur Farbabstimmung.
    // Ohne passende Grafikfunktion bleibt es beim normalen 8-Bit-Bild.
    this.hdr = gl2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
    const opts = { type: this.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: true, stencilBuffer: false };
    this.scene = gl2 && THREE.WebGLMultisampleRenderTarget ? new THREE.WebGLMultisampleRenderTarget(1, 1, opts) : new THREE.WebGLRenderTarget(1, 1, opts);
    if (this.scene.samples !== undefined) this.scene.samples = lite ? 0 : 4;
    const small = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false };
    this.rt = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(1, 1, small));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    this.quad.frustumCulled = false;
    this.region = null;
    this.fs = new THREE.Scene(); this.fs.add(this.quad);
    const mk = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });
    this.mBright = mk(BRIGHT, { tSrc: { value: null }, uThreshold: { value: 0.78 } });
    this.mBlur = mk(BLUR, { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.mFinal = mk(FINAL, { tScene: { value: null }, tBloom1: { value: null }, tBloom2: { value: null }, uBloom: { value: 0.3 }, uSat: { value: 1.1 }, uContrast: { value: 1.05 }, uVignette: { value: 0.5 },
      uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uPx: { value: new THREE.Vector2(1, 1) } }, { FXAA: lite ? 1 : 0 });
    this.grade('day');
    this.w = 0; this.h = 0;
  }
  // region: Farbabstimmung des Gebiets (look.js), wirkt draußen und im Freiluftkampf
  grade(name, region = null) {
    const base = GRADES[name] || GRADES.day, g = region && name !== 'indoor' ? { ...base, ...region } : base, u = this.mFinal.uniforms;
    this.gradeName = name; this.region = region;
    u.uBloom.value = g.bloom; u.uSat.value = g.sat; u.uContrast.value = g.contrast; u.uVignette.value = g.vignette;
    u.uLift.value.set(...g.lift); u.uGain.value.set(...g.gain);
    this.mBright.uniforms.uThreshold.value = this.hdr ? g.threshold : 0.9;
  }
  setSize(w, h) {
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.scene.setSize(w, h); this.mFinal.uniforms.uPx.value.set(1 / w, 1 / h);
    this.rt[0].setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); this.rt[1].setSize(Math.max(1, w >> 2), Math.max(1, h >> 2));
    this.rt[2].setSize(Math.max(1, w >> 3), Math.max(1, h >> 3)); this.rt[3].setSize(Math.max(1, w >> 3), Math.max(1, h >> 3));
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.fs, this.cam); }
  blur(src, tmp, dst) {
    const u = this.mBlur.uniforms;
    u.tSrc.value = src.texture; u.uDir.value.set(1 / src.width, 0); this.pass(this.mBlur, tmp);
    u.tSrc.value = tmp.texture; u.uDir.value.set(0, 1 / tmp.height); this.pass(this.mBlur, dst);
  }
  render(scene, camera) {
    const r = this.r, size = r.getDrawingBufferSize(new THREE.Vector2());
    this.setSize(size.x, size.y);
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, camera);
    // Bloom: helle Anteile, zweimal verkleinert und weichgezeichnet
    this.mBright.uniforms.tSrc.value = this.scene.texture; this.pass(this.mBright, this.rt[1]);
    this.blur(this.rt[1], this.rt[0], this.rt[1]);
    if (!this.lite) {
      this.mBlur.uniforms.tSrc.value = this.rt[1].texture; this.mBlur.uniforms.uDir.value.set(0, 0); this.pass(this.mBlur, this.rt[3]);
      this.blur(this.rt[3], this.rt[2], this.rt[3]);
    }
    const u = this.mFinal.uniforms;
    u.tScene.value = this.scene.texture; u.tBloom1.value = this.rt[1].texture; u.tBloom2.value = this.lite ? this.rt[1].texture : this.rt[3].texture;
    this.pass(this.mFinal, null);
  }
  dispose() { this.scene.dispose(); for (const t of this.rt) t.dispose(); this.mBright.dispose(); this.mBlur.dispose(); this.mFinal.dispose(); this.quad.geometry.dispose(); }
}
