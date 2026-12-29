// Vereinfachtes Netz für entfernte Figuren: Eckpunkte je Rasterzelle zusammenfassen, nur neue Dreiecksliste (gleiche Eckpunkte)
import { THREE } from './three.js';
export function lodGeometry(geo, cell = 0.05) {
  if (geo.userData.lod) return geo.userData.lod;
  const P = geo.attributes.position, S = geo.attributes.skinIndex, map = new Map(), rep = new Uint32Array(P.count), I = geo.index.array, out = [];
  for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) / cell) + ',' + Math.round(P.getY(i) / cell) + ',' + Math.round(P.getZ(i) / cell) + ',' + (S ? S.getX(i) : 0); if (!map.has(k)) map.set(k, i); rep[i] = map.get(k); }
  for (let i = 0; i < I.length; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(out); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData.shared = true; return (geo.userData.lod = g);
}
