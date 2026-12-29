// Aussichtspunkte: in jedem Gebiet vorhanden, Stempel nur einmal, Belohnungen bei 4/8/12/16
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLayout } from '../src/logic/layout.js';
import { newSave } from '../src/logic/save.js';
import { stamp, vistaCount, VISTA_TEXT } from '../src/logic/vista.js';
import { LOOKS } from '../src/engine/look.js';
test('jedes Gebiet hat einen Aussichtspunkt', () => { for (let r = 0; r < 16; r++) assert.ok(buildLayout(r).vista, 'Gebiet ' + r); assert.equal(VISTA_TEXT.length, 16); });
test('Stempel und Belohnungen gibt es nur einmal', () => {
  const s = newSave({ name: 'T' }), c0 = s.coins; const a = stamp(s, 0); assert.ok(a.first && s.coins === c0 + a.coins);
  assert.equal(stamp(s, 0).first, false); assert.equal(s.coins, c0 + a.coins);
  let n = 0; for (let r = 1; r < 16; r++) n += stamp(s, r).rewards.length; assert.equal(n, 4); assert.equal(vistaCount(s), 16); assert.equal(s.bag.meisterball, 1); assert.equal(stamp(s, 16).first, false);
});
test('jedes Gebiet hat einen einmaligen Look', () => { for (const k of ['id', 'horizon', 'grass']) assert.ok(new Set(LOOKS.map(l => l[k])).size >= (k === 'grass' ? 13 : 17), k); assert.equal(new Set(LOOKS.map(l => JSON.stringify(l.decor))).size, 17); });
