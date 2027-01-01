// Bot-KI: Absprungziel, Beute, Navigation mit Hindernis-Tastern, Kampf mit Reaktionszeit und Zielfehler,
// Sichtlinie und Gedächtnis (kein Schießen durch Wände), Deckung suchen, Nachrücken, Flankieren, Granaten,
// Heilen in Deckung, Bauen unter Beschuss, Wiederbeleben und Zonenwechsel mit Laufen-und-Schießen.
import { BUILD_COST, DT, EYE_HEIGHT, MAP_SIZE, PLAYER_RADIUS, WATER_LEVEL } from './constants';
import { AMMO_MAX, DropKind, GRENADE_ID, consumable, weapon } from './items';
import { Rng, angleDiff, clamp, dist2, wrapAngle } from './math';
import { findPath, type PathPoint } from './botpath';
import { POIS } from './mapdef';
import { Kind } from './pieces';
import { Act, Btn, Mode, Phase, packAct, type PlayerInput } from './types';
import type { Vehicle } from './vehicle';
import { SHOULDER, SLOT_COUNT, type Match, type Player } from './match';

const enum St {
  Drop,
  Loot,
  Fight,
  Heal,
  Rotate,
  Revive,
  Wander,
}

interface Brain {
  seq: number;
  skill: number;
  st: St;
  rng: Rng;
  dropX: number;
  dropZ: number;
  busBest: number;
  goalX: number;
  goalZ: number;
  goalY: number;
  goalItem: number;
  goalPiece: number;
  enemy: number;
  seenT: number;
  reaction: number;
  errYaw: number;
  errPitch: number;
  strafe: number;
  strafeT: number;
  stuckT: number;
  lastX: number;
  lastZ: number;
  detourT: number;
  detourX: number;
  detourZ: number;
  thinkCd: number;
  yaw: number;
  pitch: number;
  buildCd: number;
  jumpCd: number;
  hurtT: number;
  lastHp: number;
  avoid: number;
  avoidT: number;
  interactCd: number;
  wantSlot: number;
  coverT: number;
  noSightT: number;
  wanderT: number;
  harvestT: number;
  harvestPc: number;
  /** Sichtlinie zum aktuellen Gegner (alle 3 Ticks geprüft) und zuletzt gesehene Position */
  los: boolean;
  seenX: number;
  seenY: number;
  seenZ: number;
  /** Deckungspunkt (gültig bis coverUntil) */
  coverX: number;
  coverZ: number;
  coverUntil: number;
  coverCd: number;
  /** Flankier-Seite im Team (+1 rechts, -1 links) */
  flank: number;
  crouchT: number;
  buildT: number;
  buildRamp: boolean;
  nadeT: number;
  nadeCd: number;
  stuckN: number;
  progT: number;
  /** Fahrt: Fahrzeug, zu dem er läuft oder in dem er sitzt (−1 = keins), Ziel, Rückwärtsgang, Pause bis zur nächsten */
  ride: number;
  rideX: number;
  rideZ: number;
  rideT: number;
  backT: number;
  backN: number;
  rideCd: number;
  /** Gesuchter Weg (botpath.ts), nächster Punkt, Frist je Punkt, Pause bis zur nächsten Suche */
  path: PathPoint[] | null;
  pathI: number;
  pathT: number;
  pathCd: number;
  /** Fortschritt: Punkt, den er zuletzt deutlich verlassen hat, und seit wann er dort herumläuft */
  anX: number;
  anZ: number;
  anT: number;
  /** kein Weg gefunden: Hindernis voraus mit der Spitzhacke einreißen */
  smashT: number;
  /** Beuteziel und seit wann er es verfolgt: nach einer Frist gibt er auf */
  lootId: number;
  lootT: number;
  /** Ziele, an denen der Bot hängen blieb (Gegenstände ≥ 0, Kisten als -(id+1)) */
  ignore: number[];
}

const brainsOf = (m: Match): Map<number, Brain> => m.botBrains as Map<number, Brain>;

// Schlauer als vorher: sehen weiter, reagieren und zielen schneller, bauen öfter in Deckung (Rückmeldung „Bots sind dumm“)
const SKILL = {
  view: [120, 165, 210],
  err0: [0.18, 0.1, 0.06],
  errDecay: [1.6, 2.6, 3.8],
  errFloor: [0.032, 0.017, 0.009],
  react: [0.5, 0.3, 0.17],
  turn: [6, 9, 13],
  buildChance: [0.25, 0.65, 0.95],
};

function brainFor(m: Match, p: Player): Brain {
  const brains = brainsOf(m);
  let b = brains.get(p.id);
  if (!b) {
    const rng = new Rng((m.cfg.seed ^ (p.id * 2654435761)) >>> 0);
    const skill = clamp(Math.round(m.cfg.botSkill + rng.range(-0.6, 0.6)), 0, 2);
    b = {
      // neues Gehirn nach Rückkehr: weiterzählen, sonst verwirft das Match alle Eingaben als veraltet und der Bot steht still
      seq: p.lastSeq,
      skill,
      st: St.Drop,
      rng,
      dropX: 0,
      dropZ: 0,
      busBest: Infinity,
      goalX: p.body.x,
      goalZ: p.body.z,
      goalY: 0,
      goalItem: -1,
      goalPiece: -1,
      enemy: -1,
      seenT: 0,
      reaction: 0,
      errYaw: 0,
      errPitch: 0,
      strafe: 1,
      strafeT: 0,
      stuckT: 0,
      lastX: p.body.x,
      lastZ: p.body.z,
      detourT: 0,
      detourX: 0,
      detourZ: 0,
      thinkCd: p.id % 9,
      yaw: 0,
      pitch: 0,
      buildCd: 0,
      jumpCd: 0,
      hurtT: 0,
      lastHp: 200,
      avoid: 0,
      avoidT: 0,
      interactCd: 0,
      wantSlot: -1,
      coverT: 0,
      noSightT: 0,
      wanderT: 0,
      harvestT: 0,
      harvestPc: -1,
      los: false,
      seenX: 0,
      seenY: 0,
      seenZ: 0,
      coverX: 0,
      coverZ: 0,
      coverUntil: 0,
      coverCd: 0,
      flank: p.id % 2 ? 1 : -1,
      crouchT: 0,
      buildT: 0,
      buildRamp: false,
      nadeT: 0,
      nadeCd: rng.range(2, 8),
      stuckN: 0,
      progT: 0,
      ride: -1,
      rideX: 0,
      rideZ: 0,
      rideT: 0,
      backT: 0,
      backN: 0,
      rideCd: 0,
      path: null,
      pathI: 0,
      pathT: 0,
      pathCd: 0,
      anX: 0,
      anZ: 0,
      anT: 0,
      smashT: 0,
      lootId: -1,
      lootT: 0,
      ignore: [],
    };
    chooseDrop(m, p, b);
    brains.set(p.id, b);
  }
  return b;
}

/** Absprungziel wählen – Team-Mitglieder nehmen das Ziel des Teamführers. */
function chooseDrop(m: Match, p: Player, b: Brain): void {
  // Rückkehr oder kleines Spielfeld: Gebäude in der Nähe bzw. im Spielfeld
  const air = p.body.mode === Mode.Freefall;
  if (m.rules.area > 0 || air) {
    const cx = air ? p.body.x : m.zone.cx,
      cz = air ? p.body.z : m.zone.cz,
      R = air ? 110 : m.zone.r * 0.85;
    const bl = m.content.buildings.filter((q) => Math.hypot(q.x - cx, q.z - cz) < R);
    const a = b.rng.next() * Math.PI * 2;
    const t = bl.length ? b.rng.pick(bl) : { x: cx + Math.cos(a) * R * 0.4, z: cz + Math.sin(a) * R * 0.4 };
    b.dropX = t.x + b.rng.range(-7, 7);
    b.dropZ = t.z + b.rng.range(-7, 7);
    return;
  }
  const lead = m.players.find((q) => q.team === p.team && q.bot && q.id < p.id);
  const lb = lead ? brainsOf(m).get(lead.id) : undefined;
  if (lb) {
    b.dropX = lb.dropX + b.rng.range(-12, 12);
    b.dropZ = lb.dropZ + b.rng.range(-12, 12);
    return;
  }
  if (b.rng.chance(0.75)) {
    const poi = b.rng.weighted(POIS as unknown as (typeof POIS)[number][], POIS.map((q) => q.loot * 1.5 + 1));
    // auf ein Gebäude des Ortes zielen
    const bl = m.content.buildings.filter((x) => x.poi === poi.id);
    const t = bl.length ? b.rng.pick(bl) : { x: poi.x, z: poi.z };
    b.dropX = t.x + b.rng.range(-8, 8);
    b.dropZ = t.z + b.rng.range(-8, 8);
  } else {
    const bl = m.content.buildings;
    const t = b.rng.pick(bl);
    b.dropX = t.x;
    b.dropZ = t.z;
  }
}

