// Klangmaschine (WebAudio): spielt die Kompositionen aus songs.js mit den Instrumenten
// aus instruments.js, dazu Soundeffekte und räumliche Umgebungsklänge. Alles entsteht
// zur Laufzeit – keine Audiodateien, kein lizenziertes Material.
import { playCry } from './cries.js';
import { INSTRUMENTS, SampleBank, mtof } from './instruments.js';
import { TRACKS, SCALES, KITS, parse } from './songs.js';
export { TRACKS };

const LEVEL = { kick: 0.5, deep: 0.5, snare: 0.26, brush: 0.2, rim: 0.18, clap: 0.2, hat: 0.1, open: 0.1, shaker: 0.09, tom: 0.32, taiko: 0.5, conga: 0.22, bongo: 0.18, wood: 0.16, tri: 0.07, crash: 0.2, tamb: 0.1, timp: 0.42, anvil: 0.1 };
// Lautheitsausgleich der Stücke (gemessen mit tests/e2e/sound.mjs)
const GAIN = { title: 1.53, lab: 0.9, heal: 1.11, shop: 0.82, camp: 1.22, spark: 1.29, blossom: 1.26, ember: 1.12, stars: 1.55, mist: 1.55, frost: 1.4, canopy: 0.87, thunder: 0.74, crystal: 1.33, moon: 1.4, sun: 0.9, sky: 1.55, cave: 1.33, league: 1.3, gym: 0.91 };
const PANS = { hat: 0.25, open: 0.25, shaker: -0.35, conga: 0.35, bongo: -0.3, wood: 0.4, tri: -0.45, tamb: 0.35, tom: -0.15, rim: -0.2, clap: 0.1, anvil: 0.4 };

