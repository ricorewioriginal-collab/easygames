/* AERU – Gefährten: Nadim Al-Najm, der Weltenzeichner, ist von Anfang an dabei. Wer gerade nicht gespielt wird, läuft mit, fliegt mit, hilft im Kampf
   und gibt Hinweise. Spielbar sind Aeru und Nadim (Wechsel: C, LB, Knopf oder Pausenmenü; Spielstand S.fig). */
import * as T from 'three';
import { Creature } from './mon.js';
import { Arch, uTime } from './kit.js';
import { glowTex } from './ents.js';
const { sin, cos, PI, hypot, abs, atan2, max, min } = Math, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => atan2(sin(a), cos(a));
// Spielfiguren: s Größe im Spiel, mund = Austritt von Feuer/Sternen, weit = Reichweite, feuer = Farben
export const FIG = {
  aeru: { n: 'Aeru', t: 'Sturmdrache', s: 1, mund: [0, 0.62, 0.72], weit: 3.7, col: '#5ad8f0', farben: ['#ff7a1a', '#ffd060', '#ff4a10'], licht: '#ff8a30', icon: '🐲', txt: 'Feueratem, Flügel und ein harter Dickschädel' },
  nadim: { n: 'Nadim', t: 'Weltenzeichner', s: 0.84, mund: [-0.14, 0.95, 0.62], weit: 5.2, col: '#ffd870', farben: ['#8af0ff', '#ffe27a', '#d08aff'], licht: '#8ad8ff', icon: '✏️', txt: 'Sternenstift mit großer Reichweite und gezeichneter Gleiter' },
  // Gefährtendrachen: laufen mit, helfen und kämpfen im Rundenkampf (Geschichte und Stufen in freunde.js)
  mira: { n: 'Mira', t: 'Wolkendrachin', s: 0.86, weit: 0, col: '#ff9ac4', farben: ['#ffd0e8', '#ffffff', '#c8a0ff'], licht: '#ffc0e0', icon: '🌸', txt: 'Heilt Funkel, wenn er schwach leuchtet', gef: 1 },
  borka: { n: 'Borka', t: 'Erddrache', s: 0.92, weit: 0, col: '#9ad04a', farben: ['#e8b060', '#9ad04a', '#c87a3a'], licht: '#e0c060', icon: '🪨', txt: 'Stampft Gegner um, auch gepanzerte', gef: 1 },
  sirrah: { n: 'Sirrah', t: 'Sternendrache', s: 0.86, weit: 0, col: '#8a90ff', farben: ['#ffe88a', '#c8d4ff', '#8a6aff'], licht: '#c0c8ff', icon: '🌙', txt: 'Trifft zwei Gegner auf einmal mit Sternenblitzen', gef: 1 },
};
export const andere = f => f === 'nadim' ? 'aeru' : 'nadim';
// Nadims Gleiter: bunt gemalte Schwinge, die er über dem Kopf hält
export function gleiter() {
  const g = new T.Group(), c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff3d8'; x.fillRect(0, 0, 512, 256);
  ['#e8406a', '#ff8a2a', '#ffcf3a', '#3ab86a', '#2a98e0', '#7a4ad8', '#2a98e0', '#3ab86a', '#ffcf3a', '#ff8a2a', '#e8406a'].forEach((q, i) => { x.fillStyle = q; x.fillRect(i * 46.6 + 3, 14, 41, 228); }); x.fillStyle = '#fffbe8'; for (let k = 0; k < 9; k++) { const a = k * 2.1, px = 40 + (k * 53) % 440, py = 40 + (k * 87) % 180; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, b = a + i * PI / 5; x.lineTo(px + cos(b) * r, py + sin(b) * r); } x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const geo = new T.PlaneGeometry(3.3, 1.35, 18, 5), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 1.65, v = P.getY(i) / 0.675; P.setXYZ(i, u * 1.65, 0.34 * (1 - u * u) + 0.07 * (1 - v * v), v * 0.62 * (1 - abs(u) * 0.45) - abs(u) * 0.38); } geo.computeVertexNormals();
  const s = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: 0.7, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.18 })); s.castShadow = true; g.add(s);
  const A = new Arch(); A.cyl('holz', 0.025, 0.025, 0.95, 0, -0.16, 0.1, '#c88a4a', 6, 0, PI / 2); for (const q of [-1, 1]) { A.cyl('holz', 0.018, 0.018, 0.56, q * 0.44, 0.08, 0.1, '#c88a4a', 5, 0, q * 0.3); } g.add(A.build()); g.userData.segel = s; g.visible = false; return g;
}
// Staffelei mit begonnenem Bild: hier wartet Nadims eigene Aufgabe
export function staffelei(col = '#8ad8ff') {
  const A = new Arch(); for (const q of [-1, 1]) A.cyl('holz', 0.05, 0.04, 2.1, q * 0.34, 1, 0.05, '#a8703c', 6, -0.12, q * -0.13); A.cyl('holz', 0.05, 0.04, 2.1, 0, 0.98, -0.42, '#8a5a30', 6, 0.3); A.box('holz', 1.2, 0.08, 0.16, 0, 0.82, 0.2, '#a8703c');
  A.box('matt', 1.24, 0.94, 0.05, 0, 1.36, 0.14, '#fff8e6', 0); A.box('matt', 1.1, 0.4, 0.055, 0, 1.55, 0.145, col, 0); A.box('matt', 1.1, 0.26, 0.058, 0, 1.13, 0.145, '#6ac04a', 0); A.ball('matt', 0.13, 0.3, 1.6, 0.17, '#ffd84a', 1, 1, 0.2); A.box('matt', 0.2, 0.3, 0.065, -0.2, 1.33, 0.145, '#fff0d8', 0); A.cyl('matt', 0, 0.17, 0.2, -0.2, 1.57, 0.16, '#8a4ac0', 4);
  A.cyl('holz', 0.3, 0.26, 0.4, 0.95, 0.2, 0.1, '#9a6a3a', 10); ['#ff5a7a', '#ffd23a', '#4ac0f0', '#6ad060'].forEach((q, i) => A.cyl('matt', 0.07, 0.07, 0.16, 0.95 + sin(i * 1.6) * 0.13, 0.46, 0.1 + cos(i * 1.6) * 0.13, q, 8)); return A.build();
}
const V = new T.Vector3();
// Was Nadim beim Betreten eines Gebiets sagt (einmal je Spielstand)
const SPRUCH = {
  sonnhof: 'Nadim: Folge den Edelsteinen, sie liegen auf den besten Wegen. Mit C tauschst du uns beide.', muehlhang: 'Nadim: Die Mühlen habe ich an einem windigen Morgen gezeichnet. Gleite von einer zur nächsten!', glimmer: 'Nadim: Hinter dem Wasserfall ist mehr Platz, als man denkt.', perlhafen: 'Nadim: Mein liebstes Blau. Schau auch hinter den Leuchtturm!',
  eichenrast: 'Nadim: Der Bernsteinhain! Ich habe drei ganze Stifte nur für das Laub verbraucht.', pilzmoor: 'Nadim: Die Pilze federn. Das war eigentlich ein Zeichenfehler.', wurzelfeste: 'Nadim: Diese Burg ist gewachsen, nicht gebaut. Achte auf die Ritter, da hilft nur Anlauf.', wipfeldorf: 'Nadim: Wohnen in den Wipfeln, davon habe ich als Kind geträumt.',
  zinnenhof: 'Nadim: Fast ganz oben! Von hier siehst du alles, was ich je gezeichnet habe.', frostgipfel: 'Nadim: Gut, dass ich meine Steppjacke anhabe.', sternwarte: 'Nadim: Al-Najm heißt Stern. Hier oben bin ich zu Hause.', himmelsgaerten: 'Nadim: Den Garten habe ich zuletzt gemalt. Lass dir Zeit, er ist riesig.',
  abendflug: 'Nadim: Ich fliege neben dir! Lichter, Ringe, Truhen: nimm alles mit.', brams: 'Nadim: Brams ist stark, aber er schaut nie, wohin er rennt.', knolle: 'Nadim: Knolle muss irgendwann Luft holen. Dann bist du dran.', morbel: 'Nadim: Das ist er. Er radiert, ich zeichne. Gemeinsam schaffen wir das!',
};
export class Begleiter {
  constructor(G, scene, seite = 1.35, ab = 2) { this.G = G; this.seite = seite; this.ab = ab; this.sc = scene; this.p = new T.Vector3(); this.yaw = 0; this.vy = 0; this.on = true; this.cd = 2; this.fern = 0; this.shots = []; this.c = null; this.rigs = {}; }
  set(id) { if (this.id === id) return; if (!id) { this.weg(); return; } if (this.c) this.c.g.visible = false; this.id = id; const c = this.rigs[id] ||= this.bau(id); this.c = c; c.g.visible = true; c.g.position.copy(this.p); }
  bau(id) { const c = new Creature(id, { scale: FIG[id].s }); this.sc.add(c.g); if (id === 'nadim') { c.segel = gleiter(); c.segel.position.set(0, 1.78, 0.1); c.g.add(c.segel); } return c; }
  weg() { if (this.c) this.c.g.visible = false; this.c = null; this.id = null; }
  place(h) { if (!this.c) return; const a = h.yaw + this.seite; this.p.set(h.pos.x + sin(a) * (this.ab - 0.2), h.pos.y, h.pos.z + cos(a) * (this.ab - 0.2)); const W = this.G.W, g = W.ground(this.p.x, this.p.z, h.pos.y + 1); if (abs(g - h.pos.y) < 2 && !W.blocked(this.p.x, this.p.z, h.pos.y, 0.35, 0.6)) this.p.y = g; else this.p.copy(h.pos); this.yaw = h.yaw; this.vy = 0; this.on = true; this.fern = 0; for (const s of this.shots) s.o.removeFromParent(); this.shots.length = 0; }
  puff(h) { const f = this.G.fx, q = FIG[this.id]; f.spark(this.p.x, this.p.y + 0.7, this.p.z, q.col, 10, 3); this.place(h); f.spark(this.p.x, this.p.y + 0.7, this.p.z, q.col, 14, 4); }
  spruch() { const t = SPRUCH[this.G.id]; if (t && !this.G.cine && this.G.S && !this.G.S.seen['nad-' + this.G.id]) { this.G.S.seen['nad-' + this.G.id] = 1; this.G.ui.toast(t, 6500); } }
  update(dt, h) {
    const c = this.c, G = this.G, W = G.W; if (!c || !W) return; const p = this.p, seite = h.yaw + (h.flying ? 1.7 * Math.sign(this.seite) : this.seite), ab = h.flying ? 3.4 : this.ab, tx = h.pos.x + sin(seite) * ab, tz = h.pos.z + cos(seite) * ab, dx = tx - p.x, dz = tz - p.z, d = hypot(dx, dz);
    const luft = h.flying || (!h.on && (h.st === 'glide' || h.pos.y - W.ground(h.pos.x, h.pos.z, h.pos.y) > 2.2)) || (!this.on && d > 1.2 && h.pos.y > p.y - 4 && this.flieg);
    if (d > 26 || (h.on && abs(h.pos.y - p.y) > 2.4)) this.fern += dt * (d > 26 ? 3 : 1); else this.fern = max(0, this.fern - dt * 2); if (this.fern > 1.3 && (h.on || h.flying)) this.puff(h);
    let sp = 0; if (luft) { this.flieg = true; this.on = false; const k = h.flying ? 9 : 6; p.x = damp(p.x, tx, k, dt); p.z = damp(p.z, tz, k, dt); p.y = damp(p.y, h.pos.y + (h.flying ? 0.4 : 0.1), 4, dt); const g = W.terrain(p.x, p.z) + 0.4; if (p.y < g) p.y = g; this.yaw += wrap(h.yaw - this.yaw) * min(1, 6 * dt); this.vy = 0; }
    else {
      this.flieg = false; const ziel = this.kampf; if (d > 0.7 && !(ziel && d < 6)) { sp = min(h.speed + 5.5, max(0, d - 0.5) * 5); const nx = p.x + dx / d * sp * dt, nz = p.z + dz / d * sp * dt; let frei = false; if (!W.blocked(nx, p.z, p.y, 0.3, 0.8)) { p.x = nx; frei = true; } if (!W.blocked(p.x, nz, p.y, 0.3, 0.8)) { p.z = nz; frei = true; } if (!frei || (h.pos.y > p.y + 0.7 && d < 3)) { if (this.on) { this.vy = 7.6; this.on = false; } this.fern += dt * 0.6; } if (sp > 0.5) this.yaw += wrap(atan2(dx, dz) - this.yaw) * min(1, 10 * dt); }
      const g = W.ground(p.x, p.z, p.y + 0.8); if (this.on && g > p.y - 0.8) p.y = damp(p.y, g, 18, dt); else { this.on = false; this.vy -= 24 * dt; p.y += this.vy * dt; if (p.y <= g && this.vy <= 0) { p.y = g; this.vy = 0; this.on = true; } } if (p.y < W.killY || (W.waterY > -90 && p.y < W.waterY - 0.3)) this.fern = 2;
    }
    this.hilf(dt, h); c.want = min(1, sp / 6); c.speed = 1; c.update(dt); const r = (n, x, y = 0, z = 0) => { const b = c.b[n]; if (b) { b.rotation.x += x; b.rotation.y += y; b.rotation.z += z; } };
    if (this.id === 'nadim') { c.segel.visible = !this.on && (this.flieg || this.vy < -2); if (c.segel.visible) haltGleiter(r, c.t, h.flying ? 0.9 : 0.25); else if (!c.busy && sp < 0.3) { r('ar1', -0.35 + sin(c.t * 5) * 0.05, 0.3); r('ar2', -0.5 + sin(c.t * 7) * 0.08); r('head', 0.16); } if (c.segel.visible) c.b.root.rotation.x = h.flying ? 0.9 : 0.25; }
    else if (!this.on) { for (const n of ['fl', 'fr']) { r(n + '1', -1); r(n + '2', 1); } for (const n of ['bl', 'br']) r(n + '1', 1); const w = sin(c.t * 9) * 0.5; if (c.b.wl) c.b.wl.rotation.z += w; if (c.b.wr) c.b.wr.rotation.z -= w; }
    c.g.position.copy(p); c.g.rotation.y = this.yaw; c.g.visible = h.g.visible || h.inv > 0;
  }
  // Hilfe im Kampf: wirft auf wache Gegner in der Nähe, gepanzerte überlässt er dem Ansturm
  hilf(dt, h) {
    const G = this.G, E = G.E, c = this.c, p = this.p, id = this.id, L = G.freunde?.stufe(id) || 1; this.cd -= dt; if (id === 'mira' && this.cd <= 0 && !G.cine && G.alive && G.health < 3 && !h.flying) { this.cd = max(18, 46 - L * 2) * (G.tasche?.w('hilfe') ? 0.6 : 1); c.play('cast'); G.heal(); G.fx.element('light', h.pos.x, h.pos.y, h.pos.z, 1.6); G.ui.toast('Mira lässt Funkel heller leuchten.'); } for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; s.t += dt; const u = min(1, s.t / s.d); V.set(s.e.p.x, s.e.p.y + (s.e.fy || 0) + 0.7, s.e.p.z); s.o.position.lerpVectors(s.a, V, u); s.o.position.y += sin(u * PI) * 0.9; G.fx.p(0, s.o.position.x, s.o.position.y, s.o.position.z, 0, 0, 0, 0.35, 0.22, s.col, 0.8); if (u >= 1) { s.o.removeFromParent(); this.shots.splice(i, 1); if (!s.e.dead) { if (s.e.d.weak === 'charge' && id !== 'borka' && id !== 'sirrah' && !G.tasche?.w('knack')) { G.fx.spark(V.x, V.y, V.z, '#ffffff', 8, 4); G.sfx('pling'); } else E.kill(s.e, 'flame'); } } }
    this.kampf = null; if (h.flying || G.cine || !E?.foes) return; let b = null, bd = 7.5; const hart = id === 'borka' || id === 'sirrah' || G.tasche?.w('knack'); if (id === 'mira') return; for (const e of E.foes) { if (e.dead || e.boss || (e.d.weak === 'charge' && !hart)) continue; const q = hypot(e.p.x - p.x, e.p.z - p.z); if (q < bd && hypot(e.p.x - h.pos.x, e.p.z - h.pos.z) < 8 && abs(e.p.y - p.y) < 3) { bd = q; b = e; } }
    if (!b) return; this.kampf = b; this.yaw += wrap(atan2(b.p.x - p.x, b.p.z - p.z) - this.yaw) * min(1, 8 * dt); if (this.cd > 0 || this.shots.length) return; this.cd = max(2, 4.8 - L * 0.12) * (G.tasche?.w('hilfe') ? 0.55 : 1); c.play('attack'); if (id === 'borka') { if (bd > 3.2) { this.cd = 0.2; return; } G.sfx('stampf'); G.shake(0.2); G.fx.ring(p.x, p.y + 0.1, p.z, 3.6, '#e8c080', { d: 0.5 }); G.fx.dust(p.x, p.y, p.z, 10, 1.4); for (const e of E.foes) if (!e.dead && !e.boss && hypot(e.p.x - p.x, e.p.z - p.z) < 3.6 && abs(e.p.y - p.y) < 2.5) E.kill(e, 'bash'); return; } if (id === 'sirrah') { G.sfx('blitz'); let a = new T.Vector3(p.x, p.y + 0.9, p.z), n = 0; for (const e of [b, ...E.foes.filter(e => e !== b && !e.dead && !e.boss && hypot(e.p.x - b.p.x, e.p.z - b.p.z) < 6)]) { if (n++ > 1 + (L > 9)) break; const q = new T.Vector3(e.p.x, e.p.y + e.fy + 0.6, e.p.z); G.fx.bolt(a, q); a = q; E.kill(e, 'bash'); } return; } const f = FIG[this.id], o = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: f.farben[0], blending: T.AdditiveBlending, depthWrite: false, transparent: true })); o.scale.setScalar(0.9); this.sc.add(o); this.shots.push({ o, e: b, t: -0.3, d: 0.38, a: new T.Vector3(p.x + sin(this.yaw) * 0.5, p.y + 0.9, p.z + cos(this.yaw) * 0.5), col: f.farben[1] }); G.sfx(this.id === 'nadim' ? 'stern' : 'feuer');
  }
}
// Arme hoch an die Stange, Beine hinten
export function haltGleiter(r, t, flach = 0) { for (const [n, s] of [['l', 1], ['r', -1]]) { r('a' + n + '1', -2.35, 0, s * 0.25); r('a' + n + '2', 0.55); r('l' + n + '1', 0.35 + sin(t * 2.2 + s) * 0.12 + flach * 0.2); r('l' + n + '2', 0.5); } r('head', -0.15 - flach * 0.5); }
