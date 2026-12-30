// Echtzeit-Besuche über cloud/fire-peer.js (PeerJS-Schnittstelle). Der Gastgeber führt die Stadt und prüft jede Aktion.
import { utcDay, NEIGHBOR_HELPS, type City } from '../core/city';
import type { CityState, Result, Rot } from '../core/types';
import { applyRows, Bucket, cityFromMsg, cityMsg, cleanText, Differ, EMOTES, HUNT_SECONDS, MAX_GUESTS, normCode, peerId, PROTO, type CityMsg, type PlayerInfo } from './protocol';

interface Conn {
  peer: string;
  open: boolean;
  on(e: string, f: (d: never) => void): void;
  send(d: unknown): void;
  close(): void;
}
interface PeerLike {
  on(e: string, f: (d: never) => void): void;
  connect(id: string, o?: unknown): Conn;
  destroy(): void;
}
type PeerCtor = new (id?: string) => PeerLike;
export const liveAvailable = (): boolean => typeof (window as unknown as { Peer?: unknown }).Peer === 'function';

export interface LiveHooks {
  city(): City;
  /** Freier Platz für Laternen, nah an der Bildmitte des Gastgebers */
  freeSpots(n: number): [number, number][];
  joined(p: PlayerInfo): void;
  left(pid: string, name: string): void;
  moved(p: PlayerInfo): void;
  emote(pid: string, e: string): void;
  chat(pid: string, name: string, text: string): void;
  notice(text: string, good?: boolean): void;
  /** Gast: Stadt des Gastgebers ist da bzw. hat sich geändert */
  cityLoaded(s: CityState, host: PlayerInfo): void;
  cityChanged(s: CityState): void;
  hunt(on: boolean, lanterns: [number, number, number][], left: number, team: number): void;
  caught(id: number, by: string, team: number): void;
  huntEnd(team: number, own: number): void;
  ended(reason: string): void;
  /** Gastgeber: jemand will etwas aufstellen */
  allow(text: string): Promise<boolean>;
}
export type LiveStatus = 'connecting' | 'open' | 'closed';
type Msg = Record<string, unknown> & { k?: string };

interface Guest {
  c: Conn;
  info: PlayerInfo;
  bucket: Bucket;
  seen: number;
  asking: boolean;
}

export class LiveRoom {
  status: LiveStatus = 'connecting';
  players = new Map<string, PlayerInfo>();
  hostInfo: PlayerInfo | null = null;
  private peer: PeerLike;
  private guests = new Map<string, Guest>();
  private conn: Conn | null = null;
  private timers: number[] = [];
  private differ = new Differ();
  private view: CityState | null = null;
  private waiting = new Map<number, (r: Result & Record<string, unknown>) => void>();
  private q = 0;
  private seen = Date.now();
  private helped = new Map<string, Set<number>>();
  private lanterns = new Map<number, [number, number]>();
  private lanternId = 0;
  private huntOn = false;
  private huntUntil = 0;
  private catches = new Map<string, number>();
  private lastPos = '';
  private dead = false;

