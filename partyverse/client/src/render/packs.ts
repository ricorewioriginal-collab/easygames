import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneRig } from 'three/examples/jsm/utils/SkeletonUtils.js';

/** Lädt die gebackenen Modellpakete (.pvm, siehe tools/partyverse/assets.py) und die animierten Figuren. */
export type PackId = 'common' | 'wurzelwild' | 'funkinsel' | 'prismara' | 'nova' | 'paradox' | 'carnival' | 'mini';
interface Model { geo: THREE.BufferGeometry; min: THREE.Vector3; max: THREE.Vector3 }
const packs = new Map<PackId, Promise<Map<string, Model>>>();
const ready = new Map<PackId, Map<string, Model>>();
const url = (p: string): string => new URL(p, document.baseURI).href;
const LIN = new Uint16Array(256).map((_, i) => { const c = i / 255; return Math.round((c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * 65535); });

/** Ein Material für alle Paketmodelle: Farbe je Ecke, Alpha = Metall */
export const packMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
packMat.userData.shared = true;
packMat.onBeforeCompile = (s) => {
  s.fragmentShader = s.fragmentShader
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vColor.a * 0.75;')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness - vColor.a * 0.3;');
};

function parse(buf: ArrayBuffer): Map<string, Model> {
  const n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Record<string, number[]>;
  const out = new Map<string, Model>();
  for (const [k, h] of Object.entries(head)) {
    const [off, nv, ni, big, x0, y0, z0, x1, y1, z1] = h as [number, number, number, number, number, number, number, number, number, number];
    let o = off + 4 + n;
    const q = new Uint16Array(buf, o, nv * 3);
    const pos = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) {
      pos[i * 3] = x0 + (q[i * 3]! / 65535) * (x1 - x0);
      pos[i * 3 + 1] = y0 + (q[i * 3 + 1]! / 65535) * (y1 - y0);
      pos[i * 3 + 2] = z0 + (q[i * 3 + 2]! / 65535) * (z1 - z0);
    }
    o += Math.ceil((nv * 6) / 4) * 4;
    const nor = new Int8Array(buf, o, nv * 4);
    o += nv * 4;
    const c8 = new Uint8Array(buf, o, nv * 4), col = new Uint16Array(nv * 4);
    for (let i = 0; i < nv * 4; i++) col[i] = i % 4 === 3 ? c8[i]! * 65535 : LIN[c8[i]!]!;
    o += nv * 4;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const nb = new THREE.InterleavedBuffer(nor, 4);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true));
    g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
    g.setIndex(new THREE.BufferAttribute(big ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni), 1));
    g.userData.shared = true;
    g.computeBoundingSphere();
    out.set(k, { geo: g, min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
  }
  return out;
}
export function loadPack(id: PackId): Promise<void> {
  let p = packs.get(id);
  if (!p) {
    p = fetch(url(`packs/${id}.pvm`)).then((r) => { if (!r.ok) throw new Error('Modelle fehlen: ' + id); return r.arrayBuffer(); }).then((b) => { const m = parse(b); ready.set(id, m); return m; });
    p.catch(() => packs.delete(id));
    packs.set(id, p);
  }
  return p.then(() => undefined);
}
function find(name: string): Model {
  const [a, b] = name.split('/') as [PackId, string];
  const m = ready.get(a)?.get(b);
  if (!m) throw new Error('Modell fehlt: ' + name);
  return m;
}
export const hasModel = (name: string): boolean => { const [a, b] = name.split('/') as [PackId, string]; return !!ready.get(a)?.has(b); };
export const modelGeo = (name: string): THREE.BufferGeometry => find(name).geo;
export const modelSize = (name: string): THREE.Vector3 => { const m = find(name); return m.max.clone().sub(m.min); };
/** Einzelnes Modell, unten auf y = 0; size = gewünschte Höhe */
export function model(name: string, height?: number): THREE.Mesh {
  const m = find(name);
  const mesh = new THREE.Mesh(m.geo, packMat);
  mesh.castShadow = mesh.receiveShadow = true;
  if (height) mesh.scale.setScalar(height / (m.max.y - m.min.y));
  return mesh;
}
/** Sammelt gleiche Modelle zu wenigen Zeichenaufrufen */
export class Batch {
  private m = new Map<string, THREE.Matrix4[]>();
  private o = new THREE.Object3D();
  put(name: string, x: number, y: number, z: number, ry = 0, s = 1, sy = s): this {
    this.o.position.set(x, y, z);
    this.o.rotation.set(0, ry, 0);
    this.o.scale.set(s, sy, s);
    this.o.updateMatrix();
    const l = this.m.get(name) ?? [];
    l.push(this.o.matrix.clone());
    this.m.set(name, l);
    return this;
  }
  build(parent: THREE.Object3D, shadow = true): void {
    for (const [k, l] of this.m) {
      const im = new THREE.InstancedMesh(modelGeo(k), packMat, l.length);
      l.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = shadow;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      parent.add(im);
    }
    this.m.clear();
  }
}

