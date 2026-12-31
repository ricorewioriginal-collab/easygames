// Streckenverlauf: Mittellinie, Suche, Ideallinie, Tempoprofil
import * as THREE from 'three';
export const G = 9.81;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export class Route {
  /** pts: [x,z,y?,hw?]; opt: closed, ds, hw, smooth, bank */
  constructor(pts, o = {}) {
    this.closed = o.closed !== false; const ds = o.ds || 3, C = this.closed;
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[2] || 0, p[1])), C, 'centripetal'); cv.arcLengthDivisions = pts.length * 60;
    const L0 = cv.getLength(), n = Math.max(8, Math.round(L0 / ds)); let P = []; for (let i = 0; i < n + (C ? 0 : 1); i++) { const p = cv.getPointAt(i / n); P.push([p.x, p.z, p.y]); }
    if (o.poly) { P = []; const q = pts; let acc = 0; for (let i = 0; i < q.length - (C ? 0 : 1); i++) { const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc < l) { const t = acc / l; P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), 0]); acc += ds; } acc -= l; } }
    const N = P.length, W = i => C ? (i % N + N) % N : clamp(i, 0, N - 1); this.N = N;
    for (let k = 0; k < (o.smooth ?? 6); k++) P = P.map((p, i) => { const a = P[W(i - 1)], b = P[W(i + 1)]; return [p[0] * .5 + (a[0] + b[0]) * .25, p[1] * .5 + (a[1] + b[1]) * .25, p[2]]; });
    for (let k = 0; k < 30; k++) P = P.map((p, i) => [p[0], p[1], p[2] * .5 + (P[W(i - 1)][2] + P[W(i + 1)][2]) * .25]);
    const F = () => new Float32Array(N); this.x = F(); this.z = F(); this.y = F(); this.tx = F(); this.tz = F(); this.k = F(); this.s = F(); this.hw = F(); this.bank = F(); this.wl = F(); this.wr = F(); this.gr = F();
    P.forEach((p, i) => { this.x[i] = p[0]; this.z[i] = p[1]; this.y[i] = p[2]; }); let s = 0;
    for (let i = 0; i < N; i++) { this.s[i] = s; const j = W(i + 1); s += Math.hypot(this.x[j] - this.x[i], this.z[j] - this.z[i]); } this.L = C ? s : this.s[N - 1]; this.ds = this.L / (C ? N : N - 1);
    for (let i = 0; i < N; i++) { const a = W(i - 1), b = W(i + 1); let dx = this.x[b] - this.x[a], dz = this.z[b] - this.z[a]; const l = Math.hypot(dx, dz) || 1; this.tx[i] = dx / l; this.tz[i] = dz / l; this.gr[i] = (this.y[b] - this.y[a]) / l; }
    const kk = F(); for (let i = 0; i < N; i++) { const a = W(i - 2), b = W(i + 2); const c = this.tx[a] * this.tz[b] - this.tz[a] * this.tx[b]; kk[i] = Math.asin(clamp(c, -1, 1)) / (4 * this.ds); } // >0: Rechtskurve
    for (let i = 0; i < N; i++) { let q = 0; for (let d = -3; d <= 3; d++) q += kk[W(i + d)]; this.k[i] = q / 7; }
    // Breite entlang der Kontrollpunkte
    const hw = o.hw || 6.5; for (let i = 0; i < N; i++) { this.hw[i] = hw; this.bank[i] = clamp(this.k[i] * (o.bank ?? 2.2), -(o.bankMax ?? .09), o.bankMax ?? .09); }
    const sm = (A, m) => { for (let q = 0; q < m; q++) { const B = A.slice(); for (let i = 0; i < N; i++) A[i] = (B[W(i - 1)] + B[i] * 2 + B[W(i + 1)]) / 4; } }; sm(this.bank, 40);
    const ro = o.runoff ?? 8, tight = o.tight; for (let i = 0; i < N; i++) { let m = 0; for (let d = -14; d <= 10; d++) { const v = this.k[W(i + d)]; if (Math.abs(v) > Math.abs(m)) m = v; } const ex = tight ? 0 : clamp(Math.abs(m) * 420, 0, ro * .9); this.wl[i] = hw + ro * (tight ? 1 : .6) + (m > 0 ? ex : 0); this.wr[i] = hw + ro * (tight ? 1 : .6) + (m < 0 ? ex : 0); }
    if (o.walls) for (let i = 0; i < N; i++) o.walls(this, i); sm(this.wl, 30); sm(this.wr, 30);
    for (let i = 0; i < N; i++) { let kr = 0, kl = 0; for (let d = -4; d <= 4; d++) { kr = Math.max(kr, this.k[W(i + d)]); kl = Math.max(kl, -this.k[W(i + d)]); } if (kr > .001) this.wr[i] = Math.min(this.wr[i], Math.max(hw + .8, .86 / kr)); if (kl > .001) this.wl[i] = Math.min(this.wl[i], Math.max(hw + .8, .86 / kl)); }
    this.W = W; this.grid = new Map(); const gs = this.gs = 40; for (let i = 0; i < N; i++) { const key = Math.floor(this.x[i] / gs) + ',' + Math.floor(this.z[i] / gs); if (!this.grid.has(key)) this.grid.set(key, []); this.grid.get(key).push(i); }
    this.line();
  }
  /** naechster Index; hint = letzter Index */
  near(x, z, hint = -1) {
    const N = this.N; if (hint >= 0) { let b = hint, bd = 1e9; for (let d = -14; d <= 14; d++) { const i = this.W(hint + d), q = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (q < bd) { bd = q; b = i; } } if (bd < 900) return b; }
    let b = 0, bd = 1e12; const cx = Math.floor(x / this.gs), cz = Math.floor(z / this.gs); for (let r = 1; r <= 2; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const L = this.grid.get((cx + i) + ',' + (cz + j)); if (L) for (const q of L) { const d = (this.x[q] - x) ** 2 + (this.z[q] - z) ** 2; if (d < bd) { bd = d; b = q; } } } if (bd < 1e11) return b; }
    for (let i = 0; i < N; i += 2) { const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (d < bd) { bd = d; b = i; } } return b;
  }
  /** Lage: s, lat (rechts +), Hoehe usw.; out wird wiederverwendet */
  loc(x, z, hint, out) {
    let i = this.near(x, z, hint); let dx = x - this.x[i], dz = z - this.z[i], al = dx * this.tx[i] + dz * this.tz[i]; let j = i; if (al < 0) { j = this.W(i - 1); if (this.closed || i > 0) { i = j; dx = x - this.x[i]; dz = z - this.z[i]; al = dx * this.tx[i] + dz * this.tz[i]; } } j = this.W(i + 1);
    const t = clamp(al / this.ds, 0, 1), tx = lerp(this.tx[i], this.tx[j], t), tz = lerp(this.tz[i], this.tz[j], t), l = Math.hypot(tx, tz) || 1; const X = lerp(this.x[i], this.x[j], t), Z = lerp(this.z[i], this.z[j], t); const L = (a) => a[i] + (a[j] - a[i]) * t;
    out.i = i; out.t = t; out.tx = tx / l; out.tz = tz / l; out.lat = -(x - X) * tz / l + (z - Z) * tx / l; out.s = this.s[i] + al; if (this.closed) { if (out.s < 0) out.s += this.L; if (out.s >= this.L) out.s -= this.L; } out.y = L(this.y); out.bank = L(this.bank); out.gr = L(this.gr); out.hw = L(this.hw); out.wl = L(this.wl); out.wr = L(this.wr); out.k = L(this.k); out.over = al; return out;
  }
  at(s, lat = 0, out = {}) { if (this.closed) s = (s % this.L + this.L) % this.L; else s = clamp(s, 0, this.L - .01); const f = s / this.ds; let i = Math.min(this.N - 1, Math.floor(f)); const t = clamp(f - i, 0, 1), j = this.W(i + 1); const tx = lerp(this.tx[i], this.tx[j], t), tz = lerp(this.tz[i], this.tz[j], t); out.i = i; out.tx = tx; out.tz = tz; out.x = lerp(this.x[i], this.x[j], t) - tz * lat; out.z = lerp(this.z[i], this.z[j], t) + tx * lat; out.y = lerp(this.y[i], this.y[j], t) - lat * lerp(this.bank[i], this.bank[j], t); out.k = this.k[i]; out.yaw = Math.atan2(tx, tz); return out; }
  /** Ideallinie als seitlicher Versatz: Kruemmung glaetten im erlaubten Schlauch */
  line() {
    const N = this.N, W = this.W, off = this.off = new Float32Array(N), M = 1.35; const px = new Float32Array(N), pz = new Float32Array(N); const pos = i => { px[i] = this.x[i] - this.tz[i] * off[i]; pz[i] = this.z[i] + this.tx[i] * off[i]; }; for (let i = 0; i < N; i++) pos(i);
    for (const st of [16, 8, 4, 2, 1]) for (let it = 0; it < 60; it++) for (let i = 0; i < N; i++) { const a = W(i - st), b = W(i + st); if (!this.closed && (i < st || i >= N - st)) continue; const mx = (px[a] + px[b]) / 2 - px[i], mz = (pz[a] + pz[b]) / 2 - pz[i]; const d = -mx * this.tz[i] + mz * this.tx[i]; const h = this.hw[i] - M; off[i] = clamp(off[i] + d * .6, -h, h); pos(i); }
    const lk = this.lk = new Float32Array(N); for (let i = 0; i < N; i++) { const a = W(i - 3), b = W(i + 3); const x1 = px[i] - px[a], z1 = pz[i] - pz[a], x2 = px[b] - px[i], z2 = pz[b] - pz[i], l1 = Math.hypot(x1, z1), l2 = Math.hypot(x2, z2); lk[i] = l1 * l2 > 1e-3 ? (x1 * z2 - z1 * x2) / (l1 * l2) / ((l1 + l2) / 2) : 0; } const B = lk.slice(); for (let i = 0; i < N; i++) { let q = 0; for (let d = -2; d <= 2; d++) q += B[W(i + d)]; lk[i] = q / 5; }
  }
  /** Tempoprofil fuer Reibwert mu, Beschleunigung a, Bremsen b, Spitze vmax, Abtrieb df (N/kg je v^2) */
  speeds(mu, acc, brk, vmax, df = 0) { const N = this.N, v = new Float32Array(N); for (let i = 0; i < N; i++) { const k = Math.abs(this.lk[i]) + 1e-5, q = k - mu * df; const bk = Math.abs(this.bank[i]) * G * Math.sign(this.bank[i] * this.lk[i]); v[i] = q > 1e-5 ? Math.min(vmax, Math.sqrt(Math.max(4, (mu * G + bk) / q))) : vmax; } const R = this.closed ? 2 : 1; for (let r = 0; r < R; r++) for (let i = N - 1; i >= 0; i--) { const j = i + 1; if (!this.closed && j >= N) continue; const n = v[this.W(j)]; v[i] = Math.min(v[i], Math.sqrt(n * n + 2 * brk * this.ds)); } for (let r = 0; r < R; r++) for (let i = 0; i < N; i++) { if (!this.closed && i === 0) continue; const n = v[this.W(i - 1)]; v[i] = Math.min(v[i], Math.sqrt(n * n + 2 * acc(n) * this.ds)); } return v; }
  lapTime(v) { let t = 0; for (let i = 0; i < this.N; i++) t += this.ds / Math.max(3, v[i]); return t; }
  reversed() { const r = Object.create(Route.prototype), N = this.N; Object.assign(r, this); const rv = (A, s = 1) => { const B = new Float32Array(N); for (let i = 0; i < N; i++) B[i] = A[N - 1 - i] * s; return B; }; r.x = rv(this.x); r.z = rv(this.z); r.y = rv(this.y); r.tx = rv(this.tx, -1); r.tz = rv(this.tz, -1); r.k = rv(this.k, -1); r.hw = rv(this.hw); r.bank = rv(this.bank, -1); r.gr = rv(this.gr, -1); r.wl = rv(this.wr); r.wr = rv(this.wl); r.off = rv(this.off, -1); r.lk = rv(this.lk, -1); r.s = new Float32Array(N); for (let i = 0; i < N; i++) r.s[i] = i * this.ds; r.grid = new Map(); for (const [k, L] of this.grid) r.grid.set(k, L.map(i => N - 1 - i)); return r; }
}
