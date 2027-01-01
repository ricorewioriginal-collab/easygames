// Die autoritative Match-Simulation. Läuft im Browser-Worker (Offline-Modus) und auf dem Server.
import { BUILD_COST, BUILD_RANGE, BUS_HEIGHT, BUS_SPEED, DT, DOWNED_BLEED, DOWNED_HP, EYE_HEIGHT, INTERACT_RANGE, MAP_CENTER, MAP_SIZE, MAX_HP, MAX_MATERIAL, MAX_REWIND, MAX_SHIELD, OVERSHIELD, OVERSHIELD_DELAY, OVERSHIELD_RATE, PLAYER_RADIUS, REVIVE_RANGE, REVIVE_TIME, TICK_RATE, WATER_LEVEL } from './constants';
import { BUILD_KINDS, computePlacement, findUnsupported, makeBuilt, placementInRange, type BuildPiece } from './building';
import {
  AMMO_MAX,
  CONSUMABLES,
  DropKind,
  GRENADE_ID,
  Gadget,
  UPGRADE_COST,
  VENDING_COST,
  WEAPONS,
  consumable,
  gadget,
  rollVending,
  damageFor,
  fireInterval,
  reloadFor,
  rollAmmoBox,
  rollChest,
  rollSupply,
  rollFloor,
  stackSize,
  weapon,
  type DropSpec,
} from './items';
import { Rng, clamp, dist2 } from './math';
import { rulesOf, type ModeRules } from './modes';
import { MAP, POIS } from './mapdef';
import { Prop, isHideout } from './props';
import { CHAT, CHAT_GAP, CHAT_RALLY } from './chat';
import { Body, bodyHeight, fallDamage, newBody, startZip, stepBody, wishDir, MoveEv } from './movement';
import { Ability, HEROES, SWAP_CALM, SWAP_CD, SWAP_TIME, abilitySpeed, heroOfOutfit } from './heroes';
import { Kind, Mat, harvestMat, isBuilt, makePiece, type Piece } from './pieces';
import { Act, Btn, Mode, Phase, actA, actB, actCode, emptyInput, packAct, type Cosmetics, type MatchConfig, type PlacementResult, type PlayerInput, type RosterEntry } from './types';
import { VEHICLE_RADIUS, newVehicle, seatPos, stepVehicle, type Vehicle } from './vehicle';
import type { World } from './world';
import type { WorldContent } from './worldgen';
import { newZone, outsideZone, stepZone, type ZoneState } from './zone';

export interface Slot {
  id: number;
  rarity: number;
  qty: number;
}
const emptySlot = (): Slot => ({ id: -1, rarity: 0, qty: 0 });

export const SLOT_COUNT = 6; // 0 = Spitzhacke, 1–5 Schnellzugriff
const HIST = 32;

export interface PlayerStats {
  kills: number;
  damage: number;
  assists: number;
  revives: number;
  built: number;
  harvested: number;
  headshots: number;
  chests: number;
  distance: number;
  knocks: number;
}

export interface Player {
  id: number;
  name: string;
  team: number;
  bot: boolean;
  cos: Cosmetics;
  body: Body;
  yaw: number;
  pitch: number;
  hp: number;
  shield: number;
  /** noch im Spiel (nicht ausgeschieden) */
  alive: boolean;
  bleed: number;
  slots: Slot[];
  sel: number;
  ammo: number[];
  mats: number[];
  build: boolean;
  buildPiece: BuildPiece;
  buildMat: Mat;
  fireCd: number;
  reloadT: number;
  burstLeft: number;
  /** Anlauf von Rotationswaffen (0…1) */
  spin: number;
  bloom: number;
  useT: number;
  useTotal: number;
  aiming: boolean;
  firing: boolean;
  reviveT: number;
  reviveTarget: number;
  vehicle: number;
  seat: number;
  emote: number;
  emoteT: number;
  stats: PlayerStats;
  queue: PlayerInput[];
  last: PlayerInput;
  lastSeq: number;
  lastAttacker: number;
  lastAttackerT: number;
  assistBy: Map<number, number>;
  place: number;
  elimTick: number;
  /** Wiedereinstieg: Zeitpunkt der Rückkehr (0 = keiner) und wer den Splitter brachte */
  rebootAt: number;
  rebootBy: number;
  connected: boolean;
  spectate: number;
  /** Lag-Kompensation */
  hx: Float32Array;
  hy: Float32Array;
  hz: Float32Array;
  hh: Float32Array;
  /** Schuss-Zähler (Darstellung) */
  shots: number;
  zoneAcc: number;
  /** Fahrer-Eingabe des letzten Ticks */
  drive: PlayerInput | null;
  /** Feuerknopf im vorigen Kampf-Schritt */
  firePrev: boolean;
  lastX: number;
  lastZ: number;
  inputsThisSecond: number;
  /** Crossover-Held (shared/src/heroes.ts) und Fähigkeit */
  hero: number;
  abilCd: number;
  /** Laufzeit der aktiven Wirkung (Deduktion, Blutdurst, Sturmlauf) */
  abilT: number;
  /** Riftecho: Abklingzeit, laufendes Ritual und Ziel-Held */
  swapCd: number;
  swapT: number;
  swapTo: number;
  /** letzter Schaden genommen oder ausgeteilt (Spielzeit) */
  combatT: number;
  /** beim Sturmlauf schon gerammte Spieler */
  rammed: number[];
  /** Überschild (Modi ohne Bauen), Riftmünzen, Rückkehr-Zeitpunkt, Tode */
  over: number;
  coins: number;
  respawnAt: number;
  deaths: number;
  /** Wächter: Heimatpunkt; 1 = Boss, 2 = Gefolge (0 = normaler Teilnehmer) */
  npc: number;
  homeX: number;
  homeZ: number;
  /** Riftsiegel eines besiegten Wächters: Schild lädt sich langsam auf */
  seal: boolean;
  /** Notfallset: Fortschritt der Selbsthilfe */
  selfT: number;
  /** Versteck: Bauteil (−1 = keins) und Einstiegspunkt, dorthin geht es wieder hinaus */
  hide: number;
  hideX: number;
  hideY: number;
  hideZ: number;
  /** Bot: genau das will er nehmen (Gegenstand ≥ 0, Bauteil als −(id + 2), −1 = egal), wie ein Mensch, der darauf zielt */
  focus: number;
  /** letzter Schnellchat (Spielzeit) */
  chatT: number;
}

export interface GroundItem {
  id: number;
  kind: DropKind;
  item: number;
  rarity: number;
  qty: number;
  x: number;
  y: number;
  z: number;
  alive: boolean;
  /** Bis zu dieser Spielzeit nicht automatisch aufheben (gerade fallen gelassen) */
  noAutoUntil?: number;
  /** verschwindet zu diesem Zeitpunkt (Riftsplitter) */
  expires?: number;
}

/** Geschoss-Kennung einer fallenden Versorgungskiste (keine Waffe) */
export const SUPPLY_DROP = 102;
/** Darstellungsvariante (style) gelandeter Versorgungskisten */
export const SUPPLY_STYLE = 2;
/** Wiedereinstieg: Splitter liegt so lange, Rückkehr nach dieser Zeit, nur bis zu dieser Sturmphase */
export const CARD_TTL = 90;
export const REBOOT_DELAY = 5;
/** Riftanomalien: je Sturmphase ab Phase 2 mit dieser Wahrscheinlichkeit */
export const ANOMALY_CHANCE = 0.65;
export const ANOMALIES = [
  { id: 'loot', name: 'Beuteregen', text: 'Drei Versorgungskisten fallen in die Zone' },
  { id: 'heal', name: 'Heilnebel', text: '30 s lang erholt sich jeder in der sicheren Zone' },
  { id: 'shield', name: 'Schildwelle', text: 'Alle bekommen 50 Schild' },
  { id: 'ammo', name: 'Nachschub', text: 'Munition für deine Waffen und Material für alle' },
] as const;
export const REBOOT_MAX_PHASE = 4;

/** Waffen-Kennung im Abschussfeed für Heldenfähigkeiten */
export const HERO_WEAPON = 103;
/** Rauchwolken: Radius und Dauer */
export const SMOKE_R = 6;
export const SMOKE_TIME = 12;
export const SELF_REVIVE_TIME = 4;

/** Schützen-ID für Einschlag-Ereignisse ohne Schuss (Bolzen); passt in u16 des Protokolls */
export const NO_SHOOTER = 0xffff;

export interface Projectile {
  id: number;
  owner: number;
  weapon: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  alive: boolean;
  rarity: number;
}

export type MatchEvent =
  | { t: 'shot'; pid: number; w: number; ox: number; oy: number; oz: number; ex: number; ey: number; ez: number; hit: number }
  | { t: 'dmg'; to: number; target: number; amt: number; head: boolean; shield: boolean; x: number; y: number; z: number }
  | { t: 'hurt'; to: number; fx: number; fz: number; amt: number }
  | { t: 'piece'; id: number; hp: number }
  | { t: 'pieceKill'; id: number; x: number; y: number; z: number }
  | { t: 'pieceAdd'; p: Piece }
  | { t: 'state'; id: number; state: number }
  | { t: 'item'; it: GroundItem }
  | { t: 'itemDel'; id: number }
  | { t: 'feed'; killer: number; victim: number; w: number; head: boolean; knock: boolean; cause: number }
  | { t: 'elim'; pid: number; place: number; killer: number }
  | { t: 'teamOut'; team: number; place: number }
  | { t: 'boom'; x: number; y: number; z: number; r: number }
  | { t: 'emote'; pid: number; id: number }
  | { t: 'sfx'; k: number; x: number; y: number; z: number; pid: number }
  | { t: 'revived'; pid: number; by: number }
  | { t: 'card'; pid: number; by: number }
  | { t: 'zone' }
  /** Riftanomalie zu Beginn einer Sturmphase (Art siehe ANOMALIES) */
  | { t: 'anomaly'; k: number }
  | { t: 'phase'; phase: Phase }
  | { t: 'end'; winnerTeam: number }
  | { t: 'ability'; pid: number; ab: number; x: number; y: number; z: number }
  | { t: 'hero'; pid: number; hero: number }
  /** Markierung fürs Team: k 0 = Ort, 1 = Gegner, 2 = Beute (item = Gegenstand) */
  | { t: 'ping'; pid: number; team?: number; k: number; x: number; y: number; z: number; item: number }
  /** Schnellchat (chat.ts): nur fürs Team, am Treffpunkt (all) für alle in der Nähe */
  | { t: 'chat'; pid: number; k: number; team?: number; all?: boolean; x?: number; z?: number }
  /** Geräte-Effekt: k 0 = Stoßwelle, 1 = Rauch, 2 = Flaschenrift, 3 = Automat/Werkbank */
  | { t: 'fx'; k: number; x: number; y: number; z: number };

/** Ursache für Ausscheiden / Schaden ohne Waffe */
export const enum Cause {
  Weapon = 0,
  Zone = 1,
  Fall = 2,
  Explosion = 3,
  Vehicle = 4,
  Bleed = 5,
  Leave = 6,
  Melee = 7,
}

/** Kurze Soundereignisse */
export const enum Sfx {
  Jump = 0,
  Land = 1,
  Glide = 2,
  Pad = 3,
  Splash = 4,
  Reload = 5,
  Heal = 6,
  Build = 7,
  Harvest = 8,
  Door = 9,
  Chest = 10,
  Pickup = 11,
  Shield = 12,
  Enter = 13,
  Crash = 14,
  Slide = 15,
  Climb = 16,
  BusJump = 17,
  Empty = 18,
  Coin = 19,
  Buy = 20,
  Impulse = 21,
  Smoke = 22,
}

export interface BusPath {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

const tmpIn: PlayerInput = { seq: 0, mx: 0, mz: 0, yaw: 0, pitch: 0, buttons: 0, actions: [], viewTick: 0 };

export class Match {
  readonly cfg: MatchConfig;
  readonly world: World;
  readonly content: WorldContent;
  readonly rng: Rng;
  tick = 0;
  phase: Phase = Phase.Bus;
  time = 0;
  readonly players: Player[] = [];
  readonly byId = new Map<number, Player>();
  readonly items: GroundItem[] = [];
  readonly projectiles: Projectile[] = [];
  readonly vehicles: Vehicle[] = [];
  zone: ZoneState = newZone();
  bus: BusPath = { x0: 0, z0: 0, x1: 0, z1: 0 };
  busT = 0;
  busDuration = 1;
  events: MatchEvent[] = [];
  readonly rules: ModeRules;
  /** Mitte kleiner Spielfelder */
  areaX = MAP_CENTER;
  areaZ = MAP_CENTER;
  readonly smokes: { x: number; y: number; z: number; until: number }[] = [];
  /** Bauteil-Schlüssel → ID (Raster-Belegung) */
  private readonly buildKeys = new Map<string, number>();
  /** Bearbeitete Bauteile: Rasterschlüssel → ursprüngliches Teil, aktuelle Teilstücke, Variante */
  private readonly edits = new Map<string, { base: Piece; ids: number[]; variant: number }>();
  private readonly editOf = new Map<number, string>();
  /** gelandete Versorgungskisten (Bauteil-IDs) */
  private readonly supplies = new Set<number>();
  private readonly growing = new Map<number, number>(); // Bauteil → Wachstum 0..1
  private nextItemId = 1;
  private nextProjId = 1;
  private nextPlayerId = 1;
  teamsAlive = 0;
  winnerTeam = -1;
  results: PlacementResult[] = [];
  /** Pro Tick: Spieler, die Bots steuern sollen (wird von außen gesetzt) */
  botThink: ((m: Match, p: Player) => PlayerInput) | null = null;
  /** Zustand der Bot-KI (wird von bot.ts verwaltet) */
  readonly botBrains = new Map<number, unknown>();
  /** geöffnete Kisten / leere Munitionskisten bei Start */
  readonly lootPieces: number[] = [];

  constructor(cfg: MatchConfig, world: World, content: WorldContent) {
    this.cfg = cfg;
    this.world = world;
    this.content = content;
    this.rng = new Rng(cfg.seed);
    this.rules = rulesOf(cfg);
    if (this.rules.area > 0) {
      // kleines Spielfeld rund um einen belebten Ort
      const hot = POIS.filter((q) => q.loot >= 2 && q.kind !== 'peak' && q.kind !== 'forest');
      const c = hot[cfg.seed % hot.length]!;
      this.areaX = clamp(c.x, 350, MAP_SIZE - 350);
      this.areaZ = clamp(c.z, 350, MAP_SIZE - 350);
      this.zone = newZone(this.areaX, this.areaZ, this.rules.area);
    }
  }

  // ---------------- Aufbau ----------------

  addPlayer(name: string, team: number, bot: boolean, cos: Cosmetics): Player {
    const id = this.nextPlayerId++;
    const p: Player = {
      id,
      name,
      team,
      bot,
      cos,
      body: newBody(MAP_CENTER, BUS_HEIGHT, MAP_CENTER),
      yaw: 0,
      pitch: 0,
      hp: MAX_HP,
      shield: 0,
      alive: true,
      bleed: 0,
      slots: Array.from({ length: SLOT_COUNT }, emptySlot),
      sel: 0,
      ammo: [0, 0, 0, 0, 0],
      mats: [0, 0, 0],
      build: false,
      buildPiece: 0,
      buildMat: Mat.Wood,
      fireCd: 0,
      reloadT: 0,
      burstLeft: 0,
      spin: 0,
      bloom: 0,
      useT: 0,
      useTotal: 0,
      aiming: false,
      firing: false,
      reviveT: 0,
      reviveTarget: -1,
      vehicle: -1,
      hide: -1,
      hideX: 0,
      hideY: 0,
      hideZ: 0,
      focus: -1,
      chatT: -10,
      seat: -1,
      emote: -1,
      emoteT: 0,
      stats: { kills: 0, damage: 0, assists: 0, revives: 0, built: 0, harvested: 0, headshots: 0, chests: 0, distance: 0, knocks: 0 },
      queue: [],
      last: emptyInput(),
      lastSeq: 0,
      lastAttacker: -1,
      lastAttackerT: 0,
      assistBy: new Map(),
      place: 0,
      elimTick: 0,
      rebootAt: 0,
      rebootBy: -1,
      connected: true,
      spectate: -1,
      hx: new Float32Array(HIST),
      hy: new Float32Array(HIST),
      hz: new Float32Array(HIST),
      hh: new Float32Array(HIST),
      shots: 0,
      zoneAcc: 0,
      drive: null,
      firePrev: false,
      lastX: 0,
      lastZ: 0,
      inputsThisSecond: 0,
      hero: heroOfOutfit(cos.outfit),
      abilCd: 0,
      abilT: 0,
      swapCd: 0,
      swapT: 0,
      swapTo: 0,
      combatT: -99,
      rammed: [],
      over: 0,
      coins: 0,
      respawnAt: 0,
      deaths: 0,
      npc: 0,
      homeX: 0,
      homeZ: 0,
      seal: false,
      selfT: 0,
    };
    p.slots[0] = { id: 100, rarity: 0, qty: 0 }; // Spitzhacke
    p.body.mode = Mode.Bus;
    this.players.push(p);
    this.byId.set(id, p);
    return p;
  }

