'use strict';
/* Bunte Insel – nützliche Accessoires 🎒: Zubehör aus dem Spielzeugladen, das man anzieht UND das etwas kann.
   👟 Flitzeschuhe (schneller laufen) · ☂️ Regenschirm (langsam herunterschweben) · 🔦 Taschenlampe (leuchtet nachts den Weg, Sterne funkeln heller)
   🧲 Sternen-Magnet (Sterne in der Nähe fliegen zu dir) · 🛟 Schwimmring (schneller schwimmen) · 🧭 Kompass (Pfeil über dem Kopf zeigt zum nächsten Stern).
   Alles hängt an save.equip[slot] wie das übrige Zubehör; die Teile werden an die aktuelle Figur gesteckt (auch nach jedem Umziehen). */
BI.ACC_SLOTS = ['shoes', 'umbrella', 'lamp', 'magnet', 'ring', 'compass'];
BI.createAcc = function (G) {
  const { scene, P, save } = G, T = THREE, X = {}, on = k => !!(save.equip && save.equip[k]);
  const M = c => new T.MeshLambertMaterial({ color: c }), parts = {};
  /* ---------- Modelle (einmal gebaut, an die Figur gehängt) ---------- */
  function umbrella() {
    const g = new T.Group(), cols = [0xff5a8a, 0xffd23f, 0x3fa0ff, 0x4cd07d];
    for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(.78, 4, 6, i * Math.PI / 4, Math.PI / 4, 0, Math.PI * .42), M(cols[i % 4])); m.material.side = T.DoubleSide; g.add(m); }
    const stick = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.5, 6), M(0x6b4423)); stick.position.y = -.68; g.add(stick);
    const knob = new T.Mesh(new T.SphereGeometry(.06, 8, 6), M(0xffffff)); knob.position.y = .78; g.add(knob);
    g.position.set(.46, 2.45, .05); g.rotation.z = -.12; return g;
  }
  function lamp() {
    const g = new T.Group(), body = new T.Mesh(new T.CylinderGeometry(.05, .06, .26, 10), M(0x3fa0ff)); body.rotation.x = Math.PI / 2; g.add(body);
    const head = new T.Mesh(new T.CylinderGeometry(.085, .06, .08, 12), M(0xffd23f)); head.rotation.x = Math.PI / 2; head.position.z = .16; g.add(head);
    const glow = new T.Mesh(new T.CircleGeometry(.075, 12), new T.MeshBasicMaterial({ color: 0xfff3b0 })); glow.position.z = .205; g.add(glow);
    g.position.set(0, -.5, .08); return g;
  }
  function magnet() {
    const g = new T.Group(), arc = new T.Mesh(new T.TorusGeometry(.13, .055, 8, 14, Math.PI), M(0xe0382b)); arc.rotation.z = Math.PI; g.add(arc);
    for (const s of [-1, 1]) { const tip = new T.Mesh(new T.CylinderGeometry(.055, .055, .09, 10), M(0xd8dde6)); tip.position.set(s * .13, .045, 0); g.add(tip); }
    g.position.set(0, 1.05, -.3); g.rotation.x = .2; return g;
  }
  function ring() {
    const g = new T.Group(); for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.TorusGeometry(.42, .11, 8, 6, Math.PI / 4), M(i % 2 ? 0xffffff : 0xff4d4d)); m.rotation.set(Math.PI / 2, 0, i * Math.PI / 4); g.add(m); }
    g.position.y = .82; return g;
  }
  function arrow() {
    const g = new T.Group(), m = new T.Mesh(new T.ConeGeometry(.14, .36, 10), new T.MeshBasicMaterial({ color: 0xffd23f })); m.rotation.x = Math.PI / 2; g.add(m);
    const tail = new T.Mesh(new T.CylinderGeometry(.045, .045, .22, 8), new T.MeshBasicMaterial({ color: 0xffb020 })); tail.rotation.x = Math.PI / 2; tail.position.z = -.24; g.add(tail);
    return g;
  }
  /* Lichtkegel der Taschenlampe: weicher, heller Fleck auf dem Boden (ohne echtes Licht → keine neuen Shader, schont das Handy) */
  const spotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,244,190,.95)'); gr.addColorStop(.6, 'rgba(255,236,160,.35)'); gr.addColorStop(1, 'rgba(255,236,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const spot = new T.Mesh(new T.PlaneGeometry(4.2, 5.6), new T.MeshBasicMaterial({ map: spotTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
  spot.rotation.x = -Math.PI / 2; spot.renderOrder = 2; spot.visible = false; scene.add(spot);
  const comp = arrow(); comp.visible = false; scene.add(comp);
  /* ---------- an die aktuelle Figur stecken ---------- */
  let ch = null, sig = '';
  function attach(char) {
    const s = BI.ACC_SLOTS.map(k => on(k) ? 1 : 0).join('');
    if (char === ch && s === sig) return; ch = char; sig = s;
    for (const k in parts) { const p = parts[k]; if (p.parent) p.parent.remove(p); }
    if (!char || (char.group.userData.opts || {}).buddy) return;
    const add = (k, make, par) => { const p = parts[k] || (parts[k] = make()); (par || char.group).add(p); };
    if (on('umbrella')) add('umbrella', umbrella);
    if (on('lamp') && char.armL) add('lamp', lamp, char.armL);
    if (on('magnet')) add('magnet', magnet);
    if (on('ring')) add('ring', ring);
  }
  /* ---------- Wirkung ---------- */
  X.speedMul = () => on('shoes') ? 1.25 : 1;
  X.swimMul = sw => sw && on('ring') ? (sw === 2 ? 1.9 : 1.3) : 1;
  X.magnetR = () => on('magnet') ? 7.5 : 0;
  X.glide = () => on('umbrella');
  X.lampOn = () => on('lamp') && G.night() > .4 && !P.veh;
  X.shoeColor = () => on('shoes') ? 0xff3d7f : null;
  X.update = function (dt, t, char) {
    attach(char); const walk = !P.veh;
    if (parts.umbrella && parts.umbrella.parent) parts.umbrella.rotation.z = -.12 + Math.sin(t * 2.2) * .04 + (P.vy < -1 ? .1 : 0);
    const L = X.lampOn(); spot.visible = L;
    if (L) { const f = Math.min(1, (G.night() - .4) * 2.5); spot.material.opacity = .55 * f; spot.position.set(P.x + Math.sin(P.h) * 3, (P.y || 0) + .06, P.z + Math.cos(P.h) * 3); spot.rotation.z = P.h; }
    const C = on('compass') && walk && G.stars; comp.visible = !!C;
    if (C) {
      let best = null, bd = 1e9; for (const s of G.stars) if (s.on) { const d = (s.x - P.x) ** 2 + (s.z - P.z) ** 2; if (d < bd) { bd = d; best = s; } }
      if (!best) comp.visible = false; else { comp.position.set(P.x, (P.y || 0) + (on('umbrella') ? 3.45 : 2.75) + Math.sin(t * 3) * .06, P.z); comp.rotation.y = Math.atan2(best.x - P.x, best.z - P.z); comp.scale.setScalar(bd < 9 ? .6 : 1); }
    }
    if (on('shoes') && P.running && P.y < .1 && Math.random() < dt * 14) G.fx.burst(P.x - Math.sin(P.h) * .3, .15, P.z - Math.cos(P.h) * .3, 1, [BI.C.pink, BI.C.gold], 1.5, .4, 22, 2);
  };
  /* Taschenlampe: Sterne vorn im Lichtkegel funkeln größer */
  X.starBoost = (s) => X.lampOn() && Math.hypot(s.x - P.x, s.z - P.z) < 16 ? 1.4 : 1;
  X.parts = parts; X.compass = comp; X.spot = spot;
  return X;
};
