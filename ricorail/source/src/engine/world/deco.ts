// Ausstattung je Chunk: Empfangsgebäude, Ladestellen, Szenerie aus dem Netz und prozedurale Bäume/Häuser.
import type { CargoType, SceneryDef } from '../../railway/schema';
import { C, forestAt, type CB } from './chunk';
import { CH } from './ctx';
import { mix, rgb, type RGB, type V3 } from './geo';
import { hash2, rng } from './noise';
import { SURF, WIN } from './surfaces';
import { AD, board } from './decals';
import { plant } from './veg';
import type { Bld, Hall, StPoint } from './ctx';

type Style = 'village' | 'town' | 'city' | 'neon' | 'alpine' | 'harbour';
const P = {
  walls: { village: [0xe6dcc6, 0xd9c7a5, 0xc98f6a, 0xf0e8d8], town: [0xd0c8bc, 0xb8a58a, 0xe2d6c2, 0xc4a68a], city: [0x9aa3ad, 0x7f8890, 0xc4c8cc, 0xa89f94],
    neon: [0x22242e, 0x2b2440, 0x1d2a33, 0x302a3a], alpine: [0xf0ece2, 0xe8e0d0, 0x8a5a34], harbour: [0x9a3a2e, 0x3d6f8f, 0xc9b98f, 0xb05a3a] } as Record<Style, number[]>,
  roofs: { village: [0x8a4a3a, 0x5a4840, 0x7d463a], town: [0x744438, 0x555a60, 0x6a3a2a], city: [0x555a60, 0x44484c], neon: [0x18181f], alpine: [0x4b3a2e, 0x5a4636], harbour: [0x4a4f57, 0x6a3a2a] } as Record<Style, number[]>,
};
const NEON = [rgb(0x19f0ff), rgb(0xff3df2), rgb(0xffe23d), rgb(0x7cff4f)];
const T = {
  steel: rgb(0xb8bcc0), cont: [rgb(0xc0392b), rgb(0x2e6fa8), rgb(0x2e8a4a), rgb(0xd88a1a), rgb(0x7a7a7a)], wood: rgb(0x8a6040), stone: rgb(0x9a9690), crane: rgb(0xe0b020),
};
const pick = <X>(a: X[], r: () => number) => a[Math.floor(r() * a.length) % a.length];

/** Ausschmückung in kleinen Schritten (yield = Rest im nächsten Bild), damit es auf Handys nicht ruckelt */
export function* decorate(b: CB): Generator<void, void, void> {
  const ctx = b.ctx, key = b.chunk.key;
  for (const bl of ctx.blds.get(key) ?? []) stationBuilding(b, bl);
  for (const hl of ctx.halls.values()) hall(b, hl);
  yield;
  for (const r of ctx.runs.get(key) ?? []) {
    const inds = ctx.inds.get(r.t); if (!inds) continue;
    const t = ctx.idx.tracks[r.t], sA = t.cs[r.i0], sB = t.cs[r.i1 + 1];
    for (const ind of inds) { const m = (ind.s0 + ind.s1) / 2; if (m >= sA && m < sB) industry(b, r.t, ind.s0, ind.s1, ind.cargo); }
  }
  for (const s of ctx.scen.get(key) ?? []) scenery(b, s);
  yield;
  yield* procedural(b);
}

// ------------------------------------------------------------------ Gebäude
function style(b: CB): Style { return (b.ctx.net.def.theme.buildings ?? 'town') as Style; }

