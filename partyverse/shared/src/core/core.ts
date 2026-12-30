import { Rng } from '../rng';
import { getBoard, isPass } from '../board/build';
import type { Board } from '../board/types';
import { BUDDIES, BUDDY_IDS, ITEMS, ITEM_IDS, OWN_DICE } from './items';
import type { Answer, Ask, Ev, GameConfig, GameState, ItemId, MiniKind, MiniReq, PlayerState, SpaceKind, Step } from './types';
import { CROWN_PRICE, GHOST_CROWN, MAX_ITEMS, START_COINS } from './types';

export type MiniType = 'ffa' | '2v2' | '1v3' | 'duel' | 'boss';
export type MiniPool = Array<{ id: string; type: MiniType }>;
export type Flow<R = void> = Generator<Step, R, Answer | number[]>;

export interface SaveData {
  v: 2;
  cfg: GameConfig;
  state: GameState;
  rng: number;
  real: number;
  recent: string[];
}

const D10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const NOTE = { glued: 'Festgeklebt!' };
/** Belohnung nach Platz */
export const REWARD = [10, 6, 3, 0];
export const BOSS_REWARD = [15, 10, 6, 3];
export const lastRoundsFor = (rounds: number): number => (rounds <= 5 ? 2 : rounds <= 10 ? 3 : 5);

/** Platzierung aus Punkten (höher = besser, Gleichstand teilt den Platz; 0 = Erster) */
export function places(scores: number[]): number[] {
  return scores.map((s) => scores.filter((o) => o > s + 1e-9).length);
}
export function ranking(s: GameState): string[] {
  return s.order.slice().sort((a, b) => {
    const A = s.players[a]!, B = s.players[b]!;
    return B.crowns - A.crowns || B.coins - A.coins || s.order.indexOf(a) - s.order.indexOf(b);
  });
}
/** Preis der Krone für einen Spieler */
export function crownPrice(s: GameState, p: PlayerState): number {
  let n = s.price;
  if (s.finalFx === 'rabatt') n = Math.max(5, n - 10);
  return p.buddy?.id === 'frosti' ? Math.ceil(n / 2) : n;
}
export const kindAt = (s: GameState, b: Board, n: number): SpaceKind => s.kinds[n] ?? b.nodes[n]!.kind;
export const spaceColor = (k: SpaceKind): PlayerState['color'] => (k === 'blue' || k === 'item' || k === 'lucky' || k === 'bank' || k === 'start' ? 'blue' : k === 'red' || k === 'unlucky' || k === 'villain' ? 'red' : 'green');
/** Ist der Weg von a nach b gerade begehbar? */
export function isOpen(s: GameState, b: Board, from: number, to: number): boolean {
  if (b.def.id !== 'wurzelwild') return true;
  const seg = b.nodes[to]!.seg;
  if (b.nodes[from]!.seg === seg) return true;
  return !(seg === 'wurzelA' && s.g.a !== 0) && !(seg === 'wurzelB' && s.g.a !== 1);
}
/** Plattform eines Feldes (Nova Nexus), −1 = Kern */
export function platformOf(b: Board, n: number): number {
  const N = b.nodes[n]!;
  const m = /^p(\d)$/.exec(N.seg);
  if (m) return +m[1]!;
  if (N.seg === 'kern' || Math.hypot(N.x, N.z) < 10) return -1;
  return Math.abs(N.z) > Math.abs(N.x) ? (N.z < 0 ? 0 : 2) : N.x > 0 ? 1 : 3;
}

export class Game {
  readonly board: Board;
  readonly rng: Rng;
  state: GameState;
  /** Zelt mit der Krone – nur der Gastgeber kennt es */
  private real = -1;
  private recent: string[] = [];
  /** Stand am Anfang der laufenden Runde (Fortsetzen) */
  saved: SaveData | null = null;

  constructor(readonly cfg: GameConfig, seed: number, readonly pool: MiniPool, load?: SaveData) {
    this.board = getBoard(cfg.boardId);
    this.rng = new Rng(load ? load.rng : seed);
    if (load) {
      this.state = structuredClone(load.state);
      this.real = load.real;
      this.recent = load.recent.slice();
      return;
    }
    const players: Record<string, PlayerState> = {};
    for (const p of cfg.players)
      players[p.id] = {
        id: p.id, name: p.name, character: p.character, kind: p.kind, difficulty: p.difficulty ?? 'normal',
        pos: this.board.start, coins: START_COINS, crowns: 0, items: [], color: 'none', buddy: null, shield: false, glued: false,
        stats: { miniWins: 0, miniCoins: 0, events: 0, steps: 0, items: 0, spent: 0, bad: 0, maxCoins: START_COINS },
      };
    this.state = {
      boardId: cfg.boardId, round: 0, rounds: cfg.rounds, bonus: cfg.bonus, order: cfg.players.map((p) => p.id), cur: cfg.players[0]!.id, players,
      crown: null, price: CROWN_PRICE, tents: [], traps: [], buddyAt: null, kinds: {}, bank: 0, g: { a: 0, b: 0 }, final: false, finalFx: '', lastRounds: lastRoundsFor(cfg.rounds),
    };
  }

