// Unterwasserwelten (37–40): je ein eigener Aufbau aus einfachen Formen, alle Bauten stehen auf den ebenen Plätzen (pads).
//   Qamra-Delta: Sandstein, Schilf, Sonnenlicht von oben   Archiv der Tiefe: Perlmutt-Tafeln, kühles Blau
//   Siedegrund: schwarzer Fels, Glut, Schlote           Spiegelmeer: Silber und Violett, alles doppelt
export function tiefeLand({ T, G, M, mk }, kit) {
  const strahl = (b, x, z, r, col, h = 30, o = .07) => { const m = mk(G.cyl, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending }), x, h / 2, z, r, h, r, false); b.g.add(m); return m; };
  const ring = (n, cx, cz, r, fn) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; fn(cx + Math.cos(a) * r, cz + Math.sin(a) * r, a, i); } };
  return {
    // ===== Qamra-Delta =====
    qamra(b, w, A) {
      const K = kit(b), SS = 0xe0c890, SD = 0xc8a868, GO = 0xffc86a;
      b.tmap = { 0xe0c890: 'sand', 0xc8a868: 'sand', 0x6a4a30: 'wood', 0x5a3a24: 'wood', 0x8a7a5a: 'stone' };
      // Das Flutor: zwei hohe Säulen mit Sturz, Sonnenscheibe, eine Säule geborsten
      b.teil('flutor', 0, -24, {}, () => { for (const s of [-1, 1]) b.cyl(s * 4.2, 0, -24, 1.1, s < 0 ? 9 : 6.4, SS, { solid: 1, tex: 'sand' }); b.box(-2.6, 8.4, -24, 4.6, 1, 2.2, SS, { tex: 'sand' }); b.tor(0, 6.6, -24.1, 1.9, GO, { rx: 0, d: .3, mat: { e: 0xff9a20, ei: 1.2, m: .8, r: .3 } }); });
      b.glow(GO, 10, 0, 6.6, -24, .35); strahl(b, 0, -24, 3.4, 0xfff0b0);
      // Basar: Stände, Krüge, eine Laterne mit Luftblase (leuchtender Fisch)
      K.stall(-38, -50, 0xc8602a, .3, 0xd8a040); K.stall(-28, -52, 0x2a7a8a, -.4, 0xe8c070); K.stall(-34, -40, 0x8a3a5a, 3.1, 0xb8e8c8);
      b.viele('krug', [[-42, -44], [-30, -46], [-26, -40], [-40, -54], [-34, -56]], (x, z, i) => { b.cyl(x, 0, z, .45, .9 + (i % 3) * .2, i % 2 ? SD : 0x8a5a3a, { tex: 'sand' }); b.sph(x, 1.05 + (i % 3) * .2, z, .5, .2, .5, i % 2 ? SD : 0x8a5a3a); });
      b.glow(0xb8f0ff, 6, -34, 3.4, -46, .4);
      // Sonnentempel: gestufter Sockel, sechs Säulen, Spiegelnische, Lichtsäule von oben
      b.teil('tempel', 30, -54, {}, () => { for (let i = 0; i < 3; i++) b.box(30, i * .5, -54, 12 - i * 2.6, .5, 12 - i * 2.6, SS, { solid: i === 0, tex: 'sand' });
        ring(6, 30, -54, 4.4, (x, z, a, i) => b.cyl(x, 1.5, z, .6, i === 2 ? 3.2 : 5.4, SS, { solid: 1, tex: 'sand' })); b.box(30, 1.5, -57.8, 2.4, 3.2, .5, 0x3a3224, { cast: false }); });
      strahl(b, 30, -54, 2.6, 0xfff0b0, 32, .1); b.glow(0xfff0b0, 12, 30, 5, -54, .4);
      // Schilfhafen: Pier, gesunkenes Boot, Mast, Netz
      b.teil('pier', 62, -22, {}, () => { b.box(62, .15, -24, 3, .3, 14, 0x6a4a30, { tex: 'wood' }); for (let i = 0; i < 6; i++) b.cyl(60.8 + (i % 2) * 2.4, -.2, -29 + Math.floor(i / 2) * 5, .22, 2.4, 0x5a3a24, { lo: 1 }); });
      b.teil('boot', 68, -20, { ry: .5 }, () => { b.box(68, .3, -20, 3.4, 1, 8, 0x8a5a3a, { solid: 1, ry: .5, rz: .18, tex: 'wood' }); const m = b.cyl(68, 0, -20, .16, 7, 0x5a3a24, { lo: 1 }); m.rotation.z = .5; b.box(66.4, 3.8, -20, 3.4, 2.6, .05, 0xe8e0c8, { rz: .5, ry: .5, cast: false }); });
      // Forscherlager: Zelte, Kisten, Lampe, Tafel mit Notizen
      K.tent(-68, -18, 2.4, 2.8, 0xc8883a, { flag: 0x3a7aa8 }); K.tent(-60, -8, 2.2, 2.6, 0x7a9a4a, { flag: 0xd8b040 });
      b.viele('kiste', [[-70, -8], [-66, -6], [-72, -12]], (x, z, i) => b.box(x, 0, z, 1.1, .9 + (i % 2) * .5, 1.1, 0x7a5a3a, { solid: 1, tex: 'wood' }));
      b.teil('notizbrett', -58, -18, {}, () => { b.box(-58, 0, -18, 3, 2.4, .2, 0x6a4a30, { solid: 1, tex: 'wood' }); b.box(-58, 1.2, -17.88, 2.6, 1.7, .04, 0xf0e8d0, { cast: false }); });
      K.lamp(-62, -18, 0xffe0a0);
      // Gezeitengruft: Treppe nach unten, zwei Sarkophage, blaues Leuchten
      b.teil('gruft', -62, -80, {}, () => { b.box(-62, 0, -86, 10, 5.6, 3, SD, { solid: 1, tex: 'sand' }); b.box(-62, 0, -84.4, 3, 3.6, .4, 0x0a0a14, { cast: false });
        for (const s of [-1, 1]) b.box(-62 + s * 3.2, 0, -78, 1.6, 1.2, 4, SS, { solid: 1, tex: 'sand' }); });
      b.glow(0x8ad0ff, 8, -62, 2, -84, .5);
      // Schilfwald: hohe Halme
      for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 3 + (i * 7 % 11), x = 52 + Math.cos(a) * r, z = -88 + Math.sin(a) * r * .9, hh = 6 + (i % 5) * 1.6, m = b.cyl(x, 0, z, .12, hh, i % 3 ? 0x9ab46a : 0xb8c87a, { lo: 1, cast: false }); A.sway(m, i); }
      // Der Rufstein: Obelisk mit Zeichen, Sockelstufen, Krüge im Ring
      b.teil('rufstein', 0, -94, {}, () => { for (let i = 0; i < 3; i++) b.box(0, i * .4, -94, 8 - i * 1.8, .4, 8 - i * 1.8, SD, { solid: i === 0, tex: 'sand' }); b.box(0, 1.2, -94, 1.8, 10, 1.8, 0x3a3a46, { solid: 1 }); b.cone(0, 11.2, -94, 1.3, 2.2, GO, { mat: { e: 0xff9a20, ei: 1.2, m: .8, r: .3 } }); });
      for (let i = 0; i < 5; i++) b.box(0, 3 + i * 1.6, -92.98, .9, .12, .04, GO, { mat: { e: 0xff9a20, ei: 1.4 }, cast: false });
      b.glow(GO, 12, 0, 8, -94, .4);
      ring(3, 0, -94, 6.5, (x, z) => b.cyl(x, 0, z, .5, 1, 0x8a5a3a, { tex: 'sand' }));
      for (const [x, z] of w.vents) A.vent(x, z);
      for (const [x, z] of [[-10, -36], [14, -20], [-22, -62], [40, -40]]) strahl(b, x, z, 2.2, 0xfff0b0, 28, .06);
    },

    // ===== Archiv der Tiefe =====
    archiv(b, w, A) {
      const K = kit(b), PM = 0xc8d8f0, BL = 0x2a4a8a, GL = 0x8ad0ff;
      b.tmap = { 0xc8d8f0: 'marble', 0x2a4a8a: 'stone', 0x7a8aa8: 'stone' };
      // Pforte: großer Perlmuttring, zwei Pfeiler
      b.teil('pforte', 0, -22, {}, () => { b.tor(0, 6.2, -22, 5.4, PM, { rx: 0, d: .6, mat: { e: 0x78a8ff, ei: .6, m: .5, r: .2 } }); for (const s of [-1, 1]) b.cyl(s * 5.8, 0, -22, .8, 3.4, PM, { solid: 1, tex: 'marble' }); });
      b.glow(GL, 12, 0, 6.2, -22, .4);
      // Tafelhalle: Reihen stehender Tafeln mit leuchtenden Zeilen, Schreibpult
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = -48 + c * 3.6 + (r % 2) * 1.2, z = -56 + r * 4.2; b.teil('tafel', x, z, { ry: .2 * (c % 3 - 1) }, () => { b.box(x, 0, z, 1.8, 3.2 + (c % 3) * .5, .3, BL, { solid: 1, tex: 'stone', ry: .2 * (c % 3 - 1) }); for (let k = 0; k < 4; k++) b.box(x, .6 + k * .55, z + .17, 1.3, .06, .02, GL, { mat: { e: GL, ei: 1.3 }, cast: false }); }); }
      b.teil('pult', -34, -44, {}, () => { b.box(-34, 0, -44, 2.2, 1.1, 1.2, 0x5a4a6a, { solid: 1 }); b.box(-34, 1.1, -44, 2, .1, 1.1, PM, { rx: -.3 }); });
      // Lesekuppel: halbe Kugel auf Säulen, in der Mitte ein Leuchtstein
      b.teil('kuppel', 32, -50, {}, () => { ring(6, 32, -50, 5.2, (x, z) => b.cyl(x, 0, z, .5, 4.6, PM, { solid: 1, tex: 'marble' })); b.sph(32, 5.4, -50, 6.2, 2.4, 6.2, 0xa8c4e8, { mat: { t: .5, e: 0x3a5aa8, ei: .4, r: .25 }, cast: false }); b.cyl(32, 0, -50, .6, 1.2, PM, { solid: 1, tex: 'marble' }); });
      b.sph(32, 2.2, -50, .8, .8, .8, 0xffffff, { mat: { e: GL, ei: 1.6 } }); b.glow(GL, 10, 32, 2.2, -50, .5);
      // Perlengärten: Muschelregale und Lichtlilien
      for (let i = 0; i < 9; i++) { const x = 58 + (i % 3) * 4.4, z = -30 + Math.floor(i / 3) * 4.4; b.teil('lilie', x, z, {}, () => { const m = b.cyl(x, 0, z, .1, 1.6, 0x3a8a6a, { lo: 1 }); A.sway(m, i); b.sph(x, 1.7, z, .55, .3, .55, i % 2 ? 0xffd8f0 : 0xd8e8ff, { mat: { e: i % 2 ? 0xff9ad8 : GL, ei: 1.1 } }); }); }
      // Rovans Posten: Schreibtisch, Wachlaterne, Zettelbrett
      b.teil('schreibtisch', -66, -18, {}, () => { b.box(-66, 0, -18, 3, 1.1, 1.5, 0x6a4a30, { solid: 1, tex: 'wood' }); b.box(-66, 1.1, -18, 2.8, .1, 1.4, 0x7a5a3a, { tex: 'wood' }); b.sph(-65, 1.5, -18, .3, .26, .3, 0xffe0a0, { mat: { e: 0xffc060, ei: 1.5 } }); });
      K.lamp(-62, -14, 0xa0d8ff); K.tent(-70, -12, 2.2, 2.6, 0x4a5a78, { flag: 0x7ab8e8 });
      // Tafel der Acht: Kreis aus acht hohen Tafeln, vier leuchten, vier verwischt
      b.teil('acht', -4, -90, {}, () => { ring(8, -4, -90, 6.4, (x, z, a, i) => { b.box(x, 0, z, 1.6, 4.4, .4, i < 4 ? BL : 0x3a3a54, { solid: 1, tex: 'stone', ry: -a + Math.PI / 2 }); b.box(x, 1.4, z, 1.1, .8, .05, i < 4 ? GL : 0x6a6a8a, { mat: { e: i < 4 ? GL : 0x2a2a3a, ei: i < 4 ? 1.4 : .3 }, cast: false, ry: -a + Math.PI / 2 }); }); });
      b.glow(GL, 12, -4, 4, -90, .4);
      // Stummer Strom und Schlund
      for (const [x, z, r] of w.currents) A.vortex(x, z, r);
      b.teil('schlund', -62, -84, {}, () => { b.tor(-62, .4, -84, 4.2, 0x0a0a1a, { rx: Math.PI / 2, d: 1.2 }); b.cyl(-62, -.2, -84, 3.6, .3, 0x020208, { lo: 1, cast: false }); });
      for (const [x, z] of [[-12, -34], [14, -30], [-20, -66], [44, -66]]) { const m = mk(G.cyl, new T.MeshBasicMaterial({ color: 0x78a8ff, transparent: true, opacity: .06, depthWrite: false, blending: T.AdditiveBlending }), x, 12, z, 2.6, 24, 2.6, false); b.g.add(m); }
    },

    // ===== Siedegrund =====
    siedegrund(b, w, A) {
      const K = kit(b), BK = 0x2a2224, RD = 0xff5a1a, IR = 0x4a4a54, BR = 0x7a4a30;
      b.tmap = { 0x2a2224: 'rock', 0x4a4a54: 'stone', 0x7a4a30: 'brick' };
      const glut = (x, y, z, sx, sy, sz) => b.box(x, y, z, sx, sy, sz, RD, { mat: { e: RD, ei: 1.6 }, cast: false });
      // Schlotkamm: schwarze Raucher
      for (const [x, z, h] of [[-6, -26, 7], [4, -20, 9], [10, -28, 6], [-12, -18, 5], [0, -32, 8]]) b.teil('schlot', x, z, {}, () => { b.cyl(x, 0, z, 1.2, h, BK, { solid: 1, tex: 'rock' }); b.cyl(x, h, z, .8, 1, 0x1a1214, { lo: 1 }); b.glow(RD, 4, x, h + .6, z, .5); A.smoke(x, h + 1, z); });
      // Tiefenschmiede: Esse, Amboss, Blasebalg, Werkbank
      b.teil('esse', -34, -50, {}, () => { b.box(-34, 0, -54, 8, 6, 3, IR, { solid: 1, tex: 'stone' }); b.cyl(-34, 6, -54, 1.2, 4, IR, { tex: 'stone' }); glut(-34, 1.2, -52.4, 4, 1.4, .1); });
      b.teil('amboss', -34, -46, {}, () => { b.box(-34, 0, -46, 1.2, 1.1, 1.2, 0x2a2a30, { solid: 1 }); b.box(-34, 1.1, -46, 2.4, .6, 1, 0x3a3a44, { mat: { m: .8, r: .4 } }); });
      b.glow(0xff8a30, 10, -34, 2, -52, .6); A.fire(-34, -52.5, 1.4);
      b.teil('bank', -42, -50, {}, () => b.box(-42, 0, -50, 3, 1, 1.4, 0x5a4a3a, { solid: 1, tex: 'wood' }));
      // Siedekessel: rundes Becken, Dampf
      b.teil('kessel', 34, -48, {}, () => { b.cyl(34, 0, -48, 5.4, 1.6, IR, { solid: 1, tex: 'stone' }); b.cyl(34, 1.4, -48, 4.6, .2, 0xff8a30, { mat: { e: 0xff6a10, ei: 1.6 }, lo: 1, cast: false }); });
      b.glow(0xff8a30, 8, 34, 3, -48, .3); A.vent(34, -48);
      // Erzhang: leuchtende Gesteinsbrocken
      for (let i = 0; i < 12; i++) { const x = 60 + (i % 4) * 3.2, z = -28 + Math.floor(i / 4) * 3.4; b.teil('erz', x, z, {}, () => { b.ico(x, .8, z, 1.1, 1.4, 1.1, BK, { solid: i % 3 === 0 }); glut(x, 1.1, z + .5, .6, .3, .1); }); }
      // Schmiedewrack: Eisenrumpf, schräg, mit Mast
      b.teil('wrack', -66, -20, { ry: .4 }, () => { b.box(-66, .4, -20, 4, 3.2, 14, IR, { solid: 1, ry: .4, rz: .22, tex: 'stone' }); b.box(-66, 3, -20, 3.6, .3, 13, 0x5a5a64, { ry: .4, rz: .22 }); const m = b.cyl(-65.4, 0, -17, .3, 10, 0x3a3a44, { lo: 1 }); m.rotation.z = .3; });
      b.glow(0xff7a2a, 8, -66, 2, -20, .4);
      // Der Kamin: ein Trichter aus Fels, innen Glut
      b.teil('kamin', -4, -90, {}, () => { ring(10, -4, -90, 5.6, (x, z, a, i) => b.cyl(x, 0, z, 1.1, 4 + (i % 3) * 1.6, BK, { solid: 1, tex: 'rock' })); b.cyl(-4, 0, -90, 4, .3, 0x8a2a10, { mat: { e: RD, ei: .7 }, lo: 1, cast: false }); });
      b.glow(RD, 8, -4, 3, -90, .3); A.vent(-4, -90);
      // Schlackenkette: eine Brücke aus Eisengliedern
      b.teil('kette', 60, -84, {}, () => { for (let i = 0; i < 6; i++) b.box(54 + i * 2.4, .1, -84, 2, .5, 2.2, i % 2 ? 0x5a5a64 : 0x3a3a44, { solid: 1, mat: { m: .7, r: .45 } }); });
      // Halde: Berge aus Schrott und Schlacke
      for (let i = 0; i < 8; i++) { const a = i * .8, x = -62 + Math.cos(a) * (3 + i % 3 * 2.4), z = -84 + Math.sin(a) * (3 + i % 3 * 2.4); b.teil('schrott', x, z, {}, () => b.ico(x, .8, z, 1.2 + (i % 3) * .5, 1.4, 1.2, i % 2 ? BK : 0x4a3a34, { solid: 1 })); }
      for (const [x, z] of w.vents) A.vent(x, z);
    },

    // ===== Spiegelmeer =====
    spiegelmeer(b, w, A) {
      const K = kit(b), SV = 0xd8d0f0, VI = 0x7a5ac8, GL = 0xe0d0ff;
      b.tmap = { 0xd8d0f0: 'marble', 0x7a5ac8: 'stone' };
      const spiegel = (x, y, z, r, ry) => { const m = mk(G.cyl, new T.MeshStandardMaterial({ color: 0xd0d8ff, metalness: .9, roughness: .06, emissive: 0x2a2a5a }), x, y, z, r, .15, r, false); m.rotation.x = Math.PI / 2; m.rotation.z = ry || 0; b.g.add(m); return m; };
      // Spiegeltor: zwei Rahmen nebeneinander, in jedem eine Spiegelfläche
      b.teil('tor', 0, -22, {}, () => { for (const s of [-1, 1]) { b.tor(s * 4.6, 5.2, -22, 4, SV, { rx: 0, d: .5, mat: { m: .8, r: .25, e: 0x4a3a8a, ei: .5 } }); b.cyl(s * 4.6, 0, -22, .6, 1.2, SV, { solid: 1, tex: 'marble' }); } });
      spiegel(-4.6, 5.2, -22.05, 3.7).rotation.x = Math.PI / 2; spiegel(4.6, 5.2, -22.05, 3.7);
      b.glow(GL, 12, 0, 5.2, -22, .35);
      // Zwillingssaal: jede Säule doppelt, eine auf dem Kopf an einem Schwebestein
      ring(5, -34, -48, 7, (x, z, a, i) => b.teil('saal', x, z, { ry: i }, () => { b.cyl(x, 0, z, .8, 5.2, SV, { solid: 1, tex: 'marble' }); const m = b.cyl(x, 7.2, z, .8, 5.2, VI, { lo: 1, cast: false }); A.bob(m, .3, 1 + i * .1); }));
      b.sph(-34, 4, -48, 1.2, 1.2, 1.2, 0xffffff, { mat: { e: GL, ei: 1.5 } }); b.glow(GL, 10, -34, 4, -48, .5);
      // Glaswald: Kristallbäume, die leicht schwanken
      for (let i = 0; i < 16; i++) { const a = i * .82, r = 3 + (i % 5) * 2.2, x = 34 + Math.cos(a) * r, z = -48 + Math.sin(a) * r, hh = 4 + (i % 4) * 1.6, m = b.cone(x, 0, z, .7, hh, i % 2 ? 0xc8e0ff : 0xe0c8ff, { lo: 1, mat: { t: .6, e: i % 2 ? 0x4a6aa8 : 0x8a4aa8, ei: .5, r: .1 }, solid: i % 3 === 0 }); A.sway(m, i); }
      // Glimmerplatz: zwei Laternen auf der Erde, zwei in der Luft
      for (const [x, z] of [[62, -26], [70, -26]]) b.teil('laterne', x, z, {}, () => { b.cyl(x, 0, z, .1, 2.6, 0x2a2a46, { lo: 1, solid: 1 }); b.sph(x, 2.8, z, .3, .34, .3, 0xffffff, { mat: { e: GL, ei: 1.5 } }); });
      for (const [x, z] of [[62, -18], [70, -18]]) { const m = b.sph(x, 6, z, .3, .34, .3, 0xffffff, { mat: { e: GL, ei: 1.5 }, cast: false }); A.bob(m, .4, 1.2); }
      // Stiller Riss: ein senkrechter Spalt aus Licht
      b.teil('riss', -66, -20, {}, () => { b.box(-66, 0, -20, .3, 8, 2.4, 0xffffff, { mat: { e: GL, ei: 1.8 }, cast: false }); for (const s of [-1, 1]) b.ico(-66 + s * 1.4, 1, -20, 1.4, 2.4, 1.2, VI, { solid: 1 }); });
      b.glow(GL, 14, -66, 4, -20, .5);
      // Inselglocke: eine Insel mit Spiegelbild darüber
      b.teil('insel', -4, -90, {}, () => { b.ico(-4, .6, -90, 6, 1.6, 6, 0x6a5a9a, { solid: 1 }); const f = b.ico(-4, 9, -90, 6, 1.6, 6, 0x4a3a7a, { cast: false }); f.rotation.x = Math.PI; A.bob(f, .3, .8); });
      b.sph(-4, 3, -90, .9, .9, .9, 0xffffff, { mat: { e: GL, ei: 1.5 } }); b.glow(GL, 12, -4, 3, -90, .5);
      // Doppelstrom
      for (const [x, z, r] of w.currents) A.vortex(x, z, r);
      // Elyons Spur: ein leerer Stuhl, ein halber Mantel
      b.teil('stuhl', -62, -84, {}, () => { b.box(-62, 0, -84, 1.4, .6, 1.4, VI, { solid: 1 }); b.box(-62, .6, -84.6, 1.4, 2.4, .2, VI); b.box(-61.2, .4, -84, .2, 1.6, 1.2, 0x8a7ac8, { cast: false, mat: { t: .5 } }); });
      b.glow(GL, 8, -62, 2.6, -84, .5);
      for (const [x, z] of [[-12, -34], [14, -30], [-20, -66], [44, -66]]) { const m = mk(G.cyl, new T.MeshBasicMaterial({ color: 0xc8b0ff, transparent: true, opacity: .06, depthWrite: false, blending: T.AdditiveBlending }), x, 12, z, 2.6, 24, 2.6, false); b.g.add(m); }
    }
  };
}
