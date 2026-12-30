// Prozedurale Modelle der Stadt. Jedes Gebäude wird zu EINER Geometrie mit Farbe, Oberfläche und Nachtlicht
// verschmolzen → wenige Zeichenaufrufe, keine fremden Modelldateien, ein gemeinsames Material.
import * as THREE from 'three';
import type { BuildingDef, ModelSpec } from '../core/types';
import { Parts, shade } from './parts';

export { Parts } from './parts';

function lot(p: Parts, w: number, d: number, kind: 'lawn' | 'stone' = 'stone', color?: string): void {
  p.s(kind).bev(w - 0.05, 0.05, d - 0.05, color ?? (kind === 'lawn' ? '#7fb552' : '#cbc3b4'), 0, 0, 0, 0, 0.05).s(null);
}
function tree(p: Parts, x: number, z: number, s = 1, color = '#4f9a3a', d = 1): void {
  p.s('wood').cyl(0.025 * s, 0.04 * s, 0.3 * s, '#6d4c41', x, 0.04, z, 6);
  p.s('leaf').blob(0.2 * s, color, x, 0.42 * s, z, 0.2, d).blob(0.14 * s, shade(color, 1.12), x + 0.09 * s, 0.55 * s, z + 0.05 * s, 0.2, d).s(null);
}
function bush(p: Parts, x: number, z: number, r = 0.1, color = '#4f9a3a', flower?: string): void {
  p.s('leaf').blob(r, color, x, r * 0.7 + 0.04, z, 0.2, 1);
  if (flower) for (let i = 0; i < 4; i++) p.s('plain').ell(0.022, 0.022, 0.022, flower, x + Math.cos(i * 1.7) * r * 0.75, r * 1.15 + 0.04, z + Math.sin(i * 1.7) * r * 0.75, 6);
  p.s(null);
}
function door(p: Parts, x: number, y: number, z: number, color: string, w = 0.16, h = 0.28): void {
  p.s('plain').box(w + 0.05, h + 0.03, 0.03, '#fbfaf6', x, y, z);
  p.s('wood').box(w, h, 0.045, color, x, y, z);
  p.glow = 0.7;
  p.s('glass').box(w * 0.5, h * 0.24, 0.052, '#4a6d88', x, y + h * 0.66, z);
  p.glow = 1;
  p.s('plain').ell(0.02, 0.028, 0.02, '#ffe2a0', x + w * 0.85, y + h * 0.9, z + 0.03, 6);
  p.glow = 0;
  p.s('metal').ell(0.011, 0.011, 0.011, '#d8b65a', x + w * 0.34, y + h * 0.45, z + 0.028, 5);
  p.s('stone').box(w + 0.12, 0.035, 0.1, '#c2b9a8', x, y - 0.035, z + 0.05).s(null);
}
function chimney(p: Parts, x: number, y: number, z: number): void {
  p.s('brick').box(0.11, 0.3, 0.11, '#a8543f', x, y, z).s('stone').box(0.14, 0.03, 0.14, '#d5cdbd', x, y + 0.3, z).s('plain').cyl(0.03, 0.035, 0.06, '#8c4a38', x, y + 0.33, z, 6).s(null);
}
/** Dachaufbauten für Flachdächer: Attika, Lüfter, Antenne. */
function flatTop(p: Parts, w: number, d: number, y: number, color: string, extra = true): number {
  p.s('roof').box(w, 0.04, d, color, 0, y, 0);
  for (const k of [-1, 1]) p.s('plaster').box(w + 0.04, 0.09, 0.04, shade(color, 1.25), 0, y, (k * d) / 2).box(0.04, 0.09, d + 0.04, shade(color, 1.25), (k * w) / 2, y, 0);
  if (extra) {
    p.s('metal').bev(w * 0.24, 0.12, d * 0.2, '#b9c2c9', w * 0.16, y + 0.04, -d * 0.18).cyl(0.045, 0.045, 0.1, '#98a3ab', -w * 0.22, y + 0.04, -d * 0.2, 10);
    p.s('plaster').bev(w * 0.22, 0.2, d * 0.22, shade(color, 1.15), -w * 0.18, y + 0.04, d * 0.14).s(null);
  }
  return y + 0.24;
}
function roof(p: Parts, m: ModelSpec, w: number, d: number, y: number, x = 0, z = 0): number {
  const rc = m.roofColor ?? '#9c3d2c';
  const t = Math.min(w, d);
  switch (m.roof) {
    case 'gable':
      p.gable(w + 0.16, d + 0.18, t * 0.48, rc, x, y - 0.02, z, 0, m.color);
      return y + t * 0.48;
    case 'hip':
      p.hip(w + 0.18, d + 0.18, t * 0.42, rc, x, y, z);
      return y + t * 0.42;
    case 'dome':
      p.s('stone').bev(w + 0.08, 0.07, d + 0.08, shade(rc, 1.35), x, y, z);
      p.s('plaster').cyl(t * 0.3, t * 0.32, 0.16, shade(rc, 1.6), x, y + 0.07, z, 20);
      for (let i = 0; i < 8; i++) p.win(x + Math.sin((i / 8) * 6.283) * t * 0.31, y + 0.1, z + Math.cos((i / 8) * 6.283) * t * 0.31, 0, 0.05, 0.08, { lit: 0.9 });
      p.s('metal').dome(t * 0.3, rc, x, y + 0.23, z).cyl(0.03, 0.045, 0.12, '#e2c36b', x, y + 0.22 + t * 0.3, z, 8).ell(0.03, 0.03, 0.03, '#ffd76a', x, y + 0.36 + t * 0.3, z, 8).s(null);
      return y + 0.3 + t * 0.3;
    case 'shed':
      p.s('roof').add(new THREE.BoxGeometry(w + 0.16, 0.06, d + 0.26), rc, x, y + 0.13, z, 0, 0.18).s('plaster').box(w, 0.2, 0.04, m.color ?? '#fff', x, y, z - d / 2 + 0.03).s(null);
      return y + 0.28;
    case 'flat':
      return flatTop(p, w, d, y, rc);
    default:
      return y;
  }
}

function house(p: Parts, m: ModelSpec, W: number, D: number): void {
  const v = m.variant ?? 0;
  const wall = m.color ?? '#eee', rc = m.roofColor ?? '#9c3d2c';
  lot(p, W, D, 'lawn');
  const floors = m.floors ?? 1, fh = 0.4;
  const w = W * (v % 3 === 2 ? 0.54 : 0.6), d = D * 0.5, z0 = -D * 0.09, y0 = 0.12;
  const wallSurf = v === 8 ? 'brick' : v === 4 ? 'wood' : 'plaster';
  p.s('stone').bev(w + 0.06, 0.09, d + 0.06, '#a79f92', 0, 0.04, z0);
  p.s(wallSurf).bev(w, floors * fh, d, wall, 0, y0, z0);
  const shutter = [undefined, shade(rc, 0.9), undefined, '#5a7d5c', '#3f5f4a', undefined][v % 6];
  p.windows(w, d, y0, floors, fh, { cz: z0, shutter: floors < 3 ? shutter : undefined, box: v % 2 ? '#e8566f' : v % 5 === 0 ? '#ffc83d' : undefined, skipFront: true, gap: 0.36, glass: '#3e5f7d' });
  // Erdgeschoss vorn: Tür mittig oder seitlich, daneben große Fenster
  const dx = v % 3 === 1 ? -w * 0.24 : 0;
  for (const x of v % 3 === 1 ? [w * 0.12, w * 0.34] : [-w * 0.32, w * 0.32]) p.win(x, y0 + 0.09, z0 + d / 2, 0, 0.2, 0.2, { shutter, box: '#ff7fa0' });
  door(p, dx, y0, z0 + d / 2 + 0.01, shade(rc, 0.75));
  // Vordach oder Veranda
  if (v % 4 === 2) {
    p.s('wood').box(w * 0.9, 0.04, 0.26, '#b98a5a', 0, 0.09, z0 + d / 2 + 0.13);
    for (const k of [-1, 0, 1]) p.box(0.03, 0.34, 0.03, '#fbfaf6', k * w * 0.42, 0.12, z0 + d / 2 + 0.24);
    p.s('roof').add(new THREE.BoxGeometry(w * 0.98, 0.03, 0.34), rc, 0, y0 + 0.38, z0 + d / 2 + 0.13, 0, 0.22);
  } else p.s('roof').add(new THREE.BoxGeometry(0.34, 0.025, 0.2), rc, dx, y0 + 0.345, z0 + d / 2 + 0.09, 0, 0.3);
  if (m.accent) {
    p.s('wood');
    for (let f = 0; f <= floors; f++) p.box(w + 0.02, 0.035, d + 0.02, m.accent, 0, y0 + f * fh - 0.018, z0);
    for (const k of [-0.98, -0.33, 0.33, 0.98]) for (const j of [-1, 1]) p.box(0.035, floors * fh, 0.03, m.accent, (k * w) / 2, y0, z0 + (j * d) / 2).box(0.03, floors * fh, 0.035, m.accent, (j * w) / 2, y0, z0 + k * d * 0.49);
    p.add(new THREE.BoxGeometry(0.03, fh * 1.05, 0.02), m.accent, w * 0.33, y0 + fh * 1.5, z0 + d / 2 + 0.005, 0, 0, 0.6).add(new THREE.BoxGeometry(0.03, fh * 1.05, 0.02), m.accent, -w * 0.33, y0 + fh * 1.5, z0 + d / 2 + 0.005, 0, 0, -0.6);
  }
  const top = roof(p, m, w, d, y0 + floors * fh, 0, z0);
  if (m.roof === 'gable' || m.roof === 'hip') {
    if (v % 2) chimney(p, w * 0.28, top - 0.22, z0 - d * 0.14);
    if (floors > 1 || v === 0) {
      // Gaube
      const gy = y0 + floors * fh + 0.02, gz = z0 + d * 0.3;
      p.s('plaster').box(0.24, 0.2, 0.2, wall, 0, gy, gz).win(0, gy + 0.05, gz + 0.1, 0, 0.13, 0.11, { lit: 0.8 });
      p.gable(0.32, 0.3, 0.11, rc, 0, gy + 0.19, gz, Math.PI / 2, wall);
    }
  }
  if (v === 12) { // Gründach mit Solar
    for (let i = 0; i < 5; i++) bush(p, -w * 0.35 + i * w * 0.17, z0 - d * 0.28, 0.06, '#74a94c');
    for (let i = 0; i < 2; i++) p.s('glass').add(new THREE.BoxGeometry(w * 0.4, 0.02, 0.2), '#20406a', (i - 0.5) * w * 0.45, top + 0.02, z0 + 0.12, 0, 0.45);
  }
  // Garten
  p.s('stone').box(0.2, 0.016, D / 2 - (z0 + d / 2) - 0.04, '#d9cfba', dx, 0.05, (D / 2 + z0 + d / 2) / 2);
  tree(p, -W * 0.38, D * 0.32, 0.9 + (v % 3) * 0.1, ['#5aa040', '#6fae45', '#e59ab6', '#3f8a3c'][v % 4]!);
  bush(p, W * 0.38, D * 0.22, 0.09, '#5b9a3c', '#ffffff');
  bush(p, W * 0.24, z0 + d / 2 + 0.1, 0.075, '#4f8f36', '#ff6f91');
  const fence = v % 4 === 3 ? '#fbfaf6' : v % 4 === 1 ? '#a9764a' : null;
  p.s('wood');
  if (fence) for (let i = 0; i < 13; i++) {
    const x = -W / 2 + 0.09 + (i * (W - 0.18)) / 12;
    if (Math.abs(x - dx) > 0.16) p.box(0.035, 0.13, 0.018, fence, x, 0.05, D / 2 - 0.06);
  }
  else for (const k of [-1, 1]) p.s('leaf').bev(W * 0.34, 0.12, 0.09, '#4a8a38', k * W * 0.28 + (dx ? 0.06 : 0), 0.05, D / 2 - 0.09);
  if (v % 5 === 2) p.s('wood').box(0.24, 0.02, 0.14, '#a9764a', W * 0.34, 0.16, -D * 0.38).box(0.02, 0.11, 0.1, '#6d4c41', W * 0.27, 0.05, -D * 0.38).box(0.02, 0.11, 0.1, '#6d4c41', W * 0.41, 0.05, -D * 0.38);
  p.s('metal').cyl(0.008, 0.008, 0.13, '#5d666d', W * 0.45, 0.05, D * 0.42, 5).s('plain').bev(0.05, 0.05, 0.08, '#e3b22c', W * 0.45, 0.17, D * 0.42).s(null);
}

function tower(p: Parts, m: ModelSpec, W: number, D: number): void {
  const v = m.variant ?? 0, floors = m.floors ?? 4, fh = 0.36;
  const c = m.color ?? '#ddd';
  lot(p, W, D, 'stone');
  const w = W * 0.68, d = D * 0.68;
  // Sockelgeschoss mit Glasfront und Vordach
  p.s('stone').bev(w + 0.08, 0.36, d + 0.08, shade(c, 0.72), 0, 0.05, 0);
  p.glow = 0.85;
  p.s('glass').box(w * 0.8, 0.24, 0.03, '#4d7390', 0, 0.09, d / 2 + 0.04);
  p.glow = 0;
  p.s('metal').bev(w * 0.5, 0.03, 0.24, shade(m.roofColor ?? '#666', 1.1), 0, 0.37, d / 2 + 0.14);
  const y0 = 0.41;
  if (floors < 7 && v !== 9) {
    const surf = v === 1 ? 'brick' : 'plaster';
    p.s(surf).bev(w, floors * fh, d, c, 0, y0, 0);
    p.windows(w, d, y0, floors, fh, { gap: 0.32, ww: 0.15, hh: 0.2, frame: v === 1 ? '#efe6d6' : undefined });
    // Balkone vorn
    for (let f = 0; f < floors; f++) for (const k of [-1, 1]) {
      p.s('stone').box(w * 0.26, 0.025, 0.14, shade(c, 1.3), k * w * 0.3, y0 + f * fh + 0.02, d / 2 + 0.07);
      p.s(v % 2 ? 'metal' : 'glass').box(w * 0.26, 0.1, 0.012, v % 2 ? '#5b6670' : '#b5dbe8', k * w * 0.3, y0 + f * fh + 0.045, d / 2 + 0.135);
      if ((f + (k > 0 ? 1 : 0)) % 3 === 0) bush(p, k * w * 0.36, d / 2 + 0.09, 0.001, '#5a9a3c');
    }
    roof(p, { ...m, roofColor: m.roofColor }, w, d, y0 + floors * fh);
  } else {
    // Hochhaus: abgestufter Baukörper mit Glasbändern
    const f1 = Math.ceil(floors * 0.62), f2 = floors - f1;
    const w2 = w * 0.78, d2 = d * 0.78;
    p.s('plaster').bev(w * 0.965, f1 * fh, d * 0.965, c, 0, y0, 0).bands(w * 0.97, d * 0.97, y0, f1, fh, v === 8 ? '#c9a24a' : '#5d8fb5', shade(c, 0.7), W > 2 ? 7 : 5);
    p.s('stone').bev(w + 0.02, 0.05, d + 0.02, shade(c, 1.25), 0, y0 + f1 * fh, 0);
    for (const [x, z] of [[-1, 1], [1, 1], [1, -1], [-1, -1]] as const) bush(p, x * w * 0.43, z * d * 0.43, 0.001);
    const y2 = y0 + f1 * fh + 0.05;
    p.s('plaster').bev(w2 * 0.965, f2 * fh, d2 * 0.965, shade(c, 1.08), 0, y2, 0).bands(w2 * 0.97, d2 * 0.97, y2, f2, fh, v === 8 ? '#e0bd6a' : '#74a9cf', shade(c, 0.7), W > 2 ? 6 : 4);
    const top = y2 + f2 * fh;
    flatTop(p, w2, d2, top, m.roofColor ?? '#888');
    p.s('metal').cyl(0.008, 0.018, 0.55, '#c9d0d6', w2 * 0.2, top + 0.2, 0, 6);
    p.glow = 1;
    p.s('plain').ell(0.022, 0.022, 0.022, '#ff4a3d', w2 * 0.2, top + 0.76, 0, 6);
    if (v === 10) p.s('plain').box(w2 * 1.02, 0.07, d2 * 1.02, '#ffcf4a', 0, top - 0.02, 0);
    p.glow = 0;
  }
  if (m.sign) { p.glow = 0.9; p.s('plain').bev(w * 0.6, 0.16, 0.04, '#f2a03d', 0, y0 + floors * fh - 0.2, d / 2 + 0.02); p.glow = 0; }
  for (const [x, z] of [[-0.42, 0.42], [0.42, 0.42]] as const) {
    p.s('stone').bev(0.18, 0.09, 0.18, '#9d968a', x * W, 0.05, z * D);
    tree(p, x * W, z * D, 0.62, '#5d9c42');
  }
  p.s(null);
}

