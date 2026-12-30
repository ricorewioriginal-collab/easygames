// Kleinteile mit Schrift und Bild (Tafeln, Uhren, Fahrpläne, Plakate, Graffiti) aus einer selbst gezeichneten Atlas-Textur.
import * as THREE from 'three';
import { hasDom } from './dom';
import type { GeoBuf, RGB, V3 } from './geo';

type Cell = [number, number, number, number]; // x, y, Breite, Höhe in 64-px-Feldern (Atlas 16 × 16)
export const AD = {
  dw: (d: number): Cell => [d, 0, 1, 1], db: (d: number): Cell => [d, 1, 1, 1],
  white: [10.2, 0.2, 0.6, 0.6] as Cell, black: [11.2, 0.2, 0.6, 0.6] as Cell, blue: [12.2, 0.2, 0.6, 0.6] as Cell, yellow: [13.2, 0.2, 0.6, 0.6] as Cell, red: [14.2, 0.2, 0.6, 0.6] as Cell,
  cross: [10, 1, 4, 1] as Cell,
  wrw: [0, 2, 1, 2] as Cell, tri: [1, 2, 1, 1] as Cell, ne2: [2, 2, 2, 3] as Cell, bake3: [4, 2, 1, 3] as Cell, bake2: [5, 2, 1, 3] as Cell, bake1: [6, 2, 1, 3] as Cell, ne5: [7, 2, 1, 1.5] as Cell,
  clock: [8, 2, 2, 2] as Cell, info: [10, 2, 1, 1] as Cell, stairs: [11, 2, 1, 1] as Cell, lift: [12, 2, 1, 1] as Cell, bike: [13, 2, 1, 1] as Cell, sbar: [14, 2, 2, 1] as Cell,
  abfahrt: [0, 5, 2, 3] as Cell, ankunft: [2, 5, 2, 3] as Cell,
  ad: (k: number): Cell => [4 + (k % 6) * 2, 5, 2, 3],
  lcd: (k: number): Cell => [(k % 2) * 8, 8 + (k >> 1), 8, 1],
  graf: (k: number): Cell => [(k % 4) * 4, 10, 4, 2],
  door: [0, 12, 2, 3] as Cell, vend: [2, 12, 2, 3] as Cell, grille: [4, 12, 2, 2] as Cell, board: [6, 12, 6, 3] as Cell, plate: [12, 12, 4, 1] as Cell,
};

/** Viereck mit Atlasbild: a unten links, b unten rechts, c oben rechts, d oben links (vom Betrachter aus) */
export function decal(g: GeoBuf, c: Cell, a: V3, b: V3, cc: V3, d: V3, nx: number, ny: number, nz: number, lit = 0, col: RGB = [1, 1, 1]) {
  const e = 0.004, u0 = c[0] / 16 + e / 4, u1 = (c[0] + c[2]) / 16 - e / 4, v1 = 1 - c[1] / 16 - e / 4, v0 = 1 - (c[1] + c[3]) / 16 + e / 4;
  g.use(0, lit); g.quad(a, b, cc, d, col, nx, ny, nz, [u0, v0, u1, v0, u1, v1, u0, v1]); g.use(0, 0);
}
/** Tafel an Punkt (Unterkante Mitte), Vorderseite Richtung (fx, fz) */
export function board(g: GeoBuf, c: Cell, x: number, y: number, z: number, fx: number, fz: number, w: number, h: number, lit = 0, off = 0) {
  const rx = fz * w / 2, rz = -fx * w / 2, X = x + fx * off, Z = z + fz * off;
  decal(g, c, [X - rx, y, Z - rz], [X + rx, y, Z + rz], [X + rx, y + h, Z + rz], [X - rx, y + h, Z - rz], fx, 0, fz, lit);
}

