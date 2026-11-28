// Waffen- und Gegenstandsmodelle (in der Hand und am Boden).
import * as THREE from 'three';
import { CONSUMABLES, GRENADE_ID, RARITY_COLORS, WEAPONS } from '../../../shared/src/items';
import { PICKAXES } from '../../../shared/src/cosmetics';
import { merge, tint } from './models';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const cache = new Map<string, THREE.BufferGeometry>();
// Abgerundete Kanten statt harter Quader; Rotation um x (Neigung), dann Verschiebung
const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: number, rx = 0): THREE.BufferGeometry => {
  const r = Math.min(w, h, d) * 0.22;
  const g = new RoundedBoxGeometry(w, h, d, 2, r);
  if (rx) g.rotateX(rx);
  return tint(g.translate(x, y, z), c);
};
const cyl = (r: number, l: number, x: number, y: number, z: number, c: number, seg = 14): THREE.BufferGeometry => tint(new THREE.CylinderGeometry(r, r, l, seg).rotateX(Math.PI / 2).translate(x, y, z), c);
const ring = (r: number, t: number, x: number, y: number, z: number, c: number): THREE.BufferGeometry => tint(new THREE.TorusGeometry(r, t, 6, 16).translate(x, y, z), c);
/** Schiene mit Rillen (Picatinny) entlang -z */
const rail = (len: number, y: number, z0: number, c: number): THREE.BufferGeometry[] => {
  const out = [box(0.03, 0.012, len, 0, y, z0 - len / 2, c)];
  for (let k = 0.02; k < len - 0.01; k += 0.03) out.push(box(0.036, 0.01, 0.012, 0, y + 0.01, z0 - k, c));
  return out;
};
/** Rotpunkt-/Zielfernrohr */
const optic = (z: number, y: number, long: boolean, c: number, lens: number): THREE.BufferGeometry[] =>
  long
    ? [cyl(0.032, 0.32, 0, y + 0.05, z, c), cyl(0.04, 0.06, 0, y + 0.05, z - 0.17, c), cyl(0.038, 0.05, 0, y + 0.05, z + 0.16, c), cyl(0.03, 0.005, 0, y + 0.05, z - 0.2, lens), box(0.02, 0.05, 0.03, 0, y + 0.01, z - 0.08, c), box(0.02, 0.05, 0.03, 0, y + 0.01, z + 0.08, c)]
    : [box(0.05, 0.05, 0.07, 0, y + 0.03, z, c), cyl(0.022, 0.004, 0, y + 0.04, z - 0.036, lens)];

