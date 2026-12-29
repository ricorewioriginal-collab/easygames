// Echte Bäume, Büsche, Felsen und Kakteen (assets/nature.glb, aus Poly-Haven-Scans aufbereitet, siehe THIRD_PARTY.md).
// Je Art ein Netz mit Materialgruppen (Stamm/Rinde + Astkarten), passend zu den Maßen der bisherigen Modelle.
import * as THREE from 'three';
import { shrinkTextures } from './texbudget';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { leafMaterial } from './surfaces';
import { stylizedTrees } from './stylized';

export interface NatureModel {
  geo: THREE.BufferGeometry;
  mats: THREE.Material[];
}

/** Bauteil-Art → Modell im Paket; fit: 'tree' = Höhe 10 m, Fuß bei 0 · 'box' = in die Maße des alten Modells einpassen */
export const NATURE_MAP: Record<string, [string, 'tree' | 'box']> = {
  tree0: ['laub1', 'tree'],
  tree1: ['tanne1', 'tree'],
  tree2: ['laub3', 'tree'],
  tree3: ['tanne2', 'tree'],
  tree4: ['palme1', 'tree'],
  rock: ['fels1', 'box'],
  bush: ['busch1', 'box'],
  cactus: ['kaktus1', 'box'],
};

function toFloat(g: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  const copy = (name: string, size: number): void => {
    const a = g.getAttribute(name) as THREE.BufferAttribute | undefined;
    const arr = new Float32Array(g.getAttribute('position').count * size);
    if (a) for (let i = 0; i < a.count; i++) for (let k = 0; k < size; k++) arr[i * size + k] = a.getComponent(i, k);
    else if (name === 'normal') for (let i = 0; i < arr.length; i += 3) arr[i + 1] = 1;
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  };
  copy('position', 3);
  copy('normal', 3);
  copy('uv', 2);
  if (g.index) out.setIndex(Array.from(g.index.array as ArrayLike<number>));
  out.applyMatrix4(m);
  return out;
}

let pack: Promise<Record<string, NatureModel>> | null = null;

/** Lädt und bereitet alle Arten auf; oldGeos = bisherige Netze (für die Einpassung). */
export function loadNature(oldGeos: Record<string, THREE.BufferGeometry>): Promise<Record<string, NatureModel>> {
  if (pack) return pack;
  pack = new Promise<THREE.Group>((res, rej) => new GLTFLoader().load('assets/nature.glb', (g) => res(shrinkTextures(g.scene)), undefined, rej)).then((scene) => {
    scene.updateMatrixWorld(true);
    const byName = new Map<string, THREE.Object3D>();
    for (const c of scene.children) byName.set(c.name.replace(/^p_/, ''), c);
    const out: Record<string, NatureModel> = {};
    const matCache = new Map<THREE.Material, THREE.Material>();
    for (const [cat, [name, fit]] of Object.entries(NATURE_MAP)) {
      const c = byName.get(name);
      if (!c) continue;
      const inv = new THREE.Matrix4().copy(c.matrixWorld).invert();
      const geos: THREE.BufferGeometry[] = [];
      const mats: THREE.Material[] = [];
      let trunkBox: THREE.Box3 | null = null;
      c.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const src = mesh.material as THREE.MeshStandardMaterial;
        const local = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
        const g = toFloat(mesh.geometry, local);
        const leaf = src.alphaTest > 0;
        let m = matCache.get(src);
        if (!m) {
          m = leaf ? leafMaterial(src) : src.clone();
          (m as THREE.MeshStandardMaterial).vertexColors = false;
          matCache.set(src, m);
        }
        if (!leaf) {
          g.computeBoundingBox();
          trunkBox = trunkBox ? trunkBox.union(g.boundingBox!) : g.boundingBox!.clone();
        }
        geos.push(g);
        mats.push(m);
      });
      if (!geos.length) continue;
      const geo = mergeGeometries(geos, true);
      if (!geo) continue;
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      if (fit === 'tree') {
        const tb = (trunkBox as THREE.Box3 | null) ?? bb;
        const cx = (tb.min.x + tb.max.x) / 2,
          cz = (tb.min.z + tb.max.z) / 2;
        const s = 10 / Math.max(0.1, bb.max.y - bb.min.y);
        geo.translate(-cx, -bb.min.y, -cz);
        geo.scale(s, s, s);
        geo.translate(0, -0.25, 0);
      } else {
        const old = oldGeos[cat];
        if (old) {
          old.computeBoundingBox();
          const ob = old.boundingBox!;
          const os = ob.getSize(new THREE.Vector3()),
            ns = bb.getSize(new THREE.Vector3());
          const oc = ob.getCenter(new THREE.Vector3()),
            nc = bb.getCenter(new THREE.Vector3());
          geo.translate(-nc.x, -bb.min.y, -nc.z);
          geo.scale(os.x / Math.max(0.01, ns.x), os.y / Math.max(0.01, ns.y), os.z / Math.max(0.01, ns.z));
          geo.translate(oc.x, ob.min.y - os.y * 0.04, oc.z);
        }
      }
      geo.computeBoundingSphere();
      out[cat] = { geo, mats };
    }
    // Laubbäume und Tannen im stilisierten Look (Palme, Felsen, Büsche bleiben echte Modelle)
    Object.assign(out, stylizedTrees());
    return out;
  });
  return pack;
}
