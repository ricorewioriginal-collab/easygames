/* KRONENSTURM – Spielkern ohne Grafik (läuft auch in Node, siehe tests/core.test.mjs).
 * Bis zu 24 Kandidaten (Menschen + Computer) reisen durch Welten; in jeder Runde scheiden einige aus.
 *   ampel    Ampel-Lauf          bruecke  Wackelbrücke        seil     Seilziehen       keks    Keks-Kunst
 *   stuhl    Reise nach Jerusalem hex     Kristallfall        parcours Dschungel-Sprint walze   Zeigerwalze
 *   symbol   Sternzeichen        kanonen  Kanonenbucht        schatz   Eisschatz
 *   finale   Schubs-Finale       gipfel   Kronengipfel        (hex gibt es auch als Finale)
 * Regeln für alle: „goal“ = so viele kommen weiter. Zustände in R, die mit _ beginnen, bleiben beim Gastgeber (geheim/zu groß).
 * Eingaben je Kandidat: { mx, mz, j, d, pick, taps, good, kp } – j/d/taps sind Zähler (robust gegen verlorene Netzpakete). */
export const REGULAR = ['ampel', 'bruecke', 'seil', 'keks', 'stuhl', 'hex', 'parcours', 'walze', 'symbol', 'kanonen', 'schatz'];
export const FINALS = ['finale', 'gipfel', 'hex'];
export const ROUNDS = REGULAR.concat('finale', 'gipfel');
export const NAMES = { ampel: 'Ampel-Lauf', bruecke: 'Wackelbrücke', seil: 'Seilziehen', keks: 'Keks-Kunst', stuhl: 'Reise nach Jerusalem', hex: 'Kristallfall', parcours: 'Dschungel-Sprint', walze: 'Zeigerwalze', symbol: 'Sternzeichen', kanonen: 'Kanonenbucht', schatz: 'Eisschatz', finale: 'Schubs-Finale', gipfel: 'Kronengipfel' };
export const DIFF = { leicht: { bot: 0, time: 1.25, react: 1.4, joker: 1 }, normal: { bot: 1, time: 1, react: 1, joker: 0 }, schwer: { bot: 2, time: .85, react: .7, joker: 0 } };
export const COLS = ['#ff4a5e', '#ff9a1f', '#2f9bff', '#2fce74', '#9a5cff', '#ff6fc4', '#14c4b4', '#ffd21f', '#ff6f3c', '#5a6bff', '#93d930', '#f4f1ea'];
const BOTN = ['Bo', 'Lina', 'Kalle', 'Mo', 'Pia', 'Tom', 'Elif', 'Juri', 'Nele', 'Ole', 'Ada', 'Ben', 'Cleo', 'Dan', 'Emma', 'Finn', 'Greta', 'Hugo', 'Ida', 'Jonas', 'Kira', 'Luca', 'Maja', 'Nico', 'Paul', 'Romy', 'Sami', 'Tara'];
export function rng(seed) { let s = (Math.abs(seed | 0) % 2147483646) + 1; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f(); f(); return f; }
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const PI2 = Math.PI * 2, hyp = Math.hypot;
export const LEN = { kurz: 4, normal: 6, gross: 9, marathon: 12 };

/* ---------- Show ---------- */
// Reihenfolge: zufällige Spiele, Seilziehen nicht zuletzt vor dem Finale, Läufe gern am Anfang (viel Platz für alle)
export function makeOrder(len, r, fin) {
  const n = LEN[len] || 6, a = REGULAR.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  let f = FINALS.includes(fin) ? fin : ['finale', 'gipfel', 'finale', 'hex'][(r() * 4) | 0]; if (f === 'hex' && n > REGULAR.length) f = 'gipfel'; // Marathon braucht Kristallfall als normale Runde
  const pool = a.filter(x => x !== f), o = pool.slice(0, n - 1), big = ['ampel', 'parcours', 'kanonen'];
  const k = o.findIndex(x => big.includes(x)); if (k > 0) [o[0], o[k]] = [o[k], o[0]];
  return o.concat(f);
}
export function newShow(players, opt) {
  opt = opt || {}; const r = rng(opt.seed || ((Math.random() * 1e9) | 0)), n = Math.max(players.length + 1, Math.min(24, opt.n || 16)), D = DIFF[opt.diff] || DIFF.normal, cons = [], nums = [];
  for (let i = 1; i <= 456; i++) nums.push(i); for (let i = nums.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [nums[i], nums[j]] = [nums[j], nums[i]]; }
  const bn = BOTN.slice(); for (let i = bn.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [bn[i], bn[j]] = [bn[j], bn[i]]; }
  for (let i = 0; i < n; i++) {
    const p = players[i], human = !!p;
    cons.push({ id: i, num: nums[i], name: human ? p.name : bn[i % bn.length], human, pid: human ? p.pid : null, col: (p && p.col) || COLS[i % COLS.length], look: (p && p.look) || randomLook(r), skill: human ? 1 : clamp(D.bot + (r() < .3 ? -1 : r() < .3 ? 1 : 0), 0, 2), joker: human ? D.joker : 0,
      x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, yaw: 0, on: true, stun: 0, dash: 0, cool: 0, alive: true, out: false, outRound: -1, place: 0, safe: false });
  }
  return { cons, r, D, diff: opt.diff || 'normal', k: -1, round: null, R: null, t: 0, pot: 0, ev: [], done: false, winner: null, order: opt.order || makeOrder(opt.len || 'normal', r, opt.fin) };
}
export const LOOKS = { art: 8, hat: 18, pat: 8, face: 5 };
export function randomLook(r) { return { art: (r() * LOOKS.art) | 0, hat: r() < .3 ? 0 : (r() * LOOKS.hat) | 0, pat: (r() * LOOKS.pat) | 0, face: (r() * LOOKS.face) | 0 }; }
export const alive = S => S.cons.filter(c => c.alive);
const act = S => S.cons.filter(c => c.alive && !c.safe);
const isBot = c => !c.human || c.auto;
export const isFinal = S => S.k === S.order.length - 1;
function eliminate(S, c, why) {
  if (!c.alive) return false;
  if (c.joker > 0 && !isFinal(S) && !S.R._noJoker) { c.joker--; rescue(S, c); S.ev.push({ t: 'joker', id: c.id }); return false; }
  c.alive = false; c.out = true; c.outRound = S.k; c.place = alive(S).length + 1; c.outT = S.t; c.vy = 9; c.flyX = (S.r() - .5) * 8; c.flyZ = -4 - S.r() * 5; S.pot += 100; S.ev.push({ t: 'out', id: c.id, why }); return true;
}
// Ausscheiden, solange noch mehr als „goal“ im Spiel sind; sonst rettet das Publikum
function drop(S, c, why) { if (alive(S).length > S.goal) eliminate(S, c, why); else if (!isFinal(S)) rescue(S, c); }
function rescue(S, c) { if (c.safe) return; c.safe = true; c.falling = false; c.stun = c.dash = 0; const v = S.R.vip; if (v) { const n = S.R.vipN = (S.R.vipN || 0) + 1; c.x = v[0] + ((n - 1) % 4) * 1.1 - 1.65; c.y = v[1]; c.z = v[2] + Math.floor((n - 1) / 4) * 1.1; c.yaw = v[3] || Math.PI; } c.vx = c.vy = c.vz = 0; c.on = true; S.ev.push({ t: 'saved', id: c.id }); }
const setSafe = (S, c) => { c.safe = true; S.ev.push({ t: 'safe', id: c.id }); };

export function nextRound(S) {
  const n = alive(S).length; if (n <= 1) { finish(S); return null; }
  let k = S.k + 1; if (n <= 2 && k < S.order.length - 1) k = S.order.length - 1;           // bei 2 Kandidaten direkt ins Finale
  if (k >= S.order.length) { finish(S); return null; }
  S.k = k; S.round = S.order[k]; S.t = 0; const N = S.cons.length, r = S.order.length - 1 - k, F = clamp(Math.round(N * .25), 3, 6);
  S.goal = r <= 0 ? 1 : n <= F ? Math.max(2, n - 1) : clamp(Math.round(n * Math.pow(F / n, 1 / r)), 2, n - 1);
  alive(S).forEach(c => { Object.assign(c, { safe: false, vx: 0, vy: 0, vz: 0, y: 0, stun: 0, dash: 0, cool: 0, falling: false, on: true, big: 0, seat: -1, jb: 0, co: 0, pts: 0, hold: 0, hitT: -9 }); c.jN = c.dN = null; });
  S.R = null; S.R = START[S.round](S); S.ev.push({ t: 'round', round: S.round }); return S.round;
}
function finish(S) { const a = alive(S); S.done = true; S.winner = a[0] || null; if (S.winner) S.winner.place = 1; S.ev.push({ t: 'winner', id: S.winner ? S.winner.id : -1 }); }

