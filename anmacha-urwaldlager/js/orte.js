/* Urwaldlager – Schauplätze der internationalen Ausgaben: Boden, Pflanzen, Licht, Wetterstimmung und Klang je Ort.
   Alle Orte und Ausgaben sind frei erfunden. Neue Orte: Eintrag in LISTE, Pflanzenteile siehe flora.js. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R;
  const Orte = UL.Orte = {};
  const LISTE = Orte.LISTE = {
    regenwald: {
      name: 'Regenwald', land: 'Australien', titel: 'Das Original', atmo: 'jungle', satz: 'Dichter Tropenwald, Wasserfall und Lagerfeuer. Hier hat alles angefangen.',
      boden: { a: 'moosgras', b: 'wald', farben: [0x4c5e24, 0x3c4a1e], farbeB: '.135,.098,.062', grund: 0.3, nass: 0.55 },
      pflanzen(e) {
        const { put, radius: r, ring } = e;
        if (ring) {
          put('fl_riese', 15, r + 5, r + 26, 19, 27, { shadow: true, immer: true, dicht: 5 }); put('fl_baum', 30, r + 2, r + 30, 10, 16, { shadow: true, dicht: 2.6 }); put('fl_baum2', 26, r + 4, r + 34, 9, 14, { shadow: true, dicht: 2.6 });
          put('palm2', 14, r + 1, r + 16, 8, 12, { shadow: true, dicht: 2.5 }); put('tree_palm', 14, r + 1, r + 20, 6, 10, { shadow: true, dicht: 2 }); put('fl_baumfarn', 20, r - 0.5, r + 12, 3, 5.5, { shadow: true, dicht: 1.6 });
          put('fl_fern', 230, r + 24, r + 80, 13, 24);
        }
        put('fl_banane', 26, r - 2, r + 12, 2.2, 4.2, { shadow: true, dicht: 1.2 }); put('fl_monstera', 60, r - 4, r + 9, 0.9, 1.9, { shadow: true }); put('fl_ohr', 34, r - 3, r + 9, 1.2, 2.4, { shadow: true }); put('fl_faecher', 40, r - 3, r + 12, 1.4, 2.9, { shadow: true });
        put('fl_farn', 120, r - 6, r + 10, 0.7, 1.5, { shadow: true }); put('fl_farn', 46, 4, r, 0.35, 0.75); put('bush_large', 60, r - 1, r + 16, 1.6, 3.2, { shadow: true }); put('bush', 40, 5, r + 6, 0.6, 1.2, { shadow: true });
        put('fl_bluete', 26, r - 3, r + 5, 1.1, 1.9); put('fl_gras', 330, 3, r + 12, 0.28, 0.7); put('fl_laub', 160, 1, r + 9, 0.4, 0.4, { tief: -0.012, margin: -2.2, tint: true }); put('ph_anthurium', 12, 5, r + 4, 0.6, 0.9); put('ph_calathea', 22, r - 5, r + 6, 0.7, 1.2);
        put('fl_fels', 16, r - 3, r + 14, 0.8, 2.6, { shadow: true, tief: 0.25 }); put('fl_fels2', 14, 5, r + 3, 0.2, 0.6, { shadow: true, tief: 0.08 }); put('fl_stamm', 7, r - 1, r + 8, 0.7, 1.0, { shadow: true });
      }
    },
    burg: {
      name: 'Burgruine', land: 'Wales', titel: 'Die Nebelburg', atmo: 'burg', satz: 'Kalte Mauern, Nebel und Fackeln. Hier spukt es, sagen die Leute im Tal.', sicht: 62, strahlen: 0.6,
      tod: { day: { hdr: 'dunst', env: 0.62, himmelI: 0.8, fog: 0x9fa9ab, sun: 0xe8ecee, sunI: 0.55, hemi: 0.45, scheibe: 0.4, dir: [26, 34, 24], strahl: 0.7 }, evening: { fog: 0x7a6a72, sun: 0xffa070, sunI: 0.8, himmelTon: 0xe0b0b8 }, night: { fog: 0x101a24 } },
      boden: { a: 'moosgras', b: 'schlamm', farben: [0x5a6a34, 0x485628], farbeB: '.125,.11,.09', grund: 0.22, nass: 0.9 },
      pflanzen(e) {
        const { put, radius: r, ring } = e;
        if (ring) { put('fl_eiche', 26, r + 9, r + 34, 9, 15, { shadow: true, dicht: 4 }); put('fl_kahl', 12, r + 6, r + 26, 7, 12, { shadow: true, dicht: 3 }); put('fl_fern', 170, r + 30, r + 78, 11, 18); Orte.burgring(e); }
        put('fl_farn', 60, r - 2, r + 12, 0.6, 1.1, { shadow: true }); put('bush', 50, r, r + 16, 0.8, 1.8, { shadow: true }); put('fl_gras', 620, 3, r + 18, 0.25, 0.65); put('fl_heide', 90, r - 4, r + 16, 0.4, 0.7); put('fl_laub', 90, 2, r + 8, 0.4, 0.4, { tief: -0.012, margin: -2 });
        put('fl_fels', 22, r - 2, r + 18, 0.8, 2.4, { shadow: true, tief: 0.25 }); put('fl_fels2', 26, 5, r + 5, 0.2, 0.6, { shadow: true, tief: 0.08 });
      }
    },
    savanne: {
      name: 'Savanne', land: 'Südafrika', titel: 'Glut und Staub', atmo: 'savanne', satz: 'Goldenes Gras, Schirmakazien und rote Erde. Nachts brüllt es ganz in der Nähe.', sicht: 130, strahlen: false,
      tod: { day: { fog: 0xd8c39a, sun: 0xffdca0, sunI: 1.65, env: 0.55, ground: 0x7a5a30, dir: [34, 38, 18] }, evening: { fog: 0xd8875a, sun: 0xff8a3c, himmelTon: 0xffb48a }, night: { fog: 0x101a2a } },
      boden: { a: 'sand', b: 'sand', farben: [0x9a7440, 0xb08a50], farbeB: '.36,.17,.085', grund: 0.3, nass: 0, sa: '.4' },
      pflanzen(e) {
        const { put, radius: r, ring } = e;
        if (ring) { put('fl_akazie', 20, r + 3, r + 46, 6, 10, { shadow: true, dicht: 6, immer: true }); put('fl_affenbrot', 4, r + 8, r + 34, 11, 14, { shadow: true, dicht: 16, immer: true }); put('fl_akazie', 60, r + 40, r + 84, 6, 9, { dicht: 4 }); Orte.tafelberg(e); }
        put('fl_duerr', 900, 4, r + 34, 0.4, 1.15); put('fl_duerrbusch', 44, r - 3, r + 26, 0.7, 1.7, { shadow: true }); put('fl_aloe', 24, r - 5, r + 10, 0.5, 1.2, { shadow: true });
        put('fl_felsrot', 24, r - 3, r + 26, 0.7, 3.2, { shadow: true, tief: 0.3 }); put('fl_termiten', 9, r, r + 16, 1.2, 2.8, { shadow: true, tief: 0.1 });
      }
    },
    insel: {
      name: 'Tropeninsel', land: 'Malaysia', titel: 'Die Schiffbrüchigen', atmo: 'insel', satz: 'Weißer Sand, Palmen und ein altes Wrack. Paradies, bis der Regen kommt.', sicht: 150, strahlen: 0.4,
      tod: { day: { fog: 0xb8dbe2, sun: 0xfff0cc, sunI: 1.6, env: 0.62, ground: 0x9a8a60, dir: [28, 46, 24] }, evening: { fog: 0xe09a78 }, night: { fog: 0x0c2030 } },
      boden: { a: 'sand', b: 'sand', farben: [0xcdb68a, 0xd8c59c], farbeB: '.50,.42,.30', grund: 0.2, nass: 0.1, sa: '.4' }, wasser: true,
      pflanzen(e) {
        const { put, radius: r, ring } = e;
        if (ring) { put('palm2', 30, r + 1, r + 17, 8, 13, { shadow: true, dicht: 2.2, immer: true }); put('coconut1', 18, r, r + 18, 6, 10, { shadow: true, dicht: 2 }); put('fl_baum2', 14, r + 5, r + 16, 7, 11, { shadow: true, dicht: 3 }); put('fl_mangrove', 16, r + 15, r + 23, 4, 7, { shadow: true, dicht: 3 }); Orte.strand(e); }
        put('fl_faecher', 40, r - 2, r + 14, 1.2, 2.6, { shadow: true }); put('fl_banane', 14, r, r + 12, 2, 3.6, { shadow: true }); put('bush_large', 40, r, r + 16, 1.3, 2.4, { shadow: true }); put('fl_gras', 170, r - 5, r + 14, 0.3, 0.7); put('fl_bluete', 16, r - 1, r + 6, 0.9, 1.6); put('fl_laub', 40, r - 4, r + 6, 0.4, 0.4, { tief: -0.012, margin: -1 });
        put('fl_fels', 14, r - 3, r + 16, 0.7, 2.4, { shadow: true, tief: 0.25 }); put('fl_fels2', 16, 5, r + 3, 0.15, 0.45, { shadow: true, tief: 0.06 });
      }
    }
  };
  Orte.aktuell = () => { const q = UL.query.get('ort'), S = UL.Show && UL.Show.S; return LISTE[q] ? q : LISTE[UL.ortJetzt] ? UL.ortJetzt : S && LISTE[S.ort] ? S.ort : 'regenwald'; };
  // Ausgaben für die Auswahl: die Schauplätze und das Studio
  Orte.STUDIO = { id: 'studio', name: 'TV-Studio', kurz: 'Studio', land: 'Live-Show', titel: 'Die große Bühne', satz: 'LED-Wand, Scheinwerfer und volles Publikum. Das Camp steht mitten im Studio.' };
  const KURZ = { burg: 'Burg', insel: 'Insel' };
  Orte.ALLE = Object.entries(LISTE).map(([id, o]) => ({ id, name: o.name, kurz: KURZ[id] || o.name, land: o.land, titel: o.titel, satz: o.satz })).concat(Orte.STUDIO);
  Orte.name = (theme, ort) => theme === 'studio' ? 'TV-Studio' : (LISTE[ort] || LISTE.regenwald).name;
  Orte.get = id => LISTE[id] || LISTE[Orte.aktuell()];

  const mauer = (c = 0x9a9488) => R.mat(c, { art: 'mauer' });
  // Burgruine: halb zerfallene Ringmauer mit Zinnen, zwei Türme und ein Torbogen hinter dem Spielfeld
  Orte.burgring = ({ radius: r, H, rng, scene }) => {
    const M = mauer(), M2 = mauer(0x827c72), g = new T.Group(), R0 = r + 4.5, n = 30;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + 0.1, zer = R.n3(i * 0.45, 3, 1), h = zer < 0.3 ? 0.6 + zer * 2 : 2.6 + zer * 3.6; if (zer < 0.2) continue;
      const w = R0 * 6.283 / n + 0.12, x = Math.cos(a) * R0, z = Math.sin(a) * R0, y = H(x, z) - 0.7, m = new T.Mesh(new T.BoxGeometry(w, h, 1.1), i % 3 ? M : M2); m.position.set(x, y + h / 2, z); m.rotation.y = -a + Math.PI / 2; g.add(m);
      if (h > 3.6) for (const s of [-1, 0, 1]) { if (rng.next() < 0.25) continue; const q = new T.Mesh(new T.BoxGeometry(w * 0.2, 0.62, 1.12), M); q.position.set(x + Math.cos(a + 1.571) * s * w * 0.34, y + h + 0.3, z + Math.sin(a + 1.571) * s * w * 0.34); q.rotation.y = m.rotation.y; g.add(q); }
      if (zer < 0.5) for (let k = 0; k < 4; k++) { const d = R.fels(0.4 + rng.next() * 0.7, 0.4 + rng.next() * 0.3, 0.6, k + 1, 0x8c867a), q = R0 - 0.8 - rng.next() * 1.6, b = a + (rng.next() - 0.5) * 0.2; d.position.set(Math.cos(b) * q, H(Math.cos(b) * q, Math.sin(b) * q) + 0.1, Math.sin(b) * q); g.add(d); }
    }
    for (const [a, h, rr] of [[-2.1, 11, 2.7], [-0.95, 8.2, 2.3], [2.3, 7, 2.2]]) {
      const x = Math.cos(a) * (R0 + 0.8), z = Math.sin(a) * (R0 + 0.8), y = H(x, z) - 0.8, t = new T.Mesh(new T.CylinderGeometry(rr, rr * 1.12, h, 30, 1), M); t.position.set(x, y + h / 2, z); g.add(t);
      const k = new T.Mesh(new T.CylinderGeometry(rr * 1.14, rr * 1.02, 0.7, 30), M2); k.position.set(x, y + h + 0.2, z); g.add(k);
      for (let i = 0; i < 12; i++) { if (rng.next() < 0.25) continue; const b = i / 12 * 6.283, q = new T.Mesh(new T.BoxGeometry(0.62, 0.8, 0.4), M); q.position.set(x + Math.cos(b) * rr * 1.0, y + h + 0.9, z + Math.sin(b) * rr * 1.0); q.rotation.y = -b + 1.571; g.add(q); }
      for (let i = 0; i < 3; i++) { const b = Math.atan2(-z, -x) + (i - 1) * 0.5, f = new T.Mesh(new T.BoxGeometry(0.34, 1.2, 0.3), new T.MeshBasicMaterial({ color: new T.Color(0.02, 0.018, 0.02) })); f.position.set(x + Math.cos(b) * rr * 1.03, y + h * (0.45 + i * 0.13), z + Math.sin(b) * rr * 1.03); f.rotation.y = -b + 1.571; g.add(f); }
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(g);
  };
  // Savanne: Tafelberg und rote Kuppen am Horizont
  Orte.tafelberg = ({ radius: r, H, scene, rng }) => {
    const m = R.mat(0xa8603a, { art: 'fels' });
    for (const [a, d, w, h] of [[-1.7, r + 86, 62, 34], [-0.7, r + 92, 40, 20], [2.4, r + 88, 52, 24], [0.9, r + 90, 34, 17]]) { const geo = R.felsGeo(5), o = new T.Mesh(geo, m); o.position.set(Math.cos(a) * d, h * 0.18, Math.sin(a) * d); o.scale.set(w / 2, h, w / 2.6); o.rotation.y = rng.next() * 6; scene.add(o); }
  };
  // Insel: Meer bis zum Horizont, steile Kalkfelsen mit Bewuchs, altes Wrack am Strand
  Orte.strand = ({ radius: r, H, scene, rng, oy }) => {
    const w = R.water(560, 560, 0x18a9b8, 0.94, { wellen: 0.4 }); w.position.y = oy - 0.75; scene.add(w); w.onBeforeRender = () => { w.userData.t.value = UL.Flora.t.value; };
    const m = R.mat(0xb8b2a0, { art: 'fels' }), baum = [];
    for (const [a, d, b, h] of [[-1.9, r + 78, 11, 34], [-1.62, r + 96, 15, 46], [-1.2, r + 84, 9, 27], [-0.35, r + 90, 13, 38], [0.6, r + 100, 16, 30], [2.0, r + 88, 11, 33], [2.7, r + 82, 9, 24], [3.6, r + 98, 15, 40]]) {
      const o = new T.Mesh(R.felsGeo(1 + Math.round(h) % 6), m), x = Math.cos(a) * d, z = Math.sin(a) * d; o.position.set(x, oy + h * 0.28, z); o.scale.set(b, h * 0.72, b * 0.8); o.rotation.y = h; scene.add(o);
      for (let i = 0; i < 9; i++) { const q = rng.next() * 6.28, e = rng.next() * 0.55; baum.push({ x: x + Math.cos(q) * b * e, y: oy + h * (0.92 - e * e * 0.7) - 1.5, z: z + Math.sin(q) * b * e * 0.8, ry: q, s: 0.6 + rng.next() * 0.4 }); }
    }
    scene.add(UL.A.instanced('fl_fern', baum, 12, { tint: true }));
    const wr = new T.Group(), hz = R.mat(0x5c4836), a = -2.05, d = r + 11.5; for (let i = 0; i < 9; i++) { const c = new T.CatmullRomCurve3([-1, -0.72, 0, 0.72, 1].map((s, k) => new T.Vector3(s * (2.3 - Math.abs(i - 4) * 0.32), [2.6, 1, 0, 1, 2.6][k] * (0.75 + ((i * 37) % 7) * 0.05), i * 1.05 - 4.2))); wr.add(new T.Mesh(new T.TubeGeometry(c, 18, 0.1, 7), hz)); }
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { if ((k * 5 + s) % 4 === 0) continue; const b = new T.Mesh(new T.BoxGeometry(0.07, 0.26, 7.6 - (k % 3) * 1.6), hz); b.position.set(s * (1.05 + k * 0.17), 0.45 + k * 0.29, (k % 3) * 0.6 - 0.4); b.rotation.z = -s * 0.5; wr.add(b); }
    const mast = new T.Mesh(new T.CylinderGeometry(0.11, 0.17, 7.5, 14), hz); mast.position.set(0.7, 3, -0.6); mast.rotation.z = -0.35; wr.add(mast); wr.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    const X = Math.cos(a) * d, Z = Math.sin(a) * d; wr.position.set(X, H(X, Z) - 0.35, Z); wr.rotation.set(0.05, 0.9, 0.28); wr.scale.setScalar(1.25); scene.add(wr);
  };
})();
