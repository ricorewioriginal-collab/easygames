// Echte, animierte Menschen für die Rifter: Quaternius „Universal Base Characters“ + „Universal Animation Library“ (CC0),
// gemeinsamer Baukasten ../figuren/figuren.js (Kleidung, Haut, Frisur, Hüte per Shader/Zusatzteile).
// Waffenhaltung, Zielen und Bauen entstehen zur Laufzeit über Zwei-Knochen-IK an den Armen.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import '../../../../figuren/figuren.js';
import { BACKS, HATS, OUTFITS, SKINS } from '../../../shared/src/cosmetics';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Cosmetics } from '../../../shared/src/types';

export interface Fig {
  root: THREE.Group;
  scene: THREE.Object3D;
  bones: Record<string, THREE.Bone>;
  height: number;
  curName?: string;
  play(name: string, o?: { fade?: number; speed?: number; once?: boolean; restart?: boolean }): void;
  speed(s: number): void;
  update(dt: number): void;
  reach(w: number): void;
  dispose(): void;
}
interface Kit {
  make(look: Record<string, unknown>): Promise<Fig>;
  load(): Promise<unknown>;
}
declare global {
  interface Window {
    EasyFiguren?: { create(o: Record<string, unknown>): Kit };
  }
}

let kit: Kit | null = null;
let ready: Promise<boolean> | null = null;
/** true, sobald Körper und Bewegungen geladen sind (false bei Fehler → Ersatzfigur) */
export let humansReady = false;
export let humansFailed = false;

/** Lädt die Figuren einmal (im Hintergrund beim Start aufrufen). */
export function preloadHumans(): Promise<boolean> {
  if (ready) return ready;
  ready = (async () => {
    try {
      const F = window.EasyFiguren;
      if (!F) throw new Error('figuren.js fehlt');
      kit = F.create({ THREE, GLTFLoader, base: 'assets/figuren/', srgb: true });
      await kit.load();
      humansReady = true;
      return true;
    } catch (e) {
      console.warn('Figuren nicht geladen, nutze Ersatzfiguren', e);
      humansFailed = true;
      return false;
    }
  })();
  return ready;
}

const hex = (c: number): string => '#' + c.toString(16).padStart(6, '0');
const FEMALE = new Set([1, 4, 6, 8, 11]);
const HAIR_M = ['short', 'buzz', 'fringe', 'spiky', 'short', 'curly'];
const HAIR_W = ['pony', 'bob', 'bun', 'long', 'pony', 'bob'];
const HAIR_C = [0x2a1a12, 0x3a2a1a, 0x6a4a2a, 0x1a1210, 0xc8a060, 0x8a3a1a];
const HAT_TYPE: Record<number, string> = { 1: 'beanie', 2: 'band', 3: 'cap', 4: 'helmet', 5: 'crown', 6: 'beanie', 7: 'helmet' };

/** Kosmetik → Steckbrief für figuren.js */
export function lookOf(cos: Cosmetics): Record<string, unknown> {
  const o = OUTFITS[cos.outfit] ?? OUTFITS[0]!;
  const [c1, , , pants, shoes] = o.colors;
  const w = FEMALE.has(o.id);
  const k = (o.id * 7 + cos.skin * 3) % 6;
  const hat = cos.hat > 0 ? { type: HAT_TYPE[cos.hat] ?? 'beanie', color: hex(HATS[cos.hat]?.color ?? 0x333333) } : undefined;
  return {
    body: w ? 'w' : 'm',
    skin: hex(SKINS[cos.skin] ?? SKINS[2]!),
    top: hex(c1),
    topStyle: o.rarity >= 2 || o.id % 3 === 0 ? 'long' : 'tee',
    bottom: hex(pants),
    bottomStyle: 'pants',
    shoes: hex(shoes),
    socks: false,
    hair: { style: (w ? HAIR_W : HAIR_M)[k], color: hex(HAIR_C[k]!) },
    beard: !w && o.id % 4 === 2 ? hex(HAIR_C[k]!) : undefined,
    hat,
  };
}

export function makeHuman(cos: Cosmetics): Promise<Fig> | null {
  if (!kit || !humansReady) return null;
  return kit.make(lookOf(cos));
}

