// Kleine SDF-Werkstatt: Formen als Abstandsfunktionen (x,y,z) → d, weich verschmelzbar; daraus glatte, hochaufgelöste Netze
// (Surface Nets + Nachziehen auf die exakte Oberfläche, Normalen aus dem Feld, eingebackene Umgebungsverdeckung).
export const { min, max, abs, sin, cos, sqrt, hypot, PI, floor, atan2, pow } = Math;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const len = (a, b, c) => sqrt(a * a + b * b + c * c);
export const sph = (cx, cy, cz, r) => (x, y, z) => len(x - cx, y - cy, z - cz) - r;
export const ell = (cx, cy, cz, a, b, c) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const k0 = len(x / a, y / b, z / c), k1 = len(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
export const cap = (ax, ay, az, bx, by, bz, r, r2 = r) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const h = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l); return len(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - mix(r, r2, h); }; };
export const box = (cx, cy, cz, w, h, d, r = .05) => (x, y, z) => { const a = abs(x - cx) - w / 2 + r, b = abs(y - cy) - h / 2 + r, c = abs(z - cz) - d / 2 + r; return len(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
export const cyl = (cx, cy, cz, rad, h, r = .03) => (x, y, z) => { const a = hypot(x - cx, z - cz) - rad + r, b = abs(y - cy) - h / 2 + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; };
export const cone = (cx, y0, cz, r0, y1, r1, r = .03) => (x, y, z) => { const q = hypot(x - cx, z - cz), h = y1 - y0, t = clamp((y - y0) / h), k = h / hypot(h, r0 - r1), a = (q - mix(r0, r1, t) + r) * k, b = max(y0 - y, y - y1) + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; };
export const tor = (cx, cy, cz, R, r) => (x, y, z) => hypot(hypot(x - cx, z - cz) - R, y - cy) - r;
export const pipe = (pts, r, r2 = r) => { const n = pts.length - 1, s = []; for (let i = 0; i < n; i++) s.push(cap(...pts[i], ...pts[i + 1], mix(r, r2, i / n), mix(r, r2, (i + 1) / n))); return uni(...s); };
export const uni = (...f) => (x, y, z) => { let d = 1e9; for (const g of f) { const e = g(x, y, z); if (e < d) d = e; } return d; };
export const su = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) { const e = f[i](x, y, z), h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k / 4; } return d; };
export const sub = (k, a, ...f) => (x, y, z) => { let d = a(x, y, z); for (const g of f) { const e = -g(x, y, z), h = max(k - abs(d - e), 0) / k; d = max(d, e) + h * h * k / 4; } return d; };
export const inter = (k, a, b, ...more) => more.length ? inter(k, inter(k, a, b), ...more) : (x, y, z) => { const d = a(x, y, z), e = b(x, y, z), h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k / 4; };
export const mirX = f => (x, y, z) => f(abs(x), y, z);
export const mov = (f, a, b, c) => (x, y, z) => f(x - a, y - b, z - c);
export const rotX = (f, t) => { const c = cos(t), s = sin(t); return (x, y, z) => f(x, y * c + z * s, z * c - y * s); };
export const rotY = (f, t) => { const c = cos(t), s = sin(t); return (x, y, z) => f(x * c - z * s, y, z * c + x * s); };
export const rotZ = (f, t) => { const c = cos(t), s = sin(t); return (x, y, z) => f(x * c + y * s, y * c - x * s, z); };
export const scl = (f, s) => (x, y, z) => f(x / s, y / s, z / s) * s;
export const grow = (f, r) => (x, y, z) => f(x, y, z) - r;
export const shell = (f, t) => (x, y, z) => abs(f(x, y, z)) - t;
export const half = (nx, ny, nz, h) => (x, y, z) => x * nx + y * ny + z * nz - h;
export const radial = (f, n, off = 0) => (x, y, z) => { const a = atan2(x, z) - off, s = 2 * PI / n, b = a - s * Math.round(a / s), r = hypot(x, z); return f(sin(b) * r, y, cos(b) * r); };
const hsh = (i, j, k) => { let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
export const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), L = mix; return L(L(L(hsh(i, j, k), hsh(i + 1, j, k), u), L(hsh(i, j + 1, k), hsh(i + 1, j + 1, k), u), v), L(L(hsh(i, j, k + 1), hsh(i + 1, j, k + 1), u), L(hsh(i, j + 1, k + 1), hsh(i + 1, j + 1, k + 1), u), v), w); };
export const fbm = (x, y, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 11; y = y * 2.03 + 7; z = z * 2.03 + 3; a *= .5; } return s; };
export const disp = (f, amp, fr, o = 4, seed = 0) => (x, y, z) => { const d = f(x, y, z); return abs(d) > amp * 3 ? d - Math.sign(d) * amp * .3 : d - (fbm(x * fr + seed, y * fr, z * fr, o) - .47) * amp * 2; };
export const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export const cmix = (a, b, t) => { a = typeof a === 'string' ? hex(a) : a; b = typeof b === 'string' ? hex(b) : b; return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; };

