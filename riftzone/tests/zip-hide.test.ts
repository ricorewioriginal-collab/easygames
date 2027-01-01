// Seilrutschen, Verstecke, Schnellchat und fahrende Bots.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { botThink } from '../shared/src/bot';
import { findPath } from '../shared/src/botpath';
import { CHAT_GAP } from '../shared/src/chat';
import { DT, WATER_LEVEL } from '../shared/src/constants';
import { MAPS, useMap } from '../shared/src/mapdef';
import { Cause, Match, type Player } from '../shared/src/match';
import { newBody, startZip, stepBody, ZIP_SPEED } from '../shared/src/movement';
import { Kind, Mat, makePiece } from '../shared/src/pieces';
import { Prop } from '../shared/src/props';
import { decodeFrame, encodeFrame } from '../shared/src/protocol';
import { Terrain, setTerrain } from '../shared/src/terrain';
import { Act, Btn, Mode, Phase, defaultConfig, defaultCosmetics, emptyInput, packAct, type PlayerInput } from '../shared/src/types';
import { World } from '../shared/src/world';
import { generateWorld } from '../shared/src/worldgen';
import { flatTerrain, sharedTerrain } from './helpers';

const EMPTY = { loot: [], vehicles: [], decor: [], buildings: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((poi) => ({ x: 768, z: 768, poi, w: 4, d: 4, rot: 0 })), trims: [] };
const opts = { aiming: false, canSprint: true, speedMul: 1 };

function arena(w: World, teams = [0, 0, 1], vehicles: { x: number; z: number; yaw: number }[] = []): { m: Match; P: Player[]; act: (p: Player, a: number, arg?: number) => void } {
  const m = new Match(defaultConfig({ seed: 2, teamSize: 2, maxPlayers: teams.length }), w, { ...EMPTY, vehicles });
  const P = teams.map((t, i) => m.addPlayer('P' + i, t, false, defaultCosmetics()));
  m.start();
  m.phase = Phase.Play;
  // Wächter stören hier nur
  for (const q of m.players) if (q.npc) Object.assign(q, { alive: false }).body.mode = Mode.Dead;
  P.forEach((p, i) => Object.assign(p.body, newBody(760 + i * 40, 10, 760)));
  let seq = 0;
  return { m, P, act: (p, a, arg = 0) => (m.pushInput(p.id, { ...emptyInput(), seq: ++seq, actions: [packAct(a, arg)] }), m.step()) };
}

for (const map of MAPS)
  test(`Seilrutschen auf ${map.name}: freie Fahrt in beide Richtungen, Landung an Land ohne Schaden`, () => {
    useMap(map.id);
    const t = new Terrain();
    setTerrain(t);
    try {
      const w = new World(t);
      generateWorld(w);
      assert.ok(w.zips.length >= 5, `nur ${w.zips.length} Seilrutschen`);
      for (const z of w.zips)
        for (const e of [0, 1]) {
          const b = newBody();
          startZip(b, z, e);
          let n = 0,
            hard = 0;
          while (b.mode === Mode.Zip && n++ < 900) stepBody(b, emptyInput(), DT, w, opts);
          const [ex, ez] = e ? [z.x0, z.z0] : [z.x1, z.z1];
          assert.ok(Math.hypot(b.x - ex, b.z - ez) < 2, 'nicht am Ende angekommen');
          for (let i = 0; i < 90; i++) hard = Math.max(hard, stepBody(b, emptyInput(), DT, w, opts).impact);
          assert.equal(b.mode, Mode.Ground);
          assert.ok(hard < 17, `harter Aufprall ${hard}`);
          assert.ok(b.y > WATER_LEVEL);
        }
    } finally {
      useMap('aurelia');
      setTerrain(sharedTerrain());
    }
  });

test('Seilrutsche: Einsteigen per Interagieren, Vorhersage über das Protokoll, Absprung und Hindernis', () => {
  const w = new World(flatTerrain(10));
  w.zips.push({ x0: 700, y0: 40, z0: 700, x1: 800, y1: 15, z1: 700 });
  const { m, P, act } = arena(w);
  const p = P[0]!;
  Object.assign(p.body, newBody(701, 36, 700));
  act(p, Act.InteractPress);
  assert.equal(p.body.mode, Mode.Zip);
  for (let i = 0; i < 60; i++) m.step();
  // Client bekommt Start, Ende und Strecke und rechnet identisch weiter
  const f = decodeFrame(encodeFrame(m, { viewer: p, focus: p, ack: 0 }))!;
  const c = f.self!.body;
  assert.equal(c.mode, Mode.Zip);
  for (let i = 0; i < 20; i++) {
    m.step();
    stepBody(c, emptyInput(), DT, w, opts);
  }
  assert.ok(Math.abs(c.x - p.body.x) < 0.01 && Math.abs(c.y - p.body.y) < 0.01);
  assert.ok(Math.hypot(p.body.vx, p.body.vy) > ZIP_SPEED - 0.1);
  m.pushInput(p.id, { ...emptyInput(), seq: 99, buttons: Btn.Jump });
  m.step();
  assert.equal(p.body.mode, Mode.Air);
  // gebaute Wand quer zum Seil stoppt die Fahrt
  w.add(makePiece(Kind.BWall, 750, 27, 700, 0.15, 6, 3));
  const b = newBody();
  startZip(b, w.zips[0]!, 0);
  for (let i = 0; i < 300 && b.mode === Mode.Zip; i++) stepBody(b, emptyInput(), DT, w, opts);
  assert.ok(b.x < 750, 'durch die Wand gefahren');
});

