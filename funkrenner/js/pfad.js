/* Funkrenner – Streckenverlauf: eine Kurve im Raum, Meter für Meter mit Richtung, Oben und Rechts. Trägt Kurven, Hügel, Loopings und Schrauben für beide Modi. */
const RAD = Math.PI / 180, weich = t => t * t * (3 - 2 * t);
export class Pfad {
  constructor() { this.n = 0; this.ab = 0; this.d = []; this.p = [0, 0, 0]; this.gier = 0; this.quer = [0, 0, 0]; this.w = 3.7; this.schreib(0, 0); }
  /* d[i] = [x,y,z, tx,ty,tz, ux,uy,uz, rx,ry,rz, halbeBreite, loch, seite, gier] */
  schreib(th, ph, o = {}) {
    const g = this.gier, sg = Math.sin(g), cg = Math.cos(g), st = Math.sin(th), ct = Math.cos(th), t = [ct * sg, st, ct * cg], u0 = [-st * sg, ct, -st * cg], r0 = [t[1] * u0[2] - t[2] * u0[1], t[2] * u0[0] - t[0] * u0[2], t[0] * u0[1] - t[1] * u0[0]], c = Math.cos(ph), s = Math.sin(ph), u = [0, 1, 2].map(i => u0[i] * c - r0[i] * s), r = [0, 1, 2].map(i => r0[i] * c + u0[i] * s);
    this.d.push([this.p[0], this.p[1], this.p[2], ...t, ...u, ...r, o.w || this.w, o.loch ? 1 : 0, o.seite ? 1 : 0, g]); this.t = t; this.n = this.ab + this.d.length;
  }
  schritt(th, ph, o) { for (let i = 0; i < 3; i++) this.p[i] += this.t[i]; this.schreib(th, ph, o); }
  get ende() { return this.ab + this.d.length - 1; }
  gerade(n, o) { for (let i = 0; i < n; i++) this.schritt(0, 0, o); return this; }
  kurve(grad, r, o = {}) { const n = Math.max(2, Math.round(Math.abs(grad) * RAD * r)), h = o.h || 0, bank = (o.bank ?? 0) * RAD * Math.sign(grad); for (let i = 1; i <= n; i++) { this.gier -= grad * RAD / n; const k = Math.min(1, i / 8, (n - i) / 8); this.schritt(h ? Math.asin(Math.max(-.9, Math.min(.9, h / n * (1 - Math.cos(6.2832 * i / n))))) : 0, -bank * weich(k), o); } return this; }   // grad > 0 = nach rechts
  huegel(h, n, o) { for (let i = 1; i <= n; i++) this.schritt(Math.asin(Math.max(-.9, Math.min(.9, h / n * (1 - Math.cos(6.2832 * i / n))))), 0, o); return this; }
  welle(h, n, o) { for (let i = 1; i <= n; i++) this.schritt(Math.atan(h * 6.2832 / n * Math.sin(6.2832 * i / n) / 2), 0, o); return this; }
  rampe(n, grad, o) { for (let i = 1; i <= n; i++) this.schritt(grad * RAD * weich(i / n), 0, o); return this; }
  looping(R, seit, o) { const n = Math.round(6.2832 * R), r = this.d[this.d.length - 1].slice(9, 12); let a = 0; for (let i = 1; i <= n; i++) { this.schritt(6.2832 * i / n, 0, o); const b = seit * weich(i / n); for (let k = 0; k < 3; k++) { this.p[k] += r[k] * (b - a); } a = b; const e = this.d[this.d.length - 1]; e[0] = this.p[0]; e[1] = this.p[1]; e[2] = this.p[2]; } return this; }
  schraube(n, dreh, o) { for (let i = 1; i <= n; i++) this.schritt(0, 6.2832 * dreh * weich(i / n), o); return this; }
  vergiss(bis) { const k = Math.floor(bis) - this.ab; if (k > 60) { this.d.splice(0, k); this.ab += k; } }
  at(s) { return this.d[Math.max(0, Math.min(this.d.length - 1, Math.floor(s) - this.ab))]; }
  loch(s) { return this.at(s)[13] === 1; }
  seite(s) { return this.at(s)[14] === 1; }
  /* Lage bei Strecke s, seitlich x (rechts +), Höhe y -> o.p/o.t/o.u/o.r (Arrays) */
  lage(s, x, y, o) {
    const k = Math.max(0, Math.min(this.d.length - 1.001, s - this.ab)), i = Math.floor(k), f = k - i, a = this.d[i], b = this.d[i + 1] || a;
    for (let j = 0; j < 3; j++) { o.t[j] = a[3 + j] + (b[3 + j] - a[3 + j]) * f; o.u[j] = a[6 + j] + (b[6 + j] - a[6 + j]) * f; o.r[j] = a[9 + j] + (b[9 + j] - a[9 + j]) * f; }
    for (const v of [o.t, o.u, o.r]) { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; }
    for (let j = 0; j < 3; j++) o.p[j] = a[j] + (b[j] - a[j]) * f + o.r[j] * x + o.u[j] * y; o.w = a[12] + (b[12] - a[12]) * f; return o;
  }
}
export const neueLage = () => ({ p: [0, 0, 0], t: [0, 0, 1], u: [0, 1, 0], r: [-1, 0, 0], w: 3.7 });
export const zufall = s => { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
