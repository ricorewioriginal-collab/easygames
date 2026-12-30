// Zweibeinige Gegner der Märchenwelten aus dem Figuren-Baukasten (vg_*.glb, volk.py): laden, Größe, Farbe je Art, Kampf und Tod. node tools/test-zotik/gegnerfiguren.cjs [bild]
const { chromium, ARGS, open, intro } = require('./lib.cjs'), fs = require('fs'), BILD = process.argv[2] === 'bild';
(async () => { const b = await chromium.launch({ args: ARGS }), p = await open(b, { render: BILD, ctx: { viewport: { width: 1280, height: 720 } } }), res = [];
  const ok = (n, c, i) => { res.push(!!c); console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; }
    window.__K = { schattenritter: 0x2a2a3a, sheriff_s: 0x6a6a78, karte: 0xd82a3a, marionette: 0xb08a5a, scheuche: 0xc8a850, jaeger: 0x140c22, kopflos: 0x1a1a26, wache: 0x6a6a7a, pirat: 0xb83a2a, hook: 0xb81a2a, zauberer: 0x4a2a6a, koenigin_s: 0x5a2a7a, herzkoenigin: 0xc81a2a, spartoi: 0xe8e0cc };
    window.__N = Object.entries(__K).map(([k, c], i) => { const m = Z.sfMon(k, 0, c, k === 'hook'), r = i % 7; m.k = k; m.root.position.set(Z.pl.x - 6.6 + r * 2.2, Z.pl.y || 0, Z.pl.z - 5 - (i > 6 ? 0 : 3.2)); Z.scene.add(m.root); return m; }); });
  const bereit = () => __N.every(m => m.kk.ready && (m.kk.vfV || m.k === 'spartoi')); await p.waitForFunction(bereit, null, { timeout: 90000 }).catch(() => { });
  ok('Figuren geladen', await p.evaluate(bereit), await p.evaluate(() => __N.filter(m => !m.kk.vfV).map(m => m.k).join(' ')));
  ok('Farbe des Gegners in der Palette (sehr dunkle leicht angehoben)', await p.evaluate(() => __N.filter(m => /karte|pirat|hook|sheriff/.test(m.k)).every(m => m.vkPal.top === __K[m.k]) && __N[0].vkPal.top > __K.schattenritter));
  const kampf = await p.evaluate(() => { const Z = __zotik, W = Z.MWX().WORLDS.find(w => w.id === 'camelot'); Z.S().fl.naut = 1; return W && W.n; });
  if (BILD) { await p.evaluate(() => { const Z = __zotik; Z.pl.face = Math.PI; Z.setCam(0, .12, 8.5); Z.noRender = false; }); await p.waitForTimeout(2500); fs.mkdirSync('/tmp/zotik-test', { recursive: true }); await p.screenshot({ path: '/tmp/zotik-test/gegnerfiguren.jpg', type: 'jpeg', quality: 90 }); }
  await p.evaluate(n => { const Z = __zotik, id = Z.MWX().WORLDS.find(q => q.n === n).id, S = Z.S(); S.mw = S.mw || {}; S.mw[id] = { v: 2, m: 0, st: 0, c: 0, got: {}, done: 0, seen: 1 }; Z.switchWorld(n); }, kampf); await p.waitForTimeout(4000);
  const r = await p.evaluate(async n => { const Z = __zotik, e = Z.spawnEnemy('mw' + n + 'b', Z.pl.x, Z.pl.z - 4); for (let i = 0; i < 60 && !e.m.kk.vfV; i++) { Z.step(1 / 30, 2); await new Promise(r => setTimeout(r, 250)); } const v = !!e.m.kk.vfV; e.dead = true; e.dt = 0; Z.step(1 / 30, 15); return { v, tod: e.m.kk.cur, n: e.d.name }; }, kampf);
  ok('Camelot: Schattenritter ist die neue Figur', r.v, r.n); ok('Tod spielt die Bewegung', r.tod === 'Death_A', r.tod);
  ok('keine Fehler', !p.errs.length, [...new Set(p.errs)].join(' | ')); console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1);
})().catch(e => { console.log('ABBRUCH', e.message.slice(0, 300)); process.exit(1); });
