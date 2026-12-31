/* WUCHTKRONE – Kampfregeln ohne Darstellung (laeuft auch in Node). Ebene (x, z), Kreis-Stoesse, Schubs, Stampfer, Griff und Wurf,
 * Spezialkraefte, Rettungssprung, broeckelnder Ring und Gefahren je Arena. Alles deterministisch ueber M.rng. */
import { FIGUREN, ARENEN, PU, STUFEN, figur } from '../data/daten.js';
export const RINGE = [7, 6.2, 5.4, 4.6, 3.8, 3.1], BRUCH_AB = 16, BRUCH_ALLE = 8, FINALE = BRUCH_AB + BRUCH_ALLE * (RINGE.length - 1) + 6, MIN_R = 1.3;
export const R0 = .62, VMAX = 6.4, DASH_V = 12.8, DASH_CD = 1.15, DASH_T = .2, SLAM_CD = 4, SLAM_AIR = .46, SLAM_R = 2.7, KO_ZEIT = 3, GRIFF_CD = 2.6, HALTEN = .95;
const { hypot, cos, sin, atan2, min, max, abs, PI, exp, floor, sign } = Math, TAU = PI * 2;
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const wi = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

/** o: { players:[{fid,kind:'human'|'cpu',diff,name,team,dev,look,leben,boss}], arena, target, typ, seed, zufall, regeln:[], wellen } */
export function neuesMatch(o) {
  const typ = o.typ || 'ffa';
  return { typ, arena: o.arena || 0, players: o.players.map((p, i) => Object.assign({ i, team: typ === 'ffa' || typ === 'duell' ? i : p.kind === 'human' ? 0 : 1, wins: 0, ko: 0, falls: 0, pushes: 0, slams: 0, stampf: 0, wuerfe: 0, spez: 0, rettung: 0 }, p)), target: o.target || 2, round: 0, zeit: 0, rng: mulberry(o.seed || (Math.random() * 1e9) | 0), done: false, winner: -1, zufall: !!o.zufall, regeln: o.regeln || [], wellen: o.wellen || 0, welle: 0, stufe: o.stufe || 0, pool: o.pool || FIGUREN.slice(0, 6).map(f => f.id) };
}
function kaempfer(M, p, i, x, z) {
  const fd = figur(p.fid); return { i, fid: p.fid, team: p.team, x, z, vx: 0, vz: 0, y: 0, vy: 0, face: atan2(-z, -x), r: R0, m: fd.mass, alive: true, falling: false, leben: p.leben || 0, boss: !!p.boss, gen: 0, wut: 0,
    dashT: 0, dashCd: .9, slamT: 0, slamCd: 2, griffCd: 1.5, griffT: 0, haelt: -1, haltT: 0, vonWem: -1, los: 0, stun: 0, eis: 0, unver: 0, wucht: p.boss ? 40 : 0, sp: null, rett: p.boss ? 0 : 1, hitT: 0, dashBuf: 0, slamBuf: 0, griffBuf: 0, spBuf: 0, pu: { mega: 0, turbo: 0, schild: 0 }, last: { by: -1, t: -9, wurf: false }, place: 0, raus: false, weg: 0, armT: 0, nassT: 0, gr: 1, rettF: 0, durch: null, stark: 0, landet: false, ai: { t: .8 + i * .15, want: null, err: 0, seit: 1 } };
}
export function neueRunde(M) {
  if (M.players.some(p => p.gast)) M.players = M.players.filter(p => !p.gast); M.round++; if (M.zufall && M.round > 1) M.arena = floor(M.rng() * ARENEN.length); const A = ARENEN[M.arena], n = M.players.length, rg = M.regeln, r0 = rg.includes('eng') ? 2 : 0;
  // Teams stehen sich gegenueber
  const ord = M.players.map((_, i) => i).sort((a, b) => M.players[a].team - M.players[b].team || a - b), F = []; ord.forEach((i, k) => { const p = M.players[i], a = PI / 2 + k / n * TAU, d = (n > 4 ? 4.4 : 4) - r0 * .7; F[i] = kaempfer(M, p, i, cos(a) * d, sin(a) * d); });
  const W = { M, A, haz: A.haz, fric: rg.includes('glatt') ? .85 : A.fric, t: 0, fightT: 0, ring: r0, r0, R: RINGE[r0], f: F, pus: [], strikes: [], kugeln: [], wind: { x: 0, z: 0, t: 0, warn: 0 }, tilt: { x: 0, z: 0, a: 0 }, arm: { a: M.rng() * TAU, v: 0 }, flut: null, dreh: 0, drehV: 0, puls: { t: 0, k: 0 }, poller: [], phase: 'count', count: 4, nextPU: 5 + M.rng() * 3, nextHaz: 6, ev: [], winner: -1, order: [], sudden: false, endT: 0, bruchT: 0 };
  if (A.haz === 'poller') for (let k = 0; k < 3; k++) { const a = PI / 2 + PI / 3 + k * TAU / 3; W.poller.push({ x: cos(a) * 2.6, z: sin(a) * 2.6, r: .55, t: 0 }); }
  if (M.typ === 'ansturm') { M.welle = 0; for (const f of F) if (f.team === 1) { f.alive = false; f.warte = true; } W.nextWelle = .5; W.rest = 0; }
  return W;
}
export const lebt = W => W.f.filter(f => f.alive && !f.falling);
const gegner = (W, f) => W.f.filter(q => q !== f && q.alive && !q.falling && q.team !== f.team);
const luft = f => f.slamT > 0 || (f.sp && f.sp.k === 'mond') || f.unver > 0;
const laden = (W, f, n) => { if (!f.alive) return; const v = f.wucht; f.wucht = min(100, f.wucht + n * (W.M.regeln.includes('wucht') ? 3 : 1)); if (v < 100 && f.wucht >= 100) W.ev.push({ k: 'voll', i: f.i }); };

