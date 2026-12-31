'use strict';
/* Bunte Insel – Fahrzeuge (Auto, Motorrad, Polizei, Krankenwagen, Feuerwehr, Bus, Traktor, Eiswagen) und der Zug */
BI.VEH = {
  car:       { name: 'Auto', icon: '🚗', max: 22, rev: 7, acc: 11, brake: 24, drag: 5, turn: 1.9, kind: 'car', horn: 'car', cols: [-1.2, 1.2], r: 1.05, cam: 9 },
  taxi:      { name: 'Taxi', icon: '🚕', max: 24, rev: 7, acc: 12, brake: 24, drag: 5, turn: 1.9, kind: 'car', horn: 'car', cols: [-1.2, 1.2], r: 1.05, cam: 9 },
  bumper:    { name: 'Autoscooter', icon: '🚗', max: 9, rev: 4, acc: 9, brake: 20, drag: 4, turn: 2.6, kind: 'car', horn: 'bell', cols: [-.9, .9], r: .95, cam: 7 },
  bike:      { name: 'Motorrad', icon: '🏍️', max: 28, rev: 4, acc: 15, brake: 22, drag: 5, turn: 2.3, kind: 'bike', horn: 'bike', cols: [-.5, .5], r: .5, open: true, cam: 7 },
  police:    { name: 'Polizeiauto', icon: '🚓', max: 27, rev: 7, acc: 13, brake: 24, drag: 5, turn: 1.9, kind: 'car', horn: 'car', siren: 'police', cols: [-1.2, 1.2], r: 1.05, cam: 9 },
  ambulance: { name: 'Krankenwagen', icon: '🚑', max: 24, rev: 6, acc: 10, brake: 22, drag: 5, turn: 1.7, kind: 'car', horn: 'truck', siren: 'ambulance', cols: [-1.5, 1.5], r: 1.2, cam: 10.5 },
  fire:      { name: 'Feuerwehr', icon: '🚒', max: 19, rev: 5, acc: 8, brake: 20, drag: 5, turn: 1.4, kind: 'car', horn: 'truck', siren: 'fire', water: true, cols: [-2.2, 0, 2.2], r: 1.4, cam: 12 },
  bus:       { name: 'Bus', icon: '🚌', max: 17, rev: 6, acc: 8.5, brake: 22, drag: 4, turn: 1.8, kind: 'car', horn: 'bus', cols: [-2.6, 0, 2.6], r: 1.3, cam: 13 },
  tractor:   { name: 'Traktor', icon: '🚜', max: 10, rev: 4, acc: 5, brake: 14, drag: 4, turn: 1.5, kind: 'tractor', horn: 'tractor', open: true, offroad: 1, cols: [-.8, 1], r: 1.2, cam: 8, mow: 2.2 },
  combine:   { name: 'Mähdrescher', icon: '🌾', max: 8, rev: 3, acc: 4, brake: 12, drag: 4, turn: 1.2, kind: 'tractor', horn: 'tractor', offroad: 1, cols: [-1.8, 0, 1.8], r: 1.8, cam: 12, mow: 3.4 },
  bicycle:   { name: 'Fahrrad', icon: '🚲', max: 9, rev: 2.5, acc: 6, brake: 14, drag: 4, turn: 2.4, kind: 'cycle', horn: 'bell', cols: [-.35, .35], r: .45, open: true, cam: 6 },
  scooter:   { name: 'Tretroller', icon: '🛴', max: 7, rev: 2, acc: 7, brake: 14, drag: 4, turn: 2.6, kind: 'cycle', horn: 'bell', cols: [-.3, .3], r: .4, open: true, cam: 5.5 },
  rollator:  { name: 'Rollator', icon: '🦽', max: 7.5, rev: 3, acc: 8, brake: 14, drag: 4, turn: 2.3, kind: 'cycle', horn: 'bell', cols: [-.4, .4], r: .6, open: true, cam: 6, stand: true, wheelie: true, turboK: 2.6 },
  skate:     { name: 'Skateboard', icon: '🛹', max: 12, rev: 3, acc: 9, brake: 14, drag: 3.5, turn: 2.7, kind: 'cycle', horn: 'bell', cols: [-.3, .3], r: .4, open: true, cam: 5.5 },
  mower:     { name: 'Aufsitzmäher', icon: '🌿', max: 9, rev: 4, acc: 6, brake: 14, drag: 4, turn: 2.1, kind: 'bike', horn: 'bike', open: true, offroad: 1, cols: [-.5, .5], r: .8, cam: 6, mow: 1.5 },
  rc:        { name: 'RC-Auto', icon: '🏎️', max: 15, rev: 5, acc: 16, brake: 24, drag: 6, turn: 2.8, kind: 'bike', horn: 'bike', cols: [-.42, .42], r: .42, cam: 4.2, scale: .36, remote: true },
  boat:      { name: 'Segelboot', icon: '⛵', max: 14, rev: 3.5, acc: 4.5, brake: 7, drag: 1.6, turn: 1.3, kind: 'tractor', horn: 'bus', boat: true, open: true, cols: [-1, 1], r: 1.3, cam: 11 },
  rcheli:    { name: 'RC-Hubschrauber', icon: '🚁', max: 16, rev: 5, turn: 2.4, kind: 'heli', horn: 'bike', fly: true, remote: true, cols: [0], r: .5, cam: 5, scale: .3 },
  heli:      { name: 'Hubschrauber', icon: '🚁', max: 30, rev: 8, turn: 1.7, kind: 'heli', horn: 'bike', fly: true, cols: [0], r: 1.7, cam: 15 },
  keymobil:  { name: 'Schlüsselschwert-Mobil', icon: '🗝️', max: 30, rev: 8, turn: 2.1, kind: 'heli', horn: 'bike', fly: true, open: true, stand: true, cols: [0], r: 1.3, cam: 10 },
  wolke:     { name: 'Goldene Flugwolke', icon: '☁️', max: 26, rev: 7, turn: 2.2, kind: 'heli', horn: 'bike', fly: true, open: true, stand: true, cols: [0], r: 1.3, cam: 10 },
  drake:     { name: 'Reit-Drache Zündel', icon: '🐲', max: 26, rev: 6, turn: 1.9, kind: 'heli', horn: 'bike', fly: true, open: true, drake: true, cols: [0], r: 1.7, cam: 13 },
  pupmobil:  { name: 'Fellnasen-Mobil', icon: '🐕', max: 26, rev: 7, acc: 13, brake: 24, drag: 5, turn: 1.9, kind: 'car', horn: 'car', bark: true, siren: 'pup', cols: [-1.2, 1.2], r: 1.1, cam: 9.5 },
  wannenmobil: { name: 'Wannen-Mobil', icon: '🛁', max: 24, rev: 6, acc: 12, brake: 22, drag: 5, turn: 2.0, kind: 'car', horn: 'bike', cols: [-1.1, 1.1], r: 1.4, cam: 9.5 },
  gleiter:   { name: 'Aqua-Gleiter', icon: '🛸', max: 24, rev: 6, acc: 12, brake: 22, drag: 5, turn: 2.1, kind: 'car', horn: 'bike', hover: true, cols: [-1, 1], r: 1.3, cam: 9 },
  floss:     { name: 'Floß (Wunsch-Insel)', icon: '🛶', max: 8, rev: 2.5, acc: 3.5, brake: 6, drag: 1.4, turn: 1.4, kind: 'tractor', horn: 'bike', boat: true, raft: true, open: true, cols: [0], r: 1.6, cam: 9 },
  funkenballon: { name: 'Funken-Ballon (Heißluftballon)', icon: '🎈', max: 14, rev: 5, turn: 1.3, kind: 'heli', horn: 'bus', fly: true, airship: true, cols: [0], r: 2.6, cam: 16 },
  nautilux:  { name: 'Nautilux (Luftschiff)', icon: '🚢', max: 20, rev: 6, turn: 1.35, kind: 'heli', horn: 'bus', fly: true, airship: true, cols: [0], r: 3.2, cam: 17 },
  limo:      { name: 'Limousine', icon: '🚘', max: 26, rev: 6, acc: 9, brake: 22, drag: 5, turn: 1.55, kind: 'car', horn: 'car', cols: [-2.7, 0, 2.7], r: 1.15, cam: 11 },
  bobby:     { name: 'Rutschauto', icon: '🧸', max: 9, rev: 3, acc: 7, brake: 14, drag: 4, turn: 2.4, kind: 'cycle', horn: 'bell', cols: [-.55, .55], r: .62, open: true, cam: 6 },
  kart:      { name: 'Flitzer-Kart (Hüpfland)', icon: '🏎️', max: 20, rev: 6, acc: 14, brake: 26, drag: 5, turn: 2.5, kind: 'bike', horn: 'bike', open: true, offroad: 1, kart: true, cols: [-.7, .7], r: .85, cam: 7.5 },
  dino:      { name: 'Dino Tupfi (Hüpfland)', icon: '🦕', max: 14, rev: 4, acc: 10, brake: 18, drag: 5, turn: 2.6, kind: 'cycle', horn: 'bell', open: true, offroad: 1, dino: true, cols: [-.8, .8], r: .9, cam: 8.5 },
  ice:       { name: 'Eiswagen', icon: '🍦', max: 18, rev: 6, acc: 9, brake: 20, drag: 5, turn: 1.8, kind: 'car', horn: 'melody', cols: [-1.4, 1.4], r: 1.15, cam: 9.5 },
  kiRoadster: { name: 'Ki-Blitz-Roadster', icon: '🏎️', max: 29, rev: 8, acc: 15, brake: 26, drag: 5, turn: 2.2, kind: 'car', horn: 'bike', cols: [-1.2, 1.2], r: 1.05, cam: 9 },
  runeCoupe: { name: 'Runen-Duell-Coupé', icon: '🚘', max: 27, rev: 7, acc: 13, brake: 25, drag: 5, turn: 2.1, kind: 'car', horn: 'car', cols: [-1.2, 1.2], r: 1.05, cam: 9 },
  dataBuggy: { name: 'Datenhain-Buggy', icon: '🛻', max: 25, rev: 7, acc: 14, brake: 24, drag: 5, turn: 2.3, kind: 'car', horn: 'truck', offroad: 1, cols: [-1.2, 1.2], r: 1.1, cam: 9 }

};
BI.headMat = new THREE.MeshBasicMaterial({ color: 0xfff6d0 });
BI.tailMat = new THREE.MeshBasicMaterial({ color: 0xa02020 });

