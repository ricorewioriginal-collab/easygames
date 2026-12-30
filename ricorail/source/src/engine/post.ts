// Nachbearbeitung (mittel/hoch): HDR-Puffer mit Kantenglättung, Lichtschein (Bloom), Filmtonwert, Farbabstimmung, Vignette.
import * as THREE from 'three';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const DOWN = `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float thr; void main(){ vec3 c = vec3(0.0); float w = 0.0;
  for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, (i == 0 || i == 2) ? -1.0 : 1.0) * px; vec3 s = min(texture2D(t, vUv + o).rgb, vec3(24.0)); float l = max(s.r, max(s.g, s.b)); if (thr > 0.0) s *= clamp((l - thr) / max(l, 1e-3), 0.0, 1.0); float k = 1.0 / (1.0 + l * 0.5); c += s * k; w += k; } gl_FragColor = vec4(c / w, 1.0); }`;
const UP = `varying vec2 vUv; uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float k; void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0;
  c += (texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv - vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb) * 2.0;
  c += texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb; gl_FragColor = vec4(texture2D(b, vUv).rgb + c / 16.0 * k, 1.0); }`;
const FINAL = `varying vec2 vUv; uniform sampler2D t; uniform sampler2D b; uniform float bloom; uniform float expo; uniform vec2 px; uniform float seed;
vec3 rrt(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537, d = v * (0.983729 * v + 0.4329510) + 0.238081; return a / d; }
vec3 aces(vec3 c){ const mat3 A = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); return clamp(B * rrt(A * c / 0.6), 0.0, 1.0); }
void main(){
  vec3 c = texture2D(t, vUv).rgb; vec3 n = texture2D(t, vUv + vec2(px.x, 0.0)).rgb + texture2D(t, vUv - vec2(px.x, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y)).rgb + texture2D(t, vUv - vec2(0.0, px.y)).rgb;
  c = max(c + clamp((c - n * 0.25) * 0.22, -0.08, 0.08), 0.0); c += texture2D(b, vUv).rgb * bloom;
  c = aces(c * expo); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.1); c += (0.5 - l) * vec3(-0.012, 0.0, 0.018) * (1.0 - l);
  vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.42;
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy + seed, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0, 1.0); }`;

export class Post {
  private rt: THREE.WebGLRenderTarget; private mips: THREE.WebGLRenderTarget[] = []; private ups: THREE.WebGLRenderTarget[] = [];
  private sc = new THREE.Scene(); private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private quad: THREE.Mesh; private down: THREE.ShaderMaterial; private up: THREE.ShaderMaterial; private fin: THREE.ShaderMaterial;
  exposure = 1; bloom = 0.55; private f = 0;
  constructor(private R: THREE.WebGLRenderer, samples: number, private levels: number) {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
    const m = (fs: string, u: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.down = m(DOWN, { t: { value: null }, px: { value: new THREE.Vector2() }, thr: { value: 0 } }); this.up = m(UP, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.8 } });
    this.fin = m(FINAL, { t: { value: this.rt.texture }, b: { value: null }, bloom: { value: 0 }, expo: { value: 1 }, px: { value: new THREE.Vector2() }, seed: { value: 0 } });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fin); this.quad.frustumCulled = false; this.sc.add(this.quad);
    for (let i = 0; i < levels; i++) { const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.mips.push(new THREE.WebGLRenderTarget(4, 4, o)); if (i < levels - 1) this.ups.push(new THREE.WebGLRenderTarget(4, 4, o)); }
  }
  setSize(w: number, h: number) { this.rt.setSize(w, h); this.mips.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); this.ups.forEach((m, i) => m.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); }
  private pass(mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) { this.quad.material = mat; this.R.setRenderTarget(target); this.R.render(this.sc, this.cam); }
  render(scene: THREE.Scene, camera: THREE.Camera) {
    const R = this.R; R.setRenderTarget(this.rt); R.render(scene, camera); const info = { c: R.info.render.calls, t: R.info.render.triangles };
    let src: THREE.WebGLRenderTarget = this.rt; const d = this.down.uniforms, u = this.up.uniforms, f = this.fin.uniforms;
    for (let i = 0; i < this.levels; i++) { d.t.value = src.texture; d.px.value.set(0.5 / src.width, 0.5 / src.height).multiplyScalar(1.5); d.thr.value = i ? 0 : 0.92; this.pass(this.down, this.mips[i]); src = this.mips[i]; }
    for (let i = this.levels - 2; i >= 0; i--) { u.t.value = src.texture; u.b.value = this.mips[i].texture; u.px.value.set(1 / src.width, 1 / src.height); this.pass(this.up, this.ups[i]); src = this.ups[i]; }
    f.b.value = this.levels ? src.texture : null; f.bloom.value = this.levels ? this.bloom * 0.5 : 0; f.expo.value = this.exposure; f.px.value.set(1 / this.rt.width, 1 / this.rt.height); f.seed.value = (this.f = (this.f + 1) % 64);
    this.pass(this.fin, null); this.last = info;
  }
  last = { c: 0, t: 0 };
  dispose() { this.rt.dispose(); for (const m of [...this.mips, ...this.ups]) m.dispose(); this.down.dispose(); this.up.dispose(); this.fin.dispose(); this.quad.geometry.dispose(); }
}