/* ---------- Bewegung (gemeinsam für alle Lauf-Runden) ---------- */
export const SPEED = 6, JUMP = 9.2, GRAV = 26, RAD = .45;
// Zähler (Mensch) oder Wahrheitswert (Computer) → „neu gedrückt?“
// Eingaben aus dem Netz prüfen: nur endliche Zahlen in sinnvollen Grenzen kommen in die Simulation
export function cleanInput(i) {
  const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : undefined, o = {}; if (!i || typeof i !== 'object') return o;
  for (const [k, a, b] of [['mx', -1, 1], ['mz', -1, 1], ['j', 0, 1e9], ['d', 0, 1e9], ['taps', 0, 1e9], ['good', 0, 1e9]]) { const v = num(i[k], a, b); if (v !== undefined) o[k] = v; }
  if (i.pick === 'L' || i.pick === 'R') o.pick = i.pick;
  if (i.kp && typeof i.kp === 'object') o.kp = { prog: num(i.kp.prog, 0, 1e4) || 0, crack: num(i.kp.crack, 0, 1e4) || 0 };
  return o;
}
function pressed(c, inp, key, mem) { const v = inp[key]; if (typeof v === 'number') { if (c[mem] === null || c[mem] === undefined || v < c[mem]) { c[mem] = v; return false; } if (v > c[mem]) { c[mem] = v; return true; } return false; } return !!v; }
/* o: sp Tempo, acc Beschleunigung, jump/dive erlaubt, floor(x,z,y,c) → Höhe des Bodens oder null */
function ctl(S, c, inp, dt, o) {
  const wantJ = pressed(c, inp, 'j', 'jN'), wantD = pressed(c, inp, 'd', 'dN'); if (wantJ) c.jb = .14; c.jb -= dt; c.cool -= dt; if (c.big > 0) c.big -= dt;
  let mx = inp.mx || 0, mz = inp.mz || 0; const ml = hyp(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const sp = o.sp || SPEED;
  if (c.stun > 0) { c.stun -= dt; const f = Math.exp(-(c.on ? 4 : .6) * dt); c.vx *= f; c.vz *= f; }
  else if (c.dash > 0) { c.dash -= dt; const f = Math.exp(-(o.dashDrag || 2.2) * dt); c.vx *= f; c.vz *= f; }
  else {
    const ax = mx * sp - c.vx, az = mz * sp - c.vz, l = hyp(ax, az), m = (o.acc || 34) * (c.on ? 1 : .55) * dt; if (l > m) { c.vx += ax / l * m; c.vz += az / l * m; } else { c.vx = mx * sp; c.vz = mz * sp; }
    if (ml > .1) c.yaw = Math.atan2(mx, mz);
    if (o.jump !== false && c.jb > 0 && c.co > 0) { c.vy = JUMP; c.on = false; c.co = 0; c.jb = 0; c.pl = -1; S.ev.push({ t: 'jump', id: c.id }); }
    if (o.dive !== false && wantD && c.cool <= 0) { const yaw = ml > .1 ? Math.atan2(mx, mz) : c.yaw, p = o.dive || 11.5; c.yaw = yaw; c.vx = Math.sin(yaw) * p; c.vz = Math.cos(yaw) * p; if (c.on) c.vy = o.hop === undefined ? 2.4 : o.hop; else c.vy = Math.max(c.vy, 1.5); if (c.vy > 0) c.on = false; c.dash = o.dashT || .3; c.cool = o.cool || 1.1; S.ev.push({ t: 'dash', id: c.id }); }
  }
  c.x += c.vx * dt; c.z += c.vz * dt; if (!c.on) c.vy -= GRAV * dt; const y0 = c.y; c.y += c.vy * dt;
  const f = o.floor ? o.floor(c.x, c.z, Math.max(y0, c.y), c) : 0;
  if (f !== null && c.vy <= 0 && (c.y <= f || (c.on && c.y - f < .4))) { if (!c.on && c.vy < -6) S.ev.push({ t: 'land', id: c.id }); c.y = f; c.vy = 0; c.on = true; c.co = .1; }
  else { c.on = false; c.co -= dt; }
}
function hit(S, c, dx, dz, pow, up, stun, why) { if (S.t - (c.hitT || -9) < .45) return false; const l = hyp(dx, dz) || 1; c.vx = dx / l * pow; c.vz = dz / l * pow; c.vy = up; c.on = false; c.co = 0; c.stun = stun; c.dash = 0; c.hitT = S.t; S.ev.push({ t: 'hit', id: c.id, why }); return true; }
// Kandidaten drücken sich auseinander; wer sprintet, rempelt
function collide(S, list, pow, onBump) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; if (Math.abs(a.y - b.y) > 1) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz), ra = a.big > 0 ? RAD * 1.6 : RAD, rb = b.big > 0 ? RAD * 1.6 : RAD, rr = ra + rb; if (d >= rr) continue;
    const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, o = rr - d, wa = a.big > 0 && !(b.big > 0) ? .1 : b.big > 0 && !(a.big > 0) ? .9 : .5; a.x -= nx * o * wa; a.z -= nz * o * wa; b.x += nx * o * (1 - wa); b.z += nz * o * (1 - wa);
    if (!pow) continue; const pa = a.dash > 0 && a.vx * nx + a.vz * nz > 3, pb = b.dash > 0 && -(b.vx * nx + b.vz * nz) > 3;
    if (pa && !pb) bump(a, b, nx, nz); else if (pb && !pa) bump(b, a, -nx, -nz);
  }
  function bump(p, q, nx, nz) { const k = (p.big > 0 ? 1.35 : 1) * (q.big > 0 ? .45 : 1); if (hit(S, q, nx, nz, pow * k, 3.2, .34, 'stoss')) { p.vx *= .3; p.vz *= .3; p.dash = Math.min(p.dash, .05); q.by = p.id; q.byT = S.t; S.ev.push({ t: 'bump', id: q.id, by: p.id }); if (onBump) onBump(p, q); } }
}
const flyOut = (S, dt) => { for (const c of S.cons) if (c.out && c.outRound === S.k && c.outT !== undefined && S.t - c.outT < 3) { c.vy -= 14 * dt; c.y += c.vy * dt; c.x += (c.flyX || 0) * dt; c.z += (c.flyZ || 0) * dt * .5; } };
const keepIn = (c, r) => { const d = hyp(c.x, c.z); if (d > r) { const nx = c.x / d, nz = c.z / d, v = c.vx * nx + c.vz * nz; c.x = nx * r; c.z = nz * r; if (v > 0) { c.vx -= nx * v; c.vz -= nz * v; } } };
const to = (c, x, z, k) => { const dx = x - c.x, dz = z - c.z, d = hyp(dx, dz); if (d < .05) return { mx: 0, mz: 0 }; k = (k || 1) * Math.min(1, d / .5); return { mx: dx / d * k, mz: dz / d * k }; };
const ring = (a, r) => a.forEach((c, i) => { const g = i / a.length * PI2; c.x = Math.sin(g) * r; c.z = Math.cos(g) * r; c.yaw = Math.atan2(-c.x, -c.z); });
// „Goal“ erreicht oder Zeit um: Rest ist sicher
function survivors(S) { act(S).forEach(c => { if (c.falling) rescue(S, c); else c.safe = true; }); return true; }

const START = {}, STEP = {};
/* ---------- 1. Ampel-Lauf ---------- */
START.ampel = S => {
  const a = alive(S), w = 26, len = 62; a.forEach((c, i) => { c.x = -w / 2 + (i + .5) * w / a.length; c.z = -(i % 2) * 1.1; c.react = (.15 + S.r() * .35) * [1.6, 1, .6][c.skill] * S.D.react; c.greed = Math.min(.99, .74 + S.r() * .16 + c.skill * .05); });
  const cols = []; for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) { const x = -w / 2 + 2 + S.r() * (w - 4), z = 8 + i * 5.4 + S.r() * 2; if (cols.every(o => hyp(o.x - x, o.z - z) > 4)) cols.push({ x: +x.toFixed(2), z: +z.toFixed(2), r: .95, k: (S.r() * 3) | 0 }); }
  return { len, w, cols, light: 'green', lt: 3 + S.r() * 2, time: 80 * S.D.time, n0: a.length, vip: [0, 0, len + 4] };
};
STEP.ampel = (S, dt, IN) => {
  const R = S.R; R.time -= dt; R.lt -= dt;
  if (R.lt <= 0) { if (R.light === 'green') { R.light = 'turn'; R.lt = .65; S.ev.push({ t: 'turn' }); } else if (R.light === 'turn') { R.light = 'red'; R.lt = 1.8 + S.r() * 2; R.redT = 0; S.ev.push({ t: 'red' }); } else { R.light = 'green'; R.lt = Math.max(1.4, 2 + S.r() * 3.5 - S.t * .02); S.ev.push({ t: 'green' }); } }
  if (R.light === 'red') R.redT += dt;
  for (const c of alive(S)) {
    if (c.safe) { ctl(S, c, { mx: 0, mz: c.z < R.len + 3 ? .4 : 0 }, dt, { sp: 3, jump: false, dive: false }); continue; }
    let inp = IN[c.id] || {};
    if (isBot(c)) {
      const want = R.light === 'green' || (R.light === 'turn' && R.lt > .65 - c.react) || (R.light === 'red' && R.redT < c.react - .5); let sx = Math.sin(S.t * .7 + c.id) * .1;
      for (const o of R.cols) { const dz = o.z - c.z, dx = o.x - c.x; if (dz > -.5 && dz < 3 && Math.abs(dx) < o.r + .75) sx = dx > 0 || o.x > R.w / 2 - 2 ? -.85 : .85; }
      const sloppy = R.light === 'red' && R.redT > .4 && S.r() < .0045 * (3 - c.skill);
      inp = { mx: want ? sx : 0, mz: want || sloppy ? c.greed : 0 };
    }
    ctl(S, c, inp, dt, { jump: false, dive: false }); c.x = clamp(c.x, -R.w / 2, R.w / 2); c.z = Math.max(-1.5, c.z);
    for (const o of R.cols) { const dx = c.x - o.x, dz = c.z - o.z, d = hyp(dx, dz), m = o.r + RAD; if (d < m && d > 0) { c.x = o.x + dx / d * m; c.z = o.z + dz / d * m; } }
    if (R.light === 'red' && R.redT > (c.pid && c.pid !== 'me' && c.pid !== 'host' ? .55 : .3) && hyp(c.vx, c.vz) > .7) { if (!isBot(c)) eliminate(S, c, 'bewegt'); else if (alive(S).length > S.goal) eliminate(S, c, 'bewegt'); else c.vx = c.vz = 0; }
    else if (c.z >= R.len) setSafe(S, c);
  }
  collide(S, act(S)); const safe = alive(S).filter(c => c.safe).length;
  if (safe >= S.goal || R.time <= 0) { act(S).forEach(c => eliminate(S, c, R.time <= 0 ? 'zeit' : 'langsam')); return true; }
  return !act(S).length;
};

