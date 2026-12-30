/* Brainrot Parkour – Spielkern ohne Grafik: Streckenbau (8 Welten, 25 Abschnitt-Typen, Rennen, Pavimento Lava, Torre Infinita, Giostra
 * Pazza), Spielfigur-Physik (Laufen, Springen, Doppelsprung, Turbo, Coyote-Time, Eis, Förderband, Sprungpolster, Kanone, Röhre),
 * bewegte/fallende/blinkende Plattformen, Fallen (Pendel, Presse, Laser, Rollkugeln, Drehbalken), Extras, Verfolger, Checkpoints,
 * Münzen und Computer-Läufer. Alle Fallen sind reine Funktionen der Zeit (hazHit) – so weichen auch die Computer aus. Läuft in Node. */
const BRCore = (() => {
  'use strict';
  const DIFF = {
    bambini: { gap: .55, spin: .6, move: .6, dbl: true, killSpin: false, cpEvery: 1, beam: 1.6, lives: 0 },
    normale: { gap: .85, spin: 1, move: 1, dbl: false, killSpin: true, cpEvery: 1, beam: 1, lives: 0 },
    esperto: { gap: 1.05, spin: 1.35, move: 1.3, dbl: false, killSpin: true, cpEvery: 2, beam: .8, lives: 0 },
  };
  const PHYS = { speed: 7.6, accG: 60, accA: 26, accIce: 7, grav: 32, jump: 11.6, bounce: 19, coyote: .11, buf: .13, hw: .34, h: 1.6, fallY: -12 };
  const WORLDS = [
    { id: 'cucina', name: 'Cucina Cosmica', kill: 'Tomatensoße', icon: '🍝' },
    { id: 'spiaggia', name: 'Spiaggia Assurda', kill: 'Brausewasser', icon: '🏖️' },
    { id: 'galassia', name: 'Galassia Gelato', kill: 'Schoko-Lava', icon: '🍨' },
    { id: 'giungla', name: 'Giungla Banana', kill: 'Smoothie-Sumpf', icon: '🍌' },
    { id: 'neon', name: 'Neon Discoteca', kill: 'Leucht-Limo', icon: '🪩' },
    { id: 'ghiaccio', name: 'Ghiaccio Granita', kill: 'Eiswasser', icon: '🧊' },
    { id: 'vulcano', name: 'Vulcano Piccante', kill: 'Chili-Lava', icon: '🌋' },
    { id: 'paradiso', name: 'Cielo Paradiso', kill: 'Gewitterwolken', icon: '☁️' },
  ];
  // Drei feste Strecken je Welt
  const COURSES = [{ id: 'antipasto', name: 'Antipasto', stages: 6, seed: 1 }, { id: 'primo', name: 'Primo Piatto', stages: 8, seed: 2 }, { id: 'maratona', name: 'Maratona', stages: 12, seed: 3 }];
  const POOLS = [
    ['gaps', 'stairs', 'roll', 'mover', 'beam', 'bounce', 'pillars', 'lava', 'press', 'spinner', 'falling', 'conveyor', 'zigzag', 'slalom'],
    ['gaps', 'tramp', 'mover', 'bump', 'lava', 'cannon', 'ice', 'spinner', 'falling', 'lift', 'zigzag', 'conveyor', 'pillars'],
    ['pillars', 'orbit', 'tele', 'mover', 'falling', 'laser', 'ice', 'zigzag', 'lava', 'cannon', 'beam', 'bounce', 'spinner'],
    ['gaps', 'beam', 'pend', 'tramp', 'falling', 'lift', 'zigzag', 'roll', 'pillars', 'bounce', 'stairs', 'mover'],
    ['blink', 'laser', 'boost', 'gaps', 'tele', 'bump', 'conveyor', 'spinner', 'orbit', 'zigzag', 'mover'],
    ['ice', 'gaps', 'slalom', 'pend', 'falling', 'roll', 'mover', 'pillars', 'lift', 'boost', 'spinner'],
    ['lava', 'press', 'gaps', 'roll', 'falling', 'cannon', 'pend', 'spinner', 'boost', 'beam', 'pillars', 'blink'],
    ['orbit', 'lift', 'blink', 'cannon', 'boost', 'pend', 'laser', 'tele', 'tramp', 'spinner', 'mover', 'press'],
  ];
  function rng(seed) { let s = (seed >>> 0) || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* ---------- Streckenbau ---------- */
  // Bauhelfer mit Laufrichtung (heading 0..3 = +z, +x, -z, -x); vorwärts f, seitlich s, Höhe y relativ zur aktuellen Spitze
  function builder(o) {
    const B = { objs: [], route: [], cps: [], coins: 0, x: 0, y: 0, z: 0, hd: 0, id: 0 };
    const dir = () => [[0, 1], [1, 0], [0, -1], [-1, 0]][B.hd];
    B.at = (f, s) => { const [dx, dz] = dir(); return [B.x + dx * f - dz * s, B.z + dz * f + dx * s]; };
    B.box = (f, s, y, w, h, d, kind, extra) => { // w = quer, d = längs (in Laufrichtung)
      const [x, z] = B.at(f, s), sw = B.hd % 2 === 1;
      const ob = Object.assign({ id: ++B.id, x, y: B.y + y - h / 2, z, w: sw ? d : w, h, d: sw ? w : d, kind: kind || 'solid', seg: B.seg }, extra || {});
      if (ob.move && sw && 'xz'.includes(ob.move.ax)) ob.move.ax = ob.move.ax === 'x' ? 'z' : 'x';
      B.objs.push(ob); return ob;
    };
    B.way = (f, s, y, jump, ob) => { const [x, z] = B.at(f, s), lo = B.objs[B.objs.length - 1]; B.route.push({ x, y: B.y + y, z, jump: !!jump, seg: B.seg, ob: ob || (lo && lo.move ? lo : null), hs: lo && lo.kind !== 'coin' ? Math.min(lo.w, lo.d) / 2 : .5 }); };
    B.coin = (f, s, y) => { const [x, z] = B.at(f, s); B.objs.push({ id: ++B.id, kind: 'coin', x, y: B.y + y + .9, z, w: .7, h: .7, d: .7 }); B.coins++; };
    // Falle oder Auslöser: Mittelpunkt, Laufrichtung (fx, fz) und Querrichtung (sx, sz); w/h/d nur fürs Raster
    B.haz = (type, f, s, o) => { const [x, z] = B.at(f, s), [dx, dz] = dir(); const ob = Object.assign({ id: ++B.id, kind: 'haz', type, x, y: B.y, z, fx: dx, fz: dz, sx: -dz, sz: dx, w: 1, h: 1, d: 1, seg: B.seg }, o); B.objs.push(ob); return ob; };
    B.item = (type, f, s, y) => { const [x, z] = B.at(f, s); B.objs.push({ id: ++B.id, kind: 'item', type, x, y: B.y + (y || 0) + 1, z, w: 1, h: 1, d: 1 }); };
    B.adv = (f, dy) => { const [x, z] = B.at(f, 0); B.x = x; B.z = z; B.y += dy || 0; };
    B.turn = d => { B.hd = (B.hd + d + 4) % 4; };
    return B;
  }
  // Segmente: jedes beginnt am Rand der letzten Plattform (Oberkante = B.y) und endet auf fester Fläche
  const SEG = {
    gaps(B, r, D, k) { const n = 3 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const gap = (1.6 + r() * 1.8) * D.gap + .4, sz = 2.6 - k * .9 + r() * .5, s = (r() - .5) * 2.4 * k, dy = (r() - .4) * 1.2 * k; B.box(gap + sz / 2, s, dy, sz, .8, sz); B.way(gap + sz / 2, s, dy, true); if (r() < .35) B.coin(gap + sz / 2, s, dy); B.adv(gap + sz, dy); B.x += 0; } },
    lava(B, r, D, k) { const len = 10 + r() * 6; B.box(len / 2 + .5, 0, -1.4, 7, .6, len + 1, 'kill'); let f = 0; while (f < len - 1.5) { const g = (1.4 + r() * 1.2) * D.gap + .3, sz = 1.8 - k * .5 + (D.dbl ? .5 : 0), s = (r() - .5) * 3.6; f += g + sz / 2; B.box(f, s, (r() - .5) * .5, sz, .7, sz); B.way(f, s, 0, true); if (r() < .3) B.coin(f, s, 0); f += sz / 2; } B.adv(f); },
    mover(B, r, D, k) { // Gegenläufige Schiebe-Plattformen (Phase um π versetzt) – sie kommen sich regelmäßig nah
      const n = 2 + (r() * 2 | 0), sp = (.7 + r() * .45) * D.move, ph = r() * 6; let prevHalf = 0;
      for (let i = 0; i < n; i++) { const side = r() < .5, amp = (1.5 + r() * 1.3) * D.gap, sz = 2.6 - k * .6, fa = side ? 0 : amp, f = (i ? prevHalf : 0) + 1.8 * D.gap + .6 + sz / 2 + fa;
        const ob = B.box(f, 0, 0, sz, .6, sz, 'solid', { move: { ax: side ? 'x' : 'z', amp, sp, ph: ph + i * Math.PI }, tint: 'mover' }); B.way(f, 0, 0, true, ob); B.adv(f); prevHalf = sz / 2 + fa; }
      B.adv(prevHalf);
    },
    spinner(B, r, D, k) { const n = 1 + (k > .5 ? 1 : 0), len = 7.6 * n + 1.6; B.box(len / 2, 0, 0, 7.4, .8, len); for (let i = 0; i < n; i++) { const f = .8 + 3.8 + i * 7.6, [x, z] = B.at(f, 0), side = i % 2 ? -2.3 : 2.3; B.box(f, 0, 1.6, .7, 1.6, .7, 'solid', { tint: 'pole' }); B.objs.push({ id: ++B.id, kind: 'spin', x, y: B.y, z, len: 3.3, r: .28, sp: (1.4 + r()) * D.spin * (i % 2 ? -1 : 1), ph: r() * 6, w: 7, h: 1, d: 7, seg: 'spinner' }); B.way(f - 1.2, side, 0, false); B.way(f + 1.2, side, 0, false); } B.adv(len); },
    beam(B, r, D, k) { const len = 8 + r() * 6, w = Math.max(.45, (1 - k * .5) * D.beam); B.box(len / 2, 0, 0, w, .5, len); B.way(.6, 0, 0, false); B.box(len / 2, 0, -3, 9, .5, len + 2, 'kill'); B.way(len, 0, 0, false); B.coin(len / 2, 0, 0); B.adv(len); },
    stairs(B, r, D, k) { const n = 5 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const s = (i % 2 ? 1 : -1) * (1 + r() * 1.2) * k, f = 2.2 + .6 * D.gap; B.box(f, s, 1.1, 2, .6, 2, 'solid', i % 3 === 2 ? { kind: 'solid', tint: 'alt' } : null); B.way(f, s, 1.1, true); B.adv(f, 1.1); B.x += 0; } },
    falling(B, r, D, k) { const n = 4 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const f = 2.4 + .5 * D.gap; B.box(f, (r() - .5) * 2 * k, 0, 2.2, .4, 2.2, 'fall'); B.way(f, 0, 0, true); B.adv(f); } },
    bounce(B, r, D, k) { B.box(3, 0, 0, 2.4, .4, 2.4, 'bounce'); B.way(3, 0, 0, true); B.adv(3); const up = 3.6 + r() * 1.4; B.box(4.5, 0, up, 3, .8, 3); B.way(4.5, 0, up, true); B.coin(4.5, 0, up); B.adv(6, up); },
    conveyor(B, r, D, k) { const len = 12; const [ex, ez] = B.at(1, 0); B.box(len / 2, 0, 0, 3, .6, len, 'conv', { conv: -(2.5 + k * 2.5), dx: ex - B.x, dz: ez - B.z }); B.way(len, 0, 0, false); B.adv(len); },
    pillars(B, r, D, k) { const n = 4 + (r() * 3 | 0); for (let i = 0; i < n; i++) { const f = (2 + r() * 1.2) * D.gap + 1, s = (r() - .5) * 3 * k, sz = Math.max(.9, 1.4 - k * .4 + (D.dbl ? .4 : 0)); B.box(f, s, (r() - .5) * .8, sz, 6, sz, 'solid', { tint: 'pillar' }); B.way(f, s, 0, true); B.adv(f); } },
    ice(B, r, D, k) { const len = 10 + r() * 5; B.box(len / 2, 0, 0, 2.6 - k * .8, .4, len, 'ice'); B.box(len / 2, 0, -3, 10, .5, len + 2, 'kill'); B.way(len, 0, 0, false); B.adv(len); },
    zigzag(B, r, D, k) { const n = 4 + (r() * 2 | 0); for (let i = 0; i < n; i++) { const s = (i % 2 ? 1.7 : -1.7) * (.6 + k * .4), f = 2.2 * D.gap + .6; B.box(f, s, .4 * i % 1, 1.6, .5, 1.6); B.way(f, s, 0, true); B.adv(f); } },
  };
  /* ---------- Neue Abschnitte ---------- */
  Object.assign(SEG, {
    // Blinkende Platten: abwechselnd da und weg
    blink(B, r, D, k) { const n = 4 + (r() * 3 | 0), per = 3.4 / Math.sqrt(D.move), ph = r(); for (let i = 0; i < n; i++) { const f = 2.6 + .6 * D.gap, s = (r() - .5) * 1.6 * k, ob = B.box(f, s, 0, 2.3 - k * .3, .4, 2.3 - k * .3, 'blink', { per, on: .64, ph: ph + (i % 2 ? .5 : 0) }); B.way(f, s, 0, true, ob); if (r() < .3) B.coin(f, s, 0); B.adv(f); } B.adv(1.2); },
    // Pressen: stampfen in Abständen auf den Gang
    press(B, r, D, k) { const n = 2 + (k > .5 ? 1 : 0), len = n * 5 + 1.5; B.box(len / 2, 0, 0, 4.4, .8, len); for (let i = 0; i < n; i++) { const f = 3.2 + i * 5; B.haz('press', f, 0, { hw: 2, hl: 1.1, sp: .34 * D.spin * (.85 + r() * .3), ph: r() }); if (r() < .5) B.coin(f, 0, 0); } B.way(len - .6, 0, 0, false); B.adv(len); },
    // Pendel-Hämmer schwingen quer über den Steg
    pend(B, r, D, k) { const n = 2 + (k > .55 ? 1 : 0), len = n * 4.6 + 1.6, w = 2.6 - k * .6; B.box(len / 2, 0, 0, w, .6, len); for (let i = 0; i < n; i++) B.haz('pend', 2.8 + i * 4.6, 0, { L: 5.4, amp: 1.05, r: .8, sp: (1.7 + r() * .5) * Math.sqrt(D.spin), ph: r() * 6 }); B.coin(len / 2, 0, 0); B.way(len - .5, 0, 0, false); B.adv(len); },
    // Laser-Schranken: warten oder drüberspringen
    laser(B, r, D, k) { const n = 2 + (r() * 2 | 0), len = n * 4.2 + 1.4; B.box(len / 2, 0, 0, 5, .7, len); for (let i = 0; i < n; i++) B.haz('laser', 2.8 + i * 4.2, 0, { hw: 2.5, sp: .42 * D.move, on: .55, ph: r() }); B.way(len - .5, 0, 0, false); B.adv(len); },
    // Rollende Kugeln kommen dir entgegen – eine der drei Bahnen bleibt immer frei
    roll(B, r, D, k) { const len = 15; B.box(len / 2, 0, 0, 6.8, .8, len); const free = (r() * 3) | 0, L = [0, 1, 2].filter(i => i !== free), n = 2 + Math.round(k * 2), v = (3.4 + k * 1.6) * D.move, off = r() * len; for (let i = 0; i < n; i++) B.haz('roll', len / 2, (L[i % 2] - 1) * 2.2, { len, r: .75, sp: v, ph: off + i * len / n }); const s = (free - 1) * 2.2; B.coin(len * .35, s, 0); B.coin(len * .65, s, 0); B.way(-1, s, 0, false); B.way(len - .8, s, 0, false); B.adv(len); },
    // Turbo-Streifen und danach eine sehr weite Lücke
    boost(B, r, D, k) { B.box(3.5, 0, 0, 3.4, .6, 7, 'boost'); B.objs[B.objs.length - 1].bx1 = 1; const [dx, dz] = B.at(1, 0); Object.assign(B.objs[B.objs.length - 1], { dx: dx - B.x, dz: dz - B.z }); B.way(6.4, 0, 0, false); B.adv(7); const gap = 4.6 + 2 * D.gap; B.box(gap + 3.5, 0, 0, 4, .8, 7); B.way(gap + 3.2, 0, 0, true); B.coin(gap / 2, 0, 1.2); B.adv(gap + 7); },
    // Kanone: reinlaufen und fliegen
    cannon(B, r, D, k) { B.box(2, 0, 0, 4, .8, 4); const far = 17 + r() * 6, up = (r() - .3) * 3, [tx, tz] = B.at(far, 0); B.haz('cannon', 2.6, 0, { tx, ty: B.y + up, tz }); B.way(2.6, 0, 0, false); B.box(far, 0, up, 6, 1, 6, 'solid', { tint: 'cp' }); B.way(far, 0, up, true); for (let i = 1; i < 4; i++) B.coin(2.6 + (far - 2.6) * i / 4, 0, up * i / 4 + 7.4 * (1 - Math.pow(i / 2 - 1, 2))); B.adv(far + 3, up); },
    // Röhre: beamt dich weiter
    tele(B, r, D, k) { B.box(1.8, 0, 0, 3.6, .8, 3.6); const far = 11 + r() * 4, up = 2 + r() * 3, [tx, tz] = B.at(far - 1, 0); B.haz('tele', 2.2, 0, { tx, ty: B.y + up, tz, hd: B.hd }); B.way(2.2, 0, 0, false); B.box(far, 0, up, 4.4, .8, 5); B.way(far + 1.5, 0, up, false); B.adv(far + 2.5, up); },
    // Aufzug: fährt hoch und runter
    lift(B, r, D, k) { const up = 3.6 + r() * 1.6, ob = B.box(2.6, 0, up / 2, 2.8, .5, 2.8, 'solid', { move: { ax: 'y', amp: up / 2, sp: .9 * D.move, ph: r() * 6 }, tint: 'mover' }); B.way(2.6, 0, 0, true, ob); B.box(6.9, 0, up, 3.4, .8, 3.4); B.way(6.9, 0, up, true); B.coin(6.9, 0, up); B.adv(8.6, up); },
    // Karussell: Gondeln kreisen um eine Säule
    orbit(B, r, D, k) { const R = 3.1, c = R + 2.5, sp = .75 * D.move * (r() < .5 ? -1 : 1); B.box(c, 0, 1, .8, 4, .8, 'solid', { tint: 'pole' }); let first = null; const sib = []; for (let i = 0; i < 4; i++) { const ob = B.box(c, 0, 0, 2.1, .5, 2.1, 'solid', { move: { ax: 'c', amp: R, sp, ph: i * Math.PI / 2 }, tint: 'mover' }); first = first || ob; sib.push(ob); ob.sib = sib; } B.way(c, 0, 0, true, first); const f = c * 2; B.box(f + 1, 0, 0, 3.4, .8, 2); B.way(f + 1, 0, 0, true); B.adv(f + 2); },
    // Slalom: Mauern mit Lücken links und rechts
    slalom(B, r, D, k) { const n = 3 + Math.round(k), len = n * 3.4 + 2; B.box(len / 2, 0, 0, 6.4, .8, len); let sd = r() < .5 ? 1 : -1; for (let i = 0; i < n; i++) { const f = 2.6 + i * 3.4; B.box(f, -sd * 1.2, 2.2, 4, 2.2, .6, 'solid', { tint: 'wall' }); B.way(f - 1.3, sd * 2, 0, false); B.way(f + .9, sd * 2, 0, false); if (r() < .4) B.coin(f, sd * 2, 0); sd = -sd; } B.way(len - .3, 0, 0, false); B.adv(len); },
    // Flipper-Puffer: schubsen, wenn du sie berührst
    bump(B, r, D, k) { const len = 13; B.box(len / 2, 0, 0, 5.6, .8, len); for (let i = 0; i < 4; i++) { const f = 2.6 + i * 2.7, s = i % 2 ? 1.1 : -1.1; B.haz('bump', f, s, { r: .75 }); B.way(f, -s * 1.5, 0, false); } B.way(len - .4, 0, 0, false); B.coin(len / 2, 0, 0); B.adv(len); },
    // Trampolin-Kette über dem Abgrund
    tramp(B, r, D, k) { const n = 2 + (r() * 2 | 0); let f = 0; for (let i = 0; i < n; i++) { f += i ? 6.4 : 3; B.box(f, 0, 0, 2.8 - k * .3, .4, 2.8 - k * .3, 'bounce'); B.way(f, 0, 0, true); B.coin(f - (i ? 3.2 : 0), 0, i ? 4.4 : 2); } B.box(f + 6, 0, 0, 4, .8, 4); B.way(f + 6, 0, 0, true); B.adv(f + 8); },
  });
  const SEGS = Object.keys(SEG);
  const PLATE = (B, len, c) => { B.box(len / 2, 0, 0, 6, 1, len); if (c) { B.coin(len / 2, -1.4, 0); B.coin(len / 2, 1.4, 0); } B.way(len / 2, 0, 0, false); B.adv(len); };
  function checkpoint(B, n) { B.box(2.5, 0, 0, 6, 1, 5, 'solid', { tint: 'cp' }); const [x, z] = B.at(2.5, 0); B.objs.push({ id: ++B.id, kind: 'check', n, x, y: B.y + 1, z, w: 5.5, h: 2, d: 4.5 }); B.cps.push({ n, x, y: B.y + .02, z, hd: B.hd }); B.way(2.5, 0, 0, false); B.adv(5); }
  // Obby/Rennen: stages Abschnitte mit je 2–4 Segmenten, ab und zu eine Kurve, am Ende das Ziel
  function obby(world, diff, opt) {
    opt = opt || {}; const D = DIFF[diff] || DIFF.normale, r = rng((opt.seed || 1) * 7919 + world * 131 + 17), B = builder();
    const stages = opt.stages || 10; B.box(0, 0, 0, 8, 1, 10, 'solid', { tint: 'start' }); B.cps.push({ n: 0, x: 0, y: .02, z: 0, hd: 0 }); B.adv(5);
    const pool = POOLS[world] || POOLS[0], ITEMS = ['shield', 'wings', 'magnet'];
    const brains = opt.brains ? [1, Math.ceil(stages / 2), stages - 1] : [];
    let last = '', turn = 0;
    for (let s = 1; s <= stages; s++) {
      const k = Math.min(1, (opt.endless ? (s - 1) / 16 : (s - 1) / (stages - 1) * .85) + world * .05), segs = opt.endless ? 2 : 2 + (s > stages / 2 ? 1 : 0);
      for (let i = 0; i < segs; i++) { let t; do t = pool[(r() * Math.min(pool.length, 4 + s) | 0)]; while (t === last); last = t; B.seg = t; SEG[t](B, r, D, k); B.seg = 'plate'; PLATE(B, 3, i % 2 === 0); }
      if (brains.includes(s)) { const sd = r() < .5 ? 1 : -1; B.box(2.5, sd * 5.6, 1, 2, .6, 2, 'solid', { tint: 'gold' }); B.item('brain', 2.5, sd * 5.6, 1); }
      if (s === stages || s % D.cpEvery === 0) { if (s === stages) { B.box(3, 0, 0, 8, 1, 6, 'solid', { tint: 'goal' }); const [x, z] = B.at(3, 0); B.objs.push({ id: ++B.id, kind: 'goal', x, y: B.y + 1.2, z, w: 7, h: 2.4, d: 5 }); B.way(3, 0, 0, false); B.adv(6); } else { checkpoint(B, s); if (!opt.noItems && r() < .45) B.item(ITEMS[(r() * 3) | 0], -1.4, 1.8); } }
      else PLATE(B, 4);
      // gelegentlich abbiegen (nie zweimal in dieselbe Richtung → keine Überschneidung)
      if (s < stages && r() < .45) { const d = turn >= 1 ? -1 : turn <= -1 ? 1 : (r() < .5 ? -1 : 1); B.turn(d); turn += d; PLATE(B, 4); }
    }
    return finish(B, { mode: 'obby', world, diff, stages, endless: !!opt.endless });
  }
  // Pavimento Lava: Raster aus Fliesen über Soße
  const inShape = { quadrato: () => true, anello: (x, z) => Math.max(Math.abs(x), Math.abs(z)) > .32, croce: (x, z) => Math.abs(x) < .42 || Math.abs(z) < .42, cuore: (x, z) => { const X = x * 1.25, Y = -z * 1.2 + .15, q = X * X + Y * Y - .62; return q * q * q - X * X * Y * Y * Y < .01; }, rombo: (x, z) => Math.abs(x) + Math.abs(z) < 1.15 };
  const SHAPES = Object.keys(inShape);
  function lavaFloor(n, layers, opt) { n = n || 10; layers = layers || 3; opt = opt || {}; const B = builder(), objs = B.objs, S = 2.2, r = rng(opt.seed || 5);
    for (let L = 0; L < layers; L++) { const f = inShape[(opt.shapes || [])[L]] || inShape.quadrato; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), v = (j - (n - 1) / 2) / ((n - 1) / 2); if (!f(u, v)) continue; const o = { id: ++B.id, kind: 'tile', x: (i - (n - 1) / 2) * S, y: -.25 - L * 6, z: (j - (n - 1) / 2) * S, w: S - .12, h: .5, d: S - .12, gi: i, gj: j, L, state: 0, timer: 0 }; if (opt.special && r() < .07) o.sp = r() < .5 ? 'jump' : 'hard'; objs.push(o); } }
    objs.push({ id: ++B.id, kind: 'kill', x: 0, y: -layers * 6 - 2, z: 0, w: n * S + 40, h: 1, d: n * S + 40 }); B.cps.push({ n: 0, x: 0, y: .02, z: 0, hd: 0 }); return finish(B, { mode: 'lava', n, S, layers });
  }
  // Giostra Pazza: runde Scheibe, unterer Balken (drüberspringen) und oberer Balken (stehen bleiben), der Rand bricht nach und nach weg
  function giostra() { const B = builder(), S = 1.9, n = 9; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i - 4) * S, z = (j - 4) * S, rr = Math.hypot(x, z); if (rr > 8.4) continue; B.objs.push({ id: ++B.id, kind: 'tile', hard: true, x, y: -.4, z, w: S - .02, h: .8, d: S - .02, gi: i, gj: j, L: 0, rr, state: 0, timer: 0 }); }
    const low = { id: ++B.id, kind: 'spin', x: 0, y: 0, z: 0, len: 8.6, r: .3, sp: 1.1, ph: 1, w: 16, h: 1, d: 16, own: true }, high = Object.assign({}, low, { id: ++B.id, y: 1.75, r: .26, ph: 1 + Math.PI / 2, high: true });
    B.objs.push(low, high, { id: ++B.id, kind: 'kill', x: 0, y: -13, z: 0, w: 90, h: 1, d: 90 }); B.cps.push({ n: 0, x: 0, y: .02, z: 4, hd: 0 }); const W = finish(B, { mode: 'giostra', knock: 8.5 }); W.low = low; W.high = high; return W; }
  // Tempo und Bruch: beide Balken bleiben im rechten Winkel, sonst wäre es unlösbar
  function giostraTick(W, t, dt, D) { const v = Math.min(3.5, (1.1 + t * .034) * D.spin), flip = Math.floor(t / 14) % 2 ? -1 : 1, w = W.low; w.want = v * flip; w.sp += Math.max(-3 * dt, Math.min(3 * dt, w.want - w.sp)); W.high.sp = w.sp; W.knock = 8.5 + t * .07; let n = 0; const lim = t < 12 ? 9 : t < 24 ? 7.4 : t < 40 ? 6 : 4.9; for (const o of W.objs) if (o.kind === 'tile' && o.state === 0 && o.rr > lim && n < 1 && (W.brk = (W.brk || 0) - dt) <= 0) { o.state = 1; o.timer = 1.1; W.brk = .16; n++; } return n; }
  // Torre Infinita: Plattformen spiralförmig nach oben; tower.extend() baut weiter
  function tower(seed, diff) {
    const D = DIFF[diff] || DIFF.normale, r = rng(seed || 3), B = builder(); B.box(0, 0, 0, 9, 1, 9, 'solid', { tint: 'start' }); B.cps.push({ n: 0, x: 0, y: .02, z: 0, hd: 0 });
    let a = 0, h = 0, R = 4.5; const W = finish(B, { mode: 'tower' });
    W.extend = upTo => { while (h < upTo) { a += (.75 + r() * .4) * D.gap; h += 1.2 + r() * .9; const x = Math.cos(a) * R, z = Math.sin(a) * R, sz = 2.4 - Math.min(1, h / 120) * .9 + (D.dbl ? .4 : 0), kind = h > 15 && r() < .16 ? 'fall' : h > 30 && r() < .1 ? 'bounce' : h > 25 && r() < .12 ? 'blink' : h > 45 && r() < .14 ? 'ice' : 'solid';
        const ob = { id: ++B.id, kind, x, y: h - .2, z, w: sz, h: .4, d: sz, zone: Math.floor(h / 30) }; if (kind === 'blink') Object.assign(ob, { per: 4.2, on: .7, ph: r() }); if (h > 20 && kind !== 'blink' && r() < .2) ob.move = { ax: r() < .5 ? 'x' : 'z', amp: 1.2, sp: .8 * D.move, ph: r() * 6 }; W.objs.push(ob); W.statics = null; if (r() < .07) W.objs.push({ id: ++B.id, kind: 'item', type: ['shield', 'wings', 'magnet'][(r() * 3) | 0], x, y: h + 1, z, w: 1, h: 1, d: 1 }); else if (r() < .3) W.objs.push({ id: ++B.id, kind: 'coin', x, y: h + .9, z, w: .7, h: .7, d: .7 }); W.route.push({ x, y: h, z, jump: true, ob: ob.move || kind === 'blink' ? ob : null, hs: sz / 2 }); }
      prep(W); };
    W.extend(40); return W;
  }
  function finish(B, info) { const W = Object.assign({ objs: B.objs, route: B.route, cps: B.cps, coins: B.coins, t: 0 }, info); prep(W); return W; }
  // Statische Körper in ein Raster sortieren (schnelle Kollision); bewegte separat
  const DYN = new Set(['fall', 'tile', 'spin', 'haz', 'blink']);
  function prep(W) {
    const C = 6, grid = new Map(), dyn = []; W.minY = Infinity; W.maxZ = -Infinity;
    for (const o of W.objs) { if (o.bx === undefined) { o.bx = o.x; o.by = o.y; o.bz = o.z; } if (o.move || DYN.has(o.kind)) { dyn.push(o); } else { const x0 = Math.floor((o.x - o.w / 2) / C), x1 = Math.floor((o.x + o.w / 2) / C), z0 = Math.floor((o.z - o.d / 2) / C), z1 = Math.floor((o.z + o.d / 2) / C); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o); } } if (o.kind !== 'coin' && o.kind !== 'check' && o.kind !== 'goal' && o.kind !== 'kill' && o.kind !== 'haz' && o.kind !== 'item') W.minY = Math.min(W.minY, o.y - o.h / 2); }
    W.grid = grid; W.dyn = dyn; W.C = C; W.killY = (W.minY === Infinity ? 0 : W.minY) - 8;
  }
  function near(W, x, z, out) { out.length = 0; const C = W.C, i0 = Math.floor((x - 1) / C), i1 = Math.floor((x + 1) / C), j0 = Math.floor((z - 1) / C), j1 = Math.floor((z + 1) / C); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = W.grid.get(i + ',' + j); if (a) for (const o of a) if (!out.includes(o)) out.push(o); } for (const o of W.dyn) if (Math.abs(o.bx - x) < 11 && Math.abs(o.bz - z) < 11) out.push(o); return out; }

  /* ---------- Welt fortschreiben (bewegte, fallende Plattformen, Fliesen) ---------- */
  function worldStep(W, dt) {
    W.t += dt;
    for (const o of W.dyn) {
      o.px = o.x; o.py = o.y; o.pz = o.z;
      if (o.move) { const m = o.move, v = Math.sin(W.t * m.sp + m.ph) * m.amp; if (m.ax === 'c') { const a = W.t * m.sp + m.ph; o.x = o.bx + Math.cos(a) * m.amp; o.z = o.bz + Math.sin(a) * m.amp; continue; } o.x = o.bx + (m.ax === 'x' ? v : 0); o.y = o.by + (m.ax === 'y' ? v : 0); o.z = o.bz + (m.ax === 'z' ? v : 0); }
      if (o.kind === 'fall') { if (o.trig > 0) { o.trig += dt; if (o.trig > .55) { o.vy = (o.vy || 0) - 25 * dt; o.y += o.vy * dt; } if (o.trig > 3.5) { o.trig = 0; o.vy = 0; o.y = o.by; o.gone = false; } o.gone = o.trig > .55 && o.y < o.by - 6; } }
      if (o.kind === 'tile') { if (o.state === 1) { o.timer -= dt; if (o.timer <= 0) { o.state = 2; } } if (o.state === 2) { o.vy = (o.vy || 0) - 20 * dt; o.y += o.vy * dt; } }
      if (o.kind === 'spin') { if (o.own) o.ang = (o.ang === undefined ? o.ph : o.ang) + o.sp * dt; else o.ang = W.t * o.sp + o.ph; }
      if (o.kind === 'blink') { o.c = blinkC(o, W.t); o.gone = o.c > o.on; }
    }
  }
  const frac = v => v - Math.floor(v), blinkC = (o, t) => frac(t / o.per + o.ph);
  // Presse: Höhe der Unterkante über dem Boden (3,1 offen → 0 unten)
  function pressH(o, t) { const c = frac(t * o.sp + o.ph); return c < .55 ? 3.1 : c < .61 ? 3.1 * (1 - (c - .55) / .06) : c < .75 ? 0 : 3.1 * (c - .75) / .25; }
  const laserOn = (o, t) => frac(t * o.sp + o.ph) < o.on;
  // Lage der Kugel von Pendel und Rollbahn zur Zeit t
  function hazPos(o, t) { if (o.type === 'pend') { const a = o.amp * Math.sin(t * o.sp + o.ph), q = Math.sin(a) * o.L; return { x: o.x + o.sx * q, y: o.y + 6.3 - Math.cos(a) * o.L, z: o.z + o.sz * q }; } const f = o.len / 2 - (((t * o.sp + o.ph) % o.len) + o.len) % o.len; return { x: o.x + o.fx * f, y: o.y + o.r, z: o.z + o.fz * f, f }; }
  // Trifft die Falle eine Figur an (x, y, z) zur Zeit t? pad = Sicherheitsabstand (für die Computer)
  function hazHit(o, x, y, z, t, pad) {
    pad = pad || 0; const dx = x - o.x, dz = z - o.z, f = dx * o.fx + dz * o.fz, s = dx * o.sx + dz * o.sz;
    if (o.type === 'press') { if (Math.abs(f) > o.hl + PHYS.hw + pad || Math.abs(s) > o.hw + PHYS.hw || y > o.y + 3) return false; return pressH(o, t) < y - o.y + PHYS.h; }
    if (o.type === 'laser') return Math.abs(f) < .14 + PHYS.hw + pad && Math.abs(s) < o.hw + .3 && y < o.y + .85 + pad * .5 && y + PHYS.h > o.y + .3 && laserOn(o, t);
    if (o.type === 'pend' || o.type === 'roll') { if (Math.abs(f) > (o.len || 0) / 2 + 3) return false; const p = hazPos(o, t), cy = Math.max(y + .3, Math.min(y + PHYS.h - .3, p.y)); return Math.hypot(x - p.x, cy - p.y, z - p.z) < o.r + .3 + pad; }
    return false;
  }
  const solid = o => o.kind !== 'haz' && o.kind !== 'item' && o.kind !== 'coin' && o.kind !== 'check' && o.kind !== 'goal' && o.kind !== 'spin' && !(o.kind === 'tile' && o.state === 2 && o.y < -2) && !o.gone;

  /* ---------- Spielfigur ---------- */
  function newPlayer(W, o) { const cp = W.cps[0]; return Object.assign({ x: cp.x, y: cp.y, z: cp.z, vx: 0, vy: 0, vz: 0, yaw: 0, ground: null, coy: 0, buf: 0, jumps: 0, cp: 0, dead: 0, deaths: 0, coins: 0, got: new Set(), shield: 0, wings: 0, magnet: 0, boostT: 0, dash: 0, dcd: 0, done: false, t: 0, air: 0, events: [] }, o || {}); }
  function respawn(W, P) { const c = W.cps.find(c => c.n === P.cp) || W.cps[0]; P.x = c.x; P.y = c.y + .05; P.z = c.z; P.vx = P.vy = P.vz = 0; P.ground = null; P.yaw = [0, PI2 / 4, PI2 / 2, -PI2 / 4][c.hd || 0]; P.inv = .8; P.fly = null; P.boostT = P.dash = 0; }
  const PI2 = Math.PI * 2, tmp = [];
  // inp: { mx, mz (Weltrichtung, Länge ≤ 1), jump, dash (Tasten gedrückt) }
  function step(W, P, inp, dt, D) {
    D = D || DIFF.normale; P.events.length = 0; if (P.done) return P;
    if (P.dead > 0) { P.dead -= dt; if (P.dead <= 0) { respawn(W, P); P.events.push('respawn'); } return P; }
    P.t += dt; if (P.inv > 0) P.inv -= dt; for (const k of ['wings', 'magnet', 'boostT', 'dcd', 'icy', 'moon', 'dizzy']) if (P[k] > 0) P[k] -= dt;
    const dbl = D.dbl || P.wings > 0, grav = PHYS.grav * (P.moon > 0 ? .5 : 1); if (P.fly) inp = { mx: 0, mz: 0, jump: true }; else if (P.dizzy > 0) inp = Object.assign({}, inp, { mx: -inp.mx, mz: -inp.mz });
    const g = P.ground;
    // mitbewegte Plattform
    if (g && g.px !== undefined && solid(g)) { P.x += g.x - g.px; P.y += g.y - g.py; P.z += g.z - g.pz; }
    const ice = g && (g.kind === 'ice' || P.icy > 0), top = PHYS.speed * (P.boostT > 0 ? 1.7 : 1), acc = g ? (ice ? PHYS.accIce : PHYS.accG) : PHYS.accA;
    let tx = inp.mx * top, tz = inp.mz * top;
    if (g && g.kind === 'conv') { tx += g.dx * g.conv; tz += g.dz * g.conv; }
    if (g && g.kind === 'boost') { if (!(P.boostT > .1)) P.events.push('boost'); P.boostT = .55; }
    if (!P.fly) { const ax = tx - P.vx, az = tz - P.vz, al = Math.hypot(ax, az), mx = acc * dt; if (al > mx) { P.vx += ax / al * mx; P.vz += az / al * mx; } else { P.vx = tx; P.vz = tz; } }
    if (Math.hypot(inp.mx, inp.mz) > .1) P.yaw = Math.atan2(inp.mx, inp.mz);
    // Turbo: kurzer Satz in Blickrichtung, in der Luft einmal
    if (inp.dash && !P.dHeld && !(P.dcd > 0) && !P.airDash) { P.dash = .17; P.dcd = 1.3; P.airDash = !g; P.events.push('dash'); } P.dHeld = !!inp.dash; if (g) P.airDash = false;
    if (P.dash > 0) { P.dash -= dt; P.vx = Math.sin(P.yaw) * 15; P.vz = Math.cos(P.yaw) * 15; if (P.vy < 0) P.vy = 0; }
    // Springen (Puffer + Coyote-Time + Doppelsprung)
    if (inp.jump && !P.jHeld) P.buf = PHYS.buf; P.jHeld = !!inp.jump; if (P.buf > 0) P.buf -= dt;
    if (g) { P.coy = PHYS.coyote; P.jumps = 0; } else if (P.coy > 0) P.coy -= dt;
    if (P.buf > 0 && (P.coy > 0 || (dbl && P.jumps < 2))) { P.vy = Math.max(P.vy, PHYS.jump * (P.coy > 0 ? 1 : .9)); P.buf = 0; P.coy = 0; P.jumps = (P.jumps || 0) + 1 + (g ? 0 : 0); P.ground = null; P.events.push(P.jumps > 1 ? 'jump2' : 'jump'); }
    if (!inp.jump && P.vy > 4 && !P.bounced) P.vy -= grav * dt * 1.2; // kurzer Tastendruck = kleiner Sprung
    if (!(P.dash > 0)) P.vy -= grav * dt; if (P.vy < -30) P.vy = -30;
    // Bewegung je Achse mit Unterschritten
    const steps = Math.ceil(Math.max(Math.abs(P.vx), Math.abs(P.vy), Math.abs(P.vz)) * dt / .25) || 1, h = dt / steps; let landed = null;
    near(W, P.x, P.z, tmp);
    for (let s = 0; s < steps; s++) {
      P.x += P.vx * h; for (const o of tmp) if (solid(o) && hit(P, o)) { if (o.kind === 'kill') return die(P, W); if (stepUp(P, o)) { landed = o; continue; } P.x = P.vx > 0 ? o.x - o.w / 2 - PHYS.hw - 1e-4 : o.x + o.w / 2 + PHYS.hw + 1e-4; P.vx = 0; }
      P.z += P.vz * h; for (const o of tmp) if (solid(o) && hit(P, o)) { if (o.kind === 'kill') return die(P, W); if (stepUp(P, o)) { landed = o; continue; } P.z = P.vz > 0 ? o.z - o.d / 2 - PHYS.hw - 1e-4 : o.z + o.d / 2 + PHYS.hw + 1e-4; P.vz = 0; }
      P.y += P.vy * h; for (const o of tmp) if (solid(o) && hit(P, o)) { if (o.kind === 'kill') return die(P, W); if (P.vy <= 0) { P.y = o.y + o.h / 2; landed = o; } else P.y = o.y - o.h / 2 - PHYS.h - 1e-4; P.vy = 0; }
    }
    // Bodenkontakt prüfen (auch wenn die Figur still steht)
    if (!landed && P.vy <= 0) for (const o of tmp) if (solid(o) && P.y - (o.y + o.h / 2) < .06 && P.y - (o.y + o.h / 2) > -.2 && Math.abs(P.x - o.x) < o.w / 2 + PHYS.hw - .05 && Math.abs(P.z - o.z) < o.d / 2 + PHYS.hw - .05) { if (o.kind === 'kill') return die(P, W); landed = o; P.y = o.y + o.h / 2; P.vy = 0; break; }
    if (landed && !P.ground) P.events.push('land');
    // Bodenhöhe unter der Figur (für den Schatten)
    if (landed) P.groundY = P.y; else { let gy = -1e9; for (const o of tmp) if (solid(o) && Math.abs(P.x - o.x) < o.w / 2 && Math.abs(P.z - o.z) < o.d / 2) { const tp = o.y + o.h / 2; if (tp <= P.y + .05 && tp > gy) gy = tp; } P.groundY = gy > -1e8 ? gy : P.y - 50; }
    if (landed) P.fly = null; P.ground = landed; P.bounced = P.bounced && P.vy > 0; P.air = landed ? 0 : P.air + dt;
    if (landed) {
      if (landed.kind === 'bounce') { P.vy = PHYS.bounce; P.ground = null; P.bounced = true; P.events.push('bounce'); }
      if (landed.kind === 'fall' && !landed.trig) landed.trig = .001;
      if (landed.kind === 'tile' && landed.sp === 'jump') { P.vy = 14; P.ground = null; P.bounced = true; P.events.push('bounce'); }
      if (landed.kind === 'tile' && landed.state === 0 && !landed.hard && landed.sp !== 'hard') { landed.state = 1; landed.timer = W.tileTime || .9; P.events.push('tile'); }
    }
    // Drehbalken, Münzen, Checkpoints, Ziel
    for (const o of tmp) {
      if (o.kind === 'spin') { const dx = P.x - o.x, dz = P.z - o.z; if (!o.off && P.y < o.y + .5 + o.r && P.y + PHYS.h > o.y + .5 - o.r) { const ca = Math.cos(o.ang), sa = Math.sin(o.ang); for (const sg of [1, -1]) { const t = Math.max(0, Math.min(o.len, (dx * ca + dz * sa) * sg)), px = ca * t * sg, pz = sa * t * sg; if (Math.hypot(dx - px, dz - pz) < o.r + PHYS.hw && !(P.inv > 0)) { if (D.killSpin && !W.knock && !guard(P)) return die(P, W); const nx = -sa * Math.sign(o.sp) * sg, nz = ca * Math.sign(o.sp) * sg; const kv = W.knock || 5.5; P.vx = nx * kv; P.vz = nz * kv; P.vy = W.knock ? 7 : 5; P.ground = null; P.inv = .5; P.events.push('knock'); } } } continue; }
      if (o.kind === 'haz') { const h = hazard(W, P, o, D); if (h === 'die') return die(P, W); continue; }
      if (o.kind === 'item' && !P.got.has(o.id) && Math.abs(P.x - o.x) < 1 && Math.abs(P.z - o.z) < 1 && Math.abs(P.y + .8 - o.y) < 1.4) { P.got.add(o.id); if (o.type === 'shield') P.shield = 1; else if (o.type === 'brain') P.brains = (P.brains || 0) + 1; else P[o.type] = 12; P.lastItem = o.type; P.events.push(o.type === 'brain' ? 'brain' : 'item'); }
      const cr = P.magnet > 0 ? 4.2 : .8;
      if (o.kind === 'coin' && !P.got.has(o.id) && Math.abs(P.x - o.x) < cr && Math.abs(P.z - o.z) < cr && P.y < o.y + .5 + cr - .8 && P.y + PHYS.h > o.y - .4 - cr + .8) { P.got.add(o.id); P.coins++; P.events.push('coin'); }
      if (o.kind === 'check' && o.n > P.cp && inside(P, o)) { P.cp = o.n; P.events.push('check'); }
      if (o.kind === 'goal' && inside(P, o)) { P.done = true; P.events.push('goal'); }
    }
    if (P.y < W.killY) return die(P, W);
    return P;
  }
  const guard = P => { if (!P.shield) return false; P.shield = 0; P.inv = 1.2; P.events.push('shield'); return true; };
  function hazard(W, P, o, D) {
    const dx = P.x - o.x, dz = P.z - o.z, d = Math.hypot(dx, dz);
    if (o.type === 'cannon') { if (d < .8 && Math.abs(P.y - o.y) < 1.2 && !P.fly) { const vy = 21, T = (vy + Math.sqrt(Math.max(1, vy * vy - 2 * PHYS.grav * (o.ty - o.y)))) / PHYS.grav; P.x = o.x; P.z = o.z; P.y = o.y + .1; P.vy = vy; P.vx = (o.tx - o.x) / T; P.vz = (o.tz - o.z) / T; P.fly = o; P.moon = 0; P.dash = 0; P.bounced = true; P.ground = null; P.yaw = Math.atan2(P.vx, P.vz); P.events.push('cannon'); } return; }
    if (o.type === 'tele') { if (d < .75 && Math.abs(P.y - o.y) < 1.4) { P.x = o.tx; P.y = o.ty + .3; P.z = o.tz; P.vy = 2; P.ground = null; P.events.push('tele'); } return; }
    if (o.type === 'bump') { if (d < o.r + PHYS.hw && P.y < o.y + 1.4 && P.y > o.y - .5) { const q = d || 1; P.vx = dx / q * 8; P.vz = dz / q * 8; P.vy = 5.5; P.ground = null; o.hitT = W.t; P.events.push('bump'); } return; }
    if (P.inv > 0 || !hazHit(o, P.x, P.y, P.z, W.t)) return;
    if (D.killSpin && !guard(P)) return 'die';
    if (o.type === 'press') { P.x -= o.fx * (o.hl + 1 + dx * o.fx + dz * o.fz); P.z -= o.fz * (o.hl + 1 + dx * o.fx + dz * o.fz); }
    P.vx = -o.fx * 6; P.vz = -o.fz * 6; P.vy = 4.5; P.ground = null; P.inv = .8; P.events.push('knock');
  }
  // kleine Stufen (bis 0,45) werden automatisch erstiegen
  const stepUp = (P, o) => { const top = o.y + o.h / 2; if (top - P.y > 0 && top - P.y <= .45 && P.vy <= .5) { P.y = top; P.vy = 0; return true; } return false; };
  const hit = (P, o) => Math.abs(P.x - o.x) < o.w / 2 + PHYS.hw && Math.abs(P.z - o.z) < o.d / 2 + PHYS.hw && P.y < o.y + o.h / 2 - 1e-4 && P.y + PHYS.h > o.y - o.h / 2 + 1e-4;
  const inside = (P, o) => Math.abs(P.x - o.x) < o.w / 2 && Math.abs(P.z - o.z) < o.d / 2 && P.y < o.y + o.h / 2 && P.y + PHYS.h > o.y - o.h / 2;
  function die(P, W) { P.dead = .9; P.deaths++; P.vx = P.vy = P.vz = 0; P.ground = null; P.events.push('die'); return P; }

  /* ---------- Computer-Läufer ---------- */
  // Rennen: Läufer folgt der Route mit echter Physik; je Stärke etwas langsamer/ungenauer. Fehlt der Sprung, fällt er wie alle.
  function botInput(W, P, skill, r) {
    const R = W.route; if (!R.length) return { mx: 0, mz: 0, jump: false };
    if (P.wi === undefined) P.wi = nearestRoute(W, P);
    if (P.dead > 0) { P.wi = nearestRoute(W, P); P.wait = r ? r() * 1.6 : 0; P.still = 0; return { mx: 0, mz: 0, jump: false }; }
    if (P.wait > 0 && P.ground) { P.wait -= 1 / 60; return { mx: 0, mz: 0, jump: false }; }   // nach einem Sturz nicht immer im selben Takt loslaufen
    if (P.wi !== P.lastWi) { P.lastWi = P.wi; P.still = 0; } P.still = (P.still || 0) + 1 / 60; const bored = P.still > 9;
    const cw = R[P.wi]; if (cw.ob && cw.ob.sib && P.ground && !cw.ob.sib.includes(P.ground)) { P.gon = cw.ob.sib.reduce((a, b) => Math.hypot(a.x - P.x, a.z - P.z) < Math.hypot(b.x - P.x, b.z - P.z) ? a : b); }
    const tgt = w => w.ob && w.ob.sib && P.gon && w.ob.sib.includes(P.gon) ? { x: P.gon.x, y: P.gon.y + P.gon.h / 2, z: P.gon.z } : w.ob ? { x: w.ob.x, y: w.ob.y + w.ob.h / 2, z: w.ob.z } : w;
    // Wegpunkt erreicht (auf der richtigen Plattform stehend) → weiter
    const bounced = P.events && P.events.includes('bounce'); if (P.events && (P.events.includes('cannon') || P.events.includes('tele'))) P.wi = Math.min(R.length - 1, P.wi + 1);
    for (let k = 0; k < 3 && P.wi < R.length - 1; k++) { const w = tgt(R[P.wi]); if (Math.hypot(w.x - P.x, w.z - P.z) < (R[P.wi].ob ? 1.2 : .9) && Math.abs(w.y - P.y) < 1.2 && (P.ground || bounced) && (!R[P.wi].ob || P.ground === R[P.wi].ob || (R[P.wi].ob.sib || []).includes(P.ground))) P.wi++; else break; }
    const W0 = R[P.wi], w = tgt(W0), dx = w.x - P.x, dz = w.z - P.z, d = Math.hypot(dx, dz) || 1, sp = [.74, .87, .97][skill] * (P.slow || 1);
    let jump = false, f = sp;
    if (!P.ground) {
      // in der Luft: so steuern, dass die Landung auf dem Ziel liegt
      if (P.fly) return { mx: 0, mz: 0, jump: true }; const g = PHYS.grav, dy = P.y - w.y, disc = P.vy * P.vy + 2 * g * dy, tl = disc > 0 ? (P.vy + Math.sqrt(disc)) / g : .3;
      f = Math.min(sp, d / Math.max(.08, tl) / PHYS.speed / (P.boostT > 0 ? 1.7 : 1)); if (P.vy > 0) jump = true;
      for (const o of W.dyn) if (o.kind === 'spin' && Math.hypot(P.x - o.x, P.z - o.z) < o.len + 1) f = sp;
    } else {
      // Lücke vor dem Ziel? → an der Kante springen (oder auf die bewegte Plattform warten)
      const e = edgeDist(W, P, dx / d, dz / d), reach = 5.0 + (w.y < P.y ? 1.5 : 0) - Math.max(0, w.y - P.y) * .35 + (W0.hs || .5) * .8 + (P.boostT > 0 || P.ground.kind === 'boost' ? 4.4 : 0), blk = W0.ob && W0.ob.kind === 'blink' ? W0.ob : null, tooHigh = w.y - P.y > ((W0.ob && W0.ob.move && W0.ob.move.ax === 'y') || (P.ground.move && P.ground.move.ax === 'y') ? 1.6 : 2.2) || (W0.ob && W0.ob.sib && d > 3.7) || (blk && (blinkC(blk, W.t + .42) > blk.on - .06)) || (W0.ob && W0.ob.move && W0.ob.move.ax === 'y' && P.y - w.y > 1.6);
      if (e < d - .25 && e < (P.boostT > 0 ? .7 : .45)) { if (d < reach && !tooHigh) jump = true; else f = 0; }
      else if (P.ground.kind === 'fall' && P.ground.trig > .2 && d < reach) jump = true;
      else if (w.y > P.y + .9 && d < 3 && !tooHigh) jump = true;
      if (W0.ob && (d > reach || tooHigh) && e < .9) f = 0;
      // Drehbalken: Treffer vorausberechnen (eigene Bewegung + Drehung) → im richtigen Moment springen oder draußen warten
      const vx = dx / d * f * PHYS.speed, vz = dz / d * f * PHYS.speed;
      // Pendel, Presse, Laser, Kugeln: Laufen, Stehen und Springen vorausberechnen und das Sichere nehmen
      if (!jump) { const Z = W.dyn.filter(o => o.kind === 'haz' && !TRIG.has(o.type) && Math.abs(P.y - o.y) < 3 && Math.hypot(P.x - o.x, P.z - o.z) < 13); if (Z.length && !(bored && P.still % 3 < 1)) { const v = sp * PHYS.speed, ux = dx / d, uz = dz / d, go = safeT(Z, P, vx, vz, false, W.t);
        if (go < .55) { let best = go, act = null; const tryA = (a, q) => { if (q > best + .08) { best = q; act = a; } };
          tryA([1, 0, 1], go < .4 ? safeT(Z, P, ux * v, uz * v, true, W.t) : 0); tryA([0, 0, 0], safeT(Z, P, 0, 0, false, W.t));
          if (best < .9) for (const sg of [1, -1]) if (edgeDist(W, P, -uz * sg, ux * sg) > 1) tryA([0, sg, 0], safeT(Z, P, -uz * sg * v, ux * sg * v, false, W.t));
          if (best < .9) { tryA([0, 0, 1], safeT(Z, P, 0, 0, true, W.t)); if (edgeDist(W, P, -ux, -uz) > 1) tryA([-1, 0, 0], safeT(Z, P, -ux * v, -uz * v, false, W.t)); }
          if (act) { if (act[1]) return { mx: -uz * act[1] * sp, mz: ux * act[1] * sp, jump: false }; f = act[0] * sp; if (act[2]) jump = true; } } } }
      for (const o of W.dyn) if (o.kind === 'spin' && !o.high && Math.abs(P.y - o.y) < .8) { const th = spinHit(o, P.x, P.z, vx, vz, W.t, 1.2); if (th === null) continue; const out = Math.hypot(P.x - o.x, P.z - o.z) > o.len + .6;
        if (th >= .08 && th <= .3) jump = true; else if (th < .08) { jump = true; } else if (out && th < .55) f = 0; }
    }
    return { mx: dx / d * f, mz: dz / d * f, jump };
  }
  const TRIG = new Set(['cannon', 'tele', 'bump']);
  // Zeit bis zum ersten Treffer (höchstens 1,2 s) bei gleichmäßigem Laufen bzw. Sprung
  function safeT(Z, P, vx, vz, jp, t0) { for (let u = 0; u < 1.2; u += .05) { const y = jp ? Math.max(P.y, P.y + PHYS.jump * u - PHYS.grav * u * u / 2) : P.y; for (const o of Z) if (hazHit(o, P.x + vx * u, y, P.z + vz * u, t0 + u, .15)) return u; } return 1.2; }
  // Wie weit trägt der Boden noch in Laufrichtung? (alle Flächen in Fußhöhe zählen, auch überlappende)
  function edgeDist(W, P, ux, uz) { near(W, P.x, P.z, tmp2); for (let t = 0; t <= 3; t += .15) { const x = P.x + ux * t, z = P.z + uz * t; let ok = false; for (const o of tmp2) if (solid(o) && o.kind !== 'kill' && Math.abs(o.y + o.h / 2 - P.y) < .15 && Math.abs(x - o.x) < o.w / 2 + .2 && Math.abs(z - o.z) < o.d / 2 + .2) { ok = true; break; } if (!ok) return t; } return 3; }
  const tmp2 = [];
  function spinHit(o, x, z, vx, vz, t0, horizon) { for (let tau = 0; tau <= horizon; tau += .04) { const a = o.own ? o.ang + tau * o.sp : (t0 + tau) * o.sp + o.ph, ca = Math.cos(a), sa = Math.sin(a), dx = x + vx * tau - o.x, dz = z + vz * tau - o.z; for (const sg of [1, -1]) { const q = Math.max(0, Math.min(o.len, (dx * ca + dz * sa) * sg)); if (Math.hypot(dx - ca * q * sg, dz - sa * q * sg) < o.r + PHYS.hw + .12) return tau; } } return null; }
  function nearestRoute(W, P) { let b = 0, bd = 1e9; const c = W.cps.find(c => c.n === P.cp) || W.cps[0]; W.route.forEach((w, i) => { const d = Math.hypot(w.x - c.x, w.z - c.z) + Math.abs(w.y - c.y) * 2; if (d < bd) { bd = d; b = i; } }); return b; }
  // Lava-Fliesen: Computer sucht die nächste sichere Fliese
  function lavaBot(W, P, r) {
    const tiles = W.objs.filter(o => o.kind === 'tile' && o.state === 0 && Math.abs(o.y + o.h / 2 - P.y) < 1.5); if (!tiles.length) return { mx: 0, mz: 0, jump: false };
    if (!P.tgt || P.tgt.state !== 0 || !tiles.includes(P.tgt) || r() < .01) { let best = null, bd = 1e9; for (const t of tiles) { const d = Math.hypot(t.x - P.x, t.z - P.z), nb = tiles.filter(u => Math.abs(u.gi - t.gi) + Math.abs(u.gj - t.gj) === 1).length, sc = Math.abs(d - 2.4) - nb * .6 + r() * 1.5; if (d > 1 && sc < bd) { bd = sc; best = t; } } P.tgt = best || tiles[0]; }
    const dx = P.tgt.x - P.x, dz = P.tgt.z - P.z, d = Math.hypot(dx, dz) || 1;
    // Loch voraus → springen
    const ax = P.x + dx / d * 1.1, az = P.z + dz / d * 1.1, under = W.objs.find(o => o.kind === 'tile' && Math.abs(o.x - ax) < o.w / 2 && Math.abs(o.z - az) < o.d / 2 && o.state < 2);
    return { mx: d > .3 ? dx / d * .8 : 0, mz: d > .3 ? dz / d * .8 : 0, jump: !under && !!P.ground };
  }
  // Giostra: Computer springt über den unteren Balken; je Stärke verschätzt er sich ab und zu
  function giostraBot(W, P, skill, r) {
    if (!P.tgt || r() < .008 || Math.hypot(P.tgt.x, P.tgt.z) > (W.lim || 5)) { const a = r() * PI2, q = 2 + r() * 2.4; P.tgt = { x: Math.cos(a) * q, z: Math.sin(a) * q }; }
    const dx = P.tgt.x - P.x, dz = P.tgt.z - P.z, d = Math.hypot(dx, dz) || 1, f = d > .4 ? .5 : 0, th = P.ground ? spinHit(W.low, P.x, P.z, dx / d * f * PHYS.speed, dz / d * f * PHYS.speed, 0, .5) : null;
    if (th !== null && P.think === undefined) P.think = r() < [.2, .13, .08][skill] * Math.abs(W.low.sp) ? 1 : 0; if (th === null) P.think = undefined;
    return { mx: dx / d * f, mz: dz / d * f, jump: !P.ground ? P.vy > 0 && P.air < .12 : th !== null && th < .2 && !P.think };
  }
  // Fuga: Der Verfolger rollt die Route entlang; holt er dich ein, zählt es als Sturz und er fällt zurück
  function chaser(W, D) { const R = W.route, cum = [0]; for (let i = 1; i < R.length; i++) cum.push(cum[i - 1] + Math.hypot(R[i].x - R[i - 1].x, R[i].z - R[i - 1].z)); return { s: -10 - Math.hypot(R[0].x - W.cps[0].x, R[0].z - W.cps[0].z), cum, len: cum[cum.length - 1], v: 3.1 * Math.sqrt(D.move) + (D.gap - .55) }; }
  function chasePos(W, c) { const R = W.route, s = Math.max(0, c.s); let i = 1; while (i < R.length - 1 && c.cum[i] < s) i++; const a = R[i - 1], b = R[i], u = Math.min(1, (s - c.cum[i - 1]) / Math.max(.01, c.cum[i] - c.cum[i - 1])); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u + Math.min(0, c.s), yaw: Math.atan2(b.x - a.x, b.z - a.z) }; }
  function chaseTick(W, c, P, pi, dt) { const ps = c.cum[Math.min(pi, c.cum.length - 1)] || 0, gap = ps - c.s; c.gap = gap; if (P.dead > 0) return false; c.s += (gap > 26 ? c.v * 1.9 : c.v) * dt; if (gap < 1.2 && c.s > 0 && !(P.inv > 0)) { c.s = Math.max(-16, ps - 24); if (guard(P)) return false; die(P, W); return true; } return false; }

  // Fliesen nach und nach zum Wackeln bringen
  function lavaTick(W, dt, r, rate) {  W.lt = (W.lt || 0) - dt; if (W.lt > 0) return null; W.lt = rate; const live = W.objs.filter(o => o.kind === 'tile' && o.state === 0); if (!live.length) return null; const t = live[(r() * live.length) | 0]; t.state = 1; t.timer = 1.2; return t; }

  // Test-Hilfe: Start + ein Segment + Ziel
  function mini(seg, diff, seed, k) { const D = DIFF[diff] || DIFF.normale, r = rng(seed), B = builder(); B.box(0, 0, 0, 8, 1, 10); B.cps.push({ n: 0, x: 0, y: .02, z: 0, hd: 0 }); B.adv(5); B.seg = seg; SEG[seg](B, r, D, k === undefined ? .7 : k); B.seg = 'plate'; PLATE(B, 3); B.box(3, 0, 0, 8, 1, 6); const [x, z] = B.at(3, 0); B.objs.push({ id: ++B.id, kind: 'goal', x, y: B.y + 1.2, z, w: 7, h: 2.4, d: 5 }); B.way(3, 0, 0, false); return finish(B, { mode: 'mini' }); }
  return { _mini: mini, DIFF, PHYS, WORLDS, COURSES, POOLS, SHAPES, SEG, SEGS, rng, obby, lavaFloor, giostra, giostraTick, giostraBot, chaser, chasePos, chaseTick, hazPos, pressH, laserOn, blinkC, tower, prep, worldStep, newPlayer, respawn, step, botInput, lavaBot, lavaTick, near };
})();
if (typeof module !== 'undefined') module.exports = BRCore;
