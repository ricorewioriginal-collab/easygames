// Stilisierte Bäume (im Code erzeugt): Laubbäume mit runden, buschigen Kronen und Tannen mit gezackten Etagen.
// Höhe 10 m, Fuß bei y = 0 – gleiche Maße wie die übrigen Baum-Modelle (structures.ts skaliert per Instanz).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { NatureModel } from './nature';
import { leafMaterial } from './surfaces';

function hash(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
const lin = (hex: number): THREE.Color => new THREE.Color(hex);

function paint(g: THREE.BufferGeometry, f: (p: THREE.Vector3, n: THREE.Vector3) => THREE.Color): THREE.BufferGeometry {
  const p = g.attributes.position as THREE.BufferAttribute,
    n = g.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  const v = new THREE.Vector3(),
    nn = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    nn.fromBufferAttribute(n, i);
    f(v, nn).toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function clean(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(ng.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') ng.deleteAttribute(k);
  return ng;
}

function trunk(h: number, r0: number, r1: number, col: THREE.Color, bend = 0, lo = false): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r1, r0, h, lo ? 5 : 9, lo ? 1 : 5, true).translate(0, h / 2, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + Math.sin((y / h) * Math.PI) * bend);
  }
  g.computeVertexNormals();
  return paint(g, (pp) => col.clone().multiplyScalar(0.75 + (pp.y / h) * 0.35));
}

function branch(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r: number, col: THREE.Color): THREE.BufferGeometry {
  const a = new THREE.Vector3(x0, y0, z0),
    b = new THREE.Vector3(x1, y1, z1);
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r * 0.55, r, len, 7).translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate(x0, y0, z0);
  return paint(g, () => col.clone().multiplyScalar(0.85));
}

/** Laubkarten: kleine Blattbüschel mit Kugelnormalen – ergibt volle, weiche Kronen bei wenigen Dreiecken */
interface Cards {
  pos: number[];
  nor: number[];
  uv: number[];
  col: number[];
}
const newCards = (): Cards => ({ pos: [], nor: [], uv: [], col: [] });
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

function card(c: Cards, at: THREE.Vector3, right: THREE.Vector3, up: THREE.Vector3, n: THREE.Vector3, c0: THREE.Color, c1: THREE.Color): void {
  const q = [at.clone().sub(right).sub(up), at.clone().add(right).sub(up), at.clone().add(right).add(up), at.clone().sub(right).add(up)];
  const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (const i of [0, 1, 2, 0, 2, 3]) {
    c.pos.push(q[i]!.x, q[i]!.y, q[i]!.z);
    c.nor.push(n.x, n.y, n.z);
    c.uv.push(uv[i]![0]!, uv[i]![1]!);
    (i < 2 ? c0 : c1).toArray(c.col, c.col.length);
  }
}

function finish(core: THREE.BufferGeometry[], c: Cards): THREE.BufferGeometry {
  const a = mergeGeometries(core.map(clean), false)!;
  a.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(a.attributes.position!.count * 2), 2));
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3));
  b.setAttribute('normal', new THREE.Float32BufferAttribute(c.nor, 3));
  b.setAttribute('color', new THREE.Float32BufferAttribute(c.col, 3));
  b.setAttribute('uv', new THREE.Float32BufferAttribute(c.uv, 2));
  return mergeGeometries([a, b], true)!;
}

