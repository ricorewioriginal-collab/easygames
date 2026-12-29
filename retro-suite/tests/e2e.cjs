// Test der Retro Gamesuite im Browser: NODE_PATH=$(npm root -g) node retro-suite/tests/e2e.cjs
// Prüft Laden, Menüwege, Start aller Spiele, Pause, Rückwege und zwei komplette Durchläufe (Rennen, Shooter) mit einfachen Bots.
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '../..'), MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
(async () => {
  const srv = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  try {
    await p.goto('http://localhost:' + srv.address().port + '/retro-suite/'); await p.waitForFunction(() => window.RS && RS.app && RS.app.cur === 'sTitle', null, { timeout: 60000 });
    await p.waitForTimeout(600); await p.keyboard.press('Enter'); await p.waitForFunction(() => RS.app.cur === 'sShelf'); console.log('PASS Laden, Start, Regal');
    assert.equal(await p.$$eval('a[data-exit]', a => a.every(x => x.getAttribute('href') === '../')), true);
    const n = await p.evaluate(() => RS.games.length); assert.equal(n, 23);
    for (let i = 0; i < n; i++) {
      await p.evaluate(i => { const g = RS.games[i]; RS.app.sel = i; RS.save('seen.' + g.id, 1); RS.app.toGame(); RS.app.launch(g.items().find(x => !x.locked).opts); }, i); await p.waitForFunction(() => RS.app.cur === 'none', null, { timeout: 60000 }); await p.waitForTimeout(300);
      await p.keyboard.press('Escape'); await p.waitForFunction(() => RS.app.ovs.join() === 'ovPause'); await p.click('#pTitle'); assert.equal(await p.evaluate(() => RS.app.cur), 'sGame'); await p.click('#gBack'); assert.equal(await p.evaluate(() => RS.app.cur), 'sShelf');
    }
    console.log('PASS alle 23 Spiele: Start, Pause, Titelmenü, Spielauswahl');
    const all = await p.evaluate(async () => { for (const gm of RS.games) if (gm.load) await gm.load(); let k = 0, r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, out = []; const g2 = document.createElement('canvas'); g2.width = RS.W; g2.height = RS.H; const g = g2.getContext('2d');
      for (const gm of RS.games) for (const it of gm.items()) { if (!it.opts) continue; try { let end = false; const nd = gm.start(it.opts, { toast() { }, end() { end = true; }, next() { end = true; } }); let I = {}; for (let t = 0; t < 420 && !end; t++) { if (t % 14 === 0) { I = {}; for (const b of ['left', 'right', 'right', 'up', 'down', 'a', 'b', 'x', 'y', 'l', 'r']) if (rnd() < .28) I[b] = 1; } RS.inp.bot = t % 7 ? I : {}; RS.inp.poll(); nd.update(RS.inp); if (t % 60 === 0) nd.draw(g); } k++; } catch (e) { out.push(gm.id + ' ' + it.label + ': ' + e.message); } RS.inp.bot = null; RS.inp.duo = false; } return { k, out }; });
    assert.deepEqual(all.out, []); console.log('PASS ' + all.k + ' Menüeinträge (alle Level und Modi, auch zu zweit) laufen mit Zufallseingaben ohne Fehler');
    const R = await p.evaluate(() => { const run = (i, o, max, bot) => { let r = null; const n = RS.games[i].start(o, { toast() { }, end(x) { r = x; }, next(x) { r = x; } }); for (let k = 0; k < max && !r; k++) { RS.inp.bot = bot(n.dbg); RS.inp.poll(); n.update(RS.inp); } RS.inp.bot = null; return !!r; };
      return [run(1, { tr: 0, lvl: 0 }, 9000, d => { const c = d.me, T = d.T, k = (c.k + 24) % T.N, a = Math.atan2(T.path[k][1] - c.y, T.path[k][0] - c.x) - c.a, q = Math.atan2(Math.sin(a), Math.cos(a)); return { right: q > .05, left: q < -.05 }; }), run(3, { st: 0, df: 1, wp: 2, lv: 3 }, 12000, d => { d.me.hp = 9; return { up: d.boss && d.boss.y < d.me.y - 4, down: d.boss && d.boss.y > d.me.y + 4 }; })]; });
    assert.deepEqual(R, [true, true]); console.log('PASS Rennen und Shooter enden mit Ergebnis'); assert.deepEqual(errs, []); console.log('PASS keine Skriptfehler');
  } catch (e) { console.error('FEHLER', e.message, errs); process.exitCode = 1; } finally { await b.close(); srv.close(); }
})();
