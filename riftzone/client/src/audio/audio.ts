// Klang-Engine mit echten Aufnahmen: Geräusche und Musik kommen aus Sounddateien in assets/sfx/ und assets/music/
// (freie Lizenzen, Quellen in THIRD_PARTY.md, zusammengestellt mit tools/riftzone-sounds/). Räumlicher Klang über
// PannerNode (HRTF am PC), Entfernungsdämpfung mit Höhenverlust, Busse für Effekte/Musik/Oberfläche, Stimmenbegrenzung.
import { settings } from '../core/settings';
import { isTouchDevice } from '../core/dom';

export type SoundName =
  | 'pistol'
  | 'smg'
  | 'rifle'
  | 'burst'
  | 'shotgun'
  | 'sniper'
  | 'rocket'
  | 'dmr'
  | 'double'
  | 'gl'
  | 'minigun'
  | 'crossbow'
  | 'mpistol'
  | 'explosion'
  | 'pickaxe'
  | 'swing'
  | 'hit'
  | 'headshot'
  | 'shieldBreak'
  | 'step'
  | 'jump'
  | 'land'
  | 'glide'
  | 'build'
  | 'harvestWood'
  | 'harvestStone'
  | 'harvestMetal'
  | 'chest'
  | 'pickup'
  | 'reload'
  | 'heal'
  | 'shield'
  | 'door'
  | 'click'
  | 'hover'
  | 'elim'
  | 'knock'
  | 'victory'
  | 'defeat'
  | 'zoneWarn'
  | 'splash'
  | 'pad'
  | 'slide'
  | 'climb'
  | 'empty'
  | 'crash'
  | 'enter'
  | 'hurt'
  | 'levelUp'
  | 'busJump'
  | 'throw';

export type LoopName = 'wind' | 'storm' | 'engine' | 'airship' | 'rain' | 'ambient';

const SFX_BASE = 'assets/sfx/';
const MUSIC: Record<'menu' | 'game', string> = { menu: 'assets/music/menu.mp3', game: 'assets/music/game.mp3' };
const UI_SOUNDS = new Set<SoundName>(['click', 'hover', 'levelUp', 'victory', 'defeat', 'elim', 'knock', 'hit', 'headshot']);
const SHOTS = new Set<SoundName>(['pistol', 'smg', 'rifle', 'burst', 'shotgun', 'sniper', 'rocket', 'dmr', 'double', 'gl', 'minigun', 'crossbow', 'mpistol', 'explosion', 'crash']);
/** Wichtige Klänge zuerst laden (Waffen, Treffer, Schritte), der Rest danach. */
const FIRST: string[] = ['click', 'hover', 'pistol', 'smg', 'rifle', 'burst', 'shotgun', 'sniper', 'step', 'hit', 'headshot', 'reload', 'pickaxe', 'swing'];

interface Voice {
  end: number;
  prio: number;
  stop: () => void;
}

interface LoopState {
  gain: GainNode;
  src: AudioBufferSourceNode;
  filter: BiquadFilterNode;
}