function weaponScore(id: number, dist: number): number {
  const w = weapon(id);
  if (!w || id === GRENADE_ID) return -1;
  switch (w.model) {
    case 'shotgun':
      return dist < 10 ? 10 : dist < 18 ? 5 : 0.5;
    case 'double':
      return dist < 7 ? 11 : dist < 14 ? 4 : 0.3;
    case 'smg':
    case 'mpistol':
      return dist < 22 ? 8 : dist < 40 ? 5 : 1;
    case 'minigun':
      return dist < 30 ? 9 : dist < 60 ? 6 : 2;
    case 'dmr':
      return dist < 15 ? 3 : dist < 160 ? 8.5 : 6;
    case 'crossbow':
      return dist > 50 ? 8 : dist > 20 ? 6 : 1;
    case 'gl':
      return dist > 12 && dist < 70 ? 6.5 : 0.5;
    case 'rifle':
    case 'burst':
      return dist < 10 ? 4 : dist < 90 ? 8 : 5;
    case 'sniper':
      return dist > 70 ? 9 : dist > 35 ? 4 : 0.2;
    case 'pistol':
      return dist < 40 ? 3 : 1.5;
    case 'launcher':
      return dist > 15 && dist < 80 ? 6 : 0.5;
    default:
      return 0;
  }
}

function bestWeaponSlot(p: Player, dist: number): number {
  let best = -1,
    bs = 0;
  for (let s = 1; s < SLOT_COUNT; s++) {
    const sl = p.slots[s]!;
    const w = weapon(sl.id);
    if (!w || sl.id === GRENADE_ID) continue;
    if (sl.qty <= 0 && p.ammo[w.ammo]! <= 0) continue;
    const sc = weaponScore(sl.id, dist) * (1 + sl.rarity * 0.08) * (sl.qty > 0 ? 1 : 0.6);
    if (sc > bs) {
      bs = sc;
      best = s;
    }
  }
  return best;
}

function healSlot(p: Player): number {
  for (let s = 1; s < SLOT_COUNT; s++) {
    const c = consumable(p.slots[s]!.id);
    if (!c) continue;
    if (c.shield > 0 && p.shield < c.shieldCap) return s;
    if (c.hp > 0 && p.hp < c.hpCap) return s;
  }
  return -1;
}

function weaponCount(p: Player): number {
  let n = 0;
  for (let s = 1; s < SLOT_COUNT; s++) {
    const w = weapon(p.slots[s]!.id);
    if (w && p.slots[s]!.id !== GRENADE_ID && (p.slots[s]!.qty > 0 || p.ammo[w.ammo]! > 0)) n++;
  }
  return n;
}

function freeSlots(p: Player): number {
  let n = 0;
  for (let s = 1; s < SLOT_COUNT; s++) if (p.slots[s]!.id < 0) n++;
  return n;
}

/** Interessiert sich der Bot für diesen Gegenstand? */
function wants(p: Player, kind: DropKind, id: number, rarity: number): number {
  if (kind === DropKind.Ammo) {
    for (let s = 1; s < SLOT_COUNT; s++) if (weapon(p.slots[s]!.id)?.ammo === id && p.ammo[id]! < (AMMO_MAX[id] ?? 0) * 0.7) return 3;
    return 0;
  }
  if (kind === DropKind.Material) return p.mats[id]! < 300 ? 1 : 0;
  const w = weapon(id);
  if (w) {
    if (id === GRENADE_ID) return freeSlots(p) > 1 ? 1 : 0;
    // gleiche Art schon vorhanden?
    for (let s = 1; s < SLOT_COUNT; s++) {
      const o = weapon(p.slots[s]!.id);
      if (o && o.model === w.model) return rarity > p.slots[s]!.rarity ? 2 : 0;
    }
    return freeSlots(p) > 0 ? 5 - Math.min(3, weaponCount(p)) : 0;
  }
  const c = consumable(id);
  if (c) {
    for (let s = 1; s < SLOT_COUNT; s++) if (p.slots[s]!.id === id && p.slots[s]!.qty < c.stack) return 2;
    return freeSlots(p) > 0 && weaponCount(p) >= 1 ? 2.5 : 0;
  }
  return 0;
}

function visibleEnemy(m: Match, p: Player, b: Brain): Player | null {
  if (m.rules.peace) return null;
  const view = SKILL.view[b.skill]!;
  const ex = p.body.x,
    ey = p.body.y + EYE_HEIGHT,
    ez = p.body.z;
  const cand: [number, Player][] = [];
  for (const q of m.players) {
    if (!q.alive || q.team === p.team || q.body.mode === Mode.Bus || q.body.mode === Mode.Dead) continue;
    // im Versteck unsichtbar – außer der Bot hat gerade gesehen, wie der Gegner hineinging
    if (q.body.mode === Mode.Hide && !(q.id === b.enemy && m.time - b.seenT < 1)) continue;
    const d2 = dist2(q.body.x, q.body.z, ex, ez);
    if (d2 > view * view) continue;
    // Blickfeld (außer bei Angreifer oder sehr nah)
    const ang = Math.atan2(-(q.body.x - ex), -(q.body.z - ez));
    const inFov = Math.abs(angleDiff(p.yaw, ang)) < 1.25 || d2 < 15 * 15 || q.id === p.lastAttacker;
    if (!inFov) continue;
    cand.push([d2, q]);
  }
  cand.sort((a, c) => a[0] - c[0]);
  for (let i = 0; i < Math.min(3, cand.length); i++) {
    const q = cand[i]![1];
    if (m.world.lineOfSight(ex, ey, ez, q.body.x, q.body.y + 1.3, q.body.z) && !m.smokeBetween(ex, ez, q.body.x, q.body.z)) return q;
  }
  return null;
}

/** Weg suchen (höchstens zwei Bots je Tick, damit das Spiel flüssig bleibt) */
const budget = { m: null as Match | null, tick: -1, n: 0 };
function route(m: Match, p: Player, b: Brain, tx: number, ty: number | null, tz: number): boolean {
  if (budget.m !== m || budget.tick !== m.tick) {
    budget.m = m;
    budget.tick = m.tick;
    budget.n = 0;
  }
  if (budget.n >= 2) return false;
  budget.n++;
  const q = p.body;
  b.path = findPath(m.world, q.x, q.y, q.z, tx, ty, tz);
  b.pathI = 0;
  b.pathT = 2.5;
  b.pathCd = b.path ? 1 : 3;
  b.detourT = b.avoidT = b.anT = 0;
  return true;
}

/** Dem gefundenen Weg folgen: Richtung zum nächsten Punkt oder null, wenn er zu Ende ist. */
function follow(m: Match, p: Player, b: Brain, inp: PlayerInput): number | null {
  const path = b.path;
  if (!path) return null;
  const q = p.body;
  // weitester Punkt in Reichweite, damit er Kurven nicht eckig läuft
  for (let i = Math.min(path.length - 1, b.pathI + 3); i >= b.pathI; i--) {
    const n = path[i]!;
    if (Math.hypot(n.x - q.x, n.z - q.z) < 0.55 && Math.abs(n.y - q.y) < 1.2) {
      b.pathI = i + 1;
      b.pathT = 1.6;
      break;
    }
  }
  b.pathT -= DT;
  const n = path[b.pathI];
  if (!n || b.pathT <= 0) {
    b.path = null;
    return null;
  }
  const want = Math.atan2(-(n.x - q.x), -(n.z - q.z));
  if (n.jump && b.jumpCd <= 0 && q.mode === Mode.Ground && Math.hypot(n.x - q.x, n.z - q.z) < 1) {
    inp.buttons |= Btn.Jump;
    b.jumpCd = 0.5;
  }
  if (b.interactCd <= 0 && (m.tick + p.id) % 3 === 0) {
    const h = m.world.raycast(q.x, q.y + 0.9, q.z, -Math.sin(want), 0, -Math.cos(want), 1.6, false);
    if (h.piece >= 0 && m.world.pieces[h.piece]!.kind === Kind.Door) {
      p.focus = -(h.piece + 2);
      inp.actions.push(packAct(Act.InteractPress));
      b.interactCd = 0.6;
    }
  }
  return want;
}

