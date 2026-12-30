import * as THREE from 'three';
import type { Answer, Ask, GameState } from '@shared/core/types';
import { ITEMS, OWN_DICE } from '@shared/core/items';
import { crownDist } from '@shared/core/ai';
import { SPACE } from './spaces';
import { btn, cr, focusFirst, gl, h } from '../ui/dom';
import { face } from './hud';
import type { BoardView } from './boardview';

/** Entscheidungen eines Menschen an diesem Gerät – überall dieselbe Bedienung: wählen und bestätigen */
export class Prompts {
  private el: HTMLElement | null = null;
  private pins: Array<{ e: HTMLElement; at: () => THREE.Vector3 }> = [];
  private done: ((a: Answer) => void) | null = null;
  constructor(private readonly v: BoardView, private readonly host: HTMLElement) {
    v.e.onFrame.push(this.frame);
  }
  private frame = (): void => {
    const [w, H] = this.v.e.size, q = new THREE.Vector3();
    for (const p of this.pins) {
      q.copy(p.at()).project(this.v.camera);
      const x = Math.max(44, Math.min(w - 44, ((q.x + 1) / 2) * w)), y = Math.max(70, Math.min(H - 60, ((1 - q.y) / 2) * H));
      p.e.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`;
    }
  };
  dispose(): void {
    this.close();
    this.v.e.onFrame = this.v.e.onFrame.filter((f) => f !== this.frame);
  }
  close(): void {
    this.el?.remove();
    this.el = null;
    this.pins = [];
    this.done = null;
  }
  private put(el: HTMLElement): void {
    this.el?.remove();
    this.pins = [];
    this.el = el;
    this.host.append(el);
    requestAnimationFrame(() => focusFirst(el));
  }
  ask(a: Ask, s: GameState): Promise<Answer> {
    this.close();
    return new Promise((res) => {
      this.done = (x) => { this.close(); this.v.follow(a.p, 15); res(x); };
      this.build(a, s);
    });
  }
  private build(a: Ask, s: GameState): void {
    const end = this.done!, p = s.players[a.p]!, v = this.v, pick = (i: number) => () => end({ k: 'pick', i });
    const head = (t: string, sub = ''): HTMLElement => h('div', { class: 'ph' }, face(p.character), h('div', null, h('b', null, t), sub ? h('span', null, sub) : null));
    const sheet = (cls: string, ...k: Array<HTMLElement | null>): HTMLElement => { const e = h('div', { class: 'sheet pv-menu ' + cls }, k); this.put(e); return e; };
    const back = (t: string, f: () => void): HTMLElement => btn(t, f, 'back', { 'data-back': true });
    switch (a.k) {
      case 'turn': {
        const own = OWN_DICE[p.character]!, dist = this.dist(s, p.pos);
        const items = p.items.map((it, i) => btn([h('i', { class: 'big' }, ITEMS[it].icon), h('span', null, h('b', null, ITEMS[it].name), h('small', null, ITEMS[it].passive ? 'wirkt von selbst' : ITEMS[it].desc))], () => end({ k: 'item', i }), 'it', { disabled: ITEMS[it].passive }));
        sheet('turn', head(`${p.name}, du bist dran!`, dist),
          h('div', { class: 'row main' },
            btn([h('i', { class: 'big' }, '🎲'), h('span', null, h('b', null, p.glued ? 'Klebewürfel' : 'Würfeln'), h('small', null, p.glued ? 'nur 1 bis 3' : '1 bis 10'))], () => end({ k: 'roll', own: false }), 'primary'),
            btn([h('i', { class: 'big' }, face(p.character)), h('span', null, h('b', null, own.name), h('small', null, own.faces.join(' · ')))], () => end({ k: 'roll', own: true }), 'own', { disabled: p.glued }),
            btn([h('i', { class: 'big' }, '🗺️'), h('span', null, h('b', null, 'Karte'))], () => this.map(a, s), 'mapb')),
          items.length ? h('div', { class: 'row items' }, items) : null);
        break;
      }
      case 'path': {
        const el = h('div', { class: 'pins pv-menu' }, h('div', { class: 'hint' }, `Wohin? Noch ${a.left} ${a.left === 1 ? 'Schritt' : 'Schritte'}`));
        this.put(el);
        v.follow(a.p, 17);
        const from = v.node(p.pos);
        a.options.forEach((n, i) => {
          const to = v.node(n), d = to.clone().sub(from).setY(0).normalize(), at = from.clone().addScaledVector(d, 3.4).setY(to.y + 0.4), c = a.cost[i]!, w = this.dist(s, n, true);
          const ar = h('i', { class: 'arr' }, '➤');
          ar.style.transform = `rotate(${Math.atan2(d.z, d.x)}rad)`;
          const b = btn([ar, h('small', null, w), c ? gl('−' + c) : null], pick(i), i === 0 ? 'pin primary' : 'pin');
          el.append(b);
          this.pins.push({ e: b, at: () => at });
        });
        el.append(btn('🗺️ Karte', () => this.map(a, s), 'mapb'));
        break;
      }
      case 'crown':
        v.look(() => v.node(p.pos), 9, 0.4);
        v.host.talk = 2;
        sheet('small', head(s.tents.length ? 'In dieses Zelt schauen?' : 'Eine Krone kaufen?', s.tents.length ? 'Ist es das richtige, gehört dir die Krone. Sonst kostet es 5.' : 'Wer am Ende die meisten Kronen hat, gewinnt.'),
          h('div', { class: 'row' }, btn(['Ja! ', cr('1'), ' für ', gl(a.price)], pick(1), 'primary gold'), btn('Nein', pick(0), 'back', { 'data-back': true })));
        break;
      case 'shop':
        sheet('', head('Willkommen im Laden!', `Du hast ${p.coins} Glimmer.`),
          h('div', { class: 'grid shop' }, a.offers.map((o, i) => btn([h('i', { class: 'big' }, ITEMS[o.item].icon), h('b', null, ITEMS[o.item].name), h('small', null, ITEMS[o.item].desc), gl(o.price)], pick(i), 'tile' + (i === 0 ? ' primary' : ''), { disabled: o.price > p.coins }))), back('Nichts kaufen', pick(-1)));
        break;
      case 'ghost': {
        const L = a.targets.map((id) => s.players[id]!);
        sheet('', head('Flacker stiehlt für dich', `Glimmer sind umsonst, eine Krone kostet ${a.crownCost}.`),
          h('div', { class: 'grid' }, L.map((o, i) => h('div', { class: 'tgt' }, face(o.character), h('b', null, o.name), h('div', { class: 'vals' }, cr(o.crowns), gl(o.coins)),
            btn(['Glimmer'], () => end({ k: 'ghost', crown: false, target: o.id }), i === 0 ? 'primary' : '', { disabled: !o.coins }), btn(['Krone ', gl(a.crownCost)], () => end({ k: 'ghost', crown: true, target: o.id }), 'gold', { disabled: !o.crowns || p.coins < a.crownCost })))), back('Niemanden bestehlen', () => end(null)));
        break;
      }
      case 'target':
        sheet('', head('Wen soll es treffen?', a.why === 'duell' ? 'Duell!' : `${ITEMS[a.why].icon} ${ITEMS[a.why].name}`),
          h('div', { class: 'grid' }, a.targets.map((id, i) => { const o = s.players[id]!; return btn([face(o.character), h('b', null, o.name), h('div', { class: 'vals' }, cr(o.crowns), gl(o.coins))], pick(i), 'tile' + (i === 0 ? ' primary' : '')); })));
        break;
      case 'number':
        sheet('small', head('Welche Zahl soll es sein?', this.dist(s, p.pos)), h('div', { class: 'grid num' }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => btn(String(n), pick(n), n === 1 ? 'primary' : ''))));
        break;
      case 'station': {
        const el = h('div', { class: 'pins pv-menu' }, h('div', { class: 'hint' }, `Wohin fahren? ${a.cost} Glimmer`));
        this.put(el);
        v.overview();
        a.to.forEach((n, i) => { const b = btn(['🚇 ', this.dist(s, n, true)], pick(i), i === 0 ? 'pin primary' : 'pin'); el.append(b); this.pins.push({ e: b, at: () => v.node(n).add(new THREE.Vector3(0, 1.5, 0)) }); });
        el.append(btn('Nicht fahren', pick(-1), 'back mapb', { 'data-back': true }));
        break;
      }
    }
  }
  /** Entfernung zur nächsten Krone (kürzester Weg) */
  private dist(s: GameState, from: number, short = false): string {
    const d = crownDist(s, this.v.b, from);
    if (d < 900) return short ? `👑 ${d}` : `Noch ${d} ${d === 1 ? 'Feld' : 'Felder'} bis zur Krone.`;
    return '';
  }
  /** Übersichtskarte mit Legende; zurück zur Frage */
  private map(a: Ask, s: GameState): void {
    const v = this.v, el = h('div', { class: 'pins pv-menu' }, h('div', { class: 'hint low' }, v.b.def.name));
    this.put(el);
    v.overview();
    for (const id of s.order) { const f = face(s.players[id]!.character, 'mpin'); el.append(f); this.pins.push({ e: f, at: () => v.seat(id).add(new THREE.Vector3(0, 1.6, 0)) }); }
    const mark = (n: number, t: string): void => { const m = h('span', { class: 'mark' }, t); el.append(m); this.pins.push({ e: m, at: () => v.node(n).add(new THREE.Vector3(0, 1, -2.4)) }); };
    for (const n of v.b.nodes) { const t = ({ shop: '🛍️', ghost: '👻', station: '🚇', gate: '🚪' } as Record<string, string>)[n.kind]; if (t) mark(n.id, t); }
    if (s.crown !== null) mark(s.crown, '👑');
    for (const t of s.tents) mark(t.node, t.empty ? '✖️' : '🎪');
    if (s.buddyAt) mark(s.buddyAt.node, '🤝');
    const kinds = [...new Set(v.b.nodes.map((n) => s.kinds[n.id] ?? n.kind))].filter((k) => k !== 'start');
    el.append(h('div', { class: 'legend' }, kinds.map((k) => h('span', null, h('i', { style: `background:#${new THREE.Color(SPACE[k].color).getHexString()}` }), SPACE[k].name))));
    el.append(btn('Zurück', () => { v.follow(a.p, 15); this.build(a, s); }, 'back mapb primary', { 'data-back': true }));
  }
}
