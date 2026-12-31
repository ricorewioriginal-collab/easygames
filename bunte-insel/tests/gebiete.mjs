/* Neue Gebiete (js/gebiete.js): jedes Gebiet ist zu Fuß von seiner Welt aus erreichbar, Gipfel, Fahrt, Riesenrad und alle Fundstücke ebenso;
   Fahrten laufen durch, Belohnungen werden gespeichert, Speicher wird wieder frei.   Aufruf: node bunte-insel/tests/gebiete.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await browser.newContext({ locale: 'de-DE', viewport: { width: 390, height: 300 } })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 4).join(' ').slice(0, 500)));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
await p.goto(BASE + '/bunte-insel/index.html?hq=0'); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.evaluate(() => document.getElementById('bStart').click()); await p.waitForTimeout(800);
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
const w = await p.evaluate(() => { /* Suche zu Fuß: Schritt .6 m, höchstens .65 m Stufe; mit Sprung 1.3 m */
  const W = __bi.W, out = [];
  for (const G of BI.GEBIETE) { const aus = Math.hypot(G.bridge.mx - G.x, G.bridge.mz - G.z) + G.bridge.L / 2 + 4; /* Start auf der Nachbarinsel vor der Brücke */
    const lauf = hop => { const S = .6, key = (a, b) => a + ',' + b, seen = new Map(), q = [[0, -Math.round(aus / S), 0]]; { const c = G.at(0, q[0][1] * S); q[0][2] = Math.max(0, W.groundY(c.x, c.z, 1)); }
      seen.set(key(q[0][0], q[0][1]), [q[0][2]]); for (let i = 0; i < q.length; i++) { const [a, b, y] = q[i]; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const na = a + da, nb = b + db, u = na * S, v = nb * S; if (v < -aus - 3 || Math.hypot(u, v) > G.R + 14 && Math.abs(u) > 6) continue; const c = G.at(u, v), h = W.groundY(c.x, c.z, y + (hop ? .65 : 0)); if (h < -.02 || h > y + (hop ? 1.3 : .65)) continue;
        const l = seen.get(key(na, nb)); if (l && l.some(z => Math.abs(z - h) < .5)) continue; const r = W.resolve(c.x, c.z, .35, {}, Math.max(y, h) > .3 ? Math.max(y, h) : undefined); if (Math.hypot(r.x - c.x, r.z - c.z) > .2) continue; if (l) l.push(h); else seen.set(key(na, nb), [h]); q.push([na, nb, h]); } }
      return (u, v, y, d) => { for (const [k, l] of seen) { const [a, b] = k.split(',').map(Number); if (Math.hypot(a * S - u, b * S - v) < d && l.some(z => Math.abs(z - y) < 2)) return true; } return false; }; };
    const A = lauf(false), B = lauf(true), g = G.gipfel, r = { w: G.welt, n: G.fundort.length };
    r.tor = A(0, -26, G.hoehe(0, -26), 1.2); r.gipfel = A(g.u, g.v - 2.6, G.hoehe(g.u, g.v - 2.6), 2); r.fahrt = A(G.start[0], G.start[2], G.hoehe(G.start[0], G.start[2]), 2); r.rad = !G.rad || A(G.rad.u, G.rad.v - 3.4, 0, 2.2);
    r.zuFuss = []; r.nie = []; G.fundort.forEach((q, i) => { const c = G.lok(q.x, q.z); if (!A(c.u, c.v, q.y, 1.4)) (B(c.u, c.v, q.y, 1.4) ? r.zuFuss : r.nie).push(i + '@' + c.u.toFixed(0) + '/' + c.v.toFixed(0) + '/' + q.y.toFixed(1)); });
    out.push(r); }
  return out; });
