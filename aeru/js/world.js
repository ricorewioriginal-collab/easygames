/* AERU – Welt: Gelände aus Hochflächen, Rampen und Wegen (Höhenfeld), Oberflächen, Wasser, Pflanzen, Kollision.
   Ein Level beschreibt nur Knoten (Hochflächen) und Verbindungen; alles Sichtbare und Begehbare entsteht hier. */
import * as T from 'three';
import { tex, uTime, fluid, rng, noise2, fbm, sicht } from './kit.js'; import { baeume, Wiese, felsgruppe, kanten } from './natur.js';
const { min, max, abs, sqrt, hypot, floor, PI, sin, cos, atan2 } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
// Abstand Punkt–Strecke, t = Lage auf der Strecke (0..1), s = Seite
function seg(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((px - ax) * dx + (pz - az) * dz) / L2), qx = ax + dx * t - px, qz = az + dz * t - pz; return [sqrt(qx * qx + qz * qz), t]; }

export class World {
  constructor(L, Q, theme) {
    this.L = L; this.Q = Q; this.th = theme; this.g = new T.Group(); this.col = []; this.solids = []; this.zellen = new Map(); this.r = rng(L.seed || 7);
    const S = this.S = L.size || 240; this.res = L.res || (S > 300 ? 1.25 : 1); this.N = Math.round(S / this.res) + 1; this.m = L.mitte || 0; this.o = this.m - S / 2;
    this.nodes = {}; for (const [k, n] of Object.entries(L.nodes || {})) this.nodes[k] = { id: k, x: n[0], z: n[1], h: n[2], r: n[3], ...(n[4] || {}) };
    this.links = (L.links || []).map(l => ({ a: this.nodes[l[0]], b: this.nodes[l[1]], kind: l[2] || 'ramp', w: l[3]?.w || (l[2] === 'path' ? 5 : 4.6), ...(l[3] || {}) }));
    for (const l of this.links) { const len = hypot(l.b.x - l.a.x, l.b.z - l.a.z) || 1, rn = n => n.r * min(n.rx || 1, n.rz || 1) * 0.84 / len; let ta = rn(l.a), tb = rn(l.b); if (ta + tb > 0.7) { const q = 0.7 / (ta + tb); ta *= q; tb *= q; } l.ta = ta; l.tb = tb; l.len = len; }
    const lo = (L.base?.h ?? 0) - 8; this.nl = Object.values(this.nodes).map(n => { const k = 1 / min(n.rx || 1, n.rz || 1); n.far = (n.r + (n.wob ?? 3.2) * 0.5 + max(0, n.h - lo) / (n.cliff ?? 2.4) + 2) * (n.rx || n.rz ? max(n.rx || 1, n.rz || 1) : 1); return n; });
    this.waterY = L.water ?? -99; this.killY = L.kill ?? (this.waterY > -90 ? this.waterY - 0.6 : (L.base?.h ?? 0) - 30);
    this.heights(); this.mesh(); this.water(); this.bridges();
  }
  /* ---------- Höhen */
  hAt(x, z, roh) { // rohe Formel (für Gitter)
    const B = this.L.base || {}, R = this.S / 2; let h = (B.h ?? 0) + (B.amp ?? 1.2) * (fbm(x * (B.f ?? 0.025) + 11, z * (B.f ?? 0.025) - 4) - 0.45) * 2;
    if (B.bowl) { const d = hypot(x - (B.cx || 0), z - (B.cz || 0)) / (B.bowl * R); h -= (1 - min(1, d * d)) * (B.dip || 0); }
    // Dünen: lange flache Luvseite, steile Leeseite, geschwungene Kämme
    if (B.duene) { const q = (x * 0.45 + z * 0.9 + (fbm(x * 0.012 + 3, z * 0.012) - 0.5) * 90) / 52, f = q - floor(q), b = f < 0.7 ? ss(0, 1, f / 0.7) : 1 - ss(0, 1, (f - 0.7) / 0.3); h += b * 8 * B.duene * (0.35 + fbm(x * 0.014 + 20, z * 0.014 + 7)); }
    // Bergring am Rand (Weltgrenze)
    const er = max(abs(x), abs(z)) * 0.6 + hypot(x, z) * 0.4, edge = (B.edge ?? 0.82) * R; if (er > edge && B.ring !== 0) { h += this.ringH(x, z, er, edge, R, B); }
    // Faltpapier: Gelände aus großen, ebenen Dreiecken
    if (B.falt && !roh) { const g = B.falt, u = x / g, v = z / g, i = floor(u), j = floor(v), f = u - i, q = v - j, M = this.fm ||= new Map(), c = (a, b) => { const k = a * 4096 + b; let w = M.get(k); if (w === undefined) { w = this.hAt(a * g, b * g, 1) + (noise2(a * 5.3 + 1, b * 7.1) - 0.5) * (B.falth ?? 9); M.set(k, w); } return w; }; const a = c(i, j), d = c(i + 1, j + 1); h = (i + j) & 1 ? f + q < 1 ? a + (c(i + 1, j) - a) * f + (c(i, j + 1) - a) * q : d + (c(i, j + 1) - d) * (1 - f) + (c(i + 1, j) - d) * (1 - q) : f > q ? a + (c(i + 1, j) - a) * f + (d - c(i + 1, j)) * q : a + (c(i, j + 1) - a) * q + (d - c(i, j + 1)) * f; }
    if (roh) return h;
    for (const p of this.L.pits || []) { const d = hypot(x - p[0], z - p[1]); if (d < p[2]) h = min(h, p[3] + (d / p[2]) ** 4 * 2); }
    for (const n of this.nl) {
      const dx = x - n.x, dz = z - n.z; if (dx * dx + dz * dz > n.far * n.far) continue; const c = cos(n.rot || 0), s = sin(n.rot || 0), u = (dx * c - dz * s) / (n.rx || 1), v = (dx * s + dz * c) / (n.rz || 1), d = hypot(u, v) + (fbm(x * 0.09 + n.x, z * 0.09 + n.z) - 0.5) * (n.wob ?? 3.2);
      const f = d < n.r ? n.h + (n.dome || 0) * (1 - (d / n.r) ** 2) : n.h - (d - n.r) * (n.cliff ?? 2.4) - (n.cliff2 ? max(0, d - n.r - 2) * n.cliff2 : 0);
      h = n.sink ? min(h, d < n.r ? n.h : h) : smax(h, f, n.k ?? 1.6);
    }
    for (const l of this.links) { if (l.kind === 'glide' || l.kind === 'bridge' || l.kind === 'stein' || l.kind === 'none') continue; const [d, t0] = seg(x, z, l.a.x, l.a.z, l.b.x, l.b.z); if (d > 30) continue; const t = clamp((t0 - l.ta) / (1 - l.ta - l.tb)), e = l.kind === 'path' ? t : t * 0.6 + t * t * (3 - 2 * t) * 0.4, hy = l.a.h + (l.b.h - l.a.h) * e, w = l.w / 2 + (fbm(x * 0.1, z * 0.1) - 0.5) * 1.6; const f = d < w ? hy : hy - (d - w) * (l.side ?? 1.6); h = smax(h, f, 1.2); }
    return this.L.form ? this.L.form(x, z, h) : h;
  }
  /* Bergring: gezackte Gipfel, Felsstufen mit Simsen (dort wachsen Bäume und Gras), kein glatter Wall */
  ringH(x, z, er, edge, R, B) {
    const q0 = (er - edge) / (R - edge), q = q0 < 1 ? q0 : 1 + (1 - 1 / (1 + (q0 - 1) * 2)) * 0.35, a = atan2(z, x), rg = B.ring ?? 38, vary = 0.75 + 0.5 * fbm(a * 3 + 5, er * 0.03);
    const rid = 1 - abs(fbm(a * 7.5 + 2, q * 1.6 + 9) * 2 - 1), rid2 = 1 - abs(fbm(a * 19 + 7, q * 3 + 1) * 2 - 1);
    const hill = rg * 0.5 * ss(0, 0.9, q) * vary * (0.7 + 0.6 * fbm(x * 0.03 + 8, z * 0.03)), c = max(0, (q - 0.62) / 0.38);
    let raw = rg * vary * 0.4 * c ** 1.6 + rg * c ** 2 * (rid * rid * 0.42 + rid2 * 0.12);
    if (B.terr === 0) return hill + raw;
    const st = (B.terr ?? 6) * (0.8 + 0.4 * fbm(a * 2 + 1, 3)), w = raw / st + (fbm(x * 0.045 + 4, z * 0.045 - 2) - 0.5) * 0.7, i = floor(w), f = w - i;
    return hill + max(0, (i + ss(0.55, 0.95, f)) * st);
  }
  heights() {
    const N = this.N, H = this.H = new Float32Array(N * N), W = this.W = new Float32Array(N * N * 4), r = this.res, o = this.o;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = this.hAt(o + i * r, o + j * r);
    // Bemalung: Weg, Fels, Zweitboden, Schatten
    const paths = this.links.filter(l => l.kind === 'path' || l.kind === 'ramp' || l.road).map(l => [l.a.x, l.a.z, l.b.x, l.b.z, l.w * 0.42]);
    for (const rd of this.L.roads || []) { const w = rd.w || 2.4; for (let i = 0; i + 1 < rd.p.length; i++) paths.push([rd.p[i][0], rd.p[i][1], rd.p[i + 1][0], rd.p[i + 1][1], w]); }
    this.paths = paths; const th = this.th;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, x = o + i * r, z = o + j * r, hx = H[j * N + min(N - 1, i + 1)] - H[j * N + max(0, i - 1)], hz = H[min(N - 1, j + 1) * N + i] - H[max(0, j - 1) * N + i], sl = hypot(hx, hz) / (2 * r);
      let p = 0; for (const s of paths) { if (x < min(s[0], s[2]) - s[4] - 2 || x > max(s[0], s[2]) + s[4] + 2 || z < min(s[1], s[3]) - s[4] - 2 || z > max(s[1], s[3]) + s[4] + 2) continue; const [d] = seg(x, z, s[0], s[1], s[2], s[3]); if (d < s[4] + 1) p = max(p, 1 - ss(s[4] - 0.6, s[4] + 0.9, d + (noise2(x * 0.7, z * 0.7) - 0.5) * 0.9)); }
      for (const q of this.L.plaetze || []) { const n = q.n; const d = hypot(x - q.x, z - q.z); if (d < q.r + 1) p = max(p, 1 - ss(q.r - 0.6, q.r + 0.8, d + (noise2(x * 0.7, z * 0.7) - 0.5) * 0.8)); }
      const h = H[k], rock = ss(0.85, 1.2, sl + (noise2(x * 0.2, z * 0.2) - 0.5) * 0.25), sand = this.waterY > -90 ? 1 - ss(this.waterY + 0.3, this.waterY + 1.4, h) : 0, alt = clamp(ss(0.52, 0.72, fbm(x * (th.altF || 0.035) + 3, z * (th.altF || 0.035))) * (th.alt ?? 0.6) + sand);
      if (this.L.belag?.(x, z)) { W[k * 4] = 1; continue; } W[k * 4] = p * (1 - rock); W[k * 4 + 1] = rock; W[k * 4 + 2] = alt; W[k * 4 + 3] = 0;
    }
    // Schatten in Mulden (einfache Höhlung)
    for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) { const k = j * N + i, a = (H[k - 2] + H[k + 2] + H[k - 2 * N] + H[k + 2 * N]) / 4 - H[k]; W[k * 4 + 3] = clamp(a * 0.45); }
    this.hell = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = o + i * r, z = o + j * r; this.hell[k] = (0.8 + fbm(x * 0.02, z * 0.02) * 0.42) * (1 - W[k * 4 + 3] * 0.45); }
  }
  /* Karte für die Wiese: dicht auf grünem Boden, licht an Wegen, leer unter Gebäuden */
  wiese(th, Q) {
    const N = this.N, r = this.res, o = this.o, W = this.W, H = this.H, g = this.gras = new Float32Array(N * N), b = this.blum = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = o + i * r, z = o + j * r; if (H[k] < this.waterY + 0.3) continue; g[k] = clamp(1 - W[k * 4] * 1.5) * clamp(1 - W[k * 4 + 1] * 1.6) * clamp(1 - W[k * 4 + 2] * (th.sandig ? 1.2 : 0.35)) * (0.72 + 0.4 * noise2(x * 0.16 + 5, z * 0.16)); b[k] = g[k] * ss(0.42, 0.62, fbm(x * 0.055 + 31, z * 0.055 - 7)) * (th.blumig ?? 1); }
    for (const c of [...this.col, ...this.solids]) { if (c.baum || c.bridge && c.top - this.terrain(c.x, c.z) > 1.2) continue; const R = (c.r || hypot(c.hw, c.hd)) + 0.8; for (let j = floor((c.z - R - o) / r); j <= (c.z + R - o) / r; j++) for (let i = floor((c.x - R - o) / r); i <= (c.x + R - o) / r; i++) if (i >= 0 && j >= 0 && i < N && j < N && this.inside(c, o + i * r, o + j * r, 0.3)) { g[j * N + i] = 0; b[j * N + i] = 0; } }
    for (const [x, z, R] of this.kahl || []) for (let j = floor((z - R - o) / r); j <= (z + R - o) / r; j++) for (let i = floor((x - R - o) / r); i <= (x + R - o) / r; i++) if (i >= 0 && j >= 0 && i < N && j < N && hypot(o + i * r - x, o + j * r - z) < R) { g[j * N + i] *= 0.12; b[j * N + i] = 0; }
    const w = new Wiese(this, th, Q); this.g.add(w.g); return w;
  }
  // Boden unter (x, z) – mit Plattformen und Dächern, deren Oberkante unter y + Stufe liegt
  ground(x, z, y = 1e9, step = 0.55) { let g = this.terrain(x, z); for (const c of this.nah(x, z)) { if (c.fest) continue; if (!this.inside(c, x, z, 0)) continue; const t = c.da ? this.oben(c, x, z) : c.top; if (t <= y + step && t > g) g = t; } return g; }
  // Oberkante an dieser Stelle: 'sattel' = Satteldach (First entlang der Breite), 'kegel' = Spitzdach, 'kuppel' = Kuppel, 'bogen' = Brückenbogen
  oben(c, x, z) { const dx = x - c.x, dz = z - c.z; if (c.da === 'kegel') { const q = 1 - min(1, hypot(dx, dz) / c.r); return c.top + c.rh * (q * 0.45 + q * q * 0.55); } if (c.da === 'kuppel') { const q = min(1, hypot(dx, dz) / c.r); return c.top + c.rh * sqrt(1 - q * q); } const cs = cos(c.rot || 0), sn = sin(c.rot || 0), v = abs(dx * sn + dz * cs) / c.hd; return c.top + c.rh * (1 - min(1, v)) ** 1.25; }
  nah(x, z) { return this.zellen.get(floor(x / 8) * 4096 + floor(z / 8)) || LEER; }
  merken(c) { const R = (c.r || hypot(c.hw, c.hd)) + 1.2; for (let i = floor((c.x - R) / 8); i <= floor((c.x + R) / 8); i++) for (let j = floor((c.z - R) / 8); j <= floor((c.z + R) / 8); j++) { const k = i * 4096 + j; let l = this.zellen.get(k); if (!l) this.zellen.set(k, l = []); l.push(c); } return c; }
  // beweglicher Körper (Drachenballon): aus den alten Zellen nehmen, neu eintragen
  bewege(c, x, z, top) { const R = (c.r || hypot(c.hw, c.hd)) + 1.2; for (let i = floor((c.x - R) / 8); i <= floor((c.x + R) / 8); i++) for (let j = floor((c.z - R) / 8); j <= floor((c.z + R) / 8); j++) { const l = this.zellen.get(i * 4096 + j), k = l ? l.indexOf(c) : -1; if (k >= 0) l.splice(k, 1); } c.x = x; c.z = z; c.top = top; return this.merken(c); }
  terrain(x, z) { const N = this.N, r = this.res, fx = clamp((x - this.o) / r, 0, N - 1.001), fz = clamp((z - this.o) / r, 0, N - 1.001), i = floor(fx), j = floor(fz), u = fx - i, v = fz - j, H = this.H, k = j * N + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v; }
  normal(x, z, out) { const e = 0.6; return out.set(this.terrain(x - e, z) - this.terrain(x + e, z), 2 * e, this.terrain(x, z - e) - this.terrain(x, z + e)).normalize(); }
  inside(c, x, z, rad) { const dx = x - c.x, dz = z - c.z; if (c.r) return dx * dx + dz * dz < (c.r + rad) ** 2; const cs = cos(c.rot || 0), sn = sin(c.rot || 0), u = dx * cs - dz * sn, v = dx * sn + dz * cs; return abs(u) < c.hw + rad && abs(v) < c.hd + rad; }
  // Hindernis: Körper bei (x, z) mit Füßen auf y stößt an Felsen/Mauer/Säule
  blocked(x, z, y, rad = 0.35, step = 0.55) { const B = this.S / 2 - 3; if (abs(x - this.m) > B || abs(z - this.m) > B) return true; if (this.terrain(x, z) > y + step) return true; for (const c of this.nah(x, z)) { const t = c.da ? this.oben(c, x, z) : c.top; if (t > y + step && (c.fest ? (c.bot ?? -1e9) : c.top - (c.th || 0.6)) < y + 1.1 && this.inside(c, x, z, rad)) return true; } return false; }
  // Hang zu steil? Fester Blick voraus, damit die Grenze bei jeder Bildrate gleich ist (etwa 50 Grad)
  steil(x, z, dx, dz, y) { const l = hypot(dx, dz); if (l < 1e-5) return false; const h = this.terrain(x, z); return y < h + 0.35 && this.terrain(x + dx / l * 0.5, z + dz / l * 0.5) - h > 0.62; }
  // Sprungpilz unter den Füßen? → Absprungtempo
  padAt(x, z, y) { for (const c of this.nah(x, z)) if (c.bounce && abs(y - c.top) < 0.5 && this.inside(c, x, z, 0)) return c.bounce; return 0; }
  verdeckt(x, y, z) { for (const c of this.nah(x, z)) { if (c.baum || c.bridge || (c.r || min(c.hw, c.hd)) < 0.5) continue; const t = c.da ? this.oben(c, x, z) : c.top; if (y < t + 0.2 && y > (c.fest ? c.top - 30 : c.top - (c.th || 0.6)) - 0.2 && this.inside(c, x, z, 0.25)) return true; } return false; }
  raus(p, rad, step, dt) { // steckt jemand in einem festen Körper (von oben hineingefallen), gleitet er seitlich heraus
    if (!this.blocked(p.x, p.z, p.y, rad, step)) return false; for (const c of this.nah(p.x, p.z)) { const t = c.da ? this.oben(c, p.x, p.z) : c.top; if (t <= p.y + step || (c.fest ? c.bot ?? -1e9 : c.top - (c.th || 0.6)) >= p.y + 1.1 || !this.inside(c, p.x, p.z, rad)) continue; let x = p.x - c.x, z = p.z - c.z; const l = hypot(x, z); if (l < 0.05) { x = 1; z = 0; } else { x /= l; z /= l; } const k = min(0.12, 7 * dt), nx = p.x + x * k, nz = p.z + z * k; if (this.terrain(nx, nz) < p.y + 1.2) { p.x = nx; p.z = nz; p.y = max(p.y, this.terrain(nx, nz)); return true; } } return false; }
  addBox(x, z, hw, hd, top, rot = 0, o = {}) { const c = { x, z, hw, hd, top, rot, ...o }; if (o.solid) c.fest = 1; (o.solid ? this.solids : this.col).push(c); return this.merken(c); }
  addCyl(x, z, r, top, o = {}) { const c = { x, z, r, top, ...o }; if (o.solid !== false) c.fest = 1; (c.fest ? this.solids : this.col).push(c); return this.merken(c); }
  /* ---------- Netz */
  mesh() {
    const N = this.N, r = this.res, o = this.o, H = this.H, P = new Float32Array(N * N * 3), Nn = new Float32Array(N * N * 3), C = new Float32Array(N * N * 3), th = this.th, c = new T.Color();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = o + i * r, z = o + j * r; P[k * 3] = x; P[k * 3 + 1] = H[k]; P[k * 3 + 2] = z; const hx = H[j * N + min(N - 1, i + 1)] - H[j * N + max(0, i - 1)], hz = H[min(N - 1, j + 1) * N + i] - H[max(0, j - 1) * N + i], l = hypot(hx, 2 * r, hz); Nn[k * 3] = -hx / l; Nn[k * 3 + 1] = 2 * r / l; Nn[k * 3 + 2] = -hz / l; c.setScalar(this.hell[k]).toArray(C, k * 3); }
    const at = { position: new T.BufferAttribute(P, 3), normal: new T.BufferAttribute(Nn, 3), color: new T.BufferAttribute(C, 3), aW: new T.BufferAttribute(this.W, 4) }, mt = terrainMat(th), K = 48, G = this.ground3d = new T.Group();
    for (let J = 0; J < N - 1; J += K) for (let I = 0; I < N - 1; I += K) { const i1 = min(N - 1, I + K), j1 = min(N - 1, J + K), ix = new Uint32Array((i1 - I) * (j1 - J) * 6), b = new T.Box3(); let q = 0; for (let j = J; j < j1; j++) for (let i = I; i < i1; i++) { const a = j * N + i, e = a + N + 1; ix[q++] = a; ix[q++] = a + N; ix[q++] = a + 1; ix[q++] = a + 1; ix[q++] = a + N; ix[q++] = e; b.expandByPoint(V.set(P[a * 3], P[a * 3 + 1], P[a * 3 + 2])); b.expandByPoint(V.set(P[e * 3], P[e * 3 + 1], P[e * 3 + 2])); }
      const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(ix, 1)); g.boundingSphere = b.getBoundingSphere(new T.Sphere()); g.boundingSphere.radius += 2; const me = new T.Mesh(g, mt); me.receiveShadow = true; me.userData.own = 1; me.userData.ownMat = 1; G.add(me); }
    this.g.add(G);
  }
  water() { if (this.waterY < -90) { if (this.L.sea) { const f = fluid(this.L.sea, 1600, 1600, 0, this.L.seaY ?? -14, 0, this.th.seaC || {}); this.g.add(f); } return; } const f = fluid(this.th.waterK || 'wasser', this.S * 1.6, this.S * 1.6, 0, this.waterY, 0, this.th.waterC || {}); f.material.transparent = true; this.g.add(f); this.waterMesh = f; }
  /* ---------- Brücken: Holzplanken mit Seilen; begehbar */
  bridges() {
    const wood = new T.MeshStandardMaterial({ map: tex('wood_d'), normalMap: tex('wood_n', false), color: '#c89a6a', roughness: 0.85 }), rope = new T.MeshStandardMaterial({ color: '#8a6a44', roughness: 1 }), G = new T.Group(), plank = new T.BoxGeometry(1, 0.12, 0.5), post = new T.CylinderGeometry(0.08, 0.1, 1.2, 6);
    const pl = [], po = []; for (const l of this.links.filter(l => l.kind === 'bridge')) { const dx = l.b.x - l.a.x, dz = l.b.z - l.a.z, ax = l.a.x + dx * l.ta, az = l.a.z + dz * l.ta, bx = l.b.x - dx * l.tb, bz = l.b.z - dz * l.tb, len = hypot(bx - ax, bz - az), n = Math.ceil(len / 0.55), ang = atan2(bx - ax, bz - az), w = l.w || 3.2;
      for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = l.a.h + (l.b.h - l.a.h) * t - sin(t * PI) * (l.sag ?? 0.5); pl.push([x, y - 0.06, z, ang, w, (i * 7 % 5) * 0.02]); if (i % 4 === 0) for (const s of [-1, 1]) po.push([x + cos(ang) * s * w * 0.5, y + 0.5, z - sin(ang) * s * w * 0.5]); }
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = l.a.h + (l.b.h - l.a.h) * t - sin(t * PI) * (l.sag ?? 0.5); this.addBox(ax + (bx - ax) * t, az + (bz - az) * t, w * 0.5, len / n * 0.5 + 0.06, y, ang, { th: 0.4, bridge: 1 }); } }
    if (!pl.length) return; const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), I = new T.InstancedMesh(plank, wood, pl.length); pl.forEach((p, i) => { M.compose(v.set(p[0], p[1], p[2]), q.setFromEuler(e.set(p[5], p[3], 0)), s.set(p[4], 1, 1)); I.setMatrixAt(i, M); }); I.castShadow = I.receiveShadow = true; G.add(I);
    const J = new T.InstancedMesh(post, wood, po.length); po.forEach((p, i) => { M.compose(v.set(p[0], p[1], p[2]), q.identity(), s.set(1, 1, 1)); J.setMatrixAt(i, M); }); J.castShadow = true; G.add(J); this.g.add(G); this.ropeMat = rope;
  }
  /* ---------- Pflanzen: Bäume, Büsche, Felsen, Gras */
  plants(avoid) {
    const L = this.L, th = this.th, Q = this.Q, r = this.r, R = this.S / 2, lists = {}, add = (k, t) => (lists[k] ||= []).push(t);
    const A = {}; for (const a of avoid) { const d = (a[2] || 3) + 3; for (let i = floor((a[0] - d) / 16); i <= floor((a[0] + d) / 16); i++) for (let j = floor((a[1] - d) / 16); j <= floor((a[1] + d) / 16); j++) (A[i + '_' + j] ||= []).push(a); }
    const free = (x, z, d) => { if (L.baumfrei?.(x, z) || L.belag && (L.belag(x, z) || L.belag(x * 0.84, z * 0.9))) return false; for (const a of A[floor(x / 16) + '_' + floor(z / 16)] || []) if (hypot(x - a[0], z - a[1]) < (a[2] || 3) + d) return false; for (const p of this.paths) if (seg(x, z, p[0], p[1], p[2], p[3])[0] < p[4] + d) return false; for (const p of L.plaetze || []) if (hypot(x - p.x, z - p.z) < p.r + d) return false; for (const c of this.nah(x, z)) if (this.inside(c, x, z, d)) return false; return true; };
    const kinds = th.trees || ['laub1', 'laub3', 'busch1'], dens = (L.trees ?? 1) * (Q.trees || 1), art = (x, z) => kinds[floor(clamp(fbm(x * 0.02 + 40, z * 0.02 + 3) * 1.9 - 0.45 + (r() - 0.5) * 0.7, 0, 0.999) * kinds.length)];
    // Haine im Inneren, Waldrand am Bergring
    const tries = Math.round(R * R * 0.016 * dens); for (let i = 0; i < tries; i++) { const x = (r() * 2 - 1) * R * 0.92, z = (r() * 2 - 1) * R * 0.92, h = this.terrain(x, z), n = this.normal(x, z, V); if (n.y < 0.84 || h < this.waterY + 0.6) continue; const rim = max(abs(x), abs(z)) > R * 0.66, clump = fbm(x * 0.03 + 9, z * 0.03) > 0.54; if (!rim && !clump && r() > 0.16) continue; const k = !rim && r() < 0.3 ? 'busch1' : art(x, z); if (!free(x, z, k === 'busch1' ? 1.2 : 2.6)) continue; add(k, [x, z, r(), 0.8 + r() * 0.6, h]); }
    // Bergsimse: Wald auf den Felsstufen des Rings
    const edge = (L.base?.edge ?? 0.82) * R; if (L.base?.ring !== 0) for (let i = 0; i < tries * 0.9; i++) { const a = r() * PI * 2, d = edge + r() * (R - edge) * 0.85, x = cos(a) * d * 1.08, z = sin(a) * d * 1.08; if (max(abs(x), abs(z)) > R * 0.96) continue; const h = this.terrain(x, z), n = this.normal(x, z, V); if (n.y < 0.88 || h < this.waterY + 0.6) continue; add(art(x, z), [x, z, r(), 0.9 + r() * 0.8, h]); }
    for (let i = 0; i < tries * 0.5; i++) { const x = (r() * 2 - 1) * R * 0.95, z = (r() * 2 - 1) * R * 0.95, h = this.terrain(x, z), n = this.normal(x, z, V); if (n.y > 0.9 || n.y < 0.4) continue; if (!free(x, z, 1)) continue; add('fels1', [x, z, r(), 0.6 + r() * 1.6, h - 0.2]); }
    // Gestapelte Felsen: am Fuß von Klippen und auf den Randhügeln
    const st = [], ziel = Math.round(R * R * 0.0016 * (Q.trees || 1)); for (let i = 0, n = 0; i < 6000 && n < ziel; i++) { let x = (r() * 2 - 1) * R * 0.95, z = (r() * 2 - 1) * R * 0.95, n0 = this.normal(x, z, V); const rand = max(abs(x), abs(z)) > R * 0.78; if (!rand && (n0.y > 0.72 || n0.y < 0.2)) continue; if (rand && r() > 0.12) continue;
      for (let k = 0; k < 14 && !rand; k++) { const q = this.normal(x, z, V); if (q.y > 0.93) break; x += q.x * 1.1; z += q.z * 1.1; } const h = this.terrain(x, z), s = rand ? 2.6 + r() * 4 : 1.1 + r() * 1.5; if (h < this.waterY - 1 || (L.sea && h < (L.seaY ?? -14) + 4) || !free(x, z, s * 1.9) || st.some(q => hypot(q[0] - x, q[1] - z) < (q[3] + s) * 1.7)) continue; n++; st.push([x, z, r(), s, h]); this.addCyl(x, z, s * 0.82, h + s * 0.95, { th: s * 2 }); }
    if (st.length) this.g.add(felsgruppe(st, th, (x, z) => this.terrain(x, z), !!Q.shadow)); if (th.grass) { const k = kanten(this, th, Q.shadow ? 9000 : 3000, r); if (k) this.g.add(k); }
    for (const [k, l] of Object.entries(L.plant || {})) for (const p of l) add(k, [p[0], p[1], r(), p[2] || 1, this.terrain(p[0], p[1])]);
    for (const [k, l] of Object.entries(lists)) { const sc = { laub1: 1.35, laub3: 1.3, apfel: 1.35, bluete: 1.4, tanne1: 1.25, tanne2: 1.25, busch1: 1.25, fels1: 1.0, palme: 1.35, kaktus: 1.1, tang: 1.25, tangT: 1.25 }[k] || 1; for (const t of l) t[3] *= sc; this.g.add(baeume(k, l, k === 'busch1' ? (th.bush || th.leaf) : k === 'fels1' ? (th.cR || '#b8ac98') : th.leaf, { snow: th.snow || 0, bluete: th.bluete, beere: th.beere, hell: th.laubHell }));
      if (k === 'fels1') { for (const t of l) if (t[3] > 1.2) this.addCyl(t[0], t[1], 0.75 * t[3], t[4] + t[3] * 0.75, { baum: 1 }); } else if (k !== 'busch1') for (const t of l) this.addCyl(t[0], t[1], 0.32 * t[3], t[4] + 6, { baum: 1 }); }
  }
}
const LEER = [];
const V = new T.Vector3();

