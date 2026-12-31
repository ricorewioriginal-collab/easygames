/* Waffen der Gefährten als eigene Modelle je Stufe. Die Figurenmodelle (models/vf) tragen keine Waffe mehr (tools/zotik-figuren/ohne_waffe.py),
   das Spiel setzt sie in die Hand des Anime-Modells: gleicher Griff wie früher eingebacken (leute.py griff()/gaeste.py hand()).
   Waffenart bleibt je Gefährte gleich, die Stufe (1, 3, 6, 9 aus CG) ändert Form, Material und Leuchten.
   Koordinaten der Waffe: Ursprung = Griffmitte, +y = Längsrichtung, z = flache Seite. */
export function createGefWaffen({ T, M, glow, WPNS }) {
  const geo = {
    sph: new T.SphereGeometry(1, 12, 8), cyl: new T.CylinderGeometry(1, 1, 1, 10), cone: new T.ConeGeometry(1, 1, 8), oct: new T.OctahedronGeometry(1),
    box: new T.BoxGeometry(1, 1, 1), tor: new T.TorusGeometry(1, .14, 6, 20), arc: new T.TorusGeometry(1, .14, 6, 18, Math.PI * 1.25),
  };
  const part = (g, m, x, y, z, sx, sy, sz, rx, ry, rz) => { const o = new T.Mesh(geo[g], m); o.position.set(x, y, z); o.scale.set(sx, sy ?? sx, sz ?? sx); o.rotation.set(rx || 0, ry || 0, rz || 0); return o; };
  const mat = (c, o) => M(c, Object.assign({ r: .5, m: .4 }, o || {})), gl = (c, e) => M(c, { e: e ?? c, ei: 1.7, r: .25 });
  /* Stufen: 0 Eschen, 1 Mondsilber, 2 Glut, 3 Sternen */
  const TI = t => t >= 9 ? 3 : t >= 6 ? 2 : t >= 3 ? 1 : 0;
  const PAL = [
    { holz: 0x7a5a34, metall: 0xaeb4bc, zier: 0xc8a460, leucht: 0 },
    { holz: 0x9aa6c0, metall: 0xd7e3f6, zier: 0xcfe0f5, leucht: 0x9fd0ff },
    { holz: 0x3a2420, metall: 0x4a3430, zier: 0xff8a3a, leucht: 0xff7a2a },
    { holz: 0x1c2a6a, metall: 0xf0cc60, zier: 0xf0cc60, leucht: 0xffe27a },
  ];
  /* Zierde an Spitze und Kopf: 0 schlichte Kugel, 1 Mondsichel mit Stein, 2 Flammen, 3 Stern */
  function zier(ti, s) {
    const g = new T.Group(), p = PAL[ti];
    if (ti === 0) { g.add(part('sph', mat(p.zier, { m: .6 }), 0, 0, 0, s * .6)); for (const x of [-1, 1]) g.add(part('cone', mat(p.zier, { m: .6 }), x * s * .55, s * .5, 0, s * .22, s * 1.1, s * .22, 0, 0, -x * .5)); }
    else if (ti === 1) { const a = part('arc', mat(p.metall, { m: .85 }), 0, 0, 0, s * 1.15, s * 1.15, s * .8, 0, 0, -.85); g.add(a); g.add(part('sph', gl(0xe8f2ff, p.leucht), 0, 0, 0, s * .4)); g.add(glow(p.leucht, s * 4, 0, 0, 0, .45)); }
    else if (ti === 2) { g.add(part('cone', gl(0xff7a2a, 0xff4a10), 0, s * .8, 0, s * .7, s * 2, s * .7)); for (const x of [-1, 1]) g.add(part('cone', gl(0xffb050, 0xff7a20), x * s * .6, s * .35, 0, s * .35, s * 1.2, s * .35, 0, 0, -x * .5)); g.add(part('sph', gl(0xff9a40, 0xff5a10), 0, 0, 0, s * .5)); g.add(glow(0xff7a2a, s * 5, 0, s * .6, 0, .5)); }
    else { g.add(part('oct', gl(p.leucht, p.leucht), 0, 0, 0, s * .8)); for (let i = 0; i < 4; i++) g.add(part('cone', gl(p.zier, p.leucht), 0, 0, 0, s * .22, s * 1.7, s * .22, 0, 0, i * Math.PI / 2)); g.add(glow(p.leucht, s * 5.5, 0, 0, 0, .6)); }
    return g;
  }
  const bands = (g, p, ys, r) => { for (const y of ys) g.add(part('cyl', mat(p.zier, { m: .6 }), 0, y, 0, r * 1.5, .028, r * 1.5)); };

  function staff(ti, o) {   // Stab / Lanzenstab: kräftiger Schaft mit Bändern, Kopf je Gefährte und Stufe
    const g = new T.Group(), p = PAL[ti], a = o.lang[0], e = o.lang[1], r = .024, sh = mat(ti ? p.holz : o.holz, { m: ti ? .3 : .05, r: .6 });
    g.add(part('cyl', sh, 0, (a + e) / 2, 0, r, e - a, r)); bands(g, p, [a + .04, -.07, .07, e - .14], r * .9);
    g.add(part('sph', mat(p.zier, { m: .6 }), 0, a - .005, 0, r * 1.5));   // Fußkappe
    const H = new T.Group(); H.position.y = e; g.add(H); const c = ti ? p.leucht : 0xc8d8ff, ring = (y, s) => H.add(part('tor', mat(p.zier, { m: .7 }), 0, y, 0, s, s, s * .9, Math.PI / 2));
    if (o.lanze) { H.add(part('cone', mat(p.metall, { m: .9, r: .2 }), 0, .26, 0, .075, .5, .02)); H.add(part('box', mat(p.zier, { m: .6 }), 0, .03, 0, .24, .045, .045)); for (const s of [-1, 1]) H.add(part('cone', mat(p.zier, { m: .6 }), s * .12, .08, 0, .03, .14, .02, 0, 0, -s * .6)); if (ti) H.add(glow(p.leucht, .7, 0, .26, 0, .45)); if (ti === 3) { const z = zier(3, .05); z.position.y = .56; H.add(z) } else if (ti === 2) H.add(part('cone', gl(0xff7a2a, 0xff4a10), 0, .56, 0, .04, .16, .04)); }
    else if (o.art === 'lyra') {   // Sternenstab: Kugel in drei Zinken, je Stufe Aufsatz
      ring(.04, .05); for (let i = 0; i < 3; i++) { const q = i * 2.09; H.add(part('cone', mat(p.zier, { m: .7 }), Math.cos(q) * .055, .13, Math.sin(q) * .055, .018, .2, .018, Math.sin(q) * .35, 0, -Math.cos(q) * .35)); }
      H.add(part('sph', gl(c, c), 0, .15, 0, .06)); H.add(glow(c, .5, 0, .15, 0, ti ? .6 : .3)); const z = zier(ti, .045); z.position.y = .26; H.add(z);
    } else if (o.art === 'mira') {   // Mondstab: große Sichel mit Stein, Stufen färben und krönen
      H.add(part('arc', mat(ti ? p.metall : 0xd7e3f6, { m: .85 }), 0, .12, 0, .13, .13, .06, 0, 0, -.85)); H.add(part('sph', gl(c, c), 0, .12, 0, .045)); H.add(glow(c, .45, 0, .12, 0, ti ? .6 : .35)); ring(.03, .045);
      const z = zier(ti, .04); z.position.y = .3; H.add(z);
    } else {   // Gerätestab (Professorium): Spule, Linse, Bügel
      for (let i = 0; i < 4; i++) H.add(part('tor', mat(p.zier, { m: .8 }), 0, .03 + i * .045, 0, .06, .06, .06, Math.PI / 2)); H.add(part('cyl', mat(p.metall, { m: .9 }), 0, .1, 0, .02, .22, .02));
      H.add(part('sph', gl(c, c), 0, .26, 0, .07)); for (const s of [-1, 1]) H.add(part('cyl', mat(p.metall, { m: .9 }), s * .09, .2, 0, .008, .22, .008, 0, 0, s * .3)); H.add(glow(c, .55, 0, .26, 0, ti ? .6 : .3)); if (ti >= 2) { const z = zier(ti, .035); z.position.y = .38; H.add(z) }
    }
    return g;
  }
  function bow(ti) {   // Bogen: gebogener Körper, Sehne, Enden je Stufe
    const g = new T.Group(), p = PAL[ti], pts = []; for (let i = 0; i <= 12; i++) { const y = -.72 + i * .12; pts.push(new T.Vector3(-.2 * (1 - Math.pow(y / .72, 2)) - .03, y, 0)); }
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .028, 7), mat(ti ? p.holz : 0x8a5a34, { m: ti ? .3 : .05, r: .6 })));
    g.add(part('cyl', mat(0xf0e8d0, { m: 0 }), -.03, 0, 0, .006, 1.44, .006)); g.add(part('box', mat(p.zier, { m: .6 }), -.03, 0, 0, .07, .2, .07)); for (const s of [-1, 1]) g.add(part('cone', mat(p.zier, { m: .6 }), -.1, s * .2, 0, .035, .18, .035, 0, 0, s * .25));
    if (ti) { g.add(part('sph', gl(ti === 2 ? 0xff7a2a : p.leucht, p.leucht), -.04, 0, .03, .028)); g.add(glow(p.leucht, .4, -.04, 0, .03, .5)); }
    for (const s of [-1, 1]) { const z = zier(ti, .055); z.position.set(-.03, s * .76, 0); g.add(z); }
    return g;
  }
  function sword(ti, sc) { const g = new T.Group(), m = WPNS.make(['base', 'w_mond', 'w_glut', 'w_stern'][ti]); m.position.y = -.08; g.add(m); g.scale.setScalar(sc); return g; }
  function hammer(ti) {
    const g = new T.Group(), p = PAL[ti];
    g.add(part('cyl', mat(ti ? p.holz : 0x6a4a2a, { m: ti ? .3 : .05, r: .6 }), 0, .15, 0, .03, .75, .03)); bands(g, p, [-.14, .02], .02);
    g.add(part('box', mat(ti === 0 ? 0x6a6e76 : p.metall, { m: .85, r: .3 }), 0, .52, 0, .3, .17, .17));
    for (const s of [-1, 1]) g.add(part('box', mat(p.zier, { m: .6 }), s * .155, .52, 0, .03, .2, .2));
    if (ti === 1) g.add(part('sph', gl(0xe8f2ff, p.leucht), 0, .52, .09, .05, .05, .02));
    if (ti === 2) { g.add(part('box', gl(0xff8a3a, 0xff4a10), 0, .52, .09, .22, .06, .01)); for (const s of [-1, 1]) g.add(part('cone', gl(0xff9a40, 0xff5a10), s * .2, .52, 0, .05, .14, .05, 0, 0, -s * Math.PI / 2)); g.add(glow(0xff7a2a, .6, 0, .52, 0, .45)); }
    if (ti === 3) { g.add(part('oct', gl(p.leucht, p.leucht), 0, .52, .09, .07, .07, .03)); g.add(glow(p.leucht, .6, 0, .52, .09, .5)); }
    return g;
  }
  function wrench(ti) {   // Ventilschlüssel
    const g = new T.Group(), p = PAL[ti]; g.add(part('cyl', mat(ti ? p.metall : 0xb98a4a, { m: .8, r: .35 }), 0, 0, 0, .024, .87, .024));
    const j = part('arc', mat(ti ? p.metall : 0xc8a460, { m: .85 }), 0, .47, 0, .07, .07, .05, 0, 0, Math.PI / 2 + .1 + .2); g.add(j);
    g.add(part('box', mat(p.zier, { m: .6 }), 0, .4, 0, .05, .06, .035)); bands(g, p, [-.38, -.1], .015);
    if (ti) { const z = zier(ti, .03); z.position.set(0, -.46, 0); g.add(z); }
    return g;
  }
  function scroll(ti) {   // Schriftrolle mit Kappen, Runenring je Stufe
    const g = new T.Group(), p = PAL[ti]; g.add(part('cyl', mat(0xf2e2b8, { m: 0, r: .8 }), 0, 0, 0, .03, .34, .03));
    for (const s of [-1, 1]) g.add(part('cyl', mat(p.zier, { m: .7 }), 0, s * .185, 0, .04, .035, .04));
    if (ti) { g.add(part('tor', gl(p.leucht, p.leucht), 0, 0, 0, .06, .06, .06, Math.PI / 2)); g.add(glow(p.leucht, .5, 0, 0, 0, .4)); }
    if (ti === 3) for (const s of [-1, 1]) { const z = zier(3, .03); z.position.y = s * .25; g.add(z); }
    if (ti === 2) for (const s of [-1, 1]) g.add(part('cone', gl(0xff9a40, 0xff5a10), 0, s * .24, 0, .025, .09, .025, s > 0 ? 0 : Math.PI));
    return g;
  }
  function mic(ti) {
    const g = new T.Group(), p = PAL[ti]; g.add(part('cyl', mat(ti ? p.metall : 0x2a2a30, { m: .7 }), 0, 0, 0, .017, .2, .017)); g.add(part('sph', mat(ti ? p.zier : 0x6a6a74, { m: .8, r: .3 }), 0, .14, 0, .036));
    if (ti) { g.add(part('tor', gl(p.leucht, p.leucht), 0, .1, 0, .04, .04, .04, Math.PI / 2)); g.add(glow(p.leucht, .3, 0, .14, 0, .4)); }
    return g;
  }

  /* Waffenart und Griff je Gefährte: neig/aus wie im Figurenbau, Seiten: 'r' rechts, 'l' links */
  const FAM = {
    mira: { s: [['r', .16, .05]], b: (t) => staff(t, { lang: [-.68, .84], holz: 0x3a2a1c, art: 'mira' }) },
    lyra: { s: [['r', .16, .05]], b: (t) => staff(t, { lang: [-.68, .84], holz: 0x6a4a2a, art: 'lyra' }) },
    prof: { s: [['r', .16, .05]], b: (t) => staff(t, { lang: [-.68, .84], holz: 0x8d99a8, art: 'prof' }) },
    aera: { s: [['r', .16, .05]], b: (t) => staff(t, { lang: [-.7, .72], holz: 0x2a2a5a, lanze: 1 }) },
    nia: { s: [['r', .16, .05]], b: bow },
    rovan: { s: [['r', 1.95, -.03]], b: t => sword(t, .95) },
    kael: { s: [['r', 1.95, -.03], ['l', 1.95, -.03]], b: t => sword(t, .42) },
    toren: { s: [['r', 1.75, -.03]], b: hammer },
    mirael: { s: [['r', .22, .04]], b: wrench },
    eryn: { s: [['r', .05, .03]], b: scroll },
    rico: { s: [['r', 1.75, -.03]], b: mic },
  };
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _m = new T.Matrix4(), _w = new T.Matrix4();
  /** Waffe(n) des Gefährten id in Stufe tier an die Handgelenke des Anime-Modells hängen; liefert die Gruppen (zum Entfernen) */
  function anlegen(V, id, tier) {
    const fam = FAM[id]; if (!fam) return [];
    let skm = null; V.m.traverse(o => { if (o.isSkinnedMesh && (!skm || o.skeleton.bones.length > skm.skeleton.bones.length)) skm = o; }); if (!skm) return [];
    const out = [], ti = TI(tier);
    for (const [side, neig, aus] of fam.s) {
      const bone = V.db[side === 'r' ? 'rightwrist' : 'leftwrist']; if (!bone) continue;
      const bi = skm.skeleton.bones.indexOf(bone); if (bi < 0) continue;
      const Binv = skm.skeleton.boneInverses[bi]; _w.copy(Binv).invert(); const wp = _a.setFromMatrixPosition(_w);
      const k = side === 'l' ? 1 : -1, c = Math.cos(neig), s = Math.sin(neig);
      /* Figurenbau-Raum (x, y Tiefe, z oben) → glTF (x, z, −y) */
      const C = _b.set(wp.x + k * .085, wp.y + aus, wp.z + .005), U = _c.set(side === 'l' ? -c : c, 0, 0);   // Platzhalter, unten ersetzt
      const Ub = side === 'l' ? [-c, -s, 0] : [c, -s, 0], F = [0, 0, 1], Sb = [Ub[1] * F[2] - Ub[2] * F[1], Ub[2] * F[0] - Ub[0] * F[2], Ub[0] * F[1] - Ub[1] * F[0]];
      const g3 = v => new T.Vector3(v[0], v[2], -v[1]);
      C.set(wp.x + k * .085, wp.y + aus, wp.z + .005); void U;
      _m.makeBasis(g3(Sb), g3(Ub), g3(F)).setPosition(C);
      if (neig > 1) {   // Hieb- und Stoßwaffen im Stand schräg nach unten halten: um die Hochachse zur Armrichtung (draußen) drehen
        const out = side === 'l' ? 1 : -1, u0 = g3(Ub); let q = new T.Matrix4().makeRotationY(.9); if (u0.clone().applyMatrix4(q).x * out < u0.x * out) q = new T.Matrix4().makeRotationY(-.9);
        _m.premultiply(new T.Matrix4().makeTranslation(-C.x, -C.y, -C.z).premultiply(q).premultiply(new T.Matrix4().makeTranslation(C.x, C.y, C.z)));
      }
      const w = fam.b(ti, side), box = new T.Group(); box.add(w); box.matrixAutoUpdate = false; box.matrix.copy(Binv).multiply(_m); box.userData.gw = 1; bone.add(box); out.push(box);
    }
    return out;
  }
  return { anlegen, FAM };
}
