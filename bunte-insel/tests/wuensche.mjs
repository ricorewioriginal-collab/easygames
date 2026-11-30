/* Bewohner-Wünsche (js/wuensche.js): 3 Wünsche am Tag, Gedankenblasen, Übergabe beim Ansprechen, Sterne, Freundschaft, Tagesbonus.
   Hochformat 390x844. Aufruf: node bunte-insel/tests/wuensche.mjs [bild]  (Bild nach /tmp/bi-wunsch.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.click('#bStart'); await p.waitForTimeout(800);
const T = await p.evaluate(() => __bi.wuensche.today()); ok(T.length === 3 && new Set(T.map(w => w.n)).size === 3, '3 Wünsche von 3 Bewohnern: ' + T.map(w => w.n + '→' + w.icon).join(', '));
await p.waitForFunction(() => __bi.wuensche.bubbles() === 3, null, { timeout: 30000 }).catch(() => {}); ok(await p.evaluate(() => __bi.wuensche.bubbles()) === 3, 'Gedankenblasen über den 3 Köpfen');
const r = await p.evaluate(async () => {
  const b = __bi, W = b.wuensche, L = W.today(), sl = ms => new Promise(r => setTimeout(r, ms)), out = {}; b.save.sammel = b.save.sammel || {}; for (const g of ['fish', 'bug', 'dig']) b.save.sammel[g] = {};
  const npc = name => b.npcs ? null : null, find = name => (b.town.folk || []).find(n => n.p && n.p.name === name);
  const n0 = find(L[0].n); b.P.x = n0.x + 1.5; b.P.z = n0.z; const s0 = b.save.stars; b.talkNpc(n0); await sl(300); out.ask = document.body.innerText.includes('wünsche'); out.askStars = b.save.stars - s0; out.stillOpen = !!W.wishOf(L[0].n); out.dlgTxt = (document.getElementById('dlg') || document.body).innerText.slice(0, 300); b.dlg().close();
  for (const w of L) b.save.sammel[w.g][w.id] = (b.save.sammel[w.g][w.id] | 0) + 1;
  const h0 = b.freunde.hearts ? 0 : 0, p0 = JSON.stringify((b.save.friends || {})[L[0].n] || {}), s1 = b.save.stars; b.talkNpc(n0); await sl(300); out.thanks = document.body.innerText.includes('gewünscht'); out.giveStars = b.save.stars - s1; out.friend = JSON.stringify((b.save.friends || {})[L[0].n] || {}) !== p0; b.dlg().close();
  out.again = W.wishOf(L[0].n); const s2 = b.save.stars; for (const w of L.slice(1)) { const n = find(w.n); b.talkNpc(n); await sl(200); b.dlg().close(); } out.rest = b.save.stars - s2; out.sticker = (b.save.stk || []).includes('wunscherfueller'); out.log = W.log();
  return out; });
ok(r.ask && r.stillOpen && r.askStars <= 2, 'ohne Fang: Bewohner sagt, was er sich wünscht, Wunsch bleibt offen (' + r.dlgTxt.replace(/\n/g, ' ').slice(0, 140) + ')');
ok(r.thanks && r.giveStars >= 3 && r.friend, 'mit Fang: Übergabe, +' + r.giveStars + ' ⭐, Freundschaft steigt');
ok(!r.again, 'erfüllter Wunsch ist weg');
ok(r.rest >= 3 + 3 + 5 && r.sticker, 'alle 3 erfüllt: Tagesbonus + Sticker „Wunscherfüller“ (+' + r.rest + ' ⭐)');
ok(r.log && /3 von 3/.test(r.log.count), 'Aufgaben-Log: ' + (r.log && r.log.count));
await p.waitForFunction(() => __bi.wuensche.bubbles() === 0, null, { timeout: 30000 }).catch(() => {}); ok(await p.evaluate(() => __bi.wuensche.bubbles()) === 0, 'Blasen verschwinden nach dem Erfüllen');
if (BILD) { await p.evaluate(() => { const b = __bi; b.save.wish = {}; }); await p.waitForFunction(() => __bi.wuensche.bubbles() > 0, null, { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => { const b = __bi, w = b.wuensche.today()[0], n = b.town.folk.find(q => q.p && q.p.name === w.n); n.wait = 999; b.P.x = 40; b.P.z = 61; n.x = 40.5; n.z = 57; n.c.group.position.set(n.x, 0, n.z); n.h = 0; n.c.group.rotation.y = 0; b.cam.yaw = 0; b.cam.idle = 0; b.cam.pitch = .2; const t = document.getElementById('toast'); if (t) t.style.display = 'none'; }); await p.waitForTimeout(3000); await p.screenshot({ path: '/tmp/bi-wunsch.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
