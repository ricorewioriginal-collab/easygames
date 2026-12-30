/* AERU – Bauten: Türme, Mauern, Tore, Häuser, Mühlen, Portale, Sockel, Laternen, Riesenpilze, Kristalle, Fahnen.
   Alles mit dem Baumeister (Arch) in wenige Netze je Oberfläche; Kollision trägt sich in die Welt ein (Dächer und Zinnen sind begehbar). */
import * as T from 'three';
import { Arch, uTime, tex } from './kit.js';
const { sin, cos, PI, hypot, atan2, max, min } = Math;

export class Bau {
  constructor(W, th) { this.W = W; this.th = th; this.A = new Arch(); this.anim = []; this.flags = []; this.lights = []; this.g = new T.Group(); }
  y(x, z) { return this.W.terrain(x, z); }
  // Rundturm mit Spitzdach oder Zinnen
  tower(x, z, r = 2.4, h = 9, o = {}) {
    const A = this.A, y0 = (o.y ?? this.y(x, z)) - 0.6, st = o.stone || this.th.stone || '#b8a890', roof = o.roof || this.th.roof || '#a83a2a', n = 14;
    A.cyl('stone', r * 1.08, r, h + 0.6, x, y0 + (h + 0.6) / 2, z, st, n); A.cyl('stone', r * 1.2, r * 1.2, 0.5, x, y0 + 0.25, z, st, n);
    A.cyl('stone', r * 1.14, r * 1.14, 0.35, x, y0 + h * 0.55, z, st, n);
    for (let i = 0; i < 3; i++) { const a = (o.face ?? 0) + i * 2.1, wy = y0 + h * (0.35 + i * 0.2); A.at(x + sin(a) * r * 0.98, wy, z + cos(a) * r * 0.98, a); A.box('wood', 0.5, 0.9, 0.1, 0, 0, 0, '#3a2414'); A.box('stone', 0.66, 0.12, 0.2, 0, 0.5, 0, st); A.end(); }
    let top = y0 + h + 0.6;
    if (o.flat) { A.cyl('stone', r * 1.25, r * 1.15, 0.6, x, top + 0.1, z, st, n); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; A.at(x + sin(a) * r * 1.15, top + 0.75, z + cos(a) * r * 1.15, a); A.box('stone', 0.7, 0.7, 0.45, 0, 0, 0, st); A.end(); } top += 0.4; this.W.addCyl(x, z, r * 1.25, top, { solid: false, th: h + 2 }); }
    else { A.cyl('stone', r * 1.18, r * 1.12, 0.4, x, top, z, st, n); A.cone('roof', r * 1.5, r * (o.steep || 2.4), x, top + r * (o.steep || 2.4) / 2 + 0.2, z, roof, n); A.cyl('gold', 0.04, 0.04, 1.2, x, top + r * (o.steep || 2.4) + 0.6, z, '#d8a840', 5); this.flag(x, top + r * (o.steep || 2.4) + 0.9, z, o.flagC || this.th.flag || '#e8c040', 0.9); this.W.addCyl(x, z, r * 1.2, top, { solid: false, th: h + 2, roof: 1 }); }
    return top;
  }
  // Mauer zwischen zwei Punkten, mit Zinnen und Wehrgang (begehbar)
  wall(ax, az, bx, bz, h = 4.2, o = {}) {
    const A = this.A, st = o.stone || this.th.stone || '#b8a890', len = hypot(bx - ax, bz - az), ang = atan2(bx - ax, bz - az), n = max(1, Math.round(len / 4)), d = o.d || 1.6;
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x0 = ax + (bx - ax) * t0, z0 = az + (bz - az) * t0, x1 = ax + (bx - ax) * t1, z1 = az + (bz - az) * t1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, gy = min(this.y(x0, z0), this.y(x1, z1), this.y(cx, cz)) - 0.8, top = max(this.y(x0, z0), this.y(x1, z1)) + h, sl = len / n;
      A.at(cx, 0, cz, ang); A.box('stone', d, top - gy, sl + 0.05, 0, (top + gy) / 2, 0, st); A.box('stone', d + 0.3, 0.3, sl + 0.05, 0, top - 0.15, 0, st);
      for (let k = 0; k < 2; k++) for (const s of [-1, 1]) A.box('stone', 0.32, 0.7, sl * 0.28, s * (d / 2 + 0.05), top + 0.35, (k - 0.5) * sl * 0.5, st);
      A.end(); this.W.addBox(cx, cz, d / 2 + 0.15, sl / 2, top, ang, { th: top - gy }); }
  }
  // Torbogen (offen) – zwei Pfeiler, Bogen, Fahnen
  gate(x, z, ang = 0, w = 5, h = 6, o = {}) {
    const A = this.A, y0 = this.y(x, z) - 0.4, st = o.stone || this.th.stone || '#b8a890';
    A.at(x, y0, z, ang); for (const s of [-1, 1]) { A.box('stone', 1.5, h, 1.8, s * (w / 2 + 0.75), h / 2, 0, st); A.box('stone', 1.9, 0.5, 2.2, s * (w / 2 + 0.75), h + 0.25, 0, st); A.cone('roof', 1.3, 2.2, s * (w / 2 + 0.75), h + 1.6, 0, o.roof || this.th.roof, 4); }
    A.tor('stone', w / 2 + 0.2, 0.55, 0, h - 0.6, 0, st, 0, 0, 16, PI); A.box('stone', w + 3, 0.8, 1.6, 0, h + 0.1, 0, st); A.end();
    for (const s of [-1, 1]) { const px = x + cos(ang) * s * (w / 2 + 0.75), pz = z - sin(ang) * s * (w / 2 + 0.75); this.W.addBox(px, pz, 0.95, 1.1, y0 + h + 0.5, ang, { th: h + 1 }); this.flag(px + sin(ang) * 1.2, y0 + h - 0.6, pz + cos(ang) * 1.2, o.flagC || this.th.flag, 1.4, true); }
  }
  // Fachwerkhaus mit Satteldach
  house(x, z, ang = 0, w = 5, d = 4, h = 3.2, o = {}) {
    const A = this.A, y0 = this.y(x, z) - 0.3, wall = o.wall || '#e8dcc0', beam = '#4a3020', roof = o.roof || this.th.roof || '#a83a2a';
    A.at(x, y0, z, ang); A.box('stone', w + 0.4, 0.8, d + 0.4, 0, 0.2, 0, this.th.stone || '#a89880'); A.box('plaster', w, h, d, 0, 0.6 + h / 2, 0, wall);
    for (const s of [-1, 1]) { A.box('wood', 0.22, h, 0.22, s * w / 2, 0.6 + h / 2, d / 2, beam); A.box('wood', 0.22, h, 0.22, s * w / 2, 0.6 + h / 2, -d / 2, beam); A.box('wood', w + 0.1, 0.2, 0.22, 0, 0.6 + h * (s > 0 ? 1 : 0.02), s * d / 2, beam); }
    for (const s of [-0.28, 0.28]) { A.box('wood', 0.8, 0.9, 0.1, s * w, 0.6 + h * 0.6, d / 2 + 0.02, '#2a1c14'); A.box('glut', 0.6, 0.7, 0.05, s * w, 0.6 + h * 0.6, d / 2 + 0.06, '#ffd890'); }
    A.box('wood', 1.0, 1.8, 0.12, 0, 1.5, d / 2 + 0.03, '#5a3a22');
    const rh = d * 0.55, rl = hypot(d / 2 + 0.4, rh); for (const s of [-1, 1]) A.box('roof', w + 0.8, 0.18, rl, 0, 0.6 + h + rh / 2, s * (d / 4 + 0.1), roof, s * atan2(rh, d / 2 + 0.4));
    const sh = new T.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, rh); sh.lineTo(-d / 2, 0); const gg = new T.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); for (const s of [-1, 1]) A.add('plaster', gg, wall, new T.Matrix4().makeRotationY(PI / 2).setPosition(s * w / 2 - (s > 0 ? 0.2 : 0), 0.6 + h, 0));
    A.box('brick', 0.7, 1.6, 0.7, w * 0.3, 0.6 + h + rh * 0.8, -d * 0.2, '#8a4a3a'); A.end();
    this.W.addBox(x, z, w / 2 + 0.2, d / 2 + 0.2, y0 + 0.6 + h + 0.2, ang, { th: h + 1 });
  }
  // Windmühle: Turm + drehende Flügel
  mill(x, z, ang = 0) {
    const y0 = this.y(x, z), top = this.tower(x, z, 2.6, 8, { steep: 1.4, roof: '#6a4a3a' }), A2 = new Arch(), hub = new T.Group();
    for (let i = 0; i < 4; i++) { A2.at(0, 0, 0, 0, 1, 0, i * PI / 2); A2.box('wood', 0.3, 6.5, 0.15, 0, 3.4, 0, '#6a4a2a'); A2.box('stoff', 1.4, 5.2, 0.05, 0.75, 3.8, 0.05, '#efe6d0'); for (let k = 0; k < 5; k++) A2.box('wood', 1.5, 0.08, 0.1, 0.75, 1.6 + k * 1.1, 0.08, '#6a4a2a'); A2.end(); }
    A2.cyl('wood', 0.4, 0.4, 0.7, 0, 0, 0, '#4a3020', 10, PI / 2); const b = A2.build(); hub.add(b); hub.position.set(x + sin(ang) * 3.1, top - 1.8, z + cos(ang) * 3.1); hub.rotation.y = ang; this.g.add(hub); this.anim.push(t => { b.rotation.z = t * 0.7; });
  }
  // Fahne mit Wind (eigenes Netz)
  flag(x, y, z, col = '#e8c040', s = 1, hang = false) { this.flags.push([x, y, z, col, s, hang]); }
  lantern(x, z, h = 2.6) { const A = this.A, y = this.y(x, z); A.cyl('metall', 0.07, 0.07, h, x, y + h / 2, z, '#3a3a40', 6); A.box('metall', 0.5, 0.06, 0.5, x, y + h + 0.05, z, '#3a3a40'); A.box('glut', 0.34, 0.42, 0.34, x, y + h - 0.2, z, '#ffd080'); A.cone('metall', 0.36, 0.3, x, y + h + 0.2, z, '#3a3a40', 4); this.lights.push([x, y + h - 0.2, z]); this.W.addCyl(x, z, 0.15, y + h); }
  fence(ax, az, bx, bz) { const A = this.A, len = hypot(bx - ax, bz - az), n = max(1, Math.round(len / 2)), ang = atan2(bx - ax, bz - az); for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = this.y(x, z); A.cyl('wood', 0.09, 0.08, 1.2, x, y + 0.5, z, '#7a5a3a', 5); if (i < n) { const t2 = (i + 0.5) / n, x2 = ax + (bx - ax) * t2, z2 = az + (bz - az) * t2, y2 = this.y(x2, z2); for (const hh of [0.45, 0.85]) { A.at(x2, y2 + hh, z2, ang); A.box('wood', 0.08, 0.12, len / n + 0.1, 0, 0, 0, '#8a6a44'); A.end(); } } } }
  // Sockel für Drachenstatuen
  plinth(x, z, r = 1.6) { const A = this.A, y = this.y(x, z); A.cyl('marble', r * 1.1, r, 0.5, x, y + 0.05, z, '#d8d0c0', 16); A.cyl('marble', r * 0.95, r * 0.95, 0.25, x, y + 0.4, z, '#e8e0d0', 16); this.W.addCyl(x, z, r, y + 0.52, { solid: false, th: 1 }); return y + 0.52; }
  shroom(x, z, s = 1, cap = '#e0582a') { const A = this.A, y = this.y(x, z); A.cyl('plaster', 0.5 * s, 0.7 * s, 3 * s, x, y + 1.5 * s, z, '#efe4d0', 10); A.at(x, y + 3 * s, z, 0, [1, 0.55, 1]); A.ball('glatt', 2.2 * s, 0, 0, 0, cap, 1, 1, 1, 1, 18); A.end(); A.at(x, y + 3 * s, z); for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = (0.6 + (i % 3) * 0.5) * s; A.ball('glatt', 0.28 * s, sin(a) * rr, 1.0 * s - rr * 0.2, cos(a) * rr, '#fff6e0', 1, 0.5, 1); } A.end(); this.W.addCyl(x, z, 2.0 * s, y + 3 * s + 0.9 * s, { solid: false, th: 1.4 * s, bounce: s > 0.9 ? 14 : 0 }); this.W.addCyl(x, z, 0.6 * s, y + 3 * s); }
  crystal(x, z, s = 1, col = '#8ae8ff', y) { const A = this.A; y ??= this.y(x, z); for (let i = 0; i < 5; i++) { const a = i * 1.3, rr = i ? 0.6 * s : 0; A.kris('glas', (i ? 0.35 : 0.55) * s, (i ? 1.6 : 3) * s, x + sin(a) * rr, y - 0.2, z + cos(a) * rr, col, i ? sin(a) * 0.35 : 0, i ? cos(a) * 0.35 : 0); } this.W.addCyl(x, z, 0.6 * s, y + 2.6 * s); }
  // Fertig: Netze bauen
  build() {
    this.g.add(this.A.build());
    if (this.flags.length) { const g = new T.PlaneGeometry(1, 1.6, 6, 4).translate(0.5, -0.8, 0), m = new T.MeshStandardMaterial({ map: tex('wood_d'), color: '#ffffff', side: T.DoubleSide, roughness: 0.9 }); m.map = null; m.vertexColors = false; m.onBeforeCompile = sh => { sh.uniforms.uT = uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*0.7+instanceMatrix[3].z; transformed.z+=sin(uT*4.0+position.x*3.0+ph)*0.16*position.x; transformed.y+=sin(uT*3.0+position.x*2.0+ph)*0.05*position.x;'); }; m.customProgramCacheKey = () => 'ae-flag';
      const I = new T.InstancedMesh(g, m, this.flags.length), M = new T.Matrix4(), c = new T.Color(); this.flags.forEach((f, i) => { M.compose(new T.Vector3(f[0], f[1], f[2]), new T.Quaternion().setFromEuler(new T.Euler(0, f[5] ? PI / 2 : (i * 1.7) % 6, f[5] ? -PI / 2 : 0)), new T.Vector3(f[4], f[4], f[4])); I.setMatrixAt(i, M); I.setColorAt(i, c.set(f[3] || '#e8c040')); }); I.castShadow = true; this.g.add(I); }
    return this.g;
  }
  update(t) { for (const a of this.anim) a(t); }
}
