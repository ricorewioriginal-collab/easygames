// Lädt assets/models.bin (gebacken mit bake/bake.mjs) und baut daraus Three-Geometrien; ein gemeinsames Material für alle Requisiten.
import * as T from 'three'; import { MeshoptDecoder } from 'meshoptimizer/decoder';
const MOD = new Map();
export async function loadModels(url, onP) {
  const r = await fetch(url); if (!r.ok) throw new Error('models ' + r.status); let buf;
  if (r.body && r.body.getReader) { const tot = +r.headers.get('content-length') || 9e6, rd = r.body.getReader(), ch = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; if (onP) onP(Math.min(1, n / tot)); } const u = new Uint8Array(n); let o = 0; for (const c of ch) { u.set(c, o); o += c.length; } buf = u.buffer; } else buf = await r.arrayBuffer();
  await MeshoptDecoder.ready; const hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); let o = 4 + hl;
  for (const m of head) { m.lods.forEach(l => { l.vo = o; o += l.vb; l.io = o; o += l.ib; }); m.buf = buf; m.geo = []; MOD.set(m.id, m); }
}
export function geo(id, lod = 0) {
  const m = MOD.get(id); if (!m) throw new Error('Modell fehlt: ' + id); lod = Math.min(lod, m.lods.length - 1); if (m.geo[lod]) return m.geo[lod];
  const l = m.lods[lod], V = new Uint8Array(l.n * l.st), I = new Uint8Array(l.i * 4); MeshoptDecoder.decodeVertexBuffer(V, l.n, l.st, new Uint8Array(m.buf, l.vo, l.vb)); MeshoptDecoder.decodeIndexBuffer(I, l.i, 4, new Uint8Array(m.buf, l.io, l.ib));
  const i16 = new Int16Array(V.buffer), P = new Float32Array(l.n * 3), N = new Int16Array(l.n * 3), A = new Int16Array(l.n), C = new Uint8Array(l.n * 4), R = new Uint8Array(l.n * 4), h = l.st / 2;
  for (let i = 0; i < l.n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = i16[i * h + k] / 32767 * m.s + m.lo[k]; N[i * 3 + k] = i16[i * h + 4 + k]; } A[i] = i16[i * h + 7]; for (let k = 0; k < 4; k++) { C[i * 4 + k] = V[i * l.st + 16 + k]; R[i * 4 + k] = V[i * l.st + 20 + k]; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('ao', new T.BufferAttribute(A, 1, true)); g.setAttribute('col', new T.BufferAttribute(C, 4, true)); g.setAttribute('prm', new T.BufferAttribute(R, 4, true));
  if (l.st === 32) { const J = new Uint8Array(l.n * 4), W = new Uint8Array(l.n * 4); for (let i = 0; i < l.n; i++) for (let k = 0; k < 4; k++) { J[i * 4 + k] = V[i * 32 + 24 + k]; W[i * 4 + k] = V[i * 32 + 28 + k]; } g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); }
  const idx = new Uint32Array(I.buffer); g.setIndex(new T.BufferAttribute(l.n < 65536 ? new Uint16Array(idx) : idx, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.keep = true; return m.geo[lod] = g;
}
export const bounds = id => { const m = MOD.get(id); return m; };
const AO_FRAG = 'reflectedLight.indirectDiffuse *= vAo; reflectedLight.indirectSpecular *= vAo * vAo; reflectedLight.directDiffuse *= mix(1., vAo, .45);';
// Requisiten-Material: Farbe/Rauheit/Metall/Leuchten je Punkt; sway = Wind für Pflanzen, tint = Instanzfarbe
export function propMat(o = {}) {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1, envMapIntensity: o.env || 1, transparent: !!o.op, opacity: o.op || 1 }), u = m.userData.u = { uT: SHARED.uT, uSway: { value: o.sway || 0 }, uGlow: { value: o.glow === undefined ? 2.2 : o.glow }, uTint: { value: new T.Color(o.tint || '#ffffff') } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao; attribute vec4 col; attribute vec4 prm; varying float vAo; varying vec3 vC; varying vec3 vP; uniform float uT, uSway;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vAo = ao; vC = col.rgb * col.rgb; vP = prm.rgb;
        #ifdef USE_INSTANCING
          vec3 wo = instanceMatrix[3].xyz;
        #else
          vec3 wo = modelMatrix[3].xyz;
        #endif
        if (uSway > 0.) { float k = uSway * transformed.y * transformed.y * .02; transformed.x += sin(uT * 1.6 + wo.x * .4 + transformed.y * .5) * k; transformed.z += cos(uT * 1.3 + wo.z * .4 + transformed.y * .4) * k * .7; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo; varying vec3 vC; varying vec3 vP; uniform float uGlow; uniform vec3 uTint;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vC * uTint;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max(vP.r, .04);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vP.g;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vC * uTint * (vP.b * uGlow + vP.g * .16);').replace('#include <aomap_fragment>', AO_FRAG);
  }; m.customProgramCacheKey = () => 'prop'; return m;
}
export const SHARED = { uT: { value: 0 } };
export { AO_FRAG };
