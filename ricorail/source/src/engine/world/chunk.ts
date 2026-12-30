// Aufbau eines 500-m-Chunks: Gelände, Gleise, Oberleitung, Tunnel, Brücken, Bahnsteige, Signale, Bahnübergänge.
import * as THREE from 'three';
import type { PointInfo } from '../../railway/network';
import { CH, ckey, type WorldCtx } from './ctx';
import { F_BR, F_TUN } from './field';
import { GeoBuf, mix, rgb, rgbStr, scale, type RGB, type V3 } from './geo';
import { hasDom, signTexture } from './materials';
import { fbm, hash2, rng } from './noise';
import { decorate } from './deco';
import { SURF, WIN } from './surfaces';
import { AD, decal } from './decals';
import { vegetation, type VegSet } from './veg';
import { catenary, lineside, buildSignals, type DigitSet } from './lineside';
import { platform } from './platform';

/** Qualitätsparameter für den Aufbau */
export interface QP {
  level: 'low' | 'mid' | 'high';
  /** Gitterzellen je Chunk (nah) und für entfernte Chunks; Grenze der Nah-Auflösung (m) */
  n: number; cell: number; nFar: number; lodDist: number;
  trees: number; houses: number; people: number;
  shadows: boolean; maxTex: number; wires: boolean;
}

/** Standplatz eines Reisenden: x, y, z, Blickrichtung, Zufallswert, Gleisindex, s */
export interface PersonSpot { x: number; y: number; z: number; a: number; r: number; ti: number; s: number; side: number }
export interface LampSet { mesh: THREE.InstancedMesh; ids: string[]; kind: Uint8Array; first: Int32Array; cache: Uint8Array }
export interface XingObj { ids: string[]; arms: THREE.Object3D[]; lights: THREE.Mesh[] }

export class Chunk {
  readonly group = new THREE.Group();
  lamps: LampSet | null = null;
  xings: XingObj[] = [];
  digits: DigitSet | null = null;
  veg: VegSet | null = null;
  people: PersonSpot[] = [];
  readonly own: { dispose(): void }[] = [];
  tris = 0;
  constructor(readonly key: number, readonly cx: number, readonly cz: number, readonly n: number, readonly cell: number, readonly h: Float64Array) {}
  dispose() {
    this.group.removeFromParent();
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if ((m as unknown as THREE.InstancedMesh).isInstancedMesh) (m as unknown as THREE.InstancedMesh).dispose();
      if (m.isMesh && m.userData.ownGeo) m.geometry.dispose();
    });
    for (const d of this.own) d.dispose();
    this.own.length = 0; this.xings.length = 0; this.lamps = null; this.digits = null; this.people.length = 0;
    this.veg?.dispose(); this.veg = null;
  }
}

/** Höhe im Dreiecksgitter (gleiche Aufteilung wie das Geländemesh) */
export function gridSample(h: ArrayLike<number>, n: number, fx: number, fz: number): number {
  fx = Math.min(n - 1e-6, Math.max(0, fx)); fz = Math.min(n - 1e-6, Math.max(0, fz));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, w = fz - j, k = j * (n + 1) + i;
  const h00 = h[k], h10 = h[k + 1], h01 = h[k + n + 1], h11 = h[k + n + 2];
  if (u + w <= 1) return h00 + (h10 - h00) * u + (h01 - h00) * w;
  return h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - w);
}

// Farbpalette (linear). Texturen sind auf Mittelgrau normiert, die Farbe bestimmt also den Grundton.
export const C = {
  ballast: rgb(0x8f877c), yard: rgb(0x746c62), tunBed: rgb(0x5a5650),
  railTop: rgb(0xd8d6d2), railSide: rgb(0x6b4a36), mast: rgb(0x9aa1a5), wire: rgb(0x3a2f28), insul: rgb(0x5a2a1c),
  plat: rgb(0xa19d95), platEdge: rgb(0xb9b5ab), platLine: rgb(0xf0f0ec), platDark: rgb(0x6c6963),
  tunnel: rgb(0x6a655e), portal: rgb(0x9a9184), deck: rgb(0x9a968e), pillar: rgb(0xa6a196), girder: rgb(0x3f6a5c),
  sigHead: rgb(0x0c0d0e), sigMast: rgb(0xa4a9ad), road: rgb(0x55575a), post: rgb(0xe8e8e8),
  lampGlow: rgb(0xffe2a8), roof: rgb(0x6d7276), white: rgb(0xf0f0f0), dark: rgb(0x1c1d1f), red: rgb(0xc41f1b), yellow: rgb(0xf0b800),
  grassSp: rgb(0x6f864c), grassSu: rgb(0x6d8048), grassAu: rgb(0x807c4c), grassWi: rgb(0x7a7a4c),
  rock: rgb(0x7d7a74), dirt: rgb(0x85755c), sand: rgb(0xd8c58e), seabed: rgb(0x5d6650),
  city: rgb(0x86888a), asphalt: rgb(0x55575a), neonGround: rgb(0x3a3d48), steel: rgb(0xb4babd), glassDk: rgb(0x1c2a33),
};
const LAMP_OFF = rgb(0x111111);

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(1, 1, 1), tmpV = new THREE.Vector3();