  roster(): RosterEntry[] {
    return this.players.map((p) => ({ id: p.id, name: p.name, team: p.team, bot: p.bot, cos: p.cos, ...(p.npc ? { npc: true } : {}) }));
  }

  /** Startet das Match: Fährenroute, Beute, Fahrzeuge. */
  start(): void {
    const rng = this.rng;
    // Route quer über die Insel
    const a = rng.next() * Math.PI * 2;
    const small = this.rules.area > 0;
    const off = small ? rng.range(-60, 60) : rng.range(-220, 220);
    const nx = -Math.sin(a),
      nz = Math.cos(a);
    const cx = this.areaX + nx * off,
      cz = this.areaZ + nz * off;
    const L = small ? this.rules.area + 190 : 1000;
    this.bus = { x0: cx - Math.cos(a) * L, z0: cz - Math.sin(a) * L, x1: cx + Math.cos(a) * L, z1: cz + Math.sin(a) * L };
    this.busDuration = (2 * L) / BUS_SPEED;
    this.busT = 0;
    // Bodenbeute
    for (const spot of this.content.loot) {
      if (!rng.chance(0.78)) continue;
      if (small && Math.hypot(spot.x - this.areaX, spot.z - this.areaZ) > this.rules.area + 60) continue;
      const drops = rollFloor(rng, spot.tier);
      drops.forEach((d, i) => this.spawnItem(d, spot.x + i * 0.6, spot.y, spot.z + (i ? 0.4 : 0), false));
    }
    // Kisten: ein Teil ist leer
    for (const p of this.world.pieces) {
      if ((p.kind === Kind.Chest || p.kind === Kind.AmmoBox) && p.alive) {
        if (!rng.chance(p.kind === Kind.Chest ? 0.82 : 0.9)) p.state = 1;
        this.lootPieces.push(p.id);
      }
    }
    // Fahrzeuge
    this.content.vehicles.forEach((s) => {
      if (!rng.chance(0.75)) return;
      const y = this.world.terrain.height(s.x, s.z);
      // Kennung = Platz in der Liste: überall wird mit vehicles[id] nachgeschlagen (sonst steigt man in einen fremden Wagen ein)
      this.vehicles.push(newVehicle(this.vehicles.length, s.x, y, s.z, s.yaw));
    });
    for (const p of this.players) {
      p.body.mode = Mode.Bus;
      this.placeOnBus(p);
      this.startGear(p);
    }
    if (this.rules.bosses) this.addGuards();
    this.teamsAlive = new Set(this.players.filter((p) => !p.npc).map((p) => p.team)).size;
    this.phase = Phase.Bus;
    if (this.rules.respawn === 'always') {
      // Live-Insel: kein Flug, alle springen verteilt über dem Spielfeld ab; der Sturm steht still
      this.phase = Phase.Play;
      Object.assign(this.zone, { phase: 0, timer: this.rules.roundTime, dps: 5 });
      for (const p of this.players) this.dropIn(p);
    }
    this.events.push({ t: 'phase', phase: this.phase });
  }

  /** Zufälliger Absprung über dem Spielfeld (Live-Insel, Rückkehr) mit Startausrüstung */
  dropIn(p: Player): void {
    const a = this.rng.next() * Math.PI * 2,
      r = Math.sqrt(this.rng.next()) * this.zone.r * 0.8;
    this.airdrop(p, this.zone.cx + Math.cos(a) * r, this.zone.cz + Math.sin(a) * r);
  }

  /** Wächter: Boss mit zwei Gefolgsleuten an drei Orten. Zählen nicht als Teilnehmer. */
  private addGuards(): void {
    MAP.bosses.forEach((d, i) => {
      const poi = POIS[d.poi]!;
      if (this.rules.area > 0 && Math.hypot(poi.x - this.areaX, poi.z - this.areaZ) > this.rules.area * 0.7) return;
      for (let k = 0; k < 3; k++) {
        const boss = k === 0;
        const p = this.addPlayer(boss ? d.name : 'Wache', 900 + i, true, { outfit: boss ? d.outfit : 16, hat: 0, back: boss ? 3 : 0, glider: 0, pickaxe: 0, skin: 2, wrap: 0, victory: 0 });
        p.npc = boss ? 1 : 2;
        const a = k * 2.1 + i;
        p.homeX = poi.x + Math.cos(a) * (boss ? 13 : 17);
        p.homeZ = poi.z + Math.sin(a) * (boss ? 13 : 17);
        const b = p.body;
        b.x = p.homeX;
        b.z = p.homeZ;
        b.y = this.world.groundAt(b.x, b.z, PLAYER_RADIUS, this.world.terrain.height(b.x, b.z) + 0.5).h;
        b.mode = Mode.Ground;
        p.hp = MAX_HP;
        p.shield = boss ? 100 : 50;
        p.over = boss ? 200 : 0;
        const wd = WEAPONS[boss ? d.w : 1]!;
        p.slots[1] = { id: wd.id, rarity: boss ? 5 : 1, qty: wd.mag };
        p.ammo[wd.ammo] = boss ? 120 : 60;
        p.sel = 1;
      }
    });
  }

  busPos(): [number, number, number] {
    const t = clamp(this.busT / this.busDuration, 0, 1);
    return [this.bus.x0 + (this.bus.x1 - this.bus.x0) * t, BUS_HEIGHT, this.bus.z0 + (this.bus.z1 - this.bus.z0) * t];
  }

  private startGear(p: Player): void {
    if (this.rules.peace) p.mats = [500, 500, 500];
    if (!this.rules.gear) return;
    const set = [2, 1, 13, 12][this.rng.int(0, 3)]!;
    const w = WEAPONS[set]!,
      s = WEAPONS[9]!;
    p.slots[1] = { id: w.id, rarity: 2, qty: w.mag };
    p.slots[2] = { id: s.id, rarity: 1, qty: s.mag };
    p.slots[3] = { id: 22, rarity: 1, qty: 3 };
    p.ammo[w.ammo] = Math.min(AMMO_MAX[w.ammo]!, w.mag * 5);
    p.ammo[s.ammo] = 24;
    p.mats = [120, 60, 30];
    p.shield = 50;
    p.sel = 1;
  }

  private placeOnBus(p: Player): void {
    const [x, y, z] = this.busPos();
    p.body.x = clamp(x, 2, MAP_SIZE - 2);
    p.body.y = y;
    p.body.z = clamp(z, 2, MAP_SIZE - 2);
    p.body.vx = p.body.vy = p.body.vz = 0;
  }

  /** Darf man schon abspringen? (Insel erreicht) */
  canJump(): boolean {
    const [x, , z] = this.busPos();
    return this.busT > 3 && x > 60 && z > 60 && x < MAP_SIZE - 60 && z < MAP_SIZE - 60;
  }

  // ---------------- Beute ----------------

  spawnItem(d: DropSpec, x: number, y: number, z: number, announce = true): GroundItem {
    const it: GroundItem = { id: this.nextItemId++, kind: d.kind, item: d.id, rarity: d.rarity, qty: d.qty, x, y, z, alive: true };
    this.items.push(it);
    if (announce) this.events.push({ t: 'item', it });
    return it;
  }

  private removeItem(it: GroundItem): void {
    it.alive = false;
    this.events.push({ t: 'itemDel', id: it.id });
  }

  /** Abgestorbene Einträge gelegentlich entfernen. */
  private compactItems(): void {
    if (this.tick % 150 !== 0) return;
    let w = 0;
    for (const it of this.items) if (it.alive) this.items[w++] = it;
    this.items.length = w;
  }

  private dropAround(p: Player, specs: DropSpec[]): void {
    const n = specs.length;
    const ground = this.world.groundAt(p.body.x, p.body.z, 0.3, p.body.y + 0.5).h;
    specs.forEach((s, i) => {
      const a = (i / Math.max(1, n)) * Math.PI * 2;
      const r = n > 1 ? 1.1 : 0.6;
      const x = p.body.x + Math.cos(a) * r,
        z = p.body.z + Math.sin(a) * r;
      this.spawnItem(s, x, Math.max(ground, this.world.groundAt(x, z, 0.3, p.body.y + 0.5).h, WATER_LEVEL - 1) + 0.05, z);
    });
  }

  /** Gegenstand aufnehmen. Gibt true zurück, wenn etwas aufgenommen wurde. */
  private pickup(p: Player, it: GroundItem, manual: boolean): boolean {
    if (!it.alive) return false;
    if (it.kind === DropKind.Card) {
      const o = this.byId.get(it.item);
      if (!o || o.team !== p.team || o === p || p.body.mode === Mode.Downed) return false;
      this.removeItem(it);
      if (o.alive || o.place) return true;
      o.rebootAt = this.time + REBOOT_DELAY;
      o.rebootBy = p.id;
      this.events.push({ t: 'card', pid: o.id, by: p.id });
      return true;
    }
    if (it.kind === DropKind.Coin) {
      p.coins = Math.min(999, p.coins + it.qty);
      this.removeItem(it);
      this.sfx(Sfx.Coin, p);
      return true;
    }
    if (it.kind === DropKind.Ammo) {
      const cap = AMMO_MAX[it.item] ?? 999;
      const add = Math.min(it.qty, cap - p.ammo[it.item]!);
      if (add <= 0) return false;
      p.ammo[it.item]! += add;
      it.qty -= add;
      if (it.qty <= 0) this.removeItem(it);
      else this.events.push({ t: 'item', it });
      return true;
    }
    if (it.kind === DropKind.Material) {
      const add = Math.min(it.qty, MAX_MATERIAL - p.mats[it.item]!);
      if (add <= 0) return false;
      p.mats[it.item]! += add;
      it.qty -= add;
      if (it.qty <= 0) this.removeItem(it);
      else this.events.push({ t: 'item', it });
      return true;
    }
    const stack = stackSize(it.item);
    if (!manual) {
      // nur in freie Plätze oder passende Stapel, nie tauschen
      let room = false;
      for (let s = 1; s < SLOT_COUNT; s++) {
        const sl = p.slots[s]!;
        if (sl.id < 0 || (stack > 1 && sl.id === it.item && sl.qty < stack)) room = true;
      }
      if (!room) return false;
    }
    // stapeln
    if (stack > 1) {
      for (let s = 1; s < SLOT_COUNT && it.qty > 0; s++) {
        const sl = p.slots[s]!;
        if (sl.id === it.item && sl.qty < stack) {
          const add = Math.min(stack - sl.qty, it.qty);
          sl.qty += add;
          it.qty -= add;
        }
      }
      if (it.qty <= 0) {
        this.removeItem(it);
        return true;
      }
    }
    let free = -1;
    for (let s = 1; s < SLOT_COUNT; s++)
      if (p.slots[s]!.id < 0) {
        free = s;
        break;
      }
    if (free < 0) {
      if (!manual) {
        this.events.push({ t: 'item', it }); // Rest bleibt liegen
        return true;
      }
      // tauschen mit aktuellem Platz
      const s = p.sel >= 1 ? p.sel : 1;
      const old = p.slots[s]!;
      this.spawnItem({ kind: DropKind.Item, id: old.id, rarity: old.rarity, qty: old.qty }, p.body.x, p.body.y + 0.05, p.body.z).noAutoUntil = this.time + 4;
      free = s;
    }
    const w = weapon(it.item);
    const qty = Math.min(it.qty, stack);
    p.slots[free] = { id: it.item, rarity: it.rarity, qty };
    if (w && w.type === 0) p.slots[free]!.qty = it.qty; // Magazininhalt
    it.qty -= qty;
    if (w && w.type === 0) it.qty = 0;
    if (it.qty <= 0) this.removeItem(it);
    else this.events.push({ t: 'item', it });
    if (p.sel === 0 || p.slots[p.sel]!.id < 0) this.selectSlot(p, free);
    this.sfx(Sfx.Pickup, p);
    return true;
  }

  private selectSlot(p: Player, s: number): void {
    if (s < 0 || s >= SLOT_COUNT) return;
    if (s !== 0 && p.slots[s]!.id < 0) return;
    if (p.sel !== s) {
      p.reloadT = 0;
      p.useT = 0;
      p.burstLeft = 0;
      p.spin = 0;
      p.fireCd = Math.max(p.fireCd, 0.12);
    }
    p.sel = s;
    p.build = false;
  }

  // ---------------- Eingaben ----------------

  pushInput(pid: number, input: PlayerInput): void {
    const p = this.byId.get(pid);
    if (!p) return;
    // Pakete wiederholen die letzten Eingaben: auch schon wartende zählen nur einmal,
    // sonst wirkt ein Tastendruck doppelt (einsteigen und sofort wieder aussteigen)
    if (input.seq <= Math.max(p.lastSeq, p.queue.at(-1)?.seq ?? 0)) return;
    p.queue.push(input);
    if (p.queue.length > 12) {
      // Rückstand kürzen, Tastendrücke daraus behalten
      const old = p.queue.splice(0, p.queue.length - 12);
      const lost = old.flatMap((o) => o.actions);
      if (lost.length) p.queue[0] = { ...p.queue[0]!, actions: [...lost, ...p.queue[0]!.actions] };
    }
  }

  private nextInput(p: Player): PlayerInput {
    const inp = p.queue.shift();
    if (inp) {
      p.lastSeq = inp.seq;
      p.last = inp;
      return inp;
    }
    // Keine Eingabe: letzte Eingabe ohne Einmal-Aktionen wiederholen
    tmpIn.seq = p.last.seq;
    tmpIn.mx = p.last.mx;
    tmpIn.mz = p.last.mz;
    tmpIn.yaw = p.last.yaw;
    tmpIn.pitch = p.last.pitch;
    tmpIn.buttons = p.last.buttons & ~Btn.Jump;
    tmpIn.actions = [];
    tmpIn.viewTick = p.last.viewTick;
    return tmpIn;
  }

  // ---------------- Hauptschleife ----------------

