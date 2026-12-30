// Spielansicht: 3D-Welt, Züge, Führerstand, Kameras, Eingabe, HUD, Ton, Pause, Wiederholung, Ergebnis.
import * as THREE from 'three';
import type { Session, Result } from '../modes/session';
import type { Settings } from '../save/store';
import type { AudioEngine, AudioState } from '../audio/audio';
import { WorldView, type WorldQuality } from '../engine/world';
import { Post } from '../engine/post';
import { TrainsView, poseOf, type TrainPose } from '../engine/trains3d';
import { CameraRig, CAM_NAMES, type CamMode } from '../engine/cameras';
import { Input, ACTION_LABELS, PAD_HELP, type Action } from '../input/input';
import { Hud } from '../ui/hud';
import { KidsDrive } from '../modes/kidsdrive';
import { icon } from '../ui/icons';
import { Map2D } from '../ui/map2d';
import { h, btn, toast, dialog, hhmm } from '../ui/dom';
import { hint, padName } from '../ui/inputhint';
import { lookahead } from '../operations/lookahead';
import type { Train } from '../trains/train';
import { buildCab, type CabModel, type CabState } from '../engine/models/cab';
import { setVehicleNight, type Quality } from '../engine/models/vehicles';
import { helpContent } from '../ui/help';
import { StopSign } from '../engine/stopsign';
import { Interior } from '../engine/interior';
import { Conductor, seatLayout, walkRange, type CarInfo, type Rider } from '../modes/conductor';

export interface GameCtx {
  settings: Settings;
  audio: AudioEngine;
  /** Spielende (Ergebnis oder Abbruch) */
  exit(res: Result | null, again?: boolean): void;
  /** Einstellungen öffnen (Pause) */
  openSettings(onClose: () => void): void;
}

export interface GameOpts {
  title: string;
  mode: 'drive' | 'box' | 'world';
  allowFreeCam: boolean;
  /** Zuschauen: Kameras und beobachteter Zug wechseln automatisch */
  cinema?: boolean;
  /** Kindermodus: vereinfachte Bedienung, meldet am Ende die Sterne */
  kids?: (stars: number) => void;
}

const _off = new THREE.Matrix4();
const CAMS: CamMode[] = ['cab', 'chase', 'front', 'rear', 'passenger', 'trackside', 'free'];

export interface Qual { world: WorldQuality; model: Quality; pixel: number; post: boolean; tex: 256 | 512; auto: boolean }
export function qualityOf(s: Settings): Qual {
  let q = s.quality;
  const auto = q === 'auto';
  if (q === 'auto') {
    const mobile = matchMedia('(pointer: coarse)').matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const mem = nav.deviceMemory, cores = nav.hardwareConcurrency || 4;
    // Handy: mittel ab 8 GB (oder iPhone/iPad, die keinen Wert melden); PC: hoch bei kräftigem Prozessor. Ruckelt es, regelt adaptRes nach.
    q = mobile ? (mem === undefined ? 'mid' : mem >= 8 ? 'mid' : 'low') : cores >= 8 && (mem ?? 8) >= 8 ? 'high' : 'mid';
  }
  if (q === 'low') return { world: { level: 'low', viewDist: 1500, shadows: false }, model: 'low', pixel: 1.25, post: false, tex: 256, auto };
  if (q === 'mid') return { world: { level: 'mid', viewDist: 2400, shadows: true }, model: 'medium', pixel: 1.5, post: true, tex: 512, auto };
  return { world: { level: 'high', viewDist: 3800, shadows: true }, model: 'high', pixel: 2, post: true, tex: 512, auto };
}

export class Game {
  readonly s: Session;
  private ctx: GameCtx;
  private o: GameOpts;
  private canvas: HTMLCanvasElement;
  private root: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private view: WorldView;
  private post: Post | null = null;
  private head: THREE.SpotLight | null = null;
  private tint = new THREE.Color();
  private trains: TrainsView;
  private stopSign: StopSign;
  private rig: CameraRig;
  private input = new Input();
  private hud: Hud | KidsDrive;
  private kids: KidsDrive | null = null;
  private map: Map2D | null = null;
  private mapHost: HTMLElement | null = null;
  private cab: CabModel | null = null;
  private cabFor = '';
  private eye = new THREE.Vector3(5, 3, -0.6);
  private eyeBase = new THREE.Vector3(5, 3, -0.6);
  private raf = 0;
  private last = 0;
  private paused = false;
  private pauseEl: HTMLElement | null = null;
  private lever = 0;
  private manBrake = 0;
  private replay: { poses: TrainPose[][]; i: number; t: number } | null = null;
  private history: TrainPose[][] = [];
  private histT = 0;
  private warp = 1;
  private fpsAcc = 0; private frames = 0; fps = 60;
  private qual: ReturnType<typeof qualityOf>;
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch = 0;
  private hornOn = false;
  private disposed = false;
  private resultShown = false;
  private lastStopIdx = -1;
  private hudVisible = true;
  private frameMin = 0;
  // Schaffner-Modus
  private cond: Conductor | null = null;
  private condOn = false;
  private interior: Interior | null = null;
  private walkTouch = 0;
  private ticketOpen = false;

