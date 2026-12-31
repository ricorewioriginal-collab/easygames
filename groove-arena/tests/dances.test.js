// Groove Arena – Kult-Tänze in Node: node groove-arena/tests/dances.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), dir = __dirname + '/../js/'; global.window = global;
for (const [f, x] of [['core.js', ';globalThis.GACore=GACore'], ['dances.js', '']]) vm.runInThisContext('var module;' + fs.readFileSync(dir + f, 'utf8') + x);
const C = GACore, N = GADances; assert.equal(new Set(N.LIST.map(d => d.id)).size, N.LIST.length);
for (const d of N.LIST.concat(N.OWN)) {
  assert(C.STYLES[d.style], d.id); if (d.re) assert.equal((N.find(d.title, d.artist) || {}).id, d.id, d.id + ' wird nicht gefunden');
  for (const n of Object.keys(d.m)) assert(d.c.concat(d.v).some(x => x.replace('~', '') === n), d.id + ': ' + n + ' unbenutzt');
  for (const k of ['c', 'v']) { const ms = N.moves(d, k); let t = 0; for (const m of ms) { assert(t % 8 + m.b <= 8, d.id + ' ' + m.n); m.keys.forEach(([u], i) => assert(u < m.b && (!i || u > m.keys[i - 1][0]), d.id + ' ' + m.n)); t += m.b; } assert.equal(t % 8, 0, d.id + ' ' + k + ' ' + t); }
  const ch = C.choreograph({ id: 'x', dur: 200, bpm: 120, beat0: 0, style: d.style, dance: d.id }), hit = ch.list.filter(x => x.mv.hit).length; assert.equal(ch.dance, d.id); assert(hit > ch.list.length * .7, d.id + ' ' + hit + '/' + ch.list.length); assert(ch.golds >= 3);
  let e = 0; ch.list.forEach(x => { assert.equal(x.b0, e); e += x.mv.b; }); for (let t = 0; t < 200; t += .37) for (const p of Object.values(C.joints(C.at(ch, t).pose))) assert(p.every(isFinite), d.id);
}
for (const d of N.LIST) { const v = N.VIDEOS[d.id]; assert(v && v.length >= 2, d.id + ': Tanzvideo-Tipps fehlen'); v.forEach(([id, n]) => assert(/^[\w-]{11}$/.test(id) && n, d.id + ' ' + id)); } { const ids = Object.values(N.VIDEOS).flat().map(v => v[0]); assert.equal(new Set(ids).size, ids.length); assert.equal(Object.keys(N.VIDEOS).length, N.LIST.length); }
const no = (t, a) => assert.equal(N.find(t, a), null, t + ' ' + a); no('Babydoll', 'Dominic Fike'); no('Saturday Night', 'Elton John'); no('Thriller', 'Fall Out Boy'); no('Neonherz', 'Groove Originale'); no('Shape of You', 'Ed Sheeran'); no('Moscow Mule', 'Bad Bunny');
assert.equal(N.find('Macarena (Bayside Boys Mix)', 'Los Del Rio').id, 'macarena'); assert.equal(N.find('Aserejé', 'Las Ketchup').id, 'ketchup'); assert.equal(N.find('YMCA', 'Village People').id, 'ymca'); assert.equal(N.find('Gangnam Style (강남스타일)', 'PSY').id, 'gangnam');
const a = C.choreograph({ id: 'y', dur: 200, bpm: 120, beat0: 0, style: 'pop' }); assert.equal(a.dance, ''); console.log(N.LIST.length + ' Kult-Tänze, ' + N.OWN.length + ' Tänze zu eigenen Songs: alles ok');