  // ───── Ablauf ─────
  *run(): Flow {
    const s = this.state, b = this.board;
    if (s.round === 0) {
      yield { ev: { t: 'intro' } };
      const vals = this.rng.shuffle(D10);
      const rolls: Record<string, number> = {};
      s.order.forEach((id, i) => (rolls[id] = vals[i]!));
      s.order.sort((x, y) => rolls[y]! - rolls[x]!);
      s.cur = s.order[0]!;
      if (b.def.id === 'funkinsel') s.g.a = 4;
      if (b.def.id === 'nova') s.g = { a: 1, b: -1 };
      if (b.def.id === 'paradox') s.g.a = this.rng.pick([10, 20, 30]);
      yield { ev: { t: 'order', rolls } };
      yield* this.placeCrown();
      s.round = 1;
    }
    for (; s.round <= s.rounds; s.round++) {
      s.cur = s.order[0]!;
      this.saved = { v: 2, cfg: this.cfg, state: structuredClone(s), rng: this.rng.state, real: this.real, recent: this.recent.slice() };
      yield { ev: { t: 'round' } };
      yield* this.roundStart();
      for (const id of s.order) {
        s.cur = id;
        yield { ev: { t: 'turn', p: id } };
        yield* this.turn(s.players[id]!);
      }
      yield* this.roundEnd();
    }
    s.round = s.rounds;
    yield* this.ending();
  }

  private get all(): PlayerState[] {
    return this.state.order.map((id) => this.state.players[id]!);
  }
  private others(p: PlayerState): PlayerState[] {
    return this.all.filter((o) => o !== p);
  }

  // ───── Runden ─────
  private *roundStart(): Flow {
    const s = this.state, b = this.board, r = this.rng;
    if (!s.final && s.round === s.rounds - s.lastRounds + 1) {
      s.final = true;
      const last = ranking(s).at(-1)!;
      yield { ev: { t: 'final', p: last } };
      const fx = ['doppelt', 'stoer', 'rabatt', 'segen'] as const;
      const hit = r.int(4);
      s.finalFx = fx[hit]!;
      yield { ev: { t: 'wheel', p: last, title: 'Endspurt-Rad', opts: ['Minispiele zahlen doppelt', 'Störfunk überall', 'Kronen 10 billiger', '20 Glimmer für dich'], hit, tone: 'chaos' } };
      if (s.finalFx === 'stoer') for (const n of b.nodes) if (n.kind === 'red') s.kinds[n.id] = 'villain';
      if (s.finalFx === 'segen') yield* this.coins(s.players[last]!, 20);
    }
    switch (b.def.id) {
      case 'wurzelwild':
        s.g.a = s.round % 2;
        yield { ev: { t: 'board', id: 'wurzeln', text: s.g.a === 0 ? 'Opa Knorr hebt die linke Wurzel – der Weg in die Mitte ist frei!' : 'Opa Knorr legt die rechte Wurzel um – die linke Brücke ist zu.' } };
        break;
      case 'funkinsel': {
        if (s.g.b > 0 && --s.g.b === 0) {
          for (const n of b.nodes) if (s.kinds[n.id] === 'red') delete s.kinds[n.id];
          yield { ev: { t: 'board', id: 'lavaweg', text: 'Die Lava ist abgekühlt.' } };
        }
        if (--s.g.a <= 0) {
          s.g = { a: 4, b: 2 };
          const top = new Set(b.segs['gipfel']);
          for (const n of b.nodes) if (n.kind === 'blue' && (top.has(n.id) || r.chance(0.35))) s.kinds[n.id] = 'red';
          yield { ev: { t: 'board', id: 'ausbruch', text: 'Der Vulkan bricht aus! Lava färbt Felder rot.', nodes: Object.keys(s.kinds).map(Number) } };
          for (const p of this.all) if (top.has(p.pos) || p.pos === b.named['G'] || p.pos === b.named['H']) yield* this.port(p, b.start, 'vulkan');
        } else if (s.g.a === 1) yield { ev: { t: 'board', id: 'brodeln', text: 'Der Vulkan brodelt – nächste Runde kracht es!' } };
        break;
      }
      case 'nova':
        s.g.a = (s.round % 3) + 1;
        if (s.round % 2 === 0) {
          s.g.b = r.int(4);
          yield { ev: { t: 'board', id: 'meteorwarnung', text: 'Meteoralarm! Die markierte Plattform wird am Ende der Runde getroffen.', nodes: this.platform(s.g.b) } };
        }
        break;
      case 'paradox':
        s.price = s.g.a;
        s.g.a = r.pick([10, 20, 30].filter((x) => x !== s.price));
        yield { ev: { t: 'board', id: 'kurs', text: `Kronenkurs heute: ${s.price} Glimmer. Morgen: ${s.g.a}.` } };
        break;
    }
    if (!s.buddyAt && !s.final && s.round >= 3 && (s.round - 3) % 4 === 0 && s.round < s.rounds) {
      const free = b.nodes.filter((n) => n.kind === 'blue' && n.id !== s.crown && !s.tents.some((t) => t.node === n.id) && this.all.every((p) => p.pos !== n.id));
      s.buddyAt = { node: r.pick(free).id, id: r.pick(BUDDY_IDS.filter((x) => this.all.every((p) => p.buddy?.id !== x))) };
      yield { ev: { t: 'buddyNew', ...s.buddyAt } };
    }
  }
  private platform(i: number): number[] {
    return this.board.nodes.filter((n) => platformOf(this.board, n.id) === i).map((n) => n.id);
  }
  private *roundEnd(): Flow {
    const s = this.state;
    const boss = s.rounds > 5 && s.round === s.rounds - s.lastRounds;
    if (boss) yield* this.mini('boss', this.pickMini('boss'), s.order.slice(), null, 0);
    else yield* this.roundMini();
    if (this.board.def.id === 'nova' && s.g.b >= 0) {
      const nodes = this.platform(s.g.b);
      s.g.b = -1;
      yield { ev: { t: 'board', id: 'meteor', text: 'Einschlag!', nodes } };
      for (const p of this.all)
        if (nodes.includes(p.pos)) {
          yield* this.coins(p, -10, 'Meteor');
          yield* this.port(p, this.board.start, 'knall');
        }
    }
  }
  private pickMini(type: MiniType): string {
    const c = this.pool.filter((m) => m.type === type);
    if (!c.length) throw new Error('Kein Minispiel vom Typ ' + type);
    const fresh = c.filter((m) => !this.recent.includes(m.id));
    // sind alle gespielt, kommt das am längsten zurückliegende dran
    const id = fresh.length ? this.rng.pick(fresh).id : this.recent.find((x) => c.some((m) => m.id === x))!;
    this.recent = this.recent.filter((x) => x !== id);
    this.recent.push(id);
    return id;
  }
  private *roundMini(): Flow {
    const s = this.state;
    const col = s.order.map((id) => {
      const p = s.players[id]!;
      if (p.color !== 'blue' && p.color !== 'red') p.color = this.rng.chance(0.5) ? 'blue' : 'red';
      return p.color;
    });
    const B = s.order.filter((_, i) => col[i] === 'blue'), R = s.order.filter((_, i) => col[i] === 'red');
    if (B.length === 2) yield* this.mini('round', this.pickMini('2v2'), [...B, ...R], [[0, 1], [2, 3]], 0);
    else if (B.length === 1 || R.length === 1) {
      const [solo, trio] = B.length === 1 ? [B, R] : [R, B];
      yield* this.mini('round', this.pickMini('1v3'), [...solo, ...trio], [[0], [1, 2, 3]], 0);
    } else yield* this.mini('round', this.pickMini('ffa'), s.order.slice(), null, 0);
  }

