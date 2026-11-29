// Erzeugt die HUD-Symbole der Waffen: das 3D-Modell von der Seite gerendert (Lauf nach rechts). Läuft im Browser über
// scripts/weapon-icons/make.mjs; das Spiel lädt nur die fertigen Bilder (kein zweiter WebGL-Kontext auf dem Handy).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { weaponGeometry, weaponMaterial } from '../../client/src/render/weapons';

const W = 192,
  H = 96;
const cache = new Map<string, string>();
let R: THREE.WebGLRenderer | null = null;
let failed = false;
let scene: THREE.Scene;
let cam: THREE.OrthographicCamera;
let mesh: THREE.Mesh;

function setup(): boolean {
  if (R) return true;
  if (failed) return false;
  try {
    R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    R.setSize(W, H, false);
    R.setClearColor(0x000000, 0);
    R.outputColorSpace = THREE.SRGBColorSpace;
    R.toneMapping = THREE.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.15;
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(R);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 4, 1);
    scene.add(key, new THREE.HemisphereLight(0xcfe0ff, 0x30303a, 0.8));
    cam = new THREE.OrthographicCamera(-1, 1, 0.5, -0.5, 0.1, 20);
    cam.position.set(5, 0.6, 0);
    cam.lookAt(0, 0, 0);
    mesh = new THREE.Mesh(new THREE.BufferGeometry(), weaponMaterial);
    scene.add(mesh);
    return true;
  } catch {
    failed = true;
    R = null;
    return false;
  }
}

/** Bild-URL des Waffensymbols ('' wenn WebGL fehlt). */
export function weaponIcon(id: number, rarity: number): string {
  const k = `${id}:${rarity}`;
  const hit = cache.get(k);
  if (hit !== undefined) return hit;
  if (!setup() || !R) return '';
  const g = weaponGeometry(id, rarity);
  g.computeBoundingBox();
  const b = g.boundingBox!;
  const cz = (b.min.z + b.max.z) / 2,
    cy = (b.min.y + b.max.y) / 2;
  mesh.geometry = g;
  mesh.position.set(0, -cy, -cz);
  // Ausschnitt passend zur Waffe (Länge entlang z, Höhe y), 2:1
  const half = Math.max((b.max.z - b.min.z) / 2, (b.max.y - b.min.y)) * 1.08;
  cam.left = -half;
  cam.right = half;
  cam.top = half / 2;
  cam.bottom = -half / 2;
  cam.updateProjectionMatrix();
  R.render(scene, cam);
  const url = R.domElement.toDataURL('image/png');
  cache.set(k, url);
  return url;
}

import { WEAPONS } from '../../shared/src/items';
(window as unknown as { icons: Record<number, string> }).icons = Object.fromEntries(WEAPONS.map((w) => [w.id, weaponIcon(w.id, 0)]));