test('Versteck: hinein, geschützt und unsichtbar für Bots, hinaus, zerstört und niedergeschlagen', () => {
  const w = new World(flatTerrain(10));
  const hay = w.add(makePiece(Kind.Prop, 760, 10.8, 758, 0.85, 0.8, 0.75, { mat: Mat.Wood, style: Prop.HayRound }));
  const { m, P, act } = arena(w);
  const [p, mate, foe] = P as [Player, Player, Player];
  const enter = (): void => {
    Object.assign(p.body, newBody(760, 10, 760));
    act(p, Act.InteractPress);
    assert.equal(p.body.mode, Mode.Hide);
  };
  enter();
  // nur einer passt hinein
  Object.assign(mate.body, newBody(760, 10, 756));
  assert.notEqual(m.interactTarget(mate)?.type, 'hide');
  // Schuss trifft das Versteck, nicht die Figur
  const hit = m.traceShot(foe, 760, 11, 770, 0, 0, -1, 50, m.tick, 760, 11, 770);
  assert.equal(hit.player, null);
  assert.equal(hit.piece, hay);
  // Bot nebenan bemerkt niemanden
  Object.assign(mate.body, newBody(1200, 10, 1200));
  foe.bot = true;
  Object.assign(foe.body, newBody(760, 10, 768));
  m.botThink = botThink;
  for (let i = 0; i < 60; i++) m.step();
  assert.equal((m.botBrains.get(foe.id) as { enemy: number }).enemy, -1);
  m.botThink = null;
  foe.bot = false;
  act(p, Act.InteractPress);
  assert.equal(p.body.mode, Mode.Ground);
  assert.ok(Math.abs(p.body.z - 760) < 0.01, 'nicht am Einstieg');
  // niedergeschlagen im Versteck: liegt draußen, nicht im Bauteil
  enter();
  m.damage(p, 500, foe.id, -1, false, Cause.Explosion, 0, 0, true);
  assert.equal(p.body.mode, Mode.Downed);
  assert.ok(p.body.z > 759);
  // zerstört: steht im Freien
  p.hp = 100;
  enter();
  m.damagePiece(hay, 9999, null);
  m.step();
  assert.equal(p.body.mode, Mode.Ground);
});

test('Schnellchat: nur fürs Team, mit Abstand, Bot folgt dem Ruf', () => {
  const w = new World(flatTerrain(10));
  const { m, P, act } = arena(w);
  const [p, mate, foe] = P as [Player, Player, Player];
  act(p, Act.Chat, 0);
  const seen = (v: Player): boolean => decodeFrame(encodeFrame(m, { viewer: v, focus: v, ack: 0 }))!.events.some((e) => e.t === 'chat' && e.pid === p.id && e.k === 0);
  assert.ok(seen(mate) && seen(p));
  assert.ok(!seen(foe), 'Gegner liest mit');
  act(p, Act.Chat, 1);
  assert.ok(!m.events.some((e) => e.t === 'chat'), 'zu schnell hintereinander');
  for (let i = 0; i < CHAT_GAP / DT + 2; i++) m.step();
  Object.assign(foe.body, newBody(1300, 10, 1300));
  mate.bot = true;
  m.botThink = botThink;
  act(p, Act.Chat, 0);
  for (let i = 0; i < 240; i++) m.step();
  assert.ok(Math.hypot(mate.body.x - p.body.x, mate.body.z - p.body.z) < 14, 'Bot kommt nicht');
});

test('Fahrzeuge: man steigt in den Wagen ein, vor dem man steht', () => {
  const w = new World(flatTerrain(10));
  const spots = Array.from({ length: 12 }, (_, i) => ({ x: 400 + i * 50, z: 500, yaw: 0 }));
  const { m, P, act } = arena(w, [0, 0, 1], spots);
  assert.ok(m.vehicles.length < spots.length, 'Test braucht ausgelassene Fahrzeuge');
  for (const v of m.vehicles) {
    Object.assign(P[0]!.body, newBody(v.x + 2.5, 10, v.z));
    act(P[0]!, Act.InteractPress);
    assert.equal(P[0]!.body.mode, Mode.Vehicle);
    assert.ok(Math.hypot(P[0]!.body.x - v.x, P[0]!.body.z - v.z) < 2, 'in einem fremden Wagen gelandet');
    act(P[0]!, Act.InteractPress);
  }
});

