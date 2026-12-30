/* Brainrot Parkour – zwölf weitere eigene Brainrot-Figuren im gleichen Baukasten wie chars.js (Mischwesen aus Tier und Gegenstand).
 * need = 🧠 Cervellini zum Freischalten, world = wird mit dem Sieg über das Finale dieser Welt freigeschaltet. */
(function () {
  'use strict';
  const { T, PI, M, B, LIST, tex, noiseB, mesh, at, lathe, sph, cyl, roundRect, extrude, taperTube, curve, eyes, mouth, leg, setSeed, rnd } = BRChars.kit;
  const rigN = () => ({ legs: [], wings: [], wig: [] });
  const add = (p, m, x, y, z, sx, sy, sz) => { at(m, x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); p.add(m); return m; };
  function legs(g, rig, len, skin, shoe, stripe, x, th) { for (const s of [-1, 1]) { const L = leg(len, skin, shoe, stripe, th || .07); at(L.pivot, s * (x || .17), len + .03, 0); g.add(L.pivot); rig.legs.push({ o: L.pivot, s, amp: .6, knee: L.knee }); } }
  function arms(g, rig, mat, x, y, len, r, hand) { for (const s of [-1, 1]) { const a = new T.Group(); at(a, s * x, y, 0); add(a, mesh(cyl(r, r * .85, len, 14), mat), 0, -len / 2, 0); add(a, mesh(sph(r * 1.35, 18, 14), hand || mat), 0, -len, 0); a.rotation.z = s * .45; g.add(a); rig.wings.push({ o: a, s, amp: .5, base: s * .45 }); } }
  const stripes = (key, a, b, n, vert) => tex(key, 128, 128, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let i = 0; i < n; i++) vert ? x.fillRect(i * w / n, 0, w / n / 2, h) : x.fillRect(0, i * h / n, w, h / n / 2); });

  // Bananino Gorillone – Gorilla, der halb aus seiner Bananenschale schaut
  B.bananino = () => {
    const g = new T.Group(), rig = rigN(), fur = M.satin('#3a3640', { roughness: .85, bumpMap: noiseB('goril', 2600, .5, 1.6), bumpScale: .02 }), skin = M.satin('#8a7a78', { roughness: .6 }), peel = M.gloss('#ffd52e', { roughness: .35 }), inner = M.satin('#fff3c0', { roughness: .7, side: T.DoubleSide });
    add(g, mesh(lathe([[0, 0], [.2, .03], [.36, .25], [.42, .55], [.4, .8], [0, .82]]), peel), 0, .38, 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, p = mesh(taperTube(curve([[0, 0, .34], [0, .22, .52], [0, .16, .74], [0, -.16, .84]]), .13, 20, 10, t => 1 - t * .75), peel); p.scale.set(1, 1, 1); const h = new T.Group(); add(h, p); h.rotation.y = a; at(h, 0, 1.08, 0); g.add(h); rig.wig.push({ o: h, ph: i, amp: .05 }); const q = add(h, mesh(new T.CircleGeometry(.12, 16), inner), 0, .1, .52); q.rotation.x = -1; }
    add(g, mesh(sph(.38), fur), 0, 1.25, 0, 1, .95, .9); const hd = add(g, mesh(sph(.3), fur), 0, 1.62, .05, 1, 1.05, 1); hd.castShadow = true;
    add(g, mesh(sph(.22), skin), 0, 1.58, .2, 1, .95, .6); add(g, mesh(sph(.15), skin), 0, 1.5, .3, 1.25, .75, .8); add(g, mesh(sph(.2, 24, 12), fur), 0, 1.75, .2, 1.1, .3, .6);
    for (const s of [-1, 1]) { add(g, mesh(sph(.08), skin), s * .3, 1.63, 0, .5, 1, 1); add(g, mesh(sph(.025), M.satin('#1a1414')), s * .05, 1.55, .43); }
    eyes(g, .065, .1, 1.68, .28, '#5a3a1a', null, .15); mouth(g, .07, 1.45, .4, '#2a1010'); arms(g, rig, fur, .38, 1.3, .55, .1, skin); legs(g, rig, .36, '#3a3640', '#2ab84a', '#ffffff', .16, .09); return { group: g, rig };
  };
  // Camaleonte Discoballo – Chamäleon mit Discokugel als Bauch
  B.discoballo = () => {
    const g = new T.Group(), rig = rigN(), grid = tex('disco', 256, 128, (x, w, h) => { setSeed(21); for (let i = 0; i < 24; i++) for (let j = 0; j < 12; j++) { const v = 150 + rnd() * 105 | 0, c = ['255,120,220', '120,220,255', '255,255,255', '200,160,255'][rnd() * 4 | 0].split(',').map(q => q * v / 255 | 0); x.fillStyle = `rgb(${c})`; x.fillRect(i * w / 24 + .7, j * h / 12 + .7, w / 24 - 1.4, h / 12 - 1.4); } });
    const ball = add(g, mesh(sph(.48, 48, 32), new T.MeshStandardMaterial({ map: grid, metalness: .95, roughness: .1, envMapIntensity: 1.6 })), 0, .9, 0); rig.disco = ball;
    const sk = M.gloss('#3ae07a', { roughness: .4, map: tex('cham', 128, 128, (x, w, h) => { const q = x.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#3af0a0'); q.addColorStop(.5, '#b0ff5a'); q.addColorStop(1, '#ff7ad8'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.35)'; setSeed(4); for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(rnd() * w, rnd() * h, 2 + rnd() * 4, 0, 7); x.fill(); } }) }); sk.color.set('#ffffff');
    add(g, mesh(sph(.3), sk), 0, 1.55, .12, 1, .85, 1.25); const crest = add(g, mesh(new T.ConeGeometry(.2, .42, 24), sk), 0, 1.82, -.08); crest.rotation.x = -.5;
    for (const s of [-1, 1]) { const c = add(g, mesh(new T.ConeGeometry(.15, .22, 24, 1, true), sk), s * .27, 1.62, .22); c.rotation.z = -s * 1.25; const e = eyes(new T.Group(), .1, 0, 0, 0, s < 0 ? '#ff3aa8' : '#ffb81a')[0]; at(e, s * .33, 1.64, .24); e.rotation.y = s * .7; g.add(e); }
    mouth(g, .12, 1.46, .43, '#b0205a'); const tail = add(g, mesh(taperTube(curve([[0, .7, -.42], [0, .75, -.8], [0, 1.15, -1], [0, 1.4, -.8], [0, 1.25, -.62], [0, 1.1, -.74]]), .09, 50, 10, t => 1 - t * .6), sk)); rig.wig.push({ o: tail, ph: 0, amp: .08, axis: 'z' });
    arms(g, rig, sk, .42, 1.25, .42, .055); legs(g, rig, .42, '#48e088', '#ff3aa8', '#ffffff', .2); return { group: g, rig };
  };
  // Yeti Ghiacciolino – Yeti als Eis am Stiel
  B.yeti = () => {
    const g = new T.Group(), rig = rigN(), ice = tex('popsicle', 64, 256, (x, w, h) => { ['#ff5a8a', '#ff9a3a', '#ffe14a', '#5ad0ff', '#4a7aff'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, h - (i + 1) * h / 5, w, h / 5 + 1); }); }), body = M.gloss('#ffffff', { map: ice, roughness: .15 }), fur = M.satin('#f4fbff', { roughness: .95, bumpMap: noiseB('yeti', 1800, 1, 4), bumpScale: .05 });
    const L = [[0, 0], [.42, 0], [.44, .06], [.44, .8], [.4, 1], [.28, 1.14], [0, 1.2]]; add(g, mesh(lathe(L), body), 0, .5, 0, 1, 1, .8);
    for (let i = 0; i < 26; i++) { setSeed(30 + i); const a = i / 26 * PI * 2; add(g, mesh(sph(.12, 12, 10), fur), Math.cos(a) * .4, .56 + rnd() * .08, Math.sin(a) * .32); add(g, mesh(sph(.11, 12, 10), fur), Math.cos(a) * .36, 1.52 + rnd() * .1, Math.sin(a) * .3 - .03); } add(g, mesh(sph(.35), fur), 0, 1.66, -.03, 1, .55, .85);
    add(g, mesh(sph(.24), M.satin('#9ad8f4', { roughness: .5 })), 0, 1.26, .24, 1.15, .9, .55); eyes(g, .085, .11, 1.32, .33, '#2a6ac8', null, .15); mouth(g, .08, 1.15, .36, '#1a3a6a'); for (const s of [-1, 1]) add(g, mesh(new T.ConeGeometry(.022, .07, 8), M.gloss('#ffffff')), s * .05, 1.13, .39).rotation.x = PI;
    add(g, mesh(extrude(roundRect(.14, .5, .06), .04, .015), M.satin('#e8c890', { roughness: .7 })), 0, 2, -.05);
    arms(g, rig, fur, .46, 1.15, .5, .1, fur); legs(g, rig, .46, '#f4fbff', '#3a8aff', '#ffffff', .19, .09); return { group: g, rig };
  };
  // Drago Peperoncino – Chili-Schote mit Drachenflügeln und Flammen am Schwanz
  B.drago = () => {
    const g = new T.Group(), rig = rigN(), red = M.gloss('#e8200e', { roughness: .16 }), green = M.gloss('#3a9a2a', { roughness: .4 }), yel = M.satin('#ffc24a', { roughness: .5 });
    add(g, mesh(taperTube(curve([[0, 1.62, .1], [0, 1.2, .04], [0, .8, -.04], [0, .5, -.28], [0, .42, -.62], [0, .6, -.95]]), .4, 60, 28, t => Math.min(1, .72 + t * 1.6) * (1 - Math.pow(t, 1.5) * .95)), red)); add(g, mesh(sph(.3), red), 0, 1.62, .1, 1, .8, 1);
    add(g, mesh(sph(.24), yel), 0, 1, .21, .85, 1.5, .65);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, l = add(g, mesh(sph(.13, 14, 10), green), Math.cos(a) * .17, 1.84, .08 + Math.sin(a) * .17, 1.1, .35, .6); l.rotation.y = -a; } const stem = add(g, mesh(cyl(.035, .06, .26, 12), green), 0, 1.98, .05); stem.rotation.x = -.35;
    for (const s of [-1, 1]) { add(g, mesh(new T.ConeGeometry(.05, .24, 12), M.gloss('#fff0c8')), s * .22, 1.86, .02).rotation.z = -s * .5; add(g, mesh(sph(.03), M.satin('#5a0a04')), s * .06, 1.52, .45); const w = new T.Group(); at(w, s * .3, 1.2, -.12); const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.3, .55, .8, .5); sh.quadraticCurveTo(.68, .28, .72, .06); sh.quadraticCurveTo(.5, .12, .44, -.14); sh.quadraticCurveTo(.26, 0, 0, -.12); const m = mesh(new T.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), M.satin('#ff8a1a', { roughness: .45, side: T.DoubleSide })); m.scale.x = s; w.add(m); g.add(w); rig.wings.push({ o: w, s, amp: .7, base: 0, axis: 'z' }); }
    add(g, mesh(sph(.17), red), 0, 1.53, .33, 1.2, .7, .9); eyes(g, .085, .13, 1.72, .33, '#ffb81a', '#c0180a', .15); mouth(g, .09, 1.47, .43); rig.flames = []; for (let i = 0; i < 3; i++) { const f = add(g, mesh(new T.ConeGeometry(.1 - i * .025, .34 - i * .07, 14), new T.MeshBasicMaterial({ color: ['#ff6a1a', '#ffb81a', '#fff2a0'][i], transparent: true, opacity: .85 }), false), 0, .76, -.98 + i * .01); rig.flames.push(f); }
    arms(g, rig, red, .33, 1.12, .3, .05); legs(g, rig, .44, '#c8180a', '#ffc21a', '#e8200e', .17); return { group: g, rig };
  };
  // Pecora Nuvoletta – Wolkenschaf mit Heiligenschein und Regenbogenschal
  B.pecora = () => {
    const g = new T.Group(), rig = rigN(), cl = M.satin('#ffffff', { roughness: .95, emissive: '#3a4a6a', emissiveIntensity: .12 }), face = M.satin('#5a4a6a', { roughness: .6 }); setSeed(77);
    for (let i = 0; i < 34; i++) { const a = rnd() * PI * 2, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u); add(g, mesh(sph(.2 + rnd() * .08, 16, 12), cl), Math.cos(a) * q * .38, .92 + u * .33, Math.sin(a) * q * .42 - .05); } add(g, mesh(sph(.42), cl), 0, .92, -.05);
    const hd = new T.Group(); at(hd, 0, 1.4, .32); g.add(hd); add(hd, mesh(sph(.24), face), 0, 0, 0, .9, 1.1, .95); add(hd, mesh(sph(.14), M.satin('#8a7a9a')), 0, -.12, .16, 1.1, .8, .8); for (let i = 0; i < 9; i++) add(hd, mesh(sph(.12, 14, 10), cl), (rnd() - .5) * .34, .22 + rnd() * .1, (rnd() - .5) * .26);
    for (const s of [-1, 1]) { const e = add(hd, mesh(sph(.1), face), s * .27, .06, -.02, 1.4, .45, .7); e.rotation.z = -s * .4; } eyes(hd, .08, .1, .06, .18, '#3a8aff', null, .2); mouth(hd, .05, -.15, .27, '#2a1a3a');
    const halo = add(g, mesh(new T.TorusGeometry(.24, .032, 12, 40), new T.MeshBasicMaterial({ color: '#ffe27a' }), false), 0, 1.98, .28); halo.rotation.x = PI / 2 - .15; rig.halo = halo;
    ['#ff4a5a', '#ffa83a', '#ffe64a', '#4ae07a', '#4aa8ff', '#a86aff'].forEach((c, i) => { const r = add(g, mesh(new T.TorusGeometry(.2 + i * .006, .022, 8, 32), M.satin(c)), 0, 1.24 - i * .03, .2); r.rotation.x = PI / 2 - .3; });
    for (const s of [-1, 1]) { const w = new T.Group(); at(w, s * .42, 1.12, -.14); for (let i = 0; i < 4; i++) { const f = add(w, mesh(sph(.16, 14, 10), cl), s * (.12 + i * .12), .08 + i * .05, -.02, 1, .4 - i * .04, .16); f.rotation.z = s * .5; } g.add(w); rig.wings.push({ o: w, s, amp: .7, base: 0, axis: 'z' }); }
    legs(g, rig, .48, '#5a4a6a', '#ffd23a', '#ffffff', .19, .06); return { group: g, rig };
  };
  // Axolotl Bubbletea – Axolotl im Becher mit Tapioka-Perlen
  B.axolotl = () => {
    const g = new T.Group(), rig = rigN(), pink = M.gloss('#ff9ac8', { roughness: .35 }), hot = M.satin('#ff4a8a', { roughness: .5 }), tea = M.gloss('#d8a070', { roughness: .25 });
    add(g, mesh(lathe([[0, 0], [.3, 0], [.34, .1], [.41, .78], [0, .78]]), tea), 0, .45, 0); add(g, mesh(lathe([[.32, -.01], [.44, .9], [.46, .92]]), new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .22, roughness: .02, clearcoat: 1, side: T.DoubleSide, depthWrite: false }), false), 0, .45, 0);
    setSeed(9); for (let i = 0; i < 26; i++) { const a = rnd() * 7, q = .33 * Math.sqrt(rnd()) + .02; add(g, mesh(sph(.055, 12, 10), M.gloss('#2a1208', { roughness: .1 })), Math.cos(a) * Math.max(q, .29), .52 + rnd() * .26, Math.sin(a) * Math.max(q, .29)); }
    add(g, mesh(new T.TorusGeometry(.45, .03, 10, 40), M.gloss('#ffffff')), 0, 1.37, 0).rotation.x = PI / 2; add(g, mesh(sph(.36), pink), 0, 1.56, .05, 1.25, .82, 1); add(g, mesh(sph(.2), M.satin('#ffd0e4')), 0, 1.46, .28, 1.3, .6, .7);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const q = new T.Group(); at(q, s * .4, 1.64 - i * .11, -.05); add(q, mesh(taperTube(curve([[0, 0, 0], [s * .16, .06, -.03], [s * .3, .16 - i * .09, -.05]]), .035, 16, 8, t => 1 - t * .6), hot)); for (let k = 0; k < 4; k++) add(q, mesh(sph(.035, 8, 6), hot), s * (.1 + k * .06), .08 + k * .03 - i * .02 * k, -.03); g.add(q); rig.wig.push({ o: q, ph: i + s, amp: .12, axis: 'z' }); } add(g, mesh(sph(.05), hot), s * .27, 1.5, .33, 1, .6, .4); }
    eyes(g, .07, .2, 1.63, .34, '#1a1a2a', null, .25); mouth(g, .1, 1.52, .4, '#a01a4a'); const st = add(g, mesh(cyl(.045, .045, .75, 16), M.gloss('#ffffff', { map: stripes('straw', '#ffffff', '#ff3a7a', 6) })), .22, 2, -.16); st.rotation.z = -.2;
    arms(g, rig, pink, .43, 1.12, .32, .055); legs(g, rig, .42, '#ff9ac8', '#7a4aff', '#ffffff', .17); return { group: g, rig };
  };
  // Riccio Ananasso – Igel mit Ananas als Stachelkleid
  B.riccio = () => {
    const g = new T.Group(), rig = rigN(), pine = M.satin('#e8a020', { roughness: .5 }), tip = M.gloss('#8a5a10'), leaf = M.gloss('#3aa03a', { roughness: .4 }), skin = M.satin('#f0c898', { roughness: .65 });
    add(g, mesh(sph(.48), pine), 0, .98, -.06, 1, 1.15, .95); for (let j = 0; j < 9; j++) for (let i = 0; i < 13; i++) { const v = (j + .5) / 9 * PI, a = (i + (j % 2) * .5) / 13 * PI * 2; const nx = Math.sin(v) * Math.cos(a), ny = Math.cos(v), nz = Math.sin(v) * Math.sin(a); if (nz > .62 && ny < .55) continue; const c = mesh(new T.ConeGeometry(.055, .16, 4), j % 2 ? pine : tip); at(c, nx * .5, .98 + ny * .57, -.06 + nz * .48); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(nx, ny, nz).normalize()); g.add(c); }
    add(g, mesh(sph(.36), skin), 0, .98, .2, .95, 1.1, .7); add(g, mesh(new T.ConeGeometry(.14, .3, 24), skin), 0, 1.08, .5).rotation.x = PI / 2; add(g, mesh(sph(.065), M.gloss('#1a1210')), 0, 1.09, .67);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + r * .4, l = new T.Group(); at(l, 0, 1.5 + r * .06, -.06); l.rotation.y = a; const m = add(l, mesh(taperTube(curve([[0, 0, .04], [0, .24, .1 + (2 - r) * .05], [0, .36 + r * .1, .2 + (2 - r) * .1]]), .05, 14, 6, t => 1 - t * .9), leaf)); m.scale.x = 1.3; g.add(l); }
    eyes(g, .085, .14, 1.26, .39, '#2a5a2a', null, .2); mouth(g, .07, .93, .46); arms(g, rig, skin, .4, .95, .3, .05); legs(g, rig, .4, '#f0c898', '#ff7a1a', '#ffe14a', .17); return { group: g, rig };
  };
  // Gatto Sushino – Katze als Nigiri mit Lachs-Decke
  B.gatto = () => {
    const g = new T.Group(), rig = rigN(), rice = M.satin('#ffffff', { roughness: .6, bumpMap: noiseB('rice', 700, 2, 6), bumpScale: .05 }), salm = M.gloss('#ffffff', { map: stripes('salmon', '#ff7a3a', '#ffb88a', 6), roughness: .18 }), nori = M.satin('#14301e', { roughness: .5 }), fur = M.satin('#f0a04a', { roughness: .75, bumpMap: noiseB('catF', 1800, .4, 1.4), bumpScale: .01 });
    const b = add(g, mesh(extrude(roundRect(.62, .5, .18), .8, .1), rice), 0, .8, -.05); b.castShadow = true; const s1 = add(g, mesh(extrude(roundRect(.7, .1, .05), .98, .06), salm), 0, 1.14, -.05); s1.scale.y = 1.1; add(g, mesh(extrude(roundRect(.88, .82, .12), .12, .015), nori), 0, .93, -.12);
    const hd = new T.Group(); at(hd, 0, 1.36, .3); g.add(hd); add(hd, mesh(sph(.31), fur), 0, 0, 0, 1.12, .9, .95); for (const s of [-1, 1]) { const e = add(hd, mesh(new T.ConeGeometry(.12, .22, 4), fur), s * .2, .3, -.02); e.rotation.z = -s * .25; add(hd, mesh(new T.ConeGeometry(.07, .14, 4), M.satin('#ffa0b0')), s * .2, .29, .03).rotation.z = -s * .25; for (let k = 0; k < 3; k++) { const w = add(hd, mesh(cyl(.005, .005, .3, 4), M.satin('#ffffff')), s * .27, -.06 + (k - 1) * .04, .22); w.rotation.z = PI / 2 + s * (k - 1) * .2; } add(hd, mesh(sph(.09), M.satin('#fff0dc')), s * .07, -.1, .26, 1, .75, .7); }
    add(hd, mesh(sph(.035), M.satin('#ff6a8a')), 0, -.04, .33, 1.2, .8, 1); eyes(hd, .085, .13, .07, .24, '#4ab84a', null, .2); const wa = add(hd, mesh(sph(.09), M.satin('#9ad04a', { roughness: .8 })), 0, .3, .02, 1, .8, 1); wa.castShadow = false;
    const tail = add(g, mesh(taperTube(curve([[0, .85, -.5], [.1, 1, -.8], [-.05, 1.3, -.85], [.12, 1.55, -.8]]), .06, 30, 8, t => 1 - t * .3), fur)); rig.wig.push({ o: tail, ph: 1, amp: .12, axis: 'z' }); arms(g, rig, fur, .42, .98, .3, .055); legs(g, rig, .46, '#f0a04a', '#e8203a', '#ffffff', .19); return { group: g, rig };
  };
  // Ape Microfonina – Biene mit Mikrofon-Kopf
  B.ape = () => {
    const g = new T.Group(), rig = rigN(), mesh1 = M.metal('#c8ccd4', { roughness: .35, bumpMap: tex('micgrid', 128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#000'; x.lineWidth = 3; for (let i = 0; i <= w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }, [3, 2]), bumpScale: .03 }), dark = M.satin('#1c1a24', { roughness: .6 });
    const st = M.gloss('#ffffff', { map: stripes('bee', '#ffc81a', '#1c1a24', 3), roughness: .45 }); add(g, mesh(sph(.42), st), 0, .92, 0, 1, 1.05, .92); const sting = add(g, mesh(new T.ConeGeometry(.05, .2, 12), dark), 0, .78, -.44); sting.rotation.x = -PI / 2;
    add(g, mesh(sph(.33, 40, 28), mesh1), 0, 1.6, .03); add(g, mesh(new T.TorusGeometry(.33, .035, 12, 40), M.metal('#ff3a8a', { roughness: .2 })), 0, 1.58, .03).rotation.x = PI / 2; add(g, mesh(cyl(.2, .15, .16, 24), dark), 0, 1.3, 0);
    eyes(g, .1, .14, 1.68, .3, '#7a3aff', null, .2); mouth(g, .09, 1.47, .33, '#ff3a8a'); for (const s of [-1, 1]) { add(g, mesh(taperTube(curve([[s * .1, 1.9, 0], [s * .16, 2.05, .05], [s * .26, 2.1, .12]]), .014, 12, 6, () => 1), dark)); add(g, mesh(sph(.045), M.gloss('#ffc81a')), s * .27, 2.1, .13); const w = new T.Group(); at(w, s * .2, 1.18, -.22); for (const [q, y] of [[.34, .1], [.24, -.1]]) { const f = add(w, mesh(sph(q, 20, 12), new T.MeshPhysicalMaterial({ color: '#dff4ff', transparent: true, opacity: .55, roughness: .05, clearcoat: 1 }), false), s * q, y, 0, 1, .45, .06); f.rotation.z = s * (y > 0 ? .45 : -.2); } g.add(w); rig.wings.push({ o: w, s, amp: .5, base: 0, axis: 'z', fast: true }); }
    arms(g, rig, dark, .38, 1.05, .32, .04, M.gloss('#ffc81a')); legs(g, rig, .44, '#1c1a24', '#ff3a8a', '#ffffff', .16, .05); return { group: g, rig };
  };
  // Granchio Boombox – Krabbe mit Ghettoblaster als Panzer
  B.granchio = () => {
    const g = new T.Group(), rig = rigN(), red = M.gloss('#ff5a3a', { roughness: .25 }), box = M.gloss('#2a2a38', { roughness: .3 }), chrome = M.metal('#d8dce4', { roughness: .2 });
    add(g, mesh(extrude(roundRect(1.06, .62, .1), .36, .05), box), 0, 1.02, -.02); for (const s of [-1, 1]) { const r = add(g, mesh(new T.TorusGeometry(.19, .03, 12, 32), chrome), s * .32, 1.02, .22); r.userData.b = 1; const c = add(g, mesh(sph(.17, 24, 14), M.satin(s < 0 ? '#ff3ad0' : '#3ad0ff', { roughness: .4, emissive: s < 0 ? '#ff3ad0' : '#3ad0ff', emissiveIntensity: .35 })), s * .32, 1.02, .2, 1, 1, .35); (rig.boom = rig.boom || []).push(c); }
    add(g, mesh(extrude(roundRect(.2, .16, .03), .03, .01), M.gloss('#ffd23a')), 0, 1.12, .22); for (let i = 0; i < 3; i++) add(g, mesh(sph(.03), chrome), -.06 + i * .06, .92, .23); const h = add(g, mesh(new T.TorusGeometry(.34, .035, 10, 30, PI), chrome), 0, 1.36, -.02); h.scale.y = .6;
    add(g, mesh(sph(.44), red), 0, .72, 0, 1.15, .5, .85); for (const s of [-1, 1]) { add(g, mesh(cyl(.035, .04, .28, 12), red), s * .15, 1.48, .1); const a = new T.Group(); at(a, s * .56, .86, .1); add(a, mesh(cyl(.06, .07, .36, 12), red), s * .1, .16, .04).rotation.z = -s * .6; const claw = new T.Group(); at(claw, s * .26, .42, .06); add(claw, mesh(sph(.19), red), 0, 0, 0, .85, 1, .6); for (const q of [-1, 1]) add(claw, mesh(new T.ConeGeometry(.08, .28, 14), red), q * .09, .23, 0).rotation.z = q * -.15; a.add(claw); g.add(a); rig.wings.push({ o: a, s, amp: .35, base: 0 }); }
    eyes(g, .115, .15, 1.68, .12, '#2a2a2a', null, .12); mouth(g, .1, .76, .36); for (const [x, z] of [[-.3, .12], [.3, .12], [-.34, -.16], [.34, -.16]]) { const p = new T.Group(); at(p, x, .62, z); const s = Math.sign(x); add(p, mesh(taperTube(curve([[0, 0, 0], [s * .16, -.12, 0], [s * .2, -.6, .03]]), .06, 16, 8, t => 1 - t * .6), red)); g.add(p); rig.legs.push({ o: p, s: x * z > 0 ? 1 : -1, amp: .4 }); } return { group: g, rig };
  };
  // Bradipo Cuscinone – Faultier, das mit seinem Kissen verschmolzen ist
  B.bradipo = () => {
    const g = new T.Group(), rig = rigN(), fab = M.satin('#ffffff', { map: tex('pillow', 128, 128, (x, w, h) => { x.fillStyle = '#7ab0ff'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6c8'; setSeed(12); for (let i = 0; i < 14; i++) { const a = rnd() * w, b = rnd() * h; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); x.fillStyle = '#7ab0ff'; x.beginPath(); x.arc(a + 3, b - 1, 5, 0, 7); x.fill(); x.fillStyle = '#fff6c8'; } }), roughness: .85 }), fur = M.satin('#a88a68', { roughness: .9, bumpMap: noiseB('slothF', 2200, .5, 1.8), bumpScale: .03 }), cream = M.satin('#f0e0c0', { roughness: .8 });
    add(g, mesh(sph(.5, 40, 30), fab), 0, .92, -.04, 1.08, 1.05, .62); for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(g, mesh(sph(.12, 16, 12), fab), sx * .42, .92 + sy * .42, -.04); for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(g, mesh(new T.ConeGeometry(.05, .16, 10), M.satin('#ffd23a')), sx * .55, .92 + sy * .53, -.04).rotation.z = sx * sy > 0 ? -sx * .8 * sy : 2.4 * -sx * sy;
    add(g, mesh(sph(.3), fur), 0, 1.55, .1, 1.1, .95, .9); add(g, mesh(sph(.24), cream), 0, 1.52, .22, 1.05, .85, .55); for (const s of [-1, 1]) add(g, mesh(sph(.1), M.satin('#5a4030')), s * .14, 1.55, .31, 1.3, .65, .4).rotation.z = -s * .35; add(g, mesh(sph(.05), M.gloss('#2a1a14')), 0, 1.5, .37, 1.4, .8, .8);
    eyes(g, .07, .12, 1.57, .31, '#4a2a10', '#a88a68', .15); mouth(g, .11, 1.42, .33, '#5a3020'); const cap = add(g, mesh(taperTube(curve([[0, 1.76, .05], [0, 2, -.02], [.18, 2.12, -.1], [.38, 1.98, -.12]]), .26, 26, 18, t => 1 - t * .88), M.satin('#ff6a9a', { roughness: .7 }))); cap.castShadow = true; add(g, mesh(sph(.07), cream), .4, 1.95, -.12);
    arms(g, rig, fur, .5, 1.12, .5, .075, cream); legs(g, rig, .42, '#a88a68', '#ffffff', '#ff6a9a', .2, .08); return { group: g, rig };
  };
  // Re Polpettone – der Fleischbällchen-König, Endgegner der Weltreise
  B.polpettone = () => {
    const g = new T.Group(), rig = rigN(), meat = M.satin('#7a4226', { roughness: .8, bumpMap: noiseB('meatK', 700, 2, 9), bumpScale: .09 }), sauce = M.gloss('#d0240e', { roughness: .1 }), gold = M.metal('#ffc83a', { roughness: .18 });
    const b = new T.Group(); at(b, 0, 1.02, 0); g.add(b); add(b, mesh(sph(.66, 48, 36), meat)); const s1 = mesh(new T.SphereGeometry(.69, 40, 20, 0, PI * 2, 0, PI * .32), sauce); add(b, s1); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, q = .3 + (i * 37 % 10) / 28; add(b, mesh(sph(.1, 16, 12), sauce), Math.cos(a) * .6, .62 - q, Math.sin(a) * .6, .9, 1.7, .5).rotation.y = -a; }
    const cr = new T.Group(); at(cr, 0, .66, 0); b.add(cr); add(cr, mesh(cyl(.3, .27, .16, 32, 1), gold)); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; add(cr, mesh(new T.ConeGeometry(.07, .22, 4), gold), Math.cos(a) * .27, .17, Math.sin(a) * .27); add(cr, mesh(sph(.035), M.gloss(['#ff3a5a', '#3ad0ff', '#3ae07a'][i % 3])), Math.cos(a) * .27, .3, Math.sin(a) * .27); }
    eyes(b, .14, .22, .14, .54, '#e8200e', '#5a2a14', .2); for (const s of [-1, 1]) { const br = add(b, mesh(extrude(roundRect(.3, .07, .03), .05, .015), M.satin('#2a120a')), s * .22, .34, .62); br.rotation.z = s * .4; } const m = add(b, mesh(sph(.24, 24, 14), M.satin('#2a0806')), 0, -.2, .56, 1.2, .55, .45); m.castShadow = false; for (let i = 0; i < 5; i++) add(b, mesh(new T.ConeGeometry(.04, .1, 8), M.gloss('#fff8e8')), -.18 + i * .09, -.12, .65 - Math.abs(i - 2) * .02).rotation.x = PI;
    for (let i = 0; i < 6; i++) add(b, mesh(new T.TubeGeometry(curve([[-.3 + i * .12, -.55, .2], [-.4 + i * .15, -.72, .35 - i * .05], [-.35 + i * .14, -.6, -.3]]), 24, .028, 6), M.gloss('#f0c35c'))); arms(g, rig, meat, .64, 1.1, .42, .09, meat); legs(g, rig, .4, '#7a4226', '#ffc83a', '#d0240e', .26, .09); rig.ball = b; return { group: g, rig };
  };

  LIST.push(
    { id: 'axolotl', name: 'Axolotl Bubbletea', color: '#ff9ac8', pitch: 1.4, need: 3, say: ['Axolotl Bubbletea, perla perla, che idea!', 'Slurp slurp, tapioca, salto sopra la foca!', 'Branchie rosa, cannuccia, la mia vita è una capriccia!'] },
    { id: 'gatto', name: 'Gatto Sushino', color: '#ff8a4a', pitch: 1.2, need: 6, say: ['Gatto Sushino, miao miao nel tonnino!', 'Wasabi, wasabò, sette vite e ancora un po’!', 'Riso, alga, salmone, salto come un campione!'] },
    { id: 'riccio', name: 'Riccio Ananasso', color: '#e8a020', pitch: 1.1, need: 10, say: ['Riccio Ananasso, pungo pungo a ogni passo!', 'Tropicale, spinosino, rotolo fino al mattino!', 'Ananas sulla pizza? Mamma mia, che tristizza!'] },
    { id: 'ape', name: 'Ape Microfonina', color: '#ffc81a', pitch: 1.5, need: 15, say: ['Ape Microfonina, uno due tre, prova prova!', 'Bzzz bzzz, karaoke, miele miele okey dokey!', 'Canto, volo, pizzico, che concerto magnifico!'] },
    { id: 'granchio', name: 'Granchio Boombox', color: '#ff5a3a', pitch: .8, need: 0, world: 1, say: ['Granchio Boombox, chela chela, tunz tunz tunz!', 'Cammino di lato, il basso è esagerato!', 'Scoglio, sabbia, discoteca, balla pure la bistecca!'] },
    { id: 'bradipo', name: 'Bradipo Cuscinone', color: '#7ab0ff', pitch: .6, need: 0, world: 2, say: ['Bradipo Cuscinone, ronf ronf, che missione!', 'Piano, pianissimo, salto comodissimo!', 'Cinque minuti ancora, poi parkour a tutta ora!'] },
    { id: 'bananino', name: 'Bananino Gorillone', color: '#ffd52e', pitch: .65, need: 0, world: 3, say: ['Bananino Gorillone, buccia buccia, scivolone!', 'Uga uga, banana split, salto sempre a ritmo di beat!', 'Gorilla in pigiama giallo, più elegante di un cavallo!'] },
    { id: 'discoballo', name: 'Camaleonte Discoballo', color: '#c86aff', pitch: 1.05, need: 0, world: 4, say: ['Camaleonte Discoballo, cambio colore e poi ballo!', 'Specchio, specchietto, la palla sul tetto!', 'Luci, laser, lingua lunga, chi mi vede poi mi allunga!'] },
    { id: 'yeti', name: 'Yeti Ghiacciolino', color: '#8adcff', pitch: .7, need: 0, world: 5, say: ['Yeti Ghiacciolino, brrr brrr, che freschino!', 'Stecco, neve, limone, gelo gelo nel pancione!', 'Lecca lecca la montagna, chi mi scioglie poi si bagna!'] },
    { id: 'drago', name: 'Drago Peperoncino', color: '#ff3a1a', pitch: .85, need: 0, world: 6, say: ['Drago Peperoncino, fuoco fuoco nel camino!', 'Piccante, piccantissimo, volo caldissimo!', 'Sputo fiamme sulla pasta, un morsetto e poi mi basta!'] },
    { id: 'pecora', name: 'Pecora Nuvoletta', color: '#dfeaff', pitch: 1.3, need: 0, world: 7, say: ['Pecora Nuvoletta, bee bee, in cielo in fretta!', 'Soffice, sofficino, piove latte sul cuscino!', 'Conta le pecore, uno due tre, la più bella è vicino a te!'] },
    { id: 'polpettone', name: 'Re Polpettone', color: '#d0240e', pitch: .4, need: 30, boss: true, say: ['Io sono Re Polpettone, inchinatevi al ragù!', 'Rotolo, rotolone, vi schiaccio col pancione!', 'Corona di grana, salsa sovrana!'] },
  );
  const anim = BRChars.animate;
  BRChars.animate = (rig, t, move, air) => { anim(rig, t, move, air); if (rig.disco) rig.disco.rotation.y = t * 1.4; if (rig.halo) rig.halo.position.y = 1.98 + Math.sin(t * 2.4) * .03; if (rig.boom) rig.boom.forEach((c, i) => { c.scale.z = .35 + Math.max(0, Math.sin(t * 9 + i)) * .25; }); };
})();
