/* Tausend Banner – Rüstungen, Frisuren, Helme und Waffen (alles eigene Entwürfe, im Code gebaut). */
import * as T from 'three';
import { Builder, B, bodies } from './rig.js';
const M4 = T.Matrix4, V3 = T.Vector3, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const TRS = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new M4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new V3(sx, sy, sz));

// Körperquerschnitt auf Höhe y (nur Rumpf)
const slices = {};
function slice(key, y) {
  const k = key + y.toFixed(2); if (slices[k]) return slices[k]; const I = bodies[key]; let x = 0, z0 = 9, z1 = -9;
  for (let i = 0; i < I.P.length; i += 3) if (Math.abs(I.P[i + 1] - y) < 0.025 && Math.abs(I.P[i]) < 0.24) { x = Math.max(x, Math.abs(I.P[i])); z0 = Math.min(z0, I.P[i + 2]); z1 = Math.max(z1, I.P[i + 2]); }
  return (slices[k] = { rx: x, rz: (z1 - z0) / 2, cz: (z0 + z1) / 2 });
}
const rigid = b => { const i = B[b]; return () => [i, 1]; };
const skirtW = (y0, y1) => (x, y, z) => { const k = sm(y0, y1, y) * 0.86, s = clamp(x / 0.16 * 0.5 + 0.5), low = sm(0.62, 0.3, y) * 0.5; return [B.pelvis, 1 - k, B.thigh_l, k * s * (1 - low * 0.4) + 0, B.thigh_r, k * (1 - s) * (1 - low * 0.4), s > 0.5 ? B.calf_l : B.calf_r, k * low * 0.4]; };

/* S: Steckbrief
   cloth, cloth2, trim (Gold), armor (Farbe der Platten), metal, style: robe|light|medium|heavy, hair, beard, helm, plume … */