/** Haus/Block mit Grundriss L×W (Längsrichtung dx,dz) */
export function house(b: CB, x: number, z: number, dx: number, dz: number, st: Style, r: () => number, L?: number, W?: number, H?: number) {
  const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  const g = b.st;
  let wall = rgb(pick(P.walls[st], r)); const roof = rgb(pick(P.roofs[st], r));
  wall = mix(wall, C.white, r() * 0.25);
  let rh = 0, flat = false, fh = 2.9, bay = 2.9, surf: number = SURF.plaster, win: number = WIN.old;
  switch (st) {
    case 'village': L ??= 10 + r() * 5; W ??= 8.5 + r() * 2; H ??= r() < 0.6 ? 5.8 : 3.2; rh = 4.4; if (r() < 0.4) surf = SURF.brick; if (r() < 0.4) win = WIN.modern; break;
    case 'alpine': L ??= 12 + r() * 5; W ??= 10 + r() * 3; H ??= r() < 0.5 ? 5.8 : 8.7; rh = 2.8; break;
    case 'town': L ??= 12 + r() * 10; W ??= 11 + r() * 2; H ??= 2.9 * (2 + Math.floor(r() * 3)) + 0.6; rh = 4.6; if (r() < 0.45) surf = SURF.brick; if (r() < 0.35) win = WIN.modern; break;
    case 'harbour': L ??= 20 + r() * 20; W ??= 12 + r() * 6; H ??= 7 + r() * 4; rh = 3; surf = r() < 0.6 ? SURF.brick : SURF.wood; break;
    case 'city': L ??= 18 + r() * 14; W ??= 14 + r() * 8; H ??= 15 + r() * 35; flat = true; fh = 3.4; bay = 3.2; win = r() < 0.5 ? WIN.band : r() < 0.6 ? WIN.modern : WIN.old; surf = r() < 0.6 ? SURF.concrete : SURF.plaster; break;
    case 'neon': L ??= 16 + r() * 14; W ??= 14 + r() * 10; H ??= 20 + r() * 70; flat = true; fh = 3.5; bay = 3.5; win = r() < 0.7 ? WIN.band : WIN.hall; surf = SURF.metal; break;
  }
  if (surf === SURF.brick) wall = rgb(pick([0x94604f, 0xa27560, 0x856052, 0xae8a70], r));
  H = Math.max(fh, Math.round(H / fh) * fh);
  const rad = Math.hypot(L, W) / 2;
  if (!b.free(x, z, rad)) return;
  b.take(x, z, rad);
  const gy = Math.min(b.H(x - dx * L / 2, z - dz * L / 2), b.H(x + dx * L / 2, z + dz * L / 2), b.H(x, z)) - 1.5;
  const base = Math.max(b.H(x, z), gy + 1.5) + 0.35, top = base + H, nx = -dz, nz = dx;
  const at = (u: number, v: number, h: number): V3 => [x + dx * u + nx * v, base + h, z + dz * u + nz * v];
  // Sockel, dann Fassade mit Fensterraster; Erdgeschoss in der Stadt mit Läden
  g.use(SURF.concrete).box(x, gy, z, dx, dz, L + 0.12, W + 0.12, base - gy, mix(wall, C.dark, 0.35));
  const shop = (st === 'city' || (st === 'town' && r() < 0.45)) && H > fh * 1.5;
  if (st === 'alpine') { // unten Putz, oben Holz
    g.facade(x, base, z, dx, dz, L, W, fh, rgb(0xe9e2d2), SURF.plaster, win, bay, fh); g.facade(x, base + fh, z, dx, dz, L + 0.1, W + 0.1, H - fh, rgb(0x7a5232), SURF.wood, win, bay, fh);
    g.use(SURF.wood); for (let f = 1; f * fh < H; f++) { g.box(x + nx * (W / 2 + 0.6), base + f * fh - 0.1, z + nz * (W / 2 + 0.6), dx, dz, L * 0.8, 1.2, 0.14, rgb(0x6a452a)); g.box(x + nx * (W / 2 + 1.15), base + f * fh, z + nz * (W / 2 + 1.15), dx, dz, L * 0.8, 0.07, 0.95, rgb(0x6a452a)); }
  } else if (shop) { g.facade(x, base, z, dx, dz, L, W, fh, mix(wall, C.dark, 0.2), surf, WIN.shop, 4, fh); g.facade(x, base + fh, z, dx, dz, L, W, H - fh, wall, surf, win, bay, fh, flat ? roof : wall, flat ? SURF.concrete : surf); }
  else g.facade(x, base, z, dx, dz, L, W, H, wall, surf, win, bay, fh, flat ? roof : wall, flat ? SURF.concrete : surf);
  if (!shop && st !== 'neon') { // Haustür mit Vordach und Stufe
    const u = (Math.floor(L / bay / 2) - Math.round(L / bay) / 2) * (L / Math.max(1, Math.round(L / bay))), p = at(u, W / 2, 0);
    board(b.dec, AD.door, p[0], p[1], p[2], nx, nz, 1.15, 2.15, 0, 0.03); g.use(SURF.concrete).box(p[0] + nx * 0.6, p[1] - 0.5, p[2] + nz * 0.6, dx, dz, 1.8, 1.2, 0.5, C.platEdge); g.use(SURF.tiles).box(p[0] + nx * 0.6, p[1] + 2.4, p[2] + nz * 0.6, dx, dz, 1.9, 1.3, 0.12, roof);
  }
  if (!flat) {
    const ov = st === 'alpine' ? 1.3 : 0.45, RL = L / 2 + ov, RW = W / 2 + ov, dr = rh * ov / (W / 2), th = 0.18;
    // Dachflächen mit Überstand und Dicke, Giebel in Wandfarbe
    g.use(SURF.tiles);
    for (const k of [1, -1]) {
      g.quad(at(-RL, RW * k, H - dr), at(RL, RW * k, H - dr), at(RL, 0, H + rh), at(-RL, 0, H + rh), roof, nx * k, 1, nz * k);
      g.use(0); g.quad(at(-RL, RW * k, H - dr - th), at(RL, RW * k, H - dr - th), at(RL, 0, H + rh - th), at(-RL, 0, H + rh - th), rgb(0x6d5a48), -nx * k, -1, -nz * k);
      g.quad(at(-RL, RW * k, H - dr - th), at(RL, RW * k, H - dr - th), at(RL, RW * k, H - dr), at(-RL, RW * k, H - dr), C.steel, nx * k, 0, nz * k);
      for (const e of [1, -1]) g.quad(at(RL * e, RW * k, H - dr - th), at(RL * e, 0, H + rh - th), at(RL * e, 0, H + rh), at(RL * e, RW * k, H - dr), rgb(0x6d5a48), dx * e, 0, dz * e);
      g.use(st === 'alpine' ? SURF.wood : surf); g.tri3(at(L / 2 * k, -W / 2, H), at(L / 2 * k, W / 2, H), at(L / 2 * k, 0, H + rh), st === 'alpine' ? rgb(0x7a5232) : wall, dx * k, 0, dz * k); g.use(SURF.tiles);
    }
    if (st !== 'harbour') {
      const c = at(L * 0.22, W * 0.12, H + rh * 0.55); g.use(SURF.brick).box(c[0], c[1], c[2], dx, dz, 0.75, 0.75, rh * 0.45 + 0.9, rgb(0x8a4a3a), rgb(0x3a3a3a));
      // Gauben, manche Dächer mit Solarmodulen
      const m = r(), k = r() < 0.5 ? 1 : -1;
      if (m < 0.35) for (const u of [-L * 0.24, L * 0.05]) { const p = at(u, W * 0.27 * k, H + rh * 0.2); g.facade(p[0], p[1], p[2], dx, dz, 1.7, W * 0.3, 1.55, mix(wall, C.white, 0.2), SURF.plaster, WIN.modern, 1.7, 1.55, roof, SURF.tiles); }
      else if (m < 0.6) { const f0 = 0.22, f1 = 0.82, y0 = H + rh * f0 + 0.12, y1 = H + rh * f1 + 0.12; g.use(0, WIN.polish); g.quad(at(-L * 0.38, W / 2 * (1 - f0) * k, y0), at(L * 0.12, W / 2 * (1 - f0) * k, y0), at(L * 0.12, W / 2 * (1 - f1) * k, y1), at(-L * 0.38, W / 2 * (1 - f1) * k, y1), rgb(0x16233f), nx * k, 1, nz * k); }
      g.use(SURF.metal); for (const e of [1, -1]) { const p = at(L / 2 * e - 0.1 * e, W / 2 + 0.06, 0); g.box(p[0], p[1], p[2], dx, dz, 0.09, 0.09, H - 0.2, C.steel); }
    }
  } else { // Attika und Technik
    g.use(SURF.concrete); for (const k of [1, -1]) { g.box(x + nx * (W / 2 - 0.1) * k, top, z + nz * (W / 2 - 0.1) * k, dx, dz, L + 0.1, 0.3, 0.7, mix(wall, C.dark, 0.2)); g.box(x + dx * (L / 2 - 0.1) * k, top, z + dz * (L / 2 - 0.1) * k, nx, nz, W + 0.1, 0.3, 0.7, mix(wall, C.dark, 0.2)); }
    g.use(SURF.metal).box(x + dx * L * 0.15, top, z + dz * L * 0.15, dx, dz, Math.min(6, L * 0.3), Math.min(5, W * 0.3), 2.4, C.mast);
  }
  g.use(0);
  if (st === 'neon') {
    const c = pick(NEON, r), step = 6 + Math.floor(r() * 3) * 3;
    for (const k of [1, -1]) { const e = at((L / 2 + 0.05) * k, (W / 2 + 0.05) * (r() < 0.5 ? 1 : -1), 0); b.glow.box(e[0], e[1] + 3, e[2], dx, dz, 0.35, 0.35, H - 3, c); }
    for (let y = base + 6; y < top - 1; y += step * 2) b.glow.box(x, y, z, dx, dz, L + 0.16, W + 0.16, 0.3, c);
    if (r() < 0.45) { const p = at(0, W / 2, Math.min(H * 0.6, 20)); board(b.dec, AD.ad(Math.floor(r() * 6)), p[0], p[1], p[2], nx, nz, 8, 11, 1, 0.3); }
    b.glow.box(x, top + 2.4, z, dx, dz, Math.min(6, L * 0.3), Math.min(6, W * 0.3), 0.8, pick(NEON, r));
  }
}