// ------------------------------------------------------------------ Knochen-Helfer (Weltraum)
const _a = new THREE.Vector3(),
  _b = new THREE.Vector3(),
  _q = new THREE.Quaternion(),
  _q2 = new THREE.Quaternion(),
  _q3 = new THREE.Quaternion();

/** Knochen so drehen, dass er (zum Kind hin) in Weltrichtung dir zeigt; w = Anteil */
export function aimBone(bone: THREE.Object3D, child: THREE.Object3D, dir: THREE.Vector3, w = 1): void {
  if (w <= 0 || !bone.parent) return;
  bone.getWorldPosition(_a);
  child.getWorldPosition(_b);
  _b.sub(_a);
  if (_b.lengthSq() < 1e-8) return;
  _b.normalize();
  _q.setFromUnitVectors(_b, _a.copy(dir).normalize());
  bone.getWorldQuaternion(_q2);
  _q3.copy(_q).multiply(_q2);
  _q2.slerp(_q3, w);
  bone.parent.getWorldQuaternion(_q);
  bone.quaternion.copy(_q.invert()).multiply(_q2);
  bone.updateMatrixWorld(true);
}

/** Knochen um eine Weltachse drehen */
export function rotateBoneWorld(bone: THREE.Object3D, axis: THREE.Vector3, angle: number): void {
  if (!bone.parent || Math.abs(angle) < 1e-5) return;
  bone.parent.getWorldQuaternion(_q2);
  _q.setFromAxisAngle(axis, angle);
  // lokal = inv(P) * R * P * lokal
  _q3.copy(_q2).invert().multiply(_q).multiply(_q2);
  bone.quaternion.premultiply(_q3);
  bone.updateMatrixWorld(true);
}

const _s = new THREE.Vector3(),
  _e = new THREE.Vector3(),
  _w = new THREE.Vector3(),
  _n = new THREE.Vector3(),
  _p = new THREE.Vector3(),
  _el = new THREE.Vector3(),
  _d = new THREE.Vector3();

/** Zwei-Knochen-IK: Hand an target, Ellbogen Richtung pole */
export function twoBoneIK(upper: THREE.Object3D, lower: THREE.Object3D, hand: THREE.Object3D, target: THREE.Vector3, pole: THREE.Vector3, w = 1): void {
  if (w <= 0) return;
  upper.getWorldPosition(_s);
  lower.getWorldPosition(_e);
  hand.getWorldPosition(_w);
  const a = _e.distanceTo(_s),
    b = _w.distanceTo(_e);
  _n.copy(target).sub(_s);
  const d = Math.min(Math.max(_n.length(), Math.abs(a - b) + 1e-3), a + b - 1e-3);
  _n.normalize();
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _p.copy(pole).addScaledVector(_n, -pole.dot(_n));
  if (_p.lengthSq() < 1e-6) _p.set(0, -1, 0);
  _p.normalize();
  _el.copy(_s).addScaledVector(_n, a * cosA).addScaledVector(_p, a * sinA);
  aimBone(upper, lower, _d.copy(_el).sub(_s), w);
  upper.updateMatrixWorld(true);
  lower.getWorldPosition(_e);
  aimBone(lower, hand, _d.copy(target).sub(_e), w);
}

// ------------------------------------------------------------------ Ausrüstung (Weste, Gürtel, Rucksack, Handschuhe)
const gearMats = new Map<string, THREE.MeshStandardMaterial>();
function gearMat(color: number, emissive = false, rough = 0.78, metal = 0): THREE.MeshStandardMaterial {
  const k = `${color}:${emissive}:${rough}:${metal}`;
  let m = gearMats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: emissive ? color : 0x000000, emissiveIntensity: emissive ? 1.6 : 0 });
    gearMats.set(k, m);
  }
  return m;
}
const gearGeo = new Map<string, THREE.BufferGeometry>();
function rbox(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const k = [w, h, d, r].map((v) => v.toFixed(3)).join(',');
  let g = gearGeo.get(k);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, 3, r);
    gearGeo.set(k, g);
  }
  return g;
}

