// Kampf lesbar (Hochformat): 3 Gegnerarten (Stürmer, Brocken, Schütze), Lock-on, Bildfolge.  node tools/test-zotik/kampflesbar.cjs [welt] [vorher|nachher]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro, shot } = require('./lib.cjs'); const W = +(process.argv[2] || 2), tag = process.argv[3] || 'nachher';
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices['Pixel 7']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 999; }, W);
  await p.evaluate(() => __zotik.kitReady()); await p.waitForTimeout(1200);
  await p.evaluate(() => { const Z = __zotik, f = Z.pl.face, mk = (k, a, d) => { const e = Z.spawnEnemy(k, Z.pl.x + Math.sin(f + a) * d, Z.pl.z + Math.cos(f + a) * d); e.aggro = 99; e.st = 'chase'; return e };
    mk('wolf', -.5, 5); mk('skw', .45, 5.5); mk('rift', .05, 8.5); Z.pl.iframes = 999 });
  await p.keyboard.press('KeyQ'); await p.waitForTimeout(300);
  for (let i = 0; i < 10; i++) { await p.waitForTimeout(550); await shot(p, `kl-${tag}-${i}`); }
  console.log(p.errs.join('|') || 'ok'); await b.close(); })();