export function atlasTexture(): THREE.CanvasTexture | null {
  if (!hasDom()) return null;
  const S = 1024, U = 64, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d'); if (!g) return null;
  const F = '"Helvetica Neue",Arial,sans-serif';
  const R = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x * U, y * U, w * U, h * U); };
  const T = (s: string, x: number, y: number, px: number, c: string, al: CanvasTextAlign = 'center', w = '700') => { g.font = `${w} ${px}px ${F}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x * U, y * U); };
  const poly = (p: number[], c: string) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * U, p[i + 1] * U); g.fill(); };
  const clip = (x: number, y: number, w: number, h: number, f: () => void) => { g.save(); g.beginPath(); g.rect(x * U, y * U, w * U, h * U); g.clip(); f(); g.restore(); };
  for (let d = 0; d < 10; d++) { T(String(d), d + 0.5, 0.54, 60, '#fff'); T(String(d), d + 0.5, 1.54, 60, '#111'); }
  R(10, 0, 1, 1, '#fff'); R(11, 0, 1, 1, '#0b0c0d'); R(12, 0, 1, 1, '#12357c'); R(13, 0, 1, 1, '#f4c400'); R(14, 0, 1, 1, '#c5201c');
  R(10, 1, 4, 1, '#f7f7f7'); R(10, 1, 0.55, 1, '#c5201c'); R(13.45, 1, 0.55, 1, '#c5201c');
  // Mastschild weiß-rot-weiß, Dreieck, Vorsignaltafel, Baken, Haltetafel
  R(0, 2, 1, 2, '#f4f4f4'); R(0, 2.62, 1, 0.76, '#c5201c');
  poly([1.02, 2.05, 1.98, 2.05, 1.5, 2.95], '#111'); poly([1.14, 2.12, 1.86, 2.12, 1.5, 2.8], '#ffcf00');
  R(2, 2, 2, 3, '#111'); R(2.1, 2.1, 1.8, 2.8, '#f6f6f6'); poly([2.25, 2.25, 3.75, 2.25, 3, 3.45], '#111'); poly([2.6, 2.42, 3.4, 2.42, 3, 3.08], '#f6f6f6'); poly([2.25, 4.75, 3.75, 4.75, 3, 3.55], '#111'); poly([2.6, 4.58, 3.4, 4.58, 3, 3.92], '#f6f6f6');
  for (const [k, n] of [[4, 3], [5, 2], [6, 1]]) clip(k, 2, 1, 3, () => { R(k, 2, 1, 3, '#f4f4f4'); for (let i = 0; i < n; i++) { const y = 2.55 + i * 0.75; poly([k, y + 0.42, k + 1, y - 0.02, k + 1, y + 0.3, k, y + 0.74], '#111'); } });
  R(7, 2, 1, 1.5, '#111'); T('H', 7.5, 2.8, 62, '#fff');
  // Bahnhofsuhr (neutral)
  g.fillStyle = '#20242a'; g.beginPath(); g.arc(9 * U, 3 * U, 63, 0, 7); g.fill(); g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(9 * U, 3 * U, 57, 0, 7); g.fill();
  for (let i = 0; i < 12; i++) { g.save(); g.translate(9 * U, 3 * U); g.rotate(i * Math.PI / 6); g.fillStyle = '#16181b'; g.fillRect(i % 3 ? -2 : -3.5, -52, i % 3 ? 4 : 7, 15); g.restore(); }
  for (const [a, l, w] of [[-1.05, 30, 7], [0.95, 46, 5]]) { g.save(); g.translate(9 * U, 3 * U); g.rotate(a); g.fillStyle = '#16181b'; g.fillRect(-w / 2, -l, w, l + 8); g.restore(); }
  for (const [k, s] of [[10, 'i'], [11, '⇅'], [12, '▣'], [13, 'P']] as [number, string][]) { R(k, 2, 1, 1, '#12357c'); T(s, k + 0.5, 2.54, 44, '#fff'); }
  R(14, 2, 2, 1, '#12357c'); T('A  –  C', 15, 2.54, 30, '#fff');
  // Fahrpläne
  for (const [k, t, bg] of [[0, 'Abfahrt', '#f6d21a'], [2, 'Ankunft', '#f3f3ef']] as [number, string, string][]) {
    R(k, 5, 2, 3, bg); T(t, k + 1, 5.22, 20, '#111'); g.fillStyle = '#222';
    for (let r = 0; r < 26; r++) for (let c = 0; c < 2; c++) { g.fillRect((k + 0.1 + c * 0.95) * U, (5.45 + r * 0.095) * U, 12, 2.4); g.fillRect((k + 0.33 + c * 0.95) * U, (5.45 + r * 0.095) * U, 18 + (r * 7 + c * 11) % 18, 2.4); }
  }
  // Plakate (eigene Motive)
  const ads: [string, string, string, string][] = [['#0b2a55', '#ffb13b', 'RicoReWi', 'Radio hören'], ['#d8472b', '#ffe9c9', 'Kaffee', '& Kuchen'], ['#16664a', '#d9f2c4', 'Ab ins', 'Grüne'], ['#f0c33c', '#23262b', 'easygames', 'spielen'], ['#5a2f86', '#ffd6f2', 'Museum', 'bei Nacht'], ['#1c8ac0', '#ffffff', 'Ans Meer', 'mit dem Zug']];
  ads.forEach(([bg, fg, a, bb], k) => { const x = 4 + k * 2; clip(x, 5, 2, 3, () => { R(x, 5, 2, 3, '#e8e8e4'); R(x + 0.06, 5.06, 1.88, 2.88, bg); g.globalAlpha = 0.55; g.fillStyle = fg; g.beginPath(); g.arc((x + 1.3) * U, 6.3 * U, 44, 0, 7); g.fill(); g.globalAlpha = 0.3; poly([x + 0.06, 7.1, x + 0.8, 6.3, x + 1.3, 6.9, x + 1.94, 6.4, x + 1.94, 7.94, x + 0.06, 7.94], '#000'); g.globalAlpha = 1; T(a, x + 1, 7.25, 23, fg); T(bb, x + 1, 7.6, 17, fg, 'center', '500'); }); });
  // Zugzielanzeiger
  [['14:05', 'RE 5', 'über Bonn  Koblenz'], ['14:12', 'S 3', 'Innenstadt'], ['14:27', 'FV 9', 'Fernverkehr  Nord'], ['14:33', 'RB 26', 'alle Halte']].forEach(([t, l, z], k) => { const x = (k % 2) * 8, y = 8 + (k >> 1); R(x, y, 8, 1, '#0c2c8c'); T(t, x + 0.2, y + 0.54, 34, '#fff', 'left'); T(l, x + 2.0, y + 0.54, 34, '#fff', 'left'); T(z, x + 4.1, y + 0.54, 27, '#fff', 'left', '500'); });
  // Graffiti (abstrakt)
  const gc = [['#e6348b', '#fff'], ['#2ac3e8', '#14213d'], ['#8bd23a', '#1d1d1d'], ['#f2a01e', '#5c1a8a']];
  gc.forEach(([a, bb], k) => clip(k * 4, 10, 4, 2, () => { g.lineJoin = 'round'; g.lineCap = 'round'; for (const [lw, c] of [[30, bb], [20, a], [5, '#ffffff']] as [number, string][]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); for (let i = 0; i <= 9; i++) { const x = (k * 4 + 0.4 + i * 0.355) * U, y = (11 + Math.sin(i * 2.3 + k * 1.9) * 0.62) * U; if (i) g.quadraticCurveTo(x - 20, y + Math.cos(i * 3 + k) * 26, x, y); else g.moveTo(x, y); } g.stroke(); } }));
  // Tür, Automat, Gitter, Schaukasten, Nummernschild
  R(0, 12, 2, 3, '#3b4148'); R(0.12, 12.12, 0.82, 2.8, '#8fa6b3'); R(1.06, 12.12, 0.82, 2.8, '#8fa6b3'); R(0.84, 13.4, 0.08, 0.5, '#ddd'); R(1.08, 13.4, 0.08, 0.5, '#ddd');
  R(2, 12, 2, 3, '#b3201d'); R(2.15, 12.2, 1.2, 1.9, '#141a20'); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) R(2.22 + c * 0.28, 12.3 + r * 0.45, 0.2, 0.32, ['#e8b23a', '#3aa0e8', '#e85a3a', '#7ad05a'][(r * 3 + c) % 4]); R(3.5, 12.4, 0.36, 0.5, '#dfe6ea'); R(2.15, 14.3, 1.2, 0.45, '#0c0e10');
  R(4, 12, 2, 2, '#53595e'); for (let r = 0; r < 12; r++) R(4.1, 12.1 + r * 0.155, 1.8, 0.07, '#1e2226');
  R(6, 12, 6, 3, '#dfe2e2'); R(6.15, 12.15, 5.7, 2.7, '#f8f8f4'); g.strokeStyle = '#c5201c'; g.lineWidth = 4; g.beginPath(); g.moveTo(6.4 * U, 14.3 * U); g.bezierCurveTo(8 * U, 12.4 * U, 9 * U, 14.8 * U, 11.6 * U, 12.6 * U); g.stroke(); g.strokeStyle = '#1c5aa8'; g.beginPath(); g.moveTo(6.4 * U, 12.6 * U); g.lineTo(11.4 * U, 14.4 * U); g.stroke();
  R(12, 12, 4, 1, '#f5f5f5'); T('EG · RR 2026', 14, 12.54, 34, '#111');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
