// Laedt die gepackten Modelle und baut daraus Netze, Skelette und das Fell.
import * as THREE from 'three';
import { MeshoptDecoder as D } from 'meshoptimizer';
import { stoffMat, fellMat } from './material.js';
let IDX = null, BUF = null; const geos = {};
export async function ladeModelle(base, onP) {
  await D.ready; const j = await fetch(base + 'modelle.json').then(r => { if (!r.ok) throw Error('modelle.json ' + r.status); return r.json(); });
  const r = await fetch(base + 'modelle.bin'); if (!r.ok) throw Error('modelle.bin ' + r.status);
  const tot = Object.values(j).reduce((a, m) => Math.max(a, ...m.l.map(l => l.i[0] + l.i[1])), 0);
  if (r.body?.getReader) { const rd = r.body.getReader(), out = new Uint8Array(tot + 4); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; if (n + value.length > out.length) throw Error('modelle.bin passt nicht zu modelle.json'); out.set(value, n); n += value.length; onP?.(n / tot); } BUF = out.buffer; } else BUF = await r.arrayBuffer();
  IDX = j; onP?.(1);
}
export const hat = n => !!IDX?.[n];
export const knochen = n => IDX[n].b;
export function geo(n, lod = 0) {
  const key = n + lod; if (geos[key]) return geos[key];
  const m = IDX[n]; if (!m) throw Error('Modell fehlt: ' + n); const e = m.l[Math.min(lod, m.l.length - 1)], dec = (r, st) => { const u = new Uint8Array(e.v * st); D.decodeVertexBuffer(u, e.v, st, new Uint8Array(BUF, r[0], r[1])); return u; };
  const g = new THREE.BufferGeometry(), q = new Uint16Array(dec(e.p, 8).buffer), P = new Float32Array(e.v * 3), s = m.s / 65535; for (let i = 0; i < e.v; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = q[i * 4 + k] * s + m.o[k];
  const nb = new Int8Array(dec(e.n, 4).buffer), N = new THREE.InterleavedBuffer(nb, 4);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(N, 3, 0, true)); g.setAttribute('aK', new THREE.InterleavedBufferAttribute(N, 1, 3, false));
  g.setAttribute('aC', new THREE.BufferAttribute(dec(e.c, 4), 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(dec(e.m, 4), 4, true));
  if (m.b) { g.setAttribute('skinIndex', new THREE.BufferAttribute(dec(e.j, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(dec(e.w, 4), 4, true)); }
  const ib = new Uint8Array(e.t * 12); D.decodeIndexBuffer(ib, e.t * 3, 4, new Uint8Array(BUF, e.i[0], e.i[1])); const ix = new Uint32Array(ib.buffer); g.setIndex(new THREE.BufferAttribute(e.v < 65536 ? new Uint16Array(ix) : ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return geos[key] = g;
}
/** Fellschalen: gleiche Punkte, nur Dreiecke mit Fell, je Schale eine Instanz */
function fellGeo(n, lod, schalen) {
  const key = 'F' + n + lod + '_' + schalen; if (key in geos) return geos[key]; const b = geo(n, lod), M = b.attributes.aM.array, I = b.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (M[I[i] * 4 + 3] + M[I[i + 1] * 4 + 3] + M[I[i + 2] * 4 + 3] > 18) out.push(I[i], I[i + 1], I[i + 2]); if (!out.length) return geos[key] = null;
  const g = new THREE.InstancedBufferGeometry(); for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setIndex(new THREE.BufferAttribute(b.index.array instanceof Uint16Array ? new Uint16Array(out) : new Uint32Array(out), 1)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(Float32Array.from({ length: schalen }, (_, i) => (i + 1) / schalen), 1)); g.instanceCount = schalen; g.boundingSphere = b.boundingSphere; g.boundingBox = b.boundingBox; return geos[key] = g;
}
/** Figur mit Skelett. o: { lod, schalen, farbe:{ stoff, h, s, v, gold } } */
export function figur(n, o = {}) {
  const e = IDX[n], list = [], by = {}; for (const [name, par, at] of e.b) { const b = new THREE.Bone(), p = par < 0 ? [0, 0, 0] : e.b[par][2]; b.name = name; b.position.set(at[0] - p[0], at[1] - p[1], at[2] - p[2]); b.userData.rest = b.position.clone(); if (par >= 0) list[par].add(b); list.push(b); by[name] = b; }
  const lod = o.lod || 0, U = { uStoff: { value: new THREE.Color('#c8102e') }, uFarb: { value: new THREE.Vector4(0, 1, 1, 0) }, uBlitz: { value: new THREE.Vector4(1, 1, 1, 0) }, uGlueh: { value: new THREE.Color(0, 0, 0) }, uEis: { value: 0 }, uWeh: { value: new THREE.Vector3() }, uLang: { value: .085 }, uPuls: { value: 1 } };
  const m = new THREE.SkinnedMesh(geo(n, lod), stoffMat({ figur: U })); m.add(list[0]); const sk = new THREE.Skeleton(list); m.bind(sk); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bones = by; m.U = U;
  const fg = o.schalen ? fellGeo(n, lod, o.schalen) : null; if (fg) { const f = new THREE.SkinnedMesh(fg, fellMat(U)); f.bind(sk, m.bindMatrix); f.frustumCulled = false; f.receiveShadow = true; f.renderOrder = 2; m.add(f); m.fell = f; }
  m.weg = () => { m.material.dispose(); m.fell?.material.dispose(); sk.dispose(); }; return m;
}
const MATS = {};
export function ding(n, o = {}) { const lod = o.lod || 0, k = o.eigen ? null : JSON.stringify(o.mat || 0), m = new THREE.Mesh(geo(n, lod), k ? (MATS[k] || (MATS[k] = stoffMat(o.mat || {}))) : stoffMat(o.mat || {})); m.castShadow = o.schatten !== false; m.receiveShadow = true; return m; }
