/* Basteln & Deko (js/basteln.js): Äste/Steine aufheben, an Bennos Bastelbank basteln, Deko hinstellen und wieder einpacken, Spielstand.
   Hochformat 390x844. Aufruf: node bunte-insel/tests/basteln.mjs [bild]  (Bild nach /tmp/bi-basteln.png) */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080', BILD = process.argv[2] === 'bild';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html' + (process.env.Q || '')); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.click('#bStart'); await p.waitForTimeout(800);
const b0 = await p.evaluate(() => { const B = __bi.basteln, M = __bi.museum; return { x: B.x, z: B.z, benno: !!B.benno, dest: __bi.DEST.some(d => d.id === 'bastel'), dm: Math.hypot(B.x - M.x, B.z - M.z), r: Math.hypot(B.x, B.z) }; });
ok(b0.benno && b0.r < 140, 'Bastelbank auf der Hauptinsel (' + (b0.x || 0).toFixed(0) + ', ' + (b0.z || 0).toFixed(0) + '), ' + (b0.dm || 0).toFixed(0) + ' m vom Museum');
ok(b0.dest, 'Wohin?-Ziel „Bastelbank“');
/* Äste und Steine erscheinen unter Bäumen und lassen sich aufheben */
await p.evaluate(() => { const b = __bi, T = b.W.trees.find(t => Math.hypot(t.x, t.z) < 120 && Math.hypot(t.x - b.P.x, t.z - b.P.z) > 3) || b.W.trees[0]; b.P.x = T.x + 12; b.P.z = T.z; });
await p.waitForFunction(() => __bi.basteln.dbg.nodes.filter(q => q.on).length >= 3, null, { timeout: 60000 }).catch(() => { });
const pick = await p.evaluate(async () => { const b = __bi, B = b.basteln, q = B.dbg.nodes.find(n => n.on && n.k === 'holz'); if (!q) return { on: B.dbg.nodes.filter(n => n.on).length }; b.save.bastel = { res: { holz: 0, stein: 0 } }; b.P.x = q.x + .8; b.P.z = q.z; await new Promise(r => setTimeout(r, 700)); const n = b.footNow().find(f => /Ast|Benno|einpacken/.test(f.nm || '')) || b.footNow()[0]; const lab = n && (n.ic + ' ' + n.nm); if (n) n.run(); await new Promise(r => setTimeout(r, 300)); return { on: B.dbg.nodes.filter(n => n.on).length, lab, holz: b.save.bastel.res.holz, gone: !q.on }; });
ok(pick.on >= 2, 'Äste/Steine liegen unter Bäumen (' + pick.on + ' sichtbar)');
ok(/Ast aufheben/.test(pick.lab || ''), 'Aktionsknopf: ' + pick.lab);
ok(pick.holz >= 1 && pick.gone, 'Ast aufgehoben → Holz ' + pick.holz);
/* Baum hauen kann einen Ast herunterschütteln */
const shake = await p.evaluate(() => { const b = __bi, T = b.W.trees.find(t => Math.hypot(t.x - b.P.x, t.z - b.P.z) < 40) || b.W.trees[0]; const r0 = Math.random; Math.random = () => .1; try { b.basteln.dbg.nodes.forEach(n => { if (n.k === 'holz') n.on = false; }); b.W.onTreeHit(T); } finally { Math.random = r0; } return b.basteln.dbg.nodes.some(n => n.k === 'holz' && n.on && Math.hypot(n.x - T.x, n.z - T.z) < 3); });
ok(shake, 'Baum hauen schüttelt einen Ast herunter');
/* Basteln an der Bank */
const far = await p.evaluate(() => { const b = __bi; b.save.bastel.res = { holz: 9, stein: 9 }; return b.basteln.craft('bank'); });
ok(far === false, 'weit weg von der Bank: Basteln geht nicht');
const cr = await p.evaluate(async () => { const b = __bi, B = b.basteln, BP = B.dbg.BP; b.P.x = BP.x + Math.sin(Math.atan2(-B.x, -B.z)) * 1.2; b.P.z = BP.z + Math.cos(Math.atan2(-B.x, -B.z)) * 1.2; await new Promise(r => setTimeout(r, 700)); const n = b.footNow().find(f => /Ast|Benno|einpacken/.test(f.nm || '')) || b.footNow()[0]; const lab = n && (n.ic + ' ' + n.nm); if (n) n.run(); await new Promise(r => setTimeout(r, 400));
  const open = !document.getElementById('bastelPanel').hidden, s0 = b.save.stars, btn = document.querySelector('#bastelBox [data-craft="bank"]'); btn && btn.click(); await new Promise(r => setTimeout(r, 300));
  const r1 = { lab, open, stars: b.save.stars - s0, inv: b.save.bastel.inv.bank, holz: b.save.bastel.res.holz };
  const s1 = b.save.stars; B.craft('bank'); r1.again = b.save.stars - s1; r1.inv2 = b.save.bastel.inv.bank;
  b.save.bastel.res = { holz: 0, stein: 0 }; r1.none = B.craft('brunnen'); r1.place = !!document.querySelector('#bastelBox [data-place="bank"]');
  const rect = document.getElementById('bastelBox').getBoundingClientRect(); r1.fit = rect.width <= innerWidth && rect.left >= 0; return r1; });
