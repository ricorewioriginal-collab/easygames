// Oberfläche der Echtzeit-Besuche: Raum öffnen, beitreten, Figuren, Chat, Helfen, Schenken, Filialen, Lichterjagd.
import type { App } from '../app';
import { BUILDING, BUILDINGS } from '../catalogs/buildings';
import { pieceInfo } from '../catalogs/extras';
import { ITEM } from '../catalogs/items';
import { City, isBeach, isWater, key } from '../core/city';
import type { Building, CityState, Rot } from '../core/types';
import { filterChat, liveAvailable, LiveRoom, PHRASES } from '../online/live';
import { EMOTES, normCode, type PlayerInfo } from '../online/protocol';
import { AVATAR_LOOKS } from '../story/cast';
import { helpable } from '../social/codec';
import { h, num } from './dom';
import { icon } from './icons';

export interface Friend {
  pid: string;
  name: string;
  city: string;
  code: string;
}

export class LiveUi {
  room: LiveRoom | null = null;
  /** Beim Besuch: die Stadt des Gastgebers */
  visit: City | null = null;
  private bar: HTMLElement | null = null;
  private log: HTMLElement | null = null;
  private labels = new Map<string, HTMLElement>();
  private huntLeft = 0;
  private huntTeam = 0;
  private huntTimer = 0;
  private lastSend = 0;
  private autoWalk = 0;
  /** Aufstellen in der Freundesstadt */
  placing: { def: string; fr: boolean; rot: Rot; x: number; y: number } | null = null;

  constructor(private app: App) {}
  get me(): PlayerInfo {
    const p = this.app.profile;
    return { pid: p.pid!, name: p.name, look: p.look ?? 0, x: 23.5, z: 25.7 };
  }
  get hosting(): boolean {
    return this.room?.role === 'host';
  }
  link(): string {
    const w = window as unknown as { EasyGamesLink?: { share(u: string): string; home(): string } };
    const base = w.EasyGamesLink ? w.EasyGamesLink.home() + 'lumenau/' : 'https://ricorewioriginal-collab.github.io/easygames/lumenau/';
    return `${base}?besuch=${this.app.profile.code}`;
  }

  // ================================================================ öffnen, beitreten, beenden
  open(): void {
    const a = this.app;
    if (!liveAvailable()) return a.fail('Online geht in dieser Fassung nicht.');
    if (a.city.creative || a.slot !== 'main') return a.fail('Öffne dafür deine eigene Stadt, nicht den Sandkasten.');
    if (this.room) return;
    this.room = new LiveRoom('host', a.profile.code!, this.me, this.hooks());
    this.showBar();
    a.hud();
  }
  join(code: string): void {
    const a = this.app, c = normCode(code);
    if (!liveAvailable()) return a.fail('Online geht in dieser Fassung nicht.');
    if (c.length !== 6) return a.fail('Der Code hat sechs Zeichen, zum Beispiel K7M2QX.');
    if (c === a.profile.code) return a.fail('Das ist dein eigener Code. Schick ihn deinen Freunden!');
    if (a.city.creative) return a.fail('Besuche startest du aus deiner eigenen Stadt.');
    this.leave();
    a.closePanel();
    a.toast('🌐 Verbinde …');
    this.room = new LiveRoom('guest', c, this.me, this.hooks());
    this.showBar();
  }
  /** Beendet Raum oder Besuch und räumt auf. */
  leave(quiet = true): void {
    const r = this.room;
    this.room = null;
    r?.close();
    this.cleanup();
    if (!quiet) this.app.toast(r?.role === 'host' ? '🌐 Deine Stadt ist wieder privat.' : '🏠 Willkommen zurück!');
  }
  private cleanup(): void {
    const w = this.app.world;
    for (const id of [...this.labels.keys()]) this.removePlayer(id);
    clearInterval(this.huntTimer);
    w.clearLanterns();
    this.placing = null;
    this.bar?.remove();
    this.log?.remove();
    this.bar = this.log = null;
    document.getElementById('huntbar')?.remove();
    if (this.visit) {
      this.visit = null;
      w.statusFor = null;
      w.showGhost(null);
      this.app.ui.classList.remove('visiting');
      w.setCity(this.app.city);
      this.app.saveNow();
    }
    this.app.hud();
  }

