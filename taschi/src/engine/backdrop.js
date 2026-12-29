// Horizont je Gebiet: gemalte Panoramen (Berge, Inseln, Windpark, Vulkane, Kristalle …)
// auf zwei Ringen um die Kamera. Unendlich weit weg, immer hinter dem Gelände,
// Farben folgen Himmel, Nebel und Tageszeit. Dazu ein Vogelschwarm in Tagesgebieten.
import { THREE } from './three.js';
import { createRng } from '../core/rng.js';
import { globalUniforms } from './materials.js';

const W = 2048, H = 512, BASE = 470;   // BASE: Horizontlinie im Bild
// R = Helligkeit, G = Deckung, B = Eigenleuchten (Fenster, Lava, Kristalle)
function layer(draw, seed) {
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const a = mk(), m = mk(), g = mk(), A = a.getContext('2d'), M = m.getContext('2d'), G = g.getContext('2d'), rng = createRng('bd' + seed);
  A.fillStyle = '#808080'; A.fillRect(0, 0, W, H);
  const api = {
    rng,
    // Fläche mit Verlauf (hell oben → dunkel unten); tone 0…1; überlappt den Rand, damit das Bild nahtlos kachelt
    poly(pts, t0, t1 = t0 * 0.75, cover = 1) {
      let lo = H; for (const p of pts) lo = Math.min(lo, p[1]);
      for (const off of [-W, 0, W]) for (const [c, isA] of [[A, 1], [M, 0]]) {
        if (isA) { const gr = c.createLinearGradient(0, lo, 0, BASE); gr.addColorStop(0, gray(t0)); gr.addColorStop(1, gray(t1)); c.fillStyle = gr; } else c.fillStyle = `rgba(255,255,255,${cover})`;
        c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + off, y)); c.closePath(); c.fill();
      }
    },
    circle(x, y, r, t, sy = 1, cover = 1) { for (const off of [-W, 0, W]) for (const [c, isA] of [[A, 1], [M, 0]]) { if (isA) { const gr = c.createRadialGradient(x + off - r * 0.3, y - r * 0.4 * sy, r * 0.1, x + off, y, r); gr.addColorStop(0, gray(Math.min(1, t * 1.25))); gr.addColorStop(1, gray(t * 0.8)); c.fillStyle = gr; } else c.fillStyle = `rgba(255,255,255,${cover})`; c.beginPath(); c.ellipse(x + off, y, r, r * sy, 0, 0, 7); c.fill(); } },
    line(x0, y0, x1, y1, w, t) { for (const off of [-W, 0, W]) for (const [c, isA] of [[A, 1], [M, 0]]) { c.strokeStyle = isA ? gray(t) : '#fff'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + off, y0); c.lineTo(x1 + off, y1); c.stroke(); } },
    glow(x, y, r, k = 1) { for (const off of [-W, 0, W]) { const gr = G.createRadialGradient(x + off, y, 0, x + off, y, r); gr.addColorStop(0, `rgba(255,255,255,${k})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); G.globalCompositeOperation = 'lighter'; G.fillStyle = gr; G.beginPath(); G.arc(x + off, y, r, 0, 7); G.fill(); } },
    // Höhenzug aus Sinuswellen, garantiert nahtlos; f(t) liefert die Kante für eigene Formen
    ridge(h, amp, rough, t0, t1, seedK = 1) { const P = []; const k = [2, 3, 5, 9, 17, 31, 57].map((n, i) => [n, rng.next() * 6.283, amp * Math.pow(rough, i)]); for (let x = 0; x <= W; x += 6) { let y = h; for (const [n, p, a] of k) y += Math.sin(x / W * 6.28318 * n * seedK + p) * a * 0.5; P.push([x, BASE - Math.max(4, y)]); } this.poly([...P, [W, H], [0, H]], t0, t1); return P; },
    // Bergspitze mit Licht- und Schattenseite, optional Schneekappe
    peak(x, w, h, t, { snow = 0, seed: s = 1, jag = 0.12 } = {}) {
      const top = [x, BASE - h], L = [], R = []; const n = 9;
      for (let i = 1; i <= n; i++) { const u = i / n; L.push([x - w * u * (0.86 + rng.next() * jag), BASE - h * (1 - u) + (rng.next() - 0.5) * h * jag * 0.7]); R.push([x + w * u * (0.86 + rng.next() * jag), BASE - h * (1 - u) + (rng.next() - 0.5) * h * jag * 0.7]); }
      const mid = []; for (let i = 1; i <= 5; i++) mid.push([x + (i % 2 ? 1 : -1) * w * 0.07 * i, BASE - h * (1 - i / 5)]);
      this.poly([top, ...L, [x, BASE]], t, t * 0.85); this.poly([top, ...R, [x, BASE], ...mid.slice().reverse()], t * 0.66, t * 0.72);
      if (snow) { const k = Math.max(1, Math.round(n * snow)), zig = []; const a = L[k - 1], b = R[k - 1]; for (let i = 1; i < 7; i++) zig.push([b[0] + (a[0] - b[0]) * i / 7, (a[1] + b[1]) / 2 + (i % 2 ? h * 0.07 : -h * 0.05)]); this.poly([top, ...R.slice(0, k), ...zig, ...L.slice(0, k).reverse()], 1, 0.94); this.poly([top, ...R.slice(0, k), [x + w * 0.05, BASE - h * (1 - k / n)]], 0.8, 0.78); }
      void s;
    },
    trees(y, n, h0, t, round = true) { for (let i = 0; i < n; i++) { const x = (i + rng.next()) / n * W, h = h0 * (0.6 + rng.next() * 0.7), yy = BASE - y; if (round) this.circle(x, yy - h * 0.5, h * 0.62, t * (0.85 + rng.next() * 0.3), 0.85); else this.poly([[x, yy - h * 1.6], [x + h * 0.42, yy + 6], [x - h * 0.42, yy + 6]], t * (0.9 + rng.next() * 0.3), t * 0.6); } }
  };
  draw(api);
  const da = A.getImageData(0, 0, W, H).data, dm = M.getImageData(0, 0, W, H).data, dg = G.getImageData(0, 0, W, H).data, out = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = (y * W + x) * 4, d = ((H - 1 - y) * W + x) * 4; out[d] = da[s]; out[d + 1] = dm[s + 3]; out[d + 2] = dg[s + 3] * (dg[s] / 255); out[d + 3] = 255; }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const gray = (t) => { const v = Math.max(0, Math.min(255, Math.round(t * 255))); return `rgb(${v},${v},${v})`; };

const windmill = (p, x, h, y = 0) => { const top = BASE - y - h; p.line(x, BASE - y, x, top, Math.max(2, h * 0.045), 0.95); const a = p.rng.next() * 2; for (let i = 0; i < 3; i++) p.line(x, top, x + Math.cos(a + i * 2.094) * h * 0.5, top + Math.sin(a + i * 2.094) * h * 0.5, Math.max(2, h * 0.03), 1); p.circle(x, top, h * 0.04, 1); };
const island = (p, x, y, w, t) => { p.poly([[x - w, y], [x - w * 0.6, y + w * 0.3], [x - w * 0.2, y + w * 0.72], [x + w * 0.05, y + w * 0.95], [x + w * 0.35, y + w * 0.55], [x + w * 0.75, y + w * 0.22], [x + w, y]], t * 0.78, t * 0.5); p.circle(x, y, w, t * 1.1, 0.16); for (let i = 0; i < 5; i++) p.circle(x + (p.rng.next() - 0.5) * w * 1.3, y - w * 0.16, w * (0.12 + p.rng.next() * 0.1), t); };
const HORIZONS = {
  hills: [[(p) => { p.ridge(92, 58, 0.5, 0.95, 0.8); }, (p) => { p.ridge(44, 36, 0.52, 0.86, 0.62); p.trees(38, 70, 15, 0.62); }], [0x9fc4a4, 0x6fa860]],
  islands: [[(p) => { p.ridge(3, 1, 0.4, 0.9, 0.9); for (const [x, w, h] of [[260, 170, 88], [820, 110, 54], [1360, 230, 128], [1820, 90, 44]]) { p.peak(x, w, h, 0.95, { jag: 0.2 }); p.circle(x - w * 0.5, BASE + 4, w * 0.6, 0.8, 0.3); } }, (p) => { for (const [x, w] of [[560, 76], [1090, 56], [1660, 92]]) { p.circle(x, BASE + 4, w, 0.72, 0.36); for (let i = 0; i < 5; i++) { const tx = x + (i - 2) * w * 0.27, th = 30 + i % 3 * 12; p.line(tx, BASE - w * 0.24, tx + 5, BASE - w * 0.24 - th, 2.5, 0.5); for (let k = 0; k < 6; k++) p.line(tx + 5, BASE - w * 0.24 - th, tx + 5 + Math.cos(k * 1.05) * 14, BASE - w * 0.24 - th + Math.sin(k * 1.05) * 8, 3, 0.62); } } for (const x of [330, 1250, 1960]) { p.poly([[x, BASE - 34], [x + 22, BASE - 5], [x, BASE - 5]], 1, 1); p.poly([[x - 3, BASE - 28], [x - 17, BASE - 5], [x - 3, BASE - 5]], 0.92, 0.92); p.poly([[x - 21, BASE - 4], [x + 25, BASE - 4], [x + 17, BASE + 5], [x - 14, BASE + 5]], 0.5, 0.45); } }], [0x8fb8d4, 0x6aa88a]],
  windfarm: [[(p) => { p.ridge(40, 26, 0.45, 0.95, 0.85); for (let i = 0; i < 11; i++) windmill(p, 80 + i * 186 + p.rng.next() * 60, 74 + p.rng.next() * 44, 34); }, (p) => { p.ridge(18, 14, 0.5, 0.85, 0.7); for (let i = 0; i < 9; i++) { const x = 60 + i * 228; p.line(x, BASE, x, BASE - 84, 3, 0.45); p.line(x - 22, BASE - 72, x + 22, BASE - 72, 3, 0.45); p.line(x - 16, BASE - 56, x + 16, BASE - 56, 3, 0.45); } p.trees(14, 34, 15, 0.6); }], [0xb8c8b8, 0xb0b25e]],
  pagoda: [[(p) => { p.ridge(104, 74, 0.5, 0.98, 0.85); p.peak(1420, 330, 262, 0.98, { snow: 0.36, jag: 0.07 }); }, (p) => { p.ridge(38, 30, 0.5, 0.9, 0.72); p.trees(30, 74, 17, 0.95); for (const [x, k] of [[380, 1], [1010, 0.72], [1760, 0.86]]) for (let i = 0; i < 5; i++) { const y = BASE - 34 - i * 27 * k, w = (50 - i * 7) * k; p.poly([[x - w * 0.58, y], [x + w * 0.58, y], [x + w * 0.58, y - 18 * k], [x - w * 0.58, y - 18 * k]], 0.72, 0.62); p.poly([[x - w, y - 14 * k], [x - w * 0.5, y - 27 * k], [x + w * 0.5, y - 27 * k], [x + w, y - 14 * k]], 0.34, 0.3); p.glow(x, y - 8 * k, 11 * k, 0.55); } }], [0xc8b8dc, 0xe2a2be]],
  treeline: [[(p) => { p.ridge(72, 36, 0.5, 0.95, 0.8); p.trees(70, 130, 30, 0.9, false); }, (p) => { p.ridge(44, 22, 0.55, 0.62, 0.5); p.trees(34, 150, 40, 0.6, false); p.trees(20, 60, 24, 0.7); }], [0x86b0a0, 0x3f7a50]],
  seastacks: [[(p) => { p.ridge(3, 1, 0.4, 0.9, 0.9); for (let i = 0; i < 7; i++) p.peak(120 + i * 290 + p.rng.next() * 80, 78 + p.rng.next() * 60, 84 + p.rng.next() * 92, 0.92, { jag: 0.34 }); }, (p) => { for (const [x, w, h] of [[200, 40, 130], [300, 26, 82], [860, 62, 154], [980, 30, 96], [1540, 46, 122], [1900, 34, 100]]) p.poly([[x - w, BASE + 6], [x - w * 0.82, BASE - h * 0.5], [x - w * 0.92, BASE - h * 0.88], [x - w * 0.4, BASE - h], [x + w * 0.5, BASE - h * 0.95], [x + w * 0.86, BASE - h * 0.62], [x + w * 0.7, BASE - h * 0.3], [x + w, BASE + 6]], 0.82, 0.5); }], [0x9ab0c8, 0x6a7a86]],
  volcanoes: [[(p) => { p.ridge(64, 44, 0.55, 0.8, 0.62); for (const [x, w, h] of [[360, 250, 176], [1130, 360, 262], [1790, 210, 140]]) { p.poly([[x - w, BASE], [x - w * 0.42, BASE - h * 0.52], [x - w * 0.15, BASE - h], [x + w * 0.15, BASE - h * 0.97], [x + w * 0.46, BASE - h * 0.48], [x + w, BASE]], 0.72, 0.5); p.glow(x, BASE - h, w * 0.2, 0.95); for (let i = 0; i < 26; i++) { const t = i / 26; p.glow(x + Math.sin(t * 7 + x) * w * 0.05 + t * w * 0.16, BASE - h + t * h * 0.62, 6 - t * 3.5, 0.85); } for (let i = 0; i < 10; i++) p.circle(x + i * 15 + p.rng.next() * 16, BASE - h - 18 - i * 11, 17 + i * 7, 0.5, 0.75, 0.13); } }, (p) => { p.ridge(24, 24, 0.68, 0.42, 0.3); for (let i = 0; i < 26; i++) { const x = p.rng.next() * W, h = 20 + p.rng.next() * 48; p.poly([[x - 9, BASE], [x, BASE - h], [x + 12, BASE]], 0.36, 0.26); } }], [0xb07a6a, 0x5a4444]],
  nighthills: [[(p) => { p.ridge(84, 54, 0.5, 0.92, 0.72); }, (p) => { p.ridge(40, 30, 0.5, 0.7, 0.52); p.trees(34, 50, 14, 0.5); for (let i = 0; i < 15; i++) { const x = 90 + i * 132 + p.rng.next() * 50, y = BASE - 38 - p.rng.next() * 8; p.poly([[x - 10, y + 6], [x - 10, y - 8], [x, y - 18], [x + 10, y - 8], [x + 10, y + 6]], 0.46, 0.4); p.glow(x, y - 2, 7, 1); } p.circle(1180, BASE - 82, 32, 0.8, 1); p.poly([[1140, BASE - 34], [1140, BASE - 74], [1220, BASE - 74], [1220, BASE - 34]], 0.66, 0.54); p.glow(1186, BASE - 90, 8, 0.9); }], [0x6f78b4, 0x44547e]],
  mire: [[(p) => { p.ridge(44, 26, 0.5, 0.92, 0.85); p.trees(38, 58, 22, 0.86); }, (p) => { p.ridge(14, 9, 0.5, 0.6, 0.5); for (let i = 0; i < 30; i++) { const x = p.rng.next() * W, h = 50 + p.rng.next() * 74; p.line(x, BASE, x + 5, BASE - h, 5, 0.42); for (let k = 0; k < 5; k++) { const s = k % 2 ? 1 : -1, y = BASE - h * (0.45 + k * 0.12); p.line(x + 3, y, x + 3 + s * h * 0.26, y - h * 0.16, 2.4, 0.42); } if (i % 5 === 0) p.glow(x + 18, BASE - 22, 13, 0.55); } }], [0xa0b0ae, 0x5c7066]],
  alps: [[(p) => { for (const [x, w, h] of [[120, 300, 230], [520, 260, 178], [880, 360, 300], [1290, 280, 206], [1650, 350, 272], [1960, 240, 190]]) p.peak(x, w, h, 0.72, { snow: 0.58, jag: 0.2 }); }, (p) => { p.ridge(42, 26, 0.5, 1, 0.94); p.trees(38, 96, 21, 0.46, false); }], [0x8fa8c8, 0xc2d8e4]],
  canopy: [[(p) => { p.ridge(74, 34, 0.5, 0.9, 0.8); for (const [x, h, r] of [[240, 270, 118], [740, 210, 88], [1270, 312, 142], [1800, 236, 100]]) { p.poly([[x - r * 0.24, BASE], [x - r * 0.12, BASE - h * 0.72], [x + r * 0.12, BASE - h * 0.72], [x + r * 0.24, BASE]], 0.62, 0.5); for (const [dx, dy, k] of [[0, 0, 1], [-0.8, 0.22, 0.62], [0.8, 0.2, 0.66], [0.1, -0.34, 0.66]]) p.circle(x + dx * r, BASE - h * 0.84 + dy * r, r * k, 0.94, 0.55); } }, (p) => { p.trees(34, 120, 42, 0.7); p.trees(14, 80, 30, 0.55); p.ridge(20, 8, 0.5, 0.45, 0.4); }], [0x8abfa0, 0x3f8a48]],
  savanna: [[(p) => { p.ridge(20, 10, 0.4, 0.95, 0.85); for (const [x, w, h] of [[330, 210, 104], [960, 130, 74], [1500, 260, 126]]) p.poly([[x - w, BASE], [x - w * 0.82, BASE - h * 0.6], [x - w * 0.74, BASE - h], [x + w * 0.7, BASE - h * 0.97], [x + w * 0.8, BASE - h * 0.55], [x + w, BASE]], 0.88, 0.7); }, (p) => { p.ridge(12, 6, 0.5, 0.8, 0.7); for (let i = 0; i < 17; i++) { const x = 40 + i * 120 + p.rng.next() * 60, h = 34 + p.rng.next() * 28; p.line(x, BASE, x + 5, BASE - h, 3.5, 0.38); p.line(x + 3, BASE - h * 0.6, x - 12, BASE - h, 2.4, 0.38); p.circle(x + 3, BASE - h - 3, h * 0.7, 0.5, 0.22); } }], [0xc8a890, 0xb0a058]],
  crystals: [[(p) => { p.ridge(74, 50, 0.56, 0.8, 0.66); for (let i = 0; i < 16; i++) { const x = 60 + i * 128 + p.rng.next() * 60, h = 100 + p.rng.next() * 176, w = 17 + p.rng.next() * 24, s = (p.rng.next() - 0.5) * 70; p.poly([[x - w, BASE], [x - w * 0.8 + s, BASE - h * 0.8], [x + s, BASE - h]], 1, 0.75); p.poly([[x + w, BASE], [x + w * 0.8 + s, BASE - h * 0.76], [x + s, BASE - h], [x - w * 0.12, BASE]], 0.72, 0.55); p.glow(x + s, BASE - h * 0.86, w * 1.5, 0.5); } }, (p) => { p.ridge(30, 28, 0.64, 0.56, 0.42); for (let i = 0; i < 24; i++) { const x = p.rng.next() * W, h = 30 + p.rng.next() * 60, w = 7 + p.rng.next() * 9; p.poly([[x - w, BASE], [x + 4, BASE - h], [x + w, BASE]], 0.9, 0.6); p.glow(x + 3, BASE - h * 0.8, 11, 0.4); } }], [0x9a98d8, 0x6a6a9a]],
  moonbay: [[(p) => { p.ridge(3, 1, 0.4, 0.8, 0.8); for (const [x, w, h] of [[300, 210, 92], [900, 160, 66], [1540, 270, 134]]) p.peak(x, w, h, 0.85, { jag: 0.2 }); }, (p) => { for (const [x, w] of [[620, 110], [1220, 80], [1880, 100]]) { p.circle(x, BASE + 4, w, 0.55, 0.32); for (let i = 0; i < 8; i++) p.glow(x + (i - 3.5) * w * 0.19, BASE - 15 - (i % 3) * 7, 6, 1); } p.poly([[1210, BASE - 20], [1214, BASE - 90], [1230, BASE - 90], [1234, BASE - 20]], 0.75, 0.6); p.glow(1222, BASE - 98, 26, 1); }], [0x5a70b4, 0x3c5a86]],
  mesas: [[(p) => { p.ridge(30, 18, 0.5, 0.95, 0.85); for (const [x, w, h] of [[220, 150, 190], [560, 70, 236], [1030, 240, 168], [1500, 90, 252], [1780, 170, 150]]) { for (let k = 0; k < 6; k++) { const y0 = BASE - h * k / 6, y1 = BASE - h * (k + 1) / 6, a = w * (1.22 - k * 0.07 + (k % 2) * 0.03), b = w * (1.22 - (k + 1) * 0.07); p.poly([[x - a, y0], [x - b, y1], [x + b, y1], [x + a, y0]], k % 2 ? 0.96 : 0.72, k % 2 ? 0.9 : 0.68); } } }, (p) => { p.ridge(20, 14, 0.6, 0.86, 0.72); for (let i = 0; i < 7; i++) { const x = 90 + i * 284, h = 44 + p.rng.next() * 50; p.poly([[x - 28, BASE], [x - 17, BASE - h], [x + 19, BASE - h * 0.94], [x + 32, BASE]], 0.76, 0.6); } p.line(820, BASE - 92, 904, BASE - 92, 26, 0.72); p.line(812, BASE, 812, BASE - 86, 28, 0.66); p.line(912, BASE, 912, BASE - 86, 28, 0.62); }], [0xe0a080, 0xc87a50]],
  skyisles: [[(p) => { for (const [x, y, w] of [[220, 312, 92], [660, 224, 66], [1080, 332, 116], [1500, 252, 80], [1860, 342, 72]]) island(p, x, y, w, 0.92); }, (p) => { for (let i = 0; i < 62; i++) p.circle(p.rng.next() * W, BASE + 8 - p.rng.next() * 42, 44 + p.rng.next() * 52, 0.98, 0.5); }], [0xb8c4e8, 0xf4f4ff]],
  summit: [[(p) => { for (const [x, w, h] of [[260, 260, 130], [780, 320, 190], [1300, 230, 118], [1740, 330, 206]]) p.peak(x, w, h, 0.8, { snow: 0.7, jag: 0.2 }); }, (p) => { for (let i = 0; i < 60; i++) p.circle(p.rng.next() * W, BASE + 12 - p.rng.next() * 40, 46 + p.rng.next() * 56, 0.95, 0.46); }], [0x7a80c8, 0xd8d0f4]]
};
const GLOW = { volcanoes: 0xff6a22, crystals: 0xb8a8ff, moonbay: 0xffe2a0, nighthills: 0xffd890, pagoda: 0xffc47a, mire: 0x9ff4c8 };

// Höhe des Bildes als Winkel: 512 px ≈ 33° über dem Horizont
const RAD = 100, HEIGHT = 66, DROP = HEIGHT * (H - BASE) / H;
const MAT = (tex, tint, haze, glow, foot) => new THREE.ShaderMaterial({
  // wird vor dem Gelände gezeichnet (deckende Liste, feste Reihenfolge), deshalb eigenes Mischen statt transparent
  transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
  depthWrite: false, depthTest: false, fog: false, side: THREE.BackSide,
  uniforms: { tex: { value: tex }, tint: { value: new THREE.Color(tint) }, glowC: { value: new THREE.Color(glow) }, haze: { value: haze }, foot: { value: foot }, sky: globalUniforms.uSkyBottom, night: globalUniforms.uNight, sunC: globalUniforms.uSunCol, sunD: globalUniforms.uSunDir, time: globalUniforms.uTime },
  vertexShader: 'varying vec2 vUv; varying vec3 vD; void main() { vUv = uv; vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tex; uniform vec3 tint; uniform vec3 glowC; uniform float haze; uniform float foot; uniform vec3 sky; uniform float night; uniform vec3 sunC; uniform vec3 sunD; uniform float time; varying vec2 vUv; varying vec3 vD;
    void main() { vec4 t = texture2D(tex, vec2(vUv.x * 2.0, vUv.y)); if (t.g < 0.01) discard;
      vec3 c = tint * (0.25 + t.r * 0.95) * mix(vec3(1.0), vec3(0.26, 0.3, 0.5), night);
      c += sunC * tint * pow(max(dot(vD, normalize(sunD)), 0.0), 6.0) * 0.25;
      float low = 1.0 - smoothstep(0.06, 0.26, vUv.y);
      c = mix(c, sky, clamp(haze + low * foot, 0.0, 0.94));
      c += glowC * t.b * (0.35 + night * 1.7) * (0.9 + 0.1 * sin(time * 1.3 + vUv.x * 60.0));
      gl_FragColor = vec4(c, t.g); }`
});

const texCache = new Map();   // nur die letzten zwei Panoramen behalten
function textures(kind) {
  if (!texCache.has(kind)) { const [draws] = HORIZONS[kind]; texCache.set(kind, draws.map((d, i) => layer(d, kind + i))); if (texCache.size > 2) { const k = texCache.keys().next().value; for (const t of texCache.get(k)) t.dispose(); texCache.delete(k); } }
  return texCache.get(kind);
}

function birds() {
  const n = 9, p = [], w = [], id = [];
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, k = Math.ceil(i / 2), ox = s * k * 2.4, oz = k * 2.1, oy = Math.sin(i * 2.3) * 0.6; for (const d of [-1, 1]) for (const [x, z, f] of [[0, -0.55, 0], [0, 0.35, 0], [d * 1.5, 0.25, 1]]) { p.push(ox + x, oy, oz + z); w.push(f); id.push(i); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('wing', new THREE.Float32BufferAttribute(w, 1)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, depthTest: false, uniforms: { time: globalUniforms.uTime, sky: globalUniforms.uSkyBottom },
    vertexShader: 'attribute float wing; attribute float id; uniform float time; void main() { vec3 q = position; q.y += wing * sin(time * 7.0 + id * 1.3) * 0.75 * (0.5 + 0.5 * sin(time * 0.6 + id * 0.4)) + wing * 0.25; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }',
    fragmentShader: 'uniform vec3 sky; void main() { gl_FragColor = vec4(mix(vec3(0.13, 0.15, 0.22), sky, 0.3), 1.0); }' });
  const b = new THREE.Mesh(g, m); b.frustumCulled = false; b.renderOrder = -6; return b;
}

export class Backdrop {
  constructor(look) {
    const kind = HORIZONS[look.horizon] ? look.horizon : 'hills', [, tints] = HORIZONS[kind], tex = textures(kind);
    this.root = new THREE.Group(); this.root.name = 'backdrop';
    this.geo = new THREE.CylinderGeometry(RAD, RAD, HEIGHT, 48, 1, true); this.geo.translate(0, HEIGHT / 2 - DROP, 0);
    this.rings = tex.map((t, i) => { const m = new THREE.Mesh(this.geo, MAT(t, tints[i], i ? 0.08 : 0.26, GLOW[kind] || 0xffffff, i ? 0.1 : 0.34)); m.renderOrder = -8 + i; m.frustumCulled = false; m.rotation.y = i * 1.3; this.root.add(m); return m; });
    if (look.birds) { this.birds = birds(); this.root.add(this.birds); }
  }
  // k: Maßstab (Horizont bleibt innerhalb der Sichtweite)
  update(camera, night) {
    const k = Math.min(1.6, camera.far * 0.72 / RAD);
    this.root.position.copy(camera.position);
    for (const [i, r] of this.rings.entries()) { r.scale.setScalar(k); r.position.y = -(camera.position.y - 2) * (i ? 0.16 : 0.05); }
    if (this.birds) { const t = globalUniforms.uTime.value * 0.045; this.birds.visible = night < 0.5; this.birds.position.set(Math.cos(t) * 68, 25 + Math.sin(t * 3.1) * 4, Math.sin(t) * 68); this.birds.rotation.y = -t + Math.PI; }
  }
  dispose() { this.geo.dispose(); for (const r of this.rings) r.material.dispose(); if (this.birds) { this.birds.geometry.dispose(); this.birds.material.dispose(); } }
}
export const HORIZON_KINDS = Object.keys(HORIZONS);
