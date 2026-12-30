// Vegetation: Wälder, Hecken, Büsche am Bahndamm. Nah als Geometrie mit Blattkarten (Instanzen), fern als beleuchtete Tafeln
// (aus denselben Modellen gerendert). Grasbüschel wandern als Gitter mit der Kamera mit.
import * as THREE from 'three';
import { CH } from './ctx';
import { hasDom } from './dom';
import { F_BR, F_TUN } from './field';
import { fbm, hash2, rng } from './noise';
import { SURF } from './surfaces';
import { patchWorld, type Materials } from './materials';
import { forestAt, stationDist, type Chunk, type CB } from './chunk';

/** Arten: 0 Laubbaum, 1 Birke/Esche, 2 Fichte, 3 Kiefer, 4 Strauch, 5 Pappel */
export const VEG_KINDS = 6;
const H = [11, 12, 17, 15, 2.6, 17], EXT = [13, 12.5, 17.5, 15.5, 3.8, 17.5];
export interface VegSet { data: Float32Array; n: number; mesh: THREE.Mesh; dispose(): void }
export interface VegLevel { near: number; cap: number; grass: number }
export const VEG: Record<'low' | 'mid' | 'high', VegLevel & { forest: number; step: number; band: number }> = {
  low: { near: 55, cap: 60, grass: 0, forest: 130, step: 22, band: 0.35 },
  mid: { near: 110, cap: 240, grass: 34, forest: 480, step: 13, band: 0.7 },
  high: { near: 190, cap: 700, grass: 58, forest: 1500, step: 8.5, band: 1 },
};

// ------------------------------------------------------------------ Verteilung
export function plant(b: CB, x: number, z: number, size: number, kind: number, r: number) {
  if (!b.inside(x, z)) return;
  const ctx = b.ctx, y = b.H(x, z), sea = ctx.terrain.seaLevel;
  if (sea !== null && y < sea + 0.8) return;
  b.trees.push(x, y - 0.15, z, size, kind, r);
}
const NEAR = { seg: -1, d: 0, y: 0, t: 0 };
/** Artenwahl nach Landschaft */
function kindOf(b: CB, r: number, h: number): number {
  const th = b.ctx.net.def.theme;
  if (th.terrain === 'mountain' || th.buildings === 'alpine') return r < 0.74 ? 2 : r < 0.86 ? 3 : r < 0.95 ? 0 : 1;
  if (th.terrain === 'coast') return r < 0.55 ? 3 : r < 0.8 ? 1 : 0;
  // Heide/Mischwald: Kieferninseln
  return h > 0.55 ? (r < 0.62 ? 3 : r < 0.85 ? 2 : 1) : r < 0.62 ? 0 : r < 0.82 ? 1 : r < 0.92 ? 2 : 5;
}

