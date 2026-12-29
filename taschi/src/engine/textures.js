// Procedurally painted textures plus a few small photo textures (assets/textures, CC0). Cached by key and
// shared between maps; the resource tracker never disposes cached textures.
import { THREE } from './three.js';
import { createRng } from '../core/rng.js';

const cache = new Map();
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function finish(c, { repeat = 1, srgb = true, nearest = false } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  void srgb;
  t.anisotropy = 4;
  if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
  return t;
}
export function cached(key, make) { if (!cache.has(key)) { const t = make(); t.userData = t.userData || {}; t.userData.shared = true; cache.set(key, t); } return cache.get(key); }

const hex = (c) => '#' + new THREE.Color(c).getHexString();

// Kachelbares, weiches Rauschen (fbm) auf 0…1 gestreckt; Grundlage für Flecken, Wolkenschatten und Wellen
function tileNoise(n, seed, period = 4, oct = 4, gain = 0.5) {
  const rng = createRng(seed), out = new Float32Array(n * n);
  let amp = 1;
  for (let o = 0; o < oct; o++, period *= 2, amp *= gain) {
    const g = Float32Array.from({ length: period * period }, () => rng.next());
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / n * period, fy = y / n * period, i = Math.floor(fx), j = Math.floor(fy);
      let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
      const i1 = (i + 1) % period, j1 = (j + 1) % period;
      out[y * n + x] += amp * ((g[j * period + i] * (1 - u) + g[j * period + i1] * u) * (1 - v) + (g[j1 * period + i] * (1 - u) + g[j1 * period + i1] * u) * v);
    }
  }
  let lo = Infinity, hi = -Infinity; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
  return out;
}

// Wasser: RG = Neigung der Oberfläche, B = Höhe
export function rippleTexture() {
  return cached('ripple', () => {
    const n = 128, h = tileNoise(n, 'ripple', 5, 4, 0.55), d = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const k = y * n + x, dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x];
      d[k * 4] = Math.max(0, Math.min(255, 128 + dx * 900)); d[k * 4 + 1] = Math.max(0, Math.min(255, 128 + dy * 900)); d[k * 4 + 2] = h[k] * 255; d[k * 4 + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  });
}

