// Hiebvarianten im Hochformat: je Hieb ein Bild beim Treffer. node tools/test-zotik/hiebvarianten.cjs [welt]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro } = require('./lib.cjs'); const fs = require('fs'), W = +(process.argv[2] || 2);
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices['Pixel 7']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false } }, W);
  await p.evaluate(() => __zotik.kitReady()); await p.waitForTimeout(1500);
  await p.evaluate(() => { const Z = __zotik, pl = Z.pl; window.__camHook = c => { const a = pl.face + 1.2; c.position.set(pl.x + Math.sin(a) * 4.2, pl.y + 1.6, pl.z + Math.cos(a) * 4.2) }; window.__camLook = null; Z.S().hp = 99999 });
  fs.mkdirSync('/tmp/hv', { recursive: true }); let n = 0;
  const snap = async (name) => { await p.evaluate(() => { const Z = __zotik; window.__camLook = [Z.pl.x, Z.pl.y + 1, Z.pl.z]; Z.renderer.render(Z.scene, Z.camera) }); await p.screenshot({ path: `/tmp/hv/${String(n++).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 82 }) };
  const hit = async (name, air) => { await p.evaluate(() => { __zotik.pl.comboT = .5 }); await p.evaluate(() => { const Z = __zotik; Z.startAttack(); Z.step(1 / 60, 11) }); await snap(name); await p.evaluate(() => __zotik.step(1 / 60, 40)) };
  for (let r = 0; r < 2; r++) { await p.evaluate(() => { const pl = __zotik.pl; pl.comboT = 0; pl.atk = -1; pl.vg = 0 }); await p.evaluate(() => { const pl = __zotik.pl; pl.combo = 2 }); for (let i = 0; i < 3; i++) await hit(`boden${r}-hieb${i + 1}`); await p.evaluate(() => __zotik.step(1 / 60, 90)) }
  await p.evaluate(() => { const pl = __zotik.pl; pl.comboT = 0; pl.combo = 2; pl.atk = -1; pl.air = true; pl.vy = 6; pl.y += 1.2 });
  for (let i = 0; i < 3; i++) { await p.evaluate(() => { const pl = __zotik.pl; pl.ah = 0; pl.air = true; pl.hovT = .5 }); await hit(`luft-hieb${i + 1}`) }
  await b.close(); console.log('fertig', n) })();
