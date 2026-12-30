import { describe, expect, it } from 'vitest';
import { places } from '../core/core';
import { MINIS, MiniRun, seats, TICK } from './index';

function sim(id: string, seed: number, lv: number[]): { t: number; sc: number[]; max: number } {
  const r = new MiniRun(id, seed, lv);
  let max = 0, n = 0;
  while (!r.over) {
    r.tick([]);
    if (n++ % 30 === 0) { const j = JSON.stringify({ ...r.s, k: 0 }); if (/null|NaN/.test(j)) throw new Error(id + ' kaputter Zustand: ' + j.slice(0, 300)); max = Math.max(max, j.length); }
    r.s.fx.length = 0;
    if (n * TICK > r.def.time + 1) throw new Error('hört nicht auf');
  }
  return { t: r.s.t, sc: r.scores(), max };
}
describe('Minispiele', () => {
  it('genug Auswahl', () => expect(new Set(MINIS.map((m) => m.name)).size).toBeGreaterThanOrEqual(25));
  for (const m of MINIS)
    it(`${m.id}: Computergegner spielen es zu Ende`, () => {
      const N = 40, n = seats(m);
      let t = 0, max = 0, draws = 0, first = 0;
      const wins = [0, 0, 0, 0], diff = [0, 0];
      for (let i = 0; i < N; i++) {
        const r = sim(m.id, i * 31 + 7, Array(n).fill(1) as number[]);
        t += r.t; max = Math.max(max, r.max);
        const p = places(r.sc);
        expect(r.sc.every(Number.isFinite)).toBe(true);
        if (p.every((x) => x === 0)) draws++; else p.forEach((x, j) => x === 0 && wins[j]!++);
        // gut gegen schlecht
        const g = Array.from({ length: n }, (_, j) => (m.type === '2v2' ? (j < 2 ? 2 : 0) : j === 0 ? 2 : 0));
        const q = places(sim(m.id, i * 17 + 3, g).sc);
        if (q[0] === 0 && !q.every((x) => x === 0)) diff[0]!++; else diff[1]!++;
        first++;
      }
      console.log(`${m.id.padEnd(10)} ${(t / N).toFixed(0).padStart(3)} s  Siege ${wins.join('/')}  unentschieden ${draws}  schwer gewinnt ${diff[0]}/${first}  ${max} B`);
    }, 60000);
});
