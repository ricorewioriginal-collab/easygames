// Bildfolge für die Spielgefühl-Analyse (Hochformat): ein Kampf gegen 3 Gegner und ein Weg durch eine Welt.  node tools/test-zotik/bildfolge.cjs [welt]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro, shot } = require('./lib.cjs'); const W = +(process.argv[2] || 2);
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices['Pixel 7']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 0; }, W);
  await p.evaluate(() => __zotik.kitReady()); await p.waitForTimeout(1500);
  // Weg: laufen nach vorn, Bild alle ~1,2 s
  for (let i = 0; i < 6; i++) { await p.evaluate(() => { const Z = __zotik; Z.keys && (Z.keys.KeyW = true); }); await p.keyboard.down('KeyW'); await p.waitForTimeout(1100); await shot(p, `bf-weg-${i}`); }
  await p.keyboard.up('KeyW');
  // Kampf: 3 Gegner, automatische Hiebe auf den nächsten
  await p.evaluate(() => { const Z = __zotik; const f = Z.pl.face; for (let k = 0; k < 3; k++) window['__e' + k] = Z.spawnEnemy('rift', Z.pl.x + Math.sin(f + (k - 1) * .9) * (4 + k), Z.pl.z + Math.cos(f + (k - 1) * .9) * (4 + k)); });
  for (let i = 0; i < 12; i++) {
    await p.evaluate(() => { const Z = __zotik; let best = null, bd = 1e9; for (const e of Z.E) { if (e.dead) continue; const d = Math.hypot(e.x - Z.pl.x, e.z - Z.pl.z); if (d < bd) { bd = d; best = e } } if (best) { Z.pl.face = Math.atan2(best.x - Z.pl.x, best.z - Z.pl.z); if (bd < 3.2 && Z.pl.atk < 0) Z.startAttack(); else if (bd >= 3.2) { Z.pl.x += Math.sin(Z.pl.face) * .6; Z.pl.z += Math.cos(Z.pl.face) * .6 } } Z.pl.iframes = 99 });
    await p.waitForTimeout(450); await shot(p, `bf-kampf-${i}`);
  }
  console.log(p.errs.join('|') || 'ok'); await b.close(); })();
