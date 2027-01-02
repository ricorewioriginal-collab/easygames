/* Detailschichten für Gegnerfiguren im Stil von AERU/Aetherion (aus aeru/js/mat.js übernommen): 9 Schichten Normalen XY, Helligkeit, Goldmaske.
   Schichten: 0 Haut, 1 Stoff, 2 Schuppen, 3 Leder, 4 Platte, 5 Fell, 6 Kette, 7 Brokat, 8 glatt. three r128: DataTexture2DArray. */
export const LAY = { skin: 0, cloth: 1, scale: 2, leather: 3, plate: 4, hair: 5, mail: 6, brocade: 7, plain: 8 };
let detail = null;
function detailTex(T, size = 256) {
  if (detail) return detail; const S = size, layers = 9, out = new Uint8Array(S * S * 4 * layers), H = new Float32Array(S * S), A = new Float32Array(S * S), G = new Float32Array(S * S);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = (() => { const n = 64, t = new Float32Array(n * n); for (let i = 0; i < n * n; i++) t[i] = rnd(); return (x, y) => { x = ((x % n) + n) % n; y = ((y % n) + n) % n; const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, x1 = (xi + 1) % n, y1 = (yi + 1) % n, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (t[yi * n + xi] * (1 - sx) + t[yi * n + x1] * sx) * (1 - sy) + (t[y1 * n + xi] * (1 - sx) + t[y1 * n + x1] * sx) * sy; }; })();
  const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, fr = x => x - Math.floor(x);
  const F = [
    (u, v) => [0.5, 1, 0],
    // Leinen
    (u, v) => { const a = Math.sin(u * 128 * Math.PI) * 0.5 + 0.5, b = Math.sin(v * 128 * Math.PI) * 0.5 + 0.5, c = (Math.floor(u * 64) + Math.floor(v * 64)) % 2, f = noise(u * 16, v * 8), h = (c ? a : b) * 0.16 + f * 0.8; return [h, 0.86 + f * 0.2, 0]; },
    // Lamellen: versetzte, unten gerundete Schuppen mit Schnürung
    (u, v) => { const r = 6, row = Math.floor(v * r), y = fr(v * r), x = fr(u * r + (row % 2) * 0.5) - 0.5, d = Math.max(Math.abs(x) / 0.47, Math.hypot(x / 0.47, Math.min(0, y - 0.5) / 0.5)), e = 1 - st(0.82, 1, d), lace = st(0.1, 0.05, Math.hypot(Math.abs(x) - 0.17, y - 0.8)), wear = noise(u * 32, v * 32); return [e * (0.5 + (1 - y) * 0.45) - lace * 0.3 + wear * 0.05, (0.45 + e * 0.6) * (0.88 + wear * 0.2) * (1 - lace * 0.55), st(0.8, 0.86, d) * e * 0.9]; },
    // Leder
    (u, v) => { const n = noise(u * 64, v * 64) * 0.5 + noise(u * 32, v * 32) * 0.5, s = st(0.03, 0.015, Math.abs(fr(v * 2) - 0.5)) * st(0.25, 0.3, Math.abs(fr(u * 24) - 0.5)); return [n * 0.4 - s * 0.3 + 0.4, 0.75 + n * 0.4 - s * 0.3, 0]; },
    // Platte mit eingelegtem Rankenornament
    (u, v) => { const wear = noise(u * 32, v * 32) * 0.6 + noise(u * 64, v * 64) * 0.4, x = fr(u * 2) - 0.5, y = fr(v * 2) - 0.5, r = Math.hypot(x, y), a = Math.atan2(y, x), sp = Math.abs(Math.sin(a * 2 + r * 26)), ring = st(0.03, 0.012, Math.abs(r - 0.42)), orn = st(0.32, 0.16, sp) * st(0.4, 0.36, r) * st(0.05, 0.1, r), bd = st(0.035, 0.02, 0.5 - Math.max(Math.abs(x), Math.abs(y))), g = Math.max(ring, orn, bd); return [0.4 + g * 0.35 + wear * 0.06, 0.82 + wear * 0.22, g]; },
    // Haarsträhnen
    (u, v) => { const n = noise(u * 64, v * 4) * 0.6 + noise(u * 64 * 2, v * 4) * 0.4; return [n, 0.55 + n * 0.8, 0]; },
    // Kettengeflecht
    (u, v) => { const r = 14, row = Math.floor(v * r), x = fr(u * r + (row % 2) * 0.5) - 0.5, y = fr(v * r) - 0.5, d = Math.abs(Math.hypot(x, y) - 0.34), e = st(0.15, 0.03, d); return [e, 0.3 + e * 0.8, 0]; },
    // Brokat mit Wolkenmuster
    (u, v) => { const f = noise(u * 32, v * 32), x = fr(u * 2), y = fr(v * 2), c = (cx, cy, r) => { let dx = Math.abs(x - cx), dy = Math.abs(y - cy); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); return st(0.022, 0.01, Math.abs(Math.hypot(dx, dy) - r)); }, g = Math.max(c(0.25, 0.25, 0.13), c(0.25, 0.25, 0.07), c(0.44, 0.3, 0.09), c(0.75, 0.75, 0.13), c(0.75, 0.75, 0.07), c(0.94, 0.8, 0.09)), w = Math.sin((u + v) * 96 * Math.PI) * 0.5 + 0.5; return [0.3 + g * 0.3 + w * 0.08 + f * 0.2, 0.84 + f * 0.24, g]; },
    // glatt mit feinen Gebrauchsspuren
    (u, v) => { const n = noise(u * 64, v * 16) * 0.6 + noise(u * 32, v * 64) * 0.4; return [n * 0.3, 0.92 + n * 0.16, 0]; }
  ];
  const AMP = [0, 2, 7, 2.5, 4, 3, 5, 2.5, 1.5];
  for (let l = 0; l < layers; l++) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const r = F[l](x / S, y / S), i = y * S + x; H[i] = r[0]; A[i] = r[1]; G[i] = r[2]; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, dx = (H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S]) * AMP[l], dy = (H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x]) * AMP[l], q = 1 / Math.hypot(dx, dy, 1), o = (l * S * S + i) * 4;
      out[o] = 127.5 - dx * q * 127; out[o + 1] = 127.5 - dy * q * 127; out[o + 2] = Math.min(255, Math.max(0, A[i] * 170)); out[o + 3] = G[i] * 255;
    }
  }
  detail = new T.DataTexture2DArray(out, S, S, layers); detail.format = T.RGBAFormat; detail.type = T.UnsignedByteType; detail.wrapS = detail.wrapT = T.RepeatWrapping; detail.minFilter = T.LinearMipmapLinearFilter; detail.magFilter = T.LinearFilter; detail.generateMipmaps = true; detail.anisotropy = 4; detail.needsUpdate = true; return detail;
}
export { detailTex };
