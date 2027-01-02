'use strict';
/* Casino – Lobby, Navigation zwischen den Spielen, gemeinsame Einblendungen (Big Win, Freispiele, Risiko). */
(function (G) {
  const THREE = G.THREE, Gfx = G.CasinoGfx, S = G.CasinoSymbols, L = G.CasinoLogic, C = G.CasinoCore, T = G.CasinoTables;
  const { $, el, fmt, wallet, sound, wait } = C;
  const MACHINES = G.CasinoMachines.MACHINES;
  const TABLES = [
    { id: 'roulette', title: 'Roulette', tag: 'Europäisch · 3D-Kessel', cls: T.Roulette, theme: { a: '#d4af37', b: '#c8102e', c: '#0a8a3a', bg: '#0a1a10', tile: ['#123', '#012'] } },
    { id: 'blackjack', title: 'Blackjack', tag: '3 : 2 · Teilen & Verdoppeln', cls: T.Blackjack, theme: { a: '#ffd24a', b: '#0f766e', c: '#22c55e', bg: '#04140c', tile: ['#0b3', '#021'] } },
    { id: 'poker', title: 'Video-Poker', tag: 'Jacks or Better 9/6', cls: T.Poker, theme: { a: '#60a5fa', b: '#7c3aed', c: '#22d3ee', bg: '#070b24', tile: ['#123', '#012'] } },
    { id: 'wheel', title: 'Glücksrad', tag: 'Money Wheel · bis 40 : 1', cls: T.Wheel, theme: { a: '#ffd24a', b: '#ff2d95', c: '#3b82f6', bg: '#1a0820', tile: ['#123', '#012'] } }
  ];
  const B = G.CasinoBrand, LV = G.CasinoLevels, MS = G.CasinoMissions, BN = G.CasinoBonus;
  // Kennzeichen auf den Lobby-Karten (nur Anzeige)
  const BADGE = { 'gold-reels': 'TOP', 'nugget-rush': 'HOT', 'dragon-hoard': 'NEU', 'elven-realm': 'NEU' };
  const hud = $('#hud'), lobbyEl = $('#lobby'), menuEl = $('#menu'), topTitle = $('#ttl');
  let current = null, lobbyScene = null, filter = C.data.filter || 'all';

  // ---------- Kopfleiste ----------
  const balEl = $('#bal b');
  let shownBal = wallet.shown, balAnim = 0;
  wallet.on(v => {
    cancelAnimationFrame(balAnim); const from = shownBal, t0 = performance.now(), dur = Math.min(900, 200 + Math.abs(v - from) / 20);
    const step = now => { const k = Math.min(1, (now - t0) / dur); shownBal = from + (v - from) * k; balEl.textContent = fmt(shownBal); if (k < 1) balAnim = requestAnimationFrame(step); };
    balAnim = requestAnimationFrame(step);
  });
  balEl.textContent = fmt(wallet.shown);
  const sndBtn = $('#snd');
  const setSndIcon = () => { sndBtn.textContent = sound.on ? '🔊' : '🔇'; };
  setSndIcon();
  sndBtn.onclick = () => App.toggleSound();
  $('#back').onclick = () => { sound.play('click'); if (current) App.home(); else if (!lobbyEl.hidden) location.hash = ''; else if (inFrame()) history.back(); else location.href = '../'; };
  $('#fs').onclick = () => { const d = document; try { if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* nicht unterstützt */ } };
  if (!document.documentElement.requestFullscreen) $('#fs').hidden = true;
  function inFrame() { try { return top !== self; } catch (e) { return true; } }

  // ---------- Lobby ----------
  function cardArt(def, kind, wide) {
    const W = wide ? 760 : 480, c = Gfx.canvas(W, 300), g = c.getContext('2d'), th = def.theme;
    g.translate((W - 480) / 2, 0); g.save(); g.translate(-(W - 480) / 2, 0); g.scale(W / 480, 1);
    g.fillStyle = S.lg(g, 0, 0, 0, 300, th.bg, '#04030a'); g.fillRect(0, 0, 480, 300);
    g.globalAlpha = 0.7; g.fillStyle = S.rg(g, 240, 110, 10, 280, th.b, 'rgba(0,0,0,0)'); g.fillRect(0, 0, 480, 300); g.globalAlpha = 1;
    // weiche Lichtstrahlen aus der Mitte
    g.save(); g.translate(240, 130); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.fillStyle = S.lg(g, 0, 0, 0, -320, S.hexA(i % 2 ? th.a : th.c, 0.16), 'rgba(0,0,0,0)'); g.beginPath(); g.moveTo(0, 0); g.lineTo(-22, -320); g.lineTo(22, -320); g.fill(); }
    g.restore();
    // Funkeln
    g.restore();
    for (let i = 0; i < 26; i++) { const x = (i * 97) % W - (W - 480) / 2, y = (i * 53) % 190, r = 0.6 + (i % 4) * 0.6; g.fillStyle = 'rgba(255,255,255,' + (0.25 + (i % 3) * 0.2) + ')'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    if (kind === 'slot') {
      const m = def, pick = m.symbols.filter(s => s.pay).slice(0, 3), arts = pick.map(s => s.art || s.id);
      const show = m.cover || [arts[1] || arts[0], arts[0], arts[2] || arts[0]];
      // Bühne mit Spiegelung unter den Symbolen
      g.fillStyle = S.rg(g, 240, 196, 10, 200, S.hexA(th.a, 0.45), 'rgba(0,0,0,0)'); g.beginPath(); g.ellipse(240, 196, 210, 26, 0, 0, 7); g.fill();
      [0, 2, 1].forEach(i => { const a = show[i]; g.save(); const x = 70 + i * 120, y = i === 1 ? 40 : 66, sz = i === 1 ? 160 : 124; g.translate(x + (i === 1 ? -20 : 0), y);
        g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.shadowOffsetY = 10; g.scale(sz / 200, sz / 200); S.drawArt(g, a); g.restore(); });
    } else if (def.id === 'roulette') {
      g.save(); g.translate(240, 120); for (let i = 0; i < 37; i++) { const a0 = i / 37 * Math.PI * 2, a1 = (i + 1) / 37 * Math.PI * 2, n = L.WHEEL[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 105, a0, a1); g.fillStyle = n === 0 ? '#0a8a3a' : L.RED.has(n) ? '#c8102e' : '#151515'; g.fill(); }
      g.fillStyle = S.rg(g, 0, 0, 5, 70, '#c08a3a', '#3a1c0a'); g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#d4af37'; g.beginPath(); g.arc(0, 0, 108, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, -58, 9, 0, 7); g.fill(); g.restore();
    } else if (def.id === 'blackjack' || def.id === 'poker') {
      const cards = def.id === 'blackjack' ? [0, 12 + 13] : [0, 12, 11, 10, 9].map(r => r + 26);
      cards.forEach((cc, i) => { const cv = T.cardCanvas(cc, def.theme); g.save(); const n = cards.length; g.translate(240 + (i - (n - 1) / 2) * (n > 2 ? 52 : 70), 140); g.rotate((i - (n - 1) / 2) * 0.16); g.drawImage(cv, -38 - 58, -2 - 90, 256 * 0.72, 256 * 0.72); g.restore(); });
    } else {
      g.save(); g.translate(240, 120); const segs = L.WHEEL_SEGS, COL = { 1: '#f59e0b', 2: '#3b82f6', 5: '#a855f7', 10: '#22c55e', 20: '#ef4444', star: '#111827', logo: '#ff2d95' };
      segs.forEach((k, i) => { const a = i / 54 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 108, a, a + Math.PI * 2 / 54); g.fillStyle = COL[k]; g.fill(); });
      g.lineWidth = 8; g.strokeStyle = '#d4af37'; g.beginPath(); g.arc(0, 0, 110, 0, 7); g.stroke(); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
      g.fillStyle = '#ff2d55'; g.beginPath(); g.moveTo(-14, -128); g.lineTo(14, -128); g.lineTo(0, -100); g.fill(); g.restore();
    }
    const grad = g.createLinearGradient(0, 190, 0, 300); grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,.9)'); g.fillStyle = grad; g.fillRect(-(W - 480) / 2, 180, W, 120);
    const t = def.title.toUpperCase(); let fs = 48; g.font = 'italic 900 48px ' + S.FONT; const tw = g.measureText(t).width; if (tw > 430) fs = Math.floor(48 * 430 / tw);
    g.save(); g.shadowColor = th.a; g.shadowBlur = 22; S.text(g, t, 240, 254, fs, S.gold(g, 228, 282), '#1a0800', 8, true); g.restore();
    S.text(g, t, 240, 254, fs, S.gold(g, 228, 282), null, 0, true);
    // Innenrahmen mit Glanzkante
    g.lineWidth = 3; g.strokeStyle = S.lg(g, 0, 0, 0, 300, 'rgba(255,255,255,.55)', 'rgba(255,255,255,.05)', 'rgba(255,255,255,.25)'); S.rr(g, 4 - (W - 480) / 2, 4, W - 8, 292, 22); g.stroke();
    return c;
  }
  function buildLobby() {
    const items = [...MACHINES.map(m => ({ def: m, kind: 'slot' })), ...TABLES.map(t => ({ def: t, kind: 'table' }))];
    lobbyEl.innerHTML = `
      <div class="hero"><div class="brand"><canvas class="crest" width="240" height="240" aria-hidden="true"></canvas>
          <div class="logo"><b>${B.top}</b><span>${B.sub}</span></div></div>
        <div class="mjp"><small>💎 MYSTERY JACKPOT</small><b></b><small>für alle Automaten · fällt zufällig</small></div></div>
      <div class="pbar glass">
        <button class="pill gold" data-nav id="daily">🎁 Tagesbonus</button><button class="pill" data-nav id="refill" hidden>💰 Spielgeld nachfüllen</button>
        <button class="pill" data-nav id="cur" title="Währung der Anzeige (nur Spielgeld)"></button><button class="pill" data-nav id="autofs" title="Spiele automatisch im Vollbild öffnen"></button></div>
      <div class="tabs" role="tablist"><button class="tab" data-nav data-f="all">Alle Spiele</button><button class="tab" data-nav data-f="slot">🎰 Automaten</button><button class="tab" data-nav data-f="table">🃏 Tischspiele</button></div>
      <div class="grid"></div>
      <div id="cloudMount" class="cloudbox"></div>
      <p class="note"><b>${B.name}</b> · Nur Spielgeld – keine Einzahlung, keine Auszahlung, keine echten Gewinne. Ab 18 empfohlen. Steuerung: Touch, Maus, Tastatur (Pfeile, Enter, Leertaste, Esc) oder Gamecontroller (A wählen/drehen, B zurück, LB/RB Einsatz, Y Info).</p>`;
    const grid = lobbyEl.querySelector('.grid');
    { const cg = lobbyEl.querySelector('.crest').getContext('2d'); cg.scale(1.2, 1.2); S.drawArt(cg, 'emblem'); }
    items.forEach(({ def, kind }, i) => {
      const b = el('button', 'gcard ' + kind); b.setAttribute('data-nav', ''); if (i === 0) b.setAttribute('data-default', '');
      b.dataset.kind = kind; b.dataset.id = def.id; b.style.setProperty('--a', def.theme.a); b.style.setProperty('--b', def.theme.b);
      if (i === 0) b.classList.add('feat');
      b.appendChild(cardArt(def, kind, i === 0));
      if (BADGE[def.id]) b.appendChild(el('i', 'badge b' + BADGE[def.id].toLowerCase(), BADGE[def.id]));
      b.appendChild(el('div', 'gmeta', `<b>${def.title}</b><small>${def.tag}</small>`));
      b.onclick = () => { sound.play('click'); location.hash = (kind === 'slot' ? 'slot/' : 'table/') + def.id; };
      grid.appendChild(b);
    });
    lobbyEl.querySelectorAll('.tab').forEach(t => { t.onclick = () => { filter = t.dataset.f; C.data.filter = filter; C.save(); applyFilter(); sound.play('click'); }; });
    $('#daily').onclick = () => dailyWheel();
    $('#cur').onclick = () => { C.setCurrency(C.data.cur === 'USD' ? 'EUR' : 'USD'); sound.play('click'); balEl.textContent = fmt(wallet.shown); shownBal = wallet.shown; refreshLobby(); };
    $('#autofs').onclick = () => { C.data.autoFs = !C.data.autoFs; C.save(); sound.play('click'); refreshLobby(); };
    $('#refill').onclick = () => { wallet.refill(); sound.play('coin'); C.toast('💰 +' + fmt(wallet.START) + ' Spielgeld'); refreshLobby(); };
    applyFilter(); refreshLobby();
  }
  function applyFilter() { lobbyEl.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.f === filter)); lobbyEl.querySelectorAll('.gcard').forEach(c => { c.hidden = filter !== 'all' && c.dataset.kind !== filter; }); }
  function refreshLobby() {
    const today = new Date().toISOString().slice(0, 10);
    $('#daily').classList.toggle('done', C.data.daily === today); $('#daily').textContent = C.data.daily === today ? '✓ Tagesrad gedreht' : '🎡 Tagesrad';
    drawLevelCard();
    $('#refill').hidden = wallet.bal >= 1000;
    $('#cur').textContent = C.data.cur === 'USD' ? '💲 Dollar' : '💶 Euro';
    lobbyEl.querySelector('.mjp b').textContent = fmt(App.mystery());
    $('#autofs').textContent = '⛶ Vollbild ' + (C.data.autoFs ? 'an' : 'aus'); $('#autofs').hidden = !document.fullscreenEnabled;
  }
  wallet.on(() => { if (!current) { refreshLobby(); refreshMenu(); } });

  function lobby3d() {
    if (!Gfx.ok) return null;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100); camera.position.set(0, 0, 12);
    const th = { a: '#ffd24a', b: '#c27800', c: '#6d4bd8', bg: '#0f0a24' };
    const bg = Gfx.backdrop(scene, th, { dots: 90, noPlane: true }); Gfx.lights(scene, th);
    const N = 26, geo = new THREE.CylinderGeometry(0.5, 0.5, 0.09, 28); geo.rotateX(Math.PI / 2);
    const coins = new THREE.InstancedMesh(geo, Gfx.coinMaterials(), N); scene.add(coins);
    const P = []; for (let i = 0; i < N; i++) P.push({ x: (Math.random() - 0.5) * 22, y: (Math.random() - 0.5) * 14, z: -2 - Math.random() * 6, r: Math.random() * 6, w: 0.3 + Math.random() * 0.8, v: 0.15 + Math.random() * 0.35 });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    return {
      scene, camera, idleFps: 30,
      resize() { camera.aspect = innerWidth / innerHeight; camera.clearViewOffset(); camera.updateProjectionMatrix(); },
      update(dt, t) {
        bg.update(t);
        for (let i = 0; i < N; i++) { const p = P[i]; p.y -= p.v * dt; if (p.y < -8) p.y = 8; m4.compose(v.set(p.x + Math.sin(t * 0.3 + i) * 0.4, p.y, p.z), q.setFromEuler(e.set(t * p.w + p.r, t * p.w * 0.6, 0)), s); coins.setMatrixAt(i, m4); }
        coins.instanceMatrix.needsUpdate = true; return false;
      },
      dispose() { Gfx.dispose(scene); }
    };
  }

  // ---------- Navigation ----------
  async function route() {
    const h = location.hash.replace(/^#/, ''); const [kind, id] = h.split('/');
    const def = kind === 'slot' ? MACHINES.find(m => m.id === id) : kind === 'table' ? TABLES.find(t => t.id === id) : null;
    if (current) { current.leave(); current = null; wallet.reveal(); }
    G.CasinoOverlay.closeAll();
    hud.innerHTML = '';
    if (!def) { if (kind === 'spiele') { if (id) { filter = id; applyFilter(); } showLobby(); } else showMenu(); return; }
    C.data.lastGame = h; C.save();
    if (!Gfx.ok) { C.toast('3D wird von diesem Gerät nicht unterstützt'); location.hash = ''; return; }
    // Spiele im Vollbild: klappt nur direkt nach einer Berührung/einem Klick, sonst bleibt die Ansicht wie sie ist
    // Spiele im Vollbild (Hoch- und Querformat bleiben frei); klappt nur direkt nach einer Berührung/einem Klick
    if (C.data.autoFs && document.fullscreenEnabled && !document.fullscreenElement) { try { const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* nicht erlaubt */ } }
    lobbyEl.hidden = true; menuEl.hidden = true; $('#sbg').hidden = true; document.body.classList.remove('inmenu'); document.body.classList.add('ingame'); document.body.classList.remove('inlobby'); document.body.classList.toggle('inslot', kind === 'slot');
    topTitle.textContent = def.title; document.title = def.title + ' – ' + B.name;
    if (lobbyScene) { lobbyScene.dispose(); lobbyScene = null; }
    if (G.CasinoMusic) G.CasinoMusic.play(def.id);
    if (kind === 'table') App.track({ table: true });
    current = kind === 'slot' ? new G.CasinoSlot.SlotScreen(def, App) : new def.cls(App, def);
    await current.enter(hud);
    if (current && current.resize) current.resize(innerWidth, innerHeight);
  }
  // ---------- Hauptmenü ----------
  function menuBg() {
    const bg = $('#sbg'); if (!G.CasinoScenes) return;
    if (!bg.firstChild) { const c = G.CasinoScenes.paint({ id: 'gold-reels', theme: MACHINES[0].theme }); if (c) bg.appendChild(c); }
    bg.hidden = false; if (Gfx.renderer) Gfx.renderer.setClearAlpha(0);
  }
  function buildMenu() {
    const slots = MACHINES.length, f = MACHINES[0];
    menuEl.innerHTML = `
      <div class="mhead"><div class="brand"><canvas class="crest" width="240" height="240" aria-hidden="true"></canvas><div class="logo"><b>${B.top}</b><span>${B.sub}</span></div></div>
        <div class="mjp"><small>💎 MYSTERY JACKPOT</small><b></b><small>für alle Automaten · fällt zufällig</small></div></div>
      <div class="mcol">
        <button class="pcard glass" data-nav aria-label="Stufe und Erfahrung"></button>
        <div class="mdock">
          <button class="dk tb" data-nav data-act="time"><i>⏰</i><span><small>ZEITBONUS</small><b></b></span></button>
          <button class="dk wh" data-nav data-act="wheel"><i>🎡</i><span><small>TAGESRAD</small><b></b></span></button>
          <button class="dk pg" data-nav data-act="pig"><i>🐷</i><span><small>SPARSCHWEIN</small><b></b></span><u><s></s></u></button>
        </div>
        <button class="mbig slots" data-nav data-default data-go="spiele/slot"><span class="mart"></span><span class="mtx"><small>${slots} AUTOMATEN</small><b>SPIELEN</b><em>Freispiele · Bonusspiele · Jackpots</em></span></button>
        <div class="mcar-h"><b>🔥 Beliebte Automaten</b><button class="pill" data-nav data-go="spiele/slot">Alle ${slots} ›</button></div>
        <div class="mcar"></div>
        <button class="mbig cont" data-nav data-go="" hidden><span class="mart"></span><span class="mtx"><small>WEITERSPIELEN</small><b class="ct"></b></span></button>
        <div class="mrow">
          <button class="mtile" data-nav data-go="spiele/table"><i>🃏</i><b>Tischspiele</b><small>Roulette · Blackjack · Poker</small></button>
          <button class="mtile" data-nav data-act="mis"><i>📋</i><b>Aufgaben</b><small>Täglich neu · Erfolge</small><em class="mbadge" hidden></em></button>
          <button class="mtile" data-nav data-act="ranks"><i>🏆</i><b>Ränge</b><small>Stufen & Belohnungen</small></button>
          <button class="mtile" data-nav data-act="set"><i>⚙️</i><b>Einstellungen</b><small>Ton · Währung · Tempo</small></button>
        </div>
      </div>
      <p class="note">Nur Spielgeld – keine Einzahlung, keine Auszahlung, keine echten Gewinne. Ab 18 empfohlen.</p>`;
    { const cg = menuEl.querySelector('.crest').getContext('2d'); cg.scale(1.2, 1.2); S.drawArt(cg, 'emblem'); }
    menuEl.querySelector('.slots .mart').appendChild(cardArt(f, 'slot', true));
    const car = menuEl.querySelector('.mcar');
    MACHINES.slice(1).forEach(def => {
      const b = el('button', 'ccard'); b.setAttribute('data-nav', ''); b.dataset.go = 'slot/' + def.id; b.style.setProperty('--a', def.theme.a);
      b.appendChild(cardArt(def, 'slot')); b.setAttribute('aria-label', def.title);
      if (BADGE[def.id]) b.appendChild(el('i', 'badge b' + BADGE[def.id].toLowerCase(), BADGE[def.id]));
      car.appendChild(b);
    });
    menuEl.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { sound.play('click'); location.hash = b.dataset.go; }; });
    menuEl.querySelector('.pcard').onclick = () => { sound.play('click'); levelInfo(); };
    menuEl.querySelector('[data-act=ranks]').onclick = () => { sound.play('click'); levelInfo(); };
    menuEl.querySelector('[data-act=wheel]').onclick = () => dailyWheel();
    menuEl.querySelector('[data-act=time]').onclick = () => {
      const bn = bon(), v = BN.takeTime(bn, LV.daily(App.level().lvl), Date.now());
      if (!v) { sound.play('click'); C.toast('⏰ Nächster Zeitbonus in ' + hms(BN.timeLeft(bn, Date.now()))); return; }
      C.save(); wallet.give(v); sound.play('big'); C.toast('⏰ Zeitbonus +' + fmt(v)); coinRain(menuEl.querySelector('.dk.tb')); refreshMenu();
    };
    menuEl.querySelector('[data-act=pig]').onclick = () => piggy();
    if (!dockT) dockT = setInterval(() => { if (!menuEl.hidden) drawDock(); }, 1000);
    menuEl.querySelector('[data-act=set]').onclick = () => { sound.play('click'); settings(); };
    menuEl.querySelector('[data-act=mis]').onclick = () => { sound.play('click'); missions(); };
  }
  function refreshMenu() {
    if (menuEl.hidden) return;
    menuEl.querySelector('.mjp b').textContent = fmt(App.mystery());
    const last = C.data.lastGame || '', [k, id] = last.split('/'), def = k === 'slot' ? MACHINES.find(m => m.id === id) : k === 'table' ? TABLES.find(t => t.id === id) : null;
    const cb = menuEl.querySelector('.cont'); cb.hidden = !def;
    if (def && cb.dataset.go !== last) { cb.dataset.go = last; cb.querySelector('.ct').textContent = def.title; const a = cb.querySelector('.mart'); a.innerHTML = ''; a.appendChild(cardArt(def, k === 'slot' ? 'slot' : 'table')); }
    drawLevelCard(); drawDock();
    const n = MS.open(C.data.mis || (C.data.mis = {})), bd = menuEl.querySelector('.mbadge'); bd.hidden = !n; bd.textContent = n;
  }
  // ---------- Zeitbonus, Glücksrad, Sparschwein ----------
  let dockT = 0;
  const bon = () => C.data.bon || (C.data.bon = {});
  const hms = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h + ':' + String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function drawDock() {
    const bn = bon(), now = Date.now(), d = LV.daily(App.level().lvl), tl = BN.timeLeft(bn, now);
    const tb = menuEl.querySelector('.dk.tb'); tb.classList.toggle('ready', !tl); tb.querySelector('b').textContent = tl ? hms(tl) : '+' + fmt(BN.timeAmount(d));
    const wr = BN.wheelReady(bn, now), wh = menuEl.querySelector('.dk.wh'); wh.classList.toggle('ready', wr); wh.querySelector('b').textContent = wr ? 'Tag ' + BN.streakDay(bn, now) + ' · ×' + BN.STREAK[BN.streakDay(bn, now) - 1] : '✓ morgen';
    const pg = menuEl.querySelector('.dk.pg'), pv = bn.pig || 0, cap = BN.piggyCap(d); pg.classList.toggle('ready', pv >= 500); pg.querySelector('b').textContent = fmt(Math.floor(pv)); pg.querySelector('s').style.width = Math.min(100, pv / cap * 100).toFixed(1) + '%';
    const dv = menuEl.querySelector('[data-act=daily] .dv'); if (dv) dv.textContent = wr ? 'Tag ' + BN.streakDay(bn, now) + ' von 7 · jetzt drehen' : '✓ heute gedreht';
  }
  function coinRain(from) {
    const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }, tgt = $('#bal') ? $('#bal').getBoundingClientRect() : { left: innerWidth / 2, top: 20, width: 0, height: 0 };
    for (let i = 0; i < 14; i++) { const c = el('i', 'flycoin'); c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(c);
      const dx = tgt.left + tgt.width / 2 - r.left - r.width / 2, dy = tgt.top + tgt.height / 2 - r.top - r.height / 2, sx = (Math.random() - .5) * 160, sy = -60 - Math.random() * 90;
      c.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.1)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: .9 }], { duration: 900 + i * 45, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = () => c.remove(); }
    setTimeout(() => sound.play('coin'), 700);
  }
  async function dailyWheel() {
    const bn = bon(), now = Date.now();
    if (!BN.wheelReady(bn, now)) { sound.play('click'); C.toast('🎡 Das Tagesrad ist heute schon gedreht – morgen wieder, die Serie läuft weiter!'); return; }
    const r = BN.spinWheel(bn, LV.daily(App.level().lvl), now); C.data.daily = new Date(now).toISOString().slice(0, 10); C.save();
    await G.CasinoOverlay.bonusWheel(r, MACHINES[0].theme, { title: 'TAGESRAD · TAG ' + r.day + (r.mult > 1 ? ' · ×' + r.mult : ''), note: r.mult > 1 ? 'Serien-Bonus ×' + r.mult + ' eingerechnet' : 'Komm morgen wieder: jeder Tag in Folge erhöht den Serien-Bonus bis ×3' });
    wallet.give(r.win); sound.play('big'); C.toast('🎡 +' + fmt(r.win) + ' Spielgeld'); coinRain(menuEl.hidden ? $('#daily') : menuEl.querySelector('.dk.wh'));
    App.xp(20); refreshMenu(); if (!lobbyEl.hidden) refreshLobby();
  }
  async function piggy() {
    const bn = bon(), d = LV.daily(App.level().lvl), pv = Math.floor(bn.pig || 0), cap = BN.piggyCap(d);
    const v = await C.modal(`<div class="pigbox"><i class="pigi">🐷</i><h2>Sparschwein</h2><p class="muted">Bei jeder Drehung wandern 2 % deines Einsatzes ins Sparschwein, bis es voll ist. Ab ${fmt(500)} kannst du es knacken.</p><b class="pigv">${fmt(pv)}</b><span class="xpbar"><i style="--t:#ff8ab3;width:${Math.min(100, pv / cap * 100).toFixed(1)}%"></i></span><small class="muted">voll bei ${fmt(cap)}</small></div>`,
      { cls: 'pigmodal', buttons: pv >= 500 ? [{ label: '🔨 Knacken', value: 'go' }, { label: 'Später', value: null, cls: 'ghost' }] : [{ label: 'OK', value: null }] });
    if (v !== 'go') return;
    const got = BN.piggyBreak(bn); if (!got) return; C.save(); wallet.give(got); sound.play('big'); C.toast('🐷 +' + fmt(got) + ' aus dem Sparschwein'); coinRain(menuEl.querySelector('.dk.pg')); refreshMenu();
  }
  // ---------- Aufgaben und Erfolge ----------
  function missions(tab) {
    tab = tab || 'day';
    const mis = C.data.mis || (C.data.mis = {});
    const html = () => {
      const m = MS.daily(mis), val = (p, n) => (p.cents ? fmt(n) : n);
      const rows = m.list.map(it => { const p = MS.POOL.find(x => x.id === it.id);
        return `<div class="misrow${it.got ? ' got' : ''}"><div class="mt"><b>${p.t}</b><span class="xpbar"><i style="width:${(it.n / p.need * 100).toFixed(1)}%"></i></span><small>${val(p, it.n)} / ${val(p, p.need)} · +${fmt(p.reward)} · +${p.xp} XP</small></div>` +
          (it.got ? '<span class="mok">✓</span>' : `<button class="pill${it.done ? ' gold' : ''}" data-nav data-claim="${it.id}" ${it.done ? '' : 'disabled'}>${it.done ? 'Abholen' : 'Offen'}</button>`) + '</div>'; }).join('');
      const allGot = m.list.every(i => i.got);
      const chest = `<div class="misrow chest${m.bonus ? ' got' : ''}"><div class="mt"><b>🎁 Tagestruhe</b><small>Alle drei Aufgaben erledigt · +${fmt(MS.ALL_BONUS)} · +200 XP</small></div>` + (m.bonus ? '<span class="mok">✓</span>' : `<button class="pill${allGot ? ' gold' : ''}" data-nav data-claim="all" ${allGot ? '' : 'disabled'}>${allGot ? 'Öffnen' : 'Zu'}</button>`) + '</div>';
      const s = mis.stats || {}, ach = mis.ach || {};
      const arows = MS.ACH.map(a => { const st = ach[a.id], n = Math.min(a.need, s[a.key] || 0);
        return `<div class="misrow ach${st === true ? ' got' : ''}${st ? '' : ' lock'}"><i class="amed">${st ? '🏆' : '🔒'}</i><div class="mt"><b>${a.t}</b><small>${a.d} · ${a.cents ? fmt(n) + ' / ' + fmt(a.need) : n + ' / ' + a.need} · +${fmt(a.reward)}</small></div>` +
          (st === 'open' ? `<button class="pill gold" data-nav data-claim="${a.id}">Abholen</button>` : st === true ? '<span class="mok">✓</span>' : '') + '</div>'; }).join('');
      const done = MS.ACH.filter(a => ach[a.id]).length;
      return `<div class="mistabs"><button class="tab${tab === 'day' ? ' on' : ''}" data-nav data-tab="day">📋 Heute</button><button class="tab${tab === 'ach' ? ' on' : ''}" data-nav data-tab="ach">🏆 Erfolge ${done}/${MS.ACH.length}</button></div>` +
        (tab === 'day' ? `<h2>Tagesaufgaben</h2><p class="muted">Jeden Tag drei neue Aufgaben. Neue gibt es um Mitternacht.</p><div class="mislist">${rows}${chest}</div>` : `<h2>Erfolge</h2><div class="mislist">${arows}</div>`);
    };
    C.modal(html(), { cls: 'mismodal', buttons: [{ label: 'Schließen', value: null }], onOpen: box => {
      const keep = box.querySelector('.mbtns');
      const redraw = () => { box.innerHTML = html(); box.appendChild(keep); };
      box.addEventListener('click', e => {
        const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; sound.play('click'); return redraw(); }
        const b = e.target.closest('[data-claim]'); if (!b || b.disabled) return;
        const r = MS.claim(mis, b.dataset.claim); if (!r) return;
        C.save(); wallet.give(r.cents); sound.play('big'); C.toast('🎁 +' + fmt(r.cents) + (r.xp ? ' · +' + r.xp + ' XP' : ''), 1800); if (r.xp) App.xp(r.xp);
        redraw(); refreshMenu();
      });
    } });
  }
  function settings() {
    const row = (act, label, val) => `<button class="srow" data-nav data-s="${act}"><span>${label}</span><b>${val}</b></button>`;
    const html = () => `<h2>Einstellungen</h2><div class="sset">` +
      row('snd', '🔊 Ton', sound.on ? 'an' : 'aus') + row('mus', '🎵 Musik', G.CasinoMusic && G.CasinoMusic.on ? 'an' : 'aus') + row('cur', '💶 Währung der Anzeige', C.data.cur === 'USD' ? 'Dollar' : 'Euro') +
      row('turbo', '⚡ Schnelle Animationen', C.data.turbo ? 'an' : 'aus') + (document.fullscreenEnabled ? row('fs', '⛶ Spiele im Vollbild', C.data.autoFs ? 'an' : 'aus') : '') +
      (wallet.bal < 1000 ? row('refill', '💰 Spielgeld nachfüllen', '+' + fmt(wallet.START)) : '') + `</div><p class="muted">Nur Spielgeld. Dein Fortschritt wird auf diesem Gerät gespeichert.</p>`;
    C.modal(html(), { buttons: [{ label: 'Fertig', value: null }], onOpen: box => {
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
        if (a === 'snd') App.toggleSound(); else if (a === 'mus') G.CasinoMusic.on = !G.CasinoMusic.on; else if (a === 'cur') { C.setCurrency(C.data.cur === 'USD' ? 'EUR' : 'USD'); balEl.textContent = fmt(wallet.shown); shownBal = wallet.shown; }
        else if (a === 'turbo') { C.data.turbo = !C.data.turbo; C.save(); } else if (a === 'fs') { C.data.autoFs = !C.data.autoFs; C.save(); }
        else if (a === 'refill') { wallet.refill(); sound.play('coin'); C.toast('💰 +' + fmt(wallet.START) + ' Spielgeld'); }
        sound.play('click'); const keep = box.querySelector('.mbtns'); box.innerHTML = html(); box.appendChild(keep); refreshLobby(); refreshMenu();
      });
    } });
  }
  function showMenu() {
    lobbyEl.hidden = true; menuEl.hidden = false; document.body.classList.remove('ingame', 'inslot', 'inlobby'); document.body.classList.add('inmenu');
    topTitle.textContent = B.name; document.title = B.name; menuBg(); if (G.CasinoMusic) G.CasinoMusic.play('menu');
    if (!lobbyScene) lobbyScene = lobby3d();
    if (lobbyScene) Gfx.set(lobbyScene);
    refreshMenu();
    C.input.setScreen({ root: menuEl, back: () => { if (!inFrame()) location.href = '../'; else history.back(); }, primary: null });
  }

  function showLobby() {
    menuEl.hidden = true; lobbyEl.hidden = false; document.body.classList.remove('ingame', 'inslot', 'inmenu'); document.body.classList.add('inlobby'); menuBg(); if (G.CasinoMusic) G.CasinoMusic.play('menu');
    topTitle.textContent = B.name; document.title = B.name;
    if (!lobbyScene) lobbyScene = lobby3d();
    if (lobbyScene) Gfx.set(lobbyScene);
    refreshLobby();
    C.input.setScreen({ root: lobbyEl, back: () => { location.hash = ''; }, primary: null });
  }
  addEventListener('hashchange', route);
  addEventListener('resize', () => { if (current && current.resize) current.resize(innerWidth, innerHeight); });

  // ---------- Mystery-Jackpot: gemeinsamer Topf aller Automaten ----------
  // 1,5 % jedes Slot-Einsatzes fließen hinein; er fällt, sobald er eine geheime Schwelle zwischen Start- und Höchstwert erreicht.
  const MJ = { seed: 2500, max: 7500, rate: 0.015 };
  const mjAt = () => MJ.seed + 1 + Math.floor(Math.random() * (MJ.max - MJ.seed));
  const mjFix = () => { const d = C.data; if (!(d.mjp >= MJ.seed && d.mjp < MJ.max)) d.mjp = MJ.seed; if (!(d.mjpAt > d.mjp && d.mjpAt <= MJ.max)) d.mjpAt = mjAt(); };

  // ---------- Stufen und Erfahrung ----------
  const lvlBtn = $('#lvl');
  function drawBadge() {
    const st = App.level(), t = LV.tier(st.lvl), p = st.lvl >= LV.MAX ? 1 : st.xp / LV.need(st.lvl);
    lvlBtn.style.setProperty('--p', (p * 100).toFixed(1) + '%'); lvlBtn.style.setProperty('--t', t.col);
    lvlBtn.innerHTML = `<b>${st.lvl}</b><i class="xb"><s style="width:${(p * 100).toFixed(1)}%"></s></i>`; lvlBtn.title = `Stufe ${st.lvl} · ${t.name} · ${st.xp} / ${LV.need(st.lvl)} XP`;
    drawLevelCard();
  }
  function drawLevelCard() {
    document.querySelectorAll('.pcard').forEach(pc => drawOneCard(pc));
  }
  function drawOneCard(pc) {
    const st = App.level(), t = LV.tier(st.lvl), max = st.lvl >= LV.MAX, need = LV.need(st.lvl), p = max ? 1 : st.xp / need;
    pc.style.setProperty('--t', t.col);
    pc.innerHTML = `<span class="pl"><b>${st.lvl}</b><small>STUFE</small></span><span class="pi"><span class="pt"><b>${t.name}</b><small>${max ? 'Höchste Stufe erreicht' : st.xp + ' / ' + need + ' XP'}</small></span>
      <span class="xpbar"><i style="width:${(p * 100).toFixed(1)}%"></i></span><small>${max ? '' : 'Nächste Stufe: +' + fmt(LV.reward(st.lvl + 1)) + (LV.tier(st.lvl + 1).from === st.lvl + 1 ? ' · neuer Rang ' + LV.tier(st.lvl + 1).name : '')}</small></span>`;
  }
  function levelInfo() {
    const st = App.level();
    const rows = LV.TIERS.map(([from, name, col]) => `<div class="tierrow${st.lvl >= from ? ' on' : ''}" style="--t:${col}"><i></i><b>${name}</b><span>ab Stufe ${from}</span></div>`).join('');
    C.modal(`<h2>Stufe ${st.lvl} · ${LV.tier(st.lvl).name}</h2><p>Jeder Einsatz bringt Erfahrung (1 XP je ${fmt(10)}), Freispiele, Bonusspiele und große Gewinne geben Extra-XP.
      Jede neue Stufe schenkt dir Spielgeld, jede 5. Stufe das Dreifache. Der Tagesbonus steigt mit deiner Stufe (jetzt ${fmt(LV.daily(st.lvl))}).</p><div class="tiers">${rows}</div>`, { buttons: [{ label: 'OK', value: null }] });
  }
  let lvQueue = [], lvShowing = false;
  function levelUp(l) {
    const amt = LV.reward(l); wallet.give(amt); lvQueue.push([l, amt]); if (!lvShowing) nextLevelUp();
  }
  function nextLevelUp() {
    const it = lvQueue.shift(); if (!it) { lvShowing = false; return; } lvShowing = true;
    const [l, amt] = it, t = LV.tier(l), rank = t.from === l && l > 1;
    const d = el('div', 'lvup', `<div class="lvrays"></div><div class="lvcard" style="--t:${t.col}"><small>${rank ? 'NEUER RANG' : 'STUFE ERREICHT'}</small><b>${l}</b><em>${rank ? t.name : 'Stufe ' + l}</em><span>+${fmt(amt)}</span></div>`);
    document.body.appendChild(d); sound.play('big'); drawBadge();
    setTimeout(() => d.classList.add('out'), 2600); setTimeout(() => { d.remove(); nextLevelUp(); }, 3100);
  }

  // ---------- gemeinsame Einblendungen ----------
  const App = {
    MYSTERY_MAX: MJ.max,
    coinRain: f => coinRain(f),
    level() { const d = C.data; if (!(d.lvl >= 1)) d.lvl = 1; if (!(d.xp >= 0)) d.xp = 0; return { lvl: d.lvl, xp: d.xp }; },
    xp(n) { const st = App.level(); const ups = LV.add(st, n); C.data.lvl = st.lvl; C.data.xp = st.xp; C.save(); ups.forEach(levelUp); drawBadge(); if (ups.length) App.track({ lvl: st.lvl }); },
    track(ev) {
      if (ev.spin && ev.bet) BN.piggyAdd(bon(), ev.bet, LV.daily(App.level().lvl));
      const mis = C.data.mis || (C.data.mis = {}), f = MS.track(mis, ev); C.save();
      f.missions.forEach(p => C.toast('✅ Aufgabe erfüllt: ' + p.t, 2200)); f.ach.forEach(a => C.toast('🏆 Erfolg: ' + a.t, 2400));
      if (f.missions.length || f.ach.length) { sound.play('lock'); refreshMenu(); }
    },
    mystery() { mjFix(); return Math.floor(C.data.mjp); },
    mysteryFeed(bet) {
      mjFix(); const d = C.data; d.mjp += bet * MJ.rate;
      let win = 0; if (d.mjp >= d.mjpAt) { win = Math.floor(d.mjp); d.mjp = MJ.seed; d.mjpAt = mjAt(); }
      C.save(); return win;
    },
    home() { location.hash = 'spiele'; },
    toggleSound() { sound.on = !sound.on; setSndIcon(); C.toast(sound.on ? '🔊 Ton an' : '🔇 Ton aus', 1000); },
    splash: (html, theme, ms) => G.CasinoOverlay.splash(html, theme, ms),
    bigWin: (title, amount, theme, opt) => G.CasinoOverlay.bigWin(title, amount, theme, opt),
    totalWin: (title, amount, theme) => (amount > 0 ? G.CasinoOverlay.bigWin(title, amount, theme) : Promise.resolve()),
    featureIntro: (title, sub, theme, opt) => G.CasinoOverlay.featureIntro(title, sub, theme, opt),
    async noMoney(need) {
      sound.play('lose');
      const low = wallet.bal < 1000;
      const r = await C.modal(`<h2>Zu wenig Spielgeld</h2><p>Für diesen Einsatz (${fmt(need)}) reicht dein Guthaben von ${fmt(wallet.bal)} nicht.</p>` + (low ? '<p>Du kannst dir kostenlos neues Spielgeld holen.</p>' : '<p>Verringere den Einsatz.</p>'),
        { buttons: low ? [{ label: '💰 +' + fmt(wallet.START) + ' Spielgeld', value: 'refill' }, { label: 'Schließen', value: null, cls: ' ' }] : [{ label: 'OK', value: null }] });
      if (r === 'refill') { wallet.refill(); sound.play('coin'); }
    },
    gamble: (amount, opt) => G.CasinoOverlay.gamble(amount, opt),
    ladder: (amount, bet, theme) => G.CasinoOverlay.ladder(amount, bet, theme),
    pickBonus: (st, theme, opt) => G.CasinoOverlay.pickBonus(st, theme, opt),
    bonusWheel: (st, theme, opt) => G.CasinoOverlay.bonusWheel(st, theme, opt)
  };
  G.Casino = App;
  wallet.onSpend = x => App.xp(LV.xpForBet(x));
  lvlBtn.onclick = () => { sound.play('click'); levelInfo(); };
  drawBadge();

  // Start
  const ok = Gfx.init($('#gl'));
  if (!ok) { document.body.classList.add('no3d'); }
  // Ladescreen: baut Lobby, Menü und Hintergrund Schritt für Schritt auf und zeigt den echten Fortschritt
  const boot = $('#boot'), bar = boot && boot.querySelector('.bbar i'), tip = boot && boot.querySelector('.btip');
  const TIPS = ['Automaten werden poliert …', 'Walzen werden geölt …', 'Goldmünzen werden gezählt …', 'Der Jackpot wird aufgefüllt …', 'Lichter gehen an …'];
  const steps = [() => G.CasinoSymbols.ready, () => menuBg(), () => buildLobby(), () => buildMenu(), () => (document.fonts && document.fonts.ready)];
  (async () => {
    const t0 = performance.now();
    for (let i = 0; i < steps.length; i++) {
      if (tip) tip.textContent = TIPS[i % TIPS.length];
      await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
      try { await steps[i](); } catch (e) { console.error(e); }
      if (bar) bar.style.width = ((i + 1) / steps.length * 100) + '%';
    }
    const rest = 1100 - (performance.now() - t0); if (rest > 0) await wait(rest);
    route();
    if (!boot) return;
    const go = () => { boot.classList.add('out'); sound.unlock(); sound.play('big'); setTimeout(() => boot.remove(), 600); };
    if (location.hash || C.data.seenBoot === new Date().toISOString().slice(0, 10)) return go();
    C.data.seenBoot = new Date().toISOString().slice(0, 10); C.save();
    if (tip) tip.textContent = 'Bereit!';
    const b = boot.querySelector('.bgo'); b.hidden = false; b.focus();
    boot.addEventListener('click', go, { once: true }); addEventListener('keydown', function k() { removeEventListener('keydown', k); go(); });
    setTimeout(() => { if (boot.isConnected) go(); }, 6000);
  })();
})(window);
