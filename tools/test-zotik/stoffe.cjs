// Materialeinstufung (Wasser/Metall/Glas/Stein) in einer Welt zählen.  node tools/test-zotik/stoffe.cjs [welt]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro, ok } = require('./lib.cjs'); const W = +(process.argv[2] || 3);
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices['Pixel 7 landscape']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); Z.LI.rescan(); Z.step(1 / 30, 30); }, W);
  const n = await p.evaluate(() => ({ ...__zotik.LI.stoffe })); console.log('Welt', W, JSON.stringify(n)); await b.close(); })();
