/* Bachtal (js/bachtal.js): Wasserfall-Hügel mit Treppen, Klippen als Wände, Bach zum See, Angeln am Bach, Fahrzeuge kommen nicht hinauf.
   Hochformat 390x844. Aufruf: node bunte-insel/tests/bachtal.mjs [bild]  (Bilder nach /tmp/bi-bachtal*.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.click('#bStart'); await p.waitForTimeout(800);
const i0 = await p.evaluate(() => { const B = __bi.bachtal, d = B.dbg; if (!d) return null; return { x: d.at.x, z: d.at.z, r: Math.hypot(d.at.x, d.at.z), lake: Math.hypot(d.at.x - __bi.W.lake.x, d.at.z - __bi.W.lake.z), dest: __bi.DEST.some(q => q.id === 'bachtal'), n: d.at.pts.length }; });
ok(!!i0, 'Wasserfall-Hügel gebaut' + (i0 ? ' (' + i0.x.toFixed(0) + ', ' + i0.z.toFixed(0) + '), ' + i0.lake.toFixed(0) + ' m vom See, Bach ' + i0.n + ' Punkte' : ''));
if (!i0) { await browser.close(); process.exit(1); }
ok(i0.dest, 'Wohin?-Ziel „Wasserfall-Hügel“');
/* zu Fuß laufen: Tastatur W, Kamera zeigt in Laufrichtung */
async function walk(fromU, fromW, toU, toW, secs) {
  if (fromU != null) await p.evaluate(([fu, fw]) => { const b = __bi, d = b.bachtal.dbg, q = d.L2W(fu, fw); b.P.x = q.x; b.P.z = q.z; b.P.y = 0; b.P.vy = 0; }, [fromU, fromW]);
  await p.keyboard.down('KeyW'); const t0 = Date.now(); let maxY = 0;
  while (Date.now() - t0 < secs * 1000) { maxY = Math.max(maxY, await p.evaluate(([tu, tw]) => { const b = __bi, d = b.bachtal.dbg, q = d.L2W(tu, tw), a = Math.atan2(q.x - b.P.x, q.z - b.P.z); b.cam.yaw = a + Math.PI; return b.P.y; }, [toU, toW])); await p.waitForTimeout(120); }
  await p.keyboard.up('KeyW'); await p.waitForTimeout(300);
  return p.evaluate(m => { const b = __bi, d = b.bachtal.dbg, dx = b.P.x - d.at.x, dz = b.P.z - d.at.z, f = d.at.f; return { y: b.P.y, maxY: m, w: dx * Math.sin(f) + dz * Math.cos(f), u: dx * Math.cos(f) - dz * Math.sin(f) }; }, maxY);
}
const H = await p.evaluate(() => ({ H1: __bi.bachtal.dbg.H1, H2: __bi.bachtal.dbg.H2 }));
/* Klippe von der Seite: Wand, man kommt nicht hinein */
const side = await walk(14, -1, 0, -1, 9);
ok(side.maxY < .3 && Math.hypot(side.u, side.w) > 8, 'Klippe von der Seite ist eine Wand (Abstand ' + Math.hypot(side.u, side.w).toFixed(1) + ' m, Höhe ' + side.maxY.toFixed(2) + ')');
/* Treppe A hinauf auf Stufe 1 */
const up1 = await walk(0, -14, 0, -5.5, 12);
ok(Math.abs(up1.y - H.H1) < .1, 'Treppe hinauf: auf der unteren Stufe (Höhe ' + up1.y.toFixed(2) + ')');
/* Treppe B hinauf auf Stufe 2 */
const sb = await p.evaluate(() => { const s = __bi.bachtal.dbg.SB; return { u: s[0].u, w: s[0].w }; });
await walk(null, null, -5.5, -3.5, 4); const up2a = await walk(null, null, sb.u - .55, sb.w, 7);
const up2 = await walk(null, null, 0, sb.w, 10);
ok(Math.abs(up2a.y - H.H1) < .1 && Math.abs(up2.y - H.H2) < .1, 'zweite Treppe: oben auf dem Hügel (Höhe ' + up2.y.toFixed(2) + ', am Treppenfuß ' + up2a.y.toFixed(2) + ')');
if (BILD) { await p.evaluate(() => { const b = __bi, d = b.bachtal.dbg; b.cam.yaw = d.at.f + Math.PI; b.cam.idle = 0; b.cam.pitch = .3; }); await p.waitForTimeout(3000); await p.screenshot({ path: '/tmp/bi-bachtal-oben.png' }); }
/* Fahrzeuge / Figuren: Hügel ist nicht frei */
const veh = await p.evaluate(() => { const b = __bi, d = b.bachtal.dbg; return { free: b.W.free(d.at.x, d.at.z, 1), res: (() => { const o = {}; b.W.resolve(d.at.x + 1, d.at.z, 1, o); return o.hit; })() }; });
ok(!veh.free && veh.res, 'Fahrzeuge kommen nicht auf den Hügel');
/* Angeln am Bach */
const fish = await p.evaluate(async () => { const b = __bi, s = b.bachtal.dbg.at.pts, q = s[Math.floor(s.length / 2)], r = s[Math.floor(s.length / 2) + 1], nx = -(r.z - q.z), nz = r.x - q.x, l = Math.hypot(nx, nz); b.P.x = q.x + nx / l * 2.4; b.P.z = q.z + nz / l * 2.4; b.P.y = 0; await new Promise(r => setTimeout(r, 300)); return b.sammeln.canFish(); });
ok(fish, 'am Bach kann man angeln');
if (BILD) { await p.evaluate(() => { const b = __bi, d = b.bachtal.dbg, f = d.at.f, q = d.L2W(7, 13); b.P.x = q.x; b.P.z = q.z; b.P.y = 0; const dx = d.at.x - q.x, dz = d.at.z - q.z; b.cam.yaw = Math.atan2(-dx, -dz) + .25; b.P.h = Math.atan2(dx, dz); b.cam.idle = 0; b.cam.pitch = .3; const t = document.getElementById('toast'); if (t) t.style.display = 'none'; }); await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/bi-bachtal.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