function villa(p: Parts, m: ModelSpec, W: number, D: number): void {
  const fl = m.floors ?? 2, fh = 0.42, c = m.color ?? '#fff', rc = m.roofColor ?? '#777';
  lot(p, W, D, 'lawn');
  const w = W * 0.46, d = D * 0.36, x0 = -W * 0.1, z0 = -D * 0.16;
  p.s('stone').bev(w + 0.06, 0.08, d + 0.06, '#b5ab9b', x0, 0.04, z0);
  p.s('plaster').bev(w, fl * fh, d, c, x0, 0.1, z0).windows(w, d, 0.1, fl, fh, { cx: x0, cz: z0, gap: 0.34, shutter: m.roof === 'hip' ? '#5a7d5c' : undefined, skipFront: true });
  roof(p, { ...m }, w, d, 0.1 + fl * fh, x0, z0);
  // Säulenportikus
  for (let i = 0; i < 4; i++) p.s('stone').cyl(0.03, 0.035, 0.42, '#fbf8f1', x0 - w * 0.24 + (i * w * 0.48) / 3, 0.1, z0 + d / 2 + 0.16, 10);
  p.s('plaster').bev(w * 0.6, 0.06, 0.26, shade(c, 1.1), x0, 0.52, z0 + d / 2 + 0.11);
  door(p, x0, 0.1, z0 + d / 2 + 0.01, shade(rc, 0.7), 0.2, 0.32);
  for (const k of [-1, 1]) p.win(x0 + k * w * 0.36, 0.2, z0 + d / 2, 0, 0.18, 0.24);
  // Seitenflügel mit Terrasse
  p.s('plaster').bev(W * 0.26, fh, D * 0.3, shade(c, 0.97), W * 0.26, 0.1, -D * 0.05).windows(W * 0.26, D * 0.3, 0.1, 1, fh, { cx: W * 0.26, cz: -D * 0.05, gap: 0.3, ww: 0.2, hh: 0.26 });
  p.s('stone').bev(W * 0.29, 0.04, D * 0.33, '#dcd3c2', W * 0.26, 0.1 + fh, -D * 0.05);
  p.s('cloth').cone(0.18, 0.1, '#ff8f6b', W * 0.28, 0.44 + fh, -D * 0.02, 8).s('metal').cyl(0.008, 0.008, 0.34, '#ddd', W * 0.28, 0.14 + fh, -D * 0.02, 5);
  // Pool, Liegen, Hecken
  p.s('stone').bev(W * 0.34, 0.03, D * 0.22, '#efe7d8', -W * 0.16, 0.04, D * 0.31).s('glass').box(W * 0.28, 0.02, D * 0.16, '#35b8dd', -W * 0.16, 0.06, D * 0.31);
  for (const k of [0, 1]) p.s('cloth').add(new THREE.BoxGeometry(0.1, 0.02, 0.24), '#ffffff', W * 0.1 + k * 0.16, 0.1, D * 0.33, 0, 0.18);
  for (const s of [-1, 1]) { p.s('leaf').cone(0.1, 0.62, '#2f6b3a', s * W * 0.43, 0.04, -D * 0.4, 8); p.bev(0.09, 0.14, D * 0.8, '#4a8a38', s * (W / 2 - 0.09), 0.05, 0.02); }
  tree(p, W * 0.34, D * 0.32, 1.25, '#5da043', 2);
  p.s('stone').box(0.24, 0.016, D * 0.36, '#e0d6c2', x0 + W * 0.18, 0.05, D * 0.3).s(null);
}

/** Leuchtendes Ladenschild mit Symbolkörper. */
function signBoard(p: Parts, color: string, w: number, y: number, z: number): void {
  p.s('wood').bev(w + 0.06, 0.19, 0.04, shade(color, 0.62), 0, y - 0.015, z);
  p.glow = 0.75;
  p.s('plain').bev(w, 0.15, 0.055, color, 0, y, z);
  p.glow = 0.95;
  for (let i = 0; i < 5; i++) p.box(w * 0.1, 0.05 + (i % 2) * 0.03, 0.062, '#fffbe9', -w * 0.32 + i * w * 0.16, y + 0.045, z);
  p.glow = 0;
  p.s(null);
}

function shop(p: Parts, m: ModelSpec, W: number, D: number): void {
  const fl = m.floors ?? 1, c = m.color ?? '#eee', a = m.accent ?? '#e56b2f';
  lot(p, W, D, 'stone', '#d6cebf');
  const w = W * 0.8, d = D * 0.56, z0 = -D * 0.11, h1 = 0.52, fh = 0.4;
  p.s('plaster').bev(w, h1 + (fl - 1) * fh, d, c, 0, 0.05, z0);
  p.windows(w, d, 0.05, 1, h1, { cz: z0, skipFront: true, gap: 0.45 });
  if (fl > 1) p.windows(w, d, 0.05 + h1, fl - 1, fh, { cz: z0, gap: 0.36 });
  const zf = z0 + d / 2;
  // Schaufenster mit Auslage
  p.s('wood').box(w * 0.94, 0.4, 0.03, shade(a, 0.75), 0, 0.06, zf);
  p.glow = 1;
  for (const k of [-1, 1]) p.s('glass').box(w * 0.32, 0.3, 0.045, '#8fc0da', k * w * 0.28, 0.12, zf);
  p.glow = 0;
  for (let i = 0; i < 6; i++) p.s('plain').ell(0.03, 0.035, 0.02, ['#ffd15c', '#ff7a6b', '#fff1d0', '#8ed081'][(i + Math.floor(W)) % 4]!, (i < 3 ? -1 : 1) * w * 0.28 + ((i % 3) - 1) * 0.1, 0.16, zf + 0.03, 6);
  door(p, 0, 0.06, zf + 0.012, a, 0.18, 0.33);
  // Markise mit Streifen und Volant
  const n = Math.max(6, Math.round(w / 0.15) | 1);
  p.s('cloth');
  for (let i = 0; i < n; i++) {
    const col = i % 2 ? '#fffdf6' : a, x = -w / 2 + ((i + 0.5) * w) / n;
    p.add(new THREE.BoxGeometry(w / n, 0.02, 0.34), col, x, 0.485, zf + 0.15, 0, 0.42).box(w / n, 0.055, 0.012, col, x, 0.365, zf + 0.305);
  }
  const top = 0.05 + h1 + (fl - 1) * fh;
  if (m.roof === 'gable' && W <= 2) {
    p.gable(w + 0.14, d + 0.16, 0.36, shade(a, 0.86), 0, top - 0.02, z0, 0, c);
    signBoard(p, a, w * 0.62, top - 0.02, zf + 0.09);
    chimney(p, -w * 0.3, top + 0.1, z0 - 0.12);
  } else {
    const g = new Parts();
    flatTop(g, w, d, 0, shade(c, 0.8));
    p.add(g.build(), '#fff', 0, top, z0);
    signBoard(p, a, w * 0.72, top - 0.02, zf + 0.03);
  }
  // Vor dem Laden: Tisch, Stühle, Kisten, Blumenkübel, Tafel
  p.s('metal').cyl(0.008, 0.008, 0.13, '#888', -W * 0.3, 0.05, D * 0.34, 5).s('wood').cyl(0.075, 0.075, 0.014, '#f4ead7', -W * 0.3, 0.18, D * 0.34, 12);
  p.s('cloth').cone(0.17, 0.08, a, -W * 0.3, 0.42, D * 0.34, 8).s('metal').cyl(0.006, 0.006, 0.26, '#ccc', -W * 0.3, 0.18, D * 0.34, 5);
  for (const k of [-1, 1]) p.s('wood').box(0.06, 0.09, 0.06, '#a9764a', -W * 0.3 + k * 0.13, 0.05, D * 0.35);
  for (let i = 0; i < 2; i++) {
    p.s('wood').bev(0.16, 0.08, 0.11, '#a9764a', W * 0.32, 0.05 + i * 0.08, D * 0.3 - i * 0.02);
    for (let j = 0; j < 4; j++) p.s('plain').ell(0.022, 0.022, 0.022, i ? '#f0b429' : '#d8432f', W * 0.32 - 0.05 + j * 0.034, 0.14 + i * 0.08, D * 0.3 + 0.01, 6);
  }
  for (const k of [-1, 1]) { p.s('stone').cyl(0.06, 0.045, 0.09, '#b06a4b', k * W * 0.44, 0.05, D * 0.42, 8); bush(p, k * W * 0.44, D * 0.42, 0.075, '#4f9a3a', a); }
  p.s('wood').add(new THREE.BoxGeometry(0.1, 0.15, 0.015), '#2f3b33', W * 0.08, 0.12, D * 0.42, 0.2, -0.2).s(null);
}

function civic(p: Parts, m: ModelSpec, W: number, D: number): void {
  const fl = m.floors ?? 2, fh = 0.42, c = m.color ?? '#eee', rc = m.roofColor ?? '#888';
  lot(p, W, D, 'stone', '#d3cab9');
  const w = W * 0.74, d = D * 0.5, z0 = -D * 0.13, y0 = 0.18, H = fl * fh, zf = z0 + d / 2;
  p.s('stone').bev(w + 0.12, 0.08, d + 0.12, '#b9af9e', 0, 0.05, z0).bev(w + 0.06, 0.06, d + 0.06, '#cbc1af', 0, 0.12, z0);
  p.s('plaster').bev(w, H, d, c, 0, y0, z0).windows(w, d, y0, fl, fh, { cz: z0, gap: 0.36, ww: 0.17, hh: 0.24, frame: '#fdfbf5' });
  for (let f = 1; f <= fl; f++) p.s('stone').box(w + 0.05, 0.035, d + 0.05, shade(c, 1.25), 0, y0 + f * fh - 0.02, z0);
  // Eckquader
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.s('stone').box(0.07, H, 0.07, shade(c, 1.2), (sx * w) / 2, y0, z0 + (sz * d) / 2);
  // Mittelrisalit mit Säulen, Giebel und Uhr
  const pw = w * 0.42;
  p.s('plaster').bev(pw, H + 0.06, 0.12, shade(c, 1.12), 0, y0, zf + 0.04);
  for (let i = 0; i < 4; i++) {
    const x = -pw * 0.42 + (i * pw * 0.84) / 3;
    p.s('stone').cyl(0.034, 0.04, H * 0.86, '#fdfaf2', x, y0, zf + 0.2, 12).box(0.1, 0.03, 0.1, '#efe8d9', x, y0 + H * 0.86, zf + 0.2);
  }
  p.s('stone').bev(pw + 0.1, 0.08, 0.3, shade(c, 1.25), 0, y0 + H * 0.89, zf + 0.12);
  p.gable(0.36, pw + 0.14, 0.2, rc, 0, y0 + H * 0.89 + 0.07, zf + 0.12, Math.PI / 2, shade(c, 1.2));
  door(p, 0, y0, zf + 0.11, shade(rc, 0.7), 0.24, 0.36);
  for (let i = 0; i < 3; i++) p.s('stone').box(pw * (1.1 + i * 0.12), 0.05, 0.12, '#d8cfbd', 0, 0.05 + (2 - i) * 0.045, zf + 0.3 + i * 0.1);
  roof(p, m, w, d, y0 + H, 0, z0);
  p.glow = 0.8;
  p.s('plain').add(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 20), '#fffbe9', 0, y0 + H * 0.89 + 0.14, zf + 0.31, 0, Math.PI / 2);
  p.glow = 0;
  p.s('metal').box(0.01, 0.05, 0.035, '#333', 0, y0 + H * 0.89 + 0.14, zf + 0.32).box(0.04, 0.01, 0.035, '#333', 0.015, y0 + H * 0.89 + 0.135, zf + 0.32);
  // Vorplatz: Fahne, Bänke, Bäume, Beete
  for (const k of [-1, 1]) {
    p.s('metal').cyl(0.01, 0.014, 0.95, '#cfd6db', k * W * 0.41, 0.05, D * 0.36, 6);
    p.s('cloth').box(0.24, 0.14, 0.01, k > 0 ? rc : '#ffcf4a', k * W * 0.41 + 0.12, 0.83, D * 0.36);
    tree(p, k * W * 0.42, D * 0.02, 1.05, '#5a9a3f', 2);
    p.s('leaf').bev(W * 0.2, 0.1, 0.12, '#4a8a38', k * W * 0.24, 0.05, D * 0.4);
    for (let i = 0; i < 5; i++) p.s('plain').ell(0.022, 0.022, 0.022, i % 2 ? '#ff6f91' : '#ffd15c', k * W * 0.24 - W * 0.08 + i * W * 0.04, 0.165, D * 0.4, 6);
  }
  // Kennzeichen je Einrichtung
  const g = m.sign;
  if (g === '🚒') for (const k of [-1, 1]) p.s('plain').box(w * 0.2, 0.3, 0.04, '#c8322d', k * w * 0.35, y0, zf + 0.01);
  if (g === '🚓' || g === '🚒') carShape(p, g === '🚓' ? '#e9eef2' : '#c8322d', W * 0.3, D * 0.3, g === '🚓' ? '#2563c9' : '#ffd15c');
  if (g === '🏥') { p.glow = 0.9; p.s('plain').box(0.26, 0.08, 0.04, '#d23b3b', 0, y0 + H + 0.16, zf + 0.06).box(0.08, 0.26, 0.04, '#d23b3b', 0, y0 + H + 0.07, zf + 0.06); p.glow = 0; }
  if (g === '⭐') { // Rathaus: Uhrturm mit Adas Kerze
    p.s('plaster').bev(0.3, 0.5, 0.3, shade(c, 1.1), 0, y0 + H + 0.05, z0 - d * 0.22);
    p.glow = 1; p.win(0, y0 + 0.5, zf + 0.1, 0, 0.12, 0.18, { lit: 1 }); p.glow = 0;
  }
  p.s(null);
}

