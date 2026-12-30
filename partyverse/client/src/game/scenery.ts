import * as THREE from 'three';
import type { Board } from '@shared/board/types';
import type { GameState } from '@shared/core/types';
import { platformOf } from '@shared/core/core';
import { Rng } from '@shared/rng';
import { glow, toon } from '../render/materials';
import { Batch, Figure, loadPack, model, modelSize, type PackId } from '../render/packs';
import { water } from '../render/env';
import { label, type Fx } from '../render/fx';
import { GROUND, Terrain, noise } from './terrain';
import { box, GOLD, mesh } from './props';

/** Landschaft einer Welt: Gelände, Deko, Wahrzeichen und ihre Bewegungen */
export interface Scenery {
  root: THREE.Group;
  height(x: number, z: number): number;
  update(dt: number, s: GameState | null, fx: Fx): void;
  /** Ereignis der Welt (Vulkan, Lawine, Meteor …): Dauer in Sekunden */
  event(id: string, nodes: number[], fx: Fx): number;
}
type Upd = (dt: number, t: number, s: GameState | null, fx: Fx) => void;
const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
const V2 = (l: number[][]): THREE.Vector2[] => l.map(([x, y]) => new THREE.Vector2(x, y));

export async function buildScenery(b: Board): Promise<Scenery> {
  await Promise.all([loadPack('common'), loadPack(b.def.id as PackId)]);
  const S = SCENES[b.def.id]!;
  return S(b);
}
function kit(b: Board): { root: THREE.Group; upd: Upd[]; rng: Rng; bat: Batch; out(h: Scenery['height'], ev: Scenery['event']): Scenery } {
  const root = new THREE.Group(), upd: Upd[] = [];
  let t = 0;
  return {
    root, upd, rng: new Rng(b.nodes.length * 77 + b.def.id.length), bat: new Batch(),
    out: (height, event) => ({ root, height, event, update: (dt, s, fx) => { t += dt; for (const u of upd) u(dt, t, s, fx); } }),
  };
}
function clouds(root: THREE.Group, upd: Upd[], n: number, y: number, r: number): void {
  for (let i = 0; i < n; i++) {
    const m = model(i % 2 ? 'common/cloud-big' : 'common/cloud-small');
    const s = rnd(2, 4.4), a = (i / n) * 6.28;
    m.scale.setScalar(s);
    m.castShadow = false;
    m.position.set(Math.cos(a) * r * rnd(0.8, 1.3), y + rnd(-3, 5), Math.sin(a) * r * rnd(0.8, 1.3));
    root.add(m);
    upd.push((dt) => { m.position.x += dt * 0.5; if (m.position.x > r * 1.4) m.position.x = -r * 1.4; });
  }
}
const pivot = (x: number, y: number, z: number): THREE.Group => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };

