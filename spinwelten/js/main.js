/* Wolkenpiraten – Hauptprogramm: Start, Ansichten (Menü, Schatzwalze, Dorf, Atlas, Ziel, Besuch, Minispiel), HUD, Eingabe, Speichern.
 * Grafik: 2D-Illustration (js/art/*) statt 3D – schärfer, runder, sparsamer. Spiellogik (js/game/*) und Spielstände bleiben unverändert. */
(function (SW) {
  'use strict';
  const L = (de, en) => SW.L(de, en), tx = o => SW.tx(o), F = n => SW.fmt(n);
  const UI = SW.UI, h = UI.h, btn = UI.btn;
  const A = SW.App = { view: 'boot', mult: 1, auto: false, autoN: 0, spinning: false, prev: 'machine', tut: SW.Tutorial };
  const $ = id => document.getElementById(id);
  const IC = (n, s) => h('img', { cls: 'ic', src: SW.Pets.icon(n, s || 64), alt: '', draggable: 'false' });
  // Qualitätsstufen: Auflösung, Effektmenge, Bildrate im Ruhezustand
  const QUAL = { low: { dpr: 1, fx: 0.45, idle: 50 }, medium: { dpr: 1.6, fx: 0.8, idle: 33 }, high: { dpr: 2.5, fx: 1, idle: 16 } };
  function guess() { const n = navigator, mem = n.deviceMemory || 4, cores = n.hardwareConcurrency || 4; return mem <= 2 || cores <= 2 ? 'low' : mem <= 4 ? 'medium' : 'high'; }
  function applyQ(set) { const lv = set === 'auto' || !QUAL[set] ? guess() : set, q = QUAL[lv]; SW.Paint.maxDpr = q.dpr; SW.Paint.fxScale = q.fx; SW.Paint.idleMs = q.idle; A.r = { level: lv, scale: 1, info: () => ({ calls: 0, tris: 0, tex: 0 }) }; }

  // ---------- Start ----------
  function boot() {
    const B = window.SW_BOOT;
    try {
      A.set = SW.Save.loadSettings();
      const lang = A.set.lang || (/^en\b/i.test(navigator.language || '') ? 'en' : 'de'); SW.setLang(lang);
      document.body.classList.toggle('reduced', !!A.set.reducedMotion);
      applyQ(A.set.quality);
      SW.Input.init(A.set);
      B.step(L('Inseln werden gemalt …', 'Painting islands …'));
      A.island = new SW.Scene($('gl'));
      A.g = SW.newGame(SW.Save.load());
      wire();
      buildUI();
      loadOwn();
      A.island.onFrame = frame;
      const re = () => { A.island.resize(); layout(); A.machine.redraw(); };
      addEventListener('resize', re);
      addEventListener('orientationchange', () => setTimeout(re, 250));
      document.addEventListener('visibilitychange', () => { if (document.hidden) A.save(true); else { A.g.tick(); hud(); } });
      addEventListener('pagehide', () => A.save(true));
      setInterval(() => { A.g.tick(); hud(); }, 1000);
      setInterval(() => A.save(), 15000);
      SW.Audio.setVol('sfx', A.set.sfx); SW.Audio.setVol('music', A.set.music);
      const unlock = () => { if (SW.Audio.init()) { SW.Audio.setVol('sfx', A.set.sfx); SW.Audio.setVol('music', A.set.music); SW.Audio.music(A.g.world().music); } };
      addEventListener('pointerdown', unlock, { once: true }); addEventListener('keydown', unlock, { once: true });
      SW.Input.onPad = (on, id) => UI.toast(on ? '🎮 ' + L('Controller verbunden', 'Controller connected') + (id ? ' · ' + String(id).slice(0, 28) : '') : '🎮 ' + L('Controller getrennt', 'Controller disconnected'));
      A.island.start();
      B.finish();
      setTimeout(() => { const b = $('boot'); b.classList.add('out'); setTimeout(() => b.remove(), 500); go('menu'); SW.Lobby.fromUrl(); }, 200);
    } catch (e) {
      console.error(e);
      B.fail(L('Das Spiel konnte nicht starten: ', 'The game could not start: ') + (e && e.message));
    }
  }
  function loadOwn() {
    const s = A.g.s, w = A.g.world();
    A.island.load(w, s.stages, s.damaged, { own: true });
    A.ownLoaded = true;
    if (A.machine) A.machine.setPet(SW.COMPANIONS.find(c => c.id === s.active));
    if (SW.Audio.ready) SW.Audio.music(w.music);
  }
  A.kiviImg = () => SW.Pets.url(SW.COMPANIONS[0], 128);
  // ---------- Spiel-Ereignisse ----------
  function wire() {
    const g = A.g;
    g.on('build', o => { if (A.view === 'village' || A.view === 'machine') A.island.setBuilding(o.b, A.g.s.stages[o.b], A.g.s.damaged[o.b], true); SW.Audio.sfx('build'); });
    g.on('repair', o => { A.island.setBuilding(o.b, A.g.s.stages[o.b], false, true); SW.Audio.sfx('build'); });
    g.on('achievement', a => { UI.toast('🏆 ' + tx(a.name) + ' · +🔷 5', 3200); SW.Audio.sfx('level'); });
    g.on('companion', c => { const d = SW.COMPANIONS.find(x => x.id === c.id); UI.toast('✨ ' + L('Neuer Begleiter: ', 'New companion: ') + tx(d.name), 3600); });
    g.on('complevel', c => { const d = SW.COMPANIONS.find(x => x.id === c.id); UI.toast('⭐ ' + tx(d.name) + ' → ' + L('Stufe ', 'level ') + c.lvl); });
    g.on('eventTier', e => UI.toast('🎯 ' + L('Event-Stufe erreicht: ', 'Event tier reached: ') + UI.rwText(e.rw), 3200));
    g.on('eventNew', () => UI.toast('🎪 ' + L('Neues Event: ', 'New event: ') + tx(SW.Clock.eventAt(g.now()).def.name), 3600));
    g.on('album', a => UI.toast('📖 ' + L('Album komplett! ', 'Album complete! ') + UI.rwText(a.rew), 3600));
    g.on('newday', () => { if (A.view !== 'menu') dailyPrompt(); });
    g.on('botEvents', evs => {
      const mine = evs.filter(e => e && e.by && (e.kind === 'attack' || e.kind === 'raid'));
      mine.slice(0, 3).forEach(e => {
        const bot = SW.BOTS.find(b => b.id === e.by), n = bot ? bot.name + ' 🤖' : '?';
        if (e.kind === 'raid') UI.toast('🧭 ' + n + L(' hat bei dir gegraben: −🪙 ', ' dug on your island: −🪙 ') + F(e.coins), 3600);
        else if (e.blocked) { UI.toast('🛡️ ' + L('Sturm von ', 'Storm from ') + n + L(' abgewehrt!', ' blocked!'), 3600); SW.Audio.sfx('shield'); }
        else { UI.toast('🌪️ ' + n + L(' hat ein Bauwerk getroffen. Repariere es im Dorf!', ' hit a building. Repair it in the village!'), 4000); SW.Audio.sfx('hit'); }
      });
      if (mine.length && A.ownLoaded && (A.view === 'machine' || A.view === 'village')) { const s = g.s; for (let b = 0; b < 5; b++) A.island.setBuilding(b, s.stages[b], s.damaged[b], false); }
      A.after();
    });
  }
  // nach jeder Aktion: speichern (gebündelt), Anzeigen aktualisieren
  A.after = function () { hud(); builds(); A.saveSoon(); dots(); };
  A.saveSoon = function () { clearTimeout(A._st); A._st = setTimeout(() => A.save(), 800); };
  A.save = function (force) { if (!A.g) return; const r = SW.Save.save(A.g.s, force); if (r === false && !A._saveWarn) { A._saveWarn = true; UI.toast(L('Speichern nicht möglich (Speicher voll oder gesperrt). Exportiere deinen Stand!', 'Saving failed (storage full or blocked). Export your progress!'), 5000); } };
  A.loadState = function (st) { A.save(true); try { SW.Save.saveSlot('Auto', A.g.s); } catch (e) { /* */ } A.g = SW.newGame(SW.Save.sanitize ? SW.Save.sanitize(st) : st); wire(); A.save(true); UI.closeSheet(true); UI.closeDialogs(); loadOwn(); go('machine'); };
  A.exportSave = function () {
    const blob = new Blob([SW.Save.exportJSON(A.g.s)], { type: 'application/json' }), a = h('a', { href: URL.createObjectURL(blob), download: 'spinwelten-spielstand.json' });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  A.setSetting = function (k, v) {
    A.set[k] = v; SW.Save.saveSettings(A.set);
    if (k === 'sfx' || k === 'music') { SW.Audio.setVol(k, v); if (k === 'music' && v > 0 && SW.Audio.ready) SW.Audio.music(A.g.world().music); }
    if (k === 'reducedMotion') document.body.classList.toggle('reduced', !!v);
  };
  A.saveControls = function () { A.set.keymap = SW.Input.keys; A.set.padmap = SW.Input.pad; SW.Save.saveSettings(A.set); };
  A.applyQuality = function () { applyQ(A.set.quality); A.island.skyImg = null; A.island.body = null; SW.Paint.clearCache(); A.island.resize(); A.island.d = 0; A.island.resize(); A.machine.redraw(); };
  A.fullscreen = function () {
    const d = document, el = d.documentElement;
    try { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
    catch (e) { UI.toast(L('Vollbild wird hier nicht unterstützt.', 'Fullscreen is not supported here.')); }
  };
  A.restartTutorial = function () { SW.Tutorial.restart(); go('machine'); };
  A.newGamePlus = function () { if (A.g.newGamePlus()) { A.after(); A.save(true); loadOwn(); go('machine'); UI.toast('✨ NG+' + A.g.s.ngp); } };
  A.openChest = type => SW.Flows.chest(type);
  A.rebuildUI = function () { const v = A.view; buildUI(); go(v); };

  // ---------- Ansichten ----------
  const SCENE_MODE = { menu: 'menu', machine: 'backdrop', village: 'village', visit: 'village', target: 'village', atlas: 'backdrop' };
  function go(v) {
    const prevView = A.view; A.view = v;
    SW.Flows.closePick();
    if (prevView === 'target' && v !== 'target') { SW.Flows.cleanRaid(); SW.Flows.mode = null; }
    if ((prevView === 'target' || prevView === 'visit') && v !== prevView) loadOwn();
    const ui = $('ui'); ui.dataset.view = v;
    $('menu').classList.toggle('hidden', v !== 'menu');
    $('atlas').classList.toggle('hidden', v !== 'atlas');
    if (v !== 'machine') winClear();
    document.querySelectorAll('#nav .tab').forEach(t => t.classList.toggle('on', t.dataset.tab === v || (v === 'visit' && t.dataset.tab === 'atlas')));
    A.island.paused = v === 'atlas';
    if (A.island.mode !== SCENE_MODE[v] || v === 'village') { A.island.setMode(SCENE_MODE[v]); A.island.resetView(); }
    if (v === 'atlas') SW.Atlas.render();
    layout(); hud(); builds(); dots();
    if (v === 'village' || v === 'machine') { A.prev = v; if (SW.Tutorial) SW.Tutorial.after('view:' + v); }
    if (v === 'machine' || v === 'village') setTimeout(() => continuePending(), 300);
    UI.refocus();
  }
  A.go = go;
  A.showTarget = function (v) {
    A.island.load(SW.WORLDS[v.island - 1], v.stages, v.damaged, { target: true }); A.ownLoaded = false;
    go('target');
    const n = $('isleName'); n.innerHTML = ''; n.appendChild(h('img', { cls: 'av', src: SW.Symbols.avatar(v.look, 64), alt: '' })); n.appendChild(h('div', null, [h('b', null, v.name + ' 🤖'), h('small', null, tx(SW.WORLDS[v.island - 1].name) + ' · 🪙 ' + F(v.coins || 0))]));
  };
  // Begleiter-Bühne gibt es nicht mehr als eigene Szene – Porträts stehen direkt im Fenster
  A.showStage = function () {}; A.hideStage = function () {};
  A.travel = function (from, to, cb) { SW.Flows.voyage(from, to, () => { loadOwn(); go('village'); if (cb) cb(); }); };
  function continuePending() {
    const p = A.g.s.pending; if (!p || A.spinning || UI.hasDialog() || UI.sheetOpen() || A.view === 'target') return;
    if (p.kind === 'attack') SW.Flows.attack(); else if (p.kind === 'raid') SW.Flows.raid();
  }
  function dailyPrompt() {
    const g = A.g; if (g.s.daily.bonus || !g.s.tutorial.done || UI.hasDialog()) return;
    SW.Flows.wheel();
  }
  A.dailyPrompt = dailyPrompt;

  // ---------- Oberfläche ----------
  function sideBtn(id, icon, label, fn, cls) { const b = h('button', { cls: 'side ' + (cls || ''), id, type: 'button', 'aria-label': label }, [typeof icon === 'string' ? h('span', { cls: 'em' }, icon) : icon, h('small', null, label), h('span', { cls: 'dot hidden' })]); b.addEventListener('click', e => { e.stopPropagation(); SW.Audio.sfx('click'); fn(); }); return b; }
  function buildUI() {
    const ui = $('ui'); ui.innerHTML = '';
    const g = A.g;
    // Titelbild
    const menu = h('div', { id: 'menu', cls: 'hidden' }, [
      h('div', { cls: 'logo' }, [h('div', { cls: 'l1' }, 'Wolken'), h('div', { cls: 'l2' }, 'piraten'), h('div', { cls: 'tag' }, L('Drehen · Bauen · Stürmen · Schätze kapern', 'Spin · Build · Storm · Loot treasure'))]),
      h('div', { cls: 'mgrid' }, [
        btn([h('b', null, g.s.stats.spins ? L('Weiterspielen', 'Continue') : L('Abenteuer starten', 'Start adventure')), h('small', null, L('Insel ', 'Island ') + g.s.island + ' · ' + tx(g.world().name))], () => startGame(), 'gold big', { id: 'mPlay' }),
        h('div', { cls: 'mrow' }, [
          btn('🌐 ' + L('Online & Handys', 'Online & phones'), () => SW.Lobby.open(), 'jade'),
          btn('🗺️ ' + L('Weltkarte', 'World map'), () => go('atlas'))]),
        h('div', { cls: 'mrow small' }, [
          btn('🃏', () => SW.Panels.collection(), 'round', { 'aria-label': L('Sammlung', 'Collection'), title: L('Sammlung', 'Collection') }),
          btn('🐾', () => SW.Panels.companions(), 'round', { 'aria-label': L('Begleiter', 'Companions'), title: L('Begleiter', 'Companions') }),
          btn('🏆', () => SW.Panels.achievements(), 'round', { 'aria-label': L('Erfolge', 'Achievements'), title: L('Erfolge', 'Achievements') }),
          btn('📖', () => SW.Panels.guide(), 'round', { 'aria-label': L('Anleitung', 'How to play'), title: L('Anleitung', 'How to play') }),
          btn('👤', () => SW.Panels.profile(), 'round', { 'aria-label': L('Profil & Google-Spielstand', 'Profile & Google save'), title: L('Profil', 'Profile') }),
          btn('⚙️', () => SW.Panels.settings(), 'round', { 'aria-label': L('Einstellungen', 'Settings'), title: L('Einstellungen', 'Settings') }),
          btn('🎮', () => { location.href = '../'; }, 'round ghost', { 'aria-label': 'Easygames', title: 'Easygames' })])]),
      h('div', { cls: 'foot' }, L('Ohne Echtgeld · ohne Werbung · eigene Welt', 'No real money · no ads · original world'))]);
    // Kopfzeile
    const hudEl = h('div', { id: 'hud' }, [
      h('button', { cls: 'avatar', id: 'hAv', type: 'button', 'aria-label': L('Profil', 'Profile'), onclick: () => SW.Panels.profile() }, [h('img', { id: 'hAvImg', alt: '' }), h('span', { cls: 'lvl', id: 'hLvl' }, '1')]),
      h('div', { cls: 'pill coin', id: 'hudCoins', title: L('Münzen', 'Coins') }, [IC('coin'), h('b', { id: 'vCoins' }, '0')]),
      h('div', { cls: 'pill gem', title: L('Relikte', 'Relics') }, [IC('relic'), h('b', { id: 'vRelics' }, '0')]),
      h('div', { cls: 'shields', id: 'hudShield', title: L('Schutzschilde', 'Shields') }, [h('span', { id: 'vShieldDots' }), h('b', { id: 'vShields' }, '0')]),
      h('button', { cls: 'hbtn', id: 'hMenu', 'aria-label': L('Menü', 'Menu'), type: 'button', onclick: () => pauseMenu() }, '☰')]);
    // Event-Leiste
    const marq = h('button', { id: 'marq', type: 'button', 'aria-label': 'Event', onclick: () => SW.Panels.quests('e') }, [
      h('span', { cls: 'mqic', id: 'mqIc' }, '🎪'), h('span', { cls: 'mqtx' }, [h('small', { id: 'mqSub' }, ''), h('span', { cls: 'mqbar' }, [h('i', { id: 'mqFill' }), h('b', { id: 'mqTx' }, '')])]), h('span', { cls: 'mqrw', id: 'mqRw' }, '🎁')]);
    // Seitenknöpfe über der Insel
    const sideL = h('div', { cls: 'sidecol l', id: 'sideL' }, [
      sideBtn('sQuest', '📜', L('Aufgaben', 'Quests'), () => SW.Panels.quests()),
      sideBtn('sWheel', h('span', { cls: 'em wheelic' }, '🎡'), L('Tagesrad', 'Daily wheel'), () => SW.Flows.wheel(true)),
      sideBtn('sGames', '🎲', L('Minispiele', 'Minigames'), () => SW.Panels.minigames())]);
    const sideR = h('div', { cls: 'sidecol r', id: 'sideR' }, [
      sideBtn('sChest', h('img', { cls: 'em', src: SW.Pets.chestUrl('gold', 72), alt: '' }), L('Truhen', 'Chests'), () => SW.Panels.collection('chests')),
      sideBtn('sPets', h('img', { cls: 'em', id: 'sPetImg', alt: '' }), L('Begleiter', 'Pets'), () => SW.Panels.companions()),
      sideBtn('sOnline', '🌐', L('Online', 'Online'), () => SW.Lobby.open(), 'jade')]);
    const name = h('div', { id: 'isleName' });
    // Schatzwalze mit Bedienleiste
    const mwrap = h('div', { id: 'mwrap' });
    A.machine = new SW.Machine(mwrap);
    const ctl = h('div', { cls: 'mctl' }, [
      btn([h('small', null, L('Einsatz', 'Bet')), h('b', { id: 'mLab' }, '×1')], () => cycleMult(1), 'bet', { id: 'multBtn', 'aria-label': L('Multiplikator', 'Multiplier') }),
      btn([h('span', { id: 'spinLab' }, L('DREHEN', 'SPIN')), h('small', { id: 'spinSub' }, '')], () => spinClick(), 'spin', { id: 'spinBtn' }),
      btn([h('small', null, 'Auto'), h('b', { id: 'autoLab' }, '▶▶')], () => toggleAuto(), 'bet auto', { id: 'autoBtn', 'aria-label': L('Auto-Drehen', 'Auto-spin') })]);
    const ebar = h('div', { cls: 'ebar', title: L('Energie', 'Energy') }, [IC('energy'), h('span', { cls: 'track' }, [h('i', { id: 'eFill' }), h('b', { id: 'eTx' }, '')]), h('small', { id: 'eTm' }, '')]);
    mwrap.appendChild(ctl); mwrap.appendChild(ebar);
    const bl = h('div', { id: 'builds' });
    const nav = h('nav', { id: 'nav', cls: 'tabs', role: 'tablist' }, [
      tab('village', '🏰', L('Dorf', 'Village')), tab('cards', '🃏', L('Karten', 'Cards')), tab('machine', '', L('Drehen', 'Spin'), 'big'), tab('atlas', '🗺️', L('Atlas', 'Atlas')), tab('more', '✦', L('Mehr', 'More'))]);
    const atlas = h('div', { id: 'atlas', cls: 'hidden' });
    ui.appendChild(menu); ui.appendChild(atlas); ui.appendChild(name); ui.appendChild(sideL); ui.appendChild(sideR); ui.appendChild(marq); ui.appendChild(mwrap); ui.appendChild(bl); ui.appendChild(hudEl); ui.appendChild(nav);
    holdToAuto($('spinBtn'));
    UI.baseLayer = () => (A.view === 'menu' ? $('menu') : A.view === 'target' && $('tmarks') ? $('tmarks') : $('ui'));
    setupPointer();
  }
  function tab(id, ic, label, cls) {
    const b = h('button', { cls: 'tab ' + (cls || ''), type: 'button', 'data-tab': id, role: 'tab' }, [id === 'machine' ? h('img', { cls: 'tic', src: SW.Symbols.url('sun', 96), alt: '' }) : h('b', null, ic), h('span', null, label), h('span', { cls: 'dot hidden', id: 'dt_' + id })]);
    b.addEventListener('click', () => { SW.Audio.sfx('click'); if (id === 'more') moreMenu(); else if (id === 'cards') SW.Panels.collection(); else go(id); });
    return b;
  }
  // Handy/Tablet: beim Start echtes Vollbild (Browser erlauben das nur nach einem Tipp; die App ist schon randlos)
  A.autoFull = function () {
    if (A.set.autoFull === false || A._fsTried) return; A._fsTried = true;
    const d = document, el = d.documentElement, r = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!r || d.fullscreenElement || d.webkitFullscreenElement || /RicoReWiApp/.test(navigator.userAgent) || !matchMedia('(pointer: coarse)').matches) return;
    try { const p = r.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* nicht möglich */ }
    try { if (screen.orientation && screen.orientation.lock && innerHeight > innerWidth) screen.orientation.lock('portrait').catch(() => {}); } catch (e) { /* egal */ }
  };
  function startGame() {
    A.autoFull();
    go('machine');
    const t = A.g.s.tutorial;
    if (t && !t.done) SW.Tutorial.start(); else dailyPrompt();
  }
  function moreMenu() {
    const items = [
      ['🃏', L('Sammlung', 'Collection'), () => SW.Panels.collection()], ['🐾', L('Begleiter', 'Companions'), () => SW.Panels.companions()],
      ['📜', L('Aufgabenbuch', 'Quest book'), () => SW.Panels.quests()], ['🎲', L('Minispiele', 'Minigames'), () => SW.Panels.minigames()],
      ['🎡', L('Tagesrad', 'Daily wheel'), () => SW.Flows.wheel(true)], ['🏆', L('Erfolge', 'Achievements'), () => SW.Panels.achievements()],
      ['📰', L('Verlauf & Rangliste', 'History & ranking'), () => SW.Panels.history()], ['🌐', L('Online & Handys', 'Online & phones'), () => SW.Lobby.open()],
      ['⚙️', L('Einstellungen', 'Settings'), () => SW.Panels.settings()], ['📖', L('Anleitung', 'How to play'), () => SW.Panels.guide()],
      ['👤', L('Profil', 'Profile'), () => SW.Panels.profile()], ['🏠', L('Titelbild', 'Title screen'), () => go('menu')]];
    UI.sheet(L('Mehr', 'More'), [{ id: 'm', label: '', render: body => { const gr = h('div', { cls: 'tiles' }); items.forEach(([i, t, f]) => gr.appendChild(btn([h('b', null, i), h('span', null, t)], () => { UI.closeSheet(true); f(); }, 'tile'))); body.appendChild(gr); } }], 'm');
  }
  function pauseMenu() {
    if (A.auto) toggleAuto();
    UI.dialog({ title: L('Pause', 'Paused'), buttons: [{ label: L('Weiterspielen', 'Resume'), cls: 'gold' }, { label: L('Einstellungen', 'Settings'), fn: () => SW.Panels.settings() }, { label: L('Vollbild', 'Fullscreen'), fn: () => A.fullscreen() }, { label: L('Titelbild', 'Title screen'), fn: () => go('menu') }] });
  }
  // Bildschirmaufteilung: freie Fläche zwischen Kopfzeile und Walze (bzw. Bauleiste) bekommt die Insel
  function layout() {
    const sc = A.island; if (!sc || !$('hud')) return;
    const W = innerWidth, H = innerHeight, v = A.view, land = W > H * 1.15;
    document.body.classList.toggle('land', land);
    const hb = $('hud').getBoundingClientRect().bottom;
    let r = { x: 0, y: 0, w: W, h: H };
    if (v === 'machine') {
      if (land) { const m = $('mwrap').getBoundingClientRect(); r = { x: 0, y: hb + 4, w: m.left, h: H - hb - 70 }; }
      else { const m = $('mwrap').getBoundingClientRect(), mq = $('marq').getBoundingClientRect(); r = { x: 0, y: mq.bottom, w: W, h: Math.max(80, m.top - mq.bottom + 30) }; }
    } else if (v === 'village' || v === 'visit' || v === 'target') {
      const top = Math.max(hb, $('isleName').getBoundingClientRect().bottom) + 6, bt = v === 'village' ? $('builds').getBoundingClientRect().top : $('nav').getBoundingClientRect().top;
      r = { x: 0, y: top, w: W, h: Math.max(120, (v === 'target' ? H - 20 : bt) - top) };
    } else if (v === 'menu') r = land ? { x: 0, y: H * 0.05, w: W * 0.55, h: H * 0.9 } : { x: 0, y: H * 0.17, w: W, h: H * 0.5 };
    sc.setRect(r);
  }
  A.layout = layout;
  function hud() {
    if (!A.g || !$('vCoins')) return;
    const g = A.g, s = g.s;
    if (!A.cTween) $('vCoins').textContent = F(s.coins);
    const emax = g.energyMax(), nx = g.nextSpinIn(), tm = nx > 0 ? SW.Clock.fmtDur(nx, SW.lang) : '';
    $('eTx').textContent = s.energy + ' / ' + emax; $('eTm').textContent = tm ? '+1 ' + L('in ', 'in ') + tm : L('voll', 'full');
    $('eFill').style.width = Math.min(100, s.energy / emax * 100) + '%';
    $('vRelics').textContent = F(s.relics);
    const ms = g.maxShields(); $('vShields').textContent = s.shields + '/' + ms;
    const dots = $('vShieldDots'); if (dots.childElementCount !== ms || dots.dataset.n !== String(s.shields)) { dots.innerHTML = ''; dots.dataset.n = s.shields; for (let i = 0; i < ms; i++) dots.appendChild(h('i', { cls: i < s.shields ? 'on' : '' })); }
    const pet = SW.COMPANIONS.find(c => c.id === s.active) || SW.COMPANIONS[0];
    if ($('hAvImg').dataset.id !== pet.id) { $('hAvImg').src = SW.Pets.url(pet, 96); $('hAvImg').dataset.id = pet.id; const sp = $('sPetImg'); if (sp) sp.src = SW.Pets.url(pet, 72); }
    $('hLvl').textContent = s.island;
    const ev = SW.Clock.eventAt(g.now()); marquee(ev);
    const mlist = g.mults(); if (!mlist.includes(A.mult)) A.mult = 1;
    $('mLab').textContent = '×' + A.mult;
    $('multBtn').classList.toggle('hot', A.mult > 1);
    $('spinLab').textContent = A.auto ? L('STOPP', 'STOP') : L('DREHEN', 'SPIN');
    $('spinSub').textContent = A.auto ? 'Auto ' + (A.set.autoSpinMax ? (A.set.autoSpinMax - A.autoN) : '∞') : (s.pending ? (s.pending.kind === 'attack' ? L('Sturm wartet', 'Storm waiting') : L('Schatzsuche wartet', 'Treasure hunt waiting')) : L('Halten = Auto', 'Hold = auto'));
    $('spinBtn').classList.toggle('auto', A.auto); $('autoBtn').classList.toggle('on', A.auto);
    const n = $('isleName');
    if (A.view === 'machine' || A.view === 'village') { const w = g.world(); n.innerHTML = ''; n.appendChild(h('div', null, [h('b', null, w.n + '. ' + tx(w.name)), h('small', null, L('Kapitel ', 'Chapter ') + (g.chapter() + 1) + ' · ' + g.stepsDone() + '/25 ' + L('Ausbauten', 'upgrades') + (s.ngp ? ' · NG+' + s.ngp : ''))])); n.appendChild(h('span', { cls: 'prog' }, [h('i', { style: 'width:' + (g.stepsDone() / 25 * 100) + '%' })])); }
    if (s.clockWarn) { s.clockWarn = false; UI.toast(L('Die Geräteuhr wurde zurückgestellt – Energie zählt ab jetzt neu.', 'The device clock went backwards – energy counts again from now.'), 4000); }
  }
  A.hud = hud;
  function dots() {
    if (!$('nav')) return;
    const g = A.g, s = g.s, ready = g.activeQuests().some(a => a.ready) || g.dailyGoals().some(x => !x.done && x.v >= x.g.n);
    $('sQuest').querySelector('.dot').classList.toggle('hidden', !ready);
    $('sWheel').classList.toggle('ready', !s.daily.bonus && s.tutorial.done); $('sWheel').querySelector('.dot').classList.toggle('hidden', !!s.daily.bonus);
    const chests = Object.values(s.chests).reduce((a, b) => a + b, 0); $('sChest').querySelector('.dot').classList.toggle('hidden', !chests); $('sChest').querySelector('.dot').textContent = chests || '';
    const canBuild = [0, 1, 2, 3, 4].some(b => (s.damaged[b] ? g.repairCostOf(b) : s.stages[b] < 5 ? g.buildCost(b) : Infinity) <= s.coins);
    $('dt_village').classList.toggle('hidden', !canBuild);
  }
  function builds() {
    const el = $('builds'); if (!el || A.view !== 'village') return;
    const g = A.g, s = g.s, w = g.world(); el.innerHTML = '';
    w.buildings.forEach((b, i) => {
      const st = s.stages[i], dmg = s.damaged[i], max = st >= 5 && !dmg, cost = dmg ? g.repairCostOf(i) : max ? 0 : g.buildCost(i), poor = !max && cost > s.coins;
      const th = SW.Buildings.thumb(w, i, max ? 5 : dmg ? st : st + 1, false, 120);
      const card = h('button', { cls: 'bcard' + (dmg ? ' dmg' : '') + (max ? ' max' : '') + (poor ? ' poor' : '') + (!poor && !max ? ' can' : ''), type: 'button', 'aria-label': tx(b.name) + ' · ' + (max ? L('fertig', 'done') : F(cost)) }, [
        h('span', { cls: 'th' }, [h('img', { src: th.toDataURL(), alt: '' }), dmg ? h('i', { cls: 'tag' }, '🔧') : null]),
        h('div', { cls: 'nm' }, tx(b.name)),
        h('div', { cls: 'st' }, [0, 1, 2, 3, 4].map(k => h('i', { cls: k < st ? 'on' : '' }))),
        h('div', { cls: 'cost' }, max ? '✓ ' + L('Fertig', 'Done') : [IC('coin', 32), F(cost)])]);
      card.addEventListener('click', () => buildTap(i)); card.addEventListener('focus', () => A.island.focus(i));
      el.appendChild(card);
    });
    if (g.islandComplete() && A.view === 'village' && !A._doneT) A._doneT = setTimeout(() => { A._doneT = 0; if (A.view === 'village' && A.g.islandComplete() && !UI.hasDialog()) SW.Flows.islandDone(); }, 900);
  }
  function buildTap(i) {
    const g = A.g, s = g.s;
    if (A.view !== 'village') { go('village'); return; }
    let r; const wasDmg = s.damaged[i];
    if (wasDmg) r = g.repair(i); else if (s.stages[i] >= 5) { A.island.focus(i); UI.toast(tx(g.world().buildings[i].desc || g.world().buildings[i].name)); return; } else r = g.build(i);
    if (r.error === 'coins') { SW.Audio.sfx('error'); A.island.focus(i); const c = document.querySelectorAll('#builds .bcard')[i]; if (c) { c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); } UI.toast(L('Noch 🪙 ', 'Need 🪙 ') + F(r.cost - s.coins) + L(' – dreh an der Schatzwalze!', ' more – spin the Treasure Reels!')); return; }
    if (r.error) return;
    A.island.focus(i); haptic(18);
    const p = A.island.slotScreen(i, 0.6); A.coinPop && A.coinPop(p.x, p.y, '−' + F(r.cost || 0));
    if (r.bonus) UI.toast('🦫 +🪙 ' + F(r.bonus));
    A.after();
    if (SW.Tutorial) SW.Tutorial.after(wasDmg ? 'repair' : 'build');
  }
  A.coinPop = function (x, y, text, cls) { const e = h('div', { cls: 'cpop ' + (cls || ''), style: 'left:' + x + 'px;top:' + y + 'px' }, text); $('ui').appendChild(e); setTimeout(() => e.remove(), 1200); };

  // ---------- Schatzwalze ----------
  function cycleMult(d) { const ms = A.g.mults(); let i = ms.indexOf(A.mult) + d; if (i >= ms.length) i = 0; if (i < 0) i = ms.length - 1; A.mult = ms[i]; hud(); const b = $('multBtn'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); if (ms.length === 1) UI.toast(L('Höhere Einsätze gibt es nach der ersten Insel.', 'Higher bets unlock after the first island.')); }
  function toggleAuto() { A.auto = !A.auto; A.autoN = 0; hud(); if (A.auto && !A.spinning) doSpin(); }
  // Tippen = ein Spin, gedrückt halten = Auto-Drehen, Tippen während Auto = Stopp
  function spinClick() { if (A._held) { A._held = false; return; } if (A.auto) { A.auto = false; hud(); return; } doSpin(); }
  function holdToAuto(el) {
    const stop = () => clearTimeout(A._holdT);
    el.addEventListener('pointerdown', () => { A._held = false; stop(); A._holdT = setTimeout(() => { if (A.view !== 'machine') return; A._held = true; haptic(25); if (!A.auto) toggleAuto(); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => el.addEventListener(n, stop));
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  function haptic(ms) { if (A.set.haptics !== false && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* egal */ } }
  A.haptic = haptic;
  const RW_IC = rw => rw.chest ? '🎁' : rw.spins ? '⚡' + rw.spins : rw.relics ? '🔷' : '🪙';
  function marquee(ev) {
    const g = A.g, s = g.s, tiers = SW.EVENT_TIERS || [], i = tiers.findIndex(t => s.ev.pts < t.at);
    const prev = i > 0 ? tiers[i - 1].at : 0, nxt = i >= 0 ? tiers[i] : null;
    $('mqIc').textContent = ev.def.icon;
    $('mqFill').style.width = (nxt ? Math.max(0, (s.ev.pts - prev) / (nxt.at - prev)) * 100 : 100) + '%';
    $('mqTx').textContent = nxt ? F(s.ev.pts) + ' / ' + F(nxt.at) : F(s.ev.pts) + ' ✓';
    $('mqRw').textContent = nxt ? RW_IC(nxt.reward) : '✓';
    $('mqSub').textContent = tx(ev.def.name) + ' · ' + SW.Clock.fmtDur(ev.end - g.now(), SW.lang);
  }
  // Gewinnanzeige über den Walzen
  function winClear() { clearTimeout(A._winT); const w = $('winfx'); if (w) w.remove(); }
  function winShow(title, amount, cls, ms, at) {
    winClear(); if (!at && A.view !== 'machine') return;
    const c = at || A.machine.screen();
    const el = h('div', { id: 'winfx', cls: cls || '', style: 'left:' + c.x + 'px;top:' + c.y + 'px', 'aria-live': 'polite' }, [h('div', { cls: 'rays' }), h('div', { cls: 'wt' }, title), amount ? h('div', { cls: 'wa' }, [IC('coin', 64), h('span', null, '+' + F(amount))]) : null]);
    $('ui').appendChild(el);
    if (amount && !A.set.reducedMotion) countUp(el.querySelector('.wa span'), 0, amount, cls === 'big' ? 1300 : 650, '+');
    A._winT = setTimeout(winClear, ms || 1600);
  }
  function countUp(el, a, b, ms, pre, done) {
    const t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 3); el.textContent = (pre || '') + F(Math.round(a + (b - a) * e)); if (u < 1) requestAnimationFrame(step); else if (done) done(); };
    requestAnimationFrame(step);
  }
  // Münzen fliegen zur Münzanzeige, die Anzeige zählt hoch
  function coinFly(n, from, to, at) {
    const pill = $('hudCoins'), ic = pill.querySelector('.ic').getBoundingClientRect(), tx0 = ic.left + ic.width / 2, ty0 = ic.top + ic.height / 2;
    A.cTween = true; let last = 0;
    countUp($('vCoins'), from, to, A.set.reducedMotion ? 10 : 1200, '', () => { A.cTween = false; hud(); });
    if (A.set.reducedMotion) return;
    const c0 = at || A.machine.screen(), src = SW.Pets.icon('coin', 48);
    n = Math.round(n * (SW.Paint.fxScale || 1));
    for (let i = 0; i < n; i++) {
      const c = h('img', { cls: 'fcoin', src, alt: '', style: 'left:' + c0.x + 'px;top:' + c0.y + 'px' }); $('ui').appendChild(c);
      const a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 110, mx = Math.cos(a) * r, my = Math.sin(a) * r * 0.7 - 40;
      const an = c.animate([{ transform: 'translate(-50%,-50%) translate(0,0) scale(.3) rotate(0deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) translate(' + mx + 'px,' + my + 'px) scale(1.2) rotate(180deg)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-50%) translate(' + (tx0 - c0.x) + 'px,' + (ty0 - c0.y) + 'px) scale(.5) rotate(360deg)', opacity: 0.9 }],
        { duration: 750 + Math.random() * 350, delay: i * 28, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' });
      an.onfinish = () => { c.remove(); pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); const now = performance.now(); if (now - last > 70) { last = now; SW.Audio.sfx('tick'); } };
    }
  }
  A.winShow = winShow; A.winClear = winClear; A.coinFly = coinFly; A.countUp = countUp;
  function doSpin() {
    if (A.view !== 'machine') { go('machine'); return; }
    if (A.spinning) { A.machine.finishNow(); return; }
    const g = A.g, res = g.spin(A.mult);
    if (res.error) {
      A.auto = false; hud();
      if (res.error === 'pending') continuePending();
      else if (res.error === 'energy') { SW.Audio.sfx('error'); const e = document.querySelector('#mwrap .ebar'); e.classList.remove('nope'); void e.offsetWidth; e.classList.add('nope'); UI.toast(L('Keine Energie. Nächster Spin in ', 'No energy. Next spin in ') + SW.Clock.fmtDur(g.nextSpinIn(), SW.lang) + (A.mult > 1 ? L(' – oder Einsatz senken.', ' – or lower the bet.') : ''), 3200); if (!g.s.daily.bonus) dailyPrompt(); }
      return;
    }
    A.spinning = true; A.autoN++; winClear(); hud(); A.saveSoon();
    const sb = $('spinBtn'); sb.classList.remove('press'); void sb.offsetWidth; sb.classList.add('press');
    SW.Audio.sfx('spin'); haptic(12); A.machine.react('spin');
    const sp = (A.set.speed || 1) * (A.auto ? 1.35 : 1);
    A.machine.spin(res.ids, { speed: sp, skip: !!A.set.skip, onStop: () => { SW.Audio.sfx('stop'); haptic(8); }, onTease: () => { SW.Audio.sfx('tease'); A.machine.react('tease'); }, onDone: () => afterSpin(res) });
  }
  function afterSpin(res) {
    A.spinning = false;
    const g = A.g, r = res.reward || {}, sym = SW.REELS.SYMBOLS.find(s => s.id === res.sym), col = sym ? sym.col : '#ffd98a';
    const mask = res.rule === 'three' ? [true, true, true] : res.rule === 'two' ? res.ids.map(id => id === res.sym) : null;
    const big = !!(res.big || res.jackpot), name = sym ? tx(sym.name) : '';
    if (mask) A.machine.win(col, big, mask);
    A.machine.react(big || res.pending ? 'big' : r.coins || r.spins || res.extra.chest || res.extra.shieldAdded ? 'win' : 'none');
    if (res.pending) { winShow(res.pending.kind === 'attack' ? L('STURM!', 'STORM!') : L('SCHATZSUCHE!', 'TREASURE HUNT!'), 0, 'act ' + res.pending.kind, 1400); A.island.shake = 0.4; SW.Audio.sfx(res.pending.kind === 'attack' ? 'attack' : 'win'); haptic(40); }
    else if (r.coins) { winShow(res.jackpot ? L('JACKPOT!', 'JACKPOT!') : big ? L('MEGA-GEWINN!', 'MEGA WIN!') : (res.rule === 'three' ? '3× ' : '2× ') + name, r.coins, big ? 'big' : '', big ? 2600 : 1500); SW.Audio.sfx(big ? 'big' : 'win'); if (big) { haptic([40, 40, 80]); confetti(); } }
    else if (r.spins) { winShow('+' + r.spins + ' ' + L('Energie', 'energy'), 0, 'energy', 1400); SW.Audio.sfx('win'); }
    else if (res.extra.shieldAdded) { winShow(L('Schutzschild!', 'Shield!'), 0, 'shield', 1400); SW.Audio.sfx('shield'); }
    else if (res.extra.chest) { winShow(L('Truhe!', 'Chest!'), 0, 'chest', 1200); SW.Audio.sfx('chest'); }
    if (r.coins) coinFly(big ? 30 : Math.min(18, 8 + res.m), g.s.coins - r.coins - (res.extra.shieldOverflow || 0), g.s.coins);
    if (r.spins && (r.coins || res.pending)) UI.toast('⚡ +' + r.spins);
    if (res.extra.shieldAdded && (r.coins || r.spins)) UI.toast('🛡️ ' + L('Schutzschild erhalten!', 'Shield gained!'));
    if (res.extra.shieldOverflow) UI.toast('🛡️ ' + L('Schilde voll – stattdessen 🪙 ', 'Shields full – instead 🪙 ') + F(res.extra.shieldOverflow));
    if (res.extra.relics) UI.toast('🔷 +' + res.extra.relics);
    A.after();
    if (SW.Tutorial) SW.Tutorial.after('spinDone');
    if (res.pending) { A.auto = false; hud(); setTimeout(() => continuePending(), A.set.skip ? 300 : 1400); return; }
    if (res.extra.chest) {
      A.auto = false; hud();
      const tut = SW.Tutorial.active() && SW.Tutorial.step() && SW.Tutorial.step().id === 'chest';
      setTimeout(() => UI.dialog({ title: tx(SW.CHESTS[res.extra.chest].name), img: SW.Pets.chestUrl(res.extra.chest, 160), text: res.extra.found ? L('Plumi hat eine Truhe gefunden!', 'Plumi found a chest!') : L('Eine Truhe voller Sammelkarten!', 'A chest full of collectible cards!'), noClose: tut,
        buttons: [{ label: L('Öffnen', 'Open'), cls: 'gold', fn: () => SW.Flows.chest(res.extra.chest) }].concat(tut ? [] : [{ label: L('Später', 'Later') }]) }), A.set.skip ? 100 : 700);
      return;
    }
    if (A.auto) {
      const max = A.set.autoSpinMax || 0;
      if ((max && A.autoN >= max) || A.g.canSpin(A.mult)) { A.auto = false; hud(); if (A.g.canSpin(A.mult) === 'energy') UI.toast(L('Auto-Drehen gestoppt: Energie leer.', 'Auto-spin stopped: out of energy.')); return; }
      setTimeout(() => { if (A.auto && A.view === 'machine' && !UI.hasDialog() && !UI.sheetOpen()) doSpin(); else { A.auto = false; hud(); } }, A.set.skip ? 250 : (big ? 1400 : r.coins ? 650 : 380));
    }
  }
  // Konfetti über den ganzen Bildschirm (große Gewinne, Insel fertig)
  function confetti() { if (A.set.reducedMotion) return; const sc = A.island, cols = ['#ffd23c', '#ff5a8a', '#3fd8e8', '#7bd88f', '#c58bff', '#ffffff']; for (let i = 0; i < Math.round(70 * (SW.Paint.fxScale || 1)); i++) sc.fx.push({ k: 'p', x: Math.random() * sc.w, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 160, g: 120, life: 2.6, t: 0, sz: 4 + Math.random() * 4, col: cols[i % cols.length] }); sc.kick(); }
  A.confetti = confetti;

  // ---------- Atlas (Weltkarte) ----------
  function atlasTap(i) {
    if (i < 0) return;
    const g = A.g, w = SW.WORLDS[i], cur = g.s.island - 1;
    const status = i === cur ? L('Hier bist du gerade.', 'You are here.') : i < cur ? L('Wiederhergestellt ✓', 'Restored ✓') : L('Noch im Nebel – erreiche zuerst die vorherigen Inseln.', 'Still in the mist – reach the previous islands first.');
    const btns = [];
    if (i === cur) btns.push({ label: L('Zur Insel', 'Go to island'), cls: 'gold', fn: () => go('village') });
    else if (i < cur) btns.push({ label: L('Besuchen', 'Visit'), cls: 'gold', fn: () => visit(w) });
    btns.push({ label: L('Schließen', 'Close') });
    UI.dialog({ title: w.n + '. ' + tx(w.name), img: SW.Scene.thumb(w, i <= cur ? [5, 5, 5, 5, 5] : [0, 0, 0, 0, 0], 200, i > cur).toDataURL(), text: (i <= cur ? tx(w.sub) + '\n' + tx(w.story) + '\n' : '') + status + (i <= cur ? '\n' + L('Minispiel: ', 'Minigame: ') + tx(w.extra.name) : ''), buttons: btns });
  }
  A.atlasTap = atlasTap;
  function visit(w) {
    A.g.visit(w.n); A.after();
    A.island.load(w, [5, 5, 5, 5, 5], [false, false, false, false, false], {}); A.ownLoaded = false;
    go('visit');
    const n = $('isleName'); n.innerHTML = ''; n.appendChild(h('div', null, [h('b', null, w.n + '. ' + tx(w.name)), h('small', null, L('Besuch · Atlas = zurück', 'Visit · Atlas = back'))]));
  }

  // ---------- Minispiele ----------
  function startMg(id) {
    const g = A.g, how = g.mgBegin();
    if (!how) { UI.toast(L('Heute keine freien Runden mehr – Tickets gibt es aus Festtickets.', 'No free rounds left today – tickets come from festival tickets.')); return; }
    A.after();
    const def = SW.MINIGAMES.find(m => m.id === id), wrap = h('div', { id: 'mg' }), host = h('div', { id: 'mgHost' });
    let ctl = null, ended = false;
    const close = () => { if (ctl) try { ctl.stop(); } catch (e) { /* */ } unsubs.forEach(u => u()); wrap.remove(); A.mgOn = null; A.island.paused = false; go(A.prev || 'machine'); };
    wrap.appendChild(h('div', { id: 'mgBar' }, [h('h2', null, def.icon + ' ' + tx(def.name)), btn('✕ ' + L('Beenden', 'Quit'), () => close(), 'small')]));
    wrap.appendChild(host); document.getElementById('ui').appendChild(wrap);
    A.island.paused = true;   // Inselgrafik ruht während des Minispiels
    const fns = [], unsubs = [];
    const input = { on: fn => { fns.push(fn); return () => { const k = fns.indexOf(fn); if (k >= 0) fns.splice(k, 1); }; } };
    unsubs.push(SW.Input.onUp(a => fns.forEach(f => f(a, false))));
    A.mgOn = a => { fns.forEach(f => f(a, true)); return true; };
    const diff = Math.min(6, 1 + Math.floor((g.s.island - 1) / 5));
    try {
      ctl = SW.Minigames.start(id, host, { lang: SW.lang, difficulty: diff, seed: g.s.id + ':' + SW.Clock.dayKey(g.now()) + ':' + (g.s.stats.minigames || 0), input, sfx: n => SW.Audio.sfx(n === 'win' ? 'win' : n === 'lose' ? 'error' : 'click'), reducedMotion: !!A.set.reducedMotion,
        onEnd: res => {
          if (ended) return; ended = true;
          const out = g.mgResult(id, res && !res.aborted ? res : null); A.after();
          close();
          if (out.win) { SW.Audio.sfx('win'); UI.dialog({ title: L('Gewonnen!', 'You won!') + ' ' + '★'.repeat(out.stars), text: UI.rwText(out.rw) }); }
          else if (res && !res.aborted) UI.toast(L('Knapp! Versuch es noch einmal.', 'Close! Try again.'));
        } });
    } catch (e) { console.error(e); close(); UI.toast(L('Minispiel konnte nicht starten.', 'Minigame could not start.')); }
  }


  // Kristallsuche braucht Three.js – wird nur dann nachgeladen (spart Ladezeit für alle anderen)
  A.startMinigame = function (id) {
    if (id !== 'kristallsuche' || globalThis.THREE) { startMg(id); return; }
    UI.toast(L('Minispiel lädt …', 'Loading minigame …'));
    const s = document.createElement('script'); s.src = '../vendor/three-r128.min.js'; s.onload = () => startMg(id); s.onerror = () => UI.toast(L('Minispiel konnte nicht laden.', 'Minigame could not load.')); document.head.appendChild(s);
  };

  // ---------- Eingabe ----------
  function setupPointer() {
    if (A._ptr) return; A._ptr = true;
    const c = $('gl'), pts = new Map(); let down = null, pinch = 0;
    c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (er) { /* egal */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; else down = null; pinch = 0; SW.Input.lastKind = 'pointer'; });
    c.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (pts.size === 2) { const [a, b] = Array.from(pts.values()), d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(pinch / d); pinch = d; return; }
      if (down) down.moved += Math.abs(dx) + Math.abs(dy);
      if (down && down.moved > 6 && (A.view === 'village' || A.view === 'visit')) A.island.pan(dx, dy);
    });
    const up = e => { pts.delete(e.pointerId); if (down && down.moved < 10 && performance.now() - down.t < 500) tap(e.clientX, e.clientY); down = null; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', e => { pts.delete(e.pointerId); down = null; });
    c.addEventListener('wheel', e => { if (A.view !== 'village' && A.view !== 'visit') return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
  }
  function zoom(f) { if (A.view === 'village' || A.view === 'visit') A.island.zoom(f); }
  function tap(x, y) {
    if (A.view === 'machine') { if (y < A.machine.screen().y - 120) go('village'); return; }
    if (A.view === 'target') { SW.Flows.pick(x, y); return; }
    if (A.view === 'village') { const b = A.island.pick(x, y); if (b >= 0) buildTap(b); }
  }
  const VIEWS = ['machine', 'village', 'atlas'];
  const inDock = () => { const e = document.activeElement; return !!(e && e.closest && e.closest('#mwrap,#builds,#nav,#sideL,#sideR')); };
  SW.Input.on((a, src) => {
    if (A.mgOn) return A.mgOn(a);
    if (a === 'fullscreen') { A.fullscreen(); return true; }
    if (SW.Flows.modal) return SW.Flows.modal(a);
    if (UI.hasDialog() || UI.sheetOpen()) {
      if (a === 'up' || a === 'down' || a === 'left' || a === 'right') return UI.move(a);
      if (a === 'ok' || a === 'interact') return UI.activate();
      if (a === 'back' || a === 'pause') return UI.back();
      if (a === 'tabNext') return UI.tab(1); if (a === 'tabPrev') return UI.tab(-1);
      return true;
    }
    const v = A.view;
    if (v === 'menu' || v === 'boot') { if (['up', 'down', 'left', 'right'].includes(a)) return UI.move(a); if (a === 'ok') { if (!UI.activate()) startGame(); return true; } return true; }
    if (a === 'back' || a === 'pause') { if (v === 'target') { UI.toast(L('Wähle ein Ziel.', 'Pick a target.')); return true; } if (v === 'visit') { go('atlas'); return true; } if (v === 'atlas') { go(A.prev || 'machine'); return true; } pauseMenu(); return true; }
    if (a === 'map') { go(v === 'atlas' ? A.prev : 'atlas'); return true; }
    if (a === 'inv') { SW.Panels.collection(); return true; }
    if (a === 'quest') { SW.Panels.quests(); return true; }
    if (a === 'tabNext' || a === 'tabPrev' || a === 'persp') { if (v === 'target') return true; const i = VIEWS.indexOf(v === 'visit' ? 'atlas' : v); go(VIEWS[(i + (a === 'tabPrev' ? -1 : 1) + VIEWS.length) % VIEWS.length]); return true; }
    if (v === 'machine') {
      if (a === 'ok' || a === 'interact') { if (inDock() && SW.Input.lastKind === 'key' && document.activeElement !== $('spinBtn') && UI.activate()) return true; doSpin(); return true; }
      if (a === 'action') { toggleAuto(); return true; }
      if (a === 'multUp') { cycleMult(1); return true; } if (a === 'multDown') { cycleMult(-1); return true; }
      if (['up', 'down', 'left', 'right'].includes(a)) return UI.move(a);
      return true;
    }
    if (v === 'target') { if (['left', 'right', 'up', 'down'].includes(a)) return UI.move(a); if (a === 'ok' || a === 'interact') { if (!UI.activate()) UI.move('right'); return true; } return true; }
    if (v === 'village' || v === 'atlas' || v === 'visit') {
      if (['left', 'right', 'up', 'down'].includes(a)) return UI.move(a);
      if (a === 'ok' || a === 'interact') { if (!UI.activate()) UI.move('right'); return true; }
      if (a === 'zoomIn' || a === 'multUp') { zoom(0.85); return true; } if (a === 'zoomOut' || a === 'multDown') { zoom(1.15); return true; }
    }
    return false;
  });
  addEventListener('keydown', e => { if (A.view !== 'village' || UI.hasDialog() || UI.sheetOpen() || A.mgOn) return; const m = /^Digit([1-5])$/.exec(e.code); if (m) buildTap(+m[1] - 1); });
  function frame(dt) {
    const ax = SW.Input.poll(dt), I = SW.Input;
    if (A.view === 'target') SW.Flows.place();
    if (A.mgOn || UI.hasDialog() || UI.sheetOpen()) return;
    if ((A.view === 'village' || A.view === 'visit') && ax && (ax.x || ax.y)) A.island.pan(-ax.x * 9 * dt * 60, -ax.y * 6 * dt * 60);
    if (A.view === 'village' || A.view === 'visit') { if (I.held('zoomIn')) zoom(1 - dt); if (I.held('zoomOut')) zoom(1 + dt); }
  }
  boot();
})(globalThis.SW = globalThis.SW || {});