/** Waffengeometrie; Lauf zeigt nach -z, Griff bei Ursprung. */
export function weaponGeometry(id: number, rarity: number): THREE.BufferGeometry {
  const key = `${id}:${rarity}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const rc = RARITY_COLORS[rarity] ?? 0xaaaaaa;
  const steel = 0x3a3f47,
    dark = 0x1c1f24,
    poly = 0x2a2d31,
    light = 0x7d8594,
    wood = 0x6a4a32,
    lens = 0x3ff2ff;
  let parts: THREE.BufferGeometry[] = [];
  const model: string = id === 100 ? 'pickaxe' : WEAPONS[id]?.model ?? (CONSUMABLES.some((c) => c.id === id) ? 'cons' : 'none');
  switch (model) {
    case 'pistol':
      parts = [
        box(0.05, 0.05, 0.24, 0, 0.09, -0.08, steel), // Schlitten
        box(0.046, 0.045, 0.2, 0, 0.045, -0.07, poly), // Rahmen
        box(0.044, 0.13, 0.065, 0, -0.03, 0.025, poly, 0.22), // Griff
        box(0.012, 0.035, 0.05, 0, 0.0, -0.035, dark), // Abzugbügel
        cyl(0.01, 0.03, 0, 0.09, -0.205, dark),
        box(0.052, 0.008, 0.12, 0, 0.118, -0.07, rc), // Akzent
        box(0.01, 0.015, 0.012, 0, 0.122, -0.18, dark),
        box(0.02, 0.015, 0.012, 0, 0.122, 0.02, dark),
      ];
      break;
    case 'smg':
      parts = [
        box(0.065, 0.085, 0.36, 0, 0.065, -0.12, steel),
        box(0.06, 0.05, 0.16, 0, 0.06, -0.34, poly),
        cyl(0.018, 0.12, 0, 0.07, -0.47, dark),
        cyl(0.026, 0.05, 0, 0.07, -0.53, dark),
        box(0.045, 0.14, 0.06, 0, -0.04, 0.0, poly, 0.25),
        box(0.04, 0.2, 0.05, 0, -0.07, -0.17, dark, -0.12), // Magazin
        box(0.05, 0.05, 0.18, 0, 0.06, 0.14, light), // Schulterstütze
        box(0.06, 0.09, 0.03, 0, 0.04, 0.24, poly),
        ...rail(0.2, 0.115, -0.04, dark),
        ...optic(-0.12, 0.12, false, dark, lens),
        box(0.07, 0.012, 0.22, 0, 0.11, -0.12, rc),
      ];
      break;
    case 'rifle':
    case 'burst':
      parts = [
        box(0.07, 0.09, 0.38, 0, 0.065, -0.1, steel), // Gehäuse
        box(0.068, 0.07, 0.3, 0, 0.065, -0.42, poly), // Handschutz
        ...[0, 1, 2, 3].map((k) => box(0.072, 0.012, 0.04, 0, 0.04, -0.32 - k * 0.06, dark)),
        cyl(0.017, 0.24, 0, 0.07, -0.66, dark),
        cyl(0.026, 0.06, 0, 0.07, -0.79, dark), // Mündungsbremse
        box(0.045, 0.15, 0.06, 0, -0.04, 0.02, poly, 0.3),
        box(0.045, 0.2, 0.08, 0, -0.07, -0.18, dark, -0.2), // gebogenes Magazin
        box(0.05, 0.06, 0.24, 0, 0.055, 0.26, model === 'burst' ? rc : poly), // Schaft
        box(0.06, 0.12, 0.035, 0, 0.03, 0.38, dark),
        box(0.012, 0.03, 0.05, 0, 0.0, -0.06, dark),
        ...rail(0.3, 0.115, 0.06, dark),
        ...optic(-0.06, 0.12, false, dark, lens),
        box(0.074, 0.012, 0.3, 0, 0.1, -0.42, rc),
      ];
      break;
    case 'shotgun':
      parts = [
        box(0.07, 0.085, 0.3, 0, 0.06, -0.06, steel),
        cyl(0.024, 0.5, 0, 0.085, -0.45, dark),
        cyl(0.022, 0.42, 0, 0.035, -0.4, steel), // Röhrenmagazin
        box(0.065, 0.05, 0.16, 0, 0.035, -0.36, wood), // Vorderschaft
        ...[0, 1, 2].map((k) => box(0.068, 0.006, 0.01, 0, 0.035, -0.31 - k * 0.04, dark)),
        box(0.045, 0.13, 0.06, 0, -0.03, 0.06, wood, 0.3),
        box(0.055, 0.09, 0.3, 0, 0.02, 0.26, wood, -0.08),
        box(0.06, 0.12, 0.03, 0, 0.0, 0.41, dark),
        box(0.074, 0.012, 0.18, 0, 0.105, -0.06, rc),
        box(0.01, 0.015, 0.012, 0, 0.11, -0.69, light),
      ];
      break;
    case 'sniper':
      parts = [
        box(0.065, 0.08, 0.42, 0, 0.06, -0.1, steel),
        cyl(0.019, 0.56, 0, 0.07, -0.58, dark),
        cyl(0.03, 0.08, 0, 0.07, -0.9, dark),
        box(0.06, 0.06, 0.34, 0, 0.045, -0.38, poly),
        box(0.045, 0.14, 0.06, 0, -0.04, 0.05, poly, 0.3),
        box(0.04, 0.1, 0.07, 0, -0.03, -0.12, dark),
        box(0.05, 0.08, 0.3, 0, 0.04, 0.28, poly),
        box(0.055, 0.04, 0.12, 0, 0.1, 0.24, poly),
        box(0.06, 0.13, 0.03, 0, 0.02, 0.43, dark),
        cyl(0.012, 0.06, 0.04, 0.09, 0.02, light), // Kammerstängel
        ...optic(-0.12, 0.13, true, dark, lens),
        box(0.068, 0.012, 0.3, 0, 0.078, -0.38, rc),
        // Zweibein (eingeklappt)
        cyl(0.008, 0.24, 0.02, 0.0, -0.5, dark, 6),
        cyl(0.008, 0.24, -0.02, 0.0, -0.5, dark, 6),
      ];
      break;
    case 'launcher':
      parts = [
        cyl(0.075, 0.95, 0, 0.11, -0.2, 0x3a4a3a, 18),
        ring(0.078, 0.012, 0, 0.11, -0.67, rc),
        cyl(0.088, 0.1, 0, 0.11, -0.7, 0x2a3a2a, 18),
        cyl(0.085, 0.08, 0, 0.11, 0.27, 0x2a3a2a, 18),
        ring(0.076, 0.01, 0, 0.11, 0.0, dark),
        box(0.045, 0.14, 0.06, 0, -0.03, -0.02, poly, 0.25),
        box(0.045, 0.12, 0.05, 0, -0.03, -0.3, poly),
        box(0.04, 0.07, 0.16, -0.09, 0.19, -0.2, dark),
        cyl(0.02, 0.02, -0.09, 0.19, -0.29, lens),
      ];
      break;
    case 'grenade':
      parts = [
        tint(new THREE.SphereGeometry(0.07, 16, 12).scale(1, 1.15, 1).translate(0, 0.02, 0), 0x3a4a3a),
        ...[0, 1, 2].map((k) => tint(new THREE.TorusGeometry(0.071, 0.006, 4, 16).rotateX(Math.PI / 2).translate(0, -0.02 + k * 0.035, 0), 0x2a3a2a)),
        cyl(0.025, 0.04, 0, 0.11, 0, steel),
        box(0.025, 0.08, 0.02, 0.03, 0.08, 0, steel),
        tint(new THREE.TorusGeometry(0.022, 0.005, 6, 12).translate(-0.035, 0.12, 0), 0xcccccc),
        box(0.03, 0.01, 0.03, 0, 0.135, 0, rc),
      ];
      break;
    case 'pickaxe': {
      const pc = PICKAXES[rarity]?.color ?? 0xa8b3bf;
      parts = [
        tint(new THREE.CylinderGeometry(0.022, 0.028, 0.78, 10).translate(0, 0.2, 0), wood),
        tint(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10).translate(0, -0.1, 0), dark), // Griffband
        box(0.06, 0.1, 0.14, 0, 0.56, -0.02, steel),
        tint(new THREE.ConeGeometry(0.035, 0.36, 8).rotateX(-Math.PI / 2).translate(0, 0.56, -0.26), pc),
        tint(new THREE.ConeGeometry(0.03, 0.26, 8).rotateX(Math.PI / 2).translate(0, 0.56, 0.2), pc),
      ];
      break;
    }
    case 'cons': {
      const c = CONSUMABLES.find((x) => x.id === id)!;
      if (c.id === 20) parts = [tint(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 10).translate(0, 0.05, 0), 0xf2e6d8), tint(new THREE.TorusGeometry(0.06, 0.012, 4, 10).rotateX(Math.PI / 2).translate(0, 0.08, 0), 0xff6b6b)];
      else if (c.id === 21) parts = [box(0.24, 0.16, 0.12, 0, 0.08, 0, 0xf2f2f2), box(0.04, 0.12, 0.13, 0, 0.08, 0, 0xff4a4a), box(0.12, 0.04, 0.13, 0, 0.08, 0, 0xff4a4a)];
      else if (c.id === 22) parts = [tint(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 8).translate(0, 0.07, 0), 0x3f8cff), tint(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 6).translate(0, 0.155, 0), 0xffffff)];
      else if (c.id === 23) parts = [tint(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 10).translate(0, 0.11, 0), 0x3f8cff), tint(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 6).translate(0, 0.245, 0), 0xffffff)];
      else parts = [tint(new THREE.SphereGeometry(0.08, 8, 6).translate(0, 0.08, 0), 0xb64bff), tint(new THREE.CylinderGeometry(0.02, 0.03, 0.06, 6).translate(0, 0.17, 0), 0xffd23f)];
      break;
    }
    default:
      parts = [box(0.1, 0.1, 0.1, 0, 0, 0, 0xffffff)];
  }
  const g = merge(parts);
  cache.set(key, g);
  return g;
}

export const weaponMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.38, envMapIntensity: 1.2 });

/** Länge bis zur Mündung (für Mündungsfeuer) */
export function muzzleOffset(id: number): number {
  const m = WEAPONS[id]?.model;
  switch (m) {
    case 'pistol':
      return 0.22;
    case 'smg':
      return 0.5;
    case 'rifle':
    case 'burst':
      return 0.8;
    case 'shotgun':
      return 0.78;
    case 'sniper':
      return 1.1;
    case 'launcher':
      return 0.75;
    default:
      return 0.3;
  }
}

export const isGrenade = (id: number): boolean => id === GRENADE_ID;
