/* Prüfung: Die Stern-Schleuder – mit der großen Holzschleuder Kokosnüsse auf Sterne schießen. Jeder Fehlschuss lässt den Käfig
   mit dem Mit-Camper ein Stück Richtung Schlammbecken sinken: Landet er darin, kostet das Zeit. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, A = UL.A;
  const O = new T.Vector3(0, 1.75, 7.2), GR = 9.8, VMAX = 25;   // Abschusspunkt, Schwerkraft, höchstes Tempo

  UL.Trials.reg('schleuder', {
    noCrawl: true,
    env: theme => theme === 'studio' ? { radius: 20 } : { tod: 'day', radius: 22, clear: [{ x: 0, z: 2, r: 9 }, { x: 0, z: -8, r: 9 }], seed: 119 },
    setup(ctx) {
      const sc = ctx.scene, rng = ctx.rng, st = ctx.theme === 'studio', H = (x, z) => st ? 0 : ctx.stage.env.height(x, z), Q = UL.Requisiten, holz = R.mat(0x7a5230, { art: 'rinde' }), brett = R.mat(0x9a6e40, { art: 'holz' }), seil = R.mat(0xd9c08a, { art: 'stoff' }), P = Q.P;
      // Schleuder: Astgabel, Gummibänder, Ledertasche
      const g = ctx.sl = new T.Group(); g.position.set(0, H(0, 6.4), 6.4); sc.add(g); const rohr = (p, r) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), 24, r, 14);
      P(g, rohr([[0, -0.2, 0], [0.02, 0.4, 0], [0, 0.95, 0]], 0.12), holz); for (const s of [-1, 1]) { P(g, rohr([[0, 0.85, 0], [s * 0.2, 1.12, 0], [s * 0.52, 1.5, 0], [s * 0.58, 2.05, 0]], 0.085), holz); P(g, new T.TorusGeometry(0.095, 0.022, 10, 28), seil, s * 0.58, 1.92, 0, Math.PI / 2); }
      const gm = new T.MeshPhysicalMaterial({ color: R.lin(0xa8322a), roughness: 0.4, clearcoat: 0.6 }); ctx.band = [-1, 1].map(s => { const m = new T.Mesh(new T.CylinderGeometry(0.028, 0.034, 1, 20), gm); m.castShadow = true; sc.add(m); return { m, s, a: new T.Vector3(s * 0.58, g.position.y + 1.92, 6.4) }; });
      ctx.tasche = new T.Mesh(new T.SphereGeometry(0.15, 24, 14, 0, 6.283, 0, 1.5), R.mat(0x4a2c18, { art: 'stoff', side: T.DoubleSide })); sc.add(ctx.tasche);
      const nussM = R.mat(0x5a3a20, { art: 'rinde' }); ctx.nussG = new T.SphereGeometry(0.115, 26, 18); ctx.nussM = nussM; ctx.nuss = new T.Mesh(ctx.nussG, nussM); ctx.nuss.castShadow = true; sc.add(ctx.nuss);
      { const h = Q.kiste(0.7); h.position.set(1.25, H(1.25, 7.4), 7.4); sc.add(h); for (let i = 0; i < 9; i++) { const n = new T.Mesh(ctx.nussG, nussM); n.position.set(1.25 + (i % 3 - 1) * 0.2, h.position.y + 0.72 + (i > 6 ? 0.16 : 0), 7.4 + (Math.floor(i / 3) - 1) * 0.2); n.castShadow = true; sc.add(n); } }
      // Zielgerüst: drei Ebenen, Seilbahn, Pendel und Drehkreuz
      const Z = -9.5; for (const x of [-7.6, 7.6]) { P(sc, new T.CylinderGeometry(0.17, 0.22, 8, 20), holz, x, 3.8, Z); P(sc, new T.CylinderGeometry(0.1, 0.12, 5, 20), holz, x * 1.12, 2.2, Z - 1.3, -0.5); } P(sc, new T.CylinderGeometry(0.13, 0.13, 15.8, 20), holz, 0, 7.5, Z, 0, 0, Math.PI / 2); for (const y of [2.6, 5.1]) P(sc, new T.CylinderGeometry(0.022, 0.022, 15.2, 12), seil, 0, y, Z, 0, 0, Math.PI / 2);
      const scheibe = (r = 0.72, boese) => { const q = new T.Group(); const m = P(q, new T.CylinderGeometry(r, r, 0.09, 44), brett, 0, 0, 0, Math.PI / 2); void m; for (const [k, c] of boese ? [[0.9, 0x5a7a2a], [0.5, 0x2a3a14]] : [[0.94, 0xe8dcc0], [0.72, 0xb8352a], [0.5, 0xe8dcc0]]) P(q, new T.CylinderGeometry(r * k, r * k, 0.02, 44), R.mat(c, { art: 'holz' }), 0, 0, 0.045 + (1 - k) * 0.03, Math.PI / 2); if (boese) { const e = UL.R.sign(['STINK'], r * 1.2, r * 0.42, { bg: '#3a5a1a', w: 256, h: 90, font: '900 64px system-ui' }); e.position.z = 0.09; q.add(e); } else { const s = R.star(r * 0.62); s.position.z = 0.16; q.add(s); q.userData.s = s; } sc.add(q); return q; };
      ctx.z = []; const ziel = (art, o) => { const q = scheibe(o.r, o.boese); ctx.z.push(Object.assign({ art, q, ph: rng.range(0, 6), da: true, r: o.r || 0.72 }, o)); };
      const arten = [['fest', { x: -4.6, y: 1.35, dz: 1.2 }], ['fest', { x: 4.4, y: 1.5, dz: 0.8 }], ['seil', { y: 2.6, w: 4.6, sp: 0.55, r: 0.66 }], ['pendel', { x: 0, y: 7.4, l: 3.2, r: 0.62 }], ['seil', { y: 5.1, w: 5.6, sp: 0.72, r: 0.6 }], ['fest', { x: 0, y: 1.0, dz: 2.6, r: 0.6 }], ['pendel', { x: -4.9, y: 7.4, l: 1.5, r: 0.56 }], ['seil', { y: 5.1, w: 5.6, sp: -0.9, r: 0.5 }]];
      for (let i = 0; i < ctx.max; i++) ziel(...arten[(ctx.short ? i * 2 : i) % 8]); ziel('seil', { y: 2.6, w: 4.6, sp: -0.7, r: 0.6, boese: true }); if (ctx.k > 1) ziel('pendel', { x: 4.7, y: 7.4, l: 2.4, r: 0.6, boese: true });
      for (const z of ctx.z) { if (z.art === 'fest') P(sc, new T.CylinderGeometry(0.06, 0.08, z.y + 0.4, 20), holz, z.x, z.y / 2 - 0.2, Z + z.dz - 0.1); if (z.art === 'pendel') { z.seil = P(sc, new T.CylinderGeometry(0.018, 0.018, z.l, 12), seil); } }
      ctx.Z = Z;
      // Käfig über dem Schlammbecken
      const kx = 5.6, kz = 0.2; ctx.kx = kx; ctx.kz = kz; { const bk = new T.Mesh(new T.CircleGeometry(1.75, 48), R.schlamm(0x4a3418)); bk.rotation.x = -Math.PI / 2; bk.position.set(kx, H(kx, kz) + 0.14, kz); sc.add(bk); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, f = R.fels(0.75, 0.5, 0.6, i % 7, 0x86795f); f.position.set(kx + Math.cos(a) * 1.8, H(kx, kz) + 0.12, kz + Math.sin(a) * 1.8); f.rotation.y = -a; sc.add(f); } }
      P(sc, new T.CylinderGeometry(0.15, 0.2, 6.6, 32), holz, kx + 2.3, 3, kz); P(sc, new T.CylinderGeometry(0.1, 0.12, 3.4, 20), holz, kx + 0.9, 6.0, kz, 0, 0, 1.45); ctx.kseil = P(sc, new T.CylinderGeometry(0.024, 0.024, 1, 12), seil);
      const k = ctx.kaefig = new T.Group(), ei = R.mat(0x6a6c6e, { art: 'metall' }); P(k, new T.CylinderGeometry(0.68, 0.68, 0.07, 32), brett, 0, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; P(k, new T.CylinderGeometry(0.018, 0.018, 2.1, 12), ei, Math.cos(a) * 0.64, 1.05, Math.sin(a) * 0.64); } for (const y of [0.75, 1.5, 2.1]) P(k, new T.TorusGeometry(0.64, 0.022, 10, 44), ei, 0, y, 0, Math.PI / 2); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; P(k, rohr([[Math.cos(a) * 0.64, 2.1, Math.sin(a) * 0.64], [Math.cos(a) * 0.4, 2.4, Math.sin(a) * 0.4], [0, 2.55, 0]], 0.02), ei); } sc.add(k);
      const c = (ctx.opt.team && ctx.opt.team[0]) || rng.pick(UL.D.CAST.filter(c => c.look !== ctx.look)); ctx.gefangen = UL.makeFig(c.look); ctx.gefangen.root.position.y = 0.04; ctx.gefangen.root.rotation.y = -0.5; k.add(ctx.gefangen.root); ctx.stage.figs.push(ctx.gefangen); ctx.gname = c.name.split(' ')[0];
      ctx.kh = ctx.kz0 = 3.1; ctx.kw = 3.1; ctx.kT = 0;
      ctx.ax = 0; ctx.ay = 0.34; ctx.zug = 0; ctx.fl = []; ctx.lade = 0; ctx.warD = false; ctx.V = new T.Vector3();
      { const n = 26, geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); ctx.bahn = new T.Points(geo, new T.PointsMaterial({ size: 0.13, map: R.dot(), transparent: true, opacity: 0.8, depthWrite: false, color: new T.Color(2, 1.7, 0.7), fog: false })); ctx.bahn.frustumCulled = false; sc.add(ctx.bahn); }
      ctx.player.root.position.set(-0.55, H(-0.55, 7.9), 7.9); ctx.player.root.rotation.y = Math.PI - 0.25;
      ctx.hostPos.set(-4.6, H(-4.6, 4), 4); ctx.hostRy = 0.7; ctx.intro = { pos: new T.Vector3(8, 5, 10), look: new T.Vector3(0, 2.6, -6) }; UL.Trials.sign(ctx, -7.4, 0.5, 0.7); ctx.cam.position.set(0, 3, 12); ctx.cam.lookAt(0, 3, -6); this.ziele(ctx, 0);
    },
    chaos(ctx, kind) { if (kind === 'sturm') { ctx.wind = (Math.random() < 0.5 ? -1 : 1) * 4; UL.after(5, () => { ctx.wind = 0; }); UL.Audio.sfx('wave'); return true; } return false; },
    ziele(ctx, dt) {
      for (const z of ctx.z) { const p = z.q.position, t = ctx.t; if (z.art === 'fest') p.set(z.x, z.y, ctx.Z + z.dz); else if (z.art === 'seil') { p.set(Math.sin(t * z.sp * (0.8 + ctx.k * 0.2) + z.ph) * z.w, z.y - z.r * 0.95, ctx.Z + 0.12); } else { const a = Math.sin(t * 1.5 + z.ph) * 0.62; p.set(z.x + Math.sin(a) * z.l, z.y - Math.cos(a) * z.l, ctx.Z + 0.1); z.q.rotation.z = a; if (z.seil) { z.seil.position.set(z.x + Math.sin(a) * z.l / 2, z.y - Math.cos(a) * z.l / 2, ctx.Z + 0.05); z.seil.rotation.z = a; z.seil.scale.y = Math.max(0.1, 1 - z.r / z.l); } }
        if (!z.da) { z.weg = (z.weg || 0) + dt; z.q.rotation.x = Math.min(1.5, z.weg * 6); if (z.weg > 0.6 && !z.boese) z.q.visible = z.art === 'fest'; if (z.boese && z.weg > 3) { z.da = true; z.weg = 0; z.q.rotation.x = 0; } } }
    },
    start() { },
    update(dt, ctx) {
      const I = ctx.inp, G = UL.In.glyph, zieh = I.okD && ctx.lade <= 0; ctx.lade -= dt;
      const fein = zieh ? 0.55 : 1; ctx.ax = UL.clamp(ctx.ax + I.mx * 0.62 * fein * dt - I.lx * 0.35, -0.62, 0.62); ctx.ay = UL.clamp(ctx.ay - I.my * 0.5 * fein * dt - I.ly * 0.35, 0.02, 0.85);
      if (zieh) { if (!ctx.warD) { ctx.zug = 0; UL.Audio.sfx('knacks'); } ctx.zug = Math.min(1, ctx.zug + dt * 1.25); }
      const los = ctx.warD && !zieh && ctx.zug > 0.12; ctx.warD = zieh;
      const v = 11 + (VMAX - 11) * ctx.zug, dir = ctx.V.set(-Math.sin(-ctx.ax) * Math.cos(ctx.ay), Math.sin(ctx.ay), -Math.cos(ctx.ax) * Math.cos(ctx.ay)).normalize();
      if (los) { const m = new T.Mesh(ctx.nussG, ctx.nussM); m.castShadow = true; m.position.copy(O); ctx.scene.add(m); ctx.fl.push({ m, v: dir.clone().multiplyScalar(v), t: 0 }); ctx.zug = 0; ctx.lade = 0.55; UL.Audio.sfx('schwirr'); UL.In.rumble(60, 0.5, 0.2); }
      else if (!zieh) ctx.zug = Math.max(0, ctx.zug - dt * 6);
      // Tasche, Bänder, Nuss, Hände
      const z = 0.25 + ctx.zug * 0.95, T0 = ctx.tasche.position; T0.copy(O).setZ(6.5).addScaledVector(dir, -z); T0.y += 0.12; ctx.tasche.lookAt(T0.x + dir.x, T0.y + dir.y, T0.z + dir.z); ctx.tasche.rotateX(-Math.PI / 2); ctx.nuss.visible = ctx.lade <= 0.2; ctx.nuss.position.copy(T0).addScaledVector(dir, 0.04);
      for (const b of ctx.band) { const d = new T.Vector3().subVectors(T0, b.a), l = d.length(); b.m.position.copy(b.a).addScaledVector(d, 0.5); b.m.scale.set(1 / Math.sqrt(0.6 + l), l, 1 / Math.sqrt(0.6 + l)); b.m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
      const f = ctx.player; f.root.position.x = T0.x - 0.42; f.root.position.z = T0.z + 0.42; f.reach('r', w => w.copy(T0).add(new T.Vector3(0.02, -0.04, 0.08))).reach('l', w => w.copy(T0).add(new T.Vector3(-0.08, 0.02, 0.05))); f.lookAt(w => w.copy(O).addScaledVector(dir, 6));
      // Flugbahn-Vorschau (nur das erste Stück)
      const pa = ctx.bahn.geometry.attributes.position, vis = zieh || ctx.lade <= 0; ctx.bahn.visible = vis; for (let i = 0; i < pa.count; i++) { const t = (i + 1) * 0.034 * (1.1 - ctx.k * 0.25) * 1.25, vv = zieh ? v : 18; pa.setXYZ(i, O.x + dir.x * vv * t, O.y + dir.y * vv * t - GR / 2 * t * t, O.z + dir.z * vv * t); } pa.needsUpdate = true; ctx.bahn.material.opacity = zieh ? 0.95 : 0.35;
      this.ziele(ctx, dt);
      for (let i = ctx.fl.length - 1; i >= 0; i--) {
        const n = ctx.fl[i], p = n.m.position; n.t += dt; n.v.y -= GR * dt; n.v.x += (ctx.wind || 0) * dt; const z0 = p.z; p.addScaledVector(n.v, dt); n.m.rotation.x += dt * 9; let weg = false;
        for (const q of ctx.z) { if (!q.da || n.hin) continue; const Q = q.q.position; if (z0 >= Q.z && p.z <= Q.z + 0.12) { const k = (z0 - Q.z) / Math.max(1e-4, z0 - p.z), hx = p.x - n.v.x * dt * (1 - k), hy = p.y - n.v.y * dt * (1 - k); if (Math.hypot(hx - Q.x, hy - Q.y) < q.r + 0.12) { n.hin = true; this.treffer(ctx, q); n.v.set(n.v.x * 0.2, 1.5, 3.5); break; } } }
        if (!n.hin && p.z < ctx.Z - 1.2 && !n.vb) { n.vb = true; this.daneben(ctx); }
        if (p.y < 0.12) { if (!n.hin && !n.vb) { n.vb = true; this.daneben(ctx); } n.v.y = Math.abs(n.v.y) * 0.35; n.v.x *= 0.6; n.v.z *= 0.6; p.y = 0.12; if (n.t > 2.5) weg = true; } if (n.t > 4.5) weg = true; if (weg) { ctx.scene.remove(n.m); ctx.fl.splice(i, 1); }
      }
      // Käfig
      ctx.kh = UL.damp(ctx.kh, ctx.kw, 2.6, dt); ctx.kaefig.position.set(ctx.kx, ctx.kh, ctx.kz); ctx.kaefig.rotation.z = Math.sin(ctx.t * 1.7) * 0.03; const o = 6.0 - ctx.kh - 2.55; ctx.kseil.scale.y = Math.max(0.05, o); ctx.kseil.position.set(ctx.kx, 6.0 - o / 2, ctx.kz);
      if (ctx.kT > 0) { ctx.kT -= dt; if (ctx.kT <= 0) { ctx.kw = ctx.kz0; ctx.gefangen.release(); } } else if (ctx.kh < 0.35) { ctx.kT = 2.4; ctx.time = Math.max(5, ctx.time - 10); ctx.gefangen.scream = 1.5; ctx.gefangen.play('block'); UL.Audio.sfx('slime'); ctx.stage.parts.burst(ctx.kx, 0.4, ctx.kz, 70, 3, 4, [0x5a3a1a, 0x3a2410, 0x7a5a30]); ctx.bad(`${ctx.gname} sitzt im Schlamm! Zehn Sekunden weg.`, 'yuck'); }
      const p = UL.portrait(); ctx.cam.position.lerp(new T.Vector3(ctx.ax * -1.6 + 0.35, p ? 3.5 : 2.75, p ? 13.6 : 11), 1 - Math.exp(-5 * dt)); ctx.cam.lookAt(ctx.ax * 7, 2.5 + ctx.ay * 1.8, -6);
      ctx.overlay(ctx.t < 9 || ctx.zug > 0 ? `<div class="lbl">${ctx.zug > 0 ? 'Loslassen: Schuss!' : `${G('ok')} halten zum Spannen, loslassen zum Schießen`}</div>` : ''); ctx.meters = [{ label: '🎯 Spannung', v: ctx.zug, color: '#ffd23a' }, { label: `⛓️ Käfig von ${ctx.gname}`, v: UL.clamp((ctx.kh - 0.3) / 2.8, 0, 1), danger: ctx.kh < 1.2, color: '#5ad1ff' }];
    },
    treffer(ctx, q) { q.da = false; const p = q.q.position; UL.Audio.sfx('chop'); R.shake = 0.4; if (q.boese) { ctx.stage.parts.burst(p.x, p.y, p.z, 60, 3, 3, [0x6fdc3a, 0x4aa020]); ctx.bad('Stinkbombe! Falsche Scheibe.', 'yuck'); UL.Trials.slime(); ctx.kw = Math.max(0.2, ctx.kw - 0.75); return; } if (q.q.userData.s) q.q.userData.s.visible = false; ctx.stage.parts.burst(p.x, p.y, p.z, 26, 3, 3, [0x9a6e40, 0xe8dcc0, 0xffd23a]); ctx.kw = Math.min(ctx.kz0, ctx.kw + 0.35); ctx.addStar(p); if (Math.random() < 0.5) ctx.gefangen.play('cheer'); },
    daneben(ctx) { ctx.kw = Math.max(0.2, ctx.kw - 0.58 * ctx.k); UL.Audio.sfx('knacks'); if (Math.random() < 0.6) UL.Trials.shout(UL.pick(['Daneben!', 'Knapp!', 'Zu weit!']), 'red'); if (ctx.kw < 1.3) ctx.gefangen.scream = 1; },
    finish(ctx) { ctx.player.reach('r', null).reach('l', null); ctx.player.lookAt(null); ctx.fl.forEach(n => ctx.scene.remove(n.m)); },
    bot(dt, ctx, I) {
      if (ctx.lade > 0) return; const z = ctx._bz && ctx._bz.da ? ctx._bz : (ctx._bz = ctx.z.filter(z => z.da && !z.boese)[0]); if (!z) return;
      const v = VMAX, Q = z.q.position; let t = (O.z - Q.z) / (v * 0.95), x = Q.x, y = Q.y; if (z.art === 'seil') x = Math.sin((ctx.t + t) * z.sp * (0.8 + ctx.k * 0.2) + z.ph) * z.w; if (z.art === 'pendel') { const a = Math.sin((ctx.t + t) * 1.5 + z.ph) * 0.62; x = z.x + Math.sin(a) * z.l; y = z.y - Math.cos(a) * z.l; }
      const wx = Math.atan2(x, O.z - Q.z), d = Math.hypot(x, O.z - Q.z), s = GR * d * d / (2 * v * v), wy = Math.atan2(y - O.y + s * 1.06, d), dx = wx - ctx.ax, dy = wy - ctx.ay; I.mx = UL.clamp(dx * 14, -1, 1); I.my = UL.clamp(-dy * 14, -1, 1); I.okD = !(ctx.zug >= 1 && Math.abs(dx) < 0.018 && Math.abs(dy) < 0.018);
    }
  });
})();
