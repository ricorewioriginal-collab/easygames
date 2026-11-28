// Endboss Sleepy Hollow (Der Kopflose Reiter): eigene Angriffsfolge, Phase 2 mit Kürbisspuken, Reaktionsbefehl. Bilder: /tmp/zotik-test/hollow-boss-*.jpg
const { chromium, ARGS, open, flood, skip, talk, shot } = require('./lib.cjs');
let ok = 0, bad = 0; const chk = (c, m) => { if (c) { ok++; console.log('ok   ' + m); } else { bad++; console.log('FEHL ' + m); } };
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { ctx: { viewport: { width: 960, height: 540 } } });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.lvl = 30; S.fl.naut = 1; Z.X.noFlight = 1; Z.X.noDetour = 1; for (let k = 2; k <= 10; k++) S.cd[k] = { st: 7, fin: 1, bd: 1, arr: 1, e1: 1, e2: 1, k: 0, b: [0, 0, 0], ord: 0 }; });
  await p.evaluate(() => __zotik.travel(36)); await p.waitForTimeout(2000);
  for (let k = 0; k < 30; k++) { await skip(p); await p.waitForTimeout(400); if (await p.evaluate(() => { const Z = __zotik, w = Z.WLD && Z.WLD.mw; return !!w && !!Z.MWX().st(w.id).seen && document.getElementById('dlg').hidden; })) break; }
  await flood(p);
  await p.evaluate(() => { const Z = __zotik, w = Z.WLD.mw, s = Z.MWX().st(w.id); s.m = w.ms.length - 1; s.st = 0; s.c = 0; s.got = {}; });
  await talk(p, 'mw_katrina'); await skip(p);
  const kit = await p.evaluate(() => { const Z = __zotik, e = Z.E.find(e => !e.dead && e.mw === 2); return e && e.d.kit; });
  chk(Array.isArray(kit) && kit.length >= 5 && kit.includes('rain') && kit.includes('summon'), 'Reiter hat Angriffsfolge: ' + kit);
  const r = await p.evaluate(() => { const Z = __zotik, e = Z.E.find(e => !e.dead && e.mw === 2); e.awake = true; e.st = 'chase'; Z.pl.x = e.x + 6; Z.pl.z = e.z + 6; const seen = new Set(); let minions = 0, p2 = false;
    for (let i = 0; i < 2400; i++) { Z.pl.hp = Z.pl.max || 9999; try { Z.S().hp = Z.S().hp < 50 ? 9999 : Z.S().hp; } catch (x) { } if (e.hp > e.max * .52 && i === 600) e.hp = Math.round(e.max * .52); if (e.atk) seen.add(e.atk.type); if (i === 900 && !e.p2) e.hp = Math.round(e.max * .49); Z.step(1 / 30, 3); if (e.p2) p2 = true; if (e.dead) break; }
    minions = Z.E.filter(q => !q.dead && q.summoned).length; return { types: [...seen], p2, minions, kt: Object.keys(e.kitT || {}) }; });
  console.log(JSON.stringify(r));
  chk(r.kt.length >= 4, 'Reiter setzt mehrere eigene Angriffe ein: ' + r.kt);
  chk(r.p2, 'Phase 2 setzt ein');
  await p.evaluate(() => { const Z = __zotik, e = Z.E.find(e => !e.dead && e.mw === 2); if (e) { e.hp = Math.round(e.max * .45); e.cd = 0; e.kitCd = 0; e.awake = true; for (let i = 0; i < 60; i++) { Z.pl.x = e.x + 8; Z.pl.z = e.z + 1; Z.pl.face = -Math.PI / 2; Z.step(1 / 30, 3); } Z.snapCam && Z.snapCam(); } });
  console.log(JSON.stringify(await p.evaluate(() => { const Z = __zotik, e = Z.E.find(e => e.mw === 2); return e && { dead: e.dead, x: e.x, z: e.z, y: e.m.root.position.y, vis: e.m.root.visible, px: Z.pl.x, pz: Z.pl.z, hp: e.hp }; })));
  await shot(p, 'hollow-boss-phase2');
  chk(!p.errs.length, 'keine Fehler auf der Seite' + (p.errs.length ? ': ' + p.errs[0] : ''));
  console.log(ok + '/' + (ok + bad) + ' bestanden'); await b.close(); process.exit(bad ? 1 : 0); })();