type Used = Array<[number, number, number]>;
const SCENES: Record<string, (b: Board) => Scenery> = {
  // ───── Wurzelwild ─────
  wurzelwild: (b) => {
    const K = kit(b), { root, upd, rng, bat } = K, P = 'wurzelwild/';
    const T = new Terrain(b, GROUND['wurzelwild']!, 0.55);
    root.add(T.mesh, Object.assign(water({ size: 420, deep: 0x1f8fd0, shallow: 0x6fe0e0, mask: T.mask, maskSize: T.size }), {}));
    root.children[1]!.position.y = -0.55;
    const used: Used = [[0, 4.5, 5]];
    // Opa Knorr
    const ty = T.height(0, 4.5), tree = pivot(0, ty - 0.3, 4.5), bark = toon(0x8a5a34, { rough: 0.9 }), bark2 = toon(0x6e4526, { rough: 0.95 });
    const tr = mesh(new THREE.LatheGeometry(V2([[3.1, -0.4], [2.3, 0.5], [1.75, 1.6], [1.6, 3], [1.75, 4.4], [2.3, 5.6]]), 22), bark);
    const p = tr.geometry.attributes.position!;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.09 * Math.sin(a * 7 + p.getY(i) * 0.8) + 0.05 * Math.sin(a * 13); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    tr.geometry.computeVertexNormals();
    tree.add(tr);
    const leaf = [0x4fb238, 0x66c440, 0x8ad54b].map((c) => toon(c, { rough: 0.85 }));
    const crown = pivot(0, 6.4, 0);
    [[0, 1.4, 0, 3.3], [2.9, 0.3, 0.6, 2.4], [-2.9, 0.4, 0.3, 2.5], [1.2, 0.4, -2.6, 2.5], [-1.4, 0.2, -2.3, 2.3], [0.2, 0.1, 2.0, 1.7], [1.8, 2.6, -0.4, 2], [-1.7, 2.7, -0.5, 1.9]].forEach(([x, y, z, r], i) => {
      const g = new THREE.IcosahedronGeometry(r!, 4), q = g.attributes.position!;
      for (let k = 0; k < q.count; k++) { const n = 0.9 + 0.22 * noise(q.getX(k) * 1.5 + i * 9, q.getY(k) * 1.5 + q.getZ(k) * 1.3); q.setXYZ(k, q.getX(k) * n, q.getY(k) * n, q.getZ(k) * n); }
      g.computeVertexNormals();
      crown.add(mesh(g, leaf[i % 3]!, x, y, z));
    });
    tree.add(crown);
    const eyes: THREE.Object3D[] = [];
    for (const s of [-1, 1]) {
      const e = mesh(new THREE.SphereGeometry(0.42, 20, 14), toon(0xffffff), s * 0.68, 3.5, 1.42), pu = mesh(new THREE.SphereGeometry(0.2, 16, 12), toon(0x2a1a10), s * 0.62, 3.46, 1.76, false);
      const br = mesh(new THREE.CapsuleGeometry(0.15, 0.7, 4, 10), toon(0xeef3e0, { rough: 0.9 }), s * 0.72, 4.12, 1.62);
      br.rotation.z = Math.PI / 2 - s * 0.25;
      tree.add(e, pu, br);
      eyes.push(e, pu);
    }
    const nose = mesh(new THREE.SphereGeometry(0.42, 18, 14), bark2, 0, 2.95, 1.75);
    nose.scale.set(0.8, 1, 1.2);
    const beard = pivot(0, 2.5, 1.55);
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.27, m = mesh(new THREE.CapsuleGeometry(0.2, 0.5 + (1 - Math.abs(i - 4) / 5) * 0.9, 4, 10), toon(0xdfe9cc, { rough: 0.95 }), x, -0.3 - (1 - Math.abs(i - 4) / 5) * 0.35, 0.08 - Math.abs(x) * 0.22); beard.add(m); }
    tree.add(nose, beard);
    root.add(tree);
    let sneeze = 0;
    upd.push((dt, t) => { sneeze = Math.max(0, sneeze - dt); const q = sneeze > 0 ? Math.sin(sneeze * 22) * 0.12 * sneeze : 0; tree.scale.set(1 - q * 0.4, 1 + q, 1 - q * 0.4); crown.rotation.z = Math.sin(t * 0.8) * 0.02; crown.rotation.x = Math.sin(t * 0.63) * 0.02; beard.rotation.x = Math.sin(t * 1.3) * 0.04; const bl = t % 4 < 0.14 ? 0.1 : 1; for (const e of eyes) e.scale.y = bl; });
    // Wurzelschranken an den beiden Brücken
    for (const [seg, k] of [['wurzelA', 0], ['wurzelB', 1]] as const) {
      const f = b.nodes[b.segs[seg]![0]!]!, from = b.nodes[b.prev[f.id]![0]!]!;
      const g = pivot((f.x + from.x) / 2, (f.y + from.y) / 2, (f.z + from.z) / 2);
      g.rotation.y = Math.atan2(f.x - from.x, f.z - from.z);
      const arms = [-1, 1].map((s) => {
        const a = pivot(s * 1.5, -0.2, 0);
        const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(-s * 0.1, 1, 0), new THREE.Vector3(-s * 0.9, 1.7, 0.1), new THREE.Vector3(-s * 1.9, 1.1, 0), new THREE.Vector3(-s * 2.3, 0.2, 0)]);
        a.add(mesh(new THREE.TubeGeometry(c, 22, 0.2, 9), bark2));
        g.add(a);
        return a;
      });
      let o = 0;
      upd.push((dt, _t, s) => { const open = !!s && s.g.a === k ? 1 : 0; o += (open - o) * Math.min(1, dt * 4); arms.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * o * 1.5; a.position.y = -0.2 - o * 0.5; }); });
      root.add(g);
    }
    const bee: Array<[Figure, number, number, number]> = [];
    // Gebäude
    for (const [n, h, r] of [['building-windmill', 6.4, 3], ['building-watermill', 5.4, 3], ['building-home-a', 3.8, 2.2], ['building-home-b', 4.6, 2.4], ['building-tavern', 4.8, 3], ['building-well', 2.4, 1.6]] as const)
      for (const [x, y, z] of T.scatter(rng, 1, { gap: 3.4, front: 5, used, r, land: 5, steep: 0.35 })) { const m = model(P + n, h); m.position.set(x, y - 0.1, z); m.rotation.y = Math.atan2(-x, 14 - z) * 0.6 + Math.PI; root.add(m); }
    // Riesenpilze
    for (const [x, y, z] of T.scatter(rng, 12, { gap: 2.5, front: 2.4, used, r: 1.5 })) bat.put(P + rng.pick(['mushroom-red-tall', 'mushroom-red', 'mushroom-red-group']), x, y - 0.05, z, rng.float(0, 6), rng.float(3.2, 5.5));
    for (const [x, y, z] of T.scatter(rng, 74, { gap: 3, front: 7, used, r: 1.35, land: 1.6 })) bat.put(P + rng.pick(['tree-1-a', 'tree-1-b', 'tree-1-c', 'tree-3-a', 'tree-3-b', 'tree-7-a', 'tree-7-b', 'tree-5-a', 'tree-5-c']), x, y - 0.1, z, rng.float(0, 6), rng.float(0.95, 1.45));
    for (const [x, y, z] of T.scatter(rng, 90, { gap: 1.9, used: [], r: 0.5, land: 1 })) { const n = rng.pick(['flower-purple-a', 'flower-red-a', 'flower-yellow-a', 'flower-yellow-c', 'grass-1-c', 'grass-2-c', 'bush-1-e', 'grass-1-c', 'grass-2-c']); bat.put(P + n, x, y - 0.03, z, rng.float(0, 6), n.startsWith('bush') ? 1.1 : rng.float(1.5, 2.3)); }
    for (const [x, y, z] of T.scatter(rng, 22, { gap: 2.2, used, r: 1, land: 0.6, front: 1.5 })) bat.put(P + rng.pick(['rock-3-g', 'rock-3-n', 'rock-5-e', 'rock-6-f', 'log-large', 'stumpf', 'haybale']), x, y - 0.1, z, rng.float(0, 6), rng.float(0.9, 1.4));
    for (let i = 0; i < 26; i++) { const a = rng.float(0, 6.28), r = rng.float(35, 40); if (T.height(Math.sin(a) * r, Math.cos(a) * r) < -0.8) bat.put(P + rng.pick(['lily-large', 'waterlily-a']), Math.sin(a) * r, -0.5, Math.cos(a) * r, a, 2.6); }
    bat.build(root);
    // Bienenkörbe an den Bienenfeldern
    for (const n of b.nodes.filter((q) => q.tag === 'bienen')) {
      const l = Math.hypot(n.x, n.z), x = n.x + (n.x / l) * 2.7, z = n.z + (n.z / l) * 2.7, g = pivot(x, T.height(x, z), z);
      for (let i = 0; i < 5; i++) g.add(mesh(new THREE.TorusGeometry(0.62 - Math.abs(i - 1.4) * 0.14, 0.26, 12, 26).rotateX(Math.PI / 2), toon(i % 2 ? 0xf6b73c : 0xffcf5c, { rough: 0.8 }), 0, 0.7 + i * 0.34, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 8), bark2, 0, 0.2, 0), mesh(new THREE.SphereGeometry(0.17, 12, 10), toon(0x3a2412), 0, 0.95, 0.82));
      root.add(g);
      for (let i = 0; i < 2; i++) { const f = new Figure('bee', 0.75, 'flying'); g.add(f.root); bee.push([f, i * 3 + x, 1.4, 1.5 + i * 0.5]); }
    }
    upd.push((dt, t) => { for (const [f, o, r, h] of bee) { f.update(dt); const a = t * 1.1 + o; f.root.position.set(Math.cos(a) * r, h + Math.sin(t * 2 + o) * 0.3, Math.sin(a) * r); f.root.rotation.y = -a; } });
    upd.push((dt, _t, _s, fx) => { if (Math.random() < dt * 5) fx.add({ x: rnd(-26, 26), y: rnd(1, 6), z: rnd(-24, 24), vx: rnd(-0.4, 0.4), vy: 0.25, vz: rnd(-0.4, 0.4), life: 3, s0: 0.16, s1: 0.05, color: 0xfff6a0 }); });
    clouds(root, upd, 7, 22, 62);
    return K.out((x, z) => T.height(x, z), (id, _n, fx) => {
      if (id === 'knorrgut' || id === 'knorrschlecht') { sneeze = 1.2; for (let i = 0; i < 60; i++) fx.add({ x: rnd(-7, 7), y: ty + 8 + rnd(0, 3), z: 4 + rnd(-4, 6), vx: rnd(-3, 3), vy: rnd(1, 4), vz: rnd(-3, 4), g: 6, life: 2, s0: 0.4, s1: 0.3, shape: id === 'knorrgut' ? 1 : 0, color: id === 'knorrgut' ? 0xffd23f : 0x7a4a1e }); return 1.4; }
      if (id === 'wurzeln') { fx.burst(b.nodes[b.named['M']!]!.x, 1, b.nodes[b.named['M']!]!.z, 0x9b7a4c, 16); return 1; }
      return 0.8;
    });
  },

  // ───── Funkinsel ─────
  funkinsel: (b) => {
    const K = kit(b), { root, upd, rng, bat } = K, P = 'funkinsel/';
    const cx = 2.2, cz = -1.6;
    const T = new Terrain(b, GROUND['funkinsel']!, 0.4, (x, z, c) => { const y = Math.hypot(x - cx, z - cz); if (y < 13) c.lerp(new THREE.Color(0x4a3a40), Math.max(0, 1 - y / 13) * 0.8); });
    const sea = water({ size: 460, deep: 0x0a7fc4, shallow: 0x5ff0dc, mask: T.mask, maskSize: T.size });
    sea.position.y = -0.55;
    root.add(T.mesh, sea);
    const used: Used = [[cx, cz, 4]];
    // Vulkan
    const vy = T.height(cx, cz), vol = pivot(cx, vy - 1.6, cz), stone = toon(0x5b4348, { rough: 0.95 });
    const cone = mesh(new THREE.LatheGeometry(V2([[3.6, 0], [2.9, 1.8], [2.2, 3.6], [1.95, 4.1], [1.6, 4.0], [1.35, 3.3], [0, 3.2]]), 28), stone), q = cone.geometry.attributes.position!;
    for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), k = 1 + 0.07 * Math.sin(a * 5 + q.getY(i)) + 0.05 * Math.sin(a * 11); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); }
    cone.geometry.computeVertexNormals();
    const lavaM = toon(0xff5a14, { emissive: 0xff4a00, emissiveIntensity: 2.2 }), lava = mesh(new THREE.CircleGeometry(1.6, 28).rotateX(-Math.PI / 2), lavaM, 0, 3.55, 0, false);
    vol.add(cone, lava);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4, c = new THREE.CatmullRomCurve3([[1.5, 4.05], [2.05, 3.9], [2.5, 2.9], [3.1, 1.5], [3.7, 0.4]].map(([r, y], j) => new THREE.Vector3(Math.cos(a + j * 0.05) * r! * 1.03, y!, Math.sin(a + j * 0.05) * r! * 1.03))); vol.add(mesh(new THREE.TubeGeometry(c, 16, 0.17, 7), lavaM, 0, 0, 0, false)); }
    root.add(vol);
    let blow = 0;
    upd.push((dt, t, s, fx) => {
      blow = Math.max(0, blow - dt);
      const near = s ? s.g.a <= 1 : false;
      if (Math.random() < dt * (near ? 14 : 5)) fx.add({ x: cx + rnd(-0.8, 0.8), y: vy + 2.4, z: cz + rnd(-0.8, 0.8), vx: 0.4, vy: rnd(1.2, 2.2), life: 3, s0: 0.9, s1: 2.6, color: near ? 0x5a4a55 : 0xc9bfc9 });
      if (blow > 0 && Math.random() < dt * 60) fx.add({ x: cx, y: vy + 2.6, z: cz, vx: rnd(-7, 7), vy: rnd(8, 15), vz: rnd(-7, 7), g: 13, life: 2, s0: 0.75, s1: 0.2, color: Math.random() < 0.5 ? 0xff7a1a : 0xffc23a });
      lavaM.emissiveIntensity = 1.8 + Math.sin(t * 3) * 0.5 + (near ? 1 : 0) + blow;
      vol.position.x = cx + (blow > 0 || near ? Math.sin(t * 50) * 0.04 * (1 + blow) : 0);
    });
    // Funkturm
    const place = (n: number, r: number, gap = 3.6): Array<[number, number, number]> => T.scatter(rng, n, { gap, used, r, land: 2.4, steep: 0.4, maxY: 2.5, front: 2.5 });
    const tw = b.nodes.filter((n) => n.tag === 'turm').map((n) => { const l = Math.hypot(n.x, n.z); return [n.x + (n.x / l) * 3.4, n.z + (n.z / l) * 3.4] as const; });
    tw.forEach(([x, z], j) => {
      const g = pivot(x, T.height(x, z), z), red = toon(0xf0443e), wh = toon(0xffffff);
      used.push([x, z, 2]);
      const H = 9;
      for (let i = 0; i < 4; i++) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) { const a = 1.1 - i * 0.24, c = 1.1 - (i + 1) * 0.24, m = mesh(new THREE.CylinderGeometry(0.07, 0.08, H / 4 + 0.1, 8), i % 2 ? wh : red, (sx * (a + c)) / 2, (i + 0.5) * (H / 4), (sz * (a + c)) / 2); m.rotation.set((-sz * 0.24) / (H / 4), 0, (sx * 0.24) / (H / 4)); g.add(m); }
      for (let i = 1; i <= 4; i++) { const r = 1.1 - i * 0.24; g.add(mesh(box(r * 2 + 0.2, 0.12, r * 2 + 0.2, 0.05), i % 2 ? wh : red, 0, (i * H) / 4, 0)); }
      const ball = mesh(new THREE.SphereGeometry(0.4, 20, 14), toon(0xff3e9d, { emissive: 0xff3e9d, emissiveIntensity: 1.3 }), 0, H + 0.8, 0);
      const l = label('FUNKINSEL FM', '#ffe27a', 0.95);
      l.position.set(0, H + 2.1, 0);
      g.add(ball, mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), wh, 0, H + 0.4, 0));
      if (!j) g.add(l);
      const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 8, 40).rotateX(Math.PI / 2), glow(0xff8fd0, 0.7)); m.position.y = H + 0.8; g.add(m); return m; });
      upd.push((_d, t) => rings.forEach((m, i) => { const k = (t * 0.45 + i / 3 + j * 0.2) % 1; m.scale.setScalar(0.4 + k * 3); (m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.75; }));
      root.add(g);
    });
    // Häuser, Strand, Boote
    for (const [x, y, z] of place(3, 2.6)) { const m = model(P + 'building-tent', 3); m.position.set(x, y, z); m.rotation.y = rng.float(-0.4, 0.4); root.add(m); }
    for (const n of b.nodes.filter((k) => k.tag === 'boot')) {
      const l = Math.hypot(n.x, n.z), dx = n.x / l, dz = n.z / l, g = pivot(n.x + dx * 3.6, -0.1, n.z + dz * 3.6);
      g.rotation.y = Math.atan2(dx, dz);
      for (let i = 0; i < 8; i++) g.add(mesh(box(1.7, 0.12, 0.52, 0.04), toon(i % 2 ? 0xc99257 : 0xb98148, { rough: 0.9 }), 0, 0.12, -2 + i * 0.6));
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8), toon(0x7a5230), s * 0.85, -0.2, -1.6 + i * 1.8));
      const boat = model(P + 'canoe'); boat.scale.setScalar(1.7); boat.position.set(2.2, -0.35, 1.8);
      g.add(boat);
      upd.push((_d, t) => { boat.position.y = -0.38 + Math.sin(t * 1.6 + n.x) * 0.1; boat.rotation.z = Math.sin(t * 1.2 + n.z) * 0.07; });
      root.add(g);
      used.push([n.x + dx * 3, n.z + dz * 3, 2.4]);
    }
    const ship = model(P + 'ship', 10); ship.position.set(-46, -1.1, -34); ship.rotation.y = 0.9; root.add(ship);
    const ship2 = model(P + 'ship', 8); ship2.position.set(50, -1, -20); ship2.rotation.y = -1; root.add(ship2);
    upd.push((_d, t) => { ship.rotation.z = Math.sin(t * 0.8) * 0.04; ship2.rotation.z = Math.sin(t * 0.9 + 2) * 0.05; });
    const palm = ['tree-palm-bend', 'tree-palm-detailed-tall', 'tree-palm-tall', 'tree-palm', 'tree-palm-short'];
    for (const [x, y, z] of T.scatter(rng, 46, { gap: 2.7, front: 6, used, r: 1.4, land: 1.6, maxY: 5 })) bat.put(P + rng.pick(palm), x, y - 0.1, z, rng.float(0, 6), rng.float(1.15, 1.7));
    for (const [x, y, z] of T.scatter(rng, 12, { gap: 2.4, used, r: 1.2, land: 1.2, maxY: 1.2, front: 1.5 })) bat.put(P + rng.pick(['detail-parasol-a', 'detail-parasol-b']), x, y, z, rng.float(0, 6), 1.7);
    for (const [x, y, z] of T.scatter(rng, 20, { gap: 2.2, used, r: 1, land: 0.4, front: 2 })) bat.put(P + rng.pick(['stone-large-a', 'stone-large-d', 'stone-tall-e', 'stone-small-g', 'statue-head', 'statue-ring']), x, y - 0.15, z, rng.float(0, 6), rng.float(0.9, 1.3));
    for (const [x, y, z] of T.scatter(rng, 80, { gap: 1.9, used: [], r: 0.6, land: 1.4 })) bat.put(P + rng.pick(['plant-bush-large', 'plant-flat-tall', 'grass-large', 'grass-large', 'flower-red-c', 'coconut', 'pineapple', 'crops-bamboo-stage-b']), x, y - 0.05, z, rng.float(0, 6), rng.float(0.8, 1.25));
    bat.build(root);
    const crab = [0, 1, 2].map((i) => { const f = new Figure('crab', 0.75, 'walk'); root.add(f.root); const n = b.nodes[[3, 20, 40][i]!]!; return [f, n.x * 1.12, n.z * 1.12, i] as const; });
    upd.push((dt, t) => { for (const [f, x, z, i] of crab) { f.update(dt); const o = Math.sin(t * 0.6 + i * 2) * 2.4; f.root.position.set(x + o, T.height(x + o, z), z); } });
    clouds(root, upd, 6, 24, 75);
    return K.out((x, z) => T.height(x, z), (id, nodes, fx) => {
      if (id === 'ausbruch') { blow = 3; for (const n of nodes) { const k = b.nodes[n]!; setTimeout(() => { fx.burst(k.x, k.y + 0.4, k.z, [0xff6a1a, 0xffb02e], 10); fx.ring(k.x, k.y + 0.4, k.z, 0xff7a1a, 3); }, 900 + Math.random() * 1300); } return 3; }
      if (id === 'brodeln') { blow = 0.4; return 1.2; }
      if (id.startsWith('turm')) { for (let i = 0; i < 40; i++) fx.add({ x: tw[0]![0] + rnd(-3, 3), y: 9 + rnd(0, 3), z: tw[0]![1] + rnd(-2, 2), vx: rnd(-2, 2), vy: rnd(1, 3), life: 1.8, s0: 0.5, s1: 0.2, shape: 1, color: [0xff5fa8, 0xffd23f, 0x5fe0ff][i % 3]! }); return 1.2; }
      return 0.7;
    });
  },

  // ───── Prismara ─────
  prismara: (b) => {
    const K = kit(b), { root, upd, rng, bat } = K, P = 'prismara/';
    const T = new Terrain(b, GROUND['prismara']!, 0.7);
    const sea = water({ size: 420, deep: 0x4f7fd6, shallow: 0xaee6ff, foam: 0xffffff, mask: T.mask, maskSize: T.size, scale: 0.7 });
    sea.position.y = -0.55;
    root.add(T.mesh, sea);
    const used: Used = [];
    // Kristallkrone am Gipfel
    const px = 2.5, pz = -10.5, peak = pivot(px, T.height(px, pz) - 0.4, pz);
    const cols = [0x7ff0ff, 0xb59bff, 0xff9be0, 0x8fb4ff];
    for (let i = 0; i < 13; i++) {
      const h = i ? rng.float(1.6, 4.4) : 7.5, r = i ? rng.float(0.28, 0.55) : 0.95, a = i * 2.4, d = i ? rng.float(0.9, 2.3) : 0;
      const c = cols[i % 4]!, m = mesh(new THREE.LatheGeometry(V2([[0, 0], [r * 0.8, 0], [r, h * 0.7], [0, h]]), 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.08, metalness: 0.1, emissive: c, emissiveIntensity: 0.32, flatShading: true }), Math.cos(a) * d, 0, Math.sin(a) * d);
      m.rotation.set(Math.sin(a) * 0.35 * (i ? 1 : 0), 0, -Math.cos(a) * 0.35 * (i ? 1 : 0));
      peak.add(m);
    }
    used.push([px, pz, 3]);
    root.add(peak);
    // Eisbahn: vom Gipfel ins Tal
    const from = b.nodes.filter((n) => n.tag === 'rodel'), A = b.nodes[b.named['A']!]!;
    for (const n of from.slice(-1)) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 26; i++) { const k = i / 26, x = n.x + (A.x + 3 - n.x) * k + Math.sin(k * 9) * 3.2 * Math.sin(k * 3.14), z = n.z + (A.z - 2.4 - n.z) * k; pts.push(new THREE.Vector3(x, Math.max(T.height(x, z) + 0.12, n.y * (1 - k) ** 1.4), z)); }
      const c = new THREE.CatmullRomCurve3(pts), sh = new THREE.Shape(), R = 0.75;
      for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; if (i) sh.lineTo(Math.sin(a) * R * 0.75, Math.cos(a) * R); else sh.moveTo(Math.sin(a) * R * 0.75, Math.cos(a) * R); }
      for (let i = 10; i >= 0; i--) { const a = Math.PI + (i / 10) * Math.PI; sh.lineTo(Math.sin(a) * R * 0.6, Math.cos(a) * R * 0.84); }
      root.add(mesh(new THREE.ExtrudeGeometry(sh, { steps: 90, extrudePath: c, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x9fe4ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85, side: THREE.DoubleSide })));
    }
    for (const [n, h, r] of [['building-castle', 12, 4], ['building-church', 6, 2.6], ['building-lumbermill', 5, 3], ['building-home-a', 3.4, 2.2], ['building-home-b', 4.2, 2.4], ['building-tower-a', 7, 2.4]] as const)
      for (const [x, y, z] of T.scatter(rng, 1, { gap: 3.4, front: 6, used, r, land: 4, steep: 0.55, maxY: 4 })) { const m = model(P + n, h); m.position.set(x, y - 0.2, z); m.rotation.y = Math.PI + Math.atan2(-x, 16 - z) * 0.5; root.add(m); }
    // Glocken an den Lawinenfeldern
    const bells: THREE.Group[] = [];
    for (const n of b.nodes.filter((k) => k.tag === 'glocke')) {
      const g = pivot(n.x - 1.9, T.height(n.x - 1.9, n.z - 1.2), n.z - 1.2), w = toon(0x8a5f3c, { rough: 0.9 });
      g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.5, 8), w, -0.75, 1.2, 0), mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.5, 8), w, 0.75, 1.2, 0), mesh(box(2, 0.18, 0.3, 0.05), w, 0, 2.45, 0));
      const p = pivot(0, 2.3, 0), be = mesh(new THREE.LatheGeometry(V2([[0, 0], [0.22, -0.06], [0.32, -0.45], [0.38, -0.85], [0.54, -1.02], [0.5, -1.06], [0, -0.95]]), 28), GOLD());
      p.add(be, mesh(new THREE.SphereGeometry(0.13, 12, 10), toon(0x7a4a1e), 0, -1.08, 0));
      g.add(p);
      bells.push(p);
      root.add(g);
    }
    let ring = 0;
    upd.push((dt, t) => { ring = Math.max(0, ring - dt); for (const p of bells) p.rotation.z = Math.sin(t * 9) * 0.7 * Math.min(1, ring); });
    for (const [x, y, z] of T.scatter(rng, 74, { gap: 2.9, front: 7, used, r: 1.3, land: 1.4, steep: 1.1 })) bat.put(P + rng.pick(['tree-5-a', 'tree-5-b', 'tree-5-c', 'tree-5-d', 'tree-5-f', 'tree-5-c']), x, y - 0.15, z, rng.float(0, 6), rng.float(0.8, 1.2));
    for (const [x, y, z] of T.scatter(rng, 26, { gap: 2.2, used, r: 1.1, land: 0.8, front: 2.2, steep: 2 })) bat.put(P + rng.pick(['rock-3-g', 'rock-3-n', 'rock-1-j', 'rock-1-o', 'rock-4-e', 'rock_crystalsLargeA', 'rock_crystals', 'rock_crystalsLargeA']), x, y - 0.15, z, rng.float(0, 6), rng.float(0.8, 1.2));
    for (const [x, y, z] of T.scatter(rng, 40, { gap: 1.9, used: [], r: 0.6, land: 1 })) bat.put(P + rng.pick(['bush-1-e', 'gem-large', 'tree-bare-1-a', 'rock-3-a']), x, y, z, rng.float(0, 6), rng.float(0.8, 1.3));
    bat.build(root);
    // Schneemänner
    for (const [x, y, z] of T.scatter(rng, 5, { gap: 2, used, r: 1, land: 2, front: 1.2 })) {
      const g = pivot(x, y - 0.1, z), w = toon(0xffffff, { rough: 0.85 }), d = toon(0x2a2a3a);
      g.add(mesh(new THREE.SphereGeometry(0.62, 20, 14), w, 0, 0.5, 0), mesh(new THREE.SphereGeometry(0.44, 20, 14), w, 0, 1.25, 0), mesh(new THREE.SphereGeometry(0.31, 20, 14), w, 0, 1.82, 0), mesh(new THREE.ConeGeometry(0.07, 0.36, 10).rotateX(1.57), toon(0xff8a2a), 0, 1.82, 0.42), mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 24).rotateX(1.57), toon(0xe8354f), 0, 1.56, 0));
      for (const s of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.045, 8, 8), d, s * 0.11, 1.92, 0.27));
      g.rotation.y = rng.float(-0.5, 0.5);
      root.add(g);
    }
    upd.push((dt, _t, _s, fx) => { if (Math.random() < dt * 34) fx.add({ x: rnd(-30, 30), y: 15, z: rnd(-26, 30), vx: rnd(-0.6, 0.6), vy: -2.2, vz: rnd(-0.4, 0.4), life: 6.5, s0: rnd(0.12, 0.24), s1: 0.12, color: 0xffffff }); });
    clouds(root, upd, 6, 20, 60);
    return K.out((x, z) => T.height(x, z), (id, nodes, fx) => {
      if (id === 'glocke') { ring = 2.6; for (let k = 0; k < 90; k++) setTimeout(() => { const n = b.nodes[nodes[k % nodes.length]!]!; fx.add({ x: n.x + rnd(-2, 2), y: n.y + 3, z: n.z - 2, vx: rnd(-1, 1), vy: -1, vz: rnd(5, 10), g: 6, life: 1.5, s0: rnd(0.8, 1.9), s1: 1.2, color: 0xffffff }); }, 700 + k * 16); return 2.4; }
      return 0.8;
    });
  },

  // ───── Nova Nexus ─────
  nova: (b) => {
    const K = kit(b), { root, upd, rng, bat } = K, P = 'nova/';
    const hull = toon(0xdfe6f7, { rough: 0.4, metal: 0.25 }), dark = toon(0x39406e, { rough: 0.5, metal: 0.4 }), deck = toon(0x7f8fc4, { rough: 0.55, metal: 0.2 });
    const accent = [0x35e6ff, 0xffb02e, 0xff4fa8, 0x7dff6a, 0xb08bff];
    b.def.land.forEach(([x, z, r], i) => {
      const g = pivot(x, 0, z), c = accent[(i + 4) % 5]!;
      const shape = [[0, -0.14], [r - 0.9, -0.14], [r - 0.6, -0.02], [r - 0.05, 0], [r, -0.35], [r - 0.7, -1.4], [r * 0.5, -2.8], [r * 0.2, -3.4], [0, -3.4]];
      g.add(mesh(new THREE.LatheGeometry(V2(shape), 6 * 8), hull));
      g.add(mesh(new THREE.CircleGeometry(r - 0.8, 48).rotateX(-Math.PI / 2), deck, 0, -0.1, 0));
      for (let k = 1; k < 4; k++) g.add(mesh(new THREE.RingGeometry((r - 1) * (k / 4) - 0.06, (r - 1) * (k / 4) + 0.06, 64).rotateX(-Math.PI / 2), dark, 0, -0.05, 0, false));
      for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283, s = mesh(new THREE.PlaneGeometry(0.1, r * 0.75).rotateX(-Math.PI / 2), dark, Math.sin(a) * r * 0.55, -0.05, Math.cos(a) * r * 0.55, false); s.rotation.y = a; g.add(s); }
      const edge = mesh(new THREE.TorusGeometry(r - 0.02, 0.09, 8, 90).rotateX(Math.PI / 2), glow(c), 0, -0.1, 0, false);
      g.add(edge);
      const glowM = mesh(new THREE.ConeGeometry(r * 0.18, 5, 24, 1, true).rotateX(Math.PI), glow(c, 0.28), 0, -6, 0, false);
      g.add(glowM);
      upd.push((_d, t) => { glowM.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.06); });
      root.add(g);
    });
    // Stege
    for (const n of b.nodes) for (const m of n.next) {
      const q = b.nodes[m]!, dx = q.x - n.x, dz = q.z - n.z, l = Math.hypot(dx, dz), g = pivot((n.x + q.x) / 2, -0.06, (n.z + q.z) / 2);
      g.rotation.y = Math.atan2(dx, dz);
      g.add(mesh(box(1.5, 0.18, l, 0.05), hull), mesh(box(0.08, 0.05, l - 1.4, 0.02), glow(0x8ff6ff), -0.62, 0.11, 0, false), mesh(box(0.08, 0.05, l - 1.4, 0.02), glow(0x8ff6ff), 0.62, 0.11, 0, false));
      root.add(g);
    }
    // Reaktorkern
    const core = pivot(0, 0, 0), orbM = toon(0x7ff0ff, { emissive: 0x2ac8ff, emissiveIntensity: 1.7 });
    core.add(mesh(new THREE.CylinderGeometry(1.7, 2.1, 0.7, 32), hull, 0, 0.2, 0), mesh(new THREE.SphereGeometry(1.15, 32, 24), orbM, 0, 3, 0));
    const rr = [0, 1, 2].map((i) => { const m = mesh(new THREE.TorusGeometry(1.7 + i * 0.32, 0.09, 10, 60), i % 2 ? GOLD() : hull, 0, 3, 0); core.add(m); return m; });
    core.scale.setScalar(0.95);
    upd.push((_d, t) => { rr.forEach((m, i) => m.rotation.set(t * (0.6 + i * 0.2), t * (0.4 - i * 0.3), i)); orbM.emissiveIntensity = 1.4 + Math.sin(t * 3) * 0.4; });
    root.add(core);
    // Sprungtore
    b.nodes.filter((n) => n.tag === 'tor').forEach((n) => {
      const l = Math.hypot(n.x, n.z), g = pivot(n.x + (n.x / l) * 1.7, 0, n.z + (n.z / l) * 1.7), c = accent[(platformOf(b, n.id) + 0) % 5]!;
      g.rotation.y = Math.atan2(-n.x, -n.z);
      const sw = new THREE.Mesh(new THREE.CircleGeometry(1.05, 32), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(c) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;uniform vec3 c;void main(){float r=length(u),a=atan(u.y,u.x);float s=.5+.5*sin(a*3.+r*9.-t*5.);gl_FragColor=vec4(mix(c,vec3(1.),s*.5*(1.-r)),(.45+.5*s)*smoothstep(1.,.8,r));\n#include <colorspace_fragment>\n}' }));
      sw.position.y = 1.5;
      g.add(mesh(new THREE.TorusGeometry(1.2, 0.17, 12, 40), hull, 0, 1.5, 0), mesh(new THREE.TorusGeometry(1.06, 0.05, 8, 40), glow(c), 0, 1.5, 0.06, false), sw, mesh(box(1.9, 0.3, 0.9, 0.1), dark, 0, 0.1, 0));
      upd.push((_d, t) => { (sw.material as THREE.ShaderMaterial).uniforms['t']!.value = t; });
      root.add(g);
    });
    const used: Used = [[0, 0, 5]];
    const free = (n: number, r: number, gap: number): Array<[number, number]> => {
      const out: Array<[number, number]> = [];
      for (let i = 0; i < n * 60 && out.length < n; i++) {
        const [x, z, R] = rng.pick(b.def.land.slice(1)), a = rng.float(0, 6.28), d = Math.sqrt(rng.next()) * (R - r - 0.6), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d;
        if (b.nodes.some((q) => Math.hypot(q.x - X, q.z - Z) < gap + r * 0.5 || q.next.some((m) => { const o = b.nodes[m]!; return Math.hypot((q.x + o.x) / 2 - X, (q.z + o.z) / 2 - Z) < gap; }))) continue;
        if (used.some(([u, v, w]) => Math.hypot(u - X, v - Z) < w + r)) continue;
        used.push([X, Z, r]);
        out.push([X, Z]);
      }
      return out;
    };
    for (const [n, h, r] of [['hangar_roundGlass', 3.2, 3.2], ['hangar_smallA', 2.6, 2.4], ['satelliteDish_large', 3.4, 1.6], ['rocket_baseA', 3, 2.2], ['satelliteDish_detailed', 2.8, 1.4], ['machine_generatorLarge', 1.8, 1.6], ['structure_detailed', 2.6, 1.4]] as const)
      for (const [x, z] of free(1, r, 2)) { const m = model(P + n, h); m.position.set(x, -0.1, z); m.rotation.y = Math.atan2(-x, -z); root.add(m); if (n === 'rocket_baseA') { let y = modelSize(P + n).y * m.scale.x - 0.1; for (const k of ['rocket_sidesA', 'rocket_fuelA', 'rocket_topA']) { const q = model(P + k); q.scale.copy(m.scale); q.position.set(x, y, z); root.add(q); y += modelSize(P + k).y * m.scale.x; } } }
    for (const [x, z] of free(26, 0.7, 1.7)) bat.put(P + rng.pick(['barrels_rail', 'machine_barrelLarge', 'rover', 'rock_crystalsLargeB', 'turret_double', 'machine_wirelessCable', 'astronautA', 'alien']), x, -0.1, z, rng.float(0, 6), rng.float(0.55, 0.75));
    for (let i = 0; i < 46; i++) { const a = rng.float(0, 6.28), r = rng.float(50, 110); bat.put(P + rng.pick(['meteor', 'meteor_detailed', 'rock_largeA']), Math.sin(a) * r, rng.float(-32, 8), Math.cos(a) * r, a, rng.float(1, 4)); }
    bat.build(root);
    // Planet mit Ring
    const pl = mesh(new THREE.SphereGeometry(26, 48, 32), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 n,p;void main(){float b=sin(p.y*.42+sin(p.x*.16+p.z*.1)*1.6)*.5+.5;vec3 c=mix(vec3(.95,.42,.55),vec3(.98,.75,.45),b);c=mix(c,vec3(.45,.2,.6),smoothstep(.6,1.,sin(p.y*.9+2.)*.5+.5)*.5);float l=clamp(dot(n,normalize(vec3(-.5,.7,.6)))*1.1+.15,0.05,1.);gl_FragColor=vec4(c*l,1.);\n#include <colorspace_fragment>\n}' }), 74, -16, -120, false);
    const pr = new THREE.Mesh(new THREE.RingGeometry(33, 47, 96), new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0.4, side: THREE.DoubleSide, fog: false }));
    pr.position.copy(pl.position); pr.rotation.set(1.25, 0.35, 0);
    root.add(pl, pr);
    const ships = ['craft_speederA', 'craft_racer', 'craft_cargoA', 'craft_miner'].map((n, i) => { const m = model(P + n); m.scale.setScalar(1.1); m.castShadow = false; root.add(m); return [m, i] as const; });
    upd.push((_d, t) => ships.forEach(([m, i]) => { const a = t * (0.12 + i * 0.03) + i * 1.7, r = 46 + i * 7; m.position.set(Math.cos(a) * r, 5 + i * 3 + Math.sin(t + i) * 1.2, Math.sin(a) * r); m.rotation.set(0, -a + Math.PI, 0.2); }));
    // Meteor-Warnung
    const warn = pivot(0, 0.05, 0), wm = glow(0xff2a3a, 0.35), wd = mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), wm, 0, 0, 0, false);
    warn.add(wd);
    const met = model(P + 'meteor_detailed'); met.scale.setScalar(3.4); met.visible = false;
    root.add(warn, met);
    const spot = (i: number): [number, number] => { const l = b.def.land[i + 1]!; return [[0, -25], [26, 0], [0, 26], [-26, 0]][i] as [number, number] ?? [l[0], l[1]]; };
    let hit = -1, ht = 0;
    upd.push((dt, t, s, fx) => {
      const g = s && s.g.b >= 0 ? s.g.b : -1;
      warn.visible = g >= 0 || hit >= 0;
      if (g >= 0) { const [x, z] = spot(g); warn.position.set(x, 0.03, z); }
      wm.opacity = 0.18 + 0.16 * (0.5 + 0.5 * Math.sin(t * 6));
      if (hit >= 0) {
        ht += dt;
        const [x, z] = spot(hit), k = Math.min(1, ht / 1.1);
        met.visible = k < 1; met.position.set(x + (1 - k) * 30, (1 - k) * 50, z - (1 - k) * 20); met.rotation.set(t * 3, t * 2, 0);
        warn.position.set(x, 0.03, z);
        if (k < 1) for (let i = 0; i < 3; i++) fx.add({ x: met.position.x + rnd(-1, 1), y: met.position.y + 1, z: met.position.z + rnd(-1, 1), life: 0.6, s0: 2.2, s1: 0.2, color: i ? 0xff7a1a : 0xffd23f });
        else if (ht - dt < 1.1) { fx.burst(x, 0.5, z, [0xff7a1a, 0xffd23f, 0x8f86c0], 70, { v: 14, size: 1.1, life: 1.2 }); fx.ring(x, 0.6, z, 0xffb02e, 24, 0.9); }
        if (ht > 2) hit = -1;
      }
    });
    return K.out(() => 0, (id, nodes) => {
      if (id === 'meteor') { hit = platformOf(b, nodes[0]!); ht = 0; return 1.9; }
      return 1;
    });
  },

  // ───── Paradox City ─────
  paradox: (b) => {
    const K = kit(b), { root, upd, rng, bat } = K, P = 'paradox/';
    const g0 = GROUND['paradox']!;
    const T = new Terrain(b, g0, 0, (x, z, c, d) => {
      const u = Math.floor(x / 1.6) + Math.floor(z / 1.6);
      c.set(u & 1 ? 0x8178c4 : 0x8f86d2);
      if (d < 2.4) c.set(0xb9b1ee);
    }, true);
    root.add(T.mesh);
    const base = mesh(new THREE.CylinderGeometry(46, 40, 6, 64), toon(0x2c2650, { rough: 0.8 }), 0, -5.6, 0); base.visible = false;
    root.add(mesh(new THREE.CircleGeometry(230, 48).rotateX(-Math.PI / 2), toon(0x3a3278, { rough: 0.5 }), 0, -0.9, 0, false));
    const neon = [0xff3e9d, 0x2de2e6, 0xffd23f, 0x7dff6a, 0xb06bff];
    const strip = (x: number, y: number, z: number, w: number, h: number, d: number, c: number): void => { root.add(mesh(box(w, h, d, 0.04), glow(c), x, y, z, false)); };
    // vier Häuserblocks innen
    const names = ['building-a', 'building-b', 'building-e', 'building-f'];
    [[-13, 12], [13, 12], [-13, -12], [13, -12]].forEach(([X, Z], q) => {
      [[-5.2, -3.6], [0.2, -4], [5.4, -3.6]].forEach(([dx, dz], i) => {
        const x = X! + dx!, z = Z! + dz! - 0.9, n = names[(q + i) % 4]!, s = 0.8;
        bat.put(P + n, x, 0, z, 0, s);
        const c = neon[(q + i) % 5]!, h = modelSize(P + n).y * s;
        strip(x, h + 0.05, z + 2.4, 4.7, 0.13, 0.13, c);
      });
      // Platz vor den Häusern
      const f = pivot(X!, 0, Z! + 3.4), lm = glow(neon[q]!);
      f.add(mesh(new THREE.CylinderGeometry(1.7, 1.9, 0.5, 32), toon(0xd9d3ff), 0, 0.25, 0), mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.06, 32), toon(0x4fd8ff, { emissive: 0x1fa8e0, emissiveIntensity: 0.6, rough: 0.1 }), 0, 0.52, 0), mesh(new THREE.TorusGeometry(1.8, 0.05, 8, 40).rotateX(Math.PI / 2), lm, 0, 0.5, 0, false), mesh(new THREE.OctahedronGeometry(0.6, 0), toon(neon[(q + 2) % 5]!, { emissive: neon[(q + 2) % 5]!, emissiveIntensity: 0.9 }), 0, 1.7, 0));
      upd.push((_d, t) => { const o = f.children[3]!; o.rotation.y = t + q; o.position.y = 1.7 + Math.sin(t * 1.5 + q) * 0.2; });
      root.add(f);
      bat.put(P + 'tree-a', X! - 6.5, 0, Z! + 4.2, q, 0.72).put(P + 'tree-c', X! + 6.5, 0, Z! + 4.2, q, 0.72).put(P + 'bench', X! - 3.5, 0.05, Z! + 5.6, Math.PI, 1.4);
    });
    // Brunnen und Kronenbörse
    const board = pivot(0, 0, -36.5);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const scr = mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }), 0, 11, 0.62, false);
    board.add(mesh(box(11.8, 6.3, 1, 0.2), toon(0x231b45), 0, 11, 0), scr, mesh(new THREE.CylinderGeometry(0.35, 0.45, 9, 12), toon(0x3b3468), -3.6, 4, 0), mesh(new THREE.CylinderGeometry(0.35, 0.45, 9, 12), toon(0x3b3468), 3.6, 4, 0));
    root.add(board);
    let sig = '';
    upd.push((_d, _t, s) => {
      const k = s ? s.price + '/' + s.g.a : '';
      if (k === sig) return;
      sig = k;
      const g = cv.getContext('2d')!;
      g.fillStyle = '#120a2e'; g.fillRect(0, 0, 512, 256);
      g.textAlign = 'center'; g.fillStyle = '#2de2e6'; g.font = '600 38px Fredoka'; g.fillText('KRONENBÖRSE', 256, 46);
      g.fillStyle = '#ffd23f'; g.font = '700 118px Fredoka'; g.fillText(s ? String(s.price) : '20', 190, 168);
      g.font = '500 28px Fredoka'; g.fillStyle = '#fff'; g.fillText('heute', 190, 214);
      const up = s ? s.g.a > s.price : false;
      g.fillStyle = up ? '#ff5a6e' : '#5dff9b'; g.font = '700 70px Fredoka'; g.fillText((up ? '▲' : '▼') + (s ? s.g.a : ''), 390, 158);
      g.font = '500 28px Fredoka'; g.fillStyle = '#fff'; g.fillText('morgen', 390, 214);
      tex.needsUpdate = true;
    });
    // Wolkenkratzer rundherum
    const sky = ['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-skyscraper-d', 'building-skyscraper-e', 'building-m', 'building-g', 'building-h', 'building-c'];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283 + r * 0.12, R = 46 + r * 13, x = Math.sin(a) * R, z = Math.cos(a) * R;
      if (z > 18 + r * 4 && Math.abs(x) < 40) continue; // Blick frei halten
      if (Math.abs(x) < 9 && z < 0 && r === 0) continue;
      const n = rng.pick(sky), s = rng.float(1.1, 1.8);
      bat.put(P + n, x, -0.9, z, Math.round(a / 1.57) * 1.57 + Math.PI, s);
      if (rng.chance(0.55)) { const h = modelSize(P + n).y * s; strip(x * 0.945, h * rng.float(0.4, 0.8), z * 0.945, rng.chance(0.5) ? 0.35 : 2.4, rng.chance(0.5) ? 4 : 0.5, 0.35, rng.pick(neon)); }
    }
    for (const n of b.nodes) if (n.id % 3 === 0) { const s = Math.abs(n.x) > Math.abs(n.z) ? [Math.sign(n.x || 1) * 2, 0] : [0, Math.sign(n.z || 1) * -2]; bat.put(P + (n.id % 2 ? 'streetlight' : 'streetlight-old-double'), n.x + s[0]!, 0, n.z + s[1]!, n.id, 1.1); }
    for (const [x, , z] of T.scatter(rng, 20, { gap: 2.3, used: [], r: 1, land: 4, front: 1.5 })) if (Math.max(Math.abs(x), Math.abs(z)) > 28.5) bat.put(P + rng.pick(['bush-a', 'firehydrant', 'dumpster', 'trafficlight-a', 'tree-a']), x, 0, z, rng.float(0, 6), 0.9);
    bat.build(root);
    // Verkehr auf der Ringstraße, Hochbahn
    const cars = ['car-taxi', 'car-police', 'car-sedan', 'car-hatchback', 'car-taxi', 'car-sedan'].map((n, i) => { const m = model(P + n); m.scale.setScalar(1.25); root.add(m); return [m, i / 6] as const; });
    upd.push((_d, t) => cars.forEach(([m, o]) => { const L = 33, k = ((t * 0.02 + o) % 1) * 4, q = Math.floor(k), f = (k - q) * 2 - 1; const [x, z, a] = [[f * L, L, Math.PI / 2], [L, -f * L, Math.PI], [-f * L, -L, -Math.PI / 2], [-L, f * L, 0]][q]!; m.position.set(x!, 0, z!); m.rotation.y = a!; }));
    const tr = pivot(0, 9, 0), rail = toon(0x4a4380, { metal: 0.4, rough: 0.4 });
    root.add(mesh(new THREE.TorusGeometry(40, 0.28, 8, 96).rotateX(Math.PI / 2), rail, 0, 8.7, 0));
    for (let i = 0; i < 3; i++) { const m = model(P + (i ? 'train-electric-subway-b' : 'train-electric-subway-a')); m.scale.setScalar(1.3); const w = new THREE.Group(); w.add(m); m.position.set(40, 0, 0); m.rotation.y = 0; w.rotation.y = -i * 0.135; tr.add(w); }
    root.add(tr);
    upd.push((dt) => { tr.rotation.y -= dt * 0.16; });
    upd.push((dt, _t, _s, fx) => { if (Math.random() < dt * 4) fx.add({ x: rnd(-30, 30), y: rnd(2, 12), z: rnd(-28, 20), vy: 0.4, life: 3, s0: 0.2, s1: 0.05, color: neon[Math.floor(Math.random() * 5)]! }); });
    return K.out(() => 0, () => 0.9);
  },

  // ───── Infinity Carnival ─────
  carnival: (b) => {
    const K = kit(b), { root, upd, rng, bat } = K, P = 'carnival/';
    const T = new Terrain(b, GROUND['carnival']!, 0.0, (x, z, c) => {
      const a = Math.atan2(x, z), r = Math.hypot(x, z), k = Math.floor((a / 6.2832) * 24 + 100) % 2;
      if (r < 36) c.set(k ? 0xfbe6c4 : 0xf5cfa0);
    });
    const sea = water({ size: 420, deep: 0x5a4fb0, shallow: 0xff9fa8, foam: 0xfff0d0, mask: T.mask, maskSize: T.size });
    sea.position.y = -0.55;
    root.add(T.mesh, sea);
    const used: Used = [];
    const bulbs = [0xff4d6d, 0xffd23f, 0x3fd0ff, 0x7dff6a, 0xff9f1c, 0xc77dff];
    // Riesenrad
    const wx = -13.5, wz = -1.5, wheel = pivot(wx, 8.2, wz), rim = toon(0xffffff), cab: THREE.Group[] = [];
    used.push([wx, wz, 5.2]);
    for (const s of [-0.9, 0.9]) { wheel.add(mesh(new THREE.TorusGeometry(6.6, 0.15, 10, 64), rim, 0, 0, s), mesh(new THREE.TorusGeometry(3.4, 0.09, 8, 48), rim, 0, 0, s)); for (let i = 0; i < 6; i++) { const m = mesh(box(13.2, 0.12, 0.12, 0.04), toon(0xff5f8f), 0, 0, s); m.rotation.z = (i / 6) * Math.PI; wheel.add(m); } }
    for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; wheel.add(mesh(new THREE.SphereGeometry(0.13, 8, 6), glow(bulbs[i % 6]!), Math.cos(a) * 6.6, Math.sin(a) * 6.6, 1.1, false)); }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, g = pivot(Math.cos(a) * 6.6, Math.sin(a) * 6.6, 0), c = toon(bulbs[i % 6]!); g.add(mesh(new THREE.CylinderGeometry(0.72, 0.55, 0.62, 18), c, 0, -1.15, 0), mesh(new THREE.ConeGeometry(0.86, 0.45, 18), toon(0xffffff), 0, -0.15, 0), mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), rim, 0.55, -0.6, 0), mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), rim, -0.55, -0.6, 0)); wheel.add(g); cab.push(g); }
    for (const s of [-1.6, 1.6]) for (const q of [-1, 1]) { const m = mesh(new THREE.CylinderGeometry(0.16, 0.22, 9.2, 10), toon(0x7c5cff), wx + q * 1.9, 4.1, wz + s); m.rotation.z = q * 0.43; root.add(m); }
    root.add(wheel);
    let spin = 0;
    upd.push((dt) => { spin = Math.max(0, spin - dt); wheel.rotation.z += dt * (0.13 + spin * 0.7); for (const c of cab) c.rotation.z = -wheel.rotation.z; });
    // Karussell in der Mitte
    const kar = pivot(0, 0, 0), roof = pivot(0, 3.4, 0), S0 = 12;
    kar.add(mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.35, 40), toon(0xffe2b0), 0, 0.17, 0), mesh(new THREE.CylinderGeometry(0.65, 0.65, 3.3, 24), GOLD(), 0, 1.9, 0));
    for (let i = 0; i < S0; i++) roof.add(mesh(new THREE.CylinderGeometry(0.1, 3.9, 1.6, 3, 1, false, (i / S0) * 6.283, 6.283 / S0), toon(i % 2 ? 0xffffff : 0x3fa9ff), 0, 0.8, 0));
    const turn = pivot(0, 0.35, 0);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, g = pivot(Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6), h = model(P + 'horse-accent', 1.5); g.rotation.y = -a + Math.PI; g.add(h, mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 8), GOLD(), 0, 1.5, 0)); turn.add(g); upd.push((_d, t) => { h.position.y = 0.35 + Math.sin(t * 2.4 + i * 1.05) * 0.25; }); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; roof.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), glow(bulbs[i % 6]!), Math.cos(a) * 3.85, 0, Math.sin(a) * 3.85, false)); }
    kar.add(turn, roof);
    upd.push((dt) => { turn.rotation.y += dt * 0.5; roof.rotation.y += dt * 0.5; });
    root.add(kar);
    used.push([0, 0, 4]);
    // Achterbahn über der Westkurve
    const track = b.segs['bahn']!.map((i) => b.nodes[i]!), pts = track.map((n, i) => new THREE.Vector3(n.x * 1.13, 5.4 + Math.sin(i * 0.9) * 2.1, n.z * 1.13));
    pts.push(new THREE.Vector3(24, 3, -30), new THREE.Vector3(6, 6.5, -38), new THREE.Vector3(-22, 7.5, -34), new THREE.Vector3(-39, 4.5, -14), new THREE.Vector3(-39, 6, 6));
    const curve = new THREE.CatmullRomCurve3(pts, true);
    for (const s of [-0.4, 0.4]) { const l: THREE.Vector3[] = []; for (let i = 0; i < 160; i++) { const p = curve.getPointAt(i / 160), q = curve.getTangentAt(i / 160); l.push(new THREE.Vector3(p.x + q.z * s, p.y, p.z - q.x * s)); } root.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, true), 260, 0.1, 6, true), toon(0xff5f8f))); }
    const sl = new THREE.InstancedMesh(box(1.1, 0.08, 0.2, 0.03), toon(0xffffff), 150), po = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 1, 8), toon(0xffffff), 30), o = new THREE.Object3D();
    for (let i = 0; i < 150; i++) { const p = curve.getPointAt(i / 150), q = curve.getTangentAt(i / 150); o.position.copy(p); o.position.y -= 0.12; o.rotation.set(0, Math.atan2(q.x, q.z), 0); o.scale.setScalar(1); o.updateMatrix(); sl.setMatrixAt(i, o.matrix); }
    for (let i = 0; i < 30; i++) { const p = curve.getPointAt(i / 30); const ok = T.paths.at(p.x, p.z).d > 1.5; o.position.set(p.x, p.y / 2 - 0.5, p.z); o.rotation.set(0, 0, 0); o.scale.set(1, ok ? p.y + 0.6 : 0.001, 1); o.updateMatrix(); po.setMatrixAt(i, o.matrix); }
    sl.castShadow = po.castShadow = true;
    root.add(sl, po);
    const wag = [0, 1, 2, 3].map((i) => { const m = new THREE.Group(); m.add(mesh(box(0.95, 0.6, 1.4, 0.15), toon(bulbs[i]!), 0, 0.38, 0), mesh(box(0.8, 0.5, 0.2, 0.08), toon(0x2a1a4a), 0, 0.8, -0.45)); root.add(m); return m; });
    let run = 0, sp = 0.035;
    upd.push((dt) => { sp += ((spin > 0 && zoom ? 0.3 : 0.045) - sp) * dt * 2; run = (run + dt * sp) % 1; wag.forEach((m, i) => { const u = (run - i * 0.0095 + 1) % 1; curve.getPointAt(u, m.position); const q = curve.getTangentAt(u); m.lookAt(m.position.clone().add(q)); }); });
    let zoom = false;
    // Buden und Süßes
    for (const [n, h, r] of [['tent', 4.4, 2.8], ['tent', 4, 2.6], ['grand-stand-covered', 4.6, 3], ['cart-merchant-accent', 3.6, 2.6], ['cake-birthday', 3.4, 2.4], ['ice-cream', 4, 1.6], ['sundae', 4.4, 1.6], ['cupcake', 3, 1.6], ['donut-sprinkles', 1.6, 1.5], ['ice-cream', 3.4, 1.5]] as const)
      for (const [x, y, z] of T.scatter(rng, 1, { gap: 3.2, front: 4.4, used, r, land: 2.6 })) { const m = model(P + n, h); m.position.set(x, y, z); m.rotation.y = Math.atan2(-x, 10 - z) * 0.5; root.add(m); }
    for (const [x, y, z] of T.scatter(rng, 34, { gap: 2.7, front: 4, used, r: 1.2, land: 0.6 })) bat.put(P + rng.pick(['tree-1-a', 'tree-1-b', 'tree-7-a', 'lollypop', 'popsicle', 'lollypop']), x, y, z, rng.float(0, 6), rng.float(0.9, 1.25));
    for (const [x, y, z] of T.scatter(rng, 30, { gap: 2, used, r: 0.9, land: 1 })) bat.put(P + rng.pick(['bush-1-e', 'barrel-small-stack', 'table-round-medium', 'banner-pattern-a-red', 'banner-pattern-b-blue', 'banner-triple-yellow']), x, y, z, rng.float(-0.5, 0.5), 1.1);
    bat.build(root);
    // Lichterketten
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283, c = ((i + 1) / 12) * 6.283, R = 33.4, A = new THREE.Vector3(Math.sin(a) * R, 4.2, Math.cos(a) * R), B = new THREE.Vector3(Math.sin(c) * R, 4.2, Math.cos(c) * R);
      root.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.6, 8), toon(0x7c5cff), A.x, 2, A.z));
      for (let k = 0; k <= 9; k++) { const u = k / 9; root.add(mesh(new THREE.SphereGeometry(0.15, 8, 6), glow(bulbs[k % 6]!), A.x + (B.x - A.x) * u, 4.2 - Math.sin(u * Math.PI) * 1.3, A.z + (B.z - A.z) * u, false)); }
    }
    // Ballons und Feuerwerk
    const bal = Array.from({ length: 14 }, (_, i) => { const g = pivot(rnd(-34, 34), rnd(2, 22), rnd(-34, 20)); const m = mesh(new THREE.SphereGeometry(0.55, 16, 12), toon(bulbs[i % 6]!, { rough: 0.2 })); m.scale.y = 1.2; g.add(m, mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 4), toon(0xffffff), 0, -1.3, 0, false)); root.add(g); return g; });
    upd.push((dt, t) => bal.forEach((g, i) => { g.position.y += dt * 0.7; g.position.x += Math.sin(t + i) * dt * 0.3; if (g.position.y > 30) g.position.y = -1; }));
    upd.push((dt, _t, _s, fx) => { if (Math.random() < dt * 0.35) { const x = rnd(-40, 40), y = rnd(18, 26), z = rnd(-60, -42), c = bulbs[Math.floor(Math.random() * 6)]!; fx.burst(x, y, z, [c, 0xffffff], 34, { v: 9, size: 0.9, life: 1.6, g: 2.5, up: 0, shape: 1 }); } });
    clouds(root, upd, 5, 26, 80);
    return K.out((x, z) => T.height(x, z), (id) => { zoom = id === 'bahn'; spin = zoom ? 2.2 : 2; return zoom ? 1.8 : 1.2; });
  },
};