/** Empfangsgebäude: Mittelbau mit Rundbogenfenstern, Seitenflügel, Uhr, Vordach, Vorplatz */
function stationBuilding(b: CB, bl: Bld) {
  const st = style(b), r = rng(hash2(bl.x | 0, bl.z | 0, 5) * 4294967296), g = b.st, pax = bl.st.pax ?? 300;
  const { dx, dz, fx, fz } = bl, main = pax >= 1500, L = main ? 46 : bl.big ? 32 : 15, W = bl.big ? 12 : 8.5;
  b.take(bl.x, bl.z, Math.hypot(L, W) / 2 + 2);
  const gy = Math.min(bl.y - 1.0, b.H(bl.x, bl.z)) - 0.8, floor = bl.y + 0.76, modern = st === 'neon' || st === 'city';
  const brick = r() < 0.5, wall = modern ? rgb(0xb4babd) : brick ? rgb(pick([0x96614f, 0xa07560], r)) : rgb(pick([0xdccbaa, 0xd6c6a6, 0xe4d8c0], r)), roof = rgb(modern ? 0x55595e : pick([0x764a3e, 0x5a5f66, 0x6a4436], r)), sf = modern ? SURF.metal : brick ? SURF.brick : SURF.plaster;
  const at = (u: number, v: number, h: number): V3 => [bl.x + dx * u + fx * v, floor + h, bl.z + dz * u + fz * v];
  g.use(SURF.wall).box(bl.x, gy, bl.z, dx, dz, L + 0.3, W + 0.3, floor - gy + 0.05, C.platDark);
  const gable = (u: number, l: number, w: number, h: number, rh: number, along: boolean) => {
    const o = 0.5; g.use(SURF.tiles);
    if (along) for (const k of [1, -1]) { g.quad(at(u - l / 2 - o, (w / 2 + o) * k, h - 0.3), at(u + l / 2 + o, (w / 2 + o) * k, h - 0.3), at(u + l / 2 + o, 0, h + rh), at(u - l / 2 - o, 0, h + rh), roof, fx * k, 1, fz * k); g.use(sf); g.tri3(at(u + l / 2 * k, -w / 2, h), at(u + l / 2 * k, w / 2, h), at(u + l / 2 * k, 0, h + rh), wall, dx * k, 0, dz * k); g.use(SURF.tiles); }
    else for (const k of [1, -1]) { g.quad(at(u + (l / 2 + o) * k, -w / 2 - o, h - 0.3), at(u + (l / 2 + o) * k, w / 2 + o, h - 0.3), at(u, w / 2 + o, h + rh), at(u, -w / 2 - o, h + rh), roof, dx * k, 1, dz * k); g.use(sf); g.tri3(at(u - l / 2, w / 2 * k, h), at(u + l / 2, w / 2 * k, h), at(u, w / 2 * k, h + rh), wall, fx * k, 0, fz * k); g.use(SURF.tiles); }
  };
  if (modern) {
    g.facade(bl.x, floor, bl.z, dx, dz, L, W, 8, wall, SURF.metal, WIN.hall, 4, 4, C.roof, SURF.metal); g.use(SURF.metal).box(bl.x, floor + 8, bl.z, dx, dz, L + 5, W + 6, 0.5, C.roof);
    if (st === 'neon') b.glow.box(bl.x + fx * (W / 2 + 2.9), floor + 8.1, bl.z + fz * (W / 2 + 2.9), dx, dz, L + 4, 0.15, 0.25, NEON[0]);
  } else if (!bl.big) { // Landbahnhof: Hauptbau und Güterschuppen
    const p = at(-1.5, 0, 0), q = at(L * 0.5 + 2, 0, 0); g.facade(p[0], p[1], p[2], dx, dz, 10, W, 6, wall, sf, WIN.old, 2.5, 3); gable(-1.5, 10, W, 6, 3.6, r() < 0.5);
    g.facade(q[0], q[1], q[2], dx, dz, 8, W * 0.8, 3.2, rgb(0x8a6040), SURF.wood, 0, 4, 3.2); g.use(SURF.tiles); gable(L * 0.5 + 2, 8, W * 0.8, 3.2, 2.2, true);
  } else {
    const cw = main ? 16 : 12, ch = main ? 13 : 10, wh = main ? 9 : 6.4, m = at(0, 0, 0), wl = (L - cw) / 2;
    g.facade(m[0], m[1], m[2], dx, dz, cw, W + 2.5, ch, wall, sf, WIN.arch, cw / 3, ch); gable(0, cw, W + 2.5, ch, main ? 5 : 4, false);
    for (const k of [1, -1]) { const u = k * (cw + wl) / 2, q = at(u, 0, 0); g.facade(q[0], q[1], q[2], dx, dz, wl, W, wh, wall, sf, WIN.old, 3, 3.1); gable(u, wl, W, wh, 3.6, true);
      if (main) { const t = at(k * (L / 2 - 2.5), 0, 0); g.facade(t[0], t[1], t[2], dx, dz, 6, W + 1.2, ch, wall, sf, WIN.old, 2.8, 3.2); g.use(SURF.metal).prism(t[0], t[1] + ch, t[2], 6.2, 0.5, 5, 4, rgb(0x4d7a6b), null, Math.atan2(dz, dx) + Math.PI / 4); } }
    // Gesims, Uhr
    g.use(SURF.concrete).box(m[0], floor + ch - 0.35, m[2], dx, dz, cw + 0.5, W + 3, 0.35, C.platEdge);
    for (const k of [1, -1]) { const c = at(0, (W / 2 + 1.25) * k, ch + 0.5); board(b.dec, AD.clock, c[0], c[1], c[2], fx * k, fz * k, 2, 2, 1, 0.08); }
  }
  g.use(0);
  // Vordach und Namenszug zur Gleisseite
  const off = W / 2 + (bl.big && !modern ? 1.3 : 0.05), sw = bl.big ? 9 : 5, sy = bl.big ? 4.3 : 3.35, sgn = b.sign(bl.st.id, bl.st.name), rx = fz, rz = -fx;
  for (const k of [1, -1]) { const c = at(bl.big ? 0 : -1.5, (off + 0.06) * k, sy), X = rx * k * sw / 2, Z = rz * k * sw / 2; sgn.quad([c[0] - X, c[1], c[2] - Z], [c[0] + X, c[1], c[2] + Z], [c[0] + X, c[1] + sw / 4, c[2] + Z], [c[0] - X, c[1] + sw / 4, c[2] - Z], C.white, fx * k, 0, fz * k, [0, 0, 1, 0, 1, 1, 0, 1]); }
  const v = at(0, W / 2 + 1.7, 3.05); g.use(SURF.metal).box(v[0], v[1], v[2], dx, dz, L * 0.75, 3.2, 0.18, C.roof); for (let u = -L * 0.33; u <= L * 0.34; u += L * 0.165) { const p = at(u, W / 2 + 2.9, 0); g.box(p[0], p[1], p[2], dx, dz, 0.16, 0.16, 3.05, C.glassDk); }
  for (let u = -L * 0.3; u <= L * 0.31; u += 4) { const p = at(u, W / 2 + 1.5, 2.98); b.glow.box(p[0], p[1], p[2], dx, dz, 1.4, 0.16, 0.06, C.lampGlow); const q = at(u, off, 0.05); board(b.dec, (u | 0) % 3 ? AD.door : AD.ad((u | 0) & 3), q[0], q[1], q[2], fx, fz, 1.6, 2.4, (u | 0) % 3 ? 0 : 0.4, 0.05); }
  // Vorplatz mit Bäumen, Parkplatz und Autos
  const F = -1; g.use(SURF.cobble);
  const py = b.H(bl.x + fx * F * (W / 2 + 12), bl.z + fz * F * (W / 2 + 12)) + 0.12, sq = (u: number, w: number): V3 => { const p = at(u, F * (W / 2 + w), 0); return [p[0], Math.max(py, b.H(p[0], p[2]) + 0.1), p[2]]; };
  for (let u = -L / 2 - 6; u < L / 2 + 6; u += 6) for (let w = 0; w < 24; w += 6) g.quad(sq(u, w), sq(u + 6, w), sq(u + 6, w + 6), sq(u, w + 6), rgb(0x9a948a), 0, 1, 0);
  g.use(0);
  for (let u = -L / 2; u <= L / 2; u += 6.5) { const p = sq(u, 19); car(b, p[0], p[1], p[2], fx, fz, r); if (r() < 0.6) { const q = sq(u + 3, 11); b.trees.push(q[0], q[1] - 0.1, q[2], 0.55 + r() * 0.2, 0, r()); } }
}

