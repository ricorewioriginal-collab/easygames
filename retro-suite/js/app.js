/* Retro Gamesuite – Ablauf: Laden → Start → Spielregal → Titelmenü des Spiels → Spiel → Ergebnis, dazu Pause, Optionen und Rückwege. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { W, H, S, P, txt } = RS, I = RS.inp, G = RS.games, low = RS.canvas(W, H), g = RS.ctx(low), cv = $('cv'), out = cv.getContext('2d'), blur = RS.canvas(96, 54), bg = blur.getContext('2d');
  let cur = 'sLoad', game = null, inst = null, opts = null, sel = RS.load('sel', 0) % G.length, paused = false, ended = false, t = 0, ovs = [], focus = null, busy = false, touchOn = matchMedia('(pointer:coarse)').matches, askCb = null, swapT = 0;
  // Knöpfe je Spiel: A, B, X, Y, L, R (leer = gibt es in diesem Spiel nicht)
  const TL = { kalle: ['Springen', 'Spurt', 'Stampfen', 'Rennen', '', ''], sturm: ['Böe', 'Driften', 'Windstoß', 'Bremsen', 'Drift ←', 'Drift →'], moor: ['Schlag', 'Werkzeug', 'Tee', 'Rolle', '← Wahl', 'Wahl →'], koralle: ['Welle', 'Langsam', 'Waffe', 'Turbo', '', ''], duell: ['Faust', 'Tritt', 'Spezial', 'Wurf', '', ''], stunde: ['OK', 'Zurück', 'Gruppe', 'Tempo', '', ''] }, KN = ['A', 'B', 'X', 'Y', 'L', 'R'], KK = ['Leertaste', 'J', 'L', 'I', 'Q', 'E'];
  const star = n => n ? '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n)) : '';
  document.querySelectorAll('[data-px]').forEach(e => { const s = e.dataset.px, k = +e.dataset.k, c = RS.canvas(RS.tw(s, 1) + 3, 11); txt(RS.ctx(c), s, 1, 1, '#ffcf5c', 0, 1, '#8a3a34'); c.style.width = c.width * k + 'px'; e.setAttribute('aria-label', s); e.appendChild(c); });

  // ---------- Bild ----------
  function fit() { const r = cv.getBoundingClientRect(), k = RS.clamp(Math.ceil(r.width * Math.min(2, devicePixelRatio || 1) / W), 1, 4); if (cv.width !== W * k) { cv.width = W * k; cv.height = H * k; } }
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));
  function show() {
    out.imageSmoothingEnabled = false; out.globalAlpha = 1; out.globalCompositeOperation = 'source-over'; out.drawImage(low, 0, 0, cv.width, cv.height);
    if (RS.opts.bloom) { bg.globalCompositeOperation = 'source-over'; bg.imageSmoothingEnabled = true; bg.drawImage(low, 0, 0, 96, 54); bg.globalCompositeOperation = 'multiply'; bg.drawImage(blur, 0, 0); out.imageSmoothingEnabled = true; out.globalCompositeOperation = 'lighter'; out.globalAlpha = .24; out.drawImage(blur, 0, 0, cv.width, cv.height); out.globalAlpha = 1; out.globalCompositeOperation = 'source-over'; }
  }
  // ---------- Navigation mit Pfeilen/Controller/Fernbedienung ----------
  const root = () => ovs.length ? $(ovs[ovs.length - 1]) : $(cur), navs = () => !root() ? [] : Array.from(root().querySelectorAll('.nav,#cloudbox button')).filter(e => !e.hidden && e.offsetParent !== null);
  function setF(e, quiet) { if (focus) focus.classList.remove('on'); focus = e; if (e) { e.classList.add('on'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); if (!quiet) S.fx('move'); if (e.dataset.game !== undefined) pickGame(+e.dataset.game); } }
  function first() { const n = navs(); setF(n.find(e => e.dataset.game === String(sel)) || n.find(e => e.classList.contains('pri')) || n[0] || null, true); }
  function moveF(dx, dy) { const n = navs(); if (!n.length) return; if (!focus || !n.includes(focus)) return first(); const a = focus.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let b = null, bd = 1e9; for (const e of n) { if (e === focus) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, m = dx ? x * dx : y * dy, s = Math.abs(dx ? y : x); if (m < 4) continue; const d = m + s * 2.4; if (d < bd) { bd = d; b = e; } } if (b) setF(b); }
  function back() {
    if (ovs.length) { const e = root().querySelector('[data-back]'); if (e) { S.fx('back'); e.click(); } return; }
    if (inst && !ended) return pause(); if (cur === 'sGame') { S.fx('back'); return toShelf(); } if (cur === 'sShelf') { S.fx('back'); return go('sTitle'); }
  }
  function go(id) { [cur, 'sTitle', 'sShelf', 'sGame', 'sLoad'].forEach(s => { if (s && $(s)) $(s).hidden = s !== id; }); cur = id; I.clear(); first(); }
  const open = id => { ovs.push(id); $(id).hidden = false; I.clear(); first(); }, close = id => { ovs = ovs.filter(o => o !== id); $(id).hidden = true; I.clear(); first(); };
  let tt = 0; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 2200); };

  // ---------- Regal ----------
  const total = gm => gm.items().reduce((s, i) => s + (i.stars || 0), 0);
  function shelf() {
    const b = $('shelf'); b.textContent = ''; G.forEach((gm, i) => { const e = document.createElement('button'), c = RS.canvas(192, 108), q = c.getContext('2d'), l = document.createElement('b'); e.className = 'cart nav'; e.dataset.game = i; gm.cover(g, 90); q.imageSmoothingEnabled = true; q.drawImage(low, 0, 0, 192, 108); l.textContent = gm.title; e.append(c, l); e.onclick = () => { S.fx('ok'); pickGame(i); toGame(); }; e.onpointerenter = v => { if (v.pointerType === 'mouse' && cur === 'sShelf' && !ovs.length && focus !== e) setF(e); }; b.append(e); gm.pic = c; });
  }
  function pickGame(i) { if (i !== sel) swapT = 12; sel = i; RS.save('sel', i); const gm = G[i], n = total(gm); $('shGenre').textContent = gm.genre; $('shSub').textContent = gm.sub; $('shStars').textContent = n ? '★ ' + n : ''; }
  function toShelf() { stop(); S.play('suite'); go('sShelf'); pickGame(sel); }
  function toGame(keep) {
    stop(); game = G[sel]; S.play(game.music); $('gGenre').textContent = game.genre; $('gTitle').textContent = game.title; $('gSub').textContent = game.sub; const L = $('gList'); L.textContent = '';
    const add = (it, fn) => { const e = document.createElement('button'), a = document.createElement('span'), s = document.createElement('small'), r = document.createElement('span'); e.className = 'item nav' + (it.locked ? ' lock' : ''); a.textContent = (it.locked ? '🔒 ' : '') + it.label; s.textContent = it.locked ? 'Schließe zuerst das Gebiet davor ab' : it.sub || ''; r.className = 'stars'; r.textContent = star(it.stars); e.append(a, s, r); e.onclick = () => { if (it.locked) { S.fx('back'); toast('Noch gesperrt'); return; } S.fx('ok'); fn(); }; e.onpointerenter = v => { if (v.pointerType === 'mouse' && !ovs.length && focus !== e) setF(e); }; L.append(e); return e; };
    const its = game.items(); its.forEach(it => add(it, () => { const f = () => launch(JSON.parse(JSON.stringify(it.opts))); if (it.ask) { $('aText').textContent = it.ask; askCb = f; open('ovAsk'); } else f(); })); if (game.options) game.options().forEach(it => add(it, () => { it.act(); const y = L.scrollTop; toGame(true); L.scrollTop = y; setF(L.lastElementChild, true); }));
    go('sGame'); if (!keep) { L.scrollTop = 0; setF(L.firstElementChild, true); }
  }
  // ---------- Ladebildschirm mit Modul ----------
  const wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => requestAnimationFrame(() => r()));
  async function insert(pic, tip) { const m = $('loadMod'), q = $('loadPic').getContext('2d'); q.imageSmoothingEnabled = true; if (pic) q.drawImage(pic, 0, 0, 96, 54); $('loadTip').textContent = tip; $('loadBar').style.width = '0'; m.className = 'modul'; await frame(); await frame(); m.className = 'modul in'; await wait(430); m.className = 'modul set'; S.fx('load'); }
  async function launch(o) {
    if (busy) return; busy = true; const gm = G[sel]; stop(); game = gm; opts = o; S.play(null); while (ovs.length) close(ovs[0]); go('sLoad'); await insert(gm.pic, gm.tips[Math.random() * gm.tips.length | 0]); $('loadBar').style.width = '55%'; await frame(); await frame();
    try { inst = gm.start(o, api); } catch (e) { console.error(e); busy = false; toast('Das Spiel konnte nicht geladen werden.'); return toShelf(); }
    $('loadBar').style.width = '100%'; await wait(420); busy = false; ended = paused = false; $('sLoad').hidden = true; cur = 'none'; document.body.classList.add('play'); $('bPause').hidden = false; I.clear(); acc = 0; labels(); if (!S.want) S.play(gm.music); fit(); if (!RS.load('seen.' + gm.id, 0)) { RS.save('seen.' + gm.id, 1); help(); }
  }
  function stop() { if (inst) { try { if (inst.quit) inst.quit(); } catch (e) { } } inst = null; I.duo = false; ended = paused = false; $('bPause').hidden = true; $('touch').hidden = $('turn').hidden = true; I.alias = null; document.body.classList.remove('play'); while (ovs.length) { $(ovs.pop()).hidden = true; } S.duck(false); fit(); }
  function pause() { if (!inst || ended || paused) return; paused = true; S.duck(true); $('pName').textContent = game.title; open('ovPause'); }
  function resume() { close('ovPause'); paused = false; S.duck(false); acc = 0; }
  const labels = () => { const l = TL[game.id] || game.keys; ['tA', 'tB', 'tX', 'tY', 'tL', 'tR'].forEach((b, i) => { $(b).hidden = !l[i]; $(b).querySelector('small').textContent = l[i]; }); $('touch').hidden = $('turn').hidden = !(touchOn && inst); I.alias = game.alias || null; };

  // ---------- Ergebnis ----------
  const api = {
    toast, next(o) { setTimeout(() => launch(o), 0); },
    end(r) {
      if (ended) return; ended = true; const last = opts; $('eTitle').textContent = r.title; $('eStars').textContent = r.stars ? star(r.stars) : ''; $('eStars').hidden = !r.stars; $('eScore').textContent = r.score ? r.score.toLocaleString('de-DE') + ' Punkte' : ''; $('eScore').hidden = !r.score; $('eRec').hidden = !r.best; const d = $('eLines'); d.textContent = ''; (r.lines || []).forEach(l => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = l[0]; b.textContent = l[1]; d.append(a, b); }); $('eFin').textContent = r.finale || ''; $('eFin').hidden = !r.finale;
      $('eNext').hidden = !r.next; $('eNext').textContent = r.nextLabel || 'Nächstes Gebiet'; $('eNext').onclick = () => { S.fx('ok'); launch(r.next); }; $('eAgain').classList.toggle('pri', !r.next); $('eAgain').onclick = () => { S.fx('ok'); launch(last.lad && !last.lad.i ? { lad: { i: 0 }, df: last.df } : last.cup ? { cup: { i: 0, s: {} }, lvl: last.lvl } : last.all ? { all: 1, df: last.df, st: 0 } : last); }; awards(); open('ovEnd');
    }
  };
  function awards() {   // Erfolge für erfolge.html und Punktestand für die Ranglisten
    const k = RS.load('kk', {}), s = RS.load('sk', {}), c = RS.load('ko', {}), d = RS.load('du', {}), m = RS.load('mlDone', null), r = RS.load('stDone', null), kk = Object.values(k), pts = kk.reduce((a, b) => a + b.score, 0); RS.save('best', { kalle: pts, koralle: c.best || 0 });
    const L = [['k1', '🔥', 'Erstes Leuchtfeuer', 'Schließe ein Gebiet in Kupferkalle ab', !!kk.length], ['k7', '🫖', 'Rostfrei', 'Besiege den Großen Rost', !!k[6]], ['kS', '⭐', 'Blitzblank', '15 Sterne in Kupferkalle', kk.reduce((a, b) => a + b.stars, 0) >= 15], ['s1', '⛵', 'Rückenwind', 'Gewinne ein Rennen in Sturmkiel', [0, 1, 2, 3].some(i => s['p' + i] === 1)], ['s4', '🏆', 'Windpokal', 'Gewinne einen Pokal', [0, 1, 2].some(i => s['c' + i] === 1)], ['m', '🏮', 'Das Moor leuchtet', 'Spiele Moorlicht durch', !!m], ['c1', '🐠', 'Riffpilot', 'Schaffe das Leuchtriff', !!c.s0], ['c4', '🌌', 'Stille Tiefe', 'Schaffe eine ganze Tauchfahrt', !!c.all], ['d', '🥊', 'Hausmeisterschaft', 'Gewinne das Hausturnier', !!d.boss], ['d3', '👑', 'Dachkönig', 'Gewinne das Turnier auf Schwer', !!d.l2], ['r', '🕛', 'Zwölf Uhr!', 'Spiele Die letzte Stunde durch', !!r]]; L.push(['all', '🎮', 'Volles Regal', 'Schaffe in allen sechs Spielen etwas', !!(kk.length && s.p0 && m && c.s0 && d.boss && r)]);
    const u = RS.load('ach', {}); L.forEach(a => { if (a[4] && !u[a[0]]) { u[a[0]] = Date.now(); toast(a[1] + ' Erfolg: ' + a[2]); } }); RS.save('ach', u);
    try { localStorage.setItem('anmacha-gameach.retro-suite', JSON.stringify({ t: 'Retro Gamesuite', d: L.map(a => ({ id: a[0], icon: a[1], title: a[2], desc: a[3] })), u })); } catch (e) { }
  }
  // ---------- Hilfe und Optionen ----------
  function help() {
    const gm = game || G[sel], pad = I.lastPad || touchOn, l = TL[gm.id] || gm.keys, f = s => s.replace(/\{([ABXYLR])\}/g, (_, k) => pad ? k : KK[KN.indexOf(k)]), fill = (id, a) => { $(id).textContent = ''; a.forEach(x => { const l = document.createElement('li'); l.textContent = f(x); $(id).append(l); }); }; $('hTitle').textContent = gm.title; fill('hList', gm.help); fill('hTips', gm.tips);
    $('hKeys').textContent = l.map((x, i) => x ? (pad ? KN[i] : KK[i] + ' (' + KN[i] + ')') + ': ' + x : '').filter(Boolean).join(' · ') + '. Bewegen mit Steuerkreuz, Stick, Pfeiltasten oder WASD, Pause mit Esc oder Start.'; if (inst && !paused) paused = true, helpP = true; open('ovHelp');
  }
  let helpP = false; const OPT = [['Musik', () => S.music ? 'An' : 'Aus', () => S.set('music', !S.music)], ['Effekte', () => S.sfx ? 'An' : 'Aus', () => S.set('sfx', !S.sfx)], ['Lautstärke', () => Math.round(S.vol * 100) + ' %', () => S.set('vol', S.vol >= 1 ? .2 : Math.min(1, +(S.vol + .2).toFixed(1)))], ['Leuchten', () => RS.opts.bloom ? 'An' : 'Aus', () => RS.opts.bloom = !RS.opts.bloom], ['Röhrenbild', () => RS.opts.crt ? 'An' : 'Aus', () => RS.opts.crt = !RS.opts.crt], ['Bildwackeln', () => RS.opts.shake ? 'An' : 'Aus', () => RS.opts.shake = !RS.opts.shake], ['Vollbild', () => document.fullscreenElement ? 'An' : 'Aus', () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }]];
  OPT.forEach(o => { const e = document.createElement('button'); e.className = 'nav'; const a = document.createElement('span'), b = document.createElement('b'); a.textContent = o[0]; e.append(a, b); o.up = () => b.textContent = o[1](); o.up(); e.onclick = () => { o[2](); o.up(); RS.save('opts', RS.opts); $('crt').hidden = !RS.opts.crt; S.fx('ok'); }; $('oList').append(e); }); $('crt').hidden = !RS.opts.crt; document.addEventListener('fullscreenchange', () => OPT[6].up());
  $('bPress').onclick = () => { S.unlock(); S.fx('ok'); toShelf(); }; $('bOpt').onclick = $('pOpt').onclick = () => { S.fx('ok'); open('ovOpt'); }; $('oOk').onclick = () => close('ovOpt'); $('gHelp').onclick = $('pHelp').onclick = () => { S.fx('ok'); help(); }; $('hOk').onclick = () => { close('ovHelp'); if (helpP) { helpP = false; paused = false; acc = 0; } }; $('gBack').onclick = toShelf; $('pGo').onclick = resume; $('pRe').onclick = () => { S.fx('ok'); const o = opts; launch(o.neu ? {} : o); }; $('pTitle').onclick = $('eTitleB').onclick = () => { S.fx('back'); toGame(); }; $('pShelf').onclick = $('eShelf').onclick = () => { S.fx('back'); toShelf(); }; $('bPause').onclick = () => { if (!busy) pause(); }; $('aNo').onclick = () => close('ovAsk'); $('aYes').onclick = () => { S.fx('ok'); close('ovAsk'); askCb(); };
  document.querySelectorAll('[data-exit]').forEach(a => a.addEventListener('click', () => { if (inst && inst.quit) inst.quit(); }));
  if (window.EasyGamesKit) EasyGamesKit.back(() => { if (cur === 'sTitle' && !ovs.length) location.href = '../'; else back(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (inst && !ended && !paused && !busy) pause(); if (inst && inst.quit && !I.duo) inst.quit(); } });
  document.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- Touch ----------
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.isTrusted && !document.documentElement.classList.contains('eg-pad')) { I.lastPad = false; if (!touchOn) { touchOn = true; if (inst) labels(); } } }, true);
  { const d = $('dpad'), k = d.querySelector('i'); let id = null; const set = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, l = Math.hypot(x, y), T = I.touch; ['left', 'right', 'up', 'down'].forEach(n => T[n] = false); if (l > .11) { const a = Math.atan2(y, x), c = Math.cos(a), s = Math.sin(a); if (c > .42) T.right = true; if (c < -.42) T.left = true; if (s > .42) T.down = true; if (s < -.42) T.up = true; } const m = Math.min(1, .34 / (l || 1)); k.style.transform = `translate(${x * m * r.width}px,${y * m * r.height}px)`; }, off = e => { if (e.pointerId !== id) return; id = null; ['left', 'right', 'up', 'down'].forEach(n => I.touch[n] = false); k.style.transform = ''; };
    d.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { d.setPointerCapture(id); } catch (x) { } set(e); }); d.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); ['pointerup', 'pointercancel'].forEach(n => d.addEventListener(n, off));
    document.querySelectorAll('#btns button,.sh').forEach(b => { const n = b.dataset.t, up = () => { I.touch[n] = false; b.classList.remove('dn'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); I.touch[n] = true; I.tap[n] = true; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (x) { } }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(q => b.addEventListener(q, up)); }); }

  // ---------- Schleife (fester Takt 60/s) ----------
  let lt = 0, acc = 0, rep = 0;
  function menuStep() {
    I.poll(); const p = I.p[0]; if (cur === 'sTitle' && !ovs.length && (p.aP || p.startP)) { if (focus && focus.id !== 'bPress' && p.aP) return focus.click(); return $('bPress').click(); } if (p.upP || p.downP || p.leftP || p.rightP) { moveF((p.rightP ? 1 : 0) - (p.leftP ? 1 : 0), p.rightP || p.leftP ? 0 : (p.downP ? 1 : 0) - (p.upP ? 1 : 0)); rep = 0; } else if (p.up || p.down) { if (++rep > 24 && rep % 7 === 0) moveF(0, p.down ? 1 : -1); } else rep = 0; if (p.aP) { if (focus && navs().includes(focus)) focus.click(); else first(); } else if (p.bP || p.startP) back();
  }
  function loop(now) {
    requestAnimationFrame(loop); const dt = Math.min(100, now - lt); lt = now; acc += dt; let n = 0; const play = inst && !paused && !ended && !busy;
    while (acc >= 16.6 && n < 4) { acc -= 16.667; n++; t++; if (busy || cur === 'sLoad') continue; if (inst && !paused && !ended) { I.poll(); if (I.p[0].startP || (I.duo && I.p[1].startP)) { pause(); break; } try { inst.update(I); } catch (e) { console.error(e); toast('Da ist etwas schiefgelaufen. Zurück zum Titelmenü.'); toGame(); break; } } else menuStep(); }
    if (acc > 100) acc = 0; if (!n) return;
    if (inst && !busy) inst.draw(g); else if (cur === 'sTitle') title(); else if (cur === 'sShelf' || cur === 'sGame') { const gm = G[sel]; gm.cover(g, t); if (cur === 'sShelf') { const k = RS.tw(gm.title, 4) < 440 ? 4 : 3; txt(g, gm.title, W / 2, 34, '#ffffff', .5, k, '#1a1226'); } if (swapT > 0) { swapT--; for (let i = 0; i < 16; i++) P.r(g, '#10202b', i * 30, 0, 30 * swapT / 12, H); } } else return; show();
  }
  const sky = {}; function title() {
    if (!sky.c) sky.c = RS.sky(W, H, ['#10202b', '#24485a', '#c8604e', '#ffcf5c'], 18); g.drawImage(sky.c, 0, 0); RS.glow(g, 240, 178, 90, '#ffcf5c', .6); P.e(g, '#ffe9a8', 240, 178, 34); for (let i = 0; i < 6; i++) P.r(g, '#c8604e', 200, 182 + i * 6, 80, 1 + i * .6); P.r(g, '#152a36', 0, 196, W, 74); for (let i = 0; i < 9; i++) { const y = 197 + Math.pow((i + (t % 40) / 40) / 9, 2) * 74; P.r(g, '#2f6474', 0, y, W, 1); } for (let i = -12; i <= 12; i++) P.l(g, '#2f6474', 240 + i * 16, 197, 240 + i * 62, 270, 1);
    G.forEach((gm, i) => { if (!gm.pic) return; const a = t * .008 + i / 6 * 6.283, z = Math.sin(a), k = .55 + z * .2, w = 100 * k, x = 240 + Math.cos(a) * 172, y = 136 + z * 26; sky['q' + i] = [z, () => { P.r(g, '#1a1226', x - w / 2 - 7 * k, y - 45 * k, w + 14 * k, 92 * k); P.r(g, '#d9cdb4', x - w / 2 - 5 * k, y - 43 * k, w + 10 * k, 88 * k); g.imageSmoothingEnabled = true; g.drawImage(gm.pic, x - w / 2, y - 36 * k, w, 56 * k); g.imageSmoothingEnabled = false; P.r(g, gm.col[0], x - w / 2, y + 26 * k, w, 9 * k); }]; }); G.map((_, i) => sky['q' + i]).filter(Boolean).sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    const y = 26 + Math.round(Math.sin(t * .03) * 2); txt(g, 'RETRO', W / 2, y, '#fbeed2', .5, 6, '#8a3a34'); txt(g, 'GAMESUITE', W / 2, y + 50, '#ffcf5c', .5, 3, '#8a3a34');
  }
  (async () => { fit(); $('pressHint').textContent = touchOn ? 'oder tippe hier' : 'Enter, Klick oder A am Controller'; await frame(); await insert(null, 'Module werden abgestaubt …'); for (let i = 0; i < G.length; i++) { $('loadTip').textContent = G[i].title + ' wird eingelesen …'; $('loadBar').style.width = (i + 1) / G.length * 100 + '%'; await frame(); await frame(); G[i].cover(g, 60); } shelf(); awards(); await wait(200); S.want = 'suite'; go('sTitle'); fit(); const q = new URLSearchParams(location.search).get('spiel'), n = G.findIndex(x => x.id === q); if (n >= 0) { pickGame(n); toGame(); } })();
  requestAnimationFrame(loop); RS.app = { launch, toGame, toShelf, get inst() { return inst; }, get cur() { return cur; }, get ovs() { return ovs; }, get sel() { return sel; }, set sel(v) { sel = v; } };
})();
