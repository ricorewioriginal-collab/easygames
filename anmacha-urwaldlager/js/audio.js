/* Urwaldlager – Klang: alles im Browser erzeugt (Web Audio), keine Audiodateien
   Instrumente: Marimba, Kalimba, Djembe, Pauke, Streicher, Blechbläser; Raumhall und Summenkompressor.
   Atmo je Schauplatz: Regenwald, Burg, Savanne, Insel, Nacht, Höhle, Fluss, Studio. */
(function () {
  'use strict';
  const UL = window.UL;
  const Au = UL.Audio = { ctx: null, on: false };
  let master, musicG, sfxG, atmoG, noiseBuf, hall;
  Au.init = () => {
    if (Au.ctx) { if (Au.ctx.state === 'suspended') Au.ctx.resume(); return; }
    try { Au.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const c = Au.ctx;
    master = c.createGain(); master.gain.value = 1.15; const kp = c.createDynamicsCompressor(); kp.threshold.value = -16; kp.ratio.value = 3.5; kp.attack.value = 0.006; kp.release.value = 0.22; master.connect(kp); kp.connect(c.destination);
    const N = Math.floor(c.sampleRate * 2.1), ir = c.createBuffer(2, N, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < N; i++) { const u = i / N; y += (Math.random() * 2 - 1 - y) * (0.75 - 0.6 * u); d[i] = y * Math.pow(1 - u, 3.2) * (i < 500 ? i / 500 : 1); } }
    hall = c.createConvolver(); hall.buffer = ir; const hg = c.createGain(); hg.gain.value = 0.9; hall.connect(hg); hg.connect(master);
    musicG = c.createGain(); musicG.connect(master); sfxG = c.createGain(); sfxG.connect(master); atmoG = c.createGain(); atmoG.connect(master);
    for (const [g, v] of [[musicG, 0.3], [sfxG, 0.13], [atmoG, 0.55]]) { const z = c.createGain(); z.gain.value = v; g.connect(z); z.connect(hall); }
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    Au.vol(); Au.on = true;
    setInterval(tick, 50);
  };
  Au.vol = () => { if (!master) return; musicG.gain.value = UL.settings.music * 0.35; sfxG.gain.value = UL.settings.sfx * 0.6; atmoG.gain.value = UL.settings.sfx * 0.25; };
  const now = () => Au.ctx.currentTime;
  function tone(f, t0, dur, type = 'sine', vol = 0.3, dest = sfxG, slide = 0) {
    const c = Au.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(t0, dur, vol = 0.2, f = 1200, q = 1, dest = sfxG, type = 'bandpass') {
    const c = Au.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }
  // Instrumente
  const mt = n => 440 * Math.pow(2, (n - 69) / 12);
  function teil(f, t, dur, vol, dest, type = 'sine', an = 0.003) { const c = Au.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + an); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03); }
  const marimba = (n, t, v = 0.2, d = musicG) => { const f = mt(n), k = Math.pow(0.5, (n - 60) / 24); teil(f, t, 0.75 * k + 0.15, v, d); teil(f * 3.95, t, 0.16 * k + 0.04, v * 0.32, d); teil(f * 9.6, t, 0.045, v * 0.1, d); };
  const kalimba = (n, t, v = 0.14, d = musicG) => { const f = mt(n); teil(f, t, 1.3, v, d); teil(f * 2.01, t, 0.5, v * 0.2, d, 'triangle'); teil(f * 5.4, t, 0.09, v * 0.25, d); };
  const djembe = (t, art = 0, v = 0.4, d = musicG) => { if (art === 0) { tone(150, t, 0.34, 'sine', v, d, 0.4); noise(t, 0.03, v * 0.35, 900, 0.8, d); } else if (art === 1) { tone(330, t, 0.13, 'sine', v * 0.5, d, 0.72); noise(t, 0.05, v * 0.4, 1500, 1.4, d); } else { noise(t, 0.09, v * 0.6, 2900, 1.1, d); tone(420, t, 0.05, 'triangle', v * 0.24, d, 0.8); } };
  const pauke = (n, t, v = 0.5, d = musicG) => { const f = mt(n); tone(f * 1.25, t, 1.3, 'sine', v, d, 0.8); teil(f * 1.5, t, 0.6, v * 0.25, d); noise(t, 0.06, v * 0.3, 400, 0.7, d, 'lowpass'); };
  const rassel = (t, v = 0.05, d = musicG) => noise(t, 0.05, v, 7800, 1.2, d, 'highpass');
  function klang(ns, t, dur, v, d, fc, fe, an, det) { const c = Au.ctx, fl = c.createBiquadFilter(), g = c.createGain(); fl.type = 'lowpass'; fl.Q.value = 0.9; fl.frequency.setValueAtTime(fc * 0.5, t); fl.frequency.linearRampToValueAtTime(fc, t + an); fl.frequency.exponentialRampToValueAtTime(fe, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.setValueAtTime(v * 0.85, t + Math.max(an, dur * 0.72)); g.gain.linearRampToValueAtTime(0.0001, t + dur); fl.connect(g); g.connect(d); for (const n of ns) for (const e of [-det, det]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mt(n); o.detune.value = e; o.connect(fl); o.start(t); o.stop(t + dur + 0.05); } }
  const flaeche = (ns, t, dur, v = 0.03, fc = 900, d = musicG, an = 0.5) => klang(ns, t, dur + 0.35, v, d, fc, fc * 0.8, Math.min(an, dur * 0.4), 7);
  const blech = (ns, t, dur, v = 0.06, d = musicG) => klang(ns, t, dur, v, d, 3000, 1300, 0.05, 5);
  // Stimme per Formant-Synthese: Schreie, Ekel-Laute, Jubel (kein Sprachsample)
  const VOW = { a: [800, 1200, 2600], i: [300, 2300, 3000], u: [350, 800, 2400], e: [500, 1900, 2600], o: [500, 900, 2500] };
  function voice(t0, { f0 = 300, to = 1, dur = 0.6, v = 'a', vol = 0.32, vib = 6, rough = 0 } = {}) {
    const c = Au.ctx, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(60, f0 * to), t0 + dur);
    lfo.frequency.value = vib; lg.gain.value = f0 * (0.03 + rough); lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.04); g.gain.setValueAtTime(vol, t0 + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const mix = c.createGain(); mix.gain.value = 1; g.connect(mix);
    (VOW[v] || VOW.a).forEach((f, i) => { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 6 + i * 2; const bg = c.createGain(); bg.gain.value = [1, 0.6, 0.25][i]; o.connect(bp); bp.connect(bg); bg.connect(g); });
    mix.connect(sfxG); o.start(t0); lfo.start(t0); o.stop(t0 + dur + 0.05); lfo.stop(t0 + dur + 0.05);
  }
  Au.voicePitch = 1;   // höher/tiefer je nach Figur
  const vp = () => Au.voicePitch * (0.94 + Math.random() * 0.12);
  const SFX = {
    scream: t => { const p = vp(); voice(t, { f0: 420 * p, to: 1.5, dur: 0.75, v: 'a', vol: 0.3, vib: 9, rough: 0.05 }); noise(t, 0.5, 0.05, 2500, 1); },
    yuck: t => { const p = vp(); voice(t, { f0: 320 * p, to: 1.35, dur: 0.6, v: 'i', vol: 0.28, vib: 7 }); },
    ugh: t => { const p = vp(); voice(t, { f0: 160 * p, to: 0.7, dur: 0.45, v: 'u', vol: 0.3, vib: 4, rough: 0.08 }); },
    yay: t => { const p = vp(); voice(t, { f0: 330 * p, to: 1.6, dur: 0.35, v: 'e', vol: 0.22 }); voice(t + 0.32, { f0: 520 * p, to: 1.1, dur: 0.45, v: 'a', vol: 0.24 }); },
    gasp: t => noise(t, 0.35, 0.18, 1800, 0.8, sfxG, 'highpass'),
    ooh: t => { for (let i = 0; i < 5; i++) voice(t + i * 0.03, { f0: 180 + i * 35, to: 0.8, dur: 1.1, v: 'o', vol: 0.06 }); },
    laugh: t => { const p = vp(); for (let i = 0; i < 4; i++) voice(t + i * 0.16, { f0: 260 * p * (1 - i * 0.04), to: 0.9, dur: 0.12, v: 'a', vol: 0.18 }); },
    tick: t => tone(880, t, 0.05, 'triangle', 0.08),
    ok: t => { tone(660, t, 0.08, 'triangle', 0.15); tone(990, t + 0.06, 0.1, 'triangle', 0.12); },
    back: t => tone(440, t, 0.1, 'triangle', 0.12, sfxG, 0.7),
    star: t => { [83, 88, 92, 95].forEach((n, i) => { teil(mt(n), t + i * 0.055, 0.9, 0.17, sfxG); teil(mt(n) * 2.76, t + i * 0.055, 0.25, 0.04, sfxG); }); for (let i = 0; i < 7; i++) teil(3200 + Math.random() * 3400, t + 0.16 + i * 0.05, 0.22, 0.025, sfxG); },
    bad: t => { blech([46, 52], t, 0.4, 0.09, sfxG); tone(95, t, 0.3, 'sine', 0.35, sfxG, 0.5); noise(t, 0.08, 0.16, 700, 0.8); },
    splash: t => { noise(t, 0.6, 0.45, 700, 0.6, sfxG, 'lowpass'); noise(t + 0.02, 0.35, 0.16, 3200, 0.5); for (let i = 0; i < 7; i++) tone(500 + Math.random() * 900, t + 0.12 + Math.random() * 0.45, 0.07, 'sine', 0.045, sfxG, 1.7); },
    heli: t => { for (let i = 0; i < 52; i++) noise(t + i * 0.08, 0.07, 0.16 * Math.min(1, i / 8, (52 - i) / 12), 180, 1.2, sfxG, 'lowpass'); },
    siren: t => { tone(420, t, 0.55, 'sawtooth', 0.1, sfxG, 1.8); tone(420, t + 0.6, 0.55, 'sawtooth', 0.1, sfxG, 1.8); },
    wave: t => { noise(t, 1.8, 0.4, 420, 0.5, sfxG, 'lowpass'); noise(t + 0.3, 1.2, 0.15, 2400, 0.6); },
    slime: t => { noise(t, 0.4, 0.34, 320, 2.4); tone(150, t, 0.3, 'sine', 0.24, sfxG, 0.45); for (let i = 0; i < 6; i++) tone(180 + Math.random() * 260, t + 0.08 + i * 0.06, 0.07, 'sine', 0.13, sfxG, 1.9); },
    schwirr: t => { for (let i = 0; i < 26; i++) noise(t + i * 0.02, 0.02, 0.1 * (1 - i / 30), 3600 + (i % 3) * 700, 5); },
    knacks: t => { noise(t, 0.03, 0.5, 2400, 1); noise(t + 0.05, 0.05, 0.35, 1100, 2); tone(180, t, 0.09, 'triangle', 0.25, sfxG, 0.5); },
    motor: t => { for (let i = 0; i < 16; i++) tone(62 + (i % 2) * 7, t + i * 0.055, 0.07, 'sawtooth', 0.12, sfxG, 0.9); noise(t, 0.9, 0.16, 180, 0.7, sfxG, 'lowpass'); },
    pick: t => tone(520, t, 0.08, 'square', 0.08, sfxG, 1.5),
    chop: t => { noise(t, 0.05, 0.5, 1500, 1); tone(210, t, 0.12, 'triangle', 0.35, sfxG, 0.6); noise(t + 0.03, 0.18, 0.16, 500, 2); },
    step: t => noise(t, 0.06, 0.06, 300, 1, sfxG, 'lowpass'),
    jump: t => tone(300, t, 0.18, 'square', 0.07, sfxG, 2.2),
    gong: t => { [1, 1.52, 2.03, 2.74, 3.41, 4.6].forEach((k, i) => teil(98 * k, t, 3.4 - i * 0.42, 0.3 / (1 + i * 0.8), sfxG, 'sine', 0.01 + i * 0.015)); noise(t, 0.5, 0.05, 1800, 0.5); },
    drum: t => { for (let i = 0; i < 9; i++) djembe(t + i * 0.075, i % 3 ? 1 : 0, 0.16 + i * 0.03, sfxG); pauke(33, t + 0.7, 0.55, sfxG); },
    fanfare: t => { [[60, 64, 67], [60, 64, 67], [65, 69, 72], [67, 72, 76]].forEach((k, i) => blech(k, t + [0, 0.17, 0.34, 0.6][i], i === 3 ? 1.5 : 0.24, 0.075, sfxG)); pauke(36, t, 0.45, sfxG); pauke(36, t + 0.6, 0.6, sfxG); [84, 88, 91, 96, 100, 103].forEach((n, i) => teil(mt(n), t + 0.66 + i * 0.05, 1.1, 0.05, sfxG)); },
    cheer: t => { for (let i = 0; i < 6; i++) noise(t + i * 0.07, 1.8, 0.08, 800 + i * 330, 0.7); for (let i = 0; i < 7; i++) voice(t + Math.random() * 0.5, { f0: 230 + Math.random() * 330, to: 1.25, dur: 0.7 + Math.random() * 0.6, v: 'aeo'[i % 3], vol: 0.035 }); for (let i = 0; i < 46; i++) noise(t + 0.1 + Math.random() * 1.9, 0.025, 0.09, 1500 + Math.random() * 1500, 1.4); },
    boo: t => { noise(t, 1, 0.15, 250, 1); tone(120, t, 1, 'sawtooth', 0.04, sfxG, 0.8); },
    eat: t => { for (let i = 0; i < 3; i++) noise(t + i * 0.12, 0.08, 0.25, 700, 4); },
    gulp: t => tone(200, t, 0.25, 'sine', 0.3, sfxG, 0.5),
    tense: t => { tone(55, t, 1.6, 'sawtooth', 0.08); tone(58, t, 1.6, 'sawtooth', 0.08); },
    phone: t => { for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { teil(i % 2 ? 1480 : 1860, t + r * 0.85 + i * 0.045, 0.16, 0.07, sfxG, 'triangle'); teil((i % 2 ? 1480 : 1860) * 2.7, t + r * 0.85 + i * 0.045, 0.06, 0.03, sfxG); } },
    whoosh: t => noise(t, 0.4, 0.2, 1500, 0.5, sfxG, 'highpass'),
    thunder: t => { noise(t, 2.8, 0.5, 120, 0.7, sfxG, 'lowpass'); noise(t + 0.05, 0.6, 0.35, 400, 0.5, sfxG, 'lowpass'); tone(48, t, 2.2, 'sine', 0.25, sfxG, 0.7); },
    hiss: t => { noise(t, 0.7, 0.16, 5200, 2, sfxG, 'highpass'); },
    crunch: t => { for (let i = 0; i < 4; i++) noise(t + i * 0.04, 0.05, 0.3, 2500, 5); }
  };
  Au.sfx = (n) => { if (!Au.on) return; const f = SFX[n]; if (f) try { f(now()); } catch (e) { } };

  // ---------- Musik (Schritt-Sequenzer) ----------
  // Jedes Stück: 16 Takte Form, Schlagwerk und Melodie wechseln je Teil (T = 0..3)
  const AK = { camp: [[48, 55, 60, 64], [45, 52, 60, 64], [41, 53, 60, 65], [43, 55, 59, 62]], show: [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]], fin: [[48, 60, 64, 67], [53, 60, 65, 69], [55, 59, 62, 67], [48, 60, 64, 72]], tief: [[38, 50, 53, 57], [38, 50, 53, 58], [36, 48, 51, 55], [37, 49, 52, 57]] };
  const MEL = [[72, 0, 76, 0, 79, 76, 0, 74, 0, 72, 0, 69, 0, 72, 0, 0], [69, 0, 72, 0, 76, 0, 74, 72, 0, 69, 0, 67, 0, 0, 69, 0], [77, 0, 76, 0, 72, 0, 69, 0, 72, 0, 77, 76, 0, 72, 0, 0], [74, 0, 71, 0, 74, 0, 79, 0, 77, 0, 74, 0, 71, 0, 67, 0]];
  const in_ = (l, s) => l.includes(s);
  const SONG = {
    camp: { bpm: 104, steps: 16, f: (s, t, b) => { const c = AK.camp[b % 4], T = (b >> 2) % 4, m = MEL[b % 4][s]; if (in_([0, 7, 10], s)) teil(mt(c[0] - 12), t, 0.42, 0.26, musicG, 'triangle'); if (T !== 2 && m) marimba(m, t, 0.17); if (in_([0, 3, 6, 8, 11, 14], s)) marimba(c[1 + (s * 5 + b) % 3], t, 0.09); if (T === 2 && in_([0, 4, 6, 10, 12], s)) kalimba(c[1 + (s >> 1) % 3] + 12, t, 0.13); if (T && in_([0, 6, 10], s)) djembe(t, 0, 0.26); if (T && s % 8 === 4) djembe(t, 2, 0.22); if (s % 2) rassel(t, s % 4 === 3 ? 0.055 : 0.03); if (s === 0 && T > 1) flaeche(c.slice(1), t, 2.2, 0.012, 1100); } },
    trial: { bpm: 126, steps: 16, f: (s, t, b) => { const c = AK.show[b % 4], T = (b >> 2) % 4; if (in_([0, 3, 6, 10, 12], s)) djembe(t, 0, s ? 0.34 : 0.48); if (in_([4, 12, 15], s)) djembe(t, 2, 0.32); if (in_([2, 7, 9, 14], s)) djembe(t, 1, 0.22); rassel(t, s % 4 === 2 ? 0.06 : 0.025); if (s === 0) { pauke(c[0] - 12, t, 0.36); if (T) flaeche(c.slice(1), t, 1.8, 0.018, 1500, musicG, 0.2); } if (in_([0, 2, 3, 6, 8, 10, 11, 14], s)) marimba(c[0] + (s % 3 ? 12 : 0), t, 0.13); if (T > 1 && s % 6 === 0) marimba(c[1 + (s >> 1) % 3] + 12, t, 0.16); if (T === 3 && b % 2 && s === 12) blech(c.slice(1), t, 0.4, 0.028); } },
    tense: { bpm: 72, steps: 16, f: (s, t, b) => { const c = AK.tief[(b >> 1) % 4]; if (s === 0 && b % 2 === 0) flaeche(c, t, 6.4, 0.026, 620, musicG, 1.8); if (s === 0 || s === 2) tone(52, t, 0.26, 'sine', s ? 0.24 : 0.36, musicG, 0.7); if (s % 4 === 0) teil(mt(c[1 + (s >> 2) % 3] + 24), t, 1.4, 0.028, musicG); if (s === 14 && b % 4 === 3) noise(t, 0.8, 0.05, 2600, 0.6, musicG); rassel(t, s % 2 ? 0.01 : 0.02); } },
    show: { bpm: 116, steps: 16, f: (s, t, b) => { const c = AK.show[b % 4], T = (b >> 2) % 4; if (s % 8 === 0) djembe(t, 0, 0.42); if (s % 8 === 6) djembe(t, 0, 0.26); if (s % 8 === 4) { djembe(t, 2, 0.32); noise(t, 0.16, 0.08, 1900, 0.7, musicG); } if (s % 2) rassel(t, 0.045); else teil(mt(c[0] - (s % 4 ? 0 : 12)), t, 0.18, 0.2, musicG, 'triangle'); if (T !== 1 && in_([0, 3, 10], s)) blech(c.slice(1).map(n => n + 12), t, s === 0 ? 0.34 : 0.2, 0.026); if (T && in_([0, 3, 6, 8, 11, 14], s)) marimba(c[1 + (s + b) % 3] + 12, t, 0.12); if (s === 0 && b % 8 === 0) pauke(33, t, 0.4); } },
    // Krönung: feierliche Hymne mit Pauke, Bläsern, Streichern und Glocken
    finale: { bpm: 88, steps: 16, f: (s, t, b) => { const c = AK.fin[b % 4]; if (s === 0) { flaeche(c, t, 2.7, 0.03, 1700, musicG, 0.35); blech(c.slice(1).map(n => n + 12), t, 1.3, 0.042); pauke(c[0] - 12, t, 0.5); } if (s === 8 || s === 11) blech([c[s === 8 ? 2 : 3] + 12], t, 0.5, 0.05); if (in_([12, 14, 15], s)) pauke(31, t, 0.26); if (s % 4 === 0) teil(mt(c[1 + (s >> 2) % 3] + 24), t, 1.6, 0.05, musicG); if (s % 4 === 2) rassel(t, 0.03); } },
    night: { bpm: 66, steps: 16, f: (s, t, b) => { const c = AK.camp[(b >> 1) % 4]; if (s === 0 && b % 2 === 0) flaeche([c[0], c[1], c[3]], t, 7, 0.02, 700, musicG, 2); const m = MEL[(b >> 1) % 4][s]; if (m && (s + b) % 3 !== 1) kalimba(m, t, 0.1); if (s === 0) teil(mt(c[0]), t, 1.8, 0.14, musicG, 'triangle'); if (s === 10) djembe(t, 1, 0.07); } }
  };
  let song = null, step = 0, bar = 0, nextT = 0;
  Au.music = (name) => { if (!Au.on) { Au._want = name; return; } song = SONG[name] || null; step = 0; bar = 0; nextT = now() + 0.1; };
  // ---------- Atmo ----------
  function cicada(t, dur) { const c = Au.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
    s.buffer = noiseBuf; fl.type = 'bandpass'; fl.frequency.value = 5200 + Math.random() * 1500; fl.Q.value = 12; l.frequency.value = 38 + Math.random() * 20; lg.gain.value = 0.03; l.connect(lg); lg.connect(g.gain);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035, t + 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(atmoG); s.start(t, Math.random()); l.start(t); s.stop(t + dur + 0.05); l.stop(t + dur + 0.05); }
  function frog(t, n) { const f = 160 + Math.random() * 120; for (let i = 0; i < n; i++) { tone(f, t + i * 0.22, 0.12, 'square', 0.035, atmoG, 0.7); noise(t + i * 0.22, 0.1, 0.03, f * 3, 4, atmoG); } }
  function howl(t) { const c = Au.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.linearRampToValueAtTime(150, t + 0.6); o.frequency.linearRampToValueAtTime(95, t + 1.6);
    fl.type = 'lowpass'; fl.frequency.value = 500; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7); o.connect(fl); fl.connect(g); g.connect(atmoG); o.start(t); o.stop(t + 1.8); }
  // Einzelner Marimba-Ton in Hertz (Symbol-Tempel)
  Au.ton = (f, v = 0.3) => { if (!Au.on) return; try { marimba(69 + 12 * Math.log2(f / 440), now(), v, sfxG); } catch (e) { } };
  // Krähe, Löwe: Sägezahn mit schnellem Zittern durch einen Bandpass
  function knurr(t, f, dur, v) { const c = Au.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.18, t + dur * 0.3); o.frequency.linearRampToValueAtTime(f * 0.78, t + dur); l.frequency.value = 31; lg.gain.value = f * 0.12; l.connect(lg); lg.connect(o.frequency); fl.type = 'bandpass'; fl.frequency.value = f * 3.2; fl.Q.value = 1.3; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.25); g.gain.linearRampToValueAtTime(0.0001, t + dur); o.connect(fl); fl.connect(g); g.connect(atmoG); o.start(t); l.start(t); o.stop(t + dur); l.stop(t + dur); }
  let atmo = null, atmoT = 0, rainLvl = 0, rainT = 0;
  Au.rain = (lvl) => { rainLvl = lvl || 0; };   // Regenrauschen 0..1, läuft über der Atmo
  Au.atmo = (name) => { const o = name === 'jungle' || name === 'night' ? UL.Orte.get().atmo : 'jungle'; atmo = o === 'jungle' ? name : name === 'night' ? o + '-nacht' : o; };
  let glut = 0, glutT = 0; Au.feuer = v => { glut = v || 0; };   // Lagerfeuer in der Nähe: Knistern
  function tick() {
    if (!Au.ctx || Au.ctx.state !== 'running') return;
    const t = now();
    if (Au._want) { const w = Au._want; Au._want = null; Au.music(w); }
    if (song) {
      const dt = 60 / song.bpm / 4;
      while (nextT < t + 0.15) { try { song.f(step, nextT, bar); } catch (e) { } step++; if (step >= song.steps) { step = 0; bar++; } nextT += dt; }
    }
    if (rainLvl > 0 && t > rainT) { rainT = t + 0.3; noise(t, 0.45, 0.07 * rainLvl, 3200, 0.4, atmoG, 'highpass'); noise(t, 0.45, 0.05 * rainLvl, 700, 0.6, atmoG, 'lowpass'); }
    if (glut > 0.02 && t > glutT) { glutT = t + 0.06 + Math.random() * 0.22; noise(t, 0.012 + Math.random() * 0.025, 0.28 * glut * Math.random() + 0.001, 1400 + Math.random() * 3400, 1.5, atmoG); if (Math.random() < 0.3) noise(t, 0.6, 0.09 * glut, 260, 0.6, atmoG, 'lowpass'); }
    if (atmo && t > atmoT) {
      if (atmo === 'jungle') {
        atmoT = t + 0.5 + Math.random() * 1.4;
        const r = Math.random();
        if (r < 0.32) { const f = 2400 + Math.random() * 1800; for (let i = 0; i < 3; i++) tone(f * (1 + i * 0.06), t + i * 0.09, 0.07, 'sine', 0.05, atmoG, 1.2); }   // Vogel-Triller
        else if (r < 0.5) cicada(t, 1.6);   // Zikaden
        else if (r < 0.62) { tone(1400, t, 0.18, 'sine', 0.05, atmoG, 0.55); tone(1300, t + 0.26, 0.22, 'sine', 0.05, atmoG, 0.5); }   // Tukan-Ruf
        else if (r < 0.7) { for (let i = 0; i < 3; i++) noise(t + i * 0.12, 0.09, 0.05, 2200 + i * 300, 6, atmoG); }   // Papagei kreischt
        else if (r < 0.76) howl(t);   // Brüllaffe in der Ferne
        else if (r < 0.88) frog(t, 2);
        else noise(t, 1.6, 0.05, 5500, 8, atmoG);
      } else if (atmo === 'night') {
        atmoT = t + 0.35 + Math.random() * 0.9;
        const r = Math.random();
        if (r < 0.55) { for (let i = 0; i < 3; i++) tone(4300 + Math.random() * 200, t + i * 0.07, 0.04, 'sine', 0.025, atmoG); }   // Grillen
        else if (r < 0.75) frog(t, 3);
        else if (r < 0.85) { tone(380, t, 0.35, 'sine', 0.045, atmoG, 0.85); tone(360, t + 0.5, 0.5, 'sine', 0.04, atmoG, 0.8); }   // Eule
        else noise(t, 0.9, 0.04, 4200, 14, atmoG);
      } else if (atmo.startsWith('burg')) {   // Wind um die Mauern, Krähen, Glocke, nachts Eule
        atmoT = t + 1 + Math.random() * 1.6; const r = Math.random(); noise(t, 2.6, 0.075, 260 + Math.random() * 380, 1.6, atmoG); if (r < 0.2) for (let i = 0; i < 3; i++) knurr(t + i * 0.36, 520, 0.24, 0.05); else if (r < 0.28) [1, 2.01, 2.8, 4.1].forEach((k, i) => teil(196 * k, t, 3.5 - i * 0.6, 0.05 / (i + 1), atmoG)); else if (r < 0.5 && atmo !== 'burg') { tone(380, t, 0.35, 'sine', 0.06, atmoG, 0.85); tone(350, t + 0.55, 0.7, 'sine', 0.055, atmoG, 0.8); }
      } else if (atmo.startsWith('savanne')) {   // heiße Luft, Grillen, ferne Löwen, Perlhühner
        atmoT = t + 0.6 + Math.random() * 1.5; const r = Math.random(); if (r < 0.4) noise(t, 2.2, 0.03, 6200, 9, atmoG); else if (r < 0.6) noise(t, 2.2, 0.05, 420, 0.8, atmoG); else if (r < 0.72) { const f = 1500 + Math.random() * 500; for (let i = 0; i < 5; i++) tone(f, t + i * 0.13, 0.06, 'triangle', 0.035, atmoG, 0.8); } else if (r < (atmo === 'savanne' ? 0.78 : 0.9)) [[0, 95, 1.3, 0.11], [1.5, 82, 0.7, 0.08], [2.4, 78, 0.5, 0.06]].forEach(q => knurr(t + q[0], q[1], q[2], q[3])); else cicada(t, 1.4);
      } else if (atmo.startsWith('insel')) {   // Brandung, Möwen, Vögel
        atmoT = t + 1.7 + Math.random() * 1.5; noise(t, 3.4, 0.16, 480, 0.5, atmoG, 'lowpass'); noise(t + 0.8, 2.2, 0.045, 2600, 0.5, atmoG); const r = Math.random(); if (atmo !== 'insel') { for (let i = 0; i < 3; i++) tone(4300, t + i * 0.08, 0.04, 'sine', 0.025, atmoG); } else if (r < 0.28) for (let i = 0; i < 3; i++) tone(1500, t + 0.4 + i * 0.3, 0.24, 'triangle', 0.045, atmoG, 0.62); else if (r < 0.5) { const f = 2500 + Math.random() * 1500; for (let i = 0; i < 4; i++) tone(f * (1 + i * 0.05), t + 0.6 + i * 0.1, 0.07, 'sine', 0.035, atmoG, 1.15); }
      } else if (atmo === 'cave') {
        atmoT = t + 0.6 + Math.random() * 1.8;
        const f = 900 + Math.random() * 900; tone(f, t, 0.12, 'sine', 0.06, atmoG, 0.6); tone(f, t + 0.18, 0.12, 'sine', 0.025, atmoG, 0.6); tone(f, t + 0.36, 0.12, 'sine', 0.01, atmoG, 0.6);   // Tropfen mit Echo
        if (Math.random() < 0.2) noise(t, 2, 0.03, 200, 0.6, atmoG, 'lowpass');
      } else if (atmo === 'river') {
        atmoT = t + 0.35; noise(t, 0.6, 0.06, 900, 0.4, atmoG, 'lowpass'); noise(t, 0.5, 0.025, 3500, 1.5, atmoG);
        if (Math.random() < 0.1) { const f = 2600 + Math.random() * 1500; for (let i = 0; i < 2; i++) tone(f, t + i * 0.1, 0.06, 'sine', 0.04, atmoG, 1.2); }
      } else if (atmo === 'studio') {
        atmoT = t + 1.5 + Math.random() * 2; noise(t, 1.8, 0.03, 800, 0.5, atmoG);
      } else atmoT = t + 1;
    }
  }
  // Start erst nach einer Nutzeraktion (Browser-Regel)
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, () => Au.init(), { once: false, passive: true }));
  setInterval(() => { try { const g = navigator.getGamepads && navigator.getGamepads(); if (g) for (const p of g) if (p && p.buttons && p.buttons.some(b => b.pressed)) { Au.init(); break; } } catch (e) { } }, 500);
})();
