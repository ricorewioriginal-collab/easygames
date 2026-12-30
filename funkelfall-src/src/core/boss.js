// Sechs Bosse aus gemeinsamen Angriffsbausteinen. Gelbe/violette Warnung -> Angriff -> blaue Schwachphase (Drauf springen, stampfen oder AKTION).
import { clamp, TAU, angDiff, edge } from './solids.js';
import { R, H } from './player.js';
import { makeFoe } from './foes.js';
export const BOSSES = {
  brummbart: { hp: 3, r: 1.35, h: 2.6, name: 'König Brummbart', en: 'King Grumblebeard' }, spora: { hp: 3, r: 1.0, h: 3.0, name: 'Madame Spora', en: 'Madame Spora' }, kaeptn: { hp: 3, r: 1.6, h: 2.2, name: 'Käpt’n Zwick', en: 'Captain Pinch' },
  frorr: { hp: 3, r: 1.5, h: 3.2, name: 'Frorr der Eisige', en: 'Frorr the Frozen' }, magmaul: { hp: 3, r: 1.2, h: 3.0, name: 'Magmaul', en: 'Magmaw' }, nox: { hp: 6, r: 1.3, h: 3.4, name: 'Nox, das dunkle Sternenherz', en: 'Nox, the Dark Star Heart' },
};
const AR = 10; // Arenaradius
export class Boss {
  constructor(def, w) { Object.assign(this, BOSSES[def.id]); this.id = def.id; this.w = w; this.s = def.s; const s = w.solids[def.s]; this.cx = s.x; this.cy = s.y; this.cz = s.z; this.ar = def.r || AR; this.max = this.hp; this.reset(); this.hp = this.max; this.dead = false; }
  reset() { this.x = this.cx; this.z = this.cz + (this.id === 'magmaul' ? this.ar + .6 : 0); this.y = this.cy; if (this.w.L.solids[this.s].yaw && this.id === 'magmaul') { const y = this.w.L.solids[this.s].yaw; this.x = this.cx + Math.sin(y) * (this.ar + .6); this.z = this.cz + Math.cos(y) * (this.ar + .6); } this.a = Math.PI + (this.w.solids[this.s].yaw || 0); this.mode = 'sleep'; this.tm = 0; this.q = []; this.rings = []; this.beams = []; this.marks = []; this.hitT = 0; this.weak = false; this.vy = 0; this.hx = this.x; this.hz = this.z; this.act = null; this.sub = 0; }
  retry() { const hp = this.hp; this.reset(); this.hp = Math.min(this.max, hp); }
  get ph() { return this.max - this.hp; }
  target() { let b = null, d = 1e9; for (const p of this.w.players) if (!p.out) { const e = Math.hypot(p.x - this.x, p.z - this.z); if (e < d) { d = e; b = p; } } this.D = d; return b; }
  plan() { // Angriffsfolge je Phase
    const p = this.ph, W = t => ['weak', t || 4.2];
    switch (this.id) {
      case 'brummbart': return [...Array(2 + p).fill(['leap', 1.05 - p * .12]), W()];
      case 'spora': return [['spores', 1.4 + p * .5], ['beam', 3.2 + p * .6, 1 + (p > 0), .95 + p * .22], ...(p > 1 ? [['ringx', 2]] : []), W(5)];
      case 'kaeptn': return [['bubbles', 1.6], ...Array(1 + (p > 0)).fill(['charge', 0]), ...(p > 1 ? [['ringx', 1]] : []), W()];
      case 'frorr': return [...(p > 0 ? [['ringx', p]] : []), ['snow', 6.5], ...(p > 1 ? [['shards', 1.6]] : []), ['snow', 6.5]];
      case 'magmaul': return [['dive', 1.3], ['bombs', 1.8 + p * .4], ...(p > 0 ? [['beam', 2.6, 1, .8]] : []), ['bite', 1.0], W(3.8)];
      case 'nox': return [[['ringx', 1]], [['beam', 2.8, 1, 1.05]], [['ringx', 1, 1.5]], [['bombs', 2.2], ['ringx', 2]], [['beam', 3.4, 2, .95], ['bombs', 1.6]], [['minis', .8], ['ringx', 2, 1.35], ['beam', 3, 2, 1.1]]][Math.min(5, p)].concat([W(4.6 - p * .15)]);
    }
  }
  next() { if (!this.q.length) this.q = this.plan(); const a = this.q.shift(); this.act = a; this.mode = a[0]; this.tm = 0; this.f1 = 0; this.weak = false; this.n = 0; if (a[0] === 'weak') { this.weak = true; this.w.ev.push({ e: 'weak', b: this }); } else this.w.ev.push({ e: 'tele', b: this, a: a[0] }); }
  step(dt) {
    const w = this.w; this.hitT = Math.max(0, this.hitT - dt); if (this.dead) { this.tm += dt; return; }
    const P = this.target(); if (!P) return; this.tm += dt; const T = this.tm, face = k => { this.a += angDiff(Math.atan2(P.x - this.x, P.z - this.z), this.a) * Math.min(1, dt * k); };
    if (this.mode === 'sleep') { if (w.count >= w.L.gems.length && Math.hypot(P.x - this.cx, P.z - this.cz) < this.ar - 1) { w.ev.push({ e: 'boss', b: this }); this.mode = 'roar'; this.tm = 0; } return; }
    if (this.mode === 'roar') { face(5); if (T > 1.6) this.next(); return; }
    if (this.mode === 'ouch') { this.beams.length = this.rings.length = this.marks.length = 0; if (T > 1.3) { this.q = []; this.next(); } return this.move(dt); }
    const a = this.act, lim = (x, z, m = 1.6) => { const dx = x - this.cx, dz = z - this.cz, l = Math.hypot(dx, dz), r = this.ar - m; return l > r ? [this.cx + dx / l * r, this.cz + dz / l * r] : [x, z]; };
    switch (this.mode) {
      case 'weak': if (T > a[1]) this.next(); break;
      case 'leap': { const W1 = a[1]; if (T < W1) { face(8); if (!this.f1 && T > W1 - .35) { this.f1 = 1; [this.tx, this.tz] = lim(P.x, P.z); this.sx = this.x; this.sz = this.z; this.marks.push({ x: this.tx, z: this.tz, r: 1.9, t: 0, T: 1.15 }); } } else if (T < W1 + .8) { const k = (T - W1) / .8; this.x = this.sx + (this.tx - this.sx) * k; this.z = this.sz + (this.tz - this.sz) * k; this.y = this.cy + Math.sin(k * Math.PI) * 5; } else { if (this.f1 === 1) { this.f1 = 2; this.y = this.cy; this.ring(this.x, this.z, 6.2 + this.ph, 11); w.ev.push({ e: 'slam', b: this }); } if (T > W1 + 1.5) this.next(); } break; }
      case 'ringx': { const n = a[1], gap = 1.15; if (T > .95 + this.n * gap && this.n < n) { this.n++; this.ring(this.x, this.z, (5.4 + this.ph * .25) * (a[2] || 1), this.ar + 1.5); w.ev.push({ e: 'slam', b: this }); } if (T > .95 + n * gap + .9) this.next(); break; }
      case 'beam': { if (!this.f1) { this.f1 = 1; this.beams.push({ a: Math.atan2(P.x - this.x, P.z - this.z) + 1.3, n: a[2], w: a[3] * (Math.random() < .5 ? 1 : -1), len: this.ar + 1, warn: 1.0 }); } const b = this.beams[0]; if (b) { b.warn -= dt; if (b.warn <= 0) b.a += b.w * dt; } if (T > a[1] + 1) { this.beams.length = 0; this.next(); } break; }
      case 'spores': { face(3); const n = 3 + this.ph * 2; if (T > .5 + this.n * .28 && this.n < n) { const k = this.n++ / n * TAU + T; w.shoot({ x: this.x + Math.sin(k) * 1.6, y: this.cy + 2.2, z: this.z + Math.cos(k) * 1.6, vx: Math.sin(k) * 2.4, vz: Math.cos(k) * 2.4, vy: 0, g: 1.2, roll: 1, kind: 'spore', r: .34, life: 5 }); } if (T > a[1] + 1) this.next(); break; }
      case 'bubbles': { face(4); if (T > .5 + this.n * .22 && this.n < 6 + this.ph * 2) { const k = this.a + (this.n++ % 5 - 2) * .33; w.shoot({ x: this.x + Math.sin(k) * 1.9, y: this.cy + .65, z: this.z + Math.cos(k) * 1.9, vx: Math.sin(k) * 5, vz: Math.cos(k) * 5, kind: 'bubble', r: .36, life: 3 }); } if (T > a[1] + .9) this.next(); break; }
      case 'charge': { if (T < 1.0) { face(9); this.dir = this.a; } else { const v = 11 + this.ph * 1.5; this.x += Math.sin(this.dir) * v * dt; this.z += Math.cos(this.dir) * v * dt; this.a = this.dir; const l = Math.hypot(this.x - this.cx, this.z - this.cz); if (l > this.ar - 1.7 && (this.x - this.cx) * Math.sin(this.dir) + (this.z - this.cz) * Math.cos(this.dir) > 0) { [this.x, this.z] = lim(this.x, this.z, 1.7); w.ev.push({ e: 'slam', b: this }); this.next(); } } break; }
      case 'snow': { face(5); if (T > .9 && !this.n) { this.n = 1; const k = Math.atan2(P.x - this.x, P.z - this.z), v = 6.5 + this.ph; w.shoot({ x: this.x + Math.sin(k) * 2.2, y: this.cy + 1.4, z: this.z + Math.cos(k) * 2.2, vx: Math.sin(k) * v, vz: Math.cos(k) * v, g: 14, roll: 1, kind: 'snow', big: 1, r: .85, life: 3.2 }); } if (T > 4) this.next(); break; }
      case 'shards': { if (T > .4 + this.n * .3 && this.n < 5) { this.n++; const [x, z] = lim(P.x + (Math.random() - .5) * 3, P.z + (Math.random() - .5) * 3, .8); this.bomb(x, z, 'ice'); } if (T > a[1] + 1.2) this.next(); break; }
      case 'bombs': { face(3); if (T > .4 + this.n * .32 && this.n < 5 + this.ph) { this.n++; const e = this.n % 2 ? 0 : 3.4, [x, z] = lim(P.x + (Math.random() - .5) * e, P.z + (Math.random() - .5) * e, .8); this.bomb(x, z, this.id === 'nox' ? 'dark' : 'lava'); } if (T > a[1] + 1.4) this.next(); break; }
      case 'minis': { if (!this.f1) { this.f1 = 1; for (const k of [-1, 1]) { const f = makeFoe({ type: 'hopsa', s: this.s, x: this.cx + k * 5, y: this.cy, z: this.cz + 3, u: 0, v: 0 }, w); f.mini = true; w.foes.push(f); w.ev.push({ e: 'spawn', o: f }); } } if (T > a[1]) this.next(); break; }
      case 'dive': { if (T < .6) this.y = this.cy - T / .6 * 4.5; else { if (!this.f1) { this.f1 = 1; const k = Math.atan2(P.x - this.cx, P.z - this.cz); this.x = this.cx + Math.sin(k) * (this.ar + .6); this.z = this.cz + Math.cos(k) * (this.ar + .6); w.ev.push({ e: 'emerge', b: this }); } this.y = this.cy - 4.5 + clamp((T - .7) / .6, 0, 1) * 4.5; face(20); } if (T > a[1]) { this.y = this.cy; this.next(); } break; }
      case 'bite': { if (T < a[1]) { face(7); if (!this.f1 && T > a[1] - .5) { this.f1 = 1; this.hx = this.x; this.hz = this.z; [this.tx, this.tz] = lim(P.x, P.z, 3.4); this.marks.push({ x: this.tx, z: this.tz, r: 1.8, t: 0, T: .75 }); } } else { const k = clamp((T - a[1]) / .28, 0, 1); this.x = this.hx + (this.tx - this.hx) * k; this.z = this.hz + (this.tz - this.hz) * k; if (k >= 1) { w.ev.push({ e: 'slam', b: this }); this.next(); } } break; }
    }
    if (this.id === 'magmaul' && this.mode === 'dive' && this.act?.[0] === 'dive' && T < .02) { this.y = this.cy; }
    this.move(dt); this.harm(P);
  }
  ring(x, z, v, max) { this.rings.push({ x, z, r: 1.2, v, max }); }
  bomb(x, z, kind) { const T = 1.25, h = 9; this.marks.push({ x, z, r: 1.25, t: 0, T }); this.w.shoot({ x: this.x, y: this.cy + 3, z: this.z, vx: (x - this.x) / T, vz: (z - this.z) / T, g: 2 * (h * .9 + 3) / T / T * 1.2, vy: ((this.cy - this.cy - 3) + (h * .9 + 3) * 1.2) / T, kind, r: .4, life: T + .4, blast: 1.35 }); }
  move(dt) { for (const r of this.rings) r.r += r.v * dt; this.rings = this.rings.filter(r => r.r < r.max); for (const m of this.marks) m.t += dt; this.marks = this.marks.filter(m => m.t < m.T); }
  harm() {
    for (const p of this.w.players) {
      if (p.out || p.fly) continue; const fy = p.y - this.cy;
      if (this.weak) { const d = Math.hypot(p.x - this.x, p.z - this.z); if (d < this.r + R + .15 && !p.on && p.vy < -.5 && p.y > this.y + .8) { this.damage(p); p.launch(12); } continue; }
      for (const r of this.rings) if (fy < .5 && Math.abs(Math.hypot(p.x - r.x, p.z - r.z) - r.r) < .28) this.w.hurt(p, 'ring');
      for (const b of this.beams) if (b.warn <= 0 && fy < .62) { const dx = p.x - this.x, dz = p.z - this.z; for (let i = 0; i < b.n; i++) { const a = b.a + i * TAU / b.n, al = dx * Math.sin(a) + dz * Math.cos(a), ac = dx * Math.cos(a) - dz * Math.sin(a); if (al > .5 && al < b.len && Math.abs(ac) < .42) this.w.hurt(p, 'beam'); } }
      const d = Math.hypot(p.x - this.x, p.z - this.z); if (d < this.r + R && p.y < this.y + this.h && p.y + H > this.y) { const big = this.mode === 'charge' && this.tm > 1 || this.mode === 'leap' && this.y > this.cy + .1 || this.mode === 'bite'; if (big) this.w.hurt(p, 'boss'); const k = (this.r + R - d), ux = (p.x - this.x) / (d || 1), uz = (p.z - this.z) / (d || 1); p.x += ux * k; p.z += uz * k; }
    }
  }
  zap(p, r) { if (this.weak && !this.dead && Math.hypot(p.x - this.x, p.z - this.z) < this.r + Math.max(2.2, r * .75) && Math.abs(p.y - this.y) < 4) this.damage(p); }
  struck() { if (this.id === 'frorr') this.damage(null); }
  damage(p) {
    if (this.dead || this.hitT > 0) return; this.hp--; this.hitT = 1.2; this.weak = false; this.w.score += 300; this.mode = 'ouch'; this.tm = 0; this.q = []; this.w.shots = this.w.shots.filter(s => s.back);
    if (this.hp <= 0) { this.dead = true; this.rings = []; this.beams = []; this.marks = []; for (const f of this.w.foes) if (f.mini && !f.dead) f.dead = .001; this.w.ev.push({ e: 'bossdead', b: this }); } else this.w.ev.push({ e: 'bosshit', b: this, p });
  }
}
