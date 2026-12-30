import { Rng } from '../rng';
import type { MiniPool } from '../core/core';
import type { Base, BotMem, Ctx, Inp, Mini } from './lib';
import { NOINP } from './lib';
import { ampel, boden, burger, farbe, gold, kart, rempel, walze } from './ffa1';
import { angel, bombe, insel, limo, schnee, tanz, turm, zaehl } from './ffa2';
import { ernte, kanu, kicker, tau } from './team';
import { hammer, kanonier, licht, riese } from './solo';
import { ballon, blitz, stoerfunk } from './special';

export const MINIS: Mini[] = [rempel, gold, boden, walze, farbe, ampel, kart, burger, schnee, bombe, angel, zaehl, turm, limo, tanz, insel, kicker, tau, ernte, kanu, kanonier, licht, riese, hammer, blitz, ballon, stoerfunk];
export const POOL: MiniPool = MINIS.map((m) => ({ id: m.id, type: m.type }));
export const getMini = (id: string): Mini => {
  const m = MINIS.find((x) => x.id === id);
  if (!m) throw new Error('Unbekanntes Minispiel: ' + id);
  return m;
};
export const TICK = 1 / 60;
export interface Pad { x: number; y: number; a: boolean; b: boolean }
export const seats = (m: Mini): number => (m.type === 'duel' ? 2 : 4);

/** Laufendes Minispiel auf dem Gastgeber */
export class MiniRun {
  readonly def: Mini;
  readonly s: Base;
  readonly c: Ctx;
  private old: Pad[];
  private mem: BotMem[];
  over = false;
  /** Effekte seit dem letzten Abholen */
  constructor(id: string, seed: number, readonly bots: Array<number | null>) {
    this.def = getMini(id);
    this.c = { rng: new Rng(seed), T: this.def.time, n: seats(this.def) };
    this.s = this.def.init(this.c);
    this.old = this.s.p.map(() => ({ x: 0, y: 0, a: false, b: false }));
    this.mem = this.s.p.map(() => ({}));
  }
  /** Einen Schritt weiter. pads[i] = Eingabe des Platzes (null bei Computergegnern). */
  tick(pads: Array<Pad | null | undefined>): void {
    if (this.over) return;
    const { s, c } = this;
    s.t += TICK;
    const inp: Inp[] = s.p.map((_, i) => {
      const lvl = this.bots[i];
      const p: Partial<Inp> = lvl !== null && lvl !== undefined ? this.def.bot(s, i, lvl, this.mem[i]!, c) : (pads[i] ?? {});
      const o = this.old[i]!;
      const n = { ...NOINP, x: p.x ?? 0, y: p.y ?? 0, a: !!p.a, b: !!p.b };
      n.A = n.a && !o.a;
      n.B = n.b && !o.b;
      this.old[i] = { x: n.x, y: n.y, a: n.a, b: n.b };
      return n;
    });
    this.def.step(s, inp, TICK, c);
    if (s.t >= c.T || this.def.done?.(s)) this.over = true;
  }
  scores(): number[] {
    return this.def.score(this.s);
  }
}
export type { Base, Mini };
