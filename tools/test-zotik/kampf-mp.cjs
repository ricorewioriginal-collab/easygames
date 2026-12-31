// Gefährten haben eigene MP: Anzeige im Rundenkampf, Zauber kosten MP, alte Spielstände (ohne mp) starten voll
const { chromium, ARGS, open, skip, opt, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: false, ctx: { viewport: { width: 960, height: 540 } } }); const res = [], w = ms => p.waitForTimeout(ms);
  const ok = (n, c, i) => { res.push(!!c); console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.lvl = 14; S.fl.naut = 1; for (let n = 2; n <= 4; n++) S.cd[n] = { st: 7, fin: 1, bd: 1, arr: 1, e1: 1, e2: 1, k: 0, b: [0, 0, 0], ord: 0 }; localStorage.setItem('zotik.takt', 'aus'); }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.joinParty('lyra'); Z.joinParty('rovan'); }); await w(600); await skip(p);
  await p.evaluate(() => __zotik.switchWorld(2)); await w(1200); await skip(p);
  await p.evaluate(() => { const Z = __zotik; Z.setCombat('turn'); const e = Z.spawnEnemy('wolf', Z.pl.x + 1.5, Z.pl.z + 1.5); e.st = 'chase'; e.cd = 0; for (let i = 0; i < 40; i++) Z.step(1 / 30, 1); });
  await w(3000);
  const bars = await p.evaluate(() => ({ cards: document.querySelectorAll('#rbh .rb-p .rb-c').length, mp: document.querySelectorAll('#rbh .rb-p .rb-bar.mp').length }));
  ok('MP-Balken für jede Karte der Gruppe', bars.cards >= 3 && bars.mp === bars.cards, JSON.stringify(bars));
  /* Lyra zaubert: Magie ▸ im Menü, MP sinkt (alter Stand: mp fehlt = voll) */
  let used = false, mx = 0, mp1 = 0;
  for (let k = 0; k < 120 && !used; k++) { if (!(await p.evaluate(() => !!__zotik.X.sea))) break; await skip(p);
    const info = await p.evaluate(() => { const h = document.getElementById('dName'); return { n: h ? h.textContent : '', o: [...document.querySelectorAll('#dOpts button')].map(q => q.textContent) }; });
    if (/Lyra/.test(info.n) && info.o.some(t => /Magie/.test(t))) { await p.evaluate(() => { delete __zotik.S().cl.lyra.mp; }); await opt(p, 'Magie'); await skip(p); const o2 = await p.evaluate(() => [...document.querySelectorAll('#dOpts button')].map(q => q.textContent)); ok('Lyra hat Zauber mit MP-Kosten', o2.some(t => /Heilung/.test(t)) && o2.some(t => /MP/.test(t)), o2.join(' | ').slice(0, 140)); await opt(p, 'Heilung (Gruppe)'); await w(2500); mp1 = await p.evaluate(() => __zotik.S().cl.lyra.mp); mx = await p.evaluate(() => 24 + 5 * __zotik.S().cl.lyra.lv); used = true; }
    else if (info.o.some(t => /Angriff/.test(t))) { await opt(p, 'Angriff'); await skip(p); await p.evaluate(() => { const b = document.querySelector('#dOpts button'); if (b && !document.getElementById('dlg').hidden) b.click(); }); await w(1500); }
    else await w(300); }
  ok('Zauber kostet Lyras MP', used && mp1 < mx && mp1 >= mx - 25, mx + ' → ' + mp1);
  ok('keine Fehler', !p.errs.length, [...new Set(p.errs)].join(' | '));
  console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })().catch(e => { console.error(e); process.exit(1); });
