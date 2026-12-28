// Pflanzen, Felsen und Kleinteile der Gebiete. Baumkronen bestehen aus vielen
// Blattkarten (Blattatlas in textures.js) um einen dunklen Kern: Die Normalen zeigen
// aus der Krone heraus, dadurch wirkt das Laub weich und voll. Jede Art hat eine
// nahe und eine ferne Stufe; ein Büschel ist immer eine einzige Zeichenoperation.
import { THREE } from './three.js';
import { Builder, matrix, lumpy, capsule, smoothNormals } from './geometry.js';
import { LEAF_CELLS, leafUV } from './textures.js';
import { createRng } from '../core/rng.js';
import { foliageMaterial, foliageDepthMaterial } from './materials.js';

const C = (c) => new THREE.Color(c);
export const shade = (c, f) => C(c).multiplyScalar(f).getHex();
export const mix = (a, b, t) => C(a).lerp(C(b), t).getHex();
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// Sammelt Vierecke mit eigener Normale, Farbe und Atlasfeld und hängt sie an einen Builder.
class Cards {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  // Mitte, Achsen (halbe Breite/Höhe), Normale, Farbe unten/oben (dürfen über 1 leuchten)
  quad(m, ax, ay, n, cell, c0, c1) {
    const P = [[-1, 1], [1, 1], [1, -1], [-1, 1], [1, -1], [-1, -1]];   // y = 1 ist oben, v läuft nach unten
    for (const [x, y] of P) {
      this.p.push(m.x + ax.x * x + ay.x * y, m.y + ax.y * x + ay.y * y, m.z + ax.z * x + ay.z * y);
      this.n.push(n.x, n.y, n.z);
      const c = y > 0 ? c1 : c0; this.c.push(c.r, c.g, c.b);
      const uv = leafUV(cell, (x + 1) / 2, (1 - y) / 2); this.u.push(uv[0], uv[1]);
    }
  }
  into(b) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
    b.parts.push(g);
  }
}

// Laubkugel: n Karten auf einer Kugelschale, unten dunkel, oben sonnig, dazu ein dunkler Kern
function crown(b, o) {
  const { x = 0, y = 0, z = 0, r = 1.5, sx = 1, sy = 0.85, sz = 1, n = 34, size = 0.62, cell = LEAF_CELLS.broad, color, top, seed = 1, core = 0.7, coreColor = null, droop = 0 } = o;
  const rng = createRng('crown' + seed), cards = new Cards(), lo = C(color).multiplyScalar(0.56), mid = C(color), hi = C(top ?? color), nn = V(), ax = V(), ay = V(), m = V(), c0 = C(0), c1 = C(0);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, el = 1 - 2 * t * 0.94, a = i * 2.39996 + rng.next() * 0.5, q = Math.sqrt(Math.max(0, 1 - el * el));
    nn.set(Math.cos(a) * q, el, Math.sin(a) * q);
    const rr = r * (0.78 + rng.next() * 0.2);
    m.set(x + nn.x * rr * sx, y + nn.y * rr * sy, z + nn.z * rr * sz);
    // Karte annähernd tangential, zufällig verdreht und leicht nach außen gekippt
    const tilt = nn.clone().add(V((rng.next() - 0.5) * 1.1, (rng.next() - 0.3) * 0.9, (rng.next() - 0.5) * 1.1)).normalize();
    ax.crossVectors(UP, tilt); if (ax.lengthSq() < 0.01) ax.set(1, 0, 0); ax.normalize(); ay.crossVectors(tilt, ax).normalize();
    const ro = (rng.next() - 0.5) * 2.4 * (droop ? 0.2 : 1), co = Math.cos(ro), si = Math.sin(ro), s = size * r * (0.8 + rng.next() * 0.45);
    const X = ax.clone().multiplyScalar(co).addScaledVector(ay, si).multiplyScalar(s), Y = ay.clone().multiplyScalar(co).addScaledVector(ax, -si).multiplyScalar(s * (1 + droop));
    const h = (el + 1) / 2, j = 0.92 + rng.next() * 0.16;
    c0.copy(lo).lerp(mid, Math.min(1, h * 1.3)).multiplyScalar(j * 0.9); c1.copy(lo).lerp(mid, Math.min(1, h * 1.6 + 0.12)).lerp(hi, Math.max(0, h - 0.42) * 1.25).multiplyScalar(j * 1.04);
    cards.quad(m, X, Y, nn.clone().multiplyScalar(0.8).add(V(0, 0.32, 0)).normalize(), cell, c0, c1);
  }
  if (core) {
    const g = lumpy(new THREE.IcosahedronGeometry(r * core, 1), 0.1, seed);
    b.add(g, coreColor ?? shade(color, 0.42), matrix(x, y, z, 0, 0, 0, sx, sy, sz), { shade: 0.35 });
  }
  cards.into(b);
}
// Einzelne stehende Wedel (Farn, Schilfkolben, Palmblätter) rund um einen Punkt
function fronds(b, { x = 0, y = 0, z = 0, n = 6, len = 1, w = 0.5, lean = 0.9, cell = LEAF_CELLS.fern, c0, c1, seed = 1, jitter = 0.2, horizontal = false }) {
  const rng = createRng('fr' + seed), cards = new Cards(), A = C(c0), B = C(c1);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rng.next() * jitter * 3, l = len * (1 - jitter / 2 + rng.next() * jitter), le = lean + (rng.next() - 0.5) * jitter;
    const dir = V(Math.cos(a) * Math.sin(le), Math.cos(le), Math.sin(a) * Math.sin(le)), side = V(-Math.sin(a), 0, Math.cos(a)), mid = V(x, y, z).addScaledVector(dir, l / 2), n0 = V(Math.cos(a) * 0.35, 0.94, Math.sin(a) * 0.35);
    if (horizontal) { // Palmwedel: Textur läuft waagerecht, der Wedel knickt in zwei Teilen nach unten
      const d1 = V(Math.cos(a), 0.28, Math.sin(a)).normalize(), d2 = V(Math.cos(a), -0.75, Math.sin(a)).normalize(), p1 = V(x, y, z).addScaledVector(d1, l * 0.5);
      cards.strip([V(x, y, z), p1, p1.clone().addScaledVector(d2, l * 0.55)], side, w, n0, cell, A, B);
    } else cards.quad(mid, side.clone().multiplyScalar(w / 2), dir.clone().multiplyScalar(l / 2), n0, cell, A, B);
  }
  cards.into(b);
}
Cards.prototype.strip = function (pts, side, w, n, cell, c0, c1) {
  const N = pts.length - 1;
  for (let i = 0; i < N; i++) {
    const a = pts[i], b = pts[i + 1], u0 = i / N, u1 = (i + 1) / N, S = side.clone().multiplyScalar(w / 2);
    const v = (p, s, u) => { this.p.push(p.x + S.x * s, p.y - Math.abs(s) * w * 0.12, p.z + S.z * s); this.n.push(n.x, n.y, n.z); const k = u; this.c.push(c0.r + (c1.r - c0.r) * k, c0.g + (c1.g - c0.g) * k, c0.b + (c1.b - c0.b) * k); const q = leafUV(cell, u, (s + 1) / 2); this.u.push(q[0], q[1]); };
    v(a, -1, u0); v(a, 1, u0); v(b, 1, u1); v(a, -1, u0); v(b, 1, u1); v(b, -1, u1);
  }
};
// Stamm mit Wurzelanlauf und leichter Krümmung
function trunk(b, h, r, color, { bend = 0.15, seg = 8, root = 1.5, seed = 1, x = 0, z = 0 } = {}) {
  const g = new THREE.CylinderGeometry(r * 0.55, r, h, seg, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + 0.5, k = 1 + (root - 1) * Math.pow(1 - t, 5) * (1 + 0.25 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 4 + seed)); p.setX(i, p.getX(i) * k + Math.sin(t * 2.2 + seed) * bend * h * 0.2 - Math.sin(seed) * bend * h * 0.2); p.setZ(i, p.getZ(i) * k + Math.sin(t * 1.7 + seed * 2) * bend * h * 0.14 - Math.sin(seed * 2) * bend * h * 0.14); }
  g.computeVertexNormals();
  b.add(g, color, matrix(x, h / 2, z), { shade: 0.38 });
}
const limb = (b, r, l, color, x, y, z, rz, ry = 0) => b.add(new THREE.CylinderGeometry(r * 0.45, r, l, 5).translate(0, l / 2, 0), color, matrix(x, y, z, 0, ry, rz), { shade: 0.2 });
const blob = (b, r, color, x, y, z, sx = 1, sy = 1, sz = 1, seed = 2, d = 1) => b.add(lumpy(new THREE.IcosahedronGeometry(r, d), 0.1, seed), color, matrix(x, y, z, 0, seed, 0, sx, sy, sz), { shade: 0.4 });
const glowC = (c, k) => { const x = C(c).multiplyScalar(k); return x; };
// leuchtende Kleinteile: Farbe über 1, im HDR-Bild entsteht daraus der Schein
function glowPart(b, geo, color, k, m) { const g = geo.index ? geo.toNonIndexed() : geo; const n = g.attributes.position.count, c = glowC(color, k), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); b.add(g, null, m); }

// Ferne Stufe einer Laubkrone: Kern plus wenige große Karten
const farCrown = (b, o) => crown(b, { ...o, n: o.n || 9, size: 0.95, core: 0.82, coreColor: shade(o.color, 0.8) });

// Laub für Bäume in Städten und Wahrzeichen: { x, y, z, r, color, top, cell? }
export function leafMesh(specs) {
  const b = new Builder(); specs.forEach((o, i) => crown(b, { n: 30, seed: 200 + i, sy: 0.75, size: 0.55, ...o, cell: LEAF_CELLS[o.cell || 'broad'] }));
  const m = new THREE.Mesh(b.build(), foliageMaterial({ sway: 0.35 })); m.castShadow = true; m.receiveShadow = true; m.customDepthMaterial = foliageDepthMaterial(0.35); return m;
}