  private hooks(): ConstructorParameters<typeof LiveRoom>[3] {
    const a = this.app;
    return {
      city: () => a.city,
      freeSpots: (n) => this.spots(n),
      joined: (p) => {
        this.addPlayer(p);
        if (this.hosting) { a.toast(`👋 ${p.name} besucht dich!`, 'good'); a.audio.play('quest'); this.addPlayer(this.me); }
        this.showBar();
      },
      left: (pid, name) => { this.removePlayer(pid); a.toast(`${name} ist gegangen.`); if (this.hosting && !this.room?.count) this.removePlayer(a.profile.pid!); this.showBar(); },
      moved: (p) => a.world.tag('p:' + p.pid)?.walkTo(p.x, p.z),
      emote: (pid, e) => this.emote(pid, e),
      chat: (pid, name, t) => this.say(pid, name, t),
      notice: (t, good) => a.toast(t, good ? 'good' : ''),
      cityLoaded: (s, host) => this.arrived(s, host),
      cityChanged: () => { this.visit && (this.visit = this.refresh(this.visit.s)); },
      hunt: (_on, l, left, team) => this.hunt(l, left, team),
      caught: (i, by, team) => {
        a.world.removeLantern(i);
        this.huntTeam = team;
        if (by === a.profile.pid) a.audio.play('coin', team % 13);
        this.huntBar();
      },
      huntEnd: (team, own) => this.huntEnd(team, own),
      ended: (reason) => { this.room = null; this.cleanup(); a.openPanel('Online', h('div', {}, h('p', {}, reason), h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => a.closePanel() }, 'Alles klar')))); },
      allow: (text) => this.ask(text),
    };
  }
  private refresh(s: CityState): City {
    const c = new City(s, () => Date.now());
    const w = this.app.world as unknown as { city: City };
    w.city = c;
    this.app.world.sync();
    return c;
  }
  private arrived(s: CityState, host: PlayerInfo): void {
    const a = this.app;
    a.saveNow();
    a.setTool('normal');
    a.closePanel();
    this.visit = new City(s, () => Date.now());
    a.ui.classList.add('visiting');
    a.world.statusFor = (b) => (this.canHelp(b, host.pid) ? 'help' : undefined);
    a.world.setCity(this.visit);
    this.addPlayer({ ...this.room!.me });
    this.remember(host, s.name);
    a.audio.play('horn');
    a.toast(`🏡 Willkommen in ${s.name}!`, 'good');
    this.showBar();
    a.hud();
  }
  private canHelp(b: Building, nid: string): boolean {
    return helpable(b.def) && this.app.city.helpsLeft(nid) > 0 && !this.app.city.helpedToday(nid, b.uid);
  }
  private remember(p: PlayerInfo, city: string): void {
    const pr = this.app.profile, list = (pr.friends ??= []);
    const f = { pid: p.pid, name: p.name, city, code: this.room!.code };
    pr.friends = [f, ...list.filter((x) => x.pid !== p.pid && x.code !== f.code)].slice(0, 60);
    this.app.saveProfile();
  }
  private ask(text: string): Promise<boolean> {
    return new Promise((res) => {
      const el = h('div', { class: 'askbox', role: 'alertdialog' }, h('p', {}, text), h('div', { class: 'btns' }, h('button', { class: 'btn good', onclick: () => done(true) }, 'Gern!'), h('button', { class: 'btn alt', onclick: () => done(false) }, 'Nein, danke')));
      const done = (v: boolean): void => { clearTimeout(t); el.remove(); res(v); };
      const t = setTimeout(() => done(false), 8000);
      this.app.ui.append(el);
      this.app.audio.play('pop');
      el.querySelector('button')?.focus();
    });
  }
  private spots(n: number): [number, number][] {
    const c = this.app.city, occ = c.occupancy(), out: [number, number][] = [];
    const all: [number, number][] = [];
    for (const s of c.s.sectors) {
      const [sx, sy] = s.split(',').map(Number) as [number, number];
      for (let i = 0; i < 64; i++) { const x = sx * 8 + (i % 8), y = sy * 8 + Math.floor(i / 8); if (!occ.has(key(x, y)) && !isWater(x, y) && !isBeach(x, y)) all.push([x + 0.5, y + 0.5]); }
    }
    while (out.length < n && all.length) out.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]!);
    return out;
  }

  // ================================================================ Figuren und Namen
  private addPlayer(p: PlayerInfo): void {
    const w = this.app.world;
    if (w.tag('p:' + p.pid)) return;
    const ch = w.addTag('p:' + p.pid, AVATAR_LOOKS[p.look % AVATAR_LOOKS.length]!, p.x, p.z, p.name, 0.72);
    ch.speed = 2.6;
    ch.play('wave');
    const el = h('div', { class: `ptag ${p.pid === this.app.profile.pid ? 'me' : ''}` }, h('b', {}, p.name));
    document.body.append(el);
    this.labels.set(p.pid, el);
  }
  private removePlayer(pid: string): void {
    this.app.world.removeTag('p:' + pid);
    this.labels.get(pid)?.remove();
    this.labels.delete(pid);
  }
  private bubble(pid: string, text: string, big = false): void {
    const el = this.labels.get(pid);
    if (!el) return;
    el.querySelector('span')?.remove();
    const b = h('span', { class: big ? 'big' : '' }, text);
    el.prepend(b);
    setTimeout(() => b.remove(), big ? 2200 : 5000);
  }
  private emote(pid: string, e: string): void {
    this.bubble(pid, e, true);
    this.app.world.tag('p:' + pid)?.play(e === '👋' ? 'wave' : e === '💃' ? 'dance' : 'cheer');
    this.app.audio.play('pop');
  }
  private say(pid: string, name: string, t: string): void {
    this.bubble(pid, t);
    this.log?.querySelector('.lines')?.append(h('p', {}, h('b', {}, `${name}: `), t));
    const l = this.log?.querySelector('.lines');
    while (l && l.children.length > 40) l.firstElementChild!.remove();
    if (l) l.scrollTop = l.scrollHeight;
    this.app.audio.play('click');
  }
  /** Jeden Frame: Namensschilder, eigene Position melden, Gastgeber-Figur mitlaufen lassen. */
  frame(dt: number): void {
    const { world: w, profile } = this.app;
    if (!this.room) return;
    for (const [pid, el] of this.labels) {
      const c = w.tag('p:' + pid);
      if (!c) continue;
      const p = w.project(c.root.position.x, c.height + 0.12, c.root.position.z);
      el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
      el.style.display = p.behind || w.cine ? 'none' : '';
    }
    const me = w.tag('p:' + profile.pid);
    if (!me) return;
    this.autoWalk -= dt;
    if (this.hosting && this.autoWalk <= 0) {
      this.autoWalk = 1.2;
      // Die eigene Figur folgt dem Geschehen: zur nächsten Straße an der Bildmitte
      const t = w.target;
      let best: [number, number] | null = null, bd = 60;
      for (const k of this.app.city.roads()) { const [x, y] = k.split(',').map(Number) as [number, number]; const d = Math.hypot(x + 0.5 - t.x, y + 0.5 - t.z); if (d < bd) { bd = d; best = [x + 0.5, y + 0.6]; } }
      if (best && Math.hypot(best[0] - me.root.position.x, best[1] - me.root.position.z) > 2.2) me.walkTo(...best);
    }
    this.lastSend -= dt;
    if (this.lastSend <= 0) {
      this.lastSend = 0.2;
      const p = me.target ?? me.root.position;
      this.room.moveMe(p.x, p.z);
    }
  }

  // ================================================================ Tippen beim Besuch
  tap(cx: number, cy: number): void {
    const a = this.app, w = a.world, t = w.pick(cx, cy), v = this.visit;
    if (!t || !v || !this.room) return;
    if (t.lantern !== undefined) return this.room.catch(t.lantern);
    if (this.placing) return void this.placeAt(t.x, t.y);
    const b = t.uid !== undefined ? v.get(t.uid) : v.at(t.x, t.y);
    const me = w.tag('p:' + a.profile.pid);
    me?.walkTo(Math.max(-2, Math.min(49, t.fx)), Math.max(-1, Math.min(49, t.fz)));
    if (b) void this.building(b);
  }
  private async building(b: Building): Promise<void> {
    const a = this.app, host = this.room?.hostInfo, d = BUILDING.get(b.def)!;
    if (!host || !this.room) return;
    if (d.popCap && b.state === 'done') {
      if (a.profile.jobs?.includes(`${host.pid}:${b.uid}`)) return a.toast(`Du arbeitest hier schon: ${d.name}.`);
      const r = await this.room.ask({ k: 'hire', uid: b.uid });
      if (!r.ok) return a.toast(r.msg ?? `${d.name}`);
      (a.profile.jobs ??= []).push(`${host.pid}:${b.uid}`);
      a.saveProfile();
      a.city.addHearts(1);
      a.audio.play('quest');
      a.floatXY(innerWidth / 2, innerHeight / 2, `Du arbeitest jetzt hier: ${d.name}`);
      return;
    }
    if (!this.canHelp(b, host.pid)) return a.toast(a.city.helpsLeft(host.pid) ? `${d.name}${b.fr ? ` · Filiale von ${b.fr}` : ''}` : 'Für heute hast du hier genug geholfen. Danke!');
    const r = await this.room.ask({ k: 'help', uid: b.uid });
    if (!r.ok) return a.fail(r.msg);
    a.city.helpNeighbor(host.pid, b.uid);
    a.audio.play('coin');
    const p = a.world.buildingTop(b.uid);
    if (p) a.world.burst(p, ['#ff7a9c', '#ffd76a', '#ffffff'], 40, 2, 9, 1.4, 1.1);
    a.world.sync();
    this.showBar();
    a.scheduleSave();
  }

  // ---------------------------------------------------------------- Schenken und Filialen
  private giftPanel(tab: 'goods' | 'pieces' | 'deco' = 'goods'): void {
    const a = this.app, room = this.room!;
    const tabs = h('div', { class: 'tabs' }, ...([['goods', 'Waren'], ['pieces', 'Fundstücke'], ['deco', 'Deko']] as const).map(([id, l]) => h('button', { class: `tab ${id === tab ? 'on' : ''}`, onclick: () => this.giftPanel(id) }, l)));
    const g = h('div', { class: 'grid' });
    const send = async (m: Record<string, unknown>, before: () => { ok: boolean; msg?: string }, undo: () => void): Promise<void> => {
      const x = before();
      if (!x.ok) return a.fail(x.msg);
      const r = await room.ask(m);
      if (!r.ok) { undo(); a.fail(r.msg); }
      else { a.audio.play('deliver'); a.toast('🎁 Angekommen!', 'good'); a.city.addHearts(1); a.scheduleSave(); }
      a.hud();
      if (this.room) this.giftPanel(tab);
    };
    if (tab === 'goods') for (const [id, n] of Object.entries(a.city.s.inv)) {
      const it = ITEM.get(id)!, q = Math.min(5, n);
      g.append(h('button', { class: 'card', 'data-send': id, onclick: () => void send({ k: 'goods', id, n: q }, () => a.city.sendGoods(id, q), () => a.city.receiveGoods(id, q)) }, h('div', { class: 'pic' }, it.icon), h('b', {}, it.name), h('div', { class: 'meta' }, `${q} von ${n} schicken`)));
    }
    if (tab === 'pieces') for (const [id, n] of Object.entries(a.city.s.pieces)) {
      const p = pieceInfo(id);
      if (!p || n < 2) continue;
      g.append(h('button', { class: 'card', onclick: () => void send({ k: 'piece', id }, () => a.city.takeDuplicate(id), () => (a.city.s.pieces[id] = (a.city.s.pieces[id] ?? 0) + 1)) }, h('div', { class: 'pic' }, p.icon), h('b', {}, p.name), h('div', { class: 'meta' }, `${n - 1}× doppelt · ${p.col.name}`)));
    }
    if (tab === 'deco') for (const d of BUILDINGS.filter((x) => x.cat === 'decoration' && !x.event && !x.reward && x.level <= a.city.s.level && x.w === 1).slice(0, 30))
      g.append(h('button', { class: 'card', 'data-deco': d.id, onclick: () => (a.city.s.coins < d.cost ? a.fail('Dafür fehlen dir Münzen.') : this.startPlace(d.id, false)) }, h('div', { class: 'pic' }, h('img', { src: a.thumbUrl(d.id), alt: '' })), h('b', {}, d.name), h('div', { class: 'price' }, h('span', { class: 'cn' }, num(d.cost)))));
    if (!g.children.length) g.append(h('p', {}, tab === 'pieces' ? 'Du hast gerade nichts doppelt.' : 'Dein Lager ist leer.'));
    a.openPanel('Verschenken', g, true, true, tabs);
  }
  private franchisePanel(): void {
    const a = this.app, host = this.room?.hostInfo;
    if (!host) return;
    const own = [...new Set(a.city.s.buildings.filter((b) => b.state === 'done' && !b.fr && BUILDING.get(b.def)!.cat === 'business').map((b) => b.def))];
    const g = h('div', { class: 'grid' }, ...own.map((id) => {
      const d = BUILDING.get(id)!, r = a.city.canFranchise(host.pid, id);
      return h('button', { class: `card ${r.ok ? '' : 'locked'}`, 'data-fr': id, onclick: () => (r.ok ? this.startPlace(id, true) : a.fail(r.msg)) }, h('div', { class: 'pic' }, h('img', { src: a.thumbUrl(id), alt: '' })), h('b', {}, d.name), h('div', { class: 'meta' }, `täglich ${num(a.city.franchiseIncome(id))} Münzen`), h('div', { class: 'price' }, h('span', { class: 'cn' }, num(d.cost))));
    }));
    a.openPanel('Filiale eröffnen', h('div', {}, h('p', {}, own.length ? 'Welches deiner Geschäfte soll hier eine Filiale bekommen? Der Gastgeber muss zustimmen.' : 'Baue zuerst ein Geschäft in deiner eigenen Stadt.'), g), true, true);
  }
  private startPlace(def: string, fr: boolean): void {
    this.app.closePanel();
    const t = this.app.world.target;
    this.placing = { def, fr, rot: 0, x: Math.floor(t.x), y: Math.floor(t.z) };
    this.hover(innerWidth / 2, innerHeight / 2);
    this.showBar();
  }
  hover(cx: number, cy: number): void {
    const p = this.placing, v = this.visit;
    if (!p || !v) return;
    const t = this.app.world.pick(cx, cy, true);
    if (!t) return;
    p.x = t.x; p.y = t.y;
    this.app.world.showGhost(p.def, p.x, p.y, p.rot, v.canPlace(p.def, p.x, p.y, p.rot, undefined, true).ok);
  }
  rotate(): void {
    if (!this.placing) return;
    this.placing.rot = ((this.placing.rot + 1) % 4) as Rot;
    const v = this.visit!, p = this.placing;
    this.app.world.showGhost(p.def, p.x, p.y, p.rot, v.canPlace(p.def, p.x, p.y, p.rot, undefined, true).ok);
  }
  private async placeAt(x: number, y: number): Promise<void> {
    const p = this.placing!, v = this.visit!, a = this.app, host = this.room!.hostInfo!;
    p.x = x; p.y = y;
    const ok = v.canPlace(p.def, x, y, p.rot, undefined, true);
    a.world.showGhost(p.def, x, y, p.rot, ok.ok);
    if (!ok.ok) return a.fail(ok.msg);
    const d = BUILDING.get(p.def)!;
    this.placing = null;
    a.toast('Warte auf die Zustimmung …');
    this.showBar();
    const r = await this.room!.ask({ k: 'place', def: p.def, x, y, rot: p.rot, fr: p.fr }, 12000);
    a.world.showGhost(null);
    if (!r.ok) return a.fail(r.msg);
    if (p.fr) { const f = a.city.openFranchise(host.pid, v.s.name, p.def); if (!f.ok) return a.fail(f.msg); }
    else { a.city.s.coins = Math.max(0, a.city.s.coins - d.cost); a.city.addHearts(2); }
    a.audio.play('build');
    a.confetti(80);
    a.toast(p.fr ? `🏢 ${d.name} hat jetzt eine Filiale in ${v.s.name}!` : `🎁 ${d.name} steht jetzt in ${v.s.name}.`, 'good');
    a.scheduleSave();
    a.hud();
  }

  // ================================================================ Lichterjagd
  private hunt(l: [number, number, number][], left: number, team: number): void {
    const a = this.app;
    for (const [i, x, z] of l) a.world.addLantern(i, x, z);
    this.huntTeam = team;
    if (left >= 0) {
      a.closePanel();
      this.huntLeft = left;
      clearInterval(this.huntTimer);
      this.huntTimer = window.setInterval(() => { this.huntLeft = Math.max(0, this.huntLeft - 1); this.huntBar(); }, 1000);
      a.audio.setTheme('finale');
      a.audio.play('horn');
      a.toast('🏮 Lichterjagd! Fangt gemeinsam so viele Laternen, wie ihr könnt.', 'good');
    }
    this.huntBar();
  }
  private huntBar(): void {
    let el = document.getElementById('huntbar');
    if (!el) { el = h('div', { id: 'huntbar' }); this.app.ui.append(el); }
    el.replaceChildren(icon('lantern'), h('b', {}, this.huntTeam), h('small', {}, `noch ${this.huntLeft} s`));
  }
  private huntEnd(team: number, own: number): void {
    const a = this.app;
    clearInterval(this.huntTimer);
    document.getElementById('huntbar')?.remove();
    a.world.clearLanterns();
    const r = a.city.huntReward(team, own);
    a.confetti(140);
    a.audio.play('level');
    a.openPanel('Lichterjagd', h('div', { class: 'moment' }, h('div', { class: 'mi' }, '🏮'), h('p', {}, h('b', {}, `${team} Laternen gemeinsam, ${own} davon von dir.`)), h('p', {}, team ? `Belohnung: ${num(r.coins)} Münzen und ${r.xp} Erfahrung.` : 'Beim nächsten Mal klappt es!'), h('div', { class: 'btns' }, h('button', { class: 'btn good', onclick: () => a.closePanel() }, 'Weiter'))));
    a.scheduleSave();
    a.hud();
    this.showBar();
  }

  // ================================================================ Leiste und Chat
  showBar(): void {
    const a = this.app, r = this.room;
    if (!r) return;
    if (!this.bar) { this.bar = h('div', { id: 'livebar' }); a.ui.append(this.bar); }
    const host = r.hostInfo, v = this.visit;
    const btn = (id: string, ic: string, label: string, f: () => void, off = false): HTMLElement => h('button', { id, class: 'tb', disabled: off, 'aria-label': label, onclick: () => (a.audio.play('click'), f()) }, icon(ic), label);
    if (this.placing) {
      this.bar.replaceChildren(h('div', { class: 'msg' }, h('b', {}, BUILDING.get(this.placing.def)!.name), h('small', {}, 'Freien Platz antippen')), btn('live-rot', 'rotate', 'Drehen', () => this.rotate()), btn('live-cancel', 'home', 'Abbrechen', () => { this.placing = null; a.world.showGhost(null); this.showBar(); }));
      return;
    }
    if (r.role === 'guest')
      this.bar.replaceChildren(h('div', { class: 'msg' }, h('b', {}, v ? `${v.s.crest} ${v.s.name}` : 'Verbinde …'), h('small', {}, v && host ? `Level ${v.s.level} · noch ${a.city.helpsLeft(host.pid)}× helfen` : 'Einen Moment')),
        ...(v ? [btn('live-gift', 'gift', 'Schenken', () => this.giftPanel()), btn('live-fr', 'branch', 'Filiale', () => this.franchisePanel()), btn('live-hunt', 'lantern', 'Lichterjagd', () => r.startHunt()), btn('live-chat', 'chat', 'Chat', () => this.toggleChat())] : []), btn('live-home', 'home', 'Heim', () => this.leave(false)));
    else
      this.bar.replaceChildren(h('div', { class: 'msg' }, h('b', {}, h('i', { class: 'dot' }), `Online · ${a.profile.code}`), h('small', {}, r.count ? `${r.count} zu Besuch` : 'Warte auf Freunde')),
        ...(r.count ? [btn('live-hunt', 'lantern', 'Lichterjagd', () => r.startHunt()), btn('live-chat', 'chat', 'Chat', () => this.toggleChat())] : [btn('live-share', 'friends', 'Einladen', () => a.shareLink())]), btn('live-home', 'home', 'Schließen', () => this.leave(false)));
  }
  private toggleChat(): void {
    if (this.log) { this.log.remove(); this.log = null; return; }
    const r = this.room!, a = this.app;
    const send = (t: string): void => {
      const x = r.chat(t);
      if (x) this.say(a.profile.pid!, a.profile.name, x);
      else a.fail(t.trim() ? 'Das lässt der Chat-Filter nicht durch.' : undefined);
    };
    const canType = filterChat('Hallo') !== null;
    const inp = h('input', { type: 'text', maxlength: 120, placeholder: 'Nachricht', 'aria-label': 'Nachricht' }) as HTMLInputElement;
    this.log = h('div', { id: 'chat' },
      h('div', { class: 'emo' }, ...EMOTES.map((e) => h('button', { 'aria-label': `Emote ${e}`, onclick: () => { r.emote(e); this.emote(a.profile.pid!, e); } }, e))),
      h('div', { class: 'lines' }),
      h('div', { class: 'quick' }, ...PHRASES.map((p) => h('button', { onclick: () => send(p) }, p))),
      canType ? h('form', { onsubmit: (e: Event) => { e.preventDefault(); if (inp.value.trim()) send(inp.value); inp.value = ''; } }, inp, h('button', { class: 'btn' }, 'Senden')) : null,
      this.hosting ? h('div', { class: 'kick' }, ...[...r.players.values()].map((p) => h('button', { onclick: () => r.kick(p.pid) }, `${p.name} verabschieden`))) : null);
    a.ui.append(this.log);
  }
}