test('Bot fährt mit dem Buggy zu einem fernen Ziel und steigt dort aus', () => {
  const w = new World(flatTerrain(10));
  // Mauer mitten auf der Strecke
  w.add(makePiece(Kind.Block, 768, 12, 768, 9, 2, 1));
  const { m, P } = arena(w, [0, 1], [0, 1, 2, 3].map((i) => ({ x: 768 + i * 6, z: 940, yaw: 0 })));
  const p = P[0]!;
  Object.assign(P[1]!.body, newBody(100, 10, 100));
  Object.assign(p.body, newBody(768, 10, 948));
  p.bot = true;
  m.zone.cx = m.zone.tx = 768;
  m.zone.cz = m.zone.tz = 580;
  m.zone.r = 300;
  m.zone.tr = 60;
  m.zone.shrinking = true;
  m.zone.timer = 500;
  m.botThink = botThink;
  let drove = 0;
  for (let i = 0; i < 30 * 60 && !(drove > 30 && p.body.mode === Mode.Ground); i++) {
    m.step();
    if (p.body.mode === Mode.Vehicle) drove++;
  }
  assert.ok(drove > 60, 'nicht gefahren');
  assert.equal(p.body.mode, Mode.Ground);
  assert.ok(Math.hypot(p.body.x - 768, p.body.z - 580) < 75, `ausgestiegen bei ${p.body.x | 0}/${p.body.z | 0}`);
});

test('Bot: kommt aus einem Haus mit Tür, steigt zur Kiste hinauf und steht nach der Rückkehr nicht still', () => {
  const w = new World(flatTerrain(10));
  const wall = (x: number, z: number, hx: number, hz: number): number => w.add(makePiece(Kind.Block, x, 11.5, z, hx, 1.5, hz, { mat: Mat.Stone }));
  // Raum 8 × 8, Tür im Norden, Ziel im Süden: der direkte Weg führt gegen die Wand
  wall(760, 764, 4, 0.15);
  wall(756, 760, 0.15, 4);
  wall(764, 760, 0.15, 4);
  wall(757.7, 756, 1.7, 0.15);
  wall(762.3, 756, 1.7, 0.15);
  const door = w.add(makePiece(Kind.Door, 760, 11.1, 756, 0.6, 1.1, 0.08, { mat: Mat.Wood }));
  const path = findPath(w, 760, 10, 762, 760, null, 800);
  assert.ok(path && path.some((q) => q.z < 756), 'kein Weg durch die Tür');
  const { m, P } = arena(w, [0, 1]);
  const p = P[0]!;
  Object.assign(P[1]!.body, newBody(100, 10, 100));
  p.bot = true;
  m.botThink = botThink;
  m.zone.cx = m.zone.tx = 768;
  m.zone.cz = m.zone.tz = 1000;
  m.zone.r = 300;
  m.zone.tr = 40;
  m.zone.shrinking = true;
  m.zone.timer = 500;
  // wie nach langer Spielzeit und Rückkehr: neues Gehirn, aber hohe letzte Eingabenummer
  p.lastSeq = 5000;
  m.botBrains.delete(p.id);
  Object.assign(p.body, newBody(760, 10, 762));
  for (let i = 0; i < 30 * 20; i++) m.step();
  assert.ok(Math.hypot(p.body.x - 760, p.body.z - 760) > 20, `hängt fest bei ${p.body.x.toFixed(1)}/${p.body.z.toFixed(1)}, Tür ${w.pieces[door]!.state}`);

  // Treppe ins Obergeschoss
  const w2 = new World(flatTerrain(10));
  w2.add(makePiece(Kind.Block, 760, 13, 760, 5, 0.1, 3, { mat: Mat.Wood }));
  w2.add(makePiece(Kind.Ramp, 760, 11.55, 765, 0.9, 1.55, 2, { dir: 3, mat: Mat.Wood }));
  const up = findPath(w2, 756, 10, 760, 758, 13.1, 759);
  assert.ok(up && Math.abs(up.at(-1)!.y - 13.1) < 0.1, 'Treppe nicht gefunden');
});

test('Eingaben: wiederholte Pakete lösen einen Tastendruck nur einmal aus, auch bei Rückstand', () => {
  const { m, P } = arena(new World(flatTerrain(10)), [0, 1], [{ x: 772, z: 768, yaw: 0 }]);
  const p = P[0]!;
  Object.assign(p.body, newBody(770, 10, 768));
  const inp = (seq: number, press = false): PlayerInput => ({ ...emptyInput(), seq, actions: press ? [packAct(Act.InteractPress)] : [] });
  const first = p.lastSeq + 1;
  // drei Pakete vor dem nächsten Schritt, jedes wiederholt den Tastendruck
  for (const pack of [[inp(first, true)], [inp(first, true), inp(first + 1)], [inp(first, true), inp(first + 1), inp(first + 2)]]) for (const i of pack) m.pushInput(p.id, i);
  for (let i = 0; i < 6; i++) m.step();
  assert.equal(p.body.mode, Mode.Vehicle, 'sofort wieder ausgestiegen');
  assert.equal(p.lastSeq, first + 2);
  // langer Hänger: der Druck zum Aussteigen geht nicht verloren
  for (let i = 0; i < 30; i++) m.pushInput(p.id, inp(first + 3 + i, i === 2));
  for (let i = 0; i < 15; i++) m.step();
  assert.notEqual(p.body.mode, Mode.Vehicle, 'Tastendruck verloren');
});
