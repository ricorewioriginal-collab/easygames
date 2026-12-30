'use strict';
const test = require('node:test'), assert = require('node:assert'), PW = require('./load.js'), H = PW.Hueter;
const neu = () => { const S = PW.Game.newGame({ seed: 'h1', mode: 'free' }); PW.Meta.state(S); PW.Meta.landInit(S); PW.Game.refresh(S); return S; };
test('Tragen und Abliefern erhöht den Vorrat', () => { const S = neu(), f = H.state(S), w = S.res.wood; assert.equal(H.nimm(f, 'wood', 99), H.trageN(1)); assert.equal(H.nimm(f, 'stone', 1), 0); H.bringe(S); assert.ok(S.res.wood >= Math.min(w + 15 * H.WERT.wood, S._caps.wood) - 1); assert.equal(H.lastN(f), 0); });
test('Bitten: holen, erfüllen, Lohn', () => { const S = neu(), f = H.state(S), q = H.bitte(S); PW.RES.forEach(k => { S.res[k] = 400; }); const c = S.res.coin; assert.ok(H.holeFuer(S)); assert.ok(H.erfuelle(S, q.id)); assert.ok(S.res.coin > c); assert.equal(f.bitten.length, 0); });
test('Pflegen verbraucht Arznei und heilt', () => { const S = neu(); S.pop.t = 2; S.res.med = 5; const r = S.pop.rec; assert.ok(H.pflege(S, 0)); assert.ok(!H.pflege(S, 0)); assert.equal(S.pop.rec, r + 1); });
test('Alle Gebiete haben Nester, Fundorte und einen freien Start', () => { H.GEB.forEach((g, i) => { const k = H.karte(i); assert.equal(k.nodes.filter(n => n.art === 'nest').length, g.nest, g.name); assert.ok(k.nodes.length > 30, g.name); assert.ok(k.nodes.every(n => Math.hypot(n.x - k.start.x, n.z - k.start.z) > 4)); }); });
test('Streifzug: Nester ausbrennen ruft Koloss, Sieg befreit das Gebiet', () => {
  const S = neu(), f = H.state(S); f.a.klinge = 10; f.a.mantel = 10; f.hp = 9999; const w = H.betrete(S, 0); assert.ok(w); const p = { x: 0, z: 0, yaw: 0 };
  for (let t = 0; t < 9000 && !w.frei; t++) { f.hp = 9999; f.oel = 100; const z = w.k.nodes.find(n => n.art === 'nest' && n.n) || w.foes.find(e => e.art === 'koloss'); if (z) { p.x = z.x; p.z = z.z - 1; p.yaw = 0; } if (t % 10 === 0) H.schlag(S, w, p); H.schritt(S, .05, p); }
  assert.ok(w.frei); assert.ok(f.geb.hain.frei); assert.equal(H.gebWhy(S, 1), null);
});
test('Schwärme bleiben zahlengültig und verletzen den Hüter', () => { const S = neu(), f = H.state(S), w = H.betrete(S, 0), p = { x: 0, z: 0, yaw: 0 }; for (let i = 0; i < 60; i++) H.brut(S, w, 0, 0, 'kriecher').wach = 1; const h = f.hp; for (let t = 0; t < 100; t++) H.schritt(S, .05, p); assert.ok(f.hp < h); assert.ok(w.foes.every(e => isFinite(e.x + e.z + e.yaw))); });
test('Kälte und Dunkelheit zehren draußen, Feuer stärkt', () => { const S = neu(), f = H.state(S); for (let i = 0; i < 600; i++) H.leib(S, 1, { wild: 1 }); assert.ok(f.warm === 0 && f.hp < 0); H.falle(S); assert.ok(f.hp > 0); for (let i = 0; i < 30; i++) H.leib(S, 1, { feuer: 1 }); assert.equal(f.warm, 100); });
test('Speichern enthält den Hüter, alte Stände bekommen ihn', () => { const S = neu(); H.state(S).a.klinge = 3; const o = PW.Save.importText(PW.Save.exportText(S)); assert.equal(H.state(o).a.klinge, 3); delete o.fuss; assert.equal(H.state(o).a.klinge, 1); });