export function* vegetation(b: CB): Generator<void, void, void> {
  const { ctx, q } = b, V = VEG[q.level], T = ctx.terrain, ox = b.ox, oz = b.oz, seed = ctx.seed, th = ctx.net.def.theme;
  const city = th.terrain === 'city', rnd = b.rnd;
  const ok = (x: number, z: number, d: number) => !ctx.idx.nearest(x, z, d, null, NEAR) && b.free(x, z, 2);
  if (!city) {
    // Wald im Raster mit Versatz
    const st = V.step, n = Math.floor(CH / st); let left = V.forest;
    for (let j = 0; j < n && left > 0; j++) {
      if (j && j % 8 === 0) yield;
      for (let i = 0; i < n; i++) {
        const x = ox + (i + 0.15 + rnd() * 0.7) * st, z = oz + (j + 0.15 + rnd() * 0.7) * st, k = rnd(), f = forestAt(ctx, x, z);
        if (f < 0.12 || k > 0.35 + f * 0.65) continue;
        if (T.trackDist(x, z) < 200 && ctx.idx.nearest(x, z, T.flat + 2, null, NEAR)) continue;
        const y = b.H(x, z); if (th.terrain === 'mountain' && y > 1650 + fbm(x / 200, z / 200, seed, 2) * 120) continue;
        if (!b.free(x, z, 3)) continue;
        const e = b.H(x + 4, z) - y; if (Math.abs(e) > 4.2) continue;
        const m = fbm(x / 240, z / 240, seed + 55, 2) * 0.5 + 0.5, r2 = rnd();
        // Waldrand: Sträucher und kleinere Bäume
        const edge = f < 0.35; plant(b, x, z, edge ? 0.5 + r2 * 0.4 : 0.75 + r2 * 0.55, edge && r2 < 0.5 ? 4 : kindOf(b, rnd(), m), r2);
        if (--left <= 0) break;
      }
    }
    // Feldraine: Baumreihen auf den Feldgrenzen des Geländeshaders
    if (th.terrain === 'plain' || th.terrain === 'hills' || th.terrain === 'river') {
      const w = Math.PI / 125;
      for (let k = 0; k <= 4; k++) for (let m = 0; m < 5; m++) {
        for (const vert of [true, false]) {
          const h = hash2(b.cx * 9 + k * 3 + (vert ? 1 : 0), b.cz * 9 + m, seed + 21); if (h > 0.42) continue;
          const N = Math.round((h < 0.14 ? 13 : 6) * (q.level === 'low' ? 0.4 : 1));
          for (let i = 0; i < N; i++) {
            const u = (m + (i + rnd() * 0.6) / N) * (vert ? 100 : 125);
            const lx = vert ? k * 125 - 14 * Math.sin(u * w) : u, lz = vert ? u : k * 100 - 14 * Math.sin(u * w + 1); if (lx < 0 || lz < 0 || lx >= CH || lz >= CH) continue;
            const x = ox + lx + rnd() * 2, z = oz + lz + rnd() * 2; if (!ok(x, z, T.flat) || stationDist(ctx, x, z) < 420) continue;
            plant(b, x, z, h < 0.14 ? 0.7 + rnd() * 0.4 : 0.8 + rnd() * 0.5, h < 0.14 ? (rnd() < 0.2 ? 1 : h < 0.05 ? 5 : 0) : rnd() < 0.7 ? 4 : 1, rnd());
          }
        }
      }
    }
  }
  yield;
  // Bahndamm: Gebüsch und Birken neben dem Gleis
  const runs = ctx.runs.get(b.chunk.key), P = b.P;
  if (runs) for (const r of runs) {
    const t = ctx.idx.tracks[r.t], sA = t.cs[r.i0], sB = t.cs[r.i1 + 1];
    for (const sd of [-1, 1]) {
      if ((sd < 0 ? ctx.gapL[r.t] : ctx.gapR[r.t]) < 9) continue;
      for (let s = Math.ceil(sA / 6) * 6; s < sB; s += 6) {
        const d0 = fbm(s / 90, r.t * 7 + sd, seed + 3, 2) * 0.5 + 0.42; const rr = hash2(s | 0, r.t * 2 + sd, seed + 31); if (rr > d0 * V.band * (city ? 0.4 : 1)) continue;
        if (ctx.idx.flag[ctx.idx.base[r.t] + t.seg(s)] & (F_TUN | F_BR)) continue;
        t.point(s, P); const l = sd * (8 + 13 * rnd()), x = P.x - P.dz * l, z = P.z + P.dx * l;
        if (!ok(x, z, 7) || nearXing(b, x, z)) continue;
        const sdist = stationDist(ctx, x, z); if (sdist < 200) continue;
        const far = Math.abs(l) > 13; plant(b, x, z, far ? 0.45 + rnd() * 0.45 : 0.55 + rnd() * 0.75, far && rnd() < 0.55 ? (rnd() < 0.6 ? 1 : 0) : 4, rnd());
      }
    }
  }
}
function nearXing(b: CB, x: number, z: number) { for (const l of b.ctx.xings.values()) for (const g of l) { const dx = x - g.x, dz = z - g.z; if (dx * dx + dz * dz < 110 * 110 && Math.abs(-dx * g.rdz + dz * g.rdx) < 7) return true; } return false; }

// ------------------------------------------------------------------ Modelle
const TINT: Record<string, number[][]> = {
  spring: [[0x7c8e47, 0x6d8240, 0x889652], [0x99a854, 0x889a51], [0x3f5235], [0x4d5f3e], [0x758444, 0xbcbe91, 0x849450], [0x879350]],
  summer: [[0x5a6e38, 0x526635, 0x667740], [0x758348, 0x6b7b45], [0x3a4e32, 0x35472e], [0x495c3b], [0x5f713f, 0x6c7b45], [0x667540]],
  autumn: [[0x9f683a, 0x814f31, 0x997a3c, 0x70753b], [0xbc9441, 0xa98747], [0x3a4e32], [0x495c3b], [0x8c6039, 0x79723f, 0x804534], [0xb18c44]],
  winter: [[0x7c726b], [0x8d857f], [0x3c4c37], [0x485840], [0x776d64], [0x7c726b]],
};
const col = new THREE.Color();

