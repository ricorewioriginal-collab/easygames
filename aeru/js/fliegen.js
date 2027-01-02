/* AERU – Drachenflug in den offenen Welten: im Gleiten Springen halten. Die Flugkraft-Federn sind der Vorrat (1 Feder = 4 s), im Sturzflug
   und auf der Himmelsbahn aus Rubinkreuzen lädt sie nach. Schwung zählt: Sturz holt Tempo, Loslassen macht daraus Höhe. Ausweichtaste = Fassrolle.
   Nicht unter Wasser (dort wird geschwommen), nicht im Duell. Spielstand: pr.x 'hbahn' = Himmelsbahn dieses Gebiets einmal ganz geflogen. */
import * as T from 'three';
import * as SV from './save.js';
const { sin, cos, PI, hypot, atan2, max, min, random } = Math, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const M4 = new T.Matrix4(), Q = new T.Quaternion(), E3 = new T.Euler(), S3 = new T.Vector3(), P3 = new T.Vector3(), KREUZ = [[0, 0], [1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]], FEDER = 4, TAU = PI * 2;
export class Fliegen {
  constructor(G, L, W, lv) {
    this.G = G; this.W = W; this.t = 0; this.R = []; this.roll = 0; this.da = (L.kind === 'hub' || L.kind === 'level') && !L.tauch; G.H.fliegt = false; if (!this.da) return;
    const N = Object.entries(W.nodes).filter(([k, n]) => !k.startsWith('k_') && n.r >= 7).map(q => q[1]), s = G.E.pos(typeof L.spawn[0] === 'string' ? L.spawn.slice(0, 3) : L.spawn.slice(0, 2)); this.top = max(...N.map(n => W.terrain(n.x, n.z))) + 42;
    // Rundweg über die Plätze: immer zum nächsten, der weit genug weg ist
    const weg = [{ x: s.x, z: s.z }], rest = [...N]; while (rest.length && weg.length < 7) { const a = weg[weg.length - 1]; rest.sort((p, q) => hypot(p.x - a.x, p.z - a.z) - hypot(q.x - a.x, q.z - a.z)); const i = rest.findIndex(n => hypot(n.x - a.x, n.z - a.z) > 32); if (i < 0) break; weg.push(rest[i]); rest.splice(0, i + 1); }
    const hoch = (x, z) => { let h = W.ground(x, z, 1e9); for (let i = 0; i < 16; i++) h = max(h, W.ground(x + sin(i * PI / 4) * (i < 8 ? 5 : 2.4), z + cos(i * PI / 4) * (i < 8 ? 5 : 2.4), 1e9)); for (const c of W.nah(x, z)) if (hypot(c.x - x, c.z - z) < (c.r || 3) + 4) h = max(h, c.top); return max(h, W.waterY); }; // auch Masten und Kronen
    for (let i = 1; i < weg.length; i++) { const a = weg[i - 1], b = weg[i], ry = atan2(b.x - a.x, b.z - a.z); for (const u of i === 1 ? [0.55, 1] : [0.5, 1]) { const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, y = hoch(x, z) + (u === 1 ? 9 : 12); this.top = max(this.top, y + 8); for (const [q, h] of KREUZ) this.R.push({ x: x + cos(ry) * q, y: y + h, z: z - sin(ry) * q, ry, k: this.K = (this.R.length / 5) | 0, weg: 0 }); } }
    const m = new T.MeshStandardMaterial({ color: '#ff4a6a', emissive: '#ff2048', emissiveIntensity: 0.55, roughness: 0.1, metalness: 0.3, envMapIntensity: 1.7, flatShading: true }), I = this.I = new T.InstancedMesh(G.E.gemG, m, max(1, this.R.length)); I.frustumCulled = false; I.castShadow = true; lv.add(I); this.ganz = new Set(); this.zeige();
  }
  zeige() { this.R.forEach((r, i) => { const s = r.weg > 0 ? 0 : 1.9; M4.compose(P3.set(r.x, r.y + sin(this.t * 1.6 + r.k) * 0.18, r.z), Q.setFromEuler(E3.set(0, this.t * 1.8 + r.k, 0)), S3.setScalar(s)); this.I.setMatrixAt(i, M4); }); this.I.instanceMatrix.needsUpdate = true; }
  // Steuerung, aufgerufen vom Helden im Gleiten (nach der normalen Gleitrechnung)
  steuer(h, dt, held, press) {
    const G = this.G; if (!this.da || h.frei || G.kampf?.an || G.auf?.flug()) { if (h.fliegt) this.aus(h); return; }
    if (press('rolle') && this.roll <= 0) { this.roll = 0.55; this.rs = this.rs === 1 ? -1 : 1; h.inv = max(h.inv, 0.5); h.gs = min(27, h.gs + 5); G.sfx('schweben'); G.ausweichen?.(h.pos); }
    if (!h.fliegt) { this.halt = held.jump ? (this.halt || 0) + dt : 0; if (this.halt > 0.24 && h.kraft > 0.3) { h.fliegt = true; h.sturz = false; h.gs = max(h.gs, 13); G.sfx('gleiten'); G.fx.ring(h.pos.x, h.pos.y + 0.3, h.pos.z, 2.6, h.F.col, { d: 0.4 }); G.tasten({ jump: ['⤒', 'Steigen'], charge: ['⤓', 'Sturzflug'], rolle: ['⟲', 'Rolle', 'Fassrolle'] }); G.toast('Du fliegst! Springen halten: steigen. Ansturm halten: Sturzflug mit Schwung. Rolltaste: Fassrolle. Die Federn zeigen deine Kraft.', 'tip-drachenflug'); } else return; }
    h.buf = 0; h.kraft = h.sturz ? min(h.kraftMax, h.kraft + dt * 0.12) : max(0, h.kraft - dt / FEDER * (held.jump ? 1.15 : 0.85)); if (h.kraft <= 0) { this.aus(h); this.halt = -1.2; G.toast('Flügel müde: Aeru gleitet weiter. Am Boden laden die Federn wieder auf.', 'tip-muede'); return; }
    if (!h.sturz) { const zug = max(0, h.gs - 15); h.gs = damp(h.gs, 14.5, 0.55, dt); if (!(h.wind > 0)) h.vel.y = damp(h.vel.y, held.jump ? 7.5 + zug * 0.5 : zug * 0.8, 3.2, dt); if (held.jump && !(h.flap > 0)) { h.flap = 0.42; G.sfx('gleiten'); } }
    if (h.pos.y > this.top) h.vel.y = min(h.vel.y, (this.top - h.pos.y) * 2); const B = this.W.S / 2 - 24; if (Math.abs(h.pos.x) > B || Math.abs(h.pos.z) > B) { const w = atan2(-h.pos.x, -h.pos.z); h.yaw += Math.atan2(sin(w - h.yaw), cos(w - h.yaw)) * min(1, dt * 4); }
    h.vel.x = sin(h.yaw) * h.gs; h.vel.z = cos(h.yaw) * h.gs;
  }
  aus(h) { h.fliegt = false; this.halt = 0; this.G.tasten(); }
  // Zusatz zur Körperhaltung: Schräglage, Nase nach Flugbahn, Fassrolle
  pose(h, dt) { if (this.roll > 0) this.roll -= dt; if (!this.da) return; if (h.fliegt && h.st !== 'glide') this.aus(h); const r = h.b.root.rotation; if (h.fliegt) { r.z += h.lean * 0.7; if (!h.sturz) r.x -= Math.min(0.3, max(-0.3, h.vel.y * 0.025)); } if (this.roll > 0) r.z += this.rs * (1 - this.roll / 0.55) * TAU;
    if (h.st === 'glide' && h.gs > 16 && random() < dt * 60) { const s = random() < 0.5 ? 1 : -1, c = cos(h.yaw), d = sin(h.yaw); this.G.fx.p(0, h.pos.x + c * s * 1.1, h.pos.y + 0.6, h.pos.z - d * s * 1.1, -h.vel.x * 0.1, 0, -h.vel.z * 0.1, 0.5, 0.16, '#e8f8ff', 0.7, 0, 0.1); } }
  update(dt, h) {
    if (!this.da || !this.I) return; this.t += dt; const G = this.G;
    for (const r of this.R) { if (r.weg > 0) { r.weg -= dt; continue; } const dx = r.x - h.pos.x, dz = r.z - h.pos.z, dy = r.y - h.pos.y - 0.5; if (dx * dx + dz * dz + dy * dy > 4.4) continue;
      r.weg = 45; h.kraft = min(h.kraftMax, h.kraft + 0.35); this.kn = this.t - (this.kt || -9) < 4 ? (this.kn || 0) + 1 : 1; this.kt = this.t; G.snd.play('gem5', 1, 1 + min(12, this.kn) * 0.06); G.fx.spark(r.x, r.y, r.z, '#ff6a8a', 14, 5); G.beutel(1);
      if (this.R.filter(q => q.k === r.k).every(q => q.weg > 0)) { this.ganz.add(r.k); h.kraft = h.kraftMax; G.sfx('ring'); G.fx.ring(h.pos.x, h.pos.y + 0.5, h.pos.z, 4, '#ff8aa8', { d: 0.5 }); G.ui.toast(`Rubinkreuz ${this.ganz.size}/${this.K + 1}: Flugkraft voll!`); if (this.ganz.size > this.K) this.fertig(); } }
    this.zeige();
  }
  fertig() { const G = this.G, neu = !G.pr.x.includes('hbahn'); this.ganz.clear(); G.sfx('sieg'); G.ui.card('Himmelsbahn geschafft!', neu ? '120 Edelsteine und Erfahrung' : 'Alle Rubinkreuze geholt', 2800); if (neu) { G.pr.x.push('hbahn'); G.beutel(120); G.tasche.erfahrung(40); SV.store(); } }
  ziele() { return this.da && this.G.H.fliegt ? this.R.filter((r, i) => i % 5 === 0 && !this.ganz.has(r.k)) : []; }
}