  constructor(canvas: HTMLCanvasElement, root: HTMLElement, s: Session, ctx: GameCtx, o: GameOpts) {
    this.canvas = canvas; this.root = root; this.s = s; this.ctx = ctx; this.o = o;
    this.qual = qualityOf(ctx.settings);
    this.s.autoDoors = ctx.settings.controls === 'simple';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.qual.post, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.qual.pixel));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = this.qual.world.shadows;
    this.rig = new CameraRig(innerWidth / innerHeight);
    this.view = new WorldView(this.renderer, this.scene, s.world.net, this.qual.world);
    if (this.qual.post) { this.post = new Post(this.renderer, 4, this.qual.world.level === 'high' ? 5 : 4); this.view.direct = false; }
    this.trains = new TrainsView(this.scene, s.world.net, this.qual.model, this.qual.world.shadows);
    this.stopSign = new StopSign(this.scene);
    if (o.kids) {
      this.s.autoDoors = true;
      this.kids = new KidsDrive(root, {
        s, warp: (n) => { this.warp = n; }, horn: (d) => this.blow(d), pause: () => this.setPaused(true),
        camera: () => { const l: CamMode[] = ['hero', 'cab', 'chase', 'trackside', 'passenger']; this.rig.set(l[(l.indexOf(this.rig.mode) + 1) % l.length]); },
        say: (m) => { if (ctx.settings.announcements) ctx.audio.announce(m); }, sound: (k) => ctx.audio.play(k),
        side: () => (s.player ? this.platformSide(s.player) : null), done: (n, max) => this.kidsResult(n, max),
      });
      this.rig.set('hero');
    }
    this.hud = this.kids ?? new Hud(root, this, s, ctx.settings, o.mode);
    if (o.mode === 'box') { this.openMap(true); }
    if (o.mode === 'world' || !s.player) this.rig.set(s.player || o.mode === 'world' ? 'chase' : 'free');
    this.input.on(this.onAction);
    this.bindPointer();
    addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', this.vis);
    this.resize();
    // Startkamera bei freier Welt: über erster Station
    if (!s.player) { const st = s.world.net.def.stations.find((x) => x.platforms.length); if (st) { const p = s.world.net.track(st.platforms[0].track).point(st.platforms[0].s0); this.rig.cam.position.set(p.x + 60, p.y + 40, p.z + 60); this.rig.cam.lookAt(p.x, p.y, p.z); this.rig.set('chase'); this.rig.set('free'); } }
  }

  start() { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); }

  /** Anteil geladener Umgebung (für Ladebildschirm) */
  warmup(steps: number) {
    const t = this.s.player;
    for (let i = 0; i < steps; i++) { this.updateCamera(0.016, t); this.view.update(this.rig.cam, this.env(), 0.016); }
    return this.view.progress();
  }

  dispose() {
    if (this.disposed) return; this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.input.dispose(); this.hud.dispose(); this.map?.dispose(); this.mapHost?.remove(); this.pauseEl?.remove();
    removeEventListener('resize', this.resize);
    document.removeEventListener('visibilitychange', this.vis);
    this.unbindPointer();
    this.cab?.dispose(); this.interior?.dispose(); this.stopSign.dispose(); this.trains.dispose(); this.view.dispose(); this.post?.dispose(); this.head?.dispose();
    this.renderer.dispose();
    this.ctx.audio.update(0.1, silentAudio());
  }

  private resize = () => {
    const w = innerWidth, hh = innerHeight;
    this.renderer.setSize(w, hh, false);
    if (this.post) { const b = this.renderer.getDrawingBufferSize(new THREE.Vector2()); this.post.setSize(Math.max(2, b.x), Math.max(2, b.y)); }
    this.rig.cam.aspect = w / hh; this.rig.applyFov();
  };
  private vis = () => { if (document.hidden && !this.paused) this.setPaused(true); };

  // ------------------------------------------------------------ Hauptschleife
  private loop = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const cap = this.ctx.settings.fpsCap;
    if (cap && now - this.frameMin < 1000 / cap - 2) return;
    this.frameMin = now;
    const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    this.fpsAcc += dt; this.frames++;
    if (this.fpsAcc > 1) { this.fps = Math.round(this.frames / this.fpsAcc); this.fpsAcc = 0; this.frames = 0; if (!this.paused) this.adaptRes(cap); }
    this.input.pollGamepad();
    if (this.input.firstUse) {
      this.input.firstUse = false;
      if (this.o.mode === 'drive' && !this.kids) toast(`Controller erkannt: ${padName(7)} fahren · ${padName(6)} bremsen · ${padName(0)} Sifa · ${padName(1)} Türen · ${padName(5)} Befehlsmenü · ${padName(9)} Pause`, 'info', 7000);
    }
    { const pt = this.s.player; const warn = !!pt && (pt.sifaWarn || !!pt.forcedBrake); if (warn && !this.warnPrev) this.input.rumble(pt!.forcedBrake ? 500 : 220, pt!.forcedBrake ? 1 : 0.5); this.warnPrev = warn; }
    const s = this.s, w = s.world;
    if (!this.paused && !this.replay) {
      this.drive(dt);
      if (this.condOn) this.walkStep(dt);
      w.speedMul = this.warp;
      s.update(dt);
      this.record(dt);
      if (s.finished && !this.resultShown && !this.kids) this.showResult(s.finished);
    }
    if (this.replay) this.stepReplay(dt);
    const t = s.player;
    // Zuschauen: Kamera folgt einem beobachteten Zug (ohne ihn zu steuern)
    const ct = t ?? this.watched(dt);
    this.updateCamera(dt, ct);
    const cabOn = this.rig.mode === 'cab' && !!t;
    if (this.replay) this.trains.syncPoses(this.replay.poses[this.replay.i] ?? [], t?.id ?? null, dt);
    else this.trains.sync(w, this.rig.cam.position, this.qual.world.viewDist, ct?.id ?? null, cabOn && !!t?.consist[0]?.type.cab, this.paused ? 0 : dt * Math.min(2, this.warp));
    this.syncCab(cabOn, t, dt);
    this.syncInterior(t);
    // Innenansichten nach dem Platzieren der Fahrzeuge setzen, sonst hinkt die Kamera einen Takt hinterher (Wackeln)
    if (ct && (this.rig.mode === 'cab' || this.rig.mode === 'passenger' || this.rig.mode === 'walk' || this.rig.mode === 'hero')) this.placeCam(0, ct);
    const plan = t ? w.plans.get(t.id) : undefined;
    this.stopSign.update(w.net, t && !this.kids && plan?.svc && plan.state === 'run' ? w.stopTarget(t, plan) : null);
    this.view.update(this.rig.cam, this.env(), dt);
    if (!this.paused) this.trains.smoke.update(dt, this.view.smokeLight(this.tint), w.weather.wind);
    this.light(ct);
    this.draw();
    this.hud.update(dt);
    if (this.map) this.map.draw();
    this.audio(dt, t);
  };

  private draw() { if (this.post) this.post.render(this.scene, this.rig.cam); else this.renderer.render(this.scene, this.rig.cam); }

  /** Nacht und Tunnel: Fenster, Anzeigen, Scheinwerferkegel des eigenen Zuges */
  private light(t: Train | null) {
    const p = this.rig.cam.position, tun = this.view.inTunnel(p.x, p.y, p.z), n = Math.max(this.view.night, tun ? 0.85 : 0);
    setVehicleNight(n);
    if (n > 0.25 && !this.head) {
      const l = this.head = new THREE.SpotLight(0xfff0d2, 0, 260, 0.3, 0.75, 1.1);
      this.scene.add(l, l.target);
    }
    const l = this.head; if (!l) return;
    const on = n > 0.12 && !!t && t.ctl.lights > 0 && !!this.trains.leadGroup;
    l.intensity = on ? (t!.ctl.lights === 2 ? 190 : 95) * n : 0;
    if (!on) return;
    const m = this.trains.leadMatrix, half = t!.consist[0].type.len / 2 + 0.6;
    const fl = t!.consist[0].flipped ? -1 : 1;
    l.position.set(fl * half, 1.9, 0).applyMatrix4(m); l.target.position.set(fl * (half + 60), 0.2, 0).applyMatrix4(m);
  }

  /** Dynamische Auflösung: bei Ruckeln Pixeldichte senken, bei Reserve langsam zurück (gegen Ruckeln auf Handys) */
  private resScale = 1; private resGood = 0; private slow = 0;
  private adaptRes(cap: number) {
    const target = Math.min(cap || 60, 60);
    const base = Math.min(window.devicePixelRatio || 1, this.qual.pixel);
    let k = this.resScale;
    if (this.fps < target * 0.8) { k = Math.max(0.55, k - 0.12); this.resGood = 0; }
    else if (this.fps >= target * 0.95 && k < 1 && ++this.resGood >= 4) { k = Math.min(1, k + 0.08); this.resGood = 0; }
    // Automatik: hilft weniger Auflösung nicht, Schatten und Nachbearbeitung abschalten
    if (this.qual.auto && k <= 0.6 && this.fps < target * 0.6 && ++this.slow === 3) {
      if (this.post) { this.post.dispose(); this.post = null; this.view.direct = true; }
      this.qual = { ...this.qual, world: { ...this.qual.world, shadows: false, viewDist: Math.min(1800, this.qual.world.viewDist) } };
      this.view.setQuality(this.qual.world); k = 0.8;
    }
    if (k !== this.resScale) { this.resScale = k; this.renderer.setPixelRatio(Math.max(0.5, base * k)); this.resize(); }
  }

  private env() {
    const w = this.s.world;
    return {
      timeOfDay: ((w.time % 86400) + 86400) % 86400,
      weather: w.weather.kind, season: w.weather.season,
      signalAspect: (id: string) => w.il.signalState.get(id)?.aspect ?? 'stop',
      crossingClosed: (id: string) => w.crossings.get(id)?.closed ?? 0,
      signalInfo: (id: string) => w.il.signalState.get(id),
      doors: this.trains.doors,
      lightning: w.weather.kind === 'storm' && Math.random() < 0.002,
    };
  }

  // ------------------------------------------------------------ Zuschauen: Zug folgen, Kinomodus
  private watchId: string | null = null;
  private cineT = 0;
  private readonly watchCams: CamMode[] = ['chase', 'front', 'trackside', 'rear', 'passenger'];
  /** Beobachteter Zug im Zuschauen-Modus (null = freie Kamera) */
  private watched(dt: number): Train | null {
    if (this.o.mode !== 'world' || this.rig.mode === 'free' && !this.o.cinema) return null;
    const w = this.s.world;
    let tr = this.watchId ? w.trains.get(this.watchId) ?? null : null;
    if (!tr) { tr = this.pickWatch(0); this.watchId = tr?.id ?? null; }
    if (this.o.cinema && !this.paused) {
      this.cineT += dt;
      if (this.cineT > 14) {
        this.cineT = 0;
        const i = this.watchCams.indexOf(this.rig.mode);
        const next = this.watchCams[(i + 1) % this.watchCams.length];
        if (next === 'chase') { const n = this.pickWatch(1); if (n) { this.watchId = n.id; tr = n; } }
        this.rig.set(next);
      }
    }
    return tr;
  }
  /** Nächster fahrender Zug in der Liste (step 0 = aktueller/erster) */
  private pickWatch(step: number): Train | null {
    const list = [...this.s.world.trains.values()];
    if (!list.length) return null;
    const moving = list.filter((x) => Math.abs(x.v) > 1);
    const pool = moving.length ? moving : list;
    const i = Math.max(0, pool.findIndex((x) => x.id === this.watchId));
    return pool[(i + step) % pool.length];
  }
  /** Zuschauen: zum nächsten Zug wechseln (R / RB / Knopf) */
  watchNext() {
    if (this.o.mode !== 'world') return;
    const n = this.pickWatch(1); if (!n) { toast('Gerade fährt kein Zug.'); return; }
    this.watchId = n.id; this.cineT = 0;
    if (this.rig.mode === 'free') this.rig.set('chase');
    const name = (n as unknown as { meta?: { name?: string } }).meta?.name;
    toast(`Folge Zug ${name ?? n.id}`);
  }
  get isWorld() { return this.o.mode === 'world'; }

  private updateCamera(dt: number, t: Train | null) {
    if (this.input.axis.active && (this.input.axis.lookX || this.input.axis.lookY)) this.rig.look(this.input.axis.lookX * 12, this.input.axis.lookY * 9);
    this.placeCam(dt, t);
  }
  private placeCam(dt: number, t: Train | null) {
    const lead = t && this.trains.leadGroup ? this.trains.leadMatrix : null;
    this.rig.update(dt, this.s.world.net, t, lead, this.eye, (i) => (t ? this.trains.vehicleGroup(t.id, i) : null), (x, z) => this.view.heightAt(x, z));
  }

  /** Führerstand im führenden Fahrzeug */
  private syncCab(on: boolean, t: Train | null, dt: number) {
    const lead = t?.consist[0];
    const layout = lead?.type.cab;
    const key = on && t && layout ? `${t.id}|${lead!.uid}|${layout}` : '';
    if (key !== this.cabFor) {
      this.cab?.group.removeFromParent(); this.cab?.dispose(); this.cab = null; this.cabFor = key;
      if (key && layout) {
        this.cab = buildCab(layout, this.qual.model);
        // Führerstand sitzt an der Vorderkante des Fahrzeugs (x = len/2); eye ist im Führerstandssystem
        const half = lead!.type.len / 2;
        this.eyeBase.copy(this.cab.eye).add(new THREE.Vector3(half, 0, 0));
      }
    }
    // Hochformat: Blick etwas weiter vorn und höher, damit das Pult nicht die halbe Sicht verdeckt
    if (this.cab) { this.eye.copy(this.eyeBase); if (innerHeight > innerWidth) { this.eye.x += 0.55; this.eye.y += 0.22; } }
    // Führerstand nicht an die (im Führerstand ausgeblendete) Fahrzeuggruppe hängen, sondern deren Matrix übernehmen
    if (this.cab && t && this.trains.leadGroup) {
      const cg = this.cab.group;
      if (cg.parent !== this.scene) { this.scene.add(cg); cg.matrixAutoUpdate = false; }
      cg.matrix.copy(this.trains.leadMatrix).multiply(_off.makeTranslation(t.consist[0].type.len / 2, 0, 0));
      cg.matrixWorldNeedsUpdate = true;
    }
    if (this.cab && t) this.cab.update(cabState(t, this.s), dt);
  }

  // ------------------------------------------------------------ Fahren
  /** AFB: hält das erlaubte Tempo und bremst für Signale und Langsamfahrten; Bahnhofshalte bremst der Mensch */
  afbOn = false; private afbCap = 0;
  setAfb(on: boolean, msg = true) {
    const t = this.s.player; if (!t || on === this.afbOn) return;
    if (on) {
      if (t.ctl.reverser !== 1 && Math.abs(t.v) > 0.5) { toast('AFB geht nur bei Vorwärtsfahrt.', 'warn'); return; }
      const plan = this.s.world.plans.get(t.id);
      if (Math.abs(t.v) < 0.1 && (t.doorsOpen || plan?.state === 'dwell')) { toast('AFB erst nach der Abfahrt einschalten.', 'warn'); return; }
      this.afbCap = 999; this.manBrake = 0;
      if (msg) toast('AFB ein: hält das erlaubte Tempo. Für den Bahnhof bremst du selbst.', 'info', 4000);
    } else { const c = t.ctl; this.lever = c.brake > 0.05 ? 0 : Math.round(c.throttle * 8) / 8; if (msg) toast('AFB aus'); }
    this.afbOn = on;
  }
  private drive(dt: number) {
    const t = this.s.player; if (!t || t.ai) return;
    if (this.kids) { this.kids.drive(dt, this.warp, this.input.axis.active ? this.input.axis.lever : 0); t.ctl.horn = this.hornOn; return; }
    const c = t.ctl, held = this.input.held;
    const expert = this.s.world.assist === 'expert';
    void expert;
    const rate = 0.6 * dt;
    // Fahr-/Bremshebel: Tasten/Steuerkreuz rasten in Stufen (⅛), halten = weitere Stufen; RT/LT/Stick stellen stufenlos,
    // je fester gedrückt, desto schneller. Bei 0 bleibt der Hebel kurz stehen (Raste), damit man nicht versehentlich umschaltet.
    const dir = held.has('throttleUp') ? 1 : held.has('throttleDown') ? -1 : 0;
    if (dir !== this.stepDir) { this.stepDir = dir; this.stepT = 0; if (dir) this.stepLever(dir); }
    else if (dir) { this.stepT += dt; if (this.stepT > 0.35) { this.stepT -= 0.2; this.stepLever(dir); } }
    if (this.afbOn) {
      if (dir || Math.abs(this.input.axis.active ? this.input.axis.lever : 0) > 0.2 || held.has('brakeUp') || c.emergency || t.forcedBrake) this.setAfb(false);
      else { this.s.world.autopilot(t, dt * this.warp, this.afbCap, false); c.horn = this.hornOn; this.lever = c.brake > 0.02 ? -c.brake : c.throttle; this.announceStop(t); return; }
    }
    if (this.detentT > 0) this.detentT -= dt;
    const r = this.input.axis.active ? this.input.axis.lever : 0;
    // Experte (getrennte Bremse): LT bei Hebel 0 legt die Führerbremse an, RT löst sie zuerst
    const minL = this.s.world.assist === 'expert' && this.ctx.settings.controls !== 'simple' ? 0 : -1;
    if (minL === 0 && Math.abs(r) > 0.06 && (r < 0 ? this.lever <= 0 : this.manBrake > 0)) {
      this.manBrake = Math.max(0, Math.min(1, this.manBrake - r * Math.abs(r) * 1.1 * dt));
    } else if (Math.abs(r) > 0.06 && this.detentT <= 0) {
      const old = this.lever; let nv = old + r * Math.abs(r) * 1.1 * dt;
      if ((old > 0 && nv < 0) || (old < 0 && nv > 0)) { nv = 0; this.detentT = 0.45; this.input.rumble(60, 0.25); }
      this.setLever(nv);
    }
    if (held.has('brakeUp')) this.manBrake = Math.min(1, this.manBrake + rate);
    if (held.has('brakeDown')) this.manBrake = Math.max(0, this.manBrake - rate);
    const hold = this.ctx.settings.controls === 'simple' ? this.simpleAssist(t, dt) : false;
    const L = hold ? Math.min(0, this.lever) : this.lever;
    let thr = Math.max(0, L);
    if (t.traction === 'diesel' && t.consist[0].type.body !== 'dmu') thr = Math.round(thr * 8) / 8; // Fahrstufen
    c.throttle = thr;
    c.brake = Math.max(this.manBrake, L < 0 ? -L : 0);
    c.dyn = L < 0 ? -L : 0;
    c.horn = this.hornOn;
    c.sand = held.has('sand');
    if (held.has('cutoffUp')) c.cutoff = Math.min(0.8, c.cutoff + dt * 0.3);
    if (held.has('cutoffDown')) c.cutoff = Math.max(-0.8, c.cutoff - dt * 0.3);
    if (t.traction === 'steam' && this.s.world.assist === 'easy') c.cutoff = c.reverser * Math.max(0.25, 0.75 - Math.abs(t.kmh) / 150);
    this.announceStop(t);
  }

  private announceStop(t: Train) {
    // Haltestellenansage
    const plan = this.s.world.plans.get(t.id);
    if (plan?.svc && plan.state === 'run' && plan.stopIdx !== this.lastStopIdx) {
      this.lastStopIdx = plan.stopIdx;
      const st = plan.svc.stops[plan.stopIdx];
      const name = st ? this.s.world.stations.get(st.st)?.name : null;
      if (name && this.ctx.settings.announcements && plan.stopIdx > 0) setTimeout(() => this.ctx.audio.announce(`Nächster Halt: ${name}`), 4000);
    }
  }

  /** Einfache Bedienung: Richtung, Bremse lösen, Stromabnehmer/Motor und Türen übernimmt das Spiel */
  private stillT = 0;
  private doorStop = '';
  private holdMsg = -1;
  /** gibt true zurück, solange der Zug noch nicht abfahren darf (Halt bis zur Abfahrtszeit) */
  private simpleAssist(t: Train, dt: number): boolean {
    const c = t.ctl, still = Math.abs(t.v) < 0.1;
    const plan = this.s.world.plans.get(t.id);
    const hold = still && plan?.state === 'dwell';
    // nach einer Schnellbremsung im Stillstand automatisch lösen
    if (still && c.emergency && this.stillT > 3) { c.emergency = false; toast('Schnellbremsung gelöst – weiterfahren'); }
    if (hold && this.lever > 0.02 && this.holdMsg !== plan!.stopIdx) {
      this.holdMsg = plan!.stopIdx;
      toast(`Noch nicht abfahren – Abfahrt ${hhmm(plan!.dwellUntil)}. Der Zug fährt los, sobald es so weit ist.`, 'warn', 5000);
    }
    this.manBrake = 0;
    if (t.traction === 'electric') { c.panto = true; c.mainSwitch = true; }
    if (t.traction === 'diesel') c.engine = true;
    c.parking = false;
    // Wachsam/Sifa quittiert das Spiel selbst
    if (this.s.world.pzb.need > 0) this.s.world.pzbAck();
    if (t.sifaWarn) t.sifaAck();
    if (this.lever > 0.02 && still && c.reverser === 0) c.reverser = 1;
    this.stillT = still ? this.stillT + dt : 0;
    const where = `${t.head.t}:${Math.round(t.head.s / 50)}`;
    if (this.lever > 0.02 && !hold) {
      // Losfahren: Türen zu
      if (c.openL || c.openR || c.releaseL || c.releaseR) { c.openL = c.openR = c.releaseL = c.releaseR = false; this.ctx.audio.play('door_beep'); toast('Türen schließen – gleich geht es los'); }
    } else if (t.hasDoors && this.stillT > 1.2 && this.doorStop !== where) {
      const side = this.platformSide(t);
      if (side) { this.doorStop = where; c.releaseL = c.openL = side === 'L'; c.releaseR = c.openR = side === 'R'; this.ctx.audio.play('door_open'); toast(`Türen ${side === 'L' ? 'links' : 'rechts'} offen${plan?.state === 'dwell' ? ` – Abfahrt ${hhmm(plan.dwellUntil)}` : ' – zum Weiterfahren Hebel nach oben'}`); }
    }
    if (!still) this.doorStop = this.doorStop && this.stillT === 0 && Math.abs(t.v) > 3 ? '' : this.doorStop;
    return hold;
  }

  private stepDir = 0; private stepT = 0; private detentT = 0;
  private stepLever(d: number) {
    const n = 1 / 8, old = this.lever;
    let nv = (Math.round(old / n) + d) * n;
    if (Math.abs(nv) < 1e-6) nv = 0;
    this.setLever(nv);
    if (this.lever !== old) { this.ctx.audio.play('ui_click'); if (this.lever === 0) this.input.rumble(50, 0.2); }
  }
  /** Stufenanzeige des Hebels: F1–F8, B1–B8, 0 */
  leverLabel() { const k = Math.round(this.lever * 8); return k > 0 ? `F${k}` : k < 0 ? `B${-k}` : '0'; }
  setLever(v: number) { if (this.afbOn) this.setAfb(false); this.lever = Math.max(this.s.world.assist === 'expert' && this.ctx.settings.controls !== 'simple' ? 0 : -1, Math.min(1, v)); }
  getLever() { return this.lever; }
  setBrake(v: number) { this.manBrake = Math.max(0, Math.min(1, v)); }
  getBrake() { return this.manBrake; }
  get warpFactor() { return this.warp; }
  get camMode() { return this.rig.mode; }
  get isPaused() { return this.paused; }

  private blow(down: boolean) {
    const t = this.s.player, st = t?.traction === 'steam'; if (down === this.hornOn) return;
    this.hornOn = down; if (t) this.ctx.audio.play(down ? (st ? 'whistle_start' : 'horn_start') : (st ? 'whistle_stop' : 'horn_stop'));
  }

  onAction = (a: Action, down: boolean) => {
    const s = this.s, t = s.player, w = s.world, au = this.ctx.audio;
    if (this.kids && !this.paused && this.kids.action(a, down)) return;
    if (a === 'horn') { this.blow(down); return; }
    if (a === 'camera' && this.kids && down) { this.kids.camera(); return; }
    if (!down) return;
    const say = (m: string, sev: 'info' | 'warn' | 'error' = 'info') => { if (m) toast(m, sev); };
    switch (a) {
      case 'pause': if (this.cmdEl) { this.toggleCommandMenu(); return; } this.setPaused(!this.paused); return;
      case 'menu': this.toggleCommandMenu(); return;
      case 'help': this.showHelp(); return;
      case 'map': this.openMap(!this.map); return;
      case 'hud': this.hudVisible = !this.hudVisible; this.hud.setVisible(this.hudVisible); return;
      case 'screenshot': this.screenshot(); return;
      case 'replay': this.toggleReplay(); return;
      case 'timewarp': { const opts = this.o.mode === 'drive' ? [1, 2, 4] : [1, 2, 4, 8, 16]; this.warp = opts[(opts.indexOf(this.warp) + 1) % opts.length]; say(`Zeitraffer ×${this.warp}`); return; }
      case 'conductor': this.setConductor(!this.condOn); return;
      case 'ticket': this.checkTicket(); return;
      case 'reverser': case 'reverserBack': if (this.o.mode === 'world') { this.watchNext(); return; } break;
      case 'camera': if (this.o.mode === 'world' && !this.s.player) { const list: CamMode[] = [...this.watchCams, 'free']; this.cineT = 0; this.setCam(list[(list.indexOf(this.rig.mode) + 1) % list.length]); return; } { const list = (this.condOn ? ['walk' as CamMode, ...CAMS] : CAMS).filter((m) => m !== 'free' || this.o.allowFreeCam); this.setCam(list[(list.indexOf(this.rig.mode) + 1) % list.length]); return; }
      case 'cam1': case 'cam2': case 'cam3': case 'cam4': case 'cam5': case 'cam6': case 'cam7': { const m = CAMS[Number(a.slice(3)) - 1]; if (m !== 'free' || this.o.allowFreeCam) this.setCam(m); else say('Freie Kamera nur im Fotomodus/Editor und in der freien Welt.', 'warn'); return; }
    }
    if (this.paused || !t || t.ai) return;
    const c = t.ctl;
    switch (a) {
      case 'emergency':
        this.input.rumble(450, 1);
        if (!c.emergency) { c.emergency = true; this.lever = -1; au.play('emergency'); say('Schnellbremsung!', 'warn'); }
        else if (Math.abs(t.v) < 0.1) { c.emergency = false; if (t.forcedBrake && !t.forcedBrake.includes('SPAD')) t.forcedBrake = null; au.play('brake_release'); say('Schnellbremsung gelöst'); }
        else say('Schnellbremsung lässt sich erst im Stillstand lösen.', 'warn');
        break;
      case 'reverser': case 'reverserBack': {
        if (Math.abs(t.v) > 0.3) { say('Richtungswender nur im Stillstand.', 'warn'); break; }
        c.reverser = (a === 'reverser' ? Math.min(1, c.reverser + 1) : Math.max(-1, c.reverser - 1)) as -1 | 0 | 1;
        if (t.traction === 'steam') c.cutoff = c.reverser * 0.6;
        say(`Richtungswender: ${c.reverser === 1 ? 'vorwärts' : c.reverser === -1 ? 'rückwärts' : 'neutral'}`); au.play('ui_click');
        break;
      }
      case 'doors': {
        if (!t.hasDoors) { say('Dieser Zug hat keine Fahrgasttüren.'); break; }
        if (Math.abs(t.v) > 0.1) { say('Türen erst im Stillstand freigeben.', 'warn'); break; }
        const side = this.platformSide(t);
        if (!side) { say('Kein Bahnsteig neben dem Zug – Türen bleiben zu.', 'warn'); break; }
        c.releaseL = side === 'L'; c.releaseR = side === 'R'; c.openL = side === 'L'; c.openR = side === 'R';
        au.play('door_open'); say(`Türen ${side === 'L' ? 'links' : 'rechts'} freigegeben`);
        break;
      }
      case 'doorsToggle': this.onAction(c.openL || c.openR || c.releaseL || c.releaseR ? 'doorsClose' : 'doors', true); break;
      case 'doorsClose': c.openL = c.openR = false; c.releaseL = c.releaseR = false; au.play('door_beep'); say('Türen schließen'); break;
      case 'afb': this.setAfb(!this.afbOn); break;
      case 'panto': c.panto = !c.panto; au.play('panto_up'); say(c.panto ? 'Stromabnehmer heben' : 'Stromabnehmer senken'); break;
      case 'mainSwitch':
        if (t.traction === 'diesel') { c.engine = !c.engine; au.play(c.engine ? 'engine_start' : 'engine_stop'); say(c.engine ? 'Motor starten' : 'Motor aus'); }
        else { c.mainSwitch = !c.mainSwitch; au.play('main_switch'); say(c.mainSwitch ? 'Hauptschalter ein' : 'Hauptschalter aus'); }
        break;
      case 'lights': c.lights = ((c.lights + 1) % 3) as 0 | 1 | 2; say(['Licht aus', 'Spitzenlicht', 'Fernlicht'][c.lights]); break;
      case 'pzb': if (t.sifaWarn) t.sifaAck(); w.pzbAck(); au.play('ui_click'); break;
      case 'zs1': say(s.requestZs1()); break;
      case 'isolate': say(s.isolateDoor()); break;
      case 'couple': say(s.toggleCouple()); break;
      case 'uncouple': this.askUncouple(); break;
      case 'load': say(s.cargo('load')); au.play('load'); break;
      case 'unload': say(s.cargo('unload')); au.play('load'); break;
      case 'cabChange':
        if (Math.abs(t.v) > 0.1) { say('Führerstandswechsel nur im Stillstand.', 'warn'); break; }
        if (!t.consist[t.consist.length - 1].type.cab) { say('Am anderen Zugende gibt es keinen Führerstand – Rückwärtsfahrt mit Richtungswender (⇧R).', 'warn'); break; }
        t.flip(w.net); w.refreshOccupancy(); { const pl = w.plans.get(t.id); if (pl) { pl.path = []; if (pl.svc || pl.dest) w.planNext(t); } }
        say('Führerstand gewechselt.');
        break;
      case 'injector': c.injector = !c.injector; au.play('injector'); break;
      case 'firing': c.firing = c.firing > 0.6 ? 0.3 : 0.9; say(c.firing > 0.6 ? 'Kräftig feuern' : 'Feuer klein halten'); break;
      case 'wipers': c.wipers = !c.wipers; break;
      case 'cabLight': c.cabLight = !c.cabLight; break;
      case 'parking': c.parking = !c.parking; say(c.parking ? 'Feststellbremse angelegt' : 'Feststellbremse gelöst'); break;
      case 'shunt': { const pl = w.plans.get(t.id); if (pl) { pl.shunt = !pl.shunt; say(pl.shunt ? 'Rangierfahrt: höchstens 25 km/h, Rangiersignale gelten' : 'Zugfahrt'); } break; }
    }
  };

  // ------------------------------------------------------------ Befehlsmenü: alle Funktionen per Controller, Touch und Maus
  private cmdEl: HTMLElement | null = null;
  private warnPrev = false;
  toggleCommandMenu() {
    if (this.cmdEl) { this.cmdEl.remove(); this.cmdEl = null; return; }
    const t = this.s.player, tr = t?.traction;
    const drive = !!t && !t.ai;
    const L = (a: Action) => ACTION_LABELS[a] ?? a;
    const groups: [string, (Action | false)[]][] = [
      ['Fahrzeug', drive ? ['afb', 'reverser', 'reverserBack', tr === 'electric' && 'panto', 'mainSwitch', 'lights', 'cabLight', 'wipers', 'parking', 'sand', 'cabChange', 'emergency', tr === 'steam' && 'injector', tr === 'steam' && 'firing'] : []],
      ['Betrieb', drive ? ['doorsToggle', 'pzb', 'isolate', 'zs1', 'shunt', 'couple', 'uncouple', 'load', 'unload', this.canConduct() && 'conductor', this.condOn && 'ticket'] : []],
      ['Ansicht', ['camera', 'cam1', 'cam2', 'cam3', 'cam4', 'cam5', 'cam6', 'map', 'timewarp', 'hud', 'replay', 'screenshot', 'help']],
    ];
    const CAMN: Partial<Record<Action, string>> = { cam1: 'Führerstand', cam2: 'Verfolger', cam3: 'Front', cam4: 'Heck', cam5: 'Fahrgast', cam6: 'Streckenrand' };
    const run = (a: Action) => {
      this.toggleCommandMenu();
      this.onAction(a, true);
      setTimeout(() => this.onAction(a, false), a === 'horn' || a === 'sand' ? 700 : 30);
    };
    const el = h('div', { class: 'overlay cmdmenu' }, h('div', { class: 'panel', style: 'max-width:min(760px,94vw)' },
      h('h2', null, 'Befehlsmenü'),
      h('p', { class: 'small muted' }, `Alle Funktionen des Zuges. Controller: Steuerkreuz wählt, ${padName(0)} führt aus, ${padName(1)} oder ${padName(5)} schließt.`),
      ...groups.filter(([, l]) => l.some(Boolean)).map(([title, list]) => h('div', null,
        h('h3', null, title),
        h('div', { class: 'cmdgrid' }, ...(list.filter(Boolean) as Action[]).map((a) => btn([CAMN[a] ? `Kamera: ${CAMN[a]}` : L(a), hint(a)], () => run(a), 'btn small'))))),
      h('div', { class: 'row end', style: 'margin-top:10px' }, btn('Schließen', () => this.toggleCommandMenu(), 'btn', { 'data-back': '' }))));
    this.root.appendChild(el);
    this.cmdEl = el;
  }
  /** Controller-Belegung für die Hilfe */
  static padHelp() { return PAD_HELP; }

  private platformSide(t: Train): 'L' | 'R' | null {
    const w = this.s.world;
    for (const sp of w.spans.get(t.id) ?? []) for (const x of w.platformsOn.get(sp.t) ?? []) {
      if (sp.s1 > x.p.s0 && sp.s0 < x.p.s1) {
        const st = t.trail.find((q) => q.t === sp.t); const d = st?.d ?? 1;
        return d > 0 ? x.p.side : x.p.side === 'L' ? 'R' : 'L';
      }
    }
    return null;
  }

  private async askUncouple() {
    const t = this.s.player; if (!t) return;
    if (t.consist.length < 2) { toast('Nichts zum Entkuppeln.'); return; }
    const opts = t.consist.slice(0, -1).map((v, i) => `Hinter ${i + 1}: ${v.type.name.split('–')[0].trim()}`).slice(0, 6);
    const i = await dialog('Entkuppeln', 'Hinter welchem Fahrzeug trennen? (von vorn gezählt)', [...opts, 'Abbrechen']);
    if (i < opts.length) { toast(this.s.uncouple(i)); this.ctx.audio.play('uncouple'); }
  }

  setCam(m: CamMode) { this.rig.set(m); toast(`Kamera: ${CAM_NAMES[m]}`); }

  // ------------------------------------------------------------ Zeiger (Umsehen, Zoom)
  private bindPointer() {
    this.canvas.addEventListener('pointerdown', this.pd);
    this.canvas.addEventListener('pointermove', this.pm);
    this.canvas.addEventListener('pointerup', this.pu);
    this.canvas.addEventListener('pointercancel', this.pu);
    this.canvas.addEventListener('wheel', this.wh, { passive: false });
    this.canvas.addEventListener('dblclick', this.dbl);
    addEventListener('keydown', this.freeKeys); addEventListener('keyup', this.freeKeys);
  }
  private unbindPointer() {
    this.canvas.removeEventListener('pointerdown', this.pd); this.canvas.removeEventListener('pointermove', this.pm);
    this.canvas.removeEventListener('pointerup', this.pu); this.canvas.removeEventListener('pointercancel', this.pu);
    this.canvas.removeEventListener('wheel', this.wh); this.canvas.removeEventListener('dblclick', this.dbl);
    removeEventListener('keydown', this.freeKeys); removeEventListener('keyup', this.freeKeys);
  }
  private pd = (e: PointerEvent) => {
    this.canvas.setPointerCapture?.(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) { const [a, b] = [...this.pointers.values()]; this.pinch = Math.hypot(a.x - b.x, a.y - b.y); }
    if (this.pointers.size === 1 && this.rig.mode === 'cab' && this.cab) this.cabClick(e);
  };
  private pm = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId); if (!p) return;
    if (this.pointers.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...this.pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.pinch) this.rig.zoom(this.pinch / d); this.pinch = d; return;
    }
    const inv = this.ctx.settings.invertLook ? -1 : 1;
    this.rig.look(e.clientX - p.x, (e.clientY - p.y) * inv);
    p.x = e.clientX; p.y = e.clientY;
  };
  private pu = (e: PointerEvent) => { this.pointers.delete(e.pointerId); };
  private wh = (e: WheelEvent) => { e.preventDefault(); this.rig.zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); };
  private dbl = () => this.rig.resetLook();
  private freeKeys = (e: KeyboardEvent) => {
    if (this.rig.mode !== 'free') return;
    const d = e.type === 'keydown' ? 1 : 0;
    const m = this.rig.move;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') m.f = d; if (e.code === 'KeyS' || e.code === 'ArrowDown') m.f = -d;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') m.r = d; if (e.code === 'KeyA' || e.code === 'ArrowLeft') m.r = -d;
    if (e.code === 'KeyE') m.u = d; if (e.code === 'KeyQ') m.u = -d; if (e.code === 'ShiftLeft') m.u = d ? 2 : 0;
  };

  /** Klick auf ein Bedienelement im Führerstand */
  private cabClick(e: PointerEvent) {
    if (!this.cab) return;
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.rig.cam);
    const hits = ray.intersectObjects(this.cab.controls.map((c) => c.obj), true);
    if (!hits.length || hits[0].distance > 3) return;
    let o: THREE.Object3D | null = hits[0].object;
    while (o && !o.userData.ctl) o = o.parent;
    const id = o?.userData.ctl as string | undefined;
    if (!id) return;
    const map: Record<string, Action> = { horn: 'horn', doorsL: 'doors', doorsR: 'doors', doorsClose: 'doorsClose', panto: 'panto', mainSwitch: 'mainSwitch', engine: 'mainSwitch', lights: 'lights', sand: 'sand', pzbAck: 'pzb', sifa: 'pzb', wipers: 'wipers', reverser: 'reverser', emergency: 'emergency', cabLight: 'cabLight', injector: 'injector', parking: 'parking', firing: 'firing' };
    if (id === 'throttle' || id === 'combined') { this.setLever(this.lever >= 0.95 ? (id === 'combined' ? -0.5 : 0) : this.lever < 0 ? 0 : this.lever + 0.25); toast(`Fahrhebel ${Math.round(this.lever * 100)} %`); return; }
    if (id === 'brake' || id === 'dyn') { this.manBrake = this.manBrake >= 0.95 ? 0 : this.manBrake + 0.25; toast(`Bremse ${Math.round(this.manBrake * 100)} %`); return; }
    if (id === 'cutoff') { const t = this.s.player; if (t) { t.ctl.cutoff = t.ctl.cutoff >= 0.7 ? -0.6 : Math.round((t.ctl.cutoff + 0.2) * 10) / 10; toast(`Steuerung ${Math.round(t.ctl.cutoff * 100)} %`); } return; }
    const a = map[id];
    if (a) { this.onAction(a, true); if (a === 'horn' || a === 'sand') setTimeout(() => this.onAction(a, false), 600); }
  }

  // ------------------------------------------------------------ Schaffner-Modus
  /** Personenzug nach Fahrplan mit Sitzwagen? */
  canConduct(): boolean {
    const t = this.s.player;
    return this.o.mode === 'drive' && !!t && !!this.s.world.plans.get(t.id)?.svc && t.consist.some((v) => (v.type.seats ?? 0) > 0);
  }
  get conductorOn() { return this.condOn; }

  setConductor(on: boolean) {
    const t = this.s.player; if (!t || on === this.condOn) return;
    if (on && !this.canConduct()) { toast('Schaffner-Modus gibt es nur in Personenzügen nach Fahrplan.', 'warn'); return; }
    this.condOn = on; this.lever = 0; this.manBrake = 0; this.walkTouch = 0;
    if (on) {
      t.ai = true; t.ctl.emergency = false;
      const cars = this.condCars(t);
      if (!this.cond || this.cond.cars.map((c) => c.idx).join() !== cars.map((c) => c.idx).join()) {
        const plan = this.s.world.plans.get(t.id)!;
        const stops = plan.svc!.stops.map((x) => ({ name: this.s.world.stations.get(x.st)?.name ?? x.st, pass: !!x.pass }));
        this.cond = new Conductor(cars, stops, new Date(), (t.id.length * 7919 + Math.floor(this.s.world.time)) | 0);
        this.cond.fill(Math.max(0, plan.stopIdx - 1), this.occupancy(t));
        this.s.conductor = this.cond.stats;
      }
      const c0 = this.cond.cars[0], [a, b] = walkRange(c0.len, c0.cab);
      this.rig.set('walk'); this.rig.walk.car = c0.idx; this.rig.walk.x = (a + b) / 2;
      this.rig.yaw = t.consist[c0.idx]?.flipped ? 0 : Math.PI; // Blick in den Zug hinein (zum Zugende)
      toast('Schaffner-Modus: Der Zug fährt und hält von selbst. Geh mit ▲ ▼ (W/S) durch den Zug, zum Umsehen ziehen. Am Fahrgast „Fahrkarte prüfen“ (Enter).', 'info', 7000);
    } else {
      t.ai = false;
      this.interior?.group.removeFromParent();
      this.rig.set('cab');
      toast('Du fährst wieder selbst: Hebel nach oben = fahren, nach unten = bremsen.', 'info', 5000);
    }
    this.hud.setConductor(on);
  }

  /** Gehen per Touch-Knopf: 1 vor, −1 zurück, 0 stehen */
  setWalk(d: number) { this.walkTouch = d; }
  turnAround() { this.rig.yaw += Math.PI; this.rig.pitch = -0.15; }

  private occupancy(t: Train) { return t.seats ? this.s.pax.onboard / t.seats : 0.4; }

  private condCars(t: Train): CarInfo[] {
    const out: CarInfo[] = [];
    t.consist.forEach((v, i) => { if ((v.type.seats ?? 0) > 0) out.push({ idx: i, len: v.type.len, cab: !!v.type.cab, first: v.type.id === 'coach1', seats: seatLayout(v.type.len, !!v.type.cab) }); });
    return out;
  }

  /** Lage im Zug für die Anzeige */
  condInfo() {
    const c = this.cond; if (!c || !this.condOn) return null;
    const w = this.rig.walk, k = c.cars.findIndex((x) => x.idx === w.car), car = c.cars[k];
    return { carNo: k + 1, cars: c.cars.length, first: !!car?.first, near: this.rig.mode === 'walk' && !!c.near(w.car, w.x), left: c.left(), stats: c.stats, today: c.today };
  }

  private walkStep(dt: number) {
    const t = this.s.player, c = this.cond; if (!t || !c) return;
    const plan = this.s.world.plans.get(t.id);
    // Halt erreicht: Fahrgäste steigen aus und ein
    if (plan?.state === 'dwell') c.arrive(plan.stopIdx - 1, this.occupancy(t));
    if (this.rig.mode !== 'walk' || this.ticketOpen) return;
    const held = this.input.held;
    const dir = (held.has('throttleUp') ? 1 : 0) - (held.has('throttleDown') ? 1 : 0) || this.walkTouch;
    if (!dir) return;
    const w = this.rig.walk;
    const car = c.cars.find((x) => x.idx === w.car) ?? c.cars[0];
    // in Blickrichtung gehen (vor/zurück entlang des Gangs)
    w.x += dir * (Math.cos(this.rig.yaw) >= 0 ? 1 : -1) * 2.2 * dt;
    const [a, b] = walkRange(car.len, car.cab);
    if (w.x >= a && w.x <= b) return;
    const out = w.x > b ? 1 : -1;
    const fl = t.consist[car.idx]?.flipped ?? false;
    const towardFront = out * (fl ? -1 : 1) > 0;
    const nx = c.cars.find((x) => x.idx === car.idx + (towardFront ? -1 : 1));
    if (!nx) { w.x = Math.max(a, Math.min(b, w.x)); return; }
    const fj = t.consist[nx.idx]?.flipped ?? false, sF = fj ? -1 : 1;
    const [na, nb] = walkRange(nx.len, nx.cab);
    w.x = (towardFront ? -sF : sF) > 0 ? nb - 0.05 : na + 0.05;
    if (fj !== fl) this.rig.yaw += Math.PI; // Wagen steht andersherum
    w.car = nx.idx;
    const k = c.cars.indexOf(nx) + 1;
    toast(`Wagen ${k} von ${c.cars.length}${nx.first ? ' · 1. Klasse' : ''}`, 'info', 1800);
  }

  private syncInterior(t: Train | null) {
    const c = this.cond;
    if (!this.condOn || !c || !t) { if (this.interior?.group.parent) this.interior.group.removeFromParent(); return; }
    const w = this.rig.walk, g = this.trains.vehicleGroup(t.id, w.car);
    const car = c.cars.find((x) => x.idx === w.car);
    if (!g || !car) return;
    this.interior ??= new Interior();
    const key = `${w.car}|${c.version}`;
    if (this.interior.key !== key) { this.interior.build(car, c.riders); this.interior.key = key; }
    if (this.interior.group.parent !== g) g.add(this.interior.group);
    this.interior.marker(car, this.rig.mode === 'walk' ? c.near(w.car, w.x) : null, performance.now() / 1000);
  }

  private checkTicket() {
    const c = this.cond;
    if (!this.condOn || !c || this.ticketOpen || this.rig.mode !== 'walk') return;
    const w = this.rig.walk, r = c.near(w.car, w.x);
    if (!r) { toast(c.left() ? 'Kein Fahrgast ohne Kontrolle in der Nähe – geh näher heran (▲ ▼).' : 'Alle Fahrgäste sind kontrolliert. Am nächsten Halt steigen neue ein.'); return; }
    const t = this.s.player!, plan = this.s.world.plans.get(t.id), car = c.cars.find((x) => x.idx === w.car)!;
    const done = plan ? c.stops.slice(0, Math.max(0, plan.stopIdx)).filter((x) => !x.pass).map((x) => x.name) : [];
    const next = plan ? c.stops.slice(plan.stopIdx).find((x) => !x.pass)?.name : '';
    this.ticketOpen = true;
    this.ctx.audio.play('ui_click');
    void dialog('Fahrkartenkontrolle', ticketCard(r, c, car, done, next ?? ''), ['✓ Gültig', '✗ Nicht gültig']).then((i) => {
      this.ticketOpen = false;
      const v = c.judge(r, i === 0);
      this.ctx.audio.play(v.correct ? 'ui_ok' : 'ui_err');
      toast(v.msg, v.correct ? 'info' : 'warn', 5000);
      this.s.praise = { t: this.s.world.time, text: `${v.correct ? '✔' : '✖'} ${v.pts > 0 ? '+' : ''}${v.pts} Punkte`, pts: v.pts, top: v.correct && !r.ok };
    });
  }

  // ------------------------------------------------------------ Karte / Stellwerk
  openMap(on: boolean) {
    if (!on) { this.map?.dispose(); this.mapHost?.remove(); this.map = null; this.mapHost = null; return; }
    if (this.map) return;
    const full = this.o.mode === 'box';
    const cv = h('canvas', { 'aria-label': 'Gleisplan' });
    this.mapHost = h('div', { class: 'box2d', style: full ? '' : 'inset:auto 0 0 0;top:15vh;opacity:.97' }, cv,
      h('div', { style: 'position:absolute;right:10px;top:10px;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end' },
        full ? btn('3D-Ansicht', () => { this.mapHost!.style.display = this.mapHost!.style.display === 'none' ? '' : 'none'; }, 'btn small') : null,
        btn('Einpassen', () => this.map?.fit(), 'btn small'),
        !full ? btn('Schließen', () => this.openMap(false), 'btn small') : null),
      h('div', { class: 'small muted', style: 'position:absolute;left:10px;bottom:10px;max-width:70vw' }, full ? 'Fahrstraße: Startsignal antippen, dann Zielsignal. Eingestellte Fahrstraße am Startsignal antippen = zurücknehmen. Weiche antippen = umstellen.' : 'Weiche antippen = umstellen (nur wenn frei). Signale stellt der Fahrdienstleiter.'));
    this.root.appendChild(this.mapHost);
    this.map = new Map2D(cv, this.s.world, { interactive: true, manual: full ? this.s.world.manual : new Set(['__none__']), onMessage: (m, sev) => toast(m, sev), follow: full ? undefined : undefined });
    requestAnimationFrame(() => { if (full) this.map?.fitSignals(this.s.world.manual); else { const t = this.s.player; if (t) { const p = this.s.world.net.pos(t.head); this.map?.fit({ x0: p.x - 1500, x1: p.x + 1500, z0: p.z - 1000, z1: p.z + 1000 }); } } });
  }

  // ------------------------------------------------------------ Pause, Hilfe, Ergebnis
  setPaused(p: boolean) {
    if (this.resultShown) return;
    this.paused = p;
    this.pauseEl?.remove(); this.pauseEl = null;
    if (p) {
      this.ctx.audio.suspend();
      this.pauseEl = h('div', { class: 'overlay' }, h('div', { class: 'panel' },
        h('h2', null, 'Pause'), h('p', { class: 'muted' }, this.o.title),
        h('div', { class: 'menu' },
          btn('Weiterfahren', () => this.setPaused(false), 'btn primary'),
          this.kids ? null : btn('Hilfe & Tasten', () => this.showHelp()),
          btn('Einstellungen', () => this.ctx.openSettings(() => { this.qual = qualityOf(this.ctx.settings); })),
          btn('Neu starten', () => { this.dispose(); this.ctx.exit(null, true); }),
          btn('Fahrt beenden', () => { this.dispose(); this.ctx.exit(null); })),
        h('p', { class: 'notice' }, 'Simulation, kein offizielles Produkt der Deutschen Bahn. Alle Sicherungssysteme sind vereinfachte Spielmodelle.')));
      this.root.appendChild(this.pauseEl);
    } else { this.ctx.audio.resume(); this.last = performance.now(); }
  }

  showHelp() { void dialog('Hilfe', helpContent(this.s.player?.consist[0]?.type.cab ?? null, this.o.mode), ['Schließen']); }

  private showResult(r: Result) {
    this.resultShown = true;
    this.ctx.audio.play(r.ok ? 'ui_ok' : 'ui_err');
    const el = h('div', { class: 'overlay' }, h('div', { class: 'panel' },
      h('h2', null, r.ok ? 'Geschafft!' : 'Nicht bestanden'),
      r.reason ? h('p', { class: 'muted' }, r.reason) : null,
      h('div', { class: 'stars', 'aria-label': `${r.stars} von 3 Sternen` }, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars)),
      h('table', { class: 't' }, r.items.map((i) => h('tr', null, h('td', null, i.label), h('td', null, i.value), h('td', { style: 'text-align:right' }, i.pts ? (i.pts > 0 ? '+' : '') + i.pts : '')))),
      h('p', null, h('b', null, `Punkte: ${r.score}`), r.xp ? `  ·  +${r.xp} Erfahrung` : ''),
      h('div', { class: 'row end' },
        btn('Weiter beobachten', () => { el.remove(); }, 'btn'),
        btn('Nochmal', () => { this.dispose(); this.ctx.exit(r, true); }),
        btn('Zum Menü', () => { this.dispose(); this.ctx.exit(r); }, 'btn primary'))));
    this.root.appendChild(el);
  }

  /** Kindermodus: Sterne zählen, nie „nicht bestanden“ */
  private kidsResult(n: number, max: number) {
    this.resultShown = true; this.hud.setVisible(false);
    this.o.kids?.(n);
    this.ctx.audio.play('ui_ok'); if (this.ctx.settings.announcements) this.ctx.audio.announce(`Geschafft! Du hast ${n} Sterne gesammelt.`);
    const tot = Math.max(max, n);
    this.root.appendChild(h('div', { class: 'overlay' }, h('div', { class: 'panel krend' },
      h('h2', null, 'Super gefahren!'), h('p', null, `Du hast ${n} von ${tot} Sternen gesammelt.`),
      h('div', { class: 'kss', 'aria-hidden': 'true' }, ...Array.from({ length: tot }, (_, i) => { const x = icon('star', 38); if (i >= n) x.classList.add('off'); return x as unknown as HTMLElement; })),
      h('div', { class: 'row end', style: 'justify-content:center' },
        btn('Nochmal', () => { this.dispose(); this.ctx.exit(null, true); }),
        btn('Anderer Zug', () => { this.dispose(); this.ctx.exit(null); }, 'btn primary')))));
  }

  // ------------------------------------------------------------ Wiederholung & Foto
  private record(dt: number) {
    this.histT += dt;
    if (this.histT < 0.5) return;
    this.histT = 0;
    const cam = this.rig.cam.position;
    const poses: TrainPose[] = [];
    for (const t of this.s.world.trains.values()) { const p = this.s.world.net.pos(t.head); if (t.id === this.s.player?.id || Math.hypot(p.x - cam.x, p.z - cam.z) < 3000) poses.push(poseOf(t)); }
    this.history.push(poses);
    if (this.history.length > 600) this.history.shift();
  }
  private toggleReplay() {
    if (this.replay) { this.replay = null; toast('Wiederholung beendet'); this.hud.setReplay(false); return; }
    if (this.history.length < 4) { toast('Noch nichts aufgezeichnet.'); return; }
    this.replay = { poses: this.history.slice(), i: Math.max(0, this.history.length - 120), t: 0 };
    if (this.rig.mode === 'cab') this.rig.set('chase');
    this.hud.setReplay(true);
    toast('Wiederholung der letzten Minute (F8 beendet)');
  }
  private stepReplay(dt: number) {
    const r = this.replay!; r.t += dt;
    if (r.t >= 0.5) { r.t = 0; r.i++; if (r.i >= r.poses.length) { r.i = Math.max(0, r.poses.length - 120); } }
  }
  private screenshot() {
    this.draw();
    this.canvas.toBlob((b) => {
      if (!b) { toast('Bildschirmfoto nicht möglich', 'warn'); return; }
      const a = h('a', { href: URL.createObjectURL(b), download: `ricorail-${Date.now()}.png` });
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Bildschirmfoto gespeichert');
    }, 'image/png');
  }

  // ------------------------------------------------------------ Ton
  private audio(dt: number, t: Train | null) {
    const au = this.ctx.audio; if (!au.ready) return;
    const w = this.s.world;
    const cam = this.rig.cam.position;
    const near = t ?? null;
    const st: AudioState = silentAudio();
    if (near && !this.replay) {
      const pw = Math.abs(near.tracF * near.v) / Math.max(1, near.consist.reduce((a, v) => a + (v.type.power ?? 0), 0) * 1000);
      Object.assign(st, {
        traction: near.traction, speed: Math.abs(near.v), throttle: near.ctl.throttle, power: Math.min(1, pw), dyn: near.ctl.dyn, brake: near.brake.cyl,
        engineRpm: near.engineRpm, compressor: near.brake.mainRes < 8.5, slip: near.slip, slide: near.slide, sand: near.ctl.sand,
        wheelAngle: near.odo / 0.46, cutoff: near.ctl.cutoff, rail: w.rail, curve: Math.min(1, 300 / Math.max(150, w.net.track(near.head.t).radius(near.head.s))),
        jointRate: Math.abs(near.v) / 25, tunnel: this.view.inTunnel(cam.x, cam.y, cam.z), inCab: this.rig.mode === 'cab',
        pantoArc: near.traction === 'electric' && near.pantoUp > 0.9 && Math.abs(near.v) > 25 && Math.random() < 0.02,
        doorsMoving: (near.doorL > 0.02 && near.doorL < 0.98) || (near.doorR > 0.02 && near.doorR < 0.98),
      });
      // entfernter Zug: leiser
      const hp = w.net.pos(near.head);
      if (this.rig.mode !== 'cab' && this.rig.mode !== 'passenger' && this.rig.mode !== 'walk') { const d = Math.hypot(hp.x - cam.x, hp.z - cam.z); const f = Math.max(0, 1 - d / 600); st.speed *= f > 0 ? 1 : 0; st.power *= f; st.throttle *= f; }
    }
    st.rain = w.weather.kind === 'rain' ? 0.6 : w.weather.kind === 'storm' ? 1 : 0;
    st.wind = Math.min(1, w.weather.wind / 20 + (w.weather.kind === 'storm' ? 0.5 : 0));
    st.thunder = w.weather.kind === 'storm' && Math.random() < 0.002;
    let bell = 0;
    for (const cr of w.net.def.crossings) { const c = w.crossings.get(cr.id); if (!c || c.closed <= 0 || c.closed >= 1) continue; const p = w.net.track(cr.track).point(cr.s); const d = Math.hypot(p.x - cam.x, p.z - cam.z); bell = Math.max(bell, Math.max(0, 1 - d / 400)); }
    st.crossingBell = bell;
    const plan = t ? w.plans.get(t.id) : undefined;
    st.ambience = plan?.state === 'dwell' ? 0.6 : 0;
    const hour = (w.time / 3600) % 24;
    st.birds = w.weather.kind === 'clear' && hour > 5 && hour < 20 && w.weather.season !== 'winter' ? 0.4 : 0;
    au.update(dt, st);
  }
}