function stoss(W, a, b, jx, jz, art, fest) {   // Stoss auf b (von a). Schild daempft, eigene Leute halb so stark
  if (art === 'bump' || art === 'slamHit') { jx *= .8; jz *= .8; }
  if (luft(b)) return 0; let k = b.pu.schild > 0 ? .25 : 1; if (a && a.team === b.team) k *= .35; if (b.sp && (b.sp.k === 'rutsch' || b.sp.k === 'kreisel')) k *= .12; if (b.sp && b.sp.k === 'wirbel') k *= .4; if (b.boss) k *= .8;
  const m = b.eis > 0 ? b.m * .7 : b.m; b.vx += jx * k / m; b.vz += jz * k / m; const p = hypot(jx, jz) * k; if (p / m > 6 || fest) b.hitT = max(b.hitT, fest || .25);
  if (a && a.team !== b.team) { b.last = { by: a.i, t: W.fightT, wurf: art === 'wurf' }; if (art !== 'bump' || p > 4) { laden(W, a, min(11, p * .75)); laden(W, b, min(6, p * .4)); } }
  if (art !== 'bump' || p > 1.5) W.ev.push({ k: art || 'hit', i: a ? a.i : -1, j: b.i, p, x: b.x, z: b.z }); return p;
}
function welleUm(W, f, R, P, o = {}) {   // Druckwelle um f
  let n = 0; for (const q of W.f) { if (q === f || !q.alive || q.falling || luft(q)) continue; const dx = q.x - f.x, dz = q.z - f.z, d = hypot(dx, dz) || .01; if (d > R + q.r * .5) continue; const p = P * (o.gleich ? 1 : .55 + .45 * (1 - d / R)); if (q.team !== f.team && o.stun) q.stun = max(q.stun, o.stun); loslassen(W, q); stoss(W, f, q, dx / d * p, dz / d * p, o.art || 'slamHit', .35); if (q.team !== f.team) n++; } return n;
}
function loslassen(W, f) { if (f.haelt >= 0) { const q = W.f[f.haelt]; if (q) q.vonWem = -1; f.haelt = -1; f.haltT = 0; } if (f.vonWem >= 0) { const h = W.f[f.vonWem]; if (h) { h.haelt = -1; h.haltT = 0; } f.vonWem = -1; } }
function werfen(W, f) {
  const q = W.f[f.haelt]; f.haelt = -1; f.haltT = 0; f.griffCd = GRIFF_CD; if (!q) return; q.vonWem = -1; const a = f.face, p = 9.8 * Math.sqrt(f.m) * (f.pu.mega > 0 ? 1.1 : 1); q.x = f.x + cos(a) * (f.r + q.r + .05); q.z = f.z + sin(a) * (f.r + q.r + .05); q.vx = q.vz = 0; stoss(W, f, q, cos(a) * p * Math.sqrt(q.m), sin(a) * p * Math.sqrt(q.m), 'wurf', .5); q.stun = max(q.stun, .25); f.vx -= cos(a) * 2; f.vz -= sin(a) * 2; W.M.players[f.i].wuerfe++;
}
const naechster = (W, f, R = 99) => { let b = null, bd = R; for (const q of gegner(W, f)) { const d = hypot(q.x - f.x, q.z - f.z); if (d < bd) { bd = d; b = q; } } return b; };
const einschlag = (W, x, z, t, r, o) => { const d = hypot(x, z), l = W.R - .3; if (d > l) { x *= l / d; z *= l / d; } W.strikes.push(Object.assign({ x, z, t, t0: t, r }, o)); W.ev.push({ k: 'strikeWarn', x, z, art: o?.art }); };

