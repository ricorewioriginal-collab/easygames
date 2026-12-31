// Alle Prüfungen mit Testpilot im Zeitraffer (ohne Bildausgabe): node tests/schnell.cjs [ids|alle] [dschungel|studio] [ort] [&weitere=parameter]
// Server muss in der Repo-Wurzel auf Port 8080 laufen (z. B. python3 -m http.server 8080)
const { chromium } = require('playwright');
(async () => {
  const [ids = 'alle', theme = 'dschungel', ort = '', extra = ''] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let L = ids.split(','), schlecht = 0;
  for (let i = 0; i < L.length; i++) {
    const p = await b.newPage({ viewport: { width: 480, height: 300 } }), errs = [];
    p.on('pageerror', e => errs.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /NaN/.test(m.text()))) errs.push(m.text()); });
    await p.addInitScript(() => { localStorage.ul_settings = JSON.stringify({ quality: 'low', voice: false }); let T = performance.now(); const Q = []; performance.now = () => T; window.requestAnimationFrame = f => { Q.push(f); return Q.length; }; const ch = new MessageChannel(); ch.port1.onmessage = () => { const l = Q.splice(0); if (window.UL && UL.A && UL.A.ready && UL.R.stage) T += 33; else T += 4; for (const f of l) f(T); ch.port2.postMessage(0); }; ch.port2.postMessage(0); const t = setInterval(() => { if (window.UL && UL.R && UL.R.render) { clearInterval(t); UL.R.render = () => { if (UL.R.stage) UL.R.stage.scene.updateMatrixWorld(); }; UL.R.adapt = () => { }; } }, 1); });
    const t0 = Date.now(); await p.goto(`http://localhost:8080/anmacha-urwaldlager/index.html?trial=${L[i] === 'alle' ? 'kisten' : L[i]}&theme=${theme}&ort=${ort}&bot=1${extra}`);
    if (L[i] === 'alle') { L = await p.evaluate(() => Object.keys(UL.D.TRIAL)); i = -1; await p.close(); continue; }
    const r = await p.waitForFunction('window.TRIAL_RESULT', null, { timeout: 150000 }).then(x => x.jsonValue()).catch(() => null); if (!r || errs.length) schlecht++;
    console.log(JSON.stringify({ id: L[i], theme, ort, ergebnis: r && `${r.stars}/${r.max}`, sek: Math.round((Date.now() - t0) / 1000), fehler: errs.filter(e => !/favicon|404/.test(e)).slice(0, 4) })); await p.close();
  }
  await b.close(); process.exit(schlecht ? 1 : 0);
})();