function broadleaf(seed: number, dark: THREE.Color, light: THREE.Color, bark: THREE.Color, lo = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [trunk(5.4, 0.42, 0.2, bark, 0.16, lo)];
  const crowns: [number, number, number, number][] = [
    [0, 6.6, 0, 2.5],
    [2, 5.7, 0.8, 1.75],
    [-1.9, 5.9, -0.7, 1.85],
    [0.4, 5.6, -2, 1.7],
    [-0.7, 5.5, 1.9, 1.7],
    [0.5, 8.3, 0.3, 1.75],
    [-1.2, 7.6, 1, 1.4],
  ];
  // Wurzelanlauf und Äste
  if (!lo) for (let k = 0; k < 4; k++) parts.push(branch(Math.cos(k * 1.7) * 0.75, -0.1, Math.sin(k * 1.7) * 0.75, 0, 1.1, 0, 0.16, bark));
  if (!lo) for (const [x, , z] of crowns.slice(1, 5)) parts.push(branch(0, 3.3, 0, x * 0.8, 5.3, z * 0.8, 0.17, bark));
  const c = newCards();
  const mid = V(0, 6.4, 0);
  crowns.forEach(([x, y, z, r], bi) => {
    // dunkler Kern verhindert Durchsicht
    const g = mergeVertices(new THREE.IcosahedronGeometry(r * (lo ? 0.95 : 0.78), lo ? 0 : 1).deleteAttribute('normal').deleteAttribute('uv')).scale(1, 0.85, 1).translate(x, y, z);
    g.computeVertexNormals();
    parts.push(paint(g, () => dark.clone().multiplyScalar(0.7)));
    const n = Math.round((lo ? 4.5 : 15) * r);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        ph = Math.acos(1 - 2 * t),
        th = i * 2.399963 + seed + bi;
      const d = V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      const j = hash(i, bi, seed);
      const at = V(x + d.x * r * (0.86 + j * 0.2), y + d.y * r * 0.84, z + d.z * r * (0.86 + j * 0.2));
      const nn = d.clone().multiplyScalar(0.6).add(at.clone().sub(mid).normalize().multiplyScalar(0.6)).normalize();
      // Karte tangential, leicht verkippt
      const face = d.clone().add(V(hash(i, 1, bi) - 0.5, hash(i, 2, bi) - 0.2, hash(i, 3, bi) - 0.5).multiplyScalar(1.1)).normalize();
      const rt = V(0, 1, 0).cross(face);
      if (rt.lengthSq() < 0.01) rt.set(1, 0, 0);
      rt.normalize();
      const up = face.clone().cross(rt).normalize();
      const a = j * 6.28;
      const s = (0.95 + hash(i, 4, bi) * 0.4) * (lo ? 1.7 : 1);
      const r2 = rt.clone().multiplyScalar(Math.cos(a) * s).add(up.clone().multiplyScalar(Math.sin(a) * s));
      const u2 = up.clone().multiplyScalar(Math.cos(a) * s).add(rt.clone().multiplyScalar(-Math.sin(a) * s));
      const lit = THREE.MathUtils.clamp((at.y - 4) / 6, 0, 1) * 0.6 + Math.max(0, d.y) * 0.4;
      const cc = dark.clone().lerp(light, lit).multiplyScalar(0.88 + j * 0.3);
      card(c, at, r2, u2, nn, cc.clone().multiplyScalar(0.92), cc);
    }
  });
  return finish(parts, c);
}

function pine(seed: number, dark: THREE.Color, light: THREE.Color, bark: THREE.Color, snow: boolean, lo = false): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [trunk(9.2, 0.32, 0.06, bark, 0, lo)];
  const c = newCards();
  const tiers = lo ? 5 : 8;
  const white = new THREE.Color(0.86, 0.92, 1);
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const y = 1.9 + f * 7;
    const L = 2.75 * (1 - f * 0.86);
    // dunkler Kern je Etage
    const core = new THREE.ConeGeometry(L * 0.62, 1.7 - f * 0.6, 9, 1, true).translate(0, y + 0.45, 0);
    parts.push(paint(core, () => dark.clone().multiplyScalar(0.75)));
    const n = Math.round((lo ? 7 : 11) - f * (lo ? 3 : 5));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * 0.7 + hash(i, t, seed) * 0.3;
      const out = V(Math.cos(a), 0, Math.sin(a));
      const side = V(-Math.sin(a), 0, Math.cos(a));
      const droop = 0.42 + hash(t, i, seed) * 0.22;
      const dir = out.clone().setY(-droop).normalize();
      const len = L * (0.92 + hash(i, t, 3) * 0.2);
      const at = V(0, y + 0.55, 0).add(dir.clone().multiplyScalar(len * 0.55));
      const nn = out.clone().multiplyScalar(0.55).add(V(0, 0.85, 0)).normalize();
      const base = dark.clone().lerp(light, 0.25 + f * 0.4),
        tip = light.clone().lerp(dark, 0.15 - f * 0.1);
      if (snow) tip.lerp(white, 0.85), base.lerp(white, 0.35);
      const w = len * (lo ? 0.6 : 0.42);
      // zwei gekreuzte Lagen je Ast geben Volumen
      card(c, at, side.clone().multiplyScalar(w), dir.clone().multiplyScalar(len * 0.55), nn, base, tip);
      if (!lo && i % 2 === 0) card(c, at.clone().add(V(0, 0.1, 0)), side.clone().multiplyScalar(w * 0.45).add(V(0, w * 0.75, 0)), dir.clone().multiplyScalar(len * 0.5), nn, base, tip);
    }
  }
  return finish(parts, c);
}

