// Endboss Sleepy Hollow (Der Kopflose Reiter, danach Der Laubkönig): eigene Angriffsfolge, Phase 2 mit Kürbisspuken, Reaktionsbefehl. Bilder: /tmp/zotik-test/hollow-boss-*.jpg
const { chromium, ARGS, open, flood, skip, talk, shot } = require('./lib.cjs');
let ok = 0, bad = 0; const chk = (c, m) => { if (c) { ok++; console.log('ok   ' + m); } else { bad++; console.log('FEHL ' + m); } };
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { ctx: { viewport: { width: 960, height: 540 } } });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.lvl = 30; S.fl.naut = 1; Z.X.noFlight = 1; Z.X.noDetour = 1; for (let k = 2; k <= 10; k++) S.cd[k] = { st: 7, fin: 1, bd: 1, arr: 1, e1: 1, e2: 1, k: 0, b: [0, 0, 0], ord: 0 }; });
  await p.evaluate(() => __zotik.travel(36)); await p.waitForTimeout(2000);
  for (let k = 0; k < 30; k++) { await skip(p); await p.waitForTimeout(400); if (await p.evaluate(() => { const Z = __zotik, w = Z.WLD && Z.WLD.mw; return !!w && !!Z.MWX().st(w.id).seen && document.getElementById('dlg').hidden; })) break; }
  await flood(p);
  await p.evaluate(() => { const Z = __zotik, w = Z.WLD.mw, s = Z.MWX().st(w.id); s.m = w.ms.length - 2; s.st = 0; s.c = 0; s.got = {}; });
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
  // Zweiter Teil: Der Laubkönig
  await p.evaluate(() => { const Z = __zotik, w = Z.WLD.mw, s = Z.MWX().st(w.id); for (const e of Z.E) if (e.mw === 2) { e.hp = 0; Z.killE ? Z.killE(e) : 0; } s.m = w.ms.length - 1; s.st = 0; s.c = 0; s.got = {}; });
  await p.waitForTimeout(1500); let tr = await talk(p, 'mw_katrina'); if (tr) { await p.waitForTimeout(2500); tr = await talk(p, 'mw_katrina'); } await skip(p); console.log('talk2:', tr, JSON.stringify(await p.evaluate(() => { const Z = __zotik, s = Z.MWX().st(Z.WLD.mw.id); return { m: s.m, st: s.st, done: s.done, boss: Z.E.filter(e => !e.dead && e.mw === 2).map(e => e.d.name) }; })));
  const r2 = await p.evaluate(() => { const Z = __zotik, e = Z.E.find(e => !e.dead && e.mw === 2); if (!e) return null; e.awake = true; e.st = 'chase'; Z.pl.x = e.x + 6; Z.pl.z = e.z + 6; for (let i = 0; i < 2400; i++) { Z.S().hp = 9999; if (i === 900) e.hp = Math.round(e.max * .49); Z.step(1 / 30, 3); if (e.dead) break; } return { name: e.d.name, kt: Object.keys(e.kitT || {}), p2: !!e.p2 }; });
  console.log(JSON.stringify(r2));
  chk(r2 && r2.name === 'Der Laubkönig' && r2.kt.length >= 4 && r2.p2, 'Laubkönig erscheint, setzt eigene Angriffe ein, Phase 2');
  console.log('lk', JSON.stringify(await p.evaluate(() => { const Z = __zotik, e = Z.E.find(e => !e.dead && e.mw === 2); const r = e.m.root; return { x: e.x, z: e.z, ry: r.position.y, vis: r.visible, sc: r.scale.x, h: Z.hgt ? Z.hgt(e.x, e.z) : null, ch: r.children.length, wp: (() => { const v = new r.position.constructor(); r.getWorldPosition(v); return [v.x, v.y, v.z]; })() }; })));
  for (let i = 0; i < 3; i++) { await p.evaluate(i => { const Z = __zotik, e = Z.E.find(e => !e.dead && e.mw === 2); if (!e) return; e.hp = Math.round(e.max * .8); e.p2 = false; e.st = 'idle'; e.awake = false; const f = [0, 2.2, 4.1][i], pl = Z.pl; pl.x = -2; pl.z = -108; pl.face = f; e.x = pl.x - Math.sin(f) * 7; e.z = pl.z - Math.cos(f) * 7; e.hx = e.x; e.hz = e.z; for (let k = 0; k < 20; k++) { e.x = pl.x - Math.sin(f) * 7; e.z = pl.z - Math.cos(f) * 7; Z.step(1 / 30, 3); } Z.snapCam && Z.snapCam(); }, i); await shot(p, 'hollow-laubkoenig-' + i); await p.evaluate(() => { __zotik.noRender = true; }); }
  chk(!p.errs.length, 'keine Fehler auf der Seite' + (p.errs.length ? ': ' + p.errs[0] : ''));
  console.log(ok + '/' + (ok + bad) + ' bestanden'); await b.close(); process.exit(bad ? 1 : 0); })();