const TREES = {
  oak(h, l, p) { trunk(h, 2.8, 0.32, p.bark, { seed: 1 }); limb(h, 0.13, 1.5, p.bark, 0.05, 1.9, 0, -0.9); limb(h, 0.12, 1.4, p.bark, 0, 2.1, 0, 0.85, 0.6);
    crown(h, { y: 3.9, r: 1.55, sx: 1.12, n: 36, color: p.leaf, top: p.leaf2, seed: 3 }); crown(h, { x: 1.05, y: 3.2, z: 0.4, r: 0.98, n: 18, color: p.leaf, top: p.leaf2, seed: 4 }); crown(h, { x: -0.95, y: 3.35, z: -0.4, r: 0.98, n: 18, color: p.leaf, top: p.leaf2, seed: 5 });
    l.cyl(0.2, 0.34, 2.8, p.bark, 0, 1.4, 0, 5); farCrown(l, { y: 3.7, r: 1.8, sx: 1.15, sy: 0.85, color: p.leaf, top: p.leaf2 }); },
  apple(h, l, p) { TREES.oak(h, l, p); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = 0.15 + (i % 4) * 0.22; h.sphere(0.13, i % 3 ? 0xe8483a : 0xf6a03a, Math.cos(a) * 1.5 * Math.cos(e), 3.7 + Math.sin(e - 0.35) * 1.2, Math.sin(a) * 1.5 * Math.cos(e), 1, 0.95, 1, 6); } },
  oldoak(h, l, p) { trunk(h, 3.4, 0.46, shade(p.bark, 0.82), { seed: 2.4, bend: 0.3, root: 2 }); limb(h, 0.17, 1.9, shade(p.bark, 0.8), 0, 2.2, 0, -1); limb(h, 0.15, 1.8, shade(p.bark, 0.8), 0, 2.5, 0, 0.95, 0.8);
    crown(h, { y: 4.6, r: 1.7, sx: 1.25, sy: 0.72, n: 38, color: shade(p.leaf, 0.92), top: p.leaf2, seed: 7 }); crown(h, { x: 1.4, y: 3.7, z: 0.3, r: 1.1, sy: 0.7, n: 18, color: shade(p.leaf, 0.86), top: p.leaf, seed: 8 }); crown(h, { x: -1.3, y: 3.95, z: -0.6, r: 1.1, sy: 0.7, n: 18, color: shade(p.leaf, 0.86), top: p.leaf, seed: 9 });
    fronds(h, { y: 2.9, x: 1.2, n: 3, len: -1.3, w: 1, lean: 0.12, cell: LEAF_CELLS.strand, c0: shade(p.leaf, 1.1), c1: shade(p.leaf, 0.7), seed: 4 });
    l.cyl(0.26, 0.5, 3.4, shade(p.bark, 0.82), 0, 1.7, 0, 5); farCrown(l, { y: 4.3, r: 2, sx: 1.25, sy: 0.7, color: shade(p.leaf, 0.92), top: p.leaf2 }); },
  maple(h, l, p) { const a = 0xe2683f, b2 = 0xffb152; trunk(h, 2.7, 0.26, 0x6a4238, { seed: 4, bend: 0.25 }); limb(h, 0.1, 1.4, 0x6a4238, 0, 1.9, 0, -0.8);
    crown(h, { y: 3.6, r: 1.45, sx: 1.2, sy: 0.75, n: 34, cell: LEAF_CELLS.small, color: a, top: b2, seed: 11 }); crown(h, { x: 1, y: 3, z: 0.2, r: 0.85, sy: 0.7, n: 15, cell: LEAF_CELLS.small, color: a, top: b2, seed: 12 });
    l.cyl(0.18, 0.26, 2.7, 0x6a4238, 0, 1.35, 0, 5); farCrown(l, { y: 3.5, r: 1.6, sx: 1.2, sy: 0.75, color: a, top: b2 }); },
  poplar(h, l, p) { trunk(h, 1.8, 0.24, 0x8a7a62, { bend: 0.03 }); for (let i = 0; i < 3; i++) crown(h, { y: 2.2 + i * 1.5, r: 1.02 - i * 0.2, sy: 1.25, n: 18, cell: LEAF_CELLS.small, color: p.leaf, top: p.leaf2, seed: 14 + i, core: 0.78 });
    l.cyl(0.16, 0.24, 1.8, 0x8a7a62, 0, 0.9, 0, 5); farCrown(l, { y: 3.6, r: 1, sy: 2.4, color: p.leaf, top: p.leaf2 }); },
  hibiscus(h, l, p) { TREES.oak(h, l, p); crown(h, { y: 3.95, r: 1.72, sx: 1.12, n: 10, size: 0.34, cell: LEAF_CELLS.petal, color: 0xff6a8a, top: 0xffa0b4, seed: 17, core: 0 }); },
  jungle(h, l, p) { trunk(h, 4.2, 0.36, shade(p.bark, 1.05), { seed: 3, bend: 0.2, root: 2.1 }); crown(h, { y: 5, r: 1.75, sx: 1.3, sy: 0.6, n: 34, color: p.leaf, top: p.leaf2, seed: 18 }); crown(h, { x: 0.8, y: 3.9, z: 0.8, r: 0.95, sy: 0.6, n: 14, color: p.leaf, top: p.leaf2, seed: 19 });
    fronds(h, { y: 4.7, n: 6, len: -2, w: 0.9, lean: 0.75, cell: LEAF_CELLS.strand, c0: p.leaf2, c1: shade(p.leaf, 0.8), seed: 6 });
    l.cyl(0.22, 0.45, 4.2, p.bark, 0, 2.1, 0, 5); farCrown(l, { y: 4.8, r: 2, sx: 1.25, sy: 0.65, color: p.leaf, top: p.leaf2 }); },
  blossom(h, l, p) { const k = p.blossom, hi = mix(k, 0xffffff, 0.55); trunk(h, 2.5, 0.27, 0x5e4038, { seed: 5, bend: 0.4 }); limb(h, 0.11, 1.7, 0x5e4038, 0, 1.7, 0, 0.95); limb(h, 0.1, 1.5, 0x5e4038, 0.1, 1.9, 0, -0.95, 0.5);
    crown(h, { y: 3.55, r: 1.35, sx: 1.25, sy: 0.72, n: 32, cell: LEAF_CELLS.petal, color: k, top: hi, seed: 21, coreColor: shade(k, 0.72) }); crown(h, { x: 1.25, y: 3, z: 0.4, r: 0.88, sy: 0.7, n: 16, cell: LEAF_CELLS.petal, color: k, top: hi, seed: 22, coreColor: shade(k, 0.72) }); crown(h, { x: -1.2, y: 3.1, z: -0.3, r: 0.88, sy: 0.7, n: 16, cell: LEAF_CELLS.petal, color: k, top: hi, seed: 23, coreColor: shade(k, 0.72) });
    l.cyl(0.18, 0.28, 2.5, 0x5e4038, 0, 1.25, 0, 5); farCrown(l, { y: 3.4, r: 1.6, sx: 1.3, sy: 0.7, cell: LEAF_CELLS.petal, color: k, top: hi }); },
  pine(h, l, p, snow = false, needle = null, tip = null) { const c = needle ?? shade(p.leaf, 0.78), t = tip ?? mix(c, p.leaf2, 0.35); trunk(h, 5.6, 0.26, p.bark, { bend: 0.03 });
    const cards = new Cards(), lo = C(c).multiplyScalar(0.62), hi = C(t), sn = C(0xf6fbff);
    for (let k = 0; k < 6; k++) { const y = 1.25 + k * 0.8, r = 1.85 - k * 0.27, n = 9 - k; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k * 0.7, d = V(Math.cos(a), -0.36, Math.sin(a)).normalize(), side = V(-Math.sin(a), 0, Math.cos(a)); const N = V(Math.cos(a) * 0.6, 0.75, Math.sin(a) * 0.6).normalize();
      cards.quad(V(Math.cos(a) * r * 0.5, y + 0.42, Math.sin(a) * r * 0.5), side.clone().multiplyScalar(r * 0.52), d.clone().multiplyScalar(-r * 0.56).negate(), N, LEAF_CELLS.needle, lo, snow && i % 2 ? sn : hi);
      if (snow) cards.quad(V(Math.cos(a) * r * 0.46, y + 0.56, Math.sin(a) * r * 0.46), side.clone().multiplyScalar(r * 0.36), d.clone().multiplyScalar(r * 0.42), N, LEAF_CELLS.broad, sn, sn); } }
    cards.into(h); for (let k = 0; k < 3; k++) h.add(new THREE.ConeGeometry(1.15 - k * 0.28, 1.9, 8), shade(c, 0.5), matrix(0, 2.1 + k * 1.35, 0), { shade: 0.4 });
    fronds(h, { y: 5.1, n: 4, len: 1.1, w: 0.9, lean: 0.25, cell: LEAF_CELLS.needle, c0: c, c1: snow ? 0xf6fbff : t, seed: 3 });
    l.cyl(0.18, 0.26, 1.6, p.bark, 0, 0.8, 0, 4); for (let k = 0; k < 3; k++) l.add(new THREE.ConeGeometry(1.75 - k * 0.45, 2.1, 7), k === 2 && snow ? 0xf2f8fb : c, matrix(0, 2 + k * 1.35, 0, 0, k, 0), { shade: 0.4 }); },
  snowpine(h, l, p) { TREES.pine(h, l, p, true, 0x3d6f66, 0x5f9a90); },
  crystalpine(h, l, p) { TREES.pine(h, l, p, false, 0x3f7f8c, 0xa08cf0); for (let i = 0; i < 5; i++) { const a = i * 2.5; glowPart(h, new THREE.OctahedronGeometry(0.16, 0), 0xb8d8ff, 1.7, matrix(Math.cos(a) * (1.4 - i * 0.2), 1.9 + i * 0.75, Math.sin(a) * (1.4 - i * 0.2), 0, a, 0, 0.8, 1.7, 0.8)); } },
  windpine(h, l, p) { trunk(h, 3.6, 0.3, shade(p.bark, 0.9), { seed: 1.4, bend: 0.75 }); for (const [x, y, r, s] of [[0.9, 3.7, 1.25, 31], [1.9, 3.1, 0.85, 32], [0.1, 2.8, 0.75, 33]]) crown(h, { x, y, r, sx: 1.35, sy: 0.42, n: 20, cell: LEAF_CELLS.needle, size: 0.7, color: shade(p.leaf, 0.85), top: p.leaf2, seed: s });
    limb(h, 0.1, 1.6, shade(p.bark, 0.9), 0.3, 2.2, 0, -1.1); l.cyl(0.16, 0.32, 3.4, p.bark, 0.3, 1.7, 0, 4); farCrown(l, { x: 1, y: 3.4, r: 1.6, sx: 1.3, sy: 0.42, color: shade(p.leaf, 0.85), top: p.leaf2 }); },
  palm(h, l, p) { const g = new THREE.CylinderGeometry(0.13, 0.24, 4.6, 8, 9), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getY(i) / 4.6 + 0.5, k = 1 + ((Math.round(t * 9) % 2) ? 0.16 : 0); q.setX(i, q.getX(i) * k + t * t * 0.95); q.setZ(i, q.getZ(i) * k); } g.computeVertexNormals(); h.add(g, 0xa68560, matrix(0, 2.3, 0), { shade: 0.35 });
    fronds(h, { x: 0.95, y: 4.6, n: 9, len: 2.5, w: 1.15, horizontal: true, cell: LEAF_CELLS.palm, c0: shade(p.leaf, 0.8), c1: p.leaf2, seed: 5 }); fronds(h, { x: 0.95, y: 4.75, n: 5, len: 1.7, w: 0.9, horizontal: true, cell: LEAF_CELLS.palm, c0: p.leaf, c1: mix(p.leaf2, 0xffffc0, 0.3), seed: 6 });
    for (let i = 0; i < 3; i++) h.sphere(0.16, 0x7a5230, 0.95 + Math.cos(i * 2.1) * 0.2, 4.42, Math.sin(i * 2.1) * 0.2, 1, 1, 1, 7);
    l.add(new THREE.CylinderGeometry(0.13, 0.22, 4.6, 4), 0xa68560, matrix(0.4, 2.3, 0, 0, 0, -0.18)); fronds(l, { x: 0.95, y: 4.6, n: 6, len: 2.5, w: 1.3, horizontal: true, cell: LEAF_CELLS.palm, c0: shade(p.leaf, 0.8), c1: p.leaf2, seed: 5 }); },
  mushroom(h, l, p, cap = null, glow = 0) { const col = cap ?? (p.mushroom || 0xd8574a); h.add(new THREE.LatheGeometry([[0.62, 0], [0.42, 0.35], [0.33, 1.2], [0.36, 2.1], [0.5, 2.5]].map(([a, b]) => new THREE.Vector2(a, b)), 12), 0xf3e8d2, null, { shade: 0.3 });
    h.add(new THREE.LatheGeometry([[0.02, 1.25], [0.7, 1.15], [1.35, 0.78], [1.78, 0.2], [1.82, 0], [1.5, 0.02], [0.4, 0.22]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), 18), col, matrix(0, 2.35, 0), { shade: 0.25 });
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; h.add(new THREE.BoxGeometry(1.2, 0.12, 0.02), 0xf0dcc0, matrix(Math.cos(a) * 0.95, 2.42, Math.sin(a) * 0.95, 0, -a, 0)); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.35 + (i % 4) * 0.36, y = 3.55 - r * r * 0.33; if (glow) glowPart(h, new THREE.SphereGeometry(0.17, 7, 5), glow, 1.9, matrix(Math.cos(a) * r, y, Math.sin(a) * r, 0, 0, 0, 1, 0.45, 1)); else h.sphere(0.18, 0xfff6e2, Math.cos(a) * r, y, Math.sin(a) * r, 1, 0.42, 1, 7); }
    l.cyl(0.33, 0.55, 2.4, 0xf3e8d2, 0, 1.2, 0, 5); l.add(new THREE.SphereGeometry(1.8, 9, 4, 0, 6.283, 0, 1.57), col, matrix(0, 2.35, 0, 0, 0, 0, 1, 0.68, 1), { shade: 0.2 }); },
  glowshroom(h, l, p) { TREES.mushroom(h, l, p, 0x3f7fb8, 0x8ff0ff); },
  dead(h, l, p, wood = 0x5a4840, ember = false) { trunk(h, 3.6, 0.3, wood, { seed: 2, bend: 0.12, root: 1.8 }); for (let i = 0; i < 6; i++) limb(h, 0.11, 1.5 - i * 0.1, wood, 0.05, 1.7 + i * 0.32, 0, (i % 2 ? 1 : -1) * (0.7 + (i % 3) * 0.15), i * 1.05);
    if (ember) for (let i = 0; i < 9; i++) { const a = i * 2.4; glowPart(h, new THREE.OctahedronGeometry(0.07, 0), 0xff7a2a, 2.6, matrix(Math.cos(a) * (0.5 + (i % 3) * 0.3), 2.2 + i * 0.2, Math.sin(a) * (0.5 + (i % 3) * 0.3))); }
    l.cyl(0.14, 0.32, 3.6, wood, 0, 1.8, 0, 4); limb(l, 0.1, 1.4, wood, 0, 2, 0, 0.8); limb(l, 0.1, 1.4, wood, 0, 2.3, 0, -0.8, 1); },
  ember(h, l, p) { TREES.dead(h, l, p, 0x3c2f30, true); },
  gnarled(h, l, p) { TREES.dead(h, l, p, 0x5c5548); fronds(h, { y: 3.2, n: 7, len: -1.5, w: 0.7, lean: 0.55, cell: LEAF_CELLS.strand, c0: 0x8fa070, c1: 0x5d6e4c, seed: 9 }); },
  willow(h, l, p) { trunk(h, 2.8, 0.44, 0x64523f, { seed: 3, bend: 0.4, root: 1.9 }); crown(h, { y: 3.7, r: 1.5, sx: 1.35, sy: 0.6, n: 28, cell: LEAF_CELLS.small, color: p.leaf, top: p.leaf2, seed: 41 });
    fronds(h, { y: 4, n: 12, len: -3.1, w: 1.15, lean: 0.62, cell: LEAF_CELLS.strand, c0: p.leaf2, c1: shade(p.leaf, 0.75), seed: 7 });
    l.cyl(0.26, 0.46, 2.8, 0x64523f, 0, 1.4, 0, 4); farCrown(l, { y: 3.2, r: 1.9, sx: 1.15, sy: 0.85, color: p.leaf, top: p.leaf2 }); },
  giant(h, l, p) { trunk(h, 14.5, 2, 0x7a5a40, { seed: 1.2, bend: 0.05, seg: 14, root: 1.9 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; h.add(new THREE.CylinderGeometry(0.2, 0.75, 4.6, 7), 0x6a4c34, matrix(Math.cos(a) * 2.7, 0.9, Math.sin(a) * 2.7, Math.sin(a) * 1, 0, -Math.cos(a) * 1), { shade: 0.3 }); }
    for (let i = 0; i < 3; i++) { const y = 6 + i * 2.2; h.add(new THREE.CylinderGeometry(1.7, 1.5, 0.18, 14, 1, false, i * 2, 2.6), 0xb8895a, matrix(0, y, 0, 0, 0, 0, 1.25, 1, 1.25)); }
    for (const [x, y, z, r, s] of [[0, 15.6, 0, 4.6, 51], [4.6, 13.6, 2, 3.2, 52], [-4.6, 14, -2, 3.2, 53], [0.6, 18.6, 1, 3, 54], [1, 14, -4.6, 2.9, 55]]) crown(h, { x, y, z, r, sx: 1.25, sy: 0.65, n: 40, size: 0.5, color: p.leaf, top: p.leaf2, seed: s });
    fronds(h, { y: 14.6, n: 9, len: -5.5, w: 2, lean: 0.72, cell: LEAF_CELLS.strand, c0: p.leaf2, c1: shade(p.leaf, 0.7), seed: 8 });
    l.cyl(1.3, 2.3, 14, 0x7a5a40, 0, 7, 0, 7); farCrown(l, { y: 15.4, r: 5.6, sx: 1.25, sy: 0.72, n: 16, color: p.leaf, top: p.leaf2 }); },
  acacia(h, l, p) { trunk(h, 3.3, 0.24, 0x7a5c44, { seed: 2, bend: 0.4 }); limb(h, 0.11, 1.8, 0x7a5c44, 0.05, 2.3, 0, -1); limb(h, 0.11, 1.8, 0x7a5c44, 0, 2.4, 0, 1, 0.7);
    crown(h, { x: 0.2, y: 4.1, r: 1.5, sx: 1.75, sy: 0.26, sz: 1.55, n: 36, cell: LEAF_CELLS.small, size: 0.5, color: p.leaf, top: p.leaf2, seed: 61, core: 0.8 }); crown(h, { x: -1.3, y: 3.5, z: 0.5, r: 0.9, sx: 1.4, sy: 0.26, n: 14, cell: LEAF_CELLS.small, color: p.leaf, top: p.leaf2, seed: 62 });
    l.cyl(0.14, 0.26, 3.3, 0x7a5c44, 0, 1.65, 0, 4); farCrown(l, { y: 4, r: 1.7, sx: 1.6, sy: 0.26, color: p.leaf, top: p.leaf2 }); },
  joshua(h, l, p) { const w = 0x9a7850; trunk(h, 2.2, 0.24, w, { bend: 0.1 }); limb(h, 0.16, 1.4, w, 0, 1.7, 0, 0.7); limb(h, 0.16, 1.3, w, 0, 1.9, 0, -0.75, 0.8); const T = [[0.15, 2.6, 0], [-0.95, 2.85, 0], [0.7, 2.95, -0.65]];
    T.forEach(([x, y, z], i) => { fronds(h, { x, y, z, n: 9, len: 0.85, w: 0.2, lean: 0.8, cell: LEAF_CELLS.solid, c0: shade(p.leaf, 0.75), c1: p.leaf2, seed: i }); fronds(h, { x, y, z, n: 6, len: 0.85, w: 0.2, lean: 0.3, cell: LEAF_CELLS.solid, c0: p.leaf, c1: p.leaf2, seed: i + 5 }); });
    l.cyl(0.18, 0.26, 2.4, w, 0, 1.2, 0, 4); T.forEach(([x, y, z]) => blob(l, 0.6, p.leaf, x, y + 0.1, z)); },
  cactus(h, l, p) { const g = 0x5f9c5c, rib = (r, len) => { const q = capsule(r, len, 16, 4), s = q.attributes.position; for (let i = 0; i < s.count; i++) { const a = Math.atan2(s.getZ(i), s.getX(i)), k = 1 + Math.cos(a * 8) * 0.07; s.setX(i, s.getX(i) * k); s.setZ(i, s.getZ(i) * k); } q.computeVertexNormals(); return q; };
    h.add(rib(0.38, 2.5), g, matrix(0, 1.6, 0), { shade: 0.35 }); h.add(rib(0.2, 0.55), g, matrix(0.55, 1.5, 0, 0, 0, Math.PI / 2)); h.add(rib(0.22, 0.9), g, matrix(0.86, 2, 0)); h.add(rib(0.18, 0.5), g, matrix(-0.5, 1.95, 0, 0, 0, Math.PI / 2)); h.add(rib(0.2, 0.7), g, matrix(-0.78, 2.35, 0));
    for (let i = 0; i < 5; i++) h.sphere(0.09, 0xff7ab0, Math.cos(i * 1.26) * 0.14, 3.22, Math.sin(i * 1.26) * 0.14, 1, 1.2, 1, 6); h.sphere(0.08, 0xffd75a, 0.86, 2.68, 0, 1, 1, 1, 6);
    l.cyl(0.36, 0.4, 3, g, 0, 1.5, 0, 6); l.cyl(0.2, 0.22, 1.2, g, 0.8, 2, 0, 5); },
  crystal(h, l, p) { const cc = p.accent || 0x9ef0ff, r = createRng('kr'); for (let i = 0; i < 8; i++) { const a = i * 2.4, len = i ? 1.2 + r.next() * 1.6 : 3.4, w = i ? 0.2 + r.next() * 0.16 : 0.46, d = i ? 0.45 + r.next() * 0.35 : 0, t = i ? 0.42 : 0.04; const g = new THREE.CylinderGeometry(w * 0.72, w, len, 6).toNonIndexed(), top = new THREE.ConeGeometry(w * 0.72, w * 1.5, 6).toNonIndexed(); const col = i % 3 ? mix(cc, 0xb48cff, (i % 4) * 0.25) : cc, m = matrix(Math.cos(a) * d, len / 2 - 0.1, Math.sin(a) * d, Math.sin(a) * t, a, -Math.cos(a) * t); g.computeVertexNormals(); top.computeVertexNormals(); top.translate(0, len / 2 + w * 0.75, 0); h.add(g, col, m, { shade: 0.5 }); glowPart(h, top, mix(col, 0xffffff, 0.35), 1.35, m); }
    l.add(new THREE.ConeGeometry(0.6, 3.8, 5), cc, matrix(0, 1.9, 0), { shade: 0.4 }); },
  bamboo(h, l, p) { const r = createRng('ba'); for (let i = 0; i < 6; i++) { const a = i * 2.4, d = i ? 0.3 + r.next() * 0.35 : 0, H = 4.4 + r.next() * 1.8, x = Math.cos(a) * d, z = Math.sin(a) * d, tz = -Math.cos(a) * 0.07, tx = Math.sin(a) * 0.07; const g = new THREE.CylinderGeometry(0.055, 0.075, H, 6, 1); h.add(g, i % 2 ? 0x7fb04a : 0x9cc458, matrix(x, H / 2, z, tx, 0, tz), { shade: 0.35 }); for (let k = 1; k < 6; k++) h.add(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 6), 0xd4e08a, matrix(x - tz * 0 + Math.cos(a) * 0.07 * (k * 0.8 - H / 2), k * 0.8, z + Math.sin(a) * 0.07 * (k * 0.8 - H / 2))); fronds(h, { x: x + Math.cos(a) * 0.17, y: H - 0.5, z: z + Math.sin(a) * 0.17, n: 5, len: 1.25, w: 0.75, lean: 1.25, cell: LEAF_CELLS.fern, c0: p.leaf, c1: p.leaf2, seed: i }); }
    l.cyl(0.3, 0.34, 4.6, 0x86b250, 0, 2.3, 0, 5); farCrown(l, { y: 4.7, r: 1.1, sy: 0.8, color: p.leaf, top: p.leaf2 }); },
  cloudtree(h, l, p) { const w = 0xe9f0fb, t = 0xffffff; trunk(h, 2.6, 0.26, 0xd8b98a, { seed: 2, bend: 0.3 }); for (const [x, y, z, r, s] of [[0, 3.7, 0, 1.4, 71], [1.15, 3.2, 0.3, 0.95, 72], [-1.1, 3.3, -0.3, 0.95, 73]]) { blob(h, r * 0.92, w, x, y, z, 1.1, 0.8, 1.1, s, 2); crown(h, { x, y, z, r, sx: 1.12, sy: 0.82, n: 16, cell: LEAF_CELLS.petal, size: 0.5, color: 0xffd2e4, top: t, seed: s, core: 0 }); }
    l.cyl(0.18, 0.28, 2.6, 0xd8b98a, 0, 1.3, 0, 5); blob(l, 1.8, w, 0, 3.5, 0, 1.2, 0.75, 1.15, 3, 2); },
  startree(h, l, p) { TREES.oak(h, l, { ...p, bark: 0x5a5474 }); for (let i = 0; i < 12; i++) { const a = i * 2.4, e = -0.2 + (i % 5) * 0.28; glowPart(h, new THREE.OctahedronGeometry(0.1, 0), i % 3 ? 0xfff0a8 : 0xa8e8ff, 2.4, matrix(Math.cos(a) * 1.75 * Math.cos(e), 3.7 + Math.sin(e) * 1.35, Math.sin(a) * 1.75 * Math.cos(e))); } },
  lanterntree(h, l, p) { TREES.willow(h, l, { ...p }); for (let i = 0; i < 7; i++) { const a = i * 2.4; h.cyl(0.012, 0.012, 0.6, 0x3a3a50, Math.cos(a) * 1.6, 2.6 + (i % 3) * 0.2, Math.sin(a) * 1.6, 3); glowPart(h, new THREE.SphereGeometry(0.15, 8, 6), i % 2 ? 0x8fe8ff : 0xffe0a0, 2.1, matrix(Math.cos(a) * 1.6, 2.25 + (i % 3) * 0.2, Math.sin(a) * 1.6, 0, 0, 0, 1, 1.2, 1)); } }
};