/** Blattbüschel bzw. Nadelzweig auf eine Leinwand gemalt */
function leafTexture(kind: 'leaf' | 'needle'): THREE.Texture {
  const n = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const g = cv.getContext('2d')!;
  if (kind === 'leaf') {
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399963,
        r = Math.sqrt(i / 46) * 47;
      const x = 64 + Math.cos(a) * r,
        y = 64 + Math.sin(a) * r;
      const v = Math.round(175 + hash(i, 1, 9) * 80 - (r < 26 ? 25 : 0));
      g.save();
      g.translate(x, y);
      g.rotate(a + (hash(i, 2, 9) - 0.5) * 1.6);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.moveTo(-13, 0);
      g.quadraticCurveTo(0, -11, 15, 0);
      g.quadraticCurveTo(0, 11, -13, 0);
      g.fill();
      g.strokeStyle = `rgba(0,0,0,.16)`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-11, 0);
      g.lineTo(12, 0);
      g.stroke();
      g.restore();
    }
  } else {
    // Zweig: unten Ansatz, oben Spitze; Seitentriebe mit dichten Nadeln
    g.lineCap = 'round';
    for (let k = 0; k < 13; k++) {
      const y = 122 - k * 8.6;
      const w = (k < 2 ? 34 + k * 12 : 58 * (1 - (k - 2) / 11.5)) * 1;
      for (const s of [-1, 1])
        for (let j = 0; j < 9; j++) {
          const t = j / 8;
          const v = Math.round(150 + t * 90 + hash(k, j, s) * 14);
          g.strokeStyle = `rgb(${v},${v},${v})`;
          g.lineWidth = 5.4 - t * 2;
          g.beginPath();
          const x0 = 64 + s * w * t * 0.85,
            y0 = y - w * t * 0.42;
          g.moveTo(x0, y0 + 3);
          g.lineTo(x0 + s * 8, y0 - 7);
          g.stroke();
        }
    }
  }
  // Farbe in die durchsichtigen Ränder ziehen (keine dunklen Säume)
  const img = g.getImageData(0, 0, n, n);
  for (let i = 0; i < img.data.length; i += 4) if (img.data[i + 3]! < 40) img.data[i] = img.data[i + 1] = img.data[i + 2] = 200;
  const t = new THREE.DataTexture(new Uint8Array(img.data.buffer.slice(0)), n, n, THREE.RGBAFormat);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 2;
  t.needsUpdate = true;
  return t;
}

let cache: Record<string, NatureModel> | null = null;

/** Stilisierte Ersatzmodelle für tree0…tree3 (tree4 = Palme bleibt). */
export function stylizedTrees(): Record<string, NatureModel> {
  if (cache) return cache;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  const leafM = (k: 'leaf' | 'needle'): THREE.MeshStandardMaterial => leafMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, map: leafTexture(k), roughness: 0.9, alphaTest: 0.5 }));
  const leaf = leafM('leaf'),
    needle = leafM('needle');
  const bark = lin(0x5a3a22),
    birch = lin(0xb8ad98);
  const make = (g: THREE.BufferGeometry, lm: THREE.Material): NatureModel => {
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return { geo: g, mats: [mat, lm] };
  };
  const C = (r: number, g: number, b: number): THREE.Color => new THREE.Color(r, g, b);
  cache = {};
  for (const lo of [false, true]) {
    const k = lo ? 'f' : '';
    cache[`tree0${k}`] = make(broadleaf(1, C(0.045, 0.17, 0.02), C(0.36, 0.66, 0.07), bark, lo), leaf);
    cache[`tree1${k}`] = make(pine(2, C(0.018, 0.1, 0.05), C(0.1, 0.36, 0.12), bark, false, lo), needle);
    cache[`tree2${k}`] = make(broadleaf(5, C(0.13, 0.2, 0.02), C(0.66, 0.66, 0.08), birch, lo), leaf);
    cache[`tree3${k}`] = make(pine(4, C(0.02, 0.1, 0.07), C(0.08, 0.28, 0.14), bark, true, lo), needle);
  }
  return cache;
}
