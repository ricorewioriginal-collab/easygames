'use strict';
/* Bunte Insel – Farb-Waschanlage 🫧 an der äußeren Ringstraße: mit einem Fahrzeug langsam hineinfahren → Bürsten drehen, Schaum,
   und das Fahrzeug kommt in einer neuen Farbe heraus („FRISCH LACKIERT!“). Wie die Lackiererei in großen Open-World-Spielen, nur ohne Verfolgung.
   Farben reihum (je Fahrzeug), erste Wäsche +2 ⭐ (save.wasch = Anzahl). Neu lackiert wird das echte Modell (BI.Autos.repaint). Test: tests/waschanlage.mjs */
BI.WASCH_FARBEN = [['Feuerrot', 0xe8453c], ['Himmelblau', 0x3fa0ff], ['Grasgrün', 0x4cd07d], ['Sonnengelb', 0xffd23f], ['Pink', 0xff5ab4], ['Lila', 0x8a5cf6], ['Orange', 0xff8a1f], ['Türkis', 0x22c7c7], ['Schneeweiß', 0xf2f2f2], ['Nachtschwarz', 0x2b2f3a]];
BI.createWasch = function (G) {
  const { scene, W, P, A, fx, say, save, persist } = G, K = { busy: 0, inside: false }, TAU = Math.PI * 2;
  /* Platz: knapp außerhalb der Ringstraße, Einfahrt zur Straße hin (erster freier Platz aus einer festen Liste, sonst Suche) */
  const RB = BI.WORLD.RB, ok = (x, z) => W.free(x, z, 7) && !W.onRoad(x, z) && W.groundY(x, z) < .2;
  let at = null; for (const a of [.5, 3.1, 6.0, 2.95, 3.65, .85, 1.8, 4.15]) { const r = RB + 11, x = Math.sin(a) * r, z = Math.cos(a) * r; if (ok(x, z)) { at = { a, x, z }; break; } }
  if (!at) for (let a = 0; a < TAU && !at; a += .03) { const r = RB + 11, x = Math.sin(a) * r, z = Math.cos(a) * r; if (ok(x, z)) at = { a, x, z }; }
  if (!at) { K.update = () => { }; return K; }
  K.x = at.x; K.z = at.z; const o = { x: Math.sin(at.a), z: Math.cos(at.a) }, t = { x: o.z, z: -o.x }, ry = Math.atan2(o.x, o.z);
  const P0 = (u, w) => ({ x: at.x + t.x * u + o.x * w, z: at.z + t.z * u + o.z * w });
  const b = new BI.Batch(), WALL = 0xff9ac8, WH = 0xffffff, BL = 0x6ad0ff;
  { const c = P0(0, 0); b.box(c.x, .01, c.z, 7.2, .06, 10, 0xbfe6ff, ry); }
  for (const sd of [-1, 1]) {
    const c = P0(sd * 3.4, 0); b.box(c.x, 0, c.z, .5, 3.8, 10, WALL, ry); b.box(c.x, 1.2, c.z, .56, .35, 10.04, WH, ry); b.box(c.x, 2.2, c.z, .56, .35, 10.04, BL, ry);
    for (let w = -4.5; w <= 4.5; w += 1.5) { const q = P0(sd * 3.4, w); W.addCircle(q.x, q.z, .55, false, 3.8); }
  }
  /* kein geschlossenes Dach, damit die Kamera beim Waschen hineinsieht: nur Träger vorn, Mitte und hinten */
  for (const w of [-4.9, 0, 4.9]) { const c = P0(0, w); b.box(c.x, 3.8, c.z, 7.6, .35, .5, BL, ry); }
  for (const w of [-5, 5]) { const c = P0(0, w); b.box(c.x, 3.2, c.z, 7.3, .6, .4, 0xffd23f, ry); }
  for (let k = 0; k < 7; k++) { const c = P0(-2.7 + k * .9, 5.1); b.sph(c.x, 4.25, c.z, .32, [0xff5a5a, 0xff9a3c, 0xffd23f, 0x4cd07d, 0x3fa0ff, 0x8a5cf6, 0xff5ab4][k], 1); }
  scene.add(b.mesh(BI.mat()));
  /* drehende Bürsten: zwei senkrechte an den Seiten, eine waagrechte oben */
  const brush = (col) => { const g = new THREE.Group(), bb = new BI.Batch(); bb.cyl(0, 0, 0, .12, .12, 2.6, 0x8a94a6, 6); for (let k = 0; k < 8; k++) bb.box(0, 1.3, 0, .1, 2.4, 1.3, col, k * TAU / 16); g.add(bb.mesh(BI.mat())); return g; };
  K.brushes = [];
  for (const [sd, col] of [[-1, 0x3fa0ff], [1, 0xff5ab4]]) { const g = brush(col), c = P0(sd * 2.45, .8); g.position.set(c.x, .2, c.z); scene.add(g); K.brushes.push({ g, ax: 'y' }); }
  { const g = brush(0xffd23f), c = P0(0, -1.2), h = new THREE.Group(); h.position.set(c.x, 3.4, c.z); h.rotation.y = ry; g.rotation.z = Math.PI / 2; g.position.x = 1.3; h.add(g); scene.add(h); K.brushes.push({ g, ax: 'y', top: true }); }
  if (G.textSprite) { const s = G.textSprite('🫧 Farb-Waschanlage', 6.2, 1.2, 60), c = P0(0, 5.4); s.position.set(c.x, 5.6, c.z); scene.add(s); }
  K.at = () => { const c = P0(0, -9); return { x: c.x, z: c.z }; }; /* vor der Einfahrt (Wohin?-Ziel) */
  /* ---------- Waschen ---------- */
  let spin = 0, ph = 0, inV = null;
  function finish(v) {
    const L = BI.WASCH_FARBEN, i = ((v.washI == null ? Math.floor(Math.random() * L.length) : v.washI) + 1) % L.length, [name, hex] = L[i]; v.washI = i;
    if (BI.Autos) BI.Autos.repaint(v, hex); fx.burst(v.x, 2, v.z, 50, [0xffffff, BI.C.blue, BI.C.pink, hex], 8, 1.2, 26, 7); A.fanfare && A.fanfare();
    const first = !save.wasch; save.wasch = (save.wasch || 0) + 1; if (first && G.addStars) G.addStars(2); persist && persist();
    G.banner && G.banner('FRISCH LACKIERT!', '🎨 ' + name + (first ? ' · +2 ⭐' : '')); say('🫧 Blitzblank! Dein ' + v.spec.name + ' ist jetzt ' + name + '.', 2600);
  }
  K.update = function (dt) {
    const v = P.veh, sp = v && v.spec, d = v ? Math.hypot(v.x - at.x, v.z - at.z) : 99, can = v && !v.isTrain && !sp.fly && !sp.boat && !sp.remote;
    if (K.busy > 0) {
      K.busy -= dt; spin = Math.min(1, spin + dt * 3); if (inV) inV.v *= Math.max(0, 1 - dt * 4);
      if (Math.random() < dt * 30) { const q = P0((Math.random() - .5) * 5, (Math.random() - .5) * 6); fx.emit(q.x, 1 + Math.random() * 2.5, q.z, (Math.random() - .5) * 2, 1.2, (Math.random() - .5) * 2, .9, 30, 1, 1, 1, 0, .6); }
      if (K.busy <= 0 && inV) { finish(inV); inV = null; }
    } else spin = Math.max(0, spin - dt);
    ph += dt * (2 + spin * 14); for (const br of K.brushes) br.g.rotation[br.top ? 'x' : 'y'] = ph * (br.top ? 1 : (br.g.position.x > at.x ? -1 : 1));
    if (!can || d > 6) { K.inside = false; return; }
    if (!K.inside && d < 3 && K.busy <= 0 && Math.abs(v.v) < 9) { K.inside = true; inV = v; K.busy = 2.6; say('🫧 Schaum, Bürsten, Wasser … gleich glänzt es!', 2200); A.pop && A.pop(); }
  };
  return K;
};