const BUSHES = {
  round(h, l, p, cell = LEAF_CELLS.broad, top = null) { crown(h, { y: 0.55, r: 0.82, sx: 1.2, sy: 0.8, n: 22, size: 0.62, cell, color: p.leaf, top: top ?? p.leaf2, seed: 81, core: 0.78 }); crown(h, { x: 0.72, y: 0.4, z: 0.3, r: 0.5, sy: 0.85, n: 9, size: 0.7, cell, color: p.leaf, top: top ?? p.leaf2, seed: 82 }); farCrown(l, { y: 0.5, r: 0.9, sx: 1.2, sy: 0.75, n: 7, color: p.leaf, top: top ?? p.leaf2 }); },
  berry(h, l, p) { BUSHES.round(h, l, p); for (let i = 0; i < 11; i++) { const a = i * 2.4, e = 0.2 + (i % 4) * 0.28; h.sphere(0.075, i % 2 ? 0xe23a4e : 0xf2607a, Math.cos(a) * Math.cos(e) * 0.98, 0.52 + Math.sin(e) * 0.72, Math.sin(a) * Math.cos(e) * 0.84, 1, 1, 1, 6); } },
  flowered(h, l, p, c, t) { BUSHES.round(h, l, p); crown(h, { y: 0.58, r: 0.95, sx: 1.18, sy: 0.82, n: 14, size: 0.3, cell: LEAF_CELLS.petal, color: c, top: t, seed: 83, core: 0 }); },
  hibiscus(h, l, p) { BUSHES.flowered(h, l, p, 0xff4f7a, 0xff96ae); }, azalea(h, l, p) { BUSHES.flowered(h, l, p, 0xf06aa8, 0xffc4dc); }, heather(h, l, p) { BUSHES.flowered(h, l, p, 0x9a62b0, 0xd8a4e4); },
  moonbush(h, l, p) { BUSHES.round(h, l, p, LEAF_CELLS.small); for (let i = 0; i < 8; i++) { const a = i * 2.4; glowPart(h, new THREE.SphereGeometry(0.07, 6, 5), 0xa8f0ff, 2.2, matrix(Math.cos(a) * 0.8, 0.6 + (i % 3) * 0.22, Math.sin(a) * 0.7)); } },
  fern(h, l, p) { fronds(h, { n: 11, len: 1.55, w: 0.75, lean: 0.95, c0: shade(p.leaf, 0.75), c1: p.leaf2, seed: 1 }); fronds(h, { n: 6, len: 1.25, w: 0.6, lean: 0.4, c0: p.leaf, c1: p.leaf2, seed: 2 }); fronds(l, { n: 7, len: 1.5, w: 0.95, lean: 0.85, c0: shade(p.leaf, 0.75), c1: p.leaf2, seed: 1 }); },
  bigleaf(h, l, p) { fronds(h, { n: 9, len: 1.6, w: 0.95, horizontal: true, cell: LEAF_CELLS.palm, c0: shade(p.leaf, 0.8), c1: p.leaf2, seed: 4, y: 0.15 }); fronds(h, { n: 6, len: 1.4, w: 0.7, lean: 0.35, c0: p.leaf, c1: p.leaf2, seed: 3 }); fronds(l, { n: 6, len: 1.5, w: 1.1, lean: 0.8, c0: p.leaf, c1: p.leaf2, seed: 1 }); },
  reedbush(h, l, p) { for (let i = 0; i < 7; i++) { const a = i * 2.4, d = 0.14 + (i % 3) * 0.16; h.cyl(0.02, 0.03, 1.7, 0x8a9a5a, Math.cos(a) * d, 0.85, Math.sin(a) * d, 4); h.add(capsule(0.07, 0.3, 7, 2), 0x7a4e2c, matrix(Math.cos(a) * d, 1.65, Math.sin(a) * d)); } fronds(h, { n: 9, len: 1.6, w: 0.13, lean: 0.35, cell: LEAF_CELLS.solid, c0: shade(p.leaf, 0.7), c1: 0xb6b878, seed: 2 }); fronds(l, { n: 6, len: 1.7, w: 0.2, lean: 0.3, cell: LEAF_CELLS.solid, c0: p.leaf, c1: 0xb6b878, seed: 2 }); },
  dry(h, l, p) { const w = 0x8a6a48; for (let i = 0; i < 10; i++) limb(h, 0.035, 0.9 + (i % 3) * 0.2, w, 0, 0, 0, 0.35 + (i % 4) * 0.2, i * 2.4); crown(h, { y: 0.65, r: 0.72, sx: 1.25, sy: 0.7, n: 13, size: 0.5, cell: LEAF_CELLS.small, color: p.leaf, top: p.leaf2, seed: 85, core: 0 }); farCrown(l, { y: 0.5, r: 0.7, sx: 1.2, sy: 0.7, n: 6, color: p.leaf, top: p.leaf2 }); },
  snowbush(h, l, p) { BUSHES.round(h, l, { leaf: 0x4f7f78, leaf2: 0x8fb8b4 }, LEAF_CELLS.small); h.add(new THREE.SphereGeometry(0.86, 12, 5, 0, 6.283, 0, 1.15), 0xf5fafd, matrix(0, 0.62, 0, 0, 0, 0, 1.15, 0.72, 1)); l.add(new THREE.SphereGeometry(0.86, 8, 4, 0, 6.283, 0, 1.2), 0xf5fafd, matrix(0, 0.62, 0, 0, 0, 0, 1.15, 0.7, 1)); },
  crystalbush(h, l, p) { fronds(h, { n: 9, len: 0.8, w: 0.5, lean: 1.1, c0: 0x3f6f78, c1: 0x8a9ae0, seed: 4 }); for (let i = 0; i < 6; i++) { const a = i * 2.4, k = 0.5 + (i % 3) * 0.3; const g = new THREE.OctahedronGeometry(0.2, 0); h.add(g, i % 2 ? 0xa48cf4 : 0x8fe4ff, matrix(Math.cos(a) * 0.32, k * 0.55, Math.sin(a) * 0.32, Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35, 0.8, k * 3.2, 0.8)); } l.add(new THREE.OctahedronGeometry(0.5, 0), 0x9a90f0, matrix(0, 0.6, 0, 0, 0, 0, 0.9, 1.6, 0.9)); },
  aloe(h, l, p) { fronds(h, { n: 12, len: 1.1, w: 0.2, lean: 0.85, cell: LEAF_CELLS.solid, c0: 0x5f8a62, c1: 0xb8d08a, seed: 5 }); fronds(h, { n: 7, len: 1, w: 0.18, lean: 0.35, cell: LEAF_CELLS.solid, c0: 0x6f9a6c, c1: 0xc8dc96, seed: 6 }); h.cyl(0.025, 0.03, 1.5, 0xa8855a, 0, 0.75, 0, 4); h.add(new THREE.ConeGeometry(0.12, 0.55, 7), 0xff7a3a, matrix(0, 1.65, 0)); fronds(l, { n: 7, len: 1.1, w: 0.3, lean: 0.7, cell: LEAF_CELLS.solid, c0: 0x5f8a62, c1: 0xb8d08a, seed: 5 }); },
  cloudbush(h, l, p) { blob(h, 0.62, 0xf0f5fd, 0, 0.45, 0, 1.3, 0.8, 1.1, 3, 2); blob(h, 0.42, 0xffffff, 0.6, 0.38, 0.3, 1, 0.85, 1, 4, 2); blob(h, 0.4, 0xe6eefa, -0.6, 0.35, -0.1, 1, 0.85, 1, 5, 2); crown(h, { y: 0.5, r: 0.72, sx: 1.25, sy: 0.78, n: 9, size: 0.34, cell: LEAF_CELLS.petal, color: 0xffd98a, top: 0xfff2c4, seed: 87, core: 0 }); blob(l, 0.75, 0xf0f5fd, 0, 0.45, 0, 1.3, 0.75, 1.1, 3, 1); }
};
export function treeGeometry(kind, pal) {
  const h = new Builder(), l = new Builder(), p = { bark: 0x7a5a42, blossom: 0xf5a9c6, ...pal };
  (TREES[kind] || BUSHES[kind] || BUSHES.round)(h, l, p);
  return { high: h.build(), low: l.build() };
}
export const TREE_KINDS = Object.keys(TREES), BUSH_KINDS = Object.keys(BUSHES);

