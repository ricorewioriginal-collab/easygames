/* Tausend Banner – Kämpfer: Spielerhelden und Offiziere teilen sich Bewegung, Ketten, Treffer und Darstellung.
   Gesteuert wird immer über f.in (Spieler: Eingabe, Offiziere: Verstand unten). */
import * as T from 'three';
import { bodies, figMaterial, B as BN } from './rig.js';
import { buildLook, WEAPON_LEN } from './looks.js';
import { moveset, makeBones, Player } from './anims.js';
import { Trail, Cape, ELEM } from './fx.js';
import { Horse } from './horse.js';
const V3 = T.Vector3, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const angd = (a, b) => ((a - b + Math.PI * 3) % TAU + TAU) % TAU - Math.PI;
const geoCache = new Map(); let token = 1;
export function lookGeo(D) { const k = JSON.stringify(D.look) + D.weapon; let g = geoCache.get(k); if (!g) { g = buildLook({ ...D.look, weapon: D.weapon }); geoCache.set(k, g); if (geoCache.size > 34) { const f = geoCache.keys().next().value; geoCache.get(f).dispose(); geoCache.delete(f); } } return g; }
export const newInput = () => ({ mx: 0, mz: 0, light: 0, heavy: 0, musou: 0, jump: 0, dodge: 0, guard: false, horse: 0 });
// Wirkung je Angriff: Schaden, Art, Wucht
const SPEC = { L1: [1, 'flinch', 1.6], L2: [1, 'flinch', 1.6], L3: [1.05, 'flinch', 1.8], L4: [1.1, 'flinch', 1.8], L5: [1.2, 'flinch', 2.2], L6: [1.6, 'blow', 6], H1: [1.9, 'blow', 7], H2: [1.5, 'launch', 1], H3: [0.75, 'stun', 1], H4: [1.8, 'blow', 9], H5: [1.6, 'launch', 1], H6: [1.9, 'blow', 9], J: [1, 'flinch', 2], JH: [1.9, 'blow', 6], D: [1.4, 'blow', 6], M: [1.15, 'flinch', 1], RL: [1.5, 'blow', 6], RR: [1.5, 'blow', 6] };

