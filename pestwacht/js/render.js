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
    MAT.fog = std({ roughness: 1, transparent: true, opacity: 0.94 }); MAT.fogc = std({ roughness: 1, transparent: true, opacity: 0.94 });
    MAT.shadow = new T.MeshBasicMaterial({ map: radial('rgba(18,20,38,.75)', 'rgba(18,20,38,.4)', 'rgba(18,20,38,0)'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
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
  function minst(md, max, parent, sh) { const a = inst(md.g, max), b = md.glow ? inst(md.glow, max, MAT.glowI) : null; a.castShadow = !!sh; a.receiveShadow = true; parent.add(a); if (b) parent.add(b); return { put(m) { put(a, m); if (b) put(b, m); }, flush() { flush(a); if (b) flush(b); } }; }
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
    R.weltLaden = o => PW.Welt.init(renderer, Object.assign({ klein: tier < 2 }, o)); initParticles(); R.low = tier === 0; R.ok = true; R.resize(); return true;
  };
  R.canvas = () => renderer && renderer.domElement;
  R.resize = function () { if (!renderer) return; const el = renderer.domElement.parentNode; W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); post.size(); };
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

  // ---------- Leuchten und Farbstimmung (eigener kleiner Nachbearbeitungsgang) ----------
  const post = { on: false, size() { if (!this.rt) return; const w = Math.floor(W * pr), h = Math.floor(H * pr); this.rt.setSize(w, h); this.a.setSize(w >> 2, h >> 2); this.b.setSize(w >> 2, h >> 2); },
    make() {
      if (this.rt || this.bad) return; if (!renderer.capabilities.isWebGL2 || !renderer.extensions.get('EXT_color_buffer_float')) { this.bad = true; return; }
      const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
      this.rt = new T.WebGLMultisampleRenderTarget(4, 4, o); this.rt.samples = 4; this.a = new T.WebGLRenderTarget(4, 4, o); this.b = new T.WebGLRenderTarget(4, 4, o);
      const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
      this.pick = sm('varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(4.))*smoothstep(.85,1.5,l),1.);}', { t: { value: null } });
      this.blur = sm('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0702;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new T.Vector2() } });
      this.mix = sm('varying vec2 v;uniform sampler2D t,g;uniform float k;uniform vec3 lo;vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(t,v).rgb+texture2D(g,v).rgb*k;c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.0);c=mix(c+lo*(1.-l)*.05,c,.4);c=pow(c,vec3(1./2.2));vec2 q=v-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);}', { t: { value: null }, g: { value: null }, k: { value: 0.55 }, lo: { value: new T.Color(0.1, 0.3, 0.5) } });
      this.sc = new T.Scene(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.pick); this.q.frustumCulled = false; this.sc.add(this.q); this.c = new T.Camera(); this.size();
    },
    draw() {
      const r = renderer, w = this.a.width, h = this.a.height, tm = r.toneMapping, sh = r.shadowMap.autoUpdate; r.toneMapping = T.NoToneMapping; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
      const pass = (m, src, dst) => { this.q.material = m; m.uniforms.t.value = src; r.setRenderTarget(dst); r.render(this.sc, this.c); };
      r.shadowMap.autoUpdate = false; pass(this.pick, this.rt.texture, this.a);
      for (let i = 1; i < 4; i++) { this.blur.uniforms.d.value.set(i / w, 0); pass(this.blur, this.a.texture, this.b); this.blur.uniforms.d.value.set(0, i / h); pass(this.blur, this.b.texture, this.a); }
      this.mix.uniforms.g.value = this.a.texture; pass(this.mix, this.rt.texture, null); r.toneMapping = tm; r.shadowMap.autoUpdate = sh;
    }
  };

  // ---------- Zuflucht ----------
  const city = { meshes: new Map(), built: false };
  R.city = city;
  function nearLane(x, z, d) { return PW.Waves.LANES.some(l => l.pts.some((p, k) => { if (!k) return false; const a = l.pts[k - 1], dx = p[0] - a[0], dz = p[1] - a[1], L = dx * dx + dz * dz, t = PW.clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (L || 1), 0, 1); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < d; })); }
  function buildCity() {
    const g = groups.city, rnd = PW.makeRng('umland'), M = MD();
    const seg = R.low ? 60 : 110;
    const out = ground(150, 150, seg, seg, (x, z, c) => { const X = x + 15, Z = z + 15, n = vnoise(X * 0.16, Z * 0.16), m = vnoise(X * 0.05 + 7, Z * 0.05 + 3), f = vnoise(X * 0.9, Z * 0.9); mixc(c, '#5f9474', '#8fb37a', n * 0.8 + f * 0.25); if (m > 0.6) c.lerp(color('#b9b06e'), (m - 0.6) * 1.6); if (nearLane(X, Z, 1.5)) c.lerp(color('#a68a78'), 0.72); }, (x, z) => { const X = x + 15, Z = z + 15, d = Math.max(Math.abs(x) - 17, Math.abs(z) - 18, 0); return nearLane(X, Z, 3) ? -0.03 : -0.03 + Math.min(1, d / 9) * (vnoise(X * 0.13 + 5, Z * 0.13) * 2.4 - 0.5); });
    out.position.set(15, 0, 15); g.add(out);
    const inn = ground(26, 26, 78, 78, (x, z, c) => { const X = x + 15, Z = z + 15, n = vnoise(X * 1.1, Z * 1.1), p = vnoise(X * 0.28 + 9, Z * 0.28), e = Math.max(Math.abs(x), Math.abs(z)) / 13; mixc(c, '#b39c84', '#9b8576', n); if (p > 0.55) c.lerp(color('#7fa470'), Math.min(0.85, (p - 0.55) * 4)); c.multiplyScalar(1 - 0.22 * e * e * e); });
    inn.position.set(15, 0, 15); g.add(inn);
    // Torstraße aus Platten
    const K = PW.Mesh.make(); for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) { const h = hash2(i, j); K.box(14.0 + j * 0.54 + (i % 2) * 0.14 + 0.1, -0.03, 15.2 + i * 0.49, 0.5, 0.07 + h * 0.02, 0.45, h < 0.33 ? '#b8a99f' : h < 0.66 ? '#a69790' : '#968985', 0, (h - 0.5) * 0.1); }
    [[13.5, 18], [16.6, 20.5], [13.5, 23], [16.6, 25.6]].forEach(p => K.lamp(p[0], p[1], 1.25));
    const st = new T.Mesh(K.done(), MAT.v); st.receiveShadow = true; g.add(st); g.add(new T.Mesh(K.doneGlow(), MAT.glow));
    city.lamps = []; [[13.5, 18], [16.6, 20.5], [13.5, 23], [16.6, 25.6]].forEach(p => halo(g, p[0], 1.35, p[1], 2.2)); [[13.1, 28], [16.9, 28], [2, 2], [28, 2], [2, 28], [28, 28]].forEach(p => halo(g, p[0], 2.9, p[1], 4));
    // Wald, Felsen, Ruinen, Gras
    const kinds = [M.pine(0), M.pine(1), M.oak(0), M.oak(1), M.rock(0), M.rock(1), M.dead(0), M.ruin(0)].map(m => minst(m, 260, g, tier > 1)), gr = minst(M.grass(), 420, g);
    const hgt = (x, z) => { const d = Math.max(Math.abs(x - 15) - 17, Math.abs(z - 15) - 18, 0); return -0.05 + Math.min(1, d / 9) * (vnoise(x * 0.13 + 5, z * 0.13) * 2.4 - 0.5); };
    for (let k = 0; k < (R.low ? 260 : 620); k++) { const x = -32 + rnd() * 94, z = -32 + rnd() * 94, q = rnd(), s = 0.75 + rnd() * 0.7; if (x > -0.5 && x < 30.5 && z > -0.5 && z < 31.5 || nearLane(x, z, 2.4)) continue; const cl = vnoise(x * 0.12, z * 0.12); const i = cl > 0.38 ? (q < 0.4 ? 0 : q < 0.7 ? 1 : q < 0.93 ? 2 : 4) : q < 0.3 ? 2 : q < 0.45 ? 3 : q < 0.7 ? 4 : q < 0.85 ? 5 : q < 0.95 ? 6 : 7; kinds[i].put(mx(x, hgt(x, z), z, rnd() * 6, s * (i < 2 ? 1.25 : 1))); }
    for (let k = 0; k < 420; k++) { const x = -12 + rnd() * 54, z = -10 + rnd() * 54; if (nearLane(x, z, 1.4) || (x > 1 && x < 29 && z > 1 && z < 29)) continue; gr.put(mx(x, hgt(x, z), z, rnd() * 6, 1 + rnd())); }
    kinds.forEach(k => k.flush()); gr.flush();
    // Das Grau: Nebelwolken als Ring um die Zuflucht
    city.fog = inst(cloudGeo(), 66, MAT.fog); g.add(city.fog); city.clouds = []; for (let k = 0; k < 66; k++) { const a = k / 66 * 6.283 * 3 + rnd() * 0.2, r = 34 + (k % 3) * 9 + rnd() * 5; city.clouds.push([15 + Math.cos(a) * r, 0.4 + rnd() * 1.4, 15 + Math.sin(a) * r, 3.2 + rnd() * 3.2, rnd() * 6]); }
    city.wall = null; city.wallLv = -1;
    const dK = PW.Mesh.make(); dK.box(0, 0, 0, 1.3, 1.65, 0.16, '#7a5148'); [0.3, 1.2].forEach(y => dK.box(0, y, 0.09, 1.3, 0.14, 0.05, '#4c5763')); [-0.4, 0, 0.4].forEach(x => dK.box(x, 0, 0.09, 0.05, 1.62, 0.03, '#5f4348')); dK.ball(0.45, 0.85, 0.14, 0.08, '#e8b45c');
    const dg = dK.done(); city.doorL = new T.Mesh(dg, MAT.v); city.doorR = new T.Mesh(dg, MAT.v); g.add(city.doorL, city.doorR);
    // Figuren
    city.crowd = Fig().crowd(g, MAT.fig, 48, tier > 1); city.sh = blobs(g, 420); city.walkers = []; city.rats = [];
    city.en = {}; ['ratte', 'kraehe', 'bestie'].forEach(k => { city.en[k] = minst(M.foe(k), 260, g); });
    city.boss = {}; Object.keys(PW.BOSSES).forEach(k => { const o = obj(M.foe(k)); o.visible = false; g.add(o); city.boss[k] = o; });
    city.mount = minst(M.mount(), 24, g);
    city.proj = inst(new T.BoxGeometry(0.07, 0.07, 0.6), 300, new T.MeshBasicMaterial({ color: 0xffffff }), true); g.add(city.proj);
    city.lanes = PW.Waves.LANES.map(l => { const P = PW.Mesh.make(); for (let k = 0; k < l.pts.length - 1; k++) { const a = l.pts[k], b = l.pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 1.1); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; P.box(a[0] + (b[0] - a[0]) * t, 0.05, a[1] + (b[1] - a[1]) * t, 0.4, 0.03, 0.5, '#ff7a5c', 1, Math.atan2(b[0] - a[0], b[1] - a[1])); } } const m = new T.Mesh(P.doneGlow(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false })); m.visible = false; g.add(m); return m; });
    // Bauraster, Auswahlring, Geistbild
    city.grid = new T.GridHelper(24, 24, 0xffffff, 0xffffff); city.grid.position.set(15, 0.06, 15); city.grid.material.transparent = true; city.grid.material.opacity = 0.22; city.grid.visible = false; g.add(city.grid);
    const sk = PW.Mesh.make(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { sk.box(a * 0.42, 0.04, b * 0.5, 0.18, 0.05, 0.04, '#ffe08a', 1); sk.box(a * 0.5, 0.04, b * 0.42, 0.04, 0.05, 0.18, '#ffe08a', 1); });
    city.sel = new T.Mesh(sk.doneGlow(), MAT.glow2); city.sel.visible = false; g.add(city.sel);
    city.range = new T.Mesh(new T.RingGeometry(0.975, 1, 64), new T.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); city.range.rotation.x = -Math.PI / 2; city.range.visible = false; g.add(city.range);
    city.ghostBox = new T.Mesh(new T.BoxGeometry(1, 1, 1), MAT.ok); city.ghostBox.visible = false; g.add(city.ghostBox); city.ghost = new T.Mesh(dg, MAT.ghost); city.ghost.visible = false; g.add(city.ghost);
    city.roads = inst(M.bld('weg', 1).g, 300); city.roads.receiveShadow = true; g.add(city.roads); city.land = new Map(); city.built = true;
  }
  // Gras, Blumen, Fässer, Kisten und Steine auf freien Feldern
  function clutter(S) {
    const occ = new Set(); S.city.b.forEach(b => { for (let x = b.x; x < b.x + (b.w || 0); x++) for (let y = b.y; y < b.y + (b.h || 0); y++) occ.add(x + ',' + y); }); if (S.land) Object.values(S.land).forEach(L => { if (!L.open) for (let x = L.x; x < L.x + L.w; x++) for (let y = L.y; y < L.y + L.h; y++) occ.add(x + ',' + y); });
    drop(city.clut); city.clut = kit(K => {
      for (let x = 3; x <= 26; x++) for (let y = 3; y <= 26; y++) {
        if (occ.has(x + ',' + y) || (x >= 13 && x <= 16 && y >= 15)) continue; const h = hash2(x * 3.1, y * 1.7), k = hash2(x + 0.5, y + 9.5), cx = x + 0.25 + hash2(x, y + 3) * 0.5, cz = y + 0.25 + hash2(x + 7, y) * 0.5, green = vnoise(x * 0.28 + 9, y * 0.28) > 0.52;
        if (green ? h < 0.75 : h < 0.3) for (let j = 0; j < (green ? 4 : 2); j++) { const a = cx + (hash2(x, j + y * 3) - 0.5) * 0.9, b = cz + (hash2(j + x * 2, y) - 0.5) * 0.9; [0, 1, 2].forEach(i => K.cone(a + (i - 1) * 0.05, 0, b + (i % 2) * 0.05, 0.03, 0.14 + 0.07 * hash2(i, j + x), 3, (i + j) % 2 ? '#7fae7c' : '#9bbf80')); if (green && hash2(a, b) < 0.3) K.ball(a + 0.08, 0.15, b, 0.045, ['#fff0c8', '#f0a0a8', '#f0cf6a', '#b8a0dc'][(x + j) % 4]); }
        else if (h > 0.93) { if (k < 0.3) { K.cyl(cx, 0, cz, 0.15, 0.38, 9, '#8a6152', 0, 0, 0, 0.88); K.cyl(cx, 0.1, cz, 0.155, 0.04, 9, '#4c5763'); K.cyl(cx + 0.3, 0, cz + 0.1, 0.13, 0.32, 9, '#7b5548', 0, 0, 0, 0.88); } else if (k < 0.6) { K.box(cx, 0, cz, 0.34, 0.3, 0.34, '#9a7058', 0, k * 9); K.box(cx + 0.04, 0.3, cz, 0.25, 0.22, 0.25, '#b08468', 0, k * 7); } else if (k < 0.8) { K.blob(cx, 0.08, cz, 0.2, '#a29ca2', 0.7, 1); K.blob(cx + 0.2, 0.05, cz + 0.1, 0.12, '#8b8590', 0.7, 2); } else { K.ball(cx, 0.13, cz, 0.17, '#dcc8a0', 0.9); K.ball(cx + 0.22, 0.11, cz + 0.06, 0.15, '#cdb890', 0.9); } }
        else if (h > 0.8) K.box(cx, -0.02, cz, 0.3 + k * 0.2, 0.05, 0.26, '#b0a094', 0, k * 6);
      }
    }); city.clut.children[0].castShadow = false; groups.city.add(city.clut);
  }
  function halo(g, x, y, z, s) { const h = new T.Sprite(MAT.halo); h.position.set(x, y, z); h.scale.set(s, s, 1); g.add(h); const p = new T.Mesh(R._pg || (R._pg = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), MAT.pool); p.position.set(x, 0.08, z); p.scale.set(s * 1.7, 1, s * 1.7); p.renderOrder = 2; g.add(p); return [h, p]; }
  function cloudGeo() { return R._cloud || (R._cloud = (K => { [[0, 0, 0, 0.8, '#b3c3cd'], [0.72, -0.1, 0.18, 0.56, '#a4b5c4'], [-0.68, -0.08, -0.1, 0.6, '#bccad2'], [0.15, 0.26, -0.3, 0.52, '#c9d5da'], [-0.25, 0.12, 0.48, 0.46, '#aebfcb'], [0.45, 0.1, -0.5, 0.42, '#c3d0d6']].forEach(b => K.ball(b[0], b[1], b[2], b[3], b[4], 0.62)); const g = K.done(), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const k = 0.85 + 0.3 * Math.min(1, Math.max(0, p.getY(i) + 0.3)); c.setXYZ(i, Math.min(1, c.getX(i) * k * 1.4), Math.min(1, c.getY(i) * k * 1.4), Math.min(1, c.getZ(i) * k * 1.4)); } return g; })(PW.Mesh.make())); }
  function makeBld(b) {
    const g = obj(MD().bld(b.t, Math.max(1, Math.min(10, b.lv)))); if (b.rot) { g.children.forEach(c => { c.rotation.y = Math.PI / 2; }); }
    const bb = g.userData.body.geometry; if (!bb.boundingBox) bb.computeBoundingBox(); g.userData.h = bb.boundingBox.max.y;
    if (b.st === 'bau' || b.st === 'upg') {
      const w = b.w * 0.94, d = b.h * 0.94, h = b.st === 'upg' ? Math.min(2.4, g.userData.h * 0.8) : 1.3; if (g.userData.lit) g.userData.lit.visible = b.st !== 'bau';
      const s = kit(K => { const n = Math.max(1, Math.round(w / 1)), m = Math.max(1, Math.round(d / 1)); for (let i = 0; i <= n; i++) [-1, 1].forEach(k => K.box(-w / 2 + w * i / n, 0, k * d / 2, 0.07, h, 0.07, '#c39a6c')); for (let i = 1; i < m; i++) [-1, 1].forEach(k => K.box(k * w / 2, 0, -d / 2 + d * i / m, 0.07, h, 0.07, '#c39a6c')); [0.45, 0.95].forEach(f => { [-1, 1].forEach(k => { K.box(0, h * f, k * d / 2, w + 0.2, 0.06, 0.2, '#d9b483'); K.box(k * w / 2, h * f, 0, 0.2, 0.06, d + 0.2, '#d9b483'); }); }); K.box(w / 2 - 0.2, 0, d / 2 + 0.28, 0.34, 0.14, 0.22, '#d9b483'); }); g.add(s);
    }
    g.position.set(b.x + b.w / 2, 0, b.y + b.h / 2); return g;
  }
  const bkey = b => b.t + ':' + b.lv + ':' + b.x + ':' + b.y + ':' + b.rot + ':' + (b.st === 'bau' ? 'b' : b.st === 'upg' ? 'u' : '');
  function syncCity(S, ui, dt) {
    if (!city.built) buildCity(); if (city.S !== S) { city.S = S; city.meshes.forEach(e => drop(e.obj)); city.meshes.clear(); city.walkers = []; city.fresh = 2; }
    if (city.fresh > 0) city.fresh -= dt + 0.1;
    const wl = Math.max(1, PW.City.lv(S, 'mauer')); if (wl !== city.wallLv) { drop(city.wall); city.wall = obj(MD().wall(wl)); groups.city.add(city.wall); city.wallLv = wl; }
    const seen = new Set();
    for (const b of S.city.b) {
      if (!b.w) continue; if (b.t === 'weg') { put(city.roads, mx(b.x + 0.5, 0.02, b.y + 0.5)); continue; }
      seen.add(b.id); const key = bkey(b); let e = city.meshes.get(b.id);
      if (!e || e.key !== key) { const up = e && city.fresh <= 0 && b.lv > e.lv; drop(e && e.obj); e = { key, lv: b.lv, obj: makeBld(b), b, pop: city.fresh > 0 ? 0 : 1 }; e.h = e.obj.userData.h; city.meshes.set(b.id, e); groups.city.add(e.obj); if (up) { emit(b.x + b.w / 2, 0.6, b.y + b.h / 2, '#ffe08a', 26, b.w * 1.3, 2.2, 1.3); if (R.onSfx) R.onSfx('fertig'); } }
      e.b = b; const body = e.obj.userData.body;
      if (b.st === 'bau') body.scale.y = 0.12 + 0.88 * (b.tot ? 1 - b.rem / b.tot : 1); else body.scale.y = 1;
      if (e.pop > 0) { e.pop = Math.max(0, e.pop - dt * 1.8); const t = 1 - e.pop, k = 1 + Math.sin(t * 9) * 0.12 * e.pop; e.obj.scale.set(2 - k, k, 2 - k); }
      const cx = b.x + b.w / 2, cz = b.y + b.h / 2;
      if (b.st === 'bau' || b.st === 'upg') { const n = b.w > 1 ? 2 : 1; for (let i = 0; i < n; i++) { const sx = i ? b.x - 0.25 : b.x + b.w * 0.6, sz = i ? cz : b.y + b.h + 0.3; fig('arbeiter', 'work', now / 1.2 + i * 0.4, sx, 0, sz, i ? Math.PI / 2 : Math.PI, 0.82); } if (Math.random() < dt * 3) emit(cx, 0.3, b.y + b.h, '#d8c8b0', 1, b.w, 0.6, 0.8); }
      if (b.lv > 0 && Math.random() < dt * 2) {
        const hp = b.hp / PW.City.maxHp(b);
        if (hp < 0.5) emit(cx, 1, cz, hp < 0.25 ? '#ff7a2a' : '#6a6a78', 2, 0.6, 1.2, 2);
        else if ((b.t === 'schmiede' || b.t === 'apotheke' || b.t === 'haus') && Math.random() < 0.55) emit(cx + (b.t === 'schmiede' ? 0.62 : 0.3), e.h, cz - 0.3, b.t === 'apotheke' ? '#cfa8e0' : '#dfe4e4', 1, 0.12, 0.7, 2.4);
        else if (b.t === 'turm_feuer') emit(cx, e.h - 0.2, cz, '#ffae5a', 2, 0.3, 1.5, 0.8);
        else if (b.t === 'turm_rauch') emit(cx, e.h - 0.1, cz, '#a8f0c8', 1, 0.5, 0.6, 2.5);
      }
    }
    for (const [id, e] of city.meshes) if (!seen.has(id)) { drop(e.obj); city.meshes.delete(id); }
    flush(city.roads);
    city._ck = (city._ck || 0) - dt; if (city._ck <= 0) { city._ck = 0.7; const k = S.city.b.map(b => b.x + ',' + b.y + ',' + b.w).join('|') + (S.land ? Object.keys(S.land).map(k => S.land[k].open ? 1 : 0).join('') : ''); if (k !== city.ckey) { city.ckey = k; clutter(S); } }
    // Überwucherte Viertel
    if (S.land) for (const [k, L] of Object.entries(S.land)) { let o = city.land.get(k); if (!L.open && !o) { o = kit(K => { const r = PW.makeRng('land' + k); for (let i = 0; i < 15; i++) { const x = L.x + 0.5 + r() * (L.w - 1), z = L.y + 0.5 + r() * (L.h - 1), q = r(); if (q < 0.4) K.tree(x, z, 1.0 + r() * 0.5, ['#6d8f86', '#7f9a86', '#5f8280'][i % 3], i); else if (q < 0.65) K.blob(x, 0.1, z, 0.4 + r() * 0.3, '#7f7a88', 0.7, i); else if (q < 0.8) K.box(x, 0, z, 0.9, 0.5 + r() * 0.7, 0.2, '#968e98', 0, r() * 3); else K.blob(x, 0.15, z, 0.5, '#6d8f7a', 0.6, i); } }); groups.city.add(o); city.land.set(k, o); } else if (L.open && o) { drop(o); city.land.delete(k); emit(L.x + L.w / 2, 0.5, L.y + L.h / 2, '#ffe08a', 40, 6, 2, 1.6); } }
    else if (city.land.size) { city.land.forEach(drop); city.land.clear(); }
    // Tor
    const gm = PW.City.gateMax(S), gf = gm ? S.city.gate / gm : 0, open = S.waves.active ? 0 : 1.15; city.go = city.go == null ? open : city.go + (open - city.go) * Math.min(1, dt * 4); const o = city.go;
    city.doorL.visible = city.doorR.visible = gf > 0; city.doorL.rotation.y = o; city.doorR.rotation.y = Math.PI - o; city.doorR.scale.z = city.doorL.scale.z = 1; city.doorL.position.set(13.72 + 0.65 * Math.cos(o), 0, 28.05 - 0.65 * Math.sin(o)); city.doorR.position.set(16.28 - 0.65 * Math.cos(o), 0, 28.05 - 0.65 * Math.sin(o));
    const tot = PW.Econ.popTotal(S.pop), sick = tot ? (S.pop.i + S.pop.t) / tot : 0;
    if (sick > 0.06 && Math.random() < dt * sick * 14) emit(5 + Math.random() * 20, 0.4, 5 + Math.random() * 20, '#a9bfa0', 1, 2, 0.35, 3.4);
    if (R.night ? Math.random() < dt * 14 : Math.random() < dt * 2) emit(6 + Math.random() * 18, 0.6 + Math.random() * 2, 6 + Math.random() * 18, '#ffe08a', 1, 1, 0.25, 3);
    // Wolken: weichen zurück, je höher die Wachlinde
    const hq = S.city.b.find(b => b.t === 'hq'), push = hq ? hq.lv * 1.1 : 0; city.clouds.forEach((c, i) => { const dx = c[0] - 15, dz = c[2] - 15, L = Math.hypot(dx, dz); put(city.fog, mx(c[0] + dx / L * push + Math.sin(now * 0.12 + i) * 1.2, c[1], c[2] + dz / L * push + Math.cos(now * 0.1 + i) * 1.2, c[4], c[3], c[3] * 0.8)); }); flush(city.fog);
    if (hq) { lampL.position.set(hq.x + 1.5, 3.2, hq.y + 2.6); }
    syncFolk(S, dt, sick); syncRats(S, dt, sick); syncWave(S, dt); syncCityUi(S, ui); city.crowd.end(); flush(city.sh); city.mount.flush();
  }
  let curCrowd = null, curSh = null;
  function fig(look, clip, ph, x, y, z, yaw, s, noSh) { (curCrowd || city.crowd).add(look, clip, ph, mx(x, y, z, yaw, s)); if (!noSh) put(curSh || city.sh, mx(x, 0.07, z, 0, 0.95 * s)); }
  const CIV = ['buergerA', 'buergerB', 'buergerC'];
  function syncFolk(S, dt, sick) {
    const a = S.waves.active, bs = S.city.b.filter(b => b.lv > 0 && b.w > 1), want = a || !bs.length ? 0 : Math.min(tier === 0 ? 10 : tier === 1 ? 18 : 30, Math.ceil(PW.Econ.workforce(S.pop) / 3)), ws = city.walkers;
    const door = b => [b.x + b.w / 2 + (Math.random() - 0.5) * 0.8, b.y + b.h + 0.28];
    const okSpot = (x, z) => !S.city.b.some(b => b.w && b.t !== 'weg' && x > b.x - 0.05 && x < b.x + b.w + 0.05 && z > b.y - 0.05 && z < b.y + b.h + 0.05);
    while (ws.length < want) { const b = bs[Math.floor(Math.random() * bs.length)], d = door(b); ws.push({ x: d[0], z: d[1], q: [], w: Math.random() * 2, sick: Math.random() < sick, a: 0, k: CIV[ws.length % 3], i: Math.random() }); } ws.length = Math.min(ws.length, want);
    ws.forEach(w => {
      if (!w.q.length) { w.w -= dt; if (w.w <= 0) { const b = bs[Math.floor(Math.random() * bs.length)], d = door(b), mid = [w.x, d[1]]; w.q = okSpot(mid[0], mid[1]) ? [mid, d] : [[d[0], w.z], d]; w.w = 1.5 + Math.random() * 4; } }
      let clip = w.job ? 'work' : 'idle'; if (w.q.length) { const t = w.q[0], dx = t[0] - w.x, dz = t[1] - w.z, d = Math.hypot(dx, dz), sp = (w.sick ? 0.55 : 1.0) * dt; if (d < 0.12) { w.q.shift(); if (!w.q.length) { w.job = Math.random() < 0.35; w.a = Math.PI; } } else { w.x += dx / d * Math.min(sp, d); w.z += dz / d * Math.min(sp, d); const ta = Math.atan2(dx, dz); let da = ta - w.a; da = Math.atan2(Math.sin(da), Math.cos(da)); w.a += da * Math.min(1, dt * 8); clip = 'walk'; } }
      fig(w.sick ? 'krank' : w.k, clip, now * (clip === 'walk' ? (w.sick ? 0.7 : 1.15) : 0.6) + w.i, w.x, 0.03, w.z, w.a, 0.8);
    });
    const gar = PW.Waves.garrison(S), n = Math.min(tier ? 20 : 10, Math.ceil(PW.UNIT_IDS.reduce((s, k) => s + (gar[k] || 0), 0) / 3));
    for (let i = 0; i < n; i++) { const L = i % 2, r = i >> 1; fig(i % 4 > 1 ? 'u_bow' : 'u_spear', 'idle', now * 0.6 + i * 0.13, a ? 12.6 + i % 10 * 0.52 : (L ? 13.05 : 16.95), 0.03, a ? 25.6 - Math.floor(i / 10) * 0.7 : 26.4 - r * 0.75, a ? 0 : L ? Math.PI / 2 : -Math.PI / 2, 0.85); }
    PW.Heroes.list(S).filter(h => PW.Heroes.available(S, h)).slice(0, 8).forEach((h, i) => fig('h_' + h, 'idle', now * 0.55 + i * 0.21, a ? 12.6 + i * 0.68 : 13 + i * 0.62 - (i > 3 ? 2.48 : 0), 0.03, a ? 26.5 : 16.3 + (i > 3 ? 0.75 : 0), 0, 1));
    // Warteschlange vor der Heilstube
    const hs = S.city.b.find(b => b.t === 'heilstube' && b.lv > 0 && b.w), Wd = S.ward;
    if (hs && Wd && Wd.list.length && !a) { Wd.list.filter(c => c.st === 'wartet' || c.st === 'untersucht').slice(0, 5).forEach((c, i) => fig('krank', 'idle', now * 0.5 + i * 0.3, hs.x + 0.3 + i * 0.42, 0.03, hs.y + hs.h + 0.42, Math.PI, 0.78)); fig('u_medic', 'cast', (now * 0.4) % 1, hs.x + hs.w - 0.1, 0.03, hs.y + hs.h + 0.6, -Math.PI / 2, 0.88); }
  }
  function syncRats(S, dt, sick) {
    const pl = PW.clamp(sick * 2.5 + (S._regionPlague || 0) * 0.6, 0, 1), want = S.waves.active ? 0 : Math.round((R.low ? 0.5 : 1) * (1 + 18 * pl) * (R.night ? 1.4 : 1)), rs = city.rats, spot = () => Math.random() < 0.5 ? [2.8 + Math.random() * 24, Math.random() < 0.5 ? 2.8 : 27] : [Math.random() < 0.5 ? 2.8 : 27, 2.8 + Math.random() * 24];
    while (rs.length < want) { const p = spot(); rs.push({ x: p[0], z: p[1], tx: p[0], tz: p[1], w: Math.random() * 2, a: 0 }); } rs.length = Math.min(rs.length, want);
    rs.forEach(r => { if (r.w > 0) r.w -= dt; else { const dx = r.tx - r.x, dz = r.tz - r.z, d = Math.hypot(dx, dz); if (d < 0.15) { r.w = 0.3 + Math.random() * 2.5; [r.tx, r.tz] = spot(); } else { const s = Math.min(d, 2.6 * dt); r.x += dx / d * s; r.z += dz / d * s; r.a = Math.atan2(dx, dz); } } city.en.ratte.put(mx(r.x, 0.03, r.z, r.a, 0.55)); });
  }
  const lastPos = new Map(), FOEFIG = { gaenger: 'gaenger', bandit: 'raeuber' };
  const corpses = [];
  function syncWave(S, dt) {
    const a = S.waves.active; Object.keys(city.boss).forEach(k => { city.boss[k].visible = false; }); const warn = !a && S.waves.warned;
    city.lanes.forEach((m, k) => { m.visible = !!(a ? a.lanes.indexOf(k) >= 0 && a.t < 12 : warn); if (m.visible) m.material.opacity = 0.45 + 0.3 * Math.sin(now * 4); });
    if (a) {
      for (const e of a.en) {
        if (e.hp <= 0) continue; let lp = lastPos.get(e.id); if (!lp) { lp = [e.x, e.y, Math.atan2(15 - e.x, 28 - e.y), 0]; lastPos.set(e.id, lp); }
        const mv = Math.hypot(e.x - lp[0], e.y - lp[1]); if (mv > 0.02) { lp[2] = Math.atan2(e.x - lp[0], e.y - lp[1]); lp[0] = e.x; lp[1] = e.y; lp[3] = now; } const walk = now - lp[3] < 0.35, y = lp[2];
        if (e.boss) { const m = city.boss[e.type]; if (!m) continue; m.visible = true; const s = PW.BOSSES[e.type].size / 2.1; m.scale.set(s, s * (1 + Math.sin(now * 3) * 0.03), s); m.position.set(e.x, walk ? Math.abs(Math.sin(now * 4)) * 0.12 : 0, e.y); m.rotation.set(0, y, walk ? Math.sin(now * 4) * 0.05 : 0); continue; }
        const s = PW.ENEMIES[e.type].size * 1.2;
        if (FOEFIG[e.type]) fig(FOEFIG[e.type], walk ? 'walk' : 'hit', walk ? now * 1.1 + e.id * 0.17 : (now * 1.1 + e.id * 0.17) % 1, e.x, 0.02, e.y, y, 0.95);
        else { const im = city.en[e.type]; if (!im) continue; im.put(mx(e.x, e.fly ? 2.6 + Math.sin(now * 5 + e.id) * 0.3 : Math.abs(Math.sin(now * 9 + e.id)) * 0.08, e.y, y, s, e.fly ? s * (0.8 + 0.6 * Math.abs(Math.sin(now * 11 + e.id))) : s)); put(city.sh, mx(e.x, 0.07, e.y, 0, s * 0.9)); }
      }
      for (const p of a.proj) { const e = a.en.find(x => x.id === p.eid), tx = e ? e.x : p.x, tz = e ? e.y : p.y, k = p.kind, s = k === 'pfeil' ? 1 : k === 'feuer' ? 3.4 : 2; put(city.proj, mx(p.x, 1.1 + Math.min(1.7, Math.hypot(tx - p.x, tz - p.y) * 0.18), p.y, Math.atan2(tx - p.x, tz - p.y), s, s, k === 'feuer' ? 0.6 : 1), color(k === 'feuer' ? '#ffb040' : k === 'bolzen' ? '#dfe6ea' : '#ffe2a8')); if (k === 'feuer' && Math.random() < 0.5) emit(p.x, 1.5, p.y, '#ff9a4a', 1, 0.2, 0.3, 0.5); }
      a.fx.forEach(f => {
        if (f._r) return; f._r = 1;
        if (f.k === 'tod') { emit(f.x, 0.5, f.y, f.boss ? '#ffe08a' : '#a8c4d0', f.boss ? 60 : 8, f.boss ? 2 : 0.8, 1.4, 1); if (R.onSfx) R.onSfx(f.boss ? 'sieg' : 'tod'); if (f.boss) R.shake = 0.5; }
        else if (f.k === 'treffer') { emit(f.x, 0.7, f.y, f.kind === 'feuer' ? '#ff9a4a' : '#ffe9c0', f.kind === 'feuer' ? 10 : 2, 0.6, 1, 0.5); if (R.onSfx) R.onSfx(f.kind === 'feuer' ? 'feuer' : 'treffer'); }
        else if (f.k === 'tor') { emit(f.x, 1, f.y + 0.5, '#d8b898', 4, 0.8, 1, 0.6); R.shake = 0.25; if (R.onSfx) R.onSfx('tor'); }
        else if (f.k === 'hq' || f.k === 'biss') emit(f.x, 1, f.y, '#ff7a6a', 3, 0.6, 1, 0.6);
        else if (f.k === 'skill') { emit(f.x, 0.5, f.y, '#ffe08a', 46, 3.4, 2.4, 1.1); R.shake = 0.2; }
      }); a.fx.length = 0;
    } else if (lastPos.size) lastPos.clear();
    Object.keys(city.en).forEach(k => city.en[k].flush()); flush(city.proj);
  }
  function syncCityUi(S, ui) {
    city.grid.visible = !!ui.place; const b = ui.sel && PW.City.get(S, ui.sel), pu = 1 + Math.sin(now * 5) * 0.02;
    city.sel.visible = !!b; if (b && b.w) { city.sel.position.set(b.x + b.w / 2, 0.04, b.y + b.h / 2); city.sel.scale.set((b.w + 0.25) * pu, 1, (b.h + 0.25) * pu); } else if (b) { city.sel.visible = b.t === 'mauer'; city.sel.position.set(15, 0.1, 28); city.sel.scale.set(5 * pu, 1, 2 * pu); }
    const tw = b && PW.BLD[b.t].tower; city.range.visible = false; const rg = (x, z, r) => { city.range.visible = true; city.range.position.set(x, 0.09, z); city.range.scale.set(r, r, 1); }; if (tw && b.lv > 0) rg(b.x + 0.5, b.y + 0.5, PW.Waves.towerStats(S, b).range);
    const p = ui.place; city.ghost.visible = city.ghostBox.visible = !!(p && p.x != null);
    if (p && p.x != null) { const D = PW.BLD[p.type], [w, h] = PW.City.dims(p.type, p.rot), ok = PW.City.canPlace(S, p.type, p.x, p.y, p.rot, p.moveUid).ok && (p.moveUid || !PW.City.canBuild(S, p.type)); city.ghostBox.material = ok ? MAT.ok : MAT.bad; city.ghostBox.position.set(p.x + w / 2, 0.08, p.y + h / 2); city.ghostBox.scale.set(w, 0.08, h); city.ghost.geometry = MD().bld(p.type, 1).g; city.ghost.rotation.y = p.rot ? Math.PI / 2 : 0; city.ghost.position.set(p.x + w / 2, 0.06 + Math.abs(Math.sin(now * 3)) * 0.08, p.y + h / 2); if (D.tower) rg(p.x + 0.5, p.y + 0.5, PW.Waves.towerStats(S, { t: p.type, lv: 1 }).range); }
  }

  // ---------- Weltkarte ----------
  const world = { hex: null, key: '', sites: [], caps: new Map(), marches: new Map() };
  const HEXH = { ebene: 0.35, wald: 0.45, sumpf: 0.22, gebirge: 0.85, ruinen: 0.4 }, HCOL = { ebene: '#93b886', wald: '#5f9a78', sumpf: '#6f8f86', gebirge: '#a39aa6', ruinen: '#b59a88' };
  R.explored = (S, i) => PW.World.explored(S, i); R.hexTop = (S, i) => (R.explored(S, i) ? HEXH[S.world.tiles[i].b] : 0.15); R.tilePos = (S, i) => { const p = PW.World.pos(S.world, i, 1); return [p[0], p[1]]; };
  function textTex(txt, c) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const x = cv.getContext('2d'); x.font = '700 40px "Trebuchet MS",system-ui,sans-serif'; const w = Math.min(490, x.measureText(txt).width + 70); x.fillStyle = 'rgba(22,34,46,.86)'; x.beginPath(); const l = 256 - w / 2, r = 30; x.moveTo(l + r, 14); x.arcTo(l + w, 14, l + w, 82, r); x.arcTo(l + w, 82, l, 82, r); x.arcTo(l, 82, l, 14, r); x.arcTo(l, 14, l + w, 14, r); x.fill(); x.fillStyle = c || '#fff'; x.beginPath(); x.arc(l + 30, 48, 10, 0, 7); x.fill(); x.fillStyle = '#fff6e2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 266, 50, w - 60); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return t; }
  function hexGeo() { const K = PW.Mesh.make(); K.cyl(0, 0, 0, 0.99, 0.86, 6, '#ffffff', 0, 0, 0, 0.99); K.cyl(0, 0.86, 0, 0.99, 0.14, 6, '#ffffff', 0, 0, 0, 0.9); const g = K.done(), c = g.attributes.color, p = g.attributes.position, n = g.attributes.normal; g.rotateY(Math.PI / 6 * 0); for (let i = 0; i < c.count; i++) { const k = n.getY(i) > 0.9 ? 1 : p.getY(i) > 0.8 ? 0.86 : 0.55; c.setXYZ(i, k, k, k); } return g; }
  function buildWorld(S) {
    const g = groups.world, M = MD(); while (g.children.length) g.remove(g.children[0]); world.sites = []; world.caps.clear(); world.marches.clear(); const n = S.world.tiles.length;
    world.hex = new T.InstancedMesh(R._hex || (R._hex = hexGeo()), MAT.ic, n); world.hex.receiveShadow = true; const w0 = new T.Color(1, 1, 1); for (let i = 0; i < n; i++) world.hex.setColorAt(i, w0); g.add(world.hex);
    const sea = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshStandardMaterial({ color: color('#7f9aa8'), roughness: 1 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.05; g.add(sea);
    const mm = PW.World.pos(S.world, n - 1, 1); R._wb = [mm[0] + 1, mm[1] + 1];
    const sh = tier > 1; world.tree = minst(M.pine(0), n * 3, g, sh); world.oak = minst(M.oak(0), n, g, sh); world.peak = minst(M.peak(), n, g, sh); world.ruin = minst(M.ruin(0), n * 2, g, sh); world.dead = minst(M.dead(0), n, g);
    const wk = PW.Mesh.make(); wk.cyl(0, 0, 0, 0.72, 0.03, 6, '#5fc0c8'); wk.cyl(0.1, 0.02, 0.1, 0.34, 0.02, 6, '#a8e2e0'); world.water = inst(wk.done(), n); g.add(world.water);
    world.ownR = inst(new T.RingGeometry(0.8, 0.95, 6, 1, Math.PI / 2).rotateX(-Math.PI / 2), n, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, opacity: 0.85 }), true); g.add(world.ownR);
    world.fog = inst(cloudGeo(), n + 120, MAT.fogc, true); g.add(world.fog); world.fogL = [];
    S.world.sites.forEach((s, k) => { if (s.type === 'capital') return; const o = obj(M.site(s.type)); o.children.forEach(c => { if (c === o.userData.lit) c.material = MAT.glow2; }); const p = PW.World.pos(S.world, s.tile, 1); o.position.set(p[0], HEXH[S.world.tiles[s.tile].b], p[1]); const st = new T.Sprite(MAT.halo.clone()); st.material.opacity = 0.7; st.position.y = 0.9; st.scale.set(2, 2, 1); st.visible = false; o.add(st); o.userData.star = st; g.add(o); world.sites[k] = o; });
    S.world.caps.forEach(ci => { const gr = new T.Group(), p = PW.World.pos(S.world, ci, 1); const lab = new T.Sprite(new T.SpriteMaterial({ depthWrite: false, depthTest: false, toneMapped: false })); lab.position.set(0, 2.3, 0); lab.scale.set(4.2, 0.79, 1); lab.renderOrder = 9; gr.add(lab); gr.userData.lab = lab; gr.position.set(p[0], HEXH.ebene, p[1]); g.add(gr); world.caps.set(ci, gr); });
    const ring = (c, a, b) => { const m = new T.Mesh(new T.RingGeometry(a, b, 6, 1, Math.PI / 2), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; g.add(m); return m; }; world.selR = ring(0xffe08a, 0.84, 1.02); world.markR = ring(0xff8a5a, 0.66, 1.02);
    world.dots = inst(new T.CylinderGeometry(0.1, 0.1, 0.05, 8), 400, new T.MeshBasicMaterial({ color: 0xffffff }), true); g.add(world.dots);
    world.crowd = Fig().crowd(g, MAT.fig, 60, false); world.sh = blobs(g, 200); world.cart = minst(M.simple('cart', K => { K.box(0, 0.14, 0, 0.34, 0.2, 0.5, '#8a6152'); K.cyl(0, 0.3, -0.24, 0.18, 0.48, 9, '#f7ecd2', 0, Math.PI / 2); [-1, 1].forEach(s => K.cyl(s * 0.2 + (s < 0 ? 0.03 : 0), 0.1, 0, 0.12, 0.04, 9, '#5f4348', 0, 0, Math.PI / 2)); }), 40, g); world.flags = new Map(); world.built = S.world; world.key = '';
  }
  const ownerCol = (S, o) => { if (o === 'P') return '#ffc861'; const f = PW.FAC[o]; return f ? f.col : '#8a8f98'; };
  function syncTiles(S) {
    const n = S.world.tiles.length, c = new T.Color(), rnd = PW.makeRng('deko:' + S.seed); world.fogL.length = 0;
    for (let i = 0; i < n; i++) {
      const t = S.world.tiles[i], ex = PW.World.explored(S, i), p = PW.World.pos(S.world, i, 1), h = ex ? HEXH[t.b] : 0.12, r1 = rnd(), r2 = rnd(), r3 = rnd(); world.hex.setMatrixAt(i, mx(p[0], 0, p[1], 0, 1, h, 1));
      if (!ex) { c.copy(color('#8fa3b0')); world.hex.setColorAt(i, c); world.fogL.push([p[0], 0.35 + r1 * 0.25, p[1], 0.92 + r2 * 0.25, r3 * 6, 0.86 + r1 * 0.2]); continue; }
      c.copy(color(HCOL[t.b])).multiplyScalar(0.88 + r1 * 0.24); if (t.pl > 0.12) c.lerp(color('#8a7fa8'), Math.min(0.55, t.pl * 0.8)); if (t.road) c.lerp(color('#cbb394'), 0.55); if (t.own) c.lerp(color(ownerCol(S, t.own)), 0.16); world.hex.setColorAt(i, c);
      if (t.site < 0) {
        if (t.b === 'wald') for (let k = 0; k < 4; k++) { const a = r1 * 6 + k * 1.6, d = 0.3 + 0.32 * ((k * 0.37 + r2) % 1), s = 0.3 + 0.13 * ((r3 + k * 0.41) % 1); (k === 3 ? world.oak : world.tree).put(mx(p[0] + Math.cos(a) * d, h, p[1] + Math.sin(a) * d, a, s)); }
        else if (t.b === 'gebirge') world.peak.put(mx(p[0] - 0.12, h, p[1] - 0.05, r1 * 6, 0.85 + r2 * 0.35)); else if (t.b === 'ruinen') world.ruin.put(mx(p[0], h, p[1], r1 * 6, 0.45)); else if (t.b === 'sumpf' && r1 < 0.6) world.dead.put(mx(p[0] + 0.3, h, p[1] - 0.2, r2 * 6, 0.45)); else if (t.b === 'ebene' && r1 < 0.22) world.oak.put(mx(p[0] + 0.4, h, p[1] + 0.3, r2 * 6, 0.34));
      }
      if (t.riv) put(world.water, mx(p[0], h, p[1])); if (t.own) put(world.ownR, mx(p[0], h + 0.02, p[1]), color(ownerCol(S, t.own)));
    }
    for (let k = 0; k < 120; k++) { const a = k / 120 * 6.283, cx = R._wb[0] / 2, cz = R._wb[1] / 2; world.fogL.push([cx + Math.cos(a) * (cx + 4 + rnd() * 5), 0.4, cz + Math.sin(a) * (cz + 4 + rnd() * 5), 2 + rnd() * 1.6, rnd() * 6, 1]); }
    world.hex.instanceMatrix.needsUpdate = true; world.hex.instanceColor.needsUpdate = true; [world.tree, world.oak, world.peak, world.ruin, world.dead].forEach(m => m.flush()); flush(world.water); flush(world.ownR);
    S.world.sites.forEach((s, k) => { const o = world.sites[k]; if (!o) return; o.visible = PW.World.explored(S, s.tile); o.userData.star.visible = !!s.story; const done = s.cleared && s.type !== 'village' && s.type !== 'trade'; o.scale.setScalar(done ? 0.8 : 1); if (o.userData.lit) o.userData.lit.visible = !done; });
    world.caps.forEach((gr, ci) => { const t = S.world.tiles[ci]; gr.visible = PW.World.explored(S, ci); if (!gr.visible) return; const o = t.own, name = o === 'P' ? (S.cfg.playerName || 'Deine Zuflucht') : o ? (PW.FAC[o] ? PW.FAC[o].name : o) : 'Verlassene Stadt', key = name + o; if (gr.userData.key !== key) { gr.userData.lab.material.map = textTex(name, ownerCol(S, o)); gr.userData.lab.material.needsUpdate = true; drop(gr.userData.m); gr.userData.m = obj(MD().capital(o === 'P')); gr.userData.m.userData.lit.material = MAT.glow2; gr.add(gr.userData.m, kitFlag(o ? ownerCol(S, o) : '#777777')); gr.userData.key = key; } });
  }
  function kitFlag(c) { return kit(K => K.flag(-0.55, 0.45, 1.5, c)); }
  function marchPos(S, a) { const path = a.state === 'back' ? a.back : a.path; if (!path || !path.length) return null; const i0 = path[Math.min(a.seg, path.length - 1)], i1 = path[Math.min(a.seg + 1, path.length - 1)], p0 = PW.World.pos(S.world, i0, 1), p1 = PW.World.pos(S.world, i1, 1), f = a.work > 0 ? 0 : PW.clamp(a.prog, 0, 1); return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, Math.atan2(p1[0] - p0[0], p1[1] - p0[1]), i0, i1, f]; }
  R.marchPos = marchPos;
  function syncWorld(S, ui, dt) {
    if (world.built !== S.world) buildWorld(S); const key = S.fog.length + ':' + S.fog.split('1').length + ':' + R._ownKey(S); if (key !== world.key) { world.key = key; syncTiles(S); }
    world.fogL.forEach((f, i) => put(world.fog, mx(f[0] + Math.sin(now * 0.3 + i) * 0.1, f[1] + Math.sin(now * 0.5 + i * 1.3) * 0.05, f[2], f[4], f[3]), tmp.c = (tmp.c || new T.Color()).setScalar(f[5]))); flush(world.fog);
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
  const bat = { built: false, b: null }, TERR = { ebene: ['#8fae74', '#b3b577'], wald: ['#5f9070', '#7fa870'], sumpf: ['#6d8a80', '#7f957a'], gebirge: ['#9a929c', '#b0a8a4'], ruinen: ['#a89484', '#b9a48c'], asche: ['#8b8494', '#a39a9c'], frost: ['#b9cfd6', '#d8e4e4'], glut: ['#a0706a', '#c08a6c'] };
  function field(parent, terr, clear, seed) {
    const g = new T.Group(), M = MD(), rnd = PW.makeRng('feld-' + terr + (seed || '')), t = TERR[terr] || TERR.ebene; parent.add(g);
    g.add(ground(140, 110, R.low ? 50 : 90, R.low ? 40 : 70, (x, z, c) => { const n = vnoise(x * 0.2 + 50, z * 0.2 + 50), f = vnoise(x + 90, z + 90); mixc(c, t[0], t[1], n * 0.8 + f * 0.3); if (Math.abs(z) < clear[1] && vnoise(x * 0.5 + 9, z * 0.5 + 9) > 0.6) c.lerp(color('#a68a78'), 0.45); }, (x, z) => { const d = Math.max(Math.abs(x) - clear[0], Math.abs(z) - clear[1], 0); return Math.min(1, d / 12) * vnoise(x * 0.1 + 20, z * 0.1 + 20) * 4 - 0.02; }));
    const hy = (x, z) => { const d = Math.max(Math.abs(x) - clear[0], Math.abs(z) - clear[1], 0); return Math.min(1, d / 12) * vnoise(x * 0.1 + 20, z * 0.1 + 20) * 4 - 0.08; };
    const set = { ebene: [M.oak(0), M.oak(1), M.rock(0), M.pine(0)], wald: [M.pine(0), M.pine(1), M.oak(0), M.rock(1)], sumpf: [M.dead(0), M.dead(1), M.oak(0), M.rock(1)], gebirge: [M.rock(0), M.rock(1), M.pine(2), M.rock(2)], ruinen: [M.ruin(0), M.ruin(1), M.dead(0), M.oak(1)], asche: [M.dead(0), M.dead(1), M.rock(1), M.ruin(0)], frost: [M.pine(2), M.rock(2), M.pine(0), M.rock(0)], glut: [M.rock(1), M.dead(1), M.oak(2), M.ruin(1)] }[terr] || [M.oak(0), M.rock(0)];
    const im = set.map(m => minst(m, 90, g, tier > 0)), gr = minst(M.grass(), 260, g); for (let k = 0; k < (R.low ? 130 : 240); k++) { const x = -60 + rnd() * 120, z = -46 + rnd() * 84; if (Math.abs(x) < clear[0] && Math.abs(z) < clear[1] || (clear[2] && z > clear[1])) continue; im[k % im.length].put(mx(x, hy(x, z), z, rnd() * 6, 0.9 + rnd() * 0.9)); } for (let k = 0; k < 260; k++) { const x = -26 + rnd() * 52, z = -18 + rnd() * 36; gr.put(mx(x, hy(x, z), z, rnd() * 6, 0.8 + rnd() * 0.9)); }
    im.forEach(i => i.flush()); gr.flush(); return g;
  }
  function buildBattle() {
    const g = groups.battle, M = MD(); bat.crowd = Fig().crowd(g, MAT.fig, 140, tier > 1); bat.sh = blobs(g, 400); bat.m = {}; ['ratte', 'kraehe', 'bestie'].forEach(k => { bat.m[k] = minst(M.foe(k), 200, g, tier > 1); }); Object.keys(PW.BOSSES).forEach(k => { bat.m[k] = minst(M.foe(k), 4, g, true); });
    bat.ram = minst(M.ram(), 40, g, true); bat.mount = minst(M.mount(), 120, g, tier > 1); bat.wall = minst(M.simple('bwall', K => { K.box(0, 0, 0, 0.9, 1.5, 5, '#a9a3a4'); K.box(0, 0, 0, 1.15, 0.35, 5, '#77737c'); K.box(0, 1.5, 0, 1.1, 0.12, 5, '#77737c'); for (let k = 0; k < 5; k++) K.box(-0.35, 1.6, -2 + k, 0.25, 0.35, 0.5, '#a9a3a4'); }), 12, g, true); bat.tower = minst(M.bld('turm_pfeil', 5), 4, g, true);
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
        else { (key === 'ram' ? bat.ram : bat.m[q.type] || bat.m.ratte).put(mx(x, walk && !fly ? Math.abs(Math.sin(ph * 5)) * 0.08 : y, z, face + (walk ? 0 : Math.sin(ph * 3) * 0.12), s, fly ? s * (0.7 + 0.6 * Math.abs(Math.sin(ph * 7))) : s * (1 + 0.03 * Math.sin(ph * 4)))); put(bat.sh, mx(x, 0.07, z, 0, s * 1.3)); }
      }
    });
    bat.dead = bat.dead.filter(d => now - d[4] < 6 && d[0]); if (bat.dead.length > 40) bat.dead.splice(0, bat.dead.length - 40); bat.dead.forEach(d => bat.crowd.add(d[0], 'die', (now - d[4]) / 0.9, mx(d[1], Math.min(0, (4 - (now - d[4])) * 0.25) + 0.02, d[2], d[3], 1.2)));
    if (b.wallMax > 0 && b.wall > 0) { const f = Math.max(0.2, b.wall / b.wallMax); for (let k = 0; k < 9; k++) bat.wall.put(mx(11, 0, -20 + k * 5, 0, 1, f, 1)); } if (b.towers > 0) [-12, 12].forEach(z => bat.tower.put(mx(14, 0, z, 0, 1.2)));
    bat.crowd.end(); flush(bat.sh); Object.keys(bat.m).forEach(k => bat.m[k].flush()); bat.ram.flush(); bat.mount.flush(); bat.wall.flush(); bat.tower.flush(); curCrowd = curSh = null;
    b.fx.forEach(f => { const A = f.a >= 0 ? b.sq[f.a] : null, B = f.b >= 0 ? b.sq[f.b] : null; if (f.k === 'heal' && B) emit(B.x, 1.2, B.y, '#9af0c0', 2, 0.8, 0.9, 0.8); else if (f.k === 'ranged' && B && Math.random() < 0.6) emit(B.x, 1, B.y, '#ffe9c0', 2, 0.8, 0.5, 0.4); else if (f.k === 'melee' && B && Math.random() < 0.4) emit(B.x, 0.9, B.y, '#ffd0a0', 2, 0.9, 0.8, 0.35); else if (f.k === 'wall') emit(11, 1.2, A ? A.y : 0, '#d8c8c0', 2, 1, 0.8, 0.6); else if (f.k === 'tower' && B) emit(B.x, 1, B.y, '#ffc070', 3, 0.6, 0.8, 0.5); });
  }
  R.pickSquad = function (cx, cy) { const b = bat.b; if (!b) return -1; const g = R.ground(cx, cy); if (!g) return -1; let best = -1, bd = 6; b.sq.forEach((q, i) => { if (q.n > 0) { const d = Math.hypot(q.x - g.x, q.y - g.z); if (d < bd) { bd = d; best = i; } } }); return best; };

  // ---------- Siechenhaus (Innenraum) ----------
  const ward = { built: false }; const BEDS = []; for (let i = 0; i < 12; i++) BEDS.push([-3.75 + (i % 6) * 1.5, i < 6 ? -1.5 : 1.35]); R.BEDS = BEDS;
  function buildWard() {
    const g = groups.ward;
    ward.room = kit(K => {
      for (let i = 0; i < 22; i++) K.box(-5.15 + i * 0.49, -0.1, 0.3, 0.47, 0.1, 7.2, i % 3 ? '#9a7466' : '#8b685c'); K.box(0, -0.4, 0.3, 11.4, 0.32, 7.8, '#5a4650');
      K.box(0, 0, -3.4, 11.2, 2.6, 0.3, '#e6d6ba'); K.box(5.55, 0, 0.2, 0.3, 2.6, 7.2, '#dccaae'); [-5.4, -2.7, 0, 2.7, 5.4].forEach(x => K.box(x, 0, -3.22, 0.2, 2.7, 0.14, '#4b3646')); K.box(0, 2.5, -3.24, 11.2, 0.2, 0.2, '#4b3646'); K.box(0, 0, -3.22, 11, 0.3, 0.12, '#6c4d52');
      [-4.05, -1.35, 1.35, 4.05].forEach((x, i) => { K.box(x, 0.95, -3.2, 1.0, 1.25, 0.1, '#4b3646'); K.box(x, 1.02, -3.14, 0.84, 1.1, 0.06, i % 2 ? '#ffe2a0' : '#ffd48a', 1); K.box(x, 1.02, -3.1, 0.05, 1.1, 0.04, '#4b3646'); K.box(x, 1.5, -3.1, 0.84, 0.05, 0.04, '#4b3646'); });
      // Regale, Kräuter, Kessel, Laternen
      K.box(-5.2, 0, -1.9, 0.36, 1.7, 1.5, '#7b5a50'); [0.5, 0.95, 1.4].forEach((y, r) => { for (let i = 0; i < 5; i++) K.cyl(-5.0, y, -2.45 + i * 0.27, 0.075, 0.2, 7, ['#8fd8b8', '#e6a0a8', '#f0d27a', '#b59ad0', '#8fc8e0'][(i + r) % 5], (i + r) % 4 === 0); });
      for (let i = 0; i < 9; i++) { const x = -4.4 + i * 1.1; K.box(x, 2.12, -2.95, 0.02, 0.35, 0.02, '#4b3646'); K.blob(x, 2.0, -2.95, 0.15, ['#6fae78', '#8cc28a', '#b59ad0'][i % 3], 1.4, i); }
      K.cyl(4.8, 0, 0.1, 0.42, 0.18, 9, '#77737c'); K.cyl(4.8, 0.2, 0.1, 0.3, 0.42, 9, '#4c5763', 0, 0, 0, 1.2); K.cyl(4.8, 0.6, 0.1, 0.33, 0.03, 9, '#8fe0b8', 1); [0, 1, 2].forEach(i => K.cone(4.65 + i * 0.15, 0.08, 0.35, 0.08, 0.24, 5, '#ffa850', 1));
      K.box(0, 0.0, -0.05, 8.6, 0.03, 0.9, '#3f8f86'); K.box(0, 0.01, -0.05, 8.6, 0.03, 0.62, '#58a896'); K.box(-0.2, 0, 3.0, 1.2, 0.62, 0.5, '#8a6152'); K.box(-0.2, 0.62, 3.0, 1.3, 0.06, 0.6, '#a87a62'); K.cyl(0.1, 0.68, 3.0, 0.08, 0.2, 7, '#8fd8b8', 1); K.box(-0.5, 0.68, 3.0, 0.3, 0.05, 0.24, '#f7ecd2');
      K.at(-4.6, 0, 3.0, 0, 1, () => PW.Models.linde(K, 0.42, 5)); K.cyl(-4.6, -0.02, 3.0, 0.4, 0.24, 9, '#a9a3a4');
    }); g.add(ward.room); ward.wall = kit(K => K.box(-5.55, 0, 0.2, 0.3, 2.6, 7.2, '#dccaae')); g.add(ward.wall);
    ward.beds = BEDS.map(p => { const o = kit(K => { K.box(0, 0.12, 0, 0.92, 0.14, 1.75, '#7b5a50'); [-1, 1].forEach(s => { K.box(s * 0.4, 0, 0.8, 0.09, 0.4, 0.09, '#5f4348'); K.box(s * 0.4, 0, -0.8, 0.09, 0.75, 0.09, '#5f4348'); }); K.box(0, 0.3, -0.82, 0.8, 0.42, 0.07, '#8a6152'); K.box(0, 0.26, 0, 0.84, 0.15, 1.62, '#f7ecd2'); K.box(0, 0.4, -0.58, 0.6, 0.12, 0.34, '#fffaf0'); }); o.position.set(p[0], 0, p[1]); g.add(o); return o; });
    ward.blanket = {}; [['wartet', '#c9a08a'], ['untersucht', '#e2a84c'], ['behandlung', '#5fae9a'], ['gesund', '#8fd08a']].forEach(([k, c]) => { ward.blanket[k] = minst(PW.Models.simple('bl' + k, K => { K.blob(0, 0.42, 0.3, 0.44, c, 0.42, 2); K.box(0, 0.36, 0.32, 0.88, 0.14, 1.06, c); K.box(0, 0.46, -0.16, 0.88, 0.06, 0.16, '#fff4dc'); }), 12, g, true); });
    ward.crowd = Fig().crowd(g, MAT.fig, 14, tier > 0); ward.sh = blobs(g, 30); ward.ring = new T.Mesh(new T.RingGeometry(1.0, 1.1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, depthWrite: false })); g.add(ward.ring); ward.light = new T.PointLight(0xffc070, 0.9, 12, 1.4); ward.light.position.set(0, 2.4, 0.5); g.add(ward.light); ward.h = [[0, 0, 0], [2.5, 0.2, 1]]; ward.built = true;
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
    if (!stg.built) { stg.crowd = Fig().crowd(g, MAT.fig, 8, tier > 0); stg.sh = blobs(g, 40); stg.foe = {}; stg.shot = inst(new T.IcosahedronGeometry(0.13, 1), 60, new T.MeshBasicMaterial({ color: 0xffffff }), true); g.add(stg.shot); stg.lamp = kit(K => { K.cyl(0, 0, 0, 0.42, 0.25, 9, '#a9a3a4'); K.cyl(0, 0.2, 0, 0.09, 1.5, 7, '#4b3646'); K.box(0, 1.65, 0, 0.42, 0.55, 0.42, '#ffd98a', 1); K.spire(0, 2.2, 0, 0.36, 0.5, '#2e6a76', 6); [0, 1, 2, 3].forEach(i => K.at(0, 1.65, 0, i * Math.PI / 2, 1, () => K.box(0.22, 0, 0.22, 0.05, 0.56, 0.05, '#e8b45c'))); }); g.add(stg.lamp); stg.lh = halo(g, 0, 1.9, 0, 5); stg.pl = new T.PointLight(0xffb868, 1.2, 9, 1.4); g.add(stg.pl); stg.rings = inst(new T.RingGeometry(0.5, 0.6, 28).rotateX(-Math.PI / 2), 20, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), true); g.add(stg.rings); stg.built = true; }
    const key = s.terr + s.seed; if (stg.key !== key) { stg.key = key; drop(stg.field); stg.field = field(g, s.terr, [8.5, 4.2, 1], s.seed); }
    const lx = s.lampX == null ? -5.6 : s.lampX; stg.lamp.position.set(lx, 0, 0); stg.lh[0].position.set(lx, 1.95, 0); stg.lh[1].position.set(lx, 0.09, 0); stg.pl.position.set(lx + 0.6, 2, 0.8); stg.pl.intensity = 1 + 0.25 * Math.sin(now * 7) + (s.flash || 0) * 3; curCrowd = stg.crowd; curSh = stg.sh;
    s.u.forEach((u, i) => {
      const face = (u.s ? -Math.PI / 2 : Math.PI / 2) + (u.s ? 0.25 : -0.25), hit = u.hurt > 0 ? Math.sin(now * 50) * 0.04 : 0, dead = u.hp <= 0; if (dead && u.dt > 2.2) return; const sink = dead ? -Math.max(0, u.dt - 1.3) * 0.6 : 0;
      if (u.foe) { const im = stg.foe[u.foe] || (stg.foe[u.foe] = minst(M.foe(u.foe), 12, g, true)); const at = u.act === 'hit' ? Math.sin(Math.min(1, u.at) * Math.PI) * 0.5 : 0, k = u.size, y = dead ? sink : u.foe === 'kraehe' ? 0.9 + Math.sin(now * 5 + i) * 0.15 : u.act === 'walk' ? Math.abs(Math.sin(now * 9 + i)) * 0.09 : 0; im.put(mx(u.x + (u.s ? -at : at) + hit, y, u.z, face, k, dead ? k * Math.max(0.15, 1 - u.dt * 2) : u.foe === 'kraehe' ? k * (0.7 + 0.6 * Math.abs(Math.sin(now * 12 + i))) : k * (1 + 0.03 * Math.sin(now * 3 + i)))); put(stg.sh, mx(u.x, 0.07, u.z, 0, k * 1.2)); }
      else { const c = dead ? 'die' : u.act; stg.crowd.add(u.look, c, dead ? u.dt / 0.9 : c === 'idle' || c === 'walk' || c === 'run' ? now * (c === 'idle' ? 0.6 : 1.2) + i * 0.2 : Math.min(0.99, u.at), mx(u.x + hit, sink + 0.02, u.z, face, u.size)); if (!dead) { put(stg.sh, mx(u.x, 0.07, u.z, 0, u.size)); put(stg.rings, mx(u.x, 0.06, u.z, 0, u.size * (u.en >= 100 ? 1.05 + 0.08 * Math.sin(now * 8) : 0.95)), color(u.en >= 100 ? '#ffe08a' : u.s ? '#ff8a70' : '#8fe0d0')); } }
    });
    s.shots.forEach(p => { const f = p.t / p.T, x = p.x0 + (p.x1 - p.x0) * f, z = p.z0 + (p.z1 - p.z0) * f, y = 0.9 + Math.sin(f * Math.PI) * (p.arc || 0.4); put(stg.shot, mx(x, y, z, 0, p.big ? 2 : 1), color(p.col)); if (Math.random() < 0.6) emit(x, y, z, p.col, 1, 0.12, 0.1, 0.4); });
    (s.fx || []).splice(0).forEach(f => { if (f.k === 'hit') emit(f.x, 0.8, f.z, f.c || '#ffe9c0', f.n || 4, 0.7, 1, 0.45); else if (f.k === 'burst') { emit(f.x, 0.5, f.z, f.c || '#ffc060', 40, 2.6, 2.4, 0.9); R.shake = Math.max(R.shake, 0.22); } else if (f.k === 'heal') emit(f.x, 0.6, f.z, '#a8f0c0', 8, 0.8, 1.2, 0.9); else if (f.k === 'die') emit(f.x, 0.5, f.z, '#a8c4d0', 14, 0.9, 1.2, 1); if (R.onSfx && f.sfx) R.onSfx(f.sfx); });
    stg.crowd.end(); flush(stg.sh); flush(stg.shot); flush(stg.rings); Object.keys(stg.foe).forEach(k => stg.foe[k].flush()); curCrowd = curSh = null;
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
  R.portrait = (look, full) => snap('p:' + look + (full ? 'f' : ''), full ? 300 : 144, full ? 380 : 144, c => { const B = Fig().bake(look, 'idle'); if (!B) return null; const m = new T.Mesh(B[2], MAT.v); m.rotation.y = full ? 0.35 : 0.42; const s = (Fig().looks[look] || Fig().LOOKS[look] || {}).size || 1; if (full) { c.position.set(0, 0.62 * s, 3.3); c.lookAt(0, 0.52 * s, 0); } else { c.position.set(0, 0.86 * s, 1.95); c.lookAt(0, 0.8 * s, 0); } return m; });
  const boxShot = (key, md, w) => snap(key, w || 120, w || 120, c => { const g = new T.Group(); g.add(new T.Mesh(md.g, MAT.v)); if (md.glow) g.add(new T.Mesh(md.glow, MAT.glow2)); const s = md.g.boundingSphere, r = s.radius; c.position.set(s.center.x + r * 1.7, s.center.y + r * 2.1, s.center.z + r * 3.6); c.lookAt(s.center.x, s.center.y - r * 0.05, s.center.z); return g; });
  R.bldShot = (t, lv) => { lv = PW.clamp(lv || 1, 1, 10); return t === 'mauer' ? boxShot('b:mauer', MD().simple('mauerT', K => { K.box(0, 0, 0, 2.4, 1.2, 0.5, '#a9a3a4'); K.box(0, 1.2, 0, 2.5, 0.1, 0.7, '#77737c'); [-0.9, -0.3, 0.3, 0.9].forEach(x => K.box(x, 1.3, 0.2, 0.35, 0.28, 0.2, '#a9a3a4')); K.cyl(1.4, 0, 0, 0.5, 1.7, 9, '#a9a3a4'); K.spire(1.4, 1.7, 0, 0.58, 0.9, '#2e6a76'); })) : MD().has(t) ? boxShot('b:' + t + lv, MD().bld(t, lv)) : ''; };
  R.foeShot = t => FOEFIG[t] ? R.portrait(FOEFIG[t]) : MD().foe(t) ? boxShot('f:' + t, MD().foe(t)) : '';

  // ---------- Bild ----------
  let dayF = 1;
  const MOOD = { world: ['#7d9aa6', 34, 86], battle: ['#8fb0b4', 38, 92], ward: ['#2a2536', 60, 120], stage: ['#6f929c', 20, 52] };
  R.frame = function (S, ui, dt) {
    if (!R.ok) return; now += dt; R.now = now;
    if (R.mode === 'city' && PW.Welt && PW.Welt.ok) { if (!S) return; PW.Welt.frame(S, ui, dt, cam); R.night = PW.Welt.nacht; renderer.info.reset(); renderer.setRenderTarget(null); renderer.toneMappingExposure = 1.75; renderer.render(PW.Welt.scene, cam); renderer.toneMappingExposure = 1; adapt(dt); return; }
    if (S) {
      if (R.mode === 'city') syncCity(S, ui, dt); else if (R.mode === 'world') syncWorld(S, ui, dt); else if (R.mode === 'battle') syncBattle(S, ui, dt); else if (R.mode === 'ward') syncWard(S, ui, dt); else if (R.mode === 'stage') syncStage(S, ui, dt);
      const f = (S.time % PW.DAY) / PW.DAY, sh = -Math.sin(f * Math.PI * 2 - Math.PI / 2) * -1, day = R.dayForce != null ? R.dayForce : R.mode === 'city' ? PW.clamp(0.5 + sh * 0.85, 0, 1) : 1; dayF += (day - dayF) * Math.min(1, R.snap ? 1 : dt * 2);
      const d = dayF, dusk = Math.max(0, 1 - Math.abs(d - 0.45) * 2.6), bg = scene.background, md = MOOD[R.mode];
      if (R.mode === 'city') { bg.copy(color('#1b2f4a')).lerp(color('#8cb9bc'), d).lerp(color('#d89a86'), dusk * 0.4); scene.fog.near = 34; scene.fog.far = 96; hemi.color.copy(color('#4f78b8')).lerp(color('#cfe8ea'), d); hemi.groundColor.copy(color('#3a3050')).lerp(color('#a57f78'), d); hemi.intensity = 0.5 + 0.35 * d; sun.color.copy(color('#7fa8ff')).lerp(color('#ffe0b0'), d).lerp(color('#ff9a60'), dusk * 0.7); sun.intensity = 0.55 + 1.5 * d; }
      else { bg.copy(color(md[0])); scene.fog.near = md[1]; scene.fog.far = md[2]; hemi.color.copy(color('#d3eaec')); hemi.groundColor.copy(color('#a57f78')); hemi.intensity = R.mode === 'ward' ? 0.55 : 0.85; sun.color.copy(color('#ffe0b0')); sun.intensity = R.mode === 'ward' ? 1.35 : 1.95; }
      if (R.mode === 'stage' && cam.aspect < 0.8) { scene.fog.near += 8; scene.fog.far += 14; } if (R.mode === 'world' || R.mode === 'battle') { const z = rigs[R.mode].dist * FOVK; scene.fog.near += z; scene.fog.far += z; } else if (R.mode === 'city') { const z = Math.max(0, rigs.city.dist - 20) * FOVK; scene.fog.near += z; scene.fog.far += z * 1.4; }
      scene.fog.color.copy(bg); const nt = 1 - d; MAT.glow.color.setScalar(R.mode === 'city' ? 0.75 + 1.5 * nt : 1.3); MAT.halo.opacity = R.mode === 'city' ? 0.05 + 0.6 * nt : 0.5; MAT.pool.opacity = R.mode === 'city' ? 0.42 * nt : 0.3; lampL.intensity = R.mode === 'city' ? 2.4 * nt : 0; R.night = d < 0.4;
    }
    stepParticles(dt); placeCam(); pts.material.size = R.mode === 'stage' || R.mode === 'ward' ? 0.28 : 0.42;
    if (R.shake > 0) { R.shake -= dt; cam.position.x += (Math.random() - 0.5) * R.shake; cam.position.y += (Math.random() - 0.5) * R.shake; }
    renderer.info.reset(); post.on = tier > 1 || quality === 'hoch'; if (post.on) post.make();
    if (post.on && post.rt) post.draw(); else { renderer.setRenderTarget(null); renderer.render(scene, cam); } adapt(dt);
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
