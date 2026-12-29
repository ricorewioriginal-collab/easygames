/* NODE_PATH=$(npm root -g) node tools/retro-gfx/taschi.cjs [kampf|leute|welt|daten]  – rendert Taschis, Menschen und Gebiete aus dem 3D-Spiel taschi/ als SNES-Bilder nach retro-suite/gfx/taschi */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'retro-suite/gfx/taschi'), only = process.argv.slice(2), will = n => !only.length || only.includes(n);
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
const FAM = ['glutzahn', 'plaetscher', 'samenling', 'blitzi', 'fellino', 'quappi', 'kaeferli', 'flatterling', 'felsling', 'geisterchen', 'knister', 'funkli', 'floeckchen', 'buddelmaus', 'pilzling', 'summsel', 'laternchen', 'glimmstein', 'form_1_0', 'form_5_0', 'form_6_0', 'auraflamme', 'sturmkron', 'zotik'];
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/leer') { r.setHeader('content-type', 'text/html'); return r.end('<script src="/bunte-insel/vendor/three.min.js"></script><script src="/vendor/three-r128-gltfloader.js"></script>'); } fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MIME[path.extname(u)] || 'text/plain'); r.end(d); }); }).listen(8793);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('console', m => { if (m.type() === 'error' || m.text()[0] === '#') console.log(m.text().slice(0, 300)); }); p.on('pageerror', e => console.log('FEHLER', e.message));
  await p.goto('http://localhost:8793/leer');
  await p.evaluate(async FAM => {
    const S = '/taschi/src/', [C, H, B, V, F, L, R, SP, T, M] = await Promise.all(['engine/creatures.js', 'engine/characters.js', 'engine/buildings.js', 'engine/vegetation.js', 'engine/flora.js', 'engine/look.js', 'data/regions.js', 'data/species.js', 'engine/townstyle.js', 'engine/people.js'].map(m => import(S + m)));
    M.setPeopleQuality?.('high'); const THREE = window.THREE, SS = 4, cv = document.createElement('canvas'), rn = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); window.enc = v => { rn.outputEncoding = v ? THREE.sRGBEncoding : THREE.LinearEncoding; };
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 90), hemi = new THREE.HemisphereLight(0xffffff, 0x8a90b8, .8), sun = new THREE.DirectionalLight(0xfff4e0, .75); sun.position.set(-3, 5, 4); sc.add(hemi, sun);
    // Rendern, verkleinern, auf 15-Bit-Farben runden und dunkle Kontur ziehen
    window.shot = (obj, w, h, ppm, pit, cy, kontur) => {
      sc.add(obj); rn.setSize(w * SS, h * SS, false); const hw = w / ppm / 2, hh = h / ppm / 2; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
      const d = new THREE.Vector3(0, Math.sin(pit), Math.cos(pit)); cam.position.copy(d.multiplyScalar(20)).add(new THREE.Vector3(0, cy, 0)); cam.lookAt(0, cy, 0); rn.setClearColor(0, 0); rn.clear(); rn.render(sc, cam); sc.remove(obj);
      const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h);
      const im = g.getImageData(0, 0, w, h), a = im.data, s = new Uint8ClampedArray(a), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s[(y * w + x) * 4 + 3] > 120;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (on(x, y)) { const q = (BY[(y & 3) * 4 + (x & 3)] / 16 - .5) * 9, e = kontur && !(on(x - 1, y) && on(x + 1, y) && on(x, y - 1) && on(x, y + 1)); const L0 = s[i] * .3 + s[i + 1] * .59 + s[i + 2] * .11; for (let k = 0; k < 3; k++) { let v = Math.min(255, (L0 + (s[i + k] - L0) * (window.SAT || 1.25) - 128) * 1.1 + 134) + q; if (e) v = v * .34 + [8, 5, 16][k]; a[i + k] = Math.max(0, Math.min(248, Math.round(v / 10) * 10)); } a[i + 3] = 255; } else a[i + 3] = 0; }
      g.putImageData(im, 0, 0); return o;
    };
    window.sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    window.aus = c => new Promise(r => c.toBlob(q => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(q); }, 'image/webp', .92));
    const IDS = []; FAM.forEach(id => { let s = id; while (s) { IDS.push(s); s = SP.SPECIES[s].evo && SP.SPECIES[s].evo.to; } }); window.IDS = IDS;
    window.kampf = async () => {
      enc(0); hemi.intensity = 1; sun.intensity = .85;
      const N = 120, K = sheet(N * 8, N * Math.ceil(IDS.length / 2)), k = K.getContext('2d'), Z = sheet(26 * 6, 26 * IDS.length), z = Z.getContext('2d');
      IDS.forEach((id, i) => {
        const c = C.createCreature(id, { outline: false }), stufe = 1 + (SP.SPECIES[id].evo ? 0 : .12), box = () => new THREE.Box3().setFromObject(c.root); if (c.parts.head) c.parts.head.scale.multiplyScalar(1.28); for (let q = 0; q < 6; q++) c.update(.05); c.root.traverse(o => { if (o.name === 'shadow') o.visible = false; });
        const bx = box(), s = bx.getSize(new THREE.Vector3()), big = Math.max(s.y * 1.02, Math.hypot(s.x, s.z) * .8), ziel = [86, 102, 114][Math.min(2, C.stageOf(id) - 1)] * stufe, g = new THREE.Group(); g.add(c.root); const ppm = Math.min(115, ziel) / big, m = bx.getCenter(new THREE.Vector3());
        [[-.55, 0], [-.55, 1], [Math.PI - .6, 0], [Math.PI - .6, 1]].forEach(([y, f], j) => { c.t = f ? 2.05 : 1.1; c.blink = 2; c.update(.001); c.root.position.set(0, 0, 0); g.rotation.y = y; k.drawImage(shot(g, N, N, ppm, .16, bx.min.y + (N / 2 - 3) / ppm * .97, 1), (j + (i % 2) * 4) * N, (i >> 1) * N); });
        c.setMoving(2); [[0, 0], [0, 1], [Math.PI, 0], [Math.PI, 1], [Math.PI / 2, 0], [Math.PI / 2, 1]].forEach(([y, f], j) => { c.t = f ? .43 : .14; c.update(.001); g.rotation.y = y; const q = Math.min(24, 17 + C.stageOf(id) * 2.4) / big; z.drawImage(shot(g, 26, 26, q, .62, bx.min.y + 11 / q, 1), j * 26, i * 26); }); c.dispose && 0;
      });
      return [await aus(K), await aus(Z)];
    };
    window.leute = async list => {
      const w = 28, h = 38, K = sheet(w * 12, h * list.length), k = K.getContext('2d');
      for (let i = 0; i < list.length; i++) { const [id, look] = list[i], ch = H.createCharacter(H.trainerLook(id, 'x' + i, look)); for (let q = 0; q < 400 && !ch.mixer; q++) await new Promise(r => setTimeout(r, 25)); const g = new THREE.Group(); g.add(ch.root);
        const B0 = ch.B && ch.B.Bip01_Head; if (B0) B0.scale.setScalar(1.55); const an = ch.actions.walk || ch.actions.gehen, ru = ch.actions.idle; ch.mixer.stopAllAction();
        [0, Math.PI, Math.PI / 2].forEach((y, d) => { for (let f = 0; f < 4; f++) { ch.mixer.stopAllAction(); const a = f % 2 ? an : ru, D = a.getClip().duration; a.reset(); a.setEffectiveWeight(1); a.play(); ch.mixer.setTime(f % 2 ? D * (f === 1 ? .12 : .62) : .1); if (B0) B0.scale.setScalar(1.55); g.rotation.y = y; const P = ch.child ? 20 : 17.2; k.drawImage(shot(g, w, h, P, .55, (h / 2 - 4) / P / Math.cos(.55), 1), (d * 4 + f) * w, i * h); } }); }
      return aus(K);
    };
    window.welt = async r => { enc(0); hemi.intensity = .95; sun.intensity = .7;
      const D = R.REGIONS[r], Lk = L.lookOf(r), pal = { ...D.palette, ...(Lk.pal || {}) }, all = [], tc = { pflanze: 0x4fb86a, wasser: 0x4d9ef0, elektro: 0xf2c935, flug: 0x8fb7e8, feuer: 0xf07a3e, geist: 0x8c72c9, eis: 0x7fd6e8, gestein: 0xa39c86 }[D.types[0]];
      const veg = (geo) => { const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2c3420 }); const ge = geo.high || geo; g.add(new THREE.Mesh(ge, m)); return g; };
      const add = (n, mk, P, W, kont, yaw) => { let o; try { o = mk(); } catch (e) { console.log('# ' + r + n + ' ' + e.message); return; } o = o.isObject3D ? o : veg(o.geo || o); const g = new THREE.Group(); g.add(o); g.rotation.y = yaw || 0; const bx = new THREE.Box3().setFromObject(g), s = bx.getSize(new THREE.Vector3()), m = bx.getCenter(new THREE.Vector3()); o.position.x -= yaw ? 0 : m.x; o.position.z -= yaw ? 0 : m.z; o.position.y -= bx.min.y;
        sun.intensity = /baum|busch|gras|deko|fels/.test(n) ? 1.5 : .7; const pit = .62, ppm = W ? W / s.x : P, w = Math.ceil(s.x * ppm) + 6, h = Math.ceil((s.y * Math.cos(pit) + s.z * Math.sin(pit)) * ppm) + 6; const foot = Math.round(s.z * Math.sin(pit) * ppm / 2); const c = shot(g, w, h, ppm, pit, s.y / 2, kont !== 0); all.push([n, c, foot]); };
      const TK = F.TREE_KINDS, bm = { valley: ['oak', 'maple'], coast: ['palm', 'oak'], plains: ['oak', 'pine'], grove: ['blossom', 'oak'], forest: ['oak', 'mushroom'], cliffs: ['pine', 'pine'], volcanic: ['dead', 'dead'], 'meadow-night': ['oak', 'blossom'], swamp: ['dead', 'willow'], snow: ['pine', 'snowpine'], canopy: ['oak', 'pine'], savanna: ['acacia', 'acacia'], crystal: ['pine', 'crystal'], 'bay-night': ['oak', 'palm'], mesa: ['acacia', 'cactus'], sky: ['oak', 'blossom'] }[D.biome];
      bm.forEach((t, i) => add('baum' + i, () => { const k = Lk.trees[t] || t; if (!TK.includes(k)) console.log('# fehlt ' + k + ' in ' + TK.join()); return veg(V.vegetationGeometry(t, pal, r)); }, 0, [48, 42][i]));
      add('busch', () => veg(V.vegetationGeometry('bush', pal, r)), 0, 22); add('fels', () => veg(V.rockGeometry(r % 2 ? 'cliff' : 'boulder', pal.rock, r)), 0, 20);
      add('gras', () => veg(V.tallGrassGeometry(pal.grass2, Lk.tip, Lk.grass)), 0, 20, 0); Lk.decor.slice(0, 3).forEach((d, i) => add('deko' + i, () => veg(F.decorGeometry(d[0], { ...pal, leaf: Lk.leaf, leaf2: Lk.leaf2 })), 0, i ? 12 : 10));
      const st = ['timber', 'coast', 'timber', 'zen', 'timber', 'stone', 'stone', 'timber', 'stilt', 'stone', 'stilt', 'mud', 'stone', 'coast', 'mud', 'stone'][r]; add('haus0', () => B.house(pal, st, r), 0, 72); add('haus1', () => B.house(pal, st, r + 5, 7, 6), 0, 62);
      add('heil', () => B.healCenter(pal), 0, 84); add('laden', () => B.shop(pal), 0, 74); add('arena', () => B.arena(pal, tc), 0, 124); add('mark', () => B.landmark(D.landmark.kind, pal), 0, 92); add('lampe', () => B.streetLamp(), 13); add('brunnen', () => B.fountain(pal), 0, 44);
      let x = 0, y = 0, rh = 0; const W = 512, idx = {}; all.sort((a, b) => b[1].height - a[1].height).forEach(q => { if (x + q[1].width > W) { x = 0; y += rh; rh = 0; } idx[q[0]] = [x, y, q[1].width, q[1].height, q[2]]; q.push(x, y); x += q[1].width; rh = Math.max(rh, q[1].height); }); const K = sheet(W, y + rh), k = K.getContext('2d'); all.forEach(q => k.drawImage(q[1], q[3], q[4])); return [await aus(K), idx];
    };
  }, FAM);
  const wr = (n, d) => fs.writeFileSync(path.join(OUT, n), Buffer.from(d, 'base64')), J = path.join(OUT, 'index.json'), ix = fs.existsSync(J) ? JSON.parse(fs.readFileSync(J)) : {};
  if (will('kampf')) { const [a, z] = await p.evaluate(() => kampf()); wr('kampf.webp', a); wr('klein.webp', z); ix.ids = await p.evaluate(() => IDS); }
  if (only.includes('leute')) { const L = [['r03', { cap: 0xd8483a, capFront: 0xf2efe6, outfit: 0x3a7fd0, backpack: 0xb5542a }], ['r20', { cap: 0x2fa07a, outfit: 0xe86aa0, backpack: 0x2f5f9a }], ['r30', {}], ['r29', { cap: 0x5f4a86, outfit: 0xf0a030 }], ['r01', { outfit: 0x2a2440, mask: 0x7d4fa3 }], ['r19', { outfit: 0x5a2a6a }], ['r15', {}], ['r11', { apron: 0x2f7a5c }], ['k01', {}], ['k03', {}], ['r28', {}], ['r10', {}], ['r25', {}], ['r18', {}], ['r21', {}], ['r02', {}], ['r08', {}], ['r22', {}]].map(([a, b]) => [a, { cap: null, backpack: null, ...b }]); wr('leute.webp', await p.evaluate(l => leute(l), L)); }
  if (will('welt')) { ix.r = ix.r || []; for (let r = 0; r < 16; r++) { const [a, i] = await p.evaluate(r => welt(r), r); wr('g' + r + '.webp', a); ix.r[r] = i; } }
  if (will('daten')) ix.D = await p.evaluate(async () => {
    const S = '/taschi/src/data/', [SP, M, T, R, ST] = await Promise.all(['species', 'moves', 'types', 'regions', 'story'].map(q => import(S + q + '.js'))), mv = new Set(), s = {};
    for (const id of IDS) { const q = SP.SPECIES[id], l = SP.learnset(id); l.forEach(m => mv.add(m[1])); s[id] = { n: q.name, t: [q.type].concat(q.type2 || []), b: [q.hp, q.atk, q.def, q.speed], c: q.catch, e: q.evo && [q.evo.to, q.evo.level], l, i: q.bio }; }
    const m = {}; for (const k of mv) { const q = M.MOVES[k]; m[k] = { n: q.name, t: q.type, p: q.power, a: q.acc, pp: q.pp, s: q.stat, g: q.stages, z: q.target, h: q.heal, d: q.drain, r: q.recoil, v: q.priority, st: q.status, ch: q.chance }; }
    const h = c => '#' + c.toString(16).padStart(6, '0'); return { s, m, c: T.CHART, t: Object.fromEntries(Object.entries(T.TYPES).map(([k, v]) => [k, [v.name, v.color]])), r: R.REGIONS.map(r => ({ n: r.name, o: r.town, t: r.types, b: r.biome, p: Object.fromEntries(['grass', 'grass2', 'dirt', 'rock', 'water', 'accent'].map(k => [k, h(r.palette[k])]).concat([['sky', r.palette.sky.map(h)]])), pr: r.professor, g: { n: r.gym.leader, a: r.gym.ace, lv: r.gym.level, i: r.gym.intro, d: r.gym.defeat }, ch: { n: r.champion.name, a: r.champion.ace, i: r.champion.intro }, lm: r.landmark.name })) };
  });
  fs.writeFileSync(J, JSON.stringify(ix)); await b.close(); srv.close();
})();