const CARS = [0xc9ccd0, 0x1c1e22, 0x7b8086, 0x8a1c1c, 0x1f3f77, 0xe9ebec, 0x35523c, 0x46494e].map(rgb);
/** Parkendes Auto (vereinfachte eigene Form) */
export function car(b: CB, x: number, y: number, z: number, dx: number, dz: number, r: () => number) {
  if (r() < 0.25 || b.q.level === 'low' && r() < 0.5) return;
  const g = b.st, c = pick(CARS, r), nx = -dz, nz = dx, P = (u: number, v: number, h: number): V3 => [x + dx * u + nx * v, y + h, z + dz * u + nz * v];
  const loop = (pr: [number, number][], w0: number, w1: number, col: RGB, win: number) => { for (let i = 0; i + 1 < pr.length; i++) { const [a, h] = pr[i], [e, k] = pr[i + 1]; g.use(0, i % 2 ? win : WIN.polish); g.quad(P(a, -w1, h), P(a, w1, h), P(e, w1, k), P(e, -w1, k), col, (k - h) * dx * -1 * Math.sign(e - a || 1) + dx * (e === a ? Math.sign(a) : 0), Math.abs(e - a), (k - h) * dz * -1 * Math.sign(e - a || 1) + dz * (e === a ? Math.sign(a) : 0)); } void w0; };
  g.use(0, WIN.polish);
  for (const k of [1, -1]) { g.quad(P(-2.1, 0.88 * k, 0.32), P(2.1, 0.88 * k, 0.32), P(2.05, 0.86 * k, 0.72), P(-2.1, 0.86 * k, 0.88), c, nx * k, 0, nz * k); g.quad(P(-1.75, 0.84 * k, 0.88), P(1.0, 0.84 * k, 0.8), P(0.35, 0.66 * k, 1.42), P(-1.2, 0.66 * k, 1.42), C.glassDk, nx * k, 0.2, nz * k); }
  g.quad(P(2.1, -0.88, 0.32), P(2.1, 0.88, 0.32), P(2.05, 0.86, 0.72), P(2.05, -0.86, 0.72), c, dx, 0, dz); g.quad(P(-2.1, -0.88, 0.32), P(-2.1, 0.88, 0.32), P(-2.1, 0.86, 0.88), P(-2.1, -0.86, 0.88), c, -dx, 0, -dz);
  g.quad(P(2.05, -0.86, 0.72), P(2.05, 0.86, 0.72), P(1.0, 0.84, 0.82), P(1.0, -0.84, 0.82), c, 0, 1, 0); g.quad(P(1.0, -0.84, 0.82), P(1.0, 0.84, 0.82), P(0.35, 0.66, 1.42), P(0.35, -0.66, 1.42), C.glassDk, dx, 1, dz); g.quad(P(0.35, -0.66, 1.42), P(0.35, 0.66, 1.42), P(-1.2, 0.66, 1.42), P(-1.2, -0.66, 1.42), c, 0, 1, 0); g.quad(P(-1.2, -0.66, 1.42), P(-1.2, 0.66, 1.42), P(-1.75, 0.84, 0.88), P(-1.75, -0.84, 0.88), C.glassDk, -dx, 1, -dz); g.quad(P(-1.75, -0.84, 0.88), P(-1.75, 0.84, 0.88), P(-2.1, 0.86, 0.88), P(-2.1, -0.86, 0.88), c, 0, 1, 0);
  g.use(0); for (const u of [-1.3, 1.3]) for (const k of [1, -1]) { const p = P(u, 0.8 * k, 0); g.box(p[0], p[1], p[2], dx, dz, 0.62, 0.2, 0.6, C.dark); }
  for (const k of [1, -1]) { const p = P(2.08, 0.62 * k, 0.56); g.box(p[0], p[1], p[2], dx, dz, 0.06, 0.34, 0.12, C.white); const q = P(-2.1, 0.66 * k, 0.62); g.box(q[0], q[1], q[2], dx, dz, 0.06, 0.28, 0.14, C.red); }
  void loop;
}

/** Bahnhofshalle: genietete Stahlbögen, Glasdach mit Oberlicht, offene Stirnseiten mit Schürze */
function hall(b: CB, H: Hall) {
  if (Math.abs(H.x - b.ox - CH / 2) > CH + 100 || Math.abs(H.z - b.oz - CH / 2) > CH + 100) return;
  const t = b.ctx.idx.tracks[H.ti], g = b.st, PT = b.P, bayL = 9, n = Math.round(H.len / bayL), c = (H.l0 + H.l1) / 2, R = (H.l1 - H.l0) / 2, base = 5.2, N = b.q.level === 'low' ? 10 : 16, steel = rgb(0x4c6a62);
  const pr: [number, number][] = []; for (let k = 0; k <= N; k++) { const a = Math.PI * (1 - k / N); pr.push([c + Math.cos(a) * R, base + Math.pow(Math.sin(a), 0.85) * (H.h - base)]); }
  const at = (s: number, l: number, h: number): V3 => { t.point(s, PT); return [PT.x - PT.dz * l, PT.y + h, PT.z + PT.dx * l]; };
  for (let i = 0; i <= n; i++) {
    const s = H.s - H.len / 2 + i * bayL; t.point(s, PT); if (!b.inside(PT.x, PT.z)) continue;
    const dx = PT.dx, dz = PT.dz, e = s + bayL, last = i === n;
    // Bogenbinder: Ober- und Untergurt mit Streben
    g.use(0);
    for (let k = 0; k < N; k++) {
      const [l0, h0] = pr[k], [l1, h1] = pr[k + 1], q0 = 1 - 0.9 / R, i0: [number, number] = [c + (l0 - c) * q0, h0 - 0.75], i1: [number, number] = [c + (l1 - c) * q0, h1 - 0.75];
      g.bar(at(s, l0, h0 - 0.05), at(s, l1, h1 - 0.05), 0.14, steel, 4); g.bar(at(s, i0[0], i0[1]), at(s, i1[0], i1[1]), 0.12, steel, 4);
      if (b.q.level !== 'low') g.bar(at(s, l0, h0), at(s, i1[0], i1[1]), 0.05, steel, 3);
      if (!last && k) g.bar(at(s, l0, h0 - 0.06), at(e, l0, h0 - 0.06), 0.06, steel, 3);
    }
    // Stützen auf Bahnsteighöhe
    for (const l of [H.l0, H.l1]) { const p = at(s, l, -1); g.use(0).box(p[0], p[1], p[2], dx, dz, 0.45, 0.6, base + 1, steel); g.use(SURF.concrete).box(p[0], p[1], p[2], dx, dz, 0.9, 1, 2.1, C.platEdge); }
    if (i % 2 === 0) for (const l of [c - R * 0.45, c + R * 0.45]) { const p = at(s, l, H.h * 0.62); b.glow.box(p[0], p[1], p[2], dx, dz, 1.1, 1.1, 0.25, C.lampGlow); g.bar([p[0], p[1] + 0.2, p[2]], [p[0], p[1] + H.h * 0.24, p[2]], 0.02, C.mast, 3); }
    if (!last) for (let k = 0; k < N; k++) {
      const [l0, h0] = pr[k], [l1, h1] = pr[k + 1], f = (k + 0.5) / N, glass = f > 0.05 && f < 0.95 && !(f > 0.27 && f < 0.36) && !(f > 0.64 && f < 0.73);
      const a = at(s, l0, h0), d = at(s, l1, h1), cc = at(e, l1, h1), bb = at(e, l0, h0); t.point(s, PT); const ml = (l0 + l1) / 2 - c, ox = -PT.dz * ml, oz = PT.dx * ml, oy = R * 0.8;
      const uv = [0, 0, 1, 0, 1, 2, 0, 2];
      if (glass) { g.use(0, WIN.sky); g.quad(a, bb, cc, d, rgb(0xa9bfc6), -ox, -oy, -oz, uv); g.use(SURF.metal, WIN.hall); g.quad(a, bb, cc, d, C.mast, ox, oy, oz, uv); }
      else { g.use(SURF.metal); g.quad(a, bb, cc, d, C.roof, ox, oy, oz); g.use(SURF.wood); g.quad(a, bb, cc, d, rgb(0xc8b08a), -ox, -oy, -oz); }
    }
    // Seitenwände (oben offen) und Stirnschürze mit Sprossenglas
    if (i === 0 || last) { const sg = i ? 1 : -1; for (let k = 0; k < N; k++) { const [l0, h0] = pr[k], [l1, h1] = pr[k + 1], y = Math.max(base + 2.8, H.h * 0.55), m0 = Math.max(h0, y), m1 = Math.max(h1, y); if (h0 <= y && h1 <= y) continue; for (const o of [1, -1]) { g.use(o === sg ? SURF.metal : 0, o === sg ? WIN.hall : WIN.sky); g.quad(at(s, l0, y), at(s, l1, y), at(s, l1, m1), at(s, l0, m0), o === sg ? C.mast : rgb(0xa9bfc6), dx * o, 0, dz * o, [l0 / 4, 0, l1 / 4, 0, l1 / 4, (m1 - y) / 4, l0 / 4, (m0 - y) / 4]); } } g.use(0).bar(at(s, H.l0, Math.max(base + 2.8, H.h * 0.55)), at(s, H.l1, Math.max(base + 2.8, H.h * 0.55)), 0.18, steel, 4); }
    g.use(0);
  }
}