function spezial(W, f) {
  const k = figur(f.fid).sp, P = W.M.players[f.i]; loslassen(W, f); f.wucht = 0; f.unver = 0; W.ev.push({ k: 'spezial', i: f.i, sp: k, x: f.x, z: f.z }); const treffer = n => { if (n > 0) P.spez++; };
  switch (k) {
    case 'beben': f.sp = { k, t: .5, v: 0 }; break;
    case 'mond': f.sp = { k, t: .95 }; f.vy = 15; break;
    case 'zunge': { const q = naechster(W, f, 6.5); f.sp = { k, t: .55, j: q ? q.i : -1, z: 0 }; if (q) { f.face = atan2(q.z - f.z, q.x - f.x); } break; }
    case 'sturm': f.sp = { k, t: 1.1, n: 0, w: 0 }; break;
    case 'rutsch': f.sp = { k, t: 2.1, a: f.face, hit: {} }; break;
    case 'wirbel': f.sp = { k, t: 2.1, hit: {} }; break;
    case 'kranz': f.sp = { k, t: 1.15 }; break;
    case 'frost': { f.sp = { k, t: .5 }; let n = 0; for (const q of gegner(W, f)) { const d = hypot(q.x - f.x, q.z - f.z); if (d < 5 && (d < 1.6 || abs(wi(atan2(q.z - f.z, q.x - f.x), f.face)) < .75) && !luft(q)) { loslassen(W, q); q.eis = q.boss ? .8 : 1.7; q.last = { by: f.i, t: W.fightT }; q.vx += cos(f.face) * 3; q.vz += sin(f.face) * 3; n++; W.ev.push({ k: 'eis', j: q.i }); } } treffer(n); break; }
    case 'eruption': { f.sp = { k, t: .6 }; const g = gegner(W, f); for (let j = 0; j < 6; j++) { const q = g.length ? g[j % g.length] : null, a = W.M.rng() * TAU, d = j < g.length ? .3 : 1.5 + W.M.rng() * 2; einschlag(W, (q ? q.x + q.vx * .3 : 0) + cos(a) * d, (q ? q.z + q.vz * .3 : 0) + sin(a) * d, .7 + j * .13, 1.5, { art: 'glut', by: f.i }); } P.spez++; break; }
    case 'kreisel': f.sp = { k, t: 2.4, a: f.face, hit: {} }; f.vx = cos(f.face) * 10; f.vz = sin(f.face) * 10; break;
    case 'emp': { f.sp = { k, t: .45 }; f.pu.turbo = 5; let n = 0; for (const q of gegner(W, f)) if (hypot(q.x - f.x, q.z - f.z) < 4.8 && !luft(q)) { loslassen(W, q); q.stun = max(q.stun, q.boss ? .6 : 1.25); q.dashCd = max(q.dashCd, 1.4); q.last = { by: f.i, t: W.fightT }; n++; W.ev.push({ k: 'zap', j: q.i, i: f.i, p: 3, x: q.x, z: q.z }); } treffer(n); break; }
    case 'bruellen': f.sp = { k, t: .75 }; break;
  }
}
function spLauf(W, f, u, ix, iz, il, dt) {   // laufende Spezialkraft; true = Bewegung selbst gesteuert
  const s = f.sp, P = W.M.players[f.i], tr = n => { if (n > 0) P.spez++; }; s.t -= dt;
  switch (s.k) {
    case 'beben': f.vx *= .85; f.vz *= .85; if (s.t < .25 && !s.v) { s.v = 1; tr(welleUm(W, f, 4.2, 11.5, { stun: .45, art: 'spHit' })); W.ev.push({ k: 'welle', i: f.i, x: f.x, z: f.z, R: 4.2, gross: 1 }); } break;
    case 'mond': f.y = max(0, f.y + f.vy * dt); f.vy -= 31.6 * dt; f.vx += (ix * 6.5 - f.vx) * min(1, dt * 8); f.vz += (iz * 6.5 - f.vz) * min(1, dt * 8); { const d = hypot(f.x, f.z); if (d > W.R - .5) { f.x *= (W.R - .5) / d; f.z *= (W.R - .5) / d; } } if (s.t <= 0) { f.y = 0; f.vy = 0; f.sp = null; tr(welleUm(W, f, 3.5, 12, { stun: .3, art: 'spHit' })); W.ev.push({ k: 'welle', i: f.i, x: f.x, z: f.z, R: 3.5, gross: 1 }); return true; } return true;
    case 'zunge': f.vx *= .8; f.vz *= .8; if (s.j >= 0) { const q = W.f[s.j]; if (q && q.alive && !q.falling && !luft(q)) { const dx = f.x - q.x, dz = f.z - q.z, d = hypot(dx, dz) || .01; f.face = atan2(-dz, -dx); if (s.t < .4 && !s.z) { s.z = 1; loslassen(W, q); q.vx = q.vz = 0; const p = (8 + d * 1.7) * q.m; stoss(W, f, q, dx / d * p, dz / d * p, 'spHit', .7); q.durch = { i: f.i, t: .8 }; q.stun = max(q.stun, .5); tr(1); } } } break;
    case 'sturm': s.w -= dt; if (s.w <= 0 && s.n < 3) { s.n++; s.w = .34; const q = naechster(W, f, 6); let a = q ? atan2(q.z - f.z, q.x - f.x) : il > .15 ? atan2(iz, ix) : f.face; const ax = f.x + cos(a) * 3, az = f.z + sin(a) * 3; if (hypot(ax, az) > W.R - .2 && !(q && hypot(q.x - f.x, q.z - f.z) < 1.9)) a = atan2(-f.z, -f.x); f.face = a; f.vx = cos(a) * 15; f.vz = sin(a) * 15; f.dashT = .22; f.stark = 1; W.ev.push({ k: 'dash', i: f.i, x: f.x, z: f.z, stark: 1 }); } if (s.t <= 0) f.stark = 0; return f.dashT > 0;
    case 'rutsch': case 'kreisel': {
      if (s.k === 'rutsch') { if (il > .15) s.a += max(-2.6 * dt, min(2.6 * dt, wi(atan2(iz, ix), s.a))); const r = hypot(f.x, f.z), na = atan2(f.z, f.x); if (r > W.R - 1.5 && cos(s.a - na) > 0) { s.a += sign(wi(na + PI, s.a) || 1) * 7 * dt; } f.vx = cos(s.a) * 9.2; f.vz = sin(s.a) * 9.2; f.face = s.a; }
      else { if (il > .15) { f.vx += ix * 26 * dt; f.vz += iz * 26 * dt; } let v = hypot(f.vx, f.vz) || .01; const nx = f.x / (hypot(f.x, f.z) || 1), nz = f.z / (hypot(f.x, f.z) || 1), r = hypot(f.x, f.z); if (r > W.R - .55) { const vn = f.vx * nx + f.vz * nz; if (vn > 0) { f.vx -= 2 * vn * nx; f.vz -= 2 * vn * nz; W.ev.push({ k: 'prall', x: f.x, z: f.z, i: f.i }); } f.x = nx * (W.R - .56); f.z = nz * (W.R - .56); } f.vx *= 10.5 / v; f.vz *= 10.5 / v; }
      for (const q of gegner(W, f)) { s.hit[q.i] = (s.hit[q.i] || 0) - dt; const dx = q.x - f.x, dz = q.z - f.z, d = hypot(dx, dz) || .01; if (d < f.r + q.r + .12 && s.hit[q.i] <= 0 && !luft(q)) { s.hit[q.i] = .4; loslassen(W, q); const p = 9.5 * Math.sqrt(q.m); stoss(W, f, q, (dx / d * .75 + f.vx / 10 * .5) * p, (dz / d * .75 + f.vz / 10 * .5) * p, 'spHit', .35); tr(1); } }
      if (s.t <= 0) { f.vx *= .3; f.vz *= .3; f.sp = null; } return true; }
    case 'wirbel': for (const q of gegner(W, f)) { s.hit[q.i] = (s.hit[q.i] || 0) - dt; const dx = q.x - f.x, dz = q.z - f.z, d = hypot(dx, dz) || .01; if (d < f.r + q.r + .45 && s.hit[q.i] <= 0 && !luft(q)) { s.hit[q.i] = .45; loslassen(W, q); const p = 10.5 * Math.sqrt(q.m); stoss(W, f, q, dx / d * p, dz / d * p, 'spHit', .35); tr(1); } } break;
    case 'kranz': f.vx *= .85; f.vz *= .85; if (s.t > .3) { for (const q of gegner(W, f)) { const dx = f.x - q.x, dz = f.z - q.z, d = hypot(dx, dz) || .01; if (d < 6 && d > 1.3 && !luft(q)) { q.vx += dx / d * 42 * dt / Math.sqrt(q.m); q.vz += dz / d * 42 * dt / Math.sqrt(q.m); q.hitT = max(q.hitT, .1); q.last = { by: f.i, t: W.fightT }; } } } else if (!s.v) { s.v = 1; tr(welleUm(W, f, 3.6, 13, { stun: .3, art: 'spHit' })); W.ev.push({ k: 'welle', i: f.i, x: f.x, z: f.z, R: 3.6, gross: 1 }); } break;
    case 'bruellen': f.vx *= .85; f.vz *= .85; if (s.t < .4 && !s.v) { s.v = 1; let n = 0; for (const q of gegner(W, f)) { if (luft(q)) continue; const dx = q.x - f.x, dz = q.z - f.z, d = hypot(dx, dz) || .01, rr = hypot(q.x, q.z) || 1, ax = dx / d * .6 + q.x / rr * .4, az = dz / d * .6 + q.z / rr * .4, l = hypot(ax, az) || 1; loslassen(W, q); q.stun = max(q.stun, .4); stoss(W, f, q, ax / l * 9.5 * Math.sqrt(q.m), az / l * 9.5 * Math.sqrt(q.m), 'spHit', .5); n++; } tr(n); W.ev.push({ k: 'welle', i: f.i, x: f.x, z: f.z, R: 9, gross: 2 }); } break;
    default: f.vx *= .85; f.vz *= .85;
  }
  if (s.t <= 0) { f.sp = null; f.stark = 0; } return false;
}
function gefahren(W, dt) {
  const M = W.M, rng = M.rng, T = W.fightT, L = lebt(W), opfer = () => L[floor(rng() * L.length)];
  switch (W.haz) {
    case 'wind': { const w = W.wind; if (w.t > 0) { w.t -= dt; if (w.t <= 0) { w.x = w.z = 0; W.nextHaz = 5 + rng() * 4; } } else if (w.warn > 0) { w.warn -= dt; if (w.warn <= 0) { w.t = 2.6; W.ev.push({ k: 'wind' }); } } else if ((W.nextHaz -= dt) <= 0) { const a = rng() * TAU; w.x = cos(a); w.z = sin(a); w.warn = 1.3; W.ev.push({ k: 'windWarn', x: w.x, z: w.z }); W.nextHaz = 99; } break; }
    case 'geysir': case 'blitz': case 'puls': if ((W.nextHaz -= dt) <= 0) { const n = 1 + min(3, floor(T / 20)), bl = W.haz === 'blitz'; for (let k = 0; k < n; k++) { const f = opfer(), a = rng() * TAU, d = rng() * 1.2; einschlag(W, f ? f.x + cos(a) * d : 0, f ? f.z + sin(a) * d : 0, bl ? .95 : 1.25, bl ? 1.45 : 1.75, { art: { geysir: 'glut', blitz: 'blitz', puls: 'stern' }[W.haz] }); } W.nextHaz = (bl ? 2.1 : W.haz === 'puls' ? 5 : 3.2) + rng() * 2.2 - min(1.1, T / 60); }
      if (W.haz === 'puls') { const p = W.puls; p.t += dt; const c = p.t % 9, k = c < 5 ? 0 : c < 6.6 ? -1 : c < 7.2 ? 0 : c < 8.2 ? 1 : 0; if (k !== p.k) { p.k = k; if (k) W.ev.push({ k: 'puls', r: k }); } } break;
    case 'lawine': if ((W.nextHaz -= dt) <= 0) { const n = 1 + min(2, floor(T / 22)); const a = rng() * TAU; for (let k = 0; k < n; k++) { const f = opfer(), s = n > 1 ? (k - (n - 1) / 2) * 3.4 : f ? -f.x * sin(a) + f.z * cos(a) : 0; W.kugeln.push({ a, s: max(-W.R + 1, min(W.R - 1, s)), d: -15, w: 1.3, r: 1.05 }); } W.ev.push({ k: 'lawineWarn', a }); W.nextHaz = 5.2 + rng() * 2; }
      for (const q of W.kugeln) { if (q.w > 0) { q.w -= dt; if (q.w <= 0) W.ev.push({ k: 'lawine' }); continue; } q.d += 9.5 * dt; q.x = cos(q.a) * q.d - sin(q.a) * q.s; q.z = sin(q.a) * q.d + cos(q.a) * q.s; for (const f of L) { const dx = f.x - q.x, dz = f.z - q.z, d = hypot(dx, dz) || .01; if (d < q.r + f.r * .8 && !luft(f) && !(q['h' + f.i] > T)) { q['h' + f.i] = T + .6; loslassen(W, f); stoss(W, null, f, (cos(q.a) * .8 + dx / d * .5) * 11, (sin(q.a) * .8 + dz / d * .5) * 11, 'zap', .3); f.stun = .3; } } } W.kugeln = W.kugeln.filter(q => q.d < 17); break;
    case 'hammer': { const m = W.arm; if (T > 4) m.v += (min(1.9, .75 + T * .018) - m.v) * dt * .8; const va = m.a; m.a += m.v * dt; m.on = m.v > .3; if (m.on && floor(va / PI) !== floor(m.a / PI)) W.ev.push({ k: 'schwung' }); if (m.on) for (const f of L) { if (luft(f) || f.y > .4 || f.armT > T) continue; const r = hypot(f.x, f.z); if (r < .9) continue; for (const o of [0, PI]) { const w = wi(atan2(f.z, f.x), m.a + o), dd = abs(w) * r; if (dd < .42 + f.r * .6 && r < 7.6) { f.armT = T + .7; const tx = -f.z / r, tz = f.x / r; loslassen(W, f); stoss(W, null, f, (tx * .9 + f.x / r * .35) * (5 + r * .75), (tz * .9 + f.z / r * .35) * (5 + r * .75), 'zap', .3); f.stun = .2; } } } break; }
    case 'welle': if (!W.flut && (W.nextHaz -= dt) <= 0) { const a = rng() * TAU; W.flut = { a, d: -13, w: 1.4 }; W.ev.push({ k: 'flutWarn', x: cos(a), z: sin(a) }); } if (W.flut) { const q = W.flut; if (q.w > 0) { q.w -= dt; if (q.w <= 0) W.ev.push({ k: 'flut' }); } else { q.d += 7.2 * dt; const c = cos(q.a), s = sin(q.a); for (const f of L) { const e = f.x * c + f.z * s - q.d; if (e > -.7 && e < .9 && !luft(f)) { const k = f.pu.schild > 0 ? .3 : 1; f.vx += c * 46 * dt * k / Math.sqrt(f.m); f.vz += s * 46 * dt * k / Math.sqrt(f.m); f.hitT = max(f.hitT, .12); if (!(f.nassT > T)) { f.nassT = T + 1; loslassen(W, f); W.ev.push({ k: 'platsch', x: f.x, z: f.z, j: f.i }); } } } if (q.d > 13) { W.flut = null; W.nextHaz = 5 + rng() * 3 - min(2, T / 30); } } } break;
    case 'dreh': { if ((W.nextHaz -= dt) <= 0) { W.drehZ = (W.drehZ || 0) > 0 ? -1 : 1; W.drehZ *= min(1.15, .5 + T * .012); W.nextHaz = 7 + rng() * 3; W.ev.push({ k: 'dreh', r: W.drehZ }); } W.drehV += ((W.drehZ || 0) - W.drehV) * dt * 1.2; const a = W.drehV * dt, c = cos(a), s = sin(a); W.dreh += a; for (const f of L) { if (luft(f)) continue; const x = f.x * c - f.z * s, z = f.x * s + f.z * c; f.x = x; f.z = z; f.face += a; const r = hypot(x, z); if (r > .5) { const k = abs(W.drehV) * 2.1 * dt * r / 5; f.x += x / r * k * .5; f.z += z / r * k * .5; } } for (const p of W.pus) { const x = p.x * c - p.z * s; p.z = p.x * s + p.z * c; p.x = x; } break; }
    case 'tilt': { const q = W.tilt; q.a += dt * (.55 + T * .004); const k = min(1, .35 + T / 40); q.x = cos(q.a) * k; q.z = sin(q.a * .73) * k; break; }
  }
  for (const s of W.strikes) { s.t -= dt; if (s.t <= 0 && !s.done) { s.done = true; W.ev.push({ k: 'strike', x: s.x, z: s.z, art: s.art, r: s.r }); const by = s.by != null ? W.f[s.by] : null; for (const f of W.f) { if (!f.alive || f.falling || f === by || luft(f)) continue; const dx = f.x - s.x, dz = f.z - s.z, d = hypot(dx, dz); if (d < s.r + f.r * .3) { const p = 7 + 6 * max(0, 1 - d / s.r), nx = d > .05 ? dx / d : cos(f.face), nz = d > .05 ? dz / d : sin(f.face); f.stun = max(f.stun, .4); loslassen(W, f); stoss(W, by, f, nx * p, nz * p, 'zap', .3); } } } } W.strikes = W.strikes.filter(s => s.t > -.6);
}
function welleStart(W) {   // naechste Gegnerwelle im Ansturm
  const M = W.M, rng = M.rng; M.welle++; const slots = W.f.filter(f => f.team === 1), n = min(slots.length, 1 + floor((M.welle + 1) / 2)); W.ring = W.r0; W.R = RINGE[W.r0]; W.warnRing = 0; W.bruchT = 0; W.sudden = false; W.rest = n + floor(M.welle / 2); W.ev.push({ k: 'welleNeu', n: M.welle, von: M.wellen }); for (let k = 0; k < n; k++) nachschub(W, slots[k], k * .35);
  if (M.welle > 1) for (const f of W.f) if (f.team === 0 && !f.alive && f.leben > 0) auferstehen(W, f);
}
function nachschub(W, f, warte = 0) { if (W.rest <= 0) return; W.rest--; const M = W.M, a = M.rng() * TAU, d = min(3.8, W.R - 1.4), p = M.players[f.i]; p.fid = M.pool[floor(M.rng() * M.pool.length)]; p.diff = min(3, max(0, M.stufe + (M.welle > 4 ? 1 : 0) + (M.rng() < .25 ? 1 : 0) - (M.rng() < .3 ? 1 : 0))); const g = f.gen + 1; Object.assign(f, kaempfer(M, p, f.i, cos(a) * d, sin(a) * d), { gen: g, y: 9 + warte * 12, landet: true, warte: false, dashCd: 1.2, unver: 1.1 }); W.ev.push({ k: 'neu', i: f.i }); }
function auferstehen(W, f) { const g = f.gen, l = f.leben, w = f.wucht, wut = f.wut; Object.assign(f, kaempfer(W.M, W.M.players[f.i], f.i, 0, 0), { gen: g, leben: l, wucht: f.boss ? 100 : max(30, w), wut, y: 11, landet: true, unver: f.boss ? 1.3 : 2.2 }); W.ev.push({ k: 'zurueck', i: f.i }); }

