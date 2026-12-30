import * as THREE from 'three';
import { HOLES, GOAL } from '@shared/mini/solo';
import { CRITTER_NAME } from '@shared/mini/ffa2';
import { HP } from '@shared/mini/special';
import type { SetDef, Stage } from './stage';
import { glow, toon } from '../render/materials';
import { Batch, model, packMat, modelGeo } from '../render/packs';
import { label } from '../render/fx';
import { beam, box, crownMesh, GOLD, mesh, stall } from '../game/props';
import { water } from '../render/env';
import { pattern } from './tex';

const C4 = [0xff4d6d, 0x3fa9ff, 0xffd23f, 0x4fd66b];
const cyl = (r: number, h: number, m: THREE.Material, r2 = r, n = 24): THREE.Mesh => mesh(new THREE.CylinderGeometry(r, r2, h, n), m);
const sph = (r: number, m: THREE.Material): THREE.Mesh => mesh(new THREE.SphereGeometry(r, 22, 16), m);
const grp = (...o: THREE.Object3D[]): THREE.Group => { const g = new THREE.Group(); g.add(...o); return g; };
const spin = (o: THREE.Object3D, v = 3): THREE.Object3D => { o.userData['tick'] = (q: THREE.Object3D, _e: unknown, t: number): void => { q.rotation.y = t * v; }; return o; };
const coin = (): THREE.Object3D => { const g = grp(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 28).rotateX(Math.PI / 2), GOLD()), mesh(new THREE.OctahedronGeometry(0.15, 0), toon(0xfff3b0, { emissive: 0xffd23f, emissiveIntensity: 0.6 }))); return spin(g); };
const gem = (): THREE.Object3D => spin(grp(mesh(new THREE.OctahedronGeometry(0.48, 0), toon(0x5fe8ff, { emissive: 0x2ac8ff, emissiveIntensity: 0.7, rough: 0.08 }))), 2);
const bomb = (s = 1): THREE.Group => { const g = grp(sph(0.5, toon(0x2a2440, { rough: 0.25 })), cyl(0.15, 0.2, toon(0x8a8fb0))); g.children[1]!.position.y = 0.52; const f = sph(0.12, glow(0xffc23a)); f.position.y = 0.76; g.add(f); g.scale.setScalar(s); return g; };
/** Zielmarkierung am Boden, die sich zusammenzieht */
const marker = (s: Stage, r: number, max: number, c = 0xff2a3a): THREE.Object3D => {
  const a = new THREE.Mesh(new THREE.RingGeometry(r * 0.88, r, 40).rotateX(-Math.PI / 2), glow(c, 0.9)), b = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), glow(c, 0.35)), sh = bomb(0.9), g = grp(a, b, sh);
  g.userData['still'] = true;
  g.userData['tick'] = (o: THREE.Object3D, e: { x: number; y: number; z: number }): void => { o.position.set(e.x, 0.06, e.z); b.scale.setScalar(Math.max(0.02, 1 - e.y / max)); sh.position.y = 0.5 + e.y * 22; };
  void s;
  return g;
};
const flags = (s: Stage, w: number, z: number, y = 4): void => { for (let i = 0; i < 22; i++) { const k = i / 21, m = mesh(new THREE.ConeGeometry(0.22, 0.5, 3).rotateX(Math.PI), toon([0xff4d6d, 0xffd23f, 0x3fa9ff, 0x4fd66b][i % 4]!), (k - 0.5) * 2 * w, y - Math.sin(k * Math.PI * 3) ** 2 * 0.7, z); s.root.add(m); } };
const M = 'mini/';
const TREES = ['tree-1-a', 'tree-1-b', 'tree-3-a', 'tree-5-a', 'tree-5-c'].map((x) => M + x);
const text = (s: Stage, t: string, x: number, y: number, z: number, size: number, color = '#fff'): THREE.Sprite => s.add(label(t, color, size), x, y, z);
/** Schild, dessen Text sich ändert */
const sign = (s: Stage, x: number, y: number, z: number, size: number): ((t: string, c?: string) => void) => {
  let cur = '', o: THREE.Sprite | null = null;
  return (t, c = '#fff') => { if (t + c === cur) return; cur = t + c; o?.removeFromParent(); o = t ? text(s, t, x, y, z, size, c) : null; };
};

