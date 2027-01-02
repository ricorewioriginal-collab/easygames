/* RicoReWi World – Spielablauf: Spieler, Kamera, Steuerung (Handy, PC, TV, Controller), Bewohner, Radio, Shop, Aufgaben, Online-Treffen. */
(function (root) {
  'use strict';
  const RW = root.RW, D = RW.Data, E = RW.Engine, T = root.THREE;
  const $ = id => document.getElementById(id);
  const KEY = 'rrWorld.v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };

  // ---------------------------------------------------------------- Spielstand
  const DEF = () => ({
    v: 1, name: '', sparks: 50, owned: [], fav: 'ricorewi', music: true, vol: 0.7, quality: null, day: '', quests: [], visited: [], talked: 0, pos: null, help: true,
    look: { body: 'm', skin: '#e8b88a', hair: { style: 'short', color: '#3a2a1a' }, top: '#ff3d8b', topStyle: 'tee', bottom: '#161d3a', bottomStyle: 'pants', shoes: '#f5f5ff', beard: null, hat: null }
  });
  let S;
  try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
  // Umstellung auf echte Figuren: wer noch keine Wahl getroffen hat, bekommt eine passende echte Figur (Baukasten bleibt im Avatar-Studio wählbar)
  if (S.look && S.look.people === undefined) S.look.people = 'pc_rico';
  // RicoReWi ist die Hauptfigur: Wer seine Figur nie selbst gestaltet hat, spielt ihn (umziehen und umgestalten geht jederzeit im Handy)
  if (S.look && !S.figur && !S.ricoHeld) { S.look.people = 'pc_rico'; S.look.body = 'm'; S.look.top = S.look.bottom = S.look.shoes = undefined; } S.ricoHeld = 1;
  if (S.look && S.look.form == null && RW.Form) { let b = 1; try { b = S.look.people ? RW.People.plan(S.look.people).build : 1; } catch (e) { /* normal */ } S.look.form = RW.Form.ALT[b] || 2; }
  let saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 400); };
  function saveNow() { try { if (G.player && G.area && G.area.id === 'city') S.pos = { x: +G.player.pos.x.toFixed(2), z: +G.player.pos.z.toFixed(2), ry: +G.player.ry.toFixed(2) }; localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const owns = id => S.owned.includes(id);

  // ---------------------------------------------------------------- Laufzeit
  const G = RW.Game = { area: null, areas: {}, player: null, npcs: [], remotes: {}, t: 0, cmdSel: 0, sub: null, busy: false, editing: false };
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in root;
  if (touch) document.documentElement.classList.add('touch');

  // Bilder der Spielhallen-Automaten: easygames-Homepage (../<ordner>/card.*) oder App-Bündel (../covers/<id>.*)
  const inBundle = () => /^appassets\./.test(location.hostname) || /\/games\/ricorewi-world\//.test(location.pathname);
  RW.gameCards = g => inBundle() ? ['jpg', 'png', 'svg'].map(x => '../covers/' + g.rr + '.' + x) : ['../' + g.eg + '/card.' + g.ext, '../covers/' + g.rr + '.jpg'];
  const gameUrl = g => '../' + (inBundle() ? g.rr : g.eg) + '/';

  // ---------------------------------------------------------------- Oberfläche
  function toast(msg, ms) { const t = $('toast'); t.textContent = RW.UI ? RW.UI.plain(msg) : msg; t.hidden = false; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => { t.classList.remove('show'); t.hidden = true; }, ms || 2600); }
  function hud() { $('sparks').textContent = S.sparks; }
  function spark(n, why) { S.sparks += n; hud(); save(); if (why) toast('+' + n + ' ✨ ' + why); }

  function openPanel(id) {
    if (!id) G.panelBack = null; else if (id !== G.panel) G.panelBack = G.panel === 'pMenu' ? 'pMenu' : id !== 'pPhone' && (G.panel === 'pPhone' || G.vomHandy) ? 'pPhone' : null; if (id === 'pPhone') G.vomHandy = null;   // aus dem Menü geöffnet → Zurück führt ins Menü
    if (G.panel === 'pWeb' && id !== 'pWeb') { const wf = $('webFrame'); if (wf) wf.src = 'about:blank'; }
    document.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== id; });
    G.panel = id || null; document.documentElement.classList.toggle('panel-open', !!id); if (id && !$('toast').hidden) { clearTimeout(toast.t); $('toast').hidden = true; }   // alter Hinweis liegt sonst über dem Fenster
    if (id === 'pMenu') { $('mProfName').textContent = S.name || 'Gast'; $('mProfIc').textContent = ((S.name || 'G').trim()[0] || 'G').toUpperCase(); $('mSparks').textContent = S.sparks + ' Funken'; $('mProfSub').textContent = (G.zone ? G.zone.name : G.area ? areaName(G.area) : '') + (S.nameTk ? ' · 🔒' : ''); }
    if (id) { const f = $(id).querySelector('[autofocus], .primary, button:not([disabled])'); if (f && !touch) setTimeout(() => f.focus(), 30); }
    else $('scene').focus({ preventScroll: true });
  }
  G.openPanel = openPanel;
  G.toast = (m, ms) => toast(m, ms);
  G.spark = (n, w) => spark(n, w);
  G.quest = (id, n, k) => quest(id, n, k);
  G.enter = (id, at) => enter(id, at);   // auch für Tests
  G.bubble = (o, t, s) => bubble(o, t, s);
  G.goto = id => gotoArea(id);

  // Tastatur-Navigation in Fenstern (TV-Fernbedienung): Pfeile springen zum nächsten Knopf in der Richtung
  function panelNav(e) {
    const p = G.panel && $(G.panel); if (!p) return false;
    const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, d = dirs[e.key];
    if (e.key === 'Escape' || e.key === 'Backspace' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); back(); return true; }
    if (!d || document.activeElement.tagName === 'INPUT' && d[1] === 0) return false;
    const els = [...p.querySelectorAll('button:not([disabled]), input, a[href], [tabindex="0"]')].filter(x => x.offsetParent);
    const cur = document.activeElement, r0 = els.includes(cur) ? cur.getBoundingClientRect() : null;
    if (!r0) { if (els[0]) els[0].focus(); e.preventDefault(); return true; }
    const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bs = 1e9;
    for (const el of els) { if (el === cur) continue; const r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy; const along = dx * d[0] + dy * d[1]; if (along <= 2) continue; const side = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); const sc = along + side * 2.2; if (sc < bs) { bs = sc; best = el; } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
    e.preventDefault(); return true;
  }
  function back() {
    if (G.panel === 'pTitle') return;
    if (RW.Kino.an) return RW.Kino._.schluss(true);
    if (G.photo) return RW.Photo.close();
    if (!G.panel && G.build) { if (!RW.Build.cancel()) RW.Build.exit(); renderCmd(); return; }
    if (!G.panel && G.act) return RW.Life.stop(true);
    if (G.panel === 'pAvatar') return closeAvatar();
    if (G.panel === 'pFigur') return RW.Figur.close();
    if (G.panel === 'pTalk') return closeTalk();
    if (G.panel && G.panel !== 'pMenu') { const z = G.panelBack; if (z === 'pPhone') { G.vomHandy = null; return RW.Handy.open(); } return openPanel(z || null); }
    if (G.panel === 'pMenu') return openPanel(null);
    if (G.sub) { G.sub = null; G.cmdSel = 0; renderCmd(); return; }
    openPanel('pMenu');
  }

  // ---------------------------------------------------------------- Laden
  function progress(f, txt) { $('loadBar').style.width = Math.round(f * 100) + '%'; $('loadPct').textContent = Math.round(f * 100) + ' %'; if (txt) $('loadTxt').textContent = txt; }
  // Ladebildschirm: wechselnde Tipps, Uhr unten rechts (wie auf der Konsole)
  const TIPS = ['Tipp: Am Sunset Drive im Südosten leuchten abends die Neonhotels. Ein Tag dauert hier 48 Minuten.', 'Tipp: Mit der S-Bahn kommst du zum Flughafen, von dort geht ein Flug zur Isla Frequenza.', 'Tipp: Unter „Figur“ mischst du Gesicht, Outfit, Statur und Farben, ganz wie du willst.', 'Tipp: Dein Handy (📱 oder Taste P) zeigt Weg, Coups, Viertel, Nachrichten und Clips.', 'Tipp: Alle acht Minuten startet ein Crew-Coup für alle gleichzeitig – mach mit!', 'Tipp: Sammle Themen-Funken in der Stadt, dann werden deine Podcast-Folgen stärker.', 'Tipp: Graue Parolen, Funkmasten und Rampen machen die Viertel wieder bunt.', 'Tipp: Je bunter die Stadt, desto mehr Spielzeug: Hoverboard, Blasenkanone, Disco-Kugel, Jetpack.', 'Tipp: Es gibt dreizehn Geheimnisse. Das Handy kennt die Hinweise.', 'Tipp: Im Regenbogenviertel stehen alle 25 Türen offen – lauf einfach hinein!', 'Tipp: Vom Dach der Skybar Wolke 7 kannst du mit dem Gleitschirm abspringen.', 'Tipp: Auf den LED-Wänden im Regenbogenviertel laufen echte Inhalte von pride.ricorewi.de und ricorewi.de.', 'Tipp: Man sagt, Waschmaschine Nummer 7 sei kaputt. Man sagt viel.', 'Tipp: Im Südwesten liegt das Regenbogenviertel – mit eigener Geschichte, Jobs, Clubs und Dating.', 'Tipp: Samstags von 12 bis 18 Uhr rollt die CSD-Parade durchs Regenbogenviertel.', 'Tipp: In der Regenbogen-App (Menü) findest du Aufträge, Taxi, dein Imperium und beide Romane von RicoReWi.', 'Tipp: Im Nordwesten liegt Neo City – am Skyport stehen fliegende Autos bereit.', 'Tipp: In der Nexus Lounge warten Style-Battle, Stuhltanz und die Raritäten-Börse.', 'Tipp: Die Story „Die letzte Frequenz“ kannst du jederzeit pausieren und frei weiterspielen.', 'Tipp: Im Westen der Stadt wartet der Festplatz – im Winter mit Weihnachtsmarkt, im Sommer mit Kirmes und Riesenrad.', 'Tipp: Das Freibad liegt im Süden – einfach durch die Gasse zwischen den Clubs laufen.', 'Tipp: Glühwein, Crêpes und Popcorn hältst du wirklich in der Hand – und kannst sie im Sitzen genießen.', 'Tipp: Auf der Open-Air-Bühne spielen alle paar Minuten neue Live-Acts – das Radio wechselt mit.', 'Tipp: Mit Google angemeldet gehört dein Name nur dir – auf jedem Gerät.', 'Tipp: In jedem Sender-Club läuft das Visual Radio auf der großen Leinwand.', 'Tipp: Im Kino und in der Karaokebar schaust du Filme und Songs direkt im Spiel.'];
  { let k = 0; const tipT = setInterval(() => { if ($('pTitle').classList.contains('ready')) return clearInterval(tipT); k = (k + 1) % TIPS.length; $('loadTip').textContent = TIPS[k]; }, 4200); }
  const clock = () => { const d = new Date(); $('tClock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  clock(); setInterval(clock, 15000);
  // ---------------------------------------------------------------- Fester Name über das Google-Konto (Cloud-Speicherung)
  const cloudUser = () => { try { return root.AnMaChaCloud && root.AnMaChaCloud.user ? root.AnMaChaCloud.user() : null; } catch (e) { return null; } };
  async function nameCall(name) {
    const Cl = root.AnMaChaCloud, tok = Cl && Cl.serverToken ? await Cl.serverToken().catch(() => null) : null;
    if (!tok) return { status: 'error', login: true, message: 'Bitte zuerst mit Google anmelden.' };
    try { const r = await fetch(ON.api + '?action=world_name', { method: 'POST', headers: { 'Content-Type': 'text/plain', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ name }), cache: 'no-store', credentials: 'omit' }); return await r.json().catch(() => ({ status: 'error', net: true, message: 'Server antwortet nicht.' })); }
    catch (e) { return { status: 'error', net: true, message: 'Keine Verbindung.' }; }
  }
  function nameUi() {
    const u = cloudUser(), inp = $('titleName'), h = $('nameHint'), lock = !!(u && S.nameTk && S.name);
    $('tProfName').textContent = S.name || (u && u.name) || 'Gast'; $('tProfIc').textContent = ((S.name || (u && u.name) || '?').trim()[0] || '?').toUpperCase();
    $('tProfSub').textContent = u ? (lock ? '🔒 Name gesichert' : '☁️ ' + (u.name || 'Google-Konto')) : 'nicht angemeldet'; $('tProf').classList.toggle('locked', lock);
    inp.readOnly = lock && !G.nameEdit; $('titleNameLbl').textContent = lock && !G.nameEdit ? 'Dein Name 🔒' : 'Dein Name';
    if (G.nameErr) { h.className = 'nhint err'; h.textContent = G.nameErr; return; }
    if (!u) { h.className = 'nhint'; h.innerHTML = '🔐 <button type="button" id="nameLogin">Mit Google anmelden</button> – dann gehört dein Name nur dir und ist auf jedem Gerät gleich.'; const b = $('nameLogin'); if (b) b.onclick = () => { try { root.AnMaChaCloud.signIn(); } catch (e) { openPanel('pSettings'); G.panelBack = 'pTitle'; } }; }
    else if (lock && !G.nameEdit) { h.className = 'nhint ok'; h.innerHTML = '🔒 Dein Name ist mit deinem Google-Konto reserviert – niemand sonst kann ihn nutzen. <button type="button" id="nameEditB">Ändern</button>'; $('nameEditB').onclick = () => { G.nameEdit = true; nameUi(); inp.focus(); inp.select(); }; }
    else { h.className = 'nhint'; h.textContent = '☁️ Angemeldet: Beim Start wird dein Name fest für dich reserviert.'; }
  }
  async function nameSync() {
    const u = cloudUser(); if (!u) { if (G.nameUid) { G.nameUid = null; } return nameUi(); }
    if (G.nameUid === u.uid) return nameUi(); G.nameUid = u.uid;
    const j = await nameCall('');
    if (j.status === 'ok' && j.name) { S.name = j.name; S.nameTk = j.ticket; save(); if ($('pTitle').classList.contains('ready')) $('titleName').value = S.name; }
    else if (j.status === 'ok') { S.nameTk = ''; if (!S.name && u.name) S.name = u.name.split(' ')[0].slice(0, 16); }
    nameUi();
  }
  /** vor dem Start: angemeldet → Namen reservieren (oder Fehler zeigen); nicht angemeldet → frei wie bisher */
  async function nameClaim(nm) {
    const u = cloudUser(); if (!u) return true;
    if (S.nameTk && nm === S.name && !G.nameEdit) return true;
    const j = await nameCall(nm);
    if (j.status === 'ok') { S.name = j.name; S.nameTk = j.ticket; G.nameEdit = false; G.nameErr = ''; save(); nameUi(); return true; }
    if (j.net || j.login) return true;   // ohne Verbindung trotzdem spielen
    G.nameErr = '⚠️ ' + (j.message || 'Name nicht möglich.'); nameUi(); setTimeout(() => { G.nameErr = ''; }, 6000); return false;
  }
  // Erreichbarkeit der Live-Welt (Titelbild): Spielen geht immer, die Welt verbindet sich im Hintergrund (nur „geschlossen“ sperrt)
  async function checkWorld() {
    const b = $('btnPlay'), st = $('worldState'); st.className = 'wstate'; st.textContent = '🌐 Verbinde mit der Welt …'; G.worldOk = true; b.disabled = false; b.innerHTML = '<i>▶</i><b>Spielen</b><small>Live-Welt betreten</small>';
    let r = await RW.Online.ping();
    for (let k = 0; k < 2 && !r.ok && !r.closed; k++) { await new Promise(ok => setTimeout(ok, 1500)); r = await RW.Online.ping(); }   // kurzer Aussetzer: zweimal still wiederholen
    G.worldOk = r.ok || !r.closed; if (G.started) return;
    if (r.ok) { st.classList.add('ok'); st.textContent = r.online ? '🟢 ' + r.online + (r.online === 1 ? ' Spieler ist' : ' Spieler sind') + ' gerade in der Welt' : '🟢 Die Welt ist offen – sei die oder der Erste!'; b.innerHTML = '<i>▶</i><b>Spielen</b><small>Live-Welt betreten</small>'; }
    else if (r.closed) { st.classList.add('err'); st.textContent = r.message || 'RicoReWi World ist gerade geschlossen.'; b.innerHTML = '<i>↻</i><b>Erneut verbinden</b><small>Gerade geschlossen</small>'; }
    else { st.textContent = '📶 Schwache Verbindung – du kannst trotzdem spielen'; setTimeout(() => { if (!G.started) checkWorld(); }, 15000); }
  }
  async function boot() {
    const q = S.quality != null ? S.quality : (touch || (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 2);
    E.spar = !!S.lowFx; E.init($('scene'), q);
    progress(0.1, 'Licht und Himmel …');
    await E.loadEnv();
    E.scene.environment = E.envMap;
    progress(0.25, 'Figuren …');
    await E.kit.load();
    progress(0.4, 'Dein Leben wird eingerichtet …');
    const ctx = { G, S, D, E, T, save, toast, spark, hud, openPanel, bubble: (o, t, s2) => bubble(o, t, s2), sfx: f => sfx(f), quest: (a, b, c) => quest(a, b, c), esc, renderCmd: () => renderCmd(), radioOff: () => { audio.pause(); audio.dataset.slug = ''; }, radioOn: () => setRadio(G.radio || areaStation(G.area)), chatLine: (w, t, me) => chatLine(w, t, me), openAvatar: () => openAvatar(), collide: (a, p, r, y) => collide(a, p, r, y), travel: d => travel(d), today, chatSay: t => sendText(t), openMap: () => openMap(), setRadio: x => setRadio(x), rebuild: () => rebuildPlayer(), showTalk: () => showTalk() };
    await RW.Life.init(ctx); RW.Build.init(ctx);
    RW.Social.init(Object.assign(ctx, { gotoArea: id => gotoArea(id), enter: (id, at) => enter(id, at), areaLabel: id => AREA_NAME(id), touch, emote: id => emote(id), lookChanged: () => ON.lookChanged(), owns }));
    RW.Next.init(); RW.Gesicht.init(ctx); RW.Figur.init(ctx); RW.Figur.kit = openKit; RW.Tempo.init(ctx); RW.Regen.init(ctx); RW.Kino.init(ctx); RW.Film.init(ctx); RW.Fahr.init(ctx); ctx.touch = touch; RW.Zwei.init(ctx); RW.Lan.init(ctx); RW.Community.init(ctx); RW.PetLife.init(ctx); RW.LiveCity.init(Object.assign(ctx, { randLook: i => randLook(i) })); RW.Esc.init(Object.assign(ctx, { setRadio: s => setRadio(s) })); RW.EscMuseum.init(ctx); RW.Snacks.init(ctx); RW.Crowd.init(ctx); RW.Screen3D.init(ctx); RW.Fest.init(ctx); RW.Photo.init(ctx); RW.Districts.init(ctx); RW.Future.init(ctx); RW.Action.init(ctx); RW.Story.init(ctx); RW.Szene.init(ctx); RW.Pride.init(ctx); RW.Bau.init(); RW.Modern.init(ctx); RW.Rad.init(ctx); RW.Koerper.init(ctx); RW.Stil.init(ctx); RW.Volk.init(ctx); RW.Insel.init(ctx); RW.Star.init(ctx); RW.Macht.init(ctx); RW.Schiff.init(ctx); RW.Szene2.init(ctx); RW.Vice.init(ctx); if (RW.Nord) RW.Nord.init(ctx); RW.Sport.init(ctx); RW.Talk.init(ctx); RW.Reise.init(ctx); RW.Flug.init(ctx); RW.Stadt.init(ctx); RW.Podcast.init(ctx); RW.Koop.init(ctx); RW.Welt.init(ctx); RW.Faden.init(ctx); RW.Leben.init(ctx); RW.Strasse.init(ctx); RW.Knast.init(ctx); RW.Unter.init(ctx); RW.Handy.init(ctx); RW.Gang.init(ctx); RW.Hack.init(ctx); RW.Tuning.init(ctx); RW.Wucht.init(ctx); RW.Dumm.init(ctx); RW.Dinge.init(ctx); RW.Klau.init(ctx); RW.Umgang.init(ctx); RW.Randale.init(ctx); RW.Tasten.init(ctx); RW.Music.init(ctx); RW.Studio.init(ctx); RW.Venues.init(Object.assign(ctx, { launchGame: gm => launchGame(gm) })); RW.UI.init(ctx); RW.Disco.init(ctx);
    progress(0.45, 'Die Stadt wird gebaut …');
    G.areas.city = await E.buildCity();
    progress(0.75, 'Bewohner ziehen ein …');
    G.player = await makePlayer();
    await enter('city', S.pos);
    spawnSparks();
    progress(0.93, 'Bild wird vorbereitet …'); await new Promise(ok => setTimeout(ok, 30)); if (S.tempoV !== 2) { S.tempoV = 2; S.lowFx = 0; } RW.Schilder.build(G.areas.city); RW.Next.build(G.areas.city); RW.Hack.build(G.areas.city); RW.Tuning.build(G.areas.city); RW.Wucht.build(G.areas.city); RW.Randale.build(G.areas.city); RW.Dumm.build(G.areas.city); RW.Dinge.build(G.areas.city); RW.Klau.build(G.areas.city); RW.Tempo.start(G.areas.city); RW.Regen.build(G.areas.city); RW.Tempo.warm();
    progress(1, 'Fertig!');
    $('loading').hidden = true; $('pTitle').classList.add('ready');
    $('titleName').value = S.name || ''; nameSync(); { const nt = setInterval(() => { if (G.started) return clearInterval(nt); nameSync(); }, 2500); }
    $('titleName').addEventListener('input', () => { G.nameErr = ''; })
    setInterval(pollNow, 30000);
    loop();
    // Beitritt per Link (?join=CODE)
    const om = /[?&]ort=([a-z0-9:_-]+)/.exec(location.search);
    if (om && /^(city|studio|arcade|club:[a-z0-9_-]+)$/.test(om[1])) G.pendingArea = om[1];
    checkWorld();
  }

  // ---------------------------------------------------------------- Bereiche betreten
  async function enter(id, at) {
    if (id === 'neo') return travel(RW.Future.CITY.plaza);
    if (id === 'nexus') return travel(RW.Future.CITY.nexus);
    if (id === 'pride') return travel({ x: -76, z: 88, ry: 0 });
    if (id === 'kiez') return travel({ x: -92, z: 185, ry: -Math.PI / 2 });
    if (id === 'garten') return travel({ x: 89, z: -76, ry: Math.PI });
    if (id === 'pool') return travel(E.poolSpot());   // Freibad ist ein Stadtteil (zu Fuß erreichbar)
    if (id === 'fest') return travel(E.festSpot());
    if (id === 'park') return travel(E.parkSpot());
    if (id === 'beach') return travel(E.beachSpot());
    if (G.drive) carOut(true);
    if (G.busy) return; G.busy = true;
    const fade = $('fade'); fade.classList.add('on');
    await new Promise(r => setTimeout(r, G.area ? 260 : 0));
    try {
      let a = G.areas[id];
      if (!a) {
        $('fadeTxt').textContent = 'Wird geladen …';
        if (id.startsWith('club:')) a = await E.buildClub(id.slice(5));
        else if (id === 'studio') a = await E.buildStudio();
        else if (id === 'arcade') a = await E.buildArcade();
        else if (id === 'home') a = await RW.Build.buildLot();
        else if (id === 'mall') a = await E.buildMall();
        else if (id === 'esc') a = await RW.Esc.build();
        else if (id === 'escmuseum') a = await RW.EscMuseum.build();
        else if (id === 'kino') a = await RW.Venues.buildKino();
        else if (id === 'karaoke') a = await RW.Venues.buildKaraoke();
        else if (id === 'musicstudio') a = await RW.Studio.build();
        else if (id.startsWith('room:')) { a = await RW.Build.visit(id.slice(5)); if (!a) return; }
        if (!id.startsWith('room:')) G.areas[id] = a;
        // Club-Zwischenspeicher klein halten (je Club Texturen und Figuren)
        const clubs = Object.keys(G.areas).filter(k => k.startsWith('club:') && k !== id);
        if (clubs.length > 2) dropArea(clubs[0]);
      }
      $('fadeTxt').textContent = '';
      const prev = G.area;
      if (prev) { E.scene.remove(prev.group); prev.npcs.forEach(n => n.fig.root.visible = false); }
      G.area = a; E.scene.add(a.group);
      E.scene.fog = new T.Fog(a.bg || '#0b0d1c', a.fog[0], a.fog[1]);
      E.scene.background = a.sky ? null : new T.Color(a.bg || '#05040a');
      a.group.add(G.player.fig.root);
      const p = at || a.spawn, jit = at || a.id === 'home' || a.visit ? 0 : 1; G.player.pos.set(p.x + (Math.random() - 0.5) * 4 * jit, 0, p.z + (Math.random() - 0.5) * 2 * jit);
      /* nicht alle auf denselben Fleck */
      G.player.ry = p.ry != null ? p.ry : a.spawn.ry; G.player.vy = 0; G.player.y = 0;
      G.cam.yaw = G.player.ry + Math.PI; G.cam.pitch = a.sky ? 0.13 : 0.24; G.cam.dist = a.sky ? 3.4 : 4;
      await populate(a);
      setRadio(areaStation(a));
      RW.Photo.posePoints(a);
      RW.Community.onEnter(a); RW.PetLife.onEnter(a); RW.LiveCity.onEnter(a); RW.Esc.onEnter(a); RW.EscMuseum.onEnter(a); RW.Venues.onEnter(a); RW.Studio.onEnter(a);
      $('area').textContent = areaName(a); G.zone = null;
      if (id.startsWith('club:')) { const slug = id.slice(5); if (!S.visited.includes(slug)) { S.visited.push(slug); } quest('clubs', 0, slug); }
      if (id === 'studio') quest('studio', 1);
      clearInterval(G.clubInfoT);
      if (id.startsWith('club:')) { const slug = id.slice(5); const fill = () => fillClub(a, slug); fill(); G.clubInfoT = setInterval(() => { if (G.area === a) fill(); }, 45000); }
      G.sub = null; G.cmdSel = 0; renderCmd();
      ON.setArea(id === 'home' ? RW.Social.syncId() : id);
      if (id === 'home') RW.Social.publish();
      if (a.visit) toast('🏠 ' + a.title + ' von ' + a.owner + ' – ❤️ im Befehlsmenü, wenn er dir gefällt', 4200);
      save();
    } finally {
      fade.classList.remove('on'); G.busy = false;
    }
  }
  function dropArea(id) {
    const a = G.areas[id]; if (!a) return;
    a.npcs.forEach(n => n.fig.dispose()); a.npcs = [];
    a.group.traverse(o => { if (o.isMesh && o.userData.tex) o.userData.tex.dispose(); });
    delete G.areas[id];
  }
  const areaName = a => a.visit ? '🏠 ' + a.title : a.id === 'city' ? 'RicoReWi City' : a.id.startsWith('club:') ? 'Club ' + D.station(a.id.slice(5)).name : { studio: 'AnMaCha-Podcast-Studio', arcade: 'Spielhalle', home: 'Mein Zuhause', mall: 'RicoReWi Mall', pool: 'Freibad', esc: 'Douze Points Arena', escmuseum: 'ESC-Museum & Kino', kino: 'RicoReWi Kino', karaoke: 'Karaoke-Bar „Mic Drop“', musicstudio: 'RicoReWi Music & Media Studio' }[a.id] || '';
  const areaStation = a => a.station || (a.quiet || a.id === 'home' && !a.hasRadio ? null : S.fav);

  // Wo man aus einem Innenraum herauskommt: vor der passenden Tür der Stadt
  function exitSpot(a) {
    const c = G.areas.city, it = c.inter.find(i => i.kind === 'door' && (a.id === 'club:' + i.station || i.to === a.id && i.to !== 'club'));
    if (!it) return null;
    const ry = Math.atan2(it.x - doorFace(it).x, it.z - doorFace(it).z);
    return { x: it.x, z: it.z, ry };
  }
  const doorFace = it => { const best = { x: it.x, z: it.z }; for (const c of G.areas.city.colliders) { if (it.x > c.x0 - 3 && it.x < c.x1 + 3 && it.z > c.z0 - 3 && it.z < c.z1 + 3) { best.x = (c.x0 + c.x1) / 2; best.z = (c.z0 + c.z1) / 2; break; } } return best; };

  // ---------------------------------------------------------------- Figuren
  function randLook(i) {
    const r = k => { const x = Math.sin((i + 1) * 9301 + k * 49297) * 233280; return x - Math.floor(x); };
    const pick = (arr, k) => arr[Math.floor(r(k) * arr.length) % arr.length];
    const w = r(1) > 0.5, hairs = w ? ['long', 'bob', 'pony', 'bun', 'curly'] : ['short', 'buzz', 'spiky', 'curly', 'mohawk', 'short'];
    return {
      body: w ? 'w' : 'm', skin: pick(D.SKIN, 2), hair: { style: pick(hairs, 3), color: pick(D.HAIRCOL.slice(0, 7), 4) }, top: pick(D.COLORS, 5), topStyle: pick(['tee', 'tank', 'long'], 6),
      bottom: pick(['#161d3a', '#1d1d22', '#2a2f45', '#5a4a3a', '#c0c6d8'], 7), bottomStyle: r(8) > 0.75 ? 'shorts' : 'pants', shoes: pick(['#f5f5ff', '#1d1d22', '#ff3d8b', '#c0c6d8'], 9),
      beard: !w && r(10) > 0.7 ? '#3a2a1a' : null, hat: r(11) > 0.75 ? { type: pick(['cap', 'beanie', 'sunglasses', 'band'], 12), color: pick(D.COLORS, 13) } : null, size: 0.94 + r(14) * 0.12,
      people: RW.People ? RW.People.pick(Math.floor(r(15) * 97), w ? 'w' : 'm') : ''   // echte Figur (Baukasten nur noch für Badesachen)
    };
  }
  // Echte Stadtbewohner (js/people.js): Modell nach Nummer, Körper passend für Namen
  function personLook(i) { const r = Math.sin((i + 3) * 7919) * 1e4; return { people: i, body: RW.People.gender(i) === 'f' ? 'w' : 'm', size: 0.96 + (r - Math.floor(r)) * 0.08 }; }
  async function makePlayer() {
    const fig = await E.kit.make(S.look);
    G.cam = { yaw: Math.PI, pitch: 0.13, dist: 3.4, sch: 0, cx: 0, cy: 0, cz: 0 };
    return { fig, pos: new T.Vector3(), ry: 0, vy: 0, y: 0, speed: 0, emote: null, emoteT: 0, walked: 0 };
  }
  let rebuildT = 0;
  function rebuildPlayer() {
    clearTimeout(rebuildT);
    rebuildT = setTimeout(async () => {
      const old = G.player.fig, fig = await E.kit.make(RW.Sport.cur ? Object.assign({}, S.look, { sport: RW.Sport.cur }) : S.look);
      const parent = old.root.parent; old.dispose(); G.player.fig = fig; if (parent) parent.add(fig.root);
      ON.lookChanged();
    }, 180);
  }

  // Bewohner eines Bereichs (beim ersten Betreten)
  // Buch- und Märchenfiguren (RadioFloh!-Club): Menschen als Figuren in Kindergröße, Tiere aus pets.js
  async function storyGuest(a, f, add) {
    const gs = Object.assign({ game: null }, f);
    if (f.anim) {
      const fig = RW.Pets.story(f.anim); a.group.add(fig.root);
      const n = { fig, pos: new T.Vector3(f.x, 0, f.z), ry: Math.PI, kind: 'guest', guest: gs, name: f.name, at: 0 }; fig.root.position.copy(n.pos); a.npcs.push(n);
      if (f.fade) { const grin = new T.Mesh(new T.TorusGeometry(0.09, 0.022, 8, 20, Math.PI), new T.MeshBasicMaterial({ color: '#ffffff' })); grin.rotation.z = Math.PI; grin.visible = false; a.group.add(grin); n.grin = grin; }
      return n;
    }
    const n = await add(f.look, { x: f.x, z: f.z, kind: 'guest', guest: gs, name: f.name, anim: 'idle' });
    if (f.nose) {   // Pinocchio: Holznase am Kopfknochen (in Grundhaltung gebaut, dann an den Knochen gehängt)
      const hd = n.fig.bones && (n.fig.bones.head || n.fig.bones.Head);
      if (hd) {
        const r0 = n.fig.root; r0.position.set(0, 0, 0); r0.rotation.y = 0; r0.updateMatrixWorld(true);
        const hp = hd.getWorldPosition(new T.Vector3()), nose = new T.Mesh(new T.ConeGeometry(0.022, 0.12, 10), new T.MeshStandardMaterial({ color: '#c88a50', roughness: 0.7 }));
        nose.geometry.translate(0, 0.06, 0); nose.rotation.x = Math.PI / 2; nose.position.set(hp.x, hp.y + 0.1, hp.z + 0.1); nose.updateMatrix();
        nose.matrix.premultiply(new T.Matrix4().copy(hd.matrixWorld).invert()); nose.matrix.decompose(nose.position, nose.quaternion, nose.scale); hd.add(nose); n.nose = nose;
        r0.position.copy(n.pos); r0.rotation.y = n.ry;
      }
    }
    n.fig.root.scale.setScalar(f.kid || 1);
    if (f.kid) n.kid = { head: n.fig.bones.Head, chest: n.fig.bones.spine_03 };   // Kinderproportionen: größerer Kopf, schmalere Schultern
    return n;
  }
  async function populate(a) {
    if (a.populated) { a.npcs.forEach(n => n.fig.root.visible = true); return; }
    a.populated = true;
    const add = async (look, o) => {
      { const k = D.NAMES.indexOf(o.name); if (k >= 0 && look && (look.body === 'w') !== (k % 2 === 0)) o.name = D.NAMES[k ^ 1]; }   // Name passt zum Körper (Liste: abwechselnd weiblich/männlich)
      const fig = await E.kit.make(look); a.group.add(fig.root);
      const n = Object.assign({ fig, pos: new T.Vector3(o.x, o.y || 0, o.z), ry: o.ry || 0, look, wait: 0, people: !!fig.people, jog: !!fig.people && o.kind === 'walker' && (o.talk || 0) % 6 === 5 }, o); fig.root.position.copy(n.pos); fig.root.rotation.y = n.ry;
      fig.play(o.anim || 'idle', { fade: 0 }); if (o.anim) fig.mixer.update(Math.random() * 3);
      a.npcs.push(n); return n;
    };
    if (a.id === 'city') {
      const n = a.npcCount;
      await Promise.all(Array.from({ length: n }, (_, i) => {
        const k = (i * 5) % a.walk.length, p = a.walk[k];
        return add(personLook(i), { x: p[0], z: p[1], kind: 'walker', at: k, to: k, name: D.NAMES[i % D.NAMES.length], talk: i });
      }));
      await Promise.all((a.extraWalk || []).map((k, i) => add(personLook(n + 3 + i), { x: a.walk[k][0], z: a.walk[k][1], kind: 'walker', at: k, to: k, name: D.NAMES[(n + i * 3) % D.NAMES.length], talk: n + i })));   // Neo City
      // Grüppchen am Brunnen
      await add(personLook(12), { x: 7.8, z: 13.5, ry: -2.5, kind: 'stand', anim: 'talk', name: 'Ayla', talk: 4 });
      await add(personLook(9), { x: 8.8, z: 12.2, ry: -0.9, kind: 'stand', anim: 'laugh', name: 'Can', talk: 2 });
      // Fans: jeder Spaziergänger hat einen Lieblingssender
      a.npcs.forEach((n, i) => { if (n.kind === 'walker' || n.kind === 'stand') n.fan = D.STATIONS[(i * 5 + 3) % D.STATIONS.length].slug; });
      // ricorewi am RicoReWi.de-Schild, Superfan, Journalisten, Gäste aus anderen Spielen, Leute im Café
      await add(D.TEAM.ricorewi.look, { x: 12, z: 25.5, ry: Math.PI, kind: 'team', team: 'ricorewi', anim: 'idle', name: 'ricorewi' });
      await add(D.SUPERFAN.look, { x: 4, z: 30, kind: 'superfan', anim: 'idle', name: D.SUPERFAN.name, home: { x: 4, z: 30 } });
      for (const j of D.JOURNALISTS) await add(j.look, { x: j.x, z: j.z, kind: 'journalist', journo: j, anim: 'idle', name: j.name, home: { x: j.x, z: j.z } });
      for (const gs of D.GUESTS.concat(D.BRAINROT.filter(b => !b.area).map(D.brainrotGuest))) {
        let fig = null, look = null;
        if (gs.model) fig = await E.guest(gs.model, gs.height); else if (gs.proc === 'aeru') fig = RW.Guests3D.aeru(); else if (gs.br) fig = RW.Guests3D.brainrot(gs.br, 1.45); else look = gs.look;
        if (fig) { a.group.add(fig.root); const n = { fig, pos: new T.Vector3(gs.x, 0, gs.z), ry: 0, kind: 'guest', guest: gs, name: gs.name, at: 0 }; fig.root.position.copy(n.pos); a.npcs.push(n); }
        else { const n = await add(look, { x: gs.x, z: gs.z, kind: 'guest', guest: gs, name: gs.name, anim: 'idle' }); if (gs.pet) { const pet = await E.guest(gs.pet, 0.7); if (pet) { a.group.add(pet.root); n.pet = pet; pet.root.position.set(gs.x + 1, 0, gs.z); } } }
      }
      for (const [i, seat] of (a.cafeSeats || []).slice(0, 3).entries()) await add(personLook(4 + i * 3), { x: seat.sx, z: seat.sz, ry: seat.sry, kind: 'stand', anim: 'sit', sat: true, name: D.NAMES[(i + 11) % D.NAMES.length], talk: i + 6, fan: D.STATIONS[(i * 4 + 1) % D.STATIONS.length].slug });
    } else if (a.id.startsWith('club:')) {
      const st = D.station(a.id.slice(5));
      await add({ body: 'm', skin: '#b07a4e', hair: { style: 'buzz', color: '#1d1612' }, top: '#1d1d22', topStyle: 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: st.color, hat: { type: 'sunglasses', color: '#111' } }, { x: a.djSpot.x, z: a.djSpot.z, ry: 0, kind: 'dj', anim: 'dance', name: 'DJ ' + st.name.split(/[\s-]/)[0] });
      await Promise.all(Array.from({ length: a.dancers }, (_, i) => {
        const an = i / a.dancers * Math.PI * 2, r = 2.4 + (i % 2) * 1.3;
        return add(randLook(100 + i + a.id.length * 7), { x: Math.cos(an) * r, z: -1 + Math.sin(an) * r, ry: Math.atan2(-Math.cos(an), -Math.sin(an)), kind: 'dancer', anim: i % 3 === 2 ? 'arms' : 'dance', name: D.NAMES[(i + 7) % D.NAMES.length], talk: i + 3 });
      }));
      const tm = D.CLUB_HOST[st.slug]; if (tm) await add(D.TEAM[tm].look, { x: 9.2, z: 8.5, ry: -2.4, kind: 'team', team: tm, anim: 'idle', name: D.TEAM[tm].name });
      a.npcs.forEach(n => { if (n.kind === 'dancer') n.fan = st.slug; });
      if (st.slug === 'radiofloh') for (const f of D.FLOH) await storyGuest(a, f, add);
    } else if (a.id === 'mall') {
      for (const sf of a.staff) await add(sf.look, { x: sf.x, z: sf.z, ry: sf.ry, kind: 'staff', shop: sf.id, anim: 'idle', name: sf.name, role: sf.role });
      for (const mq of a.mannequins) { const n = await add(mq.look, { x: mq.x, z: mq.z, ry: 0, kind: 'mannequin', anim: 'idle', name: 'Schaufensterpuppe' }); if (n && n.fig.mixer) n.fig.mixer.timeScale = 0; }
      for (let i = 0; i < [2, 4, 6][E.q]; i++) await add(personLook(5 + i * 2), { x: -12 + i * 4.5, z: 2 + (i % 2) * 4, ry: (i % 2 ? 1 : -1) * 2.5, kind: 'stand', anim: 'idle', name: D.NAMES[(i + 5) % D.NAMES.length], talk: i + 2, fan: D.STATIONS[(i * 3 + 2) % D.STATIONS.length].slug });
    }
    // Brainrot-Gäste auch in Freibad und Mall
    for (const b of D.BRAINROT.filter(x => x.area === a.id || (x.area === 'pool' && a.pool))) { const gs = D.brainrotGuest(b); if (b.area === 'pool' && a.pool) { gs.x = a.pool.ox - b.x; gs.z = a.pool.oz - b.z; } const fig = RW.Guests3D.brainrot(b.br, 1.45); if (!fig) continue; a.group.add(fig.root); const n = { fig, pos: new T.Vector3(gs.x, 0, gs.z), ry: 0, kind: 'guest', guest: gs, name: gs.name, at: 0 }; fig.root.position.copy(n.pos); a.npcs.push(n); }
    if (a.pool) {   // Freibad (Stadtteil im Süden): Badegäste, Schwimmer, Leute auf den Liegen, Bademeister
      const P = a.pool, wi = P.wi || [];
      await Promise.all(Array.from({ length: [2, 4, 6][E.q] }, (_, i) => { const k = wi[(i * 3) % Math.max(1, wi.length)] || 0, p = a.walk[k]; const l = randLook(400 + i); l.sport = 'bade'; return add(l, { x: p[0], z: p[1], kind: 'walker', at: k, to: k, name: D.NAMES[(i + 3) % D.NAMES.length], talk: i, fan: 'yourtime-fm', zone: 'pool' }); }));
      for (let i = 0; i < [2, 4, 6][E.q]; i++) { const l = randLook(500 + i); l.sport = 'bade'; l.hat = null; await add(l, { x: P.ox + 9 - i * 3.5, z: P.oz + 10 - (i % 3) * 3.5, ry: -Math.PI / 2, kind: 'swimmer', anim: 'swim', name: D.NAMES[(i + 9) % D.NAMES.length], talk: i + 4, dir: i % 2 ? 1 : -1, y: -1.3, sx0: P.ox - 10.5, sx1: P.ox + 10.5 }); }
      for (const [i, lg] of a.loungers.slice(0, [2, 4, 6][E.q]).entries()) { const l = randLook(600 + i); l.sport = 'bade'; await add(l, { x: lg.x - 1.2, z: lg.z, ry: Math.PI / 2, kind: 'stand', anim: 'idle', name: D.NAMES[(i + 13) % D.NAMES.length], talk: i + 1, fan: 'yourtime-fm' }); }
      await add({ body: 'm', skin: '#d39a6a', hair: { style: 'buzz', color: '#1d1612' }, top: '#e0503a', topStyle: 'tank', bottom: '#e0503a', bottomStyle: 'shorts', shoes: '#f5f5ff', hat: { type: 'cap', color: '#e0503a' } }, { x: P.ox + 4, z: P.oz - 2.6, ry: 0, kind: 'stand', anim: 'idle', name: 'Bademeister Bernd', talk: 0, y: 2 });
    } else if (a.extraNpcs) {
      for (const o of a.extraNpcs) await add(o.look || randLook(o.seed), o);
    } else if (a.id === 'studio') {
      for (const h of a.hosts) await add(D.TEAM[h.id].look, { x: h.x, z: h.z, ry: h.ry, kind: 'host', host: h.id, team: h.id, anim: 'idle', name: D.TEAM[h.id].name });
    }
  }

  // ---------------------------------------------------------------- Eingabe
  const keys = {};
  G.keys = keys; G.touch = touch;
  const inp = G.inp = { mx: 0, mz: 0, sprint: false, camX: 0, camY: 0 };
  const joy = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  const drag = { id: null, x: 0, y: 0 };
  addEventListener('keydown', e => {
    const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA') { if (e.key === 'Enter' && tg === 'INPUT') e.target.blur(); if (e.key !== 'Escape') return; }
    if (G.panel) { if (panelNav(e)) return; return; }
    keys[e.code] = true;
    const k = e.key;
    if (G.build && RW.Build.key(e)) { e.preventDefault(); renderCmd(); return; }
    if (e.code === 'KeyB' && G.area && G.area.id === 'home' && !G.build) { RW.Build.start(); return; }
    if (e.code === 'KeyL') { RW.Life.open(); return; }
    if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); back(); }
    else if (e.code === 'KeyE') act();
    else if (k === 'Enter') { e.preventDefault(); runCmd(G.cmdSel); }
    else if (e.code === 'Space') { e.preventDefault(); jump(); }
    else if (e.code === 'KeyQ' || k === 'Tab') { e.preventDefault(); moveSel(e.shiftKey ? -1 : 1); }
    else if (e.code === 'KeyM') openMap();
    else if (e.code === 'KeyR') openRadio();
    else if (e.code === 'KeyT') { e.preventDefault(); roomChat(true); }
    else if (/^Digit[1-7]$/.test(e.code)) runCmd(+e.code.slice(5) - 1);
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  const cv = () => $('scene');
  function onDown(e) {
    if (G.panel && G.panel !== 'pAvatar') return;
    const r = $('joy').getBoundingClientRect();
    if (touch && e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.35 && joy.id == null && !G.editing) {
      joy.id = e.pointerId; joy.x0 = e.clientX; joy.y0 = e.clientY; joy.x = joy.y = 0;
      $('joy').style.left = (e.clientX - r.width / 2) + 'px'; $('joy').style.top = (e.clientY - r.height / 2) + 'px'; $('joy').classList.add('on');
    } else if (drag.id == null) { drag.id = e.pointerId; drag.x = drag.sx = e.clientX; drag.y = drag.sy = e.clientY; drag.t0 = performance.now(); }
  }
  function onMove(e) {
    if (e.pointerId === joy.id) {
      const dx = e.clientX - joy.x0, dy = e.clientY - joy.y0, l = Math.hypot(dx, dy), m = 46, f = Math.min(1, l / m);
      joy.x = l ? dx / l * f : 0; joy.y = l ? dy / l * f : 0; $('joyKnob').style.transform = `translate(${joy.x * m}px,${joy.y * m}px)`;
    } else if (e.pointerId === drag.id) {
      const k = e.pointerType === 'mouse' ? 0.006 : 0.009;
      G.cam.yaw -= (e.clientX - drag.x) * k; G.cam.pitch = clamp(G.cam.pitch + (e.clientY - drag.y) * k * 0.7, -0.15, 1.15);
      drag.x = e.clientX; drag.y = e.clientY;
    }
  }
  function onUp(e) {
    if (e.pointerId === joy.id && G.build && Math.hypot(e.clientX - joy.x0, e.clientY - joy.y0) < 7) buildClick(e);
    if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; $('joyKnob').style.transform = ''; $('joy').classList.remove('on'); $('joy').style.left = $('joy').style.top = ''; }
    if (e.pointerId === drag.id) { if (G.build && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7 && performance.now() - drag.t0 < 450) buildClick(e); drag.id = null; }
  }
  const ray = new T.Raycaster(), ndc = new T.Vector2(), gpl = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
  function buildClick(e) { const r = cv().getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, E.camera); if (ray.ray.intersectPlane(gpl, hitP)) { RW.Build.pointer(hitP.x, hitP.z); renderCmd(); } }
  function bindPointer() {
    const c = cv();
    c.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    c.addEventListener('wheel', e => { e.preventDefault(); G.cam.dist = clamp(G.cam.dist + Math.sign(e.deltaY) * 0.6, 2.6, G.build ? 22 : 11); }, { passive: false });
    c.addEventListener('contextmenu', e => e.preventDefault());
  }

  // Controller (gamepad.js liefert immer das Standard-Layout; Fenster bedient gamepad.js selbst)
  const padPrev = [];
  function readPad(dt) {
    inp.padX = inp.padZ = 0; inp.padSprint = inp.padFire = inp.padUp = inp.padDown = false;
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of list) {
      if (!p || !p.connected) continue;
      const ax = i => { const v = p.axes[i] || 0; return Math.abs(v) < 0.18 ? 0 : v; }, bt = i => !!(p.buttons[i] && p.buttons[i].pressed);
      const pressed = i => bt(i) && !padPrev[i];
      if (!G.panel) {
        inp.padX += ax(0); inp.padZ += ax(1);
        G.cam.yaw -= ax(2) * dt * 2.6; G.cam.pitch = clamp(G.cam.pitch + ax(3) * dt * 1.8, -0.15, 1.15);
        // Action-Modus mit Waffe: RT schießt, LB/RB wechselt; im Flugauto: X steigt, LT sinkt
        const armed = RW.Action.on() && RW.Action.state.drawn !== 'fist', flying = !!(G.drive && G.drive.fly);
        inp.padFire = armed && bt(7); inp.padUp = flying && bt(2); inp.padDown = flying && bt(6); inp.padSprint = (!armed && bt(7)) || bt(10);
        if (pressed(11)) RW.Hack.ein(); if (RW.Hack.an) { for (const [b, i] of [[0, 0], [2, 1], [3, 2]]) if (pressed(b)) RW.Hack.wahl(i); if (pressed(1)) RW.Hack.aus(); for (let i = 0; i < 17; i++) padPrev[i] = bt(i); break; }
        if (pressed(0)) runCmd(G.cmdSel);   // A: gewählter Befehl
        if (pressed(1)) back();              // B: zurück / Menü
        if (pressed(2)) { if (G.build) { RW.Build.rotate(); renderCmd(); } else if (!flying) jump(); }              // X: springen (Baumodus: drehen)
        if (pressed(3)) { if (G.build) RW.Build.key({ code: 'KeyB' }); else { G.sub = 'tanz'; G.cmdSel = 0; renderCmd(); } }   // Y: Emotes (Baumodus: Katalog)
        if (pressed(12)) moveSel(-1); if (pressed(13)) moveSel(1);
        if (pressed(9)) openPanel('pMenu'); if (pressed(8)) openMap();
        if (armed) { if (pressed(4)) RW.Action.pick(-1); if (pressed(5)) RW.Action.pick(1); } else { if (pressed(4)) G.cam.yaw += 0.6; if (pressed(5)) G.cam.yaw -= 0.6; }
      } else if (G.panel === 'pTitle' && pressed(0) && document.activeElement === document.body) $('btnPlay').click();
      for (let i = 0; i < 17; i++) padPrev[i] = bt(i);
      break;
    }
  }

  // ---------------------------------------------------------------- Befehlsmenü (wie bei Kingdom Hearts)
  function nearest() {
    if (!G.area || !G.player) return null;
    const p = G.player.pos; let best = null, bd = 1e9;
    if (RW.Action.frozen) return null;
    if (G.drive && RW.Tuning.nah()) return { kind: 'tune', label: '🔧 Auto umbauen' };
    if (G.drive) return G.drive.air ? null : { kind: 'exitcar', label: '🚶 Aussteigen' };
    { const m = RW.Story.near(p) || (G.up || G.glide ? null : RW.Reise.near(p) || RW.Rad.near(p) || RW.Star.near(p) || RW.Volk.near(p) || RW.Podcast.near(p) || RW.Faden.near(p) || RW.Welt.near(p) || RW.Unter.near(p) || RW.Strasse.near(p) || RW.Leben.near(p)); if (m) return m; }
    if (G.build || G.glide) return null;
    p.y0 = G.player.y || 0; if (G.up) { for (const it of G.area.inter) { const d = Math.hypot(it.x - p.x, it.z - p.z); if (it.up && d < it.r && d < bd) { bd = d; best = it; } } const lf = RW.Life.near(p, bd); return lf ? lf.best : best; }   // auf dem Dach der Skybar
    for (const car of G.area.cars || []) { if (car.pos.y > 1.5 || car.gone > 0 || car.burn > 0 || car.zwei) continue; const d = Math.hypot(car.pos.x - p.x, car.pos.z - p.z); if (d < 3 && d < bd) { bd = d; best = { kind: 'car', car, label: car.rad ? RW.Rad.label(car) : car.panzer ? '🪖 Panzer fahren' : car.fly ? '🛸 ' + car.spec.name + ' fliegen' : RW.Action.on() && !car.mine && car.gid == null && !car.geklaut && !car.jeep && !car.einsatz && !RW.Story.quiet() ? '🔓 Auto knacken' : '🚗 Einsteigen und losfahren' }; } }
    { const tr = RW.Klau.near(p); if (tr && tr.d < bd) { bd = tr.d + .6; best = tr; } }
    for (const it of G.area.inter) { if (it.up) continue; if (it.y != null ? Math.abs(p.y0 - it.y) > 1.9 : p.y0 > 7 && p.y0 - G.area.groundAt(it.x, it.z) > 3) continue; const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < it.r && d < bd) { bd = d; best = it; } }
    for (const n of G.area.npcs) { if (n.down || n.off || n.flee > 0 || ['cop', 'gang', 'target', 'vega', 'bot', 'faden', 'podfan', 'leute'].includes(n.kind) || n.fight > 0 || n.ergib > 0) continue; if (n.kind === 'dancer' && G.area.id.startsWith('club:') && false) continue; const d = Math.hypot(n.pos.x - p.x, n.pos.z - p.z); if (d < 1.9 && d < bd) { bd = d; best = { kind: 'npc', npc: n, label: 'Mit ' + n.name + ' reden' }; } }
    for (const r of ON.list()) { if (!r.fig || ON.muted.has(r.id)) continue; const d = Math.hypot(r.pos.x - p.x, r.pos.z - p.z); if (d < 2.2 && d < bd) { bd = d; best = { kind: 'player', r, label: r.zwei ? '✋ Abklatschen' : 'Mit ' + r.name + ' …' }; } }
    const lf = RW.Life.near(p, bd); if (lf) best = lf.best;
    return best || RW.Disco.near() || RW.Umgang.near(p);
  }
  function cmdList() {
    if (G.build) return RW.Build.cmds();
    if (G.sub === 'tanz') return [{ icon: '💃', label: 'Mit der Crowd', run: () => RW.Disco.tanz('crowd') }].concat(RW.Tanz.LIST.map(k => ({ icon: '💃', label: RW.Tanz.name(k), run: () => RW.Disco.tanz('t_' + k) })), [{ icon: '◀', label: 'Zurück', run: () => { G.sub = null; renderCmd(); } }]);
    if (G.sub === 'emote') return [{ icon: '💃', label: 'Tänze …', run: () => { if (touch) { G.sub = null; RW.Disco.toggle(); } else { G.sub = 'tanz'; G.cmdSel = 0; } renderCmd(); } }].concat(D.EMOTES.filter(e => !e.tanz && (e.free || owns(e.shop)) && (!e.real || G.player.fig.people)).map(e => ({ icon: e.icon, label: e.name, run: () => emote(e.id) }))).concat(touch ? [{ icon: '🗨️', label: 'Sagen …', run: () => { G.sub = 'say'; G.cmdSel = 0; renderCmd(); } }] : [], [{ icon: '🤳', label: 'Posen …', run: () => { G.sub = null; RW.Szene.poses(); } }, { icon: '◀', label: 'Zurück', run: () => { G.sub = null; G.cmdSel = 1; renderCmd(); } }]);
    if (G.sub === 'say') return D.PHRASES.map((t, i) => ({ icon: '🗨️', label: t, run: () => say(i) })).concat([{ icon: '◀', label: 'Zurück', run: () => { G.sub = null; G.cmdSel = 3; renderCmd(); } }]);
    const n = G.near;
    return [
      { icon: '✋', label: n ? n.label : 'Aktion', dis: !n, run: act, act: true },
      { icon: '📱', label: 'Handy', run: () => RW.Handy.open() }, { icon: '👁️', label: 'Durchblick (Stadt hacken)', run: () => RW.Hack.ein() }, { icon: '🎨', label: 'Graffiti sprühen', run: () => RW.Dinge.graffiti() }, ...RW.Tuning.cmds(), ...RW.Welt.cmds(), ...RW.Podcast.cmds(), { icon: '🧸', label: 'Spielzeugkiste', run: () => RW.Welt.box() },
      ...RW.Rad.cmds(), ...RW.Koerper.cmds(), ...RW.Macht.cmds(), ...RW.Szene2.cmds(), ...RW.Action.cmds(), ...RW.Leben.cmds(), ...RW.Knast.cmds(), ...RW.Unter.cmds(), ...RW.Story.cmds(),
      ...RW.Snacks.cmds(),
      { icon: '💃', label: 'Tanzen', run: () => RW.Disco.toggle() },
      { icon: '💃', label: 'Emotes', run: () => { G.sub = 'emote'; G.cmdSel = 0; renderCmd(); } },
      { icon: '💬', label: 'Chat', run: () => roomChat(true) },
      { icon: '🗨️', label: 'Sagen', run: () => { G.sub = 'say'; G.cmdSel = 0; renderCmd(); } },
      { icon: '📻', label: 'Radio', run: openRadio },
      { icon: '🗺️', label: 'Karte', run: openMap },
      RW.Life.canWork() ? { icon: '💼', label: 'Schicht beginnen', run: () => RW.Life.shift() } : { icon: '❤️', label: 'Leben', run: () => RW.Life.open() },
      G.area && G.area.id === 'home' ? { icon: '🔨', label: 'Bauen', run: () => RW.Build.start() } : G.area && G.area.visit ? { icon: G.area.liked ? '💖' : '❤️', label: G.area.liked ? 'Gefällt dir (' + (G.area.likes | 0) + ')' : 'Raum liken (' + (G.area.likes | 0) + ')', run: () => RW.Social.like() } : { icon: '🏠', label: 'Räume', run: () => RW.Social.openRooms() },
      ...RW.Community.cmds(),
      ...[RW.PetLife.cmd()].filter(Boolean),
      ...RW.LiveCity.cmds(),
      ...RW.Venues.cmds(),
      { icon: '☰', label: 'Menü', run: () => openPanel('pMenu') }
    ];
  }
  function renderCmd() {
    const L = cmdList(); G.cmdSel = clamp(G.cmdSel, 0, L.length - 1);
    $('cmd').classList.toggle('sub', !!G.sub);
    $('cmdTitle').textContent = G.sub === 'emote' ? 'Emotes' : G.sub === 'say' ? 'Sagen' : 'Befehle';
    $('cmdList').innerHTML = L.map((c, i) => `<button type="button" data-i="${i}" class="${i === G.cmdSel ? 'sel' : ''}${c.act && !c.dis ? ' hot' : ''}"${c.dis ? ' aria-disabled="true"' : ''}><span>${esc(RW.UI.plain(c.label))}</span></button>`).join('');
    if (G.cmdSel !== G.cmdOld && (!touch || G.sub)) { G.cmdOld = G.cmdSel; const s = $('cmdList').querySelector('.sel'); if (s) s.scrollIntoView({ block: 'nearest' }); }
  }
  function moveSel(d) { const L = cmdList(); G.cmdSel = $('cmd').classList.contains('open') || G.sub || G.build ? (G.cmdSel + d + L.length) % L.length : d > 0 ? 1 : 0; RW.UI.cmd(); renderCmd(); }
  function runCmd(i) { const L = cmdList(), c = L[i]; if (!c) return; G.cmdSel = i; if (c.dis) { renderCmd(); return; } c.run(); if (!G.sub && !G.build) RW.UI.shut(); renderCmd(); }

  // ---------------------------------------------------------------- Aktionen
  function act2(it) { const was = G.near; G.near = it; act(); G.near = was; }
  function act() {
    if (RW.Story.press()) return;
    if (G.build) return RW.Build.apply();
    const it = G.near;
    if (!it && G.player.hold && !G.busy && RW.Snacks.KINDS[G.player.hold]) return RW.Snacks.eat();   // A-Taste: Gekauftes essen/trinken
    if (!it || G.busy) return;
    stopEmote();
    if (it.kind === 'lifeObj' || it.kind === 'lifeStop' || it.kind === 'lifeShift') return RW.Life.act(it);
    if (it.kind === 'buildStart') return RW.Build.start();
    if (it.kind === 'wc') return RW.Life.doInt('toilet');
    if (it.kind === 'klau') return RW.Klau.klau(it.q); if (RW.Umgang.act(it)) return;
    if (it.kind === 'car') return RW.Klau.knack(it.car) || carIn(it.car);
    if (it.kind === 'exitcar') return carOut(); if (it.kind === 'tune') return RW.Tuning.auf(G.drive);
    if (it.kind === 'door') { G.lastDoor = it; return enter(it.to === 'club' ? 'club:' + it.station : it.to); }
    if (it.kind === 'exit') return enter('city', G.area.visit ? null : exitSpot(G.area));
    if (RW.Rad.act(it) || RW.Volk.act(it) || RW.Star.act(it) || RW.Podcast.act(it) || RW.Faden.act(it) || RW.Welt.act(it) || RW.Strasse.act(it) || RW.Leben.act(it) || RW.Knast.act(it) || RW.Unter.act(it) || RW.Pride.act(it)) return;
    if (it.kind === 'npc') return talk(it.npc);
    if (it.kind === 'talk') { const dj = G.area.npcs.find(n => n.kind === 'dj'); if (dj) return talk(dj); }
    if (it.kind === 'radio') return openRadio();
    if (it.kind === 'wish') { quest('wish', 1); return RW.Site.openWish(it.station); }
    if (it.kind === 'charts') return RW.Site.openCharts(it.station || '');
    if (it.kind === 'chat') return openChat();
    if (it.kind === 'station') return RW.Site.openStation(it.station);
    if (it.kind === 'player') return playerMenu(it.r);
    if (it.kind === 'merch') return openMerch();
    if (it.kind === 'salon') return openSalon();
    if (it.kind === 'tattoo') return openTattoo();
    if (it.kind === 'bus') return openBus();
    if (it.kind === 'petshop') return RW.PetLife.openShop();
    if (RW.Story.act(it) || RW.Action.act(it) || RW.Future.act(it) || RW.Szene.act(it)) return;
    if (RW.LiveCity.act(it)) return;
    if (RW.Esc.act(it)) return;
    if (RW.EscMuseum.act(it)) return;
    if (RW.Snacks.act(it)) return;
    if (RW.Fest.act(it)) return;
    if (RW.Photo.act(it)) return;
    if (RW.Districts.act(it)) return;
    if (RW.Studio.act(it)) return;
    if (RW.Venues.act(it)) return;
    if (it.kind === 'dive') return dive();
    if (it.kind === 'cafe' && !it.go) return RW.Life.choice(it.label.replace(/^\S+\s/, ''), '', [{ icon: '☕', label: 'Etwas essen und trinken', run: () => { openPanel(null); act2(Object.assign({}, it, { go: 1 })); } }, { icon: '🚽', label: 'Toilette benutzen', run: () => RW.Life.doInt('toilet') }, { icon: '🧼', label: 'Hände waschen', run: () => RW.Life.doInt('washHands') }]);
    if (it.kind === 'cafe') { RW.Life.effect({ hunger: 35, fun: 8, social: 4, energy: 8 }, 'fullbelly'); bubble(G.player, '☕ Mmh, lecker!', 3); emote('cheer'); if (!S.cafeT || Date.now() - S.cafeT > 3600000) { S.cafeT = Date.now(); spark(2, 'Kaffee im Café Funkwelle'); } return; }
    if (it.kind === 'social') return RW.Site.openSocial();
    if (it.kind === 'mitmach') return RW.Site.openMitmach();
    if (it.kind === 'kiosk') return RW.Site.openMagazin();
    if (it.kind === 'game') { RW.Life.effect({ fun: 30 }); return launchGame(it.game); }
  }
  // ---------------------------------------------------------------- Mall: Merch, Friseur, Tattoo
  function pay(price, what) { if (S.sparks < price) { toast('Dir fehlen noch ' + (price - S.sparks) + ' Funken ✨'); return false; } S.sparks -= price; hud(); save(); sfx(520); if (what) toast(what); return true; }
  function openMerch() {
    $('merchSparks').textContent = S.sparks;
    $('merchList').innerHTML = RW.Style.MERCH.map(m => { const own = owns(m.id), on = S.look.print === m.slug && S.look.topStyle === m.style && S.look.top === m.color; return `<button type="button" class="item${own ? ' own' : ''}" data-m="${m.id}"><img src="assets/logos/${m.slug}.jpg" alt=""><b>${esc(m.name)}</b><small>${on ? '✔ trägst du gerade' : own ? 'anziehen' : m.price + ' ✨'}</small></button>`; }).join('');
    openPanel('pMerch');
  }
  function openSalon() {
    $('salonStyles').innerHTML = D.HAIR.map(h => `<button type="button" class="${S.look.hair.style === h.id ? 'on' : ''}" data-hs="${h.id}">${esc(h.name)}</button>`).join('');
    $('salonColors').innerHTML = RW.Style.SALON_COLORS.map(c => `<button type="button" class="sw2${S.look.hair.color === c ? ' on' : ''}" data-hc="${c}" style="background:${c}" aria-label="Haarfarbe ${c}"></button>`).join('');
    $('salonBeard').hidden = S.look.body !== 'm';
    $('salonBeard').textContent = S.look.beard ? '🪒 Bart abrasieren (15 ✨)' : '🧔 Bart wachsen lassen (15 ✨)';
    openPanel('pSalon');
  }
  function openTattoo() {
    const ST = RW.Style, tt = S.look.tattoos || [];
    if (!G.tatPlace) G.tatPlace = 'ur';
    $('tatPlace').innerHTML = ST.PLACES.map(pl => { const has = tt.find(t => t.p === pl.id), d = has && ST.TATTOOS.find(x => x.id === has.d); return `<button type="button" class="${G.tatPlace === pl.id ? ' on' : ''}" data-tp="${pl.id}">${esc(pl.name)}${d ? ' · ' + esc(d.name) : ''}</button>`; }).join('');
    $('tatList').innerHTML = ST.TATTOOS.map(t => `<button type="button" class="item" data-td="${t.id}"><canvas data-tcv="${t.id}" width="96" height="96"></canvas><b>${esc(t.name)}</b><small>${t.price} ✨</small></button>`).join('');
    $('tatList').querySelectorAll('canvas').forEach(cv => cv.getContext('2d').drawImage(ST.tattoo(cv.dataset.tcv), 0, 0, 96, 96));
    $('tatRemove').hidden = !tt.find(t => t.p === G.tatPlace);
    $('tatHint').textContent = S.look.topStyle === 'long' ? 'Tipp: Mit langen Ärmeln sieht man Tattoos am Arm nicht – im Avatar-Studio T-Shirt oder Tanktop wählen.' : 'Wähle eine Stelle und ein Motiv. Weglasern kostet 10 Funken.';
    openPanel('pTattoo');
  }
  function openBus() {
    const here = G.area.id;
    $('busList').innerHTML = [['city', '🏙️ RicoReWi City (Platz)'], ['pool', '🏖️ Freibad (Süden)'], ['fest', '🎡 Festplatz (Westen)'], ['park', '🌳 Stadtpark (Norden)'], ['beach', '🏝️ Strand (Osten)'], ['neo', '🌃 Neo City (Nordwesten)'], ['nexus', '💜 Nexus Lounge'], ['pride', '🌈 Regenbogenviertel (Südwesten)'], ['kiez', '🌃 Kiez-Meile'], ['garten', '🏰 Märchengarten (Nordosten)']].filter(x => x[0] !== here).map(x => `<button type="button" data-bus="${x[0]}">${x[1]}</button>`).join('') + '<p class="hint">Freibad und Festplatz erreichst du auch zu Fuß – folge den Wegweisern.</p>';
    openPanel('pBus');
  }
  async function restyle(change, price, what) {
    if (!pay(price, what)) return false;
    change(S.look); save(); await rebuildPlayer();
    return true;
  }
  async function dive() {
    const p = G.player; openPanel(null);
    p.pos.set(-13.2, 0, -6); p.y = 3.12; p.vy = 0; p.ry = Math.PI / 2; bubble(p, '3 … 2 … 1 …', 1.5);
    await new Promise(r => setTimeout(r, 900)); p.vy = 6; p.jumping = true; p.fig.play('jump', { fade: 0.05 });
    const t0 = performance.now(), go = () => { const k = Math.min(1, (performance.now() - t0) / 900); p.pos.x = -13.2 + k * 4.5; if (k < 1) requestAnimationFrame(go); }; go();
    quest('emote', 1); if (S.diveDay !== today2()) { S.diveDay = today2(); spark(5, 'Sprung vom Turm!'); }
  }

  // ---------------------------------------------------------------- Autofahren (Arcade: das Auto fährt in Stick-Richtung, Kamera folgt)
  function carPush(a, pos, r, ohne) {
    for (const car of a.cars || []) {
      if (ohne === undefined ? car === G.drive : car === ohne) continue;
      const c = Math.cos(car.ry), s2 = Math.sin(car.ry), dx = pos.x - car.pos.x, dz = pos.z - car.pos.z;
      const lx = dx * c - dz * s2, lz = dx * s2 + dz * c, hw = (car.hw || 1) + r, hl = (car.hl || 2.2) + r;   // Auto lokal: Breite x, Länge z
      if (Math.abs(lx) < hw && Math.abs(lz) < hl) {
        let nx = lx, nz = lz; if (hw - Math.abs(lx) < hl - Math.abs(lz)) nx = Math.sign(lx || 1) * hw; else nz = Math.sign(lz || 1) * hl;
        pos.x = car.pos.x + nx * c + nz * s2; pos.z = car.pos.z - nx * s2 + nz * c; return true;
      }
    }
    return false;
  }
  // Andere Spieler im Auto: Figur ausblenden, Auto an ihre Position hängen
  function remoteCar(r, on) {
    if (!r.fig || !E.carModels) return; if (RW.Rad.remote(r, on)) on = false;
    if (on && !r.car) { r.car = r.code === 21 || r.code === 20 ? RW.Macht.wagen(r.code) : E.carClone(['sedan', 'compact', 'hatchback'][r.id.length % 3], ['#ff3d8b', '#22d3ee', '#ffd45a', '#2fd3a0'][r.id.charCodeAt(0) % 4]); r.fig.root.children.forEach(c => { c.visible = false; }); r.fig.root.add(r.car); }
    else if (!on && r.car) { r.fig.root.remove(r.car); r.car = null; r.fig.root.children.forEach(c => { c.visible = true; }); }
  }
  function carIn(car) {
    const p = G.player; G.drive = car; car.v = 0; car.ry = car.m.rotation.y;
    p.fig.root.visible = false; p.pos.set(car.pos.x, 0, car.pos.z); p.ry = car.ry; p.y = 0; p.vy = 0; if (car.rad) { RW.Rad.auf(car); sfx(160); G.drivenT = 0; return renderCmd(); }
    if (G.cam.dist < 7.5) G.cam.zuFuss = G.cam.dist; G.cam.dist = Math.max(G.cam.dist, 7.5); G.cam.pitch = Math.max(G.cam.pitch, .24); sfx(160); if (car.fly) { car.vy = 0; toast(touch ? '🛸 Stick lenkt, ▲ steigt, ▼ sinkt – zum Aussteigen landen' : '🛸 WASD lenkt, Leertaste steigt, C sinkt, Shift = Schub – zum Aussteigen landen', 4600); }
    else toast(touch ? '🚗 Los geht’s! Der Stick lenkt und gibt Gas. Sprungknopf halten = Handbremse zum Driften' : '🚗 Los geht’s! WASD lenkt, Shift = Vollgas, Leertaste = Handbremse, E = aussteigen');
    G.drivenT = 0; renderCmd();
  }
  G.carIn = car => carIn(car); G.carPush = (a, q, r) => carPush(a, q, r); G.carPush2 = (a, q, r, ohne) => carPush(a, q, r, ohne || null); G.carOut = f => carOut(f);
  /** aussteigen; force: auch in der Luft (Explosion, Schnellreise) – die Figur steht dann unten, das Auto sinkt */
  function carOut(force) {
    const p = G.player, car = G.drive; if (!car || car.air && !force) return;
    if (!car.air && car.fly && car.pos.y > 1.5 && !force) return toast('🛸 Hier oben ist kein Ausgang – lande auf der Straße');
    car.air = false; if (car.fly) car.m.rotation.x = car.m.rotation.z = 0; p.y = 0;
    G.drive = null; car.v = 0; if (car.rad) RW.Rad.ab(car);
    const sx = Math.cos(car.ry), sz = -Math.sin(car.ry);   // Fahrerseite (links)
    p.pos.set(car.pos.x + sx * 1.9, 0, car.pos.z + sz * 1.9); if (car.pos.z < -262) p.y = Math.max(0, car.pos.y); collide(G.area, p.pos, 0.35, p.y > 3 ? p.y : 0);
    p.fig.root.visible = true; p.ry = car.ry; G.cam.dist = G.cam.zuFuss || 3.4; G.cam.pitch = Math.min(G.cam.pitch, .16); sfx(260); renderCmd();
  }
  function driveCar(dt, mx, mz, mag) {
    const p = G.player, a = G.area, car = G.drive, boost = keys.ShiftLeft || keys.ShiftRight || inp.padSprint;
    if (car.fly) { RW.Future.fly(dt, mx, mz, mag, boost); return nearUpdate(); }
    const ox = car.pos.x, oz = car.pos.z; RW.Fahr.fahre(car, dt, mx, mz, mag, boost);
    const nord = a.id === 'city' && RW.Nord, steil = nord && !car.rad && !RW.Nord.fahrwerk(car, dt, ox, oz); const before = car.pos.clone(); collide(a, car.pos, car.rad ? .5 : 1.3, car.pos.y > 3 ? car.pos.y : 0); const hit = carPush(a, car.pos, car.rad ? .1 : 1.0) || before.distanceTo(car.pos) > 0.01 || steil;
    RW.Action.carHits(car, ox, oz);
    if (hit && Math.abs(car.v) > 6) { bubble(p, '💥 Rums!', 1.2); RW.Action.crash(car, Math.abs(car.v)); }
    if (G.drive !== car) return;
    if (hit) car.v *= 0.4;
    if (!car.rad) car.m.position.copy(car.pos); car.m.rotation.y = car.ry;
    RW.Fahr.haltung(car, dt, hit);
    p.pos.set(car.pos.x, 0, car.pos.z); p.ry = car.ry; p.speed = Math.abs(car.v); if (a.id === 'city') p.y = car.rad ? a.groundAt(car.pos.x, car.pos.z) < 0 ? 0 : a.groundAt(car.pos.x, car.pos.z) : car.pos.y;
    G.drivenT = (G.drivenT || 0) + Math.abs(car.v) * dt;
    if (G.drivenT > 300) { G.drivenT = 0; spark(3, 'Spritztour durch RicoReWi City'); }
    nearUpdate();
  }

  // Miteinander (wie im Club): Herz schenken, abklatschen, anstoßen, zusammen tanzen, Freunde merken
  const SOCIAL = { heart: { icon: '❤️', me: 'hat dir ein Herz geschenkt!', other: 'schenkt ein Herz an', anim: 'yes' }, five: { icon: '✋', me: 'klatscht mit dir ab!', other: 'klatscht ab mit', anim: 'yes' }, toast: { icon: '🥂', me: 'stößt mit dir an!', other: 'stößt an mit', anim: 'arms' }, dance: { icon: '💃', me: 'will mit dir tanzen!', other: 'tanzt mit', anim: 'dance' } };
  function playerMenu(r) {
    if (r.zwei) return RW.Zwei.abklatschen();
    const fr = S.friends && S.friends[r.id];
    G.talk = { n: { name: r.name, fig: r.fig, pos: r.pos, ry: r.ry, kind: 'player' }, i: 0, lines: [{ t: (fr ? '⭐ Dein Freund ' : '') + r.name + ' ist hier. Was möchtest du machen?', btns: [
      ...Object.entries(SOCIAL).filter(([k]) => k !== 'dance').map(([k, v]) => ({ label: v.icon + ' ' + { heart: 'Herz schenken', five: 'Abklatschen', toast: 'Anstoßen' }[k], primary: k === 'heart', run: () => socialDo(k, r) })),
      { label: '💃 Zum Tanz auffordern', run: () => { closeTalk(); RW.Community.danceMenu(r); } },
      { label: '💎 Rarität verschenken', run: () => { closeTalk(); RW.Szene.giftRare(r); } },
      { label: '👤 Profil, Nachricht, Geschenk', run: () => { closeTalk(); RW.Social.openProfile(r.id, r.name); } },
      { label: '🔇 Ausblenden', run: () => { ON.muted.add(r.id); closeTalk(); } }] }] };
    showTalk();
  }
  function socialDo(k, r) {
    const v = SOCIAL[k]; ON.event('social', k + ':' + r.id); closeTalk();
    if (k === 'dance') emote('dance'); else { G.player.fig.play(v.anim, { once: true, restart: true }); G.player.emote = { id: k, loop: false }; G.player.emoteT = 1.6; }
    bubble(G.player, v.icon + ' ' + r.name, 3); quest('emote', 1);
    G.player.ry = Math.atan2(r.pos.x - G.player.pos.x, r.pos.z - G.player.pos.z);
  }
  function onSocial(r, v) {
    if (RW.Community.onSocial(r, String(v))) return;
    if (RW.LiveCity.onSocial(r, String(v))) return;
    const m = /^(heart|five|toast|dance):([a-f0-9]{10})$/.exec(String(v)); if (!m) return; const k = m[1], to = m[2], def = SOCIAL[k];
    if (to === ON.id) { toast(def.icon + ' ' + r.name + ' ' + def.me, 3500); bubble(r, def.icon, 3); if (k === 'heart') { S.hearts = (S.hearts || 0) + 1; if ((S.heartsDay || '') !== today2()) { S.heartsDay = today2(); S.heartsGot = 0; } if ((S.heartsGot || 0) < 10) { S.heartsGot = (S.heartsGot || 0) + 1; S.sparks += 1; hud(); } save(); } }
    else { const t = ON.remotes[to]; bubble(r, def.icon + ' ' + (t ? t.name : ''), 3); }
  }
  function openChat() { RW.Site.openChat(G.area && G.area.station || ''); }
  function openLink(url, what) { openWeb(url, what); }
  /** Spiel-Fenster: fremde Seiten bleiben im Spiel (Bereich über der Welt, Schließen führt zurück) */
  function openWeb(url, title) {
    if (!/^https?:\/\//i.test(url || '')) return;
    const yt = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(url);
    if (yt && RW.EscMuseum) { openPanel(null); RW.EscMuseum.watch(yt[1], title); return; }
    $('webTitle').textContent = title || new URL(url).hostname;
    $('webFrame').src = url; openPanel('pWeb');
  }
  G.openWeb = openWeb;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const u = a.getAttribute('href') || ''; if (!/^https?:\/\//i.test(u) || a.hasAttribute('data-ext') || a.closest('#escBody')) return;
    try { if (new URL(u).origin === location.origin) return; } catch (x) { return; }
    e.preventDefault(); openWeb(u, a.textContent.trim().slice(0, 60));
  }, true);
  function launchGame(g) {
    if (G.area && G.area.id === 'arcade') quest('arcade', 1);
    saveNow();
    $('fade').classList.add('on'); $('fadeTxt').textContent = g.title + ' startet …';
    setTimeout(() => { location.href = gameUrl(g); }, 350);
  }
  function jump() { if (RW.Rad.mit) return RW.Rad.aus(); if (G.drive || RW.Action.frozen) return; const p = G.player, gy = p && G.area && G.area.groundAt ? G.area.groundAt(p.pos.x, p.pos.z) : 0; if (p && p.y <= gy + 0.001 && !G.busy && !p.swimming) { p.vy = 5.2; p.fig.play('jumpStart', { once: true, fade: 0.08 }); p.jumping = true; stopEmote(true); } }
  function emote(id) {
    const e = D.EMOTES.find(x => x.id === id); if (!e) return;
    const p = G.player; p.emote = e; p.emoteT = e.loop ? 1e9 : 2.2; p.fig.play(e.anim, { once: !e.loop, restart: true, fade: 0.15 });
    quest('emote', 1);
  }
  // Zusammen tanzen (wie in Club Cooee): Figur und Gegenüber tanzen synchron zueinander gedreht
  function pairDance(n) {
    closeTalk(); const p = G.player, an = 't_' + RW.Tanz.LIST[(Math.random() * RW.Tanz.LIST.length) | 0];
    const dx = n.pos.x - p.pos.x, dz = n.pos.z - p.pos.z, d = Math.hypot(dx, dz) || 1;
    p.pos.set(n.pos.x - dx / d * 1.1, 0, n.pos.z - dz / d * 1.1); p.ry = Math.atan2(dx, dz); n.ry = p.ry + Math.PI; n.fig.root.rotation.y = n.ry;
    p.emote = { id: 'pair', anim: an, loop: true }; p.emoteT = 1e9; p.fig.play(an, { restart: true, fade: 0.2 });
    n.talking = true; n.pairT = 24; n.fig.play(an, { restart: true, fade: 0.2 }); G.pair = n;
    bubble(n, ['Na klar, lass tanzen! 💃', 'Yes! 🕺', 'Ich liebe diesen Song! 🎶'][(Math.random() * 3) | 0], 3); quest('dance', 1); RW.Life.effect({ social: 8, fun: 6 });
  }
  function pairTick(dt) {
    const n = G.pair; if (!n) return; n.pairT -= dt;
    if (n.pairT <= 0 || !G.player.emote || G.player.emote.id !== 'pair') { G.pair = null; n.talking = false; n.fig.play(n.anim || 'idle', { fade: 0.3 }); if (n.pairT <= 0) { stopEmote(); bubble(n, 'Das war super! 🥰', 3); } }
  }
  function stopEmote(silent) { const p = G.player; if (p && p.emote) { p.emote = null; if (!silent) p.fig.play('idle'); } }
  // ---------------------------------------------------------------- Raum-Chat (frei, flüchtig: nichts wird gespeichert)
  const CF = () => root.AnMaChaChatFilter;
  function chatClean(v) { const t = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 140); if (!t) return ''; const f = CF(); return f ? f.mask(t) : t; }
  function chatLine(who, text, me) {
    const log = $('rchatLog'), el = document.createElement('div');
    el.className = 'ln' + (me ? ' me' : ''); el.innerHTML = '<b>' + esc(who) + ':</b> ' + esc(text);
    log.appendChild(el); while (log.children.length > 40) log.firstChild.remove();
    log.scrollTop = log.scrollHeight; log.hidden = false;
    setTimeout(() => el.classList.add('old'), 25000);
  }
  let chatLast = 0;
  function roomChat(open) {
    const bar = $('rchat'); bar.classList.toggle('open', !!open); $('rchatLog').hidden = false;
    if (open) { $('rchatIn').value = ''; $('rchatMsg').textContent = ''; const f = () => { if (document.activeElement !== $('rchatIn')) $('rchatIn').focus({ preventScroll: true }); }; f(); setTimeout(f, 30); setTimeout(f, 150); } else { $('rchatIn').blur(); $('rchatMsg').textContent = ''; }
  }
  function sendRoom() {
    const inp = $('rchatIn'), raw = inp.value.replace(/\s+/g, ' ').trim(); if (!raw) return roomChat(false);
    const f = CF(), ck = f ? f.check(raw) : { ok: true, text: raw };
    if (!ck.ok) { $('rchatMsg').textContent = '⚠️ ' + ((f && f.REASON && f.REASON[ck.reason]) || 'Bitte freundlich bleiben – keine Links, Kontaktdaten oder Beleidigungen.'); return; }
    if (/(https?:|www\.|\.(de|com|net|org)\b|@\w|\d{5,})/i.test(raw)) { $('rchatMsg').textContent = '⚠️ Links, Kontaktdaten und Nummern gehen hier nicht.'; return; }
    if (Date.now() - chatLast < 1600) { $('rchatMsg').textContent = '⏳ Kurz durchatmen …'; return; }
    chatLast = Date.now(); const t = (ck.text || raw).slice(0, 140);
    bubble(G.player, t, 6); chatLine('Du', t, true); ON.event('msg', t); quest('chat', 1); RW.Life.effect({ social: 3 }); RW.Venues.onChat && RW.Venues.onChat('Du', t, true);
    inp.value = ''; $('rchatMsg').textContent = '';
    if (touch) roomChat(false);
  }

  /** fertiger Satz aus einem Knopf (LED-Wand, Crew-Coup) in den Raum-Chat, gleiche Regeln wie beim Tippen */
  function sendText(raw) { const f = CF(), ck = f ? f.check(raw) : { ok: true, text: raw }; if (!ck.ok) return false; if (Date.now() - chatLast < 1600) return false; chatLast = Date.now(); const t = (ck.text || raw).slice(0, 140); bubble(G.player, t, 6); chatLine('Du', t, true); ON.event('msg', t); return true; }
  function say(i) { const txt = D.PHRASES[i]; bubble(G.player, txt); chatLine('Du', txt, true); ON.event('say', i); G.sub = null; G.cmdSel = 0; }

  // Sprechblasen über Figuren (HTML, scharf auf jedem Bildschirm)
  const bubbles = new Map();
  function bubble(owner, txt, ms) {
    if (owner && owner.fig && /[a-zäöü]{2}/i.test(txt)) RW.Gesicht.rede(owner.fig, Math.min(ms || 3, .4 + String(txt).length * .06));
    let b = bubbles.get(owner);
    if (!b) { b = { el: document.createElement('div') }; b.el.className = 'bubble'; $('labels').appendChild(b.el); bubbles.set(owner, b); }
    b.el.textContent = txt; b.until = G.t + (ms || 4) ; b.el.hidden = false;
  }
  const V = new T.Vector3();
  function placeLabel(el, obj3, y) {
    const W = E.split ? E.split.w : innerWidth, H = E.split ? E.split.h : innerHeight, rand = E.split ? .98 : 1.2;
    obj3.getWorldPosition(V); V.y += y; V.project(E.camera);
    const vis = V.z < 1 && Math.abs(V.x) < rand && Math.abs(V.y) < rand;
    el.style.display = vis ? '' : 'none';
    if (vis) el.style.transform = `translate(-50%,-100%) translate(${(V.x * 0.5 + 0.5) * W}px,${(-V.y * 0.5 + 0.5) * H}px)`;
  }

  // Gespräche
  // Gespräche: Zeilen sind Text oder { t, btns: [{ label, run, primary }] }; Inhalte teils live (laut.fm, Wikipedia, Magazin)
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const fill = (tpl, o) => tpl.replace(/\{(\w+)\}/g, (_, k) => o[k] != null ? o[k] : '');
  const today2 = () => new Date().toDateString();
  async function fanLines(n, slug) {
    const st = D.station(slug), [song, lis] = await Promise.all([RW.Site.currentSong(slug), RW.Site.listeners(slug)]);
    const opts = D.FAN_LINES.filter(t => (!/\{song\}/.test(t) || song) && (!/\{listeners\}/.test(t) || lis));
    const out = [fill(pick(opts), { st: st.name, song: song && song.title, artist: song && song.artist, listeners: lis })];
    if (song && Math.random() < 0.7) { const f = await RW.Site.wikiFact(song.artist); if (f) out.push({ t: '🎓 Wusstest du? ' + f.text + ' (Quelle: Wikipedia)' }); }
    out.push({ t: 'Hör doch mal rein – oder komm mit in den Club!', btns: [
      { label: '📻 ' + st.name + ' hören', primary: true, run: () => { S.fav = slug; save(); if (!G.area.station) setRadio(slug); toast('📻 ' + st.name + ' läuft'); closeTalk(); } },
      ...(G.area.id === 'club:' + slug ? [{ label: '💃 Mittanzen', run: () => { closeTalk(); emote('dance'); } }] : [{ label: '🚪 Zum Club', run: () => { closeTalk(); gotoArea('club:' + slug); } }]) ] });
    return out;
  }
  async function buildLines(n) {
    if (n.lines) return n.lines;
    const inClub = G.area.id.startsWith('club:') ? D.station(G.area.id.slice(5)) : null;
    if (n.team) {
      const t = D.TEAM[n.team], sts = t.stations.map(x => D.station(x).name);
      const out = ['Hi, ich bin ' + t.name + ' – ' + t.role + ' im AnMaCha-Team (' + t.badge + ').', 'Bei uns kümmere ich mich um ' + t.tasks + '.', 'Ich bin Streammanager von ' + (sts.length > 1 ? sts.slice(0, -1).join(', ') + ' und ' + sts[sts.length - 1] : sts[0]) + '.'];
      if (inClub) { const song = await RW.Site.currentSong(inClub.slug); if (song) out.push('Gerade läuft hier „' + song.title + '“ von ' + song.artist + ' – gute Wahl, oder? 😄'); }
      if (n.kind === 'host') out.push(...D.HOST_TALK[n.host].slice(1));
      out.push({ t: 'Schön, dass du da bist! Schreib uns gern – wir freuen uns über jede Nachricht.', btns: [
        ...(n.kind === 'host' ? [{ label: '🎙️ Podcast: Kapitel und Aufnahme', primary: true, run: () => { closeTalk(); RW.Podcast.desk(); } }] : []),
        ...(inClub ? [{ label: '💖 Song wünschen', primary: n.kind !== 'host', run: () => { closeTalk(); RW.Site.openWish(inClub.slug); } }] : []),
        { label: '👥 Unser Team', run: () => openLink(D.TEAM_URL, 'Team-Seite') }] });
      return out;
    }
    if (n.kind === 'dj') {
      const song = await RW.Site.currentSong(inClub.slug), lis = await RW.Site.listeners(inClub.slug);
      const out = ['Willkommen im Club von ' + inClub.name + '! ' + inClub.desc, song ? 'Gerade läuft: „' + song.title + '“ von ' + song.artist + (lis ? ' – ' + lis + ' Leute hören zu!' : '.') : 'Hör rein – die Musik läuft live von ' + inClub.name + '.'];
      if (song) { const f = await RW.Site.wikiFact(song.artist); if (f) out.push('🎓 Kleiner Musikfakt: ' + f.text + ' (Quelle: Wikipedia)'); }
      out.push({ t: 'Stell dich auf die Tanzfläche und tanz mit – dafür gibt es Funken!', btns: [{ label: '💃 Tanzen', primary: true, run: () => { closeTalk(); emote('dance'); } }, { label: '💖 Wünschen', run: () => { closeTalk(); RW.Site.openWish(inClub.slug); } }] });
      return out;
    }
    if (n.kind === 'staff') {
      const sh = { merch: ['Hi! Hier gibt es Shirts und Hoodies mit den Logos aller Sender – frisch gedruckt.', openMerch, '👕 Merch ansehen'], salon: ['Willkommen bei Haarscharf! Neue Frisur oder neue Farbe? Setz dich!', openSalon, '💇 Frisur wählen'], tattoo: ['Hey! Bei Ink & Radio stechen wir echte Motive – Notenschlüssel, Radiowelle, Rose und mehr.', openTattoo, '🖋️ Motive ansehen'] }[n.shop];
      return [{ t: sh[0], btns: [{ label: sh[2], primary: true, run: () => { closeTalk(); sh[1](); } }] }];
    }
    if (n.kind === 'mannequin') return ['… (Die Schaufensterpuppe trägt Merch aus dem Store nebenan.)'];
    if (n.kind === 'superfan') {
      return [{ t: 'OMG, du bist es wirklich! 😍 Ich bin dein allergrößter Fan! Ich hab dich sofort erkannt!', btns: [
        { label: '✍️ Autogramm geben', primary: true, run: () => { n.calm = G.t + 180; bubble(n, 'Danke!!! Das häng ich mir übers Bett! 🥰', 4); n.fig.play('arms', { once: true }); spark(5, 'Autogramm für Fan-Fritzi'); closeTalk(); } },
        { label: '📸 Selfie machen', run: () => { n.calm = G.t + 120; bubble(n, 'Cheeeese! 📸 Das poste ich sofort!', 4); n.fig.play('yes', { once: true }); emote('wave'); spark(3, 'Selfie mit Fan'); closeTalk(); } },
        { label: '🙏 Bitte lass mich kurz in Ruhe', run: () => { n.calm = G.t + 300; bubble(n, 'Okay, okay … bis später! 👋', 3); closeTalk(); } }] }];
    }
    if (n.kind === 'journalist') {
      const j = n.journo, done = S.interviews && S.interviews[j.id] === today2();
      if (done) {
        const art = await RW.Site.latestArticle(), song = G.radio ? await RW.Site.currentSong(G.radio) : null, f = song ? await RW.Site.wikiFact(song.artist) : null;
        return [(f ? '🎓 Musikfakt zum Song im Radio: ' + f.text + ' (Quelle: Wikipedia)' : 'Danke nochmal für das Interview vorhin!'), { t: art ? '📰 Neu im Magazin: „' + art.title + '“' : 'Schau mal ins Magazin – da steht immer was Neues!', btns: [{ label: '📰 Magazin lesen', primary: true, run: () => { closeTalk(); RW.Site.openMagazin(); } }] }];
      }
      const q = pick(D.INTERVIEW), answers = q.a === 'stations' ? D.STATIONS.slice().sort(() => Math.random() - 0.5).slice(0, 4).map(x => x.name) : q.a;
      return [{ t: 'Hallo! Ich bin ' + j.name + ', ' + j.job + '. Hast du kurz Zeit für ein Interview? 🎤', btns: [
        { label: '🎤 Klar!', primary: true, run: () => { G.talk.i++; showTalk(); } }, { label: 'Gerade nicht', run: () => { n.calm = G.t + 240; closeTalk(); } }] },
      { t: '„' + q.q + '“', btns: answers.map(ans => ({ label: ans, run: async () => {
        S.interviews = Object.assign({}, S.interviews, { [j.id]: today2() }); save(); spark(10, 'Interview mit ' + j.name);
        const me = G.talk, end = art => ({ t: art ? '📰 Übrigens neu im Magazin: „' + art.title + '“' : 'Schau mal ins Magazin – da steht immer was Neues!', btns: [{ label: '📰 Magazin lesen', primary: true, run: () => { closeTalk(); RW.Site.openMagazin(); } }] });
        me.lines = ['„' + ans + '“ – super Antwort, das notiere ich mir! ✍️ Vielleicht landest du ja im Magazin. 😉', end(null)]; me.i = 0; showTalk();
        // Musikfakt und Magazin-Tipp nachladen (echt: Wikipedia, eigenes Magazin)
        const song = G.radio ? await RW.Site.currentSong(G.radio) : null, f = song ? await RW.Site.wikiFact(song.artist) : null, art = await RW.Site.latestArticle();
        if (G.talk !== me) return;
        me.lines = [me.lines[0], ...(f ? ['🎓 Für dich ein Musikfakt zum Song im Radio („' + song.title + '“): ' + f.text + ' (Quelle: Wikipedia)'] : []), end(art)]; if (me.i > 0) me.i = 1; showTalk(); } })) }];
    }
    if (n.kind === 'guest') {
      const gs = n.guest;
      if (!gs.game) return gs.lines.slice();
      return gs.lines.slice(0, -1).concat([{ t: gs.lines[gs.lines.length - 1], btns: [{ label: '🎮 ' + gs.game.title + ' spielen', primary: true, run: () => launchGame(gs.game) }] }]);
    }
    if (n.fan) return fanLines(n, n.fan);
    const st = D.STATIONS[(n.talk * 3 + new Date().getDate()) % D.STATIONS.length];
    return [D.TALK[(n.talk + new Date().getDate()) % D.TALK.length].replace('{st}', st.name)];
  }
  async function talk(n) {
    G.talk = { n, lines: ['…'], i: 0 };
    n.wasRy = n.ry; n.talking = true; n.ry = Math.atan2(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z); n.fig.root.rotation.y = n.ry;
    if (n.kind !== 'dj' && n.kind !== 'dancer') n.fig.play('yes', { once: true });
    if (!n.talkedTo) { n.talkedTo = true; quest('talk', 1); RW.Life.effect({ social: 6 }); }
    showTalk();
    let lines; try { lines = await buildLines(n); } catch (e) { lines = ['Hallo! 👋']; }
    if (G.talk && G.talk.n === n) { G.talk.lines = lines; G.talk.i = 0; showTalk(); }
  }
  function showTalk() {
    const t = G.talk, l = t.lines[t.i], obj = typeof l === 'string' ? { t: l } : l;
    $('talkName').textContent = t.n.name + (t.n.team ? ' · ' + D.TEAM[t.n.team].badge : t.n.kind === 'journalist' ? ' · Presse' : t.n.kind === 'guest' ? (t.n.guest.from ? ' · aus „' + t.n.guest.from + '“' : ' · Gast aus „' + t.n.guest.game.title + '“') : t.n.fan ? ' · Fan von ' + D.station(t.n.fan).name : '');
    RW.Talk.person(t.n, obj);
    const lb = RW.Life.talkBtn(t.n), pd = t.n.fig && t.n.fig.people && G.player.fig.people && !(obj.btns || []).length && ['walker', 'stand', 'host'].includes(t.n.kind) ? { label: '💃 Zusammen tanzen', run: () => pairDance(t.n) } : null;
    const btns = (t.i >= t.lines.length - 1 && ['walker', 'stand', 'host', 'dancer'].includes(t.n.kind) && !t.n.team && obj.t !== '…' ? RW.Talk.replies(t.n) : []).concat(obj.btns || []).concat(lb ? [lb] : []).concat(pd ? [pd] : []), last = t.i >= t.lines.length - 1;
    $('talkBtns').innerHTML = btns.map((b, k) => `<button type="button" data-tb="${k}"${b.primary ? ' class="primary"' : ''}>${esc(RW.UI.plain(b.label))}</button>`).join('') + (btns.length && t.n.kind === 'journalist' && !last ? '' : `<button type="button" id="talkNext"${btns.length ? '' : ' class="primary"'}>${last ? 'Tschüss!' : 'Weiter'}</button>`);
    $('talkBtns').onclick = e => { const b = e.target.closest('[data-tb]'); if (b) btns[+b.dataset.tb].run(); };
    if ($('talkNext')) $('talkNext').onclick = () => { if (!last) { t.i++; showTalk(); } else closeTalk(); };
    if (G.panel !== 'pTalk') openPanel('pTalk');
  }
  function closeTalk() { const t = G.talk; if (t) { t.n.talking = false; if (t.n.kind !== 'walker' && t.n.kind !== 'player' && t.n.kind !== 'superfan' && t.n.kind !== 'journalist' && t.n.kind !== 'guest') { t.n.ry = t.n.wasRy; t.n.fig.root.rotation.y = t.n.ry; t.n.fig.play(t.n.anim || 'idle'); } } G.talk = null; openPanel(null); }

  // ---------------------------------------------------------------- Radio
  // Kein crossOrigin: laut.fm-Streams senden keine CORS-Kopfzeilen – mit crossOrigin bliebe der Ton stumm.
  const audio = new Audio(); audio.preload = 'none'; audio.setAttribute('playsinline', '');
  G.radio = null;
  // Radio-Wächter: Ton weiter, falls der Browser/die App den Stream angehalten hat (z. B. nach Bereichswechsel ohne Fingertipp)
  const musicOn = () => RW.Music && RW.Music.active();
  setInterval(() => { if (!musicOn() && G.radio && S.music && G.started && audio.paused && audio.dataset.slug === G.radio) audio.play().catch(() => { radioBlocked = true; }); }, 3000);
  let radioBlocked = false;
  addEventListener('pointerdown', () => { if (!musicOn() && G.radio && S.music && G.started && audio.paused) { if (audio.dataset.slug !== G.radio || !audio.src) { audio.src = 'https://stream.laut.fm/' + G.radio; audio.dataset.slug = G.radio; } audio.play().then(() => { radioBlocked = false; }).catch(() => { }); } }, true);
  function setRadio(slug) {
    G.radio = slug; G.now = null;
    if (musicOn()) { audio.pause(); audio.dataset.slug = ''; radioChip(); return; }   // RicoReWi Music läuft statt Radio
    if (!slug || !S.music || !G.started) { audio.pause(); audio.removeAttribute('src'); try { audio.load(); } catch (e) { } }
    else if (audio.dataset.slug !== slug || audio.paused) { audio.src = 'https://stream.laut.fm/' + slug; audio.dataset.slug = slug; audio.volume = S.vol; audio.play().catch(() => { }); }
    if (!slug || !S.music) audio.dataset.slug = '';
    drawScreens(); pollNow(); radioChip();
  }
  function radioChip() {
    const st = G.radio ? D.station(G.radio) : null;
    $('now').hidden = !st;
    if (!st) return;
    $('nowSt').textContent = st.name + (S.music ? '' : ' (stumm)');
    $('nowSong').textContent = G.now && G.now.title ? G.now.artist + ' – ' + G.now.title : st.desc;
    $('nowLogo').src = 'assets/logos/' + st.slug + '.jpg';
  }
  async function pollNow() {
    const slug = G.radio; if (!slug) return;
    try {
      const r = await fetch('https://api.laut.fm/station/' + slug + '/current_song', { cache: 'no-store' }); if (!r.ok) throw 0;
      const j = await r.json(); if (G.radio !== slug) return;
      G.now = { slug, title: j.title || '', artist: (j.artist && j.artist.name) || '' };
    } catch (e) { G.now = null; }
    drawScreens(); radioChip();
  }
  function drawScreens() {
    const st = G.radio ? D.station(G.radio) : D.STATIONS[0];
    const draw = async (tex, big) => {
      if (!tex) return; const g = tex.userData.g, W = 1024, H = 512;
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b0d1c'); gr.addColorStop(1, st.color2 + '55'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = st.color; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
      const img = await E.logo(st.slug); if (img) { g.save(); E.roundRect(g, 40, 120, 270, 270, 36); g.clip(); g.drawImage(img, 40, 120, 270, 270); g.restore(); }
      g.textBaseline = 'alphabetic'; g.fillStyle = st.color; g.font = E.font(40); g.fillText(big ? 'JETZT LÄUFT' : 'JETZT IM CLUB', 350, 150);
      g.fillStyle = '#fff'; g.font = E.font(62); g.fillText(st.name, 350, 225, 640);
      const n = G.now && G.now.slug === st.slug ? G.now : null;
      g.font = E.font(44, 700); g.fillStyle = '#f2f4ff'; g.fillText(n && n.title ? n.title : st.desc, 350, 300, 640);
      g.font = E.font(38, 600); g.fillStyle = '#b8c0e0'; g.fillText(n && n.artist ? n.artist : 'live auf laut.fm', 350, 352, 640);
      g.font = E.font(30, 600); g.fillStyle = '#8a93b8'; g.fillText(S.music ? '🔊 Radio an – „Radio“ im Befehlsmenü' : '🔇 Radio aus – „Radio“ im Befehlsmenü', 350, 430, 640);
      tex.needsUpdate = true;
    };
    for (const k in G.areas) { const a = G.areas[k]; if (a.screen && (k === 'city' || a.station === G.radio)) draw(a.screen, k === 'city'); }
  }
  function openRadio() {
    const cur = G.radio || S.fav;
    $('radioList').innerHTML = D.STATIONS.map(st => `<button type="button" class="st${st.slug === cur ? ' on' : ''}" data-slug="${st.slug}" style="--c:${st.color}"><img src="assets/logos/${st.slug}.jpg" alt="" loading="lazy"><span><b>${esc(st.name)}</b><small>${esc(st.desc)}</small></span>${st.slug === S.fav ? '<em>★</em>' : ''}</button>`).join('');
    $('radioToggle').textContent = S.music ? '🔇 Radio aus' : '🔊 Radio an';
    $('radioVol').value = Math.round(S.vol * 100);
    $('radioHint').textContent = G.area && G.area.station ? 'Im Club läuft immer der Sender des Clubs. Dein Lieblingssender spielt in der Stadt und zu Hause.' : 'Wähle deinen Lieblingssender – er spielt in der Stadt, am Funkturm und zu Hause.';
    openPanel('pRadio');
  }

  // ---------------------------------------------------------------- Funken (Sammelobjekte)
  let sparkMesh = null;
  function spawnSparks() {
    const a = G.areas.city; if (!a) return;
    const tex = E.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,220,120,.95)'); gr.addColorStop(0.6, 'rgba(255,61,139,.35)'); gr.addColorStop(1, 'rgba(255,61,139,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const mat = new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    a.sparks = []; let tries = 0;
    while (a.sparks.length < 34 && tries++ < 2000) {
      const x = (Math.random() * 2 - 1) * 76, z = (Math.random() * 2 - 1) * 38;
      if (Math.hypot(x, z - 6) < 7) continue;
      if (a.colliders.some(c => x > c.x0 - 1 && x < c.x1 + 1 && z > c.z0 - 1 && z < c.z1 + 1)) continue;
      const s = new T.Sprite(mat); s.scale.setScalar(0.9); s.position.set(x, 1, z); a.group.add(s); a.sparks.push({ s, x, z, t: 0, ph: Math.random() * 6 });
    }
    sparkMesh = mat;
  }
  function updateSparks(dt) {
    const a = G.area; if (!a || !a.sparks) return; const p = G.player.pos;
    for (const sp of a.sparks) {
      if (sp.t > 0) { sp.t -= dt; sp.s.visible = sp.t <= 0; continue; }
      sp.s.position.y = 1 + Math.sin(G.t * 2 + sp.ph) * 0.18; sp.s.material.rotation = G.t;
      if (Math.hypot(sp.x - p.x, sp.z - p.z) < 1.1 && p.y < 1.4) { sp.t = 90; sp.s.visible = false; S.sparks += 1; hud(); quest('sparks', 1); save(); sfx(880); }
    }
  }
  // kurzer Ton beim Sammeln
  let ac = null;
  function sfx(f) { try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f * 1.6, ac.currentTime + 0.12); g.gain.setValueAtTime(0.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.26); } catch (e) { } }

  // ---------------------------------------------------------------- Aufgaben (täglich)
  function dailyQuests() {
    if (S.day === today() && S.quests.length) return;
    const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
    const pool = D.QUESTS.slice(), pick = [];
    for (let i = 0; i < 3; i++) pick.push(pool.splice((seed * (i + 7) * 31) % pool.length, 1)[0]);
    S.day = today(); S.quests = pick.map(q => ({ id: q.id, prog: 0, done: false, seen: [] }));
    save();
  }
  function quest(id, n, key) {
    if (G.started && RW.Welt) RW.Welt.quest(id);
    dailyQuests();
    const q = S.quests.find(x => x.id === id); if (!q || q.done) return;
    const def = D.QUESTS.find(x => x.id === id);
    if (key) { if (q.seen.includes(key)) return; q.seen.push(key); q.prog = q.seen.length; } else q.prog = Math.min(def.goal, q.prog + n);
    if (q.prog >= def.goal) { q.done = true; RW.Social.questDone(); spark(def.reward, 'Aufgabe geschafft: ' + def.text); sfx(660); }
    save();
  }
  function renderQuests() {
    dailyQuests();
    $('questList').innerHTML = S.quests.map(q => { const d = D.QUESTS.find(x => x.id === q.id), f = Math.min(1, q.prog / d.goal); return `<div class="quest${q.done ? ' done' : ''}"><b>${q.done ? '✅' : '🎯'} ${esc(d.text)}</b><div class="bar"><i style="width:${f * 100}%"></i></div><small>${Math.floor(q.prog)} / ${d.goal} · Belohnung ${d.reward} ✨</small></div>`; }).join('');
    $('questVisited').textContent = S.visited.length + ' von ' + D.STATIONS.length + ' Sender-Clubs besucht';
  }

  // ---------------------------------------------------------------- Shop
  let shopTab = 'hat';
  function openShop(tab) { shopTab = tab || shopTab; renderShop(); openPanel('pShop'); }
  function renderShop() {
    document.querySelectorAll('#shopTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === shopTab));
    const kinds = { hat: ['hat'], style: ['colors', 'emote'], cloth: ['pattern'] }[shopTab] || ['hat'];
    $('shopSparks').textContent = S.sparks;
    $('shopList').innerHTML = D.SHOP.filter(s => kinds.includes(s.kind)).map(s => {
      const own = owns(s.id), can = S.sparks >= s.price;
      return `<button type="button" class="item${own ? ' own' : ''}" data-id="${s.id}"${!own && !can ? ' aria-disabled="true"' : ''}><i>${s.icon}</i><b>${esc(s.name)}</b><small>${own ? (s.kind === 'furn' ? 'steht in deiner Wohnung' : s.kind === 'hat' || s.kind === 'pattern' ? 'im Avatar-Studio wählbar' : 'freigeschaltet') : s.price + ' ✨'}</small></button>`;
    }).join('');
  }
  async function buy(id) {
    const s = D.shopItem(id); if (!s || owns(id)) return;
    if (S.sparks < s.price) return toast('Dir fehlen noch ' + (s.price - S.sparks) + ' Funken ✨');
    S.sparks -= s.price; S.owned.push(id); hud(); save(); sfx(520);
    toast(s.icon + ' ' + s.name + ' gekauft!');
    if (s.kind === 'hat') { S.look.hat = { type: s.hat, color: (S.look.hat && S.look.hat.color) || '#1d1d22' }; rebuildPlayer(); }
    if (s.kind === 'pattern') { S.look.topPat = s.pat; S.look.top2 = S.look.top2 || '#ffffff'; rebuildPlayer(); ON.lookChanged(); toast('👕 Gleich angezogen – Farbe und Hose im Avatar-Studio'); }
    renderShop();
  }

  // ---------------------------------------------------------------- Avatar-Studio
  const palette = () => D.COLORS.concat(...D.SHOP.filter(s => s.kind === 'colors' && owns(s.id)).map(s => s.colors));
  const hatTypes = () => [null].concat(D.SHOP.filter(s => s.kind === 'hat' && owns(s.id)).map(s => s.hat));
  const patterns = () => [0].concat(D.SHOP.filter(s => s.kind === 'pattern' && owns(s.id)).map(s => s.pat));
  const patName = v => v ? (D.SHOP.find(s => s.pat === v) || {}).name : 'einfarbig (Muster im Shop)';
  const ROWS = [
    { k: 'size', name: 'Größe', opts: () => [0.92, 0.96, 1, 1.04, 1.08], show: v => ({ 0.92: 'klein', 0.96: 'eher klein', 1: 'mittel', 1.04: 'eher groß', 1.08: 'groß' })[v] || 'mittel' },
    { k: 'body', name: 'Körper', opts: () => ['m', 'w'], show: v => v === 'w' ? 'Frau' : 'Mann' },
    { k: 'skin', name: 'Hautton', opts: () => D.SKIN, color: true },
    { k: 'hair.style', name: 'Frisur', opts: () => D.HAIR.map(h => h.id), show: v => (D.HAIR.find(h => h.id === v) || {}).name },
    { k: 'hair.color', name: 'Haarfarbe', opts: () => D.HAIRCOL.concat(palette()), color: true },
    { k: 'beard', name: 'Bart', opts: () => [null, '#1d1612', '#3a2a1a', '#6b4423', '#a8743a', '#e8e0d0'], color: true, none: 'ohne', when: () => S.look.body === 'm' },
    { k: 'topStyle', name: 'Oberteil', opts: () => D.TOPS.map(t => t.id), show: v => (D.TOPS.find(t => t.id === v) || {}).name },
    { k: 'top', name: 'Farbe oben', opts: palette, color: true },
    { k: 'topPat', name: 'Muster oben', opts: patterns, show: patName },
    { k: 'top2', name: 'Musterfarbe', opts: palette, color: true, when: () => !!S.look.topPat },
    { k: 'bottomStyle', name: 'Hose', opts: () => D.BOTTOMS.map(t => t.id), show: v => (D.BOTTOMS.find(t => t.id === v) || {}).name },
    { k: 'bottom', name: 'Farbe Hose', opts: palette, color: true },
    { k: 'botPat', name: 'Muster Hose', opts: patterns, show: patName },
    { k: 'bot2', name: 'Musterfarbe Hose', opts: palette, color: true, when: () => !!S.look.botPat },
    { k: 'shoes', name: 'Schuhe', opts: palette, color: true },
    { k: 'hat.type', name: 'Kopf', opts: hatTypes, show: v => v ? (D.SHOP.find(s => s.hat === v) || {}).name : 'nichts (im Shop: Hüte & Brillen)' },
    { k: 'hat.color', name: 'Farbe Kopf', opts: palette, color: true, when: () => !!S.look.hat }
  ];
  const getK = k => k.split('.').reduce((o, p) => o == null ? null : o[p], S.look);
  function setK(k, v) {
    if (k === 'hat.type') { S.look.hat = v ? { type: v, color: (S.look.hat && S.look.hat.color) || '#1d1d22' } : null; return; }
    const ps = k.split('.'); if (ps.length === 2) { S.look[ps[0]] = Object.assign({}, S.look[ps[0]] || {}, { [ps[1]]: v }); } else S.look[k] = v;
    if (k === 'body' && v === 'w') S.look.beard = null;
  }
  // Kleiderschrank: echte Figuren (js/people.js) mit Vorschaubild, gratis oder für Funken; Baukasten-Figur bleibt wählbar
  const outfitOwned = id => { const m = RW.People.byId(id); return m && (id === 'pc_rico' || m[4] === 0 || (S.outfits || []).includes(id)); };
  function renderWard() {
    const real = !!S.look.people, list = RW.People.MODELS.filter(m => m[4] >= 0 || m[0] === 'pc_rico');
    $('avWard').innerHTML = list.map(m => { const on = S.look.people === m[0], own = outfitOwned(m[0]); return `<button type="button" data-outfit="${m[0]}" class="${on ? 'on' : ''}"><img alt="" data-th="${m[0]}" src="${RW.People.thumbCache[m[0]] || ''}"><b>${esc(m[2])}</b><small>${esc(m[3])}</small><em>${on ? '✔ an' : own ? (m[4] ? 'gekauft' : 'gratis') : m[4] + ' ✨'}</em></button>`; }).join('');
    $('avWardSub').textContent = real ? '· echte Figur, ' + list.length + ' Outfits' : '· gerade Baukasten-Figur';
    $('avKit').textContent = real ? '🎨 Lieber Baukasten-Figur (Haare, Farben, Muster selbst wählen)' : '👗 Zurück zur echten Figur';
    RW.People.thumbs(list.map(m => m[0]), (id, url) => { const im = document.querySelector('#avWard img[data-th="' + id + '"]'); if (im) im.src = url; });
  }
  function wearOutfit(id) {
    const m = RW.People.byId(id); if (!m) return;
    if (!outfitOwned(id)) { if (!pay(m[4], '👗 Outfit „' + m[2] + '“ gekauft')) return; S.outfits = (S.outfits || []).concat(id); }
    S.look.people = id; S.look.body = m[1] === 'f' ? 'w' : 'm'; save(); renderAvatar(); rebuildPlayer(); sfx(660);
  }
  function renderAvatar() {
    renderWard();
    if (S.look.people) { $('avRows').innerHTML = ROWS.filter(r => r.k === 'size').map(r => { const v = getK(r.k); return `<div class="row"><span class="rl">${r.name}</span><button type="button" data-k="${r.k}" data-d="-1">◀</button><span class="rv">${esc(r.show ? r.show(v) : v)}</span><button type="button" data-k="${r.k}" data-d="1">▶</button></div>`; }).join(''); return; }
    $('avRows').innerHTML = ROWS.filter(r => !r.when || r.when()).map(r => {
      const v = getK(r.k), val = r.color ? (v ? `<span class="sw" style="background:${esc(v)}"></span>` : r.none) : esc(r.show ? r.show(v) : v);
      return `<div class="row"><span class="rl">${r.name}</span><button type="button" data-k="${r.k}" data-d="-1" aria-label="${r.name} zurück">◀</button><span class="rv">${val}</span><button type="button" data-k="${r.k}" data-d="1" aria-label="${r.name} weiter">▶</button></div>`;
    }).join('');
  }
  function stepRow(k, d) {
    const r = ROWS.find(x => x.k === k), o = r.opts(); let i = o.indexOf(getK(k)); i = (i + d + o.length) % o.length;
    setK(k, o[i]); renderAvatar(); rebuildPlayer(); save();
  }
  function openAvatar() { RW.Figur.open(); }
  function openKit() {
    if (S.look.people) { S.look.lastPeople = S.look.people; S.look.people = ''; save(); rebuildPlayer(); }
    G.editing = true; $('avName').value = S.name || ''; $('avName').readOnly = !!S.nameTk; renderAvatar(); openPanel('pAvatar');
    G.cam.saved = { yaw: G.cam.yaw, pitch: G.cam.pitch, dist: G.cam.dist };
    G.cam.yaw = G.player.ry; G.cam.pitch = 0.12; G.cam.dist = 3.4;
    stopEmote(true); G.player.fig.play('idle');
  }
  function closeAvatar() {
    G.editing = false; const nm = $('avName').value.trim().slice(0, 16); if (nm) S.name = nm; save();
    if (G.cam.saved) Object.assign(G.cam, G.cam.saved);
    ON.lookChanged();
    openPanel(null);
  }

  // ---------------------------------------------------------------- Karte (Schnellreise)
  function openMap() {
    const c = $('mapCv'), g = c.getContext('2d'), a = G.areas.city, [mx0, mz0, mw, mh] = RW.Action.MAP; c.width = mw; c.height = mh; const W = c.width, H = c.height, sx = W / 800, sz = H / 600;   // ganze Welt: x −400…400, z −260…340
    const P = (x, z) => [(x - mx0) * sx, (z - mz0) * sz]; g.drawImage(RW.Action.mapBase(), 0, 0);
    const doors = a.inter.filter(i => i.kind === 'door');
    for (const d of doors) { const [x, y] = P(d.x, d.z); g.fillStyle = d.color || '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    { g.textAlign = 'center'; g.textBaseline = 'middle'; const L = (x, z, t, s2) => { const [u, v] = P(x, z); g.font = '800 ' + (s2 || 25) + 'px Saira, sans-serif'; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = 'rgba(5,6,12,.85)'; g.strokeText(t, u, v); g.fillStyle = '#fff'; g.fillText(t, u, v); }; for (const [x, z, t] of [[-168, -178, 'NEO CITY'], [-205, -9, 'JVA STILLWASSER', 18], [0, -112, 'STADTPARK'], [106, -112, 'MÄRCHENGARTEN'], [0, 0, 'INNENSTADT'], [-118, 0, 'FESTPLATZ'], [118, 0, 'STRAND'], [0, 104, 'FREIBAD'], [110, 96, 'SUNSET DRIVE'], [62, 168, 'SÜDSTADT'], [-122, 124, 'REGENBOGENVIERTEL'], [-128, 200, 'KIEZ-MEILE'], [-300, 184, 'FLUGHAFEN'], [60, 246, 'HAUPTBAHNHOF'], [314, 216, 'ISLA FREQUENZA'], [320, -160, 'INSELN DER FARBEN']]) L(x, z, t); for (const i of RW.Inseln.isles) if (i.d) L(i.x, i.z, i.d.name, 15); const m = (RW.Koop.busy && RW.Koop.marker()) || RW.Podcast.marker() || RW.Story.marker() || RW.Pride.marker() || RW.Faden.marker(); for (const [x, z, c] of RW.Welt.spots()) { const [u, v] = P(x, z); g.fillStyle = c; g.beginPath(); g.arc(u, v, 6, 0, 7); g.fill(); } if (m) { const [u, v] = P(m.x, m.z); g.fillStyle = '#ff3d8b'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(u, v, 14, 0, 7); g.fill(); g.stroke(); } }
    { const [bx, by] = P(40.6, -9.5); g.fillStyle = '#ffd45a'; g.fillRect(bx - 5, by - 5, 10, 10); }
    const [tx, ty] = P(0, -16); g.fillStyle = '#ff2222'; g.beginPath(); g.arc(tx, ty, 6, 0, 7); g.fill();
    if (G.area && G.area.id === 'city') { const [mx, my] = P(G.player.pos.x, G.player.pos.z); g.fillStyle = '#fff'; g.strokeStyle = '#ff3d8b'; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, 12, 0, 7); g.fill(); g.stroke(); }
    const dests = [{ n: '✈️ Flughafen – Abflug zur Isla Frequenza', x: -300, z: 213, ry: Math.PI }, { n: '🚉 Hauptbahnhof', x: 60, z: 198, ry: 0 }, { n: '🏙️ Südstadt – Rathaus & Markt', x: 34, z: 183, ry: Math.PI }, { n: '🌴 Sunset Drive – Strandboulevard', x: 147, z: 128, ry: Math.PI }, { n: '⛲ Platz & Brunnen', x: 0, z: 20, ry: Math.PI }, { n: '📡 Funkturm', x: 0, z: -9, ry: Math.PI }].concat(
      doors.map(d => ({ n: (d.to === 'club' ? '🎧 ' + D.station(d.station).name : d.to === 'musicstudio' ? '🎵 RicoReWi Music & Media Studio' : d.to === 'studio' ? '🎙️ AnMaCha City – Studio' : d.to === 'arcade' ? '🕹️ Spielhalle' : d.to === 'mall' ? '🛍️ RicoReWi Mall (Merch, Friseur, Tattoo)' : d.to === 'esc' ? '🎤 Douze Points Arena (Song Contest)' : d.to === 'kino' ? '🎬 RicoReWi Kino (Filme)' : d.to === 'karaoke' ? '🎙️ Karaoke-Bar „Mic Drop“' : '🏠 Mein Zuhause'), x: d.x, z: d.z, door: d })),
      [{ n: '📰 Kiosk (Magazin)', x: -10.2, z: 20.2, ry: 0.6 }, { n: '🏖️ Freibad (Süden)', x: 0, z: 70, ry: 0 }, { n: '🎡 Festplatz – Weihnachtsmarkt/Kirmes (Westen)', x: -84, z: 1.5, ry: -Math.PI / 2 }, { n: '🌃 Neo City – Holo-Globus & Skyline (Nordwesten)', x: RW.Future.CITY.plaza.x, z: RW.Future.CITY.plaza.z, ry: Math.PI }, { n: '🛸 Skyport – fliegende Autos (Neo City)', x: RW.Future.CITY.skyport.x, z: RW.Future.CITY.skyport.z, ry: -Math.PI / 2 }, { n: '💜 Nexus Lounge – Tanzen, Style-Battle, Stuhltanz, Raritäten', x: RW.Future.CITY.nexus.x, z: RW.Future.CITY.nexus.z, ry: Math.PI }, ...(RW.Action.on() ? [{ n: '🔫 Eisen-Ede – Ausrüstung', x: a.gunSpot[0], z: a.gunSpot[1] + 3.4, ry: Math.PI }] : []), { n: '🌳 Stadtpark – See, Spielplatz, Fußball (Norden)', x: 11, z: -66, ry: Math.PI }, { n: '🏝️ Strand – Beach Bar, Volleyball, Meer (Osten)', x: 92, z: 0, ry: Math.PI / 2 }, { n: '🌈 Regenbogenviertel – Pride Plaza, Story, Jobs, Clubs (Südwesten)', x: -76, z: 88, ry: 0 }, { n: '🌃 Kiez-Meile – Revuen, Drag, Bars, Clubs', x: -92, z: 185, ry: -Math.PI / 2 }, { n: '🗼 Leuchtturm am Steg', x: -72, z: 191, ry: Math.PI / 2 }, { n: '🔧 Garage Schraubenschlüssel – Tuning und Rennen', x: -199, z: 156, ry: -Math.PI / 2 }, { n: '🏝️ Inseln der Farben (Osten, im Meer)', x: 262, z: -44.4, ry: Math.PI }, { n: '🏰 Märchengarten mit Spielplatz (Nordosten)', x: 89, z: -76, ry: Math.PI }, { n: '🚌 Bushaltestelle', x: 38.6, z: -18, ry: -Math.PI / 2 }]);
    $('mapList').innerHTML = dests.map((d, i) => `<button type="button" data-i="${i}">${esc(d.n)}</button>`).join('');
    c.onclick = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 800 + mx0, z = (e.clientY - r.top) / r.height * 600 + mz0; let b = null, bd = 34; for (const d of dests) { const q = Math.hypot(d.x - x, d.z - z); if (q < bd) { bd = q; b = d; } } if (b) { openPanel(null); travel(b); } };
    $('mapList').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = dests[+b.dataset.i]; openPanel(null); travel(d); };
    openPanel('pMap');
  }
  async function travel(d) {
    if (G.drive) carOut(true); G.ride = null;
    const ry = d.door ? Math.atan2(d.door.x - doorFace(d.door).x, d.door.z - doorFace(d.door).z) + Math.PI : d.ry;
    if (!G.area || G.area.id !== 'city') await enter('city', { x: d.x, z: d.z, ry });
    else { G.player.pos.set(d.x, 0, d.z); G.player.y = d.y || 0; G.player.vy = 0; G.player.ry = ry; G.cam.yaw = ry + Math.PI; }
  }

  // ---------------------------------------------------------------- Live-Welt (alle Spieler, nur online) – js/online.js
  const ON = RW.Online;
  const AREA_NAME = id => id.startsWith('room:') ? (ON && id === 'room:' + ON.id ? 'in deinem Raum' : 'in einem Raum') : id === 'city' ? 'Stadt' : id === 'home' ? 'zu Hause' : id.startsWith('club:') ? 'Club ' + D.station(id.slice(5)).name : { studio: 'Podcast-Studio', arcade: 'Spielhalle', mall: 'RicoReWi Mall', pool: 'Freibad', esc: 'Douze Points Arena', escmuseum: 'ESC-Museum & Kino', kino: 'RicoReWi Kino', karaoke: 'Karaoke-Bar', musicstudio: 'Music & Media Studio' }[id] || id;
  function onlineCtx() {
    return {
      name: () => S.name || '',
      onLan: () => { if (G.area && G.area.id === 'home') ON.setArea(RW.Social.syncId()); netChip(); },
      ticket: () => S.nameTk || '',
      onNameTaken: nm => { if (S.name === nm) return; toast('🔒 Der Name „' + S.name + '“ gehört schon jemand anderem – du spielst als ' + nm + '. Im Titelbild kannst du einen eigenen wählen.', 6000); S.name = nm; S.nameTk = ''; save(); },
      look: () => S.look,
      player: () => { const p = G.player, gz = RW.Koerper.code(), kz = RW.Rad.code() || gz, sz = kz || G.drive || p.pose === 'sit' || p.fig.curName === 'drink', tz = !sz && RW.Tanz.code(p.fig.curName) || kz, q = (v, k) => tz || sz || p.fig.curName === 'dance3' ? (Math.round(v * 10) * 10 + k) / 100 : +v.toFixed(2);   // Tanznummer reist in der zweiten Nachkommastelle mit (Bewegung „dance3“)
        return { x: q(p.pos.x, tz % 10), y: +(p.pose ? p.poseY : p.y).toFixed(2), z: q(p.pos.z, tz / 10 | 0), r: +p.ry.toFixed(2), an: G.drive ? 'drive' : RW.Rad.mit ? 'sit' : gz ? 'drink' : p.pose === 'sit' ? 'sit' : p.pose === 'lie' ? 'down' : tz && !kz ? 'dance3' : /^t_/.test(p.fig.curName || '') ? 'dance' : p.fig.curName || 'idle', h: p.hold || '' }; },
      onAnim: (r, an) => remoteCar(r, an === 'drive'),
      onEvent: (r, k, v) => { if (k === 'msg') { const t = chatClean(v); if (t) { bubble(r, t, 6); chatLine(r.name, t); RW.Venues.onChat && RW.Venues.onChat(r.name, t, false); } } else if (k === 'say') { bubble(r, D.PHRASES[v | 0] || '…', 4); chatLine(r.name, D.PHRASES[v | 0] || '…'); } else if (k === 'chat') bubble(r, String(v), 7); else if (k === 'social') onSocial(r, v); },
      onBox: items => RW.Social.onBox(items),
      onNews: list => RW.Community.onNews(list),
      newsT: () => RW.Community.newsT(),
      tag: r => r.look && r.look.crew ? RW.Community.crewTag(r.look.crew) : '',
      onRoomClosed: msg => RW.Social.onRoomClosed(msg),
      onDrop: r => { RW.Rad.remote(r, false); const b = bubbles.get(r); if (b) { b.el.remove(); bubbles.delete(r); } },
      onState: (st, msg) => {
        const box = $('netDown');
        if (st === 'ok') { if (!G.onlineOnce) { G.onlineOnce = true; RW.Social.onOnline(); if (G.area && G.area.id === 'home') ON.setArea(RW.Social.syncId()); } box.hidden = true; if (ON.name && ON.name !== S.name && !S.name) { S.name = ON.name; save(); } }
        else if (st === 'lost') { box.hidden = true; toast('📶 Schwache Verbindung – spiel einfach weiter, andere Spieler kommen gleich zurück.', 3200); }
        else if (st === 'closed' || st === 'full') { $('netDownTxt').textContent = msg || 'Die Welt ist gerade nicht erreichbar.'; box.hidden = false; }
        netChip();
      }
    };
  }
  function netChip() { const c = $('netChip'); c.hidden = false; c.textContent = ON.lan ? '📶 ' + ON.online + ' verbunden' : ON.state === 'ok' ? '🌐 ' + Math.max(1, ON.online) + ' online' : '📶 verbinde …'; }
  setInterval(() => {
    if (!G.started) return; netChip();
    G.seenFriend = G.seenFriend || {};
    for (const r of ON.list()) if (S.friends && S.friends[r.id] && !G.seenFriend[r.id]) { G.seenFriend[r.id] = true; toast('⭐ Dein Freund ' + r.name + ' ist hier!'); }
  }, 3000);
  const inviteLink = () => { const u = location.href.split('#')[0].split('?')[0] + (G.area && G.area.id !== 'home' ? '?ort=' + encodeURIComponent(G.area.id) : ''); return root.EasyGamesLink ? EasyGamesLink.share(u) : u; };
  async function openOnline() {
    openPanel('pOnline'); $('onCount').textContent = Math.max(1, ON.online) + ' Spieler gerade in RicoReWi World';
    const here = ON.list();
    $('onHere').innerHTML = here.length ? here.map(r => `<li><span>🧍 ${esc(r.name)}</span><button type="button" class="mini" data-mute="${r.id}">${ON.muted.has(r.id) ? '🔊 Einblenden' : '🔇 Ausblenden'}</button></li>`).join('') : '<li class="hint">Gerade ist hier niemand außer dir.</li>';
    $('onAll').innerHTML = '<li class="hint">Lädt …</li>';
    const w = await ON.who(); if (!w) { $('onAll').innerHTML = '<li class="hint">Liste gerade nicht erreichbar.</li>'; return; }
    $('onCount').textContent = w.online + (w.online === 1 ? ' Spieler' : ' Spieler') + ' gerade in RicoReWi World';
    $('onAll').innerHTML = w.players.filter(x => x.id !== ON.id).map(x => `<li><span>🧍 ${esc(x.n)} <small>· ${esc(AREA_NAME(x.a))}</small></span>${x.a !== 'home' && x.a !== (G.area && G.area.id) ? `<button type="button" class="mini" data-goto="${esc(x.a)}">➡️ Hinreisen</button>` : ''}</li>`).join('') || '<li class="hint">Außer dir ist gerade niemand online – lade Freunde ein!</li>';
  }
  // Tafeln in der Stadt mit echten Homepage-Inhalten (Charts der Woche, neueste Beiträge der Hörer-Wand)
  async function refreshBoards() {
    const c = G.areas.city; if (!c || !c.chartBoard) return;
    const top = await RW.Site.chartsTop('', 5);
    E.drawBoard(c.chartBoard, top.map(r => ({ n: r.rank, a: r.title, b: r.artist + ' · ' + r.points + ' Punkte' })), top.length ? 'Abstimmen: hingehen und „Aktion“ – 👍 oder 👎 für jeden Song' : 'Die Charts sind gerade nicht erreichbar.');
    const w = await RW.Site.req('mm_wall', null, '&limit=5');
    const posts = (w.d && w.d.posts) || [];
    E.drawBoard(c.wallBoard, posts.slice(0, 5).map(p => ({ a: (p.name || 'Gast') + ': ' + p.text, b: p.kind === 'gruss' && p.to ? '💌 an ' + p.to : p.kind === 'song' && p.track ? '🎧 ' + p.track : '' })), posts.length ? 'Live von der Hörer-Wand auf ricorewi-radio.de – hier mitschreiben!' : 'Noch keine Beiträge – schreib den ersten!');
  }
  // Club-Wände mit Live-Inhalten des Senders (laut.fm) und – bei Chartradio24 – den Top 10
  async function fillClub(a, slug) {
    if (!a.info || !RW.Site) return;
    const info = await RW.Site.stationInfo(slug); E.drawClubInfo(a, D.station(slug), info);
    if (a.chartWall) { const top = await RW.Site.chartsTop(slug, 10); E.drawBoard(a.chartWall, top.map(r => ({ n: r.rank, a: r.title, b: r.artist })), top.length ? 'Abstimmen am Bildschirm rechts' : 'Charts gerade nicht erreichbar'); }
  }
  function drawCityStatic() {
    const c = G.areas.city; if (!c || !c.socialBoard) return;
    E.drawBoard(c.socialBoard, D.SOCIAL.slice(0, 5).map(x => ({ a: x.icon + ' ' + x.name + ' ' + x.who, b: x.note })), 'Hingehen und „Aktion“ – öffnet die Profile');
    E.drawBoard(c.siteBoard, D.SITES.slice(0, 5).map(x => ({ a: x.icon + ' ' + x.name, b: x.note })), 'Ich bin RicoReWi – kreativ. echt. vielseitig.');
  }
  async function gotoArea(id) {
    openPanel(null);
    if (id === 'city') return travel({ x: 0, z: 20, ry: Math.PI });
    if (id.startsWith('club:') || id.startsWith('room:') || ['studio', 'arcade', 'mall', 'pool', 'fest', 'park', 'beach', 'home', 'esc', 'escmuseum', 'kino', 'karaoke', 'musicstudio', 'neo', 'nexus'].includes(id)) return enter(id);
  }

  // ---------------------------------------------------------------- Bewegung und Kamera
  const tmp = new T.Vector3();
  /** y = Flughöhe: Gebäude, über denen man fliegt, halten nicht auf */
  /** y = Höhe (0 = am Boden); Hindernisse gelten von y0 bis h, z. B. Obergeschoss über einem begehbaren Laden */
  function collide(a, p, r, y) {
    if (G.ride && p === G.player.pos) return RW.Reise.clamp(p, r);
    const b = a.bounds; p.x = clamp(p.x, b.x0, b.x1); p.z = clamp(p.z, b.z0, b.z1);
    for (const c of a.colliders) {
      if (y && c.h != null && y > c.h || c.y0 != null && (y || 0) < c.y0) continue;
      if (p.x > c.x0 - r && p.x < c.x1 + r && p.z > c.z0 - r && p.z < c.z1 + r) {
        const dl = p.x - (c.x0 - r), dr = c.x1 + r - p.x, du = p.z - (c.z0 - r), dd = c.z1 + r - p.z, m = Math.min(dl, dr, du, dd);
        if (m === dl) p.x = c.x0 - r; else if (m === dr) p.x = c.x1 + r; else if (m === du) p.z = c.z0 - r; else p.z = c.z1 + r;
      }
    }
    if (a.id === 'city') RW.Koll.push(p, r, y);
  }
  function updatePlayer(dt) {
    const p = G.player, a = G.area;
    let mx = 0, mz = 0;
    if (!G.panel && !G.busy) {
      if (keys.KeyW || keys.ArrowUp) mz -= 1; if (keys.KeyS || keys.ArrowDown) mz += 1; if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
      mx += joy.x + (inp.padX || 0); mz += joy.y + (inp.padZ || 0);
    }
    const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    if (G.build) { RW.Build.update(dt, mx, mz, Math.min(1, l)); nearUpdate(); return; }
    if (RW.Action.frozen) { p.fig.play('idle'); p.fig.root.position.set(p.pos.x, p.y, p.pos.z); p.fig.update(dt); RW.Action.pose(p); G.near = null; return; }
    if (G.drive) return driveCar(dt, mx, mz, Math.min(1, l));
    if (G.act) { if (l > 0.35 && !G.act.shift) RW.Life.stop(); else { mx = mz = 0; } }
    const mag = Math.min(1, l), sprint = keys.ShiftLeft || keys.ShiftRight || inp.padSprint || (touch && mag > 0.95);
    const sp = mag * (G.boost || 1) * (sprint ? 6.4 : 3.6) * (G.player.swimming ? 0.55 : 1) * RW.Koerper.tempo();
    let tv = 0; if (mag > 0.05) stopEmote(true); { const yaw = G.cam.yaw, wx = Math.cos(yaw) * mx + Math.sin(yaw) * mz, wz = -Math.sin(yaw) * mx + Math.cos(yaw) * mz, wl = Math.max(.001, Math.hypot(wx, wz)); tv = RW.Gang.lauf(p, wx / wl * sp, wz / wl * sp, dt); }
    if (tv > 0.05) {
      // Laufrichtung relativ zur Kamera
      const yw = G.cam.yaw; if (!(p.rutsch > 0)) RW.Gang.dreh(p, mag > .05 ? Math.atan2(Math.cos(yw) * mx + Math.sin(yw) * mz, -Math.sin(yw) * mx + Math.cos(yw) * mz) : Math.atan2(p.lv.x, p.lv.z), tv, dt);
      const ox = p.pos.x, oz = p.pos.z;
      p.pos.x += p.lv.x * dt; p.pos.z += p.lv.z * dt;
      collide(a, p.pos, 0.35, p.y > 3 ? p.y : 0); if (p.y < 3 || p.pos.z < -262 && p.y - a.groundAt(p.pos.x, p.pos.z) < 2) carPush(a, p.pos, 0.35);
      const moved = Math.hypot(p.pos.x - ox, p.pos.z - oz); RW.Gang.stoss(p, tv * dt, moved, dt);
      if (a.id === 'city') { p.walked += moved; if (p.walked > 10) { quest('walk', Math.floor(p.walked)); p.walked %= 1; } }
      else if (p.swimming) { RW.Life.effect({ fun: moved * 0.4, hygiene: moved * 0.3, energy: -moved * 0.1 }); p.swum = (p.swum || 0) + moved; if (p.swum > 10) { quest('swim', Math.floor(p.swum)); p.swum %= 1; } }
    }
    // Springen und Schwerkraft
    if (a.id === 'city' && !G.ride) RW.Reise.outer(p.pos, .35);
    const gy = G.ride ? G.ride.floor() : a.groundAt ? a.groundAt(p.pos.x, p.pos.z) : 0, inWater = !G.ride && a.waterAt && a.waterAt(p.pos.x, p.pos.z);
    if (a.id === 'city' && !p.jumping && p.vy === 0 && p.y > gy && p.y - gy < 0.6 && !G.up && !G.glide) p.y = gy;   // Rampen und Hänge hinunter ohne Hüpfer
    if (p.y < gy - 0.01) { p.y = gy; p.vy = 0; }   // aus dem Becken klettern
    if (p.vy !== 0 || p.y > gy + 0.001) { p.vy -= 14 * dt; p.y += p.vy * dt; if (p.y <= gy) { const fall = p.vy; RW.Gang.fall(fall); p.y = gy; p.vy = 0; if (inWater && fall < -4) { bubble(G.player, '💦 Platsch!', 2); sfx(220); } if (p.jumping) { p.jumping = false; if (!inWater) { p.fig.play('land', { once: true, fade: 0.06 }); p.landT = 0.25; } } } }
    p.swimming = inWater && p.y <= gy + 0.05;
    if (p.landT > 0) p.landT -= dt;
    // Bewegung abspielen
    if (G.act) { /* Haltung kommt aus RW.Life */ } else if (!p.emote && !(p.landT > 0)) {
      const anim = p.swimming ? 'swim' : p.y > gy + 0.05 ? 'jump' : tv > 4.7 ? 'sprint' : tv > 2.7 || p.fig.curName === 'jog' && tv > 2.3 ? 'jog' : tv > 0.35 ? 'walk' : 'idle';
      if (p.swimming) p.fig.speed(sp > 0.3 ? 1 : 0.35);
      if (p.fig.curName !== anim && !(p.jumping && p.fig.curName === 'jumpStart' && p.vy > 2)) p.fig.play(anim, { fade: 0.15 });
      if (p.fig.people) { if (anim === 'walk') p.fig.speed(Math.max(0.6, Math.min(2, tv / 1.35))); else if (anim === 'jog' || anim === 'sprint') p.fig.speed(Math.min(1.7, tv / 3.3)); }   // Schrittlänge passt zur Geschwindigkeit (keine rutschenden Füße)
      else if (anim === 'walk') p.fig.speed(0.6 + sp / 3.6 * 0.5);
    } else if (p.emote && !p.emote.loop) { p.emoteT -= dt; if (p.emoteT <= 0) stopEmote(); }
    p.fig.root.position.set(p.pos.x, p.y, p.pos.z); p.fig.root.rotation.y = p.ry;
    p.fig.update(dt); RW.Life.pose(p); RW.Koerper.pose(p, dt); RW.Action.pose(p); RW.Snacks.tick(dt); RW.Screen3D.tick(dt); pairTick(dt);
    // Tanzen im Club bringt Funken
    if (a.danceFloor && p.emote && p.emote.loop) {
      const f = a.danceFloor; if (p.pos.x > f.x0 && p.pos.x < f.x1 && p.pos.z > f.z0 && p.pos.z < f.z1) {
        p.danceT = (p.danceT || 0) + dt; quest('dance', dt); RW.Life.effect({ fun: dt * 0.6, social: dt * 0.25, energy: -dt * 0.1 });
        const party = ON.list().filter(r => /^t_/.test(r.anim) || r.anim === 'dance' || r.anim === 'arms').length;   // Party-Bonus: mit anderen Spielern tanzen = doppelt so schnell
        if (party && !G.partyToast) { G.partyToast = true; toast('🎉 Party-Bonus: Mit ' + party + (party === 1 ? ' anderem Spieler' : ' anderen Spielern') + ' tanzen bringt doppelt Funken!'); }
        if (p.danceT >= (party ? 3 : 6)) { p.danceT = 0; S.sparks += 1; hud(); save(); sfx(990); }
      }
    }
    // Ziel in der Nähe → Befehlsmenü
    nearUpdate();
  }
  function nearUpdate() {
    const n = nearest(), was = G.near; G.near = n;
    const work = !G.build && RW.Life.canWork(); if (work !== G.canWork) { G.canWork = work; if (work) toast('💼 Hier ist dein Arbeitsplatz – im Befehlsmenü „Schicht beginnen“'); renderCmd(); }
    if ((n && n.label) !== (was && was.label)) { if (n && !G.sub) G.cmdSel = 0; renderCmd(); }
    const hk = !n && G.player.hold && RW.Snacks.KINDS[G.player.hold];
    $('prompt').hidden = !(n || hk) || !!G.panel; if (n) $('promptTxt').textContent = RW.UI.plain(n.label); else if (hk) $('promptTxt').textContent = hk.name + (/drink|gluehwein|punsch/.test(G.player.hold) ? ' trinken' : ' essen');
    RW.UI.act(n, hk);
  }
  let wand = [], wandA = null, wandN = 0, wandT = 0, wandX = 0, wandZ = 0;
  function updateCamera(dt) {
    const c = G.cam, p = G.player; RW.Schiff.vor();
    if (RW.Kino.camera(dt) || RW.Talk.camera(dt) || RW.Faden.camera(dt)) return;
    // Kino-Ansicht: im Kinosessel sitzt man mit Blick auf die ganze Leinwand (Figur ausgeblendet, Blickwinkel passend)
    const sc = G.act && G.act.extra && G.act.extra.screen;
    if (sc && !G.cinemaFree) {
      const hx = p.pos.x, hy = (p.poseY || 0.45) + 0.78, hz = p.pos.z + 0.05, dx = sc.x - hx, dy = sc.y - hy, dz = sc.z - hz, d = Math.hypot(dx, dz);
      E.camera.position.set(hx, hy, hz); E.camera.lookAt(hx + dx, hy + dy * 0.85, hz + dz);
      const asp = E.camera.aspect, vH = 2 * Math.atan(sc.h / 2 * 1.12 / d), vW = 2 * Math.atan(sc.w / 2 * 1.08 / asp / d), fov = Math.min(105, Math.max(40, Math.max(vH, vW) * 180 / Math.PI));
      if (Math.abs(E.camera.fov - fov) > 0.3) { E.camera.fov = fov; E.camera.updateProjectionMatrix(); }
      p.fig.root.visible = false; G.cinemaCam = true; return;
    }
    if (G.cinemaCam) { G.cinemaCam = false; p.fig.root.visible = true; E.camera.fov = 55; E.camera.updateProjectionMatrix(); }
    if (!G.panel && !drag.id && !G.editing && !G.build && !G.act && (Math.abs(joy.x) + Math.abs(inp.padX || 0) + (keys.KeyA || keys.KeyD || keys.ArrowLeft || keys.ArrowRight ? 1 : 0)) > 0.3 && !keys.ArrowUp && !keys.KeyW) {
      // Kamera folgt sanft hinter die Figur
      let d = p.ry + Math.PI - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 0.9);
    }
    const head = 1.55 + p.y * (G.drive || G.ride || p.y > 3 || p.pos.z < -262 ? 1 : p.y < 0 ? 0.9 : 0.6);
    const tx = p.pos.x, ty = head + (G.editing ? -0.35 : 0), tz = p.pos.z;
    c.cx += (tx - c.cx) * Math.min(1, dt * 10); c.cy += (ty - c.cy) * Math.min(1, dt * 10); c.cz += (tz - c.cz) * Math.min(1, dt * 10);
    let dist = c.dist; const ox = Math.sin(c.yaw) * Math.cos(c.pitch), oz = Math.cos(c.yaw) * Math.cos(c.pitch), oy = Math.sin(c.pitch);
    // Kamera vor Wänden und Gebäuden stoppen
    const a = G.area;
    if (G.ride && G.act && G.act.ride) { const v = G.ride, y = v.floor() + (v.kind === 'zug' ? 1.3 : 1.22), sl = G.act.sl; p.fig.root.visible = false; G.rideCam = true; E.camera.position.set(sl.x + ox * .1, y, sl.z + oz * .1); E.camera.lookAt(sl.x - ox * 4, y - oy * 3 + .1, sl.z - oz * 4); return; }
    if (G.ride) { dist = Math.min(dist, RW.Reise.camDist(c.cx, c.cz, c.cy, ox, oz, oy, dist)); p.fig.root.visible = dist > 0.75; G.rideCam = true; } else if (G.rideCam) { G.rideCam = false; p.fig.root.visible = true; }
    if (wandA !== a || wandN !== a.colliders.length || G.t > wandT || Math.abs(wandX - c.cx) + Math.abs(wandZ - c.cz) > 3) { wandA = a; wandN = a.colliders.length; wandT = G.t + .5; wandX = c.cx; wandZ = c.cz; const r = dist + 5; wand = a.colliders.filter(q => !q.nocam && c.cx > q.x0 - r && c.cx < q.x1 + r && c.cz > q.z0 - r && c.cz < q.z1 + r); }
    if (!G.ride) for (let s = 0.5; s <= dist; s += 0.25) {
      const x = c.cx + ox * s, z = c.cz + oz * s;
      const out = !a.sky && (x < a.bounds.x0 - 0.3 || x > a.bounds.x1 + 0.3 || z < a.bounds.z0 - 0.3 || z > a.bounds.z1 + 0.3);
      const hit = wand.some(q => !q.nocam && !((G.drive || c.cy > 3) && q.h != null && c.cy + oy * s > q.h) && !(q.y0 != null && c.cy + oy * s < q.y0) && (q.x1 - q.x0 > 4 || G.indoor && q.z1 - q.z0 > 4) && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
      const door = G.indoor && !G.up && (x < G.indoor.H.x0 + 0.3 || x > G.indoor.H.x1 - 0.3 || z < G.indoor.H.z0 + 0.3 || z > G.indoor.H.z1 - 0.3);
      if (out || hit || door) { dist = Math.max(1.2, s - 0.3); break; }
    }
    if (!a.sky) dist = Math.min(dist, 4.2);
    if (G.indoor) { dist = Math.min(dist, G.indoor.h > 5 ? 5 : 3.8); if (oy > 0) dist = Math.min(dist, Math.max(1.2, (G.indoor.h - .3 - c.cy) / Math.max(.05, oy))); }
    if (G.drive) { const car = G.drive; if (Math.abs(car.v) > 2 && !drag.id) { let d = car.ry + Math.PI - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 1.6); } }
    if (a.id === 'city') dist = RW.Schiff.kam(c.cx, c.cz, c.cy, ox, oz, oy, dist); if (a.id === 'city' && !G.ride) dist = RW.Tempo.sicht(c.cx, c.cy, c.cz, ox, oy, oz, dist, dt);
    const lang = G.drive && G.drive.hl > 4 ? 2.6 : 0; if (lang) dist = Math.max(dist, 10);   // Bus: Kamera über und hinter dem Dach
    // Schulterblick: zu Fuß steht die Figur etwas links im Bild, wie in großen Open-World-Spielen; Rennen zieht leicht auf
    const nah = a.sky && !G.drive && !G.ride && !G.build && !G.editing && !G.indoor && !p.pose && dist < 5 ? 1 : 0, ren = G.drive && !G.drive.fly ? Math.min(2.4, Math.abs(G.drive.v) / 10) : nah && (p.speed0 || 0) > 5 ? 1 : 0; c.sch += (nah * Math.min(1, dist / 2.4) - c.sch) * Math.min(1, dt * 5); c.ren = (c.ren || 0) + (ren - (c.ren || 0)) * Math.min(1, dt * 3);
    const sx = Math.cos(c.yaw) * .46 * c.sch, sz = -Math.sin(c.yaw) * .46 * c.sch, fv = ((E.split ? E.split.w / E.split.h < 1 : innerWidth < innerHeight) ? 68 : 55) + c.ren * 6; if (Math.abs(E.camera.fov - fv) > .2 && !G.shot) { E.camera.fov = fv; E.camera.updateProjectionMatrix(); }
    E.camera.position.set(c.cx + ox * dist + sx, Math.max(0.35 + (c.cz + oz * dist < -262 && a.id === 'city' ? Math.max(0, a.groundAt(c.cx + ox * dist, c.cz + oz * dist)) + .25 : 0), c.cy + oy * dist + lang), c.cz + oz * dist + sz);
    if (!a.sky) E.camera.position.y = Math.min(E.camera.position.y, (a.id.startsWith('club:') ? 7.5 : a.id === 'studio' ? 4.7 : a.id === 'arcade' ? 5.2 : a.id === 'esc' ? 19 : a.id === 'escmuseum' ? 10 : a.id === 'kino' ? 12.5 : a.id === 'karaoke' ? 6.6 : 3.4));
    E.camera.lookAt(c.cx + sx, c.cy, c.cz + sz);
  }

  // Schlaue Bewohner: Superfan folgt dir (bis Autogramm/„in Ruhe lassen“), Journalisten kommen für ein Interview, Gäste schlendern
  function walkTo(n, x, z, dt, speed, stopAt) {
    tmp.set(x - n.pos.x, 0, z - n.pos.z); const d = tmp.length();
    if (d <= (stopAt || 0.3)) { if (n.fig.curName !== 'idle' && !n.emoting) n.fig.play('idle'); return true; }
    n.pos.addScaledVector(tmp.normalize(), Math.min(d, speed * dt)); collide(G.area, n.pos, 0.3);
    const tr = Math.atan2(tmp.x, tmp.z); let dr = tr - n.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); n.ry += dr * Math.min(1, dt * 6);
    const an = speed > 2.5 ? 'jog' : 'walk'; if (n.fig.curName !== an) n.fig.play(an);
    return false;
  }
  function moveSmart(n, dt) {
    const p = G.player.pos, dist = Math.hypot(p.x - n.pos.x, p.z - n.pos.z), calm = n.calm && G.t < n.calm;
    if (n.kind === 'superfan') {
      if (!calm && G.started && dist < 14 && !G.panel) {
        const bx = p.x - Math.sin(G.player.ry) * 2.4, bz = p.z - Math.cos(G.player.ry) * 2.4;
        walkTo(n, bx, bz, dt, dist > 6 ? 4 : 2.2, 0.8);
        if (dist < 4) { n.ry = Math.atan2(p.x - n.pos.x, p.z - n.pos.z); }
        if (!n.callT || G.t > n.callT) { n.callT = G.t + 7 + Math.random() * 5; bubble(n, pick(D.SUPERFAN.calls), 3.5); }
      } else walkTo(n, n.home.x, n.home.z, dt, 1.4);
    } else if (n.kind === 'journalist') {
      const want = !calm && G.started && !(S.interviews && S.interviews[n.journo.id] === today2()) && dist < 20 && !G.panel && (!n.nextT || G.t > n.nextT);
      if (want) {
        if (!n.goT) n.goT = G.t;
        if (walkTo(n, p.x, p.z, dt, 2, 1.8)) { n.ry = Math.atan2(p.x - n.pos.x, p.z - n.pos.z); if (!n.askedT || G.t > n.askedT) { n.askedT = G.t + 12; bubble(n, 'Hast du kurz Zeit für ein Interview? 🎤', 5); } }
        if (G.t - n.goT > 40) { n.nextT = G.t + 120; n.goT = 0; }
      } else { n.goT = 0; walkTo(n, n.home.x, n.home.z, dt, 1.4); }
    } else if (n.kind === 'guest') {
      if (n.nose) { const w = n.talking ? 2.4 : 1; n.nose.scale.y += (w - n.nose.scale.y) * Math.min(1, dt * 2); }
      if (n.grin) { const ph = (G.t + n.pos.x) % 12, gone = ph > 8.5; n.fig.root.visible = !gone; n.grin.visible = gone; if (gone) { n.grin.position.set(n.pos.x, 0.62, n.pos.z + 0.12); n.grin.rotation.y = n.ry; } }
      if (n.guest.stay) { if (dist < 7) n.ry = Math.atan2(p.x - n.pos.x, p.z - n.pos.z); n.fig.root.rotation.y = n.ry; n.fig.play(dist < 7 && Math.sin(G.t * 0.7) > 0.3 ? 'yes' : 'idle'); return; }
      if (!n.tgt || walkTo(n, n.tgt.x, n.tgt.z, dt, 1.1)) { if (!n.waitT || G.t > n.waitT) { if (n.tgt) n.waitT = G.t + 3 + Math.random() * 4; const g = n.guest; n.tgt = { x: g.x + (Math.random() - 0.5) * 8, z: g.z + (Math.random() - 0.5) * 6 }; } }
      if (n.waitT && G.t < n.waitT && dist < 6) { n.ry = Math.atan2(p.x - n.pos.x, p.z - n.pos.z); if (!n.hiT || G.t > n.hiT) { n.hiT = G.t + 20; bubble(n, n.guest.hi ? n.guest.hi[(Math.random() * n.guest.hi.length) | 0] : 'Hallo! 👋', 3); n.fig.play('yes', { once: true }); } }
      if (n.pet) { const pp = n.pet.root.position, bx = n.pos.x + Math.sin(n.ry + 2.2) * 1.2, bz = n.pos.z + Math.cos(n.ry + 2.2) * 1.2, dx = bx - pp.x, dz = bz - pp.z, dd = Math.hypot(dx, dz);
        if (dd > 0.3) { pp.x += dx / dd * Math.min(dd, 2.5 * dt); pp.z += dz / dd * Math.min(dd, 2.5 * dt); n.pet.root.rotation.y = Math.atan2(dx, dz); n.pet.play('walk'); } else n.pet.play('idle'); n.pet.update(dt); }
    }
    n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry;
  }

  // Bewohner bewegen
  function updateNpcs(dt) {
    const a = G.area;
    for (const n of a.npcs.slice()) {
      const own = RW.Action.npc(n, dt); if (n.gone) continue;   // liegt, flieht, Polizei, Gegner
      if (own) { /* bewegt sich in js/action.js */ }
      else if (n.kind === 'walker' && !n.talking) {
        const w = a.walk[n.to];
        tmp.set(w[0] - n.pos.x, 0, w[1] - n.pos.z); const d = tmp.length();
        // Leben in der Stadt: stehen bleiben und quatschen, dem Spieler zuwinken, joggen, an Wegpunkten umschauen
        const pp = G.player.pos, pd = Math.hypot(pp.x - n.pos.x, pp.z - n.pos.z);
        if (n.wait <= 0 && !n.waved && pd < 3.2 && Math.random() < dt * 0.8) { n.waved = true; n.wait = 2.2; n.waveT = 2.2; n.face = Math.atan2(pp.x - n.pos.x, pp.z - n.pos.z); }
        if (pd > 12) n.waved = false;
        if (n.wait <= 0 && !n.chat && n.people && Math.random() < dt * 0.05) { const o = a.npcs.find(m => m !== n && m.kind === 'walker' && !m.chat && !m.talking && m.wait <= 0 && Math.hypot(m.pos.x - n.pos.x, m.pos.z - n.pos.z) < 3); if (o) { const t2 = 6 + Math.random() * 8; n.chat = o; o.chat = n; n.wait = o.wait = t2; n.face = Math.atan2(o.pos.x - n.pos.x, o.pos.z - n.pos.z); o.face = n.face + Math.PI; } }
        if (n.wait > 0) {
          n.wait -= dt;
          if (n.face != null) { let dr = n.face - n.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); n.ry += dr * Math.min(1, dt * 5); }
          const want = n.waveT > 0 ? 'wave' : n.chat ? (Math.sin(n.wait * 0.7 + (n.talk || 0)) > 0.4 ? 'laugh' : 'talk') : 'idle';
          if (n.waveT > 0) n.waveT -= dt;
          if (n.fig.curName !== want) n.fig.play(want);
          if (n.wait <= 0) { n.chat = null; n.face = null; }
        }
        else if (d < 0.4) { n.at = n.to; const nb = a.edges[n.at]; n.to = nb[(Math.random() * nb.length) | 0]; if (Math.random() < 0.25) n.wait = 2 + Math.random() * 4; }
        else {
          const jog = n.jog && n.people, sp = jog ? 3.1 : 1.35; n.pos.addScaledVector(tmp.normalize(), Math.min(d, sp * dt));
          const tr = Math.atan2(tmp.x, tmp.z); let dr = tr - n.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); n.ry += dr * Math.min(1, dt * 6);
          if (n.fig.curName !== (jog ? 'run' : 'walk')) n.fig.play(jog ? 'run' : 'walk');
        }
        n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry;
      }
      else if ((n.kind === 'superfan' || n.kind === 'journalist' || n.kind === 'guest') && !n.talking) moveSmart(n, dt);
      else if (n.kind === 'swimmer' && !n.talking) { n.pos.x += n.dir * dt * 1.1; if (n.pos.x > (n.sx1 != null ? n.sx1 : 10.5) || n.pos.x < (n.sx0 != null ? n.sx0 : -10.5)) n.dir *= -1; n.ry = n.dir > 0 ? Math.PI / 2 : -Math.PI / 2; n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; }
      if (n.hold) RW.Snacks.follow(n);
      // Figuren weit weg seltener animieren (spart Leistung)
      const d2 = n.pos.distanceToSquared(G.player.pos), hide = a.id === 'city' && d2 > [1500, 2700, 5200][E.q] && !n.always;   // > ~72 m: ausblenden (große offene Stadt)
      if (n.fig.root.visible === hide) n.fig.root.visible = !hide;
      if (n.volk && !n.down && !(n.flee > 0)) continue;   // bewegt volk.js (auch Sitzen und Liegen)
      n.skip = (n.skip || 0) + dt; if (hide) { if (n.skip > 1) n.skip = 0; continue; }
      const fd = Math.sqrt(d2); if (n.skip > (fd < 9 || n.gun ? 0 : fd < 18 ? .02 + E.last * .014 : fd < 32 ? .05 + E.last * .02 : .11 + E.last * .03)) { n.fig.update(n.skip); n.skip = 0; RW.Action.after(n); if (n.kid) { if (n.kid.head) n.kid.head.scale.setScalar(1.32); if (n.kid.chest) n.kid.chest.scale.set(0.82, 1, 0.85); } }
    }
  }

  // ---------------------------------------------------------------- Hauptschleife
  let last = performance.now(), dayT = 0, zoneT = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(); if (E.handy && now - last < (G.takt || 15)) return;   // gleichmäßiger Takt (js/tempo.js)
    const raw = Math.min(0.13, (now - last) / 1000), dt = (G.dt = G.dt ? G.dt + (raw - G.dt) * (Math.abs(raw - G.dt) > 0.02 ? 0.5 : 0.25) : raw) * (G.slow || 1); last = now; G.t += dt;   // geglättet: einzelne Zeitsprünge lassen Figur und Kamera nicht mehr zucken
    if (!G.area || !G.player) return;
    if (RW.Figur.on && RW.Figur.frame(dt)) return;   // Figur gestalten
    if (RW.Minis.cur && RW.Minis.frame(dt)) return;   // Minispiel auf der Bühne
    readPad(dt); RW.Reise.tick(dt); RW.Reise.pre(); RW.Stadt.tick(dt); RW.Vice.tick(dt); if (RW.Nord) RW.Nord.tick(dt); RW.Sport.tick(dt); RW.Disco.tick(dt); RW.UI.tick(dt); RW.Talk.tick(dt);
    if (dt > 0.045) { const n = Math.ceil(dt / 0.034); for (let i = 0; i < n; i++) updatePlayer(dt / n); } else updatePlayer(dt);   // langsame Bilder: in kleinen Schritten, damit man in Echtzeit läuft und an nichts vorbeirutscht
    RW.Zwei.tick(dt); RW.Life.tick(dt); RW.Community.tick(dt); RW.PetLife.tick(dt); RW.LiveCity.tick(dt); RW.Leben.tick(dt); RW.Strasse.tick(dt); RW.Modern.tick(dt); RW.Rad.tick(dt); RW.Volk.tick(dt); RW.Insel.tick(dt, G.t); RW.Star.tick(dt); RW.Macht.tick(dt); RW.Schiff.tick(dt); RW.Szene2.tick(dt); RW.Knast.tick(dt); RW.Unter.tick(dt); updateNpcs(dt); updateSparks(dt); if (G.started) ON.update(dt, G.area, placeLabel);
    RW.Action.tick(dt); RW.Story.tick(dt); RW.Szene.tick(dt); RW.Pride.tick(dt); RW.Podcast.tick(dt); RW.Koop.tick(dt); RW.Welt.tick(dt); RW.Faden.tick(dt); RW.Handy.tick(dt); RW.Hack.tick(dt); RW.Tuning.tick(dt); RW.Wucht.tick(dt); RW.Randale.tick(dt); RW.Dumm.tick(dt); RW.Dinge.tick(dt); RW.Klau.tick(dt); RW.Umgang.tick(); RW.Tasten.tick();
    for (const u of G.area.updates) u(dt, G.t);
    dayT -= dt; if (dayT <= 0 && G.area.light) { dayT = 20; E.applyDay(G.area, E.dayFactor(new Date())); }
    // Schatten folgen der Figur (große offene Stadt): Sonne samt Ziel mit dem Spieler mitführen, auf 4 m gerastert gegen Flimmern
    { const L = G.area.light; if (L && L.sun && L.sunOff && G.area.id === 'city') { const px = Math.round(G.player.pos.x / 4) * 4, pz = Math.round(G.player.pos.z / 4) * 4; if (L.sun.target.position.x !== px || L.sun.target.position.z !== pz) { L.sun.target.position.set(px, 0, pz); L.sun.target.updateMatrixWorld(); } L.sun.position.set(px + L.sunOff.x, L.sunOff.y, pz + L.sunOff.z); } }
    // Stadtteile (Freibad, Festplatz): eigener Name und eigenes Radio, sobald man drin ist
    zoneT -= dt; if (zoneT <= 0) { zoneT = 0.4; const a = G.area, p = G.player.pos, z = (a.zones || []).find(q => p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1) || null;
      if (z !== G.zone) { G.zone = z; $('area').textContent = z ? (z.icon || '📍') + ' ' + z.name : areaName(a); setRadio(z && z.station ? z.station : areaStation(a)); if (z) toast((z.icon || '📍') + ' ' + z.name + (z.hint ? ' – ' + z.hint : ''), 2600); } }
    RW.Koerper.tick(dt); RW.Stil.tick(dt); updateCamera(dt); if (G.area.sky && G.area.id === 'city') G.area.sky.position.set(E.camera.position.x, 0, E.camera.position.z); if (G.roll) E.camera.rotateZ(G.roll); if (G.shake) { E.camera.position.y += (Math.random() - .5) * G.shake; G.shake = 0; }
    for (const [owner, b] of bubbles) { const o = owner.fig && owner.fig.root; if (!o || G.t > b.until || !o.visible || !o.parent) { b.el.hidden = true; continue; } b.el.hidden = false; placeLabel(b.el, o, 2.45); }
    RW.Leben.nach(); RW.Strasse.nach(); RW.Rad.nach(dt); RW.Koerper.nach(dt); RW.Unter.kamera(); RW.Kino.tick(dt); RW.Fahr.tick(dt); RW.Gang.nach(dt); RW.Dumm.nach(dt); RW.Next.tick(dt); E.frei = !!(G.area.sky && !G.indoor && G.area.id === 'city'); RW.Tempo.tick(dt); RW.Regen.tick(dt); RW.Lan.tick(dt); if (RW.Zwei.da) RW.Zwei.bild(dt); else E.render(); RW.EscMuseum.post(); RW.Screen3D.post(); RW.Tempo.ende(performance.now() - now);
  }

  // ---------------------------------------------------------------- Knöpfe verdrahten
  function wire() {
    // Zurück-Taste des Handys: schließt Fenster Schritt für Schritt, statt das Spiel zu verlassen
    try { history.pushState({ rw: 1 }, ''); addEventListener('popstate', () => { if (!G.started || G.panel === 'pTitle') return; history.pushState({ rw: 1 }, ''); back(); }); } catch (e) { /* eingebettet ohne Verlauf */ }
    bindPointer();
    addEventListener('resize', () => E.renderer && E.resize());
    $('cmdList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) runCmd(+b.dataset.i); });
    $('btnAct').addEventListener('click', act); $('btnJump').addEventListener('click', jump);
    $('btnEmote').addEventListener('click', () => RW.Disco.toggle());
    $('btnMenu').addEventListener('click', () => openPanel('pMenu'));
    $('prompt').addEventListener('click', act);
    $('now').addEventListener('click', openRadio);
    $('netChip').addEventListener('click', openOnline);
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', back));
    // Titel
    $('btnPlay').addEventListener('click', async () => {
      if (!G.worldOk) { checkWorld(); return; }
      if (G.starting) return;
      const nm = $('titleName').value.trim().slice(0, 16);
      G.starting = true; const ok = nm ? await nameClaim(nm) : true; G.starting = false; if (!ok) return;
      if (nm && !cloudUser()) { if (nm !== S.name) S.nameTk = ''; S.name = nm; } else if (nm && !S.nameTk) S.name = nm;
      if (!S.name) S.name = 'Gast' + Math.floor(100 + Math.random() * 900);
      G.started = true; dailyQuests();
      RW.Community.daily(); openPanel(null); setRadio(G.radio); hud(); renderCmd(); save();
      if (S.help && !G.lokal && !/^#lan=/.test(location.hash)) { S.help = false; save(); setTimeout(() => openPanel('pHelp'), 600); }
      ON.start(onlineCtx()); ON.setArea(G.area.id); netChip(); const lok = RW.Lan.link() || G.lokal; if (lok) { if (S.vorspann == null) S.vorspann = 1; setTimeout(() => { if (G.panel !== 'pLokal') RW.Lan.auf(); }, 700); } if (!lok && !S.vorspann && !G.pendingArea && G.area.id === 'city' && !/[?&](join|hour)=/.test(location.search)) setTimeout(() => { if (!G.panel || G.panel === 'pHelp' || G.panel === 'pChoice') { const p = G.panel; RW.Kino.vorspann(() => { if (p === 'pHelp') openPanel('pHelp'); }); } }, 900);
      refreshBoards(); setInterval(refreshBoards, 60000); drawCityStatic();
      if (G.pendingArea && G.pendingArea !== 'city') { const a = G.pendingArea; G.pendingArea = null; setTimeout(() => gotoArea(a), 300); }
    });
    $('btnStory').addEventListener('click', () => { if (!G.worldOk) return checkWorld(); $('btnPlay').click(); const t = setInterval(() => { if (!G.started) return; if (G.panel) return; clearInterval(t); if (RW.Story.active) RW.Story.start(); else RW.Story.menu(); }, 500); });
    $('mStory').addEventListener('click', () => RW.Faden.more()); $('mHandy').addEventListener('click', () => RW.Handy.open()); $('mPride').addEventListener('click', () => RW.Pride.app()); $('mBadges').addEventListener('click', () => RW.Szene.openBadges()); $('setAction').addEventListener('click', () => RW.Action.settings());
    $('btnTitleAvatar').addEventListener('click', openAvatar);
    $('btnTitleCloud').addEventListener('click', () => { openPanel('pSettings'); G.panelBack = 'pTitle'; });
    // Menü
    $('mAvatar').addEventListener('click', openAvatar);
    $('mShop').addEventListener('click', () => openShop());
    $('mQuests').addEventListener('click', () => { renderQuests(); openPanel('pQuests'); });
    $('mMap').addEventListener('click', openMap);
    $('mRadio').addEventListener('click', openRadio);
    $('mOnline').addEventListener('click', openOnline); $('mLokal').addEventListener('click', () => RW.Lan.auf());
    $('btnLokal').addEventListener('click', () => { if (!G.worldOk) return checkWorld(); G.lokal = 1; $('btnPlay').click(); });
    $('mChat').addEventListener('click', () => openChat());
    $('mCharts').addEventListener('click', () => RW.Site.openCharts(G.area && G.area.station || ''));
    $('mMitmach').addEventListener('click', () => RW.Site.openMitmach());
    $('mMag').addEventListener('click', () => RW.Site.openMagazin());
    $('mSocial').addEventListener('click', () => RW.Site.openSocial());
    $('radioInfo').addEventListener('click', () => RW.Site.openStation(G.area && G.area.station || S.fav));
    $('mPhoto').addEventListener('click', () => RW.Photo.open());
    $('mSettings').addEventListener('click', () => { $('setQ').value = String(E.q); $('setWx').value = S.wetter || ''; $('setMusic').checked = S.music; $('setAmb').checked = S.amb !== false; openPanel('pSettings'); });
    $('mHelp').addEventListener('click', () => openPanel('pHelp'));
    $('mLife').addEventListener('click', () => RW.Life.open());
    $('mRooms').addEventListener('click', () => RW.Social.openRooms());
    $('mCrew').addEventListener('click', () => RW.Community.openCrew());
    $('mPet').addEventListener('click', () => RW.PetLife.open());
    $('mMail').addEventListener('click', () => RW.Social.openMail());
    $('mProfile').addEventListener('click', () => RW.Social.openProfile());
    $('mHome').addEventListener('click', () => { openPanel(null); travel({ x: -41.3, z: 14, ry: -Math.PI / 2 }); });
    $('mExit').addEventListener('click', () => { saveNow(); location.href = '../'; });
    $('mResume').addEventListener('click', () => openPanel(null));
    // Avatar
    $('avRows').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) stepRow(b.dataset.k, +b.dataset.d); });
    $('avWard').addEventListener('click', e => { const b = e.target.closest('button[data-outfit]'); if (b) wearOutfit(b.dataset.outfit); });
    $('avKit').addEventListener('click', () => { if (S.look.people) { S.look.lastPeople = S.look.people; S.look.people = ''; } else S.look.people = S.look.lastPeople || (S.look.body === 'w' ? 'pc_c02' : 'pc_c03'); save(); renderAvatar(); rebuildPlayer(); });
    $('avDone').addEventListener('click', closeAvatar);
    $('avRandom').addEventListener('click', () => { const real = !!S.look.people, l = randLook((Math.random() * 1e4) | 0); l.hat = null; l.size = 1; if (real) { const own = RW.People.MODELS.filter(m => outfitOwned(m[0]) && m[4] >= 0); l.people = own[(Math.random() * own.length) | 0][0]; } else l.people = ''; S.look = l; renderAvatar(); rebuildPlayer(); save(); });
    $('avTurn').addEventListener('click', () => { G.cam.yaw += Math.PI / 2; });
    // Shop
    $('shopTabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) { shopTab = b.dataset.tab; renderShop(); } });
    $('shopList').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) buy(b.dataset.id); });
    // Radio
    $('radioList').addEventListener('click', e => {
      const b = e.target.closest('button[data-slug]'); if (!b) return;
      if (musicOn()) RW.Music.stop(false); S.fav = b.dataset.slug; S.music = true; save(); toast('📻 ' + D.station(S.fav).name + ' ist dein Lieblingssender');
      if (!G.area.station) setRadio(areaStation(G.area)); openPanel(null);
    });
    $('radioToggle').addEventListener('click', () => { S.music = !S.music; save(); setRadio(areaStation(G.area)); $('radioToggle').textContent = S.music ? '🔇 Radio aus' : '🔊 Radio an'; });
    $('radioVol').addEventListener('input', e => { S.vol = clamp(+e.target.value / 100, 0, 1); audio.volume = S.vol; RW.Music.setVol(S.vol); save(); });
    $('radioMusic').addEventListener('click', () => RW.Music.open());
    $('mMusic').addEventListener('click', () => RW.Music.open());
    // Online
    $('onAll').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b) gotoArea(b.dataset.goto); });
    // Mall und Bus
    $('merchList').addEventListener('click', async e => {
      const b = e.target.closest('button[data-m]'); if (!b) return;
      const m = RW.Style.MERCH.find(x => x.id === b.dataset.m); if (!m) return;
      const wear = l => { l.top = m.color; l.topStyle = m.style; l.print = m.slug; };
      if (owns(m.id)) { wear(S.look); save(); rebuildPlayer(); toast('👕 Angezogen: ' + m.name); }
      else if (await restyle(wear, m.price, '🛍️ Gekauft und angezogen: ' + m.name)) { S.owned.push(m.id); save(); quest('style', 1); }
      openMerch();
    });
    $('merchOff').addEventListener('click', () => { if (!S.look.print) return; delete S.look.print; save(); rebuildPlayer(); toast('Aufdruck abgelegt'); openMerch(); });
    $('salonStyles').addEventListener('click', async e => { const b = e.target.closest('button[data-hs]'); if (!b || S.look.hair.style === b.dataset.hs) return; if (await restyle(l => { l.hair = Object.assign({}, l.hair, { style: b.dataset.hs }); }, 15, '💇 Neue Frisur!')) openSalon(); });
    $('salonColors').addEventListener('click', async e => { const b = e.target.closest('button[data-hc]'); if (!b || S.look.hair.color === b.dataset.hc) return; if (await restyle(l => { l.hair = Object.assign({}, l.hair, { color: b.dataset.hc }); }, 15, '🎨 Neue Haarfarbe!')) openSalon(); });
    $('salonBeard').addEventListener('click', async () => { if (await restyle(l => { if (l.beard) delete l.beard; else l.beard = l.hair.color; }, 15, S.look.beard ? '🪒 Frisch rasiert!' : '🧔 Bart steht dir!')) openSalon(); });
    $('tatPlace').addEventListener('click', e => { const b = e.target.closest('button[data-tp]'); if (b) { G.tatPlace = b.dataset.tp; openTattoo(); } });
    $('tatList').addEventListener('click', async e => {
      const b = e.target.closest('button[data-td]'); if (!b) return;
      const t = RW.Style.TATTOOS.find(x => x.id === b.dataset.td), pl = G.tatPlace || 'ur';
      if (await restyle(l => { l.tattoos = (l.tattoos || []).filter(x => x.p !== pl).concat([{ d: t.id, p: pl }]).slice(-4); }, t.price, '🖋️ Frisch gestochen: ' + t.name)) { quest('style', 1); openTattoo(); }
    });
    $('tatRemove').addEventListener('click', async () => { const pl = G.tatPlace; if (await restyle(l => { l.tattoos = (l.tattoos || []).filter(x => x.p !== pl); }, 10, '✨ Weggelasert')) openTattoo(); });
    $('busList').addEventListener('click', e => { const b = e.target.closest('button[data-bus]'); if (!b) return; openPanel(null); sfx(330); toast('🚌 Linie 24 fährt los …'); gotoArea(b.dataset.bus); });
    $('onHere').addEventListener('click', e => { const b = e.target.closest('[data-mute]'); if (!b) return; const id = b.dataset.mute; if (ON.muted.has(id)) ON.muted.delete(id); else ON.muted.add(id); openOnline(); });
    $('onCopy').addEventListener('click', async () => { const u = inviteLink(); try { if (navigator.share && touch) await navigator.share({ title: 'RicoReWi World', text: 'Komm in die RicoReWi World – wir sind schon da!', url: u }); else { await navigator.clipboard.writeText(u); toast('Link kopiert – schick ihn deinen Freunden'); } } catch (e) { } });
    $('netRetry').addEventListener('click', () => { $('netDownTxt').textContent = 'Verbinde neu …'; ON.lookChanged(); });
    $('chatSend').addEventListener('click', () => RW.Site.sendChat());
    $('chatIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); RW.Site.sendChat(); } });
    $('btnChat').addEventListener('click', () => roomChat(!$('rchat').classList.contains('open')));
    $('rchatSend').addEventListener('click', sendRoom);
    $('rchatWall').addEventListener('click', () => { roomChat(false); openChat(); });
    $('rchatClose').addEventListener('click', () => roomChat(false));
    $('rchatIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); sendRoom(); } else if (e.key === 'Escape') { e.preventDefault(); roomChat(false); } });
    // Einstellungen
    $('setWx').addEventListener('change', e => { S.wetter = e.target.value; save(); RW.LiveCity.neuWetter(); });
    $('setQ').addEventListener('change', e => { S.quality = +e.target.value; saveNow(); toast('Grafik wird neu geladen …'); setTimeout(() => location.reload(), 500); });
    $('setAmb').addEventListener('change', e => { S.amb = e.target.checked; save(); });
    $('setMusic').addEventListener('change', e => { S.music = e.target.checked; save(); setRadio(areaStation(G.area)); });
    $('setReset').addEventListener('click', () => { if (!confirm('Wirklich alles zurücksetzen? Funken, Käufe und Aussehen gehen verloren.')) return; localStorage.removeItem(KEY); location.reload(); });
    // Pause im Hintergrund: Radio leiser stellen ist nicht nötig, Spielstand sichern
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
    addEventListener('pagehide', () => { saveNow(); ON.leave(); });
  }

  wire();
  hud();
  boot().catch(err => { console.error(err); $('loadTxt').textContent = 'Die Welt konnte nicht geladen werden. Bitte Seite neu laden.'; });
})(typeof window !== 'undefined' ? window : globalThis);