/** Sammelt alle Geometrien eines Chunks */
export class CB {
  readonly ox: number; readonly oz: number;
  readonly st = new GeoBuf(true); readonly glow = new GeoBuf(true); readonly ter = new GeoBuf(); readonly water = new GeoBuf(); readonly dec = new GeoBuf(true);
  /** Gewichte je Geländepunkt: Feld, Fels, Sand/Boden, Wald */
  readonly splat: number[] = [];
  /** Bäume und Büsche: x, y, z, Größe, Art, Zufall */
  readonly trees: number[] = [];
  /** Ziffern (Zs 3) */
  readonly digPos: number[] = []; readonly digIds: string[] = [];
  readonly signs = new Map<string, { g: GeoBuf; name: string }>();
  readonly lampPos: number[] = []; readonly lampIds: string[] = []; readonly lampKind: number[] = []; readonly lampFirst: number[] = [];
  readonly rnd: () => number;
  readonly winter: boolean;
  readonly P: PointInfo = { x: 0, y: 0, z: 0, dx: 1, dy: 0, dz: 0 };
  readonly chunk: Chunk;
  readonly n: number; readonly cell: number;
  constructor(readonly ctx: WorldCtx, readonly q: QP, readonly cx: number, readonly cz: number, n: number) {
    this.n = n; this.cell = CH / n;
    this.ox = cx * CH; this.oz = cz * CH;
    for (const g of [this.st, this.glow, this.ter, this.water, this.dec]) { g.ox = this.ox; g.oz = this.oz; }
    this.rnd = rng((hash2(cx, cz, ctx.seed) * 4294967296) >>> 0);
    this.winter = (ctx.net.def.theme.season ?? 'summer') === 'winter';
    this.chunk = new Chunk(ckey(cx, cz), cx, cz, n, CH / n, new Float64Array((n + 1) * (n + 1)));
  }
  /** belegte Kreise (x, z, r) gegen Überschneidung von Gebäuden und Bäumen */
  readonly occ: number[] = [];
  free(x: number, z: number, r: number): boolean {
    const o = this.occ;
    for (let k = 0; k < o.length; k += 3) { const dx = o[k] - x, dz = o[k + 1] - z, rr = o[k + 2] + r; if (dx * dx + dz * dz < rr * rr) return false; }
    return true;
  }
  take(x: number, z: number, r: number) { this.occ.push(x, z, r); }
  inside(x: number, z: number) { return x >= this.ox && x < this.ox + CH && z >= this.oz && z < this.oz + CH; }
  /** Geländehöhe (Gitter des Chunks, außerhalb analytisch) */
  H(x: number, z: number): number {
    if (this.inside(x, z)) return gridSample(this.chunk.h, this.n, (x - this.ox) / this.cell, (z - this.oz) / this.cell);
    return this.ctx.terrain.height(x, z, null);
  }
  sign(id: string, name: string): GeoBuf {
    let s = this.signs.get(id);
    if (!s) { const g = new GeoBuf(true); g.ox = this.ox; g.oz = this.oz; s = { g, name }; this.signs.set(id, s); }
    return s.g;
  }
}

/** Chunkaufbau in Schritten (yield zwischen den Teilen → Zeitbudget je Frame einhaltbar) */
export function* chunkSteps(ctx: WorldCtx, q: QP, cx: number, cz: number, n: number): Generator<void, Chunk, void> {
  const b = new CB(ctx, q, cx, cz, n);
  yield* buildTerrain(b); yield;
  const runs = ctx.runs.get(b.chunk.key);
  if (runs) for (let k = 0; k < runs.length; k++) { buildRun(b, runs[k].t, runs[k].i0, runs[k].i1); if (k % 3 === 2) yield; }
  buildSignals(b); lineside(b);
  buildCrossings(b);
  buildPortals(b); yield;
  yield* decorate(b); yield;
  yield* vegetation(b); yield;
  return yield* finish(b);
}

export function buildChunk(ctx: WorldCtx, q: QP, cx: number, cz: number, n: number): Chunk {
  const it = chunkSteps(ctx, q, cx, cz, n);
  for (;;) { const r = it.next(); if (r.done) return r.value; }
}