export function buildLook(S, o = {}) {
  const key = S.body || 'm', d = o.detail ?? 1, b = new Builder(key, d), I = b.I, J = I.J, seg = n => Math.max(5, Math.round(n * d)), heavy = S.style === 'heavy', robe = S.style === 'robe', light = S.style === 'light', medium = S.style === 'medium', tint = S.tint ? 1 : 0;
  const cloth = { color: S.cloth, layer: S.brocade === false ? 'cloth' : 'brocade', rough: 0.82, tint }, cloth2 = { color: S.cloth2, layer: 'cloth', rough: 0.9 }, gold = { color: S.trim || '#c9973a', layer: 'plain', metal: 0.95, rough: 0.3 };
  const arm = { color: S.armor || '#3b4048', layer: 'scale', metal: 0.75, rough: 0.42 }, plate = { color: S.armor || '#3b4048', layer: 'plate', metal: 0.85, rough: 0.36 }, leather = { color: S.leather || '#3a2519', layer: 'leather', rough: 0.68 };
  const wrist = J[B.hand_l].x - 0.02, shX = J[B.upperarm_l].x, shY = J[B.upperarm_l].y, neckY = J[B.neck_01].y, shZ = J[B.upperarm_l].z, waist = J[B.spine_01].y - 0.03;
  // ---- Haut, Augen, Brauen
  const skin = { color: S.skin || '#f0c8a4', layer: 'skin', rough: 0.56 }, brow = { color: S.hairColor || '#15100e', layer: 'hair', rough: 0.7 };
  const scl = { color: '#f4f0ea', layer: 'plain', rough: 0.18 }, iris = { color: S.eyes || '#2a170c', layer: 'plain', rough: 0.1 };
  let ey = 0, en = 0, ex = 0, ez = -9; if (!o.idx) { for (let i = 0; i < I.kind.length; i++) if (I.kind[i] === 1 && I.P[i * 3] > 0) { ex += I.P[i * 3]; ey += I.P[i * 3 + 1]; en++; ez = Math.max(ez, I.P[i * 3 + 2]); } ex /= en; ey /= en; }
  const bareArm = S.bare ? wrist : 0, sleeve = S.sleeve ?? wrist;
  b.shell((x, y, z, i) => { const k = I.kind[i]; if (k === 1) { return Math.hypot(Math.abs(x) - ex, y - ey) < 0.0072 && z > ez - 0.012 ? iris : scl; } if (k === 2) return brow; const ax = Math.abs(x);
    if (y > neckY - 0.03 && ax < 0.13) return skin; if (ax > wrist - 0.02) return skin; if (S.bare && ax > shX - 0.06 && y > 1.2) return skin; if (S.chestBare && y > waist - 0.05 && ax < 0.3) return skin; return null; }, o.idx);
  // ---- Unterkleid: Hose, Stiefel, Hemd mit Ärmeln
  const boots = { color: S.boots || '#241a14', layer: 'leather', rough: 0.6, off: 0.012 }, pants = { ...cloth2, off: 0.014 }, shirt = { ...cloth, off: 0.012 }, arms = { ...(S.sleeve2 ? cloth2 : cloth), off: robe ? 0.02 : 0.013 };
  b.shell((x, y, z, i) => { if (I.kind[i] !== 0) return null; const ax = Math.abs(x); if (y < 0.105) return null; if (y < 0.36) return boots; if (y < waist + 0.02 && ax < 0.32) return pants; if (ax < shX + 0.02 && y < neckY - 0.01 && y > waist - 0.06) return S.chestBare ? null : shirt; if (!S.bare && ax >= shX - 0.05 && ax < sleeve && y > 1.15) return arms; return null; }, o.idx);
  // Schuhe mit leicht aufgebogener Spitze
  for (const s of [1, -1]) { const L = s > 0 ? 'l' : 'r', f = J[B['foot_' + L]], r = (z, y, rx, ry) => ({ c: [f.x + s * 0.006, y, f.z + z], rx, rz: ry });
    b.loft([r(-0.085, 0.06, 0.012, 0.03), r(-0.07, 0.058, 0.04, 0.056), r(-0.02, 0.07, 0.048, 0.07), r(0.05, 0.062, 0.048, 0.06), r(0.13, 0.045, 0.054, 0.044), r(0.2, 0.038, 0.046, 0.034), r(0.245, 0.048, 0.02, 0.018), r(0.262, 0.066, 0.004, 0.005)], seg(10), { ...boots }, (x, y, z) => { const k = sm(f.z + 0.1, f.z + 0.17, z); return [B['foot_' + L], 1 - k, B['ball_' + L], k]; }, { Z: [0, 1, 0], flip: false });
    b.loft([r(-0.09, 0.008, 0.02, 0.01), r(-0.06, 0.008, 0.05, 0.011), r(0.08, 0.008, 0.056, 0.011), r(0.18, 0.012, 0.054, 0.011), r(0.25, 0.026, 0.022, 0.009)], 8, { color: '#4a3c30', layer: 'leather', rough: 0.95 }, (x, y, z) => { const k = sm(f.z + 0.1, f.z + 0.17, z); return [B['foot_' + L], 1 - k, B['ball_' + L], k]; }, { Z: [0, 1, 0] }); }
  // weite Hosenbeine über dem Stiefelschaft
  for (const s of [1, -1]) { const c = J[s > 0 ? B.calf_l : B.calf_r], K = s > 0 ? B.calf_l : B.calf_r, H = s > 0 ? B.thigh_l : B.thigh_r;
    b.loft([[0.66, 0.098], [0.52, 0.09], [0.42, 0.098], [0.36, 0.082], [0.33, 0.062]].map(([y, r]) => ({ c: [c.x, y, c.z + 0.004], rx: r, rz: r * 1.05 })), seg(12), pants, (x, y) => { const k = sm(0.62, 0.46, y); return [H, 1 - k, K, k]; }, { flip: true });
    b.loft([[0.335, 0.064], [0.31, 0.068], [0.29, 0.063]].map(([y, r]) => ({ c: [c.x, y, c.z - 0.008], rx: r, rz: r * 1.08 })), seg(12), gold, () => [K, 1], { flip: true });
    if (!robe && !light) { // Beinschienen
      b.loft([[0.47, 0.066], [0.44, 0.074], [0.3, 0.067], [0.14, 0.052]].map(([y, r]) => ({ c: [c.x, y, c.z - (0.47 - y) * 0.1 - 0.004], rx: r, rz: r * 1.1 })), seg(10), plate, () => [K, 1], { flip: true, from: -PI * 0.62, to: PI * 0.62 });
      if (d > 0.6) b.geo(new T.SphereGeometry(0.052, 10, 6, 0, PI * 2, 0, PI / 2), gold, K, TRS(c.x, 0.5, c.z + 0.045, PI / 2 - 0.1, 0, 0, 1, 0.7, 1.15)); }
  }
  // ---- Rumpfpanzer
  if (!robe && !S.chestBare) {
    const top = light ? 1.33 : 1.415; b.shell((x, y, z, i) => { const ax = Math.abs(x); return I.kind[i] === 0 && y > waist - 0.05 && y < top + (ax > 0.08 ? 0.03 : 0) - (light && ax < 0.06 && z > 0 ? 0.05 : 0) && ax < shX - 0.035 ? (light ? { ...leather, off: 0.022 } : { ...arm, off: 0.027 }) : null; }, o.idx);
    if (!light && d > 0.6) { // Spiegelscheiben auf der Brust
      const fem = key === 'w', sl = slice(key, fem ? 1.36 : 1.3), z = sl.cz + sl.rz + (fem ? -0.012 : 0.018); for (const s of fem ? [0] : [1, -1]) { const m = TRS(s * 0.082, fem ? 1.365 : 1.305, z - 0.018, fem ? 1.2 : 1.42, 0, -s * 0.28, fem ? 0.72 : 1); b.geo(new T.CylinderGeometry(0.062, 0.07, 0.022, 20), plate, 'spine_03', m); b.geo(new T.TorusGeometry(0.067, 0.008, 6, 22), gold, 'spine_03', m.clone().multiply(TRS(0, 0.008, 0, PI / 2))); b.geo(new T.SphereGeometry(0.024, 10, 6), gold, 'spine_03', m.clone().multiply(TRS(0, 0.008, 0, 0, 0, 0, 1, 0.6, 1))); }
      const sb = slice(key, 1.14); if (heavy) { const m = TRS(0, 1.14, sb.cz + sb.rz + 0.026, PI / 2, 0, 0); b.geo(new T.CylinderGeometry(0.075, 0.085, 0.024, 22), plate, 'spine_01', m); b.geo(new T.TorusGeometry(0.08, 0.009, 6, 24), gold, 'spine_01', m.clone().multiply(TRS(0, 0.01, 0, PI / 2))); }
    }
    if (d > 0.6) for (const s of [1, -1]) { // Schulterriemen
      const p = [[0.1, 1.36, slice(key, 1.36).cz + slice(key, 1.36).rz + 0.02], [0.105, 1.45, 0.045], [0.108, 1.505, -0.03], [0.105, 1.45, -0.13], [0.1, 1.34, slice(key, 1.34).cz - slice(key, 1.34).rz - 0.02]]; b.geo(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new V3(q[0] * s, q[1], q[2]))), 14, 0.017, 6), leather, 'spine_03'); }
  }
  // ---- Kragen und Schal
  b.loft([[neckY - 0.075, 0.125, 0.105], [neckY - 0.035, 0.1, 0.09], [neckY + 0.005, 0.077, 0.078], [neckY + 0.022, 0.07, 0.07]].map(([y, rx, rz]) => ({ c: [0, y, J[B.neck_01].z + 0.012 + (neckY - y) * 0.15], rx, rz })), seg(18), robe ? { ...cloth2 } : S.scarf ? { color: S.scarf, layer: 'cloth', rough: 0.9, tint } : cloth2, (x, y) => { const k = sm(neckY - 0.04, neckY + 0.02, y); return [B.spine_03, 1 - k * 0.7, B.neck_01, k * 0.7]; });
  // ---- Schulterpanzer: überlappende Schalen
  if (!robe) {
    const n = light ? 2 : heavy ? 4 : 3, big = heavy ? 1.22 : light ? 0.86 : 1;
    for (const s of [1, -1]) for (let k = 0; k < n; k++) {
      if (light && s < 0 && S.oneShoulder) continue;
      const x0 = shX - 0.07 + k * 0.062, r = (0.094 + (k === 0 ? 0 : 0.012)) * big - k * 0.003, w = k === 0 ? [B[s > 0 ? 'clavicle_l' : 'clavicle_r'], 0.55, B[s > 0 ? 'upperarm_l' : 'upperarm_r'], 0.45] : [B[s > 0 ? 'upperarm_l' : 'upperarm_r'], 1];
      const rings = [[x0, r * 0.8], [x0 + 0.02, r], [x0 + 0.075, r * 1.07]].map(([x, q]) => ({ c: [x * s, shY - 0.02, shZ + 0.004], rx: q * 1.05, rz: q }));
      b.loft(rings, seg(14), k % 2 && !light ? arm : plate, () => w, { X: [0, 0, 1], Z: [0, 1, 0], from: -PI * 0.62, to: PI * 0.62, flip: s < 0 });
      if (d > 0.6) b.loft([[x0 + 0.072, r * 1.075], [x0 + 0.079, r * 1.1], [x0 + 0.086, r * 1.07]].map(([x, q]) => ({ c: [x * s, shY - 0.02, shZ + 0.004], rx: q * 1.05, rz: q })), seg(14), gold, () => w, { X: [0, 0, 1], Z: [0, 1, 0], from: -PI * 0.62, to: PI * 0.62, flip: s < 0 });
    }
    if (heavy && d > 0.6) for (const s of [1, -1]) { // Bestienkopf auf der Schulter
      const bn = s > 0 ? 'clavicle_l' : 'clavicle_r'; b.geo(new T.SphereGeometry(0.052, 12, 9), gold, bn, TRS(s * (shX + 0.012), shY + 0.085, shZ + 0.03, 0, 0, 0, 1, 0.85, 1.25)); for (const e of [1, -1]) b.geo(new T.ConeGeometry(0.014, 0.075, 7), gold, bn, TRS(s * (shX + 0.012) + e * 0.03, shY + 0.13, shZ + 0.01, -0.5, 0, -e * 0.5)); b.geo(new T.ConeGeometry(0.03, 0.05, 8), gold, bn, TRS(s * (shX + 0.012), shY + 0.072, shZ + 0.1, PI / 2, 0, 0)); }
  }
  // ---- Armschienen / weite Ärmel
  for (const s of [1, -1]) { const L = s > 0 ? 'l' : 'r', e = J[B.lowerarm_l], fx = e.x;
    if (robe && !S.bare) b.loft([[fx - 0.05, 0.062], [fx + 0.06, 0.085], [wrist - 0.02, 0.125], [wrist + 0.015, 0.135]].map(([x, r]) => ({ c: [x * s, shY - 0.02 - (x - fx) * 0.18, e.z], rx: r * 0.62, rz: r })), seg(14), { ...cloth }, x => { const k = sm(fx - 0.04, fx + 0.05, Math.abs(x)); return [B['upperarm_' + L], 1 - k, B['lowerarm_' + L], k]; }, { X: [0, 0, 1], Z: [0, 1, 0], flip: s < 0 });
    b.loft([[fx + 0.06, 0.05], [fx + 0.075, 0.056], [wrist - 0.03, 0.043], [wrist - 0.015, 0.047]].map(([x, r]) => ({ c: [x * s, shY - 0.004, e.z + 0.002], rx: r, rz: r })), seg(12), robe || light ? leather : plate, () => [B['lowerarm_' + L], 1], { X: [0, 0, 1], Z: [0, 1, 0], flip: s < 0 });
    if (d > 0.6) for (const x of [fx + 0.072, wrist - 0.018]) b.loft([[x - 0.007, 0.052], [x, 0.06], [x + 0.007, 0.052]].map(([q, r]) => ({ c: [q * s, shY - 0.004, e.z + 0.002], rx: x > fx + 0.1 ? r * 0.86 : r, rz: x > fx + 0.1 ? r * 0.86 : r })), seg(12), gold, () => [B['lowerarm_' + L], 1], { X: [0, 0, 1], Z: [0, 1, 0], flip: s < 0 });
  }
  // ---- Gürtel, Schurz, Rock
  const w0 = slice(key, waist), hip = slice(key, 0.95), bx = w0.rx + 0.035, bz = w0.rz + 0.035, hx = Math.max(hip.rx, 0.17) + 0.05, hz = hip.rz + 0.05, len = S.skirt ?? (robe ? 0.18 : heavy ? 0.48 : 0.5);
  const ring = (y, f, k = 1) => ({ c: [0, y, w0.cz + (hip.cz - w0.cz) * sm(waist, 0.9, y)], rx: (bx + (hx - bx) * sm(waist, 0.92, y)) * k + f, rz: (bz + (hz - bz) * sm(waist, 0.92, y)) * k + f * 0.9 });
  const W = skirtW(0.96, 0.68), fold = (a, v) => 1 + Math.sin(a * 11) * 0.028 * v + Math.sin(a * 5 + 1) * 0.02 * v;
  if (robe) b.loft([ring(waist + 0.02, 0), ring(0.92, 0.012), ring(0.7, 0.05), ring(0.45, 0.09), ring(len, 0.12)], seg(34), { ...cloth }, W, { from: 0.24, to: PI * 2 - 0.24, shape: fold, flip: true });
  else {
    b.loft([ring(waist, 0), ring(0.9, 0.012), ring(0.72, 0.045), ring(len + 0.1, 0.07)], seg(30), { ...cloth }, W, { from: PI * 0.12, to: PI * 1.88, shape: fold, flip: true });
    // Lamellen-Schöße seitlich und hinten, darüber Goldsaum
    const parts = light ? [[0.32, 0.72]] : [[0.13, 0.5], [0.52, 0.86]]; const sk = heavy ? 0.6 : 0.68;
    for (const [p0, p1] of parts) for (const s of [1, -1]) { const f = s > 0 ? PI * p0 : PI * (2 - p1), t = s > 0 ? PI * p1 : PI * (2 - p0);
      b.loft([ring(waist - 0.01, 0.014), ring(0.93, 0.03), ring(0.8, 0.055), ring(sk, 0.08)], seg(9), arm, W, { from: f, to: t, flip: true });
      if (d > 0.6) b.loft([ring(sk + 0.012, 0.082), ring(sk, 0.092), ring(sk - 0.014, 0.08)], seg(9), gold, W, { from: f, to: t, flip: true }); }
  }
  // Schurztuch vorn und hinten
  for (const back of [0, 1]) { const c = back ? PI : 0, wd = 0.42; b.loft([ring(waist, 0.02), ring(0.88, 0.035), ring(0.7, 0.06), ring(robe ? 0.34 : 0.44, 0.085)], 5, { ...(robe ? cloth2 : cloth), layer: 'brocade' }, W, { from: c - wd * 0.5, to: c + wd * 0.5, flip: true }); }
  b.loft([[waist + 0.045, 0.004], [waist + 0.035, 0.018], [waist - 0.03, 0.02], [waist - 0.042, 0.004]].map(([y, f]) => ring(y, f)), seg(26), robe ? cloth2 : leather, () => [B.spine_01, 0.5, B.pelvis, 0.5], { flip: true });
  if (d > 0.6) { const z = w0.cz + bz + 0.018, m = TRS(0, waist, z, PI / 2, 0, 0); b.geo(new T.CylinderGeometry(0.042, 0.05, 0.022, 8), gold, [B.spine_01, 0.5, B.pelvis, 0.5], m); b.geo(new T.SphereGeometry(0.02, 10, 6), { color: S.gem || S.cloth, layer: 'plain', rough: 0.08, metal: 0.1 }, [B.spine_01, 0.5, B.pelvis, 0.5], TRS(0, waist, z + 0.012));
    for (const s of [1, -1]) b.loft([[waist - 0.02, 0.018], [0.86, 0.026], [0.66, 0.034], [0.6, 0.02]].map(([y, r]) => ({ c: [s * 0.1, y, w0.cz + bz + 0.03 + (waist - y) * 0.16], rx: r, rz: 0.006 })), 6, { color: S.sash || S.trim || '#b33', layer: 'cloth', rough: 0.85 }, W, { flip: true }); }
  headGear(b, S, d, seg, { gold, plate, arm, leather, cloth });
  if (S.weapon) addWeapon(b, S.weapon, S, d);
  return b.build();
}