/* ---------- 2. Wackelbrücke ---------- */
export const rowZ = r => 3.4 + r * 2.7, tileX = s => s ? -1.55 : 1.55;   // 0 = links (Kamera schaut nach +z, links im Bild = +x)
START.bruecke = S => {
  const a = alive(S).sort((x, y) => x.num - y.num), rows = clamp(Math.round((a.length - S.goal) * 1.9) + 1, 9, 12), good = []; for (let i = 0; i < rows; i++) good.push(S.r() < .5 ? 0 : 1);
  a.forEach((c, i) => { c.x = -3.3 + (i % 6) * 1.3; c.z = -3.2 - Math.floor(i / 6) * 1.3; c.row = -2; c.jt = null; c.pickT = 0; });
  return { rows, _good: good, broken: [], known: [], seen: [], queue: a.map(c => c.id), time: (28 + rows * 5 + a.length * 2.2) * S.D.time, hard: S.diff === 'schwer', wait: .4, vip: [0, 0, rowZ(rows) + 4] };
};
STEP.bruecke = (S, dt, IN) => {
  const R = S.R; R.time -= dt; R.wait -= dt; const on = act(S).filter(c => c.row > -2), lead = on.reduce((m, c) => Math.max(m, c.row), -2);
  const minRow = on.reduce((m, c) => Math.min(m, c.jt ? c.jt.row : c.row), 99);
  if (R.queue.length && R.wait <= 0 && (minRow === 99 || minRow >= 1)) { const c = S.cons[R.queue.shift()]; if (c.alive && !c.safe) { c.row = -1; c.jt = { t: 0, dur: .45, x0: c.x, z0: c.z, x1: 0, z1: 0, row: -1, side: -1 }; c.pickT = 0; R.wait = .5; } }
  for (const c of on) {
    if (c.jt) {
      const J = c.jt; J.t += dt; const k = Math.min(1, J.t / J.dur); c.x = J.x0 + (J.x1 - J.x0) * k; c.z = J.z0 + (J.z1 - J.z0) * k; c.y = Math.sin(k * Math.PI) * 1.5; c.on = false; c.yaw = Math.atan2(J.x1 - J.x0, J.z1 - J.z0);
      if (k < 1) continue; c.y = 0; c.on = true; c.jt = null; c.pickT = 0;
      if (J.end) { setSafe(S, c); c.yaw = Math.PI; continue; } if (J.row < 0) { c.row = -1; c.yaw = 0; continue; }
      if (R._good[J.row] === J.side) { c.row = J.row; if (R.known[J.row] == null) { R.known[J.row] = J.side; R.seen[J.row] = +S.t.toFixed(1); } S.ev.push({ t: 'tile', ok: true, id: c.id, row: J.row, side: J.side }); }
      else { if (!R.broken.includes(J.row * 2 + J.side)) R.broken.push(J.row * 2 + J.side); if (R.known[J.row] == null) { R.known[J.row] = 1 - J.side; R.seen[J.row] = +S.t.toFixed(1); } S.ev.push({ t: 'tile', ok: false, id: c.id, row: J.row, side: J.side }); c.row = J.row; if (eliminate(S, c, 'brücke')) { c.vy = 0; c.flyX = 0; c.flyZ = 0; } }
      continue;
    }
    const nr = c.row + 1;
    if (nr >= R.rows) { const i = alive(S).filter(o => o.safe).length; c.jt = { t: 0, dur: .5, x0: c.x, z0: c.z, x1: -3 + (i % 6) * 1.2, z1: rowZ(R.rows) + 2 + Math.floor(i / 6) * 1.2, end: true }; continue; }
    if (on.some(o => o !== c && (o.jt ? o.jt.row === nr : o.row === nr))) continue;            // Platte noch besetzt
    const known = R.known[nr] != null, first = c.row === lead || !on.some(o => o !== c && o.row > c.row); if (!known && !first) continue;
    c.pickT += dt; let side = null; const vis = known && !R.hard;
    if (vis) { if (c.pickT > .06) side = R.known[nr]; }                                          // leuchtende Platte: sicher weiter
    else if (!isBot(c)) { const p = (IN[c.id] || {}).pick; if (p === 'L' || p === 'R') side = p === 'L' ? 0 : 1; else if (c.pickT > 8) side = S.r() < .5 ? 0 : 1; }
    else if (known) { if (c.pickT > .4) side = S.r() < [.8, .9, .96][c.skill] ? R.known[nr] : 1 - R.known[nr]; }
    else if (c.pickT > .9 + ((c.id * 7) % 5) * .25) side = S.r() < .5 + (c.skill - 1) * .06 ? R._good[nr] : 1 - R._good[nr];
    if (side !== null && !vis && !known && alive(S).length <= S.goal) side = R._good[nr];
    if (side !== null) c.jt = { t: 0, dur: vis ? .3 : .52, x0: c.x, z0: c.z, x1: tileX(side), z1: rowZ(nr), row: nr, side };
  }
  R.cur = on.filter(c => !c.jt && c.alive && !c.safe).map(c => c.id);
  if (alive(S).length <= S.goal) { act(S).forEach(c => rescue(S, c)); return true; }
  if (R.time <= 0) { act(S).sort((a, b) => a.row - b.row).forEach(c => drop(S, c, 'zeit')); return true; }
  return !act(S).length;
};