  /** Spielt ein Minispiel und verteilt die Belohnung; gibt die Plätze zurück. */
  private *mini(kind: MiniKind, id: string, ids: string[], teams: number[][] | null, stake: number): Flow<number[]> {
    const s = this.state;
    const req: MiniReq = { id, kind, ids, teams, seed: this.rng.int(2 ** 31), stake };
    const scores = (yield { mini: req }) as number[];
    const pl = places(ids.map((_, i) => scores?.[i] ?? 0));
    const P = ids.map((x) => s.players[x]!);
    let gain = pl.map(() => 0);
    const mul = kind === 'round' && s.finalFx === 'doppelt' ? 2 : 1;
    if (kind === 'round' || kind === 'boss') {
      if (teams) {
        const draw = pl.every((x) => x === 0);
        gain = pl.map((x, i) => (draw ? 5 : x > 0 ? 0 : teams[0]!.length === 1 && i === 0 ? 15 : 10) * mul);
      } else gain = pl.map((x) => (kind === 'boss' ? BOSS_REWARD : REWARD)[x]! * mul);
    } else if (kind === 'vs') {
      const pot = P.map((p) => Math.min(stake, p.coins));
      const sum = pot.reduce((a, c) => a + c, 0);
      const share = [0.6, 0.3, 0.1, 0];
      gain = pl.map((x) => {
        const same = pl.filter((y) => y === x).length;
        let w = 0;
        for (let k = x; k < x + same; k++) w += share[k] ?? 0;
        return Math.floor((sum * w) / same);
      });
      const rest = sum - gain.reduce((a, c) => a + c, 0);
      gain[pl.indexOf(0)]! += rest;
      gain = gain.map((g, i) => g - pot[i]!);
    } else if (kind === 'duel') {
      const w = pl[0] === pl[1] ? -1 : pl.indexOf(0);
      if (w >= 0) {
        const n = Math.min(stake, P[1 - w]!.coins);
        gain[w] = n;
        gain[1 - w] = -n;
      }
    }
    P.forEach((p, i) => {
      p.coins = Math.max(0, p.coins + gain[i]!);
      p.stats.maxCoins = Math.max(p.stats.maxCoins, p.coins);
      if (pl[i] === 0 && !pl.every((x) => x === 0)) p.stats.miniWins++;
      if (gain[i]! > 0) p.stats.miniCoins += gain[i]!;
    });
    yield { ev: { t: 'miniResult', kind, ids, places: pl, gain } };
    return pl;
  }