function carShape(p: Parts, color: string, x: number, z: number, light?: string): void {
  p.s('metal').bev(0.4, 0.09, 0.19, color, x, 0.09, z).s('glass').bev(0.24, 0.08, 0.17, '#37556e', x - 0.02, 0.18, z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.s('plain').add(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 10), '#23272b', x + sx * 0.12, 0.095, z + sz * 0.09, 0, Math.PI / 2);
  if (light) { p.glow = 1; p.s('plain').box(0.05, 0.025, 0.13, light, x, 0.26, z); p.glow = 0; }
  p.s(null);
}

function plaza(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'stone', m.color ?? '#d9c7a7');
  const cols = [m.accent ?? '#e85d3f', '#2f8fbf', '#f2b134', '#5a9a3f'];
  for (let i = 0; i < 4; i++) {
    const x = (i % 2 ? 1 : -1) * W * 0.3, z = (i < 2 ? 1 : -1) * D * 0.3;
    p.s('wood').bev(0.52, 0.16, 0.34, '#a9764a', x, 0.05, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.box(0.02, 0.44, 0.02, '#e8dcc6', x + sx * 0.25, 0.05, z + sz * 0.16);
    for (let k = 0; k < 7; k++) p.s('cloth').add(new THREE.BoxGeometry(0.6 / 7, 0.018, 0.48), k % 2 ? '#fffdf6' : cols[i]!, x - 0.257 + k * 0.0857, 0.53, z, 0, 0.18);
    for (let k = 0; k < 8; k++) p.s('plain').ell(0.034, 0.034, 0.034, ['#d8432f', '#f2b134', '#7ab648', '#f08a2c'][(k + i) % 4]!, x - 0.2 + (k % 4) * 0.13, 0.235, z - 0.07 + Math.floor(k / 4) * 0.13, 7);
  }
  p.s('stone').cyl(0.42, 0.46, 0.14, '#cfc8ba', 0, 0.05, 0, 20).s('glass').cyl(0.36, 0.36, 0.02, '#4fb8e0', 0, 0.185, 0, 20).s('stone').cyl(0.05, 0.08, 0.4, '#dcd5c7', 0, 0.18, 0, 10).cyl(0.18, 0.06, 0.05, '#dcd5c7', 0, 0.55, 0, 14);
  p.s('glass').ell(0.05, 0.11, 0.05, '#c4ecfb', 0, 0.68, 0, 8).s(null);
}

function stage(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn');
  p.s('wood').bev(W * 0.78, 0.2, D * 0.42, '#7a5136', 0, 0.05, -D * 0.22);
  // Muschelbogen
  for (let i = 0; i < 5; i++) p.s('plain').add(new THREE.TorusGeometry(W * 0.34 - i * 0.06, 0.05, 6, 24, Math.PI), i % 2 ? '#fff4d6' : (m.accent ?? '#ffcf4a'), 0, 0.25, -D * 0.08 - i * 0.12);
  p.s('cloth').box(W * 0.56, 0.6, 0.03, m.color ?? '#3b3b58', 0, 0.25, -D * 0.4);
  p.glow = 1;
  for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; p.s('plain').ell(0.03, 0.03, 0.03, '#fff0b0', Math.cos(a) * W * 0.34, 0.25 + Math.sin(a) * W * 0.34, -D * 0.04, 6); }
  p.glow = 0;
  for (const s of [-1, 1]) p.s('metal').bev(0.2, 0.42, 0.18, '#2b2f36', s * W * 0.36, 0.25, -D * 0.06);
  for (let r = 0; r < 3; r++) for (let i = -2; i <= 2; i++) if (i) p.s('wood').box(0.24, 0.025, 0.09, '#b98a5a', i * W * 0.15, 0.13, D * 0.14 + r * 0.24).box(0.2, 0.08, 0.02, '#6d4c41', i * W * 0.15, 0.05, D * 0.14 + r * 0.24);
  for (const s of [-1, 1]) tree(p, s * W * 0.42, D * 0.4, 1, '#5a9a3f');
}

function greenhouse(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn');
  const a = m.accent ?? '#3c8d5a';
  p.s('stone').bev(W * 0.64, 0.12, D * 0.46, '#cfc6b4', 0, 0.05, -D * 0.12);
  p.glow = 0.35;
  p.s('glass').bev(W * 0.6, 0.55, D * 0.42, '#a9dcc9', 0, 0.17, -D * 0.12).dome(W * 0.2, '#b9e8d8', 0, 0.72, -D * 0.12);
  p.glow = 0;
  p.s('metal');
  for (let i = -3; i <= 3; i++) p.box(0.022, 0.56, D * 0.43, a, i * W * 0.1, 0.17, -D * 0.12);
  for (let i = 0; i < 8; i++) p.add(new THREE.TorusGeometry(W * 0.202, 0.012, 4, 16, Math.PI), a, 0, 0.72, -D * 0.12, (i / 8) * Math.PI);
  p.box(W * 0.62, 0.03, D * 0.44, a, 0, 0.7, -D * 0.12);
  door(p, 0, 0.17, D * 0.095, a, 0.24, 0.36);
  const f = ['#ff6f91', '#ffd15c', '#b18cf0', '#ff9f5a', '#ffffff'];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) bush(p, -W * 0.4 + i * W * 0.1, D * 0.27 + j * 0.26, 0.085, '#5a9a3c', f[(i + j) % 5]);
  for (const s of [-1, 1]) tree(p, s * W * 0.42, -D * 0.38, 1.2, s > 0 ? '#e59ab6' : '#5da043', 2);
}

/** Einfaches Tier aus weichen Körpern. */
function animal(p: Parts, kind: 'cow' | 'sheep' | 'hen' | 'giraffe' | 'elephant' | 'penguin', x: number, z: number, ry: number, col?: string): void {
  const g = new Parts();
  g.s('plain');
  const leg = (dx: number, dz: number, h: number, r: number, c: string) => g.cyl(r, r, h, c, dx, 0, dz, 6);
  if (kind === 'cow') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(sx * 0.09, sz * 0.045, 0.12, 0.018, '#f3ece2');
    g.ell(0.16, 0.095, 0.085, '#fbf7f0', 0, 0.19, 0).ell(0.07, 0.07, 0.088, col ?? '#5a4032', -0.05, 0.215, 0.004, 10).ell(0.045, 0.05, 0.086, col ?? '#5a4032', 0.08, 0.19, 0.006, 10);
    g.ell(0.06, 0.055, 0.05, '#fbf7f0', 0.19, 0.27, 0).ell(0.035, 0.03, 0.04, '#f3b9ac', 0.235, 0.25, 0, 10);
    for (const s of [-1, 1]) g.ell(0.03, 0.012, 0.022, col ?? '#5a4032', 0.17, 0.295, s * 0.06, 6).cone(0.01, 0.04, '#e8dcc0', 0.18, 0.31, s * 0.03, 5).ell(0.008, 0.01, 0.008, '#1d1a1a', 0.225, 0.285, s * 0.03, 5);
  } else if (kind === 'sheep') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(sx * 0.06, sz * 0.035, 0.09, 0.013, '#3b3433');
    g.s('cloth').blob(0.105, '#f7f3ea', 0, 0.16, 0, 0.12, 2).blob(0.05, '#f7f3ea', 0.09, 0.23, 0, 0.12, 1).s('plain').ell(0.04, 0.036, 0.03, '#3b3433', 0.13, 0.205, 0, 10);
    for (const s of [-1, 1]) g.ell(0.022, 0.008, 0.012, '#3b3433', 0.11, 0.215, s * 0.036, 6).ell(0.007, 0.008, 0.007, '#fff', 0.155, 0.215, s * 0.016, 5);
  } else if (kind === 'hen') {
    const c = col ?? '#c9713a';
    for (const s of [-1, 1]) leg(0, s * 0.012, 0.035, 0.004, '#e8a13a');
    g.ell(0.05, 0.042, 0.036, c, 0, 0.068, 0, 10).ell(0.024, 0.026, 0.022, c, 0.045, 0.115, 0, 8).cone(0.009, 0.022, '#f2b134', 0.07, 0.106, 0, 5).ell(0.012, 0.014, 0.005, '#d8322d', 0.045, 0.142, 0, 6).ell(0.028, 0.036, 0.012, shade(c, 0.75), -0.05, 0.1, 0, 8);
  } else if (kind === 'giraffe') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(sx * 0.08, sz * 0.04, 0.3, 0.018, '#f0c257');
    g.ell(0.14, 0.085, 0.07, '#f0c257', 0, 0.36, 0).add(new THREE.CylinderGeometry(0.028, 0.045, 0.42, 8), '#f0c257', 0.15, 0.58, 0, 0, 0, -0.25).ell(0.06, 0.032, 0.032, '#f0c257', 0.235, 0.79, 0, 10);
    for (let i = 0; i < 9; i++) g.ell(0.028, 0.026, 0.074, '#a8662c', -0.09 + (i % 5) * 0.045, 0.33 + (i % 3) * 0.035, 0, 6);
  } else if (kind === 'elephant') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) leg(sx * 0.1, sz * 0.06, 0.16, 0.036, '#98a2ab');
    g.ell(0.19, 0.14, 0.125, '#a7b1ba', 0, 0.26, 0).ell(0.095, 0.095, 0.085, '#a7b1ba', 0.2, 0.33, 0);
    for (const s of [-1, 1]) g.ell(0.02, 0.085, 0.07, '#98a2ab', 0.17, 0.34, s * 0.11, 10).cone(0.012, 0.08, '#fff8e6', 0.29, 0.22, s * 0.035, 6);
    for (let i = 0; i < 5; i++) g.ell(0.028 - i * 0.003, 0.04, 0.026 - i * 0.003, '#a7b1ba', 0.29 + Math.sin(i * 0.5) * 0.03, 0.28 - i * 0.05, 0, 8);
  } else {
    g.ell(0.04, 0.065, 0.036, '#22282f', 0, 0.07, 0, 10).ell(0.032, 0.052, 0.032, '#fdfaf3', 0.012, 0.065, 0, 10).ell(0.028, 0.028, 0.027, '#22282f', 0, 0.145, 0, 10).cone(0.009, 0.026, '#f2a03d', 0.035, 0.13, 0, 5);
  }
  p.add(g.build(), '#fff', x, 0.05, z, ry);
}

function fenceRing(p: Parts, x: number, z: number, w: number, d: number, col: string): void {
  p.s('wood');
  for (const s of [-1, 1]) {
    for (const y of [0.09, 0.17]) p.box(w, 0.02, 0.015, col, x, y, z + (s * d) / 2).box(0.015, 0.02, d, col, x + (s * w) / 2, y, z);
    for (let i = 0; i <= 4; i++) p.box(0.026, 0.18, 0.026, shade(col, 0.85), x - w / 2 + (i * w) / 4, 0.05, z + (s * d) / 2).box(0.026, 0.18, 0.026, shade(col, 0.85), x + (s * w) / 2, 0.05, z - d / 2 + (i * d) / 4);
  }
  p.s(null);
}

/** Tiergehege: 1 Hühner, 2 Kühe, 3 Schafe, 4 Bienen. */
function pasture(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn', '#8abf56');
  const v = m.variant ?? 1, a = m.accent ?? '#8d5a3b';
  if (v === 4) {
    for (let i = 0; i < 5; i++) {
      const x = -W * 0.34 + (i % 3) * W * 0.32, z = -D * 0.22 + Math.floor(i / 3) * D * 0.34, c = ['#ffc93c', '#7cc0e8', '#f28b66', '#9bcf6b', '#ffc93c'][i]!;
      for (const s of [-1, 1]) p.s('wood').box(0.03, 0.07, 0.2, '#7a5136', x + s * 0.09, 0.05, z);
      for (let k = 0; k < 3; k++) p.s('wood').bev(0.26, 0.1, 0.24, k % 2 ? shade(c, 1.15) : c, x, 0.12 + k * 0.105, z);
      p.s('metal').bev(0.3, 0.03, 0.28, '#d9dfe4', x, 0.435, z).s('plain').box(0.12, 0.018, 0.012, '#3a2a20', x, 0.145, z + 0.122);
    }
    for (let i = 0; i < 16; i++) bush(p, -W * 0.43 + (i % 8) * W * 0.122, D * 0.3 + Math.floor(i / 8) * 0.16, 0.06, '#5a9a3c', ['#b18cf0', '#ffd15c', '#ff6f91', '#ffffff'][i % 4]);
    return;
  }
  // Stall hinten, Koppel vorn
  const sw = W * 0.5, sh = v === 1 ? 0.34 : 0.5;
  p.s('wood').bev(sw, sh, D * 0.3, v === 1 ? '#c0563a' : a, -W * 0.18, 0.05, -D * 0.3);
  p.gable(sw + 0.12, D * 0.38, 0.24, v === 3 ? '#4a5a68' : '#6b4a34', -W * 0.18, 0.05 + sh, -D * 0.3, 0, a);
  p.s('plain').box(sw * 0.4, sh * 0.78, 0.02, '#fbf7ee', -W * 0.18, 0.05, -D * 0.15 + 0.004).box(sw * 0.34, sh * 0.72, 0.026, '#3a2a20', -W * 0.18, 0.05, -D * 0.15 + 0.004);
  fenceRing(p, 0, 0.04, W * 0.92, D * 0.9, v === 1 ? '#c9a06a' : '#f3ede0');
  p.s('wood').bev(0.36, 0.08, 0.13, '#8a5a35', W * 0.26, 0.05, -D * 0.32).s('plain').box(0.32, 0.015, 0.09, v === 1 ? '#e8c25a' : '#b6d36a', W * 0.26, 0.125, -D * 0.32);
  for (let i = 0; i < 2; i++) p.s('cloth').add(new THREE.CylinderGeometry(0.09, 0.09, 0.15, 12), '#e2bd55', W * 0.33, 0.14, -D * 0.1 + i * 0.22, 0.3, 0, Math.PI / 2);
  p.s(null);
  if (v === 1) { for (let i = 0; i < 4; i++) animal(p, 'hen', -W * 0.3 + i * 0.3, D * 0.3 - (i % 2) * 0.22, i * 1.9, ['#c9713a', '#fbf7ee', '#6b4a34', '#c9713a'][i]); }
  else if (v === 2) { animal(p, 'cow', -W * 0.26, D * 0.14, 0.5); animal(p, 'cow', W * 0.05, D * 0.34, 2.8, '#8d5a3b'); }
  else { animal(p, 'sheep', -W * 0.28, D * 0.2, 0.4); animal(p, 'sheep', W * 0.02, D * 0.33, 2.2); animal(p, 'sheep', W * 0.1, D * 0.06, 4); }
}

