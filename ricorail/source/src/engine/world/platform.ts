// Bahnsteige: Platten, Sicherheitslinie, Blindenleitstreifen, Dächer, Bänke, Vitrinen, Uhren, Zugzielanzeiger, Gleisnummern.
import { C, type CB } from './chunk';
import type { PlatInfo } from './ctx';
import { AD, board } from './decals';
import { mix, rgb, type V3 } from './geo';
import { hash2, rng } from './noise';
import { SURF, WIN } from './surfaces';

const WOOD = rgb(0xb08a5c), SEAT = rgb(0x3c6e8f), GLASS = rgb(0x9fb8c2), DARKST = rgb(0x3c4a52), TACT = rgb(0xe9e9e2);

export function platform(b: CB, ti: number, inf: PlatInfo, a: number, e: number) {
  const t = b.ctx.idx.tracks[ti], sg = inf.p.side === 'R' ? 1 : -1, W = inf.w, g = b.st, q = b.q, P = b.P;
  const ph = inf.p.height && inf.p.height > 0.2 && inf.p.height < 1.5 ? inf.p.height : 0.76;
  const pax = inf.st.pax ?? 300, big = pax >= 1200, island = W < 3.3, own = !island || sg > 0;
  const at = (s: number, l: number, dh: number): V3 => { t.point(s, P); return [P.x - P.dz * sg * l, P.y + dh, P.z + P.dx * sg * l]; };
  const E = 1.65 + W, pts = Math.max(1, Math.ceil((e - a) / 8));
  const tac = Math.min(E - 0.35, 2.75), lat = [1.65, 1.95, 2.55, 2.67, tac, tac + 0.3, E];
  const paint = [C.platEdge, C.plat, C.platLine, C.plat, TACT, big ? mix(C.plat, C.white, 0.15) : C.plat], sf = [SURF.concrete, SURF.slabs, SURF.concrete, SURF.slabs, SURF.concrete, pax < 100 ? SURF.asphalt : SURF.slabs];
  for (let k = 0; k < pts; k++) {
    const s0 = a + ((e - a) * k) / pts, s1 = a + ((e - a) * (k + 1)) / pts;
    t.point(s0, P); const nx = -P.dz * sg, nz = P.dx * sg;
    for (let m = 0; m < 6; m++) { if (lat[m + 1] - lat[m] < 0.02) continue; g.use(sf[m], WIN.lit); g.quad(at(s0, lat[m], ph), at(s0, lat[m + 1], ph), at(s1, lat[m + 1], ph), at(s1, lat[m], ph), paint[m], 0, 1, 0); }
    // Kante mit Überstand
    g.use(SURF.concrete);
    g.quad(at(s0, 1.65, ph - 0.16), at(s0, 1.65, ph), at(s1, 1.65, ph), at(s1, 1.65, ph - 0.16), C.platEdge, -nx, 0, -nz);
    g.quad(at(s0, 1.65, ph - 0.16), at(s0, 1.85, ph - 0.16), at(s1, 1.85, ph - 0.16), at(s1, 1.65, ph - 0.16), C.platDark, 0, -1, 0);
    g.quad(at(s0, 1.85, -0.9), at(s0, 1.85, ph - 0.16), at(s1, 1.85, ph - 0.16), at(s1, 1.85, -0.9), C.platDark, -nx, 0, -nz);
    if (!island) {
      g.quad(at(s0, E, ph), at(s0, E, -2.2), at(s1, E, -2.2), at(s1, E, ph), C.platEdge, nx, 0, nz);
      if (q.level !== 'low') { // Geländer an der Rückseite
        g.use(SURF.flat); for (const h of [0.55, 1.05]) g.bar(at(s0, E - 0.08, ph + h), at(s1, E - 0.08, ph + h), 0.025, C.mast, 3);
        for (const f of [0, 0.5]) { const s = s0 + (s1 - s0) * f; g.bar(at(s, E - 0.08, ph), at(s, E - 0.08, ph + 1.05), 0.025, C.mast, 3); }
      }
    }
  }
  g.use(SURF.concrete);
  for (const [s, d] of [[inf.p.s0, -1], [inf.p.s1, 1]] as [number, number][]) {
    if (s < a - 0.01 || s > e + 0.01) continue;
    t.point(s, P); const dx = P.dx * d, dz = P.dz * d;
    g.quad(at(s, 1.65, ph), at(s, E, ph), at(s, E, -1.6), at(s, 1.65, -1.6), C.platEdge, dx, 0, dz);
  }
  g.use(0);
  const len = inf.p.s1 - inf.p.s0, mid = (inf.p.s0 + inf.p.s1) / 2, col = island ? E : 1.65 + W * 0.62;
  const hall = b.ctx.halls.get(inf.st.id), inHall = (s: number) => !!hall && Math.abs(s - mid) < hall.len / 2;
  // Dach (Mittelstützen mit Y-Armen, Holz-/Blechuntersicht, Lichtband)
  const Ls = big ? Math.min(len * 0.86, 260) : pax < 100 ? 0 : Math.min(120, len * 0.4), r0 = Math.max(a, mid - Ls / 2), r1 = Math.min(e, mid + Ls / 2);
  const roofAt = (s: number) => s > mid - Ls / 2 && s < mid + Ls / 2 && !inHall(s);
  const rs = 8;
  for (let s0 = Math.floor(r0 / rs) * rs; s0 < r1; s0 += rs) {
    const s = Math.max(s0, r0), n = Math.min(s0 + rs, r1); if (n - s < 0.4 || inHall((s + n) / 2)) continue;
    const l0 = 1.95, l1 = E + (island ? 0 : -0.1), hO = 3.75, hI = island ? 3.35 : 3.5;
    t.point(s, P); const nx = -P.dz * sg, nz = P.dx * sg;
    g.use(SURF.metal); g.quad(at(s, l0, ph + hO + 0.18), at(s, l1, ph + hI + 0.18), at(n, l1, ph + hI + 0.18), at(n, l0, ph + hO + 0.18), C.roof, 0, 1, 0);
    g.use(big ? SURF.flat : SURF.wood); g.quad(at(s, l0, ph + hO), at(s, l1, ph + hI), at(n, l1, ph + hI), at(n, l0, ph + hO), big ? rgb(0xd9dcdd) : WOOD, 0, -1, 0);
    g.use(SURF.flat); g.quad(at(s, l0, ph + hO - 0.06), at(s, l0, ph + hO + 0.24), at(n, l0, ph + hO + 0.24), at(n, l0, ph + hO - 0.06), DARKST, -nx, 0, -nz);
    if (!island) g.quad(at(s, l1, ph + hI - 0.06), at(s, l1, ph + hI + 0.24), at(n, l1, ph + hI + 0.24), at(n, l1, ph + hI - 0.06), DARKST, nx, 0, nz);
    const lm = l0 + (l1 - l0) * 0.42, hm = hO + (hI - hO) * 0.42 - 0.04;
    b.glow.quad(at(s + 1, lm - 0.07, ph + hm), at(s + 1, lm + 0.07, ph + hm), at(n - 1, lm + 0.07, ph + hm), at(n - 1, lm - 0.07, ph + hm), C.lampGlow, 0, -1, 0);
    if (s0 >= a && s0 < e && s0 > mid - Ls / 2 + 1) {
      if (own) { const c = at(s0, col, ph); g.box(c[0], c[1], c[2], P.dx, P.dz, 0.2, 0.2, hI - 0.05, DARKST); g.use(SURF.concrete).box(c[0], c[1], c[2], P.dx, P.dz, 0.42, 0.42, 0.25, C.platDark); g.use(SURF.flat); }
      g.bar(at(s0, col, ph + hI - 0.9), at(s0, l0 + 0.4, ph + hO - 0.08), 0.06, DARKST, 4); if (!island) g.bar(at(s0, col, ph + hI - 0.9), at(s0, l1 - 0.2, ph + hI - 0.06), 0.06, DARKST, 4);
    }
  }
  g.use(0);
  // Leuchten außerhalb des Dachs
  for (let s = Math.ceil(a / 25) * 25; s < e; s += 25) {
    if (!own || roofAt(s) || inHall(s)) continue;
    const [x, y, z] = at(s, E - (island ? 0 : 0.35), ph), nx = -P.dz * sg, nz = P.dx * sg, dx = P.dx, dz = P.dz;
    g.use(SURF.flat).prism(x, y, z, 0.07, 0.05, 4.6, 6, C.mast, null); g.use(0);
    for (const k of island ? [-1, 1] : [-1]) { g.box(x + nx * 0.5 * k, y + 4.55, z + nz * 0.5 * k, nx, nz, 0.95, 0.24, 0.09, DARKST); b.glow.box(x + nx * 0.6 * k, y + 4.5, z + nz * 0.6 * k, nx, nz, 0.6, 0.18, 0.05, C.lampGlow); }
    void dx; void dz;
  }
  if (own) furniture(b, inf, at, a, e, col, ph, sg, island, big, mid, len);
  // Stationsschilder: blau, beidseitig lesbar
  const signs = big ? [0.12, 0.32, 0.5, 0.68, 0.88] : [0.2, 0.5, 0.8];
  if (own) for (const f of signs) {
    const s = inf.p.s0 + len * f + 3; if (s < a || s >= e) continue;
    const under = roofAt(s) || inHall(s), l = under && !inHall(s) ? Math.max(2.6, col - 1.1) : E - (island ? 0 : 0.5), [x, y, z] = at(s, l, ph), dx = P.dx, dz = P.dz, h0 = under && !inHall(s) ? 2.45 : 2.1;
    const w = 3.2, hh = 0.8, nx = -dz * sg, nz = dx * sg;
    g.use(SURF.flat);
    if (under && !inHall(s)) for (const k of [-1.2, 1.2]) g.bar([x + dx * k, y + h0 + hh, z + dz * k], [x + dx * k, y + 3.5, z + dz * k], 0.02, C.mast, 3);
    else for (const k of [-1.66, 1.66]) g.box(x + dx * k, y, z + dz * k, dx, dz, 0.09, 0.09, 3.0, DARKST);
    g.use(0).box(x, y + h0 - 0.02, z, dx, dz, w + 0.06, 0.07, hh + 0.04, DARKST);
    const sb = b.sign(inf.st.id, inf.st.name);
    for (const k of [1, -1]) {
      const fx = nx * k, fz = nz * k, rx = fz, rz = -fx, X = x + fx * 0.045, Z = z + fz * 0.045;
      sb.quad([X - rx * w / 2, y + h0, Z - rz * w / 2], [X + rx * w / 2, y + h0, Z + rz * w / 2], [X + rx * w / 2, y + h0 + hh, Z + rz * w / 2], [X - rx * w / 2, y + h0 + hh, Z - rz * w / 2], C.white, fx, 0, fz, [0, 0, 1, 0, 1, 1, 0, 1]);
    }
  }
  // Gleisnummer und Zugzielanzeiger quer zum Gleis
  if (pax >= 200) for (const f of big ? [0.25, 0.5, 0.75] : [0.5]) {
    const s = inf.p.s0 + len * f; if (s < a || s >= e) continue;
    const [x, y, z] = at(s, Math.min(2.9, 1.65 + W * 0.55), ph), dx = P.dx, dz = P.dz, nx = -dz, nz = dx, h = 2.55, k0 = Math.floor(hash2(s | 0, ti, 3) * 4);
    g.use(SURF.flat).box(x, y + h, z, nx, nz, 2.1, 0.2, 0.62, DARKST); for (const k of [-0.8, 0.8]) g.bar([x + nx * k, y + h + 0.6, z + nz * k], [x + nx * k, y + 3.6, z + nz * k], 0.025, C.mast, 3); g.use(0);
    if (!roofAt(s) && !inHall(s)) { g.use(SURF.flat); for (const k of [-0.8, 0.8]) g.box(x + nx * k, y, z + nz * k, dx, dz, 0.07, 0.07, h, DARKST); g.use(0); }
    for (const o of [1, -1]) { const X = dx * o, Z = dz * o; board(b.dec, AD.lcd(k0), x + Z * 0.22, y + h + 0.2, z - X * 0.22, X, Z, 1.55, 0.3, 1, 0.11);
      const nr = parseInt(inf.p.nr, 10) || 1; board(b.dec, AD.blue, x - Z * 0.8, y + h + 0.06, z + X * 0.8, X, Z, 0.42, 0.5, 0.0, 0.11); board(b.dec, AD.dw(nr % 10), x - Z * 0.8, y + h + 0.08, z + X * 0.8, X, Z, 0.4, 0.44, 0, 0.115); }
  }
  // Standplätze der Reisenden
  const dens = q.people * Math.min(2, 0.5 + pax / 1000), cnt = Math.round((e - a) * dens);
  const r = rng((hash2(ti, Math.floor(a), b.ctx.seed) * 4294967296) >>> 0);
  for (let k = 0; k < cnt; k++) {
    // um die Bahnsteigmitte dichter
    const u = (r() + r() + r()) / 3, s = r() < 0.6 ? inf.p.s0 + len * u : a + r() * (e - a); if (s < a || s >= e) { r(); r(); continue; }
    const l = Math.min(E - 0.25, 2.95 + r() * Math.max(0.05, W - 1.75)), p = at(s, l, ph);
    const face = Math.atan2(P.dx * -sg, -P.dz * -sg) + (r() - 0.5) * 2.4;
    b.chunk.people.push({ x: p[0], y: p[1], z: p[2], a: face, r: r(), ti, s, side: sg });
  }
}