/* ---------- 3. Seilziehen ---------- */
START.seil = S => {
  const a = alive(S); for (let i = a.length - 1; i > 0; i--) { const j = (S.r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  let bye = null; if (a.length % 2) bye = a.find(c => !c.human) || a[a.length - 1]; const p = a.filter(c => c !== bye), A = [], B = []; p.forEach((c, i) => (i % 2 ? B : A).push(c));
  if (bye) { bye.safe = true; bye.x = 0; bye.z = 6; bye.yaw = Math.PI; S.ev.push({ t: 'bye', id: bye.id }); }
  [A, B].forEach((t, k) => t.forEach((c, i) => { c.team = k; c.x = (k ? 1 : -1) * (2.4 + i * 1.15); c.z = (i % 2 ? .28 : -.28); c.yaw = (k ? -1 : 1) * Math.PI / 2; c.tapN = 0; c.goodN = 0; c.pw = 0; c.sum = 0; c.nextTap = S.r() * .4; }));
  return { A: A.map(c => c.id), B: B.map(c => c.id), bye: bye ? bye.id : -1, p: 0, beat: 0, time: 45 };
};
export const ZONE = [.4, .62], BEAT = 1.25;
STEP.seil = (S, dt, IN) => {
  const R = S.R; R.time -= dt; R.beat = (R.beat + dt * BEAT) % 1; const zone = R.beat > ZONE[0] && R.beat < ZONE[1];
  const force = ids => ids.reduce((s, id) => {
    const c = S.cons[id]; c.pw = Math.max(0, c.pw - dt * 1.5); let q = 0;
    if (!isBot(c)) { const inp = IN[id] || {}, tn = inp.taps || 0, gn = inp.good; if (tn < c.tapN) { c.tapN = tn; c.goodN = gn || 0; } if (tn > c.tapN) { q = (gn === undefined ? zone : gn > c.goodN) ? 1 : .3; c.tapN = tn; c.goodN = gn || 0; } }
    else { c.nextTap -= dt; if (c.nextTap <= 0) { c.nextTap = 1 / BEAT * (.9 + S.r() * .25); q = S.r() < [.45, .62, .78][c.skill] ? 1 : .3; } }
    if (q) { c.pw = Math.min(1.7, c.pw + q * .95); c.sum += q; if (q === 1) c.goodT = S.t; } return s + c.pw * (c.human ? 1.15 : 1);
  }, 0);
  const fa = force(R.A), fb = force(R.B), h = R.A.length; R.p = clamp(R.p + (fb - fa) / Math.max(1, h) * dt * .42 * (1 + (45 - R.time) / 14), -1, 1);
  R.A.forEach((id, i) => { S.cons[id].x = -2.4 - i * 1.15 + R.p * 2.2; }); R.B.forEach((id, i) => { S.cons[id].x = 2.4 + i * 1.15 + R.p * 2.2; });
  if (Math.abs(R.p) < 1 && R.time > 0) return false;
  const w = R.p < 0 ? 0 : 1, win = w ? R.B : R.A, lose = (w ? R.A : R.B).map(id => S.cons[id]).sort((a, b) => a.sum - b.sum);
  S.ev.push({ t: 'tugwin', team: w }); R.win = w; win.forEach(id => { S.cons[id].safe = true; });
  lose.forEach(c => { if (alive(S).length > S.goal) { if (eliminate(S, c, 'seil')) c.flyX = (w ? 1 : -1) * 4; } else rescue(S, c); }); return true;
};

/* ---------- 4. Keks-Kunst ---------- */
const poly = (v, m) => { const o = []; for (let i = 0; i < v.length - 1; i++) for (let k = 0; k < m; k++) { const t = k / m; o.push([v[i][0] + (v[i + 1][0] - v[i][0]) * t, v[i][1] + (v[i + 1][1] - v[i][1]) * t]); } o.push(v[v.length - 1]); return o; };
const para = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * PI2));
export const SHAPES = {
  kreis: { n: 'Kreis', d: 0, pts: para(48, a => [Math.cos(a) * .6, Math.sin(a) * .6]) },
  dreieck: { n: 'Dreieck', d: 1, pts: poly([[0, -.65], [.6, .45], [-.6, .45], [0, -.65]], 12) },
  stern: { n: 'Stern', d: 2, pts: poly(Array.from({ length: 11 }, (_, i) => { const a = -Math.PI / 2 + i / 10 * PI2, r = i % 2 ? .3 : .68; return [Math.cos(a) * r, Math.sin(a) * r]; }), 5) },
  herz: { n: 'Herz', d: 2, pts: para(60, t => [Math.pow(Math.sin(t), 3) * .62, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * .62 - .05]) },
  blume: { n: 'Blume', d: 2, pts: para(80, a => { const r = .5 + .16 * Math.cos(a * 5); return [Math.cos(a) * r, Math.sin(a) * r]; }) },
  mond: { n: 'Mond', d: 1, pts: (() => { const o = [], A = .95; for (let i = 0; i <= 34; i++) { const a = -Math.PI / 2 - A + .95 + (i / 34) * -(PI2 - 1.9); o.push([Math.cos(a) * .62 + .12, Math.sin(a) * .62]); } const p = o[o.length - 1], q = o[0]; for (let i = 1; i <= 18; i++) { const t = i / 18, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; o.push([x - Math.sin(t * Math.PI) * .42, y]); } return o; })() },
  krone: { n: 'Krone', d: 2, pts: poly([[-.6, .45], [-.66, -.4], [-.3, -.02], [0, -.6], [.3, -.02], [.66, -.4], [.6, .45], [-.6, .45]], 8) },
  blitz: { n: 'Blitz', d: 1, pts: poly([[.12, -.7], [-.42, .1], [-.04, .1], [-.16, .7], [.42, -.16], [.04, -.16], [.12, -.7]], 9) },
};
START.keks = S => {
  const keys = Object.keys(SHAPES), a = alive(S), tol = .115 * (S.diff === 'leicht' ? 1.35 : S.diff === 'schwer' ? .85 : 1), T = 45 * S.D.time;
  a.forEach((c, i) => { c.x = ((i % 6) - 2.5) * 2.7; c.z = Math.floor(i / 6) * 3; c.yaw = Math.PI; c.shape = keys[(S.r() * keys.length) | 0]; c.prog = 0; c.crack = 0; c.kDone = false; c.kFail = false; c.kTime = 11 + S.r() * (T - 20) * .8 + SHAPES[c.shape].d * 2; });
  const bots = a.filter(isBot).sort((x, y) => x.skill - y.skill + (S.r() - .5) * 1.6); bots.slice(0, Math.max(0, a.length - S.goal)).forEach(c => { c.kFail = true; c.kFailAt = c.kTime * (.3 + S.r() * .6); });
  return { time: T, tol };
};
// Fortschritt beim Nachfahren: Zeiger muss nah am nächsten Stück der Linie bleiben (in Reihenfolge)
export function traceStep(c, R, p, dt) {
  const pts = SHAPES[c.shape].pts, i0 = Math.floor(c.prog), dist = (a, b) => hyp(a[0] - b[0], a[1] - b[1]), f = (dt === undefined ? 1 / 60 : dt) * 60;
  if (!p || !p.down) return; let best = -1, bd = 1e9; for (let k = i0; k < Math.min(pts.length, i0 + 5); k++) { const d = dist(p.xy, pts[k]); if (d < bd) { bd = d; best = k; } }
  if (bd < R.tol) { if (best >= c.prog) c.prog = best; } else { let any = 1e9; for (const q of pts) any = Math.min(any, dist(p.xy, q)); c.crack += (any > R.tol * 1.6 ? .03 : .006) * f; }
}
STEP.keks = (S, dt, IN) => {
  const R = S.R; R.time -= dt;
  for (const c of act(S)) {
    const n = SHAPES[c.shape].pts.length - 1;
    if (!isBot(c)) { const k = (IN[c.id] || {}).kp; if (k) { c.prog = Math.max(c.prog, Math.min(n, +k.prog || 0)); c.crack = Math.max(c.crack, +k.crack || 0); } }
    else { c.prog = Math.min(n, S.t / c.kTime * n); if (c.kFail && S.t > c.kFailAt) c.crack = 1; }
    if (c.crack >= 1) { S.ev.push({ t: 'crack', id: c.id }); eliminate(S, c, 'keks'); } else if (c.prog >= n - .5) { c.kDone = true; setSafe(S, c); }
  }
  if (R.time <= 0) { act(S).forEach(c => eliminate(S, c, 'zeit')); return true; }
  return !act(S).length;
};

/* ---------- 5. Reise nach Jerusalem ---------- */
export const ARENA_R = 9.5;
START.stuhl = S => { ring(alive(S), 6.4); return newLap(S, { lap: 0 }); };
function newLap(S, R) {
  const n = alive(S).length, k = clamp(Math.ceil((n - S.goal) / Math.max(1, 3 - R.lap)), 1, Math.max(1, Math.ceil(n * .34))); Object.assign(R, { chairs: [], music: 5 + S.r() * 6, phase: 'music', grab: 7, nChairs: n - k, lap: R.lap + 1, gt: 0 });
  alive(S).forEach(c => { c.seat = -1; c.y = 0; c.react = (.25 + S.r() * .5) * [1.5, 1, .65][c.skill] * S.D.react; c.wander = Math.atan2(c.z, c.x); }); S.ev.push({ t: 'music', lap: R.lap }); return R;
}
STEP.stuhl = (S, dt, IN) => {
  const R = S.R, a = alive(S);
  if (R.phase === 'music') {
    R.music -= dt;
    for (const c of a) { let inp = IN[c.id] || {}; if (isBot(c)) { c.wander += dt * .8; inp = to(c, Math.cos(c.wander) * 6.2, Math.sin(c.wander) * 6.2, .7); } ctl(S, c, inp, dt, { sp: 4.8, dive: false }); keepIn(c, ARENA_R - .5); }
    collide(S, a);
    if (R.music <= 0) {
      R.phase = 'grab'; R.gt = 0;
      for (let i = 0; i < R.nChairs; i++) { let x, z, ok, tries = 0; do { const g = S.r() * PI2, rr = 1.2 + S.r() * (ARENA_R - 2.8); x = Math.cos(g) * rr; z = Math.sin(g) * rr; ok = R.chairs.every(h => hyp(h.x - x, h.z - z) > 1.7 - tries * .01); } while (!ok && ++tries < 60); R.chairs.push({ x: +x.toFixed(2), z: +z.toFixed(2), by: -1, rot: +(S.r() * 6).toFixed(2) }); }
      S.ev.push({ t: 'stop' });
    }
    return false;
  }
  R.gt += dt;
  for (const c of a) {
    if (c.seat >= 0) { const h = R.chairs[c.seat]; c.x = h.x; c.z = h.z; c.vx = c.vz = c.vy = 0; c.y = .62; c.on = true; c.yaw = h.rot; continue; }
    let inp = IN[c.id] || {};
    if (isBot(c)) { inp = {}; if (R.gt >= c.react) { let best = null, bd = 1e9; for (const h of R.chairs) if (h.by < 0) { const d = hyp(h.x - c.x, h.z - c.z), rival = a.some(o => o !== c && o.seat < 0 && hyp(h.x - o.x, h.z - o.z) < d - .8), sc = d + (rival ? 2.5 : 0); if (sc < bd) { bd = sc; best = h; } } if (best) { const d = hyp(best.x - c.x, best.z - c.z) || 1; inp = { mx: (best.x - c.x) / d, mz: (best.z - c.z) / d }; } } }
    ctl(S, c, inp, dt, { dive: 10 }); keepIn(c, ARENA_R - .5);
    for (let i = 0; i < R.chairs.length; i++) { const h = R.chairs[i]; if (h.by < 0 && c.y < 1.2 && hyp(h.x - c.x, h.z - c.z) < .85) { h.by = c.id; c.seat = i; S.ev.push({ t: 'sit', id: c.id }); break; } }
  }
  collide(S, a.filter(c => c.seat < 0), 5);
  if (R.chairs.every(h => h.by >= 0) || R.gt > R.grab) { a.filter(c => c.seat < 0).forEach(c => { if (alive(S).length > 1) eliminate(S, c, 'stuhl'); }); if (alive(S).length <= S.goal) { alive(S).forEach(c => { c.safe = true; }); return true; } if (alive(S).every(c => c.safe)) return true; newLap(S, R); }
  return false;
};

