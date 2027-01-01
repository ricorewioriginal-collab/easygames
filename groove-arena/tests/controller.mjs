// Groove Arena – Handy als Tanz-Controller im normalen Modus: PC/TV zeigt bei „Handy in der Hand“ einen QR-Code, das Handy koppelt sich
// (?join=CODE&ctl=1), schickt nur seine Bewegung, gewertet wird am Bildschirm. Start: Server im Repo-Ordner, dann
//   node groove-arena/tests/controller.mjs [Basis-URL]
import { chromium } from 'playwright';
import { stub, fakePeer } from './stubs.mjs';
const base = (process.argv[2] || 'http://localhost:8766/') + 'groove-arena/';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const errs = []; let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEHLER ') + m); if (!c) fails++; };
const pc = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }); await fakePeer(pc); await stub(pc);
const tv = await pc.newPage(); tv.on('pageerror', e => errs.push('PC: ' + e.message));
await tv.goto(base + 'index.html?lowfx'); await tv.waitForSelector('#sTitle.on', { timeout: 20000 });
await tv.keyboard.press('Enter'); await tv.waitForSelector('#sMenu.on'); await tv.click('[data-go="songs"]'); await tv.waitForSelector('#grid .card', { timeout: 10000 });
await tv.click('#cats .chip[data-c="own"]'); await tv.click('#grid .card.own >> nth=0'); await tv.waitForFunction(() => GAApp.S && GAApp.S.ready, null, { timeout: 20000 });
await tv.click('#pInput .sg[data-v="phone"]'); await tv.waitForSelector('#phPair:not([hidden])', { timeout: 5000 });
await tv.waitForFunction(() => /^[A-Z0-9]{4}$/.test(document.getElementById('pairCode').textContent) && document.querySelector('#pairQr svg'), null, { timeout: 8000 });
const code = await tv.textContent('#pairCode'); ok(true, 'PC: QR-Code zum Koppeln, Code ' + code);
// Handy koppelt sich über den QR-Link
const mc = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block', hasTouch: true, isMobile: true }); await fakePeer(mc); await stub(mc);
const ph = await mc.newPage(); ph.on('pageerror', e => errs.push('Handy: ' + e.message));
await ph.goto(base + '?join=' + code + '&ctl=1&lowfx'); await ph.waitForSelector('#sPhone.on', { timeout: 20000 });
ok(await ph.evaluate(() => document.getElementById('jWhere').dataset.v === 'ctl'), 'Handy: „Handy als Controller“ vorgewählt');
await ph.fill('#jName', 'Rico'); await ph.click('#jGo'); await ph.waitForSelector('#phPlay:not([hidden])', { timeout: 10000 });
await tv.waitForFunction(() => /Rico/.test(document.getElementById('pairMsg').textContent), null, { timeout: 5000 }).then(() => ok(true, 'PC: Rico ist der Controller'), () => ok(false, 'PC: Controller angemeldet'));
ok(await tv.evaluate(() => GAApp.PL.size === 0), 'Controller-Handy zählt nicht als eigener Mitspieler');
// Handy bewegt sich wie die Vortänzerin (Sensor-Attrappe auf dem Handy, Zeit kommt vom PC) → PC wertet
await tv.evaluate(() => { GAApp.SET.input = 'phone'; document.getElementById('pGo').click(); });
await tv.waitForSelector('#sDance.on'); await tv.waitForFunction(() => GAApp.D && GAApp.D.locked, null, { timeout: 8000 });
const songT = () => tv.evaluate(() => GAApp.S.player.time());
// Der PC rechnet die Handbewegung der Vortänzerin vor, das Handy „spürt“ sie 80 ms später
const t0 = await songT();
const acc = await tv.evaluate(([a, n]) => { const D = GAApp.D, C = GAApp.C; return C.handAccel(D.ch, a, a + n, 30); }, [t0, 14]);
await ph.evaluate(acc => { const M = GASense.Motion, st = performance.now(); window.__iv = setInterval(() => { const i = Math.floor((performance.now() - st - 80) / 1000 * 30); if (i >= 0 && i < acc.length) M.push(performance.now() / 1000, acc[i] + Math.random() * .3, 'self'); }, 16); }, acc);
await tv.waitForTimeout(12000);
const r = await tv.evaluate(() => ({ score: GAApp.D.score, c: GAApp.D.counts, src: GASense.Motion.src }));
const good = r.c.perfekt + r.c.super + r.c.gut, all = good + r.c.ok + r.c.daneben;
ok(r.src === 'phone' && all > 5 && good / all > .6, 'PC wertet die Bewegung vom Handy: ' + JSON.stringify(r));
ok(/PERFEKT|SUPER|GUT|OK|DANEBEN|GOLD/.test(await ph.textContent('#phRate')), 'Handy zeigt die Wertung: ' + await ph.textContent('#phRate'));
ok(!errs.length, 'keine Fehler ' + errs.join(' | '));
await b.close(); console.log(fails ? fails + ' Fehler' : 'alles ok'); process.exit(fails ? 1 : 0);