  // ───── Hilfen ─────
  private *coins(p: PlayerState, d: number, why?: string): Flow {
    if (d < 0) d = -Math.min(p.coins, -d);
    p.coins += d;
    p.stats.maxCoins = Math.max(p.stats.maxCoins, p.coins);
    const ev: Ev = { t: 'coins', p: p.id, d };
    if (why) ev.why = why;
    yield { ev };
  }
  private *steal(from: PlayerState, to: PlayerState, n: number, why: string): Flow {
    n = Math.min(n, from.coins);
    if (n <= 0) return;
    from.coins -= n;
    to.coins += n;
    to.stats.maxCoins = Math.max(to.stats.maxCoins, to.coins);
    yield { ev: { t: 'steal', from: from.id, to: to.id, n, why } };
  }
  private *shielded(p: PlayerState): Flow<boolean> {
    if (!p.shield) return false;
    p.shield = false;
    yield { ev: { t: 'use', p: p.id, item: 'schild' } };
    return true;
  }
  private *give(p: PlayerState, item: ItemId, why: string): Flow {
    if (p.items.length >= MAX_ITEMS) return yield* this.coins(p, 5, 'Tasche voll');
    p.items.push(item);
    yield { ev: { t: 'item', p: p.id, item, why } };
  }
  private randomItem(): ItemId {
    const sum = ITEM_IDS.reduce((a, i) => a + ITEMS[i].w, 0);
    let x = this.rng.next() * sum;
    for (const i of ITEM_IDS) if ((x -= ITEMS[i].w) < 0) return i;
    return 'brause';
  }
  private *port(p: PlayerState, to: number, how: string): Flow {
    p.pos = to;
    yield { ev: { t: 'port', p: p.id, to, how } };
  }
  private *wheel(p: PlayerState, title: string, opts: string[], weights: number[], tone: 'gut' | 'schlecht' | 'chaos' | 'stoer'): Flow<number> {
    let x = this.rng.next() * weights.reduce((a, c) => a + c, 0), hit = 0;
    for (let i = 0; i < weights.length; i++) if ((x -= weights[i]!) < 0) { hit = i; break; }
    yield { ev: { t: 'wheel', p: p.id, title, opts, hit, tone } };
    return hit;
  }
  private *placeCrown(): Flow {
    const s = this.state, b = this.board, r = this.rng;
    if (b.def.crown === 'tents') {
      s.tents = r.shuffle(b.sites).slice(0, 3).map((node) => ({ node, empty: false }));
      this.real = r.pick(s.tents).node;
      s.crown = null;
      yield { ev: { t: 'crownMove', node: -1 } };
      return;
    }
    const old = s.crown;
    // nicht direkt vor jemandes Nase
    const far = b.sites.filter((n) => n !== old && this.all.every((p) => Math.hypot(b.nodes[p.pos]!.x - b.nodes[n]!.x, b.nodes[p.pos]!.z - b.nodes[n]!.z) > 9));
    s.crown = r.pick(far.length ? far : b.sites.filter((n) => n !== old));
    yield { ev: { t: 'crownMove', node: s.crown } };
  }
  private *ask(a: Ask): Flow<Answer> {
    return (yield { ask: a }) as Answer;
  }
  private *pick(a: Ask, n: number, none = false): Flow<number> {
    const r = yield* this.ask(a);
    const i = r && r.k === 'pick' && Number.isInteger(r.i) ? r.i : none ? -1 : 0;
    return i >= 0 && i < n ? i : none ? -1 : 0;
  }

  // ───── Zug ─────
  private *turn(p: PlayerState): Flow {
    const r = this.rng;
    if (p.buddy) {
      if (p.buddy.turns <= 0) {
        const id = p.buddy.id;
        p.buddy = null;
        yield { ev: { t: 'buddyBye', p: p.id, id } };
      } else {
        p.buddy.turns--;
        if (p.buddy.id === 'blechi') yield* this.coins(p, 5, BUDDIES.blechi.name);
        if (p.buddy.id === 'morchel') yield* this.give(p, this.randomItem(), BUDDIES.morchel.name);
      }
    }
    const mod = { plus: 0, n: 1, fixed: 0 };
    const own = OWN_DICE[p.character]!.faces;
    let used = false, useOwn = false;
    for (;;) {
      const a = yield* this.ask({ k: 'turn', p: p.id, die: own });
      if (a && a.k === 'item' && !used && p.items[a.i] && !ITEMS[p.items[a.i]!].passive) {
        const item = p.items[a.i]!;
        const ok = yield* this.use(p, item, a.i, mod);
        if (ok) used = true;
        if (item === 'portal' && ok) return yield* this.afterPortal(p);
        continue;
      }
      useOwn = !!a && a.k === 'roll' && a.own;
      break;
    }
    const dice: number[] = [];
    const faces = p.glued ? [1, 2, 3] : useOwn ? own : D10;
    for (let i = 0; i < mod.n; i++) dice.push(mod.fixed || r.pick(faces));
    const buddy = p.buddy?.id === 'summi' ? r.range(1, 4) : 0;
    const plus = mod.plus + buddy;
    const total = dice.reduce((x, y) => x + y, 0) + plus;
    const ev: Ev = { t: 'dice', p: p.id, dice, plus, total, own: useOwn && !p.glued };
    if (p.glued) ev.note = NOTE.glued;
    p.glued = false;
    yield { ev };
    const eq = dice.length > 1 ? Math.max(...dice.map((d) => dice.filter((x) => x === d).length)) : 1;
    if (eq === 2) yield* this.coins(p, dice.length === 3 ? 20 : 10, 'Pasch');
    if (eq === 3) yield* this.coins(p, 30, 'Drilling');
    yield* this.walk(p, total);
    yield* this.land(p);
  }
  private *afterPortal(p: PlayerState): Flow {
    yield* this.offerCrown(p);
    yield* this.land(p);
  }