// ------------------------------------------------------------------ Gelände
function* buildTerrain(b: CB): Generator<void, void, void> {
  const { ctx } = b, T = ctx.terrain, n = b.n, cell = b.cell, ox = b.ox, oz = b.oz, W = n + 3;
  const theme = ctx.net.def.theme, season = theme.season ?? 'summer';
  const reach = T.reach + cell;
  // Kandidatensegmente je 4×4-Teilblock
  const all = ctx.idx.collect(ox - reach, oz - reach, ox + CH + reach, oz + CH + reach, []);
  const SB = 4, sbs = CH / SB, lists: Int32Array[] = [];
  for (let bz = 0; bz < SB; bz++) for (let bx = 0; bx < SB; bx++) {
    const x0 = ox + bx * sbs - reach, x1 = ox + (bx + 1) * sbs + reach, z0 = oz + bz * sbs - reach, z1 = oz + (bz + 1) * sbs + reach;
    const l: number[] = [];
    for (const s of all) {
      const I = ctx.idx;
      if (Math.max(I.x0[s], I.x1[s]) < x0 || Math.min(I.x0[s], I.x1[s]) > x1 || Math.max(I.z0[s], I.z1[s]) < z0 || Math.min(I.z0[s], I.z1[s]) > z1) continue;
      l.push(s);
    }
    lists.push(Int32Array.from(l));
  }
  const hb = new Float64Array(W * W), dN = new Float32Array(W * W), fN = new Uint8Array(W * W);
  const band = Math.ceil(W / 4);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    if (i === 0 && j > 0 && j % band === 0) yield; // Höhen in Bändern über mehrere Schritte
    const x = ox + (i - 1) * cell, z = oz + (j - 1) * cell;
    const bx = Math.min(SB - 1, Math.max(0, Math.floor((x - ox) / sbs))), bz = Math.min(SB - 1, Math.max(0, Math.floor((z - oz) / sbs)));
    hb[j * W + i] = T.height(x, z, lists[bz * SB + bx]);
    dN[j * W + i] = T.lastD; fN[j * W + i] = T.lastF;
  }
  const h = b.chunk.h;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) h[j * (n + 1) + i] = hb[(j + 1) * W + i + 1];

  // Farben und Gewichte
  const grass = theme.ground ? rgbStr(theme.ground, C.grassSu) : season === 'spring' ? C.grassSp : season === 'autumn' ? C.grassAu : season === 'winter' ? C.grassWi : C.grassSu;
  const city = theme.terrain === 'city', neon = theme.buildings === 'neon';
  const fields = theme.terrain === 'plain' || theme.terrain === 'hills' || theme.terrain === 'river';
  const sea = T.seaLevel, tl = theme.terrain === 'mountain' ? 1500 : 1e9;
  const g = b.ter, base = g.verts, cols: RGB[] = [], sp = b.splat;
  let minH = Infinity;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const k = (j + 1) * W + i + 1, y = hb[k];
    minH = Math.min(minH, y);
    const gx = (hb[k + 1] - hb[k - 1]) / (2 * cell), gz = (hb[k + W] - hb[k - W]) / (2 * cell);
    const l = Math.hypot(gx, 1, gz), nx = -gx / l, ny = 1 / l, nz = -gz / l;
    const x = ox + i * cell, z = oz + j * cell, slope = 1 - ny, d = dN[k];
    let c: RGB = grass, wF = 0, wR = 0, wS = 0, wW = 0;
    c = scale(c, 1 + fbm(x / 170, z / 170, ctx.seed + 3, 2) * 0.12);
    if (city) {
      c = neon ? C.neonGround : C.city; wS = 1;
    } else {
      const forest = forestAt(ctx, x, z);
      if (d > T.flat - 2) wW = Math.min(1, Math.max(0, forest * 3));
      if (fields && d > T.flat + 14 && slope < 0.05 && stationDist(ctx, x, z) > 520) wF = Math.min(1, Math.max(0, (d - T.flat - 14) / 12)) * (1 - Math.min(1, wW * 2));
      wR = Math.min(1, Math.max(0, (slope - 0.2) / 0.16)); if (y > tl) wR = Math.max(wR, Math.min(0.75, (y - tl) / 500));
      // Randweg und Schotterreste am Gleis
      if (d < 7 && !(fN[k] & F_TUN)) { wS = 0.75; c = mix(c, C.dirt, 0.8); }
      if (sea !== null && y < sea + 1.4) { c = y < sea - 0.5 ? C.seabed : C.sand; wS = 1; wW = 0; wF = 0; wR *= 0.4; }
    }
    g.v(x, y, z, nx, ny, nz, c); cols.push(c); sp.push(wF * 255, wR * 255, wS * 255, wW * 255);
  }
  // Schürzen an den Rändern (keine Risse zwischen Chunks unterschiedlicher Auflösung)
  const hv0 = (i: number, j: number) => h[j * (n + 1) + i];
  for (let k = 0; k < n; k++) {
    for (const [i0, j0, i1, j1, ox2, oz2] of [[k, 0, k + 1, 0, 0, -1], [k, n, k + 1, n, 0, 1], [0, k, 0, k + 1, -1, 0], [n, k, n, k + 1, 1, 0]]) {
      const x0 = ox + i0 * cell, z0 = oz + j0 * cell, x1 = ox + i1 * cell, z1 = oz + j1 * cell, y0 = hv0(i0, j0), y1 = hv0(i1, j1);
      g.quad([x0, y0, z0], [x1, y1, z1], [x1, y1 - 6, z1], [x0, y0 - 6, z0], cols[j0 * (n + 1) + i0], ox2, 0, oz2);
      for (let m = 0; m < 16; m++) sp.push(0);
    }
  }
  // Dreiecke; an Tunnelportalen werden störende Dreiecke ausgelassen
  const near = ctx.portals.filter((p) => p.x > ox - 80 && p.x < ox + CH + 80 && p.z > oz - 80 && p.z < oz + CH + 80);
  const V = (i: number, j: number) => base + j * (n + 1) + i;
  const hv = (i: number, j: number) => h[j * (n + 1) + i];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = V(i, j), bb = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1);
    if (near.length) {
      const t1 = [hv(i, j), hv(i, j + 1), hv(i + 1, j)], t2 = [hv(i + 1, j), hv(i, j + 1), hv(i + 1, j + 1)];
      const x1 = ox + (i + 1 / 3) * cell, z1 = oz + (j + 1 / 3) * cell, x2 = ox + (i + 2 / 3) * cell, z2 = oz + (j + 2 / 3) * cell;
      if (!portalCut(near, x1, z1, t1, cell)) g.tri(a, c, bb);
      if (!portalCut(near, x2, z2, t2, cell)) g.tri(bb, c, d);
    } else { g.tri(a, c, bb); g.tri(bb, c, d); }
  }
  // Wasserfläche
  if (sea !== null && minH < sea + 0.3) {
    const y = sea;
    b.water.quad([ox, y, oz], [ox + CH, y, oz], [ox + CH, y, oz + CH], [ox, y, oz + CH], C.white, 0, 1, 0);
  }
  for (const bu of T.bumps) {
    if (!bu.lake || !b.inside(bu.x, bu.z)) continue;
    const r = bu.r * 0.93, N = 28, w = b.water, c0 = w.v(bu.x, bu.level, bu.z, 0, 1, 0, C.white);
    for (let k = 0; k < N; k++) w.v(bu.x + Math.cos((k / N) * Math.PI * 2) * r, bu.level, bu.z + Math.sin((k / N) * Math.PI * 2) * r, 0, 1, 0, C.white);
    for (let k = 0; k < N; k++) w.tri(c0, c0 + 1 + ((k + 1) % N), c0 + 1 + k);
  }
}

