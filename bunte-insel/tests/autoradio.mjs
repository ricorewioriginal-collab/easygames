/* Autoradio (js/autoradio.js): im Fahrzeug Knopf „📻 Radio“, Senderrad mit 13 echten Sendern + Aus, Sender läuft, „Jetzt läuft“, nach dem Aussteigen aus,
   beim Einsteigen läuft der letzte Sender wieder an; dazu Fahrzeugname und „Auftrag geschafft!“-Banner. Streams/Titel werden im Test nachgebildet.
   Aufruf: node bunte-insel/tests/autoradio.mjs [bild]  (bild: /tmp/bi-radio.png, /tmp/bi-radio-hoch.png) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild', MP3 = readFileSync(new URL('../sounds/coins.mp3', import.meta.url));
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
let fails = 0; const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
for (const vp of BILD ? [{ w: 1100, h: 650, f: '/tmp/bi-radio.png' }, { w: 390, h: 844, f: '/tmp/bi-radio-hoch.png' }] : [{ w: 1100, h: 650 }]) {
  const p = await (await browser.newContext({ viewport: { width: vp.w, height: vp.h } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
  await p.route('https://stream.laut.fm/**', r => r.fulfill({ body: MP3, contentType: 'audio/mpeg' }));
  await p.route('https://api.laut.fm/**', r => r.fulfill({ body: JSON.stringify({ title: 'Sonnenschein', artist: { name: 'Die Inselband' } }), contentType: 'application/json' }));
  await p.goto(BASE + '/bunte-insel/index.html'); await p.waitForFunction(() => window.__bi, null, { timeout: 60000 }); await p.click('#bStart'); await p.waitForTimeout(600);
  ok(await p.evaluate(() => document.getElementById('bRadio').hidden), 'zu Fuß kein Radio-Knopf');
  await p.evaluate(() => { const b = __bi, v = b.vehicles.find(v => v.type === 'taxi'); b.P.x = v.x + 2; b.P.z = v.z; b.enter(v); });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.getElementById('bRadio').hidden && !!document.getElementById('arVeh')), 'im Taxi: Radio-Knopf und Fahrzeugname');
  await p.keyboard.press('KeyT'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.getElementById('arWheel').hidden && document.querySelectorAll('#arRing button').length === 14), 'T öffnet das Senderrad (13 Sender + Aus)');
  if (BILD) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); await p.screenshot({ path: vp.f.replace('.png', '-rad.png') }); }
  await p.click('#arRing button:nth-of-type(2)'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ cur: __bi.autoRadio.cur, save: __bi.save.carRadio, wheel: document.getElementById('arWheel').hidden, now: document.getElementById('arNow').textContent }));
  ok(r.cur === 0 && r.save === 0 && r.wheel, 'Sender gewählt, Rad zu, gemerkt: ' + r.cur);
  ok(/RicoReWi/.test(r.now) && /Inselband/.test(r.now), 'Jetzt läuft: ' + r.now);
  await p.evaluate(() => __bi.autoRadio.step(1)); await p.waitForTimeout(300); ok(await p.evaluate(() => __bi.autoRadio.cur === 1), '◀/▶ (Controller) wechselt den Sender');
  if (BILD) { await p.evaluate(() => __bi.autoRadio.banner('AUFTRAG GESCHAFFT!', '+5 ⭐')); await p.waitForTimeout(1500); await p.screenshot({ path: vp.f }); }
  await p.evaluate(() => __bi.leave(true)); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __bi.autoRadio.cur === -1 && document.getElementById('bRadio').hidden), 'Aussteigen: Radio aus, Knopf weg');
  await p.evaluate(() => { const b = __bi, v = b.vehicles.find(v => v.type === 'taxi'); b.enter(v); }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => __bi.autoRadio.cur === 1), 'Einsteigen: letzter Sender läuft wieder');
  ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
  await p.close();
}
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
