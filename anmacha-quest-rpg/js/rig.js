/* Aetherion – Körper, Skelett und Figuren-Material (gemeinsame Grundlage mit Tausend Banner).
   Grundkörper: ../figuren (Quaternius, CC0). Alles andere (Rüstung, Stoff, Haare, Helme, Waffen) wird hier gebaut.
   Alle Teile entstehen in der Ruhepose (T-Pose, Blick +Z, Meter) und landen in EINER Geometrie je Figur. */
import * as T from 'three';
import { GLTFLoader } from '../vendor/addons/loaders/GLTFLoader.js';

export const BONES = ['root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head',
  'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r',
  'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'];
export const NB = BONES.length;
export const B = {}; BONES.forEach((n, i) => { B[n] = i; });
export const PARENT = [-1, 0, 1, 2, 3, 4, 5, 4, 7, 8, 9, 4, 11, 12, 13, 1, 15, 16, 17, 1, 19, 20, 21];

const loader = new GLTFLoader();
const loadGlb = f => new Promise((res, rej) => loader.load(new URL('../../figuren/' + f + '.glb', import.meta.url).href, res, null, rej));
export const bodies = {};       // m / w → { rest, P, N, U, SI, SW, idx, skinTex, … }
export let animSrc = null;

const FINGER = /^(index|middle|ring|pinky|thumb)_(\d\d)(_leaf)?_(l|r)$/;
const owner = n => { const m = FINGER.exec(n); if (m) return B['hand_' + m[4]]; if (/ball_leaf/.test(n)) return B['ball_' + n.slice(-1)]; return B[n] ?? 0; };

function prepare(gl) {
  const sc = gl.scene, by = {}; sc.updateMatrixWorld(true);
  sc.traverse(o => { if (o.isBone) by[o.name] = o; });
  // Ruhe-Matrizen (Welt + lokal) der 23 Knochen
  const rest = BONES.map(n => by[n].matrixWorld.clone());
  const local = BONES.map((n, i) => { const m = i ? new T.Matrix4().copy(rest[PARENT[i]]).invert().multiply(rest[i]) : rest[i].clone(); const p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); m.decompose(p, q, s); return { p, q }; });
  // Finger zur Faust krümmen: Verformung wird fest in die Ruhegeometrie eingerechnet
  const curl = { index: [48, 78, 55], middle: [56, 80, 55], ring: [62, 82, 55], pinky: [66, 82, 55] };
  for (const n in by) {
    const m = FINGER.exec(n); if (!m || m[3]) continue;
    const s = m[4] === 'l' ? 1 : -1, k = +m[2] - 1;
    if (m[1] === 'thumb') { by[n].rotateOnAxis(new T.Vector3(0, 0, 1), -s * [18, 28, 30][k] * Math.PI / 180); by[n].rotateOnAxis(new T.Vector3(1, 0, 0), [-12, 0, 0][k] * Math.PI / 180); }
    else by[n].rotateOnWorldAxis(new T.Vector3(0, 0, 1), -s * curl[m[1]][k] * Math.PI / 180);
  }
  sc.updateMatrixWorld(true);
  const gc = (at, i, c) => c === 0 ? at.getX(i) : c === 1 ? at.getY(i) : c === 2 ? at.getZ(i) : at.getW(i);
  const P = [], N = [], U = [], SI = [], SW = [], idx = [], kind = []; let skinTex = null, hairMat = null;
  const v = new T.Vector3(), n = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  sc.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const sk = o.skeleton, M = sk.bones.map((bn, i) => new T.Matrix4().multiplyMatrices(bn.matrixWorld, sk.boneInverses[i]).multiply(o.bindMatrix));
    const own = sk.bones.map(bn => owner(bn.name)), k = /Superhero/i.test(o.material.name) ? 0 : /Eye/i.test(o.material.name) ? 1 : 2, base = P.length / 3;
    if (k === 0) skinTex = o.material.map;
    for (let i = 0; i < pa.count; i++) {
      a.set(0, 0, 0); b.set(0, 0, 0); const w = {}; let tot = 0;
      for (let c = 0; c < 4; c++) {
        const wt = gc(sw, i, c); if (wt < 1e-4) continue; const bi = gc(si, i, c); tot += wt;
        v.fromBufferAttribute(pa, i).applyMatrix4(M[bi]); a.addScaledVector(v, wt);
        n.fromBufferAttribute(na, i).transformDirection(M[bi]); b.addScaledVector(n, wt); w[own[bi]] = (w[own[bi]] || 0) + wt;
      }
      a.divideScalar(tot || 1); b.normalize(); P.push(a.x, a.y, a.z); N.push(b.x, b.y, b.z); U.push(ua ? ua.getX(i) : 0, ua ? ua.getY(i) : 0); kind.push(k);
      const e = Object.entries(w).sort((x, y) => y[1] - x[1]).slice(0, 4); let s = 0; e.forEach(x => { s += x[1]; });
      for (let c = 0; c < 4; c++) { SI.push(e[c] ? +e[c][0] : 0); SW.push(e[c] ? e[c][1] / s : 0); }
    }
    const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + base);
  });
  const J = rest.map(m => new T.Vector3().setFromMatrixPosition(m));
  // Kopfmaße
  const hb = new T.Box3(); for (let i = 0; i < P.length; i += 3) if (P[i + 1] > J[B.neck_01].y + 0.07 && Math.abs(P[i]) < 0.14) hb.expandByPoint(v.set(P[i], P[i + 1], P[i + 2]));
  return { rest, local, J, P, N, U, SI, SW, idx, kind, skinTex, head: hb, H: hb.max.y, inv: rest.map(m => m.clone().invert()) };
}