  private *use(p: PlayerState, item: ItemId, i: number, mod: { plus: number; n: number; fixed: number }): Flow<boolean> {
    const s = this.state, r = this.rng;
    const spend = (): void => {
      p.items.splice(i, 1);
      p.stats.items++;
    };
    const target = function* (g: Game, list: PlayerState[]): Flow<PlayerState> {
      return list[yield* g.pick({ k: 'target', p: p.id, why: item, targets: list.map((o) => o.id) }, list.length)]!;
    };
    const ev = (t?: PlayerState): Step => ({ ev: t ? { t: 'use', p: p.id, item, target: t.id } : { t: 'use', p: p.id, item } });
    switch (item) {
      case 'brause': spend(); mod.plus += 5; yield ev(); return true;
      case 'doppel': spend(); mod.n = 2; yield ev(); return true;
      case 'dreifach': spend(); mod.n = 3; yield ev(); return true;
      case 'wunsch': {
        const n = yield* this.pick({ k: 'number', p: p.id }, 11);
        spend(); mod.fixed = Math.max(1, n); yield ev(); return true;
      }
      case 'kleber': {
        const t = yield* target(this, this.others(p));
        spend(); t.glued = true; yield ev(t); return true;
      }
      case 'portal': {
        const goal = s.crown ?? r.pick(s.tents.filter((t) => !t.empty)).node;
        spend(); yield ev(); yield* this.port(p, goal, 'portal'); return true;
      }
      case 'tausch': {
        const t = r.pick(this.others(p));
        spend(); [p.pos, t.pos] = [t.pos, p.pos];
        yield ev(t);
        yield { ev: { t: 'swap', a: p.id, b: t.id } };
        return true;
      }
      case 'falle':
        if (s.traps.some((t) => t.node === p.pos)) return false;
        spend(); s.traps.push({ node: p.pos, owner: p.id }); yield ev(); return true;
      case 'handschuh': {
        const list = this.others(p).filter((o) => o.coins > 0);
        if (!list.length || p.coins < 1) return false;
        const t = yield* target(this, list);
        spend(); yield ev(t); yield* this.duel(p, t); return true;
      }
      case 'glocke': spend(); yield ev(); yield* this.ghost(p); return true;
      case 'magnet': spend(); yield ev(); yield* this.placeCrown(); return true;
      case 'schild': spend(); p.shield = true; yield ev(); return true;
      default: return false;
    }
  }
  private *duel(p: PlayerState, t: PlayerState): Flow {
    const stake = Math.min(15, Math.max(5, Math.min(p.coins, t.coins)));
    yield* this.mini('duel', this.pickMini('duel'), [p.id, t.id], null, stake);
  }

  private *walk(p: PlayerState, total: number): Flow {
    const s = this.state, b = this.board;
    let left = total, path: number[] = [];
    const flush = function* (): Flow {
      if (!path.length) return;
      const ev: Ev = { t: 'walk', p: p.id, path, left };
      path = [];
      yield { ev };
    };
    while (left > 0) {
      const here = b.nodes[p.pos]!;
      let next = here.next.filter((n) => isOpen(s, b, p.pos, n));
      if (next.length > 1) {
        const key = p.items.includes('schluessel');
        const cost = next.map((n) => (b.nodes[n]!.kind === 'gate' ? (key ? 0 : 5) : 0));
        const ok = next.map((_, i) => cost[i]! <= p.coins);
        next = next.filter((_, i) => ok[i]);
        if (next.length > 1) {
          yield* flush();
          const c = cost.filter((_, i) => ok[i]);
          next = [next[yield* this.pick({ k: 'path', p: p.id, options: next, left, cost: c }, next.length)]!];
        }
      }
      const to = next[0]!;
      p.pos = to;
      path.push(to);
      const kind = b.nodes[to]!.kind;
      if (!isPass(kind)) {
        left--;
        p.stats.steps++;
      }
      const last = left === 0 && !isPass(kind);
      if (kind === 'gate') {
        yield* flush();
        const k = p.items.indexOf('schluessel');
        if (k >= 0) {
          p.items.splice(k, 1);
          p.stats.items++;
          yield { ev: { t: 'use', p: p.id, item: 'schluessel' } };
        } else {
          p.stats.spent += 5;
          yield* this.coins(p, -5, 'Tor');
        }
      } else if (kind === 'shop') {
        yield* flush();
        yield* this.shop(p);
      } else if (kind === 'ghost') {
        yield* flush();
        yield { ev: { t: 'ghost', p: p.id } };
        yield* this.ghost(p);
      } else if (kind === 'station') {
        yield* flush();
        yield* this.station(p);
      } else if (kind === 'bank' && !last) {
        const n = Math.min(3, p.coins);
        if (n) {
          yield* flush();
          s.bank += n;
          yield* this.coins(p, -n, 'Bank');
        }
      }
      if (to === s.crown || s.tents.some((t) => t.node === to && !t.empty)) {
        yield* flush();
        yield* this.offerCrown(p);
      }
      if (s.buddyAt?.node === to) {
        yield* flush();
        yield* this.showdown();
      }
      if (p.buddy?.id === 'funki' && !last)
        for (const o of this.others(p))
          if (o.pos === to && o.coins > 0) {
            yield* flush();
            if (!(yield* this.shielded(o))) yield* this.steal(o, p, 4, BUDDIES.funki.name);
          }
    }
    yield* flush();
  }

  private *offerCrown(p: PlayerState): Flow {
    const s = this.state, b = this.board;
    const price = crownPrice(s, p);
    if (p.coins < price) {
      yield { ev: { t: 'say', who: 'host', text: `Eine Krone kostet ${price} Glimmer. Dir fehlen noch ${price - p.coins}!` } };
      return;
    }
    if ((yield* this.pick({ k: 'crown', p: p.id, price }, 2)) !== 1) return;
    const tent = s.tents.find((t) => t.node === p.pos);
    if (tent) {
      const real = tent.node === this.real;
      if (!real) {
        tent.empty = true;
        yield { ev: { t: 'tent', p: p.id, node: tent.node, real } };
        yield* this.coins(p, -5, 'Eintritt');
        return;
      }
      yield { ev: { t: 'tent', p: p.id, node: tent.node, real } };
    }
    p.coins -= price;
    p.stats.spent += price;
    p.crowns++;
    yield { ev: { t: 'crown', p: p.id, d: 1, why: 'gekauft' } };
    if (b.def.id === 'prismara' && b.nodes[p.pos]!.y > 5) yield* this.coins(p, 10, 'Gipfelbonus');
    yield* this.placeCrown();
  }

