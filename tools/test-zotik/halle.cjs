// Halle der 100: neue Arena (Säulenring, Tor, Rang-Kristalle), Prüfung mit Anzeige, Rang-Leuchten, Kollision
//   node tools/test-zotik/halle.cjs [Bilder-Ordner]
const { chromium, ARGS, open, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: !!process.argv[2] }); const res = [], D = process.argv[2];
  const ok = (n, pass, i) => { res.push(pass); console.log(`${pass ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  const cam = (dx, dz, yaw, pitch, dist) => p.evaluate(([dx, dz, yaw, pitch, dist]) => { const Z = __zotik; Z.pl.x = Z.HALL.x + dx; Z.pl.z = Z.HALL.z + dz; Z.pl.y = Z.hgt(Z.pl.x, Z.pl.z); Z.camSet(yaw, pitch, dist); }, [dx, dz, yaw, pitch, dist]);
  const shot = async n => { if (!D) return; await p.waitForTimeout(2500); await p.screenshot({ path: `${D}/${n}.png` }); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.lvl = 30; S.hp = 9999; S.hall = 30; }); await intro(p); await p.evaluate(() => __zotik.switchWorld(11)); await p.waitForTimeout(800);
  const a = await p.evaluate(() => { const Z = __zotik, [hx, hz] = [Z.HALL.x, Z.HALL.z]; return { hx, hz, int: !!Z.INT.find(i => i.name === 'Halle der 100'), col: Z.COL.filter(c => Math.hypot(c.x - hx, c.z - hz) > 12 && Math.hypot(c.x - hx, c.z - hz) < 16).length }; });
  ok('Halle steht, Säulenring hat Kollision', a.int && a.col > 20, JSON.stringify(a));
  await p.evaluate(() => { const Z = __zotik; document.getElementById('hud'); Z.pl.x = Z.HALL.x; Z.pl.z = Z.HALL.z + 7; Z.pl.y = Z.hgt(Z.pl.x, Z.pl.z);  }); await cam(-30, 0, -Math.PI / 2, 1.0, 13); await shot('halle-aussen'); await cam(-5, 0, -Math.PI / 2, .75, 13); await shot('halle-innen');
  const st = await p.evaluate(() => { const Z = __zotik; Z.INT.find(i => i.name === 'Halle der 100').talk(); const o = document.getElementById('puz').textContent; document.querySelectorAll('#pW button')[0].click(); return { panel: /Rang/.test(o), run: Z.HALL.run && Z.HALL.run.n, hud: document.body.innerText.includes('Gegner') }; });
  ok('Panel mit Rangleiste, Prüfung startet, Anzeige zeigt Gegner', st.panel && st.run > 0 && st.hud, JSON.stringify(st)); await cam(-5, 0, -Math.PI / 2, .75, 13); await shot('halle-kampf');
  const w = await p.evaluate(() => { const Z = __zotik; for (const e of Z.E) if (e.hall && !e.dead) { e.hp = 0; Z.killE(e) } return { s: Z.S().hall, run: !!Z.HALL.run }; });
  ok('Prüfung 31 bestanden', w.s === 31 && !w.run, JSON.stringify(w)); await shot('halle-sieg');
  ok('keine Fehler', !p.errs.length, p.errs.join(' | '));
  console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })();
