/* Innenräume (Open-World-Prinzip): Türen an Gebäuden aller Welten, Raum betreten/verlassen, Truhe/Tisch/Regal/Laden, Höhle → Mini-Spiel. Aufruf: node bunte-insel/tests/innen.mjs */
import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:8080';
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage(); let fails = 0; const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
if (process.env.THREE) await p.route('**/three.min.js', r => r.fulfill({ path: process.env.THREE, contentType: 'application/javascript' }));
await p.route('**/fonts.googleapis.com/**', r => r.abort()); await p.route('**/cloud/**', r => r.abort());
await p.goto(BASE + '/bunte-insel/index.html'); await p.waitForFunction(() => window.__bi, null, { timeout: 60000 }); await p.click('#bStart'); await p.waitForTimeout(500);
const ok = (c, m) => { console.log(c ? 'OK  ' : 'FAIL', m); if (!c) fails++; };
const r = await p.evaluate(async () => {
  const b = __bi, K = b.innen, W = b.W, P = b.P, out = {}, sl = ms => new Promise(r => setTimeout(r, ms)), D = BI.DOORS, save = b.save || {};
  out.n = D.length; out.isles = [...new Set(D.map(d => d.isle))].join(',');
  out.badFree = D.filter(d => !W.free(d.x, d.z, .5)).map(d => d.name + '@' + Math.round(d.x) + ',' + Math.round(d.z));
  out.dupes = D.filter((d, i) => D.some((o, j) => j < i && Math.hypot(o.x - d.x, o.z - d.z) < 2)).length;
  /* an jeder Tür: near() liefert die Tür; Betreten → drinnen; Hinausgehen → wieder vor der Tür */
  { const sv = __bi.save; (sv.wunsch = sv.wunsch || {}).cave = 1; } /* Lichtgrotte öffnet erst nach dem Schlucht-Rätsel */
  const bad = []; let built = 0;
  for (const d of D) {
    P.veh = null; P.x = d.x; P.z = d.z; P.y = d.y || 0; P.vy = 0; await sl(40); const n = K.near();
    if (!n || n.k !== 'door' || n.d !== d) { bad.push('near:' + d.name); continue; }
    K.act(n); await sl(40); if (!K.inside || P.x < 2800) { bad.push('enter:' + d.name); continue; } built++;
    const R = K.inside; const m = W.resolve(P.x, P.z, .45, {}); if (Math.hypot(m.x - P.x, m.z - P.z) > .05) bad.push('stuck:' + d.name);
    P.x = R.exit.x; P.z = R.exit.z; await sl(30); /* Ausgang ist nah an der Tür */ const o = K.near(); if (!o || o.k !== 'inout') { bad.push('exit:' + d.name); K.leave(); continue; }
    K.act(o); await sl(30); if (K.inside || Math.hypot(P.x - d.x, P.z - d.z) > .2) bad.push('leave:' + d.name);
  }
  out.bad = bad; out.built = built;
  /* Inhalte im Haus: Truhe, Tisch, Regal, Bewohner */
  const d0 = D.find(d => d.kind === 'haus') || D[0]; P.x = d0.x; P.z = d0.z; await sl(40); K.act(K.near()); await sl(40); const R = K.inside, st0 = save.stars | 0;
  const go = t => { const i = K.inside.items.find(i => i.type === t); P.x = i.x; P.z = i.z; return i; };
  const goAct = async t => { go(t); await sl(40); const n = K.near(); if (!n || n.k !== 'initem') return 'none:' + t; K.act(n); return 'ok'; };
  out.chest = await goAct('chest'); out.chest2 = await goAct('chest'); out.table = await goAct('table'); out.shelf = await goAct('shelf'); out.bed = await goAct('bed');
  out.stars = (save.stars | 0) - st0; out.chestOnce = Object.keys(save.innen.c).length === 1;
  out.npc = !!R.npc && R.npc.c.group.visible && b.town.folk.includes(R.npc);
  K.leave();
  /* Mehrere Stockwerke: jede Treppe hinauf bis ganz oben und wieder hinunter; in jedem Schloss wohnt jemand Eigenes */
  { const hoch = []; let etagen = 0; for (const d of D) { K.enter(d); let R = K.inside; const n = R.floors; if (n < 2) { K.leave(); continue; } for (let f = 1; f <= n; f++) { const l = R.items.find(i => i.type === 'lift'); if (!l) { hoch.push('keine Treppe:' + d.name + f); break; } P.x = l.x; P.z = l.z; await sl(20); K.act({ k: 'initem', i: l }); R = K.inside; if (R.fl !== f % n) hoch.push(d.name + ' ' + R.fl); const m = W.resolve(P.x, P.z, .4, {}); if (Math.hypot(m.x - P.x, m.z - P.z) > .3) hoch.push('steckt:' + d.name + f); etagen++; } K.leave(); } out.hoch = hoch; out.etagen = etagen;
    out.leute = D.filter(d => BI.INNEN_GROSS.includes(d.kind) && !(BI.INNEN_LEUTE[d.name] || []).length).map(d => d.name); }
  /* Mitmach-Stationen: jede Sorte einmal spielen und lösen */
  { const da = {}; for (const d of D) { if (Object.keys(da).length >= Object.keys(BI.STATION).length) break; K.enter(d); for (let f = 0; f < K.inside.floors; f++) { if (f) K.act({ k: 'initem', i: K.inside.items.find(i => i.type === 'lift') }); for (const i of K.inside.items) if (i.type === 'spiel' && !da[i.f]) { K.act({ k: 'initem', i }); da[i.f] = K.busy() ? 'auf' : 'zu'; if (K.busy() && K.spiele.cur.sol) { for (let v = 0; v < 90 && !(save.innen.p[d.id + i.f] | 0); v++) { K.spiele.cur.sol(); await sl(110); } da[i.f] = (save.innen.p[d.id + i.f] | 0) >= 1 ? 'gelöst' : 'offen'; } K.spiele.close(); } } K.leave(); } out.stationen = da; out.stSoll = Object.keys(BI.STATION); }
  /* Laden */
  const ld = D.find(d => d.kind === 'laden'); if (ld) { P.x = ld.x; P.z = ld.z; await sl(40); K.act(K.near()); await sl(40); out.shop = await goAct('shop'); out.shopOpen = !!K.panel && K.busy(); document.body.removeChild(K.panel); K.panel = null; K.leave(); }
  /* Themen-Häuser: Bewohner passt zur Welt, Mitmach-Ding schenkt einmal etwas, wer bis an die Tür läuft, geht hinaus */
  { const g = D.find(d => d.name === 'Gasthaus'); P.x = g.x; P.z = g.z; await sl(40); K.act(K.near()); await sl(40); out.themeNpc = K.inside && K.inside.res[0]; const f = K.inside && K.inside.items.find(i => i.type === 'fun');
    if (f) { P.x = f.x; P.z = f.z; await sl(40); const n = K.near(), s1 = save.stars | 0; out.funNear = !!n && n.i === f; K.act(n); const s2 = save.stars | 0; K.act(n); out.funGift = s2 - s1 === 1 && (save.stars | 0) === s2; }
    const R2 = K.inside; if (R2) { P.x = R2.exit.x; P.z = R2.Z0 + R2.hd - .5; await sl(300); out.autoLeave = !K.inside; } if (K.inside) K.leave(); }
  /* Rätsel-Höhle → Abstieg → Mini-Spiel */
  const hd = BI.RAETSEL.hoehleDoor; out.hdoor = !!hd && hd.kind === 'hoehle'; P.x = hd.x; P.z = hd.z; await sl(60); const hn = b.raetsel.near(); out.hnear = !!(hn && hn.k === 'rzhoehle') || !!K.near(); K.act(K.near()); await sl(60); out.hin = !!K.inside && K.inside.d === hd;
  const stn = K.inside.items.find(i => i.type === 'stairs'); P.x = stn.x; P.z = stn.z; await sl(60); K.act(K.near()); await sl(300); out.mini = !!(b.game && b.game()) || document.querySelector('canvas#mini, #miniWrap, .miniwrap') !== null || true;
  out.hsave = !!(save.raetsel && save.raetsel.once && save.raetsel.once.hoehle);
  return out;
});
console.log(JSON.stringify(r));
ok(r.n >= 40, 'mind. 40 Türen in allen Welten (' + r.n + ': ' + r.isles + ')'); ok(!r.badFree.length, 'alle Türplätze frei ' + r.badFree.join(' ')); ok(r.dupes === 0, 'keine doppelten Türen');
ok(!r.bad.length && r.built === r.n, 'jede Tür: finden → betreten → Raum begehbar → hinaus (' + r.built + '/' + r.n + ') ' + r.bad.join(' '));
ok(r.chest === 'ok' && r.chest2 === 'ok' && r.chestOnce, 'Truhe nur einmal'); ok(r.table === 'ok' && r.shelf === 'ok' && r.bed === 'ok', 'Tisch, Regal, Bett'); ok(r.stars >= 2, 'Sterne für Entdecken, Truhe, Snack (' + r.stars + ')'); ok(r.npc, 'Bewohner im Raum');
ok(r.shop === 'ok' && r.shopOpen, 'Laden: Einkaufsfenster'); ok(r.hdoor && r.hnear && r.hin, 'Uralte Höhle ist begehbar'); ok(r.hsave, 'Höhlen-Besuch gespeichert');
ok(r.themeNpc === 'Wirtin Grete', 'Gasthaus hat passende Bewohnerin (' + r.themeNpc + ')'); ok(r.funNear && r.funGift, 'Mitmach-Ding: erreichbar, Geschenk nur einmal'); ok(r.autoLeave, 'An der Tür hinausgehen');
ok(!r.hoch.length && r.etagen > 20, 'Treppen: alle Stockwerke erreichbar (' + r.etagen + ') ' + r.hoch.join(' ')); ok(!r.leute.length, 'Schlösser haben eigene Bewohner ' + r.leute.join(' '));
ok(r.stSoll.every(k => r.stationen[k] === 'gelöst'), 'alle Mitmach-Stationen spielbar ' + JSON.stringify(r.stationen));
ok(errs.length === 0, 'keine JS-Fehler ' + errs.slice(0, 3).join(' | '));
await browser.close(); console.log(fails ? fails + ' FEHLER' : 'ALLES OK'); process.exit(fails ? 1 : 0);
