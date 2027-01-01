// Modelle der Möbel und Requisiten (im Code gebaut, eingefärbte Ecken). Ursprung: Mitte unten, Vorderseite −z.
import * as THREE from 'three';
import { Prop } from '../../../shared/src/props';
import { merge, tint } from './models';

type G = THREE.BufferGeometry;
const box = (c: number, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0, rx = 0, rz = 0): G => {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  if (ry) g.rotateY(ry);
  return tint(g.translate(x, y, z), c);
};
const cyl = (c: number, x: number, y: number, z: number, r0: number, r1: number, h: number, n = 14, axis: 'x' | 'y' | 'z' = 'y'): G => {
  const g = new THREE.CylinderGeometry(r1, r0, h, n);
  if (axis === 'x') g.rotateZ(Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return tint(g.translate(x, y, z), c);
};
const ball = (c: number, x: number, y: number, z: number, r: number, sy = 1, d = 1): G => {
  const g = new THREE.IcosahedronGeometry(r, d);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const k = 0.9 + 0.18 * Math.sin(p.getX(i) * 13 + p.getY(i) * 7.3 + x * 5) * Math.cos(p.getZ(i) * 11 + z * 3);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sy, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return tint(g.translate(x, y, z), c);
};
/** Laub: hell oben, dunkel unten */
function leaves(gs: G[], lo: number, hi: number, y0: number, y1: number): G[] {
  const a = new THREE.Color(lo),
    b = new THREE.Color(hi),
    c = new THREE.Color();
  for (const g of gs) {
    const p = g.attributes.position as THREE.BufferAttribute,
      q = g.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      c.copy(a).lerp(b, THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1));
      q.setXYZ(i, c.r, c.g, c.b);
    }
  }
  return gs;
}

const WOOD = 0x9a6a3e,
  WOOD2 = 0x7a4e2c,
  LIGHT = 0xc99a62,
  STEEL = 0x8c96a6,
  DARK = 0x2c313d,
  STONE = 0xa9a59c;

