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
  let saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 400); };
  function saveNow() { try { if (G.player && G.area && G.area.id === 'city') S.pos = { x: +G.player.pos.x.toFixed(2), z: +G.player.pos.z.toFixed(2), ry: +G.player.ry.toFixed(2) }; localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const owns = id => S.owned.includes(id);
  const furnIds = () => S.owned.map(o => D.shopItem(o)).filter(x => x && x.kind === 'furn').map(x => x.furn);

  // ---------------------------------------------------------------- Laufzeit
  const G = RW.Game = { area: null, areas: {}, player: null, npcs: [], remotes: {}, t: 0, cmdSel: 0, sub: null, busy: false, editing: false };
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in root;
  if (touch) document.documentElement.classList.add('touch');

  // Bilder der Spielhallen-Automaten: easygames-Homepage (../<ordner>/card.*) oder App-Bündel (../covers/<id>.*)
  const inBundle = () => /^appassets\./.test(location.hostname) || /\/games\/ricorewi-world\//.test(location.pathname);
  RW.gameCards = g => inBundle() ? ['jpg', 'png', 'svg'].map(x => '../covers/' + g.rr + '.' + x) : ['../' + g.eg + '/card.' + g.ext, '../covers/' + g.rr + '.jpg'];
  const gameUrl = g => '../' + (inBundle() ? g.rr : g.eg) + '/';

  // ---------------------------------------------------------------- Oberfläche
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.hidden = false; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => { t.classList.remove('show'); t.hidden = true; }, ms || 2600); }
  function hud() { $('sparks').textContent = S.sparks; }
  function spark(n, why) { S.sparks += n; hud(); save(); if (why) toast('+' + n + ' ✨ ' + why); }

  const panels = ['pTitle', 'pMenu', 'pAvatar', 'pShop', 'pQuests', 'pMap', 'pOnline', 'pSettings', 'pHelp', 'pTalk', 'pRadio'];
  function openPanel(id) {
    panels.forEach(p => { $(p).hidden = p !== id; });
    G.panel = id || null; document.documentElement.classList.toggle('panel-open', !!id);
    if (id) { const f = $(id).querySelector('[autofocus], .primary, button:not([disabled])'); if (f && !touch) setTimeout(() => f.focus(), 30); }
    else $('scene').focus({ preventScroll: true });
  }
  G.openPanel = openPanel;

  // Tastatur-Navigation in Fenstern (TV-Fernbedienung): Pfeile springen zum nächsten Knopf in der Richtung
  function panelNav(e) {
    const p = G.panel && $(G.panel); if (!p) return false;
    const dirs = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, d = dirs[e.key];
    if (e.key === 'Escape' || e.key === 'Backspace' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); back(); return true; }
    if (!d || document.activeElement.tagName === 'INPUT' && d[1] === 0) return false;
    const els = [...p.querySelectorAll('button:not([disabled]), input, [tabindex="0"]')].filter(x => x.offsetParent);
    const cur = document.activeElement, r0 = els.includes(cur) ? cur.getBoundingClientRect() : null;
    if (!r0) { if (els[0]) els[0].focus(); e.preventDefault(); return true; }
    const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bs = 1e9;
    for (const el of els) { if (el === cur) continue; const r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy; const along = dx * d[0] + dy * d[1]; if (along <= 2) continue; const side = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); const sc = along + side * 2.2; if (sc < bs) { bs = sc; best = el; } }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
    e.preventDefault(); return true;
  }
  function back() {
    if (G.panel === 'pTitle') return;
    if (G.panel === 'pAvatar') return closeAvatar();
    if (G.panel === 'pTalk') return closeTalk();
    if (G.panel && G.panel !== 'pMenu') return openPanel('pMenu');
    if (G.panel === 'pMenu') return openPanel(null);
    if (G.sub) { G.sub = null; G.cmdSel = 0; renderCmd(); return; }
    openPanel('pMenu');
  }

  // ---------------------------------------------------------------- Laden
  function progress(f, txt) { $('loadBar').style.width = Math.round(f * 100) + '%'; if (txt) $('loadTxt').textContent = txt; }
  async function boot() {
    const q = S.quality != null ? S.quality : (touch || (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 2);
    E.init($('scene'), q);
    progress(0.1, 'Licht und Himmel …');
    await E.loadEnv();
    E.scene.environment = E.envMap;
    progress(0.25, 'Figuren …');
    await E.kit.load();
    progress(0.45, 'Die Stadt wird gebaut …');
    G.areas.city = await E.buildCity();
    progress(0.75, 'Bewohner ziehen ein …');
    G.player = await makePlayer();
    await enter('city', S.pos);
    spawnSparks();
    progress(1, 'Fertig!');
    $('loading').hidden = true; $('pTitle').classList.add('ready');
    $('titleName').value = S.name || '';
    setInterval(pollNow, 30000);
    loop();
    // Beitritt per Link (?join=CODE)
    const jm = /[?&]join=([A-Za-z0-9]{4})/.exec(location.search);
    if (jm) G.pendingJoin = jm[1].toUpperCase();
  }

  // ---------------------------------------------------------------- Bereiche betreten
  async function enter(id, at) {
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
        else if (id === 'home') a = await E.buildHome(furnIds(), S.fav);
        G.areas[id] = a;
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
      const p = at || a.spawn; G.player.pos.set(p.x, 0, p.z); G.player.ry = p.ry != null ? p.ry : a.spawn.ry; G.player.vy = 0; G.player.y = 0;
      G.cam.yaw = G.player.ry + Math.PI; G.cam.pitch = 0.32; G.cam.dist = a.sky ? 6.5 : 5;
      await populate(a);
      setRadio(areaStation(a));
      $('area').textContent = areaName(a);
      if (id.startsWith('club:')) { const slug = id.slice(5); if (!S.visited.includes(slug)) { S.visited.push(slug); } quest('clubs', 0, slug); }
      if (id === 'studio') quest('studio', 1);
      G.sub = null; G.cmdSel = 0; renderCmd();
      netState(true);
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
  const areaName = a => a.id === 'city' ? 'RicoReWi City' : a.id.startsWith('club:') ? 'Club ' + D.station(a.id.slice(5)).name : { studio: 'AnMaCha-Podcast-Studio', arcade: 'Spielhalle', home: 'Mein Zuhause' }[a.id] || '';
  const areaStation = a => a.station || (a.id === 'home' && !owns('f-radio') ? null : S.fav);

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
      beard: !w && r(10) > 0.7 ? '#3a2a1a' : null, hat: r(11) > 0.75 ? { type: pick(['cap', 'beanie', 'sunglasses', 'band'], 12), color: pick(D.COLORS, 13) } : null, size: 0.94 + r(14) * 0.12
    };
  }
  async function makePlayer() {
    const fig = await E.kit.make(S.look);
    G.cam = { yaw: Math.PI, pitch: 0.32, dist: 6.5, cx: 0, cy: 0, cz: 0 };
    return { fig, pos: new T.Vector3(), ry: 0, vy: 0, y: 0, speed: 0, emote: null, emoteT: 0, walked: 0 };
  }
  let rebuildT = 0;
  function rebuildPlayer() {
    clearTimeout(rebuildT);
    rebuildT = setTimeout(async () => {
      const old = G.player.fig, fig = await E.kit.make(S.look);
      const parent = old.root.parent; old.dispose(); G.player.fig = fig; if (parent) parent.add(fig.root);
      netSend({ t: 'look', look: S.look });
    }, 180);
  }

  // Bewohner eines Bereichs (beim ersten Betreten)
  async function populate(a) {
    if (a.populated) { a.npcs.forEach(n => n.fig.root.visible = true); return; }
    a.populated = true;
    const add = async (look, o) => {
      const fig = await E.kit.make(look); a.group.add(fig.root);
      const n = Object.assign({ fig, pos: new T.Vector3(o.x, 0, o.z), ry: o.ry || 0, look }, o); fig.root.position.copy(n.pos); fig.root.rotation.y = n.ry;
      fig.play(o.anim || 'idle', { fade: 0 }); if (o.anim) fig.mixer.update(Math.random() * 3);
      a.npcs.push(n); return n;
    };
    if (a.id === 'city') {
      const n = a.npcCount;
      await Promise.all(Array.from({ length: n }, (_, i) => {
        const k = (i * 5) % a.walk.length, p = a.walk[k];
        return add(randLook(i), { x: p[0], z: p[1], kind: 'walker', at: k, to: k, name: D.NAMES[i % D.NAMES.length], talk: i });
      }));
      // Grüppchen am Brunnen
      await add(randLook(50), { x: 7.8, z: 13.5, ry: -2.5, kind: 'stand', anim: 'idle', name: 'Ayla', talk: 4 });
      await add(randLook(51), { x: 8.8, z: 12.2, ry: -0.9, kind: 'stand', anim: 'yes', name: 'Can', talk: 2 });
    } else if (a.id.startsWith('club:')) {
      const st = D.station(a.id.slice(5));
      await add({ body: 'm', skin: '#b07a4e', hair: { style: 'buzz', color: '#1d1612' }, top: '#1d1d22', topStyle: 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: st.color, hat: { type: 'sunglasses', color: '#111' } }, { x: a.djSpot.x, z: a.djSpot.z, ry: 0, kind: 'dj', anim: 'dance', name: 'DJ ' + st.name.split(/[\s-]/)[0] });
      await Promise.all(Array.from({ length: a.dancers }, (_, i) => {
        const an = i / a.dancers * Math.PI * 2, r = 2.4 + (i % 2) * 1.3;
        return add(randLook(100 + i + a.id.length * 7), { x: Math.cos(an) * r, z: -1 + Math.sin(an) * r, ry: Math.atan2(-Math.cos(an), -Math.sin(an)), kind: 'dancer', anim: i % 3 === 2 ? 'arms' : 'dance', name: D.NAMES[(i + 7) % D.NAMES.length], talk: i + 3 });
      }));
    } else if (a.id === 'studio') {
      for (const h of a.hosts) await add(D.HOSTS[h.id].look, { x: h.x, z: h.z, ry: h.ry, kind: 'host', host: h.id, anim: 'idle', name: D.HOSTS[h.id].name });
    }
  }

  // ---------------------------------------------------------------- Eingabe
  const keys = {};
  const inp = { mx: 0, mz: 0, sprint: false, camX: 0, camY: 0 };
  const joy = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
  const drag = { id: null, x: 0, y: 0 };
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') { if (e.key === 'Enter') e.target.blur(); if (e.key !== 'Escape') return; }
    if (G.panel) { if (panelNav(e)) return; return; }
    keys[e.code] = true;
    const k = e.key;
    if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); back(); }
    else if (e.code === 'KeyE') act();
    else if (k === 'Enter') { e.preventDefault(); runCmd(G.cmdSel); }
    else if (e.code === 'Space') { e.preventDefault(); jump(); }
    else if (e.code === 'KeyQ' || k === 'Tab') { e.preventDefault(); moveSel(e.shiftKey ? -1 : 1); }
    else if (e.code === 'KeyM') openMap();
    else if (e.code === 'KeyR') openRadio();
    else if (/^Digit[1-6]$/.test(e.code)) runCmd(+e.code.slice(5) - 1);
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
    } else if (drag.id == null) { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; }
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
    if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; $('joyKnob').style.transform = ''; $('joy').classList.remove('on'); $('joy').style.left = $('joy').style.top = ''; }
    if (e.pointerId === drag.id) drag.id = null;
  }
  function bindPointer() {
    const c = cv();
    c.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    c.addEventListener('wheel', e => { e.preventDefault(); G.cam.dist = clamp(G.cam.dist + Math.sign(e.deltaY) * 0.6, 2.6, 11); }, { passive: false });
    c.addEventListener('contextmenu', e => e.preventDefault());
  }

  // Controller (gamepad.js liefert immer das Standard-Layout; Fenster bedient gamepad.js selbst)
  const padPrev = [];
  function readPad(dt) {
    inp.padX = inp.padZ = 0; inp.padSprint = false;
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of list) {
      if (!p || !p.connected) continue;
      const ax = i => { const v = p.axes[i] || 0; return Math.abs(v) < 0.18 ? 0 : v; }, bt = i => !!(p.buttons[i] && p.buttons[i].pressed);
      const pressed = i => bt(i) && !padPrev[i];
      if (!G.panel) {
        inp.padX += ax(0); inp.padZ += ax(1);
        G.cam.yaw -= ax(2) * dt * 2.6; G.cam.pitch = clamp(G.cam.pitch + ax(3) * dt * 1.8, -0.15, 1.15);
        inp.padSprint = bt(7) || bt(10);
        if (pressed(0)) runCmd(G.cmdSel);   // A: gewählter Befehl
        if (pressed(1)) back();              // B: zurück / Menü
        if (pressed(2)) jump();              // X: springen
        if (pressed(3)) { G.sub = 'emote'; G.cmdSel = 0; renderCmd(); }   // Y: Emotes
        if (pressed(12)) moveSel(-1); if (pressed(13)) moveSel(1);
        if (pressed(9)) openPanel('pMenu'); if (pressed(8)) openMap();
        if (pressed(4)) G.cam.yaw += 0.6; if (pressed(5)) G.cam.yaw -= 0.6;
      } else if (G.panel === 'pTitle' && pressed(0) && document.activeElement === document.body) $('btnPlay').click();
      for (let i = 0; i < 17; i++) padPrev[i] = bt(i);
      break;
    }
  }

  // ---------------------------------------------------------------- Befehlsmenü (wie bei Kingdom Hearts)
  function nearest() {
    if (!G.area || !G.player) return null;
    const p = G.player.pos; let best = null, bd = 1e9;
    for (const it of G.area.inter) { const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < it.r && d < bd) { bd = d; best = it; } }
    for (const n of G.area.npcs) { if (n.kind === 'dancer' && G.area.id.startsWith('club:') && false) continue; const d = Math.hypot(n.pos.x - p.x, n.pos.z - p.z); if (d < 1.9 && d < bd) { bd = d; best = { kind: 'npc', npc: n, label: 'Mit ' + n.name + ' reden' }; } }
    return best;
  }
  function cmdList() {
    if (G.sub === 'emote') return D.EMOTES.filter(e => e.free || owns(e.shop)).map(e => ({ icon: e.icon, label: e.name, run: () => emote(e.id) })).concat(touch ? [{ icon: '💬', label: 'Sagen …', run: () => { G.sub = 'say'; G.cmdSel = 0; renderCmd(); } }] : [], [{ icon: '◀', label: 'Zurück', run: () => { G.sub = null; G.cmdSel = 1; renderCmd(); } }]);
    if (G.sub === 'say') return D.PHRASES.map((t, i) => ({ icon: '💬', label: t, run: () => say(i) })).concat([{ icon: '◀', label: 'Zurück', run: () => { G.sub = null; G.cmdSel = 2; renderCmd(); } }]);
    const n = G.near;
    return [
      { icon: '✋', label: n ? n.label : 'Aktion', dis: !n, run: act, act: true },
      { icon: '💃', label: 'Emotes', run: () => { G.sub = 'emote'; G.cmdSel = 0; renderCmd(); } },
      { icon: '💬', label: 'Sagen', run: () => { G.sub = 'say'; G.cmdSel = 0; renderCmd(); } },
      { icon: '📻', label: 'Radio', run: openRadio },
      { icon: '🗺️', label: 'Karte', run: openMap },
      { icon: '☰', label: 'Menü', run: () => openPanel('pMenu') }
    ];
  }
  function renderCmd() {
    const L = cmdList(); G.cmdSel = clamp(G.cmdSel, 0, L.length - 1);
    $('cmd').classList.toggle('sub', !!G.sub);
    $('cmdTitle').textContent = G.sub === 'emote' ? 'Emotes' : G.sub === 'say' ? 'Sagen' : 'Befehle';
    $('cmdList').innerHTML = L.map((c, i) => `<button type="button" data-i="${i}" class="${i === G.cmdSel ? 'sel' : ''}${c.act && !c.dis ? ' hot' : ''}"${c.dis ? ' aria-disabled="true"' : ''}><i>${c.icon}</i><span>${esc(c.label)}</span></button>`).join('');
    const s = $('cmdList').querySelector('.sel'); if (s) s.scrollIntoView({ block: 'nearest' });
  }
  function moveSel(d) { const L = cmdList(); G.cmdSel = (G.cmdSel + d + L.length) % L.length; renderCmd(); }
  function runCmd(i) { const L = cmdList(), c = L[i]; if (!c) return; G.cmdSel = i; if (c.dis) { renderCmd(); return; } c.run(); renderCmd(); }

  // ---------------------------------------------------------------- Aktionen
  function act() {
    const it = G.near; if (!it || G.busy) return;
    stopEmote();
    if (it.kind === 'door') { G.lastDoor = it; return enter(it.to === 'club' ? 'club:' + it.station : it.to); }
    if (it.kind === 'exit') return enter('city', exitSpot(G.area));
    if (it.kind === 'npc') return talk(it.npc);
    if (it.kind === 'talk') { const dj = G.area.npcs.find(n => n.kind === 'dj'); if (dj) return talk(dj); }
    if (it.kind === 'radio') return openRadio();
    if (it.kind === 'wish') { quest('wish', 1); return openLink('https://www.ricorewi-radio.de/#' + it.station, 'Wunschbox von ' + D.station(it.station).name); }
    if (it.kind === 'kiosk') return openLink('https://www.ricorewi-radio.de/#news', 'Magazin von RicoReWi Radio');
    if (it.kind === 'game') return launchGame(it.game);
    if (it.kind === 'furnish') return openShop('furn');
  }
  function openLink(url, what) {
    const w = root.open(url, '_blank', 'noopener');
    if (!w) toast('Öffne ' + what + ': ' + url, 5000); else toast(what + ' geöffnet');
  }
  function launchGame(g) {
    if (G.area && G.area.id === 'arcade') quest('arcade', 1);
    saveNow();
    $('fade').classList.add('on'); $('fadeTxt').textContent = g.title + ' startet …';
    setTimeout(() => { location.href = gameUrl(g); }, 350);
  }
  function jump() { const p = G.player; if (p && p.y <= 0.001 && !G.busy) { p.vy = 5.2; p.fig.play('jumpStart', { once: true, fade: 0.08 }); p.jumping = true; stopEmote(true); } }
  function emote(id) {
    const e = D.EMOTES.find(x => x.id === id); if (!e) return;
    const p = G.player; p.emote = e; p.emoteT = e.loop ? 1e9 : 2.2; p.fig.play(e.anim, { once: !e.loop, restart: true, fade: 0.15 });
    quest('emote', 1); netSend({ t: 'emote', e: id });
  }
  function stopEmote(silent) { const p = G.player; if (p && p.emote) { p.emote = null; if (!silent) p.fig.play('idle'); } }
  function say(i) { const txt = D.PHRASES[i]; bubble(G.player, txt); netSend({ t: 'say', i }); G.sub = null; G.cmdSel = 0; }

  // Sprechblasen über Figuren (HTML, scharf auf jedem Bildschirm)
  const bubbles = new Map();
  function bubble(owner, txt, ms) {
    let b = bubbles.get(owner);
    if (!b) { b = { el: document.createElement('div') }; b.el.className = 'bubble'; $('labels').appendChild(b.el); bubbles.set(owner, b); }
    b.el.textContent = txt; b.until = G.t + (ms || 4) ; b.el.hidden = false;
  }
  const V = new T.Vector3();
  function placeLabel(el, obj3, y) {
    obj3.getWorldPosition(V); V.y += y; V.project(E.camera);
    const vis = V.z < 1 && Math.abs(V.x) < 1.2 && Math.abs(V.y) < 1.2;
    el.style.display = vis ? '' : 'none';
    if (vis) el.style.transform = `translate(-50%,-100%) translate(${(V.x * 0.5 + 0.5) * innerWidth}px,${(-V.y * 0.5 + 0.5) * innerHeight}px)`;
  }

  // Gespräche
  function talk(n) {
    let lines;
    if (n.kind === 'host') lines = D.HOST_TALK[n.host];
    else if (n.kind === 'dj') { const st = D.station(G.area.id.slice(5)); lines = ['Willkommen im Club von ' + st.name + '! ' + st.desc, G.now && G.now.slug === st.slug && G.now.title ? 'Gerade läuft: ' + G.now.artist + ' – ' + G.now.title + '.' : 'Hör rein – die Musik läuft live von ' + st.name + '.', 'Stell dich auf die Tanzfläche und tanz mit – dafür gibt es Funken!', 'Wünsch dir am Terminal neben der Tür einen Song.']; }
    else { const st = D.STATIONS[(n.talk * 3 + new Date().getDate()) % D.STATIONS.length]; lines = [D.TALK[(n.talk + new Date().getDate()) % D.TALK.length].replace('{st}', st.name)]; }
    G.talk = { n, lines, i: 0 };
    n.wasRy = n.ry; n.talking = true; n.ry = Math.atan2(G.player.pos.x - n.pos.x, G.player.pos.z - n.pos.z); n.fig.root.rotation.y = n.ry;
    if (n.kind === 'walker' || n.kind === 'stand') n.fig.play('yes', { once: true });
    if (!n.talkedTo) { n.talkedTo = true; quest('talk', 1); }
    showTalk();
  }
  function showTalk() {
    const t = G.talk; $('talkName').textContent = t.n.name; $('talkText').textContent = t.lines[t.i];
    const extra = t.n.kind === 'host' ? `<button type="button" class="primary" id="talkGame">🎮 Podcast-Spiel starten</button>` : '';
    $('talkBtns').innerHTML = extra + `<button type="button" id="talkNext"${extra ? '' : ' class="primary"'}>${t.i < t.lines.length - 1 ? 'Weiter ▶' : 'Tschüss 👋'}</button>`;
    $('talkNext').onclick = () => { if (t.i < t.lines.length - 1) { t.i++; showTalk(); } else closeTalk(); };
    if ($('talkGame')) $('talkGame').onclick = () => launchGame(D.PODCAST_GAME);
    openPanel('pTalk');
  }
  function closeTalk() { const t = G.talk; if (t) { t.n.talking = false; if (t.n.kind !== 'walker') { t.n.ry = t.n.wasRy; t.n.fig.root.rotation.y = t.n.ry; t.n.fig.play(t.n.anim || 'idle'); } } G.talk = null; openPanel(null); }

  // ---------------------------------------------------------------- Radio
  const audio = new Audio(); audio.preload = 'none'; audio.crossOrigin = 'anonymous';
  G.radio = null;
  function setRadio(slug) {
    G.radio = slug; G.now = null;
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
    dailyQuests();
    const q = S.quests.find(x => x.id === id); if (!q || q.done) return;
    const def = D.QUESTS.find(x => x.id === id);
    if (key) { if (q.seen.includes(key)) return; q.seen.push(key); q.prog = q.seen.length; } else q.prog = Math.min(def.goal, q.prog + n);
    if (q.prog >= def.goal) { q.done = true; spark(def.reward, 'Aufgabe geschafft: ' + def.text); sfx(660); }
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
    const kinds = { hat: ['hat'], style: ['colors', 'emote'], furn: ['furn'] }[shopTab];
    $('shopSparks').textContent = S.sparks;
    $('shopList').innerHTML = D.SHOP.filter(s => kinds.includes(s.kind)).map(s => {
      const own = owns(s.id), can = S.sparks >= s.price;
      return `<button type="button" class="item${own ? ' own' : ''}" data-id="${s.id}"${!own && !can ? ' aria-disabled="true"' : ''}><i>${s.icon}</i><b>${esc(s.name)}</b><small>${own ? (s.kind === 'furn' ? 'steht in deiner Wohnung' : s.kind === 'hat' ? 'im Avatar-Studio wählbar' : 'freigeschaltet') : s.price + ' ✨'}</small></button>`;
    }).join('');
  }
  async function buy(id) {
    const s = D.shopItem(id); if (!s || owns(id)) return;
    if (S.sparks < s.price) return toast('Dir fehlen noch ' + (s.price - S.sparks) + ' Funken ✨');
    S.sparks -= s.price; S.owned.push(id); hud(); save(); sfx(520);
    toast(s.icon + ' ' + s.name + ' gekauft!');
    if (s.kind === 'hat') { S.look.hat = { type: s.hat, color: (S.look.hat && S.look.hat.color) || '#1d1d22' }; rebuildPlayer(); }
    if (s.kind === 'furn' && G.areas.home) await E.furnish(G.areas.home, furnIds(), S.fav);
    if (id === 'f-radio' && G.area && G.area.id === 'home') setRadio(S.fav);
    renderShop();
  }

  // ---------------------------------------------------------------- Avatar-Studio
  const palette = () => D.COLORS.concat(...D.SHOP.filter(s => s.kind === 'colors' && owns(s.id)).map(s => s.colors));
  const hatTypes = () => [null].concat(D.SHOP.filter(s => s.kind === 'hat' && owns(s.id)).map(s => s.hat));
  const ROWS = [
    { k: 'body', name: 'Körper', opts: () => ['m', 'w'], show: v => v === 'w' ? 'Frau' : 'Mann' },
    { k: 'skin', name: 'Hautton', opts: () => D.SKIN, color: true },
    { k: 'hair.style', name: 'Frisur', opts: () => D.HAIR.map(h => h.id), show: v => (D.HAIR.find(h => h.id === v) || {}).name },
    { k: 'hair.color', name: 'Haarfarbe', opts: () => D.HAIRCOL.concat(palette()), color: true },
    { k: 'beard', name: 'Bart', opts: () => [null, '#1d1612', '#3a2a1a', '#6b4423', '#a8743a', '#e8e0d0'], color: true, none: 'ohne', when: () => S.look.body === 'm' },
    { k: 'topStyle', name: 'Oberteil', opts: () => D.TOPS.map(t => t.id), show: v => (D.TOPS.find(t => t.id === v) || {}).name },
    { k: 'top', name: 'Farbe oben', opts: palette, color: true },
    { k: 'bottomStyle', name: 'Hose', opts: () => D.BOTTOMS.map(t => t.id), show: v => (D.BOTTOMS.find(t => t.id === v) || {}).name },
    { k: 'bottom', name: 'Farbe Hose', opts: palette, color: true },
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
  function renderAvatar() {
    $('avRows').innerHTML = ROWS.filter(r => !r.when || r.when()).map(r => {
      const v = getK(r.k), val = r.color ? (v ? `<span class="sw" style="background:${esc(v)}"></span>` : r.none) : esc(r.show ? r.show(v) : v);
      return `<div class="row"><span class="rl">${r.name}</span><button type="button" data-k="${r.k}" data-d="-1" aria-label="${r.name} zurück">◀</button><span class="rv">${val}</span><button type="button" data-k="${r.k}" data-d="1" aria-label="${r.name} weiter">▶</button></div>`;
    }).join('');
  }
  function stepRow(k, d) {
    const r = ROWS.find(x => x.k === k), o = r.opts(); let i = o.indexOf(getK(k)); i = (i + d + o.length) % o.length;
    setK(k, o[i]); renderAvatar(); rebuildPlayer(); save();
  }
  function openAvatar() {
    G.editing = true; $('avName').value = S.name || ''; renderAvatar(); openPanel('pAvatar');
    G.cam.saved = { yaw: G.cam.yaw, pitch: G.cam.pitch, dist: G.cam.dist };
    G.cam.yaw = G.player.ry; G.cam.pitch = 0.12; G.cam.dist = 3.4;
    stopEmote(true); G.player.fig.play('idle');
  }
  function closeAvatar() {
    G.editing = false; const nm = $('avName').value.trim().slice(0, 16); if (nm) S.name = nm; save();
    if (G.cam.saved) Object.assign(G.cam, G.cam.saved);
    netSend({ t: 'look', look: S.look, name: S.name });
    openPanel(null);
  }

  // ---------------------------------------------------------------- Karte (Schnellreise)
  function openMap() {
    const c = $('mapCv'), g = c.getContext('2d'), a = G.areas.city, W = c.width, H = c.height, sx = W / 180, sz = H / 140;
    const P = (x, z) => [(x + 90) * sx, (z + 70) * sz];
    g.fillStyle = '#1d3a24'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#4a4d58'; const [px, pz] = P(-90, -75); g.fillRect(px, pz, W, H);
    g.fillStyle = '#2a2c34'; for (const z of [-34, 34]) { const [x0, y0] = P(-90, z - 5); g.fillRect(x0, y0, W, 10 * sz); } for (const x of [-34, 34]) { const [x0, y0] = P(x - 5, -29); g.fillRect(x0, y0, 10 * sx, 58 * sz); }
    g.fillStyle = '#d8d2c4'; let [fx, fz] = P(0, 6); g.beginPath(); g.arc(fx, fz, 16 * sx, 0, 7); g.fill(); g.fillStyle = '#3aa0c8'; g.beginPath(); g.arc(fx, fz, 5.5 * sx, 0, 7); g.fill();
    for (const cl of a.colliders) { if (cl.x1 - cl.x0 < 5) continue; const [x0, y0] = P(cl.x0, cl.z0); g.fillStyle = '#6b6f80'; g.fillRect(x0, y0, (cl.x1 - cl.x0) * sx, (cl.z1 - cl.z0) * sz); }
    const doors = a.inter.filter(i => i.kind === 'door');
    for (const d of doors) { const [x, y] = P(d.x, d.z); g.fillStyle = d.color || '#fff'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }
    const [tx, ty] = P(0, -16); g.fillStyle = '#ff2222'; g.beginPath(); g.arc(tx, ty, 6, 0, 7); g.fill();
    if (G.area && G.area.id === 'city') { const [mx, my] = P(G.player.pos.x, G.player.pos.z); g.fillStyle = '#fff'; g.strokeStyle = '#ff3d8b'; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, 8, 0, 7); g.fill(); g.stroke(); }
    const dests = [{ n: '⛲ Platz & Brunnen', x: 0, z: 20, ry: Math.PI }, { n: '📡 Funkturm', x: 0, z: -9, ry: Math.PI }].concat(
      doors.map(d => ({ n: (d.to === 'club' ? '🎧 ' + D.station(d.station).name : d.to === 'studio' ? '🎙️ AnMaCha City – Studio' : d.to === 'arcade' ? '🕹️ Spielhalle' : '🏠 Mein Zuhause'), x: d.x, z: d.z, door: d })),
      [{ n: '📰 Kiosk (Magazin)', x: -10.2, z: 20.2, ry: 0.6 }]);
    $('mapList').innerHTML = dests.map((d, i) => `<button type="button" data-i="${i}">${esc(d.n)}</button>`).join('');
    $('mapList').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = dests[+b.dataset.i]; openPanel(null); travel(d); };
    openPanel('pMap');
  }
  async function travel(d) {
    const ry = d.door ? Math.atan2(d.door.x - doorFace(d.door).x, d.door.z - doorFace(d.door).z) + Math.PI : d.ry;
    if (!G.area || G.area.id !== 'city') await enter('city', { x: d.x, z: d.z, ry });
    else { G.player.pos.set(d.x, 0, d.z); G.player.ry = ry; G.cam.yaw = ry + Math.PI; }
  }

  // ---------------------------------------------------------------- Online-Treffen (fire-peer, Gastgeber verteilt)
  const NET = { role: '', code: '', peer: null, conns: new Map(), me: 'host', roster: {}, sendT: 0 };
  const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'ricorewi-world-';
  const libs = {};
  const loadLib = (src, ok) => libs[src] || (libs[src] = new Promise((res, rej) => { if (ok()) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete libs[src]; rej(new Error('lib')); }; document.head.appendChild(s); }));
  const loadPeer = () => loadLib('../vendor/peerjs-1.5.4.min.js', () => !!root.Peer);
  const loadQR = () => loadLib('../vendor/qrcode-generator-1.4.4.js', () => !!root.qrcode);
  const normCode = s => Array.from(String(s || '').toUpperCase()).filter(c => ALPHA.includes(c)).join('').slice(0, 4);
  const netLink = () => { const u = location.href.split('#')[0].split('?')[0] + '?join=' + NET.code; return root.EasyGamesLink ? EasyGamesLink.share(u) : u; };
  const netErr = e => ({ nocode: 'Diesen Raum gibt es nicht (mehr). Stimmt der Code?', timeout: 'Keine Verbindung – bitte nochmal versuchen.', code: 'Bitte den 4-stelligen Code eingeben.', full: 'Der Raum ist voll (8 Leute).' }[e && e.message] || 'Online ist gerade nicht erreichbar. Prüfe das Internet und versuche es nochmal.');
  function myInfo() { return { name: S.name || 'Gast', look: S.look }; }
  function netReg(conn, onOpen) {
    conn.on('open', () => { NET.conns.set(conn.peer, conn); if (onOpen) onOpen(); });
    conn.on('data', d => { if (!NET.conns.has(conn.peer)) NET.conns.set(conn.peer, conn); if (d && typeof d === 'object') netMsg(conn.peer, d, conn); });
    const gone = () => { if (NET.conns.get(conn.peer) !== conn) return; NET.conns.delete(conn.peer); netLeave(conn.peer); };
    conn.on('close', gone); conn.on('error', gone);
  }
  async function netHost() {
    netClose(); await loadPeer();
    for (let k = 0; k < 6 && !NET.peer; k++) {
      let code = ''; for (let i = 0; i < 4; i++) code += ALPHA[(Math.random() * ALPHA.length) | 0];
      const ok = await new Promise(res => { const p = new root.Peer(PRE + code); let done = false;
        p.on('open', () => { done = true; NET.peer = p; NET.code = code; NET.role = 'host'; res(true); });
        p.on('error', e => { if (!done) { done = true; try { p.destroy(); } catch (x) { } res(e && e.type === 'unavailable-id' ? false : 'err'); } }); });
      if (ok === 'err') throw new Error('broker');
    }
    if (!NET.peer) throw new Error('code');
    NET.me = 'host'; NET.roster = { host: myInfo() };
    NET.peer.on('connection', c => { if (NET.conns.size >= 7) { c.on('open', () => { try { c.send({ t: 'full' }); c.close(); } catch (e) { } }); return; } netReg(c); });
    NET.peer.on('disconnected', () => { try { NET.peer.reconnect(); } catch (e) { } });
    return NET.code;
  }
  async function netJoin(code) {
    code = normCode(code); if (code.length !== 4) throw new Error('code'); netClose(); await loadPeer();
    await new Promise((res, rej) => { const p = new root.Peer(); let done = false; const fail = m => { if (done) return; done = true; try { p.destroy(); } catch (x) { } rej(new Error(m)); }; setTimeout(() => fail('timeout'), 14000);
      p.on('error', e => { if (!done) fail(e && e.type === 'peer-unavailable' ? 'nocode' : 'broker'); });
      p.on('open', () => { NET.peer = p; NET.role = 'guest'; NET.code = code; NET.me = p.id; netReg(p.connect(PRE + code, { reliable: true }), () => { if (done) return; done = true; res(); }); }); });
    netSend(Object.assign({ t: 'hi' }, myInfo())); netState(true);
  }
  function netClose() { for (const [, c] of NET.conns) { try { c.close(); } catch (e) { } } NET.conns.clear(); if (NET.peer) { try { NET.peer.destroy(); } catch (e) { } } NET.peer = null; NET.role = ''; NET.code = ''; for (const id in G.remotes) dropRemote(id); NET.roster = {}; onlineUI(); }
  // senden: Gast → Gastgeber; Gastgeber → alle (mit Absender)
  function netSend(d) {
    if (!NET.role) return;
    if (NET.role === 'guest') { for (const [, c] of NET.conns) if (c.open) { try { c.send(d); } catch (e) { } } return; }
    d = Object.assign({ from: 'host' }, d); for (const [, c] of NET.conns) if (c.open) { try { c.send(d); } catch (e) { } }
    if (d.t === 'look' || d.t === 'hi') { NET.roster.host = myInfo(); }
  }
  function netMsg(peer, d, conn) {
    if (NET.role === 'host') {
      if (d.t === 'hi') { NET.roster[peer] = { name: String(d.name || 'Gast').slice(0, 16), look: d.look }; try { conn.send({ t: 'roster', roster: NET.roster, from: 'host' }); } catch (e) { } relay(peer, { t: 'join', name: NET.roster[peer].name, look: d.look }); toast('👋 ' + NET.roster[peer].name + ' ist da!'); onlineUI(); netState(true); return; }
      if (d.t === 'look') { if (NET.roster[peer]) { NET.roster[peer].look = d.look; if (d.name) NET.roster[peer].name = String(d.name).slice(0, 16); } }
      if (d.t === 'say') d.i = clamp(d.i | 0, 0, D.PHRASES.length - 1);
      relay(peer, d); remoteMsg(peer, d); return;
    }
    // Gast
    const from = d.from; if (!from || from === NET.me) return;
    if (d.t === 'full') { toast(netErr(new Error('full')), 4000); netClose(); return; }
    if (d.t === 'roster') { NET.roster = d.roster; for (const id in d.roster) if (id !== NET.me) remoteInfo(id, d.roster[id]); onlineUI(); return; }
    if (d.t === 'join') { NET.roster[from] = { name: d.name, look: d.look }; remoteInfo(from, NET.roster[from]); toast('👋 ' + d.name + ' ist da!'); onlineUI(); return; }
    if (d.t === 'leave') { netLeave(from); return; }
    remoteMsg(from, d);
  }
  function relay(peer, d) { const m = Object.assign({}, d, { from: peer }); for (const [id, c] of NET.conns) if (id !== peer && c.open) { try { c.send(m); } catch (e) { } } }
  function netLeave(peer) {
    if (NET.role === 'host') { const n = NET.roster[peer]; delete NET.roster[peer]; relay(peer, { t: 'leave' }); if (n) toast(n.name + ' ist gegangen'); }
    else if (peer === PRE + NET.code || peer === 'host') { toast('Der Raum wurde geschlossen.'); netClose(); return; }
    else { delete NET.roster[peer]; }
    dropRemote(peer); onlineUI();
  }
  function remoteInfo(id, info) { const r = G.remotes[id] || (G.remotes[id] = { id, pos: new T.Vector3(), tgt: new T.Vector3(), ry: 0, area: '', anim: 'idle' }); r.name = info.name; if (JSON.stringify(r.look) !== JSON.stringify(info.look)) { r.look = info.look; r.needFig = true; } }
  function remoteMsg(id, d) {
    if (d.t === 'look') return remoteInfo(id, { name: d.name || (G.remotes[id] || {}).name || 'Gast', look: d.look });
    const r = G.remotes[id] || (NET.roster[id] && (remoteInfo(id, NET.roster[id]), G.remotes[id])); if (!r) return;
    if (d.t === 'st') { r.area = d.a; r.tgt.set(d.x, d.y || 0, d.z); r.ry = d.r; if (r.anim !== d.an) { r.anim = d.an; if (r.fig) r.fig.play(d.an, { fade: 0.2 }); } if (!r.seen) { r.seen = true; r.pos.copy(r.tgt); } }
    if (d.t === 'emote') { const e = D.EMOTES.find(x => x.id === d.e); if (e && r.fig) { r.anim = e.anim; r.fig.play(e.anim, { once: !e.loop, restart: true }); } }
    if (d.t === 'say') bubble(r, D.PHRASES[d.i | 0] || '…', 4);
  }
  function dropRemote(id) { const r = G.remotes[id]; if (!r) return; if (r.fig) r.fig.dispose(); if (r.label) r.label.remove(); const b = bubbles.get(r); if (b) { b.el.remove(); bubbles.delete(r); } delete G.remotes[id]; }
  function netState(force) {
    if (!NET.role || !G.player) return;
    const now = performance.now(); if (!force && now - NET.sendT < 120) return; NET.sendT = now;
    const p = G.player, an = p.fig.curName || 'idle';
    netSend({ t: 'st', a: G.area ? G.area.id : '', x: +p.pos.x.toFixed(2), y: +p.y.toFixed(2), z: +p.pos.z.toFixed(2), r: +p.ry.toFixed(2), an });
  }
  async function updateRemotes(dt) {
    for (const id in G.remotes) {
      const r = G.remotes[id];
      if (r.needFig && !r.making && r.look) { r.making = true; r.needFig = false; const f = await E.kit.make(r.look); if (!G.remotes[id]) { f.dispose(); continue; } if (r.fig) r.fig.dispose(); r.fig = f; r.making = false; r.fig.play(r.anim || 'idle'); }
      if (!r.fig) continue;
      const here = G.area && r.area === G.area.id;
      if (here && r.fig.root.parent !== G.area.group) G.area.group.add(r.fig.root);
      r.fig.root.visible = here;
      if (!r.label) { r.label = document.createElement('div'); r.label.className = 'tag'; $('labels').appendChild(r.label); }
      r.label.textContent = r.name || 'Gast'; r.label.hidden = !here;
      if (!here) continue;
      r.pos.lerp(r.tgt, Math.min(1, dt * 10)); r.fig.root.position.copy(r.pos);
      let dr = r.ry - r.fig.root.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); r.fig.root.rotation.y += dr * Math.min(1, dt * 10);
      r.fig.update(dt); placeLabel(r.label, r.fig.root, 2.15);
    }
  }
  function onlineUI() {
    const on = !!NET.role;
    $('onStart').hidden = on; $('onRoom').hidden = !on;
    $('netChip').hidden = !on; if (on) $('netChip').textContent = '🌐 ' + NET.code + ' · ' + (Object.keys(NET.roster).length || 1);
    if (!on) return;
    $('onCode').textContent = NET.code; $('onUrl').textContent = netLink();
    $('onPeople').innerHTML = Object.entries(NET.roster).map(([id, r]) => `<li>${id === NET.me ? '⭐' : '🧍'} ${esc(r.name)}${id === NET.me ? ' (du)' : ''}</li>`).join('');
    $('onLeave').textContent = NET.role === 'host' ? 'Raum schließen' : 'Raum verlassen';
  }
  async function doHost() {
    $('onMsg').textContent = 'Raum wird eröffnet …';
    try {
      await netHost(); onlineUI(); $('onMsg').textContent = '';
      $('onQr').textContent = '…';
      loadQR().then(() => { const q = root.qrcode(0, 'M'); q.addData(netLink()); q.make(); $('onQr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }).catch(() => { $('onQr').textContent = NET.code; });
    } catch (e) { $('onMsg').textContent = netErr(e); }
  }
  async function doJoin(code) {
    $('onMsg').textContent = 'Verbinde …';
    try { await netJoin(code); $('onMsg').textContent = ''; $('onQr').innerHTML = ''; onlineUI(); toast('🌐 Du bist im Raum ' + NET.code + '!'); }
    catch (e) { $('onMsg').textContent = netErr(e); }
  }

  // ---------------------------------------------------------------- Bewegung und Kamera
  const tmp = new T.Vector3();
  function collide(a, p, r) {
    const b = a.bounds; p.x = clamp(p.x, b.x0, b.x1); p.z = clamp(p.z, b.z0, b.z1);
    for (const c of a.colliders) {
      if (p.x > c.x0 - r && p.x < c.x1 + r && p.z > c.z0 - r && p.z < c.z1 + r) {
        const dl = p.x - (c.x0 - r), dr = c.x1 + r - p.x, du = p.z - (c.z0 - r), dd = c.z1 + r - p.z, m = Math.min(dl, dr, du, dd);
        if (m === dl) p.x = c.x0 - r; else if (m === dr) p.x = c.x1 + r; else if (m === du) p.z = c.z0 - r; else p.z = c.z1 + r;
      }
    }
  }
  function updatePlayer(dt) {
    const p = G.player, a = G.area;
    let mx = 0, mz = 0;
    if (!G.panel && !G.busy) {
      if (keys.KeyW || keys.ArrowUp) mz -= 1; if (keys.KeyS || keys.ArrowDown) mz += 1; if (keys.KeyA || keys.ArrowLeft) mx -= 1; if (keys.KeyD || keys.ArrowRight) mx += 1;
      mx += joy.x + (inp.padX || 0); mz += joy.y + (inp.padZ || 0);
    }
    const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    const mag = Math.min(1, l), sprint = keys.ShiftLeft || keys.ShiftRight || inp.padSprint || (touch && mag > 0.95);
    const sp = mag * (sprint ? 6.4 : 3.6);
    if (mag > 0.05) {
      stopEmote(true);
      // Laufrichtung relativ zur Kamera
      const yaw = G.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      const dx = (rx * mx - fx * mz), dz = (rz * mx - fz * mz);
      const tr = Math.atan2(dx, dz); let d = tr - p.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); p.ry += d * Math.min(1, dt * 12);
      const ox = p.pos.x, oz = p.pos.z;
      p.pos.x += dx / Math.max(0.001, Math.hypot(dx, dz)) * sp * dt; p.pos.z += dz / Math.max(0.001, Math.hypot(dx, dz)) * sp * dt;
      collide(a, p.pos, 0.35);
      const moved = Math.hypot(p.pos.x - ox, p.pos.z - oz);
      if (a.id === 'city') { p.walked += moved; if (p.walked > 10) { quest('walk', Math.floor(p.walked)); p.walked %= 1; } }
    }
    // Springen und Schwerkraft
    if (p.vy !== 0 || p.y > 0) { p.vy -= 14 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; if (p.jumping) { p.jumping = false; p.fig.play('land', { once: true, fade: 0.06 }); p.landT = 0.25; } } }
    if (p.landT > 0) p.landT -= dt;
    // Bewegung abspielen
    if (!p.emote && !p.landT) {
      const anim = p.y > 0.05 ? 'jump' : sp > 4.5 ? 'sprint' : sp > 2.6 ? 'jog' : sp > 0.3 ? 'walk' : 'idle';
      if (p.fig.curName !== anim && !(p.jumping && p.fig.curName === 'jumpStart' && p.vy > 2)) p.fig.play(anim, { fade: 0.15 });
      if (anim === 'walk') p.fig.speed(0.6 + sp / 3.6 * 0.5);
    } else if (p.emote && !p.emote.loop) { p.emoteT -= dt; if (p.emoteT <= 0) stopEmote(); }
    p.fig.root.position.set(p.pos.x, p.y, p.pos.z); p.fig.root.rotation.y = p.ry;
    p.fig.update(dt);
    // Tanzen im Club bringt Funken
    if (a.danceFloor && p.emote && p.emote.loop) {
      const f = a.danceFloor; if (p.pos.x > f.x0 && p.pos.x < f.x1 && p.pos.z > f.z0 && p.pos.z < f.z1) {
        p.danceT = (p.danceT || 0) + dt; quest('dance', dt);
        if (p.danceT >= 6) { p.danceT = 0; S.sparks += 1; hud(); save(); sfx(990); }
      }
    }
    // Ziel in der Nähe → Befehlsmenü
    const n = nearest(), was = G.near; G.near = n;
    if ((n && n.label) !== (was && was.label)) { if (n && !G.sub) G.cmdSel = 0; renderCmd(); }
    $('prompt').hidden = !n || !!G.panel; if (n) $('promptTxt').textContent = n.label;
  }
  function updateCamera(dt) {
    const c = G.cam, p = G.player;
    if (!G.panel && !drag.id && !G.editing && (Math.abs(joy.x) + Math.abs(inp.padX || 0) + (keys.KeyA || keys.KeyD || keys.ArrowLeft || keys.ArrowRight ? 1 : 0)) > 0.3 && !keys.ArrowUp && !keys.KeyW) {
      // Kamera folgt sanft hinter die Figur
      let d = p.ry + Math.PI - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); c.yaw += d * Math.min(1, dt * 0.9);
    }
    const head = 1.55 + p.y * 0.6;
    const tx = p.pos.x, ty = head + (G.editing ? -0.35 : 0), tz = p.pos.z;
    c.cx += (tx - c.cx) * Math.min(1, dt * 10); c.cy += (ty - c.cy) * Math.min(1, dt * 10); c.cz += (tz - c.cz) * Math.min(1, dt * 10);
    let dist = c.dist; const ox = Math.sin(c.yaw) * Math.cos(c.pitch), oz = Math.cos(c.yaw) * Math.cos(c.pitch), oy = Math.sin(c.pitch);
    // Kamera vor Wänden und Gebäuden stoppen
    const a = G.area;
    for (let s = 0.5; s <= dist; s += 0.25) {
      const x = c.cx + ox * s, z = c.cz + oz * s;
      const out = !a.sky && (x < a.bounds.x0 - 0.3 || x > a.bounds.x1 + 0.3 || z < a.bounds.z0 - 0.3 || z > a.bounds.z1 + 0.3);
      const hit = a.colliders.some(q => q.x1 - q.x0 > 4 && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
      if (out || hit) { dist = Math.max(1.2, s - 0.3); break; }
    }
    if (!a.sky) dist = Math.min(dist, 4.2);
    E.camera.position.set(c.cx + ox * dist, Math.max(0.35, c.cy + oy * dist), c.cz + oz * dist);
    if (!a.sky) E.camera.position.y = Math.min(E.camera.position.y, (a.id.startsWith('club:') ? 7.5 : a.id === 'studio' ? 4.7 : a.id === 'arcade' ? 5.2 : 3.4));
    E.camera.lookAt(c.cx, c.cy, c.cz);
  }

  // Bewohner bewegen
  function updateNpcs(dt) {
    const a = G.area;
    for (const n of a.npcs) {
      if (n.kind === 'walker' && !n.talking) {
        const w = a.walk[n.to];
        tmp.set(w[0] - n.pos.x, 0, w[1] - n.pos.z); const d = tmp.length();
        if (n.wait > 0) { n.wait -= dt; if (n.fig.curName !== 'idle') n.fig.play('idle'); }
        else if (d < 0.4) { n.at = n.to; const nb = a.edges[n.at]; n.to = nb[(Math.random() * nb.length) | 0]; if (Math.random() < 0.25) n.wait = 2 + Math.random() * 4; }
        else {
          const sp = 1.35; n.pos.addScaledVector(tmp.normalize(), Math.min(d, sp * dt));
          const tr = Math.atan2(tmp.x, tmp.z); let dr = tr - n.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); n.ry += dr * Math.min(1, dt * 6);
          if (n.fig.curName !== 'walk') n.fig.play('walk');
        }
        n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry;
      }
      // Figuren weit weg seltener animieren (spart Leistung)
      const far = n.pos.distanceToSquared(G.player.pos) > 900;
      n.skip = (n.skip || 0) + dt; if (!far || n.skip > 0.1) { n.fig.update(n.skip); n.skip = 0; }
    }
  }

  // ---------------------------------------------------------------- Hauptschleife
  let last = performance.now(), dayT = 0;
  function loop() {
    requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
    if (!G.area || !G.player) return;
    readPad(dt);
    updatePlayer(dt); updateNpcs(dt); updateSparks(dt); updateRemotes(dt);
    for (const u of G.area.updates) u(dt, G.t);
    dayT -= dt; if (dayT <= 0 && G.area.light) { dayT = 20; E.applyDay(G.area, E.dayFactor(new Date())); }
    updateCamera(dt);
    for (const [owner, b] of bubbles) { const o = owner.fig && owner.fig.root; if (!o || G.t > b.until || !o.visible || !o.parent) { b.el.hidden = true; continue; } b.el.hidden = false; placeLabel(b.el, o, 2.45); }
    netState();
    E.renderer.render(E.scene, E.camera);
  }

  // ---------------------------------------------------------------- Knöpfe verdrahten
  function wire() {
    bindPointer();
    addEventListener('resize', () => E.renderer && E.resize());
    $('cmdList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) runCmd(+b.dataset.i); });
    $('btnAct').addEventListener('click', act); $('btnJump').addEventListener('click', jump);
    $('btnEmote').addEventListener('click', () => { G.sub = G.sub === 'emote' ? null : 'emote'; G.cmdSel = 0; renderCmd(); });
    $('btnMenu').addEventListener('click', () => openPanel('pMenu'));
    $('prompt').addEventListener('click', act);
    $('now').addEventListener('click', openRadio);
    $('netChip').addEventListener('click', () => openPanel('pOnline'));
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', back));
    // Titel
    $('btnPlay').addEventListener('click', () => {
      const nm = $('titleName').value.trim().slice(0, 16); if (nm) S.name = nm; if (!S.name) S.name = 'Gast' + Math.floor(100 + Math.random() * 900);
      G.started = true; dailyQuests();
      if (S.bonusDay !== today()) { S.bonusDay = today(); setTimeout(() => spark(20, 'Tagesbonus – schön, dass du da bist!'), 900); } openPanel(null); setRadio(G.radio); hud(); renderCmd(); save();
      if (S.help) { S.help = false; save(); setTimeout(() => openPanel('pHelp'), 600); }
      if (G.pendingJoin) { const c = G.pendingJoin; G.pendingJoin = null; openPanel('pOnline'); onlineUI(); doJoin(c); }
    });
    $('btnTitleAvatar').addEventListener('click', () => { $('btnPlay').click(); setTimeout(openAvatar, 50); });
    // Menü
    $('mAvatar').addEventListener('click', openAvatar);
    $('mShop').addEventListener('click', () => openShop());
    $('mQuests').addEventListener('click', () => { renderQuests(); openPanel('pQuests'); });
    $('mMap').addEventListener('click', openMap);
    $('mRadio').addEventListener('click', openRadio);
    $('mOnline').addEventListener('click', () => { onlineUI(); openPanel('pOnline'); });
    $('mSettings').addEventListener('click', () => { $('setQ').value = String(E.q); $('setMusic').checked = S.music; openPanel('pSettings'); });
    $('mHelp').addEventListener('click', () => openPanel('pHelp'));
    $('mHome').addEventListener('click', () => { openPanel(null); travel({ x: -41.3, z: 14, ry: -Math.PI / 2 }); });
    $('mExit').addEventListener('click', () => { saveNow(); location.href = inBundle() ? '../' : '../index.html'; });
    $('mResume').addEventListener('click', () => openPanel(null));
    // Avatar
    $('avRows').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) stepRow(b.dataset.k, +b.dataset.d); });
    $('avDone').addEventListener('click', closeAvatar);
    $('avRandom').addEventListener('click', () => { const l = randLook((Math.random() * 1e4) | 0); l.hat = null; l.size = 1; S.look = l; renderAvatar(); rebuildPlayer(); save(); });
    $('avTurn').addEventListener('click', () => { G.cam.yaw += Math.PI / 2; });
    // Shop
    $('shopTabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) { shopTab = b.dataset.tab; renderShop(); } });
    $('shopList').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) buy(b.dataset.id); });
    // Radio
    $('radioList').addEventListener('click', e => {
      const b = e.target.closest('button[data-slug]'); if (!b) return;
      S.fav = b.dataset.slug; S.music = true; save(); toast('📻 ' + D.station(S.fav).name + ' ist dein Lieblingssender');
      if (G.areas.home) E.furnish(G.areas.home, furnIds(), S.fav);
      if (!G.area.station) setRadio(areaStation(G.area)); openPanel(null);
    });
    $('radioToggle').addEventListener('click', () => { S.music = !S.music; save(); setRadio(areaStation(G.area)); $('radioToggle').textContent = S.music ? '🔇 Radio aus' : '🔊 Radio an'; });
    $('radioVol').addEventListener('input', e => { S.vol = clamp(+e.target.value / 100, 0, 1); audio.volume = S.vol; save(); });
    // Online
    $('onHost').addEventListener('click', doHost);
    $('onJoin').addEventListener('click', () => doJoin($('onCodeIn').value));
    $('onCodeIn').addEventListener('input', e => { e.target.value = normCode(e.target.value); });
    $('onLeave').addEventListener('click', () => { netSend({ t: 'leave' }); netClose(); $('onQr').innerHTML = ''; });
    $('onCopy').addEventListener('click', async () => { const u = netLink(); try { if (navigator.share && touch) await navigator.share({ title: 'RicoReWi World', text: 'Komm in meine RicoReWi World! Code: ' + NET.code, url: u }); else { await navigator.clipboard.writeText(u); toast('Link kopiert'); } } catch (e) { } });
    // Einstellungen
    $('setQ').addEventListener('change', e => { S.quality = +e.target.value; saveNow(); toast('Grafik wird neu geladen …'); setTimeout(() => location.reload(), 500); });
    $('setMusic').addEventListener('change', e => { S.music = e.target.checked; save(); setRadio(areaStation(G.area)); });
    $('setReset').addEventListener('click', () => { if (!confirm('Wirklich alles zurücksetzen? Funken, Käufe und Aussehen gehen verloren.')) return; localStorage.removeItem(KEY); location.reload(); });
    // Pause im Hintergrund: Radio leiser stellen ist nicht nötig, Spielstand sichern
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
    addEventListener('pagehide', saveNow);
  }

  wire();
  hud();
  boot().catch(err => { console.error(err); $('loadTxt').textContent = 'Die Welt konnte nicht geladen werden. Bitte Seite neu laden.'; });
})(typeof window !== 'undefined' ? window : globalThis);
