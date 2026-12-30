import * as THREE from 'three';
import { toon } from './material.js';
let IDX = null, BUF = null; const geos = {};
export async function loadModels(base, onP) {
  const [j, b] = await Promise.all([fetch(base + 'modelle.json').then(r => { if (!r.ok) throw Error('modelle.json ' + r.status); return r.json(); }), fetch(base + 'modelle.bin').then(async r => {
    if (!r.ok) throw Error('modelle.bin ' + r.status);
    return r.arrayBuffer();
  })]);
  IDX = j; BUF = b; onP?.(1);
}
export const has = n => !!IDX?.[n];
export function geo(n) {
  if (geos[n]) return geos[n];
  const e = IDX[n]; if (!e) throw Error('Modell fehlt: ' + n);
  const g = new THREE.BufferGeometry(), q = new Uint16Array(BUF, e.p, e.v * 4), P = new Float32Array(e.v * 3), s = e.s / 65535;
  for (let i = 0; i < e.v; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = q[i * 4 + k] * s + e.o[k];
  const nb = new THREE.InterleavedBuffer(new Int8Array(BUF, e.n, e.v * 4), 4);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute('aAo', new THREE.InterleavedBufferAttribute(nb, 1, 3, true));
  g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(BUF, e.c, e.v * 4), 4, true));
  if (e.b) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(BUF, e.j, e.v * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(BUF, e.w, e.v * 4), 4, true)); }
  g.setIndex(new THREE.BufferAttribute(e.v < 65536 ? new Uint16Array(BUF, e.i, e.t * 3) : new Uint32Array(BUF, e.i, e.t * 3), 1));
  g.computeBoundingSphere(); g.computeBoundingBox(); return geos[n] = g;
}
export const MAT = {}; // geteilte Materialien
export const mat = (k, o) => MAT[k] || (MAT[k] = toon(o));
/** einfaches unbewegtes Modell */
export function prop(n, own = false) { const m = new THREE.Mesh(geo(n), own ? toon() : mat('std')); m.castShadow = m.receiveShadow = true; return m; }
/** Modell mit Knochen; .bones nach Namen */
export function rig(n, opt) {
  const e = IDX[n], list = [], by = {};
  for (const [name, par, at] of e.b) { const b = new THREE.Bone(); b.name = name; const p = par < 0 ? [0, 0, 0] : e.b[par][2]; b.position.set(at[0] - p[0], at[1] - p[1], at[2] - p[2]); b.userData.rest = b.position.clone(); if (par >= 0) list[par].add(b); list.push(b); by[name] = b; }
  const m = new THREE.SkinnedMesh(geo(n), toon(opt)); m.add(list[0]); m.bind(new THREE.Skeleton(list)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.bones = by; return m;
}