/** Richtung zum Ziel mit einfachem Ausweichen (Taster nach vorn, links, rechts). */
function steer(m: Match, p: Player, b: Brain, tx: number, tz: number, inp: PlayerInput, nav = false): number {
  const bx = p.body.x,
    bz = p.body.z;
  if (nav) {
    const w = follow(m, p, b, inp);
    if (w !== null) return w;
    // kommt seit über einer Sekunde nicht vom Fleck: Weg suchen
    if (Math.hypot(bx - b.anX, bz - b.anZ) > 2.5 || p.body.mode !== Mode.Ground) {
      b.anX = bx;
      b.anZ = bz;
      b.anT = 0;
    } else if ((b.anT += DT) > 1.2 && b.pathCd <= 0 && route(m, p, b, tx, null, tz)) {
      if (!b.path) b.smashT = 3;
      const w2 = follow(m, p, b, inp);
      if (w2 !== null) return w2;
    }
  }
  let want = Math.atan2(-(tx - bx), -(tz - bz));
  if (b.detourT > 0) {
    b.detourT -= DT;
    want = Math.atan2(-(b.detourX - bx), -(b.detourZ - bz));
  }
  // Taster alle 3 Ticks
  if (m.tick % 3 === p.id % 3 && p.body.mode !== Mode.Swim) {
    let door = -1;
    const probe = (a: number): number => {
      const dx = -Math.sin(a),
        dz = -Math.cos(a);
      const h = m.world.raycast(bx, p.body.y + 0.9, bz, dx, 0, dz, 3.2, false);
      if (h.piece >= 0 && h.t < 2.4 && m.world.pieces[h.piece]!.kind === Kind.Door) door = h.piece;
      return h.t;
    };
    const f = probe(want);
    if (door >= 0 && b.interactCd <= 0) {
      inp.actions.push(packAct(Act.InteractPress));
      b.interactCd = 0.8;
    } else if (f < 3.1) {
      const l = probe(want + 0.75),
        r = probe(want - 0.75);
      // bei der einmal gewählten Seite bleiben, solange dort Platz ist (sonst zappelt er hin und her)
      const keep = b.avoidT > 0 && (b.avoid > 0 ? l : r) > 1.8;
      if (!keep) b.avoid = l >= r ? 0.75 : -0.75;
      if (Math.max(l, r) < 1.5) b.avoid = Math.sign(b.avoid) * 1.5;
      b.avoidT = 0.7;
      // Nur über niedrige Hindernisse springen/klettern
      if (f < 1.2 && b.jumpCd <= 0) {
        const dx = -Math.sin(want),
          dz = -Math.cos(want);
        const high = m.world.raycast(bx, p.body.y + 2.6, bz, dx, 0, dz, 2, false).t;
        if (high >= 2) {
          inp.buttons |= Btn.Jump;
          b.jumpCd = 0.6;
        }
      }
    }
  }
  if (b.avoidT > 0) {
    b.avoidT -= DT;
    want += b.avoid;
  }
  return want;
}

function stuckCheck(p: Player, b: Brain, inp: PlayerInput, moving: boolean): void {
  if (!moving) {
    b.stuckT = 0;
    return;
  }
  if (p.body.mode !== Mode.Ground && p.body.mode !== Mode.Swim) return;
  if (m2(p.body.x, p.body.z, b.lastX, b.lastZ) < 0.12 * 0.12) b.stuckT += DT;
  else {
    b.stuckT = Math.max(0, b.stuckT - DT * 2);
    // längere freie Strecke: Ausweich-Zähler zurücksetzen
    if ((b.progT += DT) > 4) b.stuckN = 0;
  }
  b.lastX = p.body.x;
  b.lastZ = p.body.z;
  if (b.stuckT > 0.6 && b.jumpCd <= 0) {
    inp.buttons |= Btn.Jump;
    b.jumpCd = 0.8;
  }
  if (b.stuckT > 1.8) {
    // seitlich zum Ziel ausweichen – abwechselnd links/rechts, jedes Mal weiter und etwas zurück
    b.stuckN++;
    b.progT = 0;
    const toGoal = Math.atan2(-(b.goalX - p.body.x), -(b.goalZ - p.body.z));
    const side = b.stuckN % 2 ? 1 : -1;
    const a = toGoal + side * (Math.PI * 0.6 + b.rng.range(-0.3, 0.3));
    const len = 6 + b.stuckN * 4;
    b.detourX = clamp(p.body.x - Math.sin(a) * len, 10, MAP_SIZE - 10);
    b.detourZ = clamp(p.body.z - Math.cos(a) * len, 10, MAP_SIZE - 10);
    b.detourT = 1.2 + b.stuckN * 0.4;
    b.stuckT = 0;
    // nach mehreren Versuchen das Ziel aufgeben
    if (b.stuckN >= 4) {
      if (b.st === St.Loot) {
        b.ignore.push(b.goalItem >= 0 ? b.goalItem : -(b.goalPiece + 1));
        if (b.ignore.length > 12) b.ignore.shift();
      }
      if (b.st === St.Loot || b.st === St.Wander) {
        b.st = St.Wander;
        b.wanderT = 0;
        b.thinkCd = 0;
      }
      b.stuckN = 0;
    }
  }
}
const m2 = dist2;

function aimAt(p: Player, b: Brain, q: Player, dt: number, head: boolean): number {
  // Ziel: Brust oder Kopf, Versatz durch Kamerastrahl über der Schulter berücksichtigen
  const tx = q.body.x + q.body.vx * 0.08,
    ty = q.body.y + (q.body.mode === Mode.Downed ? 0.4 : head ? 1.55 : 1.15),
    tz = q.body.z + q.body.vz * 0.08;
  let yaw = Math.atan2(-(tx - p.body.x), -(tz - p.body.z));
  const ox = p.body.x + Math.cos(yaw) * SHOULDER,
    oz = p.body.z - Math.sin(yaw) * SHOULDER;
  yaw = Math.atan2(-(tx - ox), -(tz - oz));
  const oy = p.body.y + EYE_HEIGHT + 0.25;
  const hd = Math.hypot(tx - ox, tz - oz);
  const pitch = Math.atan2(ty - oy, hd);
  // Fehler abbauen
  b.errYaw *= Math.exp(-SKILL.errDecay[b.skill]! * dt);
  b.errPitch *= Math.exp(-SKILL.errDecay[b.skill]! * dt);
  const floor = SKILL.errFloor[b.skill]!;
  const jy = (b.rng.next() - 0.5) * floor * 2,
    jp = (b.rng.next() - 0.5) * floor;
  const wantYaw = yaw + b.errYaw + jy,
    wantPitch = pitch + b.errPitch + jp;
  const maxTurn = SKILL.turn[b.skill]! * dt;
  b.yaw = wrapAngle(b.yaw + clamp(angleDiff(b.yaw, wantYaw), -maxTurn, maxTurn));
  b.pitch = b.pitch + clamp(wantPitch - b.pitch, -maxTurn, maxTurn);
  return Math.abs(angleDiff(b.yaw, yaw)) + Math.abs(b.pitch - pitch);
}

function lookToward(b: Brain, yaw: number, dt: number, rate = 6): void {
  const maxTurn = rate * dt;
  b.yaw = wrapAngle(b.yaw + clamp(angleDiff(b.yaw, yaw), -maxTurn, maxTurn));
  b.pitch += clamp(-0.05 - b.pitch, -maxTurn, maxTurn);
}

/** Bewegung in Weltrichtung `want`, während der Blick (b.yaw) woanders hin zeigt. */
function moveRel(b: Brain, want: number, inp: PlayerInput, speed = 1): void {
  const rel = want - b.yaw;
  inp.mz = Math.cos(rel) * speed;
  inp.mx = -Math.sin(rel) * speed;
}

/** Sichtlinie zum Gegner prüfen (gestaffelt) und letzte bekannte Position merken. */
function updateSight(m: Match, p: Player, b: Brain, e: Player): void {
  if (e.body.mode === Mode.Hide) b.los = false;
  else if ((m.tick + p.id) % 3 === 0) b.los = m.world.lineOfSight(p.body.x, p.body.y + EYE_HEIGHT, p.body.z, e.body.x, e.body.y + 1.3, e.body.z) && !m.smokeBetween(p.body.x, p.body.z, e.body.x, e.body.z);
  if (b.los) {
    b.seenT = m.time;
    b.seenX = e.body.x;
    b.seenY = e.body.y;
    b.seenZ = e.body.z;
  }
}

/** Abdrücken, wenn Ziel erfasst; nachladen wenn leer. */
function tryFire(p: Player, b: Brain, dist: number, err: number, inp: PlayerInput, ads: boolean): void {
  const w = p.sel > 0 ? weapon(p.slots[p.sel]!.id) : undefined;
  const sl = p.slots[p.sel];
  const range = w ? w.range : 3;
  const canShoot = p.sel > 0 && !!w && !!sl && sl.qty > 0 && p.reloadT <= 0;
  const tol = 0.07 + 2.2 / Math.max(4, dist);
  // Rotations-MG: Feuer gehalten lassen, damit es nicht immer wieder neu anläuft
  if (canShoot && b.reaction <= 0 && err < (w!.spinup ? tol * 2 : tol) && dist < range) inp.buttons |= Btn.Fire;
  if (p.sel === 0 && dist < 2.5) inp.buttons |= Btn.Fire;
  if (ads && w && w.model !== 'shotgun' && w.model !== 'double' && w.model !== 'minigun' && dist > 25 && b.skill > 0) inp.buttons |= Btn.Aim;
  if (sl && w && sl.qty <= 0 && p.ammo[w.ammo]! > 0 && p.reloadT <= 0) inp.actions.push(packAct(Act.Reload));
}

function grenadeSlot(p: Player): number {
  for (let s = 1; s < SLOT_COUNT; s++) if (p.slots[s]!.id === GRENADE_ID && p.slots[s]!.qty > 0) return s;
  return -1;
}

/** Wurfwinkel für die Granate (22 m/s + 5 m/s nach oben, Schwerkraft 20) auf Entfernung d und Höhe h. */
function throwPitch(d: number, h: number): number {
  let best = 0.3,
    be = Infinity;
  for (let a = -0.3; a <= 0.95; a += 0.05) {
    const vh = 22 * Math.cos(a),
      t = d / vh;
    if (t > 2.4) continue;
    const e = Math.abs((22 * Math.sin(a) + 5) * t - 10 * t * t - h);
    if (e < be) {
      be = e;
      best = a;
    }
  }
  return best;
}

