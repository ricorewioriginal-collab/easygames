/* Bunte Insel – Bilder für die Minispiele bauen: node tools/make-minis.cjs [ausgabe.png]
   Rendert alle Modelle aus tools/mini-modelle.js mit dem Licht des Spiels (nextgen.js) in ein Blatt und schreibt
   minis/sprites.webp (Kacheln 160 px, Reihenfolge) und js/minisprites.js (Tabelle Emoji → Kachel). Braucht Playwright. */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), S = 160, COL = 12;
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><meta charset=utf-8>'); } if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.end(fs.readFileSync(f)); }).listen(0);
  const url = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('Fehler:', e.message)); await p.goto(url); await p.evaluate(() => { window.BI = {}; });
  const three = fs.readdirSync(path.join(ROOT, 'vendor')).find(f => /^three.*\.js$/.test(f));
  for (const f of ['vendor/' + three, 'js/i18n.js', 'js/util.js', 'js/nextgen.js', 'js/characters.js', 'tools/mini-modelle.js', 'tools/mini-kulissen.js']) await p.addScriptTag({ url: url + f });
  fs.mkdirSync(path.join(ROOT, 'minis'), { recursive: true });
  /* Kulissen: eigenes Licht mit weichen Schatten, Nebel, Himmel als Verlauf */
  const only = process.argv[3], sprites = !only || only === "-", names = (await p.evaluate(() => Object.keys(MINI_KULISSEN))).filter(n => !only || only.split(',').includes(n));
  for (const n of names) {
    const u = await p.evaluate(n => {
      const T = THREE, K = MINI_KULISSEN[n], WW = 1280, HH = 820; if (!window.KR) { KR = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); KR.setSize(WW, HH, false); KR.setPixelRatio(1); KR.shadowMap.enabled = true; KR.shadowMap.type = T.PCFSoftShadowMap; KR.outputEncoding = T.sRGBEncoding; }
      const b = new BI.CharacterBatch(); K.build(b); for (let i = 0; i < b.c.length; i++) b.c[i] = Math.pow(b.c[i], 2.2);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
      const Sc = new T.Scene(), m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: 0 })); m.castShadow = m.receiveShadow = true; Sc.add(m); const L = K.light || 1; Sc.fog = new T.Fog(K.fog || new T.Color(K.sky[1]).convertSRGBToLinear().getHex(), 20, K.fog ? 52 : 78); if (K.fog) Sc.fog.color.convertSRGBToLinear();
      Sc.add(new T.HemisphereLight(0xdcecff, 0xb8a890, .72 * L)); const d = new T.DirectionalLight(0xfff0d8, .62 * L); d.position.set(-9, 17, 13); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 }); d.shadow.bias = -.0008; d.shadow.normalBias = .04; d.shadow.radius = 4; Sc.add(d);
      const cam = new T.PerspectiveCamera(40, WW / HH, .1, 200); cam.position.set(0, 3, 16); cam.lookAt(0, 5.2, 0); KR.setClearColor(0, 0); KR.render(Sc, cam);
      const cv = document.createElement('canvas'); cv.width = WW; cv.height = HH; const c = cv.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, HH * .75); gr.addColorStop(0, K.sky[0]); gr.addColorStop(1, K.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, WW, HH);
      if (K.stars) for (let i = 0; i < 160; i++) { c.fillStyle = 'rgba(255,255,255,' + (.35 + (i % 5) * .13) + ')'; c.beginPath(); c.arc((i * 197.3) % WW, (i * 83.7) % (HH * .6), i % 9 ? 1.2 : 2.4, 0, 7); c.fill(); }
      c.drawImage(KR.domElement, 0, 0);
      if (K.rays || K.spots) { c.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const x = WW * (.08 + i * .17), q = c.createLinearGradient(0, 0, 0, HH * .85), col = K.rays ? '160,225,255' : ['255,90,160', '255,200,80', '90,220,150', '90,170,255', '190,110,255', '255,120,200'][i]; q.addColorStop(0, 'rgba(' + col + ',.42)'); q.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x - 14, 0); c.lineTo(x + 14, 0); c.lineTo(x + (K.rays ? 190 : (i % 2 ? -210 : 260)), HH); c.lineTo(x + (K.rays ? 40 : (i % 2 ? -400 : 90)), HH); c.fill(); } }
      g.dispose(); return cv.toDataURL('image/webp', .8);
    }, n); fs.writeFileSync(path.join(ROOT, 'minis', n + '.webp'), Buffer.from(u.split(',')[1], 'base64')); console.log(n, Math.round(u.length * .75 / 1024) + ' KB');
  }
  if (!sprites) { await b.close(); srv.close(); return; }
  const out = await p.evaluate(({ S, COL }) => {
    const T = THREE, A = 3, M = window.MINI_MODELLE, keys = Object.keys(M), uniq = []; for (const k of keys) if (!uniq.some(u => M[u] === M[k])) uniq.push(k);
    const R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(S * A, S * A, false); R.setClearColor(0, 0);
    const Sc = new T.Scene(); Sc.add(new T.HemisphereLight(0xffffff, 0xb8c4e8, .85)); const key = new T.DirectionalLight(0xfff4e0, .95); key.position.set(-3, 6, 6); Sc.add(key); const rim = new T.DirectionalLight(0xa8c8ff, .5); rim.position.set(4, 3, -5); Sc.add(rim);
    const cam = new T.PerspectiveCamera(22, 1, .1, 100), mat = BI.charMat(), cv = document.createElement('canvas'), rows = Math.ceil(uniq.length / COL); cv.width = S * COL; cv.height = S * rows; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; const bad = [];
    uniq.forEach((k, n) => {
      const b = new BI.CharacterBatch(); try { M[k](b); } catch (e) { bad.push(k + ' ' + e.message); return; } if (!b.p.length || b.p.some(v => !isFinite(v))) { bad.push(k + ' leer/NaN'); return; }
      for (let i = 0; i < b.c.length; i += 3) if (b.c[i] > .9 && b.c[i + 1] > .7 && b.c[i + 2] < .5) b.c[i + 1] *= .88; /* Gelb wärmer: die Filmkurve zieht es sonst ins Grüne */
      const g = b.mesh ? b.mesh(mat) : null, o = new T.Group(); o.add(g); const flat = /[🥩🧀🥬🍅🍞]/u.test(k); o.rotation.set(flat ? .55 : .1, flat ? .5 : -.22, M[k].rot || 0); if (M[k].view) o.rotation.set(...M[k].view); Sc.add(o); o.updateMatrixWorld(true);
      cam.position.set(0, 0, 12); cam.lookAt(0, 0, 0); cam.zoom = 1; cam.clearViewOffset && cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      /* genau einpassen: projizierte Grenzen → Verschiebung und Zoom */
      const v = new T.Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const m4 = g.matrixWorld; for (let i = 0; i < b.p.length; i += 3) { v.set(b.p[i], b.p[i + 1], b.p[i + 2]).applyMatrix4(m4).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const z = 1.88 / Math.max(x1 - x0, y1 - y0), hw = 12 * Math.tan(11 * Math.PI / 180); const cx = (x0 + x1) / 2 * hw, cy = (y0 + y1) / 2 * hw; cam.zoom = z; cam.position.set(cx, cy, 12); cam.updateProjectionMatrix();
      R.render(Sc, cam); c.save(); c.shadowColor = 'rgba(18,28,74,.38)'; c.shadowBlur = 7; c.shadowOffsetY = 5; c.drawImage(R.domElement, (n % COL) * S + 10, Math.floor(n / COL) * S + 7, S - 20, S - 20); c.restore(); Sc.remove(o); g.geometry.dispose();
    });
    const map = {}; for (const k of keys) map[k.replace(/\uFE0F/g, '')] = uniq.findIndex(u => M[u] === M[k]); return { map, bad, png: cv.toDataURL('image/png'), webp: cv.toDataURL('image/webp', .82) };
  }, { S, COL });
  if (out.bad.length) console.log('Nicht gebaut:', out.bad); fs.mkdirSync(path.join(ROOT, 'minis'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'minis/sprites.webp'), Buffer.from(out.webp.split(',')[1], 'base64')); if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(out.png.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(ROOT, 'js/minisprites.js'), "'use strict';\n/* Bunte Insel – Tabelle der 3D-Bilder für Minispiele (erzeugt von tools/make-minis.cjs, nicht von Hand ändern) */\nBI.MINI_SPR = { s: " + S + ', col: ' + COL + ', map: ' + JSON.stringify(out.map) + ' };\n');
  console.log(Object.keys(out.map).length + ' Zeichen, ' + Math.round(fs.statSync(path.join(ROOT, 'minis/sprites.webp')).size / 1024) + ' KB'); await b.close(); srv.close();
})();
