/* Urwaldlager – Dschungel-Pflanzen: im Browser gezeichnete Blätter (Alpha-Karten) auf echten Stämmen – Palmen, Urwaldbäume mit
   Brettwurzeln und Lianen, Büsche, Bananenstauden, Gras – und der Waldsaum ringsum. Ersetzt die alten Klötzchen-Bäume überall. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE;
  const F = UL.Flora = { t: { value: 0 } };
  const rng = new UL.RNG(4711), rr = (a, b) => rng.range(a, b);
  const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const texOf = (c) => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; t.userData = { keep: true }; return t; };
  const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;

  // ---------- Texturen ----------
  function leaf(g, x, y, len, w, a, h, s, l) {
    g.save(); g.translate(x, y); g.rotate(a);
    const gr = g.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, hsl(h, s, l + 7)); gr.addColorStop(0.5, hsl(h, s, l)); gr.addColorStop(1, hsl(h + 6, s, l - 7));
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.4, -w, len, 0); g.quadraticCurveTo(len * 0.4, w, 0, 0); g.fill();
    g.strokeStyle = hsl(h - 8, s - 10, l + 13); g.globalAlpha = 0.5; g.lineWidth = Math.max(0.6, w * 0.08); g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.92, 0); g.stroke();
    g.restore();
  }
  const frondTex = () => texOf(canvas(512, 160, (g, w, h) => {
    g.lineCap = 'round';
    for (let i = 0; i < 62; i++) for (const s of [-1, 1]) {
      const u = i / 62, x = 14 + u * (w - 60), L = (h * 0.5) * (0.45 + 0.75 * Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI * 0.85)) + 6;
      leaf(g, x, h / 2, L * 1.12, 5.4, s * (1.02 - u * 0.45) + rr(-0.05, 0.05), rr(80, 98), rr(38, 52), rr(23, 36));
    }
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#8a8a4a'); gr.addColorStop(1, '#6f8a3a'); g.strokeStyle = gr; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 26, h / 2); g.stroke();
  }));
  const clusterTex = (hue, sat) => texOf(canvas(256, 256, (g, w) => {
    for (let i = 0; i < 230; i++) {
      const k = i / 230, a = rr(0, 6.28), d = Math.sqrt(rng.next()) * w * 0.41, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d;
      leaf(g, x, y, rr(22, 38), rr(6, 10), a + rr(-0.9, 0.9), hue + rr(-10, 12), sat + rr(-8, 8), 11 + k * 21 + rr(-3, 5));
    }
  }));
  const bananaTex = () => texOf(canvas(512, 192, (g, w, h) => {
    g.beginPath(); g.moveTo(0, h / 2 - 5); g.lineTo(36, h / 2 - 5); g.bezierCurveTo(100, -8, 380, -4, w, h / 2); g.bezierCurveTo(380, h + 4, 100, h + 8, 36, h / 2 + 5); g.lineTo(0, h / 2 + 5); g.closePath();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4f7f2a'); gr.addColorStop(0.49, '#6a9a38'); gr.addColorStop(0.51, '#345f1e'); gr.addColorStop(1, '#46752a'); g.fillStyle = gr; g.fill(); g.save(); g.clip();
    for (let i = 0; i < 46; i++) { const x = 30 + i * 11; g.strokeStyle = i % 2 ? 'rgba(30,60,14,.35)' : 'rgba(170,200,90,.22)'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 18, h / 2 + s * 40, x + 34, h / 2 + s * h * 0.55); g.stroke(); } }
    g.restore(); g.globalCompositeOperation = 'destination-out';   // eingerissene Ränder
    for (let i = 0; i < 9; i++) { const x = rr(110, 440), s = rng.next() < 0.5 ? -1 : 1; g.beginPath(); g.moveTo(x, h / 2 + s * 16); g.lineTo(x + 36, h / 2 + s * h * 0.6); g.lineTo(x + 47, h / 2 + s * h * 0.6); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#a8b860'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 14, h / 2); g.stroke();
  }));
  const grassTex = () => texOf(canvas(256, 128, (g, w, h) => {
    for (let i = 0; i < 90; i++) { const x = rr(14, w - 14), H = rr(46, 118), b = rr(-26, 26), W = rr(1.8, 3.6); const gr = g.createLinearGradient(0, h, 0, h - H); gr.addColorStop(0, hsl(88, 40, 13)); gr.addColorStop(1, hsl(rr(74, 96), rr(38, 52), rr(27, 42))); g.fillStyle = gr; g.beginPath(); g.moveTo(x - W, h); g.quadraticCurveTo(x + b * 0.3, h - H * 0.6, x + b, h - H); g.quadraticCurveTo(x + b * 0.3 + W, h - H * 0.55, x + W, h); g.fill(); }
  }));

  // Blattwerk: beidseitig gleich beleuchtet, wiegt sich im Wind
  function foliage(map, sway = 0.05) {
    const m = new T.MeshLambertMaterial({ map, alphaTest: 0.42, side: T.DoubleSide });
    m.onBeforeCompile = sh => {
      sh.uniforms.uT = F.t;
      sh.fragmentShader = sh.fragmentShader.replace(/gl_FrontFacing/g, 'true');
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float ph = 0.0;
        #ifdef USE_INSTANCING
          ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.9;
        #endif
          float k = ${sway.toFixed(3)} * position.y; transformed.x += sin(uT * 1.3 + ph + position.y * 0.6) * k; transformed.z += cos(uT * 1.1 + ph + position.x) * k * 0.7; }`);
    };
    m.customProgramCacheKey = () => 'flora' + sway;
    m.userData.depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.42 });
    m.userData.keep = true;
    return m;
  }

  // ---------- Geometrie sammeln ----------
  class Geo {
    constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
    v(p, n, u, v) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); return this.p.length / 3 - 1; }
    quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    build() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.userData.keep = true; return g; }
    // gebogener Blattstreifen (Palmwedel, Bananenblatt): Start o, Richtung yaw, Anstieg up, Länge L, Breite W, Durchhang sag
    strip(o, yaw, up, L, W, sag, n = 7, fold = 0.22) {
      const dx = Math.sin(yaw), dz = Math.cos(yaw), sx = dz, sz = -dx, N = new T.Vector3(); let prev = null;
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = L * t * Math.cos(up * (1 - t * 0.4)), y = L * (Math.sin(up) * t - sag * t * t), c = new T.Vector3(o.x + dx * x, o.y + y, o.z + dz * x);
        N.set(dx * (sag * t - 0.1), 1, dz * (sag * t - 0.1)).normalize();
        const row = [-1, 0, 1].map(s => this.v(new T.Vector3(c.x + sx * s * W / 2, c.y - Math.abs(s) * W * fold, c.z + sz * s * W / 2), N, t, (s + 1) / 2));
        if (prev) { this.quad(prev[0], row[0], row[1], prev[1]); this.quad(prev[1], row[1], row[2], prev[2]); } prev = row;
      }
    }
    // Blattkarte: Mitte c, Größe s, zufällig gedreht, Normale zeigt vom Kronenmittelpunkt weg
    card(c, s, center, flat = 0) {
      const nr = c.clone().sub(center); nr.y += s * 0.35; nr.normalize();
      const e = new T.Euler(rr(-0.7, 0.7) * (1 - flat), rr(0, 6.28), rr(0, 6.28) * (1 - flat)), X = new T.Vector3(1, 0, 0).applyEuler(e).multiplyScalar(s / 2), Y = new T.Vector3(0, 1, 0).applyEuler(e).multiplyScalar(s / 2);
      const P = (a, b) => c.clone().addScaledVector(X, a).addScaledVector(Y, b);
      this.quad(this.v(P(-1, -1), nr, 0, 0), this.v(P(1, -1), nr, 1, 0), this.v(P(1, 1), nr, 1, 1), this.v(P(-1, 1), nr, 0, 1));
    }
    // Stamm: Kurve mit Radien, fl = Brettwurzeln am Fuß
    trunk(pts, rad, seg = 9, fl = 0, vr = 4) {
      let prev = null; const n = pts.length - 1;
      pts.forEach((p, k) => {
        const row = []; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, r = rad(k / n) * (1 + fl * Math.pow(Math.max(0, 1 - k / n * 3.2), 2) * (0.35 + Math.pow(Math.abs(Math.sin(a * 2.5)), 2) * 2.2)); const nr = new T.Vector3(Math.cos(a), 0.05, Math.sin(a)); row.push(this.v(new T.Vector3(p.x + nr.x * r, p.y, p.z + nr.z * r), nr, j / seg * 2, k / n * vr)); }
        if (prev) for (let j = 0; j < seg; j++) this.quad(prev[j], row[j], row[j + 1], prev[j + 1]); prev = row;
      });
    }
  }
  const V = (x, y, z) => new T.Vector3(x, y, z);

  let mats = null;
  function M() {
    if (mats) return mats;
    const bark = UL.R.tex('bark', 1, 1); const b2 = bark.clone(); b2.wrapS = b2.wrapT = T.RepeatWrapping; b2.needsUpdate = true; b2.userData = { keep: true };
    const b3 = b2; const src = new T.TextureLoader().load('textures/bark.jpg', t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; mats.palmBark.map = t; mats.bark.map = t; mats.palmBark.needsUpdate = mats.bark.needsUpdate = true; }); void b3; void src;
    const col = c => new T.Color(c).convertSRGBToLinear();
    mats = { frond: foliage(frondTex(), 0.012), leafA: foliage(clusterTex(96, 40), 0.006), leafB: foliage(clusterTex(82, 44), 0.03), banana: foliage(bananaTex(), 0.03), grass: foliage(grassTex(), 0.12),
      palmBark: new T.MeshLambertMaterial({ color: col(0xc8b090) }), bark: new T.MeshLambertMaterial({ color: col(0xa89880) }), vine: new T.MeshLambertMaterial({ color: col(0x4a5a2a) }) };
    Object.values(mats).forEach(m => { m.userData.keep = true; });
    return mats;
  }
  const grp = (...ms) => { const g = new T.Group(); ms.forEach(([geo, m]) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; if (m.userData.depth) { o.customDepthMaterial = m.userData.depth; o.receiveShadow = false; } g.add(o); }); return g; };

  function palm(H = 8, bend = 1.2, n = 13) {
    const m = M(), t = new Geo(), f = new Geo(), pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(V(bend * u * u, H * u, bend * 0.3 * Math.sin(u * 3))); }
    t.trunk(pts, u => 0.24 - u * 0.1 + (u < 0.06 ? 0.12 : 0), 8, 0, 7); const top = pts[10];
    for (let i = 0; i < n; i++) f.strip(top, i / n * 6.28 + rr(-0.2, 0.2), i % 3 === 0 ? rr(0.9, 1.15) : rr(0.15, 0.7), rr(3.0, 3.9), rr(1.0, 1.25), rr(0.55, 0.95));
    for (let i = 0; i < 4; i++) f.strip(top, rr(0, 6.28), -0.9, rr(1.6, 2.2), 0.7, 0.25, 4);
    return grp([t.build(), m.palmBark], [f.build(), m.frond]);
  }
  function tree(H = 12, seed = 0) {
    const m = M(), t = new Geo(), f = new Geo(), l = new Geo(), pts = []; for (let k = 0; k <= 9; k++) { const u = k / 9; pts.push(V(Math.sin(u * 3 + seed) * 0.35, H * 0.72 * u, Math.cos(u * 2.4 + seed) * 0.35 - 0.35)); }
    t.trunk(pts, u => 0.48 * (1 - u * 0.55), 12, 1.0, 4); const top = pts[9], crowns = [];
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + seed, d = rr(1.6, 2.8), e = V(top.x + Math.cos(a) * d, H * rr(0.72, 0.9), top.z + Math.sin(a) * d), q = pts[6 + (i % 3)]; const bp = []; for (let k = 0; k <= 4; k++) { const u = k / 4; bp.push(V(UL.lerp(q.x, e.x, u), UL.lerp(q.y, e.y, Math.sqrt(u)), UL.lerp(q.z, e.z, u))); } t.trunk(bp, u => 0.18 * (1 - u * 0.6), 6, 0, 2); crowns.push(e); }
    crowns.push(V(top.x, H * 0.93, top.z));
    for (const c of crowns) for (let i = 0; i < 8; i++) { const a = rr(0, 6.28), b = rr(-0.5, 1), d = rr(0.4, 1.35); f.card(V(c.x + Math.cos(a) * d, c.y + b * 0.75, c.z + Math.sin(a) * d), rr(1.9, 2.8), V(top.x, H * 0.66, top.z)); }
    for (let i = 0; i < 6; i++) { const c = crowns[i % 6], a = rr(0, 6.28), x = c.x + Math.cos(a) * 0.8, z = c.z + Math.sin(a) * 0.8, L = rr(2.5, H * 0.6); const vp = []; for (let k = 0; k <= 5; k++) vp.push(V(x + Math.sin(k + i) * 0.1, c.y - k / 5 * L, z + Math.cos(k * 1.3) * 0.1)); l.trunk(vp, () => 0.028, 4, 0, 1); }
    return grp([t.build(), m.bark], [f.build(), m.leafA], [l.build(), m.vine]);
  }
  function bush(n = 11, w = 1, mat = 'leafB') { const m = M(), f = new Geo(); for (let i = 0; i < n; i++) { const a = i / n * 6.28 * 2.4, d = i / n * 0.75 * w; f.card(V(Math.cos(a) * d, rr(0.35, 0.85), Math.sin(a) * d), rr(0.85, 1.25), V(0, -0.2, 0)); } return grp([f.build(), m[mat]]); }
  function banana(n = 8) { const m = M(), t = new Geo(), f = new Geo(); t.trunk([V(0, 0, 0), V(0.03, 0.3, 0), V(0, 0.6, 0.02)], u => 0.09 - u * 0.03, 6, 0, 1); for (let i = 0; i < n; i++) f.strip(V(0, rr(0.3, 0.6), 0), i / n * 6.28 + rr(-0.25, 0.25), rr(0.75, 1.25), rr(1.3, 1.9), rr(0.42, 0.56), rr(0.45, 0.8), 6, 0.16); return grp([t.build(), m.vine], [f.build(), m.banana]); }
  function grass() { const m = M(), f = new Geo(), up = V(0, 1, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI + rr(-0.2, 0.2), x = Math.cos(a) * 0.6, z = Math.sin(a) * 0.6, ox = rr(-0.2, 0.2), oz = rr(-0.2, 0.2); f.quad(f.v(V(ox - x, 0, oz - z), up, 0, 0), f.v(V(ox + x, 0, oz + z), up, 1, 0), f.v(V(ox + x, 0.62, oz + z), up, 1, 1), f.v(V(ox - x, 0.62, oz - z), up, 0, 1)); } return grp([f.build(), m.grass]); }

  // alte Teile durch neue Pflanzen ersetzen (gleiche Namen: wirkt in allen Kulissen und Prüfungen)
  F.install = (A) => {
    const P1 = palm(8, 1.4, 13), P2 = palm(8.5, 0.5, 12), P3 = palm(6.5, 2.2, 11), T1 = tree(12, 0), T2 = tree(12, 2.1);
    A.setPart('palm2', P1); A.setPart('tree_palm', P2); A.setPart('coconut1', P3); A.setPart('coconut2', P1);
    A.setPart('ancient_tree_1', T1); A.setPart('tree_fat', T2); A.setPart('garden_tree_green', T1); A.setPart('tree_dark', T2); A.setPart('birch1', T2);
    A.setPart('bush_large', bush(13, 1.1)); A.setPart('bush', bush(8, 0.8, 'leafA')); A.setPart('plant_bush', bush(8, 0.8));
    A.setPart('garden_plant_1', banana()); A.setPart('grass_green_group', grass());
    if (A.has('ph_rock')) {   // echte Felsen; schmaler, damit Aussehen und Hindernis-Größe zusammenpassen
      const rock = (k, ky) => { const g = new T.Group(), c = A.part('ph_rock'); c.scale.set(c.scale.x * k, c.scale.y * ky, c.scale.z * k); g.add(c); return g; }, R1 = rock(0.5, 1), R2 = rock(0.42, 1.9);
      for (const n of ['rock_large', 'rock_small', 'rock_big_1', 'rock_big_2', 'rock_medium_1', 'rock_medium_2']) A.setPart(n, R1);
      A.setPart('rock_tall', R2);
    }
  };

  // ---------- Waldsaum ringsum: zwei gemalte Baumreihen, die im Dunst verschwinden ----------
  const wallC = {};
  function wallTex(kind) {
    if (wallC[kind]) return wallC[kind];
    const far = kind === 'far', W = UL.mobile ? 1024 : 2048, H = W / 4;
    const c = canvas(W, H, (g) => {
      const rows = far ? 3 : 4, wrap = (x, fn) => { fn(x); if (x < 160) fn(x + W); if (x > W - 160) fn(x - W); }, S = W / 2048;
      for (let r = 0; r < rows; r++) {
        const base = H * (far ? 0.46 : 0.34) + r * H * 0.15, li = far ? 34 - r * 4 : 25 - r * 5, sa = far ? 20 : 34, n = 46;
        for (let i = 0; i < n; i++) {
          const x = i / n * W + rr(-16, 16) * S, y = base + rr(-40, 26) * S, R = rr(44, 88) * S, h = rr(84, 112), pl = !far && r < 3 && rng.next() < 0.22;
          wrap(x, (x) => {
            g.fillStyle = hsl(28, 20, li * 0.5); g.fillRect(x - 5 * S, y, 9 * S, H - y);
            if (pl) { for (let k = 0; k < 13; k++) { const a = Math.PI + k / 12 * Math.PI, L = R * 1.35; g.strokeStyle = hsl(h, sa, li + 3 + (k % 3) * 2); g.lineWidth = 7 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.75, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.35 + 16 * S); g.stroke(); } return; }
            for (let k = 0; k < 90; k++) { const a = (k * 2.399) % 6.283, d = Math.sqrt(((k * 0.618) % 1)) * R, lx = x + Math.cos(a) * d * 1.25, ly = y + Math.sin(a) * d * 0.72; g.fillStyle = hsl(h + (k % 5) * 3, sa + (k % 4) * 3, li + (y - ly) / R * 7 + (k % 7) - 3); g.beginPath(); g.ellipse(lx, ly, (7 + k % 6) * 1.9 * S, (5 + k % 4) * 1.5 * S, a, 0, 7); g.fill(); }
          });
        }
      }
      const gr = g.createLinearGradient(0, H * 0.72, 0, H); gr.addColorStop(0, 'rgba(12,20,8,0)'); gr.addColorStop(1, far ? 'rgba(70,90,60,.9)' : 'rgba(18,28,10,.92)'); g.fillStyle = gr; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, W, H);
    });
    const t = texOf(c); t.wrapS = T.RepeatWrapping; t.repeat.x = 3; return wallC[kind] = t;
  }
  F.walls = (scene, r, oy, tint) => {
    const g = new T.Group(), base = new T.Color(tint.wall).convertSRGBToLinear(), haze = new T.Color(tint.fog).convertSRGBToLinear();
    for (const [kind, rad, h, k] of [['far', r + 52, 30, 0.42], ['near', r + 28, 19, 0.26]]) {
      const m = new T.MeshBasicMaterial({ map: wallTex(kind), alphaTest: 0.35, side: T.BackSide, fog: false });
      const hz = haze.clone(); m.color.copy(base);
      m.onBeforeCompile = sh => { sh.uniforms.hz = { value: hz }; sh.uniforms.hk = { value: k }; sh.fragmentShader = 'uniform vec3 hz; uniform float hk;\n' + sh.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(hz, 1.0)).rgb, clamp(hk + (0.5 - vUv.y) * 0.5, 0.0, 0.85));'); };
      m.customProgramCacheKey = () => 'wall';
      const o = new T.Mesh(new T.CylinderGeometry(rad, rad, h, 40, 1, true), m); o.position.y = oy + h / 2 - 2.5; o.rotation.y = rad; g.add(o);
    }
    scene.add(g); return g;
  };
})();
