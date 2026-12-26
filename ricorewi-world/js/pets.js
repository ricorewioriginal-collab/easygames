/* RicoReWi World – Tiere aus Grundformen mit eigener Bewegung: Haustiere der Spieler (Hund, Katze, Hase, Papagei, Pinguin,
 * Babydrache, Fuchs) und Tiere der Märchen- und Buchfiguren im RadioFloh!-Club (Esel, Hahn, Gans, Biene, Wolf, Grinsekatze).
 * Jedes Tier verhält sich wie eine EasyFiguren-Figur (root, play, update, speed, dispose, curName) – Bewohner-Logik und Abgleich
 * funktionieren unverändert. Animationen: idle, walk, jog, sit, beg (Männchen), roll, dance, eat, sleep, fly (Vögel/Biene/Drache). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE;
  const mats = new Map(), geo = {};
  const mat = (c, rough, opt) => { const k = c + '|' + (rough || 0.7) + (opt ? JSON.stringify(opt) : ''); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: rough || 0.7 }, opt || {}))); return mats.get(k); };
  function G() { if (geo.s) return geo; geo.s = new T.SphereGeometry(1, 14, 10); geo.c = new T.CylinderGeometry(1, 1, 1, 12); geo.k = new T.ConeGeometry(1, 1, 12); geo.b = new T.BoxGeometry(1, 1, 1); return geo; }
  function part(p, g, c, x, y, z, sx, sy, sz, rx, ry, rz, m) { const o = new T.Mesh(G()[g], m || mat(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; p.add(o); return o; }
  const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; };

  // Haustier-Arten (Kauf in der Mall) und Fellfarben
  const KINDS = {
    dog: { name: 'Hund', icon: '🐶', price: 150, cols: [['#c8894a', '#f1dfc2'], ['#5a3a26', '#c99a6e'], ['#e9dcc3', '#fbf6ec'], ['#2a2624', '#f2efe8'], ['#d9893e', '#f6e2c4']] },
    cat: { name: 'Katze', icon: '🐱', price: 150, cols: [['#8a8a8e', '#d9d6d0'], ['#d9893e', '#f6e2c4'], ['#2a2624', '#f2efe8'], ['#f3f0ea', '#e6c9b0'], ['#6b5a4a', '#e8dccb']] },
    bunny: { name: 'Hase', icon: '🐰', price: 120, cols: [['#f3f0ea', '#ffc2d1'], ['#a07a5a', '#f1e4d2'], ['#8a8a8e', '#f2efe8'], ['#2a2624', '#f2efe8']] },
    fox: { name: 'Fuchs', icon: '🦊', price: 200, cols: [['#e0702a', '#fbf2e6'], ['#c8c8d0', '#ffffff'], ['#7a3a1a', '#f6e2c4']] },
    parrot: { name: 'Papagei', icon: '🦜', price: 180, cols: [['#2fbf4a', '#ffd23a'], ['#e0302a', '#2a6fd8'], ['#2a8fd8', '#ffd23a'], ['#ffffff', '#ffd23a']] },
    penguin: { name: 'Pinguin', icon: '🐧', price: 220, cols: [['#1d1f26', '#ffffff'], ['#3a4a6a', '#ffffff']] },
    dragon: { name: 'Babydrache', icon: '🐲', price: 400, cols: [['#a46cff', '#ffd45a'], ['#2fd3a0', '#ffe9b0'], ['#ff3d8b', '#ffd45a'], ['#22d3ee', '#ffffff']] }
  };

  // ---------------------------------------------------------------- Vierbeiner (Hund, Katze, Hase, Fuchs, Drache, Esel, Wolf, Grinsekatze)
  function quad(o) {
    const g = new T.Group(), rig = grp(g), c = o.c, m = o.m, k = o.k || 1;
    const bodyY = o.legLen * k + o.bodyH * 0.45 * k;
    const body = grp(rig, 0, bodyY, 0);
    part(body, 's', c, 0, 0, 0, o.bodyW * k, o.bodyH * 0.5 * k, o.bodyL * 0.5 * k);
    part(body, 's', m, 0, -o.bodyH * 0.22 * k, o.bodyL * 0.12 * k, o.bodyW * 0.7 * k, o.bodyH * 0.28 * k, o.bodyL * 0.32 * k);
    if (o.stripes) for (let i = -2; i <= 2; i++) part(body, 's', o.stripes, 0, o.bodyH * 0.12 * k, i * o.bodyL * 0.15 * k, o.bodyW * 1.02 * k, o.bodyH * 0.42 * k, 0.025 * k);
    const head = grp(body, 0, o.bodyH * 0.45 * k, o.bodyL * 0.48 * k);
    part(head, 's', c, 0, 0, 0, o.head * k, o.head * 0.92 * k, o.head * k);
    if (o.snout) { part(head, 's', m, 0, -o.head * 0.3 * k, o.head * 0.75 * k, o.head * 0.55 * k, o.head * 0.42 * k, o.snout * k); part(head, 's', '#1d1a18', 0, -o.head * 0.12 * k, o.head * 0.75 * k + o.snout * k * 0.95, o.head * 0.15 * k, o.head * 0.12 * k, o.head * 0.1 * k); }
    else part(head, 's', '#e07a86', 0, -o.head * 0.15 * k, o.head * 0.98 * k, o.head * 0.12 * k, o.head * 0.09 * k, o.head * 0.08 * k);
    for (const sx of [-1, 1]) {
      part(head, 's', o.eye || '#1d1a18', sx * o.head * 0.42 * k, o.head * 0.2 * k, o.head * 0.82 * k, o.head * 0.17 * k, o.head * 0.19 * k, o.head * 0.1 * k);
      part(head, 's', '#ffffff', sx * o.head * 0.36 * k, o.head * 0.28 * k, o.head * 0.9 * k, o.head * 0.05 * k, o.head * 0.05 * k, o.head * 0.03 * k);
      const ear = grp(head, sx * o.head * 0.5 * k, o.head * 0.65 * k, -o.head * 0.05 * k);
      if (o.ears === 'flop') part(ear, 's', o.earC || c, sx * o.head * 0.25 * k, -o.head * 0.45 * k, 0, o.head * 0.2 * k, o.head * 0.55 * k, o.head * 0.35 * k, 0, 0, sx * 0.35);
      else if (o.ears === 'long') { part(ear, 's', c, 0, o.head * 0.9 * k, 0, o.head * 0.22 * k, o.head * 0.95 * k, o.head * 0.14 * k, 0, 0, sx * -0.12); part(ear, 's', '#ffc2d1', 0, o.head * 0.9 * k, o.head * 0.08 * k, o.head * 0.12 * k, o.head * 0.75 * k, o.head * 0.07 * k, 0, 0, sx * -0.12); }
      else if (o.ears === 'donkey') part(ear, 's', c, sx * o.head * 0.15 * k, o.head * 0.8 * k, 0, o.head * 0.2 * k, o.head * 0.75 * k, o.head * 0.12 * k, 0, 0, sx * -0.45);
      else if (o.ears === 'horn') part(ear, 'k', m, 0, o.head * 0.35 * k, -o.head * 0.1 * k, o.head * 0.12 * k, o.head * 0.6 * k, o.head * 0.12 * k, -0.6, 0, sx * -0.2);
      else part(ear, 'k', o.earC || c, 0, o.head * 0.3 * k, 0, o.head * 0.28 * k, o.head * 0.6 * k, o.head * 0.14 * k, 0, 0, sx * -0.18);
    }
    if (o.grin) part(head, 's', '#ffffff', 0, -o.head * 0.4 * k, o.head * 0.78 * k, o.head * 0.7 * k, o.head * 0.14 * k, o.head * 0.2 * k);
    if (o.mane) for (let i = 0; i < 5; i++) part(body, 's', o.mane, 0, o.bodyH * (0.5 + i * 0.02) * k, o.bodyL * (0.42 - i * 0.12) * k, 0.05 * k, 0.09 * k, 0.08 * k);
    const legs = [];
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const L = grp(rig, x * o.bodyW * 0.6 * k, o.legLen * k + 0.02 * k, z * o.bodyL * 0.3 * k);
      part(L, 'c', c, 0, -o.legLen * 0.5 * k, 0, o.leg * k, o.legLen * k, o.leg * k);
      part(L, 's', o.paw || m, 0, -o.legLen * k, o.leg * 0.4 * k, o.leg * 1.2 * k, o.leg * 0.6 * k, o.leg * 1.5 * k);
      legs.push(L);
    }
    const tail = grp(body, 0, o.bodyH * 0.15 * k, -o.bodyL * 0.48 * k);
    if (o.tail === 'pom') part(tail, 's', o.m2 || '#ffffff', 0, 0.02 * k, -0.03 * k, o.head * 0.35 * k, o.head * 0.35 * k, o.head * 0.35 * k);
    else if (o.tail === 'fluffy') { part(tail, 's', c, 0, 0.05 * k, -o.tailL * 0.45 * k, o.leg * 1.8 * k, o.leg * 1.8 * k, o.tailL * 0.55 * k, -0.6, 0, 0); part(tail, 's', m, 0, 0.12 * k, -o.tailL * 0.95 * k, o.leg * 1.3 * k, o.leg * 1.3 * k, o.leg * 1.6 * k); }
    else part(tail, 'c', o.tailC || c, 0, o.tailL * 0.35 * k, -o.tailL * 0.3 * k, o.leg * 0.55 * k, o.tailL * k, o.leg * 0.55 * k, -0.8, 0, 0);
    const wings = [];
    if (o.wings) for (const sx of [-1, 1]) { const w = grp(body, sx * o.bodyW * 0.6 * k, o.bodyH * 0.35 * k, 0); part(w, 's', o.wings, sx * 0.16 * k, 0.05 * k, 0, 0.2 * k, 0.03 * k, 0.13 * k, 0, 0, sx * 0.3); wings.push(w); }
    if (o.collar) part(head, 'c', o.collar, 0, -o.head * 0.75 * k, -o.head * 0.25 * k, o.head * 0.7 * k, 0.035 * k, o.head * 0.7 * k, 0.4, 0, 0);
    return animate(g, { rig, body, head, legs, tail, wings, bodyY, k, fly: !!o.wings, hop: o.hop });
  }

  // ---------------------------------------------------------------- Vögel (Papagei, Pinguin, Hahn, Gans) und Biene
  function bird(o) {
    const g = new T.Group(), rig = grp(g), k = o.k || 1, body = grp(rig, 0, o.legLen * k + o.r * k, 0);
    part(body, 's', o.c, 0, 0, 0, o.r * 0.85 * k, o.r * (o.upright ? 1.25 : 1) * k, o.r * (o.upright ? 0.85 : 1.15) * k, o.upright ? 0 : 0.25);
    part(body, 's', o.belly, 0, -o.r * 0.1 * k, o.r * 0.35 * k, o.r * 0.6 * k, o.r * (o.upright ? 1.05 : 0.8) * k, o.r * 0.6 * k);
    const head = grp(body, 0, o.r * (o.upright ? 1.15 : 0.95) * k, o.r * (o.upright ? 0.15 : 0.55) * k);
    if (o.neck) { part(body, 'c', o.c, 0, o.r * 0.8 * k, o.r * 0.45 * k, o.r * 0.25 * k, o.r * 1.2 * k, o.r * 0.25 * k, 0.3, 0, 0); head.position.y += o.r * 0.7 * k; head.position.z += o.r * 0.3 * k; }
    part(head, 's', o.headC || o.c, 0, 0, 0, o.r * 0.55 * k, o.r * 0.55 * k, o.r * 0.55 * k);
    part(head, 'k', o.beak, 0, -o.r * 0.08 * k, o.r * 0.6 * k, o.r * 0.18 * k, o.r * (o.beakL || 0.4) * k, o.r * 0.18 * k, Math.PI / 2, 0, 0);
    for (const sx of [-1, 1]) { part(head, 's', '#ffffff', sx * o.r * 0.25 * k, o.r * 0.12 * k, o.r * 0.35 * k, o.r * 0.13 * k, o.r * 0.13 * k, o.r * 0.08 * k); part(head, 's', '#111111', sx * o.r * 0.27 * k, o.r * 0.12 * k, o.r * 0.42 * k, o.r * 0.07 * k, o.r * 0.07 * k, o.r * 0.04 * k); }
    if (o.comb) for (let i = 0; i < 3; i++) part(head, 's', o.comb, 0, o.r * (0.5 + (i === 1 ? 0.08 : 0)) * k, o.r * (0.15 - i * 0.18) * k, o.r * 0.08 * k, o.r * 0.18 * k, o.r * 0.12 * k);
    const wings = [];
    for (const sx of [-1, 1]) { const w = grp(body, sx * o.r * 0.8 * k, o.r * 0.25 * k, 0); part(w, 's', o.wing || o.c, 0, -o.r * 0.25 * k, -o.r * 0.1 * k, o.r * 0.16 * k, o.r * 0.7 * k, o.r * 0.55 * k, 0, 0, sx * 0.15); wings.push(w); }
    const tail = grp(body, 0, -o.r * 0.2 * k, -o.r * 0.9 * k);
    if (o.tailC) for (let i = -1; i <= 1; i++) part(tail, 's', o.tailC, i * o.r * 0.12 * k, o.r * 0.25 * k, -o.r * 0.3 * k, o.r * 0.1 * k, o.r * 0.55 * k, o.r * 0.12 * k, -0.9, 0, i * 0.3);
    const legs = [];
    for (const sx of [-1, 1]) { const L = grp(rig, sx * o.r * 0.35 * k, o.legLen * k, 0); part(L, 'c', o.feet, 0, -o.legLen * 0.5 * k, 0, 0.02 * k, o.legLen * k, 0.02 * k); part(L, 's', o.feet, 0, -o.legLen * k, o.r * 0.15 * k, o.r * 0.18 * k, 0.03 * k, o.r * 0.28 * k); legs.push(L); }
    return animate(g, { rig, body, head, legs, tail, wings, bodyY: body.position.y, k, bird: true, fly: o.fly, waddle: o.upright });
  }
  function bee(k) {
    k = k || 1; const g = new T.Group(), rig = grp(g), body = grp(rig, 0, 0.9 * k, 0);
    for (let i = 0; i < 5; i++) part(body, 's', i % 2 ? '#1d1a18' : '#ffd23a', 0, 0, -0.06 * k * i + 0.06 * k, 0.15 * k * (1 - i * 0.06), 0.15 * k * (1 - i * 0.06), 0.06 * k);
    const head = grp(body, 0, 0.03 * k, 0.15 * k); part(head, 's', '#ffd23a', 0, 0, 0, 0.12 * k, 0.12 * k, 0.12 * k);
    for (const sx of [-1, 1]) { part(head, 's', '#111111', sx * 0.05 * k, 0.03 * k, 0.09 * k, 0.03 * k, 0.04 * k, 0.02 * k); part(head, 'c', '#1d1a18', sx * 0.05 * k, 0.15 * k, 0.02 * k, 0.006 * k, 0.14 * k, 0.006 * k, 0, 0, sx * -0.3); part(head, 's', '#1d1a18', sx * 0.075 * k, 0.22 * k, 0.02 * k, 0.02 * k, 0.02 * k, 0.02 * k); }
    part(head, 's', '#c2410c', 0, -0.05 * k, 0.1 * k, 0.05 * k, 0.025 * k, 0.03 * k);
    const wings = []; for (const sx of [-1, 1]) { const w = grp(body, sx * 0.08 * k, 0.12 * k, 0); part(w, 's', '#e8f4ff', sx * 0.12 * k, 0.05 * k, 0, 0.14 * k, 0.01 * k, 0.08 * k, 0, 0, 0, mat('#e8f4ff', 0.2, { transparent: true, opacity: 0.6 })); wings.push(w); }
    return animate(g, { rig, body, head, legs: [], tail: grp(body), wings, bodyY: 0.9 * k, k, fly: true, hover: true });
  }

  // ---------------------------------------------------------------- Bewegung
  function animate(g, P) {
    let t = Math.random() * 10, sp = 1, roll = 0;
    const fig = { root: g, curName: 'idle', extra: [], parts: P,
      play(n) { if (n !== fig.curName) { fig.curName = n; if (n === 'roll') roll = 0; } }, speed(s) { sp = s; },
      update(dt) {
        t += dt; const n = fig.curName, run = { walk: 1, jog: 1.6, sprint: 2.2, swim: 0.8 }[n] || 0, ph = t * (6 + run * 3) * Math.min(1.4, sp || 1);
        const { rig, body, head, legs, tail, wings, bodyY, k } = P;
        rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); body.rotation.set(0, 0, 0); body.position.y = bodyY; head.rotation.set(0, 0, 0);
        legs.forEach((l, i) => { l.rotation.x = run ? Math.sin(ph + (i % 2 === (i < 2 ? 0 : 1) ? 0 : Math.PI)) * 0.7 : 0; l.visible = true; });
        tail.rotation.y = Math.sin(t * (n === 'idle' || n === 'beg' ? 9 : 5)) * (P.bird ? 0.15 : 0.5);
        if (P.hover || (P.fly && run)) { body.position.y = bodyY + (P.hover ? 0 : 0.35 * k) + Math.sin(t * 3) * 0.05 * k; wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * (P.hover ? 40 : 14)) * 0.7; }); legs.forEach(l => { l.rotation.x = 0.6; }); }
        else wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (n === 'dance' || n === 'beg' ? Math.sin(t * 12) * 0.6 : 0.05); });
        if (run && !P.hover && !(P.fly && run)) { body.position.y = bodyY + Math.abs(Math.sin(ph)) * (P.hop ? 0.14 : 0.04) * k; if (P.waddle) rig.rotation.z = Math.sin(ph) * 0.15; }
        if (n === 'idle') { head.rotation.y = Math.sin(t * 0.7) * 0.35; head.rotation.x = Math.sin(t * 1.3) * 0.08; body.position.y = bodyY + Math.sin(t * 2.4) * 0.006 * k; }
        else if (n === 'sit') { body.rotation.x = P.bird ? 0 : -0.55; body.position.y = bodyY * (P.bird ? 0.9 : 0.75); legs.forEach((l, i) => { if (i >= 2 && !P.bird) l.rotation.x = -1.2; }); }
        else if (n === 'beg' || n === 'yes') { body.rotation.x = P.bird ? 0 : -1.0; body.position.y = bodyY * 1.25; head.rotation.x = 0.6; legs.forEach((l, i) => { if (i < 2 && !P.bird) l.rotation.x = -1.4 + Math.sin(t * 8) * 0.3; }); }
        else if (n === 'roll') { roll += dt * 6; rig.rotation.z = roll; rig.position.y = 0.12 * k; if (roll > Math.PI * 2) fig.play('idle'); }
        else if (n === 'dance') { body.position.y = bodyY + Math.abs(Math.sin(t * 7)) * 0.1 * k; rig.rotation.y = Math.sin(t * 3.5) * 0.8; head.rotation.z = Math.sin(t * 7) * 0.3; legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 7 + i) * 0.5; }); }
        else if (n === 'eat') { head.rotation.x = 0.7 + Math.sin(t * 9) * 0.12; body.rotation.x = 0.15; }
        else if (n === 'sleep') { body.position.y = bodyY * 0.45; legs.forEach(l => { l.rotation.x = P.bird ? 0 : 1.5; }); head.rotation.x = 0.35; body.scale.y = 1 + Math.sin(t * 1.6) * 0.03; tail.rotation.y = 0.9; }
        if (n !== 'sleep') body.scale.y = 1;
      },
      dispose() { if (g.parent) g.parent.remove(g); }
    };
    fig.update(0);
    return fig;
  }

  /** Haustier bauen: Art, Fellfarbe (Index), Größe */
  function make(kind, ci, scale) {
    { const f = RW.Tiere && RW.Tiere.pet(kind, ci, scale); if (f) return f; }   // Hund und Katze: echte Körper mit Fell (js/tiere.js)
    const K = KINDS[kind] || KINDS.dog, col = K.cols[(ci | 0) % K.cols.length], c = col[0], m = col[1], s = scale || 1;
    if (kind === 'cat') return quad({ c, m, k: 0.7 * s, bodyL: 0.42, bodyH: 0.22, bodyW: 0.12, head: 0.11, legLen: 0.16, leg: 0.025, tail: 'thin', tailL: 0.3, ears: 'point', eye: '#6aa83a' });
    if (kind === 'bunny') return quad({ c, m, k: 0.62 * s, bodyL: 0.36, bodyH: 0.28, bodyW: 0.14, head: 0.12, legLen: 0.08, leg: 0.035, tail: 'pom', m2: '#ffffff', ears: 'long', hop: true });
    if (kind === 'fox') return quad({ c, m, k: 0.75 * s, bodyL: 0.48, bodyH: 0.22, bodyW: 0.12, head: 0.12, snout: 0.12, legLen: 0.2, leg: 0.025, paw: '#2a1a12', tail: 'fluffy', tailL: 0.4, ears: 'point' });
    if (kind === 'dragon') return quad({ c, m, k: 0.85 * s, bodyL: 0.42, bodyH: 0.3, bodyW: 0.16, head: 0.14, snout: 0.08, legLen: 0.14, leg: 0.04, tail: 'thin', tailL: 0.4, tailC: m, ears: 'horn', wings: m, mane: m });
    if (kind === 'parrot') return bird({ c, belly: m, wing: c, beak: '#2a2624', feet: '#5a5a5a', r: 0.11 * s, legLen: 0.06 * s, tailC: m, upright: true, fly: true, beakL: 0.3 });
    if (kind === 'penguin') return bird({ c, belly: m, wing: c, beak: '#ffa52a', feet: '#ffa52a', r: 0.16 * s, legLen: 0.03 * s, upright: true, beakL: 0.35 });
    return quad({ c, m, k: 0.85 * s, bodyL: 0.55, bodyH: 0.26, bodyW: 0.15, head: 0.15, snout: 0.13, legLen: 0.24, leg: 0.04, tail: 'thin', tailL: 0.25, ears: 'flop', earC: m === '#fbf6ec' ? c : undefined, collar: '#e0503a' });
  }
  /** Tiere der Buchfiguren (RadioFloh!-Club) */
  const STORY = {
    donkey: () => quad({ c: '#8a8a8e', m: '#e8e4dc', k: 1.25, bodyL: 0.75, bodyH: 0.4, bodyW: 0.2, head: 0.17, snout: 0.2, legLen: 0.45, leg: 0.05, paw: '#2a2624', tail: 'thin', tailL: 0.35, ears: 'donkey', mane: '#4a4a50' }),
    dog: () => make('dog', 0, 1.15),
    cat: () => make('cat', 0, 1.1),
    rooster: () => bird({ c: '#f3e8d8', belly: '#e8c07a', wing: '#c2410c', beak: '#ffb02a', feet: '#ffb02a', r: 0.15, legLen: 0.16, comb: '#e0302a', tailC: '#1d5f3a', upright: true }),
    goose: () => bird({ c: '#ffffff', belly: '#f4f1ea', wing: '#e8e4dc', beak: '#ff8a1a', feet: '#ff8a1a', r: 0.22, legLen: 0.14, neck: true, beakL: 0.5, fly: true }),
    bee: () => bee(1.4),
    wolf: () => quad({ c: '#6b6b73', m: '#c8c8d0', k: 1.35, bodyL: 0.6, bodyH: 0.28, bodyW: 0.15, head: 0.16, snout: 0.18, legLen: 0.28, leg: 0.045, tail: 'fluffy', tailL: 0.38, ears: 'point', eye: '#e0a82a' }),
    cheshire: () => quad({ c: '#a46cff', m: '#e8c8ff', k: 1.1, bodyL: 0.45, bodyH: 0.24, bodyW: 0.13, head: 0.14, legLen: 0.17, leg: 0.028, tail: 'thin', tailL: 0.35, ears: 'point', stripes: '#ff7eb6', grin: true, eye: '#e0d02a' }),
    rabbit: () => quad({ c: '#a07a5a', m: '#f1e4d2', k: 0.9, bodyL: 0.36, bodyH: 0.28, bodyW: 0.14, head: 0.12, legLen: 0.08, leg: 0.035, tail: 'pom', ears: 'long', hop: true, collar: '#2a6fd8' })
  };
  function frog(k) {
    k = k || 1; const g = new T.Group(), rig = grp(g), body = grp(rig, 0, 0.16 * k, 0), c = '#4caf50', m = '#c8e6a0';
    part(body, 's', c, 0, 0, 0, 0.22 * k, 0.14 * k, 0.24 * k); part(body, 's', m, 0, -0.04 * k, 0.08 * k, 0.17 * k, 0.09 * k, 0.15 * k);
    const head = grp(body, 0, 0.08 * k, 0.12 * k);
    for (const sx of [-1, 1]) { part(head, 's', c, sx * 0.09 * k, 0.07 * k, 0, 0.06 * k, 0.06 * k, 0.06 * k); part(head, 's', '#ffffff', sx * 0.09 * k, 0.09 * k, 0.04 * k, 0.04 * k, 0.04 * k, 0.03 * k); part(head, 's', '#111111', sx * 0.09 * k, 0.09 * k, 0.065 * k, 0.022 * k, 0.026 * k, 0.012 * k); }
    part(head, 'b', '#c2410c', 0, -0.02 * k, 0.11 * k, 0.14 * k, 0.008 * k, 0.01 * k);
    const crown = grp(head, 0, 0.14 * k, -0.02 * k), gold = mat('#d4af37', 0.3, { metalness: 0.8 });
    part(crown, 'c', '#d4af37', 0, 0, 0, 0.07 * k, 0.05 * k, 0.07 * k, 0, 0, 0, gold); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; part(crown, 'k', '#d4af37', Math.cos(a) * 0.065 * k, 0.045 * k, Math.sin(a) * 0.065 * k, 0.016 * k, 0.04 * k, 0.016 * k, 0, 0, 0, gold); }
    const legs = []; for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const L = grp(rig, x * 0.16 * k, 0.06 * k, z * 0.1 * k); part(L, 's', c, x * 0.04 * k, -0.03 * k, 0, 0.07 * k, 0.04 * k, 0.1 * k); legs.push(L); }
    return animate(g, { rig, body, head, legs, tail: grp(body), wings: [], bodyY: 0.16 * k, k, hop: true });
  }
  /** Gestiefelter Kater: Katze mit Stiefeln und Federhut */
  function puss() {
    const f = quad({ c: '#d9893e', m: '#f6e2c4', k: 1.15, bodyL: 0.42, bodyH: 0.24, bodyW: 0.12, head: 0.12, legLen: 0.17, leg: 0.028, tail: 'thin', tailL: 0.3, ears: 'point', eye: '#6aa83a' });
    const P = f.parts, k = 1.15;
    P.legs.forEach(L => part(L, 'c', '#3a2414', 0, -0.13 * k, 0.005, 0.045 * k, 0.1 * k, 0.045 * k));
    const hat = grp(P.head, 0, 0.13 * k, 0); part(hat, 'c', '#2a2a5a', 0, 0, 0, 0.2 * k, 0.012 * k, 0.2 * k); part(hat, 'c', '#2a2a5a', 0, 0.05 * k, 0, 0.09 * k, 0.1 * k, 0.09 * k); part(hat, 's', '#e0302a', -0.05 * k, 0.12 * k, -0.06 * k, 0.025 * k, 0.12 * k, 0.025 * k, -0.6, 0, 0.4);
    return f;
  }
  /** Bremer Stadtmusikanten: Esel, Hund, Katze und Hahn übereinander – eine Figur */
  function musicians() {
    const parts = [STORY.donkey(), STORY.dog(), STORY.cat(), STORY.rooster()], g = new T.Group(), ys = [0, 1.02, 1.42, 1.72];
    parts.forEach((p, i) => { p.root.position.y = ys[i]; p.root.position.z = i ? -0.05 : 0; g.add(p.root); });
    let cur = 'idle';
    return { root: g, extra: [], get curName() { return cur; }, parts: null,
      play(n) { cur = n; parts.forEach((p, i) => p.play(i === 0 ? (n === 'walk' || n === 'jog' ? n : 'idle') : n === 'yes' ? 'beg' : n === 'walk' ? 'idle' : n)); },
      speed(s) { parts.forEach(p => p.speed(s)); }, update(dt) { parts.forEach(p => p.update(dt)); }, dispose() { if (g.parent) g.parent.remove(g); } };
  }
  STORY.frog = () => frog(1.5); STORY.puss = puss; STORY.musicians = musicians;
  RW.Pets = { KINDS, make, story: k => (STORY[k] || STORY.dog)() };
})(typeof window !== 'undefined' ? window : globalThis);
