// Alle Klänge entstehen im Browser (Web Audio) – keine fremden Sounddateien, keine Lizenzfragen.
// Startet erst nach der ersten Nutzeraktion (kein ungefragter Autoplay-Ton), verstummt im Hintergrund-Tab.

export type Theme = 'menu' | 'day' | 'night' | 'story' | 'tense' | 'finale';
export type Sfx = 'combo' | 'horn' | 'thunder' | 'whoosh' | 'page' | 'pop' | 'splinter' | 'coin' | 'build' | 'plant' | 'harvest' | 'click' | 'level' | 'error' | 'deliver' | 'quest' | 'road';

export class Audio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private fx!: GainNode;
  private amb!: GainNode;
  private musicTimer = 0;
  private step = 0;
  vol = { music: 0.35, fx: 0.7, amb: 0.3 };
  muted = false;

  constructor() {
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else if (!this.muted) void this.ctx.resume();
    });
  }

  /** Muss aus einer Nutzergeste aufgerufen werden. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.music = this.gain(this.vol.music);
    this.fx = this.gain(this.vol.fx);
    this.amb = this.gain(this.vol.amb);
    this.apply();
    this.startMusic();
    this.startAmbience();
  }
  private gain(v: number): GainNode {
    const g = this.ctx!.createGain();
    g.gain.value = v;
    g.connect(this.master);
    return g;
  }
  apply(): void {
    if (!this.ctx) return;
    this.master.gain.value = this.muted ? 0 : 1;
    this.music.gain.value = this.vol.music * 1.15;
    this.fx.gain.value = this.vol.fx;
    this.amb.gain.value = this.vol.amb * 0.6;
  }

  private tone(freq: number, t: number, dur: number, type: OscillatorType, vol: number, out: GainNode, slide = 0): void {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  /** Weicher Flächenklang mit langsamem Ein- und Ausschwingen. */
  private pad(freq: number, t: number, dur: number, vol: number, out: AudioNode, type: OscillatorType = 'triangle', cut = 1200): void {
    const c = this.ctx!, g = c.createGain(), f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    for (const d of [-5, 5]) {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      o.detune.value = d;
      o.connect(f);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
    f.connect(g).connect(out);
  }
  /** Gezupfter Ton (Kalimba/Harfe): Grundton mit schnell verklingenden Obertönen. */
  private pluck(freq: number, t: number, vol: number, out: AudioNode, len = 1.1): void {
    const c = this.ctx!;
    for (const [m, v, l] of [[1, 1, 1], [2, 0.32, 0.55], [4.02, 0.12, 0.22]] as const) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.value = freq * m;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len * l);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + len * l + 0.02);
    }
  }
  private noise(t: number, dur: number, vol: number, out: AudioNode, hp = 800, lp = 0): void {
    const c = this.ctx!;
    const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource();
    s.buffer = b;
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    const g = c.createGain();
    g.gain.value = vol;
    if (lp) {
      const l = c.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = lp;
      s.connect(f).connect(l).connect(g).connect(out);
    } else s.connect(f).connect(g).connect(out);
    s.start(t);
  }

  /** Kurzer Sprechlaut je Silbe: jede Figur hat ihre eigene Stimmlage. */
  blip(pitch: number): void {
    if (!this.ctx || this.muted) return;
    const f = 235 * pitch * (0.92 + Math.random() * 0.2);
    this.tone(f, this.ctx.currentTime, 0.055, 'triangle', 0.075, this.fx, 1.12);
  }
  play(s: Sfx, step = 0): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.fx;
    switch (s) {
      case 'coin': {
        const k = Math.pow(2, Math.min(12, step) / 12);
        this.tone(988 * k, t, 0.07, 'triangle', 0.16, o);
        this.tone(1319 * k, t + 0.05, 0.28, 'sine', 0.14, o);
        this.tone(2637 * k, t + 0.05, 0.16, 'sine', 0.04, o);
        break;
      }
      case 'combo':
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f * Math.pow(2, step / 12), t + i * 0.055, 0.4, 'triangle', 0.13, o));
        break;
      case 'horn':
        for (const [f, v] of [[98, 0.2], [147, 0.12], [196, 0.07]] as const) this.pad(f, t, 2.2, v, o, 'sawtooth', 420);
        break;
      case 'thunder':
        this.noise(t, 1.8, 0.5, o, 30, 240);
        this.noise(t + 0.15, 0.7, 0.3, o, 60, 700);
        break;
      case 'whoosh':
        this.noise(t, 0.5, 0.12, o, 500, 2400);
        break;
      case 'page':
        this.noise(t, 0.16, 0.12, o, 2600);
        break;
      case 'pop':
        this.tone(420, t, 0.09, 'sine', 0.2, o, 1.9);
        break;
      case 'splinter':
        [1568, 1976, 2349, 3136].forEach((f, i) => this.tone(f, t + i * 0.09, 0.9, 'sine', 0.06, o));
        break;
      case 'build':
        for (let i = 0; i < 3; i++) this.noise(t + i * 0.12, 0.06, 0.25, o, 1200);
        this.tone(220, t, 0.2, 'triangle', 0.15, o);
        break;
      case 'plant':
        this.tone(520, t, 0.12, 'sine', 0.2, o, 1.6);
        break;
      case 'harvest':
        this.noise(t, 0.12, 0.2, o, 2500);
        this.tone(660, t + 0.05, 0.15, 'triangle', 0.18, o, 1.3);
        break;
      case 'click':
        this.tone(700, t, 0.04, 'sine', 0.12, o);
        break;
      case 'road':
        this.noise(t, 0.05, 0.15, o, 400);
        break;
      case 'deliver':
        this.tone(392, t, 0.12, 'triangle', 0.18, o);
        this.tone(523, t + 0.1, 0.18, 'triangle', 0.18, o);
        break;
      case 'quest':
        [523, 659, 784].forEach((f, i) => this.tone(f, t + i * 0.09, 0.3, 'triangle', 0.16, o));
        break;
      case 'level':
        [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.1, 0.35, 'square', 0.09, o));
        break;
      case 'error':
        this.tone(200, t, 0.18, 'sawtooth', 0.08, o, 0.7);
        break;
    }
  }

  private theme: Theme = 'menu';
  setTheme(t: Theme): void {
    if (t === this.theme) return;
    this.theme = t;
    this.step = 0;
  }
  /** Eigene Musik je Stimmung: Akkordfolge, Leitmotiv (das „Licht-Motiv“ zieht sich durch alle Stücke), Bass und leise Percussion. */
  private startMusic(): void {
    // Töne als Halbtonschritte über c'
    const T: Record<Theme, { bpm: number; ch: number[][]; mel: (number | null)[]; pad: number; arp: number; drum: number; low: number }> = {
      menu: { bpm: 84, ch: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]], mel: [7, null, 11, 12, null, 11, 7, null, 4, null, 7, 9, null, 7, 4, null, 5, null, 9, 12, null, 9, 5, null, 7, null, 6, 7, null, 2, null, null], pad: 0.05, arp: 0.045, drum: 0, low: 0.07 },
      day: { bpm: 104, ch: [[0, 4, 7, 9], [5, 9, 12, 4], [-3, 0, 4, 7], [-5, -1, 2, 5], [0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [-5, -1, 2, 7]], mel: [7, null, null, 9, 11, null, 12, null, 9, null, 7, null, 5, null, null, null, 4, null, 7, null, 9, 7, null, 4, 2, null, null, 4, 7, null, null, null, 7, null, null, 9, 11, null, 14, null, 12, null, 9, null, 5, null, 9, null, 14, 12, null, 9, null, 5, 9, null, 11, null, 7, null, null, null, null, null], pad: 0.03, arp: 0.055, drum: 0.05, low: 0.09 },
      night: { bpm: 66, ch: [[-3, 0, 4, 11], [-7, -3, 0, 4], [0, 4, 7, 14], [-5, -1, 2, 9]], mel: [12, null, null, 11, null, 7, null, null, 9, null, null, null, 4, null, null, null, 7, null, null, 11, null, 12, null, null, 9, null, null, null, null, null, null, null], pad: 0.055, arp: 0.03, drum: 0, low: 0.06 },
      story: { bpm: 72, ch: [[0, 7, 12, 4], [-5, 2, 7, 11], [-3, 4, 9, 12], [-7, 0, 5, 9]], mel: [null, null, 7, null, 11, null, 12, null, null, null, 11, null, 7, null, null, null, null, null, 4, null, 7, null, 9, null, null, null, 7, null, 4, null, null, null], pad: 0.06, arp: 0.028, drum: 0, low: 0.06 },
      tense: { bpm: 80, ch: [[-3, 0, 3, 9], [-4, 0, 3, 8], [-7, -4, 0, 5], [-5, -1, 2, 8]], mel: [null, null, null, null, 3, null, 2, null, 0, null, null, null, null, null, null, null, null, null, null, null, 3, null, 5, null, 2, null, null, null, null, null, null, null], pad: 0.065, arp: 0.02, drum: 0.03, low: 0.1 },
      finale: { bpm: 96, ch: [[0, 4, 7, 12], [-5, -1, 7, 14], [-3, 4, 9, 12], [5, 9, 12, 17]], mel: [7, null, 11, null, 12, null, null, 14, 16, null, 14, null, 12, null, 11, null, 9, null, 12, null, 16, null, null, 19, 17, null, 16, null, 14, null, 12, null], pad: 0.075, arp: 0.06, drum: 0.09, low: 0.12 },
    };
    const c = this.ctx!;
    // Hall aus abklingendem Rauschen
    const ir = c.createBuffer(2, Math.floor(c.sampleRate * 2.4), c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }
    const rev = c.createConvolver(), wet = c.createGain(), bus = c.createGain();
    rev.buffer = ir;
    wet.gain.value = 0.42;
    bus.connect(this.music);
    bus.connect(rev).connect(wet).connect(this.music);
    const f = (n: number): number => 261.63 * Math.pow(2, n / 12);
    let next = 0;
    const tick = (): void => {
      if (!this.ctx || document.hidden || this.ctx.state !== 'running') return;
      if (this.vol.music <= 0 || this.muted) return;
      if (next < c.currentTime) next = c.currentTime + 0.08;
      while (next < c.currentTime + 0.5) {
        const m = T[this.theme], d = 30 / m.bpm, bar = Math.floor(this.step / 8), ch = m.ch[bar % m.ch.length]!, i = this.step % 8, t = next + (Math.random() - 0.5) * 0.008;
        if (i === 0) { for (const n of ch) this.pad(f(n - 12), t, d * 9, m.pad * 0.55, bus, 'triangle', 900); this.pluck(f(ch[0]! - 24), t, m.low * 1.5, bus, 1.4); }
        if (i === 4) this.pluck(f(ch[0]! - 24 + 7), t, m.low, bus, 1);
        if (m.arp && (i % 2 === 1 || Math.random() < 0.55)) this.pluck(f(ch[(i * 3 + bar) % ch.length]! + (i > 4 ? 12 : 0)), t, m.arp * (0.6 + Math.random() * 0.5), bus, 0.9);
        const verse = Math.floor(this.step / m.mel.length) % 3;
        const mel = m.mel[this.step % m.mel.length];
        if (mel !== null && mel !== undefined && verse !== 2) this.pluck(f(mel + (verse ? 12 : 0)), t, 0.1, bus, 1.7);
        if (m.drum) { if (i === 0 || (i === 5 && bar % 2)) { this.tone(110, t, 0.14, 'sine', m.drum * 2.2, this.music, 0.45); } if (i % 2) this.noise(t, 0.035, m.drum * 0.55, bus, 7000); if (i === 4) this.noise(t, 0.09, m.drum * 0.9, bus, 1800); }
        this.step++;
        next += d;
      }
    };
    this.musicTimer = window.setInterval(tick, 160);
  }
  private startAmbience(): void {
    // Vogelzwitschern und leises Stadtrauschen in unregelmäßigen Abständen.
    const chirp = () => {
      if (this.ctx && !document.hidden && !this.muted) {
        const t = this.ctx.currentTime;
        const n = 2 + Math.floor(Math.random() * 3);
        const fr = 2200 + Math.random() * 1500;
        for (let i = 0; i < n; i++) this.tone(fr, t + i * 0.09, 0.07, 'sine', 0.05, this.amb, 1.25);
        if (Math.random() < 0.3) this.noise(t, 0.8, 0.02, this.amb, 300);
      }
      window.setTimeout(chirp, 3000 + Math.random() * 6000);
    };
    window.setTimeout(chirp, 2000);
  }
  stop(): void {
    clearInterval(this.musicTimer);
  }
}
