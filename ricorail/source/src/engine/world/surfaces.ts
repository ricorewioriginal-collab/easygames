// Oberflächen: alle Texturen liegen in EINER Array-Textur (RGBA8: Helligkeit, Normal x, Normal y, Rauheit).
// Dadurch genügt ein Material (ein Draw-Call je Kachel) für Gleis, Häuser, Bahnsteige, Masten usw.
import * as THREE from 'three';
import { hasDom } from './dom';

/** Texturschichten (Reihenfolge = Index im Array) */
export const SURF = {
  flat: 0, grass: 1, forest: 2, rock: 3, dirt: 4, sand: 5, snow: 6, asphalt: 7, slabs: 8, cobble: 9, wall: 10, plaster: 11, wood: 12, bark: 13,
  ballast: 14, bed: 15, concrete: 16, brick: 17, tiles: 18, metal: 19, crop: 20,
} as const;
/** Fensterstile (Schichten hinter den Oberflächen) */
export const WIN = { none: 0, old: 1, modern: 2, band: 3, shop: 4, arch: 5, hall: 6, /** blankes Metall */ polish: 7, /** Glas mit Himmelsschein */ sky: 8, /** nachts von Bahnsteigleuchten erhellt */ lit: 9 } as const;
const FILES = Object.keys(SURF).slice(1);
export const WIN_BASE = FILES.length + 1;
const LAYERS = WIN_BASE + 6;
/** Kachelgröße in Metern je Schicht (Teiler von 500 m, damit Chunkgrenzen nahtlos sind) */
export const TILE = [4, 4, 5, 10, 5, 4, 5, 5, 4, 2, 4, 4, 2, 2, 2, 2, 4, 1.25, 4, 2.5, 10];

let tex: THREE.DataArrayTexture | null = null;
let loading: Promise<void> | null = null;
export const surfaceTexture = () => tex;

/** Texturen laden (einmal je Seite); size = Kantenlänge je Schicht */
export function loadSurfaces(size: 256 | 512, prog?: (f: number) => void): Promise<void> {
  if (tex && tex.image.width >= size || !hasDom()) return Promise.resolve();
  if (loading) return loading;
  loading = build(size, prog).catch((e) => { console.warn('Oberflächen nicht geladen', e); }).then(() => { loading = null; });
  return loading;
}

async function build(size: number, prog?: (f: number) => void) {
  const n = size * size * 4, data = new Uint8Array(n * LAYERS);
  // Vorgabe: glatte, neutrale Fläche
  for (let i = 0; i < data.length; i += 4) { data[i] = 128; data[i + 1] = 128; data[i + 2] = 128; data[i + 3] = 150; }
  const c = document.createElement('canvas'); c.width = size * 2; c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  let done = 0;
  const imgs = await Promise.all(FILES.map((f) => new Promise<HTMLImageElement | null>((res) => {
    const im = new Image(); im.onload = () => { prog?.(++done / FILES.length); res(im); }; im.onerror = () => { prog?.(++done / FILES.length); res(null); }; im.src = `./assets/tex/${f}.webp`;
  })));
  imgs.forEach((im, k) => {
    if (!im) return;
    g.drawImage(im, 0, 0, size * 2, size);
    const px = g.getImageData(0, 0, size * 2, size).data, off = (k + 1) * n;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      // Zeilen umdrehen: v = 0 liegt unten
      const o = off + ((size - 1 - y) * size + x) * 4, a = (y * size * 2 + x) * 4, b = a + size * 4;
      data[o] = px[a]; data[o + 1] = px[b]; data[o + 2] = px[b + 1]; data[o + 3] = Math.max(20, px[b + 2]);
    }
  });
  for (let w = 0; w < 6; w++) windowLayer(data.subarray((WIN_BASE + w) * n, (WIN_BASE + w + 1) * n), size, w + 1);
  tex?.dispose();
  tex = new THREE.DataArrayTexture(data, size, size, LAYERS);
  tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
}

