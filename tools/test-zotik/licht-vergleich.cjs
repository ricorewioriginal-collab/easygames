// Vorher/Nachher-Bilder und Bildrate: node tools/test-zotik/licht-vergleich.cjs <vorher|nachher>
// Welten 2 (Elaris), 5 (Wüste/Oase), 22 (Märchenwelt) in PC- und Handy-Profil -> /tmp/zotik-test/licht-<tag>-<profil>-w<N>.jpg, Bildrate je Profil
const { chromium, devices } = require('playwright'); const { ARGS, open, intro, shot } = require('./lib.cjs'); const tag = process.argv[2] || 'x';
(async () => { const b = await chromium.launch({ args: ARGS });
  for (const prof of ['pc', 'handy']) {
    const ctx = prof === 'pc' ? { viewport: { width: 1280, height: 720 } } : Object.assign({}, devices['Pixel 7 landscape']);
    const p = await open(b, { render: true, ctx });
    await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
    for (const w of [2, 5, 22]) {
      await p.evaluate(w => { const Z = __zotik; Z.switchWorld(w); Z.step(1 / 30, 8); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 99; document.body.classList.add('kino'); const d = document.getElementById('dlg'); }, w);
      await p.waitForTimeout(1500); await p.evaluate(() => { document.body.classList.remove('kino'); }); await shot(p, `licht-${tag}-${prof}-w${w}`);
    }
    const fps = await p.evaluate(() => new Promise(r => { __zotik.noRender = false; window.__info = __zotik.renderer && __zotik.renderer.info; let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 6000) requestAnimationFrame(f); else r(+(n / 6).toFixed(1)); }; requestAnimationFrame(f); }));
    console.log(prof, 'Bilder/s (Software-Renderer, nur zum Vergleich):', fps, 'Fehler:', p.errs.length);
  } await b.close(); })();