/* ---------- 6. Kristallfall (Sechseck-Platten, drei Ebenen) ---------- */
export const HEX = { s: 1.06, rings: 7, gap: 5.2 };
export const hexPos = (() => { const o = [], n = HEX.rings, s = HEX.s; for (let q = -n; q <= n; q++) for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) o.push({ q, r, x: s * 1.7321 * (q + r / 2), z: s * 1.5 * r }); return o; })();
const hexIdx = new Map(hexPos.map((h, i) => [h.q + ',' + h.r, i]));
function hexAt(x, z) { const s = HEX.s, rf = z / (1.5 * s), qf = x / (1.7321 * s) - rf / 2; let q = Math.round(qf), r = Math.round(rf); const y = Math.round(-qf - rf), dq = Math.abs(q - qf), dr = Math.abs(r - rf), dy = Math.abs(y + qf + rf); if (dq > dr && dq > dy) q = -r - y; else if (dr > dy) r = -q - y; const i = hexIdx.get(q + ',' + r); return i === undefined ? -1 : i; }
const HNB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
START.hex = S => { const a = alive(S), L = isFinal(S) || a.length > 14 ? 3 : 2, N = hexPos.length; ring(a, 8); a.forEach(c => { c.lay = 0; c.tgt = -1; }); return { L, T: Array(L).fill(0).map(() => Array(N).fill(0)), _t: Array(L).fill(0).map(() => new Float32Array(N)), time: 0, vip: [0, .2, 17] }; };
const hexY = l => -l * HEX.gap;
STEP.hex = (S, dt, IN) => {
  const R = S.R; R.time += dt; const act0 = act(S);
  for (let l = 0; l < R.L; l++) for (let i = 0; i < hexPos.length; i++) if (R.T[l][i] === 1) { R._t[l][i] += dt; if (R._t[l][i] > 1.05) { R.T[l][i] = 2; S.ev.push({ t: 'htile', l, i }); } }
  if (R.time > 35 && S.r() < dt * (R.time - 30) * .12) { const l = (S.r() * R.L) | 0, i = (S.r() * hexPos.length) | 0; if (!R.T[l][i]) R.T[l][i] = 1; }   // nach 35 s bröckelt es von selbst
  const floor = (x, z, y) => { const i = hexAt(x, z); if (i < 0) return null; for (let l = 0; l < R.L; l++) { const h = hexY(l); if (h <= y + .35 && R.T[l][i] < 2) return h; } return null; };
  for (const c of act0) {
    c.lay = clamp(Math.round(-(c.y + 1) / HEX.gap + .1), 0, R.L - 1); let inp = IN[c.id] || {};
    if (isBot(c)) {
      const T = R.T[c.lay], here = hexAt(c.x, c.z); let tx = hexPos[c.tgt] || null;
      if (c.tgt < 0 || T[c.tgt] || hyp(tx.x - c.x, tx.z - c.z) < .5) {
        let best = -1, bs = -1e9; hexPos.forEach((h, i) => { if (T[i] || i === here) return; const d = hyp(h.x - c.x, h.z - c.z); if (d > 4.4) return; let free = 0; for (const [q, r] of HNB) { const k = hexIdx.get((h.q + q) + ',' + (h.r + r)); if (k !== undefined && !T[k]) free++; } const s = -d * 2 + (T[i] ? -9 : 0) + free * (.3 + c.skill * .35) + S.r() * (2.2 - c.skill * .7); if (s > bs) { bs = s; best = i; } }); c.tgt = best; tx = hexPos[best] || null;
      }
      if (tx) {
        const d = hyp(tx.x - c.x, tx.z - c.z) || 1, ux = (tx.x - c.x) / d, uz = (tx.z - c.z) / d, st = here >= 0 && T[here] === 1 ? R._t[c.lay][here] : 0, n1 = hexAt(c.x + ux * .95, c.z + uz * .95), gap = n1 < 0 || T[n1] === 2, run = !c.on || gap || st > .35 || here < 0;
        inp = { mx: ux * (run ? 1 : .3), mz: uz * (run ? 1 : .3) }; const k = hexAt(c.x + ux * .5, c.z + uz * .5); if (c.on && (k < 0 || T[k] === 2) && hyp(c.vx, c.vz) > 2) inp.j = S.r() < [.12, .3, .6][c.skill];
      } else inp = {};
    }
    ctl(S, c, inp, dt, { floor, sp: 5.6, dive: 9 });
    if (c.on) { const i = hexAt(c.x, c.z); if (i >= 0 && R.T[c.lay][i] === 0 && S.t > 1) { R.T[c.lay][i] = 1; S.ev.push({ t: 'hstep', id: c.id }); } }
    if (c.y < hexY(R.L - 1) - 5) { S.ev.push({ t: 'fall', id: c.id }); drop(S, c, 'runter'); }
  }
  collide(S, act(S), 5); if (alive(S).length <= S.goal) return survivors(S); return !act(S).length;
};