const HARVEST_KINDS = new Set<number>([Kind.Tree, Kind.Rock, Kind.Crate, Kind.Fence, Kind.Car]);
const COVER_KINDS = new Set<number>([Kind.Tree, Kind.Rock, Kind.Block, Kind.Crate, Kind.Car, Kind.BWall, Kind.Crystal]);

/** Nahe Deckung suchen: Punkt hinter einem Hindernis, von dem aus der Gegner keine Sicht hat. */
function findCover(m: Match, p: Player, b: Brain, e: Player): boolean {
  const x = p.body.x,
    z = p.body.z,
    R = 14;
  const cand: [number, number, number][] = [];
  const myD = Math.hypot(e.body.x - x, e.body.z - z);
  m.world.query(x - R, z - R, x + R, z + R, (pc) => {
    if (!pc.alive || !COVER_KINDS.has(pc.kind) || pc.hy < 0.75) return;
    if (Math.abs(pc.y - pc.hy - p.body.y) > 1.5) return;
    let ex = pc.x - e.body.x,
      ez = pc.z - e.body.z;
    const l = Math.hypot(ex, ez) || 1;
    ex /= l;
    ez /= l;
    const r = Math.abs(ex) * pc.hx + Math.abs(ez) * pc.hz + PLAYER_RADIUS + 0.45;
    const cx = pc.x + ex * r,
      cz = pc.z + ez * r;
    const d = Math.hypot(cx - x, cz - z);
    if (d > R) return;
    // lieber nicht auf den Gegner zulaufen
    const toward = Math.max(0, myD - Math.hypot(e.body.x - cx, e.body.z - cz));
    cand.push([d + toward * 1.5, cx, cz]);
  });
  cand.sort((a, c) => a[0] - c[0]);
  for (let i = 0; i < Math.min(3, cand.length); i++) {
    const [, cx, cz] = cand[i]!;
    if (m.world.lineOfSight(cx, p.body.y + 1.3, cz, e.body.x, e.body.y + 1.3, e.body.z)) continue;
    b.coverX = cx;
    b.coverZ = cz;
    b.coverUntil = m.time + 5;
    return true;
  }
  return false;
}

/** Zone: draußen oder muss jetzt los? */
function zoneDanger(m: Match, p: Player): { out: boolean; urgent: boolean; dNext: number } {
  const z = m.zone;
  if (m.phase !== Phase.Play) return { out: false, urgent: false, dNext: 0 };
  const x = p.body.x,
    zz = p.body.z;
  const out = Math.hypot(x - z.cx, zz - z.cz) > z.r - 8;
  const dNext = Math.hypot(x - z.tx, zz - z.tz) - z.tr * 0.8;
  // Laufzeit bis in den nächsten Kreis plus Puffer
  const urgent = dNext > 0 && (z.shrinking || z.timer < dNext / 5 + 20);
  return { out, urgent, dNext };
}

/** Wächter: bewachen ihren Platz, greifen an, wer nah kommt, und kehren danach zurück. */
function guardThink(m: Match, p: Player): PlayerInput {
  const b = brainFor(m, p);
  const inp: PlayerInput = { seq: ++b.seq, mx: 0, mz: 0, yaw: b.yaw, pitch: b.pitch, buttons: 0, actions: [], viewTick: m.tick };
  const body = p.body;
  if (body.mode === Mode.Dead) return inp;
  // niemand in der Nähe: nichts rechnen
  if ((m.tick + p.id) % 6 === 0) {
    let best: Player | null = null,
      bd = 52 * 52;
    for (const q of m.players) {
      if (!q.alive || q.npc || q.body.mode === Mode.Bus || q.body.mode === Mode.Downed || q.body.mode === Mode.Hide || q.body.mode === Mode.Freefall || q.body.mode === Mode.Glide) continue;
      const d = dist2(q.body.x, q.body.z, body.x, body.z);
      if (d < bd && dist2(q.body.x, q.body.z, p.homeX, p.homeZ) < 75 * 75) {
        bd = d;
        best = q;
      }
    }
    const old = b.enemy;
    b.enemy = best ? (best as Player).id : -1;
    if (b.enemy >= 0 && b.enemy !== old) {
      b.reaction = 0.7;
      b.errYaw = b.rng.range(-0.14, 0.14);
      b.errPitch = b.rng.range(-0.06, 0.06);
    }
  }
  b.jumpCd -= DT;
  const e = b.enemy >= 0 ? m.byId.get(b.enemy) : undefined;
  if (e && e.alive) {
    updateSight(m, p, b, e);
    const d = Math.hypot(e.body.x - body.x, e.body.z - body.z);
    const err = aimAt(p, b, e, DT * 0.75, false);
    b.reaction -= DT;
    b.strafeT -= DT;
    if (b.strafeT <= 0) {
      b.strafeT = b.rng.range(0.7, 1.6);
      b.strafe = b.rng.chance(0.5) ? 1 : -1;
    }
    const want = Math.atan2(-(e.body.x - body.x), -(e.body.z - body.z));
    const far = d > 22 || !b.los;
    moveRel(b, steer(m, p, b, body.x - Math.sin(want + (far ? 0 : b.strafe * 1.4)) * 5, body.z - Math.cos(want + (far ? 0 : b.strafe * 1.4)) * 5, inp), inp, 0.75);
    // Feuerstöße mit Pausen
    if (b.los && b.reaction <= 0 && err < 0.12 && (m.time * 0.9 + p.id) % 2 < 1.15) inp.buttons |= Btn.Fire;
    stuckCheck(p, b, inp, true);
  } else {
    const hd = Math.hypot(p.homeX - body.x, p.homeZ - body.z);
    b.goalX = p.homeX;
    b.goalZ = p.homeZ;
    if (hd > 3) {
      lookToward(b, steer(m, p, b, p.homeX, p.homeZ, inp), DT);
      inp.mz = 0.8;
      stuckCheck(p, b, inp, true);
    } else lookToward(b, Math.sin(m.time * 0.3 + p.id) * 2.5, DT, 1.2);
    // zwischen Kämpfen erholt sich der Boss langsam
    if (p.npc === 1 && m.time - p.combatT > 20) p.over = Math.min(200, p.over + 6 * DT);
  }
  inp.yaw = b.yaw;
  inp.pitch = b.pitch;
  const w = weapon(p.slots[1]!.id);
  if (w) p.ammo[w.ammo] = Math.max(p.ammo[w.ammo]!, 60);
  return inp;
}