export async function loadBodies() {
  const [m, w, a] = await Promise.all([loadGlb('mann'), loadGlb('frau'), loadGlb('anim')]);
  bodies.m = prepare(m); bodies.w = prepare(w); animSrc = a.animations;
}

/* ------------------------------------------------------------ Baukasten */
const LAY = { skin: 0, cloth: 1, scale: 2, leather: 3, plate: 4, hair: 5, mail: 6, brocade: 7, plain: 8 };
const col = new T.Color();
const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _n = new T.Vector3();
export class Builder {
  constructor(bodyKey, detail = 1) { this.I = bodies[bodyKey]; this.key = bodyKey; this.d = detail; this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.si = []; this.sw = []; this.ix = []; }
  get count() { return this.p.length / 3; }
  // Material: [ebene, metall, rauheit, tönbar]
  mat(o) { col.set(o.color ?? '#888'); return { c: [col.r, col.g, col.b], m: [LAY[o.layer || 'cloth'], o.metal ?? 0, o.rough ?? 0.8, o.tint ?? 0], uv: o.uv || 1 }; }
  vert(x, y, z, nx, ny, nz, u, v, M, w) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(...M.c); this.m.push(...M.m);
    for (let i = 0; i < 4; i++) { this.si.push(w[i * 2] ?? 0); this.sw.push(w[i * 2 + 1] ?? 0); } return this.count - 1;
  }
  tri(a, b, c) { this.ix.push(a, b, c); }
  // Körperteil übernehmen: sel(x,y,z,i) → Material-Definition oder null; off = Abstand entlang der Normalen
  shell(sel, idx) {
    const I = this.I, map = new Map(), ix = idx || I.idx, pick = i => {
      const s = sel(I.P[i * 3], I.P[i * 3 + 1], I.P[i * 3 + 2], i); return s; };
    const cache = new Map(), get = i => { if (!cache.has(i)) cache.set(i, pick(i)); return cache.get(i); };
    for (let t = 0; t < ix.length; t += 3) {
      const A = ix[t], C = ix[t + 1], D = ix[t + 2], s0 = get(A), s1 = get(C), s2 = get(D); if (!s0 || !s1 || !s2) continue;
      const v3 = [A, C, D], uv = v3.map(i => this.wrapUV(i, get(i)));
      const f = v3.map((i, k) => {
        const s = get(i); let [uu, vv, per] = uv[k]; if (per && uu - uv[0][0] > per / 2) uu -= per; else if (per && uu - uv[0][0] < -per / 2) uu += per;
        const key = i + '|' + uu.toFixed(3); let j = map.get(key);
        if (j == null) {
          const o = s.off || 0, nx = I.N[i * 3], ny = I.N[i * 3 + 1], nz = I.N[i * 3 + 2], M = s.M || (s.M = this.mat(s));
          j = this.vert(I.P[i * 3] + nx * o, I.P[i * 3 + 1] + ny * o, I.P[i * 3 + 2] + nz * o, nx, ny, nz, uu * M.uv, vv * M.uv, M, [I.SI[i * 4], I.SW[i * 4], I.SI[i * 4 + 1], I.SW[i * 4 + 1], I.SI[i * 4 + 2], I.SW[i * 4 + 2], I.SI[i * 4 + 3], I.SW[i * 4 + 3]]); map.set(key, j);
        } return j; });
      this.tri(f[0], f[1], f[2]);
    }
  }
  wrapUV(i, s) {
    const I = this.I; if (!s.layer || s.layer === 'skin') return [I.U[i * 2], I.U[i * 2 + 1], 0];
    const x = I.P[i * 3], y = I.P[i * 3 + 1], z = I.P[i * 3 + 2], J = I.J;
    if (Math.abs(x) > 0.2 && y > J[B.lowerarm_l].y - 0.16) { const a = Math.atan2(y - J[B.lowerarm_l].y, z - J[B.lowerarm_l].z); return [a * 0.055, Math.abs(x), Math.PI * 0.11]; }
    if (y < J[B.thigh_l].y - 0.1) { const c = J[x > 0 ? B.calf_l : B.calf_r], a = Math.atan2(x - c.x, z - c.z); return [a * 0.075, y, Math.PI * 0.15]; }
    return [Math.atan2(x, z) * 0.16, y, Math.PI * 0.32];
  }
  // Ringe [Mitte, rx, rz] entlang einer Achse zu einem Schlauch verbinden; ringVec liefert die beiden Querachsen
  loft(rings, seg, M, weight, o = {}) {
    if (!M.c) M = this.mat(M); const base = this.count, a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2, rows = []; let v = 0;
    const X = o.X || [1, 0, 0], Z = o.Z || [0, 0, 1];
    rings.forEach((r, k) => {
      if (k) v += Math.hypot(r.c[0] - rings[k - 1].c[0], r.c[1] - rings[k - 1].c[1], r.c[2] - rings[k - 1].c[2]) + Math.abs(r.rx - rings[k - 1].rx) * 0.5; const row = [];
      for (let i = 0; i <= seg; i++) {
        const a = a0 + (a1 - a0) * i / seg, s = Math.sin(a), c = Math.cos(a), bump = o.shape ? o.shape(a, k / (rings.length - 1)) : 1, rx = r.rx * bump, rz = r.rz * bump, dy = o.lift ? o.lift(a, k / (rings.length - 1)) : 0;
        const x = r.c[0] + X[0] * s * rx + Z[0] * c * rz, y = r.c[1] + X[1] * s * rx + Z[1] * c * rz + dy, z = r.c[2] + X[2] * s * rx + Z[2] * c * rz;
        row.push(this.vert(x, y, z, 0, 1, 0, (a - a0) * Math.max(r.rx, r.rz, 0.05) * M.uv * (o.uu || 1), v * M.uv, M, weight(x, y, z, a, k / (rings.length - 1))));
      } rows.push(row);
    });
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < seg; i++) { const a = rows[k][i], b = rows[k][i + 1], c = rows[k + 1][i], d = rows[k + 1][i + 1]; if (o.flip) { this.tri(a, c, b); this.tri(b, c, d); } else { this.tri(a, b, c); this.tri(b, d, c); } }
    this.normals(base, a1 - a0 > 6.2 ? rows : null);
  }
  // beliebige Three-Geometrie starr an einen Knochen (Koordinaten: Ruhepose)
  geo(g, M, bone, mtx) {
    if (!M.c) M = this.mat(M); if (mtx) { g = g.clone(); g.applyMatrix4(mtx); } const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, base = this.count, w = Array.isArray(bone) ? bone : [typeof bone === 'string' ? B[bone] : bone, 1];
    const sc = M.geoUv || 0.3; for (let i = 0; i < p.count; i++) this.vert(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), (u ? u.getX(i) : 0) * M.uv * sc, (u ? u.getY(i) : 0) * M.uv * sc, M, w);
    const ix = g.index ? g.index.array : null, c = ix ? ix.length : p.count; for (let i = 0; i < c; i++) this.ix.push(base + (ix ? ix[i] : i));
  }
  normals(base, rows) {
    const p = this.p, acc = new Float32Array((this.count - base) * 3), i0 = this._ni || 0;
    for (let t = i0; t < this.ix.length; t += 3) {
      const a = this.ix[t], b = this.ix[t + 1], c = this.ix[t + 2]; if (a < base || b < base || c < base) continue;
      _a.set(p[a * 3], p[a * 3 + 1], p[a * 3 + 2]); _b.set(p[b * 3], p[b * 3 + 1], p[b * 3 + 2]).sub(_a); _c.set(p[c * 3], p[c * 3 + 1], p[c * 3 + 2]).sub(_a); _n.crossVectors(_b, _c);
      for (const i of [a, b, c]) { acc[(i - base) * 3] += _n.x; acc[(i - base) * 3 + 1] += _n.y; acc[(i - base) * 3 + 2] += _n.z; }
    }
    if (rows) for (const r of rows) { const a = (r[0] - base) * 3, b = (r[r.length - 1] - base) * 3; for (let k = 0; k < 3; k++) acc[a + k] = acc[b + k] = acc[a + k] + acc[b + k]; }
    for (let i = base; i < this.count; i++) { _n.set(acc[(i - base) * 3], acc[(i - base) * 3 + 1], acc[(i - base) * 3 + 2]).normalize(); this.n[i * 3] = _n.x; this.n[i * 3 + 1] = _n.y; this.n[i * 3 + 2] = _n.z; }
    this._ni = this.ix.length;
  }
  build() {
    const g = new T.BufferGeometry(), f = (n, a, s, norm) => g.setAttribute(n, new T.BufferAttribute(a, s, norm));
    f('position', new Float32Array(this.p), 3); f('normal', new Float32Array(this.n), 3); f('uv', new Float32Array(this.u), 2);
    f('color', new Float32Array(this.c), 3); f('aMat', new Float32Array(this.m), 4); f('skinIndex', new Uint8Array(this.si), 4); f('skinWeight', new Float32Array(this.sw), 4);
    g.setIndex(this.count > 65535 ? new T.BufferAttribute(new Uint32Array(this.ix), 1) : new T.BufferAttribute(new Uint16Array(this.ix), 1));
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.5); return g;
  }
}