/* ------------------------------------------------------------ Kopf: Haare, Bart, Helme */
function headGear(b, S, d, seg, m) {
  const I = b.I, hb = I.head, c = hb.getCenter(new V3()), s = hb.getSize(new V3()), rx = s.x / 2, ry = s.y / 2, rz = s.z / 2, H = [B.Head, 1], hw = () => H, top = hb.max.y, cz = c.z;
  const hair = { color: S.hairColor || '#15100e', layer: 'hair', rough: 0.55, uv: 1.4 };
  const lines = { short: [0.52, 0, -0.62], tied: [0.56, 0.12, -0.55], long: [0.54, -0.3, -1.1], none: null }, L = lines[S.hair || 'tied'];
  if (L && d > 0.6) b.shell((x, y, z, i) => { if (I.kind[i] !== 0) return null; const Y = (y - c.y) / ry, Z = (z - c.z) / rz, X = Math.abs(x) / rx; if (y < I.J[B.neck_01].y + 0.02 || Math.abs(x) > 0.12) return null; const line = Z > 0 ? L[1] + (L[0] - L[1]) * Math.min(1, Z * 1.4) : L[1] + (L[2] - L[1]) * Math.min(1, -Z * 1.3); return Y > line + (X > 0.8 && Z > 0 ? 0.05 : 0) ? { ...hair, off: 0.012 + 0.006 * clamp(Y) } : null; });
  const neck = B.neck_01, sp = B.spine_03;
  if (!S.helm || S.helm === 'guan' || S.helm === 'band' || S.helm === 'phoenix' || S.helm === 'crown') {
    if (S.hair === 'tied' || S.hair === 'long') { b.geo(new T.SphereGeometry(0.04, 12, 9), hair, 'Head', TRS(0, top + 0.02, cz - 0.02, 0, 0, 0, 1, 1.25, 1)); b.geo(new T.TorusGeometry(0.03, 0.009, 6, 14), m.gold, 'Head', TRS(0, top + 0.002, cz - 0.02, PI / 2)); }
  }
  if (S.hair === 'long') b.loft([[c.y + ry * 0.35, rx * 1.02, rz * 0.5, -0.4], [c.y - ry * 0.4, rx * 1.08, 0.055, -0.88], [c.y - ry * 1.2, rx * 1.05, 0.045, -1.02], [c.y - ry * 2.6, rx * 1.15, 0.032, -1.2], [c.y - ry * 4, rx * 0.8, 0.024, -1.25], [c.y - ry * 4.6, rx * 0.25, 0.01, -1.22]].map(([y, a, z, q]) => ({ c: [0, y, cz + rz * q], rx: a, rz: z })), seg(16), hair, (x, y) => { const k = sm(c.y - ry * 0.9, c.y - ry * 2.4, y); return [B.Head, 1 - k, sp, k]; }, { flip: true });
  if (S.hair === 'tail' || S.tail) b.loft([[top + 0.03, 0.02, -0.55], [top + 0.045, 0.032, -0.95], [c.y, 0.036, -1.55], [c.y - ry * 1.6, 0.034, -1.7], [c.y - ry * 3, 0.026, -1.62], [c.y - ry * 4, 0.004, -1.55]].map(([y, r, q]) => ({ c: [0, y, cz + rz * q], rx: r * 1.2, rz: r })), seg(9), hair, (x, y) => { const k = sm(c.y - ry * 0.5, c.y - ry * 2.4, y); return [B.Head, 1 - k * 0.8, sp, k * 0.8]; }, { flip: true });
  if (S.beard) { const n = S.beard === 'long' ? 0.24 : 0.09, bc = { ...hair, color: S.beardColor || S.hairColor || '#15100e' }, y0 = c.y - ry * 0.62; b.loft([[y0, rx * 0.62, rz * 0.3, 0.72], [y0 - 0.035, rx * 0.56, 0.026, 0.9], [y0 - 0.05 - n * 0.4, rx * 0.42, 0.024, 0.98], [y0 - 0.05 - n, 0.006, 0.006, 0.95]].map(([y, a, z, q]) => ({ c: [0, y, cz + rz * q], rx: a, rz: z })), seg(12), bc, (x, y) => { const k = sm(y0 - 0.06, y0 - 0.25, y) * 0.5; return [B.Head, 1 - k, sp, k]; }, { flip: true });
    for (const e of [1, -1]) b.loft([[0.006, 0.006, 0], [0.026, 0.008, -0.004], [0.044, 0.003, -0.03]].map(([x, r, y]) => ({ c: [e * x, c.y - ry * 0.4 + y, cz + rz * (1.0 - x * 3.2)], rx: r, rz: r })), 6, bc, hw, { X: [0, 0, 1], Z: [0, 1, 0], flip: e < 0 }); }
  const h = S.helm, by = c.y + ry * 0.24, dome = (k, M, y1 = top + 0.035) => b.loft([[by, 1.13], [by + (y1 - by) * 0.42, 1.11], [by + (y1 - by) * 0.72, 0.9], [by + (y1 - by) * 0.92, 0.52], [y1, 0.05]].map(([y, r]) => ({ c: [0, y, cz], rx: (rx + 0.012) * r * k, rz: (rz + 0.012) * r * k })), seg(20), M, hw);
  const ringH = (y, k, t, M) => b.loft([[y - t, k * 0.98], [y - t * 0.3, k * 1.05], [y + t * 0.4, k * 1.05], [y + t, k * 0.98]].map(([q, r]) => ({ c: [0, q, cz], rx: (rx + 0.014) * r, rz: (rz + 0.014) * r })), seg(22), M, hw);
  const guard = (len, M) => b.loft([[by - 0.005, 1.14, 0], [by - len * 0.5, 1.3, -0.008], [by - len, 1.62, -0.025]].map(([y, k, z]) => ({ c: [0, y, cz + z], rx: (rx + 0.012) * k, rz: (rz + 0.012) * k })), seg(18), M, (x, y) => { const k = sm(by - len * 0.5, by - len, y) * 0.35; return [B.Head, 1 - k, sp, k]; }, { from: PI * 0.3, to: PI * 1.7, flip: true });
  const plume = (x, y, z, col, len, back) => { const pts = []; for (let i = 0; i < 7; i++) { const t = i / 6; pts.push({ c: [x, y + Math.sin(t * PI * 0.62) * len * 0.5 - t * t * len * 0.35, z - t * back], rx: 0.012 + Math.sin(t * PI) * 0.03, rz: 0.012 + Math.sin(t * PI) * 0.042 }); } b.loft(pts, seg(8), { color: col, layer: 'hair', rough: 0.8, tint: S.tint ? 1 : 0 }, hw, { flip: true }); };
  const ext = (pts, dep, M, mtx) => { const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); b.geo(new T.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: 6 }), M, 'Head', mtx); };
  if (h === 'helm' || h === 'horn' || h === 'crane' || h === 'dread' || h === 'soldier') {
    dome(1, m.plate); ringH(by + 0.004, 1.12, 0.014, m.gold); guard(h === 'soldier' ? 0.13 : 0.17, m.arm);
    b.geo(new T.CylinderGeometry(0.01, 0.022, 0.05, 8), m.gold, 'Head', TRS(0, top + 0.055, cz));
    if (d > 0.6) { b.loft([[by + 0.03, 1.02, 0.02], [by + 0.012, 1.3, 0.04]].map(([y, k, z]) => ({ c: [0, y, cz + z], rx: (rx + 0.01) * k, rz: (rz + 0.012) * k })), seg(12), m.plate, hw, { from: -PI * 0.36, to: PI * 0.36 }); ext([[0, 0.075], [0.028, 0.03], [0.02, -0.01], [0, -0.022], [-0.02, -0.01], [-0.028, 0.03]], 0.008, m.gold, TRS(0, by + 0.035, cz + rz + 0.03, -0.25)); }
    if (S.plume) plume(0, top + 0.07, cz, S.plume, h === 'soldier' ? 0.12 : 0.34, h === 'soldier' ? 0.1 : 0.4);
    for (const s of [1, -1]) {
      if (h === 'horn') ext([[0, 0], [0.05, 0.03], [0.095, 0.1], [0.1, 0.2], [0.085, 0.11], [0.04, 0.055], [-0.01, 0.03]], 0.014, m.gold, TRS(s * rx * 0.75, by + 0.05, cz + rz * 0.55, 0, 0, 0, s, 1, 1));
      if (h === 'crane') ext([[0, 0], [0.05, 0.01], [0.15, 0.09], [0.21, 0.2], [0.14, 0.15], [0.17, 0.23], [0.1, 0.17], [0.11, 0.24], [0.055, 0.15], [0.01, 0.05]], 0.008, m.gold, TRS(s * rx * 0.85, by + 0.03, cz + rz * 0.1, 0, s * 0.5, 0, s, 1, 1));
      if (h === 'dread') { ext([[0, 0], [0.06, 0.02], [0.13, 0.12], [0.12, 0.3], [0.09, 0.17], [0.03, 0.09]], 0.016, m.plate, TRS(s * rx * 0.7, by + 0.05, cz + rz * 0.3, 0.1, 0, 0, s, 1, 1)); }
    }
    if (h === 'dread') b.loft([[c.y + ry * 0.02, 1.06], [c.y - ry * 0.25, 1.1], [c.y - ry * 0.62, 0.92], [c.y - ry * 0.85, 0.6]].map(([y, k]) => ({ c: [0, y, cz + 0.006], rx: (rx + 0.006) * k, rz: (rz + 0.012) * k })), 14, { color: '#1a1416', layer: 'plate', metal: 0.8, rough: 0.35 }, hw, { from: -PI * 0.42, to: PI * 0.42, flip: true });
  }
  if (h === 'guan' || h === 'phoenix' || h === 'crown') {
    const y = top + 0.018; b.loft([[y - 0.012, 0.045], [y + 0.02, 0.05], [y + 0.06, 0.042]].map(([q, r]) => ({ c: [0, q, cz - 0.02], rx: r, rz: r })), 12, m.gold, hw); b.geo(new T.CylinderGeometry(0.004, 0.004, 0.19, 6), m.gold, 'Head', TRS(0, y + 0.028, cz - 0.02, 0, 0, PI / 2));
    if (h !== 'guan') for (let i = -3; i <= 3; i++) ext([[0, 0], [0.014, 0.05], [0, 0.12 + (h === 'crown' ? 0.03 : 0) - Math.abs(i) * 0.016], [-0.014, 0.05]], 0.004, m.gold, TRS(i * 0.017, top - 0.03, cz + rz * (0.62 - Math.abs(i) * 0.07), -0.2, 0, -i * 0.3));
    if (h === 'phoenix') for (const s of [1, -1]) { b.geo(new T.SphereGeometry(0.02, 10, 8), { color: S.gem || '#e64b7b', layer: 'plain', rough: 0.15 }, 'Head', TRS(s * rx * 0.95, by + 0.07, cz + rz * 0.2)); for (let i = 0; i < 3; i++) b.geo(new T.SphereGeometry(0.007, 6, 5), m.gold, 'Head', TRS(s * rx * 1.12, by - 0.01 - i * 0.022, cz + rz * 0.1)); }
  }
  if (h === 'band' || h === 'bandana') { ringH(c.y + ry * 0.5, 1.08, 0.016, { color: S.band || S.cloth, layer: 'cloth', rough: 0.8, tint: S.tint ? 1 : 0 }); for (const s of [1, -1]) b.loft([[0, 0], [0.09, 0.04], [0.2, 0.05]].map(([l, z]) => ({ c: [s * 0.02 + s * l * 0.15, c.y + ry * 0.5 - l, cz - rz - 0.03 - z], rx: 0.014, rz: 0.003 })), 4, { color: S.band || S.cloth, layer: 'cloth', rough: 0.85, tint: S.tint ? 1 : 0 }, hw, { flip: true }); }
  if (h === 'bandana') dome(0.99, { color: S.band || S.cloth, layer: 'cloth', rough: 0.9, tint: S.tint ? 1 : 0 }, top + 0.022);
  if (h === 'straw') b.loft([[by + 0.13, 0.01], [by + 0.075, 0.12], [by + 0.01, 0.25], [by, 0.25]].map(([y, r]) => ({ c: [0, y, cz], rx: r, rz: r })), seg(20), { color: '#b99a5c', layer: 'cloth', rough: 0.95 }, hw, { flip: true });
}