const MODELS: Record<number, () => G[]> = {
  [Prop.Sofa]: () => [
    box(0x3f7fa8, 0, 0.24, 0.02, 2, 0.32, 0.84),
    box(0x3a769c, 0, 0.6, 0.34, 2, 0.5, 0.22),
    box(0x35698a, -0.9, 0.42, 0, 0.2, 0.4, 0.86),
    box(0x35698a, 0.9, 0.42, 0, 0.2, 0.4, 0.86),
    box(0x58a0cc, -0.4, 0.46, -0.06, 0.76, 0.14, 0.66),
    box(0x58a0cc, 0.4, 0.46, -0.06, 0.76, 0.14, 0.66),
    box(0xffb02e, -0.62, 0.66, 0.16, 0.34, 0.32, 0.12, 0.3, -0.3),
    ...[-0.85, 0.85].map((x) => box(WOOD2, x, 0.05, -0.3, 0.08, 0.1, 0.08)),
  ],
  [Prop.Table]: () => [box(LIGHT, 0, 0.74, 0, 1.6, 0.08, 0.9), ...[[-0.7, -0.36], [0.7, -0.36], [-0.7, 0.36], [0.7, 0.36]].map(([x, z]) => box(WOOD, x!, 0.36, z!, 0.09, 0.7, 0.09)), cyl(0xe8e2d4, 0.3, 0.84, 0.05, 0.1, 0.13, 0.12), box(0xc4574a, -0.35, 0.8, -0.1, 0.3, 0.05, 0.22, 0.4)],
  [Prop.Shelf]: () => [
    box(WOOD2, -0.67, 0.95, 0, 0.06, 1.9, 0.4),
    box(WOOD2, 0.67, 0.95, 0, 0.06, 1.9, 0.4),
    box(WOOD2, 0, 0.95, 0.18, 1.34, 1.9, 0.04),
    ...[0.08, 0.55, 1.02, 1.49, 1.87].map((y) => box(WOOD, 0, y, 0, 1.34, 0.05, 0.4)),
    ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4, 5, 6].map((k) => ((r * 3 + k) % 6 === 4 ? box(0xe8c95a, -0.5 + k * 0.16, 0.2 + r * 0.47, 0, 0.12, 0.18, 0.16) : box([0xc4574a, 0x3f7fa8, 0x4c9a5a, 0xe0b04a, 0x7a5aa8][(k + r * 2) % 5]!, -0.5 + k * 0.16, 0.24 + r * 0.47 + (k % 3) * 0.01, 0.02, 0.09, 0.28 + (k % 3) * 0.03, 0.22)))),
  ],
  [Prop.Bed]: () => [
    box(WOOD, 0, 0.22, 0, 1.5, 0.22, 2.1),
    box(0xf0ece2, 0, 0.42, 0, 1.42, 0.22, 2),
    box(0x5a78c4, 0, 0.47, -0.3, 1.48, 0.2, 1.4),
    box(0x7f9ae0, 0, 0.5, 0.42, 1.5, 0.18, 0.2),
    box(0xffffff, -0.35, 0.58, 0.76, 0.56, 0.15, 0.36),
    box(0xffffff, 0.35, 0.58, 0.76, 0.56, 0.15, 0.36),
    box(WOOD2, 0, 0.5, 1.02, 1.5, 0.8, 0.08),
  ],
  [Prop.Fridge]: () => [box(0xe6ebf0, 0, 0.95, 0.03, 0.8, 1.9, 0.66), box(0xd3dae2, 0, 1.32, -0.32, 0.78, 1.08, 0.05), box(0xd3dae2, 0, 0.42, -0.32, 0.78, 0.68, 0.05), box(STEEL, -0.3, 1.1, -0.37, 0.04, 0.4, 0.05), box(STEEL, -0.3, 0.6, -0.37, 0.04, 0.26, 0.05), box(0xff6b6b, 0.15, 1.5, -0.35, 0.14, 0.1, 0.02), box(0xffd23f, 0.02, 1.36, -0.35, 0.1, 0.12, 0.02)],
  [Prop.Cupboard]: () => [box(WOOD, 0, 0.46, 0.02, 1.5, 0.84, 0.48), box(LIGHT, 0, 0.92, 0, 1.56, 0.07, 0.56), ...[-0.5, 0, 0.5].flatMap((x) => [box(WOOD2, x, 0.46, -0.24, 0.44, 0.7, 0.03), box(0xe0c060, x + 0.14, 0.5, -0.27, 0.04, 0.1, 0.03)]), box(DARK, -0.35, 1.13, 0.05, 0.5, 0.34, 0.08), cyl(0x4c9a5a, 0.45, 1.05, 0.02, 0.09, 0.13, 0.18)],
  [Prop.Desk]: () => [box(0xd8dde4, 0, 0.76, 0, 1.6, 0.06, 0.8), box(STEEL, -0.72, 0.38, 0, 0.06, 0.74, 0.7), box(0xb9c2cc, 0.55, 0.38, 0, 0.42, 0.72, 0.7), box(DARK, -0.1, 1.08, 0.2, 0.7, 0.42, 0.05), box(0x2f8fd0, -0.1, 1.08, 0.172, 0.62, 0.34, 0.01), box(DARK, -0.1, 0.83, 0.2, 0.08, 0.12, 0.08), box(0x3b414e, -0.1, 0.8, -0.12, 0.5, 0.03, 0.18), box(0xffffff, 0.5, 0.8, -0.05, 0.24, 0.02, 0.32, 0.2)],
  [Prop.Locker]: () => [-0.3, 0, 0.3].flatMap((x) => [box(0x5f86a8, x, 0.95, 0.02, 0.29, 1.88, 0.48), box(0x7299bb, x, 0.95, -0.24, 0.25, 1.78, 0.03), box(DARK, x, 1.6, -0.262, 0.16, 0.03, 0.01), box(DARK, x, 1.52, -0.262, 0.16, 0.03, 0.01), box(0xd8dde4, x + 0.08, 1, -0.265, 0.03, 0.12, 0.02)]),
  [Prop.Rack]: () => [
    ...[[-1.25, -0.4], [1.25, -0.4], [-1.25, 0.4], [1.25, 0.4]].map(([x, z]) => box(0x3b6fd0, x!, 1.15, z!, 0.08, 2.3, 0.08)),
    ...[0.12, 0.95, 1.78].map((y) => box(0xe88a3c, 0, y, 0, 2.56, 0.08, 0.86)),
    ...[[-0.8, 0.45, 0.62, 0xc99a62], [0, 0.4, 0.5, 0xb98850], [0.8, 0.46, 0.64, 0xc99a62], [-0.6, 1.3, 0.6, 0xb98850], [0.35, 1.26, 0.5, 0x6a8ab0], [0.95, 1.3, 0.6, 0xc99a62], [-0.2, 2.06, 0.46, 0xc99a62]].map(([x, y, s, c]) => box(c!, x!, y!, 0, s!, s!, 0.62)),
  ],
  [Prop.Machine]: () => [box(0x49566a, 0, 0.6, 0, 1.6, 1.2, 1.2), box(0xffb02e, 0, 0.12, -0.6, 1.62, 0.14, 0.04), box(0x323b49, 0, 1.28, 0.1, 1.3, 0.24, 0.9), cyl(STEEL, 0.5, 1.4, 0.25, 0.14, 0.14, 0.3), box(DARK, -0.35, 0.86, -0.62, 0.6, 0.36, 0.05), box(0x3ff2a0, -0.35, 0.9, -0.65, 0.5, 0.2, 0.02), cyl(0xe04a3a, 0.36, 0.95, -0.63, 0.08, 0.08, 0.08, 12, 'z'), cyl(0x3ad06a, 0.58, 0.95, -0.63, 0.06, 0.06, 0.08, 12, 'z')],
  [Prop.Barrel]: () => [cyl(0xffffff, 0, 0.55, 0, 0.34, 0.34, 1.08, 18), cyl(0xdddddd, 0, 0.36, 0, 0.36, 0.36, 0.05, 18), cyl(0xdddddd, 0, 0.74, 0, 0.36, 0.36, 0.05, 18), cyl(0xdddddd, 0, 1.08, 0, 0.36, 0.36, 0.05, 18), cyl(0x555b66, 0.14, 1.12, 0, 0.05, 0.05, 0.04, 8)],
  [Prop.Pallet]: () => [...[-0.5, -0.25, 0, 0.25, 0.5].map((x) => box(LIGHT, x, 0.14, 0, 0.2, 0.05, 1.3)), ...[-0.5, 0, 0.5].map((z) => box(WOOD, 0, 0.06, z, 1.3, 0.1, 0.12)), box(0xb98850, -0.3, 0.42, -0.28, 0.6, 0.5, 0.6), box(0xc99a62, 0.32, 0.4, -0.3, 0.54, 0.46, 0.54), box(0xc99a62, -0.26, 0.41, 0.34, 0.64, 0.48, 0.56), box(0xb98850, 0.34, 0.38, 0.32, 0.5, 0.42, 0.58), box(0xc99a62, 0, 0.82, 0, 0.6, 0.36, 0.6, 0.2), box(0xe8ddc4, 0, 1.005, 0, 0.1, 0.01, 0.6, 0.2)],
  [Prop.HayRound]: () => [cyl(0xe3c050, 0, 0.8, 0, 0.8, 0.8, 1.46, 22, 'x'), cyl(0xc9a23c, 0.735, 0.8, 0, 0.62, 0.62, 0.02, 20, 'x'), cyl(0xc9a23c, -0.735, 0.8, 0, 0.62, 0.62, 0.02, 20, 'x'), cyl(0xf0d472, 0.75, 0.8, 0, 0.3, 0.3, 0.02, 16, 'x'), cyl(0xb8862e, -0.35, 0.8, 0, 0.812, 0.812, 0.05, 22, 'x'), cyl(0xb8862e, 0.35, 0.8, 0, 0.812, 0.812, 0.05, 22, 'x')],
  [Prop.Bench]: () => [...[-0.18, 0, 0.18].map((z) => box(0xb9804a, 0, 0.44, z - 0.05, 1.8, 0.05, 0.14)), ...[0.62, 0.8].map((y) => box(0xb9804a, 0, y, 0.25 + (y - 0.6) * 0.3, 1.8, 0.13, 0.04, 0, -0.2)), ...[-0.75, 0.75].flatMap((x) => [box(DARK, x, 0.21, -0.18, 0.07, 0.42, 0.07), box(DARK, x, 0.45, 0.24, 0.07, 0.9, 0.07, 0, -0.12), box(DARK, x, 0.4, 0, 0.07, 0.05, 0.5)])],
  [Prop.TrashCan]: () => [cyl(0x3f5a4a, 0, 0.45, 0, 0.25, 0.28, 0.86, 14), cyl(0x2c3f35, 0, 0.92, 0, 0.3, 0.3, 0.06, 14), cyl(0x37503f, 0, 0.99, 0, 0.3, 0.1, 0.1, 14), box(DARK, 0, 0.72, -0.27, 0.26, 0.12, 0.04)],
  [Prop.Planter]: () => [box(STONE, 0, 0.26, 0, 1.5, 0.52, 0.9), box(0xbdb9b0, 0, 0.52, 0, 1.58, 0.08, 0.98), box(0x4a3422, 0, 0.54, 0, 1.36, 0.06, 0.76), ...leaves([ball(0, -0.42, 0.78, 0, 0.36), ball(0, 0.05, 0.86, 0.06, 0.4), ball(0, 0.46, 0.78, -0.04, 0.34)], 0x2a6a24, 0x7cc83e, 0.5, 1.2), ball(0xff7aa8, -0.3, 1.08, -0.2, 0.08, 1, 0), ball(0xffd23f, 0.2, 1.14, -0.24, 0.08, 1, 0), ball(0xff7aa8, 0.55, 1, -0.24, 0.07, 1, 0)],
  [Prop.Hydrant]: () => [cyl(0xd93a2e, 0, 0.08, 0, 0.2, 0.2, 0.1, 12), cyl(0xe04436, 0, 0.38, 0, 0.13, 0.13, 0.55, 12), cyl(0xd93a2e, 0, 0.68, 0, 0.17, 0.17, 0.06, 12), ball(0xe04436, 0, 0.72, 0, 0.13, 0.9), cyl(0xffd23f, 0, 0.48, 0, 0.07, 0.07, 0.42, 10, 'x'), cyl(0xffd23f, 0, 0.42, -0.14, 0.09, 0.09, 0.1, 10, 'z')],
  [Prop.Mailbox]: () => [box(WOOD, 0, 0.45, 0, 0.1, 0.9, 0.1), box(0x3a78d0, 0, 0.98, 0, 0.36, 0.2, 0.5), cyl(0x3a78d0, 0, 1.08, 0, 0.18, 0.18, 0.5, 14, 'z'), box(0xe04436, 0.2, 1.14, 0.06, 0.03, 0.22, 0.05), box(0xe04436, 0.2, 1.24, 0.12, 0.03, 0.08, 0.16)],
  [Prop.Sign]: () => [cyl(STEEL, 0, 1.3, 0, 0.045, 0.045, 2.6, 10), box(0x2a6ad0, 0, 2.25, -0.06, 1.1, 0.34, 0.05), box(0xffffff, 0, 2.25, -0.09, 0.98, 0.05, 0.01), box(0x3a9a5a, 0.05, 1.86, -0.06, 0.9, 0.28, 0.05), box(0xffffff, 0.05, 1.86, -0.09, 0.78, 0.045, 0.01)],
  [Prop.Lamp]: () => [cyl(DARK, 0, 0.2, 0, 0.17, 0.12, 0.4, 12), cyl(0x3b4252, 0, 2.4, 0, 0.07, 0.055, 4.4, 10), box(0x3b4252, 0, 4.6, -0.5, 0.07, 0.07, 1.1), box(DARK, 0, 4.58, -1.05, 0.26, 0.1, 0.5), box(0xfff0c0, 0, 4.52, -1.05, 0.2, 0.04, 0.42), cyl(0x5a6274, 0, 2.7, 0, 0.09, 0.09, 0.06, 12)],
  [Prop.Dumpster]: () => [box(0x2f8a58, 0, 0.6, 0, 2, 0.96, 1.1), box(0x27704a, 0, 0.92, -0.58, 2.06, 0.1, 0.06), ...[-0.7, 0, 0.7].map((x) => box(0x27704a, x, 0.56, -0.57, 0.1, 0.8, 0.05)), box(0x1d2530, -0.5, 1.13, 0, 0.98, 0.07, 1.16, 0, 0.06), box(0x1d2530, 0.5, 1.16, 0, 0.98, 0.07, 1.16, 0, 0.1), ...[[-0.85, -0.45], [0.85, -0.45], [-0.85, 0.45], [0.85, 0.45]].map(([x, z]) => cyl(DARK, x!, 0.08, z!, 0.08, 0.08, 0.1, 8, 'x'))],
  [Prop.Hedge]: () => leaves([box(0, 0, 0.5, 0, 2.5, 0.96, 0.62), ...[-1, -0.6, -0.2, 0.2, 0.6, 1].flatMap((x, i) => [ball(0, x, 0.98, (i % 2 ? 0.08 : -0.08), 0.3, 0.55), ball(0, x, 0.55, -0.26, 0.28), ball(0, x + 0.15, 0.5, 0.26, 0.28)])], 0x1f5a1e, 0x7cc83e, 0, 1.15),
  [Prop.Vending]: () => [box(0x7a2ee0, 0, 0.98, 0.03, 1, 1.94, 0.76), box(0x1a1433, -0.12, 1.2, -0.37, 0.66, 1.2, 0.05), ...[0.78, 1.12, 1.46].flatMap((y, r) => [-0.32, -0.12, 0.08].map((x, k) => box([0x3ff2ff, 0xffb02e, 0xff4fa8, 0x7aff8a][(r + k) % 4]!, x, y, -0.4, 0.13, 0.2, 0.05))), box(0x3ff2ff, 0, 1.88, -0.38, 0.9, 0.1, 0.04), box(DARK, 0.35, 1.25, -0.38, 0.18, 0.4, 0.04), box(0x7aff8a, 0.35, 1.36, -0.405, 0.12, 0.1, 0.02), box(DARK, -0.1, 0.36, -0.38, 0.6, 0.2, 0.05), box(0x5a1fb0, 0, 0.05, 0, 1.02, 0.1, 0.8)],
  [Prop.CafeTable]: () => [cyl(0xf4efe4, 0, 0.73, 0, 0.48, 0.48, 0.05, 20), cyl(STEEL, 0, 0.36, 0, 0.04, 0.04, 0.7, 8), cyl(STEEL, 0, 0.03, 0, 0.26, 0.2, 0.05, 14), cyl(WOOD, 0, 1.4, 0, 0.03, 0.03, 1.4, 8), ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const g = new THREE.CylinderGeometry(0.02, 1.25, 0.42, 1, 1, true, (k * Math.PI) / 4, Math.PI / 4); return tint(g.translate(0, 2.05, 0), k % 2 ? 0xffffff : 0xe8503c); })],
  [Prop.Barrier]: () => {
    const s = new THREE.Shape();
    s.moveTo(-0.28, 0); s.lineTo(0.28, 0); s.lineTo(0.26, 0.2); s.lineTo(0.11, 0.42); s.lineTo(0.09, 0.9); s.lineTo(-0.09, 0.9); s.lineTo(-0.11, 0.42); s.lineTo(-0.26, 0.2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false }).translate(0, 0, -1).rotateY(Math.PI / 2);
    return [tint(g, 0xc4c2bb), ...[-0.66, 0, 0.66].map((x) => box(0xff7a2e, x, 0.68, 0, 0.3, 0.16, 0.21))];
  },
  [Prop.Sandbags]: () => [0, 1, 2].flatMap((r) => Array.from({ length: 4 - (r % 2) }, (_, k) => {
    const g = new THREE.SphereGeometry(0.3, 8, 6).scale(1, 0.5, r === 2 ? 0.95 : 1.15);
    return tint(g.translate(-0.82 + k * 0.55 + (r % 2) * 0.27, 0.15 + r * 0.27, 0), [0xc2a878, 0xb59a68, 0xcdb487][(k + r) % 3]!);
  })),
  [Prop.Cart]: () => [box(WOOD, 0, 0.62, 0, 1.3, 0.08, 2), ...[-0.62, 0.62].flatMap((x) => [box(LIGHT, x, 0.85, 0, 0.06, 0.36, 2), cyl(WOOD2, x * 1.16, 0.42, 0.2, 0.42, 0.42, 0.08, 16, 'x'), cyl(STEEL, x * 1.22, 0.42, 0.2, 0.1, 0.1, 0.06, 10, 'x')]), box(LIGHT, 0, 0.85, 0.98, 1.3, 0.36, 0.06), box(LIGHT, 0, 0.85, -0.98, 1.3, 0.36, 0.06), ball(0xe3c050, 0, 0.98, 0.1, 0.62, 0.45), ball(0xe3c050, 0.1, 0.96, -0.5, 0.42, 0.5)],
  [Prop.Campfire]: () => [...Array.from({ length: 8 }, (_, k) => ball(0x8d9096, Math.cos(k * 0.785) * 0.38, 0.07, Math.sin(k * 0.785) * 0.38, 0.12, 0.8, 0)), box(WOOD2, 0, 0.16, 0, 0.7, 0.1, 0.1, 0.5, 0, 0.2), box(WOOD2, 0, 0.18, 0, 0.7, 0.1, 0.1, -0.8, 0, -0.2), box(0x241a14, 0, 0.03, 0, 0.55, 0.04, 0.55, 0.7), ball(0xff9a2e, 0, 0.3, 0, 0.12, 1.8, 0), ball(0xffe08a, 0.03, 0.26, 0.02, 0.07, 1.8, 0)],
  [Prop.Tent]: () => {
    const g = new THREE.CylinderGeometry(1.35, 1.35, 3, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 0.83, 1);
    g.computeBoundingBox();
    g.translate(0, -g.boundingBox!.min.y, 0);
    return [tint(g.toNonIndexed(), 0xe07a2c), box(0x2c313d, 0, 0.5, -1.505, 0.7, 1, 0.02), box(0xf4efe4, 0, 1.68, 0, 0.12, 0.06, 3.06), box(0xc9641f, 0, 0.03, 0, 2.3, 0.05, 2.9)];
  },
  [Prop.Logs]: () => [[-0.36, 0.17], [0, 0.17], [0.36, 0.17], [-0.18, 0.48], [0.18, 0.48], [0, 0.8]].flatMap(([z, y], i) => [cyl(i % 2 ? 0x7a5232 : 0x6b4628, 0, y!, z!, 0.18, 0.18, 2.3 - (i % 3) * 0.08, 12, 'x'), cyl(0xe0b67c, 1.16 - (i % 3) * 0.04, y!, z!, 0.15, 0.15, 0.02, 12, 'x'), cyl(0xe0b67c, -1.16 + (i % 3) * 0.04, y!, z!, 0.15, 0.15, 0.02, 12, 'x')]),
  [Prop.Boat]: () => {
    const g = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.8, 0.75, 2).translate(0, 0.8, 0);
    return [tint(g, 0xe8f0f4), box(WOOD, 0, 0.62, 0.5, 1.4, 0.06, 0.4), box(WOOD, 0, 0.62, -0.6, 1.3, 0.06, 0.4), tint(new THREE.TorusGeometry(1, 0.05, 6, 28).rotateX(Math.PI / 2).scale(0.8, 1, 2).translate(0, 0.82, 0), 0xe04a3a), box(LIGHT, 0.3, 0.88, 0, 0.06, 0.05, 2.2, 0.15)];
  },
  [Prop.ZipPost]: () => [cyl(DARK, 0, 0.3, 0, 0.42, 0.34, 0.6, 12), cyl(STEEL, 0, 2.75, 0, 0.16, 0.13, 5, 12), box(0xffb02e, 0, 1.5, 0, 0.36, 0.5, 0.36), box(0xffb02e, 0, 3.6, 0, 0.34, 0.3, 0.34), cyl(DARK, 0, 5.2, 0, 0.3, 0.3, 0.18, 16), cyl(0x3ff2ff, 0, 5.34, 0, 0.2, 0.2, 0.12, 12)],
  [Prop.Bench2]: () => [box(0x39445a, 0, 0.45, 0, 1.9, 0.9, 0.9), box(0x59667f, 0, 0.94, 0, 2, 0.08, 1), box(0x2b3446, 0, 1.12, 0.42, 1.9, 0.36, 0.08), box(0xffb02e, 0, 0.72, -0.46, 1.9, 0.06, 0.03), box(0x3ff2ff, -0.5, 1.12, 0.37, 0.5, 0.22, 0.02), box(0xb64bff, 0.45, 1.02, -0.05, 0.6, 0.07, 0.2), cyl(STEEL, 0.75, 1.08, 0.1, 0.06, 0.06, 0.24, 10), cyl(0xe04a3a, 0.75, 1.22, 0.1, 0.09, 0.09, 0.06, 10)],
};

const cache = new Map<number, G>();
export function propGeometry(style: number): G {
  let g = cache.get(style);
  if (!g) {
    g = merge((MODELS[style] ?? MODELS[Prop.Barrel]!)());
    g.computeBoundingSphere();
    cache.set(style, g);
  }
  return g;
}
export const BARREL_COLORS = [0x3b7fd0, 0xd0483a, 0xe0a030, 0x3f9a62];
export const PROP_STYLES = Object.keys(MODELS).map(Number);
