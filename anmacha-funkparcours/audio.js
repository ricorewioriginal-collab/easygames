/* Titanparcours – Ton: Effekte per WebAudio erzeugt, Sprung und Landung als echte Aufnahmen (Kenney, CC0),
   Musik, Publikum und große Effekte selbst erzeugt (tools/titan-musik.py; assets/snd). */
const DIR = new URL('./assets/snd/', import.meta.url).href;
let ac = null, master = null, musG = null, noiseBuf = null, on = true;
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const SMP = {}, smpLoad = () => { for (const n of ['jump', 'land', 'jubel', 'raunen', 'platsch', 'buzzer', 'griff', 'wusch', 'treffer', 'kanone', 'gong', 'tuer', 'bumms', 'boing', 'strahl', 'pfiff', 'rollen', 'punkt', 'aufbau']) if (!SMP[n]) { SMP[n] = 1; fetch(DIR + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(buf => { SMP[n] = buf; }).catch(() => { SMP[n] = 0; }); } };
function sample(n, v, rate) { const b = SMP[n]; if (!b || b === 1 || !ac) return false; try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = v; s.connect(g); g.connect(master); s.start(); return true; } catch (e) { return false; } }
function ctx() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination); musG = ac.createGain(); musG.gain.value = musicOn && on ? 0.34 : 0; musG.connect(ac.destination); smpLoad(); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); return ac; }
function note(f, d, type, v, at, o) { try { const c = ctx(), t = c.currentTime + (at || 0), os = c.createOscillator(), g = c.createGain(); o = o || {}; os.type = type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.08, t + (o.atk || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); os.connect(g); g.connect(master); os.start(t); os.stop(t + d + 0.03); } catch (e) {} }
function noise(d, v, at, f, type) { try { const c = ctx(), t = c.currentTime + (at || 0), s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter(); s.buffer = noiseBuf; fl.type = type || 'bandpass'; fl.frequency.value = f || 2000; fl.Q.value = 0.7; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05); } catch (e) {} }
const g = f => (...a) => { if (on) f(...a); };
export const SFX = {
  click: g(() => note(1200, 0.05, 'square', 0.03)),
  flip: g(() => { note(520, 0.1, 'triangle', 0.06, 0, { to: 880 }); noise(0.08, 0.03, 0, 3500, 'highpass'); }),
  ding: g(() => { [79, 86].forEach((n, i) => note(hz(n), 0.5, 'triangle', 0.08, i * 0.09)); }),
  top: g(() => { [72, 76, 79, 84, 88].forEach((n, i) => note(hz(n), 0.4, 'triangle', 0.08, i * 0.07)); noise(1.2, 0.04, 0.1, 2800); }),
  buzz: g(() => { note(110, 0.7, 'sawtooth', 0.09, 0, { to: 90 }); note(113, 0.7, 'square', 0.05, 0); }),
  type: g(() => note(900 + Math.random() * 300, 0.025, 'square', 0.02)),
  tick: g(() => note(1500, 0.03, 'square', 0.025)),
  clap: g((len = 1.6) => { for (let i = 0; i < len * 14; i++) noise(0.06, 0.035, i * 0.07 + Math.random() * 0.05, 1800 + Math.random() * 1500); }),
  fanfare: g(() => { [[67, 0], [72, 0.15], [76, 0.3], [79, 0.45], [84, 0.65]].forEach(([n, t]) => { note(hz(n), 0.6, 'sawtooth', 0.05, t); note(hz(n + 12), 0.6, 'triangle', 0.05, t); }); noise(1.8, 0.04, 0.6, 3000); }),
  sad: g(() => { [64, 62, 60, 55].forEach((n, i) => note(hz(n), 0.45, 'triangle', 0.07, i * 0.3)); }),
  steal: g(() => { [60, 64, 67, 72, 67, 64, 60].forEach((n, i) => note(hz(n), 0.16, 'square', 0.04, i * 0.09)); }),
  jubel: g((v = 0.6) => sample('jubel', v, 0.94 + Math.random() * 0.12)), raunen: g(() => sample('raunen', 0.6, 1)), wusch: g((v = 0.35) => sample('wusch', v, 0.9 + Math.random() * 0.3)), kanone: g((v = 0.6) => sample('kanone', v, 0.95 + Math.random() * 0.1)), gong: g(() => sample('gong', 0.7, 1)), tuer: g((v = 0.7) => sample('tuer', v, 0.9 + Math.random() * 0.2)), bumms: g((v = 0.7) => sample('bumms', v, 0.9 + Math.random() * 0.2)), boing: g((v = 0.5) => sample('boing', v, 0.9 + Math.random() * 0.2)), strahl: g((v = 0.4) => sample('strahl', v, 0.95 + Math.random() * 0.2)), pfiff: g(() => sample('pfiff', 0.4, 1)), punkt: g((v = 0.45) => sample('punkt', v, 1)), aufbau: g(() => sample('aufbau', 0.45, 1)),
  jump: g(() => { if (!sample('jump', 0.5, 0.95 + Math.random() * 0.1)) note(380, 0.14, 'square', 0.04, 0, { to: 760 }); }),
  land: g(() => { if (!sample('land', 0.6, 0.9 + Math.random() * 0.2)) noise(0.07, 0.05, 0, 500, 'lowpass'); }),
  splash: g((v = 0.8) => { if (sample('platsch', v, 0.92 + Math.random() * 0.16)) return; noise(0.6, 0.12, 0, 900); noise(0.35, 0.07, 0.08, 2600); }),
  count: g(() => note(660, 0.18, 'square', 0.06)),
  go: g(() => { note(990, 0.5, 'square', 0.07); note(1320, 0.5, 'triangle', 0.05); }),
  buzzer: g(() => { if (sample('buzzer', 0.6, 1)) return; note(180, 0.9, 'sawtooth', 0.09); note(184, 0.9, 'square', 0.05); noise(0.5, 0.05, 0, 1500); }),
  /** Studio-Buzzer beim Sturz ins Wasser: tief, rau, zweimal */
  fail: g(() => { [0, 0.55].forEach(t => { note(138, 0.48, 'sawtooth', 0.12, t); note(142, 0.48, 'square', 0.07, t); note(69, 0.48, 'sawtooth', 0.06, t); }); }),
  grab: g(() => { if (sample('griff', 0.55, 0.9 + Math.random() * 0.25)) return; noise(0.07, 0.07, 0, 700, 'lowpass'); note(260, 0.08, 'triangle', 0.05, 0, { to: 180 }); }),
  hit: g((v = 0.8) => { if (sample('treffer', v, 0.95 + Math.random() * 0.12)) return; noise(0.18, 0.12, 0, 380, 'lowpass'); note(120, 0.2, 'sine', 0.1, 0, { to: 55 }); }),
  jingle: g(() => { [72, 74, 76, 79, 76, 79, 84].forEach((n, i) => note(hz(n), 0.28, 'triangle', 0.07, i * 0.13)); })
};
// Musik: Schleifen mit weichem Übergang (eigene Stücke), Dauerton des Publikums
const LOOP = { 'mus-menu': 51.4286, 'mus-lauf': 54.8571, 'mus-burg': 45.7143, atmo: 7.0, rollen: 3.5 }, BUF = {}; let musicOn = true, cur = null, want = '', atmo = null, dk = 1; try { musicOn = localStorage.getItem('fpMus') !== '0'; } catch (e) {}
const getBuf = n => BUF[n] || (BUF[n] = fetch(DIR + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(e => { delete BUF[n]; throw e; }));
const vol = () => { if (musG) musG.gain.setTargetAtTime(musicOn && on ? 0.34 * dk : 0, ac.currentTime, 0.15); };
function start(buf, n, dest, v) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; if (LOOP[n]) { s.loop = true; s.loopEnd = Math.min(buf.duration, LOOP[n]); } g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(v, ac.currentTime + 0.5); s.connect(g); g.connect(dest); s.start(); return { s, g, stop(t = 0.6) { try { g.gain.setTargetAtTime(0.0001, ac.currentTime, t / 3); s.stop(ac.currentTime + t * 1.5); } catch (e) {} } }; }
export const Music = {
  /** 'mus-menu' | 'mus-lauf' | 'mus-burg' | 'mus-sieg' | '' */
  play(n) { if (n === want) return; want = n; if (!ac) return; if (cur) { cur.stop(); cur = null; } if (!n) return; getBuf(n).then(b => { if (want !== n) return; if (cur) cur.stop(); cur = start(b, n, musG, 1); }).catch(() => {}); },
  crowd(v) { if (!ac) return; if (!atmo && v > 0) { atmo = { g: null }; getBuf('atmo').then(b => { atmo = start(b, 'atmo', master, 0.0001); atmo.g.gain.setTargetAtTime(on ? v : 0, ac.currentTime, 0.4); }).catch(() => { atmo = null; }); } else if (atmo && atmo.g) atmo.g.gain.setTargetAtTime(on ? v : 0, ac.currentTime, 0.4); },
  duck(k) { dk = k; vol(); }, get on() { return musicOn; }, setOn(v) { musicOn = v; try { localStorage.setItem('fpMus', v ? '1' : '0'); } catch (e) {} vol(); }
};
export const Audio_ = { unlock() { try { const f = !ac; ctx(); if (f && want) { const w = want; want = ''; Music.play(w); } } catch (e) {} }, setOn(v) { on = v; vol(); if (!v && atmo && atmo.g) atmo.g.gain.setTargetAtTime(0, ac.currentTime, 0.1); }, hold(p) { if (ac && ac.state !== 'closed') p ? ac.suspend() : ac.resume(); }, get on() { return on; } };
