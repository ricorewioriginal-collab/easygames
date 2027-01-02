'use strict';
/* Casino – Musik: eigene, im Spiel komponierte Stücke je Automat (WebAudio, keine Dateien).
   Jeder Stil hat Tempo, Tonleiter, Akkordfolge, Schlagzeug-Muster und Instrumente; die Melodie wird je Automat
   aus dessen Kennung erzeugt, so klingt jeder Slot anders. Im Freispiel wird die Musik dichter und heller. */
(function (G) {
  const C = G.CasinoCore;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], HIJ = [0, 1, 4, 5, 7, 8, 10], PENT = [0, 2, 4, 7, 9, 12, 14], MPENT = [0, 3, 5, 7, 10, 12, 15];
  // k Kick, s Snare/Klatschen, h Hi-Hat, p Percussion; x = Schlag, o = leise
  const STYLES = {
    palace: { bpm: 96, swing: .14, root: 50, scale: MAJ, prog: [0, 5, 1, 4, 0, 3, 1, 4], chord: 'piano', comp: 'x.....x...x.....', lead: 'bell', dens: .45, bass: 'x.....x.x.......', bassInst: 'bass',
      k: 'x.........x.....', s: '....o.......o...', h: '..o...o...o...o.', pad: 'pad' },
    fruits: { bpm: 122, swing: 0, root: 55, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 3, 4], chord: 'pluck', comp: '..x...x...x...x.', lead: 'pluck', dens: .6, bass: 'x.x.x.x.x.x.x.x.', bassInst: 'bass', oct: true,
      k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', p: '.o.o.o.o.o.o.o.o' },
    mine: { bpm: 112, swing: .3, root: 52, scale: MIXO, prog: [0, 0, 3, 0, 4, 3, 0, 4], chord: 'pluck', comp: '..x...x...x...x.', lead: 'pluck', dens: .55, bass: 'x...o...x...o...', bassInst: 'bass', fifth: true,
      k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    egypt: { bpm: 100, swing: .05, root: 50, scale: HIJ, prog: [0, 0, 1, 0, 6, 5, 1, 0], chord: 'pad', comp: 'x...............', lead: 'reed', dens: .5, bass: 'x..x..x...x..x..', bassInst: 'bass',
      k: 'x.....x...x.....', s: '....x.......x...', p: 'x.oxo.x.oxo.x.o.', pad: 'pad' },
    asia: { bpm: 90, swing: 0, root: 54, scale: PENT, prog: [0, 0, 3, 4, 0, 0, 4, 0], chord: 'pluck', comp: 'x.....x.....x...', lead: 'koto', dens: .4, bass: 'x.......x.......', bassInst: 'bass',
      k: 'x.......x.....x.', p: '....x.......x.x.', gong: true, pad: 'pad' },
    sea: { bpm: 126, swing: 0, steps: 12, root: 50, scale: MIN, prog: [0, 6, 5, 4, 0, 6, 4, 0], chord: 'pluck', comp: '.xx.xx.xx.xx', lead: 'reed', dens: .6, bass: 'x..x..x..x..', bassInst: 'bass',
      k: 'x.....x.....', s: '...x.....x..', h: '.oo.oo.oo.oo' },
    night: { bpm: 80, swing: .1, root: 52, scale: DOR, prog: [0, 3, 5, 4, 0, 3, 6, 4], chord: 'pad', comp: 'x...............', lead: 'bell', dens: .3, bass: 'x.......x.......', bassInst: 'bass',
      k: 'x.........x.....', s: '....o.......o...', h: 'o.o.o.o.o.o.o.o.', pad: 'pad' },
    neon: { bpm: 112, swing: 0, root: 45, scale: MIN, prog: [0, 5, 2, 6, 0, 5, 3, 4], chord: 'pad', comp: 'x...............', lead: 'lead', dens: .5, bass: 'xxxxxxxxxxxxxxxx', bassInst: 'synbass', arp: true,
      k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', pad: 'pad' },
    library: { bpm: 104, swing: .18, root: 52, scale: DOR, prog: [0, 0, 3, 3, 0, 0, 4, 3], chord: 'clav', comp: '.x..x.x..x..x.x.', lead: 'brass', dens: .4, bass: 'x..x..x.xx..x...', bassInst: 'synbass',
      k: 'x.....x...x..x..', s: '....x.......x...', h: 'xoxoxoxoxoxoxoxo' },
    stage: { bpm: 132, swing: .32, root: 53, scale: MAJ, prog: [0, 5, 1, 4, 2, 5, 1, 4], chord: 'brass', comp: '....x.......x...', lead: 'brass', dens: .5, bass: 'x...x...x...x...', bassInst: 'bass', walk: true,
      k: 'x.......x.......', s: '....x.......x...', h: 'x..xx..xx..xx..x' },
    hills: { bpm: 118, swing: 0, steps: 12, root: 55, scale: MAJ, prog: [0, 0, 4, 4, 3, 0, 4, 0], chord: 'pluck', comp: 'x..x..x..x..', lead: 'whistle', dens: .7, bass: 'x.....x.....', bassInst: 'bass',
      k: 'x.....x.....', p: 'x.ox.ox.ox.o' },
    crystal: { bpm: 108, swing: 0, root: 56, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 3, 4], chord: 'pad', comp: 'x...............', lead: 'bell', dens: .45, bass: 'x..x..x...x..x..', bassInst: 'synbass', arp: true,
      k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', pad: 'pad' }
  };
  const BY_ID = { 'gold-reels': 'palace', 'nugget-rush': 'mine', 'gold-mine': 'mine', 'book-of-funk': 'library', 'golden-dragon': 'asia', 'lucky-clover': 'hills',
    'eye-of-ra': 'egypt', anubis: 'egypt', 'lady-luna': 'night', 'pirate-pick': 'sea', 'neon-40': 'neon', 'joker-star': 'stage', 'fortune-wheel': 'stage', 'diamond-7': 'crystal', 'dragon-hoard': 'egypt', 'elven-realm': 'night',
    menu: 'palace', roulette: 'palace', blackjack: 'palace', poker: 'night', wheel: 'stage' };
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  let ac = null, out = null, verb = null, noise = null, timer = 0, song = null, nextT = 0, step = 0, intense = false;
  function setup() {
    ac = C.sound.ctx && C.sound.ctx(); if (!ac || out) return !!ac;
    out = ac.createGain(); out.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; out.connect(comp); comp.connect(C.sound.bus());
    // kleiner Hall aus erzeugtem Nachklang
    const len = ac.sampleRate * 1.8, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb = ac.createConvolver(); verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.28; verb.connect(vg); vg.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }
  function env(g, t, a, peak, dec, sus) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * (sus || 0.0001)), t + a + dec); }
  function osc(type, f, t, end, det) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.start(t); o.stop(end); return o; }
  function send(node, wet) { node.connect(out); if (wet) { const w = ac.createGain(); w.gain.value = wet; node.connect(w); w.connect(verb); } }
  // Instrumente: Note m (MIDI) zur Zeit t, Länge d (s), Lautstärke v
  const INST = {
    piano(m, t, d, v) { const g = ac.createGain(), f = mtof(m); env(g, t, .005, v * .5, 1.4); osc('triangle', f, t, t + 1.6).connect(g); const g2 = ac.createGain(); g2.gain.value = .25; osc('sine', f * 2, t, t + 1.6).connect(g2); g2.connect(g); send(g, .35); },
    bell(m, t, d, v) { const g = ac.createGain(), f = mtof(m + 12); env(g, t, .004, v * .35, 1.8); osc('sine', f, t, t + 2).connect(g); const g2 = ac.createGain(); env(g2, t, .004, v * .18, .5); osc('sine', f * 2.76, t, t + .8).connect(g2); g2.connect(g); send(g, .5); },
    pluck(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(500, t + .25);
      env(g, t, .003, v * .32, .35); osc('sawtooth', mtof(m), t, t + .5, -6).connect(lp); osc('square', mtof(m), t, t + .5, 6).connect(lp); lp.connect(g); send(g, .25); },
    koto(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(700, t + .6);
      env(g, t, .002, v * .4, .9); const o = osc('sawtooth', mtof(m + 12), t, t + 1); o.frequency.setValueAtTime(mtof(m + 12) * 1.02, t); o.frequency.exponentialRampToValueAtTime(mtof(m + 12), t + .08); o.connect(lp); lp.connect(g); send(g, .45); },
    pad(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = intense ? 2200 : 1300; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * .12, t + .35); g.gain.setValueAtTime(v * .12, t + d - .2); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .4);
      [-9, 9].forEach(dt => osc('sawtooth', mtof(m), t, t + d + .5, dt).connect(lp)); lp.connect(g); send(g, .6); },
    clav(m, t, d, v) { const g = ac.createGain(), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 2; env(g, t, .002, v * .5, .16); osc('square', mtof(m), t, t + .25).connect(bp); bp.connect(g); send(g, .15); },
    brass(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(600, t); lp.frequency.linearRampToValueAtTime(intense ? 3600 : 2600, t + .06); lp.frequency.linearRampToValueAtTime(1400, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * .22, t + .04); g.gain.setValueAtTime(v * .2, t + Math.max(.05, d - .05)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .12);
      [-5, 5].forEach(dt => osc('sawtooth', mtof(m), t, t + d + .2, dt).connect(lp)); lp.connect(g); send(g, .3); },
    reed(m, t, d, v) { const g = ac.createGain(), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = mtof(m) * 3; bp.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * .35, t + .05); g.gain.setValueAtTime(v * .3, t + Math.max(.06, d - .05)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .1);
      const o = osc('sawtooth', mtof(m + 12), t, t + d + .15), lfo = osc('sine', 5.5, t, t + d + .15), lg = ac.createGain(); lg.gain.value = 12; lfo.connect(lg); lg.connect(o.detune); o.connect(bp); bp.connect(g); send(g, .35); },
    whistle(m, t, d, v) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * .22, t + .03); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .08);
      const o = osc('sine', mtof(m + 24), t, t + d + .1), lfo = osc('sine', 6, t, t + d + .1), lg = ac.createGain(); lg.gain.value = 8; lfo.connect(lg); lg.connect(o.detune); o.connect(g); send(g, .4); },
    lead(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = intense ? 4000 : 2600; lp.Q.value = 4;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * .16, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + .15);
      [-7, 7].forEach(dt => osc('sawtooth', mtof(m + 12), t, t + d + .2, dt).connect(lp)); lp.connect(g); send(g, .45); },
    bass(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; env(g, t, .006, v * .5, Math.min(.5, d + .1)); osc('sine', mtof(m), t, t + .7).connect(g); osc('sawtooth', mtof(m), t, t + .5).connect(lp); const lg = ac.createGain(); lg.gain.value = .25; lp.connect(lg); lg.connect(g); send(g, 0); },
    synbass(m, t, d, v) { const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(220, t + .18); lp.Q.value = 6;
      env(g, t, .003, v * .42, .22); osc('sawtooth', mtof(m), t, t + .3).connect(lp); lp.connect(g); send(g, 0); }
  };
  const DRUM = {
    k(t, v) { const g = ac.createGain(); env(g, t, .002, v * .9, .32); const o = osc('sine', 150, t, t + .4); o.frequency.exponentialRampToValueAtTime(42, t + .18); o.connect(g); send(g, 0); },
    s(t, v) { const s = ac.createBufferSource(); s.buffer = noise; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500; const g = ac.createGain(); env(g, t, .002, v * .35, .18); s.connect(hp); hp.connect(g); s.start(t); s.stop(t + .25);
      const tg = ac.createGain(); env(tg, t, .002, v * .25, .08); osc('triangle', 190, t, t + .12).connect(tg); tg.connect(g); send(g, .3); },
    h(t, v) { const s = ac.createBufferSource(); s.buffer = noise; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500; const g = ac.createGain(); env(g, t, .001, v * .16, .05); s.connect(hp); hp.connect(g); s.start(t); s.stop(t + .08); send(g, .1); },
    p(t, v) { const g = ac.createGain(); env(g, t, .002, v * .35, .12); const o = osc('sine', 340, t, t + .16); o.frequency.exponentialRampToValueAtTime(210, t + .1); o.connect(g); send(g, .2); },
    gong(t, v) { const g = ac.createGain(); env(g, t, .01, v * .22, 3.2); [98, 131.7, 177.4, 242].forEach((f, i) => osc('sine', f, t, t + 3.4, i * 7).connect(g)); send(g, .7); }
  };

  // Stück erzeugen: Akkorde aus der Tonleiter, Melodie als Motiv A A' B A' über 8 Takte
  function compose(id) {
    const st = STYLES[BY_ID[id] || 'fruits'], r = rng(hash(id)), steps = st.steps || 16, sc = st.scale;
    const root = st.root + (BY_ID[id] ? 0 : Math.floor(r() * 5) - 2);
    const deg = (d, o) => { const n = sc.length, i = ((d % n) + n) % n, oc = Math.floor(d / n); return root + sc[i] + 12 * (oc + (o || 0)); };
    const chord = d => [deg(d), deg(d + 2), deg(d + 4)];
    const motif = () => { const ns = []; let cur = 7 + Math.floor(r() * 3); for (let i = 0; i < steps; i++) { const strong = i % 4 === 0; if (r() < (strong ? st.dens + .25 : st.dens * .6)) { cur += Math.floor(r() * 5) - 2; cur = Math.max(4, Math.min(13, cur)); ns.push([i, cur, r() < .3 ? 2 : 1]); } } return ns; };
    const A = motif(), B = motif(), A2 = A.map(([i, n, l], k) => [i, k === A.length - 1 ? 7 : n, l]);
    const lead = [A, A2, B, A2, A, A2, B, A.map(([i, n, l]) => [i, n, l]).concat([[steps - 4, 7, 4]])];
    return { st, steps, deg, chord, lead, spb: 60 / st.bpm / 4 };
  }
  function schedule(t, i) {
    const s = song, st = s.st, n = s.steps, bar = Math.floor(i / n) % 8, pos = i % n, d = st.prog[bar], sw = pos % 2 ? st.swing * s.spb : 0, T = t + sw;
    const hit = (pat, p) => pat && pat[p % pat.length];
    ['k', 's', 'h', 'p'].forEach(k => { const c = hit(st[k], pos); if (c === 'x' || c === 'o') DRUM[k](T, c === 'x' ? 1 : .5); });
    if (intense && !st.h && pos % 2 === 0) DRUM.h(T, .6); else if (intense && st.h && st.h[pos] === '.' && pos % 2 === 1) DRUM.h(T, .35);
    if (st.gong && pos === 0 && bar % 4 === 0) DRUM.gong(T, 1);
    const ch = s.chord(d);
    if (hit(st.comp, pos) === 'x') { const len = st.chord === 'pad' ? s.spb * n : s.spb * 2.5; ch.forEach(m => INST[st.chord](m, T, len, .7)); }
    if (st.pad && st.chord !== 'pad' && pos === 0) ch.forEach(m => INST.pad(m, T, s.spb * n, .5));
    if (st.arp && (intense || pos % 2 === 0)) INST.pluck(ch[(pos >> (intense ? 0 : 1)) % 3] + 12, T, s.spb, .45);
    const bh = hit(st.bass, pos);
    if (bh === 'x' || bh === 'o') {
      let m = s.deg(d, -2); if (st.oct && pos % 4 === 2) m += 12; if (st.fifth && bh === 'o') m = s.deg(d + 4, -2);
      if (st.walk) m = s.deg(d + [0, 2, 4, 5][(pos >> 2) % 4], -2);
      if (st.bassInst === 'synbass' && st.bass === 'xxxxxxxxxxxxxxxx' && pos % 2) m += 12;
      INST[st.bassInst](m, T, s.spb * 1.5, bh === 'x' ? .9 : .6);
    }
    s.lead[bar].forEach(([p, nn, l]) => { if (p === pos) INST[st.lead](s.deg(nn + (intense ? 7 : 0), 0) - 12, T, s.spb * l * 1.6, .8); });
  }
  function tick() {
    if (!song || !ac) return;
    while (nextT < ac.currentTime + 0.15) { schedule(nextT, step); nextT += song.spb * (intense ? .94 : 1); step++; }
  }
  const M = {
    get on() { return C.data.music !== false; },
    set on(v) { C.data.music = !!v; C.save(); if (v && M.want) M.play(M.want); else if (!v) M.stop(); },
    want: null,
    play(id) {
      M.want = id; if (!M.on || !C.sound.on || !setup()) return;
      if (song && song.id === id) return;
      M.stop(true); song = compose(id); song.id = id; step = 0; nextT = ac.currentTime + 0.1; intense = false;
      out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(0.5, ac.currentTime + 1.2);
      clearInterval(timer); timer = setInterval(tick, 40); tick();
    },
    stop(keepWant) { if (!keepWant) M.want = null; clearInterval(timer); timer = 0; if (out && ac) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .15); } song = null; },
    intense(v) { intense = !!v; },
    duck(on) { if (out && ac && song) out.gain.setTargetAtTime(on ? 0.18 : 0.5, ac.currentTime, .1); },
    styles: STYLES, BY_ID, compose
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (song) { const w = M.want; M.stop(); M.want = w; } } else if (M.want) M.play(M.want); });
  G.CasinoMusic = M;
})(window);
