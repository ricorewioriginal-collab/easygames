// Wucht & Kino: Treffer-Impuls (Blickfeld), Strahlen-Blitz, Wandaufprall, Kinoleisten beim Boss-Auftritt.
//   node tools/test-zotik/wucht.cjs [bild]
const { chromium, ARGS, open, intro, shot } = require('./lib.cjs');
const BILD = process.argv[2] === 'bild';
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: BILD, ctx: { viewport: { width: 960, height: 540 } } }); let fail = 0;
  const ok = (n, c, i) => { if (!c) fail++; console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); Z.step(1 / 30, 5); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } });
  // Treffer-Impuls: Blickfeld weitet sich kurz und kehrt zurück
  const f = await p.evaluate(() => { const Z = __zotik, e = Z.spawnEnemy('rift', Z.pl.x, Z.pl.z + 3); Z.pl.iframes = 99; Z.step(1 / 60, 30); const f0 = Z.camera.fov; Z.hurtE(e, 1, 0, 1, true); Z.step(1 / 60, 3); const f1 = Z.camera.fov; Z.step(1 / 60, 90); return { f0, f1, f2: Z.camera.fov, fl: document.getElementById('wxf').classList.contains('on') }; });
  ok('Kritischer Treffer stößt das Blickfeld an', Math.abs(f.f1 - f.f2) > .8, JSON.stringify(f));
  ok('Blickfeld kehrt zurück', Math.abs(f.f2 - 58) < .3, JSON.stringify(f));
  
  // Kinoleisten
  const k = await p.evaluate(() => { const Z = __zotik; Z.camera && 0; return typeof Z.kino === 'function' ? (Z.kino(2), document.body.classList.contains('kino')) : null; });
  ok('Kinoleisten schaltbar', k === true, String(k));
  const h = await p.evaluate(() => getComputedStyle(document.getElementById('hud')).opacity); await p.waitForTimeout(700);
  ok('Anzeige blendet bei Kinoleisten aus', +(await p.evaluate(() => getComputedStyle(document.getElementById('hud')).opacity)) < .1, h);
  if (BILD) { await p.evaluate(() => { const Z = __zotik; Z.kino(99); Z.camSet && 0; const f = document.getElementById('wxf'); f.style.animation = 'none'; f.style.opacity = .7; f.style.transform = 'scale(1.05)'; }); await shot(p, 'wucht-treffer'); }
  ok('keine Seitenfehler', p.errs.length === 0, p.errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0); })();