function zoo(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'stone', '#d8ceb8');
  for (const [x, z, c, k] of [[-0.25, -0.25, '#d9c27e', 'plain'], [0.25, -0.25, '#86b957', 'lawn'], [-0.25, 0.25, '#4fb8e0', 'glass']] as const) {
    p.s(k).bev(W * 0.42, 0.03, D * 0.42, c, x * W, 0.05, z * D);
    fenceRing(p, x * W, z * D, W * 0.43, D * 0.43, '#8a5a35');
  }
  animal(p, 'giraffe', -W * 0.3, -D * 0.25, 0.4); animal(p, 'giraffe', -W * 0.16, -D * 0.3, 2.6);
  animal(p, 'elephant', W * 0.25, -D * 0.25, -0.5);
  p.s('stone').blob(0.2, '#e8f2f7', -W * 0.32, 0.1, D * 0.18, 0.2, 1, 0.2);
  for (let i = 0; i < 5; i++) animal(p, 'penguin', -W * 0.32 + (i % 3) * 0.17, D * 0.27 + Math.floor(i / 3) * 0.16, i * 1.3);
  p.s('plaster').bev(0.8, 0.42, 0.5, m.accent ?? '#6d8f3a', W * 0.26, 0.05, D * 0.24);
  p.gable(0.94, 0.66, 0.26, '#8a5a35', W * 0.26, 0.47, D * 0.24);
  signBoard(p, '#f2a03d', 0.6, 0.35, D * 0.24 + 0.26);
  tree(p, 0, 0, 1.3, '#5da043', 2); tree(p, W * 0.42, D * 0.42, 1, '#3c9c4a');
}

function stadium(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'stone', '#c2bdb2');
  const c = m.color ?? '#ddd', a = m.accent ?? '#2e86de';
  p.s('plaster').add(new THREE.CylinderGeometry(W * 0.47, W * 0.43, 0.62, 40, 1, true), c, 0, 0.36, 0);
  for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; p.s('metal').add(new THREE.BoxGeometry(0.03, 0.7, 0.06), a, Math.cos(t) * W * 0.465, 0.38, Math.sin(t) * D * 0.465, -t); }
  for (let r = 0; r < 5; r++) p.s('plain').add(new THREE.RingGeometry(W * (0.29 + r * 0.032), W * (0.322 + r * 0.032), 40).rotateX(-Math.PI / 2), r % 2 ? a : '#f3f6f8', 0, 0.2 + r * 0.095, 0);
  p.s('metal').add(new THREE.RingGeometry(W * 0.385, W * 0.485, 40).rotateX(-Math.PI / 2), '#f7f9fa', 0, 0.74, 0).add(new THREE.TorusGeometry(W * 0.485, 0.025, 6, 40), a, 0, 0.73, 0, 0, Math.PI / 2);
  p.s('lawn').cyl(W * 0.29, W * 0.29, 0.1, '#4da643', 0, 0.05, 0, 40);
  p.s('plain').box(W * 0.4, 0.006, 0.02, '#ffffff', 0, 0.152, 0).add(new THREE.TorusGeometry(0.17, 0.01, 4, 24), '#ffffff', 0, 0.155, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) p.box(0.02, 0.12, 0.26, '#ffffff', s * W * 0.23, 0.15, 0);
  for (let i = 0; i < 4; i++) {
    const t = (i / 4) * Math.PI * 2 + Math.PI / 4, x = Math.cos(t) * W * 0.47, z = Math.sin(t) * D * 0.47;
    p.s('metal').cyl(0.022, 0.035, 1.35, '#aeb7be', x, 0.05, z, 6);
    p.glow = 1; p.s('plain').add(new THREE.BoxGeometry(0.3, 0.17, 0.04), '#fff7d6', x, 1.45, z, -t + Math.PI / 2, 0.3); p.glow = 0;
  }
  p.s(null);
}

function funpark(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn', '#93c45f');
  const a = m.accent ?? '#ff5a7a';
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * W * 0.41, 0.62 + Math.sin(t * 2) * 0.42 + Math.cos(t * 3) * 0.12, Math.sin(t) * D * 0.41)); }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  p.s('metal').add(new THREE.TubeGeometry(curve, 90, 0.026, 5, true), a);
  for (let i = 0; i < 26; i++) { const q = curve.getPointAt(i / 26); p.cyl(0.013, 0.018, q.y - 0.05, '#f4f6f8', q.x, 0.05, q.z, 5); }
  for (let i = 0; i < 4; i++) { const q = curve.getPointAt(0.12 + i * 0.018), t = curve.getTangentAt(0.12 + i * 0.018); p.s('plain').add(new THREE.BoxGeometry(0.15, 0.08, 0.1), i ? '#ffd15c' : '#2f8fbf', q.x, q.y + 0.07, q.z, Math.atan2(-t.z, t.x), 0, Math.asin(t.y)); }
  // Zelt in der Mitte, Buden
  p.s('cloth').cyl(0.42, 0.44, 0.26, '#fff6e6', 0, 0.05, 0, 12);
  for (let i = 0; i < 12; i++) { const g = new THREE.ConeGeometry(0.52, 0.42, 1, 1, false, (i / 12) * Math.PI * 2, Math.PI / 6); p.add(g, i % 2 ? '#fff6e6' : a, 0, 0.52, 0); }
  p.s('metal').cyl(0.01, 0.01, 0.2, '#ddd', 0, 0.72, 0, 5).s('cloth').box(0.14, 0.07, 0.01, '#ffd15c', 0.07, 0.84, 0);
  for (const [x, z, c] of [[-0.22, 0.24, '#4fb8e0'], [0.24, 0.2, '#ffb52e'], [0.2, -0.24, '#8ed081']] as const) { p.s('wood').bev(0.3, 0.24, 0.24, '#f3e6cc', x * W, 0.05, z * D); p.s('cloth').add(new THREE.ConeGeometry(0.27, 0.16, 4), c, x * W, 0.37, z * D, Math.PI / 4); }
  p.glow = 1;
  for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2; p.s('plain').ell(0.02, 0.02, 0.02, ['#ffe08a', '#ff9fb5', '#a8e6ff'][i % 3]!, Math.cos(t) * 0.46, 0.33, Math.sin(t) * 0.46, 5); }
  p.glow = 0;
  p.s(null);
}

function lighthouse(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'stone', '#d7c79e');
  for (let i = 0; i < 6; i++) p.s('stone').blob(0.13 + (i % 3) * 0.04, '#9a948a', Math.cos(i * 1.1) * W * 0.4, 0.06, Math.sin(i * 1.1) * D * 0.4, 0.25, 1, 0.2);
  for (let i = 0; i < 5; i++) p.s('plaster').cyl(0.34 - (i + 1) * 0.035, 0.34 - i * 0.035, 0.36, i % 2 ? (m.accent ?? '#d33') : (m.color ?? '#fff'), 0, 0.05 + i * 0.36, 0, 18);
  for (let i = 0; i < 4; i++) p.win(0, 0.25 + i * 0.36, 0.31 - i * 0.035, 0, 0.08, 0.13, { lit: 1 });
  p.s('stone').cyl(0.27, 0.22, 0.06, '#e9e2d4', 0, 1.85, 0, 18);
  p.s('metal'); for (let i = 0; i < 12; i++) p.cyl(0.006, 0.006, 0.12, '#444c52', Math.cos(i * 0.5236) * 0.25, 1.9, Math.sin(i * 0.5236) * 0.25, 4);
  p.add(new THREE.TorusGeometry(0.25, 0.008, 4, 24), '#444c52', 0, 2.02, 0, 0, Math.PI / 2);
  p.glow = 1; p.s('glass').cyl(0.15, 0.15, 0.24, '#fff0b8', 0, 1.91, 0, 12); p.glow = 0;
  p.s('metal').cone(0.21, 0.2, m.accent ?? '#d33', 0, 2.15, 0, 18).ell(0.025, 0.025, 0.025, '#ffd76a', 0, 2.37, 0, 8);
  p.s('plaster').bev(0.5, 0.3, 0.36, '#fbf8f1', W * 0.24, 0.05, D * 0.22); p.gable(0.62, 0.48, 0.2, m.accent ?? '#d33', W * 0.24, 0.35, D * 0.22);
  door(p, W * 0.24, 0.05, D * 0.22 + 0.19, '#3f6f8f'); p.s(null);
}

function wheel(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'stone');
  const cy = W * 0.42 + 0.3;
  p.s('metal').add(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 12), '#cfd6db', 0, cy, 0, 0, Math.PI / 2);
  for (const z of [-0.2, 0.2]) for (const s of [-1, 1]) p.add(new THREE.CylinderGeometry(0.03, 0.045, cy * 1.12, 8), '#e9eef2', s * cy * 0.24, cy / 2, z, 0, 0, s * 0.46);
  p.s('wood').bev(W * 0.4, 0.08, 0.5, '#b98a5a', 0, 0.05, D * 0.2);
  p.s('plaster').bev(0.36, 0.34, 0.3, '#fff4dc', -W * 0.34, 0.05, D * 0.34); p.s('cloth').add(new THREE.ConeGeometry(0.32, 0.18, 4), m.accent ?? '#ff6b9d', -W * 0.34, 0.48, D * 0.34, Math.PI / 4);
  for (const s of [-1, 1]) tree(p, s * W * 0.42, -D * 0.4, 0.9, '#5a9a3f');
  p.s(null);
}

function clocktower(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'stone');
  const c = m.color ?? '#e6d3b3', a = m.accent ?? '#2f4f6f', w = W * 0.4;
  p.s('stone').bev(w + 0.14, 0.2, w + 0.14, '#b5ab9b', 0, 0.05, 0).s('brick').bev(w, 1.5, w, '#b5694c', 0, 0.25, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.s('stone').box(0.09, 1.5, 0.09, c, (sx * w) / 2, 0.25, (sz * w) / 2);
  p.windows(w, w, 0.35, 3, 0.45, { gap: 0.9, ww: 0.13, hh: 0.24 });
  p.s('stone').bev(w + 0.16, 0.08, w + 0.16, c, 0, 1.75, 0).s('plaster').bev(w * 1.02, 0.5, w * 1.02, c, 0, 1.83, 0);
  p.glow = 1;
  for (const [x, z, r] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]] as const) p.s('plain').add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 28), '#fffbe9', x * w * 0.51, 2.08, z * w * 0.51, r, Math.PI / 2);
  p.glow = 0;
  for (const s of [-1, 1]) p.s('metal').box(0.018, 0.14, 0.05, '#2b2f36', 0, 2.08, s * w * 0.515).box(0.1, 0.018, 0.05, '#2b2f36', s * 0.045, 2.07, s * w * 0.515);
  p.hip(w + 0.24, w + 0.24, 0.62, a, 0, 2.35, 0).s('metal').cyl(0.008, 0.012, 0.26, '#e2c36b', 0, 2.95, 0, 6).ell(0.03, 0.03, 0.03, '#ffd76a', 0, 3.2, 0, 8);
  for (const s of [-1, 1]) bush(p, s * W * 0.38, D * 0.38, 0.13, '#4f8f36', '#ff6f91');
  p.s(null);
}

function plot(p: Parts, m: ModelSpec, W: number, D: number): void {
  p.s('wood').bev(W - 0.04, 0.05, D - 0.04, '#9c7248', 0, 0, 0).s('cloth').bev(W - 0.14, 0.06, D - 0.14, '#5d3d26', 0, 0, 0);
  for (let i = 0; i < 6; i++) p.add(new THREE.CylinderGeometry(0.07, 0.07, W - 0.2, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), i % 2 ? '#6b4830' : '#74502f', 0, 0.05, -D / 2 + 0.22 + i * ((D - 0.44) / 5));
  if (m.variant === 1) {
    p.glow = 0.25;
    for (const s of [-1, 1]) p.s('glass').box(0.02, 0.5, D - 0.1, '#cfeee6', s * (W / 2 - 0.05), 0.06, 0);
    p.glow = 0;
    p.s('metal');
    for (let i = 0; i < 5; i++) p.add(new THREE.TorusGeometry(W / 2 - 0.05, 0.014, 5, 16, Math.PI), '#f3f7f8', 0, 0.55, -D / 2 + 0.06 + (i * (D - 0.12)) / 4);
  } else for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) p.s('wood').box(0.05, 0.17, 0.05, '#a9764a', x * (W / 2 - 0.06), 0, z * (D / 2 - 0.06));
  p.s(null);
}

function mill(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn', '#8abf56');
  const a = m.accent ?? '#8e5b3a';
  p.s('stone').cyl(0.5, 0.54, 0.22, '#b5ab9b', 0, 0.05, 0, 14).s('plaster').cyl(0.32, 0.46, 1.0, m.color ?? '#f1e3c6', 0, 0.27, 0, 14);
  p.s('wood').cyl(0.4, 0.4, 0.04, a, 0, 0.62, 0, 14);
  for (let i = 0; i < 10; i++) p.cyl(0.01, 0.01, 0.12, a, Math.cos(i * 0.628) * 0.52, 0.64, Math.sin(i * 0.628) * 0.52, 4);
  p.add(new THREE.TorusGeometry(0.52, 0.012, 4, 24), a, 0, 0.76, 0, 0, Math.PI / 2).cyl(0.54, 0.54, 0.025, shade(a, 1.15), 0, 0.62, 0, 20);
  p.s('roof').cone(0.42, 0.42, a, 0, 1.25, 0, 14).s('wood').add(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), '#5d4037', 0, 1.18, 0.42, 0, Math.PI / 2);
  door(p, 0, 0.27, 0.45, a, 0.18, 0.28);
  for (const s of [-1, 1]) p.win(s * 0.17, 0.92, 0.33, 0, 0.09, 0.13);
  for (let i = 0; i < 4; i++) p.s('cloth').ell(0.085, 0.07, 0.07, '#e6d5ae', W * 0.32 + (i % 2) * 0.13 - 0.06, 0.1 + Math.floor(i / 2) * 0.1, D * 0.33, 8);
  tree(p, -W * 0.38, -D * 0.36, 0.9); bush(p, -W * 0.36, D * 0.36, 0.1, '#4f8f36', '#ffd15c');
}