// Netz einer Abstandsfunktion: b = [x0,y0,z0,x1,y1,z1], h = Zellgröße
export function meshSdf(f, b, h) {
  const B = 8, n = [0, 1, 2].map(i => Math.ceil((b[i + 3] - b[i]) / h / B) * B), nx = n[0] + 1, ny = n[1] + 1, nz = n[2] + 1, V = new Float32Array(nx * ny * nz).fill(9), id = (i, j, k) => i + nx * (j + ny * k);
  const lim = h * B * 1.35, act = [];
  for (let k = 0; k < n[2]; k += B) for (let j = 0; j < n[1]; j += B) for (let i = 0; i < n[0]; i += B) if (abs(f(b[0] + (i + B / 2) * h, b[1] + (j + B / 2) * h, b[2] + (k + B / 2) * h)) < lim) act.push([i, j, k]);
  const P = [], cellV = new Int32Array(nx * ny * nz).fill(-1);
  for (const [i0, j0, k0] of act) for (let k = k0; k <= k0 + B; k++) for (let j = j0; j <= j0 + B; j++) for (let i = i0; i <= i0 + B; i++) { const q = id(i, j, k); if (V[q] === 9) V[q] = f(b[0] + i * h, b[1] + j * h, b[2] + k * h); }
  const grad = (x, y, z, e) => { const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = len(gx, gy, gz); return l > 1e-7 ? [gx / l, gy / l, gz / l, l / (2 * e)] : [0, 1, 0, 1]; };
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (const [i0, j0, k0] of act) for (let k = k0; k < k0 + B; k++) for (let j = j0; j < j0 + B; j++) for (let i = i0; i < i0 + B; i++) {
    let m = 0; const v = C.map(([a, c, d], q) => { const w = V[id(i + a, j + c, k + d)]; if (w < 0) m |= 1 << q; return w; }); if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, c = 0;
    for (const [a, d] of E) { if ((v[a] < 0) === (v[d] < 0)) continue; const t = v[a] / (v[a] - v[d]); sx += C[a][0] + (C[d][0] - C[a][0]) * t; sy += C[a][1] + (C[d][1] - C[a][1]) * t; sz += C[a][2] + (C[d][2] - C[a][2]) * t; c++; }
    let x = b[0] + (i + sx / c) * h, y = b[1] + (j + sy / c) * h, z = b[2] + (k + sz / c) * h; for (let it = 0; it < 2; it++) { const g = grad(x, y, z, h * .25), d = clamp(f(x, y, z) / max(g[3], .3), -h * .6, h * .6); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; }
    cellV[id(i, j, k)] = P.length / 3; P.push(x, y, z);
  }
  const I = [], quad = (a, b2, c, d, flip) => { if (a < 0 || b2 < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b2, a, d, c) : I.push(a, b2, c, a, c, d); };
  for (const [i0, j0, k0] of act) for (let k = k0; k < k0 + B; k++) for (let j = j0; j < j0 + B; j++) for (let i = i0; i < i0 + B; i++) {
    const v0 = V[id(i, j, k)] < 0; if (j > 0 && k > 0 && v0 !== V[id(i + 1, j, k)] < 0) quad(cellV[id(i, j, k)], cellV[id(i, j - 1, k)], cellV[id(i, j - 1, k - 1)], cellV[id(i, j, k - 1)], !v0);
    if (i > 0 && k > 0 && v0 !== V[id(i, j + 1, k)] < 0) quad(cellV[id(i, j, k)], cellV[id(i, j, k - 1)], cellV[id(i - 1, j, k - 1)], cellV[id(i - 1, j, k)], !v0);
    if (i > 0 && j > 0 && v0 !== V[id(i, j, k + 1)] < 0) quad(cellV[id(i, j, k)], cellV[id(i - 1, j, k)], cellV[id(i - 1, j - 1, k)], cellV[id(i, j - 1, k)], !v0);
  }
  const N = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { const g = grad(P[i], P[i + 1], P[i + 2], h * .35); N[i] = g[0]; N[i + 1] = g[1]; N[i + 2] = g[2]; }
  return { P: new Float32Array(P), N, I: new Uint32Array(I) };
}
export function ao(f, x, y, z, nx, ny, nz, s) { let o = 0, w = 1; for (let i = 1; i <= 5; i++) { const d = s * i * i * .2; o += (d - max(f(x + nx * d, y + ny * d, z + nz * d), -d)) * w / (s * i); w *= .75; } return clamp(1 - o * .62, .12, 1); }
