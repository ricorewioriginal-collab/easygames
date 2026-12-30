/* Wolkenpiraten – Bauwerke in 2,5D-Illustration: 28 Bauformen × 9 Dachformen × 5 Ausbaustufen, Baustelle und Schadensbild.
 * Jede Stufe sieht man deutlich: 1 Fundament + Gerüst, 2 Rohbau mit Dach, 3 Anbau + Fenster, 4 Schmuck (Fahnen, Laternen, Pflanzen), 5 Goldstufe mit Leuchten.
 * Koordinaten: Einheiten, Ursprung = Mitte der Grundfläche, y nach oben negativ. Ergebnis wird als Bild zwischengespeichert. */
(function (SW) {
  'use strict';
  const P = SW.Paint, K = 2;               // Bildpunkte pro Einheit im Zwischenspeicher
  const lw = 3;                            // Konturbreite in Einheiten
  // Farben eines Bauwerks aus der Inselpalette
  function colors(pal, idx) {
    const wall = P.mix(pal.rock, '#fff6e8', 0.55), roof = [pal.accent2, pal.accent, P.mix(pal.accent2, pal.accent, 0.5), pal.grass2, P.shade(pal.accent, -0.15)][idx % 5];
    return { wall, wall2: P.shade(wall, -0.22), wall3: P.shade(wall, -0.4), roof, roof2: P.shade(roof, -0.3), trim: pal.accent, glow: pal.glow, wood: '#a86a3c', wood2: '#7a4a26', stone: P.mix(pal.rock2, '#9aa0b8', 0.3), gold: '#ffcc2a', glass: P.mix(pal.glow, '#9fe8ff', 0.5) };
  }
  // ---- Grundformen ----
  function box(x, cx, base, W, H, D, c, flatTop) {
    // Seite rechts (dunkler), Front, optional Deckfläche
    const L = cx - W / 2, R = cx + W / 2, T = base - H, dy = D * 0.5;
    P.poly(x, [[R, base], [R + D, base - dy], [R + D, T - dy], [R, T]]); P.fill(x, P.lin(x, R, 0, R + D, 0, [c.wall2, c.wall3]), true, lw);
    x.beginPath(); x.rect(L, T, W, H); P.fill(x, P.lin(x, 0, T, 0, base, [P.shade(c.wall, 0.12), c.wall, P.shade(c.wall, -0.08)]), true, lw);
    if (flatTop) { P.poly(x, [[L, T], [R, T], [R + D, T - dy], [L + D, T - dy]]); P.fill(x, P.shade(c.wall, 0.25), true, lw); }
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(L + lw, T + lw, W * 0.12, H - lw * 2);
  }
  function cyl(x, cx, base, W, H, col, top) {
    const rx = W / 2, ry = W * 0.16, T = base - H;
    x.beginPath(); x.moveTo(cx - rx * (top || 1), T); x.lineTo(cx - rx, base); x.ellipse(cx, base, rx, ry, 0, Math.PI, 0, true); x.lineTo(cx + rx * (top || 1), T); x.ellipse(cx, T, rx * (top || 1), ry * (top || 1), 0, 0, Math.PI, false); x.closePath();
    P.fill(x, P.lin(x, cx - rx, 0, cx + rx, 0, [P.shade(col, 0.25), col, [0.7, P.shade(col, -0.2)], P.shade(col, -0.42)]), true, lw);
    P.ell(x, cx, T, rx * (top || 1), ry * (top || 1)); P.fill(x, P.shade(col, 0.3), true, lw);
  }
  function windows(x, cx, base, W, H, rows, cols, c, lit) {
    const ww = Math.min(22, W / (cols * 1.9)), wh = ww * 1.35, gapx = W / cols, gapy = H / (rows + 0.6);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const X = cx - W / 2 + gapx * (k + 0.5) - ww / 2, Y = base - gapy * (r + 1) - wh * 0.2;
      x.beginPath(); x.moveTo(X, Y + wh); x.lineTo(X, Y + ww / 2); x.arc(X + ww / 2, Y + ww / 2, ww / 2, Math.PI, 0); x.lineTo(X + ww, Y + wh); x.closePath();
      P.fill(x, lit ? P.lin(x, 0, Y, 0, Y + wh, ['#fff8c8', c.glow, '#ffb84a']) : P.lin(x, 0, Y, 0, Y + wh, ['#8fd8ff', '#3a78c8']), true, lw * 0.8);
      x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + ww / 2, Y + 2); x.lineTo(X + ww / 2, Y + wh - 1); x.stroke();
    }
  }
  function door(x, cx, base, w, c) {
    const h = w * 1.5; x.beginPath(); x.moveTo(cx - w / 2, base); x.lineTo(cx - w / 2, base - h + w / 2); x.arc(cx, base - h + w / 2, w / 2, Math.PI, 0); x.lineTo(cx + w / 2, base); x.closePath();
    P.fill(x, P.lin(x, 0, base - h, 0, base, [c.wood, c.wood2]), true, lw); P.ell(x, cx + w * 0.25, base - h * 0.42, 2, 2); x.fillStyle = c.gold; x.fill();
  }
  // ---- Dächer ----
  function roof(x, kind, cx, top, W, D, c, s) {
    const dy = D * 0.5, col = c.roof;
    const grad = (y0, y1) => P.lin(x, 0, y0, 0, y1, [P.shade(col, 0.3), col, P.shade(col, -0.2)]);
    if (kind === 'gable') {
      const H = W * 0.5, L = cx - W / 2 - 8, R = cx + W / 2 + 8;
      P.poly(x, [[cx, top - H], [cx + D, top - H - dy], [R + D, top - dy], [R, top]]); P.fill(x, P.lin(x, cx, 0, R + D, 0, [P.shade(col, -0.1), c.roof2]), true, lw);
      P.poly(x, [[L, top], [cx, top - H], [R, top]]); P.fill(x, grad(top - H, top), true, lw);
      x.strokeStyle = 'rgba(0,0,0,.15)'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { const y = top - H + H * i / 4, k = (i / 4); x.beginPath(); x.moveTo(cx - (W / 2 + 8) * k, y); x.lineTo(cx + (W / 2 + 8) * k, y); x.stroke(); }
      return top - H;
    }
    if (kind === 'cone' || kind === 'spire') {
      const H = kind === 'spire' ? W * 1.35 : W * 0.75, rx = W / 2 + 6;
      x.beginPath(); x.moveTo(cx - rx, top); x.quadraticCurveTo(cx - rx * 0.4, top - H * 0.45, cx, top - H); x.quadraticCurveTo(cx + rx * 0.4, top - H * 0.45, cx + rx, top); x.ellipse(cx, top, rx, rx * 0.22, 0, 0, Math.PI, false); x.closePath();
      P.fill(x, P.lin(x, cx - rx, 0, cx + rx, 0, [P.shade(col, 0.3), col, P.shade(col, -0.35)]), true, lw);
      return top - H;
    }
    if (kind === 'dome' || kind === 'onion') {
      const rx = W / 2 + 4, H = kind === 'onion' ? W * 0.9 : W * 0.55;
      x.beginPath(); x.moveTo(cx - rx, top);
      if (kind === 'onion') { x.bezierCurveTo(cx - rx * 1.25, top - H * 0.55, cx - rx * 0.1, top - H * 0.7, cx, top - H); x.bezierCurveTo(cx + rx * 0.1, top - H * 0.7, cx + rx * 1.25, top - H * 0.55, cx + rx, top); }
      else x.ellipse(cx, top, rx, H, 0, Math.PI, 0);
      x.closePath(); P.fill(x, P.rad(x, cx, top - H * 0.4, 2, rx * 1.2, [P.shade(col, 0.45), col, P.shade(col, -0.35)], cx - rx * 0.35, top - H * 0.7), true, lw);
      P.shine(x, cx - rx * 0.35, top - H * 0.6, rx * 0.25, H * 0.15, 0.6);
      return top - H;
    }
    if (kind === 'flat') {
      const L = cx - W / 2 - 4, n = Math.max(3, Math.round(W / 24)), bw = (W + 8) / (n * 2 - 1);
      for (let i = 0; i < n; i++) { x.beginPath(); x.rect(L + i * bw * 2, top - 12, bw, 12); P.fill(x, c.stone, true, lw * 0.8); }
      x.beginPath(); x.rect(L, top - 3, W + 8, 6); P.fill(x, P.shade(c.stone, 0.2), true, lw * 0.8);
      return top - 12;
    }
    if (kind === 'tiers') {
      let y = top, w = W + 30;
      for (let i = 0; i < 3; i++) { const h = 16; x.beginPath(); x.moveTo(cx - w / 2 - 10, y); x.quadraticCurveTo(cx - w / 2, y - h * 0.4, cx - w / 2 + 12, y - h); x.lineTo(cx + w / 2 - 12, y - h); x.quadraticCurveTo(cx + w / 2, y - h * 0.4, cx + w / 2 + 10, y); x.closePath(); P.fill(x, grad(y - h, y), true, lw); y -= h; if (i < 2) { x.beginPath(); x.rect(cx - w * 0.3, y - 14, w * 0.6, 14); P.fill(x, c.wall, true, lw); y -= 14; } w *= 0.7; }
      return y;
    }
    if (kind === 'crystal') {
      const H = W * 0.8; [[-0.28, 0.6, '#c8f6ff'], [0.26, 0.7, '#9fe8ff'], [0, 1, P.mix(c.glow, '#8ff4ff', 0.5)]].forEach(([dx, k, cc]) => {
        const px = cx + dx * W, h = H * k, w = W * 0.22; P.poly(x, [[px - w, top], [px - w * 0.6, top - h * 0.75], [px, top - h], [px + w * 0.6, top - h * 0.75], [px + w, top]]); P.fill(x, P.lin(x, px - w, 0, px + w, 0, ['#ffffff', cc, P.shade(cc, -0.35)]), true, lw);
      });
      return top - H;
    }
    return top;
  }
  // ---- Schmuck ----
  function flag(x, px, py, col, h) { x.strokeStyle = P.OUT; x.lineWidth = lw; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - h); x.stroke(); x.beginPath(); x.moveTo(px, py - h); x.quadraticCurveTo(px + h * 0.3, py - h * 1.02, px + h * 0.5, py - h * 0.86); x.quadraticCurveTo(px + h * 0.3, py - h * 0.72, px, py - h * 0.66); x.closePath(); P.fill(x, col, true, lw * 0.7); }
  function lamp(x, px, py, c) { x.strokeStyle = P.OUT; x.lineWidth = lw; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 34); x.stroke(); P.ell(x, px, py - 40, 7, 8); P.fill(x, P.rad(x, px, py - 40, 1, 9, ['#fff', c.glow, '#ffb84a']), true, lw * 0.7); }
  function plant(x, px, py, col) { P.rr(x, px - 8, py - 12, 16, 12, 3); P.fill(x, '#c86a3a', true, lw * 0.7); P.ell(x, px, py - 20, 12, 11); P.fill(x, P.rad(x, px - 3, py - 24, 1, 14, [P.shade(col, 0.35), col, P.shade(col, -0.3)]), true, lw * 0.8); }
  function topper(x, px, py, s, c) {
    if (s >= 5) { x.save(); x.shadowColor = c.gold; x.shadowBlur = 14; P.star(x, px, py - 14, 5, 13, 6, -Math.PI / 2); P.fill(x, P.lin(x, 0, py - 28, 0, py, ['#fff7b0', c.gold, '#e88a10']), true, lw * 0.8); x.restore(); }
    else if (s >= 4) { flag(x, px, py, c.trim, 34); }
    else { x.strokeStyle = P.OUT; x.lineWidth = lw; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 12); x.stroke(); P.ell(x, px, py - 14, 4, 4); P.fill(x, c.gold, true, 2); }
  }
  function scaffold(x, cx, base, W, H) {
    x.strokeStyle = '#8a5a30'; x.lineWidth = 4; x.lineCap = 'round';
    for (let i = 0; i <= 3; i++) { const px = cx - W / 2 - 6 + (W + 12) * i / 3; x.beginPath(); x.moveTo(px, base); x.lineTo(px, base - H - 26); x.stroke(); }
    for (let k = 1; k <= 3; k++) { const y = base - (H + 20) * k / 3; x.beginPath(); x.moveTo(cx - W / 2 - 12, y); x.lineTo(cx + W / 2 + 12, y); x.stroke(); }
    x.strokeStyle = '#c89a5a'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - W / 2 - 6, base); x.lineTo(cx + W / 2 + 6, base - H - 20); x.stroke();
  }
  // ---- Baustelle (Stufe 0) ----
  function plot(x, W) {
    P.ell(x, 0, 0, W * 0.6, W * 0.2); P.fill(x, P.rad(x, 0, -4, 2, W * 0.6, ['#c89a6a', '#a8784a', 'rgba(140,90,50,.6)']), 'rgba(90,50,30,.5)', 2);
    x.setLineDash([6, 5]); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; P.ell(x, 0, 0, W * 0.48, W * 0.15); x.stroke(); x.setLineDash([]);
    for (const a of [0.4, 2.7, 3.6, 5.9]) { const px = Math.cos(a) * W * 0.5, py = Math.sin(a) * W * 0.17; x.beginPath(); x.rect(px - 3, py - 22, 6, 22); P.fill(x, '#c88a4a', true, 2); }
    // Schild mit Hammer
    x.beginPath(); x.rect(-2, -48, 5, 48); P.fill(x, '#8a5a30', true, 2);
    P.rr(x, -22, -70, 44, 30, 6); P.fill(x, P.lin(x, 0, -70, 0, -40, ['#ffe08a', '#f2a628']), true, lw);
    x.fillStyle = P.OUT; x.font = '900 24px Fredoka, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('+', 0, -54);
  }
  // ---- Bauformen ----
  // Rückgabe: Dachspitze (für den Aufsatz)
  const ARCH = {
    _box(x, b, s, c, o) {
      const W = 120 * b.wide * (o.wk || 1), H = 110 * b.tall * (o.hk || 1) * [0, 0.45, 0.78, 1, 1, 1.06][s], D = W * 0.32;
      if (s === 1) scaffold(x, 0, 0, W, H);
      box(x, 0, 0, W, H, D, c, s === 1 || b.roof === 'flat' || b.roof === 'none');
      if (s >= 2) { windows(x, 0, 0, W, H, Math.max(1, Math.round(H / 60)), Math.max(2, Math.round(W / 45)), c, s >= 3 || o.night); door(x, 0, 0, Math.min(28, W * 0.22), c); }
      let top = -H;
      if (s >= 2 && b.roof !== 'none') top = roof(x, b.roof === 'flat' ? 'flat' : b.roof, D * 0.25, -H, W, D, c, s);
      return top;
    },
    house(x, b, s, c, o) {
      if (s >= 3) { x.save(); x.translate(-62 * b.wide, 0); ARCH._box(x, { wide: 0.45, tall: 0.6, roof: 'gable' }, Math.min(s, 4), c, o); x.restore(); }
      const t = ARCH._box(x, b, s, c, o);
      if (s >= 3) { x.beginPath(); x.rect(30, -110 * b.tall - 30, 14, 34); P.fill(x, c.stone, true, lw); }
      return t;
    },
    hall(x, b, s, c, o) { const t = ARCH._box(x, b, s, c, Object.assign({ wk: 1.15, hk: 0.85 }, o)); if (s >= 3) for (let i = -2; i <= 2; i++) { x.beginPath(); x.rect(i * 26 - 5, -60, 10, 60); P.fill(x, P.lin(x, i * 26 - 5, 0, i * 26 + 5, 0, ['#fff', c.wall2]), true, 2); } return t; },
    market(x, b, s, c, o) {
      const t = ARCH._box(x, b, s, c, Object.assign({ hk: 0.75 }, o));
      if (s >= 2) { const W = 140 * b.wide, n = 5; for (let i = 0; i < n; i++) { const X = -W / 2 + i * W / n; x.beginPath(); x.moveTo(X, -54); x.lineTo(X + W / n, -54); x.lineTo(X + W / n, -40); x.arc(X + W / n / 2, -40, W / n / 2, 0, Math.PI); x.closePath(); P.fill(x, i % 2 ? '#ffffff' : c.trim, true, 2); } }
      if (s >= 4) { [[-40, '#ff6b6b'], [0, '#ffcc2a'], [40, '#7bd88f']].forEach(([px, col]) => { P.ell(x, px, -6, 12, 7); P.fill(x, col, true, 2); }); }
      return t;
    },
    factory(x, b, s, c, o) {
      const t = ARCH._box(x, b, s, c, o);
      if (s >= 2) { x.beginPath(); x.rect(26, -110 * b.tall - 40, 20, 60); P.fill(x, P.lin(x, 26, 0, 46, 0, [c.stone, P.shade(c.stone, -0.3)]), true, lw); x.beginPath(); x.rect(23, -110 * b.tall - 46, 26, 8); P.fill(x, P.shade(c.stone, -0.2), true, 2); }
      if (s >= 3) { P.star(x, -30, -110 * b.tall * 0.6, 8, 20, 15, 0); P.fill(x, P.lin(x, 0, -90, 0, -40, ['#ffe08a', '#c8962a']), true, 2); P.ell(x, -30, -110 * b.tall * 0.6, 6, 6); P.fill(x, c.wall3, true, 2); }
      return t;
    },
    station(x, b, s, c, o) { const t = ARCH._box(x, b, s, c, Object.assign({ wk: 1.1, hk: 0.8 }, o)); if (s >= 3) { P.ell(x, 0, -88 * b.tall * 0.8 - 6, 14, 14); P.fill(x, '#fff', true, lw); x.strokeStyle = P.OUT; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -88 * b.tall * 0.8 - 6); x.lineTo(0, -88 * b.tall * 0.8 - 16); x.moveTo(0, -88 * b.tall * 0.8 - 6); x.lineTo(7, -88 * b.tall * 0.8 - 2); x.stroke(); } return t; },
    theater(x, b, s, c, o) {
      const t = ARCH._box(x, b, s, c, o);
      if (s >= 2) { const W = 70 * b.wide; x.beginPath(); x.moveTo(-W / 2, 0); x.lineTo(-W / 2, -50); x.arc(0, -50, W / 2, Math.PI, 0); x.lineTo(W / 2, 0); x.closePath(); P.fill(x, P.lin(x, 0, -90, 0, 0, ['#ff5a6a', '#a81838']), true, lw); }
      if (s >= 4) { P.ell(x, -50, -20, 10, 12); P.fill(x, '#ffe25a', true, 2); P.ell(x, 50, -20, 10, 12); P.fill(x, '#9fe8ff', true, 2); }
      return t;
    },
    greenhouse(x, b, s, c, o) {
      const W = 130 * b.wide, H = 90 * b.tall * [0, 0.4, 0.8, 1, 1, 1.05][s];
      if (s === 1) scaffold(x, 0, 0, W, H);
      x.beginPath(); x.moveTo(-W / 2, 0); x.lineTo(-W / 2, -H); x.ellipse(0, -H, W / 2, s >= 2 ? W * 0.4 : 1, 0, Math.PI, 0); x.lineTo(W / 2, 0); x.closePath();
      x.save(); x.globalAlpha = 0.85; P.fill(x, P.lin(x, -W / 2, -H, W / 2, 0, ['#e8ffff', c.glass, P.shade(c.glass, -0.3)]), true, lw); x.restore();
      x.strokeStyle = '#f8fbff'; x.lineWidth = 3; for (let i = 1; i < 5; i++) { const px = -W / 2 + W * i / 5; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, -H - (s >= 2 ? Math.sqrt(Math.max(0, 1 - Math.pow(px / (W / 2), 2))) * W * 0.4 : 0)); x.stroke(); }
      if (s >= 3) for (let i = 0; i < 4; i++) plant(x, -W / 2 + 20 + i * (W - 40) / 3, -4, i % 2 ? '#3fb86a' : '#7bd88f');
      return -H - (s >= 2 ? W * 0.4 : 0);
    },
    temple(x, b, s, c, o) {
      const W = 130 * b.wide, H = 90 * b.tall * [0, 0.45, 0.8, 1, 1, 1.05][s];
      x.beginPath(); x.rect(-W / 2 - 10, -14, W + 20, 14); P.fill(x, c.stone, true, lw);
      if (s === 1) scaffold(x, 0, -14, W, H);
      const n = 5; for (let i = 0; i < n; i++) { const px = -W / 2 + 10 + i * (W - 20) / (n - 1); x.beginPath(); x.rect(px - 7, -14 - H, 14, H); P.fill(x, P.lin(x, px - 7, 0, px + 7, 0, ['#ffffff', c.wall, c.wall2]), true, 2); }
      if (s >= 2) { x.beginPath(); x.rect(-W / 2 - 8, -14 - H - 12, W + 16, 12); P.fill(x, c.wall, true, lw); P.poly(x, [[-W / 2 - 12, -26 - H], [0, -26 - H - W * 0.28], [W / 2 + 12, -26 - H]]); P.fill(x, P.lin(x, 0, -26 - H - W * 0.28, 0, -26 - H, [P.shade(c.roof, 0.3), c.roof]), true, lw); }
      return -26 - H - W * 0.28;
    },
    palace(x, b, s, c, o) {
      if (s >= 3) for (const sx of [-1, 1]) { x.save(); x.translate(sx * 70 * b.wide, 0); ARCH.tower(x, { wide: 0.38, tall: b.tall * 0.95, roof: b.roof === 'onion' ? 'onion' : 'cone' }, Math.min(s, 4), c, o); x.restore(); }
      return ARCH._box(x, b, s, c, Object.assign({ wk: 0.95 }, o));
    },
    pagoda(x, b, s, c, o) { const W = 80 * b.wide, H = 60 * b.tall * [0, 0.5, 0.8, 1, 1, 1.05][s]; box(x, 0, 0, W, H, W * 0.3, c, s === 1); if (s >= 2) { door(x, 0, 0, 20, c); return roof(x, 'tiers', W * 0.08, -H, W, W * 0.3, c, s); } return -H; },
    tower(x, b, s, c, o) {
      const W = 64 * b.wide * 1.3, H = 150 * b.tall * [0, 0.4, 0.75, 1, 1, 1.06][s];
      if (s === 1) scaffold(x, 0, 0, W, H);
      cyl(x, 0, 0, W, H, c.wall);
      if (s >= 2) { for (let k = 1; k <= Math.max(1, Math.round(H / 55)); k++) windows(x, 0, -H * (k - 1) / Math.max(1, Math.round(H / 55)), W * 0.5, H / Math.max(1, Math.round(H / 55)), 1, 1, c, s >= 3 || o.night); door(x, 0, 0, Math.min(22, W * 0.35), c); }
      if (s >= 2 && b.roof !== 'none') return roof(x, b.roof === 'flat' ? 'flat' : b.roof === 'gable' ? 'cone' : b.roof, 0, -H, W, 0, c, s);
      return -H;
    },
    lighthouse(x, b, s, c, o) {
      const W = 58 * b.wide * 1.4, H = 160 * b.tall * [0, 0.35, 0.7, 1, 1, 1.05][s];
      if (s === 1) scaffold(x, 0, 0, W, H);
      cyl(x, 0, 0, W, H, '#ffffff', 0.7);
      x.save(); x.beginPath(); x.moveTo(-W / 2, 0); x.lineTo(-W * 0.35, -H); x.lineTo(W * 0.35, -H); x.lineTo(W / 2, 0); x.closePath(); x.clip();
      x.fillStyle = P.alpha(c.trim, 0.9); for (let k = 0; k < 3; k++) x.fillRect(-W, -H * (k * 0.33 + 0.12), W * 2, H * 0.12); x.restore();
      if (s >= 2) { const y = -H; x.beginPath(); x.rect(-W * 0.3, y - 30, W * 0.6, 30); P.fill(x, P.rad(x, 0, y - 15, 2, W * 0.5, ['#ffffff', c.glow, '#ffb84a']), true, lw); return roof(x, 'dome', 0, y - 30, W * 0.62, 0, c, s); }
      return -H;
    },
    clocktower(x, b, s, c, o) { const t = ARCH._box(x, Object.assign({}, b, { wide: b.wide * 0.6, tall: b.tall * 1.4 }), s, c, o); if (s >= 2) { const y = -110 * b.tall * 1.4 * 0.72; P.ell(x, 0, y, 18, 18); P.fill(x, '#fff8e0', true, lw); x.strokeStyle = P.OUT; x.lineWidth = 3; x.beginPath(); x.moveTo(0, y); x.lineTo(0, y - 12); x.moveTo(0, y); x.lineTo(9, y + 4); x.stroke(); } return t; },
    obelisk(x, b, s, c, o) {
      const W = 46 * b.wide * 1.3, H = 170 * b.tall * [0, 0.35, 0.7, 1, 1, 1.05][s];
      x.beginPath(); x.rect(-W, -16, W * 2, 16); P.fill(x, c.stone, true, lw);
      P.poly(x, [[-W / 2, -16], [-W * 0.32, -16 - H], [0, -16 - H - W * 0.5], [W * 0.32, -16 - H], [W / 2, -16]]); P.fill(x, P.lin(x, -W / 2, 0, W / 2, 0, [P.shade(c.wall, 0.2), c.wall, c.wall3]), true, lw);
      if (s >= 3) { x.fillStyle = c.glow; for (let k = 0; k < 4; k++) { P.star(x, 0, -30 - k * H / 4.5, 4, 6, 2, 0); x.fill(); } }
      return -16 - H - W * 0.5;
    },
    windmill(x, b, s, c, o) {
      const W = 70 * b.wide * 1.3, H = 120 * b.tall * [0, 0.4, 0.8, 1, 1, 1.05][s];
      if (s === 1) scaffold(x, 0, 0, W, H);
      cyl(x, 0, 0, W, H, c.wall, 0.65); if (s >= 2) door(x, 0, 0, 20, c);
      let top = -H; if (s >= 2) top = roof(x, 'cone', 0, -H, W * 0.7, 0, c, s);
      if (s >= 3) { const cy = -H - 6; x.save(); x.translate(0, cy); for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); P.rr(x, -6, 6, 12, H * 0.62, 3); P.fill(x, '#fff7e6', true, 2); x.strokeStyle = c.wood2; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 8); x.lineTo(0, H * 0.6); x.stroke(); } x.restore(); P.ell(x, 0, cy, 7, 7); P.fill(x, c.wood, true, 2); }
      return top;
    },
    dome(x, b, s, c, o) {
      const W = 120 * b.wide, H = 60 * b.tall * [0, 0.45, 0.8, 1, 1, 1.05][s];
      if (s === 1) scaffold(x, 0, 0, W, H);
      cyl(x, 0, 0, W, H, c.wall); if (s >= 2) { windows(x, 0, 0, W * 0.8, H, 1, 3, c, s >= 3 || o.night); return roof(x, b.roof === 'onion' ? 'onion' : 'dome', 0, -H, W * 0.9, 0, c, s); }
      return -H;
    },
    igloo(x, b, s, c, o) { const W = 120 * b.wide, H = W * 0.5 * [0, 0.5, 0.85, 1, 1, 1.05][s]; x.beginPath(); x.ellipse(0, 0, W / 2, H, 0, Math.PI, 0); x.closePath(); P.fill(x, P.rad(x, -W * 0.2, -H * 0.6, 2, W * 0.7, ['#ffffff', '#dff4ff', '#9fcfff']), true, lw); x.strokeStyle = 'rgba(90,140,200,.4)'; x.lineWidth = 2; for (let k = 1; k < 4; k++) { x.beginPath(); x.ellipse(0, 0, W / 2 * (1 - k * 0.02), H * k / 4, 0, Math.PI, 0); x.stroke(); } if (s >= 2) door(x, 0, 0, 26, { wood: '#6fb8e8', wood2: '#3a78c8', gold: c.gold }); return -H; },
    mushroom(x, b, s, c, o) {
      const W = 120 * b.wide, H = 100 * b.tall * [0, 0.45, 0.8, 1, 1, 1.05][s];
      cyl(x, 0, 0, W * 0.45, H * 0.8, '#fff2df'); if (s >= 2) { door(x, 0, 0, 18, c); windows(x, 0, -H * 0.3, W * 0.3, H * 0.4, 1, 1, c, s >= 3 || o.night); }
      if (s >= 2) { x.beginPath(); x.ellipse(0, -H * 0.78, W / 2 + 10, H * 0.5, 0, Math.PI, 0); x.quadraticCurveTo(0, -H * 0.66, -W / 2 - 10, -H * 0.78); x.closePath(); P.fill(x, P.rad(x, -W * 0.15, -H * 1.1, 2, W * 0.7, [P.shade(c.roof, 0.4), c.roof, P.shade(c.roof, -0.3)]), true, lw); x.fillStyle = '#fff'; [[-0.25, -1.0], [0.1, -1.15], [0.3, -0.92]].forEach(([dx, dy]) => { P.ell(x, dx * W, dy * H, 9, 6); x.fill(); }); return -H * 1.28; }
      return -H * 0.8;
    },
    tent(x, b, s, c, o) { const W = 130 * b.wide, H = 100 * b.tall * [0, 0.5, 0.85, 1, 1, 1.05][s]; P.poly(x, [[-W / 2, 0], [0, -H], [W / 2, 0]]); P.fill(x, P.lin(x, -W / 2, 0, W / 2, 0, ['#ffffff', c.roof, P.shade(c.roof, -0.3)]), true, lw); x.fillStyle = P.alpha('#ffffff', 0.6); for (let k = -2; k <= 2; k += 2) { P.poly(x, [[k * W / 8 - 6, 0], [0, -H], [k * W / 8 + 6, 0]]); x.fill(); } if (s >= 2) { P.poly(x, [[-16, 0], [0, -H * 0.45], [16, 0]]); P.fill(x, c.wood2, true, 2); } return -H; },
    pyramid(x, b, s, c, o) { const W = 150 * b.wide, H = W * 0.65 * [0, 0.4, 0.75, 1, 1, 1.05][s], n = 5; for (let k = 0; k < n; k++) { const w = W * (1 - k / n), y = -H * k / n; x.beginPath(); x.rect(-w / 2, y - H / n, w, H / n); P.fill(x, P.lin(x, -w / 2, 0, w / 2, 0, [P.shade(c.wall, 0.2), c.wall, c.wall3]), true, 2); } if (s >= 2) door(x, 0, 0, 20, c); return -H; },
    crystal(x, b, s, c, o) { const W = 120 * b.wide; x.beginPath(); x.ellipse(0, -4, W / 2, 12, 0, 0, Math.PI * 2); P.fill(x, c.stone, true, lw); return roof(x, 'crystal', 0, -6, W * [0, 0.5, 0.75, 1, 1.05, 1.15][s], 0, c, s) - 0; },
    treehouse(x, b, s, c, o) {
      const H = 140 * b.tall * [0, 0.4, 0.75, 1, 1, 1.05][s];
      x.beginPath(); x.moveTo(-14, 0); x.quadraticCurveTo(-8, -H * 0.5, -10, -H * 0.8); x.lineTo(10, -H * 0.8); x.quadraticCurveTo(8, -H * 0.5, 14, 0); x.closePath(); P.fill(x, P.lin(x, -14, 0, 14, 0, ['#c88a5a', '#7a4a26']), true, lw);
      const leaf = P.mix(c.roof, '#3fb86a', 0.6);
      for (const [dx, dy, r] of [[-38, -0.95, 34], [36, -1.0, 32], [0, -1.18, 40]]) { P.ell(x, dx, dy * H, r, r * 0.85); P.fill(x, P.rad(x, dx - r * 0.3, dy * H - r * 0.4, 2, r * 1.2, [P.shade(leaf, 0.35), leaf, P.shade(leaf, -0.3)]), true, lw); }
      if (s >= 2) { x.save(); x.translate(0, -H * 0.72); ARCH._box(x, { wide: 0.55, tall: 0.45, roof: 'gable' }, Math.min(4, s), c, o); x.restore(); }
      return -H * 1.18 - 30;
    },
    fountain(x, b, s, c, o) {
      const W = 130 * b.wide; P.ell(x, 0, -6, W / 2, 18); P.fill(x, c.stone, true, lw); P.ell(x, 0, -12, W / 2 - 10, 12); P.fill(x, P.lin(x, 0, -24, 0, 0, ['#bff4ff', '#3aa8e8']), true, 2);
      let top = -14; if (s >= 2) { x.beginPath(); x.rect(-8, -14 - 50, 16, 50); P.fill(x, c.wall, true, 2); P.ell(x, 0, -64, 28, 8); P.fill(x, c.stone, true, 2); top = -70; }
      if (s >= 3) { x.strokeStyle = 'rgba(190,240,255,.95)'; x.lineWidth = 4; x.lineCap = 'round'; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, -80); x.quadraticCurveTo(d * 30, -110, d * 44, -18); x.stroke(); } top = -100; }
      return top;
    },
    arch(x, b, s, c, o) { return ARCH.gate(x, b, s, c, Object.assign({ round: true }, o)); },
    gate(x, b, s, c, o) {
      const W = 130 * b.wide, H = 120 * b.tall * [0, 0.45, 0.8, 1, 1, 1.05][s];
      for (const sx of [-1, 1]) { x.beginPath(); x.rect(sx * W / 2 - 14, -H, 28, H); P.fill(x, P.lin(x, sx * W / 2 - 14, 0, sx * W / 2 + 14, 0, [P.shade(c.wall, 0.2), c.wall, c.wall3]), true, lw); }
      if (s >= 2) { x.beginPath(); x.moveTo(-W / 2 - 16, -H); x.lineTo(-W / 2 - 16, -H - 18); if (o.round) x.quadraticCurveTo(0, -H - 70, W / 2 + 16, -H - 18); else x.lineTo(W / 2 + 16, -H - 18); x.lineTo(W / 2 + 16, -H); if (o.round) x.quadraticCurveTo(0, -H - 46, -W / 2 - 16, -H); x.closePath(); P.fill(x, P.lin(x, 0, -H - 60, 0, -H, [P.shade(c.roof, 0.3), c.roof]), true, lw); }
      if (s >= 3) { x.save(); x.globalAlpha = 0.55; P.ell(x, 0, -H * 0.5, W * 0.36, H * 0.45); x.fillStyle = P.rad(x, 0, -H * 0.5, 2, W * 0.4, ['#ffffff', c.glow, 'rgba(255,255,255,0)']); x.fill(); x.restore(); }
      return -H - (o.round ? 48 : 18);
    },
    bridge(x, b, s, c, o) {
      const W = 170 * b.wide, H = 60 * b.tall * [0, 0.5, 0.8, 1, 1, 1.05][s];
      x.beginPath(); x.moveTo(-W / 2, 0); x.quadraticCurveTo(0, -H * 2, W / 2, 0); x.lineTo(W / 2 - 18, 0); x.quadraticCurveTo(0, -H * 1.5, -W / 2 + 18, 0); x.closePath(); P.fill(x, P.lin(x, 0, -H, 0, 0, [P.shade(c.wall, 0.15), c.wall2]), true, lw);
      if (s >= 2) { x.strokeStyle = c.wood2; x.lineWidth = 4; x.beginPath(); x.moveTo(-W / 2, -26); x.quadraticCurveTo(0, -H * 2 - 26, W / 2, -26); x.stroke(); for (let k = 1; k < 8; k++) { const t = k / 8, px = -W / 2 + W * t, py = (1 - Math.pow(2 * t - 1, 2)) * -H; x.beginPath(); x.moveTo(px, py - 4); x.lineTo(px, py - 26); x.stroke(); } }
      if (s >= 4) { lamp(x, -W / 2 + 6, -2, c); lamp(x, W / 2 - 6, -2, c); }
      return -H - 30;
    },
    pier(x, b, s, c, o) {
      const W = 160 * b.wide; for (let k = 0; k < 5; k++) { x.beginPath(); x.rect(-W / 2 + k * W / 4 - 4, -14, 8, 30); P.fill(x, c.wood2, true, 2); }
      x.beginPath(); x.rect(-W / 2 - 6, -20, W + 12, 10); P.fill(x, P.lin(x, 0, -20, 0, -10, ['#d8a06a', c.wood]), true, lw);
      if (s >= 2) { x.save(); x.translate(-W * 0.18, -20); ARCH._box(x, { wide: 0.5, tall: 0.5 * b.tall + 0.1, roof: 'gable' }, Math.min(4, s), c, o); x.restore(); }
      if (s >= 3) { P.ell(x, W * 0.3, -30, 14, 10); P.fill(x, '#ffcc2a', true, 2); }
      return -110;
    },
    ship(x, b, s, c, o) {
      const W = 160 * b.wide, H = 40;
      x.beginPath(); x.moveTo(-W / 2, -H); x.lineTo(W / 2 + 10, -H); x.quadraticCurveTo(W / 2 - 10, 0, W / 3, 0); x.lineTo(-W / 3, 0); x.quadraticCurveTo(-W / 2 + 6, -6, -W / 2, -H); x.closePath(); P.fill(x, P.lin(x, 0, -H, 0, 0, [P.shade(c.wood, 0.2), c.wood2]), true, lw);
      x.fillStyle = c.trim; x.fillRect(-W / 2 + 8, -H + 4, W - 6, 6);
      if (s >= 2) { const M = 130 * b.tall * [0, 0.5, 0.8, 1, 1, 1.05][s]; x.beginPath(); x.rect(-4, -H - M, 8, M); P.fill(x, c.wood2, true, 2); x.beginPath(); x.moveTo(6, -H - M + 8); x.quadraticCurveTo(W * 0.45, -H - M * 0.6, 6, -H - 10); x.closePath(); P.fill(x, P.lin(x, 0, -H - M, W * 0.4, 0, ['#ffffff', '#f2ead8']), true, lw); if (s >= 3) { x.beginPath(); x.moveTo(-6, -H - M * 0.8); x.quadraticCurveTo(-W * 0.35, -H - M * 0.45, -6, -H - 14); x.closePath(); P.fill(x, P.lin(x, 0, -H - M, -W * 0.3, 0, ['#ffffff', c.roof]), true, lw); } return -H - M; }
      return -H;
    }
  };
  // Bild eines Bauwerks (Stufe 0–5, beschädigt) für eine Insel
  function image(w, i, stage, damaged, night) {
    const b = w.buildings[i], key = 'b' + w.id + i + ':' + stage + (damaged ? 'd' : '') + (night ? 'n' : '');
    const W = Math.ceil(260 * Math.max(1, b.wide)), H = Math.ceil(320 * Math.max(1, b.tall) + 80);
    const img = P.cached(key, W * K, H * K, (x) => {
      x.scale(K, K); x.translate(W / 2, H - 30);
      const c = colors(w.pal, i);
      // Bodenschatten
      P.ell(x, 0, 4, 100 * b.wide, 22 * Math.max(0.7, b.wide)); x.fillStyle = 'rgba(30,20,50,.25)'; x.fill();
      if (!stage) { plot(x, 140 * b.wide); return; }
      if (stage >= 5) { x.save(); x.globalAlpha = 0.5; P.ell(x, 0, -110 * b.tall, 140 * b.wide, 160 * b.tall); x.fillStyle = P.rad(x, 0, -110 * b.tall, 4, 150 * Math.max(b.wide, b.tall), [P.alpha(c.glow, 0.9), P.alpha(c.glow, 0)]); x.fill(); x.restore(); }
      // Sockel
      P.ell(x, 0, 0, 78 * b.wide + 10, 16); P.fill(x, P.lin(x, 0, -14, 0, 16, [P.shade(c.stone, 0.3), c.stone]), true, lw);
      const fn = ARCH[b.arch] || ARCH.house;
      x.save(); if (damaged) { x.translate(0, 0); x.rotate(-0.04); }
      const top = fn(x, b, stage, c, { night });
      if (stage >= 2 && b.arch !== 'bridge' && b.arch !== 'fountain') topper(x, b.arch === 'tower' || b.arch === 'lighthouse' || b.arch === 'obelisk' || b.arch === 'windmill' || b.arch === 'dome' || b.arch === 'igloo' || b.arch === 'mushroom' || b.arch === 'tent' || b.arch === 'pyramid' || b.arch === 'crystal' || b.arch === 'treehouse' || b.arch === 'ship' || b.arch === 'gate' || b.arch === 'arch' || b.arch === 'pier' || b.arch === 'temple' || b.arch === 'greenhouse' ? 0 : 6, top, stage, c);
      x.restore();
      if (stage >= 4) { lamp(x, -70 * b.wide - 10, 8, c); plant(x, 70 * b.wide + 12, 10, P.mix(w.pal.grass, '#3fb86a', 0.3)); }
      if (stage >= 5) { x.save(); x.shadowColor = c.gold; x.shadowBlur = 8; flag(x, -54 * b.wide, -6, c.gold, 30); x.restore(); }
      if (damaged) {
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,50,80,.45)'; x.fillRect(-W, -H, W * 2, H * 2); x.globalCompositeOperation = 'source-over';
        x.strokeStyle = '#2a1846'; x.lineWidth = 3; x.lineJoin = 'round';
        for (const [sx, sy] of [[-30, -60], [24, -90], [-6, -30]]) { x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + 8, sy + 12); x.lineTo(sx - 4, sy + 20); x.lineTo(sx + 6, sy + 32); x.stroke(); }
        // Trümmer am Boden
        [[-60, 6, '#8a7a90'], [50, 8, '#a08a7a'], [-20, 12, '#7a6a80'], [70, 2, '#9a8a9a']].forEach(([px, py, col]) => { P.poly(x, [[px - 10, py], [px - 4, py - 10], [px + 8, py - 6], [px + 10, py]]); P.fill(x, col, true, 2); });
        // Pflaster (Reparaturhinweis)
        x.save(); x.translate(10, -70); x.rotate(0.5); P.rr(x, -18, -7, 36, 14, 5); P.fill(x, '#ffe0b0', true, 2); x.restore();
      }
    });
    img.ox = W / 2; img.oy = H - 30; img.k = K; img.bw = W; img.bh = H;
    return img;
  }
  // Bauwerks-Vorschau für Karten/Leiste (quadratisch)
  function thumb(w, i, stage, damaged, size) {
    const key = 'bt' + w.id + i + ':' + stage + (damaged ? 'd' : '') + size;
    return P.cached(key, size, size, (x, s) => {
      const b = w.buildings[i], im = image(w, i, stage, damaged, false);
      const uw = 230 * Math.max(0.8, b.wide), uh = (stage ? 200 * b.tall + 90 : 120), sc = Math.min(s / (uw * K), s / (uh * K));
      x.drawImage(im, s / 2 - im.ox * K * sc, s * 0.93 - im.oy * K * sc, im.width * sc, im.height * sc);
    });
  }
  SW.Buildings = { image, thumb, colors, K };
})(globalThis.SW = globalThis.SW || {});
