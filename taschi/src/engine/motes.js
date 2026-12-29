// Schwebeteilchen je Gebiet (Pollen, Glühwürmchen, Funken, Glitzer, Nebelschwaden …).
// Bewegung komplett im Shader: ein Aufruf je Schicht, keine Rechenzeit im Skript.
import { THREE } from './three.js';
import { globalUniforms } from './materials.js';
import { particleTexture } from './textures.js';

// n, Farbe, Größe, Fallgeschwindigkeit, Drift, Leuchten (>1 = Lichtschein), Blinken, Form, nur nachts/immer
const KINDS = {
  pollen: { n: 170, c: 0xfff6c0, s: 0.09, v: -0.12, d: 0.5, g: 1.4, b: 0.4 }, spray: { n: 120, c: 0xffffff, s: 0.1, v: -0.2, d: 1.4, g: 1, b: 0.2, a: 0.5 },
  sparks: { n: 130, c: 0xffe45a, s: 0.12, v: -0.35, d: 1.6, g: 2.4, b: 1 }, petals: { n: 210, c: 0xffb6d2, s: 0.2, v: 0.55, d: 1.3, g: 1, b: 0, t: 'petal' },
  spores: { n: 210, c: 0xc8ff8a, s: 0.11, v: -0.16, d: 0.35, g: 1.8, b: 0.7 }, wind: { n: 150, c: 0xf4f8ff, s: 0.1, v: 0.1, d: 5, g: 1, b: 0.1, a: 0.6 },
  embers: { n: 260, c: 0xff7a2a, s: 0.13, v: -1.1, d: 0.9, g: 3, b: 0.8 }, fireflies: { n: 170, c: 0xf2ffa0, s: 0.2, v: -0.03, d: 0.7, g: 3.2, b: 1.5 },
  wisps: { n: 90, c: 0x9ff8d0, s: 0.22, v: -0.08, d: 0.5, g: 2.4, b: 1.1 }, glitter: { n: 260, c: 0xe8f8ff, s: 0.08, v: 0.2, d: 0.3, g: 3, b: 2 },
  leaves: { n: 150, c: 0xb8dc5a, s: 0.2, v: 0.6, d: 1.5, g: 1, b: 0, t: 'petal' }, dust: { n: 170, c: 0xf6d8a0, s: 0.12, v: 0.02, d: 1.9, g: 1, b: 0.2, a: 0.55 },
  feathers: { n: 80, c: 0xffffff, s: 0.22, v: 0.3, d: 0.9, g: 1.2, b: 0, t: 'petal' }
};
const VERT = `attribute float seed; uniform float time; uniform float fall; uniform float drift; uniform float size; uniform float blink; uniform float scale; uniform vec3 box; uniform vec3 at; uniform float low; varying float vA; varying float vR;
  void main() {
    float s1 = fract(seed * 91.7), s2 = fract(seed * 37.3), s3 = fract(seed * 13.1);
    vec3 p = position * box; p.y -= time * fall * (0.6 + s1 * 0.8);
    p.x += sin(time * (0.3 + s2 * 0.5) + seed * 40.0) * drift + time * drift * 0.35; p.z += cos(time * (0.25 + s3 * 0.45) + seed * 60.0) * drift;
    vec3 o = at - box * 0.5; p = o + mod(p - o, box);                       // Kasten wandert mit der Kamera, Teilchen bleiben in der Welt stehen
    vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
    gl_PointSize = min(size * (0.7 + s1 * 0.7) * scale / max(0.1, -mv.z), 220.0);
    vec3 e = abs(p - at) / (box * 0.5); vA = (1.0 - smoothstep(0.72, 1.0, max(e.x, max(e.y * low, e.z)))) * (1.0 - blink * 0.5 + blink * 0.5 * sin(time * (1.2 + s2 * 2.0) + seed * 80.0)) * smoothstep(0.6, 2.2, -mv.z);
    vR = seed * 6.28 + time * (s3 - 0.5) * 2.0; }`;
const FRAG = `uniform sampler2D map; uniform vec3 color; uniform float glow; uniform float alpha; varying float vA; varying float vR;
  void main() { vec2 q = gl_PointCoord - 0.5; q = mat2(cos(vR), -sin(vR), sin(vR), cos(vR)) * q; if (max(abs(q.x), abs(q.y)) > 0.5) discard; float a = texture2D(map, q + 0.5).a * alpha * clamp(vA, 0.0, 1.0); if (a < 0.004) discard; gl_FragColor = vec4(color * glow, a); }`;
function points(n, box, uniforms, additive) {
  const p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); s[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: VERT, fragmentShader: FRAG, uniforms: { time: globalUniforms.uTime, box: { value: new THREE.Vector3(...box) }, at: { value: new THREE.Vector3() }, scale: { value: 800 }, low: { value: 1 }, ...uniforms } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; return pts;
}
export class Motes {
  constructor(look, density = 1) {
    this.root = new THREE.Group(); this.layers = [];
    const k = KINDS[look.motes], u = (v) => ({ value: v });
    if (k) this.add(points(Math.round(k.n * (density < 0.5 ? 0.25 : density)), [34, 15, 34], { map: u(particleTexture(k.t || 'soft')), color: u(new THREE.Color(k.c)), glow: u(k.g), alpha: u(k.a ?? 0.9), size: u(k.s), fall: u(k.v), drift: u(k.d), blink: u(k.b) }, k.g > 1.3));
    // Bodennebel: wenige große, sehr zarte Schwaden
    if (look.mist && density > 0.5) { this.mist = this.add(points(Math.round(26 * look.mist + 8), [62, 4.5, 62], { map: u(particleTexture('soft')), color: globalUniforms.uSkyBottom, glow: u(1), alpha: u(0.12 + look.mist * 0.1), size: u(9), fall: u(0), drift: u(0.8), blink: u(0.3), low: u(0) }, false)); }
  }
  add(p) { this.layers.push(p); this.root.add(p); return p; }
  update(camera, focus, height) {
    for (const p of this.layers) { const a = p.material.uniforms; a.at.value.set(focus.x, p === this.mist ? focus.y + 1.4 : focus.y + 5, focus.z); a.scale.value = height / Math.tan(camera.fov * Math.PI / 360) * 0.5; }
  }
  dispose() { for (const p of this.layers) { p.geometry.dispose(); p.material.dispose(); } }
}
