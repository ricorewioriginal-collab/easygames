/* STURMKIEL – Rennspiel: Segelgleiter jagen über gekippte Landschaften (gedrehte Bodenfläche wie zur 16-Bit-Zeit, in Breitbild). */
(function () {
  'use strict';
  const { W, H, P, txt } = RS, SZ = 1024, HOR = 92;
  const TR = [
    { n: 'Salzspiegel', laps: 5, pts: [[200, 512], [210, 260], [400, 150], [620, 200], [820, 180], [880, 380], [760, 540], [840, 760], [660, 880], [440, 800], [300, 860], [190, 720]], w: 46, c: { a: '#cfae86', b: '#c3a079', road: '#5f9fae', road2: '#5594a4', edge: '#ffffff', edge2: '#e2674a' }, sky: ['#3a77b8', '#8fd0e0', '#ffe9c4'], hill: '#c98f78', ob: 'fels' },
    { n: 'Nordlichtbucht', laps: 5, pts: [[160, 560], [170, 330], [330, 180], [520, 260], [560, 440], [700, 470], [760, 260], [890, 220], [900, 480], [860, 740], [680, 860], [520, 700], [380, 700], [300, 870], [180, 800]], w: 43, c: { a: '#a9c8e6', b: '#9abcdd', road: '#5c86c9', road2: '#527bbd', edge: '#ffffff', edge2: '#46e0b0' }, sky: ['#070b2a', '#143a66', '#2fa58c'], hill: '#1f3a6a', ob: 'eis', aurora: 1 },
    { n: 'Laternenwald', laps: 5, pts: [[150, 500], [220, 300], [180, 160], [400, 130], [480, 300], [640, 340], [700, 160], [880, 170], [900, 380], [740, 500], [880, 640], [840, 860], [620, 820], [560, 620], [400, 600], [360, 820], [180, 840]], w: 41, c: { a: '#2f6b4a', b: '#285f42', road: '#c79a62', road2: '#b98c56', edge: '#ffe08a', edge2: '#7a4a35' }, sky: ['#1b1238', '#4a2a68', '#d0677a'], hill: '#24204a', ob: 'baum' },
    { n: 'Glutkessel', laps: 5, pts: [[180, 600], [130, 400], [260, 250], [220, 110], [440, 140], [500, 330], [640, 220], [820, 130], [920, 300], [780, 420], [900, 580], [820, 720], [900, 900], [700, 880], [640, 660], [460, 640], [420, 880], [240, 880]], w: 38, c: { a: '#4a2028', b: '#3e1a24', road: '#6d6474', road2: '#625a6a', edge: '#ffb03a', edge2: '#c23a28' }, sky: ['#16070f', '#5a1a20', '#ff7a36'], hill: '#2c0f1a', ob: 'glut' }
  ];
  { const NM = [['Korallenriff', 0], ['Silberfjord', 1], ['Glühwürmchenmoor', 2], ['Aschekrone', 3], ['Dünenkamm', 0], ['Eisbärenbucht', 1], ['Herbstallee', 2], ['Drachenschlund', 3]], TI = [['#f0c8b8', '#5aa8b8'], ['#b8c8e8', '#6a78c0'], ['#3a5a58', '#8a9a5a'], ['#383040', '#8a7078'], ['#d8b070', '#a86a4a'], ['#d0e4ee', '#4a9ab0'], ['#a8703a', '#e0c08a'], ['#5a2a1a', '#3a3848']];
    NM.forEach(([n, b], i) => { const r = RS.rng(i * 37 + 3), B = TR[b], N = 11 + (i % 4), pts = []; for (let k = 0; k < N; k++) { const a = k / N * 6.283 + 3.14, q = .55 + r() * .42; pts.push([512 + Math.cos(a) * 400 * q, 512 + Math.sin(a) * 400 * q]); } TR.push(Object.assign({}, B, { n, pts, w: B.w - 2, c: Object.assign({}, B.c, { a: TI[i][0], b: RS.mix(TI[i][0], '#000000', .07), road: TI[i][1], road2: RS.mix(TI[i][1], '#000000', .08) }) })); }); }
  const PIL = [{ n: 'Juna', c: ['#f2c14e', '#d9483b'], v: 1, tu: 1 }, { n: 'Ole', c: ['#4ec9b0', '#1f6f8b'], v: 1.03, tu: .92 }, { n: 'Wanda', c: ['#e86aa6', '#6b3fa0'], v: .97, tu: 1.1 }, { n: 'Tarek', c: ['#8bd450', '#2f7d4f'], v: 1.01, tu: .98 }, { n: 'Fips', c: ['#ff8a3c', '#53307a'], v: .99, tu: 1.05 }, { n: 'Grete', c: ['#d9e2ef', '#48608c'], v: 1.02, tu: .95 }];
  const cache = {};
  function track(i) {
    if (cache[i]) return cache[i]; const D = TR[i], N = 720, path = [], n = D.pts.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    const raw = []; for (let k = 0; k < n * 60; k++) { const s = k / 60 | 0, t = k / 60 - s, q = j => D.pts[(s + j + n) % n]; raw.push([cr(q(-1)[0], q(0)[0], q(1)[0], q(2)[0], t), cr(q(-1)[1], q(0)[1], q(1)[1], q(2)[1], t)]); }
    let len = 0; const cum = [0]; for (let k = 1; k <= raw.length; k++) { const a = raw[k - 1], b = raw[k % raw.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(len); }
    for (let k = 0, j = 0; k < N; k++) { const d = k / N * len; while (cum[j + 1] < d) j++; const a = raw[j], b = raw[(j + 1) % raw.length], t = (d - cum[j]) / (cum[j + 1] - cum[j]); path.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    const c = RS.canvas(SZ, SZ), g = RS.ctx(c), r = RS.rng(i + 3); P.r(g, D.c.a, 0, 0, SZ, SZ);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2) P.r(g, D.c.b, x * 32, y * 32, 32, 32);
    for (let k = 0; k < 900; k++) P.r(g, RS.mix(D.c.b, r() < .5 ? '#ffffff' : '#000000', .16), r() * SZ, r() * SZ, 2 + r() * 5, 2 + r() * 3);
    const nrm = k => { const a = path[(k - 1 + N) % N], b = path[(k + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const quad = (k, m, o1, o2, col) => { const a = path[k % N], b = path[(k + m) % N], na = nrm(k % N), nb = nrm((k + m) % N); g.fillStyle = col; g.beginPath(); g.moveTo(a[0] + na[0] * o1, a[1] + na[1] * o1); g.lineTo(b[0] + nb[0] * o1, b[1] + nb[1] * o1); g.lineTo(b[0] + nb[0] * o2, b[1] + nb[1] * o2); g.lineTo(a[0] + na[0] * o2, a[1] + na[1] * o2); g.fill(); };
    const hw = D.w; g.lineWidth = hw * 2 + 14; g.lineJoin = 'round'; g.strokeStyle = RS.mix(D.c.a, '#000000', .2); g.beginPath(); path.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
    for (let k = 0; k < N; k += 4) quad(k, 5, -hw - 4, hw + 4, (k / 8 | 0) % 2 ? D.c.edge : D.c.edge2); for (let k = 0; k < N; k += 4) quad(k, 5, -hw + 2, hw - 2, (k / 12 | 0) % 2 ? D.c.road : D.c.road2);
    for (let k = 0; k < N; k += 24) quad(k, 8, -1.5, 1.5, RS.mix(D.c.road, '#ffffff', .4));
    for (let a = 0; a < 2; a++) for (let b = 0; b < 12; b++) { const s = hw * 2 / 12; quad(a * 2, 2, -hw + b * s, -hw + (b + 1) * s, (a + b) % 2 ? '#ffffff' : '#1a1426'); }
    const pads = [], gems = [];
    for (let k = 0; k < 7; k++) { const at = (60 + k * 97 + (r() * 30 | 0)) % N, off = (r() - .5) * hw; pads.push({ k: at, off }); for (let j = 0; j < 3; j++) { quad(at + j * 3, 2, off - 13, off + 13, ['#ffe14a', '#ff9a2e', '#ff5a3c'][j]); } }
    for (let k = 0; k < 22; k++) { const at = (24 + k * 32) % N, off = Math.sin(k * 1.9) * hw * .6, q = nrm(at); gems.push({ x: path[at][0] + q[0] * off, y: path[at][1] + q[1] * off, t: 0 }); }
    const obs = []; for (let k = 0; k < 150; k++) { const x = r() * SZ, y = r() * SZ; let m = 1e9; for (let j = 0; j < N; j += 4) m = Math.min(m, Math.hypot(path[j][0] - x, path[j][1] - y)); if (m > hw + 17) obs.push({ x, y, s: .8 + r() * .5 }); }
    const px = new Uint32Array(g.getImageData(0, 0, SZ, SZ).data.buffer);
    const mini = RS.canvas(56, 56), mg = mini.getContext('2d'); mg.lineWidth = 5; mg.strokeStyle = '#120d1c'; mg.beginPath(); path.forEach((p, k) => mg[k ? 'lineTo' : 'moveTo'](p[0] / SZ * 56, p[1] / SZ * 56)); mg.closePath(); mg.stroke(); mg.lineWidth = 2.5; mg.strokeStyle = '#ffffff'; mg.stroke();
    const back = RS.canvas(960, HOR), bg = RS.ctx(back); bg.drawImage(RS.sky(960, HOR, D.sky, 14), 0, 0); if (D.aurora) { for (let x = 0; x < 960; x++) { const h = 26 + Math.sin(x * .0262) * 14 + Math.sin(x * .0785) * 6; bg.globalAlpha = .2; P.r(bg, '#6effc0', x, 34 - h * .4, 1, h); bg.globalAlpha = .1; P.r(bg, '#c08aff', x, 16 - h * .3, 1, h); } bg.globalAlpha = 1; for (let k = 0; k < 80; k++) P.r(bg, '#ffffff', r() * 960, r() * 60, 1, 1); } else { P.e(bg, '#fff3d0', 300, 46, 15); }
    for (let x = 0; x < 960; x++) { const h = 15 + Math.sin(x * 6.283 / 960 * 5) * 7 + Math.sin(x * 6.283 / 960 * 13) * 4 + Math.sin(x * 6.283 / 960 * 31) * 2; P.r(bg, RS.mix(D.hill, D.sky[2], .3), x, HOR - h - 6, 1, 40); P.r(bg, D.hill, x, HOR - h * .55, 1, 40); }
    return cache[i] = { D, path, N, len, nrm, c, px, pads, gems, obs, mini, back, hw };
  }
  // Gleiter als kleines Vieleck-Modell, 24 Blickwinkel vorgezeichnet
  const ships = {};
  function ship(ci) {
    if (ships[ci]) return ships[ci]; const [c1, c2] = PIL[ci].c, out = [];
    for (let a = 0; a < 24; a++) {
      const an = a / 24 * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), pj = (x, y, z) => { const X = x * ca - y * sa, Y = x * sa + y * ca; return [40 + X * 1.55, 62 - Y * .55 - z * 1.45, Y]; };
      const F = [], f = (col, ...p) => { const q = p.map(v => pj(...v)); F.push([q.reduce((s, v) => s + v[2], 0) / q.length, col, q.flatMap(v => [v[0], v[1]])]); };   // y = vorn
      const dk = RS.mix(c2, '#000000', .3), li = RS.mix(c1, '#ffffff', .3);
      for (const s of [-1, 1]) { f(dk, [s * 13, -11, 0], [s * 17, -11, 0], [s * 17, 13, 0], [s * 13, 13, 0]); f(c2, [s * 17, -11, 0], [s * 17, -11, 5], [s * 16, 15, 4], [s * 17, 13, 0]); f(c1, [s * 12, -11, 5], [s * 17, -11, 5], [s * 16, 15, 4], [s * 13, 15, 4]); f(dk, [s * 12, -11, 0], [s * 17, -11, 0], [s * 17, -11, 5], [s * 12, -11, 5]); }
      f(c2, [-13, -4, 5], [13, -4, 5], [11, 4, 5], [-11, 4, 5]); f(c1, [-7, -12, 5], [7, -12, 5], [0, 19, 5]); f(dk, [-7, -12, 5], [7, -12, 5], [6, -10, 11], [-6, -10, 11]); f(li, [-6, -10, 11], [6, -10, 11], [0, 14, 6]); f(c2, [6, -10, 11], [7, -12, 5], [0, 19, 5], [0, 14, 6]); f(RS.mix(c2, c1, .3), [-6, -10, 11], [-7, -12, 5], [0, 19, 5], [0, 14, 6]);
      F.sort((m, n) => n[0] - m[0]);
      out.push(RS.mk(80, 80, g => { const hd = pj(0, -4, 17), m0 = pj(0, 1, 8), m1 = pj(0, -2, 37), b0 = pj(0, -17, 13); F.forEach(q => P.p(g, q[1], q[2])); P.e(g, '#f3c9a0', hd[0], hd[1] + 1, 4.4); P.e(g, c2, hd[0], hd[1] - 1, 4.6, 3.4); P.p(g, li, [m0[0], m0[1] - 4, m1[0], m1[1], b0[0], b0[1]]); const q1 = pj(5, -9, 24); P.p(g, c1, [m0[0], m0[1] - 4, m1[0], m1[1], q1[0], q1[1]]); P.l(g, '#5a3a30', m0[0], m0[1], m1[0], m1[1], 2); P.r(g, c2, m1[0], m1[1] - 3, 7, 4); }));
    }
    return ships[ci] = out;
  }
  let obA = {};
  const obst = k => obA[k] || (obA[k] = k === 'baum' ? RS.mk(60, 92, g => { P.r(g, '#4a3040', 27, 56, 7, 36); P.p(g, '#1f5a48', [6, 66, 30, 22, 54, 66]); P.p(g, '#2f7a58', [12, 44, 30, 4, 48, 44]); P.e(g, '#ffd86b', 45, 58, 5, 6); P.r(g, '#7a4a35', 43, 50, 5, 2); }) : k === 'eis' ? RS.mk(60, 70, g => { P.p(g, '#9fd4f2', [6, 70, 20, 20, 32, 70]); P.p(g, '#d8f2ff', [22, 70, 36, 4, 54, 70]); P.p(g, '#7fb6e0', [40, 70, 36, 4, 54, 70]); }) : k === 'glut' ? RS.mk(60, 66, g => { P.p(g, '#3a2630', [4, 66, 16, 24, 30, 10, 46, 30, 56, 66]); P.l(g, '#ff8a3c', 30, 14, 24, 40, 3); P.l(g, '#ffd24a', 24, 40, 34, 62, 3); }) : RS.mk(60, 54, g => { P.p(g, '#c98f78', [4, 54, 12, 20, 28, 6, 46, 16, 56, 54]); P.p(g, '#a86e5e', [30, 54, 34, 14, 46, 16, 56, 54]); }));
  const floor = {}; function floorDraw(g, T, x, y, an, cam, hz) {
    if (!floor.c) { floor.c = RS.canvas(W, H - 60); floor.g = RS.ctx(floor.c); floor.im = floor.g.createImageData(W, H - 60); floor.b = new Uint32Array(floor.im.data.buffer); }
    const b = floor.b, tx = T.px, ca = Math.cos(an), sa = Math.sin(an), f = 260, h = H - hz, a = T.D.c.a, base = (() => { const q = RS.hex(RS.mix(a, T.D.sky[2], .5)); return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; })();
    for (let r = 0; r < h; r++) { const z = cam * f / (r + 3.5), dx = z / f; let u = x + ca * z + sa * dx * W / 2, v = y + sa * z - ca * dx * W / 2; const du = -sa * dx, dv = ca * dx; let o = r * W; const far = z > 640;
      for (let c = 0; c < W; c++, o++, u += du, v += dv) { b[o] = far || u < 0 || v < 0 || u >= SZ || v >= SZ ? base : tx[(v | 0) * SZ + (u | 0)]; } }
    floor.g.putImageData(floor.im, 0, 0, 0, 0, W, h); g.drawImage(floor.c, 0, 0, W, h, 0, hz, W, h);
  }
  function start(o, api) {
    const cup = o.cup, ti = cup ? cup.i : o.tr, T = track(ti), N = T.N, parts = new RS.Parts(), lvl = o.lvl === undefined ? 1 : o.lvl, SPD = [.86, .95, 1.03][lvl];
    const mine = RS.load('sk.pil', 0) % PIL.length, order = [0, 1, 2, 3, 4, 5].filter(i => i !== mine); order.push(mine);
    const cars = order.map((pi, i) => { const k = (N - 10 - (order.length - 1 - (order.length - 1 - i)) * 5 + N) % N, q = T.nrm(k), off = (i % 2 ? 1 : -1) * T.hw * .45, nx = T.path[(k + 3) % N], p = T.path[k]; return { pi, x: p[0] + q[0] * off, y: p[1] + q[1] * off, a: Math.atan2(nx[1] - p[1], nx[0] - p[0]), v: 0, k, lap: 0, prog: -(N - k), gust: 0, boost: 0, drift: 0, dd: 0, off: off * .8, me: pi === mine, skill: pi === mine ? 1 : 1 - .018 * i + .0, hit: 0, lapT: [], fin: 0 }; });
    const me = cars.find(c => c.me); let t = -200, lapStart = 0, best = 1e9, camA = me.a, shake = 0, lean = 0, wrong = 0, endT = 0; const laps = T.D.laps;
    const rank = c => 1 + cars.filter(o => o !== c && ((o.fin && !c.fin) || (o.fin && c.fin && o.fin < c.fin) || (!o.fin && !c.fin && o.prog > c.prog))).length;
    const step = I => {
      t++; parts.up(); if (shake > 0) shake--; if (t < 0) { if (t === -180 || t === -120 || t === -60) RS.S.fx('count'); return; } if (t === 0) RS.S.fx('go');
      for (const c of cars) {
        let st = 0, wantB = false;
        if (c.me && !c.fin) { st = (I.right ? 1 : 0) - (I.left ? 1 : 0); wantB = I.aP || I.upP; if (I.l) st = -1; if (I.r) st = 1; if (I.xP && c.gust >= .5) { c.gust -= .5; RS.S.fx('steam'); shake = 5; parts.burst(W / 2, 200, 26, ['#fff', '#bfefff'], 5, 26); for (const q of cars) if (q !== c && Math.hypot(q.x - c.x, q.y - c.y) < 62) { q.v *= .35; q.boost = 0; } } if (I.y) c.v *= .955; if (I.b || I.down || I.l || I.r) { if (!c.drift && st) c.drift = st; } else if (c.drift) { if (c.dd > 45) { c.boost = Math.max(c.boost, c.dd > 95 ? 60 : 32); RS.S.fx('boost'); } c.drift = 0; c.dd = 0; } }
        else { const la = 16 + c.v * 5 | 0, tk = (c.k + la) % N, q = T.nrm(tk), w = Math.sin(t * .006 + c.pi * 2) * T.hw * .25, tx = T.path[tk][0] + q[0] * (c.off * .7 + w), ty = T.path[tk][1] + q[1] * (c.off * .7 + w); let d = Math.atan2(ty - c.y, tx - c.x) - c.a; d = Math.atan2(Math.sin(d), Math.cos(d)); st = RS.clamp(d * 5, -1, 1); wantB = c.gust >= 1 && Math.abs(d) < .1 && Math.random() < .015; }
        const pl = PIL[c.pi], dst = Math.hypot(T.path[c.k][0] - c.x, T.path[c.k][1] - c.y), off = dst > T.hw + 6;
        let max = 3.05 * pl.v * (c.me ? 1 : SPD * c.skill * RS.clamp(1 + (me.prog - c.prog) / 2600, .93, 1.07)); if (off && !c.boost) max *= .52; if (c.boost > 0) { c.boost--; max *= 1.42; } if (c.fin) max *= .8; if (c.drift) max *= .94;
        c.v += (max - c.v) * (c.v > max ? .05 : c.boost ? .09 : .018); const tr = .034 * pl.tu * (c.drift ? 1.35 : 1) * Math.min(1, c.v / 1.2);
        if (c.drift) { c.dd++; c.a += (c.drift * .55 + st * .6) * tr; if (c.me && c.dd % 3 === 0) parts.add(W / 2 + (c.drift > 0 ? -30 : 30), 236, -c.drift * 2, -1, 18, c.dd > 95 ? '#ff6ad5' : c.dd > 45 ? '#ffd24a' : '#ffffff', 4); } else c.a += st * tr;
        if (wantB && c.gust >= 1 && !c.fin) { c.gust--; c.boost = 75; if (c.me) { RS.S.fx('boost'); shake = 6; } }
        if (c.me) lean += (st + (c.drift || 0) * .8 - lean) * .14;
        c.x = RS.clamp(c.x + Math.cos(c.a) * c.v, 6, SZ - 6); c.y = RS.clamp(c.y + Math.sin(c.a) * c.v, 6, SZ - 6); if (c.hit > 0) c.hit--;
        let bk = c.k, bd = 1e9; for (let j = -10; j <= 14; j++) { const k = (c.k + j + N) % N, d = Math.hypot(T.path[k][0] - c.x, T.path[k][1] - c.y); if (d < bd) { bd = d; bk = k; } }
        if (bd > 150) { const p = T.path[bk], q = T.path[(bk + 3) % N]; c.x = p[0]; c.y = p[1]; c.a = Math.atan2(q[1] - p[1], q[0] - p[0]); c.v = .5; }
        let dk = bk - c.k; if (dk < -N / 2) dk += N; if (dk > N / 2) dk -= N; c.prog += dk; c.k = bk; if (c.me) { wrong = dk < 0 || (Math.cos(c.a - Math.atan2(T.path[(bk + 3) % N][1] - T.path[bk][1], T.path[(bk + 3) % N][0] - T.path[bk][0])) < -.3) ? wrong + 1 : 0; }
        const lp = Math.floor(c.prog / N); if (lp > c.lap && c.prog > 0) { c.lap = lp; if (c.me) { const lt = t - lapStart; lapStart = t; c.lapT.push(lt); best = Math.min(best, lt); if (lp < laps) { RS.S.fx('power'); if (lp === laps - 1) { RS.S.play('sturm', true); api.toast('Letzte Runde!'); } } } if (lp >= laps && !c.fin) { c.fin = t; if (c.me) { RS.S.play(null); RS.S.fx(rank(c) <= 3 ? 'win' : 'lose'); endT = 1; } } }
        for (const p of T.pads) if (Math.abs(((c.k - p.k - 4 + N * 1.5) % N) - N / 2) < 5) { const q = T.nrm(p.k + 4 < N ? p.k + 4 : 0), cx = T.path[(p.k + 4) % N]; if (Math.hypot(cx[0] + q[0] * p.off - c.x, cx[1] + q[1] * p.off - c.y) < 17 && c.boost < 30) { c.boost = 50; if (c.me) { RS.S.fx('boost'); shake = 5; } } }
        for (const m of T.gems) if (m.t < t - 300 || m.t === 0 || m.t > t) if (Math.hypot(m.x - c.x, m.y - c.y) < 11) { m.t = t; c.gust = Math.min(3, c.gust + .5); if (c.me) RS.S.fx('gear', c.gust * 2); }
        if (off) for (const q of T.obs) if (Math.hypot(q.x - c.x, q.y - c.y) < 9) { const an = Math.atan2(c.y - q.y, c.x - q.x); c.x += Math.cos(an) * 5; c.y += Math.sin(an) * 5; if (c.v > 1 && c.me) { RS.S.fx('heavy'); shake = 12; } c.v *= .35; }
      }
      for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) { const a = cars[i], b = cars[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 13) { const k = (13 - d) / 2; a.x -= dx / d * k; a.y -= dy / d * k; b.x += dx / d * k; b.y += dy / d * k; if ((a.me || b.me) && !a.hit) { RS.S.fx('hit'); a.hit = b.hit = 20; } } }
      let da = me.a - camA; da = Math.atan2(Math.sin(da), Math.cos(da)); camA += da * .16;
      if (endT && ++endT > 150) fin();
    };
    const fin = () => {
      const r = rank(me), rec = RS.load('sk', {}), k = 't' + ti, tot = me.fin; const nb = !rec[k] || tot < rec[k]; if (nb) rec[k] = tot; if (!rec['l' + ti] || best < rec['l' + ti]) rec['l' + ti] = best; rec['p' + ti] = Math.min(r, rec['p' + ti] || 9); 
      const lines = [['Platz', r + '. von 6'], ['Zeit', tm(tot)], ['Beste Runde', tm(best)]]; let next = null, title = r === 1 ? 'Sieg auf ganzer Linie!' : r <= 3 ? 'Auf dem Treppchen!' : 'Nur Gegenwind …', finale = '';
      if (cup) { const PT = [10, 7, 5, 3, 2, 1]; const s = cup.s || {}; const done = cars.slice().sort((a, b) => rank(a) - rank(b)); done.forEach((c, i) => s[c.pi] = (s[c.pi] || 0) + PT[i]); const tab = Object.keys(s).sort((a, b) => s[b] - s[a] || (b == mine) - (a == mine)); lines.push(['Pokalstand', tab.slice(0, 3).map(p => PIL[p].n + ' ' + s[p]).join(' · ')]); if (cup.i % 4 < 3) next = { cup: { i: cup.i + 1, s, c: cup.c }, lvl }; else { const cr = tab.indexOf(String(mine)) + 1; title = cr === 1 ? 'Du gewinnst den Pokal!' : 'Pokal: Platz ' + cr; { const ck = 'c' + ((cup.c || 0) * 10) + lvl, k0 = cup.c ? ck : 'c' + lvl; rec[k0] = Math.min(cr, rec[k0] || 9); } if (cr === 1) finale = 'Vier Strecken, ein Pokal – und dein Segel hängt ab heute über der Hafenbar.'; } }
      RS.save('sk', rec); api.end({ win: r <= 3, title, stars: r === 1 ? 3 : r === 2 ? 2 : r === 3 ? 1 : 0, lines, best: nb, next, nextLabel: 'Nächstes Rennen', finale });
    };
    const tm = v => { const s = v / 60; return (s / 60 | 0) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };
    const draw = g => {
      const hz = HOR - 14, cam = 26, dist = 46, cx = me.x - Math.cos(camA) * dist, cy = me.y - Math.sin(camA) * dist, ca = Math.cos(camA), sa = Math.sin(camA), sh = shake && RS.opts.shake ? (Math.random() - .5) * shake * .5 : 0;
      const bo = ((camA / 6.2832 * 960) % 960 + 960) % 960; for (let x = -bo; x < W; x += 960) g.drawImage(T.back, Math.round(x), hz - HOR);
      floorDraw(g, T, cx, cy, camA, cam, hz); g.globalAlpha = .25; P.r(g, T.D.sky[2], 0, hz, W, 5); g.globalAlpha = .12; P.r(g, T.D.sky[2], 0, hz + 5, W, 8); g.globalAlpha = 1;
      const L = [], pj = (x, y) => { const dx = x - cx, dy = y - cy, z = dx * ca + dy * sa, s = -dx * sa + dy * ca; return z < 12 || z > 460 ? null : { x: W / 2 + s / z * 260, y: hz + cam * 260 / z - 3.5, k: 46 / z, z }; };
      for (const q of T.obs) { const p = pj(q.x, q.y); if (p && p.x > -60 && p.x < W + 60) L.push([p, 0, q]); } for (const m of T.gems) if (m.t === 0 || m.t > t || m.t < t - 300) { const p = pj(m.x, m.y); if (p) L.push([p, 1, m]); } for (const c of cars) if (!c.me) { const p = pj(c.x, c.y); if (p) L.push([p, 2, c]); } const mp = pj(me.x, me.y); L.push([mp, 3, me]); L.sort((a, b) => b[0].z - a[0].z);
      for (const [p, k, q] of L) {
        if (k === 0) { const im = obst(T.D.ob), w = im.width * p.k * 1.5 * q.s, h = im.height * p.k * 1.5 * q.s; g.drawImage(im, Math.round(p.x - w / 2), Math.round(p.y - h + 2), Math.round(w), Math.round(h)); }
        else if (k === 1) { const s = 11 * p.k, b = p.y - 14 * p.k - Math.sin(t * .1 + q.x) * 3 * p.k; if (s > 2) RS.glow(g, p.x, b, 16, '#6ff0ff', .5); P.p(g, '#e8ffff', [p.x, b - s, p.x + s * .7, b, p.x, b + s, p.x - s * .7, b]); P.p(g, '#3ac0e8', [p.x, b - s, p.x + s * .7, b, p.x, b + s]); }
        else { let rel = camA - q.a + (k === 3 ? -lean * .32 : 0), ix = Math.round(rel / 6.2832 * 24); ix = ((ix % 24) + 24) % 24; const im = ship(q.pi)[ix], w = Math.round(80 * p.k), bob = Math.sin(t * .15 + q.pi) * 1.5 * p.k; g.globalAlpha = .35; P.e(g, '#000000', p.x, p.y, 24 * p.k, 5 * p.k); g.globalAlpha = 1; if (q.boost) { RS.glow(g, p.x, p.y - 8 * p.k, Math.max(4, 34 * p.k | 0), '#ff9a3c', .9); if (k === 3) for (let i = 0; i < 2; i++) parts.add(p.x + (i ? 20 : -20), p.y - 4, (Math.random() - .5) * 2, 2, 14, '#ffd24a', 4); } g.drawImage(im, Math.round(p.x - w / 2 + (k === 3 ? sh : 0)), Math.round(p.y - w * .82 + bob), w, w); if (k === 2 && p.k > .22 && p.k < 1.2) txt(g, PIL[q.pi].n, p.x, p.y - 58 * p.k - 8, '#ffffff', .5); }
      }
      parts.draw(g); if (me.boost) { g.globalAlpha = .5; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, r = 150 + Math.random() * 90; P.l(g, '#ffffff', W / 2 + Math.cos(a) * r, 130 + Math.sin(a) * r * .6, W / 2 + Math.cos(a) * (r + 30), 130 + Math.sin(a) * (r + 30) * .6, 1); } g.globalAlpha = 1; }
      const r = rank(me); txt(g, r + '.', 12, 10, ['#ffd24a', '#e8eefc', '#ffb27a'][r - 1] || '#ffffff', 0, 4); txt(g, 'Runde ' + Math.min(laps, Math.max(1, me.lap + 1)) + '/' + laps, W - 34, 10, '#ffffff', 1); txt(g, tm(Math.max(0, me.fin || t)), W - 34, 22, '#ffe9a8', 1);
      for (let i = 0; i < 3; i++) RS.bar(g, 12 + i * 26, 46, 23, 7, me.gust - i, '#58d6f8'); txt(g, 'Böe', 12, 56, '#bfefff'); txt(g, Math.round(me.v * 62) + ' km/h', W - 12, H - 16, '#ffffff', 1);
      g.globalAlpha = .9; g.drawImage(T.mini, W - 68, 38); g.globalAlpha = 1; for (const c of cars) P.r(g, c.me ? '#ffe14a' : PIL[c.pi].c[1], W - 68 + c.x / SZ * 56 - 2, 38 + c.y / SZ * 56 - 2, c.me ? 4 : 3, c.me ? 4 : 3);
      if (t < 0) { txt(g, T.D.n, W / 2, 26, '#ffffff', .5, 2); const n = Math.ceil(-t / 60); if (n <= 3) txt(g, n, W / 2, 104, '#ffd24a', .5, 6); } else if (t < 50) txt(g, 'LOS!', W / 2, 100, '#8bff9a', .5, 6); if (wrong > 40 && t % 30 < 18) txt(g, 'FALSCHE RICHTUNG', W / 2, 90, '#ff6a5a', .5, 2); if (me.fin) txt(g, 'ZIEL! ' + r + '. PLATZ', W / 2, 90, '#ffe14a', .5, 3);
    };
    return { update: I => step(I.p[0]), draw, dbg: { me, cars, T, get t() { return t; }, auto() { me.me = false; } } };
  }
  RS.games.push({
    id: 'sturm', title: 'STURMKIEL', sub: 'Segel hart am Wind', genre: 'Rennspiel', col: ['#6fd6e8', '#2a3f8c'], music: 'sturm',
    help: ['Dein Segelgleiter fährt von allein – du lenkst mit links und rechts.', '{A} oder hoch: Böe zünden (Schub), sobald ein blaues Feld voll ist. Blaue Kristalle füllen die Böen.', '{B} oder runter halten und lenken: driften. Nach gelben oder rosa Funken loslassen gibt Schub.', '{X} kostet ein halbes Feld: Der Windstoß bremst alle Gleiter in deiner Nähe. {Y} bremst.', '{L} und {R} driften direkt nach links oder rechts.', 'Leuchtstreifen auf der Bahn beschleunigen, neben der Bahn wirst du langsam.'],
    tips: ['Rosa Drift-Funken geben fast doppelt so langen Schub wie gelbe.', 'Hebe eine Böe für den Moment auf, in dem du neben die Bahn gerätst.', 'Im Pokal zählt jeder Platz: 10, 7, 5, 3, 2 und 1 Punkt.'],
    options() { const p = RS.load('sk.pil', 0) % PIL.length; return [{ label: 'Pilot: ' + PIL[p].n, sub: PIL[p].v > 1.005 ? 'schnell, lenkt träger' : PIL[p].v < .995 ? 'wendig, etwas langsamer' : 'ausgewogen', act() { RS.save('sk.pil', (p + 1) % PIL.length); } }]; },
    items() { const r = RS.load('sk', {}), L = ['Leicht', 'Normal', 'Schwer'], s = l => r['c' + l] ? Math.max(0, 4 - r['c' + l]) : 0; const t = v => v ? 'Rekord ' + (v / 3600 | 0) + ':' + ((v / 60) % 60).toFixed(2).padStart(5, '0') : 'Einzelrennen'; return [0, 1, 2].flatMap(c => [0, 1, 2].map(l => { const k = c ? 'c' + (c * 10) + l : 'c' + l; return { label: ['Windpokal', 'Sturmpokal', 'Orkanpokal'][c] + ' – ' + L[l], sub: r[k] ? 'Bester Platz: ' + r[k] : '4 Rennen', stars: r[k] ? Math.max(0, 4 - r[k]) : 0, opts: { cup: { i: c * 4, s: {}, c }, lvl: l } }; })).concat(TR.map((d, i) => ({ label: d.n, sub: t(r['t' + i]), stars: r['p' + i] ? Math.max(0, 4 - r['p' + i]) : 0, opts: { tr: i, lvl: 1 } }))); },
    start, cover(g, t) { const T = track(0), a = Math.sin(t * .006) * .5 - 1.5, bo = ((a / 6.2832 * 960) % 960 + 960) % 960; for (let x = -bo; x < W; x += 960) g.drawImage(T.back, Math.round(x), 0); floorDraw(g, T, 205, 560 - (t * .6) % 200, a, 26, HOR); g.save(); g.globalAlpha = .35; P.e(g, '#000', 240, 232, 60, 12); g.restore(); g.drawImage(ship(0)[(Math.round(Math.sin(t * .02) * 1.6) + 24) % 24], 140, 66 + Math.round(Math.sin(t * .1) * 2), 200, 200); g.drawImage(ship(1)[23], 340, 84, 74, 74); g.drawImage(ship(2)[1], 70, 92, 60, 60); }
  });
})();