export const SETS: Record<string, SetDef> = {
  rempel: {
    world: 'prismara', cam: { look: [0, 0, 0.4], w: 8.4, h: 7.2, pitch: 0.82 }, packs: ['prismara'],
    build(s) {
      s.sea(-1.1, 0x2f6fd0, 0x9fe4ff, 0, 0.7);
      const f = s.disc(7, 'ice', 0xe6f6ff, 0xa9d8ff, { h: 1.4, side: 0x9fd2f7, rep: 5, rough: 0.15 });
      const rim = s.add(mesh(new THREE.TorusGeometry(6.9, 0.16, 10, 64).rotateX(Math.PI / 2), toon(0xffffff, { rough: 0.8 })), 0, -0.02, 0);
      s.every((_d, _t, st) => { const k = st.R / 7; f.scale.set(k, 1, k); rim.scale.set(k, 1, k); });
      s.around(['prismara/tree-5-c', 'prismara/tree-5-b', 'prismara/rock_crystalsLargeA', 'prismara/rock-3-n', 'prismara/tree-5-f'], 40, 17, 34, -0.9, 1, 1.6, { front: 0 });
      const g = s.add(mesh(new THREE.CircleGeometry(60, 48, 0, Math.PI).rotateX(-Math.PI / 2), toon(0xf2f8ff, { rough: 0.95 })), 0, -0.95, -13); g.castShadow = false;
      for (const [x, z] of [[-10, -4], [10.5, -3], [-9.5, 5]]) { const m = cyl(1.4, 0.8, toon(0xe6f6ff, { rough: 0.3 }), 1.2); s.add(m, x!, -0.95, z!); }
      const y = s.figure('yeti', 3.2, 'idle'); s.add(y.root, 0, -0.9, -14.5);
      s.every((dt) => { if (Math.random() < dt * 16) s.fx.add({ x: (Math.random() - 0.5) * 24, y: 9, z: (Math.random() - 0.5) * 18, vy: -2, vx: 0.4, life: 5, s0: 0.16, s1: 0.12, color: 0xffffff }); });
    },
  },
  gold: {
    world: 'carnival', cam: { look: [0, 0.8, 0], w: 9.4, h: 5.8, pitch: 0.7, turn: true },
    ent: { coin, gem, bomb: () => { const b = bomb(), r = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.1, 40).rotateX(-Math.PI / 2), glow(0xff3a4a, 0.55)); const g = grp(b, r); g.userData['tick'] = (o: THREE.Object3D, e: { y: number; r: number }, t: number): void => { r.position.y = -e.y + 0.05; const hot = e.y < 0.5 ? Math.sin(t * 24) * 0.12 : 0; b.scale.setScalar(1 + hot); r.visible = true; o.rotation.y = 0; }; return g; } },
    build(s) {
      s.ground(-1.6, 0x7a4a8a); s.floor(17.2, 11.2, 'carpet', 0x9a2f6a, 0xc24f88, { rep: 4, side: 0xffd23f, h: 1.2 });
      for (const x of [-8.8, 8.8]) for (const z of [-5.6, 5.6]) { s.add(cyl(0.3, 2.2, toon(0xffffff)), x, 0.5, z); s.add(sph(0.42, GOLD()), x, 1.8, z); }
      const c = s.add(crownMesh(), 0, 5.6, -9); c.scale.setScalar(2.6); s.every((_d, t) => { c.rotation.y = t * 0.6; });
      const b = new Batch(); for (let i = 0; i < 12; i++) b.put(i % 2 ? 'common/gems-chest' : 'common/gems-sack', -11 + i * 2, -1.2, -8 - (i % 3), i, 1.9); b.build(s.root);
      s.crowd(-6, -1.1, -7.4, 12); s.crowd(6, -1.1, -7.4, 12); flags(s, 11, -9.4, 5.4);
    },
  },
  boden: {
    world: 'wurzelwild', cam: { look: [0, -2.4, 0.6], w: 8.8, h: 8.8, pitch: 0.92 },
    build(s, st) {
      s.sea(-11.5, 0xe08a10, 0xffd257, 0.15, 0.6);
      const { hex, floors } = st.k as { hex: number[][]; floors: number[] };
      const g = new THREE.CylinderGeometry(0.95, 0.8, 0.5, 6), m = new THREE.MeshStandardMaterial({ roughness: 0.35 }), im = new THREE.InstancedMesh(g, m, hex.length * floors.length), o = new THREE.Object3D(), c = new THREE.Color();
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false; s.root.add(im);
      const base = [0xffc83d, 0xffa53a, 0xff7f4d].map((x) => new THREE.Color(x)), hot = new THREE.Color(0xff3a2a);
      s.every((_d, t, q) => {
        for (let f = 0; f < floors.length; f++) hex.forEach(([x, z], j) => {
          const i = f * hex.length + j, h = q.h[i] as number, w = h > 0 && h < 1 ? Math.sin(t * 55 + j) * 0.05 : 0;
          o.position.set(x! + w, floors[f]! - 0.25 - (h >= 1 ? 0 : h * 0.12), z!); o.rotation.y = 0; o.scale.setScalar(h >= 1 ? 0.0001 : 0.985); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
          im.setColorAt(i, c.copy(base[f]!).offsetHSL(0, 0, ((j * 7) % 5) * 0.012).lerp(hot, h * 0.85));
        });
        im.instanceMatrix.needsUpdate = true; im.instanceColor!.needsUpdate = true;
      });
      for (let i = 0; i < 6; i++) { const b = s.figure('bee', 1, 'flying'); s.add(b.root); s.every((_d, t) => { const a = t * 0.5 + i; b.root.position.set(Math.cos(a) * 11, 1 + Math.sin(t + i) * 1.4 - i, Math.sin(a) * 9 - 3); b.root.rotation.y = -a; }); }
    },
  },
  walze: {
    world: 'nova', cam: { look: [0, 0.4, 0.3], w: 7.6, h: 6.6, pitch: 0.75 }, packs: ['nova'],
    build(s) {
      s.disc(6, 'metal', 0x4b5598, 0x2c346e, { rep: 3, h: 1, side: 0xdfe6f7 }); s.add(mesh(new THREE.TorusGeometry(6, 0.12, 8, 80).rotateX(Math.PI / 2), glow(0x35e6ff), 0, 0, 0, false));
      s.add(cyl(1.15, 2.2, toon(0xdfe6f7, { metal: 0.3, rough: 0.3 }), 1.4), 0, 1, 0); s.add(sph(0.7, toon(0xff4fa8, { emissive: 0xff2a90, emissiveIntensity: 1 })), 0, 2.5, 0);
      const bar = (l: number, y: number, c: number, two: boolean): THREE.Group => { const g = new THREE.Group(), a = mesh(new THREE.CapsuleGeometry(0.22, l, 6, 16).rotateX(Math.PI / 2), toon(c, { emissive: c, emissiveIntensity: 0.55 }), 0, 0, two ? 0 : l / 2); g.add(a); for (let i = -5; i <= 5; i++) if (two || i > 0) g.add(mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 20), toon(0xffffff), 0, 0, i * 1.05)); s.add(g, 0, y, 0); return g; };
      const lo = bar(11.4, 0.4, 0xff9d1f, true), hi = bar(5.6, 1.45, 0x35e6ff, false);
      s.every((_d, _t, q) => { lo.rotation.y = q.a[0]; hi.rotation.y = q.a[1]; hi.visible = q.t > 4; hi.position.y = 1.45 + Math.max(0, 6.5 - q.t) * 3; });
      s.around(['nova/meteor', 'nova/rock_largeA', 'nova/meteor_detailed', 'nova/craft_racer'], 26, 17, 40, -6, 0.7, 1.6, { front: -8 });
    },
  },
  farbe: {
    world: 'funkinsel', cam: { look: [0, 0, 0.2], w: 9.4, h: 6.3, pitch: 1.0, turn: true },
    ent: {
      roller: () => { const g = grp(mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 18).rotateZ(1.57), toon(0xffffff)), mesh(box(0.1, 0.7, 0.1, 0.04), toon(0xff9f1c), 0, 0.5, 0), beam(0xffffff, 3, 0.6)); return spin(g, 2); },
      paint: () => spin(grp(cyl(0.4, 0.7, toon(0xe8ecff, { metal: 0.5, rough: 0.3 }), 0.34), mesh(new THREE.SphereGeometry(0.4, 18, 10, 0, 7, 0, 1.5), toon(0xff4fa8), 0, 0.33, 0), beam(0xff4fa8, 3, 0.6)), 1),
    },
    build(s) {
      const W = 16, H = 10; s.sea(-1.6, 0x1583c9, 0x6fe8e0); s.floor(W + 0.8, H + 0.8, 'tiles', 0xf6f3ff, 0xd9d2f2, { rep: 1, h: 1.2, side: 0xb9a6f0 });
      const im = new THREE.InstancedMesh(box(0.96, 0.1, 0.96, 0.04), new THREE.MeshStandardMaterial({ roughness: 0.22 }), W * H), o = new THREE.Object3D(), c = new THREE.Color(), old = new Int8Array(W * H).fill(-1), pop = new Float32Array(W * H);
      im.receiveShadow = true; im.frustumCulled = false; s.root.add(im);
      s.every((dt, _t, q) => {
        for (let i = 0; i < W * H; i++) {
          const v = q.c[i] as number;
          if (old[i] !== v) { old[i] = v; pop[i] = 1; im.setColorAt(i, c.setHex(v ? s.colors[v - 1]! : 0xffffff)); }
          else if (pop[i]! <= 0) continue;
          pop[i] = Math.max(0, pop[i]! - dt * 4);
          o.position.set((i % W) - W / 2 + 0.5, 0.02 + pop[i]! * 0.2, Math.floor(i / W) - H / 2 + 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
        }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      });
      s.around([M + 'tree-palm-bend', M + 'tree-palm-tall'], 0, 14, 20, -1.6, 2); for (const [x, z] of [[-11, -7], [11, -7.5], [0, -9.5]]) { s.add(cyl(2.4, 0.8, toon(0xffe6a6, { rough: 0.9 }), 3), x!, -1.5, z!); s.add(model(M + 'tree-palm-bend', 5), x!, -1.1, z!, x!); }
    },
  },
  ampel: {
    world: 'wurzelwild', cam: { look: [0, 0, -0.8], w: 7.2, h: 13.4, pitch: 0.86 },
    build(s) {
      s.ground(-0.1, 0x7cc64a); s.floor(11.6, 24, 'grass', 0x8bd452, 0x5fae35, { rep: 5, y: 0.02, h: 0.3 });
      for (let i = 0; i < 6; i++) s.add(mesh(box(11, 0.05, 0.2, 0.02), toon(0xffffff)), 0, 0.03, 9.5 - i * 3.6);
      s.add(mesh(box(11.6, 0.06, 1, 0.02), new THREE.MeshStandardMaterial({ map: pattern('checker', 0xffffff, 0x2a1a4a, 11, 1) })), 0, 0.05, -9.8);
      const d = s.figure('dragon_whelp', 4.6, 'idle'); s.add(d.root, 0, 0, -12.6);
      const c = new Batch(); for (const x of [-4.4, -3, 3, 4.4]) c.put('common/gems-chest', x, 0, -12.4, 0, 1.6).put('common/gems-sack', x * 1.2, 0, -11.6, 1, 1.5); c.build(s.root);
      const say = sign(s, 0, 6.6, -12, 1.5), eye = s.add(mesh(new THREE.CircleGeometry(1, 3).rotateX(-1.57), glow(0xff3a3a, 0.3)), 0, 0.08, 0); eye.visible = false;
      const cone = s.add(mesh(new THREE.PlaneGeometry(11.6, 24).rotateX(-Math.PI / 2), glow(0xff2a2a, 0.22), 0, 0, 0, false), 0, 0.07, 0);
      let a = Math.PI;
      s.every((dt, t, q) => { const want = q.ph === 0 ? Math.PI : q.ph === 1 ? Math.PI * 0.55 : 0; a += (want - a) * Math.min(1, dt * 11); d.root.rotation.y = a; cone.visible = q.ph === 2; say(q.ph === 0 ? (Math.floor(t * 1.5) % 2 ? 'Zzz …' : 'Zz …') : q.ph === 1 ? 'Hm?' : 'STEHENBLEIBEN!', q.ph === 0 ? '#bfe3ff' : q.ph === 1 ? '#ffe27a' : '#ff5a5a'); d.play(q.ph === 2 ? 'headbutt' : 'idle'); });
      const b = new Batch(); for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (7.3 + Math.random() * 5); b.put(TREES[i % 5]!, x, 0, 9 - Math.floor(i / 2) * 1.9, i, 1 + Math.random() * 0.5); } for (let i = 0; i < 9; i++) for (const x of [-6, 6]) b.put(M + 'fence-simple', x, 0, 10.6 - i * 2.2, 1.57, 1); b.build(s.root);
    },
  },
  kart: {
    world: 'paradox', cam: { look: [0, 0, 0.3], w: 12.4, h: 8, pitch: 1.0, turn: true }, size: 0.6, packs: ['paradox'],
    build(s, st) {
      const { track, wide, pads } = st.k as { track: number[][]; wide: number; pads: number[] };
      s.ground(-0.12, 0x3d9a5f);
      const c = new THREE.CatmullRomCurve3(track.map(([x, z]) => new THREE.Vector3(x!, 0, z!)), true), N = 220;
      const rib = (a: number, b: number, y: number, m: THREE.Material): void => { const p: number[] = [], u: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const q = c.getPointAt((i % N) / N), t = c.getTangentAt((i % N) / N); for (const w of [a, b]) p.push(q.x + t.z * w, y, q.z - t.x * w); u.push(0, i / 4, 1, i / 4); if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); (m as THREE.MeshStandardMaterial).side = THREE.DoubleSide; const o = new THREE.Mesh(g, m); o.receiveShadow = true; s.root.add(o); };
      rib(-wide - 0.35, wide + 0.35, -0.02, new THREE.MeshStandardMaterial({ map: pattern('checker', 0xffffff, 0xff3e5a, 1, 1), roughness: 0.6 }));
      rib(-wide, wide, 0, new THREE.MeshStandardMaterial({ color: 0x4a4668, roughness: 0.7 }));
      rib(-0.05, 0.05, 0.01, new THREE.MeshStandardMaterial({ color: 0xffe27a, roughness: 0.6 }));
      const at = (i: number): [THREE.Vector3, number] => { const a = track[i]!, b = track[(i + 1) % 96]!; return [new THREE.Vector3(a[0]!, 0.03, a[1]!), Math.atan2(b[0]! - a[0]!, b[1]! - a[1]!)]; };
      for (const p of pads) { const [v, r] = at(p); for (let i = 0; i < 3; i++) { const m = mesh(new THREE.ConeGeometry(0.75, 0.55, 3).rotateX(1.57).scale(1, 0.06, 1), toon(0x35e6ff, { emissive: 0x18c8ff, emissiveIntensity: 1.2 }), 0, 0, 0, false); m.position.set(v.x + Math.sin(r) * (i - 1) * 0.6, 0.05, v.z + Math.cos(r) * (i - 1) * 0.6); m.rotation.y = r; s.root.add(m); s.every((_d, t) => { (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + 0.6 * Math.sin(t * 8); }); } }
      const [v0, r0] = at(94); const line = s.add(mesh(new THREE.PlaneGeometry(wide * 2, 0.9).rotateX(-1.57), new THREE.MeshStandardMaterial({ map: pattern('checker', 0xffffff, 0x201a38, 5, 1) })), v0.x, 0.03, v0.z, r0); line.castShadow = false;
      const b = new Batch(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, R = 21 + (i % 3) * 3; if (Math.cos(a) * R < 9) b.put('paradox/' + ['building-skyscraper-a', 'building-m', 'building-c', 'building-skyscraper-c', 'building-h'][i % 5]!, Math.sin(a) * R * 1.2, -0.1, Math.cos(a) * R - 3, 0, 1); }
      b.put(M + 'grand-stand-covered', -2, 0, 0.6, 0, 1.2).put(M + 'grand-stand-covered', 2, 0, 0.6, 0, 1.2); for (let i = 0; i < 34; i++) { const a = i * 0.7 + 1, z = Math.cos(a) * (12 + (i % 4)); if (z < 7) b.put(TREES[i % 5]!, Math.sin(a) * (16 + (i % 5)), 0, z, i, 0.9 + (i % 3) * 0.2); } b.build(s.root); s.crowd(-2, 1.1, 1.2, 8, 0.7); s.crowd(2, 1.1, 1.2, 8, 0.7);
      s.actors.length; const cars: THREE.Mesh[] = [];
      s.colors.forEach((col, i) => { const m = model(i % 2 ? M + 'race' : M + 'race-future'); m.scale.setScalar(0.62); const mt = packMat.clone(); mt.color.setHex(col).lerp(new THREE.Color(0xffffff), 0.25); mt.onBeforeCompile = packMat.onBeforeCompile; m.material = mt; s.root.add(m); cars.push(m); });
      s.every((_d, _t, q) => cars.forEach((m, i) => { const a = s.actors[i]!; m.position.copy(a.root.position); m.rotation.y = a.rig.root.rotation.y; a.rig.root.position.y = 0.3; a.ring.visible = false; if (a.rig.current !== 'idle') a.rig.play('idle'); if (q.boost[i] > 0) s.fx.add({ x: m.position.x - Math.sin(m.rotation.y) * 0.8, y: 0.25, z: m.position.z - Math.cos(m.rotation.y) * 0.8, life: 0.3, s0: 0.5, s1: 0, color: 0xff9d1f }); }));
    },
  },
  burger: {
    world: 'carnival', cam: { look: [0, 2.2, 0], w: 8.8, h: 5.8, pitch: 0.42, turn: false },
    ent: Object.fromEntries(['bun-bottom', 'burger-cooked', 'cheese-slice', 'tomato-slice', 'lettuce-slice', 'bun-top'].map((n, i) => ['food' + i, (): THREE.Object3D => { const m = model(M + 'food-ingredient-' + n); m.scale.set(2.1, 2.6, 2.1); const r = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24).rotateX(-1.57), glow(0x201030, 0.25)); const g = grp(m, r); g.userData['tick'] = (_o: THREE.Object3D, e: { y: number }, t: number): void => { r.position.y = 0.05 - e.y; m.rotation.y = t * 2; }; return g; }])),
    build(s) {
      s.ground(-0.9, 0xd98a6a); s.floor(16.4, 8.6, 'checker', 0xfff3e0, 0xff8a7a, { rep: 2, side: 0xb8405a, h: 0.8 });
      s.add(mesh(box(15, 1.5, 1, 0.12), toon(0xff5a6e)), 0, 0.7, -4.9); s.add(mesh(box(15.6, 0.18, 1.4, 0.06), toon(0xfff3d6)), 0, 1.5, -4.9);
      for (const x of [-6.8, 6.8]) { const k = s.add(stall(0xff5a6e, 0xffd9a0, x < 0 ? 'BURGER' : 'BUDE'), x, -0.1, -7.2); k.scale.setScalar(1.7); }
      const big = s.add(model(M + 'food-burger', 3.4), 0, 1.7, -7.5); s.every((_d, t) => { big.rotation.y = t * 0.5; big.position.y = 1.7 + Math.sin(t * 2) * 0.15; });
      // über jeder Figur: nächste Zutat, darunter der Stapel
      const names = ['bun-bottom', 'burger-cooked', 'cheese-slice', 'tomato-slice', 'lettuce-slice', 'bun-top'];
      s.every((_d, t, q) => s.actors.forEach((a, i) => {
        const n = q.n[i] as number;
        let g = a.root.userData['next'] as THREE.Group | undefined;
        if (!g || g.userData['n'] !== n) {
          g?.removeFromParent();
          g = new THREE.Group(); g.userData['n'] = n;
          const m = model(M + 'food-ingredient-' + names[n % 6]!); m.scale.set(1.9, 2.4, 1.9); m.position.y = 3; const h = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 30), glow(0xffffff)); h.position.set(0, 3.1, 0); g.add(m, h);
          for (let k = 0; k < n % 6; k++) { const c = model(M + 'food-ingredient-' + names[k]!); c.scale.set(1.7, 1.9, 1.7); c.position.y = 1.85 + k * 0.15; g.add(c); }
          a.root.add(g); a.root.userData['next'] = g;
        }
        g.children[0]!.rotation.y = t * 2;
      }));
      s.crowd(-3, -0.8, -6.4, 8);
    },
  },
  schnee: {
    world: 'prismara', cam: { look: [0, 0, 0.2], w: 9.8, h: 6.4, pitch: 0.84, turn: true }, packs: ['prismara'],
    ent: { '*': () => sph(0.24, toon(0xffffff, { rough: 0.8 })) },
    build(s, st) {
      s.ground(-0.02, 0xf4f9ff);
      const w = toon(0xd6e9ff, { rough: 0.7 });
      for (const [x, z, a, b] of st.k.cover as number[][]) { for (let i = 0; i < 2; i++) for (let k = 0; k < Math.round(a!) + 1; k++) s.add(mesh(box((a! * 2) / (Math.round(a!) + 1) - 0.04, 0.5, b! * 2, 0.12), w), x! - a! + ((k + 0.5) * a! * 2) / (Math.round(a!) + 1), 0.25 + i * 0.5, z!); }
      const fence = new Batch(); for (let i = -9; i <= 9; i += 2.2) for (const z of [-5.7]) fence.put(M + 'fence-simple', i, 0, z, 0, 1); fence.build(s.root);
      s.around(['prismara/tree-5-c', 'prismara/tree-5-b', 'prismara/tree-5-d', 'prismara/rock-3-n', 'prismara/tree-5-f'], 46, 11.5, 24, 0, 0.9, 1.5, { front: -5 }); s.add(model('prismara/building-home-b', 6), -9, 0, -11, 0.3 + Math.PI); s.add(model('prismara/building-home-a', 5), 8, 0, -10.5, Math.PI - 0.3);
      for (const x of [-10.6, 10.6]) { const g = grp(sph(0.8, w), sph(0.55, w), sph(0.4, w)); g.children[0]!.position.y = 0.6; g.children[1]!.position.y = 1.6; g.children[2]!.position.y = 2.35; s.add(g, x, 0, -4); }
      s.every((dt, _t, q) => { if (Math.random() < dt * 20) s.fx.add({ x: (Math.random() - 0.5) * 24, y: 8, z: (Math.random() - 0.5) * 18, vy: -2, life: 4.5, s0: 0.16, s1: 0.12, color: 0xffffff }); s.actors.forEach((a, i) => { a.rig.root.visible = !(q.safe[i] > 0 && Math.sin(s.time * 30) > 0.3); }); });
    },
  },
  bombe: {
    world: 'funkinsel', cam: { look: [0, 0, 0.3], w: 8.2, h: 7.6, pitch: 0.88 },
    build(s, st) {
      s.sea(-1.4, 0x1583c9, 0x6fe8e0); s.disc(7.6, 'planks', 0xe0ab6a, 0xb57d40, { rep: 5, h: 1, side: 0x8a5a30 }); s.add(mesh(new THREE.TorusGeometry(7.55, 0.2, 10, 64).rotateX(1.57), toon(0xff5a6e)), 0, 0.05, 0);
      for (const [x, z] of st.k.cover as number[][]) { s.add(model('common/barrel-large', 1.6), x!, 0, z!); }
      const r = grp(mesh(box(1.1, 0.75, 0.45, 0.12), toon(0xff3e5a)), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20).rotateX(1.57), toon(0x2a1a4a), -0.28, -0.02, 0.24), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20).rotateX(1.57), toon(0x2a1a4a), 0.28, -0.02, 0.24), mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), toon(0xe8ecff, { metal: 0.7 }), 0.35, 0.75, 0), mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 20, 3.14), toon(0xffffff), 0, 0.38, 0));
      r.children[3]!.rotation.z = -0.4; s.add(r); const hot = toon(0xff3e5a).clone(); (r.children[0] as THREE.Mesh).material = hot; hot.emissive.setHex(0xff2000);
      s.every((_d, t, q) => { const a = q.who >= 0 ? s.actors[q.who] : null; r.visible = !!a && !q.p[q.who].out; if (!a) return; const k = 1 - q.fuse / q.max, f = Math.sin(t * (5 + k * k * 40)); r.position.set(a.root.position.x, a.root.position.y + 2.5 + Math.abs(f) * 0.1, a.root.position.z); r.scale.setScalar(1 + (f > 0.4 ? 0.12 : 0) + k * 0.25); hot.emissiveIntensity = f > 0 ? 0.3 + k * 1.4 : 0; if (Math.random() < 0.3) s.fx.add({ x: r.position.x, y: r.position.y + 0.8, z: r.position.z, vy: 1, vx: (Math.random() - 0.5) * 2, life: 0.4, s0: 0.25, s1: 0, color: 0xffc23a, shape: 1 }); });
      for (const [x, z, h] of [[-10, -8, 6], [10.5, -7.5, 7], [-3, -12, 6], [5, -12, 5.4]]) { s.add(cyl(2.6, 1, toon(0xffe6a6, { rough: 0.95 }), 3.2), x!, -1.3, z!); s.add(model(M + 'tree-palm-bend', h), x!, -0.8, z!, x!); }
    },
  },
  angel: {
    world: 'wurzelwild', cam: { look: [0, 0.7, 0.4], w: 7.6, h: 5.6, pitch: 0.5 },
    build(s) {
      s.sea(-0.35, 0x1f7fc0, 0x63d3dc, 0, 1.4); s.floor(14.5, 2.6, 'planks', 0xd9a463, 0xa9753c, { rep: 3, z: 3.9, h: 0.3, side: 0x8a5a30 });
      for (let i = -3; i <= 3; i++) s.add(cyl(0.16, 2, toon(0x7a5230)), i * 2.3, -0.5, 2.7);
      const back = s.add(mesh(new THREE.CircleGeometry(60, 48, 0, Math.PI).rotateX(-1.57), toon(0x86cc4e, { rough: 0.95 })), 0, -0.2, -8); back.castShadow = false;
      s.around(TREES, 50, 10, 30, -0.2, 1, 1.9, { front: -9.5, sx: 1.4 }); const b = new Batch(); for (let i = 0; i < 16; i++) b.put(M + (i % 3 ? 'stone-large-a' : 'log-large'), -15 + i * 2, -0.4, -8.2 + Math.sin(i * 3) * 0.6, i, 1); b.build(s.root);
      s.actors; const fl: THREE.Group[] = [], rods: THREE.Mesh[] = [], lines: THREE.Line[] = [], sh: THREE.Mesh[] = [], fs: THREE.Mesh[] = [];
      s.colors.forEach((c) => {
        const f = grp(mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, 7, 0, 1.57), toon(c)), mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, 7, 1.57, 1.57), toon(0xffffff)), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), toon(0xffffff), 0, 0.3, 0)); s.root.add(f); fl.push(f);
        const r = mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.4, 8).translate(0, 1.2, 0), toon(0x8a5a30)); s.root.add(r); rods.push(r);
        const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffffff })); l.frustumCulled = false; s.root.add(l); lines.push(l);
        const q = mesh(new THREE.SphereGeometry(0.5, 16, 10).scale(1.6, 0.05, 0.7), glow(0x0a3a66, 0.45), 0, 0, 0, false); s.root.add(q); sh.push(q);
        const fi = model(M + 'fish', 0.7); s.root.add(fi); fs.push(fi);
      });
      const ex = s.colors.map((_, i) => sign(s, (i - 1.5) * 3.4, 1.2, -0.6, 1.3));
      s.every((dt, t, q) => s.actors.forEach((a, i) => {
        a.rig.root.rotation.y = Math.PI; const far = q.far[i] as number, st = q.st[i] as number, x = a.root.position.x, z = far ? -3.6 : 0.2, f = fl[i]!, dip = q.dip[i] as number;
        f.position.x = x; f.position.z += (z - f.position.z) * Math.min(1, dt * 7); f.position.y += (-0.28 + Math.sin(t * 2.4 + i) * 0.04 - dip * 0.42 - f.position.y) * Math.min(1, dt * 18); f.visible = st !== 3;
        const r = rods[i]!, up = st === 3 ? 0.2 : 0.85; r.position.set(x + 0.4, 0.9, 3.1); r.rotation.x += (-up - r.rotation.x) * Math.min(1, dt * 14);
        const tip = new THREE.Vector3(x + 0.4, 0.9 + Math.cos(r.rotation.x) * 2.4, 3.1 + Math.sin(r.rotation.x) * 2.4), p = lines[i]!.geometry.attributes.position as THREE.BufferAttribute; p.setXYZ(0, tip.x, tip.y, tip.z); p.setXYZ(1, st === 3 ? tip.x : f.position.x, st === 3 ? 1.4 : f.position.y, st === 3 ? tip.z - 0.2 : f.position.z); p.needsUpdate = true;
        const k = sh[i]!, near = st === 1 || st === 2; k.position.set(x + (near ? 0.3 : Math.sin(t * 0.8 + i * 2) * 1.5), -0.32, z - (near ? 0.2 : 1.2)); k.scale.setScalar(far ? 1.6 : 0.9);
        const fish = fs[i]!; fish.visible = st === 3 && q.fish[i] > 0; fish.position.set(tip.x, 1.1, tip.z - 0.2); fish.scale.setScalar(1 + q.fish[i] * 0.55); fish.rotation.set(-1.4, t * 4, 0);
        ex[i]!(st === 2 ? '!' : '', '#ffe27a');
      }));
      s.on('biss', () => undefined);
    },
  },
  zaehl: {
    world: 'wurzelwild', cam: { look: [0, 0.8, 0.6], w: 9, h: 6, pitch: 0.55 },
    ent: Object.fromEntries((['frog', 'slime_pink', 'crab', 'mushroom_king'] as const).map((f, i) => [['frog', 'slime', 'crab', 'mushroom'][i]!, (s: Stage): THREE.Object3D => { const g = s.figure(f, 1.05, 'walk'); g.root.userData['tick'] = (o: THREE.Object3D, e: { r: number }): void => { o.rotation.y = e.r; }; return g.root; }])),
    build(s, st) {
      s.ground(-0.05, 0x74bf46); s.floor(24, 7.6, 'dirt', 0xe2bd7c, 0xc99b58, { rep: 5, y: 0, z: -1.7, h: 0.1 }); const pod = [0, 1, 2, 3].map((i) => s.add(cyl(0.95, 0.5, toon(C4[i]!), 1.05), (i - 1.5) * 3.4, 0.2, 4.6)); void pod;
      s.actors; s.every(() => s.actors.forEach((a) => { a.rig.root.position.y = 0.45; a.ring.position.y = 0.48; }));
      s.around([...TREES, M + 'bush-1-e'], 46, 9, 24, 0, 0.9, 1.6, { front: -6, sx: 1.5 });
      const w = st.what as number, S = sign(s, 0, 4.1, -5, 1.1); const val = [0, 1, 2, 3].map((i) => sign(s, (i - 1.5) * 3.4, 3.5, 4.6, 1.15));
      s.every((_d, _t, q) => { S(q.t < 17 ? `Zähl die ${CRITTER_NAME[w]}!` : q.done ? `Es waren ${q.n}!` : `Wie viele ${CRITTER_NAME[w]} waren es?`, '#ffe27a'); val.forEach((v, i) => v(q.open ? (q.ok[i] ? '✓ ' : '') + q.val[i] : '', q.ok[i] ? '#9dffb0' : '#fff')); });
    },
  },
  turm: {
    world: 'paradox', cam: { look: [0, 2.6, 1], w: 9.2, h: 5, pitch: 0.3 }, packs: ['paradox'],
    build(s) {
      s.ground(-0.2, 0x4a4290); s.floor(19, 7.6, 'stone', 0x9a92d6, 0x7a72bc, { rep: 4, h: 0.4, z: 1 }); const b = new Batch(); for (let i = 0; i < 15; i++) b.put('paradox/' + ['building-skyscraper-a', 'building-skyscraper-b', 'building-m', 'building-skyscraper-d', 'building-skyscraper-e'][i % 5]!, -28 + i * 4 + (i % 2), -0.2, -10 - (i % 3) * 5, 0, 1.1); b.build(s.root);
      const im = new THREE.InstancedMesh(box(1, 0.5, 1.5, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.35 }), 4 * 64), o = new THREE.Object3D(), c = new THREE.Color(); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; s.root.add(im);
      const mv = s.colors.map((k) => { const m = mesh(box(1, 0.5, 1.5, 0.05), toon(k, { emissive: k, emissiveIntensity: 0.25 })); s.root.add(m); return m; }), rope = s.colors.map(() => { const m = cyl(0.03, 6, toon(0xffffff)); s.root.add(m); return m; });
      let top = 0;
      s.every((dt, _t, q) => {
        let n = 0, mx = 0;
        (q.tw as number[][][]).forEach((T, i) => {
          const X = (i - 1.5) * 4.4; mx = Math.max(mx, T.length);
          T.forEach(([x, w], h) => { if (n >= 256) return; o.position.set(X + x!, 0.25 + h * 0.5, 0); o.scale.set(w!, 1, 1); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n++, c.setHex(s.colors[i]!).offsetHSL(0, 0, (h % 2 ? -0.05 : 0.05))); });
          const L = T[T.length - 1]!, m = mv[i]!; m.scale.x = L[1]!; m.position.set(X + q.off[i], 0.25 + T.length * 0.5 + 0.5, 0); m.visible = rope[i]!.visible = q.wait[i] <= 0; rope[i]!.position.set(m.position.x, m.position.y + 3.2, 0);
        });
        im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
        top += (Math.max(0, mx * 0.5 - 3) - top) * Math.min(1, dt * 2); s.offset.y = top * 0.8; s.cam = { ...s.cam, h: 5 + top * 0.45 };
        s.actors.forEach((a) => { a.rig.root.rotation.y = 0; });
      });
    },
  },
  limo: {
    world: 'carnival', cam: { look: [0, 3.6, 0], w: 7.6, h: 6.4, pitch: 0.16 }, noRing: true,
    build(s, st) {
      const pl = st.k.pl as number[][], C = [0xff7a9a, 0xffd23f, 0x7de07a, 0x5fc8ff, 0xc89bff];
      const ms = pl.map(([x, y, w, , f], i) => { const g = grp(mesh(box(w! * 2, 0.35, 1.6, 0.16), toon(i ? C[i % 5]! : 0xf4e3c0), 0, -0.18, 0)); if (f) { g.add(mesh(new THREE.TorusGeometry(0.4, 0.09, 8, 20).rotateX(1.57), toon(0xffffff), 0, 0.02, 0), mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 20), toon(0xff3e5a, { emissive: 0xff3e5a, emissiveIntensity: 0.4 }), 0, 0.02, 0)); } s.add(g, x, y, 0); return g; });
      s.every((_d, t, q) => { void t; pl.forEach(([x, y, , mv], i) => { if (mv) ms[i]!.position.x = x! + Math.sin(q.t * 1.4 + y!) * mv; ms[i]!.visible = Math.abs(y! - s.offset.y - 3) < 14; }); });
      const soda = s.add(water({ size: 46, deep: 0xff6a1a, shallow: 0xffb347, foam: 0xfff3d0, glow: 0.1, scale: 1.6 }), 0, -4, 0), body = s.add(mesh(new THREE.PlaneGeometry(46, 40), toon(0xff7f2a, { emissive: 0xff5a10, emissiveIntensity: 0.4 }), 0, 0, 0, false), 0, -24, 2.2); (body.material as THREE.Material).transparent = false;
      for (const x of [-8.1, 8.1]) { const m = mesh(new THREE.CylinderGeometry(0.35, 0.35, 120, 16), new THREE.MeshStandardMaterial({ map: pattern('stripes', 0xffffff, 0xff4d6d, 1, 60), roughness: 0.3 })); s.add(m, x, 50, -0.5); }
      let cy = 0;
      s.every((dt, _t, q) => { soda.position.y = q.soda; body.position.y = q.soda - 20; if (Math.random() < dt * 24) s.fx.add({ x: (Math.random() - 0.5) * 15, y: q.soda + 0.1, z: 1, vy: 1.4, life: 0.8, s0: 0.3, s1: 0.05, color: 0xfff0c0, shape: 2 }); const L = q.p.filter((b: { out: number }) => !b.out).map((b: { y: number }) => b.y); const top = L.length ? Math.max(...L) : cy; const low = L.length ? Math.min(...L) : cy; const w = Math.max(0, Math.max(q.soda + 2.5, top * 0.7 + low * 0.3 - 1.2) - 1); cy += (w - cy) * Math.min(1, dt * 2.5); s.offset.y = cy; });
    },
  },
  tanz: {
    world: 'paradox', cam: { look: [0, 1.6, 0], w: 8, h: 4.8, pitch: 0.34 }, packs: ['paradox'],
    build(s, st) {
      s.ground(-0.4, 0x241a52); const W = 14, H = 6, im = new THREE.InstancedMesh(box(0.96, 0.2, 0.96, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.0 }), W * H), m = new THREE.Matrix4(), c = new THREE.Color(); im.receiveShadow = true;
      for (let i = 0; i < W * H; i++) im.setMatrixAt(i, m.makeTranslation((i % W) - W / 2 + 0.5, -0.1, Math.floor(i / W) - H / 2 + 0.5)); s.root.add(im);
      const P = [0xff3e9d, 0x2de2e6, 0xffd23f, 0x7dff6a, 0xb06bff]; let beat = 0; s.on('takt', () => { beat++; for (let i = 0; i < W * H; i++) im.setColorAt(i, c.setHex(P[((i % W) + Math.floor(i / W) + beat) % 5]!)); if (im.instanceColor) im.instanceColor.needsUpdate = true; }); for (let i = 0; i < W * H; i++) im.setColorAt(i, c.setHex(P[i % 5]!));
      const ball = s.add(mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.12, flatShading: true })), 0, 6.2, -3); s.every((dt) => { ball.rotation.y += dt; });
      for (const x of [-7.6, 7.6]) for (let i = 0; i < 2; i++) { const k = s.add(grp(mesh(box(1.9, 2.4, 1.4, 0.12), toon(0x2a2050)), mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 28).rotateX(1.57), toon(0x6a5ac0), 0, -0.4, 0.7), mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 24).rotateX(1.57), toon(0xff3e9d, { emissive: 0xff3e9d, emissiveIntensity: 0.7 }), 0, 0.65, 0.7)), x, 1 + i * 2.4, -3.4); s.every((_d, _t, q) => { const b = 1 - ((q.t / 0.5) % 1); k.scale.setScalar(1 + b * b * 0.05); }); }
      s.crowd(0, -0.3, -4.6, 24);
      // Pfeilbahnen: eine Spur je Spieler
      const notes = st.k.notes as number[][], geo = new THREE.ShapeGeometry((() => { const q = new THREE.Shape(); q.moveTo(0, 0.4); q.lineTo(0.4, 0); q.lineTo(0.16, 0); q.lineTo(0.16, -0.38); q.lineTo(-0.16, -0.38); q.lineTo(-0.16, 0); q.lineTo(-0.4, 0); return q; })());
      const rot = [0, -Math.PI / 2, Math.PI, Math.PI / 2], Y = 3.1;
      s.colors.forEach((k, i) => {
        const X = (i - 1.5) * 3.2, tr = s.add(grp(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 5.4), glow(0x140a30, 0.55)), new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 32), glow(k))), X, Y, 1.4); tr.children[0]!.position.y = 2; tr.children[1]!.position.z = 0.03;
        const pool = Array.from({ length: 6 }, () => { const q = new THREE.Mesh(geo, glow(0xffffff)); q.position.z = 0.06; tr.add(q); return q; });
        s.every((_d, _t, q) => pool.forEach((o, j) => { const n = notes[q.i[i] + j]; const d = n ? n[0]! - q.t : 99; o.visible = d < 1.9; if (!n) return; o.position.y = d * 2.4; o.rotation.z = rot[n[1]!]!; (o.material as THREE.MeshBasicMaterial).color.setHex([0xff5a8a, 0x5fd0ff, 0xffd23f, 0x7dff6a][n[1]!]!); }));
      });
      s.every(() => s.actors.forEach((a) => { if (a.rig.current === 'idle') a.rig.play('dance'); a.root.position.z = 1.9; }));
    },
  },
  insel: {
    world: 'funkinsel', cam: { look: [0, 0, 0], w: 5.6, h: 5.4, pitch: 0.86 },
    build(s) {
      s.sea(-1, 0x1583c9, 0x58dbe0, 0, 1.2);
      const ic = ['●', '▲', '■', '★'], isl = Array.from({ length: 9 }, (_, j) => { const g = new THREE.Group(), m = mesh(box(2.72, 0.9, 2.72, 0.25), toon(0xffffff).clone(), 0, -0.45, 0); g.add(m); s.add(g, ((j % 3) - 1) * 2.9, 0, (Math.floor(j / 3) - 1) * 2.9); return { g, m, k: -1, l: null as THREE.Object3D | null }; });
      const say = sign(s, 0, 3.1, -5, 1.4);
      s.every((dt, t, q) => {
        isl.forEach((o, j) => {
          const k = q.col[j] as number;
          if (o.k !== k) { o.k = k; (o.m.material as THREE.MeshStandardMaterial).color.setHex(C4[k]!); o.l?.removeFromParent(); const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d')!; g.font = '100px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(ic[k]!, 64, 70); const tx = new THREE.CanvasTexture(cv); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-1.57), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.85 })); p.position.y = 0.02; o.g.add(p); o.l = p; }
          const down = q.sink && k !== q.call ? -2.6 : 0, wob = q.call >= 0 && !q.sink && k !== q.call && q.tm < 0.8 ? Math.sin(t * 40 + j) * 0.05 : 0; o.g.position.y += (down - o.g.position.y) * Math.min(1, dt * (down ? 9 : 6)); o.g.position.x = ((j % 3) - 1) * 2.9 + wob;
        });
        say(q.call >= 0 ? `${ic[q.call]} ${['ROT', 'BLAU', 'GELB', 'GRÜN'][q.call]}!` : '…', ['#ff6b85', '#6fc0ff', '#ffe06a', '#7dee92'][q.call] ?? '#fff');
      });
      for (const [x, z, h] of [[-9, -8, 6], [9, -8, 6.6], [-10, 0, 5], [10, -1, 5]]) { s.add(cyl(2.2, 1, toon(0xffe6a6, { rough: 0.95 }), 2.8), x!, -1, z!); s.add(model(M + 'tree-palm-tall', h), x!, -0.5, z!, z!); }
    },
  },
  kicker: {
    world: 'funkinsel', cam: { look: [0, 0, 0.2], w: 11.2, h: 6, pitch: 0.86, turn: true },
    build(s) {
      s.ground(-0.6, 0xf2d9a0); s.sea(-0.5, 0x0f86c8, 0x5fe4dc).position.z = -224; s.floor(20.6, 11, 'sand', 0xffe9b3, 0xe8c27c, { rep: 6, h: 0.5 });
      const w = toon(0xffffff); for (const z of [-4.95, 4.95]) s.add(mesh(box(18.6, 0.04, 0.14, 0.01), w), 0, 0.02, z); for (const x of [-9.1, 0, 9.1]) s.add(mesh(box(0.14, 0.04, 9.9, 0.01), w), x, 0.02, 0); s.add(mesh(new THREE.TorusGeometry(1.5, 0.07, 6, 48).rotateX(1.57).scale(1, 0.3, 1), w), 0, 0.02, 0);
      for (const d of [-1, 1]) { const c = toon(d < 0 ? 0x3fa9ff : 0xff5a6e), g = grp(cyl(0.12, 2.3, c), cyl(0.12, 2.3, c), mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.8, 12).rotateX(1.57), c, 0, 2.3, 0)); g.children[0]!.position.set(0, 1.15, -1.85); g.children[1]!.position.set(0, 1.15, 1.85); const net = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 3.7, 5, 7, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.5 })); net.position.set(d * 0.75, 1.1, 0); g.add(net); s.add(g, d * 9.15, 0, 0); }
      const t = document.createElement('canvas'); t.width = 256; t.height = 128; const g = t.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); ['#ff4d6d', '#3fa9ff', '#ffd23f', '#4fd66b', '#ff4d6d', '#3fa9ff'].forEach((c, i) => { if (i % 2) return; g.fillStyle = c; g.fillRect(i * 43, 0, 43, 128); }); const tx = new THREE.CanvasTexture(t); tx.colorSpace = THREE.SRGBColorSpace;
      const ball = s.add(mesh(new THREE.SphereGeometry(0.42, 28, 20), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.25 })));
      s.every((dt, _t, q) => { const o = ball.position; ball.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), (q.b.z - o.z) / 0.42); ball.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -(q.b.x - o.x) / 0.42); o.lerp(new THREE.Vector3(q.b.x, q.b.y, q.b.z), Math.min(1, dt * 30)); });
      s.crowd(-5, 0, -7, 14); s.crowd(5, 0, -7, 14); for (const x of [-11.5, -9, 9, 11.5]) s.add(model(M + 'tree-palm-bend', 6), x, -0.4, -8, x); flags(s, 11, -7.6, 3.6);
    },
  },
  tau: {
    world: 'wurzelwild', cam: { look: [0, 0.8, 0.3], w: 6.6, h: 3.6, pitch: 0.36 },
    build(s) {
      s.ground(-1.4, 0x74bf46); s.floor(5.6, 3.6, 'grass', 0x8bd452, 0x5fae35, { rep: 3, x: -5, h: 1.4, side: 0x9b6b3c }); s.floor(5.6, 3.6, 'grass', 0x8bd452, 0x5fae35, { rep: 3, x: 5, h: 1.4, side: 0x9b6b3c }); const mud = s.floor(4.4, 3.6, 'dirt', 0x8a5a34, 0x6e4526, { rep: 3, y: -0.9, h: 0.4 }); void mud;
      const rope = s.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 10, 10).rotateZ(1.57), toon(0xf0d49a, { rough: 0.9 })), 0, 0.85, 0.35), kn = s.add(mesh(new THREE.ConeGeometry(0.28, 0.6, 3).rotateX(3.14), toon(0xff3e5a)), 0, 0.6, 0.35);
      const G = s.colors.map((c, i) => { const g = new THREE.Group(), R = 0.85; g.add(new THREE.Mesh(new THREE.RingGeometry(R - 0.17, R, 40, 1, 0, Math.PI), glow(0x2a1a4a, 0.75)), new THREE.Mesh(new THREE.RingGeometry(R - 0.17, R, 24, 1, 1.1, 0.95), glow(0xffd23f)), new THREE.Mesh(new THREE.RingGeometry(R - 0.17, R, 16, 1, 1.37, 0.4), glow(0x4fe07a))); const n = new THREE.Mesh(new THREE.PlaneGeometry(0.09, R + 0.12).translate(0, R / 2, 0), glow(0xffffff)), k = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), glow(c)); n.position.z = 0.02; k.position.z = 0.03; g.add(n, k); g.children.forEach((q, j) => { q.renderOrder = 20 + j; ((q as THREE.Mesh).material as THREE.Material).depthTest = false; }); s.root.add(g); void i; return { g, n }; });
      s.every((_d, _t, q) => { rope.position.x = kn.position.x = s.actors[0]!.root.position.x + 2.2; s.actors.forEach((a, i) => { const m = G[i]!; m.g.position.set(a.root.position.x + (i < 2 ? -0.1 : 0.1), 2.35 + (i % 2) * 0.0, 0.7); m.n.rotation.z = -Math.sin(q.ph[i]) * 1.35; a.rig.root.rotation.y = i < 2 ? Math.PI / 2 : -Math.PI / 2; a.rig.root.rotation.z = (i < 2 ? 1 : -1) * (0.12 + Math.max(0, q.str[i]) * 0.3); }); });
      s.around([...TREES], 34, 9, 24, -1.4, 1, 1.7, { front: -5, sx: 1.4 }); s.crowd(-3.4, -1.3, -4, 12); s.crowd(3.4, -1.3, -4, 12); flags(s, 9, -5, 4);
    },
  },
  ernte: {
    world: 'wurzelwild', cam: { look: [0, 0, 0.1], w: 10.4, h: 5.9, pitch: 0.84, turn: true }, packs: ['wurzelwild'],
    ent: { karotte: () => { const m = model(M + 'crop-carrot', 1.15); return grp(m); }, mais: () => grp(model(M + 'crop-turnip', 1.2)), kuerbis: () => grp(model(M + 'crop-pumpkin', 1.15)) },
    build(s) {
      s.ground(-0.04, 0x74bf46); s.floor(11.4, 9.8, 'dirt', 0xa8713f, 0x8a5a30, { rep: 2.4, y: 0.02, h: 0.2 });
      for (const d of [-1, 1]) { const c = d < 0 ? 0x3fa9ff : 0xff5a6e; s.add(mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.08, 40), toon(c)), d * 7.4, 0.02, 0); const k = grp(mesh(box(1.8, 0.7, 1.4, 0.1), toon(0xc68a4e), 0, 0.75, 0), mesh(new THREE.TorusGeometry(0.42, 0.1, 8, 24), toon(0x7a5230), -0.5, 0.42, 0.8), mesh(new THREE.TorusGeometry(0.42, 0.1, 8, 24), toon(0x7a5230), 0.5, 0.42, 0.8), mesh(box(1.5, 0.12, 1.1, 0.03), toon(c), 0, 1.08, 0)); s.add(k, d * 8.7, 0, 0); }
      const held = new Map<number, THREE.Object3D>();
      s.every((_d, _t, q) => s.actors.forEach((a, i) => { const h = q.has[i] as string, o = held.get(i); if ((o?.userData['k'] ?? '') === h) return; o?.removeFromParent(); held.delete(i); if (!h) return; const m = model(M + { karotte: 'crop-carrot', mais: 'crop-turnip', kuerbis: 'crop-pumpkin' }[h]!, 1); m.userData['k'] = h; m.position.y = 1.85; a.root.add(m); held.set(i, m); }));
      s.around([...TREES, M + 'bush-1-e'], 40, 10.5, 24, 0, 0.9, 1.6, { front: -5.6, sx: 1.4 }); s.add(model('wurzelwild/building-windmill', 7), -7, 0, -10, Math.PI - 0.4); s.add(model('wurzelwild/building-home-b', 5), 6, 0, -9.5, Math.PI + 0.3); const b = new Batch(); for (let i = 0; i < 9; i++) b.put(M + 'fence-simple', -8.8 + i * 2.2, 0, -5.4, 0, 1); b.build(s.root);
    },
  },
  kanu: {
    world: 'wurzelwild', cam: { look: [0, 0, -3.5], w: 7.4, h: 8, pitch: 0.72 },
    build(s, st) {
      s.sea(-0.05, 0x1f86c8, 0x63d6e0, 0, 1.3); const L = st.k.len as number;
      const bank = (x: number, w: number): void => { const m = s.add(mesh(box(w, 1, L + 60, 0.3), toon(0x7cc64a, { rough: 0.95 })), x, 0, -L / 2); m.castShadow = false; }; bank(-13.6, 13); bank(13.6, 13); bank(0, 0.8);
      const b = new Batch(); for (let i = 0; i < 90; i++) { const d = i % 2 ? 1 : -1; b.put(TREES[i % 5]!, d * (8.4 + Math.random() * 8), 0.45, 14 - (i / 90) * (L + 44), i, 0.9 + Math.random() * 0.7); } for (const [x, z, r] of st.k.rock as number[][]) for (const X of [-3.6, 3.6]) b.put(M + 'rock-3-g', X + x!, -0.35, -z!, z!, r! * 1.75); for (let i = 0; i < 20; i++) b.put(M + 'bush-1-e', 0, 0.45, 6 - i * 5, i, 1); b.build(s.root);
      s.add(mesh(box(14.6, 0.9, 0.3, 0.08), new THREE.MeshStandardMaterial({ map: pattern('checker', 0xffffff, 0x2a1a4a, 7, 0.5) })), 0, 4.6, -L); for (const x of [-7, 0, 7]) s.add(cyl(0.16, 5, toon(0xff5a6e)), x, 2.3, -L);
      const boats = [0, 1].map((t) => { const g = new THREE.Group(), c = toon(t ? 0xff5a6e : 0x3fa9ff), h = mesh(new THREE.SphereGeometry(1, 28, 16, 0, 7, 1.4, 1.75).scale(0.62, 0.55, 1.75), c.clone()); (h.material as THREE.Material).side = THREE.DoubleSide; g.add(h, mesh(new THREE.TorusGeometry(1, 0.06, 8, 40).rotateX(1.57).scale(0.62, 1, 1.75), toon(0xffffff), 0, 0.12, 0)); s.root.add(g); return g; }), oar = [0, 1, 2, 3].map(() => { const g = grp(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 8), toon(0xd9a463)), mesh(box(0.28, 0.5, 0.06, 0.03), toon(0xffe27a), 0, -0.95, 0)); s.root.add(g); return g; });
      let cz = 0;
      s.every((dt, t, q) => { q.c.forEach((C: { x: number; z: number; a: number; fin: number }, i: number) => { const g = boats[i]!, X = (i ? 3.6 : -3.6) + C.x; g.position.set(X, 0.12 + Math.sin(t * 2.4 + i) * 0.04, -C.z); g.rotation.y = Math.PI - C.a; }); s.actors.forEach((a, i) => { a.ring.visible = false; if (a.rig.current !== 'idle') a.rig.play('idle'); const d = i % 2 ? 1 : -1, k = q.paddle[i] as number; oar[i]!.position.set(a.root.position.x + d * 0.75, 0.75, a.root.position.z + Math.sin(k * 3) * 0.4); oar[i]!.rotation.set(k ? Math.sin(k * 3) * 0.9 : 0.3, 0, -d * -0.45); }); const w = Math.max(q.c[0].z, q.c[1].z) * 0.6 + Math.min(q.c[0].z, q.c[1].z) * 0.4; cz += (w - cz) * Math.min(1, dt * 4); s.offset.z = -cz; });
    }, size: 0.72,
  },
  kanonier: {
    world: 'funkinsel', cam: { look: [0, 0.4, 2.4], w: 6.8, h: 7.2, pitch: 0.82 },
    ent: { shell: (s) => marker(s, 1.6, 0.7) },
    build(s) {
      s.sea(-1.3, 0x0f7ec4, 0x4fd6dc); const f = s.floor(11.4, 8.2, 'planks', 0xe0ab6a, 0xb57d40, { rep: 4, h: 0.7, side: 0x8a5a30 }); void f; for (const x of [-6, 6]) for (const z of [-4.2, 4.2]) s.add(model('common/barrel-large', 1.5), x, -0.9, z);
      s.add(cyl(2.1, 2.4, toon(0x8a5a34), 1.7), 0, 0, 8.9); const cn = s.add(model(M + 'cannon-accent', 1.5), 0.0, 1.2, 7.8, Math.PI); const cross = s.add(grp(new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 40).rotateX(-1.57), glow(0xffffff)), new THREE.Mesh(new THREE.RingGeometry(0.1, 0.18, 20).rotateX(-1.57), glow(0xff3a4a))));
      s.every((_d, t, q) => { cross.position.set(q.cx, 0.08, q.cz); cross.rotation.y = t; cn.rotation.y = Math.atan2(q.cx, q.cz - 7.8); s.actors[0]!.root.position.set(0, 1.2, 9.4); });
      const sh = s.add(model(M + 'ship', 11), -10, -1.5, -15, 0.6); s.every((_d, t) => { sh.rotation.z = Math.sin(t * 0.8) * 0.05; }); s.add(cyl(2.6, 1, toon(0xffe6a6, { rough: 0.95 }), 3.2), 10, -1.3, -11); s.add(model(M + 'tree-palm-bend', 6), 10, -0.8, -11);
    },
  },
  licht: {
    world: 'nova', cam: { look: [0, 0.3, -0.9], w: 8.6, h: 6.4, pitch: 0.92, turn: true },
    build(s) {
      s.world.sun.intensity = 1.1; s.world.hemi.intensity = 1.1; s.scene.environmentIntensity = 0.35; s.ground(-1.4, 0x14103a); s.floor(15.6, 10.4, 'tiles', 0x3a3478, 0x272058, { rep: 2, h: 1.1, side: 0x5a4fb0 }); s.add(cyl(1, 2, toon(0x5a4fb0), 1.3), 0, 0.9, -7.6); s.add(mesh(new THREE.CylinderGeometry(0.6, 0.4, 1, 20).rotateX(1.2), toon(0xe8ecff, { metal: 0.5, rough: 0.3 })), 0, 2.4, -6.7);
      const sp = new THREE.SpotLight(0xfff0c0, 420, 40, 0.24, 0.35, 1.6); sp.position.set(0, 9.5, -8); s.root.add(sp, sp.target); const pool = s.add(new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-1.57), glow(0xffeeb0, 0.42))), rim = s.add(new THREE.Mesh(new THREE.RingGeometry(0.96, 1.02, 64).rotateX(-1.57), glow(0xffffff, 0.8)));
      const cone = s.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 1, 1, 40, 1, true).translate(0, -0.5, 0), glow(0xffeeb0, 0.1))); (cone.material as THREE.Material).side = THREE.DoubleSide; (cone.material as THREE.Material).depthWrite = false;
      const bar = [1, 2, 3].map(() => { const g = grp(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.2), glow(0x140a30, 0.8)), new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.13).translate(0.61, 0, 0), glow(0xffd23f))); g.children[1]!.position.set(-0.61, 0, 0.01); s.root.add(g); return g; });
      const src = new THREE.Vector3(0, 9.5, -8);
      s.every((_d, _t, q) => { pool.position.set(q.lx, 0.05, q.lz); rim.position.set(q.lx, 0.06, q.lz); pool.scale.setScalar(q.r); rim.scale.setScalar(q.r); sp.target.position.set(q.lx, 0, q.lz); const to = new THREE.Vector3(q.lx, 0, q.lz); cone.position.copy(src); const l = src.distanceTo(to); cone.scale.set(q.r, l, q.r); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.sub(src).normalize()); bar.forEach((g, i) => { const a = s.actors[i + 1]!; g.visible = !q.p[i + 1].out && q.lit[i + 1] > 0.02; g.position.copy(a.root.position); g.position.y += 2.3; g.quaternion.copy(s.camera.quaternion); g.children[1]!.scale.x = Math.max(0.01, q.lit[i + 1] / 3.2); }); s.actors[0]!.root.position.set(0, 1.9, -8.2); });
    },
  },
  riese: {
    world: 'carnival', cam: { look: [0, 0.3, 0.3], w: 8.4, h: 7.8, pitch: 0.86 },
    build(s) {
      s.ground(-2.4, 0xc98a8a); s.disc(8, 'checker', 0xffe9c8, 0xffb7a8, { rep: 2.6, h: 1.4, side: 0xb8405a }); s.add(mesh(new THREE.TorusGeometry(7.95, 0.24, 12, 72).rotateX(1.57), toon(0x7c5cff)), 0, 0.15, 0); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283; s.add(sph(0.16, glow([0xffd23f, 0xff4d6d, 0x3fd0ff][i % 3]!)), Math.sin(a) * 7.95, 0.4, Math.cos(a) * 7.95); }
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')!; for (let i = 0; i < 8; i++) { g.fillStyle = ['#ff4d6d', '#ffffff', '#3fa9ff', '#ffffff'][i % 4]!; g.fillRect(i * 64, 0, 64, 256); } g.fillStyle = '#ffd23f'; g.fillRect(0, 112, 512, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const b = s.add(mesh(new THREE.SphereGeometry(1.45, 40, 28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.2 })), 0, 1.45, 0); let lx = 0, lz = 0;
      s.every((_d, _t, q) => { const x = s.actors[0]!.root.position.x, z = s.actors[0]!.root.position.z; b.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), (z - lz) / 1.45); b.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -(x - lx) / 1.45); lx = x; lz = z; b.position.set(x, 1.45, z); s.actors[0]!.ring.visible = false; void q; });
      s.crowd(-5, -2.2, -9.4, 16); s.crowd(5, -2.2, -9.4, 16); for (const x of [-9, 9]) s.add(stall(0xff5a6e, 0xffd9a0, 'RUMMEL'), x, -2.3, -9).scale.setScalar(1.6); flags(s, 11, -11, 5);
    },
  },
  hammer: {
    world: 'wurzelwild', cam: { look: [0, 0.4, 0], w: 6.4, h: 5.6, pitch: 0.8 }, noRing: true,
    build(s) {
      s.ground(-2.4, 0x5f9e3a); const sh = new THREE.Shape(); sh.moveTo(-5.4, -4.6); sh.lineTo(5.4, -4.6); sh.lineTo(5.4, 4.6); sh.lineTo(-5.4, 4.6); for (const [x, z] of HOLES) { const h = new THREE.Path(); h.absarc(x, -z, 0.95, 0, 6.2832, false); sh.holes.push(h); }
      s.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false, curveSegments: 28 }).rotateX(-1.5708).translate(0, -1.6, 0), [new THREE.MeshStandardMaterial({ map: pattern('grass', 0x8bd452, 0x5fae35, 0.3), roughness: 0.9 }), toon(0x6b4326, { rough: 0.95 })] as unknown as THREE.Material)); s.add(mesh(box(10.6, 0.2, 9, 0.05), toon(0x4a2f1c)), 0, -2, 0);
      for (const [x, z] of HOLES) s.add(mesh(new THREE.TorusGeometry(1.02, 0.16, 10, 36).rotateX(1.5708), toon(0xa8713f, { rough: 0.95 })), x, 0.03, z);
      const h = grp(mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.5, 28).rotateZ(1.57), toon(0xff5a6e)), mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.3, 28).rotateZ(1.57), GOLD(), -0.5, 0, 0), mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.3, 28).rotateZ(1.57), GOLD(), 0.5, 0, 0), mesh(new THREE.CylinderGeometry(0.11, 0.11, 3, 12).rotateX(1.57), toon(0xd9a463), 0, 0, 1.6)); s.root.add(h); const r = s.add(new THREE.Mesh(new THREE.RingGeometry(1.15, 1.32, 40).rotateX(-1.57), glow(0xff3a4a, 0.9)));
      const cnt = sign(s, 0, 2.6, -5.2, 1.1);
      s.every((dt, _t, q) => { const [x, z] = HOLES[q.hole[0]]!, k = Math.min(1, dt * 18), down = q.hit > 0 || q.p[0].cd > 0.62; h.position.x += (x - h.position.x) * k; h.position.z += (z - 0.1 - h.position.z) * k; h.position.y += ((down ? 0.8 : 2.7) - h.position.y) * Math.min(1, dt * (down ? 30 : 9)); h.rotation.x += ((down ? 0 : -0.55) - h.rotation.x) * k; r.position.set(x, 0.08, z); cnt(`★ ${Math.floor(q.sum)} / ${GOAL}`, '#ffe27a'); s.actors[0]!.root.position.set(-6.2, -0.1, -3); });
      s.around([...TREES, M + 'mushroom-red'], 30, 9, 20, -2.4, 1.4, 2, { front: -3, sx: 1.2 });
    }, size: 1,
  },
  blitz: {
    world: 'paradox', cam: { look: [0, 1.2, 0], w: 5.6, h: 3.6, pitch: 0.22 }, packs: ['paradox'], size: 1.2,
    build(s) {
      s.ground(-0.05, 0x6a5fc0); s.floor(16, 6, 'stone', 0xb3a8f0, 0x8f84d6, { rep: 4, h: 0.4 }); const b = new Batch(); for (let i = 0; i < 9; i++) b.put('paradox/' + ['building-a', 'building-e', 'building-b', 'building-f'][i % 4]!, -20 + i * 5, 0, -7.5, 0, 1); for (let i = 0; i < 9; i++) b.put('paradox/building-skyscraper-' + 'abcde'[i % 5]!, -30 + i * 8, 0, -22, 0, 1.3); b.build(s.root);
      const S = sign(s, 0, 3.4, 0, 2.6), T = sign(s, 0, 1.2, 1, 0.8); s.every((_d, _t, q) => { S(q.ph === 1 ? '!' : q.ph === 0 ? q.sig : '', q.ph === 1 ? '#ffe000' : '#bfb4ff'); T(q.ph === 2 ? q.sig : '', '#fff'); s.world.sky; });
      for (const x of [-6.5, 6.5]) { s.add(cyl(0.12, 4, toon(0x3b3468)), x, 2, -1.5); s.add(sph(0.35, glow(0xffe27a)), x, 4.1, -1.5); }
    },
  },
  ballon: {
    world: 'carnival', cam: { look: [0, 2, 0], w: 5.8, h: 4, pitch: 0.24 }, size: 1.15,
    build(s) {
      s.ground(-0.4, 0xd98a6a); s.disc(6, 'carpet', 0x7c5cff, 0x9b82ff, { rep: 4, h: 0.4, side: 0xffd23f }); const ba = toon(0xff3e6d, { rough: 0.12 }).clone(), b = s.add(mesh(new THREE.SphereGeometry(1, 40, 28), ba), 0, 1.4, 0), pu = s.add(grp(cyl(0.45, 0.3, toon(0x3a2f7a)), cyl(0.18, 0.9, toon(0xe8ecff, { metal: 0.5 }))), 0, 0.15, 0); pu.children[1]!.position.y = 0.4;
      const arrow = s.add(mesh(new THREE.ConeGeometry(0.3, 0.6, 4).rotateX(3.1416), toon(0xffd23f, { emissive: 0xffb000, emissiveIntensity: 0.6 }))), D = sign(s, 0, 0.55, 3.2, 0.7); let k = 0.5;
      s.every((dt, t, q) => { const w = 0.55 + q.size * 0.105; k += (w - k) * Math.min(1, dt * 9); b.visible = q.pop < 0; const n = q.size > 8 ? Math.sin(t * 30) * 0.012 * (q.size - 8) : 0; b.scale.set(k + n, k * 1.12 - n, k + n); b.position.y = 0.9 + k * 1.1; ba.color.setHSL(0.95 + Math.min(0.05, q.size * 0.004), 0.95, 0.62 - Math.min(0.12, q.size * 0.008)); arrow.position.set(q.turn ? 2.8 : -2.8, 3.4 + Math.sin(t * 5) * 0.12, 1); arrow.visible = q.pop < 0; D(q.pop < 0 ? '●'.repeat(q.n) + '○'.repeat(3 - q.n) : '', '#ffe27a'); });
      s.crowd(-5, -0.3, -4.4, 12); s.crowd(5, -0.3, -4.4, 12); flags(s, 9, -5.6, 5);
    },
  },
  stoerfunk: {
    world: 'nova', cam: { look: [0, 1.1, -0.9], w: 8, h: 8, pitch: 0.74 }, packs: ['nova'],
    ent: { note: () => { const c = toon(0xffd23f, { emissive: 0xffa000, emissiveIntensity: 0.7 }), a = mesh(new THREE.SphereGeometry(0.26, 16, 12).scale(1.2, 0.9, 1), c), b = mesh(box(0.09, 0.9, 0.09, 0.03), c, 0.25, 0.42, 0), d = mesh(box(0.4, 0.14, 0.09, 0.04), c, 0.42, 0.8, 0); return spin(grp(a, b, d), 2.4); }, rocket: (s) => marker(s, 1.5, 1.25, 0xb06bff), '*': () => spin(grp(sph(0.3, toon(0xffd23f, { emissive: 0xffa000, emissiveIntensity: 1 }))), 9) },
    build(s, st) {
      s.disc(7.6, 'metal', 0x51488f, 0x352c6e, { rep: 3, h: 1.1, side: 0xff4fa8 }); s.add(mesh(new THREE.TorusGeometry(7.6, 0.13, 8, 80).rotateX(1.57), glow(0xff4fa8), 0, 0, 0, false)); const d = s.figure('demon_blue', 3.3, 'idle'); s.add(d.root); const mast = grp(cyl(0.05, 1.3, toon(0xe8ecff, { metal: 0.6 })), sph(0.2, glow(0xff3e5a))); mast.children[1]!.position.y = 0.7; s.root.add(mast);
      const waves = [0, 1, 2, 3].map(() => { const m = s.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 10, 90).rotateX(1.57), glow(0xc77dff))); return m; }), hp = s.add(grp(new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.5), glow(0x140a30, 0.85)), new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.34).translate(2.6, 0, 0), glow(0xff3e6d)))); hp.children[1]!.position.set(-2.6, 0, 0.01);
      const have = s.colors.map(() => { const o = grp(sph(0.24, toon(0xffd23f, { emissive: 0xffa000, emissiveIntensity: 0.9 }))); s.root.add(o); return o; });
      s.every((dt, t, q) => {
        const dead = q.hp <= 0; d.root.position.x += (q.bx - d.root.position.x) * Math.min(1, dt * 10); d.root.position.z += (q.bz - d.root.position.z) * Math.min(1, dt * 10); d.root.position.y = dead ? -q.dead * 1.2 : 0.35 + Math.sin(t * 2.4) * 0.2; d.root.rotation.y = dead ? t * 16 : Math.sin(t) * 0.3; d.root.scale.setScalar(q.hurt > 0 ? 1.12 : 1);
        d.play(dead ? 'death' : q.hurt > 0 ? 'hit' : q.atk < 0.6 ? 'attack' : 'idle'); mast.position.set(d.root.position.x, d.root.position.y + 3.6, d.root.position.z); mast.visible = !dead;
        waves.forEach((m, i) => { const r = q.wave[i] as number | undefined; m.visible = r !== undefined; if (r !== undefined) { m.position.set(q.bx, 0.22, q.bz); m.scale.set(r, 14, r); } });
        hp.position.set(0, 5.7, -5.6); hp.quaternion.copy(s.camera.quaternion); hp.children[1]!.scale.x = Math.max(0.001, q.hp / HP);
        have.forEach((o, i) => { const a = s.actors[i]!; o.visible = !!q.has[i]; o.position.set(a.root.position.x, a.root.position.y + 2.25, a.root.position.z); });
      });
      s.around(['nova/meteor', 'nova/rock_largeA', 'nova/satelliteDish_large'], 22, 17, 34, -6, 0.8, 1.7, { front: -7 }); void st; for (const x of [-6.6, 6.6]) s.add(model(M + 'satelliteDish_detailed', 2.6), x, 0, -5, -x * 0.1);
    },
  },
};
export type { Stage };
void modelGeo;