// ── animierte Figuren (Graf Störfunk, Flacker, Begleiter …) ──
export type FigureId = 'bee' | 'blob_yeti' | 'dragon_whelp' | 'mushroom_king' | 'robot_large' | 'demon_blue' | 'ghost' | 'crab' | 'slime_pink' | 'frog' | 'alien_big' | 'yeti';
interface Src { scene: THREE.Object3D; clips: THREE.AnimationClip[] }
const figs = new Map<FigureId, Promise<Src>>();
const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loadFig = (id: FigureId): Promise<Src> => {
  let p = figs.get(id);
  if (!p) {
    p = gl.loadAsync(url(`figuren/${id}.glb`)).then((g) => {
      const box = new THREE.Box3().setFromObject(g.scene), s = box.getSize(new THREE.Vector3());
      const root = new THREE.Group(), k = 1 / (s.y || 1);
      g.scene.scale.multiplyScalar(k);
      g.scene.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
      root.add(g.scene);
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.frustumCulled = false;
        m.geometry.userData.shared = true;
        for (const x of Array.isArray(m.material) ? m.material : [m.material]) { x.userData.shared = true; (x as THREE.MeshStandardMaterial).roughness = 0.55; (x as THREE.MeshStandardMaterial).metalness = 0; }
      });
      return { scene: root, clips: g.animations };
    });
    p.catch(() => figs.delete(id));
    figs.set(id, p);
  }
  return p;
};
export class Figure {
  readonly root = new THREE.Group();
  private mix: THREE.AnimationMixer | null = null;
  private clips: THREE.AnimationClip[] = [];
  private cur: THREE.AnimationAction | null = null;
  private want = '';
  constructor(readonly id: FigureId, height: number, anim = 'idle') {
    this.want = anim;
    void loadFig(id).then((s) => {
      const o = cloneRig(s.scene);
      o.scale.multiplyScalar(height);
      this.root.add(o);
      this.mix = new THREE.AnimationMixer(o);
      this.clips = s.clips;
      this.play(this.want);
    }).catch(() => undefined);
  }
  /** Sucht den Clip nach Namensteil (Idle, Walk, Jump, Attack …) */
  play(name: string, once = false): void {
    this.want = name;
    if (!this.mix) return;
    const f = (n: string): THREE.AnimationClip | undefined => this.clips.find((c) => c.name.toLowerCase().includes(n));
    const c = f(name) ?? f('flying') ?? f('idle') ?? this.clips[0];
    if (!c) return;
    const a = this.mix.clipAction(c);
    if (a === this.cur && !once) return;
    a.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity).fadeIn(0.15).play();
    a.clampWhenFinished = once;
    this.cur?.fadeOut(0.15);
    this.cur = a;
  }
  update(dt: number): void {
    this.mix?.update(dt);
  }
}
