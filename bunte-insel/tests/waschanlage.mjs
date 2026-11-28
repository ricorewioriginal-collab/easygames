/* Farb-Waschanlage (js/waschanlage.js): steht an der Ringstraße, im Wohin?-Menü, Auto hineinfahren → neu lackiert, erste Wäsche +2 ⭐.
   Aufruf: node bunte-insel/tests/waschanlage.mjs [bild]  (bild: /tmp/bi-wasch.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 1000, height: 620 } })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html'); await p.waitForFunction(() => window.__bi, null, { timeout: 60000 }); await p.click('#bStart'); await p.waitForTimeout(600);
const s0 = await p.evaluate(() => ({ w: __bi.wasch.x != null, dest: __bi.DEST.some(d => d.id === 'wasch'), stars: __bi.save.stars }));
ok(s0.w && s0.dest, 'Waschanlage steht und ist im Wohin?-Menü');
await p.evaluate(() => { const b = __bi, w = b.wasch, a = w.at(), v = b.vehicles.find(v => v.type === 'car' && !v.traffic); v.setPose(a.x, a.z, 0); b.enter(v); window.__v = v; });
await p.waitForFunction(() => __v.auto, null, { timeout: 30000 }).catch(() => {});
await p.evaluate(() => { const w = __bi.wasch; __v.setPose(w.x, w.z, __v.h); __v.v = 0; });
await p.waitForFunction(() => __bi.wasch.busy > 0, null, { timeout: 20000 }).catch(() => {});
ok(await p.evaluate(() => __bi.wasch.busy > 0), 'Hineinfahren startet die Wäsche');
if (BILD) { await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/bi-wasch-schaum.png' }); }
await p.waitForFunction(() => __v.paintHex != null, null, { timeout: 60000 }).catch(() => {});
const r = await p.evaluate(() => ({ hex: __v.paintHex, n: __bi.save.wasch, stars: __bi.save.stars, ban: !!document.getElementById('arBan') }));
ok(r.hex != null && r.n === 1, 'Auto neu lackiert: #' + (r.hex || 0).toString(16));
ok(r.stars >= s0.stars + 2, 'erste Wäsche +2 ⭐ (' + s0.stars + ' → ' + r.stars + ')');
if (BILD) { await p.evaluate(() => { const w = __bi.wasch, a = w.at(); __v.setPose(a.x, a.z, __v.h); }); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/bi-wasch.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