/** Erzeugt die Eingabe eines Bots für diesen Tick. */
export function botThink(m: Match, p: Player): PlayerInput {
  if (p.npc) return guardThink(m, p);
  const b = brainFor(m, p);
  const inp: PlayerInput = { seq: ++b.seq, mx: 0, mz: 0, yaw: b.yaw, pitch: b.pitch, buttons: 0, actions: [], viewTick: m.tick };
  const body = p.body;
  b.jumpCd -= DT;
  b.buildCd -= DT;
  b.interactCd -= DT;
  b.coverCd -= DT;
  b.nadeCd -= DT;
  b.crouchT -= DT;
  b.pathCd -= DT;
  p.focus = -1;
  // Schaden bemerkt?
  const hpNow = p.hp + p.shield;
  if (hpNow < b.lastHp - 0.5) b.hurtT = 2.5;
  b.lastHp = hpNow;
  b.hurtT -= DT;
  // Treffpunkt: ab und zu tanzen
  if (m.rules.peace && body.mode === Mode.Ground && (m.tick + p.id * 37) % 420 === 0) inp.actions.push(packAct(Act.Emote, b.rng.int(0, 9)));
  if (m.rules.peace && p.emote >= 0) return inp;

  switch (body.mode) {
    case Mode.Bus: {
      const [x, , z] = m.busPos();
      const d = Math.hypot(x - b.dropX, z - b.dropZ);
      if (m.canJump() && (d > b.busBest + 4 || d < 140 || m.busT > m.busDuration - 2)) inp.actions.push(packAct(Act.JumpBus));
      b.busBest = Math.min(b.busBest, d);
      return inp;
    }
    case Mode.Freefall:
    case Mode.Glide: {
      const dx = b.dropX - body.x,
        dz = b.dropZ - body.z;
      const hd = Math.hypot(dx, dz);
      b.yaw = Math.atan2(-dx, -dz);
      inp.yaw = b.yaw;
      const above = body.y - m.world.terrain.height(body.x, body.z);
      if (hd > 6) inp.mz = 1;
      if (body.mode === Mode.Freefall && hd < above * 0.55) inp.buttons |= Btn.Dive;
      if (body.mode === Mode.Glide && hd < 20) inp.buttons |= Btn.Dive;
      return inp;
    }
    case Mode.Vehicle:
      ride(m, p, b, inp);
      inp.yaw = b.yaw;
      inp.pitch = b.pitch;
      return inp;
    case Mode.Zip:
      b.yaw = Math.atan2(-body.vx, -body.vz);
      inp.yaw = b.yaw;
      return inp;
    case Mode.Hide:
      inp.actions.push(packAct(Act.InteractPress));
      return inp;
    case Mode.Dead:
      return inp;
    default:
      break;
  }

  // ---- Entscheidungen (gestaffelt) ----
  b.thinkCd--;
  let enemy = b.enemy >= 0 ? m.byId.get(b.enemy) : undefined;
  if (enemy && (!enemy.alive || enemy.body.mode === Mode.Dead)) {
    enemy = undefined;
    b.enemy = -1;
  }
  if (b.thinkCd <= 0) {
    b.thinkCd = 8 + (p.id % 3);
    const vis = visibleEnemy(m, p, b);
    if (vis) {
      if (vis.id !== b.enemy) {
        b.enemy = vis.id;
        b.reaction = SKILL.react[b.skill]! * b.rng.range(0.8, 1.3);
        const e0 = SKILL.err0[b.skill]!;
        b.errYaw = b.rng.range(-e0, e0);
        b.errPitch = b.rng.range(-e0 * 0.5, e0 * 0.5);
      }
      enemy = vis;
      b.los = true;
      b.seenT = m.time;
      b.seenX = vis.body.x;
      b.seenY = vis.body.y;
      b.seenZ = vis.body.z;
      b.noSightT = 0;
    } else if (enemy && m.time - b.seenT > 4) {
      b.enemy = -1;
      enemy = undefined;
    }
    // Von unsichtbarem Gegner getroffen: Richtung grob merken und reagieren (wie ein Mensch, der Treffer und Leuchtspur sieht)
    if (!vis && b.hurtT > 2 && p.lastAttacker >= 0 && p.lastAttackerT > m.time - 1) {
      const a = m.byId.get(p.lastAttacker);
      if (a && a.alive && a.team !== p.team && a !== enemy && dist2(a.body.x, a.body.z, p.body.x, p.body.z) < 250 * 250) {
        b.enemy = a.id;
        enemy = a;
        b.los = false;
        b.reaction = SKILL.react[b.skill]! * b.rng.range(1.2, 1.8);
        const e0 = SKILL.err0[b.skill]! * 1.5;
        b.errYaw = b.rng.range(-e0, e0);
        b.errPitch = b.rng.range(-e0 * 0.5, e0 * 0.5);
        b.seenT = m.time;
        b.seenX = a.body.x + b.rng.range(-4, 4);
        b.seenY = a.body.y;
        b.seenZ = a.body.z + b.rng.range(-4, 4);
      }
    }
    decide(m, p, b, enemy ?? null);
  }

  // Unten: Kriechen zum nächsten Teamkameraden oder weg vom Gegner
  if (body.mode === Mode.Downed) {
    const mate = m.players.find((q) => q.team === p.team && q !== p && q.alive && q.body.mode !== Mode.Downed);
    const tx = mate ? mate.body.x : body.x + (enemy ? body.x - enemy.body.x : 1),
      tz = mate ? mate.body.z : body.z + (enemy ? body.z - enemy.body.z : 0);
    const want = steer(m, p, b, tx, tz, inp);
    lookToward(b, want, DT);
    inp.yaw = b.yaw;
    inp.mz = Math.hypot(tx - body.x, tz - body.z) > 2 ? 1 : 0;
    return inp;
  }

  if (enemy) updateSight(m, p, b, enemy);
  else b.los = false;

  switch (b.st) {
    case St.Fight:
      if (enemy) fight(m, p, b, enemy, inp);
      else b.st = St.Wander;
      break;
    case St.Heal: {
      const hs = healSlot(p);
      if (hs < 0) {
        b.st = St.Wander;
        break;
      }
      // Gegner taucht auf: Heilen abbrechen und kämpfen
      if (enemy && b.los && weaponCount(p) > 0) {
        b.st = St.Fight;
        fight(m, p, b, enemy, inp);
        break;
      }
      // erst in Deckung gehen, wenn ein Gegner in der Nähe war
      if (b.coverUntil > m.time && Math.hypot(b.coverX - body.x, b.coverZ - body.z) > 1) {
        const want = steer(m, p, b, b.coverX, b.coverZ, inp);
        lookToward(b, want, DT, 10);
        inp.mz = 1;
        inp.buttons |= Btn.Sprint;
        stuckCheck(p, b, inp, true);
        break;
      }
      if (p.sel !== hs) inp.actions.push(packAct(Act.Slot, hs));
      else inp.buttons |= Btn.Fire;
      b.wantSlot = -1;
      inp.buttons |= Btn.Crouch;
      if (enemy) lookToward(b, Math.atan2(-(b.seenX - body.x), -(b.seenZ - body.z)), DT, 6);
      inp.yaw = b.yaw;
      break;
    }
    case St.Revive: {
      const q = m.byId.get(b.goalItem);
      if (!q || q.body.mode !== Mode.Downed) {
        b.st = St.Wander;
        break;
      }
      const d = Math.hypot(q.body.x - body.x, q.body.z - body.z);
      b.goalX = q.body.x;
      b.goalZ = q.body.z;
      b.goalY = q.body.y;
      if (floors(m, p, b, d, inp)) break;
      const want = steer(m, p, b, q.body.x, q.body.z, inp, true);
      lookToward(b, want, DT);
      if (d > 1.6) {
        inp.mz = 1;
        if (d > 8) inp.buttons |= Btn.Sprint;
        stuckCheck(p, b, inp, true);
      } else inp.buttons |= Btn.Interact;
      break;
    }
    default:
      move(m, p, b, inp, enemy ?? null);
      break;
  }
  inp.yaw = b.yaw;
  inp.pitch = b.pitch;
  if (b.wantSlot >= 0 && p.sel !== b.wantSlot && !p.build) {
    inp.actions.push(packAct(Act.Slot, b.wantSlot));
  }
  return inp;
}

function decide(m: Match, p: Player, b: Brain, enemy: Player | null): void {
  const body = p.body;
  // Teamkamerad niedergeschlagen?
  if (!enemy) {
    const downed = m.players.find((q) => q.team === p.team && q !== p && q.alive && q.body.mode === Mode.Downed && dist2(q.body.x, q.body.z, body.x, body.z) < 70 * 70);
    if (downed) {
      b.st = St.Revive;
      b.goalItem = downed.id;
      return;
    }
  }
  const armed = weaponCount(p) > 0;
  const enemyDist = enemy ? Math.hypot(enemy.body.x - body.x, enemy.body.z - body.z) : Infinity;
  const hpS = p.hp + p.shield;
  const hs = healSlot(p);
  // Zone geht vor (gekämpft wird unterwegs weiter – Laufen und Schießen)
  const zd = zoneDanger(m, p);
  const z = m.zone;
  if (zd.out || (zd.urgent && (!enemy || zd.dNext > 25))) {
    b.st = St.Rotate;
    if (b.goalItem !== -99 || Math.hypot(b.goalX - z.tx, b.goalZ - z.tz) > z.tr * 0.85) {
      // Punkt im nächsten Kreis auf der eigenen Seite (kürzester Weg), etwas gestreut
      const a = Math.atan2(body.z - z.tz, body.x - z.tx) + b.rng.range(-0.7, 0.7);
      const rr = z.tr * b.rng.range(0.25, 0.6);
      b.goalX = clamp(z.tx + Math.cos(a) * rr, 20, MAP_SIZE - 20);
      b.goalZ = clamp(z.tz + Math.sin(a) * rr, 20, MAP_SIZE - 20);
      b.goalItem = -99;
    }
    return;
  }
  if (enemy && (armed || (enemyDist < 3.5 && b.hurtT > 0))) {
    // Gegner außer Sicht und angeschlagen: in Deckung heilen
    if (hs >= 0 && !b.los && m.time - b.seenT > 1.2 && (p.hp < 60 || hpS < 90)) {
      if (b.coverUntil < m.time) findCover(m, p, b, enemy);
      b.st = St.Heal;
      return;
    }
    if (hpS < 45 && hs >= 0 && b.rng.chance(0.5) && enemyDist > 20) {
      // Rückzug: Deckung, sonst weg vom Gegner
      if (findCover(m, p, b, enemy)) {
        b.st = St.Heal;
        return;
      }
      b.st = St.Rotate;
      b.coverT = 3;
      const ax = body.x - enemy.body.x,
        az = body.z - enemy.body.z;
      const l = Math.hypot(ax, az) || 1;
      b.goalX = body.x + (ax / l) * 22;
      b.goalZ = body.z + (az / l) * 22;
      b.goalItem = -1;
      return;
    }
    b.st = St.Fight;
    return;
  }
  b.wantSlot = -1;
  // Heilen wenn sicher
  if (m.time - b.seenT > 2.5 && b.hurtT <= 0 && hs >= 0 && (p.hp < 80 || p.shield < 50)) {
    b.st = St.Heal;
    return;
  }
  // Beute suchen
  let best = -1,
    bs = 0;
  for (const it of m.items) {
    if (!it.alive) continue;
    const d2 = dist2(it.x, it.z, body.x, body.z);
    if (d2 > 50 * 50 || Math.abs(it.y - body.y) > 12) continue;
    const w = it.kind === DropKind.Card ? (m.byId.get(it.item)?.team === p.team && it.item !== p.id ? 6 : 0) : wants(p, it.kind, it.item, it.rarity);
    if (w <= 0 || b.ignore.includes(it.id)) continue;
    const sc = w / (8 + Math.sqrt(d2));
    if (sc > bs) {
      bs = sc;
      best = it.id;
    }
  }
  // Kisten
  let chest = -1,
    cd = 40 * 40;
  if (weaponCount(p) < 3 || healSlot(p) < 0) {
    m.world.query(body.x - 40, body.z - 40, body.x + 40, body.z + 40, (pc) => {
      if (pc.kind !== Kind.Chest || pc.state !== 0 || !pc.alive || b.ignore.includes(-(pc.id + 1))) return;
      const d2 = dist2(pc.x, pc.z, body.x, body.z);
      if (d2 < cd && Math.abs(pc.y - body.y) < 10) {
        cd = d2;
        chest = pc.id;
      }
    });
  }
  if (chest >= 0 && (best < 0 || cd < 12 * 12 || bs < 0.08)) {
    const pc = m.world.pieces[chest]!;
    b.st = St.Loot;
    b.goalItem = -1;
    b.goalPiece = chest;
    b.goalX = pc.x;
    b.goalZ = pc.z;
    b.goalY = pc.y;
    return;
  }
  if (best >= 0) {
    const it = m.items.find((i) => i.id === best)!;
    b.st = St.Loot;
    b.goalItem = best;
    b.goalPiece = -1;
    b.goalX = it.x;
    b.goalZ = it.z;
    b.goalY = it.y;
    return;
  }
  // Ruf im Schnellchat: zum Rufer kommen
  const call = m.rally.get(p.team);
  if (call && call.until > m.time && call.pid !== p.id) {
    const q = m.byId.get(call.pid);
    if (q?.alive && dist2(q.body.x, q.body.z, body.x, body.z) > 9 * 9) {
      b.st = St.Wander;
      b.goalX = q.body.x + b.rng.range(-4, 4);
      b.goalZ = q.body.z + b.rng.range(-4, 4);
      b.wanderT = 3;
      return;
    }
  }
  // Teamführer folgen
  const lead = m.players.find((q) => q.team === p.team && q.alive && q.id < p.id && q.body.mode !== Mode.Downed);
  if (lead && dist2(lead.body.x, lead.body.z, body.x, body.z) > 35 * 35) {
    b.st = St.Wander;
    b.goalX = lead.body.x + b.rng.range(-6, 6);
    b.goalZ = lead.body.z + b.rng.range(-6, 6);
    b.wanderT = 6;
    return;
  }
  // Umherziehen: zum nächsten Ort in der Zone
  if (b.st !== St.Wander || b.wanderT <= 0 || dist2(b.goalX, b.goalZ, body.x, body.z) < 9) {
    b.st = St.Wander;
    b.wanderT = 25;
    const inZone = m.content.buildings.filter((x) => Math.hypot(x.x - z.tx, x.z - z.tz) < Math.max(40, z.tr * 0.9) && dist2(x.x, x.z, body.x, body.z) > 30 * 30);
    if (inZone.length) {
      const t = b.rng.pick(inZone);
      b.goalX = t.x;
      b.goalZ = t.z;
    } else {
      const a = b.rng.next() * Math.PI * 2;
      b.goalX = clamp(z.tx + Math.cos(a) * z.tr * 0.6, 60, MAP_SIZE - 60);
      b.goalZ = clamp(z.tz + Math.sin(a) * z.tr * 0.6, 60, MAP_SIZE - 60);
    }
  }
}

