import * as THREE from 'three';
import type { Board } from '@shared/board/types';
import { hillHeight, landDist } from '@shared/board/build';
import { Rng } from '@shared/rng';

/** Farbwelt des Geländes */
export interface Ground {
  low: number; high: number; steep: number; shore: number; path: number; edge: number;
  /** Höhe des Rands über dem Wasser, Breite des Strands */
  beach: number;
}
export const GROUND: Record<string, Ground> = {
  wurzelwild: { low: 0x79c53c, high: 0x4fa636, steep: 0x9b7a4c, shore: 0xd9c27a, path: 0xe3c07c, edge: 0xb98d4e, beach: 3 },
  funkinsel: { low: 0x7fd04e, high: 0x6d5a57, steep: 0x7a5648, shore: 0xffe6a6, path: 0xfff0c0, edge: 0xd9a860, beach: 7 },
  prismara: { low: 0xeaf3ff, high: 0xffffff, steep: 0x8fa9d6, shore: 0xb8d4f5, path: 0xb9cdf0, edge: 0x7f9bd0, beach: 3 },
  paradox: { low: 0x8a80c8, high: 0x8a80c8, steep: 0x8a80c8, shore: 0x8a80c8, path: 0x3f3a6b, edge: 0xf4eaff, beach: 2 },
  carnival: { low: 0xf7dcb4, high: 0xf0b98a, steep: 0xb9785a, shore: 0xf3cf9c, path: 0xd9476c, edge: 0xfff6e2, beach: 2 },
};
const smooth = (a: number, b: number, x: number): number => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const hash = (x: number, y: number): number => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