/* ---------- 7. Dschungel-Sprint und Finale „Kronengipfel“: gemeinsamer Parcours ---------- */
// Plattform: {x,y,z,w,d, ry? (Rampe: Höhenzuwachs über d), ax/ay/az+sp+ph (bewegt sich), cp (Rücksetzpunkt), rd (rund)}
export const platPos = (p, t) => { if (!p.sp) return p; const s = Math.sin(t * p.sp + p.ph); return { x: p.x + (p.ax || 0) * s, y: p.y + (p.ay || 0) * s, z: p.z + (p.az || 0) * s }; };
function trackSprint(S) {
  const P = [], H = [], r = S.r; let z = 0, y = 0; const add = (w, d, o) => { const p = Object.assign({ x: 0, y, z: z + d / 2, w, d }, o); P.push(p); z += d; return p; }, gap = g => { z += g; };
  P.push({ x: 0, y: 0, z: -4, w: 16, d: 12, cp: 1 }); z = 2;
  const seg = {
    haemmer: () => { const p = add(7, 15); for (let i = 0; i < 3; i++) H.push({ k: 'ham', x: 0, y: p.y, z: p.z - 4.6 + i * 4.6, sp: 1.7 + r() * .5, ph: r() * 6, r: 1.05 }); },
    steine: () => { gap(2.1); for (let i = 0; i < 4; i++) { add(3.6, 3.2, { x: (i % 2 ? 1 : -1) * 1.7, rd: 1 }); if (i < 3) gap(1.5); } gap(2.1); },
    floesse: () => { gap(1.9); for (let i = 0; i < 3; i++) { add(4.6, 3.6, { ax: 2.4, sp: .8 + i * .12, ph: i * 2.1 }); gap(1.7); } },
    balken: () => { const p = add(9, 13); H.push({ k: 'bar', x: 0, y: p.y, z: p.z - 2.8, len: 4.6, sp: 1.35 }, { k: 'bar', x: 0, y: p.y, z: p.z + 3.4, len: 4.6, sp: -1.6 }); },
    rampe: () => { add(7, 12, { ry: 3 }); const q = P[P.length - 1]; for (let i = 0; i < 3; i++) H.push({ k: 'log', x: (i - 1) * 2.1, z0: q.z + 6, z1: q.z - 6, y0: y + 3, y1: y, sp: 4 + i * .5, ph: i * 1.3 + r(), r: .55 }); y += 3; add(7, 4); },
    pilze: () => { const p = add(10, 13); [[-2.8, -3.6], [.4, -2], [3, -3.8], [-1.6, 1.4], [2.2, 2], [-3.4, 4], [.6, 4.6]].forEach(([a, b]) => H.push({ k: 'bump', x: a, y: p.y, z: p.z + b, r: .95 })); },
    lianen: () => { gap(1.8); for (let i = 0; i < 2; i++) { add(3.4, 6.4, { x: (i ? -1 : 1) * .6 }); H.push({ k: 'ham', x: 0, y, z: P[P.length - 1].z, sp: 2 + r() * .4, ph: r() * 6, r: .95 }); gap(1.8); } },
  };
  const ks = Object.keys(seg); for (let i = ks.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [ks[i], ks[j]] = [ks[j], ks[i]]; }
  ks.slice(0, 6).forEach(k => { seg[k](); add(8, 5, { cp: 1 }); });
  const f = add(14, 12, { cp: 1, fin: 1 }); return { P, H, finZ: f.z - 3.5, vip: [0, f.y, f.z + 3], fall: 9 };
}
function trackGipfel(S) {
  const P = [{ x: 0, y: 0, z: -13, w: 15, d: 9, cp: 1 }], H = [], r = S.r, n = 30; let a = Math.PI, y = 0;
  for (let i = 0; i < n; i++) {
    const cp = i % 4 === 3, big = cp || i % 8 === 1, R0 = 9.4, sm = 3.2 - i * .018, st = (big ? 4.6 : sm) / R0; a += st / 2 + .2; y += cp ? .5 : .95; const m = !big && i % 3 === 1 && i > 3;
    P.push(Object.assign({ x: +(Math.sin(a) * R0).toFixed(2), y: +y.toFixed(2), z: +(Math.cos(a) * R0).toFixed(2), w: big ? 4.6 : sm, d: big ? 4.6 : sm, rd: 1 }, cp ? { cp: 1 } : {}, m ? { ay: .5, sp: 1.2 + r() * .5, ph: r() * 6 } : {})); const p = P[P.length - 1];
    a += st / 2 + .015;
  }
  // letzte Stufen führen zur Mitte, dort steht die Krone
  const q = P[P.length - 1], l = hyp(q.x, q.z); P.push({ x: q.x / l * 4.9, y: q.y + .8, z: q.z / l * 4.9, w: 2.8, d: 2.8, rd: 1 }, { x: 0, y: q.y + 1.5, z: 0, w: 6, d: 6, rd: 1, fin: 1 });
  return { P, H, crown: [0, q.y + 1.5, 0], fall: 5, top: q.y + 1.5 };
}
const platFloor = (P, t, x, z, y, c) => { let best = null; for (let i = 0; i < P.length; i++) { const p = P[i], q = platPos(p, t), dx = x - q.x, dz = z - q.z; if (p.rd ? dx * dx + dz * dz > (p.w / 2 + .12) ** 2 : Math.abs(dx) > p.w / 2 + .12 || Math.abs(dz) > p.d / 2 + .12) continue; const h = q.y + (p.ry ? p.ry * clamp(dz / p.d + .5, 0, 1) : 0); if (h <= y + .45 && (best === null || h > best)) { best = h; if (c) c._pl = i; } } return best; };
export const hazPos = (h, t) => { if (h.k === 'ham') { const a = 1.15 * Math.sin(t * h.sp + h.ph), L = 5.4; return { x: h.x + Math.sin(a) * L, y: h.y + 6.5 - Math.cos(a) * L, z: h.z, a, v: Math.cos(t * h.sp + h.ph) }; } if (h.k === 'bar') return { a: t * h.sp }; if (h.k === 'log') { const L = h.z0 - h.z1, k = ((t * h.sp + h.ph * h.sp) % (L + 4)) / L; return { x: h.x, z: h.z0 - k * L, y: h.y0 + (h.y1 - h.y0) * Math.min(1, k) + h.r, k }; } return h; };
function startTrack(S, T) {
  const a = alive(S); a.forEach((c, i) => { c.x = ((i % 8) - 3.5) * 1.6; c.z = T.P[0].z + 3 - Math.floor(i / 8) * 1.7; c.cp = 0; c.wp = 1; c.prg = 0; c.lat = (S.r() - .5) * 1.6; c.greed = Math.min(1, .8 + S.r() * .1 + c.skill * .05); c.wt = 0; });
  return Object.assign(T, { time: (T.crown ? 150 : 110) * S.D.time, tm: 0 });
}
START.parcours = S => startTrack(S, trackSprint(S)); START.gipfel = S => startTrack(S, trackGipfel(S));
function stepTrack(S, dt, IN) {
  const R = S.R, P = R.P, H = R.H; R.time -= dt; const t0 = R.tm; R.tm += dt; const t = R.tm;
  for (const c of act(S)) {
    if (c.on && c._pl >= 0 && P[c._pl].sp) { const a = platPos(P[c._pl], t0), b = platPos(P[c._pl], t); c.x += b.x - a.x; c.y += b.y - a.y; c.z += b.z - a.z; }
    let inp = IN[c.id] || {}; if (isBot(c)) inp = trackBot(S, c, dt);
    if (c.resp > 0) { c.resp -= dt; inp = {}; }
    ctl(S, c, inp, dt, { floor: (x, z, y, k) => platFloor(P, t, x, z, y, k), dive: 10.5 });
    if (c.on) { const i = c._pl; if (P[i].cp && i > c.cp) { c.cp = i; if (!P[i].fin) S.ev.push({ t: 'cp', id: c.id }); } if (i >= c.wp) c.wp = Math.min(P.length - 1, i + 1); c.prg = i + (P[i].rd ? 0 : clamp((c.z - P[i].z) / P[i].d + .5, 0, .99)); }
    for (const h of H) {
      const q = hazPos(h, t);
      if (h.k === 'ham') { if (hyp(q.x - c.x, q.y - c.y - .7, q.z - c.z) < h.r + .5) hit(S, c, Math.sign(q.v) * 1, (c.z - q.z) * .3, 10, 5, .8, 'hammer'); }
      else if (h.k === 'log') { if (q.k <= 1.02 && Math.abs(q.x - c.x) < 1.3 && Math.abs(q.z - c.z) < h.r + .22 && c.y < q.y + h.r * .4 && c.y > q.y - 2) hit(S, c, 0, -1, 8, 4.5, .6, 'stamm'); }
      else if (h.k === 'bump') { const dx = c.x - h.x, dz = c.z - h.z; if (Math.abs(c.y - h.y) < 1.4 && hyp(dx, dz) < h.r + .42) { hit(S, c, dx, dz, 8.5, 3.5, .3, 'pilz'); c.hb = h.x * 7 + h.z; } }
      else if (h.k === 'bar' && Math.abs(c.y - h.y) < .72) { const dx = c.x - h.x, dz = c.z - h.z, sa = Math.sin(q.a), ca = Math.cos(q.a), along = dx * sa + dz * ca, perp = dx * ca - dz * sa; if (Math.abs(along) < h.len + .2 && Math.abs(perp) < .52) { const s = Math.sign(along * h.sp) || 1; hit(S, c, ca * s, -sa * s, 9, 4.5, .7, 'balken'); } }
    }
    const base = P[Math.max(0, c.cp)]; if (c.y < P[clamp(c.wp - 1, 0, P.length - 1)].y - R.fall && c.y < base.y - 3) { c.x = base.x + (S.r() - .5) * 2; c.z = base.z + (S.r() - .5) * (R.crown ? 1 : 2); c.y = base.y; c.vx = c.vz = c.vy = 0; c.stun = c.dash = 0; c.on = true; c.wp = c.cp + 1; c.resp = .6; c._pl = c.cp; S.ev.push({ t: 'resp', id: c.id }); }
    if (R.crown ? (c.on && c.y > R.top - .3 && hyp(c.x, c.z) < 1.5) : (c.on && c.z > R.finZ)) { setSafe(S, c); if (R.crown) { c.prg = 999; break; } }
  }
  alive(S).forEach(c => { if (c.safe && !R.crown) { const z = R.finZ + 3 + (c.id % 4); if (c.z < z) ctl(S, c, { mx: 0, mz: .6 }, dt, { floor: (x, zz, y) => platFloor(P, t, x, zz, y) }); else c.vx = c.vz = 0; } });
  collide(S, act(S), 5); const safe = alive(S).filter(c => c.safe).length;
  if (safe >= S.goal || R.time <= 0) { act(S).sort((a, b) => a.prg - b.prg).forEach(c => { if (alive(S).length > S.goal) eliminate(S, c, R.time <= 0 ? 'zeit' : 'langsam'); else rescue(S, c); }); return true; }
  return !act(S).length;
}
function trackBot(S, c, dt) {
  const R = S.R, P = R.P, t = R.tm, i = clamp(c.wp, 0, P.length - 1), q = platPos(P[i], t + .3), p = P[i], hw = p.rd ? p.w * .3 : p.w / 2 - .8, hd = p.rd ? p.d * .3 : p.d / 2 - .9;
  if (!c.on) { return c.tx === undefined ? {} : to(c, c.tx, c.tz, 1); }
  let tx = clamp(p.rd ? q.x + c.lat * .4 : clamp(c.x, q.x - hw, q.x + hw) * .7 + (q.x + c.lat) * .3, q.x - hw, q.x + hw), tz = clamp(c.z, q.z - hd, q.z + hd); const last = i === P.length - 1 && c._pl === i;
  if (last) { tx = R.crown ? 0 : c.lat; tz = R.crown ? 0 : R.finZ + 2; } c.tx = tx; c.tz = tz; const inp = to(c, tx, tz, c.greed), dx = tx - c.x, dz = tz - c.z, d = hyp(dx, dz) || 1, ux = dx / d, uz = dz / d;
  for (const h of R.H) {
    const ddz = h.z - c.z, ddx = (h.x || 0) - c.x;
    if (h.k === 'ham' && ddz > .9 && ddz < 2.5 && c.skill + S.r() * 1.2 > .5) { const f = hazPos(h, t + ddz / 5.4); if (Math.abs(f.x - c.x) < 2 && c.wt < 2.5) { c.wt += dt; return { mx: 0, mz: 0 }; } }
    else if (h.k === 'bump' && ddz > -.3 && ddz < 2.6 && Math.abs(ddx) < 1.55) { inp.mx = clamp((ddx > 0 ? -1 : 1) + (Math.abs(c.x) > 3.6 ? -Math.sign(c.x) * 1.6 : 0), -1, 1); inp.mz = .55; }
    else if (h.k === 'bar' && hyp(ddx, ddz) < h.len + 1 && Math.abs(c.y - h.y) < 1) { const g = Math.atan2(-ddx, -ddz); let w = (g - t * h.sp) * Math.sign(h.sp); w = ((w % Math.PI) + Math.PI) % Math.PI; const eta = w / Math.abs(h.sp); if (eta > .1 && eta < .32 && S.r() < [.2, .35, .6][c.skill]) inp.j = true; }
    else if (h.k === 'log') { const l = hazPos(h, t), e = l.z - c.z; if (l.k < 1 && Math.abs(l.x - c.x) < 1.5 && e > .6 && e < 2.6 && S.r() < [.12, .2, .4][c.skill]) inp.j = true; }
  }
  c.wt = Math.max(0, c.wt - dt * .3);
  const edge = k => { const f = platFloor(P, t, c.x + ux * k, c.z + uz * k, c.y + .3); return f === null || f < c.y - 1; };
  if (edge(.75) || q.y > c.y + .4 && d < 4) {     // Kante oder Stufe: springen, wenn das Ziel erreichbar ist
    const f = platPos(p, t + .55), ex = Math.max(0, Math.abs(f.x - c.x) - (p.rd ? p.w * .42 : p.w / 2)), ez = Math.max(0, Math.abs(f.z - c.z) - (p.rd ? p.d * .42 : p.d / 2)), dist = hyp(ex, ez);
    if (dist < (f.y > c.y + .4 ? 2.3 : 3.3) && f.y < c.y + 1.4 || c.wt > 3) { inp.j = true; const l = hyp(inp.mx, inp.mz) || 1; inp.mx /= l; inp.mz /= l; c.wt = 0; } else if (edge(.5)) { c.wt += dt; return { mx: 0, mz: 0 }; }
  }
  return inp;
}
STEP.parcours = stepTrack; STEP.gipfel = stepTrack;

