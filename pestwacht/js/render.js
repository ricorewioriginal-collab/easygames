/* Pestwacht · 3D-Darstellung mit Three.js r128: Zuflucht, Weltkarte, Schlachtfeld, Siechenhaus und Heldenpfad.
 * Körper mit Licht, weichen Schatten, Nebelwolken und Leuchten; Figuren kommen aus figures.js (feste Posen als Instanzen),
 * Gebäude und Landschaft aus models.js. Die Qualität passt sich der Bildrate an. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {};
  const R = PW.R = { ok: false, mode: 'city', shake: 0 };
  let T, renderer, scene, cam, hemi, sun, lampL, groups = {}, W = 1, H = 1, pr = 1, quality = 'auto', fpsAcc = 0, fpsN = 0, slowFor = 0, fastFor = 0, tier = 2, now = 0;
  const FOVK = 1.42;   // schmaler Blickwinkel (32°) bei gleichem Bildausschnitt wie 45°
  const rigs = {
    city: { tx: 15, tz: 17, dist: 19, yaw: 0, pitch: 0.82, min: 7, max: 58 },
    world: { tx: 0, tz: 0, dist: 20, yaw: 0, pitch: 0.95, min: 7, max: 50 },
    battle: { tx: 4, tz: 0, dist: 20, yaw: 0, pitch: 0.66, min: 6, max: 60 },
    ward: { tx: 0, tz: 0.2, dist: 11, yaw: 0, pitch: 0.86, min: 6, max: 18 },
    stage: { tx: 0, tz: 0, dist: 11, yaw: 0, pitch: 0.55, min: 8, max: 18 }
  };
  R.rigs = rigs;
  const MD = () => PW.Models, Fig = () => PW.Fig;

  // ---------- Kleine Helfer ----------
  const MAT = {}, col = {};
  const color = c => col[c] || (col[c] = new T.Color(c).convertSRGBToLinear());
  const m4_ = {}, tmp = {};
  function setup() { tmp.m = new T.Matrix4(); tmp.q = new T.Quaternion(); tmp.s = new T.Vector3(1, 1, 1); tmp.p = new T.Vector3(); tmp.up = new T.Vector3(0, 1, 0); }
  // Matrix aus Ort, Blickrichtung und Größe (gemeinsames Objekt: sofort verwenden)
  function mx(x, y, z, yaw, s, sy, sz) { tmp.p.set(x, y, z); tmp.q.setFromAxisAngle(tmp.up, yaw || 0); tmp.s.set(s == null ? 1 : s, sy == null ? (s == null ? 1 : s) : sy, sz == null ? (s == null ? 1 : s) : sz); return tmp.m.compose(tmp.p, tmp.q, tmp.s); }
  function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }
  function mats() {
    const std = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.86, metalness: 0 }, o));
    MAT.v = std(); MAT.i = std(); MAT.ic = std(); MAT.fig = std({ roughness: 0.78 });
    // Bodenstruktur: feines, kachelbares Korn aus der Leinwand
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d'), rn = PW.makeRng('korn'); cx.fillStyle = '#e4e4e4'; cx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) { const x = rn() * 256, y = rn() * 256, s = 1 + rn() * rn() * 9, d = rn() < 0.5; cx.fillStyle = d ? 'rgba(120,120,130,.13)' : 'rgba(255,255,255,.17)'; for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) { cx.beginPath(); cx.ellipse(x + ox, y + oy, s, s * 0.6, rn.call ? i : 0, 0, 7); cx.fill(); } }
    const kt = new T.CanvasTexture(cv); kt.wrapS = kt.wrapT = T.RepeatWrapping; kt.encoding = T.sRGBEncoding; kt.anisotropy = 4; MAT.gr = std({ roughness: 1, map: kt }); MAT.flat = std({ roughness: 1, flatShading: true });
    MAT.ghost = std({ transparent: true, opacity: 0.7, depthWrite: false, emissive: 0x2f6f60, emissiveIntensity: 0.4 });
    MAT.glow = new T.MeshBasicMaterial({ vertexColors: true }); MAT.glow2 = new T.MeshBasicMaterial({ vertexColors: true }); MAT.glowI = new T.MeshBasicMaterial({ vertexColors: true });
    MAT.ok = new T.MeshBasicMaterial({ color: 0x7ff0b0, transparent: true, opacity: 0.35, depthWrite: false });
    MAT.bad = new T.MeshBasicMaterial({ color: 0xff6a55, transparent: true, opacity: 0.4, depthWrite: false });
    
    MAT.shadow = new T.MeshBasicMaterial({ map: radial('rgba(0,0,0,.7)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    ['v', 'i', 'ic', 'flat'].forEach(k => { MAT[k].onBeforeCompile = () => {}; }); R.rau = () => { ['v', 'i', 'ic', 'flat'].forEach(k => { PW.Stoff.patch(MAT[k], { rau: true }); MAT[k].needsUpdate = true; }); };
    MAT.halo = new T.SpriteMaterial({ map: radial('rgba(255,222,150,.9)', 'rgba(255,180,90,.32)', 'rgba(255,150,60,0)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.4 });
    MAT.pool = new T.MeshBasicMaterial({ map: radial('rgba(255,205,120,.85)', 'rgba(255,170,80,.35)', 'rgba(255,150,60,0)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.3 });
  }
  function radial(a, b, c) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, a); g.addColorStop(0.4, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(cv); }
  function inst(geo, max, mat, tint) {
    const m = new T.InstancedMesh(geo, mat || (tint ? MAT.ic : MAT.i), max); m.frustumCulled = false;
    if (tint) { const w = new T.Color(1, 1, 1); for (let i = 0; i < max; i++) m.setColorAt(i, w); }
    m.count = 0; m.n = 0; m.max = max; m.instanceMatrix.setUsage(T.DynamicDrawUsage); return m;
  }
  const put = (im, m, c) => { if (im.n >= im.max) return; im.setMatrixAt(im.n, m); if (c) im.setColorAt(im.n, c); im.n++; };
  const flush = im => { im.count = im.n; im.visible = im.n > 0; im.n = 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; };
  // Modell (Körper + Leuchtteile) als Objekt bzw. Instanzpaar
  function obj(md, mat, sh) { const g = new T.Group(), b = new T.Mesh(md.g, mat || MAT.v); b.castShadow = sh !== false; b.receiveShadow = true; g.add(b); g.userData.body = b; if (md.glow) { const l = new T.Mesh(md.glow, MAT.glow); g.add(l); g.userData.lit = l; } return g; }
  function minst(md, max, parent, sh) { const a = inst(md.g, max, md.mat), b = md.glow ? inst(md.glow, max, MAT.glowI) : null; a.castShadow = !!sh; a.receiveShadow = true; parent.add(a); if (b) parent.add(b); return { put(m) { put(a, m); if (b) put(b, m); }, flush() { flush(a); if (b) flush(b); } }; }
  function blobs(parent, max) { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = inst(g, max, MAT.shadow); m.renderOrder = 1; parent.add(m); return m; }
  function kit(f) { const K = PW.Mesh.make(); f(K); const g = new T.Group(), a = K.done(), l = K.doneGlow(); const b = new T.Mesh(a, MAT.v); b.castShadow = b.receiveShadow = true; g.add(b); if (l) g.add(new T.Mesh(l, MAT.glow)); return g; }
  function drop(o) { if (o && o.parent) o.parent.remove(o); }
  function ground(w, d, sw, sd, f, hf) {
    const g = new T.PlaneGeometry(w, d, sw, sd); g.rotateX(-Math.PI / 2); const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new T.Color();
    for (let i = 0; i < p.count; i++) { f(p.getX(i), p.getZ(i), c); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; if (hf) p.setY(i, hf(p.getX(i), p.getZ(i))); }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); if (hf) g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 7, p.getZ(i) / 7); const m = new T.Mesh(g, MAT.gr); m.receiveShadow = true; return m;
  }
  const mixc = (c, a, b, t) => c.copy(color(a)).lerp(color(b), Math.max(0, Math.min(1, t)));

  // ---------- Start, Größe, Güte ----------
  R.init = function (container, q) {
    T = root.THREE; if (!T) return false; quality = q || 'auto'; setup();
    const dpr = root.devicePixelRatio || 1;
    try { renderer = new T.WebGLRenderer({ antialias: quality !== 'niedrig', powerPreference: 'high-performance', preserveDrawingBuffer: !!R.keep }); } catch (e) { return false; }
    const small = Math.min(root.innerWidth, root.innerHeight) < 700, cores = (root.navigator && root.navigator.hardwareConcurrency) || 4;
    tier = quality === 'niedrig' ? 0 : quality === 'hoch' ? 2 : small || cores < 6 ? 1 : 2;
    pr = Math.min(dpr, tier === 0 ? 1 : tier === 1 ? 1.75 : 2); renderer.setPixelRatio(pr);
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = tier > 0; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false;
    container.appendChild(renderer.domElement); renderer.domElement.setAttribute('tabindex', '0');
    scene = new T.Scene(); scene.background = new T.Color('#4a7480'); scene.fog = new T.Fog('#4a7480', 60, 140);
    cam = new T.PerspectiveCamera(32, 1, 1, 400);
    hemi = new T.HemisphereLight(0xc6e6ea, 0x7a5a62, 0.75); scene.add(hemi);
    sun = new T.DirectionalLight(0xffdfae, 1.7); scene.add(sun, sun.target);
    if (tier > 0) { sun.castShadow = true; const n = tier > 1 ? 2048 : 1024; sun.shadow.mapSize.set(n, n); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; }
    lampL = new T.PointLight(0xffb060, 0, 16, 1.6); scene.add(lampL);
    mats(); ['city', 'world', 'battle', 'ward', 'stage'].forEach(k => { groups[k] = new T.Group(); groups[k].visible = k === 'city'; scene.add(groups[k]); });
    R.weltLaden = o => PW.Welt.init(renderer, Object.assign({ klein: tier < 2 }, o)).then(() => { R.rau(); scene.environment = PW.Welt.scene.environment; }); initParticles(); R.low = tier === 0; R.ok = true; R.resize(); return true;
  };
  R.gl = () => renderer;
  R.canvas = () => renderer && renderer.domElement;
  R.resize = function () { if (!renderer) return; const el = renderer.domElement.parentNode; W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  R.setQuality = function (q) { quality = q; if (!renderer) return; tier = q === 'niedrig' ? 0 : q === 'hoch' ? 2 : tier || 1; pr = Math.min(root.devicePixelRatio || 1, tier === 0 ? 1 : 2); R.low = tier === 0; const sh = tier > 0; if (renderer.shadowMap.enabled !== sh) { renderer.shadowMap.enabled = sh; sun.castShadow = sh; if (PW.Welt) PW.Welt.schatten(sh); Object.keys(MAT).forEach(k => { MAT[k].needsUpdate = true; }); } renderer.setPixelRatio(pr); R.resize(); };
  R.setMode = function (m) { R.mode = m; Object.keys(groups).forEach(k => { groups[k].visible = k === m; }); parts.forEach(p => { p.life = 0; }); };

  // ---------- Kamera ----------
  function placeCam() {
    const r = rigs[R.mode], up = cam.aspect < 0.8, tall = up ? (R.mode === 'ward' ? Math.max(1, 0.62 / cam.aspect) : R.mode === 'stage' ? 1.62 : 1.3) : 1;
    if (R.mode === 'stage') { r.yaw = up ? -1.12 : -0.12; r.pitch = up ? 0.66 : 0.5; r.tx = up ? -0.9 : 0; r.tz = up ? -0.55 : 0.5; }   // hochkant: Trupp unten, Gegner oben
    if (R.mode === 'ward') { r.yaw = up ? -Math.PI / 2 : 0; r.pitch = up ? 1.02 : 0.86; r.tx = up ? -1.1 : 0; r.tz = up ? -0.1 : 0.4; if (ward.wall) ward.wall.visible = !up; }
    r.dist = PW.clamp(r.dist, r.min, r.max); r.pitch = PW.clamp(r.pitch, 0.42, 1.45);
    const k = r.sm = r.sm || { x: r.tx, z: r.tz, d: r.dist, y: r.yaw, p: r.pitch }, f = R.snap ? 1 : 0.28; k.x += (r.tx - k.x) * f; k.z += (r.tz - k.z) * f; k.d += (r.dist - k.d) * f; k.y += (r.yaw - k.y) * f; k.p += (r.pitch - k.p) * f;
    const cp = Math.cos(k.p), sp = Math.sin(k.p), d = k.d * FOVK * tall;
    cam.position.set(k.x + Math.sin(k.y) * cp * d, sp * d, k.z + Math.cos(k.y) * cp * d); cam.lookAt(k.x, R.mode === 'stage' ? 0.7 : 0, k.z);
    const e = PW.clamp(k.d * (cam.aspect < 0.8 ? 1.15 : 0.95), 9, 36), sd = R.sunDir; sun.position.set(k.x + sd[0] * 40, sd[1] * 40, k.z + sd[2] * 40); sun.target.position.set(k.x, 0, k.z);
    if (sun.castShadow) { const c = sun.shadow.camera; if (c._e !== e) { c._e = e; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 110; c.updateProjectionMatrix(); } }
  }
  R.sunDir = [-0.52, 0.72, 0.46];
  R.pan = function (dx, dy) { if (R.mode === 'ward' || R.mode === 'stage') return; R.userCam = performance.now(); const r = rigs[R.mode], k = r.dist / 600, cx = Math.cos(r.yaw), sx = Math.sin(r.yaw); r.tx -= (dx * cx + dy * sx) * k; r.tz -= (-dx * sx + dy * cx) * k; clampTarget(); };
  R.rotate = function (da, dp) { if (R.mode === 'city' && PW.Welt && PW.Welt.sicht === 'fuss' && PW.UI.S) { PW.Welt.yaw += da; return; } if (R.mode === 'ward' || R.mode === 'stage') return; const r = rigs[R.mode]; r.yaw += da; if (dp) r.pitch += dp; };
  R.zoom = function (f) { if (R.mode === 'city' && PW.Welt && PW.Welt.sicht === 'fuss' && PW.UI.S) { PW.Welt.zoom = PW.clamp(PW.Welt.zoom * f, .5, 1.7); return; } const r = rigs[R.mode]; r.dist = PW.clamp(r.dist * f, r.min, r.max); };
  R.focus = function (x, z, dist) { const r = rigs[R.mode]; r.tx = x; r.tz = z; if (dist) r.dist = dist; clampTarget(); };
  function clampTarget() { const r = rigs[R.mode]; if (R.mode === 'city') { r.tx = PW.clamp(r.tx, -8, 38); r.tz = PW.clamp(r.tz, -6, 42); } else if (R.mode === 'world' && R._wb) { r.tx = PW.clamp(r.tx, -2, R._wb[0] + 2); r.tz = PW.clamp(r.tz, -2, R._wb[1] + 2); } else if (R.mode === 'battle') { r.tx = PW.clamp(r.tx, -30, 30); r.tz = PW.clamp(r.tz, -25, 25); } }
  const ray = () => R._ray || (R._ray = new T.Raycaster());
  function ndc(cx, cy) { const rc = renderer.domElement.getBoundingClientRect(); return new T.Vector2((cx - rc.left) / rc.width * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1); }
  R.ground = function (cx, cy, y) { const rc = ray(); rc.setFromCamera(ndc(cx, cy), cam); const o = new T.Vector3(); if (!rc.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -(y || 0)), o)) return null; return R.mode === 'city' ? { x: o.x / 4 + 15, z: o.z / 4 + 15 } : { x: o.x, z: o.z }; };
  R.pickTile = function (cx, cy) { if (!world.hex) return -1; const rc = ray(); rc.setFromCamera(ndc(cx, cy), cam); const h = rc.intersectObject(world.hex, false)[0]; return h && h.instanceId != null ? h.instanceId : -1; };
  // Gebäude direkt am Körper treffen (hohe Dächer verdecken Felder dahinter)
  R.pickBld = function (cx, cy) { const rc = ray(); rc.setFromCamera(ndc(cx, cy), cam); let best = null, bd = 1e9; const v = new T.Box3(), o = new T.Vector3(); for (const [id, e] of (R.mode === 'city' ? new Map(((PW.UI && PW.UI.S) || { city: { b: [] } }).city.b.filter(b => b.w && b.t !== 'weg').map(b => [b.id, { b, h: 1 }])) : city.meshes)) { const b = e.b; v.min.set(b.x + 0.1, 0, b.y + 0.1); v.max.set(b.x + b.w - 0.1, e.h * 0.85, b.y + b.h - 0.1); if (R.mode === 'city') { v.min.set((v.min.x - 15) * 4, 0, (v.min.z - 15) * 4); v.max.set((v.max.x - 15) * 4, 4.6, (v.max.z - 15) * 4); } if (rc.ray.intersectBox(v, o)) { const d = o.distanceTo(rc.ray.origin); if (d < bd) { bd = d; best = id; } } } return best; };
  R.projM = function (x, y, z) { const v = (R._pv = R._pv || new T.Vector3()).set(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis: v.z < 1 }; };
  R.project = function (x, y, z) { if (R.mode === 'city') return R.projM((x - 15) * 4, y * 4, (z - 15) * 4); const v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis: v.z < 1 }; };

  // ---------- Partikel ----------
  const PN = 640; let pts, pPos, pCol, parts = [], pNext = 0;
  function initParticles() {
    const g = new T.BufferGeometry(); pPos = new Float32Array(PN * 3).fill(-999); pCol = new Float32Array(PN * 4);
    g.setAttribute('position', new T.BufferAttribute(pPos, 3)); g.setAttribute('color', new T.BufferAttribute(pCol, 4));
    pts = new T.Points(g, new T.PointsMaterial({ size: 0.5, map: radial('rgba(255,255,255,1)', 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)'), vertexColors: true, transparent: true, depthWrite: false })); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
    for (let i = 0; i < PN; i++) parts.push({ life: 0 });
  }
  function emit(x, y, z, c, n, spread, up, life) {
    if (R.low && n > 2) n = Math.ceil(n / 2); const cc = color(c);
    for (let k = 0; k < n; k++) { const p = parts[pNext]; pNext = (pNext + 1) % PN; p.x = x + (Math.random() - 0.5) * spread; p.y = y; p.z = z + (Math.random() - 0.5) * spread; p.vx = (Math.random() - 0.5) * spread; p.vy = up * (0.6 + Math.random() * 0.6); p.vz = (Math.random() - 0.5) * spread; p.life = p.max = life * (0.7 + Math.random() * 0.6); p.r = cc.r; p.g = cc.g; p.b = cc.b; }
  }
  R.emit = emit;
  function stepParticles(dt) {
    for (let i = 0; i < PN; i++) { const p = parts[i]; if (p.life <= 0) { pPos[i * 3 + 1] = -999; continue; } p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= 0.98; const a = Math.max(0, p.life / p.max); pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z; pCol[i * 4] = p.r; pCol[i * 4 + 1] = p.g; pCol[i * 4 + 2] = p.b; pCol[i * 4 + 3] = Math.min(1, a * 1.6) * 0.85; }
    pts.geometry.attributes.position.needsUpdate = true; pts.geometry.attributes.color.needsUpdate = true;
  }

  // ---------- Gemeinsames ----------
  function halo(g, x, y, z, s) { const h = new T.Sprite(MAT.halo); h.position.set(x, y, z); h.scale.set(s, s, 1); g.add(h); const p = new T.Mesh(R._pg || (R._pg = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), MAT.pool); p.position.set(x, 0.08, z); p.scale.set(s * 1.7, 1, s * 1.7); p.renderOrder = 2; g.add(p); return [h, p]; }
  let curCrowd = null, curSh = null;
  function fig(look, clip, ph, x, y, z, yaw, s, noSh) { curCrowd.add(look, clip, ph, mx(x, y, z, yaw, s)); if (!noSh) put(curSh, mx(x, 0.07, z, 0, 0.95 * s)); }
  const FOEFIG = { gaenger: 'gaenger', bandit: 'raeuber', hauptmann: 'veit' };

  // ---------- Weltkarte ----------
  const world = { hex: null, key: '', sites: [], caps: new Map(), marches: new Map() };
  const HEXH = { ebene: 0.35, wald: 0.45, sumpf: 0.22, gebirge: 0.85, ruinen: 0.4 }, HCOL = { ebene: '#93b886', wald: '#5f9a78', sumpf: '#6f8f86', gebirge: '#8f8b84', ruinen: '#9a8a78' };
  R.explored = (S, i) => PW.World.explored(S, i); R.hexTop = (S, i) => (R.explored(S, i) ? HEXH[S.world.tiles[i].b] : 0.15); R.tilePos = (S, i) => { const p = PW.World.pos(S.world, i, 1); return [p[0], p[1]]; };
  function textTex(txt, c) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d'); x.font = '700 40px "Trebuchet MS",system-ui,sans-serif'; const w = Math.min(490, x.measureText(txt).width + 70); x.fillStyle = 'rgba(22,34,46,.86)'; x.beginPath(); const l = 256 - w / 2, r = 30; x.moveTo(l + r, 14); x.arcTo(l + w, 14, l + w, 82, r); x.arcTo(l + w, 82, l, 82, r); x.arcTo(l, 82, l, 14, r); x.arcTo(l, 14, l + w, 14, r); x.fill(); x.fillStyle = c || '#fff'; x.beginPath(); x.arc(l + 30, 48, 10, 0, 7); x.fill(); x.fillStyle = '#fff6e2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 266, 50, w - 60); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; }
  /* Bergstock aus schroffen Felsnadeln mit Schnee */
  const berg = () => { if (R._berg) return R._berg; const r = PW.makeRng('berg'); [[0, 0, .52, 1.25], [.38, .22, .34, .8], [-.36, .26, .36, .72], [.1, -.4, .36, .9], [-.42, -.18, .26, .55]].forEach(([x, z, w, h]) => { const n = 7, P = [], a0 = r() * 6, L = [[1, 0], [.72, .3], [.46, .62], [.2, .86], [0, 1]].map(q => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, k = q[0] * w * (.72 + r() * .56); o.push([x + Math.cos(a) * k + q[1] * w * .12, q[1] * h * (1 + (r() - .5) * .12 * q[0]), z + Math.sin(a) * k]); } return o; }); const g = []; const c = []; const f = (a, b, d, s) => { g.push(...a, ...b, ...d); const q = new T.Color(s > 2 ? '#dfe6ea' : s > 1 && r() < .5 ? '#c4ccd0' : ['#77736c', '#6a675f', '#837d73'][Math.floor(r() * 3)]).convertSRGBToLinear(); for (let i = 0; i < 3; i++) c.push(q.r, q.g, q.b); }; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const e = (i + 1) % n; f(L[j][i], L[j + 1][i], L[j][e], j); if (j < 3) f(L[j][e], L[j + 1][i], L[j + 1][e], j); } P.g = g; P.c = c; berg.t = (berg.t || []).concat([P]); }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([].concat(...berg.t.map(q => q.g)), 3)); G.setAttribute('color', new T.Float32BufferAttribute([].concat(...berg.t.map(q => q.c)), 3)); G.computeVertexNormals(); return (R._berg = { g: G }); };
  function hexGeo() { const K = PW.Mesh.make(); K.cyl(0, 0, 0, 0.99, 0.86, 6, '#ffffff', 0, 0, 0, 0.99); K.cyl(0, 0.86, 0, 0.99, 0.14, 6, '#ffffff', 0, 0, 0, 0.9); const g = K.done(), c = g.attributes.color, p = g.attributes.position, n = g.attributes.normal; g.rotateY(Math.PI / 6 * 0); for (let i = 0; i < c.count; i++) { const k = n.getY(i) > 0.9 ? 1 : p.getY(i) > 0.8 ? 0.86 : 0.55; c.setXYZ(i, k, k, k); } return g; }
  /* Das Grau über unerforschtem Land: drei treibende Schleier, deren Loch der Erkundung folgt */
  function grau(g) {
    const RAND = 34, cv = document.createElement('canvas'), W0 = R._wb[0] + RAND * 2, H0 = R._wb[1] + RAND * 2, f = 1024 / Math.max(W0, H0); cv.width = Math.round(W0 * f); cv.height = Math.round(H0 * f); const x = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.flipY = false; const zeit = { value: 0 }, l = [];
    for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.PlaneGeometry(W0, H0).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uM: { value: tx }, uT: zeit, uI: { value: i }, uG: { value: new T.Vector2(W0, H0) } },
      vertexShader: 'varying vec2 p; uniform vec2 uG; void main(){ p = position.xz + uG * .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 p; uniform sampler2D uM; uniform float uT, uI; uniform vec2 uG; float h(vec2 a){ return fract(sin(dot(a, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 a){ vec2 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } float w(vec2 a){ float s = 0., k = .5; for (int i = 0; i < 4; i++) { s += n(a) * k; a = mat2(1.6, 1.2, -1.2, 1.6) * a + 7.; k *= .5; } return s; }
        void main(){ vec2 q = p * .16 + uI * 9.; float t = uT * .03; vec2 v = vec2(w(q + t), w(q + 5.2 - t)); float a = w(q + v * 1.7 + t * .6); float o = texture2D(uM, (p + (v - .47) * 2.2) / uG).r; float d = smoothstep(.75, .1, o); float k = d * smoothstep(.12 + uI * .13, .55 + uI * .1, a + d * .22); vec3 c = mix(vec3(.075, .105, .12), vec3(.36, .44, .47), smoothstep(.25, .75, a) * (.55 + .25 * uI)); gl_FragColor = vec4(pow(c, vec3(1. / 1.6)), k * (uI < .5 ? .97 : .6)); }` })); m.position.set(R._wb[0] / 2, .5 + i * .45, R._wb[1] / 2); m.renderOrder = 4 + i; g.add(m); l.push(m); }
    return { zeit: t => { zeit.value = t; }, maske(S) { x.filter = 'none'; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#fff'; x.filter = 'blur(' + Math.round(f * .35) + 'px)'; S.world.tiles.forEach((t, i) => { if (!PW.World.explored(S, i)) return; const p = PW.World.pos(S.world, i, 1); x.beginPath(); x.arc((p[0] - R._wb[0] / 2 + W0 / 2) * f, (p[1] - R._wb[1] / 2 + H0 / 2) * f, 1.12 * f, 0, 7); x.fill(); }); tx.needsUpdate = true; } };
  }
  function buildWorld(S) {
    const g = groups.world, M = MD(); while (g.children.length) g.remove(g.children[0]); world.sites = []; world.caps.clear(); world.marches.clear(); const n = S.world.tiles.length;
    world.hex = new T.InstancedMesh(R._hex || (R._hex = hexGeo()), MAT.ic, n); world.hex.receiveShadow = true; const w0 = new T.Color(1, 1, 1); for (let i = 0; i < n; i++) world.hex.setColorAt(i, w0); g.add(world.hex);
    const sea = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ color: color('#141b1d'), roughness: 1 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.05; g.add(sea);
    const mm = PW.World.pos(S.world, n - 1, 1); R._wb = [mm[0] + 1, mm[1] + 1];
    const sh = tier > 1; world.tree = minst(M.pine(0), n * 3, g, sh); world.oak = minst(M.oak(0), n, g, sh); world.peak = minst(berg(), n, g, sh); world.ruin = minst(M.ruin(0), n * 2, g, sh); world.dead = minst(M.dead(0), n, g);
    const wk = PW.Mesh.make(); wk.cyl(0, 0, 0, 0.72, 0.03, 6, '#5fc0c8'); wk.cyl(0.1, 0.02, 0.1, 0.34, 0.02, 6, '#a8e2e0'); world.water = inst(wk.done(), n); g.add(world.water);
    world.ownR = inst(new T.RingGeometry(0.8, 0.95, 6, 1, Math.PI / 2).rotateX(-Math.PI / 2), n, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: 0.85 }), true); g.add(world.ownR);
    world.grau = grau(g);
    S.world.sites.forEach((s, k) => { if (s.type === 'capital') return; const o = obj(M.site(s.type)); o.children.forEach(c => { if (c === o.userData.lit) c.material = MAT.glow2; }); const p = PW.World.pos(S.world, s.tile, 1); o.position.set(p[0], HEXH[S.world.tiles[s.tile].b], p[1]); const st = new T.Sprite(MAT.halo.clone()); st.material.opacity = 0.7; st.position.y = 0.9; st.scale.set(2, 2, 1); st.visible = false; o.add(st); o.userData.star = st; g.add(o); world.sites[k] = o; });
    S.world.caps.forEach(ci => { const gr = new T.Group(), p = PW.World.pos(S.world, ci, 1); const lab = new T.Sprite(new T.SpriteMaterial({ depthWrite: false, depthTest: false, toneMapped: false })); lab.position.set(0, 2.3, 0); lab.scale.set(4.2, 0.79, 1); lab.renderOrder = 9; gr.add(lab); gr.userData.lab = lab; gr.position.set(p[0], HEXH.ebene, p[1]); g.add(gr); world.caps.set(ci, gr); });
    const ring = (c, a, b) => { const m = new T.Mesh(new T.RingGeometry(a, b, 6, 1, Math.PI / 2), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; g.add(m); return m; }; world.selR = ring(0xffe08a, 0.84, 1.02); world.markR = ring(0xff8a5a, 0.66, 1.02);
    world.dots = inst(new T.CylinderGeometry(0.1, 0.1, 0.05, 8), 400, new T.MeshBasicMaterial({ color: 0xffffff }), true); g.add(world.dots);
    world.crowd = Fig().crowd(g, MAT.fig, 60, false); world.sh = blobs(g, 200); world.cart = minst(M.simple('cart', K => { K.box(0, 0.14, 0, 0.34, 0.2, 0.5, '#8a6152'); K.cyl(0, 0.3, -0.24, 0.18, 0.48, 9, '#f7ecd2', 0, Math.PI / 2); [-1, 1].forEach(s => K.cyl(s * 0.2 + (s < 0 ? 0.03 : 0), 0.1, 0, 0.12, 0.04, 9, '#5f4348', 0, 0, Math.PI / 2)); }), 40, g); world.flags = new Map(); world.licht = S.world.caps.map(ci => { const p = PW.World.pos(S.world, ci, 1); return { x: p[0], y: 1.3, z: p[1], r: 4.2, c: '#ffb060', k: 1.1 }; }); world.built = S.world; world.key = '';
  }
  const ownerCol = (S, o) => { if (o === 'P') return '#ffc861'; const f = PW.FAC[o]; return f ? f.col : '#8a8f98'; };
  function syncTiles(S) {
    const n = S.world.tiles.length, c = new T.Color(), rnd = PW.makeRng('deko:' + S.seed); world.grau.maske(S);
    for (let i = 0; i < n; i++) {
      const t = S.world.tiles[i], ex = PW.World.explored(S, i), p = PW.World.pos(S.world, i, 1), h = ex ? HEXH[t.b] : 0.12, r1 = rnd(), r2 = rnd(), r3 = rnd(); world.hex.setMatrixAt(i, mx(p[0], 0, p[1], 0, 1, h, 1));
      if (!ex) { c.copy(color('#2c3a40')); world.hex.setColorAt(i, c); continue; }
      c.copy(color(HCOL[t.b])).multiplyScalar(0.88 + r1 * 0.24); if (t.pl > 0.12) c.lerp(color('#8a7fa8'), Math.min(0.55, t.pl * 0.8)); if (t.road) c.lerp(color('#cbb394'), 0.55); if (t.own) c.lerp(color(ownerCol(S, t.own)), 0.16); world.hex.setColorAt(i, c);
      if (t.site < 0) {
        if (t.b === 'wald') for (let k = 0; k < 4; k++) { const a = r1 * 6 + k * 1.6, d = 0.3 + 0.32 * ((k * 0.37 + r2) % 1), s = 0.3 + 0.13 * ((r3 + k * 0.41) % 1); (k === 3 ? world.oak : world.tree).put(mx(p[0] + Math.cos(a) * d, h, p[1] + Math.sin(a) * d, a, s)); }
        else if (t.b === 'gebirge') world.peak.put(mx(p[0] - 0.12, h, p[1] - 0.05, r1 * 6, 0.85 + r2 * 0.35)); else if (t.b === 'ruinen') world.ruin.put(mx(p[0], h, p[1], r1 * 6, 0.45)); else if (t.b === 'sumpf' && r1 < 0.6) world.dead.put(mx(p[0] + 0.3, h, p[1] - 0.2, r2 * 6, 0.45)); else if (t.b === 'ebene' && r1 < 0.22) world.oak.put(mx(p[0] + 0.4, h, p[1] + 0.3, r2 * 6, 0.34));
      }
      if (t.riv) put(world.water, mx(p[0], h, p[1])); if (t.own) put(world.ownR, mx(p[0], h + 0.02, p[1]), color(ownerCol(S, t.own)));
    }
    world.hex.instanceMatrix.needsUpdate = true; world.hex.instanceColor.needsUpdate = true; [world.tree, world.oak, world.peak, world.ruin, world.dead].forEach(m => m.flush()); flush(world.water); flush(world.ownR);
    S.world.sites.forEach((s, k) => { const o = world.sites[k]; if (!o) return; o.visible = PW.World.explored(S, s.tile); o.userData.star.visible = !!s.story; const done = s.cleared && s.type !== 'village' && s.type !== 'trade'; o.scale.setScalar(done ? 0.8 : 1); if (o.userData.lit) o.userData.lit.visible = !done; });
    world.caps.forEach((gr, ci) => { const t = S.world.tiles[ci]; gr.visible = PW.World.explored(S, ci); if (!gr.visible) return; const o = t.own, name = o === 'P' ? (S.cfg.playerName || 'Deine Zuflucht') : o ? (PW.FAC[o] ? PW.FAC[o].name : o) : 'Verlassene Stadt', key = name + o; if (gr.userData.key !== key) { gr.userData.lab.material.map = textTex(name, ownerCol(S, o)); gr.userData.lab.material.needsUpdate = true; drop(gr.userData.m); gr.userData.m = obj(MD().capital(o === 'P')); gr.userData.m.userData.lit.material = MAT.glow2; gr.add(gr.userData.m, kitFlag(o ? ownerCol(S, o) : '#777777')); gr.userData.key = key; } });
  }
  function kitFlag(c) { return kit(K => K.flag(-0.55, 0.45, 1.5, c)); }
  function marchPos(S, a) { const path = a.state === 'back' ? a.back : a.path; if (!path || !path.length) return null; const i0 = path[Math.min(a.seg, path.length - 1)], i1 = path[Math.min(a.seg + 1, path.length - 1)], p0 = PW.World.pos(S.world, i0, 1), p1 = PW.World.pos(S.world, i1, 1), f = a.work > 0 ? 0 : PW.clamp(a.prog, 0, 1); return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), i0, i1, f]; }
  R.marchPos = marchPos;
  function syncWorld(S, ui, dt) {
    if (world.built !== S.world) buildWorld(S); const key = S.fog.length + ':' + S.fog.split('1').length + ':' + R._ownKey(S); if (key !== world.key) { world.key = key; syncTiles(S); }
    world.grau.zeit(now);
    curCrowd = world.crowd; curSh = world.sh; const seen = new Set(), H0 = i => HEXH[S.world.tiles[i].b];
    S.marches.forEach(a => {
      const p = marchPos(S, a); if (!p || (a.owner !== 'P' && !PW.World.explored(S, p[3]))) return; seen.add(a.id); const y = H0(p[3]) + (H0(p[4]) - H0(p[3])) * p[5], mine = a.owner === 'P', go = !(a.work > 0), s = 0.42, sn = Math.sin(p[2]), cs = Math.cos(p[2]);
      const at = (f, r) => [p[0] + sn * f + cs * r, p[1] + cs * f - sn * r]; const hero = mine && a.heroes && a.heroes[0]; const pos = [[0.25, 0], [-0.05, 0.16], [-0.05, -0.16], [-0.33, 0.12], [-0.33, -0.12]];
      pos.slice(0, a.mission === 'trade' ? 3 : 5).forEach((q, i) => { const l = at(q[0], q[1]); fig(i === 0 && hero ? 'h_' + hero : mine ? (i % 2 ? 'u_spear' : 'u_bow') : (i % 2 ? 'x_spear' : 'x_bow'), go ? 'walk' : 'work', now + i * 0.2, l[0], y + 0.02, l[1], p[2], i ? s : s * 1.2, true); put(world.sh, mx(l[0], y + 0.05, l[1], 0, 0.42)); });
      if (a.mission === 'trade') { const l = at(-0.45, 0); world.cart.put(mx(l[0], y, l[1], p[2])); }
      let f = world.flags.get(a.id); if (!f) { f = kit(K => { K.cyl(0, 0, 0, 0.02, 0.95, 5, '#4b3646'); K.box(0.16, 0.66, 0, 0.3, 0.24, 0.05, ownerCol(S, a.owner)); K.ball(0, 0.97, 0, 0.04, '#e8b45c'); }); groups.world.add(f); world.flags.set(a.id, f); } f.position.set(p[0], y, p[1]);
      if (mine || ui.plan) { /* Wegpunkte folgen unten */ }
    });
    for (const [id, f] of world.flags) if (!seen.has(id)) { drop(f); world.flags.delete(id); }
    world.crowd.end(); flush(world.sh); world.cart.flush(); curCrowd = curSh = null;
    const dot = (path, from, c) => { for (let k = from; k < path.length - 1; k++) { const a = PW.World.pos(S.world, path[k], 1), b = PW.World.pos(S.world, path[k + 1], 1); for (let j = 0; j < 3; j++) { const f = (j + (now * 0.8) % 1) / 3; put(world.dots, mx(a[0] + (b[0] - a[0]) * f, Math.max(H0(path[k]), H0(path[k + 1])) + 0.08, a[1] + (b[1] - a[1]) * f), color(c)); } } };
    S.marches.forEach(a => { if (a.owner === 'P') { const q = a.state === 'back' ? a.back : a.path; if (q) dot(q, Math.max(0, a.seg), a.state === 'back' ? '#8fe0f0' : '#ffd36a'); } }); if (ui.plan && ui.plan.length) dot(ui.plan, 0, '#ffffff'); flush(world.dots);
    world.selR.visible = ui.tile != null && ui.tile >= 0; if (world.selR.visible) { const p = PW.World.pos(S.world, ui.tile, 1); world.selR.position.set(p[0], R.hexTop(S, ui.tile) + 0.05, p[1]); }
    const mt = S.campaign && S.campaign.markTile; world.markR.visible = mt != null; if (mt != null) { const p = PW.World.pos(S.world, mt, 1), s = 1 + 0.12 * Math.sin(now * 4); world.markR.position.set(p[0], R.hexTop(S, mt) + 0.06, p[1]); world.markR.scale.set(s, s, 1); if (Math.random() < dt * 5) emit(p[0], 0.8, p[1], '#ffb070', 1, 0.8, 1, 1.2); }
  }
  R._ownKey = function (S) { let h = 0; const t = S.world.tiles; for (let i = 0; i < t.length; i++) { const o = t[i].own; h = (h * 31 + (o ? o.charCodeAt(0) + o.length : 0) + (t[i].pl > 0.12 ? 7 : 0) + (t[i].site >= 0 ? (S.world.sites[t[i].site].cleared ? 3 : 0) + (S.world.sites[t[i].site].story ? 5 : 0) : 0)) | 0; } return h; };
  R.worldInvalidate = () => { world.key = ''; };
  R.focusTile = function (S, i, dist) { const p = PW.World.pos(S.world, i, 1), prev = R.mode; R.mode = 'world'; R.focus(p[0], p[1], dist); R.mode = prev; };

  // ---------- Schlachtfeld ----------
  const bat = { built: false, b: null };
  function field(parent, terr, clear, seed) { const g = PW.Buehne.feld(terr, clear, seed || '', tier < 2); parent.add(g); return g; }
  const NEB = { ratte: ['kriecher', 0.9], kraehe: ['fluegler', 0.95], bestie: ['hetzer', 0.56], schwarmfuerst: ['koloss', 0.6], faeulnismutter: ['koloss', 0.55], hauptmann: ['hetzer', 0.9] };
  function buildBattle() {
    const g = groups.battle, M = MD(); bat.crowd = Fig().crowd(g, MAT.fig, 140, tier > 1); bat.sh = blobs(g, 400); bat.neb = PW.Nebel.neu(g, tier < 2, 90);
    bat.ram = minst(M.ram(), 40, g, true); bat.mount = minst(PW.Buehne.pferd(), 120, g, tier > 1); bat.wall = minst(M.simple('bwall', K => { K.box(0, 0, 0, 0.9, 1.5, 5, '#a9a3a4'); K.box(0, 0, 0, 1.15, 0.35, 5, '#77737c'); K.box(0, 1.5, 0, 1.1, 0.12, 5, '#77737c'); for (let k = 0; k < 5; k++) K.box(-0.35, 1.6, -2 + k, 0.25, 0.35, 0.5, '#a9a3a4'); }), 12, g, true); bat.tower = minst(M.bld('turm_pfeil', 5), 4, g, true);
    bat.ring = new T.Mesh(new T.RingGeometry(1.5, 1.75, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff7a5c, transparent: true, opacity: 0.9, depthWrite: false })); g.add(bat.ring); bat.dead = []; bat.built = true;
  }
  function syncBattle(S, ui, dt) {
    if (!bat.built) buildBattle(); const b = ui.bview; if (!b) return; if (bat.b !== b) { bat.b = b; bat.dead.length = 0; drop(bat.field); bat.field = field(groups.battle, b.terrain || 'ebene', [22, 14]); rigs.battle.dist = cam.aspect < 0.8 ? 17 : 15; }
    if (!(R.userCam && performance.now() - R.userCam < 4000)) { let sx = 0, sz = 0, n = 0; b.sq.forEach(q => { if (q.n > 0) { sx += q.x; sz += q.y; n++; } }); if (n) { const r = rigs.battle, k = Math.min(1, dt * 1.5); r.tx += (sx / n - r.tx) * k; r.tz += (sz / n - r.tz) * k; } }
    curCrowd = bat.crowd; curSh = bat.sh; bat.ring.visible = false;
    b.sq.forEach((q, i) => {
      if (q.n <= 0) { if (q._s) { for (let k = 0; k < Math.min(q._s, 6); k++) bat.dead.push([q._k, q.x + (Math.random() - 0.5) * 2, q.y + (Math.random() - 0.5) * 2, Math.random() * 6, now]); emit(q.x, 0.5, q.y, '#dfe4e4', 8, 2, 0.8, 1); q._s = 0; } return; }
      const face = q.s === 0 ? Math.PI / 2 : -Math.PI / 2, mv = q._lx == null ? 0 : Math.hypot(q.x - q._lx, q.y - q._ly) / Math.max(0.001, dt); q._lx = q.x; q._ly = q.y; q._w = (q._w || 0) * 0.85 + (mv > 0.15 ? 0.15 : 0); const walk = q._w > 0.3, mine = q.s === (ui.battleMine || 0);
      if (ui.battleFocus === i) { bat.ring.visible = true; bat.ring.position.set(q.x, 0.08, q.y); bat.ring.scale.setScalar(1 + 0.08 * Math.sin(now * 6)); }
      const mon = q.kind === 'mon', key = q.kind === 'hero' ? 'hero' : q.type, figK = mon ? FOEFIG[q.type] : q.kind === 'hero' ? 'h_' + q.heroId : (mine ? 'u_' : 'x_') + q.type, isF = mon ? !!figK : key !== 'ram';
      const per = mon ? (q.boss ? 1 : 8) : key === 'hero' ? 1 : key === 'ram' ? 2 : key === 'rider' ? 4 : tier === 0 ? 5 : 8, show = Math.max(1, Math.min(per, q.n, Math.ceil(q.n / Math.max(1, q.n0) * per))), cols = key === 'rider' || key === 'ram' ? 2 : 3, gap = q.boss ? 0 : key === 'rider' ? 1.15 : key === 'ram' ? 1.8 : key === 'bestie' ? 1.5 : 0.85, rows = Math.ceil(show / cols);
      if (isF && q._s > show) for (let k = show; k < q._s; k++) bat.dead.push([figK, q.x + (Math.random() - 0.5) * 1.6, q.y + (Math.random() - 0.5) * 1.6, face + Math.random(), now]); q._s = show; q._k = isF ? figK : null;
      const s = q.boss ? (PW.BOSSES[q.type] ? PW.BOSSES[q.type].size / 2 : 1) * 0.95 : key === 'hero' ? 1.6 : mon && !figK ? Math.min(1.3, (PW.ENEMIES[q.type] || { size: 0.7 }).size * 1.7) : 1.2, fly = mon && PW.ENEMIES[q.type] && PW.ENEMIES[q.type].fly;
      for (let k = 0; k < show; k++) {
        const r = Math.floor(k / cols), c = k % cols, x = q.x + (r - (rows - 1) / 2) * gap * (q.s === 0 ? -1 : 1), z = q.y + (c - (cols - 1) / 2) * gap + (r % 2 ? gap * 0.3 : 0), ph = now * (walk ? 1.25 : 1.05) + k * 0.23 + i * 0.37, y = fly ? 1.7 + Math.sin(ph * 5) * 0.25 : 0.02;
        if (isF) { const clip = walk ? (key === 'rider' ? 'idle' : 'walk') : key === 'medic' || key === 'bow' ? 'cast' : 'hit'; if (key === 'rider') { bat.mount.put(mx(x, walk ? Math.abs(Math.sin(ph * 6)) * 0.12 : 0, z, face, 1.25)); bat.crowd.add(figK, clip, clip === 'idle' ? ph : ph % 1, mx(x, 0.62 + (walk ? Math.abs(Math.sin(ph * 6)) * 0.12 : 0), z, face, 1.05)); put(bat.sh, mx(x, 0.07, z, 0, 1.5)); } else fig(figK, clip, clip === 'walk' ? ph : ph % 1, x, y, z, face, s); }
        else if (key !== 'ram') { const nm = NEB[q.type] || NEB.ratte; bat.neb.put(nm[0], mx(x, fly ? 1.7 + Math.sin(ph * 5) * 0.25 : 0, z, face, s), nm[1], ph * 9, walk ? 1 : 0.1, walk ? 0 : Math.max(0, Math.sin(ph * 6)), 0); put(bat.sh, mx(x, 0.07, z, 0, s * 1.3)); }
        else { bat.ram.put(mx(x, walk && !fly ? Math.abs(Math.sin(ph * 5)) * 0.08 : y, z, face + (walk ? 0 : Math.sin(ph * 3) * 0.12), s, fly ? s * (0.7 + 0.6 * Math.abs(Math.sin(ph * 7))) : s * (1 + 0.03 * Math.sin(ph * 4)))); put(bat.sh, mx(x, 0.07, z, 0, s * 1.3)); }
      }
    });
    bat.dead = bat.dead.filter(d => now - d[4] < 6 && d[0]); if (bat.dead.length > 40) bat.dead.splice(0, bat.dead.length - 40); bat.dead.forEach(d => bat.crowd.add(d[0], 'die', (now - d[4]) / 0.9, mx(d[1], Math.min(0, (4 - (now - d[4])) * 0.25) + 0.02, d[2], d[3], 1.2)));
    if (b.wallMax > 0 && b.wall > 0) { const f = Math.max(0.2, b.wall / b.wallMax); for (let k = 0; k < 9; k++) bat.wall.put(mx(11, 0, -20 + k * 5, 0, 1, f, 1)); } if (b.towers > 0) [-12, 12].forEach(z => bat.tower.put(mx(14, 0, z, 0, 1.2)));
    bat.crowd.end(); flush(bat.sh); bat.neb.flush(); bat.ram.flush(); bat.mount.flush(); bat.wall.flush(); bat.tower.flush(); curCrowd = curSh = null;
    b.fx.forEach(f => { const A = f.a >= 0 ? b.sq[f.a] : null, B = f.b >= 0 ? b.sq[f.b] : null; if (f.k === 'heal' && B) emit(B.x, 1.2, B.y, '#9af0c0', 2, 0.8, 0.9, 0.8); else if (f.k === 'ranged' && B && Math.random() < 0.6) emit(B.x, 1, B.y, '#ffe9c0', 2, 0.8, 0.5, 0.4); else if (f.k === 'melee' && B && Math.random() < 0.4) emit(B.x, 0.9, B.y, '#ffd0a0', 2, 0.9, 0.8, 0.35); else if (f.k === 'wall') emit(11, 1.2, A ? A.y : 0, '#d8c8c0', 2, 1, 0.8, 0.6); else if (f.k === 'tower' && B) emit(B.x, 1, B.y, '#ffc070', 3, 0.6, 0.8, 0.5); });
  }
  R.pickSquad = function (cx, cy) { const b = bat.b; if (!b) return -1; const g = R.ground(cx, cy); if (!g) return -1; let best = -1, bd = 6; b.sq.forEach((q, i) => { if (q.n > 0) { const d = Math.hypot(q.x - g.x, q.y - g.z); if (d < bd) { bd = d; best = i; } } }); return best; };

  // ---------- Siechenhaus (Innenraum) ----------
  const ward = { built: false }; const BEDS = []; for (let i = 0; i < 12; i++) BEDS.push([-3.75 + (i % 6) * 1.5, i < 6 ? -1.5 : 1.35]); R.BEDS = BEDS;
  function buildWard() {
    const g = groups.ward;
    const B = PW.Buehne.ward(BEDS); ward.room = B.g; ward.wall = B.wand; ward.beds = B.betten; g.add(B.g, B.wand); B.betten.forEach(o => g.add(o));
    ward.blanket = {}; [['wartet', '#c9a08a'], ['untersucht', '#e2a84c'], ['behandlung', '#5fae9a'], ['gesund', '#8fd08a']].forEach(([k, c]) => { ward.blanket[k] = minst(PW.Models.simple('bl' + k, K => { K.blob(0, 0.42, 0.3, 0.44, c, 0.42, 2); K.box(0, 0.36, 0.32, 0.88, 0.14, 1.06, c); K.box(0, 0.46, -0.16, 0.88, 0.06, 0.16, '#fff4dc'); }), 12, g, true); });
    ward.crowd = Fig().crowd(g, MAT.fig, 14, tier > 0); ward.sh = blobs(g, 30); ward.ring = new T.Mesh(new T.RingGeometry(1.0, 1.1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, depthWrite: false })); g.add(ward.ring); ward.light = new T.PointLight(0xffc070, 0.9, 12, 1.4); ward.light.position.set(0, 2.4, 0.5); ward.h = [[0, 0, 0], [2.5, 0.2, 1]]; ward.built = true;
  }
  function syncWard(S, ui, dt) {
    if (!ward.built) buildWard(); curCrowd = ward.crowd; curSh = ward.sh; const cap = PW.Ward.cap(S), L = PW.Ward.state(S).list; ward.beds.forEach((b, i) => { b.visible = i < Math.max(2, cap, L.length); });
    ward.ring.visible = false; L.slice(0, 12).forEach((c, i) => { const p = BEDS[i]; ward.crowd.add(c.st === 'gesund' ? 'buergerA' : 'krank', 'liegen', 0, mx(p[0], 0.4, p[1] + 0.1, 0, 0.8)); ward.blanket[c.st === 'gesund' ? 'gesund' : c.st].put(mx(p[0], 0, p[1], 0, 1, 1 + 0.03 * Math.sin(now * 2 + i), 1)); if (ui.wardSel === c.id) { ward.ring.visible = true; ward.ring.position.set(p[0], 0.05, p[1]); ward.ring.scale.setScalar(1 + 0.05 * Math.sin(now * 5)); } if (c.st === 'behandlung' && Math.random() < dt * 5) emit(p[0], 0.7, p[1], '#a8f0c8', 1, 0.7, 0.7, 1.2); if (c.st === 'gesund' && Math.random() < dt * 4) emit(p[0], 0.7, p[1], '#ffe08a', 1, 0.8, 0.8, 1.2); if (c.st === 'wartet' && c.hp < 40 && Math.random() < dt * 3) emit(p[0], 0.7, p[1] - 0.5, '#b09ac0', 1, 0.4, 0.5, 1.2); });
    const st = PW.Ward.state(S).staff, n = 1 + Math.min(3, st.pflege + (st.empfang > 0) + (st.trage > 0)); for (let i = 0; i < n; i++) { const h = ward.h[i] || (ward.h[i] = [i, 0, 1]); if (h[2] > 0) h[2] -= dt; else { if (!h[3]) { const sel = i === 0 && L.findIndex(c => c.id === ui.wardSel), k = sel >= 0 && sel !== false ? sel : L.length ? Math.floor(Math.random() * Math.min(12, L.length)) : 0, p = BEDS[k]; h[3] = [p[0] + 0.62, p[1] > 0 ? 0.5 : -0.5, p[1] > 0 ? 0 : Math.PI]; } const dx = h[3][0] - h[0], dz = h[3][1] - h[1], d = Math.hypot(dx, dz); if (d < 0.08) { h[2] = 2.4 + Math.random() * 2; h[4] = h[3][2]; h[3] = null; } else { const s = Math.min(d, dt * 1.5); h[0] += dx / d * s; h[1] += dz / d * s; h[4] = Math.atan2(dx, dz); } } fig(i ? 'heiler' : 'u_medic', h[2] > 0 ? 'cast' : 'walk', h[2] > 0 ? (now * 0.7 + i * 0.3) % 1 : now * 1.2, h[0], 0.03, h[1], h[4] || 0, 1.05); }
    ward.crowd.end(); flush(ward.sh); Object.keys(ward.blanket).forEach(k => ward.blanket[k].flush()); curCrowd = curSh = null; if (Math.random() < dt * 5) emit(4.8, 0.8, 0.1, '#c8f0e0', 1, 0.3, 0.7, 1.6);
  }
  R.pickBed = function (cx, cy) { const g = R.ground(cx, cy, 0.4); if (!g) return -1; let b = -1, bd = 1.05; BEDS.forEach((p, i) => { const d = Math.max(Math.abs(g.x - p[0]) * 1.35, Math.abs(g.z - p[1])); if (d < bd) { bd = d; b = i; } }); return b; };

  // ---------- Heldenpfad (kleine Bühne für Heldenkämpfe) ----------
  const stg = { built: false };
  function syncStage(S, ui, dt) {
    const s = ui.stage; if (!s) return; const M = MD(), g = groups.stage;
    if (!stg.built) { stg.crowd = Fig().crowd(g, MAT.fig, 8, tier > 0); stg.sh = blobs(g, 40); stg.neb = PW.Nebel.neu(g, true, 12); stg.shot = inst(new T.IcosahedronGeometry(0.13, 1), 60, new T.MeshBasicMaterial({ color: 0xffffff }), true); g.add(stg.shot); stg.lamp = new T.Group(); { const B = PW.Bau.neu('wachlaterne'); B.dreh(0, 0, 0, [[.9, 0], [.85, .3], [.5, .35], [.45, .6], [.02, .62]], 12, 'mauer', '#b8b8bc', .08); B.at(0, .5, 0, 0, () => B.laterne(0, 0, 3)); const q = PW.Stadt.mesh(B); q.scale.setScalar(0.62); stg.lamp.add(q); } g.add(stg.lamp); stg.lh = halo(g, 0, 1.9, 0, 5); stg.pl = new T.PointLight(0xffb868, 1.2, 9, 1.4); g.add(stg.pl); stg.rings = inst(new T.RingGeometry(0.5, 0.6, 28).rotateX(-Math.PI / 2), 20, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }), true); g.add(stg.rings); stg.built = true; }
    const key = s.terr + s.seed; if (stg.key !== key) { stg.key = key; drop(stg.field); stg.field = field(g, s.terr, [8.5, 4.2, 1], s.seed); }
    const lx = s.lampX == null ? -5.6 : s.lampX; stg.lamp.position.set(lx, 0, 0); stg.lh[0].position.set(lx, 1.95, 0); stg.lh[1].position.set(lx, 0.09, 0); stg.pl.position.set(lx + 0.6, 2, 0.8); stg.pl.intensity = 1 + 0.25 * Math.sin(now * 7) + (s.flash || 0) * 3; curCrowd = stg.crowd; curSh = stg.sh;
    s.u.forEach((u, i) => {
      const face = (u.s ? -Math.PI / 2 : Math.PI / 2) + (u.s ? 0.25 : -0.25), hit = u.hurt > 0 ? Math.sin(now * 50) * 0.04 : 0, dead = u.hp <= 0; if (dead && u.dt > 2.2) return; const sink = dead ? -Math.max(0, u.dt - 1.3) * 0.6 : 0;
      if (u.foe) { const nm = NEB[u.foe] || NEB.ratte; const at = u.act === 'hit' ? Math.sin(Math.min(1, u.at) * Math.PI) * 0.5 : 0, k = u.size, y = dead ? sink : u.foe === 'kraehe' ? 0.9 + Math.sin(now * 5 + i) * 0.15 : u.act === 'walk' ? Math.abs(Math.sin(now * 9 + i)) * 0.09 : 0; stg.neb.put(nm[0], mx(u.x + (u.s ? -at : at) + hit, dead ? sink : u.foe === 'kraehe' ? y : 0, u.z, face, k), nm[1], now * (u.act === 'walk' ? 12 : 3) + i * 2, u.act === 'walk' ? 1 : 0.12, at * 2, dead ? Math.min(1, u.dt * 1.6) : 0, u.hurt > 0); put(stg.sh, mx(u.x, 0.07, u.z, 0, k * 1.2)); }
      else { const c = dead ? 'die' : u.act; stg.crowd.add(u.look, c, dead ? u.dt / 0.9 : c === 'idle' || c === 'walk' || c === 'run' ? now * (c === 'idle' ? 0.6 : 1.2) + i * 0.2 : Math.min(0.99, u.at), mx(u.x + hit, sink + 0.02, u.z, face, u.size)); if (!dead) { put(stg.sh, mx(u.x, 0.07, u.z, 0, u.size)); put(stg.rings, mx(u.x, 0.06, u.z, 0, u.size * (u.en >= 100 ? 1.05 + 0.08 * Math.sin(now * 8) : 0.95)), color(u.en >= 100 ? '#ffe08a' : u.s ? '#ff8a70' : '#8fe0d0')); } }
    });
    s.shots.forEach(p => { const f = p.t / p.T, x = p.x0 + (p.x1 - p.x0) * f, z = p.z0 + (p.z1 - p.z0) * f, y = 0.9 + Math.sin(f * Math.PI) * (p.arc || 0.4); put(stg.shot, mx(x, y, z, 0, p.big ? 2 : 1), color(p.col)); if (Math.random() < 0.6) emit(x, y, z, p.col, 1, 0.12, 0.1, 0.4); });
    (s.fx || []).splice(0).forEach(f => { if (f.k === 'hit') emit(f.x, 0.8, f.z, f.c || '#ffe9c0', f.n || 4, 0.7, 1, 0.45); else if (f.k === 'burst') { emit(f.x, 0.5, f.z, f.c || '#ffc060', 40, 2.6, 2.4, 0.9); R.shake = Math.max(R.shake, 0.22); } else if (f.k === 'heal') emit(f.x, 0.6, f.z, '#a8f0c0', 8, 0.8, 1.2, 0.9); else if (f.k === 'die') emit(f.x, 0.5, f.z, '#a8c4d0', 14, 0.9, 1.2, 1); if (R.onSfx && f.sfx) R.onSfx(f.sfx); });
    stg.crowd.end(); flush(stg.sh); flush(stg.shot); flush(stg.rings); stg.neb.flush(); curCrowd = curSh = null;
  }

  // ---------- Bildnisse der Helden und Gebäude für die Oberfläche ----------
  const shots = {}; let pS, pC;
  function snap(key, w, h, setupFn) {
    if (shots[key]) return shots[key]; if (!R.ok) return '';
    if (!pS) { pS = new T.Scene(); pS.add(new T.HemisphereLight(0xd8eef0, 0x8a6068, 0.95)); const a = new T.DirectionalLight(0xffe2b8, 1.9); a.position.set(-3, 5, 6); const b = new T.DirectionalLight(0x7fd8e0, 1.2); b.position.set(4, 3, -5); pS.add(a, b); pC = new T.PerspectiveCamera(26, 1, 0.1, 100); }
    const o = setupFn(pC); if (!o) return ''; pS.add(o); pC.aspect = w / h; pC.updateProjectionMatrix();
    const rt = new T.WebGLRenderTarget(w * 2, h * 2, { format: T.RGBAFormat }); rt.texture.encoding = T.sRGBEncoding; const cc = renderer.getClearColor(new T.Color()), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(pS, pC); const buf = new Uint8Array(w * h * 16); renderer.readRenderTargetPixels(rt, 0, 0, w * 2, h * 2, buf); renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sh; rt.dispose(); pS.remove(o);
    const a = document.createElement('canvas'); a.width = w * 2; a.height = h * 2; const x = a.getContext('2d'), im = x.createImageData(w * 2, h * 2); for (let y = 0; y < h * 2; y++) im.data.set(buf.subarray((h * 2 - 1 - y) * w * 8, (h * 2 - y) * w * 8), y * w * 8); x.putImageData(im, 0, 0); const b = document.createElement('canvas'); b.width = w; b.height = h; const z = b.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(a, 0, 0, w, h); return (shots[key] = b.toDataURL('image/webp', 0.9));
  }
  R.portrait = (look, full) => PW.Fig.bild(look, full);
  const FOTO = { ratte: 'kriecher', kraehe: 'fluegler', bestie: 'hetzer', schwarmfuerst: 'koloss', faeulnismutter: 'koloss', hauptmann: 'veit', gaenger: 'fahler', bandit: 'raeuber' };
  R.bldShot = t => 'bilder/b-' + t + '.webp'; R.foeShot = t => PW.Fig.bild(FOTO[t] || t);

  // ---------- Bild ----------

  /* Licht je Ansicht: kühler Himmel, warme Lampen aus dem Bild selbst */
  const STI = { world: ['#1c282d', .8, 1.35, '#ffcf9a', 1.6], battle: ['#17242a', .8, 1.05, '#c8d4e8', 1.7], ward: ['#0b1013', .75, .9, '#b8c8e0', 1.6], stage: ['#142028', .75, .95, '#c0d0ea', 1.75] };
  function stimmung() {
    const q = STI[R.mode] || STI.stage, bg = scene.background, U = PW.Stoff.U, z = rigs[R.mode].dist * FOVK; bg.copy(color(q[0])); scene.fog.near = 900; scene.fog.far = 999; scene.fog.color.copy(bg); hemi.color.copy(color('#9fc0d4')); hemi.groundColor.copy(color('#3a3028')); hemi.intensity = q[1]; sun.color.copy(color(q[3])); sun.intensity = q[2]; lampL.intensity = 0; R.belichtung = q[4]; MAT.glow.color.setScalar(1.2);
    U.uMeter.value = R.mode === 'world' ? 2.4 : 1 / 0.56; U.uHeld.value.w = 0; U.uZeit.value = now; U.uNeb.value.copy(bg); U.uNebK.value.set(R.mode === 'ward' ? 0.001 : 0.002, R.mode === 'ward' ? 0.002 : R.mode === 'world' ? 0.012 : 0.03, Math.max(0.6, z / 20), 1.6);
    const L = R.mode === 'ward' ? ward.room.licht : R.mode === 'battle' ? (bat.field && bat.field.licht) || [] : R.mode === 'stage' ? [{ x: stg.lamp.position.x, y: 1.7, z: 0.5, r: 6.5, c: '#ffb060', k: 0.95 + 2 * ((PW.UI.stage && PW.UI.stage.flash) || 0) }].concat((stg.field && stg.field.licht) || []) : world.licht || []; PW.Stoff.lampen(L, now); R.night = false; if (Math.random() < 0.5) (R.mode === 'battle' ? bat.field : R.mode === 'stage' ? stg.field : {}).flammen && (R.mode === 'battle' ? bat.field : stg.field).flammen.forEach(f => emit(f[0], f[1], f[2], '#ff8a30', 1, 0.12, 0.5, 0.5));
  }
  R.frame = function (S, ui, dt) {
    if (!R.ok) return; now += dt; R.now = now;
    if (R.mode === 'city' && PW.Welt && PW.Welt.ok) { if (!S) return; PW.Welt.frame(S, ui, dt, cam); R.night = PW.Welt.nacht; renderer.info.reset(); renderer.setRenderTarget(null); renderer.toneMappingExposure = 1.75; renderer.render(PW.Welt.scene, cam); renderer.toneMappingExposure = 1; adapt(dt); return; }
    if (cam.fov !== 32) { cam.fov = 32; cam.updateProjectionMatrix(); }
    if (S) {
      if (R.mode === 'world') syncWorld(S, ui, dt); else if (R.mode === 'battle') syncBattle(S, ui, dt); else if (R.mode === 'ward') syncWard(S, ui, dt); else if (R.mode === 'stage') syncStage(S, ui, dt);
      stimmung(dt);
    }
    stepParticles(dt); placeCam(); pts.material.size = R.mode === 'stage' || R.mode === 'ward' ? 0.28 : 0.42;
    if (R.shake > 0) { R.shake -= dt; cam.position.x += (Math.random() - 0.5) * R.shake; cam.position.y += (Math.random() - 0.5) * R.shake; }
    renderer.info.reset(); renderer.setRenderTarget(null); renderer.toneMappingExposure = R.belichtung || 1.6; renderer.render(scene, cam); renderer.toneMappingExposure = 1; adapt(dt);
  };
  // Bildrate beobachten: erst Leuchten abschalten, dann Auflösung senken
  function adapt(dt) {
    if (quality !== 'auto' || R.keep || dt <= 0 || dt > 0.5) return; fpsAcc += dt; fpsN++; if (fpsAcc < 1) return; const ms = fpsAcc / fpsN * 1000; fpsAcc = 0; fpsN = 0;
    if (ms > 30) { slowFor++; fastFor = 0; } else if (ms < 18) { fastFor++; slowFor = 0; } else slowFor = fastFor = 0;
    const max = Math.min(root.devicePixelRatio || 1, 2); if (slowFor >= 3) { slowFor = 0; if (tier > 1) tier = 1; else if (pr > 0.75) { pr = Math.max(0.75, pr - 0.25); renderer.setPixelRatio(pr); R.resize(); } else if (sun.castShadow) { sun.castShadow = false; if (PW.Welt) PW.Welt.schatten(false); tier = 0; R.low = true; } } else if (fastFor >= 8 && pr < max && sun.castShadow) { pr = Math.min(max, pr + 0.25); renderer.setPixelRatio(pr); R.resize(); fastFor = 0; }
  }
  R.stats = () => ({ pr, tier, calls: renderer ? renderer.info.render.calls : 0, tris: renderer ? renderer.info.render.triangles : 0 });

  if (typeof module !== 'undefined' && module.exports) module.exports = PW;
})(typeof window !== 'undefined' ? window : globalThis);
