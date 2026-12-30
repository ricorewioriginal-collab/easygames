import * as THREE from 'three';
import type { Ev, GameState, ItemId } from '@shared/core/types';
import { BUDDIES, ITEMS, OWN_DICE } from '@shared/core/items';
import { getCharacter } from '@shared/characters';
import { isPass } from '@shared/board/build';
import { FONT, glow, toon } from '../render/materials';
import { label } from '../render/fx';
import { model } from '../render/packs';
import { audio } from '../audio/audio';

import type { BoardView } from './boardview';
import { box, crownMesh, GOLD, mesh } from './props';
import { type Hud, sleep } from './hud';
import { SPACE } from './spaces';

/** Schwebender Würfelblock mit Zahl auf allen Seiten */
class Die {
  readonly root = new THREE.Group();
  private c = document.createElement('canvas');
  private tex: THREE.CanvasTexture;
  private n = -1;
  spin = true;
  constructor(color: string, private ink = '#fff') {
    this.c.width = this.c.height = 128;
    this.tex = new THREE.CanvasTexture(this.c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.root.add(mesh(box(1, 1, 1, 0.16), toon(color, { rough: 0.2 })));
    const m = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true }), g = new THREE.PlaneGeometry(0.86, 0.86);
    for (const [x, y] of [[0, 0], [0, Math.PI / 2], [0, Math.PI], [0, -Math.PI / 2], [Math.PI / 2, 0], [-Math.PI / 2, 0]] as const) { const q = new THREE.Mesh(g, m); q.rotation.set(x, y, 0); q.position.set(0, 0, 0.505).applyEuler(q.rotation); this.root.add(q); }
    this.set(1);
  }
  set(n: number): void {
    if (n === this.n) return;
    this.n = n;
    const g = this.c.getContext('2d')!;
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = this.ink;
    g.font = `700 104px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(n), 64, 71);
    this.tex.needsUpdate = true;
  }
  update(t: number): void {
    if (this.spin) { this.root.rotation.set(Math.sin(t * 5) * 0.35, t * 4.2, Math.cos(t * 4) * 0.25); }
  }
  dispose(): void { this.root.removeFromParent(); this.tex.dispose(); }
}
const PORT: Record<string, string> = { bienen: 'jump', boot: 'splat', vulkan: 'boom', lawine: 'boom', schlitten: 'slip', tor: 'portal', rad: 'item', ubahn: 'whoosh', portal: 'portal', polka: 'swap', knall: 'boom', zurueck: 'whoosh' };

/** Spielt Ereignisse des Regelwerks als Szenen auf dem Brett ab */
export class Director {
  private dice: Die[] = [];
  private roll: number[] = [];
  private stepL: THREE.Sprite | null = null;
  private stage: { g: THREE.Group; ped: THREE.Group[] } | null = null;
  private t = 0;
  lastWho = '';
  constructor(readonly v: BoardView, readonly hud: Hud) {
    v.e.onFrame.push(this.frame);
  }
  private frame = (dt: number): void => {
    this.t += dt;
    this.dice.forEach((d, i) => { d.update(this.t + i); if (d.spin && this.roll.length) d.set(this.roll[Math.floor(this.t * 17 + i * 3) % this.roll.length]!); });
  };
  dispose(): void {
    this.v.e.onFrame = this.v.e.onFrame.filter((f) => f !== this.frame);
    this.dice.forEach((d) => d.dispose());
  }
  private char(id: string) { return this.v.state!.players[id]!.character; }
  private name(id: string): string { return this.v.state!.players[id]!.name; }
  private pos(id: string): THREE.Vector3 { return this.v.tokens.get(id)!.root.position; }
  private txt(id: string, t: string, color: string, size = 1): void { const p = this.pos(id); this.v.fx.text(t, p.x, p.y + 2.5, p.z, color, size, 1.4); }
  /** Würfelblock über der Figur zeigen, solange sie an der Reihe ist */
  showDice(id: string, faces: number[], n = 1, own = false): void {
    this.clearDice();
    this.roll = faces;
    const c = getCharacter(this.char(id)).colors;
    for (let i = 0; i < n; i++) {
      const d = new Die(own ? c.secondary : '#ff4fa0'), p = this.v.tokens.get(id)!.root;
      d.root.position.set((i - (n - 1) / 2) * 1.25, 3.05, 0);
      p.add(d.root);
      this.dice.push(d);
    }
  }
  clearDice(): void {
    for (const d of this.dice) d.dispose();
    this.dice = [];
  }
  private steps(id: string, n: number): void {
    this.stepL?.removeFromParent();
    this.stepL = null;
    if (n <= 0) return;
    const l = label(String(n), '#fff', 1.15, getCharacter(this.char(id)).colors.secondary);
    l.position.y = 2.7;
    this.v.tokens.get(id)!.root.add(l);
    this.stepL = l;
  }
  /** Alle Figuren rücken auf ihre Plätze */
  settle(snap = false): Promise<unknown> {
    const v = this.v, L: Array<Promise<void>> = [];
    for (const id of v.state!.order) {
      const t = v.tokens.get(id)!, to = v.seat(id);
      if (t.root.position.distanceTo(to) < 0.05) continue;
      if (snap) t.root.position.copy(to);
      else { const a = t.root.position.clone(); L.push(v.anim(0.25, (k) => t.root.position.lerpVectors(a, to, k))); }
    }
    return Promise.all(L);
  }
  async play(ev: Ev, s: GameState): Promise<void> {
    const v = this.v, hud = this.hud;
    v.state = s;
    hud.speed = v.speed;
    if (ev.t !== 'end' && ev.t !== 'bonus') hud.update(s);
    await this.scene(ev, s);
    v.sync(s);
  }
  private async scene(ev: Ev, s: GameState): Promise<void> {
    const v = this.v, hud = this.hud, b = v.b, T = v.tokens, fx = v.fx;
    switch (ev.t) {
      case 'intro': {
        hud.show(false);
        const c = new THREE.Vector3(), all = b.nodes;
        for (const n of all) c.add(new THREE.Vector3(n.x, n.y, n.z));
        c.multiplyScalar(1 / all.length);
        let a = -0.5;
        v.look(() => c, 58, 0.62, a, 1.6);
        const turn = v.anim(5.2, (k) => { a = -0.5 + k; v.look(() => c, 58 - k * 12, 0.62, a, 1.6); });
        void hud.banner(b.def.name, b.def.sub, { ms: 3000, cls: 'world' });
        await sleep(1500);
        await hud.say('host', `Willkommen in ${b.def.name}! ${b.def.rules[0]}`);
        await turn;
        hud.show(true);
        v.look(() => v.node(b.start), 15);
        await v.wait(0.9);
        break;
      }
      case 'order': {
        for (const id of s.order) this.showOrder(id, ev.rolls[id]!);
        audio.sfx('dice');
        v.look(() => v.node(b.start), 13, 0.5);
        await v.wait(0.7);
        audio.sfx('diceLand');
        await hud.banner('Los geht’s!', s.order.map((x) => this.name(x)).join(' → '), { ms: 2300 });
        for (const id of s.order) T.get(id)!.root.getObjectByName('ord')?.removeFromParent();
        break;
      }
      case 'round':
        v.sync(s);
        audio.sfx('turn');
        await hud.banner(`Runde ${s.round}`, s.round === s.rounds ? 'Die letzte Runde!' : s.rounds - s.round < 5 ? `Noch ${s.rounds - s.round + 1} Runden` : '', { color: '#7c5cff', ms: 900 });
        break;
      case 'turn': {
        await this.settle();
        v.follow(ev.p, 14);
        audio.sfx('turn');
        if (this.lastWho !== ev.p) await hud.banner(this.name(ev.p), 'ist dran!', { char: this.char(ev.p), ms: 850 });
        this.lastWho = ev.p;
        break;
      }
      case 'dice': {
        const t = T.get(ev.p)!, faces = ev.own ? OWN_DICE[this.char(ev.p)]!.faces : ev.note ? [1, 2, 3] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        v.follow(ev.p, 11);
        this.showDice(ev.p, faces, ev.dice.length, ev.own);
        audio.sfx('dice');
        await v.wait(0.45);
        for (const [i, n] of ev.dice.entries()) {
          t.rig.play('jump', { speed: 1.5 });
          const y0 = t.root.position.y;
          await v.anim(0.2, (k) => { t.rig.root.position.y = Math.sin(k * Math.PI * 0.5) * 0.75; });
          const d = this.dice[i]!;
          d.spin = false;
          d.root.rotation.set(0, 0, 0);
          d.set(n);
          audio.sfx('diceLand');
          fx.burst(t.root.position.x + d.root.position.x, y0 + 3.1, t.root.position.z, [0xffffff, 0xffd23f], 14, { v: 4, shape: 1, size: 0.35 });
          await v.anim(0.2, (k) => { t.rig.root.position.y = Math.cos(k * Math.PI * 0.5) * 0.75; d.root.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.35); });
          t.rig.root.position.y = 0;
        }
        t.rig.play('idle');
        await v.wait(0.35);
        if (ev.plus || ev.dice.length > 1) await hud.banner(String(ev.total), [ev.dice.join(' + '), ev.plus ? `+${ev.plus}` : ''].join(' '), { char: this.char(ev.p), ms: 800 });
        else if (ev.note) await hud.banner(ev.note, '', { ms: 800, color: '#e0a020' });
        this.clearDice();
        this.steps(ev.p, ev.total);
        v.follow(ev.p, 15);
        break;
      }
      case 'walk': {
        const t = T.get(ev.p)!;
        v.follow(ev.p, 15);
        let n = ev.left + ev.path.filter((x) => !isPass(b.nodes[x]!.kind)).length;
        for (const [i, x] of ev.path.entries()) {
          const last = i === ev.path.length - 1, pass = isPass(b.nodes[x]!.kind);
          await v.hop(ev.p, last && !ev.left ? v.seat(ev.p, x) : v.node(x), pass ? 0.2 : 0.26);
          if (!pass) this.steps(ev.p, --n);
          audio.sfx('step', 1, 1 + (i % 4) * 0.08);
          fx.burst(t.root.position.x, t.root.position.y + 0.1, t.root.position.z, 0xffffff, 3, { v: 1.2, size: 0.22 });
          const g = v.gates.find((q) => q.node === x);
          if (g) { g.open(); audio.sfx('shop'); }
        }
        t.rig.play('idle');
        void this.settle();
        break;
      }
      case 'land': {
        this.steps(ev.p, 0);
        const p = this.pos(ev.p), S = SPACE[ev.kind];
        fx.ring(p.x, p.y + 0.1, p.z, S.color, 3.4, 0.6);
        fx.burst(p.x, p.y + 0.2, p.z, S.color, 12, { v: 3, size: 0.35 });
        audio.sfx(ev.kind === 'red' || ev.kind === 'unlucky' || ev.kind === 'villain' ? 'bad' : ev.kind === 'blue' ? 'pop' : 'event', 0.8);
        await this.settle();
        if (!['blue', 'red', 'start'].includes(ev.kind)) await hud.banner(S.name, S.desc, { color: '#' + new THREE.Color(S.color).getHexString(), ms: 1150 });
        else await v.wait(0.2);
        break;
      }
      case 'coins': {
        if (!ev.d) { this.txt(ev.p, '±0', '#d8d2ff', 0.9); await v.wait(0.35); break; }
        const p = this.pos(ev.p), up = ev.d > 0;
        this.txt(ev.p, `${up ? '+' : '−'}${Math.abs(ev.d)}`, up ? '#ffe27a' : '#ff7a8a', 1.15);
        const n = Math.min(10, Math.abs(ev.d)), a = p.clone();
        for (let i = 0; i < n; i++) {
          const m = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 18).rotateX(Math.PI / 2), GOLD()), q = i * 2.4;
          v.scene.add(m);
          void v.anim(0.5 + i * 0.05, (k) => {
            if (up) m.position.set(a.x + Math.cos(q) * (1 - k) * 0.9, a.y + 4.2 * (1 - k) + 0.8, a.z + Math.sin(q) * (1 - k) * 0.9);
            else m.position.set(a.x + Math.cos(q) * k * 1.9, a.y + 1 + Math.sin(k * Math.PI) * 1.6 - k, a.z + Math.sin(q) * k * 1.9);
            m.rotation.y = k * 9;
          }).then(() => m.removeFromParent());
        }
        audio.sfx(up ? 'coin' : 'coinLoss');
        T.get(ev.p)!.rig.play(up ? 'cheer' : 'shock');
        await v.wait(0.62);
        break;
      }
      case 'steal': {
        const a = this.pos(ev.from).clone(), c = this.pos(ev.to);
        v.look(() => a.clone().lerp(c, 0.5), Math.min(34, 12 + a.distanceTo(c)));
        await v.wait(0.45);
        if (ev.why === 'Flacker') await this.flit(ev.from, ev.to);
        audio.sfx('steal');
        this.txt(ev.from, '−' + ev.n, '#ff7a8a', 1.1);
        T.get(ev.from)!.rig.play('shock');
        for (let i = 0; i < Math.min(9, ev.n); i++) {
          const m = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 18).rotateX(Math.PI / 2), GOLD());
          v.scene.add(m);
          void v.wait(i * 0.05).then(() => v.anim(0.65, (k) => { m.position.lerpVectors(a, c, k); m.position.y += 1 + Math.sin(k * Math.PI) * 3; m.rotation.y = k * 12; })).then(() => m.removeFromParent());
        }
        await v.wait(0.95);
        this.txt(ev.to, '+' + ev.n, '#ffe27a', 1.1);
        audio.sfx('coin');
        T.get(ev.to)!.rig.play('cheer');
        await v.wait(0.45);
        v.follow(s.cur);
        break;
      }
      case 'crown': {
        const t = T.get(ev.p)!, m = crownMesh(), p = t.root.position;
        v.look(() => p, 10.5, 0.35);
        if (!ev.p) break;
        v.crown.userData['busy'] = true;
        v.crown.visible = false;
        v.scene.add(m);
        audio.jingle('j_krone');
        v.host.talk = 2;
        await v.anim(1.3, (k) => { m.position.set(p.x, p.y + 5.5 - k * 2.6, p.z); m.rotation.y = k * 9; m.scale.setScalar(0.6 + k * 0.6); if (Math.random() < 0.6) fx.burst(m.position.x, m.position.y, m.position.z, 0xffe27a, 2, { v: 2, shape: 1, size: 0.4 }); });
        fx.confetti(p.x, p.y + 4, p.z, 90, 5);
        fx.ring(p.x, p.y + 1, p.z, 0xffe27a, 6, 0.8);
        t.rig.play('celebrate');
        await hud.banner('Krone!', `${this.name(ev.p)} hat jetzt ${s.players[ev.p]!.crowns}`, { char: this.char(ev.p), ms: 1900, cls: 'gold' });
        m.removeFromParent();
        v.crown.userData['busy'] = false;
        break;
      }
      case 'crownSteal': {
        const a = this.pos(ev.from).clone(), c = this.pos(ev.to), m = crownMesh();
        v.look(() => a.clone().lerp(c, 0.5), Math.min(34, 12 + a.distanceTo(c)));
        if (ev.why === 'Flacker') await this.flit(ev.from, ev.to);
        v.scene.add(m);
        audio.sfx('steal');
        T.get(ev.from)!.rig.play('lose');
        await v.anim(1.5, (k) => { m.position.lerpVectors(a, c, k); m.position.y += 2 + Math.sin(k * Math.PI) * 4; m.rotation.y = k * 12; });
        m.removeFromParent();
        audio.jingle('j_krone');
        T.get(ev.to)!.rig.play('celebrate');
        await hud.banner('Krone geklaut!', `${this.name(ev.from)} ➜ ${this.name(ev.to)}`, { char: this.char(ev.to), ms: 1700, cls: 'gold' });
        v.follow(s.cur);
        break;
      }
      case 'crownMove': {
        if (ev.node < 0) {
          v.sync(s);
          v.overview();
          await hud.banner('Neue Zelte!', 'In einem der drei steckt die Krone', { ms: 1900, cls: 'gold' });
        } else {
          v.crown.userData['busy'] = false;
          v.look(() => v.node(ev.node), 12, 0.5, 0, 3.2);
          await v.wait(0.9);
          v.setCrown(ev.node);
          const p = v.node(ev.node);
          v.host.talk = 1.5;
          audio.sfx('fanfare', 0.8);
          fx.burst(p.x, p.y + 1.4, p.z, 0xffe27a, 40, { v: 6, shape: 1, size: 0.5 });
          fx.ring(p.x, p.y + 0.2, p.z, 0xffe27a, 6, 0.8);
          await hud.banner('Hier ist die Krone!', `${s.price} Glimmer`, { ms: 1400, cls: 'gold' });
        }
        v.follow(s.cur);
        await v.wait(0.5);
        break;
      }
      case 'tent': {
        const g = v.tentAt(ev.node), p = g ? g.position : v.node(ev.node);
        v.look(() => p, 9, 0.4);
        audio.sfx('dice');
        await v.anim(1.5, (k) => { if (g) g.rotation.z = Math.sin(k * 40) * 0.05 * (1 - k); });
        if (g) g.rotation.z = 0;
        if (ev.real) { fx.confetti(p.x, p.y + 4, p.z, 60, 4); audio.sfx('win'); await hud.banner('Volltreffer!', 'Die Krone war hier!', { ms: 1100, cls: 'gold' }); }
        else { fx.burst(p.x, p.y + 2, p.z, [0x7a6a9a, 0xb0a4d0], 30, { v: 4, size: 0.7 }); audio.sfx('lose'); T.get(ev.p)!.rig.play('lose'); await hud.banner('Leeres Zelt!', 'Nur Konfetti vom letzten Jahr …', { ms: 1500, color: '#6a5a9a' }); }
        v.follow(s.cur);
        break;
      }
      case 'item': {
        await this.pop(ev.p, ITEMS[ev.item].icon);
        audio.sfx('item');
        await hud.banner(`${ITEMS[ev.item].icon} ${ITEMS[ev.item].name}`, ITEMS[ev.item].desc, { char: this.char(ev.p), ms: 1200 });
        break;
      }
      case 'use': await this.use(ev.p, ev.item, ev.target); break;
      case 'port': await this.port(ev.p, ev.to, ev.how); break;
      case 'swap': {
        audio.sfx('swap');
        const A = v.seat(ev.a), B = v.seat(ev.b);
        v.look(() => this.pos(ev.a).clone().lerp(this.pos(ev.b), 0.5), 20);
        await Promise.all([v.fly(ev.a, A, 1.3, 8, 3), v.fly(ev.b, B, 1.3, 5, 3)]);
        audio.sfx('pop');
        v.follow(s.cur);
        break;
      }
      case 'wheel': await hud.wheel(ev.title, ev.opts, ev.hit, ev.tone, this.char(ev.p)); break;
      case 'chaos': audio.sfx('event'); await hud.slots(this.char(ev.from), ev.what, this.char(ev.to)); break;
      case 'trap': {
        const p = this.pos(ev.p);
        fx.burst(p.x, p.y + 0.6, p.z, [0xffc933, 0xffffff], 26, { v: 5, shape: 1 });
        audio.sfx('smash');
        T.get(ev.p)!.rig.play('shock');
        await hud.banner('Zugeschnappt!', `Die Falle gehört ${this.name(ev.owner)}`, { char: this.char(ev.owner), ms: 1300 });
        break;
      }
      case 'buddyNew': {
        v.sync(s);
        v.look(() => v.node(ev.node), 9, 0.4);
        audio.sfx('fanfare', 0.7);
        await v.wait(0.7);
        await hud.banner(`${BUDDIES[ev.id].icon} ${BUDDIES[ev.id].name} ist da!`, BUDDIES[ev.id].desc, { color: '#2fc26b', ms: 2300 });
        break;
      }
      case 'buddyGet':
        v.sync(s);
        v.look(() => this.pos(ev.p), 8, 0.35);
        audio.sfx('win');
        T.get(ev.p)!.rig.play('celebrate');
        await hud.banner(`${BUDDIES[ev.id].icon} ${BUDDIES[ev.id].name} begleitet ${this.name(ev.p)}`, 'für drei Runden', { char: this.char(ev.p), ms: 1900 });
        v.follow(s.cur);
        break;
      case 'buddyBye': await hud.banner(`${BUDDIES[ev.id].icon} Tschüss, ${BUDDIES[ev.id].name}!`, '', { ms: 1000, color: '#2fc26b' }); break;
      case 'board': {
        const nodes = ev.nodes ?? [];
        if (nodes.length) {
          const c = new THREE.Vector3();
          for (const n of nodes) c.add(v.node(n));
          c.multiplyScalar(1 / nodes.length);
          v.look(() => c, Math.min(42, 16 + nodes.length), 0.75, 0, 3);
          await v.wait(0.5);
        } else if (['wurzeln', 'brodeln', 'lavaweg'].includes(ev.id)) v.overview();
        const say = hud.say(ev.id === 'ausbruch' || ev.id.startsWith('meteor') ? 'host' : 'host', ev.text);
        v.host.talk = 2;
        const big = ['ausbruch', 'meteor', 'glocke', 'knorrschlecht'].includes(ev.id);
        audio.sfx(big ? 'boom' : ev.id.startsWith('turm') ? 'fanfare' : 'event');
        if (big) v.shake = 0.7;
        const d = v.sc.event(ev.id, nodes, fx);
        await Promise.all([say, v.wait(d)]);
        v.follow(s.cur);
        break;
      }
      case 'ghost': audio.sfx('portal'); await hud.say('geist', 'Huuu … wen soll ich für dich besuchen?', 500); break;
      case 'final': {
        audio.music('finale');
        audio.sfx('fanfare');
        v.overview();
        await hud.banner('Endspurt!', `Die letzten ${s.lastRounds} Runden: Blaue und rote Felder zählen doppelt, Begegnungen enden im Duell!`, { ms: 3000, color: '#ff3e6d', cls: 'world' });
        await hud.say('host', `${this.name(ev.p)} liegt hinten und darf am Endspurt-Rad drehen!`);
        break;
      }
      case 'say':
        if (ev.who === 'stoer') { audio.jingle('j_stoer'); v.shake = 0.3; }
        v.host.talk = 1.5;
        await hud.say(ev.who, ev.text);
        break;
      case 'miniResult': break; // zeigt die Minispiel-Bühne
      case 'bonus': {
        await this.ceremony(s);
        await hud.say('host', `Die ${ev.name} geht an … ${ev.why}!`);
        audio.jingle('j_krone');
        for (const id of ev.ids) { const p = this.pos(id); T.get(id)!.rig.play('celebrate'); fx.confetti(p.x, p.y + 4, p.z, 60, 2.5); void this.pop(id, '👑'); }
        await hud.banner(ev.name, ev.ids.map((x) => this.name(x)).join(' & '), { char: this.char(ev.ids[0]!), ms: 2200, cls: 'gold' });
        hud.update(s);
        break;
      }
      case 'end': {
        await this.ceremony(s);
        await hud.say('host', 'Und der Partykönig heißt …');
        audio.sfx('dice');
        const H = [3.2, 2.1, 1.3, 0.6];
        await Promise.all(ev.rank.map(async (id, i) => {
          const g = this.stage!.ped[s.order.indexOf(id)]!, t = T.get(id)!, y0 = t.root.position.y;
          await v.wait((3 - i) * 0.5);
          await v.anim(0.9, (k) => { g.scale.y = 0.6 + (H[i]! - 0.6) * k; t.root.position.y = y0 + (H[i]! - 0.6) * k; });
          audio.sfx('pop');
          if (i === 3) t.rig.play('lose');
        }));
        audio.music(null);
        audio.jingle('j_krone');
        const w = ev.rank[0]!, p = this.pos(w);
        v.look(() => p, 13, 0.18);
        const c = crownMesh();
        c.scale.setScalar(1.1);
        v.scene.add(c);
        void v.anim(1.2, (k) => { c.position.set(p.x, p.y + 6 - k * 3, p.z); c.rotation.y = k * 8; });
        for (const id of ev.rank.slice(0, 3)) T.get(id)!.rig.play(id === w ? 'win' : 'dance');
        for (let i = 0; i < 4; i++) { fx.confetti(p.x + (i - 1.5) * 4, p.y + 4, p.z, 70, 5); audio.sfx('jubel', 0.8); await v.wait(0.4); }
        await hud.banner(`${this.name(w)} gewinnt!`, getCharacter(this.char(w)).lines.win, { char: this.char(w), ms: 2600, cls: 'gold' });
        break;
      }
    }
  }
  private showOrder(id: string, n: number): void {
    const d = new Die('#ff4fa0');
    d.root.name = 'ord';
    d.root.position.y = 3;
    d.set(n);
    d.root.scale.setScalar(0.9);
    this.v.tokens.get(id)!.root.add(d.root);
  }
  /** Gegenstand steigt über der Figur auf */
  private async pop(id: string, icon: string): Promise<void> {
    const p = this.pos(id);
    this.v.fx.text(icon, p.x, p.y + 2.4, p.z, '#fff', 2, 1.1);
    this.v.fx.burst(p.x, p.y + 2, p.z, [0xffffff, 0xffd23f], 12, { v: 3, shape: 1 });
    await this.v.wait(0.3);
  }
  private async use(id: string, item: ItemId, target?: string): Promise<void> {
    const v = this.v, t = v.tokens.get(id)!;
    t.rig.play('point');
    audio.sfx(item === 'schild' ? 'item' : item === 'glocke' ? 'turn' : 'got');
    await this.pop(id, ITEMS[item].icon);
    const p = this.pos(id);
    if (item === 'schild' && !v.state!.players[id]!.shield) { v.fx.ring(p.x, p.y + 1, p.z, 0x7fe0ff, 5); return this.hud.banner('Abgewehrt!', `Der Schutzschirm rettet ${this.name(id)}`, { char: this.char(id), ms: 1400 }); }
    if (target) {
      const q = this.pos(target);
      v.look(() => q, 12);
      const ic = label(ITEMS[item].icon, '#fff', 1.4);
      v.scene.add(ic);
      const a = p.clone();
      await v.anim(0.8, (k) => { ic.position.lerpVectors(a, q, k); ic.position.y += 2 + Math.sin(k * Math.PI) * 3; });
      ic.removeFromParent();
      v.fx.burst(q.x, q.y + 1.2, q.z, 0xffc933, 18, { v: 4 });
      audio.sfx('hit');
      v.tokens.get(target)!.rig.play('shock');
    }
    await this.hud.banner(`${ITEMS[item].icon} ${ITEMS[item].name}`, target ? `trifft ${this.name(target)}` : ITEMS[item].desc, { char: this.char(id), ms: 950 });
    v.sync(v.state!);
    v.follow(id);
  }
  /** Geist Flacker fliegt vom einen zum anderen */
  private async flit(from: string, to: string): Promise<void> {
    const v = this.v, g = new THREE.Group(), w = toon(0xf3ecff, { emissive: 0xb9a6ff, emissiveIntensity: 0.45 }).clone();
    w.transparent = true;
    w.opacity = 0.9;
    g.add(mesh(new THREE.SphereGeometry(0.7, 24, 18), w), mesh(new THREE.CylinderGeometry(0.7, 0.85, 0.8, 24, 1, true), w, 0, -0.4, 0));
    for (const x of [-0.24, 0.24]) g.add(mesh(new THREE.SphereGeometry(0.11, 10, 10), glow(0x2a1a4a), x, 0.1, 0.62));
    v.scene.add(g);
    const a = this.pos(to).clone(), b = this.pos(from).clone();
    audio.sfx('portal');
    await v.anim(1.1, (k) => { g.position.lerpVectors(a, b, k); g.position.y += 2.6 + Math.sin(k * 9) * 0.4; g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); });
    v.fx.burst(b.x, b.y + 1.5, b.z, 0xc9b8ff, 24, { v: 4 });
    void v.anim(0.9, (k) => { g.position.lerpVectors(b, a, k); g.position.y += 2.6; g.rotation.y = Math.atan2(a.x - b.x, a.z - b.z); w.opacity = 0.9 * (1 - k * k); }).then(() => g.removeFromParent());
  }
  private async port(id: string, node: number, how: string): Promise<void> {
    const v = this.v, t = v.tokens.get(id)!, to = v.seat(id, node), fx = v.fx, p = t.root.position, mover = new THREE.Group();
    v.follow(id, 17);
    audio.sfx(PORT[how] ?? 'whoosh');
    const puff = (c: number | number[]): void => fx.burst(p.x, p.y + 1, p.z, c, 24, { v: 4, size: 0.5 });
    const ride = async (o: THREE.Object3D, dur: number, hgt: number): Promise<void> => {
      mover.add(o);
      t.root.add(mover);
      const a = p.clone();
      t.rig.faceTowards(Math.atan2(to.x - a.x, to.z - a.z));
      o.rotation.y = Math.atan2(to.x - a.x, to.z - a.z);
      await v.fly(id, to, dur, hgt);
      mover.removeFromParent();
    };
    if (how === 'portal' || how === 'tor' || how === 'ubahn') {
      const c = how === 'ubahn' ? 0x2ee6e6 : how === 'tor' ? 0x7dff6a : 0xb06bff;
      t.rig.play('teleportOut');
      fx.ring(p.x, p.y + 0.2, p.z, c, 4, 0.7);
      puff(c);
      await v.wait(0.75);
      p.copy(to);
      await v.wait(0.35);
      audio.sfx(PORT[how]!);
      t.rig.play('teleportIn');
      fx.ring(p.x, p.y + 0.2, p.z, c, 4, 0.7);
      puff(c);
      await v.wait(0.8);
      t.rig.play('idle');
    } else if (how === 'vulkan' || how === 'knall' || how === 'lawine') {
      puff(how === 'lawine' ? 0xffffff : [0xff5a1a, 0xffc23a, 0x5a4a5a]);
      v.shake = 0.6;
      t.rig.play('shock');
      await v.fly(id, to, 1.6, 13, 14);
      puff(0xffffff);
      audio.sfx('bump');
    } else if (how === 'boot') await ride(model('mini/ship', 2.4), 2, 0.4);
    else if (how === 'schlitten') await ride(mesh(box(1, 0.25, 1.8, 0.1), toon(0xff4d6d), 0, 0.15, 0), 1.4, 0.3);
    else if (how === 'rad') await ride(mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, 7, 1.6, 1.5), toon(0xffd23f), 0, 1, 0), 2.2, 11);
    else if (how === 'bienen') await ride(mesh(new THREE.TorusGeometry(0.8, 0.12, 10, 30).rotateX(1.57), GOLD(), 0, 0.1, 0), 1.9, 8);
    else await v.fly(id, to, 1.1, 6, how === 'zurueck' ? 14 : 4);
    t.rig.play('idle');
    audio.sfx('pop');
    void this.settle();
    await v.wait(0.35);
  }
  /** Siegerbühne hoch über dem Brett */
  private async ceremony(s: GameState): Promise<void> {
    if (this.stage) return;
    const v = this.v, g = new THREE.Group(), Y = 90;
    this.hud.show(false);
    this.steps(s.cur, 0);
    g.position.set(0, Y, 0);
    const d = mesh(new THREE.CylinderGeometry(11, 10, 1, 64), toon(0x7c5cff), 0, -0.5, 0);
    g.add(d, mesh(new THREE.TorusGeometry(11, 0.3, 12, 80).rotateX(1.57), GOLD()));
    for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; g.add(mesh(new THREE.SphereGeometry(0.22, 12, 10), glow([0xffd23f, 0xff4fa0, 0x3fd0ff][i % 3]!), Math.sin(a) * 11, 0.35, Math.cos(a) * 11, false)); }
    for (const x of [-7.4, 7.4]) { const c = mesh(new THREE.ConeGeometry(2.4, 14, 24, 1, true).translate(0, -7, 0), glow(0xffe9a0, 0.14), x, 12, -6, false); c.rotation.z = x > 0 ? -0.35 : 0.35; g.add(c); }
    const ped = s.order.map((id, i) => { const q = new THREE.Group(), c = getCharacter(this.char(id)).colors; q.add(mesh(new THREE.CylinderGeometry(1.25, 1.4, 1, 32), toon(c.primary), 0, 0.5, 0)); q.position.set((i - 1.5) * 3.6, 0, 0); q.scale.y = 0.6; g.add(q); return q; });
    v.scene.add(g);
    this.stage = { g, ped };
    s.order.forEach((id, i) => { const t = v.tokens.get(id)!; t.root.position.set((i - 1.5) * 3.6, Y + 0.6, 0); t.rig.root.rotation.y = 0; t.rig.play('idle'); });
    v.host.root.position.set(0, Y, -4.4);
    v.host.root.scale.setScalar(1.7);
    v.host.root.visible = true;
    v.crown.visible = false;
    v.crown.userData['busy'] = true;
    v.look(() => new THREE.Vector3(0, Y + 2.2, 0), v.e.aspect < 0.85 ? 29 : 17, 0.2, 0, 30);
    audio.music('menue');
    audio.sfx('jubel');
    await this.hud.banner('Siegerehrung', '', { ms: 1500, cls: 'world' });
  }
}