// ---------------------------------------------------------------------------
// Felsen: gleiche Stellfläche für alle Gebiete, aber eigenes Gestein
// ---------------------------------------------------------------------------
const boulder = (b, r, col, x, y, z, sx, sy, sz, seed, d = 1) => { const g = lumpy(new THREE.DodecahedronGeometry(r, d), 0.3, seed, false); b.add(g, col, matrix(x, y, z, seed * 0.3, seed, 0, sx, sy, sz), { shade: 0.42 }); };
export function rockGeometry(kind, color, style = 'boulder') {
  const h = new Builder(), l = new Builder(), flat = kind === 'flat', r = createRng('rock' + style + kind);
  const cap = (c, k = 1) => h.add(new THREE.SphereGeometry(0.62, 9, 4, 0, 6.283, 0, 1.25), c, matrix(-0.06, 0.78, -0.04, 0, 0, 0, 1.12 * k, 0.32, 1.02 * k));
  if (kind === 'crystal' || style === 'geode') {
    const cc = kind === 'crystal' ? color : 0x9a86f0; if (kind !== 'crystal') boulder(h, 0.8, color, 0, 0.3, 0, 1.15, 0.7, 1, 5);
    for (let i = 0; i < 5; i++) { const a = i * 2.4, k = 0.7 + r.next() * 0.7; h.add(new THREE.OctahedronGeometry(0.34, 0), i % 2 ? mix(cc, 0xffffff, 0.3) : cc, matrix(Math.cos(a) * 0.38, 0.5 + k * 0.35, Math.sin(a) * 0.38, Math.sin(a) * 0.45, a, -Math.cos(a) * 0.45, 0.75, k * 2, 0.75), { shade: 0.35 }); }
    l.add(new THREE.OctahedronGeometry(0.8, 0), cc, matrix(0, 0.75, 0, 0, 0, 0, 0.8, 1.5, 0.8), { shade: 0.3 });
    return { high: h.build(), low: l.build() };
  }
  const lowRock = (c = color, sy = flat ? 0.45 : 0.85) => l.add(lumpy(new THREE.DodecahedronGeometry(0.92, 0), 0.25, 3, false), c, matrix(0, flat ? 0.15 : 0.42, 0, 0, 0, 0, flat ? 1.3 : 1, sy, 0.95), { shade: 0.35 });
  switch (style) {
    case 'basalt': for (let i = 0; i < (flat ? 7 : 9); i++) { const a = i * 2.4, d = i ? 0.28 + (i % 4) * 0.17 : 0, H = flat ? 0.25 + r.next() * 0.35 : 0.5 + r.next() * 1.05; const g = new THREE.CylinderGeometry(0.29, 0.29, H, 6).toNonIndexed(); g.computeVertexNormals(); h.add(g, shade(color, 0.85 + r.next() * 0.3), matrix(Math.cos(a) * d, H / 2 - 0.05, Math.sin(a) * d, 0, 0.3, 0), { shade: 0.5 }); } l.cyl(0.8, 0.85, flat ? 0.4 : 1, color, 0, flat ? 0.2 : 0.5, 0, 6, { shade: 0.4 }); break;
    case 'strata': for (let i = 0; i < 4; i++) { const g = lumpy(new THREE.CylinderGeometry(0.95 - i * 0.14, 1.02 - i * 0.13, 0.28, 9), 0.18, i + 2, false); h.add(g, [color, mix(color, 0xf4c890, 0.45), shade(color, 0.82), mix(color, 0xffe0b0, 0.6)][i], matrix((i % 2) * 0.08, 0.12 + i * (flat ? 0.13 : 0.27), 0, 0, i * 0.8, 0)); } lowRock(); break;
    case 'slate': for (let i = 0; i < 5; i++) { const g = lumpy(new THREE.BoxGeometry(1.5 - i * 0.16, 0.2, 1.15 - i * 0.08, 2, 1, 2), 0.16, i + 1, false); h.add(g, shade(color, 0.82 + (i % 3) * 0.14), matrix(i * 0.06, 0.08 + i * (flat ? 0.1 : 0.2), 0, 0.12, i * 0.5, flat ? 0.05 : 0.32)); } lowRock(); break;
    case 'reef': boulder(h, 0.85, mix(color, 0xf2e2c8, 0.4), 0, 0.32, 0, 1.15, 0.72, 1, 4); for (let i = 0; i < 4; i++) { const a = i * 1.7; h.add(new THREE.CylinderGeometry(0.09, 0.05, 0.5, 6), [0xff7a6a, 0xffa86a, 0xf56aa0, 0xffc4a8][i], matrix(Math.cos(a) * 0.55, 0.72, Math.sin(a) * 0.5, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)); h.sphere(0.12, [0xff7a6a, 0xffa86a, 0xf56aa0, 0xffc4a8][i], Math.cos(a) * 0.68, 0.96, Math.sin(a) * 0.62, 1, 0.8, 1, 6); } lowRock(mix(color, 0xf2e2c8, 0.4)); break;
    case 'zen': { const g = smoothNormals(lumpy(new THREE.IcosahedronGeometry(0.85, 2), 0.06, 2)); h.add(g, color, matrix(0, 0.26, 0, 0, 0, 0, 1.15, flat ? 0.4 : 0.6, 1), { shade: 0.35 }); if (!flat) { h.add(new THREE.SphereGeometry(0.52, 12, 8), shade(color, 1.14), matrix(0.05, 0.86, 0, 0, 0, 0, 1.1, 0.5, 1), { shade: 0.25 }); h.add(new THREE.SphereGeometry(0.3, 10, 7), shade(color, 0.95), matrix(-0.04, 1.2, 0, 0, 0, 0, 1.1, 0.5, 1), { shade: 0.25 }); } lowRock(); break; }
    case 'moon': { boulder(h, 0.9, mix(color, 0xc8d0f0, 0.3), 0, 0.42, 0, 1, flat ? 0.45 : 0.9, 0.95, 6, 2); for (let i = 0; i < 6; i++) { const a = i * 2.4; glowPart(h, new THREE.OctahedronGeometry(0.075, 0), 0xb0d8ff, 1.8, matrix(Math.cos(a) * 0.75, 0.35 + (i % 3) * 0.22, Math.sin(a) * 0.72)); } lowRock(mix(color, 0xc8d0f0, 0.3)); break; }
    case 'ice': boulder(h, 0.9, 0x9fc4d8, 0, 0.4, 0, 1, flat ? 0.45 : 0.85, 0.95, 7); cap(0xf6fbff, 1.05); if (!flat) for (let i = 0; i < 3; i++) h.add(new THREE.ConeGeometry(0.16, 0.9, 5), 0xc4ecfa, matrix(0.7 - i * 0.65, 0.4, 0.55, 0.2, i, 0.2 - i * 0.2), { shade: 0.2 }); lowRock(0xcfe4ee); break;
    case 'termite': h.add(lumpy(new THREE.ConeGeometry(0.62, flat ? 0.7 : 1.9, 9, 4), 0.35, 3), 0xb0744a, matrix(0, flat ? 0.3 : 0.9, 0), { shade: 0.4 }); if (!flat) { h.add(lumpy(new THREE.ConeGeometry(0.36, 1.15, 8, 3), 0.35, 5), 0xa86a42, matrix(0.52, 0.5, 0.2, 0, 0, -0.1), { shade: 0.4 }); h.add(lumpy(new THREE.ConeGeometry(0.3, 0.85, 8, 3), 0.35, 6), 0xb87c50, matrix(-0.45, 0.36, 0.3, 0, 0, 0.1), { shade: 0.4 }); } boulder(h, 0.55, color, -0.4, 0.12, -0.45, 1, 0.6, 1, 4); l.add(new THREE.ConeGeometry(0.7, flat ? 0.7 : 1.9, 6), 0xb0744a, matrix(0, flat ? 0.3 : 0.9, 0), { shade: 0.35 }); break;
    case 'marble': boulder(h, 0.9, 0xe9e4ee, 0, 0.42, 0, 1, flat ? 0.45 : 0.9, 0.95, 9); for (let i = 0; i < 3; i++) h.add(new THREE.TorusGeometry(0.72, 0.028, 5, 18, 2.2), 0xe6bf5a, matrix(0, 0.35 + i * 0.16, 0, 1.4 + i * 0.12, i * 1.9, 0, 1.12, 1.05, 1)); lowRock(0xe9e4ee); break;
    default: boulder(h, 0.92, color, 0, 0.42, 0, flat ? 1.3 : 1, flat ? 0.45 : 0.88, 0.95, 7); boulder(h, 0.46, shade(color, 1.1), 0.66, 0.2, 0.4, 1, 0.8, 1, 9, 0); if (style === 'mossy') { cap(0x6f9f42); h.add(new THREE.SphereGeometry(0.4, 7, 3, 0, 6.283, 0, 1.2), 0x86b84c, matrix(0.42, 0.52, 0.22, 0, 0, -0.5, 1, 0.3, 1)); } lowRock();
  }
  return { high: h.build(), low: l.build() };
}