// Blattatlas 4×2 Felder: R = Helligkeit, G = Deckung. Die Ecke (0,0) ist weiß und voll
// gedeckt, damit Stämme und Halme ohne UV dieselbe Zeichenoperation nutzen.
export const LEAF_CELLS = { solid: 0, broad: 1, small: 2, needle: 3, palm: 4, strand: 5, fern: 6, petal: 7 };
export function leafUV(cell, u, v) { const c = cell % 4, r = Math.floor(cell / 4), m = 0.012; return [(c + m + u * (1 - 2 * m)) / 4, (r + m + v * (1 - 2 * m)) / 2]; }
export function leafAtlas() {
  return cached('leafAtlas', () => {
    const S = 256, W = S * 4, H = S * 2, lum = canvas(W, H), msk = canvas(W, H), L = lum.getContext('2d'), M = msk.getContext('2d'), rng = createRng('leaves');
    L.fillStyle = '#a0a0a0'; L.fillRect(0, 0, W, H); M.fillStyle = '#000'; M.fillRect(0, 0, W, H);
    const both = (f) => { f(L, true); f(M, false); };
    // ein Blatt: Spitze in Richtung a, Länge l, Breite w
    const leaf = (x, y, a, l, w, g, vein = true) => both((c, lumi) => {
      c.save(); c.translate(x, y); c.rotate(a);
      const v = Math.round(g * 255); let fill = '#fff';
      if (lumi) { const gr = c.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(0.5, `rgb(${Math.min(255, v + 26)},0,0)`.replace(/,0,0/, `,${Math.min(255, v + 26)},${Math.min(255, v + 26)}`)); gr.addColorStop(1, `rgb(${v * 0.78 | 0},${v * 0.78 | 0},${v * 0.78 | 0})`); fill = gr; }
      c.fillStyle = fill; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.35, -w, l, 0); c.quadraticCurveTo(l * 0.35, w, 0, 0); c.fill();
      if (lumi && vein) { c.strokeStyle = 'rgba(70,70,70,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(l * 0.05, 0); c.lineTo(l * 0.9, 0); c.stroke(); }
      c.restore();
    });
    const cell = (i, draw) => { const x = (i % 4) * S, y = Math.floor(i / 4) * S; for (const c of [L, M]) { c.save(); c.beginPath(); c.rect(x + 2, y + 2, S - 4, S - 4); c.clip(); c.translate(x, y); } draw(); L.restore(); M.restore(); };
    for (const c of [L, M]) { c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); }
    const cluster = (n, len, wid, rad) => { for (let i = 0; i < n; i++) { const t = i / n, a = rng.next() * 6.283, r = Math.sqrt(1 - t * 0.98) * rad * (0.75 + rng.next() * 0.25); leaf(S / 2 + Math.cos(a) * r * 0.62, S / 2 + Math.sin(a) * r * 0.62, a + (rng.next() - 0.5) * 1.5, len * (0.75 + rng.next() * 0.5), wid * (0.8 + rng.next() * 0.4), 0.5 + 0.42 * t + rng.next() * 0.08); } };
    cell(1, () => cluster(84, 46, 14, 112));
    cell(2, () => cluster(90, 36, 11, 108));
    cell(3, () => { for (let b = 0; b < 9; b++) { const a = -Math.PI / 2 + (b - 4) * 0.33, l = 112 - Math.abs(b - 4) * 8; for (let k = 4; k < 15; k++) { const d = k / 15 * l; for (const s of [-1, 1]) leaf(S / 2 + Math.cos(a) * d, S * 0.92 + Math.sin(a) * d * 1.75, a + s * 0.75, 30 - k, 4.6, 0.55 + k * 0.025, false); } } });
    cell(4, () => { both((c, l) => { c.strokeStyle = l ? '#b8b8b8' : '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, S / 2); c.quadraticCurveTo(S * 0.5, S * 0.42, S - 8, S / 2); c.stroke(); });
      for (let k = 0; k < 22; k++) { const t = 0.06 + k / 23, x = t * S, y = S / 2 - Math.sin(t * Math.PI) * 10; const l = 108 * Math.sin(Math.min(1, t * 1.25 + 0.2) * Math.PI * 0.86) + 12; for (const s of [-1, 1]) leaf(x, y, s * (1.12 - t * 0.55), l, 9, 0.6 + (k % 2) * 0.16 + (s > 0 ? 0 : 0.1), false); } });
    cell(5, () => { for (let b = 0; b < 7; b++) { const x0 = 22 + b * 35; const len = 190 + (b * 37) % 56; both((c, l) => { c.strokeStyle = l ? '#8c8c8c' : '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + 4, len); c.stroke(); }); for (let k = 0; k < len / 13; k++) for (const s of [-1, 1]) leaf(x0 + 2, 6 + k * 13, Math.PI / 2 - s * 0.7, 26, 5.5, 0.55 + rng.next() * 0.4, false); } });
    cell(6, () => { both((c, l) => { c.strokeStyle = l ? '#909090' : '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(S / 2, S - 2); c.lineTo(S / 2, 14); c.stroke(); });
      for (let k = 0; k < 17; k++) { const t = k / 17, y = S - 26 - t * (S - 44), l = (1 - t) * 104 + 12; for (const s of [-1, 1]) leaf(S / 2, y, s > 0 ? -0.42 : Math.PI + 0.42, l, 9.5 - t * 4, 0.62 + t * 0.3, false); } });
    cell(7, () => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = i ? 26 + Math.sqrt(i) * 19 : 0, cx = S / 2 + Math.cos(a) * r, cy = S / 2 + Math.sin(a) * r, g = 0.72 + rng.next() * 0.26; for (let p = 0; p < 5; p++) leaf(cx, cy, p * 1.2566 + a, 30, 15, g, false); both((c, l) => { c.fillStyle = l ? '#fff' : '#fff'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill(); }); } });
    const a = L.getImageData(0, 0, W, H).data, b = M.getImageData(0, 0, W, H).data, out = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; out[k] = a[k]; out[k + 1] = b[k]; out[k + 2] = 0; out[k + 3] = 255; }
    const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);   // Zeile 0 = oben: v wächst im Bild nach unten
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  });
}

// Grayscale detail noise used to break up flat vertex colours.
export function detailTexture() {
  return cached('detail', () => {
    const c = canvas(256, 256), x = c.getContext('2d'), rng = createRng('detail');
    x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const v = 150 + Math.floor(rng.next() * 105);
      x.fillStyle = `rgba(${v},${v},${v},${0.25 + rng.next() * 0.35})`;
      const px = rng.next() * 256, py = rng.next() * 256, s = 1 + rng.next() * 3;
      x.fillRect(px, py, s, s * (0.4 + rng.next()));
    }
    for (let i = 0; i < 400; i++) {
      x.strokeStyle = `rgba(90,90,90,${0.08 + rng.next() * 0.1})`;
      x.lineWidth = 1;
      const px = rng.next() * 256, py = rng.next() * 256;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rng.next() - 0.5) * 4, py - 3 - rng.next() * 5); x.stroke();
    }
    // Kanal G: großflächiges, weiches Rauschen (Flecken, Wolkenschatten)
    const img = x.getImageData(0, 0, 256, 256), soft = tileNoise(256, 'detail-soft', 4, 5, 0.52);
    for (let i = 0; i < soft.length; i++) img.data[i * 4 + 1] = soft[i] * 255;
    x.putImageData(img, 0, 0);
    return finish(c, { srgb: false });
  });
}

// Toon gradient (3 steps) for characters and creatures.
export function toonGradient() {
  return cached('toon', () => {
    const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return t;
  });
}

export function cobbleTexture(base = 0xb9b1a3) {
  return cached('cobble' + base, () => {
    const c = canvas(256, 256), x = c.getContext('2d'), rng = createRng('cobble');
    const col = new THREE.Color(base);
    x.fillStyle = hex(col.clone().multiplyScalar(0.62)); x.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 8; row++) for (let i = 0; i < 8; i++) {
      const w = 32, h = 32, ox = (row % 2) * 16;
      const px = i * w + ox + 2 + rng.next() * 2, py = row * h + 2 + rng.next() * 2;
      const f = 0.85 + rng.next() * 0.25;
      x.fillStyle = hex(col.clone().multiplyScalar(f));
      x.beginPath(); x.roundRect ? x.roundRect(px, py, w - 5, h - 5, 7) : x.rect(px, py, w - 5, h - 5); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(px + 3, py + 3, w - 14, 4);
    }
    return finish(c);
  });
}

