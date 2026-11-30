'use strict';
/* Bunte Insel – Bachtal 🏞️ (Hauptinsel): ein Felsenhügel mit zwei Klippen-Stufen, Steintreppen nach oben und einem Wasserfall,
   der in einen kleinen Teich fällt; ein Bach schlängelt sich von dort bis zum See. Oben auf dem Hügel: Aussicht, Quelle, Blumen.
   Begehbar über W.hills (groundY/stepWall in world.js): zu hohe Kanten sind Wände, Treppenstufen (0,4 m) gehen. Im Bach kann man angeln (sammeln.js → W.stream).
   Wird nichts Freies gefunden, entsteht nichts (keine Fehler). Kein Spielstand nötig. Test: tests/bachtal.mjs */
BI.createBachtal = function (G) {
  const { scene, W, P, fx } = G, K = { update: () => { } }, TAU = Math.PI * 2, LK = W.lake;
  if (!LK || new URLSearchParams(location.search).get('bach') === '0') return K;
  const R1 = 8.5, R2 = 5.2, H1 = 1.6, H2 = 3.2, OFF2 = 2.4; /* untere Stufe, obere Stufe (nach hinten zum Wasserfall versetzt) */
  /* ---------- Platz suchen: freier Hügel + freier Bachlauf zum See ---------- */
  const clearAt = (x, z, r) => W.free(x, z, r) && !W.onRoad(x, z) && (!W.railSdf || W.railSdf(x, z) > r + 3) && Math.hypot(x, z) < 145 && W.groundY(x, z) < .1;
  function streamPath(x0, z0) { /* Bach vom Teich (x0,z0) bis an den Seerand, leicht geschwungen */
    const ex = LK.x + (x0 - LK.x) / Math.hypot(x0 - LK.x, z0 - LK.z) * (LK.r - 1.5), ez = LK.z + (z0 - LK.z) / Math.hypot(x0 - LK.x, z0 - LK.z) * (LK.r - 1.5);
    const L = Math.hypot(ex - x0, ez - z0), n = Math.max(6, Math.ceil(L / 1.5)), nx = -(ez - z0) / L, nz = (ex - x0) / L, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI * 2.2) * 2.2 * Math.sin(t * Math.PI); pts.push({ x: x0 + (ex - x0) * t + nx * w, z: z0 + (ez - z0) * t + nz * w }); }
    return pts;
  }
  let at = null;
  search: for (const d of [34, 40, 46, 52, 58]) for (let a = 0; a < TAU; a += .12) {
    const x = LK.x + Math.sin(a) * d, z = LK.z + Math.cos(a) * d; if (!clearAt(x, z, R1 + 2)) continue;
    const toL = Math.atan2(LK.x - x, LK.z - z), px = x + Math.sin(toL) * (R1 + 3.2), pz = z + Math.cos(toL) * (R1 + 3.2); if (!clearAt(px, pz, 3.4)) continue;
    const pts = streamPath(px, pz); if (!pts.every((q, i) => Math.hypot(q.x - LK.x, q.z - LK.z) < LK.r + 1 || (W.free(q.x, q.z, 1.8) && !W.onRoad(q.x, q.z) && !W.onRoad(q.x + 1.6, q.z) && !W.onRoad(q.x - 1.6, q.z) && !W.onRoad(q.x, q.z + 1.6) && !W.onRoad(q.x, q.z - 1.6)))) continue;
    at = { x, z, f: toL, pond: { x: px, z: pz }, pts }; break search;
  }
  if (!at) return K;
  K.at = at;
  /* lokale Achsen: f zeigt zum See (Wasserfall-Seite), Treppen auf der Gegenseite */
  const sf = Math.sin(at.f), cf = Math.cos(at.f), L2W = (u, w) => ({ x: at.x + sf * w + cf * u, z: at.z + cf * w - sf * u });
  const c2 = L2W(0, OFF2);
  const wob = (a, k) => 1 + Math.sin(a * 3 + k) * .05 + Math.sin(a * 5 + k * 2) * .035;
  const in1 = (x, z) => { const dx = x - at.x, dz = z - at.z, a = Math.atan2(dx, dz); return Math.hypot(dx, dz) < R1 * wob(a, 1); };
  const in2 = (x, z) => { const dx = x - c2.x, dz = z - c2.z, a = Math.atan2(dx, dz); return Math.hypot(dx, dz) < R2 * wob(a, 4); };
  /* Treppen: A vom Boden auf Stufe 1 (hinten), B von Stufe 1 auf Stufe 2 (seitlich) */
  const SA = [], SB = []; const STEP = .32, SL = .8, SL2 = .6, SW = 2.6;
  for (let i = 0; i < 4; i++) SA.push({ u: 0, w: -(R1 * .94 + (4 - i) * SL - SL / 2), y: (i + 1) * STEP, len: SL }); /* 0,32 … 1,28 → Stufe 1 (1,6) */
  { const bu = R2 * .97; for (let i = 0; i < 4; i++) SB.push({ u: -(bu + (4 - i) * SL2 - SL2 / 2), w: OFF2, y: H1 + (i + 1) * STEP, len: SL2 }); } /* 1,92 … 2,88 → Stufe 2 (3,2) */
  const toL = (x, z) => { const dx = x - at.x, dz = z - at.z; return { u: dx * cf - dz * sf, w: dx * sf + dz * cf }; };
  const stepY = (x, z) => { const q = toL(x, z); let y = null;
    for (const s of SA) if (Math.abs(q.u - s.u) < SW / 2 && Math.abs(q.w - s.w) < s.len / 2 + .02) y = s.y;
    for (const s of SB) if (Math.abs(q.w - s.w) < SW / 2 && Math.abs(q.u - s.u) < s.len / 2 + .02) y = s.y;
    return y; };
  const hill = { x: at.x, z: at.z, R: R1 + 4, rv: R1 + .2, floor: (x, z) => { if (Math.abs(x - at.x) > R1 + 4 || Math.abs(z - at.z) > R1 + 4) return null; if (in2(x, z)) return H2; const s = stepY(x, z); if (s != null && (!in1(x, z) || s > H1)) return s; if (in1(x, z)) return H1; return null; } };
  (W.hills || (W.hills = [])).push(hill); K.hill = hill;
  (W.noGrass = W.noGrass || []).push({ x: at.x, z: at.z, r: R1 + 1.2 }, { x: at.pond.x, z: at.pond.z, r: 4.2 });
  for (const q of at.pts) W.noGrass.push({ x: q.x, z: q.z, r: 2.4 });
  /* ---------- Hügel bauen ---------- */
  const b = new BI.Batch(), ROCK = [0xb8a48c, 0xa8957e, 0xc7b59c], GR = 0x7cc35e, GR2 = 0x8fd06c, STONE = 0xcfc4b0;
  function tier(cx, cz, R, y0, h, k) {
    const N = 28; for (let i = 0; i < N; i++) { const a = i / N * TAU, r = R * wob(a, k), x = cx + Math.sin(a) * r * .93, z = cz + Math.cos(a) * r * .93; b.sph(x, y0 + h * .5, z, h * .62, ROCK[i % 3], 1, 1.25, 1, 1.25); }
    b.cyl(cx, y0, cz, R * .96, R, h - .08, ROCK[1], 30); b.cyl(cx, y0 + h - .1, cz, R * .99, R * .97, .14, GR, 30); b.sph(cx, y0 + h - .1, cz, R * .9, GR2, 2, 1, .06, 1);
    for (let i = 0; i < 10; i++) { const a = i * 2.4 + k, r = R * (.97 + (i % 3) * .02), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; b.sph(x, y0 + h - .05, z, .42 + (i % 3) * .1, i % 2 ? GR : GR2, 1, 1.2, .55, 1.2); } /* Grasbüschel an der Kante */
  }
  tier(at.x, at.z, R1, 0, H1, 1); tier(c2.x, c2.z, R2, H1, H2 - H1, 4);
  for (const s of SA) { const p = L2W(s.u, s.w); b.box(p.x, 0, p.z, SW, s.y, s.len + .02, STONE, at.f); b.box(p.x, s.y - .04, p.z, SW + .1, .06, s.len + .06, 0xe2d8c4, at.f); }
  for (const s of SB) { const p = L2W(s.u, s.w); b.box(p.x, H1 - .1, p.z, s.len + .02, s.y - H1 + .1, SW, STONE, at.f); b.box(p.x, s.y - .04, p.z, s.len + .06, .06, SW + .1, 0xe2d8c4, at.f); }
  /* Quelle oben + Blumen + Bank-Stein */
  const spring = L2W(0, OFF2 + R2 * .45);
  b.cyl(spring.x, H2, spring.z, 1.35, 1.4, .1, 0xa8957e, 16);
  for (let i = 0; i < 14; i++) { const a = i * 2.1, r = 1 + (i % 4) * .8, p = { x: c2.x + Math.sin(a) * r, z: c2.z + Math.cos(a) * r }; if (Math.hypot(p.x - spring.x, p.z - spring.z) < 1.8) continue; b.cyl(p.x, H2, p.z, .02, .02, .3, 0x4c9c4a, 4); b.sph(p.x, H2 + .32, p.z, .1, [0xff6b9a, 0xffd23f, 0xffffff, 0xb36bff][i % 4], 1, 1, .6, 1); }
  { const p = L2W(-2.2, -.5); b.sph(p.x, H1 + .2, p.z, .5, STONE, 1, 1.3, .6, .8); b.sph(L2W(2.6, -2).x, H1 + .3, L2W(2.6, -2).z, .7, ROCK[2], 1, 1, .8, 1); }
  /* Teich am Fuß des Wasserfalls und Bachufer */
  b.cyl(at.pond.x, 0, at.pond.z, 3.6, 3.8, .03, 0xe3cf9a, 22);
  for (let i = 0; i < 9; i++) { const a = at.f + Math.PI + (i - 4) * .38, p = { x: at.pond.x + Math.sin(a) * 3.5, z: at.pond.z + Math.cos(a) * 3.5 }; b.sph(p.x, .05, p.z, .35 + (i % 3) * .08, ROCK[i % 3], 1, 1.2, .5, 1); }
  scene.add(b.mesh(BI.mat()));
  /* Wasser: Teich, Bach (Band), Quelle */
  const wm = new THREE.MeshLambertMaterial({ color: 0x58bfc9 }), wm2 = new THREE.MeshLambertMaterial({ color: 0x8ddad0 });
  { const d = new THREE.Mesh(new THREE.CircleGeometry(3.05, 28), wm); d.rotation.x = -Math.PI / 2; d.position.set(at.pond.x, .06, at.pond.z); scene.add(d); }
  { const d = new THREE.Mesh(new THREE.CircleGeometry(1.15, 18), wm); d.rotation.x = -Math.PI / 2; d.position.set(spring.x, H2 + .12, spring.z); scene.add(d); }
  function ribbon(pts, w, y, mat) {
    const pos = [], idx = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, ww = w * (1 + Math.sin(i * 1.7) * .12); pos.push(pts[i].x + nx * ww, y, pts[i].z + nz * ww, pts[i].x - nx * ww, y, pts[i].z - nz * ww); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); scene.add(m); return m;
  }
  const bankM = new THREE.MeshLambertMaterial({ color: 0xe3cf9a }); bankM.side = THREE.DoubleSide; wm.side = THREE.DoubleSide; wm2.side = THREE.DoubleSide;
  ribbon(at.pts, 2.3, .035, bankM); ribbon(at.pts, 1.5, .05, wm2); ribbon(at.pts, 1.15, .055, wm);
  /* Wasserfall: zwei Bahnen mit wandernden Streifen (Stufe 2 → Stufe 1 → Teich) */
  const wfTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#7fd3f2'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,' + (.35 + Math.random() * .45) + ')'; g.fillRect(Math.random() * 30, Math.random() * 64, 2 + Math.random() * 3, 8 + Math.random() * 18); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const wfM = new THREE.MeshBasicMaterial({ map: wfTex, transparent: true, opacity: .92, side: THREE.DoubleSide, depthWrite: false });
  const falls = [];
  function fall(u0, w0, y0, y1, width) { const p = L2W(u0, w0), g = new THREE.PlaneGeometry(width, y0 - y1), m = new THREE.Mesh(g, wfM); m.position.set(p.x, (y0 + y1) / 2, p.z); m.rotation.y = at.f; scene.add(m); falls.push(m); return p; }
  const top = fall(0, OFF2 + R2 * .985 + .12, H2 + .1, H1 - .02, 1.8);
  { const p = L2W(0, OFF2 + R2 + .1); const rb = new THREE.Mesh(new THREE.PlaneGeometry(1.8, R1 - OFF2 - R2 + .5), wm); rb.rotation.x = -Math.PI / 2; rb.rotation.z = at.f; const mid = L2W(0, (OFF2 + R2 + R1) / 2); rb.position.set(mid.x, H1 + .03, mid.z); scene.add(rb); }
  const low = fall(0, R1 * 1.0 + .14, H1 + .03, .04, 2.2);
  { const p = L2W(0, R1 + 1.4); const pr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, at.pond && Math.hypot(p.x - at.pond.x, p.z - at.pond.z) + 1.4 || 2), wm); pr.rotation.x = -Math.PI / 2; pr.rotation.z = at.f; const mid = L2W(0, (R1 + Math.hypot(at.pond.x - at.x, at.pond.z - at.z)) / 2); pr.position.set(mid.x, .058, mid.z); scene.add(pr); }
  /* Schaum am Fuß der Fälle */
  const foamM = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .85 }), foam = [];
  for (const [p, y, n] of [[L2W(0, R1 + .7), .06, 5], [L2W(0, OFF2 + R2 + .55), H1 + .04, 4]]) for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.28 + (i % 2) * .1, 8, 6), foamM); m.position.set(p.x + cf * (i - (n - 1) / 2) * .45, y, p.z - sf * (i - (n - 1) / 2) * .45); m.scale.y = .5; scene.add(m); foam.push({ m, ph: i * 1.3, y }); }
  if (G.textSprite) { const s = G.textSprite('🏞️ Wasserfall-Hügel', 5.6, 1.15, 60); const p = L2W(0, -R1 - 3.4); s.position.set(p.x, 2.6, p.z); scene.add(s); }
  /* Bach für Angeln (sammeln.js): nächster Punkt */
  W.stream = { pts: at.pts.concat([at.pond]), near: (x, z) => { let best = null, bd = 1e9; for (const q of W.stream.pts) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; best = q; } } return best ? { x: best.x, z: best.z, d: bd } : null; } };
  let mistT = 0; const MIST = [[L2W(0, R1 + .8), .3], [L2W(0, OFF2 + R2 + .6), H1 + .2]];
  K.update = function (dt, t) {
    if (Math.abs(P.x - at.x) > 90 || Math.abs(P.z - at.z) > 90) return;
    wfTex.offset.y = (wfTex.offset.y + dt * 1.6) % 1;
    for (const q of foam) { const s = 1 + Math.sin(t * 5 + q.ph) * .18; q.m.scale.set(s, .5 * s, s); }
    if ((mistT -= dt) <= 0) { mistT = .25; for (const [p, y] of MIST) fx.emit(p.x + (Math.random() - .5) * 1.4, y, p.z + (Math.random() - .5) * 1.4, (Math.random() - .5) * .6, .8 + Math.random() * .5, (Math.random() - .5) * .6, .9, 22, .85, .95, 1, .4, .7); }
  };
  K.dbg = { at, hill, SA, SB, L2W, H1, H2, top, low, spring };
  K.dest = () => L2W(0, -R1 - 3.2);
  return K;
};
