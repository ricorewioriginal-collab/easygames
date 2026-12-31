// Rundenkampf nach Aetherion: Zugfolge nach Tempo (Leiste mit 8 Zügen), Takt-Ring (Taste im richtigen Moment = Treffer, Abwehr),
// Gegnerleisten über den Gegnern, „Auto beenden“. Mit „bild“ Fotos nach /tmp/zotik-test/takt-*.jpg
const { chromium, ARGS, open, skip, opt, shot } = require('./lib.cjs');
const BILD = process.argv[2] === 'bild';
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: BILD, ctx: { viewport: { width: 960, height: 540 } } }); const res = [], w = ms => p.waitForTimeout(ms);
  const ok = (n, c, i) => { res.push(!!c); console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.lvl = 4; S.party = ['lyra']; Z.setCombat('turn'); localStorage.setItem('zotik.takt', 'leicht'); localStorage.setItem('zotik.tk1', '1'); });
  await p.evaluate(() => __zotik.switchWorld(15)); await w(1200); await skip(p);
  await p.evaluate(() => { const Z = __zotik, r = Z.W.roam[0]; Z.pl.x = r.x + .8; Z.pl.z = r.z + .8; Z.pl.y = Z.W.h(Z.pl.x, Z.pl.z); Z.step(1 / 30, 3); });
  await w(2800);
  const ord = await p.evaluate(() => document.querySelectorAll('#rbh .rb-ord b').length); ok('Zugfolge-Leiste zeigt 8 Züge', ord === 8, ord);
  const fl = await p.evaluate(() => document.querySelectorAll('#rbh .rb-fn').length); ok('schwebende Gegnerleisten', fl >= 1, fl);
  /* Befehlsmenü warten, Takt-Eintrag da, Angriff mit Takt-Taste */
  const wait = async f => { for (let k = 0; k < 120; k++) { if (await p.evaluate(f)) return true; await w(250); } return false; };
  const menu = () => [...document.querySelectorAll('#dOpts button')].map(q => q.textContent).join('|');
  let qs = [], got = { hit: 0, def: 0 };
  for (let turn = 0; turn < 40 && await p.evaluate(() => !!__zotik.X.sea); turn++) {
    const st = await p.evaluate(() => { const m = [...document.querySelectorAll('#dOpts button')].map(q => q.textContent).join('|'); return { m, ring: !!document.querySelector('#rbh .rb-tk:not(.q0):not(.q1):not(.q2)') }; });
    if (st.ring) { /* Ring offen: im richtigen Moment drücken */
      for (let k = 0; k < 200; k++) { const s = await p.evaluate(() => { const o = document.querySelector('#rbh .rb-tk:not(.q0):not(.q1):not(.q2) i.o'); return o ? parseFloat((o.style.transform.match(/scale\(([\d.]+)\)/) || [0, 9])[1]) : -1; }); if (s < 0) break; if (s < 1.18) { await p.keyboard.press('Space'); break; } await p.waitForTimeout(8); }
      await w(250); const r = await p.evaluate(() => { const e = [...document.querySelectorAll('#rbh .rb-tk')].pop(); return e ? e.className + '|' + e.textContent : ''; }); qs.push(r); if (/def/.test(r)) got.def++; else got.hit++; if (BILD && qs.length === 1) await shot(p, 'takt-ring'); continue; }
    if (await p.evaluate(() => !document.getElementById('dlg').hidden)) { await skip(p); const m = await p.evaluate(() => [...document.querySelectorAll('#dOpts button')].map(q => q.textContent)); if (m.some(t => /Angriff/.test(t))) { if (BILD && !got.shot) { got.shot = 1; await shot(p, 'takt-menue'); } if (qs.length >= 1 && !got.def && m.some(t => /Abwehr/.test(t))) { await opt(p, 'Abwehr'); await w(1500); continue; } await opt(p, 'Angriff'); await skip(p); const t2 = await p.evaluate(() => [...document.querySelectorAll('#dOpts button')].map(q => q.textContent)); if (t2.length && !t2.some(t => /Angriff/.test(t))) await p.evaluate(() => document.querySelector('#dOpts button').click()); } continue; }
    await w(150); }
  console.log(qs.join('\n'));
  ok('Takt-Ring beim Angriff getroffen (gut/perfekt)', qs.some(r => !/def/.test(r) && /q[12]/.test(r)), qs.length + ' Ringe');
  ok('Takt-Ring bei der Abwehr getroffen', qs.some(r => /def/.test(r) && /q[12]/.test(r)));
  ok('keine Fehler', !p.errs.length, [...new Set(p.errs)].join(' | '));
  console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })().catch(e => { console.error(e); process.exit(1); });