export function plankTexture(base = 0x9a6a44) {
  return cached('plank' + base, () => {
    const c = canvas(128, 128), x = c.getContext('2d'), rng = createRng('plank');
    const col = new THREE.Color(base);
    for (let i = 0; i < 8; i++) {
      x.fillStyle = hex(col.clone().multiplyScalar(0.85 + rng.next() * 0.25));
      x.fillRect(0, i * 16, 128, 15);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, i * 16 + 15, 128, 1);
      for (let k = 0; k < 6; k++) { x.fillStyle = 'rgba(60,30,10,0.15)'; x.fillRect(rng.next() * 128, i * 16 + 3 + rng.next() * 9, 10 + rng.next() * 30, 1); }
    }
    return finish(c);
  });
}

export function roofTileTexture(base) {
  return cached('roof' + base, () => {
    const c = canvas(128, 128), x = c.getContext('2d');
    const col = new THREE.Color(base);
    x.fillStyle = hex(col.clone().multiplyScalar(0.7)); x.fillRect(0, 0, 128, 128);
    for (let row = 0; row < 8; row++) for (let i = 0; i < 9; i++) {
      const px = i * 16 - (row % 2) * 8, py = row * 16;
      const g = x.createLinearGradient(0, py, 0, py + 16);
      g.addColorStop(0, hex(col.clone().multiplyScalar(1.12)));
      g.addColorStop(1, hex(col.clone().multiplyScalar(0.82)));
      x.fillStyle = g;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + 15, py); x.lineTo(px + 15, py + 12); x.quadraticCurveTo(px + 7.5, py + 17, px, py + 12); x.fill();
    }
    return finish(c);
  });
}

export function wallTexture(base, kind = 'plaster') {
  return cached('wall' + kind + base, () => {
    const c = canvas(128, 128), x = c.getContext('2d'), rng = createRng('wall' + kind);
    const col = new THREE.Color(base);
    x.fillStyle = hex(col); x.fillRect(0, 0, 128, 128);
    if (kind === 'brick' || kind === 'stone') {
      const bh = kind === 'brick' ? 10 : 20, bw = kind === 'brick' ? 24 : 34;
      for (let row = 0; row < 128 / bh; row++) for (let i = -1; i < 128 / bw + 1; i++) {
        const px = i * bw + (row % 2) * bw / 2, py = row * bh;
        x.fillStyle = hex(col.clone().multiplyScalar(0.86 + rng.next() * 0.22));
        x.fillRect(px + 1, py + 1, bw - 2, bh - 2);
      }
    } else {
      for (let i = 0; i < 500; i++) { const v = rng.next(); x.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'; x.fillRect(rng.next() * 128, rng.next() * 128, 2 + rng.next() * 5, 2 + rng.next() * 5); }
    }
    return finish(c);
  });
}

// Floor tiles for interiors
export function floorTexture(a, b, size = 8) {
  return cached('floor' + a + b + size, () => {
    const c = canvas(128, 128), x = c.getContext('2d');
    const s = 128 / size;
    for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) { x.fillStyle = hex((i + j) % 2 ? a : b); x.fillRect(i * s, j * s, s, s); }
    x.strokeStyle = 'rgba(0,0,0,0.15)';
    for (let i = 0; i <= size; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 128); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(128, i * s); x.stroke(); }
    return finish(c);
  });
}