function furniture(b: CB, inf: PlatInfo, at: (s: number, l: number, dh: number) => V3, a: number, e: number, col: number, ph: number, sg: number, island: boolean, big: boolean, mid: number, len: number) {
  const g = b.st, P = b.P, d = b.dec, r0 = mid - Math.min(len * 0.45, 130), r1 = mid + Math.min(len * 0.45, 130);
  if ((inf.st.pax ?? 0) < 20 && !inf.st.name) return;
  const step = big ? 12 : 18; let k = 0;
  for (let s = Math.ceil(r0 / step) * step + 4; s < r1; s += step, k++) {
    if (s < a || s >= e) continue;
    const kind = Math.floor(hash2(s | 0, sg + 5, b.ctx.seed) * 7), l = island ? col : 1.65 + inf.w - 0.6, [x, y, z] = at(s, l, ph);
    const dx = P.dx, dz = P.dz, nx = -dz * sg, nz = dx * sg;
    switch (kind) {
      case 0: case 1: case 2: { // Drahtgitterbank, auf Inseln beidseitig
        g.use(SURF.flat);
        for (const o of island ? [1, -1] : [-1]) for (let i = -1; i <= 1; i++) { const cx = x + dx * i * 0.62 + nx * 0.32 * o, cz = z + dz * i * 0.62 + nz * 0.32 * o; g.box(cx, y + 0.4, cz, dx, dz, 0.52, 0.44, 0.06, SEAT); g.box(cx - nx * 0.2 * o, y + 0.46, cz - nz * 0.2 * o, dx, dz, 0.52, 0.05, 0.42, SEAT); }
        for (const i of [-0.9, 0.9]) g.box(x + dx * i, y, z + dz * i, dx, dz, 0.07, 0.4, 0.42, DARKST);
        g.use(0); break;
      }
      case 3: { // Wetterschutz aus Glas
        if (island || big) { bins(b, x, y, z, dx, dz); break; }
        g.use(SURF.flat).box(x, y + 2.45, z, dx, dz, 4.4, 1.6, 0.12, DARKST); for (const i of [-2.1, 0, 2.1]) g.box(x + dx * i + nx * 0.5, y, z + dz * i + nz * 0.5, dx, dz, 0.07, 0.07, 2.45, DARKST);
        for (const [cx, w] of [[-1.05, 2], [1.05, 2]]) { const X = x + dx * cx + nx * 0.5, Z = z + dz * cx + nz * 0.5; for (const o of [1, -1]) { g.use(0, WIN.sky); g.quad([X - dx * w / 2, y + 0.15, Z - dz * w / 2], [X + dx * w / 2, y + 0.15, Z + dz * w / 2], [X + dx * w / 2, y + 2.3, Z + dz * w / 2], [X - dx * w / 2, y + 2.3, Z - dz * w / 2], GLASS, nx * o, 0, nz * o); } }
        g.use(SURF.flat).box(x - nx * 0.1, y + 0.42, z - nz * 0.1, dx, dz, 3.4, 0.42, 0.06, SEAT); g.use(0); break;
      }
      case 4: { // Vitrine mit Fahrplan und Plakat, quer
        g.use(SURF.flat); for (const i of [-0.75, 0.75]) g.box(x + dx * i, y, z + dz * i, dx, dz, 0.08, 0.1, 2.15, DARKST); g.box(x, y + 0.7, z, dx, dz, 1.44, 0.1, 1.4, DARKST); g.use(0);
        for (const o of [1, -1]) { board(d, AD.abfahrt, x - nz * o * 0.35 * 1, y + 0.78, z + nx * o * 0.35, nx * o, nz * o, 0.62, 1.2, 0, 0.06); board(d, AD.ad(k + (o > 0 ? 0 : 3)), x + nz * o * 0.35, y + 0.78, z - nx * o * 0.35, nx * o, nz * o, 0.62, 1.2, 0, 0.06); }
        break;
      }
      case 5: { // Uhr am Mast / unter dem Dach
        g.use(SURF.flat).prism(x, y, z, 0.06, 0.05, 2.5, 6, DARKST, null); g.box(x, y + 2.5, z, dx, dz, 0.16, 0.7, 0.72, DARKST); g.use(0);
        for (const o of [1, -1]) board(d, AD.clock, x, y + 2.52, z, dx * o, dz * o, 0.68, 0.68, 1, 0.085); bins(b, x + dx * 1.2, y, z + dz * 1.2, dx, dz); break;
      }
      default: { // Automaten
        g.use(SURF.flat).box(x, y, z, nx, nz, 0.75, 0.9, 1.85, DARKST); g.use(0); board(d, kind === 6 && k % 2 ? AD.vend : AD.vend, x, y + 0.08, z, -nx, -nz, 0.84, 1.7, 1, 0.38); if (island) board(d, AD.ad(k), x, y + 0.2, z, nx, nz, 0.84, 1.5, 0, 0.38); break;
      }
    }
  }
}
function bins(b: CB, x: number, y: number, z: number, dx: number, dz: number) {
  const g = b.st; g.use(SURF.flat); [rgb(0x2f6db0), rgb(0x3d8a4a), rgb(0x6a6f73)].forEach((c, i) => g.box(x + dx * (i - 1) * 0.36, y + 0.12, z + dz * (i - 1) * 0.36, dx, dz, 0.32, 0.34, 0.85, C.steel, c)); g.use(0);
}
