// Dorfbewohner aus dem Figuren-Baukasten (models/vf/vk_*.glb, tools/zotik-figuren/volk.py): geladen, je Person eingefärbt, altes Aussehen weg
//   node tools/test-zotik/dorfleute.cjs
const { chromium, ARGS, open, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, {}); const res = []; const ok = (n, g, i) => { res.push(!!g); console.log(`${g ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { __zotik.startDbg(); }); await intro(p);
  await p.evaluate(() => { const Z = __zotik, sc = Z.fox.root.parent, D = [['Boro', { cloth: 0xb85a3a, cloth2: 0x3a2a22, apron: 1, bald: 1, beard: 1 }], ['Finn', { cloth: 0x4a8a50, cloth2: 0x2a4a30, hood: 1 }], ['Elwen', { cloth: 0xe07ab0, cloth2: 0x7a3a6a }], ['Sari', { cloth: 0xd9a050, cloth2: 0x6a4a28, apron: 1 }], ['Marla', { cloth: 0x3a8a8a, cloth2: 0x4a2a5a, apron: 1 }], ['Merlin', { cloth: 0x3a4aa0, cloth2: 0x222244 }]];
    window.__vk = D.map(([n, v], i) => { const c = Z.folkNpc(n, v); sc.add(c.root); c.root.position.set(Z.pl.x + i, Z.pl.y, Z.pl.z + 2); return c.kk; }); const f = Z.folkNpc('Sila', { g: 'f', cloth: 0x3a8a8a }, { pal: 1, hideX: 'Leg|Cape' }), s = Z.folkNpc('Wilm', { g: 'm', cloth: 0x3a8a8a }, { pal: 1, r: 'staff' }); sc.add(f.root, s.root); window.__alt = [f.kk, s.kk]; });
  for (let i = 0; i < 80 && !(await p.evaluate(() => window.__vk.every(P => P.vfV) && window.__alt.every(P => P.vfV))); i++) { await p.evaluate(() => __zotik.KK.update(1 / 30, null)); await p.waitForTimeout(250); }
  const a = await p.evaluate(() => window.__vk.map(P => { const V = P.vfV; if (!V) return null; let t = 0, m = null; V.m.traverse(o => { if (o.isMesh) { t += o.geometry.index.count / 3; m = o.material; } }); return { t: Math.round(t), key: m.customProgramCacheKey(), id: m.uuid, alt: V.hide.every(o => !o.visible) }; }));
  ok('Dorfleute tragen das neue Modell, altes Aussehen unsichtbar', a.slice(0, 5).every(x => x && x.alt), JSON.stringify(a.slice(0, 5).map(x => x && x.t)));
  ok('höchstens 12 000 Dreiecke je Person (Handy)', a.slice(0, 5).every(x => x && x.t <= 12000));
  ok('Einfärbung aktiv, eigenes Material je Person', a.slice(0, 5).every(x => x && x.key === 'zotik-volk') && new Set(a.slice(0, 5).map(x => x && x.id)).size === 5);
  ok('benannte Märchenfigur (Merlin) trägt ihre Robe', !!a[5] && a[5].key === 'zotik-volk');
  const m = await p.evaluate(() => window.__alt.map(P => { const V = P.vfV; if (!V) return null; let q = V.db.rightwrist, w = 0; q.traverse(o => { if (o.isMesh && o.visible) w++; }); return { fin: P.vfName, w }; }));
  ok('Meervolk trägt die Flosse', m[0] && m[0].fin === 'vk_f11', JSON.stringify(m[0])); ok('Bewaffnete halten den Stab in der neuen Hand', m[1] && m[1].w > 0, JSON.stringify(m[1]));
  ok('keine Fehler', !p.errs.length, p.errs.join(' | ')); console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })();
