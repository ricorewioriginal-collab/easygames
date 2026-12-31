// Vorzeigewelt Elaris (Dorfplatz) im Handyprofil: Bild + Zeichenaufrufe/Dreiecke/Lichter.  node tools/test-zotik/stimmung.cjs <vorher|nachher> [welt]
const { chromium, devices } = require('playwright'); const { ARGS, open, intro, shot } = require('./lib.cjs'); const tag = process.argv[2] || 'x', W = +(process.argv[3] || 2);
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: Object.assign({}, devices[process.env.PORTRAIT?'Pixel 7':'Pixel 7 landscape']) });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 99; }, W);
  await p.evaluate(() => __zotik.kitReady()); await p.waitForTimeout(2500); await shot(p, `stimmung-${tag}-w${W}${process.env.PORTRAIT?'-h':''}`);
  const info = await p.evaluate(() => { const Z = __zotik, r = Z.renderer; let lights = 0; Z.scene.traverse(o => { if (o.isLight && o.visible && o.intensity > 0) lights++; }); return { calls: r.info.render.calls, tris: r.info.render.triangles, lights, geo: r.info.memory.geometries, tex: r.info.memory.textures }; });
  console.log(tag, 'Welt', W, JSON.stringify(info), 'Fehler', p.errs.length); await b.close(); })();
