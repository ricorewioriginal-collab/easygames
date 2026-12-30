import { edge, top, toWorld, clamp, angDiff, TAU } from './solids.js';
import { R, H } from './player.js';
export const FOES = { // r Radius, h Hoehe, stomp: darf man draufspringen
  hopsa: { r: .42, h: .75, stomp: 1 }, flatter: { r: .38, h: .6, stomp: 1, fly: 1.25 }, dornling: { r: .45, h: .75 }, rollo: { r: .5, h: .8, stomp: 1 },
  spucker: { r: .4, h: .95, stomp: 1 }, zwick: { r: .5, h: .6, stomp: 1 }, glutling: { r: .36, h: .7 }, frosti: { r: .42, h: .75 },
};
export function makeFoe(o, w) { const d = FOES[o.type]; return { ...o, ...d, hx: o.x, hy: o.y, hz: o.z, a: Math.sin(o.x * 7 + o.z * 3) * 3, st: 'idle', tm: 0, stun: 0, dead: 0, vy: 0, vx: 0, vz: 0, ox: 0, oz: 0, ph: (o.x * 1.7 + o.z * .9) % TAU, jy: 0 }; }
export function stepFoe(f, dt, w) {
  const s = w.solids[f.s]; if (!s) return; if (!s.active) { f.hidden = true; return; } f.hidden = false;
  let P = null, D = 1e9; for (const p of w.players) if (!p.out) { const d = Math.hypot(p.x - f.x, p.z - f.z); if (d < D) { D = d; P = p; } }
  if (!P || D > 28) return; const t = w.t; f.tm -= dt; f.stun = Math.max(0, f.stun - dt); const same = Math.abs(P.y - (f.fly ? f.y - f.fly : f.y)) < 2.6;
  f.x += s.dx; f.z += s.dz;
  const gy = top(s, f.x, f.z), aim = Math.atan2(P.x - f.x, P.z - f.z), turn = (a, k) => { f.a += angDiff(a, f.a) * Math.min(1, dt * k); };
  const go = (a, v) => { const nx = f.x + Math.sin(a) * v * dt, nz = f.z + Math.cos(a) * v * dt; if (edge(s, nx, nz).d < -.55 - f.r * .5) { f.x = nx; f.z = nz; return true; } return false; };
  if (f.stun > 0) { if (!f.fly) f.y = gy; else f.y += (gy + .1 - f.y) * Math.min(1, dt * 6); f.st = 'idle'; f.tm = .4; }
  else switch (f.type) {
    case 'hopsa': { f.jy += f.vy * dt; f.vy -= 22 * dt; if (f.jy <= 0) { f.jy = 0; f.vy = 0; if (f.tm <= 0) { f.vy = 5.2; f.tm = .85; f.dir = D < 6 && same ? aim : f.a + 1.4; } } else { turn(f.dir, 8); if (!go(f.dir, 2.1)) f.dir += Math.PI * .7; } f.y = gy + f.jy; break; }
    case 'flatter': { const a = t * .9 + f.ph; const q = toWorld(s, (f.u || 0) + Math.sin(a) * (f.rad || 1.8), (f.v || 0) + Math.cos(a) * (f.rad || 1.8)); f.x = q[0]; f.z = q[1]; turn(a + Math.PI / 2 + s.yaw, 6); f.y = gy + f.fly + Math.sin(t * 2.1 + f.ph) * .55 - .55; break; }
    case 'dornling': { if (f.tm <= 0) { f.dir = f.a + Math.PI * (.6 + .5 * Math.abs(Math.sin(t * 3 + f.ph))); f.tm = 2.4; } turn(f.dir ?? 0, 4); if (!go(f.a, 1.5)) f.tm = Math.min(f.tm, .1); f.y = gy; break; }
    case 'rollo': { f.y = gy; if (f.st === 'idle') { if (D < 7 && same) { f.st = 'ready'; f.tm = .75; w.ev.push({ e: 'alert', o: f }); } else { turn(f.ph + t * .5, 3); go(f.a, .7); } } else if (f.st === 'ready') { turn(aim, 9); if (f.tm <= 0) { f.st = 'run'; f.tm = 1.5; f.dir = f.a; } } else if (f.st === 'run') { if (!go(f.dir, 7.2) || f.tm <= 0) { f.st = 'dizzy'; f.tm = 1.6; } } else if (f.tm <= 0) f.st = 'idle'; break; }
    case 'spucker': { f.y = gy; if (D < 13 && Math.abs(P.y - f.y) < 5) { turn(aim, 5); if (f.tm <= 0) { f.tm = 2.5; f.spit = .3; const v = 6.2; w.shoot({ x: f.x + Math.sin(f.a) * .6, y: f.y + .62, z: f.z + Math.cos(f.a) * .6, vx: Math.sin(f.a) * v, vz: Math.cos(f.a) * v, vy: clamp((P.y + .5 - f.y - .62) / Math.max(1, D / v), -2, 2), kind: 'seed', life: 2.6, r: .24 }); } } else f.tm = Math.max(f.tm, .8); f.spit = Math.max(0, (f.spit || 0) - dt); break; }
    case 'zwick': { f.y = gy; if (D < 8 && same) { turn(aim, 6); const side = f.a + Math.PI / 2 * (f.sd || 1); if (!go(side, 2.8) || f.tm <= 0) { f.sd = -(f.sd || 1); f.tm = 1.3; } go(f.a, .8); } else { turn(f.ph, 2); if (!go(f.a + Math.PI / 2 * (f.sd || 1), 1.3)) f.sd = -(f.sd || 1); } break; }
    case 'glutling': { const c = (t / 2.6 + f.ph) % 1; f.jy = c < .6 ? Math.sin(c / .6 * Math.PI) * 3.4 : -.9; f.y = gy + f.jy; f.a = aim; f.safe = f.jy < -.5; break; }
    case 'frosti': { f.y = gy; if (D < 7 && same) { f.vx += Math.sin(aim) * 7 * dt; f.vz += Math.cos(aim) * 7 * dt; turn(aim, 6); } const v = Math.hypot(f.vx, f.vz), m = 3.6; if (v > m) { f.vx *= m / v; f.vz *= m / v; } f.vx *= 1 - .5 * dt; f.vz *= 1 - .5 * dt; if (v > .05 && !go(Math.atan2(f.vx, f.vz), v)) { f.vx *= -.7; f.vz *= -.7; } break; }
  }
  if (f.stun > 0 || !f.safe) for (const p of w.players) {
    if (p.out || p.fly || f.dead) continue; const dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz); if (d > f.r + R || p.y > f.y + f.h || p.y + H < f.y) continue;
    if (f.stun > 0 || p.dash > 0 && f.type !== 'dornling') { w.kill(f, p); if (p.vy < 0 && !p.on) p.launch(p.pound ? 6 : 9); continue; }
    if (f.stomp && p.vy < -.5 && p.y > f.y + f.h * .35 || p.pound && f.stomp) { w.kill(f, p); p.launch(p.lj ? 12.5 : 9.5); w.ev.push({ e: 'stomp', p, o: f }); continue; }
    if (w.hurt(p, f.type)) { p.vx = dx / (d || 1) * 7; p.vz = dz / (d || 1) * 7; p.vy = 5; p.on = null; }
  }
}
