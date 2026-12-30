// Feste Koerper: abgerundete Rechtecke/Kreise (als 2D-Distanzfeld) mit Oberkante y und Dicke h. Bewegung ist eine reine Funktion der Zeit.
export const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const smooth = t => t * t * (3 - 2 * t);
export function initSolid(s) {
  s.bx = s.x; s.by = s.y; s.bz = s.z; s.yaw ||= 0; s.byaw = s.yaw; s.h ??= 1.2; s.c = Math.min(s.c ?? (s.k === 'isl' ? 2 : 1.1), s.w / 2, s.d / 2);
  s.active = true; s.dx = s.dy = s.dz = s.dyaw = 0; s.brk = -1; s.back = -1; s.warn = 0; s.cs = Math.cos(s.yaw); s.sn = Math.sin(s.yaw); return s;
}
/** Zustand zur Zeit t; dt nur fuer Verschiebungen */
export function moveSolid(s, t, puzzle) {
  const ox = s.x, oy = s.y, oz = s.z, oyaw = s.yaw, m = s.mv;
  if (m) {
    let k; const p = (t / m.per + (m.ph || 0)) % 1;
    if (m.t === 'stop') { const q = (p + 1) % 1; k = q < .38 ? smooth(q / .38) : q < .5 ? 1 : q < .88 ? 1 - smooth((q - .5) / .38) : 0; k = k * 2 - 1; }
    else if (m.t === 'circ') { const a = p * TAU; s.x = s.bx + Math.cos(a) * m.r; s.z = s.bz + Math.sin(a) * m.r; s.y = s.by + (m.y || 0) * Math.sin(a * (m.f || 1)); k = null; }
    else k = Math.sin(p * TAU);
    if (k !== null) { s.x = s.bx + (m.x || 0) * k; s.y = s.by + (m.y || 0) * k; s.z = s.bz + (m.z || 0) * k; }
  }
  if (s.spin) { s.yaw = s.byaw + s.spin * t; s.cs = Math.cos(s.yaw); s.sn = Math.sin(s.yaw); }
  if (s.sink) { s.sk = (s.sk || 0); s.y = s.by - s.sk; }
  let act = true; s.warn = 0;
  if (s.timed) { const c = ((t + (s.timed.ph || 0)) % s.timed.per + s.timed.per) % s.timed.per; act = c < s.timed.on; if (act && c > s.timed.on - 1.2) s.warn = 1; if (!act && c > s.timed.per - .5) s.warn = 2; }
  if (s.crumble) { if (s.brk >= 0) { s.warn = 1; if (t >= s.brk) { s.brk = -1; s.back = t + 3; } } if (s.back >= 0) { act = false; if (t >= s.back) { s.back = -1; act = true; } } }
  if (s.need === 'on') act = puzzle; else if (s.need === 'off') act = !puzzle;
  s.active = act; s.dx = s.x - ox; s.dy = s.y - oy; s.dz = s.z - oz; s.dyaw = s.spin ? s.yaw - oyaw : 0;
}
const L = { x: 0, z: 0 }, O = { d: 0, nx: 0, nz: 0 };
export function local(s, x, z) { const a = x - s.x, b = z - s.z; L.x = a * s.cs - b * s.sn; L.z = a * s.sn + b * s.cs; return L; }
/** Abstand zum Rand in der Draufsicht (innen negativ) und Richtung nach aussen */
export function edge(s, x, z) {
  const p = local(s, x, z), hx = s.w / 2 - s.c, hz = s.d / 2 - s.c, qx = Math.abs(p.x) - hx, qz = Math.abs(p.z) - hz, sx = p.x < 0 ? -1 : 1, sz = p.z < 0 ? -1 : 1; let lx, lz;
  if (qx > 0 && qz > 0) { const l = Math.hypot(qx, qz) || 1e-6; O.d = l - s.c; lx = sx * qx / l; lz = sz * qz / l; }
  else if (qx > qz) { O.d = qx - s.c; lx = sx; lz = 0; } else { O.d = qz - s.c; lx = 0; lz = sz; }
  O.nx = lx * s.cs + lz * s.sn; O.nz = -lx * s.sn + lz * s.cs; return O;
}
export function top(s, x, z) { if (!s.rise) return s.y; const p = local(s, x, z); return s.y + s.rise * (clamp(p.z / (s.d - .6) + .5, 0, 1) - 1); }
/** Punkt in lokalen Koordinaten (u rechts, v vorwaerts) in Welt */
export function toWorld(s, u, v) { return [s.x + u * s.cs + v * s.sn, s.z - u * s.sn + v * s.cs]; }
/** hoechster Boden unter einem Punkt */
export function groundAt(list, x, y, z, m = .1) { let b = null, by = -1e9; for (const s of list) { if (!s.active || s.wall) continue; if (edge(s, x, z).d < m) { const h = top(s, x, z); if (h <= y + .3 && h > by) { by = h; b = s; } } } return b ? { s: b, y: by } : null; }