  private *shop(p: PlayerState): Flow {
    if (p.items.length >= MAX_ITEMS || p.coins < 3) {
      yield { ev: { t: 'say', who: 'host', text: p.coins < 3 ? 'Ohne Glimmer kein Einkauf. Komm bald wieder!' : 'Deine Tasche ist voll. Benutz erst etwas!' } };
      return;
    }
    const set = new Set<ItemId>();
    while (set.size < 4) set.add(this.randomItem());
    const offers = [...set].map((item) => ({ item, price: ITEMS[item].price })).sort((x, y) => x.price - y.price);
    const i = yield* this.pick({ k: 'shop', p: p.id, offers }, offers.length, true);
    const o = offers[i];
    if (!o || o.price > p.coins) return;
    p.stats.spent += o.price;
    yield* this.coins(p, -o.price, 'Laden');
    yield* this.give(p, o.item, 'gekauft');
  }

  private *ghost(p: PlayerState): Flow {
    const T = this.others(p).filter((o) => o.coins > 0 || o.crowns > 0);
    if (!T.length) return;
    const a = yield* this.ask({ k: 'ghost', p: p.id, targets: T.map((o) => o.id), crownCost: GHOST_CROWN });
    if (!a || a.k !== 'ghost') return;
    const t = T.find((o) => o.id === a.target);
    if (!t) return;
    const crown = a.crown && t.crowns > 0 && p.coins >= GHOST_CROWN;
    if (!crown && t.coins <= 0) return;
    if (crown) {
      p.stats.spent += GHOST_CROWN;
      yield* this.coins(p, -GHOST_CROWN, 'Flacker');
    }
    if (yield* this.shielded(t)) return;
    if (crown) {
      t.crowns--;
      p.crowns++;
      yield { ev: { t: 'crownSteal', from: t.id, to: p.id, why: 'Flacker' } };
    } else yield* this.steal(t, p, this.rng.range(5, 14), 'Flacker');
  }

  private *station(p: PlayerState): Flow {
    const b = this.board;
    const to = b.nodes.filter((n) => n.kind === 'station' && n.id !== p.pos).map((n) => n.id);
    if (p.coins < 5) return;
    const i = yield* this.pick({ k: 'station', p: p.id, to, cost: 5 }, to.length, true);
    if (i < 0) return;
    p.stats.spent += 5;
    yield* this.coins(p, -5, 'U-Bahn');
    yield* this.port(p, to[i]!, 'ubahn');
  }

  private *showdown(): Flow {
    const s = this.state;
    const { id } = s.buddyAt!;
    yield { ev: { t: 'say', who: 'host', text: `${BUDDIES[id].name} sucht einen Partner! Wer dieses Minispiel gewinnt, bekommt Begleitung.` } };
    const ids = s.order.slice();
    const pl = yield* this.mini('buddy', this.pickMini('ffa'), ids, null, 0);
    s.buddyAt = null;
    const win = ids.filter((_, i) => pl[i] === 0);
    const w = s.players[this.rng.pick(win)]!;
    w.buddy = { id, turns: 3 };
    yield { ev: { t: 'buddyGet', p: w.id, id } };
  }

  // ───── Felder ─────
  private *land(p: PlayerState): Flow {
    const s = this.state, b = this.board, r = this.rng;
    const kind = kindAt(s, b, p.pos);
    p.color = spaceColor(kind);
    yield { ev: { t: 'land', p: p.id, node: p.pos, kind } };
    const trap = s.traps.findIndex((t) => t.node === p.pos && t.owner !== p.id);
    if (trap >= 0) {
      const { owner, node } = s.traps.splice(trap, 1)[0]!;
      yield { ev: { t: 'trap', p: p.id, owner, node } };
      yield* this.steal(p, s.players[owner]!, 10, 'Falle');
    }
    const mul = s.final ? 2 : 1;
    switch (kind) {
      case 'start':
      case 'blue': yield* this.coins(p, 3 * mul); break;
      case 'red': p.stats.bad++; yield* this.coins(p, -3 * mul); break;
      case 'item': yield* this.give(p, this.randomItem(), 'Feld'); break;
      case 'bank': {
        const n = s.bank;
        s.bank = 0;
        yield* this.coins(p, n || 3, 'Bank geknackt');
        break;
      }
      case 'event': p.stats.events++; yield* this.event(p, b.nodes[p.pos]!.tag ?? ''); break;
      case 'lucky': yield* this.lucky(p); break;
      case 'unlucky': p.stats.bad++; yield* this.unlucky(p); break;
      case 'vs': {
        const stakes = [5, 7, 10, 15, 20];
        const i = yield* this.wheel(p, 'Alle gegen alle: Einsatz', stakes.map((x) => `${x} Glimmer`), [3, 3, 3, 2, 1], 'chaos');
        yield* this.mini('vs', this.pickMini('ffa'), s.order.slice(), null, stakes[i]!);
        break;
      }
      case 'villain': p.stats.bad++; yield* this.villain(p); break;
      case 'chaos': p.stats.events++; yield* this.chaos(); break;
    }
    if (s.final && s.players[p.id]!.coins > 0) {
      const o = this.others(p).filter((x) => x.pos === p.pos && x.coins > 0);
      if (o.length) {
        const t = r.pick(o);
        yield { ev: { t: 'say', who: 'host', text: `Endspurt! ${p.name} und ${t.name} stehen auf demselben Feld – Duell!` } };
        yield* this.duel(p, t);
      }
    }
  }

