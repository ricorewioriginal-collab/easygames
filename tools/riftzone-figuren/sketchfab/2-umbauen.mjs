// Schritt 2 (Sketchfab): im Browser auf das Quaternius-Skelett umbauen (bake.html) → ../tmp/sf-baked/.  node 2-umbauen.mjs  (Playwright + Chromium)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(new URL('../../../riftzone/x.js', import.meta.url).pathname); const { chromium } = require('playwright');
const here = path.dirname(new URL(import.meta.url).pathname), root = path.resolve(here, '../../..');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, b) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', types[path.extname(p)] || 'application/octet-stream'); s.end(b); }); }).listen(5125);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); pg.on('pageerror', (e) => console.log(String(e))); pg.on('console', (m) => console.log(m.text()));
await pg.goto('http://localhost:5125/tools/riftzone-figuren/sketchfab/bake.html'); await pg.waitForFunction(() => window.ready);
const outDir = path.join(here, '../tmp/sf-baked'); fs.mkdirSync(outDir, { recursive: true });
const LIST = JSON.parse(fs.readFileSync(path.join(here, 'liste.json'), 'utf8')).filter((e) => !process.argv[2] || process.argv.slice(2).includes(e.id));
for (const e of LIST) {
  const q = e.frau ? 'frau' : 'mann';
  const b64 = await pg.evaluate(([n, q]) => window.bake(`/tools/riftzone-figuren/tmp/sf/${n}.glb`, `/figuren/${q}.glb`), [e.id, q]);
  fs.writeFileSync(path.join(outDir, e.id + '.glb'), Buffer.from(b64, 'base64')); console.log(e.id, 'ok');
}
await b.close(); srv.close();
