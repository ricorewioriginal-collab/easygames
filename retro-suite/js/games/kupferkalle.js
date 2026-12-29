/* KUPFERKALLE – Jump'n'Run: ein kleiner Kessel-Roboter, der mit seinem Dampf springt, schwebt und Rost wegbläst. */
(function () {
  'use strict';
  const { W, H, P, mk, spr, txt } = RS, T = 16, ROWS = 20;
  // Streckenbau: g Boden · u/d Stufe hoch/runter · _ Lücke · a Lücke mit Zahnrad-Bogen · m Lücke mit Fahrbühne · s Stacheln · w Wand · p Bühne darüber (Höhe,Länge)
  // b Rostkäfer · f Funkenmotte · r Speirohr · v Dampfventil · c Zahnräder · B Bauplan (auf hoher Bühne) · k Kontrolllampe · X Leuchtfeuer
  const LV = [
    { n: 'Dachgassen', th: 0, s: 'g12 c4 g8 u1 g6 b g6 _3 g8 c3 u2 g7 a4 g9 b p3,5 c3 g8 k d2 g8 s2 g7 f g8 a4 g6 u2 g8 B g8 b b g6 m8 g9 k c4 s3 g8 v g7 u4 g10 b f d3 g8 a5 g8 p3,4 c4 s2 g9 X' },
    { n: 'Uhrturm', th: 0, s: 'g10 c3 w2 g7 b g5 w3 g8 f a4 g6 u3 g7 r g8 s3 g8 k m9 g7 b b g7 v g5 u5 g9 B g8 d3 g8 f f a5 g6 _4 g5 a5 g8 k r g8 s2 g5 s2 g8 b w2 g8 m10 g8 c5 b g9 X' },
    { n: 'Glasgarten', th: 1, s: 'g10 c4 b g9 a5 g5 u2 g5 u2 g6 f g7 s4 g8 k v g6 u4 g8 b b p3,6 c4 g8 _5 g4 a4 g4 _5 g7 r g9 B g9 k d4 g8 m9 g5 m9 g8 f b g8 s3 g6 s3 g8 u2 g7 X' },
    { n: 'Moosmaschine', th: 1, s: 'g9 b g6 w3 g6 w3 g7 f a5 g7 r g8 k u3 g6 b s2 g8 m10 g6 a5 g5 f u3 g7 B g8 v g6 u5 g8 b b g9 k d5 g8 s4 g7 r a5 g4 _5 g4 a5 g8 b f g8 c5 w3 g8 X' },
    { n: 'Frostwerk', th: 2, s: 'g10 c4 f g7 _5 g6 b g7 u2 g6 s3 g6 r g8 k m10 g5 m10 g7 b b g7 a5 g4 u2 g4 a5 g8 v g6 u5 g9 B g8 k f f g8 s4 g7 w3 g7 r g8 a6 g6 b d4 g8 s3 g7 _5 g8 X' },
    { n: 'Eisschlot', th: 2, s: 'g9 f b g8 a6 g5 a6 g7 r g8 w3 g7 s4 g7 k v g5 u5 g7 b m10 g6 f g7 r B g9 a5 g3 a5 g3 a5 g8 k b b s3 g7 s3 g8 u3 g6 m10 g5 m9 g8 f r g8 w3 g7 c5 g9 X' },
    { n: 'Der Große Rost', th: 3, s: 'g34', boss: true }
  ];
  // Zweites Buch: 13 weitere Gebiete aus geprüften Bausteinen, am Ende der Weißglut-Kessel
  [['Hafenkräne', 0], ['Nebelspeicher', 0], ['Orchideenrohr', 1], ['Pilzkessel', 1], ['Rutschwerk', 2], ['Polarturbine', 2], ['Schlackenfeld', 3], ['Gießerei', 3], ['Mondbahnhof', 0], ['Tropendampf', 1], ['Gletscherlok', 2], ['Hochofen Neun', 3], ['Kesselkrone', 3]].forEach(([n, th], i) => {
    const r = RS.rng(i * 71 + 19), B = ['a4 g6', 'a5 g7', '_3 g6 b', 'u2 g7 b', 'd2 g8 c4', 's2 g7', 's3 g8', 'm8 g8', 'm10 g8', 'v g6 u4 g9', 'w2 g7 b', 'g7 f', 'g8 r', 'g8 b b p3,5 c3', 'a5 g4 a4 g7', 'g8 f b', 'u1 g6 s2 g7', 'd3 g9 b']; let s = 'g11 c4', last = -1; const L = 15 + (i >> 1);
    for (let k = 0; k < L; k++) { let q = r() * B.length | 0; if (q === last) q = (q + 5) % B.length; last = q; s += ' ' + B[q]; if (k === (L >> 1)) s += ' g8 k'; if (k === Math.floor(L * .7)) s += ' g10 B'; } LV.push({ n, th, s: s + ' g10 c5 X' });
  });
  LV.push({ n: 'Weißglut', th: 3, s: 'g34', boss: true, hard: 1 });
  const TH = [
    { sky: ['#2b1b4d', '#7a3b6e', '#e8795a', '#ffd28a'], top: '#d9714a', top2: '#8f3b34', in: '#5a3a5c', in2: '#48304e', far: '#5a2f63', mid: '#3a2350', glow: '#ffc46b' },
    { sky: ['#0f3d4a', '#2c7f78', '#9fd6a0', '#f4f2c0'], top: '#6fc05a', top2: '#2f7a48', in: '#5c5038', in2: '#4a4030', far: '#2d766c', mid: '#1d5553', glow: '#d8ff9a' },
    { sky: ['#101d4a', '#2f5fa8', '#8fc7ec', '#f2fbff'], top: '#e8f6ff', top2: '#9cc6e6', in: '#48689a', in2: '#3a5686', far: '#3b69a6', mid: '#274a80', glow: '#b8ecff' },
    { sky: ['#1a0d1e', '#54202c', '#b5432c', '#ff9a4a'], top: '#8c6a5a', top2: '#5d4038', in: '#3c2a30', in2: '#2f2028', far: '#4a1f2a', mid: '#2d141f', glow: '#ff8a3c' }
  ];
  let A = null;
  function art() {
    if (A) return A; A = {};
    const kalle = (pose, k) => mk(30, 30, g => {
      const C = '#e08a4a', D = '#a5522f', by = pose === 'jump' ? 15 : 16 + (k % 2 ? -1 : 0), L = pose === 'run' ? [[-4, 0, 3, -2], [-1, -1, 2, 0], [3, -2, -4, 0], [1, 0, -1, -1]][k] : pose === 'jump' ? [-4, -2, 4, -3] : [-4, 0, 4, 0];
      P.cap(g, '#4b3a5c', 14 + L[0] * .7, by + 6, 13 + L[0], 26 + L[1], 1.4); P.cap(g, '#4b3a5c', 15 + L[2] * .7, by + 6, 15 + L[2], 26 + L[3], 1.4);
      P.r(g, '#6d5a80', 11 + L[0], 26 + L[1], 5, 2); P.r(g, '#6d5a80', 13 + L[2], 26 + L[3], 5, 2);
      P.cap(g, D, 21, by + 1, 27, by - 5, 2.2, 1.6);                       // Tülle
      P.e(g, C, 14, by, 9, 8); P.r(g, D, 6, by + 3, 17, 2);
      P.e(g, '#f6c48a', 10, by - 4, 2.4, 1.6);
      P.r(g, D, 9, by - 9, 11, 2); P.r(g, C, 11, by - 11, 7, 2); P.r(g, '#58d6c8', 13, by - 13, 3, 2);   // Deckel
      P.r(g, '#fff6df', 16, by - 4, 3, 5); P.r(g, '#fff6df', 20, by - 4, 2, 5); P.r(g, '#241a30', 17, by - 3, 2, 3); P.r(g, '#241a30', 21, by - 3, 1, 3);
      if (pose === 'hurt') P.r(g, C, 16, by - 4, 6, 3);
    }, { line: '#2a1420' });
    A.idle = [kalle('idle', 0), kalle('idle', 1)]; A.run = [0, 1, 2, 3].map(k => kalle('run', k)); A.jump = kalle('jump', 0); A.hurt = kalle('hurt', 0);
    A.beetle = [0, 1].map(k => mk(24, 18, g => { for (let i = 0; i < 3; i++) P.l(g, '#3c2430', 6 + i * 5, 12, 4 + i * 5 + (k ? 2 : 0) * (i % 2 ? 1 : -1), 16, 2); P.e(g, '#b3522e', 12, 9, 9, 6); P.r(g, '#7a2f24', 11, 3, 2, 12); P.r(g, '#e39a55', 6, 6, 2, 2); P.r(g, '#e39a55', 16, 8, 2, 2); P.e(g, '#4b2a35', 20, 11, 3, 3); P.r(g, '#ffe27a', 21, 10, 2, 2); }));
    A.moth = [0, 1].map(k => mk(26, 20, g => { const u = k ? -5 : 3; P.p(g, '#ffb347', [12, 10, 2, 8 + u, 5, 14 + u * .4]); P.p(g, '#ffd980', [14, 10, 24, 8 + u, 21, 14 + u * .4]); P.e(g, '#6a3b7a', 13, 11, 3, 5); P.r(g, '#fff', 11, 8, 2, 2); P.r(g, '#fff', 14, 8, 2, 2); }));
    A.pipe = mk(22, 24, g => { P.r(g, '#5c6b86', 5, 8, 12, 16); P.r(g, '#7f92b5', 2, 4, 18, 6); P.r(g, '#c0452f', 8, 12, 6, 4); });
    A.gear = [0, 1, 2, 3].map(k => mk(12, 12, g => { const w = [5, 4, 2, 4][k]; P.e(g, '#ffd24a', 6, 6, w, 4.4); if (k !== 2) { P.r(g, '#ffd24a', 5, 0, 2, 12); P.r(g, '#ffd24a', 6 - w, 5, w * 2, 2); } P.r(g, '#a8641e', 5, 5, k === 2 ? 1 : 2, 2); }));
    A.plan = mk(18, 18, g => { P.r(g, '#4aa8e8', 2, 3, 14, 12); P.r(g, '#dff4ff', 4, 5, 6, 1); P.r(g, '#dff4ff', 4, 8, 9, 1); P.r(g, '#dff4ff', 8, 11, 6, 1); P.r(g, '#fff3d0', 1, 2, 2, 14); P.r(g, '#fff3d0', 15, 2, 2, 14); });
    A.vent = mk(32, 12, g => { P.r(g, '#7d8aa6', 1, 3, 30, 8); for (let i = 0; i < 6; i++) P.r(g, '#2b3145', 4 + i * 4, 4, 2, 5); });
    A.lamp = [0, 1].map(k => mk(16, 36, g => { P.r(g, '#6a5a7a', 7, 10, 3, 26); P.r(g, '#8d7ca0', 4, 33, 9, 3); P.e(g, k ? '#ffe27a' : '#58506c', 8, 7, 5, 6); P.r(g, '#8d7ca0', 5, 0, 7, 2); }));
    A.beacon = mk(50, 84, g => { P.p(g, '#d8c6b0', [14, 84, 18, 30, 32, 30, 36, 84]); P.p(g, '#c0523c', [16, 66, 17, 52, 33, 52, 34, 66]); P.r(g, '#6a5a7a', 12, 27, 26, 4); P.r(g, '#33405e', 17, 12, 16, 15); P.p(g, '#c0523c', [13, 12, 25, 2, 37, 12]); P.r(g, '#4b3a5c', 21, 72, 8, 12); });
    A.stage = mk(48, 12, g => { P.r(g, '#c98a4a', 1, 1, 46, 7); P.r(g, '#7a4a35', 1, 8, 46, 3); for (let i = 0; i < 4; i++) P.r(g, '#ffe0a0', 6 + i * 12, 3, 2, 2); });
    A.boss = [0, 1, 2].map(k => mk(92, 84, g => {
      const o = k === 1 ? 3 : 0; P.cap(g, '#4a2c30', 30, 62, 24, 78 - o, 5); P.cap(g, '#4a2c30', 60, 62, 66, 75 + o, 5); P.r(g, '#6e4038', 16, 77 - o, 18, 6); P.r(g, '#6e4038', 58, 74 + o, 18, 6);
      P.e(g, '#a8502e', 45, 42, 33, 27); P.e(g, '#7e3626', 45, 56, 30, 11); P.r(g, '#c96c3a', 36, 6, 18, 12); P.r(g, '#5a2c2a', 33, 4, 24, 4); for (let i = 0; i < 7; i++) P.e(g, '#e2a061', 18 + i * 9, 34 - Math.sin(i / 6 * 3.14) * 12, 1.5);
      P.e(g, '#2a1218', 33, 40, 8, k === 2 ? 2 : 7); P.e(g, '#2a1218', 58, 40, 8, k === 2 ? 2 : 7); if (k !== 2) { P.e(g, '#ffcf4a', 31, 41, 3); P.e(g, '#ffcf4a', 56, 41, 3); } P.r(g, '#2a1218', 28, 55, 36, 7); for (let i = 0; i < 6; i++) P.r(g, '#ff8a3c', 30 + i * 6, 56, 3, 5);
    }));
    A.th = TH.map((t, ti) => {
      const r = RS.rng(ti + 5), tile = (top, l, rr) => { const c = RS.canvas(T, T), g = RS.ctx(c); P.r(g, t.in, 0, 0, T, T); if (ti === 1) { for (let i = 0; i < 4; i++) P.e(g, t.in2, r() * 16, r() * 16, 2, 1); } else { P.r(g, t.in2, 0, 7, T, 1); P.r(g, t.in2, 0, 15, T, 1); P.r(g, t.in2, 4, 0, 1, 7); P.r(g, t.in2, 12, 8, 1, 7); P.r(g, RS.mix(t.in, '#ffffff', .12), 0, 0, 4, 1); P.r(g, RS.mix(t.in, '#ffffff', .12), 0, 8, 12, 1); } if (top) { P.r(g, t.top, 0, 0, T, 5); P.r(g, RS.mix(t.top, '#ffffff', .4), 0, 0, T, 1); for (let i = 0; i < 4; i++) P.r(g, t.top2, i * 4, 5, 3, ti === 1 || ti === 2 ? 1 + (r() * 3 | 0) : 2); P.r(g, RS.mix(t.in2, '#000000', .3), 0, 8, T, 1); } if (l) P.r(g, RS.mix(t.in, '#ffffff', .22), 0, top ? 5 : 0, 1, T); if (rr) P.r(g, RS.mix(t.in2, '#000000', .35), T - 1, top ? 5 : 0, 1, T); return c; };
      const tiles = []; for (let i = 0; i < 8; i++) tiles.push(tile(i & 1, i & 2, i & 4));
      const spike = RS.canvas(T, T), sg = RS.ctx(spike); for (let i = 0; i < 2; i++) { P.p(sg, '#1a1426', [i * 8, 16, i * 8 + 4, 4, i * 8 + 8, 16]); P.p(sg, '#c8d3e6', [i * 8 + 1, 16, i * 8 + 4, 6, i * 8 + 6, 16]); }
      const layer = (w, col, k) => { const c = RS.canvas(w, H), g = RS.ctx(c), q = RS.rng(ti * 9 + k), lite = RS.mix(col, t.glow, .35); let x = 0; while (x < w - 10) { const bw = Math.min(w - x, 24 + q() * 34 | 0), bh = 50 + q() * (k ? 70 : 110) | 0, y = H - bh - (k ? 20 : 45);
        if (ti === 1) { P.r(g, col, x + bw / 2 - 2, y, 4, bh + 60); P.e(g, col, x + bw / 2, y, bw * .7, 14 + q() * 12); P.e(g, RS.mix(col, t.glow, .14), x + bw / 2 - 4, y - 4, bw * .4, 6); }
        else if (ti === 2) { P.p(g, col, [x - 14, H, x + bw / 2, y - 10, x + bw + 14, H]); P.p(g, RS.mix(col, '#ffffff', .35), [x + bw / 2 - 8, y + 6, x + bw / 2, y - 10, x + bw / 2 + 6, y + 8]); }
        else { P.r(g, col, x, y, bw, bh + 60); if (q() < .5) P.p(g, col, [x - 3, y + 1, x + bw / 2, y - 14, x + bw + 3, y + 1]); else { P.r(g, col, x + 5, y - 16, 6, 18); P.r(g, col, x + 3, y - 18, 10, 3); } for (let wy = y + 8; wy < H - 20; wy += 12) for (let wx = x + 5; wx < x + bw - 6; wx += 9) if (q() < .4) P.r(g, lite, wx, wy, 3, 5); }
        x += bw + (ti === 1 ? 4 : 0); } return c; };
      return { tiles, spike, sky: RS.sky(W, H, t.sky, 16), far: layer(640, t.far, 0), mid: layer(800, t.mid, 1), t };
    });
    return A;
  }
  function build(L) {
    const cols = [], ent = []; let h = 15, gs = 0, gl = 0, sr = RS.rng(L.n.length * 7);
    const col = (solidFrom) => { const c = new Uint8Array(ROWS); if (solidFrom < ROWS) for (let y = solidFrom; y < ROWS; y++) c[y] = 1; cols.push(c); };
    const put = (x, y, v) => { if (cols[x] && y >= 0 && y < ROWS) cols[x][y] = v; };
    const arc = (x, n, y) => { for (let i = 0; i < n; i++) ent.push({ k: 'gear', x: (x + i + .5) * T, y: (y - Math.sin((i + .5) / n * 3.14) * 2.2) * T }); };
    for (const tk of L.s.split(' ')) {
      const c = tk[0], n = parseInt(tk.slice(1)) || 1, mid = (gs + gl / 2) * T;
      if (c === 'g') { gs = cols.length; gl = n; for (let i = 0; i < n; i++) col(h); }
      else if (c === 'u') h = Math.max(7, h - n); else if (c === 'd') h = Math.min(16, h + n);
      else if (c === '_' || c === 'a') { const x = cols.length; for (let i = 0; i < n; i++) col(99); if (c === 'a') arc(x, n, h - 2.5); }
      else if (c === 'm') { const x = cols.length; for (let i = 0; i < n; i++) col(99); ent.push({ k: 'stage', x0: (x + 1.7) * T, x1: (x + n - 1.7) * T, y: h * T, x: (x + 2) * T, ph: sr() * 6 }); arc(x + 2, n - 4, h - 3); }
      else if (c === 's') { const x = cols.length; for (let i = 0; i < n; i++) { col(h + 0); put(x + i, h - 1, 3); } }
      else if (c === 'w') { col(h - n); col(h - n); }
      else if (c === 'p') { const [dy, len] = tk.slice(1).split(',').map(Number); for (let i = 0; i < len; i++) put(gs + 1 + i, h - dy, 2); ent.push({ k: 'gear', x: (gs + 1 + len / 2) * T, y: (h - dy - 1) * T }); }
      else if (c === 'B') { for (let i = 0; i < 3; i++) put(gs + 1 + i, h - 3, 2); for (let i = 0; i < 3; i++) put(gs + 4 + i, h - 7, 2); ent.push({ k: 'plan', x: (gs + 5.5) * T, y: (h - 7.6) * T }); }
      else if (c === 'b') ent.push({ k: 'beetle', x: mid, y: h * T, vx: -.5, hp: 1 }); else if (c === 'f') ent.push({ k: 'moth', x: mid + 30, y: (h - 3.4) * T, y0: (h - 3.4) * T, ph: sr() * 6, x0: mid + 30 });
      else if (c === 'r') ent.push({ k: 'pipe', x: (gs + gl - 1) * T, y: h * T, t: 60 }); else if (c === 'v') ent.push({ k: 'vent', x: (gs + gl - 1.5) * T, y: h * T, t: 0 });
      else if (c === 'c') for (let i = 0; i < n; i++) ent.push({ k: 'gear', x: (gs + gl / 2 - n / 2 + i + .5) * T, y: (h - 1.8) * T });
      else if (c === 'k') ent.push({ k: 'check', x: mid, y: h * T }); else if (c === 'X') ent.push({ k: 'goal', x: (gs + gl - 3) * T, y: h * T });
    }
    // Anschluss prüfen: Gegner nicht auf Stacheln/Lücken stellen
    return { cols, ent, w: cols.length * T };
  }
  function start(o, api) {
    const a = art(), L = LV[o.lv], M = build(L), th = a.th[L.th], parts = new RS.Parts();
    const at = (px, py) => { const x = px / T | 0, y = py / T | 0; return px < 0 || x >= M.cols.length ? 1 : y < 0 ? 0 : y >= ROWS ? 0 : M.cols[x][y]; };
    const he = { x: 40, y: 15 * T, vx: 0, vy: 0, dir: 1, gr: true, coy: 0, buf: 0, air: 1, fuel: 60, hp: 4, inv: 0, dash: 0, dcd: 0, jet: 0, on: null };
    let cx = 0, cy = 40, t = 0, gears = 0, plan = false, falls = 0, cp = { x: 40, y: 15 * T }, done = 0, shake = 0, shots = [], total = M.ent.filter(e => e.k === 'gear').length, hits = 0;
    let boss = L.boss ? { x: 420, y: 15 * T, vy: 0, hp: L.hard ? 10 : 6, t: 0, st: 'walk', dir: -1, inv: 0 } : null; if (boss) { total = 0; he.hp = 5; }
    const hurt = () => { if (he.inv > 0 || done) return; he.hp--; hits++; he.inv = 90; he.pound = 0; he.vy = -3.4; he.vx = -he.dir * 2.2; shake = 8; RS.S.fx('hurt'); parts.burst(he.x, he.y - 10, 12, ['#e08a4a', '#fff'], 2.4, 26, .1); if (he.hp <= 0) back(true); };
    const back = full => { falls++; if (boss && full) { done = -1; return; } he.pound = 0; he.x = cp.x; he.y = cp.y; he.vx = he.vy = 0; he.inv = 80; if (full) he.hp = 4; shots = []; };
    const kill = e => { e.dead = true; RS.S.fx('pop'); parts.burst(e.x, e.y - 8, 14, ['#b3522e', '#ffd24a', '#fff'], 2.6, 28, .08); for (let i = 0; i < 2; i++) M.ent.push({ k: 'gear', x: e.x - 6 + i * 12, y: e.y - 16, free: 1 }); total += 2; he.air = 1; };
    const step = I => {
      t++; parts.up(); if (shake > 0) shake--;
      if (done) { if (done > 0) { he.vx = 0; if (t % 8 === 0) parts.burst(M.goal.x, M.goal.y - 66, 10, ['#ffe27a', '#ff9a4a', '#fff'], 3, 40, .04); if (done++ > 110) fin(); } else if (done-- < -30) api.end({ win: false, title: 'Kessel leer!', lines: [['Rost-Treffer', (L.hard ? 10 : 6) - boss.hp]] }); return; }
      const mv = (I.right ? 1 : 0) - (I.left ? 1 : 0), ice = L.th === 2 && he.gr ? .5 : 1;
      if (he.dash > 0) { he.dash--; he.vx = he.dir * 5; he.vy = 0; parts.add(he.x - he.dir * 10, he.y - 9 + Math.random() * 6 - 3, -he.dir * 1.5, Math.random() - .5, 18, '#eef6ff', 4); }
      else { if (mv) { he.dir = mv; he.vx += mv * (he.gr ? .22 : .17) * ice; } else he.vx *= he.gr ? (ice < 1 ? .96 : .78) : .95; { const mx = I.y ? 3.15 : 2.5; he.vx = RS.clamp(he.vx, -mx, mx); } if (Math.abs(he.vx) < .05) he.vx = 0; }
      if (I.xP && !he.gr && !he.pound) { he.pound = 1; he.vy = 6.5; he.vx *= .3; RS.S.fx('steam'); } if (he.pound) { he.jet = Math.max(he.jet, 2); he.vy = 6.5; }
      if (he.dcd > 0) he.dcd--; if (I.bP && !he.dcd) { he.dash = 13; he.dcd = 42; RS.S.fx('steam'); }
      he.coy = he.gr ? 7 : he.coy - 1; he.buf = I.aP ? 7 : he.buf - 1;
      if (he.buf > 0 && he.coy > 0) { he.vy = -5.7; he.gr = false; he.coy = he.buf = 0; he.on = null; RS.S.fx('jump'); }
      else if (I.aP && he.coy <= 0 && he.air > 0) { he.air--; he.vy = -5; he.jet = 9; he.buf = 0; RS.S.fx('steam'); }
      if (!I.a && he.vy < -2.4 && he.jet <= 0) he.vy = -2.4;
      if (he.dash <= 0) he.vy += .31;
      if (I.a && he.vy > .9 && he.air <= 0 && he.fuel > 0) { he.vy = .9; he.fuel--; if (t % 3 === 0) parts.add(he.x, he.y, Math.random() - .5, 2, 16, '#dfeaf6', 3); if (t % 14 === 0) RS.S.fx('swing'); }
      he.vy = Math.min(he.vy, 6.5);
      if (he.jet > 0) { he.jet--; for (let i = 0; i < 2; i++) parts.add(he.x + Math.random() * 10 - 5, he.y, Math.random() * 1.4 - .7, 3 + Math.random(), 20, ['#ffffff', '#cfe4f4'][i], 5); }
      // Bewegung und Kollision
      he.x += he.vx; const hw = 7;
      for (const dy of [1, 9, 17]) { if (he.vx > 0 && at(he.x + hw, he.y - dy) === 1) { he.x = ((he.x + hw) / T | 0) * T - hw - .01; he.vx = 0; } else if (he.vx < 0 && at(he.x - hw, he.y - dy) === 1) { he.x = he.x - hw < 0 ? hw : (((he.x - hw) / T | 0) + 1) * T + hw; he.vx = 0; } }
      const py = he.y; he.y += he.vy; he.gr = false;
      if (he.vy >= 0) { for (const dx of [-5, 5]) { const v = at(he.x + dx, he.y), top = (he.y / T | 0) * T; if ((v === 1 || (v === 2 && !I.down)) && py <= top + 3) { he.y = top; he.vy = 0; he.gr = true; } }
      } else for (const dx of [-5, 5]) if (at(he.x + dx, he.y - 20) === 1) { he.y = ((he.y - 20) / T | 0) * T + T + 20; he.vy = 0; }
      for (const e of M.ent) {
        if (e.dead) continue; const dx = Math.abs(e.x - he.x);
        if (e.k === 'stage') { const ox = e.x; e.x = (e.x0 + e.x1) / 2 + Math.sin(t * .018 + e.ph) * (e.x1 - e.x0) / 2; if (he.vy >= 0 && dx < 30 && py <= e.y + 4 && he.y >= e.y) { he.y = e.y; he.vy = 0; he.gr = true; he.x += e.x - ox; } continue; }
        if (Math.abs(e.x - cx - W / 2) > 330) continue;
        const near = dx < 15 && Math.abs(e.y - 8 - (he.y - 10)) < 17;
        if (e.k === 'gear') { if (dx < 14 && Math.abs(e.y - he.y + 10) < 17) { e.dead = true; gears++; RS.S.fx('gear', gears % 6); parts.burst(e.x, e.y, 5, ['#ffd24a', '#fff'], 1.4, 16); if (gears % 40 === 0 && he.hp < 4) { he.hp++; RS.S.fx('heal'); } } }
        else if (e.k === 'plan') { if (dx < 16 && Math.abs(e.y - he.y + 8) < 20) { e.dead = true; plan = true; RS.S.fx('power'); api.toast('Bauplan gefunden!'); } }
        else if (e.k === 'check') { if (!e.on && dx < 14 && Math.abs(e.y - he.y) < 60) { e.on = true; cp = { x: e.x, y: e.y }; he.hp = Math.min(4, he.hp + 1); RS.S.fx('power'); } }
        else if (e.k === 'goal') { M.goal = e; if (he.x > e.x - 6 && !boss) { done = 1; RS.S.play(null); RS.S.fx('win'); } }
        else if (e.k === 'vent') { e.t = (e.t + 1) % 130; e.on = e.t > 50; if (e.on && t % 3 === 0) parts.add(e.x + Math.random() * 20 - 10, e.y - 8, Math.random() - .5, -5 - Math.random() * 2, 26, '#f2f8ff', 5, 0); if (dx < 16 && he.y > e.y - 110 && he.y < e.y + 4 && (e.on || he.y > e.y - 14)) { he.vy = Math.min(he.vy, Math.max(-7.4, he.vy - 1.5)); he.air = 1; he.gr = false; if (e.t % 20 === 0) RS.S.fx('steam'); } }
        else {
          if (e.k === 'beetle') { e.vy = (e.vy || 0) + .3; e.x += e.vx; const fx = e.x + Math.sign(e.vx) * 10; if (at(fx, e.y - 6) === 1 || at(fx, e.y - 6) === 3 || at(fx, e.y + 4) !== 1) { e.vx *= -1; e.x += e.vx * 2; } e.vy = 0; }
          if (e.k === 'moth') { e.y = e.y0 + Math.sin(t * .05 + e.ph) * 26; e.x = e.x0 + Math.sin(t * .021 + e.ph) * 50; }
          if (e.k === 'pipe' && ++e.t > 120 && dx < 260) { e.t = 0; shots.push({ x: e.x, y: e.y - 16, vx: he.x < e.x ? -1.7 : 1.7, vy: 0, l: 200 }); RS.S.fx('shot'); }
          if ((he.jet > 0 || (I.a && he.air <= 0 && he.vy > 0 && he.fuel > 0)) && dx < 19 && e.y > he.y - 6 && e.y - 14 < he.y + 38) { kill(e); continue; }
          if (he.dash > 0 && dx < 24 && Math.abs(e.y - he.y) < 22) { kill(e); continue; }
          if (near) hurt();
        }
      }
      if (he.gr) { if (he.pound) { he.pound = 0; shake = 7; RS.S.fx('heavy'); parts.burst(he.x, he.y, 14, ['#fff', '#cfe4f4'], 3, 20); for (const e of M.ent) if (!e.dead && /beetle|pipe/.test(e.k) && Math.abs(e.x - he.x) < 46 && Math.abs(e.y - he.y) < 24) kill(e); } he.air = 1; he.fuel = 60; he.jet = 0; }
      for (const dx of [-4, 4]) if (at(he.x + dx, he.y - 3) === 3) hurt();
      for (const s of shots) { s.x += s.vx; s.y += s.vy; s.l--; if (s.wave && at(s.x, s.y + 4) !== 1) s.l = 0; if (Math.abs(s.x - he.x) < 11 && Math.abs(s.y - he.y + (s.wave ? 4 : 9)) < 12 && he.dash <= 0) { hurt(); s.l = 0; } } shots = shots.filter(s => s.l > 0);
      if (he.y > ROWS * T + 30) { he.hp--; RS.S.fx('hurt'); if (he.hp <= 0) back(true); else back(); }
      if (he.inv > 0) he.inv--;
      if (boss) bossStep();
      cx += (RS.clamp(he.x + he.dir * 36 - W / 2, 0, M.w - W) - cx) * .1; cy += (RS.clamp(he.y - 170, 0, ROWS * T - H) - cy) * .08;
    };
    const bossStep = () => {
      const b = boss; b.t++; if (b.inv > 0) b.inv--; const mad = b.hp <= 3 || L.hard ? 1.4 : 1;
      if (b.st === 'walk') { b.dir = he.x < b.x ? -1 : 1; b.x += b.dir * .7 * mad; if (b.t > 110 / mad) { b.t = 0; b.st = b.n++ % 3 === 2 ? 'spit' : 'crouch'; } b.n = b.n || 1; }
      else if (b.st === 'crouch') { if (b.t > 34) { b.st = 'air'; b.vy = -7.6; b.vx = RS.clamp((he.x - b.x) / 48, -3.2, 3.2); RS.S.fx('jump'); } }
      else if (b.st === 'air') { b.vy += .32; b.y += b.vy; b.x += b.vx; if (b.y >= 15 * T) { b.y = 15 * T; b.st = 'walk'; b.t = 0; shake = 16; RS.S.fx('boom'); [-1, 1].forEach(d => shots.push({ x: b.x + d * 34, y: b.y - 5, vx: d * 2.5, vy: 0, l: 130, wave: 1 })); parts.burst(b.x, b.y, 26, ['#c96c3a', '#ffcf4a', '#5a2c2a'], 4, 36, .12); } }
      else if (b.st === 'spit') { if (b.t % 16 === 0) { shots.push({ x: b.x, y: b.y - 78, vx: (he.x - b.x) / 90 + Math.random() - .5, vy: 1.1, l: 150 }); RS.S.fx('shot'); } if (b.t > 60 * mad) { b.t = 0; b.st = 'walk'; } }
      b.x = RS.clamp(b.x, 50, M.w - 50);
      const dx = Math.abs(he.x - b.x), top = b.y - 74;
      if (!b.inv && dx < 40 && he.y > top - 40 && he.y < top + 30 && he.jet > 0) { b.hp--; b.inv = 70; he.vy = -5.6; he.pound = 0; he.air = 1; shake = 10; RS.S.fx('heavy'); parts.burst(he.x, top, 24, ['#fff', '#ffcf4a', '#c96c3a'], 3.6, 34, .1); if (b.hp <= 0) { done = 1; M.goal = { x: b.x, y: b.y }; b.dead = true; shake = 30; RS.S.play(null); RS.S.fx('boom'); RS.S.fx('win'); } }
      else if (dx < 32 && he.y > top + 14 && he.y - 18 < b.y && !b.inv) hurt();
    };
    const fin = () => {
      const rich = total ? gears / total >= .8 : hits <= 2, stars = 1 + (plan || (boss && falls === 0) ? 1 : 0) + (rich ? 1 : 0), best = RS.load('kk', {}), b = best[o.lv] || {}, sec = Math.round(t / 60), score = gears * 50 + (plan ? 1000 : 0) + Math.max(0, 180 - sec) * 10 + he.hp * 200 + (boss ? 5000 : 0);
      best[o.lv] = { stars: Math.max(stars, b.stars || 0), score: Math.max(score, b.score || 0), time: Math.min(sec, b.time || 9999) }; RS.save('kk', best);
      api.end({ win: true, title: boss ? L.n + ' ist besiegt!' : 'Leuchtfeuer entzündet!', stars, score, best: score > (b.score || 0), lines: boss ? [['Zeit', sec + ' s'], ['Treffer kassiert', hits]] : [['Zahnräder', gears + ' / ' + total], ['Bauplan', plan ? 'gefunden' : 'fehlt'], ['Zeit', sec + ' s']], next: LV[o.lv + 1] ? { lv: o.lv + 1 } : null, finale: L.hard ? 'Der letzte Kessel kühlt ab. Kalle hat jetzt einundzwanzig Lampen angezündet – und zum ersten Mal selbst eine Beule, auf die er stolz ist.' : boss ? 'Über den Dächern brennen wieder alle sechs Leuchtfeuer. Kalle setzt Teewasser auf – diesmal nur zum Trinken.' : '' });
    };
    const draw = g => {
      const sx = shake && RS.opts.shake ? (Math.random() - .5) * shake * .6 : 0, X = Math.round(cx + sx), Y = Math.round(cy + (shake && RS.opts.shake ? (Math.random() - .5) * shake * .5 : 0));
      g.drawImage(th.sky, 0, 0); RS.glow(g, 370, 90, 70, th.t.glow, .5); P.e(g, RS.mix(th.t.glow, '#ffffff', .5), 370, 90, 15);
      RS.layer(g, th.far, X * .2, Math.round(-Y * .12)); g.globalAlpha = .28; P.r(g, th.t.sky[2], 0, 0, W, H); g.globalAlpha = 1; RS.layer(g, th.mid, X * .45, Math.round(14 - Y * .25));
      const c0 = Math.max(0, X / T | 0);
      for (let x = c0; x <= c0 + W / T + 1 && x < M.cols.length; x++) for (let y = Math.max(0, Y / T | 0); y < ROWS; y++) { const v = M.cols[x][y]; if (!v) continue; const dx = x * T - X, dy = y * T - Y;
        if (v === 1) { const top = y && M.cols[x][y - 1] !== 1, l = x && M.cols[x - 1][y] !== 1, r = M.cols[x + 1] && M.cols[x + 1][y] !== 1; g.drawImage(th.tiles[(top ? 1 : 0) | (l ? 2 : 0) | (r ? 4 : 0)], dx, dy); }
        else if (v === 2) { P.r(g, '#1a1426', dx, dy, T, 7); P.r(g, th.t.top, dx, dy + 1, T, 4); P.r(g, RS.mix(th.t.top, '#ffffff', .4), dx, dy + 1, T, 1); P.r(g, th.t.top2, dx + 3, dy + 3, 2, 2); } else g.drawImage(th.spike, dx, dy); }
      for (const e of M.ent) {
        const x = e.x - X, y = e.y - Y; if (e.dead || x < -60 || x > W + 60) continue;
        if (e.k === 'gear') { spr(g, a.gear[(t / 7 + e.x / 16 | 0) % 4], x, y + 6); }
        else if (e.k === 'plan') { RS.glow(g, x, y, 24, '#6fd0ff', .6); spr(g, a.plan, x, y + 9 + Math.sin(t * .08) * 2); }
        else if (e.k === 'stage') g.drawImage(a.stage, Math.round(x - 24), Math.round(y)); else if (e.k === 'vent') spr(g, a.vent, x, y + 2);
        else if (e.k === 'check') { spr(g, a.lamp[e.on ? 1 : 0], x, y); if (e.on) RS.glow(g, x, y - 29, 34, '#ffd86b', .7); }
        else if (e.k === 'goal') { spr(g, a.beacon, x, y); if (done > 0) RS.glow(g, x, y - 65, 90, '#ffe27a', 1); else RS.glow(g, x, y - 65, 26, '#8fb4ff', .3); }
        else if (e.k === 'beetle') spr(g, a.beetle[(t / 8 | 0) % 2], x, y, e.vx < 0); else if (e.k === 'moth') { RS.glow(g, x, y - 8, 22, '#ffb347', .55); spr(g, a.moth[(t / 5 | 0) % 2], x, y); } else if (e.k === 'pipe') spr(g, a.pipe, x, y);
      }
      if (boss && !boss.dead) spr(g, a.boss[boss.st === 'crouch' ? 2 : boss.st === 'walk' && t % 24 < 12 ? 1 : 0], boss.x - X, boss.y - Y + (boss.st === 'crouch' ? 5 : 0), boss.dir > 0, boss.inv > 60 || (boss.inv && t % 6 < 2));
      for (const s of shots) { const x = s.x - X, y = s.y - Y; RS.glow(g, x, y, 16, '#ff8a3c', .8); if (s.wave) { P.p(g, '#fff0c0', [x - 8, y + 5, x, y - 9, x + 8, y + 5]); } else { P.e(g, '#2a1218', x, y, 5); P.e(g, '#ff9a4a', x, y, 4); P.e(g, '#ffe9a8', x - 1, y - 1, 1.5); } }
      const s = he.inv > 70 ? a.hurt : !he.gr ? a.jump : Math.abs(he.vx) > .3 ? a.run[(t / 5 | 0) % 4] : a.idle[(t / 28 | 0) % 2];
      if (!(he.inv > 0 && he.inv < 70 && t % 6 < 3)) spr(g, s, he.x - X, he.y - Y + 2, he.dir < 0);
      parts.draw(g, X, Y);
      // Anzeige
      for (let i = 0; i < (boss ? 5 : 4); i++) { P.e(g, '#1a1426', 14 + i * 15, 14, 6.4); P.e(g, i < he.hp ? '#58d6c8' : '#4a4460', 14 + i * 15, 14, 5); if (i < he.hp) P.r(g, '#dffcf4', 12 + i * 15, 11, 3, 2); }
      if (he.fuel < 60) RS.bar(g, he.x - X - 14, he.y - Y - 34, 28, 4, he.fuel / 60, '#cfe4f4');
      if (boss) { txt(g, L.n, W / 2, 238, '#ffd9b0', .5); RS.bar(g, W / 2 - 90, 250, 180, 8, boss.hp / (L.hard ? 10 : 6), '#ff7a3c'); }
      else { spr(g, a.gear[0], W - 98, 20); txt(g, gears + '/' + total, W - 34, 11, '#ffe9a8', 1); if (plan) spr(g, a.plan, W - 118, 23); }
      if (t < 130) { const k = Math.min(1, t / 15, (130 - t) / 15); g.globalAlpha = k; P.r(g, '#120d1c', 0, 104, W, 44); txt(g, L.n, W / 2, 112, '#ffe9a8', .5, 2); txt(g, boss ? 'Dampf von oben auf den Deckel!' : 'Gebiet ' + (o.lv + 1) + ' – entzünde das Leuchtfeuer', W / 2, 134, '#ffffff', .5); g.globalAlpha = 1; }
    };
    return { update: I => step(I.p[0]), draw, dbg: { he, M, at, get boss() { return boss; }, get done() { return done; }, get t() { return t; }, set hp(v) { he.hp = v; } } };
  }
  RS.games.push({
    id: 'kalle', title: 'KUPFERKALLE', sub: 'Dampf im Kessel', genre: 'Jump\'n\'Run', col: ['#ff9a5a', '#5a2f63'], music: 'kupfer', levels: LV.length,
    help: ['Lauf nach rechts und entzünde das Leuchtfeuer am Ende.', '{A} springt. Nochmal {A} in der Luft: Dampfstoß – er hebt dich höher und bläst Rostwesen unter dir weg.', '{A} halten: mit Restdampf langsam sinken.', '{B} macht einen Dampfspurt nach vorn, der Gegner wegschiebt.', '{Y} halten: schneller rennen. {X} in der Luft: Stampfer mit Druckwelle.', 'Vorsicht: Einfach auf Gegner draufspringen tut Kalle weh!'],
    tips: ['Der Dampfstoß trifft alles direkt unter Kalle.', 'Ventile am Boden pusten dich weit nach oben.', 'In jedem Gebiet liegt ein blauer Bauplan auf einer hohen Bühne.'],
    items() { const b = RS.load('kk', {}); return LV.map((l, i) => ({ label: (i + 1) + '. ' + l.n, sub: b[i] ? 'Rekord ' + b[i].score : l.boss ? 'Endgegner' : ['Dächer', 'Gewächshaus', 'Eis', 'Glut'][l.th], stars: b[i] ? b[i].stars : 0, opts: { lv: i }, locked: i > 0 && !b[i - 1] })); },
    start, cover(g, t) { const a = art(); g.drawImage(a.th[0].sky, 0, 0); RS.glow(g, 350, 100, 90, '#ffc46b', .7); P.e(g, '#ffe6b0', 350, 100, 26); RS.layer(g, a.th[0].far, t * .3, 10); RS.layer(g, a.th[0].mid, t * .8, 20); for (let x = -((t * 1.6) % 16); x < W; x += 16) { g.drawImage(a.th[0].tiles[1], Math.round(x), 222); for (let y = 238; y < 270; y += 16) g.drawImage(a.th[0].tiles[0], Math.round(x), y); } g.save(); g.translate(150, 224); g.scale(3, 3); spr(g, a.run[(t / 6 | 0) % 4], 0, 2); g.restore(); for (let i = 0; i < 4; i++) { g.save(); g.translate(250 + i * 40, 180 - Math.sin(i / 3 * 3.14) * 26); g.scale(2, 2); spr(g, a.gear[((t / 8 | 0) + i) % 4], 0, 0); g.restore(); } for (let i = 0; i < 5; i++) P.e(g, '#f2f8ff', 100 - i * 18 - (t % 20) * .7, 176 - i * 6, 9 - i * 1.4); }
  });
  RS.kalle = { LV, build };
})();
