'use strict';
/* Bunte Insel – Neue Gebiete 🏔️: jede Welt hat eine zweite Insel hinter einer Brücke, gebaut nach der Vorlage der Welt.
   Jedes Gebiet hat echtes, begehbares Gelände (Hügel und Gipfel mit weichen Hängen), ein großes Wahrzeichen, eine Fahrt (Rutsche, Seilbahn oder Achterbahn),
   Sprungpolster, einen Aussichtspunkt, eine Figur mit Tipps und acht versteckte Fundstücke (Sticker und ⭐).
   Neues Gebiet: einen Eintrag in LISTE und ein Wahrzeichen in BAU ergänzen. Lokale Achsen: u = rechts, v = von der Brücke weg, Mitte 0|0, Brücke bei v = -36.
   Spielstand: save.geb = { v: besuchte Gebiete, s: { Gebiet: [Fundstücke] }, g: Gipfel, r: Fahrten }. Test: tests/gebiete.mjs */
BI.GEBIETE = (function () {
  const R = 36, TAU = Math.PI * 2;
  /* Welt: [Mitte x, z, Name, Zeichen, Boden, Gipfel-Boden, Fels, Weg, Hügel [u, v, Radius, Höhe, flacher Anteil], Fahrt, Fundstück] */
  const LISTE = {
    PARK: { x: 405, z: -1, name: 'Achterbahn-Berg', icon: '🎢', top: 0x9ad86a, rock: 0xb59a80, weg: 0xf0d8a8, h: [[0, 8, 25, 9, .22], [-21, -14, 9, 2.4, .2]], fahrt: 'bahn', fund: ['🎟️', 'Goldticket', 'Goldtickets'] },
    CITY: { x: 0, z: -418, name: 'Skyline-Ufer', icon: '🎡', top: 0x8fd06c, rock: 0xa9adb8, weg: 0xd8d4cc, h: [[-10, 12, 20, 7, .3], [18, -8, 11, 2.6, .3]], fahrt: 'seil', fund: ['🏙️', 'Stadt-Medaille', 'Stadt-Medaillen'] },
    PUPS: { x: -140, z: 382, name: 'Rettungs-Kap', icon: '🛟', top: 0x9ad06a, rock: 0xc09a78, weg: 0xe8d8b0, h: [[4, 12, 22, 10, .26], [-18, -6, 11, 3.2, .25]], fahrt: 'seil', fund: ['🦴', 'Knochen', 'Knochen'] },
    RAINBOW: { x: -357, z: -66, name: 'Regenbogen-Gipfel', icon: '🌈', top: 0xbdf0a0, rock: 0xd8b8e8, weg: 0xffe6f2, h: [[0, 10, 24, 9, .24], [20, -12, 9, 2.4, .2]], fahrt: 'rutsche', fund: ['💖', 'Leuchtherz', 'Leuchtherzen'] },
    DAMPF: { x: -343, z: -216, name: 'Grammophon-Hügel', icon: '🎞️', top: 0xb8b8b8, rock: 0x8a8a8a, weg: 0xe4e4e4, boden: 0xa6a6a6, h: [[0, 9, 23, 7.5, .3], [-20, -10, 10, 2.6, .25]], fahrt: 'rutsche', fund: ['🎬', 'Filmrolle', 'Filmrollen'] },
    DRACHEN: { x: 139, z: 382, name: 'Vulkan Glutkrone', icon: '🌋', top: 0x5a4c48, rock: 0x4a3f3f, weg: 0xa08a78, boden: 0x7fb45a, h: [[2, 9, 26, 12, .2], [-20, -14, 9, 2.6, .2]], krater: 1, fahrt: 'rutsche', fund: ['🥚', 'Drachen-Ei', 'Drachen-Eier'] },
    BAULAND: { x: 480, z: -159, name: 'Würfelberge', icon: '🧱', top: 0x7ccf5a, rock: 0x9a9aa2, weg: 0xd8c090, stufe: .5, h: [[2, 10, 24, 10, .2], [-20, -8, 12, 4, .2], [21, -14, 9, 3, .2]], fahrt: 'rutsche', fund: ['💎', 'Edelstein-Block', 'Edelstein-Blöcke'] },
    FUSSBALL: { x: -372, z: 153, name: 'Pokal-Hügel', icon: '🏆', top: 0x6cc85a, rock: 0xb0a490, weg: 0xf0f0f0, h: [[0, 9, 23, 7, .34], [20, -14, 9, 2.2, .3]], fahrt: 'rutsche', fund: ['⚽', 'Goldball', 'Goldbälle'] },
    MAERCHEN: { x: -188, z: -418, name: 'Bohnenranken-Tal', icon: '🌱', top: 0xa8e878, rock: 0xcbb0c8, weg: 0xf6d8e4, h: [[0, 9, 23, 8, .28], [-20, -12, 10, 3, .25], [20, -12, 9, 2.4, .2]], fahrt: 'rutsche', fund: ['🌹', 'Zauberrose', 'Zauberrosen'] },
    SCHLUESSEL: { x: -474, z: -283, name: 'Sternenklippe', icon: '🔑', top: 0x8a86c8, rock: 0x6a5f98, weg: 0xd8ccf0, boden: 0x86c88a, h: [[0, 11, 24, 11, .26], [-21, -10, 10, 3.4, .25]], fahrt: 'seil', fund: ['🌟', 'Sternsplitter', 'Sternsplitter'] },
    SCHWAMM: { x: 293, z: -508, name: 'Quallenwiese', icon: '🪼', top: 0xf0dca0, rock: 0xc8906a, weg: 0xffe9b8, boden: 0xeed9a0, h: [[2, 10, 22, 6.5, .28], [-20, -10, 11, 3, .3]], fahrt: 'rutsche', fund: ['🐚', 'Muschel', 'Muscheln'] },
    RAETSEL: { x: -413, z: 278, name: 'Hochland der Uralten', icon: '🗿', top: 0x9ec86a, rock: 0x9a9286, weg: 0xc8bca0, h: [[2, 11, 24, 11.5, .24], [-20, -8, 11, 4, .3], [20, -14, 9, 2.6, .25]], fahrt: 'seil', fund: ['🌀', 'Runenstein', 'Runensteine'] },
    ZOTIK: { x: 0, z: 516, name: 'Kristallschlucht', icon: '🔮', top: 0x4a9a7a, rock: 0x4a4878, weg: 0x9a8ac0, boden: 0x3f8a68, h: [[-8, 11, 20, 9, .24], [15, 6, 16, 7, .24]], fahrt: 'seil', fund: ['🔷', 'Mondkristall', 'Mondkristalle'] },
    RADIO: { x: 251, z: 314, name: 'Klanghügel', icon: '🎧', top: 0x5a7ac0, rock: 0x3a3f68, weg: 0x2a2a44, boden: 0x5aa86a, h: [[0, 10, 23, 8, .3], [20, -12, 9, 2.4, .25]], fahrt: 'rutsche', fund: ['🎵', 'Goldene Note', 'Goldene Noten'] },
    WUNSCH: { x: -662, z: -50, name: 'Sternschnuppen-Kap', icon: '🌠', top: 0xa8d870, rock: 0xc8a888, weg: 0xf4e0b0, h: [[2, 12, 22, 10, .24], [-20, -10, 11, 3, .25]], fahrt: 'seil', fund: ['⭐', 'Sternschnuppe', 'Sternschnuppen'] },
    TASCHI: { x: 422, z: 304, name: 'Wildgras-Safari', icon: '🌾', top: 0xa4d85a, rock: 0xb89a70, weg: 0xead6a0, h: [[2, 11, 22, 7.5, .3], [-20, -8, 12, 3.2, .3], [19, -14, 9, 2.6, .3]], fahrt: 'rutsche', fund: ['🥚', 'Taschi-Ei', 'Taschi-Eier'] },
    HUEPF: { x: -547, z: 303, name: 'Pilzgipfel', icon: '🍄', top: 0x7edc5a, rock: 0xd89a5a, weg: 0xffe08a, h: [[0, 11, 23, 9, .26], [-20, -10, 11, 3.6, .3], [20, -12, 10, 3, .3]], fahrt: 'rutsche', fund: ['🪙', 'Riesenmünze', 'Riesenmünzen'] },
    PRISMA: { x: 594, z: -232, name: 'Schwebende Prismen', icon: '💠', top: 0x9adcc0, rock: 0x8a86b8, weg: 0xe4e0f8, h: [[0, 10, 22, 8, .3], [-20, -12, 10, 3, .3]], fahrt: 'seil', fund: ['🔺', 'Prisma', 'Prismen'] },
    WALD: { x: -284, z: 758, name: 'Riesenbaum-Hain', icon: '🌳', top: 0x5fae4a, rock: 0x7a7468, weg: 0xb89868, boden: 0x5aa84a, h: [[0, 10, 24, 8, .3], [-20, -12, 10, 3.2, .3]], fahrt: 'rutsche', fund: ['🌰', 'Zaubereichel', 'Zaubereicheln'] }
  };
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), out = [];
  for (const [id, q] of Object.entries(LISTE)) {
    const O = BI[id]; if (!O || O.x == null) continue; const dx = q.x - O.x, dz = q.z - O.z, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, a = O.R - 5, b = d - R + 5;
    const G = Object.assign(q, { id: 'geb_' + id, welt: id, R, ux, uz, ry: Math.atan2(ux, uz), entry: { x: q.x - ux * (R - 9), z: q.z - uz * (R - 9) },
      bridge: { mx: O.x + ux * (a + b) / 2, mz: O.z + uz * (a + b) / 2, L: b - a, w: 7, ry: Math.atan2(ux, uz) } });
    G.at = (u, v) => ({ x: q.x - uz * u + ux * v, z: q.z + ux * u + uz * v }); G.lok = (x, z) => { const X = x - q.x, Z = z - q.z; return { u: -uz * X + ux * Z, v: ux * X + uz * Z }; };
    const S = q.h[0]; G.gipfel = { u: S[0], v: S[1], h: S[3] };
    /* Höhe des Geländes an der lokalen Stelle u|v */
    G.hoehe = (u, v) => { let y = 0; for (const [hu, hv, r, h, f] of q.h) { const e = Math.hypot(u - hu, v - hv); if (e >= r) continue; const w = Math.atan2(u - hu, v - hv), t = 1 - (e / r - f) / (1 - f); let k = h * smooth(Math.min(1, t)); if (t < 1 && t > .05) k += Math.sin(w * 5 + e * .5) * .28 * Math.min(1, t * 3) * Math.min(1, (1 - t) * 4); y = Math.max(y, k); }
      if (q.krater) { const e = Math.hypot(u - S[0], v - S[1]); if (e < 3.4) y -= 1.5 * smooth(1 - e / 3.4); }
      if (q.stufe && y > .1) y = Math.max(.02, Math.round(y / q.stufe) * q.stufe); return y; };
    G.floor = (x, z) => { const X = x - q.x, Z = z - q.z; if (X * X + Z * Z > R * R) return 0; return G.hoehe(-uz * X + ux * Z, ux * X + uz * Z); };
    /* Weg: von der Brücke einmal um den Berg herum auf den Gipfel */
    G.wegPts = [[0, -37], [0, -28], [S[0] * .3, -21]]; for (let i = 0; i <= 26; i++) { const t = i / 26, w = Math.PI + t * 5.4, r = (S[2] + 1) * (1 - t) + 2.6 * t; const u = S[0] + Math.sin(w) * r, v = S[1] + Math.cos(w) * r, e = Math.hypot(u, v), k = e > 32 ? 32 / e : 1; G.wegPts.push([u * k, v * k]); }
    /* Fahrt: vom Gipfel zum Strand (Rutsche spiralig, Seilbahn gerade), Achterbahn als Rundkurs */
    if (q.fahrt === 'bahn') { G.bahn = []; for (let i = 0; i < 40; i++) { const w = i / 40 * TAU, r = 24 + Math.sin(w * 2) * 3.5, u = S[0] * .6 + Math.sin(w) * r, v = 3 + Math.cos(w) * r; G.bahn.push([u, Math.max(G.hoehe(u, v) + 2.4, 5.5 + Math.sin(w * 3) * 3.6 + Math.sin(w) * 2.4), v]); } G.start = [G.bahn[20][0] - 7.5, 0, G.bahn[20][2] - 2.6]; }
    else if (q.fahrt === 'seil') { G.seil = [[S[0] + 2.2, S[3] + 2.6, S[1] - 1.5]]; const e = [S[0] + 12, 1.9, -25]; for (let i = 1; i <= 10; i++) { const t = i / 10; G.seil.push([G.seil[0][0] + (e[0] - G.seil[0][0]) * t, G.seil[0][1] + (e[1] - G.seil[0][1]) * t - Math.sin(t * Math.PI) * .9, G.seil[0][2] + (e[2] - G.seil[0][2]) * t]); } G.start = [G.seil[0][0], 0, G.seil[0][2]]; }
    else { G.rutsche = []; for (let i = 0; i <= 30; i++) { const t = i / 30, w = .5 - t * 7.4, r = 4.2 + (S[2] - 2) * t, u = S[0] + Math.sin(w) * r, v = S[1] + Math.cos(w) * r; const e = Math.hypot(u, v), k = e > 33 ? 33 / e : 1; G.rutsche.push([u * k, G.hoehe(u * k, v * k) + .55 + Math.sin(t * Math.PI) * .7, v * k]); } G.start = [G.rutsche[0][0], 0, G.rutsche[0][2]]; }
    out.push(G);
  }
  out.at = (x, z, pad) => out.find(G => Math.hypot(x - G.x, z - G.z) < G.R + (pad || 0)) || null;
  out.byWelt = id => out.find(G => G.welt === id) || null;
  return out;
})();