function portalCut(ps: WorldCtx['portals'], x: number, z: number, hs: number[], cell: number): boolean {
  for (const p of ps) {
    const ax = x - p.x, az = z - p.z, along = ax * p.dx + az * p.dz, lat = ax * p.nx + az * p.nz;
    if (lat < -p.L - 3 || lat > p.R + 3 || along < -cell * 1.6 || along > cell * 1.6) continue;
    const mn = Math.min(hs[0], hs[1], hs[2]), mx = Math.max(hs[0], hs[1], hs[2]);
    if (along < 0 ? mn < p.y + 8.5 : mx > p.y + 0.3) return true;
  }
  return false;
}

/** Waldanteil 0..1 (gleiche Funktion für Bodenfarbe und Bäume) */
export function forestAt(ctx: WorldCtx, x: number, z: number): number {
  const th = ctx.net.def.theme.terrain; if (th === 'city') return 0;
  const th0 = th === 'mountain' ? 0.02 : th === 'hills' ? 0.12 : th === 'coast' ? 0.3 : 0.2;
  return Math.max(0, Math.min(1, (fbm(x / 420, z / 420, ctx.seed + 41, 3) - th0) * 4));
}
export function stationDist(ctx: WorldCtx, x: number, z: number): number {
  let d = 1e9; for (const p of ctx.stPts) d = Math.min(d, Math.hypot(p.x - x, p.z - z) - Math.min(350, p.pax * 0.12)); return d;
}

