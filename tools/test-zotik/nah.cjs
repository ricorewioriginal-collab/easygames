// Nahaufnahme im Handyprofil (Hochformat): node tools/test-zotik/nah.cjs <name> <welt> <camX,camY,camZ> <lookX,lookY,lookZ> [vorher|nachher]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro, shot } = require('./lib.cjs'); const [name, W, cp, lp] = [process.argv[2], +process.argv[3], process.argv[4].split(',').map(Number), process.argv[5].split(',').map(Number)];
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices['Pixel 7']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 99; }, W);
  await p.evaluate(async () => { await __zotik.kitReady(); __zotik.LI.rescan(); __zotik.step(1 / 30, 4); }); await p.waitForTimeout(1500);
  await p.evaluate(([c, l]) => { window.__camHook = cam => { cam.position.set(...c); }; window.__camLook = l; __zotik.step(1 / 60, 3); }, [cp, lp]); await p.waitForTimeout(800); await shot(p, 'nah-' + name); await b.close(); })();
