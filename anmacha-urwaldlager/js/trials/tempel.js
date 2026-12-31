/* Prüfung: Der Symbol-Tempel – der Steinkopf zeigt eine Folge von Zeichen, dann in derselben Reihenfolge über die Bodenplatten laufen.
   Jede richtige Folge bringt einen Stern und wird länger. Falsche Platte: Die Wände spucken Kakerlaken und Schlamm. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, A = UL.A;
  const D = 2.15, FARBE = [0xffc040, 0x5ae08a, 0xff6a5a, 0x5ac8ff, 0xc88aff, 0xff9a3a, 0x8affd8, 0xfff08a, 0xff7ac0], TON = [262, 294, 330, 349, 392, 440, 494, 523, 587];
  // Neun gemeißelte Zeichen (Linien auf 100×100)
  const ZEICHEN = [
    g => { g.arc(50, 50, 17, 0, 7); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.moveTo(50 + Math.cos(a) * 25, 50 + Math.sin(a) * 25); g.lineTo(50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38); } },
    g => { g.moveTo(22, 74); g.bezierCurveTo(60, 88, 78, 62, 50, 52); g.bezierCurveTo(22, 42, 38, 14, 72, 26); g.moveTo(72, 26); g.lineTo(82, 20); g.moveTo(72, 26); g.lineTo(82, 32); },
    g => { g.ellipse(50, 42, 12, 14, 0, 0, 7); g.moveTo(62, 66); g.ellipse(50, 66, 12, 9, 0, 0, 7); for (const s of [-1, 1]) for (const [a, b] of [[24, 12], [38, 34], [54, 62], [66, 84]]) { g.moveTo(50 + s * 12, 46 + (a - 40) * 0.3); g.lineTo(50 + s * 28, a); g.lineTo(50 + s * 38, b); } },
    g => { g.ellipse(45, 50, 26, 15, 0, 0, 7); g.moveTo(70, 50); g.lineTo(86, 34); g.lineTo(86, 66); g.closePath(); g.moveTo(33, 46); g.arc(31, 46, 2, 0, 7); },
    g => { g.moveTo(50, 86); g.bezierCurveTo(14, 66, 22, 30, 50, 12); g.bezierCurveTo(78, 30, 86, 66, 50, 86); g.lineTo(50, 24); for (const y of [40, 54, 68]) { g.moveTo(50, y + 8); g.lineTo(34, y - 2); g.moveTo(50, y + 8); g.lineTo(66, y - 2); } },
    g => { g.moveTo(12, 50); g.quadraticCurveTo(50, 14, 88, 50); g.quadraticCurveTo(50, 86, 12, 50); g.moveTo(64, 50); g.arc(50, 50, 14, 0, 7); g.moveTo(54, 50); g.arc(50, 50, 4, 0, 7); },
    g => { g.arc(48, 50, 34, 0.7, 5.6); g.arc(62, 50, 26, 5.2, 1.08, true); },
    g => { for (let i = 0; i < 3; i++) { const y = 28 + i * 22; g.moveTo(12, y); g.bezierCurveTo(28, y - 16, 38, y + 16, 50, y); g.bezierCurveTo(62, y - 16, 74, y + 16, 88, y); } },
    g => { g.moveTo(50, 84); g.bezierCurveTo(18, 84, 22, 50, 40, 40); g.bezierCurveTo(40, 54, 50, 52, 48, 14); g.bezierCurveTo(66, 26, 84, 84, 50, 84); }
  ];
  const zt = []; const zeichenTex = i => { if (zt[i]) return zt[i]; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.scale(2.56, 2.56); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); ZEICHEN[i](g); g.stroke(); const t = new T.CanvasTexture(c); t.anisotropy = 8; t.userData = { keep: true }; return zt[i] = t; };

  UL.Trials.reg('tempel', {
    relMove: true, orbit: true, atmo: 'cave',
    env: theme => theme === 'studio' ? { radius: 17 } : { tod: 'evening', radius: 15, clear: [{ x: 0, z: 0, r: 9 }], seed: 173, y: -0.35 },
    setup(ctx) {
      const sc = ctx.scene, rng = ctx.rng, st = ctx.theme === 'studio', P = UL.Requisiten.P, M = R.mat(0xa89c84, { art: 'mauer' }), M2 = R.mat(0x8a806c, { art: 'fels' }), G = new T.Group(); sc.add(G);
      // Sockel, Stufen, Säulen, Rückwand
      P(G, new T.BoxGeometry(13, 0.5, 13), R.mat(0x9a8f7a, { art: 'pflaster' }), 0, -0.25, 0); for (let i = 0; i < 2; i++) P(G, new T.BoxGeometry(5.5, 0.22, 0.6), M, 0, -0.16 - i * 0.16, 6.75 + i * 0.5);
      for (const x of [-5.5, 5.5]) for (const z of [-5.4, -1.9, 1.7, 5.2]) { const h = z > 4 ? (x < 0 ? 1.5 : 2.6) : 4.8; P(G, new T.BoxGeometry(1.15, 0.35, 1.15), M, x, 0.17, z); const n = Math.round(h / 0.8); for (let k = 0; k < n; k++) P(G, new T.CylinderGeometry(0.4, 0.43, 0.79, 28), k % 2 ? M : M2, x + Math.sin(k * 3 + z) * 0.03, 0.75 + k * 0.8, z, 0, k); if (h > 4) P(G, new T.BoxGeometry(1.1, 0.4, 1.1), M, x, 0.55 + n * 0.8, z); }
      for (const x of [-5.5, 5.5]) P(G, new T.BoxGeometry(1, 0.55, 8.4), M2, x, 5.8, -1.9); P(G, new T.BoxGeometry(13, 6.2, 1), M, 0, 2.9, -6.7); P(G, new T.BoxGeometry(13.6, 0.6, 1.5), M2, 0, 6.2, -6.6); P(G, new T.BoxGeometry(8, 0.9, 1.2), M, 0, 6.9, -6.7); P(G, new T.BoxGeometry(4.4, 0.8, 1.1), M2, 0, 7.7, -6.7);
      // Steinkopf mit Zeichenfeld in der Stirn
      const K = new T.Group(); K.position.set(0, 0, -5.9); G.add(K); const kopf = P(K, new T.SphereGeometry(1, 56, 40), R.mat(0x8f8672, { art: 'fels' }), 0, 2.7, 0); { const p = kopf.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const e = 0.72; x = Math.sign(x) * Math.abs(x) ** e * 1.95; y = Math.sign(y) * Math.abs(y) ** e * 2.3; z = Math.sign(z) * Math.abs(z) ** 0.8 * 1.1; if (z > 0) { for (const s of [-1, 1]) { const d = Math.hypot((x - s * 0.72) / 0.5, (y - 0.25) / 0.3); if (d < 1) z -= 0.34 * (1 - d * d); z += 0.2 * Math.exp(-(((x - s * 0.75) / 0.6) ** 2 + ((y - 0.72) / 0.18) ** 2)); } z += 0.55 * Math.exp(-((x / 0.3) ** 2 + ((y + 0.25) / 0.55) ** 2)); const mu = Math.hypot(x / 0.95, (y + 1.25) / 0.34); if (mu < 1) z -= 0.5 * (1 - mu * mu); z += 0.18 * Math.exp(-((mu - 1.15) ** 2) * 16); } p.setXYZ(i, x, y, z); } kopf.geometry.computeVertexNormals(); }
      ctx.augen = [-1, 1].map(s => { const m = new T.Mesh(new T.SphereGeometry(0.17, 24, 16), new T.MeshStandardMaterial({ color: 0x201008, emissive: 0xffa030, emissiveIntensity: 1 })); m.position.set(s * 0.72, 2.93, 0.82); m.scale.set(1.35, 1, 0.5); K.add(m); return m; });
      P(K, new T.TorusGeometry(0.72, 0.13, 14, 48), R.mat(0xc09a40, { art: 'metall' }), 0, 5.62, 0.6); P(K, new T.CylinderGeometry(0.7, 0.7, 0.16, 48), M2, 0, 5.62, 0.5, Math.PI / 2); ctx.feld = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), new T.MeshBasicMaterial({ transparent: true, map: zeichenTex(0), color: 0xffffff, opacity: 0, depthWrite: false, toneMapped: false })); ctx.feld.position.set(0, 5.62, 0.62); K.add(ctx.feld); ctx.kl = new T.PointLight(0xffc060, 0, 14, 1.6); ctx.kl.position.set(0, 4.6, 2.2); K.add(ctx.kl);
      // Bodenplatten 3×3
      ctx.platten = []; const reihen = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); for (let i = 0; i < 9; i++) { const g = new T.Group(), z = reihen[i], x = (i % 3 - 1) * D, zz = (Math.floor(i / 3) - 1) * D; g.position.set(x, 0.06, zz); const stein = P(g, new T.BoxGeometry(1.62, 0.2, 1.62), R.mat([0xb4a88e, 0xaa9e86, 0xbcb096][i % 3], { art: 'fels' })); stein.castShadow = false; P(g, new T.TorusGeometry(0.98, 0.028, 8, 4), R.mat(0x6a6252, { art: 'fels' }), 0, 0.1, 0, Math.PI / 2, 0, Math.PI / 4); const m = new T.Mesh(new T.PlaneGeometry(1.15, 1.15), new T.MeshBasicMaterial({ map: zeichenTex(z), transparent: true, depthWrite: false, toneMapped: false, color: new T.Color(FARBE[z]).multiplyScalar(0.35), polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.112; g.add(m); sc.add(g); ctx.platten.push({ g, m, z, x, zz, an: 0, tief: 0 }); }
      // Fackeln, Ranken, Farne in den Fugen
      for (const [x, z] of [[-4.2, -5.6], [4.2, -5.6], [-5.5, 6.4], [5.5, 6.4]]) { const f = UL.Requisiten.fackel(1.5); f.position.set(x, 0, z); sc.add(f); const q = R.fire(0.36); q.position.set(x, 1.45, z); ctx.stage.add(q); }
      if (!st || true) { const u = []; for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; u.push({ x: s * rng.range(5.4, 6.7), z: rng.range(-6.4, 6.6), y: -0.05, ry: i, s: rng.range(0.5, 1) }); } sc.add(A.instanced('fl_farn', u, 0.8, { shadow: true, tint: true })); sc.add(A.instanced('fl_monstera', [[-6.2, 6.45, -6.4], [6.1, 6.45, -6.3], [-2.9, 7.3, -6.5], [3.1, 7.3, -6.6], [-5.5, 6.1, 1.2], [5.6, 6.1, 0.6]].map(([x, y, z], i) => ({ x, y, z, ry: i * 2, s: 1 })), 1.2, { shadow: true })); }
      { const s = ctx.rauch = R.rauch ? null : null; void s; } if (st) { const l = new T.PointLight(0xffb060, 20, 20); l.position.set(0, 6, 3); sc.add(l); }
      ctx.kaefer = UL.Trials.bugs(sc, 60, 0); ctx.kaefer.list.forEach(b => { b.y = -9; b.an = 0; }); ctx.kaefer.sync();
      const f = ctx.player; f.root.position.set(0, 0, 5); f.root.rotation.y = Math.PI; ctx.lvl = 0; ctx.phase = 'warte'; ctx.pt = 0; ctx.auf = null; ctx.stun = 0; ctx.fehler = 0;
      ctx.hostPos.set(-3.9, 0, 5.1); ctx.hostRy = 0.7; ctx.intro = { pos: new T.Vector3(5, 5, 9), look: new T.Vector3(0, 2, -4) }; ctx.cam.position.set(0, 5, 10); ctx.cam.lookAt(0, 1.6, -3); R.buendeln(G);
    },
    start(ctx) { this.folge(ctx, 0.9); },
    laenge: (ctx) => Math.min(7, 3 + Math.floor((ctx.lvl + (ctx.k > 1.1 ? 1 : 0)) / 2)),
    folge(ctx, warte = 0.6) { const n = this.laenge(ctx), F = []; while (F.length < n) { const z = ctx.rng.int(0, 8); if (z !== F[F.length - 1]) F.push(z); } ctx.F = F; ctx.i = 0; ctx.phase = 'zeig'; ctx.pt = -warte; ctx.gez = -1; },
    ton(i) { UL.Audio.ton(TON[i]); },
    leuchte(ctx, z, k) { const p = ctx.platten.find(p => p.z === z); if (p) p.an = k; },
    update(dt, ctx) {
      const I = ctx.inp, f = ctx.player, p = f.root.position, T1 = UL.lerp(0.78, 0.5, UL.clamp((ctx.k - 0.75) / 0.55, 0, 1)); ctx.pt += dt; let kopf = 0;
      if (ctx.phase === 'zeig') { const i = Math.floor(ctx.pt / T1), u = ctx.pt / T1 - i; if (ctx.pt >= 0 && i < ctx.F.length) { if (i !== ctx.gez) { ctx.gez = i; const z = ctx.F[i]; ctx.feld.material.map = zeichenTex(z); ctx.feld.material.color.set(FARBE[z]).multiplyScalar(2.2); ctx.kl.color.set(FARBE[z]); this.ton(z); } kopf = u < 0.75 ? 1 : 0; if (u < 0.75) this.leuchte(ctx, ctx.F[i], 1); } else if (i >= ctx.F.length) { ctx.phase = 'lauf'; ctx.pt = 0; ctx.auf = this.platte(ctx, p); ctx.auf0 = ctx.auf; UL.UI.toast('Jetzt du: gleiche Reihenfolge!', '👣', 1300); UL.Audio.sfx('gong'); } }
      else if (ctx.phase === 'warte' && ctx.pt > 1.3) this.folge(ctx);
      ctx.feld.material.opacity = UL.damp(ctx.feld.material.opacity, kopf, 16, dt); ctx.kl.intensity = UL.damp(ctx.kl.intensity, kopf * 45, 14, dt); for (const a of ctx.augen) a.material.emissiveIntensity = 1.2 + kopf * 5 + Math.sin(ctx.t * 5) * 0.3;
      // Laufen
      const m = Math.min(1, Math.hypot(I.mx, I.my)); let sp = 0; if (ctx.stun > 0) ctx.stun -= dt; else if (m > 0.12) { sp = 3.3 * m; p.x = UL.clamp(p.x + I.mx * 3.3 * dt, -4.8, 4.8); p.z = UL.clamp(p.z + I.my * 3.3 * dt, -4.4, 6); f.root.rotation.y = UL.angDamp(f.root.rotation.y, Math.atan2(I.mx, I.my), 11, dt); } if (!f.one) f.move(sp);
      const auf = this.platte(ctx, p); p.y = UL.damp(p.y, auf ? 0.16 - auf.tief : 0, 14, dt);
      if (I.ok && auf && ctx.phase === 'lauf' && ctx.stun <= 0) { f.play('jump', { speed: 1.4 }); this.tritt(ctx, auf); ctx.auf = auf; } else if (auf !== ctx.auf) { ctx.auf = auf; if (auf && ctx.phase === 'lauf' && ctx.stun <= 0) ctx.probe = 0.17; } if (ctx.probe > 0 && ctx.phase === 'lauf') { ctx.probe -= dt; if (ctx.probe <= 0 && ctx.auf) this.tritt(ctx, ctx.auf); }
      for (const q of ctx.platten) { q.an = Math.max(0, q.an - dt * 2.6); q.tief = UL.damp(q.tief, q === auf ? 0.05 : 0, 10, dt); q.g.position.y = 0.06 - q.tief; q.m.material.color.set(FARBE[q.z]).multiplyScalar(0.35 + q.an * 2.4 + (q === auf ? 0.25 : 0)); }
      for (const b of ctx.kaefer.list) { if (!b.an) continue; b.an -= dt; if (b.y > 0.1) b.y = Math.max(0.1, b.y - dt * 5); b.r += (Math.random() - 0.5) * 3 * dt; b.x += Math.sin(b.r) * 1.7 * dt; b.z += Math.cos(b.r) * 1.7 * dt; if (b.an <= 0) { b.an = 0; b.y = -9; } } ctx.kaefer.sync();
      ctx.extraHud = `<span class="chip">🗿 Folge ${ctx.lvl + 1}: ${ctx.phase === 'lauf' ? `${ctx.i}/${ctx.F.length}` : `${ctx.F ? ctx.F.length : 3} Zeichen`}</span>`; ctx.overlay(ctx.phase === 'lauf' ? `<div class="dots">${ctx.F.map((_, i) => `<i class="${i < ctx.i ? 'on' : ''}"></i>`).join('')}</div>` : ctx.phase === 'zeig' ? '<div class="lbl">🗿 Merk dir die Reihenfolge!</div>' : '');
      const po = UL.portrait(); ctx.cam.position.lerp(new T.Vector3(p.x * 0.35, po ? 7.4 : 5.6, (po ? 9.6 : 7.2) + p.z * 0.3), 1 - Math.exp(-4 * dt)); ctx.cam.lookAt(p.x * 0.25, 2.05, -2.6 + p.z * 0.12);
    },
    platte: (ctx, p) => ctx.platten.find(q => Math.abs(p.x - q.x) < 0.72 && Math.abs(p.z - q.zz) < 0.72) || null,
    tritt(ctx, q) {
      q.an = 1; ctx.probe = 0; if (q.z === ctx.F[ctx.i]) { ctx.i++; this.ton(q.z); ctx.stage.parts.burst(q.x, 0.2, q.zz, 14, 1.4, 1.8, [FARBE[q.z], 0xffffff]); if (ctx.i >= ctx.F.length) { ctx.lvl++; ctx.phase = 'warte'; ctx.pt = 0; ctx.addStar(new T.Vector3(0, 5, -5)); ctx.player.play('cheer'); ctx.stun = 0.9; } }
      else { ctx.fehler++; ctx.phase = 'warte'; ctx.pt = -0.4; ctx.stun = 1.2; ctx.player.play('stolper'); ctx.player.scream = 1; UL.Audio.sfx('knacks'); ctx.bad('Falsches Zeichen! Der Tempel wehrt sich.', 'scream'); UL.Trials.crawl(7, ['roach', 'spider', 'beetle'], 2.6); ctx.stage.parts.burst(q.x, 2.8, q.zz, 80, 1.4, -0.5, [0x4a3418, 0x2a1a0c, 0x6a5230]); ctx.kaefer.list.forEach((b, i) => { b.an = 2.4 + (i % 5) * 0.3; b.x = q.x + UL.rand(-0.7, 0.7); b.z = q.zz + UL.rand(-0.7, 0.7); b.y = 2.6 + UL.rand(0, 1.6); b.r = Math.random() * 6; b.s = 0.09; }); }
    },
    finish(ctx) { ctx.player.release(); },
    bot(dt, ctx, I) {
      if (ctx.phase !== 'lauf' || ctx.stun > 0) return; const z = ctx.platten.find(q => q.z === ctx.F[ctx.i]), p = ctx.player.root.position; if (!z) return;
      // Weg über die Fugen: erst seitlich in die Gasse, dann zum Ziel (sonst tritt man auf falsche Platten)
      if (ctx.auf === z) { ctx._ok = (ctx._ok || 0) - dt; if (ctx._ok <= 0) { ctx._ok = 0.3; I.ok = true; } return; } const G = [-1.5 * D, -0.5 * D, 0.5 * D, 1.5 * D], nah = (v, a) => G.reduce((b, g) => Math.abs(g - v) < Math.abs(b - v) ? g : b), gz = z.zz + (p.z > z.zz ? D / 2 : -D / 2), gx = nah(p.x); let tx, tz; const imGang = Math.abs(p.z - gz) < 0.16;
      if (Math.abs(p.x - z.x) < 0.14 && Math.abs(p.z - z.zz) < D * 0.62) { tx = z.x; tz = z.zz; } else if (imGang) { tx = z.x; tz = gz; } else if (Math.abs(p.x - gx) < 0.16) { tx = gx; tz = gz; } else { const zg = nah(p.z); if (Math.abs(p.z - zg) < 0.2) { tx = gx; tz = zg; } else if (ctx.auf) { tx = p.x; tz = zg; } else { tx = gx; tz = p.z; } }
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, d * 5); I.mx = dx / d * k; I.my = dz / d * k;
    }
  });
})();