/* ---------- Bauen: Boden und Brücke liegen im Welt-Mesh. Gelände, Weg, Wahrzeichen und Pflanzen laufen zweimal:
   beim Start „still“ (nur Hindernisse, begehbare Platten, belegte Plätze – ohne Dreiecke) und mit Zeichnung erst, wenn man in die Nähe kommt (G.zeichne). ---------- */
BI.buildGebiete = function (c) {
  const { W, ROADY } = c, NIX = () => { }, LEER = new Proxy({ mt: 0, tx: 0 }, { get: (o, k) => k in o ? o[k] : (k === 'p' || k === 'n' || k === 'c') ? { push: NIX } : NIX }); let st = c.st, lamp = c.lamp, still = true; const TAU = Math.PI * 2, TX = BI.TEX, col = new THREE.Color(), col2 = new THREE.Color();
  const geo = g => { const q = g.index ? g.toNonIndexed() : g; return { p: q.attributes.position.array, n: q.attributes.normal.array }; };
  const cache = {}, C = (k, f) => cache[k] || (cache[k] = geo(f()));
  const LATHE = (k, pts, seg) => C('l' + k, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 24));
  const EXT = (k, draw, t) => C('e' + k, () => { const s = new THREE.Shape(); draw(s); const g = new THREE.ExtrudeGeometry(s, { depth: t || .3, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -(t || .3) / 2); return g; });
  const STERN = s => { for (let i = 0; i < 10; i++) { const r = i % 2 ? .48 : 1, w = i / 10 * TAU; s[i ? 'lineTo' : 'moveTo'](Math.sin(w) * r, Math.cos(w) * r); } s.closePath(); };
  const HERZ = s => { s.moveTo(0, -.9); s.bezierCurveTo(-1.5, .1, -1, 1.1, 0, .45); s.bezierCurveTo(1, 1.1, 1.5, .1, 0, -.9); };
  BI.gebForm = { LATHE, EXT, STERN, HERZ, C, nix: geo };
  for (const G of BI.GEBIETE) {
    const boden = G.boden || 0x86d86a; W.spots[G.id] = { x: G.entry.x, z: G.entry.z };
    c.st.disc(G.x, G.z, G.R + 9, 0, boden, 72); c.st.ring(G.x, G.z, G.R - 3, G.R + 9, .012, G.welt === 'DAMPF' ? 0xd0d0d0 : G.welt === 'DRACHEN' ? 0xe0c0a0 : 0xf6e6b4, 72); BI.buildIsleBridge(c, G);
    st = lamp = LEER; still = true; lauf(G, W, boden);
    G.zeichne = () => { const b = st = new BI.Batch(), l = lamp = new BI.Batch(); still = false; const alt = { ng: (W.noGrass || []).length, gw: W.gebWelt, pads: G.pads, fo: G.fundort, lv: G.lava, pl: G.platt };
      try { lauf(G, Object.assign(Object.create(W), { addCircle: NIX, addBox: NIX, addFloor: NIX, noGrass: [], gebWelt: [] }), boden); } finally { still = true; st = lamp = LEER; } G.pads = alt.pads; G.fundort = alt.fo; G.lava = alt.lv; G.platt = alt.pl; const g = new THREE.Group(); if (!b.empty) for (const m of BI.layerMeshes(b, 80)) g.add(m); if (!l.empty) g.add(l.mesh(W.lampMat)); return g; };
  }
  function lauf(G, W, boden) {
    G.pads = G.lava = G.platt = null; const rn = BI.rng(9000 + G.x * 3 + G.z | 0), H = G.hoehe, ry = G.ry, gp = G.gipfel;
    /* Zeichenhilfen: lokale Stelle u|v, dy über dem Boden */
    const D = { G, rn, W, st, lamp, H };
    D.y = (u, v) => H(u, v); D.p = (u, v) => G.at(u, v); D.fest = (u, v, r, h) => { const p = G.at(u, v); W.addCircle(p.x, p.z, r, false, (h || 4) + H(u, v)); };
    D.box = (u, v, dy, w, h, d, cc, yaw, rx, rz) => { const p = G.at(u, v); st.box(p.x, H(u, v) + dy, p.z, w, h, d, cc, ry + (yaw || 0), rx || 0, rz || 0); };
    D.cyl = (u, v, dy, rt, rb, h, cc, seg, rx, yaw, rz) => { const p = G.at(u, v); st.cyl(p.x, H(u, v) + dy, p.z, rt, rb, h, cc, seg || 14, rx || 0, ry + (yaw || 0), rz || 0); };
    D.cone = (u, v, dy, r, h, cc, seg) => { const p = G.at(u, v); st.cone(p.x, H(u, v) + dy, p.z, r, h, cc, seg || 12); };
    D.sph = (u, v, dy, r, cc, sx, sy, sz) => { const p = G.at(u, v); st.sph(p.x, H(u, v) + dy, p.z, r, cc, r > .8 ? 3 : 2, sx || 1, sy || 1, sz || 1); };
    D.licht = (u, v, dy, r, cc, sx, sy, sz) => { const p = G.at(u, v); lamp.sph(p.x, H(u, v) + dy, p.z, r, cc, 1, sx || 1, sy || 1, sz || 1); };
    D.form = (g, u, v, dy, s, cc, yaw, rx, rz, mt) => { if (still) return; const p = G.at(u, v), k = Array.isArray(s) ? s : [s, s, s]; st.tx = BI.NG.on ? 4 * (mt || 0) : 0; st._push(g, p.x, H(u, v) + dy, p.z, rx || 0, ry + (yaw || 0), rz || 0, k[0], k[1], k[2], cc, 0); };
    /* Rohr entlang absoluter lokaler Punkte [u, y, v] */
    D.rohr = (pts, r, cc, seg, rs, mt, zu) => { if (still) return; const cv = new THREE.CatmullRomCurve3(pts.map(q => { const p = G.at(q[0], q[2]); return new THREE.Vector3(p.x, q[1], p.z); }), !!zu); st.tx = BI.NG.on ? 4 * (mt || 0) : 0; st._push(geo(new THREE.TubeGeometry(cv, seg || pts.length * 4, r, rs || 8, !!zu)), 0, 0, 0, 0, 0, 0, 1, 1, 1, cc, 0); };
    D.deko = (n, u, v, s, yaw, cr) => { if (!still) return; const p = G.at(u, v); BI.Deko.add(n, p.x, H(u, v), p.z, s, yaw || 0, cr || 0); };
    D.welt = (n, u, v, s, yaw, cr) => { const p = G.at(u, v); (W.gebWelt || (W.gebWelt = [])).push([n, p.x, H(u, v), p.z, s, yaw || 0, 0]); if (cr) W.addCircle(p.x, p.z, cr, false, 4 + H(u, v)); };
    D.belegt = []; D.frei = (u, v, r) => Math.hypot(u, v) < 33 - r && D.belegt.every(q => Math.hypot(u - q[0], v - q[1]) > r + q[2]);
    D.platz = (u, v, r) => D.belegt.push([u, v, r]);
    /* ---- Gelände ---- */
    if (!still) { const N = G.stufe ? 72 : 60, cell = G.R * 2 / N, P = st.p, NR = st.n, CO = st.c, pos = (i, j) => { const u = -G.R + i * cell, v = -G.R + j * cell; return [u, v]; };
      const nrm = (u, v) => { const e = .5, nx = H(u - e, v) - H(u + e, v), nz = H(u, v - e) - H(u, v + e), l = Math.hypot(nx, 2 * e, nz); return [nx / l, 2 * e / l, nz / l]; };
      const put = (u, y, v, n, cc, tx, k) => { const p = G.at(u, v); P.push(p.x, y, p.z); NR.push(-G.uz * n[0] + G.ux * n[2], n[1], G.ux * n[0] + G.uz * n[2]); CO.push(cc.r * k + tx, cc.g * k, cc.b * k); };
      const face = (pts, flat) => { let mu = 0, mv = 0, mn = 0; const ns = pts.map(q => flat || nrm(q[0], q[2])); pts.forEach((q, i) => { mu += q[0] / 3; mv += q[2] / 3; mn += ns[i][1] / 3; });
        const y = H(mu, mv), fels = mn < .6, f = Math.min(1, y / (gp.h * .8)); col.set(fels ? G.rock : boden); if (!fels) col.lerp(col2.set(G.top), f); const tx = BI.NG.on ? 4 * (fels ? TX.fels : G.welt === 'SCHWAMM' ? TX.sand : TX.gras) : 0, k = .94 + (Math.abs(mu * 7.3 + mv * 3.7) % 1) * .1;
        /* Umlaufsinn nach oben */
        const [a, b, d] = pts, cr = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), o = cr < 0 ? [0, 1, 2] : [0, 2, 1]; for (const i of o) put(pts[i][0], pts[i][1], pts[i][2], ns[i], col, tx, k); };
      if (!G.stufe) { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = [pos(i, j), pos(i + 1, j), pos(i + 1, j + 1), pos(i, j + 1)].map(([u, v]) => { const y = H(u, v); return [u, y > 0 ? y : -.06, v]; }); if (q.every(e => e[1] <= 0)) continue; face([q[0], q[1], q[2]]); face([q[0], q[2], q[3]]); } }
      else { /* Würfelwelt: flache Stufen mit senkrechten Kanten */
        const T = {}; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const [u, v] = pos(i + .5, j + .5); T[i + ',' + j] = H(u, v); }
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const y = T[i + ',' + j]; if (y < .05) continue; const [u, v] = pos(i + .5, j + .5), p = G.at(u, v), low = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => T[(i + a) + ',' + (j + b)] || 0)), hh = Math.max(.12, y - low); st.mt = TX.gras; st.tx = 4 * TX.gras; const ck = (i + j) % 2 ? .97 : 1.03; col.set(boden).lerp(col2.set(G.top), y / gp.h).multiplyScalar(ck);
          st.mt = -1; st.box(p.x, y - .12, p.z, cell, .12, cell, col.getHex(), ry); if (hh > .14) st.box(p.x, y - hh, p.z, cell - .01, hh - .11, cell - .01, y > gp.h * .55 ? ((i * 7 + j * 3) % 5 ? 0x9a9aa2 : 0x8a8a94) : ((i * 3 + j) % 4 ? 0x9a6b42 : 0x8a5c38), ry); st.mt = 0; } }
    }
    /* ---- Weg (weich aufgelegt) mit Randsteinen, kein Gras darauf ---- */
    { const cv = new THREE.CatmullRomCurve3(G.wegPts.map(q => new THREE.Vector3(q[0], 0, q[1]))), n = 130, w = 1.5, q = cv.getSpacedPoints(n), KIES = C('kies', () => new THREE.IcosahedronGeometry(1, 1)); col.set(G.weg); const tx = BI.NG.on ? 4 * (G.welt === 'WALD' ? TX.holz : TX.pflaster) : 0;
      if (!G.stufe && !still) for (let i = 0; i < n; i++) { const a = q[i], b = q[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, sx = -(b.z - a.z) / d, sz = (b.x - a.x) / d, b2 = q[Math.min(n, i + 2)], d2 = Math.hypot(b2.x - b.x, b2.z - b.z) || 1, tx2 = i < n - 1 ? -(b2.z - b.z) / d2 : sx, tz2 = i < n - 1 ? (b2.x - b.x) / d2 : sz;
        for (let k = -2; k < 2; k++) { const F = [[a.x + sx * k * w / 2, a.z + sz * k * w / 2], [b.x + tx2 * k * w / 2, b.z + tz2 * k * w / 2], [b.x + tx2 * (k + 1) * w / 2, b.z + tz2 * (k + 1) * w / 2], [a.x + sx * (k + 1) * w / 2, a.z + sz * (k + 1) * w / 2]].map(e => [e[0], H(e[0], e[1]) + .07, e[1]]);
          for (const t of [[0, 1, 2], [0, 2, 3]]) { const [A, B, D2] = t.map(z => F[z]), cr = (B[2] - A[2]) * (D2[0] - A[0]) - (B[0] - A[0]) * (D2[2] - A[2]), o = cr < 0 ? [A, B, D2] : [A, D2, B]; for (const e of o) { const p = G.at(e[0], e[2]); st.p.push(p.x, e[1], p.z); st.n.push(0, 1, 0); const kk = Math.abs(k + .5) > 1 ? .86 : 1; st.c.push(col.r * kk + tx, col.g * kk, col.b * kk); } } } }
      for (let i = 0; i < n; i += 4) { const a = q[i], b = q[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z) || 1; D.platz(a.x, a.z, 1.7); const p = G.at(a.x, a.z); (W.noGrass = W.noGrass || []).push({ x: p.x, z: p.z, r: 1.9 }); if (!G.stufe) for (const sd of [-1, 1]) { const s = .26 + rn() * .12; D.form(KIES, a.x - (b.z - a.z) / d * sd * 1.75, a.z + (b.x - a.x) / d * sd * 1.75, .06, [s * 1.2, s * .7, s], G.rock, i); } }
      /* Laternen am Weg */
      for (let i = 14; i < n - 8; i += 17) { const a = q[i], b = q[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z) || 1, u = a.x - (b.z - a.z) / d * 2.5, v = a.z + (b.x - a.x) / d * 2.5, p = G.at(u, v); if (Math.hypot(u, v) < 34) BI.laterne(st, lamp, p.x, H(u, v), p.z, 2.9, BI.LATERNEN[G.welt], 0xffe2a0, 0); } }
    /* Eingang: Platz und Torbogen */
    D.platz(0, -30, 7); D.platz(gp.u, gp.v, 5.4); D.platz(G.start[0], G.start[2], 3); G.D = D;
    (BI.GEB_BAU[G.welt] || (() => { }))(D);
    fahrt(D); pflanzen(D); D.G = G;
    /* Verstecke für die Fundstücke: freie Stellen, gut verteilt */
    G.fundort = []; if (still) for (let t = 0; t < 900 && G.fundort.length < 8; t++) { const w = rn() * TAU, r = 6 + Math.sqrt(rn()) * 26, u = Math.sin(w) * r, v = Math.cos(w) * r, p = G.at(u, v); if (!W.free(p.x, p.z, .8) || D.belegt.some(q => q[2] > 2.5 && Math.hypot(u - q[0], v - q[1]) < q[2]) || G.fundort.some(q => Math.hypot(q.u - u, q.v - v) < 8.5)) continue; G.fundort.push({ u, v, x: p.x, z: p.z, y: H(u, v) }); }
  }
  /* Fahrten: Rutsche mit bunten Rändern, Seilbahn mit Masten, Achterbahn mit Schienen und Stützen */
  function fahrt(D) {
    const G = D.G, F = BI.GEB_FARBE[G.welt];
    const band = (pts, w, cc, dy) => { if (still) return; const V = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [q, -(b[2] - a[2]) / d, (b[0] - a[0]) / d]; });
      for (let k = 0; k < cc.length; k++) { const o0 = -w / 2 + w * k / cc.length, o1 = o0 + w / cc.length; col.set(cc[k]); for (let i = 0; i < V.length - 1; i++) { const m = (e, o) => { const p = G.at(e[0][0] + e[1] * o, e[0][2] + e[2] * o); return [p.x, e[0][1] + dy + Math.pow(Math.abs(o) / (w / 2), 3) * .28, p.z]; }, A = m(V[i], o0), B = m(V[i + 1], o0), C2 = m(V[i + 1], o1), E = m(V[i], o1); for (const T of [[A, B, C2], [A, C2, E], [A, C2, B], [A, E, C2]]) { const ux = T[1][0] - T[0][0], uy = T[1][1] - T[0][1], uz = T[1][2] - T[0][2], wx = T[2][0] - T[0][0], wy = T[2][1] - T[0][1], wz = T[2][2] - T[0][2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; for (const q of T) { st.p.push(q[0], q[1] - (ny < 0 ? .03 : 0), q[2]); st.n.push(nx / l, ny / l, nz / l); st.c.push(col.r, col.g, col.b); } } } } };
    if (G.rutsche) { const cv = new THREE.CatmullRomCurve3(G.rutsche.map(q => new THREE.Vector3(...q))), P = cv.getPoints(110).map(q => [q.x, q.y, q.z]); band(P, 1.9, F.rutsche, 0);
      const rand = sd => P.filter((q, i) => i % 3 === 0).map((q, i, L) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [q[0] - (b[2] - a[2]) / d * sd, q[1] + .3, q[2] + (b[0] - a[0]) / d * sd]; });
      for (const sd of [-1, 1]) D.rohr(rand(sd * 1.0), .13, F.rand, 110, 7); for (let i = 6; i < P.length - 4; i += 9) { const q = P[i], y = G.hoehe(q[0], q[2]); if (q[1] - y > .35) { const p = G.at(q[0], q[2]); st.cyl(p.x, y - .3, p.z, .14, .2, q[1] - y + .25, F.rand, 8); } if (i % 18 === 6) D.platz(q[0], q[2], 1.6); else D.platz(q[0], q[2], 1.3); }
      { const s = G.start; for (const sd of [-1, 1]) D.cyl(s[0] + sd * 1.1, s[2] + .2, 0, .1, .13, 2.6, F.rand, 10); D.box(s[0], s[2] + .2, 2.5, 2.7, .5, .3, F.rutsche[0]); D.licht(s[0], s[2] + .2, 3.25, .22, 0xffe27a); } }
    if (G.seil) { const a = G.seil[0], b = G.seil[10]; D.rohr(G.seil, .05, 0x3a3f4a, 30, 6); for (const [q, h] of [[a, 1.1], [b, .9]]) { for (const sd of [-1, 1]) D.cyl(q[0] + sd * 1.1, q[2], 0, .13, .18, q[1] - G.hoehe(q[0], q[2]) + h * .4, 0x8a5f3a, 10); D.box(q[0], q[2], q[1] - G.hoehe(q[0], q[2]) + .3, 2.8, .26, .3, F.rand); }
      D.box(a[0], a[2] + 1.4, 0, 2.6, .22, 2.4, 0xb8804c); D.platz(b[0], b[2], 3); for (const q of [a, b]) for (const sd of [-1, 1]) { const p = G.at(q[0] + sd * 1.1, q[2]); W.addCircle(p.x, p.z, .22, false, 14); } }
    if (G.bahn) { const cv = new THREE.CatmullRomCurve3(G.bahn.map(q => new THREE.Vector3(...q)), true), P = cv.getPoints(160).map(q => [q.x, q.y, q.z]), gl = sd => P.filter((q, i) => i % 3 === 0).map((q, i, L) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], d = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [q[0] - (b[2] - a[2]) / d * sd, q[1], q[2] + (b[0] - a[0]) / d * sd]; });
      for (const sd of [-.55, .55]) D.rohr(gl(sd), .09, 0xe8453c, 220, 6, TX.metall, true); D.rohr(P.filter((q, i) => i % 4 === 0).map(q => [q[0], q[1] - .4, q[2]]), .17, 0xffc83a, 200, 7, 0, true);
      for (let i = 0; i < P.length; i += 2) { const q = P[i], a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; const p = G.at(q[0], q[2]), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]); st.box(p.x, q[1] - .1, p.z, 1.3, .08, .16, 0x5a6070, Math.atan2(-G.uz * (b[0] - a[0]) + G.ux * (b[2] - a[2]), G.ux * (b[0] - a[0]) + G.uz * (b[2] - a[2]))); }
      for (let i = 0; i < P.length; i += 9) { const q = P[i], y = G.hoehe(q[0], q[2]); if (q[1] - y < 1 || D.belegt.some(z => z[2] < 2 && Math.hypot(z[0] - q[0], z[1] - q[2]) < 1.2)) continue; const p = G.at(q[0], q[2]); st.cyl(p.x, y - .2, p.z, .16, .24, q[1] - y - .2, 0xf4f4f8, 10); D.platz(q[0], q[2], 1); W.addCircle(p.x, p.z, .3, false, 14); }
      { const s = G.start; D.box(s[0], s[2], 0, 6, .3, 3, 0xb8804c); for (const sd of [-1, 1]) D.cyl(s[0] + sd * 2.7, s[2], 0, .13, .16, 3.4, 0xf4f4f8, 10); D.box(s[0], s[2], 3.3, 7, .2, 4, 0xe8453c, 0, .3); D.platz(s[0], s[2], 4); } }
  }
  /* Bäume, Büsche, Felsen, Blumen je Welt */
  function pflanzen(D) {
    const G = D.G, F = BI.GEB_FARBE[G.welt], rn = D.rn, los = (n, r, f, steil) => { for (let t = 0, k = 0; t < n * 30 && k < n; t++) { const w = rn() * TAU, e = 3 + Math.sqrt(rn()) * 30, u = Math.sin(w) * e, v = Math.cos(w) * e; if (!D.frei(u, v, r)) continue; const s = Math.max(Math.abs(D.H(u + 1, v) - D.H(u - 1, v)), Math.abs(D.H(u, v + 1) - D.H(u, v - 1))); if (s > (steil || 1.5)) continue; f(u, v, k); D.platz(u, v, r); k++; } };
    for (const [art, n] of F.baum) los(Math.round(n * 1.5), 1.6, (u, v, k) => { BI.GEB_BAUM[art](D, u, v, .85 + rn() * .45, rn); D.fest(u, v, .55, 5); });
    los(11, 1.4, (u, v, k) => { const s = .7 + rn() * .7; st.mt = TX.fels; for (let i = 0; i < 3; i++) { const a = (rn() - .5) * s, b = (rn() - .5) * s, q = s * (.75 - i * .18), y = .8 + rn() * .3; D.form(C('brocken', () => new THREE.IcosahedronGeometry(1, 2)), u + a, v + b, s * .28, [q * 1.2, q * y, q], G.rock, k + i, 0, 0, TX.fels); } st.mt = 0; D.fest(u, v, s * .9, 1.6); }, 3);
    los(24, .9, (u, v) => { const gr = F.busch; for (let i = 0; i < 3; i++) D.sph(u + (rn() - .5) * .9, v + (rn() - .5) * .9, .3, .5 + rn() * .25, gr, 1, .8, 1); });
    los(34, .7, (u, v) => { for (let i = 0; i < 5; i++) { const a = u + (rn() - .5) * 1.3, b = v + (rn() - .5) * 1.3, cc = F.blume[(rn() * F.blume.length) | 0], h = .28 + rn() * .2; const OK = C('okt', () => new THREE.OctahedronGeometry(1, 0)); D.form(C('halm3', () => new THREE.CylinderGeometry(.025, .035, 1, 3)), a, b, h / 2, [1, h, 1], 0x4c9c4a); for (let k = 0; k < 5; k++) { const w = k / 5 * TAU; D.form(OK, a + Math.sin(w) * .1, b + Math.cos(w) * .1, h + .02, [.075, .04, .11], cc, w); } D.form(OK, a, b, h + .05, .055, 0xffe27a); } });
  }
};

