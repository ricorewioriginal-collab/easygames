// Stilisierte Bäume (im Code erzeugt): Laubbäume mit runden, buschigen Kronen und Tannen mit gezackten Etagen.
// Höhe 10 m, Fuß bei y = 0 – gleiche Maße wie die übrigen Baum-Modelle (structures.ts skaliert per Instanz).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { NatureModel } from './nature';

function hash(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number, z: number): number {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z);
  const fx = x - ix,
    fy = y - iy,
    fz = z - iz;
  const u = (t: number): number => t * t * (3 - 2 * t);
  let v = 0;
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++) {
        const w = (a ? u(fx) : 1 - u(fx)) * (b ? u(fy) : 1 - u(fy)) * (c ? u(fz) : 1 - u(fz));
        v += w * hash(ix + a, iy + b, iz + c);
      }
  return v;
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

/** Buschiger Kronen-Klumpen: verbeulte Kugel mit weichen, nach außen zeigenden Normalen */
function blob(cx: number, cy: number, cz: number, r: number, seed: number, dark: THREE.Color, light: THREE.Color, top: number): THREE.BufferGeometry {
  const ico = new THREE.IcosahedronGeometry(r, 4);
  ico.deleteAttribute('normal');
  ico.deleteAttribute('uv');
  const g = mergeVertices(ico); // gemeinsame Ecken → weiche Normalen
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = v.clone().normalize();
    const k = 1 + (noise(d.x * 2.3 + seed, d.y * 2.3, d.z * 2.3) - 0.5) * 0.45 + (noise(d.x * 6 + seed, d.y * 6, d.z * 6) - 0.5) * 0.18;
    v.copy(d).multiplyScalar(r * k);
    v.y *= 0.82;
    p.setXYZ(i, v.x + cx, v.y + cy, v.z + cz);
  }
  g.computeVertexNormals();
  // Normalen weich zur Kugelform hin mischen (wirkt wie gemaltes Laub)
  const n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(p, i).sub(new THREE.Vector3(cx, cy, cz)).normalize();
    const nx = n.getX(i) * 0.4 + v.x * 0.6,
      ny = n.getY(i) * 0.4 + v.y * 0.6,
      nz = n.getZ(i) * 0.4 + v.z * 0.6;
    const l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(i, nx / l, ny / l, nz / l);
  }
  return paint(g, (pp, nn) => {
    const t = THREE.MathUtils.clamp((pp.y - (top - 5)) / 5, 0, 1) * 0.55 + Math.max(0, nn.y) * 0.45;
    const c = dark.clone().lerp(light, t);
    return c.multiplyScalar(0.9 + noise(pp.x * 1.3, pp.y * 1.3, pp.z * 1.3) * 0.25);
  });
}

function trunk(h: number, r0: number, r1: number, col: THREE.Color, bend = 0): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r1, r0, h, 10, 6, false).translate(0, h / 2, 0);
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

function broadleaf(seed: number, dark: THREE.Color, light: THREE.Color, bark: THREE.Color): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [trunk(4.6, 0.46, 0.28, bark, 0.12)];
  const crowns: [number, number, number, number][] = [
    [0, 6.5, 0, 2.9],
    [1.9, 5.6, 0.7, 2.1],
    [-1.8, 5.8, -0.6, 2.2],
    [0.4, 5.5, -1.9, 2.0],
    [-0.6, 5.4, 1.8, 2.0],
    [0.5, 8.0, 0.3, 2.0],
    [-1.2, 7.4, 1.0, 1.6],
  ];
  for (const [x, , z] of crowns.slice(1, 5)) parts.push(branch(0, 3.8, 0, x * 0.75, 5.2, z * 0.75, 0.16, bark));
  crowns.forEach(([x, y, z, r], i) => parts.push(blob(x, y, z, r, seed + i * 3.1, dark, light, 10)));
  return mergeGeometries(parts.map(clean), false)!;
}

function pine(seed: number, dark: THREE.Color, light: THREE.Color, bark: THREE.Color, snow: boolean): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [trunk(3.2, 0.32, 0.2, bark)];
  const tiers = 5;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const r = 2.7 - f * 1.9,
      h = 2.6 - f * 0.9,
      y = 2.0 + t * 1.5;
    const g = new THREE.ConeGeometry(r, h, 14, 2, true).translate(0, y + h / 2, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const py = p.getY(i) - y;
      if (py < 0.05) {
        // gezackter, leicht hängender Rand
        const a = Math.atan2(p.getZ(i), p.getX(i));
        const k = 1 + (Math.round(((a + Math.PI) / (Math.PI * 2)) * 14) % 2 ? 0.16 : -0.06) + (hash(a, t, seed) - 0.5) * 0.12;
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
        p.setY(i, p.getY(i) - (k - 1) * 1.2);
      }
    }
    g.computeVertexNormals();
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < n.count; i++) n.setY(i, Math.max(n.getY(i), 0.45));
    g.normalizeNormals();
    paint(g, (pp, nn) => {
      const k = THREE.MathUtils.clamp((pp.y - y) / h, 0, 1);
      const c = dark.clone().lerp(light, k * 0.7 + f * 0.3);
      if (snow && nn.y > 0.55 && k > 0.15) c.lerp(new THREE.Color(0.92, 0.95, 1), 0.75);
      return c;
    });
    // Unterseite der Etage (dunkel) gegen Durchsicht
    const under = new THREE.CircleGeometry(r * 0.95, 14).rotateX(Math.PI / 2).translate(0, y + 0.02, 0);
    paint(under, () => dark.clone().multiplyScalar(0.55));
    parts.push(g, under);
  }
  return mergeGeometries(parts.map(clean), false)!;
}

let cache: Record<string, NatureModel> | null = null;

/** Stilisierte Ersatzmodelle für tree0…tree3 (tree4 = Palme bleibt). */
export function stylizedTrees(): Record<string, NatureModel> {
  if (cache) return cache;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  const bark = lin(0x5a3a22),
    birch = lin(0xb8ad98);
  const make = (g: THREE.BufferGeometry): NatureModel => {
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.clearGroups();
    g.addGroup(0, g.attributes.position!.count, 0); // Material-Liste braucht eine Gruppe
    return { geo: g, mats: [mat] };
  };
  cache = {
    tree0: make(broadleaf(1, new THREE.Color(0.03, 0.13, 0.02), new THREE.Color(0.22, 0.5, 0.05), bark)),
    tree1: make(pine(2, new THREE.Color(0.012, 0.07, 0.03), new THREE.Color(0.06, 0.26, 0.08), bark, false)),
    tree2: make(broadleaf(5, new THREE.Color(0.08, 0.17, 0.02), new THREE.Color(0.42, 0.58, 0.06), birch)),
    tree3: make(pine(4, new THREE.Color(0.012, 0.07, 0.04), new THREE.Color(0.05, 0.22, 0.09), bark, true)),
  };
  return cache;
}