function leafAtlas(winter: boolean): THREE.CanvasTexture | null {
  if (!hasDom()) return null;
  const U = 256, c = document.createElement('canvas'); c.width = U * 4; c.height = U * 2;
  const g = c.getContext('2d'); if (!g) return null;
  const r = rng(77);
  const cell = (k: number, f: () => void) => { const x = (k % 4) * U, y = Math.floor(k / 4) * U; g.save(); g.beginPath(); g.rect(x, y, U, U); g.clip(); g.translate(x + U / 2, y + U / 2); f(); g.restore(); };
  const leaf = (x: number, y: number, a: number, l: number, w: number, v: number) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${v},${v},${v * 0.96})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -w, l, 0); g.quadraticCurveTo(l * 0.45, w, 0, 0); g.fill(); g.restore(); };
  const twig = (n: number, len: number, lw: number, v: number) => { g.strokeStyle = `rgb(${v},${v * 0.9},${v * 0.8})`; g.lineCap = 'round'; const go = (x: number, y: number, a: number, l: number, w: number, d: number) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (d > 0) for (let i = 0; i < 3; i++) go(x + (x2 - x) * (0.4 + r() * 0.6), y + (y2 - y) * (0.4 + r() * 0.6), a + (r() - 0.5) * 1.7, l * (0.5 + r() * 0.25), w * 0.62, d - 1); }; for (let i = 0; i < n; i++) go(0, 0, (i / n) * 6.28 + r(), len, lw, 3); };
  const cluster = (n: number, R: number, l: number, w: number) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R, dep = i / n; leaf(Math.cos(a) * d, Math.sin(a) * d * 0.92, a + (r() - 0.5) * 2.2, l * (0.7 + r() * 0.6), w * (0.7 + r() * 0.6), 70 + dep * 120 + r() * 45); } };
  if (winter) { cell(0, () => twig(6, 62, 5, 120)); cell(1, () => twig(6, 62, 4, 135)); cell(6, () => twig(9, 60, 4, 120)); }
  else { cell(0, () => cluster(330, 98, 30, 9)); cell(1, () => cluster(300, 100, 22, 6)); cell(6, () => cluster(360, 100, 24, 9)); }
  // Fichtenwedel (von links nach rechts) und Kiefernbüschel
  cell(2, () => { g.translate(-122, 0); g.strokeStyle = 'rgb(90,76,62)'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(236, 6); g.stroke(); for (let i = 0; i < 46; i++) { const f = i / 46, x = 6 + f * 226, L = (1 - f) * 92 + 14; for (const s of [-1, 1]) { const a = s * (0.75 + r() * 0.3), ex = x + Math.cos(a) * L, ey = Math.sin(a) * L; for (let k = 0; k < 13; k++) { const u = k / 13; leaf(x + (ex - x) * u, ey * u, a + (r() - 0.5) * 1.9, 17, 2.6, 80 + r() * 110); } } } });
  cell(3, () => { for (let m = 0; m < 9; m++) { const a0 = r() * 6.28, d = r() * 58, X = Math.cos(a0) * d, Y = Math.sin(a0) * d; for (let i = 0; i < 95; i++) leaf(X, Y, r() * 6.283, 40 + r() * 22, 1.7, 105 + r() * 140); } });
  for (const [k, birch] of [[4, false], [5, true]] as [number, boolean][]) cell(k, () => {
    g.fillStyle = birch ? '#d9d6cd' : '#6a5c4e'; g.fillRect(-U / 2, -U / 2, U, U);
    for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * U, y = (r() - 0.5) * U; if (birch) { g.fillStyle = r() < 0.25 ? '#2c2824' : 'rgba(120,112,100,.35)'; g.fillRect(x, y, 6 + r() * 34, 1.5 + r() * 3); } else { g.fillStyle = r() < 0.5 ? 'rgba(40,32,26,.55)' : 'rgba(150,135,118,.35)'; g.fillRect(x, y, 2 + r() * 4, 14 + r() * 46); } }
  });
  // Grasbüschel
  cell(7, () => { for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 190, l = 110 + r() * 125, bend = (r() - 0.5) * 80, v = 95 + r() * 110; g.strokeStyle = `rgb(${v},${v},${v * 0.8})`; g.lineWidth = 2 + r() * 3.4; g.beginPath(); g.moveTo(x, 127); g.quadraticCurveTo(x + bend * 0.2, 127 - l * 0.6, x + bend, 127 - l); g.stroke(); } });
  // Ränder der Mipmaps grün/grau statt schwarz: Farbe unter durchsichtige Pixel legen
  g.globalCompositeOperation = 'destination-over'; g.globalAlpha = 0.012; g.fillStyle = '#8a8a80'; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