/** Zuschauer springt als zusaetzlicher Ringer in den Ring (nur fuer diese Runde) */
export function einwurf(W, name) {
  const M = W.M; if (W.phase !== 'fight' || M.players.length >= 10 || M.players.filter(p => p.gast).length >= 3) return null; const i = M.players.length, team = M.typ === 'ansturm' || M.typ === 'boss' ? 1 : 50 + i, a = M.rng() * TAU, d = max(0, W.R - 2.5) * M.rng(), p = { i, team, gast: true, name, fid: FIGUREN[floor(M.rng() * FIGUREN.length)].id, kind: 'cpu', diff: 1, wins: 0, ko: 0, falls: 0, pushes: 0, slams: 0, stampf: 0, wuerfe: 0, spez: 0, rettung: 0 };
  M.players.push(p); const f = Object.assign(kaempfer(M, p, i, cos(a) * d, sin(a) * d), { y: 10, landet: true, unver: 1, rett: 0 }); W.f.push(f); W.ev.push({ k: 'neu', i }); return f;
}
/** Ein Zeitschritt. inp[i] = { x, z, dash, slam, griff, spez } (Aktionen = in diesem Schritt gedrueckt) */
export function schritt(W, inp, dt) {
  const M = W.M, rng = M.rng, rg = M.regeln; W.t += dt;
  if (W.phase === 'count') { const c = Math.ceil(3 - W.t); if (c !== W.count && c <= 3) { W.count = c; W.ev.push({ k: c > 0 ? 'beep' : 'go', n: c }); } if (W.t >= 3) { W.phase = 'fight'; W.t = 0; } else return W; }
  if (W.phase === 'end') { W.endT += dt; for (const f of W.f) if (f.falling && f.alive) fall(W, f, dt); return W; }
  W.fightT += dt; W.bruchT += dt; const T = W.fightT, B = W.bruchT, nR = RINGE.length - 1;
  if (M.typ === 'ansturm') { if (W.nextWelle > 0 && (W.nextWelle -= dt) <= 0) welleStart(W); }
  // Ring broeckelt (im Ansturm und gegen Bosse gemaechlicher)
  const lang = M.typ === 'ansturm' || M.typ === 'boss' ? 1.9 : 1, ab = BRUCH_AB * lang, je = BRUCH_ALLE * lang, soll = B < ab ? W.r0 : min(nR - (lang > 1 ? 1 : 0), W.r0 + 1 + floor((B - ab) / je)); if (W.ring < nR - (lang > 1 ? 1 : 0) && B > ab + (W.ring - W.r0) * je - 2.5 && W.warnRing !== W.ring + 1) { W.warnRing = W.ring + 1; W.ev.push({ k: 'ringWarn', ring: W.ring + 1 }); } if (soll > W.ring) { W.ring = soll; W.R = RINGE[soll]; W.ev.push({ k: 'ring', ring: soll }); }
  const fin = FINALE - W.r0 * BRUCH_ALLE; if (lang === 1 && B > fin) { if (!W.sudden) { W.sudden = true; W.ev.push({ k: 'sudden' }); } W.R = max(MIN_R, RINGE[nR] - (B - fin) * .09); }
  gefahren(W, dt);
  if ((W.nextPU -= dt) <= 0 && W.pus.length < (rg.includes('regen') ? 4 : 2)) { const ty = Object.keys(PU), a = rng() * TAU, d = rng() * max(.5, W.R - 1.4); W.pus.push({ type: ty[floor(rng() * ty.length)], x: cos(a) * d, z: sin(a) * d, t: 0, id: (W.puN = (W.puN || 0) + 1) }); W.ev.push({ k: 'puSpawn' }); W.nextPU = rg.includes('regen') ? 1.6 : 6 + rng() * 4; }
  for (const p of W.pus) { p.t += dt; if (hypot(p.x, p.z) > W.R - .4) p.gone = true; }
  for (const f of W.f) {
    if (!f.alive) { if (f.leben > 0 && !f.warte && (f.boss || M.typ === 'boss' || M.typ === 'ansturm' && f.team === 0)) { f.weg = (f.weg || 0) + dt; if (f.weg > 1.1) auferstehen(W, f); } continue; }
    const fd = figur(f.fid), u = inp[f.i] || {}, mega = f.pu.mega > 0, turbo = f.pu.turbo > 0 || rg.includes('turbo'), gr = f.boss ? 1.5 : rg.includes('riesen') ? 1.3 : f.klein || rg.includes('zwerge') ? .78 : 1;
    for (const k in f.pu) if (f.pu[k] > 0) f.pu[k] = max(0, f.pu[k] - dt);
    f.gr = gr * (mega ? 1.38 : 1); f.r = R0 * f.gr; f.m = fd.mass * (mega ? 2.2 : 1) * (f.boss ? 1.9 : rg.includes('riesen') ? 1.6 : rg.includes('zwerge') ? .7 : 1);
    if (f.landet) { f.y = max(0, f.y - 14 * dt); f.unver = max(0, f.unver - dt * .5); if (f.y <= 0) { f.landet = false; f.unver = min(f.unver, .8); W.ev.push({ k: 'landung', i: f.i, x: f.x, z: f.z }); if (f.boss) { f.unver = 0; welleUm(W, f, 3.4, 8); W.ev.push({ k: 'welle', i: f.i, x: f.x, z: f.z, R: 3.4 }); } } continue; }
    if (f.falling) { // Rettungssprung: kurz nach dem Rand noch einmal hoch
      if (f.rett > 0 && f.y > -1.7 && (u.slam || f.slamBuf > 0) && hypot(f.x, f.z) < W.R + 1.9 && f.eis <= 0) { f.rett--; f.falling = false; f.y = max(f.y, -.4); const d = hypot(f.x, f.z) || 1; f.slamT = .5; f.vy = 8.5; f.vx = -f.x / d * 6; f.vz = -f.z / d * 6; f.rettF = .5; f.slamCd = SLAM_CD; f.slamBuf = 0; M.players[f.i].rettung++; W.ev.push({ k: 'rettung', i: f.i, x: f.x, z: f.z }); } else { fall(W, f, dt); continue; } }
    f.unver = max(0, f.unver - dt); f.dashCd = max(0, f.dashCd - dt); f.slamCd = max(0, f.slamCd - dt); f.griffCd = max(0, f.griffCd - dt); f.stun = max(0, f.stun - dt); f.eis = max(0, f.eis - dt); f.hitT = max(0, f.hitT - dt); laden(W, f, dt * (f.boss ? 5 + f.wut * 2 : 1.6)); if (f.durch) { f.durch.t -= dt; if (f.durch.t <= 0) f.durch = null; }
    let ix = +u.x || 0, iz = +u.z || 0, il = hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; il = 1; } if (f.stun > 0) { ix *= .2; iz *= .2; } if (f.eis > 0) { ix = iz = 0; }
    const frei = f.stun <= 0 && f.eis <= 0; if (il > .15 && frei && f.vonWem < 0 && !(f.sp && f.sp.k === 'kreisel')) f.face = f.haelt >= 0 ? f.face + max(-5 * dt, min(5 * dt, wi(atan2(iz, ix), f.face))) : atan2(iz, ix);
    const buf = (k, on, t) => { f[k] = on ? t : max(0, f[k] - dt); }; buf('dashBuf', u.dash, .3); buf('slamBuf', u.slam, .25); buf('griffBuf', u.griff, .2); buf('spBuf', u.spez, .25);
    // Festgehalten: mit Schubs losreissen
    if (f.vonWem >= 0) { const h = W.f[f.vonWem]; if (!h || h.haelt !== f.i || !h.alive || h.falling) { f.vonWem = -1; } else { if (u.dash || u.slam || u.griff) { f.los += 1; W.ev.push({ k: 'zappel', i: f.i }); } if (f.los >= 4) { loslassen(W, f); f.los = 0; h.stun = .35; h.griffCd = GRIFF_CD; const a = h.face; stoss(W, f, h, -cos(a) * 5, -sin(a) * 5, 'hit'); f.vx = cos(a) * 3; f.vz = sin(a) * 3; W.ev.push({ k: 'frei', i: f.i }); } else { const d = h.r + f.r * .9; f.x += (h.x + cos(h.face) * d - f.x) * min(1, dt * 20); f.z += (h.z + sin(h.face) * d - f.z) * min(1, dt * 20); f.vx = h.vx; f.vz = h.vz; f.face = h.face + PI; f.dashBuf = f.slamBuf = f.griffBuf = f.spBuf = 0; continue; } } }
    if (f.spBuf > 0 && f.wucht >= 100 && frei && f.slamT <= 0 && !f.sp) { f.spBuf = 0; spezial(W, f); }
    if (f.haelt >= 0) { f.haltT -= dt; if (f.haltT <= 0 || (f.haltT < HALTEN - .16 && (f.griffBuf > 0 || f.dashBuf > 0))) { f.griffBuf = f.dashBuf = 0; werfen(W, f); } }
    if (f.dashBuf > 0 && f.dashCd <= 0 && f.slamT <= 0 && frei && !f.sp) { f.dashBuf = 0; const a = il > .15 ? atan2(iz, ix) : f.face, v = DASH_V * fd.dash * (turbo ? 1.15 : 1) * (f.boss ? .9 : 1); f.vx = cos(a) * v; f.vz = sin(a) * v; f.face = a; f.dashT = DASH_T; f.griffT = 0; f.dashCd = turbo ? .4 : DASH_CD; M.players[f.i].pushes++; W.ev.push({ k: 'dash', i: f.i, x: f.x, z: f.z }); }
    if (f.griffBuf > 0 && f.griffCd <= 0 && f.slamT <= 0 && frei && !f.sp && f.haelt < 0 && f.dashT <= 0) { f.griffBuf = 0; f.griffT = .24; f.griffCd = 1.1; const a = f.face; f.vx = cos(a) * 7.5; f.vz = sin(a) * 7.5; W.ev.push({ k: 'griff', i: f.i }); }
    if (f.griffT > 0) { f.griffT -= dt; for (const q of gegner(W, f)) { const dx = q.x - f.x, dz = q.z - f.z, d = hypot(dx, dz); if (d < f.r + q.r + .3 && abs(wi(atan2(dz, dx), f.face)) < 1 && !luft(q) && q.vonWem < 0 && !q.landet) { f.griffT = 0; if (q.dashT > 0 || (q.sp && ['rutsch', 'kreisel', 'wirbel'].includes(q.sp.k))) { stoss(W, q, f, -dx / d * 8, -dz / d * 8, 'bump', .25); f.griffCd = GRIFF_CD; break; } loslassen(W, q); f.haelt = q.i; f.haltT = q.boss ? .5 : HALTEN; q.vonWem = f.i; q.los = 0; q.sp = null; q.last = { by: f.i, t: T }; W.ev.push({ k: 'gepackt', i: f.i, j: q.i }); break; } } }
    if (f.slamBuf > 0 && f.slamCd <= 0 && f.slamT <= 0 && frei && !f.sp && f.haelt < 0) { f.slamBuf = 0; f.slamT = SLAM_AIR; f.vy = 9; f.slamCd = SLAM_CD; W.ev.push({ k: 'jump', i: f.i }); }
    if (f.slamT > 0) { const g = f.rettF ? 17 : 9 / (SLAM_AIR / 2); f.slamT -= dt; f.y = max(f.rettF ? -.4 : 0, f.y + f.vy * dt); f.vy -= g * dt; if (f.slamT <= 0) { f.y = 0; f.vy = 0; f.rettF = 0; if (hypot(f.x, f.z) < W.R) { const n = welleUm(W, f, SLAM_R * (mega ? 1.25 : 1) * (f.boss ? 1.25 : 1), 7.5, { stun: .18 }); M.players[f.i].slams++; M.players[f.i].stampf += n; W.ev.push({ k: 'slam', i: f.i, x: f.x, z: f.z }); } } }
    let selbst = false; if (f.sp) selbst = spLauf(W, f, u, ix, iz, il, dt);
    if (f.dashT > 0) { f.dashT -= dt; f.vx *= exp(-1.5 * dt); f.vz *= exp(-1.5 * dt); if (f.dashT <= 0 && f.stark) { f.vx *= .4; f.vz *= .4; } }
    else if (!selbst && !(f.sp && !['wirbel', 'sturm'].includes(f.sp.k)) && !(f.griffT > 0)) {
      const vm = VMAX * fd.spd * (turbo ? 1.3 : 1) * (f.boss ? .82 : 1) * (f.haelt >= 0 ? .55 : 1) * (rg.includes('zwerge') ? 1.1 : 1); let tx = ix * vm, tz = iz * vm; if (f.rettF) { tx = f.vx; tz = f.vz; }
      if (W.wind.t > 0) { tx += W.wind.x * 2.6 / f.m; tz += W.wind.z * 2.6 / f.m; } if (W.haz === 'tilt') { tx += W.tilt.x * 2.2; tz += W.tilt.z * 2.2; } if (W.haz === 'puls' && W.puls.k) { const r = hypot(f.x, f.z) || 1, q = W.puls.k * (W.puls.k < 0 ? 2.6 : 3.4); tx += f.x / r * q; tz += f.z / r * q; }
      const eis = W.fric < 1.5, ctrl = (f.eis > 0 ? .06 : f.hitT > 0 || f.stun > 0 ? .4 : 1) * (eis ? .45 : 1), dx = tx - f.vx, dz = tz - f.vz, dl = hypot(dx, dz), mx = 50 * ctrl * dt;
      if (dl > mx) { f.vx += dx / dl * mx; f.vz += dz / dl * mx; } else { f.vx = tx; f.vz = tz; } if (f.hitT > 0) { const d = exp(-max(1.4, W.fric * 1.25) * dt); f.vx *= d; f.vz *= d; }
    }
    f.x += f.vx * dt; f.z += f.vz * dt;
    if (f.slamT <= 0 && !(f.sp && f.sp.k === 'mond')) for (const p of W.poller) { const dx = f.x - p.x, dz = f.z - p.z, d = hypot(dx, dz) || .01; if (d < p.r + f.r) { const nx = dx / d, nz = dz / d, vn = f.vx * nx + f.vz * nz; f.x = p.x + nx * (p.r + f.r); f.z = p.z + nz * (p.r + f.r); if (vn < -2.2) { p.t = .5; loslassen(W, f); const v = min(13, -vn * 1.15 + 3.5); f.vx += nx * (v - vn); f.vz += nz * (v - vn); f.dashT = 0; f.hitT = .3; W.ev.push({ k: 'gong', x: p.x, z: p.z, j: f.i, p: v }); } else if (vn < 0) { f.vx -= vn * nx; f.vz -= vn * nz; } } }
  }
  for (const p of W.poller) p.t = max(0, p.t - dt);
  // Stoesse zwischen Kaempfern
  const L = W.f.filter(f => f.alive && !f.falling && !f.landet && f.vonWem < 0);
  for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
    const p = L[a], q = L[b]; if (luft(p) || luft(q) || p.haelt === q.i || q.haelt === p.i || (p.durch && p.durch.i === q.i) || (q.durch && q.durch.i === p.i)) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz), rr = p.r + q.r; if (d >= rr || d < 1e-6) continue;
    const nx = dx / d, nz = dz / d, ov = rr - d, im = 1 / p.m + 1 / q.m; p.x -= nx * ov * (1 / p.m) / im; p.z -= nz * ov * (1 / p.m) / im; q.x += nx * ov * (1 / q.m) / im; q.z += nz * ov * (1 / q.m) / im; const vr = (q.vx - p.vx) * nx + (q.vz - p.vz) * nz; if (vr > 0) continue;
    const j = -vr / im, pa = p.dashT > 0, qa = q.dashT > 0, jq = (j + (pa ? .9 + (p.stark ? 3 : 0) : 0)) * (qa && !pa ? .35 : 1), jp = (j + (qa ? .9 + (q.stark ? 3 : 0) : 0)) * (pa && !qa ? .35 : 1); if (pa && !qa) loslassen(W, q); if (qa && !pa) loslassen(W, p);
    stoss(W, p, q, nx * jq, nz * jq, 'bump'); stoss(W, q, p, -nx * jp, -nz * jp, 'bump'); if (pa) { p.vx *= .35; p.vz *= .35; p.dashT = 0; } if (qa) { q.vx *= .35; q.vz *= .35; q.dashT = 0; } if (p.stark && pa) M.players[p.i].spez++; if (q.stark && qa) M.players[q.i].spez++;
    if (j > 1) W.ev.push({ k: 'clash', i: p.i, j: q.i, p: j, x: p.x + nx * p.r, z: p.z + nz * p.r, voll: pa && qa });
  }
  // Power-ups einsammeln, Rand pruefen
  for (const f of W.f) { if (!f.alive || f.falling || f.landet) continue;
    if (!luft(f)) for (const p of W.pus) if (!p.gone && hypot(p.x - f.x, p.z - f.z) < f.r + .5) { p.gone = true; W.ev.push({ k: 'pu', i: f.i, type: p.type, x: p.x, z: p.z }); if (p.type === 'welle') { welleUm(W, f, 3.6, 10.5, { stun: .2 }); W.ev.push({ k: 'welle', i: f.i, x: f.x, z: f.z, R: 3.6 }); } else if (p.type === 'wucht') laden(W, f, 100); else f.pu[p.type] = PU[p.type].dur; }
    if (hypot(f.x, f.z) > W.R && !luft(f) ) { if (f.boss && f.sp) continue; f.falling = true; loslassen(W, f); f.vy = 0; f.sp = null; f.stark = 0; f.dashT = 0; W.ev.push({ k: 'kante', i: f.i, x: f.x, z: f.z }); }
  }
  W.pus = W.pus.filter(p => !p.gone); pruefeEnde(W); return W;
}
function fall(W, f, dt) {
  f.vy -= 24 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.z += f.vz * dt; const r = hypot(f.x, f.z); if (r < W.R + f.r * .9) { f.x += f.x / (r || 1) * dt * 3; f.z += f.z / (r || 1) * dt * 3; }
  if (!f.raus && (f.y < -1.75 || W.phase === 'end')) { f.raus = true; const P = W.M.players[f.i]; P.falls++; let by = -1; if (f.last.by >= 0 && W.fightT - f.last.t < KO_ZEIT && f.last.by !== f.i) { by = f.last.by; W.M.players[by].ko++; laden(W, W.f[by], 30); } W.order.push(f.i); W.ev.push({ k: 'fall', i: f.i, by, x: f.x, z: f.z, wurf: f.last.wurf, leben: f.leben - 1 }); if (f.leben > 0) { f.leben--; f.wut++; } }
  if (f.y < -15) { f.alive = false; f.weg = 0; }
}
const drin = f => (f.alive && !f.raus) || f.leben > 0;
function pruefeEnde(W) {
  const M = W.M; if (M.typ === 'ansturm') { if (!W.f.some(f => f.team === 0 && drin(f))) return ende(W, 1); const feind = W.f.filter(f => f.team === 1 && f.alive && !f.raus); if (!(W.nextWelle > 0)) { const frei = W.f.find(f => f.team === 1 && (!f.alive || f.raus && f.y < -9)); if (W.rest > 0 && frei && feind.length < 1 + floor((M.welle + 1) / 2)) nachschub(W, frei); else if (!feind.length && W.rest <= 0) { if (M.wellen && M.welle >= M.wellen) return ende(W, 0); W.nextWelle = 1.8; W.ev.push({ k: 'welleWeg', n: M.welle }); } } return; }
  const T = new Set(W.f.filter(f => drin(f) && !M.players[f.i].gast).map(f => f.team)); if (T.size <= 1) ende(W, T.size ? [...T][0] : -1);
}
function ende(W, team) {
  const M = W.M; W.phase = 'end'; W.endT = 0; W.winner = team; M.zeit += W.fightT; const o = W.order; W.f.forEach(f => { f.place = f.team === team ? 1 : 2 + max(0, o.length - 1 - o.lastIndexOf(f.i)); });
  if (team >= 0) for (const p of M.players) if (p.team === team) p.wins++; const s = M.players.find(p => p.team === team);
  if (M.typ === 'boss' || M.typ === 'ansturm' || (s && s.wins >= M.target)) { M.done = true; M.winner = team; } W.ev.push({ k: 'roundEnd', team });
}

