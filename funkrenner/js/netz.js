/* Funkrenner – eigene Netz-Dateien laden (tools/funkrenner/sdf.py) und das gemeinsame Material: Ecken-Farben, Rauheit/Metall/Leuchten je Ecke, Randlicht, Wind. */
import * as T from '../vendor/three.js';
const LIN = new Uint16Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = Math.round((c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4) * 65535); }
export async function ladeNetze(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('Datei fehlt: ' + url); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o0 = 4 + n, out = {};
  for (const k in H.m) {
    const m = H.m[k], g = new T.BufferGeometry(), N = m.n, q = new Int16Array(b, o0 + m.p, N * 4), p = new Float32Array(N * 3), s = m.s / 32767, f = new Uint8Array(b, o0 + m.f, N * 4), c = new Uint16Array(N * 4);
    for (let i = 0; i < N; i++) for (let a = 0; a < 3; a++) { p[i * 3 + a] = q[i * 4 + a] * s + m.c[a]; c[i * 4 + a] = LIN[f[i * 4 + a]]; }
    for (let i = 3; i < N * 4; i += 4) c[i] = 65535;
    const iv = (T_, off, size, norm, use) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new T_(b, o0 + off, N * 4), 4), use || size, 0, norm);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', iv(Int8Array, m.o, 4, true, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4, true)); g.setAttribute('stoff', iv(Uint8Array, m.r, 4, true));
    if (m.j !== undefined) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, o0 + m.j, N * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(b, o0 + m.w, N * 4), 4, true)); }
    g.setIndex(new T.BufferAttribute(N < 65536 ? new Uint16Array(b, o0 + m.x, m.i) : new Uint32Array(b, o0 + m.x, m.i), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); out[k] = g;
  }
  out._ = H; return out;
}
export const UZ = { zeit: { value: 0 }, rand: { value: new T.Color(.5, .7, 1) }, randK: { value: .5 }, kau: { value: 0 } };   // gemeinsame Werte aller Materialien
/* wind: Schwanken nach Höhe · detail: dreiseitig projizierte Struktur-Textur · glanz: Leuchtstärke */
export function stoff(o = {}) {
  const m = new T.MeshStandardMaterial({ color: o.color || 0xffffff, vertexColors: true, roughness: 1, metalness: 1, side: o.side || T.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1, envMapIntensity: o.env ?? 1 });
  m.userData.u = { glanz: { value: o.glanz ?? 1.5 }, wind: { value: o.wind || 0 }, blitz: { value: 0 }, fuell: { value: o.fuell || 0 }, randM: { value: o.rand ?? 1 }, det: { value: o.detail || null }, detS: { value: o.detailS || .25 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u, { zeit: UZ.zeit, kaustik: UZ.kau, randF: UZ.rand, randK: UZ.randK });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 stoff; varying vec4 vStoff; uniform float zeit, wind; varying vec3 vWp; varying vec3 vWn;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vStoff = stoff;
#ifdef USE_INSTANCING
 vec3 iP = instanceMatrix[3].xyz; float iS = length(instanceMatrix[1].xyz);
#else
 vec3 iP = modelMatrix[3].xyz; float iS = 1.;
#endif
if (wind > 0.) { float h = max(0., transformed.y); float a = zeit * 1.3 + iP.x * .35 + iP.z * .27; transformed.x += (sin(a) + .4 * sin(a * 2.7 + transformed.y * 2.)) * h * h * wind * .012; transformed.z += cos(a * .8 + transformed.x) * h * h * wind * .009; }`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
vec4 wq = vec4(transformed, 1.); vec3 wm = objectNormal;
#ifdef USE_INSTANCING
 wq = instanceMatrix * wq; wm = mat3(instanceMatrix) * wm;
#endif
vWp = (modelMatrix * wq).xyz; vWn = mat3(modelMatrix) * wm;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vStoff; varying vec3 vWp; varying vec3 vWn; uniform float kaustik, glanz, randK, randM, blitz, zeit, detS, fuell; uniform vec3 randF; uniform sampler2D det;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
${o.detail ? 'vec3 bw = pow(abs(normalize(vWn)), vec3(4.)); bw /= bw.x + bw.y + bw.z; float dt = texture2D(det, vWp.zy * detS).g * bw.x + texture2D(det, vWp.xz * detS).g * bw.y + texture2D(det, vWp.xy * detS).g * bw.z; diffuseColor.rgb *= mix(1., .45 + 1.1 * dt, step(vStoff.z, .1));' : ''}`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
if (vStoff.w > .5) normal = normalize(vNormal);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max(.05, vStoff.x);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vStoff.y;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * (vStoff.z * glanz + fuell);
float fr = (1. - vStoff.w) * pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); totalEmissiveRadiance += randF * fr * randK * randM * (.35 + .65 * clamp(normal.y * .5 + .6, 0., 1.)); totalEmissiveRadiance += vec3(1.) * blitz; if (kaustik > 0.) { vec2 kq = vWp.xz * .55 + vWp.y * .2; float kt = zeit * .9; float kk = sin(kq.x + sin(kq.y * 1.3 + kt)) * sin(kq.y - sin(kq.x * 1.1 - kt * .8)); totalEmissiveRadiance += diffuseColor.rgb * vec3(.7, 1., 1.) * pow(1. - abs(kk), 7.) * .55 * clamp(vWn.y + .4, 0., 1.); }`);
  };
  m.customProgramCacheKey = () => 'fr' + (o.detail ? 'd' : ''); return m;
}
