// Groove Arena – Test der Songvorschau (Hörprobe + tanzende Figur auf dem Cover) und der Tanzvideo-Tipps.
// Start: Server im Repo-Ordner, dann node groove-arena/tests/preview.mjs [Screenshot-Ordner] [Basis-URL]
import { chromium } from 'playwright';
import { stub } from './stubs.mjs';
const OUT = process.argv[2] || '', BASE = process.argv[3] || 'http://localhost:8766/';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), errs = [], ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) errs.push(m); };
async function open(opt) { const ctx = await b.newContext(Object.assign({ serviceWorkers: 'block' }, opt)); await stub(ctx); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'groove-arena/index.html?lowfx'); await p.waitForSelector('#sTitle.on', { timeout: 30000 }); await p.waitForFunction(() => GAView.real, null, { timeout: 40000 }); return p; }
const drawn = p => p.evaluate(() => { const c = document.querySelector('.pvC'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, 360, 360).data, s = new Set(); for (let i = 0; i < d.length; i += 4004) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size; });
const shot = (p, n) => OUT ? p.screenshot({ path: OUT + '/ga-' + n + '.jpg', quality: 85 }) : 0;
async function phone() {
  const p = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await p.evaluate(() => { GAApp.toMenu(); GAApp.songsScreen('kult'); });
  ok(await p.locator('.pvB').count() === 35, 'Handy: Vorschau-Knopf auf jedem Kult-Tanz'); await p.tap('.pvB >> nth=0'); await p.waitForSelector('.cell.pvOn', { timeout: 15000 }); await p.waitForTimeout(2500);
  ok(await drawn(p) > 15 && await p.evaluate(() => GAApp.cur === 'sSongs' && GAApp.PV.state.ch.dance === 'macarena'), 'Figur tanzt die Macarena auf dem Cover'); await shot(p, 'vorschau-handy');
  await p.tap('.pvB >> nth=1'); await p.waitForFunction(() => GAApp.PV.on && GAApp.PV.state.ch.dance === 'gangnam'); ok(await p.locator('.pvC').count() === 1, 'nur eine Vorschau gleichzeitig'); await p.tap('.pvB >> nth=1'); ok(await p.evaluate(() => !GAApp.PV.on && !document.querySelector('.pvC')), 'zweites Tippen beendet sie');
  await p.evaluate(() => GAApp.songsScreen('maker')); await p.tap('.cell:not(:has(.tag)) .pvB >> nth=0'); await p.waitForSelector('.cell.pvOn', { timeout: 20000 }); await p.waitForTimeout(1500); ok(await p.evaluate(() => { const s = GAApp.PV.state; return s.track.playing() && s.track.time() >= s.from; }), 'eigener Song spielt ab dem Refrain');
  await p.tap('.cell:has(.pvOn), .cell.pvOn .card'); await p.waitForSelector('#sPrep.on'); ok(await p.evaluate(() => !GAApp.PV.on && !!GAApp.S.track), 'Tippen auf den Song öffnet ihn und beendet die Vorschau');
  await p.evaluate(() => GAApp.songsScreen('kult')); await p.tap('#grid .card >> nth=0'); await p.waitForSelector('#pTips:not([hidden])'); await p.waitForFunction(() => GAApp.S && GAApp.S.ready, null, { timeout: 25000 }); ok(await p.locator('#pTipL .vchip').count() === 3, 'drei Tanzvideo-Tipps zur Macarena'); await p.locator('#pTips').scrollIntoViewIfNeeded(); await shot(p, 'tipps-handy');
  await p.tap('#pTipL .vchip >> nth=1'); await p.waitForFunction(() => GAApp.S && GAApp.S.mode === 'video' && GAApp.S.ready, null, { timeout: 15000 }); ok(await p.evaluate(() => GAApp.S.vids.length === 3 && GAApp.S.vids[0].id === GADances.VIDEOS.macarena[1][0] && document.getElementById('pTips').hidden), 'Tipp öffnet das Tanzvideo, die anderen bleiben zur Auswahl');
}
async function tv() {
  const p = await open({ viewport: { width: 1280, height: 720 } }); await p.keyboard.press('Enter'); await p.evaluate(() => GAApp.songsScreen('disco')); await p.waitForFunction(() => /Disco Rakete/.test(document.getElementById('grid').textContent), null, { timeout: 10000 });
  await p.keyboard.press('ArrowDown'); await p.evaluate(() => [...document.querySelectorAll('.card')].find(c => /Disco Rakete/.test(c.textContent)).focus()); await p.waitForSelector('.cell.pvOn', { timeout: 15000 }); await p.waitForFunction(() => GAApp.PV.state.ch.bpm !== 118, null, { timeout: 15000 }).catch(() => { });
  const s = await p.evaluate(() => ({ bpm: GAApp.PV.state.ch.bpm, snd: !!GAApp.PV.state.time })); ok(Math.abs(s.bpm - 128) < 1.5 && s.snd, 'TV: Vorschau startet von selbst, Takt aus der Hörprobe: ' + JSON.stringify(s)); await p.waitForTimeout(1500); await shot(p, 'vorschau-tv');
  await p.keyboard.press('v'); ok(await p.evaluate(() => !GAApp.PV.on), 'V beendet die Vorschau'); await p.evaluate(() => { GAApp.SET.prev = false; }); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500); ok(await p.evaluate(() => !GAApp.PV.on), 'Automatik abschaltbar');
}
const r = await Promise.allSettled([phone(), tv()]); r.forEach(x => { if (x.status === 'rejected') errs.push(String(x.reason).slice(0, 500)); }); await b.close(); console.log(errs.length ? 'FEHLER\n' + errs.join('\n') : 'alles ok'); process.exit(errs.length ? 1 : 0);