/** Ziel auf einem anderen Stockwerk: Wegsuche über Treppen und Türen, sonst mit der Spitzhacke durch Dach oder Decke.
 *  true = diese Eingabe steht schon fest. */
function floors(m: Match, p: Player, b: Brain, d: number, inp: PlayerInput): boolean {
  const body = p.body;
  const dy = b.goalY - body.y;
  if (Math.abs(dy) < 1.8 || d > 14 || body.mode !== Mode.Ground) return false;
  // Treppen, Türen, Absätze: findet die Wegsuche
  if (!b.path && b.pathCd <= 0) route(m, p, b, b.goalX, b.goalY, b.goalZ);
  if (b.path) return false;
  // nach oben führt kein Weg: dieses Beutestück vergessen
  if (dy > 0 && b.st === St.Loot && b.pathCd > 1) b.lootT = 0;
  if (dy < 0 && d < 2.2) {
    // darüber: Loch schlagen
    const h = m.world.raycast(body.x, body.y + 0.5, body.z, 0, -1, 0, 1.2, false);
    if (h.piece >= 0 && m.world.pieces[h.piece]!.destructible) {
      b.wantSlot = 0;
      b.pitch = Math.max(-1.45, b.pitch - DT * 6);
      if (p.sel === 0 && b.pitch < -1.3) inp.buttons |= Btn.Fire;
      return true;
    }
  }
  return false;
}

/** Lange Wege abkürzen: freies Fahrzeug, Platz beim fahrenden Teamkameraden oder Seilrutsche in der Nähe. */
function shortcut(m: Match, p: Player, b: Brain, d: number, inp: PlayerInput): [number, number] | null {
  if (b.st !== St.Rotate && b.st !== St.Wander) return null;
  const body = p.body;
  b.rideCd -= DT;
  // Ziel merken, solange er zum Fahrzeug läuft
  if (b.ride >= 0) {
    const v = m.vehicles[b.ride];
    const vd = v ? Math.hypot(v.x - body.x, v.z - body.z) : Infinity;
    if (!v || !v.alive || vd > 95 || (b.rideT += DT) > 20 || !boardable(m, p, v)) {
      b.ride = -1;
      b.rideCd = 15;
      return null;
    }
    if (vd < 3.2 && b.interactCd <= 0) {
      inp.actions.push(packAct(Act.InteractPress));
      b.interactCd = 0.6;
      b.rideX = b.goalX;
      b.rideZ = b.goalZ;
      b.rideT = b.backT = b.backN = 0;
    }
    return [v.x, v.z];
  }
  if (b.rideCd > 0 || body.mode !== Mode.Ground) return null;
  b.rideCd = 1;
  for (const v of m.vehicles) {
    if (!v.alive || v.hp < 250) continue;
    const vd = Math.hypot(v.x - body.x, v.z - body.z);
    const mate = v.seats[0]! >= 0;
    // Umweg zum Wagen nur, wenn er sich gegenüber dem Fußweg lohnt
    if (vd > (mate ? 18 : Math.min(80, d * 0.35)) || Math.abs(v.y - body.y) > 12 || (!mate && d < 110) || Math.abs(v.speed) > 3 || !boardable(m, p, v)) continue;
    b.ride = v.id;
    b.rideT = 0;
    return [v.x, v.z];
  }
  if (d < 90) return null;
  for (const z of m.world.zips)
    for (const e of [0, 1]) {
      const ax = e ? z.x1 : z.x0,
        az = e ? z.z1 : z.z0;
      const zd = Math.hypot(ax - body.x, az - body.z);
      if (zd > 45 || zd + Math.hypot((e ? z.x0 : z.x1) - b.goalX, (e ? z.z0 : z.z1) - b.goalZ) > d - 40) continue;
      b.rideCd = 0;
      if (zd < 2.6 && b.interactCd <= 0) {
        inp.actions.push(packAct(Act.InteractPress));
        b.interactCd = 0.8;
      }
      return [ax, az];
    }
  return null;
}

/** Freier Platz und niemand vom Gegner an Bord? */
function boardable(m: Match, p: Player, v: Vehicle): boolean {
  return v.seats.some((s) => s < 0) && v.seats.every((s) => s < 0 || m.byId.get(s)?.team === p.team);
}