export class Fighter {
  constructor(B, D, o = {}) {
    this.B = B; this.nid = B.nidN = (B.nidN || 0) + 1; this.pup = null; this.ac = 0; this.wx = o.player?.stats.wx || {}; this.D = D; this.id = D.id; this.name = D.name; this.team = o.team || 0; this.player = o.player || null; this.alive = true; this.near = !!o.player; this.x = o.x; this.z = o.z; this.y = B.f.y(o.x, o.z); this.air = 0; this.vy = 0; this.vx = 0; this.vz = 0; this.yaw = o.yaw || 0; this.in = newInput();
    const lv = o.level || 1, st = D.st || { at: 1, df: 1, hp: 1, sp: 1 }; this.lv = lv; this.st = 'free'; this.t = 0; this.combo = 0; this.buf = null; this.bufT = 0; this.S = st; this.h = D.h || 1; this.bulk = D.bulk || 1; this.elem = D.elem || 'none'; this.wrank = o.wrank || 1;
    if (this.player) { const p = o.player.stats; this.mhp = p.hp; this.at = p.at; this.df = p.df; this.spd = p.sp; this.mus = 40; this.mmus = p.mus; } else { const d = B.diff, k = this.team === B.pteam ? 1 : 0, boss = D.boss ? 1.7 : 1; this.mhp = (k ? 620 : (360 + lv * 74) * d.hp) * st.hp * boss; this.at = (k ? 15 : (6.5 + lv * 1.05) * d.at) * st.at; this.df = 1 + lv * 0.035 * st.df; this.spd = 5 * st.sp; this.mus = 0; this.mmus = 100; }
    this.hp = this.mhp; this.key = D.look.body || 'm'; this.boss = !!D.boss; this.hold = !!o.hold; this.node = o.node || null; this.home = o.node || null; this.goal = null; this.path = null; this.inv = 0; this.hs = 0; this.fl = 0; this.flc = 0; this.stag = 0; this.buff = { at: 0, df: 0, sp: 0 }; this.burn = 0; this.frz = 0; this.ko = 0; this.guardHp = 100; this.ai = { t: Math.random(), plan: null, str: 0 }; this.horse = null; this.ride = false; this.foot = 0; this.mesh = null; this.hitN = 0; this.hitT = 0; this.arch = 0; this.M = null;
  }
  get dead() { return !this.alive; }
  build() {
    if (this.mesh) return; const D = this.D, g = lookGeo(D);
    this.M = moveset(this.key, D.move); this.mat = figMaterial({ skinTex: bodies[this.key].skinTex, gold: D.look.trim }); this.bones = makeBones(this.key); const m = this.mesh = new T.SkinnedMesh(g, this.mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.add(this.bones[0]); m.scale.set(this.h * this.bulk, this.h, this.h * this.bulk); m.updateMatrixWorld(true); m.bind(new T.Skeleton(this.bones), new T.Matrix4()); this.B.scene.add(m);
    this.pl = new Player(this.bones); this.pl.play(this.M.C.idle); const c = this.wx.gold ? '#ffc94a' : ELEM[this.elem][0]; this.tr = [new Trail(this.B.scene, c)]; if (this.M.dual) this.tr.push(new Trail(this.B.scene, c)); if (D.look.cape && this.B.Q.capes) this.cape = new Cape(this.B.scene, D.look.cape, D.look.trim || '#c9973a', this.h);
    this.wl = (WEAPON_LEN[D.weapon] || 1); this.wb = this.wl * 0.45; this.p0 = new V3(); this.p1 = new V3(); this.p2 = new V3(); this.p3 = new V3(); this.p4 = new V3();
  }
  show(v) { if (v) this.build(); if (this.mesh) { this.mesh.visible = v; if (this.cape) this.cape.visible = v; for (const t of this.tr) if (!v) { t.q.length = 0; t.o.visible = false; } } if (this.horse) this.horse.visible = v || this.ride; }
  anim(n, o) { if (o && o.restart) this.ac = (this.ac + 1) & 255; if (this.mesh) this.pl.play(this.M.C[n], o); this.an = n; }
  state(s, t = 0) { this.st = s; this.t = t; }
  // ---------- Angriff starten
  attack(n) {
    const m = this.moves[n]; if (!m) return false; this.cur = n; this.mv = m; this.state(n === 'M' ? 'musou' : 'atk'); this.tok = {}; this.fxDone = 0; this.anim(n, { restart: true, fade: n === 'M' ? 0.05 : 0.08 }); this.aspd = (this.player || this.B.pteam === this.team ? 1.06 : 0.96) * (this.buff.sp > 0 ? 1.15 : 1) * (1 + (this.wx.tempo || 0));
    const I = this.in; if (I.mx || I.mz) this.yaw = Math.atan2(I.mx, I.mz); const tg = this.B.aim(this, 5.5, I.mx || I.mz ? 0.6 : 0.1); if (tg) this.yaw = Math.atan2(tg.x - this.x, tg.z - this.z); if (n !== 'M' && this.player && (n[0] === 'H' || Math.random() < 0.4)) this.B.shout(this, n[0] === 'H'); return true;
  }
  get moves() { if (!this.M) this.build(); return this.M.A; }
  get maxL() { return this.player ? (this.wrank >= 3 ? 6 : this.wrank >= 2 ? 5 : 4) : 5; }
  startMusou() { if (this.mus < this.mmus * 0.999 || this.air > 0 && this.st === 'air') return false; this.trueM = this.hp < this.mhp * 0.3; this.mus = 0; this.inv = 9; this.combo = 0; this.attack('M'); this.B.musouStart(this); return true; }
  // Puppe: Stand kommt vom anderen Gerät (netz.js), hier wird nur geglättet
  puppet(dt) {
    const B = this.B, p = this.pup, f = B.f; p.k = Math.min(1.2, p.k + dt / p.d); const k = p.k; this.x = p.x0 + (p.x1 - p.x0) * k; this.z = p.z0 + (p.z1 - p.z0) * k; this.air = Math.max(0, p.a0 + (p.a1 - p.a0) * k); this.yaw = p.w0 + angd(p.w1, p.w0) * Math.min(1, k); this.fl = Math.max(0, this.fl - dt * 5); this.y += (f.y(this.x, this.z) - this.y) * Math.min(1, dt * (this.air > 0 ? 30 : 16)); if (Math.abs(f.y(this.x, this.z) - this.y) > 3) this.y = f.y(this.x, this.z);
    if (this.burn > 0 && Math.random() < dt * 12) B.fx.p(0, this.x + (Math.random() - 0.5) * 0.5, this.y + this.air + Math.random() * 1.6, this.z + (Math.random() - 0.5) * 0.5, 0, 2, 0, 0.4, 0.5, '#ff7a22', 0.8, -1); if (this.frz <= 0) this.t += dt; if (this.st === 'die' && this.t > 2.6 && !this.player) { this.gone = true; this.show(false); return; }
    if (this.ride && this.horse) { const h = this.horse, n = h.net; h.pos.set(this.x, this.y, this.z); h.yaw = this.yaw; h.update(dt, n ? n[3] : 0); if (this.rideA) this.rt = (this.rt || 0) + dt; }
    if (this.mesh) { if (this.frz > 0) this.pl.sp = 0; else if ((this.st === 'atk' || this.st === 'musou') && this.mv) { this.pl.t = Math.min(this.t, this.mv.dur); this.pl.sp = 1e-6; } else this.pl.sp = this.rate || 1; }
  }
  update(dt) {
    if (this.pup) return this.puppet(dt); const B = this.B, f = B.f, I = this.in; this.fl = Math.max(0, this.fl - dt * 5); this.flc -= dt; this.stag = Math.max(0, this.stag - dt * 14); this.hitT -= dt; if (this.hitT <= 0) this.hitN = 0; for (const k in this.buff) if (this.buff[k] > 0) this.buff[k] -= dt; if (this.st !== 'guard') this.guardHp = Math.min(100, this.guardHp + dt * 14); if (this.inv > 0 && this.st !== 'musou') this.inv -= dt;
    if (this.burn > 0) { this.burn -= dt; if (this.hp > this.mhp * 0.02) this.hp -= this.mhp * 0.008 * dt; if (Math.random() < dt * 12) B.fx.p(0, this.x + (Math.random() - 0.5) * 0.5, this.y + this.air + Math.random() * 1.6, this.z + (Math.random() - 0.5) * 0.5, 0, 2, 0, 0.4, 0.5, '#ff7a22', 0.8, -1); }
    if (I.light) { this.buf = 'light'; this.bufT = 0.34; } if (I.heavy) { this.buf = 'heavy'; this.bufT = 0.34; } if (I.jump) { this.buf = 'jump'; this.bufT = 0.2; } if (I.dodge) { this.buf = 'dodge'; this.bufT = 0.25; } if (I.horse) { this.buf = 'horse'; this.bufT = 0.2; } if (I.musou) { this.buf = 'musou'; this.bufT = 0.3; } this.bufT -= dt; if (this.bufT <= 0) this.buf = null; I.light = I.heavy = I.jump = I.dodge = I.horse = I.musou = 0;
    if (this.hs > 0) { this.hs -= dt; if (this.mesh) this.pl.sp = 0.05; dt *= 0.05; } else if (this.mesh) this.pl.sp = this.rate || 1;
    if (this.frz > 0) { this.frz -= dt; if (this.mesh) this.pl.sp = 0; if (Math.random() < 0.2) B.fx.p(0, this.x + (Math.random() - 0.5), this.y + Math.random() * 1.8, this.z + (Math.random() - 0.5), 0, 0.3, 0, 0.5, 0.12, '#bfefff'); return; }
    const mag = Math.min(1, Math.hypot(I.mx, I.mz)), take = b => { if (this.buf === b) { this.buf = null; return true; } return false; }; this.t += dt; this.rate = 1;
    if (this.ride) return this.riding(dt, mag, take);
    switch (this.st) {
      case 'free': {
        if (take('musou') && this.startMusou()) break; if (take('dodge')) { this.roll(); break; } if (take('jump')) { this.vy = 7.6; this.air = 0.01; this.state('jump'); this.anim('jumpA', { restart: true }); this.jx = I.mx * this.speed; this.jz = I.mz * this.speed; B.snd('jump', this.x, this.z, 0.5); break; } if (take('horse')) { B.horseKey(this); break; }
        if (take('light')) { this.combo = this.dashT > 1.1 ? 0 : 1; this.attack(this.dashT > 1.1 ? 'D' : 'L1'); this.dashT = 0; break; } if (take('heavy')) { this.attack('H1'); this.combo = 0; break; }
        if (I.guard) { if (this.an !== 'guard' && this.an !== 'gHit') this.anim('guard'); if (this.an === 'gHit' && this.mesh && this.pl.done) this.anim('guard'); this.guarding = true; const v = this.spd * 0.4; this.move(I.mx * v, I.mz * v, dt); if (I.lock != null) this.yaw += angd(I.lock, this.yaw) * Math.min(1, dt * 12); this.dashT = 0; break; } this.guarding = false;
        if (mag > 0.12) { const run = mag > 0.55, v = this.speed * mag; this.yaw += angd(Math.atan2(I.mx, I.mz), this.yaw) * Math.min(1, dt * 13); this.move(I.mx * this.speed, I.mz * this.speed, dt); this.dashT = run ? (this.dashT || 0) + dt : 0; const sp = run && this.dashT > 1.1; if (run) { this.anim(sp ? 'sprint' : 'run'); this.rate = v / (sp ? 6.6 : 5.4) / this.h; } else { this.anim('walk'); this.rate = v / 1.9; } this.foot += dt * (run ? 3.1 : 1.8) * this.rate; if (this.foot > 1) { this.foot = 0; B.snd('step', this.x, this.z, this.player ? 0.5 : 0.2); if (run) B.fx.dust(this.x, this.y, this.z, 1, 0.5, B.dustC); } } else { this.dashT = 0; this.anim(B.over && this.team === B.winner ? 'win' : 'idle'); } break; }
      case 'jump': { this.x += this.jx * dt; this.z += this.jz * dt; if (mag > 0.1) { this.yaw += angd(Math.atan2(I.mx, I.mz), this.yaw) * Math.min(1, dt * 5); this.jx += (I.mx * this.speed - this.jx) * dt * 2; this.jz += (I.mz * this.speed - this.jz) * dt * 2; } if (take('musou')) { this.mus >= this.mmus && (this.air = 0, this.startMusou()); break; } if (take('light')) { this.attack('J'); break; } if (take('heavy')) { this.attack('JH'); this.vy = Math.max(this.vy, 2); break; } this.fall(dt); if (this.air > 0 && this.t > 0.5) this.anim('fall'); break; }
      case 'atk': this.attacking(dt, take, mag); break;
      case 'musou': this.attacking(dt, take, mag); break;
      case 'roll': { const v = 8.4 * (1 - this.t / 0.62 * 0.6) * this.S.sp; this.move(this.rx * v, this.rz * v, dt); if (this.t > 0.55) { this.state('free'); this.inv = 0; } break; }
      case 'hit': this.move(this.vx, this.vz, dt); this.vx *= 1 - dt * 7; this.vz *= 1 - dt * 7; if (this.t > this.dur) this.recover(); else if (take('musou')) this.startMusou(); break;
      case 'stun': if (this.t > this.dur) this.recover(); else if (take('musou')) this.startMusou(); break;
      case 'air': this.x += this.vx * dt; this.z += this.vz * dt; if (take('dodge') && this.vy < 2 && this.player && this.t > 0.35) { this.vx = this.vz = 0; this.vy = 1; this.state('jump'); this.jx = this.jz = 0; this.inv = 0.5; this.anim('fall'); break; } this.fall(dt); break;
      case 'down': if (this.t > 0.7) { if (this.hp <= 0) { this.t = 0.69; break; } this.state('getup'); this.anim('getup', { restart: true }); this.inv = 0.9; } break;
      case 'getup': if (this.t > 0.62) this.recover(); break;
      case 'die': if (this.t > 2.6 && !this.player) { this.gone = true; this.show(false); } break;
      case 'win': break;
    }
    f.push(this, 0.42 * this.bulk); this.y += (f.y(this.x, this.z) - this.y) * Math.min(1, dt * (this.air > 0 ? 30 : 16));
  }
  get speed() { return this.spd * (this.buff.sp > 0 ? 1.4 : 1); }
  recover() { this.state('free'); this.combo = 0; this.stag = 0; }
  move(vx, vz, dt) { this.x += vx * dt; this.z += vz * dt; }
  roll() { const I = this.in; let a = I.mx || I.mz ? Math.atan2(I.mx, I.mz) : this.yaw + Math.PI; if (!(I.mx || I.mz)) this.yaw = a; else this.yaw = a; this.rx = Math.sin(a); this.rz = Math.cos(a); this.state('roll'); this.inv = 0.42; this.combo = 0; this.anim('roll', { restart: true, fade: 0.05 }); this.B.snd('dash', this.x, this.z, 0.5); this.B.fx.dust(this.x, this.y, this.z, 3, 0.8, this.B.dustC); }
  fall(dt) { this.vy -= 19 * dt; this.air += this.vy * dt; if (this.air <= 0) { this.air = 0; const v = this.vy; this.vy = 0; this.B.fx.dust(this.x, this.y, this.z, 4, 0.9, this.B.dustC); if (this.st === 'air') { this.vx = this.vz = 0; this.state('down'); this.anim('down', { restart: true, fade: 0.04 }); this.B.snd('fall', this.x, this.z); if (this.hp <= 0) { this.die(); } } else if (this.st === 'jump') { this.state('free'); this.anim('land', { restart: true }); this.B.snd('land', this.x, this.z, 0.6); } return true; } return false; }
  attacking(dt, take, mag) {
    const B = this.B, m = this.mv, n = this.cur, I = this.in; dt *= this.aspd; this.rate = 1e-6; const t = this.t += dt - dt / this.aspd; if (this.mesh) this.pl.t = Math.min(t, m.dur); const airborne = n === 'J' || n === 'JH';
    if (airborne && this.air > 0) { if (n === 'JH') { this.vy -= 10 * dt; } this.x += (this.jx || 0) * dt * 0.7; this.z += (this.jz || 0) * dt * 0.7; this.vy -= 19 * dt; this.air += this.vy * dt; if (this.air <= 0) { this.air = 0; this.vy = 0; if (n === 'JH') { this.shock(this.x, this.z, 3.4 + this.wrank * 0.2, 1.7, 'blow', 6); B.snd('slam', this.x, this.z); B.shake(0.35, this); } B.fx.dust(this.x, this.y, this.z, 6, 1, B.dustC); this.state('hit', 0); this.dur = n === 'JH' ? 0.3 : 0.12; this.vx = this.vz = 0; this.anim('land', { restart: true }); return; } }
    else { const v = t < m.hit[1] + 0.05 ? (m.step || 0) * (n === 'M' ? 1.4 : 1.55) * (t > m.hit[0] - 0.08 || n === 'M' ? 1.5 : 0.6) : 0; if (n === 'M' && mag > 0.2) { this.yaw += angd(Math.atan2(I.mx, I.mz), this.yaw) * Math.min(1, dt * 5); this.move(I.mx * 3.4, I.mz * 3.4, dt); } const tg = v ? B.blockAhead(this) : 0; if (v && !tg) this.move(Math.sin(this.yaw) * v, Math.cos(this.yaw) * v, dt); if (t < m.hit[0] * 0.8 && mag > 0.2) this.yaw += angd(Math.atan2(I.mx, I.mz), this.yaw) * Math.min(1, dt * 6); }
    // Trefferfenster
    const win = m.hits || [[m.hit[0], m.hit[1], m.multi || 1]]; let k = 0; for (let w = 0; w < win.length; w++) { const [a, b, c] = win[w]; if (t >= a && t <= b) { const s = Math.min(c - 1, ((t - a) / (b - a) * c) | 0), id = w * 20 + s; if (!this.tok[id]) { this.tok[id] = token++; B.snd('swing', this.x, this.z, 0.7); } this.swing(this.tok[id], k + s, win.reduce((q, h) => q + h[2], 0)); } k += c; }
    if (!this.fxDone && t > m.hit[1] - 0.03) { this.fxDone = 1; this.finisher(n, m); }
    if (n === 'M' && t >= m.dur - 0.05) { this.inv = 0.3; this.recover(); B.musouEnd(this); return; }
    if (n !== 'M') { if (t > m.hit[1] + 0.02) { if (take('musou') && this.startMusou()) return; if (this.buf === 'dodge' && !airborne) { this.buf = null; this.roll(); return; } }
      if (t >= m.cancel && !airborne) { const L = n[0] === 'L'; if (L && take('light')) { if (this.combo < this.maxL) { this.combo++; this.attack('L' + this.combo); } else { this.combo = 1; this.attack('L1'); } return; } if (L && take('heavy')) { const q = Math.min(6, this.combo + 1); this.combo = 0; this.attack('H' + q); return; } if (n === 'H2' && take('jump')) { this.vy = 8; this.air = 0.01; this.jx = this.jz = 0; this.state('jump'); this.anim('jumpA', { restart: true }); return; } if (mag > 0.3 || I.guard) { this.recover(); return; } }
      if (t >= m.dur) this.recover(); }
  }
  swing(tok, sub, total) {
    const n = this.cur, m = this.mv, s = SPEC[n] || SPEC.L1, B = this.B; let [coef, kind, pow] = s; const last = sub === total - 1; if (n === 'M') { coef = last ? 3 : this.trueM ? 1.5 : 1.1; if (last) { kind = 'blow'; pow = 11; } else kind = sub % 5 === 4 ? 'launch' : 'flinch'; } else if (n === 'H5' && last && total > 1) { kind = 'slam'; coef = 2; } else if (n === 'H6' && !last) { kind = 'flinch'; coef = 0.8; } else if (n === 'H3' && last) { kind = 'stun'; coef = 1.2; } else if ((n === 'H4') && !last) kind = 'flinch';
    if (this.wx.krit && Math.random() < this.wx.krit) { coef *= 2; this.kritN = (this.kritN || 0) + 1; } const R = this.M.range * (1 + (this.wx.weite || 0)) * this.h * (1 + (this.wrank - 1) * 0.04) * (n === 'M' ? 1.3 : n[0] === 'H' ? 1.1 : 1) + (m.thrust ? 0.5 : 0), cos = m.around || n === 'M' ? -2 : m.thrust ? 0.72 : -0.12; const el = this.player && (n === 'H6' || n === 'H1' || (n === 'M' && this.trueM)) ? this.elem : null;
    const c = B.strike(this, { tok, R, cos, dmg: this.at * coef * (this.buff.at > 0 ? 2 : 1), kind, pow, el, side: n === 'RL' ? 1 : n === 'RR' ? -1 : 0 }); if (c) { this.hs = Math.max(this.hs, this.player ? (n[0] === 'H' || (n === 'M' && last) ? 0.07 : 0.028) : 0.02); if (n !== 'M') this.mus = Math.min(this.mmus, this.mus + (this.player ? Math.min(7, 1.1 + c * 0.75) * (1 + (this.wx.zorn || 0)) : 3)); }
  }
  finisher(n, m) { // Bodenwirkung schwerer Angriffe
    const B = this.B, fx = m.fx, fw = 2 * this.h, x = this.x + Math.sin(this.yaw) * fw, z = this.z + Math.cos(this.yaw) * fw, y = B.f.y(x, z), c = ELEM[this.elem][0];
    if (n === 'H6' || n === 'M') { const r = n === 'M' ? 5.4 : 3.8; this.shock(x, z, r, n === 'M' ? 2.4 : 1.5, 'blow', n === 'M' ? 11 : 8, this.elem); B.fx.element(this.elem, x, y, z, r * 0.8, true); B.snd('elem_' + this.elem, x, z); B.snd('slam', x, z); B.shake(n === 'M' ? 0.7 : 0.45, this); }
    else if (n === 'H1' && this.player) { if (fx === 'quake') { this.shock(x, z, 3.6, 1.3, 'blow', 6, this.elem); B.fx.element(this.elem, x, y, z, 2.6); } else if (fx === 'gust') { B.shockwave(this, 9, 2.2, this.at * 1.2, this.elem, 15); } else B.shockwave(this, fx === 'pierce' ? 11 : 8, 1.6, this.at * 1.3, this.elem, 19); B.snd('elem_' + this.elem, x, z, 0.8); }
    else if (n === 'H5') { this.shock(x, z, 2.8, 1.2, 'blow', 5); B.fx.ring(x, y, z, 3.4, c); B.fx.dust(x, y, z, 10, 1.4, B.dustC); B.snd('slam', x, z); B.shake(0.3, this); }
    else if (n === 'H4') B.fx.ring(this.x, this.y + 0.6, this.z, this.M.range * 1.5, c, { d: 0.35 }); else if (fx === 'quake') { this.shock(x, z, 3.4, 1.2, 'blow', 6); B.fx.ring(x, y, z, 3.8, c); B.fx.dust(x, y, z, 12, 1.5, B.dustC); B.snd('slam', x, z); }
  }
  shock(x, z, r, coef, kind, pow, el) { const c = this.B.strike(this, { tok: token++, R: r, cos: -2, dmg: this.at * coef * (this.buff.at > 0 ? 2 : 1), kind, pow, el: this.player ? el : null, x, z }); if (c && this.st !== 'musou') this.mus = Math.min(this.mmus, this.mus + c * 0.6); }
  hurt(dmg, kind, dx, dz, pow, by, el) {
    if (this.pup) return this.B.net ? this.B.net.hurtPup(this, dmg, kind, dx, dz, pow, by, el) : false;
    if (!this.alive || this.inv > 0 || this.st === 'musou' || this.st === 'die' || this.B.over) return false; const B = this.B, troop = by && by.S && by.S.rng, front = Math.sin(this.yaw) * -dx + Math.cos(this.yaw) * -dz;
    if (this.guarding && this.st === 'free' && this.in.guard && front > 0) { this.guardHp -= kind === 'flinch' ? 6 : 24; this.anim('gHit', { restart: true, fade: 0.03 }); B.fx.spark(this.x - dx * 0.6, this.y + 1.2, this.z - dz * 0.6, '#ffe0a0', 7, 5); B.snd('block', this.x, this.z); this.move(dx * pow * 0.03, dz * pow * 0.03, 1); this.mus = Math.min(this.mmus, this.mus + 0.6); if (this.guardHp <= 0) { this.guardHp = 60; this.guarding = false; this.state('stun'); this.dur = 1.1; this.anim('stun'); B.fx.ring(this.x, this.y + 1, this.z, 1.6, '#ffffff', { up: 1, d: 0.3 }); } return false; }
    dmg = dmg / this.df * (this.buff.df > 0 ? 0.5 : 1); if (this.air > 0) dmg *= 0.75; if (!this.player && this.team === B.pteam) dmg *= B.allyDf; if (this.boss && !this.player) dmg /= B.shield(this); this.hp -= dmg; this.fl = 1; this.mus = Math.min(this.mmus, this.mus + dmg / this.mhp * 130); this.last = by; if (this.player) { B.playerHurt(this, dmg); this.inv = Math.max(this.inv, 0.16); } if (el === 'fire') this.burn = 3; if (el === 'ice' && !this.player && Math.random() < 0.35 && this.hp > 0) this.frz = 1.3;
    if (this.hp <= 0) { this.hp = 0; if (this.ride) this.unhorse(dx, dz); else { this.vy = 5.5; this.air = 0.01; this.vx = dx * 4.5; this.vz = dz * 4.5; this.state('air'); this.anim('air', { restart: true }); } this.yaw = Math.atan2(-dx, -dz); B.fallen(this, by); return true; }
    if (this.ride) { this.stag += kind === 'flinch' ? 5 : 26; if (this.stag > (troop ? 90 : 48)) { this.stag = 0; this.unhorse(dx, dz); } return false; }
    const armor = this.st === 'atk' && (this.cur[0] === 'H' || this.bulk > 1.1) && kind === 'flinch'; if (armor || (this.player && kind === 'flinch' && this.flc > 0)) return false;
    // Offiziere brechen nach langer Trefferserie aus
    this.hitN++; this.hitT = 1.2; if (!this.player && this.hitN > (this.boss ? 5 : 8) + this.lv * 0.1 && this.air <= 0) { this.hitN = 0; this.inv = 0.7; this.recover(); this.ai.plan = null; this.ai.t = 0; this.ai.breakout = true; B.fx.ring(this.x, this.y + 0.5, this.z, 2.4, '#ffffff', { d: 0.3 }); return false; }
    this.combo = 0; this.guarding = false; this.dashT = 0; if (this.air > 0 && kind === 'flinch') { this.vy = Math.max(this.vy, 3); this.vx = dx; this.vz = dz; this.state('air'); this.anim('air'); return false; }
    this.yaw = Math.atan2(-dx, -dz); if (kind === 'launch' || kind === 'blow' || kind === 'slam') { this.vy = kind === 'launch' ? 7.8 : kind === 'slam' ? -10 : 4.6; const k = kind === 'launch' ? 0.8 : pow * 0.8; this.vx = dx * k; this.vz = dz * k; this.air = Math.max(this.air, 0.01); this.state('air'); this.anim('air', { restart: true }); this.inv = 0; }
    else if (kind === 'stun' && !this.player) { this.state('stun'); this.dur = 1; this.anim('stun'); } else { this.state('hit'); this.dur = this.player ? 0.26 : 0.36; this.flc = 1.1; this.vx = dx * pow; this.vz = dz * pow; this.anim(Math.random() < 0.5 ? 'hit1' : 'hit2', { restart: true, fade: 0.03 }); } return false;
  }
  die() { this.state('die'); this.alive = false; this.anim('down'); }
  // ---------- Reiten
  mountUp(h) { this.horse = h; this.ride = true; this.state('ride'); this.anim('ride'); this.x = h.pos.x; this.z = h.pos.z; this.yaw = h.yaw; this.combo = 0; this.hsp = 0; this.B.snd('neigh', this.x, this.z); }
  dismount() { this.ride = false; this.horse.sp = 0; const h = this.horse; h.idle = true; this.x += Math.cos(this.yaw) * 1.1; this.z -= Math.sin(this.yaw) * 1.1; this.air = 0.9; this.vy = 2.5; this.jx = this.jz = 0; this.state('jump'); this.anim('fall'); }
  unhorse(dx, dz) { this.ride = false; this.horse.idle = true; this.air = 1.2; this.vy = 4; this.vx = dx * 4; this.vz = dz * 4; this.state('air'); this.anim('air', { restart: true }); }
  riding(dt, mag, take) {
    const B = this.B, I = this.in, h = this.horse, max = 12.8 * (this.S.sp * 0.4 + 0.6) * (this.player ? this.player.stats.horse : 1); if (take('horse') || take('jump')) { this.dismount(); return; } if (take('dodge')) { this.hsp = Math.min(max * 1.25, this.hsp + 5); }
    if (take('musou') && this.mus >= this.mmus) { this.dismount(); this.air = 0; this.startMusou(); return; }
    if (mag > 0.15) { const a = Math.atan2(I.mx, I.mz), d = angd(a, this.yaw); this.yaw += clamp(d, -dt * 3.1, dt * 3.1); this.hsp += (max * mag * (Math.abs(d) > 1.9 ? 0.35 : 1) - this.hsp) * Math.min(1, dt * 1.5); } else this.hsp += (0 - this.hsp) * Math.min(1, dt * 2.6); this.x += Math.sin(this.yaw) * this.hsp * dt; this.z += Math.cos(this.yaw) * this.hsp * dt; if (B.f.push(this, 0.8)) this.hsp *= 1 - dt * 2; this.y += (B.f.y(this.x, this.z) - this.y) * Math.min(1, dt * 12); h.pos.set(this.x, this.y, this.z); h.yaw = this.yaw; h.update(dt, this.hsp); this.air = 0;
    this.foot += dt * this.hsp * 0.32; if (this.foot > 1) { this.foot = 0; B.snd('hoof', this.x, this.z, 0.6); B.fx.dust(this.x - Math.sin(this.yaw), this.y, this.z - Math.cos(this.yaw), 2, 1, B.dustC); }
    if (this.hsp > 5) { this.trT = (this.trT || 0) - dt; if (this.trT <= 0) { this.trT = 0.12; B.strike(this, { tok: token++, R: 1.7, cos: 0.1, dmg: this.at * 0.5, kind: 'blow', pow: this.hsp * 0.45, x: this.x + Math.sin(this.yaw) * 0.6, z: this.z + Math.cos(this.yaw) * 0.6, troops: true }); } }
    if (this.rideA) { const m = this.mv, t = this.rt += dt; this.rate = 1; if (t >= m.hit[0] && t <= m.hit[1]) { if (!this.tok[0]) { this.tok[0] = token++; B.snd('swing', this.x, this.z, 0.8); } this.swing(this.tok[0], 0, 1); } if (t >= m.dur) { this.rideA = false; this.anim('ride'); } } else if (this.buf === 'light' || this.buf === 'heavy') { const n = this.buf === 'light' ? 'RR' : 'RL'; this.buf = null; this.rideA = true; this.rt = 0; this.cur = n; this.mv = this.moves[n]; this.tok = {}; this.anim(n, { restart: true }); }
  }
  // ---------- Darstellung
  render(dt) {
    if (!this.mesh || !this.mesh.visible) return; const m = this.mesh, u = this.mat.userData.u; let y = this.y + this.air; if (this.ride) y = this.horse.seat.y - (bodies[this.key].J[1].y + 0.0) * this.h; const sink = this.st === 'die' && this.t > 1.6 && !this.player ? (this.t - 1.6) * 0.7 : 0; m.position.set(this.x, y - sink, this.z); m.rotation.y = this.yaw; this.pl.update(dt); u.uFlash.value = this.frz > 0 ? 0.5 : this.fl * 0.7; const a = this.st === 'musou' ? 1 : this.buff.at > 0 ? 0.35 : this.boss && this.team !== this.B.pteam ? 0.12 : 0; u.uRim.value.set(ELEM[this.st === 'musou' && this.trueM ? 'fire' : this.elem][0]).multiplyScalar(a * 1.4); m.updateMatrixWorld(true);
    const on = (this.st === 'atk' || this.st === 'musou' || this.rideA) && this.mv && (() => { const t = this.ride ? this.rt : this.t, w = this.mv.hits; return w ? w.some(q => t > q[0] - 0.06 && t < q[1] + 0.04) : t > this.mv.hit[0] - 0.05 && t < this.mv.hit[1] + 0.05; })();
    [BN.hand_r, BN.hand_l].slice(0, this.tr.length).forEach((b, i) => { const e = this.bones[b].matrixWorld.elements, l = Math.hypot(e[8], e[9], e[10]) || 1; this.p0.set(e[12], e[13], e[14]); this.p1.set(e[8] / l, e[9] / l, e[10] / l); this.p2.copy(this.p0).addScaledVector(this.p1, this.wb * this.h); this.p3.copy(this.p0).addScaledVector(this.p1, this.wl * this.h); this.tr[i].update(on, this.p2, this.p3, dt); if (on && this.st === 'musou' && Math.random() < 0.5) this.B.fx.p(0, this.p3.x, this.p3.y, this.p3.z, 0, 0.6, 0, 0.35, 0.4, ELEM[this.trueM ? 'fire' : this.elem][0], 0.7); });
    if (this.cape) { const e = this.bones[BN.spine_03].matrixWorld, q = (x, yy, z, o) => o.set(x, yy, z).applyMatrix4(e); q(0.15, 0.155, -0.12, this.p0); q(-0.15, 0.155, -0.12, this.p1); this.p2.set(e.elements[8], e.elements[9], e.elements[10]).normalize().negate(); this.p3.setFromMatrixPosition(this.bones[1].matrixWorld); this.cape.update(dt, this.p0, this.p1, this.p2, this.p3, this.B.wind, this.y); }
  }
  // ---------- Verstand der Offiziere
  think(dt) {
    const B = this.B, I = this.in, A = this.ai; I.guard = false; I.mx = I.mz = 0; A.t -= dt; let g = A.tg; if (A.t <= 0 || !g || !g.alive) { A.t = 0.4 + Math.random() * 0.3; g = A.tg = B.foe(this, this.hold ? 22 : 26); A.r = Math.random(); }
    if (!g) { this.travel(dt); return; } const dx = g.x - this.x, dz = g.z - this.z, d = Math.hypot(dx, dz) || 0.1, fighter = !!g.near, D = B.diff, skill = (fighter ? 1 : 0.6) * D.ai * (this.boss ? 1.25 : 1); I.lock = Math.atan2(dx, dz);
    A.cd = (A.cd || 0) - dt; const R = (this.M ? this.M.range : 2.5) * 0.85;
    if (A.breakout) { A.breakout = false; if (this.mus >= this.mmus) { I.musou = 1; return; } I.heavy = 1; return; } if (this.st === 'free' && this.mus >= this.mmus && d < 4 && fighter && this.team !== B.pteam && Math.random() < dt * 1.4) { I.musou = 1; return; }
    if (A.str > 0) { if (this.st === 'atk' && this.t > this.mv.hit[0]) { if (!A.pressed) { A.pressed = this.cur; if (A.str === 1) I.heavy = 1; else I.light = 1; A.str--; } } if (A.pressed && A.pressed !== this.cur) A.pressed = null; if (this.st === 'free') { A.str = 0; A.pressed = null; A.cd = (0.9 + Math.random() * 1.6) / skill; } return; }
    if (this.st !== 'free') return; const danger = fighter && g.st === 'atk' && d < 3.4 && g.t < g.mv.hit[1];
    if (danger && A.r < 0.42 * skill) { I.guard = true; A.gt = 0.35; return; } if (A.gt > 0) { A.gt -= dt; I.guard = true; return; }
    if (d > R) { const k = d > 6 ? 1 : 0.75; I.mx = dx / d * k; I.mz = dz / d * k; if (d > 5 && d < 8 && A.cd <= 0 && Math.random() < dt * 0.5) I.heavy = 1; return; }
    if (A.cd <= 0) { A.str = Math.random() < 0.25 ? 0 : 1 + (Math.random() * (2 + Math.min(4, this.lv * 0.22)) | 0); A.pressed = null; this.yaw = I.lock; if (A.str) I.light = 1; else { I.heavy = 1; A.cd = 1.4 / skill; } if (A.str) A.pressed = 'L1'; return; }
    const s = A.r < 0.5 ? 1 : -1; I.mx = (dz / d * s - dx / d * (d < 2 ? 0.6 : 0)) * 0.4; I.mz = (-dx / d * s - dz / d * (d < 2 ? 0.6 : 0)) * 0.4;
  }
  travel(dt) { // entlang der Wege zum Ziel laufen
    const p = this.path; if (!p || !p.length) { if (this.home && this.near) { const dx = this.home.x - this.x, dz = this.home.z - this.z, d = Math.hypot(dx, dz); if (d > this.home.r * 0.55) { this.in.mx = dx / d * 0.7; this.in.mz = dz / d * 0.7; } } return; } const n = p[0], dx = n.x - this.x, dz = n.z - this.z, d = Math.hypot(dx, dz); if (d < Math.min(7, n.r * 0.5)) { this.node = n; p.shift(); return; } const w = this.node && this.node.links.find(q => q.a === n || q.b === n); let tx = dx / d, tz = dz / d; if (w) { const s = clamp((this.x - w.a.x) * w.dx + (this.z - w.a.z) * w.dz + (w.b === n ? 6 : -6), 0, w.L), ex = w.a.x + w.dx * s - this.x, ez = w.a.z + w.dz * s - this.z, e = Math.hypot(ex, ez); if (e > 0.5 && d > n.r * 0.7) { tx = ex / e; tz = ez / e; } } this.in.mx = tx; this.in.mz = tz;
    if (!this.near) { const v = this.spd * 0.62 * dt; this.x += tx * v; this.z += tz * v; this.y = this.B.f.y(this.x, this.z); this.yaw = Math.atan2(tx, tz); this.in.mx = this.in.mz = 0; }
  }
  dispose() { if (this.mesh) { this.B.scene.remove(this.mesh); this.mat.dispose(); this.mesh.skeleton.dispose(); this.tr.forEach(t => t.dispose()); this.cape?.dispose(); } this.horse?.dispose(); }
}
