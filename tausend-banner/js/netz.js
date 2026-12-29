/* Tausend Banner – Zu zweit über zwei Geräte.
   Verbindung: ../cloud/fire-peer.js (Firebase vermittelt, gespielt wird direkt von Gerät zu Gerät).
   Aufteilung: Jedes Gerät rechnet seinen eigenen Helden selbst (keine Verzögerung beim Kämpfen). Der Gastgeber rechnet alles
   andere – Truppen, Offiziere, Lager, Moral, Gegenstände – und schickt rund 18-mal je Sekunde den Stand. Der Gast meldet seine Treffer,
   der Gastgeber meldet Treffer auf den Gast. Figuren, die das andere Gerät rechnet, sind „Puppen“ (f.pup). */
const R = Math.random, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
export const VERSION = 2;
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', RATE = 1 / 18;
export const newCode = () => Array.from({ length: 5 }, () => ABC[R() * ABC.length | 0]).join('');
export const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

/* ---------- Leitung: ein Gastgeber, ein Gast */
export class Link {
  constructor() { this.on = {}; this.open = false; this.done = false; this.role = null; this.last = 0; this.quiet = false; }
  emit(k, ...a) { this.on[k]?.(...a); }
  host(code) { this.role = 'host'; this.code = code; this.peer = new window.Peer('tausendbanner-' + code.toLowerCase()); this.peer.on('open', () => { if (!this.done) this.emit('ready'); }); this.peer.on('connection', c => { if (this.done || this.conn) { c.on('open', () => { c.send({ k: 'voll' }); setTimeout(() => c.close(), 400); }); return; } this.use(c); }); this.peer.on('error', e => { if (this.done) return; if (e && e.type === 'unavailable-id') { this.emit('taken'); return; } if (!this.conn) this.emit('fail', e); }); return this; }
  join(code) { this.role = 'guest'; this.code = code; this.peer = new window.Peer(); this.peer.on('open', () => { if (this.done) return; this.use(this.peer.connect('tausendbanner-' + code.toLowerCase(), { reliable: true })); }); this.peer.on('error', e => { if (!this.done && !this.open) this.emit('fail', e); }); this.to = setTimeout(() => { if (!this.open && !this.done) this.emit('fail', { type: 'timeout' }); }, 45000); return this; }
  use(c) {
    this.conn = c; c.on('open', () => { if (this.done || this.conn !== c) return; clearTimeout(this.to); this.open = true; this.last = Date.now(); this.beat = setInterval(() => { if (!this.open) return; this.send({ k: 'puls' }); const q = Date.now() - this.last; if (q > (this.quiet ? 600000 : 30000)) this.drop(c); else this.emit('lag', !this.quiet && q > 5000); }, 2000); this.emit('open'); });
    c.on('data', d => { if (this.conn !== c) return; this.last = Date.now(); if (d instanceof ArrayBuffer || ArrayBuffer.isView(d)) { const u = d instanceof ArrayBuffer ? d : d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength); this.emit('bin', u); } else if (d && typeof d === 'object' && d.k !== 'puls') this.emit('data', d); });
    c.on('close', () => this.drop(c)); c.on('error', () => { if (!this.open) this.drop(c); });
  }
  drop(c) { if (this.conn !== c) return; const was = this.open; clearInterval(this.beat); this.conn = null; this.open = false; this.quiet = false; try { c.close(); } catch (e) { /* schon zu */ } if (!this.done && was) this.emit('close'); else if (!this.done && this.role === 'guest') this.emit('fail', { type: 'closed' }); }
  send(d) { if (this.open) try { this.conn.send(d); } catch (e) { /* Leitung bricht gerade ab */ } }
  get load() { return this.conn?.bufferSize || 0; }
  close() { if (this.done) return; if (this.open) this.send({ k: 'tschuess' }); this.done = true; clearInterval(this.beat); clearTimeout(this.to); const p = this.peer, c = this.conn; this.open = false; setTimeout(() => { try { c?.close(); } catch (e) { /* egal */ } try { p?.destroy(); } catch (e) { /* egal */ } }, 250); }
}

