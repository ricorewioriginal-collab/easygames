// Tod, Rückkehr und Wiederbeleben: Die Figur darf danach nicht von selbst weiterlaufen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Match } from '../shared/src/match';
import { MatchRoom, type RoomClient } from '../shared/src/room';
import { World } from '../shared/src/world';
import { Btn, Mode, defaultConfig, defaultCosmetics } from '../shared/src/types';
import { flatTerrain } from './helpers';

const EMPTY = { loot: [], vehicles: [], decor: [], buildings: [], trims: [] };

test('Rückkehr nach dem Aus: alte Laufeingabe wird nicht wiederholt', () => {
  const m = new Match(defaultConfig({ seed: 1, teamSize: 1, maxPlayers: 2, mode: 'live' }), new World(flatTerrain(10)), EMPTY);
  const me = m.addPlayer('Ich', 0, false, defaultCosmetics());
  m.addPlayer('B', 1, false, defaultCosmetics());
  m.start();
  let seq = 0;
  const run = { mx: 0, mz: 1, yaw: 0, pitch: 0, buttons: Btn.Sprint | Btn.Fire, actions: [], viewTick: 0 };
  for (let i = 0; i < 30 * 25; i++) {
    m.pushInput(me.id, { ...run, seq: ++seq });
    m.step();
  }
  assert.equal(me.body.mode, Mode.Ground);
  m.eliminate(me, -1, -1, false, 0);
  // Keine Eingaben mehr (z. B. Netz hakt): nach der Rückkehr darf nichts von vorher weiterlaufen
  for (let i = 0; i < 30 * 30 && !(me.alive && me.body.mode === Mode.Ground); i++) m.step();
  assert.equal(me.body.mode, Mode.Ground);
  for (let i = 0; i < 30; i++) m.step();
  const x = me.body.x,
    z = me.body.z;
  for (let i = 0; i < 60; i++) m.step();
  assert.ok(Math.hypot(me.body.x - x, me.body.z - z) < 0.01, 'Figur läuft nach der Rückkehr von selbst');
  assert.equal(me.firing, false);
});

test('Wiederverbindung im Aus: die KI gibt die Figur wieder ab', () => {
  const room = new MatchRoom('t', defaultConfig({ seed: 4, maxPlayers: 4, fillBots: true, mode: 'live' }), [{ key: 'me', name: 'Ich', cos: defaultCosmetics(), party: 'me' }], 1);
  const mk = (): RoomClient => ({ send: () => undefined, playerId: 0, spectate: 0, connected: true, rate: 0, rateT: 0 });
  assert.ok(room.attach('me', mk(), false));
  const me = room.playerFor('me')!;
  for (let i = 0; i < 60; i++) room.step();
  room.detach(me.id); // Verbindung weg: KI spielt weiter
  assert.equal(me.bot, true);
  room.match.eliminate(me, -1, -1, false, 0);
  assert.ok(room.attach('me', mk(), false)); // im Aus zurück
  assert.equal(me.bot, false, 'nach der Rückkehr steuert weiter die KI');
  for (let i = 0; i < 30 * 30 && !(me.alive && me.body.mode === Mode.Ground); i++) room.step();
  assert.equal(me.body.mode, Mode.Ground);
  for (let i = 0; i < 30; i++) room.step();
  const x = me.body.x,
    z = me.body.z;
  for (let i = 0; i < 90; i++) room.step();
  assert.ok(Math.hypot(me.body.x - x, me.body.z - z) < 0.01, 'Figur bewegt sich ohne Eingabe');
});

test('Riftanomalien: Ereignis geht über das Netz, Schildwelle und Heilnebel wirken', async () => {
  const { ANOMALIES } = await import('../shared/src/match');
  const { decodeFrame, encodeFrame } = await import('../shared/src/protocol');
  const m = new Match(defaultConfig({ seed: 2, teamSize: 1, maxPlayers: 2 }), new World(flatTerrain(10)), EMPTY);
  const a = m.addPlayer('A', 0, false, defaultCosmetics());
  m.addPlayer('B', 1, false, defaultCosmetics());
  m.start();
  a.body.mode = Mode.Ground;
  a.alive = true;
  m.events = [];
  m.anomaly(ANOMALIES.findIndex((x) => x.id === 'shield'));
  assert.equal(a.shield, 50);
  const f = decodeFrame(encodeFrame(m, { viewer: a, focus: a, ack: 0, events: m.events }))!;
  assert.ok(f.events.some((e) => e.t === 'anomaly'), 'Ereignis kommt nicht an');
  a.hp = 40;
  m.anomaly(ANOMALIES.findIndex((x) => x.id === 'heal'));
  (m as unknown as { phase: number }).phase = 1; // Phase.Play
  for (let i = 0; i < 90; i++) m.step();
  assert.ok(a.hp > 45, 'Heilnebel heilt nicht');
});