/** Im Fahrzeug: fahren (mit Hindernis- und Wassertastern, Rückwärtsgang) oder als Beifahrer schießen. */
function ride(m: Match, p: Player, b: Brain, inp: PlayerInput): void {
  const v = m.vehicles[p.vehicle];
  const leave = (): void => {
    if (b.interactCd > 0) return;
    inp.actions.push(packAct(Act.InteractPress));
    b.interactCd = 0.6;
    b.ride = -1;
    b.rideCd = 20;
    b.thinkCd = 0;
  };
  if (!v || b.ride !== v.id) return leave();
  if ((m.tick + p.id) % 9 === 0) {
    const e = visibleEnemy(m, p, b);
    if (e && e.id !== b.enemy) b.reaction = SKILL.react[b.skill]! * 1.4;
    b.enemy = e ? e.id : -1;
  }
  const e = b.enemy >= 0 ? m.byId.get(b.enemy) : undefined;
  const ed = e ? Math.hypot(e.body.x - v.x, e.body.z - v.z) : Infinity;
  if (p.seat > 0) {
    // Beifahrer: mitfahren, solange jemand lenkt
    if (v.seats[0]! < 0) return leave();
    if (e) {
      updateSight(m, p, b, e);
      const s = bestWeaponSlot(p, ed);
      if (s > 0 && p.sel !== s) inp.actions.push(packAct(Act.Slot, s));
      b.reaction -= DT;
      const err = aimAt(p, b, e, DT, false);
      if (b.los) tryFire(p, b, ed, err, inp, false);
    } else lookToward(b, v.yaw, DT);
    return;
  }
  // Ziel nicht mehr im nächsten Kreis: neu entscheiden
  const z = m.zone;
  if (m.phase === Phase.Play && m.tick % 30 === p.id % 30 && Math.hypot(b.rideX - z.tx, b.rideZ - z.tz) > z.tr) {
    const a = b.rng.range(0, Math.PI * 2);
    b.rideX = clamp(z.tx + Math.cos(a) * z.tr * 0.4, 20, MAP_SIZE - 20);
    b.rideZ = clamp(z.tz + Math.sin(a) * z.tr * 0.4, 20, MAP_SIZE - 20);
  }
  const dx = b.rideX - v.x,
    dz = b.rideZ - v.z;
  const d = Math.hypot(dx, dz);
  const sp = Math.abs(v.speed);
  const storm = Math.hypot(v.x - z.cx, v.z - z.cz) > z.r;
  b.rideT += DT;
  // Ankunft, Gefecht, fast kaputt oder festgefahren: anhalten und raus
  if (d < 16 || (ed < 55 && !storm && weaponCount(p) > 0) || v.hp < 140 || b.backN > 4 || b.rideT > 90) {
    if (sp < 5) leave();
    else inp.mz = v.speed > 0 ? -1 : 1;
    return;
  }
  if (b.backT > 0) {
    b.backT -= DT;
    inp.mz = -1;
    inp.mx = b.avoid > 0 ? 1 : -1;
    return;
  }
  // Strecke voraus: Hindernisse und tiefes Wasser
  const look = clamp(8 + sp, 9, 24);
  const free = (a: number): number => {
    const fx = -Math.sin(a),
      fz = -Math.cos(a);
    for (let s = 4; s <= look; s += 4) if (m.world.terrain.height(v.x + fx * s, v.z + fz * s) < WATER_LEVEL - 0.6 && m.world.groundAt(v.x + fx * s, v.z + fz * s, 0.5, v.y + 1).h < WATER_LEVEL - 0.6) return s - 4;
    let t = look;
    for (const side of [-1.1, 1.1]) t = Math.min(t, m.world.raycast(v.x - fz * side, v.y + 1, v.z + fx * side, fx, 0.04, fz, look).t);
    return t;
  };
  if ((m.tick + p.id) % 3 === 0) {
    const want = Math.atan2(-dx, -dz);
    let best = want,
      bs = -Infinity;
    for (const o of [0, 0.3, -0.3, 0.65, -0.65, 1.1, -1.1, 1.7, -1.7]) {
      const f = free(want + o);
      const s = f / look - Math.abs(o) * 0.28 - Math.abs(angleDiff(v.yaw, want + o)) * 0.06;
      if (s > bs) {
        bs = s;
        best = want + o;
      }
      if (o === 0 && f >= look) break;
    }
    b.yaw = wrapAngle(best);
    b.noSightT = free(v.yaw);
  }
  const turn = angleDiff(v.yaw, b.yaw);
  inp.mx = clamp(-turn * 2.2, -1, 1);
  // vor Hindernissen und in Kurven langsamer
  const limit = Math.min(b.noSightT < look * 0.8 ? Math.max(5, b.noSightT * 0.8) : 24, Math.abs(turn) > 0.8 ? 8 : 24, d < 45 ? Math.max(6, d * 0.4) : 24);
  inp.mz = v.speed < limit ? 1 : -0.6;
  if (sp < 1.2) b.stuckT += DT;
  else b.stuckT = 0;
  if (b.stuckT > 1) {
    b.stuckT = 0;
    b.backT = 1.1;
    b.backN++;
    b.avoid = b.backN % 2 ? 1 : -1;
  }
}

function move(m: Match, p: Player, b: Brain, inp: PlayerInput, enemy: Player | null): void {
  const body = p.body;
  b.wanderT -= DT;
  if (b.coverT > 0) b.coverT -= DT;
  // Waffe in der Hand halten (beste für mittlere Distanz)
  if (b.st !== St.Heal) {
    const s = bestWeaponSlot(p, 30);
    b.wantSlot = s >= 0 ? s : 0;
    if (p.build) inp.actions.push(packAct(Act.BuildToggle));
  }
  // Ziel aktualisieren (Gegenstand weg?)
  if (b.st === St.Loot) {
    if (b.goalItem >= 0) {
      const it = m.items.find((i) => i.id === b.goalItem);
      if (!it || !it.alive) {
        b.thinkCd = 0;
        b.st = St.Wander;
      }
    } else if (b.goalPiece >= 0) {
      const pc = m.world.pieces[b.goalPiece]!;
      if (pc.state !== 0) {
        b.thinkCd = 0;
        b.st = St.Wander;
      }
    }
  }
  const d = Math.hypot(b.goalX - body.x, b.goalZ - body.z);
  if (b.st === St.Loot) {
    const id = b.goalItem >= 0 ? b.goalItem : -(b.goalPiece + 1);
    if (id !== b.lootId) {
      b.lootId = id;
      b.path = null;
      b.lootT = 6 + d / 3 + Math.abs(b.goalY - body.y);
    }
    b.lootT -= DT;
    if (b.lootT <= 0) {
      // zu lange vergeblich versucht: dieses Ziel vergessen
      b.ignore.push(id);
      if (b.ignore.length > 40) b.ignore.shift();
      b.lootId = -1e9;
      b.st = St.Wander;
      b.wanderT = 0;
      b.thinkCd = 0;
      return;
    }
    if (floors(m, p, b, d, inp)) return;
  }
  // Munition, Material und Splitter sammelt man im Darüberlaufen ein, nur Gegenstände und Kisten per Taste
  const auto = b.st === St.Loot && b.goalItem >= 0 && m.items.find((i) => i.id === b.goalItem)?.kind !== DropKind.Item;
  if (b.st === St.Loot && !auto && d < 2.1 && Math.abs(b.goalY - body.y) < 1.8) {
    p.focus = b.goalItem >= 0 ? b.goalItem : -(b.goalPiece + 2);
    if (b.interactCd <= 0) {
      inp.actions.push(packAct(Act.InteractPress));
      b.interactCd = 0.4;
      b.thinkCd = Math.min(b.thinkCd, 4);
    }
    // zum Gegenstand schauen
    lookToward(b, Math.atan2(-(b.goalX - body.x), -(b.goalZ - body.z)), DT, 8);
    return;
  }
  // Material sammeln, wenn wenig da ist (nur Bau-Modus, nicht kurz nach Feindkontakt)
  const mats = p.mats[0]! + p.mats[1]! + p.mats[2]!;
  if (b.harvestPc < 0 && m.cfg.build && b.skill > 0 && mats < 60 && (b.st === St.Wander || b.st === St.Loot) && b.harvestT <= 0 && m.time - b.seenT > 8) {
    let best = -1,
      bd = 14 * 14;
    m.world.query(body.x - 14, body.z - 14, body.x + 14, body.z + 14, (pc) => {
      if (!HARVEST_KINDS.has(pc.kind) || !pc.alive || !pc.destructible || pc.hp < 40 || pc.team >= 0) return;
      if (Math.abs(pc.y - pc.hy - body.y) > 1.5) return;
      const d2 = dist2(pc.x, pc.z, body.x, body.z);
      if (d2 < bd) {
        bd = d2;
        best = pc.id;
      }
    });
    b.harvestPc = best;
    b.harvestT = best >= 0 ? 12 : 4;
  }
  if (b.harvestPc >= 0) {
    const pc = m.world.pieces[b.harvestPc];
    if (!pc || !pc.alive || pc.hp < 40 || (b.st !== St.Wander && b.st !== St.Loot) || b.harvestT <= 0 || mats >= 150) {
      b.harvestPc = -1;
      b.harvestT = 5;
    } else {
      b.harvestT -= DT;
      b.wantSlot = 0;
      const hd = Math.hypot(pc.x - body.x, pc.z - body.z);
      lookToward(b, Math.atan2(-(pc.x - body.x), -(pc.z - body.z)), DT, 10);
      b.pitch = clamp(Math.atan2(Math.min(pc.y, body.y + EYE_HEIGHT) - (body.y + EYE_HEIGHT), Math.max(1, hd)), -0.6, 0.1);
      if (hd > Math.max(pc.hx, pc.hz) + 1.3) {
        inp.mz = 1;
        stuckCheck(p, b, inp, true);
      } else if (p.sel === 0) inp.buttons |= Btn.Fire;
      return;
    }
  }
  b.harvestT -= DT;
  if (d > (auto ? 0.5 : 1.2)) {
    const via = enemy ? null : shortcut(m, p, b, d, inp);
    const want = steer(m, p, b, via ? via[0] : b.goalX, via ? via[1] : b.goalZ, inp, true);
    if (b.smashT > 0 && !b.path) {
      // eingeschlossen: Wand, Zaun oder Kiste im Weg kaputtschlagen
      b.smashT -= DT;
      const a = Math.atan2(-(b.goalX - body.x), -(b.goalZ - body.z));
      const h = m.world.raycast(body.x, body.y + 1, body.z, -Math.sin(a), 0, -Math.cos(a), 2.2, false);
      if (h.piece >= 0 && m.world.pieces[h.piece]!.destructible && !enemy) {
        b.wantSlot = 0;
        lookToward(b, a, DT, 8);
        b.pitch = -0.2;
        if (p.sel === 0) inp.buttons |= Btn.Fire;
        return;
      }
    }
    const ed = enemy ? Math.hypot(enemy.body.x - body.x, enemy.body.z - body.z) : Infinity;
    const inStorm = Math.hypot(body.x - m.zone.cx, body.z - m.zone.cz) > m.zone.r;
    if (enemy && b.los && b.st === St.Rotate && ed < (inStorm ? 12 : 35)) {
      // Laufen und Schießen: Blick zum Gegner, Bewegung weiter Richtung Ziel (im Sturm nur bei sehr nahem Gegner)
      const s = bestWeaponSlot(p, ed);
      if (s >= 0) b.wantSlot = s;
      b.reaction -= DT;
      const err = aimAt(p, b, enemy, DT, false);
      tryFire(p, b, ed, err, inp, false);
      moveRel(b, want, inp);
      stuckCheck(p, b, inp, true);
      return;
    }
    // Blick ruhig nachführen, die Beine gehen schon in die neue Richtung
    lookToward(b, want, DT, 5);
    moveRel(b, want, inp);
    // Sprinten über weite Strecken, im Wasser oder auf Rückzug
    if (d > 25 || b.st === St.Rotate || body.mode === Mode.Swim) inp.buttons |= Btn.Sprint;
    stuckCheck(p, b, inp, true);
  } else if (b.st === St.Rotate) {
    b.thinkCd = 0;
  }
}