ok(w.length === 19, '19 Gebiete, für jede Welt eins'); for (const r of w) ok(r.tor && r.gipfel && r.fahrt && r.rad && r.n === 8 && !r.nie.length, r.w + ': Brücke ' + r.tor + ', Gipfel ' + r.gipfel + ', Fahrt ' + r.fahrt + ', Riesenrad ' + r.rad + ', Fundstücke ' + (r.n - r.nie.length) + '/8' + (r.zuFuss.length ? ' (mit Sprung: ' + r.zuFuss + ')' : '') + (r.nie.length ? ' NICHT ERREICHBAR ' + r.nie : ''));
if (!process.env.NURWEG) {
/* echte Fahrten: Achterbahn, Riesenrad, Seilbahn, Rutsche */
for (const [id, art] of [['PARK', 'fahrt'], ['CITY', 'rad'], ['CITY', 'fahrt'], ['RAINBOW', 'fahrt']]) {
  const r = await p.evaluate(async ([id, art]) => { const G = BI.GEBIETE.byWelt(id), K = __bi.gebiete, P = __bi.P, c = art === 'rad' ? G.at(G.rad.u, G.rad.v - 3.4) : G.at(G.start[0], G.start[2]); P.veh = null; P.x = c.x; P.z = c.z; P.y = __bi.W.groundY(c.x, c.z); await new Promise(r => setTimeout(r, 900)); const n = K.near(); if (!n) return { near: false }; let knopf = false; for (let i = 0; i < 40 && !knopf; i++) { knopf = [...document.querySelectorAll('button')].some(e => e.getClientRects().length && e.textContent.includes(n.label[1])); if (!knopf) await new Promise(r => setTimeout(r, 100)); } const x0 = P.x, z0 = P.z; K.act(n); let hi = 0, weit = 0; const t0 = performance.now(); while (K.busy() && performance.now() - t0 < 100000) { await new Promise(r => setTimeout(r, 60)); hi = Math.max(hi, P.y); weit = Math.max(weit, Math.hypot(P.x - x0, P.z - z0)); } return { knopf, near: n.k, fertig: !K.busy(), hi, weit, y: P.y - __bi.W.groundY(P.x, P.z, P.y + 1), auf: G.lok(P.x, P.z) }; }, [id, art]);
  ok(r.knopf && r.near === art && r.fertig && r.weit > 8 && Math.abs(r.y) < 1.5, id + ' ' + art + ': ' + JSON.stringify(r)); }
const b = await p.evaluate(async () => { const G = BI.GEBIETE.byWelt('PARK'), K = __bi.gebiete, P = __bi.P, W = __bi.W, warte = ms => new Promise(r => setTimeout(r, ms)), o = {}; const hin = async (u, v) => { const c = G.at(u, v); P.x = c.x; P.z = c.z; P.y = W.groundY(c.x, c.z); await warte(500); };
  await hin(G.gipfel.u, G.gipfel.v - 2.6); const n = K.near(); o.blick = n && n.k; K.act(n); const s = __bi.save.geb; o.gipfel = s.g.PARK; o.entdeckt = s.v.PARK; for (const q of G.fundort.slice()) { P.x = q.x; P.z = q.z; P.y = q.y; await warte(350); } o.fund = (s.s.PARK || []).length;
  const q = G.pads[0]; await hin(q[0], q[1]); P.y += 1.5; let hi = 0; for (let i = 0; i < 25; i++) { await warte(80); hi = Math.max(hi, P.y - G.hoehe(q[0], q[1])); } o.sprung = hi;
  o.ziel = BI.GEBIETE.every(g => __bi.DEST.some(d => d.id === g.id)); o.log = K.log().rows.length; const vor = BI.GEBIETE.filter(g => g.grp).length; P.x = 0; P.z = 30; P.y = 0; await warte(1500); o.frei = !BI.GEBIETE.some(g => g.grp && Math.hypot(g.x, g.z - 30) > 430); o.vor = vor; return o; });
ok(b.blick === 'blick' && b.gipfel && b.entdeckt, 'Gipfelblick und Entdeckung gespeichert'); ok(b.fund === 8, 'Alle Fundstücke im Park eingesammelt (' + b.fund + ')'); ok(b.sprung > 2.2, 'Sprungpolster schleudert hoch (' + b.sprung.toFixed(1) + ' m)'); ok(b.ziel && b.log === 5, 'Ziele im 🧭-Menü und Logbuch'); ok(b.frei, 'Weit entfernte Gebiete geben den Speicher frei');
}
ok(!errs.length, 'Keine Skriptfehler ' + errs.slice(0, 3).join(' | ')); await browser.close(); console.log(fails ? '\n' + fails + ' FEHLER' : '\nAlles gut ✅'); process.exit(fails ? 1 : 0);
