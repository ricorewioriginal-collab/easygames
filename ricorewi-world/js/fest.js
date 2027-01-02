/* RicoReWi World – Festplatz im Westen der Stadt (zu Fuß über die Gasse zwischen Spielhalle und Wohnhaus):
 *  - Weihnachtszeit (20. Nov. – 6. Jan.): Weihnachtsmarkt mit Holzbuden, Glühwein-Pyramide, großem Baum, Kinderkarussell,
 *    Stehtischen; Glühwein, Punsch, Crêpes, Bratwurst, gebrannte Mandeln, Lebkuchen echt in der Hand.
 *  - Frühling bis Herbst (März – Oktober): Kirmes mit Riesenrad, Kettenkarussell, Autoscooter, Losbude, Zuckerwatte & Co.
 *  - Übrige Zeit: Winter-Festplatz mit Buden und Bühne.
 *  - Immer: Open-Air-Bühne mit wechselnden Live-Acts (LED-Wand, Lichtshow, Publikum), Radio passend zum Act.
 * Fahrgeschäfte kann man mitfahren (Riesenrad, Kettenkarussell, Kinderkarussell, Autoscooter). Testen: ?saison=xmas|kirmes|winter */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E;
  const X0 = -150, Z0 = -32, X1 = -86, Z1 = 36, CX = -118, CZ = 2;
  const qs = /[?&]saison=(xmas|kirmes|winter)/.exec(location.search);
  function season(d) {
    if (qs) return qs[1];
    d = d || new Date(); const m = d.getMonth(), day = d.getDate();
    if ((m === 10 && day >= 20) || m === 11 || (m === 0 && day <= 6)) return 'xmas';
    if (m >= 2 && m <= 9) return 'kirmes';
    return 'winter';
  }
  const ACTS = [
    { name: 'The Static Kings', genre: 'Rock live', st: 'rockradio24', col: '#e0503a' },
    { name: 'MC Funkturm', genre: 'Rap live', st: 'rapradio24', col: '#ffcf3a' },
    { name: 'Neon Hearts', genre: 'Pop & Charts', st: 'chartradio24', col: '#ff4f6d' },
    { name: 'DJ Pulse', genre: 'Club-Set', st: 'clubradio24', col: '#a46cff' },
    { name: 'Glitzer & Gold', genre: 'Schlager-Party', st: 'schlagerpop24', col: '#ff6fb0' },
    { name: 'RicoReWi Allstars', genre: 'Real Rap, Real Vibes', st: 'ricorewi', col: '#ffd45a' }
  ];
  const ACT_SEC = 180;
  const actNow = () => { const k = Math.floor(Date.now() / 1000 / ACT_SEC); return { act: ACTS[k % ACTS.length], next: ACTS[(k + 1) % ACTS.length], left: ACT_SEC - Math.floor(Date.now() / 1000) % ACT_SEC }; };

  // ---------------------------------------------------------------- Bausteine
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  const glow = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i || 2.2), toneMapped: false });
  let bulbs = [], firs = [], mats = null;
  function materials(sea) {
    const stripe = (a, b, n) => E.canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); } });
    const planks = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a4e2e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.08)' : 'rgba(255,220,180,.06)'; g.fillRect(i * 32, 0, 32, h); g.fillStyle = 'rgba(30,15,5,.55)'; g.fillRect(i * 32, 0, 2, h); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(40,20,8,.18)'; g.fillRect(i * 32 + 6 + (k * 7) % 20, (k * 53 + i * 31) % h, 1.5, 30); } } });
    planks.wrapS = planks.wrapT = T.RepeatWrapping;
    const shingle = E.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#3a2a22'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.fillStyle = `rgba(${60 + (x * y) % 30},${40 + (x + y) % 20},30,1)`; g.fillRect(x * 22 + (y % 2) * 11, y * 16, 20, 14); } });
    shingle.wrapS = shingle.wrapT = T.RepeatWrapping; shingle.repeat.set(3, 2);
    return {
      wood: new T.MeshStandardMaterial({ map: planks, roughness: 0.75 }), dark: M('#4a2e1c', { roughness: 0.8 }),
      roof: sea === 'kirmes' ? new T.MeshStandardMaterial({ map: stripe('#e0203a', '#ffffff', 10), roughness: 0.6, side: T.DoubleSide }) : new T.MeshStandardMaterial({ map: shingle, roughness: 0.9, side: T.DoubleSide }),
      snow: M('#f4f8ff', { roughness: 0.95 }), metal: M('#c8ccd8', { metalness: 0.85, roughness: 0.3 }), steel: M('#2a2d38', { metalness: 0.8, roughness: 0.35 }),
      red: M('#c8102e', { roughness: 0.5 }), gold: M('#e8b84a', { metalness: 0.8, roughness: 0.3 }), green: M('#1d5a34', { roughness: 0.9 }), stripe
    };
  }
  const bulb = (x, y, z, c) => bulbs.push([x, y, z, c]);
  /** Lichterkette zwischen zwei Punkten (durchhängend) */
  function festoon(p0, p1, n, cols, sag) { for (let i = 1; i < n; i++) { const t = i / n; bulb(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t - Math.sin(t * Math.PI) * (sag || 0.8), p0[2] + (p1[2] - p0[2]) * t, cols[i % cols.length]); } }
  function flushBulbs(G) {
    const geo = new T.SphereGeometry(0.075, 8, 6), byCol = {};
    for (const b of bulbs) (byCol[b[3]] = byCol[b[3]] || []).push(b);
    const m4 = new T.Matrix4(), list = [];
    for (const c in byCol) { const arr = byCol[c], im = new T.InstancedMesh(geo, glow(c, 2.6), arr.length); arr.forEach((b, i) => { m4.makeTranslation(b[0], b[1], b[2]); im.setMatrixAt(i, m4); }); im.castShadow = false; G.add(im); list.push(im); }
    bulbs = [];
    if (firs.length) { const fg = new T.IcosahedronGeometry(0.16, 0), im = new T.InstancedMesh(fg, M('#1f5a32', { roughness: 0.95 }), firs.length); firs.forEach((f, i) => { m4.makeRotationY(i * 1.7).setPosition(f[0], f[1], f[2]); im.setMatrixAt(i, m4); }); G.add(im); firs = []; }
    return list;
  }
  function toWorld(x, z, ry, lx, lz) { const c = Math.cos(ry), s = Math.sin(ry); return [x + lx * c + lz * s, z - lx * s + lz * c]; }
  function signTex(text, sub, col, bg) {
    return E.canvasTex(512, 128, (g, w, h) => { g.fillStyle = bg || '#2a160c'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.textAlign = 'center'; g.fillStyle = col; g.font = E.font(sub ? 46 : 56, 900); g.fillText(text, w / 2, sub ? 62 : 82); if (sub) { g.fillStyle = '#fff'; g.font = E.font(24, 700); g.fillText(sub, w / 2, 102); } });
  }

  // ---------------------------------------------------------------- Holzbude (vorne = +z)
  function stall(a, G, x, z, ry, o, sea) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
    const w = 3.8, d = 2.4, h = 2.5, W = mats.wood;
    const part = (bw, bh, bd, px, py, pz, m) => { const b = E.box(bw, bh, bd, m || W); b.position.set(px, py, pz); g.add(b); return b; };
    part(w + 0.2, 0.16, d + 0.2, 0, 0.08, 0);
    part(w, h, 0.1, 0, h / 2, -d / 2); part(0.1, h, d, -w / 2, h / 2, 0); part(0.1, h, d, w / 2, h / 2, 0);
    part(w, 1.0, 0.1, 0, 0.6, d / 2);
    part(w + 0.3, 0.07, 0.6, 0, 1.12, d / 2 + 0.12, mats.dark);
    for (const sx of [-w / 2, w / 2]) part(0.14, h, 0.14, sx, h / 2, d / 2);
    part(w + 0.1, 0.55, 0.12, 0, h - 0.27, d / 2 + 0.02);
    // Schild
    const sg = new T.Mesh(new T.PlaneGeometry(w - 0.3, 0.5), new T.MeshBasicMaterial({ map: signTex(o.title, null, o.color || '#ffd45a'), toneMapped: false, color: new T.Color(1.15, 1.15, 1.15) })); sg.position.set(0, h - 0.27, d / 2 + 0.09); g.add(sg);
    // warmes Licht innen (leuchtende Rückwand) und Regal mit Waren
    const gl = new T.Mesh(new T.PlaneGeometry(w - 0.3, h - 0.7), new T.MeshBasicMaterial({ map: E.canvasTex(64, 64, (c2, cw, ch) => { const gr = c2.createRadialGradient(cw / 2, ch * 0.3, 2, cw / 2, ch * 0.4, cw * 0.7); gr.addColorStop(0, '#ffe0a8'); gr.addColorStop(1, '#6a3a1a'); c2.fillStyle = gr; c2.fillRect(0, 0, cw, ch); }), toneMapped: false })); gl.position.set(0, (h - 0.7) / 2 + 0.4, -d / 2 + 0.07); g.add(gl);
    part(w - 0.4, 0.05, 0.4, 0, 1.6, -d / 2 + 0.3, mats.dark); part(w - 0.4, 0.05, 0.4, 0, 2.05, -d / 2 + 0.3, mats.dark);
    goods(g, o.goods, w, d);
    // Satteldach mit Überstand
    const hd = d / 2 + 0.55, ang = 0.42, yr = h + hd * Math.tan(ang), L = hd / Math.cos(ang);
    for (const s of [1, -1]) { const r = E.box(w + 0.7, 0.08, L, mats.roof); r.position.set(0, (yr + h) / 2, s * hd / 2); r.rotation.x = s * ang; g.add(r);
      if (sea !== 'kirmes') { const sn = E.box(w + 0.6, 0.1, L * 0.92, mats.snow); sn.position.set(0, (yr + h) / 2 + 0.08, s * hd / 2); sn.rotation.x = s * ang; sn.castShadow = false; g.add(sn); } }
    const tri = new T.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, yr - h); tri.lineTo(-w / 2, 0);
    for (const s of [1, -1]) { const gb = new T.Mesh(new T.ShapeGeometry(tri), W); gb.position.set(0, h, s * d / 2); if (s < 0) gb.rotation.y = Math.PI; g.add(gb); }
    // Lichter an der Traufe, Tannengirlande (Winter)
    g.updateMatrixWorld(true); const v = new T.Vector3();
    const cols = sea === 'kirmes' ? ['#ff3d8b', '#ffd45a', '#22d3ee', '#6cff8a'] : ['#ffd9a0', '#ffd9a0', '#ffb347'];
    for (let i = 0; i <= 14; i++) { const t = i / 14; v.set(-w / 2 - 0.3 + t * (w + 0.6), h - 0.05 - Math.sin(t * Math.PI * 3) * 0.06, hd + 0.02); g.localToWorld(v); bulb(v.x, v.y, v.z, cols[i % cols.length]); }
    if (sea !== 'kirmes') for (let i = 0; i <= 18; i++) { const t = i / 18; v.set(-w / 2 + t * w, h - 0.58 - Math.sin(t * Math.PI * 2) * 0.12, d / 2 + 0.14); g.localToWorld(v); firs.push([v.x, v.y, v.z]); }
    // Kollision, Kaufen, Verkäufer
    const big = Math.abs(Math.sin(ry)) > 0.5; a.colliders.push(E.rect(x, z, big ? d + 0.6 : w + 0.6, big ? w + 0.6 : d + 0.6));
    const [ix, iz] = toWorld(x, z, ry, 0, d / 2 + 1.3);
    if (o.kinds) a.inter.push({ x: ix, z: iz, r: 1.9, kind: 'snackShop', title: o.title, kinds: o.kinds, label: (o.icon || '🛒') + ' ' + o.title + ' – kaufen' });
    if (o.kind) a.inter.push({ x: ix, z: iz, r: 1.9, kind: o.kind, label: o.label });
    const [vx, vz] = toWorld(x, z, ry, 0, -0.25);
    return { vendor: { x: vx, z: vz, ry } };
  }
  function goods(g, kind, w, d) {
    const add = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); };
    if (kind === 'mugs') { const mg = new T.CylinderGeometry(0.06, 0.05, 0.11, 10), mm = M('#b3122e', { roughness: 0.35 }); for (let i = 0; i < 14; i++) add(new T.Mesh(mg, mm), -1.4 + (i % 7) * 0.45, i < 7 ? 1.69 : 2.14, -d / 2 + 0.3); const pot = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.5, 16), mats.metal); add(pot, 1.1, 1.4, d / 2 - 0.35); }
    else if (kind === 'crepe') { for (const px of [-0.8, 0.6]) { const pl = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.06, 20), M('#2a2a2a', { metalness: 0.6, roughness: 0.3 })); add(pl, px, 1.19, d / 2 - 0.35); const cr = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.01, 20), M('#e6b46a')); add(cr, px, 1.23, d / 2 - 0.35); } for (let i = 0; i < 5; i++) add(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.2, 10), M(['#4a2412', '#c8102e', '#f2e6c8', '#ffb3d9', '#e8b84a'][i])), -1.2 + i * 0.5, 1.74, -d / 2 + 0.3); }
    else if (kind === 'grill') { const gr = new T.Mesh(new T.BoxGeometry(1.6, 0.1, 0.6), M('#1a1a1a', { metalness: 0.7, roughness: 0.4 })); add(gr, 0, 1.2, d / 2 - 0.4); const wg = new T.CylinderGeometry(0.03, 0.03, 0.3, 8), wm = M('#8a3a1c', { roughness: 0.45 }); for (let i = 0; i < 9; i++) { const ws = new T.Mesh(wg, wm); ws.rotation.z = Math.PI / 2; add(ws, -0.6 + (i % 5) * 0.3, 1.28, d / 2 - 0.55 + Math.floor(i / 5) * 0.3); } const emb = new T.Mesh(new T.PlaneGeometry(1.5, 0.5), glow('#ff5a1a', 1.2)); emb.rotation.x = -Math.PI / 2; add(emb, 0, 1.16, d / 2 - 0.4); }
    else if (kind === 'nuts') { const bg = new T.ConeGeometry(0.07, 0.2, 10, 1, true), bm = new T.MeshStandardMaterial({ map: mats.stripe('#c8102e', '#ffffff', 6), side: T.DoubleSide }); for (let i = 0; i < 16; i++) { const b = new T.Mesh(bg, bm); b.rotation.x = Math.PI; add(b, -1.4 + (i % 8) * 0.4, i < 8 ? 1.73 : 2.18, -d / 2 + 0.3); } const kettle = new T.Mesh(new T.SphereGeometry(0.38, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M('#b87333', { metalness: 0.9, roughness: 0.3, side: T.DoubleSide })); add(kettle, 0.9, 1.55, d / 2 - 0.4); }
    else if (kind === 'sweets') { const sh = new T.Shape(); sh.moveTo(0, -0.12); sh.bezierCurveTo(-0.16, 0, -0.12, 0.13, 0, 0.07); sh.bezierCurveTo(0.12, 0.13, 0.16, 0, 0, -0.12); const hg = new T.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), hm = M('#8a4a1e'); for (let i = 0; i < 10; i++) add(new T.Mesh(hg, hm), -1.4 + (i % 5) * 0.7, i < 5 ? 2.25 : 1.85, -d / 2 + 0.22); }
    else if (kind === 'cotton') { const fm = new T.MeshStandardMaterial({ color: '#ffb3d9', roughness: 1 }), fm2 = new T.MeshStandardMaterial({ color: '#a8d8ff', roughness: 1 }); for (let i = 0; i < 8; i++) { const f = new T.Mesh(new T.SphereGeometry(0.16, 12, 8), i % 2 ? fm2 : fm); f.scale.y = 1.3; add(f, -1.4 + i * 0.4, 2.0, -d / 2 + 0.3); } const drum = new T.Mesh(new T.CylinderGeometry(0.4, 0.3, 0.35, 18, 1, true), M('#dfe6ee', { metalness: 0.6, side: T.DoubleSide })); add(drum, 0, 1.33, d / 2 - 0.4); }
    else if (kind === 'lose') { const lm = [M('#ffd45a'), M('#ff3d8b'), M('#22d3ee')]; for (let i = 0; i < 6; i++) { const t2 = new T.Mesh(new T.SphereGeometry(0.22, 12, 10), lm[i % 3]); add(t2, -1.3 + i * 0.52, 2.25, -d / 2 + 0.3); } const bucket = new T.Mesh(new T.CylinderGeometry(0.3, 0.25, 0.4, 14, 1, true), M('#c8102e', { side: T.DoubleSide })); add(bucket, 0, 1.35, d / 2 - 0.35); }
  }

  // ---------------------------------------------------------------- großer Weihnachtsbaum
  function xmasTree(a, G, x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const nm = E.canvasTex(128, 128, (c2, w, h) => { c2.fillStyle = '#1f5a34'; c2.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c2.fillStyle = `rgba(${10 + (i % 30)},${60 + (i * 7) % 70},${30 + (i % 20)},.8)`; c2.save(); c2.translate((i * 37) % w, (i * 53) % h); c2.rotate(i); c2.fillRect(0, 0, 14, 2); c2.restore(); } });
    nm.wrapS = nm.wrapT = T.RepeatWrapping; nm.repeat.set(4, 2);
    const green = new T.MeshStandardMaterial({ map: nm, color: '#2c4a30', roughness: 0.95 });
    const trunk = new T.Mesh(new T.CylinderGeometry(0.4, 0.55, 2.2, 12), M('#4a301e')); trunk.position.y = 1.1; g.add(trunk);
    const H = 12, layers = 9;
    for (let i = 0; i < layers; i++) { const t = i / layers, r = 4.4 * (1 - t) + 0.4, y = 1.6 + t * (H - 2.2); const geo = new T.ConeGeometry(r, 2.6 - t * 0.9, 28, 3, true); const pos = geo.attributes.position; for (let k = 0; k < pos.count; k++) { const px = pos.getX(k), pz = pos.getZ(k), py = pos.getY(k); if (py < -0.5) { const f = 1 + Math.sin(k * 3.7) * 0.07; pos.setXYZ(k, px * f, py + Math.sin(k * 1.3) * 0.12, pz * f); } } geo.computeVertexNormals(); const c = new T.Mesh(geo, green); c.scale.set(.74, 1, .74); c.material.side = T.DoubleSide; c.position.y = y; c.castShadow = E.q > 0; g.add(c); }
    RW.Echtwelt.tanne(g, 4.4, H, 1.55);
    const og = new T.SphereGeometry(0.17, 12, 10), om = [M('#c8102e', { metalness: 0.6, roughness: 0.2 }), M('#e8b84a', { metalness: 0.9, roughness: 0.2 }), M('#f4f4f8', { metalness: 0.7, roughness: 0.15 })];
    for (let i = 0; i < 60; i++) { const t = (i % 30) / 30 * 0.92, r = (4.4 * (1 - t) + 0.4) * 0.9, an = i * 2.4, y = 1.2 + t * (H - 2.2); const o = new T.Mesh(og, om[i % 3]); o.position.set(Math.cos(an) * r, y - 0.35, Math.sin(an) * r); g.add(o); }
    g.updateMatrixWorld(true);
    for (let i = 0; i < 140; i++) { const t = i / 140, r = (4.4 * (1 - t) + 0.4) * 0.96, an = i * 0.75, y = 1.0 + t * (H - 2); bulb(x + Math.cos(an) * r, y, z + Math.sin(an) * r, '#ffe2a8'); }
    const star = new T.Mesh(new T.OctahedronGeometry(0.6, 0), glow('#ffd45a', 3)); star.position.y = H + 0.3; star.scale.y = 1.3; g.add(star);
    a.updates.push((dt, t) => { star.rotation.y = t * 0.8; });
    a.colliders.push(E.rect(x, z, 5.2, 5.2));
    a.inter.push({ x: x, z: z + 3.6, r: 2.2, kind: 'xtree', label: '🎄 Wunsch an den Weihnachtsbaum hängen' });
  }

  // ---------------------------------------------------------------- Glühwein-Pyramide (Ausschank rundum, Flügelrad oben)
  function pyramid(a, G, x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const W = mats.wood, oct = (r, h, m, y, open) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 8, 1, !!open), m); c.position.y = y; g.add(c); return c; };
    oct(4.2, 0.2, mats.dark, 0.1); oct(3.6, 1.1, W, 0.65); oct(3.9, 0.1, mats.dark, 1.22);   // Theke rundum
    oct(2.9, 2.2, W, 2.4); oct(3.5, 0.18, mats.dark, 3.55); oct(3.3, 0.12, mats.snow, 3.68);
    // offene Etagen mit drehenden Figuren
    const turn = new T.Group(); turn.position.y = 3.7; g.add(turn);
    for (let i = 0; i < 4; i++) { const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.9, 8), W); const an = i / 4 * Math.PI * 2 + 0.4; p.position.set(Math.cos(an) * 2.3, 0.95, Math.sin(an) * 2.3); g.add(p); p.position.y += 3.7; }
    for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2, f = new T.Group(); f.position.set(Math.cos(an) * 1.7, 0, Math.sin(an) * 1.7); const body = new T.Mesh(new T.ConeGeometry(0.32, 1.0, 12), [mats.red, mats.gold, M('#f4f4f8')][i % 3]); body.position.y = 0.5; f.add(body); const hd = new T.Mesh(new T.SphereGeometry(0.17, 12, 10), M('#f2d0b0')); hd.position.y = 1.15; f.add(hd); turn.add(f); }
    oct(2.6, 0.14, mats.dark, 5.65); oct(2.4, 0.1, mats.snow, 5.75);
    const turn2 = new T.Group(); turn2.position.y = 5.8; g.add(turn2);
    for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2, tr = new T.Mesh(new T.ConeGeometry(0.4, 1.2, 10), mats.green); tr.position.set(Math.cos(an) * 1.2, 0.6, Math.sin(an) * 1.2); turn2.add(tr); }
    oct(1.6, 0.12, mats.dark, 7.25); const pole = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 3.2, 10), W); pole.position.y = 8.6; g.add(pole);
    // Kerzen und Flügelrad
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2, cd = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.9, 10), M('#f4efe2')); cd.position.set(Math.cos(an) * 3.6, 4.1, Math.sin(an) * 3.6); g.add(cd); const fl = new T.Mesh(new T.ConeGeometry(0.07, 0.22, 8), glow('#ffb347', 3)); fl.position.set(cd.position.x, 4.66, cd.position.z); g.add(fl); }
    const prop = new T.Group(); prop.position.y = 10.2; g.add(prop);
    for (let i = 0; i < 8; i++) { const bl = E.box(2.6, 0.06, 0.55, W); bl.position.x = 1.4; bl.rotation.x = 0.35; const arm = new T.Group(); arm.rotation.y = i / 8 * Math.PI * 2; arm.add(bl); prop.add(arm); }
    const sign = E.neonSign('🍷 Glühwein-Pyramide', '#ffd45a', null, 5, 1.1); sign.position.set(0, 3.0, 2.95); g.add(sign);
    for (let i = 0; i < 48; i++) { const an = i / 48 * Math.PI * 2; bulb(x + Math.cos(an) * 3.55, 3.45, z + Math.sin(an) * 3.55, '#ffd9a0'); bulb(x + Math.cos(an) * 2.55, 5.55, z + Math.sin(an) * 2.55, '#ffd9a0'); }
    a.updates.push((dt, t) => { turn.rotation.y = t * 0.25; turn2.rotation.y = -t * 0.2; prop.rotation.y = t * 0.6; });
    a.colliders.push(E.rect(x, z, 7.6, 7.6));
    for (let i = 0; i < 4; i++) { const an = i / 4 * Math.PI * 2 + Math.PI / 4; a.inter.push({ x: x + Math.cos(an) * 4.9, z: z + Math.sin(an) * 4.9, r: 1.8, kind: 'snackShop', title: '🍷 Glühwein-Pyramide', kinds: ['gluehwein', 'punsch'], label: '🍷 Glühwein oder Punsch holen' }); }
    return g;
  }

  // ---------------------------------------------------------------- Karussell (Kinderkarussell im Winter)
  function carousel(a, G, x, z, rides) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const base = new T.Mesh(new T.CylinderGeometry(4, 4.2, 0.4, 32), M('#f4efe2')); base.position.y = 0.2; g.add(base);
    const rot = new T.Group(); g.add(rot);
    const plat = new T.Mesh(new T.CylinderGeometry(3.8, 3.8, 0.12, 32), mats.wood); plat.position.y = 0.46; rot.add(plat);
    const core = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 3.2, 16), new T.MeshStandardMaterial({ map: E.canvasTex(256, 64, (c2, w, h) => { c2.fillStyle = '#c8102e'; c2.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c2.fillStyle = '#e8b84a'; c2.beginPath(); c2.arc(i * 32 + 16, h / 2, 9, 0, 7); c2.fill(); } }), roughness: 0.5 })); core.position.y = 2.1; rot.add(core);
    const canopy = new T.Mesh(new T.ConeGeometry(4.4, 1.6, 24, 1, true), new T.MeshStandardMaterial({ map: mats.stripe('#c8102e', '#f4efe2', 24), side: T.DoubleSide, roughness: 0.6 })); canopy.position.y = 4.4; rot.add(canopy);
    for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2, sc = new T.Mesh(new T.SphereGeometry(0.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? mats.red : M('#f4efe2')); sc.rotation.x = Math.PI; sc.position.set(Math.cos(an) * 4.3, 3.62, Math.sin(an) * 4.3); rot.add(sc); }
    const top = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), mats.gold); top.position.y = 5.35; rot.add(top);
    const horses = [], hm = [M('#f4f4f8', { roughness: 0.4 }), M('#3a2a22', { roughness: 0.5 }), M('#e8b84a', { metalness: 0.5, roughness: 0.3 })];
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * Math.PI * 2, hg = new T.Group(); hg.position.set(Math.cos(an) * 2.8, 0, Math.sin(an) * 2.8); hg.rotation.y = -an; rot.add(hg);
      const pole = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 3.2, 8), mats.gold); pole.position.y = 2.1; hg.add(pole);
      const h = new T.Group(); hg.add(h); const m = hm[i % 3];
      const body = new T.Mesh(new T.CylinderGeometry(0.24, 0.26, 1.0, 12), m); body.rotation.x = Math.PI / 2; h.add(body);
      for (const e of [-0.5, 0.5]) { const cap = new T.Mesh(new T.SphereGeometry(0.25, 12, 8), m); cap.position.z = e; h.add(cap); }
      const neck = new T.Mesh(new T.CylinderGeometry(0.12, 0.17, 0.6, 10), m); neck.position.set(0, 0.32, 0.55); neck.rotation.x = 0.6; h.add(neck);
      const head = new T.Mesh(new T.BoxGeometry(0.2, 0.22, 0.45), m); head.position.set(0, 0.6, 0.8); head.rotation.x = 0.5; h.add(head);
      for (const lx of [-0.13, 0.13]) for (const lz of [-0.35, 0.35]) { const lg = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.6, 6), m); lg.position.set(lx, -0.4, lz); lg.rotation.x = lz > 0 ? -0.5 : 0.5; h.add(lg); }
      const saddle = new T.Mesh(new T.BoxGeometry(0.32, 0.06, 0.4), mats.red); saddle.position.y = 0.27; h.add(saddle);
      h.position.y = 1.4; horses.push({ h, ph: i * 0.8, hg });
    }
    g.updateMatrixWorld(true);
    for (let i = 0; i < 32; i++) { const an = i / 32 * Math.PI * 2; bulb(x + Math.cos(an) * 4.45, 3.55, z + Math.sin(an) * 4.45, ['#ffd9a0', '#ff3d8b', '#ffd45a'][i % 3]); }
    a.updates.push((dt, t) => { rot.rotation.y = t * 0.45; for (const o of horses) o.h.position.y = 1.4 + Math.sin(t * 2.2 + o.ph) * 0.22; });
    a.colliders.push(E.rect(x, z, 8, 8));
    rides.carousel = { seat: horses[0].hg, y: 1.55, label: 'Karussell' };
    a.inter.push({ x: x + 4.9, z, r: 1.8, kind: 'festRide', ride: 'carousel', label: '🎠 Karussell fahren (1 ✨)' });
  }

  // ---------------------------------------------------------------- Riesenrad
  function ferris(a, G, x, z, rides) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const R = 10, HY = 12.2, st = mats.metal;
    // A-Stützen (Rad dreht um die x-Achse, man sieht es vom Festplatz aus)
    for (const sx of [-1.6, 1.6]) for (const sz of [-5.5, 5.5]) { const p0 = new T.Vector3(sx * 1.6, 0, sz), p1 = new T.Vector3(sx, HY, 0), len = p0.distanceTo(p1); const leg = new T.Mesh(new T.CylinderGeometry(0.18, 0.26, len, 10), st); leg.position.copy(p0).add(p1).multiplyScalar(0.5); leg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(leg); }
    const axle = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 3.6, 14), st); axle.rotation.z = Math.PI / 2; axle.position.y = HY; g.add(axle);
    const wheel = new T.Group(); wheel.position.y = HY; g.add(wheel);
    for (const sx of [-1.2, 1.2]) {
      const rim = new T.Mesh(new T.TorusGeometry(R, 0.13, 8, 96), st); rim.rotation.y = Math.PI / 2; rim.position.x = sx; wheel.add(rim);
      const rim2 = new T.Mesh(new T.TorusGeometry(R * 0.82, 0.08, 6, 80), st); rim2.rotation.y = Math.PI / 2; rim2.position.x = sx; wheel.add(rim2);
      for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, sp = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, R, 6), st); sp.position.set(sx, Math.cos(an) * R / 2, Math.sin(an) * R / 2); sp.rotation.x = an; wheel.add(sp); }
    }
    // Lichter am Rand (drehen mit, zwei Farbsätze im Lauflicht)
    const lg = new T.SphereGeometry(0.11, 8, 6), la = [], lb = [];
    for (let i = 0; i < 64; i++) { const an = i / 64 * Math.PI * 2; for (const sx of [-1.25, 1.25]) (i % 2 ? la : lb).push([sx, Math.cos(an) * (R + 0.18), Math.sin(an) * (R + 0.18)]); }
    const mkI = (arr, c) => { const im = new T.InstancedMesh(lg, glow(c, 2.8), arr.length), m4 = new T.Matrix4(); arr.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); }); wheel.add(im); return im; };
    const L1 = mkI(la, '#ff3d8b'), L2 = mkI(lb, '#22d3ee');
    const gond = [], cols = ['#ff3d8b', '#22d3ee', '#ffd45a', '#6cff8a', '#a46cff', '#ff7a3a'];
    for (let i = 0; i < 16; i++) {
      const an = i / 16 * Math.PI * 2, piv = new T.Group(); piv.position.set(0, Math.cos(an) * R, Math.sin(an) * R); wheel.add(piv);
      const cab = new T.Group(); piv.add(cab);
      const hang = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.8, 6), st); hang.position.y = -0.4; cab.add(hang);
      const floor = new T.Mesh(new T.CylinderGeometry(0.95, 0.85, 0.12, 16), M(cols[i % cols.length], { roughness: 0.4, metalness: 0.2 })); floor.position.y = -2.1; cab.add(floor);
      const wall = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 0.75, 16, 1, true), M(cols[i % cols.length], { roughness: 0.4, metalness: 0.2, side: T.DoubleSide })); wall.position.y = -1.7; cab.add(wall);
      const roof = new T.Mesh(new T.ConeGeometry(1.1, 0.5, 16), M('#f4f4f8', { roughness: 0.4 })); roof.position.y = -0.7; cab.add(roof);
      for (let k = 0; k < 4; k++) { const ka = k / 4 * Math.PI * 2 + 0.4, p = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2, 6), st); p.position.set(Math.cos(ka) * 0.9, -1.35, Math.sin(ka) * 0.9); cab.add(p); }
      gond.push({ piv, cab });
    }
    // Einstiegsplattform mit Kasse
    const pf = E.box(5, 0.5, 4, mats.dark); pf.position.set(0, 0.25, 0); g.add(pf);
    const sign = E.neonSign('RIESENRAD', '#ff3d8b', null, 5, 1.2); sign.position.set(-2.6, 3.2, 0); sign.rotation.y = -Math.PI / 2; g.add(sign);
    let sp = 0.09;
    a.updates.push((dt, t) => { wheel.rotation.x += dt * sp; for (const o of gond) o.piv.rotation.x = -wheel.rotation.x; const on = Math.floor(t * 3) % 2; L1.visible = on || !Math.floor(t / 4 % 2); L2.visible = !on || !Math.floor(t / 4 % 2); });
    a.colliders.push(E.rect(x, z, 5.4, 13)); a.colliders.push(E.rect(x - 2.6, z, 0.4, 0.4));
    rides.ferris = { seat: gond[0].cab, y: -2.04, label: 'Riesenrad', lap: Math.PI * 2 / sp, wheel };
    a.inter.push({ x: x - 3.6, z, r: 2.2, kind: 'festRide', ride: 'ferris', label: '🎡 Riesenrad fahren (2 ✨)' });
  }

  // ---------------------------------------------------------------- Kettenkarussell
  function swings(a, G, x, z, rides) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const tower = new T.Mesh(new T.CylinderGeometry(0.55, 0.8, 8, 16), new T.MeshStandardMaterial({ map: mats.stripe('#22d3ee', '#f4f4f8', 8), roughness: 0.5 })); tower.position.y = 4; g.add(tower);
    const base = new T.Mesh(new T.CylinderGeometry(5.6, 5.8, 0.25, 32), M('#3a3c48', { roughness: 0.8 })); base.position.y = 0.12; g.add(base);
    const top = new T.Group(); top.position.y = 8; g.add(top);
    const can = new T.Mesh(new T.ConeGeometry(4.2, 1.6, 24, 1, true), new T.MeshStandardMaterial({ map: mats.stripe('#a46cff', '#ffd45a', 16), side: T.DoubleSide, roughness: 0.5 })); can.position.y = 0.6; top.add(can);
    const ring = new T.Mesh(new T.CylinderGeometry(4.2, 4.2, 0.4, 32, 1, true), M('#ffd45a', { metalness: 0.5, side: T.DoubleSide })); ring.position.y = -0.3; top.add(ring);
    const seats = [];
    for (let i = 0; i < 16; i++) {
      const an = i / 16 * Math.PI * 2, piv = new T.Group(); piv.position.set(Math.cos(an) * 3.9, -0.4, Math.sin(an) * 3.9); piv.rotation.y = -an; top.add(piv);
      const sw = new T.Group(); piv.add(sw);
      for (const cz of [-0.18, 0.18]) { const ch = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 4.4, 4), mats.metal); ch.position.set(0, -2.2, cz); sw.add(ch); }
      const seat = new T.Mesh(new T.BoxGeometry(0.45, 0.08, 0.5), M(['#ff3d8b', '#22d3ee', '#ffd45a'][i % 3])); seat.position.y = -4.4; sw.add(seat);
      const back = new T.Mesh(new T.BoxGeometry(0.06, 0.45, 0.5), seat.material); back.position.set(-0.2, -4.18, 0); sw.add(back);
      seats.push({ piv, sw });
    }
    for (let i = 0; i < 32; i++) { const an = i / 32 * Math.PI * 2; bulb(x + Math.cos(an) * 4.25, 7.7, z + Math.sin(an) * 4.25, ['#ffd45a', '#a46cff', '#22d3ee'][i % 3]); }
    let w = 0;
    a.updates.push((dt, t) => { const ph = t % 50, want = ph < 8 ? 0 : ph < 40 ? 1.25 : 0; w += (want - w) * Math.min(1, dt * 0.35); top.rotation.y += w * dt; const tilt = Math.min(0.95, w * w * 0.6); for (const s of seats) s.sw.rotation.z = -tilt; });
    a.colliders.push(E.rect(x, z, 1.8, 1.8));
    rides.swings = { seat: seats[0].sw, y: -4.32, local: new T.Vector3(0, 0, 0), label: 'Kettenkarussell' };
    a.inter.push({ x: x + 6.4, z, r: 2, kind: 'festRide', ride: 'swings', label: '🎢 Kettenkarussell fahren (1 ✨)' });
  }

  // ---------------------------------------------------------------- Autoscooter
  function scooter(a, G, x, z, rides) {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const w = 12, d = 9;
    const fl = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ color: '#4a4f5c', metalness: 0.85, roughness: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.32; g.add(fl);
    const edge = E.box(w + 0.6, 0.32, d + 0.6, M('#22252e')); edge.position.y = 0.15; g.add(edge);
    const roofM = M('#20232c', { metalness: 0.6, roughness: 0.4 });
    for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) { const p = E.box(0.3, 4.6, 0.3, roofM); p.position.set(sx, 2.3, sz); g.add(p); }
    const roof = E.box(w + 0.8, 0.35, d + 0.8, roofM); roof.position.y = 4.7; g.add(roof);
    const grid = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: E.canvasTex(256, 192, (c2, cw, ch) => { c2.fillStyle = '#0c0d12'; c2.fillRect(0, 0, cw, ch); c2.strokeStyle = '#6a6f80'; c2.lineWidth = 1; for (let i = 0; i < cw; i += 8) { c2.beginPath(); c2.moveTo(i, 0); c2.lineTo(i, ch); c2.stroke(); } for (let i = 0; i < ch; i += 8) { c2.beginPath(); c2.moveTo(0, i); c2.lineTo(cw, i); c2.stroke(); } }) })); grid.rotation.x = Math.PI / 2; grid.position.y = 4.5; g.add(grid);
    const sign = E.neonSign('AUTOSCOOTER', '#22d3ee', null, 7, 1.4); sign.position.set(0, 5.6, d / 2 + 0.45); g.add(sign);
    g.updateMatrixWorld(true);
    for (let i = 0; i <= 24; i++) { const t = i / 24; bulb(x - w / 2 - 0.4 + t * (w + 0.8), 4.48, z + d / 2 + 0.42, ['#ff3d8b', '#ffd45a', '#22d3ee'][i % 3]); bulb(x - w / 2 - 0.4 + t * (w + 0.8), 4.48, z - d / 2 - 0.42, ['#ff3d8b', '#ffd45a', '#22d3ee'][i % 3]); }
    const cars = [], cc = ['#ff3d8b', '#22d3ee', '#ffd45a', '#6cff8a', '#a46cff', '#ff7a3a'];
    for (let i = 0; i < 6; i++) {
      const c = new T.Group(); g.add(c);
      const body = new T.Mesh(new T.CylinderGeometry(0.8, 0.85, 0.5, 18), M(cc[i], { metalness: 0.4, roughness: 0.25 })); body.scale.z = 1.35; body.position.y = 0.65; c.add(body);
      const bump = new T.Mesh(new T.TorusGeometry(0.88, 0.12, 8, 24), M('#111', { roughness: 0.8 })); bump.rotation.x = Math.PI / 2; bump.scale.y = 1.35; bump.position.y = 0.5; c.add(bump);
      const seat = E.box(0.8, 0.45, 0.25, M('#1a1a1a')); seat.position.set(0, 1.05, -0.45); c.add(seat);
      const pole = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 3.4, 6), mats.metal); pole.position.set(0, 2.6, -0.7); c.add(pole);
      const spark = new T.Mesh(new T.SphereGeometry(0.08, 6, 4), glow('#bfe4ff', 3)); spark.position.set(0, 4.35, -0.7); c.add(spark);
      const o = { c, x: -4 + (i % 3) * 4, z: -2 + Math.floor(i / 3) * 4, a: i * 1.3, v: 1.8 + (i % 3) * 0.4, spark }; c.position.set(o.x, 0, o.z); cars.push(o);
    }
    a.updates.push((dt, t) => {
      for (const o of cars) {
        if (o.rider) o.a += Math.sin(t * 0.7) * dt * 0.6;
        o.a += Math.sin(t * 0.9 + o.v * 3) * dt * 0.8; o.x += Math.sin(o.a) * o.v * dt; o.z += Math.cos(o.a) * o.v * dt;
        if (o.x < -w / 2 + 1 || o.x > w / 2 - 1) { o.x = Math.max(-w / 2 + 1, Math.min(w / 2 - 1, o.x)); o.a = -o.a; }
        if (o.z < -d / 2 + 1.1 || o.z > d / 2 - 1.1) { o.z = Math.max(-d / 2 + 1.1, Math.min(d / 2 - 1.1, o.z)); o.a = Math.PI - o.a; }
        for (const p of cars) if (p !== o) { const dx = o.x - p.x, dz = o.z - p.z, dd = Math.hypot(dx, dz); if (dd < 1.9 && dd > 0.01) { o.x += dx / dd * (1.9 - dd) * 0.5; o.z += dz / dd * (1.9 - dd) * 0.5; o.a += 0.9; } }
        o.c.position.set(o.x, 0, o.z); o.c.rotation.y = o.a; o.spark.visible = Math.random() > 0.6;
      }
    });
    a.colliders.push(E.rect(x, z, w + 0.6, d + 0.6));
    rides.scooter = { seat: cars[0].c, y: 0.85, car: cars[0], label: 'Autoscooter' };
    a.inter.push({ x, z: z + d / 2 + 1.4, r: 2, kind: 'festRide', ride: 'scooter', label: '🚗 Autoscooter fahren (1 ✨)' });
  }

  // ---------------------------------------------------------------- Open-Air-Bühne (immer)
  function stage(a, G, rides, sea) {
    const g = new T.Group(); g.position.set(-144, 0, 2); g.rotation.y = Math.PI / 2; G.add(g);   // vorne = +x (zum Platz)
    const st = mats.steel, W = 18, D = 8, H = 1.4;
    const deck = E.box(W, H, D, M('#16171d', { roughness: 0.6 })); deck.position.y = H / 2; g.add(deck);
    const top = new T.Mesh(new T.PlaneGeometry(W, D), M('#0d0e13', { metalness: 0.4, roughness: 0.3 })); top.rotation.x = -Math.PI / 2; top.position.y = H + 0.01; g.add(top);
    // Traversen
    const truss = (len, horiz) => { const tg = new T.Group(); const b = E.box(horiz ? len : 0.45, horiz ? 0.45 : len, 0.45, new T.MeshStandardMaterial({ color: '#c0c6d8', metalness: 0.9, roughness: 0.25, wireframe: false })); tg.add(b); return tg; };
    for (const sx of [-W / 2 + 0.3, W / 2 - 0.3]) for (const sz of [-D / 2 + 0.3, D / 2 - 0.3]) { const t2 = truss(9.5, false); t2.position.set(sx, 4.75 + 0.01, sz); g.add(t2); }
    for (const sz of [-D / 2 + 0.3, D / 2 - 0.3]) { const t2 = truss(W, true); t2.position.set(0, 9.5, sz); g.add(t2); }
    for (const sx of [-W / 2 + 0.3, W / 2 - 0.3]) { const t2 = truss(D, true); t2.rotation.y = Math.PI / 2; t2.position.set(sx, 9.5, 0); g.add(t2); }
    const roof = E.box(W + 1, 0.2, D + 1, M('#0b0c10')); roof.position.y = 9.9; g.add(roof);
    // LED-Wand
    const led = E.canvasTex(1024, 448, () => {}), ledM = new T.Mesh(new T.PlaneGeometry(14, 6.1), new T.MeshBasicMaterial({ map: led, toneMapped: false, color: new T.Color(1.35, 1.35, 1.35) })); ledM.position.set(0, H + 0.4 + 3.05 + 0.6, -D / 2 + 0.4); g.add(ledM);
    // Boxen-Türme und DJ-Pult
    const spk = new T.MeshStandardMaterial({ map: E.canvasTex(64, 128, (c2, w, h) => { c2.fillStyle = '#111'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#2a2a2a'; for (const y of [26, 80]) { c2.beginPath(); c2.arc(w / 2, y, 20, 0, 7); c2.fill(); c2.fillStyle = '#050505'; c2.beginPath(); c2.arc(w / 2, y, 8, 0, 7); c2.fill(); c2.fillStyle = '#2a2a2a'; } }), roughness: 0.7 });
    for (const sx of [-W / 2 - 1.4, W / 2 + 1.4]) for (let k = 0; k < 3; k++) { const b = E.box(1.6, 1.5, 1.4, spk); b.position.set(sx, 0.75 + k * 1.52, D / 2 - 1.2); g.add(b); }
    const desk = E.box(3, 1.05, 1, M('#111')); desk.position.set(0, H + 0.52, -1.4); g.add(desk);
    const deskL = E.box(3.02, 0.06, 1.02, glow('#22d3ee', 1.6)); deskL.position.set(0, H + 0.62, -1.4); g.add(deskL);
    // Show-Truppe: richtet sich nach dem Song, den man gerade hört (Radio oder RicoReWi Music) – Sänger mit Mikro, Tänzer, Band oder DJ
    const crew = RW.Show.crew(g, { y: H, lead: [0, 1.7], dancers: [[-2.6, 0.7], [2.6, 0.7], [-5, -0.3], [5, -0.3]], back: [[-3, -1.6], [3, -1.6]],
      band: { gtr: [-3.8, 0.9], bass: [3.8, 0.9], drums: [0, -2.4] }, dj: [0, -2.25], w: 14, q: E.q, fest: 1 });
    crew.onSet = c => { desk.visible = deskL.visible = !!c.S.dj; beams.forEach((b, i) => b.material.color.set(c.S.col[i % 2])); };
    // Lichtkegel (additiv), PAR-Scheinwerfer
    const beams = [], beamG = new T.ConeGeometry(1.4, 12, 18, 1, true); beamG.translate(0, -6, 0);
    for (let i = 0; i < 6; i++) { const m = new T.MeshBasicMaterial({ color: ACTS[i].col, transparent: true, opacity: 0.13, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }); RW.Echt.strahl(m); const b = new T.Mesh(beamG, m); b.position.set(-W / 2 + 2 + i * (W - 4) / 5, 9.3, D / 2 - 0.4); g.add(b); beams.push(b); const par = new T.Mesh(new T.CylinderGeometry(0.2, 0.25, 0.4, 10), M('#111')); par.position.copy(b.position); g.add(par); }
    // Absperrung
    const bar = E.box(0.12, 1.1, W, M('#c0c6d8', { metalness: 0.8 })); bar.position.set(0, 0, 0); g.updateMatrixWorld(true);
    const barW = new T.Mesh(new T.BoxGeometry(0.15, 1.1, W - 2), mats.metal); barW.position.set(-136.2, 0.55, 2); G.add(barW);
    a.colliders.push(E.rect(-144, 2, D + 0.2, W + 4)); a.colliders.push(E.rect(-136.2, 2, 0.3, W - 2));
    for (const sx of [-W / 2 - 1.4, W / 2 + 1.4]) { const [wx, wz] = toWorld(-144, 2, Math.PI / 2, sx, D / 2 - 1.2); a.colliders.push(E.rect(wx, wz, 1.8, 1.8)); }
    // Wand zeichnen (ca. 6 Bilder pro Sekunde)
    let ledT = 0, lastAct = '', infoT = 0; const cur = { key: '', info: null };
    // Was hört man gerade? RicoReWi Music, sonst Radio-Titel (laut.fm), sonst der Act im Programm
    const nowInfo = () => {
      const M = RW.Music && RW.Music.active() && RW.Music.current(), G = C.G, A = actNow().act;
      if (M) return { song: true, artist: M.a || M.aa || 'RicoReWi Music', title: M.t || '', genre: M.g || '', deco: 'ricorewi', src: 'RicoReWi Music' };
      if (G.now && G.now.title && G.radio) { const st = RW.Data.station(G.radio); return { song: true, artist: G.now.artist || st.name, title: G.now.title, deco: st.deco, src: st.name }; }
      return { song: false, artist: A.name, title: A.genre, genre: A.genre, deco: (RW.Data.station(A.st) || {}).deco, src: '' };
    };
    const draw = t => {
      const c2 = led.image.getContext('2d'), w = 1024, h = 448, N = actNow(), A = N.act;
      const gr = c2.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#08060f'); gr.addColorStop(0.5, new T.Color(A.col).multiplyScalar(0.35).getStyle()); gr.addColorStop(1, '#08060f'); c2.fillStyle = gr; c2.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) { const v = (Math.sin(t * 6 + i * 0.6) * 0.5 + 0.5) * (Math.sin(t * 2.3 + i * 0.21) * 0.5 + 0.5); const bh = 20 + v * 200; c2.fillStyle = i % 2 ? A.col : '#ffffff'; c2.globalAlpha = 0.5; c2.fillRect(i * 21.3 + 2, h - bh, 16, bh); }
      c2.globalAlpha = 1; c2.textAlign = 'center'; c2.fillStyle = '#fff'; c2.font = E.font(30, 800); c2.fillText('● LIVE · OPEN-AIR FESTPLATZ', w / 2, 60);
      const I = cur.info, col = crew.S ? crew.S.col[0] : A.col;
      if (I && I.song) { c2.fillStyle = col; c2.font = E.font(84, 900); c2.fillText(I.artist.slice(0, 26), w / 2, 180, w - 60); c2.fillStyle = '#fff'; c2.font = E.font(42, 700); c2.fillText('„' + I.title.slice(0, 40) + '“', w / 2, 244, w - 60);
        c2.font = E.font(26, 700); c2.fillStyle = 'rgba(255,255,255,.8)'; c2.fillText((crew.S ? crew.S.name + '-Show' : 'Live') + ' · ' + I.src, w / 2, 300, w - 60); }
      else { c2.fillStyle = A.col; c2.font = E.font(96, 900); c2.fillText(A.name, w / 2, 190); c2.fillStyle = '#fff'; c2.font = E.font(38, 700); c2.fillText(A.genre + ' · ' + RW.Data.station(A.st).name, w / 2, 250);
        c2.font = E.font(26, 700); c2.fillStyle = 'rgba(255,255,255,.8)'; c2.fillText('Danach: ' + N.next.name + ' in ' + Math.ceil(N.left / 60) + ' Min.', w / 2, 300); }
      led.needsUpdate = true; return A;
    };
    a.updates.push((dt, t) => {
      for (let i = 0; i < beams.length; i++) { const b = beams[i]; b.rotation.z = Math.sin(t * 0.8 + i) * 0.5; b.rotation.x = 0.35 + Math.sin(t * 0.6 + i * 1.7) * 0.3; const bt = RW.Tanz.now() * 124 / 60; b.material.opacity = crew.S && crew.S.slow ? .1 : .06 + .15 * Math.exp(-((bt + (i % 2)) % 2) * 2.4); }
      ledT -= dt; infoT -= dt; const near = C.G.player && Math.hypot(C.G.player.pos.x + 144, C.G.player.pos.z - 2) < 105;
      if (near && infoT <= 0) { infoT = 1.5; const I = nowInfo(), k = I.artist + '|' + I.title; if (k !== cur.key) { cur.key = k; cur.info = I; crew.set(I).catch(e => console.warn('Show:', e && e.message)); ledT = 0; } }
      if (near) crew.tick(dt, t);
      if (ledT <= 0 && near) { ledT = 0.16; const A = draw(t); if (A.name !== lastAct) { lastAct = A.name; rides.onAct && rides.onAct(A); } }
    });
    draw(0);
    rides.stage = { singer: { x: -144 + 1.6, z: 2, ry: Math.PI / 2, y: H }, dj: { x: -144 - 1.9, z: 2, ry: Math.PI / 2, y: H } };
  }

  // ---------------------------------------------------------------- Boden, Eingang, Lichterketten
  function ground(a, G, sea) {
    const cob = E.canvasTex(512, 512, (c2, w, h) => { c2.fillStyle = '#4e4a46'; c2.fillRect(0, 0, w, h); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const n = (x * 37 + y * 91 + x * y * 7) % 40, l = 92 + n; c2.fillStyle = `rgb(${l + 6},${l},${l - 8})`; c2.beginPath(); c2.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 6.6 + (n % 5) * 0.2, 6.2, n * 0.1, 0, 7); c2.fill(); c2.fillStyle = 'rgba(255,255,255,.07)'; c2.beginPath(); c2.ellipse(x * 16 + 6 + (y % 2) * 8, y * 16 + 6, 3, 2.5, 0, 0, 7); c2.fill(); } });
    cob.wrapS = cob.wrapT = T.RepeatWrapping; cob.repeat.set(16, 17); cob.anisotropy = 8;
    const gp = E.plane(X1 - X0, Z1 - Z0, new T.MeshStandardMaterial({ map: cob, roughness: 0.8, color: sea === 'xmas' ? '#d8dce6' : '#ffffff' })); gp.rotation.x = -Math.PI / 2; gp.position.set(CX, 0.01, CZ); gp.receiveShadow = true; G.add(gp);
    // Eingangsbogen
    const title = sea === 'xmas' ? '🎄 Weihnachtsmarkt' : sea === 'kirmes' ? '🎡 RicoReWi Kirmes' : '✨ Festplatz';
    for (const pz of [-3.4, 6.4]) { const p = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 6.4, 12), mats.dark); p.position.set(X1 - 1, 3.2, pz); G.add(p); a.colliders.push(E.rect(X1 - 1, pz, 0.6, 0.6)); }
    const arch = E.neonSign(title, sea === 'xmas' ? '#ffd45a' : '#ff3d8b', null, 9, 1.8); arch.position.set(X1 - 1, 6.2, 1.5); arch.rotation.y = Math.PI / 2; G.add(arch);
    if (sea === 'xmas') for (let i = 0; i <= 24; i++) { const t = i / 24; firs.push([X1 - 1, 5.2 + Math.sin(t * Math.PI) * 1.2, -3.4 + t * 9.8]); }
    // Lichterketten über dem Platz (Masten am Rand)
    const cols = sea === 'kirmes' ? ['#ff3d8b', '#ffd45a', '#22d3ee', '#6cff8a', '#a46cff'] : ['#ffe2a8', '#ffd9a0', '#ffb347'];
    const poles = [];
    for (let x = X0 + 18; x <= X1 - 4; x += 9) { poles.push([x, Z0 + 2], [x, Z1 - 2]); }
    for (const [x, z] of poles) { const p = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 6.2, 8), mats.steel); p.position.set(x, 3.1, z); G.add(p); }
    for (let x = X0 + 18; x <= X1 - 4; x += 9) { festoon([x, 6, Z0 + 2], [x, 6, Z1 - 2], 40, cols, 1.6); if (x + 9 <= X1 - 4) { festoon([x, 6, Z0 + 2], [x + 9, 6, Z0 + 2], 12, cols, 0.5); festoon([x, 6, Z1 - 2], [x + 9, 6, Z1 - 2], 12, cols, 0.5); } }
    // Wimpelketten (Kirmes)
    if (sea === 'kirmes') { const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute([-0.25, 0, 0, 0.25, 0, 0, 0, -0.5, 0], 3)); pg.computeVertexNormals(); const pc = ['#ff3d8b', '#ffd45a', '#22d3ee', '#6cff8a', '#a46cff'].map(c => new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: 0.8 }));
      for (let x = X0 + 18; x + 9 <= X1 - 4; x += 9) for (let i = 1; i < 14; i++) { const t = i / 14, z = Z0 + 2 + t * (Z1 - Z0 - 4); const p = new T.Mesh(pg, pc[i % 5]); p.position.set(x + 4.5, 5.6 - Math.sin(t * Math.PI) * 1.3, z); p.rotation.y = Math.PI / 2; G.add(p); } }
    // Bänke und Mülleimer am Rand
    E.model('props/modular_street_seating.glb', 2.4, { by: 'w' }).then(b => { for (const [x, z, ry] of [[-96, -30, 0], [-104, -30, 0], [-96, 34, Math.PI], [-104, 34, Math.PI]]) { const m = b.clone(); m.position.set(x, 0, z); m.rotation.y = ry; G.add(m); } });
    for (const [x, z, ry] of [[-96, -29.4, 0], [-104, -29.4, 0], [-96, 33.4, Math.PI], [-104, 33.4, Math.PI]]) { a.colliders.push(E.rect(x, z + (ry ? 0.6 : -0.6), 1.6, 1.2)); a.inter.push({ x, z: z + (ry ? -1.0 : 1.0), r: 1.4, kind: 'festBench', sx: x, sz: z, ry: ry ? Math.PI : 0, label: '🪑 Auf die Bank setzen' }); }
  }

  // ---------------------------------------------------------------- Stehtisch
  function standTable(a, G, x, z) {
    const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.1, 10), mats.dark); p.position.set(x, 0.55, z); G.add(p);
    const tp = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 20), mats.wood); tp.position.set(x, 1.1, z); G.add(tp);
    const ft = new T.Mesh(new T.CylinderGeometry(0.32, 0.36, 0.05, 16), mats.dark); ft.position.set(x, 0.03, z); G.add(ft);
    a.colliders.push(E.rect(x, z, 0.8, 0.8));
  }

  // ---------------------------------------------------------------- Menschen (Verkäufer, Publikum, Marktbesucher)
  async function people(a, list) {
    if (!RW.People) return;
    const N = RW.Data.NAMES;
    for (const [i, o] of list.entries()) {
      const fig = await RW.People.make(o.m, { anim: o.anim || 'idle' }); if (!fig) continue;
      const pos = new T.Vector3(o.x, o.y || 0, o.z); fig.root.position.copy(pos); fig.root.rotation.y = o.ry || 0; a.group.add(fig.root);
      fig.mixer.update(Math.random() * 3);
      const g = RW.People.gender(o.m), nm = N.filter((_, k) => (k % 2 === 0) === (g === 'f'))[(i * 7 + 3) % Math.floor(N.length / 2)] || N[i % N.length];
      a.npcs.push({ fig, pos, ry: o.ry || 0, kind: 'stand', anim: o.anim, name: o.name || nm, talk: i + 2, fan: o.fan, hold: o.hold || '', fest: true });
    }
  }

  // ---------------------------------------------------------------- Mitfahren
  let rides = {}, ride = null;
  const _v = () => new T.Vector3();
  function startRide(key) {
    const r = rides[key]; if (!r) return;
    const price = key === 'ferris' ? 2 : 1;
    if (C.S.sparks < price) return C.toast('Dir fehlen ' + (price - C.S.sparks) + ' Funken ✨');
    C.S.sparks -= price; C.hud(); C.save();
    const p = C.G.player; ride = { key, r, t: 0, from: { x: p.pos.x, z: p.pos.z }, w0: r.wheel ? r.wheel.rotation.x : 0 };
    if (r.car) r.car.rider = true;
    const v = r.seat.getWorldPosition(_v());
    RW.Life.seat(v.x, v.z, 0, 0.42, r.label, key === 'ferris' ? '🎡' : key === 'scooter' ? '🚗' : '🎠', { ride: key });
    C.toast((key === 'ferris' ? '🎡' : '🎢') + ' ' + r.label + ' – gute Fahrt! Laufen oder „Zurück“ zum Aussteigen.', 3600); C.sfx(660);
    C.quest && C.quest('ride', 1);
  }
  function endRide() {
    if (!ride) return; const p = C.G.player, r = ride.r; if (r.car) r.car.rider = false;
    p.pos.set(ride.from.x, 0, ride.from.z); p.y = 0; p.vy = 0; ride = null;
    if (C.G.act && C.G.act.extra && C.G.act.extra.ride) RW.Life.stop();
    RW.Life.addMood && RW.Life.addMood('partyfun');
  }
  function rideTick(dt) {
    if (!ride) return;
    const G = C.G, p = G.player;
    if (!G.act || !G.act.extra || G.act.extra.ride !== ride.key || G.area.id !== 'city') return endRide();
    ride.t += dt;
    const r = ride.r, q = new T.Quaternion(); r.seat.updateMatrixWorld(true); const v = r.seat.localToWorld(_v().set(0, r.y || 0, 0)); r.seat.getWorldQuaternion(q);
    const yaw = new T.Euler().setFromQuaternion(q, 'YXZ').y;
    p.pos.set(v.x, 0, v.z); p.y = v.y; p.vy = 0; p.ry = ride.key === 'ferris' ? Math.PI / 2 : yaw + (ride.key === 'swings' ? Math.PI / 2 : 0);
    if (G.act.sl) { G.act.sl.x = p.pos.x; G.act.sl.z = p.pos.z; G.act.sl.ry = p.ry; }
    p.fig.root.position.set(p.pos.x, p.y, p.pos.z); p.fig.root.rotation.y = p.ry;
    if (ride.key === 'ferris' && ride.t > r.lap) { C.toast('🎡 Einmal rundherum – schön war’s!'); endRide(); }
    if (ride.key !== 'ferris' && ride.t > 60) endRide();
  }

  // ---------------------------------------------------------------- Aufbau
  async function build(a, Eng) {
    E = Eng; T = root.THREE; const sea = season(); mats = materials(sea); bulbs = []; firs = []; rides = {};
    const G = new T.Group(); a.group.add(G); a.fest = { season: sea, walk: [] };
    ground(a, G, sea);
    stage(a, G, rides, sea);
    // Budenreihen links und rechts der Promenade (Promenade z ≈ 2 vom Eingang bis zur Bühne)
    const XM = sea === 'xmas';
    const B = sea === 'kirmes' ? [
      { title: 'Zuckerwatte', icon: '🍭', kinds: ['zuckerwatte'], goods: 'cotton', color: '#ff8acb' }, { title: 'Bratwurst-Grill', icon: '🌭', kinds: ['bratwurst', 'drink'], goods: 'grill', color: '#ffb347' },
      { title: 'Gebrannte Mandeln', icon: '🥜', kinds: ['mandeln', 'lebkuchen'], goods: 'nuts', color: '#ffd45a' }, { title: 'Losbude', icon: '🎟️', kind: 'festLos', label: '🎟️ Los ziehen (1 ✨)', goods: 'lose', color: '#22d3ee' },
      { title: 'Popcorn & Eis', icon: '🍿', kinds: ['popcorn', 'icecream', 'drink'], goods: 'sweets', color: '#ff3d8b' }, { title: 'Crêpes', icon: '🥞', kinds: ['crepe'], goods: 'crepe', color: '#ffd45a' }
    ] : [
      { title: 'Glühwein-Hütte', icon: '🍷', kinds: ['gluehwein', 'punsch'], goods: 'mugs', color: '#ffd45a' }, { title: 'Crêperie', icon: '🥞', kinds: ['crepe'], goods: 'crepe', color: '#ff8acb' },
      { title: 'Bratwurst-Grill', icon: '🌭', kinds: ['bratwurst'], goods: 'grill', color: '#ffb347' }, { title: 'Gebrannte Mandeln', icon: '🥜', kinds: ['mandeln'], goods: 'nuts', color: '#ffd45a' },
      { title: 'Lebkuchen & Süßes', icon: '❤️', kinds: ['lebkuchen', 'zuckerwatte'], goods: 'sweets', color: '#ff4f6d' }, { title: XM ? 'Punsch & Heißes' : 'Heiße Getränke', icon: '☕', kinds: ['punsch', 'gluehwein', 'drink'], goods: 'mugs', color: '#22d3ee' }
    ];
    const slots = [[-114, -7, 0], [-105, -7, 0], [-96, -7, 0], [-114, 11, Math.PI], [-105, 11, Math.PI], [-96, 11, Math.PI]];
    const vendors = [];
    B.forEach((b, i) => { const s = slots[i]; const r = stall(a, G, s[0], s[1], s[2], b, sea); vendors.push(r.vendor); });
    // Fahrgeschäfte bzw. Weihnachtsattraktionen auf den drei großen Plätzen
    if (sea === 'kirmes') { ferris(a, G, -104, 25, rides); swings(a, G, -112, -21, rides); scooter(a, G, -95, -21, rides); }
    else { xmasTree(a, G, -104, 25); pyramid(a, G, -112, -21); carousel(a, G, -95, -21, rides); if (!XM) { /* Winter: Baum ohne Kugeln wäre seltsam – bleibt als Lichterbaum */ } }
    // Stehtische mit Besuchern (Winter) bzw. Bierbänke (Kirmes)
    const tables = [[-120, -12], [-122, 15], [-100, 18], [-90, -12], [-121, 1.5 - 7], [-89, 16]];
    tables.forEach(t => standTable(a, G, t[0], t[1]));
    flushBulbs(G);
    // Zone: Name und Radio
    a.zones.unshift({ id: 'stage', name: 'Open-Air-Bühne', icon: '🎤', hint: 'live: ' + actNow().act.name, station: actNow().act.st, x0: X0, z0: Z0, x1: -124, z1: Z1 });
    a.zones.push({ id: 'fest', name: XM ? 'Weihnachtsmarkt' : sea === 'kirmes' ? 'Kirmes' : 'Festplatz', icon: XM ? '🎄' : sea === 'kirmes' ? '🎡' : '✨', hint: XM ? 'Glühwein, Crêpes & Karussell' : sea === 'kirmes' ? 'Riesenrad, Kettenkarussell & Autoscooter' : 'Buden & Open-Air-Bühne', station: XM ? 'christmasradio24' : sea === 'kirmes' ? 'schlagerpop24' : 'kultradio24', x0: X0, z0: Z0, x1: X1, z1: Z1 });
    rides.onAct = A => { const z = a.zones[0]; z.station = A.st; z.hint = 'live: ' + A.name; if (C.G.zone === z) { C.G.zone = null; } };
    a.fest.walk = [[-88, 1.5], [-100, 2], [-110, 2], [-122, 2], [-127, -10], [-127, 13], [-122, 20], [-110, 32.5], [-96, 32.5], [-88, 20], [-88, -12], [-87, -28], [-96, -29.5], [-110, -30], [-122, -18]];
    // Menschen: Verkäufer, Publikum vor der Bühne, Besucher an den Stehtischen
    const q = E.q, list = [];
    vendors.forEach((v, i) => list.push({ m: (i * 5 + 2) % 13, x: v.x, z: v.z, ry: v.ry, anim: i % 2 ? 'talk' : 'idle', y: 0.16, name: null }));
    const crowdN = [6, 10, 14][q];
    for (let i = 0; i < crowdN; i++) { const row = Math.floor(i / 5), col = i % 5; list.push({ m: (i * 3 + 1) % 13, x: -133.5 + row * 1.8 + (col % 2) * 0.4, z: -4 + col * 3 + (row % 2) * 1.2, ry: -Math.PI / 2 + (col - 2) * 0.12, anim: ['dance', 'cheer', 'clap', 'dance', 'wave'][(i * 2) % 5], fan: actNow().act.st, hold: XM && i % 3 === 0 ? 'gluehwein' : sea === 'kirmes' && i % 4 === 0 ? 'drink' : '' }); }
    const tN = [3, 6, 8][q];
    for (let i = 0; i < tN; i++) { const t = tables[i % tables.length], an = (i < tables.length ? 0 : Math.PI) + 0.5; list.push({ m: (i * 4 + 6) % 13, x: t[0] + Math.cos(an) * 0.75, z: t[1] + Math.sin(an) * 0.75, ry: Math.atan2(-Math.cos(an), -Math.sin(an)), anim: i % 2 ? 'laugh' : 'talk', hold: XM ? (i % 3 === 2 ? 'punsch' : 'gluehwein') : sea === 'kirmes' ? ['zuckerwatte', 'bratwurst', 'drink'][i % 3] : 'drink' }); }
    await people(a, list);
    a.updates.push(dt => rideTick(dt));
  }
  RW.Fest = {
    init(ctx) { C = ctx; },
    build, season, actNow, ACTS,
    act(it) {
      if (it.kind === 'festRide') { startRide(it.ride); return true; }
      if (it.kind === 'festBench') { RW.Life.seat(it.sx, it.sz, it.ry, 0.45, 'Auf der Bank', '🪑', {}); return true; }
      if (it.kind === 'festLos') {
        if (C.S.sparks < 1) return C.toast('Ein Los kostet 1 Funken ✨'), true;
        C.S.sparks -= 1; const r = Math.random(), win = r < 0.5 ? 0 : r < 0.8 ? 2 : r < 0.95 ? 5 : 20;
        if (win) C.spark(win, '🎟️ Gewinn an der Losbude'); else { C.hud(); C.toast('🎟️ Niete – nächstes Mal klappt’s!'); } C.save(); C.sfx(win ? 880 : 220); return true;
      }
      return false;
    },
    riding: () => !!ride, endRide, addRide: (k, r) => { rides[k] = r; }
  };
  E = RW.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