/** Computer-Gegner */
export function ki(W, i, lvl) {
  const f = W.f[i], D = STUFEN[lvl ?? 1], rng = W.M.rng, m = f.ai, out = { x: 0, z: 0, dash: false, slam: false, griff: false, spez: false }; if (!f || !f.alive || W.phase !== 'fight' || f.landet) return out;
  if (f.falling) { if (f.rett > 0 && !m.rettW) { m.rettW = rng() < D.rett ? 1 : 2; } if (m.rettW === 1 && f.y < -.35 && hypot(f.x, f.z) < W.R + 1.6) out.slam = true; return out; } m.rettW = 0;
  if (f.vonWem >= 0) { if (rng() < .02 + D.agg * .085) out.dash = true; return out; }
  const G = gegner(W, f), r = hypot(f.x, f.z), dt = 1 / 60; m.t -= dt; let dang = r > W.R - D.edge * 1.05, sx = 0, sz = 0; const meid = (x, z, R, k = 1) => { const dx = f.x - x, dz = f.z - z, d = hypot(dx, dz) || .01; if (d < R) { sx += dx / d * k * (R - d + .6) * 2; sz += dz / d * k * (R - d + .6) * 2; return true; } };
  if (f.haelt >= 0) { const a = atan2(f.z, f.x); out.x = cos(a); out.z = sin(a); if (abs(wi(f.face, a)) < .4 && (r > W.R - 2.6 || f.haltT < .25)) out.griff = true; return out; }
  for (const s of W.strikes) if (!s.done && (s.by !== i)) meid(s.x, s.z, s.r + .5, 1.5);
  if (W.haz === 'lawine') for (const q of W.kugeln) { if (q.d > 8) continue; const s = -f.x * sin(q.a) + f.z * cos(q.a), e = s - q.s; if (abs(e) < 1.9) { const v = (e || .1) > 0 ? 1 : -1; let k = v; if (abs(s + v * 2) > W.R - .8) k = -v; sx += -sin(q.a) * k * 3; sz += cos(q.a) * k * 3; } }
  if (W.haz === 'hammer' && W.arm.on && r > .8) { const w = [0, PI].map(o => wi(atan2(f.z, f.x), W.arm.a + o)).filter(x => x > 0).sort((a, b) => a - b)[0] ?? 9, t = (w - .8 / r) / W.arm.v; if (t < .28 && t > -.1 && f.slamCd <= 0 && rng() < .25 + D.agg * .5) out.slam = true; else if (t < .7) { sx += -f.z / r * 1.2 - f.x / r * 1.5; sz += f.x / r * 1.2 - f.z / r * 1.5; } }
  if (W.haz === 'welle' && W.flut) { const q = W.flut, c = cos(q.a), s = sin(q.a), e = f.x * c + f.z * s; if (q.w <= 0 && e - q.d < 2.3 && e - q.d > .9 && f.slamCd <= 0 && rng() < .2 + D.agg * .4) out.slam = true; if (q.w > 0 || e > q.d - 1) { sx -= c * 1.6; sz -= s * 1.6; } }
  if (W.wind.t > 0 || W.wind.warn > 0) { sx -= W.wind.x * 1.3; sz -= W.wind.z * 1.3; } if (W.haz === 'tilt') { sx -= W.tilt.x * 1.1; sz -= W.tilt.z * 1.1; }
  if (W.haz === 'puls' && W.puls.k > 0 && r > 1) { sx -= f.x / r * 1.4; sz -= f.z / r * 1.4; } if (W.warnRing > W.ring && r > RINGE[min(W.warnRing, RINGE.length - 1)] - .7) dang = true;
  for (const q of G) if (q.sp && ['rutsch', 'kreisel', 'wirbel'].includes(q.sp.k)) meid(q.x, q.z, 2.6);
  if (m.t <= 0) { m.t = D.react * (.6 + rng() * .8); const pu = W.pus.length ? W.pus.reduce((a, b) => hypot(a.x - f.x, a.z - f.z) < hypot(b.x - f.x, b.z - f.z) ? a : b) : null; let tg = null, bs = -1e9; for (const q of G) { if (luft(q)) continue; const d = hypot(q.x - f.x, q.z - f.z), s = hypot(q.x, q.z) * .9 - d * .8 - q.m * .6 + (q.stun > 0 || q.eis > 0 ? 2 : 0) + rng(); if (s > bs) { bs = s; tg = q; } } m.want = pu && hypot(pu.x - f.x, pu.z - f.z) < 5 && rng() < .65 ? { x: pu.x, z: pu.z } : tg ? { o: tg.i } : null; m.err = (rng() - .5) * D.aim * 2; m.seit = rng() < .5 ? 1 : -1; }
  let tx = 0, tz = 0, o = m.want && m.want.o != null ? W.f[m.want.o] : null; if (o && (!o.alive || o.falling)) o = null; if (m.want && m.want.x != null) { tx = m.want.x; tz = m.want.z; }
  else if (o) { const or = hypot(o.x, o.z) || 1, ox = o.x / or, oz = o.z / or; tx = o.x - ox * 1.7; tz = o.z - oz * 1.7; const d = hypot(o.x - f.x, o.z - f.z) || .01, ax = (o.x - f.x) / d, az = (o.z - f.z) / d, along = ax * ox + az * oz, frei = !dang;
    if (d < 1.7 + f.r && f.griffCd <= 0 && frei && o.dashT <= 0 && !luft(o) && (along > -.2 || or < 2) && rng() < D.grab * .035) { out.x = ax; out.z = az; out.griff = true; return out; }
    if (d < 3.3 && along > .45 - D.agg * .25 && or > W.R * .42 && f.dashCd <= 0 && rng() < D.agg * .25) { const a = atan2(az, ax) + m.err; out.x = cos(a); out.z = sin(a); out.dash = true; return out; } if (d < 1.9 && along > 0) { tx = o.x; tz = o.z; } else if (d < 2.4 && along <= 0) { tx += -az * 2 * m.seit; tz += ax * 2 * m.seit; } }
  const nah = R => G.filter(q => hypot(q.x - f.x, q.z - f.z) < R && !luft(q)).length; if (f.slamCd <= 0 && f.rett <= 0 === false && nah(SLAM_R) >= (lvl >= 2 ? 1 : 2) && rng() < .008 + D.agg * .02) out.slam = true;
  if (f.wucht >= 100 && !dang && rng() < .015 + D.agg * .05) { const k = figur(f.fid).sp; if ({ beben: nah(3.4), mond: nah(5), zunge: nah(5.5), sturm: nah(4), rutsch: nah(5), wirbel: nah(2.6), kranz: nah(4.5), frost: nah(3.6), eruption: G.length, kreisel: G.length, emp: nah(4), bruellen: G.length }[k]) out.spez = true; }
  for (const p of W.poller) { const d = hypot(p.x - f.x, p.z - f.z); if (d < 1.7) { sx += (f.x - p.x) / d * 1.2 - (f.z - p.z) / d; sz += (f.z - p.z) / d * 1.2 + (f.x - p.x) / d; } }
  let dx = tx - f.x, dz = tz - f.z; if (dang) { dx = -f.x * 1.5 + sx * 2; dz = -f.z * 1.5 + sz * 2; } else { dx += sx; dz += sz; } const l = hypot(dx, dz); if (l > .05) { const sp = dang ? 1 : D.spd * min(1, l / 1.2); out.x = dx / l * sp; out.z = dz / l * sp; }
  if (W.fric < 1.5 && r > W.R - 2.6) { out.x = out.x * .5 - f.x / (r || 1) * .6; out.z = out.z * .5 - f.z / (r || 1) * .6; } return out;
}
/** Meisterschaft: 5 Kaempfe gegen je 3 Gegner, Punkte wie im Vorgaenger (gleiche Rangliste) */
export function meisterStufe(k, fid, rng = Math.random, alle = FIGUREN.map(f => f.id)) { const pool = alle.filter(id => id !== fid).map(id => [rng(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return { typ: 'ffa', arena: [0, 3, 4, 7, 9][k % 5], target: 2, players: [{ fid, kind: 'human' }].concat([0, 1, 2].map(j => ({ fid: pool[j % pool.length], kind: 'cpu', diff: k < 1 ? 0 : k < 3 ? (j === 0 ? 2 : 1) : 2 }))) }; }
export function punkte(M, i, stufe = 0) { const p = M.players[i]; let s = p.wins * 250 + p.ko * 100; if (M.done && M.winner === p.team) { s += 500 * (1 + stufe); if (M.players.every(q => q.team === p.team || q.wins === 0)) s += 300; } return s; }
/** Erfuellte Sterne eines Kampfes im Kronenweg */
export function sterne(K, M, i = 0) { const p = M.players[i], ok = z => { const [k, n] = z; switch (k) { case 'ohne': return M.players.every(q => q.team === p.team || q.wins === 0); case 'zeit': return M.zeit <= n; case 'ko': return p.ko >= n; case 'wurf': return p.wuerfe >= n; case 'spezial': return p.spez >= n; case 'stampf': return p.stampf >= n; case 'rettung': return p.rettung >= n; case 'leben': return p.falls <= n; } return false; }; const w = M.winner === p.team; return [w, w && ok(K.z2), w && ok(K.z3)]; }
