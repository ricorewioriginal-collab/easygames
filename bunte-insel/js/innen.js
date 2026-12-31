'use strict';
/* Bunte Insel – Innenräume 🚪 (Open-World-Prinzip): Gebäude in allen Welten sind betretbar und haben Inhalte.
   Jedes Gebäude hat eine Tür (BI.addDoor). An der Tür: „Hineingehen“ → ein eigener kleiner Innenraum (wird erst beim ersten Betreten gebaut, liegt weit draußen im Meer)
   mit Möbeln, Bewohner zum Reden und Dingen zum Mitmachen: Bett (ausruhen), Tisch (Snack), Bücherregal (Wissen), Schatztruhe (⭐ + Futter), je nach Gebäude Laden (einkaufen),
   Schmiede (hämmern), Fernrohr, Kristallkugel, Kamin, Höhle (Abstieg ins Mini-Spiel) … Alles läuft über W.dyn-freie Kollisionsboxen und eigene Wand-Flächen,
   die man nur von innen sieht (Puppenstuben-Ansicht, Kamera sieht nie eine Wand von außen). */
BI.DOORS = BI.DOORS || [];
/* spec: { x, z, h (Blickrichtung beim Rauskommen, Winkel), kind, name, isle } – (x,z) = Platz VOR der Tür */
BI.addDoor = function (d) { d.id = BI.DOORS.length; d.name = d.name || 'Haus'; BI.DOORS.push(d); return d; };
/* Tür-Helfer für Inseln mit lokalem Koordinatensystem at(a,b): door = Tür-Platz, from = Gebäudemitte → Blickrichtung weg vom Gebäude */
BI.doorAt = function (I, a, b, fa, fb, kind, name, isle) { const p = I.at(a, b), f = I.at(fa, fb); return BI.addDoor({ x: p.x, z: p.z, h: Math.atan2(p.x - f.x, p.z - f.z), kind, name, isle }); };
/* Tür-Helfer mit Weltkoordinaten: Gebäudemitte + Radius, Tür zeigt zu (tx,tz) */
BI.doorToward = function (cx, cz, r, tx, tz, kind, name, isle) { const dx = tx - cx, dz = tz - cz, l = Math.hypot(dx, dz) || 1; return BI.addDoor({ x: cx + dx / l * (r + 1.3), z: cz + dz / l * (r + 1.3), h: Math.atan2(dx, dz), kind, name, isle }); };
BI.INNEN_X = 3000; BI.INNEN_Z = 3000;
/* Tür an einem massiven Gebäude finden: vom Mittelpunkt (cx,cz) in Richtung (dx,dz) laufen, bis man aus der Kollision heraus ist; dort steht die Tür.
   Probiert 8 Richtungen (die gewünschte zuerst). Hohle/begehbare Gebäude (Mitte frei) bekommen keine Tür. */
BI.doorScan = function (W, cx, cz, dx, dz, kind, name, isle) {
  const a0 = Math.atan2(dx, dz);
  for (const da of [0, .785, -.785, 1.571, -1.571, 2.356, -2.356, 3.14]) {
    const g = a0 + da, ex = Math.sin(g), ez = Math.cos(g); let seen = false;
    for (let t = 0; t <= 14; t += .25) { const x = cx + ex * t, z = cz + ez * t; if (!W.free(x, z, .35)) seen = true; else if (seen) { const q = t + .8, X = cx + ex * q, Z = cz + ez * q; if (W.free(X, Z, .6) && BI.DOORS.every(o => Math.hypot(o.x - X, o.z - Z) > 2.6)) return BI.addDoor({ x: X, z: Z, h: g, kind, name, isle }); break; } }
  }
  return null;
};
/* Alle massiven Gebäude der Welten bekommen eine Tür (Open-World-Prinzip) – nach dem Bau aller Inseln aufrufen */
BI.registerDoors = function (W) {
  const lo = (I, a, b, da, db, kind, name, isle) => { const c = I.at(a, b), t = I.at(a + da, b + db); return BI.doorScan(W, c.x, c.z, t.x - c.x, t.z - c.z, kind, name, isle || I.id); };
  const wo = (x, z, kind, name, isle, tx, tz) => BI.doorScan(W, x, z, (tx == null ? 0 : tx) - x, (tz == null ? 0 : tz) - z, kind, name, isle);
  const R = BI.RAETSEL, S = BI.SCHLUESSEL, M = BI.MAERCHEN, Q = BI.SCHWAMM, B = BI.BADE;
  if (R) {
    for (const [a, b] of [[-58, -22], [-58, 22], [-44, -24], [-44, 24], [-30, -22], [-30, 22]]) lo(R, a, b, 0, b < 0 ? 1 : -1, 'haus', b > 0 && a === -30 ? 'Gasthaus' : 'Dorfhaus', 'raetsel');
    lo(R, -20, -36, 0, 1, 'schmiede', 'Schmiede', 'raetsel');
    const q = R.at(-40, 47), f = R.at(-40, 52); R.hoehleDoor = BI.addDoor({ x: q.x, z: q.z, h: Math.atan2(q.x - f.x, q.z - f.z), kind: 'hoehle', name: 'Uralte Höhle', isle: 'raetsel' });
  }
  if (S) {
    [[16, -50], [24, -50], [44, -50], [16, -18], [48, -34]].forEach(([a, b], i) => lo(S, a, b, -1, 0, 'haus', 'Haus ' + (i + 1), 'schluessel'));
    lo(S, 34, -44, 0, 1, 'turm', 'Uhrturm', 'schluessel'); lo(S, -56, 18, 1, 0, 'huette', 'Strandhütte', 'schluessel'); lo(S, 58, 14, -1, 0, 'schloss', 'Kristall-Burg', 'schluessel');
    [[0, 0], [8, 3], [-7, 5], [3, -9], [-4, -8]].forEach(([da, db], i) => lo(S, -42 + da, -46 + db, 0, 1, 'pilz', 'Pilzhaus ' + (i + 1), 'schluessel'));
  }
  if (BI.WUNSCH) { const Wn = BI.WUNSCH, h = Wn.P.hut; lo(Wn, h[0], h[1], -1, 0, 'huette', 'Strandhütte (Wunsch-Insel)', 'wunsch');
    /* Tor am Ende der geheimen Schlucht: erst nach dem Rätsel (save.wunsch.cave) begehbar – dahinter die Lichtgrotte */
    const dr = Wn.P.door, q = Wn.at(dr[0] - 3.6, dr[1]), f = Wn.at(dr[0], dr[1]); Wn.lichtDoor = BI.addDoor({ x: q.x, z: q.z, h: Math.atan2(q.x - f.x, q.z - f.z), kind: 'grotte', name: 'Lichtgrotte', isle: 'wunsch', nomark: true, gate: sv => !!(sv.wunsch && sv.wunsch.cave) }); }
  if (BI.TASCHI) { const T = BI.TASCHI; lo(T, -38, 28, 0, -1, 'labor', 'Labor von Professor Ulme', 'taschi'); lo(T, -38, -28, 0, 1, 'heil', 'Taschi-Heilhaus', 'taschi'); { const fd = lo(T, -16, -30, 0, 1, 'laden', 'Taschi-Fangladen', 'taschi'); if (fd) fd.tshop = true; } }
  if (M) { lo(M, 66, -16, -1, 0, 'huette', 'Strandhütte', 'maerchen'); [[5, -33], [19, -33], [5, -41], [19, -41]].forEach(([a, b], i) => lo(M, a, b, 0, 1, 'zelt', ['Wahrsager-Zelt', 'Teppich-Zelt', 'Gewürz-Zelt', 'Lampen-Zelt'][i], 'maerchen')); }
  if (Q) { lo(Q, 14, -32, 0, 1, 'frucht', 'Ananas-Haus', 'schwamm'); lo(Q, 26, -32, 0, 1, 'stein', 'Stein-Haus', 'schwamm'); lo(Q, 38, -32, 0, 1, 'kopf', 'Steinkopf-Haus', 'schwamm'); lo(Q, -14, 34, 0, -1, 'eimer', 'Eimerchen', 'schwamm'); lo(Q, -44, 34, 0, -1, 'held', 'Heldenheim', 'schwamm'); lo(Q, -56, -20, 1, 0, 'huette', 'Strandhütte', 'schwamm'); }
  if (B) { const t = B.at(194, -5.5), k = B.at(184, 12); BI.doorScan(W, t.x, t.z, -B.ux, -B.uz, 'turm', 'Bademeister-Turm', 'bade'); BI.doorScan(W, k.x, k.z, -B.ux, -B.uz, 'laden', 'Eis-Kiosk', 'bade'); }
  for (const h of (BI.ZOTIK && BI.ZOTIK.houses) || []) wo(h.x, h.z, h.kind, h.name, 'zotik', h.tx, h.tz); if (BI.ZOTIK && BI.ZOTIK.turm) wo(BI.ZOTIK.turm.x, BI.ZOTIK.turm.z, 'turm', 'Mondturm', 'zotik', BI.ZOTIK.turm.x, BI.ZOTIK.turm.z + 20);
  wo(181, -179, 'haus', 'Bauhaus', 'bauland', 0, -150); wo(207, -148, 'huette', 'Bauhütte', 'bauland', 0, -150); wo(207, -174, 'werkstatt', 'Werkstatt-Haus', 'bauland', 0, -150);
  wo(246, 8, 'laden', 'Park-Büro', 'park', 200, 0); wo(-266, -162, 'haus', 'Hafenhaus', 'dampf', -230, -150); wo(-301, -135, 'kapitaen', 'Kapitänshaus', 'dampf', -270, -150); wo(240, 184, 'turm', 'Funkturm', 'radio', 200, 170);
  wo(-66, 60, 'turm', 'Wasserturm', 'insel', 0, 0); wo(162, -28, 'haus', 'Ferienhaus', 'insel', 100, 0); wo(-165, -11, 'huette', 'Bauernhütte', 'insel', -100, 0);
  /* Schlösser, Türme und Schiffe. Die Nummer einer Tür steht im Spielstand: neue Türen immer hier unten anhängen!
     lt = Tür an einer festen Stelle: (a,b) Platz vor der Tür, (da,db) Blickrichtung hinaus, y Höhe, tor = großes Portal statt Haustür */
  const lt = (I, a, b, da, db, kind, name, isle, o) => { const c = I.at(a, b), t = I.at(a + da, b + db); return BI.addDoor(Object.assign({ x: c.x, z: c.z, h: Math.atan2(t.x - c.x, t.z - c.z), kind, name, isle }, o)); };
  if (M) { lt(M, 38, -9.7, 0, 1, 'schloss', 'Schloss Sternenglanz', 'maerchen', { tor: 'gold' }); lt(M, -10, -34.8, 0, 1, 'eispalast', 'Eispalast Frostgipfel', 'maerchen', { tor: 'eis' }); lt(M, -10, 33.8, 0, -1, 'felsburg', 'Königsfels', 'maerchen', { tor: 'fels' });
    lt(M, -53.2, -43.6, 1, 0, 'schiff', 'Salzige Möwe', 'maerchen', { y: 2.4 }); lt(M, 27.1, -30, -1, 0, 'baumhaus', 'Baumhaus Nimmerland', 'maerchen', { y: 4.5 }); }
  if (R) { lt(R, 2.9, -8.6, -1, 0, 'pruefturm', 'Kammern des Prüfungsturms', 'raetsel', { y: 0, tor: 'fels' }); lt(R, -8.6, 0, -1, 0, 'himmelsschloss', 'Himmelsfestung', 'raetsel', { y: 72, tor: 'gold' }); }
  if (S) { lt(S, 58.4, -38, -1, 0, 'zauberturm', 'Schleier-Turm', 'schluessel', { y: 6.3 }); lo(S, 6, 44, -1, 0, 'raumschiff', 'Sternenschiff', 'schluessel'); }
  if (BI.HUEPF && W.spots.huepfCastle) { const c = W.spots.huepfCastle; BI.addDoor({ x: c.x, z: c.z0 + 1.7, h: 0, kind: 'felsburg', name: 'Burg Felsenstein', isle: 'huepf', tor: 'fels' }); }
  if (BI.DRACHEN) BI.addDoor({ x: BI.DRACHEN.x + 24, z: BI.DRACHEN.z + 17, h: Math.atan2(-24, -17), kind: 'drachenburg', name: 'Drachenburg', isle: 'drachen', tor: 'fels', burg: 1 });
  if (BI.ZOTIK) BI.addDoor({ x: BI.ZOTIK.x - 38 * BI.ZOTIK.S, z: BI.ZOTIK.z - 42 * BI.ZOTIK.S, h: Math.atan2(38, 42), kind: 'himmelsschloss', name: 'Schloss am Himmel über Lunaris', isle: 'zotik', tor: 'licht' });
  BI.doorToward(-160, -36, 3.3, 0, 0, 'leuchtturm', 'Leuchtturm', 'insel'); wo(0, -326, 'uhrturm', 'Stadt-Uhrturm', 'city', 0, -300);
  for (const [x, z, w, d, k, n] of [[-34, -327, 14, 9, 'hochhaus', 'Büro-Hochhaus'], [-12, -330, 12, 9, 'bank', 'Tresorraum der Bank'], [14, -329, 14, 10, 'hotel', 'Hotelzimmer'], [36, -326, 12, 9, 'kaufhaus', 'Kaufhaus, 1. Etage']]) BI.addDoor({ x: x + w / 2 - 2.2, z: z - d / 2 + 1.7, h: 0, kind: k, name: n, isle: 'city', lift: 1 });
};

