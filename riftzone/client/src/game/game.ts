// Ein laufendes Match auf dem Client: Darstellung, Eingabe (fester 30-Hz-Takt), Effekte, Klang, HUD, Overlays.
import { CHAT } from '../../../shared/src/chat';
import * as THREE from 'three';
import { BUILD_COST, BUS_HEIGHT, DT, MAP_SIZE, PLAYER_HEIGHT, TICK_RATE, WATER_LEVEL } from '../../../shared/src/constants';
import { computePlacement } from '../../../shared/src/building';
import { DropKind, GRENADE_ID, WEAPONS, consumable, fireInterval, itemName, weapon } from '../../../shared/src/items';
import { ANOMALIES, NO_SHOOTER, SUPPLY_DROP, SUPPLY_STYLE, Sfx, type MatchEvent } from '../../../shared/src/match';
import { angleDiff, clamp, lerp } from '../../../shared/src/math';
import { bodyHeight } from '../../../shared/src/movement';
import { Kind } from '../../../shared/src/pieces';
import { PF, type Frame, type NetPlayer } from '../../../shared/src/protocol';
import { getTerrain } from '../../../shared/src/terrain';
import { Act, Btn, Mode, Phase, packAct, type PlacementResult, type PlayerInput } from '../../../shared/src/types';
import { EMOTES, OUTFITS, VICTORY_POSES } from '../../../shared/src/cosmetics';
import { Ability, HEROES, heroOutfit } from '../../../shared/src/heroes';
import type { Cosmetics } from '../../../shared/src/types';
import { audio, type SoundName } from '../audio/audio';
import { h, isTouchDevice } from '../core/dom';
import { profile } from '../core/profile';
import { keyLabel, rarityColor, settings } from '../core/settings';
import { GamepadInput } from '../input/gamepad';
import { Input } from '../input/input';
import { TouchControls } from '../input/touch';
import { LocalTransport } from '../net/local';
import type { Transport } from '../net/transport';
import { ThirdPersonCamera } from '../render/camera';
import { CharacterRig, CrowdLod, type CharState } from '../render/characters';
import { Flashes, ItemViews, Particles, StormWall, Tracers, makeAirship, makeBolt, makeBuggy, makeGrenade, makeRocket, makeShell, makeSupply } from '../render/fx';
import { RELIEF, type QualityProfile } from '../render/quality';
import { makeHuman } from '../render/humans';
import type { Renderer3D } from '../render/renderer';
import { Sky } from '../render/sky';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { StructureView } from '../render/structures';
import { tickSurfaces } from '../render/surfaces';
import { TerrainView } from '../render/terrain';
import { currentMap } from '../core/maps';
import { MAP } from '../../../shared/src/mapdef';
import { DecorView } from '../render/decor';
import { Vegetation } from '../render/vegetation';
import { GroundShade, shadeUniforms } from '../render/shade';
import { BlobShadows } from '../render/blobs';
import { RiftRings, SmokeFx } from '../render/smoke';
import { SMOKE_TIME } from '../../../shared/src/match';
import { VENDING_COST, gadget } from '../../../shared/src/items';
import { isLive, rulesOf } from '../../../shared/src/modes';
import { sunDirection } from '../render/sky';
import { Hud, type MateInfo } from '../ui/hud';
import { renderMapImage } from '../ui/mapimage';
import { EmoteWheel, HeroPicker, InventoryView, MapView, pauseMenu, toast } from '../ui/overlays';
import { HeroHud } from '../ui/herohud';
import { Session } from './session';

export interface GameOptions {
  renderer: Renderer3D;
  transport: Transport;
  online: boolean;
  modeLabel: string;
  ui: HTMLElement;
  onEnd: (results: PlacementResult[], selfId: number, winnerTeam: number, session: Session) => void;
  onExit: (reason?: string) => void;
  openSettings: (onClose: () => void) => void;
}

interface RemoteView {
  rig: CharacterRig | null;
  lastX: number;
  lastZ: number;
  speed: number;
  stepT: number;
  lastSeen: number;
  hero?: number;
}

const SFX_MAP: Partial<Record<number, SoundName>> = {
  [Sfx.Jump]: 'jump',
  [Sfx.Land]: 'land',
  [Sfx.Glide]: 'glide',
  [Sfx.Pad]: 'pad',
  [Sfx.Splash]: 'splash',
  [Sfx.Reload]: 'reload',
  [Sfx.Heal]: 'heal',
  [Sfx.Shield]: 'shield',
  [Sfx.Build]: 'build',
  [Sfx.Door]: 'door',
  [Sfx.Chest]: 'chest',
  [Sfx.Pickup]: 'pickup',
  [Sfx.Enter]: 'enter',
  [Sfx.Crash]: 'crash',
  [Sfx.Slide]: 'slide',
  [Sfx.Climb]: 'climb',
  [Sfx.BusJump]: 'busJump',
  [Sfx.Empty]: 'empty',
  [Sfx.Coin]: 'pickup',
  [Sfx.Buy]: 'chest',
  [Sfx.Impulse]: 'pad',
  [Sfx.Smoke]: 'glide',
};

const CAUSE_TEXT = ['', 'im Sturm', 'durch einen Sturz', 'durch eine Explosion', 'durch ein Fahrzeug', 'verblutet', 'hat das Match verlassen', 'mit der Spitzhacke'];

export class Game {
  readonly session: Session;
  private readonly R: Renderer3D;
  private readonly scene = new THREE.Scene();
  private readonly camera: ThirdPersonCamera;
  private readonly input = new Input();
  private readonly pad: GamepadInput;
  private readonly touch: TouchControls;
  private hud: Hud | null = null;
  private mapView: MapView | null = null;
  private readonly inv = new InventoryView();
  private readonly heroes = new HeroPicker();
  private readonly heroHud = new HeroHud();
  private readonly wheel = new EmoteWheel();
  private terrainView: TerrainView | null = null;
  private structures: StructureView | null = null;
  private vegetation: Vegetation | null = null;
  private decor: DecorView | null = null;
  private shade: GroundShade | null = null;
  private readonly blobs = new BlobShadows();
  private readonly smoke = new SmokeFx();
  private readonly rings = new RiftRings();
  /** Schnellchat: letzter Spruch je Spieler, steht kurz über dem Kopf */
  private readonly says = new Map<number, { text: string; t: number }>();
  /** Markierungen des Teams: läuft nach einigen Sekunden ab */
  private pings: { x: number; y: number; z: number; k: number; text: string; t: number }[] = [];
  private readonly seen = new Map<number, boolean>();
  private lastGround = true;
  private readonly items = new ItemViews();
  private sky: Sky;
  private readonly storm = new StormWall();
  private readonly airship = makeAirship();
  private readonly particles = new Particles();
  private readonly tracers = new Tracers();
  private readonly flashes = new Flashes();
  private readonly crowd = new CrowdLod();
  private readonly remotes = new Map<number, RemoteView>();
  private selfRig: CharacterRig | null = null;
  private selfHero = -1;
  private readonly vehicles = new Map<number, THREE.Group>();
  private readonly projectiles = new Map<number, THREE.Object3D>();
  private readonly ghost: THREE.Mesh;
  private running = true;
  private acc = 0;
  private alpha = 0;
  private lastT = 0;
  private raf = 0;
  private fps = 60;
  private overlay: HTMLElement | null = null;
  private paused = false;
  private uiRoot: HTMLElement;
  private readonly opts: GameOptions;
  private pendingActs: number[] = [];
  private localFireCd = 0;
  /** Sekunden ohne Umsehen: beim Fahren schwenkt die Kamera dann hinter den Wagen */
  private lookIdle = 0;
  private driveHint = false;
  /** Anlauf der Rotationswaffe (lokale Vorhersage) */
  private localSpin = 0;
  private recoil = 0;
  private stepT = 0;
  private marker: { x: number; z: number } | null = null;
  private ended = false;
  private endTimer = -1;
  private eliminated = false;
  private spectList: number[] = [];
  private lastZoneShrink = false;
  private hourStart = 16;
  private matchTime = 0;
  private readonly tmpV = new THREE.Vector3();
  private readonly isTouch: boolean;
  private quality: QualityProfile;
  private worldReady = false;
  private lastSelfMode: Mode = Mode.Bus;
  private announcedJump = false;

