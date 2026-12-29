// Sichtbare Kosmetik: Kopfteile, Rückenteile und Gleiter – jedes Teil mit eigener Form.
// Kopf und Rücken blicken nach +z (wie die Figuren), Ursprung am Kopf- bzw. Brustknochen.
import * as THREE from 'three';
import { BACKS, GLIDERS, HATS } from '../../../shared/src/cosmetics';

const mats = new Map<string, THREE.MeshStandardMaterial>();
const M = (color: number, glow = 0, metal = 0, rough = 0.65): THREE.MeshStandardMaterial => {
  const k = `${color}:${glow}:${metal}:${rough}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: glow ? color : 0, emissiveIntensity: glow, side: THREE.DoubleSide });
    mats.set(k, m);
  }
  return m;
};
const geos = new Map<string, THREE.BufferGeometry>();
const G = (k: string, f: () => THREE.BufferGeometry): THREE.BufferGeometry => {
  let g = geos.get(k);
  if (!g) geos.set(k, (g = f()));
  return g;
};
const ball = G('ball', () => new THREE.SphereGeometry(1, 20, 14));
const dome = G('dome', () => new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2));
const box = G('box', () => new THREE.BoxGeometry(1, 1, 1));
const rod = G('rod', () => new THREE.CylinderGeometry(1, 1, 1, 12));
const gem = G('gem', () => new THREE.OctahedronGeometry(1));

type V3 = readonly [number, number, number];
const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, p: V3, s: V3, r: V3 = [0, 0, 0]): THREE.Mesh => {
  const x = new THREE.Mesh(geo, m);
  x.position.set(...p);
  x.scale.set(...s);
  x.rotation.set(...r);
  g.add(x);
  return x;
};

/** Kopfteil; top = Scheitelhöhe über dem Kopfknochen, fit = Weite (Helme und Mützen brauchen mehr) */
export function hatModel(id: number, top: number, fit = 1): THREE.Group | null {
  const c = HATS[id]?.color;
  if (!id || c === undefined) return null;
  const g = new THREE.Group();
  const outer = new THREE.Group();
  outer.add(g);
  const y = 0;
  g.position.y = top - 0.12;
  g.scale.setScalar(fit);
  if (id === 1) {
    // Strickmütze mit Bommel
    add(g, dome, M(c, 0, 0, 0.95), [0, y, 0.005], [0.128, 0.155, 0.142]);
    add(g, G('torB', () => new THREE.TorusGeometry(0.128, 0.026, 10, 28)), M(0xfff1e0, 0, 0, 0.95), [0, y + 0.012, 0.005], [1, 1.1, 1], [Math.PI / 2, 0, 0]);
    add(g, ball, M(0xfff1e0, 0, 0, 1), [0, y + 0.175, 0], [0.045, 0.045, 0.045]);
  } else if (id === 2) {
    // Kopfhörer mit leuchtenden Muscheln
    add(g, G('arc', () => new THREE.TorusGeometry(0.135, 0.014, 8, 26, Math.PI)), M(0x20242e, 0, 0.4, 0.4), [0, y + 0.015, 0], [1, 1.02, 1.6]);
    for (const s of [-1, 1]) {
      add(g, rod, M(0x20242e, 0, 0.2, 0.5), [s * 0.137, y - 0.01, 0.005], [0.05, 0.034, 0.05], [0, 0, Math.PI / 2]);
      add(g, rod, M(c, 1.4), [s * 0.157, y - 0.01, 0.005], [0.034, 0.01, 0.034], [0, 0, Math.PI / 2]);
    }
  } else if (id === 3) {
    // Schirmkappe
    add(g, dome, M(c), [0, y, 0], [0.126, 0.13, 0.142]);
    add(g, rod, M(0x23262f), [0, y + 0.004, 0.13], [0.092, 0.012, 0.1], [0.12, 0, 0]);
    add(g, box, M(0x23262f), [0, y + 0.055, 0.128], [0.07, 0.045, 0.012], [-0.35, 0, 0]);
  } else if (id === 4) {
    // Pilotenhelm mit Brille
    add(g, dome, M(0x7a4a2c, 0, 0, 0.7), [0, y - 0.01, 0], [0.133, 0.142, 0.148]);
    for (const s of [-1, 1]) {
      add(g, box, M(0x7a4a2c, 0, 0, 0.7), [s * 0.122, y - 0.06, 0], [0.024, 0.12, 0.09]);
      add(g, rod, M(c, 0, 0.8, 0.25), [s * 0.05, y + 0.055, 0.132], [0.042, 0.03, 0.042], [Math.PI / 2 - 0.4, 0, 0]);
      add(g, rod, M(0x7fe4ff, 0.5, 0.2, 0.1), [s * 0.05, y + 0.062, 0.146], [0.033, 0.012, 0.033], [Math.PI / 2 - 0.4, 0, 0]);
    }
  } else if (id === 5) {
    // Kristallkrone: schwebt über dem Kopf, passt dadurch auf jede Figur
    const gold = M(0xffc83d, 0.35, 0.85, 0.25);
    const h = 0.17;
    g.scale.setScalar(1.05);
    add(g, G('ring', () => new THREE.CylinderGeometry(0.12, 0.112, 0.045, 28, 1, true)), gold, [0, h, 0], [1, 1, 1]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      add(g, G('spike', () => new THREE.ConeGeometry(0.036, 0.085, 4)), gold, [Math.sin(a) * 0.116, h + 0.06, Math.cos(a) * 0.116], [1, 1, 0.4], [0, a, 0]);
      add(g, gem, M(c, 1.6), [Math.sin(a) * 0.118, h + 0.115, Math.cos(a) * 0.118], [0.017, 0.024, 0.017]);
    }
  } else if (id === 6) {
    // Antennenhaube
    add(g, dome, M(0x23303a, 0, 0.3, 0.4), [0, y, 0], [0.128, 0.13, 0.142]);
    add(g, G('torB', () => new THREE.TorusGeometry(0.128, 0.026, 10, 28)), M(c, 1.1), [0, y + 0.01, 0], [1, 1.1, 0.5], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) {
      add(g, rod, M(0xc3ccd8, 0, 0.8, 0.3), [s * 0.075, y + 0.19, 0], [0.006, 0.15, 0.006], [0, 0, -s * 0.35]);
      add(g, ball, M(c, 1.8), [s * 0.102, y + 0.265, 0], [0.022, 0.022, 0.022]);
    }
  } else if (id === 7) {
    // Visierhelm
    add(g, ball, M(0x1d1f2b, 0, 0.5, 0.35), [0, y - 0.02, 0], [0.15, 0.165, 0.162]);
    add(g, G('vis', () => new THREE.SphereGeometry(1, 24, 10, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.36, Math.PI * 0.2)), M(c, 1.3, 0.2, 0.2), [0, y - 0.02, 0.004], [0.156, 0.168, 0.168]);
    add(g, box, M(c, 1.1), [0, y + 0.13, -0.02], [0.014, 0.05, 0.16], [0.1, 0, 0]);
  }
  return outer;
}

/** Rückenteil; Ursprung zwischen den Schulterblättern, −z zeigt nach hinten */
export function backModel(id: number): THREE.Group | null {
  const c = BACKS[id]?.color;
  if (!id || c === undefined) return null;
  const g = new THREE.Group();
  if (id === 1) {
    add(g, G('pack', () => new THREE.CapsuleGeometry(0.15, 0.16, 6, 16)), M(c, 0, 0, 0.9), [0, -0.02, -0.09], [1, 1, 0.62]);
    add(g, box, M(0x6b4322, 0, 0, 0.9), [0, -0.09, -0.19], [0.18, 0.13, 0.05]);
    add(g, rod, M(0x4f8a3c, 0, 0, 0.95), [0, 0.2, -0.1], [0.055, 0.36, 0.055], [0, 0, Math.PI / 2]);
    for (const s of [-1, 1]) add(g, box, M(0xd9a86c), [s * 0.08, 0.02, -0.188], [0.022, 0.3, 0.012]);
  } else if (id === 2) {
    add(g, box, M(0x2a3344, 0, 0.5, 0.4), [0, 0, -0.04], [0.26, 0.34, 0.06]);
    for (const s of [-1, 1]) {
      add(g, rod, M(c, 1.5), [s * 0.075, 0, -0.12], [0.05, 0.26, 0.05]);
      for (const y of [-0.15, 0.15]) add(g, rod, M(0xc3ccd8, 0, 0.8, 0.3), [s * 0.075, y, -0.12], [0.062, 0.05, 0.062]);
    }
  } else if (id === 3) {
    add(g, gem, M(c, 1.4), [0, 0.02, -0.08], [0.07, 0.11, 0.06]);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const a = 0.95 - i * 0.42;
        const l = 0.5 - i * 0.07;
        add(g, gem, M(i % 2 ? 0x7a5cff : c, 0.9), [s * (0.08 + Math.cos(a) * l * 0.55), Math.sin(a) * l * 0.55 + 0.02, -0.12 - i * 0.012], [0.045, l * 0.52, 0.014], [0, 0, -s * (Math.PI / 2 - a)]);
      }
  } else if (id === 4) {
    add(g, box, M(0x3b4252, 0, 0.3, 0.5), [0, -0.03, -0.09], [0.27, 0.32, 0.13]);
    add(g, box, M(c), [0, 0.07, -0.158], [0.2, 0.07, 0.012]);
    for (let i = 0; i < 3; i++) add(g, rod, M(i ? 0x3ff2ff : 0x6dff9c, 1.4), [-0.07 + i * 0.07, -0.08, -0.158], [0.016, 0.012, 0.016], [Math.PI / 2, 0, 0]);
    add(g, rod, M(0xc3ccd8, 0, 0.8, 0.3), [0.1, 0.38, -0.1], [0.007, 0.55, 0.007]);
    add(g, ball, M(c, 1.8), [0.1, 0.66, -0.1], [0.022, 0.022, 0.022]);
    add(g, G('dish', () => new THREE.SphereGeometry(0.09, 18, 8, 0, Math.PI * 2, 0, 1.1)), M(0xf2f2f2), [-0.08, 0.25, -0.1], [1, 1, 1], [-2.2, 0, 0.3]);
  } else if (id === 5) {
    add(g, G('quiv', () => new THREE.CylinderGeometry(0.075, 0.055, 0.42, 14)), M(0x5a3a22, 0, 0, 0.85), [0, 0, -0.1], [1, 1, 1], [0, 0, 0.45]);
    add(g, G('qr', () => new THREE.TorusGeometry(0.076, 0.012, 8, 20)), M(c, 0.4, 0.8, 0.3), [-0.088, 0.183, -0.1], [1, 1, 1], [Math.PI / 2, 0.45, 0]);
    [[-0.13, 0.31, 0.05], [-0.09, 0.35, 0], [-0.17, 0.27, -0.02]].forEach((p, i) => add(g, gem, M(i === 1 ? 0x3ff2ff : c, 1.3), [p[0]!, p[1]!, -0.1 + p[2]! * 0.6], [0.028, 0.11, 0.028], [0, 0, 0.45]));
  }
  return g;
}

/** Gleiter über den Händen (Spannweite rund 4 m) */
export function gliderModel(id: number): THREE.Group {
  const c = GLIDERS[id]?.color ?? 0x3f8cff;
  const g = new THREE.Group();
  const lines = (pts: readonly (readonly [number, number, number])[]): void => {
    for (const p of pts) {
      const hx = Math.sign(p[0]) * 0.3;
      const a = new THREE.Vector3(hx, 1.95, 0),
        b = new THREE.Vector3(...p);
      const m = add(g, rod, M(0x2a2c3c), [0, 0, 0], [0.011, a.distanceTo(b), 0.011]);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    }
  };
  // gewölbte Fläche aus Punkten: f(u −1…1, v 0…1) → Lage
  const sheet = (key: string, f: (u: number, v: number) => [number, number, number], color: (u: number, v: number) => number, nu = 28, nv = 8, glow = 0.12): void => {
    const geo = G(key, () => {
      const q = new THREE.PlaneGeometry(2, 1, nu, nv).toNonIndexed();
      const p = q.getAttribute('position') as THREE.BufferAttribute;
      const col = new Float32Array(p.count * 3),
        k = new THREE.Color();
      for (let i = 0; i < p.count; i += 3) {
        let mu = 0,
          mv = 0;
        for (let j = 0; j < 3; j++) (mu += p.getX(i + j) / 3), (mv += (p.getY(i + j) + 0.5) / 3);
        k.setHex(color(mu, mv));
        for (let j = 0; j < 3; j++) {
          p.setXYZ(i + j, ...f(p.getX(i + j), p.getY(i + j) + 0.5));
          col.set([k.r, k.g, k.b], (i + j) * 3);
        }
      }
      q.setAttribute('color', new THREE.BufferAttribute(col, 3));
      q.computeVertexNormals();
      return q;
    });
    const mk = `sheet${glow}`;
    let m = mats.get(mk);
    if (!m) mats.set(mk, (m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, emissive: 0xffffff, emissiveIntensity: glow * 0.35 })));
    g.add(new THREE.Mesh(geo, m));
  };
  const W = 0xf6f3ff;
  if (id === 0) {
    // Gleitschirm mit Streifen
    sheet('gl0', (u, v) => [Math.sin(u * 1.05) * 2.1, 2.35 + Math.cos(u * 1.05) * 0.85, (v - 0.5) * (1.5 - u * u * 0.5)], (u) => (Math.floor((u + 1) * 5) % 2 ? c : W));
    lines([[-1.8, 2.72, 0.4], [1.8, 2.72, 0.4], [-0.9, 3.1, -0.4], [0.9, 3.1, -0.4]]);
  } else if (id === 1) {
    // Sonnensegel: Strahlenkranz als Kuppel
    sheet('gl1', (u, v) => {
      const a = u * Math.PI,
        r = 0.1 + v * (1.75 + 0.22 * Math.cos(a * 12));
      return [Math.sin(a) * r, 3.75 - r * r * 0.32, Math.cos(a) * r];
    }, (u, v) => (v < 0.3 ? 0xffe27a : Math.floor((u + 1) * 12) % 2 ? c : 0xff7a2e), 48, 7);
    lines([[-1.4, 3, 0.5], [1.4, 3, 0.5], [-1.4, 3, -0.5], [1.4, 3, -0.5]]);
  } else if (id === 2) {
    // Nachtfalter: vier Flügel
    for (const s of [-1, 1]) {
      sheet(`gl2${s}`, (u, v) => {
        const t = (u + 1) / 2;
        return [s * (0.12 + t * 2.1), 2.75 + Math.sin(t * 2.4) * 0.35, 0.3 - v * (0.4 + Math.sin(t * Math.PI * 0.9) * 1.1) + t * 0.5];
      }, (u, v) => (v > 0.82 || u > 0.8 ? 0x1d1235 : Math.hypot(u - 0.25, (v - 0.5) * 1.6) < 0.26 ? 0xffd23f : c));
      sheet(`gl2b${s}`, (u, v) => {
        const t = (u + 1) / 2;
        return [s * (0.1 + t * 1.25), 2.65 + Math.sin(t * 2) * 0.15, 0.35 + v * (0.3 + Math.sin(t * Math.PI) * 0.95)];
      }, (u, v) => (v > 0.8 ? 0x1d1235 : Math.hypot(u, (v - 0.5) * 1.8) < 0.3 ? 0x3ff2ff : 0x9a6bff));
    }
    add(g, ball, M(0x1d1235), [0, 2.72, 0.2], [0.13, 0.12, 0.62]);
    lines([[-0.9, 2.85, 0], [0.9, 2.85, 0]]);
  } else if (id === 3) {
    // Korallenschirm: tiefe Halbkugel mit Zacken
    sheet('gl3', (u, v) => {
      const a = u * Math.PI,
        th = v * 1.35;
      return [Math.sin(a) * Math.sin(th) * 1.5, 2.35 + Math.cos(th) * 1.25 + (v > 0.95 ? Math.cos(a * 10) * 0.09 : 0), Math.cos(a) * Math.sin(th) * 1.5];
    }, (u, v) => (v > 0.75 ? W : Math.floor((u + 1) * 5) % 2 ? c : 0xffa08a), 40, 9);
    lines([[-1.4, 2.6, 0.3], [1.4, 2.6, 0.3], [-1, 2.6, -1], [1, 2.6, -1], [-1, 2.6, 1], [1, 2.6, 1]]);
  } else if (id === 4) {
    // Polarlicht: leuchtendes Wellenband
    sheet('gl4', (u, v) => [u * 2.35, 2.75 + Math.sin(u * 6) * 0.22 + (1 - u * u) * 0.35, (v - 0.5) * 1.2 + Math.cos(u * 5) * 0.2], (_u, v) => (v < 0.34 ? 0x3ff2ff : v < 0.67 ? c : 0xb64bff), 40, 6, 1.6);
    add(g, rod, M(0x20242e, 0, 0.5, 0.4), [0, 2.55, 0], [0.03, 2.6, 0.03], [0, 0, Math.PI / 2]);
    lines([[-1.2, 2.55, 0], [1.2, 2.55, 0]]);
  } else {
    // Riftschwinge: Kristallfedern
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const a = 0.12 + i * 0.13;
        const l = 2.2 - i * 0.22;
        add(g, gem, M(i % 2 ? 0x8a3cff : c, 0.8), [s * (0.25 + Math.cos(a) * l * 0.5), 2.65 + Math.sin(a) * l * 0.35, i * 0.24 - 0.35], [l * 0.5, 0.025, 0.16], [0, s * (0.08 + i * 0.09), s * a * 0.7]);
      }
    add(g, gem, M(0x3ff2ff, 1.8), [0, 2.65, 0], [0.16, 0.2, 0.34]);
    lines([[-0.8, 2.75, 0], [0.8, 2.75, 0]]);
  }
  return g;
}
