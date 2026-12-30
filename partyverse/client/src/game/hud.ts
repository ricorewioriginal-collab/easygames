import { getCharacter, type CharacterId } from '@shared/characters';
import { BUDDIES, ITEMS } from '@shared/core/items';
import { ranking } from '@shared/core/core';
import type { GameState } from '@shared/core/types';
import { portrait } from '../render/portraits';
import { cr, gl, h } from '../ui/dom';
import { audio } from '../audio/audio';

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
export const face = (id: CharacterId, cls = ''): HTMLElement => h('span', { class: 'face ' + cls, style: `--c:${getCharacter(id).colors.primary};--d:${getCharacter(id).colors.secondary}` }, h('img', { src: portrait(id), alt: getCharacter(id).name, draggable: 'false' }));
const NAMES = { host: ['Melodia', '🎤'], stoer: ['Graf Störfunk', '📡'], geist: ['Flacker', '👻'] } as const;

/** Anzeigen über dem Brett: Spielerkarten, Runde, Ansagen, Räder */
export class Hud {
  readonly root = h('div', { class: 'hud' });
  private cards = h('div', { class: 'cards' });
  private info = h('div', { class: 'rinfo' });
  private mid = h('div', { class: 'mid' });
  private bubble = h('div', { class: 'bubble', hidden: true });
  readonly prompt = h('div', { class: 'prompt' });
  private map = new Map<string, { root: HTMLElement; coins: HTMLElement; crowns: HTMLElement; rank: HTMLElement; items: HTMLElement; bud: HTMLElement; old: [number, number] }>();
  speed = 1;
  constructor(host: HTMLElement, readonly local: ReadonlySet<string>) {
    this.root.append(this.cards, this.info, this.mid, this.bubble, this.prompt);
    host.append(this.root);
  }
  private build(s: GameState): void {
    this.cards.textContent = '';
    this.map.clear();
    for (const id of s.order) {
      const p = s.players[id]!, c = getCharacter(p.character);
      const coins = h('span', { class: 'n' }), crowns = h('span', { class: 'n' }), rank = h('i', { class: 'rank' }), items = h('span', { class: 'items' }), bud = h('span', { class: 'bud' });
      const root = h('div', { class: 'card' + (this.local.has(id) ? ' me' : ''), style: `--c:${c.colors.primary};--d:${c.colors.secondary}` }, face(p.character), rank, h('div', { class: 'cb' }, h('div', { class: 'nm' }, p.name), h('div', { class: 'vals' }, crowns, coins), items), bud);
      this.cards.append(root);
      this.map.set(id, { root, coins, crowns, rank, items, bud, old: [-1, -1] });
    }
  }
  update(s: GameState): void {
    if (this.map.size !== s.order.length || [...this.map.keys()].join() !== s.order.join()) this.build(s);
    const r = ranking(s), key = (id: string): number => s.players[id]!.crowns * 1000 + s.players[id]!.coins;
    for (const id of s.order) {
      const p = s.players[id]!, m = this.map.get(id)!;
      m.root.classList.toggle('on', s.cur === id && s.round > 0);
      m.root.classList.toggle('bot', p.kind === 'bot');
      if (m.old[1] !== p.coins) { m.coins.replaceChildren(gl(p.coins)); if (m.old[1] >= 0) pulse(m.coins, p.coins > m.old[1] ? 'up' : 'dn'); }
      if (m.old[0] !== p.crowns) { m.crowns.replaceChildren(cr(p.crowns)); if (m.old[0] >= 0) pulse(m.crowns, 'up'); }
      m.old = [p.crowns, p.coins];
      const pl = r.filter((o) => key(o) > key(id)).length + 1;
      m.rank.textContent = pl + '.';
      m.rank.className = 'rank r' + pl;
      m.items.replaceChildren(...[0, 1, 2].map((i) => h('i', { class: p.items[i] ? '' : 'e', title: p.items[i] ? ITEMS[p.items[i]!].name : '' }, p.items[i] ? ITEMS[p.items[i]!].icon : '')), ...(p.shield ? [h('i', { class: 'sh' }, '🛡️')] : []), ...(p.glued ? [h('i', { class: 'sh' }, '🍯')] : []));
      m.bud.textContent = p.buddy ? BUDDIES[p.buddy.id].icon : '';
      m.bud.hidden = !p.buddy;
    }
    const extra: Record<string, string> = { funkinsel: s.g.b > 0 ? '🌋 Lava!' : s.g.a > 0 ? `🌋 in ${s.g.a}` : '', nova: s.g.b >= 0 ? `☄️ auf ${s.g.b + 1}` : '', paradox: s.g.a ? `📈 morgen ${s.g.a}` : '' };
    this.info.replaceChildren(h('div', { class: 'rd' }, h('small', null, 'Runde'), h('b', null, `${Math.max(1, Math.min(s.round, s.rounds))}`), h('small', null, `von ${s.rounds}`)), h('div', { class: 'pr' }, cr(''), h('b', null, s.price), ...(extra[s.boardId] ? [h('span', { class: 'xt' }, extra[s.boardId])] : [])), ...(s.final ? [h('div', { class: 'fin' }, 'Endspurt!')] : []));
  }
  show(on: boolean): void {
    this.cards.hidden = this.info.hidden = !on;
  }
  /** Große Ansage in der Mitte */
  async banner(text: string, sub = '', o: { color?: string; char?: CharacterId; ms?: number; cls?: string } = {}): Promise<void> {
    const el = h('div', { class: 'banner ' + (o.cls ?? ''), style: `--c:${o.color ?? (o.char ? getCharacter(o.char).colors.primary : '#ff4fa0')}` }, o.char ? face(o.char, 'big') : null, h('div', null, h('b', null, text), sub ? h('span', null, sub) : null));
    this.mid.append(el);
    await sleep((o.ms ?? 1300) / this.speed);
    el.classList.add('out');
    setTimeout(() => el.remove(), 260);
  }
  async say(who: 'host' | 'stoer' | 'geist', text: string, ms?: number): Promise<void> {
    const [n, i] = NAMES[who];
    const t = h('p');
    this.bubble.className = 'bubble ' + who;
    this.bubble.replaceChildren(h('span', { class: 'who' }, h('i', null, i), n), t);
    this.bubble.hidden = false;
    const step = 22 / this.speed;
    for (let k = 1; k <= text.length; k += 2) { t.textContent = text.slice(0, k + 1); if (k % 6 === 1) audio.sfx('hover', 0.7, who === 'stoer' ? 0.5 : who === 'geist' ? 1.6 : 1.1); await sleep(step); }
    await sleep((ms ?? 700 + text.length * 22) / this.speed);
    this.bubble.hidden = true;
  }
  async wheel(title: string, opts: string[], hit: number, tone: string, char: CharacterId | null): Promise<void> {
    const PAL: Record<string, string[]> = { gut: ['#ffd23f', '#37d5ff', '#7dee92', '#ff8ac2'], schlecht: ['#8c1c3a', '#5a1fb0', '#c2410c', '#3b2a6b'], chaos: ['#e83fc6', '#2be0e0', '#ffb02e', '#7c5cff'], stoer: ['#5a1fb0', '#1a1036', '#e0218a', '#2b1458'] };
    const pal = PAL[tone] ?? PAL['chaos']!, n = opts.length, N = 520, c = h('canvas', { width: N, height: N }), g = c.getContext('2d')!;
    g.translate(N / 2, N / 2);
    opts.forEach((o, i) => {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      g.fillStyle = pal[(i + (n % pal.length === 1 && i === n - 1 ? 1 : 0)) % pal.length]!;
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, N / 2 - 6, a, b); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke();
      g.save();
      g.rotate((a + b) / 2);
      g.textAlign = 'right'; g.textBaseline = 'middle';
      const words = o.split(' '), L: string[] = [];
      for (const w of words) { if (L.length && (L.at(-1) + ' ' + w).length <= 13) L[L.length - 1] += ' ' + w; else L.push(w); }
      const f = Math.min(36, 80 / L.length, 285 / Math.max(...L.map((x) => x.length)));
      g.font = `600 ${f}px Fredoka, sans-serif`; g.lineWidth = 6; g.strokeStyle = 'rgba(20,8,50,.75)'; g.fillStyle = '#fff';
      L.forEach((t, k) => { const y = (k - (L.length - 1) / 2) * f * 1.02; g.strokeText(t, N / 2 - 22, y); g.fillText(t, N / 2 - 22, y); });
      g.restore();
    });
    const el = h('div', { class: 'wheel ' + tone }, h('h3', null, title), h('div', { class: 'wb' }, c, h('i', { class: 'ptr' }), h('i', { class: 'hub' }, char ? face(char) : null)));
    this.mid.append(el);
    const end = 360 * 5 - ((hit + 0.5 + (Math.random() - 0.5) * 0.6) / n) * 360 - 90, D = 2600 / this.speed, t0 = performance.now();
    let lk = -1;
    await new Promise<void>((res) => {
      const f = (): void => {
        const k = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - k, 3), d = end * e;
        c.style.transform = `rotate(${d}deg)`;
        const q = Math.floor(d / (360 / n));
        if (q !== lk) { lk = q; audio.sfx('tick', 0.8); }
        if (k < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
    audio.sfx(tone === 'schlecht' || tone === 'stoer' ? 'bad' : 'good');
    el.append(h('div', { class: 'res' }, opts[hit]!));
    await sleep(1150 / this.speed);
    el.classList.add('out');
    setTimeout(() => el.remove(), 260);
  }
  async slots(from: CharacterId, what: string, to: CharacterId): Promise<void> {
    const A = h('div', { class: 'sl' }), B = h('div', { class: 'sl w' }), C = h('div', { class: 'sl' }), W = ['10 Glimmer', '20 Glimmer', 'alle Gegenstände', 'Glimmer tauschen', '1 Krone', 'Kronen tauschen'];
    const el = h('div', { class: 'slots' }, h('h3', null, 'Chaos-Automat'), h('div', { class: 'sr' }, A, h('i', null, '➜'), B, h('i', null, '➜'), C));
    this.mid.append(el);
    const faces = [...this.cards.querySelectorAll('.face')];
    let a = false, b = false, c = false, n = 0;
    const iv = setInterval(() => { n++; if (!a) A.replaceChildren(faces[n % faces.length]!.cloneNode(true)); if (!b) B.textContent = W[n % W.length]!; if (!c) C.replaceChildren(faces[(n + 2) % faces.length]!.cloneNode(true)); audio.sfx('tick', 0.4); }, 70);
    await sleep(900 / this.speed); a = true; A.replaceChildren(face(from)); A.classList.add('ok'); audio.sfx('pop');
    await sleep(700 / this.speed); c = true; C.replaceChildren(face(to)); C.classList.add('ok'); audio.sfx('pop');
    await sleep(800 / this.speed); b = true; B.textContent = what; B.classList.add('ok'); audio.sfx('event');
    clearInterval(iv);
    await sleep(1400 / this.speed);
    el.classList.add('out');
    setTimeout(() => el.remove(), 260);
  }
  overlay(el: HTMLElement): () => void {
    this.mid.append(el);
    return () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
  }
  dispose(): void {
    this.root.remove();
  }
}
function pulse(e: HTMLElement, cls: string): void {
  e.classList.remove('up', 'dn');
  void e.offsetWidth;
  e.classList.add(cls);
}
