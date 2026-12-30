// Rendert die Kartenbilder ricopoly/card.jpg (1200×630) und ricopoly/card.png (512×512) direkt aus dem Spiel.
// Aufruf: node tools/make-ricopoly-karten.cjs   (braucht Playwright mit Chromium), danach make-thumbs.py, make-pwa.py ricopoly und make-share.cjs ricopoly
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (/[\\/]$/.test(f)) f = path.join(f, 'index.html'); fs.readFile(f, (e, d) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); a.end(d); }); });
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const shot = async (w, h, file, cam, logo) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' })).newPage();
    await p.addInitScript(() => localStorage.setItem('ricopoly.v1.profile', JSON.stringify({ id: 'x', name: 'Rico', v2: 1, char: 'rico', look: {}, world: 'ricorewi', settings: { lang: 'de', quality: 'high', shadows: true, mute: true, tips: false } })));
    await p.goto(`http://localhost:${srv.address().port}/ricopoly/`); await p.waitForFunction(() => window.RicoPolyDebug && RicoPolyDebug.stage() && document.getElementById('loader').hidden, null, { timeout: 60000 });
    await p.evaluate(([cam, logo]) => {
      const st = RicoPolyDebug.stage(); st.buildBoard('ricorewi', 'de');
      st.setPlayers([['rico', 0], ['zotik', 0], ['taschi', 1], ['einhorn', 0], ['rauschi', 0], ['toni', 0]].map(c => ({ name: c[0], char: c[0], look: { outfit: c[1] } })));
      [0, 0, 0, 0, 39, 1].forEach((sq, i) => st.placeToken(i, sq, false));
      st.setOwner(39, 0, false); st.setOwner(37, 0, false); st.setBuildings(39, 5); st.setBuildings(37, 3); st.setBuildings(1, 4); st.setBuildings(3, 2); st.setBuildings(34, 5); st.setBuildings(6, 3);
      Object.assign(st.cam, { goal: null, userUntil: Date.now() + 1e7, mode: 'free' }, cam);
      document.querySelectorAll('body > section, body > div:not(#loader)').forEach(e => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden'; });
      const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99;pointer-events:none;' + logo.bg;
      const l = document.querySelector('#menu .logo').cloneNode(true); l.style.cssText = 'position:absolute;visibility:visible;margin:0;' + logo.css; o.appendChild(l);
      if (logo.text) { const t = document.createElement('div'); t.innerHTML = logo.text; t.style.cssText = 'position:absolute;color:#fff;text-shadow:0 2px 14px #0a0620;' + logo.tcss; o.appendChild(t); }
      document.body.appendChild(o);
    }, [cam, logo]);
    await p.waitForTimeout(9000);
    await p.screenshot(Object.assign({ path: path.join(ROOT, 'ricopoly', file) }, /jpg$/.test(file) ? { type: 'jpeg', quality: 86 } : {}));
  };
  await Promise.all([
    shot(1200, 630, 'card.jpg', { tx: 3.4, ty: .9, tz: 4.9, r: 7.6, phi: 1.12, theta: .42 }, { bg: 'background:linear-gradient(90deg,#0d0726e0 0,#0d072680 34%,#0d072600 58%)', css: 'left:48px;top:52px;transform:scale(1.55);transform-origin:0 0;', text: 'Bargeld, EC-Karte<br>oder Kombi?', tcss: 'left:52px;top:196px;font:700 40px/1.2 Fredoka,Nunito,system-ui,sans-serif;' }),
    shot(512, 512, 'card.png', { tx: 5.2, ty: .9, tz: 5.3, r: 6.6, phi: 1.1, theta: .45 }, { bg: 'background:linear-gradient(0deg,#0d0726e6 0,#0d072600 40%)', css: 'left:0;right:0;bottom:44px;display:flex;justify-content:center;transform:scale(1.15);' })
  ]);
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