// ------------------------------------------------------------------ Ladestellen
function industry(b: CB, ti: number, s0: number, s1: number, cargo: CargoType[]) {
  const t = b.ctx.idx.tracks[ti], m = (s0 + s1) / 2, Pt = t.point(m);
  const [gl, gr] = b.ctx.idx.sideGaps(Pt.x, Pt.z, -Pt.dz, Pt.dx, ti, 30);
  const sg = gr >= gl ? 1 : -1, nx = -Pt.dz * sg, nz = Pt.dx * sg, dx = Pt.dx, dz = Pt.dz;
  const len = Math.min(80, Math.max(30, s1 - s0)), r = rng(hash2(ti, m | 0, 3) * 4294967296);
  b.take(Pt.x + nx * 15, Pt.z + nz * 15, len * 0.6);
  const at = (lat: number, along: number): [number, number] => [Pt.x + nx * lat + dx * along, Pt.z + nz * lat + dz * along];
  const g = b.st.use(SURF.metal);
  cargo.slice(0, 2).forEach((c, k) => {
    const a0 = k === 0 ? -len * 0.25 : len * 0.3;
    switch (c) {
      case 'container': {
        for (const al of [-10, 10]) for (const lat of [-3.5, 17]) { const [x, z] = at(lat, a0 + al); g.box(x, b.H(x, z) - 0.5, z, dx, dz, 1.2, 1.2, 15, T.crane); }
        const [bx, bz] = at(6.75, a0 - 10), [cx2, cz2] = at(6.75, a0 + 10);
        g.box(bx, Pt.y + 14.5, bz, nx, nz, 22, 1.4, 1.6, T.crane); g.box(cx2, Pt.y + 14.5, cz2, nx, nz, 22, 1.4, 1.6, T.crane);
        for (let i = 0; i < 10; i++) { const [x, z] = at(8 + (i % 3) * 3, a0 - 18 + Math.floor(i / 3) * 13); const n = 1 + Math.floor(r() * 3); for (let h = 0; h < n; h++) g.box(x, b.H(x, z) + h * 2.6 - (h ? 0 : 0.3), z, dx, dz, 12, 2.45, h ? 2.6 : 2.9, pick(T.cont, r)); }
        break;
      }
      case 'bulk': case 'stone': {
        for (let i = 0; i < 3; i++) { const [x, z] = at(9, a0 + (i - 1) * 8); const gy = b.H(x, z); g.prism(x, gy - 0.5, z, 3, 3, 14, 8, T.steel, null); g.prism(x, gy + 13.5, z, 3, 0, 2.5, 8, T.steel); }
        const [x, z] = at(18, a0 + 14); g.prism(x, b.H(x, z) - 0.5, z, 7, 0, 5, 7, c === 'stone' ? T.stone : rgb(0x6a5a4a));
        break;
      }
      case 'oil': for (let i = 0; i < 3; i++) { const [x, z] = at(12, a0 + (i - 1) * 13); const gy = b.H(x, z); g.prism(x, gy - 0.5, z, 5, 5, 9, 10, C.white, rgb(0xb0b0b0)); } break;
      case 'cars': {
        const [x, z] = at(14, a0); g.box(x, b.H(x, z) - 1, z, dx, dz, 50, 14, 8, rgb(0xc8ccd0), rgb(0x6a7078));
        for (let i = 0; i < 12; i++) { const [cx, cz] = at(25 + (i % 3) * 3, a0 - 20 + Math.floor(i / 3) * 6); g.box(cx, b.H(cx, cz), cz, dx, dz, 4.2, 1.8, 1.4, pick(T.cont, r)); }
        break;
      }
      case 'wood': for (let i = 0; i < 6; i++) { const [x, z] = at(8 + (i % 2) * 4, a0 + (Math.floor(i / 2) - 1) * 10); g.box(x, b.H(x, z) - 0.3, z, dx, dz, 8, 3, 1.5 + r() * 1.5, T.wood); } break;
      default: { const [x, z] = at(16, a0); g.box(x, b.H(x, z) - 1, z, dx, dz, 45, 18, 10, rgb(0xa8a090), rgb(0x5a5f66)); g.box(x - nx * 9.6, Pt.y - 0.8, z - nz * 9.6, dx, dz, 45, 1.2, 2, C.plat); }
    }
  });
  g.use(0);
}

