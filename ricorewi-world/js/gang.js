/* RicoReWi World – Gang: Figuren mit Gewicht. Anlaufen und Bremsen mit Schwung, weiches Drehen, in Kurven hineinlegen, Stolpern an Wänden,
 *  Abfedern nach Stürzen, Ausrutschen. Passanten drehen sich weich statt ruckartig. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, hyp = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ang = d => Math.atan2(Math.sin(d), Math.cos(d)); let C, G, T, stR = 0, stT = 0, neig = 0, vor = 0, v0 = 0, ry0 = 0, sper = 0, an = false; const RU = [];
  /** Wunschtempo (wx, wz in m/s) → tatsächliches Tempo mit Schwung; liefert den Betrag. */
  function lauf(p, wx, wz, dt) {
    const v = p.lv || (p.lv = { x: 0, z: 0 }), w = hyp(wx, wz); if (p.rutsch > 0) { wx = wz = 0; } const gl = p.rutsch > 0 ? .7 : w < .1 ? 11 : v.x * wx + v.z * wz < -4 ? 6.5 : 9, k = 1 - Math.exp(-gl * dt); v.x += (wx - v.x) * k; v.z += (wz - v.z) * k; let s = hyp(v.x, v.z); if (w < .1 && s < .18 && !(p.rutsch > 0)) v.x = v.z = s = 0; return s;
  }
  /** Blickrichtung folgt der Laufrichtung, im Sprint träger */
  function dreh(p, ziel, v, dt) { const d = ang(ziel - p.ry); p.ry += d * (1 - Math.exp(-(v > 4.8 ? 8 : 12) * dt)); }
  /** nach Kollision: ist die Figur gegen etwas gerannt? */
  function stoss(p, soll, ist, dt) { if (sper > 0 || p.y > 2.8 || dt <= 0) return; if (soll > 5.4 * dt && ist < soll * .3) { sper = 1.6; stR = .5; stT = .55; p.lv.x *= -.35; p.lv.z *= -.35; G.shake = .06; C.sfx(140); if (Math.random() < .5) C.bubble(p, ['Autsch!', 'Uff.', 'Wer stellt hier eine Wand hin?', 'Aua, meine Würde.'][Math.random() * 4 | 0], 1.6); } else if (ist < soll * .5) { p.lv.x *= .8; p.lv.z *= .8; } }
  const fall = v => { if (v < -7) { stR = cl(-v * .045, .3, .6); stT = .5; } };
  /** jemanden ausrutschen lassen; o = { fig, pos, ry } */
  function rutsch(o, dx, dz) { if (!o || !o.fig || RU.some(q => q.o === o)) return false; RU.push({ o, t: 0, dx, dz, s: Math.random() < .5 ? 1 : -1 }); return true; }
  const kipp = t => t < .42 ? Math.sin(t / .42 * Math.PI / 2) : t < 1.9 ? 1 : t < 2.7 ? 1 - (t - 1.9) / .8 : 0;
  function nach(dt) {
    const p = G.player; if (!p || !p.fig || dt <= 0) return; sper -= dt; const r = p.fig.root, frei = !G.drive && !G.ride && !G.act && !p.pose && !p.seated && !p.swimming && !RW.Action.frozen && !RW.Kino.an && !G.up, v = p.lv ? hyp(p.lv.x, p.lv.z) : 0;
    if (G.drive || G.ride || G.busy && !(p.rutsch > 0)) { if (p.lv) p.lv.x = p.lv.z = 0; }
    if (frei) { const dr = ang(p.ry - ry0) / dt; neig += (cl(dr * v * -.0085, -.2, .2) - neig) * Math.min(1, dt * 9); vor += (cl((v - v0) / dt * .011, -.13, .13) + (v > 5 ? .07 : 0) - vor) * Math.min(1, dt * 8); let st = 0; if (stT > 0) { stT -= dt; st = Math.sin(cl(stT / .55, 0, 1) * Math.PI) * stR; } r.rotation.order = 'YXZ'; let rx = vor + st, y = 0; if (p.rutsch > 0) { const t = 2.7 - p.rutsch; p.rutsch -= dt; const k = kipp(t); rx = -k * 1.5; y = k * .14 + (t < .42 ? Math.sin(t / .42 * Math.PI) * .35 : 0); } r.rotation.x = rx; r.rotation.z = neig; if (y) r.position.y += y; an = true; } else if (an) { an = false; neig = vor = stT = 0; p.rutsch = 0; if (!RW.Action.frozen) { r.rotation.x = 0; r.rotation.z = 0; } }
    v0 = v; ry0 = p.ry;
    const a = G.area, q = p.pos; if (a && a.npcs && !RW.Kino.an) for (const n of a.npcs) { const f = n.fig; if (!f || n.down || n.pose || !f.people || !n.pos || hyp(n.pos.x - q.x, n.pos.z - q.z) > 30) { if (n) n.rg = null; continue; } const R = f.root; if (n.rg == null || Math.abs(ang(R.rotation.y - n.ry)) > .002) { n.rg = R.rotation.y; continue; } n.rg += ang(n.ry - n.rg) * (1 - Math.exp(-9 * dt)); R.rotation.y = n.rg; }
    for (let i = RU.length - 1; i >= 0; i--) { const u = RU[i], o = u.o, R = o.fig.root; u.t += dt; const k = kipp(u.t); if (o.stopp) o.stopp(); else { o.stop = .3; o.wait = Math.max(o.wait || 0, .3); if (o.kind === 'cop' || o.kind === 'gang') o.stun = .3; } if (u.t < 1.1 && o.pos && !o.p0) { const g = 3.2 * (1 - u.t / 1.1) * dt; o.pos.x += u.dx * g; o.pos.z += u.dz * g; C.collide(a, o.pos, .35); R.position.x = o.pos.x; R.position.z = o.pos.z; } R.rotation.order = 'YXZ'; R.rotation.x = -k * 1.5; R.position.y = (o.pos.y || 0) + (o.p0 ? A0(o) : 0) + k * .14 + (u.t < .42 ? Math.sin(u.t / .42 * Math.PI) * .4 : 0); if (u.t > 2.7 || o.down || !R.parent) { if (!o.down) R.rotation.x = 0; RU.splice(i, 1); } }
  }
  const A0 = o => G.areas.city.groundAt(o.pos.x, o.pos.z);
  RW.Gang = { init(ctx) { C = ctx; G = C.G; T = root.THREE; void T; }, lauf, dreh, stoss, fall, rutsch, nach, RU };
})(typeof window !== 'undefined' ? window : globalThis);