  constructor(o: GameOptions) {
    this.opts = o;
    this.R = o.renderer;
    this.quality = this.R.profile;
    this.uiRoot = h('div', { style: 'position:fixed;inset:0' });
    o.ui.appendChild(this.uiRoot);
    this.camera = new ThirdPersonCamera(this.R.aspect);
    this.camera.baseFov = settings.data.fov;
    this.camera.reducedMotion = settings.data.reducedMotion;
    this.sky = new Sky(this.scene);
    // Umgebungslicht für die PBR-Materialien (Spiegelungen, Aufhellung im Schatten)
    const pm = new THREE.PMREMGenerator(this.R.gl);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.pad = new GamepadInput(this.input);
    this.touch = new TouchControls(this.input);
    this.isTouch = isTouchDevice();
    document.body.classList.toggle('is-touch', this.isTouch);
    this.scene.add(this.items.group, this.storm.mesh, this.airship, this.particles.points, this.tracers.lines, this.flashes.group, this.crowd.mesh);
    this.ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0x3ff2ff, transparent: true, opacity: 0.35, depthWrite: false }));
    this.ghost.visible = false;
    this.scene.add(this.ghost);
    this.session = new Session(o.transport, o.online);
    this.session.handlers = {
      onStart: () => this.onWorldReady(),
      onEvents: (evs, f) => this.onEvents(evs, f),
      onResults: (r, w) => this.onResults(r, w),
      onWorldChanged: (ids) => {
        this.structures?.apply(ids);
        this.shade?.changed(ids);
      },
      onRoster: (joined) => {
        for (const r of joined) {
          if (r.id === this.session.selfId) continue;
          this.hud?.feed(`${r.name} ist jetzt live dabei`, true);
          this.remotes.get(r.id)?.rig?.dispose();
          this.remotes.delete(r.id);
        }
      },
      onItems: () => this.items.sync(this.session.items, (r) => rarityColor(r, settings.data.colorblind)),
      onClose: (reason) => this.fail(reason),
    };
    this.input.attach(this.R.canvas);
    this.input.onPointerLockChange = (locked) => {
      if (!locked && !this.anyOverlay() && !this.ended && !this.isTouch && this.input.lastDevice === 'kb') this.togglePause(true);
    };
    this.uiRoot.append(this.inv.root, this.wheel.root, this.heroes.root, this.heroHud.root);
    this.touch.show(false);
    this.wireOverlays();
    this.R.onQuality = (p) => this.applyQuality(p);
    audio.onViz = (k, x, z) => this.soundViz(k, x, z);
    this.lastT = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private wireOverlays(): void {
    this.inv.onClose = () => this.closeOverlays();
    this.inv.onSwap = (a, b) => this.pendingActs.push(packAct(Act.Swap, a, b));
    this.inv.onDrop = (s) => this.pendingActs.push(packAct(Act.Drop, s));
    this.inv.onDropAmmo = (a) => this.pendingActs.push(packAct(Act.DropAmmo, a));
    this.inv.onSelect = (s) => {
      this.pendingActs.push(packAct(Act.Slot, s));
      this.closeOverlays();
    };
    this.inv.onHero = () => this.toggleOverlay('hero');
    this.heroes.onClose = () => this.closeOverlays();
    this.heroes.onPick = (id) => {
      this.pendingActs.push(packAct(Act.HeroSwap, id));
      this.closeOverlays();
    };
    this.wheel.onChat = (k) => {
      this.pendingActs.push(packAct(Act.Chat, k));
      this.closeOverlays();
    };
    this.wheel.onPick = (id) => {
      this.pendingActs.push(packAct(Act.Emote, id));
      this.closeOverlays();
    };
  }

  /** Welt wurde synchronisiert: Darstellung aufbauen */
  private onWorldReady(): void {
    if (this.worldReady) return;
    const s = this.session;
    const w = s.world!;
    this.sky.sunHour = s.config!.timeOfDay;
    this.shade = new GroundShade(w, getTerrain(), s.content!, sunDirection(this.sky.sunHour), this.R.gl);
    this.scene.add(this.blobs.mesh, this.smoke.mesh, this.rings.group);
    this.terrainView = new TerrainView(getTerrain(), currentMap().colors);
    this.scene.add(this.terrainView.group);
    this.structures = new StructureView(w, s.content!.trims);
    this.scene.add(this.structures.group);
    this.vegetation = new Vegetation(getTerrain(), this.shade);
    this.scene.add(this.vegetation.group);
    this.decor = new DecorView(s.content!.decor, w.zips);
    this.scene.add(this.decor.group);
    const mapImg = renderMapImage(currentMap().colors, getTerrain(), w, 1024, this.session.content?.buildings ?? []);
    this.hud = new Hud(mapImg);
    this.hud.onSlotTap = (n) => this.pendingActs.push(packAct(Act.Slot, n));
    this.hud.onSpectate = (d) => this.cycleSpectate(d);
    this.mapView = new MapView(mapImg);
    this.mapView.onClose = () => this.closeOverlays();
    this.mapView.onMarker = (x, z) => {
      this.marker = this.marker && Math.hypot(this.marker.x - x, this.marker.z - z) < 25 ? null : { x, z };
      audio.play('click');
    };
    this.uiRoot.prepend(this.hud.root);
    this.uiRoot.append(this.mapView.root, this.touch.root);
    this.touch.extraTap = (x, y) => {
      const el = document.elementsFromPoint(x, y).find((e) => e.classList.contains('slot'));
      if (el) {
        (el as HTMLElement).click();
        return true;
      }
      return false;
    };
    this.touch.show(this.isTouch);
    const cfg = s.config!;
    this.hourStart = cfg.timeOfDay;
    this.sky.hour = cfg.timeOfDay;
    // Winterinsel: Regen wird zu dichtem Schneefall, sonst leichter Schnee; Wüste: statt Regen Dunst
    const theme = MAP.theme;
    this.sky.setWeather(theme === 'frost' && cfg.weather === 1 ? 2 : theme === 'desert' && cfg.weather === 1 ? 2 : cfg.weather);
    this.sky.setSnow(theme === 'frost', cfg.weather !== 0);
    this.items.sync(s.items, (r) => rarityColor(r, settings.data.colorblind));
    this.applyQuality(this.R.profile);
    const bus = s.bus;
    this.camera.yaw = Math.atan2(-(bus.x1 - bus.x0), -(bus.z1 - bus.z0));
    this.terrainView.warm(new THREE.Vector3(bus.x0, 100, bus.z0));
    this.worldReady = true;
    CharacterRig.warm = (o) => this.R.warm(o, this.camera.cam, this.scene);
    void this.prepare();
    audio.setMusic('game');
    this.hud.big('Riftzone', `${this.opts.modeLabel} · ${s.config!.maxPlayers} Spieler`, 3.5);
    if (!this.isTouch) this.input.requestLock();
  }

  /** Ladebild erst wegnehmen, wenn alles übersetzt und hochgeladen ist */
  warmed = false;
  /** hält je Figurenart eine Vorlage am Leben, damit ihre Shader das ganze Match bereitliegen */
  private readonly keep = new THREE.Group();

  private async prepare(): Promise<void> {
    const s = this.session;
    const T = s.transport as unknown as { pause?: (p: boolean) => void; online: boolean };
    if (!T.online) T.pause?.(true);
    const cam = this.camera.cam;
    const limit = new Promise<void>((r) => setTimeout(r, T.online ? 7000 : 20000));
    this.keep.visible = false;
    this.scene.add(this.keep);
    try {
      cam.position.set(s.bus.x0, 120, s.bus.z0);
      this.sky.update(0.01, cam.position);
      this.structures!.update(cam.position);
      // Figuren aller Teilnehmer: die eigene Gruppe zuerst
      const outfits = [...new Set([...s.roster.values()].sort((a, b) => Number(b.team === s.team) - Number(a.team === s.team)).map((r) => r.cos.outfit))];
      const kinds = new Set<string>();
      const load = async (o: number): Promise<void> => {
        const f = await makeHuman({ outfit: o, hat: 0, back: 0, glider: 0, pickaxe: 0, skin: 2, wrap: 0, victory: 0 });
        if (!f || !this.running) return;
        f.root.traverse((m) => {
          const mats = (m as THREE.Mesh).isMesh ? [(m as THREE.Mesh).material].flat() : [];
          for (const x of mats) for (const t of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap'] as const) {
            const tex = (x as unknown as Record<string, THREE.Texture | null>)[t];
            if (tex && !kinds.has(tex.uuid)) {
              kinds.add(tex.uuid);
              this.R.gl.initTexture(tex);
            }
          }
        });
        this.keep.add(f.root);
      };
      const buggy = makeBuggy();
      this.keep.add(buggy);
      const rest = outfits.splice(T.online ? 4 : 12);
      await Promise.race([this.structures!.ready, limit]);
      this.structures!.update(cam.position);
      await Promise.race([Promise.all(outfits.map((o) => load(o).catch(() => undefined))), limit]);
      if (!this.running) return;
      await Promise.race([this.R.warm(this.scene, cam), limit]);
      if (!this.running) return;
      // einmal wirklich zeichnen (hinter dem Ladebild): manche Handys übersetzen erst dann zu Ende
      const spots: [number, number, number][] = [[s.bus.x0, 120, s.bus.z0], [1150, 0, 372], [768, 0, 890]];
      for (const [x, y, z] of spots) {
        cam.position.set(x, y || getTerrain().height(x, z) + 3, z);
        cam.rotation.set(-0.15, y ? this.camera.yaw : 0, 0, 'YXZ');
        cam.updateMatrixWorld();
        this.structures!.update(cam.position);
        for (let i = 0; i < 40; i++) this.terrainView!.update(cam.position, 0);
        this.vegetation!.update(0.01, cam.position, 25);
        this.keep.visible = true;
        this.keep.children.forEach((c, i) => c.position.set(x - 6 + (i % 7) * 2, cam.position.y - 1, z - 6 - Math.floor(i / 7) * 2));
        this.R.draw(this.scene, cam);
        this.keep.visible = false;
        await new Promise((r) => setTimeout(r, 0));
        if (!this.running) return;
      }
      this.vegetation!.reset();
      this.terrainView!.warm(new THREE.Vector3(s.bus.x0, 100, s.bus.z0));
      // übrige Figuren nach und nach, während alle noch im Luftschiff sind
      void (async () => {
        for (const o of rest) {
          await new Promise((r) => setTimeout(r, 700));
          if (!this.running) return;
          await load(o).catch(() => undefined);
        }
        if (rest.length && this.running) await this.R.warm(this.keep, cam, this.scene);
      })();
    } catch (e) {
      console.warn('Vorbereitung unvollständig', e);
    } finally {
      this.lastT = performance.now();
      this.warmed = true;
      this.R.auto.beginMatch();
      if (!T.online) T.pause?.(false);
    }
  }

  private applyQuality(p: QualityProfile): void {
    const relief = RELIEF[this.R.auto.relief]!.world;
    this.quality = p;
    const vd = Math.min(p.viewDistance, settings.data.viewDistance * (p.viewDistance / 650)) * (0.5 + relief * 0.5);
    this.sky.viewDistance = Math.max(250, vd);
    this.sky.setShadows(p.shadows && settings.data.shadows, p.shadowSize);
    if (this.terrainView) {
      this.terrainView.viewDistance = Math.max(300, vd + 60);
      this.terrainView.lodBias = p.terrainLodBias;
    }
    if (this.structures) {
      this.structures.viewDistance = Math.max(250, vd);
      this.structures.shadows = p.shadows && settings.data.shadows;
    }
    if (this.vegetation) {
      this.vegetation.shadows = p.shadows && settings.data.shadows;
      const dens = settings.data.grass ? p.grassDensity * relief : 0;
      if (dens !== this.vegetation.density) {
        this.vegetation.density = dens;
        this.vegetation.reset();
      }
    }
    shadeUniforms.uNearShadow.value = p.shadows && settings.data.shadows ? 1 : 0;
    this.blobs.mesh.visible = !(p.shadows && settings.data.shadows);
    this.particles.density = p.particles;
    this.camera.cam.far = vd + 600;
    this.camera.cam.updateProjectionMatrix();
  }

  // ---------------- Hauptschleife ----------------

  private frame = (now: number): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    let dt = (now - this.lastT) / 1000;
    const cap = settings.data.fpsCap;
    if (cap > 0 && dt < 1 / cap - 0.002) return;
    this.lastT = now;
    dt = Math.min(0.1, Math.max(0.0001, dt));
    this.fps = this.fps * 0.95 + (1 / dt) * 0.05;
    this.R.auto.sample(dt);
    this.R.resize();
    this.camera.cam.aspect = this.R.aspect;
    this.camera.cam.updateProjectionMatrix();
    const s = this.session;
    s.advance(dt);
    this.input.poll();
    const self = s.self;
    this.pad.poll(dt, !!self?.build, this.anyOverlay());
    this.handleShots();
    // Blick
    const [lx, ly] = this.input.takeLook();
    if (!this.anyOverlay()) this.camera.addLook(lx, ly);
    this.lookIdle = Math.abs(lx) + Math.abs(ly) > 0.0005 ? 0 : this.lookIdle + dt;
    // Fester Takt für Eingaben/Vorhersage
    if (this.worldReady && !this.paused) {
      this.acc += dt;
      let n = 0;
      while (this.acc >= DT && n < 5) {
        this.fixedTick();
        this.acc -= DT;
        n++;
      }
      if (n === 5) this.acc = 0;
      this.alpha = this.acc / DT;
    }
    this.render(dt);
  };

  private handleShots(): void {
    const shots = this.input.shots.splice(0);
    const s = this.session.self;
    for (const sh of shots) {
      if (sh.k === 'ui') {
        if (sh.a === 'pause') {
          if (this.anyOverlay()) this.closeOverlays();
          else this.togglePause(!this.paused);
        } else if (sh.a === 'map') this.toggleOverlay('map');
        else if (sh.a === 'inventory') this.toggleOverlay('inv');
        else if (sh.a === 'emote') this.toggleOverlay('emote');
        else if (sh.a === 'chat') this.toggleOverlay('chat');
        else if (sh.a === 'marker') {
          this.placeMarker();
          this.pendingActs.push(packAct(Act.Ping));
        }
        else if (sh.a === 'hero') this.toggleOverlay('hero');
        continue;
      }
      if (this.anyOverlay() || this.paused || !s) continue;
      switch (sh.k) {
        case 'slot':
          this.pendingActs.push(packAct(Act.Slot, sh.n));
          break;
        case 'slotNext': {
          let n = s.sel;
          for (let k = 0; k < 6; k++) {
            n = (n + sh.d + 6) % 6;
            if (n === 0 || s.slots[n]!.id >= 0) break;
          }
          this.pendingActs.push(packAct(Act.Slot, n));
          break;
        }
        case 'build':
          if (!this.session.config?.build) {
            toast('In diesem Modus wird nicht gebaut');
            break;
          }
          this.pendingActs.push(packAct(Act.BuildToggle));
          break;
        case 'piece':
          if (this.session.config?.build) this.pendingActs.push(packAct(Act.BuildPiece, sh.n));
          break;
        case 'reload':
          // im Baumodus bearbeitet dieselbe Taste das Bauteil im Fadenkreuz (Tür, Fenster, Loch, Rampe drehen)
          this.pendingActs.push(packAct(s.build ? Act.Edit : Act.Reload));
          break;
        case 'edit':
          this.pendingActs.push(packAct(Act.Edit));
          break;
        case 'interact':
          this.pendingActs.push(packAct(Act.InteractPress));
          break;
        case 'buildMat':
          this.pendingActs.push(packAct(Act.BuildMat, (s.buildMat + 1) % 3));
          break;
        case 'drop':
          if (s.sel > 0) this.pendingActs.push(packAct(Act.Drop, s.sel));
          break;
        case 'emote':
          this.pendingActs.push(packAct(Act.Emote, sh.n));
          break;
        case 'ability':
          this.pendingActs.push(packAct(Act.Ability));
          break;
      }
    }
  }

  private fixedTick(): void {
    const st = this.input.state;
    const s = this.session;
    const self = s.self;
    let buttons = 0;
    const block = this.anyOverlay() || this.paused;
    const latch = this.input.takeLatches();
    if (!block) {
      if (st.jump || latch.jump) buttons |= Btn.Jump;
      if (st.crouch || latch.crouch) buttons |= Btn.Crouch;
      if (st.sprint) buttons |= Btn.Sprint;
      if (st.fire) buttons |= Btn.Fire;
      if (st.aim) buttons |= Btn.Aim;
      if (st.interact) buttons |= Btn.Interact;
      if (st.dive) buttons |= Btn.Dive;
    }
    // Touch: automatisches Feuern, wenn das Fadenkreuz auf einem Gegner liegt
    if (!block && this.isTouch && settings.data.touchAutoFire && self && self.sel > 0 && !self.build && this.enemyUnderCrosshair()) buttons |= Btn.Fire;
    const mode = self?.body.mode;
    const vehicleDriver = mode === Mode.Vehicle && self?.seat === 0;
    const input: PlayerInput = {
      seq: 0,
      mx: block ? 0 : st.mx,
      mz: block ? 0 : st.mz,
      yaw: this.camera.yaw,
      pitch: this.camera.pitch,
      buttons,
      actions: this.pendingActs.splice(0),
      viewTick: 0,
    };
    if (vehicleDriver) {
      // Fahrzeug: Lenkung relativ zum Fahrzeug, nicht zur Kamera
      input.mx = block ? 0 : st.mx;
      input.mz = block ? 0 : st.mz;
      if (!block && this.input.lastDevice !== 'kb') {
        // Stick: jede Auslenkung gibt Gas, auch rein seitlich; nur nach hinten gezogen wird gebremst bzw. rückwärts gefahren
        const k = Math.hypot(st.mx, st.mz);
        if (k > 0.2) input.mz = st.mz < -0.5 * k ? -k : k;
        // Controller zusätzlich: RT Gas, LT Bremse
        if (this.input.pad.fire) input.mz = 1;
        else if (this.input.pad.aim) input.mz = -1;
      }
    }
    s.tickInput(input);
    this.predictFire(buttons);
    // Rutschen beendet → Touch-Ducken lösen
    if (this.isTouch && mode === Mode.Slide && s.pred.mode !== Mode.Slide) this.touch.releaseCrouch();
  }

  /** Sofortiges Feedback beim Schießen (Klang, Mündungsfeuer, Rückstoß) – Treffer entscheidet der Server. */
  private predictFire(buttons: number): void {
    const s = this.session.self;
    this.localFireCd = Math.max(0, this.localFireCd - DT);
    const sw = s && s.sel > 0 ? weapon(s.slots[s.sel]!.id) : undefined;
    this.localSpin = sw?.spinup ? (buttons & Btn.Fire && s!.reloadT <= 0 ? Math.min(1, this.localSpin + DT / sw.spinup) : Math.max(0, this.localSpin - DT * 1.5)) : 0;
    if (!s || !(buttons & Btn.Fire) || s.build || s.reloadT > 0 || this.localFireCd > 0) return;
    const m = this.session.pred.mode;
    if (m === Mode.Freefall || m === Mode.Glide || m === Mode.Swim || m === Mode.Downed || m === Mode.Bus || m === Mode.Dead || m === Mode.Climb || m === Mode.Zip || m === Mode.Hide) return;
    if (m === Mode.Vehicle && s.seat === 0) return;
    const sl = s.slots[s.sel]!;
    if (s.sel === 0) {
      this.localFireCd = 0.5;
      this.selfRig?.kick();
      audio.play('swing', null, 0.7);
      return;
    }
    const w = weapon(sl.id);
    if (!w) return;
    if (sl.id === GRENADE_ID) {
      this.localFireCd = 1;
      this.selfRig?.kick();
      audio.play('throw');
      return;
    }
    if (consumable(sl.id)) return;
    if (gadget(sl.id)) {
      this.localFireCd = 0.8;
      return;
    }
    if (sl.qty <= 0) return;
    this.localFireCd = w.burst ? 1 / w.rate : fireInterval(w, this.localSpin);
    this.selfRig?.kick();
    audio.play(w.model === 'launcher' ? 'rocket' : (w.model as SoundName), null, 0.9);
    const mz = this.selfRig?.muzzle;
    if (mz) this.flashes.flash(mz.x, mz.y, mz.z, 0.18, 0xffd27a, 0.05);
    this.recoil += w.recoil * 0.004 * (s.body.crouch ? 0.6 : 1);
    if (w.model === 'sniper' || w.model === 'shotgun' || w.model === 'double' || w.model === 'gl') this.camera.shake = Math.max(this.camera.shake, 0.4);
  }

  private enemyUnderCrosshair(): boolean {
    const s = this.session;
    const f = s.latest;
    if (!f || !s.world) return false;
    const c = this.camera;
    const o = c.pivot,
      d = c.forward;
    for (const p of f.players) {
      if (p.flags & PF.Team || p.mode === Mode.Dead || p.mode === Mode.Hide) continue;
      const r = s.remote(p.id);
      if (!r) continue;
      const tx = r.x - o.x,
        ty = r.y + 1.1 - o.y,
        tz = r.z - o.z;
      const along = tx * d.x + ty * d.y + tz * d.z;
      if (along < 0 || along > 120) continue;
      const px = tx - d.x * along,
        py = ty - d.y * along,
        pz = tz - d.z * along;
      if (px * px + py * py * 0.4 + pz * pz < 0.55 * 0.55) return s.world.lineOfSight(o.x, o.y, o.z, r.x, r.y + 1.1, r.z);
    }
    return false;
  }

  // ---------------- Darstellung ----------------

  private render(dt: number): void {
    const s = this.session;
    const self = s.self;
    this.matchTime += dt;
    // Tageszeit läuft langsam weiter (etwa 1 Stunde pro 2 Minuten)
    this.sky.hour = this.hourStart + this.matchTime / 120;
    const frame = s.latest;
    if (!this.worldReady || !this.warmed || !frame) return; // Ladebild ist davor
    // Rückstoß abbauen
    if (this.recoil > 0) {
      const r = Math.min(this.recoil, dt * 0.6 + this.recoil * dt * 8);
      this.camera.pitch = clamp(this.camera.pitch + r * 0.6, -1.45, 1.45);
      this.recoil -= r;
    }
    const mode = self?.body.mode ?? Mode.Bus;
    const alive = !!self && self.alive && mode !== Mode.Dead;
    // Kamera-Ziel: eigene Figur oder Zuschauerziel
    let cx: number, cy: number, cz: number, ch: number;
    let camMode: Mode = mode;
    let aiming = false;
    let inVehicle = mode === Mode.Vehicle;
    if (alive) {
      if (s.predVehicle) {
        const v = s.vehicleRender(this.alpha)!;
        const c = Math.cos(v.yaw),
          sn = Math.sin(v.yaw);
        cx = v.x + -0.5 * c + -0.2 * sn;
        cz = v.z - -0.5 * sn + -0.2 * c;
        cy = v.y + 0.75;
        if (this.lookIdle > (this.input.lastDevice === 'kb' ? 1.2 : 0.4) && Math.abs(v.speed) > 1.5) {
          const k = 1 - Math.exp(-dt * 3.5);
          this.camera.yaw += angleDiff(this.camera.yaw, v.yaw) * k;
          this.camera.pitch += (-0.14 - this.camera.pitch) * k;
        }
      } else {
        const p = s.selfRender(this.alpha);
        cx = p.x;
        cy = p.y;
        cz = p.z;
      }
      ch = s.predicting ? bodyHeight(s.pred) : bodyHeight(self!.body);
      if (mode === Mode.Bus) {
        const [bx, by, bz] = this.busPos(frame);
        cx = bx;
        cy = by;
        cz = bz;
      }
      aiming = this.input.state.aim && !!self && self.sel > 0 && !self.build && !!weapon(self.slots[self.sel]!.id);
      const w = self ? weapon(self.slots[self.sel]!.id) : undefined;
      this.camera.setZoom(w ? w.zoom : 1);
      this.input.aimingZoom = w ? w.zoom : 1;
    } else {
      const t = s.remote(frame.viewId);
      if (t) {
        cx = t.x;
        cy = t.y;
        cz = t.z;
        ch = t.h;
        camMode = t.mode === Mode.Dead ? Mode.Dead : t.mode;
        inVehicle = t.mode === Mode.Vehicle;
      } else {
        const p = self?.body;
        cx = p?.x ?? 768;
        cy = p?.y ?? 50;
        cz = p?.z ?? 768;
        ch = PLAYER_HEIGHT;
        camMode = Mode.Dead;
      }
    }
    this.camera.update(dt, cx, cy, cz, ch, camMode, aiming, s.world, inVehicle);
    const camPos = this.camera.cam.position;
    // Welt
    this.terrainView!.update(camPos, dt);
    this.terrainView!.setSky(this.sky);
    this.shade!.update(dt, camPos);
    this.structures!.update(camPos);
    this.structures!.night = this.sky.night;
    this.vegetation!.update(dt, camPos);
    tickSurfaces(dt);
    this.decor!.update(dt, this.sky.night, camPos);
    this.items.update(dt, camPos);
    this.sky.update(dt, camPos);
    // Sturm
    const z = frame.zone;
    this.storm.mesh.visible = frame.phase !== Phase.Bus;
    this.storm.update(dt, z.cx, z.cz, z.r);
    // Luftschiff
    this.airship.visible = frame.phase === Phase.Bus;
    if (this.airship.visible) {
      const [bx, by, bz] = this.busPos(frame);
      this.airship.position.set(bx, by + 8, bz);
      this.airship.rotation.y = Math.atan2(-(s.bus.x1 - s.bus.x0), -(s.bus.z1 - s.bus.z0));
      const prop = this.airship.getObjectByName('prop');
      if (prop) prop.rotation.z += dt * 20;
    }
    this.blobs.begin();
    this.updateCharacters(dt, frame, cx, cy, cz);
    this.blobs.end();
    this.updateVehicles(frame);
    this.updateProjectiles(frame);
    this.updateGhost();
    this.smoke.update(dt, camPos, 1 - this.sky.night * 0.6);
    this.rings.update(dt);
    for (const [id, q] of this.says) if ((q.t -= dt) <= 0) this.says.delete(id);
    for (const p of this.pings) p.t -= dt;
    if (this.pings.length && this.pings[0]!.t <= 0) this.pings.shift();
    // Staub beim Sprinten, Rutschen und Landen
    if (alive && s.predicting) {
      const b = s.pred;
      const g = b.mode === Mode.Ground || b.mode === Mode.Slide;
      const sp = Math.hypot(b.vx, b.vz);
      if (g && !this.lastGround) this.smoke.ring(cx, cy, cz, 7, 1.8, 0.35, 0xcfc4ae, 0.6);
      if (b.mode === Mode.Slide || (g && sp > 7 && Math.random() < dt * 9)) this.smoke.puff(cx, cy + 0.15, cz, b.mode === Mode.Slide ? 0.5 : 0.3, 0xcfc4ae, 0.5, { vy: 0.4, grow: 1.5, a: 0.4 });
      this.lastGround = g || b.mode === Mode.Climb || b.mode === Mode.Swim;
    }
    this.particles.update(dt);
    this.particles.setScale(window.innerHeight * 0.9);
    this.tracers.update(dt);
    this.flashes.update(dt);
    // Klang
    const f = this.camera.forward;
    audio.setListener(camPos.x, camPos.y, camPos.z, f.x, f.y, f.z);
    this.updateLoops(frame, mode);
    // HUD
    this.updateHud(dt, frame, cx, cy, cz);
    this.inv.render(self);
    this.heroes.render(self);
    if (this.mapView?.open) {
      this.mapView.draw({
        x: cx,
        z: cz,
        yaw: this.camera.yaw,
        zone: frame.zone,
        phase: frame.phase,
        bus: s.bus,
        marker: this.marker,
        mates: this.matePositions(frame).map((m) => ({ ...m, name: s.name(m.id) })),
      });
    }
    this.R.draw(this.scene, this.camera.cam);
    // Ende
    if (this.endTimer > 0) {
      this.endTimer -= dt;
      if (this.endTimer <= 0) this.finish();
    }
  }

  private busPos(f: Frame): [number, number, number] {
    const b = this.session.bus;
    const t = clamp((f.busT + (this.session.serverTick() - f.tick) / TICK_RATE) / b.duration, 0, 1);
    return [b.x0 + (b.x1 - b.x0) * t, BUS_HEIGHT, b.z0 + (b.z1 - b.z0) * t];
  }

  private updateCharacters(dt: number, frame: Frame, cx: number, cy: number, cz: number): void {
    const s = this.session;
    const self = s.self;
    const seen = new Set<number>();
    this.crowd.begin();
    // Andere Spieler nach Entfernung sortiert; die nächsten bekommen volle Figuren
    const list: { p: NetPlayer; d: number }[] = [];
    for (const np of frame.players) {
      const p = s.remote(np.id);
      if (!p) continue;
      if (p.mode === Mode.Bus) continue;
      const d = Math.hypot(p.x - cx, p.z - cz);
      list.push({ p, d });
    }
    list.sort((a, b) => a.d - b.d);
    const maxRigs = this.quality.maxRigs;
    let rigs = 0;
    for (const { p, d } of list) {
      seen.add(p.id);
      let v = this.remotes.get(p.id);
      if (!v) {
        v = { rig: null, lastX: p.x, lastZ: p.z, speed: 0, stepT: 0, lastSeen: 0 };
        this.remotes.set(p.id, v);
      }
      const sp = Math.hypot(p.x - v.lastX, p.z - v.lastZ) / Math.max(dt, 0.001);
      v.speed = lerp(v.speed, Math.min(sp, 30), 0.25);
      v.lastX = p.x;
      v.lastZ = p.z;
      if (p.mode === Mode.Dead || p.mode === Mode.Hide) {
        if (v.rig) v.rig.root.visible = false;
        continue;
      }
      const full = rigs < maxRigs && d < 140;
      if (full) {
        rigs++;
        // Heldenwechsel (Riftecho): Figur neu aufbauen
        if (v.rig && v.hero !== p.hero) {
          v.rig.dispose();
          v.rig = null;
        }
        if (!v.rig) {
          const ros = s.roster.get(p.id);
          v.rig = new CharacterRig(heroCos(ros?.cos ?? { outfit: 0, hat: 0, back: 0, glider: 0, pickaxe: 0, skin: 2, wrap: 0, victory: 0 }, p.hero));
          v.hero = p.hero;
          this.scene.add(v.rig.root);
        }
        v.rig.root.visible = true;
        v.rig.update(this.netToChar(p, v.speed), dt);
        if (d < 60 && p.mode !== Mode.Vehicle) this.blobs.add(p.x, s.world!.groundAt(p.x, p.z, 0.2, p.y + 0.4).h, p.z, p.y);
        // Schritte
        if ((p.mode === Mode.Ground || p.mode === Mode.Downed) && v.speed > 2 && d < 45) {
          v.stepT -= dt * (v.speed / 3.2);
          if (v.stepT <= 0) {
            v.stepT = 1;
            audio.play('step', [p.x, p.y, p.z], p.flags & PF.Crouch ? 0.3 : 0.8);
          }
        }
      } else {
        if (v.rig) v.rig.root.visible = false;
        const ros = s.roster.get(p.id);
        const col = OUTFITS[heroOutfit(p.hero, ros?.cos.outfit ?? 0)]?.colors[0] ?? 0x8888ff;
        if (d < this.quality.viewDistance) this.crowd.add(p.x, p.y, p.z, p.h, col, p.mode === Mode.Freefall || p.mode === Mode.Swim);
      }
    }
    for (const [id, v] of this.remotes) {
      if (!seen.has(id)) {
        v.rig?.dispose();
        this.remotes.delete(id);
      }
    }
    this.crowd.end();
    // Eigene Figur
    if (self && self.alive && self.body.mode !== Mode.Dead && self.body.mode !== Mode.Bus) {
      if (this.selfRig && this.selfHero !== self.hero) {
        this.selfRig.dispose();
        this.selfRig = null;
      }
      if (!this.selfRig) {
        this.selfRig = new CharacterRig(heroCos(s.roster.get(s.selfId)?.cos ?? profile.data.cos, self.hero));
        this.selfHero = self.hero;
        this.scene.add(this.selfRig.root);
      }
      this.selfRig.root.visible = self.body.mode !== Mode.Hide;
      const body = s.predicting ? s.pred : self.body;
      let px = cx,
        py = cy,
        pz = cz;
      if (s.predVehicle) {
        const v = s.vehicleRender(this.alpha)!;
        const c = Math.cos(v.yaw),
          sn = Math.sin(v.yaw);
        px = v.x + -0.5 * c + -0.2 * sn;
        pz = v.z - -0.5 * sn + -0.2 * c;
        py = v.y + 0.75 - 0.75;
      }
      const hv = Math.hypot(body.vx, body.vz);
      const sel = self.slots[self.sel];
      const yaw = this.facingYaw(body.mode, hv, body.vx, body.vz);
      const st: CharState = {
        x: px,
        y: s.predVehicle ? py : py,
        z: pz,
        yaw,
        pitch: this.camera.pitch,
        mode: body.mode,
        crouch: body.crouch,
        speed: hv,
        aiming: this.input.state.aim,
        firing: this.input.state.fire,
        building: self.build,
        reloading: self.reloadT > 0,
        using: self.useT > 0,
        reviving: self.reviveT > 0,
        emote: -1,
        weapon: self.build ? -2 : sel ? sel.id : -1,
        rarity: sel ? sel.rarity : 0,
        vy: body.vy,
      };
      // Emote der eigenen Figur wird lokal aus dem Emote-Ereignis gemerkt
      st.emote = this.selfEmote;
      if (hv > 0.5 || this.input.state.fire || this.input.state.jump) this.selfEmote = -1;
      // Figur durchsichtig, wenn die Kamera sehr nah ist (Zielen in engen Räumen)
      this.selfRig.update(st, dt);
      if (st.mode !== Mode.Vehicle && st.mode !== Mode.Hide) this.blobs.add(st.x, s.world!.groundAt(st.x, st.z, 0.2, st.y + 0.4).h, st.z, st.y);
      // Schritte
      if ((body.mode === Mode.Ground || body.mode === Mode.Downed) && hv > 2) {
        this.stepT -= dt * (hv / 3.2);
        if (this.stepT <= 0) {
          this.stepT = 1;
          audio.play('step', null, body.crouch ? 0.25 : 0.55);
        }
      }
    } else if (this.selfRig) {
      this.selfRig.root.visible = false;
    }
  }

  private selfEmote = -1;

  private facingYaw(mode: Mode, hv: number, vx: number, vz: number): number {
    // Beim Laufen ohne Waffe/Ziel in Laufrichtung schauen, sonst zur Kamera
    const self = this.session.self;
    const armed = !!self && (self.sel > 0 || self.build);
    if ((mode === Mode.Freefall || mode === Mode.Glide || mode === Mode.Zip || mode === Mode.Swim || mode === Mode.Slide || (!armed && !this.input.state.aim)) && hv > 1.5) {
      return Math.atan2(-vx, -vz);
    }
    return this.camera.yaw;
  }

  private netToChar(p: NetPlayer, speed: number): CharState {
    const moving = speed > 1.5;
    const mode = p.mode;
    let yaw = p.yaw;
    if ((mode === Mode.Freefall || mode === Mode.Glide || mode === Mode.Swim) && moving) yaw = p.yaw;
    return {
      x: p.x,
      y: p.y,
      z: p.z,
      yaw,
      pitch: p.pitch,
      mode,
      crouch: (p.flags & PF.Crouch) !== 0,
      speed,
      aiming: (p.flags & PF.Aim) !== 0,
      firing: (p.flags & PF.Fire) !== 0,
      building: (p.flags & PF.Build) !== 0,
      reloading: (p.flags & PF.Reload) !== 0,
      using: (p.flags & PF.Use) !== 0,
      reviving: (p.flags & PF.Revive) !== 0,
      emote: p.emote,
      weapon: p.weapon === -2 ? -2 : p.weapon,
      rarity: p.rarity,
      vy: 0,
    };
  }

  private updateVehicles(frame: Frame): void {
    const s = this.session;
    const seen = new Set<number>();
    for (const nv of frame.vehicles) {
      seen.add(nv.id);
      let g = this.vehicles.get(nv.id);
      if (!g) {
        g = makeBuggy();
        this.scene.add(g);
        this.vehicles.set(nv.id, g);
      }
      const own = s.predVehicle && s.predVehicle.id === nv.id;
      const v = own ? s.vehicleRender(this.alpha)! : s.vehicle(nv.id);
      if (!v) continue;
      g.position.set(v.x, v.y, v.z);
      g.rotation.set(0, v.yaw, 0);
      // Neigung aus dem Gelände
      const t = getTerrain();
      const fx = -Math.sin(v.yaw),
        fz = -Math.cos(v.yaw);
      const hf = t.height(v.x + fx * 1.4, v.z + fz * 1.4),
        hb = t.height(v.x - fx * 1.4, v.z - fz * 1.4);
      const rx = Math.cos(v.yaw),
        rz = -Math.sin(v.yaw);
      const hr = t.height(v.x + rx, v.z + rz),
        hl = t.height(v.x - rx, v.z - rz);
      if (v.y - t.height(v.x, v.z) < 0.4) {
        g.rotation.x = Math.atan2(hf - hb, 2.8);
        g.rotation.z = -Math.atan2(hr - hl, 2) * 0.8;
      }
      g.children.forEach((c) => {
        if (c.name === 'wheel') c.rotation.x += v.speed * 0.03;
      });
    }
    for (const [id, g] of this.vehicles) {
      if (!seen.has(id)) {
        g.removeFromParent();
        this.vehicles.delete(id);
      }
    }
  }

  private updateProjectiles(frame: Frame): void {
    const seen = new Set<number>();
    for (const p of frame.projectiles) {
      seen.add(p.id);
      let o = this.projectiles.get(p.id);
      if (!o) {
        const pm = WEAPONS[p.weapon]?.model;
        if (p.weapon === SUPPLY_DROP) {
          toast('📦 Versorgungskiste im Anflug!', 3500);
          audio.play('chest', null, 0.6);
        }
        o = p.weapon === SUPPLY_DROP ? makeSupply() : p.weapon === GRENADE_ID ? makeGrenade() : pm === 'crossbow' ? makeBolt() : pm === 'gl' ? makeShell() : makeRocket();
        this.scene.add(o);
        this.projectiles.set(p.id, o);
        o.position.set(p.x, p.y, p.z);
      }
      const prev = o.position.clone();
      o.position.lerp(new THREE.Vector3(p.x, p.y, p.z), 0.5);
      if (p.weapon === SUPPLY_DROP) o.rotation.y += 0.004;
      else if (p.weapon !== GRENADE_ID) {
        o.lookAt(prev);
        const pm = WEAPONS[p.weapon]?.model;
        if (pm === 'gl') this.particles.emit(o.position.x, o.position.y, o.position.z, 1, 0x9a9488, 0.6, 0.5, 0.22, -0.5);
        else if (pm !== 'crossbow') this.particles.emit(o.position.x, o.position.y, o.position.z, 1, 0xffa040, 1, 0.4, 0.35, -1);
      } else o.rotation.x += 0.3;
    }
    for (const [id, o] of this.projectiles) {
      if (!seen.has(id)) {
        o.removeFromParent();
        this.projectiles.delete(id);
      }
    }
  }

  private updateGhost(): void {
    const s = this.session.self;
    const show = !!s && s.build && s.alive && this.session.predicting;
    this.ghost.visible = show;
    if (!show || !s) return;
    const b = this.session.pred;
    const pl = computePlacement(s.buildPiece, b.x, b.y, b.z, this.camera.yaw, this.camera.pitch);
    const enough = s.mats[s.buildMat]! >= BUILD_COST || s.mats.some((m) => m >= BUILD_COST);
    (this.ghost.material as THREE.MeshBasicMaterial).color.setHex(enough ? 0x3ff2ff : 0xff4a6a);
    if (pl.kind === Kind.BRamp || pl.kind === Kind.BRoof) {
      const rise = pl.hy * 2;
      this.ghost.position.set(pl.x, pl.y, pl.z);
      const ang = [0, -Math.PI / 2, Math.PI, Math.PI / 2][pl.dir]!;
      this.ghost.rotation.set(0, ang, Math.atan2(rise, 4));
      this.ghost.scale.set(Math.hypot(rise, 4), 0.2, 4);
    } else {
      this.ghost.rotation.set(0, 0, 0);
      this.ghost.position.set(pl.x, pl.y, pl.z);
      this.ghost.scale.set(pl.hx * 2, pl.hy * 2, pl.hz * 2);
    }
  }

  private updateLoops(frame: Frame, mode: Mode): void {
    const self = this.session.self;
    const zip = mode === Mode.Zip;
    const falling = mode === Mode.Freefall || mode === Mode.Glide || zip;
    const sp = self ? (zip ? 20 : Math.abs(self.body.vy)) : 0;
    audio.loop('wind', falling ? clamp(sp / 50, 0.15, 0.6) : 0, sp / 50);
    audio.loop('airship', frame.phase === Phase.Bus ? 0.25 : 0);
    const out = self ? Math.hypot(self.body.x - frame.zone.cx, self.body.z - frame.zone.cz) > frame.zone.r : false;
    const near = self ? Math.abs(Math.hypot(self.body.x - frame.zone.cx, self.body.z - frame.zone.cz) - frame.zone.r) : 999;
    audio.loop('storm', frame.phase === Phase.Play ? (out ? 0.5 : clamp(1 - near / 60, 0, 0.35)) : 0);
    audio.loop('engine', mode === Mode.Vehicle && self?.seat === 0 ? 0.25 : 0, this.session.predVehicle ? Math.abs(this.session.predVehicle.speed) / 25 : 0);
    audio.loop('rain', this.sky.weather === 1 ? 0.3 : 0);
    // Natur (Vögel, Blätter) am Boden, im Sturm und im Fahrzeug ausgeblendet
    const calm = frame.phase === Phase.Play && !out && !falling && mode !== Mode.Vehicle && this.sky.weather !== 1;
    audio.loop('ambient', calm ? 0.35 * clamp(near / 60, 0, 1) : 0);
  }

  private matePositions(frame: Frame): { x: number; z: number; id: number }[] {
    const out: { x: number; z: number; id: number }[] = [];
    for (const p of frame.players) if (p.flags & PF.Team && p.mode !== Mode.Dead) out.push({ x: p.x, z: p.z, id: p.id });
    return out;
  }

  private supplyIn = 0;
  private supplies: NonNullable<Session['world']>['pieces'] = [];

  private updateHud(dt: number, frame: Frame, cx: number, cy: number, cz: number): void {
    const hud = this.hud;
    if (!hud) return;
    const s = this.session;
    const self = s.self;
    const mates: MateInfo[] = [];
    if ((s.config?.teamSize ?? 1) > 1) {
      for (const r of s.roster.values()) {
        if (r.team !== s.team || r.id === s.selfId) continue;
        const p = frame.players.find((q) => q.id === r.id);
        mates.push({ id: r.id, name: r.name, hp: p ? p.hp : 0, shield: p ? p.shield : 0, downed: p?.mode === Mode.Downed, dead: !p || p.mode === Mode.Dead });
      }
    }
    const interact = self ? this.interactText(self.interact, self.interactId) : null;
    const mode = self?.body.mode ?? Mode.Bus;
    const w = self ? weapon(self.slots[self.sel]!.id) : undefined;
    const moving = self ? Math.hypot(self.body.vx, self.body.vz) > 1 : false;
    let spread = w && !self?.build ? (this.input.state.aim ? w.spreadAim : w.spreadHip) + (moving ? w.spreadMove : 0) : 0.01;
    if (mode === Mode.Air) spread += 0.03;
    const [bjx, , bjz] = this.busPos(frame);
    const canJump = frame.phase === Phase.Bus && frame.busT > 3 && bjx > 60 && bjz > 60 && bjx < MAP_SIZE - 60 && bjz < MAP_SIZE - 60;
    if (canJump && !this.announcedJump && mode === Mode.Bus) {
      this.announcedJump = true;
      hud.big('Abspringen möglich', this.isTouch ? 'Tippe auf „Abspringen“' : `${keyLabel(settings.data.keys.jump)} drücken`, 3);
    }
    hud.update(
      {
        self,
        x: cx,
        z: cz,
        yaw: this.camera.yaw,
        zone: frame.zone,
        alive: frame.alive,
        phase: frame.phase,
        busCanJump: canJump,
        interact,
        spectating: self && !self.alive ? s.name(frame.viewId) : null,
        mates,
        fps: this.fps,
        ping: s.ping,
        online: this.opts.online,
        matchTime: this.matchTime,
        touch: this.isTouch,
        build: s.config?.build !== false,
        bleed: mode === Mode.Downed,
        spread,
        showCross: !!self && self.alive && mode !== Mode.Bus && mode !== Mode.Freefall && mode !== Mode.Glide && !(mode === Mode.Vehicle && self.seat === 0),
        bus: s.bus,
        marker: this.marker,
        matesPos: this.matePositions(frame),
        mode: s.config?.mode ?? 'br',
        respawnBy: this.killedBy,
        board: isLive(s.config?.mode ?? 'br') ? this.liveBoard() : null,
      },
      dt,
    );
    // Namensschilder Teamkameraden + Markierung
    const tags: { x: number; y: number; text: string; cls: string }[] = [];
    for (const p of frame.players) {
      if (!(p.flags & PF.Team) || p.mode === Mode.Dead || p.mode === Mode.Bus) continue;
      const r = s.remote(p.id);
      if (!r) continue;
      const sc = this.project(r.x, r.y + r.h + 0.5, r.z);
      if (!sc) continue;
      const d = Math.round(Math.hypot(r.x - cx, r.z - cz));
      tags.push({ x: sc[0], y: sc[1], text: `${s.name(p.id)}${d > 12 ? ` · ${d} m` : ''}${p.mode === Mode.Downed ? ' ✚' : ''}`, cls: `tagname mate-tag ${p.mode === Mode.Downed ? 'downed' : ''}` });
    }
    if (this.marker) {
      const y = getTerrain().height(this.marker.x, this.marker.z) + 3;
      const sc = this.project(this.marker.x, y, this.marker.z);
      if (sc) tags.push({ x: sc[0], y: sc[1], text: `▼ ${Math.round(Math.hypot(this.marker.x - cx, this.marker.z - cz))} m`, cls: 'marker' });
    }
    for (const [id, q] of this.says) {
      const r = id === s.selfId ? { x: cx, y: cy, z: cz, h: PLAYER_HEIGHT } : s.remote(id);
      const sc = r ? this.project(r.x, r.y + r.h + 0.9, r.z) : null;
      if (sc) tags.push({ x: sc[0], y: sc[1], text: q.text, cls: 'marker say' });
    }
    for (const p of this.pings) {
      const sc = this.project(p.x, p.y + 0.5, p.z);
      if (sc) tags.push({ x: sc[0], y: sc[1], text: `${p.k === 1 ? '⚠' : '▼'} ${p.text} ${Math.round(Math.hypot(p.x - cx, p.z - cz))} m`, cls: `marker ping k${p.k}` });
    }
    // Echte Mitspieler auf der Live-Insel und Wächter: Name über dem Kopf, wenn sichtbar
    const live = isLive(s.config?.mode ?? 'br');
    for (const p of frame.players) {
      if (p.flags & PF.Team || p.mode === Mode.Dead) continue;
      const ro = s.roster.get(p.id);
      if (p.mode === Mode.Hide || !ro || !(ro.npc || (live && !ro.bot))) continue;
      const r = s.remote(p.id);
      if (!r) continue;
      const d = Math.hypot(r.x - cx, r.z - cz);
      if (d > (ro.npc ? 45 : 70)) continue;
      if ((this.session.latest!.tick + p.id) % 6 === 0 || !this.seen.has(p.id)) this.seen.set(p.id, s.world!.lineOfSight(this.camera.cam.position.x, this.camera.cam.position.y, this.camera.cam.position.z, r.x, r.y + 1.5, r.z));
      if (!this.seen.get(p.id)) continue;
      const sc = this.project(r.x, r.y + r.h + 0.45, r.z);
      if (sc) tags.push({ x: sc[0], y: sc[1], text: ro.npc ? `☠ ${ro.name}` : ro.name, cls: ro.npc ? 'tagname boss' : 'tagname live-tag' });
    }
    // Versorgungskisten: fallend und gelandet (noch zu)
    for (const p of frame.projectiles) {
      if (p.weapon !== SUPPLY_DROP) continue;
      const sc = this.project(p.x, p.y + 6, p.z);
      if (sc) tags.push({ x: sc[0], y: sc[1], text: `📦 Versorgung · ${Math.round(Math.hypot(p.x - cx, p.z - cz))} m`, cls: 'marker' });
    }
    // Riftsplitter ausgeschiedener Teammitglieder
    for (const it of s.items.values()) {
      if (it.kind !== DropKind.Card || it.item === s.selfId || s.roster.get(it.item)?.team !== s.team) continue;
      const sc = this.project(it.x, it.y + 1.6, it.z);
      if (sc) tags.push({ x: sc[0], y: sc[1], text: `💠 ${s.name(it.item)} · ${Math.round(Math.hypot(it.x - cx, it.z - cz))} m`, cls: 'marker' });
    }
    const wld = s.world;
    if (wld) {
      // alle Bauteile nur zweimal je Sekunde durchsehen
      if (--this.supplyIn <= 0) {
        this.supplyIn = 30;
        this.supplies = wld.pieces.filter((p) => p && p.alive && p.kind === Kind.Chest && p.style === SUPPLY_STYLE);
      }
      for (const p of this.supplies) {
        if (!p.alive || p.state) continue;
        const sc = this.project(p.x, p.y + 1.6, p.z);
        if (sc) tags.push({ x: sc[0], y: sc[1], text: `📦 ${Math.round(Math.hypot(p.x - cx, p.z - cz))} m`, cls: 'marker' });
      }
    }
    // Deduktion (Sherlock Holmes): Gegner im Umkreis durch Wände
    if (self && self.abilT > 0 && HEROES[self.hero]?.ability === Ability.Deduction) {
      for (const p of frame.players) {
        if (p.flags & PF.Team || p.mode === Mode.Dead || p.mode === Mode.Bus) continue;
        const r = s.remote(p.id);
        if (!r) continue;
        const d = Math.hypot(r.x - cx, r.z - cz);
        if (d > 80) continue;
        const sc = this.project(r.x, r.y + r.h + 0.4, r.z);
        if (sc) tags.push({ x: sc[0], y: sc[1], text: `🔍 ${Math.round(d)} m`, cls: 'marker reveal' });
      }
    }
    hud.tags(tags);
    this.heroHud.update(self, this.isTouch, this.pad.connected);
    if (this.isTouch && self) {
      const hd = HEROES[self.hero] ?? HEROES[0]!;
      this.touch.setAbility(hd.icon, '#' + hd.color.toString(16).padStart(6, '0'), self.abilCd > 0 ? 1 - self.abilCd / hd.cd : 1);
    }
    // Touch-Kontext
    if (this.isTouch && self) {
      this.touch.setContext({
        // Knopf nennt die Handlung (vorher stand beim Fahrzeug nur „Rift-Buggy“ da und sah nicht wie ein Knopf zum Einsteigen aus)
        interact: interact ? (interact.startsWith('Einsteigen') ? 'Einsteigen' : interact.replace('Aufheben: ', '')) : null,
        building: self.build,
        buildEnabled: !!s.config?.build,
        falling: mode === Mode.Freefall || mode === Mode.Glide,
        vehicle: mode === Mode.Vehicle,
        driver: mode === Mode.Vehicle && self.seat === 0,
        hidden: mode === Mode.Hide || mode === Mode.Zip,
        downed: mode === Mode.Downed,
        weapon: !!w && self.sel > 0,
        dead: !self.alive || mode === Mode.Dead,
        bus: mode === Mode.Bus && canJump,
        piece: self.buildPiece,
        mat: self.buildMat,
      });
    }
    // Ausgeschieden → Zuschauerliste pflegen
    if (self && !self.alive) this.spectList = frame.players.filter((p) => p.mode !== Mode.Dead).map((p) => p.id);
    if (self && self.body.mode !== this.lastSelfMode) {
      if (self.body.mode === Mode.Vehicle && self.seat === 0 && !this.driveHint) {
        this.driveHint = true;
        hud.big('Du fährst!', this.isTouch ? 'Stick: Gas und Lenken · zurückziehen: Bremse · » Turbo' : this.pad.connected ? 'Stick oder RT: Gas · LT: Bremse · Stick drücken: Turbo' : `${keyLabel(settings.data.keys.forward)}/${keyLabel(settings.data.keys.back)} Gas und Bremse · ${keyLabel(settings.data.keys.sprint)} Turbo`, 4);
      }
      if (self.body.mode === Mode.Downed) hud.big('Niedergeschlagen', 'Kriech zu deinem Team!', 3);
      this.lastSelfMode = self.body.mode;
    }
  }

  /** Echte Mitspieler der Live-Insel (für die kleine Liste) */
  private liveBoard(): { name: string; me: boolean }[] {
    const s = this.session;
    const out: { name: string; me: boolean }[] = [];
    for (const r of s.roster.values()) if (!r.bot || r.id === s.selfId) out.push({ name: r.name, me: r.id === s.selfId });
    return out.sort((a, b) => Number(b.me) - Number(a.me));
  }

  private interactText(code: number, id: number): string | null {
    const k = this.isTouch ? '' : '';
    switch (code) {
      case 1: {
        const it = this.session.items.get(id);
        return it ? `${k}Aufheben: ${itemName(it.item)}` : 'Aufheben';
      }
      case 2: {
        const p = this.session.world?.pieces[id];
        return p?.state ? 'Tür schließen' : 'Tür öffnen';
      }
      case 3:
        return 'Riftkiste öffnen';
      case 4:
        return 'Munitionskiste öffnen';
      case 5:
        return 'Einsteigen: Rift-Buggy';
      case 6:
        return 'Aussteigen';
      case 7:
        return `Wiederbeleben (halten): ${this.session.name(id)}`;
      case 8: {
        const c = this.session.self?.coins ?? 0;
        return c >= VENDING_COST ? `Riftautomat: Waffe ziehen (${VENDING_COST})` : `Riftautomat: ${c}/${VENDING_COST} Münzen`;
      }
      case 9: {
        const c = this.session.self?.upCost ?? -1;
        return c < 0 ? 'Werkbank: Waffe in die Hand nehmen' : `Waffe aufwerten (${c})`;
      }
      case 10:
        return 'Seilrutsche nehmen';
      case 11:
        return 'Verstecken';
      case 12:
        return 'Versteck verlassen';
      default:
        return null;
    }
  }

  private project(x: number, y: number, z: number): [number, number] | null {
    const v = this.tmpV.set(x, y, z).project(this.camera.cam);
    if (v.z > 1 || v.z < -1) return null;
    return [(v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight];
  }

  // ---------------- Ereignisse ----------------

  /** gespielte Sekunden */
  get played(): number {
    return this.matchTime;
  }

  private onEvents(evs: MatchEvent[], frame: Frame): void {
    if (!this.worldReady) return;
    const s = this.session;
    const me = s.selfId;
    for (const e of evs) {
      switch (e.t) {
        case 'shot': {
          const own = e.pid === me;
          const w = WEAPONS[e.w];
          // Einschlag eines Bolzens (kein Schütze): nur Splitter
          if (e.pid === NO_SHOOTER) {
            this.particles.emit(e.ex, e.ey, e.ez, 5, e.hit >= 2 ? 0xff5a6a : 0xe8d8b0, 3, 0.4, 0.12, 6);
            break;
          }
          const rig = own ? this.selfRig : this.remotes.get(e.pid)?.rig;
          const mz = rig?.root.visible ? rig.muzzle : new THREE.Vector3(e.ox, e.oy, e.oz);
          if (e.w !== 100 && w && !w.projectile) this.tracers.add(mz.x, mz.y, mz.z, e.ex, e.ey, e.ez, e.hit >= 2 ? 0xffb0a0 : 0xfff2b0);
          if (!own) {
            if (e.w === 100) audio.play('swing', [e.ox, e.oy, e.oz], 0.7);
            else if (w) {
              audio.play(w.model === 'launcher' ? 'rocket' : (w.model as SoundName), [e.ox, e.oy, e.oz]);
              this.flashes.flash(mz.x, mz.y, mz.z, 0.18, 0xffd27a, 0.05);
            }
            rig?.kick();
          }
          if (e.hit === 1) {
            this.particles.emit(e.ex, e.ey, e.ez, e.w === 100 ? 6 : 4, 0xe8d8b0, 3, 0.4, 0.12, 6);
            if (e.w === 100) audio.play('pickaxe', [e.ex, e.ey, e.ez]);
          } else if (e.hit >= 2) this.particles.emit(e.ex, e.ey, e.ez, 6, e.hit === 3 ? 0xffe14a : 0xff5a6a, 3, 0.35, 0.12, 4);
          break;
        }
        case 'dmg': {
          this.hud?.hitMarker(e.head);
          audio.play(e.head ? 'headshot' : 'hit', null, 0.8);
          const sc = this.project(e.x, e.y, e.z);
          if (sc) this.hud?.damageNumber(sc[0] + (Math.random() - 0.5) * 30, sc[1], e.amt, e.head, e.shield);
          break;
        }
        case 'hurt': {
          const self = s.self?.body;
          if (self) {
            const a = Math.atan2(e.fx - self.x, -(e.fz - self.z)) + this.camera.yaw;
            this.hud?.hurtFrom(a);
          }
          audio.play('hurt', null, 0.5);
          this.camera.shake = Math.max(this.camera.shake, 0.25);
          this.input.vibrate(30);
          break;
        }
        case 'pieceKill': {
          const p = s.world?.pieces[e.id];
          const color = p ? ([0xc8955a, 0xa9a9b3, 0x7d8fa3][p.mat] ?? 0xaaaaaa) : 0xaaaaaa;
          this.particles.emit(e.x, e.y, e.z, 10, color, 5, 0.8, 0.22, 12, 2);
          if (Math.hypot(e.x - frame.zone.cx, 0) >= 0) for (let i = 0; i < 4; i++) this.smoke.puff(e.x + (Math.random() - 0.5) * 2, e.y + (Math.random() - 0.5), e.z + (Math.random() - 0.5) * 2, 1.1, color, 0.7, { grow: 1.2, a: 0.5 });
          audio.play(p && p.mat === 2 ? 'harvestMetal' : p && p.mat === 1 ? 'harvestStone' : 'harvestWood', [e.x, e.y, e.z], 0.8);
          break;
        }
        case 'boom': {
          this.flashes.flash(e.x, e.y, e.z, e.r * 0.55, 0xffd080, 0.16, 3);
          this.smoke.blast(e.x, e.y, e.z, e.r);
          this.rings.add(e.x, e.y + 0.3, e.z, e.r * 0.4, 0xffc070, 0.35, 5);
          this.particles.emit(e.x, e.y, e.z, 40, 0xff8a3a, 9, 0.9, 0.5, 6, 3);
          audio.play('explosion', [e.x, e.y, e.z]);
          const c = this.camera.cam.position;
          const d = Math.hypot(c.x - e.x, c.y - e.y, c.z - e.z);
          this.camera.shake = Math.max(this.camera.shake, clamp(1.2 - d / 40, 0, 1));
          break;
        }
        case 'sfx': {
          const name = SFX_MAP[e.k];
          if (!name) break;
          const own = e.pid === me;
          audio.play(name, own ? null : [e.x, e.y + 1, e.z], own ? 0.7 : 1);
          if (e.k === Sfx.Build) this.particles.emit(e.x, e.y + 1, e.z, 4, 0x3ff2ff, 2, 0.3, 0.2, 0);
          if (e.k === Sfx.Splash) this.particles.emit(e.x, WATER_LEVEL, e.z, 16, 0xbfe9ff, 4, 0.8, 0.25, 9, 3);
          break;
        }
        case 'feed':
          this.onFeed(e);
          break;
        case 'elim':
          if (e.pid === me) this.onEliminated(e.place, e.killer);
          break;
        case 'ping': {
          const own = e.pid === me;
          const text = e.k === 1 ? 'Gegner!' : e.k === 2 ? itemName(e.item) : own ? '' : s.name(e.pid);
          this.pings = this.pings.filter((p) => Math.hypot(p.x - e.x, p.z - e.z) > 3);
          this.pings.push({ x: e.x, y: e.y, z: e.z, k: e.k, text, t: 9 });
          audio.play(e.k === 1 ? 'zoneWarn' : 'click', null, e.k === 1 ? 0.5 : 1);
          if (!own) this.hud?.feed(`${s.name(e.pid)}: ${e.k === 1 ? 'Gegner gesichtet' : e.k === 2 ? `hier liegt ${itemName(e.item)}` : 'dorthin'}`, false);
          break;
        }
        case 'chat': {
          const c = CHAT[e.k];
          if (!c) break;
          const text = `${c.icon} ${c.text}`;
          this.says.set(e.pid, { text, t: 4 });
          this.hud?.feed(`${s.name(e.pid)}: ${text}`, e.pid === me);
          audio.play('click', null, 0.9);
          break;
        }
        case 'fx':
          if (e.k === 0) {
            this.rings.add(e.x, e.y + 0.4, e.z, 0.8, 0x4fd0ff, 0.45, 6);
            this.rings.add(e.x, e.y + 1, e.z, 0.5, 0xdff6ff, 0.35, 7, false);
            this.smoke.ring(e.x, e.y, e.z, 14, 9, 0.9, 0xbfe9ff, 0.6);
            audio.play('pad', [e.x, e.y, e.z]);
          } else if (e.k === 1) {
            this.smoke.screen(e.x, e.y, e.z, SMOKE_TIME);
            audio.play('glide', [e.x, e.y, e.z]);
          } else if (e.k === 2) {
            for (let i = 0; i < 4; i++) this.rings.add(e.x, e.y + 0.4 + i * 1.6, e.z, 1 + i * 0.25, i % 2 ? 0x3ff2ff : 0xb64bff, 0.8 + i * 0.15, 1.2);
            this.particles.emit(e.x, e.y + 1, e.z, 40, 0xb64bff, 7, 0.9, 0.2, -3, 5);
          } else {
            this.particles.emit(e.x, e.y + 0.6, e.z, 26, 0xffd23f, 3.5, 0.8, 0.14, 3, 2);
            this.rings.add(e.x, e.y + 0.2, e.z, 0.6, 0xffd23f, 0.5, 3);
          }
          break;
        case 'card':
          this.hud?.feed(`${s.name(e.by)} hat den Riftsplitter von ${s.name(e.pid)} geholt`, e.pid === me || e.by === me);
          if (e.pid === me) this.hud?.big('Splitter geborgen!', 'Du kehrst gleich zurück', 3);
          break;
        case 'revived':
          if (e.by !== e.pid) this.hud?.feed(`${s.name(e.by)} hat ${s.name(e.pid)} zurückgeholt`, e.pid === me || e.by === me);
          if (e.pid === me) this.hud?.big(e.by === e.pid ? 'Weiter geht’s!' : 'Du bist zurück!', '', 1.6);
          break;
        case 'anomaly': {
          const a = ANOMALIES[e.k];
          if (!a) break;
          this.hud?.big(`Riftanomalie: ${a.name}`, a.text, 4.5);
          this.hud?.feed(`Riftanomalie: ${a.name}`, true);
          audio.play('zoneWarn', null, 0.8);
          break;
        }
        case 'zone': {
          const z = frame.zone;
          if (z.shrinking && !this.lastZoneShrink) {
            this.hud?.big('Der Sturm zieht zu!', 'Begib dich in die sichere Zone', 3);
            audio.play('zoneWarn');
          } else if (!z.shrinking && z.phase === 0) {
            this.hud?.big('Sturm erkannt', 'Die erste sichere Zone ist auf der Karte markiert', 3.5);
            audio.play('zoneWarn');
          }
          this.lastZoneShrink = z.shrinking;
          break;
        }
        case 'phase':
          if (e.phase === Phase.Play && s.self?.body.mode === Mode.Bus) this.hud?.big('Abwurf!', '', 2);
          break;
        case 'emote':
          if (e.pid === me) this.selfEmote = e.id;
          break;
        case 'ability':
          this.onAbility(e);
          break;
        case 'hero': {
          const hd = HEROES[e.hero];
          if (!hd) break;
          if (e.pid === me) {
            this.hud?.big(`${hd.icon} ${hd.name}`, `${hd.world} · ${hd.abilityName}: ${hd.text}`, 3.5);
            audio.play('levelUp');
          } else if (s.roster.get(e.pid)?.team === s.team) this.hud?.feed(`${s.name(e.pid)} ist jetzt ${hd.name}`, false);
          const r = e.pid === me ? s.self?.body : s.remote(e.pid);
          if (r) this.particles.emit(r.x, r.y + 1, r.z, 26, 0xb64bff, 5, 0.9, 0.18, 2);
          break;
        }
        case 'end': {
          const win = e.winnerTeam === s.team;
          this.hud?.big(win ? 'SIEG IN DER RIFTZONE!' : 'Match beendet', win ? 'Du hast als Letzte·r überlebt' : `Gewonnen hat ${this.teamName(e.winnerTeam)}`, 6);
          audio.play(win ? 'victory' : 'defeat');
          if (win) {
            // Siegerpose aus dem Spind
            const anim = VICTORY_POSES[profile.data.cos.victory]?.anim ?? 'cheer';
            this.selfEmote = EMOTES.find((x) => x.anim === anim)?.id ?? 9;
          }
          break;
        }
        default:
          break;
      }
    }
  }

  /** Sichtbare und hörbare Rückmeldung einer Heldenfähigkeit */
  private onAbility(e: Extract<MatchEvent, { t: 'ability' }>): void {
    const s = this.session;
    const me = e.pid === s.selfId;
    const hd = HEROES.find((x) => x.ability === e.ab);
    const col = hd?.color ?? 0x3ff2ff;
    const P = this.particles;
    switch (e.ab) {
      case Ability.HeroStrike:
        P.emit(e.x, e.y + 0.3, e.z, 40, 0xd8d8e0, 9, 0.6, 0.2, 1);
        this.flashes.flash(e.x, e.y + 1, e.z, 7, 0xffe2a0, 0.12);
        audio.play('explosion', [e.x, e.y, e.z], 0.6);
        if (me) this.camera.shake = Math.max(this.camera.shake, 0.6);
        break;
      case Ability.CloudSomersault:
        P.emit(e.x, e.y + 0.2, e.z, 36, 0xffffff, 6, 1.1, 0.35, -1);
        audio.play('pad', [e.x, e.y, e.z]);
        break;
      case Ability.ArrowLeap:
        P.emit(e.x, e.y + 0.5, e.z, 18, col, 4, 0.5, 0.12, 2);
        audio.play('jump', [e.x, e.y, e.z]);
        break;
      case Ability.BullCharge:
        P.emit(e.x, e.y + 0.2, e.z, 24, 0x9a7a5a, 5, 0.7, 0.2, 2);
        audio.play('land', [e.x, e.y, e.z]);
        break;
      default:
        P.emit(e.x, e.y + 1, e.z, 28, col, 4, 0.9, 0.16, 1);
        audio.play(e.ab === Ability.RoundTable || e.ab === Ability.RiftShield ? 'shield' : 'heal', [e.x, e.y, e.z]);
    }
    if (me && hd) this.hud?.feed(`${hd.icon} ${hd.abilityName}`, true);
  }

  private teamName(team: number): string {
    const names = [...this.session.roster.values()].filter((r) => r.team === team).map((r) => r.name);
    return names.length ? names.join(' & ') : 'niemand';
  }

  private onFeed(e: Extract<MatchEvent, { t: 'feed' }>): void {
    const s = this.session;
    const me = s.selfId;
    const victim = s.name(e.victim);
    const killer = e.killer >= 0 ? s.name(e.killer) : '';
    const wn = e.w === 100 ? 'Spitzhacke' : e.w === 101 ? 'Rift-Buggy' : e.w === 103 ? HEROES[(e.killer === this.session.selfId ? this.session.self?.hero : this.session.remote(e.killer)?.hero) ?? 0]?.abilityName ?? 'Heldenkraft' : WEAPONS[e.w]?.short ?? '';
    let text: string;
    if (e.killer === me && s.roster.get(e.victim)?.npc && !e.knock) this.hud?.big(`${victim} besiegt`, 'Mythische Beute und Riftsiegel: dein Schild lädt sich auf', 4);
    if (e.knock) text = killer ? `${killer} hat ${victim} niedergeschlagen (${wn})` : `${victim} wurde niedergeschlagen`;
    else if (e.killer >= 0 && e.killer !== e.victim) text = `${killer} hat ${victim} ausgeschaltet${wn ? ` (${wn}${e.head ? ', Kopftreffer' : ''})` : ''}`;
    else text = `${victim} ist ausgeschieden ${CAUSE_TEXT[e.cause] ?? ''}`.trim();
    const mine = e.killer === me || e.victim === me;
    this.hud?.feed(text, mine);
    if (e.victim === me && !e.knock && rulesOf(s.config ?? {}).respawn !== 'none' && killer) this.killedBy = killer;
    if (e.killer === me && e.victim !== me && !s.roster.get(e.victim)?.npc) {
      this.hud?.big(e.knock ? `${victim} niedergeschlagen` : `${victim} ausgeschaltet`, '', 2);
      audio.play(e.knock ? 'knock' : 'elim');
    }
    // Im Team: Hinweis auf den Riftsplitter (Teamkameraden können ihn holen)
    if (e.victim === me && !e.knock && (s.config?.teamSize ?? 1) > 1 && rulesOf(s.config ?? {}).respawn === 'none') {
      setTimeout(() => {
        const card = [...s.items.values()].some((it) => it.kind === DropKind.Card && it.item === me);
        if (card && !this.eliminated) this.hud?.big('Ausgeschieden', 'Dein Team kann deinen 💠 Riftsplitter holen', 4);
      }, 300);
    }
  }

  private killedBy = '';

  private onEliminated(place: number, killer: number): void {
    if (this.eliminated) return;
    this.eliminated = true;
    const s = this.session;
    const by = killer >= 0 && killer !== s.selfId ? `Ausgeschaltet von ${s.name(killer)}` : 'Ausgeschieden';
    this.hud?.big(`#${place}`, by, 5);
    audio.play('defeat');
    this.touch.reset();
    // Ergebnis kommt erst am Matchende – wir zeigen nach kurzer Zeit den Ergebnisbildschirm
    this.endTimer = 4.5;
  }

  private onResults(_r: PlacementResult[], _winner: number): void {
    if (!this.ended && this.endTimer < 0) this.endTimer = 5.5;
  }

  /** Ergebnisbildschirm zeigen (Match läuft ggf. weiter, Zuschauen bleibt möglich). */
  private finish(): void {
    if (this.ended) return;
    this.ended = true;
    const s = this.session;
    let results = s.results;
    if (!results) {
      // Ausgeschieden vor Matchende: eigenes Teilergebnis bauen
      const self = s.self;
      results = [
        {
          id: s.selfId,
          name: s.name(s.selfId),
          team: s.team,
          bot: false,
          place: self?.place || 1,
          kills: self?.kills ?? 0,
          damage: self?.damage ?? 0,
          assists: 0,
          revives: 0,
          survived: Math.round(this.matchTime),
          built: 0,
          harvested: 0,
          headshots: 0,
          chests: 0,
          distance: 0,
          won: false,
        },
      ];
    }
    this.opts.onEnd(results, s.selfId, s.winnerTeam, s);
  }

  private fail(reason: string): void {
    if (this.ended) return;
    toast(reason, 4000);
    this.opts.onExit(reason);
  }

  // ---------------- Overlays ----------------

  private anyOverlay(): boolean {
    return !!this.mapView?.open || this.inv.open || this.wheel.open || this.heroes.open || this.paused;
  }

  private toggleOverlay(which: 'map' | 'inv' | 'emote' | 'chat' | 'hero'): void {
    const isOpen = which === 'map' ? !!this.mapView?.open : which === 'inv' ? this.inv.open : which === 'hero' ? this.heroes.open : this.wheel.open;
    this.closeOverlays(isOpen);
    if (isOpen) return;
    if (which === 'map') this.mapView?.show(true);
    else if (which === 'inv') this.inv.show(true);
    else if (which === 'hero') {
      if (!this.session.self) return;
      this.heroes.show(true);
    }
    else this.wheel.show(true, profile.data.emotes, which === 'chat');
    if (document.pointerLockElement) document.exitPointerLock();
    this.touch.reset();
  }

  /** relock = false: ein anderes Fenster öffnet gleich (z. B. Inventar → Riftecho), Maus nicht wieder einfangen */
  private closeOverlays(relock = true): void {
    this.mapView?.show(false);
    this.inv.show(false);
    this.heroes.show(false);
    this.wheel.show(false, []);
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
    if (this.paused) this.togglePause(false);
    if (relock && !this.isTouch && this.running) this.input.requestLock();
  }

  private togglePause(on: boolean): void {
    if (on === this.paused) return;
    this.paused = on;
    if (this.opts.transport instanceof LocalTransport) this.opts.transport.pause(on);
    if (on) {
      this.touch.reset();
      if (document.pointerLockElement) document.exitPointerLock();
      this.overlay = pauseMenu({
        online: this.opts.online,
        canSpectateLeave: !!this.session.self && !this.session.self.alive,
        onResume: () => this.closeOverlays(),
        onSettings: () => {
          this.overlay?.remove();
          this.overlay = null;
          this.opts.openSettings(() => {
            this.paused = false;
            this.togglePause(true);
          });
        },
        onLeave: () => {
          this.overlay?.remove();
          this.overlay = null;
          this.leave();
        },
      });
      this.uiRoot.appendChild(this.overlay);
    } else {
      this.overlay?.remove();
      this.overlay = null;
      this.camera.baseFov = settings.data.fov;
      this.camera.reducedMotion = settings.data.reducedMotion;
      this.applyQuality(this.R.profile);
      if (!this.isTouch) this.input.requestLock();
    }
  }

  private placeMarker(): void {
    const c = this.camera;
    const w = this.session.world;
    if (!w) return;
    const hit = w.raycast(c.pivot.x, c.pivot.y, c.pivot.z, c.forward.x, c.forward.y, c.forward.z, 600);
    const x = c.pivot.x + c.forward.x * hit.t,
      z = c.pivot.z + c.forward.z * hit.t;
    this.marker = { x: clamp(x, 0, MAP_SIZE), z: clamp(z, 0, MAP_SIZE) };
    audio.play('click');
  }

  private cycleSpectate(d: number): void {
    const list = this.spectList;
    if (!list.length) return;
    const cur = this.session.latest?.viewId ?? 0;
    const i = list.indexOf(cur);
    const n = list[(i + d + list.length) % list.length]!;
    this.session.spectate(n);
  }

  private soundViz(kind: string, x: number, z: number): void {
    const self = this.session.self?.body;
    if (!self || !this.hud) return;
    const d = Math.hypot(x - self.x, z - self.z);
    if (d < 3 || d > 80) return;
    const a = Math.atan2(x - self.x, -(z - self.z)) + this.camera.yaw;
    this.hud.hurtFrom(a, true);
    void kind;
  }

  /** Match verlassen (zur Lobby) */
  leave(): void {
    if (!this.ended) {
      this.ended = true;
      this.session.leave();
    }
    this.opts.onExit();
  }

  /** Aufräumen */
  dispose(): void {
    this.running = false;
    CharacterRig.warm = null;
    cancelAnimationFrame(this.raf);
    this.input.detach();
    this.touch.show(false);
    audio.stopLoops();
    audio.onViz = null;
    this.uiRoot.remove();
    this.terrainView?.dispose();
    this.shade?.dispose();
    this.structures?.dispose();
    for (const v of this.remotes.values()) v.rig?.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.geometry && !(m as THREE.InstancedMesh).isInstancedMesh) {
        /* Geometrien teilweise geteilt – nicht freigeben */
      }
    });
    this.R.onQuality = null;
    this.R.auto.endMatch();
    if (!this.session.closed) this.session.leave();
  }

}


/** Kosmetik mit dem Modell des aktuellen Helden */
function heroCos(cos: Cosmetics, hero: number): Cosmetics {
  return { ...cos, outfit: heroOutfit(hero, cos.outfit) };
}