// ------------------------------------------------------------------ Szenerie aus dem Netz
function scenery(b: CB, s: SceneryDef) {
  const r = rng(hash2(s.x | 0, s.z | 0, 11) * 4294967296), rot = s.rot ?? r() * Math.PI;
  const dx = Math.cos(rot), dz = Math.sin(rot), g = b.st.use(0), gy = b.H(s.x, s.z), st = style(b);
  if (s.kind === 'church' || s.kind === 'factory' || s.kind === 'castle' || s.kind === 'harbour') b.take(s.x, s.z, s.kind === 'castle' ? 45 : s.kind === 'harbour' ? 70 : 30);
  switch (s.kind) {
    case 'house': house(b, s.x, s.z, dx, dz, st, r, undefined, undefined, s.h); break;
    case 'trees': for (let i = 0; i < (s.n ?? 12); i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (s.r ?? 60); tree(b, s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, r); } break;
    case 'factory': {
      g.facade(s.x, gy - 1, s.z, dx, dz, 45, 25, 13, rgb(0x9a6a58), SURF.brick, WIN.hall, 5, 6.5, C.roof, SURF.metal);
      g.use(SURF.brick).prism(s.x + dx * 30, gy - 1, s.z + dz * 30, 1.8, 1.3, s.h ?? 35, 12, rgb(0x8a4a3a)); break;
    }
    case 'tower': {
      g.use(SURF.plaster); const h = s.h ?? 28, light = b.ctx.terrain.seaLevel !== null || st === 'harbour';
      g.prism(s.x, gy - 1, s.z, 3.2, 2.2, h, 10, light ? C.white : T.stone, null);
      if (light) g.prism(s.x, gy + h * 0.45, s.z, 3.0, 2.75, h * 0.15, 10, rgb(0xc0392b), null);
      b.glow.prism(s.x, gy + h - 1, s.z, 2.0, 2.0, 2.5, 8, rgb(0xfff0b0));
      g.prism(s.x, gy + h + 1.5, s.z, 2.4, 0, 2.5, 8, rgb(0x404448)); break;
    }
    case 'church': {
      const h = s.h ?? 40;
      if (h > 100) { cathedral(b, s.x, s.z, dx, dz, h); break; }
      const c = rgb(0xd8ccb8); g.facade(s.x, gy - 1, s.z, dx, dz, 26, 13, 12, c, SURF.wall, WIN.arch, 4.4, 12); g.use(SURF.tiles).roof(s.x, gy + 11, s.z, dx, dz, 27, 14, 8, rgb(0x6a4a40), c);
      const tx = s.x - dx * 15, tz = s.z - dz * 15; g.facade(tx, gy - 1, tz, dx, dz, 7, 7, h * 0.62, c, SURF.wall, WIN.arch, 7, h * 0.155);
      g.use(SURF.metal).prism(tx, gy - 1 + h * 0.62, tz, 4.9, 0, h * 0.38, 4, rgb(0x5f8f7c), null, Math.PI / 4 + rot); g.use(0); board(b.dec, AD.clock, tx, gy + h * 0.5, tz, -dx, -dz, 3, 3, 1, 3.6); break;
    }
    case 'farm': farm(b, s.x, s.z, dx, dz, r); break;
    case 'skyscraper': house(b, s.x, s.z, dx, dz, st === 'neon' ? 'neon' : 'city', r, 28, 28, s.h ?? 120); break;
    case 'castle': {
      const h = s.h ?? 40, c = rgb(0xa89c88); g.use(SURF.wall);
      g.box(s.x, gy - 2, s.z, dx, dz, 18, 18, h * 0.6, c); g.prism(s.x, gy - 2 + h * 0.6, s.z, 12.7, 0, 8, 4, rgb(0x5a4a40), null, Math.PI / 4 + rot);
      for (const [a, bb] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const x = s.x + dx * a * 30 - dz * bb * 30, z = s.z + dz * a * 30 + dx * bb * 30;
        g.prism(x, b.H(x, z) - 2, z, 4.5, 4.5, h * 0.45, 10, c, null); g.prism(x, b.H(x, z) - 2 + h * 0.45, z, 5.2, 0, 6, 10, rgb(0x7a3326));
      }
      for (const [a, bb] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const x = s.x + dx * a * 30 - dz * bb * 30, z = s.z + dz * a * 30 + dx * bb * 30;
        g.box(x, b.H(x, z) - 2, z, a ? -dz : dx, a ? dx : dz, 58, 2.5, h * 0.28, c);
      }
      break;
    }
    case 'harbour': {
      const qx = s.x, qz = s.z, y = Math.max(gy, (b.ctx.terrain.seaLevel ?? gy) + 1.5);
      g.box(qx, y - 6, qz, dx, dz, 140, 30, 6, rgb(0x8a8680));
      for (const k of [-40, 0, 40]) { const x = qx + dx * k - dz * 10, z = qz + dz * k + dx * 10; g.box(x, y, z, dx, dz, 2, 2, 22, T.crane); g.box(x + dz * 8, y + 21, z - dx * 8, -dz, dx, 30, 1.6, 1.6, T.crane); }
      for (let i = 0; i < 8; i++) { const x = qx + dx * (i * 13 - 50) + dz * 6, z = qz + dz * (i * 13 - 50) - dx * 6; g.box(x, y, z, dx, dz, 12, 2.45, 2.6 * (1 + (i % 2)), pick(T.cont, r)); }
      g.use(0); house(b, qx + dz * 30, qz - dx * 30, dx, dz, 'harbour', r);
      break;
    }
    default: break; // lake/hill: im Gelände
  }
  g.use(0);
}

/** Gotische Kathedrale mit zwei Türmen (freie Nachbildung der Silhouette, stark vereinfacht) */
function cathedral(b: CB, x: number, z: number, dx: number, dz: number, h: number) {
  const g = b.st, nx = -dz, nz = dx, y = b.H(x, z) - 1, st = rgb(0x6e6a63), rf = rgb(0x5c6b66), rot = Math.atan2(dz, dx);
  const at = (u: number, v: number): [number, number] => [x + dx * u + nx * v, z + dz * u + nz * v];
  b.take(x, z, 75);
  g.facade(x, y, z, dx, dz, 110, 26, 44, st, SURF.wall, WIN.arch, 7, 22); g.use(SURF.metal).roof(x, y + 44, z, dx, dz, 111, 26, 18, rf, st);
  for (const k of [1, -1]) { const [ax, az] = at(0, 19 * k); g.facade(ax, y, az, dx, dz, 106, 13, 20, st, SURF.wall, WIN.arch, 7, 20, rf, SURF.metal); for (let u = -48; u <= 48; u += 8) { const [px, pz] = at(u, 27 * k), [qx, qz] = at(u, 13 * k); g.use(SURF.wall).box(px, y, pz, dx, dz, 1.6, 2.6, 27, st); g.prism(px, y + 27, pz, 1.2, 0, 7, 4, st); g.bar([px, y + 27, pz], [qx, y + 38, qz], 0.6, st, 4); } }
  { const [ax, az] = at(12, 0); g.facade(ax, y, az, nx, nz, 78, 24, 43, st, SURF.wall, WIN.arch, 7, 21.5); g.use(SURF.metal).roof(ax, y + 43, az, nx, nz, 79, 24, 17, rf, st); g.prism(ax, y + 60, az, 3, 0, 46, 8, rf); }
  for (const k of [1, -1]) {
    const [ax, az] = at(-60, 15.5 * k); g.facade(ax, y, az, dx, dz, 21, 21, h * 0.36, st, SURF.wall, WIN.arch, 7, h * 0.18); g.facade(ax, y + h * 0.36, az, dx, dz, 17, 17, h * 0.24, st, SURF.wall, WIN.arch, 8.5, h * 0.24);
    g.use(SURF.wall).prism(ax, y + h * 0.6, az, 8.4, 7.6, h * 0.08, 8, st, null, rot); g.prism(ax, y + h * 0.68, az, 7.4, 0.25, h * 0.32, 8, st, null, rot);
    for (const [p, q, yy, hh] of [[9.5, 9.5, 0.36, 0.16], [7.6, 7.6, 0.6, 0.15]]) for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const [px, pz] = at(-60 + a * p, 15.5 * k + c * q); g.prism(px, y + h * (yy - 0.02), pz, 1.7, 0, h * hh, 4, st, null, rot + 0.785); }
  }
  g.use(0);
}

function farm(b: CB, x: number, z: number, dx: number, dz: number, r: () => number) {
  const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  if (b.ctx.idx.nearest(x, z, 30, null, NEAR) || !b.free(x, z, 35)) return;
  house(b, x, z, dx, dz, style(b) === 'alpine' ? 'alpine' : 'village', r, 12, 9, 6);
  const bx = x - dz * 22, bz = z + dx * 22, gy = b.H(bx, bz);
  b.take(bx, bz, 14); b.take(x + dx * 16 - dz * 20, z + dz * 16 + dx * 20, 4);
  b.st.use(SURF.wood).box(bx, gy - 1, bz, dx, dz, 24, 12, 7, rgb(0x8a4a36)); b.st.use(SURF.tiles).roof(bx, gy + 6, bz, dx, dz, 25, 13, 4, rgb(0x6a4a3e), rgb(0x8a4a36)); b.st.use(SURF.metal);
  const sx = x + dx * 16 - dz * 20, sz = z + dz * 16 + dx * 20; b.st.prism(sx, b.H(sx, sz) - 1, sz, 2.6, 2.6, 12, 8, rgb(0xc8ccd0), null); b.st.prism(sx, b.H(sx, sz) + 11, sz, 2.6, 0, 2.2, 8, rgb(0x6a7078)); b.st.use(0);
}
const NEAR = { seg: -1, d: 0, y: 0, t: 0 };

// ------------------------------------------------------------------ Bäume
function tree(b: CB, x: number, z: number, r: () => number, conifer?: boolean) {
  const ctx = b.ctx, theme = ctx.net.def.theme;
  if (!b.inside(x, z) || ctx.idx.nearest(x, z, 13, null, NEAR) || !b.free(x, z, 1.5)) return;
  const con = conifer ?? (theme.buildings === 'alpine' || theme.terrain === 'mountain' || r() < 0.2);
  plant(b, x, z, 0.6 + r() * 0.5, con ? 2 : r() < 0.7 ? 0 : 1, r());
}

