// Effekte: Konfetti, Funken, Rauch, Spritzer, Glitzer – alles in zwei Zeichnungen, Flugbahn im Vertex-Shader (sehr günstig).
import * as T from 'three'; import { SHARED } from './models.js'; import { E } from './engine.js';
const N = 1400; let A, B; const C = new T.Color();
function pool(additive) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = (n, k) => { const a = new T.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const p = { p: at('ip', 4), v: at('iv', 4), c: at('ic', 4), k: at('ik', 4), i: 0, lo: N, hi: -1 }; g.instanceCount = N; for (let i = 0; i < N; i++) p.p.array[i * 4 + 3] = -99;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: additive ? T.AdditiveBlending : T.NormalBlending, uniforms: { uT: SHARED.uT }, vertexShader: `attribute vec4 ip, iv, ic, ik; uniform float uT; varying vec4 vC; varying vec2 vU; varying float vK;
    void main(){ float t = uT - ip.w, L = iv.w, a = t / L; vU = position.xy; vK = ik.x; if (t < 0. || a > 1.) { gl_Position = vec4(2., 2., 2., 1.); return; }
      float dr = ik.z, s = ik.w; vec3 w = ip.xyz + iv.xyz * (1. - exp(-dr * t)) / dr; w.y += dr > 1.5 && ik.x < .5 ? -ik.y * (t / dr - (1. - exp(-dr * t)) / (dr * dr)) : -.5 * ik.y * t * t; vec4 mv; float seed = fract(ip.x * 7.31 + ip.z * 3.17 + iv.x);
      if (ik.x < .5) { float r = t * (5. + seed * 8.) + seed * 6.; vec3 q = vec3(position.x, position.y * .62, 0.) * s; float c = cos(r), d = sin(r); q = vec3(q.x, q.y * c, q.y * d); c = cos(r * .6); d = sin(r * .6); q = vec3(q.x * c - q.z * d, q.y, q.x * d + q.z * c); w.x += sin(t * 3. + seed * 9.) * .25; mv = viewMatrix * vec4(w + q, 1.); vC = vec4(ic.rgb * (.65 + .55 * abs(c)), smoothstep(1., .85, a)); }
      else { mv = viewMatrix * vec4(w, 1.); float sc = ik.x > 1.5 ? s * (.4 + 1.3 * sqrt(a)) : s * (1. - a * .7); mv.xy += position.xy * sc; vC = vec4(ic.rgb, (ik.x > 1.5 ? 1. : smoothstep(3., 9., -mv.z + sc * 0. + (ik.w > .25 ? 9. : 0.) + (ik.y > 1. ? 9. : 0.))) * ic.a * (ik.x > 1.5 ? (1. - a) * smoothstep(0., .08, a) : 1. - a * a)); }
      gl_Position = projectionMatrix * mv; }`, fragmentShader: `varying vec4 vC; varying vec2 vU; varying float vK; void main(){ float a = 1.; float r = length(vU) * 2.; if (vK > 2.5) { vec2 q = abs(vU) * 2.; a = pow(max(0., 1. - q.x), 6.) * (1. - q.y * .0) * smoothstep(1., 0., q.y) + pow(max(0., 1. - q.y), 6.) * smoothstep(1., 0., q.x); } else if (vK > 1.5) { a = max(0., 1. - r * r); a *= a * .55; } else if (vK > .5) a = smoothstep(1., .0, r); if (a * vC.a < .01) discard; gl_FragColor = vec4(vC.rgb, vC.a * a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 20; p.o = o; E.scene.add(o); return p;
}
export function initFx() { A = pool(false); B = pool(true); }
function em(P, x, y, z, vx, vy, vz, life, c, a, kind, grav, drag, size) { const i = P.i; P.i = (i + 1) % N; const j = i * 4; P.p.array.set([x, y, z, SHARED.uT.value], j); P.v.array.set([vx, vy, vz, life], j); P.c.array.set([c.r, c.g, c.b, a], j); P.k.array.set([kind, grav, drag, size], j); P.lo = Math.min(P.lo, i); P.hi = Math.max(P.hi, i); }
export function flushFx() { for (const P of [A, B]) if (P.hi >= 0) { for (const a of [P.p, P.v, P.c, P.k]) { a.clearUpdateRanges(); a.addUpdateRange(P.lo * 4, (P.hi - P.lo + 1) * 4); a.needsUpdate = true; } P.lo = N; P.hi = -1; } }
const CONF = ['#ff3f6e', '#ffd21f', '#2f9bff', '#2fce74', '#9a5cff', '#ff8a2a', '#5ce1ff', '#ffffff'], R = Math.random, r1 = () => R() * 2 - 1;
export const fx = {
  confetti(x, y, z, n = 40, up = 8, sp = 5, col) { n = Math.round(n * [.5, .8, 1, 1.2][E.tier]); for (let i = 0; i < n; i++) em(A, x + r1() * .2, y, z + r1() * .2, r1() * sp, up * (.5 + R() * .8), r1() * sp, 2.4 + R() * 1.6, C.set(col && R() < .5 ? col : CONF[(R() * 8) | 0]), 1, 0, 9, 1.8, .16 + R() * .1); },
  rain(x, y, z, w, n) { for (let i = 0; i < n; i++) em(A, x + r1() * w, y, z + r1() * w, r1(), -.5, r1(), 5 + R() * 2, C.set(CONF[(R() * 8) | 0]), 1, 0, 5, 1.8, .17 + R() * .1); },
  puff(x, y, z, n = 8, c = '#ffffff', s = .7, sp = 2) { for (let i = 0; i < n; i++) em(A, x + r1() * .2, y + .1, z + r1() * .2, r1() * sp, R() * sp * .6, r1() * sp, .5 + R() * .5, C.set(c), .7, 2, -.4, 3, s * (.7 + R() * .6)); },
  splash(x, y, z, c = '#dff6ff', n = 30) { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = 1 + R() * 2.5; em(A, x, y, z, Math.cos(a) * q, 4 + R() * 6, Math.sin(a) * q, .7 + R() * .6, C.set(c), .95, 1, 18, .3, .18 + R() * .25); } this.puff(x, y, z, 8, c, 1.6, 2.5); },
  spark(x, y, z, c = '#ffd76a', n = 14, sp = 5) { C.set(c).multiplyScalar(2.2); for (let i = 0; i < n; i++) em(B, x, y, z, r1() * sp, R() * sp, r1() * sp, .3 + R() * .5, C, 1, 1, 9, 1, .1 + R() * .14); },
  glint(x, y, z, c = '#ffffff', n = 5, w = .5) { C.set(c).multiplyScalar(1.8); for (let i = 0; i < n; i++) em(B, x + r1() * w, y + r1() * w, z + r1() * w, 0, .4, 0, .4 + R() * .5, C, 1, 3, 0, .5, .3 + R() * .4); },
  boom(x, y, z) { C.set('#ffb04a').multiplyScalar(3); for (let i = 0; i < 10; i++) em(B, x + r1() * .4, y + .3, z + r1() * .4, r1() * 3, R() * 3, r1() * 3, .25 + R() * .25, C, 1, 2, 0, 2, 2.2); this.spark(x, y + .3, z, '#ff9a3a', 26, 9); this.puff(x, y + .3, z, 14, '#6b6470', 2.2, 4); this.puff(x, y + .5, z, 6, '#fff1d8', 1.6, 3); },
  ember(x, y, z, c = '#ff7a2a') { C.set(c).multiplyScalar(2.5); em(B, x, y, z, r1() * .6, 1 + R() * 1.6, r1() * .6, 3 + R() * 3, C, 1, 1, -.1, .05, .09 + R() * .1); },
  mote(x, y, z, c, s = .1) { C.set(c); em(B, x, y, z, r1() * .3, r1() * .15, r1() * .3, 4 + R() * 3, C, .8, 1, 0, .05, s); },
  flake(x, y, z) { em(A, x, y, z, r1() * .8, -1.2 - R(), r1() * .8, 7, C.set('#ffffff'), .9, 1, 0, .02, .09 + R() * .1); },
  ring(x, y, z, c = '#ffffff', n = 24, sp = 6) { C.set(c).multiplyScalar(1.6); for (let i = 0; i < n; i++) { const a = i / n * 6.283; em(B, x, y, z, Math.cos(a) * sp, .4, Math.sin(a) * sp, .45, C, 1, 1, 0, 3, .3); } },
};
