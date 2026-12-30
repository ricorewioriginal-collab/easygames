import { describe, expect, it } from 'vitest';
import { Rng } from '../rng';
import { BOARDS } from '../board/boards';
import { distance, getBoard } from '../board/build';
import { answer } from './ai';
import { Game, places, type MiniPool, type SaveData } from './core';
import type { Difficulty, GameConfig } from './types';

const POOL: MiniPool = [
  { id: 'a', type: 'ffa' }, { id: 'b', type: 'ffa' }, { id: 'c', type: '2v2' }, { id: 'd', type: '1v3' }, { id: 'e', type: 'duel' }, { id: 'f', type: 'boss' },
];
const CH = ['pip', 'brumm', 'lumi', 'zapp'] as const;
const cfg = (boardId: string, rounds: number, diff: Difficulty[] = ['normal', 'normal', 'normal', 'normal']): GameConfig => ({
  boardId, rounds, bonus: true, players: CH.map((c, i) => ({ id: 'p' + i, name: c, character: c, kind: 'bot', difficulty: diff[i]! })),
});
function play(c: GameConfig, seed: number, load?: SaveData, stopAt = 1e9): { g: Game; evs: string[] } {
  const g = new Game(c, seed, POOL, load);
  const rng = new Rng(seed ^ 77);
  const run = g.run();
  const evs: string[] = [];
  let r = run.next();
  let n = 0;
  while (!r.done) {
    if (++n > 20000) throw new Error('Endlosschleife');
    const st = r.value;
    for (const p of Object.values(g.state.players)) {
      if (p.coins < 0 || p.crowns < 0 || p.items.length > 3 || !Number.isFinite(p.coins)) throw new Error('Zustand kaputt');
    }
    if ('ev' in st) {
      evs.push(JSON.stringify(st.ev));
      if (st.ev.t === 'round' && g.state.round >= stopAt) break;
      r = run.next(null);
    } else if ('ask' in st) r = run.next(answer(g.state, g.board, st.ask, rng));
    else r = run.next(st.mini.ids.map(() => rng.next()));
  }
  return { g, evs };
}

describe('Bretter', () => {
  for (const d of BOARDS)
    it(`${d.id}: zusammenhängend, Kronen erreichbar`, () => {
      const b = getBoard(d.id);
      expect(b.sites.length).toBeGreaterThanOrEqual(5);
      for (const n of b.nodes) {
        expect(n.next.length, `${n.id}`).toBeGreaterThan(0);
        for (const k of b.sites) expect(distance(b, n.id, k)).toBeLessThan(80);
      }
      for (const x of b.nodes) for (const y of b.nodes) if (x.id < y.id) expect(Math.hypot(x.x - y.x, x.z - y.z)).toBeGreaterThan(2.6);
    });
});
describe('Partyspiel', () => {
  for (const d of BOARDS)
    it(`${d.id}: läuft durch, Kronen werden gekauft`, () => {
      let crowns = 0;
      const seen = new Set<string>();
      for (let i = 0; i < 25; i++) {
        const { g, evs } = play(cfg(d.id, 10), 1000 + i);
        const end = JSON.parse(evs.at(-1)!);
        expect(end.t).toBe('end');
        for (const e of evs) { const v = JSON.parse(e); seen.add(v.t === 'board' ? 'board:' + v.id : v.t); if (v.t === 'crown' && v.d > 0) crowns++; }
        expect(g.state.round).toBe(10);
      }
      console.log(d.id, 'gekaufte Kronen je Partie', crowns / 25, [...seen].filter((x) => x.startsWith('board')).join(' '));
      expect(crowns / 25).toBeGreaterThan(2);
    });
  it('Fortsetzen ergibt dieselbe Lage', () => {
    const { g } = play(cfg('nova', 10), 5, undefined, 6);
    const save = JSON.parse(JSON.stringify(g.saved)) as SaveData;
    const g2 = new Game(save.cfg, 1, POOL, save);
    expect(g2.state).toEqual(save.state);
    expect(play(save.cfg, 5, save).evs.at(-1)).toContain('"end"');
  });
  it('gleicher Startwert, gleiches Spiel', () => {
    expect(play(cfg('paradox', 5), 9).evs).toEqual(play(cfg('paradox', 5), 9).evs);
  });
  it('schwere Gegner gewinnen öfter', () => {
    let hard = 0;
    for (let i = 0; i < 120; i++) {
      const { evs } = play(cfg(BOARDS[i % 6]!.id, 15, ['hard', 'easy', 'easy', 'easy']), i);
      if (JSON.parse(evs.at(-1)!).rank[0] === 'p0') hard++;
    }
    console.log('schwer gewinnt', hard / 120);
    expect(hard / 120).toBeGreaterThan(0.25);
  });
  it('Plätze teilen sich bei Gleichstand', () => expect(places([3, 5, 5, 1])).toEqual([2, 0, 0, 3]));
});