  constructor(readonly role: 'host' | 'guest', readonly code: string, readonly me: PlayerInfo, private hooks: LiveHooks) {
    const Peer = (window as unknown as { Peer: PeerCtor }).Peer;
    this.peer = role === 'host' ? new Peer(peerId(code)) : new Peer();
    this.peer.on('error', (e: never) => this.onError(e as unknown as { type?: string; message?: string }));
    if (role === 'host') {
      this.peer.on('open', () => {
        this.status = 'open';
        this.differ.reset(this.hooks.city().s);
        this.hooks.notice('🌐 Deine Stadt ist jetzt online offen.', true);
      });
      this.peer.on('connection', (c: never) => this.onGuest(c as unknown as Conn));
      this.every(350, () => this.broadcastCity());
      this.every(5000, () => {
        this.all({ k: 'ping' });
        for (const [id, g] of this.guests) if (Date.now() - g.seen > 25000) this.drop(id);
      });
    } else {
      this.peer.on('open', () => this.dial());
      this.every(4000, () => {
        this.toHost({ k: 'ping' });
        if (this.status === 'open' && Date.now() - this.seen > 22000) this.end('Die Verbindung ist abgerissen.');
      });
      this.timers.push(window.setTimeout(() => { if (this.status === 'connecting') this.end('Diese Stadt ist gerade nicht online.'); }, 32000));
    }
  }
  private every(ms: number, f: () => void): void {
    this.timers.push(window.setInterval(f, ms));
  }
  private onError(e: { type?: string; message?: string }): void {
    if (this.dead) return;
    if (this.role === 'guest') {
      if (this.status === 'connecting') this.end(e.type === 'peer-unavailable' ? 'Diese Stadt ist gerade nicht online. Frag deine Freunde, ob sie ihre Stadt geöffnet haben.' : 'Verbindung nicht möglich. Bist du online?');
      return;
    }
    if (e.type === 'unavailable-id') this.end('Deine Stadt ist schon auf einem anderen Gerät oder Tab geöffnet.');
    else if (this.status === 'connecting') this.end('Online gehen hat nicht geklappt. Bist du online?');
  }
  close(): void {
    if (this.role === 'host') this.all({ k: 'bye' });
    this.shutdown();
  }
  private end(reason: string): void {
    if (this.dead) return;
    this.shutdown();
    this.hooks.ended(reason);
  }
  private shutdown(): void {
    this.dead = true;
    this.status = 'closed';
    this.timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    for (const w of this.waiting.values()) w({ ok: false, msg: 'Verbindung getrennt.' });
    this.waiting.clear();
    // Kurz warten, damit „bye“ noch hinausgeht
    window.setTimeout(() => { try { this.peer.destroy(); } catch { /* schon zu */ } }, 150);
  }

