/* Finalprüfung: Der Zyklon – die geflutete Rutsche hinauf, gegen Wasserwalzen, Bälle und Schaum. Unterwegs hängen Sterne, oben die Glocke.
   Kommt die Welle (Sirene!), hilft nur eins: festklammern. Wer dann noch läuft, wird zurückgespült. Zwei Mitstreiter kämpfen nebenan. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R;
  const LEN = 46, HW = 4.4, SLOPE = 0.24, H = z => Math.max(0, -z) * SLOPE;   // läuft in Richtung −z bergauf
  UL.Trials.reg('zyklon', {
    goal: true, noCrawl: true, atmo: 'river', walkIn: true,
    env: theme => theme === 'studio' ? { radius: 22 } : { tod: 'day', radius: 26, clear: [{ x: 0, z: 6, r: 8 }, ...[0, -8, -16, -24, -32, -40].map(z => ({ x: 0, z, r: 9 }))], seed: 83 },
    setup(ctx) {
      const sc = ctx.scene, rng = ctx.rng, st = ctx.theme === 'studio', len = Math.hypot(LEN, LEN * SLOPE), ang = Math.atan(SLOPE);
      const tarp = new T.Mesh(new T.BoxGeometry(HW * 2 + 0.6, 0.4, len + 4), R.mat(st ? 0x2a5aa8 : 0x2f6a78)); tarp.rotation.x = ang; tarp.position.set(0, LEN * SLOPE / 2 - 0.22, -LEN / 2); tarp.receiveShadow = true; sc.add(tarp);
      for (const s of [-1, 1]) { const w = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, len + 4, 32), R.mat(s < 0 ? 0xc8a23a : 0xb8442e)); w.rotation.x = Math.PI / 2 + ang; w.position.set(s * (HW + 0.5), LEN * SLOPE / 2 + 0.25, -LEN / 2); w.castShadow = true; sc.add(w); for (let i = 0; i < 9; i++) { const z = -i * LEN / 8.5, p = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, H(z) + 1.6, 7), R.mat(0x5a3a1e)); p.position.set(s * (HW + 1.2), (H(z) + 1.6) / 2 - 0.2, z); sc.add(p); } }
      const water = ctx.water = R.water(HW * 2, len + 3, st ? 0x3aa8d8 : 0x5a9a98, 0.62); water.rotation.x = -Math.PI / 2 + ang; water.position.set(0, LEN * SLOPE / 2 + 0.07, -LEN / 2); ctx.stage.add(water);
      // Haltegriffe (Taue) quer über die Bahn, Sterne an Pfosten
      ctx.starObjs = []; const n = ctx.max - 1;
      for (let i = 0; i < n; i++) { const z = -5 - i * (LEN - 9) / Math.max(1, n - 1), x = (i % 2 ? 1 : -1) * rng.range(1.2, HW - 1), g = new T.Group(); g.position.set(x, H(z), z); const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.9, 20), R.mat(0xe8e0c8)); p.position.y = 0.95; g.add(p); const s = R.star(0.36); s.position.set(0, 1.75, 0.16); g.add(s); sc.add(g); ctx.starObjs.push({ s, g, x, z, got: false, w: 0 }); }
      for (let z = -4; z > -LEN; z -= 5) { const r = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, HW * 2, 20), R.mat(0xd9c08a)); r.rotation.z = Math.PI / 2; r.position.set(0, H(z) + 0.12, z); sc.add(r); }
      // Gipfel mit Glocke und Rohren, aus denen alles kommt
      const top = new T.Mesh(new T.BoxGeometry(HW * 2 + 3, 0.5, 5), R.mat(0x7a5432)); top.position.set(0, H(-LEN) - 0.2, -LEN - 3.4); top.receiveShadow = true; sc.add(top);
      for (const x of [-3, 0, 3]) { const p = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 2.4, 32, 1, true), new T.MeshLambertMaterial({ color: R.lin(0x4a6a4a), side: T.DoubleSide })); p.rotation.x = Math.PI / 2 - 0.2; p.position.set(x, H(-LEN) + 1.0, -LEN - 4.2); sc.add(p); }
      const gate = new T.Group(); gate.position.set(0, H(-LEN), -LEN - 1.6); for (const x of [-1.5, 1.5]) { const p = new T.Mesh(new T.CylinderGeometry(0.13, 0.15, 3.8, 20), R.mat(0x5a3a1e)); p.position.set(x, 1.9, 0); gate.add(p); } const bar = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 3.6, 20), R.mat(0x5a3a1e)); bar.rotation.z = Math.PI / 2; bar.position.y = 3.7; gate.add(bar);
      ctx.bell = new T.Mesh(new T.CylinderGeometry(0.12, 0.36, 0.55, 32, 1, true), new T.MeshPhongMaterial({ color: R.lin(0xffc040), shininess: 80, side: T.DoubleSide })); ctx.bell.position.y = 3.2; gate.add(ctx.bell); ctx.top = R.star(0.45); ctx.top.position.y = 2.4; gate.add(ctx.top); sc.add(gate);
      // Wellenwalze
      ctx.waveM = new T.Group(); const fm = new T.MeshLambertMaterial({ color: 0xf4fbfc, transparent: true, opacity: 0.9 }), wm = new T.MeshLambertMaterial({ color: R.lin(0x7ab8c4), transparent: true, opacity: 0.85 }), sg = new T.SphereGeometry(1, 32, 22); ctx.foam = [];
      for (let i = 0; i < 64; i++) { const w = i % 4 === 0, o = new T.Mesh(sg, w ? wm : fm), r = w ? rng.range(0.6, 0.95) : rng.range(0.2, 0.5); o.scale.set(r * 1.3, r, r); o.userData = { x: rng.range(-HW, HW), y: w ? 0.3 : rng.range(0.2, 1.15), z: w ? -0.3 : rng.range(-0.2, 0.9), ph: rng.range(0, 6) }; ctx.waveM.add(o); ctx.foam.push(o); } ctx.waveM.visible = false; sc.add(ctx.waveM);
      if (ctx.short) ctx.time = ctx.timeMax = 115;
      ctx.balls = []; ctx.p = new T.Vector2(0, 2); ctx.v = 0; ctx.wt = 6; ctx.wz = null; ctx.warn = 0; ctx.stun = 0; ctx.slide = 0; ctx.grip = 1; ctx.ballT = 3; ctx.phase = 0; ctx.slips = 0; ctx.done2 = false;
      const cast = (ctx.opt.team && ctx.opt.team.length ? ctx.opt.team : rng.shuffle(UL.D.CAST).filter(c => c.look !== ctx.look)).slice(0, 2);
      ctx.riv = cast.map((c, i) => { const f = UL.makeFig(c.look); f.root.position.set(i ? 3.2 : -3.2, 0, 2.5); f.root.rotation.y = Math.PI; sc.add(f.root); ctx.stage.figs.push(f); UL.Tags.set('zy:' + i, v => v.copy(f.root.position).add(new T.Vector3(0, 2.2, 0)), UL.esc(c.name.split(' ')[0]), 'tag'); return { f, x: i ? 3.2 : -3.2, z: 2.5, sp: UL.rand(1.25, 1.6), down: 0, name: c.name.split(' ')[0] }; });
      ctx.player.root.position.set(0, 0, 2); ctx.player.root.rotation.y = Math.PI; ctx.hostPos.set(-HW - 3, 0, 5); ctx.hostRy = 0.9;
      ctx.intro = { pos: new T.Vector3(9, 8, 12), look: new T.Vector3(0, 3, -14) }; UL.Trials.sign(ctx, HW + 3.4, 3.5, -0.7); ctx.cam.position.set(0, 5, 13); ctx.cam.lookAt(0, 2, -8);
    },
    wash(ctx, d, txt) { ctx.stun = 1.1; ctx.slide = d; ctx.slips++; ctx.grab = null; ctx.player.play('faint', { speed: 1.6 }); ctx.bad(txt, 'scream'); const q = ctx.player.root.position; ctx.stage.parts.burst(q.x, q.y + 0.8, q.z, 40, 4, 4, [0xffffff, 0xbfe6f0, 0x9ad0e0]); UL.Audio.sfx('splash'); },
    chaos(ctx, kind) { if (kind === 'sturm') { ctx.wt = 0.1; return true; } if (kind === 'kakerlaken' || kind === 'schleim') { for (let i = 0; i < 4; i++) this.ball(ctx); return true; } },
    ball(ctx) { const r = UL.rand(0.5, 0.95), m = new T.Mesh(new T.SphereGeometry(r, 20, 14), new T.MeshPhongMaterial({ color: R.lin(UL.pick([0xc84a3a, 0xd8a030, 0x3a8ab8, 0xd8d4c8])), shininess: 50 })); m.castShadow = true; const z = Math.max(-LEN - 1, ctx.p.y - 26), x = Math.random() < 0.45 ? UL.clamp(ctx.p.x + UL.rand(-0.8, 0.8), -HW + r, HW - r) : UL.rand(-HW + r, HW - r); m.position.set(x, H(z) + r + 1, z); ctx.scene.add(m); ctx.balls.push({ m, r, vz: UL.rand(5, 7.5) * (0.85 + ctx.k * 0.15), vx: UL.rand(-0.8, 0.8), vy: 0 }); },
    update(dt, ctx) {
      const I = ctx.inp, f = ctx.player, p = ctx.p, hold = I.altD && ctx.stun <= 0, prog = UL.clamp(-p.y / LEN, 0, 1);
      const ph = prog < 0.34 ? 0 : prog < 0.67 ? 1 : 2; if (ph > ctx.phase) { ctx.phase = ph; UL.UI.banner(['', '🎱 Achtung, Bälle!', '🌪️ Alles auf einmal!'][ph], ph === 1 ? 'Ausweichen!' : 'Nur noch ein Stück', 1200); UL.Audio.sfx('gong'); }
      // Kraft: festklammern kostet Kraft, darum nicht dauerhaft halten
      ctx.grip = UL.clamp(ctx.grip + (hold ? -0.2 * ctx.k : 0.17) * dt, 0, 1); const clamp = hold && ctx.grip > 0.02;
      // Welle: Sirene, dann rollt sie herunter
      if (ctx.wz === null) { ctx.wt -= dt; if (ctx.wt < 1.7 && !ctx.warn) { ctx.warn = 1; UL.Audio.sfx('siren'); } if (ctx.wt <= 0) { ctx.wz = Math.max(-LEN - 2, p.y - 20); ctx.hitW = false; UL.Audio.sfx('wave'); } }
      else { ctx.wz += 13 * dt; const z = ctx.wz; ctx.waveM.visible = true; ctx.waveM.position.set(0, H(z) + 0.1, z); for (const o of ctx.foam) { const u = o.userData, a = ctx.t * 9 + u.ph; o.position.set(u.x, u.y + Math.sin(a) * 0.22, u.z + Math.cos(a) * 0.28); } if (Math.random() < 0.8) ctx.stage.parts.burst(UL.rand(-HW, HW), H(z) + 0.9, z + 0.6, 5, 2, 2.5, [0xffffff, 0xdff4f8]);
        if (!ctx.hitW && z > p.y - 0.6) { ctx.hitW = true; if (clamp) { UL.Trials.shout('GEHALTEN!', 'gold'); R.shake = 0.6; UL.Audio.sfx('splash'); } else if (ctx.stun <= 0) this.wash(ctx, 6 * ctx.k, 'Weggespült! Bei der Sirene festklammern!'); }
        for (const o of ctx.riv) if (!o.w && Math.abs(z - o.z) < 1) { o.w = 1; if (Math.random() < 0.45) { o.down = 1.2; o.f.play('faint', { speed: 1.6 }); } }
        if (z > 5) { ctx.wz = null; ctx.warn = 0; ctx.waveM.visible = false; ctx.wt = UL.lerp(8.8, 6, prog) / Math.sqrt(ctx.k); ctx.riv.forEach(o => { o.w = 0; }); } }
      if (ctx.phase > 0) { ctx.ballT -= dt; if (ctx.ballT <= 0) { ctx.ballT = UL.lerp(1.9, 1.15, prog) / ctx.k; this.ball(ctx); } }
      for (let i = ctx.balls.length - 1; i >= 0; i--) { const b = ctx.balls[i], m = b.m.position; b.vy -= 14 * dt; m.x += b.vx * dt; m.z += b.vz * dt; m.y += b.vy * dt; const gy = H(m.z) + b.r; if (m.y < gy) { m.y = gy; b.vy = Math.abs(b.vy) > 2 ? -b.vy * 0.45 : 0; } if (Math.abs(m.x) > HW - b.r) { b.vx *= -1; m.x = Math.sign(m.x) * (HW - b.r); } b.m.rotation.x += b.vz / b.r * dt;
        if (ctx.stun <= 0 && Math.hypot(m.x - p.x, m.z - p.y) < b.r + 0.38) this.wash(ctx, 3.6, 'Ball ins Kreuz!'); if (m.z > 7) { ctx.scene.remove(b.m); ctx.balls.splice(i, 1); } }
      // Laufen gegen die Strömung
      const mag = Math.min(1, Math.hypot(I.mx, I.my)), near = ctx.starObjs.find(o => !o.got && Math.hypot(o.x - p.x, o.z - p.y) < 1.15); let sp = 0;
      if (ctx.stun > 0) { ctx.stun -= dt; const d = Math.min(ctx.slide, 9 * dt); ctx.slide -= d; p.y = Math.min(2, p.y + d); }
      else if (!clamp) { sp = 2.7 * mag; const cur = p.y < 0 ? 0.4 + prog * 0.3 : 0; p.x += I.mx * 2.6 * dt; p.y += I.my * 3.2 * dt + cur * dt; }
      p.x = UL.clamp(p.x, -HW + 0.4, HW - 0.4); p.y = UL.clamp(p.y, -LEN - 1.7, 3);
      const y = H(p.y), low = clamp ? 1 : 0; ctx.lowK = UL.damp(ctx.lowK || 0, low, 10, dt); f.root.position.set(p.x, y - ctx.lowK * 0.42, p.y); if (mag > 0.15 && !clamp && ctx.stun <= 0) f.root.rotation.y = UL.angDamp(f.root.rotation.y, Math.atan2(I.mx, I.my || -0.01), 9, dt);
      if (clamp) { f.root.rotation.y = UL.angDamp(f.root.rotation.y, Math.PI, 12, dt); f.reach('r', v => v.set(p.x + 0.3, y + 0.2, p.y - 0.62)).reach('l', v => v.set(p.x - 0.3, y + 0.2, p.y - 0.62)); } else if (near && !near.got) f.reach('r', v => near.s.getWorldPosition(v)).reach('l', null); else f.reach('r', null).reach('l', null);
      if (!f.one) f.move(sp * 1.15); if (sp > 1 && Math.random() < dt * 9) ctx.stage.parts.burst(p.x, y + 0.1, p.y, 3, 1.2, 1.6, [0xdff4f8, 0xffffff]);
      if (near && ctx.stun <= 0 && !clamp) { if (ctx.work(near, dt, { kind: 'wiggle', need: 1.1, icon: '⭐', label: 'Stern losrütteln' })) { near.got = true; near.s.visible = false; ctx.addStar(near.g.position.clone().setY(near.g.position.y + 1.6)); } }
      else ctx.overlay(ctx.warn && ctx.wz === null ? `<div class="callout warn">🌊 FESTKLAMMERN! ${UL.In.glyph('alt')}</div>` : ctx.t < 7 ? `<div class="lbl">Die Rutsche hoch! Bei der Sirene ${UL.In.glyph('alt')} halten = festklammern</div>` : '');
      for (const o of ctx.riv) { if (o.down > 0) { o.down -= dt; o.z = Math.min(2, o.z + 4.5 * dt); } else if (o.z > -LEN - 1) { const hang = ctx.warn && Math.random() < 0.5; o.z -= (hang ? 0 : o.sp) * dt; if (!o.f.one) o.f.move(o.sp); } else { if (!o.top) { o.top = 1; UL.UI.toast(`${o.name} ist oben!`, '🔔', 1800); } o.f.set('cheer'); } o.f.root.position.set(o.x, H(o.z), o.z); }
      if (p.y < -LEN - 0.9 && !ctx.done2) { ctx.done2 = true; ctx.top.visible = false; UL.Audio.sfx('gong'); ctx.addStar(ctx.top.getWorldPosition(new T.Vector3())); ctx.bellT = 2; f.play('cheer'); f.reach('r', null).reach('l', null); UL.Trials.shout('GIPFEL!', 'gold'); UL.after(1.8, () => ctx.end('gipfel')); }
      if (ctx.bellT > 0) { ctx.bellT -= dt; ctx.bell.rotation.z = Math.sin(ctx.t * 14) * 0.5 * ctx.bellT; }
      ctx.meters = [{ label: '🏔️ Gipfel', v: prog, color: '#5ad1ff' }, { label: '💪 Griffkraft', v: ctx.grip, danger: ctx.grip < 0.25, color: '#e8b04a' }];
      const port = UL.portrait(); ctx.cam.position.lerp(new T.Vector3(p.x * 0.45, y + (port ? 5.2 : 3.7), p.y + (port ? 8.6 : 6.6)), 1 - Math.exp(-4 * dt)); ctx.cam.lookAt(p.x * 0.6, y + 1.7, p.y - 4); const L = ctx.stage.env && ctx.stage.env.lights; if (L && L.follow) L.follow(0, p.y);
    },
    finish(ctx) { UL.Tags.del('zy:0'); UL.Tags.del('zy:1'); ctx.player.reach('r', null).reach('l', null); },
    bot(dt, ctx, I) {
      if ((ctx.warn && ctx.wt < 0.5) || ctx.wz !== null && ctx.wz < ctx.p.y + 1) { I.altD = true; return; }
      const o = ctx.starObjs.filter(o => !o.got && o.z > ctx.p.y - 9 && o.z < ctx.p.y + 4).sort((a, b) => b.z - a.z)[0], tx = o ? o.x : 0, tz = o ? o.z : -LEN - 2; let dx = tx - ctx.p.x, dz = tz - ctx.p.y; if (o && Math.hypot(dx, dz) < 0.9) { I.my = -0.25; return; }
      const d = Math.hypot(dx, dz) || 1; I.mx = dx / d; I.my = dz / d; for (const b of ctx.balls) { const bz = b.m.position.z - ctx.p.y; if (bz > -5 && bz < 0.5 && Math.abs(b.m.position.x - ctx.p.x) < b.r + 0.6) I.mx = ctx.p.x > b.m.position.x ? 1 : -1; }
    }
  });
})();
