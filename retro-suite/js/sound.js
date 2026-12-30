/* Retro Gamesuite – Ton: eigene Melodien und Effekte, live erzeugt (Puls, Dreieck, Rauschen + Echo). Keine Tondateien. */
(function () {
  'use strict';
  let AC = null, out, mus, fx, echo, cur = null, waves = {}, nb;
  const S = RS.S = { sfx: true, music: true, vol: .8 };
  Object.assign(S, RS.load('sound', {}));
  function ctx() {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C();
      const lim = AC.createDynamicsCompressor(); out = AC.createGain(); out.gain.value = S.vol; out.connect(lim); lim.connect(AC.destination);
      mus = AC.createGain(); mus.gain.value = .5; mus.connect(out); fx = AC.createGain(); fx.gain.value = .75; fx.connect(out);
      echo = AC.createDelay(1); echo.delayTime.value = .21; const f = AC.createBiquadFilter(), fb = AC.createGain(), w = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 2400; fb.gain.value = .36; w.gain.value = .3; echo.connect(f); f.connect(fb); fb.connect(echo); f.connect(w); w.connect(mus);
      const n = AC.sampleRate; nb = AC.createBuffer(1, n, n); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      [.5, .25, .125].forEach(q => { const N = 24, re = new Float32Array(N), im = new Float32Array(N); for (let k = 1; k < N; k++) { re[k] = 2 / (k * Math.PI) * Math.sin(Math.PI * k * q); } waves[q] = AC.createPeriodicWave(re, im); });
    }
    if (AC.state === 'suspended') AC.resume(); return AC;
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function tone(t, f, d, v, type, f2, dest, wet) {
    const o = AC.createOscillator(), g = AC.createGain(); if (typeof type === 'number') o.setPeriodicWave(waves[type]); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.setTargetAtTime(v * .6, t + .02, .08); g.gain.setTargetAtTime(.0001, t + d * .8, d * .12 + .01);
    o.connect(g); g.connect(dest); if (wet) g.connect(echo); o.start(t); o.stop(t + d + .15);
  }
  function noise(t, d, f, v, type, dest, f2) { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nb; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(dest); s.start(t, Math.random() * .6); s.stop(t + d + .02); }

  // Eigene Kompositionen. ch: Akkorde je Takt [Grundton, 'm'|'d'], mel: 16 Achtel-Schritte je Takt (Stufen über C5, . = Pause, - = halten)
  const SONGS = {
    flug: { bpm: 148, ch: [[36, 'd'], [43, 'd'], [45, 'm'], [41, 'd'], [36, 'd'], [40, 'm'], [41, 'd'], [43, 'd']], bass: 2, drum: 'x.hxs.h.x.hxs.hh', mel: ['7---4.7.c-----b.', 'b---7.2.7-------', 'c---9.c.e---c-9-', 'c-b-9-7-9-------', 'c---7.c.e-----f-', 'e---b---7---b---', '9-9-c-9-7---5---', '7---9---b---2---'] },
    takt: { bpm: 108, ch: [[36, 'd'], [36, 'd'], [41, 'd'], [43, 'd'], [45, 'm'], [38, 'm'], [43, 'd'], [36, 'd']], bass: 1, drum: 's.hhs.h.s.hhs.ss', mel: ['0.0.4.4.7---4---', '0.4.7.4.c---....', '9.9.c.9.7---5---', '7.5.4.2.4---2---', 'c.c.b.9.b---9---', '9.7.5.4.5---9---', 'b.9.7.5.7.7.7.7.', 'c---7---c-------'] },
    zack: { bpm: 168, ch: [[43, 'd'], [43, 'd'], [36, 'd'], [38, 'd']], bass: 2, drum: 'x.hxs.xhx.hxs.sh', mel: ['b.b.7.b.e---b---', '7.9.b.9.7.4.2---', 'c.c.9.c.f---c---', '9.b.9.6.2---6---'] },
    ring: { bpm: 132, ch: [[40, 'm'], [40, 'm'], [43, 'd'], [38, 'd'], [36, 'd'], [38, 'd'], [40, 'm'], [35, 'd']], bass: 1, drum: 'x.xhs.h.x.xhs.hs', mel: ['4-..4.7.9---7---', '4-..4.2.-1------', 'b-..b.9.7---9---', '6---9---e-------', 'c-..c.b.9---7---', '9-..9.7.6---2---', '4.7.b.7.4---....', '3---6---b---....'] },
    hof: { bpm: 104, ch: [[38, 'm'], [38, 'm'], [43, 'd'], [36, 'd']], bass: 1, drum: 'x..xs.h.xx.hs.hh', mel: ['2.5.9..5....7.5.', '9---7.5.2-------', 'b.b.9..7....b.9.', '7.4.0..4....5.4.'] },
    turm: { bpm: 100, ch: [[45, 'm'], [38, 'm'], [40, 'd'], [45, 'm'], [41, 'd'], [36, 'd'], [38, 'm'], [40, 'd']], bass: 1, arp: 1, drum: 'x...h..hx...h...', mel: ['9..c..e---c-9---', '5..9..c---9-5---', '8..b..e---b-8---', '9-------....4.8.', '9..c..9---5-9---', '7..c..e---c-7---', '5..9..f---e-c---', 'b---8---4-------'] },
    fliesen: { bpm: 84, ch: [[45, 'm'], [41, 'd'], [36, 'd'], [43, 'd'], [45, 'm'], [38, 'm'], [40, 'm'], [40, 'd']], arp: 1, bass: 1, drum: 'x...h...x.h.h...', mel: ['4---7-9-c---b-9-', '9---7-5-4-------', '7---4-2-0---2-4-', '7-------2-------', 'c---b-9-e---c---', 'd---c-9-5-------', 'b---9-7-4---7---', '8-------b-------'] },
    suite: { bpm: 96, ch: [[45, 'm'], [41, 'd'], [48, 'd'], [43, 'd']], arp: 1, drum: 'x..h..x.x.h...h.', mel: ['9..7..4-..2.4---', '5..4..0-..-3.0---', '7..9..c-..b.7---', 'b..9..7-..2.-1---'] },
    kupfer: { bpm: 138, ch: [[43, 'd'], [40, 'm'], [36, 'd'], [38, 'd'], [43, 'd'], [47, 'm'], [36, 'd'], [38, 'd']], bass: 1, drum: 'x.h.s.h.x.hxs.h.', mel: ['7.b.e.b.9.7---..', '7.4.7.b.9---7.4.', '4.7.c.b.9.7.4---', '2.6.9.c.b---9---', 'b.b.e.b.9.b---7.', '6.b.e.f.e---b---', 'c.b.9.7.4.7---9.', 'b-9-7-6-7------.'] },
    sturm: { bpm: 156, ch: [[38, 'm'], [38, 'm'], [34, 'd'], [36, 'd'], [31, 'm'], [38, 'm'], [34, 'd'], [33, 'd']], bass: 2, drum: 'x.hxs.h.x.hxs.hh', mel: ['2...5...9---7.5.', '9---7-5-2-------', '5...a...9---7.5.', '7-----4---0-----', '-2..2...5---7.a.', '9---5---2---5---', 'a---9---7---5---', '4---7---9-----1-'] },
    moor: { bpm: 84, ch: [[40, 'm'], [36, 'd'], [38, 'd'], [35, 'm']], arp: 2, drum: '....h.......h...', mel: ['4-----7---b-----', '9---7---4-------', '6-----9---e---c-', 'b-------6---7---'] },
    stern: { bpm: 144, ch: [[36, 'm'], [44, 'd'], [39, 'd'], [46, 'd']], bass: 2, drum: 'x.h.s.hxx.h.s.hh', mel: ['0-3-7---5-3-7---', '8---7-5-3---0---', '7-a-f---e-c-a---', '5---7---a-9-5-2-'] },
    duell: { bpm: 126, ch: [[45, 'm'], [45, 'm'], [43, 'd'], [40, 'm'], [41, 'd'], [43, 'd'], [45, 'm'], [40, 'd']], bass: 1, drum: 'x..xs..hx.xxs.h.', mel: ['9.9.c.9.....7.9.', '4---2.4-........', 'b.b.e.b.....9.7.', '4-------7---b---', 'c.c.9.5.....c.b.', 'b---7---2---7---', '9-c-e-----c-9---', '8---b---e-------'] },
    taschi: { bpm: 116, ch: [[36, 'd'], [41, 'd'], [43, 'd'], [36, 'd'], [45, 'm'], [41, 'd'], [38, 'm'], [43, 'd']], bass: 1, arp: 1, drum: 'x...h...x.x.h...', mel: ['4.7.c---b.7.9---', '9.c.e---c.9.7---', 'b.7.2.7.b---9.7.', '4---7---c-------', 'c.b.9---4.9.c---', '9.7.5---9.c.e---', '5.9.c---9.7.5---', '7---b---2-------'] },
    zotik: { bpm: 104, ch: [[45, 'm'], [41, 'd'], [36, 'd'], [43, 'd'], [45, 'm'], [38, 'm'], [41, 'd'], [40, 'd']], arp: 1, bass: 1, drum: 'x.....h.x...h...', mel: ['9---c-b-9---4---', '5---9-7-5---0---', '4---7-c-b---7---', '7-9-b---2-------', '9-c-e---c-9-4---', '5---9-c-e---c---', '9-7-5---9---c---', 'b---8---4-------'] },
    stunde: { bpm: 92, ch: [[36, 'd'], [43, 'd'], [45, 'm'], [40, 'm'], [41, 'd'], [36, 'd'], [38, 'm'], [43, 'd']], arp: 1, drum: '', mel: ['4---7-----c-b---', 'b---9-7---2-----', '9---c-----e-c---', 'b-------7-------', '9---5---9-c-b-9-', '7-----4---0-----', '5---9---c---b-9-', 'b---7-----------'] },
    kampf: { bpm: 152, ch: [[40, 'm'], [40, 'm'], [36, 'd'], [38, 'd'], [33, 'm'], [35, 'd'], [36, 'd'], [35, 'd']], bass: 2, drum: 'x.h.s.h.xxh.s.hs', mel: ['4-4-7-4-b---9-7-', '4---7---b-------', 'c-c-b-7-4---7---', '6---9---6---2---', '9-9-c-9-e---c-9-', 'b---f---b---6---', 'c---b---9---7---', '6---3---b-------'] }
  };
  const VAL = c => c === 'e' ? 14 : c === 'f' ? 15 : parseInt(c, 16);
  function parse(m) { const r = []; let neg = false, st = 0; for (const c of m) { if (st >= 16) break; if (c === '-') { r[st++] = '-'; continue; } if (c === '.') { r[st++] = null; continue; } r[st++] = VAL(c); } while (r.length < 16) r.push(null); return r; }
  for (const k in SONGS) SONGS[k].m = SONGS[k].mel.map(parse);
  function step(s, i, t, sp) {
    const L = s.ch.length, bar = Math.floor(i / 16) % L, st = i % 16, [r, q] = s.ch[bar], c = q === 'm' ? [0, 3, 7, 12] : [0, 4, 7, 12], loop = Math.floor(i / 16 / L);
    const root = r < 36 ? r + 12 : r;
    if (s.bass === 2) { if (st % 2 === 0) tone(t, hz(root - 12 + (st % 4 === 2 ? 12 : 0)), sp * 1.6, .3, 'triangle', 0, mus); }
    else if (s.bass === 1) { if (st % 4 === 0 || st === 6 || st === 14) tone(t, hz(root - 12 + (st === 6 ? 7 : st === 14 ? 12 : 0)), sp * 2.4, .32, 'triangle', 0, mus); }
    else if (st % 8 === 0) tone(t, hz(root - 12), sp * 7, .28, 'triangle', 0, mus);
    if (s.arp) { if (st % s.arp === 0 && st % 2 === 0) tone(t, hz(root + 12 + c[(st / 2) % 4]), sp * 1.7, .045, .25, 0, mus, true); }
    else if (st === 2 || st === 6 || st === 10 || st === 13) c.slice(0, 3).forEach(n => tone(t, hz(root + 12 + n), sp * 1.1, .032, .5, 0, mus));
    const m = s.m[bar % s.m.length], v = m[st];
    if (typeof v === 'number' && !(loop % 4 === 3 && s.bass)) { let n = 1; while (st + n < 16 && m[st + n] === '-') n++; const f = hz(60 + v + (loop % 2 ? 12 : 0) * (s.arp ? 1 : 0)); tone(t, f, sp * n * .95, .1, loop % 2 ? .25 : .5, 0, mus, true); tone(t, f * 1.004, sp * n * .9, .04, .125, 0, mus, true); }
    const d = s.drum[st];
    if (d === 'x') { tone(t, 150, .13, .5, 'sine', 45, mus); } else if (d === 's') { noise(t, .13, 1900, .32, 'bandpass', mus); tone(t, 210, .07, .16, 'triangle', 120, mus); } else if (d === 'h') noise(t, .035, 8000, .1, 'highpass', mus);
  }
  function run() { if (!cur || !AC) return; const t = AC.currentTime; if (cur.next < t - .5) cur.next = t + .05; while (cur.next < t + .25) { const sp = 60 / cur.s.bpm / 4 * (cur.fast ? .85 : 1); try { step(cur.s, cur.i, cur.next, sp); } catch (e) { } cur.i++; cur.next += sp; } }
  setInterval(run, 70);
  S.play = (id, fast) => { S.want = id; if (!S.music || !id) { cur = null; return; } if (!AC) return; if (cur && cur.id === id) { cur.fast = fast; return; } cur = { id, s: SONGS[id], i: 0, next: AC.currentTime + .08, fast }; };
  S.unlock = () => { const f = !AC; if (!ctx()) return; if (f && S.want) { const w = S.want; cur = null; S.play(w); } };
  S.set = (k, v) => { S[k] = v; RS.save('sound', { sfx: S.sfx, music: S.music, vol: S.vol }); if (k === 'vol' && AC) out.gain.value = v; if (k === 'music') { const w = S.want; cur = null; S.play(w); S.want = w; } };
  S.duck = on => { if (AC) mus.gain.setTargetAtTime(on ? .16 : .5, AC.currentTime, .08); };
  ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, S.unlock, true));
  document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });
  const last = {};
  S.fx = (k, p) => {
    if (!S.sfx || !AC || AC.state !== 'running') return; const t = AC.currentTime; if (last[k] && t - last[k] < .035) return; last[k] = t; p = p || 0;
    const T = (dt, f, d, v, ty, f2) => tone(t + dt, f, d, v, ty, f2, fx), N = (dt, d, f, v, ty, f2) => noise(t + dt, d, f, v, ty || 'bandpass', fx, f2);
    try {
      switch (k) {
        case 'move': T(0, 620, .04, .1, .25); break; case 'ok': T(0, 520, .06, .13, .25); T(.06, 780, .1, .13, .25); break; case 'back': T(0, 420, .1, .12, .25, 260); break;
        case 'jump': T(0, 260, .16, .14, .25, 560); break; case 'steam': N(0, .28, 1500, .4, 'bandpass', 4200); T(0, 180, .15, .1, 'triangle', 420); break; case 'gear': T(0, 1100 + p * 60, .05, .11, .25); T(.05, 1500 + p * 60, .12, .11, .25); break;
        case 'hit': T(0, 260, .1, .18, .5, 90); N(0, .12, 1400, .35); break; case 'heavy': T(0, 140, .22, .35, 'triangle', 40); N(0, .25, 700, .5, 'lowpass', 120); break; case 'hurt': T(0, 380, .28, .18, .5, 110); break; case 'pop': N(0, .16, 2600, .35, 'bandpass', 500); T(0, 500, .1, .12, .25, 150); break;
        case 'swing': N(0, .1, 1200, .22, 'bandpass', 3200); break; case 'bell': [880, 1760, 2370, 3520].forEach((f, i) => T(0, f, 1.1 - i * .2, .1 / (i + 1), 'sine')); break; case 'shot': T(0, 980, .07, .045, .125, 420); break; case 'boom': N(0, .5, 900, .6, 'lowpass', 80); T(0, 110, .4, .3, 'triangle', 30); break;
        case 'boost': N(0, .5, 500, .4, 'bandpass', 3400); T(0, 200, .4, .1, .25, 900); break; case 'power': [0, 4, 7, 12].forEach((n, i) => T(i * .05, 523 * Math.pow(2, n / 12), .12, .12, .25)); break; case 'door': N(0, .3, 300, .4, 'lowpass'); T(.1, 160, .2, .15, 'triangle', 90); break;
        case 'win': [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => T(i * .11, 523 * Math.pow(2, n / 12), .2, .13, .25)); break; case 'lose': [7, 5, 3, 0].forEach((n, i) => T(i * .2, 262 * Math.pow(2, n / 12), .28, .15, .5)); break; case 'count': T(0, 440, .16, .16, .5); break; case 'go': T(0, 880, .45, .16, .5); break;
        case 'heal': [0, 7, 12, 19].forEach((n, i) => T(i * .07, 440 * Math.pow(2, n / 12), .25, .08, 'sine')); break; case 'magic': [0, 3, 6, 9, 12].forEach((n, i) => T(i * .035, 700 * Math.pow(2, n / 12), .1, .08, .125)); break; case 'load': T(0, 90, .16, .25, .5, 60); N(0, .08, 2400, .3); break; case 'talk': T(0, 300 + p * 20, .03, .05, .25); break;
      }
    } catch (e) { }
  };
})();