  step(): void {
    this.events = [];
    this.tick++;
    this.time += DT;
    if (this.phase === Phase.Ended) return;

    if (this.phase === Phase.Bus) {
      this.busT += DT;
      if (this.busT >= this.busDuration) {
        for (const p of this.players) if (p.body.mode === Mode.Bus) this.ejectFromBus(p);
        this.phase = Phase.Play;
        this.events.push({ t: 'phase', phase: Phase.Play });
      }
    }

    // Bots erzeugen Eingaben
    if (this.botThink) {
      for (const p of this.players) if (p.bot && p.alive) this.pushInput(p.id, this.botThink(this, p));
    }

    for (const p of this.players) {
      if (!p.alive) {
        p.queue.length = 0;
        continue;
      }
      // Bei Rückstand bis zu 2 Eingaben pro Tick verarbeiten
      const n = p.queue.length > 3 ? 2 : 1;
      for (let k = 0; k < n; k++) this.stepPlayer(p, this.nextInput(p));
    }

    this.stepVehicles();
    this.stepProjectiles();
    this.stepGrowing();
    this.stepReboot();
    this.stepRespawn();
    if (this.phase === Phase.Play) {
      if (this.rules.respawn === 'always') {
        this.zone.timer = Math.max(0, this.zone.timer - DT);
        // auf der Live-Insel fallen laufend Kisten
        if (!this.rules.peace && this.tick % (TICK_RATE * 75) === 0) this.dropSupply();
      } else if (stepZone(this.zone, DT, this.cfg.zoneScale, this.rng, this.world.terrain)) {
        this.events.push({ t: 'zone' });
        // Beim Schrumpfen der Phasen 1–4 fällt eine Versorgungskiste in den nächsten sicheren Kreis
        if (this.zone.shrinking && this.zone.phase >= 0 && this.zone.phase <= 3) this.dropSupply();
        // Riftanomalie: ab der zweiten Phase verändert oft ein Ereignis die Runde für alle
        if (this.zone.shrinking && this.zone.phase >= 1 && this.zone.phase <= 5 && !this.rules.peace && this.rng.next() < ANOMALY_CHANCE) this.anomaly(Math.floor(this.rng.next() * ANOMALIES.length));
      }
      this.zoneDamage();
      if (this.healFogUntil > this.time) this.healFog();
    }
    this.recordHistory();
    this.compactItems();
    this.checkEnd();
  }

  private ejectFromBus(p: Player): void {
    const b = p.body;
    this.placeOnBus(p);
    b.y -= 4;
    b.mode = Mode.Freefall;
    b.vy = -8;
    const [x1, , z1] = [this.bus.x1, 0, this.bus.z1];
    const d = Math.hypot(x1 - this.bus.x0, z1 - this.bus.z0) || 1;
    b.vx = ((x1 - this.bus.x0) / d) * 8;
    b.vz = ((z1 - this.bus.z0) / d) * 8;
    this.events.push({ t: 'sfx', k: Sfx.BusJump, x: b.x, y: b.y, z: b.z, pid: p.id });
  }

  private stepPlayer(p: Player, inp: PlayerInput): void {
    if (p.bot && p.alive && p.abilCd <= 0 && this.phase === Phase.Play && this.time - p.combatT < 3 && this.rng.next() < 0.02) inp = { ...inp, actions: [...inp.actions, packAct(Act.Ability)] };
    const b = p.body;
    p.yaw = inp.yaw;
    p.pitch = clamp(inp.pitch, -1.5, 1.5);
    const pressed = inp.buttons & ~b.prevBtn;

    // Bus
    if (b.mode === Mode.Bus) {
      this.placeOnBus(p);
      b.prevBtn = inp.buttons;
      // Im Luftschiff ist der Heldenwechsel frei
      for (const a of inp.actions) if (actCode(a) === Act.HeroSwap && actA(a) < HEROES.length) this.setHero(p, actA(a), false);
      const jump = (pressed & Btn.Jump) !== 0 || inp.actions.some((a) => actCode(a) === Act.JumpBus);
      if (jump && this.canJump()) this.ejectFromBus(p);
      return;
    }

    // Einmal-Aktionen
    for (const a of inp.actions) this.action(p, a);

    if (b.mode === Mode.Dead) return;
    this.heroTick(p);
    // Stieransturm: geradeaus mit Sprint
    if (p.abilT > 0 && HEROES[p.hero]?.ability === Ability.BullCharge) inp = { ...inp, mx: 0, mz: 1, buttons: inp.buttons | Btn.Sprint };

    const weaponDef = p.sel > 0 ? weapon(p.slots[p.sel]!.id) : undefined;
    p.aiming = (inp.buttons & Btn.Aim) !== 0 && !p.build && !!weaponDef && b.mode !== Mode.Downed;
    p.firing = (inp.buttons & Btn.Fire) !== 0;

    // Fahrzeug
    if (b.mode === Mode.Vehicle) {
      const v = this.vehicles[p.vehicle];
      if (!v || !v.alive) {
        this.exitVehicle(p);
      } else {
        if ((pressed & Btn.Jump) !== 0 && p.seat > 0) {
          this.exitVehicle(p);
        } else {
          const [sx, sy, sz] = seatPos(v, p.seat);
          b.x = sx;
          b.y = sy;
          b.z = sz;
          b.vx = -Math.sin(v.yaw) * v.speed;
          b.vz = -Math.cos(v.yaw) * v.speed;
          b.prevBtn = inp.buttons;
          if (p.seat > 0) this.combat(p, inp);
          else if (v.seats[0] === p.id) p.drive = { ...inp, actions: [] };
          return;
        }
      }
    }

    // Versteck: Springen oder Feuern springt heraus; wird es zerstört, steht man im Freien
    if (b.mode === Mode.Hide) {
      const pc = this.world.pieces[p.hide];
      if (!pc || !pc.alive || (pressed & (Btn.Jump | Btn.Fire)) !== 0) this.leaveHide(p);
      b.prevBtn = inp.buttons;
      return;
    }

    // Emote abbrechen bei Bewegung
    if (p.emote >= 0) {
      p.emoteT -= DT;
      if (p.emoteT <= 0 || Math.abs(inp.mx) + Math.abs(inp.mz) > 0.1 || (inp.buttons & (Btn.Fire | Btn.Jump)) !== 0) p.emote = -1;
    }

    const using = p.useT > 0;
    const res = stepBody(b, inp, DT, this.world, {
      aiming: p.aiming,
      canSprint: (!using && !(p.firing && !!weaponDef) && p.reloadT <= 0) || abilitySpeed(p) > 1,
      speedMul: (using ? 0.6 : 1) * (p.swapT > 0 ? 0.5 : 1) * abilitySpeed(p),
    });
    if (p.abilT > 0 && HEROES[p.hero]?.ability === Ability.BullCharge) this.chargeHits(p);
    if (res.ev) this.moveEvents(p, res.ev, res.impact);

    // Distanz für Statistik
    const dd = Math.hypot(b.x - p.lastX, b.z - p.lastZ);
    if (dd < 5) p.stats.distance += dd;
    p.lastX = b.x;
    p.lastZ = b.z;

    // Türen im Sprint aufstoßen
    if (b.mode === Mode.Ground && this.tick % 2 === 0 && (inp.buttons & Btn.Sprint) !== 0 && inp.mz > 0.3) this.bashDoor(p);

    // Niedergeschlagen: verbluten
    if (b.mode === Mode.Downed) {
      // Notfallset: Interagieren halten
      const kit = p.slots.findIndex((s) => s.id === Gadget.SelfRevive);
      if (kit > 0 && ((inp.buttons & Btn.Interact) !== 0 || p.bot)) {
        p.selfT += DT;
        if (p.selfT >= SELF_REVIVE_TIME) {
          p.slots[kit] = emptySlot();
          p.selfT = 0;
          b.mode = Mode.Ground;
          p.hp = 30;
          p.bleed = 0;
          this.clearControl(p);
          this.events.push({ t: 'revived', pid: p.id, by: p.id });
          return;
        }
      } else p.selfT = 0;
      p.bleed -= DOWNED_BLEED * DT;
      if (p.bleed <= 0) this.eliminate(p, p.lastAttacker, -1, false, Cause.Bleed);
      return;
    }

    // Wiederbeleben (Interagieren halten)
    this.reviveLogic(p, inp);

    // Automatisch aufsammeln: Munition, Material, und Gegenstände, solange ein Platz frei ist (oder der Stapel passt)
    if (this.tick % 3 === p.id % 3 && b.mode !== Mode.Vehicle) {
      for (const it of this.items) {
        if (!it.alive || (it.noAutoUntil !== undefined && it.noAutoUntil > this.time)) continue;
        if (dist2(it.x, it.z, b.x, b.z) < 2.2 && Math.abs(it.y - b.y) < 2) this.pickup(p, it, false);
      }
    }

    if (b.mode === Mode.Swim || b.mode === Mode.Freefall || b.mode === Mode.Glide || b.mode === Mode.Climb || b.mode === Mode.Zip) {
      p.useT = 0;
      p.burstLeft = 0;
    } else {
      this.combat(p, inp);
    }
  }

  private bashDoor(p: Player): void {
    const b = p.body;
    const fx = -Math.sin(p.yaw),
      fz = -Math.cos(p.yaw);
    let hit: Piece | null = null;
    this.world.query(b.x - 1.4, b.z - 1.4, b.x + 1.4, b.z + 1.4, (pc) => {
      if (pc.kind !== Kind.Door || !pc.alive || pc.state !== 0 || Math.abs(pc.y - (b.y + 1)) > 1.6) return;
      const dx = clamp(b.x, pc.x - pc.hx, pc.x + pc.hx) - b.x,
        dz = clamp(b.z, pc.z - pc.hz, pc.z + pc.hz) - b.z;
      if (Math.hypot(dx, dz) < 0.95 && dx * fx + dz * fz > 0) hit = pc;
    });
    if (!hit) return;
    this.world.setState((hit as Piece).id, 1);
    this.events.push({ t: 'state', id: (hit as Piece).id, state: 1 });
    this.sfx(Sfx.Door, p);
  }

  private moveEvents(p: Player, ev: number, impact: number): void {
    const b = p.body;
    if (ev & MoveEv.Jump) this.sfx(Sfx.Jump, p);
    if (ev & MoveEv.Land) {
      this.sfx(Sfx.Land, p);
      // Abrollen: Ducken bei der Landung halbiert den Sturzschaden
      const dmg = fallDamage(impact) * ((b.prevBtn & Btn.Crouch) !== 0 ? 0.5 : 1);
      if (dmg > 0) this.damage(p, dmg, p.lastAttackerT > this.time - 10 ? p.lastAttacker : -1, -1, false, Cause.Fall, b.x, b.z, true);
    }
    if (ev & MoveEv.Glide) this.sfx(Sfx.Glide, p);
    if (ev & MoveEv.Pad) this.sfx(Sfx.Pad, p);
    if (ev & MoveEv.Splash) this.sfx(Sfx.Splash, p);
    if (ev & MoveEv.Slide) this.sfx(Sfx.Slide, p);
    if (ev & MoveEv.Climb) this.sfx(Sfx.Climb, p);
  }

  sfx(k: Sfx, p: Player): void {
    this.events.push({ t: 'sfx', k, x: p.body.x, y: p.body.y, z: p.body.z, pid: p.id });
  }

  private action(p: Player, a: number): void {
    const code = actCode(a),
      A = actA(a),
      B = actB(a);
    const b = p.body;
    const downed = b.mode === Mode.Downed;
    switch (code) {
      case Act.Slot:
        if (!downed) this.selectSlot(p, A);
        break;
      case Act.BuildToggle:
        if (!this.cfg.build || downed) break;
        p.build = !p.build;
        p.reloadT = 0;
        p.useT = 0;
        break;
      case Act.BuildPiece:
        if (!this.cfg.build || downed) break;
        if (A <= 3) {
          p.buildPiece = A as BuildPiece;
          p.build = true;
        }
        break;
      case Act.BuildMat:
        if (A <= 2) p.buildMat = A as Mat;
        break;
      case Act.Reload:
        this.startReload(p);
        break;
      case Act.Edit:
        if (!downed) this.editPiece(p);
        break;
      case Act.Ability:
        if (!downed) this.useAbility(p);
        break;
      case Act.Chat:
        this.chat(p, A);
        break;
      case Act.Ping:
        this.ping(p);
        break;
      case Act.HeroSwap:
        if (A === 255) p.swapT = 0;
        else if (this.canSwap(p) === '' && A < HEROES.length && A !== p.hero) {
          p.swapT = SWAP_TIME;
          p.swapTo = A;
        }
        break;
      case Act.Drop: {
        if (A < 1 || A >= SLOT_COUNT || downed) break;
        const s = p.slots[A]!;
        if (s.id < 0) break;
        this.spawnItem({ kind: DropKind.Item, id: s.id, rarity: s.rarity, qty: s.qty }, b.x - Math.sin(p.yaw) * 1.2, b.y + 0.05, b.z - Math.cos(p.yaw) * 1.2).noAutoUntil = this.time + 4;
        p.slots[A] = emptySlot();
        if (p.sel === A) {
          p.sel = 0;
          p.reloadT = 0;
          p.useT = 0;
        }
        break;
      }
      case Act.DropAmmo: {
        if (A > 4 || downed) break;
        const q = Math.min(p.ammo[A]!, 30);
        if (q > 0) {
          p.ammo[A]! -= q;
          this.spawnItem({ kind: DropKind.Ammo, id: A, rarity: 0, qty: q }, b.x - Math.sin(p.yaw) * 1.2, b.y + 0.05, b.z - Math.cos(p.yaw) * 1.2).noAutoUntil = this.time + 4;
        }
        break;
      }
      case Act.Swap: {
        if (A < 1 || B < 1 || A >= SLOT_COUNT || B >= SLOT_COUNT) break;
        const t = p.slots[A]!;
        p.slots[A] = p.slots[B]!;
        p.slots[B] = t;
        if (p.sel === A) p.sel = B;
        else if (p.sel === B) p.sel = A;
        break;
      }
      case Act.Emote:
        if (b.mode === Mode.Ground && !downed) {
          p.emote = A;
          p.emoteT = 6;
          p.build = false;
          this.events.push({ t: 'emote', pid: p.id, id: A });
        }
        break;
      case Act.InteractPress:
        this.interact(p);
        break;
      case Act.BuildRotate:
        break;
      default:
        break;
    }
  }

  // ---------------- Interaktion ----------------