export class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private music!: GainNode;
  private ui!: GainNode;
  private voices: Voice[] = [];
  private loops = new Map<LoopName, LoopState>();
  private bank = new Map<string, AudioBuffer[]>();
  private counts: Record<string, number> = {};
  private loading = new Map<string, Promise<void>>();
  private last = new Map<string, number>();
  private musicEl: HTMLAudioElement | null = null;
  private musicSrc: MediaElementAudioSourceNode | null = null;
  private musicGain: GainNode | null = null;
  private hrtf = !isTouchDevice();
  musicMode: 'menu' | 'game' | 'off' = 'off';
  onViz: ((kind: string, x: number, z: number) => void) | null = null;
  private lx = 0;
  private ly = 0;
  private lz = 0;

  /** Muss nach einer Nutzerinteraktion aufgerufen werden (Autoplay-Regeln). */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC({ latencyHint: 'interactive' });
      const c = this.ctx;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 8;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      this.master = c.createGain();
      this.master.connect(comp);
      comp.connect(c.destination);
      this.sfx = c.createGain();
      this.music = c.createGain();
      this.ui = c.createGain();
      this.sfx.connect(this.master);
      this.music.connect(this.master);
      this.ui.connect(this.master);
      this.applyVolumes();
      settings.onChange(() => this.applyVolumes());
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) {
          void this.ctx.suspend();
          this.musicEl?.pause();
        } else {
          void this.ctx.resume();
          if (this.musicMode !== 'off') void this.musicEl?.play().catch(() => undefined);
        }
      });
      void this.loadBank();
      if (this.musicMode !== 'off') this.setMusic(this.musicMode);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  applyVolumes(): void {
    if (!this.ctx) return;
    const s = settings.data;
    this.master.gain.value = s.master;
    this.sfx.gain.value = s.sfx;
    this.music.gain.value = s.music * 0.7;
    this.ui.gain.value = s.ui;
  }

  // ---------- Laden ----------

  private async loadBank(): Promise<void> {
    try {
      const r = await fetch(SFX_BASE + 'index.json');
      this.counts = (await r.json()) as Record<string, number>;
    } catch {
      return;
    }
    const names = Object.keys(this.counts);
    const order = [...FIRST.filter((n) => names.includes(n)), ...names.filter((n) => !FIRST.includes(n))];
    // höchstens vier Dateien gleichzeitig, damit schwache Geräte nicht ruckeln
    let i = 0;
    const worker = async (): Promise<void> => {
      while (i < order.length) await this.load(order[i++]!);
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  }

  private load(name: string): Promise<void> {
    const have = this.loading.get(name);
    if (have) return have;
    const n = this.counts[name] ?? 0;
    const p = Promise.all(
      Array.from({ length: n }, (_, k) =>
        fetch(`${SFX_BASE}${name}${n > 1 ? `-${k + 1}` : ''}.mp3`)
          .then((r) => r.arrayBuffer())
          .then((b) => this.decode(b))
          .catch(() => null),
      ),
    ).then((list) => {
      const ok = list.filter((b): b is AudioBuffer => !!b);
      if (ok.length) this.bank.set(name, ok);
    });
    this.loading.set(name, p);
    return p;
  }

  private decode(b: ArrayBuffer): Promise<AudioBuffer> {
    const c = this.ctx!;
    // ältere Safari-Versionen kennen nur die Rückruf-Form
    return new Promise((res, rej) => {
      const pr = c.decodeAudioData(b, res, rej) as Promise<AudioBuffer> | undefined;
      if (pr && typeof pr.catch === 'function') pr.catch(rej);
    });
  }

  /** Zufällige Variante, aber nicht zweimal hintereinander dieselbe. */
  private pick(name: string): AudioBuffer | null {
    const list = this.bank.get(name);
    if (!list || !list.length) return null;
    if (list.length === 1) return list[0]!;
    const prev = this.last.get(name) ?? -1;
    let k = Math.floor(Math.random() * list.length);
    if (k === prev) k = (k + 1) % list.length;
    this.last.set(name, k);
    return list[k]!;
  }

  // ---------- Raumklang ----------

  setListener(x: number, y: number, z: number, fx: number, fy: number, fz: number): void {
    const c = this.ctx;
    if (!c) return;
    this.lx = x;
    this.ly = y;
    this.lz = z;
    const L = c.listener;
    if (L.positionX) {
      const t = c.currentTime;
      L.positionX.setTargetAtTime(x, t, 0.02);
      L.positionY.setTargetAtTime(y, t, 0.02);
      L.positionZ.setTargetAtTime(z, t, 0.02);
      L.forwardX.setTargetAtTime(fx, t, 0.02);
      L.forwardY.setTargetAtTime(fy, t, 0.02);
      L.forwardZ.setTargetAtTime(fz, t, 0.02);
      L.upX.value = 0;
      L.upY.value = 1;
      L.upZ.value = 0;
    } else {
      (L as unknown as { setPosition: (a: number, b: number, c: number) => void }).setPosition(x, y, z);
      (L as unknown as { setOrientation: (a: number, b: number, c: number, d: number, e: number, f: number) => void }).setOrientation(fx, fy, fz, 0, 1, 0);
    }
  }

  private out(pos: [number, number, number] | null, bus: 'sfx' | 'ui', refDist: number, maxDist: number, muffle: boolean): AudioNode {
    const c = this.ctx!;
    const dst = bus === 'ui' ? this.ui : this.sfx;
    if (!pos) return dst;
    const p = c.createPanner();
    p.panningModel = this.hrtf ? 'HRTF' : 'equalpower';
    p.distanceModel = 'inverse';
    p.refDistance = refDist;
    p.maxDistance = maxDist;
    p.rolloffFactor = 1;
    if (p.positionX) {
      p.positionX.value = pos[0];
      p.positionY.value = pos[1];
      p.positionZ.value = pos[2];
    } else (p as unknown as { setPosition: (a: number, b: number, c: number) => void }).setPosition(pos[0], pos[1], pos[2]);
    if (muffle) {
      // Ferne Schüsse und Explosionen verlieren Höhen (wie in echt) – klingt nach Weite statt nur leiser
      const d = Math.hypot(pos[0] - this.lx, pos[1] - this.ly, pos[2] - this.lz);
      if (d > 30) {
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = Math.max(700, 16000 / (1 + (d - 30) / 25));
        f.Q.value = 0.5;
        f.connect(p);
        p.connect(dst);
        return f;
      }
    }
    p.connect(dst);
    return p;
  }

  private voice(prio: number, dur: number, stop: () => void): boolean {
    const c = this.ctx!;
    const now = c.currentTime;
    this.voices = this.voices.filter((v) => v.end > now);
    if (this.voices.length >= 32) {
      const low = this.voices.reduce((a, b) => (a.prio < b.prio ? a : b));
      if (low.prio > prio) return false;
      low.stop();
      this.voices.splice(this.voices.indexOf(low), 1);
    }
    this.voices.push({ end: now + dur, prio, stop });
    return true;
  }

  /** Geräusch abspielen; pos = Weltposition (null = ohne Raumklang, z. B. eigene Schüsse). */
  play(name: SoundName, pos: [number, number, number] | null = null, vol = 1): void {
    const c = this.ctx;
    if (!c || c.state !== 'running') return;
    if (pos && this.onViz && settings.data.soundViz) {
      const viz: Partial<Record<SoundName, string>> = { pistol: 'shot', smg: 'shot', rifle: 'shot', burst: 'shot', shotgun: 'shot', sniper: 'shot', rocket: 'shot', dmr: 'shot', double: 'shot', gl: 'shot', minigun: 'shot', crossbow: 'shot', mpistol: 'shot', explosion: 'boom', step: 'step', chest: 'chest', build: 'build', glide: 'glide', crash: 'boom' };
      const k = viz[name];
      if (k) this.onViz(k, pos[0], pos[2]);
    }
    const buf = this.pick(name);
    if (!buf) return;
    const isUi = UI_SOUNDS.has(name);
    const shot = SHOTS.has(name);
    const ref = name === 'step' ? 2.5 : name === 'crossbow' ? 7 : name === 'explosion' || name === 'sniper' ? 30 : shot ? 14 : 5;
    const max = shot ? 900 : 200;
    const prio = name === 'step' ? 0 : isUi ? 5 : name === 'explosion' || name === 'sniper' ? 4 : shot ? 3 : 2;
    const s = c.createBufferSource();
    s.buffer = buf;
    // kleine Tonhöhen-Schwankung, damit Wiederholungen natürlich klingen (nicht bei Musik-Jingles)
    const jitter = name === 'victory' || name === 'defeat' || name === 'levelUp' ? 0 : name === 'step' ? 0.1 : 0.06;
    s.playbackRate.value = 1 + (Math.random() * 2 - 1) * jitter;
    const g = c.createGain();
    g.gain.value = vol;
    s.connect(g);
    g.connect(this.out(pos, isUi ? 'ui' : 'sfx', ref, max, shot));
    const ok = this.voice(prio, buf.duration / s.playbackRate.value, () => {
      try {
        s.stop();
      } catch {
        /* schon beendet */
      }
    });
    if (!ok) return;
    s.onended = () => g.disconnect();
    s.start();
  }

  // ---------- Dauergeräusche ----------

  /** Dauergeräusch (Fallwind, Sturm, Motor, Luftschiff, Regen, Natur). level 0 = aus. */
  loop(name: LoopName, level: number, pitch = 1): void {
    const c = this.ctx;
    if (!c) return;
    let L = this.loops.get(name);
    if (!L && level > 0.001) {
      const buf = this.pick(name);
      if (!buf) return;
      const g = c.createGain();
      g.gain.value = 0;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 18000;
      const s = c.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      s.connect(f);
      f.connect(g);
      g.connect(this.sfx);
      // zufälliger Einstieg, damit die Schleife nicht jedes Mal gleich beginnt
      s.start(0, Math.random() * buf.duration);
      L = { gain: g, src: s, filter: f };
      this.loops.set(name, L);
    }
    if (!L) return;
    const t = c.currentTime;
    L.gain.gain.setTargetAtTime(Math.max(0, level), t, 0.15);
    if (name === 'engine') L.src.playbackRate.setTargetAtTime(0.8 + Math.min(1.5, pitch) * 0.7, t, 0.08);
    if (name === 'wind') {
      L.src.playbackRate.setTargetAtTime(0.85 + Math.min(1, pitch) * 0.3, t, 0.2);
      L.filter.frequency.setTargetAtTime(1500 + Math.min(1, pitch) * 9000, t, 0.2);
    }
    if (level <= 0.001) {
      // nach dem Ausblenden stoppen
      const ref = L;
      setTimeout(() => {
        if (ref.gain.gain.value < 0.002 && this.loops.get(name) === ref) {
          try {
            ref.src.stop();
          } catch {
            /* schon beendet */
          }
          ref.gain.disconnect();
          this.loops.delete(name);
        }
      }, 900);
    }
  }

  stopLoops(): void {
    for (const k of [...this.loops.keys()]) this.loop(k, 0);
  }

  // ---------- Musik (gestreamt, nicht komplett im Speicher) ----------

  setMusic(mode: 'menu' | 'game' | 'off'): void {
    const prev = this.musicMode;
    this.musicMode = mode;
    const c = this.ctx;
    if (!c) return;
    if (mode === prev && this.musicEl && !this.musicEl.paused) return;
    // altes Stück ausblenden
    if (this.musicEl && this.musicGain) {
      const el = this.musicEl;
      const src = this.musicSrc;
      const gn = this.musicGain;
      gn.gain.setTargetAtTime(0, c.currentTime, 0.4);
      setTimeout(() => {
        el.pause();
        src?.disconnect();
        gn.disconnect();
      }, 1600);
      this.musicEl = null;
      this.musicSrc = null;
      this.musicGain = null;
    }
    if (mode === 'off') return;
    const el = new Audio();
    el.src = MUSIC[mode];
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    const gn = c.createGain();
    gn.gain.value = 0;
    try {
      const src = c.createMediaElementSource(el);
      src.connect(gn);
      this.musicSrc = src;
    } catch {
      return;
    }
    gn.connect(this.music);
    // im Spiel leiser Hintergrund, im Menü voll
    gn.gain.setTargetAtTime(mode === 'game' ? 0.45 : 1, c.currentTime + 0.05, 0.8);
    this.musicEl = el;
    this.musicGain = gn;
    void el.play().catch(() => undefined);
  }

  get listenerXZ(): [number, number] {
    return [this.lx, this.lz];
  }
}

export const audio = new AudioEngine();
