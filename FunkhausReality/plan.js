/* Funkhaus Reality – Grundriss (rein): Räume, Wände, Möbel, Plätze zum Benutzen, Kollision und Wegfindung. Maße in Metern.
   x nach rechts, z nach vorn (Garten). Arena, Geheimraum und Supermarkt liegen weit weg vom Haus. */
export const ROOMS = {
  schlaf: { n: 'Schlafzimmer', b: [-16, -12, -7, -4] }, bad: { n: 'Bad', b: [-7, -12, -2.5, -4] }, sprech: { n: 'Sprechzimmer', b: [-2.5, -12, 2.5, -4] }, chef: { n: 'Chef-Suite', b: [2.5, -12, 9, -4] },
  bauschlaf: { n: 'Baustelle · Schlaflager', b: [9, -12, 18, -4], bau: 1 }, kueche: { n: 'Küche', b: [-16, -4, -7, 5] }, wohn: { n: 'Luxus-Loft', b: [-7, -4, 9, 5] }, bau: { n: 'Baustelle', b: [9, -4, 18, 5], bau: 1 },
  garten: { n: 'Garten', b: [-16, 5, 9, 18] }, baugarten: { n: 'Hinterhof', b: [9, 5, 18, 18], bau: 1 }, geheim: { n: 'Geheimraum', b: [37, -11, 43, -5] }, markt: { n: 'Supermarkt', b: [36, 4, 46, 12] }
};
export const ARENA = { x: 0, z: 60, w: 18, d: 12 };
/** Trennwand am Durchgang zwischen den Bereichen; im Garten steht sie vor dem Drahtzaun */
export const GATE = { x: 9, z1: 0, z2: 2 };
export const roomAt = (x, z) => { for (const k in ROOMS) { const b = ROOMS[k].b; if (x >= b[0] && x < b[2] && z >= b[1] && z < b[3]) return k; } return ''; };
// Wände: [x1, z1, x2, z2, Art] – Art: '' Wand, 'g' Glas, 'h' Hecke/Zaun, 'd' Drahtzaun; Türen sind Lücken
const h = (z, xs, a = '') => { const o = []; for (let i = 0; i < xs.length; i += 2) o.push([xs[i], z, xs[i + 1], z, a]); return o; }, v = (x, zs, a = '') => { const o = []; for (let i = 0; i < zs.length; i += 2) o.push([x, zs[i], x, zs[i + 1], a]); return o; };
export const WALLS = [
  ...h(-12, [-16, 18]), ...v(-16, [-12, 5]), ...v(18, [-12, 5]), ...h(18, [-16, 18], 'h'), ...v(-16, [5, 18], 'h'), ...v(18, [5, 18], 'h'),
  ...h(-4, [-16, -12.3, -10.7, -5.55, -3.95, -0.8, 0.8, 4.95, 6.55, 12.7, 14.3, 18]), ...v(-7, [-12, -4]), ...v(-2.5, [-12, -4]), ...v(2.5, [-12, -4]), ...v(9, [-12, 0, 2, 5]), ...v(9, [5, 18], 'd'),
  ...h(5, [-16, -12.4, -10.6, -0.4, 2.4, 9], 'g'), ...h(5, [9, 12.7, 14.3, 18]), ...h(-11, [37, 43]), ...h(-5, [37, 43]), ...v(37, [-11, -5]), ...v(43, [-11, -5]),
  ...h(4, [36, 46]), ...h(12, [36, 46]), ...v(36, [4, 12]), ...v(46, [4, 12])
];
// Möbel: [Art, x, z, Drehung°, Breite, Tiefe] – Breite/Tiefe = Stellfläche vor der Drehung
export const FURN = [
  ['sofa', -2, -2.5, 0, 2.2, 0.9], ['sofa', -4.9, 0.3, 90, 2.2, 0.9], ['sofa', 0.9, 0.3, -90, 2.2, 0.9], ['ctisch', -2, 0.3, 0, 1.3, 0.8], ['led', 3, -3.85, 0, 3.6, 0.2], ['dj', 3, -2.7, 0, 1.8, 0.7], ['telefon', 7.9, -3.1, 0, 0.5, 0.5], ['pflanze1', -6.4, 4.3, 0, 0.6, 0.6], ['pflanze2', 8.3, 4.3, 0, 0.6, 0.6], ['pflanze2', 7.6, -4.9, 0, 0.5, 0.5],
  ['zeile', -15.6, -0.6, 90, 6.2, 0.7], ['kuehl', -15.55, 3.4, 90, 1.0, 0.75], ['insel', -12.6, 0.4, 90, 2.8, 1.0], ['tisch', -9.2, 1, 90, 3.0, 1.05], ...[-0.1, 1, 2.1].flatMap(z => [['stuhl', -10.1, z, 90, 0.45, 0.45], ['stuhl', -8.3, z, -90, 0.45, 0.45]]),
  ...[-14.6, -12.2, -9.8].map((x, i) => ['bett', x, -10.7, 0, 1.7, 2.1, i]), ['bett', -14.7, -6.4, 90, 1.7, 2.1, 3], ['schrank', -8.2, -10.9, 0, 1.0, 0.6], ['pflanze1', -7.6, -4.7, 0, 0.5, 0.5],
  ['dusche', -6.2, -10.9, 0, 1.4, 1.8], ['dusche', -4.4, -10.9, 0, 1.4, 1.8], ['wasch', -2.95, -7.4, -90, 3.0, 0.6],
  ['sprechstuhl', 0, -9.6, 0, 1.2, 1.1], ['kamera', 0, -5.2, 180, 0.1, 0.1],
  ['kingbett', 5.2, -10.7, 0, 2.1, 2.2], ['sessel', 8.2, -8.4, -90, 0.9, 0.9], ['kuehl', 8.45, -10.6, -90, 0.9, 0.7], ['pflanze2', 3.1, -4.7, 0, 0.5, 0.5],
  ...[10.3, 12.1, 13.9, 15.7].map((x, i) => ['feldbett', x, -10.8, 0, 0.85, 2, i]), ['feldbett', 16.9, -6.5, 90, 0.85, 2, 4], ['kisten', 9.8, -5.1, 0, 1, 1],
  ['feuertonne', 13.4, 0.6, 0, 0.7, 0.7], ['bank', 13.4, -1.4, 0, 2.2, 0.45], ['bank', 11.2, 0.8, 90, 2.2, 0.45], ['bank', 15.6, 0.8, -90, 2.2, 0.45], ['gaskocher', 17.4, 2.8, -90, 1.6, 0.6], ['eimerdusche', 17.2, -3.1, 0, 1, 1], ['kisten', 9.8, 4.2, 20, 1.1, 0.9], ['geruest', 16.2, 4.5, 0, 2.6, 0.5],
  ['pool', -9.6, 12.6, 0, 8, 5], ['liege', -12.5, 8.4, 0, 0.8, 1.9], ['liege', -10.6, 8.4, 0, 0.8, 1.9], ['liege', -8.7, 8.4, 0, 0.8, 1.9], ['whirl', -1.4, 14.7, 0, 3.2, 3.2], ['feuer', 4.4, 9.8, 0, 1.2, 1.2], ['bank2', 4.4, 7.9, 0, 2.2, 0.5], ['bank2', 4.4, 11.8, 180, 2.2, 0.5], ['bank2', 6.6, 9.8, -90, 2.2, 0.5],
  ['hantel', 6.3, 15.6, 0, 1.4, 2], ['laufband', 3.8, 15.6, 0, 0.9, 1.9], ['palme', -15, 6.4, 0, 0.6, 0.6], ['palme', -15, 16.8, 0, 0.6, 0.6], ['palme', 1.2, 17, 0, 0.6, 0.6], ['palme', 8.1, 17, 0, 0.6, 0.6],
  ['kiosk', 13.5, 16.6, 0, 3, 1.4], ['kisten', 10, 16.8, 10, 1.2, 1.2], ['reifen', 16.6, 9, 0, 1.2, 1.2], ['betonmischer', 10.4, 8.2, 30, 1.3, 1], ['holz', 16.9, 14, 90, 2.2, 0.8], ['monitorwand', 40, -10.7, 0, 4, 0.3], ['sessel', 40, -7.6, 180, 0.9, 0.9],
  ['mregal', 38.2, 4.4, 0, 3, 0.5], ['mregal', 41.4, 4.4, 0, 3, 0.5], ['mregal', 36.4, 8, 90, 3.6, 0.5], ['mregal', 39.6, 7.95, 0, 2.6, 1], ['mregal', 43.9, 4.45, 0, 2.7, 0.8], ['mregal', 43.2, 8, 0, 1.8, 1.2], ['mregal', 43.4, 11, 0, 2.2, 0.7]
];
const FLACH = { dj: 0, kamera: 1 };
// Plätze: hier passiert etwas. pose = Bewegung, y = Höhe, dreh = Blickrichtung °
const S = (id, kind, x, z, dreh, pose, o) => Object.assign({ id, kind, x, z, r: dreh * Math.PI / 180, pose, y: 0 }, o);
export const SPOTS = [
  ...[-2.55, -1.45].map((x, i) => S('sofaA' + i, 'sofa', x, -2.45, 0, 'sit', { fx: x, fz: -1.55 })), ...[-0.25, 0.85].map((z, i) => S('sofaB' + i, 'sofa', -4.85, z, 90, 'sit', { fx: -3.9, fz: z })), ...[-0.25, 0.85].map((z, i) => S('sofaC' + i, 'sofa', 0.85, z, -90, 'sit', { fx: -0.1, fz: z })),
  S('kochen', 'koch', -14.9, -0.6, -90, 'talk'), S('kochen2', 'koch', -13.55, 0.6, 90, 'talk'), S('kuehl', 'essen', -14.75, 3.4, -90, 'drink'), S('chefkuehl', 'essen', 7.7, -10.4, 90, 'drink', { chef: 1 }),
  ...[-0.1, 1, 2.1].flatMap((z, i) => [S('tischA' + i, 'tisch', -10.1, z, 90, 'sit', { fx: -10.9, fz: z }), S('tischB' + i, 'tisch', -8.3, z, -90, 'sit', { fx: -7.5, fz: z })]),
  ...[-14.6, -12.2, -9.8].flatMap((x, i) => [S('bett' + i + 'a', 'bett', x - 0.42, -10.8, 0, 'lie', { y: 0.62, fx: i ? x - 1.2 : x, fz: i ? -9.8 : -9.3 }), S('bett' + i + 'b', 'bett', x + 0.42, -10.8, 0, 'lie', { y: 0.62, fx: x + 1.15, fz: -9.8 })]), S('bett3a', 'bett', -14.8, -6.82, 90, 'lie', { y: 0.62, fx: -13.2, fz: -7.6 }), S('bett3b', 'bett', -14.8, -5.98, 90, 'lie', { y: 0.62, fx: -13.2, fz: -5.2 }),
  S('king', 'bett', 5.2, -10.8, 0, 'lie', { y: 0.66, fx: 6.7, fz: -10, chef: 1 }), S('sessel', 'sofa', 8.15, -8.4, -90, 'sit', { fx: 7.2, fz: -8.4, chef: 1 }),
  ...[10.3, 12.1, 13.9, 15.7].map((x, i) => S('feld' + i, 'bett', x, -10.8, 0, 'lie', { y: 0.45, fx: x + 0.85, fz: -9.4, bau: 1 })), S('feld4', 'bett', 16.8, -6.5, 90, 'lie', { y: 0.45, fx: 15.6, fz: -5.7, bau: 1 }),
  S('dusche1', 'dusche', -6.2, -10.9, 0, 'idle', { fx: -6.2, fz: -9.5 }), S('dusche2', 'dusche', -4.4, -10.9, 0, 'idle', { fx: -4.4, fz: -9.5 }), S('spiegel1', 'spiegel', -3.7, -8, 90, 'idle'), S('spiegel2', 'spiegel', -3.7, -6.8, 90, 'talk'),
  S('sprech', 'sprech', 0, -8.9, 0, 'sit', { y: 0.05, fx: 0, fz: -8.4 }), S('telefon', 'telefon', 7.3, -2.6, 135, 'talk'),
  ...[[4.2, 0.4], [5.6, 0.2], [6.6, 1.4], [5.2, 2], [3.9, 2.6], [6.4, 3]].map((p, i) => S('tanz' + i, 'tanz', p[0], p[1], 180, i % 2 ? 'dance3' : 'dance1')),
  ...[-3.3, -1.4, 0.5].map((o, i) => S('pool' + i, 'pool', -9.6 + o, 11.6 + (i % 2) * 1.6, i * 120, 'idle', { y: -1.05, fx: -9.6 + o, fz: 9.72 })), ...[-12.5, -10.6, -8.7].map((x, i) => S('liege' + i, 'liege', x, 8.4, 0, 'sonnen', { y: 0.42, fx: x + 0.95, fz: 8.4 })),
  ...[0, 90, 180, 270].map((a, i) => S('whirl' + i, 'whirl', -1.4 + Math.sin(a * Math.PI / 180) * -0.95, 14.7 + Math.cos(a * Math.PI / 180) * -0.95, a, 'sit', { y: 0.12, fx: -1.4 + (i === 1 ? -2 : i === 3 ? 2 : 0), fz: 14.7 + (i === 0 ? -2 : i === 2 ? 2 : 0) })),
  ...[-0.55, 0.55].flatMap((o, i) => [S('feuerA' + i, 'feuer', 4.4 + o, 7.95, 0, 'sit', { fx: 4.4 + o, fz: 8.7 }), S('feuerB' + i, 'feuer', 4.4 + o, 11.75, 180, 'sit', { fx: 4.4 + o, fz: 11 }), S('feuerC' + i, 'feuer', 6.55, 9.8 + o, -90, 'sit', { fx: 5.8, fz: 9.8 + o })]),
  S('hantel', 'sport', 5.2, 15.4, 90, 'cheer'), S('laufband', 'sport', 3.8, 15.5, 180, 'run', { y: 0.2, fx: 3.8, fz: 14.1 }),
  S('bauherd', 'koch', 16.7, 2.8, 90, 'talk', { bau: 1 }), S('bauessen', 'essen', 16.7, 2.1, 90, 'drink', { bau: 1 }), S('eimer', 'dusche', 17.1, -2.95, 0, 'idle', { bau: 1, fx: 16.2, fz: -2.4 }), ...[-0.6, 0.6].flatMap((o, i) => [S('bankA' + i, 'feuer', 13.4 + o, -1.4, 0, 'sit', { fx: 13.4 + o, fz: -0.75, bau: 1 }), S('bankB' + i, 'feuer', 11.2, 0.8 + o, 90, 'sit', { fx: 11.9, fz: 0.8 + o, bau: 1 }), S('bankC' + i, 'feuer', 15.6, 0.8 + o, -90, 'sit', { fx: 14.9, fz: 0.8 + o, bau: 1 })]),
  S('reifen', 'sport', 16.1, 10.3, 180, 'cheer', { bau: 1 }), S('kiosk', 'kiosk', 13.5, 15.4, 0, 'talk', { bau: 1 }), S('ruf', 'ruf', 9.55, 3.3, -90, 'telefon', { bau: 1 }), S('klappe', 'klappe', 8.45, 2.9, 90, 'talk'), S('zaunL', 'zaun', 8.3, 12, 90, 'talk'), S('zaunB', 'zaun', 9.7, 12, -90, 'talk', { bau: 1 }),
  ...[[1.9, -1.45], [3, -1.6], [4.2, -1.45]].map((p, i) => S('tv' + i, 'tv', p[0], p[1], 180, 'umsehen')), ...[[10.4, -2.3], [11.2, -2.5], [12, -2.3]].map((p, i) => S('tvb' + i, 'tv', p[0], p[1], 180, 'umsehen', { bau: 1 })),
  // Supermarkt: vor jedem Regal ein Platz, die Kasse beendet den Einkauf
  ...[[37.3, 5.4, 180, 'toast'], [38.2, 5.4, 180, 'hafer'], [39.1, 5.4, 180, 'nudeln'], [40.5, 5.4, 180, 'sosse'], [41.4, 5.4, 180, 'ketchup'], [42.3, 5.4, 180, 'chips'], [43.2, 5.65, 180, 'grill'], [44.05, 5.65, 180, 'wurst'], [44.9, 5.65, 180, 'kaese'], [37.4, 6.9, -90, 'dosen'], [37.4, 8, -90, 'kaffee'], [37.4, 9.1, -90, 'haushalt'],
    [39, 8.95, 180, 'schoko'], [40.2, 8.95, 180, 'creme'], [39, 6.95, 0, 'eier'], [40.2, 6.95, 0, 'cola'], [41.8, 7.6, 90, 'obst'], [41.8, 8.45, 90, 'kartoffeln']].map(p => S('m_' + p[3], 'markt', p[0], p[1], p[2], 'aufheben', { markt: 1, ware: p[3] })), S('kasse', 'kasse', 42.6, 10.1, 0, 'talk', { markt: 1 })
];
SPOTS.forEach(s => { if (s.fx == null) { s.fx = s.x; s.fz = s.z; } if (s.bau == null) s.bau = 0; });
export const spot = id => SPOTS.find(s => s.id === id);
// ---------------------------------------------------------------- Kollision
const R = [];   // feste Rechtecke [x1, z1, x2, z2]
for (const w of WALLS) R.push([Math.min(w[0], w[2]) - 0.1, Math.min(w[1], w[3]) - 0.1, Math.max(w[0], w[2]) + 0.1, Math.max(w[1], w[3]) + 0.1, 1]);
for (const f of FURN) { if (FLACH[f[0]]) continue; const q = Math.abs(Math.round(f[3] / 90)) % 2, w = (q ? f[5] : f[4]) / 2, d = (q ? f[4] : f[5]) / 2; R.push([f[1] - w, f[2] - d, f[1] + w, f[2] + d, 0]); }
const GR = [GATE.x - 0.12, GATE.z1, GATE.x + 0.12, GATE.z2, 1];
export const SOLIDS = R;
const hit = (r, x, z, q) => x > r[0] - q && x < r[2] + q && z > r[1] - q && z < r[3] + q;
export const blocked = (x, z, zaun, q = 0.28) => { for (const r of R) if (hit(r, x, z, q)) return true; return !!zaun && hit(GR, x, z, q); };
/** Bewegung mit Gleiten an Hindernissen */
export function move(p, dx, dz, zaun) { const q = 0.26; const fest = blocked(p.x, p.z, zaun, q); if (fest || !blocked(p.x + dx, p.z, zaun, q)) p.x += dx; if (fest || !blocked(p.x, p.z + dz, zaun, q)) p.z += dz; return p; }
/** Kamera: freie Länge des Strahls bis zur nächsten Wand (0…1) */
export function ray(x0, z0, x1, z1, zaun) { let t = 1; const dx = x1 - x0, dz = z1 - z0; for (const r of zaun ? [...R, GR] : R) { if (!r[4]) continue; let a = 0, b = 1; for (const [o, d, lo, hi] of [[x0, dx, r[0] - 0.12, r[2] + 0.12], [z0, dz, r[1] - 0.12, r[3] + 0.12]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { a = 2; break; } continue; } let u = (lo - o) / d, w = (hi - o) / d; if (u > w) [u, w] = [w, u]; a = Math.max(a, u); b = Math.min(b, w); } if (a <= b && a > 0 && a < t) t = a; } return t; }
// ---------------------------------------------------------------- Wege (A* auf 0,4-m-Raster)
const C = 0.4, X0 = -16.4, Z0 = -12.4, NX = 158, NZ = 78, grid = [new Uint8Array(NX * NZ), new Uint8Array(NX * NZ)];
for (let k = 0; k < 2; k++) for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) grid[k][j * NX + i] = blocked(X0 + i * C, Z0 + j * C, k, 0.27) ? 1 : 0;
const cell = (x, z, g) => { let i = Math.round((x - X0) / C), j = Math.round((z - Z0) / C), best = -1, bd = 1e9; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= NX || q >= NZ || g[q * NX + p]) continue; const X = X0 + p * C, Z = Z0 + q * C, d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; best = q * NX + p; } } return best; };
const G = new Float32Array(NX * NZ), P = new Int32Array(NX * NZ), F = new Float32Array(NX * NZ);
const frei = (x0, z0, x1, z1, k) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.2); for (let i = 1; i < n; i++) if (blocked(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, k, 0.27)) return false; return true; };
/** Weg als Punktliste oder null, wenn nicht erreichbar */
export function path(x0, z0, x1, z1, zaun = false) {
  const g = grid[zaun ? 1 : 0], a = cell(x0, z0, g), b = cell(x1, z1, g); if (a < 0 || b < 0) return null; G.fill(1e9); P.fill(-1); const open = [a], bx = b % NX, bz = (b / NX) | 0; G[a] = 0; const H = c => Math.hypot(c % NX - bx, ((c / NX) | 0) - bz); F[a] = H(a); const zu = new Uint8Array(NX * NZ);
  while (open.length) {
    let m = 0; for (let i = 1; i < open.length; i++) if (F[open[i]] < F[open[m]]) m = i; const c = open[m]; open[m] = open[open.length - 1]; open.pop(); if (zu[c]) continue; zu[c] = 1; if (c === b) break; const ci = c % NX, cj = (c / NX) | 0;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= NX || j >= NZ) continue; const n = j * NX + i; if (g[n] || zu[n] || (di && dj && (g[cj * NX + i] || g[j * NX + ci]))) continue; const s = G[c] + (di && dj ? 1.414 : 1); if (s < G[n]) { G[n] = s; F[n] = s + H(n); P[n] = c; open.push(n); } }
  }
  if (P[b] < 0 && a !== b) return null; const l = []; for (let c = b; c >= 0; c = P[c]) l.push([X0 + (c % NX) * C, Z0 + ((c / NX) | 0) * C]); l.reverse();
  const out = [l[0]]; let i = 0; while (i < l.length - 1) { let j = Math.min(l.length - 1, i + 14); while (j > i + 1 && !frei(l[i][0], l[i][1], l[j][0], l[j][1], zaun)) j--; out.push(l[j]); i = j; } if (!blocked(x1, z1, zaun, 0.2)) out.push([x1, z1]); return out.slice(1).length ? out.slice(1) : [[x1, z1]];
}
