// Rendert die Porträts aller RicoPoly-Figuren nach ricopoly/assets/figuren.webp (6 Spalten, Reihenfolge = RicoChars.LIST).
// Aufruf: node tools/make-ricopoly-figuren.cjs   (braucht Playwright mit Chromium)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/') || f.endsWith(path.sep)) f = path.join(f, 'index.html'); fs.readFile(f, (e, d) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); a.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
  await p.goto(`http://localhost:${srv.address().port}/ricopoly/`); await p.waitForFunction(() => window.RicoPolyDebug && RicoPolyDebug.stage());
  const data = await p.evaluate(async () => {
    const T = THREE, N = 192, L = RicoChars.LIST, cv = document.createElement('canvas'); cv.width = N * 6; cv.height = N * 5; const x = cv.getContext('2d');
    const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(N, N); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    const env = RicoStudio.envMap(r), chars = L.map(c => RicoChars.create(c.id, {})); await new Promise(f => setTimeout(f, 9000));
    chars.forEach((c, i) => {
      const s = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 20), mini = c.def.kind === 'mini'; s.environment = env; s.add(new T.HemisphereLight(0xffffff, 0x554466, .45)); const d = new T.DirectionalLight(0xffffff, .9); d.position.set(1, 3, 3); s.add(d); s.add(c.group);
      c.group.rotation.y = .35; c.update(.05); c.update(.05); const top = mini ? c.def.h + .13 : new T.Box3().setFromObject(c.group).max.y, view = top * (mini ? .74 : .8), cy = top - view * .47; cam.position.set(0, cy + .2, view * 2.45); cam.lookAt(0, cy, 0); r.setClearColor(0, 0); r.render(s, cam); x.drawImage(r.domElement, i % 6 * N, Math.floor(i / 6) * N);
    });
    return cv.toDataURL('image/webp', .86);
  });
  fs.writeFileSync(path.join(ROOT, 'ricopoly/assets/figuren.webp'), Buffer.from(data.split(',')[1], 'base64')); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