function factory(p: Parts, m: ModelSpec, W: number, D: number): void {
  const c = m.color ?? '#ddd', a = m.accent ?? '#888';
  lot(p, W, D, 'stone', '#c3baa9');
  const w = W * 0.72, d = D * 0.5, z0 = -D * 0.1;
  p.s('stone').bev(w + 0.05, 0.1, d + 0.05, '#9d968a', 0, 0.05, z0).s('brick').bev(w, 0.5, d, shade(c, 0.92), 0, 0.13, z0);
  p.windows(w, d, 0.13, 1, 0.5, { cz: z0, gap: 0.36, ww: 0.22, hh: 0.24, frame: shade(a, 0.7), skipFront: true });
  // Sheddach mit Oberlichtern
  const n = W > 2 ? 4 : 3, sw = w / n;
  for (let i = 0; i < n; i++) {
    const s = new THREE.Shape(); s.moveTo(-sw / 2, 0); s.lineTo(sw / 2, 0); s.lineTo(sw / 2, 0.24); s.closePath();
    const x = -w / 2 + (i + 0.5) * sw;
    p.s('roof').add(new THREE.ExtrudeGeometry(s, { depth: d + 0.04, bevelEnabled: false }).translate(0, 0, -(d + 0.04) / 2), a, x, 0.63, z0);
    p.glow = 0.9; p.s('glass').box(0.02, 0.17, d * 0.9, '#9fc6da', x + sw / 2 + 0.004, 0.66, z0); p.glow = 0;
  }
  p.s('brick').cyl(0.075, 0.11, 1.2, '#a8543f', W * 0.3, 0.05, -D * 0.34, 12).s('stone').cyl(0.095, 0.085, 0.07, '#d5cdbd', W * 0.3, 1.22, -D * 0.34, 12);
  const zf = z0 + d / 2;
  p.s('metal'); for (let i = 0; i < 6; i++) p.box(w * 0.3, 0.05, 0.025, i % 2 ? '#aab3ba' : '#c2cad0', -w * 0.2, 0.1 + i * 0.05, zf + 0.012);
  door(p, w * 0.14, 0.13, zf + 0.012, a, 0.16, 0.27);
  signBoard(p, a, w * 0.42, 0.47, zf + 0.03);
  p.s('metal').cyl(0.12, 0.12, 0.44, '#cfd6db', -W * 0.4, 0.05, -D * 0.32, 14).dome(0.12, '#b8c1c8', -W * 0.4, 0.49, -D * 0.32);
  for (let i = 0; i < 3; i++) p.s('wood').bev(0.17, 0.14, 0.17, ['#b98a5a', '#a9764a', '#c79a68'][i]!, W * 0.28 + (i === 2 ? 0.08 : i * 0.19), 0.05 + (i === 2 ? 0.14 : 0), D * 0.34, i * 0.15);
  p.s('metal').bev(0.3, 0.09, 0.17, a, -W * 0.22, 0.09, D * 0.34).bev(0.1, 0.15, 0.16, '#f4f6f8', -W * 0.22 + 0.17, 0.09, D * 0.34);
  for (const k of [-1, 1]) for (const j of [-1, 1]) p.s('plain').add(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8), '#23272b', -W * 0.2 + k * 0.12, 0.085, D * 0.34 + j * 0.08, 0, Math.PI / 2);
  p.s(null);
}

function barn(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn', '#8abf56');
  const c = m.color ?? '#b8322a', w = W * 0.66, d = D * 0.62;
  p.s('stone').bev(w + 0.05, 0.1, d + 0.05, '#a79f92', 0, 0.04, -D * 0.06).s('wood').bev(w, 0.55, d, c, 0, 0.12, -D * 0.06);
  p.gable(d + 0.14, w + 0.16, 0.42, '#5a4a42', 0, 0.65, -D * 0.06, Math.PI / 2, c);
  const zf = -D * 0.06 + d / 2;
  p.s('plain').box(0.5, 0.46, 0.02, '#fbf7ee', 0, 0.12, zf).s('wood').box(0.44, 0.42, 0.03, shade(c, 0.82), 0, 0.12, zf);
  for (const r of [-0.76, 0.76]) p.s('plain').add(new THREE.BoxGeometry(0.58, 0.03, 0.036), '#fbf7ee', 0, 0.33, zf, 0, 0, r);
  p.win(0, 0.72, zf + 0.03, 0, 0.13, 0.13, { lit: 0.8 });
  for (const [x, z] of [[0.4, 0.32], [0.4, 0.12], [-0.4, 0.36]] as const) p.s('cloth').add(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 12), '#e2bd55', x * W, 0.14, z * D, 0.4, 0, Math.PI / 2);
  tree(p, -W * 0.4, -D * 0.38, 0.8); p.s(null);
}

function silo(p: Parts, m: ModelSpec, W: number, D: number): void {
  lot(p, W, D, 'lawn', '#8abf56');
  for (const s of [-1, 1]) {
    p.s('stone').cyl(0.34, 0.36, 0.1, '#a79f92', s * W * 0.2, 0.04, 0, 20).s('metal').cyl(0.3, 0.3, 1.25 + (s > 0 ? 0.25 : 0), m.color ?? '#ddd', s * W * 0.2, 0.13, 0, 22);
    for (let i = 0; i < 6; i++) p.add(new THREE.TorusGeometry(0.303, 0.01, 4, 24), '#aeb7be', s * W * 0.2, 0.3 + i * 0.2, 0, 0, Math.PI / 2);
    p.s('metal').cone(0.33, 0.24, m.accent ?? '#888', s * W * 0.2, 1.38 + (s > 0 ? 0.25 : 0), 0, 22);
  }
  for (let i = 0; i < 9; i++) p.box(0.1, 0.012, 0.012, '#6d767d', W * 0.2, 0.25 + i * 0.14, 0.31);
  p.s('metal').add(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), '#c0392b', 0, 0.9, 0.26, 0, 0, 0.9).s(null);
}

function station(p: Parts, m: ModelSpec, W: number, D: number): void {
  const c = m.color ?? '#e8d6b8', a = m.accent ?? '#8b3a2f';
  lot(p, W, D, 'stone', '#c9c0af');
  const w = W * 0.56, d = D * 0.34, z0 = -D * 0.02;
  p.s('brick').bev(w, 0.6, d, '#b5694c', 0, 0.12, z0).s('stone').bev(w + 0.06, 0.1, d + 0.06, '#d5cdbd', 0, 0.05, z0).box(w + 0.05, 0.05, d + 0.05, c, 0, 0.7, z0);
  p.windows(w, d, 0.12, 1, 0.58, { cz: z0, gap: 0.36, ww: 0.2, hh: 0.32, skipFront: true });
  p.hip(w + 0.24, d + 0.24, 0.34, a, 0, 0.75, z0);
  const zf = z0 + d / 2;
  for (let i = -2; i <= 2; i++) if (i) p.win(i * w * 0.19, 0.25, zf, 0, 0.2, 0.3, { frame: c });
  door(p, 0, 0.12, zf + 0.012, '#3f5f4a', 0.26, 0.38);
  // Uhrturm
  p.s('brick').bev(0.4, 1.0, 0.4, '#b5694c', 0, 0.12, z0 + d * 0.12).s('stone').bev(0.46, 0.06, 0.46, c, 0, 1.12, z0 + d * 0.12);
  p.hip(0.54, 0.54, 0.36, a, 0, 1.18, z0 + d * 0.12);
  p.glow = 1; p.s('plain').add(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 22), '#fffbe9', 0, 0.96, z0 + d * 0.12 + 0.21, 0, Math.PI / 2); p.glow = 0;
  p.s('metal').box(0.012, 0.08, 0.05, '#2b2f36', 0, 0.96, z0 + d * 0.12 + 0.215).box(0.06, 0.012, 0.05, '#2b2f36', 0.025, 0.955, z0 + d * 0.12 + 0.215);
  // Bahnsteig hinten mit Dach und Gleis
  const zb = -D * 0.31;
  p.s('stone').bev(W * 0.94, 0.12, D * 0.2, '#d8cfbd', 0, 0.05, zb);
  for (let i = -3; i <= 3; i++) p.s('metal').cyl(0.018, 0.022, 0.42, '#4c5a50', i * W * 0.14, 0.17, zb, 6);
  p.s('metal').add(new THREE.BoxGeometry(W * 0.94, 0.03, D * 0.16), a, 0, 0.6, zb - D * 0.06, 0, 0.16).add(new THREE.BoxGeometry(W * 0.94, 0.03, D * 0.16), a, 0, 0.6, zb + D * 0.06, 0, -0.16);
  for (let i = 0; i < 16; i++) p.s('wood').box(0.07, 0.02, 0.26, '#6d4c41', -W * 0.47 + (i * W * 0.94) / 15, 0.05, -D * 0.44);
  for (const s of [-1, 1]) p.s('metal').box(W - 0.06, 0.03, 0.02, '#c7ced3', 0, 0.07, -D * 0.44 + s * 0.08);
  for (const s of [-1, 1]) { tree(p, s * W * 0.42, D * 0.32, 1.05, '#5a9a3f', 2); p.s('wood').box(0.34, 0.02, 0.1, '#b98a5a', s * W * 0.2, 0.14, D * 0.36).box(0.3, 0.09, 0.02, '#4c5a50', s * W * 0.2, 0.05, D * 0.36); }
  p.s(null);
}

function harbor(p: Parts, m: ModelSpec, W: number, D: number): void {
  p.s('stone').bev(W - 0.04, 0.14, D - 0.04, '#b0a797', 0, 0, 0, 0, 0.04);
  for (let i = 0; i < 9; i++) p.s('wood').box(0.18, 0.03, D * 0.94, i % 2 ? '#8a6244' : '#7a5538', -W / 2 + 0.14 + i * 0.19, 0.14, 0);
  for (let i = 0; i < 5; i++) p.s('wood').cyl(0.045, 0.05, 0.4, '#5d4330', -W / 2 + 0.05, -0.14, -D * 0.42 + i * D * 0.21, 8);
  p.s('wood').bev(W * 0.34, 0.5, D * 0.36, m.color ?? '#c9b79c', W * 0.27, 0.14, -D * 0.24).windows(W * 0.34, D * 0.36, 0.14, 1, 0.5, { cx: W * 0.27, cz: -D * 0.24, gap: 0.4 });
  p.gable(W * 0.34 + 0.16, D * 0.36 + 0.18, 0.3, m.accent ?? '#1f6f9f', W * 0.27, 0.63, -D * 0.24);
  door(p, W * 0.27, 0.14, -D * 0.06 + 0.012, '#c8432f', 0.2, 0.3);
  // Portalkran
  const y = '#f2a81c';
  p.s('metal');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.add(new THREE.BoxGeometry(0.06, 1.25, 0.06), y, -W * 0.2 + sx * 0.24, 0.76, -D * 0.12 + sz * 0.26, 0, sz * -0.12);
  p.box(0.6, 0.07, 0.34, y, -W * 0.2, 1.36, -D * 0.12).box(1.7, 0.07, 0.1, y, -W * 0.36, 1.46, -D * 0.12).bev(0.22, 0.2, 0.22, '#f4f6f8', -W * 0.1, 1.43, -D * 0.12);
  p.cyl(0.005, 0.005, 0.62, '#333a40', -W * 0.5, 0.84, -D * 0.12, 4).bev(0.3, 0.15, 0.15, '#c8432f', -W * 0.5, 0.7, -D * 0.12);
  const cc = ['#c8432f', '#2f7fb5', '#4a9a52', '#ee8b2d', '#7a5ea8'];
  for (let i = 0; i < 6; i++) p.bev(0.46, 0.18, 0.2, cc[i % 5]!, W * 0.06 + (i % 3) * 0.49, 0.14 + (i > 2 ? 0.185 : 0), D * 0.32);
  p.s('metal').cyl(0.012, 0.016, 0.7, '#4c5a60', W * 0.02, 0.14, D * 0.08, 6); p.glow = 1; p.s('plain').ell(0.05, 0.05, 0.05, '#fff0b8', W * 0.02, 0.88, D * 0.08, 8); p.glow = 0;
  p.s(null);
}

function airport(p: Parts, m: ModelSpec, W: number, D: number): void {
  const a = m.accent ?? '#2e86de';
  p.s('stone').bev(W - 0.04, 0.05, D - 0.04, '#b9bdc0', 0, 0, 0, 0, 0.05).s('plain').box(W * 0.97, 0.014, D * 0.24, '#4a5056', 0, 0.05, -D * 0.32);
  for (let i = 0; i < 11; i++) p.box(0.26, 0.004, 0.035, '#ffffff', -W * 0.44 + i * W * 0.088, 0.064, -D * 0.32);
  p.glow = 1; for (let i = 0; i < 14; i++) for (const s of [-1, 1]) p.ell(0.016, 0.016, 0.016, '#ffe9a8', -W * 0.46 + i * W * 0.071, 0.07, -D * 0.32 + s * D * 0.125, 5); p.glow = 0;
  // Terminal mit geschwungenem Dach
  p.glow = 0.8; p.s('glass').bev(W * 0.54, 0.42, D * 0.22, '#6fa3c4', -W * 0.14, 0.05, D * 0.12); p.glow = 0;
  p.s('metal').add(new THREE.CylinderGeometry(0.95, 0.95, W * 0.6, 26, 1, false, -0.52, 1.04).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), '#f4f7f9', -W * 0.14, -0.42, D * 0.12);
  for (let i = 0; i < 9; i++) p.box(0.03, 0.44, D * 0.23, '#dfe6eb', -W * 0.14 - W * 0.26 + i * W * 0.065, 0.05, D * 0.12);
  signBoard(p, a, W * 0.2, 0.34, D * 0.245);
  p.s('plaster').cyl(0.12, 0.17, 1.25, '#eef2f5', W * 0.33, 0.05, D * 0.12, 16); p.glow = 0.9; p.s('glass').cyl(0.27, 0.2, 0.24, '#7fb4d3', W * 0.33, 1.3, D * 0.12, 16); p.glow = 0;
  p.s('metal').cyl(0.29, 0.29, 0.04, '#f4f7f9', W * 0.33, 1.54, D * 0.12, 16).cyl(0.01, 0.01, 0.3, '#c8432f', W * 0.33, 1.58, D * 0.12, 5);
  const pl = new Parts(); planeShape(pl, a); p.add(pl.build(), '#fff', W * 0.1, 0.26, -D * 0.1, 2.6);
  for (const s of [-1, 1]) tree(p, s * W * 0.45, D * 0.4, 0.9, '#5a9a3f');
  p.s(null);
}
export function planeShape(p: Parts, a: string): void {
  p.s('metal').ell(0.62, 0.105, 0.105, '#f7f9fb', 0, 0, 0, 18).s('glass').ell(0.1, 0.05, 0.085, '#2f4b63', 0.47, 0.045, 0, 10);
  p.s('plain').add(new THREE.BoxGeometry(0.24, 0.018, 1.25), '#e6ecf1', 0.02, -0.03, 0).add(new THREE.BoxGeometry(0.16, 0.24, 0.02), a, -0.5, 0.13, 0, 0, 0, 0.35).box(0.13, 0.014, 0.42, a, -0.52, 0.03, 0);
  for (const s of [-1, 1]) p.s('metal').add(new THREE.CylinderGeometry(0.045, 0.04, 0.2, 10), a, 0.08, -0.075, s * 0.3, 0, 0, Math.PI / 2);
  p.glow = 0.9; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) p.s('glass').box(0.028, 0.03, 0.01, '#8fc0da', -0.32 + i * 0.08, 0.02, s * 0.1); p.glow = 0;
}

