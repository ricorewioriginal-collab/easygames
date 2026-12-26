/* RicoReWi World – begehbare Häuser im Regenbogenviertel: 25 eigene Innenräume, ohne Ladebildschirm und ohne eigenen Bereich
 *  (alles bleibt in „city“, Mitspieler sieht man drinnen also live). Tür auf, reinlaufen, Möbel benutzen, Leute treffen.
 *  Aufbau: HAUS[id](o) richtet ein Haus ein; Maße im Haus: x = links/rechts von vorn gesehen, z = 0 an der Ladenfront, −z nach hinten,
 *  Drehung in Grad (0 = Blick zur Tür). Gebaut wird ein Haus erst, wenn man in die Nähe kommt; Fernes ist unsichtbar.
 *  Skybar „Wolke 7“: Aufzug aufs Dach (34 m) und Sprung mit dem Gleitschirm. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; let C, T, E, G, S, A = null, D = null; const DEG = Math.PI / 180, list = [], byId = {};
  const RB = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'], NEON = ['#ff3d5a', '#ff9a3a', '#ffe04a', '#3ae08a', '#4a8dff', '#c45aff'];
  const RY = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
  /** Raumhöhe der hohen Häuser (Decke liegt im Obergeschoss); sonst 3,9 m */
  const TALL = { center: 8, club: 7.4, kaleido: 9, astra: 7.4, hotel: 8, bar: 7, revueB: 7, revueG: 7, revueM: 7, galerie: 6.4 };
  const DOORX = { revueB: -4, revueG: -4, revueM: -4 };
  const day = () => C.today(), daily = (k, n, why) => { const s = S.innen || (S.innen = {}); if (s[k] === day()) return false; s[k] = day(); C.spark(n, why); C.save(); return true; };
  const confetti = n => { const c = RW.Pride._ && RW.Pride._.confetti; if (c) c(n); }, toast = (t, ms) => C.toast(t, ms || 3200), bub = t => C.bubble(G.player, t, 3);

  // ---------------------------------------------------------------- Hülle: Wände, Schaufenster, Schiebetür (steht immer)
  function shell(a, b, put) {
    const [id, name, x, z, w, d, h, , , neon, face] = b, side = face === 'e' || face === 'w', fw = side ? d : w, dp = side ? w : d, ry = RY[face], H = TALL[id] || 3.9, dx = DOORX[id] || 0;
    const c = Math.cos(ry), s = Math.sin(ry), fx = x + s * dp / 2, fz = z + c * dp / 2, W = (lx, lz) => [fx + lx * c + lz * s, fz - lx * s + lz * c];
    const back = [], h2 = { back, id, name, neon, fw, dp, H, dx, ry, fx, fz, W, h, x, z, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, cols: [], inter: [], objs: [], up: [], figs: [], built: false, on: false };
    const bx = (arr, bw, bh, bd, lx, y, lz) => { const g = new T.BoxGeometry(bw, bh, bd); g.rotateY(ry); const p = W(lx, lz); g.translate(p[0], y, p[1]); arr.push(g); };
    const wall = (lx, lz, lw, ld) => { const [px, pz] = W(lx, lz), sw = side ? ld : lw, sd = side ? lw : ld; a.colliders.push(Object.assign(E.rect(px, pz, sw, sd), { h: 4 })); };
    bx(put.shop, fw, 4, .2, 0, 2, -dp + .1); wall(0, -dp + .1, fw, .3); for (const q of [-1, 1]) { bx(put.shop, .2, 4, dp, q * (fw / 2 - .1), 2, -dp / 2); wall(q * (fw / 2 - .1), -dp / 2, .3, dp); }
    // Front: Sockel, Scheiben, Pfosten; Türöffnung 2,4 m
    for (const [p, q] of [[-fw / 2, dx - 1.2], [dx + 1.2, fw / 2]]) { const m = (p + q) / 2, l = q - p; if (l < .2) continue; bx(put.shop, l, .5, .24, m, .25, -.12); bx(put.shop, l, .8, .24, m, 3.6, -.12); wall(m, -.12, l, .3); const n = Math.max(1, Math.round(l / 2.6)); for (let i = 0; i <= n; i++) bx(put.shop, .12, 2.8, .2, p + l * i / n, 1.8, -.12); bx(put.glass, l, 2.7, .04, m, 1.85, -.1); bx(back, l, 2.7, .02, m, 1.85, -.3); }
    bx(put.shop, 2.4, .9, .24, dx, 3.55, -.12); bx(back, 2.4, 3, .02, dx, 1.55, -.32);
    a.colliders.push(Object.assign(E.rect(x, z, w, d), { h, y0: H + .2 }));   // Obergeschoss: nur für alles, was fliegt
    const leaf = new T.BoxGeometry(1.18, 2.9, .05); h2.leaf = [-1, 1].map(q => { const m = new T.Mesh(leaf, put.glassM); const p = W(dx + q * .6, -.08); m.position.set(p[0], 1.5, p[1]); m.rotation.y = ry; put.G.add(m); m.userData.q = q; return m; }); h2.open = 0;
    list.push(h2); byId[id] = h2; return h2;
  }

  /** Von Weitem: leuchtende Schaufensterbilder statt Innenraum */
  function backs(mat, g, merge) { for (const H of list) { H.bk = new T.Mesh(merge(H.back), mat); g.add(H.bk); H.back = null; } }

  // ---------------------------------------------------------------- Oberflächen
  const tc = {}, sh = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();
  function surf(kind, a, b) {
    const key = kind + a + b; if (tc[key]) return tc[key]; if (kind === 'wood') { const m = E.pbr('wood', 1, { rough: .6, color: a || '#ffffff' }); return (tc[key] = m); } if (kind === 'marble') return (tc[key] = E.pbr('marble', 1, { rough: .25, color: a || '#ffffff' }));
    const t = E.canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b || sh(a, .85); g.strokeStyle = b || sh(a, .8);
      if (kind === 'check') { g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); } else if (kind === 'stripe') for (let i = 0; i < 8; i += 2) g.fillRect(i * 32, 0, 32, h);
      else if (kind === 'tile') { g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } } else if (kind === 'brick') { g.lineWidth = 5; for (let r = 0; r < 8; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(w, r * 32); g.stroke(); for (let i = 0; i < 4; i++) { const x = i * 64 + (r % 2) * 32; g.beginPath(); g.moveTo(x, r * 32); g.lineTo(x, r * 32 + 32); g.stroke(); } } }
      else if (kind === 'panel') { g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 2; g.strokeRect(34, 34, w - 68, h - 68); } else if (kind === 'deco') { g.lineWidth = 4; for (let r = 14; r < 130; r += 18) for (const [x, y] of [[0, 256], [256, 256], [128, 128]]) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); } }
      else if (kind === 'dots') for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 12, 0, 7); g.fill(); } else if (kind === 'stars') for (let i = 0; i < 60; i++) { g.globalAlpha = .3 + (i % 5) * .15; g.beginPath(); g.arc((i * 97) % 256, (i * 61) % 256, 1 + i % 3, 0, 7); g.fill(); }
      else if (kind === 'plank') { g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 43, 0); g.lineTo(i * 43, h); g.stroke(); } } else if (kind === 'grain') for (let i = 0; i < 900; i++) { g.globalAlpha = .25; g.fillRect((i * 71) % 256, (i * 37) % 251, 3, 3); }
    }); t.wrapS = t.wrapT = T.RepeatWrapping; return (tc[key] = new T.MeshStandardMaterial({ map: t, color: '#d2d2d2', roughness: kind === 'tile' || kind === 'check' ? .62 : .88 }));
  }
  const col3 = c => new T.Color(c).convertSRGBToLinear();
  function mergeC(l) { let n = 0; const L = l.map(([g, c]) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return [q, c]; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3); let o = 0; for (const [g, c] of L) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); const k = g.attributes.position.count; for (let i = 0; i < k; i++) { K[(o + i) * 3] = c.r; K[(o + i) * 3 + 1] = c.g; K[(o + i) * 3 + 2] = c.b; } o += k; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.computeBoundingSphere(); return g; }
  let solidM, glowM, glassM, shinyM;
  function mats() { if (solidM) return; solidM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .04 }); shinyM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .22, metalness: .75, envMapIntensity: 1.3 }); glowM = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); glassM = new T.MeshStandardMaterial({ color: '#cfe6f2', transparent: true, opacity: .28, roughness: .05, metalness: .2, depthWrite: false }); }

  // ---------------------------------------------------------------- Bauhelfer: Farbe mit * = leuchtet, ! = Metall, ~ = Glas
  function kit(H, root3, base) {
    const g3 = new T.Group(); root3.add(g3); const B = { n: [], g: [], m: [], t: [] }, y0 = base || 0;
    const add = (g, c) => { c = c || '#cccccc'; const k = c[0]; if (k === '~') B.t.push([g, new T.Color(1, 1, 1)]); else if (k === '*') B.g.push([g, col3(c.slice(1)).multiplyScalar(1.7)]); else if (k === '!') B.m.push([g, col3(c.slice(1))]); else B.n.push([g, col3(c).multiplyScalar(.8)]); };
    const put = (g, x, y, z, c, r) => { if (r) { if (r[0]) g.rotateX(r[0] * DEG); if (r[2]) g.rotateZ(r[2] * DEG); if (r[1]) g.rotateY(r[1] * DEG); } g.translate(x, y, z); add(g, c); };
    const o = {
      H, W: H.fw / 2 - .25, D: H.dp - .25, h: H.H, g: g3, neon: H.neon,
      bx: (w, h, d, x, y, z, c, r) => put(new T.BoxGeometry(w, h, d), x, y, z, c, r), cy: (a, b, h, x, y, z, c, n, r) => put(new T.CylinderGeometry(a, b, h, n || 18), x, y, z, c, r), sp: (r, x, y, z, c, s) => { const q = new T.SphereGeometry(r, 16, 12); if (s) q.scale(s[0], s[1], s[2]); put(q, x, y, z, c); }, co: (r, h, x, y, z, c, n, q) => put(new T.ConeGeometry(r, h, n || 18), x, y, z, c, q), to: (r, t, x, y, z, c, q, arc) => put(new T.TorusGeometry(r, t, 8, 36, arc || 6.2832), x, y, z, c, q),
      /** Hindernis im Raum (Maße im Haus) */
      solid(x, z, w, d, h) { const [px, pz] = H.W(x, z), s = Math.abs(Math.sin(H.ry)) > .5, r = E.rect(px, pz, s ? d : w, s ? w : d); r.h = y0 ? y0 + (h || 1.2) : h || 2; r.nocam = !(h > 2.5); if (y0) r.y0 = y0 - 1; H.cols.push(r); },
      block(w, h, d, x, y, z, c) { o.bx(w, h, d, x, y, z, c); o.solid(x, z, w, d, y + h / 2); },
      /** Möbelstück aus dem Katalog: benutzbar wie zu Hause */
      obj(id, x, z, rot, ca, cb) { const d = RW.Life.data && RW.Life.data.obj.get(id); if (!d) return null; const m = RW.ObjMesh.build(d, ca | 0, cb | 0, true); m.userData.raw = 1; const r = (rot || 0) * DEG; m.position.set(x, 0, z); m.rotation.y = r; g3.add(m); const [px, pz] = H.W(x, z), turn = Math.abs(Math.sin(r)) > .5, fw = turn ? d.d : d.w, fd = turn ? d.w : d.d, ws = Math.abs(Math.sin(H.ry)) > .5; if (!y0) H.objs.push({ i: id, m, def: d, cx: px, cz: pz, ry: H.ry + r, y: 0, fw: ws ? fd : fw, fd: ws ? fw : fd }); if (d.h > .2 && !d.mount) o.solid(x, z, fw - .12, fd - .12, d.h); return m; },
      mesh(m, x, y, z, ry) { m.position.set(x || 0, y || 0, z || 0); if (ry) m.rotation.y = ry * DEG; g3.add(m); return m; },
      sign(t, c, x, y, z, ry, w, h) { const s = E.neonSign(t, c, null, w || 3, h || (w || 3) / 4); return o.mesh(s, x, y, z, ry); },
      pic(draw, x, y, z, ry, w, h, fr) { const px = 256, m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ roughness: .6 })); if (typeof draw === 'string') { m.material.map = new T.TextureLoader().load(draw); m.material.map.encoding = T.sRGBEncoding; } else m.material.map = E.canvasTex(px, Math.round(px * h / w), draw); const q = o.mesh(m, x, y, z, ry), a = (ry || 0) * DEG; if (fr !== '') o.bx(w + .14, h + .14, .05, x - Math.sin(a) * .035, y, z - Math.cos(a) * .035, fr || '#2a2230', [0, ry || 0, 0]); return q; },
      text: (t, c, bg, px) => (g, w, h) => { g.fillStyle = bg || '#1c1426'; g.fillRect(0, 0, w, h); g.fillStyle = c || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = t.split('|'), f = px || Math.min(46, h / L.length * .6); g.font = E.font(f, 800); L.forEach((q, i) => g.fillText(q, w / 2, h / 2 + (i - (L.length - 1) / 2) * f * 1.2, w - 16)); },
      act(x, z, label, fn, r) { const [px, pz] = H.W(x, z); H.inter.push({ x: px, z: pz, r: r || 1.7, kind: 'innen', label, fn, up: !!y0 }); },
      seat(x, z, rot, y, label) { const [px, pz] = H.W(x, z); H.inter.push({ x: px, z: pz, r: 1.15, kind: 'innen', label: '🪑 ' + (label || 'Hinsetzen'), up: !!y0, fn: () => RW.Life.seat(px, pz, H.ry + (rot || 0) * DEG, y || .48, label || 'Platz nehmen', '🪑', {}) }); },
      up: f => H.up.push(f),
      /** Person im Haus: Modell, Platz, Drehung, Haltung, Name, Sätze */
      fig(m, x, z, rot, anim, name, lines, y, size) { H.figs.push({ m, x, z, rot, anim, name, lines, y: y || 0, size: size || 1 }); },
      poi(x, z) { const [px, pz] = H.W(x, z); H.poi = { x: px, z: pz }; },
      // Bausteine
      lamp(x, z, c, y, s) { s = s || .3; y = y || H.H - 1.4; o.cy(.012, .012, H.H - y, x, (H.H + y) / 2, z, '#2a2a33', 5); o.co(s, s * .8, x, y, z, c || '#ffb45a', 18); o.sp(s * .42, x, y - s * .4, z, '*#ffe2b0'); },
      stool(x, z, c) { o.cy(.2, .2, .08, x, .78, z, c || '#d8405a'); o.cy(.03, .03, .76, x, .38, z, '!#c8ccd6', 8); o.cy(.18, .2, .04, x, .02, z, '!#c8ccd6'); o.seat(x, z, 180, .82, 'Barhocker'); },
      table(x, z, c, r) { r = r || .42; o.cy(r, r, .05, x, .74, z, c || '#8a5a3a', 24); o.cy(.04, .04, .72, x, .36, z, '!#3a3a44', 8); o.cy(.24, .27, .03, x, .02, z, '!#3a3a44'); o.solid(x, z, r * 1.3, r * 1.3, .8); },
      chair(x, z, rot, c) { const a = rot * DEG, s = Math.sin(a), k = Math.cos(a); o.bx(.42, .05, .42, x, .45, z, c, [0, rot, 0]); o.bx(.42, .5, .05, x - s * .2, .72, z - k * .2, c, [0, rot, 0]); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) o.cy(.02, .02, .44, x + i * .17, .22, z + j * .17, '!#4a4a55', 6); o.seat(x, z, rot, .47); },
      bench(x, z, w, rot, c) { const a = rot * DEG, s = Math.sin(a), k = Math.cos(a); o.bx(w, .42, .55, x, .21, z, c, [0, rot, 0]); o.bx(w, .6, .14, x - s * .26, .7, z - k * .26, c, [0, rot, 0]); const q = Math.abs(s) > .5; o.solid(x, z, q ? .6 : w, q ? w : .6, 1); o.seat(x, z, rot, .46, 'Sitzbank'); },
      bottles(x, y, z, w, n, rot) { const a = (rot || 0) * DEG; for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * w, k = .24 + (i * 7 % 4) * .04; o.cy(.03, .045, k, x + Math.cos(a) * u, y + k / 2, z - Math.sin(a) * u, (i % 3 ? '' : '*') + NEON[(i * 5) % 6], 7); } },
      shelf(x, z, w, rot, n, c) { const a = (rot || 0) * DEG, q = Math.abs(Math.sin(a)) > .5; for (let i = 0; i <= n; i++) o.bx(w, .04, .34, x, .3 + i * .5, z, c || '#5a3a2a', [0, rot || 0, 0]); for (const s of [-1, 1]) o.bx(.05, .5 * n + .35, .34, x + Math.cos(a) * s * w / 2, (.5 * n + .35) / 2, z - Math.sin(a) * s * w / 2, c || '#5a3a2a', [0, rot || 0, 0]); o.solid(x, z, q ? .4 : w, q ? w : .4, .5 * n + .4); },
      counter(x, z, w, c, top, d) { d = d || .7; o.block(w, 1.02, d, x, .51, z, c); o.bx(w + .16, .07, d + .16, x, 1.06, z, top || '#e8dcc8'); o.bx(w, .04, .02, x, .14, z + d / 2 + .01, '*' + H.neon); },
      plant(x, z, s) { s = s || 1; o.cy(.2 * s, .15 * s, .36 * s, x, .18 * s, z, '#d8785a'); for (let i = 0; i < 9; i++) { const a = i * 2.4; o.sp(.2 * s, x + Math.cos(a) * .2 * s, (.6 + i * .09) * s, z + Math.sin(a) * .2 * s, i % 2 ? '#3f8a4a' : '#5aa85a', [1, .45, 1]); } o.solid(x, z, .4, .4, 1.2); },
      ring(x, y, z, r, n, c, s) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832; o.sp(s || .06, x + Math.cos(a) * r, y, z + Math.sin(a) * r, '*' + (c || NEON[i % 6])); } },
      canvas(x, y, z, ry, w, h, pw, ph) { const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; const m = o.mesh(new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false })), x, y, z, ry); return { cv, c: cv.getContext('2d'), t, m }; },
      led(ch, x, y, z, ry, w) { const m = RW.LedWand && RW.LedWand.make(ch, w, w * 9 / 16, () => H.on); if (!m) return; m.userData.raw = 1; o.mesh(m, x, y, z, ry); const a = (ry || 0) * DEG; o.bx(w + .2, w * 9 / 16 + .2, .08, x - Math.sin(a) * .06, y, z - Math.cos(a) * .06, '!#22242c', [0, ry || 0, 0]); const d = Math.min(2.6, H.dp / 3), [px, pz] = H.W(x + Math.sin(a) * d, z + Math.cos(a) * d); H.inter.push({ x: px, z: pz, r: 1.8, kind: 'led', id: ch, label: '📺 LED-Wand: ' + RW.LedWand.name(ch) }); return m; },
      /** Raum: Wände, Boden, Decke */
      room(wall, floor, ceil, opt) {
        opt = opt || {}; const hw = H.fw / 2 - .22, dd = H.dp - .22, hh = H.H, pl = (w, h, m, x, y, z, rx, ry2, rep) => { const q = new T.PlaneGeometry(w, h), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / rep, u.getY(i) * h / rep); const n = new T.Mesh(q, m); n.userData.raw = 1; n.position.set(x, y, z); n.rotation.set(rx, ry2, 0, 'YXZ'); n.receiveShadow = true; g3.add(n); return n; };
        const wm = surf(...wall), r = opt.rep || 1.6; pl(hw * 2, hh, wm, 0, hh / 2, -dd, 0, 0, r); pl(dd, hh, wm, -hw, hh / 2, -dd / 2, 0, Math.PI / 2, r); pl(dd, hh, wm, hw, hh / 2, -dd / 2, 0, -Math.PI / 2, r); if (hh > 4) pl(hw * 2, hh - 3.2, wm, 0, 3.2 + (hh - 3.2) / 2, -.28, 0, Math.PI, r);
        const f = pl(hw * 2, dd + .2, surf(...floor), 0, .045, -dd / 2 + .1, -Math.PI / 2, 0, opt.frep || 2); pl(hw * 2, dd, surf('grain', ceil), 0, hh, -dd / 2, Math.PI / 2, 0, 3); const tr = opt.trim || sh(wall[1], .6); o.bx(hw * 2, .14, .05, 0, .1, -dd + .03, tr); for (const s of [-1, 1]) o.bx(.05, .14, dd, s * (hw - .03), .1, -dd / 2, tr); if (opt.dado) { o.bx(hw * 2, 1, .04, 0, .5, -dd + .03, opt.dado); for (const s of [-1, 1]) o.bx(.04, 1, dd, s * (hw - .03), .5, -dd / 2, opt.dado); } return f;
      },
      end() { mats(); for (const [k, m] of [['n', solidM], ['m', shinyM], ['g', glowM], ['t', glassM]]) if (B[k].length) { const q = new T.Mesh(mergeC(B[k]), m); q.receiveShadow = k === 'n'; g3.add(q); } }
    }; return o;
  }

  // ---------------------------------------------------------------- Häuser bauen, ein- und ausblenden
  function build(H) {
    H.built = true; const g = H.g = new T.Group(); g.position.set(H.fx, 0, H.fz); g.rotation.y = H.ry; A.pride.group.add(g); const o = kit(H, g); H.light = [H.neon, '#ffd9a8'];
    try { RW.InnenHaus[H.id](o, api); } catch (e) { console.warn('Innenraum', H.id, e); } linear(g); o.end(); if (H.roof) linear(H.roof); g.traverse(m => { if (m.isMesh) m.castShadow = false; });
  }
  /** Farbangaben der Einzelteile in den linearen Farbraum (three.js r128 macht das nicht selbst) */
  function linear(o) { if (o.userData.raw) return; const m = o.material; if (m && !m.userData.lin && !(m.userData.own)) { m.userData.lin = 1; if (m.color && !m.vertexColors) m.color.convertSRGBToLinear(); } o.children.forEach(linear); }
  const api = { daily, confetti, toast, bub, NEON, RB, sh, ch: (t, x, l) => RW.Life.choice(t, x, l), shut: () => C.openPanel(null), roof: (H, base) => { const g = new T.Group(); g.position.set(H.fx, base, H.fz); g.rotation.y = H.ry; A.pride.group.add(g); return [g, kit(H, g, base)]; }, lift, glide, get C() { return C; }, get G() { return G; }, get T() { return T; }, get E() { return E; } };
  function show(H, on) {
    H.on = on; if (!H.built && on) build(H); if (H.g) H.g.visible = on; if (H.bk) H.bk.visible = !on; if (H.roof) H.roof.visible = true; const cut = (arr, l) => { for (const q of l) { const i = arr.indexOf(q); if (i >= 0) arr.splice(i, 1); } };
    if (on) { A.colliders.push(...H.cols); A.inter.push(...H.inter); A.objs = (A.objs || []).concat(H.objs); if (H.poi) A.inter.push(H.pi || (H.pi = { x: H.poi.x, z: H.poi.z, r: 1.9, kind: 'pc', id: H.id, label: '💬 ' + H.name })); } else { cut(A.colliders, H.cols); cut(A.inter, H.inter.concat(H.pi || [])); A.objs = A.objs.filter(q => !H.objs.includes(q)); crew(H, false); }
  }
  async function crew(H, on) {   // Leute im Haus: nur solange man in der Nähe ist
    if (!on) { for (const n of H.crew || []) { n.gone = true; n.fig.dispose(); const i = A.npcs.indexOf(n); if (i >= 0) A.npcs.splice(i, 1); } H.crew = null; return; }
    if (H.crew) return; const me = H.crew = []; for (const f of H.figs.slice(0, [3, 5, 8][E.q])) { const gy = /^gym:/.test(f.m), fig = gy ? await E.kit.make({ people: f.m.slice(4), sport: 'gym', size: f.size }) : await RW.People.make(f.m, { anim: f.anim, size: f.size }); if (gy && fig) { fig.play(f.anim, { fade: 0 }); RW.Sport.hanteln(fig, f.anim); } if (!fig) continue; if (H.crew !== me) { fig.dispose(); return; } const [x, z] = H.W(f.x, f.z), n = { fig, pos: new T.Vector3(x, 0, z), ry: H.ry + f.rot * DEG, kind: 'innen', name: f.name || 'Gast', lines: f.lines || ['Schön hier drin, oder?'], wait: 0 }; fig.root.position.set(x, f.y + .045, z); fig.root.rotation.y = n.ry; A.group.add(fig.root); A.npcs.push(n); me.push(n); if (f.anim === 'sit') { n.seatY = f.y; } }
  }
  let acc = 0, cur = null, L3 = [];
  function tick(dt) {
    if (!A || !G.player) return; const p = G.player.pos, out = G.area && G.area.id === 'city'; roofTick(dt);
    acc -= dt; if (acc <= 0) { acc = .25; let one = false; const R = [9, 15, 22][E.q]; cur = null; for (const H of list) { const d = out ? Math.hypot(Math.max(H.x0 - p.x, 0, p.x - H.x1), Math.max(H.z0 - p.z, 0, p.z - H.z1)) : 1e9; if (!H.on && d < R && (H.built || !one)) { if (!H.built) one = true; show(H, true); } else if (H.on && d > R + 5) show(H, false); if (H.on) { if (d < 7 && !G.up) crew(H, true); else if (d > 16 && H.crew) crew(H, false); } if (d === 0 && !G.up) cur = H; }
      const inD = cur ? { h: cur.H, H: cur } : null; if ((inD && inD.H) !== (G.indoor && G.indoor.H)) { G.indoor = inD; if (inD) { const s = S.innen || (S.innen = {}); s.n = s.n || []; if (!s.n.includes(cur.id)) { s.n.push(cur.id); C.save(); } $('area').textContent = '🚪 ' + cur.name; } else if (G.zone) $('area').textContent = (G.zone.icon || '📍') + ' ' + G.zone.name; } }
    for (const H of list) { if (!H.on) { if (H.open) { H.open = 0; doors(H); } continue; } const [dx, dz] = H.W(H.dx, 0), near = Math.hypot(dx - p.x, dz - p.z) < 3.2, t = near ? 1 : 0; if (H.open !== t) { H.open += Math.sign(t - H.open) * Math.min(Math.abs(t - H.open), dt * 2.6); doors(H); } }
    if (cur || G.up) for (const f of (G.up ? byId.wolke : cur).up) f(G.t, dt); else for (const H of list) if (H.on) { const [x, z] = H.W(0, 0); if (Math.hypot(x - p.x, z - p.z) < 12) for (const f of H.up) f(G.t, dt); }
    const lh = G.up ? null : cur || nearest(p); L3.forEach((l, i) => { const want = lh && (cur || E.q) ? (cur ? .75 : .45) : 0; l.intensity += (want - l.intensity) * Math.min(1, dt * 5); if (lh && l.userData.H !== lh) { l.userData.H = lh; const [x, z] = lh.W(i ? lh.fw * .24 : -lh.fw * .24, i ? -lh.dp * .58 : -lh.dp * .3); l.position.set(x, Math.min(lh.H - .5, 4.4), z); l.color.set((lh.light || [lh.neon, '#ffd9a8'])[i] || '#ffd9a8'); } });
  }
  const $ = id => document.getElementById(id);
  function nearest(p) { let b = null, bd = 14; for (const H of list) if (H.on) { const [x, z] = H.W(0, -H.dp / 2), d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; b = H; } } return b; }
  function doors(H) { for (const m of H.leaf) { const p = H.W(H.dx + m.userData.q * (.6 + H.open * 1.1), -.08); m.position.set(p[0], 1.5, p[1]); } }

  // ---------------------------------------------------------------- Skybar: Aufzug, Dach, Gleitschirm
  const TOP = 34.42; let wing = null;
  function lift(up) { const H = byId.wolke, p = G.player, f = $('fade'); f.classList.add('on'); C.sfx(up ? 520 : 380); setTimeout(() => { if (up) { G.up = { x0: H.x0 + .4, x1: H.x1 - .4, z0: H.z0 + .4, z1: H.z1 - .4 }; const [x, z] = H.W(0, -4.4); p.pos.set(x, 0, z); p.y = TOP; p.vy = 0; p.ry = H.ry; G.cam.yaw = H.ry + Math.PI; if (!S.innen.sky) { S.innen.sky = 1; C.spark(10, 'Über den Dächern der Stadt'); } } else { G.up = null; const [x, z] = H.W(0, -H.dp + 3.2); p.pos.set(x, 0, z); p.y = 0; p.vy = 0; p.ry = H.ry; G.cam.yaw = H.ry + Math.PI; } G.cam.cx = p.pos.x; G.cam.cz = p.pos.z; G.cam.cy = p.y + 1.5; acc = 0; f.classList.remove('on'); C.renderCmd(); }, 420); }
  function glide() { const H = byId.wolke, p = G.player, [x, z] = H.W(0, 2.2); G.up = null; p.pos.set(x, 0, z); p.y = TOP + 1; p.vy = 1; p.ry = H.ry; G.glide = true; if (!wing) { wing = new T.Group(); const g = new T.CylinderGeometry(3, 3, 1.6, 24, 1, true, -.75, 1.5); g.rotateX(Math.PI / 2); NEON.forEach((c, i) => { const q = new T.CylinderGeometry(3, 3, 1.6, 4, 1, true, -.75 + i * .25, .25); q.rotateX(-Math.PI / 2); wing.add(new T.Mesh(q, new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: .6 }))); }); for (const s of [-1, 1]) { const l = new T.Mesh(new T.CylinderGeometry(.012, .012, 2.6, 4), new T.MeshBasicMaterial({ color: '#ffffff' })); l.position.set(s * .8, 1.5, 0); l.rotation.z = -s * .55; wing.add(l); } } A.group.add(wing); wing.visible = true; toast('🪂 Lenk mit der Laufrichtung – gleite, so weit du kommst!', 3600); C.renderCmd(); }
  function roofTick(dt) { if (!G.glide) return; const p = G.player; p.vy = Math.max(p.vy, -2.6); p.pos.x += Math.sin(p.ry) * 5.5 * dt; p.pos.z += Math.cos(p.ry) * 5.5 * dt; wing.position.set(p.pos.x, p.y + .9, p.pos.z); wing.rotation.set(0, p.ry, Math.sin(G.t * 2) * .06); if (p.y <= .05 || G.drive || !G.area || G.area.id !== 'city') { G.glide = false; wing.visible = false; C.sfx(300); if (daily('glide', 6, 'Sauber gelandet')) confetti(2); if (RW.Szene) RW.Szene.check(); } }

  function start(a) {   // nach dem Bau des Viertels
    A = a; const g0 = a.groundAt; a.groundAt = (x, z) => G.up && x > G.up.x0 - 1 && x < G.up.x1 + 1 && z > G.up.z0 - 1 && z < G.up.z1 + 1 ? TOP : g0 ? g0(x, z) : 0;
    for (let i = 0; i < 2; i++) { const l = new T.PointLight('#ffd9a8', 0, 15, 1.4); l.userData.first = 1; l.position.set(-111, 3, 120); a.group.add(l); L3.push(l); }
  }
  function act(it) { if (it.kind !== 'innen') return false; it.fn(); return true; }
  RW.Innen = { get list() { return list; }, init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; S = C.S; if (!S.innen) S.innen = {}; }, shell, backs, start, tick, act, TALL, list, byId, build, show, count: () => ((S.innen || {}).n || []).length, inner: id => byId[id] && byId[id].poi, _: { lift, glide } };
})(typeof window !== 'undefined' ? window : globalThis);
