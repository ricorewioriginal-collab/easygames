/* Heldentrupp und Dauerfortschritt: Aschepfad, Taverne, Turm, Wettstreit, Bund, Ereignisse, Viertel, Spielstand-Umzug */
const test = require('node:test'), assert = require('node:assert/strict');
const PW = require('./load.js'); const M = PW.Meta, Q = PW.Squad;
let now = Date.UTC(2027, 0, 4, 10); M.now = () => now;
const game = seed => { const S = PW.Game.newGame({ seed: seed || 'meta' }); M.state(S); return S; };
const strong = (S, lv, star) => { PW.HEROES.slice(0, 6).forEach(h => PW.Heroes.unlock(S, h.id)); Object.values(S.heroes).forEach(h => { h.lv = lv; h.star = star; }); S.meta.form = Q.autoForm(S); };

test('Startpaar gewinnt die ersten Etappen, spätere erst mit stärkeren Helden', () => {
  const S = game(); for (let i = 0; i < 3; i++) { const b = M.fight(S, 'pfad', i); Q.run(b); assert.ok(b.done.win, 'Etappe ' + i); const r = M.finish(S, b, i); assert.ok(r.loot.length); assert.equal(S.meta.path, i + 1); }
  let b = M.fight(S, 'pfad', 60); Q.run(b); assert.equal(b.done.win, false); strong(S, 60, 5); S.meta.lamp.lv = 30; b = M.fight(S, 'pfad', 60); Q.run(b); assert.ok(b.done.win);
});
test('Alle 96 Etappen und 60 Turmglocken sind mit ausgebautem Trupp schaffbar', () => {
  const S = game(); PW.HEROES.forEach(h => PW.Heroes.unlock(S, h.id)); Object.values(S.heroes).forEach(h => { h.lv = 60; h.star = 5; h.tal = { kraft: 5, zaeh: 5, fuehrung: 5 }; }); S.meta.lamp.lv = 40; S.meta.form = Q.autoForm(S); const no = [];
  const play = b => { let g = 0; while (!b.done && g++ < 4000) { Object.keys(Q.ARTS).forEach(k => Q.art(b, k)); Q.step(b, 0.05); b.fx.length = b.num.length = 0; } return b.done && b.done.win; };
  for (let i = 0; i < 96; i++) if (!play(M.fight(S, 'pfad', i))) no.push('p' + i); for (let f = 1; f <= 60; f++) if (!play(M.fight(S, 'turm', f))) no.push('t' + f); assert.deepEqual(no, []);
});
test('Kämpfe sind mit gleichem Startwert wiederholbar', () => { const S = game(), a = M.fight(S, 'pfad', 2), b = M.fight(S, 'pfad', 2); Q.run(a); Q.run(b); assert.equal(a.t, b.t); assert.equal(a.dmg, b.dmg); });
test('Taverne: spätestens der 20. Brief bringt einen Helden, Chancen ergeben 100 %', () => {
  assert.equal(M.ODDS.reduce((s, o) => s + o.p, 0), 100); const S = game('tav'); S.meta.briefe = 60; for (let r = 0; r < 3; r++) { let got = 0; for (let i = 0; i < 20; i++) if (M.pull(S, 1)[0].k === 'held') got++; assert.ok(got >= 1); } assert.equal(S.meta.briefe, 0); assert.equal(M.pull(S, 1), null); assert.ok(M.pull(S, 1, true)); assert.equal(M.pull(S, 1, true), null);
});
test('Ruhelohn wächst mit der Zeit und ist gedeckelt', () => { const S = game(); S.meta.path = 10; S.meta.idleAt = now; now += 3600e3; assert.equal(M.idleSecs(S), 3600); const b0 = S.meta.buch; assert.ok(M.idleClaim(S).length); assert.ok(S.meta.buch > b0); now += 1e9; assert.equal(M.idleSecs(S), M.IDLE_MAX); });
test('Bücher und Siegel: Stufen bis zur Kappe, Sterne 3 bis 5 brauchen Siegel', () => {
  const S = game(); S.meta.buch = 1e6; assert.equal(M.train(S, 'veit', 50), 9); assert.equal(S.heroes.veit.lv, 10); const h = S.heroes.veit; h.star = 2; h.lv = 30; const b = PW.City.create(S, 'heldengilde', 20, 20, 0, 8, 'ok'); PW.Game.refresh(S); PW.RES.forEach(k => { S.res[k] = 1e5; }); assert.match(PW.Heroes.promote(S, 'veit').why, /Siegel/); S.meta.seals.veit = 25; assert.ok(PW.Heroes.promote(S, 'veit').ok); assert.equal(S.meta.seals.veit, 5); assert.equal(h.star, 3);
});
test('Wettstreit, Tagesunhold und Bund: Ränge, Versuche, Belohnung, Tageswechsel', () => {
  const S = game(); strong(S, 30, 2); const r = M.rivals(S); assert.ok(r.length >= 2 && r.every(x => x.rank < 60 && x.team.length === 4)); let b = M.fight(S, 'liga', r[r.length - 1].rank); Q.run(b); M.finish(S, b, r[r.length - 1].rank); if (b.done.win) assert.equal(S.meta.ladder.rank, r[r.length - 1].rank);
  b = M.fight(S, 'unhold', 0); Q.run(b); assert.ok(b.dmg > 0); M.finish(S, b, 0); assert.equal(S.meta.boss.tries, 1); assert.ok(M.bundJoin(S, 'esse')); assert.equal(M.bundHelp(S), 0); PW.City.place(S, 'haus', 9, 3, 0); assert.ok(M.bundHelp(S) > 0); S.res.coin = 1000; assert.ok(M.bundDonate(S, 'coin')); b = M.fight(S, 'bund', 0); Q.run(b); M.finish(S, b, 0); assert.ok(S.meta.bund.dmg > 0); assert.equal(M.bundBoss(S).tries, 1);
  now += 864e5; M.state(S); assert.equal(S.meta.boss.tries, 0); assert.equal(S.meta.bund.help, 0);
});
test('Kalender, Tageswerk, Wochenereignis und Wachbuch geben jede Belohnung nur einmal', () => {
  const S = game(); assert.ok(M.loginClaim(S)); assert.equal(M.loginClaim(S), null); assert.equal(M.chestClaim(S, 0), null); PW.stat(S, 'cured', 5); assert.ok(M.chestClaim(S, 0)); assert.equal(M.chestClaim(S, 0), null); Object.keys(M.eventDef().pts).forEach(k => PW.stat(S, k, 50)); assert.ok(M.eventClaim(S, 0)); assert.equal(M.eventClaim(S, 0), null); assert.equal(M.bookClaim(S), null); PW.stat(S, 'wardCured', 1); S.meta.path = 3; PW.City.get(S, S.city.b.find(b => b.t === 'hq').id).lv = 2; assert.ok(M.bookClaim(S)); assert.equal(S.meta.book.ch, 1);
});
test('Überwucherte Viertel sperren den Bau bis zur Freilegung', () => { const S = game(); M.landInit(S); assert.equal(Object.keys(S.land).length, 4, 'kein Viertel überdeckt Startgebäude'); assert.equal(PW.City.canPlace(S, 'haus', 22, 4, 0).ok, false); PW.RES.forEach(k => { S.res[k] = 5000; }); assert.match(M.landWhy(S, 'no'), /Ratshaus/); S.city.b.find(b => b.t === 'hq').lv = 2; assert.ok(M.landOpen(S, 'no')); assert.ok(PW.City.canPlace(S, 'haus', 22, 4, 0).ok); });
test('Alter Spielstand (Schema 3) lädt, Heldenfortschritt wird ergänzt, alle Felder bleiben frei bebaubar', () => { const S = PW.Game.newGame({ seed: 'alt' }), o = JSON.parse(PW.Save.serialize(S)); o.v = 3; delete o.meta; const N = PW.Save.migrate(o); assert.equal(N.v, 4); PW.Game.refresh(N); M.state(N); assert.equal(N.meta.path, 0); assert.equal(N.land, undefined); PW.Game.tick(N, 0.5); });
test('Neue Gegner und Fähigkeiten: jeder Held kann seine Fähigkeit im Trupp einsetzen', () => { const S = game(); PW.HEROES.forEach(h => { PW.Heroes.unlock(S, h.id); const b = Q.make(S, { kind: 'pfad', terr: 'ebene', seed: 1, waves: [['aschling', 'nebelwirker', 'kraehe']], pw: 5, form: [h.id], auto: false }); b.u[0].en = 100; assert.ok(Q.cast(b, b.u[0]), h.id); assert.ok(PW.OATHS[h.oath], h.id); }); });
