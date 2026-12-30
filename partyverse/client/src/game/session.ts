import type { CharacterId } from '@shared/characters';

import { Game, type SaveData } from '@shared/core/core';
import { answer } from '@shared/core/ai';
import type { Answer, Ask, Difficulty, Ev, GameConfig, GameState, MiniReq, Step } from '@shared/core/types';
import { getBoard } from '@shared/board/build';
import { MiniRun, POOL, TICK, type Base, type Pad } from '@shared/mini';
import { Rng } from '@shared/rng';
import type { Engine } from '../render/engine';
import { audio } from '../audio/audio';
import type { Link } from '../net/p2pLink';
import { BoardView, type Look } from './boardview';
import { Director } from './director';
import { Hud, sleep } from './hud';
import { MiniScreen } from './miniscreen';
import { Prompts } from './prompts';
import { pads } from './input';
import { h, topMenu } from '../ui/dom';

export interface Seat { id: string; name: string; character: CharacterId; look: Look; owner: 'local' | 'bot' | 'remote'; difficulty: Difficulty }
export interface Opts { calm: boolean; fast: boolean }
export interface Result { rank: string[]; state: GameState; minis: number; miniWins: number }
/** Minispiel-Turnier ohne Brett */
export interface Arena { ids: string[] }
export interface Start { cfg: GameConfig; seats: Seat[]; arena: Arena | null }

/** Nachrichten zwischen Gastgeber und Mitspielern */
export type Msg =
  | { k: 'start'; start: Start; you: string; s: GameState; fresh: boolean }
  | { k: 'ev'; ev: Ev; s: GameState }
  | { k: 'ask'; a: Ask; s: GameState }
  | { k: 'asked' }
  | { k: 'mini'; req: MiniReq; s: Base; seats: Seat[] }
  | { k: 'go' } | { k: 'over' }
  | { k: 'snap'; s: Base }
  | { k: 'close' }
  | { k: 'ans'; a: Answer } | { k: 'ready' } | { k: 'in'; p: Pad };

const LVL: Record<Difficulty, number> = { easy: 0, normal: 1, hard: 2 };
/** Abstand, in dem Schnappschüsse verschickt werden */
const SNAP = 1 / 20;
const round = (_: string, v: unknown): unknown => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v);

