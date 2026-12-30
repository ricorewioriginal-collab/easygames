// Tagesinsel: aus dem Datum gewuerfelte Strecke, fuer alle Spieler gleich.
import { build } from './builder.js';
export function daySeed(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function daily(date) {
  let s = daySeed('funkelfall' + date) || 1; const R = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, I = (a, b) => a + Math.floor(R() * (b - a + 1)), P = a => a[Math.floor(R() * a.length)], w = I(0, 5), sg = () => R() < .5 ? -1 : 1;
  const foes = [['hopsa', 'hopsa', 'rollo', 'flatter'], ['hopsa', 'dornling', 'spucker', 'flatter'], ['zwick', 'zwick', 'spucker', 'hopsa'], ['frosti', 'hopsa', 'flatter', 'dornling'], ['rollo', 'hopsa', 'dornling', 'spucker'], ['hopsa', 'dornling', 'rollo', 'flatter']][w];
  const seg = [
    b => { for (let i = 0, n = I(2, 4); i < n; i++) b.plat(3, 3, { gap: 2 + R() * .6, dy: R() * .8 }); }, b => { const a = 2 + R(); b.mov(3.2, 3.2, { amp: a, per: 4.4 + R() * 2 }).mov(3.2, 3.2, { amp: a, per: 5, ph: .5 }); }, b => b.crumble(I(3, 5), { gap: 1.8 + R() * .3, dy: R() * .5, zig: R() }), b => b.timed(I(3, 4), { gap: 1.8, dy: R() * .5, per: 5.2, on: 3.8 }),
    b => { const v = .7 + R() * .5; b.disk(3, v, { gap: 2, k: w === 4 ? 'gear' : 'disk' }).disk(3, -v, { gap: 2, dy: .5, k: w === 4 ? 'gear' : 'disk' }); }, b => b.steps(I(3, 5), { rise: .9 + R() * .3, gap: 1.5, zig: 1 + R() * .4 }), b => { const s = sg(); b.spiral(I(4, 6), { turn: 42 * s, rise: 1.1, gap: 1.1 }); }, b => { b.orbit(2.2, 5.4 + R()).orbit(2.2, 5.6, .5); },
    b => { for (let i = 0; i < 3; i++) b.cap(1.7, { gap: 2.4, dy: .7, mv: i % 2 ? { y: .8, per: 4 } : undefined }); }, b => b.bridge(8, { gap: 1.4 }).wind(P(['x', '-x']), 2.6), b => { for (let i = 0; i < 3; i++) b.plat(3, 3, { gap: 2.5, sink: 2.2, dy: .2 }); }, b => { b.updraftIsle(2.2); b._up = 4.6; },
  ];
  const isle = (b, i) => { const dy = b._up || R() * .6; b._up = 0; const W = I(8, 10), D = I(8, 9); b.isl(W, D, { gap: 2.2, dy, ice: w === 3 && R() < .5 ? 1 : undefined }); const k = I(0, 5); if (k === 0) b.bar(2, 3.2, 1.1 * sg()); else if (k === 1) b.laser({ per: 4.4 }); else if (k === 2) b.spikes(-1.6, 0, { per: 3 }).spikes(0, 0, { per: 3 }).spikes(1.6, 0, { per: 3 }); else if (k === 3 && w === 4) b.flame(-1.5, 0).flame(1.5, 0); else b.foe(P(foes), R() * 2 - 1, .6).foe(P(foes), -2 * sg(), 1.6); b.gem(P([-1, 1]) * (W / 2 - 1.9), P([-1, 1]) * 1.2); if (i % 2) b.cp(0, -D / 2 + 1.6); b.coins(-2, D / 2 - 1.4, 2, D / 2 - 1.4, 5); };
  const L = build({ id: 'tag-' + date, w, de: 'Tagesinsel', en: 'Daily Island', puzzle: 'none', day: date }, b => {
    b.isl(10, 9).begin(-2.6).coins(0, 0, 0, 3, 3); let last = -1; const side = [I(0, 1), I(2, 2), I(3, 4)]; let turn = sg(); for (let i = 0; i < 5; i++) { b.turn(turn * I(20, 38)); if (R() < .35) turn = -turn; let k; do k = I(0, seg.length - 1); while (k === last); last = k; seg[k](b); isle(b, i); if (side.includes(i)) b.side(90 * -turn, b => b.plat(3, 3, { gap: 2.8, dy: .8 }).star()); } b.turn(turn * 20).plat(3, 3, { gap: 2.2 }).isl(10, 9, { gap: 2.2, dy: .3 }).ring(2.4, 10);
  });
  return L;
}
