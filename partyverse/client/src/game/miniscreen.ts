import type { Engine } from '../render/engine';
import { Stage, type Cast } from '../mini/stage';
import { getMini, type Base, type Mini, type Pad } from '@shared/mini';
import type { MiniKind, MiniReq } from '@shared/core/types';
import { getCharacter } from '@shared/characters';
import { btn, focusFirst, gl, h } from '../ui/dom';
import { audio } from '../audio/audio';
import { devices, isTouch, KEYCAP, TouchPad, type Device } from './input';
import { face, sleep } from './hud';

const TYPE: Record<string, string> = { ffa: 'Jeder gegen jeden', '2v2': '2 gegen 2', '1v3': '1 gegen 3', duel: 'Duell', boss: 'Bosskampf' };
const KIND: Record<MiniKind, string> = { round: 'Minispiel', vs: 'Alle gegen alle', duel: 'Duell', buddy: 'Gefährten-Wettstreit', boss: 'Bosskampf' };

/** Ein Minispiel auf dem Bildschirm: Vorstellung, Countdown, Anzeige, Steuerung, Ergebnis */
export class MiniScreen {
  readonly root = h('div', { class: 'mscreen' });
  stage!: Stage;
  readonly def: Mini;
  private chips: HTMLElement[] = [];
  private clock = h('div', { class: 'clock' });
  private pads: TouchPad[] = [];
  private dev: Device[] = [];
  private lastT = -1;
  /** Plätze, die an diesem Gerät gesteuert werden */
  constructor(private readonly e: Engine, host: HTMLElement, readonly req: MiniReq, readonly cast: Cast[], private readonly mine: number[], private readonly calm = false) {
    this.def = getMini(req.id);
    host.append(this.root);
  }
  private how(seat: number): { stick?: string; a?: string; b?: string; desc: string } {
    const d = this.def;
    return d.type === '1v3' && seat === 0 && d.solo ? d.solo : { ...d.how, desc: d.desc };
  }
  async open(s: Base): Promise<void> {
    this.stage = await Stage.create(this.e, this.def, this.cast, s);
    this.stage.calm = this.calm;
    this.stage.onSfx = (n, v, p) => audio.sfx(n, v, p);
    this.e.setView(this.stage);
    this.dev = devices(this.mine.length);
    const T = this.req.teams;
    const chips = h('div', { class: 'chips' + (T ? ' teams' : '') });
    this.cast.forEach((c, i) => {
      const t = T ? T.findIndex((x) => x.includes(i)) : -1, q = h('div', { class: `chip${this.mine.includes(i) ? ' me' : ''}${t >= 0 ? ' t' + t : ''}`, style: `--c:${getCharacter(c.character).colors.primary}` }, face(c.character), h('b', null, ''));
      this.chips.push(q);
      if (T && t === 1 && !T[1]!.slice(1).includes(i)) chips.append(h('i', { class: 'vs' }, 'VS'));
      chips.append(q);
    });
    this.root.append(chips, this.clock);
    this.clock.hidden = true;
    this.hudTick(s);
  }
  /** Vorstellung mit Regeln; löst auf, sobald hier alle bereit sind */
  async intro(canReady: boolean): Promise<void> {
    const d = this.def;
    audio.sfx('fanfare', 0.6);
    const seats = this.mine.length ? this.mine : [0], hows = [...new Map(seats.map((i, k) => [d.type === '1v3' && i === 0 ? 'solo' : 'all', { how: this.how(i), k }])).values()];
    await new Promise<void>((res) => {
      const el = h('div', { class: 'mintro pv-menu' },
        h('div', { class: 'mt' }, h('span', { class: 'kind ' + d.type }, this.req.kind === 'round' ? TYPE[d.type]! : KIND[this.req.kind]), h('h2', null, h('i', null, d.icon), d.name)),
        h('div', { class: 'who' }, (this.req.teams ?? this.cast.map((_, i) => [i])).map((t, i) => [i && this.req.teams ? h('em', null, 'gegen') : null, h('span', { class: 'tm' }, t.map((x) => face(this.cast[x]!.character, this.mine.includes(x) ? 'me' : '')))])),
        ...hows.map(({ how }) => h('div', { class: 'rule' }, hows.length > 1 || (d.type === '1v3' && this.mine.length === 1) ? h('em', null, how === this.how(0) || how.desc === d.solo?.desc ? 'Du bist allein:' : 'Ihr seid zu dritt:') : null, h('p', null, how.desc),
          h('div', { class: 'keys' }, (['stick', 'a', 'b'] as const).filter((k) => how[k]).map((k) => h('span', { class: 'key' }, h('kbd', { class: k }, k === 'stick' ? '✥' : k.toUpperCase()), h('b', null, how[k]), h('small', null, [...new Set(this.dev.map((q) => KEYCAP[q.keys]?.[k]).filter(Boolean))].join(' · '))))))),
        this.mine.length > 1 ? h('div', { class: 'devs' }, this.mine.map((i, k) => h('span', null, face(this.cast[i]!.character), this.dev[k]!.name))) : null,
        this.req.stake ? h('div', { class: 'stake' }, 'Einsatz: ', gl(this.req.stake)) : null,
        canReady ? btn('Bereit!', () => { const b = el.querySelector('button')!; b.disabled = true; b.textContent = 'Warte auf die anderen …'; el.classList.remove('pv-menu'); res(); }, 'primary go') : h('div', { class: 'wait' }, 'Gleich geht’s los …'));
      this.root.append(el);
      focusFirst(el);
      if (!canReady) res();
    });
  }
  closeIntro(): void {
    this.root.querySelector('.mintro')?.remove();
  }
  async count(): Promise<void> {
    this.closeIntro();
    this.clock.hidden = false;
    this.touch();
    (document.activeElement as HTMLElement | null)?.blur();
    for (const t of ['3', '2', '1']) { audio.sfx('beep', 0.8); this.flash(t, 520); await sleep(560); }
    audio.sfx('go');
    this.flash('Los!', 650);
    audio.music(this.def.music || null);
  }
  private flash(t: string, ms: number, cls = ''): void {
    const e = h('div', { class: 'flash ' + cls }, t);
    this.root.append(e);
    setTimeout(() => e.remove(), ms);
  }
  private touch(): void {
    if (!isTouch()) return;
    this.dev.forEach((d, k) => {
      if (d.touch === undefined) return;
      const i = this.mine[k]!, t = new TouchPad(this.how(i), d.touch, getCharacter(this.cast[i]!.character).colors.primary);
      this.pads[k] = t;
      this.root.append(t.root);
    });
  }
  /** Eingaben der Plätze an diesem Gerät, bei gedrehter Ansicht umgerechnet */
  read(): Array<{ seat: number; pad: Pad }> {
    return this.mine.map((seat, k) => {
      const p = this.dev[k]!.read(), t = this.pads[k]?.p;
      let x = p.x || (t?.x ?? 0), y = p.y || (t?.y ?? 0);
      if (this.stage.turned) [x, y] = [y, -x];
      return { seat, pad: { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, a: p.a || !!t?.a, b: p.b || !!t?.b } };
    });
  }
  frame(s: Base): void {
    this.stage.push(s as never);
    if (s.fx.length) { this.stage.effects(s.fx); s.fx.length = 0; }
    this.hudTick(s);
  }
  private hudTick(s: Base): void {
    const left = Math.max(0, Math.ceil(this.def.time - s.t));
    if (left !== this.lastT) { if (left <= 5 && left > 0 && this.lastT > 0) audio.sfx('tick'); this.lastT = left; this.clock.textContent = String(left); this.clock.classList.toggle('low', left <= 5); }
    s.p.forEach((b, i) => {
      const c = this.chips[i];
      if (!c) return;
      c.classList.toggle('out', !!b.out);
      const t = this.def.show ? String(Math.floor(s.pts[i] ?? 0)) : '';
      if (c.lastChild!.textContent !== t) c.lastChild!.textContent = t;
    });
  }
  async finish(): Promise<void> {
    this.pads.forEach((p) => p.root.remove());
    this.pads = [];
    audio.music(null, 0.25);
    audio.sfx('win');
    this.flash('Ende!', 1300, 'end');
    await sleep(1350);
  }
  /** Ergebnis: Plätze und Gewinn */
  async results(places: number[], gain: number[], unit: 'glimmer' | 'punkte' = 'glimmer'): Promise<void> {
    this.clock.hidden = true;
    const draw = places.every((p) => p === 0), order = places.map((_, i) => i).sort((a, b) => places[a]! - places[b]!), won = this.mine.some((i) => places[i] === 0) && !draw;
    const W = order.filter((i) => places[i] === 0);
    audio.jingle('j_minisieg');
    if (won) audio.sfx('jubel', 0.7);
    W.forEach((i) => { const a = this.stage.actors[i]; if (a) this.stage.fx.confetti(a.root.position.x, a.root.position.y + 3, a.root.position.z, 60, 3); });
    const el = h('div', { class: 'mres' }, h('h2', null, draw ? 'Unentschieden!' : W.map((i) => this.cast[i]!.name).join(' & ') + (W.length > 1 ? ' gewinnen!' : ' gewinnt!')),
      h('div', { class: 'rows' }, order.map((i, k) => h('div', { class: `rr p${places[i]}${this.mine.includes(i) ? ' me' : ''}`, style: `--c:${getCharacter(this.cast[i]!.character).colors.primary};animation-delay:${0.15 + k * 0.12}s` }, h('b', { class: 'pl' }, `${places[i]! + 1}.`), face(this.cast[i]!.character), h('span', null, this.cast[i]!.name), unit === 'glimmer' ? gl((gain[i]! > 0 ? '+' : '') + String(gain[i]).replace('-', '−')) : h('b', null, `+${gain[i]}`)))));
    this.root.append(el);
    await sleep(2900);
  }
  close(): void {
    this.root.remove();
    this.stage?.dispose();
  }
}
