/* Pestwacht · Klang: alles per WebAudio erzeugt (keine Audiodateien). Startet erst nach der ersten Eingabe (Browser-Regel). */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {};
  const A = PW.Audio = { music: 0.5, sfx: 0.8 };
  let ctx = null, mGain = null, sGain = null, musicOn = false, nextNote = 0, step = 0, mood = 'ruhe', timer = null, last = {};

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    mGain = ctx.createGain(); sGain = ctx.createGain();
    // Hall: kurzer, selbst erzeugter Raumklang für Musik und Glocken
    const n = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    const cv = ctx.createConvolver(), wet = ctx.createGain(); cv.buffer = ir; wet.gain.value = 0.5; mGain.connect(cv); cv.connect(wet); wet.connect(ctx.destination);
    mGain.connect(ctx.destination); sGain.connect(ctx.destination);
    A.setVolume(A.music, A.sfx);
    return ctx;
  }
  A.unlock = function () { ensure(); if (musicOn) startLoop(); };
  A.setVolume = function (m, s) {
    A.music = m; A.sfx = s;
    if (mGain) mGain.gain.value = m * 0.42;
    if (sGain) sGain.gain.value = s * 0.5;
  };
  function tone(freq, t, dur, type, vol, dest, slide) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.3, t + Math.min(0.03, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sGain); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, vol, freq) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur)), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq || 1200; g.gain.value = vol || 0.3;
    s.connect(f); f.connect(g); g.connect(sGain); s.start(t);
  }
  const SFX = {
    klick: t => tone(660, t, 0.06, 'triangle', 0.18),
    bau: t => { noise(t, 0.12, 0.35, 600); tone(180, t + 0.05, 0.12, 'square', 0.12); },
    fertig: t => { tone(523, t, 0.15, 'triangle', 0.2); tone(784, t + 0.12, 0.25, 'triangle', 0.2); },
    fehler: t => tone(200, t, 0.18, 'sawtooth', 0.12, null, 120),
    glocke: t => { tone(392, t, 1.4, 'sine', 0.3); tone(784, t, 0.9, 'sine', 0.12); tone(588, t + 0.5, 1.2, 'sine', 0.2); },
    pfeil: t => tone(1400, t, 0.07, 'triangle', 0.06, null, 500),
    bolzen: t => { tone(220, t, 0.12, 'square', 0.08, null, 90); noise(t, 0.05, 0.1, 2000); },
    feuer: t => noise(t, 0.3, 0.18, 500),
    treffer: t => noise(t, 0.06, 0.12, 1600),
    tor: t => { noise(t, 0.2, 0.4, 300); tone(70, t, 0.25, 'sine', 0.3); },
    tod: t => tone(300, t, 0.15, 'sine', 0.06, null, 120),
    boss: t => { tone(55, t, 1.6, 'sawtooth', 0.2, null, 45); tone(82, t + 0.1, 1.4, 'sawtooth', 0.12); },
    sieg: t => { [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.13, 0.5, 'triangle', 0.18)); },
    niederlage: t => { [392, 330, 262].forEach((f, i) => tone(f, t + i * 0.25, 0.6, 'sine', 0.2)); },
    erfolg: t => { tone(880, t, 0.12, 'triangle', 0.15); tone(1175, t + 0.1, 0.3, 'triangle', 0.15); },
    marsch: t => { tone(147, t, 0.1, 'square', 0.08); tone(147, t + 0.2, 0.1, 'square', 0.08); },
    brief: t => { tone(700, t, 0.08, 'sine', 0.12); tone(940, t + 0.08, 0.12, 'sine', 0.12); },
    skill: t => { tone(330, t, 0.35, 'sawtooth', 0.1, null, 1320); tone(990, t + 0.12, 0.5, 'triangle', 0.16); noise(t + 0.1, 0.25, 0.14, 3600); },
    kunst: t => { [440, 554, 659, 880].forEach((f, i) => tone(f, t + i * 0.05, 0.9, 'sine', 0.15)); noise(t, 0.5, 0.2, 900); },
    stufe: t => { [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.3, 'triangle', 0.16)); },
    held: t => { [392, 523, 659, 784, 1046].forEach((f, i) => { tone(f, t + i * 0.1, 0.9, 'triangle', 0.15); tone(f / 2, t + i * 0.1, 0.9, 'sine', 0.1); }); },
    heil: t => { [659, 784, 988].forEach((f, i) => tone(f, t + i * 0.08, 0.5, 'sine', 0.14)); },
    glas: t => { tone(1568, t, 0.4, 'sine', 0.08); tone(2093, t + 0.06, 0.4, 'sine', 0.06); },
    schwert: t => { noise(t, 0.08, 0.2, 3000); tone(900, t, 0.08, 'triangle', 0.05, null, 300); }
  };
  A.play = function (name) {
    if (!ensure() || A.sfx <= 0 || !SFX[name]) return;
    const now = ctx.currentTime;
    if (last[name] && now - last[name] < 0.05) return;   // Häufungen dämpfen (viele Pfeile gleichzeitig)
    last[name] = now;
    try { SFX[name](now + 0.01); } catch (e) {}
  };

  // Musik: eigene kleine Stücke aus Akkordfolgen. Jede Stimmung hat Tempo, Folge und Instrumente; Laute (gezupft), Fläche, Bass, Flöte und Trommel.
  const N = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = { Dm: [50, 53, 57], F: [53, 57, 60], C: [48, 52, 55], Gm: [55, 58, 62], B: [46, 50, 53], Am: [57, 60, 64], A: [57, 61, 64], G: [55, 59, 62], Em: [52, 55, 59], D: [50, 54, 57] };
  const MOODS = {
    titel: { bpm: 66, ch: ['Dm', 'B', 'F', 'C', 'Dm', 'Gm', 'B', 'A'], mel: [[0, 69, 3], [3, 72, 1], [4, 74, 3], [8, 72, 2], [10, 69, 2], [12, 67, 4], [16, 69, 3], [19, 74, 1], [20, 77, 3], [24, 74, 2], [26, 70, 2], [28, 73, 4]], pad: 1, lute: 1, flute: 1 },
    ruhe: { bpm: 78, ch: ['F', 'C', 'Dm', 'B', 'F', 'Gm', 'B', 'C'], mel: [[0, 72, 1.5], [1.5, 74, 0.5], [2, 77, 2], [5, 76, 1], [6, 72, 2], [8, 74, 2], [10, 69, 2], [13, 70, 1], [14, 74, 2], [16, 72, 1.5], [18, 69, 2], [21, 70, 1], [22, 74, 2], [24, 77, 2], [26, 74, 1], [28, 72, 4]], pad: 1, lute: 1, flute: 0.7 },
    nacht: { bpm: 60, ch: ['Dm', 'Am', 'B', 'F', 'Gm', 'Dm', 'A', 'Dm'], mel: [[2, 81, 2], [8, 76, 2], [14, 77, 2], [20, 74, 3], [26, 73, 2], [28, 74, 4]], pad: 1.2, lute: 0.5, flute: 0.5 },
    pflege: { bpm: 72, ch: ['C', 'G', 'Am', 'F', 'C', 'Em', 'F', 'G'], mel: [[0, 76, 2], [2, 79, 2], [5, 74, 1], [6, 71, 2], [8, 72, 2], [12, 69, 3], [16, 76, 2], [20, 79, 2], [24, 77, 2], [28, 74, 3]], pad: 1, lute: 0.8, flute: 0.6 },
    gefahr: { bpm: 112, ch: ['Dm', 'Dm', 'B', 'A', 'Dm', 'Gm', 'B', 'A'], mel: [[0, 62, 1], [1, 65, 1], [2, 69, 2], [6, 68, 2], [8, 70, 2], [12, 69, 3], [16, 74, 1], [17, 72, 1], [18, 70, 2], [24, 70, 1], [25, 69, 1], [28, 73, 3]], pad: 0.7, lute: 0.7, drum: 1, horn: 1 },
    kampf: { bpm: 126, ch: ['Dm', 'C', 'B', 'C', 'Dm', 'F', 'Gm', 'A'], mel: [[0, 74, 1.5], [1.5, 77, 0.5], [2, 81, 2], [4, 79, 1], [5, 76, 1], [6, 72, 2], [8, 74, 1.5], [10, 70, 2], [12, 72, 1], [13, 76, 1], [14, 79, 2], [16, 81, 2], [20, 77, 2], [24, 79, 1], [25, 77, 1], [26, 74, 2], [28, 76, 2], [30, 73, 2]], pad: 0.6, lute: 0.9, drum: 1.2, horn: 0.8 }
  };
  function startLoop() { if (!ctx || timer) return; nextNote = ctx.currentTime + 0.1; timer = setInterval(schedule, 120); }
  function pad(f, t, d, v) { [-4, 3].forEach(c => { const o = ctx.createOscillator(), l = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c; l.type = 'lowpass'; l.frequency.value = 620; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.linearRampToValueAtTime(0, t + d * 1.15); o.connect(l); l.connect(g); g.connect(mGain); o.start(t); o.stop(t + d * 1.2); }); }
  function flute(f, t, d, v, type) { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), lp = ctx.createBiquadFilter(); o.type = type || 'triangle'; o.frequency.value = f; l.frequency.value = 5; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); lp.type = 'lowpass'; lp.frequency.value = type ? 1300 : 2600; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.07); g.gain.setValueAtTime(v, t + Math.max(0.08, d - 0.12)); g.gain.linearRampToValueAtTime(0, t + d + 0.1); o.connect(lp); lp.connect(g); g.connect(mGain); o.start(t); l.start(t); o.stop(t + d + 0.15); l.stop(t + d + 0.15); }
  function drum(t, v, hi) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(hi ? 210 : 105, t); o.frequency.exponentialRampToValueAtTime(hi ? 120 : 44, t + 0.14); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + (hi ? 0.12 : 0.3)); o.connect(g); g.connect(mGain); o.start(t); o.stop(t + 0.35); }
  // Ein Schritt = eine halbe Zählzeit; 64 Schritte bilden ein Stück aus acht Takten
  function schedule() {
    if (!ctx || !musicOn || A.music <= 0 || ctx.state !== 'running') { if (ctx) nextNote = Math.max(nextNote, ctx.currentTime + 0.05); return; }
    if (nextNote < ctx.currentTime - 0.5) nextNote = ctx.currentTime + 0.05;
    while (nextNote < ctx.currentTime + 0.4) {
      const m = MOODS[mood] || MOODS.ruhe, sp = 30 / m.bpm, t = nextNote, k = step % 64, c = CH[m.ch[k >> 3]], b = k % 8, beat = k / 2, rnd = Math.floor(step / 64) % 2;
      if (b === 0) { c.forEach(n => pad(N(n), t, sp * 8, 0.055 * m.pad)); tone(N(c[0] - 12), t, sp * 7, 'sine', 0.34, mGain); }
      if (b === 4) tone(N(c[0] - 12), t, sp * 3.5, 'sine', 0.2, mGain);
      if (m.lute) { const i = [0, 2, 1, 2, 0, 2, 1, 2][b], hi = b === 3 || b === 6 ? 24 : 12; tone(N(c[i] + hi), t + Math.random() * 0.012, 0.9, 'triangle', 0.13 * m.lute, mGain); }
      if (m.drum) { if (b === 0 || b === 3 || b === 6) drum(t, 0.55 * m.drum); if (b === 4) drum(t, 0.5 * m.drum, 1); if (b % 2) drum(t, 0.12 * m.drum, 1); }
      if (m.flute && rnd === 0 || m.horn) m.mel.forEach(n => { if (n[0] === beat) flute(N(n[1]), t, n[2] * sp * 2 * 0.92, 0.13 * (m.flute || m.horn), m.horn ? 'sawtooth' : null); });
      nextNote += sp; step++;
    }
  }
  A.startMusic = function () { musicOn = true; if (ensure()) startLoop(); };
  A.stopMusic = function () { musicOn = false; };
  A.mood = function (m) { if (m !== mood) { mood = m; step = 0; } };

  if (typeof module !== 'undefined' && module.exports) module.exports = PW;
})(typeof window !== 'undefined' ? window : globalThis);
