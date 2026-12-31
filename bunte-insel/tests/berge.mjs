/* Natürliche Berge (js/berge.js): jeder begehbare Hügel der alten Inseln ist aus fast allen Richtungen zu Fuß erreichbar (am Holzsteg der Wunschinsel ist eine Seite zu), Kuppe und Fuß stimmen, der gezeichnete Boden passt,
   der Wasserfall-Hügel (js/bachtal.js) findet seinen Platz. Aufruf: node bunte-insel/tests/berge.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await browser.newPage({ viewport: { width: 300, height: 200 } }); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.route(/googleapis|\/cloud\//, r => r.abort());
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
await p.goto(BASE + '/bunte-insel/index.html?hq=0'); await p.waitForFunction(() => window.__bi, null, { timeout: 90000 }); await p.evaluate(() => document.getElementById('bStart').click()); await p.waitForTimeout(800);
const r = await p.evaluate(() => {
  const b = __bi, W = b.W, out = [], Z = BI.ZOTIK, H = Z.hill;
  const pruef = (name, at, h, S) => {
    let hin = 0, steil = 0; const top = h.tiers * h.step;
    for (let k = 0; k < 24; k++) { const w = k / 24 * Math.PI * 2, pos = d => at(h.a + Math.sin(w) * d, h.b + Math.cos(w) * d); let d = h.r0 + .6, y = 0;
      while (d > 0) { const q = pos(d - .12 / S); if (W.stepWall(q.x, q.z, y)) break; const g = W.groundY(q.x, q.z, y + 1); steil = Math.max(steil, g - y); y = g; d -= .12 / S; if (y >= top * S - .05) { hin++; break; } } }
    const m = at(h.a, h.b), f = at(h.a + h.r0 + .5, h.b); out.push({ name, hin, oben: Math.abs(W.groundY(m.x, m.z) - top * S) < .02, fuss: W.groundY(f.x, f.z) < 1.2 });
  };
  for (const [n, O] of [['Märchenland', BI.MAERCHEN], ['Schlüsselland', BI.SCHLUESSEL], ['Wunschinsel', BI.WUNSCH]]) O.hills.forEach((h, i) => pruef(n + ' ' + (i + 1), O.at, h, 1));
  pruef('Zotik', (a, c) => ({ x: Z.x + a * Z.S, z: Z.z + c * Z.S }), { a: H.x, b: H.z, r0: H.R, tiers: H.tiers, step: 1, dr: 4 }, Z.S);
  const D = b.bachtal.dbg, sp = W.spots.splitter || [];
  return { out, bach: !!D, bachOben: D ? W.groundY(D.spring.x, D.spring.z) : 0, splitter: sp.length === 3 && sp.every(s => Math.abs(W.groundY(s.x, s.z) - s.y) < .02 && s.y > .5) };
});
for (const h of r.out) ok(h.hin >= 19 && h.oben && h.fuss, h.name + ': aus ' + h.hin + ' von 24 Richtungen begehbar, Kuppe und Fuß auf richtiger Höhe');
ok(r.bach && Math.abs(r.bachOben - 3.2) < .01, 'Wasserfall-Hügel am See ist da und oben begehbar'); ok(r.splitter, 'Splitter am Schleier-Turm liegen auf dem Boden');
ok(!errs.length, 'keine Seitenfehler ' + errs.slice(0, 2).join(' | ')); await browser.close(); process.exit(fails ? 1 : 0);