export function silentAudio(): AudioState {
  return { traction: 'none', speed: 0, throttle: 0, power: 0, dyn: 0, brake: 0, engineRpm: 0, compressor: false, slip: false, slide: false, sand: false, wheelAngle: 0, cutoff: 0, rail: 'dry', curve: 0, jointRate: 0, tunnel: false, inCab: false, rain: 0, wind: 0, thunder: false, crossingBell: 0, ambience: 0, birds: 0, pantoArc: false, doorsMoving: false };
}

/** Zustand für die Führerstandsanzeigen */
function cabState(t: Train, s: Session): CabState {
  const w = s.world;
  const la = lookahead(w.net, w.il, t.head, 2000, { pass: t.meta.zs1 as string | undefined });
  const sig = la.targets.find((x) => x.kind === 'signal');
  const tgt = la.targets.reduce<{ v: number; d: number } | null>((a, x) => (x.v < t.kmh / 3.6 && (!a || x.d < a.d) ? { v: x.v, d: x.d } : a), null);
  const plan = w.plans.get(t.id);
  const stop = plan?.svc?.stops[plan.stopIdx];
  const pw = t.consist.reduce((a, v) => a + (v.type.power ?? 0), 0);
  const tod = ((w.time % 86400) + 86400) % 86400;
  return {
    kmh: Math.abs(t.kmh), vmax: t.vmax, limit: w.limitUnder(t), target: tgt ? tgt.v * 3.6 : null, targetDist: tgt ? tgt.d : null,
    throttle: t.ctl.throttle, brake: t.ctl.brake, dyn: t.ctl.dyn, reverser: t.ctl.reverser, cutoff: t.ctl.cutoff,
    pipe: t.brake.pipe, cyl: t.brake.cyl, mainRes: t.brake.mainRes,
    power: pw > 0 ? Math.max(-1, Math.min(1, (t.tracF * t.v) / (pw * 1000))) : 0, panto: t.pantoUp, mainSwitch: t.ctl.mainSwitch, engineRpm: t.engineRpm,
    doorL: t.doorL, doorR: t.doorR, releaseL: t.ctl.releaseL, releaseR: t.ctl.releaseR, lights: t.ctl.lights, cabLight: t.ctl.cabLight, wipers: t.ctl.wipers,
    parking: t.ctl.parking, sand: t.ctl.sand, emergency: t.ctl.emergency,
    boiler: t.boiler, glass: t.glass, fire: t.fire, fuel: Math.max(0, Math.min(1, t.traction === 'steam' ? t.coal : t.fuel)),
    aspect: sig?.sig?.aspect ?? 'none',
    pzb: { warn: w.pzb.need > 0, monitor: w.pzb.monitor > 0, brake: t.forcedBrake === '!PZB' }, sifaWarn: t.sifaWarn, forced: !!t.forcedBrake,
    clock: hhmm(w.time), nextStop: stop ? w.stations.get(stop.st)?.name ?? '' : '', nextStopDist: null,
    gradient: w.net.gradeAt(t.head) * 1000, slip: t.slip, time: w.time, night: tod < 6.5 * 3600 || tod > 20 * 3600,
  };
}

