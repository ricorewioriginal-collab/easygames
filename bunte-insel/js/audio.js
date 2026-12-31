'use strict';
/* Bunte Insel – Sounds & Musik: echte lizenzfreie Tierstimmen/Effekte (kleine MP3 in sounds/, siehe LICENSES.txt, CC0/Public Domain, kein API-Schlüssel),
   alles andere und der Notfall-Ersatz (wenn eine Datei fehlt/offline) wird im Browser erzeugt (WebAudio). */
BI.audio = (function () {
  let wet = null, ctx = null, master = null, sfxBus = null, musBus = null, muted = false, musicOn = true;
  let eng = null, hornNodes = null, sirenNodes = null, trainNodes = null, melodyTimer = 0, mt = 0, beat = 0, last = 0;
  const PENT = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 784.0];

  /* Ruckelfrei: etwas größerer Audio-Puffer (latencyHint 'balanced' statt 'interactive' – Handys verschlucken sonst Töne, wenn das Bild kurz hakt),
     Begrenzer am Ende (viele Töne gleichzeitig übersteuern nicht mehr = kein Knacksen), höchstens MAXV Töne zugleich, ein gemeinsamer Rausch-Puffer
     statt neuer Puffer pro Geräusch, und im Hintergrund (Tab/App verdeckt) wird der Ton angehalten. */
  const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches, MAXV = COARSE ? 44 : 72;
  let live = 0, nbuf = null;
  const ended = () => { live--; };
  function voice(music) { if (live >= (music ? MAXV * .7 : MAXV)) return false; live++; return true; }
  function noiseBuf() { if (!nbuf) { nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nbuf; }
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC({ latencyHint: 'balanced' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; return; } }
    let out = ctx.destination;
    try { const c = ctx.createDynamicsCompressor(); c.threshold.value = -12; c.knee.value = 10; c.ratio.value = 6; c.attack.value = .004; c.release.value = .22; c.connect(ctx.destination); out = c; } catch (e) { }
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8 * (A._vol == null ? 1 : A._vol); master.connect(out);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = musicOn ? 0.5 : 0; musBus.connect(master);
    /* kleines Echo/Hall für helle Klänge (macht Sterne, Glocken & Fanfaren schöner) */
    wet = ctx.createGain(); wet.gain.value = .22; const dl = ctx.createDelay(.5), fb = ctx.createGain(), lp = ctx.createBiquadFilter(); dl.delayTime.value = .17; fb.gain.value = .32; lp.type = 'lowpass'; lp.frequency.value = 3200; wet.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
  }
  let hidSusp = false;
  function resume() { init(); if (ctx && ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) { const p = ctx.resume(); if (p && p.catch) p.catch(() => { }); } }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { if (ctx.state === 'running') { hidSusp = true; const p = ctx.suspend(); if (p && p.catch) p.catch(() => { }); } }
    else if (hidSusp) { hidSusp = false; const p = ctx.resume(); if (p && p.catch) p.catch(() => { }); }
  });
  function tone(f, dur, type, vol, slideTo, delay, bus) {
    if (!ctx || !voice(bus && bus !== sfxBus)) return;
    dur = Math.max(.03, dur || 0);
    const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain(); o.onended = ended;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus); if (wet && !bus && f >= 600 && type !== 'square' && type !== 'sawtooth') g.connect(wet); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, hp) { if (ctx) noiseTo(dur, vol, hp || 800, 0, sfxBus); }
  /* Rauschen aus dem gemeinsamen Puffer (zufälliger Startpunkt) – kein neuer Puffer pro Geräusch */
  function noiseTo(dur, vol, hp, delay, dest) {
    if (!voice(dest !== sfxBus)) return;
    const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf(); s.onended = ended; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5, dur + .02);
  }
  let amb = null;
  function soft(f, vol, dur, to) { /* weiches Rauschen (Bandpass) für Schritte und Wischgeräusche */
    if (!ctx || !voice(false)) return; const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf(); s.onended = ended; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * 3), t + Math.min(.012, dur * .4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .03); s.connect(b); b.connect(g); g.connect(sfxBus); s.start(t, Math.random() * .8, dur + .05);
  }
  function osc(type, f, vol, dest) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.value = vol; o.connect(g); g.connect(dest || sfxBus); o.start(); return { o, g }; }

  /* ---------- Bereichs-Musik: kleiner Step-Sequencer (Themen aus themes.js), alles im Browser erzeugt ---------- */
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, CHQ = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6] };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const noteM = t => { const m = /^([A-G])([#b]?)(\d)$/.exec(t); return m ? 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : 0; };
  const chordP = c => { const m = /^([A-G])([#b]?)(m7|maj7|m|7|dim)?$/.exec(c) || ['', 'C', '', '']; return { pc: (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, iv: CHQ[m[3] || ''] }; };
  function parseTheme(T) { if (!T.P) T.P = { ch: T.chords.map(chordP), lead: T.lead && T.lead.notes ? T.lead.notes.split(/\s+/).map(x => x === '.' ? 0 : noteM(x)) : [] }; return T.P; }
  let gBus = null, zArgs = null, zTimer = 0, zBus = null, zCur = null, zSw = 0, zStep = 0, zNext = 0;
  function noiseAt(dur, vol, hp, delay) { noiseTo(dur, vol, hp, delay, zBus); }
  function playStep(T, n, delay, sd) {
    const spb = T.spb || 16, P = parseTheme(T), s = n % spb, bar = (n / spb) | 0, ch = P.ch[bar % P.ch.length], d = delay + (T.swing && s % 4 === 2 ? T.swing * sd * 2 : 0), cn = k => 48 + ch.pc + ch.iv[k % ch.iv.length] + 12 * ((k / ch.iv.length) | 0);
    if (s === 0 && T.pad && T.pad.vol) for (let k = 0; k < ch.iv.length; k++) tone(mtof(cn(k)), sd * spb * .98, T.pad.type || 'sine', T.pad.vol, 0, d, zBus);
    if (T.bass) { const c = T.bass.pat[s]; if (c && c !== '.') { const b = 36 + ch.pc + (c === '5' ? 7 : c === 'o' ? 12 : 0); tone(mtof(b), sd * (T.bass.len || 2), T.bass.type || 'sine', T.bass.vol || .08, 0, d, zBus); } }
    if (T.arp) { const c = T.arp.pat[s]; if (c === '*') for (let k = 0; k < ch.iv.length; k++) tone(mtof(cn(k) + 12), sd * (T.arp.len || 1.5), T.arp.type || 'triangle', T.arp.vol || .03, 0, d, zBus); else if (c && c !== '.') tone(mtof(cn(+c - 1) + 12), sd * (T.arp.len || 2), T.arp.type || 'triangle', T.arp.vol || .03, 0, d, zBus); }
    if (P.lead.length) { const m = P.lead[n % P.lead.length]; if (m) { const L = T.lead; tone(mtof(m), sd * (L.len || 2), L.type || 'triangle', L.vol || .06, 0, d, zBus); if (L.bell) tone(mtof(m + 12), sd * (L.len || 2) * .8, 'sine', (L.vol || .06) * .3, 0, d, zBus); } }
    const D = T.drums; if (D) {
      if (D.k && D.k[s] === 'x') tone(150, .14, 'sine', D.kv || .1, 45, d, zBus);
      if (D.s && D.s[s] === 'x') noiseAt(.12, D.sv || .06, 1500, d);
      if (D.h && D.h[s] === 'x') noiseAt(.045, D.hv || .02, 6500, d);
    }
  }
  function zoneMusic(zone, night) {
    const now = ctx.currentTime, th = zone && BI.THEMES ? (BI.THEMES[zone] || BI.THEMES.insel) : null;
    if (!zBus) { zBus = ctx.createGain(); zBus.gain.value = 0; { const lp = ctx.createBiquadFilter(), wt = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3; zBus.connect(lp); lp.connect(musBus); try { const cv = ctx.createConvolver(), n = ctx.sampleRate * 1.6 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); } cv.buffer = ir; wt.gain.value = COARSE ? 0 : .3; if (!COARSE) { lp.connect(cv); cv.connect(wt); wt.connect(musBus); } } catch (e) { } } }
    if (th !== zCur) {
      if (!zCur) { zCur = th; zStep = 0; zNext = now + .1; zSw = 0; zBus.gain.setTargetAtTime(1.4, now, .3); }
      else if (!zSw) { zSw = now + .9; zBus.gain.setTargetAtTime(0, now, .22); }
      else if (now >= zSw) { zCur = th; zSw = 0; zStep = 0; zNext = now + .1; zBus.gain.setTargetAtTime(th ? 1.4 : 0, now, .3); }
    } else if (zSw) { zSw = 0; zBus.gain.setTargetAtTime(zCur ? 1.4 : 0, now, .2); }
    if (!zCur) return;
    if (zNext < now - 1) zNext = now + .05;
    const sd = 60 / (zCur.bpm * (night ? .85 : 1)) / 4; while (zNext < now + .6) { playStep(zCur, zStep, zNext - now, sd); zStep++; zNext += sd; }
  }

  const A = {
    resume,
    get muted() { return muted; },
    get musicOn() { return musicOn; },
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8 * A._vol; },
    _vol: 1, setVolume(v) { A._vol = BI.clamp(v, 0, 1); if (master) master.gain.value = muted ? 0 : 0.8 * A._vol; },
    setMusic(m) { musicOn = m; if (musBus) musBus.gain.value = m ? 0.5 * A._duck : 0; },
    _duck: 1, duck(f) { A._duck = BI.clamp(f, 0, 1); if (musBus && musicOn) musBus.gain.value = 0.5 * A._duck; }, /* Spielmusik leiser (z. B. wenn ein Radio-Stream läuft) */
    star() { tone(880, .12, 'triangle', .18); tone(1318, .18, 'triangle', .16, 0, .07); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .22, 'triangle', .2, 0, i * .1)); tone(1318, .5, 'sine', .15, 0, .4); },
    step() { tone(660, .1, 'triangle', .14); tone(990, .16, 'triangle', .14, 0, .08); },
    jump() { tone(300, .18, 'square', .06, 640); },
    hello() { tone(520, .1, 'triangle', .16); tone(700, .14, 'triangle', .16, 0, .09); },
    enter() { tone(220, .08, 'square', .08); tone(330, .1, 'square', .08, 0, .07); },
    leave() { tone(330, .08, 'square', .08); tone(220, .1, 'square', .08, 0, .07); },
    bump() { tone(110, .16, 'sawtooth', .16, 55); },
    splash() { tone(500, .25, 'sine', .1, 150); },
    /* Musik machen: Klavier, Xylophon, Trompete + Trommeln */
    inst(f, inst, vol) { /* echte Instrumentklänge aus Teiltönen: Klavier (Anschlag + Ausklingen), Xylophon (hell, kurz), Trompete (Blech mit Anschwellen + Vibrato) */
      if (!ctx) return; vol = vol || 1; const t = ctx.currentTime;
      const part = (fr, type, v, a, d, dly) => { if (!voice(false)) return; const o = ctx.createOscillator(), g = ctx.createGain(), s = t + (dly || 0); o.onended = ended; o.type = type; o.frequency.value = fr; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v * vol, s + a); g.gain.exponentialRampToValueAtTime(.0001, s + a + d); o.connect(g); g.connect(sfxBus); if (wet && fr >= 500) g.connect(wet); o.start(s); o.stop(s + a + d + .05); };
      if (inst === 1) { part(f * 2, 'sine', .3, .004, .55); part(f * 2 * 3.93, 'sine', .08, .002, .16); part(f * 2 * 9.2, 'sine', .02, .002, .06); }
      else if (inst === 2) {
        if (!voice(false)) return;
        const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(), lf = ctx.createOscillator(), lg = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.exponentialRampToValueAtTime(f * 6, t + .09); lp.frequency.exponentialRampToValueAtTime(f * 3, t + .6);
        lf.frequency.value = 5.5; lg.gain.value = f * .006; lf.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2 * vol, t + .05); g.gain.setValueAtTime(.2 * vol, t + .42); g.gain.exponentialRampToValueAtTime(.0001, t + .68);
        o.onended = ended; o.connect(lp); lp.connect(g); g.connect(sfxBus); o.start(t); lf.start(t); o.stop(t + .72); lf.stop(t + .72);
      }
      else { part(f, 'triangle', .3, .006, 1.1); part(f * 2, 'sine', .12, .004, .7); part(f * 3, 'sine', .05, .004, .4); part(f * 4, 'sine', .02, .003, .25); noise(.03, .05 * vol, 3000); }
    },
    kit(k, vol) { vol = vol || 1; if (k === 0) { tone(150, .22, 'sine', .45 * vol, 40); } else if (k === 1) { noise(.16, .3 * vol, 1200); tone(220, .1, 'triangle', .15 * vol, 120); } else if (k === 2) { noise(.06, .18 * vol, 6000); } else { tone(200, .3, 'sine', .35 * vol, 90); } },
    shutter() { noise(.05, .35, 2500); tone(1800, .04, 'square', .08); tone(900, .06, 'square', .08, 0, .07); },
    meow() { tone(620, .3, 'triangle', .12, 960); tone(900, .3, 'triangle', .1, 520, .28); },
    oink() { tone(190, .1, 'sawtooth', .12, 140); tone(170, .12, 'sawtooth', .12, 120, .14); },
    ribbit() { tone(190, .07, 'square', .09, 320); tone(230, .09, 'square', .09, 360, .1); },
    cluck() { tone(520, .07, 'square', .06, 430); tone(560, .06, 'square', .06, 450, .1); },
    neigh() { tone(500, .45, 'sawtooth', .07, 950); tone(950, .3, 'sawtooth', .06, 420, .4); },
    ia() { tone(300, .3, 'sawtooth', .08, 520); tone(520, .35, 'sawtooth', .08, 240, .3); },
    whistle() { tone(2400, .5, 'sine', .12, 2900); tone(2900, .3, 'sine', .08, 2400, .45); },
    swish() { noise(.08, .05, 1500); },
    moo() { tone(150, .6, 'sawtooth', .07, 110); },
    baa() { tone(380, .35, 'sawtooth', .05, 300); },
    hit() { tone(200, .09, 'square', .1, 80); tone(520, .05, 'triangle', .08, 260, .02); },
    pop() { tone(700, .08, 'sine', .12, 1100); },
    blow() { tone(900, .25, 'sine', .05, 1500); tone(1300, .2, 'sine', .03, 700, .08); },
    bubblePop() { tone(1500, .05, 'sine', .06, 600); },
    bigpop() { tone(220, .22, 'sawtooth', .1, 70); tone(1300, .12, 'sine', .08, 400); },
    inflate() { tone(300, .9, 'sine', .07, 900); },
    buy() { tone(784, .1, 'triangle', .14); tone(1046, .12, 'triangle', .14, 0, .09); tone(1568, .25, 'triangle', .12, 0, .18); },
        giggle() { [0, .1, .2, .3].forEach((d, i) => tone(700 + i * 90 + (i % 2) * 140, .09, 'triangle', .1, 0, d)); },
        cannon() { tone(70, .5, 'sine', .32, 25); tone(180, .25, 'sawtooth', .12, 50); tone(1400, .2, 'square', .03, 300, .02); },
    arr() { tone(160, .45, 'sawtooth', .1, 110); tone(200, .35, 'sawtooth', .07, 150, .12); },
    coins() { [0, .06, .12, .18, .24].forEach((d, i) => tone(1500 + i * 120, .12, 'triangle', .08, 0, d)); },
        bark() { tone(330, .11, 'sawtooth', .13, 210); tone(270, .1, 'square', .07, 160, .14); },
        bonk() { tone(140, .2, 'square', .2, 55); tone(520, .06, 'triangle', .08, 220); },
        splat() { tone(260, .14, 'sawtooth', .09, 80); tone(900, .05, 'square', .04, 300); },
    kick() { tone(190, .12, 'sine', .22, 60); },
    boing() { tone(180, .35, 'sine', .2, 760); },
    whoosh() { tone(250, .7, 'sawtooth', .04, 1700); },
    boom() { tone(90, .6, 'sine', .3, 30); tone(1500, .35, 'triangle', .05, 200); tone(2400, .2, 'square', .02, 400, .05); },
    ding() { tone(1046, .35, 'sine', .18); tone(784, .45, 'sine', .14, 0, .12); },
    pew() { tone(900, .12, 'square', .09, 300); tone(180, .08, 'triangle', .1); },
    squirt() { tone(2400, .09, 'sine', .05, 1200); tone(1500, .06, 'triangle', .04, 800, .03); },
    thwack() { tone(140, .14, 'triangle', .2, 60); tone(1200, .05, 'square', .05); },
    quack() { tone(520, .1, 'sawtooth', .09, 380); tone(470, .12, 'sawtooth', .08, 340, .1); },
    tin() { tone(1800, .12, 'square', .06, 1500); tone(2400, .18, 'sine', .06, 0, .03); },
    place() { tone(330, .08, 'square', .08); tone(520, .1, 'triangle', .1, 0, .06); },
    /* Tanz-Beat (vom Spiel pro Frame aufgerufen, solange getanzt wird) */
    dance(dt) {
      if (!ctx) return; A._dt = (A._dt || 0) + dt; if (A._dt < .24) return; A._dt -= .24; const n = (A._dn = (A._dn || 0) + 1) % 16;
      if (n % 4 === 0) tone(190, .15, 'sine', .26, 55);
      if (n % 2 === 1) tone(6500, .04, 'square', .03);
      if (n === 4 || n === 12) tone(330, .1, 'square', .06, 120);
      const bass = [98, 98, 0, 131, 98, 0, 147, 0, 110, 110, 0, 147, 110, 0, 165, 131][n]; if (bass) tone(bass, .2, 'sawtooth', .07);
      if (n % 2 === 0) tone(PENT[(n * 3 + 2) % PENT.length] * 2, .16, 'triangle', .05);
    },
    /* Motor: Typ bestimmt Klang, speed 0..1 */
    engine(kind, speed, on) {
      if (!ctx) return;
      if (!on) { if (eng) { eng.g.gain.setTargetAtTime(0, ctx.currentTime, .1); const e = eng; eng = null; setTimeout(() => { try { e.o.stop(); e.o2.stop(); if (e.lfo) e.lfo.stop(); } catch (x) { } }, 400); } return; }
      if (!eng || eng.kind !== kind) {
        if (eng) { try { eng.o.stop(); eng.o2.stop(); if (eng.lfo) eng.lfo.stop(); } catch (x) { } }
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; const g = ctx.createGain(); g.gain.value = 0;
        const o = ctx.createOscillator(), o2 = ctx.createOscillator();
        o.type = kind === 'bike' ? 'sawtooth' : 'triangle'; o2.type = 'square';
        o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o.start(); o2.start();
        eng = { kind, o, o2, f, g };
        if (kind === 'heli') { const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 13; lg.gain.value = .05; lfo.connect(lg); lg.connect(g.gain); lfo.start(); eng.lfo = lfo; o.type = 'sawtooth'; }
      }
      const base = { cycle: 40, bike: 70, car: 50, tractor: 36, train: 30, heli: 52 }[kind] || 50, k = { cycle: 1.2, bike: 2.8, car: 2.2, tractor: 1.3, train: 1.0, heli: .5 }[kind] || 2;
      const fr = base * (1 + speed * k), t = ctx.currentTime;
      if (eng.lt && t - eng.lt < .05 && Math.abs(fr - eng.lf) < 2) return; eng.lt = t; eng.lf = fr; /* höchstens ~20 Änderungen pro Sekunde */
      eng.o.frequency.setTargetAtTime(fr, t, .08); eng.o2.frequency.setTargetAtTime(fr * .5, t, .08);
      eng.f.frequency.setTargetAtTime(350 + speed * 700, t, .1);
      eng.g.gain.setTargetAtTime(kind === 'cycle' ? .015 + speed * .015 : .07 + speed * .06, t, .1);
    },
    horn(kind, on) {
      if (!ctx) return;
      if (!on) { if (hornNodes) { const h = hornNodes; hornNodes = null; h.g.gain.setTargetAtTime(0, ctx.currentTime, .03); setTimeout(() => { try { h.a.o.stop(); h.b.o.stop(); } catch (x) { } }, 200); } return; }
      if (hornNodes) return;
      const fr = { bell: [1760, 2349], car: [392, 494], bus: [196, 247], bike: [700, 700], tractor: [165, 208], train: [440, 587], truck: [262, 330] }[kind] || [392, 494];
      const g = ctx.createGain(); g.gain.value = .0001; g.connect(sfxBus); g.gain.setTargetAtTime(.14, ctx.currentTime, .01);
      const a = osc(kind === 'train' ? 'sawtooth' : kind === 'bell' ? 'sine' : 'square', fr[0], .5, g), b = osc(kind === 'train' || kind === 'bell' ? 'sine' : 'square', fr[1], .5, g);
      hornNodes = { a, b, g };
    },
    melody() { // Eiswagen-Lied
      if (!ctx || melodyTimer > ctx.currentTime) return;
      const n = [523, 523, 659, 784, 659, 523, 587, 659, 523]; melodyTimer = ctx.currentTime + 2.2;
      n.forEach((f, i) => tone(f, .22, 'triangle', .16, 0, i * .22));
    },
    siren(kind, on) {
      if (!ctx) return;
      if (!on) { if (sirenNodes) { const s = sirenNodes; sirenNodes = null; s.g.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => { try { s.o.stop(); } catch (x) { } }, 300); } return; }
      if (!sirenNodes) { const g = ctx.createGain(); g.gain.value = 0; g.connect(sfxBus); const o = ctx.createOscillator(); o.type = 'triangle'; o.connect(g); o.start(); g.gain.setTargetAtTime(.1, ctx.currentTime, .05); sirenNodes = { o, g, kind }; }
      const t = performance.now() / 1000; if (kind === 'pup') kind = ['police', 'ambulance', 'fire'][Math.floor(t / 2.4) % 3]; /* Fellnasen-Mobil: Mix aus Polizei, Rettung und Feuerwehr */
      const lo = kind === 'fire' ? 560 : 650, hi = kind === 'fire' ? 840 : 960, per = kind === 'ambulance' ? .55 : kind === 'fire' ? 1.4 : .7;
      const f = kind === 'fire' ? lo + (hi - lo) * (.5 + .5 * Math.sin(t * BI.TAU / per)) : ((t % per) < per / 2 ? lo : hi);
      if (Math.abs(f - (sirenNodes.lf || 0)) < 4 && ctx.currentTime - (sirenNodes.lt || 0) < .25) return; sirenNodes.lf = f; sirenNodes.lt = ctx.currentTime;
      sirenNodes.o.frequency.setTargetAtTime(f, ctx.currentTime, .02);
    },
    water(on) {
      if (!ctx) return;
      if (!on) { if (A._w) { const w = A._w; A._w = null; w.g.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => { try { w.s.stop(); } catch (x) { } }, 300); } return; }
      if (A._w) return;
      const s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; const g = ctx.createGain(); g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); g.gain.setTargetAtTime(.12, ctx.currentTime, .05); A._w = { s, g };
    },
    /* Klänge für Mini-Spiele (eigener Bus, wird von der Bereichs-Musik nicht ausgeblendet) */
    /* Schritte und Landung je Untergrund: kurzes, gefiltertes Rauschen + dumpfer Tritt */
    footstep(k, v, side) { if (!ctx || muted) return; const S = { grass: [900, .05, .06, 90], sand: [1700, .045, .08, 75], stone: [2400, .035, .035, 150], wood: [700, .05, .045, 175], water: [600, .12, .14, 210] }[k] || [900, .05, .06, 90], r = (side ? 1.08 : .94) * (.95 + Math.random() * .1);
      soft(S[0] * r, S[1] * v, S[2]); tone(S[3] * r, .07, 'sine', .07 * v, S[3] * .55); if (k === 'water') tone(420 * r, .12, 'sine', .04 * v, 820); },
    land(k, f) { if (!ctx || muted) return; A.footstep(k, .9 + f, 0); tone(120, .16, 'sine', .1 + f * .14, 48); },
    ui(k) { if (!ctx || muted) return; if (k === 'move') tone(740, .045, 'sine', .035); else if (k === 'tap') { tone(620, .06, 'sine', .09, 780); soft(3200, .02, .02); } else if (k === 'back') { tone(620, .07, 'sine', .08, 430); } else { tone(523, .09, 'triangle', .1); tone(784, .16, 'triangle', .1, 0, .06); } },
    travel() { if (!ctx || muted) return; soft(500, .12, .9, 2600); [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .3, 'sine', .06, 0, .12 + i * .07)); },
    place2(first) { if (!ctx || muted) return; (first ? [659, 784, 988, 1318] : [784, 988]).forEach((f, i) => tone(f, .5, 'sine', .07, 0, i * .11)); },
    /* Natur: Brandung (an- und abschwellend) und Wind als Schleifen, Vögel und Grillen als einzelne Rufe */
    ambience(o) {
      if (!ctx || muted) return; const t = ctx.currentTime;
      if (!amb) { const mk = (type, f) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf(); s.loop = true; s.playbackRate.value = .6; b.type = type; b.frequency.value = f; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(sfxBus); s.start(); return { b, g }; }; amb = { sea: mk('lowpass', 650), wind: mk('bandpass', 420) }; }
      amb.sea.g.gain.setTargetAtTime(o.sea * (.05 + .045 * Math.sin(t * .75)), t, .5); amb.sea.b.frequency.setTargetAtTime(560 + 260 * Math.sin(t * .75), t, .5);
      amb.wind.g.gain.setTargetAtTime(o.wind * .09, t, .5); amb.wind.b.frequency.setTargetAtTime(320 + o.wind * 700, t, .5);
      if (o.birds && Math.random() < .13) { const f = 2100 + Math.random() * 1500, n = 2 + (Math.random() * 4 | 0), v = .012 + Math.random() * .016; for (let i = 0; i < n; i++) tone(f * (1 + .1 * (i % 2)), .09, 'sine', v, f * (1.25 - .3 * (i % 3)), i * .13); }
      if (o.crickets && Math.random() < .3) for (let i = 0; i < 4; i++) tone(4300, .035, 'sine', .012, 0, i * .055);
    },
    now() { return ctx ? ctx.currentTime : 0; },
    note(f, dur, type, vol, delay, slide) { if (!ctx || muted) return; if (!gBus) { gBus = ctx.createGain(); gBus.gain.value = 1.4; gBus.connect(musBus); } tone(f, dur, type || 'triangle', vol || .1, slide || 0, delay || 0, gBus); },
    drum(k, delay) { if (!ctx || muted) return; if (!gBus) { gBus = ctx.createGain(); gBus.gain.value = 1.4; gBus.connect(musBus); } const d = delay || 0; if (k === 'k') tone(150, .14, 'sine', .22, 45, d, gBus); else if (k === 's') noiseTo(.12, .1, 1500, d, gBus); else noiseTo(.045, .035, 6500, d, gBus); },
    /* sanfte Hintergrundmusik: zufällige Pentatonik-Melodie */
    music(dt, night, zone) {
      if (!ctx || !musicOn || muted) return;
      if (zone !== undefined && BI.THEMES) { zArgs = [zone, night]; if (!zTimer) zTimer = setInterval(() => { if (ctx && musicOn && !muted && zArgs) zoneMusic(zArgs[0], zArgs[1]); }, 80); return; } /* eigener Timer: die Musik läuft auch bei wenig Bildern pro Sekunde rund */
      mt += dt;
      const step = night ? .75 : .55;
      if (mt < step) return; mt -= step; beat++;
      if (beat % 8 === 0) { const root = [130.8, 146.8, 164.8, 196][(beat >> 3) % 4]; tone(root, 2.2, 'sine', .07, 0, 0, musBus); tone(root * 1.5, 2.2, 'sine', .035, 0, 0, musBus); }
      if (Math.random() < .62) { const f = PENT[(Math.random() * PENT.length) | 0]; tone(f, .5, 'triangle', .05, 0, 0, musBus); if (Math.random() < .2) tone(f * 2, .3, 'sine', .02, 0, .12, musBus); }
    },
    /* Vorlesen: eingebaute Browser-Stimme (kostenlos, offline, kein Laden). Beste deutsche Stimme wird automatisch gewählt. */
    voiceOn: true,
    speak(txt) {
      const ss = window.speechSynthesis; if (!A.voiceOn || muted || !ss || !txt || typeof SpeechSynthesisUtterance === 'undefined') return;
      const currentLang = (window.BunteInselI18n && window.BunteInselI18n.language) || 'de';
      const translated = currentLang === 'en' && window.BunteInselI18n ? window.BunteInselI18n.t(String(txt)) : String(txt);
      const clean = String(translated).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}→➤✔✖]/gu, ' ').replace(/[„“"]/g, '').replace(/\s+/g, ' ').trim(); if (clean.length < 4 || clean === A._said && ss.speaking) return;
      A._said = clean; A._want = clean; A._wantLang = currentLang === 'en' && window.BunteInselI18n && BunteInselI18n.looksGerman && translated === String(txt) && BunteInselI18n.looksGerman(clean) ? 'de' : currentLang; /* nichts übersetzt → lieber deutsche Stimme als Kauderwelsch */
      if (A._spT) return; /* mehrere Aufrufe kurz hintereinander: nur der letzte wird gesprochen (Chrome verschluckt speak() direkt nach cancel()) */
      A._spT = setTimeout(() => {
        A._spT = 0; const t = A._want, voiceLang = A._wantLang === 'en' ? 'en-US' : 'de-DE'; A._want = ''; if (!t || !A.voiceOn || muted) return;
        try {
          if (ss.speaking || ss.pending) ss.cancel();
          if (ss.paused) ss.resume();
          if (!A._v || !A._v.lang || !A._v.lang.toLowerCase().startsWith(voiceLang.slice(0,2))) { A._v = null; const vs = ss.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(voiceLang.slice(0,2))); if (vs.length) { const sc = v => (/natural|neural|online/i.test(v.name) ? 6 : 0) + (/google|anna|petra|katja|marlene|vicki|amala|seraphina|yannick/i.test(v.name) ? 3 : 0) + (v.lang === voiceLang ? 2 : 0) + (v.localService ? 1 : 0); A._v = vs.sort((a, b) => sc(b) - sc(a))[0]; } }
          const u = new SpeechSynthesisUtterance(t); u.lang = voiceLang; if (A._v) u.voice = A._v; u.rate = .92; u.pitch = 1.12; u.volume = 1;
          u.onerror = e => { if (A._v && e && e.error !== 'canceled' && e.error !== 'interrupted') { A._v = null; A._bad = (A._bad || 0) + 1; if (A._bad < 3 && A.voiceOn) { const u2 = new SpeechSynthesisUtterance(t); u2.lang = voiceLang; try { ss.speak(u2); } catch (x) { } } } };
          A._u = u; ss.speak(u); /* Referenz halten (sonst räumt Chrome die Äußerung manchmal vorzeitig weg) */
        } catch (e) { }
      }, 90);
    },
    setVoice(on) { A.voiceOn = on; if (!on && window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) { } } },
    rain(on) { // leises Regenrauschen (Schleife aus gefiltertem Rauschen)
      if (!ctx) return; if (on && !A._rain) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .7; const g = ctx.createGain(); g.gain.value = .0001; g.gain.linearRampToValueAtTime(.025, ctx.currentTime + 1.5); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); A._rain = { s, g }; }
      else if (!on && A._rain) { const r = A._rain; A._rain = null; r.g.gain.linearRampToValueAtTime(.0001, ctx.currentTime + 1); setTimeout(() => { try { r.s.stop(); } catch (e) { } }, 1200); }
    },
    stopAll() { A.rain(false); if (amb) { amb.sea.g.gain.setTargetAtTime(0, ctx.currentTime, .1); amb.wind.g.gain.setTargetAtTime(0, ctx.currentTime, .1); } A.engine('car', 0, false); A.horn('car', false); A.siren('police', false); A.water(false); if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) { } } }
  };
  /* Sprachwechsel: laufende Ausgabe stoppen, gecachte Stimme neu wählen. */
  document.addEventListener('bunteinsel:languagechange', () => {
    if (A._spT) { clearTimeout(A._spT); A._spT = 0; }
    A._want = ''; A._said = ''; A._v = null; A._bad = 0; A._u = null;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
  });
  /* ---------- Echte Töne (Samples): lazy laden, bei Fehler bleibt der erzeugte Ton ---------- */
  const bank = {}; let sfxBase = '';
  try { const s = document.currentScript && document.currentScript.src; if (s) sfxBase = s.replace(/js\/[\w.-]+\.js(\?.*)?$/, 'sounds/'); } catch (e) { }
  function loadSample(name) {
    if (bank[name] !== undefined || !ctx) return; bank[name] = 'loading';
    fetch((sfxBase || 'sounds/') + name + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(ab => new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); }))
      .then(buf => { bank[name] = buf; }).catch(() => { bank[name] = 'fail'; });
  }
  function sample(name, vol, rate) {
    if (!ctx) return false; const b = bank[name]; if (b === undefined) { loadSample(name); return false; } if (!b || typeof b === 'string') return false;
    if (!voice(false)) return true; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.onended = ended; s.playbackRate.value = (rate || 1) * (.96 + Math.random() * .08); g.gain.value = vol || 1; s.connect(g); g.connect(sfxBus); s.start(); return true;
  }
  A.sample = sample; A.ready = fn => { const m = MAP[fn]; if (!m) return true; loadSample(m[0]); const b = bank[m[0]]; return b !== undefined && b !== 'loading'; };
  const MAP = { moo: ['cow', 1], baa: ['sheep', 1], goat: ['goat', 1], oink: ['pig', 1], cluck: ['chicken', 1], neigh: ['horse', .9], ia: ['donkey', 1], bark: ['dog', 1], meow: ['cat', 1], quack: ['duck', 1], hit: ['hit', .9], kick: ['kick', .9], thwack: ['thwack', .9], bonk: ['bonk', .9], bump: ['bump', .9], coins: ['coins', .8], buy: ['buy', .8], enter: ['enter', .8], leave: ['leave', .8] };
  for (const k in MAP) { const orig = A[k], [nm, v] = MAP[k]; A[k] = function () { if (!sample(nm, v)) { if (orig) orig.apply(A, arguments); } }; }
  A.goat = A.goat || A.baa;
  /* Beim ersten Tippen die Tierstimmen schon mal im Hintergrund laden */
  const _res = A.resume; A.resume = function () { _res(); if (ctx && !A._pre) { A._pre = true; setTimeout(() => ['cow', 'sheep', 'goat', 'pig', 'chicken', 'horse', 'donkey', 'dog', 'cat', 'duck', 'hit', 'coins', 'enter'].forEach(loadSample), 1500); } };
  /* Stimmenliste früh anstoßen (Chrome lädt sie asynchron) */
  try { const ss = window.speechSynthesis; if (ss) { ss.getVoices(); if (ss.addEventListener) ss.addEventListener('voiceschanged', () => { A._v = null; }); } } catch (e) { }
  return A;
})();
