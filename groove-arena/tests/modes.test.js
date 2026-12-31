// Groove Arena – Kern der Modi und eigenen Songs in Node: node groove-arena/tests/modes.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), dir = __dirname + '/../js/'; global.window = global;
const M = require('../js/modes.js'); vm.runInThisContext(fs.readFileSync(dir + 'core.js', 'utf8') + ';globalThis.GACore=GACore'); vm.runInThisContext(fs.readFileSync(dir + 'tracks.js', 'utf8'));
assert.equal(GATracks.LIST.length, 12); assert.equal(new Set(GATracks.LIST.map(t => t.style)).size, Object.keys(GACore.STYLES).length, 'jeder Stil hat einen eigenen Song');
for (const t of GATracks.LIST) {
  const mk = () => GACore.choreograph({ id: 'own:' + t.id, dur: t.len + .02, bpm: t.bpm, beat0: 0, style: t.style, sections: t.sections }), ch = mk(), clip = M.clipOf(t);
  assert.equal(ch.nPh, 24); assert.equal(ch.lab.filter(x => x === 'chorus').length, 12); assert.equal(GATracks.compose(t).length * 4, GATracks.BEATS); assert(fs.existsSync(__dirname + '/../' + t.cover), t.cover);
  const a = M.apply(GACore, mk(), 'stopp', clip), b = M.apply(GACore, mk(), 'stopp', clip); assert.deepEqual(a.stops, b.stops); assert(a.stops.length >= 2, t.id + ' Stopps'); assert.equal(a.hits.filter(h => h.stop).length, a.stops.length); assert(a.hits.every((h, i) => !i || h.t >= a.hits[i - 1].t));
  const g = mk(), n = M.apply(GACore, g, 'klassisch').hits.filter(h => h.gold).length, g1 = M.apply(GACore, g, 'gold').hits.filter(h => h.gold).length, g2 = M.apply(GACore, g, 'gold').hits.filter(h => h.gold).length; assert(g1 > n * 2); assert.equal(g1, g2, 'Goldrausch wird nur einmal angewendet');
}
assert.equal(GATracks.faster(GATracks.LIST[0], 1.15).bpm, 140); assert.equal(M.stillPhone([0, .1, 0]), 1); assert(M.stillPhone([6, 7]) === 0); assert(M.stillCam(0) === 1 && M.stillCam(1) === 0);
const pr = M.partyRounds(GATracks.LIST, 8); assert.equal(pr.length, 8); assert.equal(pr[7].rule, 'gold'); assert.equal(new Set(pr.map(r => r.track)).size, 8);
for (const m of [5, 10, 20, 30]) { const w = M.workout(GATracks.LIST, m), s = w.reduce((x, r) => x + GATracks.byId(r.track).dur + 5, 0) / 60; assert(Math.abs(s - m) < 1.8, m + ' min → ' + s); }
assert.equal(M.level(0).l, 1); assert.equal(M.level(200).l, 2); assert(M.level(1e7).l === 99); assert(Math.abs(M.kcal(600, 70, .7) - 83.3) < .1); console.log('Modi und eigene Songs: alles ok');
