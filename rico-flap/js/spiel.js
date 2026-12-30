/* Flattersturm – Spielregeln: Klassik (Reise mit 10 Etappen, Endlosflug), Vogeljagd und die drei TikTok-LIVE-Arten.
   Fester Rechenschritt (120/s), Rico steht bei x = 0, die Welt kommt ihm entgegen.
   Spielstand: localStorage „easygames.rico-flap.v1“ (alter Name bleibt, damit Rekorde, Sterne und Cloud-Stände weitergelten). */
(function () {
  'use strict';
  var FS = window.FS, W = FS && FS.welt; if (!W || !W.renderer) return;
  var clamp = FS.clamp, rand = FS.rand, mix = FS.mix, sfx = FS.sfx, C = FS.C, F = FS.FORM, rico = FS.rico;

  // count = Rohre, gap = Lücke, speed = Tempo, space = Abstand, move = Auf und Ab der Lücke
  var LEVELS = [
    { world: 0, count: 8, gap: 3.7, speed: 3.2, space: 5.4, move: 0 }, { world: 0, count: 10, gap: 3.5, speed: 3.4, space: 5.2, move: 0 },
    { world: 1, count: 12, gap: 3.4, speed: 3.6, space: 5.1, move: 0 }, { world: 1, count: 14, gap: 3.3, speed: 3.7, space: 5.0, move: .6 },
    { world: 2, count: 15, gap: 3.2, speed: 3.9, space: 5.0, move: .8 }, { world: 2, count: 16, gap: 3.1, speed: 4.0, space: 4.9, move: 1.0 },
    { world: 3, count: 18, gap: 3.05, speed: 4.2, space: 4.9, move: 1.1 }, { world: 3, count: 20, gap: 3.0, speed: 4.3, space: 4.8, move: 1.2 },
    { world: 4, count: 22, gap: 2.95, speed: 4.5, space: 4.8, move: 1.35 }, { world: 4, count: 25, gap: 2.9, speed: 4.7, space: 4.7, move: 1.5 }
  ];
  function endlosCfg(n) { return { world: Math.floor(n / 15) % 5, gap: Math.max(2.85, 3.6 - n * .015), speed: Math.min(5, 3.3 + n * .03), space: Math.max(4.6, 5.3 - n * .01), move: n < 12 ? 0 : Math.min(1.4, (n - 12) * .05) }; }
  function jagdCfg(w) { return { world: Math.floor((w - 1) / 4) % 5, gap: Math.max(3.6, 4.5 - w * .05), speed: Math.min(4.6, 3.3 + w * .07), space: Math.max(7.4, 9.4 - w * .1), move: w < 5 ? 0 : Math.min(.9, (w - 4) * .1) }; }
  var CHAT = { klein: { sek: 1.6, sink: .75 }, mittel: { sek: 1, sink: 1.15 }, gross: { sek: .5, sink: 1.7 } };
  function liveCfg(art, n) { var w = Math.floor(n / 15) % 5; return art === 'schlag' ? { world: w, gap: 4.7, speed: 2.5, space: 8.6, move: 0 } : art === 'jagd' ? { world: w, gap: 4.4, speed: 3.3, space: 9, move: 0 } : { world: w, gap: 3.6, speed: 3.6, space: 5.6, move: n < 20 ? 0 : .6 }; }

  // ---------- Spielstand ----------
  var KEY = 'easygames.rico-flap.v1', S = FS.S = laden();
  function laden() {
    var d = { v: 1, unlocked: 1, last: 1, stars: {}, endless: 0, mute: false, musik: true, jagd: { best: 0, welle: 0 }, live: { flug: 0 }, auto: false, grafik: 'auto' };
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { d.unlocked = clamp(s.unlocked | 0, 1, 10); d.last = clamp(s.last | 0, 1, d.unlocked); d.stars = s.stars && typeof s.stars === 'object' ? s.stars : {}; d.endless = Math.max(0, s.endless | 0); d.mute = !!s.mute; d.musik = s.musik !== false; if (s.jagd) d.jagd = { best: Math.max(0, s.jagd.best | 0), welle: Math.max(0, s.jagd.welle | 0) }; if (s.live) d.live.flug = Math.max(0, s.live.flug | 0); d.auto = !!s.auto; if (/^(auto|hoch|mittel|niedrig)$/.test(s.grafik)) d.grafik = s.grafik; } } catch (e) {}
    return d;
  }
  FS.speichern = function () { if (window.__egNoSave) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---------- Zustand ----------
  var STEP = 1 / 120, GRAV = 24, FLAP = 7.6, R = .46, POOL = W.POOL;
  var G = FS.spiel = { state: 'menu', run: null, by: 5.5, vy: 0, LEVELS: LEVELS, CHAT: CHAT };
  var pipes = G.pipes = [], noten = [], t = 0, kick = 0, deadT = 0, tempo = 3, zeitlupe = 1, zeitlupeT = 0, unverw = 0, blinzeln = 2, phase = 0, neigung = 0;
  for (var i = 0; i < POOL; i++) { pipes.push({ active: false }); noten.push(FS.notenNetz()); }
  var gegner = [], schuss = [], kraft = [], fans = [], powerNetze = {}, feuer = false;
  var rechts = function () { return W.view.camX + W.view.w / 2; };
  var ui = function () { return FS.ui; };

  function leeren() {
    pipes.forEach(function (p, i) { p.active = false; noten[i].visible = false; }); gegner.forEach(function (e) { FS.zurueck(e.v); }); gegner = G.gegner = []; schuss = []; kraft.forEach(function (k) { k.v.visible = false; }); kraft = []; fans.forEach(function (f) { FS.zurueck(f.v); }); fans = []; FS.ziel.visible = false; FS.schuesse(schuss);
  }
  G.start = function (mode, o) {
    o = o || {}; leeren();
    var c = mode === 'level' ? LEVELS[o.lv - 1] : mode === 'endlos' ? endlosCfg(0) : mode === 'jagd' ? jagdCfg(1) : liveCfg(o.art, 0);
    var r = G.run = { mode: mode, lv: o.lv, art: o.art, cfg: c, passed: 0, noten: 0, notenMax: mode === 'level' ? Math.floor(c.count / 2) : 0, spawned: 0, finishX: null, score: 0, leben: 0, power: {}, kills: 0, combo: 0, comboT: 0, comboMax: 0, schild: false, zeit: 0, rekord: false };
    if (mode === 'jagd') { r.leben = 3; r.welle = 1; r.ph = 'welle'; welleStart(); }
    if (mode === 'live') { r.leben = o.art === 'schlag' ? 3 : 0; r.energie = o.art === 'schlag' ? 0 : 12; r.flug = 0; r.welle = 1; r.gegnerT = 3; r.runde = 0; }
    r.lastX = Math.max(rechts() + 1.5, 9) - c.space; G.by = 5.5; G.vy = 0; tempo = c.speed; unverw = 0; zeitlupe = 1; feuer = false; t = 0;
    W.setWelt(c.world); FS.ton.welt = c.world; FS.ton.stufe = 1; G.state = 'ready'; W.fx.grau.value = 0;
    ui().spielStart(r);
  };
  G.menue = function () { leeren(); G.state = 'menu'; G.run = null; G.by = 5.5; G.vy = 0; tempo = 2.4; unverw = 0; W.fx.grau.value = 0; FS.ton.stufe = 0; };

  function neuesRohr() {
    var r = G.run, c = r.cfg, p = null, n = 0; for (; n < POOL; n++) if (!pipes[n].active) { p = pipes[n]; break; } if (!p) return false;
    var prev = r.prevC == null ? 5.2 : r.prevC, lo = 1.3 + c.gap / 2 + c.move, hi = 9.7 - c.gap / 2 - c.move, spr = r.art === 'schlag' ? 1.2 : 3, base = clamp(prev + rand(-spr, spr), lo, Math.max(lo, hi)); r.prevC = base;
    p.active = true; p.passed = false; p.x = r.lastX + c.space; p.base = p.c = base; p.gap = c.gap; p.amp = c.move; p.ph = rand(0, 6.28); p.freq = rand(1.1, 1.6); p.hit = false; p.nx = null; r.spawned++;
    p.note = r.mode === 'level' || r.mode === 'jagd' ? r.spawned % 2 === 0 : r.spawned % 3 === 0; p.n = noten[n]; p.n.visible = p.note; r.lastX = p.x; return true;
  }

  G.flap = function (staerke) {
    if (G.state === 'ready') { if (G.run.mode === 'live' && !staerke) return; G.state = 'play'; ui().tipp(null); }
    if (G.state !== 'play') return; if (G.run.mode === 'live' && !staerke) return;
    G.vy = staerke || FLAP; kick = 1; sfx.flap();
    if (W.quality) for (var i = 0; i < 2; i++) W.partikel({ x: -.4, y: G.by - .1, z: rand(-.4, .4), vx: rand(-1, 0), vy: rand(-2.5, -1), l: .45, s: .25, s2: .6, c: '#ffffff', a: .22, form: F.rauch });
  };
  G.feuer = function (an) { feuer = an; };

  // ---------- Schaden und Ende ----------
  function sturz() { if (G.state !== 'play') return; G.state = 'dead'; deadT = 0; G.vy = Math.max(G.vy, 5); sfx.autsch(); W.wackeln(1); W.fx.rot.value = 1; zeitlupe = .22; zeitlupeT = .42; W.burst(0, G.by, 22, { farben: ['#ffc21f', '#ffe08a', '#5b2fa0'], form: F.feder, v0: 2, v1: 8, l: 1.6, s: .34, g: 6, zieh: 1.6, dr: rand(-6, 6) }); if (navigator.vibrate) try { navigator.vibrate(70); } catch (e) {} FS.ton.stufe = 0; }
  // Rohr, Boden, Gegner oder Geschoss getroffen. true = Rico ist raus
  function schaden(woher) {
    var r = G.run; if (unverw > 0 || G.state !== 'play') return false;
    if (r.schild) { r.schild = false; unverw = 1.4; sfx.klirr(); W.wackeln(.45); W.burst(0, G.by, 26, { farben: ['#6fe9ff', '#ffffff'], form: F.funke, add: 1, k: 2, v0: 3, v1: 8, l: .5, s: .26 }); ui().hud(); return false; }
    if (r.mode === 'live' && r.art !== 'schlag') { unverw = 1.6; r.energie = Math.max(.5, r.energie - (woher === 'rohr' ? 2 : 6)); sfx.autsch(); W.wackeln(.5); W.fx.rot.value = .6; if (woher !== 'rohr') ui().pop(0, G.by + 1, '−6 s', '#ff6b6b'); return false; }
    if (r.leben > 0) {
      r.leben--; r.combo = 0; ui().hud(true); if (r.leben > 0) { unverw = 2.2; sfx.autsch(); W.wackeln(.8); W.fx.rot.value = 1; W.burst(0, G.by, 12, { farben: ['#ffc21f', '#ffe08a'], form: F.feder, v0: 2, v1: 6, l: 1.3, s: .3, g: 5, zieh: 1.5, dr: 4 }); if (navigator.vibrate) try { navigator.vibrate(50); } catch (e) {} if (r.art === 'schlag') { var p = naechstes(); G.vy = 0; if (p) G.by = mix(G.by, p.c, .7); } else if (woher === 'boden') G.vy = FLAP; return false; }
    }
    sturz(); return true;
  }

  // ---------- Autopilot (TikTok) ----------
  function naechstes() { var b = null; for (var i = 0; i < POOL; i++) { var p = pipes[i]; if (p.active && p.x > -1.35 && (!b || p.x < b.x)) b = p; } return b; }
  var autoT = 0;
  function autopilot(dt) { autoT -= dt; var p = naechstes(), z = p && p.x < 9 ? p.c : 5.3, r = G.run; if (r.art === 'jagd' && gegner.length && (!p || p.x > 4)) z = clamp(gegner[0].y, 2.5, 8.5); if (G.by < z - .5 && G.vy < 1 && autoT <= 0) { G.flap(FLAP * (r.art === 'jagd' ? .92 : 1)); autoT = .13; } }

  // ---------- Schießen ----------
  function schiessen(dt) {
    var r = G.run, pw = r.power; r.schussT = (r.schussT || 0) - dt; if (!(feuer || S.auto) || r.schussT > 0) return; r.schussT = pw.schnell > 0 ? .11 : .23; salve();
  }
  function salve(ziel) {
    var pw = G.run.power, w = pw.drei > 0 ? [-.17, 0, .17] : [0], b = 0; if (ziel) b = Math.atan2(ziel.y - G.by, ziel.x - .7);
    w.forEach(function (a) { if (schuss.length < 68) schuss.push({ x: .75, y: G.by - .02, vx: Math.cos(a + b) * 18, vy: Math.sin(a + b) * 18, t: 0, r: .14, stark: pw.laser > 0, hit: [], ziel: ziel, c: C(pw.laser > 0 ? '#2ff3e0' : pw.schnell > 0 ? '#ff7a3c' : '#ffd23c', 3.4) }); });
    sfx.schuss(); W.partikel({ x: .85, y: G.by, z: .2, l: .09, s: .8, s2: .3, c: '#ffd23c', k: 2.4, add: 1, form: F.glut, mit: 0 });
  }
  G.salve = function (n) { var r = G.run; if (!r || G.state !== 'play') return; for (var i = 0; i < Math.min(n || 1, 12); i++) setTimeout(function () { if (G.run !== r || G.state !== 'play') return; var z = null; gegner.forEach(function (e) { if (e.x < rechts() && (!z || e.x < z.x)) z = e; }); salve(z); }, i * 90); };

  // ---------- Vogeljagd: Wellen, Gegner, Boss ----------
  function welleStart() {
    var r = G.run, w = r.welle, boss = w % 4 === 0; r.cfg = jagdCfg(w); r.ph = boss ? 'bossVor' : 'welle'; r.phT = 0; r.rest = boss ? 0 : 6 + Math.min(16, w * 2); r.spawnT = boss ? 0 : 1.8; if (w > 1 && r.cfg.world !== W.id) { W.setWelt(r.cfg.world, true); FS.ton.welt = r.cfg.world; }
    FS.ton.stufe = boss ? 2 : 1; r.boss = null; if (w > 1 || boss) ui().banner(boss ? 'Boss-Welle' : 'Welle ' + w, boss ? 'Freie Bahn – gleich wird es ernst' : FS.WELTEN[r.cfg.world].name);
  }
  function artWaehlen(w) { var l = ['kraehe', 'kraehe', 'kraehe']; if (w > 1) l.push('taucher', 'taucher'); if (w > 2) l.push('eule'); if (w > 4) l.push('blitz', 'taucher'); if (w > 5) l.push('panzer', 'eule'); if (w > 8) l.push('blitz', 'panzer'); return l[Math.random() * l.length | 0]; }
  function gegnerNeu(art, name, x, y) {
    if (gegner.length > 9) return null; var A = FS.ARTEN[art], w = G.run.welle || 1, e = { art: art, A: A, v: FS.gegnerNetz(art), x: x || rechts() + 1.4, y: y || rand(2.4, 8.6), t: rand(0, 6), hp: A.hp + (art === 'panzer' ? Math.floor(w / 6) : 0), r: A.r, ph: 0, blitz: 0, name: name }; e.y0 = e.y; e.schuss = rand(.6, 1.6); gegner.push(e); return e;
  }
  G.gegnerNeu = gegnerNeu;
  function bossNeu() { var r = G.run, n = W.id, k = r.welle / 4; var e = r.boss = { art: 'boss', boss: true, n: n, A: { pkt: 250, name: FS.BOSSE[n].name }, v: FS.bossNetz(n), x: rechts() + 5, y: 5.5, y0: 5.5, t: 0, hp: 24 + k * 12, max: 24 + k * 12, r: 1.35, ph: 'rein', phT: 0, schuss: 1.6, blitz: 0 }; gegner.push(e); sfx.warnung(); ui().banner(e.A.name, 'greift an!', true); ui().boss(e); }
  function feindSchuss(e, w, v) { if (schuss.length < 66) schuss.push({ x: e.x - e.r * .8, y: e.y, vx: -Math.cos(w) * v, vy: Math.sin(w) * v, t: 0, r: .2, feind: true, c: C('#ff4a2a', 3) }); }
  function zielWinkel(e) { return Math.atan2(G.by - e.y, Math.max(.6, e.x - e.r)); }
  // Vögel kommen nur durch die Lücken: in Rohrnähe zur Lücke lenken, im Rohr hart begrenzen
  function luecke(e, dt) { for (var i = 0; i < POOL; i++) { var p = pipes[i]; if (!p.active) continue; var d = Math.abs(p.x - e.x); if (d > 3.2) continue; var lo = p.c - p.gap / 2 + e.r + .12, hi = p.c + p.gap / 2 - e.r - .12; if (lo > hi) lo = hi = p.c; var z = clamp(e.y, lo, hi); e.y = d < 1.25 ? z : mix(e.y, z, 1 - Math.exp(-dt * 7)); e.y0 += (e.y - e.y0) * (d < 1.6 ? .04 : 0); } e.y = clamp(e.y, .7, 11.4); }
  function gegnerSchritt(e, dt, sp) {
    e.t += dt; e.blitz = Math.max(0, e.blitz - dt * 6); var r = G.run;
    if (e.boss) { bossSchritt(e, dt); return; }
    if (e.art === 'kraehe') { e.x -= (sp + 1.5) * dt; e.y = e.y0 + Math.sin(e.t * 2.2) * .5; }
    else if (e.art === 'taucher') { e.x -= (sp + 1.1) * dt; e.y = clamp(e.y0 + Math.sin(e.t * 2) * 2, 1, 10.5); }
    else if (e.art === 'panzer') { e.x -= (sp * .8 + .5) * dt; e.y = e.y0 + Math.sin(e.t) * .4; }
    else if (e.art === 'eule') { var h = Math.min(rechts() - 1.3, 9.5); if (e.ph === 0) { e.x -= 4 * dt; if (e.x < h) { e.ph = 1; e.phT = 6; } } else if (e.ph === 1) { e.phT -= dt; e.y = mix(e.y, clamp(e.y0 + Math.sin(e.t * 1.3) * 1.5, 1.4, 10), dt * 3); e.schuss -= dt; if (e.schuss < 0) { e.schuss = Math.max(1.2, 2.3 - (r.welle || 1) * .06); feindSchuss(e, zielWinkel(e), 5.6); } if (e.phT < 0) e.ph = 2; } else e.x -= (sp + 3) * dt; }
    else { var hx = rechts() - .9; if (e.ph === 0) { e.x -= 5 * dt; e.y = mix(e.y, G.by, dt * 3); if (e.x < hx) { e.x = hx; e.ph = 1; e.phT = .75; } } else if (e.ph === 1) { e.phT -= dt; e.y = mix(e.y, G.by, dt * 2); if (Math.random() < dt * 40) W.partikel({ x: e.x + .4, y: e.y, vx: 3, l: .3, s: .5, c: '#ffd23c', k: 2.5, add: 1, form: F.glut }); if (e.phT < 0) e.ph = 2; } else { e.x -= 12.5 * dt; if (Math.random() < dt * 60) W.partikel({ x: e.x + .5, y: e.y + rand(-.15, .15), l: .35, s: .5, s2: .1, c: '#ff5a3c', k: 2.4, add: 1, form: F.glut }); } }
    luecke(e, dt);
  }
  function bossSchritt(e, dt) {
    var hx = Math.min(rechts() - 1.9, 9.6), wut = e.hp < e.max * .5 ? 1.45 : 1; e.phT += dt;
    if (e.ph === 'rein') { e.x = mix(e.x, hx, dt * 1.6); if (e.phT > 2) { e.ph = 'schweb'; e.phT = 0; } return; }
    if (e.ph === 'schweb') { e.x = mix(e.x, hx, dt * 3); e.y = mix(e.y, 5.5 + Math.sin(e.t * 1.15 * wut) * 3, dt * 3); e.schuss -= dt * wut; if (e.schuss < 0) { e.zahl = (e.zahl || 0) + 1; e.schuss = 1.75; var n = e.zahl % 3 === 0 ? 2 : 1, zw = zielWinkel(e); for (var i = -n; i <= n; i++) feindSchuss(e, zw + i * .3, 5.4); if (e.zahl % 5 === 0) { gegnerNeu('kraehe', null, rechts() + 1.4, 2.6); gegnerNeu('kraehe', null, rechts() + 2.2, 8.4); } } if (e.phT > 7.5) { e.ph = 'ziel'; e.phT = 0; sfx.warnung(); } }
    else if (e.ph === 'ziel') { e.x = mix(e.x, hx + .9, dt * 3); if (e.phT < .75) e.y = mix(e.y, G.by, dt * 4); if (e.phT > 1.15) { e.ph = 'ramm'; e.phT = 0; } }
    else if (e.ph === 'ramm') { e.x -= 13 * dt; if (e.x < W.view.camX - W.view.w / 2 - 3) { e.ph = 'schweb'; e.phT = 0; e.x = rechts() + 4; e.schuss = 1.3; } }
    e.y = clamp(e.y, 1.6, 9.8);
  }
  function getroffen(e, n) {
    e.hp -= n; e.blitz = 1; if (e.boss) ui().boss(e); if (e.hp > 0) { sfx.treffer(); return; }
    var r = G.run, i = gegner.indexOf(e); if (i >= 0) gegner.splice(i, 1); FS.zurueck(e.v); r.kills++; r.combo++; r.comboT = 3.5; r.comboMax = Math.max(r.comboMax, r.combo);
    var mul = Math.min(5, 1 + Math.floor(r.combo / 4)), pkt = e.A.pkt * mul; r.score += pkt; sfx.weg(r.combo); ui().pop(e.x, e.y + .5, '+' + pkt, mul > 1 ? '#ffc53d' : '#ffffff'); ui().hud();
    var f = (e.boss ? FS.BOSSE[e.n] : e.A).o; W.burst(e.x, e.y, e.boss ? 70 : 14, { farben: [f.koerper, f.oben, f.spitze], form: F.feder, v0: 1.5, v1: e.boss ? 12 : 6, l: e.boss ? 2.2 : 1.2, s: e.boss ? .6 : .32, g: 5, zieh: 1.6, dr: rand(-5, 5) }); W.partikel({ x: e.x, y: e.y, z: .4, l: .3, s: e.boss ? 2 : .8, s2: e.boss ? 13 : 2.6, c: '#ffe0a0', k: 1.8, add: 1, form: F.ring }); W.burst(e.x, e.y, e.boss ? 30 : 6, { c: '#ffc53d', form: F.funke, add: 1, k: 2.2, v0: 2, v1: e.boss ? 13 : 7, l: .5, s: .3 });
    W.wackeln(e.boss ? 1 : .2);
    r.seit = (r.seit || 0) + 1; if (e.boss) { kraftNeu('herz', e.x, e.y); kraftNeu(zufallKraft(), e.x + 1.4, e.y + 1.4); } else if (e.art === 'panzer' || r.seit > 8 || Math.random() < .13) { r.seit = 0; kraftNeu(zufallKraft(), e.x, e.y); }
    if (e.boss) { zeitlupe = .25; zeitlupeT = .9; sfx.bombe(); sfx.sieg(); schuss = schuss.filter(function (s) { return !s.feind; }); gegner.slice().forEach(function (q) { getroffen(q, 99); }); r.boss = null; ui().boss(null); ui().banner(e.A.name + ' besiegt!', '+' + pkt + ' Punkte'); r.ph = 'nachBoss'; r.phT = 0; }
  }
  function zufallKraft() { var l = ['drei', 'drei', 'schnell', 'schnell', 'laser', 'schild', 'magnet', 'bombe', 'zeit']; if (G.run.leben && G.run.leben < 3) l.push('herz', 'herz'); if (G.run.mode === 'live') l = ['drei', 'schnell', 'laser', 'schild', 'bombe']; return l[Math.random() * l.length | 0]; }
  function kraftNeu(art, x, y) { var l = powerNetze[art] || (powerNetze[art] = []), v = l.filter(function (q) { return !q.visible; })[0]; if (!v) { v = FS.powerNetz(art); l.push(v); } v.visible = true; kraft.push({ art: art, v: v, x: x, y: y, r: .55, t: rand(0, 6) }); }
  G.kraftNeu = kraftNeu;
  G.kraftGeben = function (art) {
    var r = G.run, P = FS.POWERUPS[art]; if (!r || G.state === 'dead') return false; sfx.power(); W.burst(0, G.by, 20, { c: P.farbe, form: F.funke, add: 1, k: 2.2, v0: 2, v1: 6, l: .6, s: .28 });
    if (art === 'schild') { r.schild = true; sfx.schild(); } else if (art === 'herz') r.leben = Math.min(5, r.leben + 1); else if (art === 'bombe') { sfx.bombe(); W.wackeln(.9); W.partikel({ x: 0, y: G.by, z: .5, l: .55, s: 1, s2: 34, c: '#ffe27a', k: 1.6, add: 1, form: F.ring, mit: 0 }); schuss = schuss.filter(function (s) { return !s.feind; }); gegner.slice().forEach(function (e) { getroffen(e, e.boss ? 8 : 99); }); } else r.power[art] = P.zeit;
    ui().pop(0, G.by + 1.1, P.name, P.farbe); ui().hud(true); return true;
  };
  function kreis(ax, ay, ar, bx, by, br) { var x = ax - bx, y = ay - by, r = ar + br; return x * x + y * y < r * r; }
  function kampf(dt, sp) {
    var r = G.run, i, j, zf = r.power.zeit > 0 ? .5 : 1; schuss = schuss.filter(function (b) {
      b.t += dt; var f = b.feind ? zf : 1; if (b.ziel && b.ziel.hp > 0) { var w = Math.atan2(b.ziel.y - b.y, b.ziel.x - b.x), v = 18; b.vx = mix(b.vx, Math.cos(w) * v, dt * 9); b.vy = mix(b.vy, Math.sin(w) * v, dt * 9); }
      b.x += b.vx * dt * f; b.y += b.vy * dt * f; if (b.x > rechts() + 1 || b.x < W.view.camX - W.view.w / 2 - 1 || b.y < 0 || b.y > 14) return false;
      for (j = 0; j < POOL; j++) { var p = pipes[j]; if (p.active && Math.abs(p.x - b.x) < .8 && (b.y < p.c - p.gap / 2 || b.y > p.c + p.gap / 2)) { W.burst(b.x, b.y, 3, { c: b.feind ? '#ff4a2a' : '#ffd23c', form: F.funke, add: 1, k: 2, v0: 1, v1: 4, l: .25, s: .2 }); return false; } }
      if (b.feind) { if (kreis(b.x, b.y, b.r, 0, G.by, R * .82)) { schaden('schuss'); return false; } return true; }
      for (j = 0; j < gegner.length; j++) { var e = gegner[j]; if (b.hit.indexOf(e) < 0 && kreis(b.x, b.y, b.r + .1, e.x, e.y, e.r)) { b.hit.push(e); W.burst(b.x, b.y, 4, { c: '#ffd23c', form: F.funke, add: 1, k: 2.2, v0: 1, v1: 5, l: .25, s: .22 }); getroffen(e, 1); if (!b.stark) return false; } } return true; });
    for (i = gegner.length - 1; i >= 0; i--) { var e = gegner[i]; if (!e) continue; gegnerSchritt(e, dt * zf, sp); if (kreis(e.x, e.y, e.r * .85, 0, G.by, R * .85) && unverw <= 0) { schaden('vogel'); if (!e.boss && G.state === 'play') getroffen(e, 99); if (G.state !== 'play') return; } if (!e.boss && e.x < W.view.camX - W.view.w / 2 - 1.5) { gegner.splice(gegner.indexOf(e), 1); FS.zurueck(e.v); } }
    kraft = kraft.filter(function (k) { k.t += dt; k.x -= sp * .72 * dt; if (r.power.magnet > 0 || kreis(k.x, k.y, 1.5, 0, G.by, .3)) { k.x = mix(k.x, 0, dt * 4); k.y = mix(k.y, G.by, dt * 5); } else { k.y += Math.sin(k.t * 3) * dt * .4; luecke(k, dt); } if (kreis(k.x, k.y, k.r + .12, 0, G.by, R)) { k.v.visible = false; G.kraftGeben(k.art); return false; } if (k.x < W.view.camX - W.view.w / 2 - 1) { k.v.visible = false; return false; } return true; });
    for (var a in r.power) if (r.power[a] > 0) { r.power[a] -= dt; if (r.power[a] <= 0) ui().hud(true); } if (r.comboT > 0) { r.comboT -= dt; if (r.comboT <= 0) { r.combo = 0; ui().hud(); } }
  }
  function jagdSchritt(dt) {
    var r = G.run; r.phT += dt; schiessen(dt);
    if (r.ph === 'welle') { r.spawnT -= dt; if (r.rest > 0 && r.spawnT <= 0) { gegnerNeu(artWaehlen(r.welle)); r.rest--; r.spawnT = Math.max(.75, 2.1 - r.welle * .09) * rand(.7, 1.25); if (r.welle > 2 && r.rest > 0 && Math.random() < .25) { gegnerNeu('kraehe'); r.rest--; } } if (!r.rest && !gegner.length) { r.score += 50; ui().pop(1.5, 8, 'Welle geschafft +50', '#9ff07a'); r.welle++; welleStart(); ui().hud(true); } }
    else if (r.ph === 'bossVor') { if (!pipes.some(function (p) { return p.active && p.x > -2; }) && r.phT > 1.5) { r.ph = 'boss'; bossNeu(); } }
    else if (r.ph === 'nachBoss' && r.phT > 3) { r.welle++; r.lastX = Math.max(r.lastX, rechts() + 2); welleStart(); ui().hud(true); }
  }
  function rohrPause() { var r = G.run; return r.mode === 'jagd' && (r.ph === 'bossVor' || r.ph === 'boss' || r.ph === 'nachBoss') || r.mode === 'live' && r.art !== 'schlag' && r.energie <= 0; }

  // ---------- TikTok: Impulse aus dem LIVE ----------
  /* sek = Flugzeit (Autoflug, Chat-Jagd) bzw. Stärke des Flügelschlags; wer = {name, pic} */
  G.impuls = function (sek, wer, chat) {
    var r = G.run; if (!r || r.mode !== 'live' || G.state === 'dead' || G.state === 'pause') return false; r.retter = wer; r.runde++;
    var f = CHAT[FS.liveSet && FS.liveSet.chat] || CHAT.mittel, g = chat ? sek * f.sek : sek;
    if (r.art === 'schlag') { if (sek >= 30) unverw = Math.max(unverw, Math.min(12, sek / 12)); G.flap(sek >= 8 ? 5.4 : 4.5); }
    else { r.energie = Math.min(3600, r.energie + g); if (G.state === 'ready') G.flap(FLAP); if (r.rast) { r.rast = false; r.flug = 0; G.flap(FLAP); sfx.power(); ui().banner((wer && wer.name || 'Der Chat') + ' weckt Rico!', 'Der nächste Flug beginnt'); } if (r.art === 'jagd') G.salve(chat ? 1 : Math.min(8, 2 + Math.floor(sek / 15))); }
    if (wer) fanDazu(wer); ui().pop(rand(-.6, .6), G.by + 1.2, r.art === 'schlag' ? 'Flap!' : '+' + Math.max(1, Math.round(g)) + ' s', '#25f4ee'); ui().hud(); return true;
  };
  // Zuschauer fliegen als kleine Vögel mit Namensschild hinter Rico her
  function fanDazu(w) { var f = fans.filter(function (q) { return q.key === w.key; })[0]; if (f) { f.l = 45; f.jub = 1; return; } if (fans.length >= (W.view.hoch ? 4 : 7)) { fans.sort(function (a, b) { return a.l - b.l; }); FS.zurueck(fans.shift().v); } var pl = 0; while (fans.some(function (q) { return q.pl === pl; })) pl++; var h = 0; for (var i = 0; i < w.key.length; i++) h = (h * 31 + w.key.charCodeAt(i)) >>> 0; fans.push({ key: w.key, name: w.name, pic: w.pic, v: FS.fanNetz(h % 8), l: 45, pl: pl, x: W.view.camX - W.view.w / 2 - 2, y: G.by + 2, t: rand(0, 6), jub: 1 }); sfx.gast(); }
  G.fans = function () { return fans; };
  function fanSchritt(dt) { var v = W.view, links = v.camX - v.w / 2; fans = fans.filter(function (f) { f.l -= dt; f.t += dt; f.jub = Math.max(0, f.jub - dt * 1.2); var weg = f.l < 1.5, pl = f.pl, reihe = v.hoch ? pl : pl % 4, zx = weg ? links - 3 : v.hoch ? links + 1 + (pl % 2) * 1.1 : Math.max(links + 1.2, -2.2 - (pl >> 2) * 2.4 - (pl % 2) * .9), zy = clamp(G.by + (v.hoch ? -1.7 - reihe * 1.15 : 2.7 - reihe * 1.35 + (pl >> 2) * .5), v.hoch ? .6 + (3 - reihe) * 1.15 : .8, 12) + Math.sin(f.t * 2.4) * .22; f.x = mix(f.x, zx, 1 - Math.exp(-dt * 2.2)); f.y = mix(f.y, zy, 1 - Math.exp(-dt * 2.6)); if (f.l <= 0) { FS.zurueck(f.v); return false; } return true; }); }
  var GEGNERN = ['kraehe', 'taucher', 'kraehe', 'eule', 'blitz', 'panzer'];
  function liveSchritt(dt) {
    var r = G.run; if (r.art === 'schlag') return;
    if (!r.rast) { var vor = r.energie; r.energie = Math.max(0, r.energie - dt); if (vor > 8 && r.energie <= 8) ui().hud(true); }
    if (r.energie <= 0 && !r.rast && !pipes.some(function (p) { return p.active && p.x > -1.9; })) { r.rast = true; r.fluege = (r.fluege || 0) + 1; ui().landung(r); }
    if (r.art === 'jagd' && !r.rast) { r.gegnerT -= dt; if (r.gegnerT < 0 && gegner.length < 5) { r.gegnerT = rand(2.2, 4); r.welle = 2 + Math.floor(r.passed / 12); var n = FS.liveName && FS.liveName(); gegnerNeu(GEGNERN[Math.random() * Math.min(6, 2 + r.welle) | 0], n); } }
  }

  // ---------- Rechenschritt ----------
  function rechteck(cy, x0, x1, y0, y1) { var nx = clamp(0, x0, x1), ny = clamp(cy, y0, y1), dy = cy - ny; return nx * nx + dy * dy < R * R; }
  function schritt(dt) {
    t += dt; kick = Math.max(0, kick - dt * 3); unverw = Math.max(0, unverw - dt); var r = G.run, st = G.state;
    if (st === 'menu' || st === 'ready') { G.by = 5.5 + Math.sin(t * 3) * .25; if (r && r.mode === 'live') fanSchritt(dt); return; }
    if (st === 'won') { G.by += (5.5 - G.by) * Math.min(1, dt * 3); G.vy = 0; if (FS.ziel.visible) FS.ziel.position.x -= tempo * dt; return; }
    if (st === 'dead') { deadT += dt; G.vy = Math.max(G.vy - GRAV * dt, -16); var hoch = G.by > .5; G.by = Math.max(W.id === 0 && deadT < 1.1 && G.vy < -6 ? -.5 : W.id === 0 ? mix(G.by, .3 + Math.sin(t * 2.6) * .07, Math.min(1, dt * 5)) : R * .9, G.by + G.vy * dt); if (hoch && G.by <= .5) { W.wackeln(.5); if (W.id === 0) { sfx.platsch(); W.burst(0, .1, 40, { farben: ['#bfe9f2', '#ffffff'], form: F.glut, v0: 2, v1: 7, dy: 4, l: .9, s: .3, g: 14 }); } else W.burst(0, .2, 16, { c: W.id === 3 ? '#ffffff' : '#d8c8a8', form: F.rauch, v0: 1, v1: 4, dy: 1.5, l: .8, s: .9, a: .6 }); } if (deadT > 1.25 && !r.fertig) { r.fertig = true; ende(); } return; }
    if (st !== 'play') return;

    // Rico
    if (r.mode === 'live' && r.rast) { tempo = Math.max(0, tempo - dt * 2.6); G.vy = Math.max(G.vy - 8 * dt, -2.6); G.by = Math.max(R + .12, G.by + G.vy * dt); if (G.by <= R + .13) G.vy = 0; }
    else {
      if (r.art === 'schlag') { var f = CHAT[FS.liveSet && FS.liveSet.chat] || CHAT.mittel; G.vy = Math.max(G.vy - 7 * dt, -f.sink); G.by += G.vy * dt; var np = naechstes(), dach = np && np.x < 5 ? np.c + np.gap / 2 - R - .2 : 9.6; if (G.by > dach) { G.by = mix(G.by, dach, dt * 6); G.vy = Math.min(G.vy, 0); } }
      else { if (r.mode === 'live') autopilot(dt); G.vy = Math.max(G.vy - GRAV * dt, -14); G.by += G.vy * dt; }
      if (G.by > 12.4) { G.by = 12.4; G.vy = Math.min(G.vy, 0); }
      if (G.by - R <= 0) { G.by = R; if (r.mode === 'live' && r.art !== 'schlag') G.vy = FLAP; else if (unverw > 0) G.vy = r.art === 'schlag' ? 4 : FLAP; else if (schaden('boden')) return; else if (r.schild === false && unverw > 0) G.vy = FLAP; }
      var soll = r.cfg.speed * (r.power.zeit > 0 ? .55 : 1); tempo = mix(tempo, soll, Math.min(1, dt * (r.mode === 'live' || r.mode === 'jagd' ? 2.4 : 60)));
    }
    r.zeit += dt; var dx = tempo * dt, c = r.cfg; r.lastX -= dx;
    if (r.mode === 'endlos') c = r.cfg = endlosCfg(r.passed);
    var linie = rechts() + 2;
    if (r.mode === 'level' ? r.spawned < c.count : !rohrPause()) { while (r.lastX < linie && (r.mode !== 'level' || r.spawned < c.count)) if (!neuesRohr()) break; }
    else if (r.mode !== 'level') r.lastX = Math.max(r.lastX, rechts() + 3 - c.space);
    else if (r.mode === 'level' && r.finishX == null) { r.finishX = r.lastX + c.space; FS.ziel.position.set(r.finishX, 5.5, 0); FS.ziel.visible = true; }
    if (r.finishX != null) { r.finishX -= dx; FS.ziel.position.x = r.finishX; }

    for (var i = 0; i < POOL; i++) {
      var p = pipes[i]; if (!p.active) continue; p.x -= dx; if (p.amp) p.c = clamp(p.base + Math.sin(t * p.freq + p.ph) * p.amp, 1.3 + p.gap / 2, 9.7 - p.gap / 2);
      if (p.x < W.view.camX - W.view.w / 2 - 3) { p.active = false; p.n.visible = false; continue; }
      if (p.note && p.n.visible) { if (p.nx == null) { p.nx = 0; p.ny = 0; } var mag = r.power.magnet > 0 && p.x < 5; if (mag) { p.nx = mix(p.nx, -p.x, dt * 6); p.ny = mix(p.ny, G.by - p.c, dt * 6); } if (Math.abs(p.x + p.nx) < .75 && Math.abs(G.by - p.c - p.ny) < .8) { p.n.visible = false; r.noten++; sfx.note(r.noten); if (r.mode === 'endlos') r.score++; if (r.mode === 'jagd') r.score += 5; W.burst(p.x + p.nx, p.c + p.ny, 12, { c: '#ffc53d', form: F.funke, add: 1, k: 2, v0: 1, v1: 5, l: .55, s: .26 }); W.partikel({ x: 0, y: p.c + .5, vy: 2.4, l: .8, s: .5, c: '#ffd23c', k: 1.4, form: F.note, mit: .2 }); ui().hud(); } }
      if (Math.abs(p.x) < 1.4 && !p.hit) { var gb = p.c - p.gap / 2, gt = p.c + p.gap / 2; if (rechteck(G.by, p.x - .72, p.x + .72, -5, gb - .45) || rechteck(G.by, p.x - .9, p.x + .9, gb - .45, gb) || rechteck(G.by, p.x - .9, p.x + .9, gt, gt + .45) || rechteck(G.by, p.x - .72, p.x + .72, gt + .45, 40)) { if (unverw <= 0) { p.hit = r.leben > 1 || r.schild || r.mode === 'live'; if (schaden('rohr')) return; G.vy = G.by < p.c ? Math.max(G.vy, 4) : Math.min(G.vy, 0); } } }
      if (!p.passed && p.x + .9 < -R) { p.passed = true; p.nx = null; r.passed++; if (r.mode === 'live') { r.flug++; if (r.flug > S.live.flug) { S.live.flug = r.flug; r.rekord = true; } } else if (r.mode !== 'jagd') r.score++; else r.score += 2; sfx.punkt(); ui().hud(); if (r.mode === 'endlos' || r.mode === 'live') { if (r.mode === 'live') r.cfg = liveCfg(r.art, r.passed); var nw = r.mode === 'endlos' ? endlosCfg(r.passed).world : r.cfg.world; if (nw !== W.id) { W.setWelt(nw, true); FS.ton.welt = nw; ui().banner(FS.WELTEN[nw].name, r.passed + ' Rohre geschafft'); } } }
    }
    if (r.mode === 'jagd') jagdSchritt(dt); if (r.mode === 'live') { liveSchritt(dt); fanSchritt(dt); }
    if (r.mode === 'jagd' || r.art === 'jagd') kampf(dt, tempo); else if (kraft.length) kampf(dt, tempo);
    if (r.finishX != null && r.finishX < 0) sieg();
  }
  function sieg() {
    var r = G.run; G.state = 'won'; sfx.sieg(); r.sterne = 1 + (r.noten >= Math.ceil(r.notenMax / 2) ? 1 : 0) + (r.noten >= r.notenMax ? 1 : 0); S.stars[r.lv] = Math.max(S.stars[r.lv] | 0, r.sterne); S.unlocked = Math.max(S.unlocked, Math.min(10, r.lv + 1)); S.last = Math.min(10, r.lv + 1); FS.speichern();
    for (var i = 0; i < 4; i++) setTimeout(function () { W.burst(rand(-1, 5), rand(4, 9), 26, { farben: ['#ffc53d', '#ff5a3c', '#2ff3e0', '#ffffff'], form: F.stern, k: 1.3, v0: 2, v1: 8, l: 1.4, s: .3, g: 7, zieh: 1, dr: 5 }); }, i * 180); setTimeout(function () { if (G.state === 'won') ui().ende(r, true); }, 1100);
  }
  function ende() {
    var r = G.run; if (r.mode === 'endlos') { r.alt = S.endless; if (r.score > S.endless) { S.endless = r.score; r.rekord = true; } } if (r.mode === 'jagd') { r.alt = S.jagd.best; if (r.score > S.jagd.best) { S.jagd.best = r.score; r.rekord = true; } S.jagd.welle = Math.max(S.jagd.welle, r.welle); } FS.speichern(); ui().ende(r, false);
  }
  G.pause = function () { if (G.state !== 'play' && G.state !== 'ready') return; if (G.run.mode === 'live' && document.hidden) return; G.vorPause = G.state; G.state = 'pause'; feuer = false; ui().pause(true); };
  G.weiter = function () { if (G.state !== 'pause') return; G.state = G.vorPause || 'play'; last = performance.now(); ui().pause(false); };

  // ---------- Darstellung ----------
  var spurT = 0;
  function zeigen(dt) {
    var st = G.state, r = G.run, rast = r && r.rast, muede = r && r.mode === 'live' && r.art !== 'schlag' && r.energie < 6 && st === 'play';
    rico.position.set(0, G.by, st === 'dead' ? Math.min(1.5, deadT * 2.4) : 0); var ziel = st === 'play' && !rast ? clamp(G.vy * .062, -1.05, .42) : st === 'dead' ? (G.by < 1 && deadT > .6 ? .12 : -1.3) : Math.sin(t * 3) * .06; if (r && r.art === 'schlag' && st === 'play') ziel *= 1.6;
    neigung += (ziel - neigung) * (1 - Math.exp(-dt * (st === 'dead' ? 6 : 13))); var menue = st === 'menu'; rico.kipp.rotation.set(0, mix(-.42, menue ? -.72 + Math.sin(t * .7) * .12 : -.42, menue ? 1 : 0), neigung);
    if (st === 'dead' && G.by > 1) rico.kipp.rotation.x = deadT * 5; phase += dt * (rast ? 0 : st === 'dead' ? 4 : 11 + kick * 17); FS.schlag(rico, rast ? -.95 : st === 'dead' ? .9 : .12 + Math.sin(phase) * (.5 + kick * .45));
    var hu = 1 + kick * .07; rico.kipp.scale.set(1.24 / hu, 1.24 * hu, 1.24 / hu);
    blinzeln -= dt; if (blinzeln < -.14) blinzeln = rand(1.8, 4.5); rico.lid(st === 'dead' || rast ? 1 : blinzeln < 0 ? 1 : muede ? .55 : 0);
    rico.visible = !(unverw > 0 && st === 'play' && !(r && r.art === 'schlag' && unverw > 2.3) && Math.sin(t * 34) > .25); rico.blase.visible = !!(r && (r.schild || r.art === 'schlag' && unverw > 2.3)); rico.blase.material.uniforms.t.value = t;
    if (st === 'dead' && G.by < 1 && deadT > .7 && Math.random() < dt * 16) { var sw = t * 5 + (Math.random() < .5 ? 3.14 : 0); W.partikel({ x: .25 + Math.cos(sw) * .62, y: G.by + .95 + Math.sin(sw) * .14, z: 1.5 + Math.sin(sw) * .5, l: .4, s: .3, s2: .1, c: '#ffd23c', k: 1.6, form: F.stern, mit: 0 }); }
    if (rast && Math.random() < dt * 1.3) W.partikel({ x: .5, y: G.by + .7, vx: .5, vy: .9, l: 2, s: .2, s2: .5, c: '#ffffff', form: F.note, mit: 0 });
    // Windspur
    spurT -= dt; if (st === 'play' && !rast && spurT < 0 && W.quality) { spurT = .03; W.partikel({ x: -.62, y: G.by + rand(-.12, .12), z: rand(-.2, .2), l: .5, s: .34, s2: .05, c: r.power.schnell > 0 ? '#ff7a3c' : r.power.magnet > 0 ? '#ff4f7b' : '#ffe08a', k: 1.1, a: .4, add: 1, form: F.glut, mit: .9 }); }
    for (var i = 0; i < POOL; i++) { var p = pipes[i], n = noten[i]; if (!p.active) continue; if (n.visible) { n.position.set(p.x + (p.nx || 0), p.c + (p.ny || 0) + Math.sin(t * 2.4 + i) * .08, 0); n.rotation.y = Math.sin(t * 2.2 + i) * .9; } }
    W.rohre(pipes);
    gegner.forEach(function (e) { var v = e.v, s = Math.sin(e.t * (e.boss ? 6.5 : e.art === 'blitz' && e.ph === 2 ? 30 : 12)); v.position.set(e.x, e.y + (e.boss ? s * -.12 : 0), 0); FS.schlag(v, .15 + s * .75); v.kipp.rotation.y = Math.PI + .5; v.kipp.rotation.z = e.boss ? (e.ph === 'ramm' ? .1 : e.ph === 'ziel' ? -.3 : Math.sin(e.t * 1.3) * .08) : clamp((e.y - (e.py == null ? e.y : e.py)) * 6, -.5, .5); e.py = e.y; var b = e.blitz; v.netz.material.emissive.setRGB(b * 1.4, b * .9, b * .6); });
    kraft.forEach(function (k) { k.v.position.set(k.x, k.y, 0); k.v.ring.rotation.set(Math.sin(t * 1.4) * .7, t * 2, 0); }); FS.schuesse(schuss);
    fans.forEach(function (f) { f.v.position.set(f.x, f.y, -1.1); FS.schlag(f.v, .1 + Math.sin(f.t * 16) * .8); f.v.kipp.rotation.z = f.jub > 0 ? Math.sin(f.jub * 12) * .5 : 0; });
    if (FS.ziel.visible) { FS.ziel.children[0].rotation.z = t; FS.ziel.scale.setScalar(1 + Math.sin(t * 4) * .03); }
    var fx = W.fx; fx.rot.value = Math.max(0, fx.rot.value - dt * 1.7); fx.ca.value = mix(fx.ca.value, st === 'dead' && !r.fertig ? .04 : r && r.boss && r.boss.ph === 'ramm' ? .04 : .012, dt * 5); fx.grau.value = mix(fx.grau.value, r && r.fertig && st === 'dead' ? .22 : rast ? .2 : 0, dt * 3); fx.vig.value = mix(fx.vig.value, r && r.power.zeit > 0 ? 1.1 : .5, dt * 4);
  }

  // ---------- Bildrate beobachten, notfalls Grafik senken ----------
  var pn = 0, ps = 0; function leistung(dt) { if (S.grafik !== 'auto' || G.state !== 'play' || !W.quality) { pn = ps = 0; return; } ps += dt; if (++pn < 100) return; var a = ps / pn; pn = ps = 0; if (a > 1 / 43) W.setQuality(W.quality - 1); }
  G.grafik = function () { var h = navigator.hardwareConcurrency || 4, tv = /TV|Tizen|Web0S|AFT/i.test(navigator.userAgent); W.setQuality(S.grafik === 'hoch' ? 2 : S.grafik === 'mittel' ? 1 : S.grafik === 'niedrig' ? 0 : tv || h < 4 ? 1 : 2); };

  // ---------- Schleife ----------
  var last = performance.now(), rest = 0, laeuft = false;
  function bild(now) { requestAnimationFrame(bild); var dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; if (FS.eingabe) FS.eingabe(dt); tick(dt, true); leistung(dt); }
  // Auch für Tests: G.vor(sekunden) rechnet ohne Bild weiter
  function tick(dt, malen) {
    if (G.state !== 'pause') { if (zeitlupeT > 0) { zeitlupeT -= dt; if (zeitlupeT <= 0) zeitlupe = 1; } var d = dt * zeitlupe; rest += d; var n = 0; while (rest >= STEP && n++ < 24) { schritt(STEP); rest -= STEP; } if (n >= 24) rest = 0; var st = G.state; W.schritt(d, st === 'dead' ? 0 : st === 'menu' ? 2.4 : tempo); zeigen(d); }
    W.kamera(dt, G.state === 'menu', G.by, G.state === 'dead' ? Math.min(1, .25 + deadT * .7) : G.run && G.run.rast ? .35 : 0); if (malen) { W.zeichnen(); if (FS.ui.bild) FS.ui.bild(dt); }
  }
  G.vor = function (s, ohneBild) { for (var i = 0; i < s * 60; i++) tick(1 / 60, false); if (ohneBild) return; W.zeichnen(); FS.ui.bild(1 / 60); };
  G.los = function () { if (laeuft) return; laeuft = true; G.grafik(); W.setWelt(0); G.menue(); if (window.FS_FOTO) { G.vor(.1); return; } last = performance.now(); requestAnimationFrame(bild); };
  window.__flattersturm = G;
})();
