/* Basteln & Deko mit dem Controller (js/basteln.js).
   Aufruf: LANG=de_DE.UTF-8 node bunte-insel/tests/basteln-pad.mjs (Server auf :8080 im Repo-Wurzelordner) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1000, height: 600 } }); const p = await ctx.newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
await ctx.addInitScript(() => { window.__gp = null; navigator.getGamepads = () => [window.__gp]; });
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
const sl = ms => new Promise(r => setTimeout(r, ms));
const mk = id => p.evaluate(id => { window.__gp = { id, index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; const e = new Event('gamepadconnected'); e.gamepad = window.__gp; window.dispatchEvent(e); }, id);
const off = () => p.evaluate(() => { window.__gp.connected = false; const e = new Event('gamepaddisconnected'); e.gamepad = window.__gp; window.dispatchEvent(e); });
const hold = (i, on) => p.evaluate(([i, on]) => { const b = window.__gp.buttons[i]; b.pressed = on; b.value = on ? 1 : 0; }, [i, on]);
const press = async (i, ms) => { await hold(i, true); await sl(ms || 200); await hold(i, false); await sl(200); };
const axes = a => p.evaluate(a => { window.__gp.axes = a; }, a);
await p.goto(BASE + '/bunte-insel/index.html'); await p.waitForFunction(() => window.__bi, null, { timeout: 60000 });
await mk('Xbox Wireless Controller (STANDARD GAMEPAD)'); await sl(400);
await p.evaluate(() => __bi.pad.dbg.mark(document.getElementById('bStart'))); await press(0); await p.waitForFunction(() => !document.getElementById('hud').hidden, null, { timeout: 30000 }); await sl(800);

/* Bastelbank mit dem Controller: A an der Bank öffnet, Kreuz wählt, A bastelt, B schließt */
await p.evaluate(async () => { const b = __bi, B = b.basteln, BP = B.dbg.BP, f = Math.atan2(-B.x, -B.z); b.save.bastel = { res: { holz: 8, stein: 8 } }; b.P.x = BP.x + Math.sin(f) * 1.2; b.P.z = BP.z + Math.cos(f) * 1.2; await new Promise(r => setTimeout(r, 800)); });
await press(0); await sl(600);
ok(await p.evaluate(() => !document.getElementById('bastelPanel').hidden), 'A an der Bastelbank öffnet das Bastelfenster');
await press(13); await sl(300);
const foc = await p.evaluate(() => { const e = document.querySelector('.gp-focus'); return e ? (e.dataset.craft || e.dataset.place || e.textContent.slice(0, 20)) : null; });
ok(!!foc, 'Kreuz markiert einen Knopf: ' + foc);
const st0 = await p.evaluate(() => JSON.stringify(__bi.save.bastel.inv)); await p.evaluate(() => __bi.pad.dbg.mark(document.querySelector('#bastelBox [data-craft="laterne"]'))); await press(0); await sl(400);
ok(await p.evaluate(() => __bi.save.bastel.inv.laterne === 1), 'A bastelt die markierte Laterne (vorher ' + st0 + ')');
await press(1); await sl(500);
ok(await p.evaluate(() => document.getElementById('bastelPanel').hidden), 'B schließt das Bastelfenster');
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