  /** Was würde „Interagieren“ jetzt tun? (für Hinweise) */
  interactTarget(p: Player): { type: 'item' | 'door' | 'chest' | 'ammo' | 'vehicle' | 'exit' | 'revive' | 'vending' | 'bench' | 'zip' | 'hide' | 'unhide'; id: number } | null {
    const b = p.body;
    if (b.mode === Mode.Hide) return { type: 'unhide', id: p.hide };
    if (b.mode === Mode.Zip) return null;
    if (b.mode === Mode.Vehicle) return { type: 'exit', id: p.vehicle };
    if (b.mode === Mode.Downed || b.mode === Mode.Dead || b.mode === Mode.Bus) return null;
    // Wiederbeleben
    for (const q of this.players) {
      if (q === p || q.team !== p.team || q.body.mode !== Mode.Downed || !q.alive) continue;
      if (dist2(q.body.x, q.body.z, b.x, b.z) < REVIVE_RANGE * REVIVE_RANGE && Math.abs(q.body.y - b.y) < 2) return { type: 'revive', id: q.id };
    }
    if (p.bot && p.focus !== -1) {
      const it = p.focus >= 0 ? this.items.find((i) => i.id === p.focus) : undefined;
      if (it) return it.alive && dist2(it.x, it.z, b.x, b.z) < 2.4 * 2.4 && Math.abs(it.y - b.y) < 1.8 ? { type: 'item', id: it.id } : null;
      const pc = p.focus < -1 ? this.world.pieces[-p.focus - 2] : undefined;
      if (pc?.alive && pc.state === 0) {
        if (pc.kind === Kind.Door) return { type: 'door', id: pc.id };
        const d = Math.hypot(clamp(b.x, pc.x - pc.hx, pc.x + pc.hx) - b.x, clamp(b.z, pc.z - pc.hz, pc.z + pc.hz) - b.z);
        return d < INTERACT_RANGE && Math.abs(pc.y - (b.y + 1)) < 2.2 ? { type: pc.kind === Kind.Chest ? 'chest' : 'ammo', id: pc.id } : null;
      }
      return null;
    }
    // Fahrzeuge
    for (const v of this.vehicles) {
      if (!v.alive) continue;
      if (dist2(v.x, v.z, b.x, b.z) < 3.6 * 3.6 && Math.abs(v.y - b.y) < 2.5 && v.seats.some((s) => s < 0)) return { type: 'vehicle', id: v.id };
    }
    // Seilrutschen: id = Rutsche × 2 + Ende
    for (let i = 0; i < this.world.zips.length; i++) {
      const z = this.world.zips[i]!;
      for (let e = 0; e < 2; e++) {
        const dy = (e ? z.y1 : z.y0) - b.y;
        if (dist2(e ? z.x1 : z.x0, e ? z.z1 : z.z0, b.x, b.z) < 3 * 3 && dy > 0 && dy < 7) return { type: 'zip', id: i * 2 + e };
      }
    }
    // Blickrichtung
    const fx = -Math.sin(p.yaw),
      fz = -Math.cos(p.yaw);
    let best: { type: 'item' | 'door' | 'chest' | 'ammo' | 'vending' | 'bench' | 'hide'; id: number } | null = null;
    let bestScore = Infinity;
    this.world.query(b.x - INTERACT_RANGE, b.z - INTERACT_RANGE, b.x + INTERACT_RANGE, b.z + INTERACT_RANGE, (pc) => {
      if (!pc.alive) return;
      const isDoor = pc.kind === Kind.Door,
        isChest = pc.kind === Kind.Chest && pc.state === 0,
        isAmmo = pc.kind === Kind.AmmoBox && pc.state === 0;
      const isVend = pc.kind === Kind.Prop && pc.style === Prop.Vending && pc.state < 3,
        isBench = pc.kind === Kind.Prop && pc.style === Prop.Bench2;
      const isHide = pc.kind === Kind.Prop && isHideout(pc.style) && b.mode === Mode.Ground;
      if (!isDoor && !isChest && !isAmmo && !isVend && !isBench && !isHide) return;
      if (isHide && this.players.some((q) => q.hide === pc.id && q.body.mode === Mode.Hide)) return;
      const cx = clamp(b.x, pc.x - pc.hx, pc.x + pc.hx),
        cz = clamp(b.z, pc.z - pc.hz, pc.z + pc.hz);
      const d = Math.hypot(cx - b.x, cz - b.z);
      if (d > INTERACT_RANGE || Math.abs(pc.y - (b.y + 1)) > 2.2) return;
      const facing = ((pc.x - b.x) * fx + (pc.z - b.z) * fz) / (Math.hypot(pc.x - b.x, pc.z - b.z) || 1);
      const score = d - facing * 0.8 + (isDoor ? 0.6 : isHide ? 1 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = { type: isDoor ? 'door' : isChest ? 'chest' : isAmmo ? 'ammo' : isVend ? 'vending' : isBench ? 'bench' : 'hide', id: pc.id };
      }
    });
    for (const it of this.items) {
      if (!it.alive || it.kind !== DropKind.Item) continue;
      const d2 = dist2(it.x, it.z, b.x, b.z);
      if (d2 > 2.4 * 2.4 || Math.abs(it.y - b.y) > 1.8) continue;
      const d = Math.sqrt(d2);
      const facing = ((it.x - b.x) * fx + (it.z - b.z) * fz) / (d || 1);
      const score = d - facing * 1.2 - 0.5;
      if (score < bestScore) {
        bestScore = score;
        best = { type: 'item', id: it.id };
      }
    }
    return best;
  }

  private interact(p: Player): void {
    const t = this.interactTarget(p);
    if (!t) return;
    const b = p.body;
    switch (t.type) {
      case 'zip':
        startZip(b, this.world.zips[t.id >> 1]!, t.id & 1);
        p.build = false;
        p.useT = 0;
        p.emote = -1;
        this.sfx(Sfx.Glide, p);
        break;
      case 'hide': {
        const pc = this.world.pieces[t.id]!;
        p.hide = pc.id;
        p.hideX = b.x;
        p.hideY = b.y;
        p.hideZ = b.z;
        b.mode = Mode.Hide;
        b.x = pc.x;
        b.y = pc.y - pc.hy;
        b.z = pc.z;
        b.vx = b.vy = b.vz = 0;
        b.crouch = true;
        p.build = false;
        p.useT = p.reloadT = 0;
        p.burstLeft = 0;
        p.emote = -1;
        p.aiming = p.firing = false;
        this.sfx(Sfx.Door, p);
        break;
      }
      case 'unhide':
        this.leaveHide(p);
        break;
      case 'exit':
        this.exitVehicle(p);
        break;
      case 'vehicle': {
        const v = this.vehicles[t.id];
        if (!v) break;
        const seat = v.seats.findIndex((s) => s < 0);
        if (seat < 0) break;
        v.seats[seat] = p.id;
        p.vehicle = v.id;
        p.seat = seat;
        b.mode = Mode.Vehicle;
        p.build = false;
        p.useT = 0;
        this.sfx(Sfx.Enter, p);
        break;
      }
      case 'door': {
        const pc = this.world.pieces[t.id]!;
        const ns = pc.state ? 0 : 1;
        // Tür nicht schließen, wenn jemand darin steht
        if (ns === 0) {
          for (const q of this.players) {
            if (!q.alive) continue;
            const qb = q.body;
            if (Math.abs(qb.x - pc.x) < pc.hx + PLAYER_RADIUS && Math.abs(qb.z - pc.z) < pc.hz + PLAYER_RADIUS && qb.y < pc.y + pc.hy && qb.y + 1.8 > pc.y - pc.hy) return;
          }
        }
        this.world.setState(pc.id, ns);
        this.events.push({ t: 'state', id: pc.id, state: ns });
        this.sfx(Sfx.Door, p);
        break;
      }
      case 'vending': {
        // Riftautomat: 100 Münzen, dreimal nutzbar
        const pc = this.world.pieces[t.id]!;
        if (p.coins < VENDING_COST) {
          this.sfx(Sfx.Empty, p);
          break;
        }
        p.coins -= VENDING_COST;
        this.world.setState(pc.id, pc.state + 1);
        this.events.push({ t: 'state', id: pc.id, state: pc.state }, { t: 'fx', k: 3, x: pc.x, y: pc.y, z: pc.z });
        this.sfx(Sfx.Buy, p);
        rollVending(this.rng).forEach((s, i) => {
          const x = b.x + (i - 1) * 0.6,
            z = b.z;
          this.spawnItem(s, x, b.y + 0.05, z);
        });
        break;
      }
      case 'bench': {
        const c = this.upgradeCost(p);
        if (c < 0 || p.coins < c) {
          this.sfx(Sfx.Empty, p);
          break;
        }
        p.coins -= c;
        p.slots[p.sel]!.rarity = this.nextRarity(p);
        const pc = this.world.pieces[t.id]!;
        this.events.push({ t: 'fx', k: 3, x: pc.x, y: pc.y, z: pc.z });
        this.sfx(Sfx.Buy, p);
        break;
      }
      case 'chest':
      case 'ammo': {
        const pc = this.world.pieces[t.id]!;
        if (pc.state) break;
        this.world.setState(pc.id, 1);
        this.events.push({ t: 'state', id: pc.id, state: 1 });
        const specs = t.type === 'chest' ? (this.supplies.has(pc.id) ? rollSupply(this.rng) : rollChest(this.rng, 0)) : rollAmmoBox(this.rng);
        // Gegenstände zwischen Kiste und Spieler auffächern
        let tx = b.x - pc.x,
          tz = b.z - pc.z;
        const tl = Math.hypot(tx, tz) || 1;
        tx /= tl;
        tz /= tl;
        specs.forEach((s, i) => {
          const side = (i - (specs.length - 1) / 2) * 0.75;
          const x = pc.x + tx * (pc.hx + pc.hz + 0.5) - tz * side,
            z = pc.z + tz * (pc.hx + pc.hz + 0.5) + tx * side;
          const gy = this.world.groundAt(x, z, 0.2, pc.y + pc.hy + 0.2).h;
          this.spawnItem(s, x, gy + 0.05, z);
        });
        if (t.type === 'chest') p.stats.chests++;
        this.sfx(Sfx.Chest, p);
        break;
      }
      case 'item': {
        const it = this.items.find((i) => i.id === t.id);
        if (it) this.pickup(p, it, true);
        break;
      }
      default:
        break;
    }
  }

  /** Versteck verlassen: zurück an den Einstiegspunkt */
  private leaveHide(p: Player): void {
    const b = p.body;
    b.x = p.hideX;
    b.y = p.hideY;
    b.z = p.hideZ;
    b.vx = b.vy = b.vz = 0;
    b.crouch = false;
    b.mode = Mode.Ground;
    p.hide = -1;
    this.sfx(Sfx.Door, p);
  }

  /** Ruf ans Team: Bots kommen zu `pid`, bis die Zeit abläuft */
  readonly rally = new Map<number, { pid: number; until: number }>();

  private chat(p: Player, k: number): void {
    if (k >= CHAT.length || this.time - p.chatT < CHAT_GAP) return;
    p.chatT = this.time;
    this.events.push({ t: 'chat', pid: p.id, k, team: p.team, all: !!this.rules.peace, x: p.body.x, z: p.body.z });
    if (CHAT_RALLY.includes(k) && !this.rules.peace) this.rally.set(p.team, { pid: p.id, until: this.time + 20 });
  }

  private nextRarity(p: Player): number {
    const s = p.slots[p.sel];
    const w = s ? weapon(s.id) : undefined;
    if (!s || !w || w.type !== 0 || s.rarity >= 4) return -1;
    return w.rarities.find((r) => r > s.rarity) ?? -1;
  }
  /** Preis der nächsten Aufwertung der Waffe in der Hand (−1 = nicht möglich) */
  upgradeCost(p: Player): number {
    const r = this.nextRarity(p);
    return r < 0 ? -1 : UPGRADE_COST[r] ?? -1;
  }

  /** Markierung setzen: Gegner, Beute oder Ort im Fadenkreuz */
  private ping(p: Player): void {
    const ray = this.aimRay(p);
    const h = this.traceShot(p, ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz, 400, this.tick, ray.ex, ray.ey, ray.ez);
    if (h.t >= 399 && !h.player) return;
    const x = ray.ox + ray.dx * h.t,
      y = ray.oy + ray.dy * h.t,
      z = ray.oz + ray.dz * h.t;
    if (h.player) {
      this.events.push({ t: 'ping', pid: p.id, team: p.team, k: 1, x, y: h.player.body.y + 2, z, item: 0 });
      return;
    }
    const it = this.items.find((i) => i.alive && i.kind === DropKind.Item && dist2(i.x, i.z, x, z) < 2.2 && Math.abs(i.y - y) < 1.5);
    this.events.push({ t: 'ping', pid: p.id, team: p.team, k: it ? 2 : 0, x: it ? it.x : x, y: it ? it.y + 0.6 : y, z: it ? it.z : z, item: it ? it.item : 0 });
  }

  private exitVehicle(p: Player): void {
    const v = this.vehicles[p.vehicle];
    const b = p.body;
    if (v) {
      const i = v.seats.indexOf(p.id);
      if (i >= 0) v.seats[i] = -1;
      const side = p.seat % 2 === 0 ? -1 : 1;
      const c = Math.cos(v.yaw),
        s = Math.sin(v.yaw);
      b.x = v.x + side * 2.4 * c;
      b.z = v.z - side * 2.4 * s;
      b.y = this.world.groundAt(b.x, b.z, PLAYER_RADIUS, v.y + 2).h;
      b.vx = -Math.sin(v.yaw) * v.speed * 0.5;
      b.vz = -Math.cos(v.yaw) * v.speed * 0.5;
    }
    p.vehicle = -1;
    p.seat = -1;
    b.mode = Mode.Air;
    b.vy = 2;
  }

  private reviveLogic(p: Player, inp: PlayerInput): void {
    const holding = (inp.buttons & Btn.Interact) !== 0;
    if (!holding || p.body.mode === Mode.Downed) {
      p.reviveT = 0;
      p.reviveTarget = -1;
      return;
    }
    const t = this.interactTarget(p);
    if (!t || t.type !== 'revive') {
      p.reviveT = 0;
      p.reviveTarget = -1;
      return;
    }
    if (p.reviveTarget !== t.id) {
      p.reviveTarget = t.id;
      p.reviveT = 0;
    }
    p.reviveT += DT;
    if (p.reviveT >= REVIVE_TIME) {
      const q = this.byId.get(t.id);
      if (q && q.body.mode === Mode.Downed) {
        q.body.mode = Mode.Ground;
        q.body.vx = q.body.vz = 0;
        q.hp = 30;
        q.shield = 0;
        q.bleed = 0;
        this.clearControl(q);
        p.stats.revives++;
        this.events.push({ t: 'revived', pid: q.id, by: p.id });
      }
      p.reviveT = 0;
      p.reviveTarget = -1;
    }
  }

  // ---------------- Kampf ----------------

  private startReload(p: Player): void {
    const s = p.slots[p.sel];
    if (!s) return;
    const w = weapon(s.id);
    if (!w || w.type !== 0 || p.reloadT > 0) return;
    if (s.qty >= w.mag || p.ammo[w.ammo]! <= 0) return;
    p.reloadT = reloadFor(w, s.rarity);
    p.burstLeft = 0;
    this.sfx(Sfx.Reload, p);
  }

  private combat(p: Player, inp: PlayerInput): void {
    const b = p.body;
    p.fireCd = Math.max(0, p.fireCd - DT);
    p.bloom = Math.max(0, p.bloom - DT * 0.12);
    const downed = b.mode === Mode.Downed;
    if (downed) return;
    const fire = (inp.buttons & Btn.Fire) !== 0;
    const firePressed = fire && !p.firePrev;
    p.firePrev = fire;

    // Bauen
    if (p.build) {
      if (fire && p.fireCd <= 0) this.tryBuild(p);
      return;
    }

    const slot = p.slots[p.sel]!;
    // Nachladen
    if (p.reloadT > 0) {
      p.reloadT -= DT;
      if (p.reloadT <= 0) {
        const w = weapon(slot.id);
        if (w) {
          const need = w.mag - slot.qty;
          const take = Math.min(need, p.ammo[w.ammo]!);
          slot.qty += take;
          p.ammo[w.ammo]! -= take;
        }
        p.reloadT = 0;
      }
      return;
    }

    // Verbrauchsgüter
    const cons = consumable(slot.id);
    if (cons) {
      if (p.useT > 0) {
        p.useT -= DT;
        if (p.useT <= 0) {
          p.useT = 0;
          if (cons.hp > 0 && p.hp < cons.hpCap) p.hp = Math.min(cons.hpCap, MAX_HP, p.hp + cons.hp);
          if (cons.shield > 0 && p.shield < cons.shieldCap) p.shield = Math.min(cons.shieldCap, MAX_SHIELD, p.shield + cons.shield);
          slot.qty--;
          if (slot.qty <= 0) {
            p.slots[p.sel] = emptySlot();
            p.sel = 0;
          }
          this.sfx(cons.shield > 0 ? Sfx.Shield : Sfx.Heal, p);
        }
        return;
      }
      if (fire && p.fireCd <= 0) {
        const can = (cons.hp > 0 && p.hp < cons.hpCap) || (cons.shield > 0 && p.shield < cons.shieldCap);
        if (can) {
          p.useT = cons.time;
          p.useTotal = cons.time;
        } else p.fireCd = 0.4;
      }
      return;
    }

    // Riftgeräte
    const gd = gadget(slot.id);
    if (gd) {
      if (firePressed && p.fireCd <= 0 && gd.id !== Gadget.SelfRevive) {
        p.fireCd = 0.8;
        if (gd.id === Gadget.Rift) this.openRift(p);
        else this.throwGrenade(p, gd.id);
        slot.qty--;
        if (slot.qty <= 0) {
          p.slots[p.sel] = emptySlot();
          p.sel = 0;
        }
      }
      return;
    }

    // Spitzhacke
    if (p.sel === 0) {
      if (fire && p.fireCd <= 0) this.swing(p);
      return;
    }

    const w = weapon(slot.id);
    if (!w) return;

    // Granate
    if (w.id === GRENADE_ID) {
      if (fire && p.fireCd <= 0 && slot.qty > 0) {
        this.throwGrenade(p);
        slot.qty--;
        p.fireCd = 1;
        if (slot.qty <= 0) {
          p.slots[p.sel] = emptySlot();
          p.sel = 0;
        }
      }
      return;
    }

    // Rotationswaffe läuft beim Halten an und beim Loslassen aus
    if (w.spinup) p.spin = fire && p.reloadT <= 0 ? Math.min(1, p.spin + DT / w.spinup) : Math.max(0, p.spin - DT * 1.5);
    // Gedrückt halten feuert mit der Feuerrate der Waffe (auch Halbautomatik – angenehmer auf Touch)
    if ((!fire && p.burstLeft <= 0) || p.fireCd > 0) return;
    if (slot.qty <= 0) {
      p.burstLeft = 0;
      if (p.ammo[w.ammo]! > 0) this.startReload(p);
      else if (firePressed) {
        this.sfx(Sfx.Empty, p);
        p.fireCd = 0.3;
      }
      return;
    }
    slot.qty--;
    p.shots++;
    this.fireWeapon(p, w.id, slot.rarity, inp.viewTick);
    if (w.burst) {
      if (p.burstLeft > 0) p.burstLeft--;
      else p.burstLeft = w.burst - 1;
      p.fireCd = p.burstLeft > 0 ? 0.075 : 1 / w.rate;
    } else p.fireCd = fireInterval(w, p.spin);
    p.emote = -1;
    if (slot.qty <= 0 && p.ammo[w.ammo]! > 0) {
      p.burstLeft = 0;
      this.startReload(p);
    }
  }

