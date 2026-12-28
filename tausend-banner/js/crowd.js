/* Tausend Banner – Truppen: Hunderte Soldaten als Instanzen mit Animationstextur, eigener einfacher Verhaltenslogik und Treffer-Reaktionen. */
import * as T from 'three';
import { bodies, figMaterial, crowdDepth } from './rig.js';
import { buildLook } from './looks.js';
import { TROOPS } from './cast.js';
import { troopset, crowdTexture } from './anims.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2;
const angd = (a, b) => ((a - b + Math.PI * 3) % TAU) - Math.PI;
let assets = null;
export function troopAssets(sol) { // einmal für die ganze Sitzung
  if (assets) return assets; assets = {}; for (const k in TROOPS) { const t = TROOPS[k], S = troopset(t.weapon), an = crowdTexture(S.C); assets[k] = { an, geo: [buildLook({ ...t.look, weapon: t.weapon }, { idx: sol.near, detail: 0.55 }), buildLook({ ...t.look, weapon: t.weapon }, { idx: sol.far, detail: 0.3 })], gold: t.look.trim, weapon: t.weapon }; } return assets;
}
const KINDS = ['sword', 'spear', 'archer', 'guard'];
const STAT = { sword: { hp: 46, at: 9, rng: 1.9, sp: 3.7 }, spear: { hp: 42, at: 10, rng: 2.5, sp: 3.5 }, archer: { hp: 30, at: 5, rng: 15, sp: 3.5 }, guard: { hp: 190, at: 17, rng: 2.1, sp: 3.2, sc: 1.14, poise: 1 } };
export class Crowd {
  constructor(scene, field, Q, colors, sol) {
    this.s = scene; this.f = field; this.Q = Q; this.max = Q.crowd; this.A = troopAssets(sol); this.col = colors.map(c => new T.Color(c)); this.u = Array.from({ length: this.max }, (_, i) => ({ i, on: false })); this.free = this.u.map(u => u.i).reverse(); this.live = []; this.grid = new Map(); this.meshes = {}; this.tokens = 0;
    for (const k of KINDS) { const a = this.A[k]; this.meshes[k] = a.geo.map((g, l) => { const cap = k === 'guard' ? 40 : this.max, geo = g.clone(); geo.setAttribute('iTint', new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage)); geo.setAttribute('iFrame', new T.InstancedBufferAttribute(new Float32Array(cap * 2), 2).setUsage(T.DynamicDrawUsage)); const m = figMaterial({ skinTex: bodies.m.skinTex, gold: a.gold, crowd: a.an }), o = new T.InstancedMesh(geo, m, cap); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; o.count = 0; if (Q.shadow) { o.castShadow = Q.crowdShadow || l === 0; o.receiveShadow = l === 0; o.customDepthMaterial = crowdDepth(a.an); } scene.add(o); return o; }); }
    const bg = new T.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); this.blobT = new T.CanvasTexture(cv); this.blob = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ map: this.blobT, transparent: true, depthWrite: false }), this.max + 24); this.blob.frustumCulled = false; this.blob.renderOrder = 1; this.blob.visible = !Q.crowdShadow; scene.add(this.blob);
    // Pfeile
    this.arrows = Array.from({ length: 48 }, () => ({ t: 0 })); const ag = new T.CylinderGeometry(0.02, 0.02, 0.9, 4).rotateX(Math.PI / 2); this.am = new T.InstancedMesh(ag, new T.MeshStandardMaterial({ color: '#d8c8a0' }), 48); this.am.frustumCulled = false; scene.add(this.am); this.M = new T.Matrix4(); this.q = new T.Quaternion(); this.v = new T.Vector3(); this.w = new T.Vector3(); this.e = new T.Euler();
  }
  count(team, node) { let n = 0; for (const u of this.live) if (u.team === team && (!node || u.node === node) && u.st !== 'die') n++; return n; }
  spawn(team, type, x, z, o = {}) {
    if (!this.free.length) return null; const u = this.u[this.free.pop()], S = STAT[type]; Object.assign(u, { on: true, gen: ((u.gen || 0) + 1) & 63, pup: null, hold: 0, team, type, x, z, y: this.f.y(x, z), vx: 0, vz: 0, vy: 0, air: 0, yaw: o.yaw ?? Math.random() * TAU, st: 'idle', t: 0, clip: 'idle', ft: Math.random() * 2, hp: S.hp * (o.hp || 1), mhp: S.hp * (o.hp || 1), at: S.at * (o.at || 1), node: o.node || null, lead: o.lead || null, tg: null, cd: 1 + Math.random() * 2, th: Math.random() * 0.4, fl: 0, sc: (S.sc || 1) * (0.95 + Math.random() * 0.09), hitId: -1, slot: Math.random() * TAU, sl: 2.6 + Math.random() * 2.6, burn: 0, frz: 0, S, sp: S.sp * (0.92 + Math.random() * 0.16), tint: 0.82 + Math.random() * 0.24, tok: false, cap: o.cap || null, by: null, counted: false, alive: true }); this.live.push(u); return u;
  }
  /* Zu zweit über zwei Geräte: Soldat, dessen Stand der Gastgeber schickt */
  puppet(u, team, type, x, z, gen, yaw) { const S = STAT[type]; Object.assign(u, { on: true, gen, pup: { x0: x, z0: z, x1: x, z1: z, a0: 0, a1: 0, w0: yaw, w1: yaw, k: 1, d: 0.06 }, hold: 0, team, type, x, z, y: this.f.y(x, z), vx: 0, vz: 0, vy: 0, air: 0, yaw, st: 'idle', t: 0, clip: 'idle', ft: 0, hp: S.hp, mhp: S.hp, at: 0, node: null, lead: null, tg: null, cd: 9, th: 9, fl: 0, sc: (S.sc || 1) * (0.95 + Math.random() * 0.09), hitId: -1, slot: Math.random() * TAU, sl: 3, burn: 0, frz: 0, S, sp: S.sp, tint: 0.82 + Math.random() * 0.24, tok: false, cap: null, by: null, counted: false, alive: true }); this.live.push(u); }
  puppets(dt, B) { for (const u of this.live) { const p = u.pup; if (!p) continue; p.k = Math.min(1.2, p.k + dt / p.d); const k = p.k; u.x = p.x0 + (p.x1 - p.x0) * k; u.z = p.z0 + (p.z1 - p.z0) * k; u.air = Math.max(0, p.a0 + (p.a1 - p.a0) * k); u.yaw = p.w0 + angd(p.w1, p.w0) * Math.min(1, k); u.y = this.f.y(u.x, u.z); u.fl = Math.max(0, u.fl - dt * 5); u.hold -= dt; if (u.frz <= 0) u.ft += dt; if (u.st === 'die') u.t += dt; if (u.burn > 0 && Math.random() < dt * 9) B.fx.p(0, u.x, u.y + 0.8 + Math.random(), u.z, 0, 2.2, 0, 0.4, 0.55, '#ff7a22', 0.8, -1); } this.arrowsUp(dt, B); }
  play(u, c) { if (u.clip !== c) { u.clip = c; u.ft = 0; } }
  set(u, st, t, clip) { if (st === 'die') u.alive = false; if (u.tok) { u.tok = false; this.tokens--; } u.st = st; u.t = t; if (clip) { u.clip = clip; u.ft = 0; } }
  kill(u) { u.alive = false; const i = this.live.indexOf(u); if (i >= 0) this.live.splice(i, 1); u.on = false; if (u.tok) { u.tok = false; this.tokens--; } this.free.push(u.i); }
  clear(fn) { for (const u of [...this.live]) if (!fn || fn(u)) this.kill(u); }
  /* Treffer: kind flinch|stun|launch|blow|slam ; dir = Richtung (Einheitsvektor), pow = Wucht. Rückgabe: true, wenn besiegt */
  hit(u, dmg, kind, dx, dz, pow, by, el) {
    if (u.st === 'die') return false; u.by = by; u.hp -= dmg; u.fl = 1; u.yaw = Math.atan2(-dx, -dz); const dead = u.hp <= 0, big = u.S.poise && !dead;
    if (u.frz > 0 && kind !== 'flinch') u.frz = 0; if (el === 'fire') u.burn = 3; if (el === 'ice' && !dead && Math.random() < 0.6) u.frz = 1.8;
    if (big && kind === 'flinch' && u.hp > u.mhp * 0.3) { if (Math.random() < 0.3) this.set(u, 'hit', 0.25, 'hit1'); return false; }
    if (u.air > 0 || kind === 'launch' || kind === 'blow' || kind === 'slam' || dead) {
      if (kind === 'slam') { u.vy = -14; u.vx = dx * 2; u.vz = dz * 2; } else if (kind === 'launch') { u.vy = 8.6 * (big ? 0.8 : 1); u.vx = dx * 1.2; u.vz = dz * 1.2; } else if (kind === 'blow') { u.vy = 4.2 + pow * 0.35 + Math.random() * 1.6; u.vx = dx * pow; u.vz = dz * pow; } else if (u.air > 0) { u.vy = Math.max(u.vy, 3.4); u.vx = dx * 1.4; u.vz = dz * 1.4; } else { u.vy = 3.2 + Math.random(); u.vx = dx * (3 + Math.random() * 2); u.vz = dz * (3 + Math.random() * 2); }
      if (u.air <= 0) u.air = 0.01; this.set(u, 'air', 0, 'air'); u.ft = Math.random() * 0.8;
    } else { this.set(u, kind === 'stun' ? 'stun' : 'hit', kind === 'stun' ? 1.5 : 0.42, kind === 'stun' ? 'stun' : Math.random() < 0.5 ? 'hit1' : 'hit2'); u.ft = 0; u.vx = dx * pow * 0.6; u.vz = dz * pow * 0.6; }
    return dead;
  }
  update(dt, B) {
    // Raster für Abstand und Zielsuche
    const G = this.grid; G.clear(); const cell = 2, key = (x, z) => ((x / cell | 0) + 500) * 1000 + (z / cell | 0) + 500; for (const u of this.live) { const k = key(u.x, u.z); let l = G.get(k); if (!l) G.set(k, l = []); l.push(u); }
    const f = this.f, act = B.fighters, T_ = this.v;
    for (let li = this.live.length - 1; li >= 0; li--) {
      const u = this.live[li], S = u.S; u.fl = Math.max(0, u.fl - dt * 5); u.ft += dt; const C = this.A[u.type].an.clips;
      if (u.burn > 0) { u.burn -= dt; u.hp -= 14 * dt; if (Math.random() < dt * 9) B.fx.p(0, u.x, u.y + 0.8 + Math.random(), u.z, 0, 2.2, 0, 0.4, 0.55, '#ff7a22', 0.8, -1); if (u.hp <= 0 && u.st !== 'die' && u.st !== 'air') { B.koUnit(u); this.set(u, 'die', 0, 'die'); continue; } }
      if (u.frz > 0) { u.frz -= dt; u.ft -= dt; u.vx = u.vz = 0; if (u.air <= 0) continue; }
      if (u.air > 0) { u.vy -= 17 * dt; u.air += u.vy * dt; u.x += u.vx * dt; u.z += u.vz * dt; f.push(u, 0.35); u.y = f.y(u.x, u.z); if (u.air <= 0) { u.air = 0; if (u.st === 'air') { B.fx.dust(u.x, u.y, u.z, 2, 0.7, B.dustC); if (u.vy < -9) B.snd('fall', u.x, u.z); if (u.hp <= 0) { B.koUnit(u); this.set(u, 'die', 0, 'down'); u.t = 0.5; } else this.set(u, 'down', 0.55 + Math.random() * 0.4, 'down'); u.vx *= 0.3; u.vz *= 0.3; } } continue; }
      if (u.vx || u.vz) { u.x += u.vx * dt; u.z += u.vz * dt; const k = Math.max(0, 1 - dt * 6); u.vx *= k; u.vz *= k; if (Math.abs(u.vx) + Math.abs(u.vz) < 0.1) u.vx = u.vz = 0; }
      if (u.st === 'die') { u.t += dt; if (u.t > 2.1) this.kill(u); continue; }
      if (u.st === 'hit' || u.st === 'stun' || u.st === 'down' || u.st === 'getup') { u.t -= dt; if (u.t <= 0) { if (u.st === 'down') this.set(u, 'getup', 0.7, 'getup'); else { this.set(u, 'idle', 0, 'idle'); u.cd = Math.max(u.cd, 0.5); } } f.push(u, 0.35); u.y = f.y(u.x, u.z); continue; }
      // ---- Denken
      u.th -= dt; u.cd -= dt; if (u.th <= 0) { u.th = 0.35 + Math.random() * 0.3; u.tg = null; let bd = (u.type === 'archer' ? 24 : 17) + (u.node && u.node.d < 2 ? 14 : 0); for (const a of act) if (a.team !== u.team && a.alive && a.near) { const d = Math.hypot(a.x - u.x, a.z - u.z) - (a.player ? 3 : 0); if (d < bd) { bd = d; u.tg = a; } } if (!u.tg || bd > 6) { const cx = u.x / cell | 0, cz = u.z / cell | 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const l = G.get((cx + i + 500) * 1000 + cz + j + 500); if (l) for (const o of l) if (o.team !== u.team && o.st !== 'die' && o.air <= 0) { const d = Math.hypot(o.x - u.x, o.z - u.z) + 1; if (d < bd) { bd = d; u.tg = o; } } } } }
      let mx = 0, mz = 0, want = 0, face = u.yaw; const g = u.tg;
      if (u.st === 'atk') { u.t += dt; const c = C[u.clip], tm = u.type === 'archer' ? 0.66 : 0.5; if (g) face = Math.atan2(g.x - u.x, g.z - u.z); if (!u.done && u.t > c.dur * tm) { u.done = true; if (g) this.strike(u, g, B); } if (u.t >= c.dur) { this.set(u, 'idle', 0, 'idle'); u.cd = (1.6 + Math.random() * 2.6) * (u.type === 'archer' ? 1.8 : 1) / B.aggr; } u.yaw += angd(face, u.yaw) * Math.min(1, dt * (u.done ? 0 : 5)); u.y = f.y(u.x, u.z); continue; }
      if (g && g.alive) {
        const dx = g.x - u.x, dz = g.z - u.z, d = Math.hypot(dx, dz) || 0.01; face = Math.atan2(dx, dz); const isF = !!g.hurt, R = u.type === 'archer' ? 13 : S.rng * 0.85;
        const may = !isF || !g.player || u.tok || this.tokens < B.maxAtk; if (u.cd <= 0 && d < (u.type === 'archer' ? 17 : S.rng) && may && (u.type !== 'archer' || d > 3)) { u.st = 'atk'; u.t = 0; u.done = false; this.play(u, Math.random() < 0.6 ? 'atk1' : 'atk2'); u.ft = 0; if (isF && g.player && !u.tok) { u.tok = true; this.tokens++; } }
        else if (u.type === 'archer') { if (d > R) { mx = dx / d; mz = dz / d; want = 1; } else if (d < 6) { mx = -dx / d; mz = -dz / d; want = 0.7; } }
        else { const close = u.cd < 0.6 && may, sr = close ? S.rng * 0.75 : u.sl; const sx = g.x + Math.sin(u.slot) * sr, sz = g.z + Math.cos(u.slot) * sr, ex = sx - u.x, ez = sz - u.z, e = Math.hypot(ex, ez); if (d > sr + 3) { mx = dx / d; mz = dz / d; want = 1; } else if (e > 0.6) { mx = ex / e; mz = ez / e; want = e > 2.4 ? 1 : 0.42; } if (Math.random() < dt * 0.3) u.slot += (Math.random() - 0.5) * 1.5; }
      } else if (u.lead && u.lead.alive) { const a = u.slot, L = u.lead, sx = L.x - Math.sin(L.yaw + (a - Math.PI) * 0.33) * (2.5 + u.sl), sz = L.z - Math.cos(L.yaw + (a - Math.PI) * 0.33) * (2.5 + u.sl), ex = sx - u.x, ez = sz - u.z, e = Math.hypot(ex, ez); if (e > 1.4) { mx = ex / e; mz = ez / e; want = e > 5 ? 1.45 : e > 2.5 ? 1 : 0.45; face = Math.atan2(mx, mz); } if (e > 70) { this.kill(u); continue; } }
      else if (u.node) { const hx = u.node.x + Math.sin(u.slot * 1) * u.node.r * 0.6 * (0.4 + (u.sl - 2.6) / 2.6 * 0.6), hz = u.node.z + Math.cos(u.slot) * u.node.r * 0.6 * (0.4 + (u.sl - 2.6) / 2.6 * 0.6), ex = hx - u.x, ez = hz - u.z, e = Math.hypot(ex, ez); if (e > 1.5) { mx = ex / e; mz = ez / e; want = e > 8 ? 1 : 0.42; face = Math.atan2(mx, mz); } else face = Math.atan2(u.x - u.node.x, u.z - u.node.z); }
      // Abstand halten
      let px = 0, pz = 0; const cx = (u.x / cell | 0) + 500, cz = (u.z / cell | 0) + 500; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = G.get((cx + i) * 1000 + cz + j); if (l) for (const o of l) { if (o === u || o.air > 0 || o.st === 'die') continue; const dx = u.x - o.x, dz = u.z - o.z, d2 = dx * dx + dz * dz; if (d2 < 0.85 && d2 > 1e-5) { const d = Math.sqrt(d2), k = (0.92 - d) / d; px += dx * k; pz += dz * k; } } }
      if (want) { const v = u.sp * want * (u.lead ? 1.25 : 1); u.x += mx * v * dt; u.z += mz * v * dt; } u.x += clamp(px, -1, 1) * dt * 5; u.z += clamp(pz, -1, 1) * dt * 5;
      f.push(u, 0.4); const y = f.y(u.x, u.z); u.y += (y - u.y) * Math.min(1, dt * 14); u.yaw += angd(want > 0.9 && !g ? Math.atan2(mx, mz) : face, u.yaw) * Math.min(1, dt * 8);
      if (u.st !== 'atk') this.play(u, want > 0.6 ? 'run' : want > 0 ? 'walk' : B.cheer && u.team === B.cheer - 1 ? 'cheer' : 'idle');
    }
    this.arrowsUp(dt, B);
  }
  strike(u, g, B) { const dx = g.x - u.x, dz = g.z - u.z, d = Math.hypot(dx, dz) || 1; if (u.type === 'archer') { const a = this.arrows.find(q => q.t <= 0); if (!a) return; const T_ = Math.max(0.35, d / 24); Object.assign(a, { t: 2.4, x: u.x, y: u.y + 1.45, z: u.z, vx: dx / T_ + (Math.random() - 0.5) * 2, vz: dz / T_ + (Math.random() - 0.5) * 2, vy: 4.9 * T_ + ((g.y || 0) - u.y - 0.4) / T_, team: u.team, at: u.at, v: 0 }); B.net?.put('P', ...[a.x, a.y, a.z, a.vx, a.vy, a.vz].map(v => Math.round(v * 100) / 100)); B.snd('bow', u.x, u.z); return; }
    if (d > u.S.rng + 0.7) return; if (g.hurt) { if (g.alive && (g.air || 0) < 1.6) g.hurt(u.at * 0.8 * (0.85 + Math.random() * 0.3), u.type === 'guard' ? 'blow' : 'flinch', dx / d, dz / d, u.type === 'guard' ? 4 : 1.4, u); } else if (g.alive) { const dead = this.hit(g, 9 + Math.random() * 12, Math.random() < 0.12 ? 'blow' : 'flinch', dx / d, dz / d, 2, null); if (dead && g.st !== 'air') this.set(g, 'die', 0, 'die'); } if (Math.random() < 0.3) B.snd('clash', u.x, u.z, 0.5); }
  arrowsUp(dt, B) { let n = 0; for (const a of this.arrows) { if (a.t <= 0) continue; a.t -= dt; a.vy -= 9.8 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; if (a.y < this.f.y(a.x, a.z) + 0.05) { a.t = 0; continue; } let done = false; for (const f of B.fighters) if (!a.v && f.alive && f.near && f.team !== a.team && Math.hypot(f.x - a.x, f.z - a.z) < 0.6 && a.y > f.y && a.y < f.y + 2.4 + (f.air || 0)) { const l = Math.hypot(a.vx, a.vz) || 1; f.hurt(a.at, 'flinch', a.vx / l, a.vz / l, 0.6, a); done = true; break; } if (done) { a.t = 0; continue; } const l = Math.hypot(a.vx, a.vz); this.e.set(-Math.atan2(a.vy, l), Math.atan2(a.vx, a.vz), 0, 'YXZ'); this.M.compose(this.v.set(a.x, a.y, a.z), this.q.setFromEuler(this.e), this.w.set(1, 1, 1)); this.am.setMatrixAt(n++, this.M); } this.am.count = n; if (n) this.am.instanceMatrix.needsUpdate = true; }
  render(cams, extra) { // Matrizen schreiben, grob ausblenden, was hinter der Kamera liegt
    const n = {}; for (const k of KINDS) n[k] = [0, 0]; let b = 0; const lod = this.Q.lod, E = this.e, M = this.M, me = this.meshes;
    for (const u of this.live) {
      let best = 1e9, vis = false; for (const c of cams) { const dx = u.x - c.x, dz = u.z - c.z, d = Math.hypot(dx, dz); if (d < best) best = d; if (d < 6 || (dx * c.fx + dz * c.fz) / d > c.cos) vis = true; } if (!vis || best > 95) continue;
      const L = best < lod ? 0 : 1, o = me[u.type][L], i = n[u.type][L]; if (i >= o.instanceMatrix.count) continue; n[u.type][L]++;
      const sink = u.st === 'die' && u.t > 1.4 ? (u.t - 1.4) * 0.6 : 0; if (u.air > 0.4) { const k = Math.min(1, (u.air - 0.4) * 1.2); E.set(Math.sin(u.slot) * 0.6 * k, u.yaw + Math.sin(u.slot * 5) * 0.5 * k, Math.sin(u.slot * 3) * 0.75 * k); } else E.set(0, u.yaw, 0); M.compose(this.v.set(u.x, u.y + u.air - sink, u.z), this.q.setFromEuler(E), this.w.set(u.sc, u.sc, u.sc)); M.toArray(o.instanceMatrix.array, i * 16);
      const c = this.A[u.type].an.clips[u.clip] || this.A[u.type].an.clips.idle; let t = u.ft / c.dur; t = c.loop ? t % 1 : Math.min(1, t); o.geometry.attributes.iFrame.array[i * 2] = c.at + t * (c.n - 1); const q = o.geometry.attributes.iTint.array, cl = this.col[u.team]; const fz = u.frz > 0 ? 1 : 0; q[i * 4] = fz ? 0.35 : cl.r * u.tint; q[i * 4 + 1] = fz ? 0.8 : cl.g * u.tint; q[i * 4 + 2] = fz ? 1.15 : cl.b * u.tint; q[i * 4 + 3] = Math.max(u.fl * 0.7, fz * 0.16);
      if (this.blob.visible) { const s = u.sc * (1 - Math.min(0.6, u.air * 0.12)) * (sink ? 0 : 1); M.makeScale(s, 1, s).setPosition(u.x, u.y + 0.05, u.z); this.blob.setMatrixAt(b++, M); }
    }
    for (const k of KINDS) for (let L = 0; L < 2; L++) { const o = me[k][L]; o.count = n[k][L]; o.visible = o.count > 0; if (o.count) { const g = o.geometry.attributes; for (const [a, s] of [[o.instanceMatrix, 16], [g.iFrame, 2], [g.iTint, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, o.count * s); a.needsUpdate = true; } } }
    if (this.blob.visible) { for (const f of extra) { M.makeScale(1.2, 1, 1.2).setPosition(f.x, f.y + 0.06, f.z); this.blob.setMatrixAt(b++, M); } this.blob.count = b; this.blob.instanceMatrix.needsUpdate = true; }
  }
  dispose() { for (const k of KINDS) for (const o of this.meshes[k]) { this.s.remove(o); o.geometry.dispose(); o.material.dispose(); o.customDepthMaterial?.dispose(); o.dispose(); } for (const o of [this.blob, this.am]) { this.s.remove(o); o.geometry.dispose(); o.material.dispose(); o.dispose(); } this.blobT.dispose(); }
}