// ---------------------------------------------------------------- Deko
function decoTree(p: Parts, m: ModelSpec): void {
  const v = m.variant ?? 0, c = m.color ?? '#4f9a3a';
  if (v === 2 || v === 7) {
    p.s('wood').cyl(0.035, 0.055, 0.22, '#6d4c41', 0, 0, 0, 7).s('leaf');
    if (v === 7) p.cone(0.15, 0.95, c, 0, 0.12, 0, 10);
    else for (let i = 0; i < 4; i++) p.cone(0.34 - i * 0.07, 0.36, shade(c, 1 + i * 0.05), 0, 0.14 + i * 0.2, 0, 11, i);
    p.s(null);
    return;
  }
  if (v === 5) {
    for (let i = 0; i < 5; i++) p.s('wood').add(new THREE.CylinderGeometry(0.032 - i * 0.002, 0.038 - i * 0.002, 0.2, 7), '#a1805c', i * i * 0.007, 0.1 + i * 0.185, 0, 0, 0, -0.05 * i);
    for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) p.s('leaf').add(new THREE.BoxGeometry(0.17, 0.012, 0.1 - k * 0.028), shade(c, 1 + k * 0.06), 0.11 + Math.cos(i * 0.785) * (0.1 + k * 0.13), 0.99 - k * k * 0.035, Math.sin(i * 0.785) * (0.1 + k * 0.13), -i * 0.785, 0, -0.15 - k * 0.32);
    for (let i = 0; i < 3; i++) p.s('plain').ell(0.032, 0.036, 0.032, '#7a5136', 0.11 + Math.cos(i * 2) * 0.05, 0.93, Math.sin(i * 2) * 0.05, 7);
    p.s(null);
    return;
  }
  p.s('wood').cyl(0.03, 0.055, 0.42, v === 1 ? '#efece4' : '#6d4c41', 0, 0, 0, 7).add(new THREE.CylinderGeometry(0.014, 0.022, 0.24, 5), v === 1 ? '#efece4' : '#6d4c41', 0.08, 0.4, 0, 0, 0, -0.7);
  p.s('leaf').blob(0.27, c, 0, 0.62, 0, 0.2, 2).blob(0.19, shade(c, 1.1), 0.15, 0.74, 0.07, 0.2, 2).blob(0.18, shade(c, 0.92), -0.14, 0.7, -0.08, 0.2, 2).blob(0.14, shade(c, 1.16), 0, 0.88, 0.02, 0.2, 1);
  if (v === 4) for (let i = 0; i < 9; i++) p.s('plain').ell(0.034, 0.034, 0.034, '#d8322d', Math.cos(i * 2.4) * 0.27, 0.52 + (i % 4) * 0.1, Math.sin(i * 2.4) * 0.27, 7);
  if (v === 3) for (let i = 0; i < 12; i++) p.s('plain').ell(0.02, 0.008, 0.02, '#ffd0e0', Math.cos(i * 2.4) * (0.15 + (i % 3) * 0.1), 0.01, Math.sin(i * 2.4) * (0.15 + (i % 3) * 0.1), 5);
  p.s(null);
}

const bushAt = (p: Parts, x: number, z: number): void => bush(p, x, z, 0.09, '#4f8f36', '#ffffff');

