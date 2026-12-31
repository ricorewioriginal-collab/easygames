// Bildfolge: Ausholen, Treffer, Hochschleudern, Wandaufprall, Boss-Auftritt (/tmp/zotik-test/wf-*.jpg)
const { chromium, ARGS, open, intro, shot } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: { viewport: { width: 960, height: 540 } } });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); Z.step(1 / 30, 5); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 99; window.__e = Z.spawnEnemy('rift', Z.pl.x + Math.sin(Z.pl.face) * 2.6, Z.pl.z + Math.cos(Z.pl.face) * 2.6); Z.step(1 / 60, 20); });
  const frz = async (n) => { await p.evaluate(() => { __zotik.noRender = false; }); await shot(p, n); await p.evaluate(() => { __zotik.noRender = true; }); };
  const fr = (ms) => p.evaluate(ms => { const Z = __zotik; Z.step(1 / 60, ms); }, ms);
  await p.evaluate(() => { const Z = __zotik, e = window.__e; Z.pl.face = Math.atan2(e.x - Z.pl.x, e.z - Z.pl.z); Z.startAttack(); }); await fr(4); await frz('wf-1-ausholen');
  await fr(6); await p.evaluate(() => { const Z = __zotik, e = window.__e; Z.hurtE(e, 5, Math.sin(Z.pl.face), Math.cos(Z.pl.face), true); }); await fr(2); await frz('wf-2-treffer');
  await p.evaluate(() => { const Z = __zotik, e = window.__e; Z.launchE(e, 8.5); }); await fr(25); await frz('wf-3-hochschleudern');
  await fr(200); await p.evaluate(() => { const Z = __zotik, e = window.__e; e.kx = Math.sin(Z.pl.face) * 9; e.kz = Math.cos(Z.pl.face) * 9; Z.pl.face += 0; }); await fr(5); await frz('wf-4-aufprall');
  await p.evaluate(() => { const Z = __zotik; for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } const e = Z.spawnEnemy('x2', Z.pl.x + Math.sin(Z.pl.face) * 9, Z.pl.z + Math.cos(Z.pl.face) * 9); e.awake = false; Z.kino(60); }); await fr(30); await frz('wf-5-boss');
  console.log(p.errs.join('|') || 'ok'); await b.close(); })();