/* ------------------------------------------------------------ Waffen: Klinge entlang +Y, Schneide +X, Griff um 0 */
export const WEAPON_LEN = { sword: 0.98, great: 1.42, glaive: 1.62, spear: 1.5, hammer: 1.0, twin: 0.8, staff: 1.02, fan: 0.44, s_spear: 1.4, s_sword: 0.8, s_bow: 0.5, s_axe: 0.9 };
export function addWeapon(b, type, S, d = 1) {
  const I = b.I, py = I.J[B.hand_l].x + 0.088, hy = I.J[B.hand_l].y - 0.028, hz = I.J[B.hand_l].z + 0.004;
  const R = new M4().makeBasis(new V3(-1, 0, 0), new V3(0, 0, 1), new V3(0, 1, 0)).setPosition(-py, hy, hz), L = new M4().makeBasis(new V3(1, 0, 0), new V3(0, 0, 1), new V3(0, -1, 0)).setPosition(py, hy, hz);
  const gold = { color: S.trim || '#c9973a', layer: 'plain', metal: 0.95, rough: 0.28 }, steel = { color: S.blade || '#dfe6ee', layer: 'plain', metal: 0.96, rough: 0.2 }, wood = { color: S.shaft || '#5a1f18', layer: 'leather', rough: 0.5 }, tass = { color: S.tassel || S.cloth || '#b01e2a', layer: 'hair', rough: 0.85, tint: S.tint ? 1 : 0 };
  const seg = n => Math.max(4, Math.round(n * d));
  for (const [mt, hand] of [[R, B.hand_r], ...(type === 'twin' || type === 'fan' ? [[L, B.hand_l]] : [])]) {
    const add = (g, M, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sc = 1) => b.geo(g, M, hand, mt.clone().multiply(TRS(x, y, z, rx, ry, rz, sc)));
    const cyl = (y0, y1, r0, r1, M, n = 8) => add(new T.CylinderGeometry(r1, r0, y1 - y0, seg(n)), M, 0, (y0 + y1) / 2);
    const blade = (pts, th = 0.004, M = steel, bev = 0.012) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), { depth: th, bevelEnabled: true, bevelThickness: th * 1.2, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -th / 2); add(g, M); };
    const curve = (y0, y1, w0, w1, bend, n, tip) => { const a = [], c = []; for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (y1 - y0) * t, x = -bend * t * t, w = (w0 + (w1 - w0) * Math.sin(t * PI * 0.62)) * (t > 0.8 ? 1 - (t - 0.8) / 0.2 * (1 - tip) : 1); a.push([x + w, y]); c.unshift([x - w * 0.55 + (t === 1 ? -0.01 : 0), y + (t === 1 ? 0.05 : 0)]); } return a.concat(c); };
    const tassel = (y, r, l) => { if (d > 0.5 || r > 0.03) add(new T.CylinderGeometry(r * 0.35, r, l, seg(10), 1, true), { ...tass }, 0, y - l / 2); };
    if (type === 'sword') { cyl(-0.12, 0.1, 0.014, 0.014, wood); add(new T.SphereGeometry(0.024, 10, 8), gold, 0, -0.14); add(new T.BoxGeometry(0.15, 0.03, 0.035), gold, 0, 0.115); add(new T.SphereGeometry(0.026, 10, 8), gold, 0, 0.115); blade([[0.03, 0.12], [0.027, 0.86], [0, 0.98], [-0.027, 0.86], [-0.03, 0.12]], 0.006); add(new T.BoxGeometry(0.006, 0.66, 0.018), gold, 0, 0.47); add(new T.ConeGeometry(0.018, 0.16, 8), tass, 0, -0.25, 0); }
    else if (type === 's_sword') { cyl(-0.1, 0.1, 0.014, 0.014, wood, 6); add(new T.BoxGeometry(0.1, 0.02, 0.04), steel, 0, 0.11); blade(curve(0.12, 0.76, 0.026, 0.04, 0.05, 4, 0.3), 0.005); }
    else if (type === 'twin') { cyl(-0.09, 0.09, 0.014, 0.014, wood); add(new T.TorusGeometry(0.03, 0.007, 6, 14), gold, 0, -0.12); add(new T.CylinderGeometry(0.045, 0.045, 0.014, 12), gold, 0, 0.1, 0); blade(curve(0.11, 0.76, 0.026, 0.045, 0.1, 9, 0.25), 0.006); tassel(-0.14, 0.03, 0.16); }
    else if (type === 'great') { cyl(-0.32, 0.12, 0.018, 0.018, wood); add(new T.OctahedronGeometry(0.045), gold, 0, -0.35); add(new T.BoxGeometry(0.3, 0.05, 0.06), gold, 0, 0.14); for (const s of [1, -1]) add(new T.ConeGeometry(0.03, 0.09, 6), gold, s * 0.17, 0.165, 0, 0, 0, -s * 0.9); blade([[0.075, 0.16], [0.085, 0.55], [0.11, 1.12], [0.04, 1.42], [-0.05, 1.22], [-0.085, 1.1], [-0.05, 1.02], [-0.07, 0.8], [-0.095, 0.7], [-0.055, 0.62], [-0.07, 0.16]], 0.013, steel, 0.02); add(new T.BoxGeometry(0.02, 0.78, 0.032), gold, 0, 0.6); add(new T.TorusGeometry(0.035, 0.008, 6, 14), gold, 0, 1.06, 0); }
    else if (type === 'glaive') { cyl(-0.85, 0.95, 0.017, 0.017, wood); cyl(-0.98, -0.84, 0.002, 0.026, gold); add(new T.CylinderGeometry(0.03, 0.038, 0.1, 10), gold, 0, 0.95); add(new T.SphereGeometry(0.044, 12, 9), gold, 0.012, 1.0); blade([[0.03, 1.0], [0.085, 1.08], [0.13, 1.25], [0.125, 1.42], [0.06, 1.58], [-0.045, 1.66], [0.02, 1.48], [0.03, 1.33], [-0.02, 1.27], [-0.075, 1.3], [-0.04, 1.2], [-0.03, 1.0]], 0.01, steel, 0.016); tassel(0.9, 0.05, 0.16); for (const y of [-0.5, -0.15, 0.4]) cyl(y, y + 0.03, 0.021, 0.021, gold); }
    else if (type === 'spear' || type === 's_spear') { const f = type === 'spear'; cyl(-0.85, 1.08, 0.015, 0.015, wood, f ? 8 : 5); if (f) { cyl(-0.92, -0.84, 0.004, 0.02, gold); add(new T.SphereGeometry(0.028, 10, 8), gold, 0, 1.1); for (const s of [1, -1]) blade([[s * 0.02, 1.12], [s * 0.1, 1.17], [s * 0.115, 1.28], [s * 0.07, 1.21], [s * 0.02, 1.18]], 0.004, gold, 0.006); } blade([[0.02, 1.1], [0.044, 1.2], [0.03, 1.36], [0, 1.52], [-0.03, 1.36], [-0.044, 1.2], [-0.02, 1.1]], 0.007); tassel(1.08, 0.05, 0.17); }
    else if (type === 'hammer') { cyl(-0.6, 0.82, 0.02, 0.02, wood); add(new T.OctahedronGeometry(0.04), gold, 0, -0.62); const hd = { color: S.blade || '#59606b', layer: 'plate', metal: 0.9, rough: 0.38 }; add(new T.CylinderGeometry(0.15, 0.15, 0.32, seg(18)), hd, 0, 0.86, 0, 0, 0, PI / 2); for (const s of [1, -1]) { add(new T.CylinderGeometry(0.165, 0.165, 0.045, seg(18)), gold, s * 0.16, 0.86, 0, 0, 0, PI / 2); add(new T.CylinderGeometry(0.12, 0.14, 0.05, seg(18)), hd, s * 0.2, 0.86, 0, 0, 0, -s * PI / 2); add(new T.SphereGeometry(0.05, 10, 8), gold, s * 0.22, 0.86, 0); } add(new T.ConeGeometry(0.035, 0.13, 8), gold, 0, 1.07); }
    else if (type === 'staff') { cyl(-0.8, 0.8, 0.02, 0.02, wood); for (const s of [1, -1]) { add(new T.CylinderGeometry(0.03, 0.03, 0.2, 12), gold, 0, s * 0.88); add(new T.SphereGeometry(0.033, 12, 9), gold, 0, s * 0.985); add(new T.TorusGeometry(0.032, 0.008, 6, 14), steel, 0, s * 0.78, 0, PI / 2); } }
    else if (type === 'fan') { cyl(-0.06, 0.05, 0.016, 0.02, gold); const n = 13, a0 = 1.25; for (let i = 0; i < n; i++) { const a = -a0 + 2 * a0 * i / (n - 1); add(new T.BoxGeometry(0.012, 0.4, 0.005), i % 2 ? steel : gold, Math.sin(a) * 0.23, Math.cos(a) * 0.23, 0, 0, 0, -a); if (i < n - 1) { const e = -a0 + 2 * a0 * (i + 1) / (n - 1), z = i % 2 ? 0.006 : -0.006, g = new T.BufferGeometry(), q = (r, t, zz) => [Math.sin(t) * r, Math.cos(t) * r, zz]; const P = [q(0.16, a, -z), q(0.41, a, -z), q(0.41, e, z), q(0.16, e, z)]; g.setAttribute('position', new T.Float32BufferAttribute([...P.flat(), ...P.flat()], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); g.computeVertexNormals(); add(g, { color: S.fan || S.cloth, layer: 'brocade', rough: 0.6 }); } } }
    else if (type === 's_bow') { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 6 - 1; pts.push(new V3(0.13 - Math.abs(t) ** 1.7 * 0.24 + (Math.abs(t) > 0.85 ? 0.03 : 0), t * 0.62, 0)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, 0.012, 5), wood); add(new T.CylinderGeometry(0.002, 0.002, 1.22, 3), steel, -0.09, 0); }
    else if (type === 's_axe') { cyl(-0.4, 0.86, 0.017, 0.017, wood, 6); blade([[0.02, 0.6], [0.16, 0.54], [0.22, 0.68], [0.16, 0.84], [0.02, 0.76], [-0.08, 0.7]], 0.012, steel, 0.015); }
  }
  if (S.shield) { const e = I.J[B.lowerarm_l], w = I.J[B.hand_l].x, g = new T.SphereGeometry(0.62, 14, 8, 0, PI * 2, 0, 0.62); g.translate(0, -0.55, 0); const mt = TRS((e.x + w) / 2 + 0.05, e.y + 0.09, e.z); b.geo(g, { color: S.shield, layer: 'plate', metal: 0.5, rough: 0.5, tint: S.tint ? 1 : 0 }, 'lowerarm_l', mt); b.geo(new T.TorusGeometry(0.36, 0.02, 5, 20), gold, 'lowerarm_l', mt.clone().multiply(TRS(0, -0.045, 0, PI / 2))); b.geo(new T.SphereGeometry(0.07, 10, 6), gold, 'lowerarm_l', mt.clone().multiply(TRS(0, 0.06, 0, 0, 0, 0, 1, 0.6, 1))); }
}
