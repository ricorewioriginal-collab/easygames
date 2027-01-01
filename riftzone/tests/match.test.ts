import { test } from 'node:test';
import assert from 'node:assert/strict';
import { botThink } from '../shared/src/bot';
import { Match } from '../shared/src/match';
import { MatchRoom, type RoomClient } from '../shared/src/room';
import { World } from '../shared/src/world';
import { generateWorld } from '../shared/src/worldgen';
import { Mode, Phase, defaultConfig, defaultCosmetics } from '../shared/src/types';
import { decodeFrame, encodeInputs, decodeInputs } from '../shared/src/protocol';
import { computePlacement, findUnsupported, makeBuilt } from '../shared/src/building';
import { Mat } from '../shared/src/pieces';
import { flatTerrain, sharedTerrain } from './helpers';
import { ZONE_PHASES, newZone, stepZone } from '../shared/src/zone';
import { Rng } from '../shared/src/math';
import { challengesFor, levelFromXp, xpForLevel } from '../shared/src/progression';

function botMatch(teamSize: 1 | 2 | 4, players: number, seed: number): Match {
  const w = new World(sharedTerrain());
  const c = generateWorld(w);
  const m = new Match(defaultConfig({ seed, teamSize, maxPlayers: players, zoneScale: 0.4 }), w, c);
  for (let i = 0; i < players; i++) m.addPlayer('B' + i, Math.floor(i / teamSize), true, defaultCosmetics());
  m.botThink = botThink;
  m.start();
  while (m.phase !== Phase.Ended && m.tick < 30 * 900) m.step();
  return m;
}

test('Bot-Match (Solo) endet mit genau einem Sieger und eindeutigen Plätzen', () => {
  const m = botMatch(1, 30, 7);
  assert.equal(m.phase, Phase.Ended);
  const winners = m.results.filter((r) => r.won);
  assert.equal(winners.length, 1);
  const places = new Set(m.results.map((r) => r.place));
  assert.equal(places.size, 30);
  assert.ok(m.results.some((r) => r.kills > 0), 'niemand hat jemanden ausgeschaltet');
});

test('Bot-Match (Duo) wertet Teams gemeinsam', () => {
  const m = botMatch(2, 20, 11);
  assert.equal(m.phase, Phase.Ended);
  const byTeam = new Map<number, Set<number>>();
  for (const r of m.results) {
    const s = byTeam.get(r.team) ?? new Set();
    s.add(r.place);
    byTeam.set(r.team, s);
  }
  for (const s of byTeam.values()) assert.equal(s.size, 1, 'Team hat unterschiedliche Plätze');
  assert.equal(m.results.filter((r) => r.won).length, 2);
});

test('Protokoll: Eingaben und Spielzustand überstehen Kodierung', () => {
  const inp = [{ seq: 42, mx: 0.5, mz: -1, yaw: 1.25, pitch: -0.3, buttons: 9, actions: [123456], viewTick: 99.5 }];
  const back = decodeInputs(encodeInputs(inp))!;
  assert.equal(back[0]!.seq, 42);
  assert.ok(Math.abs(back[0]!.mx - 0.5) < 0.01);
  assert.equal(back[0]!.actions[0], 123456);
  assert.equal(back[0]!.viewTick, 99.5);
  // Manipulierte Daten werden abgewiesen
  assert.equal(decodeInputs(new ArrayBuffer(3)), null);
  const huge = new Uint8Array(2000);
  huge[0] = 1;
  assert.equal(decodeInputs(huge.buffer), null);
});