  // ================================================================ Gastgeber
  private all(m: Msg, except?: string): void {
    for (const [id, g] of this.guests) if (id !== except) this.send(g.c, m);
  }
  private send(c: Conn, m: Msg): void {
    try { if (c.open) c.send(m); } catch { /* Verbindung fällt gerade weg */ }
  }
  private onGuest(c: Conn): void {
    let id = '';
    c.on('data', (d: never) => {
      const m = d as unknown as Msg;
      if (!m || typeof m !== 'object') return;
      const g = id ? this.guests.get(id) : undefined;
      if (!g) {
        if (m.k === 'hello') id = this.welcome(c, m);
        return;
      }
      g.seen = Date.now();
      if (g.bucket.take(Date.now())) void this.fromGuest(id, g, m);
    });
    c.on('close', () => { if (id && this.guests.get(id)?.c === c) this.drop(id); });
  }
  private welcome(c: Conn, m: Msg): string {
    const pid = cleanText(m.pid, 24).replace(/[^A-Za-z0-9_-]/g, '');
    if (m.v !== PROTO || !pid || pid === this.me.pid) { this.send(c, { k: 'no', t: m.v !== PROTO ? 'Bitte lade das Spiel neu, eure Fassungen passen nicht zusammen.' : 'Das ist deine eigene Stadt.' }); return ''; }
    const old = this.guests.get(pid);
    if (old) { this.guests.delete(pid); old.c.close(); }
    else if (this.guests.size >= MAX_GUESTS) { this.send(c, { k: 'no', t: 'Diese Stadt ist gerade voll.' }); return ''; }
    const info: PlayerInfo = { pid, name: cleanText(m.name, 24) || 'Gast', look: Math.max(0, Math.min(7, Math.floor(Number(m.look) || 0))), x: 24.7 + this.guests.size * 0.9, z: 25.7 };
    this.guests.set(pid, { c, info, bucket: new Bucket(16, 40), seen: Date.now(), asking: false });
    this.players.set(pid, info);
    this.send(c, { k: 'welcome', host: this.me, you: info, players: [...this.players.values()].filter((p) => p.pid !== pid), city: cityMsg(this.hooks.city().s, this.hooks.city().now()), helps: [...this.helpSet(pid)] });
    if (this.huntOn) this.send(c, this.huntMsg());
    this.all({ k: 'join', p: info }, pid);
    this.hooks.joined(info);
    return pid;
  }
  private drop(pid: string): void {
    const g = this.guests.get(pid);
    if (!g) return;
    this.guests.delete(pid);
    this.players.delete(pid);
    try { g.c.close(); } catch { /* egal */ }
    this.all({ k: 'left', pid });
    this.hooks.left(pid, g.info.name);
  }
  kick(pid: string): void {
    const g = this.guests.get(pid);
    if (g) { this.send(g.c, { k: 'no', t: 'Der Besuch wurde beendet.' }); window.setTimeout(() => this.drop(pid), 200); }
  }
  private helpSet(pid: string): Set<number> {
    const k = `${utcDay(Date.now())}:${pid}`;
    let s = this.helped.get(k);
    if (!s) this.helped.set(k, (s = new Set()));
    return s;
  }
  private broadcastCity(): void {
    if (this.status !== 'open') return;
    const c = this.hooks.city();
    if (!this.guests.size) return this.differ.reset(c.s);
    const d = this.differ.diff(c.s, c.now());
    if (d) this.all({ k: 'patch', ...d });
  }
  private async fromGuest(pid: string, g: Guest, m: Msg): Promise<void> {
    const c = this.hooks.city(), p = g.info;
    const reply = (r: Result, extra: Msg = {}): void => this.send(g.c, { k: 'res', q: m.q, ok: r.ok, msg: r.msg, ...extra });
    switch (m.k) {
      case 'pos': {
        const x = Number(m.x), z = Number(m.z);
        if (!Number.isFinite(x) || !Number.isFinite(z)) return;
        p.x = Math.max(-7, Math.min(50, x));
        p.z = Math.max(-3, Math.min(50, z));
        this.all({ k: 'pos', pid, x: p.x, z: p.z }, pid);
        return this.hooks.moved(p);
      }
      case 'emote':
        if (!EMOTES.includes(String(m.e))) return;
        this.all({ k: 'emote', pid, e: m.e }, pid);
        return this.hooks.emote(pid, String(m.e));
      case 'chat': {
        const t = filterChat(m.t);
        if (!t) return;
        this.all({ k: 'chat', pid, name: p.name, t }, pid);
        return this.hooks.chat(pid, p.name, t);
      }
      case 'help': {
        const set = this.helpSet(pid), uid = Number(m.uid);
        if (set.size >= NEIGHBOR_HELPS) return reply({ ok: false, msg: 'Für heute hast du hier genug geholfen.' });
        if (set.has(uid)) return reply({ ok: false, msg: 'Hier hast du heute schon geholfen.' });
        const r = c.friendHelp(uid);
        if (r.ok) { set.add(uid); this.hooks.notice(`🤝 ${p.name} hat dir geholfen!`, true); }
        return reply(r);
      }
      case 'goods': {
        const id = String(m.id), n = Math.floor(Number(m.n));
        const r = n <= 10 ? c.receiveGoods(id, n) : { ok: false, msg: 'Höchstens 10 Stück auf einmal.' };
        if (r.ok) this.hooks.notice(`📦 ${p.name} schickt dir ${n}× Waren!`, true);
        return reply(r);
      }
      case 'piece': {
        const id = String(m.id);
        if (!/^[a-z]{2,10}\.[0-4]$/.test(id)) return reply({ ok: false, msg: 'Unbekanntes Fundstück.' });
        c.givePiece(id);
        this.hooks.notice(`✨ ${p.name} schenkt dir ein Fundstück!`, true);
        return reply({ ok: true });
      }
      case 'hire': {
        const r = c.hire(Number(m.uid), p.name, true);
        if (r.ok) this.hooks.notice(`🧑‍💼 ${p.name} arbeitet jetzt bei dir!`, true);
        return reply(r);
      }
      case 'place': {
        const fr = m.fr === true, def = String(m.def), x = Number(m.x), y = Number(m.y), rot = Number(m.rot);
        if (![0, 1, 2, 3].includes(rot) || !Number.isInteger(x) || !Number.isInteger(y)) return reply({ ok: false, msg: 'Ungültiger Platz.' });
        if (g.asking) return reply({ ok: false, msg: 'Warte erst auf die letzte Antwort.' });
        g.asking = true;
        const yes = await this.hooks.allow(fr ? `${p.name} möchte hier eine Filiale eröffnen. Du bekommst das Geschäft geschenkt.` : `${p.name} möchte dir eine Deko schenken.`);
        g.asking = false;
        if (this.dead) return;
        return reply(yes ? c.placeFromFriend(def, x, y, rot as Rot, p.name, fr) : { ok: false, msg: 'Der Gastgeber hat abgelehnt.' });
      }
      case 'hunt':
        return this.startHunt();
      case 'catch':
        return this.catch(Number(m.i), pid);
    }
  }