  /** Augenposition und Zielstrahl (Kamera-Schulter-Versatz wie im Client). */
  aimRay(p: Player): { ox: number; oy: number; oz: number; dx: number; dy: number; dz: number; ex: number; ey: number; ez: number } {
    const b = p.body;
    const h = bodyHeight(b);
    const ey = b.y + Math.min(EYE_HEIGHT, h - 0.15);
    const cp = Math.cos(p.pitch);
    const dx = -Math.sin(p.yaw) * cp,
      dy = Math.sin(p.pitch),
      dz = -Math.cos(p.yaw) * cp;
    // Schulterversatz (rechts) – der Kamerastrahl geht durch diesen Punkt
    const rx = Math.cos(p.yaw),
      rz = -Math.sin(p.yaw);
    const sh = SHOULDER;
    return { ox: b.x + rx * sh, oy: ey + 0.25, oz: b.z + rz * sh, dx, dy, dz, ex: b.x, ey, ez: b.z };
  }

  private spreadDir(p: Player, w: (typeof WEAPONS)[number], dx: number, dy: number, dz: number): [number, number, number] {
    const b = p.body;
    const moving = Math.hypot(b.vx, b.vz) > 1;
    let s = p.aiming ? w.spreadAim : w.spreadHip;
    if (moving) s += w.spreadMove;
    if (b.mode === Mode.Air || b.mode === Mode.Vehicle) s += 0.03;
    if (b.crouch && !moving) s *= 0.75;
    s += p.bloom;
    if (s <= 0) return [dx, dy, dz];
    // zufällige Abweichung in einem Kegel
    const r = s * Math.sqrt(this.rng.next());
    const a = this.rng.next() * Math.PI * 2;
    // Basis senkrecht zu d
    let ux = -dz,
      uy = 0,
      uz = dx;
    let ul = Math.hypot(ux, uy, uz);
    if (ul < 1e-6) {
      ux = 1;
      uz = 0;
      ul = 1;
    }
    ux /= ul;
    uz /= ul;
    const vx = dy * uz - dz * uy,
      vy = dz * ux - dx * uz,
      vz = dx * uy - dy * ux;
    const ca = Math.cos(a) * r,
      sa = Math.sin(a) * r;
    const nx = dx + ux * ca + vx * sa,
      ny = dy + uy * ca + vy * sa,
      nz = dz + uz * ca + vz * sa;
    const nl = Math.hypot(nx, ny, nz);
    return [nx / nl, ny / nl, nz / nl];
  }

  private fireWeapon(p: Player, wid: number, rarity: number, viewTick: number): void {
    const w = WEAPONS[wid]!;
    const ray = this.aimRay(p);
    if (w.projectile) {
      this.spawnRocket(p, wid, rarity, ray);
      return;
    }
    const dmg = damageFor(w, rarity);
    const rewind = this.rewindTick(viewTick);
    for (let i = 0; i < w.pellets; i++) {
      const [dx, dy, dz] = this.spreadDir(p, w, ray.dx, ray.dy, ray.dz);
      const hit = this.traceShot(p, ray.ox, ray.oy, ray.oz, dx, dy, dz, w.range, rewind, ray.ex, ray.ey, ray.ez);
      const ex = ray.ox + dx * hit.t,
        ey = ray.oy + dy * hit.t,
        ez = ray.oz + dz * hit.t;
      let kind = 0;
      if (hit.player) {
        const fall = hit.t <= w.falloffStart ? 1 : Math.max(w.falloffMin, 1 - ((hit.t - w.falloffStart) / Math.max(1, w.range - w.falloffStart)) * (1 - w.falloffMin));
        const amount = dmg * fall * (hit.head ? w.headMul : 1);
        this.damage(hit.player, amount, p.id, wid, hit.head, Cause.Weapon, ray.ex, ray.ez);
        kind = hit.head ? 3 : 2;
      } else if (hit.piece >= 0) {
        this.damagePiece(hit.piece, dmg * w.structMul * 0.5, p);
        kind = 1;
      }
      // Für Schrot nur einige Leuchtspuren senden
      if (i < 3 || kind >= 2) this.events.push({ t: 'shot', pid: p.id, w: wid, ox: ray.ex, oy: ray.ey, oz: ray.ez, ex, ey, ez, hit: kind });
    }
    p.bloom = Math.min(0.08, p.bloom + w.spreadHip * 0.18);
  }

  private rewindTick(viewTick: number): number {
    const min = this.tick - MAX_REWIND * TICK_RATE;
    if (!viewTick || viewTick > this.tick) return this.tick;
    return Math.max(min, viewTick);
  }

  /** Strahl gegen Spieler (zurückgespult) und Welt. */
  traceShot(
    shooter: Player,
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    range: number,
    atTick: number,
    eyeX: number,
    eyeY: number,
    eyeZ: number,
  ): { t: number; player: Player | null; head: boolean; piece: number } {
    const wh = this.world.raycast(ox, oy, oz, dx, dy, dz, range);
    let bestT = wh.t,
      bestP: Player | null = null,
      head = false;
    for (const q of this.players) {
      if (q === shooter || !q.alive || q.body.mode === Mode.Bus) continue;
      if (q.team === shooter.team && q.body.mode !== Mode.Dead) continue;
      if (q.body.mode === Mode.Dead) continue;
      const [qx, qy, qz, qh] = this.historyAt(q, atTick);
      // Grobfilter
      const cx = qx - ox,
        cz = qz - oz;
      const along = cx * dx + cz * dz;
      if (along < -2 || along > bestT + 2) continue;
      const hit = rayCapsule(ox, oy, oz, dx, dy, dz, qx, qy, qz, qh);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestP = q;
        head = hit.head;
      }
    }
    // Verdeckung zwischen Auge und Trefferpunkt prüfen (keine Schüsse um Ecken aus der Kamera)
    const hx = ox + dx * bestT,
      hy = oy + dy * bestT,
      hz = oz + dz * bestT;
    const ddx = hx - eyeX,
      ddy = hy - eyeY,
      ddz = hz - eyeZ;
    const dl = Math.hypot(ddx, ddy, ddz);
    if (dl > 0.6) {
      const block = this.world.raycast(eyeX, eyeY, eyeZ, ddx / dl, ddy / dl, ddz / dl, dl - 0.3);
      if (block.piece !== -2) {
        const t = Math.hypot(eyeX + (ddx / dl) * block.t - ox, eyeY + (ddy / dl) * block.t - oy, eyeZ + (ddz / dl) * block.t - oz);
        return { t, player: null, head: false, piece: block.piece };
      }
    }
    return { t: bestT, player: bestP, head, piece: bestP ? -2 : wh.piece };
  }

  private recordHistory(): void {
    const i = this.tick % HIST;
    for (const p of this.players) {
      p.hx[i] = p.body.x;
      p.hy[i] = p.body.y;
      p.hz[i] = p.body.z;
      p.hh[i] = bodyHeight(p.body);
    }
  }

