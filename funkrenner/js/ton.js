/* Funkrenner – Ton: Musik je Welt und alle Geräusche werden live erzeugt (WebAudio), keine Tondateien. */
import { zufall } from './pfad.js';
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const DUR = [0, 2, 4, 5, 7, 9, 11], MOLL = [0, 2, 3, 5, 7, 8, 10], DORISCH = [0, 2, 3, 5, 7, 9, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10], LYD = [0, 2, 4, 6, 7, 9, 11];
/* Lied: bpm, Grundton, Tonleiter, Akkordstufen je Takt, Melodie A/B (16 Schritte je Takt, Stufen 0–9 / a–e, - hält, . Pause), Bassmuster, Klangfarben */
const LIEDER = {
  menue: { bpm: 104, g: 57, l: DORISCH, ak: [0, 5, 2, 6, 0, 5, 3, 4], a: ['4---..2.4.5.7---', '5---..4.2.4.0---', '4---..2.4.5.7-8-', '7-5-4-2-4-------'], b: ['7---5-4-5---....', '9---7-5-7---....', '7---5-4-2-4-5-7-', '4-------........'], bass: 'x...x..x..x.x...', kick: 'x.......x.....x.', sn: '....x.......x...', hh: 'x.x.x.x.x.x.x.xx', arp: '0.2.4.2.', w: 'triangle', aw: 'triangle', hell: 2600 },
  dschungel: { bpm: 122, g: 57, l: DORISCH, ak: [0, 0, 3, 3, 5, 6, 0, 4], a: ['0.2.4..4.2.0.2..', '4.5.7..7.5.4.2..', '7.7.9..7.5.4.5..', '4---2-0-2-----..'], b: ['7..7..9.7..5..4.', '5..5..7.5..4..2.', '4..4..5.4..2..0.', '2--.4--.7----...'], bass: 'x..x..x.x..x..x.', kick: 'x..x....x..x....', sn: '....x..x.x..x...', hh: '..x...x...x...xx', arp: '0424', tom: 1, w: 'triangle', aw: 'sine', hell: 3200, holz: 1 },
  korallen: { bpm: 112, g: 53, l: LYD, ak: [0, 4, 5, 3, 0, 4, 1, 4], a: ['4-----7-----6---', '4-----2---------', '5-----7-----9---', '7---6---4-------'], b: ['9---7---6---4---', '6---4---2-------', '7---6---4---2---', '4---------......'], bass: 'x.....x.x.....x.', kick: 'x.....x.x.......', sn: '....x.......x..x', hh: 'x..xx..xx..xx.x.', arp: '02479742', w: 'sine', aw: 'sine', hell: 1700, blub: 1 },
  himmel: { bpm: 132, g: 60, l: DUR, ak: [5, 3, 0, 4, 5, 3, 1, 4], a: ['4-..7-..9---7-..', '7-..5-..4---....', '4-..7-..9---b---', '9---7---8-------'], b: ['b-b-9-..7---9-..', '9-9-7-..5---7-..', '7-7-9-..b---c---', 'b-------9---....'], bass: '..x...x...x...x.', kick: 'x...x...x...x...', sn: '....x.......x...', hh: '..x...x...x...x.', arp: '02470247', w: 'sawtooth', aw: 'square', hell: 4200, breit: 1 },
  zauber: { bpm: 118, g: 55, l: MOLL, ak: [0, 5, 2, 6, 0, 3, 5, 4], a: ['0-2-4---7---6-4-', '5---4-2-0-------', '2-4-6---9---7-6-', '7-------4---....'], b: ['b---9-7-9---7-4-', '7---5-4-5-------', '9---7-6-7---4-2-', '4---------......'], bass: 'x.....x...x.....', kick: 'x.....x...x.....', sn: '....x.......x...', hh: 'x.x.x.xxx.x.x.x.', arp: '0247b742', w: 'triangle', aw: 'triangle', hell: 3000, glocke: 1 },
  neon: { bpm: 126, g: 54, l: MOLL, ak: [0, 0, 5, 5, 3, 3, 4, 6], a: ['0.0.4...4.5.4.2.', '0.0.4...7---5-4-', '5.5.7...7.9.7.5.', '4---2---4-------'], b: ['7---....7-5-4-5-', '4---....4-2-0-2-', '5---....5-4-2-4-', '6-------4---2---'], bass: 'x.xxx.xxx.xxx.xx', kick: 'x...x...x...x..x', sn: '....x.......x...', hh: 'xxxxxxxxxxxxxxxx', arp: '0407', w: 'sawtooth', aw: 'sawtooth', hell: 3600, breit: 1 },
  glut: { bpm: 140, g: 50, l: PHRYG, ak: [0, 0, 1, 0, 5, 5, 6, 1], a: ['0-0-..1-0-..4---', '3-1-0---..0-1---', '4-4-..5-4-..7---', '5-4-1---0-------'], b: ['7---5-4-5---4---', '4---3-1-3---1---', '7---8-7-5---7---', '4---5---1---0---'], bass: 'x.xxx.xxx.xx.xxx', kick: 'x..xx...x..xx...', sn: '....x.......x..x', hh: 'x.x.x.x.x.x.x.x.', arp: '0.0.', w: 'sawtooth', aw: 'square', hell: 2400, zerr: 1 },
  boss: { bpm: 150, g: 50, l: PHRYG, ak: [0, 0, 5, 1, 0, 0, 6, 1], a: ['0.0.0.1.0...4.3.', '0.0.0.1.0...7---', '5.5.5.4.5...7.5.', '4-3-1-0-1---....'], b: ['7---..7-8---7---', '5---..5-7---5---', '4---..4-5---4---', '1---3---4---5---'], bass: 'xxx.xxx.xxx.xxxx', kick: 'x.x...x.x.x...x.', sn: '....x..x....x.xx', hh: 'x.xxx.xxx.xxx.xx', arp: '0010', w: 'sawtooth', aw: 'square', hell: 2800, zerr: 1 }
};
const stufeZ = c => c >= 'a' ? c.charCodeAt(0) - 87 : +c;
export class Ton {
  constructor(o = {}) { this.sfx = o.sfx ?? 1; this.mus = o.musik ?? .7; this.c = null; this.lied = null; this.druck = 0; this.fest = false; this.zul = {}; }
  /* Browser erlauben Ton erst nach der ersten Eingabe */
  an() {
    if (this.c) { if (this.c.state === 'suspended' && !this.fest) this.c.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; let c; try { c = this.c = new A({ latencyHint: 'interactive' }); } catch { return; }
    const G = (v, z) => { const g = c.createGain(); g.gain.value = v; g.connect(z); return g; }, k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .004; k.release.value = .18; k.connect(c.destination); this.haupt = G(.85, k); this.gS = G(this.sfx, this.haupt); this.gM = G(this.mus, this.haupt);
    this.fM = c.createBiquadFilter(); this.fM.type = 'lowpass'; this.fM.frequency.value = 18000; this.fM.connect(this.gM); this.pump = G(1, this.fM);
    const n = c.sampleRate, b = this.nb = c.createBuffer(1, n * 2, n), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const h = c.createBuffer(2, n * 1.9, n); for (let q = 0; q < 2; q++) { const e = h.getChannelData(q); for (let i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / e.length, 3.2); } const v = c.createConvolver(); v.buffer = h; const vr = G(.32, this.haupt); v.connect(vr); this.hall = G(1, v);
    const dl = c.createDelay(1); dl.delayTime.value = .33; const fb = G(.34, dl), df = c.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 2600; dl.connect(df); df.connect(fb); df.connect(this.fM); this.echo = G(.3, dl);
    const wv = c.createWaveShaper(), cu = new Float32Array(257); for (let i = 0; i < 257; i++) cu[i] = Math.tanh((i / 128 - 1) * 3.2); wv.curve = cu; wv.connect(this.pump); this.zerr = wv; if (this.wunsch) { const w = this.wunsch; this.wunsch = null; this.spiele(w, this.wt); }
  }
  still(ja) { this.fest = ja; if (this.c) (ja ? this.c.suspend() : this.c.resume()).catch(() => {}); }
  laut(sfx, mus) { this.sfx = sfx; this.mus = mus; if (this.c) { this.gS.gain.value = sfx; this.gM.gain.setTargetAtTime(mus, this.c.currentTime, .05); } }
  dumpf(ja) { if (this.c) this.fM.frequency.setTargetAtTime(ja ? 520 : 18000, this.c.currentTime, .12); }
  /* ---------- Klangbausteine ---------- */
  ton(f, t, d, o = {}) {
    const c = this.c; if (!c) return; const O = c.createOscillator(), g = c.createGain(), z = o.z || this.gS; O.type = o.w || 'sine'; O.frequency.setValueAtTime(f, t); if (o.f2) O.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.fd || d)); if (o.det) O.detune.value = o.det;
    const a = o.a || .004, v = o.g ?? .2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (o.halt) { g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0.0001, t + d); } else g.gain.exponentialRampToValueAtTime(.0008, t + d);
    let l = O; if (o.lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lp2) q.frequency.exponentialRampToValueAtTime(o.lp2, t + d); q.Q.value = o.q || .7; l.connect(q); l = q; } l.connect(g); g.connect(z); if (o.hall) { const h = c.createGain(); h.gain.value = o.hall; g.connect(h); h.connect(this.hall); } if (o.echo) g.connect(this.echo); O.start(t); O.stop(t + d + .03);
  }
  zisch(t, d, o = {}) {
    const c = this.c; if (!c) return; const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = this.nb; s.loop = true; q.type = o.typ || 'bandpass'; q.frequency.setValueAtTime(o.f || 2000, t); if (o.f2) q.frequency.exponentialRampToValueAtTime(o.f2, t + d); q.Q.value = o.q ?? 1; const a = o.a || .002; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.g ?? .2, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(q); q.connect(g); g.connect(o.z || this.gS); if (o.hall) { const h = c.createGain(); h.gain.value = o.hall; g.connect(h); h.connect(this.hall); } s.start(t, Math.random()); s.stop(t + d + .03);
  }
  /* ---------- Musik ---------- */
  spiele(id, tempo = 1) { if (!this.c) { this.wunsch = id; this.wt = tempo; return; } if (this.lied === id && this.tp === tempo) return; const alt = this.lied; this.lied = id; this.tp = tempo; this.sch = 0; this.nt = this.c.currentTime + (alt ? .12 : .05); clearInterval(this.uhr); this.uhr = setInterval(() => this.plan(), 40); this.saat = zufall(77); }
  halt() { clearInterval(this.uhr); this.lied = null; }
  plan() {
    const c = this.c; if (!this.lied || c.state !== 'running') return; if (this.nt < c.currentTime - .3) this.nt = c.currentTime + .05; const L = LIEDER[this.lied], d = 60 / (L.bpm * (this.tp || 1)) / 4; if (this.mus <= 0) { this.nt = c.currentTime + .05; return; }
    while (this.nt < c.currentTime + .16) { this.schlag(L, this.sch, this.nt, d); this.nt += d; this.sch++; }
  }
  note(L, st, ok = 0) { const n = L.l.length, o = Math.floor(st / n); return L.g + ok * 12 + o * 12 + L.l[((st % n) + n) % n]; }
  schlag(L, sch, t, d) {
    const i = sch % 16, takt = Math.floor(sch / 16), T8 = takt % 8, form = Math.floor(takt / 8) % 5, z = this.pump, ak = L.ak[T8], Z = { z }, voll = form !== 0 || this.druck > .3, pause = form === 3 && T8 < 4, r = this.saat;
    // Schlagzeug
    if (!pause) {
      if (L.kick[i] === 'x') { this.ton(L.zerr ? 170 : 150, t, .24, { ...Z, z: this.fM, f2: 42, fd: .1, g: .5 }); this.pump.gain.cancelScheduledValues(t); this.pump.gain.setValueAtTime(.62, t); this.pump.gain.linearRampToValueAtTime(1, t + d * 2.6); }
      if (voll && L.sn[i] === 'x') { this.zisch(t, .17, { z: this.fM, typ: 'highpass', f: 1500, g: .17, hall: .25 }); this.ton(205, t, .1, { z: this.fM, f2: 130, g: .16, w: 'triangle' }); }
      if (L.hh[i] === 'x') this.zisch(t, i % 4 === 2 ? .09 : .035, { z: this.fM, typ: 'highpass', f: 8200, g: (i % 4 === 2 ? .062 : .036) * (.8 + r() * .4) });
      if (L.tom && voll && 'x..x.x..x..x.xx.'[i] === 'x') this.ton([190, 150, 230, 120][i % 4], t, .16, { z: this.fM, f2: 90, g: .13 });
      if (T8 === 7 && i >= 12) this.ton(240 - (i - 12) * 34, t, .15, { z: this.fM, f2: 80, g: .2 });
    }
    // Bass
    if (L.bass[i] === 'x' && !(pause && T8 < 2)) { const n = this.note(L, ak, -1) - 12 * (L.g > 55 ? 1 : 0), ob = i % 8 === 6 ? 12 : 0; this.ton(hz(n + ob - (n > 45 ? 12 : 0)), t, d * 1.7, { z: L.zerr ? this.zerr : z, w: L.holz || L.blub ? 'triangle' : 'sawtooth', lp: 620 + this.druck * 900, lp2: 160, q: 3, g: L.holz || L.blub ? .34 : .2 }); }
    // Flächen
    if (i === 0) for (const [k, q] of [0, 2, 4, L.breit || L.glocke ? 6 : 4].entries()) { const f = hz(this.note(L, ak + q, k === 3 ? 0 : 0)); for (const det of L.breit ? [-11, 9] : [-5, 5]) this.ton(f, t, d * 15.6, { z, w: L.breit || L.zerr ? 'sawtooth' : 'triangle', det, lp: L.hell * .35 + this.druck * 1400, g: L.breit || L.zerr ? .021 : .036, a: .16, halt: 1, hall: .5 }); }
    // Läufe
    const ar = L.arp[i % L.arp.length]; if (ar !== '.' && voll && (i % 2 === 0 || L.arp.length < 8 || this.druck > .4 || L.breit)) this.ton(hz(this.note(L, ak + stufeZ(ar), 1)), t, d * (L.glocke ? 4 : 1.8), { z, w: L.aw, lp: L.hell, lp2: 500, g: L.aw === 'sine' ? .06 : .032, echo: 1, hall: L.glocke || L.blub ? .5 : .15 });
    if (L.holz && voll && i % 2 === 0) this.ton(hz(this.note(L, ak + [0, 2, 4, 7, 4, 2, 5, 4][i >> 1], 1)), t, .12, { z, w: 'sine', g: .075 });
    if (L.blub && r() < .09) this.ton(300 + r() * 500, t, .12, { z, f2: 900 + r() * 900, g: .05, hall: .6 });
    // Melodie
    if (form === 1 || form === 2 || form === 4 || pause) { const m = (form === 2 ? L.b : L.a)[T8 % 4], ch = m[i]; if (ch !== '.' && ch !== '-') { let l = 1; while (i + l < 16 && m[i + l] === '-') l++; const v = T8 >= 4 && form === 4 ? 1 : 0, f = hz(this.note(L, stufeZ(ch) + (T8 >= 4 && T8 % 4 === 3 ? 0 : 0), 1)); for (const det of L.breit ? [-8, 8] : [0]) this.ton(f, t, d * l * 1.05 + .06, { z, w: L.w, det, lp: L.hell * 1.2, lp2: L.hell * .5, g: L.w === 'sawtooth' ? .05 : L.w === 'sine' ? .12 : .1, a: .012, echo: 1, hall: .3 }); if (v) this.ton(f * 2, t, d * l, { z, w: 'sine', g: .025, echo: 1 }); if (L.glocke) this.ton(f * 3, t, .5, { z, w: 'sine', g: .02, hall: .6 }); } }
    if (form === 3 && T8 === 7 && i === 0) this.zisch(t, d * 16, { z: this.fM, f: 500, f2: 7000, q: 1.2, g: .09, a: d * 13 });
    if (takt % 8 === 0 && i === 0 && form) this.zisch(t, 1.4, { z: this.fM, typ: 'highpass', f: 5200, g: .1, hall: .4 });
  }
  /* ---------- Geräusche ---------- */
  spiel(n, e = {}) {
    const c = this.c; if (!c || c.state !== 'running' || this.sfx <= 0) return; const t = c.currentTime + .002, letzt = this.zul[n] || 0; if (t - letzt < (n === 'funke' ? .035 : .03)) return; this.zul[n] = t; const S = (f, o, d, x) => this.ton(f, t + o, d, x), R = (o, d, x) => this.zisch(t + o, d, x);
    switch (n) {
      case 'funke': { const f = hz(76 + [0, 2, 4, 7, 9, 12][Math.min(5, Math.floor(((e.n || 0) % 24) / 4))]); S(f, 0, .09, { w: 'triangle', g: .13 }); S(f * 1.5, .035, .16, { w: 'sine', g: .12, hall: .2 }); break; }
      case 'stern': [0, 4, 7, 12, 16, 19].forEach((k, i) => S(hz(76 + k), i * .06, .5, { w: 'triangle', g: .13, hall: .6 })); break;
      case 'kapsel': [0, 7, 12, 19].forEach((k, i) => S(hz(64 + k), i * .05, .22, { w: 'square', lp: 3200, g: .08, hall: .3 })); break;
      case 'sprung': S(240, 0, .2, { f2: e.zwei ? 900 : 620, w: 'triangle', g: .2 }); R(0, .13, { f: 900, f2: 2600, g: .07 }); break;
      case 'rutsch': R(0, .42, { f: 2600, f2: 500, q: .8, g: .2 }); break; case 'landung': S(120, 0, .1, { f2: 55, g: .22 }); R(0, .07, { typ: 'lowpass', f: 700, g: .12 }); break;
      case 'spur': R(0, .13, { f: 1100, f2: 3000, q: 1.4, g: .1 }); break; case 'ecke': R(0, .3, { f: 600, f2: 3600, q: 1.2, g: .16 }); S(520, 0, .16, { f2: 880, w: 'triangle', g: .12 }); break;
      case 'eckwarn': S(880, 0, .09, { w: 'square', lp: 2600, g: .08 }); S(1175, .11, .14, { w: 'square', lp: 2600, g: .08 }); break;
      case 'bruch': R(0, .34, { typ: 'lowpass', f: 3400, f2: 300, g: .38 }); S(150, 0, .2, { f2: 45, w: 'square', lp: 900, g: .18 }); break;
      case 'bot': { const f = hz(60 + Math.min(12, (e.n || 1) * 2)); S(f, 0, .13, { w: 'square', lp: 3000, f2: f * 2, g: .12 }); R(0, .24, { typ: 'lowpass', f: 5200, f2: 500, g: .3 }); S(95, 0, .16, { f2: 40, g: .34 }); break; }
      case 'treffer': S(320, 0, .32, { f2: 70, w: 'sawtooth', lp: 1500, g: .26 }); R(0, .3, { f: 700, f2: 200, g: .3 }); if (e.n) for (let i = 0; i < 9; i++) S(hz(86 + (i * 5) % 11), .04 + i * .034, .12, { w: 'triangle', g: .07 }); break;
      case 'schildbruch': [1900, 2500, 3300].forEach((f, i) => S(f, i * .02, .3, { w: 'triangle', f2: f * .6, g: .09, hall: .5 })); R(0, .22, { typ: 'highpass', f: 4200, g: .16 }); break;
      case 'gefangen': [0, -3, -6, -12].forEach((k, i) => S(hz(60 + k), i * .16, .34, { w: 'sawtooth', lp: 1300, g: .17 })); break; case 'ko': case 'sturz': S(620, 0, .7, { f2: 90, w: 'triangle', g: .22 }); break;
      case 'voll': [0, 5, 12].forEach((k, i) => S(hz(72 + k), i * .07, .3, { w: 'triangle', g: .12, hall: .4 })); break;
      case 'kraft': S(110, 0, .8, { f2: 880, w: 'sawtooth', lp: 500, lp2: 6000, g: .2 }); R(0, .8, { f: 400, f2: 6000, g: .24, hall: .5 }); S(60, .02, .5, { f2: 32, g: .5 }); break; case 'aus': S(700, 0, .22, { f2: 320, w: 'triangle', g: .1 }); break;
      case 'boost': S(85, 0, .55, { f2: 240, w: 'sawtooth', lp: 700, lp2: 3200, g: .2 }); R(0, .7, { f: 700, f2: 4600, q: .7, g: .32, hall: .3 }); break; case 'schub': S(260, 0, .3, { f2: 1050, w: 'square', lp: 2600, g: .1 }); R(0, .35, { f: 900, f2: 4200, g: .18 }); break;
      case 'zielflug': case 'dash': R(0, .2, { f: 1300, f2: 5000, q: 1.6, g: .2 }); S(440, 0, .14, { f2: 990, w: 'triangle', g: .13 }); break; case 'fallen': R(0, .25, { f: 3000, f2: 700, g: .12 }); break; case 'stampf': S(140, 0, .4, { f2: 30, g: .55 }); R(0, .4, { typ: 'lowpass', f: 1400, f2: 120, g: .4 }); break;
      case 'schiene': S(1400, 0, .28, { w: 'square', lp: 3800, f2: 2100, g: .05 }); R(0, .4, { f: 5200, q: 5, g: .16 }); break; case 'feder': S(180, 0, .34, { f2: 1250, w: 'triangle', g: .26 }); break; case 'ring': case 'absprung': [0, 7, 12].forEach((k, i) => S(hz(70 + k), i * .045, .25, { w: 'square', lp: 3400, g: .07, hall: .3 })); break;
      case 'punkt': [0, 7].forEach((k, i) => S(hz(79 + k), i * .1, .3, { w: 'triangle', g: .15, hall: .4 })); break; case 'loopEnde': [0, 4, 7, 12].forEach((k, i) => S(hz(72 + k), i * .05, .24, { w: 'triangle', g: .1, hall: .3 })); break;
      case 'angriff': S(300, 0, .28, { f2: 150, w: 'sawtooth', lp: 1200, g: .16 }); break; case 'offen': [0, 4, 7, 11, 14].forEach((k, i) => S(hz(69 + k), i * .05, .3, { w: 'square', lp: 3600, g: .08, hall: .4 })); break;
      case 'einschlag': S(110, 0, .4, { f2: 32, g: .45 }); R(0, .4, { typ: 'lowpass', f: 2200, f2: 150, g: .4 }); break; case 'bossTreffer': S(180, 0, .6, { f2: 28, w: 'square', lp: 1500, g: .4 }); R(0, .6, { typ: 'lowpass', f: 6000, f2: 200, g: .5, hall: .6 }); break; case 'bossTot': for (let i = 0; i < 7; i++) { R(i * .3, .5, { typ: 'lowpass', f: 3500, f2: 120, g: .4, hall: .5 }); S(130 - i * 8, i * .3, .4, { f2: 28, g: .4 }); } break;
      case 'sieg': [[0, 0], [4, .1], [7, .2], [12, .3], [7, .45], [12, .55], [16, .65]].forEach(([k, o]) => { S(hz(67 + k), o, .5, { w: 'sawtooth', lp: 3600, g: .1, hall: .5 }); S(hz(55 + k), o, .5, { w: 'triangle', g: .12 }); }); break;
      case 'marke': S(hz(76 + (e.n || 0) * 4), 0, .5, { w: 'triangle', g: .2, hall: .5 }); R(0, .2, { typ: 'highpass', f: 5000, g: .1 }); break; case 'zaehl': S(hz(e.n ? 69 : 81), 0, e.n ? .15 : .45, { w: 'square', lp: 2600, g: .12 }); break;
      case 'klick': S(620, 0, .06, { f2: 900, w: 'triangle', g: .11 }); break; case 'wahl': S(990, 0, .035, { w: 'triangle', g: .045 }); break; case 'kauf': [0, 5, 9, 12, 17].forEach((k, i) => S(hz(72 + k), i * .055, .3, { w: 'triangle', g: .13, hall: .4 })); break; case 'nein': S(210, 0, .16, { w: 'square', lp: 900, g: .13 }); S(170, .09, .18, { w: 'square', lp: 900, g: .13 }); break;
    }
  }
}
