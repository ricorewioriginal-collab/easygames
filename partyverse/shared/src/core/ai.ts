import type { Rng } from '../rng';
import { distance } from '../board/build';
import type { Board } from '../board/types';
import { ITEMS } from './items';
import { crownPrice, isOpen, kindAt, ranking } from './core';
import type { Answer, Ask, GameState, ItemId } from './types';

const VAL: Record<string, number> = { blue: 3, red: -3, item: 5, event: 3, lucky: 7, unlucky: -7, vs: 1, villain: -9, bank: 5, chaos: 1, start: 3 };

/** Entfernung zur Krone (oder zum nächsten ungeöffneten Zelt) */
export function crownDist(s: GameState, b: Board, from: number): number {
  const goals = s.crown !== null ? [s.crown] : s.tents.filter((t) => !t.empty).map((t) => t.node);
  return Math.min(999, ...goals.map((g) => distance(b, from, g, (x, y) => isOpen(s, b, x, y))));
}
/** Computergegner: Entscheidung für eine Frage. „easy“ entscheidet oft aus dem Bauch heraus. */
export function answer(s: GameState, b: Board, ask: Ask, rng: Rng): Answer {
  const p = s.players[ask.p]!;
  const dumb = rng.chance(p.difficulty === 'easy' ? 0.5 : p.difficulty === 'normal' ? 0.15 : 0);
  const rank = ranking(s).filter((x) => x !== p.id);
  const pick = (i: number): Answer => ({ k: 'pick', i });
  switch (ask.k) {
    case 'turn': {
      const d = crownDist(s, b, p.pos), rich = p.coins >= crownPrice(s, p);
      const has = (i: ItemId): number => p.items.indexOf(i);
      const use = (i: ItemId): Answer => ({ k: 'item', i: has(i) });
      if (p.items.length && !dumb) {
        if (rich && has('portal') >= 0 && d > 4) return use('portal');
        if (rich && d <= 10 && d > 5 && has('wunsch') >= 0) return use('wunsch');
        if (rich && d > 6 && has('dreifach') >= 0) return use('dreifach');
        if (rich && d > 4 && has('doppel') >= 0) return use('doppel');
        if (rich && d > 5 && has('brause') >= 0) return use('brause');
        if (has('schild') >= 0 && !p.shield && p.coins > 14) return use('schild');
        if (has('glocke') >= 0) return use('glocke');
        if (has('handschuh') >= 0 && p.coins >= 5 && s.order.some((o) => o !== p.id && s.players[o]!.coins >= 8)) return use('handschuh');
        if (has('magnet') >= 0 && !rich && d > 12) return use('magnet');
        if (has('kleber') >= 0) return use('kleber');
        if (has('falle') >= 0 && !s.traps.some((t) => t.node === p.pos)) return use('falle');
        if (has('tausch') >= 0 && d > 18) return use('tausch');
        if (p.items.length >= 3 && has('brause') >= 0) return use('brause');
        if (p.items.length >= 3 && has('doppel') >= 0) return use('doppel');
      }
      // eigener Würfel, wenn die Krone damit eher zu erreichen ist
      const avgHit = (f: number[]): number => f.filter((x) => x >= d).length / f.length;
      return { k: 'roll', own: rich && d <= 10 ? avgHit(ask.die) > (11 - d) / 10 : rng.chance(0.3) };
    }
    case 'path': {
      if (dumb) return pick(rng.int(ask.options.length));
      const want = p.coins + 6 >= crownPrice(s, p);
      const score = ask.options.map((n, i) => {
        let v = -ask.cost[i]! * 0.6 - (want ? 1.2 : 0.35) * crownDist(s, b, n);
        // erwarteter Wert des Zielfelds
        let c = n, left = ask.left - 1;
        while (left > 0) { c = b.nodes[c]!.next[0]!; left--; }
        v += (VAL[kindAt(s, b, c)] ?? 0) * 0.5;
        return v;
      });
      return pick(score.indexOf(Math.max(...score)));
    }
    case 'crown': return pick(1);
    case 'shop': {
      const spare = p.coins - (crownDist(s, b, p.pos) < 9 ? crownPrice(s, p) : 0);
      const ok = ask.offers.map((o, i) => ({ ...o, i })).filter((o) => o.price <= spare);
      if (!ok.length) return pick(-1);
      return pick((dumb ? rng.pick(ok) : ok.reduce((x, y) => (ITEMS[y.item].price > ITEMS[x.item].price ? y : x))).i);
    }
    case 'ghost': {
      const T = ask.targets.map((t) => s.players[t]!);
      const c = T.filter((t) => t.crowns > 0);
      if (p.coins >= ask.crownCost && c.length && !dumb) return { k: 'ghost', crown: true, target: rank.find((x) => c.some((t) => t.id === x))! };
      const m = T.filter((t) => t.coins > 0);
      if (!m.length) return null;
      return { k: 'ghost', crown: false, target: (dumb ? rng.pick(m) : m.reduce((x, y) => (y.coins > x.coins ? y : x))).id };
    }
    case 'target': {
      if (dumb) return pick(rng.int(ask.targets.length));
      return pick(ask.targets.indexOf(rank.find((x) => ask.targets.includes(x))!));
    }
    case 'number': {
      const d = crownDist(s, b, p.pos);
      return pick(d >= 1 && d <= 10 ? d : 10);
    }
    case 'station': {
      const here = crownDist(s, b, p.pos);
      const ds = ask.to.map((n) => crownDist(s, b, n));
      const m = Math.min(...ds);
      return pick(p.coins >= crownPrice(s, p) + 5 && m + 3 < here ? ds.indexOf(m) : -1);
    }
  }
}