export class Audio {
  constructor(settings) {
    this.settings = settings; this.ctx = null; this.track = null; this.nextBar = 0; this.bar = 0; this.ambience = null; this.night = false;
    settings.on('change', () => this.applyVolumes());
  }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = this.ctx = new AC({ latencyHint: 'playback' });
    this.bank = new SampleBank(c);
    this.master = c.createGain(); this.master.connect(c.destination);
    this.musicBus = c.createGain(); this.sfxBus = c.createGain(); this.ambBus = c.createGain();
    // sanfter Summenkompressor hält Musik, Effekte und Umgebung zusammen und verhindert Übersteuern
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 14; comp.ratio.value = 3.5; comp.attack.value = 0.006; comp.release.value = 0.18;
    for (const b of [this.musicBus, this.sfxBus, this.ambBus]) b.connect(comp); comp.connect(this.master);
    // Raumhall aus einer berechneten Impulsantwort: kleiner Raum für Effekte, Saal für Musik
    const verb = (sec, decay, tone) => { const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const t = i / n; l += ((Math.random() * 2 - 1) - l) * (tone * (1 - t * 0.7)); d[i] = l * Math.pow(1 - t, decay) * (i < 200 ? i / 200 : 1); } } const v = c.createConvolver(); v.buffer = b; return v; };
    this.hall = verb(2.1, 2.6, 0.55); this.hallGain = c.createGain(); this.hallGain.gain.value = 0.85; this.hall.connect(this.hallGain); this.hallGain.connect(this.musicBus);
    this.room = verb(0.9, 2.2, 0.7); this.roomGain = c.createGain(); this.roomGain.gain.value = 0.55; this.room.connect(this.roomGain); this.roomGain.connect(this.sfxBus);
    this.noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.applyVolumes();
    this.timer = setInterval(() => this.schedule(), 40);
    if (this.pendingTrack) { const t = this.pendingTrack; this.pendingTrack = null; this.play(t); }
    if (this.pendingAmb) { const a = this.pendingAmb; this.pendingAmb = null; this.setAmbience(a); }
  }
  applyVolumes() {
    if (!this.ctx) return;
    const s = this.settings, m = s.get('muted') ? 0 : 1, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(m, t, 0.05);
    this.musicBus.gain.setTargetAtTime(this.radioActive ? 0 : s.get('musicVolume') * 0.8, t, 0.3);   // Abenteurer-Radio ersetzt die Musik
    this.sfxBus.gain.setTargetAtTime(s.get('sfxVolume') * 0.9, t, 0.05);
    this.ambBus.gain.setTargetAtTime(s.get('ambienceVolume') * 0.7, t, 0.2);
  }
  pan(p, out) { const c = this.ctx; if (!c.createStereoPanner) return out; const n = c.createStereoPanner(); n.pan.value = p; n.connect(out); return n; }

  // ------------------------------------------------------------ Musik
  play(id, { restart = false } = {}) {
    if (!this.ctx) { this.pendingTrack = id; return; }
    const def = TRACKS[id]; if (!def) return;
    if (this.track?.id === id && !restart) return;
    const c = this.ctx, now = c.currentTime;
    if (this.track) this.fade(this.track, 0.3);
    const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(GAIN[id.split(':')[0]] || 1, now + 0.05, 0.25); g.connect(this.musicBus);
    // Hallanteil: ruhige Stücke weiter, Kämpfe trockener
    const send = c.createGain(); send.gain.value = def.bpm > 140 ? 0.2 : def.bpm < 90 ? 0.55 : 0.36; g.connect(send); send.connect(this.hall);
    const part = {}; for (const [k, p] of Object.entries({ lead: 0.08, harm: -0.38, comp: 0.34, pad: -0.12, bass: 0 })) part[k] = this.pan(p, g);
    const drumPan = {}; for (const k of Object.keys(KITS[def.kit] || {})) drumPan[k] = this.pan(PANS[k] || 0, g);
    this.track = { id, def, gain: g, send, part, drumPan, A: parse(def.A), B: parse(def.B) };
    this.bar = 0; this.nextBar = now + 0.14;
    // benötigte Klänge im Leerlauf vorbereiten
    const jobs = Object.keys(KITS[def.kit] || {}).map(k => [k, null]), up = def.up ?? (def.root <= 61 ? 12 : 0);
    for (const l of new Set([...def.lead, def.harm].filter(Boolean))) for (let k = 0; k <= 20; k += 4) jobs.push([l, def.root + up + k]);
    for (let k = -4; k <= 16; k += 4) jobs.push([def.comp[0], def.root + k]);
    for (let k = 0; k <= 12; k += 4) { jobs.push([def.bass[0], def.root - 24 + k]); if (def.pad) jobs.push([def.pad, def.root - 12 + k]); }
    this.bank.warm(jobs);
  }
  fade(t, tc = 0.25) { const now = this.ctx.currentTime; t.gain.gain.cancelScheduledValues(now); t.gain.gain.setTargetAtTime(0, now, tc); setTimeout(() => { t.gain.disconnect(); t.send.disconnect(); }, 2200); }
  stopMusic() { if (this.track && this.ctx) { this.fade(this.track, 0.2); this.track = null; } }
  // nachts spielen die Gebiete leiser und ohne volles Schlagwerk
  setNight(v) { this.night = !!v; }
  schedule() {
    if (!this.ctx || !this.track || document.hidden || this.radioActive) return;
    const c = this.ctx;
    // hing der Hauptthread (Ladevorgang, langsames Bild), nicht nachholen – sonst knackt es
    if (this.nextBar < c.currentTime) this.nextBar = c.currentTime + 0.06;
    while (this.nextBar < c.currentTime + 0.6) {
      const t = this.track, def = t.def, beat = 60 / def.bpm;
      if (def.short && this.bar >= 4) { const old = t; this.track = null; setTimeout(() => this.ctx && this.fade(old, 0.4), (this.nextBar - c.currentTime) * 1000 + 1200); return; }
      this.scheduleBar(t, this.bar, this.nextBar, beat);
      this.nextBar += beat * 4; this.bar++;
    }
  }
  // Ablauf über 32 Takte: A A' B A | A' B B A – Besetzung und Dichte wechseln, damit es nicht nach Schleife klingt
  scheduleBar(t, bar, start, beat) {
    const def = t.def, sc = SCALES[def.scale], phrase = Math.floor(bar / 4) % 8, form = 'AABAABBA'[phrase], bi = bar % 4, deg = (form === 'A' ? def.a : def.b)[bi];
    const note = (d, oct = 0) => def.root + sc[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + oct);
    const sw = def.swing || 0, at8 = (i) => start + i * beat / 2 + (Math.floor(i) % 2 ? sw * beat / 2 : 0), hum = () => (Math.random() - 0.5) * 0.012;
    const fight = def.bpm > 140, calm = this.night && !fight && /^(moss|coast|spark|blossom|forest|storm|ember|frost|canopy|thunder|crystal|sun|sky)/.test(t.id), first = bar < 2 && !fight && !def.short;
    const leadI = calm ? 'celesta' : def.lead[phrase === 2 || phrase === 5 || phrase === 6 || phrase === 3 ? 1 : 0], up = def.up ?? (def.root <= 61 ? 12 : 0);
    // Melodie
    const mel = (form === 'A' ? t.A : t.B)[bi], loopI = INSTRUMENTS[leadI].loop;
    if (!first) for (const [i, d, n] of mel) {
      const m = note(d) + up; if (m > 96) continue;
      this.playNote(leadI, m, at8(i) + hum(), n * beat / 2 * (loopI ? 0.94 : 1.6), 0.34 * (i % 4 === 0 ? 1 : 0.86), t.part.lead);
      // zweite Stimme: Terz oder Sexte darunter, ab dem zweiten Durchlauf
      if (def.harm && phrase >= 3 && n >= 2 && !calm) this.playNote(def.harm, note(d - 2) + up, at8(i) + hum(), n * beat / 2 * 0.94, 0.15, t.part.harm);
    }
    // Fläche
    if (def.pad) for (const k of [0, 2, 4]) this.playNote(def.pad, note(deg + k, -1) + (def.root < 60 ? 12 : 0), start, beat * 4 * 1.02, (fight ? 0.1 : 0.13) * (phrase % 2 ? 1.1 : 0.9), t.part.pad);
    // Begleitung
    const [ci, cs] = def.comp, CH = [0, 2, 4, 7, 9, 11], cv = calm ? 0.12 : 0.17;
    if (cs === 'arp') { const P = form === 'A' ? [0, 2, 3, 4, 5, 4, 3, 2] : [0, 3, 2, 4, 3, 5, 4, 2]; P.forEach((p, i) => this.playNote(ci, note(deg + CH[p], -1) + (def.root < 60 ? 12 : 0), at8(i) + hum(), beat * 0.9, cv * (i % 4 === 0 ? 1.15 : 0.8), t.part.comp)); }
    else if (cs === 'sparse') { for (const [i, p] of bi % 2 ? [[1, 3], [5, 4]] : [[0, 2], [3, 4], [6, 5]]) this.playNote(ci, note(deg + CH[p], -1), at8(i) + hum(), beat * 1.6, cv, t.part.comp); }
    else if (cs === 'offbeat') { for (const i of [1, 3, 5, 7]) for (const p of [1, 2, 3]) this.playNote(ci, note(deg + CH[p], -1) + (def.root < 60 ? 12 : 0), at8(i) + p * 0.008, beat * 0.32, cv * 0.62, t.part.comp); }
    else if (cs === 'latin') { for (const i of [0, 1.5, 3, 4, 5.5, 7]) for (const p of [1, 2, 3]) this.playNote(ci, note(deg + CH[p], -1), start + i * beat / 2 + p * 0.009, beat * 0.34, cv * 0.6, t.part.comp); }
    else if (cs === 'drive') { const st = def.bpm > 130 ? 16 : 8, P = [0, 2, 3, 2, 4, 2, 3, 2]; for (let i = 0; i < st; i++) this.playNote(ci, note(deg + CH[P[i % 8]], -1) + (def.root < 60 ? 12 : 0), start + i * beat * 4 / st, beat * 4 / st * 0.7, cv * (i % 4 === 0 ? 0.9 : 0.55), t.part.comp); }
    else if (cs === 'block') { for (const i of [0, 2]) for (const p of [1, 2, 3]) this.playNote(ci, note(deg + CH[p], -1), start + i * beat, beat * 1.9, cv * 0.7, t.part.comp); }
    // Bass
    const b = note(deg, -2) + (def.root < 60 ? 12 : 0), next = note((form === 'A' ? def.a : def.b)[(bi + 1) % 4], -2) + (def.root < 60 ? 12 : 0), [bn, bs] = def.bass;
    const BP = { long: [[0, 0, 4]], half: [[0, 0, 2], [2, 7, 1.9]], walk: [[0, 0, 0.9], [1, 7, 0.9], [2, 12, 0.9], [3, next - b > 0 ? next - b - 1 : next - b + 1, 0.9]], bounce: [[0, 0, 0.9], [1.5, 0, 0.45], [2, 7, 0.9], [3.5, 5, 0.45]], pulse: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(p => [p, p % 1 ? 12 : 0, 0.4]), pulse4: [[0, 0, 0.9], [1, 0, 0.9], [2, 0, 0.9], [2.5, 7, 0.4], [3, 0, 0.9]], run: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((p, i) => [p, [0, 0, 12, 0, 7, 0, 12, 10][i], 0.42]) }[bs] || [[0, 0, 2]];
    for (const [p, iv, l] of BP) this.playNote(bn, b + iv, start + p * beat, l * beat * 0.95, 0.36, t.part.bass);
    // Schlagwerk: setzt nach dem Vorspiel ein, Wirbel am Phrasenende
    if (!first) {
      const kit = KITS[def.kit] || {}, thin = calm ? 0.35 : 1, last = bi === 3;
      for (const [k, pat] of Object.entries(kit)) { if (calm && ['snare', 'kick', 'taiko', 'hat', 'clap'].includes(k)) continue; for (let i = 0; i < 16; i++) { const v = { X: 1.15, x: 0.85, o: 0.42 }[pat[i]]; if (v) this.hit(k, start + i * beat / 4 + (i % 4 === 2 ? sw * beat / 2 : 0) + hum() * 0.5, v * thin, t.drumPan[k]); } }
      if (last && phrase % 2 === 1 && !calm && (kit.snare || kit.taiko || kit.tom)) for (let i = 0; i < 4; i++) this.hit(kit.snare ? 'snare' : 'tom', start + beat * 3 + i * beat / 4, 0.4 + i * 0.16, t.gain);
      if (bi === 0 && phrase % 2 === 0 && (fight || def.kit === 'epic' || def.kit === 'royal' || def.kit === 'pop')) this.hit('crash', start, fight ? 1 : 0.6, t.gain);
    }
  }
  playNote(inst, midi, t, dur, vol, out) {
    const c = this.ctx, I = INSTRUMENTS[inst], { buffer, rate } = this.bank.note(inst, midi), s = c.createBufferSource(), g = c.createGain(), v = vol * I.g;
    s.buffer = buffer; s.playbackRate.value = rate; t = Math.max(t, c.currentTime + 0.002);
    let node = s;
    if (I.loop) {
      s.loop = true; const a = Math.min(I.a, dur * 0.45), end = t + dur;
      if (I.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.4; const fc = Math.min(11000, mtof(midi) * I.lp + 500); if (I.swell) { f.frequency.setValueAtTime(fc * 0.4, t); f.frequency.linearRampToValueAtTime(fc, t + a + 0.05); f.frequency.linearRampToValueAtTime(fc * 0.6, end); } else f.frequency.value = fc; s.connect(f); node = f; }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v * 0.92, Math.max(t + a, end - 0.01)); g.gain.setTargetAtTime(0, end, I.r / 3);
      s.start(t, Math.random() * 0.8); s.stop(end + I.r * 1.7);
    } else { const nat = buffer.duration / rate, hold = Math.max(dur, 0.25); g.gain.setValueAtTime(v, t); if (hold < nat) g.gain.setTargetAtTime(0, t + hold, 0.09); s.start(t); s.stop(t + Math.min(nat, hold + 0.6)); }
    node.connect(g); g.connect(out);
  }
  hit(name, t, vol = 1, out = this.sfxBus, rate = 1) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.bank.drum(name); s.playbackRate.value = rate * (0.985 + Math.random() * 0.03); g.gain.value = LEVEL[name] * vol; s.connect(g); g.connect(out); s.start(Math.max(t, c.currentTime + 0.002)); }

  // ------------------------------------------------------------ Soundeffekte
  sfx(name, opts = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.01, c = this.ctx;
    if (!this.sfxWet) { this.sfxWet = c.createGain(); this.sfxWet.connect(this.sfxBus); const w = c.createGain(); w.gain.value = 0.35; this.sfxWet.connect(w); w.connect(this.room); }
    const W = this.sfxWet, n = (inst, m, when = 0, d = 0.3, v = 0.3) => this.playNote(inst, m, t + when, d, v, W), seq = (inst, L, step, d, v, base = 72) => L.forEach((x, i) => n(inst, base + x, i * step, d, v));
    const hs = (o) => this.hiss({ out: W, ...o }), sw = (f0, f1, dur, vol, type = 'triangle', when = 0) => this.sweep(f0, f1, dur, vol, type, when);
    switch (name) {
      case 'move': n('marimba', 84, 0, 0.12, 0.13); break;
      case 'confirm': n('marimba', 79, 0, 0.14, 0.2); n('celesta', 86, 0.05, 0.25, 0.16); break;
      case 'back': n('marimba', 76, 0, 0.12, 0.18); n('marimba', 69, 0.055, 0.14, 0.16); break;
      case 'error': n('clarinet', 57, 0, 0.1, 0.24); n('clarinet', 53, 0.11, 0.16, 0.24); break;
      case 'text': n('xylo', 81 + Math.floor(Math.random() * 3) * 2, 0, 0.05, 0.05); break;
      case 'door': hs({ d: 0.34, f: 500, f1: 180, v: 0.16 }); this.hit('wood', t + 0.02, 1.4, W, 0.5); this.hit('deep', t + 0.24, 0.5, W, 1.3); n('celesta', 79, 0.12, 0.3, 0.08); break;
      case 'step': this.step(opts.surface, opts.run, W, t); break;
      case 'item': seq('celesta', [0, 4, 7, 12], 0.075, 0.5, 0.24); seq('harp', [-12, -5, 0], 0.075, 0.6, 0.16); n('glass', 91, 0.3, 0.9, 0.12); break;
      case 'chest': this.hit('wood', t, 1.2, W, 0.6); seq('harp', [0, 4, 7, 11, 12, 16, 19, 23], 0.055, 0.8, 0.2, 67); n('strings', 79, 0.4, 0.8, 0.16); n('glass', 95, 0.5, 1, 0.12); break;
      case 'heal': seq('harp', [0, 4, 7, 12, 7, 12, 16, 19], 0.13, 0.8, 0.24); seq('celesta', [12, 16, 19, 24], 0.26, 0.9, 0.16); for (const m of [60, 64, 67]) n('choir', m, 0, 1.3, 0.1); break;
      case 'levelup': seq('brass', [0, 0, 4, 7], 0.09, 0.09, 0.26, 67); for (const m of [67, 71, 74, 79]) n('brass', m, 0.38, 0.5, 0.18); this.hit('timp', t + 0.38, 0.8, W); this.hit('crash', t + 0.38, 0.5, W); seq('celesta', [12, 16, 19], 0.07, 0.6, 0.15, 79); break;
      case 'catch': seq('brass', [0, 4, 7, 12], 0.11, 0.1, 0.24, 67); for (const m of [72, 76, 79]) n('brass', m, 0.46, 0.7, 0.18); seq('harp', [0, 4, 7, 12, 16, 19, 24], 0.05, 0.8, 0.18, 67); this.hit('timp', t + 0.46, 0.8, W); n('glass', 96, 0.6, 1.2, 0.13); break;
      case 'shake': this.hit('wood', t, 1.3, W, 0.75); this.hit('rim', t + 0.09, 1.1, W, 0.8); n('kbass', 48, 0, 0.12, 0.2); break;
      case 'throw': hs({ d: 0.3, f: 700, f1: 3200, v: 0.13, q: 1.4, type: 'bandpass', swell: 1 }); break;
      case 'ballOpen': sw(1500, 320, 0.28, 0.05, 'sine'); hs({ d: 0.35, f: 5200, f1: 1800, v: 0.1, type: 'highpass' }); seq('glass', [0, 7, 12], 0.03, 0.6, 0.13, 84); this.hit('deep', t, 0.7, W, 1.5); break;
      case 'faint': sw(420, 70, 0.7, 0.09, 'triangle'); hs({ d: 0.6, f: 900, f1: 120, v: 0.12 }); this.hit('deep', t + 0.5, 1, W, 0.9); break;
      case 'run': for (let i = 0; i < 4; i++) { hs({ d: 0.07, f: 1400, v: 0.12, when: i * 0.075 }); this.hit('bongo', t + i * 0.075, 0.6, W, 0.8); } break;
      case 'puzzle': n('vibes', 79, 0, 0.6, 0.22); break;
      case 'solve': seq('vibes', [0, 7, 12, 16, 19, 24], 0.09, 0.9, 0.2, 67); n('strings', 67, 0.3, 1, 0.14); n('strings', 71, 0.3, 1, 0.12); n('strings', 74, 0.3, 1, 0.12); break;
      case 'push': hs({ d: 0.42, f: 260, f1: 420, v: 0.3, swell: 1 }); this.hit('deep', t, 0.6, W, 0.8); break;
      case 'thunder': this.thunder(opts.far ? 0.25 : 0.6); break;
      case 'evolve': for (let i = 0; i < 20; i++) n(i % 2 ? 'glass' : 'celesta', 60 + [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor(i / 5), i * 0.085, 0.7, 0.13); for (const [i, m] of [60, 64, 67, 72].entries()) n('choir', m, 0.2 + i * 0.35, 2, 0.12); hs({ d: 1.9, f: 500, f1: 7000, v: 0.05, type: 'bandpass', swell: 1 }); break;
      case 'encounter': [0, 3, 6, 9, 12, 15].forEach((x, i) => { n('spicc', 64 + x, i * 0.055, 0.05, 0.3); n('brass', 52 + x, i * 0.055, 0.05, 0.2); }); this.hit('timp', t + 0.33, 1, W); this.hit('crash', t + 0.33, 0.8, W); break;
      case 'splash': hs({ d: 0.45, f: 2200, f1: 500, v: 0.22, type: 'bandpass', q: 0.6 }); for (let i = 0; i < 4; i++) this.drop(t + 0.1 + i * 0.07, 0.06, W); break;
      case 'rustle': hs({ d: 0.14 + Math.random() * 0.06, f: 3200 + Math.random() * 1500, v: 0.05 * (opts.v || 1), type: 'bandpass', q: 0.8, swell: 1 }); break;
      case 'charge': { hs({ d: 0.5, f: 300, f1: 3600, v: 0.13, type: 'bandpass', q: 2, swell: 1 }); const m = { feuer: 50, wasser: 55, elektro: 62, eis: 74, geist: 46, pflanze: 60 }[opts.type] || 53; [0, 5, 7, 12].forEach((x, i) => n(opts.type === 'eis' || opts.type === 'elektro' ? 'glass' : 'spicc', m + x, i * 0.09, 0.12, 0.2)); this.hit('timp', t + 0.42, 0.6, W, 0.8); break; }
      case 'attack': this.attack(opts.fx, opts.type, opts.big, W, t); break;
      case 'hit': this.impact(opts.type || 'normal', opts.eff || 1, W, t); break;
      case 'cry': if (opts.id) { playCry(this, opts.id, opts.sp, opts); break; } { const f0 = opts.pitch || 400; sw(f0, f0 * 1.6, 0.18, 0.07, 'square'); sw(f0 * 1.6, f0 * 0.9, 0.2, 0.06, 'square', 0.18); break; }
    }
  }
  // Schritte klingen nach dem Untergrund
  step(surface = 'grass', run = false, W, t) {
    const v = (run ? 1.35 : 1) * (0.85 + Math.random() * 0.3), o = { out: W, d: 0.075 };
    switch (surface) {
      case 'stone': this.hiss({ ...o, d: 0.045, f: 1900, v: 0.09 * v, type: 'bandpass', q: 1 }); this.hit('rim', t, 0.32 * v, W, 0.55); break;
      case 'wood': this.hit('wood', t, 0.55 * v, W, 0.42 + Math.random() * 0.06); break;
      case 'snow': this.hiss({ ...o, d: 0.13, f: 1500, f1: 700, v: 0.12 * v, type: 'bandpass', q: 0.7, swell: 1 }); this.hiss({ ...o, d: 0.09, f: 5200, v: 0.03 * v, type: 'highpass', when: 0.03 }); break;
      case 'sand': this.hiss({ ...o, d: 0.12, f: 2600, f1: 1100, v: 0.07 * v, type: 'bandpass', q: 0.6 }); break;
      case 'dirt': this.hiss({ ...o, f: 900, f1: 300, v: 0.12 * v }); this.hit('deep', t, 0.1 * v, W, 1.6); break;
      default: this.hiss({ ...o, d: 0.1, f: 3400, f1: 1500, v: 0.06 * v, type: 'bandpass', q: 0.7, swell: 1 }); this.hiss({ ...o, f: 500, v: 0.06 * v });
    }
  }
  attack(fx, type, big, W, t) {
    const k = big ? 1.4 : 1, hs = (o) => this.hiss({ out: W, ...o }), n = (i, m, w, d, v) => this.playNote(i, m, t + w, d, v, W);
    switch (fx) {
      case 'flame': hs({ d: 0.9 * k, f: 420, f1: 1500, v: 0.32 * k, swell: 1 }); hs({ d: 0.7 * k, f: 160, v: 0.4 }); for (let i = 0; i < 9 * k; i++) hs({ d: 0.02, f: 2600 + Math.random() * 2500, v: 0.14, type: 'bandpass', q: 3, when: 0.1 + Math.random() * 0.7 }); break;
      case 'water': hs({ d: 0.8 * k, f: 800, f1: 2600, v: 0.24 * k, type: 'bandpass', q: 0.8, swell: 1 }); for (let i = 0; i < 8; i++) this.drop(t + i * 0.08, 0.06, W); break;
      case 'leaf': for (let i = 0; i < 6 * k; i++) hs({ d: 0.12, f: 3500 + Math.random() * 3000, v: 0.13, type: 'bandpass', q: 1, when: i * 0.075, swell: 1, pan: i % 2 ? 0.5 : -0.5 }); break;
      case 'spark': for (let i = 0; i < 10 * k; i++) { this.sweep(1800 + Math.random() * 2600, 300, 0.05, 0.022, 'sawtooth', i * 0.04 + Math.random() * 0.02, W); hs({ d: 0.03, f: 6000, v: 0.12, type: 'highpass', when: i * 0.04 }); } if (big) this.thunder(0.4, 0.1); break;
      case 'ice': [0, 4, 7, 11, 14, 19].forEach((x, i) => n('glass', 84 + x, i * 0.05, 0.7, 0.18)); hs({ d: 0.5, f: 7000, f1: 3000, v: 0.09, type: 'highpass', swell: 1 }); break;
      case 'shadow': this.sweep(90, 240, 0.7, 0.13, 'sawtooth', 0, W, 500); n('choir', 49, 0, 0.8, 0.26); n('choir', 55, 0.05, 0.8, 0.2); hs({ d: 0.8, f: 300, f1: 1200, v: 0.12, type: 'bandpass', q: 4, swell: 1 }); break;
      case 'beam': this.sweep(180, 720, 0.25, 0.08, 'sawtooth', 0, W, 2600); this.sweep(760, 640, 0.6 * k, 0.07, 'sawtooth', 0.22, W, 3200); hs({ d: 0.8 * k, f: 1500, f1: 4200, v: 0.16, type: 'bandpass', q: 1.2, when: 0.12 }); this.hit('timp', t + 0.2, 0.7, W, 0.7); break;
      case 'rock': hs({ d: 0.5, f: 200, f1: 420, v: 0.3, swell: 1 }); for (let i = 0; i < 4 * k; i++) this.hit('taiko', t + 0.28 + i * 0.09, 0.5, W, 0.8 + Math.random() * 0.3); break;
      case 'quake': hs({ d: 1.1 * k, f: 90, f1: 60, v: 0.8 }); for (let i = 0; i < 6; i++) this.hit('deep', t + i * 0.11, 0.9 - i * 0.1, W, 0.55 + Math.random() * 0.2); break;
      case 'wind': for (let i = 0; i < 3 * k; i++) hs({ d: 0.24, f: 600, f1: 3200, v: 0.2, type: 'bandpass', q: 1.6, when: i * 0.11, swell: 1, pan: i % 2 ? 0.6 : -0.6 }); break;
      default: hs({ d: 0.16, f: 900, f1: 3000, v: 0.16, type: 'bandpass', q: 1.3, swell: 1 });
    }
  }
  impact(type, eff, W, t) {
    const v = eff > 1 ? 1.35 : eff < 1 ? 0.6 : 1, hs = (o) => this.hiss({ out: W, ...o });
    this.hit('deep', t, 0.9 * v, W, 1.05); this.hit('snare', t, 0.6 * v, W, 0.7); hs({ d: 0.12, f: 1600, f1: 300, v: 0.24 * v });
    if (type === 'feuer') hs({ d: 0.35, f: 700, f1: 200, v: 0.2 }); else if (type === 'wasser') { hs({ d: 0.35, f: 2400, f1: 600, v: 0.2, type: 'bandpass', q: 0.6 }); this.drop(t + 0.08, 0.08, W); this.drop(t + 0.15, 0.06, W); }
    else if (type === 'eis') [0, 3, 8].forEach((x, i) => this.playNote('glass', 90 + x, t + i * 0.03, 0.5, 0.2, W)); else if (type === 'elektro') for (let i = 0; i < 4; i++) this.sweep(2600, 400, 0.04, 0.03, 'sawtooth', i * 0.03, W);
    else if (type === 'gestein' || type === 'erde') { this.hit('taiko', t, 1, W, 0.7); hs({ d: 0.3, f: 350, v: 0.25 }); } else if (type === 'geist') this.playNote('choir', 44, t, 0.4, 0.24, W); else if (type === 'flug') hs({ d: 0.25, f: 3000, f1: 800, v: 0.16, type: 'bandpass' }); else if (type === 'pflanze') hs({ d: 0.18, f: 4600, v: 0.14, type: 'bandpass' });
    if (eff > 1) { this.hit('crash', t, 0.7, W, 1.15); for (const m of [76, 83]) this.playNote('brass', m, t + 0.05, 0.14, 0.18, W); }
    if (eff > 0 && eff < 1) this.playNote('marimba', 52, t + 0.04, 0.12, 0.2, W);
  }
  drop(t, v, out) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f = 700 + Math.random() * 900; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.1, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.09); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.1); }
  thunder(v = 0.6, when = 0) { const o = { out: this.sfxWet || this.sfxBus, when }; this.hiss({ ...o, d: 0.12, f: 3800, f1: 900, v: 0.25 * v }); this.hiss({ ...o, d: 2.4, f: 240, f1: 60, v: 0.9 * v, when: when + 0.05 }); this.hiss({ ...o, d: 1.6, f: 120, f1: 70, v: 0.7 * v, when: when + 0.5, swell: 1 }); }
  // Rauschen mit Filterfahrt: Grundbaustein für Wind, Wasser, Feuer, Schritte
  hiss({ d = 0.2, f = 1000, f1 = null, v = 0.1, type = 'lowpass', q = 0.7, when = 0, swell = 0, pan = 0, out = this.sfxBus }) {
    const c = this.ctx, t = c.currentTime + 0.01 + when, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); v *= type === 'lowpass' ? 2 : 2.6;
    s.buffer = this.noiseBuf; F.type = type; F.Q.value = q; F.frequency.setValueAtTime(f, t); if (f1) F.frequency.exponentialRampToValueAtTime(f1, t + d);
    if (swell) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + d); } else { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); }
    s.connect(F); F.connect(g); g.connect(pan ? this.pan(pan, out) : out); s.start(t, Math.random(), d + 0.1);
    s.loop = d > 0.9; if (s.loop) s.stop(t + d + 0.05);
  }
  noise(dur, freq, vol, type = 'lowpass') { this.hiss({ d: dur, f: freq, v: vol, type }); }
  sweep(f0, f1, dur, vol, type = 'triangle', when = 0, out = this.sfxBus, lp = 0) {
    const c = this.ctx, t = c.currentTime + 0.01 + when;
    const o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    if (lp) { const F = c.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = lp; o.connect(F); F.connect(g); } else o.connect(g);
    g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  // ------------------------------------------------------------ Umgebung
  setAmbience(kind) {
    if (!this.ctx) { this.pendingAmb = kind; return; }
    if (this.ambience?.kind === kind) return;
    if (this.ambience) { const a = this.ambience; a.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5); clearInterval(a.timer); setTimeout(() => { for (const n of a.nodes) { try { n.stop(); } catch {} } a.gain.disconnect(); }, 2600); }
    this.ambience = null;
    if (!kind) return;
    const c = this.ctx, g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, 0.8); g.connect(this.ambBus);
    const wet = c.createGain(); wet.gain.value = 0.35; g.connect(wet); wet.connect(this.room);
    const amb = { kind, gain: g, nodes: [], timer: null }; this.ambience = amb;
    // Grundbett aus Rauschen, das langsam an- und abschwillt (Böen, Wellen); links und rechts versetzt
    const bed = (freq, type, vol, rate = 0.1, depth = 0.6, q = 0.6) => { for (const side of [-0.6, 0.6]) {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), fg = c.createGain();
      s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.value = freq; v.gain.value = vol; l.frequency.value = rate * (side > 0 ? 1 : 0.83); lg.gain.value = vol * depth; l.connect(lg); lg.connect(v.gain); l2.frequency.value = rate * 0.6; fg.gain.value = freq * 0.35; l2.connect(fg); fg.connect(f.frequency);
      s.connect(f); f.connect(v); v.connect(this.pan(side, g)); s.start(0, side > 0 ? 0.9 : 0); l.start(); l2.start(); amb.nodes.push(s, l, l2); } };
    const at = () => this.pan((Math.random() - 0.5) * 1.6, g), now = () => c.currentTime + 0.02;
    const tone = (f0, f1, t, d, v, type = 'sine', out = at()) => { const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + Math.min(0.02, d * 0.3)); e.gain.exponentialRampToValueAtTime(0.0003, t + d); o.connect(e); e.connect(out); o.start(t); o.stop(t + d + 0.02); };
    const V = {
      chirp() { const o = at(), f = 2300 + Math.random() * 1700, k = Math.floor(Math.random() * 4); for (let i = 0; i < 2 + k; i++) tone(f * (1 + (i % 2) * 0.12), f * 1.35, now() + i * 0.11, 0.07, 0.03, 'sine', o); },
      song() { const o = at(), f = 1900 + Math.random() * 700; [1, 1.25, 1.5, 1.12, 1.68].slice(0, 3 + Math.random() * 3).forEach((m, i) => tone(f * m, f * m * (i % 2 ? 0.92 : 1.08), now() + i * 0.17, 0.13, 0.024, 'sine', o)); },
      cuckoo() { const o = at(); tone(690, 680, now(), 0.22, 0.03, 'sine', o); tone(560, 550, now() + 0.36, 0.3, 0.03, 'sine', o); },
      gull() { const o = at(); for (let i = 0; i < 3; i++) tone(1500, 900, now() + i * 0.32, 0.26, 0.018, 'triangle', o); },
      cricket() { const o = at(), f = 4100 + Math.random() * 600; for (let i = 0; i < 7; i++) tone(f, f, now() + i * 0.05, 0.036, 0.011, 'sine', o); },
      owl() { const o = at(); tone(390, 370, now(), 0.24, 0.035, 'sine', o); tone(390, 350, now() + 0.42, 0.55, 0.035, 'sine', o); },
      frog() { const o = at(), f = 120 + Math.random() * 90; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f * 1.4, f, now() + i * 0.2, 0.14, 0.03, 'sawtooth', o); },
      drip: () => { const o = at(); this.drop(now(), 0.05, o); if (Math.random() < 0.4) this.drop(now() + 0.16, 0.025, o); },
      crackle: () => { for (let i = 0; i < 5; i++) this.hiss({ d: 0.02, f: 1800 + Math.random() * 3500, v: 0.08, type: 'bandpass', q: 4, when: Math.random() * 0.6, out: at() }); },
      bubble() { const o = at(); for (let i = 0; i < 3; i++) tone(90 + Math.random() * 60, 210, now() + i * 0.13, 0.12, 0.06, 'sine', o); },
      chime: () => this.playNote('glass', 84 + [0, 3, 5, 7, 10, 12][Math.floor(Math.random() * 6)], now(), 1.8, 0.07, at()),
      rustle: () => this.hiss({ d: 0.7, f: 3200, v: 0.03, type: 'bandpass', q: 0.8, swell: 1, out: at() }),
      hawk() { const o = at(); tone(2300, 1500, now(), 0.8, 0.018, 'sawtooth', o); },
      cicada() { const o = at(); for (let i = 0; i < 22; i++) tone(5200, 5200, now() + i * 0.035, 0.024, 0.006, 'triangle', o); },
      rumble: () => { if (Math.random() < 0.5) this.hiss({ d: 2.6, f: 110, f1: 60, v: 0.22, swell: 1, out: at() }); },
      zap: () => { for (let i = 0; i < 3; i++) this.hiss({ d: 0.02, f: 5200, v: 0.03, type: 'highpass', when: i * 0.05, out: at() }); }
    };
    const life = (ms, L) => { amb.timer = setInterval(() => { if (document.hidden) return; for (const [k, p] of L) if (Math.random() < p) V[k](); }, ms); };
    switch (kind) {
      case 'birds': bed(620, 'lowpass', 0.05, 0.09); life(900, [['chirp', 0.3], ['song', 0.22], ['cuckoo', 0.03], ['rustle', 0.12]]); break;
      case 'forest': bed(480, 'lowpass', 0.07, 0.07); life(800, [['song', 0.3], ['chirp', 0.25], ['cuckoo', 0.05], ['rustle', 0.25], ['cicada', 0.06]]); break;
      case 'jungle': bed(520, 'lowpass', 0.06, 0.08); life(700, [['song', 0.3], ['chirp', 0.35], ['cicada', 0.18], ['frog', 0.08], ['drip', 0.12]]); break;
      case 'sea': bed(900, 'lowpass', 0.24, 0.11, 0.85); life(1500, [['gull', 0.16], ['chirp', 0.05]]); break;
      case 'nightsea': bed(700, 'lowpass', 0.2, 0.09, 0.85); life(900, [['cricket', 0.35], ['chime', 0.08], ['owl', 0.02]]); break;
      case 'wind': bed(700, 'bandpass', 0.16, 0.16, 0.8); life(1600, [['hawk', 0.05], ['rustle', 0.2]]); break;
      case 'storm': bed(800, 'bandpass', 0.24, 0.2, 0.85); life(2600, [['rumble', 0.22], ['gull', 0.1]]); break;
      case 'plains': bed(560, 'bandpass', 0.1, 0.12, 0.7); life(1000, [['zap', 0.14], ['chirp', 0.22], ['rustle', 0.16]]); break;
      case 'savanna': bed(520, 'bandpass', 0.11, 0.1, 0.7); life(900, [['cicada', 0.3], ['hawk', 0.05], ['rumble', 0.03], ['chirp', 0.08]]); break;
      case 'snow': bed(1100, 'bandpass', 0.1, 0.13, 0.85, 1.6); life(1700, [['chime', 0.2]]); break;
      case 'sky': bed(900, 'bandpass', 0.11, 0.1, 0.8); life(1400, [['chime', 0.12], ['song', 0.16], ['hawk', 0.04]]); break;
      case 'lava': bed(150, 'lowpass', 0.34, 0.22, 0.5); life(700, [['crackle', 0.5], ['bubble', 0.3], ['rumble', 0.04]]); break;
      case 'night': bed(400, 'lowpass', 0.035, 0.05); life(700, [['cricket', 0.55], ['owl', 0.03], ['rustle', 0.06]]); break;
      case 'swamp': bed(300, 'lowpass', 0.07, 0.08); life(900, [['frog', 0.35], ['bubble', 0.16], ['cricket', 0.25], ['drip', 0.12]]); break;
      case 'cave': bed(200, 'lowpass', 0.07, 0.06); life(900, [['drip', 0.4]]); break;
      case 'crystal': bed(320, 'lowpass', 0.05, 0.06); life(1100, [['chime', 0.34], ['drip', 0.12], ['chirp', 0.06]]); break;
      case 'town': bed(600, 'lowpass', 0.04, 0.05); life(1100, [['chirp', 0.25]]); break;
      case 'indoor': bed(260, 'lowpass', 0.018, 0.03); break;
    }
  }
}
