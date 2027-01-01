/* AERU – Flugprüfung: drei Zielsätze (Ringe durchfliegen, Laternen anfeuern, Wolkenschafe rammen) gegen die Zeit.
   Jeder volle Satz gibt Zeit dazu. Alles geschafft = Belohnungsdrache. Zeit um = neuer Versuch, Edelsteine bleiben. */
import * as T from 'three';
import { Creature } from './mon.js';
import * as SV from './save.js';
const { sin, cos, hypot, atan2, PI, min, max } = Math, $ = s => document.querySelector(s), V = new T.Vector3();
const NAME = { ring: 'Ringe', lamp: 'Laternen', get schaf() { return window.AERU?.L?.papierflieger ? 'Papierbriefe' : window.AERU?.L?.post ? 'Briefe' : window.AERU?.L?.manta ? 'Blasenwollis' : 'Wolkenschafe'; } }, COL = { ring: '#ffd060', lamp: '#ff9a40', schaf: '#ffffff' };
function glow(col) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.25, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true }); }
export class Flight {
  constructor(G, L, lv) { this.G = G; this.L = L; this.lv = lv; this.pr = SV.lv(G.id); this.list = []; this.sets = {}; this.won = this.pr.x.includes('reward'); this.g = new T.Group(); lv.add(this.g);
    const W = G.W, ringM = new T.MeshStandardMaterial({ color: '#ffcf50', emissive: '#ffa020', emissiveIntensity: 0.9, metalness: 0.7, roughness: 0.25 }), ringG = new T.TorusGeometry(3, 0.32, 10, 40),
      lampM = new T.MeshStandardMaterial({ color: '#4a3a2e', metalness: 0.5, roughness: 0.5 }), glassM = new T.MeshStandardMaterial({ color: '#ffe6b0', emissive: '#ff9a30', emissiveIntensity: 0.15, transparent: true, opacity: 0.85 }),
      cloudM = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#ffe8f0', emissiveIntensity: 0.25 }), puff = new T.IcosahedronGeometry(1, 2), gl = { ring: glow('#ffd060'), lamp: glow('#ffa040'), schaf: glow('#ffe0f0') };
    for (const k of ['ring', 'lamp', 'schaf']) { const arr = L.targets[k] || []; this.sets[k] = { n: arr.length, got: 0, done: false };
      arr.forEach(([x, z, h], i) => { const y = W.terrain(x, z) + h, o = new T.Group(); o.position.set(x, y, z); let c = null;
        if (k === 'ring') { const m = new T.Mesh(ringG, ringM); o.add(m); o.rotation.y = atan2(-x, -z) + PI / 2 * 0; }
        else if (k === 'lamp') { const cage = new T.Mesh(new T.CylinderGeometry(0.55, 0.7, 1.4, 6, 1, true), lampM); cage.material.side = T.DoubleSide; o.add(cage); const gls = new T.Mesh(new T.CylinderGeometry(0.48, 0.6, 1.3, 6), glassM.clone()); o.add(gls); const cap = new T.Mesh(new T.ConeGeometry(0.85, 0.7, 6), lampM); cap.position.y = 1.05; o.add(cap); const ch = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 6), lampM); ch.position.y = 4.4; o.add(ch); o.userData.glass = gls; }
        else { c = new Creature(L.post || L.papierflieger ? 'briefchen' : 'wolli', { scale: 1.1 }); o.add(c.g); for (let j = 0; j < (L.post || L.papierflieger ? 0 : 6); j++) { const p = new T.Mesh(puff, cloudM); const a = j / 6 * PI * 2; p.position.set(cos(a) * 1.3, -0.3 + (j % 2) * 0.2, sin(a) * 1.3); p.scale.setScalar(0.8 + (j % 3) * 0.2); o.add(p); } }
        const s = new T.Sprite(gl[k]); s.scale.setScalar(k === 'ring' ? 9 : 4); s.material.opacity = 0.5; o.add(s);
        this.g.add(o); this.list.push({ k, o, c, s, p: o.position, home: o.position.clone(), i, done: false, ph: Math.random() * 9 }); }); }
    if (this.won) this.list.forEach(t => this.take(t, true)); this.left = L.time; this.on = false; this.hud = $('#flight'); }
  start() { const G = this.G; this.on = !this.won; this.hud.hidden = false; this.draw(); if (this.won) { G.toast('Flug gemeistert – genieß die Aussicht. Pause → Zurück zur Heimatwelt.'); return; } G.toast('Ringe, Laternen und ' + NAME.schaf + ' – alle, bevor die Zeit abläuft! Sprung halten: Turbo.', 'tip-flug'); }
  take(t, quiet) { t.done = true; if (t.k === 'lamp') { t.o.userData.glass.material.emissiveIntensity = 2.4; t.s.material = t.s.material.clone(); t.s.material.opacity = 1; t.s.scale.setScalar(7); return quiet || this.got(t); } t.o.visible = false; if (!quiet) this.got(t); }
  got(t) { const G = this.G, S = this.sets[t.k]; S.got++; G.sfx(t.k === 'ring' ? 'ring' : t.k === 'lamp' ? 'lampe' : 'puff'); G.fx.spark(t.p.x, t.p.y, t.p.z, COL[t.k], 22, 7); if (t.k === 'schaf') G.fx.dust(t.p.x, t.p.y - 0.5, t.p.z, 10, 1.6, '#ffffff');
    G.E.spill(t.p.x, t.p.y, t.p.z, t.k === 'ring' ? 2 : 5, 'fl-' + t.k + t.i);
    if (S.got >= S.n && !S.done) { S.done = true; this.left += 15; G.sfx('kristall'); G.ui.card('Alle ' + NAME[t.k] + '!', '+15 Sekunden', 2200); }
    this.draw(); if (Object.values(this.sets).every(s => s.done)) this.win(); }
  hitTarget(t) { if (!t.done && this.on) this.take(t); }
  async win() { const G = this.G, q = this.L.reward; this.on = false; this.won = true; this.pr.x.push('reward'); const best = this.L.time - this.left; SV.store(); G.sfx('sieg'); G.ui.card('Flug gemeistert!', 'Restzeit ' + Math.ceil(this.left) + ' s', 3000);
    if (!q) return; await new Promise(r => setTimeout(r, 1800)); if (G.L !== this.L) return; await G.fade(1); const p = G.E.pos(q.at), y = G.W.ground(p.x, p.z, 1e9); G.H.flying = false; G.H.place(p.x, y, p.z + 6, PI); G.C.snap(G.H); const c = this.rew = new Creature(q.m); c.g.position.set(p.x, y, p.z); this.lv.add(c.g); c.play('roar'); await G.fade(0);
    G.stats('drache'); G.mode = 'dlg'; await new Promise(r => G.ui.say([[q.n, q.say, '#ffd060']], r)); G.mode = 'play'; G.H.flying = true; G.H.pos.y += 12; G.toast('Pause → Zurück zur Heimatwelt, wenn du fertig bist.'); this.draw(); void best; }
  async lose() { const G = this.G; this.on = false; G.sfx('wahl'); G.ui.card('Zeit um!', 'Noch ein Versuch – deine Edelsteine bleiben', 2400); await new Promise(r => setTimeout(r, 1600)); await G.fade(1);
    for (const t of this.list) { t.done = false; t.o.visible = true; if (t.k === 'lamp') { t.o.userData.glass.material.emissiveIntensity = 0.15; t.s.material.opacity = 0.5; t.s.scale.setScalar(4); } } for (const k in this.sets) Object.assign(this.sets[k], { got: 0, done: false });
    const sp = this.L.spawn; G.H.place(sp[0], G.W.terrain(sp[0], sp[1]) + 14, sp[1], sp[2]); G.C.snap(G.H); this.left = this.L.time; this.draw(); await G.fade(0); this.on = true; }
  draw() { const h = this.hud; if (!h) return; h.innerHTML = `<b class="${this.left < 10 && this.on ? 'knapp' : ''}">${this.won ? '✓' : Math.ceil(this.left)}</b>` + ['ring', 'lamp', 'schaf'].map(k => `<span class="${this.sets[k].done ? 'voll' : ''}"><i style="--c:${COL[k]}"></i>${NAME[k]} ${this.sets[k].got}/${this.sets[k].n}</span>`).join(''); }
  update(dt) {
    const G = this.G, H = G.H, hp = H.pos, t = G.t; this.rew?.update(dt);
    for (const q of this.list) { if (q.k === 'schaf') { q.ph += dt; q.p.set(q.home.x + sin(q.ph * 0.4) * 6, q.home.y + sin(q.ph * 1.3) * 0.6, q.home.z + cos(q.ph * 0.4) * 6); q.o.rotation.y = q.ph * 0.4 + PI / 2; q.c.want = 0.4; q.c.update(dt); }
      else if (q.k === 'ring') q.o.children[0].rotation.z = t * 0.6; else q.o.rotation.z = sin(t * 1.4 + q.i) * 0.08;
      if (q.done || !this.on) continue; const d = V.subVectors(hp, q.p).length();
      if (q.k === 'ring' ? d < 3 : d < (q.k === 'schaf' ? 2.8 : 2.2)) this.take(q);
      else if (H.flame > 0 && q.k !== 'ring' && d < 8) { V.subVectors(q.p, H.mouth).normalize(); if (V.dot(H.headF) > 0.8) this.take(q); } }
    if (this.on) { const was = Math.ceil(this.left); this.left -= dt; if (Math.ceil(this.left) !== was) { this.draw(); if (this.left < 10 && this.left > 0) G.sfx('klick'); } if (this.left <= 0) { this.left = 0; this.lose(); } }
  }
  dispose() { for (const q of this.list) q.c?.dispose(); this.rew?.dispose(); this.g.removeFromParent(); if (this.hud) this.hud.hidden = true; }
}