class LeafGeo {
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = []; w: number[] = [];
  /** Viereck; Normale zeigt vom Kronenmittelpunkt nach außen (weiche Kronenschattierung) */
  quad(v: number[][], cell: number, cen: number[] | null, sh: number, sway: number, tint = 1, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const cx = cell % 4, cy = Math.floor(cell / 4), e = 0.006;
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const q = v[k]; this.p.push(q[0], q[1], q[2]);
      let nx: number, ny: number, nz: number;
      if (cen) { nx = q[0] - cen[0]; ny = q[1] - cen[1] + 0.6; nz = q[2] - cen[2]; } else { const a = v[1].map((t, i) => t - v[0][i]), b = v[3].map((t, i) => t - v[0][i]); nx = a[1] * b[2] - a[2] * b[1]; ny = a[2] * b[0] - a[0] * b[2]; nz = a[0] * b[1] - a[1] * b[0]; }
      const l = Math.hypot(nx, ny, nz) || 1; this.n.push(nx / l, ny / l, nz / l);
      this.u.push((cx + e + uv[k * 2] * (1 - 2 * e)) / 4, 1 - (cy + 1 - e - uv[k * 2 + 1] * (1 - 2 * e)) / 2);
      this.c.push(sh, tint); this.w.push(sway);
    }
  }
  trunk(pts: number[][], cell: number, seg = 6) {
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1];
      for (let k = 0; k < seg; k++) { const t0 = k / seg * 6.2832, t1 = (k + 1) / seg * 6.2832; const P = (q: number[], t: number) => [q[0] + Math.cos(t) * q[3], q[1], q[2] + Math.sin(t) * q[3]];
        this.quad([P(a, t1), P(a, t0), P(b, t0), P(b, t1)], cell, [a[0], a[1] - 0.6, a[2]], 1, 0, 0, [(k + 1) / seg, 0, k / seg, 0, k / seg, 1, (k + 1) / seg, 1]); } }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('leaf', new THREE.Float32BufferAttribute(this.c, 2)); g.setAttribute('sway', new THREE.Float32BufferAttribute(this.w, 1)); return g; }
}
function model(kind: number, lod: number, winter: boolean): THREE.BufferGeometry {
  const G = new LeafGeo(), r = rng(100 + kind * 13), h = H[kind];
  const card = (x: number, y: number, z: number, s: number, cell: number, cen: number[], sh: number, sw: number) => { const a = r() * 6.283, tilt = (r() - 0.5) * 1.3, rx = Math.cos(a), rz = Math.sin(a), ux = -rz * Math.sin(tilt), uy = Math.cos(tilt), uz = rx * Math.sin(tilt), k = s / 2; G.quad([[x - rx * k - ux * k, y - uy * k, z - rz * k - uz * k], [x + rx * k - ux * k, y - uy * k, z + rz * k - uz * k], [x + rx * k + ux * k, y + uy * k, z + rz * k + uz * k], [x - rx * k + ux * k, y + uy * k, z - rz * k + uz * k]], cell, cen, sh, sw); };
  const crown = (n: number, cy: number, rx: number, ry: number, size: number, cell: number, low = -0.85) => {
    const cen = [0, cy - ry * 0.35, 0];
    for (let i = 0; i < n; i++) { const y = low + (1 - low) * ((i + r()) / n), a = i * 2.39996 + r() * 0.6, d = Math.pow(0.35 + 0.65 * r(), 0.7), k = Math.sqrt(Math.max(0.08, 1 - y * y)) * d * (y < 0 ? 1 : 1 - y * 0.12); const px = Math.cos(a) * k * rx, pz = Math.sin(a) * k * rx, py = cy + y * ry * (0.8 + 0.2 * d); card(px, py, pz, size * (0.8 + r() * 0.5), cell, cen, 0.5 + 0.34 * d + 0.28 * (y * 0.5 + 0.5), 0.4 + 0.6 * d); }
  };
  const L = lod;
  switch (kind) {
    case 0: G.trunk([[0, 0, 0, 0.36], [0.1, 2.6, 0, 0.26], [-0.1, 5.5, 0.15, 0.17], [0, 8.6, 0, 0.06]], 4); for (let i = 0; i < 4; i++) { const a = i * 1.7; G.trunk([[0, 2.6 + i * 0.5, 0, 0.13], [Math.cos(a) * 2.4, 5 + i * 0.6, Math.sin(a) * 2.4, 0.05]], 4, 4); } crown(Math.round(78 * L), 6.9, 4.7, 4.1, 3.1, 0); break;
    case 1: G.trunk([[0, 0, 0, 0.17], [0.15, 4, 0.1, 0.12], [0, 8, 0, 0.07], [0.1, 11.4, 0, 0.02]], 5); crown(Math.round(66 * L), 7.6, 2.9, 4.4, 2.2, 1); break;
    case 2: { G.trunk([[0, 0, 0, 0.24], [0, 8, 0, 0.13], [0, 16.6, 0, 0.02]], 4, 5); const T = Math.round(15 * L); for (let i = 0; i < T; i++) { const f = i / T, y = 1.6 + f * 14.6, R = (1 - f) * 3.6 + 0.35, m = f > 0.75 ? 4 : 6; for (let k = 0; k < m; k++) { const a = (k / m) * 6.283 + i * 0.7 + r() * 0.3, ca = Math.cos(a), sa = Math.sin(a), w = R * 0.62, dr = R * (0.3 + r() * 0.14); G.quad([[sa * w * 0.8, y, -ca * w * 0.8], [ca * R + sa * w * 0.45, y - dr, sa * R - ca * w * 0.45], [ca * R - sa * w * 0.45, y - dr, sa * R + ca * w * 0.45], [-sa * w * 0.8, y, ca * w * 0.8]], 2, [0, y - 1.4, 0], 0.55 + 0.45 * f + r() * 0.12, 0.25); } } break; }
    case 3: G.trunk([[0, 0, 0, 0.24], [0.25, 6, 0.1, 0.18], [0, 11, 0, 0.1], [0.1, 14, 0, 0.03]], 4); for (let i = 0; i < 5; i++) { const a = i * 1.4 + 0.5; G.trunk([[0.1, 7.5 + i * 0.9, 0, 0.08], [Math.cos(a) * 2, 8.7 + i * 0.95, Math.sin(a) * 2, 0.03]], 4, 3); } crown(Math.round(54 * L), 11.4, 3.1, 3.2, 2.4, 3, -0.7); break;
    case 5: G.trunk([[0, 0, 0, 0.26], [0, 8, 0, 0.14], [0, 16, 0, 0.03]], 4, 5); crown(Math.round(70 * L), 9.2, 1.7, 7.6, 2.0, 1); break;
    default: for (let i = 0; i < 3; i++) { const a = i * 2.1; G.trunk([[0, 0, 0, 0.05], [Math.cos(a) * 0.7, 1.3, Math.sin(a) * 0.7, 0.02]], 4, 3); } crown(Math.round(26 * L), 1.25, 1.55, 1.25, 1.35, 6, -0.75);
  }
  void h; void winter;
  return G.geo();
}

