// Groove Arena – Takt nachführen: nach dem Einrasten hört das Mikrofon weiter mit und zieht den Schlag sanft nach (follow/shift in app.js).
// Start: Server im Repo-Ordner, dann node groove-arena/tests/tempo.mjs [Basis-URL]
import { chromium } from 'playwright';
import { stub } from './stubs.mjs';
const BASE = process.argv[2] || 'http://localhost:8766/';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block', permissions: ['microphone'] }); await stub(ctx);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEHLER ') + m); if (!c) fails++; };
await p.goto(BASE + 'groove-arena/index.html?lowfx'); await p.waitForSelector('#sTitle.on', { timeout: 20000 });
await p.keyboard.press('Enter'); await p.waitForSelector('#sMenu.on'); await p.click('[data-go="songs"]'); await p.waitForSelector('#grid .card', { timeout: 10000 });
await p.fill('#sq', 'Tanz die Nacht'); await p.click('#sGo'); await p.waitForTimeout(500); await p.click('#grid .card >> nth=0'); await p.waitForSelector('#sPrep.on');
await p.waitForFunction(() => GAApp.S && GAApp.S.ready, null, { timeout: 10000 });
// gespeicherter Takt liegt 90 ms neben dem echten Schlag (120 BPM)
await p.evaluate(() => { GAApp.SET.input = 'none'; GAApp.SYNC.AAAAAAAAAAA = { bpm: 120, beat0: .59 }; }); await p.click('#pGo'); await p.waitForSelector('#sDance.on');
await p.waitForTimeout(1500);
const r = await p.evaluate(() => { const M = GASense.Mic, D = GAApp.D, lat = GAApp.SET.lat / 1000, tb = .5; M.stop(); M.on = true; const start = D.beat0;
  // das Mikrofon hört die Schläge (echter Schlag tb, um die Latenz später)
  for (let k = 0; k < 40 * 30; k++) { GAApp.sim(1 / 30); const t = GAApp.S.player.time(); M.samples = []; for (let x = Math.max(0, t - 14); x <= t; x += 1 / 60) { const ph = ((x - tb - lat) % .5 + .5) % .5, d = Math.min(ph, .5 - ph); M.samples.push({ t: x, v: Math.exp(-((d / .02) ** 2)) + Math.random() * .05 }); } if (k % 30 === 0 && !D.locked) break; }
  const P = .5; let e = ((D.beat0 - (tb - 0)) % P + P) % P; if (e > P / 2) e -= P; return { start: start - tb, end: e, bpm: D.bpm, saved: GAApp.SYNC.AAAAAAAAAAA.beat0 }; });
ok(Math.abs(r.end) < .02, `Schlag nachgezogen: Abweichung vorher ${(r.start * 1000).toFixed(0)} ms, nachher ${(r.end * 1000).toFixed(0)} ms`);
ok(!errs.length, 'keine Fehler ' + errs.join(' | '));
await b.close(); console.log(fails ? fails + ' Fehler' : 'alles ok'); process.exit(fails ? 1 : 0);
