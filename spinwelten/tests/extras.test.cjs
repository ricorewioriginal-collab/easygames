// Tagesrad und Treffsicher-Bonus (js/game/extras.js)
'use strict';
const test = require('node:test'), assert = require('node:assert');
const load = require('./load.cjs');
test('Tagesrad: einmal pro Tag, Preis wird gebucht, Gewichte = 100', () => {
  const SW = load();
  assert.strictEqual(SW.WHEEL.reduce((a, b) => a + b.w, 0), 100);
  const g = SW.newGame(null); g.s.tutorial.done = true; g.tick();
  const c0 = g.s.coins, e0 = g.s.energy;
  const r = g.dailyWheel(); assert.ok(r && r.daily, 'Tagesbonus mit abgeholt');
  assert.ok(g.s.daily.bonus && g.s.daily.wheel);
  assert.ok(g.s.coins >= c0 && g.s.energy >= e0);
  assert.strictEqual(g.dailyWheel(), null, 'zweites Drehen am selben Tag geht nicht');
  const seen = new Set(); for (let i = 0; i < 400; i++) { const h = SW.newGame(null); h.tick(); seen.add(h.dailyWheel().idx); }
  assert.strictEqual(seen.size, SW.WHEEL.length, 'alle Felder kommen vor');
});
test('Treffsicher: Bonus nur einmal nach einem Treffer', () => {
  const SW = load();
  const g = SW.newGame(null); g.tick();
  g._aim = { coins: 1000 }; const c0 = g.s.coins;
  assert.strictEqual(g.aimBonus(), 200); assert.strictEqual(g.s.coins, c0 + 200);
  assert.strictEqual(g.aimBonus(), 0, 'kein zweites Mal');
});
