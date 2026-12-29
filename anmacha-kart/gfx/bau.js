/* Kart Rush: Modell-Baukasten. Alles, was hier gebaut wird, landet in EINEM Netz mit EINEM Material:
   Farbe, Rauheit, Metall und Leuchten stehen je Ecke im Netz – ein ganzes Kart kostet so nur einen Zeichenaufruf. */
import * as T from 'three';
const _c = new T.Color(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _n = new T.Matrix3(), _v = new T.Vector3();
// Oberflächen: [Rauheit, Metall]
export const STOFF = { lack: [0.2, 0.32], matt: [0.72, 0], kunst: [0.45, 0], gummi: [0.92, 0], carbon: [0.38, 0.35], chrom: [0.1, 1], stahl: [0.34, 0.9], gold: [0.22, 1], glas: [0.04, 0.55], stein: [0.95, 0], holz: [0.8, 0], stoff: [0.95, 0], eis: [0.08, 0.15] };
export class Bau {
  constructor(fein = 1) { this.fein = fein; this.p = []; this.n = []; this.c = []; this.r = []; this.i = []; }
  // geo in dieses Netz übernehmen; o: { c Farbe, f Stoff, e Leuchten 0..n, x y z rx ry rz s sx sy sz, col: (x,y,z,nx,ny,nz) => Farbe (vor der Platzierung) }
  add(geo, o = {}) {
    const f = STOFF[o.f || 'kunst'], P = geo.attributes.position, N = geo.attributes.normal, base = this.p.length / 3; const s = o.s == null ? 1 : o.s;
    _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.ord || 'YXZ')), _s.set(s * (o.sx == null ? 1 : o.sx), s * (o.sy == null ? 1 : o.sy), s * (o.sz == null ? 1 : o.sz))); if (o.m) _m.premultiply(o.m); _n.getNormalMatrix(_m); const flip = _m.determinant() < 0;
    _c.set(o.c == null ? 0xffffff : o.c); const cr = _c.r, cg = _c.g, cb = _c.b;
    for (let i = 0; i < P.count; i++) {
      let r = cr, g = cg, b = cb, rr = f[0], mm = f[1], ee = o.e || 0; if (o.roh) { const C = geo.attributes.color, S = geo.attributes.stoff; r = C.getX(i); g = C.getY(i); b = C.getZ(i); rr = S.getX(i); mm = S.getY(i); ee = S.getZ(i); }
      if (o.col) { const q = o.col(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i)); if (q != null) { if (Array.isArray(q)) { _c.set(q[0]); const g2 = STOFF[q[1]]; if (g2) { rr = g2[0]; mm = g2[1]; } if (q[2] != null) ee = q[2]; } else _c.set(q); r = _c.r; g = _c.g; b = _c.b; } }
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(r, g, b); this.r.push(rr, mm, ee);
    }
    const I = geo.index, k = I ? I.count : P.count; for (let i = 0; i < k; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, c = I ? I.getX(i + 2) : i + 2; flip ? this.i.push(base + a, base + c, base + b) : this.i.push(base + a, base + b, base + c); }
    return this;
  }
  box(w, h, d, o = {}) { return this.add(rundBox(w, h, d, o.r == null ? Math.min(w, h, d) * 0.18 : o.r, this.fein), o); }
  kante(w, h, d, o = {}) { return this.add(G('b', () => new T.BoxGeometry(1, 1, 1)), Object.assign({}, o, { sx: w * (o.sx || 1), sy: h * (o.sy || 1), sz: d * (o.sz || 1) })); }
  kugel(r, o = {}) { const q = o.q || 14; return this.add(G('k' + q, () => new T.SphereGeometry(1, q, Math.max(6, q * 0.7 | 0))), Object.assign({}, o, { sx: r * (o.sx || 1), sy: r * (o.sy || 1), sz: r * (o.sz || 1) })); }
  zyl(r1, r2, h, o = {}) { const q = o.q || 16, k = 'z' + r2 / r1 + q + (o.offen ? 'o' : ''); return this.add(G(k, () => new T.CylinderGeometry(r1 ? 1 : 0, r1 ? r2 / r1 : 1, 1, q, 1, !!o.offen)), Object.assign({}, o, { sx: (r1 || r2) * (o.sx || 1), sy: h, sz: (r1 || r2) * (o.sz || 1) })); }
  ring(r, d, o = {}) { const q = o.q || 24; return this.add(new T.TorusGeometry(r, d, o.k || 8, q, o.bogen || Math.PI * 2), o); }
  rohr(pts, r, o = {}) { const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), !!o.zu, 'catmullrom', o.t == null ? 0.35 : o.t); return this.add(new T.TubeGeometry(cv, o.q || pts.length * 6, r, o.k || 8, !!o.zu), o); }
  dreh(pts, o = {}) { return this.add(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), o.q || 24), o); }
  /* Karosserie aus Querschnitten entlang Z: { z, w halbe Breite, o oben, u unten, x Mitte, n Eckigkeit (2 = rund, 4+ = kastig) } */
  loft(rs, o = {}) { return this.add(loftGeo(rs, o.q || 28, o.zw || 4), o); }
  spiegel(f) { f(1); f(-1); return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('stoff', new T.Float32BufferAttribute(this.r, 3)); g.setIndex(this.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g; }
  netz(mat) { return new T.Mesh(this.geo(), mat || bauMat()); }
}
const GC = new Map(); export const G = (k, f) => { let g = GC.get(k); if (!g) GC.set(k, g = f()); return g; };
export function rundBox(w, h, d, r, fein = 3) {
  const k = [w, h, d, r].map(v => v.toFixed(3)).join() + fein; return G('rb' + k, () => {
    const s = fein, g = new T.BoxGeometry(1, 1, 1, s * 2 + 1, s * 2 + 1, s * 2 + 1), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2]; r = Math.min(r, ...H);
    const n = s * 2 + 1, map = (t, half) => { const i = Math.round((t + 0.5) * n); return i <= s ? [-(half - r), -Math.cos(i / s * Math.PI / 2)] : [half - r, Math.cos((n - i) / s * Math.PI / 2)]; };
    for (let i = 0; i < P.count; i++) { const a = [P.getX(i), P.getY(i), P.getZ(i)].map((t, k2) => map(t, H[k2])); _v.set(a[0][1], a[1][1], a[2][1]); const l = _v.length() || 1; _v.divideScalar(l); P.setXYZ(i, a[0][0] + _v.x * r, a[1][0] + _v.y * r, a[2][0] + _v.z * r); N.setXYZ(i, _v.x, _v.y, _v.z); }
    // flache Seiten behalten flache Normalen
    return g; });
}
const cr1 = (a, b, c, d, t) => 0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export function loftGeo(rs, q, zw) {
  const R = [], keys = ['z', 'w', 'o', 'u', 'x', 'n'], D = { x: 0, n: 2.6 }; const val = (r, k) => r[k] == null ? D[k] : r[k];
  for (let i = 0; i < rs.length - 1; i++) for (let s = 0; s < zw; s++) { const t = s / zw, a = rs[Math.max(0, i - 1)], b = rs[i], c = rs[i + 1], d = rs[Math.min(rs.length - 1, i + 2)], r = {}; for (const k of keys) r[k] = cr1(val(a, k), val(b, k), val(c, k), val(d, k), t); r.w = Math.max(0.001, r.w); R.push(r); }
  R.push(Object.assign({}, D, rs[rs.length - 1]));
  const p = [], idx = []; for (const r of R) { const cy = (r.o + r.u) / 2, h = Math.max(0.001, (r.o - r.u) / 2); for (let i = 0; i <= q; i++) { const a = i / q * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / r.n; p.push((r.x || 0) + Math.sign(c) * Math.pow(Math.abs(c), e) * r.w, cy + Math.sign(s) * Math.pow(Math.abs(s), e) * h, r.z); } }
  const W = q + 1; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < q; i++) { const a = j * W + i, b = a + W; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  [[0, 1], [R.length - 1, 0]].forEach(([j, inv]) => { const c = p.length / 3, r = R[j]; p.push(r.x || 0, (r.o + r.u) / 2, r.z); for (let i = 0; i < q; i++) { const a = j * W + i; inv ? idx.push(c, a + 1, a) : idx.push(c, a, a + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); const flip = R[0].z > R[R.length - 1].z; if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals();
  // Naht: erste und letzte Spalte teilen sich die Normale
  const N = g.attributes.normal; for (let j = 0; j < R.length; j++) { const a = j * W, b = a + q, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
// Gemeinsames Material: liest Rauheit/Metall/Leuchten aus dem Netz
export function stoffPatch(m, extra) {
  const alt = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { if (alt) alt(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 stoff; varying vec3 vStoff;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStoff = stoff;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vStoff;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vStoff.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vStoff.y;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vStoff.z;'); if (extra) extra(s); };
  m.customProgramCacheKey = () => 'stoff' + (extra ? extra.key || extra.toString().length : ''); return m;
}
let BM = null; export const bauMat = () => BM || (BM = stoffPatch(new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1.1 })));
