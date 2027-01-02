'use strict';
/* Casino – weitere gezeichnete Symbole: ersetzen die früheren Emoji-Symbole (Tiere, Schätze, Seefahrt, Ägypten, Asien).
   Gleiches 200×200-Raster wie symbols.js; paintTile gibt ihnen Kontur, Schatten und Glanz. */
(function (G) {
  const S = G.CasinoSymbols, { ART, rr, lg, rg, gold, star, text } = S;
  const P = Math.PI;
  const ball = (g, x, y, r, c0, c1, c2) => { g.fillStyle = rg(g, x - r * .35, y - r * .4, r * .1, r * 1.1, c0, c1, c2); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const shine = (g, x, y, r) => { g.fillStyle = rg(g, x, y, 0, r, 'rgba(255,255,255,.9)', 'rgba(255,255,255,0)'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const stroke = (g, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const shadow = (g, y, w) => { g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(100, y, w, 10, 0, 0, 7); g.fill(); };
  const eye = (g, x, y, r, iris) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); g.fill(); ball(g, x, y, r * .62, '#fff7b0', iris || '#ffb300', '#5a2a00'); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, r * .2, r * .5, 0, 0, 7); g.fill(); shine(g, x - r * .25, y - r * .3, r * .25); };

  Object.assign(ART, {
    lantern(g) {
      g.strokeStyle = '#3a1200'; g.lineWidth = 6; g.beginPath(); g.moveTo(100, 8); g.lineTo(100, 30); g.stroke();
      rr(g, 70, 26, 60, 16, 6); g.fillStyle = gold(g, 26, 42); g.fill(); rr(g, 70, 158, 60, 16, 6); g.fill();
      g.beginPath(); g.ellipse(100, 100, 74, 66, 0, 0, 7); g.fillStyle = rg(g, 92, 86, 8, 86, '#ffd27a', '#ff3b1f', '#a00010', '#4a0008'); g.fill(); stroke(g, 5, '#4a0008');
      g.strokeStyle = 'rgba(80,0,10,.55)'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(100, 100, Math.abs(i) * 17 + 6, 66, 0, 0, 7); g.stroke(); }
      g.fillStyle = gold(g, 84, 120); rr(g, 84, 86, 32, 30, 6); g.fill(); text(g, '福', 100, 102, 24, '#a00010');
      g.strokeStyle = '#ffcc22'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(84 + i * 8, 174); g.lineTo(82 + i * 9, 196); g.stroke(); }
      shine(g, 66, 66, 22);
    },
    pickaxe(g) {
      g.save(); g.translate(100, 104); g.rotate(-.7);
      rr(g, -9, -40, 18, 136, 8); g.fillStyle = lg(g, -9, 0, 9, 0, '#5a2e0a', '#b87333', '#4a2206'); g.fill(); stroke(g, 3, '#2a1002');
      g.beginPath(); g.moveTo(-86, -34); g.quadraticCurveTo(0, -90, 86, -34); g.quadraticCurveTo(0, -62, -86, -34); g.closePath();
      g.fillStyle = lg(g, 0, -80, 0, -30, '#f4f7fb', '#9aa6b4', '#3c4652'); g.fill(); stroke(g, 4, '#1d232b');
      rr(g, -16, -58, 32, 30, 6); g.fillStyle = lg(g, 0, -58, 0, -28, '#c9d1da', '#59636e'); g.fill(); stroke(g, 3, '#1d232b');
      g.restore();
      ball(g, 150, 150, 22, '#fff6c8', '#ffcc22', '#8a5200'); ball(g, 170, 170, 14, '#fff6c8', '#ffcc22', '#8a5200');
    },
    dragon(g) {
      shadow(g, 186, 64);
      g.beginPath(); g.moveTo(40, 170); g.bezierCurveTo(10, 120, 60, 90, 90, 110); g.bezierCurveTo(120, 130, 160, 120, 150, 80); g.bezierCurveTo(140, 40, 90, 50, 96, 30);
      g.lineWidth = 34; g.lineCap = 'round'; g.strokeStyle = lg(g, 0, 20, 0, 180, '#7dffa8', '#1aa34a', '#064a1e'); g.stroke();
      g.lineWidth = 10; g.strokeStyle = 'rgba(255,230,120,.75)'; g.setLineDash([2, 12]); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(112, 40); g.rotate(.2);
      g.beginPath(); g.ellipse(0, 0, 40, 28, 0, 0, 7); g.fillStyle = lg(g, 0, -28, 0, 28, '#9affbf', '#22b856', '#075a24'); g.fill(); stroke(g, 4, '#043514');
      g.beginPath(); g.moveTo(20, 8); g.lineTo(58, 14); g.lineTo(22, 24); g.closePath(); g.fillStyle = '#16853e'; g.fill(); stroke(g, 3, '#043514');
      g.fillStyle = '#ffcc22'; [[-26, -24, -44, -56], [-8, -26, -12, -60]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(a + 10, b + 2); g.fill(); });
      eye(g, 6, -6, 10, '#ff5a00');
      g.strokeStyle = '#ffcc22'; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 10); g.quadraticCurveTo(70, 0, 80, -24); g.stroke(); g.beginPath(); g.moveTo(40, 18); g.quadraticCurveTo(76, 30, 86, 14); g.stroke();
      g.restore();
      ball(g, 60, 152, 20, '#fff', '#ffe27a', '#c27800');
    },
    tiger(g) {
      shadow(g, 188, 60);
      g.fillStyle = '#ff9a1a'; [[44, 52], [156, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); stroke(g, 4, '#3a1600'); g.fillStyle = '#ffd6c0'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = '#ff9a1a'; });
      g.beginPath(); g.ellipse(100, 106, 78, 72, 0, 0, 7); g.fillStyle = rg(g, 88, 84, 10, 90, '#ffd080', '#ff9a1a', '#c85a00'); g.fill(); stroke(g, 5, '#3a1600');
      g.fillStyle = '#1a0a00'; [[100, 40, 8, 26], [70, 46, 6, 20], [130, 46, 6, 20]].forEach(([x, y, w, h]) => { g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); });
      [[-1], [1]].forEach(([s]) => { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(100 + s * 78, 86 + i * 18); g.quadraticCurveTo(100 + s * 52, 90 + i * 18, 100 + s * 44, 100 + i * 20); g.lineWidth = 7; g.strokeStyle = '#1a0a00'; g.stroke(); } });
      g.beginPath(); g.ellipse(100, 138, 46, 34, 0, 0, 7); g.fillStyle = '#fff5e6'; g.fill();
      eye(g, 72, 96, 15, '#7dd34a'); eye(g, 128, 96, 15, '#7dd34a');
      path(g, [[88, 124], [112, 124], [100, 138]]); g.fillStyle = '#5a1a10'; g.fill();
      g.strokeStyle = '#3a1600'; g.lineWidth = 4; g.beginPath(); g.moveTo(100, 138); g.lineTo(100, 150); g.moveTo(84, 154); g.quadraticCurveTo(100, 162, 116, 154); g.stroke();
    },
    koi(g) {
      g.save(); g.translate(100, 100); g.rotate(-.35);
      g.beginPath(); g.moveTo(70, 0); g.lineTo(104, -34); g.quadraticCurveTo(92, 0, 104, 34); g.closePath(); g.fillStyle = lg(g, 70, 0, 104, 0, '#ff7a3a', '#ffd2b0'); g.fill(); stroke(g, 3, '#5a1a00');
      g.beginPath(); g.ellipse(0, 0, 78, 40, 0, 0, 7); g.fillStyle = lg(g, 0, -40, 0, 40, '#fff4ec', '#ffffff', '#f2d6c4'); g.fill(); stroke(g, 4, '#5a1a00');
      g.fillStyle = '#ff4a12'; [[-30, -14, 26, 18], [16, 10, 22, 14], [40, -12, 16, 12]].forEach(([x, y, w, h]) => { g.beginPath(); g.ellipse(x, y, w, h, .3, 0, 7); g.fill(); });
      g.fillStyle = '#ff7a3a'; g.beginPath(); g.moveTo(-10, -38); g.quadraticCurveTo(10, -70, 30, -36); g.fill(); g.beginPath(); g.moveTo(-10, 36); g.quadraticCurveTo(0, 62, 20, 36); g.fill();
      eye(g, -54, -8, 9, '#222'); g.strokeStyle = '#ffb07a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-76, 6); g.quadraticCurveTo(-92, 20, -84, 34); g.stroke();
      g.restore(); shine(g, 60, 70, 18);
    },
    envelope(g) {
      shadow(g, 186, 60); rr(g, 40, 24, 120, 156, 12); g.fillStyle = lg(g, 40, 0, 160, 0, '#b0001a', '#ff2a3a', '#b0001a'); g.fill(); stroke(g, 5, '#4a0008');
      g.beginPath(); g.moveTo(40, 36); g.quadraticCurveTo(100, 110, 160, 36); g.lineTo(160, 24); g.lineTo(40, 24); g.closePath(); g.fillStyle = '#d0101e'; g.fill(); stroke(g, 4, '#4a0008');
      g.beginPath(); g.arc(100, 84, 24, 0, 7); g.fillStyle = gold(g, 60, 108); g.fill(); stroke(g, 3, '#6a3a00'); text(g, '福', 100, 86, 28, '#a00010');
      g.strokeStyle = 'rgba(255,210,74,.8)'; g.lineWidth = 3; rr(g, 52, 118, 96, 50, 8); g.stroke(); text(g, '8', 100, 146, 40, gold(g, 124, 166), '#6a0010', 5);
    },
    tophat(g) {
      shadow(g, 182, 80);
      g.beginPath(); g.ellipse(100, 160, 88, 22, 0, 0, 7); g.fillStyle = lg(g, 0, 140, 0, 182, '#4a4a5a', '#15151c'); g.fill(); stroke(g, 4, '#000');
      rr(g, 46, 34, 108, 126, 14); g.fillStyle = lg(g, 46, 0, 154, 0, '#0e0e14', '#3a3a4a', '#0e0e14'); g.fill(); stroke(g, 4, '#000');
      g.beginPath(); g.ellipse(100, 36, 54, 14, 0, 0, 7); g.fillStyle = '#2a2a36'; g.fill(); stroke(g, 3, '#000');
      rr(g, 46, 118, 108, 26, 4); g.fillStyle = lg(g, 0, 118, 0, 144, '#4ade80', '#15803d', '#064a1e'); g.fill(); stroke(g, 3, '#032a10');
      rr(g, 88, 114, 28, 34, 5); g.fillStyle = gold(g, 114, 148); g.fill(); stroke(g, 3, '#6a3a00'); g.fillStyle = '#0a3a18'; rr(g, 96, 122, 12, 18, 3); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, 60, 44, 16, 70, 8); g.fill();
    },
    beer(g) {
      shadow(g, 186, 56);
      rr(g, 40, 50, 100, 132, 14); g.fillStyle = lg(g, 40, 0, 140, 0, '#c86a00', '#ffc23a', '#ffe27a', '#d07a00'); g.fill(); stroke(g, 5, '#4a2400');
      g.lineWidth = 16; g.strokeStyle = '#d9e4ee'; g.beginPath(); g.arc(142, 112, 28, -P / 2, P / 2); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#4a5866'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(56 + (i * 37) % 70, 90 + (i * 53) % 80, 3 + i % 3, 0, 7); g.fill(); }
      g.fillStyle = '#fffaf0'; [[52, 50, 20], [78, 40, 24], [108, 42, 22], [132, 52, 16], [64, 30, 16], [98, 26, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(255,255,255,.28)'; rr(g, 52, 64, 12, 104, 6); g.fill();
    },
    moneybag(g) {
      shadow(g, 188, 66);
      g.beginPath(); g.moveTo(74, 52); g.bezierCurveTo(20, 80, 16, 184, 100, 184); g.bezierCurveTo(184, 184, 180, 80, 126, 52); g.closePath();
      g.fillStyle = rg(g, 84, 100, 10, 110, '#f2d7a0', '#c89a52', '#7a5424'); g.fill(); stroke(g, 5, '#3a2406');
      path(g, [[70, 20], [130, 20], [120, 52], [80, 52]]); g.fillStyle = lg(g, 0, 20, 0, 52, '#e8c88a', '#a47a3a'); g.fill(); stroke(g, 4, '#3a2406');
      rr(g, 72, 46, 56, 14, 6); g.fillStyle = gold(g, 46, 60); g.fill(); stroke(g, 3, '#6a3a00');
      text(g, '€', 100, 128, 62, gold(g, 100, 156), '#5a3400', 7);
      ball(g, 48, 172, 14, '#fff6c8', '#ffcc22', '#8a5200'); ball(g, 158, 176, 12, '#fff6c8', '#ffcc22', '#8a5200');
    },
    falcon(g) {
      shadow(g, 190, 70);
      [-1, 1].forEach(s => { g.beginPath(); g.moveTo(100, 96); g.bezierCurveTo(100 + s * 40, 50, 100 + s * 80, 40, 100 + s * 96, 70); g.lineTo(100 + s * 80, 80); g.lineTo(100 + s * 90, 96); g.lineTo(100 + s * 70, 104); g.lineTo(100 + s * 78, 120); g.bezierCurveTo(100 + s * 50, 130, 100 + s * 20, 120, 100, 120); g.closePath();
        g.fillStyle = lg(g, 0, 40, 0, 130, '#ffe8a0', '#d8a030', '#6a4008'); g.fill(); stroke(g, 4, '#2a1800'); });
      g.beginPath(); g.ellipse(100, 120, 24, 54, 0, 0, 7); g.fillStyle = lg(g, 0, 70, 0, 176, '#fff3d0', '#b88a40'); g.fill(); stroke(g, 4, '#2a1800');
      path(g, [[88, 166], [112, 166], [118, 190], [82, 190]]); g.fillStyle = '#c89a52'; g.fill(); stroke(g, 3, '#2a1800');
      g.beginPath(); g.arc(100, 56, 22, 0, 7); g.fillStyle = lg(g, 0, 34, 0, 78, '#2a4a8a', '#0a1a4a'); g.fill(); stroke(g, 4, '#000');
      path(g, [[112, 56], [132, 62], [112, 70]]); g.fillStyle = '#ffcc22'; g.fill(); stroke(g, 2, '#5a3400');
      eye(g, 104, 52, 6, '#ffcc22'); g.strokeStyle = '#ffcc22'; g.lineWidth = 3; g.beginPath(); g.moveTo(96, 62); g.quadraticCurveTo(88, 76, 96, 84); g.stroke();
    },
    scarab(g) {
      shadow(g, 186, 60);
      g.strokeStyle = '#1a1200'; g.lineWidth = 6; g.lineCap = 'round'; [[-1], [1]].forEach(([s]) => { [[70, 110], [96, 130], [124, 146]].forEach(([y, l]) => { g.beginPath(); g.moveTo(100 + s * 30, y); g.lineTo(100 + s * (l * .6 + 20), y + 16); g.stroke(); }); });
      [-1, 1].forEach(s => { g.beginPath(); g.moveTo(100, 32); g.bezierCurveTo(100 + s * 110, 20, 100 + s * 100, 120, 100 + s * 76, 96); g.lineTo(100, 96); g.closePath(); g.fillStyle = lg(g, 0, 20, 0, 110, '#ffe8a0', '#e0a020', '#8a5200'); g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; stroke(g, 3, '#4a2a00'); });
      g.beginPath(); g.ellipse(100, 120, 44, 54, 0, 0, 7); g.fillStyle = rg(g, 88, 100, 8, 60, '#9cf7ff', '#1aa0c0', '#063a5a'); g.fill(); stroke(g, 5, '#02202e');
      g.strokeStyle = 'rgba(0,30,50,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(100, 70); g.lineTo(100, 172); g.stroke();
      g.beginPath(); g.ellipse(100, 62, 26, 18, 0, 0, 7); g.fillStyle = gold(g, 44, 80); g.fill(); stroke(g, 4, '#4a2a00');
      ball(g, 100, 28, 18, '#fff3c0', '#ff6a00', '#a01000'); shine(g, 84, 104, 14);
    },
    amphora(g) {
      shadow(g, 188, 46);
      g.beginPath(); g.moveTo(78, 24); g.lineTo(122, 24); g.lineTo(116, 50); g.bezierCurveTo(176, 70, 176, 150, 118, 176); g.lineTo(124, 188); g.lineTo(76, 188); g.lineTo(82, 176); g.bezierCurveTo(24, 150, 24, 70, 84, 50); g.closePath();
      g.fillStyle = lg(g, 40, 0, 160, 0, '#7a2e0a', '#e07a3a', '#f2a060', '#a04012'); g.fill(); stroke(g, 5, '#3a1200');
      g.lineWidth = 10; g.strokeStyle = '#a04012'; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(100 + s * 18, 44); g.bezierCurveTo(100 + s * 60, 36, 100 + s * 62, 70, 100 + s * 44, 82); g.stroke(); });
      g.fillStyle = '#1a0a04'; rr(g, 44, 96, 112, 30, 4); g.fill(); g.fillStyle = '#e8b060';
      for (let i = 0; i < 6; i++) { path(g, [[52 + i * 17, 122], [60 + i * 17, 100], [68 + i * 17, 122]]); g.fill(); }
      g.strokeStyle = '#1a0a04'; g.lineWidth = 4; g.beginPath(); g.moveTo(52, 140); g.lineTo(148, 140); g.moveTo(58, 80); g.lineTo(142, 80); g.stroke();
    },
    cat(g) {
      shadow(g, 188, 50);
      g.beginPath(); g.moveTo(140, 180); g.bezierCurveTo(190, 170, 184, 110, 160, 120); g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#1a1a26'; g.stroke();
      g.beginPath(); g.moveTo(64, 184); g.bezierCurveTo(54, 120, 70, 92, 80, 80); g.lineTo(120, 80); g.bezierCurveTo(130, 92, 146, 120, 136, 184); g.closePath(); g.fillStyle = lg(g, 60, 0, 140, 0, '#0a0a12', '#3a3a52', '#0a0a12'); g.fill(); stroke(g, 4, '#000');
      path(g, [[72, 50], [74, 10], [94, 34], [106, 34], [126, 10], [128, 50], [124, 82], [76, 82]]); g.fillStyle = lg(g, 0, 10, 0, 82, '#3a3a52', '#0a0a12'); g.fill(); stroke(g, 4, '#000');
      [[86, 54], [114, 54]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 9, 7, 0, 0, 7); g.fillStyle = '#ffd21f'; g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 2.5, 6, 0, 0, 7); g.fill(); });
      rr(g, 70, 86, 60, 14, 6); g.fillStyle = gold(g, 86, 100); g.fill(); stroke(g, 3, '#5a3400'); ball(g, 100, 106, 9, '#9cf7ff', '#1aa0c0', '#063a5a');
      g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.beginPath(); g.ellipse(124, 30, 6, 8, 0, 0, 7); g.stroke();
    },
    cobra(g) {
      shadow(g, 186, 64);
      g.beginPath(); g.moveTo(40, 176); g.bezierCurveTo(40, 150, 160, 160, 160, 136); g.bezierCurveTo(160, 112, 80, 124, 90, 90); g.lineWidth = 26; g.lineCap = 'round'; g.strokeStyle = lg(g, 0, 90, 0, 180, '#9cff5a', '#2a9a1a', '#0a3a06'); g.stroke();
      g.lineWidth = 8; g.strokeStyle = 'rgba(255,220,80,.7)'; g.setLineDash([6, 10]); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(100, 100); g.bezierCurveTo(44, 100, 50, 24, 100, 20); g.bezierCurveTo(150, 24, 156, 100, 100, 100); g.fillStyle = lg(g, 40, 0, 160, 0, '#1a6a0a', '#6ae03a', '#1a6a0a'); g.fill(); stroke(g, 4, '#062a02');
      g.beginPath(); g.ellipse(100, 64, 18, 30, 0, 0, 7); g.fillStyle = '#ffe27a'; g.fill();
      g.beginPath(); g.ellipse(100, 26, 16, 14, 0, 0, 7); g.fillStyle = '#2a9a1a'; g.fill(); stroke(g, 3, '#062a02');
      [[92, 24], [108, 24]].forEach(([x, y]) => { g.fillStyle = '#ff2d00'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); });
      g.strokeStyle = '#ff2d55'; g.lineWidth = 3; g.beginPath(); g.moveTo(100, 40); g.lineTo(100, 50); g.lineTo(94, 56); g.moveTo(100, 50); g.lineTo(106, 56); g.stroke();
    },
    urn(g) {
      shadow(g, 188, 50);
      g.beginPath(); g.moveTo(60, 60); g.bezierCurveTo(30, 100, 50, 160, 76, 170); g.lineTo(124, 170); g.bezierCurveTo(150, 160, 170, 100, 140, 60); g.closePath();
      g.fillStyle = lg(g, 40, 0, 160, 0, '#7a5000', '#ffe27a', '#fff6c8', '#c27800', '#6a3a00'); g.fill(); stroke(g, 5, '#3a2000');
      rr(g, 70, 168, 60, 20, 6); g.fill(); stroke(g, 4, '#3a2000');
      rr(g, 64, 44, 72, 20, 6); g.fill(); stroke(g, 4, '#3a2000');
      g.beginPath(); g.ellipse(100, 36, 22, 14, 0, 0, 7); g.fill(); stroke(g, 4, '#3a2000'); ball(g, 100, 22, 10, '#c9f3ff', '#1e9bff', '#0a2f8a');
      g.fillStyle = '#1e6bff'; rr(g, 56, 98, 88, 22, 4); g.fill(); g.fillStyle = '#ffd24a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(66 + i * 17, 109, 5, 0, 7); g.fill(); }
    },
    ladybug(g) {
      shadow(g, 186, 60);
      g.strokeStyle = '#111'; g.lineWidth = 6; g.lineCap = 'round'; [-1, 1].forEach(s => [70, 110, 146].forEach(y => { g.beginPath(); g.moveTo(100 + s * 50, y); g.lineTo(100 + s * 78, y + 10); g.stroke(); }));
      g.beginPath(); g.arc(100, 58, 30, 0, 7); g.fillStyle = '#15151c'; g.fill();
      g.beginPath(); g.moveTo(84, 34); g.quadraticCurveTo(70, 10, 60, 14); g.moveTo(116, 34); g.quadraticCurveTo(130, 10, 140, 14); g.lineWidth = 4; g.stroke();
      g.beginPath(); g.ellipse(100, 116, 66, 70, 0, 0, 7); g.fillStyle = rg(g, 80, 90, 8, 90, '#ff8a7a', '#ff1a1a', '#8a0000'); g.fill(); stroke(g, 5, '#2a0000');
      g.strokeStyle = '#1a0000'; g.lineWidth = 5; g.beginPath(); g.moveTo(100, 48); g.lineTo(100, 186); g.stroke();
      g.fillStyle = '#111'; [[70, 92, 14], [130, 92, 14], [64, 136, 12], [136, 136, 12], [86, 166, 9], [114, 166, 9]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      [[88, 50], [112, 50]].forEach(([x, y]) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); }); shine(g, 74, 84, 18);
    },
    parrot(g) {
      shadow(g, 190, 46);
      g.beginPath(); g.moveTo(96, 150); g.lineTo(80, 196); g.lineTo(104, 196); g.lineTo(118, 150); g.closePath(); g.fillStyle = '#1e6bff'; g.fill(); stroke(g, 3, '#001a4a');
      g.beginPath(); g.ellipse(104, 110, 44, 56, .15, 0, 7); g.fillStyle = lg(g, 0, 54, 0, 166, '#ff5a3a', '#e0101e', '#8a0010'); g.fill(); stroke(g, 4, '#3a0006');
      g.beginPath(); g.moveTo(80, 96); g.bezierCurveTo(60, 120, 70, 160, 110, 168); g.bezierCurveTo(100, 140, 104, 116, 80, 96); g.fillStyle = lg(g, 60, 96, 110, 168, '#ffd21f', '#22c55e', '#1e6bff'); g.fill(); stroke(g, 3, '#002a1a');
      g.beginPath(); g.arc(100, 52, 36, 0, 7); g.fillStyle = rg(g, 90, 40, 6, 40, '#ff8a6a', '#e0101e', '#8a0010'); g.fill(); stroke(g, 4, '#3a0006');
      g.beginPath(); g.moveTo(114, 40); g.bezierCurveTo(160, 40, 150, 90, 124, 78); g.bezierCurveTo(134, 66, 130, 58, 114, 60); g.closePath(); g.fillStyle = lg(g, 114, 0, 156, 0, '#f4f4f4', '#9a9a9a'); g.fill(); stroke(g, 3, '#222');
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(98, 46, 14, 12, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(100, 46, 6, 0, 7); g.fill(); shine(g, 97, 43, 3);
    },
    anchor(g) {
      shadow(g, 188, 60);
      g.lineCap = 'round'; const stk = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(100, 34, 18, 0, 7); g.moveTo(100, 52); g.lineTo(100, 172); g.moveTo(62, 76); g.lineTo(138, 76); g.moveTo(28, 116); g.quadraticCurveTo(40, 176, 100, 176); g.quadraticCurveTo(160, 176, 172, 116); g.stroke(); };
      stk(30, '#1d232b'); stk(22, lg(g, 0, 16, 0, 180, '#f4f7fb', '#9aa6b4', '#4a5866'));
      g.fillStyle = '#9aa6b4'; [[28, 116, -1], [172, 116, 1]].forEach(([x, y, s]) => { path(g, [[x - s * 16, y + 8], [x, y - 22], [x + s * 14, y + 6]]); g.fill(); stroke(g, 4, '#1d232b'); });
      g.strokeStyle = '#c8a060'; g.lineWidth = 8; g.beginPath(); g.moveTo(112, 40); g.bezierCurveTo(170, 60, 60, 110, 150, 140); g.stroke();
    },
    ship(g) {
      g.fillStyle = lg(g, 0, 150, 0, 200, '#2a9ad8', '#0a3a6a'); g.beginPath(); g.moveTo(0, 170); for (let x = 0; x <= 200; x += 20) g.quadraticCurveTo(x + 10, 160, x + 20, 170); g.lineTo(200, 200); g.lineTo(0, 200); g.fill();
      g.beginPath(); g.moveTo(24, 138); g.lineTo(176, 138); g.lineTo(150, 172); g.lineTo(50, 172); g.closePath(); g.fillStyle = lg(g, 0, 138, 0, 172, '#c87a3a', '#6a3008'); g.fill(); stroke(g, 4, '#2a1002');
      g.fillStyle = '#ffd24a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(64 + i * 24, 152, 5, 0, 7); g.fill(); }
      g.strokeStyle = '#3a1a06'; g.lineWidth = 6; g.beginPath(); g.moveTo(100, 138); g.lineTo(100, 20); g.stroke();
      path(g, [[104, 24], [104, 124], [170, 124]]); g.fillStyle = lg(g, 104, 0, 170, 0, '#ffffff', '#e2d6c0'); g.fill(); stroke(g, 3, '#5a4a30');
      path(g, [[96, 34], [96, 124], [36, 124]]); g.fillStyle = lg(g, 36, 0, 96, 0, '#e2d6c0', '#ffffff'); g.fill(); stroke(g, 3, '#5a4a30');
      path(g, [[100, 16], [130, 24], [100, 30]]); g.fillStyle = '#e0101e'; g.fill();
    },
    toolbox(g) {
      shadow(g, 186, 74);
      rr(g, 70, 26, 60, 30, 10); g.lineWidth = 10; g.strokeStyle = '#4a4a5a'; g.stroke();
      rr(g, 24, 52, 152, 126, 14); g.fillStyle = lg(g, 0, 52, 0, 178, '#ff5a3a', '#c8102e', '#5a0010'); g.fill(); stroke(g, 5, '#2a0006');
      rr(g, 24, 52, 152, 40, 14); g.fillStyle = lg(g, 0, 52, 0, 92, '#ff8a6a', '#e0201e'); g.fill(); stroke(g, 4, '#2a0006');
      rr(g, 84, 80, 32, 26, 5); g.fillStyle = gold(g, 80, 106); g.fill(); stroke(g, 3, '#5a3400');
      text(g, '?', 100, 140, 56, gold(g, 116, 164), '#3a0006', 6);
    },
    joker(g) {
      shadow(g, 190, 60);
      const cols = ['#e0101e', '#7c3aed', '#ffd21f'];
      [[-1, 0], [0, 1], [1, 2]].forEach(([s, i]) => { g.beginPath(); g.moveTo(70 + s * 10, 86); g.quadraticCurveTo(100 + s * 80, 30 - Math.abs(s) * -10, 100 + s * 62, 20 + Math.abs(s) * 30); g.quadraticCurveTo(100 + s * 20, 60, 130 + s * 10, 86); g.closePath(); g.fillStyle = cols[i]; g.fill(); stroke(g, 4, '#1a0030'); ball(g, 100 + s * 62, 20 + Math.abs(s) * 30, 10, '#fff6c8', '#ffd24a', '#8a5200'); });
      g.beginPath(); g.ellipse(100, 120, 48, 54, 0, 0, 7); g.fillStyle = rg(g, 90, 104, 6, 60, '#ffffff', '#f2e6ff', '#c9b0e0'); g.fill(); stroke(g, 4, '#1a0030');
      [[80, 110], [120, 110]].forEach(([x, y]) => { g.fillStyle = '#1a0030'; g.beginPath(); g.ellipse(x, y, 7, 9, 0, 0, 7); g.fill(); path(g, [[x, y - 24], [x - 6, y - 12], [x + 6, y - 12]]); g.fillStyle = '#7c3aed'; g.fill(); });
      g.beginPath(); g.arc(100, 128, 8, 0, 7); g.fillStyle = '#ff2d55'; g.fill();
      g.beginPath(); g.moveTo(74, 140); g.quadraticCurveTo(100, 168, 126, 140); g.lineWidth = 5; g.strokeStyle = '#c8102e'; g.stroke();
      path(g, [[52, 162], [148, 162], [128, 184], [100, 172], [72, 184]]); g.fillStyle = '#ffd21f'; g.fill(); stroke(g, 3, '#6a3a00');
    },
    crystalball(g) {
      rr(g, 54, 150, 92, 34, 10); g.fillStyle = lg(g, 0, 150, 0, 184, '#ffe27a', '#c27800', '#5a3000'); g.fill(); stroke(g, 4, '#3a2000');
      ball(g, 100, 92, 70, '#f0d8ff', '#8b5cf6', '#2a0a5a'); g.lineWidth = 4; g.strokeStyle = '#1a0630'; g.beginPath(); g.arc(100, 92, 70, 0, 7); g.stroke();
      g.save(); g.beginPath(); g.arc(100, 92, 66, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(100 + i * 8, 100 - i * 6, 50 - i * 12, 18, -.4, 0, 7); g.fill(); } g.restore();
      star(g, 100, 96, 22, 8, 4); g.fillStyle = '#fff'; g.fill(); shine(g, 74, 64, 22);
    },
    skull(g) {
      shadow(g, 188, 56);
      g.beginPath(); g.moveTo(40, 100); g.bezierCurveTo(30, 30, 170, 30, 160, 100); g.bezierCurveTo(160, 124, 146, 132, 140, 140); g.lineTo(140, 170); g.lineTo(60, 170); g.lineTo(60, 140); g.bezierCurveTo(54, 132, 40, 124, 40, 100); g.closePath();
      g.fillStyle = rg(g, 84, 70, 8, 110, '#ffffff', '#ece4d4', '#a8987a'); g.fill(); stroke(g, 5, '#2a2010');
      g.fillStyle = '#1a1208'; [[74, 100], [126, 100]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 19, 21, 0, 0, 7); g.fill(); });
      g.fillStyle = '#ff2d00'; [[74, 102], [126, 102]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); });
      path(g, [[100, 116], [90, 136], [110, 136]]); g.fillStyle = '#1a1208'; g.fill();
      g.strokeStyle = '#2a2010'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(72 + i * 14, 150); g.lineTo(72 + i * 14, 170); g.stroke(); }
    },
    moon(g) {
      const c = document.createElement('canvas'); c.width = c.height = 200; const m = c.getContext('2d');
      m.beginPath(); m.arc(100, 100, 80, 0, 7); m.fillStyle = '#5a4000'; m.fill(); m.beginPath(); m.arc(100, 100, 76, 0, 7); m.fillStyle = rg(m, 60, 80, 6, 100, '#fffbe0', '#ffe27a', '#c8960a'); m.fill();
      m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(138, 76, 66, 0, 7); m.fill(); g.drawImage(c, 0, 0);
      [[150, 150, 10], [164, 40, 8], [40, 30, 6]].forEach(([x, y, r]) => { g.save(); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 10; star(g, x, y, r, r * .3, 4); g.fill(); g.restore(); });
    },
    wolf(g) {
      shadow(g, 188, 56);
      path(g, [[44, 20], [74, 60], [126, 60], [156, 20], [150, 90], [176, 120], [130, 176], [100, 190], [70, 176], [24, 120], [50, 90]]);
      g.fillStyle = lg(g, 0, 20, 0, 190, '#c9d1da', '#6a7684', '#2a323c'); g.fill(); stroke(g, 5, '#0a0e12');
      path(g, [[100, 96], [130, 130], [114, 170], [100, 180], [86, 170], [70, 130]]); g.fillStyle = '#eef2f6'; g.fill();
      [[74, 100], [126, 100]].forEach(([x, y]) => { g.fillStyle = '#ffd21f'; g.beginPath(); g.ellipse(x, y, 11, 8, x < 100 ? .3 : -.3, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); });
      g.beginPath(); g.ellipse(100, 162, 14, 10, 0, 0, 7); g.fillStyle = '#111'; g.fill();
    },
    horusEye(g) {
      g.beginPath(); g.moveTo(20, 96); g.quadraticCurveTo(100, 30, 180, 96); g.quadraticCurveTo(100, 150, 20, 96); g.fillStyle = '#fff8e6'; g.fill(); stroke(g, 10, '#0a1a4a');
      ball(g, 100, 94, 30, '#9cf7ff', '#1e6bff', '#0a1a4a'); g.fillStyle = '#000'; g.beginPath(); g.arc(100, 94, 12, 0, 7); g.fill(); shine(g, 90, 84, 8);
      g.lineWidth = 9; g.strokeStyle = '#0a1a4a'; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, 56); g.quadraticCurveTo(100, 20, 176, 60); g.stroke();
      g.beginPath(); g.moveTo(96, 130); g.lineTo(90, 176); g.quadraticCurveTo(70, 190, 60, 170); g.stroke(); g.beginPath(); g.moveTo(140, 124); g.quadraticCurveTo(160, 150, 176, 130); g.stroke();
      g.strokeStyle = gold(g, 20, 180); g.lineWidth = 3; g.beginPath(); g.moveTo(20, 96); g.quadraticCurveTo(100, 30, 180, 96); g.stroke();
    }
  });
  // frühere Emoji-Symbole → Zeichnung (Kennungen der Automaten bleiben gleich)
  const MAP = { '🏮': 'lantern', '⛏️': 'pickaxe', '🐉': 'dragon', '🐯': 'tiger', '🐟': 'koi', '🧧': 'envelope', '🎩': 'tophat', '🍺': 'beer', '💰': 'moneybag', '🦅': 'falcon',
    '🪲': 'scarab', '🏺': 'amphora', '🐈‍⬛': 'cat', '🐍': 'cobra', '⚱️': 'urn', '💍': 'ring', '🐞': 'ladybug', '🦜': 'parrot', '⚓': 'anchor', '⛵': 'ship', '🧰': 'toolbox',
    '🃏': 'joker', '🔮': 'crystalball', '☠️': 'skull', '🌙': 'moon', '🐺': 'wolf', '👁️': 'horusEye' };
  S.EMOJI_ART = MAP;
  ART.jokerWild = g => { g.save(); g.translate(100, 80); g.scale(.78, .78); g.translate(-100, -100); ART.joker(g); g.restore(); text(g, 'JOKER', 100, 172, 34, gold(g, 156, 190), '#2a0040', 7); };
})(typeof globalThis !== 'undefined' ? globalThis : this);
