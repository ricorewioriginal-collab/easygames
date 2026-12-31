/* Funkhaus – Ton: alles per WebAudio erzeugt (Stimmen: stimme.js). */
import { Stimme } from './stimme.js';
let ac = null, master = null, noiseBuf = null, on = true;
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
function ctx() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } Stimme.init(ac, master); if (ac.state === 'suspended') ac.resume(); return ac; }
function note(f, d, type, v, at, o) { try { const c = ctx(), t = c.currentTime + (at || 0), os = c.createOscillator(), g = c.createGain(); o = o || {}; os.type = type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.08, t + (o.atk || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); os.connect(g); g.connect(master); os.start(t); os.stop(t + d + 0.03); } catch (e) {} }
function noise(d, v, at, f, type) { try { const c = ctx(), t = c.currentTime + (at || 0), s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter(); s.buffer = noiseBuf; fl.type = type || 'bandpass'; fl.frequency.value = f || 2000; fl.Q.value = 0.7; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05); } catch (e) {} }
function stimmlaut(f, d, v, at, k, f1, f2) { try { const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * k, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.06, d * 0.3)); g.gain.linearRampToValueAtTime(0.0001, t + d); for (const [q, m] of [[f1, 1], [f2, 0.5]]) { const b = c.createBiquadFilter(), h = c.createGain(); b.type = 'bandpass'; b.frequency.value = q * (0.92 + Math.random() * 0.16); b.Q.value = 6; h.gain.value = m; o.connect(b); b.connect(h); h.connect(g); } g.connect(master); o.start(t); o.stop(t + d + 0.03); } catch (e) {} }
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
  sting: g(() => { note(98, 0.9, 'sawtooth', 0.09, 0, { to: 70 }); note(147, 0.9, 'square', 0.04, 0.02, { to: 105 }); noise(0.5, 0.06, 0, 400, 'lowpass'); }),
  drum: g(() => { note(90, 0.25, 'sine', 0.2, 0, { to: 45 }); noise(0.08, 0.04, 0, 200, 'lowpass'); }),
  beep: g((f = 880) => note(f, 0.18, 'square', 0.05)),
  swoosh: g(() => noise(0.25, 0.05, 0, 1800, 'bandpass')),
  pad: g(i => note([262, 330, 392, 523][i % 4], 0.35, 'triangle', 0.09)),
  platsch: g(() => { noise(0.7, 0.16, 0, 900, 'lowpass'); noise(0.9, 0.07, 0.06, 2600); note(220, 0.25, 'sine', 0.08, 0, { to: 60 }); for (let i = 0; i < 5; i++) note(500 + Math.random() * 700, 0.09, 'sine', 0.03, 0.25 + i * 0.09, { to: 1400 }); }),
  dusche: g(() => { noise(2.9, 0.05, 0, 3200, 'highpass'); noise(2.9, 0.03, 0, 900); }),
  gong: g(() => { [587, 440].forEach((f, i) => { note(f, 1.4, 'sine', 0.13, i * 0.42); note(f * 2.01, 0.9, 'sine', 0.04, i * 0.42); }); }),
  kasse: g(() => { note(1980, 0.09, 'square', 0.03); note(2640, 0.35, 'triangle', 0.07, 0.09); noise(0.1, 0.04, 0.02, 4200, 'highpass'); }),
  tuer: g(() => { note(1318, 0.5, 'sine', 0.08); note(1046, 0.8, 'sine', 0.08, 0.22); noise(0.5, 0.03, 0.1, 700, 'lowpass'); }),
  mikro: g(() => { noise(0.05, 0.12, 0, 900); noise(0.04, 0.1, 0.12, 1200); note(1000, 0.12, 'sine', 0.03, 0.25); }),
  murmel: g(() => { for (let i = 0; i < 5; i++) note(150 + Math.random() * 130, 0.09, 'triangle', 0.035, i * 0.1 + Math.random() * 0.03, { to: 130 + Math.random() * 120 }); }),
  schritt: g(() => noise(0.05, 0.03, 0, 260, 'lowpass')),
  scan: g(() => { note(2350, 0.11, 'square', 0.045); note(2350, 0.13, 'sine', 0.08); }),
  griff: g(() => { noise(0.09, 0.07, 0, 1300); noise(0.06, 0.05, 0.07, 3200, 'highpass'); }),
  klack: g(() => { noise(0.02, 0.12, 0, 2400); note(420, 0.03, 'square', 0.03); }),
  papier: g(() => { for (let i = 0; i < 7; i++) noise(0.05 + Math.random() * 0.06, 0.05, i * 0.08 + Math.random() * 0.04, 3800 + Math.random() * 2600, 'highpass'); }),
  pfeife: g(() => { for (let i = 0; i < 12; i++) note(2700 + (i % 2) * 190, 0.045, 'sine', 0.05, i * 0.035); noise(0.45, 0.02, 0, 3000, 'highpass'); }),
  trommel: g(() => { for (let i = 0; i < 26; i++) noise(0.05, 0.03 + i * 0.0028, i * 0.045, 330 + (i % 2) * 90, 'bandpass'); note(70, 0.6, 'sine', 0.2, 1.2, { to: 40 }); noise(0.9, 0.09, 1.2, 5200, 'highpass'); }),
  geschirr: g(() => { for (let i = 0; i < 9; i++) { const f = 2100 + Math.random() * 2600, t = Math.random() * 1.6; note(f, 0.16, 'sine', 0.03, t); note(f * 2.71, 0.07, 'sine', 0.014, t); } }),
  puff: g(() => { for (let i = 0; i < 4; i++) { noise(0.14, 0.13, i * 0.3 + Math.random() * 0.08, 340, 'lowpass'); noise(0.2, 0.03, i * 0.3 + 0.03, 2200); } }),
  tv: g(() => { noise(0.22, 0.06, 0, 5200, 'highpass'); note(9000, 0.25, 'sine', 0.012, 0, { to: 12000 }); note(660, 0.2, 'triangle', 0.05, 0.2); note(990, 0.3, 'triangle', 0.05, 0.32); }),
  /* Stimmen einer Gruppe: Quelle mit zwei Formanten, je Person eigene Tonhöhe */
  jubel: g(() => { for (let i = 0; i < 7; i++) stimmlaut(180 + Math.random() * 230, 0.7 + Math.random() * 0.6, 0.05, Math.random() * 0.25, 1.25, 780, 1250); SFX.clap(1.5); noise(1.5, 0.035, 0, 1500); }),
  raunen: g(() => { for (let i = 0; i < 6; i++) stimmlaut(110 + Math.random() * 130, 0.9 + Math.random() * 0.4, 0.045, Math.random() * 0.2, 0.72, 460, 820); }),
  lachen: g(() => { for (let q = 0; q < 4; q++) { const f = 150 + Math.random() * 190, s = Math.random() * 0.3; for (let i = 0; i < 6; i++) stimmlaut(f * (1.12 - i * 0.03), 0.09, 0.055, s + i * 0.16, 0.86, 720, 1300); } }),
  applaus: g(() => { SFX.clap(2.6); noise(2.6, 0.03, 0, 2300); }),
  jingle: g(() => { [72, 74, 76, 79, 76, 79, 84].forEach((n, i) => note(hz(n), 0.28, 'triangle', 0.07, i * 0.13)); })
};
export const Audio_ = { unlock() { try { ctx(); } catch (e) {} }, setOn(v) { on = v; Stimme.setOn(v && Stimme.gewollt !== false); }, get on() { return on; } };

