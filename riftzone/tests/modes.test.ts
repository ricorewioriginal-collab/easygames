// Spielmodi: jede Runde läuft mit Bots bis zum Ende, Rückkehr, Live-Insel, neue Gegenstände, Ausdauer, Rangpunkte.
import assert from 'node:assert/strict';
import test from 'node:test';
import { botThink } from '../shared/src/bot';
import { DT, OVERSHIELD } from '../shared/src/constants';
import { DropKind, Gadget } from '../shared/src/items';
import { Match, type MatchEvent } from '../shared/src/match';
import { MODES, rankDelta, rankOf, type ModeId } from '../shared/src/modes';
import { newBody, stepBody } from '../shared/src/movement';
import { Kind, makePiece } from '../shared/src/pieces';
import { Prop } from '../shared/src/props';
import { decodeFrame, encodeFrame } from '../shared/src/protocol';
import { MatchRoom, type RoomClient } from '../shared/src/room';
import { Act, Btn, Mode, Phase, defaultConfig, defaultCosmetics, emptyInput, packAct } from '../shared/src/types';
import { World } from '../shared/src/world';
import { generateWorld } from '../shared/src/worldgen';
import { flatTerrain, sharedTerrain } from './helpers';

function sim(mode: ModeId, n: number, ts: 1 | 2 | 4, seed = 11): { m: Match; revived: number; feeds: number } {
  const w = new World(sharedTerrain());
  const c = generateWorld(w);
  const m = new Match(defaultConfig({ mode, seed, teamSize: ts, maxPlayers: n, zoneScale: MODES[mode].zoneScale, build: MODES[mode].build }), w, c);
  for (let i = 0; i < n; i++) m.addPlayer('B' + i, Math.floor(i / ts), true, defaultCosmetics());
  m.botThink = botThink;
  m.start();
  let revived = 0,
    feeds = 0;
  while (m.phase !== Phase.Ended && m.tick < 30 * 1000) {
    m.step();
    for (const e of m.events) {
      if (e.t === 'revived') revived++;
      if (e.t === 'feed' && !e.knock) feeds++;
    }
  }
  return { m, revived, feeds };
}

test('Neustart: Ausgeschiedene kehren zurück, Runde endet mit einem Team', () => {
  const { m, revived } = sim('reload', 24, 4);
  assert.equal(m.phase, Phase.Ended);
  assert.ok(revived >= 3, `nur ${revived} Rückkehrer`);
  assert.equal(m.results.length, 24);
  assert.equal(m.results.filter((r) => r.won).length, 4);
});

test('Blitz: kurze Runde mit Startwaffen', () => {
  const { m, feeds } = sim('blitz', 32, 1);
  assert.equal(m.phase, Phase.Ended);
  assert.ok(m.time < 360, `dauerte ${m.time} s`);
  assert.ok(feeds >= 31);
});

test('Live-Insel: Zeit läuft ab, alle kehren zurück, Platz nach Punkten', () => {
  const { m, revived, feeds } = sim('live', 24, 1);
  assert.equal(m.phase, Phase.Ended);
  assert.ok(Math.abs(m.time - MODES.live.roundTime) < 3, `${m.time}`);
  assert.ok(feeds > 40, `nur ${feeds} Ausschaltungen`);
  assert.ok(revived >= feeds - 24);
  const s = [...m.results].sort((a, b) => a.place - b.place);
  assert.equal(new Set(s.map((r) => r.place)).size, 24);
  assert.ok(s[0]!.score! >= s[1]!.score!);
});

test('Treffpunkt: niemand nimmt Schaden', () => {
  const w = new World(sharedTerrain());
  const m = new Match(defaultConfig({ mode: 'meet', seed: 3, teamSize: 1, maxPlayers: 8 }), w, generateWorld(w));
  for (let i = 0; i < 8; i++) m.addPlayer('B' + i, i, true, defaultCosmetics());
  m.botThink = botThink;
  m.start();
  for (let i = 0; i < 30 * 60; i++) m.step();
  const [a, b] = m.players;
  m.damage(a!, 50, b!.id, 2, false, 0, 0, 0);
  assert.ok(m.players.every((p) => p.alive && p.hp === 100));
  assert.ok(m.players.some((p) => p.body.mode === Mode.Ground));
});

