/* Flattersturm – Oberfläche: Anzeige, Menüs, Eingabe (Touch, Maus, Tastatur, Fernbedienung, Controller), Ladescreen und Ergebnis. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, FS = window.FS || {}, G = FS.spiel, W = FS.welt;
  if (!window.THREE || !G) { $('lText').textContent = 'Die 3D-Grafik konnte nicht starten. Bitte lade die Seite neu oder aktualisiere deinen Browser.'; $('lStrecke').hidden = true; return; }
  var S = FS.S, sfx = FS.sfx, clamp = FS.clamp, el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var HERZ = '<path d="M12 20.5C-3 11 4.500 .5 12 7c7.500-6.500 15 4 0 13.500z"/>', STERN = '<path d="M12 1.500l3.200 6.900 7.500.9-5.600 5.100 1.500 7.400L12 18.100l-6.600 3.700 1.500-7.400L1.300 9.300l7.500-.9z"/>';
  var svg = function (p, c) { return '<svg viewBox="0 0 24 24" class="' + (c || '') + '" aria-hidden="true">' + p + '</svg>'; }, zahl = function (n) { return Math.round(n).toLocaleString('de-DE'); }, uhr = function (s) { s = Math.ceil(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  FS.uhr = uhr; FS.el = el;
  var U = FS.ui = {}, touch = matchMedia('(pointer:coarse)').matches, seiten = ['menu', 'reise', 'live', 'optionen', 'hilfe', 'pause', 'ende'], offen = null, von = null, seit = 0;

  // ---------- Bildschirme ----------
  function zeige(id, fokus) { seiten.forEach(function (s) { $(s).hidden = s !== id; }); offen = id; seit = performance.now(); if (id) { $(id).scrollTop = 0; var f = $(id).querySelector(fokus || '.gross:not([hidden]),.modus,.et.neu,.zeile,.zu'); if (f && (!touch || tastatur)) f.focus({ preventScroll: true }); } else if (document.activeElement) document.activeElement.blur(); $('feuer').hidden = !!id || !G.run || G.run.mode !== 'jagd' || !touch || S.auto; }
  FS.zeige = zeige;
  U.menue = function () { clearInterval(autoI); G.menue(); $('hud').hidden = true; $('schilder').textContent = ''; $('gaben').textContent = ''; $('banner').textContent = ''; schild = {}; $('tipp').hidden = true; boss(null); if (FS.liveEnde) FS.liveEnde();
    $('zEndlos').textContent = S.endless ? 'Dein Rekord: ' + zahl(S.endless) : 'Flieg, so weit du kannst'; var st = 0; for (var k in S.stars) st += S.stars[k] | 0; $('zReise').textContent = st ? 'Etappe ' + Math.min(S.last, S.unlocked) + ' · ' + st + ' von 30 Sternen' : '10 Etappen, 5 Welten'; $('zJagd').textContent = S.jagd.best ? 'Rekord ' + zahl(S.jagd.best) + ' · Welle ' + S.jagd.welle : 'Schießen, Power-ups, Bosse'; zeige('menu'); };
  function klick(id, f) { $(id).addEventListener('click', function () { FS.ton.start(); sfx.klick(); f(); }); }
  klick('mEndlos', function () { G.start('endlos'); }); klick('mReise', reise); klick('mJagd', function () { G.start('jagd'); }); klick('mLive', function () { if (FS.liveSeite) FS.liveSeite(); zeige('live', '#lStart'); });
  klick('bOpt', function () { optionen(); zeige('optionen'); }); klick('bHilfe', function () { zeige('hilfe'); });
  document.querySelectorAll('.zu').forEach(function (b) { b.addEventListener('click', function () { sfx.klick(); zurueck(); }); });
  function zurueck() { if (offen === 'pause') G.weiter(); else if (offen && offen !== 'menu') U.menue(); }
  function reise() {
    var box = $('etappen'); box.textContent = ''; var neu = Math.min(S.last, S.unlocked);
    FS.WELTEN.forEach(function (w, i) { var z = el('div', 'weltz'), n = el('span', '', w.name); n.style.background = 'linear-gradient(110deg,' + w.top + ',' + (w.stadt ? '#ff3d6e' : w.mid) + ')'; z.append(n);
      [0, 1].forEach(function (k) { var lv = i * 2 + k + 1, L = G.LEVELS[lv - 1], b = el('button', 'et' + (lv === neu ? ' neu' : '')), st = S.stars[lv] | 0; b.disabled = lv > S.unlocked; b.innerHTML = '<b>' + lv + '</b><span><small>' + L.count + ' Rohre</small><i>' + (b.disabled ? 'gesperrt' : '★★★'.slice(0, st) + '<u>' + '★★★'.slice(st) + '</u>') + '</i></span>'; b.setAttribute('aria-label', 'Etappe ' + lv + ', ' + w.name + (b.disabled ? ', gesperrt' : ', ' + st + ' von 3 Sternen')); b.onclick = function () { FS.ton.start(); sfx.klick(); G.start('level', { lv: lv }); }; z.append(b); }); box.append(z); });
    zeige('reise', '.et.neu');
  }
  function optionen() {
    var an = function (id, v) { $(id).lastChild.textContent = v ? 'An' : 'Aus'; $(id).setAttribute('aria-pressed', v); }; an('oTon', !S.mute); an('oMusik', S.musik); an('oAuto', S.auto); $('oGrafik').lastChild.textContent = { auto: 'Automatisch', hoch: 'Hoch', mittel: 'Mittel', niedrig: 'Sparsam' }[S.grafik]; $('pTon').textContent = 'Ton: ' + (S.mute && !S.musik ? 'aus' : 'an'); FS.ton.setzen(!S.mute, S.musik);
  }
  function setzen(f) { f(); FS.speichern(); optionen(); }
  klick('oTon', function () { setzen(function () { S.mute = !S.mute; }); }); klick('oMusik', function () { setzen(function () { S.musik = !S.musik; }); }); klick('oAuto', function () { setzen(function () { S.auto = !S.auto; }); }); klick('oGrafik', function () { setzen(function () { var l = ['auto', 'hoch', 'mittel', 'niedrig']; S.grafik = l[(l.indexOf(S.grafik) + 1) % 4]; }); G.grafik(); });
  function stumm() { setzen(function () { var an = !S.mute || S.musik; S.mute = an; S.musik = !an; }); } klick('pTon', stumm);
  klick('bPause', function () { G.pause(); }); klick('pWeiter', function () { G.weiter(); }); klick('pMenu', U.menue); klick('pNeu', neu); klick('eNeu', function () { if (naechste) naechste(); }); klick('eMenu', U.menue);
  function neu() { var r = G.run; G.start(r.mode, { lv: r.lv, art: r.art }); }
  var TEXT = { drei: 'Drei Schüsse auf einmal', schnell: 'Doppelt so viele Schüsse', laser: 'Fliegt durch alle Vögel durch', schild: 'Fängt einen Treffer ab', herz: 'Ein Leben mehr, höchstens fünf', magnet: 'Zieht Noten und Blasen an', bombe: 'Räumt den Himmel leer', zeit: 'Alles außer dir wird langsam' };
  Object.keys(FS.POWERUPS).forEach(function (k) { var p = FS.POWERUPS[k], d = el('div'), i = el('img'), t = el('span'); i.src = p.bild; i.alt = ''; i.style.filter = 'brightness(0)'; var kr = el('i'); kr.style.background = p.farbe; kr.append(i); t.append(el('b', '', p.name), TEXT[k]); d.append(kr, t); $('hPower').append(d); });

  // ---------- Anzeige ----------
  var alt = {};
  U.spielStart = function (r) {
    clearInterval(autoI); zeige(null); alt = {}; schild = {}; $('schilder').textContent = ''; $('gaben').textContent = ''; $('banner').textContent = ''; $('hud').hidden = false; boss(null); $('ende').className = 'screen'; $('hWeg').hidden = r.mode !== 'level'; $('hEnergie').hidden = r.mode !== 'live'; $('hFans').hidden = true; $('hCombo').textContent = '';
    U.hud(true); U.tipp(r.mode === 'live' ? null : r.mode === 'jagd' ? (touch ? 'Tippen zum Flattern, roter Knopf zum Schießen' : 'Leertaste oder A flattert, F oder X schießt') : touch ? 'Tippen zum Losfliegen' : 'Leertaste, Klick, OK oder A zum Losfliegen'); if (r.mode === 'live' && FS.liveStart) FS.liveStart(r);
  };
  U.tipp = function (t) { $('tipp').hidden = !t; if (t) $('tipp').textContent = t; };
  U.hud = function (alles) {
    var r = G.run; if (!r) return; var p = r.mode === 'level' ? r.passed : r.mode === 'live' ? r.flug : r.score; if (p !== alt.p) { $('hPunkte').textContent = zahl(p); if (alt.p != null) { $('hPunkte').classList.remove('hupf'); void $('hPunkte').offsetWidth; $('hPunkte').classList.add('hupf'); } alt.p = p; }
    var ort = r.mode === 'level' ? 'Etappe ' + r.lv + ' · ♪ ' + r.noten + '/' + r.notenMax : r.mode === 'endlos' ? 'Rekord ' + zahl(Math.max(S.endless, r.score)) : r.mode === 'jagd' ? 'Welle ' + r.welle : 'Rekord ' + zahl(S.live.flug); if (ort !== alt.ort) $('hOrt').textContent = alt.ort = ort;
    if (r.mode === 'level') { var q = clamp(r.passed / r.cfg.count, 0, 1) * 100; $('hWeg').firstChild.style.width = $('hWeg').lastChild.style.left = q + '%'; }
    var l = r.leben + '|' + r.schild + '|' + r.mode; if (l !== alt.l) { alt.l = l; var h = ''; if (r.mode === 'jagd' || r.art === 'schlag') for (var i = 0; i < Math.max(3, r.leben); i++) h += svg(HERZ, i < r.leben ? '' : 'weg'); if (r.schild) h += svg('<path d="M12 2.500l8 3c0 8-3 13-8 16-5-3-8-8-8-16z"/>', 'schild'); $('hLeben').innerHTML = h; }
    var c = r.combo >= 4 ? 'Serie ' + r.combo + ' · ×' + Math.min(5, 1 + Math.floor(r.combo / 4)) : ''; if (c !== alt.c) $('hCombo').textContent = alt.c = c;
  };
  function boss(e) { $('hBoss').hidden = !e; if (e) { $('hBoss').firstChild.textContent = e.A.name; $('hBoss').querySelector('i').style.width = Math.max(0, e.hp / e.max * 100) + '%'; } } U.boss = boss;
  U.banner = function (a, b, boese) { var d = el('div', boese ? 'boese' : ''); d.append(el('b', '', a), el('span', '', b || '')); $('banner').replaceChildren(d); setTimeout(function () { d.remove(); }, 2150); };
  U.pop = function (x, y, t, f) { if (document.hidden) return; var l = $('schilder'); if (l.querySelectorAll('.pop').length > 14) return; var p = W.punkt(x, y, .3), d = el('div', 'pop', t); d.style.cssText = 'left:' + clamp(p[0], 40, innerWidth - 40) + 'px;top:' + p[1] + 'px;color:' + f; l.append(d); setTimeout(function () { d.remove(); }, 960); };
  // Bild für Zuschauer: Profilbild oder Anfangsbuchstabe
  FS.avatar = function (w) { var a = el('span', 'av'), ini = function () { a.textContent = (Array.from(w.name)[0] || '?').toUpperCase(); }; if (/^https:\/\//.test(w.pic || '')) { var i = el('img'); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onerror = ini; i.src = w.pic; a.append(i); } else ini(); return a; };
  var schild = {}, bz = 0;
  function namen() {
    var da = {}, set = function (k, w, x, y, feind) { da[k] = 1; var s = schild[k]; if (!s) { s = schild[k] = el('div', 'nschild' + (feind ? ' feind' : '')); if (!feind) s.append(FS.avatar(w)); s.append(el('span', '', w.name)); $('schilder').append(s); } var p = W.punkt(x, y, 0); s.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) translate(-50%,-100%)'; };
    if (G.run && G.run.mode === 'live' && G.state !== 'dead') { G.fans().forEach(function (f) { set('f' + f.key, f, f.x, f.y + .62); }); (G.gegner || []).forEach(function (e, i) { if (e.name) { e.sk = e.sk || 'g' + (++bz); set(e.sk, { name: e.name }, e.x, e.y + e.r + .35, true); } }); }
    for (var k in schild) if (!da[k]) { schild[k].remove(); delete schild[k]; }
  }
  var kraftEl = {};
  U.bild = function () {
    var r = G.run; if (!r) { return; } namen();
    for (var a in FS.POWERUPS) { var z = r.power[a] || 0, k = kraftEl[a]; if (z > 0 && !k) { var P = FS.POWERUPS[a]; k = kraftEl[a] = el('div'); var s = el('span'), i = el('img'); i.src = P.bild; i.alt = ''; s.style.setProperty('--f', P.farbe); s.append(i); k.append(s, P.name); $('hKraft').append(k); } if (k && z <= 0) { k.remove(); delete kraftEl[a]; } else if (k) k.firstChild.style.setProperty('--z', z / FS.POWERUPS[a].zeit); }
    if (r.mode === 'live' && FS.liveBild) FS.liveBild(r);
  };
  U.landung = function (r) { U.banner('Rico macht Pause', 'Flug: ' + r.flug + ' Rohre'); FS.speichern(); };

  // ---------- Pause und Ergebnis ----------
  U.pause = function (an) { if (an) { optionen(); zeige('pause'); FS.ton.stufe = 0; } else { zeige(null); FS.ton.stufe = 1; } };
  var naechste = null, autoI = 0, SPRUCH = ['Abgestürzt!', 'Bruchlandung!', 'Federn gelassen!', 'Rohrsalat!'];
  U.ende = function (r, sieg) {
    var e = $('ende'), wert = r.mode === 'level' ? r.passed : r.mode === 'live' ? r.passed : r.score; e.className = 'screen' + (sieg ? ' sieg' : ''); $('hud').hidden = true;
    $('eTitel').textContent = sieg ? (r.lv === 10 ? 'Reise geschafft!' : 'Etappe geschafft!') : r.mode === 'live' ? 'Rico ist unten!' : SPRUCH[Math.random() * 4 | 0]; $('eSterne').innerHTML = sieg ? [1, 2, 3].map(function (i) { return svg(STERN, i <= r.sterne ? 'an' : '').replace('class', 'style="animation-delay:' + (.2 + i * .22) + 's" class'); }).join('') : '';
    $('eEinheit').textContent = r.mode === 'level' ? 'von ' + r.cfg.count + ' Rohren' : r.mode === 'live' ? 'Rohre' : 'Punkte';
    var rek = $('eRekord'), best = r.mode === 'endlos' || r.mode === 'jagd' ? r.alt : 0, balken = rek.querySelector('i'); rek.hidden = r.mode === 'live' || sieg; rek.className = r.rekord ? 'neu' : ''; balken.style.width = 0;
    var soll = r.mode === 'level' ? r.cfg.count : Math.max(best, 1), fehlt = soll - wert; rek.querySelector('p').textContent = r.mode === 'level' ? 'Noch ' + fehlt + (fehlt === 1 ? ' Rohr' : ' Rohre') + ' bis zum Ziel' : r.rekord ? 'Neuer Rekord!' : 'Noch ' + zahl(fehlt + 1) + ' bis zum neuen Rekord (' + zahl(best) + ')'; setTimeout(function () { balken.style.width = clamp(wert / soll, 0, 1) * 100 + '%'; }, 250);
    var w = r.mode === 'level' ? [['Noten', r.noten + '/' + r.notenMax]] : r.mode === 'jagd' ? [['Welle', r.welle], ['Vögel', r.kills], ['Beste Serie', r.comboMax]] : r.mode === 'live' ? (FS.liveWerte ? FS.liveWerte(r) : []) : [['Rohre', r.passed], ['Noten', r.noten]]; w.push(['Flugzeit', uhr(r.zeit)]); $('eWerte').replaceChildren.apply($('eWerte'), w.map(function (x) { var d = el('div'); d.append(el('dt', '', x[0]), el('dd', '', x[1])); return d; }));
    var weiter = sieg && r.lv < 10; $('eNeu').textContent = weiter ? 'Etappe ' + (r.lv + 1) : sieg ? 'Klassik-Flug' : 'Nochmal'; naechste = weiter ? function () { G.start('level', { lv: r.lv + 1 }); } : sieg ? function () { G.start('endlos'); } : neu;
    zeige('ende', '#eNeu'); if (r.rekord) sfx.rekord(); var t0 = performance.now(), n = -1; (function lauf() { var q = clamp((performance.now() - t0) / 900, 0, 1), v = Math.round(wert * (1 - Math.pow(1 - q, 3))); $('ePunkte').textContent = zahl(v); if (v !== n && q < 1) { n = v; sfx.zaehl(q * 12); } if (q < 1 && offen === 'ende') requestAnimationFrame(lauf); else $('ePunkte').textContent = zahl(wert); })();
    clearInterval(autoI); $('eAuto').textContent = ''; if (r.mode === 'live') { var s = 12, tick = function () { $('eAuto').textContent = 'Nächster Flug startet in ' + s + ' s'; if (s-- <= 0) { clearInterval(autoI); if (offen === 'ende') neu(); } }; tick(); autoI = setInterval(tick, 1000); }
  };

  // ---------- Eingabe ----------
  var tastatur = false, spielt = function () { return G.state === 'play' || G.state === 'ready'; };
  document.addEventListener('pointerdown', function (e) { FS.ton.start(); if (e.isTrusted && e.pointerType === 'touch' && !touch) { touch = true; zeige(offen); } tastatur = false; if (e.target.closest && e.target.closest('button,a,input,label,.screen')) return; if (!spielt()) return; e.preventDefault(); if (e.pointerType === 'mouse' && e.button === 2) G.feuer(true); else G.flap(); }, { passive: false });
  document.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse' && e.button === 2) G.feuer(false); }); document.addEventListener('contextmenu', function (e) { if (!e.target.closest || !e.target.closest('input')) e.preventDefault(); });
  var fb = $('feuer'); fb.addEventListener('pointerdown', function (e) { e.preventDefault(); try { fb.setPointerCapture(e.pointerId); } catch (x) {} fb.classList.add('an'); if (G.state === 'ready') G.flap(); G.feuer(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { fb.addEventListener(n, function () { fb.classList.remove('an'); G.feuer(false); }); });
  var FL = ['Space', 'ArrowUp', 'KeyW', 'Enter', 'NumpadEnter'], SCH = ['KeyF', 'ArrowRight', 'KeyJ', 'KeyX', 'ShiftRight'];
  document.addEventListener('keydown', function (e) {
    var k = e.code || e.key, tippt = e.target.tagName === 'INPUT' && e.target.type === 'text'; tastatur = true; FS.ton.start(); if (e.key === 'GoBack' || e.key === 'BrowserBack') k = 'Escape'; if (e.key === 'Enter' && !e.code) k = 'Enter';
    if (spielt()) { if (FL.indexOf(k) >= 0) { e.preventDefault(); if (!e.repeat) G.flap(); } else if (SCH.indexOf(k) >= 0) { e.preventDefault(); G.feuer(true); } else if (k === 'Escape' || k === 'KeyP') { e.preventDefault(); G.pause(); } else if (k === 'KeyM') stumm(); return; }
    if (tippt && k !== 'Escape' && k !== 'ArrowDown' && k !== 'ArrowUp') return; var r = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[k];
    if (r) { e.preventDefault(); gehe(r); } else if (k === 'Escape' || k === 'Backspace') { e.preventDefault(); if (performance.now() - seit > 200) zurueck(); } else if (k === 'KeyP') { if (G.state === 'pause') G.weiter(); } else if (k === 'KeyM') stumm(); else if ((k === 'Space' || k === 'Enter') && offen === 'ende' && performance.now() - seit < 350) e.preventDefault();
  });
  document.addEventListener('keyup', function (e) { if (SCH.indexOf(e.code || e.key) >= 0) G.feuer(false); });
  function ziele() { return offen ? Array.prototype.filter.call($(offen).querySelectorAll('button,a[href],input'), function (e) { return !e.disabled && (e.offsetParent || e.type === 'checkbox'); }) : []; }
  function gehe(r) { var l = ziele(), c = document.activeElement; if (!l.length) return; if (l.indexOf(c) < 0) { l[0].focus(); return; } var q = c.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, b = null, bd = 1e9; l.forEach(function (e) { if (e === c) return; var p = e.getBoundingClientRect(), dx = p.left + p.width / 2 - x, dy = p.top + p.height / 2 - y, a = r === 'l' ? -dx : r === 'r' ? dx : r === 'u' ? -dy : dy, s = r === 'l' || r === 'r' ? Math.abs(dy) * 2.5 : Math.max(0, Math.abs(dx) - (p.width + q.width) / 2) * 2 + Math.abs(dx) * .1; if (a > 6 && a + s < bd) { bd = a + s; b = e; } }); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { G.pause(); if (!(G.run && G.run.mode === 'live')) FS.ton.pause(true); } else FS.ton.pause(false); }); window.addEventListener('blur', function () { G.feuer(false); if (G.state === 'play' && G.run.mode !== 'live') G.pause(); });
  // Controller: im Spiel eigene Abfrage, Menüs führt ../gamepad.js
  var pv = {}, padF = false;
  FS.eingabe = function () { if (!navigator.getGamepads) return; var ps = navigator.getGamepads(), g = null; for (var i = 0; i < ps.length; i++) if (ps[i] && ps[i].connected) { g = ps[i]; break; } if (!g) return; var b = function (n) { var q = g.buttons[n]; return !!q && (q.pressed || q.value > .5); }, n = { a: b(0) || b(1) || b(12), f: b(2) || b(3) || b(7) || b(5), s: b(9), m: b(8) }, neu = function (k) { return n[k] && !pv[k]; }; if (spielt() && performance.now() - seit > 180) { if (neu('a')) G.flap(); if (n.f !== padF) { padF = n.f; G.feuer(n.f); if (n.f && G.state === 'ready') G.flap(); } if (neu('s')) G.pause(); } else if (G.state === 'pause' && neu('s') && performance.now() - seit > 250) G.weiter(); if (neu('m')) stumm(); if (n.a || n.f || n.s) FS.ton.start(); pv = n; };

  // ---------- Laden ----------
  var TIPPS = ['Lieber oft und kurz flattern als selten.', 'Schau auf die nächste Lücke, nicht auf Rico.', 'Noten hängen genau in der Mitte der Lücke.', 'In der Vogeljagd halten Rohre auch feindliche Schüsse auf.', 'Vier Treffer in Folge verdoppeln deine Punkte.', 'Im TikTok LIVE fliegen deine Zuschauer als kleine Vögel mit.'], str = $('lStrecke'), hoehe = [46, 28, 16, 34, 44, 26, 22, 36, 34, 30];
  function fortschritt(p) { str.style.setProperty('--p', 4 + p * 92); str.style.setProperty('--y', hoehe[Math.min(9, p * 10 | 0)] + 'px'); str.setAttribute('aria-valuenow', Math.round(p * 100)); }
  var ti = Math.random() * 6 | 0; $('lText').textContent = TIPPS[ti]; var tI = setInterval(function () { $('lText').textContent = TIPPS[++ti % 6]; }, 2600);
  FS.ton.setzen(!S.mute, S.musik);
  FS.bereit = W.laden(function (p) { fortschritt(p * .9); }).then(function () { return document.fonts && document.fonts.load ? Promise.race([document.fonts.load('40px Dela'), new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {}) : 0; }).then(function () { return new Promise(function (r) { setTimeout(r, 30); }); }).then(function () { G.los(); fortschritt(1); clearInterval(tI); U.menue(); setTimeout(function () { $('laden').classList.add('weg'); setTimeout(function () { $('laden').hidden = true; }, 700); }, 350); });
})();
