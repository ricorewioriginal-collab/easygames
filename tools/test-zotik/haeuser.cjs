// Lunaris-Häuser als Sketchfab-Modelle (models/hs): Hülle geladen, Wände/Dach der Bauklötze draußen aus, drinnen Innenraum wie bisher, Kollision unverändert
//   node tools/test-zotik/haeuser.cjs
const { chromium, ARGS, open, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, {}); const res = [];
  const ok = (name, pass, info) => { res.push(pass); console.log(`${pass ? 'ok  ' : 'FEHL'} ${name}${info ? ' · ' + info : ''}`); };
  await p.evaluate(() => { __zotik.startDbg(); }); await intro(p);
  await p.waitForFunction(() => __zotik.HOUSES.filter(H => H.sk).every(H => H.sk.children.length > 4), null, { timeout: 60000 }).catch(() => { });
  const a = await p.evaluate(() => { const Z = __zotik, L = Z.HOUSES.filter(H => H.sk); let tris = 0; for (const H of L) H.sk.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
    return { n: L.length, all: Z.HOUSES.length, loaded: L.every(H => H.sk.children.length > 4), out: L.every(H => H.sk.visible && !H.wm.visible && !H.roof.visible), tris: Math.round(tris / Math.max(1, L.length)) }; });
  ok('Lunaris: sechs Gebäude (mit Kirche) tragen ein Modell, draußen nur das Modell', a.n === 6 && a.loaded && a.out, JSON.stringify(a));
  ok('Modell je Haus unter 30 000 Dreiecken (Handy)', a.tris < 30000, 'Schnitt ' + a.tris);
  const inn = await p.evaluate(() => { const Z = __zotik, H = Z.HOUSES.find(q => q.sk); Z.pl.x = H.x; Z.pl.z = H.z; Z.pl.y = Z.hgt(H.x, H.z); for (let i = 0; i < 30; i++) Z.step(1 / 30, 1); const r = { in: H.in, sk: H.sk.visible, wm: H.wm.visible };
    Z.pl.x = H.x + Math.sin(Math.atan2(H.s, H.c)) * 0 + (H.d / 2 + 3) * H.s; Z.pl.z = H.z + (H.d / 2 + 3) * H.c; Z.pl.y = Z.hgt(Z.pl.x, Z.pl.z); for (let i = 0; i < 30; i++) Z.step(1 / 30, 1); r.out = { in: H.in, sk: H.sk.visible, wm: H.wm.visible }; return r; });
  ok('Drinnen: Modell weg, Innenraum sichtbar; draußen wieder Modell', inn.in && !inn.sk && inn.wm && !inn.out.in && inn.out.sk && !inn.out.wm, JSON.stringify(inn));
  const col = await p.evaluate(() => { const Z = __zotik, H = Z.HOUSES.find(q => q.sk); const t = (lx, lz) => { const o = { x: H.x + lx * H.c + lz * H.s, z: H.z - lx * H.s + lz * H.c, y: H.y + .2 }, x0 = o.x, z0 = o.z; Z.pushOut(o, .4); return Math.hypot(o.x - x0, o.z - z0) > .05; };
    return { wand: t(H.w / 2 - .2, 0), tuer: t(0, H.d / 2 - .2) }; });
  ok('Kollision: Seitenwand schiebt weg, Tür bleibt frei', col.wand && !col.tuer, JSON.stringify(col));
  await p.evaluate(() => __zotik.switchWorld(2)); await p.waitForTimeout(500);
  const w2 = await p.evaluate(() => __zotik.HOUSES.filter(H => H.sk).length);
  ok('Andere Welten behalten ihren eigenen Baustil', w2 === 0, 'Welt 2: ' + w2);
  ok('keine Fehler', !p.errs.length, p.errs.join(' | '));
  console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })();
