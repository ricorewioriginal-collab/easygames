/* Groove Arena – eingebaute eigene Songs („Groove Originale“): komplett im Gerät erzeugte Musik (Web Audio), ohne Dateien und ohne Fremdrechte.
 * Tempo, Taktbeginn und Songaufbau sind bekannt – kein Mikrofon, kein Internet, kein Mitklopfen nötig.
 * Aufbau je Song (in Phrasen zu 8 Schlägen): Intro 1 · Strophe 4 · Refrain 4 · Strophe 4 · Refrain 4 · Bridge 2 · Refrain 4 · Finale 1.
 * player() hat dieselbe Schnittstelle wie der YouTube-Player in media.js. */
(function () {
  'use strict';
  const FORM = [['intro', 1], ['verse', 4], ['chorus', 4], ['verse', 4], ['chorus', 4], ['bridge', 2], ['chorus', 4], ['outro', 1]], BEATS = FORM.reduce((s, x) => s + x[1] * 8, 0);
  const T = (id, title, style, bpm, root, min, verse, chorus, kit, lead, o) => { const spb = 60 / bpm, len = BEATS * spb; let p = 0; return Object.assign({ id, title, artist: 'Groove Originale', style, bpm, spb, root, min, verse, chorus, kit, lead, len, dur: Math.round(len + 2), level: 2, sections: FORM.map(([type, n]) => { const t0 = p * 8 * spb; p += n; return { type, t0, t1: p * 8 * spb }; }), cover: 'assets3d/ui/track-' + id + '.webp' }, o || {}); };
  // Akkorde als Stufen der Tonleiter (0 = Grundton); kit = Schlagzeug/Bass-Art, lead = Klang der Melodie
  const LIST = [
    T('neonherz', 'Neonherz', 'pop', 122, 57, 1, [0, 5, 2, 6], [5, 6, 0, 0], 'house', 'saw', { world: 'arena' }),
    T('betonpuls', 'Betonpuls', 'hiphop', 94, 52, 1, [0, 0, 5, 6], [0, 5, 3, 4], 'boom', 'bell', { world: 'city' }),
    T('sonnentakt', 'Sonne im Takt', 'latin', 98, 57, 1, [0, 3, 4, 0], [5, 6, 0, 4], 'reggaeton', 'brass', { world: 'beach' }),
    T('sternsignal', 'Sternsignal', 'kpop', 128, 54, 1, [0, 5, 3, 4], [5, 2, 6, 0], 'electro', 'square', { world: 'space', level: 3 }),
    T('spiegelkugel', 'Spiegelkugel', 'disco', 116, 57, 1, [0, 3, 0, 4], [3, 6, 2, 5], 'disco', 'strings', { world: 'disco' }),
    T('huepfmonster', 'Hüpfmonster', 'kids', 112, 60, 0, [0, 3, 0, 4], [0, 4, 3, 4], 'bounce', 'flute', { world: 'aurora', level: 1 }),
    T('vollgas', 'Vollgas', 'fitness', 134, 52, 1, [0, 0, 5, 6], [0, 5, 2, 6], 'trance', 'saw', { world: 'city', level: 3 }),
    T('staubstiefel', 'Staubige Stiefel', 'line', 108, 55, 0, [0, 0, 3, 4], [3, 0, 4, 0], 'country', 'pluck', { world: 'beach', level: 1 }),
    T('konfetti', 'Konfettikanone', 'party', 130, 57, 0, [0, 4, 5, 3], [0, 3, 4, 0], 'house', 'brass', { world: 'disco' }),
    T('sternenzelt', 'Sternenzelt', 'schlager', 126, 60, 0, [0, 5, 3, 4], [3, 4, 0, 5], 'schlager', 'accordion', { world: 'arena', level: 1 }),
    T('mitternacht', 'Mitternachtsbahn', 'disco', 104, 57, 1, [0, 6, 5, 6], [5, 2, 6, 3], 'synthwave', 'square', { world: 'city', level: 2 }),
    T('polarfeuer', 'Polarfeuer', 'kpop', 124, 59, 1, [5, 6, 0, 0], [0, 6, 5, 4], 'trance', 'strings', { world: 'aurora', level: 3 }),
  ];
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function rng(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } let s = (h >>> 0) % 2147483646 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* ---------- Komposition: ein Takt (4 Schläge) → Ereignisse [Schlag, Instrument, …] ---------- */
  const RHY = [[0, 1, 1.5, 2.5, 3], [0, .5, 1.5, 2, 3], [0, .75, 1.5, 2, 2.75], [.5, 1, 2, 2.5, 3.5], [0, 1, 2, 2.5, 3], [0, .5, 1, 2, 3, 3.5]];
  function compose(tr) {
    const r = rng(tr.id), sc = tr.min ? MIN : MAJ, note = d => { const o = Math.floor(d / 7); return tr.root + sc[d - o * 7] + 12 * o; };
    // Melodie: Motiv über 4 Takte, starke Zeiten auf Akkordtönen, dazwischen in kleinen Schritten
    const tune = (prog, dense, base) => { const mA = RHY[(r() * RHY.length) | 0], mB = RHY[(r() * RHY.length) | 0]; let last = base; return prog.map((c, bi) => { const rh = (bi % 2 ? mB : mA).filter((x, i) => dense || i % 2 === 0 || r() < .35); return rh.map((b, i) => { let d; if (b % 2 === 0 || i === 0) { const opts = [c, c + 2, c + 4, c + 7].map(x => { while (x < base - 3) x += 7; while (x > base + 5) x -= 7; return x; }); opts.sort((x, y) => Math.abs(x - last) - Math.abs(y - last)); d = opts[r() < .7 ? 0 : 1]; } else d = last + (r() < .5 ? -1 : 1) * (r() < .8 ? 1 : 2); d = Math.max(base - 4, Math.min(base + 6, d)); last = d; const nx = rh[i + 1] === undefined ? 4 : rh[i + 1]; return [b, d, Math.min(1.4, (nx - b) * .92)]; }); }); };
    const vt = tune(tr.verse, false, 4), ct = tune(tr.chorus, true, 7), bars = [], lab = []; FORM.forEach(([t, n]) => { for (let i = 0; i < n * 2; i++) lab.push([t, i, n * 2]); });
    lab.forEach(([sec, i, n], bar) => {
      const e = [], add = (b, k, ...a) => e.push([b, k, ...a]), ch = sec === 'chorus', br = sec === 'bridge', intro = sec === 'intro', out = sec === 'outro', prog = ch || out ? tr.chorus : tr.verse, c = prog[i % 4], last = i === n - 1, kit = tr.kit, tri = [c, c + 2, c + 4], low = note(c) - 24 + (note(c) - 24 < 33 ? 12 : 0);
      const four = kit !== 'boom' && kit !== 'reggaeton' && kit !== 'country' && kit !== 'schlager';
      // Schlagzeug
      if (intro) { for (let b = 0; b < 4; b++) add(b, i ? 'kick' : 'hat', i ? .8 : .5); if (i) { add(3, 'clap', .6); add(3.5, 'clap', .7); } }
      else if (br && i < 2) { add(0, 'kick', .9); for (let b = 0; b < 4; b++) add(b + .5, 'hat', .4); }
      else if (br) { const s = last ? .25 : .5; for (let b = 0; b < 4; b += s) add(b, 'snare', .25 + b * .1 + (last ? .2 : 0)); }
      else if (kit === 'boom') { [0, 1.5, 2.5].forEach(b => add(b, 'kick', 1)); [1, 3].forEach(b => add(b, 'snare', .95)); for (let b = 0; b < 4; b += .5) add(b + (b % 1 ? .07 : 0), 'hat', b % 1 ? .3 : .5); if (ch) { add(2.75, 'hat', .3); add(3.75, 'hat', .35); add(3.5, 'open', .4); } }
      else if (kit === 'reggaeton') { [0, 1, 2, 3].forEach(b => add(b, 'kick', .95)); [.75, 1.5, 2.75, 3.5].forEach(b => add(b, 'snare', .62)); for (let b = 0; b < 4; b += .5) add(b + .25, 'shake', .35); if (ch) [0, .75, 1.5, 2, 2.75, 3.5].forEach((b, k) => add(b, 'conga', .5, k % 3)); }
      else if (kit === 'country' || kit === 'schlager') { [0, 2].forEach(b => add(b, 'kick', 1)); [1, 3].forEach(b => add(b, kit === 'country' ? 'clap' : 'snare', .8)); for (let b = 0; b < 4; b += .5) add(b, 'hat', b % 1 ? .45 : .28); if (ch && kit === 'schlager') [1, 3].forEach(b => add(b, 'kick', .8)); }
      else { for (let b = 0; b < 4; b++) { add(b, 'kick', 1); add(b + .5, kit === 'disco' || ch ? 'open' : 'hat', .42); if (kit !== 'bounce') { add(b + .25, 'hat', .2); add(b + .75, 'hat', .24); } } [1, 3].forEach(b => add(b, kit === 'synthwave' ? 'snare' : 'clap', .85)); }
      if (last && !br && !out && !intro) [3, 3.25, 3.5, 3.75].forEach((b, k) => add(b, 'tom', .6, k)); if (ch && i === 0 || out && i === 0) add(0, 'crash', .7); if (br && last || intro && last) add(0, 'rise', .5, 4);
      if (out && last) { add(0, 'crash', .8); }
      // Bass
      const b8 = (l, o) => l.forEach(([b, d, s]) => add(b, 'bass', low + (s || 0), d, o || 1)); if (!(intro && !i) && !(out && last)) {
        if (br) b8([[0, 3.6]], .8); else if (kit === 'house' || kit === 'electro' || kit === 'trance') b8([0, 1, 2, 3].flatMap(b => kit === 'trance' ? [[b + .25, .2], [b + .5, .2], [b + .75, .2]] : [[b + .5, .4], ch ? [b + .75, .2, 12] : [b + .5, .1]]));
        else if (kit === 'disco') b8([0, 1, 2, 3].flatMap(b => [[b, .4], [b + .5, .4, 12]])); else if (kit === 'synthwave') b8([0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, .42])); else if (kit === 'boom') b8([[0, 1.3], [1.5, .8], [2.5, 1.2]], 1.15);
        else if (kit === 'reggaeton') b8([[0, .7], [.75, .6], [1.5, .45], [2, .7], [2.75, .6], [3.5, .4, 7]]); else b8([[0, .85], [2, .85, 7], ...(ch ? [[3, .4, 5], [3.5, .4, 7]] : [])]); }
      if (out && last) b8([[0, 3.5]]);
      // Akkorde
      const chord = (b, d, g, k) => add(b, k, tri.map(x => { let m = note(x); while (m > tr.root + 14) m -= 12; return m; }), d, g);
      if (out && last) chord(0, 3.8, .9, 'pad'); else { if (br || intro || kit === 'trance' || kit === 'synthwave' || kit === 'boom') chord(0, 3.9, br ? .8 : .5, 'pad');
        if (!br && !intro) { if (kit === 'country' || kit === 'schlager' || kit === 'bounce') [1, 3].forEach(b => { chord(b, .3, .7, kit === 'country' ? 'strum' : 'stab'); if (ch) chord(b + .5, .2, .45, kit === 'country' ? 'strum' : 'stab'); }); else if (kit === 'disco') [.5, .75, 1.5, 2.5, 2.75, 3.5].forEach(b => chord(b, .16, .6, 'strum')); else if (kit === 'reggaeton') [.5, 1.5, 2.5, 3.5].forEach(b => chord(b, .3, .55, 'stab')); else if (ch) (kit === 'boom' ? [0, 2.5] : [0, .75, 1.5, 2.25, 3]).forEach(b => chord(b, .55, .8, 'stab')); else [.5, 1.5, 2.5, 3.5].forEach(b => chord(b, .2, .35, 'stab')); } }
      if (ch && four) for (let b = 0; b < 4; b += .5) add(b + .25, 'arp', note(tri[(b * 2) % 3] + 14), .2, .3);   // Glitzer im Refrain
      // Melodie
      if (ch) ct[i % 4].forEach(([b, d, l]) => add(b, 'lead', note(d), l, i > 3 ? 1 : .9)); else if (sec === 'verse' && i > 1) vt[i % 4].forEach(([b, d, l]) => add(b, 'lead', note(d), l, .55)); else if (br) [0, 1, 2, 3].forEach(b => add(b, 'arp', note(tri[b % 3] + 7), .9, .6));
      bars.push(e);
    }); return bars;
  }

  /* ---------- Klangerzeugung ---------- */
  function synth(ac, dest, tr) {
    const S = {}, bus = ac.createGain(), duck = ac.createGain(), comp = ac.createDynamicsCompressor(), fx = ac.createGain(), dl = ac.createDelay(1), fb = ac.createGain(), rv = ac.createConvolver(), rg = ac.createGain();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .16; bus.gain.value = .62; duck.connect(bus); bus.connect(comp); { const g = ac.createGain(); g.gain.value = .8; comp.connect(g); g.connect(dest); }
    dl.delayTime.value = tr.spb * .75; fb.gain.value = .28; fx.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(duck); rg.gain.value = .42; fx.connect(rv); rv.connect(rg); rg.connect(duck);
    { const n = ac.sampleRate * 1.3 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } rv.buffer = b; }
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const env = (t, g, a, d, to) => { const v = ac.createGain(); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0008, t + a + d); v.connect(to); return v; };
    const osc = (type, f, t, d, to, det) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d); return o; };
    const noise = (t, d, type, f, q, g, a) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(); s.buffer = nb; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; s.connect(fl); fl.connect(env(t, g, a || .001, d, bus)); s.start(t, (t * 7.13) % .9); s.stop(t + d + .05); return fl; };
    const lp = (t, f0, f1, d, q, to) => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t + d); f.connect(to); return f; };
    const pump = !/boom|reggaeton|country|schlager/.test(tr.kit);
    const I = {
      kick(t, g) { const v = env(t, g * .95, .002, .26, bus), o = osc('sine', 160, t, .32, v); o.frequency.exponentialRampToValueAtTime(46, t + .1); noise(t, .02, 'highpass', 3000, .5, g * .16); if (pump) { duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(.42, t); duck.gain.linearRampToValueAtTime(1, t + Math.min(.3, tr.spb * .7)); } },
      snare(t, g) { noise(t, .17, 'bandpass', 2100, .6, g * .62); osc('triangle', 205, t, .12, env(t, g * .35, .001, .1, bus)).frequency.exponentialRampToValueAtTime(140, t + .1); },
      clap(t, g) { [0, .011, .022].forEach((x, i) => noise(t + x, i === 2 ? .15 : .012, 'bandpass', 1500, 1.1, g * .75)); },
      hat(t, g) { noise(t, .035, 'highpass', 8200, .7, g * .4); }, open(t, g) { noise(t, .16, 'highpass', 7200, .7, g * .42); }, shake(t, g) { noise(t, .06, 'bandpass', 6000, 1.2, g * .4, .012); },
      crash(t, g) { noise(t, 1.3, 'highpass', 5200, .4, g * .3); }, rise(t, g, b) { const d = b * tr.spb, f = noise(t, .1, 'bandpass', 500, 1.4, g * .5, d); f.frequency.exponentialRampToValueAtTime(7000, t + d); },
      tom(t, g, k) { const f = [210, 180, 150, 120][k] || 150, o = osc('sine', f, t, .24, env(t, g * .6, .002, .2, bus)); o.frequency.exponentialRampToValueAtTime(f * .55, t + .18); },
      conga(t, g, k) { const f = [330, 260, 390][k] || 300; osc('sine', f, t, .16, env(t, g * .4, .002, .12, bus)).frequency.exponentialRampToValueAtTime(f * .82, t + .1); },
      bass(t, m, d, g) { const L = d * tr.spb, v = env(t, .42 * g, .006, L, duck), f = lp(t, tr.kit === 'boom' ? 320 : 900, 170, Math.max(.08, L), 3, v), sub = tr.kit === 'boom'; osc(sub ? 'triangle' : 'sawtooth', hz(m), t, L + .1, f); osc(sub ? 'sine' : 'square', hz(sub ? m : m), t, L + .1, f, 5); },
      pad(t, ms, d, g) { const L = d * tr.spb, v = ac.createGain(); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.075 * g, t + .18); v.gain.setValueAtTime(.075 * g, t + Math.max(.2, L - .2)); v.gain.linearRampToValueAtTime(.0001, t + L + .15); v.connect(duck); v.connect(fx); const f = lp(t, 900, 2200, L, .6, v); ms.forEach(m => { osc('sawtooth', hz(m), t, L + .2, f, -8); osc('sawtooth', hz(m), t, L + .2, f, 8); }); },
      stab(t, ms, d, g) { const L = d * tr.spb, v = env(t, .11 * g, .004, L + .06, duck); v.connect(fx); const f = lp(t, 4200, 700, L + .05, 1.5, v); ms.forEach(m => { osc('sawtooth', hz(m + 12), t, L + .15, f, -7); osc('square', hz(m), t, L + .15, f, 7); }); },
      strum(t, ms, d, g) { ms.concat(ms[0] + 12).forEach((m, i) => { const x = t + i * .009, v = env(x, .1 * g, .002, d * tr.spb + .12, duck), f = lp(x, 5200, 900, .14, 1, v); osc('sawtooth', hz(m + 12), x, d * tr.spb + .2, f); osc('triangle', hz(m + 12), x, d * tr.spb + .2, f); }); },
      arp(t, m, d, g) { const v = env(t, .06 * g * 1.6, .003, d * tr.spb + .1, duck); v.connect(fx); osc('triangle', hz(m), t, d * tr.spb + .2, v); osc('sine', hz(m + 12), t, d * tr.spb + .2, v); },
      lead(t, m, d, g) { const L = Math.max(.12, d * tr.spb), k = tr.lead, v = ac.createGain(), pk = { saw: .15, square: .1, bell: .2, brass: .15, strings: .12, flute: .22, pluck: .22, accordion: .11 }[k] * g; v.connect(duck); v.connect(fx);
        const pluck = k === 'bell' || k === 'pluck'; v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(pk, t + (k === 'strings' ? .05 : k === 'flute' ? .03 : .008)); if (pluck) v.gain.exponentialRampToValueAtTime(.0008, t + L + .35); else { v.gain.linearRampToValueAtTime(pk * .75, t + L * .7); v.gain.linearRampToValueAtTime(.0001, t + L + .06); } const E = L + (pluck ? .4 : .1);
        const f = lp(t, k === 'brass' ? 1200 : 5200, k === 'brass' ? 3800 : k === 'flute' ? 2600 : 2400, k === 'brass' ? .09 : L, 1, v), vib = o => { if (L > .3 && !pluck) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = 5.4; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(9, t + .3); l.connect(a); a.connect(o.detune); l.start(t); l.stop(t + E); } return o; }, F = hz(m + 12);
        if (k === 'bell') { osc('sine', F, t, E, f); const w = env(t, .4, .001, .18, f); osc('sine', F * 2.76, t, .25, w); osc('triangle', F / 2, t, E, f); } else if (k === 'flute') { vib(osc('sine', F, t, E, f)); vib(osc('triangle', F, t, E, f)); } else if (k === 'pluck') { osc('sawtooth', F, t, E, f); osc('triangle', F, t, E, f, 6); } else if (k === 'accordion') { vib(osc('square', F, t, E, f, -9)); vib(osc('sawtooth', F, t, E, f, 9)); osc('square', F / 2, t, E, f); } else if (k === 'square') { vib(osc('square', F, t, E, f)); vib(osc('sawtooth', F / 2, t, E, f, 6)); } else { vib(osc('sawtooth', F, t, E, f, -9)); vib(osc('sawtooth', F, t, E, f, 9)); osc('sawtooth', F / 2, t, E, f); } },
    };
    S.at = (t, ev) => I[ev[1]](t, ...ev.slice(2)); S.out = comp; return S;
  }
  const cache = {}, barsOf = tr => cache[tr.id] || (cache[tr.id] = compose(tr));

  /* ---------- Wiedergabe ---------- */
  function player(tr, cb) {
    const P = { ready: false, own: true, state: -1, t0: 0, at: 0, err: null, vol_: 1 }, evs = []; barsOf(tr).forEach((e, b) => e.forEach(x => evs.push([(b * 4 + x[0]) * tr.spb, x]))); evs.sort((a, b) => a[0] - b[0]);
    let ac = null, out = null, S = null, base = 0, k = 0, tm = 0;
    const live = () => ac && ac.state === 'running', lat = () => Math.min(.25, (ac && (ac.outputLatency || ac.baseLatency)) || 0), end = tr.len + 1.6;
    function stop() { clearInterval(tm); tm = 0; if (out) { const o = out; try { o.gain.cancelScheduledValues(ac.currentTime); o.gain.setTargetAtTime(0, ac.currentTime, .015); } catch (e) { } setTimeout(() => { try { o.disconnect(); } catch (e) { } }, 120); } out = S = null; }
    function start() { stop(); ac = window.GASound ? GASound.ctx() : null; if (!ac) return; const go = () => { if (P.state !== 1 || S) return; out = ac.createGain(); out.gain.value = P.vol_; out.connect(ac.destination); S = synth(ac, out, tr); const t = P.time(); base = ac.currentTime + .05 - t; P.t0 = t - .05 - lat(); P.at = performance.now(); k = 0; while (k < evs.length && evs[k][0] < t) k++; }; if (live()) go(); tm = setInterval(() => { if (!live()) return; if (!S) go(); const ah = ac.currentTime + (document.hidden ? 1.6 : .35); while (k < evs.length && base + evs[k][0] < ah) { const t = base + evs[k][0]; if (t > ac.currentTime - .03) S.at(Math.max(t, ac.currentTime), evs[k][1]); k++; } if (P.time() > end) { P.state = 0; P.t0 = end; stop(); if (cb) cb('state', P); } }, 60); }
    P.silent = () => P.state === 1 && !live();   // Browser gibt den Ton erst nach einem Tastendruck frei
    P.time = () => { const now = performance.now(); if (P.state !== 1) return Math.max(0, P.t0); const p = P.t0 + (now - P.at) / 1000; if (S && now - P.at > 250) { const a = ac.currentTime - base - lat(), d = a - p; P.t0 = Math.abs(d) < .25 ? p + d * .25 : a; P.at = now; return Math.max(0, P.t0); } return Math.max(0, p); };
    P.play = () => { if (P.state === 1) return; if (P.t0 >= end - .1) P.t0 = 0; P.at = performance.now(); P.state = 1; start(); if (cb) cb('state', P); };
    P.pause = () => { if (P.state !== 1) return; const t = P.time(); P.state = 2; P.t0 = t; stop(); if (cb) cb('state', P); };
    P.seek = s => { P.t0 = Math.max(0, s); P.at = performance.now(); if (P.state === 1) start(); }; P.yt = { __set: t => { P.t0 = t; P.at = performance.now(); if (S) { base = ac.currentTime - t; while (k < evs.length && evs[k][0] < t) k++; } } };   // __set: Tests spulen vor
    P.vol = v => { P.vol_ = v / 100; if (out) out.gain.setTargetAtTime(P.vol_, ac.currentTime, .04); }; P.destroy = () => { P.state = 2; stop(); };
    P.playing = () => P.state === 1; P.ended = () => P.state === 0; P.duration = () => tr.dur; P.info = () => ({ author: tr.artist, title: tr.title });
    setTimeout(() => { P.ready = true; if (cb) cb('ready', P); }, 0); return P;
  }
  // Ausschnitt als Audiopuffer (Tests, Trailer)
  async function render(tr, from, len) { const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, ac = new OC(2, Math.ceil(len * 44100), 44100), S = synth(ac, ac.destination, tr); barsOf(tr).forEach((e, b) => e.forEach(x => { const t = (b * 4 + x[0]) * tr.spb - from; if (t >= 0 && t < len) S.at(t, x); })); return ac.startRendering(); }
  // schnellere Fassung (Party-Regel „Turbo“)
  const faster = (tr, k) => T(tr.id, tr.title, tr.style, Math.round(tr.bpm * k), tr.root, tr.min, tr.verse, tr.chorus, tr.kit, tr.lead, { world: tr.world, level: tr.level });
  window.GATracks = { LIST, faster, byId: id => LIST.find(t => t.id === id), player, render, compose: barsOf, BEATS };
})();
