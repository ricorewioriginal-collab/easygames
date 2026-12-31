/* Groove Arena – Ansicht: lädt die 3D-Bühne (stage3d.js) nach und zeichnet die Piktogramme der nächsten Moves (2D).
 * Fällt der 3D-Teil aus (alter Fernseher, kein WebGL), tanzt eine gezeichnete Neonfigur dieselben Moves.
 * Lage der Figur = GACore.joints, also genau die Pose, die bewertet wird. */
(function () {
  'use strict';
  const PI = Math.PI, C = GACore; let S3 = null, F2 = null, lastJ = null, firstOk, first = new Promise(r => { firstOk = r; }), look = null, size = null, smooth = null, onReady = [], calls = {};
  // Farben und Standard-Welt je Tanzstil
  const LOOKS = {
    pop: { name: 'Mila', glow: '#ff3aa8', bg: ['#2a0a5a', '#ff3aa8'] },
    hiphop: { name: 'Kenzo', glow: '#ffd23a', bg: ['#101030', '#ffb020'] },
    latin: { name: 'Luz', glow: '#ff6a3a', bg: ['#3a0a1a', '#ff6a3a'] },
    kpop: { name: 'Yuna', glow: '#b06aff', bg: ['#1a0a3a', '#b06aff'] },
    disco: { name: 'Dex', glow: '#3ad8ff', bg: ['#1a0838', '#3ad8ff'] },
    kids: { name: 'Kiki', glow: '#3ae07a', bg: ['#0a2a4a', '#3ae07a'] },
    fitness: { name: 'Max', glow: '#ff3a6a', bg: ['#1a0a1a', '#ff3a6a'] },
    line: { name: 'Dolly', glow: '#ffb020', bg: ['#2a1608', '#ffb020'] },
    party: { name: 'Toni', glow: '#ffd23a', bg: ['#1a0a3a', '#ffd23a'] },
    schlager: { name: 'Sepp', glow: '#3ae07a', bg: ['#0a2a1a', '#3ae07a'] },
  };
  look = Object.assign({}, LOOKS.pop);
  const WORLD_OF = { pop: 'arena', hiphop: 'city', latin: 'beach', kpop: 'space', disco: 'disco', kids: 'aurora', fitness: 'city', line: 'beach', party: 'disco', schlager: 'arena' };
  const later = (k, a) => { calls[k] = a; if (S3) S3[k](...a); };   // Einstellungen merken, bis die Bühne geladen ist
  function init(canvas, o) {
    setLook('pop');
    return import('./stage3d.js').then(m => { S3 = m.create(canvas, o || {}); if (size) S3.resize(...size); for (const k in calls) S3[k](...calls[k]); onReady.forEach(f => f()); onReady = []; return true; }).catch(e => { flat(canvas); firstOk(); throw e; });
  }
  const when = () => S3 ? Promise.resolve() : new Promise(r => onReady.push(r));
  function resize(w, h, rect) { size = [w, h, rect]; if (S3) S3.resize(w, h, rect); }
  function setLook(style) { look = Object.assign({}, LOOKS[style] || LOOKS.pop); return look; }
  // list = Vortänzer zuerst, dahinter die Begleitung → true, sobald die Hauptfigur tanzt
  async function setCrew(list, style, world) { const d = list[0]; look = Object.assign({}, LOOKS[style] || LOOKS.pop, { glow: d.glow || '#ff3aa8', name: d.name }); if (d.bg) look.bg = d.bg; later('setGlow', [look.glow, look.bg[1] === look.glow ? '#3ad8ff' : look.bg[1]]); later('setWorld', [WORLDS[world] ? world : WORLD_OF[style] || 'arena']); await when(); const ok = await S3.setCrew(list); firstOk(); return ok; }
  // Ersatz ohne 3D: Neonfigur auf einer eigenen Zeichenfläche
  function flat(cv) { F2 = document.createElement('canvas'); F2.id = 'cv2'; F2.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; cv.parentNode.appendChild(F2); }
  function drawFlat() { const [w, h, rc] = size || [innerWidth, innerHeight], x = F2.getContext('2d'), R = rc || { x: 0, y: 0, w, h }; if (F2.width !== w || F2.height !== h) { F2.width = w; F2.height = h; } const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, look.bg[0]); g.addColorStop(1, '#07060d'); x.fillStyle = g; x.fillRect(0, 0, w, h); if (!lastJ) return; const s = Math.min(R.h / 2.5, R.w / 2), X = p => R.x + R.w / 2 + p[0] * s, Y = p => R.y + R.h * .93 - p[1] * s; x.fillStyle = look.glow + '55'; x.beginPath(); x.ellipse(X([0]), Y([0, 0]), s * .8, s * .12, 0, 0, 7); x.fill(); x.lineCap = x.lineJoin = 'round';
    for (const [lw, c] of [[s * .17, look.glow], [s * .11, '#ffffff']]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = lw; for (const sg of [['shL', 'elL', 'wrL', 'haL'], ['shR', 'elR', 'wrR', 'haR'], ['hpL', 'knL', 'anL', 'toL'], ['hpR', 'knR', 'anR', 'toR'], ['shL', 'shR'], ['hpL', 'hpR'], ['pelvis', 'neck']]) { x.beginPath(); sg.forEach((n, i) => i ? x.lineTo(X(lastJ[n]), Y(lastJ[n])) : x.moveTo(X(lastJ[n]), Y(lastJ[n]))); x.stroke(); } x.beginPath(); x.arc(X(lastJ.head), Y(lastJ.head), s * .1 + lw * .3, 0, 7); x.fill(); } }
  const WORLDS = { arena: '🏟️ Show-Arena', city: '🌃 Skyline', beach: '🌅 Sonnenstrand', space: '🪐 Weltraum', disco: '🪩 Disco', aurora: '❄️ Polarlicht', pride: '🏳️‍🌈 Regenbogen' };
  function pose(p, dt) { if (!smooth) smooth = Object.assign({}, p); const k = Math.min(1, 1 - Math.exp(-(dt || .016) * 34)); if (Math.abs((p.ry || 0) - (smooth.ry || 0)) > 300) smooth.ry = p.ry;   // nach einer ganzen Drehung nicht zurückspulen
    for (const key in p) smooth[key] = smooth[key] === undefined ? p[key] : smooth[key] + (p[key] - smooth[key]) * k; if (S3 || F2) { lastJ = C.joints(smooth); if (S3) S3.pose(lastJ, smooth, dt || .016); } }

  /* ---------- Piktogramme (2D) ---------- */
  const PC = {};
  function picto(mv, hit, col, sz) { // Strichfigur der Haltung am Treffer-Zeitpunkt
    const k = mv.n + (mv.mirror ? '~' : '') + hit + col + sz; if (PC[k]) return PC[k];
    const c = document.createElement('canvas'); c.width = c.height = sz; const x = c.getContext('2d'), J = C.joints(C.poseAt(mv, hit)), s = sz / 2.3, X = p => sz / 2 + p[0] * s, Y = p => sz * .96 - p[1] * s;
    const segs = [['shL', 'elL', 'wrL', 'haL'], ['shR', 'elR', 'wrR', 'haR'], ['hpL', 'knL', 'anL', 'toL'], ['hpR', 'knR', 'anR', 'toR'], ['pelvis', 'neck']];
    const stroke = (w, cc) => { x.strokeStyle = cc; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; for (const sg of segs) { x.beginPath(); sg.forEach((n, i) => i ? x.lineTo(X(J[n]), Y(J[n])) : x.moveTo(X(J[n]), Y(J[n]))); x.stroke(); } x.beginPath(); x.moveTo(X(J.shL), Y(J.shL)); x.lineTo(X(J.shR), Y(J.shR)); x.stroke(); x.beginPath(); x.moveTo(X(J.hpL), Y(J.hpL)); x.lineTo(X(J.hpR), Y(J.hpR)); x.stroke(); };
    stroke(sz * .11, '#ffffff'); stroke(sz * .07, col); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(X(J.head), Y(J.head), sz * .085, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(X(J.head), Y(J.head), sz * .062, 0, 7); x.fill();
    // Bewegungs-Pfeil: wohin die linke Hand der Figur (rechte Hand des Spielers) als Nächstes geht
    const nx = C.joints(C.poseAt(mv, Math.min(mv.b - .01, hit + .5))).haL, d = [X(nx) - X(J.haL), Y(nx) - Y(J.haL)], dl = Math.hypot(d[0], d[1]);
    if (dl > sz * .08) { x.strokeStyle = '#ffffff'; x.lineWidth = sz * .035; x.beginPath(); x.moveTo(X(J.haL), Y(J.haL)); x.lineTo(X(J.haL) + d[0] * .8, Y(J.haL) + d[1] * .8); x.stroke(); }
    return PC[k] = c;
  }
  window.GAView = { init, first, resize, setLook, setCrew, setDancer: (d, style, world) => setCrew([d], style, world), pose, picto, LOOKS, WORLDS, WORLD_OF, when, get real() { return !!(S3 && S3.ready); }, get stage() { return S3; }, get look() { return look; },
    beat: p => { if (S3) S3.beat(p); }, gold: () => { if (S3) S3.gold(); }, party: n => { if (S3) S3.party(n); }, energy: v => later('energy', [v]), text: x => later('text', [x]), dim: v => later('dim', [v]), zoom: v => later('zoom', [v]), sway: v => later('sway', [v]), snap: () => { if (S3) S3.snap(); }, reset: () => { if (S3) S3.reset(); },
    render: (dt, raw) => { if (S3) S3.render(dt, raw || dt); else if (F2) drawFlat(); }, quality: l => S3 ? S3.quality(l) : l };
})();