/* ---------- Laufzeit: Fahrten, Sprungpolster, Fundstücke, Wasser, Lava, Figuren ---------- */
BI.createGebiete = function (Q) {
  const { scene, W, A, fx, P, say, save, persist } = Q, K = { ride: null }, TAU = Math.PI * 2, L = BI.GEBIETE, F = BI.gebForm, mat = BI.mat(), V3 = THREE.Vector3;
  const S = () => { const s = save.geb || (save.geb = {}); for (const k of ['v', 's', 'g', 'r', 'm']) if (!s[k]) s[k] = {}; return s; };
  const stars = n => Q.addStars && Q.addStars(n), earn = id => Q.earn && Q.earn(id), hier = pad => P.x > 2800 ? null : L.at(P.x, P.z, pad), lok = (G, u, v, y) => { const p = G.at(u, v); return new V3(p.x, y, p.z); };
  const TEXTE = {
    PARK: ['Loopi', ['Willkommen am Achterbahn-Berg! Steig am roten Bahnhof ein und halt dich fest. 🎢', 'Oben im Zelt weht unsere Fahne. Von dort siehst du den ganzen Park!']],
    CITY: ['Skyla', ['Das ist das Skyline-Ufer. Das Riesenrad dreht sich Tag und Nacht. 🎡', 'Oben am Aussichtshügel startet die Seilbahn zum Strand.']],
    PUPS: ['Kapitänin Kira', ['Ahoi! Vom Rettungsturm sehen wir jedes Boot. 🛟', 'Die Robben am Strand heißen Flipp und Flopp. Sie mögen Besuch.']],
    RAINBOW: ['Iris', ['Rutsch auf dem Regenbogen hinunter, er ist ganz weich! 🌈', 'Das große Herz ist für alle, die heute hier sind.']],
    DAMPF: ['Regisseur Otto', ['Kamera läuft! Auf diesem Hügel ist alles wie im alten Stummfilm. 🎬', 'Die Rutsche ist ein echter Filmstreifen.']],
    DRACHEN: ['Glutforscherin Runa', ['Vorsicht, warm! Die Lava leuchtet, aber der Weg ist sicher. 🌋', 'Auf den Geysiren springst du höher als ein Drache.', 'Im Nest liegen drei Dracheneier. Psst!']],
    BAULAND: ['Blocki', ['Hier ist jeder Berg aus Würfeln. Zähl mal die Stufen! 🧱', 'Auf den grünen Blöcken hüpfst du bis zur nächsten Terrasse.']],
    FUSSBALL: ['Trainer Toni', ['Der größte Pokal der Welt! Wer oben ist, darf jubeln. 🏆', 'Ich habe acht goldene Bälle verschossen. Findest du sie?']],
    MAERCHEN: ['Gärtnerin Rosalind', ['Aus einer kleinen Bohne wurde diese Ranke. Sie wächst bis in die Wolken! 🌱', 'Im großen Buch steht: Wer teilt, wird glücklich.']],
    SCHLUESSEL: ['Sternwächter Orin', ['Dieser Schlüssel hat die Sterne aufgeschlossen. 🔑', 'Nimm die Seilbahn, wenn du es eilig hast.']],
    SCHWAMM: ['Perla', ['Blubb! Auf den rosa Quallen kann man springen. 🪼', 'In der Riesenmuschel schläft die größte Perle der Bucht.']],
    RAETSEL: ['Hüter Tarik', ['Die Steine leuchten seit tausend Jahren. 🗿', 'Vom Gipfel gleitest du mit der Seilbahn bis zum Strand.']],
    ZOTIK: ['Selune', ['Die Hängebrücke führt von Gipfel zu Gipfel. Trau dich! 🔮', 'Bei Nacht singen die Kristalle ganz leise.']],
    RADIO: ['DJ Welle', ['Lauf über die Tasten, dann machst du Musik! 🎹', 'Der größte Kopfhörer der Welt steht oben auf dem Hügel. 🎧']],
    WUNSCH: ['Estrella', ['Hier ist eine Sternschnuppe gelandet. Wünsch dir etwas! 🌠', 'Die Laternen tragen Wünsche aufs Meer.']],
    TASCHI: ['Rangerin Fenja', ['Im hohen Gras verstecken sich wilde Taschis. Leise! 🌾', 'Acht Taschi-Eier sind hier versteckt. Hilfst du mir suchen?']],
    HUEPF: ['Hoppel-Hanna', ['Von Pilz zu Pilz bis ganz nach oben! 🍄', 'Auf den roten Polstern springst du doppelt so hoch.']],
    PRISMA: ['Lumi', ['Das Prisma macht aus weißem Licht alle Farben. 💠', 'Über die schwebenden Platten kommst du zur Himmelsinsel.']],
    WALD: ['Waldhüter Birk', ['Dieser Baum ist älter als alle Inseln. Die Treppe führt zum Ausguck. 🌳', 'Durch den hohlen Stamm passt sogar ein Bär.']]
  };
  /* ---- Fundstücke: ein Mesh je Gebiet, je Stück eine Instanz ---- */
  const FUND = (() => { const m = (f, c, k) => [f, c, k || [.42, .42, .42]], st = () => F.EXT('stern', F.STERN), kr = () => F.C('okt', () => new THREE.OctahedronGeometry(1, 0)), ei = () => F.LATHE('eiA', [[.001, -1.2], [.6, -1], [.95, -.35], [.85, .4], [.45, 1.05], [.001, 1.25]], 18), mu = () => F.LATHE('muenze', [[.001, -.14], [.8, -.14], [1, -.1], [1, .1], [.8, .14], [.001, .14]], 30);
    return { PARK: m(st(), 0xffc83a), CITY: m(mu(), 0xffc83a), PUPS: m(F.LATHE('kno', [[.001, -1], [.42, -.95], [.5, -.7], [.24, -.5], [.24, .5], [.5, .7], [.42, .95], [.001, 1]], 16), 0xfff3dc), RAINBOW: m(F.EXT('herz', F.HERZ), 0xff4f8a), DAMPF: m(mu(), 0xe8e8e8), DRACHEN: m(ei(), 0xff6a3a, [.36, .36, .36]), BAULAND: m(F.C('wu', () => new THREE.BoxGeometry(1.4, 1.4, 1.4)), 0x6ae0ff, [.36, .36, .36]), FUSSBALL: m(F.C('ku', () => new THREE.SphereGeometry(1, 18, 12)), 0xffc83a, [.36, .36, .36]), MAERCHEN: m(F.EXT('blu', s => { for (let i = 0; i <= 40; i++) { const w = i / 40 * TAU, r = .75 + Math.cos(w * 5) * .25; s[i ? 'lineTo' : 'moveTo'](Math.sin(w) * r, Math.cos(w) * r); } }), 0xff4f7a), SCHLUESSEL: m(st(), 0x9fd8ff), SCHWAMM: m(F.EXT('fae', s => { s.moveTo(0, -1); s.absarc(0, 0, 1, -2.6, -.5 + Math.PI, false); s.closePath(); }, .3), 0xffb0c8), RAETSEL: m(kr(), 0x3fd8c8, [.36, .5, .36]), ZOTIK: m(kr(), 0xb48aff, [.32, .55, .32]), RADIO: m(F.EXT('note', s => { s.moveTo(-.1, -.6); s.lineTo(-.1, 1); s.lineTo(.75, .75); s.lineTo(.75, .4); s.lineTo(.12, .6); s.lineTo(.12, -.6); s.absarc(-.24, -.62, .36, 0, 6.28, false); }, .25), 0xffc83a, [.5, .5, .5]), WUNSCH: m(st(), 0xffe27a), TASCHI: m(ei(), 0xffa04a, [.36, .36, .36]), HUEPF: m(mu(), 0xffc928, [.6, .6, .6]), PRISMA: m(F.C('tetra', () => new THREE.ConeGeometry(1, 1.7, 3)), 0xffa8e0, [.4, .4, .4]), WALD: m(F.LATHE('eichel', [[.001, -1], [.5, -.7], [.7, -.1], [.72, .1], [.8, .15], [.75, .5], [.4, .8], [.1, .9], [.08, 1.2], [.001, 1.2]], 20), 0xd89a50, [.4, .4, .4]) }; })();
  const liegend = { CITY: 1, DAMPF: 1, HUEPF: 1 }, dummy = new THREE.Object3D(), geoVon = q => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(q.n), 3)); return g; };
  /* Wasserband: folgt dem Gelände, Streifen wandern */
  const wasser = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#5cbfe6'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (.18 + (i * 7 % 10) * .05) + ')'; const x = i * 37 % 62, y = i * 53 % 120, h = 14 + i % 5 * 8; for (const o of [-128, 0]) g.fillRect(x, y + o, 2 + i % 3, h); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const lavaT = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ff5a14'; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 46; i++) { g.fillStyle = ['#ffb02a', '#ffe070', '#d83008'][i % 3]; const x = i * 41 % 60, y = i * 59 % 128, r = 3 + i % 6; for (const o of [-128, 0, 128]) { g.beginPath(); g.ellipse(x, y + o, r, r * 1.9, 0, 0, TAU); g.fill(); } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const mWasser = new THREE.MeshLambertMaterial({ map: wasser, side: THREE.DoubleSide }), mLava = new THREE.MeshBasicMaterial({ map: lavaT, side: THREE.DoubleSide });
  const bandMesh = (G, pts, w, m, dy) => { const pos = [], uv = [], ix = [], q = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) q.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / 3, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / 3]); q.push(pts[pts.length - 1]); let l = 0; q.forEach((e, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) l += Math.hypot(e[0] - q[i - 1][0], e[1] - q[i - 1][1]); const ww = w * (.5 + .1 * Math.sin(i * .8)); for (let k = 0; k < 4; k++) { const o = (k / 3 * 2 - 1) * ww, u = e[0] - (b[1] - a[1]) / d * o, v = e[1] + (b[0] - a[0]) / d * o, p = G.at(u, v); pos.push(p.x, Math.max(G.hoehe(e[0], e[1]), G.hoehe(u, v)) + dy, p.z); uv.push(k / 3 * w / 2, -l / 4); } if (i) for (let k = 0; k < 3; k++) { const n = i * 4 + k; ix.push(n - 4, n - 3, n, n - 3, n + 1, n); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
  for (const q of W.faelle || []) scene.add(bandMesh(q.G, q.pts, q.w, mWasser, .1)); /* Wasserfälle der alten Inseln (js/maerchen.js) */
  function bauen(G) { /* erst wenn man in die Nähe kommt */
    const g = G.grp = new THREE.Group(); scene.add(g); G.dyn = []; g.add(G.zeichne());
    { const [f, c, k] = FUND[G.welt], m = new THREE.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: .28, shininess: 70 }), im = new THREE.InstancedMesh(geoVon(f), m, G.fundort.length); im.frustumCulled = false; im.userData.k = k; G.im = im; g.add(im); }
    if (G.bach) { g.add(bandMesh(G, G.bach.pts, G.bach.w, mWasser, .16)); const c = new THREE.Mesh(new THREE.CircleGeometry(G.teich[2], 30), mWasser), p = G.at(G.teich[0], G.teich[1]); c.rotation.x = -Math.PI / 2; c.position.set(p.x, .14, p.z); g.add(c); }
    for (const l of G.lava || []) g.add(bandMesh(G, l, 1.8, mLava, .16));
    if (G.rad) { const r = G.rad, b = new BI.Batch(1), rg = new THREE.Group(), p = G.at(r.u, r.v), kab = []; for (const z of [-.8, .8]) { b._push(F.C('tor0.02', () => new THREE.TorusGeometry(1, .02, 8, 56)), 0, 0, z, 0, 0, 0, r.r, r.r, r.r, 0xf4f6fa, 0); b._push(F.C('tor0.012', () => new THREE.TorusGeometry(1, .012, 6, 50)), 0, 0, z, 0, 0, 0, r.r * .72, r.r * .72, r.r, 0x6ae0ff, 0); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; b.box(Math.sin(w) * r.r / 2, Math.cos(w) * r.r / 2 - r.r / 2, z, .09, r.r, .09, 0xdfe6f2, 0, 0, -w); } } b._push(F.C('nab', () => new THREE.CylinderGeometry(1, 1, 1, 20)), 0, 0, 0, Math.PI / 2, 0, 0, .7, 3, .7, 0xffc83a, 0); rg.add(b.mesh(mat)); for (let i = 0; i < 12; i++) { const kb = new BI.Batch(1), c = [0xe8453c, 0xffb03a, 0x3f8cff, 0x3ec46d, 0xb46aff, 0xff6fa8][i % 6]; kb.cyl(0, -1.7, 0, .75, .6, .7, c, 14); kb.cyl(0, -1, 0, .05, .05, .9, 0xffffff, 6); kb.cyl(0, -.25, 0, .1, .85, .4, c, 14); const m = kb.mesh(mat); rg.add(m); kab.push(m); } rg.position.set(p.x, r.y, p.z); rg.rotation.y = G.ry; g.add(rg); G.radG = rg; G.radW = 0; G.dyn.push(dt => { G.radW += dt * .16; rg.children[0].rotation.z = -G.radW; kab.forEach((m, i) => { const w = i / 12 * TAU + G.radW; m.position.set(Math.sin(w) * r.r, Math.cos(w) * r.r, 0); }); }); }
    if (G.bahn) { G.kurve = new THREE.CatmullRomCurve3(G.bahn.map(q => lok(G, q[0], q[2], q[1])), true); G.zug = [0, 1, 2].map(i => { const b = new BI.Batch(1); b.box(0, .12, 0, 1.3, .5, 1.7, [0x3f8cff, 0xffc83a, 0x3ec46d][i]); b.box(0, .62, -.7, 1.3, .7, .25, 0xffffff); b.box(0, .5, 0, 1.0, .18, .8, 0x2a3348); if (!i) { b.sph(0, .5, .95, .55, 0x3f8cff, 2, 1.1, .7, 1); b.sph(-.3, .72, 1.3, .13, 0xffffff, 1); b.sph(.3, .72, 1.3, .13, 0xffffff, 1); } const m = b.mesh(mat); g.add(m); return m; }); G.zugT = .47; }
    if (G.welt === 'SCHWAMM' || G.welt === 'SCHLUESSEL' || G.welt === 'WUNSCH' || G.welt === 'PRISMA') { const N = 9, art = G.welt, b = new BI.Batch(1); if (art === 'SCHWAMM') { b._push(F.LATHE('glocke', [[.001, .75], [.5, .62], [.8, .25], [.85, 0], [.6, .08], [.001, .2]], 20), 0, 0, 0, 0, 0, 0, 1, 1, 1, 0xffb0e0, 0); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU; b.cyl(Math.sin(w) * .45, -1.1, Math.cos(w) * .45, .06, .02, 1.2, 0xe88ac8, 5); } } else if (art === 'PRISMA') b._push(F.C('okt', () => new THREE.OctahedronGeometry(1, 0)), 0, 0, 0, 0, 0, 0, .45, .8, .45, 0xc9f0ff, 0); else if (art === 'WUNSCH') { b.cyl(0, 0, 0, .34, .28, .75, 0xffb45a, 12); b.cyl(0, .75, 0, .1, .34, .16, 0xff8a4a, 12); b.box(0, -.12, 0, .3, .06, .3, 0x8a5f3a); } else b._push(F.EXT('stern', F.STERN), 0, 0, 0, 0, 0, 0, .42, .42, .42, 0xffe27a, 0); const m0 = b.mesh(mat), im = new THREE.InstancedMesh(m0.geometry, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: art === 'SCHWAMM' ? 0x6a2a50 : 0x5a4a20 }), N); im.frustumCulled = false; g.add(im); G.dyn.push((dt, t) => { for (let i = 0; i < N; i++) { const w = i / N * TAU + t * .05, r = 10 + (i * 5 % 4) * 5, u = Math.sin(w) * r, v = Math.cos(w) * r, p = G.at(u, v); dummy.position.set(p.x, G.hoehe(u, v) + 4 + (i % 3) * 1.8 + Math.sin(t * .9 + i) * .7, p.z); dummy.rotation.set(0, t * .5 + i, 0); const k = art === 'SCHWAMM' ? 1 + Math.sin(t * 2.4 + i * 2) * .12 : 1; dummy.scale.set(k, 2 - k, k); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } im.instanceMatrix.needsUpdate = true; }); }
    if (G.taschis) BI.Deko.pack('taschis.bin', () => { if (G.grp !== g) return; G.tier = []; for (const [n, u, v] of G.taschis) { const q = BI.Deko.G[n]; if (!q) continue; const m = new THREE.Mesh(q, mat), p = G.at(u, v); m.userData.geteilt = 1; m.scale.setScalar(.55); m.position.set(p.x, G.hoehe(u, v), p.z); g.add(m); G.tier.push([m, u, v]); } G.dyn.push((dt, t) => G.tier.forEach(([m, u, v], i) => { const w = t * .4 + i * 2, U = u + Math.sin(w) * 1.6, V = v + Math.cos(w * 1.3) * 1.6, p = G.at(U, V); m.position.set(p.x, G.hoehe(U, V) + Math.abs(Math.sin(t * 3 + i)) * .3, p.z); m.rotation.y = w + 1.57; })); });
    if (W.gebWelt && W.gebWelt.length) { const mine = W.gebWelt.filter(q => Math.hypot(q[1] - G.x, q[3] - G.z) < G.R); W.gebWelt = W.gebWelt.filter(q => !mine.includes(q)); if (mine.length) BI.Deko.welt(() => { for (const q of mine) BI.Deko.add(...q); BI.Deko.flush(scene, W, true); }); }
    zeigen(G);
  }
  const hat = (G, i) => (S().s[G.welt] || []).includes(i);
  function zeigen(G) { G.offen = G.fundort.map((q, i) => i).filter(i => !hat(G, i)); }
  /* ---- Aktionen ---- */
  K.near = function () {
    if (P.veh || K.ride) return null; const G = hier(0); if (!G) return null; const p = G.lok(P.x, P.z), g = G.gipfel;
    if (Math.hypot(p.u - G.start[0], p.v - G.start[2]) < (G.bahn ? 3.4 : 2.2) && P.y - G.hoehe(p.u, p.v) < 2.5) return { k: 'fahrt', label: G.bahn ? ['🎢', 'Achterbahn fahren'] : G.seil ? ['🚡', 'Mit der Seilbahn hinunter'] : ['🛝', 'Rutschen!'] };
    if (G.rad && Math.hypot(p.u - G.rad.u, p.v - (G.rad.v - 3.4)) < 2.6) return { k: 'rad', label: ['🎡', 'Riesenrad fahren'] };
    if (Math.hypot(p.u - g.u, p.v - (g.v - 2.6)) < 2.3 && P.y > g.h * .7) return { k: 'blick', label: ['🔭', 'Aussicht genießen'] };
    return null;
  };
  K.act = function (n) {
    const G = hier(0); if (!G || !n) return; const s = S();
    if (n.k === 'blick') { K.blick = 6; Q.cam && (Q.cam.idle = 0); A.star && A.star(); if (!s.g[G.welt]) { s.g[G.welt] = 1; stars(2); persist(); const m = Object.keys(s.g).length; say('🔭 ' + G.name + ' bezwungen! +2 ⭐ (' + m + ' von ' + L.length + ' Gipfeln)', 4200); if (m >= 5) earn('gipfel5'); if (m >= L.length) earn('gipfelall'); } else say('🔭 Was für eine Aussicht!', 2600); return; }
    if (!G.grp) bauen(G); A.whoosh && A.whoosh();
    if (n.k === 'rad') { K.ride = { G, art: 'rad', t: 0, dur: 20, w0: Math.PI - G.radW }; say('🎡 Gleich siehst du die ganze Stadt von oben!', 2800); }
    else if (G.bahn) { K.ride = { G, art: 'bahn', t: 0, dur: 17 }; say('🎢 Festhalten – es geht los!', 2400); }
    else { const pts = G.seil || G.rutsche; K.ride = { G, art: G.seil ? 'seil' : 'rutsche', t: 0, dur: G.seil ? 5.2 : 6.5, k: new THREE.CatmullRomCurve3(pts.map(q => lok(G, q[0], q[2], q[1]))) }; say(G.seil ? '🚡 Huiii!' : '🛝 Wiiii!', 1800); }
    if (!s.r[G.welt]) { s.r[G.welt] = 1; stars(1); persist(); }
  };
  K.busy = () => !!K.ride;
  function fahren(dt) {
    const r = K.ride, G = r.G, ch = Q.char(), g = ch.group; r.t += dt; const e = Math.min(1, r.t / r.dur); let p, h = P.h, nick = 0;
    if (r.art === 'rad') { const w = r.w0 + G.radW, R0 = G.rad, u = R0.u - Math.sin(w) * R0.r, y = R0.y + Math.cos(w) * R0.r - 1.55; if (e < 1) G.radW += dt * (TAU / r.dur - .16); p = lok(G, u, R0.v, y); h = G.ry + Math.PI; }
    else if (r.art === 'bahn') { const a = (G.zugT0 == null ? (G.zugT0 = G.zugT) : G.zugT0) + e * 2, q = G.kurve.getPointAt(a % 1), t = G.kurve.getTangentAt(a % 1); G.zugT = a % 1; p = q; p.y += .75; h = Math.atan2(t.x, t.z); nick = -t.y * .7; if (Math.random() < dt * 20) fx.emit(p.x, p.y, p.z, 0, 1, 0, .6, 20, 1, .9, .4, 3, .8); }
    else { const a = r.art === 'seil' ? e * e * .35 + e * .65 : e * e * .3 + e * .7, q = r.k.getPointAt(a), t = r.k.getTangentAt(a); p = q; h = Math.atan2(t.x, t.z); if (r.art === 'seil') p.y -= 2.3; else { p.y += .1; nick = -.45; if (Math.random() < dt * 24) fx.emit(p.x, p.y + .2, p.z, (Math.random() - .5) * 2, 1.4, (Math.random() - .5) * 2, .6, 20, 1, .95, .7, 6, .8); } }
    P.x = p.x; P.y = p.y; P.z = p.z; P.h = h; P.vy = 0; g.position.set(P.x, P.y, P.z); g.rotation.set(nick, h, 0); ch.pose(0, 0, false); const hoch = r.art === 'rad' ? -.5 : -2.8; ch.armL.rotation.set(hoch, 0, .25); ch.armR.rotation.set(hoch, 0, -.25);
    if (Q.cam && r.art !== 'rad') Q.cam.yaw += BI.angDiff(Q.cam.yaw, h + Math.PI) * Math.min(1, dt * 2.2);
    if (e >= 1) { K.ride = null; G.zugT0 = null; ch.armL.rotation.set(0, 0, 0); ch.armR.rotation.set(0, 0, 0); if (r.art === 'bahn' || r.art === 'rad') { const q = r.art === 'rad' ? G.at(G.rad.u, G.rad.v - 4) : G.at(G.start[0], G.start[2] - 1); P.x = q.x; P.z = q.z; } P.y = Math.max(0, W.groundY(P.x, P.z)); g.rotation.set(0, P.h, 0); fx.burst(P.x, P.y + .4, P.z, 16, [BI.C.gold, BI.C.white], 4, .9, 26, 6); A.pop && A.pop(); }
  }
  /* Sprungpolster: Schwung beim Landen (js/main.js fragt hier) */
  K.sprung = function () { const G = P.x > 2800 ? null : L.at(P.x, P.z, 0); if (!G || !G.pads) return 0; const p = G.lok(P.x, P.z); for (const q of G.pads) if (Math.hypot(p.u - q[0], p.v - q[1]) < 1.35) { A.boing && A.boing(); fx.burst(P.x, P.y + .4, P.z, 10, [BI.C.gold, BI.C.white, BI.C.pink], 4, .7, 24, 6); return q[2]; } return 0; };
  K.boden = (x, z) => { if (x > 2800) return 0; const G = L.at(x, z, 0); return G ? G.floor(x, z) : 0; };
  /* weit weg: Speicher wieder freigeben (geteilte Formen und Materialien bleiben) */
  const weg = G => { if (BI.DETAIL) BI.DETAIL = BI.DETAIL.filter(m => { let q = m; while (q.parent) q = q.parent === G.grp ? { weg: 1 } : q.parent; return !q.weg; }); G.grp.traverse(o => { if (o.isMesh && o.geometry && !o.userData.geteilt) o.geometry.dispose(); }); scene.remove(G.grp); G.grp = null; G.dyn = []; G.zug = G.radG = G.im = G.tier = null; };
  let bauT = 0, taste = -1;
  K.update = function (dt, t) {
    const raw = Math.min(dt, .1); bauT -= raw; wasser.offset.y -= raw * .55; lavaT.offset.y -= raw * .07;
    for (const G of L) { const d = Math.hypot(P.x - G.x, P.z - G.z); if (!G.grp) { if (d < 210 && bauT <= 0) { bauT = .6; bauen(G); break; } continue; } const vis = d < 260; if (d > 420) { weg(G); continue; } G.grp.visible = vis; if (!vis) continue;
      for (const f of G.dyn) f(raw, t);
      if (G.zug) { if (!(K.ride && K.ride.G === G)) G.zugT = (G.zugT + raw * .035) % 1; G.zug.forEach((m, i) => { const a = (G.zugT - i * .0145 + 1) % 1, q = G.kurve.getPointAt(a), s = G.kurve.getTangentAt(a); m.position.set(q.x, q.y + .1, q.z); m.rotation.set(-Math.asin(s.y), Math.atan2(s.x, s.z), 0, 'YXZ'); }); }
      const im = G.im, k = im.userData.k; let n = 0; for (const i of G.offen) { const q = G.fundort[i]; dummy.position.set(q.x, q.y + 1 + Math.sin(t * 2 + i) * .14, q.z); dummy.rotation.set(liegend[G.welt] ? Math.PI / 2 : 0, liegend[G.welt] ? 0 : t * 1.4 + i, liegend[G.welt] ? t * 1.4 + i : 0); dummy.scale.set(k[0], k[1], k[2]); dummy.updateMatrix(); im.setMatrixAt(n++, dummy.matrix); } im.count = n; im.instanceMatrix.needsUpdate = true; }
    if (K.ride) { fahren(raw); return; }
    if (K.blick > 0) { K.blick -= raw; if (Q.cam) { Q.cam.yaw += raw * 1.05; Q.cam.zoom0 == null && (Q.cam.zoom0 = Q.cam.zoom); Q.cam.zoom = BI.lerp(Q.cam.zoom, 1.7, raw * 2); } if (K.blick <= 0 && Q.cam && Q.cam.zoom0 != null) { Q.cam.zoom = Q.cam.zoom0; Q.cam.zoom0 = null; } }
    const G = hier(0); if (!G) { taste = -1; return; }
    const s = S(); if (!s.v[G.welt] && !P.veh) { s.v[G.welt] = 1; stars(1); persist(); const m = Object.keys(s.v).length; say(G.icon + ' Neues Gebiet entdeckt: ' + G.name + '! +1 ⭐', 4200); A.fanfare && A.fanfare(); if (m >= 5) earn('gebiete5'); if (m >= L.length) earn('gebieteall'); }
    if (!P.veh && G.grp) for (const i of G.offen) { const q = G.fundort[i]; if (Math.hypot(P.x - q.x, P.z - q.z) < 1.5 && Math.abs(P.y - q.y) < 2.6) { (s.s[G.welt] || (s.s[G.welt] = [])).push(i); zeigen(G); const m = s.s[G.welt].length, N = G.fundort.length; A.star && A.star(); fx.burst(q.x, q.y + 1, q.z, 18, [BI.C.gold, BI.C.white, BI.C.pink], 4, 1, 28, 4); if (m >= N) { stars(5); earn('finder'); if (L.every(z => (s.s[z.welt] || []).length >= z.fundort.length)) earn('finderall'); A.fanfare && A.fanfare(); say(G.fund[0] + ' Alle ' + N + ' ' + G.fund[2] + ' gefunden! +5 ⭐', 4600); } else { stars(1); say(G.fund[0] + ' ' + G.fund[1] + ' gefunden! ' + m + ' von ' + N + ' · +1 ⭐', 2600); } persist(); break; } }
    if (!s.m[G.welt] && s.g[G.welt] && s.r[G.welt] && (s.s[G.welt] || []).length >= G.fundort.length && !K.ride) { s.m[G.welt] = 1; stars(5); persist(); A.fanfare && A.fanfare(); fx.burst(P.x, P.y + 2, P.z, 50, [BI.C.gold, BI.C.white, BI.C.pink], 6, 1.4, 30, 6); setTimeout(() => say('🏅 ' + G.name + ' gemeistert! ' + TEXTE[G.welt][0] + ' ist stolz auf dich. +5 ⭐', 5200), 1800); } /* Gipfel, Fahrt und alle Fundstücke */
    if (G.klavier && !P.veh) { const p = G.lok(P.x, P.z); let i = -1; if (Math.abs(p.v + 17) < 1.7) i = G.klavier.findIndex(q => Math.abs(p.u - q[0]) < .55); if (i !== taste) { taste = i; if (i >= 0 && P.y < 1.2) { A.note && A.note(G.klavier[i][2], .45, 'triangle', .16); fx.burst(P.x, .4, P.z, 3, [BI.C.gold, BI.C.pink], 2, .6, 20, 1); } } }
  };
  K.people = function (folk) {
    const LOOK = [[0xff8a3a, 0x3d4a7a, 'cap', 'short'], [0x3fb8a8, 0x2a3348, 'none', 'pony'], [0xe8453c, 0xf4f4f8, 'none', 'curly'], [0x8a6bff, 0x4a3a7a, 'none', 'long'], [0x4cae52, 0x6b4a2a, 'cap', 'short']];
    L.forEach((G, i) => { const T = TEXTE[G.welt], q = LOOK[i % 5], p = G.at(2.6, -24.5), sw = G.welt === 'DAMPF', c = BI.makeChar({ shirt: sw ? 0x444444 : q[0], pants: sw ? 0x222222 : q[1], hair: [0x6b4423, 0x2a2230, 0xd8a050, 0x8a3a2a][i % 4], skin: [0xf3c9a0, 0xd8a070, 0x8a5a33, 0xf0c090][i % 4], hat: q[2], style: q[3], scale: .98 }); const h = G.ry + Math.PI + .4, y = G.hoehe(2.6, -24.5); c.group.position.set(p.x, y, p.z); c.group.rotation.y = h; scene.add(c.group);
      folk.push({ c, x: p.x, z: p.z, h, h0: h, p: { name: T[0], lines: [...T[1], 'Hier sind acht ' + G.fund[2] + ' versteckt. ' + G.fund[0] + ' Schau auch hinter Felsen und am Berg!'], i: 0 }, wait: 0, hop: 0, kid: false, fixed: true }); });
  };
  K.ziele = () => L.map(G => ({ id: G.id, icon: G.icon, name: G.name, at: () => ({ x: G.entry.x, z: G.entry.z }), cat: 'orte' }));
  K.log = function () {
    const s = S(), v = Object.keys(s.v).length, g = Object.keys(s.g).length, f = L.reduce((a, G) => a + (s.s[G.welt] || []).length, 0), N = L.reduce((a, G) => a + G.fundort.length, 0), r = Object.keys(s.r).length;
    const naechst = L.find(G => !s.v[G.welt]) || L.find(G => !s.g[G.welt]) || L.find(G => (s.s[G.welt] || []).length < G.fundort.length) || L[0];
    return { title: '🏔️ Neue Gebiete', count: v + ' von ' + L.length, rows: [
      { ok: v >= L.length, icon: naechst.icon, text: 'Gebiete entdecken: ' + v + ' von ' + L.length + (v < L.length ? ' (als Nächstes: ' + naechst.name + ')' : ''), dest: naechst.id },
      { ok: g >= L.length, icon: '🔭', text: 'Gipfel bezwingen: ' + g + ' von ' + L.length, dest: (L.find(G => !s.g[G.welt]) || L[0]).id },
      { ok: r >= L.length, icon: '🛝', text: 'Rutschen, Seilbahnen und Achterbahn fahren: ' + r + ' von ' + L.length, dest: (L.find(G => !s.r[G.welt]) || L[0]).id },
      { ok: f >= N, icon: '💎', text: 'Fundstücke sammeln: ' + f + ' von ' + N, dest: (L.find(G => (s.s[G.welt] || []).length < G.fundort.length) || L[0]).id },
      { ok: Object.keys(s.m).length >= L.length, icon: '🏅', text: 'Gebiete meistern (Gipfel, Fahrt und alle Fundstücke): ' + Object.keys(s.m).length + ' von ' + L.length, dest: (L.find(G => !s.m[G.welt]) || L[0]).id }] };
  };
  K.cheatAll = () => { const s = S(); for (const G of L) { s.v[G.welt] = s.g[G.welt] = s.r[G.welt] = s.m[G.welt] = 1; s.s[G.welt] = G.fundort.map((q, i) => i); if (G.grp) zeigen(G); } persist(); };
  K.person = w => TEXTE[w][0];
  K.dbg = { L, bauen };
  return K;
};
