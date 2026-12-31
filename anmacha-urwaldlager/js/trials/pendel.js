/* Prüfung: Das Riesenpendel – am Seil über dem Teich hängen, Schwung holen und die Sterne im Kreis pflücken.
   Das Seil lässt sich verlängern und verkürzen; wer an die Eimer stößt, bekommt Schleim und Kakerlaken ab. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, A = UL.A;
  const TOP = 10.5, L0 = 5.2, L1 = 7.6, RAD = 7.2;   // Aufhängung, Seillänge kurz/lang, Teich

  UL.Trials.reg('pendel', {
    orbit: true,
    env: theme => theme === 'studio' ? { radius: 19 } : { tod: 'evening', radius: 19, clear: [{ x: 0, z: 0, r: 10 }], water: { x: 0, z: 0, r: RAD }, seed: 151 },
    setup(ctx) {
      const sc = ctx.scene, rng = ctx.rng, st = ctx.theme === 'studio', H = (x, z) => st ? 0 : ctx.stage.env.height(x, z), P = UL.Requisiten.P, holz = R.mat(st ? 0x8a8f99 : 0x6a4a2c, { art: st ? 'metall' : 'rinde' }), seil = R.mat(0xd9c08a, { art: 'stoff' });
      const w = R.water(RAD * 2.06, RAD * 2.06, st ? 0x2a8aa8 : 0x3a6a5a, 0.88, { rund: 1, wellen: 0.26 }); w.position.y = st ? 0.24 : 0.02; ctx.stage.add(w);
      if (st) { const r = new T.Mesh(new T.CylinderGeometry(RAD + 0.25, RAD + 0.4, 0.5, 64, 1, true), R.mat(0x5a4a36, { art: 'holz', side: T.DoubleSide })); r.position.y = 0.2; sc.add(r); }
      else { for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, s = rng.range(0.4, 1.2), f = R.fels(s, s * 0.7, s, i % 7, 0x7e7a68), r = RAD + rng.range(0, 0.5); f.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); f.rotation.y = i; sc.add(f); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2, f = UL.Requisiten.fackel(1.7), x = Math.cos(a) * (RAD + 1.1), z = Math.sin(a) * (RAD + 1.1); f.position.set(x, H(x, z), z); sc.add(f); const q = R.fire(0.32); q.position.set(x, H(x, z) + 1.62, z); if (i % 2) q.traverse(o => { if (o.isLight) o.visible = false; }); ctx.stage.add(q); } }
      // Dreibock aus Stämmen mit Plattform-Rolle
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.785, b = new T.Vector3(Math.cos(a) * (RAD + 3), 0, Math.sin(a) * (RAD + 2)), t = new T.Vector3(Math.cos(a) * 0.35, TOP + 0.5, Math.sin(a) * 0.35); b.y = H(b.x, b.z) - 0.3; const d = t.clone().sub(b), m = P(sc, new T.CylinderGeometry(0.15, 0.22, d.length() + 0.8, 20), holz); m.position.copy(b).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
      for (const y of [TOP + 0.05, TOP + 0.3]) P(sc, new T.TorusGeometry(0.62, 0.07, 12, 40), seil, 0, y, 0, Math.PI / 2); P(sc, new T.CylinderGeometry(0.3, 0.3, 0.16, 28), R.mat(0x5a5c60, { art: 'metall' }), 0, TOP, 0, 0, 0, Math.PI / 2);
      ctx.seil = P(sc, new T.CylinderGeometry(0.035, 0.035, 1, 20), seil); ctx.griff = P(sc, new T.CylinderGeometry(0.03, 0.03, 0.62, 20), R.mat(0xb8352a, { art: 'lack' }), 0, 0, 0, 0, 0, Math.PI / 2);
      // Sterne an Galgen rund um den Teich, unterschiedlich weit und hoch
      ctx.st = []; for (let i = 0; i < ctx.max; i++) { const a = (i + 0.5) / ctx.max * 6.283 + rng.range(-0.12, 0.12), lang = i % 3 !== 0, r = lang ? rng.range(3.5, 4.6) : rng.range(2.6, 3.3), L = lang ? L1 : L0, y = TOP - Math.sqrt(L * L - r * r) - 0.35, s = R.star(0.42); s.position.set(Math.cos(a) * r, y, Math.sin(a) * r); sc.add(s); ctx.st.push({ s, lang, y }); const R2 = RAD + 0.7, bx = Math.cos(a) * R2, bz = Math.sin(a) * R2, hy = H(bx, bz), c = new T.CatmullRomCurve3([new T.Vector3(bx, hy - 0.3, bz), new T.Vector3(bx, y + 1.0, bz), new T.Vector3(Math.cos(a) * (R2 - 0.7), y + 1.75, Math.sin(a) * (R2 - 0.7)), new T.Vector3(s.position.x, y + 1.6, s.position.z)]); P(sc, new T.TubeGeometry(c, 36, 0.06, 12), holz); P(sc, new T.CylinderGeometry(0.012, 0.012, 1.25, 12), seil, s.position.x, y + 0.98, s.position.z); }
      // Eimer mit Schleim und Kakerlaken
      ctx.eimer = []; const ne = Math.round(3 * ctx.k); for (let i = 0; i < ne; i++) { const a = (i + 0.5) / ne * 6.283 + rng.range(-0.3, 0.3), r = 2.3 + (i % 2) * 0.6, y = TOP - Math.sqrt(L1 * L1 - r * r) + 0.45, g = new T.Group(), e = UL.Requisiten.eimer(0.5); e.position.y = -0.5; g.add(e); P(g, new T.CylinderGeometry(0.018, 0.018, TOP - y, 12), seil, 0, (TOP - y) / 2, 0); g.position.set(Math.cos(a) * r, y, Math.sin(a) * r); sc.add(g); ctx.eimer.push({ g, e, cd: 0, kipp: 0, slim: i % 2 }); }
      P(sc, new T.TorusGeometry(2.6, 0.05, 10, 60), holz, 0, TOP - 0.02, 0, Math.PI / 2);
      ctx.x = 0; ctx.zz = 0; ctx.vx = 0; ctx.vz = 0; ctx.L = L0; ctx.Lw = L0; ctx.nass = 0; ctx.greif = 0; ctx.fac = Math.PI; const f = ctx.player; f.set('haeng'); f.root.position.set(0, TOP - L0 - 1.95, 0);
      const hz = RAD + 2.2; ctx.hostPos.set(-2.2, H(-2.2, hz), hz); ctx.hostRy = 0.5; ctx.intro = { pos: new T.Vector3(10, 6, 11), look: new T.Vector3(0, 3.6, 0) }; UL.Trials.sign(ctx, RAD + 2.4, -3, -1); ctx.cam.position.set(0, 5, 11); ctx.cam.lookAt(0, 3.5, 0);
    },
    start(ctx) { ctx.player.release(); ctx.player.set('haeng', 0); },
    chaos(ctx, kind) { if (kind === 'sturm') { const a = Math.random() * 6.28; ctx.vx += Math.cos(a) * 3; ctx.vz += Math.sin(a) * 3; UL.Audio.sfx('wave'); return true; } return false; },
    update(dt, ctx) {
      const I = ctx.inp, f = ctx.player, G = UL.In.glyph; if (I.alt) { ctx.Lw = ctx.Lw === L0 ? L1 : L0; UL.Audio.sfx('knacks'); }
      const alt = ctx.L; ctx.L = UL.damp(ctx.L, ctx.Lw, 2.6, dt); const L = ctx.L, w2 = 9.8 / L; if (Math.abs(ctx.L - alt) > 1e-4) { const k = Math.pow(alt / ctx.L, 0.6); ctx.vx *= k; ctx.vz *= k; }
      // Kugelpendel: Stick schiebt, im richtigen Moment gedrückt wächst der Schwung
      const push = ctx.nass > 0 ? 1.2 : 3.2; ctx.nass -= dt; ctx.vx += (-w2 * ctx.x + I.mx * push) * dt; ctx.vz += (-w2 * ctx.zz + I.my * push) * dt; const d = Math.pow(0.9, dt); ctx.vx *= d; ctx.vz *= d; ctx.x += ctx.vx * dt; ctx.zz += ctx.vz * dt;
      let r = Math.hypot(ctx.x, ctx.zz); const mx = L * 0.72; if (r > mx) { ctx.x *= mx / r; ctx.zz *= mx / r; ctx.vx *= 0.6; ctx.vz *= 0.6; r = mx; } const y = TOP - Math.sqrt(L * L - r * r), hand = new T.Vector3(ctx.x, y, ctx.zz), ax = new T.Vector3(ctx.x, y - TOP, ctx.zz).normalize();
      ctx.seil.scale.y = L; ctx.seil.position.set(ctx.x / 2, (TOP + y) / 2, ctx.zz / 2); ctx.seil.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), ax);
      // Figur hängt am Griff und schaut in Schwungrichtung
      const sp = Math.hypot(ctx.vx, ctx.vz); if (sp > 1.2) ctx.fac = UL.angDamp(ctx.fac, Math.atan2(ctx.vx, ctx.vz), 2.2, dt); const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), ax).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ctx.fac)); f.root.quaternion.copy(q); f.root.position.copy(hand).addScaledVector(ax, 2.02); ctx.griff.position.copy(hand); ctx.griff.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2));
      const seite = new T.Vector3(1, 0, 0).applyQuaternion(q), body = hand.clone().addScaledVector(ax, 0.75); let nah = null, nd = 1.5; for (const s of ctx.st) { if (!s.s.visible) continue; s.s.rotation.y += dt * 1.7; const e = s.s.position.distanceTo(body); if (e < nd) { nd = e; nah = s; } }
      f.reach('l', v => v.copy(hand).addScaledVector(seite, 0.17)); f.reach('r', nah ? v => v.copy(nah.s.position) : v => v.copy(hand).addScaledVector(seite, -0.17)); ctx.greif -= dt; if (I.ok) ctx.greif = 0.35; if (nah && (ctx.greif > 0 || nd < 0.62)) { nah.s.visible = false; ctx.greif = 0; ctx.addStar(nah.s.position); f.scream = 0; f.stimmung(1); }
      for (const e of ctx.eimer) { e.cd -= dt; e.kipp = UL.damp(e.kipp, e.cd > 1.6 ? 2.2 : 0, 6, dt); e.e.rotation.z = e.kipp; e.g.rotation.z = Math.sin(ctx.t * 1.2 + e.g.position.x) * 0.02; if (e.cd <= 0 && (e.g.position.distanceTo(hand) < 0.75 || Math.hypot(e.g.position.x - body.x, e.g.position.z - body.z) < 0.55 && Math.abs(e.g.position.y - body.y) < 1)) { e.cd = 3.2; ctx.nass = 2.2; ctx.vx *= -0.45; ctx.vz *= -0.45; if (e.slim) { ctx.stage.parts.burst(body.x, body.y + 1, body.z, 80, 1.6, -0.4, [0x6fdc3a, 0x9aff6a, 0x4aa020]); UL.Audio.sfx('slime'); UL.Trials.slime(); ctx.bad('Volltreffer: ein Eimer Schleim!', 'yuck'); } else { ctx.stage.parts.burst(body.x, body.y + 1, body.z, 60, 1.6, -0.4, [0x2a1408, 0x4a2410]); UL.Trials.crawl(9, ['roach', 'beetle'], 3); ctx.bad('Kakerlaken im Kragen!', 'scream'); } f.scream = 1; } }
      const zk = Math.min(1, r / (L * 0.62)); if (sp > 3 && Math.random() < dt * 1.2) UL.Audio.sfx('whoosh'); ctx.meters = [{ label: '🎢 Schwung', v: zk, color: '#ffd23a' }]; const offen = ctx.st.filter(s => s.s.visible), l = offen.filter(s => s.lang).length; ctx.extraHud = `<span class="chip">🪢 Seil ${ctx.Lw === L1 ? 'lang' : 'kurz'}</span>`;
      ctx.overlay(ctx.t < 8 ? '<div class="lbl">Im Takt des Pendels schieben, dann wächst der Schwung</div>' : offen.length && (ctx.Lw === L1 ? !l : l === offen.length) ? `<div class="lbl">${G('alt')} Seil ${ctx.Lw === L1 ? 'kürzer' : 'länger'} machen</div>` : '');
      const p = UL.portrait(); ctx.cam.position.lerp(new T.Vector3(ctx.x * 0.35, 5.3 + (L0 - L) * 0.45, p ? 14.5 : 10.4), 1 - Math.exp(-3.5 * dt)); ctx.cam.lookAt(ctx.x * 0.45, 4 + (L0 - L) * 0.7, ctx.zz * 0.3);
    },
    finish(ctx) { const f = ctx.player; f.reach('r', null).reach('l', null); f.set('idle'); f.root.rotation.set(0, 0, 0); f.root.position.copy(ctx.hostPos).add(new T.Vector3(1.8, 0, 0.6)); },
    bot(dt, ctx, I) {
      const o = ctx.st.filter(s => s.s.visible); if (!o.length) return; const s = ctx._bs && ctx._bs.s.visible ? ctx._bs : (ctx._bs = o.sort((a, b) => (b.lang === (ctx.Lw === L1)) - (a.lang === (ctx.Lw === L1)))[0]);
      if ((ctx.Lw === L1) !== s.lang) { I.alt = true; return; } const a = Math.atan2(s.s.position.z, s.s.position.x), c = Math.cos(a), n = Math.sin(a), u = ctx.x * c + ctx.zz * n, vu = ctx.vx * c + ctx.vz * n, q = -ctx.x * n + ctx.zz * c, vq = -ctx.vx * n + ctx.vz * c, R0 = Math.hypot(s.s.position.x, s.s.position.z) + 0.15, w = Math.sqrt(9.8 / ctx.L), amp = Math.hypot(u, vu / w); let pu = amp < R0 ? Math.sign(vu || 1) : amp > R0 + 0.4 ? -Math.sign(vu) : 0; const pq = UL.clamp(-vq * 1.6 - q * 0.4, -1, 1);
      I.mx = UL.clamp(pu * c - pq * n, -1, 1); I.my = UL.clamp(pu * n + pq * c, -1, 1); I.ok = true;
    }
  });
})();
