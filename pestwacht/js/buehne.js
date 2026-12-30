/* Pestwacht · Bühnen: Kampffelder und Siechenhaus aus denselben Bausteinen und Werkstoffen wie die Zuflucht.
 * Gebaut wird in Metern, gezeigt mit Maßstab M (1 Einheit ≈ 1,8 m). */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {}, D = PW.Buehne = { M: 0.56 }; let T;
  const S1 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // Gras, Pflaster, Beiwerk und Lichtstimmung je Gelände
  D.ART = {
    ebene: { gras: .9, st: 0, w: ['busch', 'eiche', 'fels', 'zaun'], c: '#ffb060' }, wald: { gras: .8, st: 0, w: ['tanne', 'eiche', 'tanne', 'busch'], c: '#ffb060' }, sumpf: { gras: .55, st: 0, w: ['tot', 'busch', 'tot', 'fels'], c: '#8fe0c8' }, gebirge: { gras: .25, st: .3, w: ['fels', 'fels', 'tanne', 'gross'], c: '#ffb060' },
    ruinen: { gras: .3, st: .8, w: ['ruine', 'saeule', 'tot', 'fels'], c: '#ffb060' }, asche: { gras: 0, st: .15, w: ['tot', 'fels', 'ruine', 'tot'], c: '#ff8040' }, frost: { gras: .2, st: .4, w: ['tanne', 'fels', 'gross', 'tanne'], c: '#a8d0ff', kalt: 1 }, glut: { gras: 0, st: .3, w: ['fels', 'tot', 'gross', 'ruine'], c: '#ff5a20' }
  };
  const FORM = {
    busch: B => { B.laub(0, .5, 0, .8, 7, '#8a9a70'); B.stein(.9, 0, .3, .35, 'mauer'); }, eiche: B => B.baum(0, 0, 1.6), tanne: B => B.tanne(0, 0, 1.3), tot: B => B.baum(0, 0, 1.5, true), fels: B => { B.stein(0, .1, 0, 1.1, 'mauer', '#a8a8a8'); B.stein(1.0, 0, .5, .6, 'mauer', '#a0a0a0'); }, gross: B => { B.stein(0, .3, 0, 2.6, 'mauer', '#98989c'); B.stein(2.0, .1, .8, 1.5, 'mauer', '#a0a0a4'); },
    zaun: B => B.zaun(-2, 0, 2, .3, 1), ruine: B => { B.box(0, -.2, 0, 4.6, 2.6, .7, 'mauer', '#a8a4a0', 0, 0, 0, .25, 1); B.box(-1.6, 2.3, 0, 1.4, 1.2, .7, 'mauer', '#a8a4a0', 0, 0, 0, .2, 1); B.steinhaufen(1.6, 1.4, 1, 14); }, saeule: B => { B.dreh(0, -.1, 0, [[.7, 0], [.62, .3], [.5, .4], [.46, 2.7], [.5, 2.9]], 12, 'quader', '#b8b4ac', .06); B.steinhaufen(.9, .8, .7, 8); }
  };
  const mat = o => PW.Stadt.mesh(PW.Bau.neu('leer'), o).material;
  D.feld = function (terr, clear, seed, klein) {
    T = root.THREE; const A = D.ART[terr] || D.ART.ebene, G = new T.Group(), rnd = PW.makeRng('buehne' + terr + seed), N = PW.Bau.rausch, so = rnd() * 90, cx = clear[0] / D.M, cz = clear[1] / D.M, n = klein ? 70 : 120, geo = new T.PlaneGeometry(230, 190, n, Math.round(n * .8)); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, c = new Float32Array(p.count * 3), ab = (x, z) => Math.max(Math.abs(x) - cx, Math.abs(z) - cz, 0), hoch = (x, z) => (N(x * .4 + so, 1, z * .4) - .55) * .16 + S1(0, 24, ab(x, z)) * N(x * .06 + so, 5, z * .06) * 9;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), g = S1(.32, .62, N(x * .11 + so, 3, z * .11)), innen = 1 - S1(cz * .5, cz * 1.2, Math.abs(z)); c[i * 3] = 1; c[i * 3 + 1] = A.st * S1(.35, .6, N(x * .16, 2, z * .16 + so)); c[i * 3 + 2] = A.gras * Math.max(g * (1 - innen * .6), S1(2, 12, ab(x, z)) * .8); p.setY(i, hoch(x, z)); }
    geo.setAttribute('color', new T.BufferAttribute(c, 3)); geo.setAttribute('uvw', new T.BufferAttribute(new Float32Array(p.count * 2), 2)); geo.setAttribute('lay', new T.BufferAttribute(new Float32Array(p.count).fill(6), 1)); geo.computeVertexNormals(); const u = geo.attributes.uvw; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); const bo = new T.Mesh(geo, PW.Stadt.bodenMat()); bo.receiveShadow = true; G.add(bo);
    const M = new T.Matrix4(), Q = new T.Quaternion(), O = new T.Vector3(), Sk = new T.Vector3(), up = new T.Vector3(0, 1, 0), inst = (f, max, sh) => { const B = PW.Bau.neu('b' + seed); f(B); const I = new T.InstancedMesh(B.fertig(), mat(true), max); I.castShadow = sh; I.receiveShadow = true; I.frustumCulled = false; I.count = 0; G.add(I); return I; };
    const W = A.w.map(k => inst(FORM[k], klein ? 26 : 44, true)), stell = (I, x, z, s) => { if (I.count < I.instanceMatrix.count) I.setMatrixAt(I.count++, M.compose(O.set(x, hoch(x, z) - .12, z), Q.setFromAxisAngle(up, rnd() * 6.28), Sk.set(s, s, s))); };
    for (let k = 0; k < (klein ? 100 : 170); k++) { const x = (rnd() - .5) * 190, z = (clear[2] ? -.72 : -.5) * 130 + rnd() * 130; if (Math.abs(x) < cx + 1.5 && Math.abs(z) < cz + 1.5 || clear[2] && z > cz) continue; stell(W[k % W.length], x, z, .75 + rnd() * .7); }
    const gr = inst(B => { for (let i = 0; i < 5; i++) B.laub((i % 3 - 1) * .2, .12, (i % 2) * .3 - .15, .24, 2, A.gras ? '#8a9468' : '#6a625a'); }, klein ? 80 : 200, false); for (let k = 0; k < gr.instanceMatrix.count; k++) stell(gr, (rnd() - .5) * cx * 2.6, (rnd() - .5) * cz * 2.6, .6 + rnd() * .8);
    // Fackeln am Rand
    const F = PW.Bau.neu('fackeln' + seed), li = [-1, 1].map(s => [s * cx * .72, -cz * .92]); li.forEach(q => { F.balken([q[0], 0, q[1]], [q[0], 1.5, q[1]], .12, .12, '#5a4636'); F.fackel(q[0], 1.6, q[1], 0, true); }); G.add(PW.Stadt.mesh(F)); G.licht = li.map(q => ({ x: q[0] * D.M, y: 2 * D.M, z: q[1] * D.M, r: 15 * D.M, c: A.c, k: 1.2 })); G.flammen = li.map(q => [q[0] * D.M, 1.98 * D.M, q[1] * D.M]); G.scale.setScalar(D.M); G.art = A; return G;
  };
  /* Reitpferd (Blick +z, Sattel bei 0,62 Einheiten) */
  D.pferd = function () {
    if (D._pf) return D._pf; const B = PW.Bau.neu('pferd'), F = '#6a4e3a', S = '#2a211c', f = .5, r = (p, n, c) => B.rohr(p.map(q => q.map(v => v * f)), n, 'leinen', c || F);
    r([[0, 1.95, -1.55, .12], [0, 2.0, -1.3, .52], [0, 1.9, -.6, .6], [0, 1.85, .2, .6], [0, 2.0, .85, .56], [0, 2.3, 1.2, .3]], 10); r([[0, 2.0, .9, .46], [0, 2.7, 1.35, .32], [0, 3.25, 1.7, .22], [0, 3.35, 1.85, .2]], 9); r([[0, 3.42, 1.7, .16], [0, 3.36, 1.95, .23], [0, 3.05, 2.35, .16], [0, 2.85, 2.55, .13], [0, 2.8, 2.62, .03]], 8);
    for (const s of [-1, 1]) { r([[s * .09, 3.5, 1.72, .06], [s * .13, 3.78, 1.7, .01]], 5); r([[s * .28, 1.75, .8, .27], [s * .3, 1.15, .85, .13], [s * .3, .62, .78, .1], [s * .3, .2, .8, .08], [s * .3, 0, .86, .14]], 7); r([[s * .28, 1.9, -1.2, .36], [s * .32, 1.25, -1.15, .18], [s * .32, .75, -1.4, .1], [s * .32, .2, -1.28, .08], [s * .32, 0, -1.2, .14]], 7); }
    r([[0, 2.1, -1.72, .1], [0, 1.7, -2.0, .16], [0, .9, -2.05, .03]], 6, S); for (let i = 0; i < 7; i++) r([[0, 3.55 - i * .2, 1.62 - i * .13, .09], [.16, 3.3 - i * .2, 1.5 - i * .13, .02]], 4, S); r([[0, 2.36, -.55, .5], [0, 2.42, -.1, .5], [0, 2.4, .3, .45]], 9, '#4a2f20'); const m = mat(); return (D._pf = { g: B.fertig(), mat: m });
  };
  /* Siechenhaus: Raum mit Betten an den vorgegebenen Plätzen */
  D.ward = function (BEDS) {
    T = root.THREE; const k = 1 / D.M, W = PW.Bau.neu('siechenhaus'), G = new T.Group(), x0 = -5.6 * k, x1 = 5.6 * k, z0 = -3.4 * k, z1 = 3.9 * k, bx = x1 - x0, tz = z1 - z0;
    W.box(0, -.3, (z0 + z1) / 2, bx, .3, tz, 'dielen', '#a89078'); W.box(0, 0, z0 - .2, bx + .8, 1.3, .45, 'mauer', '#b8b4b0', 0, 0, 0, .06, .8); W.box(0, 1.3, z0 - .2, bx + .8, 3.3, .3, 'putz', '#b8ad98'); W.box(x1 + .2, 0, (z0 + z1) / 2, .45, 1.3, tz, 'mauer', '#b8b4b0', 0, 0, 0, .06, .8); W.box(x1 + .2, 1.3, (z0 + z1) / 2, .3, 3.3, tz, 'putz', '#b8ad98');
    for (let i = 0; i <= 6; i++) W.balken([x0 + bx * i / 6, 0, z0 + .1], [x0 + bx * i / 6, 4.6, z0 + .1], .24, .24); W.balken([x0, 4.4, z0 + .12], [x1, 4.4, z0 + .12], .28, .28); W.balken([x0, 1.4, z0 + .06], [x1, 1.4, z0 + .06], .2, .16); for (let i = 0; i < 4; i++) { const z = z0 + tz * (i + .5) / 4; W.balken([x1 - .02, 0, z], [x1 - .02, 4.6, z], .24, .24); }
    [-.75, -.25, .25, .75].forEach(q => { const x = q * bx / 2; W.box(x, 1.7, z0 + .02, 1.5, 1.8, .1, 'balken', '#6a5644'); W.box(x, 1.8, z0 + .06, 1.3, 1.6, .08, 'leinen', '#ffd890'); W.balken([x, 1.8, z0 + .14], [x, 3.4, z0 + .14], .07, .05); W.balken([x - .65, 2.6, z0 + .14], [x + .65, 2.6, z0 + .14], .07, .05); });
    W.regal(x0 + 1.5, z0 + .5, 0, 1.6, 2.1); W.regal(x1 - 1.4, z0 + .5, 0, 1.6, 2.1); W.feuer(x1 - 1.5, .3, .7, 1); W.tisch(-.4, z1 - 1.0, 0, 2.2, 1); W.fass(x1 - .9, z1 - 1.2, 1); W.fass(x1 - 1.9, z1 - .9, .9); W.korb(x0 + 1.0, z1 - .9, '#7f9f5a'); W.sack(x0 + 2.0, z1 - .8, 1); W.box(0, .0, -.1, bx * .8, .03, 1.6, 'leinen', '#4a6a5c');
    for (let i = 0; i < 9; i++) W.laub(x0 + 1.4 + i * (bx - 2.8) / 8, 3.9, z0 + .55, .22, 2, i % 2 ? '#a8b888' : '#b0a0c0'); const lampen = [-.62, 0, .62].map(q => { const x = q * bx / 2; W.ampel(x, 3.0, -.1, 9, 1); return { x: x * D.M, y: 2.9 * D.M, z: 0, r: 10 * D.M, c: '#ffc070', k: 1.15 }; }); const m = PW.Stadt.mesh(W); G.add(m);
    const V = PW.Bau.neu('ward-links'); V.box(x0 - .2, 0, (z0 + z1) / 2, .45, 1.3, tz, 'mauer', '#b8b4b0', 0, 0, 0, .06, .8); V.box(x0 - .2, 1.3, (z0 + z1) / 2, .3, 3.3, tz, 'putz', '#b8ad98'); const wand = PW.Stadt.mesh(V); wand.scale.setScalar(D.M); G.scale.setScalar(D.M);
    const betten = BEDS.map((p, i) => { const B = PW.Bau.neu('bett' + i); B.bett(0, 0, 0, '#6a6458', true); const q = PW.Stadt.mesh(B); q.scale.setScalar(D.M * .98); q.position.set(p[0], 0, p[1]); return q; }); G.licht = lampen.concat([{ x: (x1 - 1.5) * D.M, y: .6, z: .2, r: 6, c: '#ff8030', k: 1.4 }]); return { g: G, wand, betten };
  };
})(typeof window !== 'undefined' ? window : globalThis);
