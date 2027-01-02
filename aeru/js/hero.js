/* AERU – Aeru: Steuerung und Bewegung. Laufen, Sprung (halten = höher), Gleiten (Sprung in der Luft), Schweben (Sprung im Gleiten),
   Ansturm (halten), Ansturmsprung, Kopfstoß (Ansturm in der Luft), Superansturm (Leuchtpfeile), Feueratem. Alles bildratenunabhängig. */
import * as T from 'three';
import { Creature } from './mon.js';
import { FIG, gleiter, haltGleiter } from './gefaehrten.js';
const { sin, cos, abs, min, max, atan2, hypot, PI, sign } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const P = { run: 7.8, acc: 46, dec: 34, turn: 15, charge: 14.2, cTurn: 3.4, superV: 23, jump: 7.4, grav: 27, holdG: 0.5, holdT: 0.26, air: 7.6, airAcc: 16, glide: 9.2, sink: 2.35, gTurn: 2.7, hover: 4.6, bash: 24, coyote: 0.13, buf: 0.14, step: 0.6, rad: 0.38 };
const V = new T.Vector3(), V2 = new T.Vector3();

export class Hero {
  constructor(scene, fx) {
    this.sc = scene; this.fx = fx; this.rigs = {}; this.figur('aeru');
    this.pos = new T.Vector3(); this.vel = new T.Vector3(); this.yaw = 0; this.st = 'ground'; this.on = true; this.t = 0; this.air = 0; this.coy = 0; this.buf = 0; this.hold = 0; this.kraft = this.kraftMax = 3; this.rollT = 0; this.flame = 0; this.fcd = 0; this.charging = 0; this.superT = 0; this.inv = 0; this.hurtT = 0; this.ph = 0; this.lean = 0; this.land = 0; this.idleT = 0; this.safe = new T.Vector3(); this.frozen = false; this.speed = 0; this.bashT = 0; this.glided = false; this.wind = 0; this.bonk = 0; this.mouth = new T.Vector3(); this.headF = new T.Vector3();
  }
  // Spielfigur wechseln (gleiche Steuerung, eigene Bewegungen und Angriffe)
  figur(id) { if (this.fig === id) return; if (this.g) this.g.visible = false; this.fig = id; this.F = FIG[id]; let R = this.rigs[id]; if (!R) { R = this.rigs[id] = new Creature(id, { scale: this.F.s }); this.sc.add(R.g); if (id === 'nadim') { R.segel = gleiter(); R.segel.position.set(0, 1.98, 0.1); R.b.root.add(R.segel); } } this.rig = R; this.g = R.g; this.b = R.b; this.g.visible = true; if (this.pos) { this.g.position.copy(this.pos); this.g.rotation.y = this.yaw; } }
  place(x, y, z, yaw = 0) { this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.st = 'ground'; this.on = true; this.safe.copy(this.pos); this.charging = 0; this.superT = 0; this.flame = 0; this.g.position.copy(this.pos); this.g.rotation.y = yaw; }
  get moving() { return this.speed > 0.5; }
  // inp: { x, y } (Stick), camYaw, held: { jump, fire, charge }, press(a) → true einmal je Druck
  update(dt, inp, camYaw, held, press, W, G) {
    this.t += dt; if (this.flying) return this.fly(dt, inp, held, press, W, G); if (this.wand) return G.mehr.klettere(this, dt, inp, held, press, W); if (this.ritt) return this.ritt.fahre(this, dt, inp, camYaw, held, press); if (G.tauch?.drin(this)) return G.tauch.schwimm(this, dt, inp, camYaw, held, press); let mx = 0, mz = 0, mag = 0;
    // Kamera blickt entlang (sin camYaw, cos camYaw): Stick vorne = von der Kamera weg, rechts = rechts im Bild
    if (!this.frozen) { const c = cos(camYaw), s = sin(camYaw); mx = -inp.y * s - inp.x * c; mz = -inp.y * c + inp.x * s; mag = min(1, hypot(mx, mz)); }
    const want = mag > 0.08 ? atan2(mx, mz) : this.yaw;
    if (press('jump')) this.buf = P.buf; else this.buf -= dt; this.coy -= dt; this.inv -= dt; this.fcd -= dt; this.bonk -= dt; this.superT -= dt;
    // Feuer
    if (!this.frozen && (press('fire') || (held.fire && this.flame > 0)) && this.fcd <= 0 && this.st !== 'bash') { if (this.flame <= 0) { this.flame = 0.001; G.sfx(this.fig === 'nadim' ? 'stern' : 'feuer'); G.ball?.(this); } }
    if (this.flame > 0) { this.flame += dt; if (!held.fire && this.flame > (this.st === 'glide' ? 0.2 : 0.42) || this.flame > 1.05) { this.flame = 0; this.fcd = this.st === 'glide' ? 0.12 : 0.28; } }
    if (this.st !== 'glide' && press('rolle') && !this.frozen && this.on && this.rollT <= 0 && this.st === 'ground') this.rolle(mag > 0.1 ? want : this.yaw, G); if (this.rollT > -0.35) this.rollT -= dt;
    if (this.on) this.kraft = min(this.kraftMax, this.kraft + dt * 2.5); else if (this.wind > 0) this.kraft = min(this.kraftMax, this.kraft + dt * 1.5);
    const chargeHeld = held.charge && !this.frozen && this.bonk <= 0;
    // ---------- Zustände
    if (this.st === 'ground' && this.rollT > 0) { this.speed = 13.5 * (0.45 + 0.55 * this.rollT / 0.42); this.vel.x = sin(this.yaw) * this.speed; this.vel.z = cos(this.yaw) * this.speed; }
    else if (this.st === 'ground') {
      if (chargeHeld && this.flame <= 0) { if (!this.charging) { this.charging = 0.001; G.sfx('ansturm'); } this.charging += dt; const sl = (W.terrain(this.pos.x + sin(this.yaw) * 1.2, this.pos.z + cos(this.yaw) * 1.2) - W.terrain(this.pos.x, this.pos.z)) / 1.2, sp = (this.superT > 0 ? P.superV : P.charge) * (1 + clamp(-sl * 0.45, -0.12, 0.22)); if (mag > 0.1) this.yaw += clamp(wrap(want - this.yaw), -P.cTurn * dt, P.cTurn * dt); this.speed = damp(this.speed, sp * (this.tempo || 1), 6, dt); }
      else { if (this.charging) { this.charging = 0; this.superT = min(this.superT, 0); } const tgt = P.run * (this.tempo || 1) * mag * (this.flame > 0 ? 0.55 : 1); if (mag > 0.08) { const d = wrap(want - this.yaw); this.yaw += clamp(d, -P.turn * dt, P.turn * dt); if (abs(d) > 2.4 && this.speed > 4) this.speed *= 0.6; } this.speed = this.speed < tgt ? min(tgt, this.speed + P.acc * dt) : max(tgt, this.speed - P.dec * dt); }
      this.vel.x = sin(this.yaw) * this.speed; this.vel.z = cos(this.yaw) * this.speed;
      if (this.buf > 0 && this.coy > -0.001 + 0) { this.jump(G); }
    } else if (this.st === 'air') {
      this.air += dt; const sp = hypot(this.vel.x, this.vel.z), cap = max(P.air, sp > P.air ? sp - dt * 3 : P.air);
      if (mag > 0.08) { const d = wrap(want - this.yaw); this.yaw += clamp(d, -8 * dt, 8 * dt); const tx = mx / mag * P.air * mag, tz = mz / mag * P.air * mag; if (sp <= P.air + 0.1) { this.vel.x = damp(this.vel.x, tx, 5, dt); this.vel.z = damp(this.vel.z, tz, 5, dt); } else { const a = atan2(this.vel.x, this.vel.z) + clamp(wrap(want - atan2(this.vel.x, this.vel.z)), -2.2 * dt, 2.2 * dt); this.vel.x = sin(a) * cap; this.vel.z = cos(a) * cap; } } else if (sp <= P.air + 0.1) { this.vel.x = damp(this.vel.x, 0, 1.2, dt); this.vel.z = damp(this.vel.z, 0, 1.2, dt); }
      const g = held.jump && this.hold > 0 && this.vel.y > 0 ? P.grav * P.holdG : P.grav; this.hold -= dt; this.vel.y -= g * dt;
      if (this.buf > 0 && this.coy > 0) this.jump(G); else if (this.buf > 0 && !this.glided && this.air > 0.06) { this.buf = 0; this.st = 'glide'; this.glided = true; this.vel.y = max(this.vel.y * 0.35, -1.2); this.gs = max(P.glide, min(14, sp)); G.sfx('gleiten'); }
      if (press('charge') && this.air > 0.08) this.startBash(G);
    } else if (this.st === 'glide') {
      this.air += dt; if (mag > 0.08) this.yaw += clamp(wrap(want - this.yaw), -P.gTurn * dt, P.gTurn * dt); // Sturzflug (Ansturm halten) holt Schwung, Loslassen zieht hoch: Tempo wird zu Höhe
      this.sturz = chargeHeld && this.air > 0.2; if (this.sturz) { this.gs = damp(this.gs, 25, 1.1, dt); this.vel.y = damp(this.vel.y, -14, 2.4, dt); } else { this.gs = max(P.glide * 0.9, damp(this.gs, P.glide, 0.38, dt) - max(0, this.vel.y) * 0.5 * dt); this.vel.y = damp(this.vel.y, -P.sink + max(0, this.gs - P.glide) * 0.55, 2, dt); } this.vel.x = sin(this.yaw) * this.gs; this.vel.z = cos(this.yaw) * this.gs; if (this.wind > 0) this.vel.y = damp(this.vel.y, this.wind, 3, dt);
      if (this.buf > 0 && G.auf?.flug()) { this.buf = 0; this.vel.y = min(9, max(this.vel.y, 0) + 7.5); this.gs = min(12.5, this.gs + 1); this.air = 0; G.sfx('gleiten'); this.fx.ring(this.pos.x, this.pos.y + 0.3, this.pos.z, 1.5, '#fff4c8', { d: 0.3 }); } // Flügelkraft beim Ringflug
      if (this.frei) { this.buf = 0; this.sturz = false; this.vel.y = damp(this.vel.y, held.jump ? 9 : held.charge ? -9 : 0, 4, dt); this.gs = damp(this.gs, 14, 2, dt); this.flap = held.jump ? (this.flap > 0 ? this.flap : 0.34) : this.flap; }
      G.flieg?.steuer(this, dt, held, press);
      if (this.buf > 0 && this.kraft >= 1) { this.buf = 0; this.kraft--; this.vel.y = min(8.5, max(this.vel.y, 0) + 6.6); this.gs = min(17, this.gs + 2.4); this.flap = 0.34; G.sfx('gleiten'); this.fx.ring(this.pos.x, this.pos.y + 0.3, this.pos.z, 1.7, this.F.col, { d: 0.3 }); }
      if (this.buf > 0) { this.buf = 0; this.st = 'air'; this.vel.y = P.hover; this.hover = 0.42; G.sfx('schweben'); this.fx.ring(this.pos.x, this.pos.y + 0.3, this.pos.z, 1.8, '#e8f6ff', { d: 0.35, a: 0.5 }); }
    } else if (this.st === 'bash') { this.bashT += dt; this.vel.x = damp(this.vel.x, 0, 10, dt); this.vel.z = damp(this.vel.z, 0, 10, dt); this.vel.y = this.bashT < 0.16 ? 2 : -P.bash; }
    else if (this.st === 'hurt') { this.hurtT -= dt; this.vel.y -= P.grav * dt; if (this.hurtT <= 0) this.st = this.on ? 'ground' : 'air'; }
    if (this.hover > 0) this.hover -= dt;
    if (this.st === 'ground' && !this.charging && this.speed < 0.3 && this.flame <= 0) this.idleT += dt; else this.idleT = 0;
    this.wind = 0;
    // ---------- Bewegen mit Kollision (Achsen getrennt → gleiten an Wänden)
    const y0 = this.pos.y, nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt; let hit = false;
    const steil = this.pos.y < W.terrain(this.pos.x, this.pos.z) + 0.35 && !(this.vel.y > 0.1); if (!(steil && W.steil(this.pos.x, this.pos.z, nx - this.pos.x, 0, this.pos.y)) && !W.blocked(nx, this.pos.z, this.pos.y, P.rad, this.on ? P.step : 0.15)) this.pos.x = nx; else { hit = true; this.vel.x *= this.st === 'ground' ? 0 : 0.2; }
    if (!(steil && W.steil(this.pos.x, this.pos.z, 0, nz - this.pos.z, this.pos.y)) && !W.blocked(this.pos.x, nz, this.pos.y, P.rad, this.on ? P.step : 0.15)) this.pos.z = nz; else { hit = true; this.vel.z *= this.st === 'ground' ? 0 : 0.2; }
    if (hit) W.raus(this.pos, P.rad + 0.02, this.on ? P.step : 0.15, dt);
    if (hit && this.charging && this.speed > 9) { this.charging = 0; this.speed = 0; this.bonk = 0.45; this.vel.set(-sin(this.yaw) * 4, 3.2, -cos(this.yaw) * 4); this.st = 'air'; this.on = false; G.sfx('bonk'); G.shake(0.35); this.fx.spark(this.pos.x + sin(this.yaw) * 0.7, this.pos.y + 0.6, this.pos.z + cos(this.yaw) * 0.7, '#fff2c0', 10, 5); G.bonk?.(this.pos, this.yaw); }
    if (hit && this.st === 'glide') { if (this.fliegt) { this.gs = max(7, this.gs * 0.7); this.vel.y = max(this.vel.y, 4); } else this.st = 'air'; }
    if (this.st === 'ground') this.speed = hypot(this.vel.x, this.vel.z);
    this.pos.y += this.vel.y * dt;
    const gy = W.ground(this.pos.x, this.pos.z, max(y0, this.pos.y)), wasOn = this.on;
    if (this.on && this.st === 'ground') { if (gy > this.pos.y - 0.7 && this.vel.y <= 0.01) { this.pos.y = gy; this.vel.y = 0; } else { this.on = false; this.st = 'air'; this.coy = P.coyote; this.air = 0; this.glided = false; } }
    if (!this.on && this.pos.y <= gy && this.vel.y <= 0) { this.pos.y = gy; const fall = -this.vel.y; this.vel.y = 0; this.on = true; const stz = this.st === 'glide' && this.sturz && fall > 8; if (stz) { G.bash(this.pos); if (G.tasche?.w('sturz')) for (const a of [0, 1.6, 3.1, 4.7]) G.bash(this.pos.clone().add({ x: sin(a) * 2.6, y: 0, z: cos(a) * 2.6 })); G.shake(0.4); this.fx.ring(this.pos.x, this.pos.y, this.pos.z, 2.6, '#ffe6b0', { d: 0.35 }); } this.sturz = false; const wasBash = this.st === 'bash', wasGlide = this.st === 'glide'; this.st = 'ground'; this.glided = false; this.air = 0; this.land = clamp(fall / 14); if (fall > 4) G.sfx('landen', min(1, fall / 14)); if (wasBash) { G.shake(0.5); G.bash(this.pos); this.fx.ring(this.pos.x, this.pos.y, this.pos.z, 3.2, '#ffe6b0', { d: 0.4 }); this.fx.dust(this.pos.x, this.pos.y, this.pos.z, 12, 1.4); this.speed = 0; } else if (fall > 6) this.fx.dust(this.pos.x, this.pos.y, this.pos.z, 6, 0.8); if (wasGlide) this.speed = min(P.run, this.speed); this.speed = hypot(this.vel.x, this.vel.z); const pad = W.padAt?.(this.pos.x, this.pos.z, this.pos.y); if (pad) { this.launch(pad, G); } }
    if (this.on) { this.coy = P.coyote; const n = W.normal(this.pos.x, this.pos.z, V2); if (n.y < 0.56 && this.pos.y < W.terrain(this.pos.x, this.pos.z) + 0.1) { const k = 7 * dt / (hypot(n.x, n.z) || 1), sx = this.pos.x + n.x * k, sz = this.pos.z + n.z * k; if (!W.blocked(sx, sz, this.pos.y, P.rad, 0.3)) { this.pos.x = sx; this.pos.z = sz; this.pos.y = W.ground(sx, sz, this.pos.y); } } // rutscht an Steilhängen ab
      if (n.y > 0.88 && W.terrain(this.pos.x, this.pos.z) > W.waterY + 0.2 && !this.charging) this.safe.copy(this.pos); }
    // ---------- Darstellung
    this.g.position.copy(this.pos); this.g.rotation.y = this.yaw; this.flap = (this.flap || 0) - dt; if (this.rollT <= 0 && this.inv <= 0) this.rollInv = 0; this.pose(dt, wasOn); G.flieg?.pose(this, dt); if (this.rollT > 0) { const u = 1 - this.rollT / 0.42, r = this.b.root, h = this.fig === 'nadim' ? 0.7 : 0.42, a = u * PI * 2; r.rotation.x = a; r.position.y += h * (1 - cos(a)); r.position.z -= h * sin(a); this.g.visible = true; } else if (this.rollInv) this.g.visible = true; this.effects(dt, G);
    // Maul (Feuer) und Hornspitze (Ansturm) in Weltkoordinaten
    this.mouth.set(...this.F.mund).applyMatrix4(this.g.matrixWorld); this.headF.set(sin(this.yaw), 0, cos(this.yaw));
  }
  // Flugstufe: fliegt immer vorwärts, Stick lenkt (links/rechts) und steigt/sinkt, Ansturm = Schub, Feuer wie am Boden
  fly(dt, inp, held, press, W, G) {
    this.fcd -= dt; if ((press('fire') || (held.fire && this.flame > 0)) && this.fcd <= 0) { if (this.flame <= 0) { this.flame = 0.001; G.sfx(this.fig === 'nadim' ? 'stern' : 'feuer'); } } if (this.flame > 0) { this.flame += dt; if (!held.fire && this.flame > 0.42 || this.flame > 1.05) { this.flame = 0; this.fcd = 0.25; } }
    const boost = held.charge || held.jump; if (boost && !this.boosting) G.sfx('ansturm'); this.boosting = boost; this.fs = damp(this.fs ?? 15, boost ? 26 : 15 - max(0, abs(inp.x) - 0.6) * 10, 2.5, dt);
    const R = W.S / 2 - 14, out = hypot(this.pos.x, this.pos.z) > R; let turn = -inp.x * 1.9; if (out) turn = clamp(wrap(atan2(-this.pos.x, -this.pos.z) - this.yaw) * 2, -2, 2);
    this.yaw += turn * dt; this.bank = damp(this.bank ?? 0, -turn * 0.3, 5, dt); const up = -inp.y * (G.cfg?.inv ? -1 : 1); this.fp = damp(this.fp ?? 0, clamp(up * 0.75, -0.7, 0.7), 3, dt);
    const g = max(W.terrain(this.pos.x, this.pos.z), W.waterY, G.L.sea ? G.L.seaY ?? -14 : -99); if (this.pos.y < g + 2.5) this.fp = max(this.fp, 0.5); if (this.pos.y > (G.L.manta ? G.L.tauch.y - 6 : 70)) this.fp = min(this.fp, 0);
    this.vel.set(sin(this.yaw) * cos(this.fp) * this.fs, sin(this.fp) * this.fs, cos(this.yaw) * cos(this.fp) * this.fs); this.pos.addScaledVector(this.vel, dt); if (this.pos.y < g + 1.2) this.pos.y = g + 1.2; for (const c of W.nah(this.pos.x, this.pos.z)) if (this.pos.y < c.top && this.pos.y > c.top - (c.th || 3) - 1 && W.inside(c, this.pos.x, this.pos.z, 0.5)) this.pos.y = c.top + 0.2;
    this.speed = this.fs; this.st = 'fly'; this.on = false; this.g.position.copy(this.pos); this.g.rotation.set(0, this.yaw, 0);
    const R2 = this.rig, b = this.b, t = this.t; R2.t += dt; for (const k of R2.list) { k.position.copy(k.userData.r); k.rotation.set(0, 0, 0); k.scale.set(1, 1, 1); } const r = (n, x = 0, y = 0, z = 0) => { const q = b[n]; if (q) { q.rotation.x += x; q.rotation.y += y; q.rotation.z += z; } };
    if (this.fig === 'nadim') { R2.segel.visible = true; haltGleiter(r, t, 1); if (this.flame > 0) r('ar1', 1.2); }
    else { for (const n of ['fl', 'fr']) { r(n + '1', -1.2); r(n + '2', 1.1); } for (const n of ['bl', 'br']) { r(n + '1', 1.2); r(n + '2', -0.3); } r('neck', 0.1); r('tail1', 0.05, sin(t * 2) * 0.1); r('tail2', 0.05, sin(t * 2 - 1) * 0.12);
    const fl = sin(t * (boost ? 9 : 6)) * (boost ? 0.35 : 0.55); this.wings(0.1 + fl, -0.05, 0.1); if (this.flame > 0) { r('jaw', 0.5); r('head', -0.15); }
    }
    if (this.mt) this.mantaRitt(dt, r); if (this.tep) this.teppichWelle(); b.root.rotation.set(-this.fp * 0.8 + (this.fig === 'nadim' ? 0.9 : 0), 0, this.bank * 1.6); this.mouth.set(...this.F.mund).applyMatrix4(this.g.matrixWorld); this.headF.set(sin(this.yaw) * cos(this.fp), sin(this.fp), cos(this.yaw) * cos(this.fp)); this.effects(dt, G);
    if (boost && Math.random() < 0.6) this.fx.p(0, this.pos.x, this.pos.y + 0.4, this.pos.z, -this.vel.x * 0.2, -this.vel.y * 0.2, -this.vel.z * 0.2, 0.4, 0.3, '#bfe8ff', 0.6, 0, 0.5);
  }
  jump(G) { const ch = this.charging; this.buf = 0; this.coy = 0; this.st = 'air'; this.on = false; this.air = 0; this.glided = false; this.vel.y = P.jump * (ch ? 0.92 : 1); this.hold = P.holdT; if (!ch) { const sp = hypot(this.vel.x, this.vel.z); if (sp > P.air) { this.vel.x *= P.air / sp; this.vel.z *= P.air / sp; } } this.charging = 0; G.sfx('sprung'); this.fx.dust(this.pos.x, this.pos.y, this.pos.z, 3, 0.5); }
  rolle(yaw, G) { this.rollT = 0.42; this.yaw = yaw; this.charging = 0; this.flame = 0; this.inv = max(this.inv, 0.5); this.rollInv = 1; G.sfx('schweben'); this.fx.dust(this.pos.x, this.pos.y, this.pos.z, 5, 0.9); G.ausweichen?.(this.pos); }
  launch(v, G) { this.st = 'air'; this.on = false; this.air = 0; this.glided = false; this.vel.y = v; this.hold = 0; this.coy = 0; G.sfx('sprungpilz'); }
  startBash(G) { this.st = 'bash'; this.bashT = 0; this.vel.set(0, 2, 0); this.charging = 0; G.sfx('kopfstoss'); }
  hurt(from, G) { if (this.inv > 0) return false; this.inv = 1.6; this.st = 'hurt'; this.hurtT = 0.4; const a = atan2(this.pos.x - from.x, this.pos.z - from.z); this.vel.set(sin(a) * 6, 5, cos(a) * 6); this.on = false; this.charging = 0; this.flame = 0; this.rig.flash(1); G.sfx('autsch'); G.shake(0.4); return true; }
  /* ---------- Bewegung des Modells (Knochen direkt) */
  // Fliegender Teppich (Flug im Menschenreich)
  teppich(an) { if (this.tep) { this.tep.removeFromParent(); this.tep = null; } if (!an) return; const g = new T.PlaneGeometry(2.3, 3.5, 12, 18).rotateX(-PI / 2), P = g.attributes.position, C = [], c = new T.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i) / 1.15, z = P.getZ(i) / 1.75, r = max(abs(x), abs(z)), q = abs(x) + abs(z); c.set(r > 0.88 ? '#ffc83a' : r > 0.72 ? '#1f8aa8' : q < 0.4 ? '#ffc83a' : q < 0.62 ? '#2a9ab8' : '#c8303e'); C.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = this.tep = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.9 })); m.castShadow = true; m.y0 = Float32Array.from(P.array); this.g.add(m); }
  // Rochen Ria trägt Aeru oder Nadim
  manta(an) { if (this.mt) { this.mt.dispose(); this.mt = null; } if (!an) return; const c = this.mt = new Creature(an === 'flieger' ? 'flieger' : 'manta', { scale: 0.95 }); this.g.add(c.g); }
  mantaRitt(dt, r) { const c = this.mt, n = this.fig === 'nadim'; c.want = this.boosting ? 1.6 : 0.8; c.g.position.set(0, n ? -0.62 : -0.72, -0.1); c.g.rotation.set(-(this.fp || 0) * 0.8, 0, (this.bank || 0) * 1.6); c.update(dt); if (!n) { const t = this.t; for (const s of ['l', 'r']) { const q = s === 'l' ? 1 : -1; r('f' + s + '1', 0.75, 0, q * 0.3); r('f' + s + '2', -0.9); r('b' + s + '1', -0.9, 0, q * 0.35); r('b' + s + '2', 0.9); } this.wings(-0.25 + sin(t * 3) * 0.05, -0.7, 0.3); } else this.rig.segel.visible = false; }
  teppichWelle() { const m = this.tep, P = m.geometry.attributes.position, t = this.t; for (let i = 0; i < P.count; i++) { const z = m.y0[i * 3 + 2], x = m.y0[i * 3]; P.setY(i, sin(z * 2.4 + t * 7) * 0.09 + sin(x * 2 + t * 4) * 0.04 + (abs(z) > 1.5 ? 0.1 : 0)); } P.needsUpdate = true; m.geometry.computeVertexNormals(); m.position.y = this.fig === 'nadim' ? 0.35 : -0.12; m.rotation.set(-(this.fp || 0) * 0.8, 0, (this.bank || 0) * 1.3); if (m.parent !== this.g) this.g.add(m); }
  pose(dt, wasOn) {
    const R = this.rig, b = this.b, t = this.t, sp = this.speed, st = this.st; R.t += dt; for (const k of R.list) { k.position.copy(k.userData.r); k.rotation.set(0, 0, 0); k.scale.set(1, 1, 1); }
    const r = (n, x = 0, y = 0, z = 0) => { const q = b[n]; if (q) { q.rotation.x += x; q.rotation.y += y; q.rotation.z += z; } };
    if (st === 'swim') { AERU.tauch.pose(this, dt, r); const o = min(1, this.flame * 8); if (o > 0) { r('jaw', 0.55 * o); r('head', -0.2 * o); if (this.fig === 'nadim') r('ar1', -1.2 * o); } const fl = R.mat.userData.u.uFlash; if (fl.value > 0) fl.value = max(0, fl.value - dt * 4); this.g.visible = this.inv <= 0 || (this.t * 14 % 2) > 0.6; return; }
    if (this.fig === 'nadim') return this.poseN(dt, r); if (st === 'klettern') { const k = this.ph, A = 0.5; for (const [n, o] of [['fl', 0], ['br', 0.3], ['fr', PI], ['bl', PI + 0.3]]) { r(n + '1', (n[0] === 'f' ? -0.9 : 0.5) + sin(k + o) * A); r(n + '2', 0.5); } r('neck', -0.5); r('head', -0.3); r('tail1', 0.2, sin(t * 2) * 0.2); r('tail2', 0.1, sin(t * 2 - 0.7) * 0.25); this.wings(-0.7, 0.8, 0); b.root.position.set(0, 0.55 + abs(sin(k)) * 0.05, 0.12); b.root.rotation.set(-1.35, 0, sin(k) * 0.07); this.g.visible = this.inv <= 0 || (t * 14 % 2) > 0.6; return; }
    const run = st === 'ground' ? clamp(sp / P.run, 0, 1.6) : 0, ch = this.charging && st === 'ground' ? 1 : 0; this.ph += dt * (st === 'ground' ? 5 + sp * 1.55 : 0);
    const ph = this.ph, br = sin(t * 2.4); let py = 0, pitch = 0, roll = 0;
    // Lehnen in Kurven
    this.lean = damp(this.lean, st === 'glide' ? clamp(wrap(this.yaw - (this.ly ?? this.yaw)) / dt * -0.14, -0.6, 0.6) : clamp(wrap(this.yaw - (this.ly ?? this.yaw)) / dt * -0.035 * min(1, sp / 6), -0.3, 0.3), 8, dt); this.ly = this.yaw; roll += this.lean;
    if (st === 'ground') {
      const A = 0.75 * min(1, run) * (ch ? 1.15 : 1), gal = ch ? 1 : 0;
      for (const [n, o] of [['fl', 0], ['br', gal ? 0.5 : 0.08], ['fr', gal ? 0.25 : PI], ['bl', gal ? 0.75 : PI + 0.08]]) { r(n + '1', sin(ph + o * (gal ? 2 * PI : 1)) * A); r(n + '2', max(0, cos(ph + o * (gal ? 2 * PI : 1))) * A * 1.3 * (n[0] === 'f' ? -1 : 1) * -1); }
      py += abs(sin(ph)) * 0.05 * min(1, run) + br * 0.004 * (1 - min(1, run)); pitch += ch * 0.22 + sin(ph * 2) * 0.03 * min(1, run);
      r('neck', -0.12 * min(1, run) + ch * 0.55 + br * 0.03, 0, 0); r('head', 0.08 * min(1, run) + ch * 0.25 - br * 0.02 + (this.idleT > 3 ? sin(t * 0.7) * 0.1 : 0), this.idleT > 2 ? sin(t * 0.5) * 0.35 : 0);
      r('tail1', 0.1 * min(1, run) - ch * 0.15, sin(t * 2.4 + ph * 0.5) * (0.25 - 0.1 * min(1, run))); r('tail2', 0.06, sin(t * 2.4 - 0.7 + ph * 0.5) * 0.3); r('tail3', -0.05, sin(t * 2.4 - 1.4) * 0.32);
      this.wings(-0.75 + br * 0.03 - ch * 0.2, 0.75, 0); if (this.land > 0.05) { py -= this.land * 0.1; this.land = damp(this.land, 0, 9, dt); }
    } else if (st === 'air' || st === 'hurt') {
      const up = clamp(this.vel.y / 6, -1, 1), hv = this.hover > 0; for (const n of ['fl', 'fr']) { r(n + '1', -0.7 - up * 0.2); r(n + '2', 0.9); } for (const n of ['bl', 'br']) { r(n + '1', 0.6 + up * 0.3); r(n + '2', -0.4); }
      pitch += -up * 0.18; r('neck', -0.1); r('tail1', 0.15 + up * 0.15); r('tail2', 0.1); this.wings(hv ? sin(t * 30) * 0.8 : -0.2 + up * 0.4 + sin(t * 12) * 0.12 * (1 - up), hv ? 0.1 : 0.35, 0);
    } else if (st === 'glide') {
      for (const n of ['fl', 'fr']) { r(n + '1', -1.1); r(n + '2', 1.1); } for (const n of ['bl', 'br']) { r(n + '1', 1.15); r(n + '2', -0.3); }
      const sz = this.sz = damp(this.sz || 0, this.sturz ? 1 : 0, 7, dt), fp = this.flap > 0 ? sin(this.flap / 0.34 * PI) : 0; pitch += 0.12 + sz * 0.75 - clamp(this.vel.y * 0.05, 0, 0.45) * (1 - sz); r('neck', 0.15 - sz * 0.3); r('head', -0.1 - sz * 0.2); r('tail1', 0.05, sin(t * 2) * 0.08); r('tail2', 0.02); this.wings(0.18 + sin(t * 3.2) * 0.07 + fp * 1.1 - sz * 0.35, -0.05 + sz * 0.85, 0.12);
    } else if (st === 'bash') { const u = clamp(this.bashT / 0.18); pitch += u * PI * 2 * 0.9 + (u >= 1 ? 0.6 : 0); for (const n of ['fl', 'fr', 'bl', 'br']) { r(n + '1', 0.8 * (n[0] === 'f' ? -1 : 1)); r(n + '2', 1); } r('neck', 0.7); this.wings(-0.6, 0.9, 0); }
    // Feuer: Maul auf, Kopf vor
    if (this.flame > 0) { const o = min(1, this.flame * 8); r('jaw', 0.55 * o); r('neck', -0.15 * o); r('head', -0.22 * o + sin(t * 40) * 0.02); }
    if (this.idleT > 6 && st === 'ground') { const y = (this.idleT % 9) / 9; if (y > 0.6 && y < 0.8) { const w = sin((y - 0.6) / 0.2 * PI); r('jaw', 0.45 * w); r('head', -0.3 * w); r('neck', -0.15 * w); } }
    const Rr = b.root; Rr.position.set(0, py, 0); Rr.rotation.set(pitch, 0, roll);
    const fl = R.mat.userData.u.uFlash; if (fl.value > 0) fl.value = max(0, fl.value - dt * 4); this.g.visible = this.inv <= 0 || (this.t * 14 % 2) > 0.6 || this.st === 'hurt';
  }
  // Nadim: läuft auf zwei Beinen, gleitet am gemalten Gleiter, Ansturm = Sternensprint, Feuer = Sterne aus dem Stift
  poseN(dt, r) {
    const R = this.rig, b = this.b, t = this.t, sp = this.speed, st = this.st, br = sin(t * 2.2); let py = 0, pitch = 0, roll = 0; const ch = this.charging && st === 'ground' ? 1 : 0, run = st === 'ground' ? clamp(sp / P.run, 0, 1.5) : 0, m = min(1, run); this.ph += dt * (st === 'ground' ? 3 + sp * 1.25 : 0); const ph = this.ph;
    this.lean = damp(this.lean, clamp(wrap(this.yaw - (this.ly ?? this.yaw)) / dt * (st === 'glide' ? -0.12 : -0.03 * min(1, sp / 6)), -0.5, 0.5), 8, dt); this.ly = this.yaw; roll += this.lean; R.segel.visible = false;
    if (st === 'klettern') { const k = this.ph; r('al1', -2.5 + sin(k) * 0.5); r('ar1', -2.5 - sin(k) * 0.5); r('al2', -0.3); r('ar2', -0.3); r('ll1', -0.7 - sin(k) * 0.5); r('lr1', -0.7 + sin(k) * 0.5); r('ll2', 1.1); r('lr2', 1.1); r('head', -0.35); b.root.position.set(0, 0, 0.08); b.root.rotation.set(-0.06, 0, sin(k) * 0.05); this.g.visible = this.inv <= 0 || (t * 14 % 2) > 0.6; return; }
    if (st === 'ground') {
      const A = 0.85 * m; r('ll1', sin(ph) * A); r('ll2', max(0, cos(ph)) * A * 1.3); r('lr1', -sin(ph) * A); r('lr2', max(0, -cos(ph)) * A * 1.3); py += abs(cos(ph)) * 0.06 * m;
      if (ch) { pitch += 0.42; for (const [n, s] of [['l', 1], ['r', -1]]) { r('a' + n + '1', 1.25, 0, s * 0.35); r('a' + n + '2', 0.5); } r('head', -0.35); } else { r('al1', -sin(ph) * A * 0.8 + br * 0.03, 0, 0.05); r('ar1', sin(ph) * A * 0.8 - br * 0.03, 0, -0.05); pitch += 0.1 * m; r('body', br * 0.015, sin(ph) * 0.1 * m, 0); r('head', -0.06 * m - br * 0.02, this.idleT > 2 ? sin(t * 0.6) * 0.4 : 0); }
      if (this.idleT > 4) { const w = min(1, (this.idleT - 4) * 2); r('ar1', -0.4 * w + sin(t * 5) * 0.06, 0.35 * w); r('ar2', -0.5 * w + sin(t * 8) * 0.1); r('head', 0.22 * w); } if (this.land > 0.05) { py -= this.land * 0.14; r('ll2', this.land); r('lr2', this.land); this.land = damp(this.land, 0, 9, dt); }
    } else if (st === 'glide' || this.hover > 0) { R.segel.visible = true; haltGleiter(r, t, 0.3); const sz = this.sz = damp(this.sz || 0, this.sturz ? 1 : 0, 7, dt); pitch += st === 'glide' ? 0.32 + sz * 0.8 - clamp(this.vel.y * 0.05, 0, 0.4) * (1 - sz) : -0.1; const k = this.flap > 0 ? 1 + sin(this.flap / 0.34 * PI) * 1.3 : this.hover > 0 ? 0.75 + sin(t * 26) * 0.2 : 1 + sin(t * 3) * 0.03; R.segel.scale.set(1, k, 1); }
    else if (st === 'air' || st === 'hurt') { const up = clamp(this.vel.y / 6, -1, 1); r('ll1', -0.7 - up * 0.3); r('ll2', 1); r('lr1', 0.35 + up * 0.2); r('lr2', 0.6); r('al1', -1 - up * 0.6, 0, 0.5); r('ar1', -1 - up * 0.6, 0, -0.5); pitch -= up * 0.12; }
    else if (st === 'bash') { const u = clamp(this.bashT / 0.18); pitch += u * PI * 2; for (const n of ['l', 'r']) { r('l' + n + '1', -1.5); r('l' + n + '2', 1.8); r('a' + n + '1', -1.3); } r('body', 0.5); }
    if (this.flame > 0) { const o = min(1, this.flame * 9), w = sin(this.flame * 16); r('ar1', -1.35 * o, 0, w * 0.35 * o); r('ar2', 0.7 * o); r('body', 0, 0.2 * w * o); }
    b.root.position.set(0, py, 0); b.root.rotation.set(pitch, 0, roll); const fl = R.mat.userData.u.uFlash; if (fl.value > 0) fl.value = max(0, fl.value - dt * 4); this.g.visible = this.inv <= 0 || (t * 14 % 2) > 0.6 || st === 'hurt';
  }
  wings(lift, back, flap) { for (const [n, s] of [['wl', 1], ['wr', -1]]) { const q = this.b[n]; if (!q) continue; q.rotation.z += s * lift; q.rotation.y += s * back; q.rotation.x += flap; } }
  effects(dt, G) {
    const f = this.fx, p = this.pos;
    if (this.flame > 0 && this.fig === 'nadim') { const m = this.mouth, F = this.F.farben; for (let i = 0; i < 3; i++) { const a = this.yaw + (Math.random() - 0.5) * 0.55, e = (Math.random() - 0.4) * 0.35, s = 12 + Math.random() * 6; f.p(0, m.x, m.y, m.z, sin(a) * s * cos(e) + this.vel.x, sin(e) * s + 0.5, cos(a) * s * cos(e) + this.vel.z, 0.3 + Math.random() * 0.14, 0.2 + Math.random() * 0.26, F[Math.random() * 3 | 0], 1, 1, 0.6); } f.flash(m.x, m.y - 1, m.z, this.F.licht, 18); }
    else if (this.flame > 0) { const m = this.mouth; for (let i = 0; i < 4; i++) { const a = this.yaw + (Math.random() - 0.5) * 0.5, e = (Math.random() - 0.4) * 0.35, s = 9 + Math.random() * 5; f.p(0, m.x, m.y, m.z, sin(a) * s * cos(e) + this.vel.x, sin(e) * s + 0.6, cos(a) * s * cos(e) + this.vel.z, 0.26 + Math.random() * 0.12, 0.35 + Math.random() * 0.3, Math.random() < 0.5 ? '#ff7a1a' : Math.random() < 0.5 ? '#ffd060' : '#ff4a10', 0.9, -1.5, 2.4); } if (Math.random() < 0.3) f.p(1, m.x + sin(this.yaw) * 2.5, m.y + 0.3, m.z + cos(this.yaw) * 2.5, 0, 1.2, 0, 0.8, 0.6, '#6a6a6a', 0.18, -0.5, 1.5); f.flash(m.x, m.y - 1, m.z, '#ff8a30', 18); }
    if (this.charging && this.on && Math.random() < 0.7) f.dust(p.x - sin(this.yaw) * 0.4, p.y, p.z - cos(this.yaw) * 0.4, 1, 0.6);
    if (this.superT > 0 && this.charging) for (let i = 0; i < 3; i++) f.p(0, p.x + (Math.random() - 0.5) * 0.5, p.y + 0.3 + Math.random() * 0.5, p.z + (Math.random() - 0.5) * 0.5, -sin(this.yaw) * 4, 1, -cos(this.yaw) * 4, 0.35, 0.4, Math.random() < 0.5 ? '#ffb040' : '#ff5a20', 0.9, 0, 0.8);
    if (this.st === 'glide' && Math.random() < 0.5) for (const s of [-1, 1]) { V.set(s * 0.55, 0.55, -0.15).applyMatrix4(this.g.matrixWorld); f.p(0, V.x, V.y, V.z, 0, 0, 0, 0.45, 0.07, '#ffffff', 0.55, 0, 0); }
  }
}