function duel(mode: ModeId = 'br'): { m: Match; a: ReturnType<Match['addPlayer']>; b: ReturnType<Match['addPlayer']> } {
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ mode, seed: 5, teamSize: 1, maxPlayers: 3 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const a = m.addPlayer('A', 0, false, defaultCosmetics()),
    b = m.addPlayer('B', 1, false, defaultCosmetics());
  m.addPlayer('C', 2, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  for (const [i, p] of m.players.entries()) if (!p.npc) Object.assign(p.body, { x: 700 + i * 4, y: 10, z: 700, mode: Mode.Ground, vx: 0, vy: 0, vz: 0 });
  return { m, a, b };
}
let seq = 1;
const act = (m: Match, id: number, o: Partial<ReturnType<typeof emptyInput>>): void => m.pushInput(id, { ...emptyInput(), seq: seq++, ...o });

test('Stoßwelle schleudert ohne Schaden, Rauch verdeckt, Flaschenrift hebt ab', () => {
  const { m, a, b } = duel();
  a.slots[1] = { id: Gadget.Impulse, rarity: 2, qty: 1 };
  a.sel = 1;
  act(m, a.id, { buttons: Btn.Fire, pitch: -1.4, yaw: -Math.PI / 2 });
  let vy = 0;
  for (let i = 0; i < 70; i++) {
    m.step();
    act(m, a.id, {});
    vy = Math.max(vy, b.body.vy);
  }
  assert.ok(vy > 8, `vy ${vy}`);
  assert.equal(b.hp, 100);
  assert.equal(a.slots[1]!.id, -1);
  m.smokes.push({ x: 702, y: 10, z: 700, until: m.time + 5 });
  assert.equal(m.smokeBetween(695, 700, 710, 700), true);
  assert.equal(m.smokeBetween(695, 720, 710, 720), false);
  const { m: m2, a: c } = duel();
  c.slots[1] = { id: Gadget.Rift, rarity: 4, qty: 1 };
  c.sel = 1;
  act(m2, c.id, { buttons: Btn.Fire });
  let top = 0;
  for (let i = 0; i < 60; i++) {
    m2.step();
    top = Math.max(top, c.body.y);
  }
  assert.ok(top > 35, `Höhe ${top}`);
});

test('Münzen, Automat und Werkbank', () => {
  const { m, a } = duel();
  m.spawnItem({ kind: DropKind.Coin, id: 0, rarity: 4, qty: 200 }, a.body.x, 10, a.body.z);
  for (let i = 0; i < 4; i++) m.step();
  assert.equal(a.coins, 200);
  const v = m.world.add(makePiece(Kind.Prop, a.body.x, 10.98, a.body.z - 1.2, 0.5, 0.98, 0.42, { style: Prop.Vending }));
  assert.equal(m.interactTarget(a)?.type, 'vending');
  const before = m.items.filter((i) => i.alive).length;
  act(m, a.id, { actions: [packAct(Act.InteractPress)] });
  m.step();
  assert.equal(a.coins, 100);
  assert.equal(m.world.pieces[v]!.state, 1);
  assert.ok(m.items.filter((i) => i.alive).length >= before);
  m.world.remove(v);
  for (const it of m.items) it.alive = false;
  m.world.add(makePiece(Kind.Prop, a.body.x, 10.6, a.body.z - 1.2, 1, 0.62, 0.5, { style: Prop.Bench2 }));
  a.slots[1] = { id: 2, rarity: 1, qty: 30 };
  a.sel = 1;
  assert.equal(m.upgradeCost(a), 60);
  act(m, a.id, { actions: [packAct(Act.InteractPress)] });
  m.step();
  assert.equal(a.slots[1]!.rarity, 2);
  assert.equal(a.coins, 40);
});

test('Überschild ohne Bauen: schluckt Schaden zuerst und lädt sich auf', () => {
  const { m, a, b } = duel('zero');
  for (let i = 0; i < 30 * 8; i++) m.step();
  assert.equal(Math.round(a.over), OVERSHIELD);
  m.damage(a, 30, b.id, 2, false, 0, 0, 0);
  assert.equal(Math.round(a.over), OVERSHIELD - 30);
  assert.equal(a.hp, 100);
  for (let i = 0; i < 30 * 9; i++) m.step();
  assert.equal(Math.round(a.over), OVERSHIELD);
});

test('Notfallset: Selbsthilfe am Boden', () => {
  const { m, a } = duel();
  a.body.mode = Mode.Downed;
  a.bleed = 100;
  a.slots[2] = { id: Gadget.SelfRevive, rarity: 3, qty: 1 };
  for (let i = 0; i < 30 * 5; i++) {
    act(m, a.id, { buttons: Btn.Interact });
    m.step();
  }
  assert.equal(a.body.mode, Mode.Ground);
  assert.equal(a.slots[2]!.id, -1);
});

test('Wächter: Boss lässt mythische Waffe fallen, zählt nicht als Teilnehmer, gibt das Riftsiegel', () => {
  const { m, a } = duel();
  const boss = m.players.find((p) => p.npc === 1)!;
  assert.ok(boss);
  assert.equal(m.aliveCount(), 3);
  const seen: MatchEvent[] = [];
  m.damage(boss, 1000, a.id, 2, false, 0, 0, 0);
  seen.push(...m.events);
  assert.equal(boss.alive, false);
  assert.equal(a.seal, true);
  assert.ok(m.items.some((i) => i.alive && i.kind === DropKind.Item && i.rarity === 5));
  assert.equal(m.aliveCount(), 3);
  assert.ok(!seen.some((e) => e.t === 'elim'));
});

test('Ausdauer: Sprint leert sie, danach erst Erholung; Wandsprung nur einmal je Sprung', () => {
  const w = new World(flatTerrain(10));
  const b = newBody(700, 10, 700);
  const o = { aiming: false, canSprint: true, speedMul: 1 };
  const inp = { ...emptyInput(), mz: 1, buttons: Btn.Sprint };
  let t = 0;
  while (!b.tired && t < 20) {
    stepBody(b, inp, DT, w, o);
    t += DT;
  }
  assert.ok(t > 7 && t < 11, `${t} s`);
  stepBody(b, inp, DT, w, o);
  const v = Math.hypot(b.vx, b.vz);
  for (let i = 0; i < 10; i++) stepBody(b, inp, DT, w, o);
  assert.ok(Math.hypot(b.vx, b.vz) < v);
  // Wand
  w.add(makePiece(Kind.Block, 700, 16, 690, 5, 6, 0.3));
  const c = newBody(700, 10, 691);
  const f = { ...emptyInput(), mz: 1 };
  stepBody(c, { ...f, buttons: Btn.Jump }, DT, w, o);
  for (let i = 0; i < 8; i++) stepBody(c, f, DT, w, o);
  stepBody(c, { ...f, buttons: Btn.Jump }, DT, w, o);
  assert.equal(c.kicked, true);
  assert.ok(c.vz > 2 && c.vy > 5);
});

test('Frame überträgt Überschild, Münzen, Ausdauer und Markierungen ans eigene Team', () => {
  const { m, a, b } = duel();
  a.over = 40;
  a.coins = 130;
  a.body.stam = 55;
  act(m, a.id, { actions: [packAct(Act.Ping)], pitch: -0.4 });
  m.step();
  const f = decodeFrame(encodeFrame(m, { viewer: a, focus: a, ack: 0 }))!;
  assert.equal(f.self!.over, 40);
  assert.equal(f.self!.coins, 130);
  assert.ok(Math.abs(f.self!.body.stam - 55) < 2);
  assert.ok(f.events.some((e) => e.t === 'ping'));
  const g = decodeFrame(encodeFrame(m, { viewer: b, focus: b, ack: 0 }))!;
  assert.ok(!g.events.some((e) => e.t === 'ping'));
});

test('Live-Insel: Mensch steigt ins laufende Match ein und wieder aus, Namen werden an alle geschickt', () => {
  const texts: string[] = [];
  const client = (): RoomClient => ({ send: (d) => void (typeof d === 'string' && texts.push(d)), playerId: 0, spectate: 0, connected: true, rate: 0, rateT: 0 });
  const room = new MatchRoom('t', defaultConfig({ mode: 'live', seed: 9, teamSize: 1, maxPlayers: 24 }), [], 2);
  for (let i = 0; i < 90; i++) room.step();
  assert.equal(room.match.players.filter((p) => !p.npc).length, 24);
  assert.ok(room.joinRunning({ key: 'a', name: 'Anna', cos: defaultCosmetics(), party: 'a' }));
  room.attach('a', client(), true);
  assert.ok(room.joinRunning({ key: 'b', name: 'Ben', cos: defaultCosmetics(), party: 'b' }));
  assert.equal(room.match.players.length, 24);
  assert.ok(texts.some((t) => t.includes('"roster"') && t.includes('Ben')));
  const p = room.playerFor('a')!;
  assert.equal(p.bot, false);
  assert.equal(p.alive, true);
  for (let i = 0; i < 60; i++) room.step();
  room.leaveRunning('a');
  assert.equal(p.bot, true);
  assert.notEqual(p.name, 'Anna');
  assert.equal(room.humans, 1);
});

test('Rangliste: Stufen, Grenzen und Punkte', () => {
  assert.equal(rankOf(0).label, 'Bronze I');
  assert.equal(rankOf(1499).label, 'Diamant III');
  assert.equal(rankOf(1500).label, 'Elite');
  assert.equal(rankOf(5000).rank, 7);
  assert.ok(rankDelta(0, 60, 60, 0) === 0);
  assert.ok(rankDelta(1600, 60, 60, 0) < 0);
  assert.ok(rankDelta(300, 1, 60, 5) > 60);
  assert.ok(rankDelta(5, 60, 60, 0) >= -5);
});