function decoModel(p: Parts, m: ModelSpec, W: number, D: number): void {
  const c = m.color ?? '#888';
  switch (m.kind) {
    case 'tree':
      return decoTree(p, m);
    case 'flowers':
      p.s('wood').bev(0.88, 0.07, 0.88, '#9c7248', 0, 0, 0).s('cloth').bev(0.78, 0.085, 0.78, '#4f3422', 0, 0, 0);
      for (let i = 0; i < 25; i++) {
        const x = -0.31 + (i % 5) * 0.155 + (p.rnd() - 0.5) * 0.05, z = -0.31 + Math.floor(i / 5) * 0.155 + (p.rnd() - 0.5) * 0.05, h = 0.1 + p.rnd() * 0.05;
        p.s('leaf').cone(0.035, h, '#5a9a3c', x, 0.08, z, 5).s('plain').ell(0.042, 0.036, 0.042, i % 4 === 1 ? shade(c, 1.3) : c, x, 0.09 + h, z, 7).ell(0.014, 0.012, 0.014, '#ffd15c', x, 0.122 + h, z, 5);
      }
      p.s(null);
      return;
    case 'planter':
      p.cyl(0.22, 0.16, 0.25, '#bcaaa4', 0, 0, 0, 8);
      p.ball(0.2, '#66bb6a', 0, 0.32, 0);
      for (let i = 0; i < 4; i++) p.ball(0.06, c, Math.cos(i * 1.6) * 0.15, 0.38, Math.sin(i * 1.6) * 0.15, 3);
      return;
    case 'hedge':
      p.s('leaf').bev(0.94, 0.3, 0.32, c, 0, 0, 0, 0, 0.06);
      for (let i = 0; i < 7; i++) p.blob(0.1, shade(c, 1.08), -0.4 + i * 0.133, 0.29, (p.rnd() - 0.5) * 0.1, 0.2, 1);
      p.s(null);
      return;
    case 'topiary':
      p.cyl(0.12, 0.1, 0.12, '#a1887f', 0, 0, 0, 6);
      p.ball(0.26, c, 0, 0.36, 0);
      return;
    case 'bench':
      p.s('wood');
      for (let i = 0; i < 3; i++) p.box(0.74, 0.018, 0.055, c, 0, 0.17, 0.07 - i * 0.065).add(new THREE.BoxGeometry(0.74, 0.05, 0.016), c, 0, 0.24 + i * 0.062, -0.105 - i * 0.012, 0, -0.18);
      for (const s of [-1, 1]) p.s('metal').box(0.025, 0.17, 0.2, '#343b41', s * 0.31, 0, 0).add(new THREE.BoxGeometry(0.025, 0.26, 0.025), '#343b41', s * 0.31, 0.29, -0.125, 0, -0.18).box(0.03, 0.02, 0.2, '#343b41', s * 0.34, 0.25, 0);
      p.s(null);
      return;
    case 'lamp':
      p.s('metal').cyl(0.05, 0.065, 0.07, c, 0, 0, 0, 10).cyl(0.016, 0.026, 0.9, c, 0, 0.06, 0, 8);
      if (m.variant) {
        for (const s of [-1, 1]) p.add(new THREE.TorusGeometry(0.09, 0.012, 5, 10, Math.PI), c, s * 0.09, 0.93, 0);
        p.glow = 1;
        for (const s of [-1, 0, 1]) p.s('plain').ell(0.05, 0.06, 0.05, '#fff0b8', s * 0.18, s ? 0.88 : 1.02, 0, 9);
      } else {
        p.box(0.2, 0.02, 0.03, c, 0.08, 0.95, 0).cone(0.075, 0.05, c, 0.17, 0.92, 0, 10);
        p.glow = 1;
        p.s('plain').ell(0.045, 0.045, 0.045, '#fff0b8', 0.17, 0.905, 0, 9);
      }
      p.glow = 0;
      p.s(null);
      return;
    case 'fence':
      p.s('wood');
      for (let i = -3; i <= 3; i++) p.box(0.055, 0.27, 0.024, c, i * 0.142, 0, 0).add(new THREE.ConeGeometry(0.037, 0.04, 4), c, i * 0.142, 0.29, 0, Math.PI / 4);
      p.box(1, 0.028, 0.018, shade(c, 0.9), 0, 0.08, -0.018).box(1, 0.028, 0.018, shade(c, 0.9), 0, 0.19, -0.018).s(null);
      return;
    case 'fountain': {
      const r = m.variant ? 0.8 : 0.4;
      p.s('stone').cyl(r, r + 0.05, 0.16, c, 0, 0, 0, 24).s('glass').cyl(r - 0.06, r - 0.06, 0.02, '#4fb8e0', 0, 0.145, 0, 24);
      p.s('stone').cyl(0.05, 0.09, 0.4, c, 0, 0.14, 0, 10).cyl(r * 0.45, r * 0.2, 0.06, c, 0, 0.52, 0, 18).s('glass').cyl(r * 0.4, r * 0.4, 0.012, '#7fd0ee', 0, 0.575, 0, 18);
      for (let i = 0; i < 8; i++) p.s('glass').ell(0.014, 0.13, 0.014, '#d3f1fb', Math.cos(i * 0.785) * r * 0.5, 0.38, Math.sin(i * 0.785) * r * 0.5, 5);
      p.s(null);
      return; // Wasserstrahl: siehe animSpec
    }
    case 'statue':
      p.s('stone').bev(0.46, 0.1, 0.46, '#bdb5a6', 0, 0, 0).bev(0.34, 0.26, 0.34, '#d3cabb', 0, 0.1, 0);
      p.s('metal').cone(0.13, 0.36, c, 0, 0.36, 0, 12).ell(0.075, 0.12, 0.055, c, 0, 0.72, 0, 12).ell(0.055, 0.06, 0.055, c, 0, 0.87, 0, 12).ell(0.045, 0.03, 0.045, c, 0, 0.93, -0.02, 8);
      p.add(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 7), c, 0.11, 0.86, 0, 0, 0, -0.5).add(new THREE.CylinderGeometry(0.018, 0.022, 0.2, 7), c, -0.08, 0.66, 0.02, 0, 0, -0.25);
      p.glow = 1;
      p.s('plain').ell(0.04, 0.05, 0.04, '#fff0b8', 0.18, 1.01, 0, 8);
      p.glow = 0;
      p.s(null);
      return;
    case 'sculpture':
      p.box(0.4, 0.12, 0.4, '#e0e0e0', 0, 0, 0);
      p.add(new THREE.TorusKnotGeometry(0.16, 0.05, 32, 5), c, 0, 0.45, 0);
      return;
    case 'obelisk':
      p.box(0.4, 0.15, 0.4, '#bcaaa4', 0, 0, 0).box(0.2, 1.1, 0.2, c, 0, 0.15, 0);
      p.cone(0.15, 0.2, c, 0, 1.25, 0, 4, Math.PI / 4);
      return;
    case 'playground':
      p.box(W - 0.1, 0.03, D - 0.1, '#f6d58e', 0, 0, 0);
      for (const [x, z] of [[-0.4, -0.4], [0.2, -0.4], [-0.4, 0.2], [0.2, 0.2]]) p.cyl(0.03, 0.03, 0.7, c, x!, 0, z!, 5);
      p.box(0.7, 0.05, 0.7, '#ff7043', -0.1, 0.7, -0.1);
      p.add(new THREE.BoxGeometry(0.2, 0.03, 0.8), '#29b6f6', 0.45, 0.35, 0.3, 0, 0.7, 0);
      p.cone(0.45, 0.3, '#fdd835', -0.1, 0.75, -0.1, 4, Math.PI / 4);
      return;
    case 'swing':
      for (const s of [-1, 1]) p.add(new THREE.BoxGeometry(0.04, 0.8, 0.04), c, s * 0.35, 0.38, 0, 0, 0.2 * s);
      p.box(0.8, 0.04, 0.04, c, 0, 0.76, 0);
      p.box(0.18, 0.03, 0.1, '#795548', 0, 0.25, 0);
      return;
    case 'sandbox':
      p.box(0.8, 0.12, 0.8, '#a1887f', 0, 0, 0).box(0.7, 0.13, 0.7, c, 0, 0, 0);
      p.cone(0.12, 0.12, '#e6c27a', 0.1, 0.13, 0.1, 6);
      return;
    case 'pavilion':
      p.cyl(0.85, 0.85, 0.1, '#e0e0e0', 0, 0, 0, 8);
      for (let i = 0; i < 6; i++) p.cyl(0.04, 0.04, 0.8, c, Math.cos((i / 6) * 6.28) * 0.7, 0.1, Math.sin((i / 6) * 6.28) * 0.7, 5);
      p.cone(1.0, 0.45, m.accent ?? '#4c8c4a', 0, 0.9, 0, 6);
      return;
    case 'pond':
      p.cyl(0.85, 0.9, 0.05, '#8d6e63', 0, 0, 0, 12).cyl(0.8, 0.8, 0.02, c, 0, 0.04, 0, 12);
      for (let i = 0; i < 4; i++) p.cyl(0.1, 0.1, 0.01, '#66bb6a', Math.cos(i * 1.7) * 0.45, 0.065, Math.sin(i * 1.7) * 0.45, 6);
      p.ball(0.04, '#f48fb1', 0.45, 0.08, 0.1, 3);
      return;
    case 'flag':
      p.cyl(0.02, 0.025, 1.3, '#bdbdbd', 0, 0, 0, 5).box(0.4, 0.25, 0.02, c, 0.2, 1.0, 0);
      return;
    case 'stall':
      p.box(0.7, 0.35, 0.45, '#a1887f', 0, 0, 0);
      for (const s of [-1, 1]) p.box(0.03, 0.5, 0.03, '#795548', s * 0.33, 0.35, 0.2);
      p.add(new THREE.BoxGeometry(0.8, 0.04, 0.6), c, 0, 0.85, 0.05, 0, -0.2);
      for (let i = 0; i < 3; i++) p.ball(0.07, ['#e53935', '#fdd835', '#43a047'][i]!, -0.2 + i * 0.2, 0.42, 0.05, 3);
      return;
    case 'busstop':
      p.box(0.8, 0.03, 0.4, '#bdbdbd', 0, 0, 0);
      p.box(0.75, 0.6, 0.03, '#b3e5fc', 0, 0.03, -0.17).box(0.85, 0.04, 0.45, c, 0, 0.63, 0);
      p.box(0.5, 0.04, 0.15, '#8d6e63', 0, 0.2, -0.08);
      return;
    case 'mailbox':
      p.cyl(0.025, 0.025, 0.4, '#616161', 0, 0, 0, 5).box(0.2, 0.25, 0.15, c, 0, 0.4, 0);
      return;
    case 'bikerack':
      for (let i = 0; i < 3; i++) p.add(new THREE.TorusGeometry(0.13, 0.015, 4, 10, Math.PI), c, -0.25 + i * 0.25, 0, 0);
      p.add(new THREE.TorusGeometry(0.1, 0.012, 4, 10), '#e53935', -0.25, 0.12, 0.08);
      p.add(new THREE.TorusGeometry(0.1, 0.012, 4, 10), '#e53935', -0.05, 0.12, 0.08);
      return;
    case 'picnic':
      p.box(0.7, 0.04, 0.4, c, 0, 0.3, 0);
      for (const s of [-1, 1]) p.box(0.7, 0.04, 0.12, c, 0, 0.16, s * 0.3).box(0.04, 0.3, 0.35, c, s * 0.3, 0, 0);
      return;
    case 'cart':
      p.box(0.6, 0.35, 0.35, c, 0, 0.12, 0);
      for (const s of [-1, 1]) p.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), '#424242', s * 0.2, 0.1, 0.19, 0, Math.PI / 2);
      if (m.variant === 2) for (let i = 0; i < 5; i++) p.ball(0.08, ['#ff80ab', '#ffd54f', '#b39ddb'][i % 3]!, -0.2 + i * 0.1, 0.52, 0, 3);
      else p.add(new THREE.ConeGeometry(0.5, 0.3, 4), m.variant ? '#e53935' : '#ffffff', 0, 0.85, 0, Math.PI / 4).cyl(0.02, 0.02, 0.4, '#9e9e9e', 0, 0.47, 0, 4);
      return;
    case 'umbrella':
      p.cyl(0.02, 0.02, 0.8, '#eeeeee', 0, 0, 0, 4).cone(0.45, 0.2, c, 0, 0.75, 0, 8);
      return;
    case 'deckchair':
      p.add(new THREE.BoxGeometry(0.3, 0.04, 0.6), c, 0, 0.18, 0, 0, 0.5);
      p.box(0.3, 0.15, 0.04, '#bcaaa4', 0, 0, 0.2).box(0.3, 0.25, 0.04, '#bcaaa4', 0, 0, -0.2);
      return;
    case 'arch':
      p.add(new THREE.TorusGeometry(0.38, 0.06, 6, 14, Math.PI), '#558b2f', 0, 0.35, 0);
      for (let i = 0; i < 6; i++) p.ball(0.06, c, Math.cos((i / 5) * Math.PI) * 0.38, 0.35 + Math.sin((i / 5) * Math.PI) * 0.38, 0.05, 3);
      for (const s of [-1, 1]) p.box(0.1, 0.35, 0.1, '#558b2f', s * 0.38, 0, 0);
      return;
    case 'birdbath':
      p.cyl(0.06, 0.1, 0.35, c, 0, 0, 0, 6).cyl(0.22, 0.12, 0.08, c, 0, 0.35, 0, 10).cyl(0.18, 0.18, 0.01, '#4fc3f7', 0, 0.43, 0, 10);
      return;
    case 'clockpost':
      p.cyl(0.05, 0.07, 1.0, c, 0, 0, 0, 6).box(0.3, 0.3, 0.12, c, 0, 1.0, 0);
      p.add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12), '#ffffff', 0, 1.15, 0.07, 0, Math.PI / 2);
      return;
    case 'path':
      p.s(m.variant === 2 ? 'cloth' : 'stone').bev(0.98, 0.03, 0.98, c, 0, 0, 0, 0, 0.03).s(null);
      return;
    case 'snowman':
      p.ball(0.22, c, 0, 0.2, 0).ball(0.16, c, 0, 0.5, 0).ball(0.11, c, 0, 0.72, 0);
      p.cone(0.03, 0.12, '#ff7043', 0, 0.72, 0.1, 5).cyl(0.1, 0.1, 0.12, '#212121', 0, 0.8, 0, 8);
      return;
    case 'xmastree':
      p.cyl(0.05, 0.05, 0.15, '#6d4c41', 0, 0, 0, 5);
      for (let i = 0; i < 3; i++) p.cone(0.38 - i * 0.09, 0.4, c, 0, 0.12 + i * 0.25, 0, 8);
      p.glow = 0.7;
      for (let i = 0; i < 7; i++) p.ball(0.04, ['#e53935', '#ffd54f', '#42a5f5'][i % 3]!, Math.cos(i * 2) * (0.28 - i * 0.03), 0.25 + i * 0.1, Math.sin(i * 2) * (0.28 - i * 0.03), 3);
      p.cone(0.06, 0.1, '#ffd54f', 0, 0.9, 0, 5);
      p.glow = 0;
      return;
    case 'pumpkins':
      for (const [x, z, r] of [[-0.15, 0, 0.16], [0.15, 0.05, 0.14], [0, -0.15, 0.12], [0, 0.05, 0.11]]) p.ball(r!, c, x!, r! + (x === 0 && z === 0.05 ? 0.22 : 0), z!);
      p.box(0.5, 0.15, 0.3, '#e6c27a', 0.15, 0, 0.25);
      return;
    case 'leaves':
      for (let i = 0; i < 5; i++) p.cone(0.25 - i * 0.03, 0.18, i % 2 ? c : '#e67e22', (i - 2) * 0.08, 0, (i % 2) * 0.1, 6);
      return;
    case 'eggs':
      p.cyl(0.3, 0.25, 0.1, '#a1887f', 0, 0, 0, 10);
      for (let i = 0; i < 5; i++) p.add(new THREE.SphereGeometry(0.07, 6, 5).scale(1, 1.3, 1), ['#a29bfe', '#ff7675', '#55efc4', '#ffeaa7', '#74b9ff'][i]!, Math.cos(i * 1.25) * 0.15, 0.15, Math.sin(i * 1.25) * 0.15);
      return;
    case 'beachchair':
      p.box(0.5, 0.25, 0.4, '#f5f5f5', 0, 0, 0).box(0.55, 0.6, 0.1, c, 0, 0.1, -0.18);
      p.add(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 8, 1, false, 0, Math.PI), c, 0, 0.7, -0.05, 0, 0, Math.PI / 2);
      return;
    case 'maypole':
      p.cyl(0.2, 0.24, 0.08, '#8d6e63', 0, 0, 0, 10);
      p.cyl(0.035, 0.045, 1.9, c, 0, 0.08, 0, 8);
      p.add(new THREE.TorusGeometry(0.16, 0.035, 5, 12), '#66bb6a', 0, 1.7, 0, 0, Math.PI / 2);
      for (let i = 0; i < 6; i++) p.ball(0.05, ['#ff6b9d', '#ffd54f', '#4fc3f7'][i % 3]!, Math.cos(i) * 0.16, 1.72, Math.sin(i) * 0.16, 3);
      p.cone(0.18, 0.4, '#2f6b3a', 0, 1.95, 0, 7);
      return; // Bänderkranz dreht sich
    case 'carousel':
      p.cyl(W * 0.42, W * 0.44, 0.1, '#e0d6c4', 0, 0, 0, 16);
      p.cyl(0.06, 0.06, 1.0, '#ffd54f', 0, 0.1, 0, 8);
      return; // Dach und Pferde drehen sich
    case 'lanterns':
      for (const sx of [-1, 1]) p.cyl(0.035, 0.045, 1.1, c, sx * 0.4, 0, 0, 6);
      p.add(new THREE.TorusGeometry(0.4, 0.03, 5, 14, Math.PI), c, 0, 1.1, 0);
      p.glow = 1;
      for (let i = 0; i < 5; i++) {
        const a = (i / 4) * Math.PI;
        p.ball(0.07, ['#ff8a3d', '#ffd54f', '#ff5252'][i % 3]!, Math.cos(a) * 0.4, 1.0 + Math.sin(a) * 0.4, 0, 3);
      }
      p.glow = 0;
      return;
    case 'rink':
      p.box(W * 0.96, 0.05, D * 0.96, '#ffffff', 0, 0, 0).box(W * 0.86, 0.02, D * 0.86, c, 0, 0.05, 0);
      for (const [x, z, col] of [[-0.3, 0.2, '#e53935'], [0.35, -0.25, '#1e88e5'], [0.1, 0.45, '#43a047']] as [number, number, string][]) {
        p.box(0.1, 0.22, 0.08, col, x, 0.07, z).ball(0.06, '#f1c27d', x, 0.36, z, 3);
      }
      p.glow = 0.9;
      for (const [x, z] of [[-W * 0.47, -D * 0.47], [W * 0.47, -D * 0.47], [-W * 0.47, D * 0.47], [W * 0.47, D * 0.47]] as [number, number][]) p.ball(0.06, '#fff59d', x, 0.75, z, 3);
      p.glow = 0;
      for (const [x, z] of [[-W * 0.47, -D * 0.47], [W * 0.47, -D * 0.47], [-W * 0.47, D * 0.47], [W * 0.47, D * 0.47]] as [number, number][]) p.cyl(0.02, 0.025, 0.7, '#37474f', x, 0.05, z, 5);
      return;
    case 'charger':
      p.box(0.8, 0.04, 0.8, '#b0bec5', 0, 0, 0).box(0.7, 0.012, 0.3, '#43a047', 0, 0.04, 0.2);
      p.box(0.22, 0.62, 0.16, c, 0, 0.04, -0.22).box(0.24, 0.06, 0.18, '#263238', 0, 0.66, -0.22);
      p.glow = 0.8;
      p.box(0.14, 0.14, 0.02, '#4fc3f7', 0, 0.42, -0.135);
      p.glow = 0;
      p.add(new THREE.TorusGeometry(0.1, 0.015, 4, 10, Math.PI), '#263238', 0.13, 0.3, -0.18, Math.PI / 2, 0, 0);
      return;
    case 'windturbine': {
      p.cyl(0.18, 0.2, 0.08, '#b0bec5', 0, 0, 0, 10);
      p.cyl(0.035, 0.07, 2.2, c, 0, 0.08, 0, 8);
      p.box(0.12, 0.12, 0.28, c, 0, 2.25, 0);
      return; // Rotor dreht sich: siehe animSpec
    }
    case 'solar':
      p.box(W * 0.98, 0.03, D * 0.98, '#9e9e9e', 0, 0, 0);
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          const x = (i - 0.5) * W * 0.48;
          const z = (j - 0.5) * D * 0.48;
          p.cyl(0.03, 0.03, 0.25, '#616161', x, 0, z + 0.15, 5);
          p.add(new THREE.BoxGeometry(W * 0.42, 0.03, D * 0.36), c, x, 0.32, z, 0, -0.45);
          for (let k = 0; k < 3; k++) p.add(new THREE.BoxGeometry(W * 0.42, 0.035, 0.012), '#cfd8dc', x, 0.32 + (k - 1) * 0.05, z + (k - 1) * D * 0.11, 0, -0.45);
        }
      return;
    case 'scooter':
      p.box(0.9, 0.03, 0.5, '#cfd8dc', 0, 0, 0).box(0.06, 0.55, 0.06, '#37474f', -0.4, 0.03, -0.18);
      p.glow = 0.6;
      p.box(0.04, 0.16, 0.24, c, -0.4, 0.45, -0.18);
      p.glow = 0;
      for (let i = 0; i < 3; i++) {
        const x = -0.2 + i * 0.25;
        p.box(0.07, 0.03, 0.36, c, x, 0.07, 0.02).cyl(0.012, 0.012, 0.42, '#37474f', x, 0.07, 0.18, 5);
        p.box(0.2, 0.02, 0.02, '#37474f', x, 0.49, 0.18);
        for (const z of [-0.14, 0.18]) p.add(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 8), '#212121', x, 0.05, z, 0, 0, Math.PI / 2);
      }
      return;
    case 'gnome':
      p.s('stone').cyl(0.2, 0.22, 0.04, '#b9b0a0', 0, 0, 0, 12).s('cloth').cone(0.13, 0.24, '#2f6fb5', 0, 0.04, 0, 12).s('plain').ell(0.075, 0.075, 0.07, '#f0c39a', 0, 0.3, 0, 12).ell(0.07, 0.085, 0.05, '#fbfaf6', 0, 0.25, 0.04, 10).ell(0.02, 0.02, 0.02, '#e58a7a', 0, 0.305, 0.075, 7).s('cloth').cone(0.085, 0.26, c, 0, 0.33, 0, 12);
      for (const s of [-1, 1]) p.s('plain').ell(0.009, 0.012, 0.006, '#22282f', s * 0.028, 0.325, 0.066, 5).ell(0.035, 0.03, 0.05, '#4a342a', s * 0.045, 0.05, 0.1, 7);
      p.s(null);
      return;
    case 'haybale':
      p.s('cloth').add(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 18), c, 0, 0.22, 0, 0.3, 0, Math.PI / 2).bev(0.3, 0.18, 0.2, shade(c, 0.92), 0.22, 0, 0.26, 0.4).s(null);
      animal(p, 'hen', 0, 0, 0.6, '#c0392b');
      return;
    case 'rowboat':
      p.s('wood').ell(0.44, 0.17, 0.19, c, 0, 0.14, 0, 16).s('cloth').ell(0.38, 0.06, 0.15, '#4f3422', 0, 0.25, 0, 14);
      for (let i = 0; i < 9; i++) p.s('leaf').cone(0.04, 0.1, '#5a9a3c', -0.28 + i * 0.07, 0.27, (i % 3 - 1) * 0.06, 5).s('plain').ell(0.036, 0.032, 0.036, ['#ff6f91', '#ffd15c', '#ffffff'][i % 3]!, -0.28 + i * 0.07, 0.38, (i % 3 - 1) * 0.06, 7);
      p.s('wood').add(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 5), '#c79a68', 0.1, 0.24, 0.2, 0.3, 0, 1.45).s(null);
      return;
    case 'friendbench':
      decoModel(p, { kind: 'bench', color: c }, W, D);
      p.glow = 0.8;
      for (const s of [-1, 1]) p.s('plain').ell(0.05, 0.055, 0.025, '#ff4f78', s * 0.032, 0.54, -0.13, 10);
      p.add(new THREE.ConeGeometry(0.07, 0.1, 10).rotateX(Math.PI), '#ff4f78', 0, 0.47, -0.13);
      p.glow = 0;
      bushAt(p, -0.4, 0.05); bushAt(p, 0.4, 0.05);
      return;
    case 'lighttree':
      p.s('stone').cyl(0.3, 0.34, 0.08, '#cfc6b4', 0, 0, 0, 16).s('wood').cyl(0.03, 0.055, 0.6, '#efe7d8', 0, 0.06, 0, 8);
      for (let i = 0; i < 5; i++) p.add(new THREE.CylinderGeometry(0.01, 0.018, 0.4, 5), '#efe7d8', Math.cos(i * 1.257) * 0.13, 0.72, Math.sin(i * 1.257) * 0.13, -i * 1.257, 0, -0.7);
      p.glow = 1;
      for (let i = 0; i < 22; i++) p.s('plain').ell(0.036, 0.036, 0.036, ['#ffd76a', '#fff3c4', '#ffb86a'][i % 3]!, Math.cos(i * 2.4) * (0.12 + (i % 5) * 0.055), 0.72 + ((i * 7) % 10) * 0.036, Math.sin(i * 2.4) * (0.12 + (i % 5) * 0.055), 7);
      p.glow = 0;
      p.s(null);
      return;
    default:
      p.bev(0.5, 0.5, 0.5, c, 0, 0, 0);
  }
}