  /** Position eines Spielers zu einem (gebrochenen) vergangenen Tick. */
  historyAt(p: Player, t: number): [number, number, number, number] {
    if (t >= this.tick - 0.001) return [p.body.x, p.body.y, p.body.z, bodyHeight(p.body)];
    const t0 = Math.floor(t),
      f = t - t0;
    if (this.tick - t0 >= HIST - 1 || t0 < 1) return [p.body.x, p.body.y, p.body.z, bodyHeight(p.body)];
    // Der aktuelle Tick ist erst am Ende von step() im Verlauf – bis dahin gilt der Körperzustand
    const at = (k: number): [number, number, number, number] => {
      if (k >= this.tick) return [p.body.x, p.body.y, p.body.z, bodyHeight(p.body)];
      const i = ((k % HIST) + HIST) % HIST;
      return [p.hx[i]!, p.hy[i]!, p.hz[i]!, p.hh[i]!];
    };
    const a = at(t0),
      b = at(t0 + 1);
    // Sprünge (Teleport) nicht interpolieren
    if (Math.abs(b[0] - a[0]) > 8 || Math.abs(b[2] - a[2]) > 8) return b;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, b[3]];
  }

  private swing(p: Player): void {
    p.fireCd = 0.5;
    p.emote = -1;
    const ray = this.aimRay(p);
    // Nahkampf vom Auge aus
    const eyeOx = ray.ex,
      eyeOy = ray.ey,
      eyeOz = ray.ez;
    const range = 2.9;
    const wh = this.world.raycast(eyeOx, eyeOy, eyeOz, ray.dx, ray.dy, ray.dz, range);
    // Spieler in Reichweite?
    let target: Player | null = null,
      tt = wh.t;
    for (const q of this.players) {
      if (q === p || !q.alive || q.team === p.team || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus) continue;
      const h = rayCapsule(eyeOx, eyeOy, eyeOz, ray.dx, ray.dy, ray.dz, q.body.x, q.body.y, q.body.z, bodyHeight(q.body), 0.25);
      if (h && h.t < tt) {
        tt = h.t;
        target = q;
      }
    }
    this.events.push({ t: 'shot', pid: p.id, w: 100, ox: eyeOx, oy: eyeOy, oz: eyeOz, ex: eyeOx + ray.dx * tt, ey: eyeOy + ray.dy * tt, ez: eyeOz + ray.dz * tt, hit: target ? 2 : wh.piece >= 0 ? 1 : 0 });
    if (target) {
      this.damage(target, 14, p.id, 100, false, Cause.Melee, p.body.x, p.body.z);
      return;
    }
    if (wh.piece >= 0) {
      const pc = this.world.pieces[wh.piece]!;
      const m = harvestMat(pc);
      if (m !== Mat.None && !isBuilt(pc.kind) && pc.team < 0) {
        const gain = pc.kind === Kind.Tree ? 7 : pc.kind === Kind.Rock || pc.kind === Kind.Crystal ? 6 : pc.kind === Kind.Car ? 8 : 4;
        const add = Math.min(gain, MAX_MATERIAL - p.mats[m]!);
        p.mats[m]! += add;
        p.stats.harvested += add;
      }
      this.damagePiece(wh.piece, pc.kind === Kind.Tree || pc.kind === Kind.Rock ? 55 : 50, p);
      this.sfx(Sfx.Harvest, p);
    }
  }

  /** Flaschenrift: Riss unter den Füßen schleudert hoch, danach Gleiter */
  private openRift(p: Player): void {
    const b = p.body;
    this.events.push({ t: 'fx', k: 2, x: b.x, y: b.y, z: b.z });
    b.y += 0.5;
    b.vy = 40;
    b.mode = Mode.Air;
    b.canGlide = true;
    b.crouch = false;
    this.sfx(Sfx.Pad, p);
  }

  /** Stoßwelle: alles im Umkreis wegschleudern, ohne Schaden (auch kein Sturzschaden durch den Gleiter) */
  private impulse(x: number, y: number, z: number): void {
    const R = 6;
    this.events.push({ t: 'fx', k: 0, x, y, z });
    for (const q of this.players) {
      if (!q.alive || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus || q.body.mode === Mode.Downed) continue;
      const dx = q.body.x - x,
        dy = q.body.y + 0.9 - y,
        dz = q.body.z - z;
      const d = Math.hypot(dx, dy, dz);
      if (d > R) continue;
      if (q.body.mode === Mode.Vehicle || q.body.mode === Mode.Hide) continue;
      const k = 24 * (1 - (d / R) * 0.45);
      const h = Math.hypot(dx, dz) || 1;
      q.body.vx = (dx / h) * k * 0.9;
      q.body.vz = (dz / h) * k * 0.9;
      q.body.vy = 13;
      q.body.mode = Mode.Air;
      q.body.canGlide = true;
    }
    for (const v of this.vehicles) if (v.alive && Math.hypot(v.x - x, v.z - z) < R) v.vy = 9;
  }

  private throwGrenade(p: Player, wid = GRENADE_ID): void {
    const ray = this.aimRay(p);
    const sp = 22;
    this.projectiles.push({
      id: this.nextProjId++,
      owner: p.id,
      weapon: wid,
      x: ray.ex,
      y: ray.ey + 0.2,
      z: ray.ez,
      vx: ray.dx * sp + p.body.vx * 0.5,
      vy: ray.dy * sp + 5,
      vz: ray.dz * sp + p.body.vz * 0.5,
      fuse: wid === GRENADE_ID ? 2.6 : 1.4,
      alive: true,
      rarity: 1,
    });
  }

  private spawnRocket(p: Player, wid: number, rarity: number, ray: ReturnType<Match['aimRay']>): void {
    const w = WEAPONS[wid]!;
    const sp = w.speed ?? 55;
    // Zielpunkt aus Kamerastrahl, Rakete startet an der Figur
    const wh = this.world.raycast(ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz, 400);
    const tx = ray.ox + ray.dx * wh.t,
      ty = ray.oy + ray.dy * wh.t,
      tz = ray.oz + ray.dz * wh.t;
    let dx = tx - ray.ex,
      dy = ty - ray.ey,
      dz = tz - ray.ez;
    const l = Math.hypot(dx, dy, dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
    // Streuung (Hüfte/Bewegung) und Bogenausgleich für Geschosse mit Fall
    if (w.model !== 'launcher') [dx, dy, dz] = this.spreadDir(p, w, dx, dy, dz);
    if (w.gravity) {
      const flat = Math.hypot(tx - ray.ex, tz - ray.ez);
      const tt = flat / sp;
      dy += (0.5 * w.gravity * tt * tt) / Math.max(1, flat);
      const nl = Math.hypot(dx, dy, dz);
      dx /= nl;
      dy /= nl;
      dz /= nl;
    }
    this.projectiles.push({ id: this.nextProjId++, owner: p.id, weapon: wid, x: ray.ex + dx * 0.8, y: ray.ey + dy * 0.8, z: ray.ez + dz * 0.8, vx: dx * sp, vy: dy * sp, vz: dz * sp, fuse: 8, alive: true, rarity });
    this.events.push({ t: 'shot', pid: p.id, w: wid, ox: ray.ex, oy: ray.ey, oz: ray.ez, ex: ray.ex + dx * 2, ey: ray.ey + dy * 2, ez: ray.ez + dz * 2, hit: 0 });
  }

  /** Riftsplitter verfallen lassen, Wiedereinstieg ausführen. */
  private stepReboot(): void {
    if (this.tick % 15 === 0) for (const it of this.items) if (it.alive && it.expires !== undefined && it.expires <= this.time) this.removeItem(it);
    for (const p of this.players) {
      if (!p.rebootAt || this.time < p.rebootAt) continue;
      p.rebootAt = 0;
      if (p.alive || p.place || this.phase !== Phase.Play) continue;
      const by = this.byId.get(p.rebootBy);
      const anchor = by && by.alive ? by : this.players.find((q) => q.team === p.team && q.alive);
      if (!anchor) continue;
      this.reboot(p, anchor);
    }
  }

  /** Automatische Rückkehr (Modi Neustart und Live-Insel) */
  private stepRespawn(): void {
    for (const p of this.players) {
      if (!p.respawnAt || p.alive || this.time < p.respawnAt || this.phase !== Phase.Play) continue;
      if (this.rules.respawn === 'team') {
        const mate = this.players.find((q) => q.team === p.team && q.alive && q.body.mode !== Mode.Downed);
        if (!mate) continue; // Team ist komplett ausgeschieden oder liegt am Boden
        p.respawnAt = 0;
        this.reboot(p, mate);
      } else {
        p.respawnAt = 0;
        this.dropIn(p);
        this.events.push({ t: 'revived', pid: p.id, by: p.id });
      }
    }
  }

  /** Ausgeschiedenen Spieler über dem Teamkameraden absetzen. */
  reboot(p: Player, anchor: Player): void {
    const a = this.rng.next() * Math.PI * 2;
    this.airdrop(p, anchor.body.x + Math.cos(a) * 6, anchor.body.z + Math.sin(a) * 6);
    this.events.push({ t: 'revived', pid: p.id, by: anchor.id });
  }

  /** Neu in der Luft absetzen: freier Fall, Gleiter, Spitzhacke und Pistole (oder Startausrüstung). */
  private airdrop(p: Player, x: number, z: number): void {
    const b = p.body;
    b.x = clamp(x, 20, MAP_SIZE - 20);
    b.z = clamp(z, 20, MAP_SIZE - 20);
    b.y = Math.max(this.world.terrain.height(b.x, b.z), WATER_LEVEL) + 90;
    b.vx = b.vy = b.vz = 0;
    b.mode = Mode.Freefall;
    b.canGlide = true;
    b.stam = 100;
    b.tired = false;
    p.place = 0;
    p.over = this.rules.overshield ? OVERSHIELD : 0;
    this.botBrains.delete(p.id);
    p.alive = true;
    p.hp = MAX_HP;
    p.shield = 0;
    p.bleed = 0;
    p.slots = Array.from({ length: SLOT_COUNT }, emptySlot);
    p.slots[0] = { id: 100, rarity: 0, qty: 0 };
    p.slots[1] = { id: 0, rarity: 0, qty: WEAPONS[0]!.mag };
    p.sel = 0;
    p.ammo = [0, 0, 0, 0, 0];
    p.ammo[WEAPONS[0]!.ammo] = 36;
    p.mats = [0, 0, 0];
    p.lastAttacker = -1;
    p.assistBy.clear();
    this.clearControl(p);
    this.startGear(p);
  }

  /** Nach Tod, Rückkehr oder Wiederbeleben: keine alten Eingaben und Aktionen weiterlaufen lassen.
   *  Ohne das wiederholte nextInput() die letzte Eingabe vor dem Tod (z. B. Sprint nach vorn), und ein
   *  laufender Stieransturm schob die Figur nach dem Aufstehen weiter geradeaus. */
  clearControl(p: Player): void {
    p.queue.length = 0;
    const l = p.last;
    l.mx = l.mz = 0;
    l.buttons = 0;
    l.actions = [];
    p.abilT = 0;
    p.rammed.length = 0;
    p.reviveT = 0;
    p.reviveTarget = -1;
    p.useT = 0;
    p.reloadT = 0;
    p.swapT = 0;
    p.selfT = 0;
    p.emote = -1;
    p.firing = false;
    p.aiming = false;
    p.build = false;
    p.burstLeft = 0;
    const b = p.body;
    b.crouch = false;
    b.prevBtn = 0;
    b.climbT = 0;
    b.airTime = 0;
    b.kicked = false;
  }

  /** Versorgungskiste über einem zufälligen Punkt im Zielkreis abwerfen. */
  dropSupply(): void {
    const z = this.zone;
    const a = this.rng.next() * Math.PI * 2,
      r = Math.sqrt(this.rng.next()) * z.tr * 0.7;
    const x = clamp(z.tx + Math.cos(a) * r, 40, MAP_SIZE - 40),
      zz = clamp(z.tz + Math.sin(a) * r, 40, MAP_SIZE - 40);
    const y = Math.max(this.world.terrain.height(x, zz), WATER_LEVEL) + 110;
    this.projectiles.push({ id: this.nextProjId++, owner: -1, weapon: SUPPLY_DROP, x, y, z: zz, vx: 0, vy: -5, vz: 0, fuse: 999, alive: true, rarity: 4 });
  }

  private stepSupply(pr: Projectile): void {
    pr.y += pr.vy * DT;
    const g = this.world.groundAt(pr.x, pr.z, 0.7, pr.y + 1);
    const ground = Math.max(g.h, WATER_LEVEL);
    if (pr.y > ground) return;
    pr.alive = false;
    const piece = makePiece(Kind.Chest, pr.x, ground + 0.4, pr.z, 0.55, 0.4, 0.4, { mat: Mat.Wood, style: SUPPLY_STYLE });
    const id = this.world.add(piece);
    this.supplies.add(id);
    this.events.push({ t: 'pieceAdd', p: piece });
  }

  /** Verdeckt eine Rauchwolke die Sicht zwischen zwei Punkten? */
  smokeBetween(ax: number, az: number, bx: number, bz: number): boolean {
    for (const s of this.smokes) {
      if (s.until < this.time) continue;
      const dx = bx - ax,
        dz = bz - az;
      const t = clamp(((s.x - ax) * dx + (s.z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      if (Math.hypot(ax + dx * t - s.x, az + dz * t - s.z) < SMOKE_R * 0.85) return true;
    }
    return false;
  }

  private stepProjectiles(): void {
    while (this.smokes.length && this.smokes[0]!.until < this.time) this.smokes.shift();
    for (const pr of this.projectiles) {
      if (!pr.alive) continue;
      if (pr.weapon === SUPPLY_DROP) {
        this.stepSupply(pr);
        continue;
      }
      pr.fuse -= DT;
      const gad = pr.weapon === Gadget.Impulse || pr.weapon === Gadget.Smoke;
      const grenade = pr.weapon === GRENADE_ID || gad;
      const pw = WEAPONS[gad ? GRENADE_ID : pr.weapon]!;
      if (grenade) pr.vy -= 20 * DT;
      else if (pw.gravity) pr.vy -= pw.gravity * DT;
      const sp = Math.hypot(pr.vx, pr.vy, pr.vz);
      const step = sp * DT;
      if (step > 0) {
        const dx = pr.vx / sp,
          dy = pr.vy / sp,
          dz = pr.vz / sp;
        const h = this.world.raycast(pr.x, pr.y, pr.z, dx, dy, dz, step);
        // Spielertreffer (Raketen)
        let hitPlayer = false,
          target: Player | null = null,
          head = false,
          tHit = h.t;
        if (!grenade) {
          for (const q of this.players) {
            if (!q.alive || q.id === pr.owner || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus) continue;
            const c = rayCapsule(pr.x, pr.y, pr.z, dx, dy, dz, q.body.x, q.body.y, q.body.z, bodyHeight(q.body), 0.2);
            if (c && c.t < tHit) {
              hitPlayer = true;
              target = q;
              head = c.head;
              tHit = c.t;
            }
          }
        }
        if (pw.blast === 0 && (h.piece !== -2 || hitPlayer)) {
          // Bolzen: Direkttreffer ohne Explosion
          pr.alive = false;
          pr.x += dx * tHit;
          pr.y += dy * tHit;
          pr.z += dz * tHit;
          const owner = this.byId.get(pr.owner);
          const dmg = damageFor(pw, pr.rarity);
          if (target) this.damage(target, dmg * (head ? pw.headMul : 1), pr.owner, pr.weapon, head, Cause.Weapon, pr.x - dx, pr.z - dz);
          else if (h.piece >= 0) this.damagePiece(h.piece, dmg * pw.structMul * 0.5, owner ?? null);
          this.events.push({ t: 'shot', pid: NO_SHOOTER, w: pr.weapon, ox: pr.x, oy: pr.y, oz: pr.z, ex: pr.x, ey: pr.y, ez: pr.z, hit: target ? (head ? 3 : 2) : 1 });
          continue;
        }
        if (h.piece !== -2 || hitPlayer) {
          if (grenade && !hitPlayer) {
            // abprallen
            pr.x += dx * h.t * 0.95;
            pr.y += dy * h.t * 0.95;
            pr.z += dz * h.t * 0.95;
            const dot = pr.vx * h.nx + pr.vy * h.ny + pr.vz * h.nz;
            pr.vx = (pr.vx - 2 * dot * h.nx) * 0.45;
            pr.vy = (pr.vy - 2 * dot * h.ny) * 0.45;
            pr.vz = (pr.vz - 2 * dot * h.nz) * 0.45;
          } else {
            pr.x += dx * h.t;
            pr.y += dy * h.t;
            pr.z += dz * h.t;
            this.explode(pr);
            continue;
          }
        } else {
          pr.x += pr.vx * DT;
          pr.y += pr.vy * DT;
          pr.z += pr.vz * DT;
        }
      }
      if (pr.alive && (pr.fuse <= 0 || pr.y < -20)) {
        if (pw.blast === 0) pr.alive = false;
        else this.explode(pr);
      }
    }
    if (this.tick % 60 === 0) {
      let w = 0;
      for (const pr of this.projectiles) if (pr.alive) this.projectiles[w++] = pr;
      this.projectiles.length = w;
    }
  }

  private explode(pr: Projectile): void {
    pr.alive = false;
    if (pr.weapon === Gadget.Impulse) return this.impulse(pr.x, pr.y, pr.z);
    if (pr.weapon === Gadget.Smoke) {
      this.smokes.push({ x: pr.x, y: pr.y, z: pr.z, until: this.time + SMOKE_TIME });
      this.events.push({ t: 'fx', k: 1, x: pr.x, y: pr.y, z: pr.z });
      return;
    }
    const w = WEAPONS[pr.weapon]!;
    const R = pr.weapon === GRENADE_ID ? 5 : w.blast || 4.2;
    const owner = this.byId.get(pr.owner);
    this.events.push({ t: 'boom', x: pr.x, y: pr.y, z: pr.z, r: R });
    const dmg = damageFor(w, pr.rarity);
    for (const q of this.players) {
      if (!q.alive || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus) continue;
      if (owner && q.team === owner.team && q !== owner) continue;
      const d = Math.hypot(q.body.x - pr.x, q.body.y + 0.9 - pr.y, q.body.z - pr.z);
      if (d > R) continue;
      if (!this.world.lineOfSight(pr.x, pr.y + 0.3, pr.z, q.body.x, q.body.y + 1, q.body.z)) continue;
      const amt = dmg * (1 - (d / R) * 0.6) * (q === owner ? 0.5 : 1);
      this.damage(q, amt, pr.owner, pr.weapon, false, Cause.Explosion, pr.x, pr.z);
    }
    // Bauteile
    this.world.query(pr.x - R, pr.z - R, pr.x + R, pr.z + R, (pc) => {
      if (!pc.alive || !pc.destructible) return;
      const cx = clamp(pr.x, pc.x - pc.hx, pc.x + pc.hx),
        cy = clamp(pr.y, pc.y - pc.hy, pc.y + pc.hy),
        cz = clamp(pr.z, pc.z - pc.hz, pc.z + pc.hz);
      const d = Math.hypot(cx - pr.x, cy - pr.y, cz - pr.z);
      if (d > R) return;
      this.damagePiece(pc.id, dmg * w.structMul * (1 - (d / R) * 0.5), owner ?? null);
    });
    // Fahrzeuge
    for (const v of this.vehicles) {
      if (!v.alive) continue;
      const d = Math.hypot(v.x - pr.x, v.y - pr.y, v.z - pr.z);
      if (d < R + 1) this.damageVehicle(v, dmg * 2 * (1 - d / (R + 1)), pr.owner);
    }
  }

  // ---------------- Crossover-Helden ----------------

  /** Riftecho möglich? Leerer Text = ja, sonst der Grund. */
  canSwap(p: Player): string {
    const b = p.body;
    if (!p.alive || b.mode === Mode.Dead || b.mode === Mode.Downed) return 'Nicht möglich';
    if (b.mode === Mode.Bus) return '';
    if (p.swapCd > 0) return `Riftecho in ${Math.ceil(p.swapCd)} s`;
    if (this.time - p.combatT < SWAP_CALM) return 'Erst aus dem Kampf';
    if (b.mode !== Mode.Ground && b.mode !== Mode.Swim) return 'Nur am Boden';
    return '';
  }

  setHero(p: Player, hero: number, ritual: boolean): void {
    if (hero === p.hero || !HEROES[hero]) return;
    p.hero = hero;
    p.abilT = 0;
    p.rammed.length = 0;
    // Nach dem Riftecho startet die neue Fähigkeit halb aufgeladen, damit Wechseln keine Fähigkeiten stapelt
    p.abilCd = ritual ? HEROES[hero]!.cd * 0.5 : 0;
    if (ritual) p.swapCd = SWAP_CD;
    this.events.push({ t: 'hero', pid: p.id, hero });
  }

  private heroTick(p: Player): void {
    if (p.abilCd > 0) p.abilCd = Math.max(0, p.abilCd - DT);
    if (p.swapCd > 0) p.swapCd = Math.max(0, p.swapCd - DT);
    // Überschild und Riftsiegel laden in Kampfpausen auf
    const calm = this.time - p.combatT;
    if (this.rules.overshield && !p.npc && p.body.mode !== Mode.Downed && calm > OVERSHIELD_DELAY && p.over < OVERSHIELD) p.over = Math.min(OVERSHIELD, p.over + OVERSHIELD_RATE * DT);
    if (p.seal && p.body.mode !== Mode.Downed && calm > 5 && p.shield < 50) p.shield = Math.min(50, p.shield + 4 * DT);
    if (p.abilT > 0) {
      p.abilT = Math.max(0, p.abilT - DT);
      if (p.abilT === 0) p.rammed.length = 0;
    }
    if (p.swapT > 0) {
      if (p.body.mode === Mode.Downed || p.firing || p.build) {
        p.swapT = 0;
        return;
      }
      p.swapT -= DT;
      if (p.swapT <= 0) {
        p.swapT = 0;
        this.setHero(p, p.swapTo, true);
      }
    }
  }

  useAbility(p: Player): void {
    const h = HEROES[p.hero];
    const b = p.body;
    if (!h || p.abilCd > 0 || !p.alive || b.mode === Mode.Downed || b.mode === Mode.Dead || b.mode === Mode.Bus || b.mode === Mode.Vehicle || b.mode === Mode.Zip || b.mode === Mode.Hide || this.phase !== Phase.Play) return;
    const [fx, fz] = wishDir(p.yaw, 0, 1);
    const onFoot = b.mode === Mode.Ground || b.mode === Mode.Air || b.mode === Mode.Slide || b.mode === Mode.Swim;
    const team = (r: number): Player[] =>
      this.players.filter((q) => q.team === p.team && q.alive && q.body.mode !== Mode.Downed && q.body.mode !== Mode.Dead && Math.hypot(q.body.x - b.x, q.body.z - b.z) <= r);
    switch (h.ability) {
      case Ability.RiftShield:
        p.shield = Math.min(MAX_SHIELD, p.shield + 30);
        break;
      case Ability.ArrowLeap:
        if (!onFoot) return;
        b.vx = fx * 19;
        b.vz = fz * 19;
        b.vy = 6.5;
        b.mode = Mode.Air;
        b.crouch = false;
        break;
      case Ability.RoundTable:
        for (const q of team(15)) q.shield = Math.min(MAX_SHIELD, q.shield + 40);
        break;
      case Ability.Deduction:
        p.abilT = 8;
        break;
      case Ability.CloudSomersault:
        if (!onFoot) return;
        b.vy = 30;
        b.vx = fx * 8;
        b.vz = fz * 8;
        b.mode = Mode.Air;
        b.canGlide = true;
        b.crouch = false;
        break;
      case Ability.Bloodthirst:
        p.abilT = 8;
        break;
      case Ability.PumpkinBomb:
        this.throwGrenade(p);
        break;
      case Ability.HeroStrike: {
        const R = 7;
        for (const q of this.players) {
          if (q.team === p.team || !q.alive || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus || q.body.mode === Mode.Vehicle) continue;
          const dx = q.body.x - b.x,
            dz = q.body.z - b.z,
            d = Math.hypot(dx, dz);
          if (d > R || Math.abs(q.body.y - b.y) > 4) continue;
          this.damage(q, 30, p.id, HERO_WEAPON, false, Cause.Melee, b.x, b.z);
          this.knockback(q, dx / (d || 1), dz / (d || 1), 13);
        }
        this.world.query(b.x - R, b.z - R, b.x + R, b.z + R, (pc) => {
          if (!pc.alive || !pc.destructible || !isBuilt(pc.kind)) return;
          if (Math.hypot(pc.x - b.x, pc.z - b.z) <= R && Math.abs(pc.y - b.y) < 6) this.damagePiece(pc.id, 300, p);
        });
        break;
      }
      case Ability.BullCharge:
        if (b.mode !== Mode.Ground && b.mode !== Mode.Slide) return;
        p.abilT = 1.2;
        p.rammed.length = 0;
        break;
      case Ability.SoulScale:
        for (const q of team(12)) q.hp = Math.min(MAX_HP, q.hp + 40);
        break;
    }
    p.abilCd = h.cd;
    p.emote = -1;
    this.events.push({ t: 'ability', pid: p.id, ab: h.ability, x: b.x, y: b.y, z: b.z });
  }

  private knockback(q: Player, nx: number, nz: number, force: number): void {
    const qb = q.body;
    if (qb.mode === Mode.Ground || qb.mode === Mode.Slide || qb.mode === Mode.Air) {
      qb.vx += nx * force;
      qb.vz += nz * force;
      qb.vy = Math.max(qb.vy, 5);
      qb.mode = Mode.Air;
    }
  }

  /** Stieransturm: Gegner rammen, Bauteile durchbrechen */
  private chargeHits(p: Player): void {
    const b = p.body;
    const [fx, fz] = wishDir(p.yaw, 0, 1);
    const ax = b.x + fx * 1.2,
      az = b.z + fz * 1.2;
    for (const q of this.players) {
      if (q === p || q.team === p.team || !q.alive || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus || q.body.mode === Mode.Vehicle || p.rammed.includes(q.id)) continue;
      if (Math.hypot(q.body.x - ax, q.body.z - az) > 1.8 || Math.abs(q.body.y - b.y) > 2) continue;
      p.rammed.push(q.id);
      this.damage(q, 25, p.id, HERO_WEAPON, false, Cause.Melee, b.x, b.z);
      this.knockback(q, fx, fz, 15);
    }
    this.world.query(ax - 1.5, az - 1.5, ax + 1.5, az + 1.5, (pc) => {
      if (!pc.alive || !pc.destructible || !isBuilt(pc.kind)) return;
      const cx = clamp(ax, pc.x - pc.hx, pc.x + pc.hx),
        cz = clamp(az, pc.z - pc.hz, pc.z + pc.hz);
      if (Math.hypot(cx - ax, cz - az) < 1.4 && b.y + 1 > pc.y - pc.hy && b.y < pc.y + pc.hy) this.damagePiece(pc.id, 1000, p);
    });
  }

  // ---------------- Schaden ----------------

  damage(target: Player, amount: number, attackerId: number, wid: number, head: boolean, cause: Cause, fromX: number, fromZ: number, ignoreShield = false): void {
    if (!target.alive || target.body.mode === Mode.Dead || target.body.mode === Mode.Bus) return;
    // Treffpunkt: kein Schaden, auch nicht durch Sturz oder Sturm
    if (this.rules.peace) return;
    const attacker = attackerId >= 0 ? this.byId.get(attackerId) : undefined;
    if (attacker && attacker !== target && attacker.team === target.team) return;
    amount = Math.max(1, Math.round(amount));
    const b = target.body;
    let shieldHit = false;
    if (b.mode === Mode.Downed) {
      target.bleed -= amount;
    } else {
      let rest = amount;
      if (!ignoreShield && target.over > 0) {
        const s = Math.min(target.over, rest);
        target.over -= s;
        rest -= s;
        shieldHit = true;
      }
      if (!ignoreShield && target.shield > 0) {
        const s = Math.min(target.shield, rest);
        target.shield -= s;
        rest -= s;
        shieldHit = true;
      }
      target.hp -= rest;
    }
    target.useT = 0;
    target.emote = -1;
    target.swapT = 0;
    target.selfT = 0;
    if (attacker && attacker !== target) {
      // Kampfsperre fürs Riftecho nur durch Gegner, nicht durch Sturm oder Sturz
      target.combatT = this.time;
      attacker.combatT = this.time;
      // Blutdurst: die Hälfte des Schadens heilt
      if (attacker.abilT > 0 && HEROES[attacker.hero]?.ability === Ability.Bloodthirst && attacker.body.mode !== Mode.Downed) attacker.hp = Math.min(MAX_HP, attacker.hp + amount * 0.5);
      attacker.stats.damage += amount;
      if (head) attacker.stats.headshots++;
      target.lastAttacker = attacker.id;
      target.lastAttackerT = this.time;
      target.assistBy.set(attacker.id, this.time);
      this.events.push({ t: 'dmg', to: attacker.id, target: target.id, amt: amount, head, shield: shieldHit && target.shield + target.over > 0, x: b.x, y: b.y + 1.9, z: b.z });
    }
    this.events.push({ t: 'hurt', to: target.id, fx: fromX, fz: fromZ, amt: amount });

    if (b.mode === Mode.Downed) {
      if (target.bleed <= 0) this.eliminate(target, attacker ? attacker.id : target.lastAttacker, wid, head, cause);
      return;
    }
    if (target.hp <= 0) {
      target.hp = 0;
      // Teamkameraden noch stehend? → niederschlagen
      const mates = this.players.some((q) => q !== target && q.team === target.team && q.alive && q.body.mode !== Mode.Downed && q.body.mode !== Mode.Dead);
      if (mates && !target.npc && cause !== Cause.Zone && b.mode !== Mode.Swim) {
        this.knock(target, attacker ? attacker.id : -1, wid, head, cause);
      } else {
        this.eliminate(target, attacker ? attacker.id : target.lastAttackerT > this.time - 10 ? target.lastAttacker : -1, wid, head, cause);
      }
    }
  }

  private knock(p: Player, killer: number, wid: number, head: boolean, cause: Cause): void {
    if (p.body.mode === Mode.Hide) this.leaveHide(p);
    if (p.body.mode === Mode.Vehicle) this.exitVehicle(p);
    p.body.mode = Mode.Downed;
    p.body.crouch = false;
    p.bleed = DOWNED_HP;
    p.build = false;
    p.useT = 0;
    p.reloadT = 0;
    p.emote = -1;
    // Stieransturm endet beim Niederschlagen (sonst kriecht die Figur von selbst geradeaus)
    p.abilT = 0;
    p.rammed.length = 0;
    const k = this.byId.get(killer);
    if (k) k.stats.knocks++;
    this.events.push({ t: 'feed', killer, victim: p.id, w: wid, head, knock: true, cause });
  }

  eliminate(p: Player, killer: number, wid: number, head: boolean, cause: Cause): void {
    if (!p.alive) return;
    if (p.body.mode === Mode.Hide) this.leaveHide(p);
    if (p.body.mode === Mode.Vehicle) this.exitVehicle(p);
    p.alive = false;
    p.hp = 0;
    p.shield = 0;
    p.elimTick = this.tick;
    p.body.mode = Mode.Dead;
    p.body.vx = p.body.vz = 0;
    p.emote = -1;
    p.abilT = 0;
    const k = killer >= 0 && killer !== p.id ? this.byId.get(killer) : undefined;
    p.over = 0;
    p.deaths++;
    if (k && !p.npc) k.stats.kills++;
    if (k) {
      const reward = p.npc === 1 ? 150 : p.npc ? 30 : 40;
      k.coins = Math.min(999, k.coins + reward);
      if (p.npc === 1) k.seal = true;
      // Live-Insel: Ausschaltung gibt Schild zurück, damit die Runde schnell bleibt
      if (this.rules.respawn === 'always') k.shield = Math.min(MAX_SHIELD, k.shield + 35);
    }
    for (const [aid, t] of p.assistBy) if (aid !== killer && t > this.time - 15) this.byId.get(aid)!.stats.assists++;
    this.events.push({ t: 'feed', killer: k ? k.id : -1, victim: p.id, w: wid, head, knock: false, cause });
    // Inventar fallen lassen
    const drops: DropSpec[] = [];
    for (let s = 1; s < SLOT_COUNT; s++) {
      const sl = p.slots[s]!;
      if (sl.id >= 0) drops.push({ kind: DropKind.Item, id: sl.id, rarity: sl.rarity, qty: sl.qty });
    }
    p.ammo.forEach((a, i) => {
      if (a > 0) drops.push({ kind: DropKind.Ammo, id: i, rarity: 0, qty: a });
    });
    p.mats.forEach((m, i) => {
      if (m > 0) drops.push({ kind: DropKind.Material, id: i, rarity: 0, qty: m });
    });
    if (p.npc === 1) drops.push({ kind: DropKind.Item, id: 23, rarity: 2, qty: 2 }, { kind: DropKind.Item, id: Gadget.Rift, rarity: 4, qty: 1 });
    if (p.coins > 0 && !this.rules.peace) drops.push({ kind: DropKind.Coin, id: 0, rarity: 4, qty: Math.min(200, p.coins) });
    p.coins = 0;
    p.seal = false;
    if (p.body.y > WATER_LEVEL - 1.5) this.dropAround(p, drops);
    // Riftsplitter für den Wiedereinstieg (nur im Team, solange der Sturm noch weit ist)
    p.rebootAt = 0;
    const R = this.rules;
    if (R.respawn === 'always' && cause !== Cause.Leave) p.respawnAt = this.time + R.respawnDelay;
    else if (R.respawn === 'team' && cause !== Cause.Leave && this.zone.phase < R.respawnUntil) p.respawnAt = this.time + R.respawnDelay + this.zone.phase * 4;
    if (R.respawn === 'none' && !p.npc && this.cfg.teamSize > 1 && this.zone.phase <= REBOOT_MAX_PHASE && this.players.some((q) => q !== p && q.team === p.team && q.alive)) {
      const g = Math.max(this.world.groundAt(p.body.x, p.body.z, 0.3, p.body.y + 0.5).h, WATER_LEVEL);
      this.spawnItem({ kind: DropKind.Card, id: p.id, rarity: 4, qty: 1 }, p.body.x, g + 0.05, p.body.z).expires = this.time + CARD_TTL;
    }
    p.slots = Array.from({ length: SLOT_COUNT }, emptySlot);
    p.slots[0] = { id: 100, rarity: 0, qty: 0 };
    p.ammo = [0, 0, 0, 0, 0];
    p.mats = [0, 0, 0];
    if (p.npc || R.respawn === 'always') return;
    // Team ausgeschieden?
    const teamAlive = this.players.some((q) => q.team === p.team && q.alive && q.body.mode !== Mode.Downed);
    if (!teamAlive) {
      const place = this.teamsAlive;
      for (const q of this.players) {
        if (q.team !== p.team) continue;
        if (q.alive) {
          // Niedergeschlagene Teamkameraden scheiden mit aus
          q.alive = false;
          q.body.mode = Mode.Dead;
          q.elimTick = this.tick;
          this.events.push({ t: 'feed', killer: k ? k.id : -1, victim: q.id, w: wid, head: false, knock: false, cause: Cause.Bleed });
        }
        q.place = place;
        q.respawnAt = 0;
        this.events.push({ t: 'elim', pid: q.id, place, killer: k ? k.id : -1 });
      }
      this.teamsAlive--;
      this.events.push({ t: 'teamOut', team: p.team, place });
    }
  }

  damagePiece(id: number, amount: number, _by: Player | null): void {
    const pc = this.world.pieces[id];
    if (!pc || !pc.alive || !pc.destructible) return;
    if (pc.kind === Kind.Chest || pc.kind === Kind.AmmoBox || pc.kind === Kind.Pad) return;
    const hp = Math.max(0, pc.hp - amount);
    if (hp <= 0) {
      this.destroyPiece(id);
    } else {
      this.world.setHp(id, hp);
      this.events.push({ t: 'piece', id, hp: Math.round(hp) });
    }
  }

  destroyPiece(id: number): void {
    const pc = this.world.pieces[id]!;
    this.world.remove(id);
    this.growing.delete(id);
    for (const [k, v] of this.buildKeys) if (v === id) this.buildKeys.delete(k);
    this.events.push({ t: 'pieceKill', id, x: pc.x, y: pc.y, z: pc.z });
    // Türen fallen mit der Wand; gebaute Teile ohne Halt stürzen ein
    if (isBuilt(pc.kind) || pc.group >= 0) {
      const fall = findUnsupported(this.world, pc.x, pc.z, 48);
      for (const f of fall) {
        if (!this.world.pieces[f]!.alive) continue;
        const q = this.world.pieces[f]!;
        this.world.remove(f);
        for (const [k, v] of this.buildKeys) if (v === f) this.buildKeys.delete(k);
        this.events.push({ t: 'pieceKill', id: f, x: q.x, y: q.y, z: q.z });
      }
    }
  }

  /** Bauteil im Fadenkreuz bearbeiten: Wand → Tür → Fenster → ganz; Boden → Loch → ganz; Rampe umdrehen. */
  editPiece(p: Player): boolean {
    const b = p.body;
    if (b.mode === Mode.Vehicle || b.mode === Mode.Swim) return false;
    const ray = this.aimRay(p);
    const hit = this.world.raycast(ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz, BUILD_RANGE + 3);
    let key: string | undefined;
    let pc: Piece | undefined = hit.piece >= 0 ? this.world.pieces[hit.piece] : undefined;
    if (pc?.alive) {
      key = this.editOf.get(pc.id);
      if (!key) for (const [k, v] of this.buildKeys) if (v === pc.id) key = k;
    }
    // Blick durch eine Öffnung (Tür, Fenster, Loch): das bearbeitete Teil selbst zählt als Ziel
    let best = hit.piece >= 0 ? hit.t : BUILD_RANGE + 3;
    for (const [k, ed] of this.edits) {
      const e = ed.base;
      if (e.team !== p.team || !ed.ids.some((id) => this.world.pieces[id]?.alive)) continue;
      const t = rayBox(ray.ox, ray.oy, ray.oz, ray.dx, ray.dy, ray.dz, e.x, e.y, e.z, e.hx, e.hy, e.hz);
      if (t >= 0 && t < best - 0.01) {
        best = t;
        key = k;
        pc = e;
      }
    }
    if (!key || !pc || pc.team !== p.team || (pc.kind !== Kind.BWall && pc.kind !== Kind.BFloor && pc.kind !== Kind.BRamp && pc.kind !== Kind.BRoof)) return false;
    const old = this.edits.get(key);
    const ed = old && old.ids.some((id) => this.world.pieces[id]?.alive) ? old : { base: { ...pc }, ids: [pc.id], variant: 0 };
    const nv = pc.kind === Kind.BWall ? (ed.variant + 1) % 3 : pc.kind === Kind.BFloor ? (ed.variant + 1) % 2 : 0;
    // verbleibende Stärke übernehmen
    let frac = 1;
    for (const id of ed.ids) {
      const q = this.world.pieces[id];
      if (q?.alive) frac = Math.min(frac, q.hp / q.maxHp);
    }
    const base = ed.base;
    if (pc.kind === Kind.BRamp) base.dir = (base.dir + 2) % 4;
    else if (pc.kind === Kind.BRoof) base.dir = (base.dir + 1) % 4;
    const parts = editParts(base, nv);
    const ids: number[] = [];
    for (const [x, y, z, hx, hy, hz] of parts) {
      const np = makePiece(base.kind, x, y, z, hx, hy, hz, { dir: base.dir, mat: base.mat, team: base.team, style: base.style });
      np.hp = Math.max(1, Math.round(np.maxHp * frac));
      const id = this.world.add(np);
      ids.push(id);
      this.editOf.set(id, key);
      this.events.push({ t: 'pieceAdd', p: np });
    }
    // alte Teilstücke still entfernen (kein Einsturz: die neuen tragen schon)
    for (const id of ed.ids) {
      const q = this.world.pieces[id];
      this.editOf.delete(id);
      this.growing.delete(id);
      if (!q?.alive) continue;
      this.world.remove(id);
      this.events.push({ t: 'pieceKill', id, x: q.x, y: q.y, z: q.z });
    }
    this.buildKeys.set(key, ids[0]!);
    this.edits.set(key, { base, ids, variant: nv });
    this.sfx(Sfx.Build, p);
    return true;
  }

  private tryBuild(p: Player): void {
    const b = p.body;
    if (b.mode === Mode.Swim || b.mode === Mode.Vehicle || b.mode === Mode.Downed) return;
    if (p.mats[p.buildMat]! < BUILD_COST) {
      // automatisch auf vorhandenes Material wechseln
      const alt = [0, 1, 2].find((m) => p.mats[m]! >= BUILD_COST);
      if (alt === undefined) {
        p.fireCd = 0.3;
        return;
      }
      p.buildMat = alt as Mat;
    }
    const pl = computePlacement(p.buildPiece, b.x, b.y, b.z, p.yaw, p.pitch);
    if (!placementInRange(pl, b.x, b.y, b.z)) return;
    if (this.buildKeys.has(pl.key)) {
      p.fireCd = 0.05;
      return;
    }
    if (pl.y + pl.hy < this.world.terrain.height(pl.x, pl.z) - 0.2 && pl.kind !== BUILD_KINDS[0]) return;
    const piece = makeBuilt(pl, p.buildMat, p.team);
    // Startet mit wenig Leben und wächst
    piece.hp = Math.round(piece.maxHp * 0.3);
    const id = this.world.add(piece);
    this.buildKeys.set(pl.key, id);
    this.growing.set(id, 0);
    p.mats[p.buildMat]! -= BUILD_COST;
    p.stats.built++;
    p.fireCd = 0.15;
    this.events.push({ t: 'pieceAdd', p: piece });
    this.sfx(Sfx.Build, p);
  }

  private stepGrowing(): void {
    if (!this.growing.size) return;
    for (const [id, g] of this.growing) {
      const pc = this.world.pieces[id]!;
      if (!pc.alive) {
        this.growing.delete(id);
        continue;
      }
      const ng = g + DT / 2.4;
      const add = (pc.maxHp * 0.7 * DT) / 2.4;
      pc.hp = Math.min(pc.maxHp, pc.hp + add);
      if (ng >= 1) {
        this.growing.delete(id);
        this.events.push({ t: 'piece', id, hp: Math.round(pc.hp) });
      } else this.growing.set(id, ng);
    }
  }

  // ---------------- Fahrzeuge ----------------

  private stepVehicles(): void {
    for (const v of this.vehicles) {
      if (!v.alive) continue;
      const driver = v.seats[0]! >= 0 ? this.byId.get(v.seats[0]!) : undefined;
      const inp = driver && driver.alive && driver.body.mode === Mode.Vehicle ? driver.drive : null;
      stepVehicle(v, inp, DT, this.world);
      if (v.crash > 9) {
        if (v.crashPiece >= 0) this.damagePiece(v.crashPiece, v.crash * 9, null);
        this.damageVehicle(v, v.crash * 1.5, -1);
        this.events.push({ t: 'sfx', k: Sfx.Crash, x: v.x, y: v.y, z: v.z, pid: -1 });
      }
      // Spieler anfahren
      const sp = Math.abs(v.speed);
      if (sp > 7) {
        for (const q of this.players) {
          if (!q.alive || q.vehicle === v.id || q.body.mode === Mode.Dead || q.body.mode === Mode.Bus || q.body.mode === Mode.Vehicle || q.body.mode === Mode.Hide) continue;
          if (dist2(q.body.x, q.body.z, v.x, v.z) < (VEHICLE_RADIUS + 0.5) ** 2 && Math.abs(q.body.y - v.y) < 1.6) {
            const drv = v.seats[0]!;
            this.damage(q, sp * 2.2, drv >= 0 ? drv : -1, 101, false, Cause.Vehicle, v.x, v.z);
            q.body.vx += -Math.sin(v.yaw) * sp * 0.6;
            q.body.vz += -Math.cos(v.yaw) * sp * 0.6;
            q.body.vy = 5;
            q.body.mode = q.body.mode === Mode.Downed ? Mode.Downed : Mode.Air;
            v.speed *= 0.8;
          }
        }
      }
      // Insassen nachführen
      for (let s = 0; s < v.seats.length; s++) {
        const pid = v.seats[s]!;
        if (pid < 0) continue;
        const q = this.byId.get(pid);
        if (!q || !q.alive || q.body.mode !== Mode.Vehicle) {
          v.seats[s] = -1;
          continue;
        }
        const [x, y, z] = seatPos(v, s);
        q.body.x = x;
        q.body.y = y;
        q.body.z = z;
      }
    }
  }

  damageVehicle(v: Vehicle, amount: number, by: number): void {
    v.hp -= amount;
    if (v.hp <= 0 && v.alive) {
      v.alive = false;
      this.events.push({ t: 'boom', x: v.x, y: v.y + 0.8, z: v.z, r: 5 });
      for (const pid of v.seats) {
        const q = pid >= 0 ? this.byId.get(pid) : undefined;
        if (q) {
          this.exitVehicle(q);
          this.damage(q, 40, by, 102, false, Cause.Explosion, v.x, v.z);
        }
      }
    }
  }

  // ---------------- Zone & Ende ----------------

  /** Letzte Riftanomalie (für Frames nicht nötig, nur Ereignis) */
  healFogUntil = 0;

  /** Riftanomalie auslösen: wirkt nur auf dem Server, die Clients zeigen das Ereignis an. */
  anomaly(k: number): void {
    const a = ANOMALIES[k];
    if (!a) return;
    this.events.push({ t: 'anomaly', k });
    const alive = this.players.filter((p) => p.alive && !p.npc && p.body.mode !== Mode.Dead && p.body.mode !== Mode.Bus);
    switch (a.id) {
      case 'loot':
        for (let i = 0; i < 3; i++) this.dropSupply();
        break;
      case 'heal':
        this.healFogUntil = this.time + 30;
        break;
      case 'shield':
        for (const p of alive) if (p.body.mode !== Mode.Downed) p.shield = Math.min(MAX_SHIELD, p.shield + 50);
        break;
      case 'ammo':
        for (const p of alive) {
          for (let s = 1; s < SLOT_COUNT; s++) {
            const w = weapon(p.slots[s]!.id);
            if (w && w.type === 0) p.ammo[w.ammo] = (p.ammo[w.ammo] ?? 0) + 40;
          }
          p.mats = p.mats.map((m) => Math.min(MAX_MATERIAL, m + 60));
        }
        break;
    }
  }

  /** Heilnebel: wer in der sicheren Zone steht, erholt sich langsam */
  private healFog(): void {
    for (const p of this.players) {
      if (!p.alive || p.npc || p.body.mode === Mode.Downed || p.body.mode === Mode.Dead || p.body.mode === Mode.Bus) continue;
      if (!outsideZone(this.zone, p.body.x, p.body.z)) p.hp = Math.min(MAX_HP, p.hp + 3 * DT);
    }
  }

  private zoneDamage(): void {
    const z = this.zone;
    for (const p of this.players) {
      if (!p.alive || p.npc || p.body.mode === Mode.Bus || p.body.mode === Mode.Dead) continue;
      if (!outsideZone(z, p.body.x, p.body.z)) {
        p.zoneAcc = 0;
        continue;
      }
      p.zoneAcc += DT;
      if (p.zoneAcc >= 1) {
        p.zoneAcc -= 1;
        if (p.body.mode === Mode.Downed) {
          p.bleed -= z.dps * 2;
          if (p.bleed <= 0) this.eliminate(p, p.lastAttacker, -1, false, Cause.Zone);
        } else this.damage(p, z.dps, -1, -1, false, Cause.Zone, z.cx, z.cz, true);
      }
    }
  }

  private checkEnd(): void {
    if (this.phase === Phase.Ended) return;
    if (this.rules.respawn === 'always') {
      if (this.zone.timer <= 0) this.endRound();
      return;
    }
    const teams = new Set<number>();
    for (const p of this.players) if (p.alive && !p.npc) teams.add(p.team);
    if (teams.size <= 1) {
      this.phase = Phase.Ended;
      this.winnerTeam = teams.size === 1 ? [...teams][0]! : -1;
      for (const p of this.players) {
        if (p.team === this.winnerTeam) p.place = 1;
      }
      this.buildResults();
      this.events.push({ t: 'phase', phase: Phase.Ended });
      this.events.push({ t: 'end', winnerTeam: this.winnerTeam });
    }
  }

  /** Punkte der Live-Insel: Ausschaltungen zählen am meisten, Tode kosten nichts */
  score(p: Player): number {
    return p.stats.kills * 100 + p.stats.assists * 30 + Math.round(p.stats.damage * 0.1) + p.stats.chests * 10;
  }

  /** Runde nach Zeit beenden (Live-Insel): Platz nach Punkten */
  private endRound(): void {
    const order = this.players.filter((p) => !p.npc).sort((a, b) => this.score(b) - this.score(a));
    order.forEach((p, i) => (p.place = i + 1));
    this.phase = Phase.Ended;
    this.winnerTeam = order[0]?.team ?? -1;
    this.buildResults();
    this.events.push({ t: 'phase', phase: Phase.Ended }, { t: 'end', winnerTeam: this.winnerTeam });
  }

  buildResults(): void {
    const endTick = this.tick;
    this.results = this.players.filter((p) => !p.npc).map((p) => ({
      id: p.id,
      name: p.name,
      team: p.team,
      bot: p.bot,
      place: p.place || 1,
      kills: p.stats.kills,
      damage: Math.round(p.stats.damage),
      assists: p.stats.assists,
      revives: p.stats.revives,
      survived: Math.round(((p.alive ? endTick : p.elimTick) / TICK_RATE) * 10) / 10,
      built: p.stats.built,
      harvested: p.stats.harvested,
      headshots: p.stats.headshots,
      chests: p.stats.chests,
      distance: Math.round(p.stats.distance),
      won: p.team === this.winnerTeam,
      ...(this.rules.respawn === 'always' ? { score: this.score(p) } : {}),
    }));
  }

  /** Spieler verlässt das Match endgültig. */
  leave(pid: number): void {
    const p = this.byId.get(pid);
    if (!p || !p.alive) return;
    this.eliminate(p, p.lastAttackerT > this.time - 10 ? p.lastAttacker : -1, -1, false, Cause.Leave);
  }

  /** Liste der noch nicht ausgeschiedenen Spieler. */
  aliveCount(): number {
    let n = 0;
    for (const p of this.players) if (p.alive && !p.npc) n++;
    return n;
  }

  /** Verbrauchsgut-IDs (für Bots) */
  static readonly CONSUMABLE_IDS = CONSUMABLES.map((c) => c.id);
  static readonly MAX_SHIELD = MAX_SHIELD;
}

export const SHOULDER = 0.55;

/** Strahl gegen eine stehende Kapsel (Zylinder + Kopfkugel). */
export function rayCapsule(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  px: number,
  py: number,
  pz: number,
  h: number,
  extra = 0,
): { t: number; head: boolean } | null {
  const R = 0.58 + extra;   // großzügigere Trefferzone wie in Battle-Royale-Spielen üblich (vorher genau der Körper: Treffer gingen oft knapp vorbei)
  let best: { t: number; head: boolean } | null = null;
  // Kopf
  const hr = 0.27 + extra,
    hcx = px,
    hcy = py + h - 0.22,
    hcz = pz;
  {
    const lx = ox - hcx,
      ly = oy - hcy,
      lz = oz - hcz;
    const b = lx * dx + ly * dy + lz * dz;
    const c = lx * lx + ly * ly + lz * lz - hr * hr;
    const disc = b * b - c;
    if (disc >= 0) {
      const t = -b - Math.sqrt(disc);
      if (t >= 0) best = { t, head: true };
    }
  }
  // Körper (senkrechter Zylinder bis unter den Kopf)
  const top = py + h - 0.45;
  const lx = ox - px,
    lz = oz - pz;
  const a = dx * dx + dz * dz;
  if (a > 1e-9) {
    const b = lx * dx + lz * dz;
    const c = lx * lx + lz * lz - R * R;
    const disc = b * b - a * c;
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      for (const t of [(-b - sq) / a, (-b + sq) / a]) {
        if (t < 0) continue;
        const y = oy + dy * t;
        if (y >= py && y <= top) {
          if (!best || t < best.t) best = { t, head: false };
          break;
        }
      }
    }
  }
  // Deckel des Zylinders (Schüsse von oben/unten)
  if (Math.abs(dy) > 1e-6) {
    for (const yy of [top, py]) {
      const t = (yy - oy) / dy;
      if (t < 0) continue;
      const x = ox + dx * t - px,
        z = oz + dz * t - pz;
      if (x * x + z * z <= R * R && (!best || t < best.t)) best = { t, head: false };
    }
  }
  return best;
}

/** Teilstücke eines bearbeiteten Bauteils als [x, y, z, hx, hy, hz]. Variante 0 = ganz. */
export function editParts(base: Piece, variant: number): [number, number, number, number, number, number][] {
  const { x, y, z, hx, hy, hz } = base;
  if (variant === 0 || base.kind === Kind.BRamp || base.kind === Kind.BRoof) return [[x, y, z, hx, hy, hz]];
  if (base.kind === Kind.BFloor) {
    // Loch 2 × 2 m in der Mitte: zwei lange und zwei kurze Streifen (je 1 m breit)
    const e = hx / 4;
    return [
      [x, y, z - hz + e, hx, hy, e],
      [x, y, z + hz - e, hx, hy, e],
      [x - hx + e, y, z, e, hy, hz - 2 * e],
      [x + hx - e, y, z, e, hy, hz - 2 * e],
    ];
  }
  // Wand: Länge entlang x (hz dünn) oder z
  const alongX = hx > hz;
  const L = alongX ? hx : hz;
  const ow = 0.8; // halbe Öffnungsbreite (1,6 m)
  const jamb = (L - ow) / 2;
  const bottom = y - hy;
  const out: [number, number, number, number, number, number][] = [];
  const seg = (off: number, half: number, y0: number, y1: number): void => {
    const cy = (y0 + y1) / 2,
      h = (y1 - y0) / 2;
    if (h <= 0.01) return;
    out.push(alongX ? [x + off, cy, z, half, h, hz] : [x, cy, z + off, hx, h, half]);
  };
  seg(-(ow + jamb), jamb, bottom, bottom + hy * 2);
  seg(ow + jamb, jamb, bottom, bottom + hy * 2);
  if (variant === 1) seg(0, ow, bottom + 2.8, bottom + hy * 2); // Tür 1,6 × 2,8 m
  else {
    seg(0, ow, bottom, bottom + 1.3); // Fenster 1,6 × 1,3 m
    seg(0, ow, bottom + 2.6, bottom + hy * 2);
  }
  return out;
}

/** Abstand entlang des Strahls bis zum Quader (Mittelpunkt, Halbmaße), -1 = kein Treffer. */
function rayBox(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, cx: number, cy: number, cz: number, hx: number, hy: number, hz: number): number {
  let t0 = 0,
    t1 = Infinity;
  const ax: [number, number, number, number][] = [
    [ox, dx, cx - hx, cx + hx],
    [oy, dy, cy - hy, cy + hy],
    [oz, dz, cz - hz, cz + hz],
  ];
  for (const [o, d, lo, hi] of ax) {
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return -1;
      continue;
    }
    let a = (lo - o) / d,
      b = (hi - o) / d;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) return -1;
  }
  return t0;
}
