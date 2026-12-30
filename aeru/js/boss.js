/* AERU – Bosse. Brams (Rammritter: Stampfwellen überspringen, gegen die Mauer locken, dann anfeuern), Knollenkönigin (Sporen ausweichen,
   wenn sie den Kopf in den Boden rammt: Feuer oder Ansturm auf den Kopf), Morbel (springt zwischen Säulen, lädt seine Laterne – dann hin und treffen). */
import * as T from 'three';
import { Creature } from './mon.js';
import * as SV from './save.js';
import { ENDE } from './cine.js';
const { sin, cos, min, max, hypot, atan2, PI, abs } = Math, $ = s => document.querySelector(s), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => atan2(sin(a), cos(a));
const DEF = { brams: { m: 'ogre', s: 2.3, tint: '#b8c4d8', n: 'Brams der Rammritter', hp: 3 }, knolle: { m: 'maw', s: 3, tint: '#ffffff', n: 'Die Knollenkönigin', hp: 3 }, morbel: { m: 'morbel', s: 1.15, n: 'Morbel der Graumacher', hp: 4 } };
export class Boss {
  static needs(L) { const d = DEF[L.boss]; return d ? [d.m, ...(L.boss === 'knolle' ? ['shroom', 'frog'] : L.boss === 'morbel' ? ['wisp', 'beetle'] : [])] : []; }
  constructor(G, L, lv) { this.G = G; this.L = L; this.d = DEF[L.boss]; this.lv = lv; this.t = 0; this.done = SV.lv(G.id).x.includes('boss'); const c = this.c = new Creature(this.d.m, { scale: this.d.s, tint: this.d.tint }); const n = G.W.nodes.arena; this.home = new T.Vector3(n.x, n.h, n.z - 8); c.g.position.copy(this.home); lv.add(c.g); this.p = c.g.position; this.yaw = 0; this.hp = this.d.hp; this.st = 'wait'; this.waves = []; this.k = 0; this.cd = 2;
    const w = this.wm = new T.Mesh(new T.TorusGeometry(1, 0.22, 6, 48), new T.MeshBasicMaterial({ color: '#ffd8a0', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false })); w.rotation.x = -PI / 2; w.visible = false; lv.add(w); this.wm2 = w.clone(); this.wm2.material = w.material.clone(); lv.add(this.wm2);
    if (L.boss === 'morbel') { this.pil = [[-16, -6], [16, -6], [-12, 14], [12, 14]].map(([x, z]) => new T.Vector3(x, G.W.ground(x, z, 1e9), z)); this.p.copy(this.pil[0]); }
    if (this.done) c.g.visible = false; }
  bar() { const e = $('#bossbar'); e.hidden = this.st === 'dead' || this.done; e.querySelector('b').textContent = this.d.n; e.querySelector('i').style.width = (this.hp / this.d.hp * 100) + '%'; }
  async start() { const G = this.G; if (this.done) { G.toast('Hier herrscht wieder Ruhe.'); return; } this.bar();
    const lines = { brams: [['Brams der Rammritter', 'Ein Drache? So ein Winzling? Ich habe die Sonnwiesen für Morbel erobert – mit meinem Kopf! Mein Kopf ist aus Eisen!', '#ffb0a0'], ['Funkel', 'Sein Kopf ist aus Eisen. Sein Rücken nicht. Lock ihn gegen die Mauer!', '#ffd84a']], knolle: [['Die Knollenkönigin', 'Morbel hat mir den ganzen Hain geschenkt. Alles grau und feucht und modrig – herrlich! Verschwinde, kleine Flamme!', '#d8a0ff'], ['Funkel', 'Wenn sie den Kopf in den Boden rammt, steckt sie fest. Dann gib’s ihr!', '#ffd84a']], morbel: [['Morbel der Graumacher', 'Du schon wieder. Hast du nicht genug geglitzert? Meine Laterne frisst jede Farbe. Auch deine!', '#c8b8e8'], ['Funkel', 'Wenn seine Laterne lädt, steht er still. Spring rüber und erwisch ihn!', '#ffd84a']] }[this.L.boss];
    G.mode = 'dlg'; await new Promise(r => G.ui.say(lines, r)); G.mode = 'play'; this.st = 'walk'; this.cd = 1.5; G.sfx('boss'); }
  bash(p) { if (this.vuln() && hypot(p.x - this.p.x, p.z - this.p.z) < 3.5) this.hurt(); }
  vuln() { return this.st === 'dizzy' || this.st === 'stuck' || this.st === 'charge2'; }
  hurt() { if (this.inv > 0 || this.st === 'dead') return; const G = this.G; this.hp--; this.inv = 1.2; this.c.flash(1); this.c.play('hit'); G.sfx('rums'); G.shake(0.6); G.fx.spark(this.p.x, this.p.y + 2, this.p.z, '#ffb040', 26, 8); this.bar(); if (this.hp <= 0) return this.die(); this.st = 'angry'; this.k = 0; this.c.play('roar'); G.toast(['', 'Noch ein Treffer!', 'Gleich hast du ihn!', 'Weiter so!'][this.hp] || 'Weiter so!'); }
  async die() { const G = this.G; this.st = 'dead'; this.c.play('die'); G.sfx('sieg'); G.shake(1); this.bar(); for (let i = 0; i < 6; i++) setTimeout(() => G.fx.spark(this.p.x + (Math.random() - 0.5) * 3, this.p.y + 1 + Math.random() * 3, this.p.z + (Math.random() - 0.5) * 3, '#ffd060', 20, 8), i * 160);
    const pr = SV.lv(G.id); pr.x.push('boss'); G.E.spill(this.p.x, this.p.y + 1, this.p.z, 60, 'boss'); SV.store(); await new Promise(r => setTimeout(r, 1600)); this.c.g.visible = false;
    if (this.L.boss === 'morbel') { G.S.end = true; SV.store(); await G.cines.play(ENDE); G.ui.card('Ende', 'Danke fürs Spielen! Sammle weiter – es glitzert noch überall.', 5000); return; }
    const q = this.L.reward; if (q) { const p = G.E.pos(q.at); const c = new Creature(q.m); c.g.position.copy(p); c.g.rotation.y = atan2(G.H.pos.x - p.x, G.H.pos.z - p.z); this.lv.add(c.g); c.play('roar'); this.rew = c; pr.x.push('reward'); SV.store(); G.stats('drache'); G.mode = 'dlg'; await new Promise(r => G.ui.say([[q.n, q.say, '#ffd060']], r)); G.mode = 'play'; G.ui.card(G.L.name + ' geschafft!', 'Neues Reich freigeschaltet – sprich mit Kapitänin Wimbel', 4000); G.S.realm = max(G.S.realm, this.L.realm + 1); SV.store(); }
    G.toast('Das Portal am Rand bringt dich zurück in die Heimatwelt.'); }
  update(dt) {
    const G = this.G, H = G.H, c = this.c; this.t += dt; this.inv -= dt; this.rew?.update(dt); if (this.st === 'wait' || this.done) { c.update(dt); return; } if (this.st === 'dead') { c.update(dt); return; }
    const dx = H.pos.x - this.p.x, dz = H.pos.z - this.p.z, dist = hypot(dx, dz), face = atan2(dx, dz), ph = this.d.hp - this.hp; this.k += dt; this.cd -= dt;
    if (this.L.boss === 'brams') this.brams(dt, dist, face, ph); else if (this.L.boss === 'knolle') this.knolle(dt, dist, face, ph); else this.morbel(dt, dist, face, ph);
    // Stampfwellen: Aeru muss in der Luft sein, wenn der Ring durchläuft
    for (const w of this.waves) { w.r += dt * w.sp; const d = hypot(H.pos.x - w.x, H.pos.z - w.z), air = H.pos.y - G.W.ground(H.pos.x, H.pos.z, H.pos.y + 0.1) > 0.45; if (!w.hit && abs(d - w.r) < 0.7 && !air) { w.hit = 1; G.hit(new T.Vector3(w.x, H.pos.y, w.z)); } }
    this.waves = this.waves.filter(w => w.r < 30); [this.wm, this.wm2].forEach((m, i) => { const w = this.waves[i]; m.visible = !!w; if (w) { m.position.set(w.x, G.W.ground(w.x, w.z, 1e9) + 0.25, w.z); m.scale.setScalar(w.r); m.material.opacity = 0.9 * (1 - w.r / 30); } });
    c.g.rotation.y = this.yaw; c.update(dt); if (this.st === 'dizzy' && Math.random() < 0.3) G.fx.p(0, this.p.x + sin(this.t * 6) * 1.2, this.p.y + this.d.s * 2.1, this.p.z + cos(this.t * 6) * 1.2, 0, 0, 0, 0.4, 0.25, '#ffe060', 1);
    // Aeru trifft
    if (H.flame > 0 && this.vuln()) { const v = new T.Vector3(this.p.x - H.mouth.x, 0, this.p.z - H.mouth.z), d = v.length(); v.normalize(); if (d < 4.2 + this.d.s * 0.6 && v.dot(H.headF.clone().setY(0).normalize()) > 0.6) this.hurt(); }
    if (H.charging && dist < 1.4 + this.d.s * 0.5 && abs(H.pos.y - this.p.y) < 3) { if (this.vuln() && this.L.boss !== 'brams') this.hurt(); else G.bounce({ d: { n: this.d.n, m: 'boss' } }); }
    if (!this.vuln() && this.st !== 'angry' && dist < 0.9 + this.d.s * 0.45 && abs(H.pos.y - this.p.y) < 2) G.hit(this.p);
  }
  brams(dt, dist, face, ph) { const G = this.G, c = this.c, W = G.W, n = W.nodes.arena;
    if (this.st === 'walk' || this.st === 'angry') { if (this.st === 'angry' && this.k < 1.2) { c.want = 0; return; } this.st = 'walk'; this.yaw = damp(this.yaw, face, 3, dt); c.want = 0.8; const sp = 2.2 + ph * 0.5; this.p.x += sin(this.yaw) * sp * dt; this.p.z += cos(this.yaw) * sp * dt; this.p.y = W.ground(this.p.x, this.p.z, 1e9);
      if (this.cd <= 0) { this.cd = 3.5 - ph * 0.5; this.st = Math.random() < 0.5 || dist > 14 ? 'aim' : 'stomp'; this.k = 0; c.want = 0; if (this.st === 'stomp') c.play('cast'); else G.sfx('schnauben'); } }
    else if (this.st === 'stomp') { if (this.k > 0.9 && !this.sd) { this.sd = 1; c.play('attack'); G.sfx('stampf'); G.shake(0.5); this.waves.push({ x: this.p.x, z: this.p.z, r: 1, sp: 9 + ph * 1.5 }); if (ph >= 1) setTimeout(() => this.waves.push({ x: this.p.x, z: this.p.z, r: 1, sp: 11 }), 650); } if (this.k > 1.8) { this.sd = 0; this.st = 'walk'; } }
    else if (this.st === 'aim') { this.yaw = damp(this.yaw, face, 6, dt); c.g.position.y = W.ground(this.p.x, this.p.z, 1e9) + abs(sin(this.k * 30)) * 0.06; if (this.k > 1.0 - ph * 0.15) { this.st = 'rush'; this.k = 0; } }
    else if (this.st === 'rush') { c.want = 1.6; const sp = 13 + ph * 2; this.p.x += sin(this.yaw) * sp * dt; this.p.z += cos(this.yaw) * sp * dt; this.p.y = W.ground(this.p.x, this.p.z, 1e9); if (Math.random() < 0.6) G.fx.dust(this.p.x, this.p.y, this.p.z, 2, 1.2); if (hypot(this.p.x - n.x, this.p.z - n.z) > 25) { this.st = 'dizzy'; this.k = 0; c.want = 0; G.sfx('bonk'); G.shake(0.9); G.fx.spark(this.p.x + sin(this.yaw) * 2, this.p.y + 3, this.p.z + cos(this.yaw) * 2, '#ffffff', 30, 8); this.p.x -= sin(this.yaw) * 1.5; this.p.z -= cos(this.yaw) * 1.5; G.toast('Er ist benommen – jetzt Feuer!', 'tip-brams'); } }
    else if (this.st === 'dizzy') { c.want = 0; this.yaw += sin(this.k * 4) * dt; if (this.k > 3.4 - ph * 0.4) { this.st = 'walk'; this.cd = 1.5; } } }
  knolle(dt, dist, face, ph) { const G = this.G, c = this.c; this.yaw = damp(this.yaw, face, this.st === 'stuck' ? 0 : 1.5, dt);
    if (this.st === 'walk' || this.st === 'angry') { this.st = 'walk'; if (this.cd <= 0) { this.cd = 2.2 - ph * 0.3; c.play('attack'); for (let i = 0; i <= ph; i++) setTimeout(() => G.E.shoot(new T.Vector3(this.p.x, this.p.y + 4, this.p.z), G.H.pos.clone().add(new T.Vector3((Math.random() - 0.5) * 3 * i, 0, (Math.random() - 0.5) * 3 * i)), '#c8ff6a'), 300 + i * 250); } if (this.k > 7 - ph) { this.st = 'slam'; this.k = 0; c.play('cast'); G.sfx('schnauben'); } }
    else if (this.st === 'slam') { if (this.k > 1.2 && !this.sd) { this.sd = 1; G.sfx('stampf'); G.shake(0.8); this.waves.push({ x: this.p.x, z: this.p.z, r: 2, sp: 8 + ph * 2 }); this.st = 'stuck'; this.k = 0; G.toast('Ihr Kopf steckt fest – Feuer oder Ansturm!', 'tip-knolle'); } }
    else if (this.st === 'stuck') { c.b.neck && (c.b.neck.rotation.x += 0.9); c.b.head && (c.b.head.rotation.x += 0.4); if (this.k > 3) { this.st = 'walk'; this.sd = 0; this.k = 0; } } }
  morbel(dt, dist, face, ph) { const G = this.G, c = this.c; this.yaw = damp(this.yaw, face, 3, dt);
    if (this.st === 'walk' || this.st === 'angry') { this.st = 'hover'; this.k = 0; this.to = this.pil[(Math.random() * 4) | 0]; }
    if (this.st === 'hover') { const tx = this.to.x, tz = this.to.z, ty = this.to.y + 5 + sin(this.t * 2); this.p.x = damp(this.p.x, tx, 1.4, dt); this.p.z = damp(this.p.z, tz, 1.4, dt); this.p.y = damp(this.p.y, ty, 2, dt); if (this.cd <= 0) { this.cd = 1.6 - ph * 0.2; c.play('cast'); G.sfx('zauber'); G.E.shoot(this.p.clone().add(new T.Vector3(0, 2, 0)), G.H.pos, '#b8a8ff'); } if (this.k > 5) { this.st = 'land'; this.k = 0; } }
    else if (this.st === 'land') { this.p.y = damp(this.p.y, this.to.y, 4, dt); if (this.k > 0.8) { this.st = 'charge2'; this.k = 0; G.toast('Seine Laterne lädt – jetzt!', 'tip-morbel'); } }
    else if (this.st === 'charge2') { c.play('roar'); if (Math.random() < 0.4) G.fx.p(0, this.p.x, this.p.y + 2.6, this.p.z, 0, 2, 0, 0.5, 0.4, '#d8c8ff', 1); if (this.k > 4.2 - ph * 0.4) { this.st = 'hover'; this.k = 0; this.to = this.pil[(Math.random() * 4) | 0]; G.sfx('blitz'); this.waves.push({ x: this.p.x, z: this.p.z, r: 1, sp: 10 }); } } }
  minion() {}
  dispose() { this.c.dispose(); this.rew?.dispose(); $('#bossbar').hidden = true; }
}