(function () {
  const GLASS = 0xa8dcff, DARK = 0x2b2f3a, SILVER = 0xc9ced6, wheelGeos = {};
  function wheelGeo(r, w) {
    const key = r + '|' + w; if (wheelGeos[key]) return wheelGeos[key];
    const b = new BI.Batch(1); b.cyl(0, -w / 2, 0, r, r, w, 0x23262d, 12, 0, 0, Math.PI / 2); b.cyl(0, -(w + .06) / 2, 0, r * .55, r * .55, w + .06, 0xd6dae2, 8, 0, 0, Math.PI / 2);
    return wheelGeos[key] = b.mesh(BI.mat()).geometry;
  }
  function addBox(m, x, y, z, w, h, d, mat) { const mm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); mm.position.set(x, y, z); m.add(mm); return mm; }
  const horiz = (b, x, y, z, r, len, color, seg = 10) => b.cyl(x, y - len / 2, z, r, r, len, color, seg, Math.PI / 2); // Zylinder entlang z, Mitte (x,y,z)

  const MODELS = {
    car(b, o) {
      const c = o.color || 0xe8453c;
      b.box(0, .25, 0, 1.9, .55, 4.2, c); b.box(0, .8, -.15, 1.62, .62, 2.3, c); b.box(0, .86, -.15, 1.66, .42, 2.1, GLASS);
      for (const z of [-1.15, .85]) for (const x of [-.82, .82]) b.box(x, .8, z, .1, .62, .12, c);
      b.box(0, 1.38, -.15, 1.5, .08, 2.2, c); b.box(0, .2, 2.05, 1.8, .3, .2, DARK); b.box(0, .2, -2.05, 1.8, .3, .2, DARK);
      // Kontur, Scheibenrahmen, Türgriffe und Rücklichter.
      for (const side of [-1, 1]) {
        b.box(side * .965, .55, 0, .035, .045, 3.75, 0xe3e8e5);
        b.box(side * .85, .81, 1.38, .15, .2, .3, 0x374754);
        b.box(side * .835, 1.08, -.15, .035, .37, .065, c);
        for (const z of [-.8, .7]) b.box(side * .99, .7, z, .045, .06, .26, 0xe8edf2);
        b.box(side * .67, .53, -2.12, .4, .2, .07, 0xe64b50);
        b.box(side * .67, .56, 2.12, .35, .17, .07, 0xffe8ae);
      }
      b.box(0, .32, 2.12, .88, .09, .05, 0xd3dedc);
      b.box(0, .32, -2.12, .72, .09, .05, 0xd3dedc);
      return { wheels: [[.95, .38, 1.3, .38, .26, 1], [-.95, .38, 1.3, .38, .26, 1], [.95, .38, -1.3, .38, .26, 0], [-.95, .38, -1.3, .38, .26, 0]], head: [[-.65, .55, 2.1], [.65, .55, 2.1]], tail: [[-.65, .6, -2.1], [.65, .6, -2.1]] };
    },
    limo(b, o) { /* Stretch-Limousine: lang, glänzend, getönte Scheiben, Chromleisten, Tür-Linien */
      const c = o.color || 0x1c1f2a, CH = 0xe8ecf4;
      b.box(0, .3, 0, 1.95, .62, 7.6, c); b.box(0, .86, -.3, 1.7, .5, 5.8, c); b.box(0, .92, -.3, 1.74, .38, 5.6, 0x2a3550);
      b.box(0, 1.34, -.3, 1.6, .08, 5.7, c); b.box(0, .66, 0, 2.0, .06, 7.4, CH); b.box(0, .2, 3.75, 1.85, .3, .2, DARK); b.box(0, .2, -3.75, 1.85, .3, .2, DARK);
      for (const z of [-2.6, -.6, 1.4]) for (const sd of [-1, 1]) b.box(sd * .98, .62, z, .03, .56, .03, 0x0e0f14);
      for (const sd of [-1, 1]) b.box(sd * .98, 1.0, .4, .04, .34, 1.2, 0x2a3550);
      b.box(0, .42, 3.82, 1.0, .3, .06, CH); b.box(0, 1.0, 2.4, 1.5, .05, .8, 0x2a3550); b.cyl(0, 1.0, 3.4, .06, .06, .3, CH, 6); b.sph(0, 1.38, 3.4, .1, CH, 1);
      return { wheels: [[.95, .38, 2.5, .38, .26, 1], [-.95, .38, 2.5, .38, .26, 1], [.95, .38, -2.5, .38, .26, 0], [-.95, .38, -2.5, .38, .26, 0]], head: [[-.65, .55, 3.82], [.65, .55, 3.82]], tail: [[-.65, .6, -3.82], [.65, .6, -3.82]] };
    },
    taxi(b) { /* gelb mit schwarz-weißem Schachbrett-Streifen und leuchtendem TAXI-Schild auf dem Dach – sofort erkennbar */
      const o = MODELS.car(b, { color: 0xffcc1f });
      for (let i = 0; i < 9; i++) { const c = i % 2 ? 0x1a1a1a : 0xffffff; for (const s of [-1, 1]) b.box(s * .96, .42, -1.9 + i * .44, .03, .12, .22, c); }
      b.box(0, 1.55, -.15, .9, .22, .36, 0xfffbe0); b.box(0, 1.5, -.15, .5, .12, .3, 0x1a1a1a); b.box(0, 1.69, -.15, .84, .04, .3, 0x1a1a1a);
      b.box(0, 1.56, .04, .8, .12, .02, 0x1a1a1a); b.box(0, 1.56, -.34, .8, .12, .02, 0x1a1a1a);
      return o;
    },
    bumper(b, o) { /* runder Scooter mit Gummiring und Stromstange */
      const c = o.color || 0xff5a5a; b.cyl(0, .18, 0, 1.0, 1.05, .35, 0x2b2f3a, 14); b.cyl(0, .5, 0, .85, 1.0, .5, c, 14); b.cyl(0, 1.0, 0, .55, .75, .25, 0xffffff, 14); b.box(0, 1.2, -.1, .9, .35, .5, c); b.cyl(-.0, 1.2, -.5, .05, .05, 1.6, 0x555a66, 5); b.sph(0, 2.85, -.5, .12, 0xffd23f, 1);
      return { wheels: [[.5, .22, .6, .22, .16, 1], [-.5, .22, .6, .22, .16, 1], [.5, .22, -.6, .22, .16, 0], [-.5, .22, -.6, .22, .16, 0]], head: [[-.35, .65, .95], [.35, .65, .95]], tail: [] };
    },
    police(b) {
      const o = MODELS.car(b, { color: 0xf4f6fa });
      b.box(0, .45, 0, 1.94, .16, 4.0, 0x2f5fd0); b.box(0, .6, 1.5, 1.94, .02, .9, 0x23262d); b.box(0, 1.46, -.15, 1.1, .14, .4, DARK);
      b.box(0, 1.15, 1.18, 1.6, .02, .02, 0x2f5fd0);
      o.beacons = [[-.38, 1.62, -.15, 0xff2020], [.38, 1.62, -.15, 0x2060ff]]; return o;
    },
    pupmobil(b) { // Fellnasen-Mobil: blauer Streifenwagen mit Hundegesicht (Schnauze, Nase, Augen), Schlappohren, Wedelschwanz und dreifarbigem Lichtbalken (Polizei + Feuerwehr + Rettung)
      const o = MODELS.car(b, { color: 0x2d6be0 }), FUR = 0xc89a5a, EAR = 0x5a3a20;
      b.box(0, .47, 0, 1.94, .1, 4.0, 0xffffff); b.box(0, .5, 1.78, .96, .36, .74, 0xf3e3c3); b.box(0, .72, 1.98, .5, .22, .4, FUR); b.sph(0, .8, 2.22, .2, 0x15151a, 1, 1.1, .8, .8);
      for (const x of [-.5, .5]) { b.sph(x, .74, 1.15, .24, 0xffffff, 1, 1, .8, .5); b.sph(x, .77, 1.3, .12, 0x1f1f26, 1); b.sph(x + (x > 0 ? .03 : -.03), .82, 1.4, .04, 0xffffff, 1); }
      for (const x of [-.95, .95]) { b.box(x, 1.2, .55, .12, .72, .55, EAR, 0, 0, x > 0 ? -.18 : .18); b.box(x * .98, .8, .4, .06, .24, .5, 0xffffff); }
      b.box(0, 1.0, -2.3, .22, .22, .8, EAR, 0, -.7); b.sph(0, 1.38, -2.62, .17, 0xf3e3c3, 1);
      b.box(0, 1.5, -.15, 1.3, .12, .5, DARK); b.box(-.42, 1.62, -.15, .42, .18, .42, 0xff2a2a); b.box(0, 1.62, -.15, .42, .18, .42, 0xffa31a); b.box(.42, 1.62, -.15, .42, .18, .42, 0x2a6aff);
      for (const s of [-1, 1]) b.sph(s * .98, .85, -.5, .2, 0xffe14a, 1, .3, 1, 1);
      o.beacons = [[-.42, 1.82, -.15, 0xff2020], [0, 1.82, -.15, 0xffa020], [.42, 1.82, -.15, 0x2060ff]]; return o;
    },
    wannenmobil(b) { // Wannen-Mobil (Meeresmann & Napfschnecken-Bub): rosa-weiße Badewanne auf Rädern mit Gummiente, Sehrohr, Heckflosse und Wellen-Streifen
      const WH = 0xf4f8ff, PK = 0xff8fc8, BL = 0x4da3ff;
      b.box(0, .5, 0, 1.9, .55, 3.6, WH); b.box(0, .9, 0, 1.7, .3, 3.4, WH); b.box(0, .62, 1.9, 1.6, .5, .5, WH); b.sph(0, .75, 1.82, .95, WH, 1, .95, .55, .55); b.sph(0, .72, -1.8, .95, WH, 1, .95, .55, .55);
      b.box(0, 1.04, 0, 1.4, .06, 3.0, BL); for (let i = 0; i < 4; i++) b.box(0, 1.1, -1.1 + i * .75, 1.2, .05, .22, 0xbfeaff);
      b.box(0, .6, 0, 1.96, .1, 3.62, PK); b.box(0, .98, 0, 1.76, .06, 3.46, PK);
      b.sph(0, 1.55, 1.3, .36, 0xffe14a, 1, 1, .9, 1); b.sph(0, 1.95, 1.4, .24, 0xffe14a, 1); b.cone(0, 1.92, 1.62, .1, .22, 0xff8a1f, 5); b.sph(-.1, 2.0, 1.55, .04, 0x222222, 0); b.sph(.1, 2.0, 1.55, .04, 0x222222, 0);
      b.cyl(.55, 1.1, -.9, .07, .07, 1.5, 0x8a96a8, 6); b.box(.55, 2.5, -.7, .12, .12, .5, 0x8a96a8); b.sph(.55, 2.5, -.46, .09, 0x9fe3ff, 0);
      b.box(0, 1.2, -1.95, .1, .9, 1.2, PK, 0, 0, 0); b.box(0, 1.55, -2.1, .1, .5, .8, BL);
      for (const x of [-.85, .85]) b.box(x, .85, .6, .1, .35, 1.2, WH, 0, 0, x > 0 ? -.1 : .1);
      return { wheels: [[.95, .4, 1.15, .4, .28, 1], [-.95, .4, 1.15, .4, .28, 1], [.95, .4, -1.15, .4, .28, 0], [-.95, .4, -1.15, .4, .28, 0]], head: [[-.55, .72, 2.45], [.55, .72, 2.45]], tail: [[-.5, .6, -2.4], [.5, .6, -2.4]] };
    },
    gleiter(b) { // Aqua-Gleiter (Atlantis): schwebende Linse mit Glaskuppel, leuchtendem Schwebering und Heckflossen
      b.sph(0, .7, 0, 1.25, 0xeaf6fb, 1, .95, .42, 1.7); b.sph(0, 1.0, .35, .8, 0x7fe8ff, 1, .85, .6, 1.1); b.box(0, .55, -1.9, .12, .9, .9, 0x35d6e0); for (const x of [-.95, .95]) b.box(x, .45, -.6, .12, .35, 1.4, 0x35d6e0, 0, 0, x > 0 ? -.25 : .25);
      b.cyl(0, .06, 0, 1.15, 1.15, .1, 0x35e0ff, 18); b.cyl(0, .02, 0, 1.0, 1.0, .06, 0xffffff, 18);
      return { wheels: [], head: [[-.5, .55, 2.0], [.5, .55, 2.0]], tail: [[-.4, .6, -2.05], [.4, .6, -2.05]] };
    },
    floss(b) { // Floß (Wunsch-Insel): sechs Baumstämme, Querbalken, Seile, kleines Segel mit Stern
      for (let i = 0; i < 6; i++) b.cyl(-1.2 + i * .48, .3, 0, .23, .23, 3.4, i & 1 ? 0x9a6a3a : 0xb07a44, 8, Math.PI / 2);
      b.box(0, .62, -.9, 3.0, .12, .16, 0x6a4a2a); b.box(0, .62, .9, 3.0, .12, .16, 0x6a4a2a); for (const x of [-1.4, 1.4]) for (const z of [-.9, .9]) b.box(x, .58, z, .12, .1, .22, 0xe8d8b0);
      b.cyl(0, .6, .6, .07, .07, 3.4, 0x7a4a2a, 6); b.prism(0, 1.2, .6, 2.0, 2.4, .06, 0xfff3d6, Math.PI / 2); b.box(0, 2.0, .64, .5, .5, .04, 0xffd23f); b.box(0, 4.0, .6, .05, .3, .6, 0xff5a5a);
      b.box(.9, .65, -.2, .5, .3, .5, 0xc8903c);
      return { wheels: [], head: [[0, .55, 1.9]], tail: [[0, .55, -1.9]], seat: [0, .62, -.3] };
    },
    funkenballon(b) { // Funken-Ballon (Taschi-Land): weißer Heißluftballon in Katzenkopf-Form mit rotem F, Goldmünze, Schnurrhaaren und Weidenkorb
      const WH = 0xfff4e0, RD = 0xe8453c, GD = 0xf0c038, BK = 0x2a2230, BR = 0x9a6a3a;
      b.sph(0, 6.2, 0, 3.0, WH, 2, 1.12, 1.0, 1.0); b.cyl(0, 3.2, 0, 1.3, 2.2, 1.0, WH, 16); b.cone(-1.9, 8.4, 0, 1.0, 1.9, WH, 5); b.cone(1.9, 8.4, 0, 1.0, 1.9, WH, 5); b.cone(-1.9, 8.5, .05, .55, 1.4, 0xf0a0a0, 5); b.cone(1.9, 8.5, .05, .55, 1.4, 0xf0a0a0, 5);
      b.sph(0, 7.2, 2.7, .6, GD, 1, 1, 1.2, .3); b.sph(-1.1, 6.1, 2.75, .32, BK, 1, 1, 1.4, .4); b.sph(1.1, 6.1, 2.75, .32, BK, 1, 1, 1.4, .4); b.sph(0, 5.4, 2.95, .2, 0xd86a8a, 1);
      for (const s of [-1, 1]) for (const k of [0, 1]) b.box(s * 1.9, 5.2 - k * .35, 2.6, 1.6, .06, .08, BK, 0, 0, s * (k ? -.15 : .15));
      b.box(0, 4.6, 0, 1.4, 4.2, 1.0, RD, 0, 0, 0); b.box(0, 5.4, 0, 3.0, .5, 1.0, RD); b.box(0, 5.9, 3.0, 1.2, .08, .1, 0xffffff);
      for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) b.cyl(x, 1.4, z, .04, .04, 2.0, BR, 4, 0, 0, 0);
      b.box(0, 0, 0, 2.2, .2, 2.2, BR); for (const s of [-1, 1]) { b.box(s * 1.1, .2, 0, .15, 1.0, 2.2, BR); b.box(0, .2, s * 1.1, 2.2, 1.0, .15, BR); }
      b.cyl(0, 1.2, 0, .3, .3, 1.8, 0x555a66, 8); b.cone(0, 3.0, 0, .3, .9, 0xff9a3a, 6); b.cone(0, 3.1, 0, .18, .6, 0xffd23f, 6);
      return { wheels: [], head: [[0, 1.0, 1.4]], tail: [[0, 1.0, -1.4]] };
    },
    nautilux(b) { // Nautilux (Zotik-Welt): blau-goldenes Luftschiff mit Messingringen, Heckflossen, Gondel und Bullaugen
      const BL = 0x2f6fb8, GD = 0xd8a24a, DK = 0x2a3a5a;
      b.sph(0, 3.4, 0, 1.0, BL, 1, 1.5, 1.2, 4.4); for (const z of [-3, -1.2, .6, 2.4]) b.cyl(0, 3.4, z, 1.52, 1.52, .22, GD, 16, Math.PI / 2); b.box(0, 5.35, -.8, .12, .5, 3.5, GD);
      b.box(0, 3.4, -4.6, .12, 2.6, 1.6, DK); b.box(0, 3.4, -4.6, 2.9, .12, 1.4, DK); b.box(0, 3.4, -4.6, .12, 1.6, 1.1, GD, 0, 0, 0);
      b.box(0, 1.5, .4, 1.8, .9, 5.2, 0x8a5a33); b.box(0, 2.0, .4, 2.0, .15, 5.4, GD); for (const x of [-.92, .92]) for (const z of [-1.4, .4, 2.2]) b.sph(x, 1.6, z, .22, 0xa8dcff, 1, .3, 1, 1);
      for (const x of [-1, 1]) { b.box(x * .7, 2.4, -.8, .1, 1.4, .1, GD); b.box(x * .7, 2.4, 1.8, .1, 1.4, .1, GD); }
      b.box(0, 3.4, 5.6, .5, .5, .5, GD); b.sph(0, 3.4, 5.7, .35, 0x7fe8ff, 1);
      return { wheels: [], head: [[0, 1.2, 3.1]], tail: [[0, 3.4, -5.5]] };
    },
    ambulance(b) {
      b.box(0, .45, 0, 2.1, 1.9, 5.0, 0xfafcff); b.box(0, .85, 0, 2.14, .26, 4.9, 0xe53b3b); b.box(0, 1.1, 2.51, 1.8, .7, .05, GLASS);
      for (const x of [-1.06, 1.06]) { b.box(x, 1.1, 1.6, .05, .65, 1.1, GLASS); b.box(x, 1.25, -.7, .05, 1.0, .3, 0xe53b3b); b.box(x, 1.6, -.7, .05, .3, 1.0, 0xe53b3b); }
      b.box(0, 2.35, 1.4, 1.5, .14, .4, DARK); b.box(0, .25, 2.55, 2.0, .3, .2, DARK); b.box(0, .25, -2.55, 2.0, .3, .2, DARK);
      return { wheels: [[1.0, .45, 1.6, .45, .3, 1], [-1.0, .45, 1.6, .45, .3, 1], [1.0, .45, -1.6, .45, .3, 0], [-1.0, .45, -1.6, .45, .3, 0]], head: [[-.7, .75, 2.52], [.7, .75, 2.52]], tail: [[-.8, .75, -2.52], [.8, .75, -2.52]], beacons: [[-.5, 2.5, 1.4, 0xff2020], [.5, 2.5, 1.4, 0x2060ff]] };
    },
    fire(b) {
      const R = 0xe0382b;
      b.box(0, .5, 0, 2.3, 1.2, 7.0, R); b.box(0, 1.7, 2.3, 2.3, 1.0, 2.4, R); b.box(0, 1.9, 3.52, 2.1, .62, .05, GLASS); b.box(0, 1.7, -1.0, 2.2, .9, 4.2, R);
      for (const x of [-1.16, 1.16]) { b.box(x, 1.95, 2.4, .05, .6, 1.3, GLASS); b.box(x, 1.0, 0, .05, .3, 6.8, 0xfafafa); }
      b.box(0, 2.6, -.5, .08, .08, 5.6, SILVER); for (const x of [-.5, .5]) b.box(x, 2.6, -.5, .08, .1, 5.6, SILVER);
      for (let k = 0; k < 11; k++) b.box(0, 2.62, -3.1 + k * .5, 1.1, .06, .08, SILVER);
      b.cyl(0, 2.6, 2.9, .14, .14, .5, 0x333c4a, 6); b.box(0, .25, 3.55, 2.2, .3, .2, DARK); b.box(0, .25, -3.55, 2.2, .3, .2, DARK);
      return { wheels: [[1.1, .55, 2.4, .55, .36, 1], [-1.1, .55, 2.4, .55, .36, 1], [1.1, .55, -1.6, .55, .36, 0], [-1.1, .55, -1.6, .55, .36, 0], [1.1, .55, -2.9, .55, .36, 0], [-1.1, .55, -2.9, .55, .36, 0]],
        head: [[-.8, .75, 3.52], [.8, .75, 3.52]], tail: [[-.9, .75, -3.52], [.9, .75, -3.52]], beacons: [[-.7, 2.5, 2.3, 0xff2020], [.7, 2.5, 2.3, 0xff2020]], nozzle: [0, 3.1, 2.9] };
    },
    bus(b) {
      const Y = 0xffc93c;
      b.box(0, .55, 0, 2.5, 2.4, 8.6, Y); b.box(0, 1.45, 0, 2.54, .95, 8.4, GLASS); for (let k = -3; k <= 3; k++) b.box(0, 1.45, k * 1.2, 2.56, .95, .12, Y);
      b.box(0, 1.35, 4.31, 2.3, 1.1, .05, GLASS); b.box(0, 2.95, 0, 2.5, .12, 8.6, 0xfafafa); b.box(0, 1.0, 0, 2.54, .12, 8.62, 0x333c4a);
      b.box(0, .3, 4.35, 2.3, .3, .2, DARK); b.box(0, .3, -4.35, 2.3, .3, .2, DARK);
      return { wheels: [[1.2, .55, 3.0, .55, .36, 1], [-1.2, .55, 3.0, .55, .36, 1], [1.2, .55, -2.8, .55, .36, 0], [-1.2, .55, -2.8, .55, .36, 0]], head: [[-.85, .8, 4.33], [.85, .8, 4.33]], tail: [[-.9, .8, -4.33], [.9, .8, -4.33]] };
    },
    ice(b) {
      b.box(0, .4, 0, 2.0, 1.9, 4.8, 0xffe4f0); b.box(0, 1.2, 2.41, 1.8, .7, .05, GLASS); b.box(0, .85, 0, 2.04, .22, 4.7, 0x5ac8e6);
      b.box(1.02, 1.1, -.4, .05, .8, 1.6, 0x2b2f3a); for (let k = 0; k < 4; k++) b.box(1.3, 1.9, -1.1 + k * .5, .8, .12, .5, k % 2 ? 0xffffff : 0xff5a8f);
      b.cyl(0, 2.3, -.6, .55, .04, 1.5, 0xe0a458, 6); b.sph(0, 3.95, -.6, .6, 0xff8fb8, 1); b.sph(0, 4.7, -.6, .48, 0xfff1b8, 1); b.sph(0, 5.25, -.6, .08, 0xe53b3b, 0);
      b.box(0, .25, 2.45, 1.9, .3, .2, DARK); b.box(0, .25, -2.45, 1.9, .3, .2, DARK);
      return { wheels: [[.95, .42, 1.5, .42, .28, 1], [-.95, .42, 1.5, .42, .28, 1], [.95, .42, -1.5, .42, .28, 0], [-.95, .42, -1.5, .42, .28, 0]], head: [[-.65, .65, 2.42], [.65, .65, 2.42]], tail: [[-.7, .65, -2.42], [.7, .65, -2.42]] };
    },
    heli(b) {
      const Wh = 0xfafafa, R = 0xe0382b;
      b.sph(0, 1.25, .3, 1, Wh, 1, 1, .95, 1.55); b.sph(0, 1.35, 1.35, .8, GLASS, 1, .92, .8, .95);
      b.box(0, 1.0, -2.6, .34, .42, 3.6, Wh); b.box(0, 1.5, -4.0, .12, 1.1, .7, R); b.box(0, .95, .3, 2.12, .16, 2.6, R);
      for (const x of [-.85, .85]) { b.box(x, .02, .2, .1, .1, 3.2, DARK); b.box(x, .1, 1.0, .08, .75, .08, DARK); b.box(x, .1, -.7, .08, .75, .08, DARK); }
      b.box(0, 2.15, .1, .45, .5, .45, DARK);
      return { wheels: [], head: [[0, .6, 2.2]], tail: [[0, 1.2, -4.3]], rotor: { main: [0, 2.7, .1], tail: [.1, 1.8, -4.1] } };
    },
    bike(b, o) {
      const c = o.color || 0xff8a1f;
      b.box(0, .3, 0, .3, .4, 1.1, DARK); b.sph(0, .95, .3, .3, c, 1, .9, .8, 1.5); b.box(0, .78, -.5, .32, .12, .9, 0x23262d);
      b.box(0, .15, .95, .1, .95, .1, SILVER, 0, .32); b.box(0, 1.05, .78, .95, .06, .06, DARK); b.box(0, .4, -.55, .12, .12, 1.0, SILVER, 0, -.2);
      b.box(.28, .22, -.5, .14, .14, 1.0, SILVER); b.box(0, .62, -1.05, .34, .08, .5, c); b.box(0, .62, 1.12, .24, .06, .5, c);
      return { wheels: [[0, .4, 1.0, .4, .2, 1], [0, .4, -.95, .4, .24, 0]], head: [[0, .98, 1.1]], tail: [[0, .72, -1.3]], seat: [0, .85, -.45], lean: 1 };
    }
  };
  MODELS.bicycle = (b, o) => { // Fahrrad: Rahmen, Lenker, Sattel, Korb
    const c = o.color || 0x3f8cff;
    b.box(0, .62, .1, .06, .06, 1.0, c, 0, .0); b.box(0, .5, .45, .06, .6, .06, c, .5); b.box(0, .5, -.35, .06, .6, .06, c, -.5); b.box(0, .85, -.5, .1, .06, .36, 0x23262d); b.box(0, 1.05, .78, .8, .05, .05, DARK);
    b.box(0, .6, .85, .05, .85, .05, SILVER, .25); b.box(0, .3, -.1, .1, .1, .4, SILVER); b.box(0, 1.0, 1.0, .35, .25, .25, 0xffd23f);
    return { wheels: [[0, .42, .95, .42, .07, 1], [0, .42, -.95, .42, .07, 0]], head: [[0, .98, 1.02]], tail: [[0, .62, -1.2]], seat: [0, .85, -.5], lean: 1 };
  };
  MODELS.scooter = (b, o) => { // Tretroller: Trittbrett, Lenkstange
    const c = o.color || 0xff5a9a;
    b.box(0, .22, -.1, .3, .06, 1.0, c); b.box(0, .8, .65, .05, 1.2, .05, SILVER, .12); b.box(0, 1.4, .76, .7, .05, .05, DARK); b.box(0, .4, .62, .06, .4, .06, SILVER);
    return { wheels: [[0, .2, .75, .2, .06, 1], [0, .2, -.7, .2, .07, 0]], head: [[0, .5, .85]], tail: [[0, .3, -.75]], seat: [0, .3, -.1], lean: 1 };
  };
  MODELS.rollator = (b, o) => { // Rollator: Rohrrahmen, Griffe, Sitzfläche, Korb, vier Räder – zum Unfug machen (Turbo = Wheelie + Raketen-Flammen)
    const c = o.color || 0xe0382b;
    for (const x of [-.3, .3]) { b.box(x, .12, .38, .05, .62, .05, c); b.box(x, .12, -.34, .05, .86, .05, c); b.box(x, .62, .0, .05, .05, .76, c); b.box(x, .96, -.46, .05, .05, .4, 0x23262d); b.box(x, .94, -.28, .07, .06, .07, 0xffd23f); }
    b.box(0, .62, .38, .62, .05, .05, c); b.box(0, .62, -.34, .62, .05, .05, c); b.box(0, .66, -.02, .58, .06, .34, 0x3fa0ff); b.box(0, .36, .5, .5, .2, .22, 0xc8803c); b.box(0, .5, .6, .5, .04, .04, 0x8a5a33);
    return { wheels: [[.3, .17, .4, .17, .06, 1], [-.3, .17, .4, .17, .06, 1], [.3, .17, -.34, .18, .07, 0], [-.3, .17, -.34, .18, .07, 0]], head: [[0, .5, .66]], tail: [[0, .34, -.5]], seat: [0, 0, -.95], lean: 0 };
  };
  MODELS.bobby = (b, o) => { // Rutschauto für Kinder: knallige Plastik-Karosserie, großes Lenkrad, Hupe, vier dicke Räder – ohne Motor, nur zum Flitzen
    const c = o.color || 0xe0382b;
    b.box(0, .2, 0, .72, .3, 1.3, c); b.box(0, .5, .46, .7, .32, .42, c); b.box(0, .5, -.46, .66, .46, .3, shadeY(c)); b.box(0, .44, -.12, .5, .12, .5, 0xffd23f);
    b.box(0, .62, .62, .46, .14, .14, 0xffffff); b.cyl(0, .74, .26, .17, .17, .05, 0x23262d, 10, .9); b.box(0, .6, .3, .05, .22, .05, 0x555b66); b.sph(.3, .62, .6, .07, 0xfff2a8, 0); b.sph(-.3, .62, .6, .07, 0xfff2a8, 0);
    return { wheels: [[.4, .17, .5, .17, .14, 1], [-.4, .17, .5, .17, .14, 1], [.4, .17, -.5, .17, .16, 0], [-.4, .17, -.5, .17, .16, 0]], head: [[0, .5, .8]], tail: [[0, .4, -.78]], seat: [0, .3, -.15], lean: 0 };
  };
  function shadeY(c) { const f = v => Math.max(0, Math.round(v * .8)); return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255); }
  MODELS.skate = (b, o) => { // Skateboard: buntes Brett mit Rollen
    const c = o.color || 0xff5a8a; b.box(0, .2, 0, .5, .06, 1.4, c); b.box(0, .26, .75, .5, .05, .1, c, 0, .3); b.box(0, .26, -.75, .5, .05, .1, c, 0, -.3); b.box(0, .27, 0, .3, .02, .9, 0xffffff);
    return { wheels: [[.2, .12, .5, .12, .06, 1], [-.2, .12, .5, .12, .06, 1], [.2, .12, -.5, .12, .06, 0], [-.2, .12, -.5, .12, .06, 0]], head: [[0, .22, .72]], tail: [[0, .22, -.72]], seat: [0, .26, -.1], lean: 1 };
  };
  MODELS.boat = b => { // Segelboot: weißer Rumpf, blauer Streifen, Kajüte, Mast mit Segel und Wimpel
    const W0 = 0xf5f5f5;
    b.box(0, 0, -.2, 2.2, .75, 4.4, W0); b.box(-.55, 0, 2.5, 1.2, .75, 1.9, W0, -.5); b.box(.55, 0, 2.5, 1.2, .75, 1.9, W0, .5);
    b.box(0, .3, -.2, 2.24, .2, 4.44, 0x2d8cff); b.box(0, .75, -.1, 2.0, .08, 4.2, 0xc8a27a);
    b.box(0, .83, -1.35, 1.6, .85, 1.3, W0); b.box(0, 1.1, -1.35, 1.64, .3, 1.34, 0xa8dcff); b.box(0, 1.68, -1.35, 1.7, .08, 1.4, 0x2d8cff);
    b.cyl(0, .8, .9, .07, .07, 4.8, 0x8a5a33, 6); b.prism(0, 1.3, .0, 3.0, 3.6, .06, 0xfff3d6, Math.PI / 2); b.box(.0, 5.6, .9, .06, .3, .7, 0xff5a5a);
    b.box(0, .83, -2.3, .8, .08, .5, 0x6b4423);
    return { wheels: [], head: [[0, .85, 3.0]], tail: [[0, .85, -2.45]], seat: [0, .85, -.4] };
  };
  MODELS.keymobil = b => { /* Schlüsselschwert-Mobil: ein riesiger Lichtschlüssel, auf dem man steht und fliegt */
    const G1 = 0xffd23f, G2 = 0xffe9a0, BL = 0x4da3ff, VI = 0x7a4ad8;
    b.box(0, .2, .2, .55, .22, 5.6, G1); b.box(0, .34, .2, .3, .06, 5.2, G2);                       /* Schaft + Mittelstreifen */
    for (let i = 0; i < 3; i++) { b.box(0, .2, 3.2 + i * .45, .3, .22, .35, G1); b.box(.5 + (i % 2) * .15, .2, 3.1 + i * .45, .7 - i * .1, .2, .3, G1); }  /* Bart (Zähne) vorn */
    b.box(0, .2, 3.75, .9, .3, .5, G1); b.box(0, .2, -2.1, 2.6, .22, .5, BL); b.box(-1.5, .28, -2.2, .7, .18, .5, BL, .5); b.box(1.5, .28, -2.2, .7, .18, .5, BL, -.5);  /* Parierstange / Flügel */
    b.cyl(0, .08, -3.1, .6, .6, .22, VI, 12); b.cyl(0, .08, -3.1, .35, .35, .26, 0xffffff, 12); b.sph(0, .3, -3.9, .3, G1, 1);       /* Griffring + Anhänger */
    b.sph(-1.6, .35, -2.2, .16, 0xffffff, 0); b.sph(1.6, .35, -2.2, .16, 0xffffff, 0);
    return { wheels: [], head: [[0, .36, 3.9]], tail: [[0, .36, -3.4]], seat: [0, .36, -.4] };
  };
  MODELS.wolke = b => { /* Goldene Flugwolke (Prisma-Archipel): flauschige gelbe Wolke, auf der man steht und fliegt */
    const Y1 = 0xffd84a, Y2 = 0xffe98a, Y3 = 0xfff4c0;
    b.sph(0, .25, 0, 1.0, Y1, 1, 1.25, .45, 1.6); b.sph(-.8, .3, .5, .7, Y2, 1, 1, .6, 1); b.sph(.8, .3, .4, .72, Y2, 1, 1, .6, 1); b.sph(0, .35, 1.3, .6, Y3, 1, 1, .6, 1); b.sph(-.5, .3, -1.1, .6, Y2, 1, 1, .55, 1); b.sph(.6, .28, -1.0, .55, Y3, 1, 1, .55, 1);
    for (let k = 0; k < 3; k++) b.sph(0, .25 - k * .04, -1.8 - k * .55, .42 - k * .1, k % 2 ? Y2 : Y1, 1, 1, .6, 1);
    return { wheels: [], head: [[0, .4, 1.9]], tail: [[0, .3, -3.2]], seat: [0, .55, -.1] };
  };
  MODELS.kart = (b, o) => { /* Flitzer-Kart (Hüpfland): flacher Rohrrahmen, Seitenkästen, Motor hinten mit Auspuff, Heckflügel, dicke Räder */
    const c = o.color || 0xffc933, DK = 0x23262d, GR = 0x8a94a6;
    b.box(0, .18, .1, 1.25, .16, 2.5, DK); b.box(0, .3, .95, 1.1, .2, .7, c); b.box(0, .34, 1.45, 1.5, .14, .25, c);                 /* Bodenplatte, Nase, Frontstoßstange */
    for (const sd of [-1, 1]) { b.box(sd * .78, .26, -.1, .3, .3, 1.3, c); b.box(sd * .93, .4, -.1, .04, .12, 1.1, 0xffffff); }       /* Seitenkästen mit Streifen */
    b.box(0, .34, -.35, .7, .5, .55, DK); b.box(0, .62, -.6, .62, .5, .14, c);                                                     /* Sitz mit Lehne */
    b.box(0, .3, -1.05, .9, .45, .6, GR); for (const sd of [-1, 1]) b.cyl(sd * .28, .55, -1.38, .07, .09, .25, 0x555a66, 6);          /* Motor + Auspuff */
    for (const sd of [-1, 1]) b.box(sd * .45, .55, -1.35, .08, .5, .08, DK); b.box(0, 1.05, -1.38, 1.5, .08, .38, c); b.box(0, 1.1, -1.38, 1.5, .03, .4, 0xffffff); /* Heckflügel */
    b.cyl(0, .4, .5, .04, .04, .45, DK, 6); b.cyl(0, .85, .38, .22, .22, .05, DK, 12, -.9);                                         /* Lenksäule + Lenkrad */
    b.box(0, .48, 1.62, .55, .3, .04, 0xffffff); b.sph(0, .5, 1.64, .1, c, 0);                                                      /* Startnummer-Schild */
    return { wheels: [[.78, .34, -.85, .34, .32, 0], [-.78, .34, -.85, .34, .32, 0], [.72, .28, 1.05, .28, .26, 1], [-.72, .28, 1.05, .28, .26, 1]], seat: [0, .66, -.38] };
  };
  MODELS.dino = b => { b.box(0, 0, 0, .02, .02, .02, 0); return { wheels: [], seat: [0, 1.62, -.05] }; }; /* Körper = Tupfi (BI.makeDino), im Konstruktor angebaut */
  MODELS.rcheli = b => MODELS.heli(b);
  MODELS.drake = b => { b.box(0, 0, 0, .02, .02, .02, 0); return { wheels: [], seat: [0, 3.35, .2] }; }; // Körper = Zündel-Figur (BI.makeDrache), im Konstruktor angebaut
  MODELS.rc = b => { // Jannis' rotes Rennauto: tiefer Keil, dunkle Scheiben, graue Felgen, Heckflügel, Aufkleber 38
    const R = 0xe2362a, DK = 0x1c1c24;
    b.box(0, .2, 0, 1.9, .42, 4.2, R); b.box(0, .62, -.3, 1.62, .38, 2.1, DK); b.box(0, .98, -.3, 1.5, .1, 1.5, R); b.box(0, .45, 1.45, 1.7, .1, 1.3, R);
    for (const x of [-.78, .78]) b.box(x, .62, -.3, .1, .4, 2.1, R); b.box(0, .62, .8, 1.6, .06, .12, R);
    b.box(0, .85, -2.0, 1.9, .08, .5, DK); for (const x of [-.7, .7]) b.box(x, .4, -1.95, .1, .5, .14, DK);
    for (let i = 0; i < 4; i++) b.box(-.3 + i * .2, .44, 1.75, .1, .02, .5, i % 2 ? 0xffffff : DK);
    return { wheels: [[.95, .38, 1.35, .38, .26, 1], [-.95, .38, 1.35, .38, .26, 1], [.95, .38, -1.3, .38, .26, 0], [-.95, .38, -1.3, .38, .26, 0]], head: [[-.65, .38, 2.12], [.65, .38, 2.12]], tail: [[-.7, .4, -2.12], [.7, .4, -2.12]], decal: '38' };
  };
  MODELS.tractor = function (b) {
    const G = 0x3fa84e, Y = 0xffd23f;
    b.box(0, .5, 1.0, 1.2, 1.0, 2.0, G); b.box(0, .75, -.75, 1.6, .2, 1.9, G); b.box(0, 1.3, -.1, 1.0, .7, .9, G);
    for (const x of [-.75, .75]) for (const z of [-1.5, .1]) b.box(x, .9, z, .1, 1.7, .1, Y);
    b.box(0, 2.55, -.7, 1.8, .1, 2.0, Y); b.box(0, 1.05, -1.35, .7, .18, .6, 0x23262d); b.box(0, 1.2, -1.6, .7, .5, .12, 0x23262d);
    b.cyl(.4, 1.5, 1.4, .07, .07, 1.2, 0x555b66, 6); b.box(0, .25, 2.05, 1.0, .25, .15, DARK);
    return { wheels: [[1.15, .95, -1.1, .95, .55, 0], [-1.15, .95, -1.1, .95, .55, 0], [.85, .5, 1.5, .5, .3, 1], [-.85, .5, 1.5, .5, .3, 1]], head: [[-.4, .8, 2.02], [.4, .8, 2.02]], tail: [[-.7, 1.0, -1.7], [.7, 1.0, -1.7]], seat: [0, 1.0, -.7] };
  };
  MODELS.combine = function (b) { // Mähdrescher: breites Schneidwerk vorn, Kabine, Korntank mit Rohr
    const G = 0x3fa84e, Y = 0xffd23f, W = 0xf5f5f5;
    b.box(0, .95, -.4, 2.4, 1.3, 3.6, G); b.box(0, 2.2, -1.5, 2.2, 1.3, 1.8, 0xe9f4ff); b.box(0, 2.9, -1.5, 2.5, .14, 2.1, Y); b.box(0, 1.85, 1.2, 2.0, .9, 1.7, G);
    b.box(0, 2.0, -.2, 2.1, 1.0, 2.4, Y); b.box(.9, 3.1, -.2, .22, .22, 2.6, 0x555b66, 0, 0, .5); b.cyl(1.3, 3.3, .8, .12, .12, 1.5, 0x555b66, 8, Math.PI / 2);
    b.box(0, .5, 2.7, 4.6, .7, .9, 0xd8283a); b.box(0, 1.1, 2.7, 4.6, .12, 1.0, 0xb02020); for (let i = 0; i < 6; i++) b.box(-2.0 + i * .8, .95, 3.2, .18, .5, .1, W);
    b.cyl(0, .8, 3.0, .45, .45, 4.2, 0xffd23f, 8, 0, 0, Math.PI / 2);
    return { wheels: [[1.5, .95, .6, .95, .6, 0], [-1.5, .95, .6, .95, .6, 0], [1.2, .5, -1.6, .5, .4, 1], [-1.2, .5, -1.6, .5, .4, 1]], head: [[-.8, .9, 3.2], [.8, .9, 3.2]], tail: [[-.9, 1.0, -2.3], [.9, 1.0, -2.3]] };
  };
  MODELS.mower = function (b) { // Aufsitzmäher: rot, Sitz, Lenkrad, breites Mähdeck vorn
    const R = 0xe2362a;
    b.box(0, .45, -.1, .9, .5, 1.5, R); b.box(0, .8, -.5, .8, .5, .5, 0x23262d); b.box(0, .95, -.3, .7, .18, .6, 0x23262d); b.box(0, .85, .5, .8, .55, .15, R);
    b.cyl(0, 1.1, .35, .22, .22, .06, 0x555b66, 8, .6); b.box(0, 1.0, .35, .06, .5, .06, 0x555b66);
    b.box(0, .2, 1.1, 1.5, .25, .8, 0xffd23f); b.box(0, .34, 1.1, 1.55, .05, .85, 0xc9a000); b.cyl(0, .3, -.9, .09, .09, .5, 0x555b66, 6);
    return { wheels: [[.55, .3, -.6, .3, .22, 0], [-.55, .3, -.6, .3, .22, 0], [.55, .22, 1.1, .22, .16, 1], [-.55, .22, 1.1, .22, .16, 1]], head: [[-.3, .5, 1.4], [.3, .5, 1.4]], tail: [[-.3, .6, -.9], [.3, .6, -.9]], seat: [0, .75, -.45] };
  };
  MODELS.kiRoadster = function (b, o) { const m = MODELS.car(b, { color: 0xf0a928 }); b.box(0, 1.18, -.15, 1.18, .12, 1.2, 0x37d7ff); b.box(0, .48, 1.65, 1.95, .16, .46, 0xffd84a); b.sph(0, 1.32, -.2, .35, 0xfff29a, 1.3); return m; };
  MODELS.runeCoupe = function (b, o) { const m = MODELS.car(b, { color: 0x7956ce }); b.box(0, 1.16, -.18, 1.2, .12, 1.25, 0x53dfbd); b.box(0, .5, 2.05, 1.7, .17, .25, 0xffd46a); b.box(0, 1.42, -.18, .28, .12, .3, 0xfff0a0); return m; };
  MODELS.dataBuggy = function (b, o) { const m = MODELS.car(b, { color: 0x168e9d }); b.box(0, 1.05, -.65, 1.3, .12, 1.4, 0x87f2a7); b.box(0, 1.05, -1.7, 1.2, .8, .6, 0x4d657e); b.box(-.65, .7, .05, .08, .55, 2.8, 0x58d9ff); b.box(.65, .7, .05, .08, .55, 2.8, 0xff79c9); return m; };
  const PAINT = [0xe8453c, 0x3f8cff, 0xffc933, 0x4cd07d, 0xb36bff, 0xff8fc8, 0xff8a1f];
  BI.PAINT = PAINT;

  BI.Vehicle = class Vehicle {
    constructor(type, x, z, h, opts) {
      opts = opts || {}; this.type = type; this.spec = BI.VEH[type]; this.x = x; this.z = z; this.h = h || 0; this.v = 0; this.steerCur = 0; this.acc = 0; this.siren = false; this.beat = 0; this.driver = null; this.ai = !!opts.ai; this.yawIdle = 0; this.y = 0; this.vy = 0; this.rotorW = 0;
      const b = new BI.Batch(1), model = (MODELS[type] || MODELS.car)(b, { color: opts.color }) || {};
      this.model = model; this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.root.add(this.tilt);
      const body = b.mesh(BI.mat()); body.frustumCulled = false; this.tilt.add(body); this.body = body; this.lamps = [];
      this.wheels = (model.wheels || []).map(w => {
        const holder = new THREE.Group(); holder.position.set(w[0], w[1], w[2]); const m = new THREE.Mesh(wheelGeo(w[3], w[4]), BI.mat()); holder.add(m); this.tilt.add(holder); return { holder, m, r: w[3], steer: w[5] };
      });
      for (const p of model.head || []) this.lamps.push(addBox(this.tilt, p[0], p[1], p[2], .4, .2, .1, BI.headMat));
      for (const p of model.tail || []) this.lamps.push(addBox(this.tilt, p[0], p[1], p[2], .4, .18, .1, BI.tailMat));
      this.beacons = (model.beacons || []).map(p => { const mat = new THREE.MeshBasicMaterial({ color: p[3] }); const m = addBox(this.tilt, p[0], p[1], p[2], .4, .22, .3, mat); return { mat, base: p[3], m }; });
      if (model.rotor) {
        const mk = (bt, pos, ax) => { const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); g.add(bt.mesh(BI.mat())); this.tilt.add(g); return g; };
        const mb = new BI.Batch(1); mb.box(0, 0, 0, .4, .05, 7.4, 0x2b2f3a); mb.box(0, 0, 0, 7.4, .05, .4, 0x2b2f3a); this.rotorMain = mk(mb, model.rotor.main);
        const tb = new BI.Batch(1); tb.box(0, -.6, 0, .06, 1.2, .16, 0x2b2f3a); this.rotorTail = mk(tb, model.rotor.tail);
        this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1.9, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); this.shadow.rotation.x = -Math.PI / 2; this.root.add(this.shadow);
      }
      if (type === 'funkenballon') { // Brenner-Flamme (dreht sich) + Schatten
        const pb = new BI.Batch(1); pb.cone(0, 0, 0, .28, .9, 0xff7a1a, 6); pb.cone(0, 0, 0, .16, .6, 0xffd23f, 6); this.prop = new THREE.Group(); this.prop.add(pb.mesh(BI.mat())); this.prop.position.set(0, 3.0, 0); this.tilt.add(this.prop);
        this.shadow = new THREE.Mesh(new THREE.CircleGeometry(3.2, 18), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); this.shadow.rotation.x = -Math.PI / 2; this.root.add(this.shadow);
      }
      if (type === 'nautilux') { // Heckpropeller + Schatten
        const pb = new BI.Batch(1); for (let i = 0; i < 3; i++) pb.box(0, 0, 0, .14, 1.7, .08, 0xd8a24a, 0, 0, i * 2.094); this.prop = new THREE.Group(); this.prop.add(pb.mesh(BI.mat())); this.prop.position.set(0, 3.4, -5.6); this.tilt.add(this.prop);
        this.shadow = new THREE.Mesh(new THREE.CircleGeometry(3.6, 18), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); this.shadow.rotation.x = -Math.PI / 2; this.root.add(this.shadow);
      }
      if (type === 'keymobil' || type === 'wolke') { this.shadow = new THREE.Mesh(new THREE.CircleGeometry(2.4, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); this.shadow.rotation.x = -Math.PI / 2; this.root.add(this.shadow); }
      if (type === 'dino' && BI.makeDino) { this.rig = BI.makeDino(); this.tilt.add(this.rig.root); this.hopY = 0; this.hvy = 0; this.walkPh = 0; }
      if (type === 'drake') { // Reit-Drache: Zündel-Figur dreifach groß, Schatten am Boden
        this.rig = BI.makeDrache({}); this.rig.root.scale.setScalar(3); this.tilt.add(this.rig.root);
        this.shadow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); this.shadow.rotation.x = -Math.PI / 2; this.root.add(this.shadow);
      }
      if (model.decal) { // Aufkleber mit Startnummer auf beiden Türen
        const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#111'; c.fillRect(10, 10, 108, 108);
        c.font = 'bold 84px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.strokeStyle = '#fff'; c.strokeText(model.decal, 64, 68); c.fillStyle = '#e2362a'; c.fillText(model.decal, 64, 68);
        const tx = new THREE.CanvasTexture(cv), dm = new THREE.MeshBasicMaterial({ map: tx });
        for (const sd of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), dm); pl.position.set(sd * .96, .3, .15); pl.rotation.y = sd * Math.PI / 2; pl.position.y = .45; this.tilt.add(pl); }
      }
      this.seat = model.seat || null; this.lean = model.lean || 0;
      this.cols = this.spec.cols; this.r = this.spec.r;
      const farthestAxle = this.cols.reduce((max, off) => Math.max(max, Math.abs(off)), 0);
      this.interactReach = this.r * 1.3 + farthestAxle * .5;
      this.collisionReach = this.r + farthestAxle;
      if (this.spec.scale) this.root.scale.setScalar(this.spec.scale);
      this.root.position.set(x, 0, z); this.root.rotation.y = this.h;
      if (BI.Autos) BI.Autos.attach(this, opts); /* echtes 3D-Modell (js/autos.js), sobald geladen */
    }
    setPose(x, z, h) { this.x = x; this.z = z; this.h = h; }
    stepFly(dt, inp, W) {
      const sp = this.spec; this.steerCur = BI.damp(this.steerCur, inp.steer, 6, dt);
      const climb = this.driver ? (inp.climb || 0) : -1;
      this.vy = BI.damp(this.vy, climb * (inp.turbo ? 9 : 6), 2.5, dt); this.y = BI.clamp(this.y + this.vy * dt, 0, 70); if (this.y <= 0 && this.vy < 0) this.vy = 0;
      const air = this.y > 1.0, want = air && this.driver ? (inp.thr > 0 ? inp.thr * sp.max * (inp.turbo ? 1.3 : 1) : inp.thr * sp.rev) : 0, v0 = this.v;
      this.v = BI.damp(this.v, want, air ? 1.5 : 6, dt); this.acc = (this.v - v0) / dt;
      this.h -= this.steerCur * sp.turn * (air ? 1 : .35) * dt;
      this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt;
      const hi = this.y > 5, p = {}; W.resolve(this.x, this.z, this.r, p, this.y, hi); if (p.hit) { this.x = p.x; this.z = p.z; this.v *= .6; }
      if (hi && this.y < 8.6 && !W.landAt(this.x, this.z)) { this.y = 8.6; if (this.vy < 0) this.vy = 0; } /* über Wasser/Dächern bleibt der Hubschrauber oben */
      return 0;
    }
    stepBoat(dt, inp, W) {
      const sp = this.spec, thr = inp.thr, want = thr > 0 ? thr * sp.max * (inp.turbo ? 1.35 : 1) : thr * sp.rev, v0 = this.v;
      const rate = Math.abs(thr) < .05 ? sp.drag : want * this.v < 0 ? sp.brake : Math.abs(want) > Math.abs(this.v) ? sp.acc : sp.drag * 1.4;
      this.v += BI.clamp((Math.abs(thr) < .05 ? 0 : want) - this.v, -rate * dt, rate * dt); this.acc = (this.v - v0) / dt; this.steerCur = BI.damp(this.steerCur, inp.steer, 5, dt);
      this.h -= this.steerCur * sp.turn * BI.clamp(Math.abs(this.v) / 2.5, .15, 1) * Math.sign(this.v || 1) * dt;
      this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt;
      let hit = 0; const lo = 206 + this.r, hi = 330, rad = Math.hypot(this.x, this.z) || 1;
      if (rad < lo) { this.x *= lo / rad; this.z *= lo / rad; hit = 1; } else if (rad > hi) { this.x *= hi / rad; this.z *= hi / rad; hit = 1; }
      const P = W.pier, bx = BI.clamp(this.x, P[0], P[2]), bz = BI.clamp(this.z, P[1], P[3]), dx = this.x - bx, dz = this.z - bz, d = Math.hypot(dx, dz);
      if (d < this.r) { if (d > 1e-6) { this.x += dx / d * (this.r - d); this.z += dz / d * (this.r - d); } else this.x += this.r; hit = 1; }
      const Z = W.zotik && W.zotik.bridge; if (Z) { const cx = BI.clamp(this.x, Z.x0, Z.x1), cz = BI.clamp(this.z, Z.z0, Z.z1), ex = this.x - cx, ez = this.z - cz, e = Math.hypot(ex, ez); if (e < this.r) { if (e > 1e-6) { this.x += ex / e * (this.r - e); this.z += ez / e * (this.r - e); } else this.x += (this.x < 0 ? -1 : 1) * this.r; hit = 1; } }
      if (hit) this.v *= .6; return 0;
    }
    /* Floß (Wunsch-Insel): wie ein Boot, aber frei auf dem Meer rund um die Wunsch-Insel (nicht an Land, nicht zu weit hinaus) */
    stepRaft(dt, inp, W) {
      const sp = this.spec, thr = inp.thr, want = thr > 0 ? thr * sp.max * (inp.turbo ? 1.35 : 1) : thr * sp.rev, v0 = this.v, I = W.wunsch;
      const rate = Math.abs(thr) < .05 ? sp.drag : want * this.v < 0 ? sp.brake : Math.abs(want) > Math.abs(this.v) ? sp.acc : sp.drag * 1.4;
      this.v += BI.clamp((Math.abs(thr) < .05 ? 0 : want) - this.v, -rate * dt, rate * dt); this.acc = (this.v - v0) / dt; this.steerCur = BI.damp(this.steerCur, inp.steer, 5, dt);
      this.h -= this.steerCur * sp.turn * BI.clamp(Math.abs(this.v) / 2.5, .15, 1) * Math.sign(this.v || 1) * dt;
      this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt;
      if (I) { const dx = this.x - I.x, dz = this.z - I.z, d = Math.hypot(dx, dz) || 1, lo = I.R + 12 + this.r, hi = I.R + 95; let hit = 0; if (d < lo) { this.x = I.x + dx / d * lo; this.z = I.z + dz / d * lo; hit = 1; } else if (d > hi) { this.x = I.x + dx / d * hi; this.z = I.z + dz / d * hi; hit = 1; } if (hit) this.v *= .6; }
      return 0;
    }
    step(dt, inp, W, fx) {
      if (this.spec.raft) return this.stepRaft(dt, inp, W);
      if (this.spec.boat) return this.stepBoat(dt, inp, W);
      if (this.spec.fly) return this.stepFly(dt, inp, W);
      const sp = this.spec, onRoad = W.onRoad(this.x, this.z); this.offroad = !onRoad;
      this.turbo = !!inp.turbo; let max = sp.max * (inp.turbo ? (sp.turboK || 1.4) : 1) * (onRoad || sp.offroad ? 1 : .72);
      const thr = inp.thr, want = thr > 0 ? thr * max : thr * sp.rev;
      let rate = Math.abs(thr) < .05 ? sp.drag : want * this.v < 0 ? sp.brake : Math.abs(want) > Math.abs(this.v) ? sp.acc : sp.drag * 1.6;
      const target = Math.abs(thr) < .05 ? 0 : want, v0 = this.v;
      this.v += BI.clamp(target - this.v, -rate * dt, rate * dt);
      this.acc = (this.v - v0) / dt;
      this.steerCur = BI.damp(this.steerCur, inp.steer, 9, dt);
      const sf = BI.clamp(Math.abs(this.v) / 3.5, 0, 1), k = 1 - .45 * Math.min(1, Math.abs(this.v) / (sp.max * 1.2));
      this.h -= this.steerCur * sp.turn * sf * k * Math.sign(this.v) * dt;
      this.x += Math.sin(this.h) * this.v * dt; this.z += Math.cos(this.h) * this.v * dt;
      return this.collide(W, fx);
    }
    collide(W, fx) {
      let bumped = 0, nx = 0, nz = 0; const p = {};
      for (const off of this.cols) {
        const cx = this.x + Math.sin(this.h) * off, cz = this.z + Math.cos(this.h) * off;
        W.resolve(cx, cz, this.r, p);
        if (p.hit) { const dx = p.x - cx, dz = p.z - cz; if (dx * dx + dz * dz > 1e-8) { this.x += dx; this.z += dz; nx += dx; nz += dz; bumped = Math.max(bumped, Math.hypot(dx, dz)); } }
      }
      if (bumped > .02) {
        /* an Wänden entlang gleiten: nur der Anteil, der gegen die Wand drückt, bremst (lange Fahrzeuge wie der Bus bleiben so nicht hängen) */
        const sp = Math.abs(this.v), nl = Math.hypot(nx, nz) || 1, hit = Math.abs(Math.sin(this.h) * nx / nl + Math.cos(this.h) * nz / nl); this.v *= 1 - .5 * Math.min(1, hit * 1.2);
        if (hit < .5) return 0;
        if (sp > 6 && fx) fx.burst(this.x + Math.sin(this.h) * 1.5, .5, this.z + Math.cos(this.h) * 1.5, 6, [BI.C.dust, BI.C.white], 3, .6, 30, 2);
        return sp;
      }
      return 0;
    }
    /* Optik: Räder, Neigung, Blaulicht */
    visual(dt, t, fx) {
      const sp = this.spec; if (sp.boat) this.y = -.28 + Math.sin(t * 1.8 + this.x * .1) * .05; else if (!sp.fly) { /* Bodenfahrzeuge folgen Hügeln, Brücken und Decks (sonst versinken sie z. B. im Märchenland-Gebirge) */ const gy = BI.groundYFn ? Math.max(0, BI.groundYFn(this.x, this.z)) : 0; this.gy = this.gy === undefined || Math.abs(gy - this.gy) > 3 ? gy : BI.damp(this.gy, gy, 14, dt); if (sp.dino) { this.hvy -= 22 * dt; this.hopY = Math.max(0, this.hopY + this.hvy * dt); if (this.hopY === 0 && this.hvy < 0) { if (this.hvy < -6 && fx) fx.burst(this.x, .2, this.z, 10, [BI.C.dust, BI.C.white], 3, .6, 30, 2); this.hvy = 0; } } this.y = this.gy + (this.hopY || 0); } this.root.position.set(this.x, this.y, this.z); this.root.rotation.y = this.h;
      if (sp.dino && this.rig) { /* Tupfi: Beine im Galopp, Schwanz wedelt, Kopf nickt; in der Luft Beine angezogen */
        const run = Math.min(1, Math.abs(this.v) / sp.max), air = this.hopY > .05; this.walkPh += dt * (3 + Math.abs(this.v) * 1.1); const w = Math.sin(this.walkPh) * .75 * run;
        this.rig.legs.forEach((g, i) => { g.rotation.x = air ? (i < 2 ? -.6 : .6) : (i % 3 === 0 ? w : -w); }); this.rig.tail.rotation.y = Math.sin(t * 3 + this.walkPh * .5) * .35; this.rig.head.rotation.x = Math.sin(this.walkPh * 2) * .06 * run - (air ? .15 : 0);
        this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, air ? -this.hvy * .02 : Math.abs(Math.sin(this.walkPh)) * -.05 * run, 8, dt); this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, -this.steerCur * run * .12, 6, dt); this.tilt.position.y = Math.abs(Math.sin(this.walkPh)) * .12 * run;
        return;
      }
      if (sp.boat) {
        this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, -this.steerCur * Math.abs(this.v) / sp.max * .22 + Math.sin(t * 1.3) * .03, 5, dt); this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, BI.clamp(-this.acc * .01, -.08, .08) + Math.sin(t * 1.1) * .02, 4, dt);
        if (fx && Math.abs(this.v) > 1.5 && Math.random() < dt * 40) fx.emit(this.x - Math.sin(this.h) * 2.2 + (Math.random() - .5), -.1, this.z - Math.cos(this.h) * 2.2 + (Math.random() - .5), (Math.random() - .5) * 1.4, .8, (Math.random() - .5) * 1.4, 1.1, 40, .95, .98, 1, 1, .8);
        return;
      }
      if (sp.airship) {
        const air = this.y > .3; this.prop.rotation.z += dt * (air ? 22 : 3); this.tilt.position.y = air ? Math.sin(t * 1.6) * .18 : 0;
        this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, BI.clamp(-this.vy * .02 + this.v / sp.max * .05, -.25, .25), 3, dt); this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, air ? this.steerCur * .2 : 0, 3, dt);
        this.shadow.position.y = .1 - this.y; this.shadow.scale.setScalar(1 + this.y * .015); this.shadow.material.opacity = Math.max(.08, .3 - this.y * .004); return;
      }
      if (sp.drake) {
        const air = this.y > .3 || (this.driver && Math.abs(this.v) > 1); this.rig.set(air ? 'fly' : 'idle', t); this.rig.inner.position.y = 0;
        this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, BI.clamp(-this.vy * .03 + this.v / sp.max * .12, -.4, .4), 4, dt); this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, air ? this.steerCur * .3 : 0, 4, dt);
        this.shadow.position.y = .1 - this.y; this.shadow.scale.setScalar(1 + this.y * .02); this.shadow.material.opacity = Math.max(.08, .3 - this.y * .005);
        return;
      }
      if (this.type === 'keymobil' || this.type === 'wolke') { /* schwebt wie ein Brett, kippt in die Kurve, goldene Funkenspur */
        const air = this.y > .3 || (this.driver && Math.abs(this.v) > 1);
        this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, BI.clamp(-this.vy * .03 + this.v / sp.max * .12, -.35, .35), 4, dt); this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, air ? this.steerCur * .35 : 0, 4, dt); this.tilt.position.y = air ? .5 + Math.sin(t * 3) * .1 : .3;
        this.shadow.position.y = .1 - this.y; this.shadow.scale.setScalar(1 + this.y * .02); this.shadow.material.opacity = Math.max(.08, .3 - this.y * .005);
        if (fx && this.driver && Math.abs(this.v) > 2 && Math.random() < dt * 40) fx.emit(this.x - Math.sin(this.h) * 3.2 + (Math.random() - .5), this.y + .3, this.z - Math.cos(this.h) * 3.2 + (Math.random() - .5), 0, .3, 0, .8, 28, 1, .85, .3, 0, .5);
        return;
      }
      if (sp.fly) {
        const air = this.y > .3, on = this.driver || air; this.rotorW = BI.damp(this.rotorW, on ? 32 : 0, on ? 1.2 : .5, dt);
        this.rotorMain.rotation.y += this.rotorW * dt; this.rotorTail.rotation.x += this.rotorW * 1.6 * dt;
        this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, BI.clamp(this.v / sp.max, -.5, 1.4) * .2, 4, dt); this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, air ? this.steerCur * .28 : 0, 4, dt);
        this.tilt.position.y = air ? Math.sin(t * 3) * .08 : 0;
        this.shadow.position.y = .1 - this.y; this.shadow.scale.setScalar(1 + this.y * .02); this.shadow.material.opacity = Math.max(.08, .3 - this.y * .005);
        if (fx && this.y < 9 && this.rotorW > 18 && Math.random() < dt * 30) { const a = Math.random() * Math.PI * 2; fx.emit(this.x + Math.cos(a) * 2, .25 - 0, this.z + Math.sin(a) * 2, Math.cos(a) * 5, .6, Math.sin(a) * 5, .8, 34, .85, .8, .7, 0, .5); }
        return;
      }
      if (sp.hover) this.tilt.position.y = .3 + Math.sin(t * 3 + this.x * .2) * .07;
      const ratio = BI.clamp(this.v / sp.max, -1, 1.4), lean = this.steerCur * Math.abs(ratio);
      this.tilt.rotation.z = BI.damp(this.tilt.rotation.z, this.lean ? lean * .5 : -lean * .06, 8, dt);
      const wh = sp.wheelie && this.driver && this.turbo && this.v > 4; /* Wheelie beim Turbo: Vorderräder hoch */
      this.tilt.rotation.x = BI.damp(this.tilt.rotation.x, wh ? -.55 : BI.clamp(-this.acc * .004, -.07, .07), wh ? 7 : 6, dt);
      if (wh && fx && Math.random() < dt * 60) fx.emit(this.x - Math.sin(this.h) * .55, .25, this.z - Math.cos(this.h) * .55, -Math.sin(this.h) * 3 + (Math.random() - .5), .6, -Math.cos(this.h) * 3 + (Math.random() - .5), .5, 38, 1, .55 + Math.random() * .35, .1, 0, .95);
      for (const w of this.wheels) { w.m.rotation.x += this.v * dt / w.r; if (w.steer) w.holder.rotation.y = -this.steerCur * .5; }
      if (this.siren && this.beacons.length) {
        this.beat += dt * 7; const on = Math.floor(this.beat) % 2;
        this.beacons.forEach((bc, i) => { const lit = (i + on) % 2 === 0; bc.mat.color.setHex(lit ? bc.base : 0x201010); bc.m.scale.setScalar(lit ? 1.25 : 1); });
      } else if (this.beacons.length) this.beacons.forEach(bc => { bc.mat.color.setHex(0x402020); bc.m.scale.setScalar(1); });
      if (fx && Math.abs(this.v) > 8 && this.offroad && Math.random() < dt * 20) fx.emit(this.x - Math.sin(this.h) * 1.5, .3, this.z - Math.cos(this.h) * 1.5, (Math.random() - .5), 1.2, (Math.random() - .5), .7, 34, .85, .78, .55, 0, .6);
    }
    hop(fx) { /* Dino-Sprung (Hupe-Knopf): nur vom Boden aus */ if (!this.spec.dino || this.hopY > .05) return false; this.hvy = 9.5; if (fx) fx.burst(this.x, .3, this.z, 8, [BI.C.dust, BI.C.white], 2.5, .5, 26, 2); return true; }
    breathe(dt, fx) { // Feuer aus dem Drachenmaul (Hupe)
      if (!fx) return; const sx = Math.sin(this.h), sz = Math.cos(this.h), x = this.x + sx * 2.6, z = this.z + sz * 2.6, y = this.y + 2.7;
      for (let i = 0; i < 3; i++) fx.emit(x, y, z, sx * (9 + Math.random() * 3) + (Math.random() - .5), -.3 + Math.random() * .8, sz * (9 + Math.random() * 3) + (Math.random() - .5), .7, 46, 1, .5 + Math.random() * .4, .1, 0, .9);
    }
    spray(dt, fx) {
      const n = this.model.nozzle; if (!n || !fx) return;
      const sx = Math.sin(this.h), sz = Math.cos(this.h), x = this.x + sx * n[2], z = this.z + sz * n[2];
      for (let i = 0; i < 3; i++) fx.emit(x, n[1], z, sx * (14 + Math.random() * 3) + (Math.random() - .5) * 1.4, 6 + Math.random() * 2, sz * (14 + Math.random() * 3) + (Math.random() - .5) * 1.4, 1.1, 30, .55, .8, 1, 14, .9);
    }
  };

  /* ---------- Zug ---------- */
  function trainBody(kind, color) {
    const b = new BI.Batch(1);
    if (kind === 'loco') {
      b.box(0, .5, 0, 2.6, .5, 8.0, DARK); horiz(b, 0, 1.75, 1.3, 1.05, 4.8, 0x2f6fe0, 12); b.box(0, .7, -2.3, 2.6, 2.7, 2.6, 0xe0382b); b.box(0, 3.4, -2.3, 3.0, .25, 3.0, 0x333c4a);
      for (const x of [-1.31, 1.31]) b.box(x, 1.7, -2.3, .05, .9, 1.3, GLASS);
      b.cyl(0, 2.7, 2.6, .4, .55, 1.1, 0x23262d, 8); b.sph(0, 2.85, .3, .55, 0xffc933, 1, 1, .8, 1); b.sph(0, 1.75, 3.7, .26, 0xfff6d0, 1);
      b.box(0, .5, 4.1, 2.2, .35, .5, 0x333c4a); b.box(0, .85, -3.65, 2.6, .2, .3, 0x333c4a);
    } else {
      b.box(0, .55, 0, 2.8, 2.5, 7.0, color); b.box(0, 3.02, 0, 2.6, .18, 7.0, 0xfafafa);
      for (const x of [-1.41, 1.41]) for (let k = -2; k <= 2; k++) b.box(x, 1.6, k * 1.35, .05, .95, 1.0, GLASS);
      b.box(0, .5, 0, 2.5, .3, 7.4, DARK);
    }
    return b.mesh(BI.mat());
  }
  BI.Train = class Train {
    constructor(scene, W) {
      this.W = W; this.s = W.stations[0].s; this.v = 0; this.mode = 'wait'; this.timer = 2; this.cruise = 13; this.leaveIdx = -1; this.leaveDist = 0; this.stationIdx = 0; this.driven = false; this.dist = 0; this.puff = 0;
      this.cars = []; const lens = [8, 7, 7, 7], cols = [0, 0xffc933, 0x4cd07d, 0x3f8cff]; let off = 0;
      lens.forEach((len, i) => {
        const g = new THREE.Group(), body = trainBody(i ? 'wagon' : 'loco', cols[i]); body.frustumCulled = false; g.add(body);
        const wh = [], zs = i ? [-2.2, 2.2] : [2.8, 1.5, .2];
        const r = i ? .5 : .75; for (const z of zs) for (const x of [-1.05, 1.05]) { const h = new THREE.Group(); h.position.set(x, r, z); const m = new THREE.Mesh(BI.trainWheel(r), BI.mat()); h.add(m); g.add(h); wh.push({ m, r }); }
        scene.add(g); this.cars.push({ g, len, off: off + len / 2, wh, x: 0, z: 0, h: 0 }); off += len + .8;
      });
      this.total = off; this.update(0, null);
    }
    get front() { return this.cars[0]; }
    /* vorzeichenbehafteter Abstand der Lok-Front zum Halt i (positiv = noch davor, negativ = drüber hinaus) */
    offsetTo(i) { const L = this.W.track.L, d = (((this.W.stations[i].s - this.s + 15) % L) + L) % L - 15; return d; }
    nextStop() {
      let bi = -1, bd = 1e9; for (let i = 0; i < this.W.stations.length; i++) { if (i === this.leaveIdx) continue; const d = this.offsetTo(i); if (d < bd) { bd = d; bi = i; } }
      return { i: bi, d: bd, st: this.W.stations[bi] };
    }
    distToStop() { return this.nextStop().d; }
    update(dt, inp, fx) {
      const L = this.W.track.L;
      if (inp) {
        this.driven = true; const thr = inp.thr, maxV = 24 * (inp.turbo ? 1.2 : 1);
        const target = thr > .05 ? thr * maxV : 0, rate = thr < -.05 ? 14 : thr > .05 ? 4.5 : 2.2;
        this.v += BI.clamp(target - this.v, -rate * dt, rate * dt); this.mode = 'drive'; this.leaveIdx = -1;
      } else {
        if (this.driven) { this.driven = false; this.mode = 'run'; }
        if (this.mode === 'drive') this.mode = 'run';
        if (this.mode === 'wait') { this.v = 0; this.timer -= dt; if (this.timer <= 0) { this.mode = 'run'; this.leaveIdx = this.stationIdx; this.leaveDist = 0; } }
        else {
          const ns = this.nextStop(), d = Math.max(ns.d, 0);
          let target = Math.min(this.cruise, Math.sqrt(2 * 2.2 * Math.max(d - 1.5, 0)) + 1.2);
          this.v += BI.clamp(target - this.v, -3 * dt, 2 * dt);
          if (ns.d < 2.5 && this.v < 1.6) { this.mode = 'wait'; this.timer = 8; this.v = 0; this.s = ns.st.s; this.stationIdx = ns.i; }
        }
      }
      this.s = ((this.s + this.v * dt) % L + L) % L; this.dist += this.v * dt;
      if (this.leaveIdx >= 0) { this.leaveDist += this.v * dt; if (this.leaveDist > 20) this.leaveIdx = -1; }
      const a = {}, b = {};
      for (const c of this.cars) {
        this.W.trackAt(this.s - c.off + c.len * .33, a); this.W.trackAt(this.s - c.off - c.len * .33, b);
        c.x = (a.x + b.x) / 2; c.z = (a.z + b.z) / 2; c.h = Math.atan2(a.x - b.x, a.z - b.z);
        c.g.position.set(c.x, .1, c.z); c.g.rotation.y = c.h;
        for (const w of c.wh) w.m.rotation.x += this.v * dt / w.r;
      }
      if (fx && this.v > .5) { this.puff -= dt; if (this.puff <= 0) { this.puff = .14; const c = this.cars[0]; fx.emit(c.x + Math.sin(c.h) * 2.6, 3.9, c.z + Math.cos(c.h) * 2.6, (Math.random() - .5) * .8, 3 + this.v * .1, (Math.random() - .5) * .8, 1.4, 40, .95, .95, .95, -.4, .7); } }
    }
    /* Abstand zum nächsten Wagen */
    nearest(px, pz) { let best = 1e9; for (const c of this.cars) { const d = Math.hypot(px - c.x, pz - c.z) - c.len * .5; if (d < best) best = d; } return best; }
  };
  const tw = {};
  BI.trainWheel = r => tw[r] || (tw[r] = (() => { const b = new BI.Batch(1); b.cyl(0, -.12, 0, r, r, .24, 0x23262d, 12, 0, 0, Math.PI / 2); b.cyl(0, -.15, 0, r * .55, r * .55, .3, 0xe0382b, 8, 0, 0, Math.PI / 2); return b.mesh(BI.mat()).geometry; })());
})();
