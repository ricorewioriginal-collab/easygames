/** Ton: Musik als nahtlose Schleifen (eigene Stücke), Effekte aus Klangrezepten und wenigen Aufnahmen */
import { SFX_RECIPES, recipeDuration, resolveSfx, type SfxLayer } from './sfx';

/** Länge der Schleife in Sekunden (nach 0,15 s Vorlauf) */
const LOOP: Record<string, number> = { menue: 60.95, wurzelwild: 68.57, funkinsel: 71.11, prismara: 80, nova: 64, paradox: 73.85, carnival: 53.33, mini1: 35.12, mini2: 46.45, mini3: 37.89, finale: 41.74 };
const PRE = 0.15;
const SAMPLES = ['boom', 'jubel', 'splat', 'smash', 'throw', 'hit', 'bump', 'pad', 'lap', 'got', 'boost', 'box', 'slip'];
const BASE = new URL('./', location.href).href;

export class Audio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private mus!: GainNode;
  private sfxG!: GainNode;
  private noise: AudioBuffer | null = null;
  private bufs = new Map<string, Promise<AudioBuffer | null>>();
  private ready = new Map<string, AudioBuffer>();
  private cur: { name: string; g: GainNode; src: AudioBufferSourceNode | null } | null = null;
  private want: string | null = null;
  private last = new Map<string, number>();
  private set = { master: 0.8, music: 0.6, sfx: 0.9, muted: false };

  constructor() {
    const go = (): void => this.unlock();
    for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, go, { passive: true });
    addEventListener('gamepadconnected', go);
    document.addEventListener('visibilitychange', () => { if (this.ctx) void (document.hidden ? this.ctx.suspend() : this.ctx.resume()); });
  }
  unlock(): void {
    if (!this.ctx) {
      try { this.ctx = new AudioContext(); } catch { return; }
      const c = this.ctx;
      this.master = c.createGain();
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -8;
      lim.ratio.value = 6;
      this.master.connect(lim).connect(c.destination);
      this.mus = c.createGain();
      this.sfxG = c.createGain();
      this.mus.connect(this.master);
      this.sfxG.connect(this.master);
      this.apply();
      const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = n;
      for (const s of SAMPLES) void this.load('sfx/' + s);
      if (this.want) this.music(this.want);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) void this.ctx.resume();
  }
  settings(s: { master: number; music: number; sfx: number; muted: boolean }): void {
    this.set = { master: s.master, music: s.music, sfx: s.sfx, muted: s.muted };
    this.apply();
  }
  private apply(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.set.muted ? 0 : this.set.master, t, 0.03);
    this.mus.gain.setTargetAtTime(this.set.music * 0.8, t, 0.03);
    this.sfxG.gain.setTargetAtTime(this.set.sfx, t, 0.03);
  }
  private load(p: string): Promise<AudioBuffer | null> {
    let b = this.bufs.get(p);
    if (!b) {
      b = fetch(BASE + p + '.mp3').then((r) => (r.ok || r.status === 0 ? r.arrayBuffer() : Promise.reject(new Error(p)))).then((a) => this.ctx!.decodeAudioData(a)).then((x) => { this.ready.set(p, x); return x; }).catch(() => { this.bufs.delete(p); return null; });
      this.bufs.set(p, b);
    }
    return b;
  }
  /** Musik wechseln (weich); null = Stille */
  music(name: string | null, fade = 0.5): void {
    this.want = name;
    const c = this.ctx;
    if (!c || (this.cur?.name ?? null) === name) return;
    const old = this.cur;
    if (old) { old.g.gain.setTargetAtTime(0, c.currentTime, fade / 3); old.src?.stop(c.currentTime + fade * 2); this.cur = null; }
    if (!name) return;
    const g = c.createGain();
    g.connect(this.mus);
    const me: { name: string; g: GainNode; src: AudioBufferSourceNode | null } = { name, g, src: null };
    this.cur = me;
    void this.load('musik/' + name).then((b) => {
      if (!b || this.cur !== me) return;
      const s = c.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.loopStart = PRE;
      s.loopEnd = PRE + (LOOP[name] ?? b.duration - PRE);
      s.connect(g);
      s.start(c.currentTime + 0.02);
      me.src = s;
    });
  }
  /** Kurzes Stück über die leise gestellte Musik */
  jingle(name: 'j_krone' | 'j_stoer' | 'j_minisieg'): void {
    const c = this.ctx;
    if (!c) return;
    void this.load('musik/' + name).then((b) => {
      if (!b) return;
      const s = c.createBufferSource(), g = c.createGain();
      g.gain.value = this.set.music > 0 ? 1.1 : 0;
      s.buffer = b;
      s.connect(g).connect(this.master);
      s.start();
      const m = this.cur?.g.gain, t = c.currentTime;
      if (m) { m.cancelScheduledValues(t); m.setTargetAtTime(0.12, t, 0.08); m.setTargetAtTime(1, t + b.duration * 0.85, 0.35); }
    });
  }
  sfx(name: string, vol = 1, pitch = 1): void {
    const c = this.ctx;
    if (!c || c.state !== 'running' || this.set.muted) return;
    const t = c.currentTime;
    if (t - (this.last.get(name) ?? -1) < 0.045) return;
    this.last.set(name, t);
    const b = this.ready.get('sfx/' + name);
    if (b) {
      const s = c.createBufferSource(), g = c.createGain();
      s.buffer = b;
      s.playbackRate.value = pitch * (0.96 + Math.random() * 0.08);
      g.gain.value = vol * 0.7;
      s.connect(g).connect(this.sfxG);
      s.start();
      return;
    }
    const r = resolveSfx(name);
    if (r) this.layers(SFX_RECIPES[r], vol, pitch);
  }
  private layers(L: readonly SfxLayer[], vol: number, pitch: number): void {
    const c = this.ctx!, t0 = c.currentTime + 0.005, out = c.createGain();
    out.gain.value = vol * 0.6;
    out.connect(this.sfxG);
    for (const l of L) {
      const at = t0 + (l.at ?? 0), end = at + l.dur, g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(l.gain, at + Math.min(l.attack ?? 0.004, l.dur * 0.5));
      g.gain.exponentialRampToValueAtTime(0.0005, end);
      let src: AudioScheduledSourceNode;
      if (l.wave === 'noise') { const n = c.createBufferSource(); n.buffer = this.noise; n.loop = true; src = n; }
      else {
        const o = c.createOscillator();
        o.type = l.wave;
        o.frequency.setValueAtTime(Math.max(20, (l.f0 ?? 440) * pitch), at);
        if (l.f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, l.f1 * pitch), end);
        src = o;
      }
      let n: AudioNode = src;
      if (l.filter) {
        const f = c.createBiquadFilter();
        f.type = l.filter.type;
        f.frequency.setValueAtTime(l.filter.f0, at);
        if (l.filter.f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, l.filter.f1), end);
        if (l.filter.q) f.Q.value = l.filter.q;
        n = n.connect(f);
      }
      n.connect(g).connect(out);
      src.start(at);
      src.stop(end + 0.02);
    }
    setTimeout(() => out.disconnect(), (recipeDuration(L) + 0.4) * 1000);
  }
}
export const audio = new Audio();