// ------------------------------------------------------------------ prozedural
const townR = (pax: number) => Math.min(520, 190 + pax * 0.12);
const FACADES = [0xe9ddc4, 0xd8c3a0, 0xf1ebdf, 0xc9b79f, 0xd9b7a0, 0xbfc7c4, 0xe6cf9f, 0xcfd3d0, 0xb98d78];
/** Stadtviertel: Straßenraster parallel zum Gleis, Blockrandbebauung mit Läden, Gehwege, Laternen, Bäume, Autos */
function* town(b: CB, sp: StPoint): Generator<void, void, void> {
  const ctx = b.ctx, g = b.st, R = townR(sp.pax), BU = 88, BV = 68, lo = b.q.level === 'low', fx = sp.dx, fz = sp.dz, nx = -fz, nz = fx, big = sp.pax >= 1200;
  const W = (u: number, v: number): [number, number] => [sp.x + fx * u + nx * v, sp.z + fz * u + nz * v];
  const near = (x: number, z: number, d: number) => ctx.idx.nearest(x, z, d, null, NEAR), sea = ctx.terrain.seaLevel;
  const nu = Math.ceil(R / BU), nv = Math.ceil(R / BV); let n = 0;
  for (let iv = -nv; iv <= nv; iv++) for (let iu = -nu; iu <= nu; iu++) {
    const cu = (iu + 0.5) * BU, cv = (iv + 0.5) * BV, [cx, cz] = W(cu, cv), far = Math.hypot(cu, cv) / R;
    if (far > 1.05 || Math.abs(cx - b.ox - CH / 2) > CH / 2 + 70 || Math.abs(cz - b.oz - CH / 2) > CH / 2 + 70) continue;
    const r = rng(hash2(iu + 77, iv + 131, (sp.x | 0) ^ (sp.z | 0)) * 4294967296);
    // Straßen: Fahrbahn und Gehwege, dem Gelände angelegt
    const strip = (u0: number, v0: number, along: boolean, len: number) => {
      const seg = 11, m = Math.round(len / seg);
      for (let i = 0; i < m; i++) {
        const a = -len / 2 + (i * len) / m, e = a + len / m, c = W(u0 + (along ? (a + e) / 2 : 0), v0 + (along ? 0 : (a + e) / 2));
        if (!b.inside(c[0], c[1]) || near(c[0], c[1], 12) || !b.free(c[0], c[1], 3)) continue;
        for (const [w0, w1, sf, h, col] of [[-3.7, 3.7, SURF.asphalt, 0.1, 0x6b6d70], [3.7, 7, SURF.slabs, 0.22, 0xb4b0a8], [-7, -3.7, SURF.slabs, 0.22, 0xb4b0a8]] as [number, number, number, number, number][]) {
          const q = (l: number, w: number): V3 => { const p = along ? W(u0 + l, v0 + w) : W(u0 + w, v0 + l); return [p[0], b.H(p[0], p[1]) + h, p[1]]; };
          g.use(sf).quad(q(a, w0), q(e, w0), q(e, w1), q(a, w1), rgb(col), 0, 1, 0);
        }
        const k = i % 2 ? 1 : -1, s = along ? W(u0 + (a + e) / 2, v0 + 4.6 * k) : W(u0 + 4.6 * k, v0 + (a + e) / 2), y = b.H(s[0], s[1]);
        if (i % 3 === 1) { g.use(0).bar([s[0], y, s[1]], [s[0], y + 5.2, s[1]], 0.07, C.mast, 4); b.glow.box(s[0], y + 5.2, s[1], fx, fz, 0.7, 0.34, 0.16, C.lampGlow); }
        else if (r() < (lo ? 0.25 : 0.5)) b.trees.push(s[0], y - 0.1, s[1], 0.5 + r() * 0.2, 0, r());
        if (!lo && r() < 0.6) { const p = along ? W(u0 + (a + e) / 2 + 2, v0 - 2.7 * k) : W(u0 - 2.7 * k, v0 + (a + e) / 2 + 2); car(b, p[0], b.H(p[0], p[1]) + 0.1, p[1], along ? fx * k : nx * k, along ? fz * k : nz * k, r); }
      }
    };
    strip(cu, cv - BV / 2, true, BU - 14); strip(cu - BU / 2, cv, false, BV - 14);
    { const p = W(cu - BU / 2, cv - BV / 2); if (b.inside(p[0], p[1]) && !near(p[0], p[1], 15) && b.free(p[0], p[1], 5)) { const q = (l: number, w: number): V3 => { const c = W(cu - BU / 2 + l, cv - BV / 2 + w); return [c[0], b.H(c[0], c[1]) + 0.1, c[1]]; }; g.use(SURF.asphalt).quad(q(-7, -7), q(7, -7), q(7, 7), q(-7, 7), rgb(0x6b6d70), 0, 1, 0); } }
    // Häuser am Blockrand
    const L = BU - 15, D = BV - 15, dep = 11.5, stories = big ? 4 : 2, put: number[] = [];
    const row = (u0: number, v0: number, along: boolean, len: number, out: number) => {
      let a = -len / 2;
      while (a < len / 2 - 6) {
        let w = 11 + r() * 6; if (len / 2 - a - w < 8) w = len / 2 - a;
        const m = a + w / 2, [x, z] = along ? W(u0 + m, v0) : W(u0, v0 + m); a += w;
        const h = 3.3 * (stories + Math.floor(r() * (big ? 2.4 : 1.8))) + 0.7, gap = r();
        if (!b.inside(x, z) || gap < far * (big ? 0.16 : 0.5) || near(x, z, 20) || !b.free(x, z, 9)) continue;
        if (sea !== null && b.H(x, z) < sea + 1.5) continue;
        terrace(b, x, z, along ? fx : nx, along ? fz : nz, along ? nx * out : fx * out, along ? nz * out : fz * out, w, dep, h, r, big); put.push(x, z);
      }
    };
    row(cu, cv - D / 2 + dep / 2, true, L, -1); row(cu, cv + D / 2 - dep / 2, true, L, 1); row(cu - L / 2 + dep / 2, cv, false, D - dep * 2, -1); row(cu + L / 2 - dep / 2, cv, false, D - dep * 2, 1);
    for (let i = 0; i < put.length; i += 2) b.take(put[i], put[i + 1], 7);
    if (++n % 2 === 0) yield;
  }
  g.use(0);
}
/** Reihenhaus der Stadt: Laden oder Hochparterre, Obergeschosse, Gesims, Mansarddach; (ox,oz) = Straßenseite */
function terrace(b: CB, x: number, z: number, dx: number, dz: number, ox: number, oz: number, L: number, W: number, H: number, r: () => number, big: boolean) {
  const g = b.st, brick = r() < 0.22, modern = r() < 0.2, wall = brick ? rgb(pick([0x94604f, 0xa27560, 0x856052], r)) : mix(rgb(pick(FACADES, r)), C.white, r() * 0.2), sf = brick ? SURF.brick : SURF.plaster, roof = rgb(pick([0x744438, 0x4e5257, 0x5f4038, 0x3f454b], r));
  const gy = Math.min(b.H(x, z), b.H(x + ox * W / 2, z + oz * W / 2)) - 1, base = b.H(x + ox * W / 2, z + oz * W / 2) + 0.15, fh = 3.3, win = modern ? WIN.modern : WIN.old, shop = r() < (big ? 0.7 : 0.35), low = b.q.level === 'low';
  const at = (u: number, v: number, h: number): V3 => [x + dx * u + ox * v, base + h, z + dz * u + oz * v];
  g.use(SURF.concrete).box(x, gy, z, dx, dz, L, W, base - gy, mix(wall, C.dark, 0.4));
  g.facade(x, base, z, dx, dz, L, W, fh + 0.7, mix(wall, C.dark, shop ? 0.35 : 0.08), sf, shop ? WIN.shop : win, shop ? 4 : 2.7, fh + 0.7);
  g.facade(x, base + fh + 0.7, z, dx, dz, L, W, H - fh - 0.7, wall, sf, win, 2.7, fh, roof, SURF.concrete);
  g.use(SURF.concrete); for (const h of low ? [H] : [fh + 0.6, H]) { const c = at(0, W / 2 + 0.12, h - 0.16); g.box(c[0], c[1], c[2], dx, dz, L, 0.42, 0.32, mix(wall, C.white, 0.45)); }
  if (shop && !low) { const c = at(0, W / 2 + 0.75, fh - 0.15), k = pick([0x9c2f2f, 0x2f5d4c, 0x274a78, 0xb98a2f, 0x3b3f44], r); if (r() < 0.6) { const A = at(-L * 0.42, W / 2 + 0.05, fh + 0.35), B = at(L * 0.42, W / 2 + 0.05, fh + 0.35), D = at(L * 0.42, W / 2 + 1.5, fh - 0.35), E = at(-L * 0.42, W / 2 + 1.5, fh - 0.35); g.use(0); g.quad(E, D, B, A, rgb(k), ox, 1.6, oz); g.quad(E, D, B, A, rgb(k), -ox, -1.6, -oz); } else g.use(0).box(c[0] - ox * 0.6, c[1], c[2] - oz * 0.6, dx, dz, L * 0.8, 0.2, 0.6, rgb(k)); }
  if (modern) { g.use(SURF.metal); const c = at(L * 0.1, 0, H); g.box(c[0], c[1], c[2], dx, dz, 3.4, 3, 2.2, C.mast); g.use(0); return; }
  // Mansarde: steil bis 2,6 m, dann flach
  const o = 0.35, w0 = W / 2 + o, w1 = W / 2 - 1.5, h1 = 2.6, h2 = 4.4; g.use(SURF.tiles);
  for (const k of [1, -1]) {
    g.quad(at(-L / 2, w0 * k, H), at(L / 2, w0 * k, H), at(L / 2, w1 * k, H + h1), at(-L / 2, w1 * k, H + h1), roof, ox * k * 2, 1, oz * k * 2);
    g.quad(at(-L / 2, w1 * k, H + h1), at(L / 2, w1 * k, H + h1), at(L / 2, 0, H + h2), at(-L / 2, 0, H + h2), roof, ox * k * 0.4, 1, oz * k * 0.4);
    g.use(sf); g.quad(at(L / 2 * k, -w0, H), at(L / 2 * k, w0, H), at(L / 2 * k, w1, H + h1), at(L / 2 * k, -w1, H + h1), wall, dx * k, 0, dz * k); g.tri3(at(L / 2 * k, -w1, H + h1), at(L / 2 * k, w1, H + h1), at(L / 2 * k, 0, H + h2), wall, dx * k, 0, dz * k); g.use(SURF.tiles);
  }
  if (!low) for (let u = -L / 2 + 2.2; u < L / 2 - 1.5; u += 3.6) { const c = at(u, W / 2 - 0.75, H + 0.45); g.facade(c[0], c[1], c[2], dx, dz, 1.5, 1.9, 1.75, mix(wall, C.white, 0.3), SURF.plaster, WIN.modern, 1.5, 1.75, roof, SURF.tiles); }
  const c = at(L * 0.35, -W * 0.15, H + 2.8); g.use(SURF.brick).box(c[0], c[1], c[2], dx, dz, 1.5, 0.7, 2.6, rgb(0x8a5a48), rgb(0x3a3a3a)); g.use(0);
}
function* procedural(b: CB): Generator<void, void, void> {
  const ctx = b.ctx, q = b.q, theme = ctx.net.def.theme, st = style(b), r = b.rnd;
  const ox = b.ox, oz = b.oz, cxm = ox + CH / 2, czm = oz + CH / 2;
  const city = theme.terrain === 'city';
  // Stadtblöcke
  if (city) {
    const lot = 60, pr = q.level === 'low' ? 0.2 : q.level === 'mid' ? 0.4 : 0.65;
    for (let gz = Math.ceil(oz / lot); gz * lot < oz + CH; gz++) for (let gx = Math.ceil(ox / lot); gx * lot < ox + CH; gx++) {
      if (hash2(gx, gz, ctx.seed + 1) > pr) continue;
      const x = gx * lot + 30 + 7, z = gz * lot + 30 + 7;
      if (ctx.idx.nearest(x, z, 26, null, NEAR)) continue;
      const rr = rng(hash2(gx, gz, ctx.seed + 2) * 4294967296);
      const dist = Math.hypot(x, z), tall = Math.max(0.3, 1 - dist / 6000);
      house(b, x, z, 1, 0, st === 'neon' ? 'neon' : 'city', rr, 24 + rr() * 16, 24 + rr() * 16, (14 + rr() * 50) * tall + 8);
    }
  }
  if (city) yield;
  // Stadtviertel um größere Bahnhöfe: geschlossene Häuserblöcke an Straßen
  const urban = (pax: number) => !city && st !== 'neon' && pax >= (st === 'alpine' ? 1000 : 600); // im Gebirge nur Großstädte
  for (const sp of ctx.stPts) if (urban(sp.pax) && Math.hypot(sp.x - cxm, sp.z - czm) < townR(sp.pax) + 380) { yield* town(b, sp); yield; }
  // Häuser um Bahnhöfe
  for (const sp of ctx.stPts) {
    const d = Math.hypot(sp.x - cxm, sp.z - czm); if (d > 800 || urban(sp.pax)) continue;
    const n = Math.round(q.houses * Math.min(2.5, 0.6 + sp.pax / 800));
    const rr = rng(hash2(sp.x | 0, sp.z | 0, b.chunk.key & 0xffff) * 4294967296);
    for (let i = 0; i < n * 3; i++) {
      const a = rr() * Math.PI * 2, rad = 40 + Math.pow(rr(), 0.9) * 360; // dichter um den Bahnhof: Ortskern
      const x = sp.x + Math.cos(a) * rad, z = sp.z + Math.sin(a) * rad;
      if (!b.inside(x, z)) continue;
      if (ctx.idx.nearest(x, z, 26, null, NEAR)) continue;
      if (ctx.terrain.seaLevel !== null && b.H(x, z) < ctx.terrain.seaLevel + 1.5) continue;
      const ang = Math.floor(rr() * 4) * Math.PI / 2 + a;
      house(b, x, z, Math.cos(ang), Math.sin(ang), city ? (st === 'neon' ? 'neon' : 'city') : st === 'city' ? 'town' : st, rr);
    }
  }
  yield;
  // Bauernhöfe
  if ((theme.terrain === 'plain' || theme.terrain === 'hills' || theme.terrain === 'river') && r() < (q.level === 'low' ? 0.12 : 0.28)) {
    farm(b, ox + 80 + r() * 340, oz + 80 + r() * 340, r() - 0.5, r() - 0.5, r);
  }
  // Einzelbäume in Orten
  const nt = Math.round(q.trees * (city ? 0.5 : 1));
  for (let i = 0; i < nt; i++) { const x = ox + r() * CH, z = oz + r() * CH; if (!city && forestAt(ctx, x, z) > 0) continue; if (ctx.stPts.some((p) => Math.hypot(p.x - x, p.z - z) < 420) || city) tree(b, x, z, r); }
}