ok(/Basteln mit Benno/.test(cr.lab || ''), 'Aktionsknopf an der Bank: ' + cr.lab);
ok(cr.open, 'Bastelfenster geht auf');
ok(cr.inv === 1 && cr.holz === 5 && cr.stars === 2, 'Holzbank gebastelt: −4 🪵, +2 ⭐ beim ersten Mal (⭐ ' + cr.stars + ', 🪵 ' + cr.holz + ')');
ok(cr.again === 0 && cr.inv2 === 2, 'zweite Bank: keine Extra-Sterne');
ok(cr.none === false, 'ohne Steine kein Brunnen');
ok(cr.place && cr.fit, 'Deko-Tasche mit „Hinstellen“, Fenster passt ins Hochformat');
if (BILD) await p.screenshot({ path: '/tmp/bi-basteln-panel.png' });
/* Hinstellen und einpacken */
const pl = await p.evaluate(async () => { const b = __bi, B = b.basteln; b.P.x += 25; await new Promise(r => setTimeout(r, 300)); document.querySelector('#bastelBox [data-place="bank"]').click(); await new Promise(r => setTimeout(r, 300));
  const closed = document.getElementById('bastelPanel').hidden, n1 = b.save.bastel.placed.length, inv = b.save.bastel.inv.bank, o = b.save.bastel.placed[0];
  b.P.x = b.P.x + 40; b.P.z = b.P.z; await new Promise(r => setTimeout(r, 200)); b.P.x = o.x + .9; b.P.z = o.z; await new Promise(r => setTimeout(r, 700)); const n = b.footNow().find(f => /einpacken/.test(f.nm || '')) || b.footNow()[0]; const lab = n && (n.ic + ' ' + n.nm);
  return { closed, n1, inv, lab, o }; });
ok(pl.closed && pl.n1 === 1 && pl.inv === 1, 'Holzbank steht draußen, eine bleibt in der Tasche');
ok(/einpacken/.test(pl.lab || ''), 'Aktionsknopf an der Deko: ' + pl.lab);
const saved = await p.evaluate(() => { __bi.saveNow && __bi.saveNow(); return JSON.stringify(__bi.save.bastel); }); ok(/"placed":\[\{"id":"bank"/.test(saved), 'Spielstand save.bastel');
/* nach Neuladen steht die Bank noch da */
await p.reload(); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.waitForTimeout(1500); if (await p.isVisible('#bStart')) await p.click('#bStart'); await p.waitForTimeout(800);
const re = await p.evaluate(async () => { const b = __bi, B = b.basteln, o = b.save.bastel.placed[0]; if (!o) return {}; b.P.x = o.x + .9; b.P.z = o.z; await new Promise(r => setTimeout(r, 700)); const kept = B.dbg.placed.length, n = b.footNow().find(f => /einpacken/.test(f.nm || '')) || b.footNow()[0]; const lab = n && n.nm; if (n) n.run(); await new Promise(r => setTimeout(r, 300)); return { kept, lab, after: b.save.bastel.placed.length, inv: b.save.bastel.inv.bank }; });
ok(re.kept === 1, 'nach Neuladen steht die Bank noch');
ok(re.after === 0 && re.inv === 2, 'eingepackt → wieder in der Tasche (' + re.inv + ')');
/* Spaß-Menü-Eintrag */
const fun = await p.evaluate(() => { __bi.doFun('deko'); const o = !document.getElementById('bastelPanel').hidden; __bi.basteln.close(); return o; }); ok(fun, 'Spaß-Menü „Basteln & Deko“ öffnet die Tasche');
if (BILD) { await p.evaluate(async () => { const b = __bi, B = b.basteln; b.save.bastel.inv = { bank: 1, laterne: 1, kuebel: 1, feuer: 1, brunnen: 1, pilz: 1, vogel: 1 }; const BP = B.dbg.BP, f = Math.atan2(-B.x, -B.z); b.P.x = BP.x + Math.sin(f) * 9; b.P.z = BP.z + Math.cos(f) * 9; b.P.h = f + Math.PI; for (const [id, da] of [['brunnen', 0], ['laterne', .9], ['kuebel', -.9], ['feuer', 1.5], ['pilz', -1.5], ['vogel', 2.2]]) { const h0 = b.P.h; b.P.h = h0 + da; B.place(id); b.P.h = h0; } b.P.x += Math.sin(f) * 4; b.P.z += Math.cos(f) * 4; b.cam.yaw = f; b.cam.idle = 0; b.cam.pitch = .35; const t = document.getElementById('toast'); if (t) t.style.display = 'none'; }); await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/bi-basteln.png' }); }
ok(!errs.length, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'Alles gut ✅'); process.exit(fails ? 1 : 0);
