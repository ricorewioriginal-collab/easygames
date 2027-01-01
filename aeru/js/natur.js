/* AERU – Natur: gemalte Bäume (Blattballen mit weichem Licht), runde Felsen und eine dichte Wiese aus echten Halmen.
   Die Wiese wandert als Feld mit der Kamera mit und liest Höhe, Dichte und Helligkeit aus einer Karte der Welt –
   dadurch ist sie in jeder Weltgröße gleich dicht und gleich teuer. */
import * as T from 'three';
import { rng, uTime, sicht, tex } from './kit.js';
const { sin, cos, PI, sqrt, abs, max, min, floor, hypot, atan2 } = Math, V3 = T.Vector3, TAU = PI * 2;

/* ---------- Blattbild: runder Ballen aus hellen Blättern, Mitte deckend */
let blattT = null; function blattTex() {
  if (blattT) return blattT; const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), r = rng(41); x.translate(S / 2, S / 2);
  for (let i = 0; i < 96; i++) { const u = i / 96, d = (1 - u) * S * 0.37, a = r() * TAU, l = 34 + r() * 16, v = 140 + u * 78 + r() * 26 | 0; x.save(); x.translate(cos(a) * d, sin(a) * d); x.rotate(a + (r() - 0.5) * 1.1); x.beginPath(); x.moveTo(-l * 0.75, 0); x.quadraticCurveTo(-l * 0.1, -l * 0.52, l, 0); x.quadraticCurveTo(-l * 0.1, l * 0.52, -l * 0.75, 0); x.fillStyle = `rgb(${v},${v},${v})`; x.fill(); x.lineWidth = 2; x.strokeStyle = `rgb(${v * 0.66 | 0},${v * 0.66 | 0},${v * 0.66 | 0})`; x.stroke(); x.beginPath(); x.moveTo(-l * 0.6, 0); x.lineTo(l * 0.8, 0); x.strokeStyle = `rgb(${min(255, v + 34)},${min(255, v + 34)},${min(255, v + 34)})`; x.lineWidth = 2.4; x.stroke(); x.restore(); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return (blattT = t);
}
/* Sammler für eine Pflanzenform: Ort, Normale, Bild, Farbe, Windanteil */
class Form {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.w = []; this.i = []; }
  geo(g, m, col, wind = 0, hell = null, norm = null) {
    const b = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal, v = new V3(), n = new V3(), nm = new T.Matrix3().getNormalMatrix(m), c = new T.Color(col);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); if (norm) norm(v, n); const h = hell ? hell(v, n) : 1; this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.u.push(0.5, 0.5); this.c.push(c.r * h, c.g * h, c.b * h); this.w.push(wind); }
    const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.i.push(I.getX(i) + b); else for (let i = 0; i < P.count; i++) this.i.push(i + b);
  }
  // Blattkarte an p, blickt nach d
  karte(p, d, s, roll, col, n, wind) {
    const b = this.p.length / 3, up = abs(d.y) > 0.95 ? new V3(1, 0, 0) : new V3(0, 1, 0), a = new V3().crossVectors(up, d).normalize(), e = new V3().crossVectors(d, a), ca = cos(roll) * s, sa = sin(roll) * s;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = x * ca - y * sa, Y = x * sa + y * ca; this.p.push(p.x + a.x * X + e.x * Y, p.y + a.y * X + e.y * Y, p.z + a.z * X + e.z * Y); this.n.push(n.x, n.y, n.z); this.u.push((x + 1) / 2, (y + 1) / 2); this.c.push(col.r, col.g, col.b); this.w.push(wind); }
    this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  fertig() { const g = new T.BufferGeometry(), f = (k, a, s) => g.setAttribute(k, new T.Float32BufferAttribute(a, s)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); f('aB', this.w, 1); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
function stamm(F, pts, col) { // Stamm aus Punkten [x, y, z, radius]
  const n = 8, p = [], nn = [], ix = []; pts.forEach(([x, y, z, r], k) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, w = k ? r : r * (1 + 0.28 * cos(a * 4)); p.push(x + cos(a) * w, y, z + sin(a) * w); nn.push(cos(a), 0.1, sin(a)); } });
  for (let k = 0; k + 1 < pts.length; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setIndex(ix); F.geo(g, new T.Matrix4(), col, 0, v => 0.72 + min(0.4, max(0, v.y) * 0.16));
}
function krone(F, balls, col, r, o = {}) { // Ballen [x, y, z, radius]; Licht von oben, Schatten unten
  const C = new V3(), c0 = new T.Color(col), c = new T.Color(), lo = min(...balls.map(b => b[1] - b[3])), hi = max(...balls.map(b => b[1] + b[3])); balls.forEach(b => C.add(new V3(b[0], b[1], b[2]))); C.divideScalar(balls.length); C.y -= 0.4;
  const warm = new T.Color(o.hell || '#fff08a'), snow = new T.Color('#f4faff'), ton = (y, k = 1) => { const t = (y - lo) / (hi - lo); c.copy(c0).multiplyScalar((0.95 + t * 1.15) * k); c.lerp(warm, max(0, t - 0.4) * 0.3); if (o.snow) c.lerp(snow, min(1, max(0, t - 0.55 + o.snow * 0.5) * 1.9)); return c; };
  const ico = new T.IcosahedronGeometry(1, 1);
  for (const [x, y, z, R] of balls) { const a = F.c.length; F.geo(ico, new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion(), new V3(R * 0.8, R * 0.76, R * 0.8)), '#ffffff', 0.5); for (let i = a; i < F.c.length; i += 3) { ton(F.p[i + 1], 0.72); F.c[i] = c.r; F.c[i + 1] = c.g; F.c[i + 2] = c.b; } }
  for (const [x, y, z, R] of balls) { const n = Math.round((o.n || 15) * R * R / 1.4) + 9; for (let i = 0; i < n; i++) { const fy = 1 - 2 * (i + 0.5) / n, q = sqrt(1 - fy * fy), a = i * 2.39996 + R * 9; if (fy < -0.75) continue; const d = new V3(cos(a) * q, fy, sin(a) * q), p = new V3(x, y, z).addScaledVector(d, R * 0.86), nn = new V3().copy(p).sub(C).normalize().multiplyScalar(0.55).add(d).normalize(); ton(p.y, 0.9 + r() * 0.22); d.x += (r() - 0.5) * 0.9; d.y += (r() - 0.5) * 0.9; d.z += (r() - 0.5) * 0.9; F.karte(p, d.normalize(), R * (0.42 + r() * 0.14) + 0.12, r() * 6, c, nn, 1); } }
}
function tanne(F, L, o, H, R, n) { // geschwungene Zweigröcke, Spitzen hochgezogen
  stamm(F, [[0, -0.5, 0, 0.36], [0, 0.6, 0, 0.2], [0, H * 0.7, 0, 0.08]], '#6a4a34'); const c = new T.Color(), c0 = new T.Color(L), hell = new T.Color('#d8f08a'), sn = new T.Color('#f4faff'), S = 18, rw = 3;
  for (let k = 0; k < n; k++) { const u = k / n, y = 0.7 + u * (H - 1.1), R1 = R * (1 - u * 0.82), h = H / n * 1.55, p = [], col = [], ix = [];
    for (let q = 0; q <= rw; q++) for (let i = 0; i <= S; i++) { const a = (i + k * 0.5) / S * TAU, v = q / rw, rr = R1 * (v ** 0.8) * (v > 0.9 && !(i % 2) ? 0.8 : 1), yy = y + h * (1 - v) * (1 - v * 0.25) - (v > 0.9 && i % 2 ? 0.1 : 0) + (v > 0.6 ? 0.06 : 0); p.push(cos(a) * rr, yy, sin(a) * rr); c.copy(c0).multiplyScalar(0.9 + u * 0.5 + v * 0.7).lerp(hell, v > 0.9 ? 0.22 : 0); if (o.snow) c.lerp(sn, min(0.95, o.snow * (q === 1 ? 1.1 : q === 2 ? 0.95 : 0.45))); col.push(c.r, c.g, c.b); }
    for (let q = 0; q < rw; q++) for (let i = 0; i < S; i++) { const a = q * (S + 1) + i, b = a + S + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const st = F.c.length; F.geo(g, new T.Matrix4(), '#fff', u * 0.6, null, (v, m) => { m.set(v.x, 0.9, v.z).normalize(); }); for (let i = 0; i < col.length; i++) F.c[st + i] = col[i]; }
}
/* ---------- Baumarten (Maße in Metern) */
const BAUM = {
  laub1: (F, L, r, o) => { stamm(F, [[0, -0.5, 0, 0.55], [0.05, 0.5, 0, 0.34], [0.12, 1.8, 0.05, 0.25], [0, 3.1, 0, 0.17]], '#7a5638'); krone(F, [[0, 3.9, 0, 1.55], [1.15, 3.3, 0.3, 1.1], [-1.1, 3.45, -0.25, 1.12], [0.1, 3.2, 1.1, 1.05], [-0.1, 3.3, -1.15, 1.05], [0.35, 4.9, 0.1, 1.0]], L, r, o); },
  laub3: (F, L, r, o) => { stamm(F, [[0, -0.5, 0, 0.42], [0, 0.6, 0, 0.24], [-0.12, 2.4, 0, 0.18], [0, 4.2, 0, 0.1]], '#8a6444'); krone(F, [[0, 3.3, 0, 1.15], [0.35, 4.4, 0.1, 1.05], [-0.3, 5.3, 0, 0.85], [0.05, 6.1, 0, 0.58]], L, r, o); },
  apfel: (F, L, r, o) => { stamm(F, [[0, -0.5, 0, 0.42], [0.1, 0.5, 0, 0.26], [0, 1.6, 0, 0.18]], '#7a5638'); krone(F, [[0, 2.5, 0, 1.2], [0.85, 2.15, 0.2, 0.85], [-0.8, 2.2, 0.1, 0.85], [0, 2.1, -0.85, 0.8], [0, 2.1, 0.85, 0.8]], L, r, o); const s = new T.IcosahedronGeometry(0.13, 1); for (let i = 0; i < 16; i++) { const a = i * 2.4, h = 1.7 + (i * 0.618 % 1) * 1.3, d = 1.55 - abs(h - 2.2) * 0.65; F.geo(s, new T.Matrix4().makeTranslation(cos(a) * d, h, sin(a) * d), i % 4 ? '#e8331f' : '#ffc23a', 1); } },
  bluete: (F, L, r, o) => { stamm(F, [[0, -0.5, 0, 0.42], [0.2, 0.7, 0, 0.26], [-0.1, 2, 0.1, 0.2], [0.1, 2.9, 0, 0.12]], '#6a4438'); krone(F, [[0.1, 3.4, 0, 1.25], [1.1, 2.9, 0.2, 0.95], [-1.0, 3.0, 0.3, 0.95], [0, 2.9, -1.05, 0.9], [0.1, 4.2, 0.1, 0.8]], o.bluete || '#ff9ac0', r, { ...o, hell: '#fff4f8' }); },
  busch1: (F, L, r, o) => { krone(F, [[0, 0.45, 0, 0.72], [0.62, 0.32, 0.1, 0.5], [-0.55, 0.34, 0.2, 0.52], [0.1, 0.3, -0.55, 0.48]], L, r, { ...o, n: 22 }); const s = new T.IcosahedronGeometry(0.07, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = 0.3 + (i * 0.618 % 1) * 0.9; F.geo(s, new T.Matrix4().makeTranslation(cos(a) * sin(e) * 0.9, 0.42 + cos(e) * 0.66, sin(a) * sin(e) * 0.9), o.beere || '#ffe060', 1); } },
  tanne1: (F, L, r, o) => tanne(F, L, o, 6.4, 1.75, 6), tanne2: (F, L, r, o) => tanne(F, L, o, 4.3, 1.5, 4),
};
let baumM = null; function baumMat() {
  if (baumM) return baumM; const m = baumM = new T.MeshLambertMaterial({ map: blattTex(), vertexColors: true, alphaTest: 0.5, side: T.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uT = uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; attribute float aB;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*0.31+instanceMatrix[3].z*0.23; transformed.x+=aB*(sin(uT*1.2+ph)*0.018*position.y+sin(uT*3.1+position.z*3.0+ph)*0.03); transformed.z+=aB*(cos(uT*1.0+ph)*0.012*position.y+cos(uT*2.7+position.x*3.0)*0.025);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=1.12;'); sicht(s); }; m.customProgramCacheKey = () => 'ae-baum2'; return m;
}
let felsG = null; function fels() {
  if (felsG) return felsG; return (felsG = [1, 2, 3].map(k => { const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position, r = rng(k * 77), E = []; for (let i = 0; i < 11; i++) E.push([new V3(r() - 0.5, r() * 0.9 - 0.25, r() - 0.5).normalize(), 0.62 + r() * 0.26]); const v = new V3(), c = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [d, h] of E) { const q = v.dot(d) - h; if (q > 0) v.addScaledVector(d, -q * 0.94); } v.y *= 0.86; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const s = 0.62 + 0.3 * max(0, n.getY(i)) + 0.18 * (p.getY(i) + 0.8) / 1.6; c.push(s * 1.02, s, s * (1.05 - 0.1 * n.getY(i))); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; }));
}
const KACHEL = 56, kacheln = (L, f) => { const K = {}; for (const t of L) (K[floor(t[0] / KACHEL) + '_' + floor(t[1] / KACHEL)] ||= []).push(t); const G = new T.Group(); for (const k in K) G.add(f(K[k])); return G; };
const felsMs = {}, felsMat = (f = '#b8ac98') => (felsMs[f] ||= new T.MeshStandardMaterial({ vertexColors: true, color: f, roughness: 0.95, envMapIntensity: 0.5 }));
const formen = {}; // je Art und Farbe einmal bauen
/* Bäume setzen: Liste [x, z, Zufall, Größe, y] */
export function baeume(art, liste, farbe, o = {}) {
  if (!liste.length) return new T.Group(); const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new V3(), s = new V3(), c = new T.Color();
  if (art === 'fels1') { const mt = felsMat(farbe); return kacheln(liste, l => { const G = new T.Group(); for (let k = 0; k < 3; k++) { const L = l.filter((_, i) => i % 3 === k); if (!L.length) continue; const I = new T.InstancedMesh(fels()[k], mt, L.length); L.forEach((t, i) => { const g = (t[3] || 1) * 0.95; M.compose(v.set(t[0], t[4] + g * 0.18, t[1]), q.setFromEuler(e.set(0, t[2] * 37, 0)), s.set(g * (1 + t[2] * 0.4), g * (0.75 + (t[2] * 7 % 1) * 0.6), g)); I.setMatrixAt(i, M); I.setColorAt(i, c.setScalar(0.9 + t[2] * 0.2)); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); G.add(I); } return G; }); }
  const key = art + farbe + (o.snow || 0) + (o.bluete || ''); if (!formen[key]) { const F = new Form(); (BAUM[art] || BAUM.laub1)(F, farbe, rng(art.length * 97 + 3), o); formen[key] = F.fertig(); }
  return kacheln(liste, l => { const I = new T.InstancedMesh(formen[key], baumMat(), l.length); l.forEach((t, i) => { const g = (t[3] || 1) * (0.9 + t[2] * 0.3); M.compose(v.set(t[0], t[4] - 0.05, t[1]), q.setFromEuler(e.set((t[2] - 0.5) * 0.08, t[2] * 41, ((t[2] * 5) % 1 - 0.5) * 0.08)), s.set(g, g * (0.92 + (t[2] * 7 % 1) * 0.22), g)); I.setMatrixAt(i, M); const h = 0.9 + (t[2] * 13 % 1) * 0.22; I.setColorAt(i, c.setRGB(h * (0.94 + (t[2] * 3 % 1) * 0.16), h, h * 0.96)); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); return I; });
}

/* ---------- Felsgruppen: große runde Blöcke, gestapelt, oben bemoost oder verschneit */
const blockG = {}; function block(k, fein) { const id = k + (fein ? 'f' : 'g'); if (blockG[id]) return blockG[id]; const g0 = new T.BoxGeometry(2, 2, 2, fein ? 7 : 4, fein ? 7 : 4, fein ? 7 : 4), p = g0.attributes.position, r = rng(k * 131 + 7), v = new V3(), E = []; for (let i = 0; i < 9; i++) E.push([new V3(r() - 0.5, (r() - 0.45) * 0.8, r() - 0.5).normalize(), 0.78 + r() * 0.16]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const m = max(abs(v.x), abs(v.y), abs(v.z)), q = v.clone().normalize(); v.multiplyScalar(0.62 / m * 1).add(q.multiplyScalar(0.4)); for (const [d, h] of E) { const e = v.dot(d) - h; if (e > 0) v.addScaledVector(d, -e * 0.9); } p.setXYZ(i, v.x, v.y * 0.86, v.z); }
  // Nähte der Würfelseiten verschmelzen, damit das Licht weich über die Kanten läuft
  const key = new Map(), ix = [], P = [], I = g0.index; const at = i => { const q = [p.getX(i), p.getY(i), p.getZ(i)], n = q.map(c => Math.round(c * 200)).join(); if (!key.has(n)) { key.set(n, P.length / 3); P.push(...q); } return key.get(n); }; for (let i = 0; i < I.count; i++) ix.push(at(I.getX(i))); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return (blockG[id] = g); }
const blockM = {}; function blockMat(th) { const top = th.snow > 0.3 ? '#f4f8ff' : th.cG || '#6aa040', f = th.fels || th.cR || '#a89a9a', id = top + f; if (blockM[id]) return blockM[id]; const m = blockM[id] = new T.MeshStandardMaterial({ color: f, roughness: 0.92, envMapIntensity: 0.55 });
  m.onBeforeCompile = s => { s.uniforms.uM = { value: new T.Color(top) }; s.uniforms.tR = { value: tex('rock_d') }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq=vec4(position,1.0);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq; vO=mat3(instanceMatrix)*normal;\n#else\nvO=normal;\n#endif\nvQ=wq.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ,vO; uniform vec3 uM; uniform sampler2D tR;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 no=normalize(vO),bw=pow(abs(no),vec3(4.0)); bw/=bw.x+bw.y+bw.z; vec3 tx=texture2D(tR,vQ.zy*0.16).rgb*bw.x+texture2D(tR,vQ.xz*0.16).rgb*bw.y+texture2D(tR,vQ.xy*0.16).rgb*bw.z; float l=dot(tx,vec3(0.34)); diffuseColor.rgb*=(0.62+l*0.95)*(0.8+0.3*no.y); diffuseColor.rgb=mix(diffuseColor.rgb,uM*(0.7+l*0.6),smoothstep(0.66,0.9,no.y+(l-0.45)*0.6));`); }; m.customProgramCacheKey = () => 'ae-block'; return m; }
export function felsgruppe(liste, th, hoehe, fein) {
  const mt = blockMat(th), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new V3(), s = new V3(), c = new T.Color(); return kacheln(liste, l => { const B = [[], [], []]; for (const [x, z, k, g, y] of l) { const r = rng(Math.floor(k * 9999) + 3); B[0].push([x, y + g * 0.35, z, g * (0.95 + r() * 0.2), g * (0.85 + r() * 0.35), r()]); const n = 2 + (r() * 3 | 0), a0 = r() * TAU;
      for (let i = 0; i < n; i++) { const a = a0 + i * 1.9 + r() * 0.5, d = g * (0.95 + r() * 0.35), g2 = g * (0.36 + r() * 0.34), X = x + cos(a) * d, Z = z + sin(a) * d; B[1 + i % 2].push([X, hoehe(X, Z) + g2 * 0.25, Z, g2, g2 * (0.8 + r() * 0.3), r()]); } if (r() < 0.75) B[1].push([x + (r() - 0.5) * g * 0.5, y + g * 1.35, z + (r() - 0.5) * g * 0.5, g * (0.58 + r() * 0.16), g * 0.5, r()]); if (r() < 0.3) B[2].push([x, y + g * 2.0, z, g * 0.36, g * 0.34, r()]); }
    const G = new T.Group(); B.forEach((L, k) => { if (!L.length) return; const I = new T.InstancedMesh(block(k + 1, fein && !k), mt, L.length); L.forEach((t, i) => { M.compose(v.set(t[0], t[1], t[2]), q.setFromEuler(e.set((t[5] - 0.5) * 0.3, t[5] * 43, ((t[5] * 7) % 1 - 0.5) * 0.3)), s.set(t[3], t[4], t[3] * (0.85 + (t[5] * 3 % 1) * 0.3))); I.setMatrixAt(i, M); I.setColorAt(i, c.setRGB(0.88 + t[5] * 0.2, 0.88 + t[5] * 0.18, 0.92 + (t[5] * 5 % 1) * 0.14)); }); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); G.add(I); }); return G; });
}
/* ---------- Überhängendes Gras an Klippenkanten */
let hangG = null, hangM = null; export function kanten(W, th, n, r) {
  if (!hangG) { const p = [], c = [], ix = [], q = rng(77); for (let i = 0; i < 11; i++) { const u = (i / 10 - 0.5) * 1.5, l = 0.55 + q() * 0.55, b = p.length / 3, w = 0.13 + q() * 0.05, s = (q() - 0.5) * 0.35; const P = (t, k) => { p.push(u + s * t + w * k * (1 - t * t), 0.16 * sin(t * 2.2) - l * t * t + 0.02, t * (0.5 + 0.1 * k) - 0.15); const h = 0.72 + 0.5 * sin(min(1, t * 1.6) * PI * 0.6); c.push(h, h, h * 0.9); }; P(0, -1); P(0, 1); P(0.45, -1); P(0.45, 1); P(0.8, -1); P(0.8, 1); P(1, 0); ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4, b + 4, b + 3, b + 5, b + 4, b + 5, b + 6); }
    hangG = new T.BufferGeometry(); hangG.setAttribute('position', new T.Float32BufferAttribute(p, 3)); hangG.setAttribute('color', new T.Float32BufferAttribute(c, 3)); hangG.setIndex(ix); hangG.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 0.9 : i % 3 === 2 ? 0.43 : 0), 3)); hangM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); hangM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); }; }
  const L = [], R = W.S / 2 - 6, V = new V3(), d = 1.15; for (let x = -R; x < R; x += d) for (let z = -R; z < R; z += d) { const X = x + r() * 0.5, Z = z + r() * 0.5; W.normal(X, Z, V); if (V.y < 0.8 || V.y > 0.995) continue; const h = W.terrain(X, Z); if (h < W.waterY + 0.5) continue; const m = hypot(V.x, V.z), dx = V.x / m, dz = V.z / m, f = h - W.terrain(X + dx * 1.3, Z + dz * 1.3); if (f < 0.95) continue; const wi = (Math.round((Z - W.o) / W.res) * W.N + Math.round((X - W.o) / W.res)) * 4; if (W.W[wi] > 0.3) continue; L.push([X + dx * 0.25, Z + dz * 0.25, atan2(dx, dz), 0.85 + r() * 0.5, W.terrain(X + dx * 0.25, Z + dz * 0.25)]); }
  if (!L.length) return null; while (L.length > n) { const i = r() * L.length | 0; L[i] = L[L.length - 1]; L.pop(); }
  const col = new T.Color(th.spitze || th.cG), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new V3(), s = new V3(), c = new T.Color(); return kacheln(L, l => { const I = new T.InstancedMesh(hangG, hangM, l.length); l.forEach((t, i) => { M.compose(v.set(t[0], t[4], t[1]), q.setFromEuler(e.set(0, t[2], 0)), s.setScalar(t[3])); I.setMatrixAt(i, M); I.setColorAt(i, c.copy(col).multiplyScalar(0.85 + (t[3] * 7 % 1) * 0.3)); }); I.receiveShadow = true; I.computeBoundingSphere(); return I; });
}

