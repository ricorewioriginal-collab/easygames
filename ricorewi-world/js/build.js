/* RicoReWi World – Eigenes Grundstück bauen und einrichten wie bei den Sims (übernommen aus RicoLife 3D):
 * Wände ziehen, Türen und Fenster einsetzen, Böden verlegen, Wände streichen, Möbel kaufen, verschieben, drehen und verkaufen.
 * Bedienung für alle Geräte gleich: Im Baumodus fährt die Kamera über das Grundstück (Stick/WASD/Joystick), das Zielfeld liegt
 * in der Bildmitte; „Aktion“ setzt, das Befehlsmenü bietet Drehen, Katalog, Werkzeuge, Rückgängig. Klick/Tippen setzt direkt an der Stelle.
 * Speicherstand: S.lot = { walls: {"h:i:j": Farbe}, floors: {"i:j": Boden}, objs: [{u,i,x,z,r,a,e}], inv: [ids] }. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE;
  const W = 20, D = 16, X0 = -10, Z0 = -8, WH = 2.7, WT = 0.12;
  const FLOORS = [
    { id: 'wood', name: 'Eichenparkett', c: '#b98455', p: 'planks' }, { id: 'walnut', name: 'Nussbaum-Dielen', c: '#6e4a33', p: 'planks' },
    { id: 'birch', name: 'Helles Birkenholz', c: '#dcc09a', p: 'planks' }, { id: 'tiles', name: 'Fliesen Weiß', c: '#e9eef1', p: 'tiles' },
    { id: 'tilesb', name: 'Fliesen Ozean', c: '#7fb6d8', p: 'tiles' }, { id: 'checker', name: 'Schachbrett', c: '#f2f2f2', c2: '#25262c', p: 'checker' },
    { id: 'carpetr', name: 'Teppich Rosé', c: '#c98a9a', p: 'carpet' }, { id: 'carpets', name: 'Teppich Salbei', c: '#9caf88', p: 'carpet' },
    { id: 'carpetn', name: 'Teppich Nachtblau', c: '#2f3e5c', p: 'carpet' }, { id: 'stone', name: 'Naturstein', c: '#b8b0a2', p: 'stone' },
    { id: 'marble', name: 'Marmor', c: '#ece8e0', p: 'marble' }, { id: 'club', name: 'Club-Boden (leuchtet)', c: '#2a1840', p: 'neon' },
    { id: 'grassf', name: 'Kunstrasen', c: '#5f8f4e', p: 'carpet' }, { id: '', name: 'Boden entfernen', c: '#5f8f4e', p: 'none' }
  ];
  const WALLC = ['#f2ece2', '#ffffff', '#d8cfc2', '#e7d3b0', '#c9d8c5', '#bcd4e6', '#e8c5c8', '#d9c2e6', '#ffe39a', '#f6a6c4', '#9fe3ef', '#2a2d38', '#7a5a42', '#5a6b8a'];
  const CATS = [['inv', '🎁 Inventar'], ['living', '🛋️ Wohnen'], ['sleep', '🛏️ Schlafen'], ['kitchen', '🍳 Küche'], ['appliance', '🔌 Geräte'], ['bath', '🛁 Bad'], ['hobby', '🎸 Hobby'], ['office', '💻 Büro'], ['fitness', '💪 Fitness'], ['light', '💡 Licht'], ['deco', '🖼️ Deko'], ['garden', '🌳 Garten'], ['kids', '🧸 Spielen'], ['pet', '🐾 Tiere'], ['door', '🚪 Türen'], ['window', '🪟 Fenster'], ['floor', '🟫 Böden'], ['paint', '🎨 Wandfarbe']];
  const OLD_FURN = { 'f-sofa': 'sofa-fjordruhe', 'f-arm': 'sessel-ohrenkuss', 'f-table': 'couchtisch-eichenrund', 'f-side': 'nachttisch-nachtwache', 'f-plant1': 'pflanze-gummibaum-gustav', 'f-plant2': 'pflanze-monstera-mia', 'f-lamp': 'stehlampe-bogenlicht', 'f-chair': 'stuhl-muschel', 'f-cabinet': 'sideboard-kiefernlinie', 'f-radio': 'stereo-vinylglueck', 'f-poster': 'bild-abendrot' };

  let C, A = null, B = null, catTab = 'living';
  const $ = id => document.getElementById(id);
  const lot = () => C.S.lot;
  const def = id => RW.Life.data && RW.Life.data.obj.get(id);
  const isRug = d => d.h < 0.06 && !d.func;
  const fp = (d, r) => r % 2 ? [d.d, d.w] : [d.w, d.d];
  const tileOf = (x, z) => [Math.floor(x - X0), Math.floor(z - Z0)];
  const inLot = (i, j) => i >= 0 && j >= 0 && i < W && j < D;

  // ---------------------------------------------------------------- Startgrundstück
  function starter() {
    const walls = {}, floors = {}, objs = [];
    let u = 1;
    const hw = (i0, i1, j, c) => { for (let i = i0; i < i1; i++) walls['h:' + i + ':' + j] = c; };
    const vw = (i, j0, j1, c) => { for (let j = j0; j < j1; j++) walls['v:' + i + ':' + j] = c; };
    hw(4, 16, 2, '#f2ece2'); hw(4, 16, 11, '#f2ece2'); vw(4, 2, 11, '#f2ece2'); vw(16, 2, 11, '#f2ece2');
    hw(4, 8, 6, '#bcd4e6'); vw(8, 2, 6, '#bcd4e6'); hw(12, 16, 7, '#d9c2e6'); vw(12, 2, 7, '#d9c2e6');
    for (let i = 4; i < 16; i++) for (let j = 2; j < 11; j++) floors[i + ':' + j] = i < 8 && j < 6 ? 'tiles' : i >= 12 && j < 7 ? 'carpetr' : 'wood';
    for (let i = 1; i < 19; i++) floors[i + ':' + 13] = floors[i + ':' + 14] = '';
    const o = (id, i, z, r, extra) => objs.push(Object.assign({ u: u++, i: id, x: i, z, r: r || 0 }, extra || {}));
    const e = (id, key, r) => objs.push({ u: u++, i: id, e: key, r });
    e('tuer-haustuer-eiche', 'h:9:11', 0); e('tuer-schlicht', 'v:8:4', 1); e('tuer-schlicht', 'h:13:7', 0);
    e('fenster-sprosse', 'h:6:11', 0); e('fenster-panorama', 'h:13:11', 0); e('fenster-klarblick', 'h:10:2', 0); e('fenster-klarblick', 'v:16:4', 1); e('fenster-klarblick', 'v:4:8', 1);
    // Bad
    o('toilette-thron', 4, 2, 0); o('dusche-regentropfen', 7, 2, 0); o('waschbecken-klarspueler', 5, 2, 0); o('spiegel-rundblick', 5, 2, 0);
    // Schlafzimmer
    o('bett-schlummerkiste', 14, 2, 0); o('nachttisch-nachtwache', 15, 2, 0); o('kleiderschrank-ordnungsliebe', 12, 2, 0); o('bild-abendrot', 14, 2, 0);
    // Küche und Essen
    o('kuehlschrank-frostbeule', 8, 2, 0); o('herd-kochfix', 9, 2, 0); o('kuechenzeile-schlicht', 10, 2, 0); o('spuele-plaetscher', 11, 2, 0);
    o('esstisch-bistro', 10, 4, 0); o('stuhl-kantholz', 9, 4, 1); o('stuhl-kantholz', 11, 4, 3); o('kaffee-morgenmuffel', 10, 2, 0);
    // Wohnzimmer
    o('tv-flimmerkiste', 6, 7, 0); o('sofa-wolkenbank', 5, 9, 2); o('couchtisch-eichenrund', 6, 8, 0); o('teppich-wolkenweich', 5, 7, 0);
    o('stereo-klangturm', 15, 9, 3); o('regal-buecherwurm', 15, 8, 3); o('pflanze-monstera-mia', 4, 10, 0); o('stehlampe-lichtsaeule', 7, 10, 0);
    // Garten
    o('gartenbank-parkruh', 1, 4, 1); o('grill-glutkugel', 18, 4, 3); o('gemuesebeet-gruenzeug', 1, 8, 1);
    return { v: 1, walls, floors, objs, inv: [], u };
  }
  function ensure() {
    const S = C.S;
    if (!S.lot || !S.lot.walls) {
      S.lot = starter();
      for (const id of S.owned || []) if (OLD_FURN[id]) S.lot.inv.push(OLD_FURN[id]);   // Möbel aus der alten Wohnung kommen ins Inventar
      C.save();
    }
    if (!S.lot.u) S.lot.u = 1 + S.lot.objs.reduce((m, o) => Math.max(m, o.u), 0);
  }

  // ---------------------------------------------------------------- Materialien
  const matCache = new Map();
  function floorMat(id) {
    if (matCache.has('f' + id)) return matCache.get('f' + id);
    const f = FLOORS.find(x => x.id === id) || FLOORS[0];
    const tex = C.E.canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = f.c; g.fillRect(0, 0, w, h);
      const sh = (a) => `rgba(0,0,0,${a})`, hi = (a) => `rgba(255,255,255,${a})`;
      if (f.p === 'planks') { for (let y = 0; y < 4; y++) { g.fillStyle = y % 2 ? sh(0.06) : hi(0.04); g.fillRect(0, y * 32, w, 32); g.fillStyle = sh(0.22); g.fillRect(0, y * 32, w, 2); g.fillRect(((y * 53) % 96) + 16, y * 32, 2, 32); } }
      else if (f.p === 'tiles') { g.fillStyle = sh(0.18); for (let i = 0; i <= 2; i++) { g.fillRect(i * 64 - 1, 0, 2, h); g.fillRect(0, i * 64 - 1, w, 2); } g.fillStyle = hi(0.12); g.fillRect(4, 4, 56, 10); g.fillRect(68, 68, 56, 10); }
      else if (f.p === 'checker') { g.fillStyle = f.c2; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }
      else if (f.p === 'carpet') { for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? sh(0.05) : hi(0.05); g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }
      else if (f.p === 'stone') { g.strokeStyle = sh(0.25); g.lineWidth = 2; g.strokeRect(2, 2, 60, 60); g.strokeRect(66, 2, 60, 28); g.strokeRect(66, 34, 60, 28); g.strokeRect(2, 66, 124, 60); }
      else if (f.p === 'marble') { g.strokeStyle = sh(0.12); g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, i * 30 + 6); g.bezierCurveTo(40, i * 30 + 30, 80, i * 30 - 10, 128, i * 30 + 14); g.stroke(); } }
      else if (f.p === 'neon') { g.strokeStyle = '#ff3d8b'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); g.strokeStyle = '#22d3ee'; g.strokeRect(14, 14, w - 28, h - 28); }
    });
    const m = new T.MeshStandardMaterial({ map: tex, roughness: f.p === 'marble' || f.p === 'tiles' ? 0.25 : f.p === 'carpet' ? 1 : 0.6, emissive: f.p === 'neon' ? new T.Color('#3a1060') : new T.Color(0) });
    matCache.set('f' + id, m); return m;
  }
  function wallMat(c) {
    if (matCache.has('w' + c)) return matCache.get('w' + c);
    const m = new T.MeshStandardMaterial({ color: c, roughness: 0.9 }); matCache.set('w' + c, m); return m;
  }

  // ---------------------------------------------------------------- Grundstück aufbauen
  /** Grundstück bauen: eigenes (id 'home') oder ein besuchter Raum (opts.id = 'room:<kennung>', opts.lot, opts.owner, opts.title) */
  async function buildLot(opts) {
    opts = opts || {}; const own = !opts.lot; if (own) ensure(); await RW.Life.load();
    const E = C.E;
    const a = E.newArea(opts.id || 'home', { bounds: { x0: X0 - 4, z0: Z0 - 4, x1: X0 + W + 4, z1: Z0 + D + 5 }, spawn: { x: 0, z: Z0 + D + 2.6, ry: Math.PI } });
    const G = a.group; if (own) A = a; a.L = own ? lot() : Object.assign({ walls: {}, floors: {}, objs: [] }, opts.lot); a.visit = !own; a.owner = opts.owner || ''; a.title = opts.title || '';
    const hemi = new T.HemisphereLight('#dbeaff', '#5a5a48', 0.85), sun = new T.DirectionalLight('#fff3dc', 1.9);
    sun.castShadow = E.q > 0; sun.shadow.mapSize.set(E.q > 1 ? 2048 : 1024, E.q > 1 ? 2048 : 1024); const sc = sun.shadow.camera; sc.left = sc.bottom = -22; sc.right = sc.top = 22; sc.near = 10; sc.far = 300; sun.shadow.bias = -0.0004;
    G.add(hemi, sun, sun.target); a.light = { hemi, sun }; a.sky = E.makeSky(); G.add(a.sky); a.fog = [60, 240];
    const grass = E.plane(300, 300, E.pbr('grass', 60, { rough: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; G.add(grass);
    // Gehweg, Straße und Zaun mit Tor
    const walk = E.plane(60, 3, E.pbr('paving', 1, { rough: 0.8, color: '#d9d4c8' }), [20, 1]); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.005, Z0 + D + 2.6); G.add(walk);
    const road = E.plane(80, 8, new T.MeshStandardMaterial({ color: '#3a3c44', roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.004, Z0 + D + 8.2); G.add(road);
    const fenceM = new T.MeshStandardMaterial({ color: '#f5f2ea', roughness: 0.6 });
    const fence = (x, z, w, d) => { const f = E.box(w, 0.9, d, fenceM); f.position.set(x, 0.45, z); f.castShadow = E.q > 0; G.add(f); a.colliders.push(E.rect(x, z, w + 0.1, d + 0.1)); };
    fence(X0 + W / 2, Z0 - 0.1, W, 0.08); fence(X0 - 0.1, Z0 + D / 2, 0.08, D); fence(X0 + W + 0.1, Z0 + D / 2, 0.08, D);
    fence(X0 + 4.5, Z0 + D + 0.1, 9, 0.08); fence(X0 + W - 4.5, Z0 + D + 0.1, 9, 0.08);
    const sign = E.neonSign(own ? (C.S.name ? C.S.name + 's' : 'Mein') + ' Zuhause' : (opts.title || opts.owner + 's Raum').slice(0, 26), C.D.station(C.S.fav).color, null, 3.2, 0.8); sign.position.set(-1.9, 1.5, Z0 + D + 0.2); G.add(sign);
    for (const [x, z] of [[-16, -6], [-17, 8], [16, -10], [17, 4], [-13, -14], [12, -14], [-22, 0], [22, -2]]) { const t = E.tree(6 + (x % 3)); t.position.set(x, 0, z); G.add(t); }
    // Innenhof mitten in RicoReWi City: ringsum dieselben Wohnblöcke wie in der Stadt (Fenster leuchten abends)
    const fm = E.facadeMats(a);
    for (const [x, z, w, h, d, k] of [[0, -26, 70, 24, 12, 0], [-31, 2, 12, 18, 44, 1], [31, 0, 12, 21, 44, 2], [-20, 30, 26, 16, 10, 1], [20, 30, 26, 19, 10, 0], [-48, -40, 20, 34, 20, 2], [46, -42, 22, 40, 20, 1]]) {
      const b = E.box(w, h, d, fm[k]); b.position.set(x, h / 2, z); b.castShadow = false; b.receiveShadow = true; E.fitUV(b, Math.max(w, d), h); G.add(b);
      const cap = E.box(w + 0.4, 0.5, d + 0.4, new T.MeshStandardMaterial({ color: '#5a4e48', roughness: 0.9 })); cap.position.set(x, h + 0.25, z); G.add(cap);
    }
    const arch = E.neonSign('🏢 RicoReWi City – Wohnhof', C.D.station(C.S.fav).color, null, 4.6, 0.9); arch.position.set(0, 4.2, 25); arch.rotation.y = Math.PI; G.add(arch);
    a.base = a.colliders.slice();
    a.inter.push({ x: 0, z: Z0 + D + 1.4, r: 1.8, kind: 'exit', label: '🏙️ Zurück in die Stadt' });
    if (own) a.inter.push({ x: 2.2, z: Z0 + D + 1.2, r: 1.6, kind: 'buildStart', label: '🔨 Haus bauen und einrichten' });
    a.root = new T.Group(); G.add(a.root);
    rebuild(a);
    let ct = 0; a.updates.push(dt => { ct -= dt; if (ct <= 0) { ct = 0.12; cutaway(a); } });
    return a;
  }

  /** Grundstück aus dem Speicherstand neu zeichnen (nach jeder Änderung) */
  function rebuild(a) {
    a = a || A; if (!a) return; if (a === A) a.L = lot(); const L = a.L, E = C.E;
    while (a.root.children.length) a.root.remove(a.root.children[0]);
    a.colliders = a.base.slice(); a.objs = []; a.wallSegs = []; a.hasRadio = false; a.decor = 0;
    // Böden (instanziert je Belag)
    const by = {};
    for (const k in L.floors) { const f = L.floors[k]; if (!f) continue; (by[f] = by[f] || []).push(k); }
    const pg = new T.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
    const m4 = new T.Matrix4();
    for (const f in by) {
      const im = new T.InstancedMesh(pg, floorMat(f), by[f].length); im.receiveShadow = true;
      by[f].forEach((k, n) => { const [i, j] = k.split(':').map(Number); m4.makeTranslation(X0 + i + 0.5, 0.012, Z0 + j + 0.5); im.setMatrixAt(n, m4); });
      a.root.add(im);
    }
    // Öffnungen (Türen/Fenster) je Wandkante
    const open = {};
    for (const o of L.objs) if (o.e) { const d = def(o.i); if (!d) continue; const [t, i, j] = o.e.split(':'); for (let k = 0; k < d.w; k++) open[t === 'h' ? 'h:' + (+i + k) + ':' + j : 'v:' + i + ':' + (+j + k)] = o; }
    // Wände
    const verts = new Set();
    for (const key in L.walls) {
      const [t, i, j] = key.split(':'), x = X0 + +i, z = Z0 + +j, c = L.walls[key];
      const g = new T.Group(); g.position.set(t === 'h' ? x + 0.5 : x, 0, t === 'h' ? z : z + 0.5); if (t === 'v') g.rotation.y = Math.PI / 2;
      const op = open[key], od = op && def(op.i), mat = wallMat(c);
      const piece = (y0, y1) => { if (y1 - y0 < 0.02) return; const b = E.box(1, y1 - y0, WT, mat); b.position.y = (y0 + y1) / 2; b.castShadow = C.E.q > 0; b.receiveShadow = true; g.add(b); };
      if (od) { const bb = bboxY(od); piece(0, bb[0]); piece(bb[1], WH); } else piece(0, WH);
      a.root.add(g); a.wallSegs.push({ g, key, x0: t === 'h' ? x : x, z0: t === 'h' ? z : z, x1: t === 'h' ? x + 1 : x, z1: t === 'h' ? z : z + 1, op });
      if (!(od && od.func && od.func.includes('door'))) a.colliders.push(t === 'h' ? E.rect(x + 0.5, z, 1.04, WT + 0.08) : E.rect(x, z + 0.5, WT + 0.08, 1.04));
      verts.add(t === 'h' ? i + ':' + j : i + ':' + j); verts.add(t === 'h' ? (+i + 1) + ':' + j : i + ':' + (+j + 1));
    }
    for (const v of verts) { const [i, j] = v.split(':').map(Number); const p = E.box(WT + 0.02, WH + 0.02, WT + 0.02, wallMat('#e9e4da')); p.position.set(X0 + i, WH / 2, Z0 + j); a.root.add(p); a.wallSegs.push({ g: p, post: true, x0: X0 + i, z0: Z0 + j, x1: X0 + i, z1: Z0 + j }); }
    // Eintreten = direkt in der Wohnung: hinter der Haustür (südlichste Tür) starten, Blick in die Wohnung
    let front = null;
    for (const o of L.objs) { if (!o.e) continue; const d = def(o.i); if (!d || !d.func || !d.func.includes('door')) continue; const [t, i, j] = o.e.split(':'); if (t === 'h' && (!front || +j > front.j)) front = { i: +i, j: +j, w: d.w || 1 }; }
    a.spawn = front ? { x: X0 + front.i + front.w / 2, z: Z0 + front.j - 1.3, ry: Math.PI } : { x: 0, z: Z0 + D + 2.6, ry: Math.PI };
    a.inter = a.inter.filter(it => it.kind !== 'exit' || !it.door);
    if (front) a.inter.push({ x: a.spawn.x, z: Z0 + front.j - 0.55, r: 1.1, kind: 'exit', door: true, label: '🏙️ Raus in die Stadt' });
    // Objekte
    for (const o of L.objs) place3d(a, o);
    a.cars = [];
  }
  function bboxY(d) { let y0 = 9, y1 = 0; for (const p of d.parts) { y0 = Math.min(y0, p.p[1] - p.d[1] / 2); y1 = Math.max(y1, p.p[1] + p.d[1] / 2); } return [Math.max(0, y0 - 0.02), Math.min(WH, y1 + 0.02)]; }
  function supportAt(i, j, skipU, L) { return (L || lot()).objs.find(o => !o.e && o.u !== skipU && (() => { const d = def(o.i); if (!d || d.mount || !d.func || !d.func.some(f => f === 'counter' || f === 'table' || f === 'desk')) return false; const [fw, fd] = fp(d, o.r); return i >= o.x && i < o.x + fw && j >= o.z && j < o.z + fd; })()); }
  /** Weltlage eines Objekts */
  function pose(o, d, L) {
    const ry = o.r * Math.PI / 2;
    if (o.e) { const [t, i, j] = o.e.split(':'); return t === 'h' ? { cx: X0 + +i + d.w / 2, cz: Z0 + +j, ry, y: 0, fw: d.w, fd: 0.2 } : { cx: X0 + +i, cz: Z0 + +j + d.w / 2, ry, y: 0, fw: 0.2, fd: d.w }; }
    const [fw, fd] = fp(d, o.r), sup = d.mount === 'surface' ? supportAt(o.x, o.z, o.u, L) : null;
    return { cx: X0 + o.x + fw / 2, cz: Z0 + o.z + fd / 2, ry, y: sup ? def(sup.i).h : 0, fw, fd };
  }
  function place3d(a, o) {
    const d = def(o.i); if (!d) return;
    const p = pose(o, d, a.L), m = RW.ObjMesh.build(d, o.a | 0, o.b | 0, true);
    m.position.set(p.cx, p.y, p.cz); m.rotation.y = p.ry; a.root.add(m);
    const rec = Object.assign({ u: o.u, i: o.i, m, def: d }, p); a.objs.push(rec);
    if (d.func && (d.func.includes('stereo') || d.func.includes('jukebox'))) a.hasRadio = true;
    a.decor += (d.decor || 0) + (d.comfort || 0) * 0.3;
    if (!o.e && !d.mount && !isRug(d) && d.h > 0.15) a.colliders.push(C.E.rect(p.cx, p.cz, p.fw - 0.12, p.fd - 0.12));
    if (d.light && C.E.q > 0 && a.objs.filter(x => x.light).length < 6) { const l = new T.PointLight(d.light.color || '#ffe6c8', (d.light.intensity || 1) * 0.6, 7, 2); l.position.set(p.cx, p.y + Math.min(2.2, d.h), p.cz); a.root.add(l); rec.light = l; }
  }

  // ---------------------------------------------------------------- Wände wegblenden (Spielen: zwischen Kamera und Figur, Baumodus: halbe Höhe)
  function cutaway(A) {
    if (!A.wallSegs || C.G.area !== A) return;
    const cam = C.E.camera.position, p = C.G.player && C.G.player.pos; if (!p) return;
    for (const s of A.wallSegs) {
      let low;
      if (B && A === RW.Build.area) low = true;
      else {
        const mx = (s.x0 + s.x1) / 2, mz = (s.z0 + s.z1) / 2;
        // Segment liegt zwischen Kamera und Figur (2D-Abstand zur Sichtlinie) und näher an der Kamera
        const vx = cam.x - p.x, vz = cam.z - p.z, L2 = vx * vx + vz * vz || 1, t = ((mx - p.x) * vx + (mz - p.z) * vz) / L2;
        const dx = p.x + vx * t - mx, dz = p.z + vz * t - mz;
        low = t > 0.02 && t < 1.05 && Math.hypot(dx, dz) < 1.6;
      }
      const sy = low ? (B && A === RW.Build.area ? 0.35 : 0.08) : 1;
      if (s.g.scale.y !== sy) s.g.scale.y = sy;
    }
    if (A.objs) for (const o of A.objs) if (o.def.mount === 'wall' || o.def.mount === 'opening') { const seg = o.def.mount === 'opening'; const w = A.wallSegs.find(s => !s.post && Math.hypot((s.x0 + s.x1) / 2 - o.cx, (s.z0 + s.z1) / 2 - o.cz) < (seg ? 0.6 : 0.75)); o.m.visible = !w || w.g.scale.y > 0.5 || (seg && o.def.func && o.def.func.includes('door') && Math.hypot(o.cx - p.x, o.cz - p.z) > 2.4); }
  }

  // ---------------------------------------------------------------- Baumodus
  function start() {
    const G = C.G; if (!A || G.area !== A) return;
    if (RW.Life.busy) RW.Life.stop();
    B = { tool: 'hand', sel: null, r: 0, a: 0, pick: null, p0: null, floor: 'wood', paint: WALLC[0], hist: [], back: { x: G.player.pos.x, z: G.player.pos.z } };
    G.build = B; G.player.fig.root.visible = false;
    G.player.pos.set(X0 + W / 2, 0, Z0 + D / 2 + 2);
    G.cam.pitch = 0.95; G.cam.dist = 12;
    B.cursor = new T.Group(); A.group.add(B.cursor);
    const ring = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#2fd3a0', transparent: true, opacity: 0.35, depthWrite: false })); ring.position.y = 0.03; B.ring = ring; B.cursor.add(ring);
    const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1.2, 10), new T.MeshBasicMaterial({ color: '#ffd45a' })); post.position.y = 0.6; B.post = post; B.cursor.add(post);
    $('buildInfo').hidden = false; info(); C.renderCmd(); C.toast('🔨 Baumodus: Stick/WASD bewegt das Zielfeld, „Aktion“ setzt. Befehle im Menü links.', 4200);
  }
  function exit() {
    const G = C.G; if (!B) return;
    cancel(); A.group.remove(B.cursor); if (B.ghost) A.group.remove(B.ghost);
    G.build = null; B = null; G.player.fig.root.visible = true;
    G.player.pos.set(G.player.pos.x, 0, G.player.pos.z); C.collide(A, G.player.pos, 0.35);
    G.cam.pitch = 0.35; G.cam.dist = 6.5; $('buildInfo').hidden = true; C.save(); C.renderCmd();
    if (RW.Social) RW.Social.publish();
  }
  function update(dt, mx, mz, mag) {
    const G = C.G, p = G.player;
    if (mag > 0.05) {
      const yaw = G.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), sp = 7 * mag;
      p.pos.x = Math.max(X0 - 2, Math.min(X0 + W + 2, p.pos.x + (rx * mx - fx * mz) * sp * dt)); p.pos.z = Math.max(Z0 - 2, Math.min(Z0 + D + 3, p.pos.z + (rz * mx - fz * mz) * sp * dt));
    }
    p.fig.root.position.set(p.pos.x, 0, p.pos.z);
    cursorDraw();
  }
  function aim() {
    const p = C.G.player.pos, [i, j] = tileOf(p.x, p.z);
    const vi = Math.round(p.x - X0), vj = Math.round(p.z - Z0);
    const dh = Math.abs(p.z - Z0 - vj), dv = Math.abs(p.x - X0 - vi);
    const edge = dh < dv ? { t: 'h', i, j: vj } : { t: 'v', i: vi, j };
    return { i, j, vi, vj, edge };
  }
  function cursorDraw() {
    const t = aim(), tool = B.tool;
    const vtx = tool === 'wall' || tool === 'del' && !B.sel;
    B.post.visible = tool === 'wall'; B.ring.visible = tool !== 'wall';
    if (tool === 'wall') B.cursor.position.set(X0 + t.vi, 0, Z0 + t.vj);
    else B.cursor.position.set(X0 + t.i + 0.5, 0, Z0 + t.j + 0.5);
    void vtx;
    // Vorschau des gewählten Objekts
    const d = B.sel && def(B.sel);
    if (d) {
      if (!B.ghost || B.ghostId !== d.id + B.r + (B.a | 0)) {
        if (B.ghost) A.group.remove(B.ghost);
        B.ghost = RW.ObjMesh.build(d, B.a | 0, 0, true); B.ghostId = d.id + B.r + (B.a | 0);
        B.ghost.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.7; o.material.depthWrite = false; } });
        A.group.add(B.ghost);
      }
      const pl = target(d, t), ok = valid(d, pl);
      const P = pose(pl, d); B.ghost.position.set(P.cx, P.y + 0.01, P.cz); B.ghost.rotation.y = P.ry;
      B.ring.material.color.set(ok === true ? '#2fd3a0' : '#ff5a5a'); B.ring.scale.set(P.fw, 1, P.fd); B.cursor.position.set(P.cx, P.y, P.cz);
      B.ok = ok;
    } else { if (B.ghost) { A.group.remove(B.ghost); B.ghost = null; } B.ring.scale.set(1, 1, 1); B.ring.material.color.set(B.p0 ? '#ffd45a' : '#2fd3a0'); }
    if ((tool === 'wall' || tool === 'floor' || tool === 'paint') && B.p0) previewLine(t);
    else if (B.prev) { A.group.remove(B.prev); B.prev = null; }
    info();
  }
  function previewLine(t) {
    if (B.prev) A.group.remove(B.prev);
    const g = B.prev = new T.Group(); A.group.add(g);
    const m = new T.MeshBasicMaterial({ color: B.tool === 'paint' ? B.paint : '#ffd45a', transparent: true, opacity: 0.55, depthWrite: false });
    if (B.tool === 'floor') { const [i0, j0] = B.p0, i1 = t.i, j1 = t.j, w = Math.abs(i1 - i0) + 1, d = Math.abs(j1 - j0) + 1; const pl = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); pl.position.set(X0 + Math.min(i0, i1) + w / 2, 0.05, Z0 + Math.min(j0, j1) + d / 2); g.add(pl); return; }
    const seg = lineSegs(B.p0, [t.vi, t.vj]);
    for (const k of seg) { const [tt, i, j] = k.split(':').map((v, n) => n ? +v : v); const b = new T.Mesh(new T.BoxGeometry(1, B.tool === 'paint' ? WH * 0.4 : 0.5, 0.2), m); b.position.set(tt === 'h' ? X0 + i + 0.5 : X0 + i, 0.3, tt === 'h' ? Z0 + j : Z0 + j + 0.5); if (tt === 'v') b.rotation.y = Math.PI / 2; g.add(b); }
  }
  function lineSegs(p0, p1) {
    const [i0, j0] = p0, [i1, j1] = p1, out = [];
    if (Math.abs(i1 - i0) >= Math.abs(j1 - j0)) { for (let i = Math.min(i0, i1); i < Math.max(i0, i1); i++) if (i >= 0 && i < W && j0 >= 0 && j0 <= D) out.push('h:' + i + ':' + j0); }
    else for (let j = Math.min(j0, j1); j < Math.max(j0, j1); j++) if (j >= 0 && j < D && i0 >= 0 && i0 <= W) out.push('v:' + i0 + ':' + j);
    return out;
  }
  /** Zielposition eines Objekts am Cursor */
  function target(d, t) {
    if (d.mount === 'opening') {
      const e = t.edge, r = e.t === 'h' ? (B.r % 2 ? 0 : B.r) : (B.r % 2 ? B.r : 1);
      const i = e.t === 'h' ? t.i - Math.floor((d.w - 1) / 2) : e.i, j = e.t === 'v' ? t.j - Math.floor((d.w - 1) / 2) : e.j;
      return { i: d.id, e: e.t + ':' + i + ':' + j, r, u: B.pick && B.pick.u };
    }
    let r = B.r;
    if (d.mount === 'wall' && !B.rTouched) { for (const rr of [r, 0, 1, 2, 3]) if (lot().walls[backEdge(t.i, t.j, rr)]) { r = rr; break; } }
    const [fw, fd] = fp(d, r);
    return { i: d.id, x: t.i - Math.floor((fw - 1) / 2), z: t.j - Math.floor((fd - 1) / 2), r, u: B.pick && B.pick.u };
  }
  const backEdge = (i, j, r) => ['h:' + i + ':' + j, 'v:' + i + ':' + j, 'h:' + i + ':' + (j + 1), 'v:' + (i + 1) + ':' + j][r];
  function valid(d, o) {
    const L = lot();
    if (d.mount === 'opening') {
      const [t, i, j] = o.e.split(':'); for (let k = 0; k < d.w; k++) { const key = t === 'h' ? 'h:' + (+i + k) + ':' + j : 'v:' + i + ':' + (+j + k); if (!L.walls[key]) return 'Türen und Fenster gehören in eine Wand'; if (L.objs.some(x => x.e && x.u !== o.u && edgesOf(x).includes(key))) return 'Hier ist schon eine Öffnung'; }
      return true;
    }
    const [fw, fd] = fp(d, o.r);
    for (let i = o.x; i < o.x + fw; i++) for (let j = o.z; j < o.z + fd; j++) if (!inLot(i, j)) return 'Nur auf deinem Grundstück';
    if (d.mount === 'wall') { if (!L.walls[backEdge(o.x, o.z, o.r)]) return 'Braucht eine Wand dahinter (drehen)'; if (L.objs.some(x => x.u !== o.u && !x.e && def(x.i) && def(x.i).mount === 'wall' && x.x === o.x && x.z === o.z)) return 'Hier hängt schon etwas'; return true; }
    if (d.mount === 'surface') { if (!supportAt(o.x, o.z, o.u)) return 'Braucht einen Tisch oder eine Arbeitsfläche'; if (L.objs.some(x => x.u !== o.u && !x.e && def(x.i) && def(x.i).mount === 'surface' && x.x === o.x && x.z === o.z)) return 'Da steht schon etwas'; return true; }
    const rug = isRug(d);
    for (const x of L.objs) {
      if (x.u === o.u || x.e) continue; const xd = def(x.i); if (!xd || xd.mount || isRug(xd) !== rug) continue;
      const [xw, xh] = fp(xd, x.r); if (o.x < x.x + xw && o.x + fw > x.x && o.z < x.z + xh && o.z + fd > x.z) return 'Der Platz ist belegt';
    }
    // keine Wand quer durch das Objekt
    for (let i = o.x; i < o.x + fw; i++) for (let j = o.z + 1; j < o.z + fd; j++) if (L.walls['h:' + i + ':' + j]) return 'Eine Wand ist im Weg';
    for (let i = o.x + 1; i < o.x + fw; i++) for (let j = o.z; j < o.z + fd; j++) if (L.walls['v:' + i + ':' + j]) return 'Eine Wand ist im Weg';
    return true;
  }
  function edgesOf(o) { const d = def(o.i); const [t, i, j] = o.e.split(':'); const out = []; for (let k = 0; k < (d ? d.w : 1); k++) out.push(t === 'h' ? 'h:' + (+i + k) + ':' + j : 'v:' + i + ':' + (+j + k)); return out; }
  function objAt(t) {
    const L = lot(), list = L.objs.filter(o => {
      const d = def(o.i); if (!d) return false;
      if (o.e) return edgesOf(o).includes(t.edge.t + ':' + t.edge.i + ':' + t.edge.j);
      const [fw, fd] = fp(d, o.r); return t.i >= o.x && t.i < o.x + fw && t.j >= o.z && t.j < o.z + fd;
    });
    const rank = o => { const d = def(o.i); return o.e ? 1 : d.mount === 'surface' ? 4 : d.mount === 'wall' ? 2 : isRug(d) ? 0 : 3; };
    return list.sort((a, b) => rank(b) - rank(a))[0];
  }
  function snap() { B.hist.push({ lot: JSON.stringify(lot()), sparks: C.S.sparks }); if (B.hist.length > 40) B.hist.shift(); }
  function spend(n) { if (C.S.sparks < n) { C.toast('Dir fehlen noch ' + (n - C.S.sparks) + ' Funken ✨'); return false; } C.S.sparks -= n; C.hud(); return true; }
  function changed() { rebuild(A); C.save(); B && (B.dirty = true); }

  /** Hauptaktion (Aktion/A/E/Klick) */
  function apply() {
    if (!B) return;
    const t = aim(), L = lot();
    if (B.sel) {
      const d = def(B.sel), o = target(d, t), ok = valid(d, o);
      if (ok !== true) { C.toast('⚠️ ' + ok); C.sfx(140); return; }
      const fromInv = !B.pick && B.inv, price = B.pick || fromInv ? 0 : d.price;
      snap(); if (price && !spend(price)) { B.hist.pop(); return; }
      if (fromInv) L.inv.splice(L.inv.indexOf(d.id), 1);
      const rec = B.pick ? B.pick : { u: L.u++, i: d.id, a: B.a | 0 };
      delete rec.x; delete rec.z; delete rec.e; Object.assign(rec, o.e ? { e: o.e, r: o.r } : { x: o.x, z: o.z, r: o.r }); rec.i = d.id;
      L.objs.push(rec); C.sfx(520);
      if (!B.pick) C.quest('build', 1);
      B.pick = null; if (fromInv && !L.inv.includes(d.id)) { B.sel = null; B.inv = false; } else if (!fromInv && C.S.sparks < d.price) B.sel = null;
      changed(); return;
    }
    if (B.tool === 'hand') {
      const o = objAt(t); if (!o) return C.toast('Hier ist nichts zum Verschieben – öffne den Katalog');
      snap(); L.objs.splice(L.objs.indexOf(o), 1); B.pick = o; B.sel = o.i; B.r = o.r; B.a = o.a | 0; B.rTouched = true; changed(); C.sfx(400); return;
    }
    if (B.tool === 'del') {
      const o = objAt(t);
      if (o) { snap(); L.objs.splice(L.objs.indexOf(o), 1); const d = def(o.i); C.S.sparks += Math.round(d.price * 0.85); C.hud(); C.toast('💰 Verkauft: ' + d.name + ' (+' + Math.round(d.price * 0.85) + ' ✨)'); changed(); return; }
      const k = t.edge.t + ':' + t.edge.i + ':' + t.edge.j;
      if (L.walls[k]) { snap(); delete L.walls[k]; for (const x of L.objs.filter(x => x.e && edgesOf(x).includes(k))) { L.objs.splice(L.objs.indexOf(x), 1); L.inv.push(x.i); } C.S.sparks += 1; C.hud(); changed(); return; }
      return C.toast('Hier gibt es nichts abzureißen');
    }
    if (B.tool === 'wall' || B.tool === 'paint') {
      if (!B.p0) { B.p0 = [t.vi, t.vj]; C.sfx(660); return; }
      const segs = lineSegs(B.p0, [t.vi, t.vj]); B.p0 = null; if (!segs.length) return;
      if (B.tool === 'wall') { const nw = segs.filter(k => !L.walls[k]); snap(); if (!spend(nw.length * 2)) { B.hist.pop(); return; } for (const k of nw) L.walls[k] = '#f2ece2'; C.quest('build', 1); C.toast('🧱 ' + nw.length + ' Wandstücke gebaut (' + nw.length * 2 + ' ✨)'); }
      else { const ex = segs.filter(k => L.walls[k] && L.walls[k] !== B.paint); snap(); if (!spend(ex.length)) { B.hist.pop(); return; } for (const k of ex) L.walls[k] = B.paint; }
      changed(); return;
    }
    if (B.tool === 'floor') {
      if (!B.p0) { B.p0 = [t.i, t.j]; C.sfx(660); return; }
      const [i0, j0] = B.p0; B.p0 = null; const ks = [];
      for (let i = Math.min(i0, t.i); i <= Math.max(i0, t.i); i++) for (let j = Math.min(j0, t.j); j <= Math.max(j0, t.j); j++) if (inLot(i, j) && (L.floors[i + ':' + j] || '') !== B.floor) ks.push(i + ':' + j);
      snap(); if (!spend(B.floor ? ks.length : 0)) { B.hist.pop(); return; }
      for (const k of ks) { if (B.floor) L.floors[k] = B.floor; else delete L.floors[k]; }
      changed();
    }
  }
  function cancel() {
    if (!B) return false;
    if (B.p0) { B.p0 = null; return true; }
    if (B.pick) { lot().objs.push(B.pick); B.pick = null; B.sel = null; B.hist.pop(); changed(); return true; }
    if (B.sel) { B.sel = null; B.inv = false; return true; }
    return false;
  }
  function rotate() { if (!B) return; B.r = (B.r + 1) % 4; B.rTouched = true; C.sfx(450); }
  function undo() {
    if (!B || !B.hist.length) return C.toast('Nichts zum Rückgängigmachen');
    const h = B.hist.pop(); C.S.lot = JSON.parse(h.lot); C.S.sparks = h.sparks; C.hud(); B.pick = null; B.sel = null; B.p0 = null; changed(); C.toast('↩️ Rückgängig');
  }
  function sellHere() { if (!B) return; const was = B.tool; B.tool = 'del'; apply(); B.tool = was; }
  function setTool(t) { if (!B) return; cancel(); B.tool = t; info(); C.renderCmd(); }
  function info() {
    if (!B) return;
    const d = B.sel && def(B.sel), t = { hand: '✋ Verschieben', wall: '🧱 Wand ziehen', del: '🔨 Abreißen/Verkaufen', floor: '🟫 Boden: ' + (FLOORS.find(f => f.id === B.floor) || {}).name, paint: '🎨 Wand streichen' }[B.tool];
    $('buildInfo').innerHTML = d ? `<b>${C.esc(d.name)}</b> ${B.pick || B.inv ? '' : '· ' + d.price + ' ✨'} ${B.ok !== true && B.ok ? '<i>⚠️ ' + C.esc(B.ok) + '</i>' : ''}` : `<b>${t}</b> ${B.p0 ? '· Endpunkt wählen und „Aktion“' : B.tool === 'wall' || B.tool === 'paint' ? '· Startpunkt wählen und „Aktion“' : B.tool === 'floor' ? '· Startfeld wählen und „Aktion“' : ''}`;
  }
  function cmds() {
    if (!B) return null;
    const run = f => () => { f(); C.renderCmd(); };
    return [
      { icon: '✋', label: B.sel ? (B.pick ? 'Hier abstellen' : 'Hier platzieren') : B.p0 ? 'Endpunkt setzen' : { hand: 'Objekt aufnehmen', wall: 'Wand beginnen', del: 'Abreißen / Verkaufen', floor: 'Boden beginnen', paint: 'Streichen beginnen' }[B.tool], run: apply, act: true },
      { icon: '🔄', label: 'Drehen', run: run(rotate) },
      { icon: '🛋️', label: 'Katalog (Kaufen)', run: () => openCat() },
      { icon: '🧱', label: 'Wand ziehen', run: run(() => setTool('wall')) },
      { icon: '🟫', label: 'Böden', run: () => openCat('floor') },
      { icon: '🎨', label: 'Wandfarbe', run: () => openCat('paint') },
      { icon: '🔨', label: 'Abreißen / Verkaufen', run: run(() => setTool('del')) },
      { icon: '✋', label: 'Verschieben', run: run(() => setTool('hand')) },
      { icon: '↩️', label: 'Rückgängig', run: run(undo) },
      { icon: '✅', label: 'Fertig', run: exit }
    ];
  }

  // ---------------------------------------------------------------- Katalog
  function openCat(tab) {
    if (tab) catTab = tab; else if (catTab === 'floor' || catTab === 'paint') catTab = lot().inv.length ? 'inv' : 'living';
    const Ld = RW.Life.data, esc = C.esc;
    $('catTabs').innerHTML = CATS.filter(([k]) => k !== 'inv' || lot().inv.length).map(([k, n]) => `<button type="button" data-cat="${k}"${k === catTab ? ' class="on"' : ''}>${n}</button>`).join('');
    let html;
    if (catTab === 'floor') html = FLOORS.map(f => `<button type="button" class="item" data-floor="${f.id}"><i class="sw3" style="background:${f.p === 'none' ? 'repeating-linear-gradient(45deg,#5f8f4e 0 6px,#6fa05e 6px 12px)' : f.c2 ? `conic-gradient(${f.c} 25%,${f.c2} 0 50%,${f.c} 0 75%,${f.c2} 0)` : f.c}"></i><b>${esc(f.name)}</b><small>${f.id ? '1 ✨ je Feld' : 'kostenlos'}</small></button>`).join('');
    else if (catTab === 'paint') html = WALLC.concat(C.D.STATIONS.map(s => s.color)).filter((c, i, a) => a.indexOf(c) === i).map(c => `<button type="button" class="item" data-paint="${c}"><i class="sw3" style="background:${c}"></i><b>${c}</b><small>1 ✨ je Wandstück</small></button>`).join('');
    else {
      const list = catTab === 'inv' ? lot().inv.filter((x, i, a) => a.indexOf(x) === i).map(id => Ld.obj.get(id)).filter(Boolean) : Ld.objects.filter(o => o.cat === catTab);
      html = list.map(o => `<button type="button" class="item" data-obj="${o.id}"><img alt="" data-th="${o.id}"><b>${esc(o.name)}</b><small>${catTab === 'inv' ? '🎁 ×' + lot().inv.filter(x => x === o.id).length : o.price + ' ✨'}${o.skill ? ' · ' + Ld.skills[o.skill].icon : ''}</small></button>`).join('');
    }
    $('catList').innerHTML = html;
    C.openPanel('pCat');
    // Vorschaubilder nach und nach zeichnen (Handy bleibt flüssig)
    const imgs = [...$('catList').querySelectorAll('img[data-th]')]; let k = 0;
    const step = () => { for (let n = 0; n < 4 && k < imgs.length; n++, k++) { const im = imgs[k], d = Ld.obj.get(im.dataset.th); const u = RW.ObjMesh.thumb(d); if (u) im.src = u; } if (k < imgs.length && C.G.panel === 'pCat') requestAnimationFrame(step); };
    step();
  }
  function onCat(e) {
    const tb = e.target.closest('[data-cat]'); if (tb) return openCat(tb.dataset.cat);
    const o = e.target.closest('[data-obj]'), f = e.target.closest('[data-floor]'), p = e.target.closest('[data-paint]');
    if (o) { cancel(); B.sel = o.dataset.obj; B.inv = catTab === 'inv'; B.rTouched = false; const d = def(B.sel); B.r = d.mount === 'opening' ? 0 : B.r; C.openPanel(null); C.renderCmd(); }
    if (f) { cancel(); B.tool = 'floor'; B.floor = f.dataset.floor; C.openPanel(null); C.renderCmd(); }
    if (p) { cancel(); B.tool = 'paint'; B.paint = p.dataset.paint; C.openPanel(null); C.renderCmd(); }
  }
  /** Klick/Tippen auf den Boden im Baumodus: Ziel dorthin und Aktion */
  function pointer(x, z) { if (!B) return; C.G.player.pos.set(x, 0, z); cursorDraw(); apply(); }
  function key(e) {
    if (!B) return false;
    if (e.code === 'KeyR') { rotate(); return true; }
    if (e.code === 'KeyZ') { undo(); return true; }
    if (e.code === 'Delete') { sellHere(); return true; }
    if (e.code === 'KeyB' || e.code === 'KeyC') { openCat(); return true; }
    if (e.key === 'Escape' || e.key === 'Backspace') { if (!cancel()) exit(); C.renderCmd(); return true; }
    return false;
  }
  function give(id) { ensure(); if (def(id)) { lot().inv.push(id); C.save(); C.toast('🎁 ' + def(id).name + ' liegt jetzt in deinem Inventar'); } }

  RW.Build = {
    init(ctx) { C = ctx; $('catList').addEventListener('click', onCat); $('catTabs').addEventListener('click', onCat); },
    async visit(id) {
      const j = await RW.Online.room(id); if (j.status !== 'ok') { C.toast('🔒 ' + (j.message || 'Raum nicht erreichbar')); return null; }
      const a = await buildLot({ id: 'room:' + id, lot: j.lot, owner: j.owner, title: j.title }); a.likes = j.likes; a.liked = j.liked; a.party = j.party; a.gb = j.gb || []; a.station = a.hasRadio && j.fav ? j.fav : null; a.quiet = !a.station; return a;
    },
    buildLot, start, exit, update, apply, cancel, rotate, undo, cmds, pointer, key, give,
    get active() { return !!B; }, get area() { return A; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
