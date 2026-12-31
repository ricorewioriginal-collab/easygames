// Ganze Staffel im Zeitraffer mit Testpilot: node tests/staffel.cjs [dschungel|studio] [ort] [kino]   („kino“ = mit allen Zwischensequenzen und Fenstern)
// TAG=7 startet kurz vor dem Finale, ZEIT=60 begrenzt die Laufzeit in Sekunden
// Server muss in der Repo-Wurzel auf Port 8080 laufen (z. B. python3 -m http.server 8080)
const { chromium } = require('playwright');
(async () => {
  const [theme = 'dschungel', ort = 'regenwald', art = ''] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 480, height: 300 } }), errs = new Set(); let tag = 0; const zug = new Set();
  p.on('pageerror', e => errs.add(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /NaN/.test(m.text()))) errs.add(m.text()); });
  await p.addInitScript(() => { localStorage.ul_settings = JSON.stringify({ quality: 'low', voice: false }); let T = performance.now(); const Q = []; performance.now = () => T; window.requestAnimationFrame = f => { Q.push(f); return Q.length; }; const ch = new MessageChannel(); ch.port1.onmessage = () => { const l = Q.splice(0); T += window.UL && UL.R && UL.R.stage ? 50 : 4; for (const f of l) f(T); ch.port2.postMessage(0); }; ch.port2.postMessage(0); const t = setInterval(() => { if (window.UL && UL.R && UL.R.render) { clearInterval(t); UL.R.render = () => { if (UL.R.stage) UL.R.stage.scene.updateMatrixWorld(); }; UL.R.adapt = () => { }; } }, 1); });
  await p.goto('http://localhost:8080/anmacha-urwaldlager/index.html?bot=1'); await p.waitForFunction(() => window.UL && UL.A && UL.A.ready && UL.R.stage && UL.Menus, null, { timeout: 60000 });
  await p.evaluate(({ theme, ort, kino, start }) => {
    const end = UL.Show.endScreen; UL.Show.endScreen = async w => { window.STAFFEL = { gewonnen: w, tag: UL.Show.S.day, camper: UL.Show.S.campers.filter(c => !c.out).length }; return end(w); };
    if (kino) { UL.bot = false; for (const [o, k] of [[UL.Trials, 'run'], [UL.Camp, 'run'], [UL.Camp, 'watch']]) { const f = o[k]; o[k] = async (...a) => { UL.bot = true; try { return await f(...a); } finally { UL.bot = false; } }; } }
    setInterval(() => { const l = [...document.querySelectorAll('#ui button')].filter(x => x.offsetParent && !x.disabled); if (!UL.bot && l.length) l[Math.floor(Math.random() * Math.min(3, l.length))].click(); }, 120);
    setInterval(() => { if (!UL.bot) for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: 'KeyE', key: 'e', bubbles: true })); }, 90);
    const los = () => { UL.UI.closeAll(); UL.Show.newSeason({ theme, ort, len: 'kurz', diff: 'normal', me: { name: 'Testpilot', job: 'Test', form: 'n', look: UL.D.CAST[0].look } }); };
    if (start > 1) { const d = UL.Show.day; UL.Show.day = () => { UL.Show.day = d; const S = UL.Show.S; S.day = start; S.campers.slice(1, Math.max(1, start - 2)).forEach(c => { c.out = true; c.outDay = 2; }); return d(); }; }
    los();
  }, { theme, ort, kino: art === 'kino', start: +process.env.TAG || 1 });
  const t0 = Date.now(); let r = null; while (Date.now() - t0 < (+process.env.ZEIT || 240) * 1000 && !r) { await new Promise(x => setTimeout(x, 1000)); r = await p.evaluate(() => window.STAFFEL || null); tag = await p.evaluate(() => UL.Show.S && UL.Show.S.day); zug.add(tag + ":" + Math.round((Date.now() - t0) / 1000)); if (errs.size) break; }
  const wo = r ? '' : await p.evaluate(() => document.getElementById('ui').innerText.slice(0, 300));
  console.log(JSON.stringify({ theme, ort, art, ergebnis: r, tag, sek: Math.round((Date.now() - t0) / 1000), wo, zug: [...zug].slice(-12), fehler: [...errs].slice(0, 4) })); await b.close(); process.exit(r && !errs.size ? 0 : 1);
})();
