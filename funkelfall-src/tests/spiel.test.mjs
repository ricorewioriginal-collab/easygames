// node --test tests/spiel.test.mjs   (Testspieler, Spielstand, Mehrspieler)
import test from 'node:test'; import assert from 'node:assert';
import { play } from './bot.mjs'; import { LEVELS, level } from '../src/data/levels.js'; import { World } from '../src/core/world.js';
for (const fps of [60, 30]) for (const l of LEVELS) test(`${l.id} mit ${fps} Bildern`, () => { const r = play(l.i, 'kiko', { fps }); assert.ok(r.ok, JSON.stringify(r)); });
test('vier Figuren halten jedes Level 20 s mit wilden Eingaben aus', () => {
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const l of LEVELS) { const w = new World(level(l.i), ['kiko', 'mira', 'boro', 'lumi'], {}); let inp = []; for (let k = 0; k < 1200; k++) { if (k % 12 === 0) inp = w.players.map(() => ({ x: R() * 2 - 1, z: R() * 2 - 1, jump: R() < .4, act: R() < .3, dash: R() < .2 })); w.step(1 / 60, inp); w.ev.length = 0; if (w.over) w.retry(); } for (const p of w.players) assert.ok([p.x, p.y, p.z, p.hearts].every(Number.isFinite), l.id); }
});
test('Gegner warten auf den ersten Schritt', () => { for (const l of LEVELS) { const w = new World(level(l.i), ['kiko', 'mira'], {}); for (let k = 0; k < 480; k++) w.step(1 / 60, [{ x: 0, z: 0 }, { x: 0, z: 0 }]); for (const p of w.players) assert.equal(p.hearts, 3, l.id); } });
