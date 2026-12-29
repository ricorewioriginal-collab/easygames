/* Retro Gamesuite – Baukasten: Figuren von oben und von der Seite, Fortschritt für Levelspiele, kleine Hilfen. Von mehreren Spielen genutzt. */
(function () {
  'use strict';
  const { P, mk, W, H, txt } = RS, D = Math.PI / 180, K = RS.K = {};
  // Figur von oben: [unten, oben, rechts][3 Schrittbilder]
  K.person = c => [0, 1, 2].map(d => [0, 1, 2].map(k => mk(22, 28, g => {
    const b = k === 1 ? 1 : 0, L = k === 1 ? [0, -2] : k === 2 ? [-2, 0] : [0, 0]; P.r(g, c.boot, 7, 22 + L[0], 3, 4); P.r(g, c.boot, 12, 22 + L[1], 3, 4);
    P.p(g, c.top, [6, 13 + b, 16, 13 + b, 17, 23, 5, 23]); P.r(g, c.leg || c.boot, 6, 20, 10, 3); if (c.trim) P.r(g, c.trim, 6, 18, 10, 2); P.e(g, c.skin, 4.5, 17 + b, 1.6, 2.4); P.e(g, c.skin, 17, 17 + b, 1.6, 2.4);
    P.e(g, c.skin, 11, 8 + b, 5.4, 5); if (d === 1) P.e(g, c.hair, 11, 8 + b, 6, 5.6); else { P.e(g, c.hair, 11, 4 + b, 6.2, 3.2); if (d === 0) { P.r(g, c.hair, 5, 5 + b, 1, 5); P.r(g, c.hair, 16, 5 + b, 1, 5); P.r(g, '#231826', 8, 8 + b, 2, 2); P.r(g, '#231826', 13, 8 + b, 2, 2); } else { P.r(g, c.hair, 5, 4 + b, 4, 7); P.r(g, '#231826', 14, 8 + b, 2, 2); } }
    if (c.hat) { P.r(g, c.hat, 4, 3 + b, 14, 3); P.r(g, c.hat, 6, 0 + b, 10, 4); } if (c.num) P.r(g, '#ffffff', 9, 14 + b, 4, 4);
  }, { line: '#1a1426' })));
  K.top = (g, s, x, y, d, walk, white) => RS.spr(g, s[d > 1 ? 2 : d][walk ? [1, 0, 2, 0][(walk / 6 | 0) % 4] : 0], x, y, d === 3, white);
  // Seitenfigur: Hüfthöhe, Neigung, Arm vorn (2), Arm hinten (2), Bein vorn (2), Bein hinten (2)
  const Z = { idle: [[17, 3, 25, 50, -5, 40, 8, -6, -10, -6], [16, 4, 22, 54, -8, 44, 10, -10, -12, -8]], run: [[17, 14, 50, 80, -50, 60, 46, -20, -40, -30], [18, 12, 10, 70, 0, 70, 10, -50, -5, -5], [17, 14, -45, 60, 50, 80, -38, -30, 46, -20], [18, 12, 0, 70, 10, 70, -5, -5, 12, -50]], jump: [[19, 6, 110, 30, -60, 40, 55, -80, -20, -40]], duck: [[10, 18, 50, 60, 10, 60, 78, -100, -20, -90]], aim: [[17, 4, 90, 0, 70, 30, 12, -8, -16, -8]], aimU: [[17, -4, 160, 0, 130, 20, 12, -8, -16, -8]], aimD: [[17, 10, 50, 0, 40, 20, 12, -8, -16, -8]], hit1: [[16, 16, 90, 0, 0, 90, 26, -14, -28, -8]], hit2: [[17, -14, 20, 80, 60, 60, 95, -4, -10, -6]], hit3: [[17, 24, 130, 0, 110, 10, 30, -14, -32, -8]], hurt: [[16, -20, 40, 30, -20, 40, 16, -14, -8, -24]], down: [[4, -84, 130, 10, 100, 20, 80, -8, 72, -6]], hold: [[17, 0, 160, 10, 160, 10, 8, -6, -10, -6]] };
  K.side = c => { const o = {}; for (const n in Z) o[n] = Z[n].map(q => mk(60, 52, g => {
    const w = c.w || 1, s = c.h || 1, hx = 26, hy = 49 - q[0] * s, V = (x, y, a, l) => [x + Math.sin(a * D) * l * s, y + Math.cos(a * D) * l * s], sx = hx + Math.sin(q[1] * D) * 12 * s, sy = hy - Math.cos(q[1] * D) * 12 * s;
    const limb = (x, y, a, b, l, r, c1, c2, f) => { const m = V(x, y, a, l), e = V(m[0], m[1], a + b, l); P.cap(g, c1, x, y, m[0], m[1], r * w); P.cap(g, c2, m[0], m[1], e[0], e[1], r * w * .9); if (f) P.cap(g, c.boot, e[0], e[1] + .5, e[0] + 3 * Math.cos((a + b) * D), e[1] + .5 - Math.sin((a + b) * D) * 3, 1.8 * w); else P.e(g, c.glove || c.skin, e[0], e[1], 1.9 * w); return [e, a + b]; };
    const dk = z => RS.mix(z, '#000000', .28); limb(sx - 1, sy + 2, q[4], q[5], 6.5, 1.7, dk(c.top), dk(c.skin)); limb(hx - 1, hy, q[8], q[9], 8, 2.3, dk(c.leg), dk(c.leg), 1); P.cap(g, c.top, hx, hy - 1, sx, sy + 2, 3.4 * w, 4 * w); P.r(g, c.acc, hx - 4 * w, hy - 2, 8 * w, 2); limb(hx + 1, hy, q[6], q[7], 8, 2.4, c.leg, c.leg, 1);
    const a = q[1] * .6, cx = sx + Math.sin(a * D) * 7, cy = sy - Math.cos(a * D) * 7; if (c.long) P.cap(g, c.hair, cx - 2, cy, cx - 6, cy + 7, 2.4, 1.4); P.e(g, c.skin, cx, cy, 5, 5.2); P.e(g, c.hair, cx - 1, cy - 3, 5.4, 3); P.e(g, c.hair, cx - 4, cy, 2, 3.4); if (c.hat) { P.r(g, c.hat, cx - 6, cy - 5, 12, 3); P.r(g, c.hat, cx - 4, cy - 8, 8, 4); } if (c.mask) P.r(g, c.mask, cx - 1, cy + 1, 6, 4); P.r(g, '#201626', cx + 2, cy - 1, 1, 2);
    const [e, an] = limb(sx + 1, sy + 2, q[2], q[3], 6.5, 1.9, c.top, c.skin); if (c.gun && /aim|idle|run|jump|duck/.test(n)) { const b = (/aim/.test(n) ? an : 90) * D; P.l(g, '#3a4058', e[0], e[1], e[0] + Math.sin(b) * 12, e[1] + Math.cos(b) * 12, 3); P.l(g, c.gun, e[0] + Math.sin(b) * 5, e[1] + Math.cos(b) * 5, e[0] + Math.sin(b) * 9, e[1] + Math.cos(b) * 9, 3); }
  }, { line: '#1a1020' })); return o; };
  K.sd = (g, s, n, k, x, y, flip, white) => { const a = s[n], c = a[(k | 0) % a.length], f = flip ? RS.flip(c) : c; g.drawImage(white ? RS.white(f) : f, Math.round(x - (flip ? 34 : 26)), Math.round(y - 51)); };
  // Fortschritt für Levelspiele
  K.prog = key => ({ get: () => RS.load(key, {}), win(i, stars, score) { const r = RS.load(key, {}), o = r[i] || {}; const nb = score > (o.b || 0); r[i] = { s: Math.max(stars, o.s || 0), b: Math.max(score || 0, o.b || 0) }; RS.save(key, r); return nb; }, count: () => Object.keys(RS.load(key, {})).length });
  K.levels = (key, n, label, opts) => { const r = RS.load(key, {}); let nx = 0; while (nx < n && r[nx]) nx++; const L = []; if (nx > 0 && nx < n) L.push({ label: 'Weiter: ' + label(nx), sub: nx + ' von ' + n + ' geschafft', opts: opts(nx) }); for (let i = 0; i < n; i++) L.push({ label: (i + 1) + '. ' + label(i), sub: r[i] ? (r[i].b ? 'Rekord ' + r[i].b : 'Geschafft') : i === nx ? 'Als Nächstes' : 'Gesperrt', stars: r[i] ? r[i].s : 0, opts: opts(i), locked: i > nx }); return L; };
  K.intro = (g, t, a, b, len) => { len = len || 110; if (t >= len) return; const k = Math.min(1, t / 14, (len - t) / 14); g.globalAlpha = k; P.r(g, '#120d1c', 0, 106, W, 46); txt(g, a, W / 2, 114, '#ffe9a8', .5, 2); if (b) txt(g, b, W / 2, 137, '#ffffff', .5); g.globalAlpha = 1; };
  K.pips = (g, n, max, x, y, c) => { for (let i = 0; i < max; i++) { P.e(g, '#1a1426', x + i * 12, y, 5.2); P.e(g, i < n ? c : '#443e5a', x + i * 12, y, 4); if (i < n) P.r(g, '#ffffff', x - 2 + i * 12, y - 2, 2, 1); } };
  K.shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = (r || Math.random)() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  K.dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  K.memo = f => { let v; return () => v || (v = f()); };
  // Hügellandschaft/Stadt als Hintergrund für mehrere Spiele
  K.ridge = (w, h, col, seed, amp, base, li) => { const c = RS.canvas(w, h), g = RS.ctx(c), r = RS.rng(seed), a = r() * 6, b = r() * 6; for (let x = 0; x < w; x++) { const y = base - (Math.sin(x / w * 6.283 * 2 + a) * .5 + Math.sin(x / w * 6.283 * 5 + b) * .3 + Math.sin(x / w * 6.283 * 11) * .2) * amp; P.r(g, col, x, y, 1, h); if (li) P.r(g, li, x, y, 1, 2); } return c; };
})();