/* Bodenmaterial, gemalt: klare Farbflächen, Foto-Oberflächen nur als feine Struktur; Wege als Steinplatten, Fels in warmen Schichten */
export function terrainMat(th) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0, envMapIntensity: 0.6, flatShading: th.blatt === 'falt' }), tx = th.tex || ['grass', 'rock', 'cobble', 'forest'];
  const u = { tG: { value: tex(tx[0] + '_d') }, tR: { value: tex(tx[1] + '_d') }, nR: { value: tex(tx[1] + '_n', false) }, tP: { value: tex(tx[2] + '_d') }, uT: uTime, kK: { value: th.kaustik || 0 }, kP: { value: th.boden ?? (tx[2] === 'sand' || tx[2] === 'mud' ? 0 : 1) },
    cG: { value: new T.Color(th.cG || '#9ac85a') }, cR: { value: new T.Color(th.cR || '#c8b8a0') }, cP: { value: new T.Color(th.cP || '#e8dcc8') }, cA: { value: new T.Color(th.cA || '#b8a060') }, cF: { value: new T.Color(th.cF || th.cA || '#9a8a60') }, uBl: { value: [0, 1, 2].map(i => new T.Color((th.blumen || ['#ffffff', '#ffd23a', '#ff8ac0'])[i])) }, kBl: { value: th.flowers && !(th.snow > 0.3) ? (th.blumig ?? 1) : 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); sicht(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP,vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=aW; vP=position; vN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uT,kK; uniform sampler2D tG,tR,nR,tP; uniform vec3 cG,cR,cP,cA,cF; uniform float kP,kBl; uniform vec3 uBl[3]; varying vec4 vW; varying vec3 vP,vN; float wP,wR; vec2 pN;\n${NGL}
      vec3 det(sampler2D t,vec2 q,float k){ vec3 a=texture2D(t,q).rgb, b=texture2D(t,q,9.0).rgb; return mix(vec3(1.0),vec3(dot(a,vec3(0.34)))/max(dot(b,vec3(0.34)),0.02),k); }
      vec2 h22(vec2 p){ return vec2(h2(p),h2(p+17.3)); }
      vec4 platten(vec2 p){ vec2 n=floor(p),f=fract(p),mg,mr; float md=8.0; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)),o=0.18+0.64*h22(n+g),r=g+o-f; float d=dot(r,r); if(d<md){md=d;mr=r;mg=g;} } md=8.0; vec2 kn=vec2(0.0); for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=mg+vec2(float(i),float(j)),o=0.18+0.64*h22(n+g),r=g+o-f; if(dot(mr-r,mr-r)>0.0001){ vec2 e=normalize(r-mr); float d=dot(0.5*(mr+r),e); if(d<md){md=d;kn=e;} } } return vec4(md,h2(n+mg),kn); }`)
      .replace('#include <map_fragment>', `vec2 q=vP.xz; float mac=fb(q*0.045), mac2=fb(q*0.21+7.0); vec3 Nn=normalize(vN);
        vec3 G=mix(cG,cA,smoothstep(0.35,0.8,vW.z+(mac2-0.5)*0.5)*0.85); G*=det(tG,q*0.19,0.35)*(0.92+mac2*0.18); G=mix(G,G*vec3(1.12,1.04,0.7),smoothstep(0.5,0.75,mac)*0.5);
        ${th.blatt === 'falt' ? 'vec2 fz=q/15.0,fi=floor(fz),ff=fract(fz); float od=mod(fi.x+fi.y,2.0),hk=od>0.5?step(1.0,ff.x+ff.y):step(ff.x,ff.y),fh=h2(fi*3.1+hk*7.7); G=(fh<0.34?cG:fh<0.6?cA:fh<0.82?cF:vec3(1.0,0.96,0.88))*(0.9+0.14*fract(fh*7.0)); float kn=min(min(min(ff.x,1.0-ff.x),min(ff.y,1.0-ff.y)),od>0.5?abs(ff.x+ff.y-1.0)*0.7:abs(ff.x-ff.y)*0.7); G*=1.0-0.22*(1.0-smoothstep(0.0,0.012,kn));' : ''}
        G*=0.93+0.16*smoothstep(0.42,0.58,fb(q*0.018+11.0));
        if(kBl>0.0){ float pa=smoothstep(0.56,0.7,fb(q*0.06+31.0))*kBl, fw=max(fwidth(q.x),fwidth(q.y)); if(pa>0.01){ vec2 z=q*1.15,zi=floor(z); vec2 o=0.25+0.5*h22(zi); float r=h2(zi+5.1), pk=step(r,pa*0.75), dt=smoothstep(0.2,0.13,length(fract(z)-o)); float w=fb(q*0.03+70.0)+r*0.16; vec3 B=w<0.5?uBl[0]:w<0.62?uBl[1]:uBl[2]; G=mix(G,B,mix(pa*0.16,pk*dt*0.95,smoothstep(0.5,0.16,fw))); } }
        wR=smoothstep(0.3,0.62,vW.y+(mac2-0.5)*0.35); wP=smoothstep(0.35,0.55,vW.x+(mac2-0.5)*0.35)*(1.0-wR); vec3 col=G; pN=vec2(0.0);
        if(wP>0.01){ vec3 Pp; if(kP>1.5){ vec2 g,gr; float ve; if(kP<2.5){ gr=vec2(0.62,5.2); ve=floor(q.x/gr.x)*1.9; } else if(kP<3.5){ gr=vec2(1.0); ve=0.0; } else { gr=vec2(2.4,1.2); ve=mod(floor(q.x/gr.x),2.0)*0.6; } g=vec2(q.x,q.y+ve)/gr; vec2 id=floor(g),f=fract(g)*gr,e=min(f,gr-f); float fu=smoothstep(0.012,0.05,min(e.x,e.y)),n=h2(id+3.7);
            if(kP<2.5){ Pp=mix(cP,cF,0.28*n)*(0.8+n*0.3); Pp*=0.9+0.16*sin(q.x*46.0+sin(q.y*1.7+n*40.0)*3.0+n*60.0)*sin(q.x*17.0+n*9.0); float na=smoothstep(0.055,0.035,length(vec2(e.x-0.14,e.y-0.16))); Pp=mix(Pp,cP*0.4,na*0.7); } else if(kP<3.5){ float mu=step(0.5,fract((id.x+id.y)*0.125)); Pp=mix(mix(cP,vec3(1.0),0.35+n*0.25),cF,mu*step(0.35,fract(id.x*0.5))*0.75); Pp*=0.9+0.16*smoothstep(0.0,0.3,min(e.x,e.y)); } else { Pp=mix(cP,cF,n*0.45)*(0.84+n*0.22); float ni=smoothstep(0.06,0.04,length(e-vec2(0.14))); Pp=mix(Pp,cP*1.35,ni*0.8); }
            Pp=mix(cP*vec3(0.34,0.3,0.34),Pp,fu)*(0.9+mac2*0.2); } else if(kP>0.5){ vec4 pl=platten(q*0.78); float fu=smoothstep(0.03,0.13,pl.x), ka=smoothstep(0.3,0.06,pl.x); pN=pl.zw*ka*fu*0.55; Pp=mix(cP*vec3(0.5,0.5,0.42),cP*(0.78+pl.y*0.34)*mix(vec3(1.0),vec3(1.05,0.97,0.88),h2(vec2(pl.y*91.0,3.0))),fu); Pp=mix(Pp,G*0.8,(1.0-fu)*smoothstep(0.35,0.6,mac2)); Pp*=det(tR,q*0.3,0.3); } else Pp=cP*det(tP,q*0.3,0.4)*(0.88+mac2*0.24);
          float rand=1.0-abs(wP*2.0-1.0); col=mix(G,Pp,wP)*(1.0-rand*0.2); float we=vW.x*(1.0-wR), kb=smoothstep(0.34,0.4,we)*smoothstep(0.62,0.54,we)*(kP>1.5?0.0:kP); if(kb>0.01){ vec4 ks=platten(q*1.75); float fu=smoothstep(0.02,0.1,ks.x); vec3 K=mix(cP*vec3(0.3,0.27,0.3),cP*vec3(0.74,0.69,0.74)*(0.82+ks.y*0.36),fu); col=mix(col,K,kb); pN=mix(pN,ks.zw*smoothstep(0.3,0.06,ks.x)*fu,kb); wP=max(wP,kb); } }
        if(wR>0.01){ vec3 b=pow(abs(Nn),vec3(4.0)); b/=(b.x+b.y+b.z); vec3 d=det(tR,vP.zy*0.11,0.55)*b.x+det(tR,vP.xz*0.11,0.55)*b.y+det(tR,vP.xy*0.11,0.55)*b.z; float wl=fb(q*0.05)*3.0+fb(q*0.3)*0.5; float st=fract(vP.y*0.42+wl); float band=h2(vec2(floor(vP.y*0.42+wl),2.0)); vec3 R=cR*d*(0.8+band*0.28); R*=1.0-0.28*smoothstep(0.16,0.0,st); R*=1.0+0.14*smoothstep(0.75,1.0,st); R=mix(R*vec3(0.86,0.84,0.98),R*vec3(1.08,1.02,0.92),clamp(Nn.y*0.9+0.25+mac*0.3,0.0,1.0));
          float moos=smoothstep(0.52,0.72,Nn.y+(mac2-0.5)*0.45); R=mix(R,G*0.94,moos*0.9); col=mix(col,R,wR); }
        if(kK>0.0){ vec2 z=mod(q*0.34,6.2832)-250.0,zi=z; float cc=1.0; for(int n=0;n<3;n++){ float s=uT*0.6*(1.0-3.2/float(n+1)); zi=z+vec2(cos(s-zi.x)+sin(s+zi.y),sin(s-zi.y)+cos(s+zi.x)); cc+=1.0/length(vec2(z.x/(sin(zi.x+s)*200.0),z.y/(cos(zi.y+s)*200.0))); } cc=pow(abs(1.17-pow(cc/3.0,1.4)),8.0); col*=1.0+min(cc,1.6)*kK*(0.35+0.65*max(0.0,Nn.y)); }
        diffuseColor.rgb*=col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(0.97,0.82,wP);')
      .replace('#include <normal_fragment_maps>', `vec3 nr=texture2D(nR,(abs(Nn.y)>0.6?vP.xz:abs(Nn.x)>abs(Nn.z)?vP.zy:vP.xy)*0.11).xyz*2.0-1.0; vec3 wn=vec3(nr.x,0.0,-nr.y)*(0.18+wR*0.55); wn.xz-=pN*wP; normal=normalize(normal+(viewMatrix*vec4(wn,0.0)).xyz);`);
  }; m.customProgramCacheKey = () => 'ae-terrain5'; return m;
}
const NGL = 'float h2(vec2 p){vec3 q3=fract(vec3(p.xyx)*0.1031);q3+=dot(q3,q3.yzx+33.33);return fract((q3.x+q3.y)*q3.z);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n2(p)*0.5+n2(p*2.1+3.7)*0.28+n2(p*4.3+1.3)*0.15+n2(p*8.9)*0.07;}';
