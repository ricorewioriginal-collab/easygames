/* Brainrot Parkour – Ablauf: Laden, Titel, Menü, „Il Grande Viaggio“ (Weltkarte mit 32 Stationen), freie Modi (Obby, Rennen, Fuga,
 * Pavimento Lava, Torre Infinita, Giostra Pazza, Scala Paradiso solo und TikTok LIVE, Chi lo dice?, Online-Rennen über
 * ../cloud/fire-peer.js), Figuren und Spuren zum Freischalten, Ergebnis, Pause. Eingaben: Tastatur/Maus, Touch (Joystick, SPRUNG,
 * TURBO, Kamera-Wischen), Gamepad. Speichern: localStorage brainrot-parkour-*. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), P_ = 'brainrot-parkour-', C = BRCore, V = BRView, VO = BRVoice, S = BRSound, CH = BRChars, SC = BRScala, SV = BRScalaView, LV = BRLive;
  const LS = { get(k, d) { try { const v = localStorage.getItem(P_ + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(P_ + k, JSON.stringify(v)); } catch (e) { } } };
  const SET = Object.assign({ sound: true, music: true, voice: true, subs: true, auto: true, vib: true, tt: true, gfx: 'auto', name: '', char: 'pinguino', diff: 'normale', world: 0, course: 0, bots: 5, shape: 'quadrato', trail: '' }, LS.get('settings', {}));
  SET.sc = Object.assign({ gate: 100, hold: 5, power: 1, auto: true, dodge: false }, SET.sc);
  const ST = Object.assign({ coins: 0, spent: 0, best: {}, stars: {}, wins: 0, tower: 0, lava: 0, quiz: 0, games: 0, lv: 0, ls: {}, br: {}, trails: [], giostra: 0, fuga: 0, endless: 0, scala: 0, daily: {} }, LS.get('stats', {}));
  // Spielstand der ersten Fassung übernehmen: Münzen, Siege, Rekorde und offene Welten bleiben, Bestzeiten nicht (neue Strecken)
  if (ST.v !== 2) { ST.lv = Math.max(ST.lv, ((ST.unlocked || 1) - 1) * 4 + (ST.stars && Object.keys(ST.stars).some(k => k[0] === '2') ? 4 : 0)); ST.best = {}; ST.stars = {}; delete ST.unlocked; ST.v = 2; }
  const saveSet = () => LS.set('settings', SET);
  const saveSt = () => { LS.set('stats', ST); const hs = ST.coins + ST.tower * 2 + ST.wins * 50 + brains() * 25 + starsAll() * 20; if (hs > (LS.get('highscore', 0) || 0)) LS.set('highscore', hs); };
  const bits = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }, brains = () => Object.values(ST.br).reduce((a, m) => a + bits(m), 0), starsAll = () => Object.values(ST.ls).reduce((a, b) => a + b, 0), purse = () => ST.coins - ST.spent;
  const esc = LV.esc, coarse = () => matchMedia('(pointer: coarse)').matches;
  const sfx = n => { if (SET.sound && S.sfx[n]) S.sfx[n](); };
  const vib = ms => { if (SET.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } };
  const fmt = t => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = () => (Math.random() * 1e6) | 0;
  let toastT = 0; function toast(m, ms) { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms || 2600); }
  VO.on = SET.voice; S.setVol('sfx', SET.sound ? .8 : 0);
  let subT = 0; VO.onSub = text => { if (!SET.subs || cur !== 'sGame') return; const e = $('hSub'); e.textContent = '🗯️ ' + text; e.hidden = false; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); clearTimeout(subT); subT = setTimeout(() => { e.hidden = true; }, 2800); };
  const charOf = id => CH.byId(id), isOpen = c => (!c.need || brains() >= c.need) && (c.world === undefined || (ST.ls[c.world * 4 + 3] || 0) > 0), openIds = () => CH.LIST.filter(isOpen).map(c => c.id);
  const DIFFN = { bambini: '🧸 Bambini', normale: '🙂 Normale', esperto: '🔥 Esperto' };
  const DIFFH = { bambini: 'Für Kinder: Doppelsprung, mehr Checkpoints, kürzere Lücken, Fallen schubsen nur.', normale: 'Der echte Obby-Spaß: Ein Fehler bringt dich zum Checkpoint.', esperto: 'Lange Lücken, schnelle Fallen, schmale Wege, wenige Checkpoints.' };

  /* ---------- Bildschirme & Navigation ---------- */
  let cur = 'sLoad';
  function scr(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); cur = id; document.body.dataset.scr = id; setTimeout(focusFirst, 0); }
  const overlays = () => Array.from(document.querySelectorAll('.ov')).filter(o => !o.hidden);
  const root = () => overlays().pop() || $(cur);
  const navEls = () => Array.from(root().querySelectorAll('.nav')).filter(e => !e.disabled && e.offsetParent !== null);
  function focusFirst() { if (coarse() && !document.body.classList.contains('kbd')) return; const els = navEls(), el = els.find(e => e.classList.contains('pri') || e.classList.contains('hero') || e.classList.contains('on')) || els[0]; if (el) try { el.focus({ preventScroll: true }); } catch (e) { } }
  function openOv(id) { $(id).hidden = false; setTimeout(focusFirst, 0); }
  function closeOv(id) { $(id).hidden = true; setTimeout(focusFirst, 0); }
  function moveFocus(dx, dy) {
    const els = navEls(); if (!els.length) return; const a = document.activeElement;
    if (!els.includes(a)) { els[0].focus(); sfx('nav'); return; }
    const r = a.getBoundingClientRect(), ax = r.left + r.width / 2, ay = r.top + r.height / 2; let best = null, bd = 1e9;
    for (const e of els) { if (e === a) continue; const q = e.getBoundingClientRect(), x = q.left + q.width / 2 - ax, y = q.top + q.height / 2 - ay, al = x * dx + y * dy; if (al <= 4) continue; const d = al + (Math.abs(x * dy) + Math.abs(y * dx)) * 2.2; if (d < bd) { bd = d; best = e; } }
    if (best) { best.focus(); sfx('nav'); if (best.scrollIntoView) best.scrollIntoView({ block: 'nearest' }); }
  }
  const BACK = { sMenu: () => { scr('sTitle'); }, sChars: () => toMenu(), sWorld: () => toMenu(), sMap: () => toMenu(), sScala: () => toMenu(), sHelp: () => toMenu(), sQuiz: () => quizEnd(true), sLobby: () => { netClose(); toMenu(); }, sResult: () => { const b = $('rsBtns').querySelector('.pri'); if (b) b.click(); } };
  function back() { const ov = overlays().pop(); if (ov) { if (ov.id === 'ovPause') return resume(); return closeOv(ov.id); } if (cur === 'sGame') return pause(); sfx('back'); if (BACK[cur]) BACK[cur](); }
  function seg(el, opts, val, cb) { el.innerHTML = opts.map(o => `<button class="sg nav${o.v === val ? ' on' : ''}" data-v="${o.v}">${o.n}</button>`).join(''); el.querySelectorAll('button').forEach(b => b.onclick = () => { el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); sfx('nav'); cb(isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v); }); }

  /* ---------- Menü ---------- */
  function menuStat() { $('menuStat').innerHTML = `<span>🪙 ${purse()}</span><span>🧠 ${brains()}</span><span>⭐ ${starsAll()}/96</span><span>🏆 ${ST.wins}</span>`; const c = charOf(SET.char), w = C.WORLDS[Math.min(7, ST.lv >> 2)]; $('mChar').innerHTML = `<b style="color:${c.color}">${esc(c.name)}</b><small>„${esc(c.say[0])}“</small>`; $('mTrip').textContent = ST.lv >= 32 ? 'Alle 32 Stationen geschafft' : ST.lv ? `Weiter: ${w.icon} ${w.name}, Station ${ST.lv % 4 + 1}` : '8 Welten · 32 Stationen'; }
  function toMenu() { endGame(); netClose(); document.querySelectorAll('.ov').forEach(o => { o.hidden = true; }); menuStat(); V.menuStage(SET.char); scr('sMenu'); S.music(SET.music, 1, 0); }
  const GO = { viaggio: () => mapScreen(), scala: () => scalaScreen(), quiz: () => quizStart(), online: () => openOv('ovOnline'), chars: () => charScreen(), opts: () => openOv('ovOpts'), help: () => scr('sHelp') };
  document.querySelectorAll('#mList .mi').forEach(b => { b.onfocus = b.onmouseenter = () => { $('mInfo').textContent = b.dataset.i; }; b.onclick = () => { sfx('ok'); const g = b.dataset.go; if (GO[g]) GO[g](); else worldScreen(g); }; });
  $('mInfo').textContent = $('mList').firstElementChild.dataset.i; $('helpBack').onclick = () => toMenu();

  /* ---------- Einstellungen ---------- */
  const OPT = { oSound: 'sound', oMusic: 'music', oVoice: 'voice', oSubs: 'subs', oAuto: 'auto', oVib: 'vib', oTT: 'tt' };
  for (const id in OPT) { const el = $(id); el.checked = !!SET[OPT[id]]; el.onchange = () => { SET[OPT[id]] = el.checked; saveSet(); S.setVol('sfx', SET.sound ? .8 : 0); VO.on = SET.voice; if (id === 'oMusic') S.music(SET.music); }; }
  VO.mode = SET.vmode || 'm';
  seg($('oVoiceMode'), [{ v: 'm', n: '🧔 Männlich (tief)' }, { v: 'w', n: '👩 Weiblich' }, { v: 'f', n: '🎭 Je Figur' }], SET.vmode || 'm', v => { SET.vmode = v; saveSet(); VO.mode = v; VO.char(charOf(SET.char), true); });
  const gfx = () => V.quality(SET.gfx === 'hoch' ? 2 : SET.gfx === 'schnell' ? 0 : /[?&]lowfx/.test(location.search) ? 0 : 2);
  seg($('oGfx'), [{ v: 'auto', n: '⚙️ Automatisch' }, { v: 'hoch', n: '✨ Schön' }, { v: 'schnell', n: '⚡ Schnell' }], SET.gfx, v => { SET.gfx = v; saveSet(); gfx(); });
  $('oName').value = SET.name; $('oName').onchange = () => { SET.name = $('oName').value.trim().slice(0, 14); saveSet(); };
  $('optX').onclick = () => closeOv('ovOpts');

  /* ---------- Figuren und Spuren ---------- */
  let chSel = SET.char; const TRAIL = [['', 'Keine', 0, '🚫'], ['funken', 'Funken', 50, '✨'], ['herzen', 'Herzen', 120, '💖'], ['regenbogen', 'Regenbogen', 200, '🌈'], ['spaghetti', 'Spaghetti', 300, '🍝'], ['sterne', 'Sterne', 400, '🌟'], ['neon', 'Neon', 600, '🪩']];
  const lockTxt = c => c.world !== undefined ? `Schaffe das Finale in ${C.WORLDS[c.world].name}` : `Finde ${c.need} goldene Gehirne (du hast ${brains()})`;
  function selChar(id) { chSel = id; const c = charOf(id), ok = isOpen(c); $('charGrid').querySelectorAll('.ccard').forEach(x => x.classList.toggle('on', x.dataset.c === id)); V.menuStage(id); V.menuLock(!ok); $('chOk').disabled = !ok; $('chInfo').textContent = ok ? '„' + c.say[0] + '“' : '🔒 ' + lockTxt(c); }
  function charScreen() {
    scr('sChars'); $('charGrid').innerHTML = CH.LIST.map(c => `<button class="ccard nav${isOpen(c) ? '' : ' lock'}" data-c="${c.id}" style="--cc:${c.color}"><img alt="" data-src="${c.id}"><b>${isOpen(c) ? esc(c.name) : '🔒 ' + (c.world !== undefined ? C.WORLDS[c.world].icon : c.need + ' 🧠')}</b></button>`).join('');
    const imgs = Array.from($('charGrid').querySelectorAll('img')); let k = 0; const next = () => { if (cur !== 'sChars' || k >= imgs.length) return; imgs[k].src = V.thumb(imgs[k].dataset.src); k++; requestAnimationFrame(next); }; requestAnimationFrame(next);
    // Controller/Tastatur: markierte Figur mit A/Enter gleich übernehmen (wie an der Konsole)
    $('charGrid').querySelectorAll('.ccard').forEach(b => { b.onclick = () => { if (document.body.classList.contains('kbd') && document.activeElement === b && chSel === b.dataset.c && !$('chOk').disabled) { $('chOk').click(); return; } selChar(b.dataset.c); if (isOpen(charOf(chSel))) VO.char(charOf(chSel), true); sfx('nav'); }; b.onfocus = () => { if (!coarse()) selChar(b.dataset.c); }; });
    selChar(SET.char); trailDraw();
  }
  function trailDraw() { $('chPurse').textContent = '🪙 ' + purse(); $('trails').innerHTML = TRAIL.map(([id, n, p, e]) => { const own = !p || ST.trails.includes(id); return `<button class="sg nav${SET.trail === id ? ' on' : ''}" data-t="${id}">${e} ${n}${own ? '' : ' · 🪙 ' + p}</button>`; }).join(''); $('trails').querySelectorAll('.sg').forEach(b => b.onclick = () => { const t = TRAIL.find(x => x[0] === b.dataset.t); if (t[2] && !ST.trails.includes(t[0])) { if (purse() < t[2]) { sfx('wrong'); toast(`Dir fehlen noch ${t[2] - purse()} Münzen`); return; } ST.spent += t[2]; ST.trails.push(t[0]); saveSt(); sfx('goal'); toast('🎉 Spur gekauft: ' + t[1]); } SET.trail = t[0]; saveSet(); sfx('ok'); const f = b.dataset.t; trailDraw(); const nb = $('trails').querySelector(`[data-t="${f}"]`); if (nb && document.body.classList.contains('kbd')) nb.focus(); }); }
  $('chBack').onclick = () => toMenu(); $('chSay').onclick = () => VO.char(charOf(chSel), true);
  $('chOk').onclick = () => { if (!isOpen(charOf(chSel))) return; SET.char = chSel; saveSet(); sfx('ok'); VO.char(charOf(chSel), true); toMenu(); };

  /* ---------- Freies Spiel: Welt, Strecke, Schwierigkeit ---------- */
  const SHAPEN = { quadrato: '⬛ Quadrat', anello: '⭕ Ring', croce: '✚ Kreuz', cuore: '❤️ Herz', rombo: '🔶 Raute' };
  const today = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const MODE = {
    obby: { t: '🏃 Obby', lock: 1, opt: ['Strecke', () => C.COURSES.map((c, i) => ({ v: i, n: `${['🥗', '🍝', '🏅'][i]} ${c.name}` })).concat([{ v: 7, n: '📅 Heute' }, { v: 9, n: '♾️ Endlos' }]), 'course'], go: (w, d) => startObby(w, d, { course: SET.course }), hint: { 0: '6 Abschnitte, 3 goldene Gehirne', 1: '8 Abschnitte, 3 goldene Gehirne', 2: '12 Abschnitte, 3 goldene Gehirne', 7: 'Jeden Tag eine neue Strecke, für alle gleich', 9: 'Drei Leben. Wie viele Checkpoints schaffst du?' } },
    race: { t: '🏁 Brainrot-Rennen', opt: ['Gegner', () => [3, 5, 7].map(n => ({ v: n, n: n + ' Gegner' })), 'bots'], go: (w, d) => startRace(w, d) },
    fuga: { t: '👹 Fuga: Re Polpettone jagt dich', go: (w, d) => startFuga(w, d) },
    lava: { t: '🔥 Pavimento Lava', opt: ['Form', () => C.SHAPES.map(s => ({ v: s, n: SHAPEN[s] })), 'shape'], go: w => startLava(w) },
    tower: { t: '🗼 Torre Infinita', go: w => startTower(w) }, giostra: { t: '🎠 Giostra Pazza', go: w => startGiostra(w) },
  };
  const bestKey = (w, d, c) => w + '-' + c + d;
  let wdMode = 'obby';
  function worldScreen(mode) {
    wdMode = mode; const M = MODE[mode]; $('wdT').textContent = M.t; scr('sWorld'); $('wdOptBox').hidden = !M.opt;
    const info = w => { if (mode === 'obby' && SET.course < 3) { const b = ST.best[bestKey(w, SET.diff, SET.course)], s = ST.stars[bestKey(w, SET.diff, SET.course)] || 0; return (b ? '⏱ ' + fmt(b) + ' ' : '') + '⭐'.repeat(s) + '☆'.repeat(3 - s) + ' · 🧠 ' + bits(ST.br[w + '-' + SET.course] || 0) + '/3'; } return C.WORLDS[w].kill; };
    const hint = () => { const h = M.hint && M.hint[SET.course]; $('diffHint').textContent = (h ? h + '. ' : '') + DIFFH[SET.diff]; };
    const draw = () => { const day = mode === 'obby' && SET.course === 7 ? today() % 8 : -1; $('worlds').innerHTML = C.WORLDS.map((w, i) => { const lock = (M.lock && i * 4 > ST.lv && day < 0) || (day >= 0 && i !== day); return `<button class="wcard nav w${i}${(day >= 0 ? day : SET.world) === i ? ' on' : ''}" data-w="${i}" ${lock ? 'disabled' : ''}><i>${w.icon}</i><b>${esc(w.name)}</b><small>${lock ? (day >= 0 ? 'heute nicht' : '🔒 Erst die Welt davor') : info(i)}</small></button>`; }).join('');
      $('worlds').querySelectorAll('.wcard').forEach(b => b.onclick = () => { SET.world = +b.dataset.w; saveSet(); sfx('nav'); draw(); if (document.body.classList.contains('kbd')) $('worlds').querySelector(`[data-w="${SET.world}"]`).focus(); }); hint(); };
    if (M.lock && SET.world * 4 > ST.lv) SET.world = 0;
    if (M.opt) { $('wdOptT').textContent = M.opt[0]; seg($('wdOpt'), M.opt[1](), SET[M.opt[2]], v => { SET[M.opt[2]] = v; saveSet(); draw(); }); }
    draw(); seg($('diffSeg'), Object.keys(DIFFN).map(v => ({ v, n: DIFFN[v] })), SET.diff, v => { SET.diff = v; saveSet(); draw(); });
  }
  $('wdBack').onclick = () => toMenu(); $('wdGo').onclick = () => { sfx('ok'); MODE[wdMode].go(SET.world, SET.diff); };

  /* ---------- Il Grande Viaggio: Weltkarte ---------- */
  const STORY = ['Re Polpettone hat die goldenen Gehirne geklaut und rollt aus der Küche davon. Hinterher!', 'Am Strand hat er seine Spur im Sand verwischt. Fast.', 'Er versteckt sich zwischen Eiskugel-Planeten.', 'Im Dschungel hat er die Bananen gegen dich aufgehetzt.', 'In der Disco tanzt er, als wäre nichts gewesen.', 'Im Eis friert ihm die Soße ein. Jetzt oder nie!', 'Er heizt den Vulkan mit Peperoncini an.', 'Die letzte Treppe: Oben im Himmel wartet die Krone.'];
  const SPEC = [{ m: 'race', n: 'Rennen', i: '🏁', g: 'Werde mindestens Zweiter von sechs.' }, { m: 'tower', n: 'Torre', i: '🗼', h: 25, g: 'Klettere 25 m hoch, bevor dich die Brause erwischt.' }, { m: 'lava', n: 'Pavimento', i: '🔥', g: 'Bleib 40 Sekunden auf den Fliesen oder als Letzter übrig.' }, { m: 'giostra', n: 'Giostra', i: '🎠', g: 'Bleib 40 Sekunden auf dem Karussell oder als Letzter übrig.' }, { m: 'race', n: 'Rennen', i: '🏁', g: 'Werde mindestens Zweiter von sechs.' }, { m: 'tower', n: 'Torre', i: '🗼', h: 40, g: 'Klettere 40 m hoch, bevor dich das Eiswasser erwischt.' }, { m: 'lava', n: 'Pavimento', i: '🔥', g: 'Bleib 40 Sekunden auf den Fliesen oder als Letzter übrig.' }, { m: 'scala', n: 'Scala', i: '😇', g: 'Erreiche zwei Himmelstore, bevor die Zeit abläuft.' }];
  const levelOf = l => { const w = l >> 2, n = l % 4; return n === 0 ? { w, n, m: 'obby', c: 0, name: 'Antipasto', i: '🥗', g: 'Lauf ins Ziel und sammle die drei goldenen Gehirne.' } : n === 1 ? { w, n, m: 'obby', c: 1, name: 'Primo Piatto', i: '🍝', g: 'Eine längere Strecke, wieder mit drei goldenen Gehirnen.' } : n === 2 ? Object.assign({ w, n, name: SPEC[w].n }, SPEC[w]) : { w, n, m: 'fuga', name: 'Finale', i: '👹', g: 'Re Polpettone rollt hinter dir her. Du hast fünf Herzen: Lauf!' }; };
  function mapScreen() {
    scr('sMap'); $('mapStat').innerHTML = `<span>⭐ ${starsAll()}/96</span><span>🧠 ${brains()}</span>`;
    $('mapBox').innerHTML = C.WORLDS.map((w, i) => { const lock = i * 4 > ST.lv; return `<section class="mw w${i}${lock ? ' lock' : ''}"><header><i>${w.icon}</i><div><b>${i + 1}. ${esc(w.name)}</b><small>${lock ? 'Noch verschlossen' : esc(STORY[i])}</small></div></header><div class="path">${[0, 1, 2, 3].map(n => { const l = i * 4 + n, L = levelOf(l), s = ST.ls[l] || 0, lk = l > ST.lv; return `<button class="node nav${l === ST.lv ? ' now' : ''}${s ? ' done' : ''}${n === 3 ? ' boss' : ''}" data-l="${l}" ${lk ? 'disabled' : ''}><i>${lk ? '🔒' : L.i}</i><b>${L.name}</b><small>${s ? '⭐'.repeat(s) + '☆'.repeat(3 - s) : lk ? '' : l === ST.lv ? 'Los!' : '☆☆☆'}</small></button>`; }).join('')}</div></section>`; }).join('');
    $('mapBox').querySelectorAll('.node').forEach(b => b.onclick = () => levelOpen(+b.dataset.l)); const now = $('mapBox').querySelector('.now') || $('mapBox').querySelector('.node'); setTimeout(() => { now.scrollIntoView({ block: 'center' }); if (document.body.classList.contains('kbd')) now.focus({ preventScroll: true }); }, 0);
  }
  $('mapBack').onclick = () => toMenu(); $('lvX').onclick = () => closeOv('ovLevel');
  function levelOpen(l) { const L = levelOf(l); sfx('nav'); $('lvT').textContent = `${L.i} ${C.WORLDS[L.w].name}: ${L.name}`; $('lvStory').textContent = L.n === 0 ? STORY[L.w] : ''; $('lvStory').hidden = L.n !== 0; $('lvGoal').textContent = '🎯 ' + L.g; seg($('lvDiff'), Object.keys(DIFFN).map(v => ({ v, n: DIFFN[v] })), SET.diff, v => { SET.diff = v; saveSet(); }); $('lvGo').onclick = () => { closeOv('ovLevel'); sfx('ok'); startLevel(l); }; openOv('ovLevel'); }
  function startLevel(l) { const L = levelOf(l), d = SET.diff, o = { level: l }; ({ obby: () => startObby(L.w, d, Object.assign(o, { course: L.c })), race: () => startRace(L.w, d, null, Object.assign(o, { bots: 5 })), tower: () => startTower(L.w, Object.assign(o, { goalH: L.h })), lava: () => startLava(L.w, o), giostra: () => startGiostra(L.w, o), fuga: () => startFuga(L.w, d, o), scala: () => startScala(Object.assign(o, { gate: 60 })) })[L.m](); }

  /* ---------- Spiel starten ---------- */
  let G = null; const BOT_NAMES = ['Lexi', 'Toni', 'Mira', 'Gigi', 'Pepe', 'Lola', 'Nino', 'Zita'];
  const themeOf = w => C.WORLDS[w].id, isEnd = m => m === 'lava' || m === 'giostra', isRun = m => m === 'obby' || m === 'race' || m === 'online' || m === 'fuga' || m === 'endless';
  function baseGame(mode, Wd, diff, world, opt) {
    endGame(); V.menuOff(); V.camReset(); V.clearActors(); if (Wd) V.buildWorld(Wd, themeOf(world));
    const me = Wd ? C.newPlayer(Wd) : { x: 0, y: 0, z: 0, yaw: 0, events: [], coins: 0, deaths: 0, got: new Set() }; const a = V.addActor(SET.char, SET.name || 'Du', '#ffd23a');
    G = { mode, W: Wd, D: C.DIFF[diff] || C.DIFF.normale, diff, world, opt: opt || {}, level: opt && opt.level, me, actor: a, bots: [], ghosts: new Map(), t: 0, count: 3.2, yaw: 0, pitch: .36, dist: innerHeight > innerWidth ? 9 : 7.8, camIdle: 9, paused: false, over: false, rng: C.rng((Math.random() * 1e9) | 0) };
    if (Wd) { const o = {}; Wd.objs.filter(x => x.type === 'brain').forEach((x, i) => { o[x.id] = i; }); G.brainIx = o; G.nBrain = Object.keys(o).length; }
    G.open0 = openIds(); scr('sGame'); LV.clear(); $('hRank').innerHTML = ''; $('scHud').hidden = true; $('hFx').innerHTML = ''; $('tpad').hidden = !(coarse() || A.touch); if (!$('tpad').dataset.ok) { BRTouch.build($('tpad'), TS, [['a', 'SPRUNG', 0, .88, '⤒'], ['w', 'KAMERA', -.29, -1.14, '🎥'], ['d', 'TURBO', -1.6, .5, '💨']]); $('tpad').dataset.ok = 1; }
    S.music(SET.music, mode === 'race' || isEnd(mode) || mode === 'fuga' ? 1.15 : 1, world); ST.games++; saveSt(); hud(); return G;
  }
  function addBot(i, skill, x, z) { const ids = CH.LIST.map(c => c.id).filter(id => id !== SET.char && id !== 'polpettone' && !G.bots.some(b => b.ch === id)); const ch = pick(ids), P = C.newPlayer(G.W), cp = G.W.cps[0]; P.x = x === undefined ? cp.x + ((i % 4) - 1.5) * 1.6 : x; P.z = z === undefined ? cp.z - 1.5 - Math.floor(i / 4) * 1.4 : z; P.y = cp.y + .05; const a = V.addActor(ch, BOT_NAMES[i % BOT_NAMES.length], '#8ad0ff'); G.bots.push({ P, a, ch, skill, name: BOT_NAMES[i % BOT_NAMES.length], r: C.rng(i * 99 + 7 + rnd()) }); }
  function startObby(world, diff, opt) {
    opt = opt || {}; const c = opt.course === undefined ? 1 : opt.course; if (c === 7) { const d = today(); world = d % 8; const Wd = C.obby(world, diff, { seed: d % 99991, stages: 8 }); baseGame('obby', Wd, diff, world, { course: 7 }); G.daily = d; return; }
    if (c === 9) { baseGame('endless', C.obby(world, diff, { seed: rnd(), stages: 30, endless: true }), diff, world, { course: 9 }); G.lives = 3; return; }
    baseGame('obby', C.obby(world, diff, { seed: C.COURSES[c].seed, stages: C.COURSES[c].stages, brains: true }), diff, world, opt); G.course = c;
  }
  function startRace(world, diff, net, opt) {
    const seed = net ? net.seed : rnd(), Wd = C.obby(world, diff, { seed, stages: net ? net.len || 4 : 4 }); baseGame(net ? 'online' : 'race', Wd, diff, world, opt);
    if (!net) for (let i = 0; i < ((opt && opt.bots) || SET.bots); i++) addBot(i, Math.max(0, Math.min(2, (diff === 'bambini' ? 0 : diff === 'normale' ? 1 : 2) + (i % 3 === 2 ? -1 : 0))));
    const cp = Wd.cps[0]; G.me.x = cp.x + (net ? (net.slot || 0) * .9 - 3 : 0); G.me.z = cp.z + (net ? -1.5 : 1.2); G.net = net || null;
  }
  function startFuga(world, diff, opt) { const lv = opt && opt.level !== undefined, Wd = C.obby(world, diff, { seed: lv ? 40 + world : rnd(), stages: 6 }); baseGame('fuga', Wd, diff, world, opt); G.lives = 5; G.ch = C.chaser(Wd, G.D); const a = V.addActor('polpettone', ''); G.pitch = .82; G.dist = innerHeight > innerWidth ? 13 : 11; a.b.group.parent.scale.setScalar(1.7); G.boss = { a, P: { x: 0, y: -50, z: -20, yaw: 0, vx: 0, vz: 6, ground: {}, groundY: -50 } }; }
  function arena(n, r0) { const top = G.W.objs.filter(o => o.kind === 'tile' && o.L === 0 && !(o.rr > 6)); for (let i = 0; i <= n; i++) { const a = i / (n + 1) * Math.PI * 2 + .6, x = Math.cos(a) * r0, z = Math.sin(a) * r0, t = top.reduce((p, q) => Math.hypot(p.x - x, p.z - z) < Math.hypot(q.x - x, q.z - z) ? p : q); top.splice(top.indexOf(t), 1); if (i) addBot(i - 1, i % 3, t.x, t.z); else { G.me.x = t.x; G.me.z = t.z; G.me.y = .05; } } G.out = []; G.dist = innerHeight > innerWidth ? 15 : 11.5; G.pitch = .72; }
  function startLava(world, opt) { world = world === undefined ? 0 : world; const sh = opt ? C.SHAPES[world % 5] : SET.shape, Wd = C.lavaFloor(10, 3, { shapes: [sh, pick(C.SHAPES), 'quadrato'], special: true, seed: rnd() }); Wd.tileTime = SET.diff === 'bambini' ? 1.5 : SET.diff === 'esperto' ? .9 : 1.15; baseGame('lava', Wd, SET.diff, world, opt); arena(5, 7); }
  function startGiostra(world, opt) { world = world === undefined ? 0 : world; baseGame('giostra', C.giostra(), SET.diff, world, opt); arena(5, 5); }
  function startTower(world, opt) { world = world === undefined ? 2 : world; const Wd = C.tower(rnd(), SET.diff); baseGame('tower', Wd, SET.diff, world, opt); G.sauce = -6; G.top = 0; G.dist = innerHeight > innerWidth ? 10 : 8.5; G.pitch = .5; }
  function endGame() { if (!G) return; if (G.sc) SV.stop(); LV.demo = false; LV.clear(); G = null; V.clearActors(); $('tpad').hidden = true; $('hSub').hidden = true; document.body.classList.remove('live'); VO.stop(); BRTouch.reset(); }

  /* ---------- Scala Paradiso ---------- */
  function scalaScreen() {
    scr('sScala'); const s = SET.sc, on = v => ({ v: v ? 1 : 0 }); seg($('scGate'), [50, 100, 250, 500, 1000].map(v => ({ v, n: String(v) })), s.gate, v => { s.gate = v; saveSet(); }); seg($('scHold'), [0, 5, 10, 20].map(v => ({ v, n: v + ' s' })), s.hold, v => { s.hold = v; saveSet(); }); seg($('scPow'), [{ v: .5, n: '½' }, { v: 1, n: 'Normal' }, { v: 2, n: 'Doppelt' }], s.power, v => { s.power = v; saveSet(); });
    seg($('scAuto'), [{ v: 1, n: 'Läuft von allein' }, { v: 0, n: 'Ich laufe selbst' }], on(s.auto).v, v => { s.auto = !!v; saveSet(); }); seg($('scDodge'), [{ v: 0, n: 'Trifft immer' }, { v: 1, n: 'Ich darf ausweichen' }], on(s.dodge).v, v => { s.dodge = !!v; saveSet(); }); $('scBest').textContent = `Rekord allein: Stufe ${ST.scala}`; scLink();
  }
  function scLink() { if (cur !== 'sScala') return; const ok = LV.linked(); $('scLink').textContent = ok ? '🟢 TikTok ist verbunden' : '⚪ TikTok noch nicht verbunden'; $('scLink').className = 'chip ' + (ok ? 'ok' : ''); setTimeout(scLink, 1500); }
  $('scBack').onclick = () => toMenu(); $('scSolo').onclick = () => { sfx('ok'); startScala({}); }; $('scLive').onclick = () => { sfx('ok'); startScala({ live: true }); }; $('scDemo').onclick = () => { sfx('ok'); startScala({ live: true, demo: true }); };
  $('scGifts').innerHTML = SC.ACTS.map(a => `<div class="${a.side > 0 ? 'good' : 'bad'}"><i>${a.icon}</i><span>${esc(a.label)}</span><small data-g="${a.id}"></small></div>`).join('');
  function startScala(opt) {
    opt = opt || {}; const live = !!opt.live, s = SET.sc; baseGame('scala', null, SET.diff, 7, opt); G.count = live ? 1.2 : 3.2;
    G.sc = SC.create({ live, gate: live ? s.gate : opt.gate || 100, holdT: live ? s.hold : 1.5, power: live ? s.power : 1, dodge: live ? s.dodge : true, auto: live && s.auto, time: { bambini: 110, normale: 80, esperto: 60 }[SET.diff], seed: rnd() });
    SV.start(G.actor); $('scHud').hidden = false; $('scLiveBox').hidden = !live; document.body.classList.toggle('live', live); LV.demo = !!opt.demo; if (live) $('tpad').hidden = $('tpad').hidden || (s.auto && !s.dodge);
  }
  function scalaStep(dt) {
    const g = G, st = g.sc, P = g.me, live = st.live; countdown(dt, live ? '😇 SU!' : '☁️ SALI!', 'scala');
    const inp = g.count > 0 || g.over ? { mx: 0, mz: 0, jump: false } : gameInput(dt); g.yaw = 0; if (g.count <= 0 && !g.over) { g.t += dt; if (live) LV.tick(dt, (a, u, n) => SC.act(st, a, u, n)); SC.step(st, { mx: inp.mx, my: inp.mz, jump: inp.jump, dash: inp.dash }, dt); } else st.events.length = 0;
    SV.sync(st, dt, P); V.trail(SET.trail, Object.assign({}, P, { vz: st.run * 8 }), dt); const bx = P.x, by = P.y, bz = P.z;
    for (const e of st.events) {
      if (e.t === 'act') { LV.alert(e.a.icon, e.user, e.a.label.replace(/ \(.*/, ''), e.n, e.a.side > 0, e.pf); if (Math.abs(e.a.steps) >= 25 || e.a.win) LV.rain(e.a.icon, 14, e.a.side > 0); if (e.a.buff) { sfx(e.a.side > 0 ? 'shield' : 'knock'); if (e.a.side < 0) VO.ann('scdown'); } }
      else if (e.t === 'go') { if (!e.d) continue; const up = e.d > 0, m = Math.abs(e.d); sfx(up ? (m > 20 ? 'boost' : 'jump2') : m > 20 ? 'cannon' : 'knock'); if (up) V.burst(bx, by + 1, bz, Math.min(50, 8 + m), null, 6, 8); else { V.shake(Math.min(.8, .15 + m / 60)); if (m >= 25) V.flash('#ff3a4a', .3); vib(30); } if (m >= 25) VO.ann(up ? 'scup' : 'scdown'); if (m > 2) big((up ? '+' : '−') + m, 800); }
      else if (e.t === 'hit') { V.burst(bx, by + 1, bz, 34, e.type === 'bombe' ? '#e8281a' : e.type === 'polpetta' ? '#8a4a26' : '#ffffff', 7, 7); V.shake(.5); }
      else if (e.t === 'block') { sfx('shield'); V.burst(bx, by + 1, bz, 30, '#ffe27a', 6, 6); big('😇 GESCHÜTZT!', 700); } else if (e.t === 'gate') { sfx('check'); big('🏆 HALTEN!', 900); } else if (e.t === 'tick') { if (e.left > 0) { big(String(e.left), 700); sfx('tick'); } }
      else if (e.t === 'win') { sfx('goal'); V.flash('#ffe27a', .55); V.burst(bx, by + 2, bz, 160, null, 12, 14); LV.rain('🏆', 18); big('🏆 SIEG ' + st.wins, 1500); VO.ann('win', true); if (live) { ST.wins++; saveSt(); } } else if (e.t === 'lost') { big('👹 −1 SIEG', 1200); VO.ann('lose', true); }
      else if (e.t === 'hole') { sfx('die'); VO.ann('die'); } else if (e.t === 'jump') sfx('jump'); else if (e.t === 'land') sfx('land'); else if (e.t === 'dash') { sfx('dash'); V.kick(8); } else if (e.t === 'pick') { sfx('coin'); if (e.type === 'coin') ST.coins++; V.burst(bx, by + 1, bz, 12, '#ffd23a', 3, 4); }
      else if (e.t === 'over') scalaOver();
    }
    if (g.level !== undefined && !g.over && st.wins >= 2) { g.over = true; const s = st.time > 60 ? 3 : st.time > 30 ? 2 : 1; setTimeout(() => finish(g, { ok: true, stars: s, html: row('⏱ Restzeit', fmt(st.time)) + row('🪜 Stufe', Math.floor(st.best)) }), 1500); }
    scalaHud();
  }
  function scalaOver() { const g = G, st = g.sc, h = Math.floor(st.best); g.over = true; const rec = h > ST.scala; if (rec) ST.scala = h; saveSt(); sfx('die'); big('⏱ ZEIT!'); setTimeout(() => finish(g, { ok: g.level === undefined, title: rec ? '🏆 Neuer Rekord!' : '☁️ Scala Paradiso', html: `<div class="bigNum">Stufe ${h}</div>` + row('🏆 Himmelstore', st.wins) + row('Rekord', 'Stufe ' + ST.scala) }), 1300); }
  function scalaHud() {
    const st = G.sc, s = Math.max(-999, Math.floor(st.s)); $('scStep').textContent = s; $('scWins').textContent = '🏆 ' + st.wins; const from = st.gate - st.gateN; $('scBar').style.width = Math.max(0, Math.min(100, (st.s - from) / st.gateN * 100)) + '%'; $('scNext').textContent = st.hold > 0 ? `Noch ${Math.max(0, Math.ceil(st.holdT - st.hold))} s halten` : `Tor bei ${st.gate}`;
    const B = st.buff; fxDraw([['😇', B.halo], ['☕', B.fast], ['🧀', B.cage], ['😵', B.dizzy]].filter(x => x[1] > 0)); if (!st.live) { $('hStage').textContent = '⏱ ' + fmt(st.time); return; }
    G.hT = (G.hT || 0) - 1; if (G.hT > 0) return; G.hT = 20; const [u, d] = st.team, p = u + d ? u / (u + d) * 100 : 50; $('scTeam').style.width = p + '%'; const L = (k, id) => { $(id).innerHTML = SC.top(st, k, 3).map(x => `<div>${LV.face(x.u, x, 'av mini')}<span>${esc(LV.clean(x.u).slice(0, 12))}</span><b>${x.v}</b></div>`).join(''); }; L('up', 'scUp'); L('down', 'scDown'); $('scState').textContent = LV.linked() ? '🔴 LIVE' : LV.demo ? '🧪 PROBELAUF' : '⚪ Wartet auf TikTok';
  }
  // Zuschauer-Aktion (tiktok.js): in der Scala die volle Wirkung, in den anderen Modi ein passender Streich oder eine Hilfe
  const TTP = {
    hoch: P => { P.coins++; ST.coins++; sfx('coin'); }, herz: P => { P.coins += 3; ST.coins += 3; sfx('coin'); }, ballon: P => { P.moon = 9; }, fluegel: P => { P.wings = 14; }, wolke: P => { P.wings = 20; P.shield = 1; }, ufo: () => nextCp(), tor: () => nextCp(), schild: P => { P.shield = 1; }, espresso: P => { P.boostT = 6; }, engel: P => { P.shield = 1; P.wings = 12; },
    runter: P => { if (P.ground) { P.vy = 6; P.ground = null; } }, bombe: P => push(P, 7, 6), eis: P => { P.icy = 8; }, handschuh: P => push(P, 11, 6), polpetta: P => { push(P, 8, 6); P.dizzy = 3; }, rutsche: P => { P.icy = 14; }, tornado: P => { P.vy = 17; P.ground = null; P.dizzy = 4; }, falltuer: P => { P.y -= 60; }, kaefig: () => { G.cage = 3; }, schwindel: P => { P.dizzy = 8; }, zurueck: P => { C.respawn(G.W, P); }, teufel: P => { P.coins = Math.max(0, P.coins - 10); },
  };
  function push(P, v, up) { P.vx = -Math.sin(P.yaw) * v; P.vz = -Math.cos(P.yaw) * v; P.vy = up; P.ground = null; }
  function nextCp() { const me = G.me; if (G.mode !== 'obby' && G.mode !== 'endless') { me.shield = 1; me.wings = 15; return; } const c = G.W.cps.find(x => x.n > me.cp); if (!c) return; me.cp = c.n; C.respawn(G.W, me); me.pi = undefined; V.camReset(); }
  function ttAct(id, user, n, pf) {
    const a = SC.BY[id]; if (!a || !G || G.paused || G.over || G.count > 0 || cur !== 'sGame') return false; if (G.sc) return SC.act(G.sc, id, user, n, pf); if (!SET.tt || G.net || G.me.dead > 0 || G.me.out || G.me.done || !TTP[id]) return false;
    if (a.side < 0 && G.me.shield) { G.me.shield = 0; sfx('shield'); LV.alert('🛡️', user, a.label.replace(/ \(.*/, '') + ' abgewehrt', n, true, pf); return true; }
    TTP[id](G.me); LV.alert(a.icon, user, a.label.replace(/.*\((.*)\).*/, '$1'), n, a.side > 0, pf); if (a.side < 0) { V.shake(.4); sfx('knock'); } else { sfx('item'); V.burst(G.me.x, G.me.y + 1, G.me.z, 26, null, 6, 7); } return true;
  }

  /* ---------- Eingaben ---------- */
  const A = { touch: false, keys: {}, drag: null, pad: null };
  const TS = { x: 0, y: 0, a: 0, w: 0, d: 0, cdx: 0, cdy: 0 };
  addEventListener('keydown', e => {
    A.keys[e.code] = true; if (e.code !== 'Tab') document.body.classList.add('kbd');
    if (e.code === 'Escape') { e.preventDefault(); back(); return; }
    if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter' && cur === 'sLobby') $('jGo').click(); return; }
    if (cur === 'sGame' && !overlays().length) { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); return; }
    if (cur === 'sTitle' && !overlays().length && !e.repeat) { e.preventDefault(); pressStart(); return; }
    if (cur === 'sQuiz' && /^Digit[1-4]$/.test(e.code)) { const b = $('qOpts').querySelectorAll('.qo')[+e.code.slice(5) - 1]; if (b) b.click(); return; }
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (d) { e.preventDefault(); moveFocus(d[0], d[1]); }
  });
  addEventListener('keyup', e => { A.keys[e.code] = false; });
  addEventListener('blur', () => { A.keys = {}; });
  addEventListener('pointerdown', e => { document.body.classList.remove('kbd'); if (e.pointerType === 'touch' && !A.touch) { A.touch = true; if (G) $('tpad').hidden = false; } }, true);
  const cv = $('cv');
  cv.addEventListener('pointerdown', e => { if (cur !== 'sGame' || e.pointerType === 'touch') return; A.drag = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
  cv.addEventListener('pointermove', e => { if (!A.drag || !G) return; G.yaw -= (e.clientX - A.drag.x) * .006; G.pitch = Math.max(.05, Math.min(1.2, G.pitch + (e.clientY - A.drag.y) * .004)); A.drag = { x: e.clientX, y: e.clientY }; G.camIdle = 0; });
  cv.addEventListener('pointerup', () => { A.drag = null; }); cv.addEventListener('wheel', e => { if (G) G.dist = Math.max(4, Math.min(18, G.dist + e.deltaY * .01)); }, { passive: true });
  function readPad() { let gp = null; try { gp = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).find(p => p && p.connected); } catch (e) { } return gp; }
  function gameInput(dt) {
    const k = A.keys; let ix = 0, iy = 0, jump = false, dash = false;
    if (k.KeyA || k.ArrowLeft) ix -= 1; if (k.KeyD || k.ArrowRight) ix += 1; if (k.KeyW || k.ArrowUp) iy += 1; if (k.KeyS || k.ArrowDown) iy -= 1; if (k.Space || k.KeyK) jump = true; if (k.ShiftLeft || k.ShiftRight || k.KeyJ) dash = true;
    if (k.KeyQ) { G.yaw += dt * 2.4; G.camIdle = 0; } if (k.KeyE) { G.yaw -= dt * 2.4; G.camIdle = 0; }
    if (TS.x || TS.y) { ix += TS.x; iy -= TS.y; } if (TS.a) jump = true; if (TS.d) dash = true; if (TS.cdx || TS.cdy) { G.yaw -= TS.cdx * .008; G.pitch = Math.max(.05, Math.min(1.2, G.pitch + TS.cdy * .005)); TS.cdx = TS.cdy = 0; G.camIdle = 0; }
    if (TS.w && !A.wPrev) { G.yaw = G.me.yaw; G.camIdle = 0; } A.wPrev = TS.w;
    const gp = readPad(); if (gp) { const ax = gp.axes || [], b = gp.buttons || [], pr = n => !!(b[n] && (b[n].pressed || b[n].value > .5)); const dz = v => Math.abs(v) > .18 ? v : 0; ix += dz(ax[0] || 0); iy -= dz(ax[1] || 0); if (pr(14)) ix -= 1; if (pr(15)) ix += 1; if (pr(12)) iy += 1; if (pr(13)) iy -= 1; if (pr(0)) jump = true; if (pr(2) || pr(7)) dash = true; const rx = dz(ax[2] || 0), ry = dz(ax[3] || 0); if (rx || ry) { G.yaw -= rx * dt * 2.6; G.pitch = Math.max(.05, Math.min(1.2, G.pitch + ry * dt * 1.5)); G.camIdle = 0; } if (pr(4)) { G.yaw += dt * 2.4; G.camIdle = 0; } if (pr(5)) { G.yaw -= dt * 2.4; G.camIdle = 0; } }
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    const sy = Math.sin(G.yaw), cy = Math.cos(G.yaw); return { mx: sy * iy - cy * ix, mz: cy * iy + sy * ix, jump, dash, l: Math.min(1, l), iy };
  }
  let padPrev = {}, padDir = null, padT = 0;
  function menuPad(dt) {
    const gp = readPad(); if (!gp) return; const b = gp.buttons || [], ax = gp.axes || [], pr = n => !!(b[n] && (b[n].pressed || b[n].value > .5));
    const now = { a: pr(0), b: pr(1), st: pr(9) }, edge = k => now[k] && !padPrev[k];
    if (cur === 'sGame' && !overlays().length) { if (edge('st')) pause(); padPrev = now; return; }
    let x = Math.abs(ax[0] || 0) > .5 ? Math.sign(ax[0]) : 0, z = Math.abs(ax[1] || 0) > .5 ? Math.sign(ax[1]) : 0; if (pr(14)) x = -1; if (pr(15)) x = 1; if (pr(12)) z = -1; if (pr(13)) z = 1;
    if (x || z || Object.values(now).some(Boolean)) document.body.classList.add('kbd');
    const key = x || z ? (Math.abs(x) >= Math.abs(z) ? x + ',0' : '0,' + z) : null;
    if (key && (key !== padDir || padT <= 0)) { const [dx, dy] = key.split(',').map(Number); moveFocus(dx, dy); padT = key !== padDir ? .3 : .12; } padDir = key; padT -= dt;
    if (edge('a')) { if (cur === 'sTitle' && !overlays().length) pressStart(); else { const a = document.activeElement; if (a && a !== document.body && a.click && !a.disabled) a.click(); else focusFirst(); } }
    if (edge('b')) back(); if (edge('st') && cur === 'sTitle') pressStart(); if (edge('st') && overlays().length && $('ovPause').hidden === false) resume();
    padPrev = now;
  }

  /* ---------- Spielschleife ---------- */
  function countdown(dt, go, ann) { const g = G; if (g.count <= 0) return; const c0 = Math.ceil(g.count); g.count -= dt; const c1 = Math.ceil(g.count); if (c0 !== c1) { if (c1 > 0) { big(String(c1)); sfx('tick'); } else { big(go); sfx('go'); VO.ann(ann, true); } } }
  function step(dt) {
    const g = G, me = g.me; if (g.sc) return scalaStep(dt);
    countdown(dt, { lava: '🔥 LAUF!', giostra: '🎠 SPRING!', fuga: '👹 RENN!' }[g.mode] || '🍝 VIA!', { lava: 'lava', tower: 'tower', giostra: 'giostra', fuga: 'fuga' }[g.mode] || 'start');
    const inp = g.count > 0 || g.over ? { mx: 0, mz: 0, jump: false, l: 0 } : gameInput(dt); if (g.cage > 0) { g.cage -= dt; inp.mx = inp.mz = 0; inp.jump = inp.dash = false; }
    C.worldStep(g.W, dt);
    if (!me.done && !me.out) C.step(g.W, me, inp, dt, g.D); else me.events.length = 0;
    if (g.count <= 0 && !g.over && !me.done) g.t += dt;
    if (g.mode === 'fuga') fugaRules(dt);
    events(me);
    // Computer-Figuren
    for (const b of g.bots) { if (b.P.done || b.P.out) continue; const bi = g.count > 0 ? { mx: 0, mz: 0, jump: false } : g.mode === 'lava' ? C.lavaBot(g.W, b.P, b.r) : g.mode === 'giostra' ? C.giostraBot(g.W, b.P, b.skill, b.r) : C.botInput(g.W, b.P, b.skill, b.r); C.step(g.W, b.P, bi, dt, g.D); if (b.P.events.includes('goal')) b.time = g.t; }
    // Modus-Regeln
    if (g.mode === 'obby') obbyRules(); else if (g.mode === 'endless') livesRules(); else if (g.mode === 'race' || g.mode === 'online') raceRules(); else if (isEnd(g.mode)) lastRules(dt); else if (g.mode === 'tower') towerRules(dt);
    // Kamera: dreht sich langsam hinter die Figur, wenn man nichts tut
    g.camIdle += dt; if (SET.auto && g.camIdle > 1.2 && inp.l > .3 && Math.abs(inp.iy) > .4 && !me.dead) { let d = me.yaw - g.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; if (inp.iy > 0) g.yaw += d * Math.min(1, dt * 1.2); }
    if (me.events.includes('respawn')) { g.yaw = me.yaw; }
    const foc = me.out ? (g.bots.map(b => b.P).find(P => !P.out) || me) : me; if (me.fly) V.kick(12); V.follow(foc.x, foc.y, foc.z, g.yaw, g.pitch, g.dist, dt);
    V.syncWorld(g.W, dt, me); V.syncActor(g.actor, me, dt); V.trail(SET.trail, me, dt); if (me.boostT > 0 || me.dash > 0) V.trail('funken', me, dt * 2); for (const b of g.bots) V.syncActor(b.a, b.P, dt);
    for (const [, gh] of g.ghosts) { gh.P.x += (gh.tx - gh.P.x) * Math.min(1, dt * 10); gh.P.y += (gh.ty - gh.P.y) * Math.min(1, dt * 10); gh.P.z += (gh.tz - gh.P.z) * Math.min(1, dt * 10); V.syncActor(gh.a, gh.P, dt); }
    const ch = V.npcNear(me.x, me.z); if (ch) VO.char(ch);
    // zwischendurch Brainrot-Rufe (eigene Figur oder Ansager), bei Stillstand ein Anstupser
    if (g.count <= 0 && !g.over) { g.shoutT = (g.shoutT === undefined ? 14 : g.shoutT) - dt; if (g.shoutT <= 0) { g.shoutT = 16 + Math.random() * 14; if (g.mode === 'fuga') VO.char(charOf('polpettone')); else if (Math.random() < .55) VO.ann('shout'); else VO.char(charOf(SET.char)); }
      g.idleT = inp.l > .1 || inp.jump ? 0 : (g.idleT || 0) + dt; if (g.idleT > 9 && !isEnd(g.mode)) { g.idleT = -20; VO.ann('idle'); } }
    hud();
    if (g.net) netTick(dt);
  }
  const ITEMN = { shield: '🛡️ SCHILD!', wings: '🪽 DOPPELSPRUNG!', magnet: '🧲 MAGNET!' }, KILLC = ['#e8331a', '#3ad8f0', '#7a4022', '#a8d83a', '#e03aff', '#8adcff', '#ff7a1a', '#dfe8ff'];
  function events(P) {
    const B = (n, c, s, u) => V.burst(P.x, P.y + 1, P.z, n, c, s, u);
    for (const e of P.events) {
      if (e === 'jump' || e === 'jump2' || e === 'tile') sfx(e); else if (e === 'land') { sfx('land'); V.burst(P.x, P.y + .1, P.z, 5, '#ffffff', 3, 1.5); } else if (e === 'bounce') { sfx('bounce'); vib(20); V.kick(6); B(20, '#ffd23a', 4, 6); }
      else if (e === 'coin') { sfx('coin'); ST.coins++; B(10, '#ffd23a', 3, 4); if (Math.random() < .12) VO.ann('coin'); }
      else if (e === 'dash') { sfx('dash'); V.kick(9); vib(12); } else if (e === 'boost') { sfx('boost'); V.kick(14); } else if (e === 'cannon') { sfx('cannon'); V.shake(.6); V.kick(18); vib(60); big('💥 BUMM!'); B(60, '#ff8a3a', 9, 9); } else if (e === 'tele') { sfx('tele'); V.flash('#8a5aff', .55); V.camReset(); B(40, '#3af0ff', 6, 6); } else if (e === 'bump') { sfx('bump'); V.shake(.3); vib(20); B(16, '#ff3a5a', 6, 5); }
      else if (e === 'item') { sfx('item'); big(ITEMN[P.lastItem] || '✨', 900); VO.ann('item'); B(30, '#8adcff', 6, 7); } else if (e === 'shield') { sfx('shield'); big('🛡️ GERETTET!', 800); B(40, '#3ac8ff', 7, 7); }
      else if (e === 'brain') { sfx('brain'); V.flash('#ff9ad0', .35); B(70, '#ff7ab0', 8, 9); let m = ST.br[G.world + '-' + G.course] || 0; for (const id in G.brainIx) if (P.got.has(+id)) m |= 1 << G.brainIx[id]; ST.br[G.world + '-' + G.course] = m; saveSt(); big('🧠 GEHIRN!'); VO.ann('brain', true); }
      else if (e === 'check') { sfx('check'); vib(40); big('🚩 CHECKPOINT!'); VO.ann('check'); B(50, null, 7, 9); }
      else if (e === 'die') { sfx('die'); vib([60, 40, 60]); VO.ann('die'); V.shake(.5); V.burst(P.x, P.y + .8, P.z, 44, KILLC[G.world], 6, 7); }
      else if (e === 'knock') { sfx('knock'); V.shake(.35); vib(30); }
      else if (e === 'goal') { sfx('goal'); V.flash('#ffe27a', .4); B(140, null, 10, 12); LV.rain(pick(['🍝', '🎉', '🍕', '⭐']), 16); }
    }
  }
  const row = (a, b, me) => `<div class="rsl${me ? ' me' : ''}"><span>${a}</span><b>${b}</b></div>`;
  function obbyRules() { const g = G, me = g.me; if (me.done && !g.over) { g.over = true; VO.ann('goal', true); setTimeout(() => obbyResult(g), 1600); } }
  function livesRules() { const g = G, me = g.me; if (g.over) return; if (me.done || me.deaths >= g.lives) { g.over = true; const n = me.cp, rec = n > ST.endless; if (rec) ST.endless = n; saveSt(); VO.ann(rec ? 'win' : 'lose', true); setTimeout(() => finish(g, { ok: true, title: rec ? '🏆 Neuer Rekord!' : '♾️ Endlos-Obby', html: `<div class="bigNum">🚩 ${n}</div>` + row('Checkpoints-Rekord', ST.endless) + row('⏱ Zeit', fmt(g.t)) }), 1500); } }
  function fugaRules(dt) {
    const g = G, me = g.me; if (g.count > 0) return; if (!g.over && !me.done && C.chaseTick(g.W, g.ch, me, progress(me), dt)) { big('👹 GESCHNAPPT!'); V.shake(.9); sfx('cannon'); }
    const p = C.chasePos(g.W, g.ch), B = g.boss.P; B.x = p.x; B.y = p.y; B.z = p.z; B.yaw = p.yaw; B.groundY = p.y; B.dead = me.done ? 1 : 0; V.syncActor(g.boss.a, B, dt); const gap = g.ch.gap; if (gap < 9 && !me.dead) { V.shake(dt * 2.4 * (1 - gap / 9)); g.gr = (g.gr || 0) - dt; if (g.gr <= 0) { g.gr = .55; sfx('land'); vib(15); } }
    if (g.over) return; if (me.done) { g.over = true; const lost = me.deaths, s = lost <= 1 ? 3 : lost <= 3 ? 2 : 1; ST.fuga++; VO.ann('win', true); saveSt(); setTimeout(() => finish(g, { ok: true, stars: s, title: g.level === 31 ? '👑 Du hast Re Polpettone besiegt!' : '🏃 Entkommen!', html: row('⏱ Zeit', fmt(g.t)) + row('❤️ Herzen übrig', g.lives - lost) + row('🪙 Münzen', me.coins) }), 1600); }
    else if (me.deaths >= g.lives) { g.over = true; VO.char(charOf('polpettone'), true); setTimeout(() => finish(g, { ok: false, title: '👹 Re Polpettone war schneller', html: row('Geschafft', Math.round(progress(me) / g.W.route.length * 100) + ' %') + '<p class="hint">Tipp: Der Turbo hilft über weite Lücken und bringt Abstand.</p>' }), 1500); }
  }
  // Fortschritt = nächster Wegpunkt der Route (für Platzierung und Balken)
  function progress(P) { const R = G.W.route; if (P.wi !== undefined && P !== G.me) return P.done ? R.length + 10 : P.wi; let b = P.pi || 0; for (let i = Math.max(0, b - 3); i < Math.min(R.length, b + 9); i++) if (Math.hypot(R[i].x - P.x, R[i].z - P.z) < Math.hypot(R[b].x - P.x, R[b].z - P.z)) b = i; P.pi = b; return P.done ? R.length + 10 : b; }
  function raceRules() {
    const g = G, me = g.me; if (me.done && !g.meTime) { g.meTime = g.t; if (g.net) netSend({ t: 'fin', time: g.t }); }
    const list = [{ n: SET.name || 'Du', p: progress(me), t: g.meTime, me: true, c: SET.char }].concat(g.bots.map(b => ({ n: b.name, p: progress(b.P), t: b.time, c: b.ch }))).concat(Array.from(g.ghosts.values()).map(gh => ({ n: gh.name, p: gh.done ? 1e6 - gh.time : gh.pi || 0, t: gh.time, c: gh.ch })));
    list.sort((a, b) => (a.t && b.t) ? a.t - b.t : a.t ? -1 : b.t ? 1 : b.p - a.p); g.rank = list;
    const h = list.map((x, i) => `<div class="${x.me ? 'me' : ''}"><b>${i + 1}.</b> ${esc(x.n)}${x.t ? ' ✔' : ''}</div>`).join(''); if (h !== g.rankH) $('hRank').innerHTML = g.rankH = h;
    const allBotsDone = g.bots.every(b => b.P.done) && Array.from(g.ghosts.values()).every(gh => gh.done || gh.left);
    if (!g.over && (me.done && (allBotsDone || g.t - g.meTime > (g.net ? 30 : 6)))) { g.over = true; const pl = list.findIndex(x => x.me) + 1; if (pl === 1) { ST.wins++; VO.ann('win', true); } else VO.ann('lose', true); saveSt(); setTimeout(() => raceResult(g, list), 1500); }
    if (me.done && !g.over && !g.net) { g.meWait = (g.meWait || 0) + 1 / 60; if (g.meWait > 6) { g.t = g.meTime + 7; } }
  }
  // Wer bleibt übrig? (Pavimento Lava und Giostra Pazza)
  function lastRules(dt) {
    const g = G; if (g.count > 0 || g.over) return; g.surv = (g.surv || 0) + dt; if (g.mode === 'lava') { g.rate = Math.max(.22, 1.1 - g.surv * .012); if (C.lavaTick(g.W, dt, g.rng, g.rate)) sfx('crack'); } else if (C.giostraTick(g.W, g.surv, dt, g.D)) sfx('crack');
    const all = [{ P: g.me, n: SET.name || 'Du', me: true }].concat(g.bots.map(b => ({ P: b.P, n: b.name }))); for (const x of all) { if (!x.P.out && x.P.deaths > 0) { x.P.out = true; x.P.hidden = true; x.P.dead = 99; g.out.push({ n: x.n, t: g.surv, me: x.me }); if (x.me) { big('💥 RAUS!'); VO.ann('die', true); sfx('die'); } } }
    const alive = all.filter(x => !x.P.out), h = all.map(x => `<div class="${x.me ? 'me' : ''}${x.P.out ? ' out' : ''}">${x.P.out ? '💀' : '🙂'} ${esc(x.n)}</div>`).join(''); if (h !== g.rankH) $('hRank').innerHTML = g.rankH = h;
    g.meDead = g.me.out ? (g.meDead || 0) + dt : 0;
    if (alive.length <= 1 || g.meDead > 5) { g.over = true; alive.sort(() => g.rng() - .5).forEach(x => g.out.push({ n: x.n, t: g.surv, me: x.me })); const mine = g.out.find(o => o.me), k = g.mode; if (mine && mine.t > (ST[k] || 0)) ST[k] = Math.round(mine.t); const win = !g.me.out; if (win) { ST.wins++; VO.ann('win', true); } else VO.ann('lose', true); saveSt(); setTimeout(() => lastResult(g), 1300); }
  }
  function towerRules(dt) {
    const g = G, me = g.me; if (g.count > 0 || g.over) return; g.top = Math.max(g.top, me.y); g.W.extend(g.top + 40); V.appendObjs(g.W);
    const sp = (SET.diff === 'bambini' ? .35 : SET.diff === 'esperto' ? .75 : .5) + g.t * .006; g.sauce += sp * dt; if (g.sauce < g.top - 14) g.sauce = g.top - 14; V.sauce(g.sauce, me.x, me.z);
    if (g.opt.goalH && g.top >= g.opt.goalH && me.ground) { g.over = true; sfx('goal'); V.burst(me.x, me.y + 1, me.z, 140, null, 10, 12); VO.ann('win', true); setTimeout(() => finish(g, { ok: true, stars: g.t < g.opt.goalH * 1.7 ? 3 : g.t < g.opt.goalH * 2.6 ? 2 : 1, title: '🗼 Oben angekommen!', html: `<div class="bigNum">${g.opt.goalH} m</div>` + row('⏱ Zeit', fmt(g.t)) }), 1400); return; }
    const hit = me.y < g.sauce - .3 && !me.dead; if (hit) { if (me.shield) { me.shield = 0; me.vy = 16; me.ground = null; g.sauce -= 4; events(Object.assign({}, me, { events: ['shield'] })); return; } events(Object.assign({}, me, { events: ['die'] })); me.hidden = true; }
    if (hit || me.dead > 0) { g.over = true; const h = Math.round(g.top), rec = h > ST.tower; if (rec) ST.tower = h; saveSt(); setTimeout(() => finish(g, { ok: g.opt.goalH === undefined, title: rec ? '🏆 Neuer Rekord!' : '🗼 Torre Infinita', html: `<div class="bigNum">${h} m</div>` + (g.opt.goalH ? row('Ziel', g.opt.goalH + ' m') : row('Rekord', ST.tower + ' m')) }), 1300); }
  }
  const fxDraw = L => { const h = L.map(([i, t]) => `<span class="chip">${i} ${Math.ceil(t)}</span>`).join(''); if (h !== G.fxH) $('hFx').innerHTML = G.fxH = h; };
  function hud() {
    const g = G; if (!g) return; const me = g.me, m = g.mode, set = (id, on, t) => { const e = $(id); if (e.hidden === on) e.hidden = !on; if (on && e.textContent !== t) e.textContent = t; };
    if (m === 'scala') { set('hStage', true, '☁️ Scala Paradiso'); $('hStage').hidden = !!g.opt.live; ['hTime', 'hCoins', 'hDeaths', 'hBrain', 'hLife'].forEach(i => set(i, false)); $('hProg').hidden = true; return; }
    $('hProg').hidden = isEnd(m); if (isRun(m)) { const tot = g.W.cps.length; set('hStage', true, m === 'endless' ? `🚩 ${me.cp}` : `🚩 ${me.done ? tot : g.W.cps.filter(c => c.n <= me.cp).length}/${tot}`); $('hProgBar').style.width = Math.min(100, progress(me) / Math.max(1, g.W.route.length - 1) * 100) + '%'; $('hBoss').hidden = m !== 'fuga'; if (g.ch) $('hBoss').style.left = Math.max(0, Math.min(98, g.ch.s / g.ch.len * 100)) + '%'; }
    else if (m === 'tower') { set('hStage', true, `🗼 ${Math.max(0, Math.round(g.top))}${g.opt.goalH ? '/' + g.opt.goalH : ''} m`); $('hProgBar').style.width = Math.min(100, g.top / (g.opt.goalH || Math.max(20, ST.tower)) * 100) + '%'; $('hBoss').hidden = true; } else { set('hStage', true, m === 'lava' ? '🔥 Pavimento Lava' : '🎠 Giostra Pazza'); $('hBoss').hidden = true; }
    set('hTime', true, '⏱ ' + fmt(isEnd(m) ? (g.surv || 0) : g.t)); set('hCoins', !isEnd(m), '🪙 ' + me.coins); set('hDeaths', m === 'obby' || m === 'race' || m === 'online', '💀 ' + me.deaths); set('hBrain', !!g.nBrain, '🧠 ' + (me.brains || 0) + '/' + g.nBrain); set('hLife', !!g.lives, '❤️'.repeat(Math.max(0, g.lives - me.deaths)) || '💔');
    fxDraw([['🛡️', me.shield ? 1 : 0], ['🪽', me.wings], ['🧲', me.magnet], ['🌙', me.moon], ['🧊', me.icy], ['😵', me.dizzy]].filter(x => x[1] > 0));
  }
  let bigT = 0; function big(t, ms) { const e = $('big'); e.textContent = t; e.hidden = false; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); clearTimeout(bigT); bigT = setTimeout(() => { e.hidden = true; }, ms || 1100); }

  /* ---------- Ergebnisse ---------- */
  function result(title, html, btns) { $('rsT').textContent = title; $('rsBody').innerHTML = html; $('rsBtns').innerHTML = btns.map(([id, t, , pri]) => `<button class="btn nav${pri ? ' pri big' : ''}" id="${id}">${t}</button>`).join(''); btns.forEach(([id, , f]) => { $(id).onclick = () => { sfx('ok'); f(); }; }); scr('sResult'); }
  // Gemeinsamer Abschluss: Sterne, Freischaltungen und bei Stationen der Weltkarte der nächste Schritt
  function finish(g, o) {
    if (G !== g) return; const before = openIds(), lvb = ST.lv, l = g.level, stars = o.stars || 0; if (l !== undefined && o.ok) { ST.ls[l] = Math.max(ST.ls[l] || 0, stars || 1); ST.lv = Math.max(ST.lv, l + 1); ST.coins += 10 * (stars || 1); } if (o.done) o.done(); saveSt();
    const news = CH.LIST.filter(c => isOpen(c) && !(g.open0 || before).includes(c.id)), wnew = ST.lv >> 2 > lvb >> 2 && ST.lv < 32 ? C.WORLDS[ST.lv >> 2] : null; endGame(); V.menuStage(news.length ? news[0].id : SET.char);
    const html = (stars ? `<div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : '') + (o.html || '') + (l !== undefined && o.ok ? row('Belohnung', `🪙 +${10 * (stars || 1)}`) : '') + (wnew ? `<p class="news">🔓 ${esc(wnew.name)} ist offen!</p>` : '') + news.map(c => `<p class="news"><img src="${V.thumb(c.id)}" alt="">Neue Figur: ${esc(c.name)}!</p>`).join('');
    const again = () => g.level !== undefined ? startLevel(l) : { obby: () => startObby(g.world, g.diff, g.opt), endless: () => startObby(g.world, g.diff, g.opt), race: () => startRace(g.world, g.diff), fuga: () => startFuga(g.world, g.diff), lava: () => startLava(g.world), tower: () => startTower(g.world), giostra: () => startGiostra(g.world), scala: () => startScala(g.opt) }[g.mode]();
    const b = l !== undefined ? [['rsMenu', '🗺️ Karte', () => { toMenu(); mapScreen(); }], ['rsAgain', '↻ Nochmal', again, !o.ok]].concat(o.ok ? [l < 31 ? ['rsNext', '▶ Weiter', () => { toMenu(); mapScreen(); levelOpen(l + 1); }, true] : ['rsNext', '👑 Finale feiern', () => toMenu(), true]] : []) : [['rsMenu', '☰ Menü', () => toMenu()], ['rsAgain', '↻ Nochmal', again, !o.next]].concat(o.next ? [o.next] : []);
    result(o.title || (o.ok ? '🏆 Geschafft!' : '😵 Nicht geschafft'), html, b); if (news.length) { sfx('goal'); VO.char(news[0], true); }
  }
  function obbyResult(g) {
    const me = g.me, w = g.world, all = g.W.coins, st = 1 + (me.deaths <= 3 ? 1 : 0) + (me.coins >= all * .6 ? 1 : 0); let nb = false, extra = '';
    if (g.daily) { const old = ST.daily.d === g.daily ? ST.daily.t : 0; nb = !old || g.t < old; if (nb) ST.daily = { d: g.daily, t: Math.round(g.t * 10) / 10 }; extra = row('📅 Heute am besten', fmt(ST.daily.t)); }
    else { const key = bestKey(w, g.diff, g.course); nb = !ST.best[key] || g.t < ST.best[key]; if (nb) ST.best[key] = Math.round(g.t * 10) / 10; ST.stars[key] = Math.max(ST.stars[key] || 0, st); extra = row('🧠 Goldene Gehirne', bits(ST.br[w + '-' + g.course] || 0) + ' / 3'); }
    const free = g.level === undefined && !g.daily, next = free && w < 7;
    finish(g, { ok: true, stars: st, html: row('⏱ Zeit', fmt(g.t) + (nb ? ' · 🆕 Bestzeit!' : '')) + row('🪙 Münzen', me.coins + ' / ' + all) + row('💀 Stürze', me.deaths) + extra, done: () => { if (free) ST.lv = Math.max(ST.lv, Math.min(28, (w + 1) * 4)); }, next: next ? ['rsNext', '▶ Nächste Welt', () => { SET.world = w + 1; saveSet(); startObby(w + 1, g.diff, g.opt); }, true] : null });
  }
  function raceResult(g, list) {
    if (G !== g) return; const pl = list.findIndex(x => x.me) + 1, pod = '<div class="podium">' + list.slice(0, 4).map((x, i) => `<div class="pd p${i + 1}${x.me ? ' me' : ''}"><img src="${V.thumb(x.c)}" alt=""><b>${esc(x.n)}</b><small>${x.t ? fmt(x.t) : '–'}</small><div class="blk">${i + 1}</div></div>`).join('') + '</div>', title = pl === 1 ? '🏆 Erster Platz!' : `🏁 Platz ${pl}`;
    if (g.net) { endGame(); V.menuStage(SET.char); return result(title, pod, [['rsMenu', '☰ Menü', () => toMenu()], ['rsLobby', '↻ Zur Lobby', () => lobbyBack(), true]]); }
    finish(g, { ok: g.level === undefined || pl <= 2, stars: g.level === undefined ? 0 : pl === 1 ? 3 : pl === 2 ? 2 : 0, title, html: pod });
  }
  function lastResult(g) {
    const order = g.out.slice().reverse(), mine = order.findIndex(o => o.me) + 1, t = (order[mine - 1] || {}).t || 0, lv = g.level !== undefined, ok = !lv || mine === 1 || t >= 40;
    finish(g, { ok, stars: !lv || !ok ? 0 : mine === 1 ? 3 : t >= 60 ? 2 : 1, title: mine === 1 ? '🏆 Du bleibst stehen!' : `${g.mode === 'lava' ? '🔥' : '🎠'} Platz ${mine}`, html: order.map((o, i) => row(`${i + 1}. ${esc(o.n)}`, fmt(o.t), o.me)).join('') + `<p class="hint">Rekord: ${fmt(ST[g.mode] || 0)}</p>` });
  }

  /* ---------- Pause ---------- */
  function pause() { if (!G || G.paused || G.over) return; G.paused = true; openOv('ovPause'); $('paCp').hidden = !isRun(G.mode) || G.mode === 'fuga'; }
  function resume() { if (!G) return; closeOv('ovPause'); G.paused = false; }
  $('bPause').onclick = () => pause(); $('paGo').onclick = () => resume(); $('paOpt').onclick = () => openOv('ovOpts');
  $('paCp').onclick = () => { if (G) { C.respawn(G.W, G.me); G.yaw = G.me.yaw; } resume(); };
  $('paQuit').onclick = () => { const net = G && G.net, lv = G && G.level; document.querySelectorAll('.ov').forEach(o => { o.hidden = true; }); if (net) { endGame(); lobbyBack(); } else { toMenu(); if (lv !== undefined) mapScreen(); } };

  /* ---------- Chi lo dice? (Ratespiel) ---------- */
  let Q = null;
  function quizStart() { endGame(); V.menuStage(SET.char); Q = { n: 0, score: 0, streak: 0 }; scr('sQuiz'); quizNext(); }
  function quizNext() {
    if (!Q) return; if (Q.n >= 10) return quizEnd(); Q.n++; const ids = CH.LIST.map(c => c.id), right = pick(ids), opts = [right]; while (opts.length < 4) { const x = pick(ids); if (!opts.includes(x)) opts.push(x); } opts.sort(() => Math.random() - .5);
    const c = charOf(right), sil = Q.n % 3 === 0; Q.cur = { right, line: pick(c.say), opts, done: false, shown: false, sil };
    $('qNum').textContent = `Frage ${Q.n}/10`; $('qScore').textContent = `⭐ ${Q.score}`; $('qText').innerHTML = sil ? `<img class="sil" src="${V.thumb(right)}" alt="Schatten einer Figur">Wer steckt im Schatten?` : '🔊 Hör gut zu …'; $('qText').classList.remove('shown');
    $('qOpts').innerHTML = opts.map((id, i) => `<button class="qo nav" data-c="${id}"><img src="${V.thumb(id)}" alt=""><b>${i + 1}. ${esc(charOf(id).name)}</b></button>`).join('');
    $('qOpts').querySelectorAll('.qo').forEach(b => b.onclick = () => quizAnswer(b));
    if (sil) { VO.ann('sil', true); $('qOpts').querySelectorAll('img').forEach(i => i.remove()); } else setTimeout(() => { if (Q && Q.cur) VO.say(Q.cur.line, c.pitch, 1, true); if (!VO.available || !SET.voice) quizShow(); }, 350); focusFirst();
  }
  function quizShow() { if (!Q || !Q.cur) return; $('qText').textContent = '„' + Q.cur.line + '“'; $('qText').classList.add('shown'); Q.cur.shown = true; }
  function quizAnswer(b) {
    const q = Q && Q.cur; if (!q || q.done) return; q.done = true; const ok = b.dataset.c === q.right; quizShow();
    $('qOpts').querySelectorAll('.qo').forEach(x => { x.classList.toggle('right', x.dataset.c === q.right); if (x === b && !ok) x.classList.add('wrong'); x.disabled = true; });
    if (ok) { Q.streak++; Q.score += 10 + (q.shown ? 0 : 5) + Math.min(5, Q.streak - 1) * 2; sfx('right'); VO.ann('right', true); } else { Q.streak = 0; sfx('wrong'); VO.ann('wrong', true); }
    $('qScore').textContent = `⭐ ${Q.score}`; setTimeout(quizNext, 1900);
  }
  function quizEnd(abort) { if (!Q) return toMenu(); const s = Q.score; Q = null; VO.stop(); if (abort) return toMenu(); if (s > ST.quiz) ST.quiz = s; saveSt(); result(s >= 120 ? '🏆 Brainrot-Experte!' : '🎤 Chi lo dice?', `<div class="bigNum">⭐ ${s}</div><p class="hint">Rekord: ${ST.quiz}</p>`, [['rsMenu', '☰ Menü'], ['rsAgain', '↻ Nochmal', true]]); $('rsMenu').onclick = () => toMenu(); $('rsAgain').onclick = () => quizStart(); }
  $('qBack').onclick = () => quizEnd(true); $('qReplay').onclick = () => { if (Q && Q.cur) VO.say(Q.cur.line, charOf(Q.cur.right).pitch, 1, true); }; $('qShow').onclick = () => quizShow();

  /* ---------- Online (PeerJS-kompatibel über ../cloud/fire-peer.js) ---------- */
  function mkNet(cb) {
    const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PRE = 'brainrot-';
    const N = { role: '', code: '', peer: null, conns: new Map() }; const libs = {};
    const load = (src, ok) => libs[src] || (libs[src] = new Promise((res, rej) => { if (ok()) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete libs[src]; rej(new Error('lib')); }; document.head.appendChild(s); }));
    N.loadPeer = () => load('../vendor/peerjs-1.5.4.min.js', () => !!window.Peer); N.loadQR = () => load('../vendor/qrcode-generator-1.4.4.js', () => !!window.qrcode);
    N.norm = s => Array.from(String(s || '').toUpperCase()).filter(c => ALPHA.includes(c)).join('').slice(0, 4);
    N.link = () => { const u = location.href.split('#')[0].split('?')[0] + '?join=' + N.code; return window.EasyGamesLink ? EasyGamesLink.share(u) : u; };
    const mkCode = () => { let c = ''; for (let i = 0; i < 4; i++) c += ALPHA[(Math.random() * ALPHA.length) | 0]; return c; };
    function reg(conn, onOpen) { conn.on('open', () => { N.conns.set(conn.peer, conn); if (onOpen) onOpen(); }); conn.on('data', d => { if (d && typeof d === 'object') cb.onMsg(conn.peer, d); }); const gone = () => { if (N.conns.get(conn.peer) !== conn) return; N.conns.delete(conn.peer); cb.onLeave(conn.peer); }; conn.on('close', gone); conn.on('error', gone); }
    N.host = async function () { N.close(); await N.loadPeer(); for (let k = 0; k < 6 && !N.peer; k++) { const code = mkCode(); const ok = await new Promise(res => { const p = new Peer(PRE + code); let done = false; p.on('open', () => { done = true; N.peer = p; N.code = code; N.role = 'host'; res(true); }); p.on('error', e => { if (!done) { done = true; try { p.destroy(); } catch (x) { } res(e && e.type === 'unavailable-id' ? false : 'err'); } }); }); if (ok === 'err') throw new Error('broker'); } if (!N.peer) throw new Error('code'); N.peer.on('connection', c => reg(c)); N.peer.on('disconnected', () => { try { N.peer.reconnect(); } catch (e) { } }); return N.code; };
    N.join = async function (code) { code = N.norm(code); if (code.length !== 4) throw new Error('code'); N.close(); await N.loadPeer(); await new Promise((res, rej) => { const p = new Peer(); let done = false; const fail = m => { if (done) return; done = true; try { p.destroy(); } catch (x) { } rej(new Error(m)); }; setTimeout(() => fail('timeout'), 14000); p.on('error', e => { if (!done) fail(e && e.type === 'peer-unavailable' ? 'nocode' : 'broker'); }); p.on('open', () => { N.peer = p; N.role = 'guest'; N.code = code; reg(p.connect(PRE + code, { reliable: true }), () => { if (done) return; done = true; res(); }); }); }); };
    N.sendTo = (id, d) => { const c = N.conns.get(id); if (c && c.open) { try { c.send(d); } catch (e) { } } };
    N.send = d => { for (const [, c] of N.conns) if (c.open) { try { c.send(d); } catch (e) { } } };
    N.close = () => { for (const [, c] of N.conns) { try { c.close(); } catch (e) { } } N.conns.clear(); if (N.peer) { try { N.peer.destroy(); } catch (e) { } } N.peer = null; N.role = ''; N.code = ''; };
    return N;
  }
  const netErr = e => ({ nocode: 'Dieses Rennen gibt es nicht (mehr). Stimmt der Code?', timeout: 'Keine Verbindung – bitte nochmal versuchen.', code: 'Bitte den 4-stelligen Code eingeben.' }[e && e.message] || 'Online ist gerade nicht erreichbar. Prüfe das Internet und versuche es nochmal.');
  let NET = null; const L = { players: [], world: 0, diff: 'normale', len: 4, cid: '' };
  try { L.cid = localStorage.getItem(P_ + 'cid') || ''; } catch (e) { } if (!/^[a-z0-9]{8,16}$/.test(L.cid)) { L.cid = Math.random().toString(36).slice(2, 12).padEnd(8, '0'); try { localStorage.setItem(P_ + 'cid', L.cid); } catch (e) { } }
  function netClose() { if (NET) NET.close(); NET = null; L.players = []; }
  const netSend = m => { if (!NET) return; if (NET.role === 'host') NET.send(m); else NET.send(m); };
  $('onX').onclick = () => closeOv('ovOnline'); $('onHost').onclick = () => { closeOv('ovOnline'); hostLobby(); }; $('onJoin').onclick = () => { closeOv('ovOnline'); joinScreen(''); };
  function lobbyDraw() {
    const list = L.players; const html = list.map(p => `<div class="seat"><img src="${V.thumb(p.ch)}" alt=""><b>${esc(p.name)}</b>${p.host ? '<small>🏠</small>' : ''}</div>`).join('');
    $('lobbyList').innerHTML = html; $('joinList').innerHTML = html; $('lbGo').disabled = list.length < 2;
  }
  function hostLobby() {
    netClose(); scr('sLobby'); $('lbHost').hidden = false; $('lbJoin').hidden = true; $('code').textContent = '····'; $('url').textContent = ''; $('qr').textContent = '…'; $('lobbyMsg').textContent = 'Das Rennen wird vorbereitet …';
    L.players = [{ id: 'host', name: SET.name || 'Gastgeber', ch: SET.char, host: true }]; lobbyDraw();
    seg($('lbWorld'), C.WORLDS.map((w, i) => ({ v: i, n: w.icon + ' ' + w.name })), L.world, v => { L.world = v; }); seg($('lbDiff'), Object.keys(DIFFN).map(v => ({ v, n: DIFFN[v] })), L.diff, v => { L.diff = v; }); seg($('lbLen'), [{ v: 4, n: 'Kurz' }, { v: 7, n: 'Mittel' }, { v: 11, n: 'Lang' }], L.len, v => { L.len = v; });
    NET = mkNet({ onMsg: hostMsg, onLeave: id => { const p = L.players.find(x => x.id === id); if (!p) return; if (G && G.ghosts.has(id)) { const gh = G.ghosts.get(id); gh.left = true; V.removeActor(gh.a); G.ghosts.delete(id); } L.players = L.players.filter(x => x !== p); lobbyDraw(); NET.send({ t: 'lob', players: L.players }); toast('📴 ' + p.name + ' ist weg'); } });
    NET.host().then(async code => { $('code').textContent = code; $('url').textContent = NET.link(); $('lobbyMsg').textContent = 'Freunde: Kamera auf den QR-Code oder den Code eingeben.'; try { await NET.loadQR(); const q = qrcode(0, 'M'); q.addData(NET.link()); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) { $('qr').textContent = code; } }).catch(e => { $('lobbyMsg').textContent = netErr(e); });
  }
  function hostMsg(id, m) {
    if (m.t === 'hi') { if (G) return NET.sendTo(id, { t: 'full', msg: 'Das Rennen läuft schon – gleich geht es weiter.' }); if (L.players.length >= 8) return NET.sendTo(id, { t: 'full', msg: 'Das Rennen ist voll (8 Spieler).' }); L.players.push({ id, name: String(m.name || 'Gast').slice(0, 14), ch: CH.byId(m.ch).id }); lobbyDraw(); NET.send({ t: 'lob', players: L.players }); toast('🌐 ' + m.name + ' ist dabei!'); sfx('ok'); return; }
    if (m.t === 'pos' || m.t === 'fin') { ghostMsg(id, m); NET.send(Object.assign({}, m, { id })); }
  }
  $('lbCopy').onclick = () => { if (!NET || !NET.code) return; const u = NET.link(); try { navigator.clipboard.writeText(u).then(() => toast('🔗 Link kopiert')); } catch (e) { toast(u); } };
  $('lbBack').onclick = () => { netClose(); toMenu(); };
  $('lbGo').onclick = () => { if (!NET || L.players.length < 2) return; const seed = (Math.random() * 1e6) | 0; L.players.forEach((p, i) => { p.slot = i; }); NET.send({ t: 'start', world: L.world, diff: L.diff, len: L.len, seed, players: L.players }); netStart({ world: L.world, diff: L.diff, len: L.len, seed, players: L.players }, 'host'); };
  function joinScreen(code) { netClose(); scr('sLobby'); $('lbHost').hidden = true; $('lbJoin').hidden = false; $('jName').value = SET.name || ''; $('jCode').value = code || ''; $('jMsg').textContent = 'Gib den Code deines Freundes ein.'; $('joinList').innerHTML = ''; }
  $('jBack').onclick = () => { netClose(); toMenu(); };
  $('jGo').onclick = async () => {
    const code = $('jCode').value.trim(), name = $('jName').value.trim().slice(0, 14) || 'Gast'; SET.name = name; saveSet(); $('jMsg').textContent = 'Verbinde …'; $('jGo').disabled = true; S.ctx();
    NET = mkNet({ onMsg: guestMsg, onLeave: () => { toast('📴 Verbindung zum Gastgeber verloren'); if (G) { endGame(); } toMenu(); } });
    try { await NET.join(code); NET.send({ t: 'hi', name, ch: SET.char, cid: L.cid }); $('jMsg').textContent = '✅ Verbunden! Warte auf den Start …'; } catch (e) { $('jMsg').textContent = netErr(e); }
    $('jGo').disabled = false;
  };
  function guestMsg(id, m) {
    if (m.t === 'full') { $('jMsg').textContent = m.msg; return; }
    if (m.t === 'lob') { L.players = m.players; lobbyDraw(); return; }
    if (m.t === 'start') { netStart(m, 'guest'); return; }
    if ((m.t === 'pos' || m.t === 'fin') && m.id) { if (m.id === NET.myId) return; ghostMsg(m.id, m); }
    if (m.t === 'lobby') { if (G) endGame(); scr('sLobby'); }
  }
  function netStart(m, role) {
    const myId = role === 'host' ? 'host' : (NET.peer && NET.peer.id); NET.myId = myId; const me = m.players.find(p => p.id === myId) || {};
    startRace(m.world, m.diff, { seed: m.seed, len: m.len, slot: me.slot || 0 });
    for (const p of m.players) { if (p.id === myId) continue; const a = V.addActor(p.ch, p.name, '#8affc8', true), P = C.newPlayer(G.W); G.ghosts.set(p.id, { a, P, name: p.name, ch: p.ch, tx: P.x, ty: P.y, tz: P.z, done: false }); }
    G.sendT = 0;
  }
  function ghostMsg(id, m) {
    if (!G || !G.ghosts) return; const gh = G.ghosts.get(id); if (!gh) return;
    if (m.t === 'pos') { gh.tx = m.x; gh.ty = m.y; gh.tz = m.z; gh.P.yaw = m.yaw; gh.P.vx = m.vx; gh.P.vz = m.vz; gh.P.ground = m.g ? {} : null; gh.P.air = m.g ? 0 : 1; gh.P.dead = m.d ? 1 : 0; gh.pi = m.pi; gh.P.groundY = m.gy; }
    if (m.t === 'fin') { gh.done = true; gh.time = m.time; toast('🏁 ' + gh.name + ' ist im Ziel!'); }
  }
  function netTick(dt) { G.sendT -= dt; if (G.sendT > 0) return; G.sendT = .08; const P = G.me; const m = { t: 'pos', x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), yaw: +P.yaw.toFixed(2), vx: +P.vx.toFixed(1), vz: +P.vz.toFixed(1), g: P.ground ? 1 : 0, d: P.dead > 0 ? 1 : 0, pi: progress(P), gy: +(P.groundY || 0).toFixed(2) }; if (NET.role === 'host') NET.send(Object.assign(m, { id: 'host' })); else NET.send(m); }
  function lobbyBack() { if (NET && NET.role === 'host') { NET.send({ t: 'lobby' }); scr('sLobby'); $('lbHost').hidden = false; $('lbJoin').hidden = true; lobbyDraw(); } else if (NET) { scr('sLobby'); $('lbHost').hidden = true; $('lbJoin').hidden = false; $('jMsg').textContent = 'Warte auf das nächste Rennen …'; } else toMenu(); }

  /* ---------- Hauptschleife ---------- */
  let last = performance.now(), titleT = 0, slow = 0, fast = 0;
  function frame(now) {
    const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now;
    // automatische Qualität: dauerhaft unter ~25 Bildern/s → einfacher rendern
    if (G && !G.paused && raw < 1) { if (raw > .04) { slow += raw; fast = 0; } else { fast += raw; if (fast > 3) slow = 0; } if (SET.gfx === 'auto' && slow > 2.5 && V.quality() > 0) { V.quality(V.quality() - 1); slow = 0; } }
    try {
      menuPad(dt);
      if (G && !G.paused) { const n = dt > .025 ? 2 : 1; for (let i = 0; i < n; i++) step(dt / n); V.render(dt); }
      else if (G) V.render(0);
      else { V.menuFrame(dt, cur === 'sChars' ? .9 : .5, cur === 'sMenu' && innerWidth > 800 ? -1.6 : 0, innerHeight > innerWidth ? (cur === 'sMenu' || cur === 'sTitle' ? 1.5 : 0) : cur === 'sTitle' ? .75 : 0); V.render(dt); }
      if (cur === 'sTitle') { titleT += dt; if (titleT > 6) { titleT = 0; const c = pick(CH.LIST.filter(isOpen)); V.menuStage(c.id); } }
    } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', () => V.resize(innerWidth, innerHeight));
  addEventListener('gamepadconnected', () => { toast('🎮 Controller verbunden'); $('pressTxt').textContent = 'Drücke A'; });
  function pressStart() { S.ctx(); sfx('ok'); toMenu(); VO.char(charOf(SET.char)); }
  $('bPress').onclick = pressStart; $('sTitle').addEventListener('click', e => { if (e.target.closest('a') || e.target.closest('#bPress')) return; if (cur === 'sTitle') pressStart(); });
  const TIPS = ['Spaghetti werden gekocht …', 'Pinguine putzen ihre Gabeln …', 'Die Himmelstreppe wird gewischt …', 'Re Polpettone rollt sich warm …'];
  const bar = p => { $('loadBar').style.width = Math.round(p * 100) + '%'; $('loadTip').textContent = TIPS[Math.min(TIPS.length - 1, Math.floor(p * TIPS.length))]; };
  (async function boot() {
    const t0 = performance.now(); bar(.15); await new Promise(r => setTimeout(r, 30));
    try { V.init($('cv')); V.resize(innerWidth, innerHeight); gfx(); bar(.5); await new Promise(r => setTimeout(r, 30)); V.menuStage(SET.char); } catch (e) { console.error(e); toast('3D wird von diesem Gerät nicht unterstützt'); }
    bar(.85); requestAnimationFrame(frame);
    await new Promise(r => setTimeout(r, Math.max(0, 900 - (performance.now() - t0)))); bar(1);
    $('sLoad').classList.add('out'); setTimeout(() => { $('sLoad').classList.remove('on', 'out'); }, 460);
    const q = new URLSearchParams(location.search), jc = q.get('join');
    if (jc) { joinScreen(jc.toUpperCase()); return; }
    scr('sTitle');
  })();
  // Test-Hilfe: Spielzeit simulieren (ohne Bildaufbau)
  function sim(sec) { for (let i = 0; i < sec * 60 && G && !G.paused; i++) step(1 / 60); }
  window.BRApp = { sim, get G() { return G; }, SET, ST, A, TS, tt: ttAct, startObby, startRace, startLava, startTower, startGiostra, startFuga, startScala, startLevel, mapScreen, quizStart, toMenu, get cur() { return cur; }, wake: () => LV.linked(), get Q() { return Q; }, L, C };
})();
