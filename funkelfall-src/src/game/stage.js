// Buehnen ausserhalb der Level: Titelbild und Weltkarte. Beide benutzen dieselbe Grafik wie das Spiel.
import { build } from '../data/builder.js';
import { LEVELS } from '../data/levels.js';
export const titleLevel = () => build({ id: 'titel', w: 0, puzzle: 'none', de: '', en: '', hub: 1 }, b => { b.disc(7.5).begin(0).deco('muehle', 4.6, 3.4).turn(28).bridge(6).isl(8, 7, { gap: -.3 }).turn(-60).plat(3, 3, { gap: 2, dy: 1 }).plat(3, 3, { gap: 2, dy: 1 }).isl(8, 8, { gap: 2, dy: 1 }).ring(2.4, 10); b.L.portal = { s: 5, u: 0, v: 1.6 }; });
export function mapLevel(w) {
  const l = LEVELS.filter(x => x.w === w); const L = build({ id: 'karte' + w, w, puzzle: 'none', de: '', en: '', hub: 1 }, b => { const T = [0, 38, -52, 44, -40, 50]; l.forEach((x, i) => { if (x.trial) return; if (i) { b.turn(T[i]); b.bridge(3.4, { gap: -.35, ...(w === 3 ? { ice: 1 } : {}) }); } const boss = i === 5; if (boss) b.disc(4.4, i ? { gap: -.35, dy: .0 } : {}); else b.isl(7.4, 6.4, i ? { gap: -.35 } : {}); }); });
  const S = L.solids, isles = S.filter(s => s.k !== 'bridge').map(s => s.i); const a = S[isles[3]]; const ang = a.yaw + 1.9; S.push({ k: 'plat', i: S.length, x: a.x + Math.sin(ang) * 7.6, z: a.z + Math.cos(ang) * 7.6, y: a.y + 1.2, w: 4, d: 4, c: 2, h: .5, yaw: 0, prev: a.i, path: 1 }); isles.push(S.length - 1); L.portal = { s: isles[5], u: 0, v: 2.4 }; L.start = { s: isles[0], v: 0, f: 0 }; L.coins.length = 0; return { L, isles, idx: l.map(x => x.i) };
}
