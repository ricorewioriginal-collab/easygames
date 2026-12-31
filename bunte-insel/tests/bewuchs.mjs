/* Bewuchs (js/bewuchs.js): jede Welt ist bewachsen, nichts steht auf Wegen, vor Türen, auf Bewohnern oder Zielen, Bauplatz und Spielfeld bleiben frei, immer dieselben Stellen.
   Aufruf: node bunte-insel/tests/bewuchs.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await browser.newContext({ locale: 'de-DE', viewport: { width: 390, height: 300 } })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
await p.goto(BASE + '/bunte-insel/index.html?hq=1'); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.evaluate(() => document.getElementById('bStart').click()); await p.waitForTimeout(800);
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
const r = await p.evaluate(() => {
  const K = __bi.bewuchs.K, W = __bi.W, o = { n: {}, baum: {}, tuer: [], ziel: [], leute: [], weg: 0, feld: 0, ms: 0 }, alle = []; const wahl = new Set();
  const t0 = performance.now(); let z = 0; for (const q of [...K.INS, { k: 'MAIN', x: 0, z: 0, R: 150 }]) { let n = 0, b = 0; for (let i = Math.floor((q.x - q.R) / 20); i <= (q.x + q.R) / 20; i++) for (let j = Math.floor((q.z - q.R) / 20); j <= (q.z + q.R) / 20; j++) { if (wahl.has(i + ',' + j)) continue; wahl.add(i + ',' + j); z++; const L = K.feld.get(i + ',' + j) || K.belegen(i, j); K.feld.set(i + ',' + j, L); n += L.length; b += L.filter(e => e.f).length; alle.push(...L); } o.n[q.k] = n; o.baum[q.k] = b; } o.ms = (performance.now() - t0) / z;
  const nah = (x, y, d) => alle.find(e => e.f && Math.hypot(e.x - x, e.z - y) < d);
  (BI.DOORS || []).forEach((d, i) => { const e = nah(d.x, d.z, 1.6); if (e) o.tuer.push(i + ':' + (d.name || d.id) + ' ' + e.key); });
  for (const d of __bi.DEST) { let a = d; try { a = d.at ? d.at() : d; } catch (e) { continue; } if (a && nah(a.x, a.z, 1)) o.ziel.push(d.id); }
  const F = BI.FUSSBALL.pitch; o.feld = alle.filter(e => Math.abs(e.x - F.x) < F.HX && Math.abs(e.z - F.z) < F.HZ).length; o.weg = alle.filter(e => Math.hypot(e.x - BI.CITY.x, e.z - BI.CITY.z) > BI.CITY.R && W.onRoad(e.x, e.z)).length; o.bau = alle.filter(e => Math.hypot(e.x - BI.BAULAND.x, e.z - BI.BAULAND.z) < BI.BAULAND.R - 45).length; return o; });
for (const k in r.n) if (k !== 'ZOTIK' && k !== 'RADIO') /* eigene, schon dichte Bepflanzung */ ok(r.n[k] >= 12, k + ': ' + r.n[k] + ' Pflanzen, davon ' + r.baum[k] + ' Bäume und Felsen');
ok(!r.tuer.length, 'Türen frei ' + r.tuer.slice(0, 5)); ok(!r.ziel.length, 'Ziele frei ' + r.ziel); ok(!r.weg && !r.feld && !r.bau, 'Straßen, Fußballfeld und Bauplatz frei (' + [r.weg, r.feld, r.bau] + ')'); ok(r.ms < 8, 'Feld belegen dauert ' + r.ms.toFixed(1) + ' ms');
const s = await p.evaluate(async () => { const P = __bi.P, W = BI.WALD; P.x = W.x + 25; P.z = W.z + 25; await new Promise(r => setTimeout(r, 4000)); return { n: __bi.bewuchs.K.n }; }); ok(s.n > 40, 'Im Wald werden ' + s.n + ' Pflanzen gezeigt');
ok(!errs.length, 'Keine Skriptfehler ' + errs.slice(0, 3)); await browser.close(); console.log(fails ? '\n' + fails + ' FEHLER' : '\nAlles gut ✅'); process.exit(fails ? 1 : 0);