  private *lucky(p: PlayerState): Flow {
    const i = yield* this.wheel(p, 'Glücksrad', ['+5 Glimmer', '+10 Glimmer', '+20 Glimmer', 'Gegenstand', '4 von jedem', 'Schutzschirm'], [3, 3, 1, 3, 2, 2], 'gut');
    if (i <= 2) yield* this.coins(p, [5, 10, 20][i]!);
    else if (i === 3) yield* this.give(p, this.randomItem(), 'Glück');
    else if (i === 4) for (const o of this.others(p)) yield* this.steal(o, p, 4, 'Glücksrad');
    else yield* this.give(p, 'schild', 'Glück');
  }
  private *unlucky(p: PlayerState): Flow {
    const i = yield* this.wheel(p, 'Pechrad', ['−5 Glimmer', '−10 Glimmer', '−15 Glimmer', 'Gegenstand weg', '4 an jeden', 'Zurück zum Start'], [3, 3, 1, 2, 2, 2], 'schlecht');
    if (i <= 2) yield* this.coins(p, -[5, 10, 15][i]!);
    else if (i === 3) {
      if (p.items.length) {
        const [item] = p.items.splice(this.rng.int(p.items.length), 1);
        yield { ev: { t: 'say', who: 'host', text: `${ITEMS[item!].name} ist futsch!` } };
      } else yield* this.coins(p, -5);
    } else if (i === 4) for (const o of this.others(p)) yield* this.steal(p, o, 4, 'Pechrad');
    else yield* this.port(p, this.board.start, 'zurueck');
  }
  private *villain(p: PlayerState): Flow {
    yield { ev: { t: 'say', who: 'stoer', text: this.rng.pick(['Krrrzzt! Hier sendet Graf Störfunk! Zeit für schlechten Empfang.', 'Bzzzt! Willkommen auf meiner Frequenz. Dein Glück wird abgeschaltet.', 'Rausch, rausch! Mal sehen, was ich dir heute vermiese.']) } };
    const i = yield* this.wheel(p, 'Störfunk-Rad', ['−10 Glimmer', 'Halbe Glimmer weg', 'Krone weg', 'Alle verlieren 10', 'Gleichmacher', '„Versehentliches“ Geschenk'], [4, 3, p.crowns ? 1.5 : 0.4, 2, 1.2, 1], 'stoer');
    if (i === 0) yield* this.coins(p, -10, 'Störfunk');
    else if (i === 1) yield* this.coins(p, -Math.ceil(p.coins / 2), 'Störfunk');
    else if (i === 2) {
      if (p.crowns) {
        p.crowns--;
        yield { ev: { t: 'crown', p: p.id, d: -1, why: 'Störfunk' } };
      } else yield* this.coins(p, -20, 'Störfunk');
    } else if (i === 3) for (const o of this.all) yield* this.coins(o, -10, 'Störfunk');
    else if (i === 4) {
      const avg = Math.floor(this.all.reduce((a, o) => a + o.coins, 0) / this.all.length);
      for (const o of this.all) if (o.coins !== avg) yield* this.coins(o, avg - o.coins, 'Gleichmacher');
    } else yield* this.coins(p, 20, 'Störfunk');
  }
  private *chaos(): Flow {
    const r = this.rng;
    const [a, c] = r.shuffle(this.all) as [PlayerState, PlayerState];
    const what = ['10 Glimmer', '20 Glimmer', 'alle Gegenstände', 'Glimmer tauschen', '1 Krone', 'Kronen tauschen'];
    let x = r.next() * 12, i = 0;
    for (const w of [3, 3, 2, 2, 1.5, 0.5]) { if ((x -= w) < 0) break; i++; }
    i = Math.min(i, 5);
    yield { ev: { t: 'chaos', from: a.id, what: what[i]!, to: c.id } };
    if (i <= 1) yield* this.steal(a, c, [10, 20][i]!, 'Chaos');
    else if (i === 2) {
      while (a.items.length && c.items.length < MAX_ITEMS) yield* this.give(c, a.items.shift()!, 'Chaos');
    } else if (i === 3) {
      const d = c.coins - a.coins;
      if (d > 0) yield* this.steal(c, a, d, 'Chaos');
      else yield* this.steal(a, c, -d, 'Chaos');
    } else if (i === 4 && a.crowns) {
      a.crowns--;
      c.crowns++;
      yield { ev: { t: 'crownSteal', from: a.id, to: c.id, why: 'Chaos' } };
    } else if (i === 5 && a.crowns !== c.crowns) {
      const [hi, lo] = a.crowns > c.crowns ? [a, c] : [c, a];
      [hi.crowns, lo.crowns] = [lo.crowns, hi.crowns];
      yield { ev: { t: 'crownSteal', from: hi.id, to: lo.id, why: 'Chaos' } };
    } else yield { ev: { t: 'say', who: 'host', text: 'Da gibt es nichts zu holen!' } };
  }