test('Raum: Client erhält Start, Sync und Frames; Eingaben bewegen die Figur', () => {
  const room = new MatchRoom('t', defaultConfig({ seed: 3, maxPlayers: 4, fillBots: true }), [{ key: 'me', name: 'Ich', cos: defaultCosmetics(), party: 'me' }], 1);
  const msgs: (string | ArrayBuffer)[] = [];
  const client: RoomClient = { send: (d) => msgs.push(d), playerId: 0, spectate: 0, connected: true, rate: 0, rateT: 0 };
  assert.ok(room.attach('me', client, false));
  assert.equal(JSON.parse(msgs[0] as string).t, 'start');
  assert.equal(JSON.parse(msgs[1] as string).t, 'sync');
  const me = room.playerFor('me')!;
  // Warten, bis die Fähre über der Insel ist, dann abspringen
  for (let i = 0; i < 30 * 60 && !room.match.canJump(); i++) room.step();
  room.onBinary(me.id, encodeInputs([{ seq: 1, mx: 0, mz: 0, yaw: 0, pitch: 0, buttons: 1, actions: [], viewTick: 0 }]));
  room.step();
  assert.equal(me.body.mode, Mode.Freefall);
  const f = decodeFrame(msgs[msgs.length - 1] as ArrayBuffer)!;
  assert.equal(f.self!.body.mode, Mode.Freefall);
  assert.equal(f.ack, 1);
  assert.ok(f.players.length >= 0);
});

test('Bauen: Rasterplatzierung und Einsturz ohne Halt', () => {
  const w = new World(flatTerrain(10));
  const floor = computePlacement(1, 102, 10, 102, 0, 0); // Boden vor dem Spieler (Blick -z)
  assert.equal(floor.kind, 12);
  const wallA = makeBuilt(computePlacement(0, 102, 10, 102, 0, 0), Mat.Wood, 0);
  w.add(wallA);
  // Boden auf Wandhöhe, nur von der Wand gehalten
  const top = makeBuilt({ ...floor, y: 14 - 0.15, key: 'x' }, Mat.Wood, 0);
  top.z = wallA.z - 2;
  w.add(top);
  assert.deepEqual(findUnsupported(w, 100, 100), []);
  w.remove(wallA.id);
  assert.deepEqual(findUnsupported(w, 100, 100), [top.id]);
});

test('Zone schrumpft über alle Phasen auf 0', () => {
  const z = newZone();
  const rng = new Rng(5);
  const t = sharedTerrain();
  let guard = 0;
  while (z.phase < ZONE_PHASES.length && guard++ < 30 * 2000) stepZone(z, 1 / 30, 0.2, rng, t);
  assert.equal(z.phase, ZONE_PHASES.length);
  assert.equal(z.r, 0);
});

test('Fortschritt: Stufen und Herausforderungen', () => {
  assert.equal(levelFromXp(0).level, 1);
  assert.equal(levelFromXp(xpForLevel(1)).level, 2);
  const a = challengesFor(new Date('2026-10-13T10:00:00Z')),
    b = challengesFor(new Date('2026-10-13T20:00:00Z'));
  assert.deepEqual(a.map((c) => c.id), b.map((c) => c.id));
  assert.equal(a.length, 5);
});