/* ------------------------------------------------------------ Detailtexturen (Normalen XY, Helligkeit, Goldmaske) */
let detail = null;
export function detailTex(size = 256) {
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
  detail = new T.DataArrayTexture(out, S, S, layers); detail.format = T.RGBAFormat; detail.type = T.UnsignedByteType; detail.wrapS = detail.wrapT = T.RepeatWrapping; detail.minFilter = T.LinearMipmapLinearFilter; detail.magFilter = T.LinearFilter; detail.generateMipmaps = true; detail.anisotropy = 4; detail.needsUpdate = true; return detail;
}

/* Material für Figuren. crowd = { tex, w, h } → Instanzen mit Animationstextur statt Skelett */
export function figMaterial(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: o.side ?? T.FrontSide, envMapIntensity: 1 });
  const u = m.userData.u = { uDet: { value: detailTex() }, uSkin: { value: o.skinTex || null }, uGold: { value: new T.Color(o.gold || '#d9a441') }, uTint: { value: new T.Color(o.tint || '#ffffff') }, uFlash: { value: 0 }, uRim: { value: new T.Color(0, 0, 0) }, uAnim: { value: o.crowd ? o.crowd.tex : null }, uAH: { value: o.crowd ? o.crowd.h : 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    let vs = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat; varying vec4 vMat; flat varying float vLay; varying vec2 vU; varying vec3 vTint; varying float vFl;\n' + (o.crowd ? CROWD_VS : 'uniform vec3 uTint; uniform float uFlash;\n'))
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMat=aMat; vLay=aMat.x; vU=uv; ' + (o.crowd ? 'vTint=iTint.rgb; vFl=iTint.a;' : 'vTint=uTint; vFl=uFlash;'));
    if (o.crowd) vs = vs.replace('#include <beginnormal_vertex>', 'mat4 cM=crowdMat(); vec3 objectNormal=mat3(cM)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(cM*vec4(position,1.0)).xyz;');
    sh.vertexShader = vs;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uDet; uniform sampler2D uSkin; uniform vec3 uGold,uRim; varying vec4 vMat; flat varying float vLay; varying vec2 vU; varying vec3 vTint; varying float vFl; vec4 fD; float fL;')
      .replace('#include <color_fragment>', `fL=floor(vLay+0.5); vec2 dU=vU*4.0; fD=texture(uDet,vec3(dU,fL)); vec3 bc=vColor; bc=mix(bc,bc*vTint,vMat.w);
        if(fL<0.5) bc*=texture2D(uSkin,vU).rgb*1.35; else { bc*=fD.b*1.5; bc=mix(bc,uGold,fD.a*0.9); }
        diffuseColor.rgb=bc;`)
      .replace('#include <roughnessmap_fragment>', 'float gd=fL>0.5?fD.a:0.0; float roughnessFactor=mix(vMat.z,0.34,gd*0.8)+(fL>0.5?(1.0-fD.b*1.5)*0.12:0.0); roughnessFactor=clamp(roughnessFactor,0.12,1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(max(0.0,vMat.y),0.9,gd*0.8);')
      .replace('#include <normal_fragment_maps>', `if(!(dot(normal,normal)>0.25)) normal=normalize(vViewPosition+vec3(1e-4)); if(fL>0.5){ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vU),s1=dFdy(vU); vec3 N0=normal; vec3 c1=cross(q1,N0),c0=cross(N0,q0); vec3 tT=c1*s0.x+c0*s1.x,tB=c1*s0.y+c0*s1.y; float dt=max(dot(tT,tT),dot(tB,tB)); if(dt>1e-20){ float iv=inversesqrt(dt); vec2 mp=fD.rg*2.0-1.0; normal=normalize(tT*(mp.x*iv)+tB*(mp.y*iv)+N0*sqrt(max(0.05,1.0-dot(mp,mp)))); } }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float rim=pow(1.0-saturate(dot(normalize(vViewPosition),normal)),3.0); totalEmissiveRadiance+=uRim*rim+vec3(1.0,0.82,0.62)*vFl*(0.1+rim*0.55); if(vMat.y<-0.05) totalEmissiveRadiance+=bc*2.6*(-vMat.y); }');
  };
  m.customProgramCacheKey = () => 'tb-fig' + (o.crowd ? 1 : 0); return m;
}
// Tiefe fürs Schattenbild der Instanzen
export function crowdDepth(o) {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  m.onBeforeCompile = sh => { sh.uniforms.uAnim = { value: o.tex }; sh.uniforms.uAH = { value: o.h };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + CROWD_VS).replace('#include <begin_vertex>', 'mat4 cM=crowdMat(); vec3 transformed=(cM*vec4(position,1.0)).xyz;'); };
  m.customProgramCacheKey = () => 'tb-crowd-depth'; return m;
}
const CROWD_VS = `attribute vec4 skinIndex; attribute vec4 skinWeight; attribute vec4 iTint; attribute vec2 iFrame; uniform highp sampler2D uAnim; uniform float uAH;
mat4 bm(float b,float y){ float w=${(NB * 3).toFixed(1)}; vec4 r0=texture2D(uAnim,vec2((b*3.0+0.5)/w,y)),r1=texture2D(uAnim,vec2((b*3.0+1.5)/w,y)),r2=texture2D(uAnim,vec2((b*3.0+2.5)/w,y)); return mat4(r0.x,r1.x,r2.x,0.0,r0.y,r1.y,r2.y,0.0,r0.z,r1.z,r2.z,0.0,r0.w,r1.w,r2.w,1.0); }
mat4 crowdMat(){ float y=(iFrame.x+0.5)/uAH; float s=skinWeight.x+skinWeight.y; return bm(skinIndex.x,y)*(skinWeight.x/s)+bm(skinIndex.y,y)*(skinWeight.y/s); }
`;
export { LAY };