  /** Ereignisfelder der sechs Welten */
  private *event(p: PlayerState, tag: string): Flow {
    const s = this.state, b = this.board, r = this.rng;
    const say = (id: string, text: string, nodes?: number[]): Step => ({ ev: nodes ? { t: 'board', id, p: p.id, text, nodes } : { t: 'board', id, p: p.id, text } });
    const twin = (): number => r.pick(b.nodes.filter((n) => n.tag === tag && n.id !== p.pos)).id;
    switch (tag) {
      case 'bienen': {
        yield say(tag, 'Die Bienen haben dich gern – ab durch die Luft!');
        const to = r.pick(b.nodes.filter((n) => n.kind === 'blue' && n.id !== p.pos)).id;
        yield* this.port(p, to, 'bienen');
        break;
      }
      case 'knorr':
        if (r.chance(0.55)) {
          yield say('knorrgut', 'Haaatschi! Opa Knorr niest Glimmer für alle!');
          for (const o of this.all) yield* this.coins(o, o === p ? 10 : 4, 'Knorr');
        } else {
          yield say('knorrschlecht', 'Haaatschi! Kastanien prasseln auf die anderen!');
          for (const o of this.others(p)) yield* this.coins(o, -5, 'Kastanien');
        }
        break;
      case 'boot': yield say(tag, 'Alles einsteigen! Das Funkboot legt ab.'); yield* this.port(p, twin(), 'boot'); break;
      case 'turm': {
        const i = r.int(4);
        yield say('turm' + i, ['Jetzt läuft: „Glimmerregen“ – 5 Glimmer für alle!', 'Jetzt läuft: „Kleb an mir“ – alle anderen würfeln nur 1 bis 3!', 'Jetzt läuft: „Umzugspolka“ – alle tauschen die Plätze!', 'Jetzt läuft: „Bescherung im Sommer“ – Gegenstände für alle!'][i]!);
        if (i === 0) for (const o of this.all) yield* this.coins(o, 5, 'Radio');
        else if (i === 1) for (const o of this.others(p)) o.glued = true;
        else if (i === 2) {
          const pos = this.all.map((o) => o.pos);
          const k = r.range(1, 3);
          for (const [j, o] of this.all.entries()) o.pos = pos[(j + k) % 4]!;
          for (const o of this.all) yield { ev: { t: 'port', p: o.id, to: o.pos, how: 'polka' } };
        } else for (const o of this.all) yield* this.give(o, this.randomItem(), 'Radio');
        break;
      }
      case 'glocke': {
        const hang = [...(b.segs['hang'] ?? []), b.named['G']!, b.named['T']!];
        yield say(tag, 'Die Glocke läutet … eine Lawine donnert den Steilhang hinunter!', hang);
        for (const o of this.all)
          if (hang.includes(o.pos)) {
            yield* this.port(o, b.start, 'lawine');
            yield* this.coins(o, -5, 'Lawine');
          }
        break;
      }
      case 'rodel':
        yield say(tag, 'Festhalten! Der Schlitten saust ins Tal.');
        yield* this.port(p, b.named['A']!, 'schlitten');
        yield* this.coins(p, r.range(4, 10), 'Eisbahn');
        break;
      case 'tor': {
        const to = (platformOf(b, p.pos) + s.g.a) % 4;
        yield say(tag, 'Sprungtor aktiv – drei, zwei, eins …');
        yield* this.port(p, b.nodes.find((n) => n.tag === 'tor' && platformOf(b, n.id) === to)!.id, 'tor');
        break;
      }
      case 'konsole': {
        const lead = s.players[ranking(s).find((x) => x !== p.id)!]!;
        const pl = platformOf(b, lead.pos), mine = platformOf(b, p.pos);
        s.g.b = pl >= 0 && pl !== mine ? pl : (mine + 2) % 4;
        yield say(tag, `Neuer Kurs: Der Meteor fliegt auf Plattform ${s.g.b + 1}!`, this.platform(s.g.b));
        break;
      }
      case 'kasino': {
        const i = yield* this.wheel(p, 'Glimmerautomat', ['+5', '+10', '+25', 'Verdoppeln (bis 20)', '−5', '−10'], [3, 3, 1, 2, 2, 1.5], 'chaos');
        yield* this.coins(p, [5, 10, 25, Math.min(20, p.coins), -5, -10][i]!, 'Kasino');
        break;
      }
      case 'rad': yield say(tag, 'Einsteigen bitte! Das Riesenrad dreht sich.'); yield* this.port(p, twin(), 'rad'); break;
      case 'bahn': {
        const track = b.segs['bahn'] ?? [];
        yield say(tag, 'Freie Fahrt! Die Achterbahn rast über die Strecke.', track);
        const hit = this.others(p).filter((o) => track.includes(o.pos));
        for (const o of hit) yield* this.steal(o, p, 5, 'Achterbahn');
        if (!hit.length) yield* this.coins(p, 6, 'Fahrkarten');
        break;
      }
    }
  }

  // ───── Finale ─────
  private *ending(): Flow {
    const s = this.state;
    if (s.bonus) {
      const f: Array<[string, string, (p: PlayerState) => number]> = [
        ['Minispiel-Krone', 'die meisten Minispiele gewonnen', (p) => p.stats.miniWins],
        ['Wanderkrone', 'am weitesten gelaufen', (p) => p.stats.steps],
        ['Abenteuerkrone', 'auf den meisten Ereignisfeldern', (p) => p.stats.events],
        ['Trickkrone', 'die meisten Gegenstände benutzt', (p) => p.stats.items],
        ['Shoppingkrone', 'am meisten ausgegeben', (p) => p.stats.spent],
        ['Pechkrone', 'am häufigsten auf Pechfeldern', (p) => p.stats.bad],
        ['Schatzkrone', 'die meisten Glimmer auf einmal', (p) => p.stats.maxCoins],
      ];
      const n = s.rounds >= 15 ? 3 : 2;
      for (const [name, why, val] of this.rng.shuffle(f.filter((x) => Math.max(...this.all.map(x[2])) > 0)).slice(0, n)) {
        const max = Math.max(...this.all.map(val));
        const ids = this.all.filter((p) => val(p) === max).map((p) => p.id);
        for (const id of ids) s.players[id]!.crowns++;
        yield { ev: { t: 'bonus', name, why, ids } };
      }
    }
    yield { ev: { t: 'end', rank: ranking(s) } };
  }
}