/* Türmatten und goldene Türrahmen (sichtbar, damit Kinder die Tür finden) – nach dem Bau aller Inseln aufrufen */
BI.buildDoorMarks = function (c) {
  const { st, lamp, W } = c; W.doors = BI.DOORS;
  for (const d of BI.DOORS) {
    if (d.nomark) continue; /* eigenes Tor in der Welt (z. B. Lichtgrotte) */
    const Y = d.y || 0, nx = Math.sin(d.h), nz = Math.cos(d.h), tx = nz, tz = -nx, wx = d.x - nx * .85, wz = d.z - nz * .85, col = [0x8a4a2a, 0x3a6ad8, 0xc23a3a, 0x2f9a5a][d.id % 4];
    st.disc(d.x, d.z, 1.1, Y + .05, 0xffd23f, 16); st.disc(d.x, d.z, .75, Y + .06, 0xfff0a0, 16);
    const at = (s, n) => [wx + nx * n + tx * s, wz + nz * n + tz * s], bx = (s, y, n, w, h, dd, c) => { const p = at(s, n); st.box(p[0], Y + y, p[1], w, h, dd, c, d.h); }, gl = (s, y, n, r, c) => { const p = at(s, n); lamp.sph(p[0], Y + y, p[1], r, c, 1); };
    if (d.tor) { /* großes Portal: Säulen, Treppe, Rundbogen aus Steinen, zweiflüglige Tür mit Beschlägen, Laternen */
      const [A1, A2, T1, GO, LI] = { gold: [0xfff0fa, 0xe8b0cc, 0x8a3a6a, 0xffd23f, 0xfff3b0], eis: [0xe0f6ff, 0x9ad8f8, 0x4a9ad8, 0xffffff, 0xbfeaff], fels: [0xb8a88e, 0x8a7a66, 0x6a4024, 0xd8a848, 0xffb45a], licht: [0xd8ccff, 0x9a86e8, 0x4a3a9a, 0xffe27a, 0xbfa8ff] }[d.tor];
      for (let k = 0; k < 3; k++) bx(0, 0, .75 - k * .3, 5.6 - k * .5, .1 + k * .09, .5, k % 2 ? A2 : A1);
      for (const sd of [-1, 1]) { const p = at(sd * 2, .1); st.box(p[0], Y, p[1], 1.05, .5, 1.05, A2, d.h); st.cyl(p[0], Y + .5, p[1], .36, .42, 3.3, A1, 14); st.box(p[0], Y + 3.8, p[1], 1, .32, 1, A2, d.h); st.sph(p[0], Y + 4.5, p[1], .4, GO, 1); const q = at(sd * 2, .75); st.box(q[0], Y + 2.5, q[1], .08, .08, .5, 0x4a4038, d.h); gl(sd * 2, 2.3, .95, .2, LI); }
      for (let k = 0; k <= 8; k++) { const g = Math.PI * k / 8, p = at(Math.cos(g) * 1.62, .1); st.box(p[0], Y + 2.5 + Math.sin(g) * 1.62 - .26, p[1], .6, .52, .62, k % 2 ? A2 : A1, d.h, 0, 0); }
      bx(0, 0, -.06, 3.2, 2.7, .24, 0x2a1a24); { const p = at(0, -.06); st.cyl(p[0], Y + 2.6, p[1], 1.5, 1.5, .24, 0x2a1a24, 20, d.h, Math.PI / 2); }
      for (const sd of [-1, 1]) { bx(sd * .72, .28, .12, 1.36, 2.5, .14, T1); for (const y of [.75, 1.75, 2.45]) bx(sd * .72, y, .2, 1.3, .1, .06, GO); { const p = at(sd * .2, .28); st.sph(p[0], Y + 1.45, p[1], .11, GO, 1); } bx(sd * .72, 2.78, .1, 1.1, .5, .12, T1); }
      gl(0, 3.35, .3, .26, LI);
      if (d.burg) for (const sd of [-1, 1]) { const p = at(sd * 4.6, -1.6); st.cyl(p[0], Y, p[1], 1.9, 2.2, 8, 0x8d97b5, 14); st.cyl(p[0], Y + 8, p[1], 2.3, 2, .7, 0x6a7396, 14); st.cone(p[0], Y + 8.7, p[1], 2.5, 3.6, 0xc23a4a, 14); W.addCircle(p[0], p[1], 2.2, false, 9); for (const y of [3, 5.8]) { const q = at(sd * 4.6, .35); lamp.box(q[0], Y + y, q[1], .5, 1, .14, 0xffd070, d.h); } }
      if (d.burg) { bx(0, 0, -2.6, 8, 6.4, 3.6, 0x9aa4c2); for (let k = -3; k <= 3; k++) bx(k * 1.2, 6.4, -1, .7, .7, .5, 0x6a7396); for (let k = -3; k <= 3; k++) { const p = at(k * 1.2, -2.6); W.addCircle(p[0], p[1], 1.7, false, 7); } }
      if (d.tor === 'licht') { const p = at(0, -1.7); st.sph(p[0], Y, p[1], 3.4, 0x8a7ac0, 1, 1, .4, .6); for (let k = 0; k < 10; k++) gl(Math.sin(k * 2.1) * 2.6, 3.6 + k * .7, -.6, .13, [0xfff3b0, 0xbfa8ff][k % 2]); W.addCircle(p[0], p[1], 1.2, false, 5); }
      continue;
    }
    if (d.lift) { bx(0, 0, 0, 2.5, 3, .2, 0x8a94a4); for (const sd of [-1, 1]) bx(sd * .5, .05, .1, .96, 2.5, .08, 0xd6dee8); bx(0, 2.62, .12, 1.5, .24, .06, 0x2a3040); gl(0, 2.74, .18, .07, 0x7aff9a); bx(1.42, 1.2, .08, .24, .4, .06, 0x3a4250); gl(1.42, 1.45, .13, .05, 0xffd060); continue; }
    /* sichtbare Haustür an der Wand (Rahmen, Tür, Kassetten, Knauf, Fenster, Laternen, Stufe) – Wand liegt ca. .85 hinter dem Türplatz */
    bx(0, 0, 0, 2.3, 3.1, .22, 0xf6e6c8); bx(0, 3.1, .04, 2.6, .2, .4, 0xe0c898); bx(0, 0, .06, 1.8, 2.7, .2, col); for (const sd of [-1, 1]) for (const [y, h] of [[.3, .85]]) bx(sd * .4, y, .16, .56, h, .05, col + 0x0c0c0c); bx(0, 1.35, .16, 1.24, 1.1, .05, 0xf6e6c8); { const p = at(0, .19); lamp.box(p[0], Y + 1.42, p[1], 1.08, .96, .04, 0xffe9b0, d.h); } bx(0, 1.42, .22, .07, .96, .03, 0xf6e6c8); bx(0, 1.86, .22, 1.08, .07, .03, 0xf6e6c8);
    { const p = at(.7, .24); st.sph(p[0], Y + 1.2, p[1], .09, 0xffd23f, 1); } for (const sd of [-1, 1]) { bx(sd * 1.5, 2.3, .16, .08, .08, .34, 0x4a4038); bx(sd * 1.5, 2.72, .34, .34, .08, .34, 0x4a4038); gl(sd * 1.5, 2.52, .34, .17, 0xfff3b0); }
    bx(0, 0, .5, 2.2, .14, .7, 0xb8b0a0);
  }
};

