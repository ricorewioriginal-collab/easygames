/* RicoReWi World – Randale: rote Fässer und Hydranten zum Zerlegen, dazu ein Chaos-Zähler. Wer Unfug an Unfug reiht, bekommt mehr Punkte
 *  und am Ende Funken. Nur im Action-Modus (ab 18). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, hyp = Math.hypot; let C, T, E, G, S, A, fm, hm, el, Z = null, M4; const F = [], H = [], EX = [];
  const FO = [[44, 12], [46, -14], [-44, 14], [-46, -12], [14, 44], [-16, 45], [20, -45], [-60, 44], [66, 60], [66, 104], [68, 128], [22, 151], [84, 151], [124, 151], [40, 183], [88, 183], [150, 96], [-90, -100], [-120, -122], [-160, -100], [-110, -150], [-230, -122]], HO = [[41.4, 24], [-41.4, -22], [24, 41.4], [-26, 41.4], [26, -41.4], [54, 66], [54, 112], [30, 137.6], [90, 137.6], [40, 196.4], [100, 196.4], [135, 80], [135, 120], [-89, -90], [-140, -117]];
  function build(a) {
    A = a; const B = RW.Bau; M4 = new T.Matrix4(); const g = new T.CylinderGeometry(.33, .33, .95, 18); g.translate(0, .475, 0); const t = E.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#b3211c'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8b92a'; c.fillRect(0, h * .36, w, h * .28); c.fillStyle = '#1b1b1e'; c.font = '800 30px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [.25, .75]) c.fillText('FEUER', w * x, h * .5); c.fillStyle = 'rgba(0,0,0,.35)'; for (const y of [.04, .33, .66, .95]) c.fillRect(0, h * y, w, 4); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(60,24,10,' + Math.random() * .4 + ')'; c.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 9, 2 + Math.random() * 6); } });
    fm = new T.InstancedMesh(g, new T.MeshStandardMaterial({ map: t, roughness: .5, metalness: .35 }), FO.length); hm = new T.InstancedMesh(RW.Bau.merge([new T.CylinderGeometry(.2, .24, .1, 14).translate(0, .05, 0), new T.CylinderGeometry(.14, .16, .6, 14).translate(0, .38, 0), new T.SphereGeometry(.15, 14, 8).translate(0, .69, 0), new T.CylinderGeometry(.05, .05, .1, 8).translate(0, .86, 0), new T.CylinderGeometry(.075, .075, .46, 10).rotateZ(Math.PI / 2).translate(0, .5, 0)]), B.mat('#c8322a', { roughness: .4, metalness: .3 }), HO.length);
    for (const m of [fm, hm]) { m.castShadow = E.q > 0; m.frustumCulled = false; a.group.add(m); }
    FO.forEach((q, i) => { const p = RW.Welt.free(q[0], q[1], .6); F.push({ x: p.x, z: p.z, da: true, i }); }); HO.forEach((q, i) => { const p = RW.Welt.free(q[0], q[1], .4); H.push({ x: p.x, z: p.z, da: true, i, t: 0 }); }); F.forEach(o => { o.c = RW.Bau.rect(o.x, o.z, .6, .6, { h: 1, nocam: true }); a.colliders.push(o.c); setz(fm, o); }); H.forEach(o => setz(hm, o));
  }
  function setz(m, o) { M4.makeTranslation(o.x, o.da ? 0 : -9, o.z); m.setMatrixAt(o.i, M4); m.instanceMatrix.needsUpdate = true; if (o.c) { const k = A.colliders.indexOf(o.c); if (o.da && k < 0) A.colliders.push(o.c); if (!o.da && k >= 0) A.colliders.splice(k, 1); } }
  function fass(o, mine) { if (!o.da) return; o.da = false; o.t = 70; setz(fm, o); EX.push({ x: o.x, z: o.z, t: .12 + Math.random() * .12, mine }); }
  function hydrant(o) { if (!o.da) return; o.da = false; o.t = 40; o.w = 16; setz(hm, o); C.sfx(180); RW.Wucht.truemmer(o.x, o.z, 4); plus(80, 'Hydrant'); }
  /** Schuss prüfen: test(x, y, z, radius, höhe, was) aus action.js */
  function ziele(test) { for (const o of F) if (o.da) test(o.x, 0, o.z, .5, 1.6, { fass: o }); for (const o of H) if (o.da) test(o.x, 0, o.z, .4, 1.6, { hyd: o }); }
  function treffer(w) { if (w.fass) fass(w.fass, true); else if (w.hyd) hydrant(w.hyd); }
  function druck(x, z, r, mine) { if (G.area !== A) return; for (const o of F) if (o.da && hyp(o.x - x, o.z - z) < r) fass(o, mine); for (const o of H) if (o.da && hyp(o.x - x, o.z - z) < r * .7) hydrant(o); if (mine && r > 2) plus(150, 'Explosion'); }
  // ---------------------------------------------------------------- Chaos-Zähler
  function plus(n, was) { if (!C || !RW.Action.on() || !G.started) return; if (!Z) Z = { p: 0, m: 0, t: 0 }; Z.m = Math.min(10, Z.m + 1); Z.p += n * Z.m; Z.t = 7; el.hidden = false; el.innerHTML = '<b>' + Z.p.toLocaleString('de-DE') + '</b><em>× ' + Z.m + '</em><small>' + was + '</small><i><u></u></i>'; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  function ende() { const p = Z.p, neu = p > (S.randale | 0); Z = null; el.hidden = true; if (neu) S.randale = p; if (p >= 600) C.spark(Math.min(25, 2 + p / 700 | 0), 'Chaos: ' + p.toLocaleString('de-DE') + ' Punkte' + (neu ? ' – dein Rekord!' : '')); else if (neu) C.save(); }
  let ft = 0; function tick(dt) {
    if (!A || !G.player) return; if (Z) { Z.t -= dt; const u = el.querySelector('u'); if (u) u.style.width = Math.max(0, Z.t / 7 * 100) + '%'; if (Z.t <= 0 || RW.Action.state.dead) ende(); } if (G.area !== A) return;
    for (let i = EX.length - 1; i >= 0; i--) if ((EX[i].t -= dt) <= 0) { const q = EX.splice(i, 1)[0]; RW.Action.boom(q.x, .5, q.z, 6.5, q.mine); }
    const p = G.player.pos, d = G.drive, v = d ? Math.abs(d.v || 0) : 0; if (d && !d.air && v > 5) { for (const o of H) if (o.da && hyp(o.x - d.pos.x, o.z - d.pos.z) < 1.7) hydrant(o); if (RW.Action.on()) for (const o of F) if (o.da && hyp(o.x - d.pos.x, o.z - d.pos.z) < 2.1) fass(o, true); }
    ft -= dt; const takt = ft <= 0; if (takt) ft = .07; for (const o of H) if (o.w > 0) { o.w -= dt; if (takt && hyp(o.x - p.x, o.z - p.z) < 55) RW.Action.burst(o.x, .3, o.z, E.handy ? 7 : 14, '#cfe8f4', 1.5, { size: .34, life: 1.1, grav: 11, up: 8.5, op: .55 }); if (hyp(o.x - p.x, o.z - p.z) < 1 && !G.drive && o.w > 1 && G.player.vy <= 0) { G.player.vy = 9; G.player.y += .1; G.player.jumping = true; C.sfx(240); } }
    for (const l of [F, H]) for (const o of l) if (!o.da && (o.t -= dt) <= 0 && hyp(o.x - p.x, o.z - p.z) > 30) { o.da = true; setz(l === F ? fm : hm, o); }
  }
  RW.Randale = { build, tick, ziele, treffer, druck, plus, F, H, get z() { return Z; }, init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; S = C.S; el = document.createElement('div'); el.id = 'chaos'; el.hidden = true; document.body.appendChild(el); } };
})(typeof window !== 'undefined' ? window : globalThis);
