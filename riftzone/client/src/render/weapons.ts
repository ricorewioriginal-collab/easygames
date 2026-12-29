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
  const model: string = id === 100 ? 'pickaxe' : WEAPONS[id]?.model ?? (CONSUMABLES.some((c) => c.id === id) ? 'cons' : id >= 25 && id <= 28 ? 'gadget' : 'none');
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
    case 'dmr':
      // Präzisionskarabiner: freischwebender Handschutz mit Schlitzen, langes Zielfernrohr, gerades Magazin, verstellbarer Schaft
      parts = [
        box(0.068, 0.085, 0.34, 0, 0.065, -0.06, steel), // Gehäuse oben
        box(0.064, 0.06, 0.26, 0, 0.02, -0.04, poly), // Gehäuse unten
        box(0.072, 0.074, 0.42, 0, 0.068, -0.44, poly), // Handschutz
        ...[0, 1, 2, 3, 4].map((k) => box(0.074, 0.02, 0.045, 0, 0.068, -0.3 - k * 0.07, dark)), // M-LOK-Schlitze
        ...[0, 1, 2].map((k) => box(0.03, 0.006, 0.04, 0, 0.03, -0.32 - k * 0.09, dark)),
        cyl(0.016, 0.34, 0, 0.07, -0.8, dark),
        cyl(0.024, 0.09, 0, 0.07, -0.99, dark), // Mündungsbremse
        ...[0, 1].map((k) => box(0.05, 0.01, 0.016, 0, 0.07, -0.965 - k * 0.03, steel)),
        box(0.045, 0.15, 0.06, 0, -0.04, 0.03, poly, 0.3), // Griff
        box(0.042, 0.17, 0.075, 0, -0.06, -0.15, dark, -0.05), // gerades Magazin
        box(0.046, 0.02, 0.08, 0, -0.145, -0.155, steel),
        box(0.012, 0.03, 0.05, 0, -0.005, -0.04, dark),
        cyl(0.018, 0.16, 0, 0.065, 0.18, dark), // Pufferrohr
        box(0.05, 0.07, 0.2, 0, 0.05, 0.3, poly), // Schaft
        box(0.04, 0.035, 0.14, 0, 0.1, 0.27, rc), // Wangenauflage
        box(0.06, 0.13, 0.03, 0, 0.03, 0.41, dark),
        ...rail(0.36, 0.11, 0.1, dark),
        ...optic(-0.06, 0.12, true, dark, lens),
        cyl(0.014, 0.03, 0.04, 0.17, -0.06, steel), // Höhenturm
        tint(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 10).translate(0, 0.21, -0.06), steel),
        box(0.074, 0.012, 0.24, 0, 0.107, -0.46, rc),
        cyl(0.007, 0.2, 0.02, 0.01, -0.52, dark, 6), // Zweibein
        cyl(0.007, 0.2, -0.02, 0.01, -0.52, dark, 6),
      ];
      break;
    case 'double': {
      // Doppelflinte: zwei Läufe nebeneinander, Kipplauf-Gelenk, Holzschaft mit Pistolengriff
      parts = [
        cyl(0.021, 0.62, 0.022, 0.08, -0.43, dark, 16),
        cyl(0.021, 0.62, -0.022, 0.08, -0.43, dark, 16),
        box(0.012, 0.012, 0.6, 0, 0.104, -0.43, steel), // Laufschiene
        box(0.036, 0.008, 0.58, 0, 0.056, -0.42, steel),
        cyl(0.024, 0.03, 0.022, 0.08, -0.74, steel, 16), // Mündungsringe
        cyl(0.024, 0.03, -0.022, 0.08, -0.74, steel, 16),
        box(0.07, 0.09, 0.16, 0, 0.055, -0.04, steel), // Basküle
        tint(new THREE.CylinderGeometry(0.014, 0.014, 0.076, 10).rotateZ(Math.PI / 2).translate(0, 0.03, -0.12), light), // Gelenkbolzen
        box(0.072, 0.012, 0.1, 0, 0.1, -0.04, rc), // Gravurband
        box(0.074, 0.03, 0.06, 0, 0.055, -0.03, rc),
        box(0.06, 0.055, 0.24, 0, 0.035, -0.28, wood), // Vorderschaft
        ...[0, 1, 2, 3].map((k) => box(0.062, 0.004, 0.012, 0, 0.012, -0.2 - k * 0.04, dark)),
        box(0.018, 0.03, 0.016, 0, 0.11, 0.03, dark), // Öffnungshebel
        box(0.012, 0.04, 0.012, 0.008, -0.005, -0.03, light), // zwei Abzüge
        box(0.012, 0.04, 0.012, -0.008, -0.005, -0.005, light),
        tint(new THREE.TorusGeometry(0.035, 0.006, 6, 14, Math.PI).rotateY(Math.PI / 2).rotateX(Math.PI).translate(0, 0.0, -0.02), dark),
        box(0.045, 0.12, 0.06, 0, -0.03, 0.08, wood, 0.35),
        box(0.052, 0.085, 0.3, 0, 0.02, 0.26, wood, -0.1),
        box(0.056, 0.115, 0.03, 0, -0.005, 0.41, dark),
        box(0.012, 0.012, 0.012, 0, 0.118, -0.72, light), // Korn
      ];
      break;
    }
    case 'gl': {
      // Trommel-Granatwerfer: sechs Kammern, kurzer weiter Lauf, Klappschaft, Leitervisier
      const drum: THREE.BufferGeometry[] = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        drum.push(cyl(0.022, 0.2, Math.cos(a) * 0.062, 0.03 + Math.sin(a) * 0.062, -0.17, dark, 10));
      }
      parts = [
        cyl(0.098, 0.2, 0, 0.03, -0.17, 0x3a4a3a, 24), // Trommel
        ...[0, 1, 2, 3, 4, 5].map((k) => box(0.012, 0.012, 0.2, Math.cos((k + 0.5) * (Math.PI / 3)) * 0.098, 0.03 + Math.sin((k + 0.5) * (Math.PI / 3)) * 0.098, -0.17, dark)),
        ...drum,
        cyl(0.04, 0.05, 0, 0.03, -0.17, steel, 14),
        cyl(0.05, 0.36, 0, 0.1, -0.45, dark, 18), // Lauf
        cyl(0.056, 0.04, 0, 0.1, -0.64, steel, 18),
        ring(0.052, 0.008, 0, 0.1, -0.5, rc),
        box(0.07, 0.04, 0.5, 0, 0.17, -0.25, steel), // Oberrahmen
        box(0.05, 0.04, 0.12, 0, 0.12, -0.03, steel),
        box(0.05, 0.03, 0.2, 0, -0.07, -0.17, steel), // Unterrahmen
        box(0.045, 0.14, 0.06, 0, -0.06, 0.04, poly, 0.25), // Griff
        box(0.045, 0.13, 0.05, 0, -0.08, -0.42, poly), // Vordergriff
        box(0.012, 0.03, 0.05, 0, -0.02, -0.03, dark),
        ...rail(0.3, 0.195, -0.08, dark),
        box(0.04, 0.07, 0.012, 0, 0.23, -0.34, dark), // Leitervisier
        box(0.03, 0.01, 0.014, 0, 0.255, -0.34, rc),
        box(0.03, 0.03, 0.26, 0, 0.11, 0.18, dark), // Klappschaft
        box(0.03, 0.03, 0.26, 0, -0.01, 0.17, dark, 0.15),
        box(0.05, 0.15, 0.03, 0, 0.04, 0.31, poly),
      ];
      break;
    }
    case 'minigun': {
      // Rotations-MG: sechs Läufe im Kranz, Klemmringe, Motorgehäuse, Tragegriff, Munitionskasten mit Zuführung
      const barrels: THREE.BufferGeometry[] = [];
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        barrels.push(cyl(0.013, 0.62, Math.cos(a) * 0.04, 0.06 + Math.sin(a) * 0.04, -0.5, dark, 10));
      }
      parts = [
        ...barrels,
        cyl(0.015, 0.64, 0, 0.06, -0.5, steel, 8), // Achse
        ...[-0.3, -0.58, -0.8].map((z) => cyl(0.06, 0.03, 0, 0.06, z, steel, 18)), // Klemmringe
        ring(0.058, 0.007, 0, 0.06, -0.81, rc),
        cyl(0.075, 0.2, 0, 0.06, -0.12, poly, 20), // Rotor
        box(0.14, 0.15, 0.26, 0, 0.05, 0.08, steel), // Motorgehäuse
        ...[0, 1, 2, 3].map((k) => box(0.145, 0.012, 0.02, 0, 0.07, 0.0 + k * 0.045, dark)), // Kühlrippen
        box(0.146, 0.02, 0.2, 0, 0.13, 0.08, rc),
        box(0.03, 0.03, 0.22, 0, 0.21, -0.06, dark), // Tragegriff
        box(0.03, 0.09, 0.03, 0, 0.16, 0.04, dark),
        box(0.03, 0.09, 0.03, 0, 0.16, -0.16, dark),
        box(0.045, 0.14, 0.06, 0, -0.06, 0.16, poly, 0.25), // Griff hinten
        box(0.012, 0.03, 0.05, 0, -0.02, 0.11, dark),
        box(0.12, 0.16, 0.18, -0.13, -0.06, 0.06, 0x3a4a3a), // Munitionskasten
        box(0.124, 0.02, 0.184, -0.13, 0.03, 0.06, dark),
        ...[0, 1, 2, 3].map((k) => box(0.04, 0.03, 0.05, -0.1 + k * 0.025, 0.04 + k * 0.012, -0.04 - k * 0.02, light, 0.3)), // Gurtzuführung
      ];
      break;
    }
    case 'crossbow': {
      // Armbrust: gebogene Wurfarme, Sehne, Schiene mit eingelegtem Bolzen, Steigbügel, Zielfernrohr
      // Stab zwischen zwei Punkten in der x/z-Ebene (Höhe y)
      const seg = (x0: number, z0: number, x1: number, z1: number, y: number, r: number, c: number): THREE.BufferGeometry => {
        const dx = x1 - x0,
          dz = z1 - z0;
        return tint(new THREE.CylinderGeometry(r, r, Math.hypot(dx, dz), 8).rotateX(Math.PI / 2).rotateY(Math.atan2(dx, dz)).translate((x0 + x1) / 2, y, (z0 + z1) / 2), c);
      };
      const limb = (sd: number): THREE.BufferGeometry[] => [
        seg(sd * 0.03, -0.62, sd * 0.13, -0.61, 0.07, 0.018, poly),
        seg(sd * 0.13, -0.61, sd * 0.23, -0.575, 0.07, 0.015, poly),
        seg(sd * 0.23, -0.575, sd * 0.3, -0.52, 0.07, 0.012, poly),
      ];
      const str = (sd: number): THREE.BufferGeometry => seg(sd * 0.3, -0.52, 0, -0.08, 0.075, 0.003, 0xe8e0cc);
      parts = [
        ...limb(1),
        ...limb(-1),
        cyl(0.02, 0.03, 0.3, 0.07, -0.52, dark), // Rollen an den Spitzen
        cyl(0.02, 0.03, -0.3, 0.07, -0.52, dark),
        str(1),
        str(-1),
        box(0.07, 0.06, 0.16, 0, 0.07, -0.6, steel), // Wurfarmhalterung
        box(0.05, 0.04, 0.64, 0, 0.05, -0.3, poly), // Schiene
        box(0.02, 0.008, 0.6, 0, 0.073, -0.3, dark),
        cyl(0.006, 0.5, 0, 0.085, -0.34, 0x4a3a2a, 6), // Bolzen
        tint(new THREE.ConeGeometry(0.012, 0.05, 6).rotateX(-Math.PI / 2).translate(0, 0.085, -0.62), light),
        ...[0, 1, 2].map((k) => box(0.002, 0.018, 0.04, 0, 0.085, -0.1 - (k - 1) * 0.004, rc)), // Befiederung
        tint(new THREE.TorusGeometry(0.06, 0.008, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, 0.02, -0.69), dark), // Steigbügel
        box(0.06, 0.07, 0.14, 0, 0.06, -0.02, steel), // Abzugsgehäuse
        box(0.045, 0.14, 0.06, 0, -0.04, 0.04, wood, 0.3),
        box(0.012, 0.03, 0.05, 0, 0.0, -0.02, dark),
        box(0.05, 0.08, 0.28, 0, 0.04, 0.24, wood),
        box(0.056, 0.12, 0.03, 0, 0.02, 0.39, dark),
        box(0.052, 0.012, 0.2, 0, 0.088, 0.22, rc),
        ...optic(-0.12, 0.12, true, dark, lens),
      ];
      break;
    }
    case 'mpistol':
      // Maschinenpistole: Pistolenrahmen mit Verlängerungsmagazin, Kompensator, Rotpunkt, Klappbügel
      parts = [
        box(0.052, 0.05, 0.26, 0, 0.09, -0.09, steel),
        ...[0, 1, 2, 3].map((k) => box(0.054, 0.03, 0.008, 0, 0.09, 0.0 - k * 0.016, dark)), // Griffrillen am Schlitten
        box(0.048, 0.045, 0.22, 0, 0.045, -0.08, poly),
        box(0.06, 0.055, 0.07, 0, 0.09, -0.25, dark), // Kompensator
        box(0.062, 0.012, 0.03, 0, 0.112, -0.25, steel),
        box(0.046, 0.13, 0.065, 0, -0.03, 0.025, poly, 0.22),
        box(0.04, 0.12, 0.05, 0, -0.14, 0.04, dark, 0.22), // Verlängerungsmagazin
        box(0.044, 0.016, 0.055, 0, -0.205, 0.055, rc, 0.22),
        box(0.012, 0.035, 0.05, 0, 0.0, -0.035, dark),
        box(0.03, 0.06, 0.03, 0, -0.01, -0.15, poly), // kleiner Vordergriff
        box(0.05, 0.045, 0.06, 0, 0.14, -0.08, dark), // Rotpunkt
        cyl(0.018, 0.004, 0, 0.145, -0.112, lens),
        box(0.012, 0.012, 0.16, 0.018, 0.04, 0.12, steel), // Klappbügel
        box(0.012, 0.012, 0.16, -0.018, 0.04, 0.12, steel),
        box(0.05, 0.07, 0.012, 0, 0.02, 0.2, dark),
        box(0.054, 0.008, 0.12, 0, 0.118, -0.03, rc),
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
    case 'gadget':
      if (id === 28) parts = [box(0.22, 0.17, 0.11, 0, 0.09, 0, 0xffb02e), box(0.04, 0.11, 0.12, 0, 0.09, 0, 0xffffff), box(0.11, 0.04, 0.12, 0, 0.09, 0, 0xffffff), box(0.1, 0.03, 0.03, 0, 0.19, 0, steel)];
      else if (id === 27) parts = [tint(new THREE.CylinderGeometry(0.035, 0.085, 0.2, 14).translate(0, 0.1, 0), 0x3a1d6a), tint(new THREE.TorusGeometry(0.055, 0.012, 6, 18).translate(0, 0.09, 0.045), 0x3ff2ff), tint(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 10).translate(0, 0.225, 0), 0xcfd8e6)];
      else parts = [tint(new THREE.SphereGeometry(0.085, 16, 12).translate(0, 0.08, 0), id === 25 ? 0x2fbfff : 0x8d97a6), tint(new THREE.TorusGeometry(0.086, 0.012, 6, 20).rotateX(Math.PI / 2).translate(0, 0.08, 0), id === 25 ? 0xdff6ff : 0x4a5260), cyl(0.026, 0.05, 0, 0.175, 0, steel), box(0.025, 0.08, 0.02, 0.035, 0.14, 0, steel)];
      break;
    default:
      parts = [box(0.1, 0.1, 0.1, 0, 0, 0, 0xffffff)];
  }
  const g = merge(parts);
  if (model === 'minigun') g.translate(0, 0.06, -0.16); // hinterer Griff in die Hand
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
    case 'dmr':
      return 1.03;
    case 'double':
      return 0.76;
    case 'gl':
      return 0.66;
    case 'minigun':
      return 0.98;
    case 'crossbow':
      return 0.64;
    case 'mpistol':
      return 0.29;
    default:
      return 0.3;
  }
}

export const isHipWeapon = (id: number): boolean => WEAPONS[id]?.model === 'minigun';
export const isGrenade = (id: number): boolean => id === GRENADE_ID;
