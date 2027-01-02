'use strict';
/* Casino – Symbole selbst gezeichnet (Canvas 2D, keine Bilddateien).
   Alle Zeichnungen arbeiten in einem 200×200-Raster und werden auf die gewünschte Größe skaliert. */
(function (G) {

  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const lg = (g, x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const rg = (g, x, y, r0, r1, ...st) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const FONT = '"Trebuchet MS","Arial Black",Impact,system-ui,sans-serif';
  const text = (g, t, x, y, size, fill, stroke, sw, italic) => {
    g.font = (italic ? 'italic ' : '') + '900 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (stroke) { g.lineWidth = sw || size * 0.14; g.strokeStyle = stroke; g.strokeText(t, x, y); }
    g.fillStyle = fill; g.fillText(t, x, y);
  };
  const shine = (g, x, y, r) => { g.fillStyle = rg(g, x, y, 0, r, 'rgba(255,255,255,.95)', 'rgba(255,255,255,0)'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const star = (g, cx, cy, ro, ri, n) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? ri : ro; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); };
  const ball = (g, x, y, r, c0, c1, c2) => { g.fillStyle = rg(g, x - r * .35, y - r * .4, r * .1, r * 1.1, c0, c1, c2); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const GOLD = ['#fff6c8', '#ffd24a', '#e39400', '#8a4b00'];
  const gold = (g, y0, y1) => lg(g, 0, y0, 0, y1, ...GOLD);

  const ART = {
    seven(g, c) { const col = c || ['#ffd0d0', '#ff2a3d', '#b0001a', '#5a0010'];
      const P = () => { g.beginPath(); g.moveTo(34, 30); g.lineTo(170, 30); g.lineTo(176, 52); g.bezierCurveTo(134, 92, 112, 134, 106, 180); g.lineTo(60, 180); g.bezierCurveTo(66, 128, 96, 86, 126, 66); g.lineTo(44, 66); g.lineTo(34, 30); g.closePath(); };
      g.save(); g.lineJoin = 'round';
      P(); g.lineWidth = 22; g.strokeStyle = '#2a0006'; g.stroke();
      P(); g.lineWidth = 14; g.strokeStyle = lg(g, 0, 24, 0, 186, '#fff6c8', '#ffd24a', '#c27800', '#ffe27a', '#7a4500'); g.stroke();
      P(); g.lineWidth = 4; g.strokeStyle = '#4a1800'; g.stroke();
      P(); g.fillStyle = lg(g, 40, 30, 150, 180, ...col); g.fill();
      g.save(); P(); g.clip(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(40, 34); g.lineTo(166, 34); g.lineTo(160, 46); g.lineTo(46, 46); g.fill();
      g.fillStyle = lg(g, 80, 60, 130, 180, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)'); g.beginPath(); g.moveTo(132, 64); g.bezierCurveTo(104, 92, 80, 130, 72, 176); g.lineTo(84, 176); g.bezierCurveTo(92, 132, 114, 96, 146, 62); g.fill(); g.restore();
      g.restore(); shine(g, 60, 42, 14); sparkle(g, 160, 36, 12); },
    blueSeven(g) { ART.seven(g, ['#c9f3ff', '#1e9bff', '#0a2f8a']); },
    bar(g, n) {
      const h = n === 1 ? 64 : n === 2 ? 46 : 36, gap = 8, tot = n * h + (n - 1) * gap; let y = 100 - tot / 2;
      for (let i = 0; i < n; i++) { rr(g, 22, y, 156, h, 12); g.fillStyle = lg(g, 0, y, 0, y + h, '#5b5b6a', '#14141c', '#3a3a48'); g.fill(); g.lineWidth = 5; g.strokeStyle = gold(g, y, y + h); g.stroke();
        text(g, 'BAR', 100, y + h / 2 + 2, h * .62, gold(g, y, y + h), '#1a0d00', 5); y += h + gap; } },
    bar1(g) { ART.bar(g, 1); }, bar2(g) { ART.bar(g, 2); }, bar3(g) { ART.bar(g, 3); },
    cherry(g) {
      g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = '#2a1a06'; g.beginPath(); g.moveTo(70, 124); g.quadraticCurveTo(82, 66, 128, 34); g.moveTo(136, 128); g.quadraticCurveTo(126, 76, 128, 34); g.stroke();
      g.lineWidth = 6; g.strokeStyle = lg(g, 60, 30, 140, 130, '#b6e05a', '#4a8a1a', '#2a5a0a'); g.stroke();
      g.save(); g.translate(150, 40); g.rotate(-.45); g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-12, -22, 18, -22, 34, 0); g.bezierCurveTo(18, 20, -12, 20, -30, 0); g.fillStyle = lg(g, 0, -20, 0, 20, '#c8ff8a', '#3fae2a', '#186a10'); g.fill(); g.lineWidth = 3; g.strokeStyle = '#0e4a08'; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, 0); g.lineTo(28, 0); g.stroke(); g.restore();
      const berry = (x, y, r) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 4, y + r * .9, r * .9, r * .25, 0, 0, 7); g.fill();
        g.fillStyle = rg(g, x - r * .35, y - r * .4, r * .08, r * 1.15, '#ffb8c0', '#ff2a40', '#b00018', '#3a0008'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        g.lineWidth = 3; g.strokeStyle = '#3a0008'; g.stroke();
        g.fillStyle = rg(g, x + r * .45, y + r * .5, 1, r * .6, 'rgba(255,120,140,.55)', 'rgba(255,120,140,0)'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(x - r * .38, y - r * .42, r * .22, r * .13, -.7, 0, 7); g.fill(); shine(g, x - r * .3, y - r * .3, r * .42); };
      berry(68, 138, 40); berry(136, 144, 38); },
    lemon(g) { g.save(); g.translate(100, 106); g.rotate(-.22);
      const P = () => { g.beginPath(); g.moveTo(-88, 0); g.bezierCurveTo(-80, -30, -50, -60, 0, -60); g.bezierCurveTo(50, -60, 80, -30, 88, 0); g.bezierCurveTo(80, 30, 50, 60, 0, 60); g.bezierCurveTo(-50, 60, -80, 30, -88, 0); g.closePath(); };
      P(); g.fillStyle = rg(g, -26, -26, 6, 110, '#fffde0', '#ffeb3a', '#f0b800', '#8a5a00'); g.fill(); g.lineWidth = 4; g.strokeStyle = '#6a4200'; g.stroke();
      g.fillStyle = 'rgba(160,110,0,.22)'; for (let i = 0; i < 60; i++) { const a = i * 2.39, r = 10 + (i * 37 % 46); g.beginPath(); g.arc(Math.cos(a) * r * 1.4, Math.sin(a) * r * .9, 1.8, 0, 7); g.fill(); }
      g.fillStyle = '#b07a00'; [[-92, 0], [92, 0]].forEach(p => { g.beginPath(); g.ellipse(p[0], p[1], 10, 8, 0, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-30, -34, 28, 10, -.2, 0, 7); g.fill(); g.restore(); shine(g, 66, 74, 16); },
    orange(g) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(104, 178, 62, 12, 0, 0, 7); g.fill();
      g.fillStyle = rg(g, 78, 80, 6, 96, '#ffe2b0', '#ffa21a', '#e05a00', '#6a2400'); g.beginPath(); g.arc(100, 110, 74, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a2000'; g.stroke();
      g.fillStyle = 'rgba(120,40,0,.18)'; for (let i = 0; i < 90; i++) { const a = i * 2.39, r = 6 + (i * 29 % 64); g.beginPath(); g.arc(100 + Math.cos(a) * r, 110 + Math.sin(a) * r, 1.7, 0, 7); g.fill(); }
      g.fillStyle = '#5a3a00'; g.beginPath(); g.arc(100, 40, 6, 0, 7); g.fill();
      g.save(); g.translate(124, 36); g.rotate(-.35); g.beginPath(); g.moveTo(-22, 0); g.bezierCurveTo(-8, -18, 18, -18, 32, 0); g.bezierCurveTo(18, 16, -8, 16, -22, 0); g.fillStyle = lg(g, 0, -16, 0, 16, '#c8ff8a', '#3fae2a', '#186a10'); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#0e4a08'; g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(74, 76, 22, 12, -.6, 0, 7); g.fill(); shine(g, 72, 76, 18); },
    plum(g) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(104, 184, 56, 10, 0, 0, 7); g.fill();
      g.fillStyle = rg(g, 72, 78, 6, 110, '#f4d0ff', '#a040e8', '#5a12a8', '#1a0440'); g.beginPath(); g.ellipse(100, 112, 70, 74, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#1a0440'; g.stroke();
      g.strokeStyle = 'rgba(30,0,70,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(108, 42); g.quadraticCurveTo(128, 110, 104, 184); g.stroke();
      g.fillStyle = 'rgba(220,200,255,.22)'; g.beginPath(); g.ellipse(80, 96, 40, 50, -.2, 0, 7); g.fill();
      g.lineWidth = 7; g.strokeStyle = '#4a2a0a'; g.lineCap = 'round'; g.beginPath(); g.moveTo(106, 44); g.lineTo(112, 24); g.stroke();
      g.save(); g.translate(132, 30); g.rotate(-.4); g.beginPath(); g.moveTo(-20, 0); g.bezierCurveTo(-6, -16, 18, -16, 30, 0); g.bezierCurveTo(18, 14, -6, 14, -20, 0); g.fillStyle = lg(g, 0, -16, 0, 16, '#c8ff8a', '#3fae2a', '#186a10'); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#0e4a08'; g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(70, 80, 14, 24, .3, 0, 7); g.fill(); },
    grapes(g) { const P = [[70, 62], [104, 56], [138, 64], [54, 92], [88, 90], [122, 90], [154, 94], [70, 120], [104, 120], [138, 122], [86, 150], [120, 150], [104, 178]];
      g.save(); g.translate(104, 34); g.rotate(-.1); g.beginPath(); g.moveTo(-40, 0); g.bezierCurveTo(-20, -26, 20, -26, 44, -4); g.bezierCurveTo(20, 16, -20, 16, -40, 0); g.fillStyle = lg(g, 0, -20, 0, 16, '#c8ff8a', '#3fae2a', '#186a10'); g.fill(); g.lineWidth = 3; g.strokeStyle = '#0e4a08'; g.stroke(); g.restore();
      P.forEach(p => { g.fillStyle = rg(g, p[0] - 7, p[1] - 8, 1, 24, '#f2dcff', '#a040e8', '#4a0a90', '#14022e'); g.beginPath(); g.arc(p[0], p[1], 20, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#14022e'; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(p[0] - 7, p[1] - 8, 5, 3, -.6, 0, 7); g.fill(); }); },
    melon(g) { g.save(); g.translate(100, 100);
      const arc = (r) => { g.beginPath(); g.moveTo(-r, -14); g.quadraticCurveTo(-r * .96, r * .9, 0, r * .92); g.quadraticCurveTo(r * .96, r * .9, r, -14); g.closePath(); };
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(4, 88, 80, 10, 0, 0, 7); g.fill();
      arc(92); g.fillStyle = lg(g, 0, -10, 0, 90, '#3acb4a', '#0f7a1e', '#064a10'); g.fill(); g.lineWidth = 4; g.strokeStyle = '#043008'; g.stroke();
      g.strokeStyle = 'rgba(180,255,160,.35)'; g.lineWidth = 5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 24, -14); g.quadraticCurveTo(i * 26, 50, i * 10, 82); g.stroke(); }
      arc(80); g.fillStyle = '#f2ffe0'; g.fill();
      arc(72); g.fillStyle = rg(g, -10, -30, 6, 100, '#ffb0b8', '#ff3048', '#c8001e'); g.fill();
      g.fillStyle = '#1a0606'; [[-42, 8], [-16, 22], [14, 22], [40, 8], [-28, 42], [0, 48], [28, 42], [-12, 62], [14, 62]].forEach(p => { g.save(); g.translate(p[0], p[1]); g.rotate(p[0] / 80); g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(6, 2, 0, 8); g.quadraticCurveTo(-6, 2, 0, -8); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-1, -4, 2, 3); g.fillStyle = '#1a0606'; g.restore(); });
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-72, -16, 144, 5); g.restore(); },
    bell(g) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(100, 180, 70, 10, 0, 0, 7); g.fill();
      const P = () => { g.beginPath(); g.moveTo(100, 26); g.bezierCurveTo(150, 26, 148, 94, 156, 128); g.quadraticCurveTo(164, 146, 180, 152); g.lineTo(20, 152); g.quadraticCurveTo(36, 146, 44, 128); g.bezierCurveTo(52, 94, 50, 26, 100, 26); g.closePath(); };
      P(); g.fillStyle = lg(g, 30, 0, 170, 0, '#6a3a00', '#ffcf3a', '#fff6c8', '#ffd24a', '#c27800', '#5a3000'); g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a2000'; g.stroke();
      rr(g, 18, 142, 164, 18, 9); g.fillStyle = lg(g, 0, 142, 0, 160, '#fff6c8', '#e3a11a', '#6a3a00'); g.fill(); g.lineWidth = 3; g.stroke();
      ball(g, 100, 172, 16, '#fff6c8', '#ffb300', '#6a3a00'); rr(g, 88, 14, 24, 16, 6); g.fillStyle = gold(g, 14, 30); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(78, 40); g.bezierCurveTo(66, 70, 64, 110, 58, 136); g.lineTo(70, 136); g.bezierCurveTo(74, 106, 76, 72, 88, 40); g.fill(); sparkle(g, 136, 50, 12); },
    star(g) { const cx = 100, cy = 104, R = 90, r = 40, pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(100, 186, 60, 8, 0, 0, 7); g.fill();
      for (let i = 0; i < 10; i++) { const p = pts[i], q = pts[(i + 1) % 10]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.closePath(); g.fillStyle = i % 2 ? lg(g, p[0], p[1], cx, cy, '#c27800', '#ffd24a') : lg(g, p[0], p[1], cx, cy, '#fff6c8', '#ffe27a'); g.fill(); }
      g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, p[0], p[1])); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#5a3000'; g.lineJoin = 'round'; g.stroke(); sparkle(g, 100, 30, 16); shine(g, 88, 84, 16); },
    diamond(g, col) { const c = col || '#3be0ff';
      const P = [[100, 176], [20, 78], [56, 30], [144, 30], [180, 78]]; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, p[0], p[1])); g.closePath();
      g.fillStyle = lg(g, 0, 30, 0, 176, '#ffffff', c, shade(c, -.55)); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 78); g.lineTo(180, 78); g.moveTo(56, 30); g.lineTo(80, 78); g.lineTo(100, 176); g.lineTo(120, 78); g.lineTo(144, 30); g.moveTo(100, 30); g.lineTo(80, 78); g.moveTo(100, 30); g.lineTo(120, 78); g.stroke(); shine(g, 72, 50, 18); },
    gem(g, col) { ART.diamond(g, col); },
    crown(g) { g.beginPath(); g.moveTo(30, 150); g.lineTo(18, 60); g.lineTo(62, 98); g.lineTo(100, 36); g.lineTo(138, 98); g.lineTo(182, 60); g.lineTo(170, 150); g.closePath();
      g.fillStyle = gold(g, 36, 150); g.fill(); g.lineWidth = 6; g.strokeStyle = '#6a3a00'; g.stroke(); rr(g, 26, 148, 148, 24, 8); g.fillStyle = gold(g, 148, 172); g.fill(); g.stroke();
      [[18, 60], [100, 36], [182, 60]].forEach(p => ball(g, p[0], p[1], 12, '#ffd6e0', '#ff2d55', '#6a0018')); ball(g, 100, 120, 14, '#d6f7ff', '#1e9bff', '#06286a'); },
    clover(g) { const L = [[100, 64], [140, 104], [100, 144], [60, 104]];
      g.strokeStyle = '#0f5a22'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(100, 104); g.quadraticCurveTo(120, 160, 150, 186); g.stroke();
      L.forEach(p => { g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(p[1] - 104, p[0] - 100) + Math.PI / 2); g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-46, 6, -30, -40, 0, -20); g.bezierCurveTo(30, -40, 46, 6, 0, 30); g.fillStyle = rg(g, 0, -8, 4, 44, '#b9ffb0', '#22c55e', '#0b5a22'); g.fill(); g.restore(); });
      shine(g, 86, 60, 14); },
    horseshoe(g) { g.lineCap = 'round'; g.lineWidth = 40; g.strokeStyle = '#5a3a00'; g.beginPath(); g.arc(100, 96, 58, Math.PI * .82, Math.PI * .18 + Math.PI * 2); g.stroke();
      g.lineWidth = 28; g.strokeStyle = lg(g, 0, 30, 0, 180, '#ffffff', '#cfd8e6', '#7a879c'); g.stroke();
      g.fillStyle = '#4a5468'; for (let i = 0; i < 7; i++) { const a = Math.PI * .9 + i * Math.PI * 1.2 / 6; g.beginPath(); g.arc(100 + Math.cos(a) * 58, 96 + Math.sin(a) * 58, 4, 0, 7); g.fill(); } },
    letter(g, ch) { const cols = { A: ['#ffe0e6', '#ff3b5c', '#7a0016'], K: ['#d9f2ff', '#2b9bff', '#082d6e'], Q: ['#f0dcff', '#a855f7', '#3b0a6e'], J: ['#dcffe8', '#22c55e', '#064d22'], '10': ['#fff1cc', '#ff9f1a', '#7a3d00'], '9': ['#e0fbff', '#06b6d4', '#064a5a'] }[ch] || ['#fff', '#aaa', '#333'];
      text(g, ch, 100, 108, ch.length > 1 ? 112 : 150, lg(g, 0, 30, 0, 180, ...cols), '#12091f', 16); shine(g, 80, 60, 16); },
    A(g) { ART.letter(g, 'A'); }, K(g) { ART.letter(g, 'K'); }, Q(g) { ART.letter(g, 'Q'); }, J(g) { ART.letter(g, 'J'); }, 10(g) { ART.letter(g, '10'); },
    wildBadge(g, label, c0, c1, c2, sub) {
      star(g, 100, 96, 92, 66, 12); g.fillStyle = lg(g, 0, 0, 0, 200, c0, c1, c2); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
      text(g, label, 100, sub ? 92 : 100, label.length > 4 ? 46 : 54, gold(g, 70, 125), '#2a0a00', 10, true);
      if (sub) text(g, sub, 100, 136, 26, '#fff', '#2a0a00', 6); },
    wild(g) { ART.wildBadge(g, 'WILD', '#ff9ae0', '#ff2d95', '#5a0a3a'); },
    diamondWild(g) { ART.diamond(g, '#7df9ff'); text(g, 'WILD', 100, 152, 40, gold(g, 132, 172), '#06204a', 8, true); },
    rainbowWild(g) { const C = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de']; g.lineWidth = 12; C.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(100, 130, 84 - i * 12, Math.PI, 0); g.stroke(); });
      text(g, 'WILD', 100, 150, 50, gold(g, 128, 172), '#2a0a00', 10, true); text(g, '×2', 100, 92, 34, '#fff', '#2a0a00', 7); },
    fireWild(g) { g.fillStyle = rg(g, 100, 150, 10, 110, '#fff3a0', '#ff9f0a', '#ff2d00', 'rgba(255,0,0,0)'); g.beginPath(); g.moveTo(100, 10); g.bezierCurveTo(150, 60, 190, 100, 170, 160); g.bezierCurveTo(150, 196, 50, 196, 30, 160); g.bezierCurveTo(10, 100, 60, 60, 100, 10); g.fill();
      text(g, 'WILD', 100, 130, 54, '#fff8d0', '#7a0a00', 10, true); },
    jokerWild(g) { emoji(g, '🃏', 120); text(g, 'JOKER', 100, 172, 34, gold(g, 156, 190), '#2a0040', 7); },
    tnt(g) { for (let i = 0; i < 3; i++) { rr(g, 40 + i * 42, 46, 36, 110, 10); g.fillStyle = lg(g, 0, 46, 0, 156, '#ff6b5a', '#c8102e', '#5a0010'); g.fill(); g.lineWidth = 4; g.strokeStyle = '#2a0006'; g.stroke(); }
      g.fillStyle = '#2a1a0a'; g.fillRect(34, 92, 132, 18); text(g, 'TNT', 100, 102, 22, '#ffd24a'); g.strokeStyle = '#ddd'; g.lineWidth = 4; g.beginPath(); g.moveTo(100, 46); g.quadraticCurveTo(110, 22, 134, 20); g.stroke();
      shine(g, 136, 18, 16); text(g, 'WILD', 100, 178, 38, gold(g, 160, 196), '#2a0a00', 8, true); },
    bonus(g) { ball(g, 100, 100, 86, '#fff6c8', '#ffcc22', '#9a5a00'); g.lineWidth = 6; g.strokeStyle = '#6a3a00'; g.beginPath(); g.arc(100, 100, 86, 0, 7); g.stroke();
      star(g, 100, 86, 52, 24, 5); g.fillStyle = lg(g, 0, 34, 0, 140, '#ffffff', '#ff2d95'); g.fill(); text(g, 'BONUS', 100, 152, 34, '#fff', '#5a0a3a', 7); },
    gong(g) { ball(g, 100, 100, 84, '#fff3c0', '#e8a400', '#7a3a00'); g.strokeStyle = '#7a0010'; g.lineWidth = 10; g.beginPath(); g.arc(100, 100, 84, 0, 7); g.stroke();
      g.fillStyle = '#c8102e'; g.beginPath(); g.arc(100, 100, 44, 0, 7); g.fill(); text(g, '福', 100, 104, 58, '#ffd24a'); text(g, 'BONUS', 100, 168, 26, '#fff', '#7a0010', 6); },
    book(g) { g.save(); g.translate(100, 104); g.rotate(-.08); rr(g, -70, -84, 140, 168, 10); g.fillStyle = lg(g, -70, 0, 70, 0, '#5a1a00', '#a33a0a', '#5a1a00'); g.fill(); g.lineWidth = 7; g.strokeStyle = gold(g, -84, 84); g.stroke();
      g.fillStyle = '#f5e6c8'; g.fillRect(64, -78, 6, 156); text(g, '★', 0, -18, 70, gold(g, -60, 20), '#3a1400', 6); text(g, 'FUNK', 0, 46, 32, gold(g, 30, 64), '#3a1400', 6); g.restore(); },
    mic(g) { g.save(); g.translate(100, 100); g.rotate(.5); rr(g, -14, 10, 28, 84, 10); g.fillStyle = lg(g, -14, 0, 14, 0, '#333', '#888', '#222'); g.fill();
      ball(g, 0, -30, 46, '#ffffff', '#b8c2d6', '#3a4256'); g.strokeStyle = 'rgba(30,30,50,.5)'; g.lineWidth = 2; for (let i = -40; i <= 40; i += 10) { g.beginPath(); g.moveTo(i, -72); g.lineTo(i, 12); g.stroke(); } g.restore(); shine(g, 76, 56, 16); },
    headphones(g) { g.lineWidth = 16; g.strokeStyle = lg(g, 0, 20, 0, 120, '#ff7ad9', '#a21caf'); g.beginPath(); g.arc(100, 110, 66, Math.PI, 0); g.stroke();
      [[34, 120], [166, 120]].forEach(p => { rr(g, p[0] - 24, p[1] - 10, 48, 70, 18); g.fillStyle = lg(g, 0, p[1] - 10, 0, p[1] + 60, '#3a3a4a', '#0e0e16'); g.fill(); rr(g, p[0] - 16, p[1], 32, 50, 12); g.fillStyle = '#ff2d95'; g.fill(); }); },
    vinyl(g) { ball(g, 100, 100, 86, '#555', '#141414', '#000'); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let r = 30; r < 84; r += 7) { g.beginPath(); g.arc(100, 100, r, 0, 7); g.stroke(); }
      g.fillStyle = rg(g, 100, 100, 2, 30, '#ffd24a', '#ff6a00'); g.beginPath(); g.arc(100, 100, 30, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(100, 100, 5, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; g.beginPath(); g.arc(100, 100, 70, -2.4, -1.6); g.stroke(); },
    radio(g) { rr(g, 18, 56, 164, 112, 18); g.fillStyle = lg(g, 0, 56, 0, 168, '#5eead4', '#0f766e'); g.fill(); g.lineWidth = 6; g.strokeStyle = '#053b36'; g.stroke();
      g.strokeStyle = '#053b36'; g.lineWidth = 6; g.beginPath(); g.moveTo(60, 56); g.lineTo(130, 16); g.stroke();
      ball(g, 66, 112, 36, '#ccc', '#333', '#111'); rr(g, 116, 78, 52, 24, 6); g.fillStyle = '#fef3c7'; g.fill(); g.fillStyle = '#c2410c'; g.fillRect(138, 80, 4, 20);
      ball(g, 128, 136, 10, '#fff', '#aaa', '#444'); ball(g, 158, 136, 10, '#fff', '#aaa', '#444'); },
    coin(g, val) { ball(g, 100, 100, 88, '#fff6c8', '#ffcc22', '#8a4b00'); g.lineWidth = 6; g.strokeStyle = '#7a4500'; g.beginPath(); g.arc(100, 100, 74, 0, 7); g.stroke();
      if (val) { const jp = /[A-Z]/.test(val); text(g, val, 100, 104, jp ? (val.length > 5 ? 30 : 36) : (val.length > 3 ? 46 : 60), jp ? '#fff' : '#5a2a00', jp ? '#7a0a3a' : '#fff6c8', jp ? 7 : 5); }
      else text(g, '$', 100, 106, 96, gold(g, 40, 160), '#6a3a00', 8); shine(g, 70, 60, 20); },
    // Goldnugget: unregelmäßiger Klumpen, mit Wert-Aufschrift im Feature
    nugget(g, val) {
      const P = [[38, 92], [52, 54], [86, 36], [122, 42], [154, 60], [170, 96], [160, 136], [128, 160], [86, 164], [50, 146], [32, 120]];
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 8;
      g.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % P.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) g.moveTo(mx, my); else g.quadraticCurveTo(p[0], p[1], mx, my); });
      g.quadraticCurveTo(P[0][0], P[0][1], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); g.closePath();
      g.fillStyle = rg(g, 84, 70, 6, 120, '#fffbe0', '#ffd84a', '#d18a00', '#6a3a00'); g.fill(); g.restore();
      g.lineWidth = 5; g.strokeStyle = '#6a3a00'; g.stroke();
      g.strokeStyle = 'rgba(106,58,0,.55)'; g.lineWidth = 4; g.lineCap = 'round';
      [[[70, 70], [92, 86], [88, 110]], [[120, 64], [130, 92]], [[60, 128], [86, 132]], [[118, 120], [142, 112]]].forEach(l => { g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); });
      shine(g, 78, 62, 18); shine(g, 136, 84, 9); shine(g, 104, 134, 7);
      if (val) { const jp = /[A-Z]/.test(val); rr(g, 6, 112, 188, 70, 26); g.fillStyle = jp ? 'rgba(122,10,58,.92)' : 'rgba(40,20,0,.82)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffe58a'; g.stroke();
        text(g, val, 100, 148, jp ? 46 : (val.length > 5 ? 42 : val.length > 4 ? 50 : 58), jp ? '#fff' : '#ffe27a', '#2a1000', 6); }
    },
    mystery(g) { rr(g, 22, 22, 156, 156, 26); g.fillStyle = lg(g, 0, 22, 0, 178, '#c084fc', '#7c3aed', '#3b0a6e'); g.fill(); g.lineWidth = 8; g.strokeStyle = gold(g, 22, 178); g.stroke();
      text(g, '?', 100, 108, 140, gold(g, 40, 170), '#2a0a4a', 10); shine(g, 62, 56, 16); },
    pyramid(g) { g.beginPath(); g.moveTo(100, 22); g.lineTo(186, 160); g.lineTo(14, 160); g.closePath(); g.fillStyle = lg(g, 14, 0, 186, 0, '#ffe7a0', '#e0a630', '#8a5a10'); g.fill(); g.lineWidth = 6; g.strokeStyle = '#5a3500'; g.stroke();
      g.beginPath(); g.moveTo(100, 22); g.lineTo(130, 160); g.closePath(); g.strokeStyle = 'rgba(90,53,0,.6)'; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(90,53,0,.35)'; g.lineWidth = 3; [70, 100, 130].forEach(y => { const w = (y - 22) / 138 * 86; g.beginPath(); g.moveTo(100 - w, y); g.lineTo(100 + w, y); g.stroke(); });
      text(g, 'SCATTER', 100, 182, 28, '#fff', '#5a3500', 6); shine(g, 92, 52, 14); },
    wheelBonus(g) { const C = ['#ff2d55', '#ffd24a', '#22c55e', '#3b82f6', '#a855f7', '#ff9500']; g.save(); g.translate(100, 96);
      for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 80, i * Math.PI / 6, (i + 1) * Math.PI / 6); g.fillStyle = C[i % 6]; g.fill(); }
      g.lineWidth = 8; g.strokeStyle = gold(g, -80, 80); g.beginPath(); g.arc(0, 0, 82, 0, 7); g.stroke(); ball(g, 0, 0, 20, '#fff6c8', '#ffcc22', '#8a4b00');
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-12, -96); g.lineTo(12, -96); g.lineTo(0, -72); g.fill(); g.restore(); text(g, 'BONUS', 100, 180, 32, '#fff', '#5a0a3a', 7); },
    // Schatzkammer (Royal Gold Reels): Ring, Kelch, Münzstapel, Zepter, Schatztruhe
    ring(g) { g.lineWidth = 26; g.strokeStyle = '#5a3200'; g.beginPath(); g.ellipse(100, 122, 62, 56, 0, 0, 7); g.stroke();
      g.lineWidth = 20; g.strokeStyle = lg(g, 30, 60, 170, 180, '#fff6c8', '#ffd24a', '#c27800', '#ffe27a', '#8a4b00'); g.stroke();
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(100, 122, 54, 48, 0, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
      g.beginPath(); g.moveTo(70, 66); g.lineTo(130, 66); g.lineTo(118, 86); g.lineTo(82, 86); g.closePath(); g.fillStyle = gold(g, 60, 90); g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a3200'; g.stroke();
      const P = [[100, 86], [62, 48], [78, 22], [122, 22], [138, 48]]; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, p[0], p[1])); g.closePath();
      g.fillStyle = lg(g, 0, 20, 0, 88, '#ffd1da', '#ff2d55', '#7a0018'); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(62, 48); g.lineTo(138, 48); g.moveTo(78, 22); g.lineTo(90, 48); g.lineTo(100, 86); g.lineTo(110, 48); g.lineTo(122, 22); g.stroke(); shine(g, 86, 34, 12); sparkle(g, 150, 30, 12); },
    chalice(g) { g.beginPath(); g.moveTo(34, 30); g.lineTo(166, 30); g.bezierCurveTo(166, 96, 136, 118, 112, 122); g.lineTo(108, 150); g.bezierCurveTo(130, 156, 150, 164, 152, 180); g.lineTo(48, 180); g.bezierCurveTo(50, 164, 70, 156, 92, 150); g.lineTo(88, 122); g.bezierCurveTo(64, 118, 34, 96, 34, 30); g.closePath();
      g.fillStyle = lg(g, 30, 0, 170, 0, '#8a4b00', '#ffe27a', '#fff6c8', '#ffc21a', '#8a4b00'); g.fill(); g.lineWidth = 5; g.strokeStyle = '#4a2800'; g.stroke();
      g.beginPath(); g.ellipse(100, 32, 66, 10, 0, 0, 7); g.fillStyle = '#5a1020'; g.fill(); g.stroke();
      [[66, 70, '#22c55e'], [100, 78, '#1e9bff'], [134, 70, '#ff2d55']].forEach(p => ball(g, p[0], p[1], 10, '#fff', p[2], shade(p[2], -.6)));
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(48, 44, 6, 40); sparkle(g, 160, 60, 11); },
    coinstack(g) { for (let i = 5; i >= 0; i--) { const y = 160 - i * 20; g.fillStyle = '#7a4500'; g.beginPath(); g.ellipse(84, y + 6, 58, 16, 0, 0, 7); g.fill(); g.fillStyle = lg(g, 26, 0, 142, 0, '#a86400', '#ffe27a', '#d08a00'); g.beginPath(); g.ellipse(84, y, 58, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#6a3a00'; g.lineWidth = 3; g.stroke(); }
      g.save(); g.translate(138, 116); g.rotate(-.35); ball(g, 0, 0, 44, '#fff6c8', '#ffcc22', '#8a4b00'); g.lineWidth = 4; g.strokeStyle = '#7a4500'; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke(); text(g, '★', 0, 3, 46, gold(g, -30, 30), '#6a3a00', 4); g.restore(); shine(g, 122, 96, 12); sparkle(g, 46, 40, 14); },
    scepter(g) { g.save(); g.translate(104, 108); g.rotate(.62); g.scale(1.3, 1.3); rr(g, -9, -30, 18, 124, 8); g.fillStyle = lg(g, -9, 0, 9, 0, '#8a4b00', '#ffe27a', '#8a4b00'); g.fill(); g.lineWidth = 3; g.strokeStyle = '#4a2800'; g.stroke();
      [[-4, 0], [40, 0], [84, 0]].forEach(p => { rr(g, -14, p[0], 28, 10, 4); g.fillStyle = gold(g, p[0], p[0] + 10); g.fill(); g.stroke(); });
      ball(g, 0, -52, 30, '#e7d1ff', '#8b2fd6', '#2b0650'); g.lineWidth = 4; g.stroke(); star(g, 0, -92, 16, 6, 4); g.fillStyle = gold(g, -108, -76); g.fill(); g.stroke(); g.restore(); shine(g, 64, 50, 10); sparkle(g, 150, 160, 12); },
    chest(g) { rr(g, 22, 86, 156, 90, 12); g.fillStyle = lg(g, 0, 86, 0, 176, '#a0521a', '#6a300a', '#3a1604'); g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a1002'; g.stroke();
      g.beginPath(); g.moveTo(22, 90); g.bezierCurveTo(22, 30, 178, 30, 178, 90); g.closePath(); g.fillStyle = lg(g, 0, 40, 0, 90, '#c0682a', '#7a3a0e'); g.fill(); g.stroke();
      g.fillStyle = gold(g, 30, 180); [[40, 46], [150, 46]].forEach(p => g.fillRect(p[0], p[1], 12, 130)); g.fillRect(22, 84, 156, 12);
      rr(g, 84, 88, 32, 40, 6); g.fillStyle = gold(g, 88, 128); g.fill(); g.strokeStyle = '#4a2800'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2a1002'; g.beginPath(); g.arc(100, 104, 5, 0, 7); g.fill(); g.fillRect(98, 106, 4, 12);
      g.fillStyle = rg(g, 100, 40, 4, 80, 'rgba(255,240,160,.9)', 'rgba(255,200,60,0)'); g.beginPath(); g.arc(100, 46, 80, Math.PI, 0); g.fill(); text(g, 'BONUS', 100, 152, 30, gold(g, 136, 168), '#2a1002', 7); sparkle(g, 150, 30, 14); sparkle(g, 44, 26, 9); },
    emblem(g) { star(g, 100, 100, 92, 78, 16); g.fillStyle = lg(g, 0, 8, 0, 192, '#fff6c8', '#ffd24a', '#c27800', '#6a3a00'); g.fill(); g.lineWidth = 4; g.strokeStyle = '#4a2800'; g.stroke();
      g.beginPath(); g.arc(100, 100, 70, 0, 7); g.fillStyle = rg(g, 80, 70, 6, 90, '#2a1d5a', '#120b2e', '#05030f'); g.fill(); g.lineWidth = 5; g.strokeStyle = gold(g, 30, 170); g.stroke();
      g.save(); g.translate(100, 96); g.scale(.5, .5); g.translate(-100, -100); ART.crown(g); g.restore(); text(g, 'A', 100, 150, 30, gold(g, 136, 166), '#1a0d00', 5); },
    blank() {}
  };
  // ew:EMOJI = Emoji mit WILD-Schriftzug, eb:EMOJI|TEXT = Emoji mit eigenem Schriftzug (z. B. BONUS)
  function labelled(g, e, label) {
    g.fillStyle = rg(g, 100, 92, 10, 96, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)'); g.beginPath(); g.arc(100, 92, 92, 0, 7); g.fill();
    const k = G.CasinoSymbols.EMOJI_ART && G.CasinoSymbols.EMOJI_ART[e];
    if (IMG[IMG_EMOJI[e]]) { g.save(); g.translate(100, 78); g.scale(.78, .78); g.translate(-100, -100); pic(g, IMG_EMOJI[e]); g.restore(); }
    else if (k) { g.save(); g.translate(100, 80); g.scale(.74, .74); g.translate(-100, -100); ART[k](g); g.restore(); }
    else { g.save(); g.translate(100, 84); g.scale(.82, .82); g.translate(-100, -108); emoji(g, e, 132); g.restore(); }
    text(g, label, 100, 168, label.length > 5 ? 30 : 38, gold(g, 148, 188), '#2a0a00', 8, true);
  }
  function sparkle(g, x, y, r) { g.save(); g.fillStyle = 'rgba(255,255,255,.95)'; g.shadowColor = '#fff'; g.shadowBlur = r; star(g, x, y, r, r * .18, 4); g.fill(); g.restore(); }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const t = f < 0 ? 0 : 255, p = Math.abs(f); r = Math.round((t - r) * p) + r; gg = Math.round((t - gg) * p) + gg; b = Math.round((t - b) * p) + b; return '#' + ((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1); }
  function emoji(g, e, size) { g.font = size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 6; g.fillText(e, 100, 108); g.shadowColor = 'transparent'; }

  // Gemalte Symbole (sym/*.webp, 200×200, freigestellt): ersetzen die Zeichnung, sobald geladen
  const IMG = {}, IMG_ART = { seven: 'seven', bell: 'bell', diamond: 'diamond', crown: 'crown', clover: 'clover', cherry: 'cherry', grapes: 'grapes', melon: 'melon', lemon: 'lemon', orange: 'orange', plum: 'plum', chest: 'chest', book: 'book', A: 'A', K: 'K', Q: 'Q', J: 'J', 10: '10', star: 'star', ring: 'ring', scepter: 'scepter', wild: 'wild', bonus: 'bonus', horseshoe: 'horseshoe', tnt: 'tnt', coinstack: 'coins', 'gem:#ff3355': 'gemred', 'gem:#3be0ff': 'gemblue', 'gem:#4ade80': 'gemgreen', 'gem:#34d399': 'gemgreen', 'gem:#ffd24a': 'gemyellow',
    dragred: 'dragred', dragblue: 'dragblue', draggreen: 'draggreen', dragpurple: 'dragpurple', crown2: 'crown2', egg: 'egg', chest2: 'chest2', icequeen: 'icequeen', wizard: 'wizard', sorceress: 'sorceress', knight: 'knight', elf: 'elf', spellbook: 'spellbook', sword: 'sword', shield: 'shield', staff: 'staff', potion: 'potion', ring2: 'ring2', rune: 'rune' };
  const IMG_EMOJI = { '🐍': 'cobra', '🪲': 'scarab', '🐟': 'koi', '⚓': 'anchor', '🦜': 'parrot', 'treant': 'treant', '🏮': 'lantern', '🐉': 'dragon', '🐯': 'tiger', '💰': 'moneybag', '🦅': 'eagle', '🐈‍⬛': 'bastet', '🐺': 'wolfp', '🌙': 'moon', '🔮': 'crystalball', '☠️': 'pirate' };
  const ready = typeof Image === 'undefined' ? Promise.resolve() : Promise.all([...new Set([...Object.values(IMG_ART), ...Object.values(IMG_EMOJI), 'nugget'])].map(n => new Promise(r => { const im = new Image(); im.onload = () => { IMG[n] = im; r(); }; im.onerror = () => r(); im.src = 'sym/' + n + '.webp'; })));
  function pic(g, n) { const im = n && IMG[n]; if (!im) return false; g.drawImage(im, 0, 0, 200, 200); return true; }
  // Nur die Zeichnung (transparent) in ein 200er-Raster; true = gemaltes Bild
  function drawArt(g, art, extra) {
    if (!art) return;
    if (art === 'nugget' && IMG.nugget) { pic(g, 'nugget'); if (extra) { const jp = /[A-Z]/.test(extra); rr(g, 6, 112, 188, 70, 26); g.fillStyle = jp ? 'rgba(122,10,58,.92)' : 'rgba(40,20,0,.82)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffe58a'; g.stroke(); text(g, extra, 100, 148, jp ? 46 : (extra.length > 5 ? 42 : extra.length > 4 ? 50 : 58), jp ? '#fff' : '#ffe27a', '#2a1000', 6); } return true; }
    if (pic(g, IMG_ART[art])) return true;
    if (art.startsWith('emoji:') && pic(g, IMG_EMOJI[art.slice(6)])) return true;
    if (art.startsWith('emoji:')) { const k = G.CasinoSymbols.EMOJI_ART && G.CasinoSymbols.EMOJI_ART[art.slice(6)]; return k ? ART[k](g, extra) : emoji(g, art.slice(6), 132); }
    if (art.startsWith('ew:')) return labelled(g, art.slice(3), 'WILD');
    if (art.startsWith('eb:')) { const [e, t] = art.slice(3).split('|'); return labelled(g, e, t || 'BONUS'); }
    if (art.startsWith('gem:')) return ART.gem(g, art.slice(4));
    if (art === 'coin' || art === 'nugget') return ART[art](g, extra);
    (ART[art] || ART.blank)(g, extra);
  }
  // Symbol-Kachel mit Hintergrund (für Walzen)
  function tile(art, theme, size, opt) {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    paintTile(g, 0, 0, size, art, theme, opt);
    return c;
  }
  // Walzenfeld im Spielhallen-Stil: dunkler Grund, Symbol plastisch mit Kontur, Schatten, Glanz und Lichtkante
  const scratch = {};
  function layer(name, size) { let c = scratch[name]; if (!c) { c = scratch[name] = document.createElement('canvas'); } if (c.width !== size) { c.width = c.height = size; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.shadowColor = 'transparent'; g.clearRect(0, 0, size, size); return [c, g]; }
  function paintTile(g, x, y, size, art, theme, opt) {
    opt = opt || {};
    g.save(); g.translate(x, y);
    // Grund
    g.save(); g.scale(size / 200, size / 200);
    g.fillStyle = '#05040a'; g.fillRect(0, 0, 200, 200);
    g.fillStyle = rg(g, 100, 92, 6, 150, shade(theme.tile[0], 0.08), theme.tile[1], '#030208'); g.fillRect(0, 0, 200, 200);
    if (art && art !== 'blank') { g.fillStyle = rg(g, 100, 96, 10, 100, hexA(theme.a, opt.hot ? .6 : .2), 'rgba(0,0,0,0)'); g.fillRect(0, 0, 200, 200); }
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 0, 200, 2); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 197, 200, 3);
    g.restore();
    if (art && art !== 'blank') {
      // Zeichnung auf eigene Ebene
      const [A, ga] = layer('a', size); ga.scale(size / 200, size / 200); ga.translate(100, 100); ga.scale(.9, .9); ga.translate(-100, -100); const painted = drawArt(ga, art, opt.val) === true;
      // Silhouette für Kontur
      const [B, gb] = layer('b', size); gb.drawImage(A, 0, 0); gb.globalCompositeOperation = 'source-in'; gb.fillStyle = '#000'; gb.fillRect(0, 0, size, size);
      const o = Math.max(1.5, size * 0.016);
      g.save(); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = size * 0.07; g.shadowOffsetY = size * 0.035; g.globalAlpha = .9; g.drawImage(B, 0, 0); g.restore();
      if (!painted) { g.save(); g.globalAlpha = .9; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; g.drawImage(B, Math.cos(an) * o, Math.sin(an) * o); } g.restore(); }
      if (opt.hot) { g.save(); g.shadowColor = theme.a; g.shadowBlur = size * 0.12; g.drawImage(A, 0, 0); g.restore(); }
      g.drawImage(A, 0, 0);
      if (painted) { g.restore(); return; }
      // Glanz oben, Tiefe unten, Lichtkante
      const [D, gd] = layer('d', size); gd.drawImage(A, 0, 0); gd.globalCompositeOperation = 'source-atop';
      const q = gd.createLinearGradient(0, size * .08, 0, size * .92); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.36, 'rgba(255,255,255,.1)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(.62, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.42)');
      gd.fillStyle = q; gd.fillRect(0, 0, size, size);
      gd.globalCompositeOperation = 'destination-out'; gd.drawImage(A, -o * 1.2, o * 1.6);      // nur die obere linke Kante bleibt hell
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.drawImage(D, 0, 0); g.restore();
      const [E, ge] = layer('e', size); ge.drawImage(A, 0, 0); ge.globalCompositeOperation = 'source-atop'; ge.fillStyle = q; ge.fillRect(0, 0, size, size);
      g.save(); g.globalCompositeOperation = 'soft-light'; g.drawImage(E, 0, 0); g.restore();
    }
    g.restore();
  }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

  G.CasinoSymbols = { ART, drawArt, ready, IMG, tile, paintTile, text, rr, lg, rg, gold, star, hexA, shade, FONT };
})(typeof globalThis !== 'undefined' ? globalThis : this);
