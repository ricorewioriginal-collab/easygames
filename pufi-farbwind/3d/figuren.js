/* Pufi 3D – Figuren und Objekte der Release-Fassung (alles eigene Entwürfe, im Code gebaut):
 * Pufi mit langen Ohren, Wolkenkragen und Blattspross · Tamo, der schwebende Wolkentapir · Malva Mottenhut · sechs Bosse · Hindernisse, Höhlen, Zauberziele. */
(function (root) {
  'use strict';
  const T = root.THREE, G = root.PufiGrafik, toon = G.toon, mesh = G.mesh, sph = G.sph, eye = G.eye, TAU = Math.PI * 2;
  const grp = (...c) => { const g = new T.Group(); if (c.length) g.add(...c); return g; };
  const glow = (c, i = 0.8, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.3 }, o));
  const cyl = (a, b, h, n = 16) => new T.CylinderGeometry(a, b, h, n);

  // ---------- Pufi ----------
  G.SKINS = {
    rosa: { name: 'Blütenrosa', fell: '#f58fb4', ohr: '#ffc9dc', pfote: '#d86a96' }, himmel: { name: 'Himmelblau', fell: '#7fb8f5', ohr: '#d3ebff', pfote: '#4f86d0' },
    honig: { name: 'Honiggold', fell: '#f7b84a', ohr: '#ffe9b0', pfote: '#c98420' }, glut: { name: 'Glutrot', fell: '#ee6a55', ohr: '#ffc6a0', pfote: '#a83a35' },
    frost: { name: 'Frostweiß', fell: '#e6f2ff', ohr: '#a9dcff', pfote: '#8fb4dc' }, moos: { name: 'Moosgrün', fell: '#79c86c', ohr: '#dcf7b4', pfote: '#428a4c' }, nacht: { name: 'Sternennacht', fell: '#6a5bc0', ohr: '#c0aeff', pfote: '#40357f' }
  };
  G.makePufi = function (skin = 'rosa') {
    const root = grp(), body = grp(); root.add(body);
    const sk = G.SKINS[skin] || G.SKINS.rosa;
    const fell = toon(sk.fell, { rimC: '#ffe8f2', rimS: 0.6, roughness: 0.75 }), ohr = toon(sk.ohr, { rimS: 0.3 }), pfote = toon(sk.pfote, { roughness: 0.6 }), cream = toon('#ffe6cf', { rimS: 0.25, roughness: 0.8 }), white = toon('#ffffff', { rimS: 0.35, roughness: 0.95 }), leaf = toon('#8fd45e', { rimC: '#f0ffc8' });
    body.add(mesh(sph(0.46), fell, 0, 0.52, 0, 1, 0.92, 0.92), mesh(sph(0.34), cream, 0, 0.48, 0.19, 0.9, 0.9, 0.72));
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; body.add(mesh(sph(0.15, 12, 9), white, Math.cos(a) * 0.32, 0.82 + (i % 2) * 0.025, Math.sin(a) * 0.29, 1, 0.8, 1)); }   // Wolkenkragen
    const head = grp(); head.position.set(0, 1.16, 0.04); body.add(head);
    head.add(mesh(sph(0.5), fell, 0, 0, 0, 1.06, 0.92, 0.95), mesh(sph(0.42), cream, 0, -0.05, 0.13, 0.98, 0.78, 0.9), mesh(sph(0.055, 12, 8), toon('#e0708f'), 0, -0.05, 0.52, 1.3, 0.8, 0.8, false));
    const bl = new T.MeshStandardMaterial({ color: '#ff86a8', roughness: 0.7, transparent: true, opacity: 0.7 });
    const cheekL = mesh(sph(0.09, 12, 8), bl, -0.29, -0.11, 0.41, 1.1, 0.65, 0.4, false), cheekR = cheekL.clone(); cheekR.position.x = 0.29; head.add(cheekL, cheekR);
    const eL = eye(0.105, '#3a2a55'), eR = eye(0.105, '#3a2a55'); eL.position.set(-0.18, 0.07, 0.44); eR.position.set(0.18, 0.07, 0.44); eL.rotation.y = -0.2; eR.rotation.y = 0.2; head.add(eL, eR);
    const mouth = mesh(new T.TorusGeometry(0.07, 0.016, 6, 14, Math.PI), toon('#9a4a68'), 0, -0.13, 0.5, 1, 0.8, 1, false); mouth.rotation.z = Math.PI; head.add(mouth);
    const mkEar = s => { const e = grp(mesh(sph(0.17, 16, 14), fell, 0, 0.42, 0, 0.85, 2.9, 0.6), mesh(sph(0.12, 14, 12), ohr, 0, 0.42, 0.06, 0.8, 2.9, 0.5, false)); e.position.set(s * 0.24, 0.32, -0.05); e.rotation.z = -s * 0.2; head.add(e); return e; };
    const earL = mkEar(-1), earR = mkEar(1);
    const crest = grp(mesh(cyl(0.02, 0.025, 0.2, 6), leaf, 0, 0.08, 0)); [-1, 1].forEach(s => { const l = mesh(sph(0.13, 12, 8), leaf, s * 0.12, 0.2, 0, 1.25, 0.28, 0.65); l.rotation.z = s * 0.45; crest.add(l); }); crest.position.set(0, 0.42, 0.05); head.add(crest);
    const armL = mesh(sph(0.13, 12, 10), fell, -0.42, 0.6, 0.14, 0.85, 1.2, 0.85), armR = armL.clone(); armR.position.x = 0.42; body.add(armL, armR);
    const footL = mesh(sph(0.17, 16, 12), pfote, -0.2, 0.12, 0.08, 1.05, 0.7, 1.35), footR = footL.clone(); footR.position.x = 0.2; root.add(footL, footR);
    const tail = grp(mesh(sph(0.19, 14, 10), white), mesh(sph(0.13, 12, 8), white, 0.12, 0.08, -0.03), mesh(sph(0.13, 12, 8), white, -0.11, 0.1, -0.03)); tail.position.set(0, 0.45, -0.48); body.add(tail);
    const bundle = grp(mesh(sph(0.34, 16, 12), leaf, 0, 0, 0, 1, 1, 1)); for (let i = 0; i < 3; i++) { const t = mesh(new T.TorusGeometry(0.35, 0.035, 6, 24), toon('#5aa83e'), 0, 0, 0); t.rotation.set(i * 1.05, i * 0.7, 0); bundle.add(t); } bundle.visible = false; root.add(bundle);
    const tamo = G.makeTamo(); tamo.scale.setScalar(0.5); root.add(tamo);
    const vm = toon('#7cc94e', { rimC: '#eaffb8' }), tongue = mesh(cyl(0.05, 0.07, 1, 8), vm, 0, 0, 0, 1, 1, 1, false), tip = grp(mesh(sph(0.12, 12, 8), vm, 0, 0, 0, 1, 1, 1, false), mesh(sph(0.16, 10, 8), leaf, 0.14, 0.06, 0, 1.2, 0.3, 0.7, false), mesh(sph(0.16, 10, 8), leaf, -0.14, 0.06, 0, 1.2, 0.3, 0.7, false)); tongue.visible = tip.visible = false;
    root.userData = { body, head, eL, eR, armL, armR, footL, footR, tail, crest, mouth, cheekL, cheekR, tamo, tongue, tip, earL, earR, bundle, skin: n => { const s = G.SKINS[n] || G.SKINS.rosa; fell.color.setStyle(s.fell); ohr.color.setStyle(s.ohr); pfote.color.setStyle(s.pfote); } };
    return root;
  };
  // Tamo: Wolkentapir – schwebt auf eigener Wolke neben Pufi und wird beim Gleiten zum Ballon
  const tamoAlt = G.makeTamo;
  G.makeTamo = function () {
    const g = grp(), t = tamoAlt(); g.add(t); const w = toon('#ffffff', { rimS: 0.4, roughness: 1 }), puff = grp();
    [[0, 0, 0, 0.36], [0.36, 0.03, 0, 0.27], [-0.36, 0.03, 0, 0.27], [0, 0.02, 0.3, 0.26], [0, 0.02, -0.3, 0.27]].forEach(([x, y, z, r]) => puff.add(mesh(sph(r, 12, 9), w, x, y, z, 1, 0.65, 1))); g.add(puff); g.userData = { t, puff }; return g;
  };

  // ---------- Malva Mottenhut (Hexe) ----------
  G.makeMalva = function () {
    const g = grp(), robe = toon('#5f4a94', { rimC: '#d8c4ff', rimS: 0.5, roughness: 0.8 }), skin = toon('#e9cdb8'), hair = toon('#cfd4e6'), hat = toon('#7a5f45', { rimC: '#ffe2b0', roughness: 0.95 }), gold = toon('#ffcf6a', { metalness: 0.4, roughness: 0.35 });
    const body = grp(); g.add(body);
    body.add(mesh(new T.ConeGeometry(0.62, 1.35, 20), robe, 0, 0.68, 0), mesh(sph(0.36), skin, 0, 1.52, 0, 1, 1, 0.95), mesh(new T.TorusGeometry(0.3, 0.07, 8, 20), gold, 0, 1.2, 0).rotateX(Math.PI / 2));
    [[-0.3, 1.4, -0.05], [0.3, 1.4, -0.05], [0, 1.45, -0.25]].forEach(([x, y, z]) => body.add(mesh(sph(0.22, 12, 10), hair, x, y, z, 0.8, 1.5, 0.8)));
    const e1 = eye(0.08, '#7a3a9a'), e2 = eye(0.08, '#7a3a9a'); e1.position.set(-0.13, 1.56, 0.31); e2.position.set(0.13, 1.56, 0.31); body.add(e1, e2, mesh(sph(0.06, 10, 8), skin, 0, 1.47, 0.38, 0.8, 0.9, 1.3));
    // Hut: eine große Pelzmotte, die Flügel sind die Krempe
    const moth = grp(); moth.position.y = 1.86; body.add(moth); moth.add(mesh(sph(0.27, 16, 12), hat, 0, 0.08, 0, 1, 0.9, 1.25));
    const wl = grp(), wr = grp(); [[wl, -1], [wr, 1]].forEach(([w, s]) => { w.add(mesh(sph(0.42, 16, 10), toon('#a98a62', { rimS: 0.4 }), s * 0.42, 0, 0.05, 1, 0.08, 0.75), mesh(sph(0.13, 12, 8), glow('#ffb84a', 0.5), s * 0.5, 0.03, 0.08, 1, 0.12, 1, false)); moth.add(w); });
    [-1, 1].forEach(s => { const a = mesh(cyl(0.015, 0.03, 0.42, 6), hat, s * 0.13, 0.38, 0.2); a.rotation.z = -s * 0.5; moth.add(a, mesh(sph(0.05, 8, 6), gold, s * 0.24, 0.55, 0.2)); });
    const armL = mesh(sph(0.14, 12, 10), robe, -0.42, 1, 0.12, 0.8, 1.7, 0.8), armR = armL.clone(); armL.rotation.z = -0.5; armR.position.x = 0.42; armR.rotation.z = 0.5; body.add(armL, armR);
    const staff = grp(mesh(cyl(0.035, 0.045, 1.7, 8), hat, 0, 0.75, 0), mesh(new T.OctahedronGeometry(0.17), glow('#c98aff', 1), 0, 1.68, 0)); staff.position.set(0.66, 0.1, 0.22); body.add(staff);
    g.userData = { body, wl, wr, armL, armR, staff, moth }; return g;
  };
  G.makeKessel = function (r = 1, col = '#b06aff') {
    const g = grp(), m = toon('#3b3650', { metalness: 0.5, roughness: 0.4, rimC: '#b9a8ff' }); g.add(mesh(sph(r, 24, 18), m, 0, r * 0.75, 0, 1, 0.82, 1), mesh(new T.TorusGeometry(r * 0.78, r * 0.12, 10, 30), m, 0, r * 1.42, 0).rotateX(Math.PI / 2));
    const brew = mesh(cyl(r * 0.76, r * 0.76, 0.06, 28), glow(col, 0.9), 0, r * 1.45, 0, 1, 1, 1, false); g.add(brew); for (let i = 0; i < 3; i++) g.add(mesh(cyl(0.08 * r, 0.05 * r, 0.35 * r, 8), m, Math.cos(i * 2.1) * r * 0.55, 0.1 * r, Math.sin(i * 2.1) * r * 0.55)); g.userData = { brew }; return g;
  };
  // Der Farbwind: ein Band aus sieben Farbtropfen
  G.makeFarbwind = function () { const g = grp(); for (let i = 0; i < 7; i++) { const c = '#' + new T.Color().setHSL(i / 7, 0.9, 0.62).getHexString(); g.add(mesh(sph(0.3 - i * 0.018, 14, 10), glow(c, 0.7), 0, 0, 0)); } g.userData = { t: 0 }; return g; };

  // ---------- Bosse ----------
  const core = r => mesh(sph(r, 20, 14), glow('#ffb636', 1.3), 0, 0, 0, 1, 1, 0.7, false);
  function zornig(b, x, y, z, r) { const e1 = eye(r, '#3a0a3a', '#fff6d0'), e2 = eye(r, '#3a0a3a', '#fff6d0'), br = toon('#2f2450'); e1.position.set(-x, y, z); e2.position.set(x, y, z); b.add(e1, e2, mesh(new T.BoxGeometry(r * 2, r * 0.4, r * 0.6), br, -x, y + r * 1.35, z + r * 0.35).rotateZ(-0.35), mesh(new T.BoxGeometry(r * 2, r * 0.4, r * 0.6), br, x, y + r * 1.35, z + r * 0.35).rotateZ(0.35)); b.children.slice(-2).forEach(m => { m.name = 'braue'; }); }
  const nebel = G.makeBoss;
  G.makeBoss = function (col, art = 'nebel') {
    if (art === 'nebel') return nebel(col);
    const g = grp(), body = grp(); g.add(body); const c = toon(col, { rimC: '#fff0d8', rimS: 0.5 }), k = core(0.6); let armL = grp(), armR = grp(), kappe = null, panzer = null, malva = null, sturm = null;
    if (art === 'pauke') {   // Rumbold: Käfer mit einer Pauke als Panzer
      body.add(mesh(cyl(1.75, 1.45, 1.9, 28), c, 0, 1.9, -0.2)); body.add(mesh(cyl(1.62, 1.62, 0.12, 28), toon('#fff1d6', { roughness: 0.9 }), 0, 2.9, -0.2)); [1.1, 2.75].forEach(y => body.add(mesh(new T.TorusGeometry(1.68, 0.12, 8, 32), toon('#ffcf5a', { metalness: 0.6, roughness: 0.3 }), 0, y, -0.2).rotateX(Math.PI / 2)));
      body.add(mesh(sph(0.95), toon('#4a3a6a', { rimC: '#c8b8ff' }), 0, 1.5, 1.5)); zornig(body, 0.36, 1.85, 2.2, 0.25); const h = mesh(new T.ConeGeometry(0.26, 1.3, 12), toon('#ffe0a0', { roughness: 0.3 }), 0, 2.2, 2.6); h.rotation.x = 0.9; body.add(h);
      for (let i = 0; i < 6; i++) body.add(mesh(sph(0.3, 10, 8), toon('#3a2d58'), (i % 2 ? 1 : -1) * 1.5, 0.35, -1.1 + Math.floor(i / 2) * 1, 0.8, 1.2, 0.8)); k.position.set(0, 2.98, -0.2); k.scale.set(1, 0.4, 1);
      [[armL, -1], [armR, 1]].forEach(([a, s]) => { const st = mesh(cyl(0.07, 0.07, 1.4, 8), toon('#8a5a3a'), 0, 0.5, 0); a.add(st, mesh(sph(0.27, 14, 10), toon('#ff8aa8'), 0, 1.2, 0)); a.position.set(s * 1.8, 2.4, 0.9); a.rotation.z = -s * 0.5; }); body.add(armL, armR);
    } else if (art === 'honig') {   // Klebora: Königin aus Honig
      const hm = new T.MeshPhysicalMaterial({ color: col, roughness: 0.08, clearcoat: 1, emissive: '#a04a00', emissiveIntensity: 0.35, transparent: true, opacity: 0.93 }); body.add(mesh(sph(1.9, 32, 24), hm, 0, 1.5, 0, 1.1, 0.88, 1.05)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; body.add(mesh(sph(0.6, 14, 10), hm, Math.cos(a) * 1.7, 0.4, Math.sin(a) * 1.6, 1, 0.6, 1)); }
      zornig(body, 0.62, 2.05, 1.62, 0.32); k.position.set(0, 1.15, 1.75); const cr = toon('#fff0a8', { metalness: 0.7, roughness: 0.25 }); body.add(mesh(cyl(0.75, 0.6, 0.35, 20, 1), cr, 0, 3.2, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; body.add(mesh(new T.ConeGeometry(0.15, 0.55, 6), cr, Math.cos(a) * 0.65, 3.6, Math.sin(a) * 0.65)); }
      armL.add(mesh(sph(0.5, 14, 10), hm)); armR.add(mesh(sph(0.5, 14, 10), hm)); armL.position.set(-2.1, 1.6, 0.6); armR.position.set(2.1, 1.6, 0.6); body.add(armL, armR);
    } else if (art === 'eis') {   // Klirr: Eiskoloss im Kristallpanzer
      const im = new T.MeshPhysicalMaterial({ color: '#bfe9ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.62, emissive: '#3aa0e0', emissiveIntensity: 0.3, flatShading: true });
      body.add(mesh(new T.IcosahedronGeometry(1.35, 1), c, 0, 1.9, 0), mesh(new T.DodecahedronGeometry(0.75), c, 0, 3.6, 0.15)); zornig(body, 0.27, 3.7, 0.8, 0.2); k.position.set(0, 2, 1.25);
      panzer = grp(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, o = mesh(new T.OctahedronGeometry(0.62), im, Math.cos(a) * 1.5, 1.5 + (i % 3) * 0.6, Math.sin(a) * 1.5, 1, 1.9, 1); o.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); panzer.add(o); } body.add(panzer);
      [[armL, -1], [armR, 1]].forEach(([a, s]) => { a.add(mesh(new T.DodecahedronGeometry(0.65), c), mesh(new T.OctahedronGeometry(0.5), im, 0, 0.6, 0, 1, 1.5, 1)); a.position.set(s * 2.3, 1.7, 0.5); }); body.add(armL, armR);
    } else if (art === 'spore') {   // Sporax: gräbt sich durch den Boden
      body.add(mesh(cyl(0.9, 1.25, 2.4, 20), toon('#f3e2c0', { rimS: 0.4 }), 0, 1.2, 0)); zornig(body, 0.38, 1.65, 0.95, 0.24); k.position.set(0, 2.5, 0);
      kappe = grp(mesh(new T.SphereGeometry(2.1, 30, 14, 0, TAU, 0, Math.PI / 2), c, 0, 0, 0, 1, 0.85, 1), mesh(cyl(2.08, 1.2, 0.3, 28), toon('#ffd9c0'), 0, -0.12, 0)); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.5 + (i % 3) * 0.55; kappe.add(mesh(sph(0.26, 10, 8), glow('#c8ffb0', 0.5), Math.cos(a) * r, 1.62 - r * r * 0.32, Math.sin(a) * r, 1, 0.5, 1, false)); } kappe.position.y = 2.4; body.add(kappe);
      armL.add(mesh(sph(0.4, 12, 10), toon('#f3e2c0'))); armR.add(mesh(sph(0.4, 12, 10), toon('#f3e2c0'))); armL.position.set(-1.5, 1.2, 0.4); armR.position.set(1.5, 1.2, 0.4); body.add(armL, armR);
    } else if (art === 'final') {   // Malva im fliegenden Kessel, danach der Graue Sturm
      malva = grp(G.makeKessel(1.5, '#c05aff')); const m = G.makeMalva(); m.scale.setScalar(1.25); m.position.y = 1.7; malva.add(m); malva.userData = m.userData; body.add(malva); k.position.set(0, 1.4, 1.55); malva.add(k);
      sturm = nebel(col); sturm.visible = false; body.add(sturm); armL = sturm.userData.armL; armR = sturm.userData.armR;
    }
    if (art !== 'final') body.add(k);
    g.userData = { body, core: k, armL, armR, kappe, panzer, malva, sturm }; return g;
  };

  // ---------- Neue Gegner ----------
  G.makeFunki = function () {   // Funki: Glutkobold (gibt Gluteier)
    const g = grp(), body = grp(); g.add(body); const c = toon('#ff7a3a', { rimC: '#ffe27a', rimS: 0.9, emissive: '#c02a00', emissiveIntensity: 0.4 }); body.add(mesh(sph(0.42, 18, 14), c, 0, 0.48, 0));
    const fl = grp(); [[0, 0.35, 0.5], [0.2, 0.2, 0.35], [-0.2, 0.2, 0.35]].forEach(([x, y, h]) => fl.add(mesh(new T.ConeGeometry(0.15, h, 8), glow('#ffd24a', 1), x, y, 0, 1, 1, 1, false))); fl.position.y = 0.7; body.add(fl);
    const e1 = eye(0.11), e2 = eye(0.11); e1.position.set(-0.15, 0.55, 0.35); e2.position.set(0.15, 0.55, 0.35); body.add(e1, e2); const f1 = mesh(sph(0.11, 10, 8), toon('#8a2a1a'), -0.17, 0.08, 0.05, 1, 0.6, 1.3), f2 = f1.clone(); f2.position.x = 0.17; g.add(f1, f2); g.userData = { body, f1, f2, fl }; return g;
  };
  G.makeSchnapp = function () {   // Dornglocke: läutet und schlägt mit dem Klöppel zu
    const g = grp(), stem = toon('#5a8a78', { rimS: 0.4 }), bell = toon('#c07adf', { rimC: '#fff0ff', rimS: 0.6, side: T.DoubleSide }), gold = toon('#ffc95a', { metalness: 0.5, roughness: 0.3 });
    for (let i = 0; i < 5; i++) g.add(mesh(sph(0.11, 10, 8), stem, Math.sin(i * 0.5) * 0.22, 0.12 + i * 0.27, -0.1, 1, 1.5, 1)); for (let i = 0; i < 6; i++) { const t = mesh(new T.ConeGeometry(0.05, 0.22, 6), gold, Math.sin(i * 0.45) * 0.2 + (i % 2 ? 0.14 : -0.14), 0.2 + i * 0.2, -0.1); t.rotation.z = i % 2 ? -1.4 : 1.4; g.add(t); }
    const h = grp(); h.position.y = 1.5; g.add(h); const pts = [[0.02, 0.35], [0.2, 0.33], [0.3, 0.1], [0.36, -0.2], [0.52, -0.38]].map(p => new T.Vector2(...p)); const top = mesh(new T.LatheGeometry(pts, 20), bell), bot = mesh(sph(0.17, 12, 10), gold, 0, -0.42, 0); h.add(top, bot);
    const e1 = eye(0.09), e2 = eye(0.09); e1.position.set(-0.13, 0.02, 0.32); e2.position.set(0.13, 0.02, 0.32); h.add(e1, e2); g.userData = { h, top, bot }; return g;
  };

  // ---------- Objekte ----------
  G.EIER = { normal: { c: null, n: 'Farbei' }, glut: { c: '#ff6a2a', n: 'Glutei' }, frost: { c: '#6ad4ff', n: 'Frostei' }, wind: { c: '#8af0b0', n: 'Windei' } };
  const eiAlt = G.makeEgg;
  G.makeEgg = function (i = 0, el = 'normal') {
    if (!G.EIER[el] || !G.EIER[el].c) return eiAlt(i); const c = G.EIER[el].c, g = grp(mesh(G.eggGeo, glow(c, 0.45), 0, 0, 0, 1, 1.25, 1)), w = toon('#ffffff'); for (let k = 0; k < 5; k++) { const a = k * 1.9; g.add(mesh(sph(0.06, 8, 6), w, Math.cos(a) * 0.22, -0.15 + k * 0.08, Math.sin(a) * 0.22, 1, 1, 0.6, false)); } return g;
  };
  G.makeEiblock = function (el) {   // Nestkorb: anstoßen gibt ein Ei
    const g = grp(), w = toon(el ? { glut: '#a8482a', frost: '#4f8fc0', wind: '#4f9a70' }[el] : '#b98a52', { roughness: 0.95 }), box = grp(); g.add(box); for (let i = 0; i < 4; i++) box.add(mesh(new T.TorusGeometry(0.44 + i * 0.03, 0.1, 8, 20), w, 0, -0.36 + i * 0.2, 0).rotateX(Math.PI / 2)); box.add(mesh(cyl(0.46, 0.4, 0.75, 16), w, 0, -0.08, 0));
    [[-0.17, 0.05], [0.18, 0.08], [0, -0.18]].forEach(([x, z], i) => { const e = G.makeEgg(i, el || 'normal'); e.position.set(x, 0.32, z); e.scale.setScalar(0.75); box.add(e); }); g.userData = { box }; return g;
  };
  G.makeWolke = function () {   // Nebelknospe: öffnet sich bei einem Treffer
    const g = grp(), c = toon('#8f7fd0', { rimC: '#ffd8ff', rimS: 0.8 }), q = grp(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = mesh(sph(0.42, 14, 10), c, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 0.55, 1.5, 0.55); p.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); q.add(p); }
    g.add(q, mesh(sph(0.36, 16, 12), glow('#ffd86a', 1.2), 0, 0.42, 0, 1, 1, 1, false)); [-1, 1].forEach(s => { const l = mesh(sph(0.4, 12, 8), toon('#6fc08a'), s * 0.6, -0.55, 0, 1.3, 0.2, 0.6); l.rotation.z = s * 0.4; g.add(l); }); g.userData = { q }; return g;
  };
  G.makeRing = function () {   // Farbbrunnen: Rücksetzpunkt, gibt der Welt Farbe zurück
    const g = grp(), st = toon('#d9d2ea', { roughness: 0.8 }), b = grp(); b.position.y = -1.55; g.add(b); b.add(mesh(cyl(1.15, 1.3, 0.3, 24), st, 0, 0.15, 0), mesh(new T.TorusGeometry(1.1, 0.15, 10, 32), st, 0, 0.35, 0).rotateX(Math.PI / 2), mesh(cyl(0.22, 0.32, 1.2, 14), st, 0, 0.8, 0), mesh(cyl(0.65, 0.25, 0.25, 20), st, 0, 1.45, 0));
    const m = new T.MeshStandardMaterial({ color: '#b8b8c8', emissive: '#404058', emissiveIntensity: 0.6, roughness: 0.15 }); b.add(mesh(cyl(1.02, 1.02, 0.08, 24), m, 0, 0.36, 0, 1, 1, 1, false), mesh(cyl(0.58, 0.58, 0.05, 20), m, 0, 1.58, 0, 1, 1, 1, false), mesh(sph(0.24, 16, 12), m, 0, 1.95, 0, 1, 1.35, 1)); g.userData = { m }; return g;
  };
  G.makePerle = function () { const m = new T.MeshPhysicalMaterial({ color: '#ffd9f4', roughness: 0.08, metalness: 0.15, clearcoat: 1, emissive: '#ff5fb0', emissiveIntensity: 0.4 }), g = grp(mesh(sph(0.33, 22, 16), m), mesh(new T.TorusGeometry(0.45, 0.035, 8, 28), glow('#fff2a0', 0.7), 0, 0, 0, 1, 1, 1, false)); g.userData = { m }; return g; };
  G.makeGreif = function () {   // Greifblüte: Ziel für die Blattranke
    const g = grp(), p = grp(); g.add(p); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, l = mesh(sph(0.28, 12, 8), toon('#ffd05a', { rimS: 0.6 }), Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0, 1.2, 0.7, 0.35); l.rotation.z = a; p.add(l); } p.add(mesh(sph(0.24, 14, 10), glow('#6fe07a', 0.9), 0, 0, 0.08)); g.add(mesh(new T.TorusGeometry(0.85, 0.035, 8, 36), glow('#eaffb0', 0.8), 0, 0, 0, 1, 1, 1, false)); g.userData = { p }; return g;
  };
  G.makeKiste = function () { const g = grp(), a = toon('#c98f55', { roughness: 0.9 }), b = toon('#8f5f35'); g.add(mesh(new T.BoxGeometry(1.15, 1.15, 1.15), a, 0, -0.6, 0)); [-1, 1].forEach(s => { g.add(mesh(new T.BoxGeometry(1.24, 0.16, 1.24), b, 0, -0.6 + s * 0.52, 0)); }); return g; };
  G.makePendel = function (len) {
    const g = grp(), arm = grp(), m = toon('#5b4a78', { metalness: 0.4, roughness: 0.4 }); g.add(mesh(sph(0.3, 14, 10), m), arm); arm.add(mesh(cyl(0.06, 0.06, len, 8), m, 0, -len / 2, 0)); const b = G.makeIgel(); b.position.y = -len - 0.6; b.scale.setScalar(1.15); arm.add(b); g.userData = { arm }; return g;
  };
  G.makeBalken = function (r) {
    const g = grp(), rot = grp(), m = toon('#7a5a9a', { rimC: '#ffd8ff' }), d = toon('#ffcf6a', { roughness: 0.35 }); g.add(mesh(cyl(0.38, 0.5, 1.1, 16), toon('#4a4068'), 0, 0.55, 0), mesh(sph(0.36, 16, 12), glow('#ff6ac0', 0.7), 0, 1.2, 0)); const b = mesh(cyl(0.2, 0.2, r, 12), m, r / 2, 0.42, 0); b.rotation.z = Math.PI / 2; rot.add(b); for (let i = 1; i < r; i++) rot.add(mesh(new T.TorusGeometry(0.23, 0.06, 6, 14), d, i, 0.42, 0).rotateY(Math.PI / 2)); g.add(rot); g.userData = { rot }; return g;
  };
  G.makeStachel = function (w, d) { const g = grp(), sp = grp(); g.add(mesh(new T.BoxGeometry(w, 0.08, d), toon('#5d5276'), 0, 0.03, 0, 1, 1, 1, false), sp); const m = toon('#ffe6a8', { metalness: 0.3, roughness: 0.3 }); for (let i = 0; i < 9; i++) sp.add(mesh(new T.ConeGeometry(0.14, 0.75, 8), m, ((i % 3) - 1) * w * 0.32, 0.36, (Math.floor(i / 3) - 1) * d * 0.32)); g.userData = { sp }; return g; };
  G.makeZapfen = function () { const g = grp(), m = toon('#8a86c0', { rimC: '#d8f0ff', rimS: 0.6 }); g.add(mesh(new T.ConeGeometry(0.42, 1.9, 9), m, 0, 0, 0).rotateX(Math.PI), mesh(new T.ConeGeometry(0.2, 0.9, 7), m, 0.35, 0.4, 0.1).rotateX(Math.PI)); return g; };
  G.makeDornen = function () { const g = grp(), m = toon('#5a3f6a', { rimC: '#d8a8ff' }), t = toon('#ffb0c8'); for (let i = 0; i < 6; i++) { const o = mesh(new T.TorusGeometry(0.75 + (i % 3) * 0.18, 0.12, 8, 22, 4.4), m, (i % 3 - 1) * 0.65, 1 + (i % 2) * 0.7, 0); o.rotation.set(i * 0.5, i, i * 1.3); g.add(o); } for (let i = 0; i < 14; i++) { const o = mesh(new T.ConeGeometry(0.07, 0.32, 6), t, Math.sin(i * 2.3) * 1.3, 0.3 + (i % 5) * 0.5, 0.35 + Math.cos(i) * 0.25); o.rotation.x = 1.2; g.add(o); } return g; };
  G.makeZauber = function (el) {   // Ziel für Elementeier
    const c = G.EIER[el].c, g = grp(), r = grp(); g.add(mesh(cyl(0.09, 0.14, 1.6, 8), toon('#6a5a8a'), 0, -0.8, 0), r); if (el === 'wind') for (let i = 0; i < 4; i++) { const b = mesh(sph(0.38, 12, 8), glow(c, 0.5), 0, 0, 0, 1.3, 0.45, 0.15), h = grp(b); b.position.x = 0.55; h.rotation.z = i * Math.PI / 2; r.add(h); } else for (let i = 0; i < 6; i++) { const b = mesh(new T.OctahedronGeometry(0.2), glow(c, 0.7), Math.cos(i * 1.047) * 0.5, Math.sin(i * 1.047) * 0.5, 0, 0.8, 1.8, 0.5); b.rotation.z = i * 1.047 - Math.PI / 2; r.add(b); }
    r.add(mesh(sph(0.22, 14, 10), glow('#ffffff', 0.7))); g.userData = { r }; return g;
  };
  G.makeTuer = function (typ) {   // Höhleneingang bzw. Ausgang ins Licht
    const g = grp(), m = toon('#7d7494', { roughness: 0.95, rimS: 0.3 }); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; g.add(mesh(new T.DodecahedronGeometry(0.62 + (i % 3) * 0.12), m, Math.cos(a) * 1.75, 0.35 + Math.sin(a) * 2.6, (i % 2) * 0.2)); }
    const s = mesh(new T.CircleGeometry(1.6, 28), new T.MeshBasicMaterial({ color: typ === 'aus' ? '#fff3c8' : '#120e2a', toneMapped: typ !== 'aus' }), 0, 1.35, -0.12, 0.95, 1.3, 1, false); s.material.side = T.DoubleSide; g.add(s); [-1, 1].forEach(k => g.add(mesh(sph(0.16, 10, 8), glow(typ === 'aus' ? '#ffe27a' : '#7ae0ff', 1.2), k * 1.5, 0.35, 0.65, 1, 1, 1, false))); g.userData = { s }; return g;
  };
  G.makeHoehle = function (r, len, th) {   // Höhlenröhre um die Strecke (nur von innen sichtbar)
    const geo = new T.CylinderGeometry(r, r, len, 26, Math.max(6, len / 5 | 0), true), p = geo.attributes.position, col = [], c1 = new T.Color((G.THEMES[th] || G.THEMES.burg).cliff).multiplyScalar(0.8), c2 = new T.Color('#40407a');
    const n = (a, y) => Math.sin(a * 5 + y * 0.35) * 0.8 + Math.sin(a * 9 - y * 0.6) * 0.5 + Math.sin(a * 2 + y * 0.17) * 0.9;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), v = n(Math.round(a * 1000) / 1000 === -3.142 ? Math.PI : a, y), q = r + v; p.setX(i, Math.cos(a) * q); p.setZ(i, Math.sin(a) * q); const c = c1.clone().lerp(c2, 0.5 + v * 0.2); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.BackSide, roughness: 1, map: G.tex.cliff, flatShading: true }), g = grp(), tube = new T.Mesh(geo, m); tube.rotation.x = Math.PI / 2; g.add(tube);
    [-1, 1].forEach(s => { const e = new T.Mesh(new T.CircleGeometry(r + 2, 24), m); e.material.side = T.DoubleSide; e.position.z = s * len / 2; g.add(e); });
    const kr = ['#6ae0ff', '#c08aff', '#7affb0']; for (let i = 0; i < len / 4; i++) { const a = (i * 2.4) % Math.PI, k = G.makeKristall(0.7 + (i % 3) * 0.35, kr[i % 3]); k.position.set(Math.cos(a) * (r - 0.8), Math.sin(a) * (r - 0.8), -len / 2 + i * 4 + 2); k.rotation.z = a + Math.PI / 2; g.add(k); }
    return g;
  };
})(window);
