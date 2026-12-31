/* Prüfung: Der Wackelsteg – über die Schlucht balancieren, Windböen ausgleichen, über Lücken springen, Sterne an den Seilen greifen */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, A = UL.A;
  const LEN = 54, H = 6;   // Länge und Höhe des Stegs

  UL.Trials.reg('steg', {
    goal: true,
    orbit: true,
    env: (theme) => theme === 'studio' ? { radius: 30 } : { tod: 'day', radius: 32, ring: true, clear: [{ x: 0, z: 0, r: 4 }], seed: 55, y: -3, density: 0.6 },
    setup(ctx) {
      const sc = ctx.scene, studio = ctx.theme === 'studio';
      const z0 = -LEN / 2;
      // Schlucht: Klippen an beiden Enden, unten Fluss (Dschungel) bzw. Schaumstoff-Becken (Studio)
      if (!studio) {
        const rock = R.mat(0x6a5a48, { art: 'fels' }), FW = (w, x, z, ry) => { const f = R.felsflaeche(w, H + 5.4, 1.5, 0x9a7f62, 3 + x); f.position.set(x, (H - 5) / 2, z); f.rotation.y = ry; sc.add(f); }; FW(LEN + 6, 9.6, 0, -Math.PI / 2); FW(LEN + 6, -9.6, 0, Math.PI / 2); FW(24, 0, LEN / 2 + 0.2, Math.PI); FW(24, 0, -LEN / 2 - 0.2, 0);
        { const wf = R.wasserfall(2.2, H + 2.6); wf.position.set(-8.7, -2.4, 6); wf.rotation.y = Math.PI / 2; sc.add(wf); ctx.stage.updaters.push(wf.userData.update); const v = []; for (let i = 0; i < 46; i++) v.push({ x: (i % 2 ? 1 : -1) * (9.4 + UL.rand(0, 0.8)), z: UL.rand(-LEN / 2, LEN / 2), y: H - 0.1, ry: i, s: UL.rand(0.7, 1.3) }); sc.add(A.instanced('fl_farn', v, 1.2, { shadow: true, tint: true })); sc.add(A.instanced('fl_ohr', v.filter((_, i) => i % 3 === 0).map(q => Object.assign({}, q, { x: q.x * 1.07 })), 1.8, { shadow: true })); for (let i = 0; i < 14; i++) { const s = UL.rand(0.9, 2.2), f = R.fels(s, s * 0.8, s, i, 0x8a7560); f.position.set((i % 2 ? 1 : -1) * UL.rand(4.5, 8), -2.5, UL.rand(-LEN / 2, LEN / 2)); sc.add(f); } }
        for (const s of [-1, 1]) { const c = new T.Mesh(new T.BoxGeometry(40, H + 4, 10), rock); c.position.set(0, (H - 4) / 2 - 0.4, s * (LEN / 2 + 6.8)); c.receiveShadow = true; sc.add(c); const top = new T.Mesh(new T.BoxGeometry(40, 0.2, 10), R.mat(0x4a6430, { art: 'erde' })); top.position.set(0, H + 0.02, s * (LEN / 2 + 5)); sc.add(top); }
        for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(8, H + 4, LEN + 20), rock); w.position.set(s * 16, (H - 4) / 2 - 0.4, 0); sc.add(w); const top = new T.Mesh(new T.BoxGeometry(8, 0.2, LEN + 20), R.mat(0x4a6430, { art: 'erde' })); top.position.set(s * 14, H + 0.02, 0); sc.add(top); }
        const river = R.water(30, LEN + 10, 0x2f8a86, 0.95, { fluss: [0.02, 0.35] }); river.position.y = -2.5; ctx.stage.add(river);
        sc.add(A.instanced('palm2', [{ x: -8, z: -LEN / 2 - 3, y: H }, { x: 9, z: -LEN / 2 - 6, y: H }, { x: -9, z: LEN / 2 + 4, y: H }, { x: 7, z: LEN / 2 + 3, y: H }, { x: -12, z: -6, y: H }, { x: 12, z: 4, y: H }, { x: 13, z: -10, y: H }, { x: -13, z: 9, y: H }], 9, { shadow: true }));
      } else {
        const pit = new T.Mesh(new T.BoxGeometry(14, 1, LEN), R.mat(0x3a7aff)); pit.position.set(0, -0.4, 0); sc.add(pit);
        const foam = new T.Group(); for (let i = 0; i < 120; i++) { const b = new T.Mesh(new T.BoxGeometry(0.6, 0.6, 0.6), R.mat([0xffcf3a, 0x3ad0ff, 0xff4fa0, 0x7cff6a][i % 4])); b.position.set((Math.random() - 0.5) * 13, 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * (LEN - 1)); b.rotation.set(Math.random(), Math.random(), 0); foam.add(b); } sc.add(foam);
        for (const s of [-1, 1]) { const tw = new T.Mesh(new T.BoxGeometry(5, H, 4), R.mat(0x2a2833)); tw.position.set(0, H / 2, s * (LEN / 2 + 2)); sc.add(tw); const st = new T.Mesh(new T.BoxGeometry(0.4, H, 0.4), R.mat(0x8a8f99)); }
      }
      // Planken (einige fehlen = Lücken)
      ctx.planks = []; ctx.gaps = [];
      const n = Math.round(LEN / 0.5), pg = new T.BoxGeometry(1.1, 0.08, 0.42), pm = R.mat(studio ? 0xb0b8c4 : 0x9a6a3a), warn = R.mat(0xd8402e);
      const gapEvery = Math.max(7, Math.round(12 / ctx.k));
      for (let i = 0; i < n; i++) {
        const z = z0 + i * 0.5 + 0.25;
        const isGap = i > 6 && i < n - 4 && i % gapEvery === 0;
        if (isGap) { ctx.gaps.push(z); continue; }
        const near = ctx.gaps.length && Math.abs(ctx.gaps[ctx.gaps.length - 1] - z) < 0.6 || (i + 1) % gapEvery === 0 && i > 5 && i < n - 5;
        const p = new T.Mesh(pg, near ? warn : pm); p.position.set(0, H, z); p.castShadow = p.receiveShadow = true; sc.add(p); ctx.planks.push(p);
      }
      // Seile
      const rope = R.mat(0xd9c08a);
      for (const sx of [-0.6, 0.6]) for (const hy of [0.05, 1.0]) { const r = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, LEN, 12), rope); r.rotation.x = Math.PI / 2; r.position.set(sx, H + hy, 0); sc.add(r); }
      for (let z = z0; z <= LEN / 2; z += 2.5) for (const sx of [-0.6, 0.6]) { const v = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1, 12), rope); v.position.set(sx, H + 0.5, z); sc.add(v); }
      // Sterne an Seilen links/rechts
      ctx.starObjs = [];
      for (let i = 0; i < ctx.max; i++) {
        const z = z0 + 4 + (i + 0.5) * (LEN - 7) / ctx.max, side = i % 2 ? 1 : -1;
        const s = R.star(0.4); s.position.set(side * 1.05, H + 1.2, z); s.userData.side = side; sc.add(s); ctx.starObjs.push(s);
        const line = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1.2, 12), rope); line.position.set(side * 1.05, H + 1.8, z); sc.add(line);
      }
      // Pendelstämme in der zweiten Hälfte: warten, bis der Weg frei ist
      ctx.logs = []; for (const f of [0.12, 0.27, 0.41]) { const z = LEN * f, g = new T.Group(); g.position.set(0, H + 7.5, z); const lg = R.log(1.5, 0.34); lg.rotation.y = Math.PI / 2; lg.position.y = -6.9; g.add(lg); for (const s of [-0.5, 0.5]) { const r = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 6.6, 20), R.mat(0xd9c08a)); r.position.set(0, -3.3, s); g.add(r); } sc.add(g); ctx.logs.push({ g, z, ph: ctx.rng.range(0, 6), cd: 0 }); const b = new T.Mesh(new T.BoxGeometry(5, 0.2, 0.2), R.mat(0x5a3a1e)); b.position.set(0, H + 7.5, z); sc.add(b); for (const s of [-2.4, 2.4]) { const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.13, 8, 20), R.mat(0x5a3a1e)); p.position.set(s, H + 3.6, z); sc.add(p); } }
      ctx.z = z0 + 1; ctx.lean = 0; ctx.leanV = 0; ctx.wind = 0; ctx.windT = 2; ctx.jump = 0; ctx.fall = 0; ctx.check = ctx.z; ctx.reach = 0;
      ctx.player.root.position.set(0, H, ctx.z);
      ctx.hostPos.set(-2.2, H, z0 - 1.5); ctx.hostRy = 0.6;
      if (!studio) { const deck = new T.Mesh(new T.BoxGeometry(8, 0.3, 4), R.mat(0x8a5a32)); deck.position.set(0, H - 0.15, z0 - 2); sc.add(deck); const deck2 = deck.clone(); deck2.position.z = LEN / 2 + 2; sc.add(deck2); }
      ctx.intro = { pos: new T.Vector3(6, H + 4, z0 - 4), look: new T.Vector3(0, H, 0) };
      ctx.cam.position.set(0, H + 2.5, z0 - 4); ctx.cam.lookAt(0, H, 0);
      ctx.windArrow = document.createElement('div'); ctx.windArrow.className = 'tint'; document.getElementById('ui').prepend(ctx.windArrow);
    },
    start(ctx) { ctx.player.root.rotation.y = 0; },
    update(dt, ctx) {
      const I = ctx.inp, fig = ctx.player;
      if (ctx.fall > 0) {   // ins Netz/Becken gefallen → zurück zum letzten Halt
        ctx.fall -= dt; fig.root.position.y -= dt * 9; fig.root.rotation.z += dt * 3;
        if (ctx.fall <= 0) { ctx.z = ctx.check; ctx.lean = 0; ctx.leanV = 0; fig.root.rotation.z = 0; fig.release(); }
        Tcam(ctx, dt); return;
      }
      // Wind: Böen von links/rechts, angekündigt durch Blätter-Pfeil
      ctx.windT -= dt; if (ctx.windT <= 0) { ctx.windT = UL.lerp(2.5, 1.2, (ctx.k - 0.75) / 0.55) + Math.random() * 2; ctx.wind = (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.8) * ctx.k; }
      ctx.wind *= Math.pow(0.6, dt);
      // Balance: Schwanken + Wind, ausgleichen mit links/rechts
      ctx.leanV += (ctx.wind * 1.4 + ctx.lean * 1.6 + (Math.random() - 0.5) * 0.8) * dt;
      ctx.leanV += I.mx * 3.6 * dt;
      ctx.leanV *= Math.pow(0.4, dt);
      ctx.lean += ctx.leanV * dt;
      // Vorwärts
      const fwd = Math.max(0, -I.my), sp = 1.9 * (1 - Math.min(0.7, Math.abs(ctx.lean) * 0.6));
      ctx.z += fwd * sp * dt;
      ctx.lean += fwd * (Math.random() - 0.5) * 0.25 * dt;
      // Springen
      if (I.alt && ctx.jump <= 0) { ctx.jump = 0.7; fig.play('jump'); UL.Audio.sfx('jump'); }
      if (ctx.jump > 0) { ctx.jump -= dt; ctx.z += 1.2 * dt; }
      const jy = ctx.jump > 0 ? Math.sin((0.7 - ctx.jump) / 0.7 * Math.PI) * 0.6 : 0;
      for (const l of ctx.logs) { const a = Math.sin(ctx.t * (1.25 + ctx.k * 0.25) + l.ph) * 0.62; l.g.rotation.z = a; l.cd -= dt; if (l.cd <= 0 && Math.abs(ctx.z - l.z) < 0.75 && Math.abs(Math.sin(a) * 6.9) < 0.75) { l.cd = 1.5; ctx.leanV += (Math.cos(ctx.t * (1.25 + ctx.k * 0.25) + l.ph) > 0 ? 1 : -1) * 1.5; R.shake = 0.9; UL.Audio.sfx('chop'); UL.Trials.shout('RUMMS!', 'red'); } }
      // Lücke ohne Sprung → Absturz
      if (ctx.jump <= 0) for (const gz of ctx.gaps) if (Math.abs(ctx.z - gz) < 0.18) { this.fall(ctx, 'Lücke übersehen!'); return; }
      if (Math.abs(ctx.lean) > 1) { this.fall(ctx, 'Abgestürzt!'); return; }
      // Halt merken (alle paar Meter)
      if (ctx.z - ctx.check > 5 && Math.abs(ctx.lean) < 0.4 && ctx.jump <= 0) ctx.check = ctx.z;
      // Sterne greifen (zur Seite lehnen hilft)
      if (I.ok && ctx.reach <= 0) { ctx.reach = 0.5; fig.play('pickup', { speed: 1.6 }); }
      if (ctx.reach > 0) {
        ctx.reach -= dt;
        for (const s of ctx.starObjs) if (s.visible && Math.abs(s.position.z - ctx.z) < 0.9) { s.visible = false; ctx.addStar(s.position); ctx.leanV += s.userData.side * 0.6; }
      }
      for (const s of ctx.starObjs) if (s.visible) { s.rotation.y += dt * 1.6; s.position.y = H + 1.2 + Math.sin(ctx.t * 2 + s.position.z) * 0.08; }
      if (ctx.z >= LEN / 2 - 0.5) { ctx.end('ziel'); }
      // Figur
      const gs = ctx.starObjs.find(s => s.visible && Math.abs(s.position.z - ctx.z) < 1.5), rh = Math.abs(ctx.lean) > 0.35;   // Hände: Stern greifen, sonst am Seil bzw. rudern
      for (const [sd, s] of [['l', 1], ['r', -1]]) fig.reach(sd, ctx.reach > 0 && gs && gs.userData.side === s ? gs.position : rh ? v => v.set(s * 0.85 + ctx.lean * 0.25, H + 1.45 - s * ctx.lean * 0.5, ctx.z + 0.1) : null);
      fig.root.position.set(ctx.lean * 0.25, H + jy, ctx.z);
      fig.root.rotation.z = -ctx.lean * 0.5; fig.root.rotation.y = 0;
      if (ctx.jump <= 0 && !fig.one) fig.move(fwd * sp);
      ctx.windArrow.style.background = Math.abs(ctx.wind) > 0.4 ? `linear-gradient(${ctx.wind > 0 ? 90 : 270}deg, rgba(255,255,255,.18), transparent 30%)` : 'transparent';
      ctx.meters = [{ label: '🏁 Strecke', v: (ctx.z + LEN / 2) / LEN, color: '#5ad1ff' }];
      // Gleichgewicht ohne Balken: die Figur kippt sichtbar, bei Gefahr zeigt ein Pfeil die Gegenrichtung
      ctx.overlay(Math.abs(ctx.lean) > 0.35 ? `<div class="lbl lean ${Math.abs(ctx.lean) > 0.65 ? 'danger' : ''}">${ctx.lean > 0 ? '◀◀ nach links lehnen' : 'nach rechts lehnen ▶▶'}</div>` : '');
      ctx.extraHud = Math.abs(ctx.wind) > 0.4 ? `<span class="chip warn">💨 Wind von ${ctx.wind > 0 ? 'links' : 'rechts'}!</span>` : '';
      Tcam(ctx, dt);
    },
    fall(ctx, txt) { ctx.fall = 1.4; ctx.bad(txt + ' Zurück zum letzten Halt.', 'scream'); ctx.player.play('faint', { hold: true }); UL.Audio.sfx('whoosh'); },
    finish(ctx) { if (ctx.windArrow) ctx.windArrow.remove(); const f = ctx.player.root; f.rotation.z = 0; f.rotation.y = Math.PI; f.position.set(-0.8, H, -LEN / 2 - 1.2); ctx.player.release(); ctx.player.reach('r', null).reach('l', null); },
    bot(dt, ctx, I) {
      I.mx = UL.clamp(-ctx.lean * 2.2 - ctx.leanV * 1.2 - ctx.wind * 0.5, -1, 1);
      if (Math.abs(ctx.lean) < 0.45 && !ctx.logs.some(l => l.z - ctx.z > 0.3 && l.z - ctx.z < 1.5 && Math.abs(l.g.rotation.z) < 0.3)) I.my = -1;
      for (const gz of ctx.gaps) if (gz - ctx.z > 0.25 && gz - ctx.z < 0.75) I.alt = true;
      for (const s of ctx.starObjs) if (s.visible && Math.abs(s.position.z - ctx.z) < 0.5) I.ok = true;
    }
  });
  function Tcam(ctx, dt) {
    const p = ctx.player.root.position;
    const want = new T.Vector3(p.x * 0.4 + 0.8, H + 2.4, p.z - 4.2);
    ctx.cam.position.lerp(want, 1 - Math.exp(-5 * dt)); ctx.cam.lookAt(p.x * 0.5, H + 0.9, p.z + 3);
  }
})();
