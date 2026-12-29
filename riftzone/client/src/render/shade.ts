// Bodenbild der Insel: vorberechnete Schatten und Umgebungsverdunkelung (für alle Grafikstufen) sowie Straßen, Wege und Plätze.
// Schatten: 0,75-m-Raster, wird einmal je Match gebacken; zerstörte oder gefällte Teile werden örtlich neu gezeichnet.
import * as THREE from 'three';
import { MAP_SIZE } from '../../../shared/src/constants';
import { POIS, ROADS, TOWN, type Street } from '../../../shared/src/mapdef';
import { Kind, isBuilt, type Piece } from '../../../shared/src/pieces';
import type { Terrain } from '../../../shared/src/terrain';
import type { World } from '../../../shared/src/world';
import type { WorldContent } from '../../../shared/src/worldgen';

const N = 2048;
const PX = N / MAP_SIZE;
const PN = 1536;

function white(ch: number, v: number[]): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array(v), 1, 1, ch === 2 ? THREE.RGFormat : THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}
export const shadeUniforms = {
  /** R = Sonnenlicht (1 = frei), G = Umgebungslicht */
  uShade: { value: white(2, [255, 255]) as THREE.DataTexture },
  /** R = seitliche Lage auf der Straße (0,5 = Mitte), G = Abdeckung, B = Längsmuster, A = Platz/Weg */
  uPaint: { value: white(4, [0, 0, 0, 0]) as THREE.DataTexture },
  /** 1 = echte Schatten in der Nähe vorhanden (gebackene nur in der Ferne) */
  uNearShadow: { value: 0 },
};

/** Räumlicher Zugriff: Bauteile je 32-m-Kachel für örtliches Neuzeichnen */
const CELL = 32;
const NC = Math.ceil(MAP_SIZE / CELL);

export class GroundShade {
  private readonly rg = new Uint8Array(N * N * 2).fill(255);
  private readonly tex: THREE.DataTexture;
  private readonly paint = new Uint8Array(PN * PN * 4);
  private readonly cells: number[][] = [];
  private readonly cv = document.createElement('canvas');
  private readonly cv2 = document.createElement('canvas');
  private kx = 0;
  private kz = 0;
  private readonly dirty = new Set<number>();
  private wait = 0;

  constructor(
    private readonly world: World,
    private readonly terrain: Terrain,
    content: WorldContent,
    sun: THREE.Vector3,
    private readonly gl: THREE.WebGLRenderer,
  ) {
    // Schattenversatz je Meter Höhe (tief stehende Sonne begrenzt, damit die Karte lesbar bleibt)
    const k = Math.min(1 / Math.max(0.05, sun.y), 1.9 / Math.max(0.05, Math.hypot(sun.x, sun.z)));
    this.kx = -sun.x * k;
    this.kz = -sun.z * k;
    for (let i = 0; i < NC * NC; i++) this.cells.push([]);
    for (const p of world.pieces) this.addToCells(p);
    this.bake(0, 0, N, N);
    this.tex = new THREE.DataTexture(this.rg, N, N, THREE.RGFormat);
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter;
    this.tex.unpackAlignment = 1;
    this.tex.needsUpdate = true;
    shadeUniforms.uShade.value = this.tex;
    this.paintGround(content);
    const pt = new THREE.DataTexture(this.paint, PN, PN, THREE.RGBAFormat);
    pt.magFilter = pt.minFilter = THREE.LinearFilter;
    pt.needsUpdate = true;
    shadeUniforms.uPaint.value = pt;
  }

  private casts(p: Piece): boolean {
    return p.alive && p.kind !== Kind.Glass && p.kind !== Kind.Pad && p.kind !== Kind.AmmoBox && p.kind !== Kind.Chest && !isBuilt(p.kind);
  }

  private addToCells(p: Piece): void {
    if (!this.casts(p)) return;
    // Bereich einschließlich Schattenwurf
    const h = p.hy * 2 + 6;
    const x0 = Math.min(p.x - p.hx - 4, p.x - p.hx - 4 + this.kx * h),
      x1 = Math.max(p.x + p.hx + 4, p.x + p.hx + 4 + this.kx * h),
      z0 = Math.min(p.z - p.hz - 4, p.z - p.hz - 4 + this.kz * h),
      z1 = Math.max(p.z + p.hz + 4, p.z + p.hz + 4 + this.kz * h);
    const c = (v: number): number => Math.max(0, Math.min(NC - 1, Math.floor(v / CELL)));
    for (let j = c(z0); j <= c(z1); j++) for (let i = c(x0); i <= c(x1); i++) this.cells[j * NC + i]!.push(p.id);
  }