  // ---------------------------------------------------------------- Lichterjagd
  startHunt(): void {
    if (this.role === 'guest') return this.toHost({ k: 'hunt' });
    if (this.huntOn || !this.guests.size) return;
    this.huntOn = true;
    this.huntUntil = Date.now() + HUNT_SECONDS * 1000;
    this.catches.clear();
    this.lanterns.clear();
    for (const s of this.hooks.freeSpots(9 + this.guests.size * 2)) this.lanterns.set(++this.lanternId, s);
    const m = this.huntMsg();
    this.all(m);
    this.hooks.hunt(true, m.l as [number, number, number][], HUNT_SECONDS, 0);
    this.timers.push(window.setTimeout(() => this.finishHunt(), HUNT_SECONDS * 1000));
  }
  private get team(): number {
    let n = 0;
    for (const v of this.catches.values()) n += v;
    return n;
  }
  private huntMsg(): Msg {
    return { k: 'hunt', l: [...this.lanterns].map(([i, [x, z]]) => [i, x, z]), left: Math.max(0, Math.round((this.huntUntil - Date.now()) / 1000)), team: this.team };
  }
  catch(i: number, pid = this.me.pid): void {
    if (this.role === 'guest') return this.toHost({ k: 'catch', i });
    if (!this.huntOn || !this.lanterns.delete(i)) return;
    this.catches.set(pid, (this.catches.get(pid) ?? 0) + 1);
    const team = this.team;
    this.all({ k: 'caught', i, pid, team });
    this.hooks.caught(i, pid, team);
    const s = this.hooks.freeSpots(1)[0];
    if (s) {
      this.lanterns.set(++this.lanternId, s);
      this.all({ k: 'lamp', l: [this.lanternId, s[0], s[1]], team });
      this.hooks.hunt(true, [[this.lanternId, s[0], s[1]]], -1, team);
    }
  }
  private finishHunt(): void {
    if (this.dead || !this.huntOn) return;
    this.huntOn = false;
    const team = this.team;
    for (const [pid, g] of this.guests) this.send(g.c, { k: 'huntEnd', team, own: this.catches.get(pid) ?? 0 });
    this.hooks.huntEnd(team, this.catches.get(this.me.pid) ?? 0);
  }

