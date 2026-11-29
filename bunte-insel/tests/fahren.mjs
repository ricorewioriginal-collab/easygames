/* Fahren & Gemütlich-Optik: einfache Lenkung (Stick = Richtung), Bus in der Stadt, Auftrags-Kachel ohne Überlappung, weiche Bäume/Gras/Blumen.
   Hochformat wie am Handy (390x844, Touch). Aufruf: node bunte-insel/tests/fahren.mjs [bild]  (Bilder nach /tmp/bi-fahren-*.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
const wait = (s) => p.evaluate(s => new Promise(r => { const t0 = __bi.t; const f = () => __bi.t - t0 >= s ? r() : requestAnimationFrame(f); f(); }), s);
await p.goto(BASE + '/bunte-insel/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.click('#bStart'); await p.waitForTimeout(800);
await p.evaluate(() => { for (const id of ['dlgSkip', 'eSkip']) { const e = document.getElementById(id); if (e) e.click(); } });
/* 1. Weiche Natur geladen */
await p.waitForFunction(() => BI.Deko.ready, null, { timeout: 60000 }).catch(() => {});
const nat = await p.evaluate(() => ({ cozy: !!BI.Deko.cozy, oak: BI.Deko.G.tree_oak && BI.Deko.G.tree_oak.attributes.position.count, models: !!__bi.W.treeModels, fl: BI.Cozy.flowers && BI.Cozy.flowers.count }));
ok(nat.cozy && nat.oak > 1000 && nat.models, 'weiche Bäume statt Kenney-Ecken (' + nat.oak + ' Punkte je Baum)');
ok(nat.fl > 100, 'Blumenwiesen: ' + nat.fl + ' Blumen');
await p.evaluate(() => { const b = __bi, T = b.W.trees.find(t => t.kind === 'round' && Math.hypot(t.x, t.z) > 60 && b.W.free(t.x + 10, t.z, 1)) || { x: 30, z: 60 }; b.P.x = T.x + 10; b.P.z = T.z; b.cam.yaw = Math.PI / 2; b.cam.idle = 0; }); await wait(.8);
const gr = await p.evaluate(() => ({ n: BI.Cozy.grass.count, vis: BI.Cozy.grass.visible })); ok(gr.vis && gr.n > 150, 'Grasbüschel rund um den Spieler: ' + gr.n);
if (BILD) await p.screenshot({ path: '/tmp/bi-fahren-natur.png' });
/* 2. Bus: einfache Lenkung – Stick nach rechts schieben = Bus fährt nach rechts (aus Kamerasicht) und dreht sich dorthin */
const r = await p.evaluate(() => { const b = __bi; const v = new BI.Vehicle('bus', 20, 40, 0, {}); b.vehicles.push(v); b.scene.add(v.root); b.P.x = 20; b.P.z = 40; b.enter(v); return { yaw: b.cam.yaw, h: v.h }; });
const joy = await p.locator('#joy').boundingBox(); const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
const cdp = await p.context().newCDPSession(p);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
await touch('touchStart', cx, cy); await touch('touchMove', cx + joy.width * .5, cy);
await wait(2.5);
const a = await p.evaluate(() => { const v = __bi.P.veh; return { h: v.h, v: v.v, x: v.x, z: v.z }; });
/* Kamera schaut entlang v.h (yaw = h+π); „rechts“ aus Kamerasicht = Richtung h - π/2 */
const want = r.h - Math.PI / 2, d = Math.abs(Math.atan2(Math.sin(a.h - want), Math.cos(a.h - want)));
ok(a.v > 3, 'Bus fährt los, wenn der Stick zur Seite zeigt (v=' + a.v.toFixed(1) + ')');
ok(d < .5, 'Bus dreht sich in die Stick-Richtung (Abweichung ' + d.toFixed(2) + ' rad)');
/* nach unten ziehen = rückwärts (Bus steht fast) */
await touch('touchEnd'); await wait(1.5);
await touch('touchStart', cx, cy); await touch('touchMove', cx, cy + joy.width * .5); await wait(1.2);
const b2 = await p.evaluate(() => __bi.P.veh.v); ok(b2 < -1, 'Stick nach unten: Bus fährt rückwärts (v=' + b2.toFixed(1) + ')');
await touch('touchEnd'); await wait(.8);
/* Klassisch weiterhin möglich */
const cl = await p.evaluate(() => { __bi.save.drive = 'classic'; const s = BI.driveAxes(__bi.P.veh, .5, .3); __bi.save.drive = 'easy'; return s; }); ok(cl[0] === .5 && cl[1] === .3, 'Lenkung „Klassisch“ lenkt wie früher');
/* 3. Auftrags-Kachel im Hochformat: Ja/Nein überdecken den Text nicht */
await p.evaluate(() => { const m = document.getElementById('mission'); m.hidden = false; m.classList.add('offer'); document.getElementById('mOffer').hidden = false; document.getElementById('mIcon').textContent = '🚌'; document.getElementById('mTitle').textContent = 'Bus-Linie'; document.getElementById('mText').textContent = 'Auftrag annehmen?'; });
await p.waitForTimeout(100);
const lay = await p.evaluate(() => { const R = id => document.getElementById(id).getBoundingClientRect(), t = R('mText'), y = R('mYes'), n = R('mNo'), m = R('mission'), lt = R('leftTools');
  const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; return { over: hit(t, y) || hit(t, n) || hit(R('mTitle'), y), inside: y.bottom <= m.bottom + 1 && n.right <= m.right + 1, tools: m.bottom <= lt.top + 2, mb: m.bottom, lt: lt.top }; });
ok(!lay.over, 'Ja/Nein überdecken den Auftragstext nicht');
ok(lay.inside, 'Ja/Nein liegen in der Kachel');
ok(lay.tools, 'Kachel überdeckt Tasche/Spaß nicht (' + lay.mb.toFixed(0) + ' ≤ ' + lay.lt.toFixed(0) + ')');
if (BILD) { await wait(.5); await p.screenshot({ path: '/tmp/bi-fahren-bus.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