// ------------------------------------------------------------------ Verwaltung (Nah-Instanzen, Tafeln, Gras)
const LEAF_VTX = `
  { float t = uTime; vec3 wp = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float ph = wp.x * 0.13 + wp.z * 0.11;
    transformed.x += sway * (sin(t * 1.4 + ph) * 0.05 + sin(t * 3.1 + ph * 3.0 + position.y) * 0.02) * uWind; transformed.z += sway * cos(t * 1.1 + ph) * 0.04 * uWind; }`;
export class Veg {
  readonly boardMat: THREE.MeshLambertMaterial;
  private leafMat: THREE.MeshLambertMaterial; private grassMat: THREE.MeshLambertMaterial;
  private atlas: THREE.CanvasTexture | null; private imp: THREE.WebGLRenderTarget | null = null;
  private near: THREE.InstancedMesh[] = []; private grass: THREE.InstancedMesh | null = null;
  private readonly quad = new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]);
  private nearC = { value: new THREE.Vector3(1e9, 0, 1e9) }; private nearR = { value: 0 }; readonly wind = { value: 1 };
  private lastN = -1; private gc: Int32Array | null = null; private gN = 0; private readonly GS = 1.35;
  constructor(private root: THREE.Object3D, renderer: THREE.WebGLRenderer | null, private M: Materials, private season: string, private L: VegLevel, level: string, shadows: boolean, private neon: boolean) {
    const winter = season === 'winter';
    this.atlas = leafAtlas(winter);
    const mk = (map: THREE.Texture | null, key: string, vmain: string, attrs: string, color: string) => {
      const m = new THREE.MeshLambertMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide });
      patchWorld(m, M.u, key, { low: true, attrs, vary: 'varying vec2 vLeaf;', vmain, color });
      const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, rr) => { prev.call(m, sh, rr); Object.assign(sh.uniforms, { uNearC: this.nearC, uNearR: this.nearR, uWind: this.wind }); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
      return m;
    };
    const SNOW = `float sk = uSnow * smoothstep(0.35, 0.9, normalize(vGN).y + 0.25) * vLeaf.y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.86, 0.93), sk * 0.85);`;
    this.leafMat = mk(this.atlas, 'eg-leaf', `vLeaf = leaf;${LEAF_VTX}`, 'attribute vec2 leaf; attribute float sway; uniform float uWind;', `if (vLeaf.y < 0.5) diffuseColor.rgb /= max(vColor.rgb, vec3(0.02)); diffuseColor.rgb *= vLeaf.x * mix(1.0, 1.75, vLeaf.y); ${SNOW}`);
    this.leafMat.name = 'leaf';
    for (let k = 0; k < VEG_KINDS; k++) {
      const im = new THREE.InstancedMesh(model(k, level === 'high' ? 1 : level === 'mid' ? 0.75 : 0.5, winter), this.leafMat, L.cap); im.count = 0; im.frustumCulled = false; im.name = 'trees';
      im.setColorAt(0, col.set(0xffffff)); im.castShadow = shadows; im.receiveShadow = shadows; im.visible = false; this.near.push(im); root.add(im);
    }
    this.imp = this.bake(renderer);
    // Ferntafeln: drehen sich zur Kamera, Beleuchtung über gewölbte Normalen
    this.boardMat = mk(this.imp?.texture ?? null, 'eg-board', '', '', `${SNOW}`);
    this.boardMat.name = 'tree-boards'; this.boardMat.side = THREE.FrontSide;
    const bc = this.boardMat.onBeforeCompile;
    this.boardMat.onBeforeCompile = (sh, rr) => {
      bc.call(this.boardMat, sh, rr);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 iPos; attribute vec4 iCol; uniform vec3 uNearC; uniform float uNearR; varying vec3 vTint;\nconst float EXT[${VEG_KINDS}] = float[${VEG_KINDS}](${EXT.map((e) => e.toFixed(2)).join(',')});`)
        .replace('#include <beginnormal_vertex>', `vec3 bw = (modelMatrix * vec4(iPos.xyz, 1.0)).xyz; vec3 bd = cameraPosition - bw; bd.y = 0.0; bd = normalize(bd + vec3(1e-4)); vec3 br = vec3(bd.z, 0.0, -bd.x); int bk = int(iCol.w * 255.0 + 0.5); float bf = bk >= 128 ? -1.0 : 1.0; bk = bk >= 128 ? bk - 128 : bk;
          vec3 objectNormal = normalize(br * position.x * 1.7 + vec3(0.0, 0.35 + position.y * 0.5, 0.0) + bd * 0.75);`)
        .replace('#include <begin_vertex>', `vec3 transformed = iPos.xyz; { float e = EXT[bk] * iPos.w; bool hide = distance(bw.xz, uNearC.xz) < uNearR; transformed += hide ? vec3(0.0) : br * position.x * e * bf + vec3(0.0, position.y * e, 0.0); }
          vLP = transformed; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vGN = vec3(0.0, position.y, 0.0); vLeaf = vec2(1.0, 0.8); vTint = iCol.rgb;`)
        .replace('#include <uv_vertex>', '#include <uv_vertex>\n{ int k2 = int(iCol.w * 255.0 + 0.5) % 128; vMapUv = vec2((float(k2 % 4) + uv.x) / 4.0, (1.0 - float(k2 / 4) + uv.y) / 2.0); }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <map_fragment>', `vec4 im = texture2D(map, vMapUv); im.rgb /= max(im.a, 0.05); float tr = clamp((im.b - im.r) * 4.0, 0.0, 1.0); diffuseColor.a *= im.a * 1.25; diffuseColor.rgb *= mix(vTint * im.g * 1.75, vec3(im.g) * vec3(0.85, 0.72, 0.6), tr * 0.0);`);
    };
    this.grassMat = mk(this.atlas, 'eg-tuft', `vLeaf = vec2(0.62 + position.y, 0.6); { vec3 wp = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; transformed.x += position.y * sin(uTime * 2.1 + wp.x * 0.4 + wp.z * 0.3) * 0.16 * uWind; }`, 'uniform float uWind;', `diffuseColor.rgb *= vLeaf.x * 2.1; ${SNOW}`);
    if (L.grass && !neon) {
      const N = this.gN = Math.ceil((2 * L.grass) / this.GS), g = new LeafGeo();
      for (const a of [0.3, 1.35, 2.4]) { const cx = Math.cos(a) * 0.55, cz = Math.sin(a) * 0.55; g.quad([[-cx, 0, -cz], [cx, 0, cz], [cx, 0.42, cz], [-cx, 0.42, -cz]], 7, [0, -4, 0], 1, 1); }
      const im = this.grass = new THREE.InstancedMesh(g.geo(), this.grassMat, N * N); im.frustumCulled = false; im.name = 'grass'; im.receiveShadow = shadows; im.setColorAt(0, col.set(0xffffff)); this.gc = new Int32Array(N * N * 2).fill(1 << 30); root.add(im);
      const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N * N; i++) { im.setMatrixAt(i, z); im.setColorAt(i, col); }
    }
  }
  /** Ferntafeln aus den Nah-Modellen rendern: G = Helligkeit */
  private bake(R: THREE.WebGLRenderer | null): THREE.WebGLRenderTarget | null {
    if (!R || typeof R.setRenderTarget !== 'function' || !this.atlas) return null;
    const U = 256, rt = new THREE.WebGLRenderTarget(U * 4, U * 2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 4 });
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: this.atlas } }, vertexShader: 'attribute vec2 leaf; varying vec2 u; varying float s; void main(){ u = uv; s = leaf.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D m; varying vec2 u; varying float s; void main(){ vec4 c = texture2D(m, u); if (c.a < 0.4) discard; gl_FragColor = vec4(vec3(c.g * s), 1.0); }' });
    const sc = new THREE.Scene(), mesh = new THREE.Mesh(this.near[0].geometry, mat), cam = new THREE.OrthographicCamera(-1, 1, 1, 0, -60, 60); mesh.frustumCulled = false; sc.add(mesh); cam.position.set(0, 0, 0);
    const prev = R.getRenderTarget(), ac = R.autoClear, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha();
    R.setRenderTarget(rt); R.setClearColor(0x3c3c3c, 0); R.autoClear = false; R.clear();
    for (let k = 0; k < VEG_KINDS; k++) { mesh.geometry = this.near[k].geometry; const e = EXT[k]; cam.left = -e / 2; cam.right = e / 2; cam.top = e; cam.bottom = 0; cam.updateProjectionMatrix(); rt.viewport.set((k % 4) * U, (1 - Math.floor(k / 4)) * U, U, U); rt.scissor.copy(rt.viewport); rt.scissorTest = true; R.setRenderTarget(rt); R.render(sc, cam); }
    rt.scissorTest = false; rt.viewport.set(0, 0, U * 4, U * 2); R.setRenderTarget(prev); R.autoClear = ac; R.setClearColor(cc, ca); mat.dispose(); return rt;
  }
  private tint(kind: number, r: number, out: THREE.Color) { const p = TINT[this.season][kind]; out.setHex(p[Math.floor(r * 97) % p.length]); return out.multiplyScalar(0.82 + ((r * 31) % 1) * 0.36); }
  /** Tafeln eines Chunks */
  chunk(b: CB): VegSet | null {
    const n = b.trees.length / 6; if (!n) return null;
    const data = Float32Array.from(b.trees), g = new THREE.InstancedBufferGeometry(), p = new Float32Array(n * 4), c = new Uint8Array(n * 4);
    let y0 = 1e9, y1 = -1e9; const o = new THREE.Color();
    for (let i = 0; i < n; i++) { const k = i * 6, kind = data[k + 4], r = data[k + 5]; p[i * 4] = data[k] - b.ox; p[i * 4 + 1] = data[k + 1]; p[i * 4 + 2] = data[k + 2] - b.oz; p[i * 4 + 3] = data[k + 3]; y0 = Math.min(y0, data[k + 1]); y1 = Math.max(y1, data[k + 1]); this.tint(kind, r, o); c[i * 4] = Math.min(255, o.r * 255); c[i * 4 + 1] = Math.min(255, o.g * 255); c[i * 4 + 2] = Math.min(255, o.b * 255); c[i * 4 + 3] = kind + (r > 0.5 ? 128 : 0); }
    g.setAttribute('position', new THREE.BufferAttribute(this.quad, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(12).fill(0.577), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(c, 4, true)); g.instanceCount = n;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(CH / 2, (y0 + y1) / 2 + 8, CH / 2), Math.hypot(CH * 0.71, (y1 - y0) / 2 + 12));
    const mesh = new THREE.Mesh(g, this.boardMat); mesh.name = 'tree-boards'; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    return { data, n, mesh, dispose: () => g.dispose() };
  }
  private m4 = new THREE.Matrix4(); private q4 = new THREE.Quaternion(); private v3 = new THREE.Vector3(); private s3 = new THREE.Vector3(); private static Y = new THREE.Vector3(0, 1, 0);
  update(cam: THREE.Vector3, chunks: Chunk[], height: (x: number, z: number) => number, near: (x: number, z: number, d: number) => boolean, weather: string) {
    this.wind.value = weather === 'storm' ? 3.2 : weather === 'rain' ? 1.6 : 1;
    const c = this.nearC.value;
    if (Math.hypot(cam.x - c.x, cam.z - c.z) > this.L.near * 0.09 || chunks.length !== this.lastN) {
      this.lastN = chunks.length; c.copy(cam);
      let R = this.L.near; const cnt = new Array(VEG_KINDS).fill(0);
      const pass = (fill: boolean) => { cnt.fill(0); for (const ch of chunks) { const v = ch.veg; if (!v) continue; const dx = Math.max(ch.cx * CH - cam.x, 0, cam.x - (ch.cx + 1) * CH), dz = Math.max(ch.cz * CH - cam.z, 0, cam.z - (ch.cz + 1) * CH); if (dx * dx + dz * dz > R * R) continue;
        const d = v.data; for (let i = 0; i < v.n; i++) { const k = i * 6, ax = d[k] - cam.x, az = d[k + 2] - cam.z; if (ax * ax + az * az >= R * R) continue; const kd = d[k + 4], im = this.near[kd]; if (fill) { const r = d[k + 5], s = d[k + 3]; this.q4.setFromAxisAngle(Veg.Y, r * 40); this.m4.compose(this.v3.set(d[k], d[k + 1], d[k + 2]), this.q4, this.s3.set(s * (0.92 + ((r * 13) % 1) * 0.2), s, s)); im.setMatrixAt(cnt[kd], this.m4); im.setColorAt(cnt[kd], this.tint(kd, r, col)); } cnt[kd]++; } } };
      for (let g = 0; g < 12; g++) { pass(false); if (cnt.every((x) => x <= this.L.cap)) break; R *= 0.86; }
      if (cnt.every((x) => x <= this.L.cap)) pass(true); else { R = 0; cnt.fill(0); }
      this.nearR.value = R;
      this.near.forEach((im, k) => { im.count = cnt[k]; im.visible = cnt[k] > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
    }
    const im = this.grass, gc = this.gc; if (!im || !gc) return;
    const N = this.gN, G = this.GS, cx = Math.floor(cam.x / G), cz = Math.floor(cam.z / G); let ch = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const gx = cx - (N >> 1) + ((((i - cx + (N >> 1)) % N) + N) % N), gz = cz - (N >> 1) + ((((j - cz + (N >> 1)) % N) + N) % N), k = j * N + i;
      if (gc[k * 2] === gx && gc[k * 2 + 1] === gz) continue;
      if (ch > 700) return this.flushGrass(im, ch); // Rest im nächsten Bild
      gc[k * 2] = gx; gc[k * 2 + 1] = gz; ch++;
      const h = hash2(gx, gz, 5), h2 = hash2(gx, gz, 9), x = (gx + h) * G, z = (gz + h2) * G, dn = fbm(x / 9, z / 9, 3, 2);
      let s = dn > -0.25 ? 0.55 + h * 0.6 + dn * 0.5 : 0; if (s > 0 && near(x, z, 3.5)) s = 0; else if (s > 0 && near(x, z, 5.4)) s *= 0.7;
      this.q4.setFromAxisAngle(Veg.Y, h * 6.283); this.m4.compose(this.v3.set(x, s ? height(x, z) - 0.05 : -999, z), this.q4, this.s3.set(s, s * (0.7 + h2 * 0.8), s)); im.setMatrixAt(k, this.m4);
      const w = this.season; col.setHex(w === 'spring' ? 0x7d8f50 : w === 'autumn' ? 0xa39a55 : w === 'winter' ? 0x8f8a62 : h2 > 0.8 ? 0xb0a55c : 0x75874c).multiplyScalar(0.75 + h * 0.4); im.setColorAt(k, col);
    }
    if (ch) this.flushGrass(im, ch);
  }
  private flushGrass(im: THREE.InstancedMesh, _n: number) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  setShadows(on: boolean) { for (const m of this.near) { m.castShadow = on; m.receiveShadow = on; } if (this.grass) this.grass.receiveShadow = on; this.leafMat.needsUpdate = this.grassMat.needsUpdate = true; }
  dispose() { for (const m of this.near) { m.removeFromParent(); m.geometry.dispose(); m.dispose(); } if (this.grass) { this.grass.removeFromParent(); this.grass.geometry.dispose(); this.grass.dispose(); } this.leafMat.dispose(); this.grassMat.dispose(); this.boardMat.dispose(); this.atlas?.dispose(); this.imp?.dispose(); }
}
void SURF;
