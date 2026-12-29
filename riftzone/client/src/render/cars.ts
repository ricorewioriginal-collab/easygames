// Echte Automodelle (assets/cars/*.glb, „Generic passenger car pack“ von Comrade1280, CC BY 4.0 – siehe THIRD_PARTY.md).
// Geparkte Autos: je Variante ein Netz mit Materialgruppen (für InstancedMesh). Rift-Buggy: Gruppe mit drehbaren Rädern.
import * as THREE from 'three';
import { shrinkTextures } from './texbudget';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { NatureModel } from './nature';

/** Varianten der geparkten Autos (Bauteil-Art car0…car3) */
export const PARKED = ['sedan', 'hatchback', 'suv', 'pickup'];
const BUGGY = 'offroad';

/** Modelle zeigen nach +z, das Spiel erwartet die Front bei −z */
const TURN = new THREE.Matrix4().makeRotationY(Math.PI);

function bake(g: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  const n = g.getAttribute('position').count;
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]] as const) {
    const a = g.getAttribute(name) as THREE.BufferAttribute | undefined;
    const arr = new Float32Array(n * size);
    if (a) for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) arr[i * size + k] = a.getComponent(i, k);
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  if (g.index) out.setIndex(Array.from(g.index.array as ArrayLike<number>));
  out.applyMatrix4(m);
  if (!g.getAttribute('normal')) out.computeVertexNormals();
  return out;
}

const matCache = new Map<THREE.Material, THREE.Material>();
function carMat(src: THREE.Material): THREE.Material {
  let m = matCache.get(src);
  if (m) return m;
  const s = src as THREE.MeshStandardMaterial;
  m = s.clone();
  const c = m as THREE.MeshStandardMaterial;
  c.vertexColors = false;
  if (/body/i.test(s.name)) {
    // Lack: glänzend, leicht metallisch
    c.roughness = 0.35;
    c.metalness = 0.35;
    c.envMapIntensity = 1.2;
  } else if (/glass/i.test(s.name)) {
    c.roughness = 0.05;
    c.metalness = 0.6;
    c.opacity = 0.75;
    c.depthWrite = false;
  } else if (/optic/i.test(s.name)) {
    c.emissive = new THREE.Color(0x111111);
  }
  matCache.set(src, m);
  return m;
}

let scenes: Promise<Record<string, THREE.Group>> | null = null;
function loadAll(): Promise<Record<string, THREE.Group>> {
  if (scenes) return scenes;
  const loader = new GLTFLoader();
  scenes = Promise.all(
    [...PARKED, BUGGY].map(
      (n) =>
        new Promise<[string, THREE.Group]>((res, rej) =>
          loader.load(`assets/cars/${n}.glb`, (g) => void shrinkTextures(g.scene).then((s) => res([n, s])), undefined, rej),
        ),
    ),
  ).then((list) => {
    const out: Record<string, THREE.Group> = {};
    for (const [n, s] of list) {
      s.updateMatrixWorld(true);
      out[n] = s;
    }
    return out;
  });
  return scenes;
}

/** Geparkte Autos: car0…car3 → Netz mit Materialgruppen, Fuß bei y = 0, Länge 4,4 m entlang z. */
export function loadParkedCars(): Promise<Record<string, NatureModel>> {
  return loadAll().then((all) => {
    const out: Record<string, NatureModel> = {};
    PARKED.forEach((name, idx) => {
      const root = all[name];
      if (!root) return;
      const geos: THREE.BufferGeometry[] = [];
      const mats: THREE.Material[] = [];
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        geos.push(bake(mesh.geometry, new THREE.Matrix4().multiplyMatrices(TURN, mesh.matrixWorld)));
        mats.push(carMat(mesh.material as THREE.Material));
      });
      const geo = mergeGeometries(geos, true);
      if (!geo) return;
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      const s = 4.4 / Math.max(0.1, bb.max.z - bb.min.z);
      geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
      geo.scale(s, s, s);
      geo.computeBoundingSphere();
      out[`car${idx}`] = { geo, mats };
    });
    return out;
  });
}

let buggyTpl: THREE.Group | null = null;

/** Lädt den Buggy vor (danach liefert buggyModel() echte Modelle). */
export function preloadBuggy(): Promise<void> {
  return loadAll().then((all) => {
    const root = all[BUGGY];
    if (!root) return;
    const g = new THREE.Group();
    const scale = new THREE.Matrix4().makeScale(1.12, 1.12, 1.12);
    const toLocal = new THREE.Matrix4().multiplyMatrices(scale, TURN);
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const wheel = /wheel/i.test(mesh.name) || /wheel/i.test(mesh.parent?.name ?? '');
      const world = new THREE.Matrix4().multiplyMatrices(toLocal, mesh.matrixWorld);
      if (wheel) {
        // Rad um die eigene Mitte drehbar: Position heraus, Rest ins Netz
        const pos = new THREE.Vector3().setFromMatrixPosition(world);
        world.setPosition(0, 0, 0);
        const m = new THREE.Mesh(bake(mesh.geometry, world), carMat(mesh.material as THREE.Material));
        m.position.copy(pos);
        m.name = 'wheel';
        m.castShadow = true;
        g.add(m);
      } else {
        const m = new THREE.Mesh(bake(mesh.geometry, world), carMat(mesh.material as THREE.Material));
        m.castShadow = true;
        g.add(m);
      }
    });
    buggyTpl = g;
  });
}

/** Kopie des echten Buggys oder null, solange er nicht geladen ist. */
export function buggyModel(): THREE.Group | null {
  return buggyTpl ? buggyTpl.clone() : null;
}