// ------------------------------------------------------------------ Gleis
function buildRun(b: CB, ti: number, i0: number, i1: number) {
  const { ctx, q } = b, t = ctx.idx.tracks[ti], NX = ctx.nx[ti], NZ = ctx.nz[ti], g = b.st;
  const px = t.px, py = t.py, pz = t.pz, cs = t.cs, lo = q.level === 'low';
  const FB = ctx.idx.base[ti], FL = ctx.idx.flag, yard = !!t.def.yard;
  const fAt = (s: number) => FL[FB + t.seg(s)];
  const O = (i: number, l: number, dh: number): V3 => [px[i] + NX[i] * l, py[i] + dh, pz[i] + NZ[i] * l];
  const v0 = cs[i0] - (cs[i0] % 1.8);
  const gl = ctx.gapL[ti], gr = ctx.gapR[ti];
  for (let i = i0; i <= i1; i++) {
    const tun = (FL[FB + i] & F_TUN) !== 0, bridge = (FL[FB + i] & F_BR) !== 0;
    const bedCol = tun ? C.tunBed : yard ? C.yard : C.ballast;
    const va = (cs[i] - v0) / 1.8, vb = (cs[i + 1] - v0) / 1.8;
    const nx = (NX[i] + NX[i + 1]) / 2, nz = (NZ[i] + NZ[i + 1]) / 2;
    // Gleisrost (Schwellen im Schotter) und Bettungsflanken
    g.use(SURF.bed);
    g.quad(O(i, -1.5, -0.17), O(i, 1.5, -0.17), O(i + 1, 1.5, -0.17), O(i + 1, -1.5, -0.17), bedCol, 0, 1, 0, [0, va, 1, va, 1, vb, 0, vb]);
    g.use(SURF.ballast);
    // zwischen Nachbargleisen durchgehende Bettung
    const eL = gl < 7 ? gl / 2 + 0.6 : 2.0, eR = gr < 7 ? gr / 2 + 0.6 : 2.0;
    g.quad(O(i, -eL, -0.2), O(i, -1.5, -0.17), O(i + 1, -1.5, -0.17), O(i + 1, -eL, -0.2), bedCol, 0, 1, 0);
    g.quad(O(i, 1.5, -0.17), O(i, eR, -0.2), O(i + 1, eR, -0.2), O(i + 1, 1.5, -0.17), bedCol, 0, 1, 0);
    if (gl >= 7) g.quad(O(i, -3.1, -0.9), O(i, -2.0, -0.2), O(i + 1, -2.0, -0.2), O(i + 1, -3.1, -0.9), bedCol, -nx, 1.3, -nz);
    if (gr >= 7) g.quad(O(i, 2.0, -0.2), O(i, 3.1, -0.9), O(i + 1, 3.1, -0.9), O(i + 1, 2.0, -0.2), bedCol, nx, 1.3, nz);
    // Schienen: blanke Lauffläche, rostiger Steg und Fuß
    for (const r of [-0.7535, 0.7535]) {
      g.use(SURF.flat, WIN.polish); g.quad(O(i, r - 0.036, 0), O(i, r + 0.036, 0), O(i + 1, r + 0.036, 0), O(i + 1, r - 0.036, 0), C.railTop, 0, 1, 0);
      g.use(SURF.dirt);
      for (const sg of [-1, 1]) {
        g.quad(O(i, r + 0.036 * sg, 0), O(i, r + 0.036 * sg, lo ? -0.17 : -0.04), O(i + 1, r + 0.036 * sg, lo ? -0.17 : -0.04), O(i + 1, r + 0.036 * sg, 0), C.railSide, nx * sg, 0, nz * sg);
        if (!lo) g.quad(O(i, r + 0.036 * sg, -0.04), O(i, r + 0.075 * sg, -0.17), O(i + 1, r + 0.075 * sg, -0.17), O(i + 1, r + 0.036 * sg, -0.04), C.railSide, nx * sg, 0.4, nz * sg);
      }
    }
    if (t.def.rack) {
      g.quad(O(i, -0.06, -0.04), O(i, 0.06, -0.04), O(i + 1, 0.06, -0.04), O(i + 1, -0.06, -0.04), C.steel, 0, 1, 0);
      g.quad(O(i, -0.06, -0.2), O(i, -0.06, -0.04), O(i + 1, -0.06, -0.04), O(i + 1, -0.06, -0.2), C.dark, -nx, 0, -nz);
      g.quad(O(i, 0.06, -0.04), O(i, 0.06, -0.2), O(i + 1, 0.06, -0.2), O(i + 1, 0.06, -0.04), C.dark, nx, 0, nz);
    }
    g.use(SURF.concrete);
    if (tun && gl >= 7) tubeSeg(b, O, i, nx, nz, gr < 7 ? gr + 4.4 : 4.4);
    if (bridge) deckSeg(b, O, i, nx, nz, gl < 7 ? gl / 2 : 3.4, gr < 7 ? gr / 2 : 3.4, gl < 7, gr < 7);
  }
  g.use(0);
  const sA = cs[i0], sB = cs[i1 + 1], P = b.P;
  if (t.def.elec) catenary(b, ti, sA, sB, fAt);
  // Tunnelbeleuchtung
  if (gl >= 7) for (let s = Math.ceil(sA / 40) * 40; s < sB; s += 40) {
    if (!(fAt(s) & F_TUN)) continue;
    t.point(s, P); b.glow.box(P.x + P.dz * 4.3, P.y + 3.6, P.z - P.dx * 4.3, P.dx, P.dz, 0.8, 0.12, 0.15, C.lampGlow);
  }
  // Brückenpfeiler
  if (gl >= 7) for (let s = Math.ceil(sA / 30) * 30; s < sB; s += 30) {
    if (!(fAt(s) & F_BR)) continue;
    t.point(s, P); const nx = -P.dz, nz = P.dx, wr = gr < 7 ? gr + 3.4 : 3.4;
    const c = (wr - 3.4) / 2, x = P.x + nx * c, z = P.z + nz * c;
    const gy = ctx.terrain.height(x, z, null) - 1.5;
    if (P.y - 2.3 - gy > 1) { g.use(SURF.wall); g.box(x, gy, z, nx, nz, wr + 2.8, 2.0, P.y - 2.9 - gy, C.pillar); g.use(SURF.concrete); g.box(x, P.y - 2.9, z, nx, nz, wr + 3.6, 2.6, 0.6, C.deck); g.use(0); }
  }
  // Bahnsteige
  const pl = ctx.plats.get(ti);
  if (pl) for (const inf of pl) {
    const a = Math.max(inf.p.s0, sA), e = Math.min(inf.p.s1, sB);
    if (e - a > 0.3) platform(b, ti, inf, a, e);
  }
}