// ---------------------------------------------------------------------------
// Hohes Gras, Teppich, Blumen
// ---------------------------------------------------------------------------
// ein gebogener Halm: 2 Segmente, unten dunkel, Spitze in Spitzenfarbe
function blade(b, { x, z, a, h, w, curve = 0.3, c0, c1, lean = 0.12 }) {
  const N = 3, p = [], n = [], c = [], A = C(c0), B = C(c1), ca = Math.cos(a), sa = Math.sin(a), pt = (t, s) => { const off = lean * t * h + curve * t * t * h, ww = w * (1 - Math.pow(t, 1.6)) * s / 2; return [x + ca * off - sa * ww, t * h, z + sa * off + ca * ww]; };
  const push = (t, s) => { p.push(...pt(t, s)); n.push(ca * 0.25, 0.95, sa * 0.25); const k = Math.pow(t, 1.25); c.push(A.r + (B.r - A.r) * k, A.g + (B.g - A.g) * k, A.b + (B.b - A.b) * k); };
  for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; push(t0, -1); push(t0, 1); push(t1, 1); if (i < N - 1) { push(t0, -1); push(t1, 1); push(t1, -1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.parts.push(g);
}
export function tallGrassGeometry(color, tip, style = 'meadow') {
  const b = new Builder(), rng = createRng('tg' + style), lo = shade(color, 0.5), T = tip;
  const S = { meadow: [13, 0.92, 0.12, 0.34], dune: [12, 1.05, 0.08, 0.55], wheat: [10, 1.12, 0.07, 0.16], flower: [11, 0.85, 0.11, 0.34], fern: [5, 0.75, 0.1, 0.4], ember: [11, 0.95, 0.1, 0.42], glow: [12, 0.95, 0.1, 0.36], reed: [9, 1.3, 0.1, 0.16], frost: [12, 0.85, 0.09, 0.4], jungle: [8, 1.0, 0.17, 0.5], savanna: [14, 1.15, 0.07, 0.4], crystal: [10, 0.9, 0.12, 0.26], desert: [11, 0.95, 0.08, 0.5], sky: [13, 0.88, 0.11, 0.38] }[style] || [13, 0.92, 0.12, 0.34];
  const hot = ['ember', 'glow', 'crystal'].includes(style) ? { ember: 1.9, glow: 1.7, crystal: 1.25 }[style] : 1;
  for (let i = 0; i < S[0]; i++) { const a = i * 2.39996, r = 0.05 + rng.next() * 0.36, h = S[1] * (0.72 + rng.next() * 0.5), top = i % 3 === 0 && hot > 1 ? glowC(T, hot) : mix(color, T, 0.55 + rng.next() * 0.35); blade(b, { x: Math.cos(a) * r, z: Math.sin(a) * r, a: a + (rng.next() - 0.5), h, w: S[2], curve: S[3], c0: lo, c1: top }); }
  const head = (n, f) => { for (let i = 0; i < n; i++) { const a = i * 2.1 + 0.6, r = 0.12 + (i % 3) * 0.1; f(Math.cos(a) * r, Math.sin(a) * r, i); } };
  if (style === 'wheat') head(5, (x, z, i) => { b.cyl(0.012, 0.016, 1.1, 0xc8a850, x, 0.55, z, 3); b.add(new THREE.ConeGeometry(0.06, 0.34, 5), 0xf2c860, matrix(x, 1.2, z, (i % 2 - 0.5) * 0.3, 0, 0.2)); });
  if (style === 'reed') head(3, (x, z) => { b.cyl(0.015, 0.02, 1.35, 0x8a9058, x, 0.67, z, 3); b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.32, 6), 0x7c4c28, matrix(x, 1.38, z)); });
  if (style === 'flower') head(4, (x, z, i) => { b.cyl(0.012, 0.014, 0.8, 0x5f9a50, x, 0.4, z, 3); b.sphere(0.09, [0xff8ab4, 0xffffff, 0xf6b0e0, 0xffd28a][i], x, 0.84, z, 1, 0.6, 1, 6); });
  if (style === 'meadow') head(2, (x, z, i) => { b.cyl(0.012, 0.014, 0.86, 0x7fae4a, x, 0.43, z, 3); b.sphere(0.07, i ? 0xfff2b0 : 0xffffff, x, 0.9, z, 1, 0.7, 1, 5); });
  if (style === 'sky') head(3, (x, z) => { b.cyl(0.012, 0.014, 0.85, 0x9ac890, x, 0.42, z, 3); b.sphere(0.1, 0xffffff, x, 0.92, z, 1, 0.9, 1, 7); });
  if (style === 'fern' || style === 'jungle') fronds(b, { n: style === 'fern' ? 7 : 4, len: 1.15, w: 0.55, lean: 0.62, c0: shade(color, 0.6), c1: mix(color, T, 0.6), seed: 3 });
  if (style === 'frost') head(3, (x, z) => b.add(new THREE.OctahedronGeometry(0.07, 0), 0xffffff, matrix(x, 0.75, z, 0, 0, 0, 0.8, 1.8, 0.8)));
  return b.build();
}
export function tuftGeometry(color, tip) {
  const b = new Builder(); for (let i = 0; i < 6; i++) blade(b, { x: Math.cos(i * 1.05) * 0.07, z: Math.sin(i * 1.05) * 0.07, a: i * 1.05, h: 0.34 + (i % 3) * 0.1, w: 0.075, curve: 0.55, c0: shade(color, 0.62), c1: mix(color, tip ?? color, 0.6) });
  return b.build();
}
// Grasteppich: Farbe kommt pro Büschel vom bemalten Boden, die Halme werden zur Spitze heller
export function carpetGeometry() {
  const b = new Builder(); for (let i = 0; i < 13; i++) { const a = i * 2.39996, r = 0.04 + (i % 4) * 0.08; blade(b, { x: Math.cos(a) * r, z: Math.sin(a) * r, a, h: 0.2 + ((i * 7) % 5) * 0.05, w: 0.056, curve: 0.55, c0: new THREE.Color(0.72, 0.72, 0.72), c1: new THREE.Color(1.28, 1.26, 1.12) }); }
  return b.build();
}
export function flowerGeometry() {
  const b = new Builder(); b.add(new THREE.CylinderGeometry(0.014, 0.02, 0.36, 4), 0x5f9a4a, matrix(0, 0.18, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.add(new THREE.SphereGeometry(0.075, 6, 4), 0xffffff, matrix(Math.cos(a) * 0.085, 0.38, Math.sin(a) * 0.085, 0, -a, 0.35, 1.15, 0.28, 0.72)); }
  b.add(new THREE.SphereGeometry(0.05, 7, 5), 0xffd75a, matrix(0, 0.395, 0, 0, 0, 0, 1, 0.7, 1));
  return b.build();
}

// ---------------------------------------------------------------------------
// Kleinteile am Boden (ohne Kollision, je Gebiet eine eigene Auswahl in look.js)
// ---------------------------------------------------------------------------
const petals = (b, c, n = 6, y = 0.34, r = 0.09, center = 0xffd75a) => { b.cyl(0.012, 0.016, y, 0x5f9a4a, 0, y / 2, 0, 3); for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.add(new THREE.SphereGeometry(0.07, 6, 3), c, matrix(Math.cos(a) * r, y, Math.sin(a) * r, 0, -a, 0.35, 1.2, 0.3, 0.7)); } b.sphere(0.045, center, 0, y + 0.015, 0, 1, 0.7, 1, 6); };
const DECOR = {
  daisy: (b) => { petals(b, 0xffffff, 8); b.parts.push(...(() => { const c = new Builder(); petals(c, 0xffffff, 8, 0.24); return c.parts.map(g => g.translate(0.22, 0, 0.12)); })()); },
  clover: (b, p) => { for (let k = 0; k < 5; k++) for (let i = 0; i < 3; i++) { const a = i * 2.09 + k; b.sphere(0.06, shade(p.leaf, 1.05), Math.cos(k * 2.4) * 0.2 + Math.cos(a) * 0.055, 0.11, Math.sin(k * 2.4) * 0.2 + Math.sin(a) * 0.055, 1, 0.3, 1, 5); } },
  poppy: (b) => petals(b, 0xf2503a, 5, 0.4, 0.075, 0x2e2432), tulip: (b) => { for (let k = 0; k < 3; k++) { const x = (k - 1) * 0.17, c = [0xff7aa8, 0xffe08a, 0xc98af4][k]; b.cyl(0.014, 0.018, 0.36, 0x5f9a4a, x, 0.18, k * 0.05, 3); b.add(new THREE.SphereGeometry(0.085, 7, 5), c, matrix(x, 0.4, k * 0.05, 0, 0, 0, 0.85, 1.35, 0.85)); } },
  log: (b) => { const g = new THREE.CylinderGeometry(0.24, 0.27, 1.6, 9); b.add(g, 0x7a573a, matrix(0, 0.2, 0, 0, 0.4, Math.PI / 2), { shade: 0.3 }); for (const s of [-1, 1]) b.add(new THREE.CircleGeometry(0.25, 9), 0xd2a878, matrix(s * 0.81 * Math.cos(0.4) * 1, 0.2, -s * 0.81 * Math.sin(0.4), 0, s * Math.PI / 2 + 0.4, 0)); b.add(new THREE.SphereGeometry(0.3, 7, 3, 0, 6.283, 0, 1.2), 0x7fae46, matrix(0.2, 0.38, 0, 0, 0, 0, 1.5, 0.3, 0.7)); for (let i = 0; i < 3; i++) { b.cyl(0.02, 0.03, 0.13, 0xf2e6d0, -0.35 + i * 0.13, 0.48, 0.06, 5); b.add(new THREE.SphereGeometry(0.07, 7, 4, 0, 6.283, 0, 1.6), 0xd86a4a, matrix(-0.35 + i * 0.13, 0.53, 0.06)); } },
  shell: (b) => { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.3; b.add(new THREE.SphereGeometry(0.11, 6, 4), i % 2 ? 0xffe4d2 : 0xffb8a4, matrix(Math.sin(a) * 0.1, 0.05, -Math.cos(a) * 0.1, 0, -a, 0, 0.35, 0.4, 1.2)); } },
  glowshell: (b) => { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.3; glowPart(b, new THREE.SphereGeometry(0.11, 6, 4), i % 2 ? 0xa8e8ff : 0x7ab8f8, 1.7, matrix(Math.sin(a) * 0.1, 0.05, -Math.cos(a) * 0.1, 0, -a, 0, 0.35, 0.4, 1.2)); } },
  starfish: (b) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.add(new THREE.ConeGeometry(0.075, 0.26, 5), 0xff9a5a, matrix(Math.cos(a) * 0.12, 0.035, Math.sin(a) * 0.12, 0, -a, -Math.PI / 2, 1, 1, 0.5)); } b.sphere(0.075, 0xffb87a, 0, 0.045, 0, 1, 0.6, 1, 7); },
  driftwood: (b) => { limb(b, 0.12, 1.8, 0xc2ac90, -0.8, 0.12, 0, -1.5); limb(b, 0.07, 0.8, 0xcfbca2, 0, 0.16, 0, -1, 0.9); limb(b, 0.06, 0.6, 0xb8a284, 0.3, 0.14, 0, -0.7, -0.8); },
  haybale: (b) => { b.add(new THREE.CylinderGeometry(0.62, 0.62, 1, 18), 0xe6c05a, matrix(0, 0.6, 0, Math.PI / 2, 0, 0.3), { jitter: 0.25 }); for (const s of [-1, 1]) for (let i = 1; i < 4; i++) b.add(new THREE.TorusGeometry(i * 0.17, 0.018, 4, 16), 0xb8913a, matrix(0, 0.6, s * 0.505)); b.add(new THREE.TorusGeometry(0.625, 0.02, 4, 18), 0x8a5a3a, matrix(0, 0.6, 0.2)); b.add(new THREE.TorusGeometry(0.625, 0.02, 4, 18), 0x8a5a3a, matrix(0, 0.6, -0.2)); },
  cable: (b) => { b.cyl(0.09, 0.12, 1.1, 0x5a5f72, 0, 0.55, 0, 8); b.cyl(0.16, 0.16, 0.08, 0xe8b830, 0, 1.1, 0, 10); glowPart(b, new THREE.SphereGeometry(0.13, 10, 8), 0xfff08a, 1.8, matrix(0, 1.27, 0)); b.box(0.34, 0.12, 0.34, 0x4a4f60, 0, 0.06, 0); },
  petalpile: (b, p) => { for (let i = 0; i < 12; i++) { const a = i * 2.4, d = Math.sqrt(i) * 0.13; b.add(new THREE.CircleGeometry(0.075, 6), i % 3 ? p.blossom : 0xfff0f5, matrix(Math.cos(a) * d, 0.03 + (i % 3) * 0.012, Math.sin(a) * d, -1.35 + (i % 3) * 0.2, a, 0, 1, 0.65, 1)); } },
  stonelamp: (b) => { b.cyl(0.26, 0.32, 0.18, 0x9a938c, 0, 0.09, 0, 6); b.cyl(0.11, 0.14, 0.62, 0xa8a198, 0, 0.48, 0, 6); b.cyl(0.26, 0.17, 0.12, 0x9a938c, 0, 0.85, 0, 6); glowPart(b, new THREE.BoxGeometry(0.24, 0.24, 0.24), 0xffd08a, 1.6, matrix(0, 1.03, 0)); b.add(new THREE.ConeGeometry(0.4, 0.26, 6), 0x8a847e, matrix(0, 1.28, 0)); b.sphere(0.07, 0x8a847e, 0, 1.43, 0, 1, 1, 1, 6); },
  shroom: (b) => { for (let i = 0; i < 4; i++) { const a = i * 1.9, d = i ? 0.2 : 0, k = i ? 0.55 + (i % 2) * 0.25 : 1; b.cyl(0.04 * k, 0.06 * k, 0.26 * k, 0xf4e8d4, Math.cos(a) * d, 0.13 * k, Math.sin(a) * d, 6); b.add(new THREE.SphereGeometry(0.15 * k, 9, 5, 0, 6.283, 0, 1.6), [0xd8483a, 0xe8883a, 0xb86a3a, 0xd8483a][i], matrix(Math.cos(a) * d, 0.24 * k, Math.sin(a) * d, 0, 0, 0, 1, 0.8, 1)); if (i < 2) for (let j = 0; j < 5; j++) b.sphere(0.022 * k, 0xffffff, Math.cos(a) * d + Math.cos(j * 1.26) * 0.09 * k, 0.33 * k, Math.sin(a) * d + Math.sin(j * 1.26) * 0.09 * k, 1, 0.6, 1, 4); } },
  fernlet: (b, p) => fronds(b, { n: 7, len: 0.72, w: 0.36, lean: 0.95, c0: shade(p.leaf, 0.75), c1: p.leaf2, seed: 2 }),
  heather: (b) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, d = 0.05 + (i % 3) * 0.09, H = 0.3 + (i % 3) * 0.09; b.cyl(0.012, 0.016, H, 0x6a7a50, Math.cos(a) * d, H / 2, Math.sin(a) * d, 3); for (let k = 0; k < 4; k++) b.sphere(0.036, k % 2 ? 0xb47ac8 : 0xd8a2e6, Math.cos(a) * d + Math.cos(k * 2) * 0.025, H * 0.55 + k * 0.055, Math.sin(a) * d + Math.sin(k * 2) * 0.025, 1, 1, 1, 4); } },
  cairn: (b, p) => { let y = 0; for (let i = 0; i < 5; i++) { const r = 0.34 - i * 0.055; b.add(lumpy(new THREE.IcosahedronGeometry(r, 1), 0.12, i + 1), shade(p.rock, 0.95 + (i % 2) * 0.16), matrix((i % 2 - 0.5) * 0.06, y + r * 0.42, 0, 0, i, 0, 1.1, 0.5, 1), { shade: 0.2 }); y += r * 0.8; } },
  feather: (b) => fronds(b, { n: 1, y: 0.05, len: 0.55, w: 0.2, lean: 1.45, c0: 0xffffff, c1: 0xcfe4ff, seed: 3 }),
  cinder: (b) => { for (let i = 0; i < 5; i++) { const a = i * 2.4; b.add(new THREE.DodecahedronGeometry(0.09 + (i % 3) * 0.035, 0), 0x4a3c3c, matrix(Math.cos(a) * 0.17, 0.06, Math.sin(a) * 0.17, i, i, 0)); } glowPart(b, new THREE.DodecahedronGeometry(0.06, 0), 0xff6a22, 2.4, matrix(0.02, 0.07, 0.03)); },
  vent: (b) => { b.add(lumpy(new THREE.CylinderGeometry(0.3, 0.62, 0.48, 9, 2, true), 0.25, 3, false), 0x4c3e3c, matrix(0, 0.2, 0), { shade: 0.3 }); glowPart(b, new THREE.CircleGeometry(0.29, 10), 0xff7a2a, 2.6, matrix(0, 0.38, 0, -Math.PI / 2, 0, 0)); },
  obsidian: (b) => { for (let i = 0; i < 4; i++) { const a = i * 2.2, g = new THREE.ConeGeometry(0.11, 0.5 + (i % 3) * 0.24, 4).toNonIndexed(); g.computeVertexNormals(); b.add(g, i % 2 ? 0x3a3044 : 0x544660, matrix(Math.cos(a) * 0.13, 0.26, Math.sin(a) * 0.13, Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35)); } },
  glowflower: (b) => { b.cyl(0.013, 0.017, 0.42, 0x4f8a78, 0, 0.21, 0, 3); for (let i = 0; i < 5; i++) { const a = i * 1.2566; glowPart(b, new THREE.SphereGeometry(0.075, 6, 4), 0x9fd8ff, 1.75, matrix(Math.cos(a) * 0.075, 0.45, Math.sin(a) * 0.075, 0, -a, 0.6, 1.15, 0.32, 0.7)); } glowPart(b, new THREE.SphereGeometry(0.045, 6, 5), 0xfff4b0, 2.6, matrix(0, 0.46, 0)); },
  moonstone: (b) => { b.add(new THREE.DodecahedronGeometry(0.17, 0), 0xaab4dc, matrix(0, 0.1, 0, 0.4, 0.3, 0, 1, 0.8, 1)); glowPart(b, new THREE.OctahedronGeometry(0.09, 0), 0xc8e0ff, 1.9, matrix(0.03, 0.27, 0, 0, 0.5, 0.2, 0.8, 1.5, 0.8)); },
  reedlet: (b, p) => { fronds(b, { n: 6, len: 0.95, w: 0.07, lean: 0.24, cell: LEAF_CELLS.solid, c0: shade(p.leaf, 0.7), c1: 0xb8ba7a, seed: 2 }); b.cyl(0.013, 0.016, 0.95, 0x8a9058, 0.03, 0.47, 0, 3); b.cyl(0.042, 0.042, 0.22, 0x7c4c28, 0.03, 0.98, 0, 6); },
  willowisp: (b) => { b.cyl(0.03, 0.045, 0.85, 0x5a5040, 0, 0.42, 0, 5); b.box(0.19, 0.03, 0.19, 0x4a4236, 0, 0.86, 0); glowPart(b, new THREE.SphereGeometry(0.085, 8, 6), 0x9ff4c8, 2.2, matrix(0, 0.98, 0)); b.add(new THREE.ConeGeometry(0.15, 0.13, 6), 0x4a4236, matrix(0, 1.13, 0)); },
  icespike: (b) => { for (let i = 0; i < 4; i++) { const a = i * 2.2, H = 0.45 + (i % 3) * 0.28, g = new THREE.ConeGeometry(0.11, H, 5).toNonIndexed(); g.computeVertexNormals(); b.add(g, i % 2 ? 0xb8e6f8 : 0xe2f7ff, matrix(Math.cos(a) * 0.14, H / 2 - 0.03, Math.sin(a) * 0.14, Math.sin(a) * 0.22, a, -Math.cos(a) * 0.22)); } },
  snowball: (b) => { b.sphere(0.26, 0xf6fbff, 0, 0.06, 0, 1.5, 0.6, 1.2, 9); b.sphere(0.17, 0xffffff, 0.3, 0.05, 0.14, 1.3, 0.6, 1, 8); },
  snowlamp: (b) => { b.sphere(0.36, 0xf4fafe, 0, 0.3, 0, 1, 1, 1, 12); b.sphere(0.26, 0xf8fcff, 0, 0.78, 0, 1, 1, 1, 12); b.sphere(0.19, 0xffffff, 0, 1.12, 0, 1, 1, 1, 12); b.add(new THREE.ConeGeometry(0.035, 0.2, 6), 0xff8a3a, matrix(0, 1.12, 0.26, Math.PI / 2, 0, 0)); for (const s of [-1, 1]) { b.sphere(0.022, 0x2a2a3a, s * 0.065, 1.18, 0.17, 1, 1, 1, 5); limb(b, 0.022, 0.5, 0x6a4a34, s * 0.2, 0.82, 0, -s * 1.1); } b.add(new THREE.TorusGeometry(0.21, 0.05, 6, 14), 0xe04a5a, matrix(0, 0.96, 0, Math.PI / 2, 0, 0)); b.cyl(0.14, 0.15, 0.2, 0x3a4a72, 0, 1.36, 0, 10); b.cyl(0.24, 0.24, 0.03, 0x3a4a72, 0, 1.27, 0, 12); },
  orchid: (b) => { b.cyl(0.014, 0.018, 0.5, 0x5f9a4a, 0, 0.25, 0, 3); for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.add(new THREE.SphereGeometry(0.06, 5, 3), i ? 0xf08ae0 : 0xffe07a, matrix((k - 1) * 0.07 + Math.cos(a) * 0.055, 0.36 + k * 0.09, 0.04 + Math.sin(a) * 0.055, 0.8, 0, 0, 1, 0.4, 0.8)); } },
  root: (b) => { b.add(new THREE.TorusGeometry(0.8, 0.13, 7, 14, 2.6), 0x7a5a40, matrix(0, -0.1, 0, 0, 0.3, 0.27, 1, 0.75, 1), { shade: 0.3 }); b.add(new THREE.SphereGeometry(0.2, 6, 3, 0, 6.283, 0, 1.2), 0x7fb84a, matrix(0, 0.58, 0, 0, 0, 0, 1.6, 0.3, 0.8)); },
  bone: (b) => { b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 7), 0xf2e8d4, matrix(0, 0.07, 0, 0, 0.5, Math.PI / 2)); for (const s of [-1, 1]) for (const k of [-1, 1]) b.sphere(0.075, 0xf6eedc, s * 0.3 * Math.cos(0.5) + k * 0.03, 0.08, -s * 0.3 * Math.sin(0.5) + k * 0.05, 1, 1, 1, 7); },
  drygrass: (b, p) => { for (let i = 0; i < 9; i++) blade(b, { x: Math.cos(i * 2.4) * 0.1, z: Math.sin(i * 2.4) * 0.1, a: i * 2.4, h: 0.45 + (i % 3) * 0.14, w: 0.045, curve: 0.55, c0: 0x8f7838, c1: 0xf0d488 }); },
  pebbles: (b, p) => { for (let i = 0; i < 6; i++) { const a = i * 2.4, d = Math.sqrt(i) * 0.14; b.add(new THREE.DodecahedronGeometry(0.05 + (i % 3) * 0.03, 0), shade(p.rock, 0.9 + (i % 3) * 0.16), matrix(Math.cos(a) * d, 0.03, Math.sin(a) * d, i, i, 0, 1, 0.65, 1)); } },
  shard: (b) => { for (let i = 0; i < 4; i++) { const a = i * 2.2, H = 0.3 + (i % 3) * 0.2, g = new THREE.OctahedronGeometry(0.1, 0); glowPart(b, g, [0x9ee8ff, 0xb48cff, 0xd8b8ff, 0x8ab8ff][i], 1.12, matrix(Math.cos(a) * 0.13, H * 0.5, Math.sin(a) * 0.13, Math.sin(a) * 0.35, a, -Math.cos(a) * 0.35, 0.8, H * 5, 0.8)); } },
  jelly: (b) => { glowPart(b, new THREE.SphereGeometry(0.2, 10, 6, 0, 6.283, 0, 1.7), 0xa89cff, 1.5, matrix(0, 1.25, 0)); for (let i = 0; i < 6; i++) { const a = i * 1.047; glowPart(b, new THREE.CylinderGeometry(0.012, 0.004, 0.55, 3), 0xc8d8ff, 1.3, matrix(Math.cos(a) * 0.12, 0.95, Math.sin(a) * 0.12)); } },
  pot: (b) => { b.add(new THREE.LatheGeometry([[0.12, 0], [0.26, 0.14], [0.3, 0.34], [0.2, 0.56], [0.13, 0.66], [0.19, 0.74]].map(([x, y]) => new THREE.Vector2(x, y)), 14), 0xc8663a, null, { shade: 0.25 }); for (const y of [0.24, 0.44]) b.add(new THREE.TorusGeometry(y < 0.3 ? 0.292 : 0.262, 0.02, 4, 16), 0xf2d49a, matrix(0, y, 0, Math.PI / 2, 0, 0)); },
  desertflower: (b) => { fronds(b, { n: 6, len: 0.3, w: 0.09, lean: 0.9, cell: LEAF_CELLS.solid, c0: 0x6f9a62, c1: 0xb8d08a, seed: 2 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; b.add(new THREE.SphereGeometry(0.065, 6, 3), 0xff8a4a, matrix(Math.cos(a) * 0.075, 0.24, Math.sin(a) * 0.075, 0, -a, 0.5, 1.2, 0.35, 0.7)); } b.sphere(0.045, 0xffe07a, 0, 0.26, 0, 1, 1, 1, 6); },
  cloudpuff: (b) => { blob(b, 0.32, 0xffffff, 0, 0.18, 0, 1.4, 0.6, 1.1, 2, 2); blob(b, 0.22, 0xf0f5ff, 0.36, 0.14, 0.1, 1.2, 0.6, 1, 3, 2); blob(b, 0.2, 0xf6f8ff, -0.34, 0.12, 0, 1.2, 0.6, 1, 4, 2); },
  goldflower: (b) => petals(b, 0xffe28a, 7, 0.36, 0.085, 0xfffbe0)
};
export function decorGeometry(kind, pal) { const b = new Builder(); (DECOR[kind] || DECOR.daisy)(b, { leaf: 0x5fa845, leaf2: 0x9bd05a, blossom: 0xf7a8c8, rock: 0x8d8f7a, ...pal }); return b.build(); }
export const DECOR_KINDS = Object.keys(DECOR);
