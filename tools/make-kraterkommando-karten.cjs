// Erzeugt die Kartenbilder des Hauptmenüs aus dem Spiel selbst: kraterkommando/karten/<welt>.webp (480 × 300)
// Aufruf: NODE_PATH=$(npm root -g) node tools/make-kraterkommando-karten.cjs [welt …]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'kraterkommando/karten'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  await p.route(/cdnjs|googleapis|gstatic|firebase/, r => r.abort()); p.on('pageerror', e => console.log('Fehler:', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/kraterkommando/?test`);
  await p.waitForFunction(() => document.getElementById('menu').classList.contains('active'), null, { timeout: 90000 });
  await p.addStyleTag({ content: 'body > :not(#viewport){visibility:hidden!important}' });
  await p.evaluate(() => KK.quality('high')); fs.mkdirSync(OUT, { recursive: true });
  const worlds = process.argv.slice(2);
  for (const w of worlds.length ? worlds : ['island', 'desert', 'snow', 'volcano', 'temple', 'wreck', 'reef', 'swamp', 'moon', 'neon']) {
    const url = await p.evaluate(async w => {
      KK.preview(w); const src = document.querySelector('#viewport canvas');
      for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
      const c = document.createElement('canvas'); c.width = 480; c.height = 300;
      return await new Promise(r => requestAnimationFrame(() => { KK.render(); const k = Math.max(480 / src.width, 300 / src.height), W = src.width * k, H = src.height * k; c.getContext('2d').drawImage(src, (480 - W) / 2, (300 - H) / 2, W, H); r(c.toDataURL('image/webp', .8)); }));
    }, w);
    fs.writeFileSync(path.join(OUT, w + '.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log(w, fs.statSync(path.join(OUT, w + '.webp')).size);
  }
  await b.close(); srv.close();
})();
