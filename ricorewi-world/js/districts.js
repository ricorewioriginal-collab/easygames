/* RicoReWi World – weitere Stadtteile zu Fuß, alles spielbar:
 *  Stadtpark (Norden, Gasse zwischen den Nord-Clubs): See zum Schwimmen mit Tretbooten, Spielplatz mit Schaukel, Wippe und
 *    Rutsche, Fußballplatz (echter Ball, Tore, zwei Mitspieler), Eisdiele, Bänke, Picknickdecken, Blumenbeete.
 *  Strand (Osten, hinter AnMaCha City und Kino): Sand, Meer zum Schwimmen, Beach-Bar, Liegen mit Sonnenschirmen,
 *    Beachvolleyball gegen zwei Spieler, Steg mit Bananenboot, Lagerfeuer.
 * Bauen in die Stadt-Fläche (RW.Engine.buildCity ruft build und danach link auf). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E;
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  const glow = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i || 2.2), toneMapped: false });
  const PARK = { x0: -62, z0: -144, x1: 62, z1: -72, cx: 0, cz: -108 };
  const BEACH = { x0: 88, z0: -52, x1: 172, z1: 52 };
  const LAKE = { x: -26, z: -112, rx: 15, rz: 9.5 };
  const SEA_X = 150;

  function plane(w, d, m, rep) { const p = new T.Mesh(new T.PlaneGeometry(w, d), m); if (rep && m.map) { m.map.repeat.set(rep[0], rep[1]); } p.rotation.x = -Math.PI / 2; p.receiveShadow = true; return p; }
  function canvasTex(w, h, f, rep) { const t = E.canvasTex(w, h, f); t.wrapS = t.wrapT = T.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; }
  function waterMat(col, op) { const wn = E.tex('water_nor.jpg', 6); const m = new T.MeshStandardMaterial({ color: col, roughness: 0.06, metalness: 0.15, normalMap: wn, transparent: true, opacity: op, envMapIntensity: 1.7 }); return m; }

  // ---------------------------------------------------------------- Ball (Fußball, Volleyball) mit einfacher Physik
  const balls = [];
  function ball(a, o) {
    const tex = canvasTex(128, 64, (g, w, h) => { g.fillStyle = o.kind === 'volley' ? '#ffe9a8' : '#f4f4f8'; g.fillRect(0, 0, w, h); g.fillStyle = o.kind === 'volley' ? '#2a7bd6' : '#111'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 24 + 10, i % 2 ? 18 : 44, 9, 0, 7); g.fill(); } });
    const m = new T.Mesh(new T.SphereGeometry(o.r, 20, 14), new T.MeshStandardMaterial({ map: tex, roughness: 0.45 })); m.castShadow = E.q > 0; a.group.add(m);
    const b = Object.assign({ m, p: new T.Vector3(o.x, o.r, o.z), v: new T.Vector3(), last: '', cool: 0 }, o); balls.push(b); m.position.copy(b.p); return b;
  }
  function ballStep(b, dt) {
    const p = b.p, v = b.v, R = b.rect;
    v.y -= 9.8 * dt; p.addScaledVector(v, dt);
    if (p.y < b.r) { p.y = b.r; if (v.y < -1.2) v.y *= -0.55; else v.y = 0; const f = Math.max(0, 1 - (b.kind === 'volley' ? 3.5 : 1.1) * dt); v.x *= f; v.z *= f; }
    if (p.x < R.x0) { p.x = R.x0; v.x = Math.abs(v.x) * 0.6; } if (p.x > R.x1) { p.x = R.x1; v.x = -Math.abs(v.x) * 0.6; }
    if (p.z < R.z0) { p.z = R.z0; v.z = Math.abs(v.z) * 0.6; } if (p.z > R.z1) { p.z = R.z1; v.z = -Math.abs(v.z) * 0.6; }
    b.m.position.copy(p); const sp = Math.hypot(v.x, v.z); if (sp > 0.05) { b.m.rotation.x += v.z * dt / b.r; b.m.rotation.z -= v.x * dt / b.r; }
    if (b.cool > 0) b.cool -= dt;
  }
  function kick(b, dx, dz, power, lift, who) { const l = Math.hypot(dx, dz) || 1; b.v.set(dx / l * power, lift, dz / l * power); b.last = who; b.cool = 0.35; }

  // ---------------------------------------------------------------- Stadtpark
  function park(a) {
    const G = new T.Group(); a.group.add(G);
    const pav = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b9ab92'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + (i % 50)},${80 + (i % 40)},${60 + (i % 30)},.35)`; g.fillRect((i * 53) % w, (i * 97) % h, 3, 3); } }, [1, 1]);
    // Rundweg (Ellipse) und Zugang aus der Gasse zwischen den Nord-Clubs
    { const ring = new T.Mesh(new T.RingGeometry(36, 39, 96, 1), new T.MeshStandardMaterial({ map: pav, roughness: 0.95 })); ring.scale.set(1, 0.62, 1); ring.rotation.x = -Math.PI / 2; ring.position.set(PARK.cx, 0.012, PARK.cz); ring.geometry.rotateZ(0); G.add(ring);
      const st = plane(4, 18, new T.MeshStandardMaterial({ map: pav, roughness: 0.95 })); st.position.set(11, 0.012, -67); G.add(st);
      const st2 = plane(4, 12, new T.MeshStandardMaterial({ map: pav, roughness: 0.95 })); st2.position.set(11, 0.012, -80); G.add(st2); }
    const sign = E.neonSign('🌳 Stadtpark', '#6cff8a', null, 5, 1.1); sign.position.set(11, 4.2, -74); G.add(sign);
    for (const sx of [8.6, 13.4]) { const p = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 4.4, 10), M('#2a2d38', { metalness: 0.7 })); p.position.set(sx, 2.2, -74); G.add(p); a.colliders.push(E.rect(sx, -74, 0.5, 0.5)); }
    // See zum Schwimmen
    const wm = waterMat('#2b7f9a', 0.92), lake = new T.Mesh(new T.CircleGeometry(1, 72), wm); lake.scale.set(LAKE.rx, LAKE.rz, 1); lake.rotation.x = -Math.PI / 2; lake.position.set(LAKE.x, 0.035, LAKE.z); G.add(lake);
    const shore = new T.Mesh(new T.TorusGeometry(1, 0.045, 8, 96), M('#8d8a84', { roughness: 0.95 })); shore.scale.set(LAKE.rx + 0.3, LAKE.rz + 0.3, 6); shore.rotation.x = -Math.PI / 2; shore.position.set(LAKE.x, 0.02, LAKE.z); G.add(shore);
    for (let i = 0; i < 26; i++) { const an = i / 26 * Math.PI * 2, r = 1.06 + (i % 3) * 0.03, rk = new T.Mesh(new T.DodecahedronGeometry(0.35 + (i % 4) * 0.12, 0), M('#7a7770', { roughness: 1 })); rk.position.set(LAKE.x + Math.cos(an) * LAKE.rx * r, 0.12, LAKE.z + Math.sin(an) * LAKE.rz * r); rk.rotation.set(i, i * 2, 0); G.add(rk); }
    // Schilf am Ufer
    { const rm = M('#5a7a3a', { roughness: 1 }), rg = new T.CylinderGeometry(0.02, 0.03, 1.6, 4); for (let i = 0; i < 60; i++) { const an = 2.2 + (i / 60) * 1.4, r = 0.96 + (i % 5) * 0.02; const s = new T.Mesh(rg, rm); s.position.set(LAKE.x + Math.cos(an) * LAKE.rx * r + (i % 3) * 0.2, 0.8, LAKE.z + Math.sin(an) * LAKE.rz * r); s.rotation.z = (i % 7 - 3) * 0.05; G.add(s); } }
    // Tretboote (Schwäne) – eins kann man fahren
    const boats = [];
    for (let i = 0; i < 3; i++) {
      const b = new T.Group(); G.add(b);
      const hull = new T.Mesh(new T.SphereGeometry(1, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#f6f6f6', { roughness: 0.35 })); hull.scale.set(0.9, 0.5, 1.4); hull.rotation.x = Math.PI; hull.position.y = 0.45; b.add(hull);
      const rim = new T.Mesh(new T.TorusGeometry(1, 0.06, 8, 32), M('#ffffff')); rim.scale.set(0.9, 1.4, 1); rim.rotation.x = Math.PI / 2; rim.position.y = 0.45; b.add(rim);
      const neck = new T.Mesh(new T.TorusGeometry(0.55, 0.11, 10, 24, Math.PI * 1.1), M('#f6f6f6', { roughness: 0.35 })); neck.rotation.y = Math.PI / 2; neck.position.set(0, 1.0, 0.95); b.add(neck);
      const head = new T.Mesh(new T.SphereGeometry(0.17, 14, 10), M('#f6f6f6')); head.position.set(0, 1.45, 0.62); b.add(head);
      const beak = new T.Mesh(new T.ConeGeometry(0.07, 0.24, 10), M('#ff8a1e')); beak.rotation.x = Math.PI / 2; beak.position.set(0, 1.42, 0.82); b.add(beak);
      const seat = E.box(1.0, 0.12, 0.5, M('#c8102e')); seat.position.set(0, 0.55, -0.3); b.add(seat);
      boats.push({ b, ph: i / 3 * Math.PI * 2, seat: (() => { const o = new T.Object3D(); o.position.set(0, 0.47, -0.3); b.add(o); return o; })() });
    }
    a.updates.push((dt, t) => { wm.normalMap.offset.set(t * 0.01, t * 0.006); for (const o of boats) { const an = o.ph + t * 0.045; o.b.position.set(LAKE.x + Math.cos(an) * LAKE.rx * 0.58, Math.sin(t * 1.3 + o.ph) * 0.03, LAKE.z + Math.sin(an) * LAKE.rz * 0.55); o.b.rotation.y = -an; } });
    RW.Fest.addRide('swan', { seat: boats[0].seat, y: 0, label: 'Tretboot' });
    { const dock = E.box(2.2, 0.2, 5, M('#8a5a36', { roughness: 0.8 })); dock.position.set(LAKE.x + LAKE.rx * 0.2, 0.12, LAKE.z - LAKE.rz - 1); G.add(dock);
      a.inter.push({ x: LAKE.x + LAKE.rx * 0.2, z: LAKE.z - LAKE.rz - 2.6, r: 1.8, kind: 'festRide', ride: 'swan', label: '🦢 Tretboot fahren (1 ✨)' }); }
    // Eisdiele am Eingang
    { const g = new T.Group(); g.position.set(2, 0, -82); g.rotation.y = 0; G.add(g);
      const body = E.box(4, 2.6, 2.4, new T.MeshStandardMaterial({ map: E.canvasTex(256, 128, (c2, w, h) => { for (let i = 0; i < 10; i++) { c2.fillStyle = i % 2 ? '#ffb3d9' : '#fff6e8'; c2.fillRect(i * w / 10, 0, w / 10 + 1, h); } }), roughness: 0.6 })); body.position.y = 1.3; g.add(body);
      const aw = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 4.4, 16, 1, true, 0, Math.PI), M('#ff6fb0', { side: T.DoubleSide })); aw.rotation.z = Math.PI / 2; aw.scale.set(1, 1, 0.5); aw.position.set(0, 2.7, 1.2); g.add(aw);
      const cone = new T.Mesh(new T.ConeGeometry(0.4, 1.1, 16), M('#d69a52')); cone.rotation.x = Math.PI; cone.position.set(0, 3.9, 0); g.add(cone); const sc = new T.Mesh(new T.SphereGeometry(0.45, 16, 12), M('#ffb3d9')); sc.position.set(0, 4.55, 0); g.add(sc);
      const s = E.neonSign('🍦 Eisdiele', '#ff6fb0', null, 2.6, 0.6); s.position.set(0, 2.05, 1.26); g.add(s);
      a.colliders.push(E.rect(2, -82, 4.4, 2.8)); a.inter.push({ x: 2, z: -80.2, r: 1.7, kind: 'snackShop', title: '🍦 Eisdiele im Park', kinds: ['icecream', 'drink', 'zuckerwatte'], label: '🍦 Eis & Getränke kaufen' });
      a.parkNpcs.push({ m: 'pc_c09', x: 2, z: -82.6, ry: 0, anim: 'talk', name: 'Gina vom Eis', y: 0 }); }
    // Spielplatz
    { const ox = 26, oz = -98, sand = plane(16, 12, M('#e6d3a3', { roughness: 1 })); sand.position.set(ox, 0.015, oz); G.add(sand);
      const red = M('#e0503a', { roughness: 0.5 }), blue = M('#3a6fd8', { roughness: 0.5 }), yel = M('#ffd45a', { roughness: 0.5 }), metal = M('#b8bec8', { metalness: 0.8, roughness: 0.3 });
      // Schaukel
      for (const sx of [-2.4, 2.4]) for (const sz of [-0.9, 0.9]) { const leg = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.4, 8), red); leg.position.set(ox - 3 + sx * 0.98, 1.65, oz - 3 + sz); leg.rotation.x = sz > 0 ? -0.25 : 0.25; G.add(leg); }
      const bar = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 5.2, 8), red); bar.rotation.z = Math.PI / 2; bar.position.set(ox - 3, 3.25, oz - 3); G.add(bar);
      const swings = [];
      for (const sx of [-1.1, 1.1]) { const piv = new T.Group(); piv.position.set(ox - 3 + sx, 3.2, oz - 3); G.add(piv); for (const cz of [-0.22, 0.22]) { const ch = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 2.6, 4), metal); ch.position.set(cz, -1.3, 0); piv.add(ch); } const st = E.box(0.6, 0.06, 0.3, blue); st.position.y = -2.6; piv.add(st); const so = new T.Object3D(); so.position.set(0, -2.62, 0); piv.add(so); swings.push({ piv, so }); }
      // Rutsche
      const tower = E.box(1.4, 2, 1.4, yel); tower.position.set(ox + 3.5, 1, oz - 2.5); G.add(tower); const slide = E.box(0.9, 0.08, 4.2, blue); slide.position.set(ox + 3.5, 1.05, oz); slide.rotation.x = 0.48; G.add(slide);
      const ladder = E.box(0.8, 2, 0.1, metal); ladder.position.set(ox + 3.5, 1, oz - 3.3); G.add(ladder);
      // Wippe
      const sp = new T.Mesh(new T.CylinderGeometry(0.2, 0.25, 0.5, 10), red); sp.position.set(ox - 3, 0.25, oz + 3.2); G.add(sp); const see = E.box(4, 0.1, 0.35, yel); see.position.set(ox - 3, 0.55, oz + 3.2); G.add(see);
      // Klettergerüst-Kuppel
      const dome = new T.Mesh(new T.IcosahedronGeometry(1.4, 1), new T.MeshStandardMaterial({ color: '#6cff8a', wireframe: true })); dome.position.set(ox + 3.5, 0.9, oz + 3.2); G.add(dome);
      a.colliders.push(E.rect(ox + 3.5, oz - 2.5, 1.5, 1.5), E.rect(ox + 3.5, oz + 3.2, 2.6, 2.6));
      a.updates.push((dt, t) => { swings.forEach((s, i) => { s.piv.rotation.x = Math.sin(t * 1.9 + i * 1.3) * (i === 0 && rideNow('swing') ? 0.75 : 0.35); }); see.rotation.z = Math.sin(t * 1.4) * 0.22; });
      RW.Fest.addRide('swing', { seat: swings[0].so, y: 0, label: 'Schaukel' });
      a.inter.push({ x: ox - 4.1, z: oz - 1.4, r: 1.5, kind: 'festRide', ride: 'swing', label: '🪢 Schaukeln (1 ✨)' });
      a.inter.push({ x: ox + 3.5, z: oz - 4.2, r: 1.4, kind: 'parkSlide', label: '🛝 Rutschen' });
      a.slide = { x0: ox + 3.5, z0: oz - 2.1, y0: 2.0, x1: ox + 3.5, z1: oz + 2.1 };
      a.parkNpcs.push({ m: 'pc_c13', x: ox - 6.5, z: oz + 5, ry: 2.4, anim: 'talk', name: 'Mama Jana' }, { m: 'pc_c10', x: ox - 5.6, z: oz + 5.6, ry: -2.6, anim: 'laugh', name: 'Papa Tim' }); }
    // Fußballplatz mit Ball und zwei Mitspielern
    { const F = { x0: 12, x1: 42, z0: -136, z1: -118 }, cx = (F.x0 + F.x1) / 2, cz = (F.z0 + F.z1) / 2;
      const lines = E.canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#3f8a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(i * w / 10, 0, w / 10, h); } g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 44, 0, 7); g.stroke(); g.strokeRect(6, h / 2 - 70, 60, 140); g.strokeRect(w - 66, h / 2 - 70, 60, 140); });
      const pitch = plane(F.x1 - F.x0, F.z1 - F.z0, new T.MeshStandardMaterial({ map: lines, roughness: 1 })); pitch.position.set(cx, 0.016, cz); G.add(pitch);
      const wh = M('#f4f4f8', { roughness: 0.4 }), net = new T.MeshStandardMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.55 });
      for (const gx of [F.x0, F.x1]) { const s = gx < cx ? -1 : 1; for (const pz of [cz - 3, cz + 3]) { const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 2.2, 8), wh); p.position.set(gx, 1.1, pz); G.add(p); a.colliders.push(E.rect(gx, pz, 0.3, 0.3)); }
        const cb = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 6, 8), wh); cb.rotation.x = Math.PI / 2; cb.position.set(gx, 2.2, cz); G.add(cb);
        const nb = new T.Mesh(new T.BoxGeometry(1.6, 2.2, 6, 4, 4, 8), net); nb.position.set(gx + s * 0.8, 1.1, cz); G.add(nb); }
      const fb = ball(a, { kind: 'foot', r: 0.17, x: cx, z: cz, rect: { x0: F.x0 - 1.4, x1: F.x1 + 1.4, z0: F.z0 + 0.2, z1: F.z1 - 0.2 } });
      const score = { me: 0, cpu: 0 }, board = E.canvasTex(256, 96, () => {}), bm = new T.Mesh(new T.PlaneGeometry(4, 1.5), new T.MeshBasicMaterial({ map: board, toneMapped: false }));
      bm.position.set(cx, 3.4, F.z0 - 0.6); G.add(bm); for (const sx of [-1.8, 1.8]) { const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 4, 8), M('#2a2d38')); p.position.set(cx + sx, 2, F.z0 - 0.62); G.add(p); }
      const drawBoard = () => { const g = board.image.getContext('2d'); g.fillStyle = '#0a0d18'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ffd45a'; g.font = E.font(22, 800); g.textAlign = 'center'; g.fillText('⚽ STADTPARK-KICK', 128, 30); g.fillStyle = '#fff'; g.font = E.font(42, 900); g.fillText('Du ' + score.me + ' : ' + score.cpu + ' Park', 128, 78); board.needsUpdate = true; };
      drawBoard();
      a.parkNpcs.push({ m: 'pc_c06', x: cx + 6, z: cz - 3, ry: -Math.PI / 2, anim: 'idle', name: 'Luca (Kicker)', baller: 'foot' }, { m: 'pc_c11', x: cx + 10, z: cz + 3, ry: -Math.PI / 2, anim: 'idle', name: 'Malik (Torwart)', baller: 'keeper' });
      a.foot = { F, fb, score, drawBoard, cx, cz };
      a.inter.push({ x: cx, z: F.z1 + 1.2, r: 1.6, kind: 'footInfo', label: '⚽ Fußball: Ball ins rechte Tor schießen!' });
    }
    // Bänke, Picknickdecken, Bäume, Blumen
    E.model('props/modular_street_seating.glb', 2.4, { by: 'w' }).then(m => { for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.2, x = PARK.cx + Math.cos(an) * 41, z = PARK.cz + Math.sin(an) * 41 * 0.62; if (Math.hypot(x - 11, z + 74) < 6) continue; const b = m.clone(); b.position.set(x, 0, z); b.rotation.y = Math.atan2(PARK.cx - x, PARK.cz - z); G.add(b); } });
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.2, x = PARK.cx + Math.cos(an) * 41, z = PARK.cz + Math.sin(an) * 41 * 0.62; if (Math.hypot(x - 11, z + 74) < 6) continue; const ry = Math.atan2(PARK.cx - x, PARK.cz - z); a.inter.push({ x: x + Math.sin(ry) * 0.9, z: z + Math.cos(ry) * 0.9, r: 1.2, kind: 'festBench', sx: x + Math.sin(ry) * 0.25, sz: z + Math.cos(ry) * 0.25, ry, label: '🪑 Auf die Bank setzen' }); }
    const blankets = [[2, -118, 0.3, '#e0503a'], [-4, -96, -0.5, '#3a6fd8'], [-40, -92, 1.2, '#ffd45a']];
    blankets.forEach(([x, z, ry, c], i) => { const bl = new T.Mesh(new T.PlaneGeometry(2.4, 1.8), new T.MeshStandardMaterial({ map: E.canvasTex(64, 48, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 8; k++) { g.fillRect(k * 8, 0, 3, h); g.fillRect(0, k * 6, w, 2); } }), roughness: 1 })); bl.rotation.set(-Math.PI / 2, 0, ry); bl.position.set(x, 0.02, z); G.add(bl);
      const bk = new T.Mesh(new T.CylinderGeometry(0.25, 0.2, 0.3, 12), M('#a8743a')); bk.position.set(x + 0.7, 0.15, z + 0.4); G.add(bk);
      a.inter.push({ x, z, r: 1.4, kind: 'parkPicnic', ry, label: '🧺 Picknick machen' }); if (i < 2) a.parkNpcs.push({ m: i ? 'pc_c05' : 'pc_c08', x: x - 0.5, z: z - 0.3, ry: ry + 1, anim: 'sit', name: i ? 'Samira' : 'Sam', y: -0.42 }); });
    const flowers = ['#ff3d8b', '#ffd45a', '#a46cff', '#ffffff', '#ff7a3a'];
    for (let k = 0; k < 6; k++) { const fx = -44 + k * 17, fz = -78 - (k % 2) * 4, bed = new T.Mesh(new T.CylinderGeometry(1.6, 1.7, 0.3, 20), M('#5a3a22')); bed.position.set(fx, 0.15, fz); G.add(bed);
      const fg = new T.SphereGeometry(0.12, 6, 5); for (let i = 0; i < 26; i++) { const f = new T.Mesh(fg, M(flowers[(i + k) % 5], { roughness: 0.6 })); const an = i * 2.4, r = Math.sqrt(i / 26) * 1.4; f.position.set(fx + Math.cos(an) * r, 0.42, fz + Math.sin(an) * r); G.add(f); } a.colliders.push(E.rect(fx, fz, 3.2, 3.2)); }
    const avoid = (x, z) => Math.hypot((x - LAKE.x) / (LAKE.rx + 3), (z - LAKE.z) / (LAKE.rz + 3)) < 1 || (x > 9 && x < 45 && z > -139 && z < -90) || Math.abs(x - 11) < 4 && z > -86 || Math.abs((Math.hypot((x - PARK.cx) / 37.5, (z - PARK.cz) / (37.5 * 0.62))) - 1) < 0.07 || (x > -2 && x < 6 && z > -86);
    for (let i = 0; i < 70; i++) { const x = PARK.x0 + 3 + ((i * 37.3) % (PARK.x1 - PARK.x0 - 6)), z = PARK.z0 + 3 + ((i * 53.7) % (PARK.z1 - PARK.z0 - 8)); if (avoid(x, z)) continue; const t = E.tree(6 + (i % 4)); t.position.set(x, 0, z); t.rotation.y = i; G.add(t); a.colliders.push(E.rect(x, z, 0.6, 0.6)); }
    // Laternen am Rundweg
    E.model('props/street_lamp_01.glb', 5.2).then(m => { for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.5, x = PARK.cx + Math.cos(an) * 34.8, z = PARK.cz + Math.sin(an) * 34.8 * 0.62; const l = m.clone(); l.position.set(x, 0, z); l.rotation.y = an; G.add(l); } });
    // See: Schwimmen
    const g0 = a.groundAt, w0 = a.waterAt;
    const inLake = (x, z, k) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) < k;
    a.groundAt = (x, z) => inLake(x, z, 0.92) ? (inLake(x, z, 0.75) ? -1.3 : -0.6) : g0 ? g0(x, z) : 0;
    a.waterAt = (x, z) => inLake(x, z, 0.92) || (w0 ? w0(x, z) : false);
    a.zones.push({ id: 'park', name: 'Stadtpark', icon: '🌳', hint: 'See, Tretboote, Spielplatz & Fußball', station: 'kultradio24', x0: PARK.x0, z0: PARK.z0, x1: PARK.x1, z1: -76 });
    a.parkWalk = [[11, -62], [11, -80], [24, -88], [36, -105], [28, -140 + 26], [0, -132], [-26, -128], [-44, -108], [-34, -90], [-10, -84]];
  }

  // ---------------------------------------------------------------- Strand
  function beach(a) {
    const G = new T.Group(); a.group.add(G);
    const sandT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e8d3a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const l = 190 + (i * 31) % 50; g.fillStyle = `rgba(${l},${l - 25},${l - 70},.5)`; g.fillRect((i * 97) % w, (i * 57) % h, 2, 2); } }, [18, 22]);
    const sand = plane(BEACH.x1 - BEACH.x0 + 12, BEACH.z1 - BEACH.z0, new T.MeshStandardMaterial({ map: sandT, roughness: 1, color: '#b9a271' })); sand.position.set((BEACH.x0 + BEACH.x1 + 12) / 2 - 6, 0.01, 0); G.add(sand);
    // Meer mit Brandung
    const sm = waterMat('#1d8fb4', 0.9), sea = plane(700, 700, sm); sea.position.set(SEA_X + 350, 0.04, 0); G.add(sea);
    const foam = new T.Mesh(new T.PlaneGeometry(2.2, BEACH.z1 - BEACH.z0 + 40), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false })); foam.rotation.x = -Math.PI / 2; foam.position.set(SEA_X, 0.05, 0); G.add(foam);
    a.updates.push((dt, t) => { sm.normalMap.offset.set(t * 0.012, t * 0.004); foam.position.x = SEA_X + Math.sin(t * 0.6) * 0.9; foam.material.opacity = 0.3 + Math.sin(t * 0.6) * 0.15; });
    // Promenade aus Holz
    const plank = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(40,20,8,.5)'; g.fillRect(0, i * 16, w, 2); } }, [1, 26]);
    const prom = plane(5, BEACH.z1 - BEACH.z0, new T.MeshStandardMaterial({ map: plank, roughness: 0.85 })); prom.position.set(BEACH.x0 + 2.5, 0.03, 0); G.add(prom);
    const sign = E.neonSign('🏝️ RicoReWi Beach', '#22d3ee', null, 6, 1.3); sign.position.set(BEACH.x0 + 0.5, 4.4, 0); sign.rotation.y = Math.PI / 2; G.add(sign);
    for (const pz of [-3.6, 3.6]) { const p = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 4.6, 10), M('#2a2d38')); p.position.set(BEACH.x0 + 0.5, 2.3, pz); G.add(p); a.colliders.push(E.rect(BEACH.x0 + 0.5, pz, 0.5, 0.5)); }
    // Palmen
    const palm = (x, z, s) => { const g = new T.Group(); g.position.set(x, 0, z); G.add(g); let y = 0; const tm = M('#8a6a44', { roughness: 1 }); for (let i = 0; i < 7; i++) { const seg = new T.Mesh(new T.CylinderGeometry(0.2 - i * 0.015, 0.24 - i * 0.015, 1.1 * s, 8), tm); seg.position.set(Math.sin(i * 0.25) * 0.25 * i * 0.2, y + 0.55 * s, 0); seg.rotation.z = -0.06 * i; g.add(seg); y += 1.05 * s; }
      const lm = M('#2f8a3a', { roughness: 0.8, side: T.DoubleSide }); for (let k = 0; k < 8; k++) { const lf = new T.Mesh(new T.PlaneGeometry(0.7, 3.2, 1, 4), lm); const pos = lf.geometry.attributes.position; for (let v = 0; v < pos.count; v++) { const yy = pos.getY(v); pos.setZ(v, -Math.pow((yy + 1.6) / 3.2, 2) * 1.2); } lf.geometry.computeVertexNormals(); lf.position.set(0.5, y, 0); lf.rotation.set(-1.1, k / 8 * Math.PI * 2, 0, 'YXZ'); lf.translateY(1.4); g.add(lf); }
      a.colliders.push(E.rect(x, z, 0.5, 0.5)); };
    [[100, -40, 1], [104, 22, 1.1], [98, 42, 0.95], [140, -44, 1.05], [136, 44, 1], [112, 8, 0.9], [146, 30, 1.1]].forEach(p => palm(p[0], p[1], p[2]));
    // Beach-Bar (Strohdach)
    { const x = 110, z = -26, g = new T.Group(); g.position.set(x, 0, z); G.add(g);
      const straw = new T.MeshStandardMaterial({ map: canvasTex(128, 64, (c2, w, h) => { c2.fillStyle = '#c9a256'; c2.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { c2.fillStyle = `rgba(${120 + (i % 60)},${90 + (i % 40)},40,.6)`; c2.fillRect((i * 13) % w, (i * 7) % h, 1, 8); } }, [6, 2]), roughness: 1 });
      const roof = new T.Mesh(new T.ConeGeometry(5.2, 2.2, 10, 1, true), straw); roof.position.y = 4.1; g.add(roof);
      for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2, p = new T.Mesh(new T.CylinderGeometry(0.15, 0.18, 3.1, 8), M('#7a5230')); p.position.set(Math.cos(an) * 4, 1.55, Math.sin(an) * 4); g.add(p); }
      const bar = new T.Mesh(new T.CylinderGeometry(2.3, 2.3, 1.15, 20, 1, true, 0, Math.PI * 1.4), M('#8a5a36', { side: T.DoubleSide })); bar.position.y = 0.58; g.add(bar); const top = new T.Mesh(new T.RingGeometry(2.2, 2.8, 24, 1, 0, Math.PI * 1.4), M('#5a3a22', { side: T.DoubleSide })); top.rotation.x = -Math.PI / 2; top.position.y = 1.17; g.add(top);
      const s = E.neonSign('🍹 Beach Bar', '#ff3d8b', null, 3.4, 0.8); s.position.set(0, 3.0, 3.3); g.add(s);
      for (let i = 0; i < 5; i++) { const an = -0.2 + i * 0.95, sx = Math.cos(an) * 3.25, sz = Math.sin(an) * 3.25; const st = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.08, 14), M('#ff3d8b')); st.position.set(x + sx, 0.78, z + sz); G.add(st); const sl = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.78, 6), M('#c0c6d8', { metalness: 0.8 })); sl.position.set(x + sx, 0.39, z + sz); G.add(sl);
        a.inter.push({ x: x + Math.cos(an) * 3.9, z: z + Math.sin(an) * 3.9, r: 0.8, kind: 'festBench', sx: x + sx, sz: z + sz, ry: Math.atan2(-sx, -sz), label: '🪑 An die Bar setzen' }); }
      a.colliders.push(E.rect(x, z, 4.4, 4.4));
      a.inter.push({ x: x + 0.5, z: z + 3.2, r: 1.8, kind: 'snackShop', title: '🍹 Beach Bar', kinds: ['drink', 'icecream', 'zuckerwatte', 'bratwurst'], label: '🍹 Drinks & Snacks an der Beach Bar' });
      a.parkNpcs.push({ m: 'pc_c03', x, z: z + 0.6, ry: 0, anim: 'talk', name: 'Barkeeper Kai', y: 0 }); }
    // Liegen mit Sonnenschirmen
    { const um = ['#ff3d8b', '#22d3ee', '#ffd45a', '#a46cff', '#ff7a3a', '#6cff8a'];
      for (let i = 0; i < 10; i++) { const x = 124 + (i % 5) * 4.2, z = 4 + Math.floor(i / 5) * 9;
        const lg = new T.Group(); lg.position.set(x, 0, z); G.add(lg); const bed = E.box(0.75, 0.1, 2, M('#f4f4f8', { roughness: 0.5 })); bed.position.y = 0.35; lg.add(bed); const back = E.box(0.75, 0.08, 0.8, M('#f4f4f8')); back.position.set(0, 0.6, -0.85); back.rotation.x = -0.7; lg.add(back); const towel = E.box(0.6, 0.02, 1.6, M(um[i % 6])); towel.position.y = 0.41; lg.add(towel);
        for (const lx of [-0.32, 0.32]) for (const lz of [-0.9, 0.9]) { const leg = E.box(0.05, 0.35, 0.05, M('#c0c6d8')); leg.position.set(lx, 0.17, lz); lg.add(leg); }
        const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.6, 6), M('#f4f4f8')); pole.position.set(x + 1.1, 1.3, z - 0.4); G.add(pole);
        const um2 = new T.Mesh(new T.ConeGeometry(1.5, 0.6, 12, 1, true), new T.MeshStandardMaterial({ map: E.canvasTex(128, 16, (g, w, h) => { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#ffffff' : um[i % 6]; g.fillRect(k * w / 12, 0, w / 12 + 1, h); } }), side: T.DoubleSide, roughness: 0.7 })); um2.position.set(x + 1.1, 2.6, z - 0.4); G.add(um2);
        a.colliders.push(E.rect(x, z, 0.9, 2.1));
        a.inter.push({ x: x - 0.9, z, r: 1.0, kind: 'beachLounger', sx: x, sz: z, label: '🏖️ Auf die Liege legen' });
        if (i % 3 === 1) a.parkNpcs.push({ m: ['pc_c02', 'pc_c14', 'pc_c07', 'pc_c10'][i % 4], x, z: z + 0.1, ry: 0, anim: 'sit', name: null, y: -0.05, lie: true }); } }
    // Beachvolleyball
    { const V = { x0: 116, x1: 136, z0: -42, z1: -32 }, cx = 126, cz = -37;
      const court = plane(20, 10, new T.MeshStandardMaterial({ map: E.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#e2c88f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a7bd6'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8); }), roughness: 1, transparent: true, opacity: 0.85 })); court.position.set(cx, 0.02, cz); G.add(court);
      for (const pz of [V.z0 - 0.4, V.z1 + 0.4]) { const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.6, 8), M('#c0c6d8', { metalness: 0.7 })); p.position.set(cx, 1.3, pz); G.add(p); a.colliders.push(E.rect(cx, pz, 0.3, 0.3)); }
      const netM = new T.Mesh(new T.PlaneGeometry(V.z1 - V.z0 + 0.8, 0.9, 16, 4), new T.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); netM.rotation.y = Math.PI / 2; netM.position.set(cx, 2.1, cz); G.add(netM);
      const vb = ball(a, { kind: 'volley', r: 0.13, x: cx - 4, z: cz, rect: { x0: V.x0 - 3, x1: V.x1 + 3, z0: V.z0 - 3, z1: V.z1 + 3 } });
      a.volley = { V, vb, cx, cz, pts: { me: 0, cpu: 0 }, hits: 0 };
      a.parkNpcs.push({ m: 'pc_c09', x: cx + 5, z: cz - 2, ry: -Math.PI / 2, anim: 'idle', name: 'Lena (Volleyball)', baller: 'volley' }, { m: 'pc_c04', x: cx + 6, z: cz + 2.5, ry: -Math.PI / 2, anim: 'idle', name: 'Noah (Volleyball)', baller: 'volley' });
      a.inter.push({ x: cx - 6, z: V.z1 + 1.4, r: 1.6, kind: 'footInfo', volley: true, label: '🏐 Beachvolleyball: zum Ball laufen = baggern!' }); }
    // Steg mit Bananenboot
    { const sx0 = SEA_X - 4, len = 34, z = 22; const deck = new T.Mesh(new T.BoxGeometry(len, 0.25, 3), new T.MeshStandardMaterial({ map: plank, roughness: 0.85 })); deck.position.set(sx0 + len / 2, 0.45, z); G.add(deck);
      for (let i = 0; i <= len; i += 4) for (const dz of [-1.4, 1.4]) { const p = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 2.4, 8), M('#5a3a22')); p.position.set(sx0 + i, -0.5, z + dz); G.add(p); if (i % 8 === 0) { const l = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), glow('#ffd9a0', 2.6)); l.position.set(sx0 + i, 1.4, z + dz); G.add(l); const lp = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6), M('#2a2d38')); lp.position.set(sx0 + i, 0.9, z + dz); G.add(lp); } }
      a.pier = { x0: sx0, x1: sx0 + len, z0: z - 1.5, z1: z + 1.5, y: 0.58 };
      const banana = new T.Group(); G.add(banana); const bm = M('#ffd21a', { roughness: 0.4 });
      const body = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 4.5, 16), bm); body.rotation.z = Math.PI / 2; body.position.y = 0.4; banana.add(body);
      for (const e of [-2.25, 2.25]) { const cap = new T.Mesh(new T.SphereGeometry(0.5, 14, 10), bm); cap.position.set(e, 0.4 + (e > 0 ? 0.25 : 0), 0); cap.scale.set(1.3, 1, 1); banana.add(cap); }
      for (const dz of [-0.75, 0.75]) { const f = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 3.4, 10), M('#2a7bd6')); f.rotation.z = Math.PI / 2; f.position.set(0, 0.25, dz); banana.add(f); }
      const bseat = new T.Object3D(); bseat.position.set(0.6, 0.62, 0); banana.add(bseat);
      const boat = E.box(2.4, 0.6, 1.2, M('#f4f4f8')); boat.position.set(0, 0, 0); const motor = new T.Group(); motor.add(boat); G.add(motor);
      const rope = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 4), M('#f4f4f8')); G.add(rope);
      const BC = { x: SEA_X + 44, z: 0, rx: 30, rz: 26 };
      a.updates.push((dt, t) => { const an = t * 0.12; const bx = BC.x + Math.cos(an) * BC.rx, bz = BC.z + Math.sin(an) * BC.rz; const mx = BC.x + Math.cos(an + 0.22) * BC.rx, mz = BC.z + Math.sin(an + 0.22) * BC.rz;
        banana.position.set(bx, Math.sin(t * 2.4) * 0.12, bz); banana.rotation.y = -an; banana.rotation.x = Math.sin(t * 1.9) * 0.06; motor.position.set(mx, 0.1 + Math.sin(t * 2.1) * 0.08, mz); motor.rotation.y = -an - 0.2;
        rope.position.set((bx + mx) / 2, 0.4, (bz + mz) / 2); rope.scale.y = Math.hypot(mx - bx, mz - bz); rope.rotation.set(0, 0, 0); rope.lookAt(mx, 0.4, mz); rope.rotateX(Math.PI / 2); });
      RW.Fest.addRide('banana', { seat: bseat, y: 0, label: 'Bananenboot' });
      a.inter.push({ x: sx0 + len - 1, z, r: 2, kind: 'festRide', ride: 'banana', label: '🍌 Bananenboot fahren (1 ✨)' }); }
    // Lagerfeuer
    { const x = 118, z = 38; const ring = new T.Mesh(new T.TorusGeometry(0.9, 0.18, 8, 16), M('#6a6662', { roughness: 1 })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.12, z); G.add(ring);
      for (let i = 0; i < 4; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 1.4, 6), M('#4a301e')); l.position.set(x, 0.25, z); l.rotation.set(1.2, i * Math.PI / 2, 0, 'YXZ'); G.add(l); }
      const fl = [], light = new T.PointLight('#ff8a3a', 1.4, 14, 2); light.position.set(x, 1.2, z); G.add(light);
      for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.ConeGeometry(0.35 - i * 0.08, 1 + i * 0.2, 10), new T.MeshBasicMaterial({ color: ['#ff5a1a', '#ff9a2a', '#ffd45a'][i], transparent: true, opacity: 0.85, toneMapped: false })); f.position.set(x, 0.55 + i * 0.1, z); G.add(f); fl.push(f); }
      a.updates.push((dt, t) => { fl.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 9 + i) * 0.12, 1 + Math.sin(t * 7 + i * 2) * 0.2, 1); f.rotation.y = t * (i + 1); }); light.intensity = 1.2 + Math.sin(t * 11) * 0.25; });
      a.colliders.push(E.rect(x, z, 1.8, 1.8));
      for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2, lx = x + Math.cos(an) * 2.4, lz = z + Math.sin(an) * 2.4; const lg = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 1.6, 10), M('#7a5230')); lg.rotation.set(0, -an, Math.PI / 2, 'YXZ'); lg.position.set(lx, 0.22, lz); G.add(lg);
        if (i % 2) a.parkNpcs.push({ m: ['pc_c13', 'pc_c06', 'pc_c02'][i % 3], x: lx, z: lz, ry: Math.atan2(x - lx, z - lz), anim: 'sit', name: null, y: -0.2 });
        else a.inter.push({ x: lx + Math.cos(an) * 0.7, z: lz + Math.sin(an) * 0.7, r: 1, kind: 'festBench', sx: lx, sz: lz, ry: Math.atan2(x - lx, z - lz), label: '🔥 Ans Lagerfeuer setzen' }); } }
    // Meer: Schwimmen (Sand fällt sanft ab)
    const g0 = a.groundAt, w0 = a.waterAt, pier = () => a.pier;
    a.groundAt = (x, z) => { const P = pier(); if (P && x > P.x0 && x < P.x1 && z > P.z0 && z < P.z1) return P.y; if (x > SEA_X - 2) return -Math.min(1.35, (x - SEA_X + 2) * 0.14); return g0 ? g0(x, z) : 0; };
    a.waterAt = (x, z) => { const P = pier(); if (P && x > P.x0 && x < P.x1 && z > P.z0 && z < P.z1) return false; return x > SEA_X + 3 || (w0 ? w0(x, z) : false); };
    a.zones.push({ id: 'beach', name: 'RicoReWi Beach', icon: '🏝️', hint: 'Beach Bar, Liegen, Volleyball & Bananenboot', station: 'chartradio24', x0: BEACH.x0, z0: BEACH.z0, x1: 400, z1: BEACH.z1 });
    a.beachWalk = [[86, 34], [96, 30], [100, 10], [100, -14], [104, -34], [120, -46], [140, -20], [140, 0], [130, 30], [110, 30]];
  }

  // ---------------------------------------------------------------- Menschen und Ballspiele
  let actx = null;
  const rideNow = k => RW.Fest && RW.Fest.riding() && C.G.act && C.G.act.extra && C.G.act.extra.ride === k;
  async function people(a) {
    const N = RW.Data.NAMES;
    for (const [i, o] of a.parkNpcs.entries()) {
      const f = await RW.Sport.leute(a, o.m, { anim: o.anim }, o.x, o.z); if (!f) continue;
      const pos = new T.Vector3(o.x, o.y || 0, o.z); f.root.position.copy(pos); f.root.rotation.y = o.ry || 0; if (o.lie) { f.root.rotation.x = -Math.PI / 2; f.root.position.y = 0.55; f.root.position.z -= 0.75; } a.group.add(f.root); f.mixer.update(Math.random() * 3);
      const n = { fig: f, pos, ry: o.ry || 0, kind: o.baller ? 'baller' : 'stand', anim: o.anim, name: o.name || N[(i * 7 + 5) % N.length], talk: i + 4, baller: o.baller, home: new T.Vector3(o.x, 0, o.z) };
      a.npcs.push(n);
    }
  }
  function playTick(a, dt) {
    const p = C.G.player;
    for (const b of balls) {
      ballStep(b, dt);
      // Spieler spielt den Ball an
      const d = Math.hypot(p.pos.x - b.p.x, p.pos.z - b.p.z);
      if (d < 0.75 && b.cool <= 0 && b.p.y < (b.kind === 'volley' ? 2.2 : 0.7) && !C.G.act) {
        if (b.kind === 'foot') { const sp = p.fig.curName === 'run' || p.fig.curName === 'sprint' ? 11 : 7; kick(b, b.p.x - p.pos.x + Math.sin(p.ry) * 0.6, b.p.z - p.pos.z + Math.cos(p.ry) * 0.6, sp, 1.5, 'me'); C.sfx(300); }
        else { kick(b, a.volley.cx + 6 - b.p.x, a.volley.cz - b.p.z + (Math.random() - 0.5) * 4, 4.5, 7.5, 'me'); C.sfx(520); p.fig.play('cheer', { once: true }); }
      }
    }
    // Fußball: Tore und Mitspieler
    if (a.foot) { const F = a.foot, b = F.fb, P = b.p;
      const inGoal = Math.abs(P.z - F.cz) < 2.9 && P.y < 2.1;
      if (inGoal && (P.x > F.F.x1 + 0.3 || P.x < F.F.x0 - 0.3)) { const right = P.x > F.F.x1; if (right) { F.score.me++; if (b.last === 'me' && Math.hypot(p.pos.x - F.cx, p.pos.z - F.cz) < 40) { C.spark(3, '⚽ TOOOR!'); C.quest && C.quest('goal', 1); } } else { F.score.cpu++; if (Math.hypot(p.pos.x - F.cx, p.pos.z - F.cz) < 30) C.toast('🧤 Tor für den Park – hol dir den Ball zurück!', 2500); } F.drawBoard(); P.set(F.cx, b.r, F.cz); b.v.set(0, 0, 0); b.last = ''; }
    }
    // Volleyball: Punkte
    if (a.volley) { const Vv = a.volley, b = Vv.vb, P = b.p, V = Vv.V;
      if (P.y <= b.r + 0.01 && Math.abs(b.v.y) < 0.01 && Math.hypot(b.v.x, b.v.z) < 0.4) { const near = Math.hypot(p.pos.x - Vv.cx, p.pos.z - Vv.cz) < 24;
        if (P.x > Vv.cx && P.x < V.x1 + 1 && P.z > V.z0 - 1 && P.z < V.z1 + 1) { Vv.pts.me++; if (near) { C.toast('🏐 Punkt für dich! ' + Vv.pts.me + ' : ' + Vv.pts.cpu, 2200); if (Vv.pts.me % 3 === 0) C.spark(2, '🏐 Volleyball-Punkte'); } }
        else if (P.x <= Vv.cx && P.x > V.x0 - 1) { Vv.pts.cpu++; if (near) C.toast('🏐 Punkt für Lena & Noah ' + Vv.pts.me + ' : ' + Vv.pts.cpu, 2200); }
        P.set(Vv.cx - 4, 1.6, Vv.cz); b.v.set(0, 0, 0); }
    }
    // KI-Mitspieler
    for (const n of a.npcs) { if (!n.baller || n.talking) continue;
      let tx = n.home.x, tz = n.home.z, run = false;
      if (n.baller === 'foot' && a.foot) { const b = a.foot.fb.p; if (Math.hypot(b.x - n.home.x, b.z - n.home.z) < 18) { tx = b.x + 0.4; tz = b.z; run = true; } if (Math.hypot(n.pos.x - b.x, n.pos.z - b.z) < 0.7 && a.foot.fb.cool <= 0) kick(a.foot.fb, a.foot.F.x0 - 1 - b.x, a.foot.cz + (Math.random() - 0.5) * 4 - b.z, 6 + Math.random() * 3, 1.2, 'cpu'); }
      if (n.baller === 'keeper' && a.foot) { const b = a.foot.fb.p; tx = a.foot.F.x1 - 0.8; tz = Math.max(a.foot.cz - 2.5, Math.min(a.foot.cz + 2.5, b.z)); run = Math.abs(n.pos.z - tz) > 0.3; if (Math.hypot(n.pos.x - b.x, n.pos.z - b.z) < 1.1 && a.foot.fb.cool <= 0 && Math.random() < 0.6) { kick(a.foot.fb, -1, (Math.random() - 0.5), 9, 3, 'cpu'); n.fig.play('cheer', { once: true }); } }
      if (n.baller === 'volley' && a.volley) { const b = a.volley.vb, V = a.volley; if (b.p.x > V.cx) { const land = b.p.clone(); if (b.v.y !== 0) { const tt = Math.max(0, (b.v.y + Math.sqrt(Math.max(0, b.v.y * b.v.y + 2 * 9.8 * (b.p.y - 1.3)))) / 9.8); land.x += b.v.x * tt; land.z += b.v.z * tt; } const mine = a.npcs.filter(m => m.baller === 'volley').sort((m1, m2) => Math.hypot(m1.pos.x - land.x, m1.pos.z - land.z) - Math.hypot(m2.pos.x - land.x, m2.pos.z - land.z))[0] === n; if (mine) { tx = Math.max(V.cx + 1, land.x); tz = land.z; run = true; }
        if (Math.hypot(n.pos.x - b.p.x, n.pos.z - b.p.z) < 1.0 && b.p.y < 2.4 && b.cool <= 0) { if (Math.random() < 0.82) { kick(b, V.cx - 5 - b.p.x, V.cz + (Math.random() - 0.5) * 6 - b.p.z, 4.3, 7.8, 'cpu'); n.fig.play('cheer', { once: true }); } else b.cool = 0.6; } } }
      const dx = tx - n.pos.x, dz = tz - n.pos.z, dd = Math.hypot(dx, dz);
      if (dd > 0.2) { const sp = run ? 4.2 : 1.6; n.pos.x += dx / dd * Math.min(dd, sp * dt); n.pos.z += dz / dd * Math.min(dd, sp * dt); n.ry = Math.atan2(dx, dz); if (n.fig.curName !== (run ? 'run' : 'walk') && n.fig.curName !== 'cheer') n.fig.play(run ? 'run' : 'walk', { fade: 0.2 }); }
      else if (n.fig.curName === 'run' || n.fig.curName === 'walk') n.fig.play('idle', { fade: 0.2 });
      n.fig.root.position.set(n.pos.x, 0, n.pos.z); n.fig.root.rotation.y = n.ry; }
  }

  // ---------------------------------------------------------------- Aufbau und Wege
  async function build(a, Eng) {
    E = Eng; T = root.THREE; a.parkNpcs = [];
    park(a); beach(a);
    await people(a);
    a.updates.push(dt => { if (C.G.area === a) playTick(a, dt); slideTick(a, dt); });
  }
  function link(a) {
    const add = (x, z) => { a.walk.push([x, z]); a.edges.push([]); return a.walk.length - 1; };
    const L = (p, q) => { a.edges[p].push(q); a.edges[q].push(p); };
    const nearest = (x, z, skip) => { let b = 0, bd = 1e9; a.walk.forEach((w, i) => { if (skip && skip.has(i)) return; const d = Math.hypot(w[0] - x, w[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
    for (const nodes of [a.parkWalk, a.beachWalk]) { if (!nodes) continue; const ids = nodes.map(w => add(w[0], w[1])), set = new Set(ids); ids.forEach((k, i) => { if (i) L(ids[i - 1], k); }); L(ids[ids.length - 1], ids[1]); L(ids[0], nearest(nodes[0][0], nodes[0][1], set)); }
  }
  // ---------------------------------------------------------------- Belebung: viele Menschen in Park, Strand und Festplatz
  async function crowd(a) {
    const N = RW.Data.NAMES, PM = RW.People.CITY.map(k => RW.People.MODELS[k]);
    const fN = N.filter((_, k) => k % 2 === 0), mN = N.filter((_, k) => k % 2 === 1);
    let seq = 0; const nameFor = m => { const g = RW.People.gender(m); const L = g === 'f' ? fN : mN; return L[(seq++ * 7 + 3) % L.length]; };
    const model = i => PM[(i * 5 + 3) % PM.length][0];
    const nearest = (x, z) => { let b = 0, bd = 1e9; a.walk.forEach((w, i) => { const d = Math.hypot(w[0] - x, w[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
    const q = E.q, list = [];
    const stand = (m, x, z, ry, anim, o) => list.push(Object.assign({ m, x, z, ry, anim, kind: 'stand' }, o || {}));
    const walkers = (nodes, n, jog) => { for (let i = 0; i < n; i++) { const w = nodes[(i * 3) % nodes.length], k = nearest(w[0] + (i % 2), w[1]); list.push({ m: model(i * 3 + nodes.length + (jog ? 50 : 0)), x: a.walk[k][0], z: a.walk[k][1], kind: 'walker', at: k, to: k, jog: i < jog }); } };
    // Park
    walkers(a.parkWalk, [5, 9, 12][q], 3);
    for (let i = 0; i < 4; i++) { const an = i / 8 * Math.PI * 2 * 2 + 0.2, x = PARK.cx + Math.cos(an) * 41, z = PARK.cz + Math.sin(an) * 41 * 0.62; if (Math.hypot(x - 11, z + 74) < 6) continue; const ry = Math.atan2(PARK.cx - x, PARK.cz - z); stand(model(i + 20), x + Math.sin(ry) * 0.25, z + Math.cos(ry) * 0.25, ry, i % 2 ? 'sit' : 'phone', { y: -0.0, seat: true }); }
    [[LAKE.x + LAKE.rx + 2.2, LAKE.z - 1], [LAKE.x - LAKE.rx - 2, LAKE.z + 2], [LAKE.x + 3, LAKE.z + LAKE.rz + 2.4]].forEach(([x, z], g) => { stand(model(g * 2 + 30), x, z, 0.8 + g, 'talk'); stand(model(g * 2 + 31), x + 0.9, z + 0.6, 0.8 + g + Math.PI, g % 2 ? 'laugh' : 'talk'); });
    [[-10, -126, 0.4, '#6cff8a'], [-40, -124, -0.8, '#ff3d8b']].forEach(([x, z, ry], g) => { stand(model(g + 40), x - 0.5, z, ry + 1, 'sit', { y: -0.42 }); stand(model(g + 41), x + 0.5, z + 0.2, ry - 2, 'sit', { y: -0.42 }); });
    for (let i = 0; i < [2, 3, 4][q]; i++) stand(model(i + 60), 18 + i * 3, -115.5, Math.PI, ['cheer', 'clap', 'cheer', 'talk'][i]);
    // Strand
    walkers(a.beachWalk, [5, 8, 11][q], 2);
    for (let i = 0; i < 3; i++) { const an = -0.2 + (i * 2 + 1) * 0.95, x = 110 + Math.cos(an) * 3.25, z = -26 + Math.sin(an) * 3.25; stand(model(i + 70), x, z, Math.atan2(-Math.cos(an), -Math.sin(an)), i % 2 ? 'drink' : 'talk', { y: 0.33, hold: 'drink' }); }
    for (let i = 0; i < [3, 5, 7][q]; i++) stand(model(i + 80), SEA_X + 3 + (i % 3) * 1.6, -18 + i * 5.5, -Math.PI / 2 + (i % 2) * 2.4, ['talk', 'laugh', 'wave'][i % 3], { y: -0.75 });
    for (let i = 0; i < 3; i++) stand(model(i + 90), 120 + i * 2.2, -30.4, Math.PI, ['cheer', 'clap', 'talk'][i]);
    stand(model(95), SEA_X + 28, 21.2, Math.PI / 2, 'phone', { y: 0.58 }); stand(model(96), SEA_X + 28.8, 22.6, -Math.PI / 2, 'talk', { y: 0.58 });
    // Festplatz: Besucher, Schlange an den Buden
    if (a.fest && a.fest.walk) { walkers(a.fest.walk, [5, 8, 10][q], 0);
      const sea = a.fest.season, hold = sea === 'xmas' ? ['gluehwein', 'crepe', 'punsch', 'mandeln'] : ['zuckerwatte', 'bratwurst', 'drink', 'icecream'];
      [[-114, -3.6, Math.PI], [-105, -3.6, Math.PI], [-96, 7.6, 0], [-114, 7.6, 0], [-100, 0, 1.2], [-110, 3, -2]].forEach(([x, z, ry], i) => stand(model(i + 100), x, z, ry, i < 4 ? 'idle' : 'talk', { hold: hold[i % hold.length] })); }
    for (const [i, o] of list.entries()) {
      const f = await RW.Sport.leute(a, o.m, { anim: o.kind === 'walker' ? 'walk' : o.anim }, o.x, o.z); if (!f) continue;
      const pos = new T.Vector3(o.x, o.y || 0, o.z); f.root.position.copy(pos); f.root.rotation.y = o.ry || 0; a.group.add(f.root); f.mixer.update(Math.random() * 3);
      a.npcs.push({ fig: f, pos, ry: o.ry || 0, kind: o.kind, anim: o.anim, name: nameFor(o.m), talk: i + 10, at: o.at, to: o.to, wait: 0, people: true, jog: !!o.jog, hold: o.hold || '', fan: RW.Data.STATIONS[(i * 5 + 1) % RW.Data.STATIONS.length].slug });
    }
  }
  // Rutsche: oben anstellen → runterrutschen
  let slide = null;
  function slideTick(a, dt) {
    if (!slide) return; const p = C.G.player, S2 = a.slide; slide.t += dt; const u = Math.min(1, slide.t / 1.3);
    p.pos.set(S2.x0 + (S2.x1 - S2.x0) * u, 0, S2.z0 + (S2.z1 - S2.z0) * u); p.y = S2.y0 * (1 - u) + 0.1; p.vy = 0; p.ry = 0; p.fig.root.position.set(p.pos.x, p.y, p.pos.z); p.fig.root.rotation.y = 0;
    if (u >= 1) { slide = null; p.y = 0; p.fig.play('cheer', { once: true }); C.bubble(p, 'Wuiii! 😆', 2); C.renderCmd(); }
  }
  RW.Districts = {
    init(ctx) { C = ctx; },
    build, link, crowd, PARK, BEACH,
    act(it) {
      const a = C.G.area;
      if (it.kind === 'parkSlide') { if (slide) return true; slide = { t: 0 }; C.G.player.fig.play('sit', { fade: 0.1 }); C.sfx(700); return true; }
      if (it.kind === 'parkPicnic') { RW.Life.seat(it.x, it.z, it.ry, 0.02, 'Picknick', '🧺', {}); C.G.player.poseVar = 'chill'; RW.Life.effect && RW.Life.effect({ fun: 4, comfort: 4 }); return true; }
      if (it.kind === 'beachLounger') { RW.Life.seat(it.sx, it.sz - 0.2, Math.PI, 0.42, 'Sonnen', '🏖️', {}); const p = C.G.player; p.pose = 'lie'; p.poseY = 0.4; p.poseVar = 'chill'; if (C.G.act && C.G.act.sl) C.G.act.sl.kind = 'sleep'; return true; }
      if (it.kind === 'footInfo') { const f = a.foot; C.toast(it.volley ? '🏐 Lauf zum Ball, um ihn übers Netz zu baggern. Fällt er drüben in den Sand: Punkt für dich! Jede 3 Punkte = 2 ✨' : '⚽ Lauf gegen den Ball, um zu schießen (rennen = fester). Ins rechte Tor = 3 ✨ · Stand ' + (f ? f.score.me + ' : ' + f.score.cpu : ''), 5000); return true; }
      return false;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
