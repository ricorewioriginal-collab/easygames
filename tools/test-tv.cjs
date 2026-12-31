// Test für den TV-Modus (device.js + gamepad.js): Erkennung von Chrome/Firefox auf Android-TV, geringere Grafiklast, Fernbedienung als Controller, Zurück-Taste.
//   NODE_PATH=$(npm root -g) node tools/test-tv.cjs
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const UA = {
  chrome: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Android 11; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0',
  samsung: 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 7.0) AppleWebKit/537.36 (KHTML, like Gecko) 94.0.4606.31/7.0 TV Safari/537.36',
  pc: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
};
const page = (pad, body) => `<!doctype html><html><head><script src="/device.js"></script></head><body style="margin:0">${body}<script src="/gamepad.js" ${pad}></script></body></html>`;
const PAGES = {
  // Tasten-Spiel ohne eigene Pfeiltasten-Menüs
  '/spiel/tasten': page('', '<button id="a" style="display:block;margin:40px">Eins</button><button id="b" style="display:block;margin:40px">Zwei</button><input id="n" style="margin:40px"><script>window.log=[];for(const i of["a","b"])document.getElementById(i).onclick=()=>log.push(i);addEventListener("keydown",e=>log.push((e.isTrusted?"echt:":"")+e.key))</script>'),
  // Spiel mit eigener Controller-Steuerung: Stick = Laufen, Steuerkreuz = etwas anderes
  '/spiel/eigen': page('data-pad="info" data-pad-labels="ls=Laufen; dpad=Befehl wählen; a=Springen; b=Zurück"', '<canvas style="width:100vw;height:100vh"></canvas><script>window.log=[];let v="";(function f(){const g=navigator.getGamepads()[0];if(g){const s=[g.axes[0],g.axes[1],...g.buttons.map((b,i)=>b.pressed?i:"").filter(x=>x!=="")].join();if(s!==v)log.push(v=s)}requestAnimationFrame(f)})()</script>'),
};
const srv = http.createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (/^\/(device|gamepad)\.js$/.test(u)) { r.setHeader('Content-Type', 'text/javascript; charset=utf-8'); return r.end(fs.readFileSync(path.join(ROOT, u))); }
  r.setHeader('Content-Type', 'text/html; charset=utf-8'); r.end(PAGES[u] || '<!doctype html><title>Start</title>');
}).listen(0);
const ok = t => console.log('ok  ' + t);

(async () => {
  // Jede Seite mit gamepad.js lädt device.js vorher und sofort (ohne defer)
  const skip = new Set(['node_modules', '.git', 'windows', 'tools']), bad = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!skip.has(e.name)) walk(p); continue; }
      if (!e.name.endsWith('.html')) continue;
      const t = fs.readFileSync(p, 'utf8'), g = t.search(/<script[^>]*gamepad\.js/); if (g < 0) continue;
      const m = /<script src="[^"]*device\.js"><\/script>/.exec(t); if (!m || m.index > g) bad.push(path.relative(ROOT, p));
    }
  })(ROOT);
  assert.deepEqual(bad, []); ok('alle Seiten mit gamepad.js laden device.js zuerst');

  const base = 'http://localhost:' + srv.address().port, b = await chromium.launch();
  const open = async (ua, url) => { const c = await b.newContext({ userAgent: UA[ua], viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 }), p = await c.newPage(); await p.goto(base + '/'); await p.goto(base + url); return p; };
  const key = async (p, k) => { await p.keyboard.press(k); await p.waitForTimeout(250); };
  try {
    for (const ua of ['chrome', 'firefox', 'samsung']) {
      const p = await open(ua, '/spiel/tasten');
      const s = await p.evaluate(() => { const c = document.createElement('canvas'), g = c.getContext('webgl', { antialias: true }); return { t: EasyGamesDevice.get().type, w: innerWidth * devicePixelRatio, ua: navigator.userAgent, aa: g ? g.getContextAttributes().antialias : false }; });
      assert.equal(s.t, 'tv'); assert.ok(Math.round(s.w) <= 1280, 'Breite ' + s.w); assert.match(s.ua, /TV|Tizen/); assert.equal(s.aa, false);
      await p.context().close(); ok(ua + ': als TV erkannt, höchstens HD');
    }
    let p = await open('pc', '/spiel/tasten');
    assert.deepEqual(await p.evaluate(() => [EasyGamesDevice.get().type, devicePixelRatio]), ['desktop', 2]);
    await key(p, 'ArrowDown'); assert.deepEqual(await p.evaluate(() => log), ['echt:ArrowDown']); await p.context().close(); ok('PC bleibt unverändert');

    p = await open('chrome', '/spiel/tasten');
    await key(p, 'ArrowDown'); await key(p, 'ArrowDown'); await key(p, 'Enter');
    let log = await p.evaluate(() => log); assert.ok(log.includes('b') && !log.some(x => x.startsWith('echt')), log.join()); ok('Pfeile + OK wählen Knöpfe');
    await key(p, 'ArrowDown'); await key(p, 'Enter'); await key(p, 'Enter'); await key(p, 'ArrowRight'); await key(p, 'Enter');
    assert.equal(await p.evaluate(() => document.getElementById('n').value), 'qw'); ok('Textfeld über die Bildschirm-Tastatur');
    await p.context().close();

    p = await open('chrome', '/spiel/eigen');
    await key(p, 'ArrowRight'); await key(p, 'ArrowUp'); await key(p, 'Enter');
    log = await p.evaluate(() => log); assert.ok(log.includes('1,0') && log.includes('0,-1') && log.includes('0,0,0'), log.join(' | ')); ok('Pfeile lenken den Stick, OK = A');
    await p.evaluate(() => { log.length = 0; }); await p.evaluate(() => history.back()); await p.waitForTimeout(400);
    assert.match(p.url(), /eigen$/); assert.ok((await p.evaluate(() => log)).includes('0,0,1')); ok('Zurück = B, Spiel bleibt offen');
    await p.evaluate(() => history.back()).catch(() => {}); await p.waitForTimeout(400);
    assert.equal(new URL(p.url()).pathname, '/'); ok('noch einmal Zurück verlässt das Spiel');
  } finally { await b.close(); srv.close(); }
  console.log('Alles in Ordnung.');
})().catch(e => { console.error(e); process.exit(1); });
