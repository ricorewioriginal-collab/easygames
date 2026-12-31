// Handy quer: offenes Befehlsmenü liegt im Bild und verdeckt weder Lebensbalken noch Tasten (915x412 und 740x360)
//   node tools/test-zotik/handy-menue-quer.cjs [bild-ordner]
const { chromium, ARGS, open, intro } = require('./lib.cjs'); const OUT = process.argv[2];
(async () => { const b = await chromium.launch({ args: ARGS }); let fail = 0; const ok = (n, c, i) => { if (!c) fail++; console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  for (const [vw, vh] of [[915, 412], [740, 360]]) {
    const p = await open(b, { render: !!OUT, ctx: { viewport: { width: vw, height: vh }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
    await p.evaluate(() => __zotik.startDbg()); await intro(p); await p.waitForTimeout(400);
    const q = await p.evaluate(() => { const r = document.querySelector('#deck .dh').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.touchscreen.tap(q[0], q[1]); await p.waitForTimeout(400);
    const m = await p.evaluate(() => { const d = document.getElementById('deck').getBoundingClientRect(), g = document.getElementById('gauges') || document.getElementById('lcol'), gr = g.getBoundingClientRect(), a = document.getElementById('bLock').getBoundingClientRect(), j = document.getElementById('joy').getBoundingClientRect(); const ov = (x, y) => x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom; return { d: [d.left, d.top, d.right, d.bottom].map(Math.round), inside: d.top >= 0 && d.bottom <= innerHeight && d.right <= innerWidth, gauges: ov(d, gr), keys: ov(d, a), joy: ov(d, j), n: document.querySelectorAll('#deck button').length }; });
    ok(`${vw}x${vh}: Menü im Bild`, m.inside, JSON.stringify(m.d)); ok(`${vw}x${vh}: verdeckt keine Balken`, !m.gauges); ok(`${vw}x${vh}: verdeckt Tasten/Stick nicht`, !m.keys && !m.joy);
    if (OUT) { await p.evaluate(() => { __zotik.noRender = false; }); await p.waitForTimeout(1500); require('fs').mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/menue-quer-${vw}x${vh}.png` }); }
    await p.context().close(); }
  await b.close(); console.log(fail ? 'FEHLER ' + fail : 'alles ok'); process.exit(fail ? 1 : 0); })();
