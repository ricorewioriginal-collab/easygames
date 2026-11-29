// Rettung in letzter Sekunde (Gefährte fängt tödlichen Treffer ab, 90 s Pause) und Reaktionsbefehl „Durchschlag“ bei gebrochenen Gegnern
//   node tools/test-zotik/rettung.cjs [bild]
const { chromium, ARGS, open, intro, shot } = require('./lib.cjs');
const BILD = process.argv[2] === 'bild';
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: BILD, ctx: { viewport: { width: 960, height: 540 } } }); let fail = 0;
  const ok = (n, c, i) => { if (!c) fail++; console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; S.party = ['lyra', 'nia']; }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); Z.step(1 / 30, 5); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } let x = 0, z = 14; for (let k = 0; k < 40 && (Z.pBlocked(x, z) || Z.pBlocked(x, z + 2)); k++) z += 1; Z.pl.x = x; Z.pl.z = z; Z.pl.y = Z.hgt(x, z); Z.pl.face = 0; Z.setCam(Math.PI + .7, .4, 7.5); });
  const r = await p.evaluate(() => { const Z = __zotik, S = Z.S(), pl = Z.pl; Z.resetRx(); pl.iframes = 0; pl.hurtCd = 0; S.hp = 5; Z.hurtP(500, pl.x + 2, pl.z); const a = { dead: pl.dead, hp: S.hp, max: Z.maxHp(), iv: pl.iframes };
    pl.iframes = 0; pl.hurtCd = 0; S.hp = 5; Z.hurtP(500, pl.x + 2, pl.z); return { a, zweite: { dead: pl.dead, hp: S.hp } }; });
  ok('Tödlicher Treffer: Gefährte rettet (lebt, 30 % LP, Schutz)', !r.a.dead && r.a.hp >= r.a.max * .29 && r.a.iv > 1, JSON.stringify(r.a));
  ok('Zweiter tödlicher Treffer innerhalb 90 s: Zotik fällt', r.zweite.dead && r.zweite.hp === 0, JSON.stringify(r.zweite));
  const s = await p.evaluate(() => { const Z = __zotik, pl = Z.pl, S = Z.S(); pl.dead = false; S.hp = Z.maxHp(); pl.iframes = 99; for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; }
    const e = Z.spawnEnemy('wolf', pl.x, pl.z + 2.5); e.max = e.hp = 1e6; e.st = 'rec'; e.rt = 9; Z.step(1 / 60, 3); const v0 = Z.rx(); Z.enterBreak(e); Z.step(1 / 60, 3); window.__e = e; const rx = Z.rx(); const hp0 = e.hp, k = rx && rx.k; const did = Z.doRx(); Z.step(1 / 60, 2); return { vorher: v0 && v0.k, k, did, dmg: hp0 - e.hp, brk: e.brk }; });
  ok('Gebrochener Gegner bietet ▲ Durchschlag an', s.k === 'smash' && s.vorher !== 'smash', JSON.stringify(s));
  ok('Durchschlag trifft hart und beendet den Bruch', s.did && s.dmg > 20 && s.brk === 0, JSON.stringify(s));
  if (BILD) { await p.evaluate(() => { const Z = __zotik, S = Z.S(); S.hp = 5; Z.pl.iframes = 0; Z.pl.hurtCd = 0; Z.resetRx(); Z.hurtP(500, Z.pl.x + 2, Z.pl.z); Z.step(1 / 60, 6); }); await shot(p, 'rettung'); }
  ok('keine Seitenfehler', p.errs.length === 0, p.errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0); })();