function fight(m: Match, p: Player, b: Brain, e: Player, inp: PlayerInput): void {
  const body = p.body;
  const dx = e.body.x - body.x,
    dz = e.body.z - body.z;
  const dist = Math.hypot(dx, dz);
  const slot = bestWeaponSlot(p, dist);
  if (p.build && b.buildT <= 0) inp.actions.push(packAct(Act.BuildToggle));
  b.wantSlot = slot >= 0 ? slot : 0;
  const w = p.sel > 0 ? weapon(p.slots[p.sel]!.id) : undefined;
  const sl = p.slots[p.sel];
  const hpS = p.hp + p.shield;
  const since = m.time - b.seenT;

  // Bauen unter Beschuss: Wand (Profis zusätzlich Rampe) zwischen sich und Gegner
  const matOk = p.mats.some((x) => x >= BUILD_COST * 2);
  if (m.cfg.build && b.buildT <= 0 && b.buildCd <= 0 && b.hurtT > 1.5 && dist > 5 && matOk && b.rng.chance(SKILL.buildChance[b.skill]! * 0.25)) {
    b.buildRamp = b.skill >= 2 && p.mats.some((x) => x >= BUILD_COST * 3);
    b.buildT = b.buildRamp ? 12 : 6;
    b.buildCd = 3.5;
  }
  if (b.buildT > 0) {
    b.buildT--;
    b.wantSlot = -1;
    lookToward(b, Math.atan2(-dx, -dz), DT, 20);
    b.pitch = 0;
    if (b.buildT === 0) {
      if (p.build) inp.actions.push(packAct(Act.BuildToggle));
      return;
    }
    const ramp = b.buildRamp && b.buildT < 6;
    inp.actions.push(packAct(Act.BuildPiece, ramp ? 2 : 0));
    inp.buttons |= Btn.Fire;
    if (ramp) inp.mz = 1;
    return;
  }

  // Granate auf Gegner hinter Deckung (oder in Deckung) werfen
  const ns = grenadeSlot(p);
  if (b.nadeT <= 0 && ns >= 0 && b.nadeCd <= 0 && b.skill > 0 && since < 2.5 && dist > 9 && dist < 32 && (!b.los || e.body.mode === Mode.Downed) && b.rng.chance(0.04 * b.skill)) b.nadeT = 1.2;
  if (b.nadeT > 0) {
    b.nadeT -= DT;
    if (ns < 0) b.nadeT = 0;
    else {
      b.wantSlot = ns;
      const gx = b.seenX - body.x,
        gz = b.seenZ - body.z;
      const want = Math.atan2(-gx, -gz);
      lookToward(b, want, DT, SKILL.turn[b.skill]!);
      b.pitch = throwPitch(Math.hypot(gx, gz), b.seenY + 0.3 - (body.y + EYE_HEIGHT));
      if (p.sel === ns && p.fireCd <= 0 && Math.abs(angleDiff(b.yaw, want)) < 0.08) {
        inp.buttons |= Btn.Fire;
        b.nadeT = 0;
        b.nadeCd = b.rng.range(7, 12);
      }
      return;
    }
  }

  if (!b.los) {
    // Keine Sicht: nicht in die Wand ballern. Blick auf letzte Position, nachladen, nachrücken oder halten.
    const gx = b.seenX - body.x,
      gz = b.seenZ - body.z;
    const gd = Math.hypot(gx, gz);
    lookToward(b, Math.atan2(-gx, -gz), DT, SKILL.turn[b.skill]!);
    b.pitch += clamp(Math.atan2(b.seenY - body.y, Math.max(2, gd)) - b.pitch, -0.1, 0.1);
    // kurzes Nachfeuern direkt nach Sichtverlust (Unterdrückung), mehr nicht
    if (since < 0.3 && w && sl && sl.qty > 0 && p.reloadT <= 0 && b.reaction <= 0 && dist < w.range) inp.buttons |= Btn.Fire;
    if (w && sl && sl.qty < w.mag * 0.5 && p.ammo[w.ammo]! > 0 && p.reloadT <= 0) inp.actions.push(packAct(Act.Reload));
    const bold = hpS >= 120 || (b.skill >= 2 && hpS >= 80);
    if (bold && p.reloadT <= 0 && since > 0.8 && gd > 3) {
      const want = steer(m, p, b, b.seenX, b.seenZ, inp);
      moveRel(b, want, inp);
      if (gd > 20 && b.skill > 0) {
        lookToward(b, want, DT, 8);
        inp.mz = 1;
        inp.mx = 0;
        inp.buttons |= Btn.Sprint;
      }
      stuckCheck(p, b, inp, true);
    } else if (b.coverUntil > m.time && Math.hypot(b.coverX - body.x, b.coverZ - body.z) > 1) {
      moveRel(b, steer(m, p, b, b.coverX, b.coverZ, inp), inp);
      stuckCheck(p, b, inp, true);
    } else if (b.skill > 0) inp.buttons |= Btn.Crouch;
    return;
  }

  const head = b.skill >= 2 && dist < 40 && b.rng.chance(0.3);
  const err = aimAt(p, b, e, DT, head);
  b.reaction -= DT;
  tryFire(p, b, dist, err, inp, true);

  // Deckung beim Nachladen oder wenn angeschlagen (nicht im Nahkampf)
  const reloading = p.reloadT > 0 || (!!sl && !!w && sl.qty <= 0);
  if (dist > 14 && b.skill > 0 && (reloading || (b.hurtT > 0 && hpS < 110)) && b.coverUntil < m.time && b.coverCd <= 0) {
    b.coverCd = 1.5;
    findCover(m, p, b, e);
  }
  if (b.coverUntil > m.time) {
    const cd = Math.hypot(b.coverX - body.x, b.coverZ - body.z);
    if (!reloading && b.hurtT <= 0) b.coverUntil = 0;
    else if (cd > 0.8) {
      moveRel(b, steer(m, p, b, b.coverX, b.coverZ, inp), inp);
      stuckCheck(p, b, inp, true);
      return;
    } else {
      inp.buttons |= Btn.Crouch;
      return;
    }
  }

  // Bewegung: seitlich ausweichen, im Team flankieren, Abstand passend zur Waffe
  b.strafeT -= DT;
  if (b.strafeT <= 0) {
    b.strafe = b.rng.chance(0.5) ? 1 : -1;
    b.strafeT = b.rng.range(0.4, 1.3);
  }
  const ideal = !w ? 1.5 : w.model === 'shotgun' || w.model === 'double' ? 6 : w.model === 'smg' || w.model === 'mpistol' ? 12 : w.model === 'sniper' || w.model === 'crossbow' ? 90 : w.model === 'dmr' ? 60 : w.model === 'launcher' || w.model === 'gl' ? 35 : 30;
  const team = m.cfg.teamSize > 1 && b.skill > 0;
  inp.mx = clamp(b.strafe * (b.skill === 0 ? 0.5 : team ? 0.6 : 1) + (team ? b.flank * 0.55 : 0), -1, 1);
  inp.mz = dist > ideal * 1.4 ? 1 : dist < ideal * 0.6 ? -0.8 : 0;
  // auf Distanz: hinknien und ruhig schießen (weniger Streuung), statt zu tänzeln
  if (b.skill > 0 && dist > 45 && inp.mz === 0 && b.crouchT <= 0 && b.rng.chance(0.02)) b.crouchT = b.rng.range(1, 2.5);
  if (b.crouchT > 0) {
    inp.buttons |= Btn.Crouch;
    inp.mx *= 0.3;
  }
  stuckCheck(p, b, inp, Math.abs(inp.mz) > 0 || Math.abs(inp.mx) > 0);
  if (b.skill >= 1 && b.jumpCd <= 0 && dist < 30 && b.rng.chance(b.skill === 2 ? 0.02 : 0.006)) {
    inp.buttons |= Btn.Jump;
    b.jumpCd = 1.2;
  }
  // Wasser: einfach rausschwimmen
  if (body.y < WATER_LEVEL) inp.mz = 1;
}
