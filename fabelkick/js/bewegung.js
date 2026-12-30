/* FABELKICK – Bewegungen: Aufnahmen abspielen, überblenden, Laufen nach Tempo mischen, Blick und Neigung */
import * as T from 'three';
const DIR = new URL('../assets/fig/', import.meta.url).href, W = 91, NB = 22;
let A = null; export const CLIP = {};
export async function ladeBewegungen() {
  const [ix, buf] = await Promise.all([fetch(DIR + 'anim.json').then(r => r.json()), fetch(DIR + 'anim.bin').then(r => r.arrayBuffer())]);
  A = new Int16Array(buf); for (const k in ix) { const c = CLIP[k] = ix[k]; c.name = k; c.d = c.loop ? c.n / c.fps : (c.n - 1) / c.fps; }
}
/** Pose p = Float32Array(91): 22 Quaternionen (lokal) + Hüfte (in Hüfthöhen) */
export const neuePose = () => { const p = new Float32Array(W); for (let i = 0; i < NB; i++) p[i * 4 + 3] = 1; p[89] = 1; return p; };
export function lies(c, t, p) {
  let f = t * c.fps, i, j; const n = c.n;
  if (c.loop) { f = ((f % n) + n) % n; i = f | 0; j = (i + 1) % n; } else { f = f < 0 ? 0 : f > n - 1 ? n - 1 : f; i = f | 0; j = i + 1 < n ? i + 1 : i; }
  const u = f - i, a = c.o + i * W, b = c.o + j * W, k = 1 / 32767;
  for (let q = 0; q < 88; q += 4) {
    const x0 = A[a + q], y0 = A[a + q + 1], z0 = A[a + q + 2], w0 = A[a + q + 3]; let x1 = A[b + q], y1 = A[b + q + 1], z1 = A[b + q + 2], w1 = A[b + q + 3];
    const s = x0 * x1 + y0 * y1 + z0 * z1 + w0 * w1 < 0 ? -u : u, v = 1 - u; let x = x0 * v + x1 * s, y = y0 * v + y1 * s, z = z0 * v + z1 * s, w = w0 * v + w1 * s; const l = 1 / (Math.sqrt(x * x + y * y + z * z + w * w) || 1); p[q] = x * l; p[q + 1] = y * l; p[q + 2] = z * l; p[q + 3] = w * l;
  }
  for (let q = 88; q < 91; q++) p[q] = (A[a + q] + (A[b + q] - A[a + q]) * u) / 10000; void k; return p;
}
/** p ← Mischung aus p und q; m: optionale Gewichte je Knochen */
export function misch(p, q, w, m) {
  if (w <= 0) return p;
  for (let b = 0; b < NB; b++) {
    const u = m ? w * m[b] : w; if (u <= 0) continue; const i = b * 4, d = p[i] * q[i] + p[i + 1] * q[i + 1] + p[i + 2] * q[i + 2] + p[i + 3] * q[i + 3], s = d < 0 ? -u : u, v = 1 - u;
    const x = p[i] * v + q[i] * s, y = p[i + 1] * v + q[i + 1] * s, z = p[i + 2] * v + q[i + 2] * s, r = p[i + 3] * v + q[i + 3] * s, l = 1 / (Math.sqrt(x * x + y * y + z * z + r * r) || 1); p[i] = x * l; p[i + 1] = y * l; p[i + 2] = z * l; p[i + 3] = r * l;
  }
  const u = m ? w * m[0] : w; for (let i = 88; i < 91; i++) p[i] += (q[i] - p[i]) * u; return p;
}
export const OBEN = new Float32Array(NB), ARME = new Float32Array(NB); for (let i = 1; i < 14; i++) OBEN[i] = i < 3 ? 0.5 : 1; for (let i = 6; i < 14; i++) ARME[i] = 1;
const LAUFE = [['gang', 1.35], ['trab', 3.0], ['lauf', 4.4], ['sprint', 7.6]];   // Clip und Tempo (m/s), bei dem er in Originalgeschwindigkeit passt
const t1 = neuePose(), t2 = neuePose(), qa = new T.Quaternion(), qb = new T.Quaternion(), ax = new T.Vector3(), va = new T.Vector3();

