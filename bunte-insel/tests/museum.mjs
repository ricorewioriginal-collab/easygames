/* Inselmuseum (js/museum.js): Ida nimmt Fänge/Funde aus dem Sammelbuch an, stellt sie aus, gibt Sterne und Tipps; Wohin-Ziel, Aufgaben-Log.
   Hochformat 390x844. Aufruf: node bunte-insel/tests/museum.mjs [bild]  (Bild nach /tmp/bi-museum.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.click('#bStart'); await p.waitForTimeout(800);
const m = await p.evaluate(() => { const M = __bi.museum; return { x: M.x, z: M.z, ida: !!M.ida, dest: __bi.DEST.some(d => d.id === 'museum'), r: Math.hypot(M.x, M.z) }; });
ok(m.ida && m.r < 140, 'Museum steht auf der Hauptinsel (' + m.x.toFixed(0) + ', ' + m.z.toFixed(0) + ')');
ok(m.dest, 'Wohin?-Ziel „Inselmuseum“');
/* Ohne Fänge: Ida gibt einen Tipp, keine Sterne */
const tip = await p.evaluate(async () => { const b = __bi, M = b.museum, I = M.dbg.IP; b.save.sammel = { fish: {}, bug: {}, dig: {} }; b.P.x = I.x + Math.sin(Math.atan2(-M.x, -M.z)) * 2; b.P.z = I.z + Math.cos(Math.atan2(-M.x, -M.z)) * 2; await new Promise(r => setTimeout(r, 800)); const n = b.footNow()[0]; const s0 = b.save.stars; if (n) n.run(); await new Promise(r => setTimeout(r, 600)); return { label: n && (n.ic + ' ' + n.nm), s: b.save.stars - s0, txt: document.body.innerText }; });
ok(/Ida/.test(JSON.stringify(tip.label)), 'Aktionsknopf am Museum: ' + JSON.stringify(tip.label));
ok(tip.s === 0 && /Tipp/.test(tip.txt), 'ohne Fänge: Ida gibt einen Tipp, keine Sterne');
await p.evaluate(() => { const d = document.getElementById('dlgNext') || document.querySelector('#dlg button'); for (let i = 0; i < 4; i++) d && d.click && d.click(); });
/* Mit Fängen: spenden, ausstellen, Sterne */
const don = await p.evaluate(async () => { const b = __bi, M = b.museum; b.save.sammel.fish = { blubb: 1, delfi: 1, mondwal: 1 }; b.save.sammel.bug = { punkti: 1, brummi: 1 }; b.save.sammel.dig = { muschel: 1 }; const s0 = b.save.stars; M.act(); await new Promise(r => setTimeout(r, 500)); const r1 = { s: b.save.stars - s0, n: M.count(), shown: M.dbg.shown.fish.length + M.dbg.shown.bug.length + M.dbg.shown.dig.length };
  const s1 = b.save.stars; M.act(); r1.again = b.save.stars - s1; r1.log = M.log(); return r1; });
ok(don.n === 6 && don.shown === 6, '6 Stücke gespendet und ausgestellt (' + don.shown + ' Bilder im Museum)');
ok(don.s === 1 + 3 + 3 + 1 + 1 + 1, 'Sterne: normal +1, selten +3 (bekommen: ' + don.s + ')');
ok(don.again === 0, 'doppelt spenden geht nicht');
ok(don.log && /6 von/.test(don.log.count), 'Aufgaben-Log: ' + (don.log && don.log.count));
const saved = await p.evaluate(() => { __bi.saveNow && __bi.saveNow(); return JSON.stringify(__bi.save.museum); }); ok(/mondwal/.test(saved), 'Spielstand save.museum');
if (BILD) { await p.evaluate(() => { const b = __bi, M = b.museum, f = Math.atan2(-M.x, -M.z); b.P.x = M.x + Math.sin(f) * 15; b.P.z = M.z + Math.cos(f) * 15; b.cam.yaw = f; b.cam.idle = 0; b.cam.pitch = .35; const t = document.getElementById('toast'); if (t) t.style.display = 'none'; }); await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/bi-museum.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