/* ---------- Abgleich einer Schlacht */
const ST = ['free', 'jump', 'atk', 'musou', 'roll', 'hit', 'stun', 'air', 'down', 'getup', 'die', 'win', 'ride'], UST = ['idle', 'atk', 'hit', 'stun', 'down', 'getup', 'die', 'air'], KIND = ['flinch', 'stun', 'launch', 'blow', 'slam'], TYP = ['sword', 'spear', 'archer', 'guard'], EL = [null, 'fire', 'ice', 'thunder', 'wind', 'light', 'none'];
const FXN = { spark: 16, dust: 10, ring: 14, col: 10, spike: 12, flash: 6, element: 8 };
const F = { alive: 1, near: 2, gone: 4, ride: 8, inv: 16, guard: 32, at: 64, df: 128, sp: 256, tm: 512, frz: 1024, burn: 2048, ra: 4096 };
export class Netz {
  constructor(B, link, me) { this.B = B; this.link = link; this.me = me; this.guest = me === 1; this.ev = []; this.rec = false; this.deep = 0; this.cnt = {}; this.acc = 0; this.n = 0; this.ids = 1; this.seq = 0; this.own = B.players[me]; this.other = B.players[1 - me]; this.gotFirst = false; if (this.guest) { for (const f of B.fighters) if (f !== this.own) this.puppet(f); B.crowd.clear(); } else this.puppet(this.other); this.wrap(); }
  puppet(f) { f.pup = { x0: f.x, z0: f.z, x1: f.x, z1: f.z, w0: f.yaw, w1: f.yaw, a0: 0, a1: 0, k: 1, d: 0.06, at: 0 }; }
  put(...e) { if (this.link.open && this.ev.length < 260) this.ev.push(e); }
  far(x, z) { const o = this.other; return Math.hypot(o.x - x, o.z - z) > 46; }
  wrap() { // Wirkungen aufzeichnen, die das andere Gerät auch zeigen soll
    const B = this.B, fx = B.fx, me = this;
    for (const n in FXN) { const org = fx[n].bind(fx); fx[n] = (...a) => { if (me.rec && !me.deep && (me.cnt[n] = (me.cnt[n] || 0) + 1) <= FXN[n]) { const el = n === 'element', x = a[el ? 1 : 0], z = a[el ? 3 : 2]; if (!me.far(x, z)) me.put('f', n, a.map(v => typeof v === 'number' ? r2(v) : v)); } me.deep++; try { return org(...a); } finally { me.deep--; } }; }
    const snd = B.snd.bind(B); B.snd = (n, x, z, v = 1) => { if (me.rec && (me.cnt.s = (me.cnt.s || 0) + 1) < 12 && !me.far(x, z)) me.put('s', n, r2(x), r2(z), r2(v)); snd(n, x, z, v); };
    const A = B.audio; B.audio = { play: (n, v) => { if (me.rec) me.put('a', n, v); A.play(n, v); }, music: n => { if (me.rec) me.put('m', n); A.music(n); }, musou: v => A.musou?.(v), voice: (f, h) => { if (me.rec) me.put('v', f.nid, h ? 1 : 0); A.voice?.(f, h); } }; this.A = A;
    const U = B.ui, mine = i => i === me.me; this.U = U; B.ui = {
      battle: b => U.battle(b), big: (t, c, d) => { if (me.rec) me.put('ub', t, c, d); U.big(t, c, d); }, note: (a, b, t) => { if (me.rec) me.put('un', a, b, t); U.note(a, b, t); }, objective: t => { if (me.rec) me.put('uo', t); U.objective(t); },
      say: (n, t, team, f) => { if (me.rec) me.put('us', n, t, team, f ? f.nid : -1); U.say(n, t, team, f); }, officer: f => { if (me.rec) me.put('uf', f.nid); U.officer(f); },
      milestone: (i, k) => mine(i) ? U.milestone(i, k) : me.put('uk', k), item: (i, k) => { if (mine(i)) U.item(i, k); }, hurt: (i, d) => { if (mine(i)) U.hurt(i, d); }, cutin: (i, f) => { if (mine(i)) U.cutin(i, f); }
    };
    if (this.guest) B.crowd.hit = (u, dmg, kind, dx, dz, pow, by, el) => { me.put('h', u.i, u.gen, r2(dmg), KIND.indexOf(kind), r2(dx), r2(dz), r2(pow), EL.indexOf(el || null)); u.fl = 1; u.hold = 0.22; if (u.air <= 0 && u.st !== 'die') { u.clip = 'hit1'; u.ft = 0; } return false; };
  }
  byId(id) { return this.B.fighters.find(f => f.nid === id); }
  hurtPup(f, dmg, kind, dx, dz, pow, by, el) { // Treffer auf eine Puppe: dem rechnenden Gerät melden
    if (this.B.over || !f.alive || f.inv > 0 || f.st === 'musou') return false; const w = by && by.nid != null ? by.nid : by && by.S && by.S.rng ? -2 : -1;
    this.put(this.guest ? 'o' : 'H', f.nid, r2(dmg), KIND.indexOf(kind), r2(dx), r2(dz), r2(pow), EL.indexOf(el || null), w); if (this.guest) f.fl = 1; return false;
  }
  // ---------- Senden
  packF(f) { const fl = (f.alive ? F.alive : 0) | (f.near ? F.near : 0) | (f.gone ? F.gone : 0) | (f.ride ? F.ride : 0) | (f.inv > 0 ? F.inv : 0) | (f.guarding ? F.guard : 0) | (f.buff.at > 0 ? F.at : 0) | (f.buff.df > 0 ? F.df : 0) | (f.buff.sp > 0 ? F.sp : 0) | (f.trueM ? F.tm : 0) | (f.frz > 0 ? F.frz : 0) | (f.burn > 0 ? F.burn : 0) | (f.rideA ? F.ra : 0); return [f.nid, r2(f.x), r2(f.z), r2(f.yaw), r2(f.air), ST.indexOf(f.st), r2(f.t), f.an || 'idle', f.ac || 0, r2(f.rate > 0.001 ? f.rate : 1), r3(f.hp / f.mhp), r3(f.mus / f.mmus), fl, f.st === 'atk' || f.st === 'musou' || f.rideA ? f.cur : 0, f.rideA ? r2(f.rt) : 0]; }
  packH(h) { return [r2(h.pos.x), r2(h.pos.z), r2(h.yaw), r2(h.sp)]; }
  tick(dt, force) { // nach jedem Schritt aufrufen
    this.acc += dt; if (!force && (this.acc < RATE || this.link.load > 160000)) return; this.acc = 0; this.cnt = {}; this.n++; const B = this.B, ev = this.ev; this.ev = [];
    if (this.guest) { this.link.send({ k: 'g', n: this.n, p: this.packF(this.own), h: this.packH(B.horses[1]), q: [this.own.player.maxHit || 0], e: ev }); return; }
    const slow = this.n % 5 === 0 || force, L = []; for (const f of B.fighters) { if (f.pup) continue; if (f.near || f.player || (!f.alive && !f.gone) || slow) L.push(this.packF(f)); } const g = this.other, m = { k: 'h', n: this.n, t: r2(B.time), o: [r3(B.moral), B.kos, B.captured, B.defeated, B.wave], F: L, h: this.packH(B.horses[0]), p: [g.ko, g.player.xp || 0, g.player.off || 0], e: ev };
    if (slow) { m.N = B.f.nodes.map(n => [n.owner, Math.round(100 * n.rem / n.max)]); m.G = B.f.gates.map(q => q.open ? 1 : 0).join(''); m.C = B.crowd.live.filter(u => u.cap).map(u => [u.i, r2(Math.max(0, u.hp / u.mhp))]); } this.link.send(m);
    const U = B.crowd.live, a = new Int16Array(U.length * 7 + 1), clips = this.clips || (this.clips = Object.fromEntries(TYP.map(t => [t, Object.keys(B.crowd.A[t].an.clips)]))); a[0] = this.n & 0x7fff; let i = 1;
    for (const u of U) { a[i++] = u.i + (u.gen & 63) * 512; a[i++] = Math.round(u.x * 100); a[i++] = Math.round(u.z * 100); a[i++] = Math.round(Math.min(320, u.air) * 100); a[i++] = Math.round((((u.yaw % 6.2832) + 6.2832) % 6.2832) * 1000); a[i++] = TYP.indexOf(u.type) | (u.team << 2) | (u.cap ? 8 : 0) | (u.fl > 0.55 ? 16 : 0) | (u.frz > 0 ? 32 : 0) | (u.burn > 0 ? 64 : 0) | (Math.max(0, UST.indexOf(u.st)) << 7); a[i++] = Math.max(0, clips[u.type].indexOf(u.clip)) * 1024 + Math.min(1023, Math.max(0, Math.round((u.st === 'die' ? u.t : u.ft) * 100))); }
    this.link.send(a.buffer);
  }
  // ---------- Empfangen
  data(d) { const B = this.B; if (d.k === 'g' && !this.guest) { this.unpackF(d.p, this.other); this.horse(1, d.h); this.other.player.maxHit = d.q[0]; this.events(d.e); } else if (d.k === 'h' && this.guest) this.host(d); void B; }
  host(d) {
    const B = this.B; if (Math.abs(B.time - d.t) > 0.25) B.time = d.t; else B.time += (d.t - B.time) * 0.1; [B.moral, B.kos, B.captured, B.defeated, B.wave] = d.o; const o = this.own, ko = d.p[0] - o.ko; if (ko > 0) { o.ko = d.p[0]; B.koGain?.(o, ko); } o.player.xp = d.p[1]; o.player.off = d.p[2];
    // neue Offiziere kommen als Ereignis vor ihrem ersten Stand
    this.events(d.e); for (const p of d.F) { const f = this.byId(p[0]); if (f && f !== o) this.unpackF(p, f); } this.horse(0, d.h);
    if (d.N) { let ch = false; d.N.forEach(([w, r], i) => { const n = B.f.nodes[i]; if (n.owner !== w) { n.owner = w; ch = true; } n.rem = r / 100 * n.max; }); if (ch) B.world.recolor(); [...d.G].forEach((c, i) => { if (c === '1') B.f.gates[i].open = true; }); this.caps = new Map(d.C); } this.gotFirst = true;
  }
  bin(b) {
    if (!this.guest) return; const a = new Int16Array(b), C = this.B.crowd, now = performance.now(), gap = this.lastB ? Math.min(0.25, (now - this.lastB) / 1000) : RATE; this.lastB = now; this.gap = (this.gap || RATE) * 0.85 + gap * 0.15; const d = Math.max(0.045, this.gap * 1.1), seen = new Set(), clips = this.clips || (this.clips = Object.fromEntries(TYP.map(t => [t, Object.keys(C.A[t].an.clips)])));
    for (let i = 1; i + 6 < a.length; i += 7) {
      const id = a[i] & 511, gen = a[i] >> 9, x = a[i + 1] / 100, z = a[i + 2] / 100, air = a[i + 3] / 100, yaw = a[i + 4] / 1000, w = a[i + 5], c = a[i + 6] >> 10, ft = (a[i + 6] & 1023) / 100; const u = C.u[id]; if (!u) continue; seen.add(id); const type = TYP[w & 3], st = UST[(w >> 7) & 7] || 'idle', clip = clips[type][c] || 'idle';
      if (!u.on || u.gen !== gen) { if (u.on) this.dropU(u); C.puppet(u, w & 4 ? 1 : 0, type, x, z, gen, yaw); u.clip = clip; u.ft = ft; }
      const p = u.pup; p.x0 = u.x; p.z0 = u.z; p.a0 = u.air; p.w0 = u.yaw; p.x1 = x; p.z1 = z; p.a1 = air; p.w1 = yaw; p.k = 0; p.d = d; if (Math.hypot(u.x - x, u.z - z) > 6) { p.x0 = x; p.z0 = z; }
      if (u.st !== st) { if (st === 'die') u.t = ft; u.st = st; u.alive = st !== 'die'; } u.cap = !!(w & 8); if (w & 16) u.fl = Math.max(u.fl, 0.8); u.frz = w & 32 ? 0.3 : 0; u.burn = w & 64 ? 0.3 : 0; if (u.cap) u.hp = u.mhp * (this.caps?.get(id) ?? 1); if (st === 'die') u.hp = 0;
      if (!(u.hold > 0) || st === 'air' || st === 'die') { const t = st === 'die' ? null : ft; if (u.clip !== clip) { u.clip = clip; u.ft = t ?? 0; } else if (t != null && Math.abs(u.ft - t) > 0.45 && t < 10) u.ft = t; }
    }
    for (const u of [...C.live]) if (!seen.has(u.i)) this.dropU(u);
  }
  dropU(u) { const C = this.B.crowd, i = C.live.indexOf(u); if (i >= 0) C.live.splice(i, 1); u.on = false; u.alive = false; }
  horse(i, a) { const h = this.B.horses[i], f = this.B.players[i]; h.net = a; if (!f.ride && Math.hypot(h.pos.x - a[0], h.pos.z - a[1]) > 9) h.pos.set(a[0], this.B.f.y(a[0], a[1]), a[1]); }
  unpackF(p, f) {
    const B = this.B, q = f.pup, fl = p[12], now = performance.now(); if (!q) return; const gap = q.at ? Math.min(0.3, (now - q.at) / 1000) : RATE; q.at = now; q.g = (q.g || RATE) * 0.8 + gap * 0.2; q.x0 = f.x; q.z0 = f.z; q.w0 = f.yaw; q.a0 = f.air; q.x1 = p[1]; q.z1 = p[2]; q.w1 = p[3]; q.a1 = p[4]; q.k = 0; q.d = Math.max(0.045, q.g * 1.1); if (Math.hypot(f.x - p[1], f.z - p[2]) > 8) { q.x0 = p[1]; q.z0 = p[2]; }
    const st = ST[p[5]] || 'free', cur = p[13]; f.alive = !!(fl & F.alive); f.near = f.player ? true : !!(fl & F.near); const gone = !!(fl & F.gone); if (gone && !f.gone) { f.gone = true; f.show(false); } f.gone = gone; f.inv = fl & F.inv ? 0.2 : 0; f.guarding = f.in.guard = !!(fl & F.guard); f.buff.at = fl & F.at ? 1 : 0; f.buff.df = fl & F.df ? 1 : 0; f.buff.sp = fl & F.sp ? 1 : 0; f.trueM = !!(fl & F.tm); f.frz = fl & F.frz ? 0.3 : 0; f.burn = fl & F.burn ? 0.3 : 0; const hp = p[10] * f.mhp; if (hp < f.hp - f.mhp * 0.002) f.fl = Math.max(f.fl, 0.7); f.hp = hp; f.mus = p[11] * f.mmus;
    const ride = !!(fl & F.ride); if (f.player && ride !== f.ride) { f.ride = ride; f.horse = B.horses[f.player.i]; f.horse.idle = !ride; } if (f.near && !f.gone && !f.mesh) f.build(); if (st !== f.st || Math.abs(f.t - p[6]) > 0.14 || cur !== (f.curN || 0)) f.t = p[6]; f.st = st; f.curN = cur; if (cur && f.mesh) { f.cur = cur; f.mv = f.moves[cur]; } f.rideA = !!(fl & F.ra); if (f.rideA && Math.abs((f.rt || 0) - p[14]) > 0.14) f.rt = p[14]; f.rate = p[9]; if (f.mesh && (f.an !== p[7] || f.ac !== p[8])) { f.anim(p[7], { restart: f.ac !== p[8], fade: 0.08 }); } f.an = p[7]; f.ac = p[8];
  }
  events(L) {
    const B = this.B, rec = this.rec; this.rec = false; try { for (const e of L || []) { try { this.one(e); } catch (x) { console.warn('Ereignis', e[0], x); } } } finally { this.rec = rec; } void B;
  }
  one(e) {
    const B = this.B, [k, ...a] = e, U = this.U; switch (k) {
      case 'f': if (FXN[a[0]]) B.fx[a[0]](...a[1]); break; case 's': B.snd(...a); break; case 'a': this.A.play(...a); break; case 'm': this.A.music(a[0]); break; case 'v': { const f = this.byId(a[0]); if (f && !this.far2(f)) this.A.voice?.(f, a[1]); break; }
      case 'ub': U.big(...a); break; case 'un': U.note(...a); break; case 'uo': B.obj = a[0]; U.objective(a[0]); break; case 'us': U.say(a[0], a[1], a[2], this.byId(a[3])); break; case 'uf': { const f = this.byId(a[0]); if (f) U.officer(f); break; } case 'uk': U.milestone(0, a[0]); break;
      case 'P': { const q = B.crowd.arrows.find(q => q.t <= 0); if (q) Object.assign(q, { t: 2.4, x: a[0], y: a[1], z: a[2], vx: a[3], vy: a[4], vz: a[5], v: 1, team: 9, at: 0 }); break; }
      case 'w': B.waves.push({ f: this.other, x: a[0], z: a[1], dx: a[2], dz: a[3], l: a[4], r: a[5], el: a[6], sp: a[7], v: 1, t: 0 }); break;
      // --- nur beim Gastgeber
      case 'h': { if (this.guest) break; const u = B.crowd.u[a[0]]; if (!u || !u.on || (u.gen & 63) !== a[1] || u.st === 'die') break; this.rec = true; if (B.crowd.hit(u, a[2], KIND[a[3]], a[4], a[5], a[6], this.other, EL[a[7]])) B.koUnit(u); this.rec = false; break; }
      case 'o': { if (this.guest) break; const f = this.byId(a[0]); if (!f || f.pup || !f.alive) break; this.rec = true; f.hurt(a[1], KIND[a[2]], a[3], a[4], a[5], this.other, EL[a[6]]); this.rec = false; break; }
      case 'B': { if (this.guest) break; const b = B.br[a[0]]; if (b && b.on) { this.rec = true; B.smash(b); this.rec = false; } break; }
      case 'Z': if (!this.guest) B.musouStun(this.other); break; case 'X': if (!this.guest) { this.other.alive = false; B.deadT = 1.6; } break;
      // --- nur beim Gast
      case 'H': { if (!this.guest) break; const by = a[7] >= 0 ? this.byId(a[7]) : a[7] === -2 ? { S: { rng: 2 } } : null; this.rec = true; this.own.hurt(a[1], KIND[a[2]], a[3], a[4], a[5], by, EL[a[6]]); this.rec = false; break; }
      case 'b': if (this.guest) { const b = B.br[a[0]]; if (b && b.on) B.breakV(b); } break; case 'd': if (this.guest) B.drop(a[1], a[2], a[3], a[0]); break; case 'u': if (this.guest) { const q = B.items.find(q => q.id === a[0]); if (q) q.t = 9999; } break; case 't': if (this.guest) { this.rec = true; B.take(this.own, a[0], a[1]); this.rec = false; } break;
      case 'R': if (this.guest && !this.own.alive) { const p = this.own; p.alive = true; p.hp = p.mhp * 0.5; p.air = 0; p.recover(); } break; case 'S': if (this.guest) { B.slow = a[0]; const f = this.byId(a[1]); if (f && a[2] === 1) B.cams[1].focus(f, 1); } break; case 'E': if (this.guest) B.endGuest(!!a[0], a[1]); break; case 'F': if (this.guest) B.fireZones.push({ n: B.f.by[a[0]], t: 60, k: 0 }); break;
      case 'O': if (this.guest && !this.byId(a[1])) { B.fighters = B.fighters.filter(f => { if (!f.player && !f.alive && f.gone) { f.dispose(); return false; } return true; }); const keep = B.nidN; const f = B.officer(a[0], 1); f.nid = a[1]; B.nidN = Math.max(keep, a[1] + 1); this.puppet(f); } break;
    }
  }
  far2(f) { return Math.hypot(f.x - this.own.x, f.z - this.own.z) > 30; }
  lost() { // Mitspieler ist weg: Schlacht läuft beim Gastgeber allein weiter
    const B = this.B, g = this.other; this.ev = []; g.alive = false; g.gone = true; g.show(false); B.horses[g.player.i].visible = false; if (!this.own.alive) B.deadT = 0.6; this.rec = false; this.solo = true;
  }
}
