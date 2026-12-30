/* Wolkenpiraten – Insel-Szene in 2D (Canvas): Himmel nach Tageszeit, Wolken mit Parallaxe, Meer/Wolkenmeer, schwebende Insel,
 * Deko, 5 Bauwerke mit Pop-Animation, lebendige Kleinigkeiten (Vögel, Glühwürmchen, Funken …) und Effekte (Münzen, Staub, Blitz, Schild).
 * Kamera mit weichen Übergängen. Gezeichnet wird nur, solange etwas sichtbar ist; ohne Effekte mit 30 Bildern/s (spart Akku). */
(function (SW) {
  'use strict';
  const P = SW.Paint, B = () => SW.Buildings;
  const SLOTS = [[-262, -52], [0, -92], [262, -50], [-150, 58], [158, 62]];   // Grundpunkte der 5 Bauwerke (Einheiten)
  const BSC = 1.2;                                                              // Bauwerk-Maßstab auf der Insel
  const IB = { x0: -560, x1: 560, y0: -330, y1: 250 };                          // Bildausschnitt um die Inseloberfläche
  const easeOut = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.7, q = t - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  // ---------- Deko-Sprites ----------
  function decorSprite(kind, pal, seed) {
    return P.cached('dc' + kind + pal.grass + pal.accent + (seed % 3), 120, 140, (x) => {
      x.translate(60, 128); const r = P.rand(seed + 7), g = pal.grass, g2 = pal.grass2;
      const leafy = (cx, cy, rr, col) => { P.ell(x, cx, cy, rr, rr * 0.9); P.fill(x, P.rad(x, cx - rr * 0.35, cy - rr * 0.4, 1, rr * 1.2, [P.shade(col, 0.35), col, P.shade(col, -0.3)]), true, 2.5); };
      const trunk = (h, w, col) => { x.beginPath(); x.moveTo(-w, 0); x.lineTo(-w * 0.7, -h); x.lineTo(w * 0.7, -h); x.lineTo(w, 0); x.closePath(); P.fill(x, P.lin(x, -w, 0, w, 0, ['#b07a4a', col || '#7a4a26']), true, 2.5); };
      switch (kind) {
        case 'palm': { x.strokeStyle = P.OUT; x.lineWidth = 9; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(10, -50, 4, -96); x.stroke(); x.strokeStyle = '#b8864e'; x.lineWidth = 6; x.stroke(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; x.save(); x.translate(4, -96); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(24, -14, 48, 6); x.quadraticCurveTo(24, -2, 0, 0); P.fill(x, P.lin(x, 0, -10, 0, 10, [P.shade(g, 0.3), g2]), true, 2); x.restore(); } P.ell(x, 0, -92, 5, 5); P.fill(x, '#8a5a30', true, 2); break; }
        case 'round_tree': trunk(34, 7); leafy(0, -58, 30, g); leafy(-14, -48, 18, P.shade(g, -0.05)); break;
        case 'pine': trunk(18, 5); for (let k = 0; k < 3; k++) { const y = -18 - k * 20, w = 30 - k * 8; P.poly(x, [[-w, y], [0, y - 32], [w, y]]); P.fill(x, P.lin(x, -w, 0, w, 0, [P.shade(g2, 0.25), g2, P.shade(g2, -0.3)]), true, 2.5); } break;
        case 'willow': trunk(40, 7); leafy(0, -62, 28, P.mix(g, '#9fe0a0', 0.3)); x.strokeStyle = P.shade(g, -0.1); x.lineWidth = 3; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 8, -54); x.quadraticCurveTo(i * 11, -30, i * 12, -14); x.stroke(); } break;
        case 'bush': leafy(-10, -14, 16, g2); leafy(10, -16, 18, g); if (r() < 0.6) { x.fillStyle = pal.accent2; [[-6, -22], [12, -26], [2, -12]].forEach(([px, py]) => { P.ell(x, px, py, 3.5, 3.5); x.fill(); }); } break;
        case 'flower': for (let i = 0; i < 3; i++) { const px = (i - 1) * 12, h = 14 + r() * 10; x.strokeStyle = g2; x.lineWidth = 3; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, -h); x.stroke(); const col = [pal.accent, pal.accent2, '#ffffff'][i]; for (let k = 0; k < 5; k++) { P.ell(x, px + Math.cos(k * 1.26) * 5, -h + Math.sin(k * 1.26) * 5, 4, 4); P.fill(x, col, P.shade(col, -0.4), 1); } P.ell(x, px, -h, 3, 3); x.fillStyle = '#ffd23c'; x.fill(); } break;
        case 'fern': for (let i = -2; i <= 2; i++) { x.save(); x.rotate(i * 0.35); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-8, -20, 0, -38); x.quadraticCurveTo(8, -20, 0, 0); P.fill(x, i % 2 ? g : g2, true, 2); x.restore(); } break;
        case 'reed': x.strokeStyle = g2; x.lineWidth = 3; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * 5, 0); x.quadraticCurveTo(i * 7, -20, i * 9, -36 - r() * 10); x.stroke(); } x.fillStyle = '#8a5a30'; P.rr(x, 6, -46, 6, 16, 3); x.fill(); break;
        case 'bamboo': for (let i = -1; i <= 1; i++) { const h = 60 + i * 12; P.rr(x, i * 12 - 4, -h, 8, h, 3); P.fill(x, P.lin(x, i * 12 - 4, 0, i * 12 + 4, 0, ['#c8f0a0', '#5aa848']), true, 2); for (let k = 1; k < 4; k++) { x.fillStyle = '#3a7a30'; x.fillRect(i * 12 - 4, -h * k / 4, 8, 2); } } break;
        case 'cactus': P.rr(x, -9, -50, 18, 50, 9); P.fill(x, P.lin(x, -9, 0, 9, 0, ['#9fe08a', '#3a9a4a']), true, 2.5); P.rr(x, 6, -36, 18, 9, 4); P.fill(x, '#5ab85a', true, 2); P.rr(x, 16, -48, 9, 20, 4); P.fill(x, '#5ab85a', true, 2); P.ell(x, 0, -52, 5, 4); x.fillStyle = '#ff6b9a'; x.fill(); break;
        case 'mushroom': x.fillStyle = '#fff2df'; P.rr(x, -6, -22, 12, 22, 4); P.fill(x, '#fff2df', true, 2); x.beginPath(); x.ellipse(0, -22, 20, 15, 0, Math.PI, 0); x.closePath(); P.fill(x, P.rad(x, -6, -32, 1, 22, [P.shade(pal.accent, 0.3), pal.accent, P.shade(pal.accent, -0.3)]), true, 2.5); x.fillStyle = '#fff'; P.ell(x, -7, -30, 4, 3); x.fill(); P.ell(x, 7, -27, 3, 2.5); x.fill(); break;
        case 'rock': case 'lava_rock': { const col = kind === 'lava_rock' ? '#4a3040' : pal.rock; P.blob(x, 0, -12, 22 + r() * 6, 14, 7, r, 0.35); P.fill(x, P.rad(x, -8, -18, 1, 26, [P.shade(col, 0.35), col, P.shade(col, -0.35)]), true, 2.5); if (kind === 'lava_rock') { x.strokeStyle = '#ff8a2a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-10, -10); x.lineTo(-2, -16); x.lineTo(8, -8); x.stroke(); } break; }
        case 'crystal': case 'ice': { const col = kind === 'ice' ? '#d8f4ff' : P.mix(pal.glow, '#8ff4ff', 0.5); [[-10, 26, -0.25], [8, 40, 0.1], [20, 22, 0.35]].forEach(([px, h, a]) => { x.save(); x.translate(px, 0); x.rotate(a); P.poly(x, [[-7, 0], [-6, -h * 0.75], [0, -h], [6, -h * 0.75], [7, 0]]); P.fill(x, P.lin(x, -7, 0, 7, 0, ['#ffffff', col, P.shade(col, -0.35)]), true, 2); x.restore(); }); break; }
        case 'lantern': x.strokeStyle = P.OUT; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -46); x.lineTo(12, -46); x.stroke(); P.rr(x, 5, -46, 14, 18, 4); P.fill(x, P.rad(x, 12, -37, 1, 12, ['#ffffff', pal.glow, '#ffb84a']), true, 2); break;
        case 'pillar': P.rr(x, -10, -56, 20, 56, 2); P.fill(x, P.lin(x, -10, 0, 10, 0, ['#ffffff', P.mix(pal.rock, '#ffffff', 0.4), P.shade(pal.rock, -0.2)]), true, 2.5); x.beginPath(); x.rect(-14, -62, 28, 8); P.fill(x, P.mix(pal.rock, '#ffffff', 0.5), true, 2); break;
        case 'gear': P.star(x, 0, -22, 8, 20, 15, 0); P.fill(x, P.lin(x, 0, -42, 0, -2, ['#ffe08a', '#b8862a']), true, 2.5); P.ell(x, 0, -22, 6, 6); P.fill(x, '#6a4a2a', true, 2); break;
        case 'coral': x.strokeStyle = pal.accent; x.lineCap = 'round'; x.lineWidth = 7; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(i * 4, 0); x.quadraticCurveTo(i * 16, -20, i * 14, -36); x.stroke(); } x.lineWidth = 2.5; x.strokeStyle = P.OUT; break;
        case 'candy': x.strokeStyle = P.OUT; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 3.5; x.stroke(); P.ell(x, 0, -48, 16, 16); P.fill(x, P.rad(x, -4, -52, 1, 18, ['#ffffff', '#ff8ad0', '#e84aa8']), true, 2.5); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(0, -48, 8, 0, 5); x.stroke(); break;
        case 'cloud_puff': x.globalAlpha = 0.9; leafy(-12, -14, 14, '#ffffff'); leafy(10, -18, 17, '#f4f8ff'); break;
        case 'book_stack': ['#ff6b6b', '#6b9aff', '#ffcc2a'].forEach((col, i) => { P.rr(x, -18 + i * 3, -12 - i * 11, 36, 10, 2); P.fill(x, col, true, 2); }); break;
        default: leafy(0, -14, 14, g);
      }
    });
  }
  // ---------- Wolken ----------
  function cloudSprite(n, tint) {
    return P.cached('cl' + n + tint, 360, 170, (x) => {
      const r = P.rand(n * 31 + 5); x.translate(180, 120);
      const puffs = []; for (let i = 0; i < 7; i++) puffs.push([(r() - 0.5) * 230, -r() * 50 - (i % 2) * 20, 38 + r() * 34]);
      x.fillStyle = P.alpha(P.shade(tint, -0.25), 0.35); puffs.forEach(([px, py, rr]) => { P.ell(x, px + 6, py + 10, rr, rr * 0.82); x.fill(); });
      puffs.forEach(([px, py, rr]) => { P.ell(x, px, py, rr, rr * 0.82); x.fillStyle = P.rad(x, px - rr * 0.3, py - rr * 0.4, 1, rr * 1.15, ['#ffffff', tint, P.shade(tint, -0.12)]); x.fill(); });
      x.fillStyle = P.alpha(P.shade(tint, -0.15), 0.6); x.fillRect(-170, 0, 340, 0); 
    });
  }
  // ---------- Szene ----------
  class Scene {
    constructor(canvas) {
      this.c = canvas; this.x = canvas.getContext('2d', { alpha: false });
      this.cam = { x: 0, y: -40, z: 0.5 }; this.camT = null; this.rect = null; this.fx = []; this.amb = []; this.t = 0; this.shake = 0; this.pop = {}; this.hitT = {};
      this.paused = false; this.onFrame = null; this.last = 0; this.dirty = true; this.focusI = -1; this.bob = 0; this.extra = [];
      this.loop = this.loop.bind(this);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.last = 0; });
      this.resize();
    }
    resize() {
      const w = Math.max(1, this.c.clientWidth || innerWidth), h = Math.max(1, this.c.clientHeight || innerHeight), d = P.dpr();
      if (this.w === w && this.h === h && this.d === d) return;
      this.w = w; this.h = h; this.d = d; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.skyImg = null; this.fit(true);
    }
    // ---- Welt laden ----
    load(w, stages, damaged, opt) {
      this.w0 = w; this.stages = stages.slice(); this.damaged = damaged.slice(); this.opt = opt || {}; this.night = w.time === 'night';
      this.seed = P.hash(w.id); this.skyImg = null; this.body = null; this.fx = []; this.pop = {}; this.hitT = {}; this.extra = [];
      const r = P.rand(this.seed);
      // Deko auf der Oberfläche (nicht auf den Bauplätzen)
      const dec = []; (w.decor || []).forEach(([kind, n]) => { for (let i = 0; i < Math.min(n, 9); i++) {
        for (let tries = 0; tries < 12; tries++) { const a = r() * Math.PI * 2, rr = 0.55 + r() * 0.42, px = Math.cos(a) * 430 * rr, py = Math.sin(a) * 150 * rr; if (SLOTS.some(([sx, sy]) => Math.hypot((px - sx) / 1.3, py - sy) < 82)) continue; dec.push({ kind, x: px, y: py, s: 0.7 + r() * 0.5, seed: (r() * 1e6) | 0 }); break; }
      } });
      dec.sort((a, b) => a.y - b.y); this.decor = dec;
      // Lebendiges
      const an = w.anim || []; this.amb = [];
      const add = (k, n) => { for (let i = 0; i < n; i++) this.amb.push({ k, x: (r() - 0.5) * 1200, y: -420 + r() * 520, p: r() * 10, v: 0.5 + r() }); };
      if (an.includes('birds')) add('bird', 3); if (an.includes('butterflies')) add('fly', 4); if (an.includes('fireflies') || an.includes('lanterns')) add('glow', 10);
      if (an.includes('sparkles')) add('spark', 10); if (an.includes('embers')) add('ember', 12); if (an.includes('snow')) add('snow', 26); if (an.includes('leaves')) add('leaf', 8);
      if (an.includes('bubbles')) add('bubble', 10); if (an.includes('balloons')) add('balloon', 2); if (an.includes('airship')) add('ship', 1); if (an.includes('rain')) add('rain', 30);
      this.aurora = an.includes('aurora'); this.waterfall = an.includes('waterfall');
      this.clouds = []; for (let i = 0; i < 7; i++) this.clouds.push({ n: i % 4, x: (r() - 0.5) * 2600, y: -560 + r() * 380 + (i > 4 ? 760 : 0), s: 0.6 + r() * 0.8, v: 6 + r() * 10, front: i > 4 });
      this.dirty = true;
    }
    setBuilding(i, st, dmg, anim) {
      const was = this.stages[i]; this.stages[i] = st; this.damaged[i] = dmg; this.dirty = true;
      if (anim) { this.pop[i] = this.t; const p = this.slotScreen(i, 0.2); this.burst(p.x, p.y + 10, { n: 26, col: '#e8d6b8', col2: '#ffffff', sp: 220, up: 160, life: 0.8, g: 380, sz: 9 }); if (st > was) this.burst(p.x, p.y - 60, { n: 22, col: '#ffe25a', col2: '#ffffff', sp: 300, up: 260, life: 1, g: 300, sz: 5, star: true }); }
    }
    hitBuilding(i) { this.hitT[i] = this.t; }
    // ---- Kamera ----
    setRect(r) { this.rect = r; this.fit(false); }
    setMode(m) { this.mode = m; this.focusI = -1; this.fit(false); }
    target() {
      const R = this.rect || { x: 0, y: 0, w: this.w, h: this.h };
      let x0 = IB.x0, x1 = IB.x1, y0 = IB.y0, y1 = IB.y1;
      if (this.mode === 'backdrop') { y1 = 170; y0 = -310; }
      if (this.mode === 'menu') { y0 = -380; y1 = 560; x0 = -620; x1 = 620; }
      if (this.mode === 'village' && R.h > R.w) { x0 = -470; x1 = 470; y0 = -300; y1 = 330; }
      let z = Math.min(R.w / (x1 - x0), R.h / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      if (this.focusI >= 0) { const [sx, sy] = SLOTS[this.focusI]; z *= 1.32; cx = cx * 0.5 + sx * 0.5; cy = cy * 0.6 + (sy - 90) * 0.4; }
      z *= this.userZ || 1;
      return { x: cx + (this.panX || 0), y: cy + (this.panY || 0), z, R };
    }
    fit(now) { const t = this.target(); if (now || !this.camT) { this.cam = { x: t.x, y: t.y, z: t.z }; } this.camT = t; this.dirty = true; }
    focus(i) { this.focusI = i; this.fit(false); }
    zoom(f) { this.userZ = Math.max(0.8, Math.min(1.8, (this.userZ || 1) / f)); this.fit(false); }
    pan(dx, dy) { const z = this.cam.z; this.panX = Math.max(-260, Math.min(260, (this.panX || 0) - dx / z)); this.panY = Math.max(-160, Math.min(160, (this.panY || 0) - dy / z)); this.fit(false); }
    resetView() { this.userZ = 1; this.panX = this.panY = 0; this.focusI = -1; this.fit(false); }
    toScreen(wx, wy) { const R = (this.camT && this.camT.R) || { x: 0, y: 0, w: this.w, h: this.h }, c = this.cam; return { x: R.x + R.w / 2 + (wx - c.x) * c.z, y: R.y + R.h / 2 + (wy - c.y + this.bob) * c.z }; }
    slotScreen(i, up) { const [sx, sy] = SLOTS[i], st = this.stages ? this.stages[i] : 1, b = this.w0 && this.w0.buildings[i]; const hgt = st ? 150 * (b ? b.tall : 1) * BSC * Math.min(1, 0.5 + st * 0.12) : 40; return this.toScreen(sx, sy - hgt * (up === undefined ? 1 : up)); }
    pick(px, py) {
      if (!this.stages) return -1;
      const order = SLOTS.map((s, i) => i).sort((a, b) => SLOTS[b][1] - SLOTS[a][1]);
      for (const i of order) { const b = this.w0.buildings[i], base = this.toScreen(SLOTS[i][0], SLOTS[i][1]), z = this.cam.z, w = 85 * BSC * b.wide * z, hgt = (this.stages[i] ? 150 * BSC * b.tall : 50) * z; if (px > base.x - w && px < base.x + w && py > base.y - hgt - 20 * z && py < base.y + 30 * z) return i; }
      return -1;
    }
    // ---- Effekte (Bildschirmkoordinaten) ----
    burst(x, y, o) { const n = Math.round(o.n * (SW.Paint.fxScale || 1)); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (o.sp || 200) * (0.3 + Math.random() * 0.7); this.fx.push({ k: o.coin ? 'coin' : o.star ? 'star' : 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - (o.up || 0) * Math.random(), g: o.g === undefined ? 400 : o.g, life: (o.life || 1) * (0.6 + Math.random() * 0.4), t: 0, sz: (o.sz || 6) * (0.6 + Math.random() * 0.8), col: Math.random() < 0.5 ? o.col : (o.col2 || o.col), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 }); } this.kick(); }
    ring(x, y, col, r) { this.fx.push({ k: 'ring', x, y, col, r: r || 80, t: 0, life: 0.6 }); this.kick(); }
    bolt(x0, y0, x1, y1) { const pts = [[x0, y0]]; for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([x0 + (x1 - x0) * t + (Math.random() - 0.5) * 50, y0 + (y1 - y0) * t]); } pts.push([x1, y1]); this.fx.push({ k: 'bolt', pts, t: 0, life: 0.35 }); this.kick(); }
    smoke(x, y, n, col) { for (let i = 0; i < n; i++) this.fx.push({ k: 'smoke', x: x + (Math.random() - 0.5) * 40, y, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 40, g: 0, t: -i * 0.12, life: 1.6, sz: 18 + Math.random() * 16, col: col || '#7a7488' }); this.kick(); }
    shield(x, y, r, col) { this.fx.push({ k: 'shield', x, y, r, col: col || '#7dffcf', t: 0, life: 1.3 }); this.kick(); }
    cloud(x0, y0, x1, y1, dur, done) { this.fx.push({ k: 'storm', x0, y0, x1, y1, t: 0, life: dur, done }); this.kick(); }
    anim(dur, fn, done) { this.fx.push({ k: 'fn', fn, done, t: 0, life: Math.max(0.01, dur) }); this.kick(); }
    sprite(o) { this.extra.push(o); this.kick(); return o; }
    unsprite(o) { this.extra = this.extra.filter(e => e !== o); }
    kick() { this.dirty = true; this.hot = this.t + 0.2; }
    // ---- Schleife ----
    start() { requestAnimationFrame(this.loop); }
    loop(now) {
      requestAnimationFrame(this.loop);
      if (this.paused || document.hidden) { this.last = 0; return; }
      const dt0 = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
      const busy = this.fx.length || this.extra.length || this.t < (this.hot || 0) || this.camMoving || Object.keys(this.pop).length || Object.keys(this.hitT).length;
      if (!busy && this.last && now - this.last < (SW.Paint.idleMs || 33)) return;   // ruhig: 30 Bilder/s
      this.last = now; this.t += dt0;
      if (this.onFrame) this.onFrame(dt0);
      this.step(dt0); this.draw();
    }
    step(dt) {
      // Kamera weich nachführen
      const c = this.cam, t = this.camT || this.target(), k = 1 - Math.pow(0.0015, dt);
      c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k; c.z += (t.z - c.z) * k; this.camMoving = Math.abs(t.z - c.z) / t.z > 0.002 || Math.abs(t.x - c.x) > 0.5 || Math.abs(t.y - c.y) > 0.5;
      this.bob = Math.sin(this.t * 0.8) * 4;
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.6);
      for (const k2 in this.pop) if (this.t - this.pop[k2] > 0.7) delete this.pop[k2];
      for (const k2 in this.hitT) if (this.t - this.hitT[k2] > 0.6) delete this.hitT[k2];
      const live = [];
      for (const f of this.fx) {
        f.t += dt; if (f.t < 0) { live.push(f); continue; }
        if (f.k === 'fn') { const u = Math.min(1, f.t / f.life); f.fn(u); if (u >= 1) { if (f.done) f.done(); continue; } live.push(f); continue; }
        if (f.k === 'storm' && f.t >= f.life) { if (f.done) f.done(); continue; }
        if (f.t >= f.life) continue;
        if (f.vx !== undefined) { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.vr) f.rot += f.vr * dt; }
        live.push(f);
      }
      this.fx = live;
      // Schadensrauch
      if (this.damaged && this.stages) for (let i = 0; i < 5; i++) if (this.damaged[i] && Math.random() < dt * 1.2) { const p = this.slotScreen(i, 0.7); this.fx.push({ k: 'smoke', x: p.x + (Math.random() - 0.5) * 30 * c.z * 2, y: p.y, vx: 6, vy: -24, g: 0, t: 0, life: 2, sz: (14 + Math.random() * 10) * c.z * 2, col: '#6d6a78' }); }
    }
    skyLayer() {
      if (this.skyImg) return this.skyImg;
      const w = this.w0, pal = w.pal, W = this.c.width, H = this.c.height;
      const [cv, x] = P.canvas(W, H);
      const time = w.time, top = time === 'night' ? P.shade(pal.sky, -0.45) : time === 'dusk' ? P.mix(pal.sky, '#4a3a8a', 0.35) : P.shade(pal.sky, -0.12);
      x.fillStyle = P.lin(x, 0, 0, 0, H, [[0, top], [0.55, pal.sky], [0.82, pal.horizon], [1, P.mix(pal.horizon, pal.fog || '#ffffff', 0.4)]]); x.fillRect(0, 0, W, H);
      // Sonne/Mond
      const sx = W * 0.78, sy = H * 0.16, sr = Math.min(W, H) * 0.08;
      x.fillStyle = P.rad(x, sx, sy, 0, sr * 4, [P.alpha(pal.sun || '#fff1a0', 0.55), P.alpha(pal.sun || '#fff1a0', 0)]); x.fillRect(0, 0, W, H);
      P.ell(x, sx, sy, sr, sr); x.fillStyle = P.rad(x, sx - sr * 0.3, sy - sr * 0.3, 1, sr, ['#ffffff', pal.sun || '#fff1a0']); x.fill();
      if (time === 'night') { x.fillStyle = P.shade(pal.sky, -0.3); P.ell(x, sx + sr * 0.4, sy - sr * 0.2, sr * 0.85, sr * 0.85); x.fill(); }
      if (time === 'night' || time === 'dusk') { const r = P.rand(this.seed + 3); for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.7) * (time === 'night' ? 1 : 0.5) + ')'; P.ell(x, r() * W, r() * H * 0.6, r() * 1.6 * this.d + 0.5, r() * 1.6 * this.d + 0.5); x.fill(); } }
      // ferne Inseln
      const r2 = P.rand(this.seed + 9); for (let i = 0; i < 4; i++) { const fx = r2() * W, fy = H * (0.25 + r2() * 0.35), fs = (20 + r2() * 30) * this.d; x.fillStyle = P.alpha(P.mix(pal.grass2, pal.horizon, 0.6), 0.7); P.ell(x, fx, fy, fs, fs * 0.28); x.fill(); x.fillStyle = P.alpha(P.mix(pal.rock2, pal.horizon, 0.6), 0.6); P.poly(x, [[fx - fs, fy], [fx, fy + fs * 1.2], [fx + fs, fy]]); x.fill(); }
      // Meer unten
      const seaY = H * 0.86, sea = w.sea, scol = { water: pal.sea || '#2e8fd1', lava: '#ff6a2a', ice: '#bfe8ff', candy: '#ff9ad6', sand: '#f2d08a', void: P.shade(pal.sky, -0.5), clouds: '#ffffff' }[sea] || '#ffffff';
      if (sea === 'clouds' || sea === 'void') { x.fillStyle = P.lin(x, 0, seaY - H * 0.1, 0, H, [P.alpha(scol, 0), P.alpha(scol, sea === 'void' ? 0.8 : 0.9)]); x.fillRect(0, seaY - H * 0.1, W, H); }
      else { x.fillStyle = P.lin(x, 0, seaY, 0, H, [P.shade(scol, 0.25), scol, P.shade(scol, -0.25)]); x.fillRect(0, seaY, W, H - seaY); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 26; i++) { const px = r2() * W, py = seaY + r2() * (H - seaY); x.fillRect(px, py, (20 + r2() * 40) * this.d, 2 * this.d); } }
      return (this.skyImg = cv);
    }
    bodyLayer() {
      if (this.body) return this.body;
      const w = this.w0, pal = w.pal, k = 1.3 * Math.min(2, this.d), W = 1200, H = 920;
      const [cv, x] = P.canvas(W * k, H * k); x.scale(k, k); x.translate(W / 2, 300);
      const r = P.rand(this.seed + 21), rx = 460, ry = 160;
      // Unterseite: Gesteinsschichten bis zur Spitze
      const tipX = (r() - 0.5) * 60, tipY = 520;
      const under = () => { x.beginPath(); x.moveTo(-rx, 10); x.bezierCurveTo(-rx * 0.95, 220, -150, 380, tipX, tipY); x.bezierCurveTo(150, 380, rx * 0.95, 220, rx, 10); x.ellipse(0, 10, rx, ry, 0, 0, Math.PI, false); x.closePath(); };
      under(); P.fill(x, P.lin(x, 0, 0, 0, tipY, [pal.rock, P.shade(pal.rock2, -0.1), P.shade(pal.rock2, -0.45)]), true, 4);
      x.save(); under(); x.clip();
      for (let i = 0; i < 6; i++) { const y = 60 + i * 70; x.strokeStyle = P.alpha(P.shade(pal.rock2, -0.4), 0.35); x.lineWidth = 5; x.beginPath(); x.moveTo(-rx, y); for (let px = -rx; px <= rx; px += 60) x.lineTo(px, y + Math.sin(px * 0.02 + i) * 12); x.stroke(); }
      x.fillStyle = P.lin(x, -rx, 0, rx, 0, ['rgba(255,255,255,.18)', 'rgba(0,0,0,0)', 'rgba(20,0,40,.3)']); x.fillRect(-rx, 0, rx * 2, tipY);
      for (let i = 0; i < 9; i++) { const px = (r() - 0.5) * rx * 1.4, py = 80 + r() * 200; P.blob(x, px, py, 26 + r() * 20, 16 + r() * 10, 6, r, 0.4); x.fillStyle = P.alpha(P.shade(pal.rock, 0.2), 0.5); x.fill(); }
      x.restore();
      // Wurzeln und Ranken
      x.strokeStyle = P.shade(pal.grass2, -0.2); x.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const px = -rx * 0.85 + i * rx * 0.21 + (r() - 0.5) * 30, len = 50 + r() * 110; x.lineWidth = 5; x.beginPath(); x.moveTo(px, 30 + Math.abs(px) * -0.02); x.quadraticCurveTo(px + 14, 60 + len * 0.5, px - 6, 60 + len); x.stroke(); P.ell(x, px - 6, 60 + len, 6, 9); x.fillStyle = pal.grass; x.fill(); }
      if (this.waterfall) { x.fillStyle = P.lin(x, 0, 20, 0, 400, ['rgba(220,245,255,.95)', 'rgba(160,220,255,.6)', 'rgba(160,220,255,0)']); x.beginPath(); x.moveTo(rx * 0.55, 60); x.lineTo(rx * 0.68, 60); x.lineTo(rx * 0.72, 420); x.lineTo(rx * 0.5, 420); x.closePath(); x.fill(); }
      // Erdrand vorn (Dicke)
      P.blob(x, 0, 24, rx + 4, ry + 6, 22, r, 0.04); P.fill(x, P.lin(x, 0, 0, 0, ry + 30, [P.shade(pal.rock, 0.1), P.shade(pal.rock2, -0.1)]), true, 4);
      // Grasfläche
      P.blob(x, 0, 0, rx, ry, 22, r, 0.04); P.fill(x, P.rad(x, -80, -60, 20, rx * 1.1, [P.shade(pal.grass, 0.25), pal.grass, P.shade(pal.grass2, -0.05)]), true, 4);
      x.save(); P.blob(x, 0, 0, rx, ry, 22, P.rand(this.seed + 21 + 0), 0.0); x.restore();
      // Grasbüschel am Rand
      x.fillStyle = P.shade(pal.grass, 0.15); for (let i = 0; i < 40; i++) { const a = r() * Math.PI, px = Math.cos(a) * rx * 0.98, py = Math.sin(a) * ry * 0.98; P.poly(x, [[px - 8, py + 6], [px - 2, py - 10], [px + 2, py + 2], [px + 6, py - 8], [px + 10, py + 6]]); x.fill(); }
      // Wege zwischen den Bauplätzen
      x.strokeStyle = P.alpha(P.mix(pal.rock, '#fff2d8', 0.5), 0.85); x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(SLOTS[3][0], SLOTS[3][1]); x.quadraticCurveTo(-60, 40, 0, 120); x.quadraticCurveTo(60, 40, SLOTS[4][0], SLOTS[4][1]); x.moveTo(0, 120); x.lineTo(0, 30); x.quadraticCurveTo(-120, 0, SLOTS[0][0], SLOTS[0][1]); x.moveTo(0, 30); x.quadraticCurveTo(120, 0, SLOTS[2][0], SLOTS[2][1]); x.moveTo(0, 30); x.lineTo(SLOTS[1][0], SLOTS[1][1]); x.stroke();
      x.strokeStyle = P.alpha('#ffffff', 0.25); x.lineWidth = 8; x.stroke();
      // Platz in der Mitte
      P.ell(x, 0, 40, 60, 22); P.fill(x, P.alpha(P.mix(pal.rock, '#fff2d8', 0.6), 0.95), P.alpha(P.shade(pal.rock, -0.3), 0.5), 3);
      // Deko
      for (const d of this.decor) { const sp = decorSprite(d.kind, pal, d.seed); x.drawImage(sp, d.x - 60 * d.s * 0.85, d.y - 128 * d.s * 0.85, 120 * d.s * 0.85, 140 * d.s * 0.85); }
      cv.k = k; cv.ox = W / 2; cv.oy = 300;
      return (this.body = cv);
    }
    draw() {
      const x = this.x, d = this.d; if (!this.w0) return;
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.skyLayer(), 0, 0);
      const sk = this.shake > 0 ? this.shake * 14 : 0; x.setTransform(d, 0, 0, d, (Math.random() - 0.5) * sk * d, (Math.random() - 0.5) * sk * d);
      const c = this.cam, z = c.z, t = this.t;
      if (this.aurora) { x.save(); x.globalAlpha = 0.35 + Math.sin(t * 0.5) * 0.1; for (let i = 0; i < 3; i++) { x.fillStyle = P.lin(x, 0, 0, this.w, 0, ['rgba(120,255,200,0)', i % 2 ? 'rgba(160,120,255,.6)' : 'rgba(120,255,200,.6)', 'rgba(120,255,200,0)']); x.beginPath(); x.moveTo(0, 60 + i * 30); for (let px = 0; px <= this.w; px += 40) x.lineTo(px, 60 + i * 30 + Math.sin(px * 0.01 + t + i) * 30); x.lineTo(this.w, 160 + i * 30); x.lineTo(0, 160 + i * 30); x.fill(); } x.restore(); }
      // hintere Wolken
      for (const cl of this.clouds) if (!cl.front) this.drawCloud(cl, 0.45);
      // Insel
      const body = this.bodyLayer(), o = this.toScreen(0, 0);
      x.save(); x.globalAlpha = 0.25; P.ell(x, o.x, o.y + 660 * z, 360 * z, 40 * z); x.fillStyle = P.rad(x, o.x, o.y + 660 * z, 1, 380 * z, ['rgba(20,10,50,.8)', 'rgba(20,10,50,0)']); x.fill(); x.restore();
      x.drawImage(body, o.x - body.ox * z, o.y - body.oy * z, body.width / body.k * z, body.height / body.k * z);
      // Bauwerke von hinten nach vorn
      const order = [0, 1, 2, 3, 4].sort((a, b) => SLOTS[a][1] - SLOTS[b][1]);
      for (const i of order) {
        const st = this.stages[i], im = B().image(this.w0, i, st, this.damaged[i], this.night), p = this.toScreen(SLOTS[i][0], SLOTS[i][1]);
        let sx = BSC * z / im.k, sy = sx, ox = 0;
        if (this.pop[i] !== undefined) { const u = Math.min(1, (t - this.pop[i]) / 0.7); const e = back(u); sx *= 0.6 + 0.4 * e + Math.sin(u * Math.PI) * 0.12; sy *= 0.6 + 0.4 * e - Math.sin(u * Math.PI) * 0.05 + (1 - u) * 0.1; }
        if (this.hitT[i] !== undefined) { const u = (t - this.hitT[i]) / 0.6; ox = Math.sin(u * 40) * (1 - u) * 10; sy *= 1 - Math.sin(u * Math.PI) * 0.12; }
        if (this.focusI === i) { x.save(); x.globalAlpha = 0.5 + Math.sin(t * 5) * 0.2; P.ell(x, p.x, p.y, 120 * z, 36 * z); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.setLineDash([10, 8]); x.lineDashOffset = -t * 30; x.stroke(); x.restore(); }
        x.drawImage(im, p.x - im.ox * im.k * sx + ox, p.y - im.oy * im.k * sy, im.width * sx, im.height * sy);
        if (st >= 5 && !this.damaged[i] && Math.random() < 0.04) { const q = this.slotScreen(i, Math.random()); this.amb.push({ k: 'twinkle', sx: q.x + (Math.random() - 0.5) * 120 * z, sy: q.y, t0: t }); }
      }
      // Zusatzfiguren (z. B. Mira, Grabstellen, Schätze)
      for (const e of this.extra) e.draw(x, this);
      // Lebendiges
      this.drawAmb(x, t, z);
      for (const cl of this.clouds) if (cl.front) this.drawCloud(cl, 1);
      this.drawFx(x);
    }
    drawCloud(cl, par) {
      const x = this.x, z = this.cam.z, img = cloudSprite(cl.n, this.night ? '#c8cfee' : '#ffffff'), span = 2600;
      let wx = ((cl.x + this.t * cl.v) % span + span) % span - span / 2;
      const p = this.toScreen(wx * (cl.front ? 1 : 0.6), cl.y), s = cl.s * z * (cl.front ? 1.4 : 0.8);
      x.save(); x.globalAlpha = cl.front ? 0.92 : 0.75; x.drawImage(img, p.x - 180 * s, p.y - 120 * s, 360 * s, 170 * s); x.restore();
      void par;
    }
    drawAmb(x, t, z) {
      const keep = [];
      for (const a of this.amb) {
        if (a.k === 'twinkle') { const u = (t - a.t0) / 0.8; if (u >= 1) continue; keep.push(a); x.save(); x.globalAlpha = Math.sin(u * Math.PI); x.fillStyle = '#fff6c0'; P.star(x, a.sx, a.sy - u * 20, 4, 9 * (0.5 + u), 2.5, t); x.fill(); x.restore(); continue; }
        keep.push(a);
        const p = this.toScreen(a.x, a.y);
        if (a.k === 'bird') { a.x += a.v * 40 * 0.016; if (a.x > 700) a.x = -700; const f = Math.sin(t * 9 + a.p) * 6 * z * 2; x.strokeStyle = P.OUT; x.lineWidth = 2.5; x.beginPath(); x.moveTo(p.x - 12 * z * 2, p.y - f); x.quadraticCurveTo(p.x - 5 * z * 2, p.y - 6 * z, p.x, p.y); x.quadraticCurveTo(p.x + 5 * z * 2, p.y - 6 * z, p.x + 12 * z * 2, p.y - f); x.stroke(); }
        else if (a.k === 'glow' || a.k === 'spark' || a.k === 'ember') { const yy = a.k === 'ember' ? ((a.y - t * 30 * a.v) % 600 + 600) % 600 - 400 : a.y + Math.sin(t * a.v + a.p) * 20; const q = this.toScreen(a.x * 0.8 + Math.sin(t * 0.7 + a.p) * 20, yy); const al = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 * a.v + a.p)); x.save(); x.globalAlpha = al; x.fillStyle = a.k === 'ember' ? '#ffb04a' : a.k === 'spark' ? '#ffffff' : '#fff27a'; if (a.k === 'spark') { P.star(x, q.x, q.y, 4, 7, 2, t); x.fill(); } else { P.ell(x, q.x, q.y, 3.5, 3.5); x.shadowColor = x.fillStyle; x.shadowBlur = 10; x.fill(); } x.restore(); }
        else if (a.k === 'fly') { const q = this.toScreen(a.x * 0.6 + Math.sin(t * 0.6 * a.v + a.p) * 120, a.y * 0.5 + Math.cos(t * 0.9 + a.p) * 40); const f = Math.abs(Math.sin(t * 14 + a.p)); x.fillStyle = a.p > 5 ? '#ff8ad0' : '#ffd23c'; P.ell(x, q.x - 5 * f, q.y, 5 * f + 1, 4); x.fill(); P.ell(x, q.x + 5 * f, q.y, 5 * f + 1, 4); x.fill(); }
        else if (a.k === 'snow' || a.k === 'rain') { const yy = ((a.y + t * (a.k === 'rain' ? 500 : 40) * a.v) % 900 + 900) % 900 - 500; const q = this.toScreen(a.x + Math.sin(t + a.p) * 20, yy); x.fillStyle = a.k === 'rain' ? 'rgba(200,230,255,.6)' : '#ffffff'; if (a.k === 'rain') x.fillRect(q.x, q.y, 1.5, 12); else { P.ell(x, q.x, q.y, 3, 3); x.fill(); } }
        else if (a.k === 'leaf') { const yy = ((a.y + t * 30 * a.v) % 700 + 700) % 700 - 400; const q = this.toScreen(a.x * 0.8 + Math.sin(t * 1.3 + a.p) * 40, yy); x.save(); x.translate(q.x, q.y); x.rotate(t * 2 + a.p); x.fillStyle = this.w0.pal.accent2; P.ell(x, 0, 0, 6, 3); x.fill(); x.restore(); }
        else if (a.k === 'bubble') { const yy = ((a.y - t * 30 * a.v) % 700 + 700) % 700 - 400; const q = this.toScreen(a.x * 0.8 + Math.sin(t + a.p) * 10, yy); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 2; P.ell(x, q.x, q.y, 6, 6); x.stroke(); }
        else if (a.k === 'balloon' || a.k === 'ship') { const q = this.toScreen(((a.x + t * 12) % 1400 + 1400) % 1400 - 700, -380 + Math.sin(t * 0.5 + a.p) * 14), s = z * 1.6; if (a.k === 'balloon') { P.ell(x, q.x, q.y, 16 * s, 20 * s); P.fill(x, P.rad(x, q.x - 5 * s, q.y - 7 * s, 1, 22 * s, ['#ffffff', this.w0.pal.accent, P.shade(this.w0.pal.accent, -0.3)]), true, 2); x.strokeStyle = P.OUT; x.lineWidth = 1.5; x.beginPath(); x.moveTo(q.x - 6 * s, q.y + 18 * s); x.lineTo(q.x - 4 * s, q.y + 30 * s); x.moveTo(q.x + 6 * s, q.y + 18 * s); x.lineTo(q.x + 4 * s, q.y + 30 * s); x.stroke(); P.rr(x, q.x - 6 * s, q.y + 29 * s, 12 * s, 8 * s, 2); P.fill(x, '#a86a3c', true, 1.5); } else SW.Scene.airship(x, q.x, q.y, s * 0.7, t); }
      }
      this.amb = keep;
    }
    drawFx(x) {
      for (const f of this.fx) {
        if (f.t < 0 || f.k === 'fn') continue; const u = f.t / f.life;
        if (f.k === 'p') { x.globalAlpha = 1 - u; x.fillStyle = f.col; P.ell(x, f.x, f.y, f.sz * (1 - u * 0.5), f.sz * (1 - u * 0.5)); x.fill(); }
        else if (f.k === 'star') { x.globalAlpha = 1 - u * u; x.fillStyle = f.col; P.star(x, f.x, f.y, 4, f.sz * 1.6, f.sz * 0.5, f.rot); x.fill(); }
        else if (f.k === 'coin') { x.globalAlpha = 1 - u * u; const sq = Math.abs(Math.cos(f.rot)); P.ell(x, f.x, f.y, f.sz * Math.max(0.2, sq), f.sz); P.fill(x, P.lin(x, f.x, f.y - f.sz, f.x, f.y + f.sz, ['#fff3a0', '#ffc51e', '#e88a10']), '#a8600c', 1.5); }
        else if (f.k === 'smoke') { x.globalAlpha = (1 - u) * 0.55; x.fillStyle = f.col; P.ell(x, f.x, f.y, f.sz * (0.6 + u), f.sz * (0.6 + u)); x.fill(); }
        else if (f.k === 'ring') { x.globalAlpha = 1 - u; x.strokeStyle = f.col; x.lineWidth = 6 * (1 - u) + 1; P.ell(x, f.x, f.y, f.r * easeOut(u), f.r * 0.35 * easeOut(u)); x.stroke(); }
        else if (f.k === 'bolt') { x.globalAlpha = 1 - u; x.lineJoin = 'round'; for (const [col, w] of [['rgba(200,160,255,.6)', 16], ['#fff59a', 6], ['#ffffff', 2.5]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); f.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); } }
        else if (f.k === 'shield') { const e = easeOut(Math.min(1, u * 2.5)); x.globalAlpha = u < 0.7 ? 0.85 : (1 - u) / 0.3 * 0.85; x.beginPath(); x.ellipse(f.x, f.y, f.r * e, f.r * 0.9 * e, 0, Math.PI, 0); x.closePath(); x.fillStyle = P.rad(x, f.x, f.y - f.r * 0.4, 2, f.r, ['rgba(255,255,255,.1)', P.alpha(f.col, 0.25), P.alpha(f.col, 0.7)]); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.stroke(); for (let k = 0; k < 6; k++) { x.strokeStyle = P.alpha('#ffffff', 0.4); x.lineWidth = 1.5; x.beginPath(); x.ellipse(f.x, f.y, f.r * e * (k / 6), f.r * 0.9 * e, 0, Math.PI, 0); x.stroke(); } }
        else if (f.k === 'storm') { const e = easeOut(Math.min(1, u * 1.4)), px = f.x0 + (f.x1 - f.x0) * e, py = f.y0 + (f.y1 - f.y0) * e, s = 0.8 + Math.sin(f.t * 10) * 0.04; x.globalAlpha = Math.min(1, (1 - u) * 4); SW.Scene.stormCloud(x, px, py, s * Math.max(0.7, this.cam.z * 1.6), f.t); }
      }
      x.globalAlpha = 1;
    }
  }
  // Sturmwolke als Figur (für Angriff und Ladebildschirm)
  Scene.stormCloud = function (x, cx, cy, s, t) {
    x.save(); x.translate(cx, cy); x.scale(s, s);
    const k = 1 + Math.sin(t * 6) * 0.03;
    x.beginPath(); x.arc(-70, 10, 50 * k, Math.PI * 0.5, Math.PI * 1.5); x.arc(-20, -30, 58 * k, Math.PI, Math.PI * 1.9); x.arc(45, -26, 50 * k, Math.PI * 1.2, Math.PI * 1.95); x.arc(80, 12, 44 * k, Math.PI * 1.5, Math.PI * 0.5); x.closePath();
    P.fill(x, P.lin(x, 0, -90, 0, 60, ['#d9c8ff', '#8a6ad8', '#4a2f98']), true, 5);
    P.shine(x, -30, -50, 50, 18, 0.6);
    x.fillStyle = '#fff'; P.ell(x, -26, 4, 15, 17); x.fill(); P.ell(x, 26, 4, 15, 17); x.fill();
    x.fillStyle = P.OUT; P.ell(x, -22, 8, 8, 10); x.fill(); P.ell(x, 22, 8, 8, 10); x.fill();
    x.strokeStyle = P.OUT; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-46, -16); x.lineTo(-12, -6); x.moveTo(46, -16); x.lineTo(12, -6); x.moveTo(-16, 34); x.quadraticCurveTo(0, 26, 16, 34); x.stroke();
    x.fillStyle = '#ffe25a'; x.beginPath(); x.moveTo(-50, 52); x.lineTo(-62, 80); x.lineTo(-52, 78); x.lineTo(-58, 100); x.lineTo(-40, 70); x.lineTo(-48, 72); x.lineTo(-40, 52); x.closePath(); x.fill(); x.strokeStyle = P.OUT; x.lineWidth = 3; x.stroke();
    x.restore();
  };
  // Luftschiff (Reise, Deko)
  Scene.airship = function (x, cx, cy, s, t) {
    x.save(); x.translate(cx, cy + Math.sin((t || 0) * 2) * 3 * s); x.scale(s, s);
    P.ell(x, 0, -40, 80, 30); P.fill(x, P.lin(x, 0, -70, 0, -10, ['#ffe08a', '#ff9a3a', '#c8501a']), true, 4);
    x.strokeStyle = 'rgba(120,40,0,.4)'; x.lineWidth = 3; for (const k of [-0.5, 0, 0.5]) { x.beginPath(); x.ellipse(0, -40, 80 * Math.abs(k) + 1, 30, 0, 0, Math.PI * 2); x.stroke(); }
    P.shine(x, -30, -56, 34, 8, 0.7);
    x.strokeStyle = P.OUT; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-40, -14); x.lineTo(-30, 12); x.moveTo(40, -14); x.lineTo(30, 12); x.stroke();
    x.beginPath(); x.moveTo(-50, 10); x.lineTo(50, 10); x.quadraticCurveTo(44, 34, 20, 36); x.lineTo(-24, 36); x.quadraticCurveTo(-46, 32, -50, 10); x.closePath(); P.fill(x, P.lin(x, 0, 10, 0, 36, ['#c88a5a', '#7a4a26']), true, 3);
    x.fillStyle = '#ffd23c'; x.fillRect(-46, 14, 92, 4);
    x.save(); x.translate(-84, -40); x.rotate((t || 0) * 12); for (let i = 0; i < 3; i++) { x.rotate(Math.PI * 2 / 3); P.rr(x, -3, 0, 6, 18, 3); P.fill(x, '#e8eef8', true, 1.5); } x.restore();
    P.poly(x, [[70, -40], [96, -62], [96, -18]]); P.fill(x, '#e8303c', true, 3);
    x.restore();
  };
  // Vorschaubild einer ganzen Insel (Atlas, Karten)
  Scene.thumb = function (w, stages, size, locked) {
    return P.cached('it' + w.id + stages.join('') + size + (locked ? 'l' : ''), size, size, (x, s) => {
      const tmp = { w0: w, seed: P.hash(w.id), d: Math.max(0.15, s / 1150 * 1.2), stages, damaged: [false, false, false, false, false], decor: [] };
      const r = P.rand(tmp.seed);
      (w.decor || []).forEach(([kind, n]) => { for (let i = 0; i < Math.min(n, 5); i++) { const a = r() * Math.PI * 2, rr = 0.6 + r() * 0.35, px = Math.cos(a) * 430 * rr, py = Math.sin(a) * 150 * rr; if (SLOTS.some(([sx, sy]) => Math.hypot((px - sx) / 1.3, py - sy) < 82)) continue; tmp.decor.push({ kind, x: px, y: py, s: 0.8, seed: i * 7 + 1 }); } });
      tmp.decor.sort((a, b) => a.y - b.y);
      const body = Scene.prototype.bodyLayer.call(tmp), z = s / 1150;
      x.save(); x.translate(s / 2, s * 0.42);
      x.drawImage(body, -body.ox * z, -body.oy * z, body.width / body.k * z, body.height / body.k * z);
      [0, 1, 2, 3, 4].sort((a, b) => SLOTS[a][1] - SLOTS[b][1]).forEach(i => { const im = B().image(w, i, stages[i], false, false), k = BSC * z / im.k; x.drawImage(im, SLOTS[i][0] * z - im.ox * im.k * k, SLOTS[i][1] * z - im.oy * im.k * k, im.width * k, im.height * k); });
      x.restore();
      if (locked) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(60,70,110,.72)'; x.fillRect(0, 0, s, s); x.globalCompositeOperation = 'source-over'; }
    });
  };
  Scene.SLOTS = SLOTS;
  SW.Scene = Scene;
})(globalThis.SW = globalThis.SW || {});