  /** Ausschnitt (in Bildpunkten) neu zeichnen */
  private bake(px: number, pz: number, w: number, h: number): void {
    const m = 4; // Rand für die weiche Kante
    const W = w + m * 2,
      H = h + m * 2;
    for (const c of [this.cv, this.cv2]) {
      c.width = W;
      c.height = H;
    }
    const a = this.cv.getContext('2d', { willReadFrequently: true })!,
      b = this.cv2.getContext('2d', { willReadFrequently: true })!;
    for (const g of [a, b]) {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, W, H);
      g.setTransform(PX, 0, 0, PX, m - px, m - pz);
      g.fillStyle = '#000';
    }
    const cx0 = Math.max(0, Math.floor((px - m) / PX / CELL)),
      cx1 = Math.min(NC - 1, Math.floor((px + w + m) / PX / CELL)),
      cz0 = Math.max(0, Math.floor((pz - m) / PX / CELL)),
      cz1 = Math.min(NC - 1, Math.floor((pz + h + m) / PX / CELL));
    const seen = new Set<number>();
    for (let j = cz0; j <= cz1; j++)
      for (let i = cx0; i <= cx1; i++)
        for (const id of this.cells[j * NC + i]!) {
          if (seen.has(id)) continue;
          seen.add(id);
          const p = this.world.pieces[id];
          if (p && this.casts(p)) this.stamp(a, b, p);
        }
    const da = a.getImageData(0, 0, W, H).data,
      db = b.getImageData(0, 0, W, H).data;
    // Weichzeichnen: Schatten schmal (3×3), Umgebung breit (Radius 3)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const o = ((y + m) * W + x + m) * 4;
        const s = (da[o]! * 4 + (da[o - 4]! + da[o + 4]! + da[o - W * 4]! + da[o + W * 4]!) * 2 + da[o - 4 - W * 4]! + da[o + 4 - W * 4]! + da[o - 4 + W * 4]! + da[o + 4 + W * 4]!) / 16;
        const e = W * 4;
        const v = (db[o]! * 2 + db[o - 8]! + db[o + 8]! + db[o - e * 2]! + db[o + e * 2]! + db[o - 4 - e]! + db[o + 4 + e]! + db[o + 4 - e]! + db[o - 4 + e]!) / 10;
        const q = ((pz + y) * N + px + x) * 2;
        this.rg[q] = s;
        this.rg[q + 1] = v;
      }
  }

  private stamp(a: CanvasRenderingContext2D, b: CanvasRenderingContext2D, p: Piece): void {
    const kx = this.kx,
      kz = this.kz;
    const disc = (g: CanvasRenderingContext2D, x: number, z: number, r: number): void => {
      g.beginPath();
      g.arc(x, z, r, 0, 6.2832);
      g.fill();
    };
    if (p.kind === Kind.Tree) {
      const h = p.hy * 2 - 0.5;
      a.lineWidth = 0.6;
      a.beginPath();
      a.moveTo(p.x, p.z);
      a.lineTo(p.x + kx * h * 0.6, p.z + kz * h * 0.6);
      a.stroke();
      const pine = p.style === 1 || p.style === 3;
      if (pine) for (let i = 0; i < 6; i++) disc(a, p.x + kx * h * (0.24 + i * 0.13), p.z + kz * h * (0.24 + i * 0.13), h * 0.27 * (1 - i * 0.16));
      else {
        disc(a, p.x + kx * h * 0.66, p.z + kz * h * 0.66, h * (p.style === 4 ? 0.2 : 0.29));
        disc(a, p.x + kx * h * 0.56 + 1.2, p.z + kz * h * 0.56 - 0.9, h * 0.2);
        disc(a, p.x + kx * h * 0.8 - 0.8, p.z + kz * h * 0.8 + 0.9, h * 0.18);
      }
      b.globalAlpha = 0.4;
      disc(b, p.x, p.z, h * 0.2);
      b.globalAlpha = 0.7;
      disc(b, p.x, p.z, 0.8);
      b.globalAlpha = 1;
      return;
    }
    const g = this.terrain.height(p.x, p.z);
    const lo = Math.max(0, p.y - p.hy - g),
      hi = p.y + p.hy - g;
    if (hi < 0.15) return;
    const round = p.kind === Kind.Bush || p.kind === Kind.Rock || p.kind === Kind.Crystal;
    const s = round ? 0.8 : 1;
    const pts: [number, number][] = [];
    for (const t of [lo, hi])
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) pts.push([p.x + sx * p.hx * s + kx * t, p.z + sz * p.hz * s + kz * t]);
    a.beginPath();
    hull(pts).forEach(([x, z], i) => (i ? a.lineTo(x, z) : a.moveTo(x, z)));
    a.closePath();
    a.fill();
    if (lo < 1.2) {
      b.globalAlpha = p.kind === Kind.Fence ? 0.35 : 0.85;
      b.fillRect(p.x - p.hx - 0.3, p.z - p.hz - 0.3, p.hx * 2 + 0.6, p.hz * 2 + 0.6);
      b.globalAlpha = 1;
    }
  }

  /** Straßen (seitliche Lage, Abdeckung, Längsmuster) und Plätze eintragen */
  private paintGround(content: WorldContent): void {
    const P = this.paint;
    const s = PN / MAP_SIZE;
    const REACH = 5.2;
    const best = new Float32Array(PN * PN).fill(99);
    const lines: Street[] = ROADS.map((r) => ({ pts: r.map(([x, z]) => [x, z] as [number, number]), hw: 3.4 }));
    for (const p of POIS) for (const st of TOWN[p.kind]?.streets ?? []) lines.push({ hw: st.hw, pts: st.pts.map(([x, z]) => [x + p.x, z + p.z]) });
    for (const l of lines) {
      let run = 0;
      for (let i = 0; i < l.pts.length - 1; i++) {
        const [ax, az] = l.pts[i]!,
          [bx, bz] = l.pts[i + 1]!;
        const L = Math.hypot(bx - ax, bz - az),
          dx = (bx - ax) / L,
          dz = (bz - az) / L;
        const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - 6) * s)),
          x1 = Math.min(PN - 1, Math.ceil((Math.max(ax, bx) + 6) * s)),
          z0 = Math.max(0, Math.floor((Math.min(az, bz) - 6) * s)),
          z1 = Math.min(PN - 1, Math.ceil((Math.max(az, bz) + 6) * s));
        for (let z = z0; z <= z1; z++)
          for (let x = x0; x <= x1; x++) {
            const wx = (x + 0.5) / s - ax,
              wz = (z + 0.5) / s - az;
            let t = wx * dx + wz * dz;
            const lat = (wx * dz - wz * dx) * (3.4 / l.hw);
            const over = t < 0 ? -t : t > L ? t - L : 0;
            t = Math.max(0, Math.min(L, t));
            const d = over ? Math.hypot(lat, over) : Math.abs(lat);
            if (d > REACH) continue;
            const o = z * PN + x;
            // Kreuzungen: Nähe zweier Straßen → Mittelstreifen aus (Längsmuster 0)
            const cross = best[o]! < REACH * 0.9 && Math.abs(best[o]! - d) < 90 && P[o * 4 + 1]! > 60;
            if (d < best[o]!) {
              best[o] = d;
              P[o * 4] = 127.5 + (lat / REACH) * 127;
              P[o * 4 + 1] = Math.round((1 - d / REACH) * 255);
            }
            const ph = ((run + t) % 10) / 10;
            P[o * 4 + 2] = cross ? 0 : Math.round((1 - Math.abs(ph * 2 - 1)) * 255);
          }
        run += L;
      }
    }
    const rect = (x0: number, z0: number, x1: number, z1: number, soft = 1): void => {
      for (let z = Math.max(0, Math.floor((z0 - soft) * s)); z <= Math.min(PN - 1, Math.ceil((z1 + soft) * s)); z++)
        for (let x = Math.max(0, Math.floor((x0 - soft) * s)); x <= Math.min(PN - 1, Math.ceil((x1 + soft) * s)); x++) {
          const wx = (x + 0.5) / s,
            wz = (z + 0.5) / s;
          const ox = Math.max(x0 - wx, wx - x1, 0),
            oz = Math.max(z0 - wz, wz - z1, 0);
          const v = 1 - Math.hypot(ox, oz) / soft;
          const o = (z * PN + x) * 4 + 3;
          if (v > 0) P[o] = Math.max(P[o]!, v * 255);
        }
    };
    for (const p of POIS) {
      const t = TOWN[p.kind];
      if (!t) continue;
      for (const [a, b, c, d] of t.plazas) rect(p.x + a, p.z + b, p.x + c, p.z + d);
      // Gehwege links und rechts der Ortsstraßen
      if (p.kind === 'city' || p.kind === 'harbor')
        for (const st of t.streets)
          for (let i = 0; i < st.pts.length - 1; i++) {
            const [ax, az] = st.pts[i]!,
              [bx, bz] = st.pts[i + 1]!;
            const w = st.hw + 2.2;
            rect(p.x + Math.min(ax, bx) - (ax === bx ? w : 0), p.z + Math.min(az, bz) - (az === bz ? w : 0), p.x + Math.max(ax, bx) + (ax === bx ? w : 0), p.z + Math.max(az, bz) + (az === bz ? w : 0));
          }
    }
    // Traufstreifen und Weg vor jeder Haustür
    for (const b of content.buildings) {
      const odd = (b.rot & 1) === 1;
      const hx = (odd ? b.d : b.w) / 2 + 0.7,
        hz = (odd ? b.w : b.d) / 2 + 0.7;
      rect(b.x - hx, b.z - hz, b.x + hx, b.z + hz, 0.8);
      const [fx, fz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][b.rot & 3]! as [number, number];
      const near = (odd ? hx : hz) - 0.5,
        far = near + 5.5;
      const x0 = b.x + fx * near - Math.abs(fz) * 1.1,
        x1 = b.x + fx * far + Math.abs(fz) * 1.1,
        z0 = b.z + fz * near - Math.abs(fx) * 1.1,
        z1 = b.z + fz * far + Math.abs(fx) * 1.1;
      rect(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), 0.8);
    }
  }

  /** Kein Gras: Gebäude, Straßen, Plätze */
  blocked(x: number, z: number): boolean {
    const px = Math.floor(x * PX),
      pz = Math.floor(z * PX);
    if (px < 0 || pz < 0 || px >= N || pz >= N) return true;
    if (this.rg[(pz * N + px) * 2 + 1]! < 70) return true;
    const s = PN / MAP_SIZE;
    const o = (Math.min(PN - 1, Math.floor(z * s)) * PN + Math.min(PN - 1, Math.floor(x * s))) * 4;
    return this.paint[o + 1]! > 70 || this.paint[o + 3]! > 90;
  }

  /** Sonnenanteil an einer Stelle (0 … 1), für Figuren und Gras */
  light(x: number, z: number): number {
    const px = Math.floor(x * PX),
      pz = Math.floor(z * PX);
    if (px < 0 || pz < 0 || px >= N || pz >= N) return 1;
    return this.rg[(pz * N + px) * 2]! / 255;
  }

  /** Zerstörte Teile: betroffene Kacheln vormerken */
  changed(ids: number[]): void {
    for (const id of ids) {
      const p = this.world.pieces[id];
      if (!p || p.alive || isBuilt(p.kind) || p.kind === Kind.Glass) continue;
      const h = p.hy * 2 + 6;
      const c = (v: number): number => Math.max(0, Math.min(NC - 1, Math.floor(v / CELL)));
      const x0 = c(Math.min(p.x - p.hx - 4, p.x - p.hx - 4 + this.kx * h)),
        x1 = c(Math.max(p.x + p.hx + 4, p.x + p.hx + 4 + this.kx * h)),
        z0 = c(Math.min(p.z - p.hz - 4, p.z - p.hz - 4 + this.kz * h)),
        z1 = c(Math.max(p.z + p.hz + 4, p.z + p.hz + 4 + this.kz * h));
      for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) this.dirty.add(j * NC + i);
    }
  }

  /** Je Bild höchstens eine Kachel auffrischen (nächste zur Kamera zuerst) */
  update(dt: number, cam: THREE.Vector3): void {
    this.wait -= dt;
    if (!this.dirty.size || this.wait > 0) return;
    this.wait = 0.12;
    let best = -1,
      bd = Infinity;
    for (const c of this.dirty) {
      const d = ((c % NC) * CELL + 16 - cam.x) ** 2 + (Math.floor(c / NC) * CELL + 16 - cam.z) ** 2;
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    this.dirty.delete(best);
    const px = Math.floor((best % NC) * CELL * PX),
      pz = Math.floor(Math.floor(best / NC) * CELL * PX);
    const w = Math.min(N - px, Math.ceil(CELL * PX) + 1),
      h = Math.min(N - pz, Math.ceil(CELL * PX) + 1);
    this.bake(px, pz, w, h);
    if (bd > 420 * 420) return;
    const part = new Uint8Array(w * h * 2);
    for (let y = 0; y < h; y++) part.set(this.rg.subarray(((pz + y) * N + px) * 2, ((pz + y) * N + px + w) * 2), y * w * 2);
    const t = new THREE.DataTexture(part, w, h, THREE.RGFormat);
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    this.gl.copyTextureToTexture(t, this.tex, null, new THREE.Vector2(px, pz));
    t.dispose();
  }

  dispose(): void {
    this.tex.dispose();
    shadeUniforms.uPaint.value.dispose();
    shadeUniforms.uShade.value = white(2, [255, 255]);
    shadeUniforms.uPaint.value = white(4, [0, 0, 0, 0]);
  }
}

function hull(p: [number, number][]): [number, number][] {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const c = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [],
    up: [number, number][] = [];
  for (const q of p) {
    while (lo.length > 1 && c(lo[lo.length - 2]!, lo[lo.length - 1]!, q) <= 0) lo.pop();
    lo.push(q);
  }
  for (const q of [...p].reverse()) {
    while (up.length > 1 && c(up[up.length - 2]!, up[up.length - 1]!, q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