const BIG: Record<string, (p: Parts, m: ModelSpec, W: number, D: number) => void> = {
  house, tower, villa, shop, civic, plaza, stage, greenhouse, zoo, stadium, funpark, lighthouse, wheel, clocktower, plot, pasture, mill, factory, barn, silo, station, harbor, airport,
};

const geoCache = new Map<string, THREE.BufferGeometry>();

/** Bewegtes Teilmodell: liegt um den Ursprung und wird am Drehpunkt um eine Achse gedreht (oder pulsiert). */
export interface AnimPart {
  geo: THREE.BufferGeometry;
  at: [number, number, number];
  axis: 'x' | 'y' | 'z';
  speed: number;
  pulse?: boolean;
}
export interface AnimSpec {
  parts: AnimPart[];
  /** Schornsteine (lokal), aus denen beim Arbeiten Rauch steigt. */
  smoke: [number, number, number][];
}
const animCache = new Map<string, AnimSpec | null>();

/** Animationen eines Gebäudes (gecacht). null = statisch. */
export function animSpec(def: BuildingDef): AnimSpec | null {
  if (animCache.has(def.id)) return animCache.get(def.id)!;
  const m = def.model;
  const W = def.w, D = def.h;
  const parts: AnimPart[] = [];
  const smoke: [number, number, number][] = [];
  switch (m.kind) {
    case 'windturbine': {
      const p = new Parts().ball(0.06, m.color ?? '#fff', 0, 0, 0, 3);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        p.add(new THREE.BoxGeometry(0.06, 0.75, 0.015), i ? (m.color ?? '#fff') : '#ef5350', Math.sin(a) * 0.38, Math.cos(a) * 0.38, 0.03, 0, 0, -a);
      }
      parts.push({ geo: p.build(), at: [0, 2.31, 0.16], axis: 'z', speed: 1.8 });
      break;
    }
    case 'mill': {
      const p = new Parts();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        p.add(new THREE.BoxGeometry(0.05, 0.5, 0.02), '#6d4c41', Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0, 0, 0, -a);
        p.add(new THREE.BoxGeometry(0.16, 0.42, 0.015), '#f5f0e6', Math.sin(a) * 0.32 + Math.cos(a) * 0.07, Math.cos(a) * 0.32 - Math.sin(a) * 0.07, 0.015, 0, 0, -a);
      }
      parts.push({ geo: p.build(), at: [0, 1.05, 0.56], axis: 'z', speed: 0.9 });
      break;
    }
    case 'wheel': {
      const r = W * 0.42;
      const p = new Parts().s('metal').add(new THREE.TorusGeometry(r, 0.028, 6, 40), m.color ?? '#fff', 0, 0, 0.11).add(new THREE.TorusGeometry(r, 0.028, 6, 40), m.color ?? '#fff', 0, 0, -0.11);
      p.glow = 1;
      for (let i = 0; i < 24; i++) p.s('plain').ell(0.022, 0.022, 0.022, ['#ffe08a', '#ff9fb5', '#a8e6ff'][i % 3]!, Math.cos((i / 24) * 6.283) * r, Math.sin((i / 24) * 6.283) * r, 0.14, 5);
      p.glow = 0;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        p.add(new THREE.BoxGeometry(0.03, r * 2, 0.03), '#e0e0e0', 0, 0, 0, 0, 0, a);
        p.box(0.2, 0.2, 0.2, ['#ff6b9d', '#4fc3f7', '#ffd54f', '#81c784'][i % 4]!, Math.cos(a) * r, Math.sin(a) * r - 0.1, 0);
      }
      parts.push({ geo: p.build(), at: [0, r + 0.3, 0], axis: 'z', speed: 0.25 });
      break;
    }
    case 'fountain': {
      const big = !!m.variant;
      const p = new Parts().cone(0.09, 0.32, '#b3e5fc', 0, 0, 0, 7).ball(0.07, '#e1f5fe', 0, 0.3, 0, 3);
      parts.push({ geo: p.build(), at: [0, 0.6, 0], axis: 'y', speed: big ? 5 : 6, pulse: true });
      break;
    }
    case 'maypole': {
      const p = new Parts();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        p.add(new THREE.BoxGeometry(0.02, 1.0, 0.05), ['#ff6b9d', '#ffd54f', '#4fc3f7', '#81c784'][i % 4]!, Math.cos(a) * 0.3, -0.5, Math.sin(a) * 0.3, -a, 0, 0.3);
      }
      parts.push({ geo: p.build(), at: [0, 1.7, 0], axis: 'y', speed: 0.7 });
      break;
    }
    case 'carousel': {
      const r = W * 0.36;
      const p = new Parts().cone(r + 0.12, 0.4, m.color ?? '#ff6b9d', 0, 0.9, 0, 12).cyl(r + 0.12, r + 0.12, 0.08, m.accent ?? '#ffd54f', 0, 0.82, 0, 12);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        p.cyl(0.015, 0.015, 0.72, '#eeeeee', x, 0.1, z, 4);
        p.box(0.22, 0.12, 0.08, ['#ffffff', '#8d6e63', '#ffd54f'][i % 3]!, x, 0.3 + (i % 2) * 0.08, z, -a + Math.PI / 2);
      }
      parts.push({ geo: p.build(), at: [0, 0.1, 0], axis: 'y', speed: 0.8 });
      break;
    }
    case 'factory':
      smoke.push([W * 0.3, 1.34, -D * 0.34]);
      break;
  }
  const spec = parts.length || smoke.length ? { parts, smoke } : null;
  animCache.set(def.id, spec);
  return spec;
}

/** Geometrie für ein Gebäude in lokalen Koordinaten (Mitte der Grundfläche, Boden y=0, unrotiert). */
export function buildingGeometry(def: BuildingDef): THREE.BufferGeometry {
  let g = geoCache.get(def.id);
  if (!g) {
    const p = new Parts();
    const fn = BIG[def.model.kind];
    if (fn) fn(p, def.model, def.w, def.h);
    else decoModel(p, def.model, def.w, def.h);
    g = p.build();
    geoCache.set(def.id, g);
  }
  return g;
}

export function scaffoldGeometry(w: number, h: number): THREE.BufferGeometry {
  const k = `scaffold${w}x${h}`;
  let g = geoCache.get(k);
  if (!g) {
    const p = new Parts();
    p.s('cloth').bev(w - 0.08, 0.05, h - 0.08, '#a58a68', 0, 0, 0).s(null);
    const H = Math.min(1.4, 0.4 + Math.max(w, h) * 0.25);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.box(0.06, H, 0.06, '#d7a86e', sx * (w / 2 - 0.25), 0.06, sz * (h / 2 - 0.25));
    for (let y = 0.4; y < H; y += 0.4) {
      p.box(w - 0.5, 0.04, 0.05, '#d7a86e', 0, y, h / 2 - 0.25).box(w - 0.5, 0.04, 0.05, '#d7a86e', 0, y, -h / 2 + 0.25);
      p.box(0.05, 0.04, h - 0.5, '#d7a86e', w / 2 - 0.25, y, 0).box(0.05, 0.04, h - 0.5, '#d7a86e', -w / 2 + 0.25, y, 0);
    }
    p.box(w * 0.5, H * 0.5, h * 0.5, '#e0d6c8', 0, 0.06, 0);
    p.box(0.3, 0.2, 0.3, '#8d6e63', w * 0.3, 0.06, h * 0.3).box(0.25, 0.25, 0.25, '#ffb300', -w * 0.3, 0.06, h * 0.32);
    for (let i = 0; i < 5; i++) p.box(0.05, 0.25, 0.05, i % 2 ? '#ff7043' : '#ffffff', -w / 2 + 0.1 + i * 0.2, 0.06, h / 2 - 0.08);
    g = p.build();
    geoCache.set(k, g);
  }
  return g;
}

/** Pflanzen auf einem Acker: Stufe 0 (Keimling) bis 2 (reif), 3 = verwelkt. */
export function cropGeometry(id: string, color: string, stage: number, w: number, h: number): THREE.BufferGeometry {
  const k = `crop${id}${stage}${w}${h}`;
  let g = geoCache.get(k);
  if (!g) {
    const p = new Parts();
    const s = [0.35, 0.7, 1, 0.8][stage]!, ripe = stage === 2, dead = stage === 3;
    const green = dead ? '#9a8354' : '#5f9f3f', fruit = dead ? '#7a6440' : color;
    const tall = ['weizen', 'mais', 'sonnenblume', 'kaffee', 'kakao', 'traube', 'baumwolle'].includes(id);
    const cols = id === 'weizen' ? 9 : tall ? 6 : 5;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < 6; j++) {
        const x = -w / 2 + 0.24 + (i * (w - 0.48)) / (cols - 1) + (p.rnd() - 0.5) * 0.05, z = -h / 2 + 0.22 + (j * (h - 0.44)) / 5 + (p.rnd() - 0.5) * 0.03, lean = dead ? 0.5 : (p.rnd() - 0.5) * 0.12;
        const H = (tall ? (id === 'weizen' ? 0.3 : 0.4) : 0.13) * s * (0.88 + p.rnd() * 0.24);
        p.s('leaf');
        if (id === 'weizen') {
          p.add(new THREE.ConeGeometry(0.014, H, 4), ripe ? '#d9b04a' : green, x, 0.1 + H / 2, z, 0, 0, lean);
          if (stage) p.ell(0.017, 0.055 * s, 0.017, ripe ? color : fruit, x, 0.1 + H, z, 5);
        } else if (tall) {
          p.add(new THREE.CylinderGeometry(0.01, 0.016, H, 5), dead ? green : '#6b8f3f', x, 0.1 + H / 2, z, 0, 0, lean);
          for (let q = 0; q < 3; q++) p.add(new THREE.ConeGeometry(0.03 * s, 0.17 * s, 4), green, x + Math.cos(q * 2.1 + i) * 0.045 * s, 0.1 + H * (0.4 + q * 0.18), z + Math.sin(q * 2.1 + i) * 0.045 * s, -(q * 2.1 + i), 0, -1.0);
          if (ripe || dead) {
            p.s('plain');
            if (id === 'sonnenblume') { p.add(new THREE.CylinderGeometry(0.07, 0.07, 0.014, 12), fruit, x, 0.1 + H, z, 0, 1.0).add(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 10), '#5a3a22', x, 0.102 + H, z + 0.004, 0, 1.0); }
            else for (let q = 0; q < 3; q++) p.ell(id === 'mais' ? 0.02 : 0.03, id === 'mais' ? 0.055 : 0.032, id === 'mais' ? 0.02 : 0.03, fruit, x + Math.cos(q * 2.1) * 0.035, 0.1 + H * (0.55 + q * 0.17), z + Math.sin(q * 2.1) * 0.035, 6);
          }
        } else {
          for (let q = 0; q < 4; q++) p.add(new THREE.ConeGeometry(0.03 * s, 0.13 * s, 4), id === 'salat' && !dead ? shade(color, 1.05) : green, x + Math.cos(q * 1.57 + i) * 0.04 * s, 0.1 + 0.045 * s, z + Math.sin(q * 1.57 + i) * 0.04 * s, -(q * 1.57 + i), 0, -0.75);
          if (stage && id !== 'salat') { const r = id === 'kuerbis' ? 0.075 : 0.034; p.s('plain').ell(r * s, r * 0.86 * s, r * s, stage === 1 ? '#a8c06a' : fruit, x + 0.03, 0.1 + r * 0.7, z + 0.03, 8); }
        }
      }
    g = p.build();
    geoCache.set(k, g);
  }
  return g;
}

/** kind: 0 Auto, 1 Lieferwagen, 2 Bus */
export function carGeometry(color: string, kind: number): THREE.BufferGeometry {
  const k = `car${color}${kind}`;
  let g = geoCache.get(k);
  if (!g) {
    const p = new Parts();
    const L = kind === 2 ? 0.74 : kind === 1 ? 0.48 : 0.42, W = kind === 2 ? 0.22 : 0.19;
    p.s('metal').bev(L, 0.085, W, color, 0, 0.05, 0, 0, 0.03);
    if (kind === 0) p.s('glass').bev(L * 0.52, 0.075, W * 0.88, '#2f4b63', -L * 0.04, 0.135, 0, 0, 0.035).s('metal').bev(L * 0.4, 0.014, W * 0.8, color, -L * 0.05, 0.208, 0, 0, 0.03);
    else if (kind === 1) p.s('plain').bev(L * 0.64, 0.19, W, '#f7f5ef', -L * 0.17, 0.1, 0, 0, 0.02).box(L * 0.4, 0.06, W + 0.004, color, -L * 0.17, 0.16, 0).s('glass').bev(L * 0.24, 0.1, W * 0.9, '#2f4b63', L * 0.29, 0.135, 0);
    else p.s('metal').bev(L, 0.15, W, color, 0, 0.13, 0, 0, 0.03).s('glass').box(L * 0.92, 0.075, W + 0.006, '#2f4b63', 0, 0.175, 0).s('plain').bev(L * 0.94, 0.02, W * 0.9, '#fbfaf6', 0, 0.28, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.s('plain').add(new THREE.CylinderGeometry(0.043, 0.043, 0.035, 12), '#1f2327', sx * L * 0.3, 0.045, sz * W * 0.46, 0, Math.PI / 2).add(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8), '#c7ced3', sx * L * 0.3, 0.045, sz * W * 0.46, 0, Math.PI / 2);
    p.glow = 1;
    for (const s of [-1, 1]) p.ell(0.014, 0.018, 0.022, '#fff6d8', L / 2, 0.095, s * W * 0.32, 6).ell(0.008, 0.014, 0.02, '#ff5a4a', -L / 2, 0.095, s * W * 0.32, 6);
    p.glow = 0;
    g = p.build();
    geoCache.set(k, g);
  }
  return g;
}