/* ---------- Wiese */
const halmG = k => { const p = [], h = [], ix = [], r = rng(k * 9 + 2); for (let b = 0; b < k; b++) { const a = b / k * TAU + r(), d = 0.05 + r() * 0.2, cx = cos(a) * d, cz = sin(a) * d, f = a + PI / 2 + (r() - 0.5), w = 0.045 + r() * 0.03, H = 0.7 + r() * 0.5, l = 0.14 + r() * 0.22, o = p.length / 3, X = cos(f) * w, Z = sin(f) * w, q = (t, s) => { const g = l * t * t; p.push(cx + cos(a) * g + X * s, H * t, cz + sin(a) * g + Z * s); h.push(t); }; q(0, 1); q(0, -1); q(0.55, 0.8); q(0.55, -0.8); q(1, 0); ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(h, 1)); g.setIndex(ix); return g; };
const blumG = () => { const p = [], h = [], c = [], ix = [], put = (x, y, z, t, w) => { p.push(x, y, z); h.push(t); c.push(w); return p.length / 3 - 1; }; ix.push(put(-0.016, 0, 0, 0, 0), put(0.016, 0, 0, 0, 0), put(0, 0.5, 0, 0.9, 0)); const m = put(0, 0.53, 0.02, 1, 2);
  for (let k = 0; k < 6; k++) { const w = k / 6 * TAU, e = []; for (const [dw, rr] of [[-0.42, 0.11], [0, 0.15], [0.42, 0.11]]) e.push(put(sin(w + dw) * rr, 0.5 + cos(w + dw) * rr * 0.55, 0.02 - cos(w + dw) * rr * 0.75, 1, 1)); ix.push(m, e[0], e[1], m, e[1], e[2]); }
  for (let k = 0; k < 6; k++) { const w = k / 6 * TAU, w2 = (k + 1) / 6 * TAU; ix.push(put(0, 0.545, 0.03, 1, 2), put(sin(w) * 0.05, 0.535 + cos(w) * 0.028, 0.03 - cos(w) * 0.038, 1, 2), put(sin(w2) * 0.05, 0.535 + cos(w2) * 0.028, 0.03 - cos(w2) * 0.038, 1, 2)); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(h, 1)); g.setAttribute('aP', new T.Float32BufferAttribute(c, 1)); g.setIndex(ix); return g; };