/** Abstand zum Weg und Höhe des nächsten Wegpunkts */
export class Paths {
  private segs: Array<[number, number, number, number, number, number]> = [];
  constructor(private readonly b: Board) {
    for (const n of b.nodes) for (const m of n.next) { const q = b.nodes[m]!; this.segs.push([n.x, n.z, n.y, q.x, q.z, q.y]); }
  }
  at(x: number, z: number): { d: number; y: number } {
    let d = 1e9, y = 0;
    for (const [ax, az, ay, bx, bz, by] of this.segs) {
      const dx = bx - ax, dz = bz - az, k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      const q = Math.hypot(x - ax - dx * k, z - az - dz * k);
      if (q < d) { d = q; y = ay + (by - ay) * k; }
    }
    // unter jedem Feld eben
    for (const n of this.b.nodes) { const q = Math.hypot(n.x - x, n.z - z); if (q < 1.9) { const k = 1 - smooth(1.25, 1.9, q); y += (n.y - 0.03 - y) * k; } }
    return { d, y };
  }
}
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly mask: THREE.DataTexture;
  readonly size = 104;
  readonly paths: Paths;
  private N = 208;
  private H: Float32Array;
  constructor(readonly b: Board, g: Ground, rough = 0.5, paint?: (x: number, z: number, c: THREE.Color, d: number) => void, flat = false) {
    this.paths = new Paths(b);
    const N = this.N, S = this.size, V = N + 1;
    this.H = new Float32Array(V * V);
    const D = new Float32Array(V * V), L = new Float32Array(V * V);
    const at = (i: number): number => (i / N - 0.5) * S;
    for (let j = 0; j < V; j++)
      for (let i = 0; i < V; i++) {
        const x = at(i), z = at(j), k = j * V + i;
        const p = this.paths.at(x, z);
        const wob = (noise(x * 0.13 + 9, z * 0.13) - 0.5) * 6;
        const land = Math.max(landDist(b.def, x, z) + wob, 4.6 - p.d);
        D[k] = p.d; L[k] = land;
        const off = smooth(1.3, 4.5, p.d);
        let y = hillHeight(b.def, x, z) + off * ((noise(x * 0.16, z * 0.16) - 0.45) * rough * 2 + (noise(x * 0.5, z * 0.5) - 0.5) * rough * 0.5);
        y = y * off + p.y * (1 - off);
        // zum Rand hin ins Wasser
        const s = flat ? 1 : Math.max(smooth(-2.5, g.beach, land), 1 - smooth(2, 5, p.d));
        this.H[k] = -3.2 + (y + 3.2) * (0.0 + s) - (1 - s) * 0.4;
      }
    const pos = new Float32Array(V * V * 3), col = new Float32Array(V * V * 3), idx: number[] = [];
    const C = { low: new THREE.Color(g.low), high: new THREE.Color(g.high), steep: new THREE.Color(g.steep), shore: new THREE.Color(g.shore), path: new THREE.Color(g.path), edge: new THREE.Color(g.edge) };
    const c = new THREE.Color();
    const maxH = Math.max(3, ...b.def.hills.map((h) => h.h));
    for (let j = 0; j < V; j++)
      for (let i = 0; i < V; i++) {
        const k = j * V + i, x = at(i), z = at(j), y = this.H[k]!;
        pos.set([x, y, z], k * 3);
        const h = (a: number, q: number): number => this.H[Math.min(N, Math.max(0, q)) * V + Math.min(N, Math.max(0, a))]!;
        const slope = Math.hypot(h(i + 1, j) - h(i - 1, j), h(i, j + 1) - h(i, j - 1)) / ((2 * S) / N);
        const n = noise(x * 0.35, z * 0.35);
        c.copy(C.low).lerp(C.high, smooth(0.15, 0.9, y / maxH) * 0.85 + (n - 0.5) * 0.25);
        c.offsetHSL(0, 0, (noise(x * 1.1, z * 1.1) - 0.5) * 0.035);
        c.lerp(C.steep, smooth(0.75, 1.25, slope));
        c.lerp(C.shore, 1 - smooth(1.2, g.beach + 0.6, L[k]! + (n - 0.5) * 2));
        paint?.(x, z, c, D[k]!);
        const e = D[k]! + (n - 0.5) * 0.35;
        c.lerp(C.edge, smooth(1.55, 1.25, e) * 0.75);
        c.lerp(C.path, smooth(1.28, 1.0, e));
        c.toArray(col, k * 3);
        if (i < N && j < N) idx.push(k, k + V, k + 1, k + 1, k + V, k + V + 1);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
    // feine Körnung, damit große Flächen nicht nach Plastik aussehen
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nfloat hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.9+.12*nn(vW.xz*3.1)+.1*nn(vW.xz*9.);');
    };
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.receiveShadow = true;
    const M = 256, data = new Uint8Array(M * M * 4);
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) {
        const y = this.height(((i + 0.5) / M - 0.5) * S, ((j + 0.5) / M - 0.5) * S);
        const o = (j * M + i) * 4, d = Math.min(1, Math.max(0, (-0.35 - y) / 3));
        data[o] = data[o + 1] = data[o + 2] = d * 255; data[o + 3] = 255;
      }
    this.mask = new THREE.DataTexture(data, M, M, THREE.RGBAFormat);
    this.mask.magFilter = this.mask.minFilter = THREE.LinearFilter;
    this.mask.needsUpdate = true;
  }
  height(x: number, z: number): number {
    const N = this.N, V = N + 1, u = Math.min(N - 1e-3, Math.max(0, (x / this.size + 0.5) * N)), v = Math.min(N - 1e-3, Math.max(0, (z / this.size + 0.5) * N));
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, H = this.H;
    return (H[j * V + i]! * (1 - a) + H[j * V + i + 1]! * a) * (1 - b) + (H[(j + 1) * V + i]! * (1 - a) + H[(j + 1) * V + i + 1]! * a) * b;
  }
  slope(x: number, z: number): number {
    return Math.hypot(this.height(x + 0.5, z) - this.height(x - 0.5, z), this.height(x, z + 0.5) - this.height(x, z - 0.5));
  }
  /** Freie Stellen suchen: genug Abstand zum Weg, an Land, nicht zu steil. „front“ = Platz vor dem Weg Richtung Kamera freihalten. */
  scatter(rng: Rng, n: number, o: { gap: number; far?: number; land?: number; max?: number; steep?: number; front?: number; used?: Array<[number, number, number]>; r?: number; minY?: number; maxY?: number }): Array<[number, number, number]> {
    const out: Array<[number, number, number]> = [], used = o.used ?? [];
    for (let t = 0; t < n * 30 && out.length < n; t++) {
      const x = rng.float(-40, 40), z = rng.float(-40, 40), p = this.paths.at(x, z);
      if (p.d < o.gap || p.d > (o.far ?? 99)) continue;
      if (o.front && this.paths.at(x, z - o.front).d < o.front * 0.62) continue;
      const y = this.height(x, z), l = landDist(this.b.def, x, z);
      if (l < (o.land ?? 2.5) || y < (o.minY ?? -0.1) || y > (o.maxY ?? 99) || this.slope(x, z) > (o.steep ?? 0.9)) continue;
      const r = o.r ?? 1;
      if (used.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r)) continue;
      used.push([x, z, r]);
      out.push([x, y, z]);
    }
    return out;
  }
}