/** Gemeinsame Bühne für Gastgeber und Mitspieler: Brett, Anzeigen, Minispiele */
abstract class Session {
  readonly root = h('div', { class: 'game' });
  view: BoardView | null = null;
  protected hud!: Hud;
  protected dir: Director | null = null;
  protected prompts: Prompts | null = null;
  protected mini: MiniScreen | null = null;
  protected seats: Seat[] = [];
  protected start!: Start;
  protected me = new Set<string>();
  protected minis = 0;
  protected dead = false;
  paused = false;
  onEnd: (r: Result) => void = () => undefined;
  constructor(readonly e: Engine, host: HTMLElement, readonly opts: Opts) {
    host.append(this.root);
    e.onFrame.push(this.tick);
  }
  protected async setup(st: Start, s: GameState): Promise<void> {
    this.start = st;
    this.seats = st.seats;
    this.hud = new Hud(this.root, this.me);
    if (st.arena) { this.hud.show(false); return; }
    const v = await BoardView.create(this.e, getBoard(st.cfg.boardId));
    if (this.dead) { v.dispose(); return; }
    this.view = v;
    v.calm = this.opts.calm;
    v.setup(s, Object.fromEntries(st.seats.map((q) => [q.id, q.look])));
    this.dir = new Director(v, this.hud);
    this.prompts = new Prompts(v, this.hud.prompt);
    this.hud.update(s);
    this.e.setView(v);
    v.look(() => v.node(s.players[s.cur]!.pos), 15);
    this.boardMusic(s);
  }
  protected boardMusic(s: GameState): void {
    if (this.start.arena) audio.music('menue');
    else audio.music(s.final ? 'finale' : getBoard(s.boardId).def.music);
  }
  /** Tempo: Einstellung, Computerzüge schneller, Halten spult vor */
  protected tick = (dt: number): void => {
    const v = this.view;
    if (v) {
      const s = v.state, bot = !!s && s.players[s.cur]?.kind === 'bot' && s.round > 0;
      const hold = !topMenu() && !this.mini && (this.held || pads().some((p) => p.buttons[0]?.pressed));
      v.speed = this.paused ? 0 : (this.opts.fast ? 1.5 : 1) * (bot ? 1.25 : 1) * (hold ? 2.4 : 1) * this.turbo;
      if (this.hud) this.hud.speed = Math.max(0.5, v.speed);
    }
    this.frame(dt);
  };
  held = false;
  /** Zeitraffer für automatische Tests */
  turbo = 1;
  protected frame(_dt: number): void { /* Unterklasse */ }
  protected cast(req: MiniReq, seats = this.seats) {
    return req.ids.map((id) => { const q = seats.find((x) => x.id === id)!; return { id, name: q.name, character: q.character, look: q.look, tag: this.me.size > 1 || this.start.seats.some((x) => x.owner === 'remote') ? (this.me.has(id) ? q.name : '') : this.me.has(id) ? 'DU' : '' }; });
  }
  protected async show(ev: Ev, s: GameState): Promise<void> {
    if (ev.t === 'miniResult') {
      const m = this.mini;
      this.minis++;
      if (m) {
        await m.results(ev.places, ev.gain, this.start.arena ? 'punkte' : 'glimmer');
        this.mini = null;
        if (this.view) this.e.setView(this.view);
        m.close();
      }
      if (this.view) { this.view.sync(s); this.hud.show(true); }
      this.hud.update(s);
      if (this.view) this.boardMusic(s);
      return;
    }
    if (this.dir) await this.dir.play(ev, s);
    if (ev.t === 'end') {
      const p = [...this.me].map((id) => s.players[id]!), best = p.sort((a, b) => ev.rank.indexOf(a.id) - ev.rank.indexOf(b.id))[0];
      this.onEnd({ rank: ev.rank, state: s, minis: this.minis, miniWins: best?.stats.miniWins ?? 0 });
    }
  }
  dispose(): void {
    this.dead = true;
    this.e.onFrame = this.e.onFrame.filter((f) => f !== this.tick);
    this.prompts?.dispose();
    this.dir?.dispose();
    this.mini?.close();
    this.e.setView(null);
    this.view?.dispose();
    this.root.remove();
  }
}

/** Turnier: nur Minispiele, jeder Platz bringt Punkte */
function* arena(g: Game, a: Arena, seed: number): Generator<Step, void, Answer | number[]> {
  const s = g.state, r = new Rng(seed);
  s.round = 1;
  s.rounds = a.ids.length;
  for (const id of s.order) s.players[id]!.coins = 0;
  for (const id of a.ids) {
    const type = POOL.find((m) => m.id === id)!.type, ids = type === 'ffa' || type === 'boss' ? s.order.slice() : r.shuffle(s.order);
    const teams = type === '2v2' ? [[0, 1], [2, 3]] : type === '1v3' ? [[0], [1, 2, 3]] : null;
    if (type === 'duel') ids.sort((x, y) => +(s.players[x]!.kind === 'bot') - +(s.players[y]!.kind === 'bot')).splice(2);
    const sc = (yield { mini: { id, kind: type === 'boss' ? 'boss' : 'round', ids, teams, seed: r.int(2 ** 31), stake: 0 } }) as number[];
    const places = sc.map((v) => sc.filter((o) => o > v + 1e-9).length), draw = places.every((p) => p === 0);
    const gain = places.map((p) => (draw ? 1 : teams || type === 'duel' ? (p ? 0 : 3) : [3, 2, 1, 0][p]!));
    ids.forEach((x, i) => { s.players[x]!.coins += gain[i]!; if (!places[i] && !draw) s.players[x]!.stats.miniWins++; });
    yield { ev: { t: 'miniResult', kind: 'round', ids, places, gain } };
    s.round++;
  }
  yield { ev: { t: 'end', rank: s.order.slice().sort((x, y) => s.players[y]!.coins - s.players[x]!.coins) } };
}

export class HostSession extends Session {
  game!: Game;
  private links = new Map<string, Link>();
  private inp = new Map<string, Pad>();
  private run: MiniRun | null = null;
  private acc = 0;
  private snapT = 0;
  private fx: Base['fx'] = [];
  private miniDone: (() => void) | null = null;
  private waitAns: { id: string; f: (a: Answer) => void } | null = null;
  private readies: { ids: Set<string>; f: () => void } | null = null;
  private rng = new Rng((Math.random() * 2 ** 31) | 0);
  onSave: (d: SaveData | null) => void = () => undefined;