/* ---------- 8. Zeigerwalze ---------- */
export const WALZE_R = 9;
START.walze = S => { const a = alive(S); ring(a, 5.6); a.forEach((c, i) => { c.home = 3.6 + (i % 3) * 1.5; c.err = 1; }); return { bars: [{ a: 0, sp: 1.15 }], time: 90, dir: 1, next: 15, vip: [0, .2, 14] }; };
STEP.walze = (S, dt, IN) => {
  const R = S.R; R.time -= dt; const el = 90 - R.time, sp = Math.min(2.7, 1.15 + el * .021);
  if (R.next - el < 1.2 && !R.warn) { R.warn = 1; S.ev.push({ t: 'warn' }); } if (el >= R.next) { R.next += 10 + S.r() * 5; R.dir *= -1; R.warn = 0; S.ev.push({ t: 'rev' }); }
  if (el > 20 && R.bars.length < 2) { R.bars.push({ a: R.bars[0].a + Math.PI / 2, sp: 0 }); S.ev.push({ t: 'bar2' }); }
  R.bars.forEach((b, i) => { const v = el < 2.2 ? 0 : (i ? -R.dir * sp * .55 : R.dir * sp) ; b.sp += (v - b.sp) * Math.min(1, dt * 6); b.a += b.sp * dt; });
  const floor = (x, z) => { const d = hyp(x, z); return d < WALZE_R + .1 ? 0 : null; };
  for (const c of act(S)) {
    let inp = IN[c.id] || {}; const ang = Math.atan2(c.x, c.z), rad = hyp(c.x, c.z) || 1;
    if (isBot(c)) {
      inp = to(c, c.x / rad * c.home, c.z / rad * c.home, .6);
      c.th = c.th || [0, 0];
      R.bars.forEach((b, i) => { if (Math.abs(b.sp) < .3) { c.th[i] = 0; return; } let w = (ang - b.a) * Math.sign(b.sp); w = ((w % Math.PI) + Math.PI) % Math.PI; const eta = w / Math.abs(b.sp); if (eta > .62) c.th[i] = 0; else if (!c.th[i] && eta < .55) c.th[i] = S.r() < [.06, .036, .02][c.skill] + el * .0012 ? .001 : .24 + S.r() * .1; if (c.th[i] && eta < c.th[i]) { inp.j = true; } });
    }
    ctl(S, c, inp, dt, { floor, dive: 9 }); const d = hyp(c.x, c.z); if (d < 1.9 && c.y > -.5) { c.x *= 1.9 / (d || 1); c.z *= 1.9 / (d || 1); }
    if (el > 3.4 && c.y > -.3 && c.y < .62) for (const b of R.bars) { const sa = Math.sin(b.a), ca = Math.cos(b.a), along = c.x * sa + c.z * ca, perp = c.x * ca - c.z * sa; if (Math.abs(along) < WALZE_R && Math.abs(perp) < .5) { const s = Math.sign(along * b.sp) || 1, dd = d || 1; hit(S, c, ca * s + c.x / dd * 1.1, -sa * s + c.z / dd * 1.1, 10.5 + Math.abs(b.sp), 6, 1, 'walze'); } }
    if (c.y < -5) { S.ev.push({ t: 'fall', id: c.id }); drop(S, c, 'runter'); }
  }
  collide(S, act(S), 5); if (alive(S).length <= S.goal || R.time <= 0) return survivors(S); return !act(S).length;
};

/* ---------- 9. Sternzeichen (Merk dir die Platten) ---------- */
export const SYM = { n: 4, s: 3.5, icons: ['★', '☾', '♥', '♦', '⚡', '☀'] };
export const symPos = i => ({ x: ((i % SYM.n) - (SYM.n - 1) / 2) * SYM.s, z: (Math.floor(i / SYM.n) - (SYM.n - 1) / 2) * SYM.s });
START.symbol = S => { const a = alive(S); a.forEach((c, i) => { const p = symPos((i * 5) % 16); c.x = p.x + (S.r() - .5) * 1.6; c.z = p.z + (S.r() - .5) * 1.6; }); return symLap(S, { lap: 0, vip: [0, .2, 12] }); };
function symLap(S, R) {
  R.lap++; const kinds = Math.min(6, 2 + R.lap), all = Array.from({ length: 16 }, (_, i) => i % kinds); for (let i = 15; i > 0; i--) { const j = (S.r() * (i + 1)) | 0; [all[i], all[j]] = [all[j], all[i]]; }
  R.sym = all; R.want = -1; R._want = (S.r() * kinds) | 0; R.phase = 'show'; R.pt = Math.max(2.6, 5 - R.lap * .35) * S.D.time; act(S).forEach(c => { c.goT = -1; c.lost = false; }); const nl = Math.ceil((alive(S).length - S.goal) / Math.max(1, 4 - R.lap)); act(S).filter(isBot).sort((a, b) => a.skill - b.skill + (S.r() - .5) * 2.5).slice(0, nl).forEach(c => { c.lost = true; }); S.ev.push({ t: 'symshow', lap: R.lap }); return R;
}
STEP.symbol = (S, dt, IN) => {
  const R = S.R; R.pt -= dt;
  if (R.pt <= 0) {
    if (R.phase === 'show') { R.phase = 'go'; R.want = R._want; R.pt = Math.max(2.3, 4.4 - R.lap * .3) * S.D.time; S.ev.push({ t: 'symgo', k: R.want }); }
    else if (R.phase === 'go') { R.phase = 'drop'; R.pt = 2.4; S.ev.push({ t: 'symdrop' }); }
    else { if (R.lap >= 8) return survivors(S); symLap(S, R); }
  }
  const tile = (x, z) => { const i = Math.floor(x / SYM.s + SYM.n / 2), j = Math.floor(z / SYM.s + SYM.n / 2); return i < 0 || j < 0 || i >= SYM.n || j >= SYM.n ? -1 : j * SYM.n + i; };
  const down = i => R.phase === 'drop' && R.pt < 2.2 && R.pt > .5 && R.sym[i] !== R.want, floor = (x, z) => { const i = tile(x, z); return i < 0 || down(i) ? null : 0; };
  for (const c of act(S)) {
    let inp = IN[c.id] || {};
    if (isBot(c)) {
      if (R.phase === 'show') { if (c.goT < 0 || hyp(c.tx - c.x, c.tz - c.z) < .4) { const p = symPos((S.r() * 16) | 0); c.goT = 1; c.tx = p.x; c.tz = p.z; } inp = to(c, c.tx, c.tz, .35); }
      else if (R.phase === 'go') { if (c.goT !== 2) { c.goT = 2; c.dl = (.25 + S.r() * .6) * S.D.react; let best = 0, bd = 1e9; for (let i = 0; i < 16; i++) { const okT = c.lost && alive(S).length > S.goal ? R.sym[i] !== R.want : R.sym[i] === R.want; if (!okT) continue; const p = symPos(i), d = hyp(p.x - c.x, p.z - c.z) + S.r(); if (d < bd) { bd = d; best = i; } } const p = symPos(best); c.tx = p.x + (S.r() - .5) * 1.7; c.tz = p.z + (S.r() - .5) * 1.7; } c.dl -= dt; inp = c.dl < 0 ? to(c, c.tx, c.tz, 1) : {}; }
      else inp = R.phase === 'drop' && c.on ? to(c, c.tx, c.tz, .5) : {};
    }
    ctl(S, c, inp, dt, { floor, dive: 9 }); if (c.y < -6) { S.ev.push({ t: 'fall', id: c.id }); drop(S, c, 'runter'); }
  }
  collide(S, act(S), 5); if (alive(S).length <= S.goal && (R.phase !== 'drop' || R.pt < .6)) return survivors(S); return !act(S).length;
};