  // ================================================================ Gast
  private dial(): void {
    const c = this.peer.connect(peerId(normCode(this.code)), { reliable: true });
    this.conn = c;
    c.on('open', () => c.send({ k: 'hello', v: PROTO, pid: this.me.pid, name: this.me.name, look: this.me.look }));
    c.on('data', (d: never) => this.fromHost(d as unknown as Msg));
    c.on('close', () => this.end(this.status === 'open' ? 'Der Besuch ist zu Ende.' : 'Diese Stadt ist gerade nicht online.'));
  }
  private toHost(m: Msg): void {
    if (this.conn) this.send(this.conn, m);
  }
  /** Anfrage an den Gastgeber mit Antwort. */
  ask(m: Msg, ms = 9000): Promise<Result & Record<string, unknown>> {
    return new Promise((res) => {
      const q = ++this.q;
      const t = window.setTimeout(() => { this.waiting.delete(q); res({ ok: false, msg: 'Keine Antwort vom Gastgeber.' }); }, ms);
      this.waiting.set(q, (r) => { clearTimeout(t); res(r); });
      this.toHost({ ...m, q });
    });
  }
  private fromHost(m: Msg): void {
    if (!m || typeof m !== 'object' || this.dead) return;
    this.seen = Date.now();
    const pl = (v: unknown): PlayerInfo | null => {
      const o = v as Partial<PlayerInfo> | null;
      const pid = cleanText(o?.pid, 24);
      return pid ? { pid, name: cleanText(o!.name, 24) || 'Gast', look: Math.max(0, Math.min(7, Math.floor(Number(o!.look) || 0))), x: Number(o!.x) || 24, z: Number(o!.z) || 25.7 } : null;
    };
    switch (m.k) {
      case 'no':
        return this.end(cleanText(m.t, 120) || 'Der Besuch ist nicht möglich.');
      case 'bye':
        return this.end('Der Gastgeber hat die Stadt geschlossen.');
      case 'welcome': {
        const host = pl(m.host), you = pl(m.you);
        if (!host || !you) return;
        this.status = 'open';
        this.hostInfo = host;
        this.me.x = you.x;
        this.me.z = you.z;
        this.view = cityFromMsg(m.city as Partial<CityMsg>, Date.now());
        this.hooks.cityLoaded(this.view, host);
        for (const p of [host, ...(Array.isArray(m.players) ? m.players.map(pl) : [])]) if (p) { this.players.set(p.pid, p); this.hooks.joined(p); }
        return;
      }
      case 'patch': {
        if (!this.view) return;
        applyRows(this.view, Array.isArray(m.rows) ? m.rows : [], Array.isArray(m.gone) ? m.gone : [], Date.now());
        if (m.meta && typeof m.meta === 'object') {
          const n = cityFromMsg({ ...(m.meta as object), rows: [] } as Partial<CityMsg>, Date.now());
          this.view.roads = n.roads;
          this.view.sectors = n.sectors;
          this.view.light = n.light;
          this.view.level = n.level;
          this.view.name = n.name;
        }
        return this.hooks.cityChanged(this.view);
      }
      case 'join': {
        const p = pl(m.p);
        if (p) { this.players.set(p.pid, p); this.hooks.joined(p); }
        return;
      }
      case 'left': {
        const p = this.players.get(String(m.pid));
        if (p) { this.players.delete(p.pid); this.hooks.left(p.pid, p.name); }
        return;
      }
      case 'pos': {
        const p = this.players.get(String(m.pid));
        if (p && Number.isFinite(m.x) && Number.isFinite(m.z)) { p.x = m.x as number; p.z = m.z as number; this.hooks.moved(p); }
        return;
      }
      case 'emote':
        if (EMOTES.includes(String(m.e))) this.hooks.emote(String(m.pid), String(m.e));
        return;
      case 'chat': {
        const t = filterChat(m.t);
        if (t) this.hooks.chat(String(m.pid), cleanText(m.name, 24) || 'Jemand', t);
        return;
      }
      case 'res': {
        const w = this.waiting.get(Number(m.q));
        this.waiting.delete(Number(m.q));
        w?.({ ...m, ok: m.ok === true, msg: typeof m.msg === 'string' ? cleanText(m.msg, 160) : undefined });
        return;
      }
      case 'hunt':
      case 'lamp': {
        const l = (m.k === 'hunt' ? (Array.isArray(m.l) ? m.l : []) : [m.l]).filter((x): x is [number, number, number] => Array.isArray(x) && x.length === 3 && x.every(Number.isFinite)).slice(0, 40);
        return this.hooks.hunt(true, l, m.k === 'hunt' ? Number(m.left) || HUNT_SECONDS : -1, Number(m.team) || 0);
      }
      case 'caught':
        return this.hooks.caught(Number(m.i), String(m.pid), Number(m.team) || 0);
      case 'huntEnd':
        return this.hooks.huntEnd(Number(m.team) || 0, Number(m.own) || 0);
    }
  }

  // ================================================================ beide
  get count(): number {
    return this.role === 'host' ? this.guests.size : this.players.size;
  }
  moveMe(x: number, z: number): void {
    this.me.x = x;
    this.me.z = z;
    const k = `${x.toFixed(1)},${z.toFixed(1)}`;
    if (k === this.lastPos) return;
    this.lastPos = k;
    if (this.role === 'host') this.all({ k: 'pos', pid: this.me.pid, x, z });
    else this.toHost({ k: 'pos', x, z });
  }
  emote(e: string): void {
    if (this.role === 'host') this.all({ k: 'emote', pid: this.me.pid, e });
    else this.toHost({ k: 'emote', e });
  }
  /** Gibt den bereinigten Text zurück oder null, wenn der Filter ihn blockt. */
  chat(t: string): string | null {
    const x = filterChat(t);
    if (!x) return null;
    if (this.role === 'host') this.all({ k: 'chat', pid: this.me.pid, name: this.me.name, t: x });
    else this.toHost({ k: 'chat', t: x });
    return x;
  }
}

/** Gleicher Wortfilter wie im easygames-Chat; ohne ihn gibt es nur die festen Sätze. */
export function filterChat(t: unknown): string | null {
  const s = cleanText(t, 120);
  if (!s) return null;
  if (PHRASES.includes(s)) return s;
  const f = (window as unknown as { AnMaChaChatFilter?: { check(x: string): { ok: boolean; text?: string } } }).AnMaChaChatFilter;
  if (!f) return null;
  const r = f.check(s);
  return r.ok ? cleanText(r.text ?? s, 120) : null;
}
export const PHRASES = ['Hallo! 👋', 'Schöne Stadt!', 'Danke für die Hilfe!', 'Lichterjagd?', 'Komm mich besuchen!', 'Ich brauche Bretter.', 'Bis bald!', 'Wow! 😮'];
