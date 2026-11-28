/* Echte Fahrzeug-Modelle (js/autos.js, models/autos/*.glb): laden, ersetzen die Code-Form, Länge bleibt, Räder/Rotor bewegen sich.
   Aufruf: node bunte-insel/tests/autos.mjs [bild]  (bild: Screenshot nach /tmp/bi-autos.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 1100, height: 650 } })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html'); await p.waitForFunction(() => window.__bi, null, { timeout: 60000 }); await p.click('#bStart'); await p.waitForTimeout(600);
const T = ['car', 'taxi', 'police', 'ambulance', 'bus', 'ice', 'fire', 'tractor', 'bike', 'heli', 'limo', 'mower', 'scooter', 'boat'];
await p.evaluate(T => { const b = __bi; b.save.owned.push(...T); b.P.veh = null; b.P.x = 0; b.P.z = 60; window.__V = T.map((t, i) => { const v = new BI.Vehicle(t, -20 + (i % 5) * 9, 44 - Math.floor(i / 5) * 11, Math.PI * .75, { color: 0x3f8cff }); b.scene.add(v.root); v.visual(0, 0); return v; }); }, T);
await p.waitForFunction(() => __V.every(v => v.auto), null, { timeout: 60000 }).catch(() => {});
const r = await p.evaluate(() => __V.map(v => { const bx = new THREE.Box3().setFromObject(v.auto), s = bx.getSize(new THREE.Vector3()); return { t: v.type, ok: !!v.auto && !v.body.visible, L: +s.z.toFixed(2), H: +s.y.toFixed(2), w: v.wheels.length }; }));
for (const x of r) ok(x.ok && x.L > 1 && x.H > .3, `${x.t}: echtes Modell, Länge ${x.L} m, Höhe ${x.H} m, ${x.w} Räder`);
const spin = await p.evaluate(() => { const v = __V[0], a = v.wheels[0].m.rotation.x; v.v = 10; v.visual(.1, 1); return v.wheels[0].m.rotation.x !== a; }); ok(spin, 'Räder drehen beim Fahren');
if (BILD) { await p.evaluate(() => { const b = __bi; b.P.x = -2; b.P.z = 62; }); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/bi-autos.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