/* ---------- 10. Kanonenbucht ---------- */
START.kanonen = S => { alive(S).forEach((c, i, a) => { const n = Math.ceil(a.length / 3); c.x = ((i % n) - (n - 1) / 2) * 1.7; c.z = (Math.floor(i / n) - 1) * 2.6; }); return { w: 19, d: 13, shots: [], _nx: 2, sid: 0, time: 80, vip: [0, .2, 13] }; };
STEP.kanonen = (S, dt, IN) => {
  const R = S.R; R.time -= dt; const el = 80 - R.time; if (el > 32) { R.w = Math.max(9, 19 - (el - 32) * .28); R.d = Math.max(7, 13 - (el - 32) * .17); }
  R._nx -= dt; if (R._nx <= 0) { R._nx = Math.max(.24, 1.05 - el * .013); const a = act(S), c = S.r() < .55 && a.length ? a[(S.r() * a.length) | 0] : null, x = c ? c.x + c.vx * .4 + (S.r() - .5) * 2 : (S.r() - .5) * R.w, z = c ? c.z + c.vz * .4 + (S.r() - .5) * 2 : (S.r() - .5) * R.d; R.shots.push({ i: ++R.sid, x: +clamp(x, -R.w / 2, R.w / 2).toFixed(2), z: +clamp(z, -R.d / 2, R.d / 2).toFixed(2), t: 1.55 * Math.max(.72, 1 - el * .004), r: 2.1 }); S.ev.push({ t: 'shot', i: R.sid }); }
  const floor = (x, z) => Math.abs(x) < R.w / 2 + .15 && Math.abs(z) < R.d / 2 + .15 ? 0 : null;
  R.shots = R.shots.filter(s => { s.t -= dt; if (s.t > 0) return true; S.ev.push({ t: 'boom', x: s.x, z: s.z }); for (const c of act(S)) { const dx = c.x - s.x, dz = c.z - s.z, d = hyp(dx, dz); if (d < s.r + .3 && c.y < 2 && c.y > -1) hit(S, c, dx || .1, dz, 12.5 - d * 1.6, 6.5, .85, 'kanone'); } return false; });
  for (const c of act(S)) {
    let inp = IN[c.id] || {};
    if (isBot(c)) {
      let mx = 0, mz = 0; for (const s of R.shots) { const dx = c.x - s.x, dz = c.z - s.z, d = hyp(dx, dz), lim = [.75, 1, 1.25][c.skill]; if (d < s.r + .7 && s.t < lim && (s.i * 13 + c.id * 7) % 100 > [34, 20, 9][c.skill]) { mx += dx / (d || 1) * 2; mz += dz / (d || 1) * 2; } }
      const ex = Math.abs(c.x) / (R.w / 2), ez = Math.abs(c.z) / (R.d / 2); if (ex > .72) mx -= Math.sign(c.x) * 1.6; if (ez > .7) mz -= Math.sign(c.z) * 1.6; if (!mx && !mz) { mx = Math.sin(S.t * .5 + c.id * 2) * .4 - c.x * .04; mz = Math.cos(S.t * .43 + c.id * 3) * .4 - c.z * .06; } inp = { mx, mz };
    }
    ctl(S, c, inp, dt, { floor, dive: 9.5 }); if (c.y < -4.5) { S.ev.push({ t: 'fall', id: c.id, w: 1 }); drop(S, c, 'wasser'); }
  }
  collide(S, act(S), 6); if (alive(S).length <= S.goal || R.time <= 0) return survivors(S); return !act(S).length;
};

/* ---------- 11. Eisschatz ---------- */
export const ICE_R = 12.5;
const gemAt = (S, R, x, z, v) => { R.gems.push({ i: ++R.gid, x: +x.toFixed(2), z: +z.toFixed(2), v }); };
function gemRnd(S, R, v) { const g = S.r() * PI2, r = Math.sqrt(S.r()) * (ICE_R - 1.5); gemAt(S, R, Math.cos(g) * r, Math.sin(g) * r, v); }
START.schatz = S => { ring(alive(S), 8.5); const R = { gems: [], gid: 0, time: 50, _nx: 0, _g: 7 }; for (let i = 0; i < 12; i++) gemRnd(S, R, 1); return R; };
STEP.schatz = (S, dt, IN) => {
  const R = S.R; R.time -= dt; R._nx -= dt; R._g -= dt; const a = act(S), max = 8 + a.length; if (R._nx <= 0 && R.gems.length < max) { R._nx = .22; gemRnd(S, R, 1); } if (R._g <= 0) { R._g = 8; gemRnd(S, R, 5); S.ev.push({ t: 'gold' }); }
  for (const c of a) {
    let inp = IN[c.id] || {};
    if (isBot(c)) { c.think = (c.think || 0) - dt; if (c.think <= 0 || !R.gems.some(g => g.i === c.gi)) { c.think = .5 + S.r() * [1.2, .7, .4][c.skill]; let best = null, bd = 1e9; for (const g of R.gems) { const d = hyp(g.x - c.x, g.z - c.z) / (g.v > 1 ? 2.4 : 1) + S.r() * [6, 4, 2][c.skill]; if (d < bd) { bd = d; best = g; } } c.gi = best ? best.i : -1; } const g = R.gems.find(q => q.i === c.gi); if (g) { inp = to(c, g.x - c.vx * .25, g.z - c.vz * .25, [.7, .82, .94][c.skill]); } const v = a.find(o => o !== c && o.pts > 5 && hyp(o.x - c.x, o.z - c.z) < 2.2); if (v && S.r() < [.003, .008, .016][c.skill]) { inp = to(c, v.x, v.z, 1); inp.d = true; } }
    ctl(S, c, inp, dt, { acc: 11, sp: 6.6, dive: 11, dashDrag: 1.2 });
    const d = hyp(c.x, c.z); if (d > ICE_R - .5) { const nx = c.x / d, nz = c.z / d, v = c.vx * nx + c.vz * nz; c.x = nx * (ICE_R - .5); c.z = nz * (ICE_R - .5); if (v > 0) { c.vx -= nx * v * 1.5; c.vz -= nz * v * 1.5; } }
    if (c.stun <= 0 && c.y < 1.2) R.gems = R.gems.filter(g => { if (hyp(g.x - c.x, g.z - c.z) > .85) return true; c.pts += g.v; S.ev.push({ t: 'gem', id: c.id, v: g.v }); return false; });
  }
  collide(S, a, 8, (p, q) => { const n = Math.min(3, q.pts); q.pts -= n; for (let i = 0; i < n; i++) { const g = S.r() * PI2; let x = q.x + Math.cos(g) * 1.7, z = q.z + Math.sin(g) * 1.7; const d = hyp(x, z); if (d > ICE_R - 1) { x *= (ICE_R - 1) / d; z *= (ICE_R - 1) / d; } gemAt(S, R, x, z, 1); } });
  if (R.time > 0) return false; act(S).sort((x, y) => x.pts - y.pts || x.skill - y.skill).forEach(c => { if (alive(S).length > S.goal) eliminate(S, c, 'punkte'); else c.safe = true; }); return true;
};

/* ---------- 12. Schubs-Finale ---------- */
START.finale = S => { ring(alive(S), 5); return { r: 10, minR: 2.8, time: 0, pu: null, _pt: 9 }; };
STEP.finale = (S, dt, IN) => {
  const R = S.R; R.time += dt; R.r = Math.max(R.minR, 10 - Math.max(0, R.time - 6) * .115 * (R.time > 60 ? 2 : 1)); const a = act(S);
  R._pt -= dt; if (R._pt <= 0 && !R.pu) { R._pt = 13; const g = S.r() * PI2, d = S.r() * (R.r - 1.5); R.pu = { x: +(Math.cos(g) * d).toFixed(2), z: +(Math.sin(g) * d).toFixed(2) }; S.ev.push({ t: 'pu' }); }
  const floor = (x, z) => hyp(x, z) < R.r + .2 ? 0 : null;
  for (const c of a) {
    let inp = IN[c.id] || {};
    if (isBot(c) && !c.falling) {
      let tgt = null, bd = 1e9; for (const o of a) if (o !== c && o.y > -1) { const d = hyp(o.x - c.x, o.z - c.z) + (o === c.prev ? .6 : 0); if (d < bd) { bd = d; tgt = o; } } const dc = hyp(c.x, c.z) || 1;
      if (dc > R.r - 1.7) inp = { mx: -c.x / dc, mz: -c.z / dc }; else if (R.pu && c.skill > 0 && hyp(R.pu.x - c.x, R.pu.z - c.z) < 6) inp = to(c, R.pu.x, R.pu.z, 1);
      else if (tgt) { const s = Math.sin(S.t * 1.3 + c.id * 2) * .5, m = to(c, tgt.x, tgt.z, .8); inp = { mx: m.mx - m.mz * s, mz: m.mz + m.mx * s }; }
      const late = R.time > 45 ? 1.6 : 1; if (tgt && bd < 2.4 && c.cool <= 0 && S.r() < [.02, .038, .065][c.skill] * late * dt * 60) { inp = to(c, tgt.x, tgt.z, 1); inp.d = true; }
      if (c.stun <= 0 && tgt && tgt.dash > 0 && bd < 2.6 && c.on && S.r() < [.01, .03, .07][c.skill]) inp.j = true;
    }
    ctl(S, c, c.falling ? {} : inp, dt, { floor, sp: 5.4, dive: 13, hop: 0, dashT: .3, dashDrag: 1.6 });
    if (R.pu && hyp(R.pu.x - c.x, R.pu.z - c.z) < 1.1 && c.y < 1.5) { c.big = 8; R.pu = null; S.ev.push({ t: 'big', id: c.id }); }
    if (!c.falling && c.y < -.6) { c.falling = true; S.ev.push({ t: 'fall', id: c.id }); }
    if (c.y < -6) { if (alive(S).length > 1) eliminate(S, c, 'runter'); else { Object.assign(c, { falling: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, on: true }); } }
  }
  collide(S, a.filter(c => !c.falling), 11.5); return alive(S).length <= 1;
};

/* ---------- Gesamtschritt ---------- */
export function step(S, dt, IN) {
  if (S.done || !S.R) return false; S.t += dt; flyOut(S, dt); const end = STEP[S.round](S, dt, IN || {});
  if (end && !alive(S).length) { const l = S.cons.filter(c => c.outRound === S.k).sort((a, b) => b.outT - a.outT || a.place - b.place)[0]; if (l) { Object.assign(l, { alive: true, out: false, outRound: -1, place: 0, safe: true, falling: false, x: 0, y: 0, z: 0 }); S.pot -= 100; S.ev.push({ t: 'saved', id: l.id }); } }   // nie alle raus
  if (end) { S.R.done = true; S.ev.push({ t: 'roundEnd', round: S.round }); } return end;
}
export function packR(R) { if (!R) return null; const o = {}; for (const k in R) if (k[0] !== '_') o[k] = R[k]; return o; }
