// Organische Körper: Ellipsoide und Rundkegel werden weich miteinander verschmolzen (Abstandsfeld)
// und zu einem durchgehenden Netz gerechnet (Surface Nets). Jeder Eckpunkt bekommt Farbe, Felllänge
// und Knochengewichte aus den Teilen in seiner Nähe – so gibt es keine Nähte zwischen Kopf, Rumpf und Beinen.
// Ohne three.js, damit es sich in Node testen lässt.
export class Body {
  constructor() { this.prims = []; this.noise = 0; }
  // o: { k: Weichheit der Verbindung, bone, col: [r,g,b], fur, zone }
  ball(x, y, z, rx, ry = rx, rz = rx, o = {}) { const c = Math.cos(o.pitch || 0), s = Math.sin(o.pitch || 0), R = Math.max(rx, ry, rz); this.prims.push({ t: 0, x, y, z, rx, ry, rz, c, s, bx: x, by: y, bz: z, R, m: Math.min(rx, ry, rz), k: 0.06, fur: 1, zone: 'body', bone: 0, ...o }); return this; }
  limb(a, b, ra, rb, o = {}) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz; this.prims.push({ t: 1, a, dx, dy, dz, L: L || 1e-6, ra, rb, bx: (a[0] + b[0]) / 2, by: (a[1] + b[1]) / 2, bz: (a[2] + b[2]) / 2, R: Math.sqrt(L) / 2 + Math.max(ra, rb), k: 0.05, fur: 1, zone: 'leg', bone: 0, ...o }); return this; }
  // Kette durch mehrere Punkte [x, y, z, r]
  chain(pts, o = {}, bones = null) { for (let i = 0; i < pts.length - 1; i++) this.limb(pts[i], pts[i + 1], pts[i][3], pts[i + 1][3], { ...o, bone: bones ? bones[Math.min(i, bones.length - 1)] : o.bone || 0 }); return this; }
  one(p, x, y, z) {
    if (p.t === 0) { const X = x - p.x, y0 = y - p.y, z0 = z - p.z, Y = y0 * p.c + z0 * p.s, Z = z0 * p.c - y0 * p.s, a = X / p.rx, b = Y / p.ry, c = Z / p.rz, k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-5) return -p.m; const d = a / p.rx, e = b / p.ry, f = c / p.rz; return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f); }
    const X = x - p.a[0], Y = y - p.a[1], Z = z - p.a[2]; let t = (X * p.dx + Y * p.dy + Z * p.dz) / p.L; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = X - p.dx * t, b = Y - p.dy * t, c = Z - p.dz * t; return Math.sqrt(a * a + b * b + c * c) - (p.ra + (p.rb - p.ra) * t);
  }
  // list: nur Teile in der Nähe (siehe near) – spart den Großteil der Rechenzeit
  near(x, y, z, r) { return this.prims.filter(p => { const m = p.R + p.k * 2 + r; return (x - p.bx) ** 2 + (y - p.by) ** 2 + (z - p.bz) ** 2 < m * m; }); }
  at(x, y, z, list = this.prims) {
    let d = 9;
    for (const p of list) {
      const X = x - p.bx, Y = y - p.by, Z = z - p.bz, k = p.k, lim = d + k + p.R; if (lim > 0 && X * X + Y * Y + Z * Z > lim * lim) continue;
      const e = this.one(p, x, y, z);
      if (p.cut) { const h = Math.max(0, k - Math.abs(-e - d)) / k; d = Math.max(d, -e) + h * h * k * 0.25; } else { const h = Math.max(0, k - Math.abs(e - d)) / k; d = Math.min(d, e) - h * h * k * 0.25; }
    }
    if (this.noise) d += this.noise * (Math.sin(x * 17 + y * 5) * Math.sin(y * 19 + z * 7) * Math.sin(z * 15 + x * 6) + 0.5 * Math.sin(x * 37 + 1) * Math.sin(y * 41) * Math.sin(z * 35));
    return d;
  }
  normal(x, y, z, l0 = this.prims, e = 0.006) { const a = this.at(x + e, y, z, l0) - this.at(x - e, y, z, l0), b = this.at(x, y + e, z, l0) - this.at(x, y - e, z, l0), c = this.at(x, y, z + e, l0) - this.at(x, y, z - e, l0), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; }
  // Oberfläche von innen nach außen suchen (für Augen, Nase, Hörner …)
  hit(o, d, max = 1.2) { const l = Math.hypot(...d), u = d.map(v => v / l); let t = max; for (let i = 0; i < 90; i++) { const q = this.at(o[0] + u[0] * t, o[1] + u[1] * t, o[2] + u[2] * t); if (q < 0.001) break; t -= Math.max(0.001, q * 0.8); if (t <= 0) { t = 0; break; } } return [o[0] + u[0] * t, o[1] + u[1] * t, o[2] + u[2] * t]; }
  mesh(res = 58) {
    let x0 = 9, y0 = 9, z0 = 9, x1 = -9, y1 = -9, z1 = -9;
    for (const p of this.prims) { if (p.cut) continue; x0 = Math.min(x0, p.bx - p.R); x1 = Math.max(x1, p.bx + p.R); y0 = Math.min(y0, p.by - p.R); y1 = Math.max(y1, p.by + p.R); z0 = Math.min(z0, p.bz - p.R); z1 = Math.max(z1, p.bz + p.R); }
    const h = Math.max(x1 - x0, y1 - y0, z1 - z0) / res, pad = h * 2.5; x0 -= pad; y0 -= pad; z0 -= pad;
    const nx = Math.ceil((x1 + pad - x0) / h) + 1, ny = Math.ceil((y1 + pad - y0) / h) + 1, nz = Math.ceil((z1 + pad - z0) / h) + 1, F = new Float32Array(nx * ny * nz), B = 4, half = h * B * 0.87 + h, NX = Math.ceil(nx / B), NY = Math.ceil(ny / B), lists = [], none = [];
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const X = x0 + (i + 1.5) * h, Y = y0 + (j + 1.5) * h, Z = z0 + (k + 1.5) * h, l = this.near(X, Y, Z, half * 2.7), c = l.length ? this.at(X, Y, Z, l) : 9, far = Math.abs(c) > half * 1.7; lists[(k / B * NY + j / B) * NX + i / B] = far ? none : l;
      for (let c2 = k; c2 < Math.min(nz, k + B); c2++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) F[(c2 * ny + b) * nx + a] = far ? c : this.at(x0 + a * h, y0 + b * h, z0 + c2 * h, l);
    }
    const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], O = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const g = (k * ny + j) * nx + i; let s = 0; for (let q = 0; q < 8; q++) { const o = O[q]; v[q] = F[g + o[0] + (o[1] + o[2] * ny) * nx]; if (v[q] < 0) s |= 1 << q; }
      if (s === 0 || s === 255) continue; let X = 0, Y = 0, Z = 0, n = 0;
      for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); X += O[a][0] + (O[b][0] - O[a][0]) * t; Y += O[a][1] + (O[b][1] - O[a][1]) * t; Z += O[a][2] + (O[b][2] - O[a][2]) * t; n++; }
      id[g] = P.length / 3; P.push(x0 + (i + X / n) * h, y0 + (j + Y / n) * h, z0 + (k + Z / n) * h);
    }
    const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const g = (k * ny + j) * nx + i, s = F[g] < 0;
      if (s !== F[g + 1] < 0) quad(id[g - nx - nx * ny], id[g - nx * ny], id[g], id[g - nx], s);
      if (s !== F[g + nx] < 0) quad(id[g - 1 - nx * ny], id[g - 1], id[g], id[g - nx * ny], s);
      if (s !== F[g + nx * ny] < 0) quad(id[g - 1 - nx], id[g - nx], id[g], id[g - 1], s);
    }
    // auf die Fläche ziehen und Normalen aus dem Feld
    const N = new Float32Array(P.length), Q = (v, o) => Math.max(0, Math.floor((v - o) / h / B));
    for (let i = 0; i < P.length; i += 3) { let l = lists[(Q(P[i + 2], z0) * NY + Q(P[i + 1], y0)) * NX + Q(P[i], x0)]; if (!l || !l.length) l = this.prims; let n = this.normal(P[i], P[i + 1], P[i + 2], l); const d = this.at(P[i], P[i + 1], P[i + 2], l); for (let q = 0; q < 3; q++) P[i + q] -= n[q] * d * 0.9; n = this.normal(P[i], P[i + 1], P[i + 2], l); N[i] = n[0]; N[i + 1] = n[1]; N[i + 2] = n[2]; }
    return { pos: P, nor: N, idx: I };
  }
  // Mischung der Teile an einem Punkt: Farbe, Fell, Zone und bis zu vier Knochen
  blend(x, y, z, soft = 0.03, softB = 0.05) {
    let dm = 9; const ds = this.prims.map(p => { if (p.cut) return 9; const lim = dm + 0.28 + p.R, q = (x - p.bx) ** 2 + (y - p.by) ** 2 + (z - p.bz) ** 2; if (q > lim * lim) return 9; const d = this.one(p, x, y, z); if (d < dm) dm = d; return d; }); let w = 0, r = 0, g = 0, b = 0, fur = 0, best = 0; const B = {}, Zn = {};
    this.prims.forEach((p, i) => { if (ds[i] > 8) return; const e = Math.exp(-(ds[i] - dm) / soft) * (p.w ?? 1), eb = Math.exp(-(ds[i] - dm) / softB); w += e; r += p.col[0] * e; g += p.col[1] * e; b += p.col[2] * e; fur += p.fur * e; Zn[p.zone] = (Zn[p.zone] || 0) + e; B[p.bone] = (B[p.bone] || 0) + eb; best = Math.max(best, e); });
    const bones = Object.entries(B).sort((a, b) => b[1] - a[1]).slice(0, 4), bs = bones.reduce((a, c) => a + c[1], 0); for (const k in Zn) Zn[k] /= w;
    return { col: [r / w, g / w, b / w], fur: fur / w, zone: Zn, bones: bones.map(([i, q]) => [+i, q / bs]) };
  }
}