/** Fensterschicht: Alpha 0 = Wand (durchsichtig), ~128 = Rahmen/Faschen, 255 = Glas */
function windowLayer(out: Uint8Array, S: number, style: number) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const R = (x: number, y: number, w: number, h: number, v: number, a: number) => { g.fillStyle = `rgb(${v},${a},0)`; g.fillRect(x * S, y * S, w * S, h * S); };
  g.fillStyle = 'rgb(128,0,0)'; g.fillRect(0, 0, S, S);
  const FR = 128, GL = 255;
  const sash = (x: number, y: number, w: number, h: number, cols: number, rows: number, fr = 210, t = 0.018) => {
    R(x, y, w, h, fr, FR);
    const cw = (w - t * (cols + 1)) / cols, ch = (h - t * (rows + 1)) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const gx = x + t + i * (cw + t), gy = y + t + j * (ch + t);
      const gr = g.createLinearGradient(0, gy * S, 0, (gy + ch) * S); gr.addColorStop(0, `rgb(60,${GL},0)`); gr.addColorStop(1, `rgb(110,${GL},0)`);
      g.fillStyle = gr; g.fillRect(gx * S, gy * S, cw * S, ch * S);
    }
  };
  switch (style) {
    case 1: // Altbau: Faschen, Sohlbank, zweiflügelig mit Oberlicht
      R(0.25, 0.16, 0.5, 0.62, 165, FR); R(0.22, 0.77, 0.56, 0.045, 185, FR); R(0.24, 0.13, 0.52, 0.035, 180, FR);
      sash(0.31, 0.2, 0.38, 0.17, 2, 1, 225); sash(0.31, 0.37, 0.38, 0.4, 2, 1, 225); break;
    case 2: // Neubau: breites Fenster, dunkler Rahmen
      sash(0.14, 0.22, 0.72, 0.5, 2, 1, 70, 0.014); R(0.12, 0.72, 0.76, 0.02, 90, FR); break;
    case 3: // Bandfassade / Glas
      sash(0, 0.24, 1, 0.56, 3, 1, 80, 0.012); break;
    case 4: // Laden, Schaufenster mit Tür
      R(0, 0, 1, 0.17, 95, FR); sash(0.05, 0.2, 0.56, 0.72, 2, 1, 60, 0.02); sash(0.66, 0.2, 0.28, 0.78, 1, 1, 60, 0.03); break;
    case 5: { // Rundbogen (Empfangsgebäude)
      const arc = (m: number, v: number, a: number) => { g.fillStyle = `rgb(${v},${a},0)`; g.beginPath(); g.arc(0.5 * S, 0.4 * S, (0.3 + m) * S, Math.PI, 0); g.lineTo((0.8 + m) * S, 0.9 * S); g.lineTo((0.2 - m) * S, 0.9 * S); g.fill(); };
      arc(0.06, 170, FR); arc(0, 215, FR); arc(-0.025, 85, GL);
      for (const x of [0.4, 0.6]) R(x - 0.01, 0.1, 0.02, 0.8, 215, FR); R(0.2, 0.4, 0.6, 0.025, 215, FR); R(0.2, 0.66, 0.6, 0.02, 215, FR); break; }
    default: // Hallenverglasung: schmale Sprossen
      sash(0, 0, 1, 1, 4, 3, 60, 0.012);
  }
  const px = g.getImageData(0, 0, S, S).data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = (y * S + x) * 4, o = ((S - 1 - y) * S + x) * 4;
    out[o] = px[a]; out[o + 1] = 128; out[o + 2] = 128; out[o + 3] = px[a + 1];
    // Laibungsschatten: Kante Wand→Fenster
    if (px[a + 1] > 100 && y > 2 && px[a - 2 * S * 4 + 1] < 60) out[o] = 40;
  }
}