test('Kampf: Gegenstand aufheben, zielen, treffen, ernten, bauen, wiederbeleben', async () => {
  const { DropKind } = await import('../shared/src/items');
  const { packAct, Act, Btn } = await import('../shared/src/types');
  const { Kind } = await import('../shared/src/pieces');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 1, teamSize: 2, maxPlayers: 3 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  const mate = m.addPlayer('Mate', 0, false, defaultCosmetics());
  const foe = m.addPlayer('Feind', 1, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  for (const [p, x, z] of [[me, 500, 500], [mate, 503, 500], [foe, 500, 480]] as const) {
    p.body.mode = Mode.Ground;
    p.body.x = x;
    p.body.z = z;
    p.body.y = 10;
  }
  let seq = 0;
  const send = (p: typeof me, buttons = 0, actions: number[] = [], yaw = 0, pitch = 0): void => {
    m.pushInput(p.id, { seq: ++seq, mx: 0, mz: 0, yaw, pitch, buttons, actions, viewTick: m.tick });
    m.step();
  };
  // Sturmgewehr vor die Füße legen und aufheben
  m.spawnItem({ kind: DropKind.Item, id: 2, rarity: 2, qty: 30 }, 500, 10.05, 499);
  m.spawnItem({ kind: DropKind.Ammo, id: 1, rarity: 0, qty: 60 }, 500.5, 10.05, 500);
  send(me, 0, [packAct(Act.InteractPress)]);
  for (let i = 0; i < 4; i++) send(me);
  assert.equal(me.slots[1]!.id, 2);
  assert.equal(me.sel, 1);
  assert.ok(me.ammo[1]! >= 60, 'Munition nicht automatisch aufgesammelt');
  // Auf den Gegner (20 m nördlich, yaw 0 blickt nach -z) schießen
  let hit = false;
  for (let i = 0; i < 20; i++) {
    send(me, Btn.Fire | Btn.Aim, [], 0.0275, -0.032);
    if (m.events.some((e) => e.t === "dmg" && e.to === me.id)) hit = true;
    if (hit) break; // Gegner am Leben lassen, sonst endet das Match
  }
  assert.ok(hit, 'kein Treffer');
  send(me, 0); // Feuer loslassen (der Server wiederholt sonst die letzte Eingabe)
  assert.ok(foe.hp + foe.shield < 100 || foe.body.mode === Mode.Dead);
  // Ernten: Baum direkt vor dem Mitspieler
  const tree = makeTreeAt(w, 503, 498);
  mate.sel = 0;
  for (let i = 0; i < 40; i++) send(mate, Btn.Fire, [], 0, 0.3);
  assert.ok(mate.mats[0]! > 0, 'kein Holz ' + JSON.stringify({ mode: mate.body.mode, x: mate.body.x, z: mate.body.z, sel: mate.sel, cd: mate.fireCd, tree: w.pieces[tree], alive: mate.alive }));
  void tree;
  // Bauen
  mate.mats[0] = 100;
  send(mate, 0, [packAct(Act.BuildPiece, 0)]);
  const before = w.pieces.length;
  for (let i = 0; i < 20; i++) send(mate, Btn.Fire, [], Math.PI, 0);
  assert.equal(w.pieces.length, before + 1);
  assert.equal(w.pieces.at(-1)!.kind, Kind.BWall);
  // Niederschlagen und wiederbeleben
  m.damage(me, 500, foe.id, 2, false, 0, 500, 480);
  assert.equal(me.body.mode, Mode.Downed);
  mate.build = false;
  mate.body.x = 501.6; // in Reichweite gehen
  for (let i = 0; i < 30 * 6; i++) send(mate, Btn.Interact);
  assert.equal(me.body.mode, Mode.Ground);
  assert.equal(me.hp, 30);
});

function makeTreeAt(w: World, x: number, z: number): number {
  const p = { id: -1, kind: 2, x, y: 14, z, hx: 0.35, hy: 4, hz: 0.35, dir: 0, mat: 0, style: 0, hp: 260, maxHp: 260, alive: true, state: 0, group: -1, team: -1, destructible: true };
  return w.add(p);
}

test('Neue Waffen: Armbrust-Bolzen trifft direkt, Rotations-MG läuft an, Granatwerfer explodiert', async () => {
  const { Btn } = await import('../shared/src/types');
  const { WEAPONS, fireInterval } = await import('../shared/src/items');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 3, teamSize: 1, maxPlayers: 3 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  const foe = m.addPlayer('Feind', 1, false, defaultCosmetics());
  const foe2 = m.addPlayer('Feind2', 2, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  for (const [p, x, z] of [[me, 500, 500], [foe, 500, 470], [foe2, 560, 560]] as const) {
    p.body.mode = Mode.Ground;
    p.body.x = x;
    p.body.z = z;
    p.body.y = 10;
  }
  let seq = 0;
  const send = (buttons = 0, yaw = 0, pitch = 0): void => {
    m.pushInput(me.id, { seq: ++seq, mx: 0, mz: 0, yaw, pitch, buttons, actions: [], viewTick: m.tick });
    m.step();
  };
  const give = (id: number): void => {
    me.slots[1] = { id, rarity: 2, qty: WEAPONS[id]!.mag };
    me.sel = 1;
    me.fireCd = 0;
    me.reloadT = 0;
    me.spin = 0;
    me.ammo = [300, 300, 60, 60, 12];
  };
  // Armbrust: Bolzen fliegt und trifft ohne Explosion
  give(17);
  let dmg = false,
    boom = false;
  for (let i = 0; i < 40 && !dmg; i++) {
    send(i === 0 ? Btn.Fire | Btn.Aim : Btn.Aim, 0.0275, -0.04);
    if (m.events.some((e) => e.t === 'dmg' && e.to === me.id)) dmg = true;
    if (m.events.some((e) => e.t === 'boom')) boom = true;
  }
  assert.ok(dmg, 'Bolzen hat nicht getroffen');
  assert.ok(!boom, 'Bolzen darf nicht explodieren');
  assert.ok(foe.hp + foe.shield < 100);
  // Rotations-MG: am Anfang langsamer als mit voller Drehzahl
  give(16);
  const mg = WEAPONS[16]!;
  assert.ok(fireInterval(mg, 0) > fireInterval(mg, 1) * 3);
  foe.body.x = 540; // aus der Schusslinie
  const start = me.slots[1]!.qty;
  for (let i = 0; i < 15; i++) send(Btn.Fire, 0, 0.1); // halbe Sekunde
  const early = start - me.slots[1]!.qty;
  for (let i = 0; i < 30; i++) send(Btn.Fire, 0, 0.1);
  const late = start - me.slots[1]!.qty - early;
  assert.ok(me.spin > 0.9, 'kein Anlauf');
  assert.ok(late > early * 1.5, `Anlauf wirkt nicht (${early} → ${late})`);
  send(0);
  // Granatwerfer: Geschoss im Bogen, explodiert am Boden
  give(15);
  boom = false;
  for (let i = 0; i < 90 && !boom; i++) {
    send(i === 0 ? Btn.Fire : 0, Math.PI, -0.1);
    if (m.events.some((e) => e.t === 'boom')) boom = true;
  }
  assert.ok(boom, 'Granate ist nicht explodiert');
});

test('Automatisch aufheben in freie Plätze, nicht tauschen; Gleiter im Fall öffnen', async () => {
  const { DropKind } = await import('../shared/src/items');
  const { Btn } = await import('../shared/src/types');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 4, teamSize: 1, maxPlayers: 2 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  m.addPlayer('B', 1, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  me.body.mode = Mode.Ground;
  me.body.x = 500;
  me.body.z = 500;
  me.body.y = 10;
  m.spawnItem({ kind: DropKind.Item, id: 2, rarity: 1, qty: 30 }, 500.5, 10.05, 500);
  for (let i = 0; i < 6; i++) m.step();
  assert.equal(me.slots[1]!.id, 2, 'Waffe nicht automatisch aufgehoben');
  // alle Plätze voll → nichts tauschen
  for (let s = 1; s < me.slots.length; s++) me.slots[s] = { id: 2, rarity: 0, qty: 30 };
  const it = m.spawnItem({ kind: DropKind.Item, id: 4, rarity: 1, qty: 5 }, 500.5, 10.05, 500);
  for (let i = 0; i < 6; i++) m.step();
  assert.ok(it.alive, 'bei vollem Inventar darf nichts getauscht werden');
  // Gleiter: aus 40 m Höhe fallen und Springen drücken
  me.body.mode = Mode.Air;
  me.body.y = 50;
  me.body.vy = -5;
  let seq = 0;
  m.pushInput(me.id, { seq: ++seq, mx: 0, mz: 0, yaw: 0, pitch: 0, buttons: 0, actions: [], viewTick: m.tick });
  m.step();
  m.pushInput(me.id, { seq: ++seq, mx: 0, mz: 0, yaw: 0, pitch: 0, buttons: Btn.Jump, actions: [], viewTick: m.tick });
  m.step();
  assert.equal(me.body.mode, Mode.Glide);
});

test('Bearbeiten: Wand → Tür → Fenster → ganz, Boden mit Loch', async () => {
  const { packAct, Act, Btn } = await import('../shared/src/types');
  const { Kind } = await import('../shared/src/pieces');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 5, teamSize: 1, maxPlayers: 2 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  m.addPlayer('B', 1, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  me.body.mode = Mode.Ground;
  me.body.x = 502;
  me.body.z = 502;
  me.body.y = 10;
  me.mats[0] = 200;
  let seq = 0;
  const send = (buttons = 0, actions: number[] = [], yaw = 0, pitch = 0): void => {
    m.pushInput(me.id, { seq: ++seq, mx: 0, mz: 0, yaw, pitch, buttons, actions, viewTick: m.tick });
    m.step();
  };
  send(0, [packAct(Act.BuildPiece, 0)]);
  for (let i = 0; i < 6; i++) send(Btn.Fire);
  send(0);
  const walls = () => w.pieces.filter((p) => p && p.alive && p.kind === Kind.BWall);
  assert.equal(walls().length, 1);
  const wall = walls()[0]!;
  // Strahl durch die Wandmitte in 1,2 m Höhe (Türöffnung)
  const through = () => w.raycast(wall.x, 11.2, wall.z + 2, 0, 0, -1, 4).piece;
  assert.ok(through() >= 0, 'ganze Wand blockiert');
  send(0, [packAct(Act.Edit)], 0, -0.15);
  assert.equal(walls().length, 3, 'Tür: zwei Pfosten und Sturz');
  assert.ok(through() < 0, 'Türöffnung ist frei');
  send(0, [packAct(Act.Edit)], 0, -0.15);
  assert.equal(walls().length, 4, 'Fenster: zwei Pfosten, Brüstung, Sturz');
  send(0, [packAct(Act.Edit)], 0, -0.15);
  assert.equal(walls().length, 1, 'wieder ganze Wand');
  // Boden über sich (Decke): Loch in der Mitte
  me.body.x = 510;
  me.body.z = 510;
  send(0, [packAct(Act.BuildPiece, 1)], 0, 1.0);
  for (let i = 0; i < 6; i++) send(Btn.Fire, [], 0, 1.0);
  send(0, [], 0, 1.0);
  const floors = () => w.pieces.filter((p) => p && p.alive && p.kind === Kind.BFloor);
  assert.equal(floors().length, 1);
  const f = floors()[0]!;
  send(0, [packAct(Act.Edit)], 0, 1.0);
  assert.equal(floors().length, 4, 'Boden mit Loch: vier Streifen');
  assert.ok(w.raycast(f.x, f.y + 2, f.z, 0, -1, 0, 2.5).piece < 0, 'Loch ist offen');
});

test('Versorgungskiste fällt am Schirm, landet und enthält starke Beute', async () => {
  const { Act, packAct } = await import('../shared/src/types');
  const { Kind } = await import('../shared/src/pieces');
  const { SUPPLY_STYLE } = await import('../shared/src/match');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 5, teamSize: 1, maxPlayers: 2 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  const foe = m.addPlayer('Feind', 1, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  for (const p of [me, foe]) {
    p.body.mode = Mode.Ground;
    p.body.y = 10;
  }
  m.dropSupply();
  const crate = (): (typeof w.pieces)[number] | undefined => w.pieces.find((p) => p && p.alive && p.kind === Kind.Chest && p.style === SUPPLY_STYLE);
  let n = 0;
  while (!crate() && n++ < 2000) m.step();
  const c = crate();
  assert.ok(c, 'Kiste ist nicht gelandet');
  assert.ok(Math.abs(c.y - 10.4) < 0.1, `Kiste liegt nicht auf dem Boden (y ${c.y})`);
  me.body.x = c.x;
  me.body.z = c.z + 1.5;
  me.body.y = 10;
  const before = m.items.length;
  m.pushInput(me.id, { seq: 1, mx: 0, mz: 0, yaw: 0, pitch: 0, buttons: 0, actions: [packAct(Act.InteractPress)], viewTick: m.tick });
  m.step();
  assert.equal(c.state, 1, 'Kiste nicht geöffnet');
  const loot = m.items.slice(before);
  const weapons = loot.filter((i) => i.kind === 0 && i.item < 20);
  assert.ok(loot.length >= 7, `zu wenig Beute (${loot.length})`);
  assert.ok(weapons.length >= 2 && weapons.every((i) => i.rarity >= 2), 'Versorgung braucht zwei starke Waffen');
});

test('Wiedereinstieg: Teamkamerad holt den Riftsplitter, Ausgeschiedener kehrt per Gleiter zurück', async () => {
  const { DropKind } = await import('../shared/src/items');
  const { REBOOT_DELAY } = await import('../shared/src/match');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 7, teamSize: 2, maxPlayers: 4 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  const mate = m.addPlayer('Kumpel', 0, false, defaultCosmetics());
  const foe = m.addPlayer('Feind', 1, false, defaultCosmetics());
  m.start();
  m.phase = Phase.Play;
  for (const [p, x] of [[me, 500], [mate, 520], [foe, 700]] as const) {
    p.body.mode = Mode.Ground;
    p.body.x = x;
    p.body.z = 500;
    p.body.y = 10;
  }
  m.eliminate(me, foe.id, 2, false, 0);
  assert.equal(me.alive, false);
  const card = m.items.find((i) => i.alive && i.kind === DropKind.Card && i.item === me.id);
  assert.ok(card, 'kein Riftsplitter');
  // Gegner kann ihn nicht nehmen
  foe.body.x = card.x;
  foe.body.z = card.z;
  for (let i = 0; i < 6; i++) m.step();
  assert.ok(card.alive, 'Gegner hat den Splitter genommen');
  foe.body.x = 700;
  mate.body.x = card.x;
  mate.body.z = card.z;
  for (let i = 0; i < 6; i++) m.step();
  assert.equal(card.alive, false, 'Teamkamerad hat den Splitter nicht aufgehoben');
  assert.ok(me.rebootAt > 0);
  for (let i = 0; i < (REBOOT_DELAY + 0.5) * 30; i++) m.step();
  assert.equal(me.alive, true, 'nicht zurückgekehrt');
  assert.ok(me.body.mode === Mode.Freefall || me.body.mode === Mode.Glide, `Modus ${me.body.mode}`);
  assert.ok(Math.hypot(me.body.x - mate.body.x, me.body.z - mate.body.z) < 12);
  assert.equal(me.slots[1]!.id, 0);
});

test('Dach: liegt auf Wandhöhe über der eigenen Zelle, steigt in Blickrichtung, wird von Wänden gehalten', () => {
  const w = new World(flatTerrain(10));
  // Spieler mitten in Zelle (25|25), Blick -z (yaw 0)
  const roof = computePlacement(3, 102, 10, 102, 0, 0);
  assert.equal(roof.kind, 14);
  assert.equal(roof.x, 102);
  assert.equal(roof.z, 102);
  assert.ok(Math.abs(roof.y - roof.hy - 14) < 1e-6, `Unterkante ${roof.y - roof.hy}`);
  const wall = makeBuilt(computePlacement(0, 102, 10, 102, 0, 0), Mat.Wood, 0);
  w.add(wall);
  const r = makeBuilt(roof, Mat.Wood, 0);
  w.add(r);
  assert.deepEqual(findUnsupported(w, 100, 100), []);
  // Oberfläche: Süden (+z) niedrig, Norden (-z) hoch
  const lo = w.groundAt(102, 103.8, 0.3, 20).h,
    hi = w.groundAt(102, 100.2, 0.3, 20).h;
  assert.ok(hi > lo + 1.5, `Schräge fehlt (${lo} → ${hi})`);
  w.remove(wall.id);
  assert.deepEqual(findUnsupported(w, 100, 100), [r.id]);
});

test('Crossover-Helden: Fähigkeiten, Abklingzeit, Riftecho mit Ritual und Kampfsperre, Protokoll', async () => {
  const { HEROES, SWAP_CD } = await import('../shared/src/heroes');
  const { encodeFrame } = await import('../shared/src/protocol');
  const { Act, packAct } = await import('../shared/src/types');
  const w = new World(flatTerrain(10));
  const m = new Match(defaultConfig({ seed: 3, teamSize: 2, maxPlayers: 4 }), w, { loot: [], vehicles: [], decor: [], buildings: [], trims: [] });
  const me = m.addPlayer('Ich', 0, false, { ...defaultCosmetics(), outfit: 25 }); // König Artus
  const mate = m.addPlayer('Kumpel', 0, false, defaultCosmetics());
  const foe = m.addPlayer('Feind', 1, false, { ...defaultCosmetics(), outfit: 31 }); // Minotaurus
  assert.equal(me.hero, 2);
  assert.equal(mate.hero, 0);
  assert.equal(foe.hero, 8);
  m.start();
  // Im Luftschiff: freier Wechsel
  let seq = 1;
  const act = (p: typeof me, a: number, yaw = 0): void => m.pushInput(p.id, { seq: seq++, mx: 0, mz: 0, yaw, pitch: 0, buttons: 0, actions: [a], viewTick: 0 });
  act(me, packAct(Act.HeroSwap, 3));
  m.step();
  assert.equal(me.hero, 3, 'Wechsel im Luftschiff');
  assert.equal(me.swapCd, 0);
  m.phase = Phase.Play;
  for (const [p, x] of [[me, 500], [mate, 505], [foe, 520]] as const) {
    p.body.mode = Mode.Ground;
    p.body.x = x;
    p.body.z = 500;
    p.body.y = 10;
  }
  // Deduktion
  act(me, packAct(Act.Ability));
  m.step();
  assert.ok(me.abilT > 7 && me.abilCd > 30, 'Deduktion aktiv');
  act(me, packAct(Act.Ability));
  m.step();
  assert.ok(me.abilCd > 30, 'Abklingzeit verhindert zweite Nutzung');
  // Kampf sperrt Riftecho
  m.damage(me, 10, foe.id, 2, false, 0, foe.body.x, foe.body.z);
  act(me, packAct(Act.HeroSwap, 2));
  m.step();
  assert.equal(me.swapT, 0, 'Wechsel trotz Kampf');
  for (let i = 0; i < 6 * 30; i++) m.step();
  act(me, packAct(Act.HeroSwap, 2));
  m.step();
  assert.ok(me.swapT > 0, 'Ritual startet nicht');
  for (let i = 0; i < 2.2 * 30; i++) m.step();
  assert.equal(me.hero, 2, 'Riftecho nicht abgeschlossen');
  assert.equal(me.swapCd > SWAP_CD - 3, true);
  assert.ok(me.abilCd > 0 && me.abilCd <= HEROES[2]!.cd * 0.5);
  // Tafelrunde: Schild für Team in Reichweite
  me.abilCd = 0;
  mate.shield = 0;
  act(me, packAct(Act.Ability));
  m.step();
  assert.equal(mate.shield, 40);
  // Stieransturm rammt
  const hp0 = me.hp + me.shield;
  foe.body.x = 515;
  const { wishDir } = await import('../shared/src/movement');
  const yaw = Math.atan2(-(me.body.x - foe.body.x), -(me.body.z - foe.body.z));
  assert.ok(wishDir(yaw, 0, 1)[0] < -0.9, 'Blickrichtung');
  act(foe, packAct(Act.Ability), yaw);
  for (let i = 0; i < 40; i++) m.step();
  assert.ok(me.hp + me.shield < hp0, 'Minotaurus hat nicht gerammt');
  // Protokoll trägt Held und Abklingzeit
  const f = decodeFrame(encodeFrame(m, { viewer: me, focus: me, ack: 0 }))!;
  assert.equal(f.self!.hero, 2);
  assert.ok(Math.abs(f.self!.abilCd - me.abilCd) < 0.11);
  assert.equal(f.players.find((p) => p.id === foe.id)!.hero, 8);
});