  async begin(st: Start, links: Map<string, Link>, load?: SaveData): Promise<void> {
    for (const q of st.seats) if (q.owner === 'local') this.me.add(q.id);
    const seed = (Math.random() * 2 ** 31) | 0;
    this.game = new Game(st.cfg, seed, POOL, load);
    for (const [id, l] of links) this.attach(id, l);
    this.start = st;
    this.cast_({ k: 'start', start: st, you: '', s: this.game.state, fresh: true });
    await this.setup(st, this.game.state);
    if (this.dead) return;
    await this.loop(st.arena ? arena(this.game, st.arena, seed) : this.game.run());
  }
  /** Mitspieler anschließen (auch wieder nach einem Abbruch) */
  attach(id: string, l: Link): void {
    this.links.set(id, l);
    l.onMessage((m) => { if (this.links.get(id) === l) this.msg(id, m as Msg); });
    l.onClose(() => { if (this.links.get(id) === l) this.lost(id); });
  }
  rejoin(name: string, l: Link): boolean {
    const q = this.seats.find((x) => x.owner === 'remote' && !this.links.has(x.id) && x.name === name) ?? this.seats.find((x) => x.owner === 'remote' && !this.links.has(x.id));
    if (!q) return false;
    this.game.state.players[q.id]!.kind = 'human';
    this.attach(q.id, l);
    l.send({ k: 'start', start: this.start, you: q.id, s: this.game.state, fresh: false } satisfies Msg);
    void this.hud.banner(q.name, 'ist wieder da!', { char: q.character, ms: 1200 });
    return true;
  }
  private lost(id: string): void {
    this.links.delete(id);
    this.game.state.players[id]!.kind = 'bot';
    const q = this.seats.find((x) => x.id === id)!;
    if (!this.dead) void this.hud?.banner(q.name, 'ist weg – der Computer übernimmt', { char: q.character, ms: 1600 });
    if (this.waitAns?.id === id) this.waitAns.f(undefined as unknown as Answer);
    if (this.readies?.ids.delete(id) && !this.readies.ids.size) this.readies.f();
    if (this.run && this.mini) { const i = this.mini.req.ids.indexOf(id); if (i >= 0) this.run.bots[i] = 1; }
  }
  private msg(id: string, m: Msg): void {
    if (m.k === 'ans' && this.waitAns?.id === id) this.waitAns.f(m.a);
    else if (m.k === 'ready' && this.readies?.ids.delete(id) && !this.readies.ids.size) this.readies.f();
    else if (m.k === 'in' && m.p && typeof m.p === 'object') { const n = (v: unknown): number => Math.max(-1, Math.min(1, Number(v) || 0)); this.inp.set(id, { x: n(m.p.x), y: n(m.p.y), a: !!m.p.a, b: !!m.p.b }); }
  }
  private cast_(m: Msg): void {
    if (!this.links.size) return;
    if (m.k === 'start') { for (const [id, l] of this.links) l.send({ ...m, you: id }); return; }
    const t = JSON.stringify(m, round);
    const o = JSON.parse(t) as Msg;
    for (const l of this.links.values()) l.send(o);
  }
  private async loop(it: Generator<Step, void, Answer | number[]>): Promise<void> {
    let r = it.next(null);
    while (!r.done && !this.dead) {
      const st = r.value;
      let a: Answer | number[] = null;
      if ('ev' in st) {
        this.cast_({ k: 'ev', ev: st.ev, s: this.game.state });
        if (st.ev.t === 'round' && this.game.saved) this.onSave(this.game.saved);
        if (st.ev.t === 'end') this.onSave(null);
        await this.show(st.ev, this.game.state);
      } else if ('ask' in st) a = await this.decide(st.ask);
      else a = await this.play(st.mini);
      if (this.dead) return;
      r = it.next(a);
    }
  }
  private ai(a: Ask): Answer {
    return answer(this.game.state, this.game.board, a, this.rng);
  }
  private async decide(a: Ask): Promise<Answer> {
    const s = this.game.state, p = s.players[a.p]!, link = this.links.get(a.p);
    this.cast_({ k: 'ask', a, s });
    let r: Answer;
    if (a.k === 'turn') this.dir!.showDice(a.p, p.glued ? [1, 2, 3] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    if (p.kind === 'bot') { await this.view!.wait(a.k === 'turn' ? 0.7 : 0.55); r = this.ai(a); }
    else if (link) {
      const wait = h('div', { class: 'thinks' }, `${p.name} überlegt …`);
      this.root.append(wait);
      r = await new Promise<Answer>((res) => { const t = setTimeout(() => res(undefined as unknown as Answer), 60000); this.waitAns = { id: a.p, f: (x) => { clearTimeout(t); res(x); } }; });
      this.waitAns = null;
      wait.remove();
      if (r === undefined) r = this.ai(a);
    } else r = await this.prompts!.ask(a, s);
    this.cast_({ k: 'asked' });
    if (a.k === 'turn') this.dir!.clearDice();
    return r;
  }
  private async play(req: MiniReq): Promise<number[]> {
    const s = this.game.state, bots = req.ids.map((id) => (s.players[id]!.kind === 'bot' ? LVL[s.players[id]!.difficulty] : null));
    const run = new MiniRun(req.id, req.seed, bots), mine = req.ids.map((id, i) => (this.me.has(id) ? i : -1)).filter((i) => i >= 0);
    const scr = new MiniScreen(this.e, this.root, req, this.cast(req), mine, this.opts.calm);
    this.hud.show(false);
    audio.music(null, 0.4);
    this.cast_({ k: 'mini', req, s: run.s, seats: this.seats });
    await scr.open(run.s);
    if (this.dead) { scr.close(); return []; }
    this.mini = scr;
    this.inp.clear();
    const ids = new Set([...this.links.keys()].filter((id) => s.players[id]!.kind === 'human'));
    const remote = ids.size ? new Promise<void>((f) => { this.readies = { ids, f }; setTimeout(f, 45000); }) : Promise.resolve();
    await Promise.all([scr.intro(this.me.size > 0), remote, this.me.size ? null : sleep(3500)]);
    this.readies = null;
    if (this.dead) return [];
    this.cast_({ k: 'go' });
    await scr.count();
    this.acc = this.snapT = 0;
    this.fx = [];
    this.run = run;
    await new Promise<void>((f) => (this.miniDone = f));
    this.run = null;
    this.cast_({ k: 'over' });
    if (this.dead) return [];
    await scr.finish();
    return run.scores();
  }
  protected override frame(dt: number): void {
    const r = this.run, m = this.mini;
    if (!r || !m || this.paused) return;
    this.acc = Math.min(0.12 * this.turbo, this.acc + dt * this.turbo);
    const P: Array<Pad | null> = m.req.ids.map((id) => this.inp.get(id) ?? null);
    for (const { seat, pad } of m.read()) P[seat] = pad;
    while (this.acc >= TICK && !r.over) { this.acc -= TICK; r.tick(P); }
    if (this.links.size) {
      this.fx.push(...r.s.fx);
      this.snapT += dt;
      if (this.snapT >= SNAP || r.over) { this.snapT = 0; const { k: _k, ...s } = r.s; void _k; this.cast_({ k: 'snap', s: { ...s, fx: this.fx } }); this.fx = []; }
    }
    m.frame(r.s);
    if (r.over) { this.miniDone?.(); this.miniDone = null; }
  }
  /** keep: Verbindungen bleiben für die nächste Partie offen */
  override dispose(keep = false): void {
    if (!keep) this.cast_({ k: 'close' });
    super.dispose();
    this.miniDone?.();
    if (!keep) for (const l of this.links.values()) l.close();
  }
}

/** Zwischenwerte zweier Schnappschüsse; ganze Zahlen (Farben, Phasen, Zähler) springen */
function mix(a: unknown, b: unknown, k: number): unknown {
  if (typeof b === 'number') return typeof a === 'number' && !(Number.isInteger(a) && Number.isInteger(b)) && Math.abs(a - b) < 2 ? a + (b - a) * k : b;
  if (Array.isArray(b)) return Array.isArray(a) && a.length === b.length ? b.map((x, i) => mix(a[i], x, k)) : b;
  if (b && typeof b === 'object' && a && typeof a === 'object') {
    const o: Record<string, unknown> = {};
    for (const q in b) o[q] = mix((a as Record<string, unknown>)[q], (b as Record<string, unknown>)[q], k);
    return o;
  }
  return b;
}
export class GuestSession extends Session {
  private q: Msg[] = [];
  private wake: (() => void) | null = null;
  private A: { s: Base; at: number } | null = null;
  private B: { s: Base; at: number } | null = null;
  private fx: Base['fx'] = [];
  private live = false;
  private t = 0;
  private sent = 0;
  private lastIn = '';
  private k: unknown = undefined;
  onLost: () => void = () => undefined;
  constructor(e: Engine, host: HTMLElement, opts: Opts, private readonly link: Link) {
    super(e, host, opts);
    link.onMessage((m) => this.msg(m as Msg));
    link.onClose(() => { if (!this.dead) this.onLost(); });
  }
  async begin(m: Extract<Msg, { k: 'start' }>): Promise<void> {
    this.me.add(m.you);
    await this.setup(m.start, m.s);
    for (;;) {
      if (this.dead) return;
      const x = this.q.shift();
      if (!x) { await new Promise<void>((f) => (this.wake = f)); continue; }
      await this.handle(x);
    }
  }
  private msg(m: Msg): void {
    if (m.k === 'snap') { this.A = this.B; this.B = { s: m.s, at: this.t }; this.fx.push(...m.s.fx); return; }
    if (m.k === 'close') { if (!this.dead) this.onLost(); return; }
    if (m.k === 'asked') { this.prompts?.close(); }
    this.q.push(m);
    this.wake?.();
  }
  private async handle(m: Msg): Promise<void> {
    // hinterherhinken: aufholen
    if (this.view) this.opts.fast = this.q.length > 3 || this.baseFast;
    switch (m.k) {
      case 'ev': await this.show(m.ev, m.s); break;
      case 'ask': {
        const p = m.s.players[m.a.p]!;
        if (m.a.k === 'turn') this.dir?.showDice(m.a.p, p.glued ? [1, 2, 3] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        if (this.me.has(m.a.p) && !this.q.some((x) => x.k === 'asked')) void this.prompts!.ask(m.a, m.s).then((a) => this.link.send({ k: 'ans', a } satisfies Msg));
        else if (p.kind === 'human') { const w = h('div', { class: 'thinks' }, `${p.name} überlegt …`); this.root.append(w); }
        break;
      }
      case 'asked': this.root.querySelectorAll('.thinks').forEach((x) => x.remove()); this.dir?.clearDice(); break;
      case 'mini': {
        this.seats = m.seats;
        this.hud.show(false);
        audio.music(null, 0.4);
        const mine = m.req.ids.map((id, i) => (this.me.has(id) ? i : -1)).filter((i) => i >= 0);
        const scr = new MiniScreen(this.e, this.root, m.req, this.cast(m.req, m.seats), mine, this.opts.calm);
        this.A = this.B = null;
        this.fx = [];
        this.k = m.s.k;
        await scr.open(m.s);
        if (this.dead) { scr.close(); return; }
        this.mini = scr;
        void scr.intro(true).then(() => this.link.send({ k: 'ready' } satisfies Msg));
        break;
      }
      case 'go': if (this.mini) { void this.mini.count(); this.live = true; } break;
      case 'over': this.live = false; if (this.mini) await this.mini.finish(); break;
    }
  }
  private baseFast = this.opts.fast;
  protected override frame(dt: number): void {
    this.t += dt;
    const m = this.mini;
    if (!m || !this.live) return;
    if (this.B) {
      const a = this.A, b = this.B, k = a ? Math.min(1, (this.t - b.at) / Math.max(0.03, Math.min(0.15, b.at - a.at))) : 1;
      const s = (k < 1 && a ? mix(a.s, b.s, k) : structuredClone(b.s)) as Base;
      s.k = this.k;
      s.fx = this.fx;
      this.fx = [];
      m.frame(s);
    }
    this.sent += dt;
    if (this.sent >= 1 / 30) {
      this.sent = 0;
      const p = m.read()[0]?.pad;
      if (p) { const t = JSON.stringify(p); if (t !== this.lastIn) { this.lastIn = t; this.link.send({ k: 'in', p } satisfies Msg); } }
    }
  }
  override dispose(keep = false): void {
    super.dispose();
    this.wake?.();
    if (!keep) this.link.close();
  }
}
