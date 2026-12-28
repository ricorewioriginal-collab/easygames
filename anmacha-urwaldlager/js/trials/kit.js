/* Urwaldlager – Prüfungs-Baukasten: Kulisse (Dschungel/Studio), Moderation, Regeln, Countdown, Sterne, Zeit, Abbruch, Testpilot */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R, UI = UL.UI, In = UL.In;
  const Tr = UL.Trials = { impl: {} };
  Tr.reg = (id, impl) => { Tr.impl[id] = impl; };

  const EYE = new T.Vector3(0, 1.45, 0);
  class TrialStage extends R.Stage {
    constructor(theme, envOpts = {}) {
      super();
      this.theme = theme;
      if (theme === 'studio') { this.env = UL.Env.studio(this.scene, Object.assign({ radius: 16, screenText: ['URWALDPRÜFUNG', envOpts.title || ''] }, envOpts)); this.updaters.push(dt => this.env.update(dt)); }
      else if (envOpts.none) this.env = null;
      else this.env = UL.Env.jungle(this.scene, Object.assign({ tod: 'day', radius: 18 }, envOpts));
      this.parts = R.particles(this.scene, { n: 160 });
      this.updaters.push(dt => this.parts.update(dt));
      this.cine = new UL.Cine(this.camera);
    }
    update(dt) { this.tick(dt); const c = this.ctx; if (c && c._frame) c._frame(dt); if (c && !c.running && c.cineOn) this.cine.update(dt); }
  }
  Tr.Stage = TrialStage;

  // Steuerungs-Tabelle für das Regelfenster
  function ctlHtml(ctrl) {
    const g = (k) => k === 'move' ? (In.device === 'pad' ? '<kbd class="g g-' + In.kind() + ' wide">L</kbd>' : In.device === 'kb' ? '<kbd class="g g-kb wide">WASD</kbd>' : '🕹️ Stick links') :
      k === 'look' ? (In.device === 'pad' ? '<kbd class="g g-' + In.kind() + ' wide">R</kbd>' : In.device === 'kb' ? '<kbd class="g g-kb wide">Maus</kbd>' : '👆 rechts wischen') :
        (In.device === 'touch' ? '<b class="pill on" style="padding:3px 10px">' + ({ ok: 'Aktion', alt: '2. Knopf', menu: 'Menü' }[k] || k) + '</b>' : In.glyph(k));
    return '<div class="ctl">' + ctrl.map(([k, t]) => `<span>${g(k)}</span><span>${UL.esc(t)}</span>`).join('') +
      `<span>${In.device === 'touch' ? '<b class="pill" style="padding:3px 10px">❚❚</b>' : In.glyph('select') + ' halten'}</span><span>„${UL.D.SHOW.exit}“ (Abbruch, keine Sterne)</span></div>`;
  }

  // Prüfung spielen → { stars, max, quit }
  Tr.run = (id, opt = {}) => new Promise(async (resolve) => {
    const def = UL.D.TRIAL[id], impl = Tr.impl[id];
    const theme = opt.theme || 'dschungel';
    const dk = UL.D.DIFF[opt.diff || 'normal'].k;
    const short = !!opt.short;
    const max = short ? Math.max(3, Math.round(def.stars * 0.5)) : def.stars;
    R.starList = [];
    const stage = new TrialStage(theme, impl.env ? impl.env(theme) : {});
    // Zuschauen: ein Mit-Camper absolviert die Prüfung (KI steuert, zögert je nach Mut, bricht evtl. ab)
    const ai = opt.ai || null, auto = UL.bot || !!ai;
    const ctx = {
      id, def, theme, k: dk, short, max, stage, scene: stage.scene, cam: stage.camera, stars: 0, time: def.time ? Math.round(def.time * (short ? 0.55 : 1)) : 0, timeMax: 0,
      running: false, done: false, quit: false, skip: false, ai, meters: [], t: 0, name: opt.name || 'Du', look: opt.look || UL.D.CAST[0].look, opt,
      hostPos: new T.Vector3(0, 0, -6), hostRy: 0,
      rng: new UL.RNG((opt.seed || Date.now()) & 0xffffffff),
      inp: { mx: 0, my: 0, ok: false, okD: false, alt: false, altD: false, lx: 0, ly: 0 },
      addStar(pos) {
        if (ctx.stars >= max) return;
        ctx.stars++; UL.Audio.sfx('star'); In.rumble(80, 0.2, 0.5);
        if (ctx.stars === max || Math.random() < 0.3) { UL.Audio.sfx('yay'); Tr.shout(UL.pick(['JAAA!', 'STERN!', 'Geschafft!', 'Weiter so!']), 'gold'); }
        if (pos) stage.parts.burst(pos.x, pos.y, pos.z, 24, 3, 3, [0xffd23a, 0xffffff, 0xffa020]);
        if (stage.env && stage.env.cheer !== undefined) stage.env.cheer = 1.2;
        if (ctx.hosts && Math.random() < 0.5) UL.pick(ctx.hosts).play('cheer');
        hud(true);
        if (ctx.stars >= max && !impl.goal) UL.after(0.9, () => ctx.end('alle')); else if (Math.random() < 0.35) quip('star');
        ctx._lastStar = ctx.t;
      },
      bad(txt, kind) {
        UL.Audio.sfx('bad'); In.rumble(140, 0.6, 0.3); R.shake = 0.5; if (txt) UI.toast(txt, '😖', 1500);
        // Drama: Schrei, Ausruf, Bildblitz, Reaktion von Publikum und Moderatoren
        const now = ctx.t; if (now - (ctx._dr || -9) < 0.9) return; ctx._dr = now;
        const k = kind || UL.pick(['scream', 'yuck', 'ugh']);
        UL.Audio.sfx(k); Tr.shout(UL.pick(SHOUT[k] || SHOUT.scream), k === 'yuck' ? 'green' : 'red');
        if (k !== 'ugh' && !impl.noCrawl) Tr.crawl(2 + Math.floor(Math.random() * 3));
        if (stage.env && stage.env.cheer !== undefined && Math.random() < 0.6) { UL.Audio.sfx('ooh'); }
        if (Math.random() < 0.4) quip('bad');
        if (ctx.hosts && Math.random() < 0.35) { const h = UL.pick(ctx.hosts); h.play(Math.random() < 0.5 ? 'cheer' : 'interact'); if (Math.random() < 0.5) UL.Audio.sfx('laugh'); }
      },
      end(reason) { if (ctx.done) return; ctx.done = true; ctx.running = false; ctx.reason = reason || 'ende'; finish(); },
      player: null,
      // Mini-Aufgabe mit Fortschrittsring: o merkt sich den Stand. kind: turn (Stick kreisen), wiggle (hin und her), hold (halten), tap (tippen).
      // Aktionstaste tippen geht immer als Ersatz. need = Aufwand (1 ≈ 2 Sekunden). Rückgabe true = geschafft
      work(o, dt, { kind = 'turn', need = 1, icon = '⭐', label = '' } = {}) {
        const I = ctx.inp, w = o._w = o._w || { p: 0, a: null, s: 0, tk: 0 }; let d = 0;
        if (auto) d = dt * 0.5 * (ai ? 0.6 + (ai.skill ?? 0.6) * 0.5 : 1);
        else {
          const m = Math.hypot(I.mx, I.my);
          if (kind === 'turn') { if (m > 0.5) { const a = Math.atan2(I.my, I.mx); if (w.a !== null) { let q = a - w.a; q = Math.atan2(Math.sin(q), Math.cos(q)); d += Math.min(0.5, Math.abs(q)) / 6.28 * 0.42; } w.a = a; } else w.a = null; }
          else if (kind === 'wiggle') { const sg = Math.abs(I.mx) > 0.45 ? Math.sign(I.mx) : Math.abs(I.my) > 0.45 ? Math.sign(I.my) * 2 : 0; if (sg && sg !== w.s) { w.s = sg; d += 0.1; } }
          else if (kind === 'hold' && I.okD) d += dt * 0.5;
          if (I.ok) d += 0.085;
        }
        w.p = Math.min(1, w.p + d / need); w.tk -= dt; if (d > 0 && w.tk <= 0) { w.tk = 0.16; UL.Audio.sfx('tick'); }
        const how = { turn: '🔄 Stick kreisen', wiggle: '↔️ Stick hin und her', hold: 'Halten', tap: 'Tippen' }[kind];
        ctx.overlay(`<div class="work ${kind}"><div class="ring" style="--p:${Math.round(w.p * 100)}%"><span>${icon}</span></div><div class="lbl">${label}<br><small>${how} oder ${In.glyph('ok')} tippen</small></div></div>`);
        if (w.p >= 1) { o._w = null; ctx.overlay(''); return true; } return false;
      },
      // eigenes Overlay für die Prüfung (Takt-Leiste, Antworten …)
      overlay(html) { if (!ctx.ui) { ctx.ui = document.createElement('div'); ctx.ui.className = 'tui'; document.getElementById('ui').insertBefore(ctx.ui, document.getElementById('cap')); } ctx.ui.innerHTML = html; ctx.ui.hidden = !html; return ctx.ui; }
    };
    ctx.timeMax = ctx.time;
    stage.ctx = ctx;
    // Spielfigur
    ctx.player = UL.makeFig(ctx.look, 1.75); stage.scene.add(ctx.player.root); stage.figs.push(ctx.player);
    try { impl.setup(ctx); } catch (e) { console.error(e); }
    // Wetter des Tages (nur in der Staffel und draußen): Regen/Gewitter = weniger Zeit, Blitz und Donner
    const WK = !opt.practice && UL.Weather && theme !== 'studio' && stage.env ? UL.Weather.get() : null;
    if (WK && WK.rain) { UL.Weather.attach(stage, UL.Show.S.weather, { shake: !ai }); if (ctx.time) { ctx.time = Math.round(ctx.time * WK.time); ctx.timeMax = ctx.time; } ctx.wx = WK; }
    // Moderatoren an ihrem Platz
    ctx.hosts = UL.D.HOSTS.map((h, i) => { const f = UL.makeFig(h.look, i ? 1.82 : 1.72); const side = new T.Vector3(Math.cos(ctx.hostRy), 0, -Math.sin(ctx.hostRy)).multiplyScalar(i ? 0.7 : -0.7); f.root.position.copy(ctx.hostPos).add(side); f.root.rotation.y = ctx.hostRy; stage.scene.add(f.root); stage.figs.push(f); return f; });
    // Sanitäter Doc Rudi und Ranger Kalle stehen bei jeder Prüfung bereit
    { const sd = new T.Vector3(Math.cos(ctx.hostRy), 0, -Math.sin(ctx.hostRy)), bk = new T.Vector3(Math.sin(ctx.hostRy), 0, Math.cos(ctx.hostRy)).multiplyScalar(-0.6);
      ctx.crew = [[UL.D.DOC, 2.0], [UL.D.RANGER, -2.0]].map(([d, k]) => { const f = UL.makeFig(d.look, d === UL.D.DOC ? 1.7 : 1.85); f.root.position.copy(ctx.hostPos).addScaledVector(sd, k).add(bk); f.root.rotation.y = ctx.hostRy + (k > 0 ? -0.3 : 0.3); stage.scene.add(f.root); stage.figs.push(f); return f; });
      ctx.doc = ctx.crew[0]; ctx.ranger = ctx.crew[1];
      const eye = v => ctx.player.root.visible || !ctx.running ? v.setFromMatrixPosition(ctx.player.root.matrixWorld).add(EYE) : v.copy(ctx.cam.position);
      ctx.hosts.concat(ctx.crew).forEach(f => f.lookAt(eye)); }
    R.set(stage);
    UL.Audio.music('tense'); UL.Audio.atmo(impl.atmo || (theme === 'studio' ? 'studio' : 'jungle'));
    UI.hint({}); UI.cmd([]); UI.hud('');
    const vars = { n: ctx.name, t: def.name, m: max };
    // Der Prüfling kommt mit Ranger Kalle zu den Moderatoren; danach steht er wieder dort, wo die Prüfung ihn braucht
    async function walkIn() {
      UL.Cut.begin(); const r = ctx.player.root, keep = { par: r.parent, p: r.position.clone(), q: r.rotation.clone(), s: r.scale.clone(), v: r.visible }, side = new T.Vector3(fw.z, 0, -fw.x), end = hp.clone().addScaledVector(fw, 1.45).addScaledVector(side, 0.95), from = end.clone().addScaledVector(fw, impl.walkIn ? 6.5 : 0);
      ctx._home = () => { ctx._home = null; wk = null; ctx.player.lookAt(null); ctx.player.release(); ctx.player.set('idle'); keep.par.add(r); r.position.copy(keep.p); r.rotation.copy(keep.q); r.scale.copy(keep.s); r.visible = keep.v; };
      stage.scene.add(r); r.visible = true; r.scale.setScalar(1); r.position.copy(from); r.rotation.set(0, Math.atan2(-fw.x, -fw.z), 0); let k = impl.walkIn ? 0 : 1, wk = null;
      ctx.player.lookAt(v => v.copy(hp).setY(hp.y + 1.55)); wk = dt => { if (k >= 1) return; k = Math.min(1, k + dt / 3.6); r.position.lerpVectors(from, end, k); ctx.player.move(k < 1 ? 1.8 : 0); if (k >= 1) r.rotation.y = Math.atan2(hp.x - end.x, hp.z - end.z); }; stage.updaters.push(dt => wk && wk(dt));
      r.rotation.y = Math.atan2(-fw.x, -fw.z) + (k >= 1 ? 0.5 : 0);
      if (impl.walkIn) { UL.Cut.lower(ctx.name, 'Auf dem Weg zur ' + UL.D.SHOW.trial); stage.cine.cut(from.clone().addScaledVector(side, 2.4).addScaledVector(fw, -2.6).add(new T.Vector3(0, 1.3, 0)), from.clone().add(new T.Vector3(0, 1.2, 0))); stage.cine.move(end.clone().addScaledVector(side, 2.3).addScaledVector(fw, 1.2).add(new T.Vector3(0, 1.5, 0)), end.clone().add(new T.Vector3(0, 1.3, 0)), 3.6); await UL.Cut.wait(3.5); UL.Cut.lower(''); }
      if (UL.Cut.skipped) { k = 1; r.position.copy(end); r.rotation.y = Math.atan2(hp.x - end.x, hp.z - end.z); }
    }
    // Kurzes Gespräch vor der Prüfung: deine Antwort hören die Zuschauer
    async function interview() {
      const q = UL.pick(UL.D.PRETALK), head = ctx.player.root.position.clone().add(new T.Vector3(0, 1.5, 0)); await UL.Cut.say(UL.pick(['lotte', 'mats']), UI.fmt(q.q, vars)); if (UL.Cut.skipped) return;
      stage.cine.move(head.clone().addScaledVector(fw, -1.55).add(new T.Vector3(0, 0.06, 0)), head.clone(), 0.8); ctx.player.lookAt(v => v.copy(ctx.cam.position));
      const i = await UI.choose('', '', q.a.map((a, k) => ({ label: a[0], icon: a[3], value: k })), { cls: 'clear low' }), a = q.a[i || 0]; UL.talk(ctx.player.tag, 1.6); ctx.player.play(a[2] >= 4 ? 'cheer' : 'interact');
      if (UL.Show.S && UL.Show.me) UL.Show.change(UL.Show.me(), { sym: a[1], ent: a[2] }); if (UL.Phone) UL.Phone.react({ sym: a[1], ent: a[2] }, null); await UL.Cut.wait(1.5);
      stage.cine.move(hp.clone().add(fw.clone().multiplyScalar(3.4)).add(new T.Vector3(0, 1.7, 0)), hp.clone().add(new T.Vector3(0, 1.4, 0)), 0.8); await UL.Cut.say(UL.pick(['lotte', 'mats']), a[4]);
    }
    // Intro: Kamera auf die Moderatoren, dann Rundflug über die Prüfung
    const cs = { p: ctx.cam.position.clone(), q: ctx.cam.quaternion.clone() }; ctx.cineOn = !UL.bot;
    ctx.camStart = () => { ctx.cineOn = false; ctx.cam.position.copy(cs.p); ctx.cam.quaternion.copy(cs.q); };   // Startblick der Prüfung
    const hp = ctx.hostPos, fw = new T.Vector3(Math.sin(ctx.hostRy), 0, Math.cos(ctx.hostRy));
    stage.cine.cut(hp.clone().add(fw.clone().multiplyScalar(5)).add(new T.Vector3(0, 1.8, 0)), hp.clone().add(new T.Vector3(0, 1.3, 0)));
    await UI.fade(false, 0.4);
    if (!UL.bot) {
      await UI.banner(def.icon + ' ' + def.name, short ? 'Finale · ' + (opt.course || '') : UL.D.SHOW.trial);
      await walkIn();
      stage.cine.cut(hp.clone().add(fw.clone().multiplyScalar(4.4)).add(new T.Vector3(0, 1.75, 0)), hp.clone().add(new T.Vector3(0, 1.25, 0)));
      for (const [w, t] of [UL.pick(UL.D.MOD.intro)]) await UL.Cut.say(w, UI.fmt(t, vars));
      if (!UL.Cut.skipped && !opt.practice && !short && !ai) await interview();
      if (ctx.intro) {   // Kamerafahrt über die Prüfung, dabei erklären die Moderatoren den Ablauf
        const a = ctx.intro.pos, l = ctx.intro.look, q = a.clone().sub(l).applyAxisAngle(new T.Vector3(0, 1, 0), 0.7).multiplyScalar(0.85).add(l); stage.cine.move(a, l, 1.6);
        const says = UL.Cut.say(UL.pick(['lotte', 'mats']), def.desc); UL.after(1.7, () => { if (!ctx.running && !ctx.done) stage.cine.move(q, l, 5); }); await says;
      } else await UL.Cut.say(UL.pick(['lotte', 'mats']), def.desc);
      if (!short && !UL.Cut.skipped) { const dp = ctx.doc.root.position; stage.cine.move(dp.clone().add(fw.clone().multiplyScalar(2.2)).add(new T.Vector3(0, 1.5, 0)), dp.clone().add(new T.Vector3(0, 1.35, 0)), 0.9); ctx.doc.play('interact'); await UL.Cut.say('doc', UL.D.SAFETY[id] || UL.pick(UL.D.SAFETY.all)); }
      if (ctx.wx) await UI.say('mats', `${ctx.wx.icon} Und dazu ${ctx.wx.name === 'Gewitter' ? 'dieses Gewitter' : 'der Tropenregen'}: Alles ist nass und rutschig – ihr habt heute weniger Zeit!`);
    }
    UL.Cut.end(); if (ctx._home) { ctx._home(); }
    if (ai && !UL.bot) {
      await UI.say(UL.pick(['lotte', 'mats']), UL.pick([`Und jetzt schauen wir ${ctx.name} zu. Wird ${ctx.name} sich trauen?`, `${ctx.name} ist dran – das Camp drückt die Daumen!`, `Mal sehen, ob ${ctx.name} heute Sterne holt … oder den Satz sagt.`]));
      const b = document.createElement('button'); b.className = 'aiskip'; b.textContent = '⏩ Überspringen';
      b.onclick = () => { if (ctx.running) { ctx.skip = true; ctx.end('skip'); } };
      document.getElementById('ui').appendChild(b); ctx._skipBtn = b;
    } else if (!UL.bot) {
      const go = await UI.choose(def.icon + ' ' + def.name, `<b>Ziel:</b> ${max} Sterne${ctx.time ? ` · <b>Zeit:</b> ${UL.fmtTime(ctx.time)}` : ''}<br>${ctlHtml(def.ctrl)}`, [
        { label: 'Los geht’s!', icon: '⭐', value: 'go' }, { label: UL.D.SHOW.exit, icon: '🏳️', sub: 'Prüfung gar nicht erst antreten – das Camp bekommt nichts.', value: 'quit' }], { cls: 'clear' });
      if (go === 'quit') { ctx.quit = true; ctx.end('quit'); return; }
      await UI.fade(true, 0.2); if (ctx.camStart) ctx.camStart(); UI.fade(false, 0.3);
    }
    if (impl.start) impl.start(ctx);
    UI.hint(ai ? { select: 'Überspringen' } : Object.fromEntries(def.ctrl.map(([k, t]) => [k, t]).concat(def.ctrl.filter(c => c[2]).map(c => [c[0] + 'T', c[2]])).concat(impl.orbit && !def.ctrl.some(c => c[0] === 'look') ? [['look', 'Kamera']] : []).concat([['select', 'Halten: Abbruch']])));
    UL.Audio.music('trial'); UL.Audio.voicePitch = opt.form === 'm' ? 0.62 : opt.form === 'w' ? 1.05 : 0.85;
    if (!UL.bot) { for (const n of ['3', '2', '1']) { UL.Audio.sfx('drum'); await UI.banner(n, '', 650); } UL.Audio.sfx('gong'); UI.banner('LOS!', '', 700); }
    ctx.running = true;
    hud(true);

    let quitHold = 0, hudT = 0, lastStars = -1;
    ctx._frame = (dt) => {
      if (!ctx.running) { if (impl.idle) impl.idle(dt, ctx); return; }
      ctx.t += dt;
      // Eingabe (oder Testpilot)
      const I = ctx.inp;
      if (auto && impl.bot) {
        I.mx = I.my = 0; I.ok = I.alt = I.okD = I.altD = false; I.lx = I.ly = 0;
        if (ai && aiTick(dt)) return;
        if (!(ai && ai.hes > 0)) impl.bot(dt, ctx, I);
      }
      else { I.mx = In.move.x; I.my = In.move.y; I.ok = In.pressed('ok'); I.okD = In.down('ok'); I.alt = In.pressed('alt'); I.altD = In.down('alt'); I.lx = In.look.x; I.ly = In.look.y; I.menu = In.pressed('menu'); }
      if (ctx.gust && !auto) I.mx = UL.clamp(I.mx + ctx.gust, -1, 1);
      if (UL.query.get('fast') && ctx.t > 6) { ctx.end('zeit'); return; }   // nur für automatische Tests
      if (ctx.time) { ctx.time -= dt; if (ctx.time <= 0) { ctx.time = 0; ctx.end('zeit'); return; }
        if (!ctx._half && ctx.time < ctx.timeMax / 2) { ctx._half = 1; quip('half', true); if (!ai && UL.Live) UL.Live.vote({ title: `Zuschauer-Joker für ${ctx.name}`, side: true, sec: 12, opts: [{ id: 'ruhe', label: 'Nerven beruhigen', icon: '😮‍💨', words: ['ruhe', 'helfen'] }, { id: 'zeit', label: '+10 Sekunden', icon: '⏱️', words: ['zeit'] }, { id: 'kakerlaken', label: 'Kakerlaken!', icon: '🪳', words: ['kakerlaken'] }, { id: 'schleim', label: 'Schleim!', icon: '🟢', words: ['schleim'] }] }).then(r => { if (r && ctx.running) { UI.toast('Der Chat hat entschieden!', '🗳️', 1800); Tr.chaos(r.win, 'Chat'); } }); }
        if (!ctx._last && ctx.time < 10 && ctx.timeMax > 30) { ctx._last = 1; quip('last', true); } }
      if (ctx.t - (ctx._lastStar || 0) > 22 && ctx.stars < max) { ctx._lastStar = ctx.t; quip('slow'); }
      if (orbit) orbit.restore();
      if (orbit && impl.relMove && orbit.yaw) { const c = Math.cos(orbit.yaw), s = Math.sin(orbit.yaw), x = I.mx, y = I.my; I.mx = x * c + y * s; I.my = -x * s + y * c; }
      try { impl.update(dt, ctx); } catch (e) { console.error(e); ctx.end('fehler'); return; }
      if (orbit) orbit.apply(dt, auto);
      starPointer();
      // „Ich bin raus!“: Select / H halten
      if (ai) { if (In.pressed('select') || In.pressed('menu')) { ctx.skip = true; ctx.end('skip'); return; } }
      else if (In.down('select')) { quitHold += dt; if (quitHold > 1.5) { ctx.quit = true; ctx.end('quit'); return; } } else quitHold = 0;
      hudT -= dt; if (hudT <= 0 || lastStars !== ctx.stars) { hudT = 0.2; lastStars = ctx.stars; hud(false, quitHold); }
    };
    // Freie Kamera: rechter Stick / Maus / rechts wischen dreht die Sicht um die Figur, kehrt nach kurzer Pause zurück.
    // Die Prüfung setzt ihre Kamera wie gewohnt; hier wird nur die Abweichung des Spielers darübergelegt.
    const orbit = impl.orbit ? (() => {
      const cam = ctx.cam, baseP = new T.Vector3(), baseQ = new T.Quaternion(), piv = new T.Vector3(), off = new T.Vector3(), qy = new T.Quaternion(), qp = new T.Quaternion(), right = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
      const o = { yaw: 0, pitch: 0, zoom: 1, idle: 9, has: false };
      o.restore = () => { if (o.has) { cam.position.copy(baseP); cam.quaternion.copy(baseQ); } };
      o.apply = (dt, autoOn) => {
        baseP.copy(cam.position); baseQ.copy(cam.quaternion); o.has = true;
        const lx = autoOn ? 0 : In.look.x, ly = autoOn ? 0 : In.look.y, moved = Math.abs(lx) + Math.abs(ly) > 0.0005;
        o.idle = moved ? 0 : o.idle + dt;
        o.yaw = UL.clamp(o.yaw - lx, -1.3, 1.3); o.pitch = UL.clamp(o.pitch + ly, -0.3, 0.55);
        if (!autoOn) o.zoom = UL.clamp(o.zoom - In.zoom * 0.15, 0.6, 1.5);
        if (o.idle > 1.6) { o.yaw = UL.damp(o.yaw, 0, 2.2, dt); o.pitch = UL.damp(o.pitch, 0, 2.2, dt); }
        if (Math.abs(o.yaw) + Math.abs(o.pitch) < 0.002 && Math.abs(o.zoom - 1) < 0.002) return;
        piv.copy(ctx.player.root.position); piv.y += 1.0;
        off.copy(cam.position).sub(piv).multiplyScalar(o.zoom);
        right.set(1, 0, 0).applyQuaternion(cam.quaternion); right.y = 0; right.normalize();
        qy.setFromAxisAngle(Y, o.yaw); qp.setFromAxisAngle(right, -o.pitch); qy.multiply(qp);
        off.applyQuaternion(qy); cam.position.copy(piv).add(off); if (cam.position.y < 0.3) cam.position.y = 0.3;
        cam.quaternion.premultiply(qy);
      };
      return o;
    })() : null;
    ctx.orbit = orbit;
    // Wegweiser zum nächsten Stern, wenn er außerhalb des Bildes liegt
    const ptr = document.createElement('div'); ptr.className = 'starptr'; ptr.hidden = true; ptr.textContent = '⭐'; document.getElementById('ui').appendChild(ptr); ctx._ptr = ptr;
    const sv = new T.Vector3(), wp = new T.Vector3();
    const shown = m => { for (let o = m; o; o = o.parent) { if (!o.visible) return false; if (o === stage.scene) return true; } return false; };
    function starPointer() {
      if (!R.starList || !R.starList.length || impl.noPointer) { ptr.hidden = true; return; }
      let best = null, bd = 1e9; const pp = ctx.player.root.position;
      for (const m of R.starList) { if (!shown(m)) continue; m.getWorldPosition(wp); const d = wp.distanceToSquared(pp); if (d < bd) { bd = d; best = m; } }
      if (!best) { ptr.hidden = true; return; }
      best.getWorldPosition(sv); sv.project(ctx.cam);
      const behind = sv.z > 1, inView = !behind && Math.abs(sv.x) < 0.92 && Math.abs(sv.y) < 0.88;
      if (inView) { ptr.hidden = true; return; }
      let x = behind ? -sv.x : sv.x, y = behind ? -sv.y : sv.y; const k = 0.86 / Math.max(Math.abs(x), Math.abs(y), 0.001); x *= k; y *= k;
      ptr.hidden = false; ptr.style.left = ((x + 1) / 2 * 100) + '%'; ptr.style.top = ((1 - y) / 2 * 100) + '%';
      ptr.style.setProperty('--a', Math.atan2(-y, x) + 'rad');
    }
    // KI-Camper: zögert (Eingaben ruhen), ruft vor Angst, sagt vielleicht den Satz
    function aiTick(dt) {
      ai.hes = (ai.hes || 0) - dt; ai.next = (ai.next ?? 1.5) - dt;
      if (ai.quitAt && ctx.t > ai.quitAt) { Tr.shout('„' + UL.D.SHOW.exit + '“', 'red'); ctx.player.play('faint'); ctx.quit = true; ctx.end('quit'); return true; }
      if (ai.next <= 0) {
        ai.next = UL.rand(1.2, 3.2);
        if (Math.random() < (1 - (ai.skill ?? 0.6)) * 0.7) {
          ai.hes = UL.rand(0.4, 1.4);
          if (Math.random() < 0.45) Tr.shout(UL.pick(['Ich kann nicht …', 'Oh Gott …', 'Moment!', 'Nee, nee, nee …', 'Muss das sein?']), 'red');
        }
      }
      return false;
    }
    function hud(pop, qh = 0) {
      const st = `<span class="chip big">⭐ <b>${ctx.stars}</b> / ${max}</span>`;
      const tm = ctx.time ? `<span class="chip big ${ctx.time < 10 ? 'warn' : ''}">⏱ ${UL.fmtTime(ctx.time)}</span>` : '';
      const q = qh > 0 ? `<span class="chip warn">🏳️ „Ich bin raus …“ <span class="bar"><i style="width:${Math.min(100, qh / 1.5 * 100)}%"></i></span></span>` : '';
      UI.hud((ai ? `<span class="chip">📺 ${UL.esc(ctx.name)}</span>` : '') + st + tm + (ctx.wx ? `<span class="chip warn">${ctx.wx.icon}</span>` : '') + (ctx.extraHud || '') + q);
      const m = document.getElementById('meter');
      if (ctx.meters.length) { const hb = document.getElementById('hud').getBoundingClientRect(); m.style.top = Math.round(hb.bottom + 6) + 'px'; m.hidden = false; m.innerHTML = ctx.meters.map(x => `<div class="meter ${x.danger ? 'danger' : ''}">${x.label}<div class="bar"><i style="width:${Math.round(UL.clamp(x.v, 0, 1) * 100)}%;${x.color ? 'background:' + x.color : ''}"></i></div></div>`).join(''); }
      else m.hidden = true;
    }
    ctx.hud = hud;
    // Live-Kommentar: kurze Sprüche der Moderatoren (Einblendung + Sprachausgabe), höchstens alle 6 s
    let quipT = -9;
    function quip(kind, force) {
      if (UL.bot || !ctx.running) return; if (!force && ctx.t - quipT < 6) return; quipT = ctx.t;
      const [who, txt] = UL.pick(UL.D.LIVE[kind] || []) || []; if (!txt) return;
      const t = UI.fmt(txt, { n: ctx.name, s: ctx.stars, m: max });
      UI.toast(t, who === 'lotte' ? '🎤' : '🎙️', 2200); UL.Voice && UL.Voice.say(t, who, { soft: true });
    }
    UL.Trials.current = ctx;

    // Sterne werden einzeln aufgedeckt
    async function reveal(n) {
      const el = document.createElement('div'); el.className = 'tui'; el.innerHTML = `<div class="reveal">${'<i>⭐</i>'.repeat(max)}</div>`; document.getElementById('ui').insertBefore(el, document.getElementById('cap')); const l = el.querySelectorAll('i');
      await UL.sleep(0.5); for (let i = 0; i < n; i++) { l[i].classList.add('on'); UL.Audio.sfx('star'); await UL.sleep(n > 6 ? 0.2 : 0.3); } await UL.sleep(0.9); el.remove();
    }
    async function finish() {
      UL.Trials.current = null; Tr.crawlClear(); if (UL.Live) UL.Live.cancel(); if (UL.Cut.on) UL.Cut.end(); if (ctx._dark) { ctx._dark.remove(); }
      UI.hint({}); document.getElementById('meter').hidden = true;
      if (impl.finish) try { impl.finish(ctx); } catch (e) { console.error(e); }
      if (ctx.ui) { ctx.ui.remove(); ctx.ui = null; }
      if (ctx._skipBtn) { ctx._skipBtn.remove(); ctx._skipBtn = null; }
      if (ctx._ptr) { ctx._ptr.remove(); ctx._ptr = null; }
      if (orbit) orbit.restore();
      R.starList = null;
      if (ctx.skip) { await UI.fade(true, 0.3); UI.hud(''); resolve({ stars: ctx.stars, max, quit: false, skip: true }); return; }
      const stars = ctx.quit ? 0 : ctx.stars;
      Object.assign(vars, { s: stars });
      const rec = !opt.ai && UL.Prog ? UL.Prog.trial(id, stars, max, ctx.quit, { wx: ctx.wx, practice: opt.practice }) : false;
      UL.Audio.music('show');
      if (!UL.bot) {
        await UI.banner(ctx.quit ? 'ABBRUCH!' : ctx.reason === 'alle' ? 'ALLE STERNE!' : ctx.reason === 'zeit' ? 'ZEIT!' : 'ENDE!', ctx.quit ? '„' + UL.D.SHOW.exit + '“' : '', 1500);
        ctx.cam.near = 0.1; ctx.cam.updateProjectionMatrix(); stage.cine.cut(ctx.cam.position.clone(), hp.clone().add(new T.Vector3(0, 1.3, 0))); ctx.cineOn = true;
        stage.cine.move(hp.clone().add(fw.clone().multiplyScalar(4.2)).add(new T.Vector3(0, 1.7, 0)), hp.clone().add(new T.Vector3(0, 1.3, 0)), 1.2);
        ctx.hosts.forEach(h => UL.faceTo(h, hp.x + fw.x * 5, hp.z + fw.z * 5));
        const key = ctx.quit ? 'quit' : stars >= max * 0.75 ? 'good' : stars >= max * 0.4 ? 'mid' : 'bad';
        if (key === 'good') { UL.Audio.sfx('cheer'); ctx.hosts.forEach(h => h.play('cheer')); }
        if (ctx.player.root.visible && !impl.noOut) { const r = ctx.player.root, side = new T.Vector3(fw.z, 0, -fw.x); stage.scene.attach(r); r.scale.setScalar(1); r.position.copy(hp).addScaledVector(fw, 1.3).addScaledVector(side, 1); r.rotation.set(0, Math.atan2(hp.x - r.position.x + fw.x * 2, hp.z - r.position.z + fw.z * 2), 0); ctx.player.release(); ctx.player.swim = false; ctx.player.set('idle'); ctx.player.play(key === 'good' ? 'cheer' : 'idle2'); }
        if (!ctx.quit) await reveal(stars);
        await UI.mod(key, vars);
        // Doc Rudi schaut nach dem Prüfling (bei Abbruch immer, sonst manchmal)
        if (ctx.doc && (ctx.quit || Math.random() < (key === 'good' ? 0.3 : 0.6))) {
          const dp = ctx.doc.root.position; stage.cine.move(dp.clone().add(fw.clone().multiplyScalar(2.6)).add(new T.Vector3(0, 1.5, 0)), dp.clone().add(new T.Vector3(0, 1.2, 0)), 1);
          ctx.doc.play('interact');
          await UI.say('doc', UL.pick(UL.D.DOC_LINES[ctx.quit ? 'trialQuit' : key === 'good' ? 'trialGood' : 'trialBad']).replace(/^/, ctx.ai ? ctx.name + ', ' : ''));
        }
        await UI.choose(def.icon + ' ' + def.name, `<div class="stars">${'⭐'.repeat(stars)}<span class="off">${'⭐'.repeat(max - stars)}</span></div><p>${stars} von ${max} Sternen${opt.practice ? '' : ' – das sind ' + stars + ' Portionen fürs Camp'}.</p>${rec ? '<p class="newbest">🏅 Neuer Bestwert!</p>' : ''}`, [{ label: 'Weiter', value: 1 }], { cls: 'clear' });
      }
      await UI.fade(true, 0.35);
      UI.hud('');
      resolve({ stars, max, quit: ctx.quit });
    }
  });

  // ---------- Ausrufe und Bildblitze ----------
  const SHOUT = { scream: ['AAAAH!', 'HILFE!', 'NEIN, NEIN, NEIN!', 'Ich will nach Hause!'], yuck: ['IIIIH!', 'Bäääh!', 'Igitt!', 'Das stinkt!'], ugh: ['Uff!', 'Autsch!', 'Mist!', 'Oh nee …'] };
  Tr.shout = (text, tone = 'red') => {
    const ui = document.getElementById('ui'); if (!ui) return;
    if (UL.settings.shake === false && tone === 'red') tone = 'gold2';
    const old = ui.querySelectorAll('.shout, .flash'); if (tone === 'gold' && ui.querySelector('.shout.red, .shout.green')) return; old.forEach(o => o.remove());   // immer nur ein Ausruf im Bild
    const f = document.createElement('div'); f.className = 'flash ' + tone; ui.appendChild(f); setTimeout(() => f.remove(), 450);
    const s = document.createElement('div'); s.className = 'shout ' + tone; s.textContent = text; s.style.left = UL.portrait() ? '50%' : (42 + Math.random() * 16) + '%'; ui.appendChild(s); setTimeout(() => s.remove(), 1300);
  };

  // ---------- Ekel-Gekrabbel über den Bildschirm (Kakerlaken, Spinnen, Maden) ----------
  // Tr.crawl(n, Arten) lässt Tiere übers Bild krabbeln; günstig: eine 2D-Leinwand, läuft nur solange Tiere da sind
  let cv = null, cx = null, bugs2 = [], raf = 0, lastT = 0;
  const KINDS = ['roach', 'spider', 'maggot', 'roach', 'beetle'];
  function drawBug(g, b, t) {
    const s = b.s, w = Math.sin(t * b.ws + b.ph);
    g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    g.lineCap = 'round';
    if (b.k === 'maggot') {
      g.fillStyle = '#efe0b8'; g.strokeStyle = '#b89c6a'; g.lineWidth = s * 0.06;
      for (let i = 5; i >= 0; i--) { const x = -i * s * 0.22, y = Math.sin(t * 9 + i * 0.9 + b.ph) * s * 0.09; g.beginPath(); g.ellipse(x, y, s * 0.17, s * 0.13, 0, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(s * 0.12, 0, s * 0.04, 0, 7); g.fill();
    } else if (b.k === 'spider') {
      g.strokeStyle = '#140c08'; g.lineWidth = s * 0.06;
      for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const a = (i - 1.5) * 0.45 + w * 0.25 * (i % 2 ? 1 : -1); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * s * 0.45, sd * s * 0.55, Math.cos(a) * s * 0.8, sd * s * (0.55 + Math.abs(Math.sin(a)) * 0.2)); g.stroke(); }
      g.fillStyle = '#1e140e'; g.beginPath(); g.ellipse(-s * 0.18, 0, s * 0.3, s * 0.24, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(s * 0.16, 0, s * 0.15, s * 0.13, 0, 0, 7); g.fill();
      g.fillStyle = '#c0302a'; g.beginPath(); g.arc(s * 0.27, -s * 0.05, s * 0.03, 0, 7); g.arc(s * 0.27, s * 0.05, s * 0.03, 0, 7); g.fill();
    } else {
      const col = b.k === 'beetle' ? '#1d3a1a' : '#5a2e12', hi = b.k === 'beetle' ? '#4a8a3a' : '#9a5a2a';
      g.strokeStyle = '#2a1408'; g.lineWidth = s * 0.045;
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const ph = w * (i % 2 ? 1 : -1) * sd * 0.35, x0 = (i - 1) * s * 0.18; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + s * 0.12 + ph * s * 0.3, sd * s * 0.3); g.lineTo(x0 - s * 0.05 + ph * s * 0.4, sd * s * 0.46); g.stroke(); }
      g.beginPath(); g.moveTo(s * 0.35, -s * 0.05); g.quadraticCurveTo(s * 0.7, -s * 0.3 + w * s * 0.05, s * 0.9, -s * 0.25); g.moveTo(s * 0.35, s * 0.05); g.quadraticCurveTo(s * 0.7, s * 0.3 - w * s * 0.05, s * 0.9, s * 0.25); g.stroke();
      const gr = g.createLinearGradient(0, -s * 0.2, 0, s * 0.2); gr.addColorStop(0, hi); gr.addColorStop(1, col);
      g.fillStyle = gr; g.beginPath(); g.ellipse(-s * 0.05, 0, s * 0.36, s * 0.2, 0, 0, 7); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(s * 0.32, 0, s * 0.1, s * 0.12, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(-s * 0.38, 0); g.lineTo(s * 0.22, 0); g.stroke();
    }
    g.restore();
  }
  function crawlLoop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    const W = cv.width, H = cv.height, t = now / 1000;
    cx.clearRect(0, 0, W, H);
    for (let i = bugs2.length - 1; i >= 0; i--) {
      const b = bugs2[i]; b.life -= dt;
      b.turn += (Math.random() - 0.5) * 6 * dt; b.turn *= 0.96; b.a += b.turn * dt;
      if (b.stop > 0) b.stop -= dt; else { b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt; if (Math.random() < dt * 0.4) b.stop = Math.random() * 0.5; }
      const out = b.x < -b.s * 2 || b.y < -b.s * 2 || b.x > W + b.s * 2 || b.y > H + b.s * 2;
      if (out && b.life < 0) { bugs2.splice(i, 1); continue; }
      if (b.life > 0 && out) { b.a = Math.atan2(H / 2 - b.y, W / 2 - b.x) + (Math.random() - 0.5); }
      drawBug(cx, b, t);
    }
    if (bugs2.length) raf = requestAnimationFrame(crawlLoop); else { raf = 0; cv.hidden = true; }
  }
  Tr.crawl = (n = 4, kinds = KINDS, life = 2.5) => {
    if (UL.settings && UL.settings.noCrawl) return;
    const ui = document.getElementById('ui'); if (!ui) return;
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'crawl'; cx = cv.getContext('2d'); }
    if (cv.parentNode !== ui) ui.appendChild(cv);
    const k = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * k), H = Math.round(innerHeight * k);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.hidden = false;
    const base = Math.min(W, H) * 0.075;
    for (let i = 0; i < n && bugs2.length < 40; i++) {
      const side = Math.floor(Math.random() * 4), x = side === 0 ? -base : side === 1 ? W + base : Math.random() * W, y = side === 2 ? -base : side === 3 ? H + base : Math.random() * H;
      const k2 = UL.pick(kinds) === 'giant' ? 'spider' : UL.pick(kinds), big = kinds[0] === 'giant' ? 5.5 : 1;
      bugs2.push({ k: k2, x, y, a: Math.atan2(H * (0.3 + Math.random() * 0.4) - y, W * (0.2 + Math.random() * 0.6) - x), turn: 0, v: (big > 1 ? 0.55 : 1) * base * (k2 === 'maggot' ? 0.8 : k2 === 'spider' ? 4 : 3) * (0.7 + Math.random() * 0.6), s: big * base * (k2 === 'spider' ? 1.3 : k2 === 'maggot' ? 0.9 : 1) * (0.7 + Math.random() * 0.6), ws: big > 1 ? 9 : k2 === 'spider' ? 22 : 30, big, ph: Math.random() * 6, stop: 0, life: life * (0.6 + Math.random() * 0.8) });
    }
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(crawlLoop); }
  };
  Tr.crawlClear = () => { bugs2.length = 0; if (cv) { cx.clearRect(0, 0, cv.width, cv.height); cv.hidden = true; } };

  // ---------- Plagen und Hilfen, die Zuschauer (TikTok-Modus) in eine laufende Prüfung schicken ----------
  Tr.chaos = (kind, user = '', k = 1) => {
    const ctx = Tr.current; if (!ctx || !ctx.running) return false; const impl = Tr.impl[ctx.id], st = ctx.stage, nerv = v => { for (const m of ['ekel', 'panic']) if (typeof ctx[m] === 'number' && !(m === 'panic' && ctx[m] > 1)) ctx[m] = UL.clamp(ctx[m] + v, 0, 0.97); };
    if (impl.chaos && impl.chaos(ctx, kind)) { return true; }
    const q = new T.Vector3().setFromMatrixPosition(ctx.player.root.matrixWorld); if (!ctx.player.root.visible) { ctx.cam.getWorldDirection(q); q.multiplyScalar(1.4).add(ctx.cam.position); q.y -= 0.9; }
    if (kind === 'schleim') { st.parts.burst(q.x, q.y + 2.6, q.z, 90, 1.1, -1, [0x6fdc3a, 0x9aff6a, 0x4aa020]); Tr.slime(); UL.Audio.sfx('slime'); UL.Audio.sfx('yuck'); nerv(0.18); }
    else if (kind === 'kakerlaken') { Tr.crawl(16, ['roach', 'roach', 'beetle', 'maggot'], 4); st.parts.burst(q.x, q.y + 2.4, q.z, 60, 1.2, -0.6, [0x2a1408, 0x4a2410]); UL.Audio.sfx('scream'); nerv(0.22); }
    else if (kind === 'spinne') { Tr.crawl(1, ['giant'], 5); UL.Audio.sfx('scream'); R.shake = 0.7; nerv(0.25); }
    else if (kind === 'sturm') { let t = 4; const d = Math.random() < 0.5 ? -1 : 1; UL.Audio.sfx('wave'); const f = dt => { t -= dt; R.shake = Math.max(R.shake, 0.35); if (ctx.running) { if (typeof ctx.wind === 'number') ctx.wind = d * 0.8; ctx.gust = d * 0.35; } if (t <= 0) { ctx.gust = 0; const i = st.updaters.indexOf(f); if (i >= 0) st.updaters.splice(i, 1); } }; st.updaters.push(f); }
    else if (kind === 'dunkel') { if (ctx._dark) return false; const d = ctx._dark = document.createElement('div'); d.className = 'tint darkness'; document.getElementById('ui').prepend(d); UL.Audio.sfx('gasp'); UL.after(6, () => { d.remove(); ctx._dark = null; }); }
    else if (kind === 'zeitweg') { if (!ctx.time) return false; ctx.time = Math.max(5, ctx.time - 8); UL.Audio.sfx('bad'); }
    else if (kind === 'zeit') { if (!ctx.time) return false; ctx.time += 10; UL.Audio.sfx('ok'); }
    else if (kind === 'ruhe') { nerv(-0.35 * k); if (typeof ctx.air === 'number') ctx.air = Math.min(1, ctx.air + 0.3 * k); if (typeof ctx.kraft === 'number') ctx.kraft = Math.min(1, ctx.kraft + 0.3 * k); }
    else if (kind === 'stern') { if (ctx.stars >= ctx.max) return false; ctx.addStar(q.setY(q.y + 1.8)); }
    else return false;
    return true;
  };
  // Schleim läuft übers Bild
  Tr.slime = () => { const ui = document.getElementById('ui'), d = document.createElement('div'); d.className = 'slimefx'; for (let i = 0; i < 9; i++) { const s = document.createElement('i'); s.style.cssText = `left:${i * 11.5 + Math.random() * 5 - 3}%;width:${9 + Math.random() * 9}%;height:${30 + Math.random() * 55}%;animation-delay:${(Math.random() * 0.5).toFixed(2)}s`; d.appendChild(s); } ui.prepend(d); setTimeout(() => d.remove(), 4200); };

  // ---------- Bausteine für mehrere Prüfungen ----------
  // Verfolgerkamera hinter einer Figur
  Tr.follow = (cam, fig, { dist = 5, h = 2.6, look = 1.2, yaw = null, k = 6 } = {}, dt = 0.016) => {
    const ry = yaw == null ? fig.root.rotation.y : yaw;
    const want = new T.Vector3(fig.root.position.x - Math.sin(ry) * dist, fig.root.position.y + h, fig.root.position.z - Math.cos(ry) * dist);
    cam.position.lerp(want, 1 - Math.exp(-k * dt));
    cam.lookAt(fig.root.position.x, fig.root.position.y + look, fig.root.position.z);
  };
  // Kakerlake: gegliederter Körper, Flügeldecken, sechs Beine, Fühler – ein Netz mit Eckenfarben (r128: von Hand zusammengefügt)
  let rG = null;
  function roachGeo() {
    if (rG) return rG; const P = [], N = [], C = [], X = [];
    const add = (geo, c, M) => { geo.applyMatrix4(M); const p = geo.attributes.position, nn = geo.attributes.normal, o = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(nn.getX(i), nn.getY(i), nn.getZ(i)); C.push(c, c * 0.94, c * 0.86); } const ix = geo.index; for (let i = 0; i < ix.count; i++) X.push(ix.getX(i) + o); };
    const M = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
    add(new T.SphereGeometry(0.5, 9, 6), 1.5, M(0, 0.05, -0.12, 0.74, 0.34, 1.2)); for (const s of [-1, 1]) add(new T.SphereGeometry(0.5, 7, 5), 2.4, M(s * 0.12, 0.1, -0.2, 0.5, 0.3, 1.12, 0, s * 0.06)); add(new T.SphereGeometry(0.5, 8, 5), 1.9, M(0, 0.08, 0.36, 0.62, 0.34, 0.42)); add(new T.SphereGeometry(0.5, 7, 5), 0.9, M(0, 0.02, 0.6, 0.32, 0.26, 0.26));
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.6; add(new T.BoxGeometry(1, 1, 1), 1.7, M(s * 0.48, -0.03, 0.26 - i * 0.26, 0.42, 0.035, 0.05, 0, a * s, s * 0.35)); add(new T.BoxGeometry(1, 1, 1), 1.3, M(s * 0.76, -0.08, 0.26 - i * 0.26 - a * 0.26, 0.3, 0.025, 0.03, 0, a * s * 1.3, -s * 0.45)); } add(new T.BoxGeometry(1, 1, 1), 1.6, M(s * 0.24, 0.1, 0.98, 0.016, 0.016, 0.72, -0.12, s * 0.42)); }
    rG = new T.BufferGeometry(); rG.setAttribute('position', new T.Float32BufferAttribute(P, 3)); rG.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); rG.setAttribute('color', new T.Float32BufferAttribute(C, 3)); rG.setIndex(X); rG.userData.keep = true; return rG;
  }
  // Krabbeltiere (instanziert): Käfer/Kakerlaken als kleine Körper
  Tr.bugs = (scene, n, color = 0x3a2210) => {
    const g = roachGeo();
    const m = new T.InstancedMesh(g, new T.MeshPhongMaterial({ color: R.lin(color), vertexColors: true, shininess: 70, specular: 0x554433 }), n); m.castShadow = false; m.frustumCulled = false;
    scene.add(m);
    const list = []; for (let i = 0; i < n; i++) list.push({ x: 0, y: 0, z: 0, r: 0, s: 0.05, vx: 0, vz: 0 });
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), P = new T.Vector3();
    return {
      mesh: m, list,
      sync() { list.forEach((b, i) => { E.set(0, b.r, 0); Q.setFromEuler(E); S.setScalar(b.s); P.set(b.x, b.y, b.z); M.compose(P, Q, S); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; }
    };
  };
  // Beschriftung „Prüfungs-Schild“ im Dschungel oder Studio
  Tr.sign = (ctx, x, z, ry = 0) => {
    const s = R.sign([ctx.def.icon + ' ' + ctx.def.name.toUpperCase(), UL.D.SHOW.trial], 3.4, 1.1, { bg: ctx.theme === 'studio' ? '#141824' : '#5a3a1e', w: 640, h: 200, font: '900 54px system-ui' });
    s.position.set(x, 2.6, z); s.rotation.y = ry; ctx.scene.add(s);
    if (ctx.theme !== 'studio') for (const sx of [-1.5, 1.5]) { const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 3, 6), R.mat(0x5a3a1e)); p.position.set(x + Math.cos(ry) * sx, 1.5, z - Math.sin(ry) * sx); ctx.scene.add(p); }
    return s;
  };
})();