type OFn = (i: number, l: number, dh: number) => V3;

function tubeSeg(b: CB, O: OFn, i: number, nx: number, nz: number, R: number) {
  const L = 4.4, c = (R - L) / 2;
  const prof: [number, number][] = [[-L, -1], [-L, 4.6], [-L + 1.7, 6.7], [c, 7.4], [R - 1.7, 6.7], [R, 4.6], [R, -1]];
  for (let k = 0; k + 1 < prof.length; k++) {
    const [l0, h0] = prof[k], [l1, h1] = prof[k + 1];
    const ml = (l0 + l1) / 2, mh = (h0 + h1) / 2, ix = c - ml, iy = 3 - mh;
    b.st.quad(O(i, l0, h0), O(i, l1, h1), O(i + 1, l1, h1), O(i + 1, l0, h0), C.tunnel, nx * ix, iy, nz * ix);
  }
}

function deckSeg(b: CB, O: OFn, i: number, nx: number, nz: number, dl: number, dr: number, pL: boolean, pR: boolean) {
  const g = b.st, t0 = -0.86, t1 = -2.3;
  g.quad(O(i, -dl, t0), O(i, dr, t0), O(i + 1, dr, t0), O(i + 1, -dl, t0), C.deck, 0, 1, 0);
  g.quad(O(i, -dl, t1), O(i, dr, t1), O(i + 1, dr, t1), O(i + 1, -dl, t1), C.deck, 0, -1, 0);
  if (!pL) {
    g.quad(O(i, -dl, t1), O(i, -dl, 0.6), O(i + 1, -dl, 0.6), O(i + 1, -dl, t1), C.deck, -nx, 0, -nz);
    g.quad(O(i, -dl + 0.3, t0), O(i, -dl + 0.3, 0.6), O(i + 1, -dl + 0.3, 0.6), O(i + 1, -dl + 0.3, t0), C.deck, nx, 0, nz);
    g.quad(O(i, -dl, 0.6), O(i, -dl + 0.3, 0.6), O(i + 1, -dl + 0.3, 0.6), O(i + 1, -dl, 0.6), C.deck, 0, 1, 0);
  }
  if (!pR) {
    g.quad(O(i, dr, t1), O(i, dr, 0.6), O(i + 1, dr, 0.6), O(i + 1, dr, t1), C.deck, nx, 0, nz);
    g.quad(O(i, dr - 0.3, t0), O(i, dr - 0.3, 0.6), O(i + 1, dr - 0.3, 0.6), O(i + 1, dr - 0.3, t0), C.deck, -nx, 0, -nz);
    g.quad(O(i, dr, 0.6), O(i, dr - 0.3, 0.6), O(i + 1, dr - 0.3, 0.6), O(i + 1, dr, 0.6), C.deck, 0, 1, 0);
  }
}