/** Bewegungs-Mischer einer Figur */
export class Koerper {
  constructor(fig) { this.f = fig; this.p = neuePose(); this.alt = neuePose(); this.phase = Math.random(); this.ruheT = Math.random() * 5; this.ruhe = 'steh'; this.akt = null; this.fade = 0; this.fadeD = 0.15; this.ueber = null; this.ueberW = 0; this.neig = 0; this.vorn = 0; this.kopfY = 0; this.kopfX = 0; this.schritt = 0; this.gr = 1; this.tail = [0, 0, 0, 0]; this.tv = 0; this.lastY = 0; }
  /** Aktion starten: { t0, tempo, fade, halt, w } */
  spiel(name, o = {}) { const c = CLIP[name]; if (!c) return null; this.alt.set(this.p); this.fadeD = o.fade == null ? 0.12 : o.fade; this.fade = this.fadeD > 0 ? 1 : 0; this.akt = { c, name, t: o.t0 || 0, v: o.tempo || 1, halt: !!o.halt, w: o.w == null ? 1 : o.w, aus: o.aus == null ? 0.18 : o.aus }; return this.akt; }
  stopp(fade = 0.18) { if (!this.akt) return; this.alt.set(this.p); this.fadeD = fade; this.fade = 1; this.akt = null; }
  get name() { return this.akt ? this.akt.name : ''; }
  oben(name, w = 1, maske = OBEN) { if (!name) { this.ueberZ = 0; return; } if (!this.ueber || this.ueber.c.name !== name) this.ueber = { c: CLIP[name], t: 0, m: maske }; this.ueberZ = w; }
  /** tempo: m/s vorwärts, seit: m/s seitlich (in Blickrichtung), dt */
  schrittweise(dt, tempo, o) {
    const p = this.p, a = this.akt, bein = this.gr;
    if (a) a.t += dt * a.v;
    if (a && !a.c.loop && !a.halt && a.t >= a.c.d) { this.stopp(a.aus); }
    if (this.akt) lies(this.akt.c, this.akt.t, p);
    else {
      const v = Math.abs(tempo) / bein; let i = 0; while (i < 2 && v > LAUFE[i + 1][1]) i++;
      const u = Math.min(1, Math.max(0, (v - LAUFE[i][1]) / (LAUFE[i + 1][1] - LAUFE[i][1]))), c0 = CLIP[LAUFE[i][0]], c1 = CLIP[LAUFE[i + 1][0]];
      const f0 = v / LAUFE[i][1] / c0.d, f1 = v / LAUFE[i + 1][1] / c1.d, f = Math.min(2.35, f0 + (f1 - f0) * u); const vor = this.phase; this.phase += dt * f * (tempo < 0 ? -1 : 1);
      if (Math.floor(vor * 2) !== Math.floor(this.phase * 2)) this.schritt++;
      const st = Math.min(1, v / 0.9);
      if (st < 1) { this.ruheT += dt; lies(CLIP[this.ruhe] || CLIP.steh, this.ruheT, p); }
      if (st > 0) { const z = st < 1 ? t1 : p; lies(c0, this.phase * c0.d, z); if (u > 0) misch(z, lies(c1, this.phase * c1.d, t2), u); if (st < 1) misch(p, t1, st); }
    }
    if (this.ueber) { this.ueberW += ((this.ueberZ || 0) - this.ueberW) * Math.min(1, dt * 9); this.ueber.t += dt; if (this.ueberW < 0.02 && !this.ueberZ) { this.ueber = null; this.ueberW = 0; } else misch(p, lies(this.ueber.c, this.ueber.t, t2), this.ueberW, this.ueber.m); }
    if (this.fade > 0) { this.fade -= dt / this.fadeD; if (this.fade > 0) { const s = this.fade * this.fade * (3 - 2 * this.fade); misch(p, this.alt, s); } }
    this.setze(dt, o);
  }
  setze(dt, o) {
    const p = this.p, B = this.f.bones, H = this.f.huefte, ix = this.f.idx;
    for (let i = 0; i < NB; i++) B[i].quaternion.set(p[i * 4], p[i * 4 + 1], p[i * 4 + 2], p[i * 4 + 3]);
    B[0].position.set(p[88] * H, p[89] * H, p[90] * H);
    if (o) {   // Kurvenneigung und Blick zum Ball
      if (o.neig || o.vorn) { qa.setFromAxisAngle(ax.set(0, 0, 1), o.neig || 0); qb.setFromAxisAngle(ax.set(1, 0, 0), o.vorn || 0); qa.multiply(qb); B[0].quaternion.premultiply(qa); va.copy(B[0].position).applyQuaternion(qa); B[0].position.x = va.x; B[0].position.z = va.z; }
      if (o.kopfY != null) { const k = Math.min(1, dt * 8); this.kopfY += (o.kopfY - this.kopfY) * k; this.kopfX += ((o.kopfX || 0) - this.kopfX) * k; } else { this.kopfY *= 0.9; this.kopfX *= 0.9; }
      // Hals und Kopf: lokale X-Achse zeigt entlang des Knochens nach oben → Drehen um X, Nicken um Z
      if (this.kopfY || this.kopfX) for (const i of [4, 5]) { qa.setFromAxisAngle(ax.set(1, 0, 0), this.kopfY * (i === 4 ? 0.35 : 0.55)); qb.setFromAxisAngle(ax.set(0, 0, 1), -this.kopfX * 0.4); B[i].quaternion.multiply(qa).multiply(qb); }
    }
    if (ix.Tail0 != null) { const t = (this.tz = (this.tz || 0) + dt * (2 + Math.min(6, this.tempo || 0))); for (let i = 0; i < 4; i++) { qa.setFromAxisAngle(ax.set(0, 1, 0), Math.sin(t * 1.3 - i * 0.7) * (0.10 + i * 0.07)); qb.setFromAxisAngle(ax.set(1, 0, 0), (i ? -0.02 : -0.35 * Math.min(1, (this.tempo || 0) / 6)) + Math.sin(t * 2.1 - i) * 0.05); B[ix['Tail' + i]].quaternion.copy(this.f.ruhe[ix['Tail' + i]]).multiply(qa).multiply(qb); } }
  }
}
