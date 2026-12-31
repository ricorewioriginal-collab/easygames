/* Prüfung: Das Stamm-Duell – auf einem rollenden Baumstamm gegen Mit-Camper: mit Laufschritten oben bleiben, den Stamm
   beschleunigen und den Gegner mit einem Ruck ins Wasser werfen. Vier Runden: je ein Stern fürs Durchhalten und fürs Abwerfen. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, A = UL.A;
  const RAD = 7.5, LR = 0.55, LY = 0.34, HOLD = 9;   // Teich, Stammradius, Stammhöhe, Sekunden bis zum Halte-Stern

  UL.Trials.reg('stamm', {
    noCrawl: true, atmo: 'river',
    env: theme => theme === 'studio' ? { radius: 17 } : { tod: 'day', radius: 17, clear: [{ x: 0, z: 0, r: 10 }], water: { x: 0, z: 0, r: RAD }, seed: 61 },
    setup(ctx) {
      const sc = ctx.scene, rng = ctx.rng, st = ctx.theme === 'studio', H = (x, z) => st ? 0 : ctx.stage.env.height(x, z);
      if (st) { const rim = new T.Mesh(new T.CylinderGeometry(RAD + 0.25, RAD + 0.4, 0.5, 64, 1, true), R.mat(0x5a4a36, { art: 'holz', side: T.DoubleSide })); rim.position.y = 0.2; sc.add(rim); const top = new T.Mesh(new T.TorusGeometry(RAD + 0.25, 0.12, 12, 80), R.mat(0xc8a040, { art: 'metall' })); top.rotation.x = Math.PI / 2; top.position.y = 0.46; sc.add(top); }
      const wasser = R.water(RAD * 2.06, RAD * 2.06, st ? 0x2a8aa8 : 0x4a7a4a, 0.88, { rund: 1, wellen: 0.3 }); wasser.position.y = st ? 0.22 : 0.02; ctx.stage.add(wasser);
      if (!st) {
        for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, s = rng.range(0.35, 1.1), f = R.fels(s, s * 0.7, s, i % 7, 0x86836f), r = RAD + rng.range(0, 0.5); f.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); f.rotation.y = i; sc.add(f); }
        for (let i = 0; i < 7; i++) { const q = UL.Requisiten.seerose(), a = i * 0.93 + 0.4, r = RAD - 1.1 - (i % 3) * 0.5; q.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); q.rotation.y = i; q.scale.setScalar(0.8 + (i % 3) * 0.2); sc.add(q); }
        const u = []; for (let i = 0; i < 40; i++) { const a = rng.range(0, 6.283), r = RAD + rng.range(0.9, 2.4), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 4.5) continue; u.push({ x, z, y: H(x, z), ry: i, s: rng.range(0.7, 1.3) }); }
        sc.add(A.instanced('fl_ohr', u.filter((_, i) => i % 3 === 0), 1.5, { shadow: true, tint: true })); sc.add(A.instanced('fl_farn', u.filter((_, i) => i % 3), 1, { shadow: true, tint: true }));
      }
      // Stamm auf zwei Böcken; er dreht sich, die beiden laufen darauf
      const log = ctx.log = R.log(5.4, LR); log.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); const lg = new T.Group(); lg.add(log); log.position.y = 0; ctx.lg = lg; const mitte = new T.Box3().setFromObject(log).getCenter(new T.Vector3()); log.position.sub(mitte);
      const kern = new T.Box3().setFromObject(log).getSize(new T.Vector3()); if (kern.x > kern.z) { lg.rotation.order = 'ZYX'; const dreh = new T.Group(); dreh.rotation.y = Math.PI / 2; lg.remove(log); dreh.add(log); lg.add(dreh); } lg.position.set(0, LY, 0); sc.add(lg);
      const seil = R.mat(0xd9c08a, { art: 'stoff' }); for (const z of [-1.9, 0, 1.9]) { const t = new T.Mesh(new T.TorusGeometry(LR + 0.015, 0.035, 10, 40), z ? seil : R.mat(0xc8402e, { art: 'stoff' })); t.position.z = z; lg.add(t); }
      for (const z of [-2.95, 2.95]) { const b = new T.Group(); for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 2.3, 20), R.mat(0x6a4a2a, { art: 'rinde' })); p.position.set(s * 0.5, 0.1, 0); p.rotation.z = s * 0.42; p.castShadow = true; b.add(p); } b.position.z = z; sc.add(b); }
      // Sterne über dem Teich: zwei je Runde
      ctx.sterne = []; for (let i = 0; i < ctx.max; i++) { const s = R.star(0.34), k = (i - (ctx.max - 1) / 2) * 0.72; s.position.set(k, 4.35 - k * k * 0.05, -3.1); sc.add(s); ctx.sterne.push(s); }
      { const b = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([-4.2, -2, 0, 2, 4.2].map(x => new T.Vector3(x, 4.9 - x * x * 0.03, -3.1))), 30, 0.03, 8), seil); sc.add(b); for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(0.11, 0.15, 5.4, 20), R.mat(st ? 0x8a8f99 : 0x6a4a2a, { art: st ? 'metall' : 'rinde' })); p.position.set(s * 4.3, 2.2, -3.1); p.castShadow = true; sc.add(p); } }
      const team = (ctx.opt.team && ctx.opt.team.length > 1 ? ctx.opt.team : rng.shuffle(UL.D.CAST)).filter(c => c.look !== ctx.look).slice(0, 4);
      ctx.geg = team.map((c, i) => { const f = UL.makeFig(c.look), a = -2.5 + i * 0.62, x = Math.sin(a) * (RAD + 1.6), z = Math.cos(a) * (RAD + 1.6); f.root.position.set(x, H(x, z), z); f.root.rotation.y = a + Math.PI; sc.add(f.root); ctx.stage.figs.push(f); return { f, name: c.name.split(' ')[0], hx: x, hz: z, hy: H(x, z), ry: a + Math.PI }; });
      ctx.runde = 0; ctx.rn = Math.ceil(ctx.max / 2); ctx.W = 0; ctx.wa = 0;
      ctx.player.root.position.set(0, LY + LR, 1.35); ctx.player.root.rotation.y = Math.PI;
      ctx.hostPos.set(-RAD - 2.2, H(-RAD - 2.2, 3), 3); ctx.hostRy = 1.1; ctx.intro = { pos: new T.Vector3(6, 4, 9), look: new T.Vector3(0, 0.8, 0) };
      UL.Trials.sign(ctx, RAD + 1.6, -1.5, -0.8); ctx.cam.position.set(2.2, 2.4, 6.4); ctx.cam.lookAt(0, 1, 0);
    },
    start(ctx) { this.neu(ctx); },
    neu(ctx) {
      const g = ctx.g = ctx.geg[ctx.runde % Math.max(1, ctx.geg.length)]; ctx.W = 0; ctx.halt = 0; ctx.haltDa = false; ctx.pause = 0; ctx.ruck = 1; ctx.bo = 3;
      ctx.me = { a: 0, v: 0, f: ctx.player, z: 1.35, ry: Math.PI, u: 0, weg: 0 }; if (g) ctx.op = { a: 0.05, v: 0, f: g.f, z: -1.35, ry: 0, u: 0, weg: 0, lag: UL.lerp(0.34, 0.16, UL.clamp((ctx.k - 0.75) / 0.55 * 0.5 + ctx.runde * 0.16, 0, 1)), t: 0, want: 0 };
      for (const q of [ctx.me, ctx.op]) { q.f.release(); q.f.set('idle'); q.f.root.rotation.set(0, q.ry, 0); } ctx.player.root.visible = true;
      if (g) UL.UI.banner(`Runde ${ctx.runde + 1}: gegen ${g.name}`, 'Oben bleiben!', 1300); UL.Audio.sfx('gong');
    },
    ab(ctx, q) {   // ins Wasser
      q.weg = 0.01; q.f.reach('r', null).reach('l', null); q.f.play('fall', { hold: true }); UL.Audio.sfx('scream'); q.sd = Math.sign(q.a) || 1;
    },
    chaos(ctx, kind) { if (kind === 'sturm') { ctx.W += (Math.random() < 0.5 ? -1 : 1) * 1.6; UL.Audio.sfx('wave'); return true; } return false; },
    update(dt, ctx) {
      const I = ctx.inp, me = ctx.me, op = ctx.op, G = UL.In.glyph; if (!op) { ctx.end('fehler'); return; }
      if (ctx.pause > 0) { ctx.pause -= dt; this.fallen(ctx, dt); this.cam(ctx, dt); if (ctx.pause <= 0) { ctx.runde++; const g = ctx.g; g.f.root.position.set(g.hx, g.hy, g.hz); g.f.root.rotation.set(0, g.ry, 0); g.f.release(); g.f.set('idle'); if (ctx.runde >= ctx.rn) { ctx.end(ctx.stars >= ctx.max ? 'alle' : 'ende'); return; } this.neu(ctx); } return; }
      // Laufen: gegen die Drehrichtung treten hält oben und treibt den Stamm weiter an
      me.u = I.mx; op.t -= dt; if (op.t <= 0) { op.t = op.lag; op.want = UL.clamp(-(op.a * 3.2 + op.v * 1.5 + ctx.W * 0.42) + (Math.random() - 0.5) * 1.3, -1, 1); if (Math.random() < 0.05 + ctx.runde * 0.02) op.want = -Math.sign(ctx.W || 1); } op.u = op.want;
      ctx.ruck = Math.min(1, ctx.ruck + dt * 0.28);
      if (I.alt && ctx.ruck >= 0.99) { ctx.ruck = 0; const d = -(Math.sign(ctx.W) || 1); ctx.W += d * 2.3; op.v += d * (1.05 + Math.random() * 0.5); me.v += d * 0.42; R.shake = 0.6; UL.Audio.sfx('chop'); UL.Trials.shout('RUCK!', 'gold'); ctx.stage.parts.burst(0, 0.2, 0, 30, 3, 2.4, [0xffffff, 0xbfe6f0]); }
      ctx.bo -= dt; if (ctx.bo <= 0) { ctx.bo = UL.rand(2.4, 4.2) / ctx.k; ctx.W += (Math.random() < 0.5 ? -1 : 1) * (0.7 + ctx.runde * 0.18) * ctx.k; UL.Audio.sfx('splash'); }
      ctx.W += (-me.u * 1.15 - op.u * 1.05) * dt; ctx.W *= Math.pow(0.55, dt); ctx.W = UL.clamp(ctx.W, -4.2, 4.2); ctx.wa += ctx.W * dt; ctx.lg.rotation.z = -ctx.wa;
      for (const q of [me, op]) { q.v += (q.a * 1.9 + ctx.W * 0.95 + q.u * 4.4) * dt; q.v *= Math.pow(0.32, dt); q.a += q.v * dt; this.stelle(ctx, q, dt); }
      ctx.halt += dt; if (!ctx.haltDa && ctx.halt > HOLD) { ctx.haltDa = true; this.stern(ctx); UL.Trials.shout('DURCHGEHALTEN!', 'gold'); }
      if (Math.abs(op.a) > 1) { this.ab(ctx, op); if (!ctx.haltDa) this.stern(ctx); this.stern(ctx); ctx.pause = 2.6; me.f.play('cheer'); UL.UI.toast(`${ctx.g.name} geht baden!`, '💦', 1700); }
      else if (Math.abs(me.a) > 1) { this.ab(ctx, me); ctx.pause = 2.6; op.f.play('cheer'); ctx.bad('Abgerutscht! Ab ins Wasser.', 'scream'); }
      else if (ctx.halt > 26) { ctx.pause = 1.6; UL.UI.toast('Unentschieden, nächste Runde!', '🤝', 1500); }
      // Sprudel am Stamm
      if (Math.abs(ctx.W) > 1 && Math.random() < dt * Math.abs(ctx.W) * 7) ctx.stage.parts.burst(Math.sign(ctx.W) * LR, 0.12, UL.rand(-2.4, 2.4), 3, 1, 1.4, [0xffffff, 0xd8eef4]);
      const w = Math.abs(me.a); ctx.overlay(w > 0.4 ? `<div class="lbl lean ${w > 0.68 ? 'danger' : ''}">${me.a > 0 ? '◀◀ nach links laufen' : 'nach rechts laufen ▶▶'}</div>` : ctx.ruck >= 0.99 ? `<div class="lbl">${G('alt')} Ruck: Stamm herumreißen</div>` : '');
      ctx.meters = [{ label: '⏱ Durchhalten', v: Math.min(1, ctx.halt / HOLD), color: '#ffd23a' }, { label: '💪 Ruck', v: ctx.ruck, color: '#5ad1ff' }];
      ctx.extraHud = `<span class="chip">🪵 Runde ${ctx.runde + 1}/${ctx.rn}</span>`; this.cam(ctx, dt);
    },
    stern(ctx) { const s = ctx.sterne.find(s => s.visible); if (s) { s.visible = false; ctx.addStar(s.position); } },
    stelle(ctx, q, dt) {
      const an = q.a * 0.62, r = q.f.root; r.position.set(Math.sin(an) * LR, LY + Math.cos(an) * LR, q.z); r.rotation.set(0, q.ry, 0); r.rotation.order = 'ZYX'; r.rotation.z = -q.a * 0.42;
      const sp = Math.min(3.4, Math.abs(ctx.W) * 0.9 + Math.abs(q.u) * 1.1); q.f.move(sp > 0.4 ? sp : 0); const hoch = Math.min(1, Math.abs(q.a) * 1.2);
      // Arme rudern fürs Gleichgewicht
      const c = r.position, t = ctx.t * 7; q.f.reach('r', v => v.set(c.x + (q.ry ? 0.62 : -0.62), c.y + 1.15 + hoch * 0.3 * Math.sin(t) - q.a * (q.ry ? 0.35 : -0.35), c.z)).reach('l', v => v.set(c.x + (q.ry ? -0.62 : 0.62), c.y + 1.15 - hoch * 0.3 * Math.sin(t) + q.a * (q.ry ? 0.35 : -0.35), c.z));
    },
    fallen(ctx, dt) {
      for (const q of [ctx.me, ctx.op]) { if (!q.weg) { q.f.reach('r', null).reach('l', null); q.f.root.position.set(0, LY + LR, q.z); q.f.root.rotation.z = 0; continue; } const b = q.weg; q.weg += dt; const r = q.f.root; r.position.x += q.sd * 2.1 * dt * (q.weg < 0.7 ? 1 : 0.1); r.position.y = q.weg < 0.6 ? LY + LR + 0.5 * Math.sin(q.weg / 0.6 * 3.1) - q.weg * 0.6 : UL.damp(r.position.y, -1.25, 5, dt); r.rotation.z = -q.sd * Math.min(1, q.weg * 1.6);
        if (b < 0.6 && q.weg >= 0.6) { UL.Audio.sfx('splash'); R.shake = 0.7; ctx.stage.parts.burst(r.position.x, 0.2, r.position.z, 70, 3.4, 4.6, [0xffffff, 0xbfe6f0, 0x8ac0b0]); q.f.release(); q.f.swim = true; q.f.set('tret'); } if (q.weg > 0.7) r.rotation.z = UL.damp(r.rotation.z, 0, 6, dt); if (q.weg > 2.5) { q.f.swim = false; q.f.set('idle'); } }
    },
    cam(ctx, dt) { const p = UL.portrait(); ctx.cam.position.lerp(new T.Vector3(1.5 + Math.sin(ctx.t * 0.2) * 0.4, p ? 2.7 : 2.2, p ? 7.4 : 5.3), 1 - Math.exp(-3 * dt)); ctx.cam.lookAt(0, 1.25, -0.6); },
    finish(ctx) { ctx.player.swim = false; ctx.player.reach('r', null).reach('l', null); ctx.player.release(); ctx.player.root.rotation.set(0, Math.PI, 0); },
    bot(dt, ctx, I) { if (ctx.pause > 0 || !ctx.me) return; const m = ctx.me; I.mx = UL.clamp(-(m.a * 3.4 + m.v * 1.6 + ctx.W * 0.4), -1, 1); if (ctx.halt > 2 && Math.abs(m.a) < 0.3) I.alt = true; }
  });
})();
