/* Brainrot Parkour – 3D-Darstellung: acht Welten mit eigener Kulisse, Himmel und Flüssigkeit (fx.js), abgerundete zweifarbige
 * Plattformen (statische je Gebiet zu einem Mesh zusammengefasst), bewegte Fallen, Münzen, Extras, Fahnen, Figuren mit Namensschild,
 * Partikel und Spur, Kamera hinter der Figur, Menü-Bühne. Die Himmelstreppe zeichnet scalaview.js in dieselbe Szene. */
(function () {
  'use strict';
  const T = THREE, PI = Math.PI, C = BRCore, FX = BRFx;
  let R, scene, cam, sun, hemi, W = 1, H = 1, envT = {}, theme = null, worldGroup = null, propGroup = null, menuGroup = null, time = 0, post = null, expo = 1;
  const actors = [], lin = c => new T.Color(c).convertSRGBToLinear(), coarse = () => matchMedia('(pointer: coarse)').matches;
  // sky: [oben, Horizont, unten] · sd: Sonnenrichtung · cl Wolken · st Sterne · au Polarlicht · pal Plattformfarben
  const THEMES = {
    cucina: { sky: ['#ff7a4a', '#ffc070', '#ff8a4a'], pal: ['#ff6a3a', '#e8333f', '#ffb81a', '#5ab83c', '#f8eedc', '#c8763a', '#3a9adf'], top: 'check', liq: 'sauce', kill: '#e8331a', sun: '#fff0d8', sd: [.5, .4, 1], cl: .55, exp: 0.86, bl: 0.3, under: '#a85a2a', deco: ['#e8301a', '#3a9a2a', '#fff2d8'] },
    spiaggia: { sky: ['#0a6aff', '#8ad8ff', '#7ad8f0'], pal: ['#f8d08a', '#ff5a4a', '#1ac0b0', '#ffffff', '#ffc21a', '#ff6aa8', '#3a8aff'], top: 'stripe', liq: 'water', kill: '#28c8d8', sun: '#fff8e8', sd: [-.5, .5, 1], cl: .8, exp: 0.82, bl: 0.25, under: '#d8a860', deco: ['#ff6aa8', '#ffffff', '#ffc21a'] },
    galassia: { sky: ['#0a0420', '#5a2088', '#1a0838'], pal: ['#9ad04a', '#ff6a9a', '#6a8aff', '#fff0c8', '#b06aff', '#3ad0c0', '#ffb84a'], top: 'dots', liq: 'choco', kill: '#5a2a14', sun: '#ecdcff', sd: [.6, .3, 1], cl: .35, st: 1, exp: 1.1, bl: 0.7, under: '#c8884a', deco: ['#ff9ab0', '#bfe08a', '#fff3d6'] },
    giungla: { sky: ['#12a0b0', '#c0f090', '#6ac85a'], pal: ['#6ac83a', '#ffd52e', '#ff8a3a', '#3aa86a', '#d8f0a0', '#a8743a', '#ff5a8a'], top: 'leaf', liq: 'smoothie', kill: '#9ad03a', sun: '#fff8c8', sd: [.3, .6, 1], cl: .4, exp: 0.84, bl: 0.25, under: '#7a5230', deco: ['#ffd52e', '#3aa03a', '#ff5a8a'] },
    neon: { sky: ['#08021c', '#4a0a78', '#12042c'], pal: ['#7a2aff', '#ff2aa8', '#1ab8ff', '#2ae8b0', '#ffc81a', '#4a3aff', '#e83aff'], top: 'grid', liq: 'limo', kill: '#c81aff', sun: '#d8b8ff', sd: [-.4, .25, 1], cl: 0, st: .6, au: .7, exp: 1.12, bl: 0.95, under: '#241048', deco: ['#3af0ff', '#ff3ad0', '#ffe14a'], glow: 1 },
    ghiaccio: { sky: ['#1a55d0', '#a8dcff', '#8ac8f0'], pal: ['#a8e4ff', '#ffffff', '#ff7aa8', '#6ab8ff', '#c8f4ff', '#ffd23a', '#8a9aff'], top: 'frost', liq: 'ice', kill: '#4ab8f0', sun: '#ffffff', sd: [.6, .35, 1], cl: .5, au: .55, exp: 0.74, bl: 0.22, under: '#6aa8d8', deco: ['#ffffff', '#ff7aa8', '#8adcff'] },
    vulcano: { sky: ['#1c0610', '#c83a18', '#3a0a08'], pal: ['#4a3a44', '#ff6a1a', '#8a2a1a', '#ffb81a', '#5a4a5a', '#c8301a', '#2ac0a0'], top: 'rock', liq: 'magma', kill: '#ff5a1a', sun: '#ffd0a0', sd: [-.3, .2, 1], cl: .5, st: .25, exp: 1.08, bl: 0.8, under: '#2a1a1e', deco: ['#ff7a1a', '#3a2a30', '#ffc81a'] },
    paradiso: { sky: ['#3a70ff', '#ffc0de', '#ffd0c0'], pal: ['#ffffff', '#ffe6a0', '#ffc0dc', '#c0d8ff', '#ffd23a', '#e0c8ff', '#b8f0e0'], top: 'marble', liq: 'cloud', kill: '#dfe8ff', sun: '#fff4d8', sd: [.2, .4, 1], cl: 1, exp: 0.74, bl: 0.2, under: '#ffd98a', deco: ['#ffd23a', '#ffffff', '#ffb0d0'] },
    menu: { sky: ['#4a1ad8', '#ff8ac8', '#ffb060'], pal: ['#ffffff'], top: 'check', liq: 'cloud', kill: '#ff9ac0', sun: '#ffffff', sd: [.6, .3, -1], cl: .8, st: .25, exp: 0.72, bl: 0.35, under: '#ffd98a', deco: ['#fff'] },
  };
  const IDS = C.WORLDS.map(w => w.id);
  /* ---------- Texturen ---------- */
  const TC = {};
  function ctex(key, w, h, draw, srgb) { if (TC[key]) return TC[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb !== false) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData = 1; return TC[key] = t; }
  const topTex = kind => ctex('top' + kind, 256, 256, (x, w, h) => {
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, dot = (n, col, a, b) => { x.fillStyle = col; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(r() * w, r() * h, a + r() * (b - a), 0, 7); x.fill(); } };
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    if (kind === 'check') { x.fillStyle = '#dcd2c8'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 64, j * 64, 64, 64); dot(60, 'rgba(120,80,40,.06)', 2, 7); }
    if (kind === 'stripe') { x.fillStyle = '#e6ddd0'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 64, w, 32); x.fillStyle = 'rgba(90,60,20,.16)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 32, w, 2); dot(200, 'rgba(120,90,40,.12)', .6, 2); }
    if (kind === 'dots') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = ['#e8dcff', '#ffe0ea', '#dff2ff'][(i + j) % 3]; x.beginPath(); x.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 15, 0, 7); x.fill(); }
    if (kind === 'leaf') { for (let i = 0; i < 46; i++) { x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 7); x.fillStyle = r() < .5 ? 'rgba(20,90,20,.16)' : 'rgba(255,255,160,.25)'; x.beginPath(); x.ellipse(0, 0, 18, 7, 0, 0, 7); x.fill(); x.restore(); } }
    if (kind === 'grid') { x.fillStyle = '#b8b0c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.lineWidth = 2; x.strokeRect(64, 64, 128, 128); }
    if (kind === 'frost') { x.strokeStyle = 'rgba(120,180,230,.45)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.save(); x.translate(r() * w, r() * h); const q = 14 + r() * 16; for (let k = 0; k < 6; k++) { x.rotate(PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, q); x.moveTo(0, q * .6); x.lineTo(q * .25, q * .85); x.moveTo(0, q * .6); x.lineTo(-q * .25, q * .85); x.stroke(); } x.restore(); } }
    if (kind === 'rock') { dot(110, 'rgba(0,0,0,.12)', 3, 16); dot(80, 'rgba(255,255,255,.35)', 2, 8); x.strokeStyle = 'rgba(40,10,0,.5)'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { let a = r() * w, b = r() * h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 5; k++) x.lineTo(a += (r() - .5) * 60, b += (r() - .5) * 60); x.stroke(); } }
    if (kind === 'marble') { for (let i = 0; i < 12; i++) { x.strokeStyle = `rgba(${i % 2 ? '210,170,90' : '150,160,200'},.22)`; x.lineWidth = 1 + r() * 4; let a = r() * w, b = 0; x.beginPath(); x.moveTo(a, b); while (b < h) x.lineTo(a += (r() - .5) * 50, b += 26); x.stroke(); } }
  });
  const gridGlow = () => ctex('gridglow', 256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeRect(3, 3, w - 6, h - 6); x.strokeStyle = '#555'; x.lineWidth = 3; x.strokeRect(64, 64, 128, 128); });
  /* ---------- Abgerundete Quader (zusammenführbar) ---------- */
  const RB = {};
  function rbox(w, h, d) {
    const r = Math.min(.16, w / 4, d / 4, h / 3), key = [w, h, d].map(v => v.toFixed(2)).join('x'); if (RB[key]) return RB[key];
    const s = new T.Shape(), x0 = -w / 2 + r, z0 = -d / 2 + r, x1 = w / 2 - r, z1 = d / 2 - r, q = r * .2; // Grundriss mit runden Ecken
    s.moveTo(x0 - q, -d / 2 + q); s.lineTo(x1 + q, -d / 2 + q); s.quadraticCurveTo(w / 2 - q, -d / 2 + q, w / 2 - q, z0 - q); s.lineTo(w / 2 - q, z1 + q); s.quadraticCurveTo(w / 2 - q, d / 2 - q, x1 + q, d / 2 - q); s.lineTo(x0 - q, d / 2 - q); s.quadraticCurveTo(-w / 2 + q, d / 2 - q, -w / 2 + q, z1 + q); s.lineTo(-w / 2 + q, z0 - q); s.quadraticCurveTo(-w / 2 + q, -d / 2 + q, x0 - q, -d / 2 + q);
    const b = Math.min(r * .8, h / 3), g = new T.ExtrudeGeometry(s, { depth: Math.max(.01, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b * .85, bevelSegments: 3, curveSegments: 3 });
    g.rotateX(-PI / 2); g.translate(0, -h / 2 + b, 0); // Extrusion zeigt nach oben
    // UV in Welt-Einheiten (Muster gleich groß, egal wie groß der Block ist)
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ny = n.getY(i); if (Math.abs(ny) > .5) uv.setXY(i, p.getX(i) * .5, p.getZ(i) * .5); else uv.setXY(i, (p.getX(i) + p.getZ(i)) * .5, p.getY(i) * .5 + .5); }
    g.userData.keep = 1; return RB[key] = g;
  }
  function merge(list) { // [{g, x, y, z, col}] → eine Geometrie mit Farben
    let n = 0; for (const it of list) n += it.g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let o = 0;
    for (const it of list) { const g = it.g, p = g.attributes.position.array, nn = g.attributes.normal.array, u = g.attributes.uv.array, c = it.col, k = g.attributes.position.count;
      for (let i = 0; i < k; i++) { pos[(o + i) * 3] = p[i * 3] + it.x; pos[(o + i) * 3 + 1] = p[i * 3 + 1] + it.y; pos[(o + i) * 3 + 2] = p[i * 3 + 2] + it.z; nor.set(nn.subarray(i * 3, i * 3 + 3), (o + i) * 3); uv[(o + i) * 2] = u[i * 2] + it.x * .5; uv[(o + i) * 2 + 1] = u[i * 2 + 1] + (Math.abs(nn[i * 3 + 1]) > .5 ? it.z * .5 : 0); col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; }
      o += k; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
  }
  /* ---------- Grundgerüst ---------- */
  function init(canvas) {
    R = BREnv.renderer(canvas, { maxDpr: coarse() ? 1.5 : 1.75 }); R.info.autoReset = true; scene = new T.Scene(); post = FX.post(R);
    cam = new T.PerspectiveCamera(60, 1, .1, 700); hemi = new T.HemisphereLight(0xffffff, 0x8a6a5a, .28); scene.add(hemi);
    sun = new T.DirectionalLight(0xffffff, 1.45); sun.castShadow = true; const big = !coarse(); sun.shadow.mapSize.set(big ? 2048 : 1024, big ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 100 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
    post.on = q > 0; setTheme('menu');
  }
  let sky = null;
  function setTheme(id) {
    const th = THEMES[id] || THEMES.cucina; theme = Object.assign({ id }, th);
    if (!envT[id]) { const tm = R.toneMapping; envT[id] = BREnv.env(R, { top: th.sky[0], mid: th.sky[1], bot: th.sky[2] }); R.toneMapping = tm; } scene.environment = envT[id];
    if (!sky) { sky = FX.sky(); scene.add(sky); }
    const u = sky.material.uniforms; u.c0.value.copy(lin(th.sky[0])); u.c1.value.copy(lin(th.sky[1])); u.c2.value.copy(lin(th.sky[2])); u.sc.value.copy(lin(th.sun)); u.sd.value.set(...th.sd).normalize(); u.cl.value = th.cl || 0; u.st.value = th.st || 0; u.au.value = th.au || 0;
    scene.fog = new T.Fog(lin(th.sky[1]), 90, 480); expo = th.exp; if (post) post.bloom.value = th.bl; sun.color.copy(lin(th.sun)); hemi.color.copy(lin(th.sky[1])); hemi.groundColor.copy(lin(th.sky[2])); if (post) post.flashCol.value.set(1, 1, 1);
  }
  // Himmelstreppe: Himmel zwischen zwei Welten überblenden
  const mixC = (a, b, u) => lin(a).lerp(lin(b), u);
  function skyBlend(ia, ib, k) {
    const a = THEMES[ia], b = THEMES[ib], u = sky.material.uniforms, m = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * k; u.c0.value.copy(mixC(a.sky[0], b.sky[0], k)); u.c1.value.copy(mixC(a.sky[1], b.sky[1], k)); u.c2.value.copy(mixC(a.sky[2], b.sky[2], k)); u.sc.value.copy(mixC(a.sun, b.sun, k)); u.cl.value = m(a.cl, b.cl); u.st.value = m(a.st, b.st); u.au.value = m(a.au, b.au);
    scene.fog.color.copy(u.c1.value); scene.fog.near = 60; scene.fog.far = 260; expo = m(a.exp, b.exp); post.bloom.value = m(a.bl, b.bl) + .15; sun.color.copy(u.sc.value); hemi.color.copy(u.c1.value);
  }
  function resize(w, h) { W = w; H = h; if (!R) return; R.setSize(w, h, false); cam.aspect = w / h; baseFov = w < h ? 74 : 60; cam.fov = baseFov; cam.updateProjectionMatrix(); const d = R.getPixelRatio(); if (post) post.size(w * d, h * d, q >= 2 && !coarse()); }
  let baseFov = 60, fovKick = 0, shakeV = 0;

  /* ---------- Welt aufbauen ---------- */
  let dynMeshes = new Map(), coinMeshes = new Map(), itemMeshes = new Map(), flags = new Map(), spinMeshes = [], hazMeshes = [], npcs = [], arrows = [], built = 0, topMat = null, sauceM = null;
  const arches = [];
  function dispose(g) { if (!g) return; scene.remove(g); g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); }); }
  function clearWorld() { sauceM = null; built = 0; dispose(worldGroup); dispose(propGroup); worldGroup = propGroup = null; dynMeshes = new Map(); coinMeshes = new Map(); itemMeshes = new Map(); flags = new Map(); spinMeshes = []; hazMeshes = []; npcs = []; arrows = []; arches.length = 0; }
  const TINT = { cp: '#4ade80', start: '#cdbcf5', goal: '#ffd23a', mover: '#3aa8ff', pole: '#c8ccd3', wall: '#ff8a5a', gold: '#ffcf3a' };
  const matTop = () => { const th = theme, m = new T.MeshStandardMaterial({ map: topTex(th.top), vertexColors: true, roughness: th.top === 'marble' || th.top === 'grid' ? .2 : .4, envMapIntensity: .6 }); if (th.glow) { m.emissive = lin('#b86aff'); m.emissiveMap = gridGlow(); m.emissiveIntensity = 1.25; } return m; };
  function buildWorld(Wd, themeId) {
    clearWorld(); setTheme(themeId); if (menuGroup) menuGroup.visible = false; worldGroup = new T.Group(); scene.add(worldGroup); topMat = matTop();
    const cells = new Map(); addObjs(Wd, (o, it) => { const k = Math.floor(o.x / 48) + ',' + Math.floor(o.z / 48); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(...it); });
    for (const list of cells.values()) { const m = new T.Mesh(merge(list), topMat); m.castShadow = m.receiveShadow = true; worldGroup.add(m); }
    npcSetup(Wd, themeId); props(themeId, Wd);
  }
  const G1 = {}, M1 = {}; const geo = (k, f) => { if (!G1[k]) { let g = f(); if (g.index) g = g.toNonIndexed(); g.userData.keep = 1; G1[k] = g; } return G1[k]; };
  const mulC = (c, k) => c.clone().multiplyScalar(k);
  // Plattform = farbige Deckschicht + Sockel; große Flächen bekommen eine hängende Insel und Deko an den Ecken
  function slab(o, col, big) {
    const th = theme, out = [], h1 = Math.min(o.h * .5, .34); out.push({ g: rbox(o.w, h1, o.d), x: o.x, y: o.y + o.h / 2 - h1 / 2, z: o.z, col });
    const h2 = o.h - h1 + .02, un = o.tint === 'pole' || o.tint === 'wall' || o.tint === 'pillar' ? mulC(col, .8) : lin(th.under); out.push({ g: rbox(Math.max(.2, o.w - .16), h2, Math.max(.2, o.d - .16)), x: o.x, y: o.y - o.h / 2 + h2 / 2, z: o.z, col: un });
    if (big && o.w >= 3 && o.d >= 3 && o.h >= .7) { const rr = Math.min(o.w, o.d) * .46, n = Math.max(1, Math.round(Math.max(o.w, o.d) / Math.min(o.w, o.d) / 1.3)); for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5, hh = 1.6 + ((o.id * 7 + i * 13) % 10) * .14; out.push({ g: geo('isle' + rr.toFixed(1) + hh.toFixed(1), () => { const g = new T.ConeGeometry(rr, hh, 9, 2); g.rotateX(PI); return g; }), x: o.x + (o.w > o.d ? t * o.w : 0), y: o.y - o.h / 2 - hh / 2 + .05, z: o.z + (o.d > o.w ? t * o.d : 0), col: mulC(lin(th.under), .75) }); } }
    if (big && o.seg === 'plate' || o.tint === 'cp' || o.tint === 'start') { const d = th.deco, q = (o.id * 31) % 4, sg = [[1, 1], [-1, 1], [1, -1], [-1, -1]]; for (let i = 0; i < 2; i++) { const [a, b] = sg[(q + i * 3) % 4], x = o.x + a * (o.w / 2 - .35), z = o.z + b * (o.d / 2 - .35), y = o.y + o.h / 2; if (i % 2) { out.push({ g: geo('dcyl', () => new T.CylinderGeometry(.07, .09, .4, 8)), x, y: y + .2, z, col: lin(d[2 % d.length]) }, { g: geo('dcap', () => new T.SphereGeometry(.24, 12, 7, 0, PI * 2, 0, PI / 2)), x, y: y + .36, z, col: lin(d[0]) }); } else out.push({ g: geo('dball', () => new T.IcosahedronGeometry(.2, 1)), x, y: y + .16, z, col: lin(d[1 % d.length]) }, { g: geo('dball2', () => new T.IcosahedronGeometry(.12, 1)), x: x - a * .26, y: y + .1, z, col: lin(d[0]) }); } }
    return out;
  }
  const phys = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: lin(c), roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }, o || {}));
  const glowM = (c, k) => { const m = new T.MeshBasicMaterial({ color: lin(c) }); m.color.multiplyScalar(k || 2.4); return m; };
  function addObjs(Wd, statics) {
    const th = theme, colFor = o => lin(o.tint && TINT[o.tint] ? TINT[o.tint] : th.pal[(Math.abs(Math.round(o.x * 3 + o.z * 7)) + (o.seg || '').length) % th.pal.length]);
    for (let oi = built; oi < Wd.objs.length; oi++) { const o = Wd.objs[oi], put = (m, map) => { m.position.set(o.x, o.y, o.z); m.castShadow = m.receiveShadow = true; worldGroup.add(m); if (map !== false) dynMeshes.set(o.id, m); return m; };
      if (o.kind === 'solid' && !o.move) { const it = slab(o, colFor(o), o.seg === 'plate' || o.seg === undefined || o.tint === 'cp'); if (statics) statics(o, it); else { it.forEach(i => { i.x -= o.x; i.y -= o.y; i.z -= o.z; }); put(new T.Mesh(merge(it), topMat), false); } }
      else if (o.kind === 'solid') { const it = slab(Object.assign({}, o, { x: 0, y: 0, z: 0, seg: 'm' }), colFor(o)); put(new T.Mesh(merge(it), topMat)); const l = new T.Mesh(geo('mvr', () => new T.TorusGeometry(.34, .06, 8, 24)), glowM('#8adcff', 1.8)); l.rotation.x = PI / 2; l.position.y = o.h / 2 + .03; dynMeshes.get(o.id).add(l); }
      else if (o.kind === 'fall') { put(new T.Mesh(rbox(o.w, o.h, o.d), new T.MeshStandardMaterial({ map: crackTex(), roughness: .7, color: lin('#e0b080') }))); }
      else if (o.kind === 'ice') put(new T.Mesh(rbox(o.w, o.h, o.d), new T.MeshPhysicalMaterial({ color: lin('#9ae0ff'), roughness: .03, transparent: true, opacity: .86, clearcoat: 1, map: topTex('frost') })));
      else if (o.kind === 'blink') put(new T.Mesh(rbox(o.w, o.h, o.d), new T.MeshPhysicalMaterial({ color: lin('#3af0ff'), emissive: lin('#1ab0ff'), emissiveIntensity: .7, roughness: .1, transparent: true, opacity: .8, clearcoat: 1 })));
      else if (o.kind === 'conv' || o.kind === 'boost') { const L = Math.abs(o.dz) > .5 ? o.d : o.w, Q = Math.abs(o.dz) > .5 ? o.w : o.d, bo = o.kind === 'boost', t = arrowTex(bo).clone(); t.needsUpdate = true; const m = put(new T.Mesh(rbox(Q, o.h, L), new T.MeshStandardMaterial(Object.assign({ map: t, roughness: .5 }, bo ? { emissive: lin('#ffffff'), emissiveMap: t, emissiveIntensity: .7 } : {})))); m.rotation.y = Math.atan2(o.dx, o.dz) + (bo ? 0 : PI); arrows.push({ t, v: bo ? 2.4 : .9 }); }
      else if (o.kind === 'bounce') { const m = put(new T.Mesh(rbox(o.w, o.h, o.d), phys('#ff3a7a'))), rr = Math.min(o.w, o.d); const pad = new T.Mesh(geo('pad' + rr.toFixed(1), () => new T.CylinderGeometry(rr * .38, rr * .42, .18, 28)), phys('#ffe14a')); pad.position.y = o.h / 2 + .09; const ring = new T.Mesh(geo('padr' + rr.toFixed(1), () => new T.TorusGeometry(rr * .4, .06, 8, 32)), glowM('#ffb0d0', 1.8)); ring.rotation.x = PI / 2; ring.position.y = o.h / 2 + .16; m.add(pad, ring); m.userData.pad = pad; }
      else if (o.kind === 'tile') { const c = lin(o.sp === 'jump' ? '#ff3a9a' : o.sp === 'hard' ? '#ffd23a' : th.pal[(o.gi * 2 + o.gj * 3 + o.L) % th.pal.length]); const m = put(new T.Mesh(rbox(o.w, o.h, o.d), new T.MeshStandardMaterial({ map: topTex(th.top), roughness: .4, color: c, envMapIntensity: .6 }))); m.castShadow = false; }
      else if (o.kind === 'kill') { const ar = Wd.mode === 'lava' || Wd.mode === 'giostra', m = new T.Mesh(new T.BoxGeometry(ar ? 1500 : o.w, o.h, ar ? 1500 : o.d), liq()); m.position.set(o.x, o.y, o.z); worldGroup.add(m); }
      else if (o.kind === 'spin') { const g = new T.Group(); g.position.set(o.x, o.y + .5, o.z); const beam = new T.Mesh(new T.CylinderGeometry(o.r, o.r, o.len * 2, 18), new T.MeshPhysicalMaterial({ map: stripeTex(), roughness: .25, clearcoat: 1, color: lin(o.high ? '#8adcff' : '#ffffff') })); beam.rotation.z = PI / 2; beam.castShadow = true; g.add(beam); for (const s of [-1, 1]) { const cap = new T.Mesh(new T.SphereGeometry(o.r * 1.25, 16, 12), glowM(o.high ? '#3ac8ff' : '#ff3a3a', 1.6)); cap.position.x = s * o.len; g.add(cap); } const hub = new T.Mesh(new T.CylinderGeometry(o.r * 1.9, o.r * 1.9, o.r * 2.6, 20), phys('#ffd23a')); g.add(hub); worldGroup.add(g); spinMeshes.push({ o, g }); }
      else if (o.kind === 'coin') { const m = coinMesh(); m.position.set(o.x, o.y, o.z); worldGroup.add(m); coinMeshes.set(o.id, m); }
      else if (o.kind === 'item') { const m = itemMesh(o.type); m.position.set(o.x, o.y, o.z); worldGroup.add(m); itemMeshes.set(o.id, m); }
      else if (o.kind === 'haz') hazMesh(o);
      else if (o.kind === 'check') { const f = flag(); f.position.set(o.x + Math.min(o.w, o.d) * .38, o.y - 1, o.z); worldGroup.add(f); flags.set(o.n, f); }
      else if (o.kind === 'goal') worldGroup.add(arch(o));
    }
    built = Wd.objs.length;
  }
  const liqC = {}; const liq = o => { const k = theme.id + (o ? 'a' : ''); return liqC[k] || (liqC[k] = FX.liquid(theme.liq, Object.assign({ fog: theme.sky[1] }, o || {}))); };
  function hazMesh(o) {
    const g = new T.Group(); g.position.set(o.x, o.y, o.z); g.rotation.y = Math.atan2(o.fx, o.fz); worldGroup.add(g); const e = { o, g }; const M = (ge, ma, x, y, z) => { const m = new T.Mesh(ge, ma); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    if (o.type === 'pend') { const st = new T.MeshStandardMaterial({ color: lin('#d8dce4'), metalness: .9, roughness: .25 }); for (const s of [-1, 1]) M(geo('pp', () => new T.CylinderGeometry(.12, .16, 7.2, 10)), st, s * 3.6, 2.8); M(geo('pb', () => { const b = new T.CylinderGeometry(.14, .14, 7.4, 10); b.rotateZ(PI / 2); return b; }), phys('#ff3a7a'), 0, 6.3); e.arm = new T.Group(); e.arm.position.y = 6.3; g.add(e.arm); const rod = new T.Mesh(geo('pr', () => new T.CylinderGeometry(.06, .06, 1, 8)), st); rod.scale.y = o.L; rod.position.y = -o.L / 2; const b = new T.Mesh(geo('pball' + o.r, () => new T.SphereGeometry(o.r, 28, 20)), ballMat()); b.position.y = -o.L; b.castShadow = true; const bd = new T.Mesh(geo('pbd' + o.r, () => new T.TorusGeometry(o.r * 1.01, .07, 8, 28)), glowM('#ffd23a', 1.5)); bd.position.y = -o.L; bd.rotation.y = PI / 2; e.arm.add(rod, b, bd); }
    if (o.type === 'press') { const w = o.hw * 2, l = o.hl * 2; e.head = M(geo('ph' + w + l, () => rbox(w, 1.1, l).clone()), new T.MeshStandardMaterial({ color: lin('#ffffff'), map: hazTex(), roughness: .4 }), 0, 4); const rod = new T.Mesh(geo('phr', () => new T.CylinderGeometry(.3, .3, 5, 14)), new T.MeshStandardMaterial({ color: lin('#c8ccd4'), metalness: 1, roughness: .2 })); rod.position.y = 3; e.head.add(rod); e.floor = M(geo('pf' + w + l, () => new T.BoxGeometry(w, .03, l)), new T.MeshBasicMaterial({ color: lin('#ff3a2a'), transparent: true, opacity: .3 }), 0, .02); e.floor.castShadow = false; }
    if (o.type === 'laser') { for (const s of [-1, 1]) { M(geo('lp', () => new T.CylinderGeometry(.16, .22, 1.3, 14)), phys('#3a3a4a'), s * (o.hw - .1), .65); M(geo('lk', () => new T.SphereGeometry(.17, 14, 10)), glowM('#ff3a6a', 1.8), s * (o.hw - .1), 1.36); } e.beams = [.42, .74].map(y => { const b = M(geo('lb' + o.hw, () => { const q = new T.CylinderGeometry(.05, .05, o.hw * 2 - .2, 8); q.rotateZ(PI / 2); return q; }), glowM('#ff2a5a', 5), 0, y); b.castShadow = false; return b; }); }
    if (o.type === 'roll') { worldGroup.remove(g); e.ball = new T.Mesh(geo('rb' + o.r, () => new T.SphereGeometry(o.r, 28, 20)), ballMat()); e.ball.castShadow = true; worldGroup.add(e.ball); }
    if (o.type === 'cannon') { const b = new T.Group(); b.position.y = .55; b.rotation.x = .7; const tube = new T.Mesh(geo('ct', () => new T.CylinderGeometry(.85, 1, 2.2, 28, 1, true)), phys('#4a3aff', { side: T.DoubleSide })); tube.position.y = .5; b.add(tube); const rim = new T.Mesh(geo('cr', () => new T.TorusGeometry(.9, .13, 12, 32)), phys('#ffd23a')); rim.rotation.x = PI / 2; rim.position.y = 1.6; b.add(rim); const gl = new T.Mesh(geo('cg', () => new T.CircleGeometry(.8, 28)), glowM('#ff8a3a', 2)); gl.rotation.x = -PI / 2; gl.position.y = 1.1; b.add(gl); b.traverse(m => { m.castShadow = true; }); g.add(b); for (const s of [-1, 1]) M(geo('cw', () => { const q = new T.CylinderGeometry(.6, .6, .22, 24); q.rotateZ(PI / 2); return q; }), phys('#ff3a7a'), s * 1.05, .5); }
    if (o.type === 'tele') { for (const end of [0, 1]) { const q = new T.Group(); if (end) { const dx = o.tx - o.x, dz = o.tz - o.z; q.position.set(-(dx * o.sx + dz * o.sz), o.ty - o.y, dx * o.fx + dz * o.fz); } const p = new T.Mesh(geo('tp', () => new T.CylinderGeometry(.95, .95, .5, 32, 1, true)), phys('#2ae88a', { side: T.DoubleSide })); p.position.y = .25; const rm = new T.Mesh(geo('tr', () => new T.TorusGeometry(.98, .12, 12, 36)), phys('#1ab868')); rm.rotation.x = PI / 2; rm.position.y = .5; const sw = new T.Mesh(geo('ts', () => new T.CircleGeometry(.92, 32)), new T.MeshBasicMaterial({ map: swirlTex(), color: new T.Color(1.6, 1.6, 1.9) })); sw.rotation.x = -PI / 2; sw.position.y = .42; q.add(p, rm, sw); g.add(q); (e.sw = e.sw || []).push(sw); } }
    if (o.type === 'bump') { M(geo('bs', () => new T.CylinderGeometry(.35, .5, .7, 20)), phys('#fff2d8'), 0, .35); e.cap = M(geo('bc', () => new T.SphereGeometry(.85, 28, 14, 0, PI * 2, 0, PI / 2)), phys('#ff3a5a'), 0, .55); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, d = new T.Mesh(geo('bd', () => new T.SphereGeometry(.14, 10, 8)), glowM('#ffffff', 1.1)); d.position.set(Math.cos(a) * .62, .5, Math.sin(a) * .62); d.scale.y = .5; e.cap.add(d); } }
    hazMeshes.push(e);
  }
  const ballMat = () => { const id = theme.id; if (!M1['bm' + id]) { const c = { cucina: ['#7a4226', '#c8301a'], spiaggia: ['#ffffff', '#ff4a5a'], galassia: ['#b06aff', '#ffd27a'], giungla: ['#8a5a2a', '#5a3a1a'], neon: ['#ff2aa8', '#3af0ff'], ghiaccio: ['#ffffff', '#b8e4ff'], vulcano: ['#3a2a30', '#ff6a1a'], paradiso: ['#ffffff', '#ffd23a'] }[id] || ['#7a4226', '#c8301a']; M1['bm' + id] = new T.MeshPhysicalMaterial({ map: ctex('ball' + id, 256, 128, (x, w, h) => { x.fillStyle = c[0]; x.fillRect(0, 0, w, h); x.fillStyle = c[1]; if (id === 'spiaggia' || id === 'neon' || id === 'paradiso') for (let i = 0; i < 6; i++) x.fillRect(i * w / 6, 0, w / 12, h); else { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { x.beginPath(); x.arc(r() * w, r() * h, 4 + r() * 12, 0, 7); x.fill(); } } }), roughness: .45, clearcoat: .6 }); if (id === 'vulcano' || id === 'neon') { M1['bm' + id].emissive = lin(c[1]); M1['bm' + id].emissiveMap = M1['bm' + id].map; M1['bm' + id].emissiveIntensity = .5; } } return M1['bm' + id]; };
  function itemMesh(type) {
    const g = new T.Group(); if (type === 'brain') { const m = phys('#ff7ab0', { roughness: .3, emissive: lin('#ff3a8a'), emissiveIntensity: .35 }); for (const s of [-1, 1]) { const a = new T.Mesh(geo('brh', () => { const b = new T.IcosahedronGeometry(.36, 4), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .11 * Math.sin(x * 17 + Math.sin(z * 14) * 2) * Math.sin(y * 15 + z * 9); p.setXYZ(i, x * k * .82, y * k * .85, z * k * 1.15); } b.computeVertexNormals(); return b; }), m); a.position.x = s * .19; a.castShadow = true; g.add(a); } const r = new T.Mesh(geo('brr', () => new T.TorusGeometry(.68, .035, 8, 40)), glowM('#ffd23a', 2.2)); g.add(r); return g; }
    const c = { shield: '#3ac8ff', wings: '#ffffff', magnet: '#ff3a5a' }[type], e = { shield: '🛡️', wings: '🪽', magnet: '🧲' }[type]; const b = new T.Mesh(geo('itb', () => new T.SphereGeometry(.52, 28, 20)), new T.MeshPhysicalMaterial({ color: lin(c), transparent: true, opacity: .3, roughness: .02, clearcoat: 1, depthWrite: false })); g.add(b, emoji(e, .75)); const r = new T.Mesh(geo('itr', () => new T.TorusGeometry(.56, .03, 8, 36)), glowM(c, 2)); g.add(r); return g;
  }
  const emoji = (e, s) => { const t = ctex('em' + e, 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '96px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70); }), sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.scale.setScalar(s || 1); return sp; };
  function appendObjs(Wd) { addObjs(Wd, null); }
  // Torre Infinita: steigende Flüssigkeit
  function sauce(y, x, z) { if (!sauceM) { sauceM = new T.Mesh(new T.PlaneGeometry(500, 500), liq({ alpha: .95 })); sauceM.rotation.x = -PI / 2; } if (!sauceM.parent && worldGroup) worldGroup.add(sauceM); sauceM.position.set(x || 0, y, z || 0); }
  function npcSetup(Wd, themeId) {
    const L = BRChars.LIST; if (Wd.mode !== 'obby') return; const cps = (Wd.cps || []).filter((c, i) => c.n && i % 3 === 1).slice(0, 4); cps.forEach((c, i) => { const ch = L[(i * 7 + themeId.length * 3 + c.n) % L.length], b = BRChars.build(ch.id), side = 2.6, ang = [0, PI / 2, PI, -PI / 2][c.hd || 0]; b.group.position.set(c.x - Math.cos(ang) * side, c.y, c.z + Math.sin(ang) * side); b.group.rotation.y = ang + PI / 2 + .5; b.group.traverse(o => { o.castShadow = false; }); worldGroup.add(b.group); npcs.push({ b, ch, cp: c.n, x: b.group.position.x, z: b.group.position.z, said: false }); });
  }
  const arrowTex = bo => ctex('arrow' + !!bo, 128, 128, (x, w, h) => { x.fillStyle = bo ? '#3a0a6a' : '#2a2a33'; x.fillRect(0, 0, w, h); x.strokeStyle = bo ? '#ff5ae0' : '#ffd23a'; x.lineWidth = 16; x.lineCap = 'round'; x.lineJoin = 'round'; for (const y of [18, 82]) { x.beginPath(); x.moveTo(26, y + 32); x.lineTo(64, y); x.lineTo(102, y + 32); x.stroke(); } });
  const stripeTex = () => ctex('stripes', 128, 16, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff2a3a'; x.fillRect(i * 16, 0, 16, h); } });
  const hazTex = () => ctex('haztex', 128, 128, (x, w, h) => { x.fillStyle = '#ffc81a'; x.fillRect(0, 0, w, h); x.fillStyle = '#26202c'; for (let i = -2; i < 6; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 16, 0); x.lineTo(i * 32 + 80, 128); x.lineTo(i * 32 + 64, 128); x.fill(); } });
  const crackTex = () => ctex('crackt', 128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,40,10,.6)'; x.lineWidth = 3; let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) { let a = r() * w, b = r() * h; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 4; k++) x.lineTo(a += (r() - .5) * 50, b += (r() - .5) * 50); x.stroke(); } });
  const swirlTex = () => ctex('swirl', 128, 128, (x, w, h) => { x.fillStyle = '#2a0a6a'; x.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { x.strokeStyle = ['#3af0ff', '#ff5ae0', '#ffffff', '#8a5aff'][k]; x.lineWidth = 7; x.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .13 + k * PI / 2, q = i * 1.1; x.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); } x.stroke(); } });
  let coinGeo = null, coinMat = null;
  function coinMesh() {
    if (!coinGeo) { coinGeo = new T.CylinderGeometry(.42, .42, .1, 32); coinGeo.rotateX(PI / 2); const face = ctex('coinface', 128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 54, 10, 64, 64, 64); g.addColorStop(0, '#fff2a0'); g.addColorStop(.7, '#ffc21a'); g.addColorStop(1, '#c88a00'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#a86a00'; x.font = '700 64px Fredoka, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('B', 64, 68); }); coinMat = [new T.MeshStandardMaterial({ color: lin('#ffb81a'), metalness: 1, roughness: .25 }), new T.MeshStandardMaterial({ map: face, metalness: .6, roughness: .3, emissive: lin('#3a2400') }), new T.MeshStandardMaterial({ map: face, metalness: .6, roughness: .3, emissive: lin('#3a2400') })]; }
    const m = new T.Mesh(coinGeo, coinMat); m.castShadow = true; return m;
  }
  function flag() {
    const g = new T.Group(), pole = new T.Mesh(new T.CylinderGeometry(.06, .07, 3, 12), new T.MeshStandardMaterial({ color: lin('#e8e8ee'), metalness: 1, roughness: .2 })); pole.position.y = 1.5; g.add(pole);
    const knob = new T.Mesh(new T.SphereGeometry(.13, 16, 12), new T.MeshPhysicalMaterial({ color: lin('#ffd23a'), clearcoat: 1, roughness: .2 })); knob.position.y = 3.05; g.add(knob);
    const cloth = new T.Mesh(new T.PlaneGeometry(1.3, .8, 12, 4), new T.MeshStandardMaterial({ color: lin('#c8c8d0'), side: T.DoubleSide, roughness: .7 })); cloth.position.set(.68, 2.5, 0); g.add(cloth); g.userData.cloth = cloth; g.userData.base = cloth.geometry.attributes.position.array.slice(); pole.castShadow = true; return g;
  }
  function arch(o) {
    const g = new T.Group(); g.position.set(o.x, o.y - 1.2, o.z); const mat = new T.MeshPhysicalMaterial({ color: lin('#ffd23a'), metalness: .6, roughness: .2, clearcoat: 1 });
    const ar = new T.Mesh(new T.TorusGeometry(3, .32, 16, 48, PI), mat); ar.rotation.y = o.w > o.d ? 0 : PI / 2; ar.castShadow = true; g.add(ar);
    const cup = new T.Group(); cup.position.y = 4.3; const bowl = new T.Mesh(new T.LatheGeometry([[0, 0], [.5, .1], [.75, .8], [.8, 1.1], [0, 1.0]].map(p => new T.Vector2(p[0], p[1])), 32), mat); cup.add(bowl); const stem = new T.Mesh(new T.CylinderGeometry(.12, .4, .7, 20), mat); stem.position.y = -.3; cup.add(stem); g.add(cup); g.userData.cup = cup; arches.push(g);
    return g;
  }
  /* ---------- Kulisse je Welt (weit weg, ohne Schatten) ---------- */
  const P3 = (g, geoK, f, mat, x, y, z, sx, sy, sz) => { const m = new T.Mesh(geo(geoK, f), mat); m.position.set(x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); g.add(m); return m; };
  const S1 = () => new T.SphereGeometry(1, 24, 16), CY = () => new T.CylinderGeometry(1, 1, 1, 20), CO = () => new T.ConeGeometry(1, 1, 20), matC = {}; const pm = (c, o) => matC[c + JSON.stringify(o || 0)] || (matC[c + JSON.stringify(o || 0)] = phys(c, Object.assign({ roughness: .35, clearcoat: .7 }, o || {})));
  const sat = (c, o) => pm(c, Object.assign({ roughness: .8, clearcoat: 0 }, o || {}));
  const PROP = {
    cucina: [
      g => { const m = P3(g, 'pz', () => new T.CylinderGeometry(1, 1, .12, 3), pm('#f2c25a')); m.rotation.x = PI / 2; [[.2, 0], [-.3, .3], [-.2, -.35]].forEach(([x, y]) => { const c = P3(g, 'pzs', () => new T.CylinderGeometry(.18, .18, .14, 16), pm('#b8301a'), x, y, .05); c.rotation.x = PI / 2; }); },
      g => { P3(g, 's1', S1, pm('#e0301a', { roughness: .12 })); P3(g, 'tl', () => new T.ConeGeometry(.35, .3, 5), pm('#3a8a2a'), 0, 1, 0); },
      g => { P3(g, 'cup', () => new T.CylinderGeometry(1, .7, 1.2, 32, 1, true), pm('#ffffff', { side: 2 })); const e = P3(g, 'cof', () => new T.CircleGeometry(.95, 32), pm('#5a2a10')); e.rotation.x = -PI / 2; e.position.y = .45; P3(g, 'hnd', () => new T.TorusGeometry(.35, .1, 8, 16), pm('#ffffff'), 1.1, 0, 0); },
      g => { P3(g, 'pot', () => new T.CylinderGeometry(1.2, 1.1, 1.4, 32), pm('#d8dce4', { metalness: 1, roughness: .18 })); P3(g, 'ps', () => new T.SphereGeometry(1.1, 28, 12, 0, PI * 2, 0, PI / 2), pm('#f0c35c'), 0, .6, 0, 1, .55, 1); for (const s of [-1, 1]) P3(g, 'ph2', () => new T.TorusGeometry(.25, .07, 8, 16), pm('#1a1a1e'), s * 1.3, .3, 0); P3(g, 's1', S1, pm('#b81e10'), 0, 1.15, 0, .5, .25, .5); },
      g => { const w = pm('#ffc83a', { roughness: .4 }); const m = P3(g, 'chz', () => new T.CylinderGeometry(1.4, 1.4, .8, 24, 1, false, 0, 1.4), w); m.position.x = -.4; },
    ],
    spiaggia: [
      g => { const tr = P3(g, 'cy', CY, sat('#a8743a'), 0, 2, 0, .2, 4, .2); tr.rotation.z = .12; for (let p = 0; p < 7; p++) { const a = p / 7 * PI * 2, l = P3(g, 's1', S1, pm('#2aa83a'), Math.cos(a) * 1.2 - .2, 4, Math.sin(a) * 1.2, 1.5, .1, .4); l.rotation.y = -a; l.rotation.z = -.35; } for (let i = 0; i < 3; i++) P3(g, 's1', S1, sat('#6a4020'), Math.cos(i * 2) * .3 - .2, 3.75, Math.sin(i * 2) * .3, .22); P3(g, 's1', S1, sat('#f2d28a'), 0, -.2, 0, 2.2, .5, 2.2); },
      g => P3(g, 's1', S1, M1.bbm || (M1.bbm = new T.MeshPhysicalMaterial({ map: ctex('bball', 256, 128, (x, w, h) => { const c = ['#ff3a3a', '#ffffff', '#3a8aff', '#ffffff', '#ffd23a', '#ffffff']; for (let i = 0; i < 6; i++) { x.fillStyle = c[i]; x.fillRect(i * w / 6, 0, w / 6 + 1, h); } }), roughness: .2, clearcoat: 1 }))),
      g => { P3(g, 'umb', () => new T.ConeGeometry(2, .7, 12, 1, true), M1.umm || (M1.umm = new T.MeshStandardMaterial({ map: ctex('umbp', 256, 32, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff5a8a'; x.fillRect(i * w / 12, 0, w / 12 + 1, h); } }), side: T.DoubleSide })), 0, 3, 0); P3(g, 'cy', CY, pm('#ffffff'), 0, 1.5, 0, .06, 3, .06); P3(g, 's1', S1, sat('#f2d28a'), 0, -.1, 0, 2, .35, 2); },
      g => { const f = P3(g, 'float', () => new T.TorusGeometry(1.2, .45, 16, 36), pm('#ff8ac0')); f.rotation.x = PI / 2; P3(g, 's1', S1, pm('#ff8ac0'), 0, 1.4, 1.2, .38); const n = P3(g, 'cy', CY, pm('#ff8ac0'), 0, .75, 1.2, .16, 1.3, .16); n.rotation.x = .1; P3(g, 'c1', CO, pm('#2a1a20'), 0, 1.35, 1.65, .14, .4, .14).rotation.x = PI / 2; },
    ],
    galassia: [
      g => { P3(g, 's1', S1, pm(['#ff9ab0', '#9ab8ff', '#bfe08a', '#ffd27a'][g.userData.i % 4], { roughness: .5 }), 0, 0, 0, 1.6); if (g.userData.i % 2) { const r = P3(g, 'ring', () => new T.RingGeometry(2, 2.9, 64), new T.MeshBasicMaterial({ color: lin('#ffe0c0'), transparent: true, opacity: .55, side: T.DoubleSide })); r.rotation.x = 1.25; } },
      g => { const c = P3(g, 'c1', CO, M1.wafer || (M1.wafer = new T.MeshStandardMaterial({ map: ctex('cone', 64, 64, (x, w, h) => { x.fillStyle = '#d99a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8662a'; x.lineWidth = 4; for (let i = -64; i < 128; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.stroke(); x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); } }), roughness: .7 })), 0, 0, 0, .8, 2.2, .8); c.rotation.x = PI;['#ff9ab0', '#bfe08a', '#fff3d6'].forEach((q, i) => P3(g, 's1', S1, sat(q), (i - 1) * .4, 1.2 + (i === 1 ? .6 : 0), 0, .62)); P3(g, 's1', S1, pm('#e8203a'), 0, 2.4, 0, .2); },
      g => { const d = P3(g, 'don', () => new T.TorusGeometry(1.1, .5, 18, 40), sat('#d8a050')); const i = P3(g, 'doni', () => new T.TorusGeometry(1.1, .52, 18, 40, PI * 2), pm('#ff7ab8'), 0, 0, .1, 1, 1, .9); d.rotation.z = i.rotation.z = 1; for (let k = 0; k < 12; k++) { const a = k * 2.4; P3(g, 'spr', () => new T.CylinderGeometry(.04, .04, .2, 6), pm(['#ffffff', '#ffd23a', '#4ae0ff'][k % 3]), Math.cos(a) * 1.1, Math.sin(a) * 1.1, .58).rotation.z = k; } },
    ],
    giungla: [
      g => { P3(g, 'cy', CY, sat('#7a5230'), 0, 0, 0, .5, 8, .5); for (let i = 0; i < 5; i++) { const a = i * 1.26; P3(g, 's1', S1, sat(i % 2 ? '#3a9a3a' : '#5ab83a'), Math.cos(a) * 1.3, 4 + Math.sin(i * 2) * .6, Math.sin(a) * 1.3, 1.5, 1.05, 1.5); } P3(g, 's1', S1, sat('#6ac84a'), 0, 5.2, 0, 1.7, 1.2, 1.7); },
      g => { for (let i = 0; i < 4; i++) { const b = P3(g, 'ban', () => new T.TorusGeometry(1.4, .3, 12, 24, 1.9), pm('#ffd52e'), 0, 0, 0); b.rotation.set(0, i * .5 - .7, -.4); } P3(g, 'cy', CY, sat('#6a4a1a'), 1.2, .9, 0, .2, .5, .2); },
      g => { P3(g, 'cy', CY, sat('#fff2d8'), 0, 0, 0, .5, 2.2, .5); P3(g, 'mush', () => new T.SphereGeometry(1.6, 28, 14, 0, PI * 2, 0, PI / 2), pm('#ff4a6a'), 0, .9, 0, 1, .8, 1); for (let i = 0; i < 6; i++) P3(g, 's1', S1, pm('#ffffff'), Math.cos(i) * 1.1, 1.75 - (i % 2) * .3, Math.sin(i) * 1.1, .22, .12, .22); },
      g => { for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; P3(g, 's1', S1, pm('#ff6ab8'), Math.cos(a) * .9, Math.sin(a) * .9, 0, .6, .6, .18); } P3(g, 's1', S1, pm('#ffd23a'), 0, 0, .1, .5, .5, .3); const st = P3(g, 'cy', CY, sat('#3a9a3a'), 0, -2.6, -.1, .12, 4, .12); st.castShadow = false; },
    ],
    neon: [
      g => { P3(g, 'dsc', () => new T.IcosahedronGeometry(1.5, 3), M1.dsc || (M1.dsc = new T.MeshStandardMaterial({ color: lin('#e8d8ff'), metalness: 1, roughness: .12, flatShading: true }))); P3(g, 'cy', CY, pm('#d8dce4', { metalness: 1 }), 0, 7.5, 0, .04, 12, .04); },
      g => { const c = ['#ff2aa8', '#2ac8ff', '#ffe14a', '#8a4aff'][g.userData.i % 4]; for (let i = 0; i < 5; i++) { const h = 2 + ((g.userData.i * 7 + i * 5) % 7); P3(g, 'bx', () => new T.BoxGeometry(1, 1, 1), sat('#1a0c38'), (i - 2) * 1.25, h / 2 - 3, 0, 1.1, h, 1.1); for (let k = 0; k < 3; k++) P3(g, 'bx', () => new T.BoxGeometry(1, 1, 1), M1['ng' + c] || (M1['ng' + c] = glowM(c, 1.6)), (i - 2) * 1.25, h - 3.3 - k * .55, .56, .8, .1, .04); } },
      g => { const r = P3(g, 'nr', () => new T.TorusGeometry(2.2, .09, 10, 64), M1['nq' + g.userData.i % 3] || (M1['nq' + g.userData.i % 3] = glowM(['#3af0ff', '#ff3ad0', '#ffe14a'][g.userData.i % 3], 2.4))); r.rotation.x = .4; P3(g, 'nr2', () => new T.TorusGeometry(1.6, .06, 10, 64), r.material).rotation.x = -.5; },
      g => { P3(g, 'bx', () => new T.BoxGeometry(1, 1, 1), sat('#2a1a48'), 0, 0, 0, 2, 3.4, 1.2); P3(g, 'spk', () => { const q = new T.CylinderGeometry(.75, .75, .1, 28); q.rotateX(PI / 2); return q; }, pm('#ff2aa8'), 0, -.6, .62); P3(g, 'spk2', () => { const q = new T.CylinderGeometry(.4, .4, .1, 28); q.rotateX(PI / 2); return q; }, pm('#3af0ff'), 0, .9, .62); },
    ],
    ghiaccio: [
      g => { for (let i = 0; i < 5; i++) { const m = P3(g, 'crys', () => new T.ConeGeometry(.5, 3, 6), pm('#a8e4ff', { roughness: .05, transparent: true, opacity: .85 }), Math.cos(i * 1.3) * .8, .6 + (i % 2) * .5, Math.sin(i * 1.3) * .8, 1 + (i % 3) * .4); m.rotation.set(Math.sin(i) * .4, 0, Math.cos(i) * .4); } P3(g, 's1', S1, sat('#ffffff'), 0, -.7, 0, 2, .6, 2); },
      g => { [1.3, .95, .65].forEach((r, i) => P3(g, 's1', S1, sat('#ffffff'), 0, [0, 1.7, 2.9][i], 0, r)); P3(g, 'c1', CO, pm('#ff8a1a'), 0, 2.9, .8, .12, .8, .12).rotation.x = PI / 2; for (const s of [-1, 1]) P3(g, 's1', S1, pm('#1a1a22'), s * .24, 3.1, .56, .09); P3(g, 'scf', () => new T.TorusGeometry(.65, .16, 10, 28), pm('#ff3a7a'), 0, 2.4, 0).rotation.x = PI / 2; },
      g => { P3(g, 'cy', CY, sat('#8a5a38'), 0, -.6, 0, .3, 1.4, .3); for (let i = 0; i < 4; i++) { P3(g, 'c1', CO, sat('#3a9a7a'), 0, .8 + i * .95, 0, 1.8 - i * .38, 1.6, 1.8 - i * .38); P3(g, 'c1', CO, sat('#ffffff'), 0, 1.12 + i * .95, 0, 1.45 - i * .34, 1.05, 1.45 - i * .34); } },
      g => { const c = P3(g, 'cup2', () => new T.CylinderGeometry(1.1, .75, 1.8, 28), pm('#ffffff', { transparent: true, opacity: .6 })); c.position.y = -.6; P3(g, 's1', S1, pm(['#ff5a8a', '#5ab8ff', '#8ae04a'][g.userData.i % 3], { roughness: .3 }), 0, .4, 0, 1.12, 1, 1.12); P3(g, 'cy', CY, pm('#ff3a5a'), .5, 1.2, 0, .08, 2.4, .08).rotation.z = -.3; },
    ],
    vulcano: [
      g => { const c = P3(g, 'volc', () => new T.CylinderGeometry(1, 3.2, 4, 18, 3, false), sat('#3a2428')); c.position.y = -1; P3(g, 'vl', () => new T.CircleGeometry(.95, 24), M1.vlm || (M1.vlm = glowM('#ff7a1a', 3)), 0, 1.02, 0).rotation.x = -PI / 2; for (let i = 0; i < 5; i++) P3(g, 's1', S1, M1.vlm, Math.cos(i * 1.25) * (1.3 + i % 2 * .4), .2 - (i % 3) * .7, Math.sin(i * 1.25) * (1.3 + i % 2 * .4), .16, .7, .16); for (let i = 0; i < 4; i++) P3(g, 's1', S1, sat('#5a4248'), Math.sin(i * 2) * .6, 2.2 + i * .9, Math.cos(i * 2) * .4, .7 + i * .22); },
      g => { const p = P3(g, 'chil', () => { const q = new T.ConeGeometry(.55, 3, 20, 8), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setX(i, a.getX(i) + Math.pow((y + 1.5) / 3, 2) * .9); } q.computeVertexNormals(); return q; }, pm('#ff2a10', { roughness: .1 })); p.rotation.x = PI; P3(g, 's1', S1, pm('#3a9a2a'), 0, 1.5, 0, .5, .2, .5); P3(g, 'cy', CY, pm('#3a9a2a'), 0, 1.9, 0, .08, .7, .08); },
      g => { for (let i = 0; i < 6; i++) { const m = P3(g, 'rk', () => new T.DodecahedronGeometry(1, 0), sat(i % 2 ? '#3a2a30' : '#54404a'), Math.cos(i) * 1.1, (i % 3) * .7, Math.sin(i) * 1.1, .8 + (i % 3) * .3); m.rotation.set(i, i * 2, i * 3); } P3(g, 'rk2', () => new T.OctahedronGeometry(.6, 0), M1.vlm || (M1.vlm = glowM('#ff7a1a', 3)), 0, 2.4, 0); },
    ],
    paradiso: [
      g => { const w = sat('#ffffff', { emissive: 0x0 }); [[0, 0, 1.6], [1.6, -.2, 1.15], [-1.7, -.15, 1.2], [.8, .8, 1.1], [-.8, .7, 1.05], [0, -.3, 1.5]].forEach(([x, y, s]) => P3(g, 's1', S1, w, x, y, 0, s, s * .8, s)); },
      g => { const w = pm('#fff8ea', { roughness: .3 }); P3(g, 'colm', () => new T.CylinderGeometry(.5, .58, 5, 16), w); P3(g, 'bx', () => new T.BoxGeometry(1, 1, 1), pm('#ffd23a', { metalness: .7 }), 0, 2.7, 0, 1.5, .4, 1.5); P3(g, 'bx', () => new T.BoxGeometry(1, 1, 1), w, 0, -2.7, 0, 1.6, .5, 1.6); P3(g, 's1', S1, sat('#ffffff'), 0, -3.2, 0, 2.2, .8, 2.2); },
      g => { const m = pm('#ffcf4a', { metalness: .85, roughness: .15 }); P3(g, 'harp', () => new T.TorusGeometry(1.4, .14, 12, 36, PI * 1.35), m).rotation.z = -.3; for (let i = 0; i < 7; i++) P3(g, 'cy', CY, pm('#ffffff'), -.9 + i * .3, 0, 0, .02, 2.2 - Math.abs(i - 3) * .35, .02); },
      g => { ['#ff4a5a', '#ffa83a', '#ffe64a', '#4ae07a', '#4aa8ff', '#a86aff'].forEach((c, i) => P3(g, 'rainb' + i, () => new T.TorusGeometry(4 - i * .28, .15, 8, 48, PI), M1['rbm' + i] || (M1['rbm' + i] = new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: .75 })))); for (const s of [-1, 1]) P3(g, 's1', S1, sat('#ffffff'), s * 3.3, 0, 0, 1.3, .9, 1.1); },
    ],
  };
  function props(id, Wd) {
    propGroup = new T.Group(); scene.add(propGroup); let s = 3 + id.length; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = PROP[id] || PROP.cucina, pts2 = (Wd.route || []).concat(Wd.cps || []);
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity; for (const p of pts2) { a0 = Math.min(a0, p.x); a1 = Math.max(a1, p.x); b0 = Math.min(b0, p.z); b1 = Math.max(b1, p.z); } const want = coarse() ? 26 : 44, tower = Wd.mode === 'tower', arena = Wd.mode === 'lava' || Wd.mode === 'giostra';
    for (let i = 0; i < 260 && propGroup.children.length < want; i++) {
      const x = a0 - 70 + r() * (a1 - a0 + 140), z = b0 - 60 + r() * (b1 - b0 + 140), sc = 3.5 + r() * 5.5; let mind = 1e9, near = null; for (const p of pts2) { const d = Math.hypot(p.x - x, p.z - z); if (d < mind) { mind = d; near = p; } } if (mind < (arena ? 26 : 15) + sc * 2.2 || mind > 95) continue;
      const g = new T.Group(); g.userData.i = i; L[Math.floor(r() * L.length)](g); g.position.set(x, (near ? near.y : 0) - 9 + r() * 15 + (tower ? r() * 60 : 0), z); g.scale.setScalar(sc); g.rotation.set((r() - .5) * .3, r() * 6, (r() - .5) * .3); g.userData.spin = (r() - .5) * .25; g.userData.bob = 1 + r() * 6; propGroup.add(g);
    }
    if (arena) return; const sea = new T.Mesh(new T.PlaneGeometry(1500, 1500), liq()); sea.rotation.x = -PI / 2; sea.position.set((a0 + a1) / 2 || 0, (Wd.killY || -10) - 2, (b0 + b1) / 2 || 0); propGroup.add(sea);
  }
  /* ---------- Jede Frame: bewegte Teile ---------- */
  function syncWorld(Wd, dt, local) {
    const lx = local ? local.x : 0, lz = local ? local.z : 0, far = (o, d) => Math.abs(o.x - lx) > d || Math.abs(o.z - lz) > d;
    for (const o of Wd.dyn) { const m = dynMeshes.get(o.id); if (!m) continue; m.visible = !far(o, 170); if (!m.visible) continue; m.position.set(o.x, o.y, o.z);
      if (o.kind === 'fall') { m.position.x += o.trig > 0 && o.trig < .55 ? Math.sin(time * 60) * .04 : 0; m.visible = !o.gone; }
      if (o.kind === 'blink') { const left = o.on - o.c; m.visible = !o.gone; m.material.opacity = left < .16 ? .3 + .5 * Math.abs(Math.sin(time * 22)) : .85; m.scale.setScalar(o.c < .05 ? .5 + o.c * 10 : 1); }
      if (o.kind === 'tile') { m.visible = o.y > o.by - 14; if (o.state === 1) { m.position.x += Math.sin(time * 50) * .05; if (!m.userData.hot) { m.userData.hot = 1; m.material.emissive = lin('#ff4a10'); } m.material.emissiveIntensity = .4 + .5 * Math.abs(Math.sin(time * 14)); } } }
    for (const s of spinMeshes) s.g.rotation.y = -s.o.ang;
    for (const e of hazMeshes) { const o = e.o, v = !far(o, 130); e.g.visible = v; if (!v) { if (e.ball) e.ball.visible = false; continue; }
      if (e.arm) e.arm.rotation.z = -o.amp * Math.sin(Wd.t * o.sp + o.ph);
      if (e.head) { const h = C.pressH(o, Wd.t); e.head.position.y = h + .55; const c = (Wd.t * o.sp + o.ph) % 1; e.floor.material.opacity = c > .3 && c < .75 ? .3 + .45 * Math.abs(Math.sin(time * 16)) : .16; if (c > .61 && c < .66 && !e.hit) { e.hit = true; if (!far(o, 12)) shake(.18); } if (c < .5) e.hit = false; }
      if (e.beams) { const on = C.laserOn(o, Wd.t), pre = !on && C.laserOn(o, Wd.t + .35); e.beams.forEach(b => { b.visible = on || (pre && Math.sin(time * 50) > 0); b.scale.y = b.scale.z = on ? 1 + Math.sin(time * 40) * .2 : .3; }); }
      if (e.ball) { const p = C.hazPos(o, Wd.t); e.ball.visible = true; e.ball.position.set(p.x, p.y, p.z); e.ball.rotation.set(o.fz ? p.f / o.r * Math.sign(o.fz) : 0, 0, o.fx ? -p.f / o.r * Math.sign(o.fx) : 0); }
      if (e.sw) e.sw.forEach(s => { s.rotation.z += dt * 3; }); if (e.cap) { const q = Wd.t - (o.hitT || -9); e.cap.scale.setScalar(q < .3 ? 1 + .3 * Math.sin(q / .3 * PI) : 1); } }
    for (const a of arrows) a.t.offset.y -= dt * a.v;
    if (local) { for (const [id, m] of coinMeshes) { m.visible = !local.got.has(id) && !far(m.position, 110); if (m.visible) m.rotation.y += dt * 3; } for (const [id, m] of itemMeshes) { m.visible = !local.got.has(id); m.rotation.y += dt * 1.6; m.position.y += Math.sin(time * 3 + id) * .004; } }
    for (const [n, f] of flags) { if (far(f.position, 90)) continue; const c = f.userData.cloth, p = c.geometry.attributes.position, b = f.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.setZ(i, Math.sin(time * 6 + x * 4) * .08 * (x + .65)); } p.needsUpdate = true; if (local && local.cp >= n) c.material.color = lin('#3ae07a'); }
    for (const a of arches) a.userData.cup.rotation.y += dt;
    if (propGroup) propGroup.children.forEach(g => { if (g.userData.spin) g.rotation.y += g.userData.spin * dt; if (g.userData.bob) g.position.y += Math.sin(time * .7 + g.userData.bob) * .01; });
    for (const n of npcs) { n.b.group.visible = !far(n, 48); if (n.b.group.visible) BRChars.animate(n.b.rig, time + n.cp, 0, Math.sin(time * 3 + n.cp) > .7); }
  }
  // Zuschauer-Figur in der Nähe? → einmal ihren Spruch sagen
  function npcNear(x, z) { for (const n of npcs) if (!n.said && Math.hypot(n.x - x, n.z - z) < 6) { n.said = true; return n.ch; } return null; }

  /* ---------- Figuren (Spieler, Computer, Mitspieler) ---------- */
  function tagSprite(text, color) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.font = '600 30px Fredoka, sans-serif'; const w = Math.min(250, x.measureText(text).width + 30); x.fillStyle = 'rgba(20,10,40,.7)'; x.beginPath(); x.roundRect ? x.roundRect(128 - w / 2, 8, w, 46, 23) : x.rect(128 - w / 2, 8, w, 46); x.fill(); x.fillStyle = color || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 32); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.material.color.setScalar(1.7); s.scale.set(2, .5, 1); s.renderOrder = 10; return s; }
  function addActor(charId, name, color, ghost) {
    const b = BRChars.build(charId), g = new T.Group(); g.add(b.group); scene.add(g);
    if (name) { const t = tagSprite(name, color); t.position.y = 2.3; g.add(t); }
    if (ghost) b.group.traverse(o => { if (o.isMesh) { o.castShadow = false; } });
    const sh = new T.Mesh(new T.CircleGeometry(.45, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22, depthWrite: false })); sh.rotation.x = -PI / 2; sh.renderOrder = 1; scene.add(sh);
    const a = { g, b, sh, yaw: 0, sq: 1, t: Math.random() * 10, ghost }; actors.push(a); return a;
  }
  function removeActor(a) { scene.remove(a.g); scene.remove(a.sh); const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); }
  function clearActors() { while (actors.length) removeActor(actors[0]); }
  // P: Physik-Zustand; Figur folgt mit Drehung, Squash beim Landen, Animation
  function syncActor(a, P, dt) {
    a.t += dt; a.g.visible = !(P.dead > 0) && !P.hidden; a.sh.visible = a.g.visible;
    a.g.position.set(P.x, P.y, P.z); let d = (P.yaw || 0) - a.yaw; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; a.yaw += d * Math.min(1, dt * 12); a.b.group.rotation.y = a.yaw;
    if (P.events && P.events.includes('land')) a.sq = .75; a.sq += (1 - a.sq) * Math.min(1, dt * 10); a.b.group.scale.set(1 + (1 - a.sq) * .5, a.sq, 1 + (1 - a.sq) * .5);
    const mv = Math.min(1, Math.hypot(P.vx || 0, P.vz || 0) / 7), air = !P.ground && (P.air || 0) > .06; BRChars.animate(a.b.rig, a.t, mv, air);
    if (air) a.b.group.rotation.x = Math.max(-.25, Math.min(.25, (P.vy || 0) * -.012)); else a.b.group.rotation.x = 0;
    if (P.inv > 0) a.g.visible = Math.floor(a.t * 16) % 2 === 0 || P.dead > 0 ? a.g.visible : a.g.visible;
    // Schatten auf dem Boden darunter
    a.sh.position.set(P.x, (P.groundY !== undefined ? P.groundY : P.y) + .03, P.z); const hgt = Math.max(0, P.y - (P.groundY !== undefined ? P.groundY : P.y)); a.sh.scale.setScalar(Math.max(.4, 1 - hgt * .08)); a.sh.material.opacity = .25 * Math.max(.2, 1 - hgt * .1);
  }
  /* ---------- Partikel ---------- */
  let pts = null; const PN = 700, pv = [];
  function initParts() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(PN * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(PN * 3), 3)); pts = new T.Points(g, new T.PointsMaterial({ size: .3, vertexColors: true, transparent: true, depthWrite: false, map: ctex('pdot', 64, 64, (x, w, h) => { const q = x.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.55, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, w, h); }) })); pts.frustumCulled = false; scene.add(pts); for (let i = 0; i < PN; i++) pv.push({ life: 0 }); }
  const COLS = ['#ff4a7a', '#ffd23a', '#4ab0ff', '#5ae07a', '#c86aff', '#ffffff']; let pi = 0;
  function part(o) { if (!pts) initParts(); pi = (pi + 1) % PN; Object.assign(pv[pi], { g: 14 }, o); }
  function burst(x, y, z, n, col, sp, up) { if (q < 1) n = n >> 1; for (let i = 0; i < n; i++) part({ x, y, z, vx: (Math.random() - .5) * sp, vy: Math.random() * (up || sp), vz: (Math.random() - .5) * sp, life: .6 + Math.random() * .7, c: lin(col || COLS[(Math.random() * COLS.length) | 0]).multiplyScalar(1.5) }); }
  const TRAILS = { funken: ['#ffd23a', '#ff8a1a', '#fff2a0'], herzen: ['#ff5a9a', '#ff8ac0', '#ffffff'], regenbogen: ['#ff4a5a', '#ffa83a', '#ffe64a', '#4ae07a', '#4aa8ff', '#a86aff'], spaghetti: ['#f0c35c', '#e8331a', '#ffe0a0'], sterne: ['#ffffff', '#8adcff', '#c8a8ff'], neon: ['#3af0ff', '#ff3ad0', '#8aff3a'] };
  function trail(id, P, dt) { const c = TRAILS[id]; if (!c || q < 1 || Math.hypot(P.vx || 0, P.vz || 0) < 3 || P.dead > 0) return; const n = Math.random() < dt * 60 ? 1 : 0; for (let i = 0; i < n; i++) part({ x: P.x + (Math.random() - .5) * .4, y: P.y + .2 + Math.random() * .7, z: P.z + (Math.random() - .5) * .4, vx: 0, vy: .5, vz: 0, g: -.5, life: .7, c: lin(c[(time * 12 | 0) % c.length]).multiplyScalar(1.8) }); }
  function stepParts(dt) { if (!pts) return; const P = pts.geometry.attributes.position, K = pts.geometry.attributes.color; pv.forEach((p, i) => { if (p.life > 0) { p.life -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const f = Math.min(1, p.life * 3); P.setXYZ(i, p.x, p.y, p.z); K.setXYZ(i, p.c.r * f, p.c.g * f, p.c.b * f); } else P.setXYZ(i, 0, -999, 0); }); P.needsUpdate = K.needsUpdate = true; }
  /* ---------- Kamera ---------- */
  const camS = { x: 0, y: 0, z: 0, init: false };
  const shake = v => { shakeV = Math.min(.9, shakeV + v); }, kick = v => { fovKick = Math.max(fovKick, v); };
  function follow(tx, ty, tz, yaw, pitch, dist, dt) {
    if (!camS.init) { camS.x = tx; camS.y = ty; camS.z = tz; camS.init = true; } const k = Math.min(1, dt * 8); camS.x += (tx - camS.x) * k; camS.y += (ty - camS.y) * Math.min(1, dt * 5); camS.z += (tz - camS.z) * k;
    shakeV *= Math.max(0, 1 - dt * 6); fovKick *= Math.max(0, 1 - dt * 2.4); const j = a => (Math.random() - .5) * a * shakeV, cp = Math.cos(pitch); cam.position.set(camS.x - Math.sin(yaw) * cp * dist + j(1), camS.y + 1.4 + Math.sin(pitch) * dist + j(1), camS.z - Math.cos(yaw) * cp * dist + j(1)); cam.lookAt(camS.x, camS.y + 1.2, camS.z); const f = baseFov + fovKick; if (Math.abs(f - cam.fov) > .05) { cam.fov = f; cam.updateProjectionMatrix(); }
    light(camS.x, camS.y, camS.z);
  }
  function light(x, y, z) { sun.position.set(x + 16, y + 32, z - 12); sun.target.position.set(x, y, z); if (sky) sky.position.copy(cam.position); }
  function camReset() { camS.init = false; shakeV = fovKick = 0; }
  /* ---------- Menü-Bühne ---------- */
  let menuChar = null;
  function menuStage(charId, themeId) {
    clearWorld(); setTheme(themeId || 'menu'); camReset();
    if (!menuGroup) { menuGroup = new T.Group(); scene.add(menuGroup); const pod = new T.Mesh(new T.CylinderGeometry(2.1, 2.35, .5, 64), phys('#fff6fb', { roughness: .12 })); pod.position.y = -.25; pod.receiveShadow = true; menuGroup.add(pod); const p2 = new T.Mesh(new T.CylinderGeometry(2.6, 2.9, .5, 64), phys('#ff5aa8', { roughness: .15 })); p2.position.y = -.72; p2.receiveShadow = true; menuGroup.add(p2); for (const [r, y, c] of [[2.18, -.02, '#ffd23a'], [2.68, -.5, '#8ae8ff']]) { const ring = new T.Mesh(new T.TorusGeometry(r, .05, 12, 72), glowM(c, 1.7)); ring.rotation.x = PI / 2; ring.position.y = y; menuGroup.add(ring); }
      const sea = new T.Mesh(new T.PlaneGeometry(900, 900), FX.liquid('cloud', { fog: '#ff8ac8', near: 20, far: 170 })); sea.rotation.x = -PI / 2; sea.position.y = -3.2; menuGroup.add(sea);
      for (let i = 0; i < 22; i++) { const c = BRChars.LIST[i % BRChars.LIST.length], a = Math.random() * PI * 2, d = 7 + Math.random() * 13, g = new T.Mesh(rbox(1 + Math.random() * 1.6, .5, 1 + Math.random() * 1.6), phys(c.color)); g.position.set(Math.cos(a) * d, Math.random() * 7 - 1.4, Math.sin(a) * d - 7); g.userData.f = Math.random() * 2; menuGroup.add(g); } }
    menuGroup.visible = true; if (menuChar) menuGroup.remove(menuChar.group); menuChar = BRChars.build(charId); menuChar.group.traverse(o => { if (o.isMesh) o.userData.c = 1; }); menuGroup.add(menuChar.group);
  }
  function menuLock(v) { if (menuChar) menuChar.group.traverse(o => { if (!o.isMesh) return; if (v && !o.userData.orig) { o.userData.orig = o.material; o.material = lockM || (lockM = new T.MeshStandardMaterial({ color: 0x1a0a30, roughness: .5 })); } }); }
  let lockM = null;
  function menuOff() { if (menuGroup) menuGroup.visible = false; }
  function menuFrame(dt, rot, offsetX, offsetY) {
    if (!menuGroup || !menuGroup.visible) return; menuChar.group.rotation.y += dt * (rot || .6); BRChars.animate(menuChar.rig, time, .12, false);
    menuGroup.children.forEach(m => { if (m.userData.f !== undefined) { m.position.y += Math.sin(time + m.userData.f * 5) * .005; m.rotation.y += dt * .12; } });
    const ox = offsetX || 0, oy = offsetY || 0; cam.fov = baseFov * .8; cam.updateProjectionMatrix(); cam.position.set(ox + Math.sin(time * .2) * .5, 2 + oy * .4, 6.6); cam.lookAt(ox, .85 + oy, 0); sun.position.set(5, 10, 7); sun.target.position.set(0, 0, 0); if (sky) sky.position.copy(cam.position);
  }
  /* ---------- Vorschaubilder der Figuren ---------- */
  let thumbR = null; const thumbs = {};
  function thumb(id) {
    if (thumbs[id]) return thumbs[id];
    if (!thumbR) { const c = document.createElement('canvas'); c.width = c.height = 224; thumbR = { r: BREnv.renderer(c, { maxDpr: 1, alpha: true }), s: new T.Scene(), c: new T.PerspectiveCamera(28, 1, .1, 50) }; thumbR.r.setPixelRatio(1); thumbR.r.setSize(224, 224, false); thumbR.s.environment = BREnv.env(thumbR.r, { top: '#ffffff', mid: '#ffe8f4', bot: '#8a6aa0' }); const l = new T.DirectionalLight(0xffffff, 1.4); l.position.set(3, 6, 5); thumbR.s.add(l, new T.HemisphereLight(0xffffff, 0x664488, .5)); thumbR.c.position.set(0, 1.35, 5.9); thumbR.c.lookAt(0, 1.05, 0); }
    const b = BRChars.build(id); b.group.rotation.y = .5; BRChars.animate(b.rig, .4, 0, false); if (id === 'granchio') b.group.scale.setScalar(.85); thumbR.s.add(b.group); thumbR.r.setClearColor(0x000000, 0); thumbR.r.render(thumbR.s, thumbR.c); const url = thumbR.r.domElement.toDataURL('image/png'); thumbR.s.remove(b.group);
    b.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); return thumbs[id] = url;
  }
  let flashV = 0; const flash = (c, v) => { if (!post) return; post.flashCol.value.copy(lin(c || '#ffffff')); flashV = v || .5; };
  function render(dt) { time += dt || 0; FX.time.value = time; stepParts(dt || 0); flashV = Math.max(0, flashV - (dt || 0) * 2.2); post.flash.value = flashV; post.render(scene, cam, expo); }
  // Qualität: 2 = voll, 1 = ohne Kantenglättung und weniger Pixel, 0 = zusätzlich ohne Schatten und Leuchten (schwache Geräte)
  let q = 2; function quality(l) { if (l === undefined) return q; q = l; R.setPixelRatio(l >= 2 ? Math.min(devicePixelRatio || 1, coarse() ? 1.5 : 1.75) : l === 1 ? 1 : .75); R.shadowMap.enabled = l > 0; sun.castShadow = l > 0; post.on = l > 0; scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); }); resize(W, H); }
  window.BRView = { IDS, skyBlend, tagSprite, quality, appendObjs, sauce, init, resize, setTheme, buildWorld, clearWorld, syncWorld, npcNear, addActor, removeActor, clearActors, syncActor, burst, part, trail, TRAILS, follow, shake, kick, flash, camReset, menuStage, menuLock, menuOff, menuFrame, thumb, render, light,
    kit: { T, lin, rbox, merge, geo, phys, glowM, emoji, ctex, slab, tagSprite, topTex, get scene() { return scene; }, get matTop() { return matTop(); }, liq }, get cam() { return cam; }, get theme() { return theme; }, get R() { return R; }, get baseFov() { return baseFov; }, get time() { return time; } };
})();