BI.createInnen = function (G) {
  const { scene, W, A, fx, P, say, save, persist } = G, K = { inside: null, panel: null }, TAU = Math.PI * 2, XI = BI.INNEN_X, ZI = BI.INNEN_Z;
  const S = () => { const s = save.innen || (save.innen = {}); s.v = s.v || {}; s.c = s.c || {}; s.o = s.o || {}; s.f = s.f || {}; s.p = s.p || {}; s.m = s.m || {}; return s; };
  const note = (f, d, ty, v, del) => { try { A.note && A.note(f, d, ty, v, del || 0); } catch (e) { } };
  const earn = id => G.earn && G.earn(id), stars = n => G.addStars(n), nr = (o, r) => o && Math.hypot(P.x - o.x, P.z - o.z) < r;
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const rooms = new Map(); /* id → Raum */
  const KIND = {
    haus: { w: 10, d: 9, wall: [0xf6e6c8, 0xe8d0b0, 0xd8e8d0, 0xf0d8e0], floor: [0xc89a5a, 0xb88a4a], title: '🏠' }, labor: { w: 11, d: 9, wall: [0xd8e8f0, 0xd8f0e0], floor: [0x9aa8b8], title: '🧪' }, kapitaen: { w: 10, d: 9, wall: [0xe8d8b8, 0xc8b090], floor: [0x8a5a3a], title: '⚓' }, werkstatt: { w: 10, d: 8, wall: [0xd0d8e0, 0xaeb8c4], floor: [0x888c94], title: '🛠️' }, huette: { w: 8.4, d: 7.4, wall: [0xc8a070, 0xb89060], floor: [0x9a6a3a], title: '🛖' },
    laden: { w: 11, d: 8, wall: [0xfff0c8, 0xd8f0e8], floor: [0xd0c8b0], title: '🛍️' }, schmiede: { w: 10, d: 8, wall: [0x9a9aa8, 0xb0a898], floor: [0x6a6a78], title: '⚒️' },
    turm: { w: 8.6, d: 8.2, wall: [0xc8c8d8, 0xd8c8c0], floor: [0xa8a8b8], title: '🗼' }, zelt: { w: 8.4, d: 7.4, wall: [0xff9ac0, 0xffb04a, 0x9a7af0], floor: [0xc84a6a], title: '⛺' },
    schloss: { w: 48, d: 38, wall: [0xe8d8f0, 0xc8d0f0], floor: [0xd8c8e8], title: '🏰' }, hoehle: { w: 10, d: 9, wall: [0x4a4658, 0x3a3648], floor: [0x6a6070], title: '🕳️' }, grotte: { w: 9, d: 8, wall: [0x3a2e6a, 0x2e2858], floor: [0x4a3e78], title: '🌠' },
    pilz: { w: 8.4, d: 7.4, wall: [0xfff0d8, 0xffe0e8], floor: [0xf0c898], title: '🍄' }, frucht: { w: 10, d: 9, wall: [0xffe8a0, 0xffd080], floor: [0xd8a050], title: '🍍' },
    stein: { w: 8.4, d: 7.4, wall: [0xe8b0c0, 0xd89aaa], floor: [0xb88a7a], title: '🪨' }, kopf: { w: 9, d: 8, wall: [0x9ab8b0, 0x8aa8a0], floor: [0x6a8a80], title: '🗿' },
    heil: { w: 12, d: 9, wall: [0xffd6e0, 0xfff0f4], floor: [0xf6e8ec], title: '💖' },
    eimer: { w: 9, d: 8, wall: [0xaab4c4, 0x8a96a8], floor: [0x6a7686], title: '🪣' }, held: { w: 10, d: 9, wall: [0xe8f0fa, 0xd0e0f8], floor: [0x6a8ad8], title: '🦸' }
  };
  const NAMEN = [['Oma Berta', ['Komm rein, ich habe Kekse gebacken! 🍪', 'Hier ist es immer gemütlich.']], ['Opa Fritz', ['Setz dich doch! Ich erzähle dir von früher.', 'Früher gab es hier nur Wiese – heute gibt es Abenteuer! 🌍']], ['Lotta', ['Das ist mein Zimmer! Schau, mein Bett ist ganz weich. 🛏️', 'Spielst du mit mir?']], ['Bruno', ['Brumm! Willkommen in meinem Haus!', 'Im Regal stehen spannende Bücher. 📚']], ['Mia', ['Hallo! Hast du die Truhe gesehen? Da ist bestimmt etwas Schönes drin! 🎁', 'Ich sammle Muscheln.']], ['Tilo', ['Pssst, hier drin ist es schön ruhig. 🤫', 'Wenn du Hunger hast: Auf dem Tisch liegt ein Snack!']], ['Frieda', ['Ich putze jeden Tag! Und trotzdem wird es wieder bunt. 🧹', 'Besuch mich gern wieder!']], ['Jonas', ['Cool, dass du da bist! 😎', 'Hier drin ist mein Geheimversteck.']]];
  const TIPPS = ['📚 Auf der Wald-Insel hilft dein Kapselmonster beim Kämpfen.', '📚 In jeder Welt gibt es Schätze – schau in Häuser, Truhen und Höhlen!', '📚 Mit Sternen ⭐ kaufst du im Spielzeugladen tolle Sachen.', '📚 Im Meer kannst du schwimmen – überall am Strand!', '📚 Wenn du essen gehst, kannst du dir Burger für den Wald einpacken.', '📚 Freunde können mit dem Handy dein Controller sein – am Fernseher!', '📚 Rätsel-Insel: Bomben, Bogen und Haken lösen die Rätsel im Turm.', '📚 Das Märchenland hat einen Umzug – lauf mit!'];
  const SHOP = [['apple', '🍎', 'Apfel', 1], ['cookie', '🍪', 'Keks', 1], ['juice', '🧃', 'Saft', 1], ['cakeslice', '🍰', 'Kuchenstück', 2]];
  /* Passende Einrichtung je Gebäude: Bewohner, Bücher-Tipps und ein besonderes Ding zum Mitmachen gehören zur Welt und zum Namen des Hauses */
  const ISLE_TIPS = {
    raetsel: ['📚 Im Prüfungsturm helfen Bomben, Bogen und Enterhaken – jedes Werkzeug öffnet neue Wege.', '📚 Kapsli wird stärker, wenn du es fütterst. Es hilft dir auf der Wald-Insel!', '📚 In der Uralten Höhle wartet jedes Mal ein neues Stockwerk.'],
    schluessel: ['📚 Fünf Schlüssellöcher warten im Schlüsselreich – jedes braucht eine andere Aufgabe.', '📚 Mit dem Lichtschlüssel vertreibst du die Dunkelwichtel. Sammle die Herz-Kristalle 💎!', '📚 Am Uhrturm gibt es Meersalz-Eis – lecker!'],
    schwamm: ['📚 In der Knusper-Krabbe kannst du Burger essen – oder selbst am Grill braten! 🍔', '📚 Mit dem Kescher fängst du Quallen. Aber sanft! 🪼', '📚 Das Wannen-Mobil kann man fahren – es parkt danach von allein.'],
    zotik: ['📚 Lunaris ist das Dorf am Mondblick. Sammle Splitter: 10 Splitter = 1 ⭐.', '📚 Am Weltentor-Platz führen sechs Tore zu anderen Welten – und ein großes Tor ins Zotik-Spiel.', '📚 Das Mondtor öffnet sich nur bei Vollmond 🌕. Moosling Felli ist Zotiks Seelenbegleiter. 🌱'],
    bauland: ['📚 Im Bauland baust du eigene Häuser aus Blöcken. 🧱', '📚 Erst ein Boden, dann Wände, dann ein Dach – so steht dein Haus stabil!', '📚 Mit Farbe 🎨 sieht jedes Haus anders aus.'],
    dampf: ['📚 Der Dampfer fährt zu anderen Häfen – steig einfach ein! 🚢', '📚 Am Kai liegen Kisten und Fässer. Was da wohl drin ist?'],
    maerchen: ['📚 Im Märchenland gibt es einen Umzug – lauf mit! 🎠', '📚 Auf dem Basar gibt es Teppiche, Gewürze und Wunderlampen.'],
    taschi: ['📚 Das Portal in der Arena führt ins Taschi-Spiel. 🌀', '📚 Professor Ulme hat das Portal gebaut, damit die Taschis mehr Platz haben.'],
    bade: ['📚 Beim Baden immer in der Nähe des Bademeisters bleiben! 🛟', '📚 Am Eis-Kiosk gibt es kühles Eis. 🍦'],
    radio: ['📚 Auf der Radio-Insel kannst du Sender hören und selbst Musik machen. 📻'],
    park: ['📚 Im Freizeitpark gibt es Karussell, Riesenrad und mehr. 🎡']
  };
  const THEME = {
    gast: { npc: ['Wirtin Grete', ['Herzlich willkommen im Gasthaus! Setz dich, die Suppe ist gleich fertig. 🍲', 'Abenteurer erzählen hier von der Titanen-Festung am Himmel … gruselig!']], side: 'fass', north: 'kamin' },
    dorf: { npc: ['Bauer Korbin', ['Willkommen in unserem Dorf! Warst du schon im Prüfungsturm? 🗿', 'Kapsli mag Futter – je mehr, desto stärker wird es!']], side: 'waffen', north: 'kamin' },
    schl: { npc: ['Schlüsselhüterin Ina', ['Psst … an meinem Brett hängen alle Schlüsselsorten des Reiches! 🗝️', 'Der Lichtschlüssel ist der wichtigste von allen. ✨']], side: 'schluesselbrett' },
    strand: { npc: ['Strandwart Kalle', ['Moin! Hier riecht es nach Meer und Sonnencreme. 🌊', 'Am Strand findest du die schönsten Muscheln.']], side: 'surf', floor: 0xe8d4a0 },
    pilz: { npc: ['Pilzwichtel Pino', ['Hallo, Großer! In meinem Pilzhaus ist alles ein bisschen kleiner. 🍄', 'Meine Glitzersporen machen gute Laune!']], side: 'pilzlampe' },
    ananas: { npc: ['Schwammi', ['Hallo Nachbar! Willkommen in meinem Fruchthaus! 🍍', 'Schneckerich wartet schon auf Streicheleinheiten. 🐌']], side: 'schnecke', north: 'bullauge' },
    stein: { npc: ['Sternchen', ['Hä? Ach, Besuch! Willkommen unter meinem Stein. ⭐', 'Ich mache gerade gar nichts. Darin bin ich der Beste!']], side: 'sand', floor: 0xe8c890 },
    kopf: { npc: ['Tadeus Tintenfuß', ['Bitte leise, ich übe Klarinette. 🎵', 'Kunst braucht Ruhe … und ein bisschen Applaus.']], side: 'musik' },
    eimer: { npc: ['Winzling Plankto', ['Mwahaha! Willkommen im Eimerchen! 🪣', 'Eines Tages finde ich das Geheimrezept … ganz bestimmt!']] },
    held: { npc: ['Meeresmann', ['Willkommen im Heldenheim, junger Held! 🦸', 'Ein echter Held hilft immer seinen Freunden.']] },
    mond: { npc: ['Lyra', ['Willkommen in Lunaris! Hier leuchten die Kristalle in der Nacht. 🌙', 'Hast du schon Splitter gesammelt? Zehn Stück geben einen Stern!']], side: 'kristall', north: 'sterne', wall: [0x3a3a7a, 0x4a3a8a], floor: [0x2a2a5a] },
    bau: { npc: ['Baumeisterin Bea', ['Hallo, Baumeister! Hier plane ich die schönsten Häuser. 🏗️', 'Im Bauland darfst du selbst bauen – Block für Block!']], side: 'kloetze', north: 'plan' },
    hafen: { npc: ['Fischer Hein', ['Ahoi! Heute habe ich drei Fische gefangen – und einen alten Stiefel. 🎣', 'Der Dampfer bringt dich zu anderen Häfen. 🚢']], side: 'netz' },
    ferien: { npc: ['Urlauberin Uta', ['Endlich Ferien! Gleich geht es an den Strand. 🏖️', 'Ich habe viel zu viel eingepackt …']], side: 'koffer' },
    bauer: { npc: ['Bäuerin Frida', ['Willkommen auf dem Hof! Die Kühe geben heute ganz frische Milch. 🐄', 'Auf dem Feld wachsen Möhren und Kürbisse.']], side: 'heu' },
    uhr: { npc: ['Uhrmacher Tick', ['Tick-tack! In meinem Turm läuft jede Uhr ganz genau. 🕰️', 'Oben vom Turm sieht man die ganze Dämmerstadt.']], north: 'uhr' },
    funk: { npc: ['Funkerin Fee', ['Hier ist der Funkturm! Ich spiele Musik für alle Inseln. 📻', 'Möchtest du einen Gruß über Funk schicken?']], north: 'funk' },
    wasser: { npc: ['Brunnenmeister Udo', ['Im Wasserturm wird das Wasser für die ganze Insel gespeichert. 💧', 'Ohne Wasser keine Blumen, kein Saft und kein Planschbecken!']], north: 'tank' },
    bademeister: { npc: ['Bademeisterin Lena', ['Ich passe auf, dass beim Baden alles gut geht. 🛟', 'Nach dem Schwimmen gibt es ein Eis!']], north: 'ring' },
    eis: { npc: ['Eismann Enzo', ['Ciao! Heute gibt es Erdbeere, Vanille und Schoko! 🍦']], shop: [['icecream', '🍦', 'Eis', 2], ['juice', '🧃', 'Saft', 1], ['cookie', '🍪', 'Waffel-Keks', 1]] },
    park: { npc: ['Parkchefin Paula', ['Willkommen im Park-Büro! Von hier aus laufen alle Karussells. 🎡', 'Mit Sternen kannst du hier Leckereien für den Park kaufen.']], shop: [['cookie', '🍪', 'Keks', 1], ['juice', '🧃', 'Saft', 1], ['icecream', '🍦', 'Eis', 2]] },
    teppich: { npc: ['Teppichhändler Aram', ['Meine Teppiche sind die weichsten im ganzen Märchenland! 🧞', 'Einer davon kann sogar fliegen … pssst!']], center: 'teppich' },
    gewuerz: { npc: ['Gewürzhändlerin Safi', ['Riech mal! Zimt, Kurkuma und Paprika. 🌶️', 'Ein bisschen Gewürz macht jede Suppe lecker.']], center: 'gewuerz' },
    grotte: { npc: ['Lichtfee Luma', ['Psst … du hast das Tor geöffnet! Hier schläft das warme Licht der Wunsch-Insel. 🌠', 'Das Licht hat dir den Wunschschlüssel geschenkt. Berühr es ruhig – es kitzelt ein bisschen!']] },
    lampen: { npc: ['Lampenmeister Omar', ['So viele Lampen – und eine davon ist eine Wunderlampe! 🪔', 'Reib vorsichtig daran …']], center: 'lampe' }
  };
  const themeOf = d => { const n = d.name || '', i = d.isle, k = d.kind;
    if (/Gasthaus/.test(n)) return 'gast'; if (i === 'raetsel' && k === 'haus') return 'dorf'; if (/^Haus \d/.test(n)) return 'schl'; if (/Strandhütte/.test(n)) return 'strand'; if (/Pilzhaus/.test(n)) return 'pilz';
    if (k === 'frucht') return 'ananas'; if (k === 'stein') return 'stein'; if (k === 'kopf') return 'kopf'; if (k === 'eimer') return 'eimer'; if (k === 'held') return 'held';
    if (i === 'zotik') return 'mond'; if (i === 'bauland' && k !== 'werkstatt') return 'bau'; if (/Hafenhaus/.test(n)) return 'hafen'; if (/Ferienhaus/.test(n)) return 'ferien'; if (/Bauernhütte/.test(n)) return 'bauer';
    if (/Uhrturm/.test(n)) return 'uhr'; if (/Funkturm/.test(n)) return 'funk'; if (/Wasserturm/.test(n)) return 'wasser'; if (/Bademeister/.test(n)) return 'bademeister'; if (/Eis-Kiosk/.test(n)) return 'eis'; if (/Park-Büro/.test(n)) return 'park';
    if (/Teppich/.test(n)) return 'teppich'; if (/Gewürz/.test(n)) return 'gewuerz'; if (/Lampen/.test(n)) return 'lampen'; if (k === 'grotte') return 'grotte'; return ''; };
  /* Mitmach-Dinge: Text-Reihe, Effekt-Farben, Klang und einmal pro Haus ein kleines Geschenk */
  const FUN = {
    fass: { label: ['🍺', 'Apfelsaft zapfen'], txt: ['🧃 Gluck-gluck … frischer Apfelsaft aus dem Fass!'], gift: ['juice', '🧃 Saft'], col: [[1, .8, .3]], snd: 'pop' },
    waffen: { label: ['🛡️', 'Schild ansehen'], txt: ['🛡️ Ein altes Schild der Uralten. Darauf ist der Prüfungsturm abgebildet!', '⚔️ Hier hängt ein Übungsschwert. In der Schmiede wird es noch stärker!'], col: [[.8, .85, 1]] },
    schluesselbrett: { label: ['🗝️', 'Schlüsselbrett ansehen'], txt: ['🗝️ Ein goldener, ein roter, ein blauer, ein grüner und ein lila Schlüssel – wie die fünf Schlüssellöcher des Reiches!', '✨ Der Lichtschlüssel fehlt am Brett – den trägst du ja schon!'], col: [[1, .9, .3], [.6, .8, 1]], snd: 'chime' },
    surf: { label: ['🐚', 'Muscheln sortieren'], txt: ['🐚 Eine rosa Muschel, eine gestreifte, eine riesige! Halt sie ans Ohr: Rauscht das Meer?', '🏄 Das Surfbrett ist noch nass – Kalle war heute schon auf den Wellen!'], gift: ['apple', '🍎 Apfel'], col: [[1, .7, .8], [1, 1, 1]], snd: 'chime' },
    pilzlampe: { label: ['✨', 'Glitzersporen pusten'], txt: ['✨ Pfffft! Glitzersporen fliegen durchs ganze Zimmer!', '🍄 Die Pilzlampe leuchtet jetzt in Regenbogenfarben!'], col: [[1, .5, .8], [.6, 1, .6], [1, 1, .5]], snd: 'chime' },
    schnecke: { label: ['🐌', 'Schneckerich streicheln'], txt: ['🐌 Miau! Schneckerich schnurrt ganz zufrieden.', '🐌 Schneckerich schlängelt einmal im Kreis – er freut sich!'], col: [[1, .6, .8], [1, 1, 1]], snd: 'pop' },
    sand: { label: ['😴', 'Im Sand dösen'], txt: ['😴 Du kuschelst dich in den warmen Sand. Sternchen schnarcht schon … Chrrr.', '⭐ Sternchen murmelt im Schlaf: „Noch fünf Minuten …“'], col: [[1, .9, .6]] },
    musik: { label: ['🎵', 'Klarinette spielen'], txt: ['🎵 Düüü-düdü-dööö! Tadeus hält sich die Ohren zu … aber er lächelt!', '🎶 Schon besser! Tadeus klatscht dreimal.'], col: [[.7, .6, 1], [1, 1, 1]], snd: 'notes' },
    kristall: { label: ['💎', 'Kristall leuchten lassen'], txt: ['💎 Der Kristall leuchtet hell auf – wie ein kleiner Mond!', '🌙 Im Licht siehst du die Sternbilder von Lunaris an der Wand.'], gift: ['cookie', '🍪 Mondkeks'], col: [[.6, .8, 1], [.9, .7, 1]], snd: 'chime' },
    sterne: { label: ['🌌', 'Sternkarte ansehen'], txt: ['🌌 Auf der Sternkarte ist das Luftschiff Nautilux eingezeichnet!'], col: [[.7, .8, 1]] },
    kloetze: { label: ['🧱', 'Klötze stapeln'], txt: ['🧱 Rot auf Blau auf Gelb – dein Turm steht! Bea klatscht.', '🧱 Huch, umgefallen! Nochmal, diesmal breiter unten.'], col: [[1, .4, .3], [.3, .6, 1], [1, .9, .3]], snd: 'pop' },
    plan: { label: ['📐', 'Bauplan ansehen'], txt: ['📐 Auf dem Bauplan steht ein Haus mit Turm, Rutsche und Pool. Toll!'], col: [[.6, .8, 1]] },
    netz: { label: ['🎣', 'Angelgeschichte hören'], txt: ['🎣 Hein erzählt: „Einmal hab ich einen Fisch so groß wie ein Boot gesehen!“', '🐟 „Der Trick beim Angeln? Geduld … und ein leckerer Wurm.“'], gift: ['apple', '🍎 Apfel'], col: [[.5, .8, 1]] },
    koffer: { label: ['🧳', 'Koffer auspacken'], txt: ['🧳 Badehose, Sonnenhut, Schwimmflügel – und ein Gummi-Entchen! 🦆', '🕶️ Ganz unten liegt eine Sonnenbrille. Cool!'], gift: ['icecream', '🍦 Eis'], col: [[1, .85, .3], [.4, .8, 1]], snd: 'pop' },
    heu: { label: ['🥛', 'Milch zapfen'], txt: ['🥛 Frische Milch von der Kuh Berta – mmmh!', '🌾 Im Heu raschelt es … nur eine kleine Maus. 🐭'], gift: ['juice', '🥛 Milch'], col: [[1, 1, 1], [1, .9, .5]], snd: 'pop' },
    uhr: { label: ['🔔', 'Glocke läuten'], txt: ['🔔 Dong! Dong! Dong! Die ganze Dämmerstadt hört die Glocke.'], col: [[1, .85, .3]], snd: 'bell' },
    funk: { label: ['🎙️', 'Gruß über Funk senden'], txt: ['🎙️ „Hallo an alle Inseln! Hier spricht ein Held!“ – rauscht es aus allen Radios.', '📻 Die Funkerin spielt dein Lieblingslied für alle Inseln!'], col: [[.4, 1, .6]], snd: 'notes' },
    tank: { label: ['🚰', 'Wasserhahn aufdrehen'], txt: ['💧 Pschhh! Kühles Wasser – du füllst deine Flasche auf.'], col: [[.4, .7, 1], [1, 1, 1]], snd: 'pop' },
    ring: { label: ['🛟', 'Rettungsring ansehen'], txt: ['🛟 Der Rettungsring ist für Notfälle. Immer da schwimmen, wo jemand aufpasst!'], col: [[1, .4, .3], [1, 1, 1]] },
    teppich: { label: ['🧞', 'Auf den Teppich setzen'], txt: ['🧞 Der Teppich hebt kurz ab – huiii! – und landet wieder sanft.', '🧞 Aram lacht: „Für weite Flüge musst du noch üben!“'], col: [[1, .3, .4], [1, .85, .3]], snd: 'chime' },
    gewuerz: { label: ['🌶️', 'Gewürze schnuppern'], txt: ['🌶️ Hatschi! Der Pfeffer kitzelt in der Nase.', '🟡 Kurkuma duftet warm und färbt alles gelb.'], col: [[1, .5, .2], [1, .85, .2]], snd: 'pop' },
    licht: { label: ['🌟', 'Warmes Licht berühren'], txt: ['🌟 Das Licht wird warm und hell – es summt ganz leise ein Wunschlied.', '✨ Kleine Lichtfunken tanzen um dich herum. Du fühlst dich mutig!'], gift: ['cookie', '⭐ Sternkeks'], col: [[1, .9, .5], [1, 1, 1]], snd: 'chime' },
    lampe: { label: ['🪔', 'Wunderlampe reiben'], txt: ['🪔 Puff! Ein kleiner Lampengeist erscheint: „Dein Wunsch: ein Stern!“', '🪔 Der Lampengeist zwinkert: „Ein Wunsch pro Tag reicht!“'], gift: ['cookie', '⭐ Glücks-Keks'], col: [[.6, .5, 1], [1, .85, .3]], snd: 'chime' }
  };
  const FUN2 = {
    spiegel: { txt: ['🪞 Spieglein, Spieglein: Du siehst heute richtig super aus!', '🪞 Du schneidest eine Grimasse. Dein Spiegelbild macht mit!'], col: [[.8, .95, 1]], snd: 'chime' }, giessen: { txt: ['🪴 Die Pflanze streckt ihre Blätter. Sie wächst ein kleines Stück!', '💧 Genug Wasser für heute. Danke, sagt die Pflanze.'], col: [[.4, .7, 1], [.5, 1, .5]], snd: 'pop' }, uhrauf: { txt: ['🕰️ Tick, tack! Die Standuhr läuft wieder ganz genau.'], col: [[1, .85, .4]], snd: 'bell' }, vitrine: { txt: ['🔎 Hinter dem Glas: ein goldener Kelch, ein Zauberkristall und eine sehr alte Muschel.', '🔎 Auf dem Schild steht: „Bitte nur mit den Augen anfassen.“'], col: [[1, .9, .5]] }, bad: { txt: ['🛁 Blubb! Der Schaum steht dir bis zur Nase. Das Entchen quakt.', '🫧 Seifenblasen steigen bis an die Decke!'], col: [[1, 1, 1], [.7, .9, 1]], snd: 'pop' }, klo: { txt: ['🚽 Wuuusch! Und danach Hände waschen nicht vergessen. 🧼'], col: [[.5, .8, 1]], snd: 'pop' },
    ritter: { txt: ['⚔️ Klapper, klapper! Hat die Rüstung gerade genickt?', '🛡️ Von innen ruft es ganz leise: „Hallihallo!“ Oder war das ein Echo?'], col: [[.8, .85, 1]], snd: 'bell' }, planeten: { txt: ['🪐 Die Planeten kreisen um die kleine Sonne. Der blaue ist am schnellsten!', '☀️ Die Erde braucht 365 Tage für eine Runde um die Sonne.'], col: [[1, .85, .4], [.5, .7, 1]], snd: 'chime' }, steuer: { txt: ['🧭 Hart Steuerbord! Du drehst das Steuerrad und hörst die Möwen.', '⚓ Links heißt auf dem Schiff Backbord, rechts heißt Steuerbord.'], col: [[.5, .8, 1]], snd: 'pop' }, globus: { txt: ['🌍 Du drehst den Globus. Dein Finger landet auf einer kleinen bunten Insel!', '🌊 Fast drei Viertel der Erde sind mit Wasser bedeckt.'], col: [[.4, .8, 1], [.5, 1, .5]], snd: 'chime' }, muenze: { txt: ['⛲ Plitsch! Deine Münze funkelt am Grund. Wünsch dir etwas!', '⛲ Das Wasser glitzert. Dein Wunsch ist unterwegs.'], col: [[.6, .9, 1], [1, .9, .4]], snd: 'chime' },
    harfe: { txt: ['🎶 Pling, plang! Die Harfe klingt wie Regentropfen im Sonnenschein.'], col: [[1, .85, .4], [1, 1, 1]], snd: 'chime' }, schatz: { txt: ['💎 So viel Gold! Du tauchst die Hände in den Münzberg. Klimper, klimper.', '👑 Zwischen den Münzen liegt eine kleine Krone. Sie passt genau!'], gift: ['cakeslice', '🍰 Kuchenstück'], col: [[1, .85, .3], [1, 1, 1]], snd: 'chime' }, zauber: { txt: ['📖 Das Buch schwebt! „Ein Zauberer lernt jeden Tag etwas Neues“, steht darin.', '✨ „Abrakadabra“ heißt der erste Zauberspruch. Kleine Funken fliegen hoch!'], col: [[.7, .5, 1], [1, 1, 1]], snd: 'chime' }, fische: { txt: ['🐠 Blubb! Alle Fische schwimmen zu dir. Der orange ist am hungrigsten.', '🐟 Fische schlafen mit offenen Augen. Wusstest du das?'], col: [[.4, .8, 1], [1, .6, .3]], snd: 'pop' }, kuh: { txt: ['🐄 Muh! Die Kuh Berta stupst dich mit der Nase an.', '🥛 Eine Kuh gibt am Tag etwa 25 Liter Milch.'], gift: ['juice', '🥛 Milch'], col: [[1, 1, 1]], snd: 'pop' }, pferd: { txt: ['🐴 Hopp, hopp! Du galoppierst einmal rund um die Welt.', '🤠 Hüa! Das Schaukelpferd wiehert fröhlich.'], col: [[1, .7, .4]], snd: 'pop' },
    zahnrad: { txt: ['⚙️ Ein Tropfen Öl, und alle Zahnräder laufen ganz leise.', '⚙️ Dreht sich ein Zahnrad rechts herum, dreht sich das nächste links herum.'], col: [[1, .8, .4]], snd: 'pop' }, blumen: { txt: ['🌷 Mmh! Es duftet nach Frühling und ein bisschen nach Honig.', '🐝 Eine kleine Biene summt vorbei und winkt.'], col: [[1, .6, .8], [1, .9, .4]], snd: 'chime' }, eis: { txt: ['❄️ Brrr! Die Eisfigur glitzert, wenn du sie berührst.', '⛄ Sie schmilzt nie, denn hier ist es immer genau richtig kalt.'], col: [[.7, .9, 1], [1, 1, 1]], snd: 'chime' }, ei: { txt: ['🥚 Das Drachenei ist warm und wackelt. Da klopft jemand von innen!', '🐉 Pst … der kleine Drache träumt vom Fliegen.'], gift: ['cookie', '🍪 Keks'], col: [[1, .7, .4], [1, 1, 1]], snd: 'pop' }, leuchten: { txt: ['💡 Der Lichtstrahl dreht sich über das Meer. Alle Schiffe finden nach Hause!'], col: [[1, 1, .7], [1, .9, .4]], snd: 'bell' }
  };
  const sprite = (txt, y, w, x, z) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d'); let f = 50; c.font = 'bold ' + f + 'px Fredoka, system-ui, sans-serif'; const mw = c.measureText(txt).width; if (mw > 480) { f = Math.floor(f * 480 / mw); c.font = 'bold ' + f + 'px Fredoka, system-ui, sans-serif'; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = 'rgba(40,24,60,.85)'; c.strokeText(txt, 256, 48); c.fillStyle = '#ffe9a0'; c.fillText(txt, 256, 48); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: BI.labelTexture(cv), transparent: true, depthWrite: false, fog: false })); sp.scale.set(w, w * 96 / 512, 1); sp.position.set(x, y, z); return sp; };
  /* ---------- Raum bauen (Grundrisse, Möbel, Licht: js/stuben.js) ---------- */
  const stuben = BI.createStuben({ scene, W }), spiele = BI.createRaumspiele({ A, fx, P, say, setStick: G.setStick, updateButtons: G.updateButtons }); K.stuben = stuben; K.spiele = spiele;
  const NTIP = ['🔎 In jedem Gebäude sind Funkelsterne versteckt. Finde sie alle!'], funkMat = new THREE.MeshBasicMaterial({ color: 0xffe36a, fog: false }), funkGeo = (() => { const g = new THREE.OctahedronGeometry(.2, 0); g.scale(.7, 1.1, .7); return g; })();
  const TALK2 = { labor: ['Professor Ulme', ['Willkommen in meinem Labor! Hier untersuche ich die bunten Inselpflanzen. 🧪', 'Am Labortisch darfst du selbst Tränke mischen!']], kapitaen: ['Kapitänin Mira', ['Willkommen an Bord! Die Karte zeigt alle Inseln, die ich schon besucht habe. 🗺️', 'Durch das Fernrohr kannst du nach neuen Abenteuern Ausschau halten. 🔭']], werkstatt: ['Tüftler Ben', ['Hier repariere ich Fahrzeuge und baue neue Spielsachen. 🛠️', 'Am Werktisch darfst du mir beim Hämmern helfen! 🔨']], heil: ['Schwester Hanna', ['Willkommen im Heilhaus! Die Taschis sind in ihre eigene Welt gezogen – hinter dem Portal in der Arena. 💖', 'Ruh dich ruhig aus, bevor du hindurchgehst!']] };
  /* Bewohner der Schlösser und besonderen Gebäude: [Name, Sprüche, Aussehen, Zimmer] – der erste steht im Hauptraum */
  K.leute = BI.INNEN_LEUTE || {};
  function build(d, fl) {
    const th = themeOf(d), TH = THEME[th] || {}, i = d.id * 10 + (fl || 0), R = stuben.build(d, th, fl || 0, XI + (i % 9) * 90, ZI + Math.floor(i / 9) * 80, id => !!S().c[id]);
    R.shop = TH.shop; const [nm, lines] = NAMEN[(d.id * 3 + (d.name.length | 0)) % NAMEN.length], L = K.leute[d.name] || K.leute[d.kind];
    R.res = L ? L[0] : TH.npc || TALK2[d.kind] || [d.kind === 'laden' ? 'Verkäufer ' + nm.split(' ')[0] : nm, lines]; R.folk = [];
    const rm = n => R.rooms.find(r => r.t === n); if (fl) { R.res = null; } const more = (L || []).filter(q => (fl ? rm(q[3]) : q !== L[0] && rm(q[3])));
    for (const q of more) { const r = rm(q[3]), s = R.freeSpot(r, r.cx + 1.2, r.cz + .6, .5); r.occ.push([s.x - .5, s.z - .5, s.x + .5, s.z + .5]); R.folk.push({ res: q, at: [s.x, s.z, 0] }); }
    if (d.tshop) { const r = R.main, w = R.items.find(q => q.type === 'chest') || R.items[0]; R.items.push({ type: 'tshop', x: r.x0 + 1.4, z: r.cz, r: 1.8, label: ['🔴', 'Andenken-Regal ansehen'] }); }
    /* Funkelsterne: drei je Gebäude, fünf im Schloss, über alle Zimmer und Stockwerke verteilt */
    const nF = K.funkN(d), q = BI.rng(d.id * 97 + 3); R.funk = [];
    for (let k = 0; k < nF; k++) { const f = Math.floor(q() * R.floors), ri = q(), ax = q(), az = q(); if (f !== R.fl) continue; const r = R.rooms[Math.floor(ri * R.rooms.length)], s = R.freeSpot(r, r.x0 + .8 + ax * (r.w - 1.6), r.z0 + 1 + az * (r.d - 1.8), .35), m = new THREE.Mesh(funkGeo, funkMat); m.position.set(s.x, .75, s.z); m.visible = !(S().f[d.id] || []).includes(k); R.grp.add(m); R.funk.push({ k, x: s.x, z: s.z, m }); }
    const T = { schloss: '🏰', eispalast: '❄️', felsburg: '🦁', himmelsschloss: '☁️', pruefturm: '🗿', zauberturm: '🗼', drachenburg: '🐉', schiff: '🏴‍☠️', leuchtturm: '💡', restaurant: '🍔', raumschiff: '🚀', kaufhaus: '🏬', uhrturm: '🕰️', kuppel: '🌳', hochhaus: '🏢', hotel: '🏨', bank: '🏦', disco: '🪩', baumhaus: '🌳', stall: '🐄', felsenburg: '🪨' }, r0 = R.main; R.grp.add(sprite((T[d.kind] || (KIND[d.kind] || {}).title || '🏠') + ' ' + d.name, R.H + .35, Math.min(6, 3 + d.name.length * .16), r0.cx, r0.z0 + .35));
    R.grp.visible = false; return R;
  }
  const BIG = BI.INNEN_GROSS; K.funkN = d => BIG.includes(d.kind) ? 5 : 3;
  const folkRef = { arr: null };
  K.people = function (folk) { folkRef.arr = folk; };
  const LOOKS = [{ shirt: 0xe8453c, pants: 0x4a3a2a, hair: 0x6a4a2a, skin: 0xf6d2b0 }, { shirt: 0x3a8ae8, pants: 0xf4f4ff, hair: 0xf4d060, skin: 0xd8a070, dress: true }, { shirt: 0x4cd07d, pants: 0x3a4a6a, hair: 0x2a2a2a, skin: 0x8a5a33 }, { shirt: 0xb48aff, pants: 0xffffff, hair: 0xe8e8e8, skin: 0xf6d2b0, style: 'long', dress: true }];
  function person(R, res, a, i) {
    const look = res[2] || LOOKS[(R.d.id + i) % 4], c = BI.makeChar(Object.assign({ hat: R.d.kind === 'laden' ? 'chef' : 'none', style: look.style || 'short', scale: .95 }, look));
    c.group.position.set(a[0], 0, a[1]); c.group.rotation.y = a[2]; scene.add(c.group); c.group.visible = false; const n = { c, x: a[0], z: a[1], h: a[2], h0: a[2], p: { name: res[0], lines: res[1], i: 0 }, wait: 0, hop: 0, kid: !!(look.scale && look.scale < .8), fixed: true, indoor: R.d.id }; if (folkRef.arr) folkRef.arr.push(n); R.people.push(n); R.solids.push(W.addCircle(a[0], a[1], .5, false, 1.8)); return n;
  }
  function spawnResident(R) { R.people = []; if (R.res) R.npc = person(R, R.res, R.npcAt, 0); R.folk.forEach((f, i) => person(R, f.res, f.at, i + 1)); }
  const show = R => { for (const r of rooms.values()) { r.grp.visible = r === R; for (const n of r.people) n.c.group.visible = r === R; } };
  /* höchstens sechs Räume im Speicher behalten */
  function trim() { while (rooms.size > 6) { const [k, r] = [...rooms].find(e => e[1] !== K.inside) || []; if (!r) return; for (const n of r.people) { if (folkRef.arr) { const i = folkRef.arr.indexOf(n); if (i >= 0) folkRef.arr.splice(i, 1); } n.c.dispose ? n.c.dispose() : scene.remove(n.c.group); } r.dispose(); rooms.delete(k); } }
  function goRoom(d, fl) { const key = d.id + ':' + fl; let R = rooms.get(key); if (!R) { R = build(d, fl); rooms.set(key, R); spawnResident(R); } else { rooms.delete(key); rooms.set(key, R); } K.inside = R; K.pose = null; show(R); trim(); P.x = R.start.x; P.z = R.start.z; P.y = 0; P.vy = 0; P.h = Math.PI; if (G.cam) { G.cam.yaw = 0; G.cam.pitch = Math.min(G.cam.pitch, .8); } if (R.anims) R.cur = null; G.mood && G.mood(R); return R; }
  /* ---------- Hineingehen / Hinausgehen ---------- */
  K.enter = function (d) {
    if (P.veh) { say('🚪 Steig erst aus 🙂', 1800); return; }
    K.back = { x: d.x, z: d.z, h: d.h, y: d.y }; fx.burst(P.x, 1.2, P.z, 10, [[1, .85, .3], [1, 1, 1]], 3, .8, 26, 3); A.pop && A.pop(); note(180, .12, 'sine', .12); note(120, .2, 'sine', .1, .12); goRoom(d, 0);
    if (d.onEnter) d.onEnter(); const s = S(); if (!s.v[d.id]) { s.v[d.id] = 1; persist(); stars(1); const n = Object.keys(s.v).length; say('🚪 ' + d.name + ' – neu entdeckt! +1 ⭐ (' + n + ' Gebäude)', 3600); if (n >= 5) earn('forscher5'); if (n >= 20) earn('forscher20'); if (n >= 40) earn('forscher40'); } else say('🚪 ' + d.name, 1800);
  };
  K.leave = function () {
    const R = K.inside; if (!R) return; const b = K.back; K.inside = null; K.pose = null; show(null); G.mood && G.mood(null); P.x = b.x; P.z = b.z; P.y = b.y != null ? b.y : W.groundY(b.x, b.z); P.vy = 0; P.h = b.h; A.pop && A.pop(); fx.burst(P.x, 1.2, P.z, 10, [[1, .85, .3], [1, 1, 1]], 3, .8, 26, 3);
  };
  /* ---------- Bild für Bild im Raum: Wände ausblenden, bewegte Dinge, Funkelsterne, Sitzen und Liegen ---------- */
  let zeit = 0, hinweis = null;
  K.steh = function () { const q = K.pose; if (!q) return; K.pose = null; P.x = q.x; P.z = q.z; P.y = 0; };
  K.tick = function (R, dt) {
    zeit += dt; const cp = G.camera ? G.camera.position : { x: P.x, z: P.z + 6 }, nm = R.update(zeit, P.x, P.z, cp.x, cp.z); if (nm) say(nm, 1500);
    if (K.pose) K.pose.t += dt;
    for (const f of R.funk) if (f.m.visible) { f.m.rotation.y = zeit * 2.2 + f.k; f.m.position.y = .75 + Math.sin(zeit * 2.6 + f.k) * .12; if (Math.random() < dt * 1.5) fx.emit(f.x + (Math.random() - .5) * .5, .8 + Math.random() * .4, f.z, 0, .5, 0, .8, 12, 1, .9, .4, 0, .9);
      if (Math.hypot(P.x - f.x, P.z - f.z) < .85) { f.m.visible = false; const s = S(), a = s.f[R.d.id] || (s.f[R.d.id] = []); a.push(f.k); stars(1); A.star && A.star(); fx.burst(f.x, 1, f.z, 18, [[1, .9, .3], [1, 1, 1]], 3.6, 1, 28, 3); const n = K.funkN(R.d); say('✨ Funkelstern ' + a.length + ' von ' + n + ' in „' + R.d.name + '“! +1 ⭐' + (a.length < n && R.floors > 1 && R.funk.every(q => !q.m.visible) ? ' Schau auch in den anderen Etagen.' : ''), 3200); persist(); meister(R.d); } }
  };
  /* Gebäude gemeistert: alle Funkelsterne, die Truhe und eine Mitmach-Station */
  function meister(d) { const s = S(); if (s.m[d.id]) return; const p = Object.keys(s.p).some(k => k.startsWith(d.id) && !/\d/.test(k[String(d.id).length])), c = s.c[d.id] || s.c[d.id + '.1'] || s.c[d.id + '.2']; if (!(p && c && (s.f[d.id] || []).length >= K.funkN(d))) return; s.m[d.id] = 1; const big = BIG.includes(d.kind); stars(big ? 8 : 4); persist(); const n = Object.keys(s.m).length; setTimeout(() => { A.fanfare && A.fanfare(); for (let i = 0; i < 4; i++) fx.burst(P.x, 2, P.z, 22, [[1, .85, .3], [1, .5, .8], [.5, .8, 1]], 4.6, 1.4, 30, 3); say('🏅 „' + d.name + '“ gemeistert! +' + (big ? 8 : 4) + ' ⭐ (' + n + ' von ' + BI.DOORS.length + ' Gebäuden)', 5000); }, 1400); if (n >= 10) earn('meister10'); }
  /* ---------- Aktionen ---------- */
  K.near = function () {
    if (P.veh || P.y - (K.inside ? 0 : W.groundY(P.x, P.z)) > 2.5 || K.busy()) return null;
    if (K.inside) { const R = K.inside; if (K.pose) return { k: 'aufstehen', label: ['🧍', 'Aufstehen'] }; if (R.exit && nr(R.exit, 1.3)) return { k: 'inout', label: ['🚪', 'Hinausgehen'] }; let best = null, bd = 1e9; for (const i of R.items) { const dd = Math.hypot(P.x - i.x, P.z - i.z); if (dd < i.r && dd < bd) { bd = dd; best = i; } } /* das nächste Ding gewinnt, nicht das zuerst gebaute */
      return best ? { k: 'initem', i: best, label: best.type === 'chest' && best.open ? ['🎁', 'Truhe (leer)'] : best.label } : null; }
    if (P.x < 2500) for (const d of BI.DOORS) if (Math.abs(P.x - d.x) < 3 && Math.abs(P.z - d.z) < 3 && Math.hypot(P.x - d.x, P.z - d.z) < 2.3 && (d.y == null || Math.abs(P.y - d.y) < 2.5) && (!d.gate || d.gate(save))) return { k: 'door', d, label: ['🚪', d.name + ' betreten'] };
    return null;
  };
  K.busy = () => !!K.panel || !!spiele.panel;
  const close = () => { if (!K.panel) return; K.panel.remove(); K.panel = null; G.updateButtons && G.updateButtons(true); };
  function shop() {
    G.setStick && G.setStick(0, 0); const p = K.panel = document.createElement('div'); p.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(20,10,40,.55);z-index:60;font-family:Fredoka,system-ui,sans-serif'; const card = document.createElement('div'); card.style.cssText = 'background:#fffaf0;border:6px solid #e0902a;border-radius:24px;padding:14px 16px;width:min(92vw,400px);text-align:center'; p.appendChild(card);
    const draw = () => { card.innerHTML = '<div style="font-size:26px;font-weight:900;color:#8a4a1a">🛍️ Einkaufen</div><div style="font-weight:700;color:#6a4a2a;margin:4px 0 8px">⭐ ' + (save.stars | 0) + '</div>'; for (const [id, em, nm, pr] of ((K.inside && K.inside.shop) || SHOP)) { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'display:flex;width:100%;align-items:center;gap:10px;margin:5px 0;background:#fff;border:3px solid #f0c890;border-radius:14px;padding:6px 10px;font:800 17px inherit;cursor:pointer'; b.innerHTML = '<span style="font-size:32px">' + em + '</span><span style="flex:1;text-align:left">' + nm + '</span><span style="color:#b07a00">⭐ ' + pr + '</span>'; b.onclick = () => { if ((save.stars | 0) < pr) { say('⭐ Dafür fehlen dir noch Sterne.', 2200); A.bonk && A.bonk(); return; } stars(-pr); const iv = G.inv && G.inv(); if (iv) iv[id] = (iv[id] || 0) + 1; A.buy && A.buy(); say(em + ' ' + nm + ' im Rucksack! (zum Essen oder Füttern)', 2200); draw(); }; card.appendChild(b); } const x = document.createElement('button'); x.type = 'button'; x.textContent = '✔ Fertig'; x.style.cssText = 'margin:8px;border-radius:16px;border:4px solid #4cd07d;background:#fff;padding:8px 26px;font:900 19px inherit;cursor:pointer'; x.onclick = close; card.appendChild(x); };
    draw(); document.body.appendChild(p);
  }
  K.act = function (n) {
    if (!n) return; const s = S();
    if (n.k === 'door') { K.enter(n.d); return; } if (n.k === 'inout') { K.leave(); return; } if (n.k === 'aufstehen') { K.steh(); return; }
    const i = n.i, R = K.inside, id = R.d.id, cid = R.fl ? id + '.' + R.fl : id; if (i.face != null) P.h = i.face;
    if (i.type === 'chest') { if (s.c[cid]) { say('🎁 Die Truhe ist schon leer.', 1800); return; } s.c[cid] = 1; i.open = true; meister(R.d); const nn = Object.keys(s.c).length, big = BIG.concat(['hoehle', 'schmiede']).includes(R.d.kind); stars(big ? 3 : 1); const iv = G.inv && G.inv(), f = ['apple', 'cookie', 'banana', 'cakeslice', 'icecream'][(id + nn) % 5]; if (iv) iv[f] = (iv[f] || 0) + 1; A.fanfare && A.fanfare(); fx.burst(P.x, 1.6, P.z, 22, [[1, .9, .4], [1, 1, 1], [1, .5, .5]], 4, 1.2, 28, 3); say('🎁 Truhe: +' + (big ? 3 : 1) + ' ⭐ und etwas Leckeres für dein Kapselmonster! (' + nn + ' Truhen)', 4200); if (nn >= 10) earn('truhen10'); persist(); return; }
    if (i.type === 'spiel') { const pk = 'l' + i.f, lv = s.p[id + i.f] | 0; spiele.open(i.f, Math.min(2, lv), L => { const neu = L >= (s.p[id + i.f] | 0) && L < 3; let t = 'Gut gemacht!'; if (neu) { s.p[id + i.f] = L + 1; stars(1 + L); t = 'Geschafft! +' + (1 + L) + ' ⭐'; const g = BI.STATION[i.f].schenk; if (g && L === 0) { const iv = G.inv && G.inv(); if (iv) iv[g[0]] = (iv[g[0]] || 0) + 1; t += ' und ' + g[1]; } } s.o.sp = (s.o.sp | 0) + 1; if (s.o.sp >= 10) earn('mitmacher'); persist(); meister(R.d); return t; }); return; }
    if (i.type === 'lift') { const up = R.fl + 1 < R.floors, d = R.d, to = up ? R.fl + 1 : 0; for (let q = 0; q < 5; q++) note(up ? 300 + q * 60 : 540 - q * 60, .1, 'sine', .08, q * .08); goRoom(d, to); say(to ? '🪜 ' + (to === R.floors - 1 && to > 1 ? 'Ganz oben!' : (to + 1) + '. Etage') : '🪜 Wieder im Erdgeschoss', 1800); return; }
    if (i.type === 'sit') { K.pose = { k: 'sit', t: 0, x: P.x, z: P.z }; const dx = i.px - i.x, dz = i.pz - i.z, l = Math.hypot(dx, dz) || 1; P.x += dx / l * .95; P.z += dz / l * .95; P.h = i.face + Math.PI; P.speed = 0; A.pop && A.pop(); say('😊 Gemütlich!', 1600); return; }
    if (i.type === 'fun') { const F = FUN[i.f] || FUN2[i.f], k = 'f' + id + i.f, n = s.o[k] | 0, t = F.txt[n % F.txt.length]; s.o[k] = n + 1; fx.burst(P.x, 1.6, P.z - .6, 16, F.col.concat([[1, 1, 1]]), 3, 1, 26, 3);
      if (F.snd === 'notes') for (let q = 0; q < 5; q++) note(392 + [0, 2, 4, 5, 7][q] * 33, .18, 'sine', .07, q * .16); else if (F.snd === 'bell') for (let q = 0; q < 3; q++) note(262, .5, 'sine', .1, q * .55); else if (F.snd === 'chime') for (let q = 0; q < 3; q++) note(784 + q * 196, .2, 'triangle', .06, q * .09); else A.pop && A.pop();
      const gk = 'g' + id; if (!s.o[gk]) { s.o[gk] = 1; const iv = F.gift && G.inv && G.inv(); if (iv) iv[F.gift[0]] = (iv[F.gift[0]] || 0) + 1; stars(1); say(t + (F.gift ? ' Geschenk: ' + F.gift[1] + ' im Rucksack,' : '') + ' +1 ⭐', 4200); } else say(t, 3800); persist(); return; }
    if (i.type === 'tcenter') { G.taschiHeal && G.taschiHeal(); return; } if (i.type === 'tteam') { G.taschiTeam && G.taschiTeam(); return; } if (i.type === 'tshop') { G.taschiShop && G.taschiShop(); return; }
    if (i.type === 'bed') { K.pose = { k: 'lie', t: 0, x: P.x, z: P.z, y: .72, h: i.face }; P.x = i.px + (i.x - i.px) * .42; P.z = i.pz + (i.z - i.pz) * .42; P.speed = 0; fx.burst(P.x, 1.4, P.z, 12, [[.6, .7, 1], [1, 1, 1]], 2, .8, 30, 2); say('😴 Zzz … schön ausgeruht! Jetzt geht es weiter.', 2800); A.hello && A.hello(); return; }
    if (i.type === 'table') { const k = 't' + id; if (!s.o[k]) { s.o[k] = 1; const iv = G.inv && G.inv(); if (iv) iv.apple = (iv.apple || 0) + 1; stars(1); say('🍎 Lecker! Ein Apfel im Rucksack. +1 ⭐', 3000); persist(); } else say('🍽️ Der Tisch ist leer – du hast schon alles aufgegessen. 😋', 2400); A.buy && A.buy(); return; }
    if (i.type === 'shelf') { const own = ISLE_TIPS[R.d.isle] || [], L = own.length ? own.concat(TIPPS.slice(1, 4)) : TIPPS, t = L[(id + (s.o.r | 0)) % L.length]; s.o.r = (s.o.r | 0) + 1; say(t, 5200); A.speak && A.speak(t.replace('📚 ', '')); return; }
    if (i.type === 'shop') { shop(); return; }
    if (i.type === 'hammer') { for (let k = 0; k < 5; k++) note(330 + (k % 2) * 60, .12, 'square', .08, k * .13); fx.burst(P.x - 1, 1, P.z - 1, 14, [[1, .7, .2], [1, 1, .6]], 4, .8, 22, 2); say('🔨 Klong-klong! Funken sprühen!', 2200); return; }
    if (i.type === 'map') { say('🗺️ Auf der Karte sind Strand, Wald und die Inseln eingezeichnet. Wo möchtest du als Nächstes hin?', 3600); return; }
    if (i.type === 'experiment') { const t = ['🧪 Die blaue Mischung glitzert wie das Meer!', '🧪 Die Pflanzenprobe duftet nach Sommer.', '🧪 Das Sternenmodell dreht sich ganz langsam.'][(s.o.lab | 0) % 3]; s.o.lab = (s.o.lab | 0) + 1; say(t, 3200); return; }
    if (i.type === 'scope') { const t = ['🔭 Du siehst die ganze Insel – und das Meer dahinter!', '🔭 Dort hinten schwimmt ein Schwarm bunter Fische.', '🔭 Weit weg leuchtet eine schwebende Festung am Himmel!'][(s.o.s | 0) % 3]; s.o.s = (s.o.s | 0) + 1; say(t, 3600); return; }
    if (i.type === 'ball') { const t = ['🔮 Ich sehe: Heute findest du einen Schatz!', '🔮 Ich sehe: Du bekommst bald ein neues Abenteuer.', '🔮 Ich sehe: Ein Freund wartet auf dich! ❤️'][(s.o.b | 0) % 3]; s.o.b = (s.o.b | 0) + 1; fx.burst(P.x, 1.8, P.z - 1, 14, [[.7, .5, 1], [1, 1, 1]], 3, 1, 28, 2); say(t, 3600); return; }
    if (i.type === 'fire') { say('🔥 Brrr, drinnen ist es schön warm. Du wärmst dir die Hände.', 2800); fx.burst(P.x, 1.2, P.z - 1.4, 10, [[1, .6, .2], [1, .9, .4]], 2, 1, 26, 3); return; }
    if (i.type === 'tv') { say('📺 Ein lustiger Trickfilm läuft: Ein Schwamm brät Burger … Hihi!', 3600); return; }
    if (i.type === 'cup') { say('🏆 Der Heldenpokal! Hier steht: „Für den mutigsten Helden der sieben Meere.“', 4200); return; }
    if (i.type === 'recipe') { say('📜 „Geheimrezept: 1 Brötchen, 1 Frikadelle, viel Liebe.“ Mehr verrät es nicht!', 4200); return; }
    if (i.type === 'throne') { K.pose = { k: 'sit', t: 0, x: P.x, z: P.z, y: .55 }; P.x += (i.px - i.x) * .72; P.z += (i.pz - i.z) * .72; P.h = i.face + Math.PI; P.speed = 0; A.fanfare && A.fanfare(); fx.burst(P.x, 2.4, P.z, 24, [[1, .85, .3], [1, .5, .8], [.5, .8, 1]], 4, 1.4, 30, 3); say('👑 Du sitzt auf dem Thron! Alle jubeln.', 3200); return; }
    if (i.type === 'stairs') { say('🕳️ Du steigst die Stufen hinab … Stockwerk 1!', 2200); G.start && G.start('hoehle_raetsel'); return; }
  };
  /* Mitmach-Dinge in den begehbaren Häusern der Stadt (js/einrichten.js) nutzen dieselben Aktionen */
  K.kit = function (i, key) { const alt = K.inside; K.inside = { d: { id: key, kind: '', isle: 'insel', name: 'Haus' }, fl: 0 }; try { K.act({ k: 'initem', i }); } finally { K.inside = alt; } };
  /* Bild für Bild: Innenraum gibt es nur, solange man drin ist; Tür-Hinweis außen */
  let doorHint = 0;
  K.update = function (dt) {
    if (K.inside) { if (P.x < 2500) { K.inside = null; show(null); spiele.close(); G.mood && G.mood(null); } else { const R = K.inside; K.tick(R, dt); P.x = BI.clamp(P.x, R.X0 - R.hw + .5, R.X0 + R.hw - .5); P.z = BI.clamp(P.z, R.Z0 - R.hd + .5, R.Z0 + R.hd - .5);
      /* Wer ganz bis an die Haustür läuft, geht hinaus – wie durch eine echte Tür (die Aktionstaste geht weiterhin) */
      if (R.exit && !K.busy() && P.z > R.Z0 + R.hd - .58 && Math.abs(P.x - R.exit.x) < .9) K.leave(); } }
    else if (P.x < 2500) { doorHint -= dt; if (doorHint <= 0) { doorHint = 1; if (!S().o.hint) for (const d of BI.DOORS) if (Math.hypot(P.x - d.x, P.z - d.z) < 6) { S().o.hint = 1; persist(); say('🚪 Gebäude kann man betreten! Stell dich auf die goldene Türmatte und drück die Aktionstaste.', 5200); break; } } }
  };
  K.log = function () {
    const s = S(), n = Object.keys(s.v).length, N = BI.DOORS.length, c = Object.keys(s.c).length; return { title: '🚪 Gebäude erkunden', count: Math.min(3, (n >= 5 ? 1 : 0) + (n >= 20 ? 1 : 0) + (c >= 10 ? 1 : 0)) + ' von 3', rows: [{ ok: Object.keys(s.m).length >= 10, icon: '🏅', text: 'Gebäude gemeistert (Funkelsterne, Truhe, Station): ' + Object.keys(s.m).length + ' von ' + N, dest: 'insel' }, { ok: n >= 5, icon: '🚪', text: 'Gebäude betreten: ' + n + ' von ' + N + ' (5 für den Sticker)', dest: 'insel' }, { ok: n >= 20, icon: '🏘️', text: '20 verschiedene Gebäude betreten', dest: 'insel' }, { ok: c >= 10, icon: '🎁', text: 'Schatztruhen in Gebäuden öffnen: ' + c + ' von 10', dest: 'insel' }] };
  };
  K.dbg = { rooms, build, goRoom, spiele, FUN, FUN2, S, DOORS: BI.DOORS };
  return K;
};
