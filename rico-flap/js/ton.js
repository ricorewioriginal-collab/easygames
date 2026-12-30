/* Flattersturm – Ton: Geräusche und Musik, komplett im Browser erzeugt (keine Dateien). */
(function () {
  'use strict';
  var FS = window.FS, ac = null, aus = null, mus = null, sfxBus = null, rausch = null;
  var S = FS.ton = { ton: true, musik: true };
  function start() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      var comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ac.destination); aus = ac.createGain(); aus.connect(comp); sfxBus = ac.createGain(); sfxBus.gain.value = .9; sfxBus.connect(aus); mus = ac.createGain(); mus.gain.value = 0; mus.connect(aus);
      var b = rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; laut(); }
    if (ac.state === 'suspended') ac.resume(); return ac;
  }
  S.start = start;
  function laut() { if (!ac) return; mus.gain.setTargetAtTime(S.musik ? .34 : 0, ac.currentTime, .15); sfxBus.gain.setTargetAtTime(S.ton ? .9 : 0, ac.currentTime, .05); }
  S.setzen = function (t, m) { S.ton = t; S.musik = m; laut(); };
  S.pause = function (p) { if (ac) try { p ? ac.suspend() : ac.resume(); } catch (e) {} };
  function osz(bus, typ, f1, f2, t, l, v, an) { var o = ac.createOscillator(), g = ac.createGain(); o.type = typ; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (an || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(g); g.connect(bus); o.start(t); o.stop(t + l + .03); }
  function luft(bus, typ, f1, f2, q, t, l, v, an) { var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rausch; s.loop = true; f.type = typ; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (an || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + l); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * .5); s.stop(t + l + .03); }
  function fx(f) { return function (a) { if (!S.ton || !start()) return; f(ac.currentTime + .001, a || 0); }; }
  var B = function () { return sfxBus; };
  FS.sfx = {
    flap: fx(function (t) { luft(B(), 'bandpass', 500, 1500, 1.1, t, .13, .34, .02); osz(B(), 'sine', 300, 520, t, .1, .1); }),
    punkt: fx(function (t) { osz(B(), 'triangle', 880, 880, t, .1, .13); osz(B(), 'triangle', 1318, 1318, t + .06, .16, .12); }),
    note: fx(function (t, n) { var f = [784, 880, 988, 1175, 1318, 1568][n % 6]; osz(B(), 'sine', f, f, t, .3, .17); osz(B(), 'sine', f * 2, f * 2, t, .2, .07); osz(B(), 'triangle', f * 1.5, f * 1.5, t + .07, .28, .1); }),
    schuss: fx(function (t) { osz(B(), 'square', 1250, 330, t, .085, .042); osz(B(), 'sine', 900, 240, t, .09, .1); }),
    treffer: fx(function (t) { osz(B(), 'triangle', 520, 210, t, .07, .16); luft(B(), 'highpass', 2600, 1800, .7, t, .05, .1); }),
    weg: fx(function (t, n) { var f = 300 * Math.pow(1.122, Math.min(n, 9)); osz(B(), 'square', f, f * 2.1, t, .13, .06); luft(B(), 'bandpass', 1900, 400, .8, t, .24, .32); osz(B(), 'triangle', f * 2, f * 3, t + .05, .13, .11); }),
    autsch: fx(function (t) { osz(B(), 'sawtooth', 260, 60, t, .32, .15); osz(B(), 'sine', 130, 38, t, .42, .5); luft(B(), 'lowpass', 2200, 220, .8, t, .34, .45); }),
    platsch: fx(function (t) { luft(B(), 'bandpass', 900, 260, .7, t, .6, .55, .02); osz(B(), 'sine', 190, 60, t, .3, .3); }),
    power: fx(function (t) { [523, 659, 784, 1047, 1318].forEach(function (f, i) { osz(B(), 'triangle', f, f, t + i * .05, .2, .12); }); }),
    schild: fx(function (t) { osz(B(), 'sine', 300, 920, t, .35, .18); osz(B(), 'sine', 450, 1380, t + .03, .35, .1); }),
    klirr: fx(function (t) { [2100, 2700, 3300, 1650].forEach(function (f, i) { osz(B(), 'sine', f, f * .93, t + i * .02, .28, .08); }); luft(B(), 'highpass', 4000, 6000, .8, t, .18, .16); }),
    bombe: fx(function (t) { osz(B(), 'sine', 150, 28, t, 1, .8); luft(B(), 'lowpass', 2800, 90, .7, t, .9, .6); }),
    warnung: fx(function (t) { for (var i = 0; i < 3; i++) { osz(B(), 'sawtooth', 220, 330, t + i * .42, .3, .1, .03); osz(B(), 'sawtooth', 223, 333, t + i * .42, .3, .1, .03); } }),
    sieg: fx(function (t) { [523, 659, 784, 1047, 784, 1047, 1318].forEach(function (f, i) { osz(B(), 'triangle', f, f, t + i * .1, .32, .15); osz(B(), 'square', f / 2, f / 2, t + i * .1, .2, .03); }); }),
    rekord: fx(function (t) { [659, 784, 988, 1318, 1568].forEach(function (f, i) { osz(B(), 'triangle', f, f, t + i * .08, .45, .13); osz(B(), 'sine', f * 2, f * 2, t + i * .08, .4, .05); }); }),
    klick: fx(function (t) { osz(B(), 'triangle', 620, 880, t, .06, .1); }),
    zaehl: fx(function (t, n) { osz(B(), 'square', 500 + n * 30, 500 + n * 30, t, .03, .025); }),
    gast: fx(function (t) { osz(B(), 'sine', 1400, 2300, t, .09, .1); osz(B(), 'sine', 1700, 2700, t + .11, .11, .09); }),
    geschenk: fx(function (t) { [784, 988, 1175, 1568].forEach(function (f, i) { osz(B(), 'sine', f, f, t + i * .07, .5, .15); osz(B(), 'triangle', f * 2, f * 2, t + i * .07, .3, .05); }); })
  };

  // ---------- Musik: 16 Schritte je Takt, vier Akkorde, je Welt eigene Tonart, Tempo und Klangfarbe ----------
  var STUECK = [
    { bpm: 112, a: [[45, 0], [41, 1], [48, 1], [43, 1]], m: [0, 4, 7, 11, 7, 4, 12, 7], w: 'triangle' }, { bpm: 108, a: [[50, 1], [47, 0], [43, 1], [45, 1]], m: [0, 7, 12, 7, 16, 12, 7, 4], w: 'sine' },
    { bpm: 118, a: [[40, 0], [41, 1], [40, 0], [38, 0]], m: [0, 1, 4, 7, 8, 7, 4, 1], w: 'sawtooth' }, { bpm: 104, a: [[42, 0], [38, 1], [45, 1], [40, 1]], m: [12, 7, 4, 7, 14, 11, 7, 4], w: 'sine' }, { bpm: 124, a: [[45, 0], [45, 0], [41, 1], [43, 1]], m: [0, 12, 7, 12, 3, 12, 10, 7], w: 'sawtooth' }
  ], schritt = 0, naechst = 0; S.stufe = 0; S.welt = 0;
  var hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  function takt(s, t) {
    var st = STUECK[S.welt], i = s % 16, ak = st.a[Math.floor(s / 16) % 4], dur = ak[1], k = S.stufe, terz = dur ? 4 : 3, sek = 60 / st.bpm / 4;
    if (i === 0) [0, terz, 7].forEach(function (n) { osz(mus, 'triangle', hz(ak[0] + 12 + n), hz(ak[0] + 12 + n), t, sek * 15, .085, .25); osz(mus, 'sine', hz(ak[0] + 24.06 + n), hz(ak[0] + 24.06 + n), t, sek * 14, .035, .4); });
    if (k > 0 ? [0, 3, 6, 8, 11, 14].indexOf(i) >= 0 : i % 8 === 0) { osz(mus, 'triangle', hz(ak[0] - 12 + (i === 14 ? 7 : 0)), hz(ak[0] - 12 + (i === 14 ? 7 : 0)), t, sek * 2.4, .36); if (k > 0) osz(mus, 'sawtooth', hz(ak[0]), hz(ak[0]), t, sek * 1.4, .035); }
    if (i % 2 === 0) { var n = st.m[(i / 2 + Math.floor(s / 32) * 3) % 8]; if (!dur && n % 12 === 4) n--; if (n === 11 && !dur) n = 10; var f = hz(ak[0] + 24 + n); osz(mus, st.w, f, f, t, sek * 2.2, st.w === 'sawtooth' ? .035 : .085); if (S.welt !== 2) osz(mus, 'sine', f, f, t + sek * 3, sek * 2, .03); }
    if (k > 0) { if (i % 4 === 0 && (k > 1 || i % 8 === 0)) osz(mus, 'sine', 135, 42, t, .17, .6); if (i % 8 === 4) { luft(mus, 'bandpass', 1900, 1300, .7, t, .13, .3); osz(mus, 'triangle', 210, 150, t, .08, .12); } if (i % 2 === (k > 1 ? 0 : 0)) luft(mus, 'highpass', 8000, 9000, .7, t, i % 4 === 2 ? .07 : .03, .09); if (k > 1 && i % 2) luft(mus, 'highpass', 9000, 9500, .7, t, .022, .06); }
    if (k > 1 && i % 4 === 2) osz(mus, 'square', hz(ak[0] + 12 + [0, 7, 12, terz][(i >> 2)]), hz(ak[0] + 12 + [0, 7, 12, terz][(i >> 2)]), t, sek * 1.2, .04);
  }
  setInterval(function () { if (!ac || ac.state !== 'running' || !S.musik) { naechst = 0; return; } var t = ac.currentTime; if (naechst < t) { naechst = t + .06; } while (naechst < t + .22) { takt(schritt++, naechst); naechst += 60 / STUECK[S.welt].bpm / 4; } }, 60);
})();
