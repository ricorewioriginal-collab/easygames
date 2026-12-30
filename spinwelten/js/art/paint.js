/* Wolkenpiraten – Mal-Werkzeuge für die 2D-Grafik: Formen, Verläufe, Glanz, Konturen, Farbrechnung, Bild-Cache.
 * Alles wird einmal in Offscreen-Canvas gezeichnet und danach nur noch als Bild kopiert (spart Akku und Rechenzeit). */
(function (SW) {
  'use strict';
  const P = {};
  P.OUT = '#2a1846';                       // Konturfarbe (dunkles Violett statt Schwarz: weicher, moderner)
  P.canvas = function (w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h || w)); return [c, c.getContext('2d')]; };
  // Farben
  P.rgb = function (hex) { hex = String(hex || '#888').replace('#', ''); if (hex.length === 3) hex = hex.split('').map(c => c + c).join(''); const n = parseInt(hex.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  P.hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  P.shade = function (hex, k) { const [r, g, b] = P.rgb(hex); return k >= 0 ? P.hex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k) : P.hex(r * (1 + k), g * (1 + k), b * (1 + k)); };
  P.mix = function (a, b, t) { const A = P.rgb(a), B = P.rgb(b); return P.hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  P.alpha = function (hex, a) { const [r, g, b] = P.rgb(hex); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };
  // Verläufe
  P.lin = function (x, x0, y0, x1, y1, stops) { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / Math.max(1, stops.length - 1), c)); return g; };
  P.rad = function (x, cx, cy, r0, r1, stops, fx, fy) { const g = x.createRadialGradient(fx === undefined ? cx : fx, fy === undefined ? cy : fy, r0, cx, cy, r1); stops.forEach((c, i) => Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / Math.max(1, stops.length - 1), c)); return g; };
  // Pfade
  P.rr = function (x, X, Y, W, H, r) { r = Math.min(r, W / 2, H / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
  P.star = function (x, cx, cy, n, r1, r2, rot) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (rot || 0) + i * Math.PI / n, r = i % 2 ? r2 : r1; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); };
  P.ell = function (x, cx, cy, rx, ry, rot) { x.beginPath(); x.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); };
  P.poly = function (x, pts) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };
  // weiche Blob-Form (für Wolken, Büsche, Inseln): Punkte auf einem Kreis mit Zufallsradius, kubisch geglättet
  P.blob = function (x, cx, cy, rx, ry, n, rnd, jit) {
    const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 + (rnd ? (rnd() - 0.5) * (jit || 0.3) : 0); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    x.beginPath(); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) x.moveTo((pts[n - 1][0] + p[0]) / 2, (pts[n - 1][1] + p[1]) / 2); x.quadraticCurveTo(p[0], p[1], m[0], m[1]); } x.closePath();
  };
  // Füllen mit Kontur, Schatten und Glanz
  P.fill = function (x, style, line, lw) { x.fillStyle = style; x.fill(); if (line) { x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = line === true ? P.OUT : line; x.lineWidth = lw || 2; x.stroke(); } };
  P.drop = function (x, blur, col, oy, fn) { x.save(); x.shadowColor = col || 'rgba(20,8,40,.45)'; x.shadowBlur = blur; x.shadowOffsetY = oy || 0; fn(); x.restore(); };
  // Glanzlicht oben links (weißer, weicher Streifen)
  P.shine = function (x, cx, cy, rx, ry, a) { x.save(); x.globalAlpha = a === undefined ? 0.55 : a; x.fillStyle = P.rad(x, cx, cy, 0, Math.max(rx, ry), ['#ffffff', 'rgba(255,255,255,0)']); P.ell(x, cx, cy, rx, ry, -0.35); x.fill(); x.restore(); };
  // „Edle“ Kugel / Knopf
  P.gem = function (x, cx, cy, r, col) { P.ell(x, cx, cy, r, r); P.fill(x, P.rad(x, cx, cy, r * 0.1, r, [P.shade(col, 0.55), col, P.shade(col, -0.45)], cx - r * 0.35, cy - r * 0.4), true, r * 0.12); P.shine(x, cx - r * 0.3, cy - r * 0.38, r * 0.42, r * 0.24, 0.8); };
  // Bild-Cache mit Größenbegrenzung
  const cache = new Map(); let bytes = 0; const LIMIT = 48e6;
  P.cached = function (key, w, h, draw) {
    let c = cache.get(key); if (c) { cache.delete(key); cache.set(key, c); return c; }
    const [cv, x] = P.canvas(w, h); draw(x, cv.width, cv.height); cache.set(key, cv); bytes += cv.width * cv.height * 4;
    while (bytes > LIMIT && cache.size > 8) { const k = cache.keys().next().value, o = cache.get(k); bytes -= o.width * o.height * 4; cache.delete(k); }
    return cv;
  };
  P.clearCache = () => { cache.clear(); bytes = 0; };
  // Zufall mit Startwert (für gleichbleibende Deko)
  P.rand = function (seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  P.hash = function (str) { let h = 2166136261; str = String(str); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // Bildschirmpunktdichte (Qualität)
  P.dpr = () => Math.min(devicePixelRatio || 1, SW.Paint.maxDpr || 2);
  SW.Paint = P;
})(globalThis.SW = globalThis.SW || {});
