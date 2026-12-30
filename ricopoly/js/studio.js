/*! RicoPoly 3D – Zeichnungen und Bauteile der RicoReWi Edition: Brettfläche, LED-Wände, Geldscheine, EC-Karte, Bildschirme, Studio-Deko.
 * Reine Darstellung, wird von board3d.js benutzt. Bilder der Felder: assets/felder.webp (gebaut mit tools/make-ricopoly-felder.py). */
(function (root) {
  'use strict';
  var T = root.THREE, R = root.RicoRules, W = root.RicoWorlds;
  var F = 'Fredoka, system-ui, sans-serif', TEAL = '#2fd3a6', VIO = '#8645e0', PINK = '#ff4f9a', GOLD = '#ffc53d', INK = '#1a1333';
  var COLS = 6, TILE = 256, atlasImg = null, waiting = [];

  function atlas(cb) {
    if (atlasImg && atlasImg.ok) { cb(atlasImg); return; }
    waiting.push(cb);
    if (atlasImg) return;
    atlasImg = new Image();
    atlasImg.onload = function () { atlasImg.ok = true; waiting.splice(0).forEach(function (f) { f(atlasImg); }); };
    atlasImg.onerror = function () { atlasImg = null; waiting.length = 0; };
    atlasImg.src = 'assets/felder.webp';
  }
  function tile(x, k, dx, dy, dw, dh) { if (atlasImg && atlasImg.ok) x.drawImage(atlasImg, k % COLS * TILE + 2, Math.floor(k / COLS) * TILE + 2, TILE - 4, TILE - 4, dx, dy, dw, dh); }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function font(x, w, px) { x.font = w + ' ' + Math.round(px) + 'px ' + F; }
  function lines(x, text, maxW) {
    var words = String(text).split(/(?<=-)|\s+/), out = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + (/-$/.test(cur) ? '' : ' ') + w : w; if (x.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; });
    if (cur) out.push(cur); return out;
  }
  function label(x, text, cx, cy, maxW, px, col, max) {   // Text mittig um cy, Schrift schrumpft bis alles passt
    var l; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var i = 0; i < 9; i++) { font(x, 700, px); l = lines(x, text, maxW); if (l.length <= (max || 2) && l.every(function (s) { return x.measureText(s).width <= maxW; })) break; px *= 0.93; }
    l.forEach(function (s, n) { x.fillText(s, cx, cy + (n - (l.length - 1) / 2) * px * 1.04); });
  }
  function waves(x, cx, cy, r, n, col, lw, a0, a1) { x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; for (var i = 1; i <= n; i++) { x.beginPath(); x.arc(cx, cy, r * i / n, a0, a1); x.stroke(); } }
  function bars(x, a, b, w, h) { ['#e9e9e9', '#f2dc2b', '#27cfe0', '#33c04a', '#e23bd0', '#e53935', '#2f49e0'].forEach(function (c, i, l) { x.fillStyle = c; x.fillRect(a + i * w / l.length, b, w / l.length + 1, h); }); }

  // ---------- Symbole (gezeichnet, damit sie auf jedem Gerät gleich aussehen) ----------
  var ICON = {
    chance: function (x, r) { var g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, PINK); g.addColorStop(1, VIO); x.fillStyle = g; font(x, 700, r * 2.5); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, r * 0.12); waves(x, 0, 0, r * 1.25, 1, PINK, r * 0.1, -0.5, 0.5); waves(x, 0, 0, r * 1.25, 1, VIO, r * 0.1, Math.PI - 0.5, Math.PI + 0.5); },
    chest: function (x, r) { var g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#3ee6b8'); g.addColorStop(1, '#1496a8'); x.fillStyle = g; x.beginPath(); x.moveTo(0, r * 0.95); x.bezierCurveTo(-r * 1.6, -r * 0.1, -r * 0.95, -r * 1.25, 0, -r * 0.45); x.bezierCurveTo(r * 0.95, -r * 1.25, r * 1.6, -r * 0.1, 0, r * 0.95); x.fill(); x.fillStyle = '#fff'; [-0.42, 0, 0.42].forEach(function (d, i) { x.beginPath(); x.arc(d * r, r * (i === 1 ? -0.1 : -0.02), r * 0.13, 0, 7); x.fill(); x.beginPath(); x.arc(d * r, r * (i === 1 ? 0.32 : 0.36), r * 0.2, Math.PI, 0); x.fill(); }); },
    tax: function (x, r) { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = r * 0.1; rr(x, -r * 0.7, -r, r * 1.4, r * 2, r * 0.15); x.fill(); x.stroke(); x.fillStyle = PINK; font(x, 700, r * 1.05); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RC', 0, -r * 0.35); x.fillStyle = INK; [0.25, 0.5, 0.75].forEach(function (y) { x.fillRect(-r * 0.45, y * r - r * 0.04, r * (y > 0.7 ? 0.5 : 0.9), r * 0.09); }); },
    tower: function (x, r) { x.strokeStyle = INK; x.lineWidth = r * 0.12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-r * 0.6, r); x.lineTo(0, -r * 0.6); x.lineTo(r * 0.6, r); x.moveTo(-r * 0.42, r * 0.5); x.lineTo(r * 0.42, r * 0.5); x.moveTo(-r * 0.24, 0); x.lineTo(r * 0.24, 0); x.moveTo(-r * 0.42, r * 0.5); x.lineTo(r * 0.24, 0); x.stroke(); x.fillStyle = PINK; x.beginPath(); x.arc(0, -r * 0.7, r * 0.17, 0, 7); x.fill(); waves(x, 0, -r * 0.7, r * 0.8, 2, TEAL, r * 0.12, -0.6, 0.6); waves(x, 0, -r * 0.7, r * 0.8, 2, TEAL, r * 0.12, Math.PI - 0.6, Math.PI + 0.6); },
    server: function (x, r) { [-0.72, 0, 0.72].forEach(function (y, i) { x.fillStyle = i === 1 ? VIO : '#2c2455'; rr(x, -r * 0.95, y * r - r * 0.3, r * 1.9, r * 0.6, r * 0.14); x.fill(); x.fillStyle = [TEAL, GOLD, PINK][i]; x.beginPath(); x.arc(-r * 0.62, y * r, r * 0.11, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(-r * 0.3, y * r - r * 0.05, r, r * 0.1); }); }
  };
  function icon(x, k, cx, cy, r) { x.save(); x.translate(cx, cy); ICON[k](x, r); x.restore(); }

  // ---------- Brettfläche ----------
  function drawBoard(cv, lang, geo) {
    var wd = W.get('ricorewi'), S = cv.width, x = cv.getContext('2d'), px = S / geo.B, c = geo.CORNER * px, w = geo.SQW * px, names = wd.sq[lang] || wd.sq.de, H = S / 2;
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, S, S);
    // Mitte: Sendestudio bei Nacht mit Funkwellen
    var m = S - 2 * c, g = x.createLinearGradient(c, c, c + m, c + m); g.addColorStop(0, '#123a5e'); g.addColorStop(0.45, '#2a1460'); g.addColorStop(1, '#5a1a6e'); x.fillStyle = g; x.fillRect(c, c, m, m);
    x.save(); x.beginPath(); x.rect(c, c, m, m); x.clip();
    g = x.createRadialGradient(H, H, 0, H, H, m * 0.55); g.addColorStop(0, 'rgba(47,211,166,.34)'); g.addColorStop(1, 'rgba(47,211,166,0)'); x.fillStyle = g; x.fillRect(c, c, m, m);
    for (var i = 1; i < 15; i++) { x.strokeStyle = i % 3 ? 'rgba(255,255,255,.07)' : 'rgba(47,211,166,.24)'; x.lineWidth = S * (i % 3 ? 0.0012 : 0.0022); x.beginPath(); x.arc(H, H, m * 0.052 * i, 0, 7); x.stroke(); }
    for (i = 0; i < 64; i++) {   // Pegelanzeige am unteren und oberen Rand der Mitte
      var hh = m * (0.02 + 0.07 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.31))), bw = m / 64; x.fillStyle = 'rgba(' + (i % 2 ? '255,79,154' : '134,69,224') + ',.55)';
      x.fillRect(c + i * bw + bw * 0.2, c + m - hh, bw * 0.6, hh); x.fillRect(c + i * bw + bw * 0.2, c, bw * 0.6, hh);
    }
    x.restore();
    x.save(); x.translate(H, H); x.rotate(-Math.PI / 4);
    var lw = m * 0.92, lh = m * 0.205; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = S * 0.012; x.shadowOffsetY = S * 0.004;
    g = x.createLinearGradient(-lw / 2, 0, lw / 2, 0); g.addColorStop(0, TEAL); g.addColorStop(0.5, VIO); g.addColorStop(1, PINK); x.fillStyle = g; rr(x, -lw / 2, -lh / 2, lw, lh, lh * 0.5); x.fill();
    x.shadowColor = 'transparent'; x.strokeStyle = '#fff'; x.lineWidth = S * 0.004; rr(x, -lw / 2 + S * 0.007, -lh / 2 + S * 0.007, lw - S * 0.014, lh - S * 0.014, lh * 0.45); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; font(x, 700, lh * 0.78); x.fillStyle = 'rgba(20,8,50,.35)'; x.fillText('RicoPoly', S * 0.003, lh * 0.075); x.fillStyle = '#fff'; x.fillText('RicoPoly', 0, lh * 0.045);
    font(x, 600, lh * 0.17); x.fillStyle = '#dffcf3'; x.fillText(lang === 'en' ? 'Cities · Projects · Cash, card or combo' : 'Städte · Projekte · Bar, EC oder Kombi', 0, lh * 0.75);
    font(x, 600, lh * 0.13); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('RICOREWI RADIO  ·  RICOREWI UNIVERSE  ·  PRIDE  ·  EASYGAMES', 0, -lh * 0.68);
    x.restore();
    [[-1, 'chance', PINK], [1, 'chest', TEAL]].forEach(function (d) {
      x.save(); x.translate(H + d[0] * S * 0.17, H + d[0] * S * 0.17); x.rotate(-Math.PI / 4);
      x.strokeStyle = d[2]; x.lineWidth = S * 0.0025; x.setLineDash([S * 0.01, S * 0.007]); rr(x, -S * 0.082, -S * 0.054, S * 0.164, S * 0.108, S * 0.012); x.stroke(); x.setLineDash([]);
      x.fillStyle = '#fff'; font(x, 700, S * 0.017); x.textAlign = 'center'; x.fillText(wd.deck[d[1]][lang].toUpperCase(), 0, S * 0.072); x.restore();
    });
    for (var side = 0; side < 4; side++) {
      x.save(); x.translate(H, H); x.rotate(side * Math.PI / 2);
      for (var k = 0; k < 10; k++) {
        var n = side * 10 + k, b = R.BOARD[n], ww = k ? w : c, x0 = k ? H - c - k * w : H - c, y0 = H - c, cx = x0 + ww / 2, a = wd.art[n], s;
        if (!k) { corner(x, n, x0, y0, c, names[n], lang, S); continue; }
        if (b.t === 'prop') {
          x.fillStyle = wd.groups[b.g]; x.fillRect(x0, y0, ww, c * 0.2);
          g = x.createLinearGradient(0, y0, 0, y0 + c * 0.2); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(x0, y0, ww, c * 0.2);
          label(x, names[n], cx, y0 + c * 0.295, ww * 0.92, S * 0.0135, INK, 2);
          s = c * 0.4; picture(x, a, cx - s / 2, y0 + c * 0.385, s, s, c * 0.04);
          price(x, b.price + ' RC', cx, y0 + c * 0.838, S);
        } else if (b.t === 'rail') {
          g = x.createLinearGradient(0, y0, 0, y0 + c); g.addColorStop(0, '#22134d'); g.addColorStop(1, '#0c0820'); x.fillStyle = g; x.fillRect(x0, y0, ww, c);
          x.fillStyle = [TEAL, VIO, PINK, GOLD][side]; x.fillRect(x0, y0, ww, c * 0.035);
          font(x, 700, S * 0.0085); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lang === 'en' ? 'PROJECT' : 'PROJEKT', cx, y0 + c * 0.085);
          label(x, names[n], cx, y0 + c * 0.19, ww * 0.92, S * 0.0135, '#fff', 2);
          s = ww * 0.86; picture(x, a, cx - s / 2, y0 + c * 0.28, s, s * 0.92, c * 0.05); price(x, b.price + ' RC', cx, y0 + c * 0.838, S, '#fff');
        } else {
          var tint = { chance: ['#fff0f7', '#ffd3e6'], chest: ['#eafff8', '#c4f5e6'], tax: ['#fffdf2', '#ffeeb8'], util: ['#f1f3ff', '#d5dcff'] }[b.t];
          g = x.createLinearGradient(0, y0, 0, y0 + c); g.addColorStop(0, tint[0]); g.addColorStop(1, tint[1]); x.fillStyle = g; x.fillRect(x0, y0, ww, c);
          label(x, names[n], cx, y0 + c * 0.15, ww * 0.92, S * 0.0135, INK, 2);
          icon(x, b.t === 'util' ? (n === 12 ? 'tower' : 'server') : b.t, cx, y0 + c * 0.52, ww * 0.27);
          if (b.price || b.tax) price(x, (b.tax ? '−' : '') + (b.price || b.tax) + ' RC', cx, y0 + c * 0.838, S);
        }
      }
      x.strokeStyle = 'rgba(26,19,51,.85)'; x.lineWidth = Math.max(1.5, S * 0.0013);
      for (k = 0; k < 10; k++) { var ew = k ? w : c, ex = k ? H - c - k * w : H - c; x.strokeRect(ex, H - c, ew, c); }
      x.restore();
    }
  }
  function price(x, t, cx, y, S, col) { font(x, 700, S * 0.0125); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col || INK; x.fillText(t, cx, y); }
  function picture(x, a, dx, dy, w, h, r) {
    x.save(); rr(x, dx, dy, w, h, r); x.fillStyle = '#2a1f58'; x.fill(); x.clip(); if (a != null) { if (Math.abs(w - h) < 1) tile(x, a, dx, dy, w, h); else { var s = Math.max(w, h); tile(x, a, dx + (w - s) / 2, dy + (h - s) / 2, s, s); } } x.restore();
    x.strokeStyle = 'rgba(26,19,51,.35)'; x.lineWidth = w * 0.012; rr(x, dx, dy, w, h, r); x.stroke();
  }
  function corner(x, n, x0, y0, c, name, lang, S) {
    x.save(); x.beginPath(); x.rect(x0, y0, c, c); x.clip(); var g;
    if (n === 0) {
      g = x.createLinearGradient(x0, y0, x0 + c, y0 + c); g.addColorStop(0, TEAL); g.addColorStop(1, '#1674c4'); x.fillStyle = g; x.fillRect(x0, y0, c, c);
      x.translate(x0 + c / 2, y0 + c / 2); x.rotate(-Math.PI / 4);
      [0.34, 0.25, 0.16, 0.07].forEach(function (r, i) { x.fillStyle = i % 2 ? PINK : '#fff'; x.beginPath(); x.arc(0, c * 0.17, c * r * 0.82, 0, 7); x.fill(); });
      x.strokeStyle = INK; x.lineWidth = c * 0.022; x.lineCap = 'round'; x.beginPath(); x.moveTo(c * 0.34, -c * 0.12); x.lineTo(0, c * 0.17); x.stroke(); x.fillStyle = GOLD; x.beginPath(); x.moveTo(c * 0.34, -c * 0.12); x.lineTo(c * 0.44, -c * 0.12); x.lineTo(c * 0.34, -c * 0.21); x.fill();
      label(x, name.toUpperCase(), 0, -c * 0.27, c * 0.72, S * 0.0185, '#fff', 2);
    } else if (n === 10) {
      x.fillStyle = '#e9e6f2'; x.fillRect(x0, y0, c, c); var q = c * 0.68, qx = x0 + c - q, qy = y0;   // innen: Bildschirm mit Testbild, außen herum: nur zu Besuch
      bars(x, qx, qy, q, q * 0.7); x.fillStyle = '#15102c'; x.fillRect(qx, qy + q * 0.7, q, q * 0.3); label(x, lang === 'en' ? 'NO SIGNAL' : 'KEIN SIGNAL', qx + q / 2, qy + q * 0.85, q * 0.9, S * 0.012, '#ff5a6e', 1);
      x.fillStyle = 'rgba(21,16,44,.82)'; rr(x, qx + q * 0.08, qy + q * 0.24, q * 0.84, q * 0.22, q * 0.05); x.fill(); label(x, name.toUpperCase(), qx + q / 2, qy + q * 0.36, q * 0.78, S * 0.0135, '#fff', 1);
      label(x, lang === 'en' ? 'JUST VISITING' : 'NUR ZU BESUCH', x0 + c * 0.5, y0 + c * 0.86, c * 0.9, S * 0.0135, INK, 1);
    } else if (n === 20) {
      g = x.createLinearGradient(x0, y0, x0 + c, y0 + c); g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#ff9e5e'); x.fillStyle = g; x.fillRect(x0, y0, c, c);
      x.translate(x0 + c / 2, y0 + c / 2); x.rotate(-Math.PI / 4); label(x, name.toUpperCase(), 0, -c * 0.28, c * 0.72, S * 0.017, INK, 2);
      x.fillStyle = INK; rr(x, -c * 0.27, -c * 0.06, c * 0.54, c * 0.34, c * 0.05); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-c * 0.12, c * 0.11, c * 0.1, 0, 7); x.fill(); x.fillStyle = VIO; x.beginPath(); x.arc(-c * 0.12, c * 0.11, c * 0.05, 0, 7); x.fill();
      x.fillStyle = TEAL; x.fillRect(c * 0.03, 0, c * 0.18, c * 0.07); x.fillStyle = GOLD; [0.06, 0.12, 0.18].forEach(function (d) { x.beginPath(); x.arc(c * d, c * 0.17, c * 0.022, 0, 7); x.fill(); }); x.strokeStyle = INK; x.lineWidth = c * 0.018; x.beginPath(); x.moveTo(c * 0.18, -c * 0.05); x.lineTo(c * 0.3, -c * 0.17); x.stroke();
    } else {
      x.fillStyle = '#1a0f38'; x.fillRect(x0, y0, c, c); for (var i = 0; i < 26; i++) { x.fillStyle = ['rgba(255,79,154,.5)', 'rgba(47,211,166,.45)', 'rgba(255,255,255,.18)'][i % 3]; x.fillRect(x0 + (i * 37 % 100) / 100 * c * 0.7, y0 + i / 26 * c, c * (0.15 + (i * 53 % 40) / 100), c * 0.012); }
      x.translate(x0 + c / 2, y0 + c / 2); x.rotate(-Math.PI / 4); x.fillStyle = GOLD; x.strokeStyle = INK; x.lineWidth = c * 0.025; x.lineJoin = 'round'; x.beginPath(); x.moveTo(0, -c * 0.12); x.lineTo(c * 0.23, c * 0.27); x.lineTo(-c * 0.23, c * 0.27); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = INK; font(x, 700, c * 0.27); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 0, c * 0.14); label(x, name.toUpperCase(), 0, -c * 0.27, c * 0.72, S * 0.019, '#fff', 1);
    }
    x.restore();
  }
  function boardTexture(lang, size, geo) {
    var cv = document.createElement('canvas'); cv.width = cv.height = size; drawBoard(cv, lang, geo);
    var tex = new T.CanvasTexture(cv), again = function () { drawBoard(cv, lang, geo); tex.needsUpdate = true; };
    if (!(atlasImg && atlasImg.ok)) atlas(again);
    if (document.fonts && document.fonts.load && !document.fonts.check('700 20px Fredoka')) document.fonts.load('700 20px Fredoka').then(again, function () {});
    return tex;
  }

  // ---------- Kleine Texturen ----------
  function canvasTex(w, h, draw) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); var t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.userData = { own: true }; t.redraw = function () { draw(cv.getContext('2d'), w, h); t.needsUpdate = true; }; return t; }
  function noteTex(v, a, b) {
    return canvasTex(256, 128, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 5; x.strokeRect(9, 9, w - 18, h - 18);
      waves(x, w * 0.5, h * 0.5, h * 0.42, 4, 'rgba(255,255,255,.35)', 3, 0, 7); x.fillStyle = '#fff'; font(x, 700, 58); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, w / 2, h / 2 + 4); font(x, 700, 20); x.fillText('RC', 36, 30); x.fillText('RC', w - 36, h - 26);
    });
  }
  function cardTex() {
    return canvasTex(256, 160, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, TEAL); g.addColorStop(0.5, VIO); g.addColorStop(1, PINK); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = GOLD; rr(x, 24, 52, 44, 34, 6); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; font(x, 700, 26); x.fillText('RicoPoly', 22, 28); font(x, 700, 30); x.textAlign = 'right'; x.fillText('EC', w - 20, 28); x.textAlign = 'left'; font(x, 600, 22); x.fillText('•••• •••• 2026', 24, 116); waves(x, 82, 69, 26, 3, 'rgba(255,255,255,.85)', 3, -0.7, 0.7);
    });
  }
  function screenTex(k, title, sub, col) {   // LED-Wand eines Projekts
    var t = canvasTex(1024, 512, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#120b2e'); g.addColorStop(1, col); x.fillStyle = g; x.fillRect(0, 0, w, h);
      waves(x, w * 0.24, h * 0.5, h * 0.75, 8, 'rgba(255,255,255,.09)', 5, 0, 7); x.save(); rr(x, 70, 96, 320, 320, 40); x.fillStyle = '#0b0820'; x.fill(); x.clip(); tile(x, k, 70, 96, 320, 320); x.restore();
      x.fillStyle = '#fff'; x.textAlign = 'left'; x.textBaseline = 'middle'; font(x, 700, 92); var l = lines(x, title, 570); l.forEach(function (s, i) { x.fillText(s, 430, h * 0.42 + (i - (l.length - 1) / 2) * 96); }); font(x, 600, 38); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(sub, 432, h * 0.8);
    });
    if (!(atlasImg && atlasImg.ok)) atlas(function () { t.redraw(); });
    return t;
  }
  function testTex(text) { return canvasTex(256, 192, function (x, w, h) { bars(x, 0, 0, w, h * 0.72); x.fillStyle = '#120c28'; x.fillRect(0, h * 0.72, w, h * 0.28); x.fillStyle = 'rgba(18,12,40,.85)'; x.fillRect(24, h * 0.24, w - 48, h * 0.26); x.fillStyle = '#ff5a6e'; font(x, 700, 34); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h * 0.38); }); }

  // ---------- Spiegelungen: kleines Studio als Umgebungslicht ----------
  function envMap(renderer) {
    var sc = new T.Scene(), room = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x120f1e, side: T.BackSide })); sc.add(room);
    [[0, 5.8, 0, 9, 0.2, 9, 0xffffff, 2.6], [-9.7, 1, 0, 0.2, 5, 9, 0x6ff0d0, 1.6], [9.7, 1, 0, 0.2, 5, 9, 0xff8fc4, 1.4], [0, 1.5, 9.7, 10, 4, 0.2, 0xfff0d8, 1.8], [0, 1, -9.7, 10, 4, 0.2, 0xb49cff, 1.4], [0, -5.9, 0, 20, 0.1, 20, 0x3a3050, 1]].forEach(function (d) {
      var m = new T.Mesh(new T.BoxGeometry(d[3], d[4], d[5]), new T.MeshBasicMaterial({ color: new T.Color(d[6]).convertSRGBToLinear().multiplyScalar(d[7] * 0.8) })); m.position.set(d[0], d[1], d[2]); sc.add(m);
    });
    var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(sc, 0.03); pm.dispose(); sc.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    return rt.texture;
  }

  // ---------- Studio rund um das Brett ----------
  function own(o) { o.traverse(function (m) { if (m.isMesh) { m.userData.own = true; m.castShadow = true; m.receiveShadow = true; (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (q) { q.userData.own = true; }); } }); return o; }
  function M(c, r, m, e, ei) { var q = new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: r == null ? 0.5 : r, metalness: m || 0 }); if (e) { q.emissive = new T.Color(e).convertSRGBToLinear(); q.emissiveIntensity = ei || 1; } return q; }
  function add(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
  function wall(tex, w, h) { var g = new T.Group(); add(g, new T.BoxGeometry(w + 0.18, h + 0.18, 0.16), M(0x151024, 0.4, 0.6), 0, h / 2 + 0.55, -0.1); add(g, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, h / 2 + 0.55, 0); [-1, 1].forEach(function (s) { add(g, new T.CylinderGeometry(0.06, 0.06, 0.7, 8), M(0x8b90a5, 0.3, 0.9), s * w * 0.36, 0.3, -0.1); add(g, new T.BoxGeometry(0.5, 0.06, 0.9), M(0x232034, 0.5, 0.5), s * w * 0.36, 0.03, -0.1); }); return own(g); }
  function mic() { var g = new T.Group(), st = M(0xb9bece, 0.25, 0.95); add(g, new T.CylinderGeometry(0.5, 0.56, 0.12, 28), M(0x1b1730, 0.4, 0.5), 0, 0.06, 0); var a = add(g, new T.CylinderGeometry(0.05, 0.05, 1.3, 10), st, 0, 0.7, 0); a.rotation.z = 0.12; var h = new T.Group(); h.position.set(-0.12, 1.55, 0); h.rotation.z = 0.35; g.add(h); var b = add(h, new T.CylinderGeometry(0.2, 0.2, 0.5, 18), M(0x8645e0, 0.35, 0.5), 0, -0.1, 0); b.scale.z = 1; add(h, new T.SphereGeometry(0.24, 18, 12), M(0xd4d8e4, 0.35, 0.9), 0, 0.24, 0); add(h, new T.TorusGeometry(0.235, 0.025, 8, 24), M(0x2fd3a6, 0.3, 0.2, 0x2fd3a6, 0.7), 0, 0.12, 0).rotation.x = Math.PI / 2; return own(g); }
  function tower(h) { var g = new T.Group(), m = M(0xe9edf6, 0.35, 0.7), r = M(0xff4f5e, 0.5, 0.2); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var l = add(g, new T.CylinderGeometry(0.035, 0.06, h * 1.02, 6), m, c[0] * 0.33, h / 2, c[1] * 0.33); l.rotation.z = c[0] * 0.55 / h; l.rotation.x = -c[1] * 0.55 / h; }); for (var i = 1; i < 7; i++) { var s = 1.25 - i * 0.165; add(g, new T.BoxGeometry(s, 0.05, 0.05), i % 2 ? r : m, 0, h * i / 7, s / 2); add(g, new T.BoxGeometry(s, 0.05, 0.05), i % 2 ? r : m, 0, h * i / 7, -s / 2); add(g, new T.BoxGeometry(0.05, 0.05, s), i % 2 ? r : m, s / 2, h * i / 7, 0); add(g, new T.BoxGeometry(0.05, 0.05, s), i % 2 ? r : m, -s / 2, h * i / 7, 0); } add(g, new T.CylinderGeometry(0.03, 0.05, 1, 8), m, 0, h + 0.4, 0); g.userData.lamp = add(g, new T.SphereGeometry(0.1, 12, 8), M(0xff3355, 0.3, 0, 0xff3355, 2), 0, h + 0.95, 0); return own(g); }
  function terminal(tex) { var g = new T.Group(); var b = add(g, new T.BoxGeometry(0.9, 0.28, 1.6), M(0x1d1933, 0.35, 0.3), 0, 0.2, 0); b.rotation.x = 0.1; var s = add(g, new T.PlaneGeometry(0.7, 0.5), new T.MeshBasicMaterial({ map: canvasTex(128, 96, function (x, w, h) { x.fillStyle = '#0d3b38'; x.fillRect(0, 0, w, h); x.fillStyle = '#7dffdf'; font(x, 700, 40); x.textAlign = 'center'; x.fillText('EC', w / 2, 48); font(x, 600, 18); x.fillText('RicoPoly', w / 2, 76); }), toneMapped: false }), 0, 0.4, -0.42); s.rotation.x = -Math.PI / 2 + 0.1; for (var i = 0; i < 12; i++) { var k = add(g, new T.BoxGeometry(0.17, 0.06, 0.13), M(i === 9 ? 0xff4f5e : i === 11 ? 0x2fd3a6 : 0xd9dcec, 0.5), (i % 3 - 1) * 0.23, 0.345 - Math.floor(i / 3) * 0.02, 0.02 + Math.floor(i / 3) * 0.18); k.rotation.x = 0.1; } var c = add(g, new T.BoxGeometry(0.62, 0.02, 0.98), [M(0x8645e0), M(0x8645e0), new T.MeshStandardMaterial({ map: tex, roughness: 0.35 }), M(0x8645e0), M(0x8645e0), M(0x8645e0)], 0, 0.2, 1.05); c.rotation.x = 0.1; return own(g); }
  function stack(tex, n) { var g = new T.Group(), side = M(0xf3f1ea, 0.8), top = new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }); for (var i = 0; i < n; i++) { var b = add(g, new T.BoxGeometry(1.1, 0.09, 0.55), [side, side, top, side, side, side], (i % 2) * 0.03, 0.05 + i * 0.095, 0); b.rotation.y = (i * 37 % 10 - 5) * 0.012; add(g, new T.BoxGeometry(0.16, 0.093, 0.56), M(0xffc53d, 0.6), (i % 2) * 0.03, 0.05 + i * 0.095, 0).rotation.y = b.rotation.y; } return own(g); }

  function decorate(st, r0, y0) {
    var board = st.mode === 'board', wd = W.get('ricorewi'), notes = [noteTex('50', '#1aa98a', '#0d6b7a'), noteTex('100', '#8645e0', '#4a1fa0'), noteTex('500', '#ff4f9a', '#a81f6b')], card = cardTex(), put = function (o, x, z, ry) { o.position.set(x, y0, z); o.rotation.y = ry || 0; st.scene.add(o); return o; };
    var de = st.lang !== 'en', P = [[22, 'RicoReWi Radio', de ? 'Musik, die verbindet' : 'Music that connects', '#0f7d68', 0], [23, 'RicoReWi Universe', 'Music · Media · Worlds', '#51208f', 1], [24, 'Pride by RicoReWi', de ? 'Bunt. Laut. Wir.' : 'Colourful. Loud. Us.', '#a01c62', 2], [25, 'Easygames', de ? 'Einfach losspielen' : 'Just play', '#2a4bb0', 3]];
    var d = r0 + (board ? 3.6 : 1.5);
    P.forEach(function (p) { var a = p[4] * Math.PI / 2 + (board ? 0 : 0.35), s = wall(screenTex(p[0], p[1], p[2], p[3]), board ? 6.4 : 6.4, board ? 3.2 : 3.2); put(s, -Math.sin(a) * d, -Math.cos(a) * d, a); });
    var tw = [tower(6), tower(4.6)]; put(tw[0], -(r0 + 3.2), -(r0 + 3.2), 0.4); put(tw[1], r0 + 3.4, r0 + 3.4, 0.2);
    st.env.push(function (t) { tw.forEach(function (o, i) { o.userData.lamp.material.emissiveIntensity = Math.sin(t * 3 + i) > 0.2 ? 2.4 : 0.15; }); });
    if (board) {
      var m1 = mic(), m2 = mic(); put(m1, r0 + 0.5, -(r0 + 0.3), -0.6); put(m2, -(r0 + 0.4), r0 + 0.6, 2.4);
      put(terminal(card), r0 + 0.5, 2.6, -0.35); put(terminal(card), -(r0 + 0.5), -2.6, 2.8);
      [[r0 + 0.5, -2.2, 0, 5], [r0 + 0.6, -3.1, 1, 3], [-(r0 + 0.5), 2.2, 2, 4], [-(r0 + 0.6), 3.1, 0, 6], [-2.6, r0 + 0.5, 1, 4], [-3.9, r0 + 0.55, 2, 2], [2.6, -(r0 + 0.5), 0, 5]].forEach(function (q) { put(stack(notes[q[2]], q[3]), q[0], q[1], Math.abs(q[0]) > r0 ? Math.PI / 2 + 0.15 : 0.12); });
    }
    st.moneyTex = { notes: notes, card: card };
  }

  // ---------- „Sendeausfall“: Bildschirme ohne Signal statt Gitter ----------
  function offAir(st, lang) {
    var g = new T.Group(), txt = testTex(lang === 'en' ? 'NO SIGNAL' : 'KEIN SIGNAL'), scr = new T.MeshBasicMaterial({ map: txt, toneMapped: false }), fr = M(0x16112a, 0.35, 0.6);
    [[0, -0.56, 0], [-0.56, 0, Math.PI / 2]].forEach(function (d) { var s = new T.Group(); add(s, new T.BoxGeometry(1.02, 0.78, 0.06), fr, 0, 0.46, -0.035); add(s, new T.PlaneGeometry(0.94, 0.7), scr, 0, 0.46, 0); add(s, new T.BoxGeometry(1.0, 0.04, 0.16), fr, 0, 0.03, -0.02); s.position.set(d[0], 0, d[1]); s.rotation.y = d[2]; g.add(s); });
    var lampM = M(0xff2d4a, 0.3, 0, 0xff2d4a, 1.6), lamp = add(g, new T.SphereGeometry(0.07, 12, 8), lampM, -0.56, 0.95, -0.56); add(g, new T.CylinderGeometry(0.02, 0.02, 0.95, 6), fr, -0.56, 0.47, -0.56);
    st.env.push(function (t) { scr.color.setScalar(Math.sin(t * 17) * Math.sin(t * 2.3) > 0.72 ? 0.35 : 1); lampM.emissiveIntensity = Math.sin(t * 5) > 0 ? 2.2 : 0.2; void lamp; });
    return own(g);
  }

  // ---------- Gebäude: Studio (Haus) und Sendezentrum (Hotel) ----------
  function building(hotel, color) {
    var g = new T.Group(), roof = M(color, 0.4, 0.1), white = M(0xffffff, 0.45, 0.05), glass = M(0x1c2a55, 0.15, 0.4, 0xffd98a, 0.35), steel = M(0xc4cad8, 0.25, 0.9);
    if (hotel) { add(g, new T.BoxGeometry(0.46, 0.1, 0.3), roof, 0, 0.05, 0); add(g, new T.CylinderGeometry(0.115, 0.13, 0.5, 18), white, 0, 0.34, 0); [0.2, 0.32, 0.44].forEach(function (y) { add(g, new T.CylinderGeometry(0.127, 0.129, 0.045, 18), glass, 0, y, 0); }); add(g, new T.CylinderGeometry(0.17, 0.12, 0.08, 18), roof, 0, 0.62, 0); add(g, new T.CylinderGeometry(0.008, 0.014, 0.26, 6), steel, 0, 0.78, 0); add(g, new T.SphereGeometry(0.022, 8, 6), M(0xff3355, 0.3, 0, 0xff3355, 2), 0, 0.92, 0); }
    else { add(g, new T.BoxGeometry(0.19, 0.13, 0.17), white, 0, 0.065, 0); add(g, new T.BoxGeometry(0.195, 0.04, 0.12), glass, 0, 0.075, 0); add(g, new T.BoxGeometry(0.215, 0.04, 0.195), roof, 0, 0.15, 0); add(g, new T.CylinderGeometry(0.005, 0.007, 0.1, 5), steel, 0.05, 0.22, 0); var d = add(g, new T.SphereGeometry(0.035, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), steel, -0.04, 0.19, 0); d.rotation.x = 0.9; }
    return own(g);
  }

  // ---------- Würfel mit runden Kanten ----------
  function roundBox(s, r, n) {
    var g = new T.BoxGeometry(s, s, s, n, n, n), p = g.attributes.position, nn = g.attributes.normal, h = s / 2 - r, v = new T.Vector3(), c = new T.Vector3();
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-h, Math.min(h, v.x)), Math.max(-h, Math.min(h, v.y)), Math.max(-h, Math.min(h, v.z))); v.sub(c).normalize(); nn.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); }
    return g;
  }

  // ---------- Bezahlen: Scheine und EC-Karte fliegen vom Zahler zum Empfänger ----------
  function moneyFlow(st, a, b, cash, card) {
    var tx = st.moneyTex; if (!tx) { tx = st.moneyTex = { notes: [noteTex('50', '#1aa98a', '#0d6b7a'), noteTex('100', '#8645e0', '#4a1fa0'), noteTex('500', '#ff4f9a', '#a81f6b')], card: cardTex() }; }
    var items = [], n = cash > 0 ? Math.min(8, 2 + Math.round(cash / 60)) : 0, i;
    for (i = 0; i < n; i++) items.push([tx.notes[cash >= 400 && i % 2 ? 2 : cash >= 100 && i % 2 === 0 ? 1 : 0], 0.52, 0.26, i * 0.07]);
    if (card > 0) items.push([tx.card, 0.56, 0.35, 0.05]);
    items.forEach(function (it, k) {
      var m = new T.Mesh(new T.PlaneGeometry(it[1], it[2]), new T.MeshStandardMaterial({ map: it[0], side: T.DoubleSide, roughness: 0.45 })); m.userData.own = true; m.material.userData.own = true; m.castShadow = true; m.visible = false; st.scene.add(m);
      var side = (k % 3 - 1) * 0.35, sp = 1 + (k % 4) * 0.4, isCard = it[0] === tx.card, dur = (isCard ? 1.0 : 0.85) + it[3];
      st.anim(dur / (st.speed || 1), function (u) {
        var v = Math.max(0, (u * dur - it[3]) / (dur - it[3])); m.visible = v > 0 && v < 1; var e = v * v * (3 - 2 * v);
        m.position.set(a.x + (b.x - a.x) * e + side * Math.sin(v * Math.PI), 0.6 + Math.sin(v * Math.PI) * (isCard ? 2.2 : 1.7), a.z + (b.z - a.z) * e + side * 0.5 * Math.sin(v * Math.PI)); m.rotation.set(-0.9 + (isCard ? 0 : Math.sin(v * 7 * sp) * 0.6), st.cam.theta + (isCard ? v * 6.28 : Math.sin(v * 5 * sp) * 0.8), Math.sin(v * 4 + k) * 0.3);
      }, function () { st.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
    });
  }

  root.RicoStudio = { atlas: atlas, boardTexture: boardTexture, decorate: decorate, offAir: offAir, building: building, roundBox: roundBox, moneyFlow: moneyFlow, envMap: envMap, COLS: COLS };
})(typeof self !== 'undefined' ? self : this);