/** Ausrüstung in der Ruhepose bauen und an die Knochen hängen (Figur blickt nach +z). Nur direkt nach dem Laden aufrufen. */
export function addGear(f: Fig, cos: Cosmetics): void {
  const B = f.bones;
  const spine = B.spine_03,
    pelvis = B.pelvis,
    neck = B.neck_01;
  if (!spine || !pelvis || !neck || !B.upperarm_l || !B.upperarm_r) return;
  f.root.updateMatrixWorld(true);
  const P = (b: THREE.Object3D): THREE.Vector3 => b.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(f.root.matrixWorld).invert());
  const o = OUTFITS[cos.outfit] ?? OUTFITS[0]!;
  const [, c2, acc] = o.colors;
  const sh = P(B.upperarm_l).distanceTo(P(B.upperarm_r));
  const nk = P(neck),
    pv = P(pelvis),
    ch = P(spine);
  const w = o.id === 1 || o.id === 4 || o.id === 6 || o.id === 8 || o.id === 11 ? 0.9 : 1;
  const parts: { mesh: THREE.Mesh; bone: THREE.Object3D }[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, bone: THREE.Object3D, rx = 0): void => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.rotation.x = rx;
    mesh.castShadow = true;
    parts.push({ mesh, bone });
  };
  // Weste: Rumpf von der Brust bis knapp über die Hüfte, mit Taschen und Leuchtstreifen
  const vh = (nk.y - pv.y) * 0.62;
  const vy = pv.y + (nk.y - pv.y) * 0.52;
  const vd = 0.25 * w;
  add(rbox(sh * 0.66 * w, vh, vd, 0.05), gearMat(c2, false, 0.85), 0, vy, ch.z + 0.005, spine);
  for (const sx of [-1, 0, 1]) add(rbox(0.075, 0.09, 0.04, 0.012), gearMat(c2, false, 0.9), sx * 0.085, vy - vh * 0.22, ch.z + vd / 2 + 0.012, spine);
  add(rbox(sh * 0.62 * w, 0.018, 0.012, 0.004), gearMat(acc, true), 0, vy + vh * 0.12, ch.z + vd / 2 + 0.004, spine);
  // Schultergurte
  for (const sx of [-1, 1]) add(rbox(0.06, 0.03, vd + 0.02, 0.01), gearMat(c2, false, 0.85), sx * sh * 0.22, vy + vh / 2 - 0.005, ch.z, spine);
  // Gürtel mit Schnalle
  add(rbox(sh * 0.62 * w, 0.06, 0.24 * w, 0.025), gearMat(0x23262c, false, 0.6), 0, pv.y + 0.03, pv.z, pelvis);
  add(rbox(0.06, 0.045, 0.02, 0.008), gearMat(0xb8bec8, false, 0.3, 0.8), 0, pv.y + 0.03, pv.z + 0.12 * w + 0.008, pelvis);
  add(rbox(0.07, 0.09, 0.05, 0.015), gearMat(c2, false, 0.85), sh * 0.27 * w, pv.y - 0.03, pv.z + 0.02, pelvis);
  // Rucksack / Rückenteil
  if (cos.back > 0) {
    const bc = BACKS[cos.back]?.color ?? 0x8a5a33;
    const glow = cos.back === 2 || cos.back === 3 || cos.back === 5;
    add(rbox(0.3, 0.36, 0.15, 0.05), gearMat(cos.back === 2 ? c2 : bc, false, 0.8), 0, vy + 0.02, ch.z - vd / 2 - 0.07, spine);
    add(rbox(0.26, 0.025, 0.012, 0.005), gearMat(glow ? bc : acc, true), 0, vy + 0.08, ch.z - vd / 2 - 0.15, spine);
  }
  // Handschuhe
  for (const side of ['l', 'r']) {
    const h = B['hand_' + side];
    if (!h) continue;
    const hp = P(h);
    add(rbox(0.075, 0.1, 0.11, 0.03), gearMat(0x1f2228, false, 0.7), hp.x + (side === 'l' ? 0.03 : -0.03), hp.y - 0.0, hp.z, h);
  }
  // in Ruhepose gebaut → an den Knochen hängen, Lage bleibt erhalten
  const inv = new THREE.Matrix4();
  for (const { mesh, bone } of parts) {
    mesh.updateMatrix();
    mesh.matrix.premultiply(f.root.matrixWorld);
    inv.copy(bone.matrixWorld).invert();
    mesh.matrix.premultiply(inv);
    mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
    bone.add(mesh);
  }
}
