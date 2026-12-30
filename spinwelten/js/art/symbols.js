/* Wolkenpiraten – Walzensymbole, Kartenmotive, Avatare, Begleiter-Porträts und Truhen (alles selbst gezeichnet, 2D-Canvas).
 * Symbole sind kräftige „Sticker“: Verlauf, dunkle Kontur, Glanzlicht, weicher Schatten – gut lesbar auch klein auf dem Handy. */
(function (SW) {
  'use strict';
  const P = SW.Paint, urls = {};
  const O = () => P.OUT;
  // ---------- Walzensymbole ----------
  const DRAW = {
    // Goldmünze mit Anker
    sun(x, s) {
      const c = s / 2, r = s * 0.36;
      P.ell(x, c, c + s * 0.04, r, r); P.fill(x, '#b86a12', true, s * 0.035);
      P.ell(x, c, c, r, r); P.fill(x, P.rad(x, c, c, 0, r, ['#fff3a6', '#ffd23c', '#f29a16'], c - r * 0.4, c - r * 0.4), true, s * 0.035);
      P.ell(x, c, c, r * 0.74, r * 0.74); x.strokeStyle = 'rgba(160,80,0,.55)'; x.lineWidth = s * 0.025; x.stroke();
      x.save(); x.translate(c, c); x.strokeStyle = '#b8660e'; x.lineWidth = s * 0.05; x.lineCap = 'round';
      x.beginPath(); x.moveTo(0, -r * 0.45); x.lineTo(0, r * 0.45); x.moveTo(-r * 0.25, -r * 0.22); x.lineTo(r * 0.25, -r * 0.22); x.stroke();
      x.beginPath(); x.arc(0, r * 0.05, r * 0.42, 0.35, Math.PI - 0.35); x.stroke();
      x.beginPath(); x.arc(0, -r * 0.55, r * 0.11, 0, 7); x.stroke(); x.restore();
      P.shine(x, c - r * 0.35, c - r * 0.45, r * 0.45, r * 0.2, 0.9);
    },
    // Goldsack voller Münzen
    star(x, s) {
      const c = s / 2;
      x.beginPath(); x.moveTo(c - s * 0.12, s * 0.3); x.bezierCurveTo(c - s * 0.42, s * 0.42, c - s * 0.4, s * 0.86, c, s * 0.86); x.bezierCurveTo(c + s * 0.4, s * 0.86, c + s * 0.42, s * 0.42, c + s * 0.12, s * 0.3); x.closePath();
      P.fill(x, P.rad(x, c - s * 0.08, s * 0.5, s * 0.02, s * 0.42, ['#f3c98d', '#c98a4e', '#8a5426']), true, s * 0.035);
      x.beginPath(); x.moveTo(c - s * 0.14, s * 0.31); x.quadraticCurveTo(c - s * 0.2, s * 0.16, c - s * 0.06, s * 0.12); x.lineTo(c + s * 0.06, s * 0.12); x.quadraticCurveTo(c + s * 0.2, s * 0.16, c + s * 0.14, s * 0.31); x.closePath();
      P.fill(x, P.lin(x, 0, s * 0.12, 0, s * 0.32, ['#e2ad6c', '#a86a35']), true, s * 0.03);
      P.rr(x, c - s * 0.16, s * 0.27, s * 0.32, s * 0.07, s * 0.03); P.fill(x, '#e8454f', true, s * 0.025);
      // Münzzeichen
      P.ell(x, c, s * 0.6, s * 0.13, s * 0.13); P.fill(x, P.rad(x, c, s * 0.6, 0, s * 0.13, ['#fff2a0', '#ffc51e', '#e88a10'], c - s * 0.04, s * 0.56), true, s * 0.025);
      x.fillStyle = '#b8660e'; x.font = '900 ' + Math.round(s * 0.16) + 'px Fredoka, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', c, s * 0.61);
      [[-0.22, 0.2], [0.2, 0.16], [0.28, 0.3]].forEach(([dx, dy], i) => { P.ell(x, c + dx * s, dy * s, s * 0.07, s * 0.07); P.fill(x, i === 1 ? '#ffe04a' : '#ffc51e', true, s * 0.02); });
      P.shine(x, c - s * 0.16, s * 0.48, s * 0.1, s * 0.16, 0.6);
    },
    // Hammer und Schraubenschlüssel gekreuzt
    gear(x, s) {
      const c = s / 2;
      x.save(); x.translate(c, c); x.rotate(-0.75);
      P.rr(x, -s * 0.05, -s * 0.12, s * 0.1, s * 0.5, s * 0.04); P.fill(x, P.lin(x, -s * 0.05, 0, s * 0.05, 0, ['#d68a4c', '#9a5a2a']), true, s * 0.03);
      P.rr(x, -s * 0.2, -s * 0.34, s * 0.4, s * 0.2, s * 0.05); P.fill(x, P.lin(x, 0, -s * 0.34, 0, -s * 0.14, ['#e6eef8', '#9aa8bf', '#6b7894']), true, s * 0.035);
      P.shine(x, -s * 0.08, -s * 0.3, s * 0.1, s * 0.04, 0.9); x.restore();
      x.save(); x.translate(c, c); x.rotate(0.75);
      P.rr(x, -s * 0.045, -s * 0.18, s * 0.09, s * 0.52, s * 0.04); P.fill(x, P.lin(x, -s * 0.05, 0, s * 0.05, 0, ['#ffe08a', '#e8a628']), true, s * 0.03);
      x.beginPath(); x.arc(0, -s * 0.24, s * 0.13, 0, Math.PI * 2); P.fill(x, P.lin(x, 0, -s * 0.37, 0, -s * 0.11, ['#fff0b0', '#f2b22e']), true, s * 0.03);
      P.rr(x, -s * 0.045, -s * 0.42, s * 0.09, s * 0.17, s * 0.02); x.globalCompositeOperation = 'destination-out'; x.fill(); x.globalCompositeOperation = 'source-over';
      x.restore();
    },
    // Sturmwolke mit Blitz und grimmigem Gesicht
    storm(x, s) {
      const c = s / 2;
      x.beginPath(); x.moveTo(c + s * 0.02, s * 0.5); x.lineTo(c - s * 0.12, s * 0.74); x.lineTo(c + s * 0.02, s * 0.72); x.lineTo(c - s * 0.06, s * 0.92); x.lineTo(c + s * 0.18, s * 0.64); x.lineTo(c + s * 0.05, s * 0.66); x.lineTo(c + s * 0.14, s * 0.5); x.closePath();
      P.fill(x, P.lin(x, 0, s * 0.5, 0, s * 0.92, ['#fff7a0', '#ffc928', '#ff8a1c']), true, s * 0.03);
      x.beginPath(); x.arc(c - s * 0.2, s * 0.44, s * 0.15, Math.PI * 0.5, Math.PI * 1.5); x.arc(c - s * 0.06, s * 0.3, s * 0.16, Math.PI, Math.PI * 1.85); x.arc(c + s * 0.14, s * 0.3, s * 0.14, Math.PI * 1.2, Math.PI * 1.95); x.arc(c + s * 0.24, s * 0.44, s * 0.13, Math.PI * 1.5, Math.PI * 0.5); x.closePath();
      P.fill(x, P.lin(x, 0, s * 0.14, 0, s * 0.58, ['#d9c8ff', '#9277e0', '#5b3fb0']), true, s * 0.035);
      P.shine(x, c - s * 0.1, s * 0.24, s * 0.15, s * 0.06, 0.8);
      x.fillStyle = '#fff'; P.ell(x, c - s * 0.09, s * 0.43, s * 0.05, s * 0.055); x.fill(); P.ell(x, c + s * 0.1, s * 0.43, s * 0.05, s * 0.055); x.fill();
      x.fillStyle = O(); P.ell(x, c - s * 0.08, s * 0.445, s * 0.025, s * 0.03); x.fill(); P.ell(x, c + s * 0.09, s * 0.445, s * 0.025, s * 0.03); x.fill();
      x.strokeStyle = O(); x.lineWidth = s * 0.028; x.lineCap = 'round'; x.beginPath(); x.moveTo(c - s * 0.16, s * 0.37); x.lineTo(c - s * 0.04, s * 0.4); x.moveTo(c + s * 0.17, s * 0.37); x.lineTo(c + s * 0.05, s * 0.4); x.stroke();
    },
    // Schatzkarte mit rotem X
    compass(x, s) {
      const c = s / 2;
      x.save(); x.translate(c, c); x.rotate(-0.12);
      x.beginPath(); x.moveTo(-s * 0.34, -s * 0.24); x.quadraticCurveTo(-s * 0.1, -s * 0.3, s * 0.34, -s * 0.24); x.lineTo(s * 0.34, s * 0.26); x.quadraticCurveTo(s * 0.1, s * 0.2, -s * 0.34, s * 0.26); x.closePath();
      P.fill(x, P.lin(x, -s * 0.3, -s * 0.3, s * 0.3, s * 0.3, ['#fff1cf', '#f0d29a', '#d8ab68']), true, s * 0.035);
      P.ell(x, -s * 0.34, 0, s * 0.06, s * 0.27); P.fill(x, P.lin(x, -s * 0.4, 0, -s * 0.28, 0, ['#c88d4d', '#f6dcaa']), true, s * 0.03);
      x.setLineDash([s * 0.035, s * 0.03]); x.strokeStyle = '#9a6a3a'; x.lineWidth = s * 0.022; x.beginPath(); x.moveTo(-s * 0.2, s * 0.12); x.bezierCurveTo(-s * 0.1, -s * 0.12, s * 0.02, s * 0.12, s * 0.1, -s * 0.04); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#e8303c'; x.lineWidth = s * 0.055; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * 0.1, -s * 0.14); x.lineTo(s * 0.24, 0); x.moveTo(s * 0.24, -s * 0.14); x.lineTo(s * 0.1, 0); x.stroke();
      x.restore();
      // Kompassrose unten
      const k = s * 0.13, kx = c - s * 0.2, ky = s * 0.72; P.ell(x, kx, ky, k, k); P.fill(x, P.rad(x, kx, ky, 0, k, ['#fff', '#cfe9ff', '#5aa0e0']), true, s * 0.03);
      x.fillStyle = '#e8303c'; x.beginPath(); x.moveTo(kx, ky - k * 0.8); x.lineTo(kx + k * 0.22, ky); x.lineTo(kx - k * 0.22, ky); x.closePath(); x.fill();
      x.fillStyle = '#3a4a7a'; x.beginPath(); x.moveTo(kx, ky + k * 0.8); x.lineTo(kx + k * 0.22, ky); x.lineTo(kx - k * 0.22, ky); x.closePath(); x.fill();
    },
    // Schutzschild in Blase
    orb(x, s) {
      const c = s / 2;
      P.ell(x, c, c, s * 0.4, s * 0.4); x.fillStyle = P.rad(x, c, c, s * 0.2, s * 0.4, ['rgba(140,255,230,0)', 'rgba(140,255,230,.25)', 'rgba(90,230,255,.6)']); x.fill(); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = s * 0.02; x.stroke();
      x.beginPath(); x.moveTo(c, s * 0.2); x.quadraticCurveTo(c + s * 0.2, s * 0.26, c + s * 0.24, s * 0.26); x.quadraticCurveTo(c + s * 0.25, s * 0.62, c, s * 0.8); x.quadraticCurveTo(c - s * 0.25, s * 0.62, c - s * 0.24, s * 0.26); x.quadraticCurveTo(c - s * 0.2, s * 0.26, c, s * 0.2); x.closePath();
      P.fill(x, P.lin(x, 0, s * 0.2, 0, s * 0.8, ['#7ff7ff', '#20b8e8', '#1a5cc8']), true, s * 0.035);
      x.beginPath(); x.moveTo(c, s * 0.28); x.quadraticCurveTo(c + s * 0.14, s * 0.32, c + s * 0.16, s * 0.32); x.quadraticCurveTo(c + s * 0.16, s * 0.58, c, s * 0.71); x.quadraticCurveTo(c - s * 0.16, s * 0.58, c - s * 0.16, s * 0.32); x.quadraticCurveTo(c - s * 0.14, s * 0.32, c, s * 0.28); x.closePath();
      x.strokeStyle = '#ffd23c'; x.lineWidth = s * 0.03; x.stroke();
      P.star(x, c, s * 0.48, 5, s * 0.09, s * 0.04, -Math.PI / 2); P.fill(x, '#ffe25a', true, s * 0.015);
      P.shine(x, c - s * 0.2, s * 0.24, s * 0.12, s * 0.06, 0.9);
    },
    // Energietrank
    loop(x, s) {
      const c = s / 2;
      x.beginPath(); x.moveTo(c - s * 0.07, s * 0.2); x.lineTo(c - s * 0.07, s * 0.36); x.bezierCurveTo(c - s * 0.32, s * 0.44, c - s * 0.32, s * 0.86, c, s * 0.86); x.bezierCurveTo(c + s * 0.32, s * 0.86, c + s * 0.32, s * 0.44, c + s * 0.07, s * 0.36); x.lineTo(c + s * 0.07, s * 0.2); x.closePath();
      P.fill(x, 'rgba(220,245,255,.55)', true, s * 0.035);
      x.save(); x.clip(); x.fillStyle = P.lin(x, 0, s * 0.48, 0, s * 0.86, ['#9cfff2', '#22d0e0', '#1a78d8']); x.fillRect(0, s * 0.5, s, s); x.fillStyle = 'rgba(255,255,255,.5)'; P.ell(x, c, s * 0.5, s * 0.22, s * 0.035); x.fill();
      [[-0.1, 0.7, 0.03], [0.08, 0.62, 0.02], [0.02, 0.77, 0.025]].forEach(([dx, dy, r]) => { P.ell(x, c + dx * s, dy * s, r * s, r * s); x.fill(); }); x.restore();
      x.beginPath(); x.moveTo(c + s * 0.02, s * 0.52); x.lineTo(c - s * 0.08, s * 0.68); x.lineTo(c, s * 0.67); x.lineTo(c - s * 0.04, s * 0.8); x.lineTo(c + s * 0.09, s * 0.62); x.lineTo(c + s * 0.02, s * 0.63); x.lineTo(c + s * 0.07, s * 0.52); x.closePath(); P.fill(x, '#fff36a', true, s * 0.018);
      P.rr(x, c - s * 0.1, s * 0.12, s * 0.2, s * 0.1, s * 0.03); P.fill(x, P.lin(x, 0, s * 0.12, 0, s * 0.22, ['#d89a5a', '#8a5426']), true, s * 0.03);
      P.shine(x, c - s * 0.13, s * 0.56, s * 0.05, s * 0.12, 0.8);
    },
    // Relikt-Kristall
    relic(x, s) {
      const c = s / 2, t = s * 0.16, m = s * 0.36, b = s * 0.86, w = s * 0.34;
      P.poly(x, [[c - w * 0.55, t], [c + w * 0.55, t], [c + w, m], [c, b], [c - w, m]]); P.fill(x, '#2bb6e8', true, s * 0.035);
      x.fillStyle = '#8ff4ff'; P.poly(x, [[c - w * 0.55, t], [c + w * 0.55, t], [c + w * 0.35, m], [c - w * 0.35, m]]); x.fill();
      x.fillStyle = '#d6ffff'; P.poly(x, [[c - w * 0.2, t], [c + w * 0.2, t], [c, m]]); x.fill();
      x.fillStyle = '#1a86d0'; P.poly(x, [[c + w * 0.35, m], [c + w, m], [c, b]]); x.fill();
      x.fillStyle = '#56d8f8'; P.poly(x, [[c - w * 0.35, m], [c + w * 0.35, m], [c, b]]); x.fill();
      x.strokeStyle = P.OUT; x.lineWidth = s * 0.035; x.lineJoin = 'round'; P.poly(x, [[c - w * 0.55, t], [c + w * 0.55, t], [c + w, m], [c, b], [c - w, m]]); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = s * 0.012; x.beginPath(); x.moveTo(c - w, m); x.lineTo(c + w, m); x.stroke();
      P.star(x, c + w * 0.6, t + s * 0.04, 4, s * 0.08, s * 0.02, 0); x.fillStyle = '#fff'; x.fill();
    },
    // Festticket
    portal(x, s) {
      const c = s / 2;
      x.save(); x.translate(c, c); x.rotate(-0.2);
      const W = s * 0.66, H = s * 0.42;
      x.beginPath(); x.moveTo(-W / 2, -H / 2); x.lineTo(W / 2, -H / 2); x.lineTo(W / 2, -H * 0.12); x.arc(W / 2, 0, H * 0.12, -Math.PI / 2, Math.PI / 2, true); x.lineTo(W / 2, H / 2); x.lineTo(-W / 2, H / 2); x.lineTo(-W / 2, H * 0.12); x.arc(-W / 2, 0, H * 0.12, Math.PI / 2, -Math.PI / 2, true); x.closePath();
      P.fill(x, P.lin(x, 0, -H / 2, 0, H / 2, ['#ff9ae8', '#e04ab8', '#9a2ab8']), true, s * 0.035);
      x.setLineDash([s * 0.03, s * 0.025]); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = s * 0.018; x.beginPath(); x.moveTo(W * 0.2, -H * 0.4); x.lineTo(W * 0.2, H * 0.4); x.stroke(); x.setLineDash([]);
      P.star(x, -W * 0.1, 0, 5, s * 0.13, s * 0.055, -Math.PI / 2); P.fill(x, P.lin(x, 0, -s * 0.12, 0, s * 0.12, ['#fff8b0', '#ffc928']), true, s * 0.022);
      P.shine(x, -W * 0.25, -H * 0.3, s * 0.12, s * 0.04, 0.7); x.restore();
    },
    // Wolkenkrone (Jackpot)
    wonder(x, s) {
      const c = s / 2;
      P.ell(x, c, s * 0.48, s * 0.42, s * 0.42); x.fillStyle = P.rad(x, c, s * 0.48, 0, s * 0.42, ['rgba(255,240,150,.85)', 'rgba(255,190,40,.25)', 'rgba(255,190,40,0)']); x.fill();
      x.beginPath(); x.moveTo(c - s * 0.32, s * 0.7); x.lineTo(c - s * 0.36, s * 0.3); x.lineTo(c - s * 0.16, s * 0.46); x.lineTo(c, s * 0.2); x.lineTo(c + s * 0.16, s * 0.46); x.lineTo(c + s * 0.36, s * 0.3); x.lineTo(c + s * 0.32, s * 0.7); x.closePath();
      P.fill(x, P.lin(x, 0, s * 0.2, 0, s * 0.7, ['#fff6a8', '#ffcc2a', '#e88a10']), true, s * 0.035);
      P.rr(x, c - s * 0.34, s * 0.66, s * 0.68, s * 0.14, s * 0.05); P.fill(x, P.lin(x, 0, s * 0.66, 0, s * 0.8, ['#ffe066', '#d07a0c']), true, s * 0.03);
      P.gem(x, c, s * 0.73, s * 0.045, '#e8303c'); P.gem(x, c - s * 0.2, s * 0.73, s * 0.035, '#2bb6e8'); P.gem(x, c + s * 0.2, s * 0.73, s * 0.035, '#2ec46a');
      [[c - s * 0.36, s * 0.28], [c, s * 0.18], [c + s * 0.36, s * 0.28]].forEach(([px, py]) => P.gem(x, px, py, s * 0.045, '#ff5aa8'));
      P.shine(x, c - s * 0.16, s * 0.38, s * 0.1, s * 0.05, 0.9);
    }
  };
  // Symbol frei (UI) oder als Walzenkachel (eigener Hintergrund ist im Walzenfenster, hier nur das Symbol mit Schatten)
  function symbol(id, size, tile) {
    return P.cached('sym' + id + size + (tile ? 't' : ''), size, size, (x, s) => {
      const fn = DRAW[id] || DRAW.sun;
      if (tile) { x.save(); x.shadowColor = 'rgba(60,20,80,.35)'; x.shadowBlur = s * 0.06; x.shadowOffsetY = s * 0.04; fn(x, s); x.restore(); }
      else fn(x, s);
    });
  }
  function url(id, size) { const k = id + (size || 96); return urls[k] || (urls[k] = symbol(id, size || 96, false).toDataURL()); }

  // ---------- Kartenmotive ----------
  const st = (x, s, w) => { x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = P.OUT; x.lineWidth = s * (w || 0.03); x.stroke(); };
  const MOT = {
    star: (x, s) => { P.star(x, s / 2, s / 2, 5, s * 0.36, s * 0.15, -Math.PI / 2); x.fill(); st(x, s); },
    moon: (x, s) => { x.beginPath(); x.arc(s / 2, s / 2, s * 0.32, 0.6, 5.7); x.arc(s * 0.6, s * 0.44, s * 0.25, 5.3, 1.0, true); x.closePath(); x.fill(); st(x, s); },
    sun: (x, s) => { P.star(x, s / 2, s / 2, 10, s * 0.36, s * 0.26, 0); x.fill(); st(x, s); },
    crystal: (x, s) => { P.poly(x, [[s / 2, s * 0.12], [s * 0.72, s * 0.4], [s / 2, s * 0.88], [s * 0.28, s * 0.4]]); x.fill(); st(x, s); x.beginPath(); x.moveTo(s * 0.28, s * 0.4); x.lineTo(s * 0.72, s * 0.4); x.moveTo(s / 2, s * 0.12); x.lineTo(s / 2, s * 0.88); st(x, s, 0.015); },
    gear: (x, s) => { P.star(x, s / 2, s / 2, 9, s * 0.36, s * 0.28, 0); x.fill(); st(x, s); P.ell(x, s / 2, s / 2, s * 0.1, s * 0.1); x.fillStyle = 'rgba(0,0,0,.35)'; x.fill(); },
    leaf: (x, s) => { x.beginPath(); x.moveTo(s * 0.2, s * 0.8); x.quadraticCurveTo(s * 0.15, s * 0.2, s * 0.8, s * 0.2); x.quadraticCurveTo(s * 0.8, s * 0.8, s * 0.2, s * 0.8); x.fill(); st(x, s); x.beginPath(); x.moveTo(s * 0.2, s * 0.8); x.lineTo(s * 0.65, s * 0.35); st(x, s, 0.015); },
    flower: (x, s) => { for (let i = 0; i < 6; i++) { const a = i * 1.047; P.ell(x, s / 2 + Math.cos(a) * s * 0.17, s / 2 + Math.sin(a) * s * 0.17, s * 0.13, s * 0.08, a); x.fill(); st(x, s, 0.015); } P.ell(x, s / 2, s / 2, s * 0.09, s * 0.09); x.fillStyle = '#fff1a8'; x.fill(); st(x, s, 0.015); },
    drop: (x, s) => { x.beginPath(); x.moveTo(s / 2, s * 0.14); x.bezierCurveTo(s * 0.8, s * 0.5, s * 0.78, s * 0.84, s / 2, s * 0.84); x.bezierCurveTo(s * 0.22, s * 0.84, s * 0.2, s * 0.5, s / 2, s * 0.14); x.fill(); st(x, s); },
    flame: (x, s) => { x.beginPath(); x.moveTo(s / 2, s * 0.1); x.bezierCurveTo(s * 0.9, s * 0.45, s * 0.75, s * 0.88, s / 2, s * 0.88); x.bezierCurveTo(s * 0.2, s * 0.88, s * 0.15, s * 0.5, s * 0.38, s * 0.35); x.quadraticCurveTo(s * 0.4, s * 0.55, s * 0.5, s * 0.55); x.quadraticCurveTo(s * 0.42, s * 0.3, s / 2, s * 0.1); x.fill(); st(x, s); },
    snowflake: (x, s) => { const f = x.fillStyle; for (let i = 0; i < 3; i++) { const a = i * 1.047; x.beginPath(); x.moveTo(s / 2 - Math.cos(a) * s * 0.36, s / 2 - Math.sin(a) * s * 0.36); x.lineTo(s / 2 + Math.cos(a) * s * 0.36, s / 2 + Math.sin(a) * s * 0.36); x.lineWidth = s * 0.09; x.strokeStyle = P.OUT; x.stroke(); x.lineWidth = s * 0.05; x.strokeStyle = f; x.stroke(); } },
    wave: (x, s) => { x.beginPath(); x.moveTo(s * 0.1, s * 0.7); for (let i = 0; i <= 8; i++) x.quadraticCurveTo(s * (0.1 + i * 0.1) - s * 0.05, s * (i % 2 ? 0.45 : 0.65), s * (0.1 + i * 0.1), s * 0.6); x.lineTo(s * 0.9, s * 0.85); x.lineTo(s * 0.1, s * 0.85); x.closePath(); x.fill(); st(x, s); },
    shell: (x, s) => { x.beginPath(); x.moveTo(s / 2, s * 0.82); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; x.lineTo(s / 2 + Math.cos(a) * s * 0.36, s * 0.55 + Math.sin(a) * s * 0.36); } x.closePath(); x.fill(); st(x, s); },
    key: (x, s) => { x.beginPath(); x.arc(s * 0.32, s * 0.4, s * 0.14, 0, 7); x.rect(s * 0.42, s * 0.37, s * 0.4, s * 0.07); x.rect(s * 0.7, s * 0.43, s * 0.06, s * 0.12); x.rect(s * 0.58, s * 0.43, s * 0.06, s * 0.09); x.fill(); st(x, s, 0.02); },
    book: (x, s) => { P.rr(x, s * 0.2, s * 0.25, s * 0.6, s * 0.5, s * 0.04); x.fill(); st(x, s); x.beginPath(); x.moveTo(s / 2, s * 0.25); x.lineTo(s / 2, s * 0.75); st(x, s, 0.02); },
    bell: (x, s) => { x.beginPath(); x.moveTo(s * 0.25, s * 0.7); x.quadraticCurveTo(s * 0.28, s * 0.2, s / 2, s * 0.2); x.quadraticCurveTo(s * 0.72, s * 0.2, s * 0.75, s * 0.7); x.closePath(); x.fill(); st(x, s); x.beginPath(); x.arc(s / 2, s * 0.76, s * 0.06, 0, 7); x.fill(); st(x, s, 0.02); },
    lantern: (x, s) => { P.rr(x, s * 0.33, s * 0.3, s * 0.34, s * 0.42, s * 0.05); x.fill(); st(x, s); P.ell(x, s / 2, s / 2, s * 0.1, s * 0.1); x.fillStyle = '#fff6c8'; x.fill(); },
    feather: (x, s) => { x.beginPath(); x.moveTo(s * 0.25, s * 0.85); x.quadraticCurveTo(s * 0.3, s * 0.3, s * 0.78, s * 0.15); x.quadraticCurveTo(s * 0.65, s * 0.65, s * 0.25, s * 0.85); x.fill(); st(x, s); },
    mushroom: (x, s) => { x.fillStyle = '#fff2df'; P.rr(x, s * 0.41, s * 0.48, s * 0.18, s * 0.32, s * 0.06); x.fill(); st(x, s, 0.02); x.fillStyle = '#ff6b6b'; x.beginPath(); x.arc(s / 2, s * 0.52, s * 0.3, Math.PI, 0); x.closePath(); x.fill(); st(x, s); },
    tree: (x, s) => { x.fillStyle = '#8a5a35'; x.fillRect(s * 0.45, s * 0.6, s * 0.1, s * 0.24); P.poly(x, [[s / 2, s * 0.12], [s * 0.78, s * 0.66], [s * 0.22, s * 0.66]]); x.fillStyle = '#3fb86a'; x.fill(); st(x, s); },
    fish: (x, s) => { P.ell(x, s * 0.45, s / 2, s * 0.26, s * 0.15); x.fill(); st(x, s); P.poly(x, [[s * 0.68, s / 2], [s * 0.86, s * 0.34], [s * 0.86, s * 0.66]]); x.fill(); st(x, s); },
    bird: (x, s) => { x.beginPath(); x.moveTo(s * 0.12, s * 0.5); x.quadraticCurveTo(s * 0.3, s * 0.25, s / 2, s * 0.5); x.quadraticCurveTo(s * 0.7, s * 0.25, s * 0.88, s * 0.5); x.quadraticCurveTo(s * 0.7, s * 0.4, s / 2, s * 0.62); x.quadraticCurveTo(s * 0.3, s * 0.4, s * 0.12, s * 0.5); x.fill(); st(x, s); },
    ship: (x, s) => { P.poly(x, [[s * 0.15, s * 0.62], [s * 0.85, s * 0.62], [s * 0.72, s * 0.8], [s * 0.28, s * 0.8]]); x.fill(); st(x, s); P.poly(x, [[s * 0.5, s * 0.15], [s * 0.75, s * 0.55], [s * 0.5, s * 0.55]]); x.fillStyle = '#fff'; x.fill(); st(x, s); },
    compass: (x, s) => { P.ell(x, s / 2, s / 2, s * 0.34, s * 0.34); x.fill(); st(x, s); P.star(x, s / 2, s / 2, 4, s * 0.3, s * 0.07, -Math.PI / 2); x.fillStyle = '#fff'; x.fill(); st(x, s, 0.02); },
    crown: (x, s) => { P.poly(x, [[s * 0.2, s * 0.72], [s * 0.2, s * 0.32], [s * 0.35, s * 0.5], [s / 2, s * 0.25], [s * 0.65, s * 0.5], [s * 0.8, s * 0.32], [s * 0.8, s * 0.72]]); x.fill(); st(x, s); },
    mask: (x, s) => { P.ell(x, s / 2, s / 2, s * 0.32, s * 0.22); x.fill(); st(x, s); x.fillStyle = P.OUT; P.ell(x, s * 0.38, s * 0.48, s * 0.07, s * 0.05); x.fill(); P.ell(x, s * 0.62, s * 0.48, s * 0.07, s * 0.05); x.fill(); },
    potion: (x, s) => { x.beginPath(); x.arc(s / 2, s * 0.6, s * 0.24, 0, 7); x.rect(s * 0.44, s * 0.2, s * 0.12, s * 0.2); x.fill(); st(x, s); },
    scroll: (x, s) => { P.rr(x, s * 0.25, s * 0.25, s * 0.5, s * 0.5, s * 0.03); x.fill(); st(x, s); x.fillStyle = 'rgba(0,0,0,.3)'; for (let i = 0; i < 3; i++) x.fillRect(s * 0.32, s * (0.36 + i * 0.1), s * 0.36, s * 0.03); },
    heart: (x, s) => { x.beginPath(); x.moveTo(s / 2, s * 0.8); x.bezierCurveTo(s * 0.1, s * 0.5, s * 0.25, s * 0.15, s / 2, s * 0.35); x.bezierCurveTo(s * 0.75, s * 0.15, s * 0.9, s * 0.5, s / 2, s * 0.8); x.fill(); st(x, s); },
    eye: (x, s) => { x.beginPath(); x.moveTo(s * 0.12, s / 2); x.quadraticCurveTo(s / 2, s * 0.15, s * 0.88, s / 2); x.quadraticCurveTo(s / 2, s * 0.85, s * 0.12, s / 2); x.fill(); st(x, s); P.ell(x, s / 2, s / 2, s * 0.12, s * 0.12); x.fillStyle = P.OUT; x.fill(); },
    hourglass: (x, s) => { P.poly(x, [[s * 0.28, s * 0.18], [s * 0.72, s * 0.18], [s * 0.52, s / 2], [s * 0.72, s * 0.82], [s * 0.28, s * 0.82], [s * 0.48, s / 2]]); x.fill(); st(x, s); },
    cloud: (x, s) => { x.beginPath(); x.arc(s * 0.36, s * 0.56, s * 0.15, 0, 7); x.arc(s * 0.52, s * 0.46, s * 0.18, 0, 7); x.arc(s * 0.68, s * 0.58, s * 0.13, 0, 7); x.fill(); },
    mountain: (x, s) => { P.poly(x, [[s * 0.1, s * 0.8], [s * 0.4, s * 0.25], [s * 0.55, s * 0.5], [s * 0.68, s * 0.35], [s * 0.9, s * 0.8]]); x.fill(); st(x, s); },
    dragon: (x, s) => { x.beginPath(); x.moveTo(s * 0.15, s * 0.7); x.quadraticCurveTo(s * 0.35, s * 0.3, s * 0.55, s * 0.55); x.quadraticCurveTo(s * 0.7, s * 0.2, s * 0.88, s * 0.3); x.lineTo(s * 0.75, s * 0.4); x.quadraticCurveTo(s * 0.7, s * 0.75, s * 0.15, s * 0.7); x.fill(); st(x, s); },
    wing: (x, s) => { P.poly(x, [[s * 0.2, s * 0.7], [s * 0.3, s * 0.3], [s * 0.85, s * 0.2], [s * 0.7, s * 0.35], [s * 0.78, s * 0.45], [s * 0.6, s * 0.5], [s * 0.65, s * 0.62]]); x.fill(); st(x, s); },
    ring: (x, s) => { const f = x.fillStyle; x.beginPath(); x.arc(s / 2, s * 0.56, s * 0.24, 0, 7); x.lineWidth = s * 0.12; x.strokeStyle = P.OUT; x.stroke(); x.lineWidth = s * 0.07; x.strokeStyle = f; x.stroke(); x.fillStyle = '#bff4ff'; P.star(x, s / 2, s * 0.26, 4, s * 0.12, s * 0.04, 0); x.fill(); st(x, s, 0.02); },
    tower: (x, s) => { P.rr(x, s * 0.38, s * 0.3, s * 0.24, s * 0.52, s * 0.03); x.fill(); st(x, s); P.poly(x, [[s * 0.33, s * 0.3], [s / 2, s * 0.1], [s * 0.67, s * 0.3]]); x.fillStyle = '#ff7a6b'; x.fill(); st(x, s); }
  };
  function cardArt(card, size) {
    return P.cached('card' + card.id + size, size, size, (x, s) => {
      const w = (SW.WORLDS || [])[card.w - 1], pal = w ? w.pal : { sky: '#3a6fd8', horizon: '#9fd0ff', accent: '#ff7a6b', accent2: '#f2d08a', glow: '#fff4c2' };
      const rar = (SW.RARITY || [])[card.r] || { col: '#9fb4c8' }, rng = SW.rng.seeded(card.id);
      P.rr(x, 0, 0, s, s, s * 0.1); x.save(); x.clip();
      x.fillStyle = P.lin(x, 0, 0, 0, s, [P.shade(pal.sky, 0.1), pal.horizon]); x.fillRect(0, 0, s, s);
      x.fillStyle = P.rad(x, s / 2, s * 0.5, 0, s * 0.55, ['rgba(255,255,255,.6)', 'rgba(255,255,255,0)']); x.fillRect(0, 0, s, s);
      if (card.r >= 2) { x.save(); x.translate(s / 2, s / 2); x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(s, -s * 0.12); x.lineTo(s, s * 0.12); x.fill(); } x.restore(); }
      for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.15 + rng.next() * 0.35) + ')'; P.ell(x, rng.next() * s, rng.next() * s, 1 + rng.next() * s * 0.015, 1 + rng.next() * s * 0.015); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.25)'; P.ell(x, s / 2, s * 0.84, s * 0.3, s * 0.06); x.fill();
      x.fillStyle = card.r >= 2 ? pal.glow : (rng.next() < 0.5 ? pal.accent : pal.accent2);
      x.save(); x.shadowColor = 'rgba(40,10,60,.4)'; x.shadowBlur = s * 0.05; x.shadowOffsetY = s * 0.03; x.translate(s * 0.12, s * 0.1); x.scale(0.76, 0.76); (MOT[card.motif] || MOT.star)(x, s); x.restore();
      x.restore();
      P.rr(x, s * 0.02, s * 0.02, s * 0.96, s * 0.96, s * 0.09); x.lineWidth = s * (0.035 + card.r * 0.012); x.strokeStyle = rar.col; x.stroke();
      if (card.r === 3) { x.fillStyle = '#fff6c8'; for (let i = 0; i < 5; i++) { P.star(x, s * 0.1 + rng.next() * s * 0.8, s * 0.1 + rng.next() * s * 0.8, 4, s * 0.05, s * 0.014, 0); x.fill(); } }
    });
  }
  function cardUrl(card, size) { const k = 'cu' + card.id + (size || 160); return urls[k] || (urls[k] = cardArt(card, size || 160).toDataURL('image/png')); }
  // ---------- Avatare der Computer-Kapitäne ----------
  function avatar(look, size) {
    const key = 'av' + JSON.stringify(look) + size; if (urls[key]) return urls[key];
    const [c, x] = P.canvas(size), s = size;
    P.ell(x, s / 2, s / 2, s / 2, s / 2); x.fillStyle = P.rad(x, s / 2, s * 0.35, s * 0.05, s * 0.6, [P.shade(look.col, 0.55), P.shade(look.col, -0.2), P.shade(look.col, -0.55)]); x.fill();
    x.save(); P.ell(x, s / 2, s / 2, s / 2 - 1, s / 2 - 1); x.clip();
    x.fillStyle = P.shade(look.col, -0.35); P.ell(x, s / 2, s * 1.02, s * 0.36, s * 0.24); x.fill();
    const skin = P.mix(look.col, '#ffe2c4', 0.55);
    x.fillStyle = skin; x.beginPath();
    if (look.face === 'square') P.rr(x, s * 0.26, s * 0.3, s * 0.48, s * 0.48, s * 0.12); else if (look.face === 'oval') P.ell(x, s / 2, s * 0.56, s * 0.23, s * 0.27); else P.ell(x, s / 2, s * 0.56, s * 0.26, s * 0.26);
    x.fill(); st(x, s, 0.025);
    x.fillStyle = '#ff8a9a'; x.globalAlpha = 0.5; P.ell(x, s * 0.36, s * 0.64, s * 0.05, s * 0.03); x.fill(); P.ell(x, s * 0.64, s * 0.64, s * 0.05, s * 0.03); x.fill(); x.globalAlpha = 1;
    x.fillStyle = '#fff'; P.ell(x, s * 0.41, s * 0.53, s * 0.062, s * 0.07); x.fill(); P.ell(x, s * 0.59, s * 0.53, s * 0.062, s * 0.07); x.fill();
    x.fillStyle = P.OUT; P.ell(x, s * 0.42, s * 0.545, s * 0.032, s * 0.04); x.fill(); P.ell(x, s * 0.6, s * 0.545, s * 0.032, s * 0.04); x.fill();
    x.fillStyle = '#fff'; P.ell(x, s * 0.43, s * 0.53, s * 0.012, s * 0.012); x.fill(); P.ell(x, s * 0.61, s * 0.53, s * 0.012, s * 0.012); x.fill();
    x.beginPath(); x.arc(s / 2, s * 0.64, s * 0.07, 0.2, Math.PI - 0.2); x.lineWidth = s * 0.022; x.strokeStyle = P.OUT; x.stroke();
    // Piratenhut in Hutfarbe
    const hc = { goggles: '#ff7a6b', antenna: '#7fe8ff', explorer: '#c9a46a', pilot: '#9a6a3f', chef: '#ffffff', beanie: '#3fd8e8', jester: '#ff8ae0', helmet: '#2ec4a6', crown: '#ffd23c', star: '#ffd98a', gear: '#d8b26a', leaf: '#7bd88f', shell: '#ff9e8a', book: '#c58bff', bolt: '#ffe066' }[look.hat] || '#f2d08a';
    x.beginPath(); x.moveTo(s * 0.16, s * 0.36); x.quadraticCurveTo(s / 2, s * 0.06, s * 0.84, s * 0.36); x.quadraticCurveTo(s / 2, s * 0.28, s * 0.16, s * 0.36); x.closePath();
    P.fill(x, P.lin(x, 0, s * 0.1, 0, s * 0.36, [P.shade(hc, 0.3), P.shade(hc, -0.25)]), true, s * 0.025);
    if (look.hat === 'crown' || look.hat === 'star') { P.star(x, s / 2, s * 0.22, 5, s * 0.07, s * 0.03, -Math.PI / 2); P.fill(x, '#fff6a8', true, s * 0.012); }
    else { x.fillStyle = '#fff'; P.ell(x, s / 2, s * 0.24, s * 0.05, s * 0.04); x.fill(); x.fillStyle = P.OUT; x.fillRect(s * 0.47, s * 0.27, s * 0.06, s * 0.015); }
    x.restore();
    P.ell(x, s / 2, s / 2, s / 2 - s * 0.03, s / 2 - s * 0.03); x.lineWidth = s * 0.05; x.strokeStyle = '#ffd23c'; x.stroke();
    return (urls[key] = c.toDataURL());
  }
  SW.Symbols = { symbol, url, cardArt, cardUrl, avatar, MOTIFS: Object.keys(MOT), DRAW };
})(globalThis.SW = globalThis.SW || {});
