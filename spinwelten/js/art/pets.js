/* Wolkenpiraten – Begleiter (12 Figuren), Truhen und Oberflächen-Symbole, selbst gezeichnet.
 * Begleiter: weicher Körper mit Verlauf, große Augen, je Form eigene Merkmale (Ohren, Flügel, Ring …). Atmen/Blinzeln über t. */
(function (SW) {
  'use strict';
  const P = SW.Paint, urls = {};
  function eyes(x, ex, ey, r, t, look) {
    const blink = t !== undefined && (t % 4) > 3.85 ? 0.15 : 1;
    for (const sx of [-1, 1]) {
      P.ell(x, ex * sx, ey, r, r * 1.15 * blink); P.fill(x, '#ffffff', true, r * 0.18);
      if (blink > 0.5) { P.ell(x, ex * sx + (look || 0) * r * 0.25, ey + r * 0.15, r * 0.58, r * 0.66); x.fillStyle = P.OUT; x.fill(); P.ell(x, ex * sx + r * 0.2, ey - r * 0.15, r * 0.22, r * 0.22); x.fillStyle = '#fff'; x.fill(); }
    }
  }
  function body(x, s, col, rx, ry, cy) { P.ell(x, 0, cy, rx, ry); P.fill(x, P.rad(x, 0, cy, rx * 0.1, Math.max(rx, ry) * 1.1, [P.shade(col, 0.5), col, P.shade(col, -0.35)], -rx * 0.35, cy - ry * 0.45), true, s * 0.025); }
  // def: Eintrag aus SW.COMPANIONS; Ursprung = Mitte unten
  function draw(x, def, s, t) {
    const a = def.col, b = def.col2, br = t === undefined ? 0 : Math.sin(t * 2.4) * 0.025, sh = def.shape;
    x.save(); x.scale(1 + br, 1 - br);
    P.ell(x, 0, -s * 0.02, s * 0.3, s * 0.06); x.fillStyle = 'rgba(30,10,50,.25)'; x.fill();
    const cy = -s * 0.36;
    if (sh === 'fox') {
      x.beginPath(); x.moveTo(s * 0.18, -s * 0.12); x.quadraticCurveTo(s * 0.52, -s * 0.18, s * 0.44, -s * 0.5); x.quadraticCurveTo(s * 0.34, -s * 0.3, s * 0.12, -s * 0.26); x.closePath(); P.fill(x, P.lin(x, 0, -s * 0.5, 0, -s * 0.1, [a, P.shade(a, -0.25)]), true, s * 0.025);
      P.ell(x, s * 0.42, -s * 0.47, s * 0.06, s * 0.06); x.fillStyle = '#fff'; x.fill();
      for (const sx of [-1, 1]) { P.poly(x, [[sx * s * 0.1, -s * 0.52], [sx * s * 0.26, -s * 0.78], [sx * s * 0.28, -s * 0.48]]); P.fill(x, a, true, s * 0.025); P.poly(x, [[sx * s * 0.15, -s * 0.54], [sx * s * 0.24, -s * 0.7], [sx * s * 0.25, -s * 0.52]]); x.fillStyle = '#ffd8c8'; x.fill(); }
      body(x, s, a, s * 0.27, s * 0.25, cy); P.ell(x, 0, cy + s * 0.08, s * 0.17, s * 0.14); x.fillStyle = b; x.fill();
      eyes(x, s * 0.1, cy - s * 0.05, s * 0.065, t); P.ell(x, 0, cy + s * 0.05, s * 0.035, s * 0.025); x.fillStyle = P.OUT; x.fill();
    } else if (sh === 'owl') {
      body(x, s, a, s * 0.26, s * 0.3, cy); P.ell(x, 0, cy + s * 0.1, s * 0.16, s * 0.15); x.fillStyle = b; x.fill();
      for (const sx of [-1, 1]) { P.poly(x, [[sx * s * 0.08, -s * 0.6], [sx * s * 0.22, -s * 0.76], [sx * s * 0.22, -s * 0.56]]); P.fill(x, a, true, s * 0.022); P.ell(x, sx * s * 0.25, cy + s * 0.05, s * 0.07, s * 0.16, sx * 0.2); P.fill(x, P.shade(a, -0.2), true, s * 0.02); }
      eyes(x, s * 0.1, cy - s * 0.06, s * 0.085, t); P.poly(x, [[-s * 0.03, cy + s * 0.02], [s * 0.03, cy + s * 0.02], [0, cy + s * 0.07]]); P.fill(x, '#ffb02a', true, s * 0.012);
    } else if (sh === 'bird') {
      for (const sx of [-1, 1]) { x.save(); x.rotate(t === undefined ? 0 : Math.sin(t * 6) * 0.15 * sx); P.ell(x, sx * s * 0.26, cy, s * 0.12, s * 0.07, -sx * 0.5); P.fill(x, b, true, s * 0.02); x.restore(); }
      body(x, s, a, s * 0.24, s * 0.24, cy); P.ell(x, 0, -s * 0.62, s * 0.05, s * 0.08); P.fill(x, b, true, s * 0.02);
      eyes(x, s * 0.09, cy - s * 0.05, s * 0.07, t); P.poly(x, [[-s * 0.045, cy + s * 0.03], [s * 0.045, cy + s * 0.03], [0, cy + s * 0.1]]); P.fill(x, '#ffb02a', true, s * 0.012);
    } else if (sh === 'beaver') {
      P.ell(x, s * 0.2, -s * 0.08, s * 0.16, s * 0.07, -0.3); P.fill(x, P.shade(a, -0.3), true, s * 0.02);
      body(x, s, a, s * 0.27, s * 0.27, cy); for (const sx of [-1, 1]) { P.ell(x, sx * s * 0.2, -s * 0.6, s * 0.05, s * 0.05); P.fill(x, a, true, s * 0.02); }
      P.ell(x, 0, cy + s * 0.08, s * 0.14, s * 0.1); x.fillStyle = P.shade(a, 0.35); x.fill(); eyes(x, s * 0.1, cy - s * 0.07, s * 0.065, t);
      x.beginPath(); x.rect(-s * 0.035, cy + s * 0.09, s * 0.07, s * 0.06); P.fill(x, '#fff', true, s * 0.012); P.ell(x, 0, cy + s * 0.05, s * 0.04, s * 0.03); x.fillStyle = P.OUT; x.fill();
      P.rr(x, -s * 0.2, -s * 0.73, s * 0.4, s * 0.08, s * 0.03); P.fill(x, b, true, s * 0.02); x.beginPath(); x.arc(0, -s * 0.72, s * 0.14, Math.PI, 0); P.fill(x, b, true, s * 0.02);
    } else if (sh === 'jelly') {
      for (let i = -2; i <= 2; i++) { x.strokeStyle = P.shade(a, -0.15); x.lineWidth = s * 0.035; x.lineCap = 'round'; x.beginPath(); x.moveTo(i * s * 0.08, cy + s * 0.05); x.quadraticCurveTo(i * s * 0.1 + (t ? Math.sin(t * 3 + i) * s * 0.03 : 0), cy + s * 0.2, i * s * 0.07, -s * 0.06); x.stroke(); }
      x.beginPath(); x.ellipse(0, cy + s * 0.06, s * 0.28, s * 0.3, 0, Math.PI, 0); x.closePath(); x.save(); x.globalAlpha = 0.92; P.fill(x, P.rad(x, -s * 0.08, cy - s * 0.12, 2, s * 0.32, ['#ffffff', a, P.shade(a, -0.3)]), true, s * 0.025); x.restore();
      eyes(x, s * 0.1, cy - s * 0.04, s * 0.065, t);
    } else if (sh === 'robot' || sh === 'golem') {
      const r = sh === 'robot';
      P.rr(x, -s * 0.24, cy - s * 0.04, s * 0.48, s * 0.34, s * 0.06); P.fill(x, P.lin(x, -s * 0.24, 0, s * 0.24, 0, [P.shade(a, 0.35), a, P.shade(a, -0.3)]), true, s * 0.025);
      P.rr(x, -s * 0.22, cy - s * 0.32, s * 0.44, s * 0.3, s * (r ? 0.06 : 0.1)); P.fill(x, P.lin(x, -s * 0.22, 0, s * 0.22, 0, [P.shade(a, 0.45), a, P.shade(a, -0.25)]), true, s * 0.025);
      if (r) { x.strokeStyle = P.OUT; x.lineWidth = s * 0.02; x.beginPath(); x.moveTo(0, cy - s * 0.32); x.lineTo(0, cy - s * 0.42); x.stroke(); P.gem(x, 0, cy - s * 0.44, s * 0.035, b); P.rr(x, -s * 0.16, cy - s * 0.26, s * 0.32, s * 0.17, s * 0.05); x.fillStyle = '#1a2a4a'; x.fill(); x.fillStyle = b; P.ell(x, -s * 0.07, cy - s * 0.18, s * 0.035, s * 0.035); x.fill(); P.ell(x, s * 0.07, cy - s * 0.18, s * 0.035, s * 0.035); x.fill(); }
      else { eyes(x, s * 0.09, cy - s * 0.18, s * 0.055, t); x.fillStyle = b; P.star(x, 0, cy + s * 0.12, 4, s * 0.07, s * 0.025, 0); x.fill(); P.ell(x, -s * 0.12, cy - s * 0.32, s * 0.05, s * 0.03); x.fillStyle = '#5aa848'; x.fill(); }
      for (const sx of [-1, 1]) { P.rr(x, sx * s * 0.27 - s * 0.05, cy, s * 0.1, s * 0.2, s * 0.04); P.fill(x, P.shade(a, -0.1), true, s * 0.02); }
    } else if (sh === 'crystal') {
      P.poly(x, [[-s * 0.2, cy - s * 0.1], [0, cy - s * 0.42], [s * 0.2, cy - s * 0.1], [s * 0.14, cy + s * 0.28], [-s * 0.14, cy + s * 0.28]]); P.fill(x, P.lin(x, -s * 0.2, 0, s * 0.2, 0, ['#ffffff', a, b]), true, s * 0.025);
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = s * 0.012; x.beginPath(); x.moveTo(0, cy - s * 0.42); x.lineTo(0, cy + s * 0.28); x.stroke(); eyes(x, s * 0.07, cy - s * 0.02, s * 0.05, t);
    } else if (sh === 'spark') {
      x.save(); x.shadowColor = b; x.shadowBlur = s * 0.12; P.star(x, 0, cy, 6, s * 0.32, s * 0.18, (t || 0) * 0.5); P.fill(x, P.rad(x, 0, cy, 2, s * 0.32, ['#ffffff', b, a]), true, s * 0.025); x.restore(); eyes(x, s * 0.08, cy - s * 0.02, s * 0.06, t);
    } else if (sh === 'planet') {
      body(x, s, a, s * 0.24, s * 0.24, cy); x.strokeStyle = b; x.lineWidth = s * 0.05; P.ell(x, 0, cy + s * 0.02, s * 0.38, s * 0.08, -0.25); x.stroke(); eyes(x, s * 0.08, cy - s * 0.05, s * 0.06, t);
    } else if (sh === 'sunflower') {
      x.strokeStyle = '#3a9a4a'; x.lineWidth = s * 0.05; x.beginPath(); x.moveTo(0, -s * 0.02); x.lineTo(0, cy); x.stroke();
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + (t || 0) * 0.3; P.ell(x, Math.cos(an) * s * 0.22, cy - s * 0.08 + Math.sin(an) * s * 0.22, s * 0.09, s * 0.045, an); P.fill(x, a, true, s * 0.015); }
      body(x, s, '#a8682a', s * 0.17, s * 0.17, cy - s * 0.08); eyes(x, s * 0.065, cy - s * 0.1, s * 0.05, t);
    } else {
      // Kivi: Wolkenkobold mit Ring und Flamme
      body(x, s, a, s * 0.27, s * 0.27, cy); x.strokeStyle = b; x.lineWidth = s * 0.04; P.ell(x, 0, cy + s * 0.04, s * 0.32, s * 0.08); x.stroke();
      P.poly(x, [[-s * 0.06, cy - s * 0.24], [0, cy - s * 0.46], [s * 0.06, cy - s * 0.24]]); P.fill(x, '#ff6b6b', true, s * 0.02);
      for (const sx of [-1, 1]) { P.ell(x, sx * s * 0.3, cy + s * 0.05, s * 0.1, s * 0.05, sx * 0.4); P.fill(x, '#7bd88f', true, s * 0.02); }
      eyes(x, s * 0.1, cy - s * 0.04, s * 0.075, t);
    }
    // Wangen + Mund (nicht beim Roboter)
    if (sh !== 'robot') { x.fillStyle = 'rgba(255,110,140,.45)'; P.ell(x, -s * 0.15, cy + s * 0.05, s * 0.04, s * 0.025); x.fill(); P.ell(x, s * 0.15, cy + s * 0.05, s * 0.04, s * 0.025); x.fill(); }
    x.restore();
  }
  function url(def, size) { const k = def.id + size; if (urls[k]) return urls[k]; const [c, x] = P.canvas(size); x.translate(size / 2, size * 0.96); draw(x, def, size * 1.05); return (urls[k] = c.toDataURL()); }
  // ---------- Truhen ----------
  function chest(x, type, s, open, t) {
    const d = (SW.CHESTS || {})[type] || { col: '#b07a45' }, col = d.col, wood = type === 'holz' ? '#b07a45' : type === 'silber' ? '#7a8aa8' : type === 'gold' ? '#c87a2a' : '#5a4ac8';
    const metal = type === 'gold' ? '#ffd23c' : type === 'stern' ? '#9ff4ff' : type === 'silber' ? '#e8eef8' : '#d8a25a';
    const W = s * 0.8, H = s * 0.42, by = -s * 0.04;
    P.ell(x, 0, 0, W * 0.55, s * 0.06); x.fillStyle = 'rgba(30,10,50,.3)'; x.fill();
    if (open) {
      // Innenraum mit Schatz und Licht, Deckel nach hinten geklappt
      x.save(); x.translate(0, by - H);
      x.beginPath(); x.moveTo(-W / 2 - s * 0.02, 0); x.lineTo(-W / 2 + s * 0.04, -H * 0.9); x.quadraticCurveTo(0, -H * 1.5, W / 2 - s * 0.04, -H * 0.9); x.lineTo(W / 2 + s * 0.02, 0); x.closePath();
      P.fill(x, P.lin(x, 0, -H * 1.4, 0, 0, [P.shade(wood, -0.1), P.shade(wood, -0.45)]), true, s * 0.025);
      for (const px of [-W * 0.36, W * 0.36 - s * 0.06]) { x.beginPath(); x.rect(px, -H * 1.1, s * 0.06, H * 1.05); P.fill(x, P.shade(metal, -0.15), true, s * 0.012); }
      x.restore();
      P.ell(x, 0, by - H + s * 0.01, W / 2, s * 0.07); P.fill(x, '#3a1a10', true, s * 0.02);
      x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = P.rad(x, 0, by - H, 2, s * 0.7, ['rgba(255,250,200,.95)', P.alpha(col, 0.55), 'rgba(255,255,255,0)']); x.beginPath(); x.moveTo(-W * 0.42, by - H); x.lineTo(-W * 0.95, by - H - s * 0.9); x.lineTo(W * 0.95, by - H - s * 0.9); x.lineTo(W * 0.42, by - H); x.fill(); x.restore();
      const r = P.rand(type.length * 7); for (let i = 0; i < 9; i++) { const px = (r() - 0.5) * W * 0.7, py = by - H - s * 0.01 - r() * s * 0.08; P.ell(x, px, py, s * 0.05, s * 0.03); P.fill(x, P.lin(x, 0, py - s * 0.03, 0, py + s * 0.03, ['#fff3a0', '#ffc51e', '#e88a10']), '#a8600c', s * 0.008); }
      P.gem(x, -W * 0.15, by - H - s * 0.06, s * 0.035, '#2bb6e8'); P.gem(x, W * 0.18, by - H - s * 0.07, s * 0.03, '#e8303c');
    }
    P.rr(x, -W / 2, by - H, W, H, s * 0.05); P.fill(x, P.lin(x, 0, by - H, 0, by, [P.shade(wood, 0.25), wood, P.shade(wood, -0.35)]), true, s * 0.025);
    for (const px of [-W * 0.38, W * 0.38 - s * 0.06]) { x.beginPath(); x.rect(px, by - H, s * 0.06, H); P.fill(x, P.lin(x, 0, by - H, 0, by, [P.shade(metal, 0.3), metal, P.shade(metal, -0.3)]), true, s * 0.015); }
    if (!open) {
      x.save(); x.translate(0, by - H);
      x.beginPath(); x.moveTo(-W / 2 - s * 0.02, 0); x.lineTo(-W / 2 - s * 0.02, -H * 0.35); x.quadraticCurveTo(0, -H * 1.05, W / 2 + s * 0.02, -H * 0.35); x.lineTo(W / 2 + s * 0.02, 0); x.closePath();
      P.fill(x, P.lin(x, 0, -H, 0, 0, [P.shade(wood, 0.4), wood, P.shade(wood, -0.2)]), true, s * 0.025);
      for (const px of [-W * 0.38, W * 0.38 - s * 0.06]) { x.beginPath(); x.rect(px, -H * 0.7, s * 0.06, H * 0.7); P.fill(x, metal, true, s * 0.015); }
      x.restore();
    }
    if (!open) { P.rr(x, -s * 0.07, by - H - s * 0.06, s * 0.14, s * 0.16, s * 0.03); P.fill(x, P.lin(x, 0, by - H, 0, by - H + s * 0.1, [P.shade(metal, 0.4), metal]), true, s * 0.02); P.ell(x, 0, by - H + s * 0.03, s * 0.02, s * 0.025); x.fillStyle = P.OUT; x.fill(); }
    if (type === 'stern' || type === 'gold') { x.fillStyle = '#fff'; P.star(x, -W * 0.2, by - H * 0.5, 4, s * 0.04, s * 0.012, t || 0); x.fill(); }
  }
  function chestUrl(type, size, open) { const k = 'ch' + type + size + (open ? 'o' : ''); if (urls[k]) return urls[k]; const [c, x] = P.canvas(size); x.translate(size / 2, size * 0.92); chest(x, type, size * 0.95, open); return (urls[k] = c.toDataURL()); }
  // ---------- Oberflächen-Symbole ----------
  const ICONS = {
    coin: s => SW.Symbols.url('sun', s), relic: s => SW.Symbols.url('relic', s), shield: s => SW.Symbols.url('orb', s), energy: s => SW.Symbols.url('loop', s),
    ticket: s => SW.Symbols.url('portal', s), storm: s => SW.Symbols.url('storm', s), map: s => SW.Symbols.url('compass', s), crown: s => SW.Symbols.url('wonder', s),
    chest: s => chestUrl('holz', s), chestGold: s => chestUrl('gold', s)
  };
  function icon(name, size) { const f = ICONS[name]; return f ? f(size || 64) : ''; }
  SW.Pets = { draw, url, chest, chestUrl, icon };
})(globalThis.SW = globalThis.SW || {});