const HELLO = ['Guten Tag, bitte schön.', 'Moment … hier, bitte.', 'Hallo! Einen Augenblick.', 'Bitte sehr.', 'Ach so, ja – hier.'];
const NONE = ['Äh … ich habe leider keine Fahrkarte.', 'Der Automat war kaputt, ehrlich!', 'Ich wollte gerade eine kaufen …'];

/** Fahrkarte und Hinweise für die Entscheidung */
function ticketCard(r: Rider, c: Conductor, car: CarInfo, done: string[], next: string): HTMLElement {
  const k = c.cars.indexOf(car) + 1, tk = r.ticket;
  const row = (a: string, b: string) => h('div', { class: 'trow' }, h('span', null, a), h('b', null, b));
  return h('div', null,
    h('p', { class: 'muted' }, `„${tk ? HELLO[r.look % HELLO.length] : NONE[r.look % NONE.length]}“`),
    tk ? h('div', { class: 'ticket' },
      h('div', { class: 'thead' }, `FAHRKARTE · ${tk.cls}. Klasse`),
      row('Art', tk.kind), row('Von', tk.from), row('Nach', tk.to), row('Gültig am', tk.date))
      : h('div', { class: 'ticket none' }, 'keine Fahrkarte'),
    h('div', { class: 'small', style: 'margin-top:10px;line-height:1.5' },
      h('div', null, `📅 Heute: ${c.today}`),
      h('div', null, `🚃 Wagen ${k}: ${car.first ? '1.' : '2.'} Klasse`),
      h('div', null, `🚉 Schon gehalten: ${done.join(', ') || '–'}`),
      next ? h('div', null, `➡ Nächster Halt: ${next}`) : null),
    h('p', { class: 'small muted' }, 'Gültig ist eine Fahrkarte von heute, für eine Strecke, die noch vor uns liegt, und mindestens für die Klasse des Wagens.'));
}
