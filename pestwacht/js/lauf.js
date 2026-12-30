/* Pestwacht · Zu Fuß: Bewohner mit Aufgaben, Spielfigur mit Kollision und Folgekamera (Maße in Metern). */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {}, L = PW.Lauf = { p: { x: 3, z: 20, yaw: 0, v: 0, clip: 'steh', t: 0, alt: null, altT: 0, k: 1 }, volk: [] };
  /* Kasten-Hindernisse in Rasterfächer sortieren */
  L.raster = function (hit) { const R = new Map(); hit.forEach(h => { const r = Math.hypot(h[2], h[3]) + .4; for (let i = Math.floor((h[0] - r) / 4); i <= Math.floor((h[0] + r) / 4); i++) for (let j = Math.floor((h[1] - r) / 4); j <= Math.floor((h[1] + r) / 4); j++) { const k = i * 1000 + j; (R.get(k) || R.set(k, []).get(k)).push(h); } }); L.R = R; };
  L.schieb = function (p, r) { for (let n = 0; n < 2; n++) { const l = L.R.get(Math.floor(p.x / 4) * 1000 + Math.floor(p.z / 4)); if (!l) return; for (const h of l) { const c = Math.cos(h[4]), s = Math.sin(h[4]), dx = p.x - h[0], dz = p.z - h[1], u = dx * c - dz * s, w = dx * s + dz * c, ex = h[2] + r - Math.abs(u), ez = h[3] + r - Math.abs(w); if (ex > 0 && ez > 0) { let a = 0, b = 0; if (ex < ez) a = ex * (u < 0 ? -1 : 1); else b = ez * (w < 0 ? -1 : 1); p.x += a * c + b * s; p.z += -a * s + b * c; } } } };
  L.frei = function (x, z, r) { const p = { x, z }; L.schieb(p, r); return Math.hypot(p.x - x, p.z - z) < .02; };

  /* Bewohner auf Plätze verteilen: jeder hat Figur, Ort, Tätigkeit */
  L.besetzen = function (O, S) {
    const V = L.volk = [], rnd = PW.makeRng('volk'); const add = (art, p, clip, o) => { V.push(Object.assign({ art, x: p[0], y: p[1] || 0, z: p[2], yaw: p[3] || 0, clip, t: rnd() * 9, s: .96 + rnd() * .09 }, o)); }; const ein = ['mann', 'frau', 'magd', 'alter'], tint = ['#ffffff', '#e8d8c8', '#c8d0d8', '#d8c8b0', '#c8c0b8'], wer = () => ({ tint: tint[Math.floor(rnd() * 5)] }), los = l => l[Math.floor(rnd() * l.length)];
    (O.bett || []).forEach((p, i) => add('krank', [p[0], .62, p[2] + .95 * 0, p[3]], 'liegen', { liegt: 1 })); (O.pflege || []).forEach((p, i) => { if (i % 2 === 0) add('heilerin', p, 'pflegen'); });
    (O.annahme || []).forEach(p => add('heilerin', p, 'reden')); (O.schlange || []).forEach((p, j) => { const n = j ? 4 : 8; for (let i = 0; i < n; i++) { const a = i * .92, bieg = Math.sin(i * .55) * .5; add(i % 3 === 1 ? los(ein) : 'krank', [p[0] + bieg, 0, p[2] + .3 + a, Math.PI + (rnd() - .5) * .5], i % 3 === 1 ? 'steh' : i % 4 === 2 ? 'steh' : 'husten', wer()); } });
    (O.amboss || []).forEach(p => { add('mann', p, 'haemmern', { schmied: 1 }); }); (O.saegen || []).forEach(p => add('mann', p, 'haemmern', wer())); (O.haendler || []).forEach((p, i) => add(i % 2 ? 'mann' : 'frau', p, 'reden', wer())); (O.kunde || []).forEach(p => add(los(ein), p, los(['reden', 'steh', 'steh']), wer())); (O.wasser || []).forEach(p => add('magd', p, 'pflegen', wer())); (O.ernte || []).forEach(p => add(los(ein), p, 'pflegen', wer())); (O.ruhe || []).forEach((p, i) => { if (i % 5 !== 3) add(los(ein), p, 'sitzen', wer()); }); (O.lager || []).forEach((p, i) => add(i % 3 ? los(ein) : 'krank', p, i % 3 ? 'reden' : 'husten', wer())); (O.wohnen || []).forEach((p, i) => { if (i % 2) add(los(ein), p, 'steh', wer()); }); (O.laden || []).forEach(p => add('mann', p, 'beugen', wer()));
    [[-2.6, 49.5], [2.6, 49.5]].forEach(p => add('wache', [p[0], 0, p[1], 0], 'steh')); for (let i = 0; i < 6; i++) add('wache', [-40 + i * 14 + (i > 2 ? 8 : 0), 4.25, 52.6, 0], 'steh');
    // Unterwegs: hin und her auf Gassen
    const wege = L.wege || []; for (let i = 0; i < wege.length; i++) { const w = wege[i], n = w.n || 3; for (let k = 0; k < n; k++) add(w.art || los(ein), [0, 0, 0], w.clip || (rnd() < .28 ? 'tragen' : 'gehen'), Object.assign({ weg: w.p, u: rnd() * 99, tempo: w.v || (w.clip === 'schleppen' ? .7 : 1.25) }, wer())); }
  };
  /* Bei Alarm eilen die Bewohner nach und nach in die Häuser; Wachen, Kranke und Pflegende bleiben */
  L.volkFrame = function (dt, Sch, lage) {
    const al = lage === 'alarm';
    for (const v of L.volk) {
      const wach = v.art === 'wache', bleibt = wach || v.liegt || v.clip === 'pflegen' && v.art === 'heilerin'; v.al = PW.clamp((v.al || 0) + (al ? dt : -dt), 0, 6); if (!bleibt && v.al > 1 + v.s * 97 % 4) continue; const eilt = al && !bleibt && !!v.weg;
      v.t += dt; if (v.weg) { const P = v.weg; let ges = 0; if (!P.l) { P.l = [0]; for (let i = 1; i < P.length; i++) P.l.push(P.l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); } ges = P.l[P.l.length - 1]; v.u += v.tempo * dt * (eilt ? 3 : 1); let u = v.u % (ges * 2), r = 1; if (u > ges) { u = ges * 2 - u; r = -1; } let i = 1; while (i < P.l.length - 1 && P.l[i] < u) i++; const f = (u - P.l[i - 1]) / Math.max(.01, P.l[i] - P.l[i - 1]), a = P[i - 1], b = P[i], dx = (b[0] - a[0]) * r, dz = (b[1] - a[1]) * r, l = Math.hypot(dx, dz) || 1, sp = .55; v.x = a[0] + (b[0] - a[0]) * f - dz / l * sp; v.z = a[1] + (b[1] - a[1]) * f + dx / l * sp; const y = Math.atan2(dx, dz); let d = y - v.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); v.yaw += d * Math.min(1, dt * 6); }
      Sch[v.art].put(v.x, v.y, v.z, v.yaw, v.s, eilt ? 'laufen' : wach && al ? 'wacht' : v.clip, v.t, v.tint);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