export class Wiese {
  // Karte: Höhe, Dichte 0..1, Helligkeit, Blumen 0..1 (halbe Genauigkeit, weich gefiltert)
  constructor(W, th, Q) {
    this.g = new T.Group(); const N = W.N, D = new Uint16Array(N * N * 4), hf = T.DataUtils.toHalfFloat; for (let i = 0; i < N * N; i++) { D[i * 4] = hf(W.H[i]); D[i * 4 + 1] = hf(W.gras[i]); D[i * 4 + 2] = hf(W.hell[i]); D[i * 4 + 3] = hf(W.blum[i]); }
    const t = this.t = new T.DataTexture(D, N, N, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; const q = Q.wiese || [5000, 42, 4, 500], sp = new T.Color(th.spitze || th.cG); if (!th.spitze) sp.lerp(new T.Color('#f4ff8a'), 0.3);
    this.u = { uT: uTime, tK: { value: t }, uO: { value: new V3(W.o, 1 / (W.res * N), 0.5 / N) }, uC: { value: new V3() }, uH: { value: new V3() }, uB: { value: q[1] }, uG: { value: new T.Color(th.cG) }, uS: { value: sp } };
    if (th.grass) this.feld(halmG(q[2]), q[0], th.grassH || 0.5, false, th); if (th.flowers) this.feld(blumG(), q[3], 0.95, true, th);
  }
  feld(g, n, hoch, blume, th) {
    const a = new Float32Array(n * 4), B = this.u.uB.value, r = rng(n); for (let i = 0; i < n; i++) { a[i * 4] = r() * B; a[i * 4 + 1] = r() * B; a[i * 4 + 2] = r(); a[i * 4 + 3] = r(); } g.setAttribute('aI', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const P = (th.blumen || ['#ffffff', '#ffd23a', '#ff6a9a', '#a88aff', '#ff7a4a']).map(c => new T.Color(c)); while (P.length < 5) P.push(P[P.length - 2] || P[0]);
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide }), u = { ...this.u, uHo: { value: hoch }, uP: { value: P } };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aI; attribute float aH; ${blume ? 'attribute float aP; uniform vec3 uP[5];' : ''} uniform sampler2D tK; uniform float uT,uB,uHo; uniform vec3 uO,uC,uH,uG,uS; varying vec3 vF;`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.0,1.0,0.0);')
        .replace('#include <begin_vertex>', `vec2 w=mod(aI.xy-uC.xz+uB*0.5,uB)-uB*0.5+uC.xz; vec2 uvK=(w-uO.x)*uO.y+uO.z; vec4 K=texture2D(tK,uvK); float ds=length(w-uC.xz)/(uB*0.5);
          float k=smoothstep(0.25,0.6,${blume ? 'K.a-aI.w*0.75+0.2' : 'K.g+(aI.w-0.5)*0.3'})*(1.0-smoothstep(0.72,1.0,ds)); ${blume ? 'k*=step(0.3,K.g);' : ''} float an=aI.z*6.283, ca=cos(an), sa=sin(an); vec3 q=position*k*vec3(1.15,uHo,1.15)*(0.75+aI.w*0.55); q.xz=mat2(ca,sa,-sa,ca)*q.xz;
          float b=aH*aH*k*uHo, g1=sin(w.x*0.11+w.y*0.07-uT*1.4), g2=sin(w.x*0.6+uT*2.6+aI.z*6.0); float wi=(0.22+max(0.0,g1)*0.42+g2*0.1)*b; q.x+=wi; q.z+=wi*0.5; q.y-=wi*0.2;
          vec3 hd=vec3(w.x,K.r,w.y)-uH; float hl=length(hd.xz), dr=(1.0-smoothstep(0.35,1.15,hl))*step(abs(hd.y),1.2)*aH; q.xz+=hd.xz/max(hl,0.1)*dr*0.45*k; q.y*=1.0-dr*0.6;
          vec3 transformed=vec3(w.x,K.r-0.03,w.y)+q; if(k<0.02) transformed=vec3(0.0,-999.0,0.0);
          ${blume ? 'int pi=int(mod(floor(aI.z*5.0)*step(0.55,aI.w)+floor(K.a*7.0+fract(w.x*0.02)*3.0),5.0)); vF=aP>1.5?vec3(1.0,0.62,0.05):aP>0.5?uP[pi]:uG*0.8;' : 'vF=mix(uG*K.b*0.98,uS*(0.98+K.b*0.25)*(1.0+max(0.0,g1)*0.18),aH*(0.45+aI.w*0.55));'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF;').replace('#include <color_fragment>', 'diffuseColor.rgb*=vF*1.2;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
    m.customProgramCacheKey = () => 'ae-wiese' + (blume ? 'b' : 'g');
    const M = new T.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; M.userData.own = 1; M.userData.ownMat = 1; this.g.add(M);
  }
  update(cam, hero) { const d = this.r ||= new V3(); cam.getWorldDirection(d); const k = this.u.uB.value * 0.36, l = hypot(d.x, d.z) || 1; this.u.uC.value.set(cam.position.x + d.x / l * k, 0, cam.position.z + d.z / l * k); this.u.uH.value.copy(hero); }
  dispose() { this.t.dispose(); }
}