// ------------------------------------------------------------------ Bahnübergänge
function buildCrossings(b: CB) {
  const list = b.ctx.xings.get(b.chunk.key); if (!list) return;
  const M = b.ctx.mats;
  for (const g of list) {
    const { x, y, z, rdx, rdz, tdx, tdz } = g;
    const u0 = g.uMin - 3.5, u1 = g.uMax + 3.5;
    const pt = (u: number, v: number, yy: number): V3 => [x + rdx * u + tdx * v, yy, z + rdz * u + tdz * v];
    b.st.use(SURF.concrete); b.st.quad(pt(u0, -3, y - 0.02), pt(u1, -3, y - 0.02), pt(u1, 3, y - 0.02), pt(u0, 3, y - 0.02), C.platDark, 0, 1, 0);
    b.st.use(SURF.asphalt);
    // Rampen und Zufahrten (dem Gelände folgend)
    for (const sgn of [-1, 1]) {
      let uPrev = sgn < 0 ? u0 : u1, yPrev = y - 0.02;
      for (let k = 1; k <= 9; k++) {
        const u = (sgn < 0 ? u0 : u1) + sgn * (k === 1 ? 12 : 12 + (k - 1) * 10);
        const yy = b.H(x + rdx * u, z + rdz * u) + 0.2;
        const ya = sgn < 0 ? yy : yPrev, yb = sgn < 0 ? yPrev : yy, ua = sgn < 0 ? u : uPrev, ub = sgn < 0 ? uPrev : u;
        b.st.quad(pt(ua, -3, ya), pt(ub, -3, yb), pt(ub, 3, yb), pt(ua, 3, ya), C.road, 0, 1, 0);
        if (k > 1) for (const v of [-2.75, 0, 2.75]) if (v || k % 2) decal(b.dec, AD.white, pt(ua, v - 0.07, ya + 0.03), pt(ua, v + 0.07, ya + 0.03), pt(ub, v + 0.07, yb + 0.03), pt(ub, v - 0.07, yb + 0.03), 0, 1, 0);
        uPrev = u; yPrev = yy;
      }
    }
    b.st.use(0);
    const obj: XingObj = { ids: g.ids, arms: [], lights: [] };
    for (const [u, v, dir] of [[u0 - 1.2, 3.6, -1], [u1 + 1.2, -3.6, 1]] as [number, number, number][]) {
      const [px, , pz] = pt(u, v, 0);
      b.st.box(px, y - 0.9, pz, tdx, tdz, 0.3, 0.3, 1.9, C.post); b.st.box(px, y + 1, pz, tdx, tdz, 0.12, 0.12, 2.6, C.post);
      // Andreaskreuz (Straßenseite) und Lichtzeichen
      { const sg = u < 0 ? -1 : 1, ux = px + rdx * sg * 0.1, uz = pz + rdz * sg * 0.1, hy = y + 3.15;
        for (const k of [-1, 1]) { const e0: V3 = [ux - tdx * 0.62, hy - 0.42 * k, uz - tdz * 0.62], e1: V3 = [ux + tdx * 0.62, hy + 0.42 * k, uz + tdz * 0.62];
          const w = 0.1; b.dec.use(0); decal(b.dec, AD.cross, [e0[0], e0[1] - w, e0[2]], [e1[0], e1[1] - w, e1[2]], [e1[0], e1[1] + w, e1[2]], [e0[0], e0[1] + w, e0[2]], rdx * sg, 0, rdz * sg); }
        b.st.box(px, y + 2.0, pz, rdx, rdz, 0.14, 0.42, 0.62, C.sigHead); }
      const piv = new THREE.Group();
      piv.position.set(px - b.ox, y + 1.0, pz - b.oz);
      piv.rotation.set(0, Math.atan2(-tdz * dir, tdx * dir), 0);
      const arm = new THREE.Mesh(M.armGeo, M.barrier); arm.position.set(0.2, 0, 0);
      piv.add(arm); b.chunk.group.add(piv); obj.arms.push(piv);
      const light = new THREE.Mesh(M.xLightGeo, M.xOff), sg = u < 0 ? -1 : 1;
      light.position.set(px - b.ox + rdx * sg * 0.09, y + 2.42, pz - b.oz + rdz * sg * 0.09); light.rotation.y = Math.atan2(rdx * sg, rdz * sg);
      b.chunk.group.add(light); obj.lights.push(light);
    }
    b.chunk.xings.push(obj);
  }
}