// Text/emblem sign texture (not cached: content specific).
export function signTexture(text, { bg = '#2f4c66', fg = '#fff8e2', icon = '', w = 512, h = 128, font = 54 } = {}) {
  const c = canvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(4, 4, w - 8, h - 8, 22) : x.rect(4, 4, w - 8, h - 8); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.65)'; x.lineWidth = 6; x.stroke();
  x.fillStyle = fg; x.font = `700 ${font}px Fredoka, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText((icon ? icon + ' ' : '') + text, w / 2, h / 2 + 3, w - 30);
  const t = finish(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function emblemTexture(symbol, color = '#ffffff', bg = 'rgba(0,0,0,0)') {
  return cached('emblem' + symbol + color + bg, () => {
    const c = canvas(128, 128), x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
    x.fillStyle = color; x.font = '700 92px Fredoka, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(symbol, 64, 70);
    const t = finish(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  });
}

// Soft round particle sprite
export function particleTexture(kind = 'soft') {
  return cached('particle' + kind, () => {
    const c = canvas(64, 64), x = c.getContext('2d');
    if (kind === 'star') {
      x.fillStyle = '#fff'; x.translate(32, 32);
      x.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 30, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      x.fill();
    } else if (kind === 'petal') {
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(32, 32, 26, 14, 0.6, 0, Math.PI * 2); x.fill();
    } else if (kind === 'drop') {
      const g = x.createLinearGradient(32, 0, 32, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)');
      x.fillStyle = g; x.fillRect(29, 0, 6, 64);
    } else {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    }
    const t = new THREE.CanvasTexture(c); return t;
  });
}

// Mural / clue painting for puzzles: draws shapes onto a plaque.
export function clueTexture(draw, key) {
  const make = () => {
    const c = canvas(128, 128), x = c.getContext('2d');
    x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = '#6b5236'; x.lineWidth = 8; x.strokeRect(4, 4, 120, 120);
    draw(x);
    const t = finish(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  };
  return key ? cached('clue' + key, make) : make();
}

export function disposeCache() { for (const t of cache.values()) t.dispose(); cache.clear(); }

// Fotografierte, kachelbare Bodentexturen (CC0, ambientCG; siehe assets/textures/LICENSE.txt),
// als Graustufen-Detail mit Mittelwert 0,5. Liefert eine geteilte Uniform: bis
// das Bild geladen ist, steht dort ein neutrales Grau (wirkt wie „kein Detail“).
const photo = new Map();
let neutral = null;
export function photoDetail(name) {
  if (!photo.has(name)) {
    neutral ||= Object.assign(new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, THREE.RGBAFormat), { needsUpdate: true });
    const u = { value: neutral };
    photo.set(name, u);
    new THREE.TextureLoader().load(new URL('../../assets/textures/' + name + '.jpg', import.meta.url).href, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData = { shared: true }; u.value = t;
    }, undefined, () => {});
  }
  return photo.get(name);
}

// Gras, Erde, Pflaster und Fels in einem Bild (R, G, B, A): der Gelände-Shader braucht so
// nur einen Zugriff statt vier – das spart auf Handys spürbar Leistung.
let packed = null;
export function groundPack() {
  if (packed) return packed;
  packed = { value: Object.assign(new THREE.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1, THREE.RGBAFormat), { needsUpdate: true }) };
  const names = ['grass', 'ground', 'paving', 'rock'];
  Promise.all(names.map(n => new Promise((res, rej) => new THREE.ImageLoader().load(new URL('../../assets/textures/' + n + '.jpg', import.meta.url).href, res, undefined, rej)))).then(imgs => {
    const S = 512, out = new Uint8Array(S * S * 4), c = canvas(S, S), x = c.getContext('2d', { willReadFrequently: true });
    imgs.forEach((im, k) => { x.drawImage(im, 0, 0, S, S); const d = x.getImageData(0, 0, S, S).data; for (let i = 0; i < S * S; i++) out[i * 4 + k] = d[i * 4]; });
    const t = new THREE.DataTexture(out, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.userData = { shared: true }; packed.value = t;
  }).catch(() => {});
  return packed;
}
