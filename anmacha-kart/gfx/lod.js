/* Kart Rush: weniger Dreiecke für ferne oder oft kopierte Modelle. Ecken werden rasterweise zusammengefasst; nur der Index ist neu,
   die Eckdaten bleiben gemeinsam (spart Speicher und Ladezeit). Farb-, UV- und Gelenkgrenzen bleiben erhalten. */
import * as T from 'three';
const cache = new WeakMap();
export function raster(geo, zelle) {
  const A = geo.attributes, P = A.position, N = A.normal, U = A.uv, C = A.color, S = A.stoff, J = A.skinIndex, n = P.count, rep = new Uint32Array(n), map = new Map(), ix = geo.index.array, k = 1 / zelle;
  for (let i = 0; i < n; i++) {
    let h = Math.round(P.getX(i) * k) + ',' + Math.round(P.getY(i) * k) + ',' + Math.round(P.getZ(i) * k) + ',' + (N ? (N.getX(i) > 0.3 ? 2 : N.getX(i) < -0.3 ? 1 : 0) * 9 + (N.getY(i) > 0.3 ? 2 : N.getY(i) < -0.3 ? 1 : 0) * 3 + (N.getZ(i) > 0.3 ? 2 : N.getZ(i) < -0.3 ? 1 : 0) : 0);
    if (C) h += ',' + (Math.round(C.getX(i) * 12) * 4096 + Math.round(C.getY(i) * 12) * 64 + Math.round(C.getZ(i) * 12)); else if (U) h += ',' + Math.round(U.getX(i) * 14) + ',' + Math.round(U.getY(i) * 14); if (S) h += ',' + Math.round(S.getZ(i) * 2); if (J) h += ',' + J.getX(i);
    const r = map.get(h); if (r === undefined) { map.set(h, i); rep[i] = i; } else rep[i] = r;
  }
  const out = []; for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], c = rep[ix[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const g = new T.BufferGeometry(); for (const q in A) g.setAttribute(q, A[q]); g.setIndex(n > 65535 ? new T.Uint32BufferAttribute(out, 1) : new T.Uint16BufferAttribute(out, 1)); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; return g;
}
export function weniger(geo, ziel) {
  if (!geo.index || geo.index.count / 3 <= ziel) return geo; if (!geo.boundingSphere) geo.computeBoundingSphere(); let z = geo.boundingSphere.radius / 90, g = geo;
  for (let i = 0; i < 9; i++) { g = raster(geo, z); if (g.index.count / 3 <= ziel) break; z *= 1.35; } return g;
}
/* Stufen für Karts und Fahrer: [voll, mittel, fern] */
export function stufen(geo, a, b) { let l = cache.get(geo); if (!l) { l = [geo, weniger(geo, a), weniger(geo, b)]; cache.set(geo, l); } return l; }
const kc = new WeakMap(); export function wenigerK(geo, ziel) { let m = kc.get(geo); if (!m) kc.set(geo, m = new Map()); const k = Math.round(Math.log2(ziel) * 2); if (!m.has(k)) m.set(k, weniger(geo, ziel)); return m.get(k); }
