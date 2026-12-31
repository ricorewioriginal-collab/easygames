/* Urwaldlager – Zwischensequenzen: Kinobalken, Einstellungen, Überspringen; Vorspann, Anreise (Helikopter/Marsch), Sternenverkündung, Auszug */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, UI = UL.UI, D = UL.D, In = UL.In, esc = UL.esc;
  const Cut = UL.Cut = { on: false, skipped: false };
  const V = (x, y, z) => new T.Vector3(x, y, z), $ = id => document.getElementById(id);
  let bars = null, btn = null, pend = [];
  // Beginn/Ende: Balken, HUD und Knöpfe ausblenden, „Überspringen“ anbieten (Knopf, ○/B, Rücktaste)
  Cut.begin = (skippable = true) => {
    Cut.on = true; Cut.skipped = false; document.documentElement.classList.add('cine');
    if (!bars) { bars = document.createElement('div'); bars.id = 'bars'; bars.innerHTML = '<i></i><i></i><div class="l3" hidden></div>'; const ui = $('ui'); ui.insertBefore(bars, $('cap')); btn = document.createElement('button'); btn.className = 'cskip'; btn.textContent = '⏩ Überspringen'; btn.onclick = () => Cut.skip(); ui.appendChild(btn); }
    btn.hidden = !skippable || UL.bot;
  };
  Cut.end = () => { Cut.on = false; document.documentElement.classList.remove('cine'); if (btn) btn.hidden = true; Cut.lower(''); };
  Cut.skip = () => { if (!Cut.on || Cut.skipped || (btn && btn.hidden)) return; Cut.skipped = true; const l = pend; pend = []; l.forEach(p => { UL.cancel(p.t); p.r(); }); if (UI._cap) UI._cap.fin(); };
  Cut.wait = s => Cut.skipped ? Promise.resolve() : new Promise(r => { const p = { r }; p.t = UL.after(UL.bot ? 0.03 : s, () => { pend.splice(pend.indexOf(p), 1); r(); }); pend.push(p); });
  Cut.say = (who, text, o) => Cut.skipped ? Promise.resolve() : UI.say(who, text, o);
  Cut.tick = () => { if (Cut.on && btn && !btn.hidden && !UI.blocking() && In.pressed('back')) { In.eat('back'); Cut.skip(); } };
  // Bauchbinde (Name + Zeile)
  Cut.lower = (name, sub = '') => { if (!bars) return; const l = bars.querySelector('.l3'); l.hidden = !name; if (name) { l.innerHTML = `<b>${esc(name)}</b><small>${esc(sub)}</small>`; l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); } };
  const flash = () => { const f = document.createElement('div'); f.className = 'flash white'; $('ui').appendChild(f); setTimeout(() => f.remove(), 350); };
  Cut.flash = flash;

  // Bühne mit Kamerafahrt: shot(dur, fn(k 0..1, t, cam))
  class CutStage extends R.Stage {
    constructor() { super(); this.shotT = 0; this.dur = 1; this.fn = null; this.noPause = false; }
    shot(dur, fn, wait = true) { this.shotT = 0; this.dur = dur; this.fn = fn; fn(0, 0, this.camera); return wait ? Cut.wait(dur) : null; }
    update(dt) { this.tick(dt); this.shotT += dt; if (this.fn) this.fn(Math.min(1, this.shotT / this.dur), this.shotT, this.camera); }
  }
  Cut.Stage = CutStage;
  const track = (a, b, la, lb, ease = true) => (k, t, c) => { const e = ease ? UL.smooth(k) : k; c.position.lerpVectors(a, b, e); c.lookAt(V(0, 0, 0).lerpVectors(la, lb || la, e)); };
  Cut.track = track;

  // ---------- Helikopter ----------
  UL.heli = () => {
    const g = new T.Group(), body = R.lack(0x9a1c14), hell = R.lack(0xe8dcc0), dark = R.mat(0x1c1e22, { art: 'metall' }), alu = R.mat(0x9aa0a6, { art: 'metall', roughness: 0.3 }), glass = new T.MeshPhysicalMaterial({ color: 0x9ac0cc, transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.4, side: T.DoubleSide, depthWrite: false }); body.side = hell.side = T.DoubleSide;
    const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, rohr = (p, r, s = 28) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), s, r, 12), lat = (p, a = 0, b = 6.2832) => new T.LatheGeometry(new T.SplineCurve(p.map(([r, y]) => new T.Vector2(r, y))).getPoints(36), 56, a, b);
    // Rumpf: hinten geschlossen, Kabine seitlich offen, vorn Glaskanzel mit Streben
    add(lat([[0.2, 0], [0.42, 0.55], [0.86, 1.25], [1.12, 1.95], [1.16, 2.9]]), body, 0, 1.65, -2.6, Math.PI / 2); add(lat([[1.165, 2.42], [1.172, 2.5], [1.172, 2.62], [1.168, 2.7]]), hell, 0, 1.65, -2.6, Math.PI / 2);
    add(lat([[1.16, 0], [1.16, 1.3]], 2.25, 1.8), body, 0, 1.65, 0.28, Math.PI / 2, 0, 0); add(lat([[1.16, 0], [1.16, 1.3]], -0.62, 1.25), body, 0, 1.65, 0.28, Math.PI / 2); add(new T.BoxGeometry(1.75, 0.08, 2.7), dark, 0, 0.7, 0.9);
    const nose = add(new T.SphereGeometry(1.155, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.5), glass, 0, 1.65, 1.5, Math.PI / 2); nose.scale.set(1, 1.05, 1); nose.castShadow = false; for (const a of [0, 0.62, -0.62]) { const p = []; for (let i = 0; i <= 12; i++) { const u = (i / 12 - 0.5) * Math.PI; p.push([Math.sin(a) * Math.cos(u) * 1.16, 1.65 + Math.sin(u) * 1.16, 1.5 + Math.cos(u) * Math.cos(a) * 1.2]); } add(rohr(p, 0.026), dark); } add(new T.TorusGeometry(1.165, 0.035, 12, 60), dark, 0, 1.65, 1.5); add(new T.SphereGeometry(1.17, 40, 20, 0, Math.PI * 2, 0, 1.02), body, 0, 1.63, 1.5, Math.PI / 2 + 0.96).scale.set(0.99, 1.04, 0.6);
    for (const x of [-0.45, 0.45]) { const s = add(new T.CylinderGeometry(0.3, 0.3, 0.12, 28), dark, x, 1.0, 0.55); s.scale.z = 0.9; add(new T.CapsuleGeometry(0.2, 0.5, 6, 18), dark, x, 1.42, 0.24, -0.12).scale.set(1.2, 1, 0.42); add(rohr([[x, 0.75, 1.15], [x, 1.1, 1.12], [x, 1.32, 1.05]], 0.018), alu); } add(new T.BoxGeometry(1.35, 0.32, 0.22), dark, 0, 1.12, 2.05, -0.25);
    // Heckausleger, Leitwerk, Triebwerk, Kufen
    add(lat([[0.13, 0], [0.2, 1.4], [0.3, 2.9], [0.42, 3.9]]), body, 0, 1.78, -6.2, Math.PI / 2); add(lat([[0.176, 1.0], [0.185, 1.12], [0.212, 1.5], [0.216, 1.6]]), hell, 0, 1.78, -6.2, Math.PI / 2); { const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(0.62, 0); f.lineTo(0.2, 1.25); f.quadraticCurveTo(0.05, 1.32, -0.12, 1.22); f.closePath(); const q = new T.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }); add(q, hell, 0.03, 1.8, -6.15, 0, -Math.PI / 2); } add(new T.CapsuleGeometry(0.24, 1.3, 6, 24), body, 0, 1.78, -5.0, 0, 0, Math.PI / 2).scale.set(0.12, 1, 0.8);
    add(new T.CapsuleGeometry(0.42, 1.5, 10, 30), body, 0, 2.82, -0.75, Math.PI / 2).scale.set(1.15, 1, 0.75); for (const s of [-1, 1]) { add(rohr([[s * 0.28, 2.9, -1.4], [s * 0.42, 2.98, -1.75], [s * 0.5, 3.0, -2.0]], 0.09), alu); add(rohr([[s * 0.98, 0.35, 2.35], [s * 0.98, 0.1, 2.05], [s * 0.98, 0.05, 1.4], [s * 0.98, 0.05, -1.5]], 0.05, 40), alu); for (const z of [-0.7, 1.15]) add(rohr([[s * 0.98, 0.07, z], [s * 0.86, 0.42, z], [s * 0.5, 0.68, z]], 0.042), alu); }
    add(new T.CylinderGeometry(0.09, 0.15, 0.55, 20), alu, 0, 3.2, -0.2); const licht = add(new T.SphereGeometry(0.13, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(6, 5.4, 4) }), 0, 0.72, 2.42); void licht;
    const rot = new T.Group(); rot.position.set(0, 3.46, -0.2); g.add(rot); { const k = new T.Mesh(new T.CylinderGeometry(0.2, 0.24, 0.16, 24), alu); rot.add(k); } for (let i = 0; i < 4; i++) { const bg = new T.CylinderGeometry(0.13, 0.13, 4.5, 20); bg.scale(1, 1, 0.12); const b = new T.Mesh(bg, dark); b.rotation.z = Math.PI / 2; b.position.set(2.35, 0.02, 0); const h = new T.Group(); h.rotation.y = i * Math.PI / 2; h.add(b); rot.add(h); }
    const disc = new T.Mesh(new T.CircleGeometry(4.6, 64), new T.MeshBasicMaterial({ color: 0x101010, transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false })); disc.rotation.x = Math.PI / 2; rot.add(disc);
    const tr = new T.Group(); tr.position.set(0.2, 2.62, -6.35); for (let i = 0; i < 2; i++) { const b = new T.Mesh(new T.BoxGeometry(0.025, 1.3, 0.1), dark); b.rotation.x = i * Math.PI / 2; tr.add(b); } g.add(tr);
    g.userData.spin = 26; g.userData.update = dt => { rot.rotation.y += g.userData.spin * dt; tr.rotation.x += g.userData.spin * 1.6 * dt; };
    return g;
  };

  // ---------- Vorspann einer Staffel ----------
  Cut.opening = async (S) => {
    if (UL.bot) return; await UI.fade(true, 0.3); Cut.begin();
    const st = new CutStage(), studio = S.theme === 'studio', sc = st.scene; UI.hud(''); UI.cmd([]); UI.hint({});
    if (studio) { st.env = UL.Env.studio(sc, { radius: 14 }); st.updaters.push(dt => st.env.update(dt)); } else st.env = UL.Env.jungle(sc, { tod: 'day', radius: 20, clear: [{ x: 0, z: 0, r: 7, k: 0.6 }], seed: 63 });
    const heli = UL.heli(); if (!studio) { sc.add(heli); st.updaters.push(heli.userData.update); }
    R.set(st); UL.Audio.music('finale'); UL.Audio.atmo(studio ? 'studio' : 'jungle'); if (!studio) UL.Audio.sfx('heli');
    st.shot(4.2, (k, t, c) => { const e = UL.smooth(k); c.position.set(-34 + 30 * e, 24 - 9 * e, 34 - 10 * e); c.lookAt(6 * e, 6 - 2 * e, -8); heli.position.set(-30 + 44 * k, 17 - 2 * k, 8 - 22 * k); heli.rotation.set(0.16, 2.0, -0.08); }, false);
    await UI.fade(false, 0.6); Cut.lower(S.theme === 'studio' ? 'Live aus dem Studio' : 'Irgendwo: ' + UL.Orte.get().name + ', ' + UL.Orte.get().land, `${S.campers.length} Promis · ${S.days} Tage · eine Krone`);
    await Cut.wait(3.6); heli.visible = false;
    let fig = null; const gel = new T.PointLight(0xffb060, S.theme === 'studio' ? 12 : 3.5, 9); gel.position.set(2.2, 2.6, 2); sc.add(gel); const cols = [0xffb060, 0x7affa0, 0xff70a0, 0x70c0ff];
    for (let i = 0; i < S.campers.length && !Cut.skipped; i++) {
      const c = S.campers[i]; if (fig) { fig.dispose(); st.figs.pop(); }
      fig = UL.makeFig(c.look); sc.add(fig.root); st.figs.push(fig); const a = i * 0.9, sd = i % 2 ? 1 : -1; fig.root.rotation.y = a; gel.color.setHex(cols[i % 4]).convertSRGBToLinear(); gel.position.set(Math.sin(a + sd) * 2.4, 2.3, Math.cos(a + sd) * 2.4);
      fig.play(UL.pick(c.id === 'me' ? ['cheer'] : ['cheer', 'interact', 'idle2']), { speed: 1.1 }); const F = V(Math.sin(a), 0, Math.cos(a)), side = V(F.z, 0, -F.x), port = UL.portrait() ? 0.7 : 0;
      fig.lookAt(F.clone().multiplyScalar(3).setY(1.6)); flash(); UL.Audio.sfx('drum'); Cut.lower(c.name, c.job + (c.id === 'me' ? ' · DU' : '')); const off = side.clone().multiplyScalar(UL.portrait() ? 0 : -0.45 * sd);
      await st.shot(c.id === 'me' ? 2.2 : 1.45, track(F.clone().multiplyScalar(2.5 + port).addScaledVector(side, sd * 0.5).setY(1.35), F.clone().multiplyScalar(1.75 + port).addScaledVector(side, sd * 0.2).setY(1.5), off.clone().setY(1.38), off.clone().setY(1.45), false));
    }
    if (!Cut.skipped) { Cut.lower(''); flash(); UL.Audio.sfx('fanfare'); const l = document.createElement('img'); l.src = 'logo.webp'; l.className = 'cutlogo'; $('ui').appendChild(l); if (fig) fig.root.visible = false; await st.shot(2.8, track(V(0, 3, 14), V(0, 6, 19), V(0, 4, 0), V(0, 7, 0))); l.remove(); }
    await UI.fade(true, 0.4); Cut.end();
  };

  // ---------- Anreise ----------
  Cut.travel = async (how, team) => {
    if (UL.bot) return; const S = UL.Show.S, studio = S.theme === 'studio'; if (studio) return;
    await UI.fade(true, 0.3); Cut.begin(); const st = new CutStage(), sc = st.scene; UI.hud(''); UI.hint({}); UI.cmd([]);
    st.env = UL.Env.jungle(sc, { tod: 'day', radius: 20, clear: [{ x: 0, z: 0, r: 8, k: 0.7 }, { x: 0, z: 10, r: 4 }, { x: 0, z: -10, r: 4 }], seed: 29 }); const h = (x, z) => st.env.height(x, z), all = [UL.Show.me()].concat(team).slice(0, 6), dust = R.particles(sc, { n: 260, size: 0.35, gravity: 0.6, life: 1.4, colors: [0xc8b088, 0xa89068] }); st.updaters.push(dt => dust.update(dt));
    if (how === 'heli') {
      const g = UL.heli(); sc.add(g); st.updaters.push(g.userData.update); const riders = all.slice(0, 2).map((c, i) => { const f = UL.makeFig(c.look); f.root.position.set(i ? 0.45 : -0.45, 0.6, 0.98); f.set('sit'); g.add(f.root); st.figs.push(f); return f; });
      R.set(st); UL.Audio.music('finale'); UL.Audio.sfx('heli'); const fly = k => { g.position.set(-46 + 40 * k, 22 + Math.sin(k * 5) * 0.8, 30 - 26 * k); g.rotation.set(0.14, 2.15, Math.sin(k * 6) * 0.06); };
      st.shot(4, (k, t, c) => { fly(k); c.position.set(g.position.x + 11, g.position.y + 3.5 - k * 2, g.position.z + 9); c.lookAt(g.position.x, g.position.y + 1, g.position.z); }, false); await UI.fade(false, 0.4); Cut.lower('Anflug auf das Urwaldlager', 'Unter dem Heli: 400 Kilometer Nichts'); await Cut.wait(3.6);
      UL.talk(all[0].id, 3); riders[0].scream = 1.4; riders[0].reach('r', v => g.localToWorld(v.set(-0.62, 2.35, 1.0))); Cut.lower(UL.Show.first(all[0]), '„Oh Gott, ist das hoch!“'); UL.Audio.sfx('scream');
      await st.shot(2.8, (k, t, c) => { fly(1 + k * 0.25); g.localToWorld(c.position.set(-1.5 + k * 0.4, 1.95, 3.1)); const l = g.localToWorld(V(-0.1, 1.6, 0.5)); c.lookAt(l); });
      Cut.lower(''); UL.Audio.sfx('heli'); riders.forEach(f => f.reach('r', null));
      await st.shot(4, (k, t, c) => { const e = UL.smooth(k); g.position.set(0, h(0, 0) + 12 * (1 - e), 0); g.rotation.set(0.05 * (1 - e), 2.4 - e * 0.6, 0); if (g.position.y < 4 && Math.random() < 0.7) { const a = Math.random() * 6.28; dust.burst(Math.cos(a) * 3, 0.2, Math.sin(a) * 3, 6, 5, 0.6); } c.position.set(9 - e * 2, 1.6 + e * 0.6, 9); c.lookAt(0, g.position.y + 1.2, 0); });
      riders.forEach(f => { f.root.visible = false; }); const outs = all.slice(0, 4).map((c, i) => { const f = UL.makeFig(c.look); sc.add(f.root); st.figs.push(f); return { f, x: 1.7 + (i % 2) * 0.3, z: 0.6 - i * 0.3 }; }); g.userData.spin = 12;
      await st.shot(4, (k, t, c) => { outs.forEach((o, i) => { const u = Math.max(0, t - i * 0.45) * 2.6, x = o.x + u * 0.75, z = o.z + u * 0.9; o.f.root.visible = t > i * 0.45; o.f.root.position.set(x, h(x, z), z); o.f.root.rotation.y = 0.7; o.f.move(2.6); }); if (Math.random() < 0.3) dust.burst(UL.rand(-3, 3), 0.2, UL.rand(-3, 3), 3, 4, 0.5); c.position.set(11, 1.5, 9 + k); c.lookAt(3 + k * 2, 1.1, 2 + k * 2); });
    } else {
      const walk = all.map((c, i) => { const f = UL.makeFig(c.look); sc.add(f.root); st.figs.push(f); return { f, d: i * 1.35 }; }); R.set(st); UL.Audio.music('camp');
      const go = t => walk.forEach((o, i) => { const z = 9 - t * 1.5 + o.d, x = Math.sin(z * 0.35) * 1.1; o.f.root.position.set(x, h(x, z), z); o.f.root.rotation.y = Math.PI + Math.cos(z * 0.35) * 0.35; o.f.move(1.5); });
      st.shot(4, (k, t, c) => { go(t); c.position.set(-4.6 + k, 0.7, 2.5 - k * 2); c.lookAt(0, 1.1, 5.5 - k * 5); }, false); await UI.fade(false, 0.5); Cut.lower('Fußmarsch ins Lager', '34 Grad im Schatten. Es gibt keinen Schatten.'); await Cut.wait(3.7);
      const who = walk[1]; UL.talk(all[1].id, 3); Cut.lower(UL.Show.first(all[1]), `„${all[1].quote || 'Sind wir bald da?'}“`); await st.shot(3, (k, t, c) => { go(3.9 + t); const p = who.f.root.position; c.position.set(p.x - 0.9, 1.65, p.z - 2.1); c.lookAt(p.x, 1.45, p.z); });
      Cut.lower(''); await st.shot(3.2, (k, t, c) => { go(6.9 + t); c.position.set(3 - k, 5 + k * 5, 8 + k * 3); c.lookAt(0, 0.5, 0 - k * 4); });
    }
    await UI.fade(true, 0.4); Cut.end();
  };

  // ---------- Rückkehr ins Lager: Sterne verkünden ----------
  Cut.starNews = async (cand, r) => {
    if (UL.bot) return {}; const Show = UL.Show, S = Show.S, st = new UL.Camp.Stage(S.theme, 'day'), sc = st.scene; await UI.fade(true, 0.3); Cut.begin(); UI.hud(''); UI.hint({}); UI.cmd([]); UL.Tags.clear();
    const list = Show.alive().filter(c => c !== cand), figs = list.map((c, i) => { const f = UL.makeFig(c.look), n = list.length, a = (i - (n - 1) / 2) * Math.min(0.42, 2.6 / n), x = Math.sin(a) * 3.4, z = -3.6 + Math.cos(a) * 3.4; f.root.position.set(x, st.h(x, z), z); f.root.rotation.y = Math.PI + a; sc.add(f.root); st.figs.push(f); return { c, f }; });
    const me = UL.makeFig(cand.look); sc.add(me.root); st.figs.push(me); const P = me.root.position, cam = { p: V(2.6, 1.7, -8), l: V(0, 1.2, -11) }; let z = -11.6, go = true; me.root.rotation.y = 0;
    figs.forEach(o => o.f.lookAt(v => v.copy(P).setY(1.55))); const eye = f => f.root.position.clone().add(V(0, 1.5, 0));
    st.update = dt => { st.tick(dt); if (go) { z += 1.7 * dt; if (z > -4.4) { z = -4.4; go = false; me.move(0); } else me.move(1.7); P.set(0, st.h(0, z), z); if (z < -7) cam.l.set(0, 1.2, z); } st.camera.position.lerp(cam.p, 1 - Math.exp(-3 * dt)); st.camera.lookAt(cam.l); };
    st.camera.position.copy(cam.p); R.set(st); UL.Audio.music('tense'); UL.Audio.atmo(S.theme === 'studio' ? 'studio' : 'jungle'); await UI.fade(false, 0.4); Cut.lower(Show.first(cand) + ' kommt zurück', 'Wie viele Sterne sind es?'); await Cut.wait(2.2);
    cam.p.set(1.5, 1.65, -6.2); cam.l.set(0, 1.35, -2.6); await Cut.wait(1.6); Cut.lower('');
    const asker = UL.pick(figs); if (asker) { const e = eye(asker.f); cam.p.copy(e).add(V(0.35, 0.05, -1.7)); cam.l.copy(e); await Cut.say('camp', UL.pick(['Und?! Sag schon!', 'Wie viele Sterne? Wir haben so Hunger!', 'Bitte sag, dass es heute kein Reis wird …']), { name: Show.first(asker.c), tag: asker.c.id }); }
    cam.p.set(0.45, 1.6, -2.5); cam.l.set(0, 1.5, -4.4); let style = 0;
    const isMe = cand.id === 'me';
    if (isMe && !Cut.skipped) { btn.hidden = true; style = await UI.choose('⭐ Sternenverkündung', `Alle starren dich an. Du hast <b>${r.stars} von ${r.max}</b> Sternen${r.quit ? ' – abgebrochen' : ''}. Wie sagst du es?`, [{ label: 'Direkt raus damit', icon: '📣', value: 0 }, { label: 'Erst mal traurig gucken …', icon: '🎭', sub: 'Auf die Folter spannen. Die Zuschauer lieben es, das Camp nicht immer.', value: 1 }, { label: 'Allen danken, die an dich geglaubt haben', icon: '💚', value: 2 }], { cls: 'clear' }); btn.hidden = false; }
    const say = t => Cut.say('camp', t, { name: Show.first(cand), tag: cand.id });
    if (style === 1) { await say('Leute … es war furchtbar. Es tut mir so leid …'); figs.forEach(o => o.f.play('idle2')); UL.Audio.sfx('ooh'); await Cut.wait(1); }
    else if (style === 2) await say('Ohne euch hätte ich das nicht geschafft. Ich hab an jeden Einzelnen gedacht.');
    await say(r.quit ? 'Ich … ich konnte nicht. Ich hab den Satz gesagt. Null Sterne.' : r.stars === r.max ? `${r.stars}! Alle Sterne!` : r.stars ? `Es sind … ${r.stars} Stern${r.stars > 1 ? 'e' : ''}!` : 'Es ist … kein einziger.');
    const q = r.stars / Math.max(1, r.max); cam.p.set(1.9, 1.9, -7); cam.l.set(0, 1.2, -2.2);
    if (q >= 0.5) { UL.Audio.sfx('cheer'); UL.Audio.sfx('yay'); figs.forEach(o => { if (Math.random() < 0.85) o.f.play('cheer', { speed: UL.rand(0.9, 1.2) }); }); me.play('cheer'); } else { UL.Audio.sfx('boo'); figs.forEach(o => { if (Math.random() < 0.4) o.f.play('block'); }); }
    await Cut.wait(2); const re = UL.pick(figs); if (re) await Cut.say('camp', UL.pick(q >= 0.5 ? ['Du bist der Wahnsinn! Heute wird gegessen!', 'Ich könnte dich küssen!', 'Fleisch! Es gibt heute Fleisch!'] : r.stars ? ['Na ja. Besser als gar nichts …', 'Ein paar Bohnen mehr für jeden.'] : ['Reis und Bohnen. Schon wieder.', 'Alles gut. Komm her, drück dich.', 'Ich sag da jetzt mal nichts zu.']), { name: Show.first(re.c), tag: re.c.id });
    await UI.fade(true, 0.35); Cut.end(); return { style };
  };
})();
