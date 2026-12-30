import { edge, top, clamp, angDiff } from './solids.js';
import { hero } from '../data/heroes.js';
export const R = .34, H = 1.15;
const JV = 10.7, G = 30, GF = 40;
export class Player {
  constructor(i, id) { this.i = i; this.setHero(id); this.x = this.y = this.z = 0; this.reset(); }
  setHero(id) { this.hero = hero(id); if (this.hero.shield && !this.shieldUsed) this.shield = 1; else this.shield = 0; }
  reset() { this.vx = this.vy = this.vz = 0; this.on = null; this.face = 0; this.hearts = 3; this.inv = 0; this.buf = 0; this.coy = 0; this.airJ = 1; this.dash = 0; this.dashN = 1; this.dashCd = 0; this.pound = 0; this.pcd = 0; this.fly = null; this.out = 0; this.glide = false; this.safe = [0, 0, 0]; this.jh = false; this.lj = this.la = this.ld = false; this.land = 0; this.shieldUsed = false; this.setHero(this.hero.id); this.bounceT = 0; this.air = 0; this.idle = 0; }
  place(x, y, z, f = 0) { this.x = x; this.y = y + .02; this.z = z; this.vx = this.vy = this.vz = 0; this.on = null; this.face = f; this.fly = null; this.pound = 0; this.dash = 0; this.safe = [x, y, z]; }
  launch(v, w) { this.vy = v; this.on = null; this.coy = 0; this.pound = 0; this.airJ = 1; this.dashN = this.hero.dash || 1; this.jh = false; this.bounceT = .15; }
  step(dt, inp, w) {
    const h = this.hero; const ev = w.ev;
    this.inv = Math.max(0, this.inv - dt); this.pcd = Math.max(0, this.pcd - dt); this.dashCd = Math.max(0, this.dashCd - dt); this.land = Math.max(0, this.land - dt); this.bounceT = Math.max(0, this.bounceT - dt);
    if (this.fly) return this.flight(dt, w);
    const jp = inp.jump && !this.lj, ap = inp.act && !this.la, dp = inp.dash && !this.ld; this.lj = inp.jump; this.la = inp.act; this.ld = inp.dash;
    this.buf = jp ? .14 : Math.max(0, this.buf - dt); this.coy = this.on ? .1 : Math.max(0, this.coy - dt); this.air = this.on ? 0 : this.air + dt;
    const mv = Math.hypot(inp.x, inp.z); this.idle = mv > .1 || !this.on ? 0 : this.idle + dt;
    if (ap && this.pound <= 0) { if (this.on || this.coy > 0) w.action(this); else if (this.air > .08) { this.pound = 1; this.poundT = .2; this.vx *= .2; this.vz *= .2; this.vy = 3; this.dash = 0; ev.push({ e: 'poundStart', p: this }); } }
    if (dp && this.dashCd <= 0 && this.dashN > 0 && !this.pound) { this.dash = .2; this.dashCd = .45; this.dashN--; const a = mv > .2 ? Math.atan2(inp.x, inp.z) : this.face; this.face = a; this.da = a; if (this.vy < 0) this.vy = 0; ev.push({ e: 'dash', p: this }); }
    if (this.pound) {
      if (this.poundT > 0) { this.poundT -= dt; this.vy = Math.max(this.vy - 20 * dt, 0); this.vx = this.vz = 0; } else this.vy = -24;
    } else if (this.dash > 0) { this.dash -= dt; const s = 14.5; this.vx = Math.sin(this.da) * s; this.vz = Math.cos(this.da) * s; this.vy = Math.max(this.vy, 0); if (this.dash <= 0) { this.vx *= .5; this.vz *= .5; } }
    else {
      const ice = this.on?.ice, sp = h.speed, acc = this.on ? (ice ? (mv > .1 ? 11 : 4) : mv > .1 ? 48 : 58) : (mv > .1 ? 32 : 10);
      const tx = inp.x * sp, tz = inp.z * sp, ex = tx - this.vx, ez = tz - this.vz, e = Math.hypot(ex, ez), a = Math.min(e, acc * dt);
      if (e > 1e-6) { this.vx += ex / e * a; this.vz += ez / e * a; }
    }
    if (this.buf > 0 && !this.pound) {
      if (this.coy > 0) { this.vy = JV * h.jump; this.on = null; this.coy = 0; this.buf = 0; this.jh = true; this.dash = 0; ev.push({ e: 'jump', p: this }); }
      else if (this.airJ > 0 && this.bounceT <= 0) { this.airJ--; this.vy = 9.4 * h.jump; this.buf = 0; this.jh = true; this.dash = 0; ev.push({ e: 'jump2', p: this }); }
    }
    if (!inp.jump) { if (this.jh && this.vy > 3.5) this.vy = Math.max(3.5, this.vy - 90 * dt); if (this.vy <= 3.5) this.jh = false; }
    if (!this.dash || this.dash <= 0) { if (!this.pound) this.vy -= (this.vy > 0 ? G : GF) * dt; }
    this.glide = !!h.glide && !this.pound && inp.jump && this.vy < -2.4 && !this.on; if (this.glide) this.vy = Math.max(this.vy, -2.4 - 0);
    this.vy = Math.max(this.vy, -26);
    // Wind und Aufwind
    let wx = 0, wz = 0; for (const z of w.winds) if (Math.abs(this.x - z.x) < z.w / 2 && Math.abs(this.z - z.z) < z.d / 2 && this.y > z.y - .3 && this.y < z.y + z.h) { if (z.up) { if (!this.pound) { this.vy += (z.up - this.vy) * Math.min(1, dt * 5); this.airJ = 1; } } else { const g = .55 + .45 * Math.sin(w.t * 1.6 + z.ph); wx += z.fx * g; wz += z.fz * g; } }
    const wasOn = this.on, oy = this.y;
    // Mitnahme durch bewegte Boeden
    if (wasOn && wasOn.active) { const s = wasOn; if (s.dyaw) { const rx = this.x - s.x, rz = this.z - s.z, c = Math.cos(s.dyaw), n = Math.sin(s.dyaw); this.x = s.x + rx * c + rz * n; this.z = s.z - rx * n + rz * c; this.face += s.dyaw; } this.x += s.dx; this.z += s.dz; this.y += s.dy; if (s.belt) { this.x += s.belt[0] * dt; this.z += s.belt[1] * dt; } }
    this.x += (this.vx + wx) * dt; this.z += (this.vz + wz) * dt;
    // seitlich herausschieben
    for (let it = 0; it < 2; it++) for (const s of w.near(this)) {
      if (!s.active || s.thin) continue; const t = top(s, this.x, this.z), st = s.rise ? .5 : (wasOn ? .28 : .12);
      if (this.y >= t - st || this.y + H <= s.y - s.h - (s.rise ? Math.abs(s.rise) : 0)) continue; const e = edge(s, this.x, this.z); if (e.d >= R) continue;
      const k = R - e.d; if (e.d < -.9 && !s.wall) continue; this.x += e.nx * k; this.z += e.nz * k; const vn = this.vx * e.nx + this.vz * e.nz; if (vn < 0) { this.vx -= vn * e.nx; this.vz -= vn * e.nz; }
      if (this.dash > 0 && s.crate) w.breakCrate(s, this); if (this.dash > 0 && vn < -6) this.dash = 0;
    }
    this.y += this.vy * dt; this.on = null; let best = null, bt = -1e9;
    for (const s of w.near(this)) {
      if (!s.active) continue; const e = edge(s, this.x, this.z).d; 
      if (this.vy > 0 && !s.thin && e < R * .5 && oy + H <= s.y - s.h + .15 && this.y + H > s.y - s.h) { this.vy = -1; this.y = s.y - s.h - H; if (s.crate) w.breakCrate(s, this); }
      if (e < .16) { const t = top(s, this.x, this.z); if (this.vy <= 0 && ((oy >= t - .3 - Math.max(0, s.dy) && this.y <= t + .001) || (wasOn && oy - t < .42 && oy - t > -.32 && this.y <= t + .4)) && t > bt) { bt = t; best = s; } }
    }
    if (best) {
      const imp = -this.vy; this.y = bt; this.vy = 0; this.on = best; this.airJ = 1; this.dashN = h.dash || 1;
      if (!wasOn) { this.land = .16; if (imp > 5) ev.push({ e: 'land', p: this, v: imp }); }
      if (this.pound) { this.pound = 0; this.dashCd = .12; w.poundLand(this, best); }
      if (best.crumble && best.brk < 0 && best.back < 0) { best.brk = w.t + (best.crumble === true ? 1.5 : best.crumble); ev.push({ e: 'crack', s: best }); }
      if (best.sink) best.sinkOn = true;
      if (best.safe !== false && !best.mv && !best.crumble && !best.timed && !best.need && !best.sink && !best.spin && !best.crate && edge(best, this.x, this.z).d < -.7) { this.safeT = (this.safeT || 0) + dt; if (this.safeT > .12) { this.safe[0] = this.x; this.safe[1] = this.y; this.safe[2] = this.z; } } else this.safeT = 0;
    }
    const sp = Math.hypot(this.vx, this.vz); if (mv > .15 && sp > .3 && this.dash <= 0) this.face += angDiff(Math.atan2(inp.x, inp.z), this.face) * (1 - Math.exp(-dt * 16));
    this.speed = sp;
  }
  /** Sternenkanone: feste Flugbahn */
  flight(dt, w) {
    const f = this.fly; f.t += dt; const k = clamp(f.t / f.T, 0, 1); this.x = f.a[0] + (f.b[0] - f.a[0]) * k; this.z = f.a[2] + (f.b[2] - f.a[2]) * k; this.y = f.a[1] + (f.b[1] - f.a[1]) * k + f.h * 4 * k * (1 - k); this.on = null; this.face = Math.atan2(f.b[0] - f.a[0], f.b[2] - f.a[2]);
    if (k >= 1) { this.fly = null; this.vx = Math.sin(this.face) * 2; this.vz = Math.cos(this.face) * 2; this.vy = -3; this.airJ = 1; }
  }
}
