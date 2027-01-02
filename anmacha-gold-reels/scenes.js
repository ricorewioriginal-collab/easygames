'use strict';
/* Casino – gemalte Themen-Hintergründe für die Automaten (Canvas 2D, einmal pro Automat gezeichnet, keine Bilddateien).
   CasinoScenes.paint(cfg) → Canvas 1600×1000; die Szene wird per CSS (object-fit: cover) hinter die 3D-Walzen gelegt. */
(function (G) {
  const W = 1600, H = 1000;
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
  const lg = (g, x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const rg = (g, x, y, r0, r1, ...st) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const glow = (g, x, y, r, col, a) => { g.fillStyle = rg(g, x, y, 0, r, hexA(col, a), hexA(col, 0)); g.fillRect(x - r, y - r, r * 2, r * 2); };
  function bokeh(g, R, n, cols, y0, y1) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = R() * W, y = y0 + R() * (y1 - y0), r = 6 + R() * 34, c = cols[i % cols.length]; g.fillStyle = rg(g, x, y, 0, r, hexA(c, 0.5), hexA(c, 0.18), hexA(c, 0)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.restore();
  }
  function rays(g, x, y, n, col, a, len) {
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { g.rotate(Math.PI * 2 / n); g.fillStyle = lg(g, 0, 0, 0, -len, hexA(col, a), hexA(col, 0)); g.beginPath(); g.moveTo(0, 0); g.lineTo(-len * 0.09, -len); g.lineTo(len * 0.09, -len); g.fill(); }
    g.restore();
  }
  function vignette(g, a) { g.fillStyle = rg(g, W / 2, H * 0.48, H * 0.3, W * 0.62, 'rgba(0,0,0,0)', 'rgba(0,0,0,' + (a || 0.75) + ')'); g.fillRect(0, 0, W, H); }
  function column(g, x, w, top, col) {          // Säule mit Kannelur und Kapitell
    g.fillStyle = lg(g, x, 0, x + w, 0, '#1a1208', col, '#fff3c0', col, '#1a1208'); g.fillRect(x, top + 40, w, H - top - 80);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 1; i < 6; i++) g.fillRect(x + w * i / 6 - 2, top + 50, 4, H - top - 100);
    g.fillStyle = lg(g, 0, top, 0, top + 44, '#fff3c0', col, '#3a2808'); g.fillRect(x - 18, top, w + 36, 44); g.fillRect(x - 24, H - 60, w + 48, 60);
  }
  function curtain(g, x0, x1, col, dir) {
    const n = 7, wv = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { const x = x0 + i * wv; g.fillStyle = lg(g, x, 0, x + wv, 0, '#1a0004', col, '#ff8a9a', col, '#1a0004'); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + wv, 0); g.quadraticCurveTo(x + wv * 1.1 + dir * 20, H * 0.6, x + wv + dir * 40 * (i / n), H); g.lineTo(x + dir * 40 * (i / n), H); g.quadraticCurveTo(x - wv * 0.1 + dir * 20, H * 0.6, x, 0); g.fill(); }
  }
  function lantern(g, x, y, s, col) {
    g.strokeStyle = '#1a0a00'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - s); g.stroke();
    glow(g, x, y, s * 3.2, col, 0.55);
    g.fillStyle = rg(g, x - s * 0.2, y - s * 0.2, 2, s * 1.1, '#fff3c0', col, '#5a0a00'); g.beginPath(); g.ellipse(x, y, s * 0.8, s, 0, 0, 7); g.fill();
    g.fillStyle = '#2a1000'; g.fillRect(x - s * 0.45, y - s - 6, s * 0.9, 10); g.fillRect(x - s * 0.45, y + s - 4, s * 0.9, 10);
  }
  function stars(g, R, n, y1) { g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const r = R() * 1.8 + 0.3; g.globalAlpha = 0.3 + R() * 0.7; g.beginPath(); g.arc(R() * W, R() * y1, r, 0, 7); g.fill(); } g.globalAlpha = 1; }

  const P = {
    // Palast: Samtvorhänge, Goldsäulen, Kronleuchter-Lichter
    palace(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#1a0a2e', th.bg, '#05020c'); g.fillRect(0, 0, W, H);
      rays(g, W / 2, H * 0.35, 28, th.a, 0.08, 1100); glow(g, W / 2, H * 0.3, 700, th.a, 0.25);
      [[W / 2 - 360, 0], [W / 2, 0], [W / 2 + 360, 0]].forEach(([x]) => { glow(g, x, 70, 160, '#fff1c0', 0.5); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; glow(g, x + Math.cos(a) * 70, 80 + Math.sin(a) * 18, 18, '#ffe9a0', 0.9); } });
      column(g, 150, 90, 120, th.a); column(g, W - 240, 90, 120, th.a);
      curtain(g, -40, 230, '#8a0a2a', 1); curtain(g, W - 230, W + 40, '#8a0a2a', -1);
      g.fillStyle = lg(g, 0, 0, 0, 120, '#5a0a1e', '#2a0410'); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 60); for (let x = W; x >= 0; x -= 100) g.quadraticCurveTo(x - 50, 130, x - 100, 60); g.fill();
      g.fillStyle = lg(g, 0, H * 0.82, 0, H, '#2a1a08', '#0a0602'); g.fillRect(0, H * 0.84, W, H * 0.16);
      bokeh(g, R, 60, [th.a, '#ffffff', th.b], 0, H); vignette(g, 0.6);
    },
    // Klassiker: Strahlenkranz, Glut und Funken
    fruits(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, shadeBg(th.bg), th.bg, '#050204'); g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.45, 900, th.b, 0.55); rays(g, W / 2, H * 0.45, 36, th.a, 0.12, 1200); glow(g, W / 2, H * 0.45, 420, '#fff1c0', 0.35);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { const x = R() * W, h = 200 + R() * 300; g.fillStyle = lg(g, 0, H, 0, H - h, hexA('#ff6a00', 0.5), hexA('#ffcc33', 0.2), 'rgba(0,0,0,0)'); g.beginPath(); g.moveTo(x - 90, H); g.quadraticCurveTo(x - 30, H - h * 0.6, x + R() * 40 - 20, H - h); g.quadraticCurveTo(x + 30, H - h * 0.5, x + 90, H); g.fill(); }
      g.restore();
      for (let i = 0; i < 90; i++) { g.fillStyle = hexA(i % 2 ? '#ffd24a' : '#ff7a1a', 0.5 + R() * 0.5); g.beginPath(); g.arc(R() * W, R() * H, R() * 2.6 + 0.5, 0, 7); g.fill(); }
      bokeh(g, R, 40, [th.a, th.b], 0, H); vignette(g, 0.7);
    },
    // Mine: Felswände, Holzstützen, Laternen, Goldadern
    mine(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#1a1208', '#2a1a0a', '#080402'); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 180; i++) { const x = R() * W, y = R() * H, r = 30 + R() * 90; g.fillStyle = `rgba(${60 + R() * 40 | 0},${40 + R() * 25 | 0},${20 + R() * 12 | 0},${0.35 + R() * 0.4})`; g.beginPath(); g.moveTo(x, y - r); for (let k = 1; k < 7; k++) { const a = k / 7 * Math.PI * 2, rr2 = r * (0.6 + R() * 0.5); g.lineTo(x + Math.sin(a) * rr2, y - Math.cos(a) * rr2); } g.fill(); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = hexA('#ffcc33', 0.5); g.lineWidth = 3;
      for (let i = 0; i < 26; i++) { let x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 120; y += (R() - 0.3) * 60; g.lineTo(x, y); } g.stroke(); }
      g.restore();
      const beam = (x) => { g.fillStyle = lg(g, x, 0, x + 60, 0, '#2a1604', '#8a5a24', '#4a2a0a'); g.fillRect(x, 0, 60, H); };
      beam(120); beam(W - 180); g.fillStyle = lg(g, 0, 60, 0, 130, '#8a5a24', '#3a2006'); g.fillRect(100, 60, W - 200, 60);
      lantern(g, 330, 220, 30, '#ffb020'); lantern(g, W - 330, 220, 30, '#ffb020'); lantern(g, W / 2, 150, 24, '#ffb020');
      g.fillStyle = lg(g, 0, H * 0.82, 0, H, '#3a2408', '#0a0502'); g.fillRect(0, H * 0.86, W, H * 0.14);
      g.strokeStyle = '#6a6a72'; g.lineWidth = 8; [H * 0.93, H * 0.97].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
      bokeh(g, R, 30, ['#ffcc33'], 0, H); vignette(g, 0.75);
    },
    // Ägypten: Wüstensonne, Pyramiden, Säulen mit Zeichen
    egypt(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#1a0a30', '#8a3a1a', '#ffb347', '#6a3a10'); g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.58, 520, '#ffe08a', 0.8); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(W / 2, H * 0.6, 110, 0, 7); g.fill();
      rays(g, W / 2, H * 0.6, 30, '#ffd070', 0.1, 1100);
      const pyr = (x, s, c) => { g.fillStyle = lg(g, x - s, 0, x + s, 0, c, '#3a1a06'); g.beginPath(); g.moveTo(x, H * 0.72 - s * 0.9); g.lineTo(x + s, H * 0.74); g.lineTo(x - s, H * 0.74); g.fill(); };
      pyr(W * 0.25, 260, '#c88a3a'); pyr(W * 0.75, 320, '#b87a2a'); pyr(W * 0.52, 180, '#a86a1a');
      g.fillStyle = lg(g, 0, H * 0.72, 0, H, '#c8883a', '#5a3008'); g.beginPath(); g.moveTo(0, H * 0.74); for (let x = 0; x <= W; x += 200) g.quadraticCurveTo(x + 100, H * 0.7 + R() * 40, x + 200, H * 0.74); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      [110, W - 230].forEach(x => { column(g, x, 120, 90, '#c8a050'); g.fillStyle = 'rgba(40,20,0,.55)'; for (let k = 0; k < 9; k++) { g.font = '40px serif'; g.fillText(['𓂀', '𓋹', '𓆣', '𓃭', '𓁹'][k % 5], x + 38, 220 + k * 76); } });
      bokeh(g, R, 30, ['#ffd070'], 0, H * 0.7); vignette(g, 0.65);
    },
    // Asien: roter Tempel, Laternen, Wolken
    asia(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#2a0406', '#6a0a10', '#1a0204'); g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.42, 700, '#ffb020', 0.35); rays(g, W / 2, H * 0.42, 24, '#ffd24a', 0.07, 1100);
      g.fillStyle = '#1a0204'; g.beginPath(); g.moveTo(0, 190); g.quadraticCurveTo(W / 2, 110, W, 190); g.lineTo(W, 240); g.quadraticCurveTo(W / 2, 170, 0, 240); g.fill();
      g.fillStyle = lg(g, 0, 150, 0, 200, '#ffd24a', '#8a4a00'); g.fillRect(0, 238, W, 14);
      [160, W - 220].forEach(x => { g.fillStyle = lg(g, x, 0, x + 60, 0, '#5a0006', '#d01020', '#5a0006'); g.fillRect(x, 240, 60, H); });
      for (let i = 0; i < 6; i++) lantern(g, 300 + i * (W - 600) / 5, 330 + (i % 2) * 60, 30, '#ff3a1a');
      g.save(); g.globalAlpha = 0.18; g.fillStyle = '#ffd24a'; for (let i = 0; i < 8; i++) { const x = R() * W, y = H * 0.6 + R() * H * 0.4; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 40, y - (k % 2) * 20, 40, 0, 7); g.fill(); } } g.restore();
      bokeh(g, R, 40, ['#ffd24a', '#ff3a1a'], 0, H); vignette(g, 0.7);
    },
    // Meer: Mondnacht, Wellen, Schiffssilhouette
    sea(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H * 0.6, '#02040e', '#0a1a3a', '#1a4a6a'); g.fillRect(0, 0, W, H);
      stars(g, R, 260, H * 0.55); glow(g, W * 0.72, H * 0.22, 300, '#e0f0ff', 0.5); g.fillStyle = '#f4f8ff'; g.beginPath(); g.arc(W * 0.72, H * 0.22, 70, 0, 7); g.fill();
      g.fillStyle = lg(g, 0, H * 0.58, 0, H, '#0a2a4a', '#02060e'); g.fillRect(0, H * 0.58, W, H * 0.42);
      g.strokeStyle = 'rgba(200,230,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = H * 0.6 + R() * H * 0.4, x = R() * W; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 6, x + 80, y); g.stroke(); }
      g.fillStyle = 'rgba(230,240,255,.5)'; g.fillRect(W * 0.72 - 40, H * 0.6, 80, H * 0.4);
      g.fillStyle = '#02030a'; g.beginPath(); g.moveTo(180, H * 0.62); g.lineTo(520, H * 0.62); g.lineTo(480, H * 0.68); g.lineTo(220, H * 0.68); g.fill(); g.fillRect(340, H * 0.3, 8, H * 0.32); g.fillRect(260, H * 0.38, 6, H * 0.24);
      g.beginPath(); g.moveTo(350, H * 0.32); g.quadraticCurveTo(440, H * 0.42, 350, H * 0.56); g.fill(); g.beginPath(); g.moveTo(268, H * 0.4); g.quadraticCurveTo(330, H * 0.48, 268, H * 0.58); g.fill();
      vignette(g, 0.7);
    },
    // Nacht: Mond, Sterne, Wolken
    night(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#02020c', '#140a3a', '#2a1050'); g.fillRect(0, 0, W, H);
      stars(g, R, 420, H); glow(g, W / 2, H * 0.3, 500, '#c0b0ff', 0.35); glow(g, W / 2, H * 0.3, 160, '#ffffff', 0.6);
      g.fillStyle = '#f0eaff'; g.beginPath(); g.arc(W / 2, H * 0.3, 90, 0, 7); g.fill(); g.fillStyle = '#140a3a'; g.beginPath(); g.arc(W / 2 + 40, H * 0.28, 80, 0, 7); g.fill();
      g.save(); g.globalAlpha = 0.25; g.fillStyle = '#b0a0ff'; for (let i = 0; i < 10; i++) { const x = R() * W, y = H * 0.55 + R() * H * 0.4; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * 50, y - (k % 2) * 24, 50, 0, 7); g.fill(); } } g.restore();
      bokeh(g, R, 30, [th.a, '#c0b0ff'], 0, H); vignette(g, 0.6);
    },
    // Neon: Gitterboden, Skyline, Neonlicht
    neon(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#05010f', '#1a0530', '#2a0848'); g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.55, 700, th.b, 0.45);
      g.fillStyle = '#07021a'; for (let x = 0; x < W; x += 60 + R() * 60) { const h = 120 + R() * 320, w = 50 + R() * 70; g.fillRect(x, H * 0.62 - h, w, h); g.fillStyle = hexA(th.a, 0.6); for (let k = 0; k < 20; k++) if (R() < 0.5) g.fillRect(x + 6 + (k % 3) * 14, H * 0.62 - h + 10 + Math.floor(k / 3) * 22, 6, 8); g.fillStyle = '#07021a'; }
      g.strokeStyle = hexA(th.b, 0.8); g.lineWidth = 2; g.save(); g.shadowColor = th.b; g.shadowBlur = 12;
      for (let i = -20; i <= 20; i++) { g.beginPath(); g.moveTo(W / 2 + i * 30, H * 0.62); g.lineTo(W / 2 + i * 200, H); g.stroke(); }
      for (let k = 0; k < 10; k++) { const y = H * 0.62 + Math.pow(k / 10, 2) * H * 0.38; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.restore(); vignette(g, 0.6);
    },
    // Bibliothek: Regale voller Bücher, Kerzenlicht
    library(g, th, R) {
      g.fillStyle = '#0a0604'; g.fillRect(0, 0, W, H);
      const cols = ['#5a1a0a', '#2a3a1a', '#1a2a4a', '#4a3a0a', '#3a0a1a', '#5a4a2a'];
      for (let sh = 0; sh < 6; sh++) { const y = 40 + sh * 160; g.fillStyle = lg(g, 0, y + 130, 0, y + 150, '#5a3a1a', '#2a1a08'); g.fillRect(0, y + 130, W, 22);
        for (let x = 0; x < W;) { const w = 18 + R() * 26, h = 90 + R() * 40; g.fillStyle = cols[(R() * cols.length) | 0]; g.fillRect(x, y + 130 - h, w - 2, h); g.fillStyle = 'rgba(255,220,140,.25)'; g.fillRect(x + 3, y + 140 - h, w - 8, 4); g.fillRect(x + 3, y + 120 - 12, w - 8, 3); x += w; } }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.45, 800, '#ffb050', 0.35); glow(g, 200, H * 0.7, 240, '#ffb050', 0.5); glow(g, W - 200, H * 0.7, 240, '#ffb050', 0.5);
      bokeh(g, R, 30, ['#ffcc66'], 0, H); vignette(g, 0.8);
    },
    // Bühne: Scheinwerfer, Vorhänge, Glühbirnen
    stage(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#0a0410', th.bg, '#020104'); g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter';
      [[W * 0.2, th.a], [W * 0.5, '#ffffff'], [W * 0.8, th.b]].forEach(([x, c]) => { g.fillStyle = lg(g, x, 0, x, H, hexA(c, 0.35), hexA(c, 0)); g.beginPath(); g.moveTo(x - 30, 0); g.lineTo(x + 30, 0); g.lineTo(x + 300, H); g.lineTo(x - 300, H); g.fill(); });
      g.restore();
      curtain(g, -40, 260, '#8a0a2a', 1); curtain(g, W - 260, W + 40, '#8a0a2a', -1);
      for (let i = 0; i < 30; i++) { const x = 40 + i * (W - 80) / 29; glow(g, x, 30, 26, '#ffe9a0', 0.9); }
      bokeh(g, R, 50, [th.a, th.b, '#ffffff'], 0, H); vignette(g, 0.65);
    },
    // Hügel: grüne Landschaft mit Regenbogen
    hills(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#0a2a1a', '#1a6a3a', '#0a2a10'); g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.3, 700, '#ffe9a0', 0.4); rays(g, W / 2, H * 0.3, 30, '#fff3c0', 0.08, 1100);
      const RB = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de']; g.globalAlpha = 0.35; g.lineWidth = 22; RB.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(W / 2, H * 0.9, 620 - i * 22, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1;
      [[H * 0.7, '#1a7a3a'], [H * 0.78, '#126a2e'], [H * 0.86, '#0a4a20']].forEach(([y, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); for (let x = 0; x <= W; x += 320) g.quadraticCurveTo(x + 160, y - 80 - R() * 50, x + 320, y); g.lineTo(W, H); g.fill(); });
      bokeh(g, R, 40, ['#ffe9a0', '#8aff9a'], 0, H); vignette(g, 0.6);
    },
    // Kristall: Eishöhle mit Kristallen
    crystal(g, th, R) {
      g.fillStyle = lg(g, 0, 0, 0, H, '#020a1a', th.bg, '#010208'); g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * 0.45, 800, th.a, 0.35); rays(g, W / 2, H * 0.45, 24, '#ffffff', 0.06, 1100);
      for (let i = 0; i < 40; i++) { const x = (i % 2 ? W - 1 : 0) + (i % 2 ? -1 : 1) * R() * 380, y = H - R() * 300, h = 140 + R() * 300, w = 30 + R() * 50, a = (R() - 0.5) * 0.6; g.save(); g.translate(x, y); g.rotate(a);
        g.fillStyle = lg(g, -w, 0, w, 0, hexA(th.a, 0.15), hexA('#ffffff', 0.5), hexA(th.a, 0.25)); g.beginPath(); g.moveTo(0, -h); g.lineTo(w / 2, -h + 40); g.lineTo(w / 2, 0); g.lineTo(-w / 2, 0); g.lineTo(-w / 2, -h + 40); g.fill(); g.restore(); }
      bokeh(g, R, 50, [th.a, '#ffffff'], 0, H); vignette(g, 0.6);
    }
  };
  function shadeBg(hex) { const n = parseInt(hex.slice(1), 16); const f = v => Math.min(255, Math.round(v * 1.8 + 20)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

  const BY_ID = { 'gold-reels': 'palace', 'nugget-rush': 'mine', 'gold-mine': 'mine', 'book-of-funk': 'library', 'golden-dragon': 'asia', 'lucky-clover': 'hills', 'eye-of-ra': 'egypt', anubis: 'egypt',
    'lady-luna': 'night', 'pirate-pick': 'sea', 'neon-40': 'neon', 'joker-star': 'stage', 'fortune-wheel': 'stage', 'diamond-7': 'crystal' };
  const cache = new Map();
  function paint(cfg) {
    const kind = cfg.scene || BY_ID[cfg.id] || 'fruits';
    const key = cfg.id; if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let seed = 7; for (const ch of cfg.id) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
    (P[kind] || P.fruits)(g, cfg.theme, rnd(seed || 1));
    if (cache.size > 2) cache.delete(cache.keys().next().value);        // Speicher sparen: nur die letzten Szenen behalten
    cache.set(key, c); return c;
  }
  G.CasinoScenes = { paint, KINDS: Object.keys(P) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
