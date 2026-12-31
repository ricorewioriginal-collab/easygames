'use strict';
/* Bunte Insel – Minispiel-Optik 🎮: gemeinsames Aussehen und Spielgefühl für ALLE Minispiele (mini.js, minis2.js, minis3.js, jump.js, prisma.js).
   • Figuren und Dinge: gerenderte 3D-Bilder statt Emojis (minis/sprites.webp, Tabelle js/minisprites.js). Fehlt ein Bild, bleibt das Emoji.
   • Kulissen: gerenderte 3D-Szenen je Spiel (minis/<name>.webp), bis zum Laden ein Farbverlauf.
   • Anzeige, Titelkarte mit 3-2-1, Kombo mit steigenden Tönen, Ringe, Konfetti, Wackeln.
   Spielregeln, Punkte und Startwerte bleiben unberührt. Bilder neu bauen: node tools/make-minis.cjs
   Adresse: ?mgintro=0/1 Titelkarte aus/an (in automatischen Tests aus). */
BI.createMiniLook = function (A) {
  const L = {}, F = 'Fredoka, system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif', TAU = 6.2832, Q = location.search;
  const SPR = BI.MINI_SPR || { map: {}, s: 160, col: 12 }, clean = e => e.replace(/\uFE0F/g, ''), idx = {};
  L.intro = /[?&]mgintro=1/.test(Q) || !(/[?&]mgintro=0/.test(Q) || navigator.webdriver);
  /* Welche Kulisse gehört zu welchem Spiel (dim = etwas abdunkeln, damit Felder und Schrift klar bleiben) */
  const SC = { pop: 'himmel', mole: 'wiese', memory: 'zimmer', catch: 'nacht', count: 'strand', colors: 'zimmer', animals: 'hof', heli_insel: 'himmel', cans_park: 'rummel', dance_regenbogen: 'disco', crane_dampfer: 'hafen', bauplan_bauland: 'bau', stroemung_atlantis: 'unterwasser', ringflug_drache: 'drachen', elementar_zotik: 'nacht', frequenz_radio: 'disco', schmetterling_insel: 'wiese', ampel_stadt: 'stadt', ringe_park: 'rummel', farben_regenbogen: 'himmel', angeln_dampfer: 'unterwasser', eier_drachen: 'drachen', welpen_pups: 'strand', elfmeter_fussball: 'stadion', formen_bauland: 'bau', noten_radio: 'disco', elemente_zotik: 'nacht', sterne_maerchen: 'nacht', schatten_schluessel: 'hoehle', reise_schluessel: 'nacht', burger_krabbe: 'kueche', hoehle_raetsel: 'hoehle', blasen_atlantis: 'unterwasser', duell_prisma: 'hoehle', jump_bucht: 'strand', jump_huepf: 'wiese', taxi_stadt: 'stadt' };
  let c = null, W = 0, H = 0, spr = null, kind = '', T = 0; const pics = {};
  const load = src => { const i = new Image(); i.onload = () => { i.ok = true; }; i.src = src; return i; };
  L.preload = k => { if (!spr) spr = load('minis/sprites.webp?v=1'); const s = SC[k]; if (s && !pics[s]) pics[s] = load('minis/' + s + '.webp?v=1'); };
  L.size = (ctx, w, h) => { c = ctx; W = w; H = h; };
  L.has = e => { const k = clean(e); return k in idx ? idx[k] : (idx[k] = SPR.map[k] == null ? -1 : SPR.map[k]); };
  /* ein Bild mittig bei x, y zeichnen; false = kein Bild da (dann Emoji) */
  L.sprite = (e, x, y, s, a) => {
    const i = L.has(e); if (i < 0 || !spr || !spr.ok) return false; const d = s * 1.28, S = SPR.s;
    if (a) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(spr, (i % SPR.col) * S, Math.floor(i / SPR.col) * S, S, S, -d / 2, -d / 2, d, d); c.restore(); }
    else c.drawImage(spr, (i % SPR.col) * S, Math.floor(i / SPR.col) * S, S, S, x - d / 2, y - d / 2, d, d); return true;
  };
  /* ---------- Farben, Flächen ---------- */
  const mem = new Map(), hex = v => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v); if (!m) return null; const h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]; return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  L.shade = (col, k) => { const id = col + k; let r = mem.get(id); if (r) return r; const h = hex(col); r = h ? 'rgb(' + h.map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join() + ')' : col; if (mem.size > 900) mem.clear(); mem.set(id, r); return r; };
  const path = (x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else c.rect(x, y, w, h); }; L.path = path;
  /* plastische Kachel: Schatten, dunkle Unterkante, Verlauf, Glanzstreifen */
  L.tile = (x, y, w, h, r, col, flat) => {
    const lip = flat ? 0 : Math.min(8, h * .1); c.fillStyle = 'rgba(16,24,66,.22)'; path(x, y + lip + 3, w, h - lip + 1, r); c.fill(); if (lip) { c.fillStyle = L.shade(col, -.32); path(x, y + lip, w, h - lip, r); c.fill(); }
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, L.shade(col, .26)); g.addColorStop(.5, col); g.addColorStop(1, L.shade(col, -.1)); c.fillStyle = g; path(x, y, w, h - lip, r); c.fill();
    c.fillStyle = 'rgba(255,255,255,.32)'; path(x + w * .1, y + Math.max(2, h * .06), w * .8, Math.max(2, h * .1), h * .05); c.fill();
  };
  L.ball = (x, y, r, col) => { c.fillStyle = 'rgba(16,24,66,.25)'; c.beginPath(); c.ellipse(x, y + r * .16, r, r, 0, 0, TAU); c.fill(); const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, L.shade(col, .55)); g.addColorStop(.45, col); g.addColorStop(1, L.shade(col, -.32)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .35, y - r * .48, r * .26, r * .15, -.5, 0, TAU); c.fill(); };
  /* Glaskugel: heller Kreis hinter Spieldingen */
  L.orb = (x, y, r) => { c.fillStyle = 'rgba(16,24,66,.2)'; c.beginPath(); c.arc(x, y + r * .07, r * 1.02, 0, TAU); c.fill(); const g = c.createRadialGradient(x, y - r * .4, r * .1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.98)'); g.addColorStop(1, 'rgba(222,238,255,.92)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = Math.max(2, r * .06); c.strokeStyle = '#fff'; c.stroke(); };
  L.glass = (x, y, w, h, r, a) => { c.fillStyle = 'rgba(20,28,78,' + (a || .62) + ')'; path(x, y, w, h, r); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.28)'; c.stroke(); };
  L.bar = (x, y, w, h, f, col) => { c.fillStyle = 'rgba(20,28,78,.5)'; path(x, y, w, h, h / 2); c.fill(); f = Math.max(0, Math.min(1, f)); if (f > .01) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, L.shade(col, .35)); g.addColorStop(1, col); c.fillStyle = g; path(x + 2, y + 2, Math.max(h - 4, (w - 4) * f), h - 4, h / 2); c.fill(); } };
  /* ---------- Schrift: Emojis im Text werden zu Bildern ---------- */
  const RX = /((?:[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u231A-\u23FF]\uFE0F?)(?:\u200D[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)/u, tok = new Map();
  const split = t => { let r = tok.get(t); if (!r) { r = t.split(RX).filter(Boolean).map(p => RX.test(p) && L.has(p) >= 0 && p.length <= 8 ? { e: p } : { t: p }); if (tok.size > 400) tok.clear(); tok.set(t, r); } return r; };
  /* ganze Sätze ohne Emoji gehen am Stück an fillText (Übersetzung in i18n.js greift auf ganze Texte) */
  const tr = t => window.BunteInselI18n && BunteInselI18n.language === 'en' ? BunteInselI18n.t(t) : t;
  L.measure = (t, s, w) => { c.font = (w || 700) + ' ' + Math.round(s) + 'px ' + F; let n = 0; for (const p of split(tr(t))) n += p.e ? s * 1.18 : c.measureText(p.t).width; return n; };
  L.text = (t, x, y, s, col, al, plain) => {
    t = tr(String(t)); let w = L.measure(t, s), max = W - 20; if (w > max && al !== 'left' && al !== 'right') { s *= max / w; w = L.measure(t, s); }
    let X = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const dark = col === '#16335e';
    for (const p of split(t)) { if (p.e) { L.sprite(p.e, X + s * .59, y, s * 1.02); X += s * 1.18; continue; } if (!plain) { c.lineWidth = Math.max(3, s / 5.5); c.strokeStyle = dark ? 'rgba(255,255,255,.9)' : 'rgba(20,28,78,.82)'; c.strokeText(p.t, X, y + s * .04); } c.fillStyle = col || '#fff'; c.fillText(p.t, X, y); X += c.measureText(p.t).width; }
    c.textAlign = 'center';
  };
  /* Hinweis-Schild: gut lesbar auf jeder Kulisse, bricht in zwei Zeilen um, wenn es zu lang ist */
  L.banner = (t, x, y, s, col) => {
    t = tr(String(t)); const max = Math.min(W - 24, 760); s = Math.max(15, s); let lines = [t]; if (L.measure(t, s) > max - 36) { const w = t.split(' '); let a = ''; lines = []; for (const q of w) { if (a && L.measure(a + ' ' + q, s) > max - 36) { lines.push(a); a = q; } else a = a ? a + ' ' + q : q; } lines.push(a); }
    const lh = s * 1.32, bw = Math.min(max, Math.max(...lines.map(l => L.measure(l, s))) + 36), bh = lines.length * lh + s * .7; y = Math.max(y, 66 + bh / 2); L.glass(x - bw / 2, y - bh / 2, bw, bh, Math.min(24, bh / 2), .72); lines.forEach((l, i) => L.text(l, x, y - (lines.length - 1) * lh / 2 + i * lh, s, col || '#fff', 'center', true));
  };
  /* ---------- Kulisse ---------- */
  L.scene = (k) => { kind = k; T = 0; combo = 0; comboT = 0; rings = []; conf = []; sh = 0; L.preload(k); };
  L.bg = (c1, c2, shift) => {
    const p = pics[SC[kind]]; if (!p || !p.ok) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); return false; }
    const k = Math.max(W / p.width, H / p.height) * 1.06, w = p.width * k, h = p.height * k, mx = (w - W) / 2, dx = Math.max(-mx, Math.min(mx, shift != null ? -shift : Math.sin(T * .18) * Math.min(mx, 14)));
    c.drawImage(p, (W - w) / 2 + dx, (H - h) * .8, w, h); return true;
  };
  L.dim = a => { c.fillStyle = 'rgba(16,20,64,' + a + ')'; c.fillRect(-20, -20, W + 40, H + 40); };
  /* ---------- Kombo, Ringe, Konfetti, Wackeln ---------- */
  let combo = 0, comboT = 0, rings = [], conf = [], sh = 0, word = null; const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], WORDS = { 5: 'Klasse!', 10: 'Super!', 15: 'Spitze!', 20: 'Wahnsinn!', 30: 'Unglaublich!' };
  L.hit = (n, x, y) => {
    combo = comboT > 0 ? combo + 1 : 1; comboT = 2.6; rings.push({ x, y, t: 0 }); if (rings.length > 8) rings.shift();
    if (kind !== 'dance_regenbogen' && combo > 1) { try { A.note(392 * Math.pow(2, SCALE[Math.min(10, combo - 2)] / 12), .16, 'triangle', .05, 0); } catch (e) { } }
    if (WORDS[combo]) { word = { t: 0, s: WORDS[combo] }; L.confetti(26); }
  };
  L.miss = () => { sh = .3; combo = 0; };
  L.confetti = n => { const C = ['#ff5a7a', '#ffd23f', '#4cd07d', '#4da3ff', '#b36bff', '#ff9a2e']; for (let i = 0; i < n && conf.length < 160; i++) conf.push({ x: W * Math.random(), y: -20 - Math.random() * H * .25, vx: (Math.random() - .5) * 90, vy: 160 + Math.random() * 190, a: Math.random() * 6, va: (Math.random() - .5) * 9, c: C[i % 6], s: 6 + Math.random() * 7 }); };
  L.begin = dt => { T += dt; comboT = Math.max(0, comboT - dt); if (sh > 0) { sh = Math.max(0, sh - dt); const k = sh * 26; c.translate(Math.sin(T * 71) * k, Math.cos(T * 57) * k * .7); } };
  L.part = (p, k) => { c.globalAlpha = Math.min(1, (1 - k) * 1.6); c.fillStyle = p.c; const r = p.r * (1 - k * .5) * 1.25; if (p.r > 5.4) { c.save(); c.translate(p.x, p.y); c.rotate(p.x * .05 + k * 5); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .45 : r * 1.35, a = i / 8 * TAU; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); } };
  L.effects = dt => {
    for (const r of rings) { r.t += dt; const k = r.t / .45; if (k < 1) { c.globalAlpha = (1 - k) * .8; c.lineWidth = 7 * (1 - k) + 1; c.strokeStyle = '#fff'; c.beginPath(); c.arc(r.x, r.y, 16 + k * Math.min(W, H) * .11, 0, TAU); c.stroke(); } } rings = rings.filter(r => r.t < .45);
    for (const q of conf) { q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.scale(1, Math.cos(q.a * 1.7)); c.globalAlpha = .95; c.fillStyle = q.c; c.fillRect(-q.s / 2, -q.s / 3, q.s, q.s * .66); c.restore(); } conf = conf.filter(q => q.y < H + 20); c.globalAlpha = 1;
    if (word) { word.t += dt; const k = word.t / 1.1; if (k >= 1) word = null; else { const z = k < .18 ? .5 + k / .18 * .65 : 1.15 - Math.min(.15, (k - .18) * .8); c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; L.text(word.s, W / 2, Math.max(130, H * .27), Math.min(60, W / 8) * z, '#ffe27a'); c.globalAlpha = 1; } }
  };
  /* ---------- Anzeige oben ---------- */
  let shown = 0, bump = 0, prev = 0;
  L.hud = (score, val, frac, dt, others) => {
    if (score !== prev) { if (score > prev) bump = .25; prev = score; } shown += (score - shown) * Math.min(1, dt * 14); if (Math.abs(score - shown) < .6) shown = score; bump = Math.max(0, bump - dt);
    const st = String(Math.round(shown)), h = 44, y = 10, k = 1 + bump * .7, w = L.measure(st, 25) + 66; L.glass(12, y, w, h, 22); L.sprite('⭐', 35, y + 21, 32 * k); L.text(st, 56, y + 23, 25, '#ffe27a', 'left', true);
    const low = frac != null && frac < .2, tw = L.measure(val, 24) + 62, x = W / 2 - tw / 2; L.glass(x, y, tw, h, 22); const cx = x + 24, cy = y + 22; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(cx, cy, 12.5, 0, TAU); c.stroke(); c.strokeStyle = low ? '#ff6a5a' : '#6fe39a'; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 12.5, -TAU / 4, -TAU / 4 + TAU * Math.max(.001, frac == null ? 1 : frac)); c.stroke(); c.lineCap = 'butt';
    L.text(val, x + 45, y + 23, 24 * (low ? 1 + Math.abs(Math.sin(T * 6)) * .08 : 1), low ? '#ffb0a0' : '#fff', 'left', true);
    if (combo > 2 && comboT > 0 && W > 520) { const s = 'x' + combo, bw = L.measure(s, 20) + 26; c.globalAlpha = Math.min(1, comboT); L.tile(20 + w, y + 6, bw, 34, 17, '#ff8a2a'); L.text(s, 20 + w + bw / 2, y + 21, 20, '#fff', 'center', true); c.globalAlpha = 1; }
    if (others) L.banner(others, W / 2, H - 24, 17);
  };
  L.reset = () => { shown = prev = 0; bump = 0; word = null; };
  L.hearts = (n, max, x, y, s) => { s = s || 26; for (let i = 0; i < max; i++) { if (!L.sprite(i < n ? '❤️' : '🖤', x + i * (s + 5), y, s)) return false; } return true; };
  /* ---------- Titelkarte und Ende ---------- */
  L.INTRO = 3.1;
  let beep = 9;
  L.introStart = () => { beep = 4; };
  L.drawIntro = (t, meta) => {
    L.dim(.34); const land = W > H * 1.15, bw = Math.min(W - 32, 600), ic = Math.min(150, H * (land ? .24 : .2)), k = Math.min(1, t / .35), z = 1 - Math.pow(1 - k, 3); const help = tr(meta.help), fs = Math.min(21, Math.max(16, W / 24));
    const words = help.split(' '), lines = []; let a = ''; for (const q of words) { if (a && L.measure(a + ' ' + q, fs, 600) > bw - 48) { lines.push(a); a = q; } else a = a ? a + ' ' + q : q; } lines.push(a);
    const bh = ic * .55 + 58 + lines.length * fs * 1.32 + 34, y0 = Math.max(ic * .5 + 6, H * .4 - bh / 2) + (1 - z) * 60; c.globalAlpha = z; c.fillStyle = 'rgba(12,18,60,.3)'; path(W / 2 - bw / 2, y0 + 8, bw, bh, 32); c.fill(); const g = c.createLinearGradient(0, y0, 0, y0 + bh); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e8f3ff'); c.fillStyle = g; path(W / 2 - bw / 2, y0, bw, bh, 32); c.fill();
    if (!L.sprite(meta.icon, W / 2, y0 + ic * .06, ic * (1 + Math.sin(t * 5) * .03))) { c.font = Math.round(ic * .8) + 'px ' + F; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#16335e'; c.fillText(meta.icon, W / 2, y0 + ic * .06); }
    L.text(meta.name, W / 2, y0 + ic * .55 + 30, Math.min(38, bw / 11), '#16335e', 'center', true); lines.forEach((l, i) => { c.font = '600 ' + Math.round(fs) + 'px ' + F; L.text(l, W / 2, y0 + ic * .55 + 64 + i * fs * 1.32, fs, '#42587c', 'center', true); }); c.globalAlpha = 1;
    const left = L.INTRO - t, n = Math.ceil(left / .8); if (left < 2.4) { if (n !== beep && n > 0) { beep = n; try { A.note(n === 1 ? 660 : 523, .18, 'triangle', .12, 0); } catch (e) { } } const f = (left % .8) / .8, y = Math.min(H - 60, y0 + bh + 66), s = Math.min(84, H * .16) * (.8 + f * .35); L.ball(W / 2, y, Math.min(46, H * .1), '#ff8a2a'); L.text(String(n), W / 2, y + 2, s * .72, '#fff'); }
  };
  L.drawGo = t => { if (t < .6) { c.globalAlpha = 1 - t / .6; L.text('Los!', W / 2, H * .45, Math.min(110, W / 5) * (.8 + t), '#ffe27a'); c.globalAlpha = 1; } };
  L.drawEnd = (t, score) => { const k = Math.min(1, t / .3), z = 1 + Math.sin(k * Math.PI) * .18; L.dim(.3 * k); const s = Math.min(76, W / 6.5); L.text('Super!', W / 2, H * .4, s * k * z, '#ffe27a'); L.text('⭐ ' + Math.round(score * Math.min(1, t / .7)), W / 2, H * .4 + s * 1.05, s * .72 * k, '#fff'); };
  setTimeout(() => L.preload(''), navigator.webdriver ? 0 : 9000);
  return L;
};