/** Raumklang: Wasser am Pool, Knistern am Feuer, Grillen in der Nacht, Partybeat. Lautstärke 0…1 je Quelle, jeden halben Moment nachgeführt */
const RK = {}; let beatT = 0;
export function raumklang(z) {
  if (!ac || !on) { for (const k in RK) RK[k].g.gain.value = 0; return; } const c = ac, t = c.currentTime, q = (k, f, typ, Q) => { if (!RK[k]) { const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf; s.loop = true; fl.type = typ; fl.frequency.value = f; fl.Q.value = Q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start(); RK[k] = { g, fl }; } return RK[k]; };
  for (const [k, f, typ, Q, m] of [['wasser', 520, 'lowpass', 0.4, 0.05], ['feuer', 1500, 'bandpass', 0.6, 0.02], ['nacht', 4300, 'bandpass', 14, 0.03], ['raum', 180, 'lowpass', 0.3, 0.02]]) { const n = q(k, f, typ, Q); n.g.gain.setTargetAtTime((z[k] || 0) * m * (k === 'nacht' ? 0.5 + 0.5 * Math.sin(t * 9) : 1), t, 0.25); if (k === 'wasser') n.fl.frequency.setTargetAtTime(420 + Math.sin(t * 0.9) * 160, t, 0.3); }
  if (z.feuer > 0.2 && Math.random() < 0.25) noise(0.02, 0.05 * z.feuer, 0, 2600 + Math.random() * 2500); if (z.party > 0.05) { if (beatT < t) beatT = t + 0.05; while (beatT < t + 0.6) { const b = Math.round(beatT / 0.242) % 8, at = beatT - t, v = z.party; if (b % 2 === 0) note(120, 0.2, 'sine', 0.2 * v, at, { to: 42 }); if (b % 2) noise(0.05, 0.05 * v, at, 7000, 'highpass'); if (b === 2 || b === 6) noise(0.13, 0.07 * v, at, 1900); note(hz([45, 45, 48, 45, 52, 45, 50, 48][b]), 0.17, 'sawtooth', 0.035 * v, at); if (b === 0) [69, 72, 76].forEach(n => note(hz(n), 0.3, 'triangle', 0.02 * v, at)); beatT += 0.242; } }
}