// ------------------------------------------------------------------ Tunnelportale
function buildPortals(b: CB) {
  for (const p of b.ctx.portals) {
    if (!b.inside(p.x, p.z)) continue;
    const L = p.L + 3, R = p.R + 3, c = (R - L) / 2, w = L + R;
    const x = p.x + p.nx * c, z = p.z + p.nz * c, y0 = p.y - 3;
    b.st.use(SURF.wall);
    // Pfeiler links/rechts und Sturz
    const side = (l: number, wd: number) => b.st.box(p.x + p.nx * l, y0, p.z + p.nz * l, p.nx, p.nz, wd, 1.6, 16, C.portal);
    side(-p.L - 1.5, 3); side(p.R + 1.5, 3);
    b.st.box(x, p.y + 7.4, z, p.nx, p.nz, w, 1.6, 5.6, C.portal);
    // Zwickel zwischen Gewölbe und Sturz (beidseitig)
    const tc = (p.R - p.L) / 2, prof: [number, number][] = [[-p.L, 4.6], [-p.L + 1.7, 6.7], [tc, 7.4], [p.R - 1.7, 6.7], [p.R, 4.6]];
    const Q = (l: number, h: number): V3 => [p.x + p.nx * l, p.y + h, p.z + p.nz * l];
    for (let k = 0; k + 1 < prof.length; k++) {
      const [l0, h0] = prof[k], [l1, h1] = prof[k + 1];
      if (h0 >= 7.39 && h1 >= 7.39) continue;
      for (const sg of [1, -1]) b.st.quad(Q(l0, h0), Q(l1, h1), Q(l1, 7.45), Q(l0, 7.45), C.portal, p.dx * sg, 0, p.dz * sg);
    }
    b.st.use(SURF.concrete); b.st.box(x, p.y + 13, z, p.nx, p.nz, w + 0.8, 2.2, 0.5, C.deck); b.st.use(0);
  }
}

// ------------------------------------------------------------------ Abschluss: Meshes erzeugen
function* finish(b: CB): Generator<void, Chunk, void> {
  const ch = b.chunk, M = b.ctx.mats, grp = ch.group, q = b.q;
  grp.position.set(b.ox, 0, b.oz);
  const add = (g: GeoBuf, mat: THREE.Material, name: string, shadow: boolean) => {
    const geo = g.toGeometry(); if (!geo) return null;
    const m = new THREE.Mesh(geo, mat); m.name = name; m.userData.ownGeo = true;
    m.castShadow = shadow && q.shadows; m.receiveShadow = q.shadows;
    m.matrixAutoUpdate = false; m.updateMatrix();
    grp.add(m); ch.tris += g.tris; return m;
  };
  const gt = b.ter.toGeometry();
  if (gt) {
    gt.setAttribute('splat', new THREE.BufferAttribute(Uint8Array.from(b.splat), 4, true)); gt.deleteAttribute('surf');
    const m = new THREE.Mesh(gt, M.terrain); m.name = 'terrain'; m.userData.ownGeo = true; m.receiveShadow = q.shadows; m.matrixAutoUpdate = false; m.updateMatrix();
    grp.add(m); ch.tris += b.ter.tris;
  }
  b.st.appendGlow(b.glow);
  add(b.st, M.stat, 'static', true);
  add(b.water, M.water, 'water', false);
  add(b.dec, M.decal, 'decals', false);
  if (b.signs.size) yield; // Schildtexturen (Canvas) im nächsten Bild
  for (const [, s] of b.signs) {
    const tex = hasDom() ? signTexture(s.name, q.maxTex) : null;
    const mat = tex ? new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.4 }) : M.signPlain;
    if (tex) { ch.own.push(tex, mat); }
    add(s.g, mat, 'sign', false);
  }
  if (b.trees.length && b.ctx.veg) { ch.veg = b.ctx.veg.chunk(b); if (ch.veg) { grp.add(ch.veg.mesh); ch.tris += ch.veg.n * 2; } }
  // Signallampen (Farbe je Bild über instanceColor)
  const nl = b.lampPos.length / 4;
  if (nl) {
    const im = new THREE.InstancedMesh(M.lampGeo, M.lamp, nl); im.name = 'signalLamps';
    for (let k = 0; k < nl; k++) {
      tmpE.set(0, b.lampPos[k * 4 + 3], 0); tmpQ.setFromEuler(tmpE);
      tmpV.set(b.lampPos[k * 4] - b.ox, b.lampPos[k * 4 + 1], b.lampPos[k * 4 + 2] - b.oz);
      tmpM.compose(tmpV, tmpQ, tmpS); im.setMatrixAt(k, tmpM);
      im.setColorAt(k, LAMP_COLOR_OFF);
    }
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    grp.add(im); ch.tris += nl * 14;
    ch.lamps = { mesh: im, ids: b.lampIds, kind: Uint8Array.from(b.lampKind), first: Int32Array.from(b.lampFirst), cache: new Uint8Array(b.lampIds.length).fill(255) };
  }
  ch.digits = M.digitMesh(b); if (ch.digits) grp.add(ch.digits.mesh);
  return ch;
}
const LAMP_COLOR_OFF = new THREE.Color().setRGB(LAMP_OFF[0], LAMP_OFF[1], LAMP_OFF[2]);
