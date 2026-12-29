/* Retro Gamesuite – Kern: Pixelbild 480×270, Pixelschrift, gezeichnete Figuren mit Umriss, Eingabe für alle Geräte, Speicher. */
(function () {
  'use strict';
  const W = 480, H = 270;
  const RS = window.RS = { W, H, games: [], time: 0, opts: { crt: false, bloom: true, shake: true } };
  const clamp = RS.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  RS.lerp = (a, b, t) => a + (b - a) * t;
  RS.rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  RS.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  RS.ctx = c => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return g; };

  // ---------- Speicher ----------
  const PRE = 'retroSuite.';
  RS.load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(PRE + k)); return v == null ? d : v; } catch (e) { return d; } };
  RS.save = (k, v) => { try { localStorage.setItem(PRE + k, JSON.stringify(v)); } catch (e) { } };
  Object.assign(RS.opts, RS.load('opts', {}));

  // ---------- Pixel-Zeichnen ohne Kantenglättung ----------
  const P = RS.P = {
    r(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    e(g, c, cx, cy, rx, ry) { if (ry === undefined) ry = rx; g.fillStyle = c; for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const k = (y - cy) / (ry + .01), w = rx * Math.sqrt(Math.max(0, 1 - k * k)), a = Math.round(cx - w), b = Math.round(cx + w); if (b >= a) g.fillRect(a, y, b - a + 1, 1); } },
    cap(g, c, x1, y1, x2, y2, r1, r2) { if (r2 === undefined) r2 = r1; const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 1.2)); for (let i = 0; i <= n; i++) { const t = i / n; P.e(g, c, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, r1 + (r2 - r1) * t); } },
    l(g, c, x1, y1, x2, y2, w) { w = w || 1; g.fillStyle = c; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))); for (let i = 0; i <= n; i++) g.fillRect(Math.round(x1 + (x2 - x1) * i / n), Math.round(y1 + (y2 - y1) * i / n), w, w); },
    p(g, c, pts) { g.fillStyle = c; let a = 1e9, b = -1e9; const n = pts.length; for (let i = 1; i < n; i += 2) { a = Math.min(a, pts[i]); b = Math.max(b, pts[i]); }
      for (let y = Math.floor(a); y <= b; y++) { const xs = [], yc = y + .5; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, y1 = pts[i + 1], y2 = pts[j + 1]; if ((y1 <= yc && y2 > yc) || (y2 <= yc && y1 > yc)) xs.push(pts[i] + (yc - y1) / (y2 - y1) * (pts[j] - pts[i])); } xs.sort((m, o) => m - o); for (let k = 0; k + 1 < xs.length; k += 2) { const x = Math.round(xs[k]); g.fillRect(x, y, Math.max(1, Math.round(xs[k + 1]) - x), 1); } } }
  };
  const hex = RS.hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; };
  RS.mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  // Figur zeichnen → automatisch Licht von oben links, Schatten unten rechts und dunkler Umriss (der typische 16-Bit-Look)
  RS.mk = (w, h, fn, o) => {
    o = o || {}; const c = RS.canvas(w, h), g = RS.ctx(c); fn(g, P);
    const im = g.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h), src = new Uint8ClampedArray(d);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 100 ? 1 : 0;
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[y * w + x];
    const ol = hex(o.line || '#1a1426'), depth = o.shade === undefined ? 1 : o.shade;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (at(x, y)) {
        let k = 0; if (!at(x, y - 1) || !at(x - 1, y)) k = 34; else if (!at(x, y + 1) || !at(x + 1, y)) k = -44; else if (!at(x, y + 2) || !at(x + 2, y)) k = -20;
        k *= depth; d[i] = src[i] + k; d[i + 1] = src[i + 1] + k; d[i + 2] = src[i + 2] + k * .8; d[i + 3] = 255;
      } else if (!o.noline && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) { d[i] = ol[0]; d[i + 1] = ol[1]; d[i + 2] = ol[2]; d[i + 3] = 255; } else d[i + 3] = 0;
    }
    g.putImageData(im, 0, 0); return c;
  };
  const fl = new WeakMap(), wh = new WeakMap();
  RS.flip = c => { let f = fl.get(c); if (!f) { f = RS.canvas(c.width, c.height); const g = RS.ctx(f); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); fl.set(c, f); } return f; };
  RS.white = c => { let f = wh.get(c); if (!f) { f = RS.canvas(c.width, c.height); const g = RS.ctx(f); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); wh.set(c, f); } return f; };
  // Mitte unten verankert
  RS.spr = (g, c, x, y, flip, white) => { if (flip) c = RS.flip(c); if (white) c = RS.white(c); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height)); };

  // Farbverlauf mit Raster (Bayer) – wie auf alten Konsolen, nur feiner
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  RS.sky = (w, h, cols, steps) => {
    const c = RS.canvas(w, h), g = RS.ctx(c), im = g.createImageData(w, h), d = im.data, cs = cols.map(hex), n = steps || 14;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let t = y / Math.max(1, h - 1) * n; t = Math.floor(t + BAY[(y & 3) * 4 + (x & 3)] / 16) / n; t = clamp(t, 0, 1) * (cs.length - 1);
      const k = Math.min(cs.length - 2, t | 0), f = t - k, i = (y * w + x) * 4;
      for (let j = 0; j < 3; j++) d[i + j] = cs[k][j] + (cs[k + 1][j] - cs[k][j]) * f; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  };
  const gl = {};
  RS.glow = (g, x, y, r, col, a) => { const k = col + r; let c = gl[k]; if (!c) { c = gl[k] = RS.canvas(r * 2, r * 2); const q = c.getContext('2d'), v = hex(col), z = q.createRadialGradient(r, r, 0, r, r, r); z.addColorStop(0, `rgba(${v},.8)`); z.addColorStop(.4, `rgba(${v},.28)`); z.addColorStop(1, `rgba(${v},0)`); q.fillStyle = z; q.fillRect(0, 0, r * 2, r * 2); } g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a === undefined ? .7 : a; g.drawImage(c, Math.round(x - r), Math.round(y - r)); g.restore(); };
  RS.layer = (g, c, off, y) => { let x = -(((off % c.width) + c.width) % c.width); for (x = Math.round(x); x < W; x += c.width) g.drawImage(c, x, y || 0); };

  // ---------- Pixelschrift 5×7 (eigene Zeichnung) ----------
  const F = {
    A: '0e11111f111111', B: '1e11111e11111e', C: '0e11101010110e', D: '1e11111111111e', E: '1f10101e10101f', F: '1f10101e101010', G: '0e11101711110f', H: '1111111f111111', I: '0e04040404040e', J: '0702020202120c', K: '11121418141211', L: '1010101010101f', M: '111b1515111111', N: '11191513111111', O: '0e11111111110e', P: '1e11111e101010', Q: '0e11111115120d', R: '1e11111e141211', S: '0f10100e01011e', T: '1f040404040404', U: '1111111111110e', V: '11111111110a04', W: '1111111515150a', X: '11110a040a1111', Y: '11110a04040404', Z: '1f01020408101f',
    a: '00000e010f110f', b: '10101e1111111e', c: '00000e1110110e', d: '01010f1111110f', e: '00000e111f100e', f: '0609081c080808', g: '000f11110f010e', h: '10101e11111111', i: '04000c0404040e', j: '0200060202120c', k: '10101214181412', l: '0c04040404040e', m: '00001a15151515', n: '00001e11111111', o: '00000e1111110e', p: '00001e111e1010', q: '00000f110f0101', r: '00001619101010', s: '00000f100e011e', t: '08081c08080906', u: '0000111111130d', v: '00001111110a04', w: '0000111115150a', x: '0000110a040a11', y: '000011110f010e', z: '00001f0204081f',
    0: '0e11131519110e', 1: '040c040404040e', 2: '0e11010204081f', 3: '1f02040201110e', 4: '02060a121f0202', 5: '1f101e0101110e', 6: '0608101e11110e', 7: '1f010204080808', 8: '0e11110e11110e', 9: '0e11110f01020c',
    'Ä': '0a000e111f1111', 'Ö': '0a000e1111110e', 'Ü': '0a00111111110e', 'ä': '0a000e010f110f', 'ö': '0a000e1111110e', 'ü': '0a00111111130d', 'ß': '0c12121c12121c', '.': '00000000000c0c', ',': '000000000c0408', ':': '000c0c000c0c00', ';': '000c0c000c0408', '!': '04040404040004', '?': '0e110102040004', '-': '0000001f000000', '–': '0000001f000000', '+': '0004041f040400', '/': '00010204081000', '%': '18190204081303', '(': '02040808080402', ')': '08040202020408', "'": '0c040800000000', '„': '0000000000090912', '“': '12090900000000', '*': '00150e1f0e1500', '×': '00110a040a1100', '>': '08040201020408', '<': '02040810080402', '=': '00001f001f0000', '_': '0000000000001f', '&': '0c12140815120d', '#': '0a0a1f0a1f0a0a', '·': '00000004000000', '…': '00000000000015'
  };
  const atlas = {}; const CH = Object.keys(F);
  function font(col) {
    let a = atlas[col]; if (a) return a; a = RS.canvas(CH.length * 6, 9); const g = RS.ctx(a); g.fillStyle = col;
    CH.forEach((k, i) => { const s = F[k]; for (let y = 0; y < s.length / 2; y++) { const b = parseInt(s.substr(y * 2, 2), 16); for (let x = 0; x < 5; x++) if (b >> (4 - x) & 1) g.fillRect(i * 6 + x, y, 1, 1); } });
    return atlas[col] = a;
  }
  const IDX = {}; CH.forEach((k, i) => IDX[k] = i);
  RS.tw = (s, k) => String(s).length * 6 * (k || 1) - (k || 1);
  // align: 0 links, .5 Mitte, 1 rechts
  RS.txt = (g, s, x, y, col, align, k, shadow) => {
    s = String(s); k = k || 1; x = Math.round(x - RS.tw(s, k) * (align || 0)); y = Math.round(y);
    const put = (a, ox, oy) => { for (let i = 0; i < s.length; i++) { const q = IDX[s[i]]; if (q !== undefined) g.drawImage(a, q * 6, 0, 5, 9, x + i * 6 * k + ox, y + oy, 5 * k, 9 * k); } };
    if (shadow !== null) { const a = font(shadow || '#120d1c'); put(a, k, k); put(a, 0, k); put(a, k, 0); }
    put(font(col || '#ffffff'), 0, 0);
  };
  RS.wrap = (s, n) => { const out = []; let l = ''; String(s).split(' ').forEach(w => { if ((l + ' ' + w).trim().length > n) { out.push(l); l = w; } else l = (l + ' ' + w).trim(); }); if (l) out.push(l); return out; };
  RS.box = (g, x, y, w, h, c1, c2) => { P.r(g, '#0d0a16', x, y + 1, w, h - 2); P.r(g, '#0d0a16', x + 1, y, w - 2, h); P.r(g, c2 || '#f0dfb8', x + 1, y + 2, w - 2, h - 4); P.r(g, c2 || '#f0dfb8', x + 2, y + 1, w - 4, h - 2); P.r(g, c1 || '#23304a', x + 2, y + 2, w - 4, h - 4); };
  RS.bar = (g, x, y, w, h, v, col, back) => { P.r(g, '#0d0a16', x, y, w, h); P.r(g, back || '#3a3350', x + 1, y + 1, w - 2, h - 2); const k = Math.round((w - 2) * clamp(v, 0, 1)); if (k > 0) { P.r(g, col, x + 1, y + 1, k, h - 2); P.r(g, RS.mix(col, '#ffffff', .45), x + 1, y + 1, k, 1); } };

  // ---------- Teilchen ----------
  RS.Parts = class {
    constructor() { this.a = []; }
    add(x, y, vx, vy, life, col, size, grav, light) { if (this.a.length < 260) this.a.push({ x, y, vx, vy, t: life, l: life, col, s: size || 2, g: grav || 0, light }); }
    burst(x, y, n, cols, sp, life, grav, size) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (.3 + Math.random() * .7) * sp; this.add(x, y, Math.cos(a) * v, Math.sin(a) * v, life * (.5 + Math.random() * .5), cols[Math.random() * cols.length | 0], size || (1 + Math.random() * 3 | 0), grav); } }
    up() { const a = this.a; for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .97; if (--p.t <= 0) { a[i] = a[a.length - 1]; a.pop(); } } }
    draw(g, cx, cy) { for (const p of this.a) { const k = Math.max(1, Math.round(p.s * (p.t / p.l > .35 ? 1 : .5))); g.fillStyle = p.col; g.fillRect(Math.round(p.x - (cx || 0) - k / 2), Math.round(p.y - (cy || 0) - k / 2), k, k); } }
  };

  // ---------- Eingabe: Tastatur, Controller, Touch → dieselben Knöpfe ----------
  // up down left right a (Aktion) b (Zweitaktion) x (Spezial) start (Pause)
  const NAMES = ['up', 'down', 'left', 'right', 'a', 'b', 'x', 'y', 'l', 'r', 'start'];
  const pad = () => { const o = {}; NAMES.forEach(n => { o[n] = false; o['_' + n] = false; o[n + 'P'] = false; }); return o; };
  const I = RS.inp = { p: [pad(), pad()], touch: {}, tap: {}, keys: {}, duo: false, lastPad: false };
  const SOLO = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'a', Enter: 'a', NumpadEnter: 'a', KeyK: 'a', KeyJ: 'b', ShiftLeft: 'b', ShiftRight: 'b', KeyL: 'x', KeyI: 'y', KeyF: 'y', KeyQ: 'l', KeyU: 'l', KeyE: 'r', KeyO: 'r', Escape: 'start', KeyP: 'start' };
  const D1 = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyF: 'a', KeyG: 'b', KeyH: 'x', KeyT: 'y', KeyQ: 'l', KeyE: 'r', Escape: 'start', KeyP: 'start' };
  const D2 = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyJ: 'a', KeyK: 'b', KeyL: 'x', KeyI: 'y', KeyU: 'l', KeyO: 'r', Numpad5: 'y', Numpad4: 'l', Numpad6: 'r', Numpad1: 'a', Numpad2: 'b', Numpad3: 'x' };
  addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (SOLO[e.code] || D2[e.code]) { if (!e.repeat) { I.keys[e.code] = true; (I.fresh = I.fresh || {})[e.code] = true; } if (!(e.target.type === 'range')) e.preventDefault(); } });
  addEventListener('keyup', e => { I.keys[e.code] = false; });
  const clear = () => { I.keys = {}; I.fresh = {}; I.touch = {}; I.tap = {}; };
  addEventListener('blur', clear); I.clear = () => { clear(); I.p.forEach(o => NAMES.forEach(n => { o[n] = o['_' + n] = true; o[n + 'P'] = false; })); };
  function padRead(gp) {
    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    return { up: b(12) || ay < -.5, down: b(13) || ay > .5, left: b(14) || ax < -.4, right: b(15) || ax > .4, a: b(0), b: b(1), y: b(2), x: b(3), l: b(4) || b(6), r: b(5) || b(7), start: b(9) };
  }
  I.poll = () => {
    const raw = [{}, {}], K = I.keys, Q = I.fresh || {}, on = c => K[c] || Q[c];
    if (I.duo) { for (const c in D1) if (on(c)) raw[0][D1[c]] = true; for (const c in D2) if (on(c)) raw[1][D2[c]] = true; } else for (const c in SOLO) if (on(c)) raw[0][SOLO[c]] = true;
    I.fresh = {};
    for (const n in I.touch) if (I.touch[n]) raw[0][n] = true;
    for (const n in I.tap) raw[0][n] = true; I.tap = {};
    let gps = []; try { gps = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(p => p && p.connected); } catch (e) { }
    gps.slice(0, 2).forEach((gp, i) => { const r = padRead(gp), t = raw[I.duo ? i : 0]; for (const n in r) if (r[n]) { t[n] = true; I.lastPad = true; } });
    if (I.bot) Object.assign(raw[0], I.bot);
    if (I.alias) raw.forEach(r => { for (const n in I.alias) if (r[n]) r[I.alias[n]] = true; });
    I.p.forEach((o, i) => NAMES.forEach(n => { o['_' + n] = o[n]; o[n] = !!raw[i][n]; o[n + 'P'] = o[n] && !o['_' + n]; }));
  };
})();
