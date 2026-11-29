// KH-Gefühl Teil 2: Schlüsselschlag (Splitterschlüssel-Finisher), Bundform (Gefährtenform), Reaktion Luftfinale
//   node tools/test-zotik/kh2.cjs [bild]
const { chromium, ARGS, open, intro, shot } = require('./lib.cjs');
const BILD = process.argv[2] === 'bild';
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: BILD, ctx: { viewport: { width: 960, height: 540 } } }); let fail = 0;
  const ok = (n, c, i) => { if (!c) fail++; console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; S.party = ['lyra', 'nia', 'rovan']; S.fl.rb2 = S.fl.rb3 = S.fl.rb4 = 1; S.inv.w_schl = 1; S.gear.w = 'w_schl'; }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); Z.step(1 / 30, 5); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } let x = 0, z = 14; for (let k = 0; k < 40 && (Z.pBlocked(x, z) || Z.pBlocked(x, z + 2)); k++) z += 1; Z.pl.x = x; Z.pl.z = z; Z.pl.y = Z.hgt(x, z); Z.pl.face = 0; Z.setCam(Math.PI + .7, .4, 7.5); Z.pl.iframes = 99; });
  const sp = (dx, dz) => p.evaluate(([dx, dz]) => { const Z = __zotik, pl = Z.pl; const e = Z.spawnEnemy('wolf', pl.x + dx, pl.z + dz); e.max = e.hp = 1e6; e.st = 'rec'; e.rt = 99; return Z.E.indexOf(e); }, [dx, dz]);
  const i1 = await sp(0, 1.8), i2 = await sp(3, 1);
  const k = await p.evaluate(([i1, i2]) => { const Z = __zotik, pl = Z.pl, a = Z.E[i1], c = Z.E[i2]; const h0 = c.hp; pl.combo = 2; Z.X.keyWave = 0; Z.extOnHit(a, 1); Z.step(1 / 60, 40); return { schaden: h0 - c.hp, wave: Z.X.keyWave }; }, [i1, i2]);
  ok('Schlüsselschlag trifft Gegner ringsum beim Kombo-Ende', k.schaden > 5, JSON.stringify(k));
  const k2 = await p.evaluate(([i1, i2]) => { const Z = __zotik, pl = Z.pl, c = Z.E[i2]; Z.S().gear.w = ''; Z.X.keyWave = 0; const h0 = c.hp; pl.combo = 2; Z.extOnHit(Z.E[i1], 1); Z.step(1 / 60, 40); Z.S().gear.w = 'w_schl'; return h0 - c.hp; }, [i1, i2]);
  ok('ohne Splitterschlüssel kein Schlüsselschlag', k2 === 0, '' + k2);
  const f = await p.evaluate(() => { const Z = __zotik, S = Z.S(); S.rg = 100; S.hp = 50; Z.X.form = { on: 0, k: 0 }; Z.formStart(2); const on = Z.X.form.on > 0 && Z.X.form.k === 2; const n0 = Z.E.length; Z.step(1 / 60, 150); return { on, hp: S.hp, proj: 1 }; });
  ok('Bundform startbar (Kapitel 7, zwei Gefährten) und heilt', f.on && f.hp > 50, JSON.stringify(f));
  const l = await p.evaluate(() => { const Z = __zotik, pl = Z.pl; Z.X.form = { on: 0, k: 0 }; for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.X.rx = null; Z.X.rxCd = 0;
    const e = Z.spawnEnemy('wolf', pl.x, pl.z + 2.5); e.max = e.hp = 1000; Z.step(1 / 60, 2); Z.launchE(e, 8.5); Z.step(1 / 60, 14); const rx = Z.rx(); const k = rx && rx.k, h0 = e.hp, did = Z.doRx(); Z.step(1 / 60, 3); return { k, did, dmg: h0 - e.hp, avy: e.avy }; });
  ok('Hochgeschleuderter Gegner: ▲ Luftfinale trifft und stürzt ihn', l.k === 'aerial' && l.did && l.dmg > 20, JSON.stringify(l));
  if (BILD) { await p.evaluate(() => { const Z = __zotik, S = Z.S(); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } S.rg = 100; Z.X.form = { on: 0, k: 0 }; Z.formStart(2); const pl = Z.pl; const a = Z.spawnEnemy('wolf', pl.x, pl.z + 2); a.max = a.hp = 1e6; const c = Z.spawnEnemy('wolf', pl.x + 3, pl.z + 1.5); c.max = c.hp = 1e6; pl.combo = 2; Z.X.keyWave = 0; Z.extOnHit(a, 1); Z.step(1 / 60, 14); }); await shot(p, 'kh2-schluessel-bundform'); }
  ok('keine Seitenfehler', p.errs.length === 0, p.errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0); })();
