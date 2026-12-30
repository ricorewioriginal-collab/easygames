// Spielablauf eines Levels ohne Grafik: laeuft im Browser und in den Tests gleich.
import { initSolid, moveSolid, edge, top, toWorld, clamp, groundAt, angDiff, TAU } from './solids.js';
import { Player, R, H } from './player.js';
import { stepFoe, makeFoe } from './foes.js';
import { Boss } from './boss.js';
const V0 = { x: 0, z: 0, jump: false, act: false, dash: false };
export class World {
  constructor(level, heroes = ['kiko'], opt = {}) {
    this.L = level; this.opt = opt; this.t = 0; this.ev = []; this.time = 0;
    this.solids = level.solids.map((s, i) => initSolid({ ...s, i, mv: s.mv && { ...s.mv } }));
    const at = o => { const c = { ...o }; this.fix(c); return c; };
    this.gems = level.gems.map(at); this.stars = level.stars.map(at); this.coins = level.coins.map(at); this.hearts = level.hearts.map(at);
    this.sw = level.sw.map((o, i) => ({ ...at(o), i, on: false, hold: 0 })); this.springs = level.springs.map(o => ({ ...at(o), cd: 0, hit: 9 })); this.cps = level.cps.map(at); this.cannons = level.cannons.map(at);
    this.winds = level.winds; this.lasers = level.lasers.map(o => ({ ...at(o) })); this.balls = level.balls.map(at); this.spikes = level.spikes.map(at); this.flames = level.flames.map(at); this.foes = level.foes.map(o => makeFoe(at(o), this)); this.bars = level.bars.map(at);
    this.portal = at(level.portal); this.count = 0; this.starN = 0; this.coinN = 0; this.done = false; this.solved = level.puzzle === 'none'; this.seq = 0; this.till = 0; this.shots = []; this.cp = null; this.score = 0; this.hits = 0; this.falls = 0; this.combo = 0; this.lastGem = -99; this.kills = 0; this.open = false; this.ghost = [];
    this.players = heroes.map((h, i) => new Player(i, h)); const st = this.players.length;
    this.start = level.start; this.players.forEach((p, i) => { const a = this.at(level.start.s, (i - (st - 1) / 2) * 1.2, level.start.v || 0); p.place(a[0], a[1], a[2], level.start.f || 0); });
    this.boss = level.boss ? new Boss(level.boss, this) : null; this.lead = this.players[0]; this.over = false; this.grid();
  }
  at(i, u, v, h = 0) { const s = this.solids[i], q = toWorld(s, u, v); return [q[0], top(s, q[0], q[1]) + h, q[1]]; }
  fix(o) { const s = this.solids[o.s]; if (!s) return; const q = toWorld(s, o.u || 0, o.v || 0); o.x = q[0]; o.z = q[1]; o.y = top(s, o.x, o.z) + (o.h || 0); }
  grid() { // grobe Nachbarschaft: spart auf langen Leveln viel Rechenzeit
    this._n = null;
  }
  near(p) { const c = p._near; if (c && p._nt === this.t) return c; const l = []; for (const s of this.solids) { const r = (s.w + s.d) * .5 + 2.2; if (Math.abs(s.x - p.x) < r && Math.abs(s.z - p.z) < r) l.push(s); } p._near = l; p._nt = this.t; return l; }
  get alive() { return this.players.filter(p => !p.out); }
  step(dt, inputs) {
    if (this.done || this.over) return; dt = Math.min(dt, .05); const n = Math.max(1, Math.ceil(dt * 110)); for (let i = 0; i < n && !this.done && !this.over; i++) this.sub(dt / n, inputs);
  }
  sub(dt, inputs) {
    this.t += dt; this.time += dt; const t = this.t;
    if (this.L.puzzle === 'timed' && this.till) { const was = this.solved; this.solved = t < this.till; if (was && !this.solved) { this.till = 0; for (const s of this.sw) s.on = false; this.ev.push({ e: 'timeup' }); } }
    for (const s of this.solids) { if (s.mv || s.spin || s.timed || s.crumble || s.need || s.sink) { const a = s.active; moveSolid(s, t, this.solved); if (a !== s.active) this.ev.push({ e: s.active ? 'appear' : 'vanish', s }); } }
    for (const s of this.solids) if (s.sink) { const on = this.players.some(p => p.on === s); s.sk = clamp((s.sk || 0) + (on ? 1.1 : -1.4) * dt, 0, s.sink); }
    for (const l of [this.gems, this.stars, this.coins, this.hearts, this.sw, this.springs, this.cps, this.cannons, this.spikes, this.foes, this.flames]) for (const o of l) if (o.att && !o.got) this.fix(o);
    this.fix(this.portal);
    for (const p of this.players) {
      if (p.out) { p.out -= dt; if (p.out <= 0) { const l = this.alive[0]; if (l) { p.out = 0; p.hearts = 3; p.place(l.safe[0], l.safe[1], l.safe[2], l.face); p.inv = 2; this.ev.push({ e: 'back', p }); } } continue; }
      p.step(dt, inputs[p.i] || V0, this); this.touch(p, dt); if (this.done) return; if (p.y < this.killY(p)) this.fall(p);
    }
    if (!this.alive.length && !this.done) { this.over = true; this.ev.push({ e: 'over' }); return; }
    if (!this.lead || this.lead.out) this.lead = this.alive[0]; 
    if (!this.moved) this.moved = inputs.some(i => i && (i.x || i.z || i.jump || i.act || i.dash)); // Gegner warten, bis jemand losgeht
    for (const f of this.foes) if (!f.dead) { if (this.moved) stepFoe(f, dt, this); } else if (f.dead > 0) f.dead += dt;
    for (const b of this.balls) { const k = Math.sin((t / b.per + (b.ph || 0)) * TAU), s = this.solids[b.s], q = toWorld(s, b.u + (b.ax || 0) * k, b.v + (b.az || 0) * k); b.vx = q[0] - b.x; b.vz = q[1] - b.z; b.x = q[0]; b.z = q[1]; b.y = top(s, b.x, b.z) + b.r; }
    this.shotsStep(dt); this.boss?.step(dt); this.hazards();
    if (!this.open && this.count >= this.L.gems.length && this.puzzleDone()) { this.open = true; this.ev.push({ e: 'open' }); } else if (this.open && !this.puzzleDone()) this.open = false;
  }
  killY(p) { return p.safe[1] - 9; }
  puzzleDone() { return this.boss ? this.boss.dead : this.solved; }
  touch(p, dt) {
    const t = this.t, nr = (o, r, h = 1.3) => { const dx = p.x - o.x, dz = p.z - o.z; return dx * dx + dz * dz < r * r && Math.abs(p.y + .5 - o.y) < h; };
    for (const c of this.gems) if (!c.got && nr(c, 1.05, 1.4)) { c.got = true; this.count++; this.combo = t - this.lastGem < 9 ? Math.min(5, this.combo + 1) : 1; this.lastGem = t; const v = 100 + (this.combo - 1) * 25; this.score += v; this.ev.push({ e: 'gem', p, o: c, n: this.count, v }); }
    for (const c of this.coins) if (!c.got && nr(c, .85, 1.1)) { c.got = true; this.coinN++; this.score += 5; this.ev.push({ e: 'coin', p, o: c }); if (this.coinN % 50 === 0) this.heal(p); }
    for (const c of this.stars) if (!c.got && nr(c, 1, 1.4)) { c.got = true; this.starN++; this.score += 250; this.ev.push({ e: 'star', p, o: c, i: this.stars.indexOf(c) }); this.heal(p); }
    for (const c of this.hearts) if (!c.got && nr(c, .9, 1.2)) { c.got = true; this.heal(p); }
    for (const c of this.cps) if (!c.on && nr(c, 1.7, 2)) { c.on = true; this.cp = c; for (const q of this.alive) q.hearts = 3; this.ev.push({ e: 'cp', p, o: c }); }
    for (const s of this.springs) { s.hit += dt; if (nr(s, .85, 1.1) && p.vy <= .5 && p.y < s.y + .75 && p.y > s.y - .4 && s.hit > .25) { s.hit = 0; p.launch(s.pow || 15); if (s.to !== undefined) { const q = this.solids[s.to], a = Math.atan2(q.x - p.x, q.z - p.z); p.face = a; } this.ev.push({ e: 'spring', p, o: s }); } }
    for (const c of this.cannons) if (!p.fly && nr(c, .95, 1.6) && p.y > c.y - .3) { const q = this.solids[c.to]; const b = [q.x, top(q, q.x, q.z) + .1, q.z], a = [c.x, c.y + 1.7, c.z], d = Math.hypot(b[0] - a[0], b[2] - a[2]); p.fly = { a, b, t: 0, T: Math.max(1.1, d / 17), h: Math.max(4, d * .22) }; this.ev.push({ e: 'cannon', p, o: c }); }
    if (this.L.puzzle === 'plates') for (const s of this.sw) if (!s.on) { if (p.on && nr(s, 1.05, .9)) { s.hold += dt; if (s.hold > .6) this.activate(s, p); } else if (this.players.length < 2) s.hold = Math.max(0, s.hold - dt * 2); }
    if (this.open && nr(this.portal, 1.3, 1.8)) { this.done = true; this.ev.push({ e: 'win', p }); }
  }
  heal(p) { if (p.hearts < 3) { p.hearts++; } this.ev.push({ e: 'heal', p }); }
  activate(s, p) {
    if (s.on) return; s.on = true; const k = this.L.puzzle;
    if (k === 'sequence') { if (s.n !== this.seq) { for (const q of this.sw) q.on = false; this.seq = 0; this.ev.push({ e: 'wrong', p }); return; } this.seq++; }
    if (k === 'timed') { this.till = this.t + (this.L.timer || 20); this.solved = true; } else if (this.sw.every(q => q.on)) this.solved = true;
    this.ev.push({ e: 'switch', p, o: s, n: this.sw.filter(q => q.on).length, m: this.sw.length }); if (this.solved) this.ev.push({ e: 'solved', p });
  }
  /** AKTION: Schalter in der Naehe, sonst Sternenpuls */
  action(p) {
    const k = this.L.puzzle;
    if (['bridge', 'key', 'dual', 'sequence', 'timed'].includes(k)) for (const s of this.sw) if ((!s.on || k === 'timed') && Math.hypot(s.x - p.x, s.z - p.z) < 2 && Math.abs(s.y - p.y) < 1.6) { if (k === 'timed') s.on = false; this.activate(s, p); return; }
    this.pulse(p);
  }
  pulse(p, wave) {
    if (!wave) { if (p.pcd > 0) return; p.pcd = p.hero.cd; }
    const r = wave || p.hero.pulse; this.ev.push({ e: 'pulse', p, r, x: p.x, y: p.y, z: p.z });
    for (const f of this.foes) if (!f.dead && Math.hypot(f.x - p.x, f.z - p.z) < r + f.r && Math.abs(f.y - p.y) < 3.2) { f.stun = 3.5; this.ev.push({ e: 'stun', o: f }); }
    for (const s of this.shots) if (Math.hypot(s.x - p.x, s.z - p.z) < r + s.r && Math.abs(s.y - p.y) < 3) { if (s.big) { if (!s.back) { s.back = true; this.ev.push({ e: 'reflect', o: s }); } } else { s.life = 0; this.ev.push({ e: 'pop', o: s }); } }
    if (this.L.puzzle === 'beacons') for (const s of this.sw) if (!s.on && Math.hypot(s.x - p.x, s.z - p.z) < r && Math.abs(s.y - p.y) < 3) this.activate(s, p);
    this.boss?.zap(p, r);
  }
  poundLand(p, s) { this.ev.push({ e: 'pound', p }); this.pulse(p, 1.7 * (p.hero.wave || 1)); if (s.crate) this.breakCrate(s, p, true); }
  breakCrate(s, p, up) { if (s.broken) return; s.broken = true; s.active = false; s.need = 0; s.crate = false; const n = 5; this.coinN += n; this.score += n * 5; if (up) { p.vy = 7; p.on = null; } this.ev.push({ e: 'crate', o: s, p, n }); }
  kill(f, p) { f.dead = .001; this.kills++; this.score += 40; this.coinN += 3; this.ev.push({ e: 'kill', o: f, p }); }
  hurt(p, why) {
    if (p.inv > 0 || p.out || p.fly) return false; p.inv = 1.8;
    if (p.shield) { p.shield = 0; p.shieldUsed = true; this.ev.push({ e: 'shield', p }); return false; }
    if (!this.opt.god) p.hearts--; this.hits++; this.combo = 0; p.pound = 0; p.dash = 0; this.ev.push({ e: 'hurt', p, why }); if (p.hearts <= 0) this.lose(p); return true;
  }
  lose(p) { p.out = 4; this.ev.push({ e: 'out', p }); }
  fall(p) {
    this.falls++; if (!this.opt.god) p.hearts--; this.ev.push({ e: 'fall', p }); if (p.hearts <= 0) { this.lose(p); p.y = p.safe[1]; return; }
    const l = this.players.length > 1 && this.lead !== p && this.lead && !this.lead.out ? this.lead : p; p.place(l.safe[0], l.safe[1], l.safe[2], p.face); p.inv = 2; p.shield && 0;
  }
  /** nach Game Over am Wecker weiter */
  retry() { this.over = false; const c = this.cp || { s: this.start.s, u: 0, v: this.start.v || 0 }; this.players.forEach((p, i) => { p.out = 0; const a = this.at(c.s, (c.u || 0) + (i ? (i % 2 ? 1 : -1) * 1.1 : 0), (c.v || 0) - .6); p.reset(); p.place(a[0], a[1], a[2], this.L.solids[c.s].yaw || 0); p.inv = 2; }); this.shots.length = 0; this.boss?.retry(); this.lead = this.players[0]; }
  shoot(o) { this.shots.push({ r: .3, life: 6, g: 0, vy: 0, ...o }); this.ev.push({ e: 'shot', o: this.shots[this.shots.length - 1] }); }
  shotsStep(dt) {
    for (const s of this.shots) {
      s.life -= dt; if (s.back && this.boss && !this.boss.dead) { const b = this.boss, dx = b.x - s.x, dz = b.z - s.z, dy = b.y + 1.5 - s.y, l = Math.hypot(dx, dz, dy) || 1; s.vx = dx / l * 16; s.vy = dy / l * 16; s.vz = dz / l * 16; if (l < 1.8) { s.life = 0; b.struck(s); this.ev.push({ e: 'pop', o: s }); } }
      s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (s.roll) { const g = groundAt(this.solids, s.x, s.y, s.z, 0); if (g) { s.y = Math.max(s.y, g.y + s.r); if (s.y <= g.y + s.r + .02) s.vy = 0; } }
      else if (s.g && s.vy < 0) { const g = groundAt(this.solids, s.x, s.y + .3, s.z, 0); if (g && s.y < g.y + s.r * .5) { s.life = 0; this.ev.push({ e: 'splat', o: s }); if (s.blast) for (const p of this.alive) if (Math.hypot(p.x - s.x, p.z - s.z) < s.blast && Math.abs(p.y - s.y) < 1.2) this.hurt(p, 'blast'); } }
      if (s.life > 0 && !s.back) for (const p of this.alive) if (Math.hypot(p.x - s.x, p.z - s.z) < s.r + R - .06 && p.y < s.y + s.r && p.y + H > s.y - s.r) { this.hurt(p, 'shot'); if (!s.big) s.life = 0; }
    }
    this.shots = this.shots.filter(s => s.life > 0 && s.y > -60);
  }
  hazards() {
    const t = this.t;
    for (const p of this.alive) {
      if (p.fly) continue;
      for (const b of this.balls) if (Math.hypot(p.x - b.x, p.z - b.z) < b.r + R - .1 && p.y < b.y + b.r - .1 && p.y + H > b.y - b.r) this.hurt(p, 'ball');
      for (const l of this.lasers) { const s = this.solids[l.s], k = Math.sin((t / l.per + (l.ph || 0)) * TAU), q = toWorld(s, 0, 0); const a = p.x - q[0], b = p.z - q[1], u = a * s.cs - b * s.sn, v = a * s.sn + b * s.cs; l.k = k; const c = (l.ax === 'v' ? v : u) - k * l.amp, w = Math.abs(l.ax === 'v' ? u : v); if (Math.abs(c) < .16 + R * .7 && w < l.len / 2 && p.y < s.y + .42 && p.y > s.y - .6) this.hurt(p, 'laser'); }
      for (const b of this.bars) { b.a = b.w * t + (b.ph || 0); const dx = p.x - b.x, dz = p.z - b.z; if (p.y > b.y + .5 || p.y + H < b.y - .5) continue; for (let i = 0; i < b.n; i++) { const a = b.a + i * TAU / b.n, al = dx * Math.sin(a) + dz * Math.cos(a), ac = dx * Math.cos(a) - dz * Math.sin(a); if (al > .3 && al < b.len + .2 && Math.abs(ac) < .2 + R * .7) this.hurt(p, 'bar'); } }
      for (const s of this.spikes) { s.up = s.per ? ((t / s.per + (s.ph || 0)) % 1) < .5 : true; if (s.up && Math.abs(p.x - s.x) < (s.r || .85) && Math.abs(p.z - s.z) < (s.r || .85) && p.y < s.y + .5 && p.y > s.y - .4) { if (this.hurt(p, 'spike')) { p.launch(9); } } }
      for (const f of this.flames) { const c = (t / f.per + (f.ph || 0)) % 1; f.k = c < .42 ? 1 : c > .85 ? 2 : 0; if (f.k === 1 && Math.hypot(p.x - f.x, p.z - f.z) < .62 && p.y < f.y + 2.7 && p.y > f.y - .5) this.hurt(p, 'flame'); }
    }
    if (!this.alive.length) return;
    for (const f of this.flames) { const c = (t / f.per + (f.ph || 0)) % 1; f.k = c < .42 ? 1 : c > .85 ? 2 : 0; }
  }
}
