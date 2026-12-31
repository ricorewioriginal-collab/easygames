// Nahaufnahmen: node tools/felli/foto.cjs <glb-url-pfad> <ausgabe-prefix>  (Server auf :8799 im easygames-Ordner)
const { chromium } = require('playwright'); const m = process.argv[2] || '/tools/felli/_t.glb', pre = process.argv[3] || '/tmp/felli';
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const shots = [['vorn', 'a=stehen&ang=0&d=1.7&ly=.36'], ['seite', 'a=stehen&ang=90&d=1.7&ly=.36'], ['schraeg', 'a=stehen&ang=35&d=1.5&ly=.4&h=.05'], ['huepfen', 'a=huepfen&t=.4&ang=30&d=1.9&ly=.4'], ['freude', 'a=freude&t=.5&ang=20&d=1.9&ly=.45'], ['hinten', 'a=stehen&ang=180&d=1.7&ly=.36'], ['blinzeln', 'a=stehen&t=1.3&ang=20&d=1.1&ly=.38']];
  for (const [n, q] of shots) { const p = await b.newPage({ viewport: { width: 720, height: 720 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://localhost:8799/tools/felli/vorschau.html?m=${m}&${q}`); await p.waitForFunction(() => document.title.startsWith('fertig'), null, { timeout: 60000 }).catch(() => console.log('timeout', n)); await p.screenshot({ path: `${pre}-${n}.png` }); await p.close(); }
  await b.close(); })();
