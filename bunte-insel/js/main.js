'use strict';
/* Bunte Insel – Spielschleife, Steuerung, Kamera, Missionen, Figuren, Tiere, Verkehr, Tag/Nacht */
(function () {
  if (window.__biInitializing || window.__bi) return; /* verhindert doppelte Spiel- und Menü-Initialisierung */
  window.__biInitializing = true;
  const $ = id => document.getElementById(id), K = BI.WORLD, A = BI.audio, clamp = BI.clamp, TAU = BI.TAU;
  const save = Object.assign({ stars: 0, shirt: 0, hat: 0, pname: '', cu: { skin: 0, hair: 1, style: 1, pants: 0 }, sound: true, music: true, mpIcon: '🐶', night: false, intro: false, hero: 'jannis', pet: 'blitz', owned: [], equip: { hat: 'none', glasses: false, pack: false, teddy: false } }, BI.store.get('save', {}));
  let saveOk = true; const persist = () => { try { syncChar(); } catch (e) { } save.ts = Date.now(); saveOk = BI.store.set('save', save); };
  const coarse = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
  const isTouch = () => document.body.classList.contains('touch');
  A.setMuted(!save.sound); A.setMusic(save.music);

  /* ---------- Renderer, Szene, Himmel ---------- */
  const canvas = $('cv');
  let renderer;
  /* Zum Eingrenzen von Darstellungsfehlern: ?gl=1 erzwingt WebGL 1, ?gl=2 WebGL 2, ?aa=0 schaltet die Kantenglättung ab (sonst wählt der Browser selbst) */
  const glQ = (location.search.match(/[?&]gl=([12])/) || [])[1], aaQ = (location.search.match(/[?&]aa=([01])/) || [])[1];
  try { const ro = { canvas, antialias: aaQ ? aaQ === '1' : (!coarse || (navigator.deviceMemory || 4) >= 3), powerPreference: 'high-performance' }; if (glQ) { const c = canvas.getContext(glQ === '2' ? 'webgl2' : 'webgl', { antialias: ro.antialias, powerPreference: ro.powerPreference }); if (c) ro.context = c; } renderer = new THREE.WebGLRenderer(ro); }
  catch (e) { window.__biInitializing = false; $('loading').innerHTML = '<b>Dein Gerät kann die 3D-Welt leider nicht zeigen.</b><br>Bitte probiere einen anderen Browser aus.'; return; }
  let graphicsLost = false, graphicsReady = false;
  const graphicsNotice = document.createElement('div'); graphicsNotice.id = 'graphicsNotice'; graphicsNotice.hidden = true;
  graphicsNotice.innerHTML = '<strong>Die Grafikverbindung wird neu gestartet …</strong><button type="button">Spiel neu laden</button>';
  graphicsNotice.querySelector('button').onclick = () => location.reload(); document.body.appendChild(graphicsNotice);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); graphicsLost = true; graphicsNotice.hidden = false; }, false);
  canvas.addEventListener('webglcontextrestored', () => { graphicsLost = false; graphicsNotice.hidden = true; if (graphicsReady) { resize(); applyNight(); } }, false);
  const baseQuality = () => save.eco || save.gfx === 'eco' ? 3 : save.gfx === 'sharp' ? 0 : coarse ? 1 : 0;
  let quality = baseQuality();
  /* Grafikstufen 0–4 (q): Schärfe sinkt schrittweise; Oberflächen bleiben bis Stufe 3 an, Schatten bis Stufe 2, erst Stufe 4 ist die ganz einfache Optik (NG_TIER). Untergrenze = nie gröber als der Bildschirm selbst (Handy/Tablet 1 Pixel pro CSS-Pixel, PC/TV 0,85) – vorher bis 0,35/0,75 = pixelig */
  const QUAL = [2, coarse ? 1.8 : 1.6, coarse ? 1.55 : 1.25, coarse ? 1.35 : 1, 1], PIXEL_BUDGET = [4200000, 2800000, 2000000, 1500000, 1200000], NG_TIER = [0, 1, 1, 2, 3];
  const pixelRatioFor = (w, h) => { const dpr = window.devicePixelRatio || 1, floor = Math.min(dpr, coarse ? 1 : .85); return Math.max(floor, Math.min(dpr, QUAL[quality], Math.sqrt(PIXEL_BUDGET[quality] / (w * h)))); };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .45, 640);
  const hemi = new THREE.HemisphereLight(0xfff4e2, 0x7f9f5a, .74), sun = new THREE.DirectionalLight(0xffe8c2, .82);
  sun.position.set(60, 100, 40); scene.add(hemi, sun, sun.target);
  const NG = BI.NG; NG.init({ renderer, scene, sun, coarse, tier: NG_TIER[quality] });
  scene.fog = new THREE.Fog(0xcfe9ff, 130, 520);
  const skyGeo = new THREE.SphereGeometry(700, 48, 24), skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
  const sky = new THREE.Mesh(skyGeo, NG.on ? NG.skyMat() : new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -1; sky.scale.setScalar(.85); /* innerhalb der Sichtweite (640), sonst schneidet die Kamera ein rundes Loch in den Himmel */ scene.add(sky);
  const starPts = (() => { const n = 160, p = new Float32Array(n * 3), r = BI.rng(5); for (let i = 0; i < n; i++) { const a = r() * TAU, e = .15 + r() * 1.2, d = 650; p[i * 3] = Math.sin(a) * Math.cos(e) * d; p[i * 3 + 1] = Math.sin(e) * d; p[i * 3 + 2] = Math.cos(a) * Math.cos(e) * d; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }); const pts = new THREE.Points(g, m); scene.add(pts); return pts; })();
  const DAY = { top: new THREE.Color(0x58b4ff), hor: new THREE.Color(0xe4f3ff), fog: new THREE.Color(0xdcefff), hs: new THREE.Color(0xfff4e2), hg: new THREE.Color(0x7f9f5a), sun: new THREE.Color(0xffe8c2), wat: new THREE.Color(0x3aa8e8) };
  const NIGHT = { top: new THREE.Color(0x070d2a), hor: new THREE.Color(0x2a3a6a), fog: new THREE.Color(0x1a2548), hs: new THREE.Color(0x7f93d8), hg: new THREE.Color(0x3a4468), sun: new THREE.Color(0xa9bbff), wat: new THREE.Color(0x14407a) };
  const tmpC = new THREE.Color(), tmpD = new THREE.Color();
  let night = save.night ? 1 : 0, nightT = night;
  const mix2 = (a, b, out) => out.copy(a).lerp(b, night);
  let atlIn = false; /* unter der Erde (Atlantis) */
  let wxK = 0; const GREY = new THREE.Color(0x9aa6b4);
  /* Wetter-Dämpfung: Himmel, Nebel und Licht werden grauer (billig, ohne den Himmel neu zu färben) */
  function applyWx() {
    if (!NG.on) sky.material.color.setScalar(1 - .38 * wxK); else { const u = NG.U; mix2(DAY.top, NIGHT.top, u.biSky.value).lerp(tmpC.setHex(0x8fb4d8).multiplyScalar(1 - night * .8), wxK * .45); mix2(DAY.hor, NIGHT.hor, u.biHor.value).lerp(tmpC.setHex(0xc2ccd6).multiplyScalar(1 - night * .8), wxK * .7); u.biGnd.value.copy(hemi.groundColor); } mix2(DAY.fog, NIGHT.fog, scene.fog.color); scene.fog.color.lerp(tmpC.copy(GREY).multiplyScalar(1 - night * .8), wxK * .6); scene.background = scene.fog.color;
    hemi.intensity = BI.lerp(.74, .62, night) * (1 - .22 * wxK); sun.intensity = BI.lerp(.85, .4, night) * (1 - (NG.on ? .26 : .6) * wxK);
    if (atlIn) applyAtl(); if (roomIn) applyRoom();
  }
  /* Drinnen (js/stuben.js): warmes Zimmerlicht, dunkler Rand statt Himmel, Außenwelt aus (spart GPU) */
  let roomIn = null; const ROOM_L = { '': [0x2a2036, 0xfff0dc, 0xb09078, .8, 0xffe4bc, .72], hoehle: [0x0c0a18, 0xb8b0f0, 0x5a4a80, .72, 0xd0c0ff, .34], mond: [0x141432, 0xd8d8ff, 0x7068a0, .78, 0xd0d0ff, .52] };
  function applyRoom() { const L = ROOM_L[roomIn.mood || (roomIn.d.isle === 'zotik' ? 'mond' : '')], n = night * (roomIn.mood ? 0 : 1); scene.fog.color.setHex(L[0]); scene.fog.near = 60; scene.fog.far = 200; scene.background = scene.fog.color; hemi.color.setHex(L[1]); hemi.groundColor.setHex(L[2]); hemi.intensity = L[3] * (1 - .12 * n); sun.color.setHex(L[4]); sun.intensity = L[5] * (1 - .42 * n); if (NG.on) { const u = NG.U; u.biSky.value.setHex(0xe8dcc8); u.biHor.value.setHex(0xf4e4cc); u.biGnd.value.setHex(L[2]); } }
  function setRoomMood(R) { const was = roomIn; roomIn = R; if (!!was !== !!R) { sky.visible = starPts.visible = !R; if (W.clouds) W.clouds.visible = !R; weather.indoor = !!R || atlIn; for (const m of W.bigMeshes) m.visible = !R; } if (R) { BI._nacht = night > .5; applyRoom(); } else { scene.fog.near = 130; scene.fog.far = 520; applyNight(); } if (NG.scan) setTimeout(() => NG.shadows && NG.shadows() && NG.scan(), 60); }
  /* Atlantis: Höhle statt Himmel – Hauptwelt-Meshes aus (spart GPU), Nebel/Licht bläulich, kein Wetter */
  function applyAtl() { scene.fog.color.setHex(0x06304a); scene.fog.near = 50; scene.fog.far = 380; scene.background = scene.fog.color; hemi.color.setHex(0xa6dcf0); hemi.groundColor.setHex(0x1b4a66); hemi.intensity = .68; sun.color.setHex(0x9fd8ff); sun.intensity = .3; }
  function setAtlMood(on) { atlIn = on; sky.visible = starPts.visible = !on; if (W.clouds) W.clouds.visible = !on; weather.indoor = on; for (const m of W.bigMeshes) m.visible = !on; document.body.classList.toggle('underground', on); if (on) applyAtl(); else { scene.fog.near = 130; scene.fog.far = 520; applyNight(); } }
    function applyNight() {
    const n = night, mix = (a, b, out) => out.copy(a).lerp(b, n);
    const pos = skyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = clamp(pos.getY(i) / 700, 0, 1), k = Math.pow(y, .6); tmpC.copy(DAY.hor).lerp(NIGHT.hor, n); tmpD.copy(DAY.top).lerp(NIGHT.top, n); tmpC.lerp(tmpD, k); skyCol[i * 3] = tmpC.r; skyCol[i * 3 + 1] = tmpC.g; skyCol[i * 3 + 2] = tmpC.b; }
    skyGeo.attributes.color.needsUpdate = true;
    mix(DAY.fog, NIGHT.fog, scene.fog.color); scene.background = scene.fog.color;
    mix(DAY.hs, NIGHT.hs, hemi.color); mix(DAY.hg, NIGHT.hg, hemi.groundColor); hemi.intensity = BI.lerp(.74, .62, n);
    mix(DAY.sun, NIGHT.sun, sun.color); sun.intensity = BI.lerp(.85, .4, n);
    if (world) { world.water.material.color.copy(DAY.wat).lerp(NIGHT.wat, n); world.setNight(n); }
    applyWx(); starPts.material.opacity = n; BI.headMat.color.setHex(0xfff6d0).lerp(tmpC.setHex(0xffff9a), n); BI.tailMat.color.setHex(0xa02020).lerp(tmpC.setHex(0xff2a2a), n);
  }

  /* ---------- Welt, Effekte ---------- */
  let world = null; world = BI.buildWorld(scene);
  const W = world, fx = new BI.Fx(scene, 900); BI.groundYFn = (x, z) => W.groundY(x, z);
  applyNight();
  const miniC = $('mini'), miniS = 150, miniBase = document.createElement('canvas'); miniBase.width = miniBase.height = miniS * 2; world.minimap(miniBase.getContext('2d'), miniS * 2);
  miniC.width = miniC.height = miniS * 2;
  /* Die Mini-Map klappt bei Berührung auf und nach einer kurzen Ruhe wieder zu. */
  miniC.tabIndex = 0; miniC.setAttribute('role', 'button'); miniC.setAttribute('aria-label', 'Karte vergrößern');
  let miniFoldTimer = 0;
  const showMiniMap = () => { miniC.classList.add('zoomed'); miniC.setAttribute('aria-label', 'Karte geöffnet; sie klappt nach einer kurzen Pause wieder zu'); clearTimeout(miniFoldTimer); miniFoldTimer = setTimeout(() => { miniC.classList.remove('zoomed'); miniC.setAttribute('aria-label', 'Karte vergrößern'); }, 3200); };
  miniC.addEventListener('pointerdown', e => { e.stopPropagation(); showMiniMap(); }, { passive: true });
  miniC.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showMiniMap(); } });

  /* ---------- Fahrzeuge ---------- */
  const vehicles = [];
  function addVeh(type, x, z, h, opts) {
    const v = new BI.Vehicle(type, x, z, h, opts); const p = {}; W.resolve(x, z, v.r + .3, p); v.setPose(p.x, p.z, h); v.visual(0, 0); scene.add(v.root); vehicles.push(v); return v;
  }
  const homeVeh = []; /* Fahrzeuge der Häuser: kehren nach der Fahrt selbstständig heim */
  for (const s of W.vehicleSpawns) { const v = addVeh(s.type, s.x, s.z, s.h, s.color ? { color: s.color } : undefined); if (s.home != null) { v.home = { x: v.x, z: v.z, h: s.h, slot: s.home }; v.idleT = 0; homeVeh.push(v); } }
  addVeh('taxi', 9, -24, Math.PI); addVeh('car', 12, -30, Math.PI, { color: 0xe8453c }); addVeh('car', -9, 24, 0, { color: 0x3f8cff });
  addVeh('ice', -9, -36, Math.PI); addVeh('bus', 31, 9, Math.PI / 2); addVeh('bike', 14, -9, .5, { color: 0xff8a1f }); addVeh('bike', 150, 14, 1.2, { color: 0xff5a9a }); addVeh('bicycle', 7, 36, .4, { color: 0x3f8cff }); addVeh('scooter', -7, 36, -.4, { color: 0xff5a9a }); addVeh('bicycle', 80, 36, 2.2, { color: 0x4cd07d });
  addVeh('car', 150, -12, 1.6, { color: 0x4cd07d }); addVeh('rollator', 11, 33, .4); addVeh('rollator', 238, 28, 1.2, { color: 0x3fa0ff });
  const boatV = addVeh('boat', W.dock.x, W.dock.z, 0); boatV.setPose(W.dock.x, W.dock.z, 0);
  /* Mitspielen: diese Fahrzeuge stehen auf jedem Gerät gleich -> Nummer vi, damit ein Auto nur einmal existiert (fährt ein Freund, fährt es bei allen mit) */
  let ride = ''; /* Mitfahren: ID des Freundes, der gerade lenkt (leer = du fährst nicht mit) */
  let VEH_SYNC = vehicles.length; vehicles.forEach((v, i) => { if (!v.spec.drake && !v.spec.remote) { v.vi = i; v.sx = v.x; v.sz = v.z; v.sh = v.h; } });
  const traffic = [];
  for (let i = 0; i < 9; i++) {
    const dir = i % 2 ? -1 : 1, lane = dir > 0 ? K.RB + 2.2 : K.RB - 2.2, v = addVeh('car', 0, lane, 0, { color: BI.PAINT[(i * 3 + 1) % BI.PAINT.length], ai: true });
    const a = i / 9 * TAU + .4 + (i % 2) * .35;
    const tr = { v, a, dir, lane, sp: 8 + (i % 3) * 1.5, stopUntil: 0, rejoinAt: 0 };
    v.traffic = tr; v.vi = vehicles.length - 1;
    v.setPose(Math.sin(a) * lane, Math.cos(a) * lane, Math.atan2(Math.cos(a) * dir, -Math.sin(a) * dir));
    v.sx = v.x; v.sz = v.z; v.sh = v.h; traffic.push(tr);
  }
  VEH_SYNC = vehicles.length; // nur feste Fahrzeuge und deterministischer Verkehr; zufällig geparkte Autos bleiben lokal
  /* mehr Fahrzeuge: am Straßenrand geparkt (nicht auf der Ringstraße, damit der Verkehr nicht blockiert) */
  for (let i = 0, made = 0; i < 160 && made < 14; i++) {
    const dir = (Math.random() * 4) | 0, d = 24 + Math.random() * 120, off = (Math.random() < .5 ? -1 : 1) * (6.4 + Math.random() * 1.2), x = [d, -d, off, off][dir], z = [off, off, d, -d][dir], r = Math.hypot(x, z);
    if (Math.abs(r - K.RA) < 8 || Math.abs(r - K.RB) < 8 || W.railSdf(x, z) < 9 || !W.free(x, z, 2.6)) continue;
    const type = ['car', 'taxi', 'car', 'car', 'bike', 'bike', 'bus', 'ice'][made % 8]; addVeh(type, x, z, dir < 2 ? (Math.random() < .5 ? Math.PI / 2 : -Math.PI / 2) : (Math.random() < .5 ? 0 : Math.PI), { color: BI.PAINT[(Math.random() * BI.PAINT.length) | 0] }); made++;
  }
  const train = new BI.Train(scene, W);
  const trainVeh = { isTrain: true, spec: { name: 'Zug', icon: '🚂', max: 24, kind: 'train', horn: 'train', cam: 17 }, get x() { return train.cars[0].x; }, get z() { return train.cars[0].z; }, get h() { return train.cars[0].h; }, get v() { return train.v; }, siren: false, r: 3 };

  /* ---------- Spielfigur, Menschen, Tiere ---------- */
  let char = null, charChangedHook = null;
  const heroName = () => (save.pname || '').trim() || (save.hero === 'custom' ? 'Held' : BI.heroById(save.hero).name);
  function buildChar() {
    if (char) { char.dispose(); }
    char = BI.makeChar(charOpts({ hero: save.hero, shirt: save.shirt, hat: save.hat, eq: save.equip, cu: save.cu }, heroName())); scene.add(char.group); if (charChangedHook) charChangedHook(); return char;
  }
  /* Aussehen aus Held + Schrank (gekaufte Sachen gewinnen gegenüber dem Helden-Kostüm) */
  function charOpts(l, name) {
    const E = l.eq || {}, cu = l.cu || {}, H = BI.heroById(l.hero), po = H.o || {}, ac = k => !!E[k] || !!po[k], accs = { glasses: ac('glasses'), pack: ac('pack'), teddy: ac('teddy'), patch: ac('patch'), cape: ac('cape'), wings: ac('wings'), scarf: ac('scarf'), bowtie: ac('bowtie'), medal: ac('medal') };
    const xt = {}, nv = k => typeof E[k] === 'number' ? E[k] : 0; /* Style-Zubehör aus dem Spielzeugladen (Werte = Variante/Farbe) */
    if (E.watch) xt.watch = 1; if (E.headband) xt.headband = nv('headband') || 0xff6fae; if (E.earring) xt.earring = nv('earring') || 2; if (E.necklace) xt.necklace = nv('necklace') || 0xffd23f; if (E.mask) xt.mask = nv('mask') || 0xe0382b; if (E.rainbow) xt.rainbow = true; if (E.fox) xt.fox = true; if (nv('glassT')) { xt.glassT = nv('glassT'); xt.glasses = false; } if (nv('beard')) { xt.beard = nv('beard'); xt.beardc = 0x6b4423; } if (E.shoes) { xt.shoe = 0xff3d7f; xt.shoeT = 0; } /* Flitzeschuhe: knallpink */
    if (H.id === 'custom') { const acc = cu.acc || {}, a2 = k => ac(k) || !!acc[k]; const base = Object.assign({ shirt: BI.SHIRTS[l.shirt | 0] || BI.SHIRTS[0], pants: BI.PANTS[cu.pants | 0] || 0x3d4a7a, skin: BI.SKINS[cu.skin | 0], hair: BI.HAIRS[cu.hair | 0], style: BI.STYLES[cu.style | 0] === 'none' ? undefined : BI.STYLES[cu.style | 0], hat: E.hat && E.hat !== 'none' ? E.hat : BI.HATS[l.hat | 0] || 'none', name,
      eye: BI.EYES[cu.eye | 0], mouth: BI.MOUTHS[cu.mouth == null ? 1 : cu.mouth | 0], freckles: !!cu.fr, shoe: BI.SHOES[cu.shoe | 0], scale: BI.SIZES[cu.size == null ? 1 : cu.size | 0], dress: cu.top === 1, overall: cu.top === 2, stripe: !!cu.stripe, logo: BI.LOGOS[cu.logo | 0] || undefined },
      { glasses: a2('glasses'), pack: a2('pack'), teddy: a2('teddy'), patch: a2('patch'), cape: a2('cape'), wings: a2('wings'), fox: a2('fox'), rainbow: a2('rainbow'), scarf: ac('scarf'), bowtie: ac('bowtie'), medal: ac('medal') }); const ex = BI.cuOpts(cu); if (ex.glassT) base.glasses = false; return Object.assign(base, ex, xt); }
    return Object.assign({}, po, { hat: E.hat && E.hat !== 'none' ? E.hat : po.hat || 'none', name }, accs, xt);
  }
  const P = { x: 0, z: 26, y: 0, vy: 0, h: Math.PI, phase: 0, wave: 0, veh: null, speed: 0, step: 0 };
  buildChar(); char.group.position.set(P.x, 0, P.z);

  const npcs = [], SK = [0xffd2a8, 0xe0a979, 0x8d5a3b, 0xf3c9a0], HR = [0x6b4423, 0x222222, 0xd9a441, 0xa14a2b, 0xf3d98a], PN = [0x3d4a7a, 0x5a3d2b, 0x2d6a4f, 0x7a3d6a], rnd = a => a[(Math.random() * a.length) | 0];
  function mkNpc(x, z, o) {
    o = o || {}; const kid = !!o.kid, c = BI.makeChar(Object.assign({ shirt: BI.SHIRTS[(Math.random() * 6) | 0], pants: rnd(PN), hair: rnd(HR), style: rnd(['short','side','curly','pig','bun','bob','afro','braids','ponytail']), mouth: 'smile', hsc: kid ? 1.08 : 1, skin: o.skin || rnd(SK), hat: !kid && Math.random() < .15 ? 'cap' : kid && Math.random() < .3 ? 'party' : 'none', scale: kid ? .58 + Math.random() * .14 : .9 + Math.random() * .1 }, o.look || {}));
    const q = W.resolve(x, z, .6, {}), n = { c, x: q.x, z: q.z, h: Math.random() * TAU, tx: q.x, tz: q.z, wait: Math.random() * 3, phase: Math.random() * 6, hop: 0, wave: 0, spd: kid ? 2.4 + Math.random() * .9 : 1.4 + Math.random() * .9, kid, lead: o.lead || null, fd: o.fd || 0, fs: o.fs || 0, roam: o.roam || null, dancer: 0, style: 0 };
    n.spd0 = n.spd;
    if (o.persona) n.p = { name: o.persona[0], lines: o.persona[1], i: 0 };
    else { const pool = kid ? BI.TALK.kids : BI.TALK.adults, L = kid ? (mkNpc.kc = (mkNpc.kc || 0) + 1) : (mkNpc.ac = (mkNpc.ac || 0) + 1), pe = pool[(L - 1) % pool.length]; n.p = { name: kid && L > pool.length ? pe[0] + ' ' + String.fromCharCode(64 + Math.ceil(L / pool.length)) + '.' : kid ? pe[0] : L > pool.length ? pe[0].split(' ')[1] + ' ' + String.fromCharCode(64 + Math.ceil(L / pool.length)) + '.' : pe[0], lines: pe[1], i: 0 }; }
    c.group.position.set(n.x, 0, n.z); c.group.rotation.y = n.h;
    scene.add(c.group); npcs.push(n); return n;
  }
  const spot = () => W.randRoadPoint(Math.random, 0, 0, 0);
  for (let i = 0; i < 22; i++) { const p = spot(); mkNpc(p.x + (Math.abs(p.x) < 5 ? 6.5 : 0), p.z + (Math.abs(p.z) < 5 ? 6.5 : 0)); }
  for (let f = 0; f < 12; f++) { /* Familien: Eltern vorn, Kinder laufen hinterher */
    const p = spot(), skin = rnd(SK), lead = mkNpc(p.x + 6.5, p.z + 6.5, { skin }); lead.spd = 1.3;
    if (Math.random() < .55) mkNpc(p.x + 7.5, p.z + 6.5, { skin, lead, fd: .6, fs: 1.1 });
    const kids = 1 + ((Math.random() * 2) | 0); for (let k = 0; k < kids; k++) mkNpc(p.x + 6.5, p.z + 8, { skin, kid: true, lead, fd: 1.6 + k * .9, fs: (k % 2 ? 1 : -1) * (.7 + k * .3) });
  }
  for (let i = 0; i < 16; i++) { const p = spot(); mkNpc(p.x + 5, p.z + 5, { kid: true }); } /* spielende Kinder */
  /* Kleine, feste Nachbarschaften: eigenständige Gespräche und kurze Wege statt zufällig leerer Plätze. */
  const localCast = [
    { x: 0, z: 14, r: 7, people: [
      ['Lea die Malerin', -8, 0, false, { shirt: 0xff739f, style: 'bun', dress: true, scarf: 0xffd23f }, ['Ich male heute den Brunnen. Das Wasser glitzert wie ein Stern!', 'Manchmal darfst du die Farbe einfach laufen lassen.', 'Mein nächstes Bild zeigt alle Freunde der Insel.']],
      ['Sami der Musiker', 7, -1, false, { shirt: 0x3f8cff, skin: 0x8d5a3b, style: 'afro', hat: 'headphones' }, ['Hör mal! Der Brunnen gibt den Takt für mein Lied vor.', 'Jede Ecke der Insel klingt ein bisschen anders.', 'Vielleicht spielen wir später zusammen ein Konzert?']],
      ['Oma Ruth', -3, 5, false, { shirt: 0xb36bff, hair: 0xd9d9d9, style: 'bun', dress: true, glasses: true, scale: .88 }, ['Hier habe ich früher mit meinen Freunden gespielt.', 'Ein nettes Hallo macht einen grauen Tag bunt.', 'Von dieser Bank aus sieht man fast die ganze Insel.']],
      ['Momo', 4, 7, true, { shirt: 0xffd23f, skin: 0xe0a979, style: 'curly', pack: true }, ['Ich sammle Ideen für ein riesiges Abenteuer!', 'Der Brunnen ist unser geheimer Treffpunkt.', 'Wollen wir später den Spielplatz erkunden?']]
    ] },
    { x: -36, z: -116, r: 5, people: [
      ['Lina', -14, 0, true, { shirt: 0xff8fc8, style: 'pig', skin: 0x8d5a3b, pack: true }, ['In unserem Haus wohnt immer jemand, der mitspielt.', 'Ich übe gerade das Rückwärtslaufen. Gar nicht leicht!', 'Die Nachbarn winken, wenn ich zur Schule gehe.']],
      ['Arif der Nachbar', -4, 2, false, { shirt: 0x4cd07d, skin: 0xe0a979, style: 'short', glasses: true }, ['Ich gieße die Blumen vor unserem Wohnblock.', 'Wenn du Hilfe brauchst, frag ruhig bei uns nach.', 'Am Abend treffen wir uns hier zum Plaudern.']],
      ['Elsa', 6, 1, true, { shirt: 0xb36bff, style: 'braids', skin: 0xffd2a8, teddy: true }, ['Mein Teddy heißt Wolke. Er kennt jeden Weg nach Hause!', 'Wir spielen heute Verstecken zwischen den Häusern.', 'Gleich kommt meine Freundin Lina vorbei.']],
      ['Jona', 14, -1, false, { shirt: 0xffa742, skin: 0x8d5a3b, hair: 0x222222, hat: 'cap', overall: true }, ['Ich bringe den Nachbarn frische Brötchen.', 'Bei uns sagt jeder guten Morgen.', 'Die Haustüren sind bunt, damit man sich leicht zurechtfindet.']]
    ] },
    { x: -59, z: 56, r: 6, people: [
      ['Lotti', -10, -8, true, { shirt: 0xff5a8a, hair: 0xd9a441, style: 'ponytail' }, ['Ich rutsche am liebsten ganz schnell!', 'Bei der Schaukel zählen wir bis zehn.', 'Komm, wir spielen Fangen!']],
      ['Noah', 10, -7, true, { shirt: 0x4da3ff, skin: 0x8d5a3b, style: 'curly' }, ['Mein Rekord auf dem Trampolin ist sieben Sprünge.', 'Ich bin der Kapitän vom Sandkasten-Schiff!', 'Heute darf jeder bei unserem Spiel mitmachen.']],
      ['Kaya', 9, 10, true, { shirt: 0xffd23f, skin: 0xe0a979, style: 'braids', rainbow: true }, ['Die Wippe macht am meisten Spaß zu zweit.', 'Ich habe eine bunte Schatzkarte gemalt.', 'Vielleicht versteckt sich ein Stern beim Spielplatz.']],
      ['Tessa', -11, 10, false, { shirt: 0x57caa0, skin: 0xf3c9a0, style: 'bob', scarf: 0xff8fc8 }, ['Ich passe auf, dass alle sicher spielen können.', 'Eine kleine Pause auf der Bank tut immer gut.', 'Die Kinder haben heute ein neues Spiel erfunden.']]
    ] },
    { x: -112, z: 106, r: 5, people: [
      ['Bäuerin Alva', -8, -1, false, { shirt: 0xff8a1f, pants: 0x5a3d2b, skin: 0x8d5a3b, hat: 'cowboy', overall: true }, ['Heute haben wir die Felder und die Tiere versorgt.', 'Unsere Kühe mögen Besuch, wenn du ganz ruhig bist.', 'Die Äpfel im Hofladen sind frisch gepflückt.']],
      ['Tariq', 8, 1, false, { shirt: 0x4cd07d, skin: 0xe0a979, style: 'short', hat: 'cap', overall: true }, ['Der Traktor wartet schon auf die nächste Runde.', 'Nach der Arbeit gibt es Saft im Hofladen.', 'Ich zeige den Kindern, wo das Gemüse wächst.']],
      ['Nuri', 1, 7, true, { shirt: 0xffd23f, skin: 0x8d5a3b, style: 'afro', hat: 'cap' }, ['Ich kann schon drei Schafe auseinanderhalten!', 'Mein Lieblingsplatz ist neben der Scheune.', 'Morgen möchte ich beim Ernten helfen.']]
    ] },
    { x: 70, z: 30, r: 5, people: [
      ['Mara die Pfadfinderin', -9, 5, false, { shirt: 0x4cd07d, pants: 0x5a3d2b, skin: 0xe0a979, hat: 'cap', pack: true }, ['Wir erzählen am Lagerfeuer Geschichten von der Insel.', 'Mein Rucksack ist voller kleiner Entdeckungen.', 'Wenn es dunkel wird, leuchten die Sterne besonders schön.']],
      ['Bo', 9, 4, true, { shirt: 0x3f8cff, hair: 0x222222, skin: 0x8d5a3b, pack: true }, ['Ich habe mein Zelt ganz allein aufgebaut!', 'Heute suche ich ein Blatt, das wie ein Herz aussieht.', 'Die Nachtgeräusche klingen wie ein Abenteuer.']],
      ['Enya', 1, 9, true, { shirt: 0xff8fc8, hair: 0xa14a2b, style: 'side', scarf: 0xffd23f }, ['Mara kennt alle Sternbilder.', 'Am Lagerfeuer singen wir ein ganz leises Lied.', 'Ich habe einen besonders glatten Stein gefunden.']]
    ] },
    { x: 53, z: 119, r: 4, people: [
      ['Rieke', -5, -1, false, { shirt: 0x3fa0ff, style: 'bun', skin: 0x8d5a3b, glasses: true }, ['Am Freibad ist immer etwas los.', 'Denk an eine Pause nach dem Spielen im Wasser.', 'Die kleine Rutsche ist heute besonders beliebt.']],
      ['Timo', 2, -2, true, { shirt: 0xffd23f, style: 'short', skin: 0xe0a979, hat: 'cap' }, ['Ich übe Sprünge, erst mal nur auf dem Trockenen!', 'Mein Handtuch ist so bunt wie ein Regenbogen.', 'Nach dem Baden will ich ein Eis.']],
      ['Sunny', 6, 1, true, { shirt: 0xff6fae, style: 'pig', skin: 0xffd2a8, hat: 'flowers' }, ['Wer findet die größte Wasserwelle?', 'Ich kann schon fast einmal um das Becken laufen.', 'Das Planschbecken ist mein Lieblingsort.']]
    ] },
    { x: 0, z: -282, r: 8, people: [
      ['Lale die Buchhändlerin', -20, 0, false, { shirt: 0xb36bff, style: 'bob', skin: 0xe0a979, glasses: true }, ['In der Stadt kann man jeden Tag eine neue Geschichte finden.', 'Mein Lieblingsbuch handelt von einer kleinen Insel.', 'Wenn du etwas wissen willst, schau in die Bücherei.']],
      ['Yuki', -7, 2, true, { shirt: 0xffd23f, style: 'bob', skin: 0xf3c9a0, pack: true }, ['Ich zähle die bunten Schaufenster!', 'Der Stadtbrunnen plätschert ganz anders als der Inselbrunnen.', 'Manchmal treffe ich hier Freunde aus allen Vierteln.']],
      ['Enzo der Bäcker', 8, -1, false, { shirt: 0xffffff, pants: 0x5a3d2b, skin: 0x8d5a3b, hat: 'chef', overall: true }, ['Es duftet schon nach frischen Brötchen.', 'Ich teile meine Kekse gern mit den Nachbarn.', 'Früh am Morgen ist die Stadt ganz still.']],
      ['Luca', 20, 1, false, { shirt: 0x4da3ff, skin: 0xe0a979, style: 'curly', hat: 'cap', pack: true }, ['Ich bringe kleine Pakete durch die Stadt.', 'Die Brücke verbindet uns mit der großen Insel.', 'Kennst du schon das Café an der Hauptstraße?']]
    ] },
    { x: 285, z: 20, r: 7, people: [
      ['Pia die Schaustellerin', -8, 6, false, { shirt: 0xff5a8a, style: 'wavy', skin: 0x8d5a3b, hat: 'party' }, ['Willkommen auf dem Jahrmarkt! Heute lachen hier alle.', 'Die Musik hört man bis zur Brücke.', 'Mein Lieblingsplatz ist direkt am bunten Brunnen.']],
      ['Benji', 6, -7, true, { shirt: 0x4cd07d, skin: 0xe0a979, style: 'curly', hat: 'party' }, ['Ich will jede Attraktion einmal ausprobieren!', 'Die Lampen sehen aus wie kleine Bonbons.', 'Nach der Fahrt dreht sich alles noch ein bisschen.']],
      ['Mina', 9, 7, true, { shirt: 0xffd23f, skin: 0x8d5a3b, style: 'braids', rainbow: true }, ['Ich habe ein Ticket für das nächste Abenteuer!', 'Am Brunnen kann ich mir etwas wünschen.', 'Kommst du mit zum Karussell?']]
    ] }
  ];
  for (const area of localCast) for (const [name, dx, dz, kid, look, lines] of area.people) {
    const ox = area.x + dx, oz = area.z + dz; let x = ox, z = oz;
    for (let tryNo = 0; tryNo < 18 && !W.free(x, z, .7); tryNo++) {
      const a = tryNo * 2.39996, r = .9 + Math.sqrt(tryNo) * 1.4; x = ox + Math.sin(a) * r; z = oz + Math.cos(a) * r;
    }
    if (!W.free(x, z, .7)) continue;
    mkNpc(x, z, { kid, look, persona: [name, lines], roam: { x, z, r: area.r } });
  }
  function animalMesh(kind) {
    const b = new BI.Batch(1), g = new THREE.Group();
    if (kind === 'cow') { b.box(0, .75, 0, .9, .8, 1.7, 0xffffff); b.box(-.46, 1.1, .2, .06, .4, .5, 0x23262d); b.box(.46, 1.0, -.3, .06, .35, .5, 0x23262d); b.box(0, 1.55, .25, .5, .06, .6, 0x23262d); b.box(0, 1.05, .98, .5, .5, .5, 0xffffff); b.box(0, 1.05, 1.22, .36, .26, .08, 0xffb0b8); b.box(-.17, 1.5, .98, .08, .2, .08, 0xf3e9d2); b.box(.17, 1.5, .98, .08, .2, .08, 0xf3e9d2); for (const x of [-.3, .3]) for (const z of [-.6, .6]) b.box(x, 0, z, .2, .75, .2, 0xe8e8e8); }
    else if (kind === 'sheep') { b.sph(0, .85, 0, .6, 0xfafafa, 1, 1, .85, 1.3); b.sph(0, .95, .75, .27, 0x3a3a44, 1); for (const x of [-.22, .22]) for (const z of [-.4, .4]) b.box(x, 0, z, .14, .5, .14, 0x3a3a44); }
    else { b.sph(0, .35, 0, .38, 0xffe14a, 1, 1, .8, 1.2); b.sph(0, .72, .3, .2, 0xffe14a, 1); b.box(0, .66, .52, .14, .06, .18, 0xff8a1f); b.box(0, .02, 0, .5, .03, .6, 0xffe14a); }
    g.add(b.mesh(BI.mat())); return g;
  }
  const animals = [];
  const FR = W.farm;
  for (const [k, n] of [['cow', 4], ['sheep', 5]]) for (let i = 0; i < n; i++) {
    const m = animalMesh(k), a = { k, m, x: FR.x0 + Math.random() * (FR.x1 - FR.x0), z: FR.z0 + Math.random() * (FR.z1 - FR.z0), h: Math.random() * TAU, tx: 0, tz: 0, wait: Math.random() * 3, hop: 0, ph: Math.random() * 6 };
    a.tx = a.x; a.tz = a.z; scene.add(m); animals.push(a);
  }
  /* Pappnase: Jannis' Luftballon (an der Schnur), dazu eine große im Spielzeugladen */
  const pap = BI.makePappnase(); pap.group.scale.setScalar(.8); scene.add(pap.group); pap.wiggle = 0; pap.k = null;
  const strGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), str = new THREE.Line(strGeo, new THREE.LineBasicMaterial({ color: 0xffffff })); str.frustumCulled = false; scene.add(str);
  const kiteC = BI.makeKite(); kiteC.group.visible = false; scene.add(kiteC.group); kiteC.k = null;
  const kiteLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffffff })); kiteLine.frustumCulled = false; kiteLine.visible = false; scene.add(kiteLine);
  const shopPap = BI.makePappnase(), SH = W.spots.shop; shopPap.group.scale.setScalar(1.6); shopPap.group.position.set(SH.x + 2.3, 2.6, SH.z + 1.0); scene.add(shopPap.group);
  const shopStr = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(SH.x + 2.3, 2.6, SH.z + 1.0), new THREE.Vector3(SH.x + 1.4, 1.2, SH.z + 3.5)]), new THREE.LineBasicMaterial({ color: 0xffffff })); scene.add(shopStr);
  const keeper = BI.makeChar({ shirt: 0xb36bff, pants: 0x3d4a7a, hair: 0xa14a2b, skin: 0xf3c9a0, name: 'Frau Bunt' }); keeper.group.position.set(SH.keeper.x, 0, SH.keeper.z); keeper.group.rotation.y = Math.PI; scene.add(keeper.group);
  /* Blitz, der Polizeihund-Helfer: folgt, bellt, spürt Sterne auf */
  const pup = { d: BI.makePet(save.pet), name: (BI.PETS.find(q => q.id === save.pet) || BI.PETS[0]).name, x: P.x + 2.5, z: P.z + 1.5, h: 0, mode: 'follow', star: null, bark: 0, cd: 0, phase: 0, speed: 0, trick: null, trickIdx: 0, tricksDone: 0, fetch: null };
  scene.add(pup.d.group);
  const ducks = []; for (let i = 0; i < 3; i++) { const m = animalMesh('duck'); scene.add(m); ducks.push({ m, a: i * 2.1, r: 5 + i * 2 }); }

  /* ---------- Sterne ---------- */
  const NSTAR = 70, stars = [], sg = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? .42 : 1, a = i * Math.PI / 5; sg[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const starGeo = new THREE.ExtrudeGeometry(sg, { depth: .3, bevelEnabled: false }); starGeo.translate(0, 0, -.15);
  const starMesh = new THREE.InstancedMesh(starGeo, new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x9a6a00 }), NSTAR); starMesh.frustumCulled = false; starMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(starMesh);
  /* Regenbogen-Sterne: eigene Instanzen (6), Farben laufen im Regenbogen-Kreis, größer als normale Sterne */
  const RBCOL = [0xff3b3b, 0xff9a2e, 0xffe14a, 0x4cd07d, 0x3fa0ff, 0x9b4de0], bowMesh = new THREE.InstancedMesh(starGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 6), bowCol = new THREE.Color(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0); bowMesh.frustumCulled = false; bowMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let k = 0; k < 6; k++) { bowMesh.setMatrixAt(k, ZERO); bowCol.setHex(RBCOL[k]); bowMesh.setColorAt(k, bowCol); } scene.add(bowMesh);
  function starSpot(near) {
    for (let t = 0; t < 60; t++) {
      let x, z; if (near) { const a = Math.random() * TAU, d = 14 + Math.random() * 22; x = Math.sin(a) * d; z = Math.cos(a) * d; } else { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 168; x = Math.sin(a) * d; z = Math.cos(a) * d; }
      if (W.free(x, z, 1.2) && Math.hypot(x - W.lake.x, z - W.lake.z) > W.lake.r + 1) return { x, z };
    } return { x: 0, z: 40 };
  }
  for (let i = 0; i < NSTAR; i++) { const p = starSpot(i < 8); stars.push({ x: p.x, z: p.z, on: true, t: 0, ph: Math.random() * 6 }); }
  const dummy = new THREE.Object3D();

  /* ---------- Zustand ---------- */
  let orbitOff = false, creating = false, creatorFirst = false, state = 'menu', t = 0, toastT = 0, mission = null, offer = null, missionDelay = 0, everDrove = false, introT = 0, saveT = 0;
  const cam = { yaw: 0, pitch: .42, zoom: 1, off: 0, idle: 0, x: 0, y: 8, z: 40, dist: 8, ego: false, egoOff: 0 };
  const inp = { kx: 0, ky: 0, sx: 0, sy: 0, horn: false, turbo: false, act: false, aux: false, jump: false, hornEdge: false, up: false, down: false };
  const keys = {};

  let dlg = null;
  function say(txt, ms) { if (dlg) { const m = dlg.parse(txt); if (m) { dlg.show(m); return; } } A.speak(txt); const el = $('toast'); el.textContent = txt; el.classList.add('show'); toastT = ms || 2600; }
  const G = { camYaw: () => cam.yaw, skyLook: s => { cam.fw = s; }, makePappnase: BI.makePappnase, scene, camera, fx, W, A, P, vehicles, npcs, animals, say, addStars: n => addStars(n), userTrees: () => { const out = []; for (const it of build.items) if (it.t === 'tree') { if (!it.tr) it.tr = { x: it.gx * 4, z: it.gz * 4, top: 4, hp: 8, cd: 0, wob: 0 }; out.push(it.tr); } return out; } };
  const fun = BI.createFun(G), build = BI.createBuild(G), range = BI.createRange(G);
  let pax = 0, lastWarn = -9;
  const platPeople = W.stations.map(stn => {
    const arr = [], a = {};
    for (let i = 0; i < 3; i++) {
      W.trackAt(stn.s - 6 - i * 9, a); const px = Math.cos(a.h), pz = -Math.sin(a.h), q1 = [a.x + px * 5.4, a.z + pz * 5.4], q2 = [a.x - px * 5.4, a.z - pz * 5.4], q = Math.hypot(q1[0], q1[1]) < Math.hypot(q2[0], q2[1]) ? q1 : q2;
      const c = BI.makeChar({ shirt: BI.SHIRTS[(Math.random() * 6) | 0], pants: [0x3d4a7a, 0x5a3d2b, 0x2d6a4f][i % 3], hat: i === 1 ? 'cap' : 'none', hair: [0x6b4423, 0x222222, 0xd9a441][i % 3] });
      c.group.position.set(q[0], .2, q[1]); c.group.rotation.y = Math.atan2(a.x - q[0], a.z - q[1]); scene.add(c.group); arr.push({ c, x: q[0], z: q[1], leaveAt: 0, vis: true, ph: Math.random() * 6 });
    }
    return arr;
  });

  /* ---------- Einsteigen / Aussteigen ---------- */
  function nearVehicle() {
    let best = null, bd = 4.2;
    if (!P.veh && P.y < 3) {
      for (const v of vehicles) {
        if (v.netBy || (v.ai && !v.traffic)) continue;
        const d = Math.hypot(P.x - v.x, P.z - v.z) - v.interactReach;
        const reach = v.ai && Math.abs(v.v) > .7 ? 7.2 : 4.2;
        if (d < reach && (!best || d < bd)) { bd = d; best = v; }
      }
      const dt_ = train.nearest(P.x, P.z); if (dt_ < 4.2 && dt_ < bd) best = trainVeh;
      if (!best) { let rd = 25; for (const q of vehicles) if (q.spec.remote && !q.netBy) { const d = Math.hypot(P.x - q.x, P.z - q.z); if (d < rd) { rd = d; best = q; } } }
    }
    return best;
  }
  function enter(v) {
    if (build.active || v.netBy) return; if (v.type === 'keymobil') schluessel.ride();
    if (v.traffic && v.ai) {
      if (Math.abs(v.v) > .7) {
        v.traffic.stopUntil = t + 18;
        A.pop(); say('✋ Das Auto hält an. Geh hin und steig ein!', 2400); updateButtons(true);
        return;
      }
      v.ai = false; v.traffic.stopUntil = 0; v.traffic.rejoinAt = 0; v.v = 0;
    }
    fun.setDance(false); cam.ego = false; $('bCam').classList.remove('on'); cam.yaw = v.h + Math.PI; cam.idle = 0; P.veh = v; everDrove = true; meta.note('ride'); A.enter(); kids.earn(v.isTrain ? 'train' : v.spec.boat ? 'boat' : v.type === 'heli' || v.type === 'rcheli' ? 'heli' : 'ride');
    if (v.spec.remote) { v.driver = true; offer = null; mission = null; clearMissionVisuals(); updateHud(); updateButtons(true); say('🎮 ' + heroName() + ' steuert sein RC-Auto mit der Fernsteuerung!', 2400); return; }
    if (v.isTrain) { char.group.visible = false; v.siren = false; }
    else {
      v.driver = true; v.v = v.v || 0;
      if (v.spec.open && v.seat) { v.tilt.add(char.group); char.group.position.set(v.seat[0], v.seat[1] - (v.spec.stand ? 0 : .42), v.seat[2]); char.group.rotation.set(0, 0, 0); if (v.spec.stand) { char.pose(0, 0, false); char.armL.rotation.x = char.armR.rotation.x = -1.2; } else char.sit(); char.group.visible = true; } else char.group.visible = false;
    }
    if (v.isTrain) train.driven = true;
    offerMission(); updateButtons(true);
  }
  /* Fahrzeuge der Häuser (Limousine, Rutschauto, Hubschrauber): stehen sie 20 s verlassen und du bist weiter als 14 m weg, rollen sie zurück zum Haus */
  function updateHomeVeh(dt) {
    for (const v of homeVeh) {
      const hm = v.home; if (!hm) continue;
      if (P.veh === v || v.driver || Math.hypot(v.x - hm.x, v.z - hm.z) < 1.5) { v.idleT = 0; continue; }
      v.idleT += dt; const dp = Math.hypot(P.x - v.x, P.z - v.z);
      if ((v.idleT > 20 && dp > 14) || (v.idleT > 90 && dp > 6)) { fx.burst(v.x, 1.2, v.z, 10, [BI.C.white, BI.C.gold], 3, .8, 26, 3); v.v = 0; v.y = 0; v.vy = 0; v.setPose(hm.x, hm.z, hm.h); v.idleT = 0; fx.burst(hm.x, 1.2, hm.z, 10, [BI.C.white, BI.C.pink], 3, .8, 26, 3); }
    }
  }
  function leave(force) {
    const v = P.veh; if (!v) return;
    if (v.spec.remote) { A.leave(); cam.ego = false; $('bCam').classList.remove('on'); v.driver = null; v.v = 0; P.veh = null; mission = null; offer = null; clearMissionVisuals(); updateHud(); updateButtons(true); return; }
    if (v.isTrain && train.v > 3) { say('Halte den Zug an zum Aussteigen 🚂', 2200); return; }
    if (!force && v.spec.boat && Math.hypot(v.x - W.dock.x, v.z - W.dock.z) > 10) { say('⚓ Erst am Steg anlegen!', 2000); return; }
    if (!force && v.spec && v.spec.fly && !v.spec.drake && v.y > 1.2) { say(isTouch() ? 'Erst landen! 🚁 Mit ⬇ sinken' : 'Erst landen! 🚁 Mit X sinken', 2200); return; }
    A.leave(); cam.ego = false; $('bCam').classList.remove('on'); A.horn('car', false); A.siren('police', false); A.water(false);
    const lx = Math.cos(v.h), lz = -Math.sin(v.h), rad = v.isTrain ? 5.5 : v.spec.drake ? 0 : v.r + 1.3;
    let px = v.x + lx * rad, pz = v.z + lz * rad;
    if (v.isTrain) { const L = Math.hypot(v.x, v.z) || 1; px = v.x - v.x / L * 6; pz = v.z - v.z / L * 6; }
    if (v.spec.boat && !force) { px = .2; pz = 205.5; }
    if (!v.isTrain) { v.driver = null; v.siren = false; if (v.traffic) { v.ai = false; v.v = 0; v.traffic.rejoinAt = t + 20; } if (char.group.parent !== scene) { v.tilt.remove(char.group); scene.add(char.group); } char.group.rotation.set(0, 0, 0); }
    if (!v.isTrain && v.vi != null && net.connected()) { v.v = 0; net.send({ t: 'vp', l: [[v.vi, Math.round(v.x * 100) / 100, Math.round(v.z * 100) / 100, Math.round(v.h * 100) / 100]] }); } /* Auto bleibt bei allen am selben Platz stehen */
    P.veh = null; char.group.visible = true;
    const q = W.resolve(px, pz, .5, {}); P.x = q.x; P.z = q.z; P.h = v.h; P.y = W.groundY(P.x, P.z, P.y); P.vy = 0;
    if (v.spec.drake) { /* Abgestiegen: du bleibst dort (fällst nach unten), Zündel fliegt zurück zu seinem Platz */ if (Math.hypot(q.x - px, q.z - pz) < 2) P.y = Math.max(P.y, v.y); const hm = W.spots.drachenReit; v.setPose(hm.x, hm.z, hm.h); v.y = 0; v.vy = 0; v.v = 0; fx.burst(hm.x, 2, hm.z, 14, [BI.C.gold, BI.C.white, BI.C.pink], 4, 1, 28, 2); }
    mission = null; offer = null; clearMissionVisuals(); updateHud(); updateButtons(true);
  }

  /* ---------- Missionen ---------- */
  const MISSION_BY = { bicycle: 'courier', scooter: 'courier', police: 'patrol', ambulance: 'rescue', fire: 'fire', bus: 'bus', ice: 'ice', taxi: 'taxi', bike: 'courier', tractor: 'hay', train: 'train', heli: 'fly', boat: 'sail' };
  const MTITLE = { patrol: ['🚓', 'Streife fahren'], rescue: ['🚑', 'Notruf!'], fire: ['🚒', 'Feuerwehr-Einsatz'], bus: ['🚌', 'Bus-Linie'], ice: ['🍦', 'Eis-Lieferung'], taxi: ['🚕', 'Taxi-Fahrt'], courier: ['📦', 'Paket-Kurier'], hay: ['🌾', 'Heu einsammeln'], train: ['🚂', 'Zug-Fahrt'], fly: ['🚁', 'Rundflug'], sail: ['⛵', 'Segeltörn'] };
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 38, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beacon.position.y = 19; beacon.visible = false; scene.add(beacon);
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.5, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  beaconRing.rotation.x = -Math.PI / 2; beaconRing.position.y = .2; beaconRing.visible = false; scene.add(beaconRing);
  const flame = (() => { const g = new THREE.Group(), b = new BI.Batch(1); b.cone(0, 0, 0, 1.4, 3.4, 0xff7a1f, 7); b.cone(.5, 0, .3, .9, 2.4, 0xffc933, 6); b.cone(-.5, 0, -.2, .8, 2.0, 0xff4a1f, 6); g.add(b.mesh(BI.mat())); g.visible = false; scene.add(g); return g; })();
  let mNpc = null;
  function clearMissionVisuals() { beacon.visible = beaconRing.visible = flame.visible = false; if (mNpc) { scene.remove(mNpc.c.group); mNpc = null; } }
  function road(prev, min) { return W.randRoadPoint(Math.random, prev ? prev.x : (P.veh ? P.veh.x : P.x), prev ? prev.z : (P.veh ? P.veh.z : P.z), min || 55); }
  /* Aufträge starten nie von selbst: erst eine Anfrage – das Kind entscheidet (Ja/Nein, auch Taste J / N) */
  function offerMission() {
    mission = null; offer = null; clearMissionVisuals(); const v = P.veh; if (!v) { updateHud(); return; }
    const kind = MISSION_BY[v.isTrain ? 'train' : v.type]; if (kind && !(v.spec.remote)) offer = { kind, veh: v }; updateHud();
  }
  function answerOffer(yes) { if (!offer) return; const o = offer; offer = null; if (yes && P.veh === o.veh) { A.ding && A.ding(); startMission(true); } else { updateHud(); if (!yes) say('Alles klar – fahr einfach so los 😊', 1800); } }
  $('mYes').addEventListener('click', () => answerOffer(true)); $('mNo').addEventListener('click', () => answerOffer(false));
  function startMission(first) {
    if (!P.veh) { mission = null; clearMissionVisuals(); return; }
    const key = P.veh.isTrain ? 'train' : P.veh.type, kind = MISSION_BY[key]; if (!kind) { mission = null; clearMissionVisuals(); return; }
    const M = { kind, steps: [], i: 0 }; let p = null; rideSend({ t: 'mi', k: kind });
    const reach = (pt, label, npc, r) => ({ x: pt.x, z: pt.z, label, type: 'reach', npc: !!npc, r: r || 7 });
    if (kind === 'patrol') for (let i = 0; i < 3; i++) { p = road(p); M.steps.push(reach(p, 'Kontrollpunkt ' + (i + 1) + ' von 3')); }
    else if (kind === 'rescue') { p = road(null, 60); M.steps.push(reach(p, 'Verletzten abholen 🩹', true, 8)); M.steps.push(reach(W.spots.hospital, 'Ab ins Krankenhaus 🏥', false, 9)); }
    else if (kind === 'fire') { p = road(null, 70); M.steps.push({ x: p.x, z: p.z, label: 'Feuer löschen! Halte 💦 gedrückt', type: 'spray', r: 24, prog: 0 }); }
    else if (kind === 'bus') for (let i = 0; i < 3; i++) { p = road(p, 60); M.steps.push(reach(p, 'Haltestelle ' + (i + 1) + ' von 3 🚏', true, 9)); }
    else if (kind === 'ice') for (let i = 0; i < 3; i++) { p = road(p, 50); M.steps.push(reach(p, 'Eis für Kind ' + (i + 1) + ' von 3', true, 8)); }
    else if (kind === 'taxi') { p = road(null, 50); M.steps.push(reach(p, 'Fahrgast abholen 🙋', true, 7)); const q = road(p, 90); M.steps.push(reach(q, 'Fahrgast zum Ziel bringen 📍', false, 8)); }
    else if (kind === 'courier') for (let i = 0; i < 4; i++) { p = road(p, 45); M.steps.push(reach(p, 'Päckchen ' + (i + 1) + ' von 4', false, 7)); }
    else if (kind === 'hay') for (let i = 0; i < 5; i++) { let q = null; for (let k = 0; k < 40 && !q; k++) { const x = -130 + Math.random() * 70, z = 30 + Math.random() * 90; if (W.free(x, z, 2.2) && Math.hypot(x - W.lake.x, z - W.lake.z) > 20) q = { x, z }; } M.steps.push(reach(q || { x: -80, z: 100 }, 'Heuballen ' + (i + 1) + ' von 5 🌾', false, 4.5)); }
    else if (kind === 'train') {
      const ns = train.nextStop(); let i0 = ns.i; if (Math.abs(train.offsetTo(i0)) < 4 && train.v < 1) i0 = (i0 + 1) % W.stations.length;
      for (let k = 0; k < 3; k++) { const idx = (i0 + k) % W.stations.length, stn = W.stations[idx]; M.steps.push({ type: 'tstop', idx, x: stn.x, z: stn.z, label: 'Halt: ' + stn.name + ' ' + stn.icon, phase: 'drive', timer: 0, prec: 0, speeding: false, shown: '' }); }
    }
    else if (kind === 'sail') {
      for (let i = 0; i < 4; i++) { const a = .5 + Math.random() * (TAU - 1), d = 222 + Math.random() * 70; M.steps.push(reach({ x: Math.sin(a) * d, z: Math.cos(a) * d }, 'Boje ' + (i + 1) + ' von 4 🛟', false, 9)); }
      M.steps.push(reach({ x: W.dock.x + 2, z: W.dock.z + 5 }, 'Zurück zum Steg ⚓', false, 8));
    }
    else if (kind === 'fly') {
      for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, d = 30 + Math.random() * 100; M.steps.push({ x: Math.sin(a) * d, z: Math.cos(a) * d, y: 16 + Math.random() * 22, label: 'Fliege durch den Ring ' + (i + 1) + ' von 4 ⭕', type: 'reach', r: 9, air: true }); }
      M.steps.push({ x: W.spots.helipad.x, z: W.spots.helipad.z, label: 'Lande auf dem Landeplatz 🅷', type: 'land' });
    }
    mission = M; showStep(); updateHud();
    if (first && !save.intro) { save.intro = true; persist(); }
  }
  function showStep() {
    const M = mission; if (!M) return; const s = M.steps[M.i];
    if (mNpc) { scene.remove(mNpc.c.group); mNpc = null; }
    const col = { patrol: 0x3f8cff, rescue: 0xff4a4a, fire: 0xff7a1f, bus: 0xffc933, ice: 0xff8fc8, taxi: 0xffd23f, courier: 0x4cd07d, hay: 0xe8c85a, train: 0x7a5ce0, fly: 0x4da3ff, sail: 0x2d8cff }[M.kind];
    beacon.material.color.setHex(col); beaconRing.material.color.setHex(col);
    const hasPos = s.type === 'reach' || s.type === 'spray' || s.type === 'tstop' || s.type === 'land';
    beacon.visible = beaconRing.visible = hasPos && s.type !== 'spray'; flame.visible = s.type === 'spray';
    if (hasPos) { beacon.position.x = beaconRing.position.x = s.x; beacon.position.z = beaconRing.position.z = s.z; beaconRing.position.y = s.air ? s.y : .2; beaconRing.userData.k = s.air ? 2.6 : 1; beacon.position.y = s.air ? s.y + 19 : 19; }
    if (s.type === 'spray') { flame.position.set(s.x + (Math.abs(s.x) > Math.abs(s.z) ? 0 : 5), 0, s.z + (Math.abs(s.x) > Math.abs(s.z) ? 5 : 0)); flame.scale.setScalar(1); s.fx = flame.position.x; s.fz = flame.position.z; }
    if (s.npc) { const c = BI.makeChar({ shirt: BI.SHIRTS[(Math.random() * 6) | 0], hat: Math.random() < .5 ? 'none' : 'cap' }); c.group.position.set(s.x + 3.2, 0, s.z + 1); c.group.rotation.y = -1.2; scene.add(c.group); mNpc = { c, x: s.x + 3.2, z: s.z + 1 }; }
  }
  function stepDone() {
    const M = mission, s = M.steps[M.i]; A.star(); addStars(1); rideSend({ t: 'ms', n: M.i + 1 >= M.steps.length ? 6 : 1 });
    const px = s.type === 'spray' ? s.fx : s.type === 'lap' ? P.veh.x : s.x, pz = s.type === 'spray' ? s.fz : s.type === 'lap' ? P.veh.z : s.z;
    fx.burst(px, s.air ? s.y : 2, pz, 26, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.green], 8, 1.4, 26, 9);
    if (mNpc) { fx.burst(mNpc.x, 2.2, mNpc.z, 8, [BI.C.pink], 3, 1.2, 40, -1); }
    M.i++;
    if (M.i >= M.steps.length) {
      A.fanfare(); addStars(5); say('🎉 Super gemacht! +5 ⭐', 2800); autoRadio.banner('AUFTRAG GESCHAFFT!', '+5 ⭐'); story.note('mission'); fx.burst(P.veh.x, 3, P.veh.z, 60, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.green, BI.C.orange], 11, 1.8, 26, 9);
      mission = null; clearMissionVisuals(); missionDelay = 3; updateHud();
    } else { showStep(); updateHud(); }
  }
  function updateMission(dt) {
    if (!P.veh) return;
    if (!mission) { if (missionDelay > 0) { missionDelay -= dt; if (missionDelay <= 0) offerMission(); } return; }
    const M = mission, s = M.steps[M.i], v = P.veh;
    if (s.type === 'reach') { if (Math.hypot(v.x - s.x, v.z - s.z) < s.r && (!s.air || Math.abs((v.y || 0) - s.y) < 7)) stepDone(); }
    else if (s.type === 'land') { if (Math.hypot(v.x - s.x, v.z - s.z) < 9 && (v.y || 0) < 1.6 && Math.abs(v.v) < 2.5) stepDone(); }
    else if (s.type === 'tstop') {
      const off = train.offsetTo(s.idx); let ph = s.phase;
      if (ph === 'drive') { if (Math.abs(off) < 6 && train.v < .6) { s.prec = Math.abs(off); setPhase(s, 'arrived'); A.ding(); say('🚉 Angekommen! Drücke 🚪 Türen', 2600); } else { const missed = off < -12; if (missed !== !!s.missed) { s.missed = missed; updateHud(); } } }
      else if (ph === 'arrived') { if (train.v > 1) setPhase(s, 'drive'); }
      else if (ph === 'doors') { s.timer -= dt; if (s.timer <= 0) { setPhase(s, 'open'); A.ding(); say('Alle sind drin! Türen schließen 🚪', 2400); } }
    }
    else if (s.type === 'spray') {
      const d = Math.hypot(v.x - s.fx, v.z - s.fz);
      if (d < s.r && inp.horn && v.spec.water) { s.prog += dt / 3; flame.scale.setScalar(Math.max(.05, 1 - s.prog)); fx.emit(s.fx + (Math.random() - .5) * 2, 1 + Math.random() * 3, s.fz + (Math.random() - .5) * 2, 0, 2, 0, 1, 70, .6, .6, .6, -1, .6); if (s.prog >= 1) { flame.visible = false; stepDone(); } }
      else if (flame.visible) { flame.scale.y = 1 - s.prog * .9 + Math.sin(t * 14) * .08; if (Math.random() < dt * 12) fx.emit(s.fx + (Math.random() - .5) * 1.5, 3, s.fz + (Math.random() - .5) * 1.5, 0, 3, 0, 1.1, 60, .3, .3, .3, -1, .5); }
    }
    if (mNpc) { mNpc.c.pose(t * 6, .2, true); mNpc.c.group.position.y = W.groundY(mNpc.x, mNpc.z) + Math.abs(Math.sin(t * 5)) * .25; }
    beacon.material.opacity = .26 + Math.sin(t * 4) * .08; beaconRing.scale.setScalar((beaconRing.userData.k || 1) * (1 + (t * 1.3 % 1) * .6)); beaconRing.material.opacity = .7 * (1 - (t * 1.3 % 1));
  }
  function setPhase(s, p) { s.phase = p; updateHud(); }
  function phaseText(s) {
    if (s.phase === 'arrived') return 'Angekommen! Türen öffnen 🚪';
    if (s.phase === 'doors') return 'Fahrgäste steigen ein … 👥';
    if (s.phase === 'open') return 'Türen schließen 🚪';
    return s.missed ? 'Verpasst! Fahre eine Runde weiter 🔄' : s.label + ' – langsam heranfahren';
  }
  function trainDoors() {
    const M = mission, s = M && M.steps[M.i];
    if (!s || s.type !== 'tstop') { A.pop(); say('🚂 Fahre zum nächsten Bahnhof und halte am Schild', 2000); return; }
    if (s.phase === 'arrived') { setPhase(s, 'doors'); s.timer = 3.4; A.ding(); platPeople[s.idx].forEach((p, i) => { p.leaveAt = t + .5 + i * .9; }); pax = Math.max(0, pax - ((Math.random() * 3) | 0)); }
    else if (s.phase === 'open') {
      A.ding(); const bonus = (s.prec < 1.5 ? 2 : s.prec < 3.5 ? 1 : 0) + (s.speeding ? 0 : 1);
      if (bonus) { addStars(bonus); say('🚉 Super Halt! +' + (bonus + 1) + ' ⭐ (genau & nicht zu schnell)', 2600); }
      stepDone();
    } else if (s.phase === 'doors') say('Moment, Fahrgäste steigen ein …', 1300);
    else say('Erst am Bahnsteig anhalten 🚉', 1500);
  }
  function trainLimit() { const ns = train.nextStop(); return ns.d < 90 && ns.d > -12 ? 10 : 22; }
  const gauge = $('gauge');
  function updateGauge() {
    const v = P.veh; if (!v || !(v.isTrain || v.spec.fly) || state !== 'play') { gauge.hidden = true; return; }
    gauge.hidden = false;
    if (v.isTrain) {
      const lim = trainLimit(), over = train.v > lim + 1.5; $('gVal').textContent = Math.round(train.v * 3.6); $('gUnit').textContent = 'km/h'; $('gSub').textContent = 'Limit ' + Math.round(lim * 3.6) + ' · 👥 ' + pax; gauge.classList.toggle('warn', over);
      if (over) { const s = mission && mission.steps[mission.i]; if (s && s.type === 'tstop') s.speeding = true; if (t - lastWarn > 5) { lastWarn = t; say('🐌 Zu schnell! Langsamer fahren', 1600); } }
    } else { $('gVal').textContent = Math.round(v.y); $('gUnit').textContent = 'm Höhe'; $('gSub').textContent = Math.round(Math.abs(v.v) * 3.6) + ' km/h'; gauge.classList.remove('warn'); }
  }
  function addStars(n) { save.stars += n; if (n > 0 && n <= 50 && einstieg) einstieg.stars(n); /* Wochen-Ereignis: normale Belohnungen zählen, Geheimcodes nicht */ $('starN').textContent = save.stars; $('stars').classList.remove('pop'); void $('stars').offsetWidth; $('stars').classList.add('pop'); saveT = 1.5; if (n > 0) try { feel.star(n); pad.rumble(70, .35, .1); } catch (e) { } }

  /* ---------- HUD ---------- */
  const mCard = $('mission'), arrow = $('mArrow');
  function updateHud() {
    const M = mission; mCard.classList.toggle('offer', !!offer); $('mOffer').hidden = !offer;
    if (offer && !M) { const [ic, ti] = MTITLE[offer.kind]; $('mIcon').textContent = ic; $('mTitle').textContent = ti; $('mText').textContent = 'Auftrag annehmen?'; mCard.hidden = false; mCard.classList.remove('min'); if (state === 'play' && ('o' + offer.kind) !== spoke) { spoke = 'o' + offer.kind; A.speak(ti + '. Möchtest du den Auftrag annehmen?'); } }
    else if (M) {
      const s = M.steps[M.i], [ic, ti] = MTITLE[M.kind];
      $('mIcon').textContent = ic; $('mTitle').textContent = ti + (M.steps.length > 1 ? ' · ' + (M.i + 1) + '/' + M.steps.length : ''); $('mText').textContent = s.type === 'tstop' ? phaseText(s) : s.label; mCard.hidden = false; const sk = M.kind + M.i + s.type; if (sk !== spoke && state === 'play') { spoke = sk; if (s.type !== 'tstop') A.speak(s.label); }
    } else if (guide && state === 'play') {
      $('mIcon').textContent = guide.d.icon; $('mTitle').textContent = '🧭 Ziel'; $('mText').textContent = guide.d.name; mCard.hidden = false;
    } else mCard.hidden = true;
    $('starN').textContent = save.stars;
  }
  const PLACE_FIRST = new Set(['schluessel', 'sammeln', 'arcade', 'maerchen', 'fussball', 'huepf', 'taschi', 'wunsch', 'schatz', 'bauland', 'dampf', 'drachen', 'einsatz', 'rainbow']);
  let btnSig = '';
  /* Alle Aktionen, die zu Fuß gerade möglich sind, in fester Reihenfolge: 1. = A-Knopf, 2. = X-Knopf (vierter Knopf). Beschriftung und Ausführung kommen aus derselben Liste. */
  function footActs(c) {
    if (c.rideN) return [{ ic: '🙋', nm: 'Mitfahren', run: () => startRide(c.rideN.id) }];
    const L = [], near = c.near, fl = c.flatN;
    if (near) L.push({ ic: near.spec.remote ? '🎮' : near.ai && near.traffic && Math.abs(near.v) > .7 ? '✋' : near.spec.icon, nm: near.spec.remote ? 'Fernsteuern' : near.ai && near.traffic && Math.abs(near.v) > .7 ? 'Anhalten' : 'Einsteigen', run: () => enter(near) });
    if (c.shopNear) L.push({ ic: '🛒', nm: 'Einkaufen', run: openShop });
    if (c.rangeNear) L.push({ ic: '🎯', nm: 'Schießstand', run: openRange });
    if (c.chestNear) L.push({ ic: '💰', nm: 'Schatz', run: openChest });
    if (fl) L.push(fl.k === 'room' ? (fl.f === myFlat() ? { ic: '🛋️', nm: 'Einrichten' } : { ic: '❤️', nm: 'Herz schenken' }) : fl.k === 'bed' ? { ic: '🛏️', nm: 'Schlafen' } : fl.k === 'ward' ? { ic: '👕', nm: 'Umziehen' } : { ic: '💬', nm: PARENT[fl.f.i][fl.k === 'mama' ? 0 : 1].name });
    if (fl) L[L.length - 1].run = () => flatAct(fl);
    if (c.placeN) { const pl = placeLabel(c.placeN); L.push({ ic: pl[0], nm: pl[1], run: () => placeAct(c.placeN) }); }
    if (c.npcN && !(c.placeN && c.placeN.src === 'npc')) L.push({ ic: '💬', nm: c.npcN.p.name.split(' ')[0], run: () => talkNpc(c.npcN) });
    return L;
  }
  /* Die drei Knöpfe zu Fuß zeigen NUR, was gerade möglich ist: A = wichtigste Aktion, X = „Baum hauen“ (nur am Baum) sonst die zweite, Y = die dritte. Nichts da → Knopf weg. */
  function footSlots(c) { const L = footActs(c); if (c.rideN) return L; const tr = c.tree ? { ic: '🪓', nm: 'Baum hauen', run: doPunch } : null; return tr ? [L[0], tr, L[1]] : [L[0], L[1], L[2]]; }
  function footNow() { const nr = nearRide(), pn = nr ? null : placeNear(); return footSlots({ rideN: nr, near: nr || (pn && PLACE_FIRST.has(pn.src)) ? null : nearVehicle(), shopNear: !nr && nearCounter(), rangeNear: !nr && nearRange(), chestNear: !nr && nearChest(), flatN: nr ? null : flatNear(), placeN: pn, npcN: nr ? null : npcNear(), tree: nr ? null : fun.nearTree() }); }
  function updateButtons(force) {
    const v = P.veh, rideN = state === 'play' && !v && !ride && !build.active ? nearRide() : null; let near = state === 'play' && !v && !ride && !rideN && !build.active ? nearVehicle() : null; const spec = v ? v.spec : null;
    const tree = state === 'play' && !v && !build.active ? fun.nearTree() : null, shopNear = state === 'play' && !v && !build.active && !shopOpen && nearCounter(), rangeNear = state === 'play' && !rs.ui && nearRange(), flatN = state === 'play' && !rs.ui && !wardOpen ? flatNear() : null, placeN = state === 'play' ? placeNear() : null, driveIn = state === 'play' && v ? cinema.near() : null, chestNear = state === 'play' && !v && !build.active && !shopOpen && nearChest();
    if (near && placeN && PLACE_FIRST.has(placeN.src)) near = null; /* Spielautomat & Co. gehen vor einem geparkten Fahrzeug in der Nähe */
    const npcN = state === 'play' && !v && !ride && !rideN && !build.active && sl.t < 0 ? npcNear() : null, Lf = !v && !ride && !rideN && state === 'play' ? footSlots({ rideN: null, near, shopNear, rangeNear, chestNear, flatN, placeN, npcN, tree }) : [];
    const sig = [!!v, ride, rideN && rideN.id, near && (near.isTrain ? 'train' : near.type + (near.ai && near.traffic && Math.abs(near.v) > .7 ? '-stop' : '')), spec && spec.kind, spec && (spec.siren || spec.water || spec.horn), spec && !!spec.fly, spec && !!spec.remote, !!driveIn, build.active, !!tree, shopNear, chestNear, rangeNear, flatN && (flatN.k + (flatN.f === myFlat())), placeN && (placeN.src + (placeN.n ? placeN.n.k : placeN.a ? placeN.a.k : placeN.npc ? placeN.npc.p.name : '')), npcN && npcN.p.name, Lf.map(q => q ? q.ic + q.nm : '-').join('+')].join('|');
    if (sig === btnSig && !force) return; btnSig = sig;
    const act = $('bAct'), horn = $('bHorn'), aux = $('bAux'), jump = $('bJump');
    if (ride || rideN || v) act.classList.remove('idle');
    if (ride) { act.hidden = false; act.innerHTML = '<b>🚪</b><small>Aussteigen</small>'; act.classList.remove('pulse'); horn.hidden = false; horn.innerHTML = '<b>📣</b><small>Hupe</small>'; jump.hidden = true; aux.hidden = true; }
    else if (rideN) { act.hidden = false; act.innerHTML = '<b>🙋</b><small>Mitfahren</small>'; act.classList.add('pulse'); jump.hidden = false; jump.innerHTML = '<b>⤒</b><small>Springen</small>'; horn.hidden = false; horn.innerHTML = '<b>👋</b><small>Hallo!</small>'; aux.hidden = true; }
    else if (v) {
      act.hidden = false; act.innerHTML = spec.remote ? '<b>🎮</b><small>Zurück</small>' : driveIn ? '<b>🎬</b><small>Autokino</small>' : '<b>🚪</b><small>Aussteigen</small>'; act.classList.remove('pulse');
      if (spec.fly) { jump.innerHTML = '<b>⬆</b><small>Steigen</small>'; horn.innerHTML = '<b>🔔</b><small>Klingel</small>'; aux.innerHTML = '<b>⬇</b><small>Sinken</small>'; aux.hidden = false; }
      else {
        jump.innerHTML = '<b>🚀</b><small>Turbo</small>';
        horn.innerHTML = spec.water ? '<b>💦</b><small>Wasser</small>' : spec.horn === 'melody' ? '<b>🎵</b><small>Eis-Lied</small>' : '<b>📣</b><small>' + (v.isTrain ? 'Pfeife' : 'Hupe') + '</small>';
        aux.hidden = !(spec.siren || v.isTrain); aux.innerHTML = v.isTrain ? '<b>🚪</b><small>Türen</small>' : '<b>🚨</b><small>Sirene</small>';
      }
      jump.hidden = false; horn.hidden = false;
    } else {
      const [s0, s1, s2] = Lf, slot = (btn, q, pulse) => { btn.hidden = !q; if (q) btn.innerHTML = '<b>' + q.ic + '</b><small>' + q.nm + '</small>'; btn.classList.toggle('pulse', !!q && pulse); };
      act.classList.remove('idle'); slot(act, s0, true); slot(aux, s1, !!s1 && s1.nm !== 'Baum hauen'); slot(horn, s2, true); jump.hidden = false; jump.innerHTML = '<b>⤒</b><small>Springen</small>';
    }
  }
  function drawMini() {
    const c = miniC.getContext('2d'); c.clearRect(0, 0, miniC.width, miniC.height);
    const S = miniS * 2, px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z, ph = P.veh ? P.veh.h : P.h;
    const local = BI.PRISMA && Math.hypot(px - BI.PRISMA.x, pz - BI.PRISMA.z) < BI.PRISMA.R + 34;
    const mapX = local ? BI.PRISMA.x : 0, mapZ = local ? BI.PRISMA.z : 0, mapRange = local ? BI.PRISMA.R + 24 : K.MAP;
    const k = S / (2 * mapRange), X = x => S / 2 + (x - mapX) * k, Y = z => S / 2 + (z - mapZ) * k;
    if (!local) c.drawImage(miniBase, 0, 0); else {
      c.fillStyle = '#48bce0'; c.fillRect(0, 0, S, S);
      c.fillStyle = '#f4dfa0'; c.beginPath(); c.arc(X(mapX), Y(mapZ), (BI.PRISMA.R + 9) * k, 0, TAU); c.fill();
      c.fillStyle = '#74d59c'; c.beginPath(); c.arc(X(mapX), Y(mapZ), (BI.PRISMA.R - 5) * k, 0, TAU); c.fill();
      c.strokeStyle = '#f7e8bd'; c.lineWidth = Math.max(2, 5 * k); c.beginPath(); c.moveTo(X(BI.PRISMA.entry.x), Y(BI.PRISMA.entry.z)); c.lineTo(X(mapX), Y(mapZ)); c.stroke();
      for (const q of (W.spots.prismaZones || [])) { const x = X(q.x), y = Y(q.z); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = '#183650'; c.font = '15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.icon, x, y); }
    }
    let target = null;
    if (guide) target = guide.d.at();
    else if (mission) {
      const s = mission.steps[mission.i];
      if (s.type !== 'lap') target = { x: s.type === 'spray' ? s.fx : s.x, z: s.type === 'spray' ? s.fz : s.z };
    }
    /* Aktives Ziel samt Richtungslinie: Die Inselkarte bleibt nordfest, der Weg passt sich laufend an. */
    if (target && Number.isFinite(target.x) && Number.isFinite(target.z)) {
      c.save(); c.setLineDash([5, 5]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(X(px), Y(pz)); c.lineTo(X(target.x), Y(target.z)); c.stroke(); c.restore();
      c.fillStyle = '#ff315b'; c.strokeStyle = '#fff'; c.lineWidth = 3;
      c.beginPath(); c.arc(X(target.x), Y(target.z), 8 + Math.sin(t * 5) * 1.5, 0, TAU); c.fill(); c.stroke();
    }
    /* Nahe Orte als kleine, echte Karten-Highlights; die Auswahl folgt der Spielerposition. */
    const nearby = [];
    for (const d of DEST) {
      if (!d || !d.at || (guide && d.id === guide.d.id)) continue;
      try {
        const q = d.at(), dist = Math.hypot(q.x - px, q.z - pz);
        if (Number.isFinite(q.x) && Number.isFinite(q.z) && dist < 112 && Math.hypot(q.x - mapX, q.z - mapZ) < mapRange - 4) nearby.push({ d, q, dist });
      } catch (_) { }
    }
    nearby.sort((a, b) => a.dist - b.dist);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '16px sans-serif';
    for (const o of nearby.slice(0, 10)) {
      const x = X(o.q.x), y = Y(o.q.z);
      c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.arc(x, y, 8.5, 0, TAU); c.fill();
      c.fillStyle = '#173854'; c.fillText(o.d.icon || '📍', x, y + .5);
    }
    c.fillStyle = '#ff4f9a';
    for (const a of remote.values()) { c.beginPath(); c.arc(X(a.x), Y(a.z), 5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = '#7a5ce0'; for (const cr of train.cars) c.fillRect(X(cr.x) - 2, Y(cr.z) - 2, 4, 4);
    /* Questtext direkt auf der Karte, damit Aufgabe und Ziel beim Spielen zusammen sichtbar sind. */
    const questIcon = $('mIcon').textContent, questText = $('mText').textContent;
    if (questText && !$('mission').hidden) {
      const label = (questIcon ? questIcon + ' ' : '⭐ ') + questText;
      c.save(); c.font = 'bold 12px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(16,39,62,.88)'; c.fillRect(8, S - 34, S - 16, 25);
      c.fillStyle = '#fff'; let shown = label;
      while (shown.length > 4 && c.measureText(shown).width > S - 30) shown = shown.slice(0, -2) + '…';
      c.fillText(shown, 14, S - 21); c.restore();
    }
    c.save(); c.translate(X(px), Y(pz)); c.rotate(Math.PI - ph); c.fillStyle = '#fff'; c.strokeStyle = '#1b2a4a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -9); c.lineTo(6.5, 7); c.lineTo(0, 3.5); c.lineTo(-6.5, 7); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function updateArrow() {
    let tx = null, tz = null, dist = 0;
    const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z;
    if (guide) { const p = guide.d.at(); tx = p.x; tz = p.z; }
    else if (mission) { const s = mission.steps[mission.i]; if (s.type === 'spray') { tx = s.fx; tz = s.fz; } else if (s.type === 'lap') { arrow.hidden = true; $('mDist').textContent = Math.round(Math.min(1, s.prog) * 100) + ' %'; return; } else { tx = s.x; tz = s.z; } }
    else if (!P.veh) {
      if (!everDrove) { let bd = 1e9; for (const v of vehicles) { if (v.ai) continue; const d = Math.hypot(v.x - px, v.z - pz); if (d < bd) { bd = d; tx = v.x; tz = v.z; } } }
      else { let bd = 1e9; for (const s of stars) if (s.on) { const d = Math.hypot(s.x - px, s.z - pz); if (d < bd) { bd = d; tx = s.x; tz = s.z; } } }
    }
    if (tx == null) { arrow.hidden = true; $('mDist').textContent = ''; return; }
    dist = Math.hypot(tx - px, tz - pz); const a = Math.atan2(tx - px, tz - pz) - (cam.yaw + Math.PI); // relativ zur Blickrichtung
    arrow.hidden = false; arrow.style.transform = 'rotate(' + (-a * 180 / Math.PI) + 'deg)'; $('mDist').textContent = Math.round(dist) + ' m';
  }

  /* ---------- Eingabe ---------- */
  function setStick(x, y) { inp.sx = x; inp.sy = y; }
  /* Stick links: Fangbereich ist die ganze untere linke Ecke. Wer neben den Ring tippt, bekommt den Stick unter den Finger (schwebend),
     damit es beim Anfassen nicht ruckt; beim Loslassen springt er zurück. Kleine Totzone gegen Zittern. */
  const zone = $('zone'), joy = $('joy'), sKnob = $('joyKnob'); const stick = { id: null, cx: 0, cy: 0, R: 48, ox: 0, oy: 0 }, drag = { id: null, x: 0, y: 0 };
  function stickArea(x, y) { const r = joy.getBoundingClientRect(); if (!r.width) return null; const hx = r.left + r.width / 2, hy = r.top + r.height / 2, m = r.width * .6; if (save.steer === 'swipe') return stick.id == null ? { hx, hy, w: r.width } : null; /* Wisch-Modus: Finger irgendwo auflegen = Stick, zweiter Finger = Kamera */
    return x < innerWidth * .5 && y > innerHeight * .22 ? { hx, hy, w: r.width } : null; }
  function startStick(e, a) {
    const w = a.w, d = Math.hypot(e.clientX - a.hx, e.clientY - a.hy); stick.id = e.pointerId; stick.R = w * .36; stick.t0 = performance.now(); stick.moved = 0; stick.x0 = e.clientX; stick.y0 = e.clientY; goTo = null;
    stick.cx = a.hx; stick.cy = a.hy; stick.ox = stick.oy = 0;
    if (d > w * .3) { stick.cx = clamp(e.clientX, w / 2 + 4, innerWidth - w / 2 - 4); stick.cy = clamp(e.clientY, w / 2 + 4, innerHeight - w / 2 - 4); stick.ox = stick.cx - a.hx; stick.oy = stick.cy - a.hy; }
    joy.style.transform = stick.ox || stick.oy ? 'translate(' + stick.ox + 'px,' + stick.oy + 'px)' : ''; joy.classList.add('on'); moveStick(e);
  }
  function moveStick(e) { stick.moved = Math.max(stick.moved || 0, Math.abs(e.clientX - stick.x0) + Math.abs(e.clientY - stick.y0)); let dx = e.clientX - stick.cx, dy = e.clientY - stick.cy; const R = stick.R, l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } sKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; if (l < R * .12) setStick(0, 0); else setStick(dx / R, -dy / R); }
  function endStick() { stick.id = null; setStick(0, 0); sKnob.style.transform = ''; joy.style.transform = ''; joy.classList.remove('on'); }
  zone.addEventListener('pointerdown', e => {
    A.resume(); if (state !== 'play') return; if (rs.ui === 'play') { rangeAim(e.clientX, e.clientY); rs.down = true; rangeShoot(); try { zone.setPointerCapture(e.pointerId); } catch (x) { } return; } closeHudMenus();
    const sa = isTouch() ? stickArea(e.clientX, e.clientY) : null;
    if (sa) { if (stick.id != null) endStick(); startStick(e, sa); } // neuer Finger im Stick-Bereich übernimmt immer – ein „hängender“ Stick kann so nicht blockieren
    else { drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.t0 = performance.now(); drag.moved = 0; }
    try { zone.setPointerCapture(e.pointerId); } catch (x) { }
  });
  zone.addEventListener('pointermove', e => {
    if (rs.ui === 'play') { if (e.pointerType === 'mouse' || rs.down) rangeAim(e.clientX, e.clientY); return; }
    if (e.pointerId === stick.id) moveStick(e);
    else if (e.pointerId === drag.id) {
      const ddx = e.clientX - drag.x, ddy = e.clientY - drag.y; drag.moved += Math.abs(ddx) + Math.abs(ddy);
      if (cam.ego && P.veh) cam.egoOff = clamp(cam.egoOff - ddx * .006, -1.7, 1.7); else { cam.yaw -= ddx * .006; cam.pitch = clamp(cam.pitch + ddy * .004, .12, 1.3); }
      drag.x = e.clientX; drag.y = e.clientY; cam.idle = 0;
    }
  });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function tapGround(cx, cy) { ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const o = ray.ray.origin, d = ray.ray.direction; if (voxTab) { vox.aim(o, d); return; } if (d.y < -.01) { const k = -o.y / d.y; build.setCursor(o.x + d.x * k, o.z + d.z * k); } }
  /* Tippen = dorthin gehen (zu Fuß): Punkt auf dem Boden anpeilen, der Held läuft hin, bis man den Stick anfasst */
  { const b = $('bDrive'), up = () => { $('driveIcon').textContent = save.drive === 'classic' ? '🎮' : '🚗'; $('driveTxt').textContent = save.drive === 'classic' ? 'Lenkung: Klassisch' : 'Lenkung: Einfach'; };
    if (b) { b.addEventListener('click', () => { save.drive = save.drive === 'classic' ? 'easy' : 'classic'; persist(); up(); A.pop && A.pop(); say(save.drive === 'classic' ? '🎮 Klassisch: links/rechts lenkt, hoch = Gas, runter = Bremse/rückwärts' : '🚗 Einfach: Stick in die Richtung schieben, in die du fahren willst – ganz nach unten = rückwärts', 5200); }); up(); } }
  let goTo = null;
  function tapGo(cx, cy) {
    if (state !== 'play' || P.veh || build.active || rs.ui || uiBusy() || sl.t >= 0) return; ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -.02) return;
    const k = (P.y - o.y) / d.y, x = o.x + d.x * k, z = o.z + d.z * k; if (Math.hypot(x - P.x, z - P.z) > 60) return; goTo = { x, z, t: performance.now(), best: 1e9, bt: performance.now() }; fx.burst(x, .3, z, 8, [BI.C.green, BI.C.white], 1.6, .5, 24, 2);
  }
  { const b = $('bSteer'), up = () => { $('steerIcon').textContent = save.steer === 'swipe' ? '👆' : '🕹️'; $('steerTxt').textContent = save.steer === 'swipe' ? 'Wischen' : 'Stick'; };
    b.addEventListener('click', () => { save.steer = save.steer === 'swipe' ? 'stick' : 'swipe'; persist(); up(); A.pop && A.pop(); say(save.steer === 'swipe' ? '👆 Wischen: Finger irgendwo auflegen und ziehen = laufen · kurz tippen = dorthin gehen · zweiter Finger = Kamera' : '🕹️ Stick: links ziehen = laufen · rechts wischen = Kamera · kurz tippen = dorthin gehen', 5200); }); up(); }
  const endPtr = e => { rs.down = false; if (e.pointerId === drag.id && build.active && drag.moved < 12 && performance.now() - drag.t0 < 500) tapGround(e.clientX, e.clientY);
    if (e.pointerId === stick.id) { const tap = e.type === 'pointerup' && stick.moved < 12 && performance.now() - stick.t0 < 260; endStick(); if (tap) tapGo(e.clientX, e.clientY); }
    if (e.pointerId === drag.id) { const tap = e.type === 'pointerup' && drag.moved < 12 && performance.now() - drag.t0 < 260 && !build.active; drag.id = null; if (tap) tapGo(e.clientX, e.clientY); } };
  zone.addEventListener('pointerup', endPtr); zone.addEventListener('pointercancel', endPtr); zone.addEventListener('lostpointercapture', e => { if (e.pointerId === stick.id) endStick(); if (e.pointerId === drag.id) drag.id = null; });
  // App-Wechsel, Anruf, Benachrichtigung: alles loslassen, sonst läuft die Figur allein weiter
  function releaseAll() { if (stick.id != null) endStick(); drag.id = null; rs.down = false; inp.horn = inp.turbo = inp.up = inp.down = false; for (const b of document.querySelectorAll('.abtn.down')) b.classList.remove('down'); }
  zone.addEventListener('wheel', e => { cam.zoom = clamp(cam.zoom * (e.deltaY > 0 ? 1.1 : .9), .6, 2.2); e.preventDefault(); }, { passive: false });
  zone.addEventListener('contextmenu', e => e.preventDefault());
  function hold(btn, key) {
    const ks = Array.isArray(key) ? key : [key];
    const on = e => { e.preventDefault(); e.stopPropagation(); A.resume(); for (const k of ks) if (k !== 'turbo' || P.veh) inp[k] = true; if (ks[0] === 'horn') inp.hornEdge = true; btn.classList.add('down'); };
    const off = e => { for (const k of ks) inp[k] = false; btn.classList.remove('down'); };
    btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
  }
  hold($('bHorn'), 'horn'); hold($('bJump'), ['turbo', 'up']); hold($('bAux'), 'down');
  $('bJump').addEventListener('pointerdown', () => { if (!P.veh) inp.jump = true; });
  const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); A.resume(); fn(); });
  tap($('bAct'), () => { inp.act = true; });
  $('bAux').addEventListener('pointerdown', () => { inp.aux = true; });
  const KMAP = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    if (e.repeat) { if (KMAP[e.code] || e.code === 'Space') e.preventDefault(); return; }
    A.resume();
    if (BI.portalAskClose) { if (e.code === 'Escape') { BI.portalAskClose(); e.preventDefault(); } return; }
    if (state === 'play' && combat.key(e.code, true)) { e.preventDefault(); return; }
    if (mini.active) { if (e.code === 'Escape') $('mgExit').click(); return; }
    if (themen.open && themen.key(e.code)) { e.preventDefault(); return; }
    if (kids.open && state === 'play') { if (e.code === 'Escape' && kids.open !== 'break') { kids.close(); e.preventDefault(); } else kids.keydown(e.code) && e.preventDefault(); return; }
    if (guideOpen && state === 'play' && e.code === 'Escape') { closeGuide(); e.preventDefault(); return; }
    if (gamesOpen && e.code === 'Escape') { closeGames(); e.preventDefault(); return; }
    if (wardOpen && e.code === 'Escape') { closeWard(); e.preventDefault(); return; }
    if (pack.open && (e.code === 'Escape' || e.code === 'KeyI')) { pack.close(); e.preventDefault(); return; }
    if (mpOpen) { if (e.code === 'Escape') { mpBack(); e.preventDefault(); } else if (mpView === 'join') { if (e.code === 'Backspace') { joinCode = joinCode.slice(0, -1); renderJoin(); } else if (e.code === 'Enter') mpJoinGo(); else { const ch = net.normCode(e.key); if (ch && e.key.length === 1 && joinCode.length < 4) { joinCode += ch; renderJoin(); } } } return; }
    if (e.code === 'Escape' && rs.ui && state === 'play') { if (rs.ui === 'play' || rs.ui === 'result') exitRange(); else closeRangeUi(); return; }
    if (cinema.open && e.code === 'Escape') { cinema.close(); return; }
    if (e.code === 'Escape' && state === 'play' && !$('questPanel').hidden) { $('questClose').click(); e.preventDefault(); return; }
    if (e.code === 'Escape' && (!$('toolPanel').hidden || !$('leftExtra').hidden || !$('funBar').hidden)) { closeHudMenus(); e.preventDefault(); return; }
    if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'play') pause(true); else if (state === 'pause') { if (e.code === 'Escape' && konsole && konsole.back()) return; pause(false); } return; }
    if (state !== 'play') { if ((e.code === 'Enter' || e.code === 'Space') && state === 'menu' && !tv.open && !(e.target && e.target.closest && e.target.closest('#menu button, button, a, input, textarea, select'))) { startPlay(); e.preventDefault(); } return; } /* Knöpfe/Links (z. B. im Fernseher-Fenster) bekommen Enter selbst */
    if (KMAP[e.code]) { keys[KMAP[e.code]] = true; e.preventDefault(); }
    if (rs.ui) { if (rs.ui === 'play' && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); rangeShoot(); } else if (e.code === 'KeyE' && rs.ui !== 'play') inp.act = true; return; }
    switch (e.code) {
      case 'Space': e.preventDefault(); inp.held = true; if (P.veh) { if (P.veh.spec.fly) inp.up = true; else { inp.horn = true; inp.hornEdge = true; } } else inp.jump = true; break;
      case 'KeyX': inp.down = true; break;
      case 'KeyV': toggleEgo(); break;
      case 'KeyB': toggleBuild(); break;
      case 'KeyG': if (build.active) buildPlace(); break;
      case 'KeyO': if (build.active && !voxTab) build.rotate(); break;
      case 'KeyZ': if (build.active) buildUndo(); break;
      case 'KeyK': if (build.active) build.nextColor(); break;
      case 'Delete': case 'Backspace': if (build.active) buildRemove(); break;
      case 'Digit1': doFun('dance'); break;
      case 'Digit2': doFun('gum'); break;
      case 'Digit3': doFun('ball'); break;
      case 'Digit4': doFun('fireworks'); break;
      case 'Digit5': doFun('balloons'); break;
      case 'Digit6': doFun('punch'); break;
      case 'Digit7': doFun('bark'); break;
      case 'Digit8': doFun('search'); break;
      case 'Digit9': doFun('bubbles'); break;
      case 'Digit0': doFun('xxl'); break;
      case 'ShiftLeft': case 'ShiftRight': inp.turbo = true; break;
      case 'KeyE': case 'Enter': inp.act = true; break;
      case 'KeyI': pack.show(); break;
      case 'KeyJ': if (offer) answerOffer(true); break;
      case 'KeyF': inp.aux = true; break;
      case 'KeyH': inp.horn = true; inp.hornEdge = true; break;
      case 'KeyN': if (offer) answerOffer(false); else toggleNight(); break;
      case 'KeyM': toggleSound(); break;
      case 'KeyC': cam.zoom = cam.zoom > 1.3 ? .75 : cam.zoom + .35; break;
      case 'KeyQ': keys.q = true; break;
      case 'KeyR': keys.r = true; break;
    }
  });
  addEventListener('keyup', e => {
    combat.key(e.code, false);
    if (KMAP[e.code]) keys[KMAP[e.code]] = false;
    if (e.code === 'Space' || e.code === 'KeyH') inp.horn = false;
    if (e.code === 'Space') { inp.up = false; inp.held = false; } if (e.code === 'KeyX') inp.down = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') inp.turbo = false;
    if (e.code === 'KeyQ') keys.q = false; if (e.code === 'KeyR') keys.r = false;
  });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; releaseAll(); if (state === 'play' && !cinema.open && !radio.open) pause(true); }); // Klick in den Film-Player löst blur aus → dann nicht pausieren
  const RESUME_KEY = 'bi_resume_v1';
  function rememberSession() {
    if (state !== 'play') return;
    try { sessionStorage.setItem(RESUME_KEY, JSON.stringify({ at: Date.now(), x: P.veh ? P.veh.x : P.x, z: P.veh ? P.veh.z : P.z, h: P.veh ? P.veh.h : P.h, mode: save.mode })); } catch (e) { }
  }
  function takeRecentSession() {
    try {
      const raw = sessionStorage.getItem(RESUME_KEY); sessionStorage.removeItem(RESUME_KEY);
      const s = raw && JSON.parse(raw);
      if (!s || Date.now() - s.at > 8 * 60 * 1000 || !Number.isFinite(s.x) || !Number.isFinite(s.z) || !Number.isFinite(s.h)) return null;
      return s;
    } catch (e) { return null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (state === 'play') rememberSession(); releaseAll(); if (state === 'play') pause(true); }
    else { try { sessionStorage.removeItem(RESUME_KEY); } catch (e) { } }
  });

  /* ---------- Menüs ---------- */
  function toggleNight() { nightT = nightT > .5 ? 0 : 1; save.night = nightT === 1; persist(); $('nightIcon').textContent = save.night ? '☀️' : '🌙'; }
  function toggleSound() { save.sound = !save.sound; A.setMuted(!save.sound); persist(); $('soundIcon').textContent = save.sound ? '🔊' : '🔇'; }
  function toggleVoice() { save.voice = save.voice === false; A.setVoice(save.voice); persist(); $('bVoice').classList.toggle('off', !save.voice); if (save.voice) A.speak('Ich lese dir alles vor!'); }
  A.voiceOn = save.voice !== false; $('bVoice').classList.toggle('off', !A.voiceOn); $('bVoice').addEventListener('click', toggleVoice);
  let spoke = ''; const readMission = () => { const M = mission; A.speak(M ? M.steps[M.i].type === 'tstop' ? phaseText(M.steps[M.i]) : M.steps[M.i].label : $('mText').textContent); };
  { const mc = $('mission'); mc.classList.toggle('min', save.mmin !== false);
    mc.addEventListener('pointerdown', e => { e.stopPropagation(); A.resume(); if (mc.classList.contains('min')) { mc.classList.remove('min'); save.mmin = false; persist(); } else if (e.target.id === 'mMin') { mc.classList.add('min'); save.mmin = true; persist(); } else readMission(); }); }
  function toggleMusic() { save.music = !save.music; A.setMusic(save.music); persist(); $('bMusic').classList.toggle('off', !save.music); }
  function pause(on) { if (state === 'menu') return; if (on) closeHudMenus(); state = on ? 'pause' : 'play'; $('pause').hidden = !on; if (on) { A.stopAll(); } releaseAll(); }
  function startPlay() {
    if (state === 'play') return; /* Doppeltipp/Doppelklick startet keine zweite Spielrunde */
    A.resume(); try { window.focus(); } catch (e) { } state = 'play'; $('menu').hidden = true; $('hud').hidden = false; P.h = Math.PI; { const f = myFlat(); P.x = f.door.x; P.z = f.door.z + 1.2; P.y = 0; P.vy = 0; } /* Start: vor der eigenen Haustür */ cam.yaw = .7; cam.pitch = .5; /* schräg von der Seite: Held und Haus gut sichtbar, Kamera nicht unter dem Dach */ updateHud(); updateButtons(true); updateFriends(); feel.wipe && feel.wipe(); feel.fly(2.4, 26);
    { const dly = () => { if (state === 'menu') return; if (state !== 'play' || kids.open || (dlg && dlg.open) || (story.introPending && story.introPending())) { setTimeout(dly, 1500); return; } kids.daily(); }; setTimeout(dly, 3500); } /* Tagesgeschenk erst nach Rosis Begrüßung – Meldungen nacheinander statt übereinander */
    story.start(); if (smode && smode.on()) setTimeout(() => { if (state === 'play') smode.intro(); }, 500);
    if (!save.intro) say(isTouch() ? 'Links wischen = laufen · rechts wischen = Kamera drehen' : 'WASD/Pfeile = laufen · E = einsteigen · Maus ziehen = Kamera', 5200);
    else say('Hallo ' + heroName() + '! Los geht\'s ♥', 2400);
  }
  /* Neues Abenteuer: erst den eigenen Helden gestalten, dann geht es los */
  const needsCreate = () => (!navigator.webdriver || /creator/.test(location.search)) && !save.created && !save.intro && !save.stars && !(save.stk && save.stk.length) && !(save.owned && save.owned.length);
  /* Hauptmenü: Freie Welt oder Story-Modus wählen (gleicher Spielstand); neues Abenteuer: erst den Helden gestalten */
  function beginGame(mode) { smode.setMode(mode, true); syncMode(); if (needsCreate()) { creatorFirst = true; $('bHeroBack').innerHTML = '<b>▶</b><span>Los geht\'s!</span>'; menuView('hero'); } else startPlay(); }
  $('bStart').addEventListener('click', () => beginGame('free')); $('bStartStory').addEventListener('click', () => beginGame('story'));
  // Zurück ins Hauptmenü ohne kompletten Browser-Neustart: Die 3D-Welt und alle
  // Module wurden beim ersten Laden bereits aufgebaut. Spielstand vor dem Wechsel sichern.
  $('bToMenu').addEventListener('click', () => {
    try { sessionStorage.removeItem(RESUME_KEY); } catch (e) { }
    persist();
    try { if (typeof net !== 'undefined' && net.close) net.close(); } catch (e) { }
    try { if (P.veh) leave(true); } catch (e) { }
    try { if (tv.on) tv.stop(); } catch (e) { }
    releaseAll();
    closeHudMenus();
    A.stopAll();
    state = 'menu';
    $('pause').hidden = true;
    $('hud').hidden = true;
    $('menu').hidden = false;
    try { refreshPickers(); } catch (e) { }
    menuView('home');
    if (!isTouch()) $('bStart').focus({ preventScroll: true });
  });
  $('bResume').addEventListener('click', () => pause(false)); $('bPause').addEventListener('click', () => pause(true));
  $('bNight').addEventListener('click', toggleNight); $('bSound').addEventListener('click', toggleSound); $('bMusic').addEventListener('click', toggleMusic);
  $('nightIcon').textContent = save.night ? '☀️' : '🌙'; $('soundIcon').textContent = save.sound ? '🔊' : '🔇'; $('bMusic').classList.toggle('off', !save.music);
  $('starN').textContent = save.stars;

  /* ---------- Spielzeugladen: einkaufen mit Sternen ---------- */
  const H = (id, icon, name, price) => ({ id: 'hat_' + id, icon, name, price, slot: 'hat', val: id, tab: 0 });
  const SHOP = [
    H('crown', '👑', 'Krone', 8), H('bunny', '🐰', 'Hasenohren', 5), H('bear', '🐻', 'Bärenohren', 5), H('cat', '🐱', 'Katzenohren', 5), H('cap', '🧢', 'Cap', 4),
    H('pirate', '🏴‍☠️', 'Piratenhut', 7), H('wizard', '🧙', 'Zauberhut', 8), H('chef', '🧑‍🍳', 'Kochmütze', 5), H('party', '🥳', 'Partyhut', 4), H('cowboy', '🤠', 'Cowboyhut', 7), H('helmet', '⛑️', 'Helm', 6),
    { id: 'glasses', icon: '🕶️', name: 'Sonnenbrille', price: 4, slot: 'glasses', tab: 1 }, { id: 'patch', icon: '🏴‍☠️', name: 'Augenklappe', price: 3, slot: 'patch', tab: 1 },
    { id: 'pack', icon: '🎒', name: 'Rucksack', price: 8, slot: 'pack', tab: 1 }, { id: 'teddy', icon: '🧸', name: 'Teddy', price: 6, slot: 'teddy', tab: 1 },
    { id: 'cape', icon: '🦸', name: 'Umhang', price: 10, slot: 'cape', tab: 1 }, { id: 'wings', icon: '🧚', name: 'Feenflügel', price: 12, slot: 'wings', tab: 1 },
    /* nützliche Accessoires (js/accessoires.js): anziehen UND sie können etwas */
    { id: 'shoes', icon: '👟', name: 'Flitzeschuhe', price: 12, slot: 'shoes', tab: 1 }, { id: 'umbrella', icon: '☂️', name: 'Regenschirm', price: 10, slot: 'umbrella', tab: 1 }, { id: 'lamp', icon: '🔦', name: 'Taschenlampe', price: 8, slot: 'lamp', tab: 1 },
    { id: 'magnet', icon: '🧲', name: 'Sternen-Magnet', price: 20, slot: 'magnet', tab: 1 }, { id: 'ring', icon: '🛟', name: 'Schwimmring', price: 8, slot: 'ring', tab: 1 }, { id: 'compass', icon: '🧭', name: 'Sternen-Kompass', price: 15, slot: 'compass', tab: 1 },
    { id: 'kite', icon: '🪁', name: 'Drachen', price: 10, slot: 'kite', tab: 2 }, { id: 'rcheli', icon: '🚁', name: 'RC-Hubschrauber', price: 20, slot: 'rcheli', tab: 2 },
    { id: 'skate', icon: '🛹', name: 'Skateboard', price: 12, slot: 'skate', tab: 2 }, { id: 'rollator', icon: '🦽', name: 'Rollator', price: 14, slot: 'rollator', tab: 2 },
    { id: 'deco_piano', icon: '🎹', name: 'Zimmer: Keyboard', price: 10, slot: 'deco', tab: 3 }, { id: 'deco_rocket', icon: '🚀', name: 'Zimmer: Rakete', price: 14, slot: 'deco', tab: 3 }, { id: 'deco_dino', icon: '🦖', name: 'Zimmer: Dino', price: 14, slot: 'deco', tab: 3 },
    { id: 'deco_castle', icon: '🏰', name: 'Zimmer: Ritterburg', price: 18, slot: 'deco', tab: 3 }, { id: 'deco_racecar', icon: '🏎️', name: 'Zimmer: Rennauto', price: 12, slot: 'deco', tab: 3 }, { id: 'deco_rainbow', icon: '🌈', name: 'Wand: Regenbogen', price: 6, slot: 'deco', tab: 3 }, { id: 'deco_stars', icon: '🌟', name: 'Wand: Sternenhimmel', price: 8, slot: 'deco', tab: 3 },
    { id: 'hat_viking', icon: '🪓', name: 'Wikingerhelm', price: 8, slot: 'hat', val: 'viking', tab: 4 }, { id: 'hat_tophat', icon: '🎩', name: 'Zylinder', price: 8, slot: 'hat', val: 'tophat', tab: 4 }, { id: 'hat_flowers', icon: '🌸', name: 'Blumenkranz', price: 5, slot: 'hat', val: 'flowers', tab: 4 },
    { id: 'hat_headphones', icon: '🎧', name: 'Kopfhörer', price: 8, slot: 'hat', val: 'headphones', tab: 4 }, { id: 'hat_santa', icon: '🎅', name: 'Weihnachtsmütze', price: 5, slot: 'hat', val: 'santa', tab: 4 }, { id: 'hat_ninja', icon: '🥷', name: 'Ninja-Stirnband', price: 6, slot: 'hat', val: 'ninja', tab: 4 },
    /* Fahrzeug-Spielzeug: „Holen“ stellt das Fahrzeug neben dich (auch im Fahrzeug-Menü 🧭) */
    { id: 'scooter', icon: '🛴', name: 'Tretroller', price: 8, slot: 'scooter', tab: 5 }, { id: 'bicycle', icon: '🚲', name: 'Fahrrad', price: 12, slot: 'bicycle', tab: 5 }, { id: 'bumper', icon: '🚗', name: 'Autoscooter', price: 18, slot: 'bumper', tab: 5 },
    { id: 'mower', icon: '🌿', name: 'Aufsitzmäher', price: 16, slot: 'mower', tab: 5 }, { id: 'bobby', icon: '🧸', name: 'Rutschauto', price: 10, slot: 'bobby', tab: 5 }, { id: 'bike', icon: '🏍️', name: 'Motorrad', price: 28, slot: 'bike', tab: 5 },
    { id: 'taxi', icon: '🚕', name: 'Taxi', price: 22, slot: 'taxi', tab: 5 }, { id: 'ice', icon: '🍦', name: 'Eiswagen', price: 26, slot: 'ice', tab: 5 }, { id: 'limo', icon: '🚘', name: 'Limousine', price: 35, slot: 'limo', tab: 5 },
    /* Style: Schmuck, Brillen, Bärte und Looks (wirken bei jeder Figur; Varianten ersetzen sich gegenseitig) */
    { id: 'watch', icon: '⌚', name: 'Armbanduhr', price: 6, slot: 'watch', tab: 6 }, { id: 'rainbow', icon: '🌈', name: 'Regenbogen-Shirt', price: 8, slot: 'rainbow', tab: 6 }, { id: 'fox', icon: '🦊', name: 'Fuchs-Look', price: 12, slot: 'fox', tab: 6 },
    { id: 'gl1', icon: '👓', name: 'Runde Brille', price: 4, slot: 'glassT', val: 1, tab: 6 }, { id: 'gl2', icon: '🕶️', name: 'Pilotenbrille', price: 5, slot: 'glassT', val: 2, tab: 6 }, { id: 'gl3', icon: '😎', name: 'Coole Brille', price: 5, slot: 'glassT', val: 3, tab: 6 }, { id: 'gl4', icon: '🤓', name: 'Lesebrille', price: 4, slot: 'glassT', val: 4, tab: 6 },
    { id: 'ear1', icon: '⚪', name: 'Ohrstecker', price: 3, slot: 'earring', val: 1, tab: 6 }, { id: 'earring', icon: '💎', name: 'Ohrring', price: 4, slot: 'earring', val: 2, tab: 6 }, { id: 'ear3', icon: '⭐', name: 'Stern-Ohrring', price: 5, slot: 'earring', val: 3, tab: 6 },
    { id: 'necklace', icon: '📿', name: 'Goldkette', price: 6, slot: 'necklace', val: 0xffd23f, tab: 6 }, { id: 'neck2', icon: '🔗', name: 'Silberkette', price: 5, slot: 'necklace', val: 0xc9ced6, tab: 6 }, { id: 'neck3', icon: '💗', name: 'Herzkette', price: 5, slot: 'necklace', val: 0xff5a8a, tab: 6 }, { id: 'neck4', icon: '💙', name: 'Blaue Kette', price: 5, slot: 'necklace', val: 0x3fa0ff, tab: 6 },
    { id: 'headband', icon: '🎀', name: 'Stirnband pink', price: 3, slot: 'headband', val: 0xff6fae, tab: 6 }, { id: 'hb2', icon: '🟦', name: 'Stirnband blau', price: 3, slot: 'headband', val: 0x3fa0ff, tab: 6 }, { id: 'hb3', icon: '🟨', name: 'Stirnband gelb', price: 3, slot: 'headband', val: 0xffd23f, tab: 6 }, { id: 'hb4', icon: '🟥', name: 'Stirnband rot', price: 3, slot: 'headband', val: 0xe0382b, tab: 6 },
    { id: 'mask', icon: '🥷', name: 'Maske rot', price: 5, slot: 'mask', val: 0xe0382b, tab: 6 }, { id: 'mask2', icon: '🔵', name: 'Maske blau', price: 5, slot: 'mask', val: 0x3fa0ff, tab: 6 }, { id: 'mask3', icon: '⚫', name: 'Maske schwarz', price: 5, slot: 'mask', val: 0x23262d, tab: 6 }, { id: 'mask4', icon: '🟡', name: 'Maske gold', price: 7, slot: 'mask', val: 0xffd23f, tab: 6 },
    { id: 'bd2', icon: '👨', name: 'Schnurrbart', price: 4, slot: 'beard', val: 2, tab: 6 }, { id: 'bd4', icon: '🧔', name: 'Ziegenbart', price: 4, slot: 'beard', val: 4, tab: 6 }, { id: 'bd5', icon: '🧔‍♂️', name: 'Vollbart', price: 6, slot: 'beard', val: 5, tab: 6 }, { id: 'bd6', icon: '🧙‍♂️', name: 'Langer Bart', price: 6, slot: 'beard', val: 6, tab: 6 },
    { id: 'scarf', icon: '🧣', name: 'Schal', price: 5, slot: 'scarf', tab: 4 }, { id: 'bowtie', icon: '🎀', name: 'Fliege', price: 4, slot: 'bowtie', tab: 4 }, { id: 'medal', icon: '🏅', name: 'Medaille', price: 6, slot: 'medal', tab: 4 }
  ];
  const SHOP_TABS = ['👒 Mützen', '🎒 Zubehör', '🧸 Spielzeug', '🏠 Zimmer', '🎩 Hüte & mehr', '🚗 Fahrzeuge', '💍 Style']; let shopTab = 0;
  let shopOpen = false, wasInShop = false;
  const shopPanel = $('shopPanel');
  const inShop = () => !P.veh && Math.abs(P.x - SH.x) < SH.half && Math.abs(P.z - SH.z) < SH.half;
  const nearCounter = () => inShop() && Math.hypot(P.x - SH.keeper.x, P.z - (SH.keeper.z - 1.8)) < 5.2;
  const isEq = it => it.slot === 'hat' ? save.equip.hat === it.val : it.val !== undefined ? save.equip[it.slot] === it.val : !!save.equip[it.slot];
  /* Tier-Gäste (makeBuddy) haben keinen Menschenkopf: Zubehör zum Anziehen nur für Menschenfiguren */
  const WEAR = new Set(['hat', 'glasses', 'pack', 'teddy', 'patch', 'cape', 'wings', 'scarf', 'bowtie', 'medal', 'watch', 'headband', 'earring', 'necklace', 'mask', 'rainbow', 'fox', 'glassT', 'beard'].concat(BI.ACC_SLOTS));
  const noWear = it => WEAR.has(it.slot) && !!(BI.heroById(save.hero).o || {}).buddy;
  function setEq(it, on) { if (on && noWear(it)) { say('🐾 ' + heroName() + ' trägt kein Zubehör – zieh es einer Menschenfigur an (Kleiderschrank).', 2800); return; } if (it.slot === 'hat') save.equip.hat = on ? it.val : 'none'; else save.equip[it.slot] = on ? (it.val !== undefined ? it.val : true) : false; persist(); buildChar(); }
  function spawnRC(quiet, type) {
    type = type || 'rc'; const out = inShop(), sd = type === 'rcheli' ? 2.2 : 0, hx = (out ? SH.x : P.x + Math.sin(P.h) * 2.4) + Math.cos(P.h) * sd, hz = (out ? SH.z - 10 : P.z + Math.cos(P.h) * 2.4) - Math.sin(P.h) * sd; const own = ['rc', 'rcheli', 'skate', 'rollator'].includes(type); let v = vehicles.find(q => q.type === type && (own || q.toy)); /* neue Spielzeug-Fahrzeuge sind eigene Exemplare (nicht der Verkehr) */
    if (v) { const q = W.resolve(hx, hz, .6, {}); v.setPose(q.x, q.z, P.h); v.v = 0; if (v.spec.fly) { v.y = 0; v.vy = 0; } } else { const nv = addVeh(type, hx, hz, P.h); if (nv && !own) nv.toy = true; }
    if (!quiet) say(type === 'rcheli' ? '🚁 Dein RC-Hubschrauber steht bereit!' : type === 'skate' ? '🛹 Dein Skateboard steht bereit!' : type === 'rollator' ? '🦽 Dein Rollator steht bereit – Turbo für Wheelie-Unfug!' : type === 'rc' ? '🏎️ Dein rotes RC-Auto steht bereit!' : '🚗 ' + (BI.VEH[type] ? BI.VEH[type].name : 'Fahrzeug') + ' steht bereit!', 1800);
  }
  function renderShop() {
    $('shopStars').textContent = '⭐ ' + save.stars; const tabs = $('shopTabs'); tabs.innerHTML = '';
    SHOP_TABS.forEach((n, i) => { const t_ = document.createElement('button'); t_.className = 'bt' + (i === shopTab ? ' sel' : ''); t_.textContent = n; t_.onclick = () => { shopTab = i; renderShop(); }; tabs.appendChild(t_); });
    const grid = $('shopGrid'); grid.innerHTML = '';
    for (const it of SHOP.filter(q => q.tab === shopTab).sort((a, c) => a.price - c.price)) { /* günstig zuerst: kleine Wünsche oben, große Sparziele unten */
      const owned = save.owned.includes(it.id), c = document.createElement('div'), b = document.createElement('button'); c.className = 'sc' + (owned ? ' own' : '');
      c.innerHTML = '<div class="si">' + it.icon + '</div><div class="sn">' + it.name + '</div><div style="font-size:10px;opacity:.7;line-height:1.1">' + pack.shopHint(it) + '</div><div class="sp">' + (owned ? '✔ gehört dir' : it.price + ' ⭐') + '</div>';
      if (!owned) { b.textContent = save.stars < it.price ? 'Noch ' + (it.price - save.stars) + ' ⭐ sparen' : 'Kaufen'; b.disabled = save.stars < it.price; b.onclick = () => buyItem(it); if (noWear(it)) { b.textContent = '🐾 nur Menschen'; b.disabled = true; } }
      else if (BI.TOYVEH.includes(it.slot)) { b.textContent = 'Holen'; b.onclick = () => { spawnRC(false, it.slot); closeShop(); }; }
      else if (it.slot === 'deco') { b.textContent = '✔ In „Mein Zimmer“'; b.disabled = true; }
      else { b.textContent = isEq(it) ? 'Ablegen' : 'Anziehen'; b.onclick = () => { setEq(it, !isEq(it)); A.pop(); renderShop(); }; if (!isEq(it) && noWear(it)) { b.textContent = '🐾 nur Menschen'; b.disabled = true; } }
      c.appendChild(b); grid.appendChild(c);
    }
  }
  function buyItem(it) {
    if (save.owned.includes(it.id) || save.stars < it.price || noWear(it)) return;
    save.stars -= it.price; save.owned.push(it.id); $('starN').textContent = save.stars; A.buy(); fx.burst(P.x, 1.6, P.z, 18, [BI.C.gold, BI.C.pink, BI.C.blue], 5, 1, 28, 6);
    if (BI.TOYVEH.includes(it.slot)) spawnRC(true, it.slot); else if (it.slot !== 'deco') setEq(it, true); persist(); kids.earn('shopper'); say('🛍️ Gekauft: ' + it.name + '! Liegt jetzt im Rucksack 🎒', 2400); renderShop();
  }
  function openShop() { if (!nearCounter()) return; shopOpen = true; setStick(0, 0); shopPanel.hidden = false; document.body.classList.add('shopping'); renderShop(); }
  function closeShop() { shopOpen = false; shopPanel.hidden = true; document.body.classList.remove('shopping'); updateButtons(true); }
  $('shopClose').addEventListener('click', closeShop);


  /* ---------- Schießbude: Spielzeug-Blaster, nur Attrappen, Herr Hannes passt auf ---------- */
  const RG = W.spots.range, rs = { ui: '', ax: 0, ay: .05, down: false, w: null, wm: null, kick: 0, fov: 0, near: false, sig: '' };
  const hannes = BI.makeChar({ shirt: 0xff7a1f, pants: 0x3d4a7a, hair: 0x6b4423, skin: 0xf3c9a0, hat: 'cap', name: 'Herr Hannes' }); hannes.group.position.set(RG.sup.x, 0, RG.sup.z); hannes.group.rotation.y = Math.PI * .8; scene.add(hannes.group);
  const RW = ['foam', 'water', 'bow'], RTXT = ['Übung macht den Meister!', 'Gut gemacht!', 'Sehr gut!', 'Spitze, ein Profi!', 'Meisterschütze!'];
  const nearRange = () => !P.veh && !build.active && Math.abs(P.x - RG.x) < 9 && P.z > -69.8 && P.z < RG.z + 6 && Math.hypot(P.x - RG.x, P.z - RG.z) < 7;
  const hannesSay = (m, d) => say('Herr Hannes: „' + m + '“', d || 2600);
  function renderRange() {
    const g = $('rangeGrid'); g.innerHTML = ''; save.rangeBest = save.rangeBest || {};
    for (const k of RW) { const w = range.WEAPONS[k], c = document.createElement('div'), b = document.createElement('button'); c.className = 'sc';
      c.innerHTML = '<div class="si">' + w.icon + '</div><div class="sn">' + w.name + '</div><div class="sp">' + (save.rangeBest[k] ? 'Rekord ' + save.rangeBest[k] : w.ammo + ' Schuss') + '</div>'; b.textContent = 'Los!'; b.onclick = () => beginRange(k); c.appendChild(b); g.appendChild(c); }
  }
  function openRange() { if (!nearRange() || rs.ui) return; rs.ui = 'pick'; setStick(0, 0); renderRange(); $('rangePanel').hidden = false; hannesSay('Hallo ' + heroName() + '! Nur auf Zielscheiben schießen!', 2800); }
  function closeRangeUi() { rs.ui = ''; $('rangePanel').hidden = true; $('rangeResult').hidden = true; updateButtons(true); }
  function rangeFov() { const a = innerWidth / innerHeight; camera.fov = clamp(2 * Math.atan(.58 / a) * 180 / Math.PI, 36, 90); camera.updateProjectionMatrix(); }
  function setWeaponMesh(key) {
    if (rs.wm && rs.wm.parent) rs.wm.parent.remove(rs.wm); rs.wm = null; if (char.remote) char.remote.visible = !key;
    if (key) { const m = range.weaponMesh(key); m.rotation.x = Math.PI / 2; m.position.set(0, -.5, 0); char.armR.add(m); rs.wm = m; }
  }
  function beginRange(key) {
    if (!nearRange() && rs.ui !== 'pick' && rs.ui !== 'result') return;
    fun.setDance(false); A.stopAll(); $('rangePanel').hidden = true; $('rangeResult').hidden = true;
    P.x = RG.x; P.z = RG.z; P.y = 0; P.vy = 0; P.h = Math.PI; P.speed = 0; rs.ui = 'play'; rs.ax = 0; rs.ay = .05; rs.kick = 0; rs.down = false;
    setWeaponMesh(key); document.body.classList.add('ranging'); $('cross').hidden = false; $('rangeHud').hidden = false; rs.sig = ''; rangeFov();
    range.start(key); updateButtons(true);
  }
  function exitRange() {
    if (!rs.ui) return; range.stop(); setWeaponMesh(null); document.body.classList.remove('ranging'); $('cross').hidden = true; $('rangeHud').hidden = true;
    char.armR.rotation.set(0, 0, 0); char.armL.rotation.set(0, 0, 0); resize(); closeRangeUi(); hannesSay('Bis bald, ' + heroName() + '!', 1800);
  }
  function rangeAim(cx, cy) { rs.ax = clamp(cx / innerWidth * 2 - 1, -.92, .92); rs.ay = clamp(-(cy / innerHeight * 2 - 1), -.92, .92); }
  function rangeShoot() {
    if (rs.ui !== 'play' || !range.running) return false; char.group.updateMatrixWorld(true);
    const mu = rs.wm ? rs.wm.localToWorld(rs.wm.userData.muz.clone()) : null;
    if (range.fire(rs.ax, rs.ay, mu)) { rs.kick = 1; return true; } return false;
  }
  range.onEvent = (k, d) => {
    if (k === 'start') hannesSay('Los geht\'s! Nur auf die Attrappen!', 2200);
    else if (k === 'hit' && range.hits % 6 === 0) { hannesSay(['Super Treffer!', 'Ins Schwarze!', 'Toll gezielt!'][(range.hits / 6) % 3 | 0], 1500); A.pop(); }
    else if (k === 'end') {
      kids.earn('shoot');
      setWeaponMesh(null); addStars(d.stars); save.rangeBest = save.rangeBest || {}; if (d.score > (save.rangeBest[d.weapon] || 0)) save.rangeBest[d.weapon] = d.score; persist();
      document.body.classList.remove('ranging'); $('cross').hidden = true; $('rangeHud').hidden = true; resize(); char.armR.rotation.set(0, 0, 0); char.armL.rotation.set(0, 0, 0);
      rs.ui = 'result'; rs.w = d.weapon; $('rrTitle').textContent = d.stars >= 3 ? '🏆 Super!' : 'Geschafft!'; $('rrText').textContent = d.score + ' Punkte · ' + RTXT[Math.min(4, d.stars)] + (d.stars ? ' +' + d.stars + ' ⭐' : '');
      $('rrStars').textContent = d.stars ? '⭐'.repeat(d.stars) : '🎯'; $('rangeResult').hidden = false; if (d.stars) { A.fanfare(); fx.burst(P.x, 2.2, P.z, 24, [BI.C.gold, BI.C.white, BI.C.pink], 5, 1.2, 28, 6); }
      hannesSay(d.stars ? 'Prima geschossen!' : 'Probier es nochmal!', 2400);
    }
  };
  $('rangeClose').addEventListener('click', closeRangeUi); $('rangeExit').addEventListener('click', exitRange);
  $('rrAgain').addEventListener('click', () => beginRange(rs.w)); $('rrWeapon').addEventListener('click', () => { $('rangeResult').hidden = true; rs.ui = 'pick'; renderRange(); $('rangePanel').hidden = false; });
  $('rrDone').addEventListener('click', exitRange);
  function updateRange(dt) {
    const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z;
    if (rs.ui || Math.hypot(px - RG.x, pz - RG.z) < 95) range.update(dt, t);
    const near = state === 'play' && !rs.ui && nearRange(); if (near !== rs.near) { rs.near = near; if (near) hannesSay('Willkommen an der Schießbude! Drück den Knopf 🎯', 3000); }
    hannes.pose(t * 1.4, 0, near); hannes.group.rotation.y = BI.damp(hannes.group.rotation.y, near ? Math.atan2(P.x - RG.sup.x, P.z - RG.sup.z) : Math.PI * .8, 4, dt);
    const hide = rs.ui === 'play'; if (hide !== rs.hid) { rs.hid = hide; pap.group.visible = !hide; str.visible = !hide; char.group.traverse(o => { if (o.isSprite) o.visible = !hide; }); }
    if (hide) { pap.group.visible = false; str.visible = false; }
    if (rs.ui === 'play') {
      const sp = dt * 1.6; rs.ax = clamp(rs.ax + ((keys.r ? 1 : 0) - (keys.l ? 1 : 0)) * sp, -.92, .92); rs.ay = clamp(rs.ay + ((keys.u ? 1 : 0) - (keys.d ? 1 : 0)) * sp, -.92, .92);
      if (rs.down && range.weapon && range.weapon.key === 'water') rangeShoot();
      const c = $('cross'), sg = rs.ax.toFixed(3) + rs.ay.toFixed(3); if (sg !== rs.sig) { rs.sig = sg; c.style.transform = 'translate(' + ((rs.ax + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - rs.ay) / 2 * innerHeight).toFixed(1) + 'px)'; }
      const tx = '🎯 ' + range.score + '   ' + (range.weapon ? range.weapon.icon : '') + ' ' + range.ammo + '   ⏱ ' + Math.ceil(range.time); if (tx !== rs.txt) { rs.txt = tx; $('rangeTxt').textContent = tx; }
      rs.kick = Math.max(0, rs.kick - dt * 5); const g = char.group; g.position.set(P.x, 0, P.z); g.rotation.set(0, Math.PI - rs.ax * .35, 0);
      char.pose(0, 0, false); char.armR.rotation.set(-1.45 - rs.kick * .22 + rs.ay * .25, 0, -.05); char.armL.rotation.set(-1.1, 0, .35);
    }
  }

  /* ---------- Mitspielen (WebRTC): Freunde in derselben Welt ---------- */
  const ICONS = ['🐶', '🐱', '🦁', '🐼', '🦄', '🐸', '🐯', '🐵'], remote = new Map(), mpEl = $('mpPanel');
  let mpOpen = false, mpFrom = 'menu', mpView = 'choose', joinCode = '', netT = 0, lookSig = '', lookN = 0;
  const myName = () => (save.mpIcon || '🐶') + ' ' + heroName();
  const myLook = () => ({ hero: save.hero, shirt: save.shirt, hat: save.hat, eq: save.equip, cu: save.cu, n: myName(), pk: save.pet });
  const charFor = l => BI.makeChar(charOpts(l, l.n));
  const freeObj = o => { o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.isSprite && m.material.map) m.material.map.dispose(); }); if (o.parent) o.parent.remove(o); };
  function dropAvatar(av) { if (av.lv) { freeNetVeh(av.lv, av); av.lv = null; } if (av.char) freeObj(av.char.group); if (av.gv) freeObj(av.gv.root); if (av.pet) freeObj(av.pet.d.group); }
  function updateFriends() { if (typeof updateFlats === 'function') updateFlats(); const n = net.count(), on = net.connected(); if ($('emo')) { $('emo').hidden = !(on && state === 'play'); if (!on) $('emoRow').hidden = true; } $('friends').hidden = !(on && state === 'play'); $('hud').classList.toggle('friends-on', on && state === 'play'); $('friendsN').textContent = n; }
  const mpSay = m => { const el = $('mpStatus'); el.textContent = m || ''; el.classList.remove('err'); };
  const mpErr = m => { const el = $('mpStatus'); el.textContent = m; el.classList.add('err'); };
  function mpShow(v) {
    mpView = v; for (const e of mpEl.querySelectorAll('[data-m]')) e.hidden = e.dataset.m !== v;
    $('mpStop').hidden = !net.role; $('mpBack').textContent = v === 'on' || (v === 'host' && net.role) ? '▶ Weiter spielen' : '‹ Zurück';
    if (v === 'on') renderMp(); if (v === 'join') renderJoin();
  }
  function renderMp() {
    if (mpView !== 'on' && mpView !== 'host') return; const list = $('mpPlayers'); list.innerHTML = '';
    { const s = document.createElement('span'); s.className = 'mpp'; s.textContent = myName() + ' (du) · 🏅 ' + (save.stk || []).length; list.appendChild(s); }
    if (remote.size) { /* Gemeinsame Aufgaben: Sticker, die man nur zusammen schafft */ const has = id => (save.stk || []).includes(id), c = document.createElement('div'); c.className = 'mpCoop'; c.style.cssText = 'flex-basis:100%;margin:6px 0 2px;font-weight:700;font-size:14px'; c.textContent = '🤝 Zusammen: ' + [['party', '🎂 Party feiern'], ['visit', '🏠 Wohnung besuchen'], ['herz', '❤️ Herz schenken']].map(q => (has(q[0]) ? '✅ ' : '⬜ ') + q[1]).join(' · '); list.appendChild(c); }
    for (const a of remote.values()) { const s = document.createElement('span'); s.className = 'mpp'; s.textContent = a.name + (a.sk != null ? ' · 🏅 ' + a.sk + ' ' : ' '); const b = document.createElement('button'); b.className = 'pill'; b.textContent = '🏠 Besuchen'; b.style.cssText = 'padding:2px 10px;font-size:13px'; b.onclick = () => visitFlat(a.id); s.appendChild(b); list.appendChild(s); }
    $('mpOnTxt').textContent = net.role === 'host' ? 'Dein Spiel läuft – Freunde können jederzeit beitreten:' : 'Du spielst in der Welt deines Freundes:'; $('mpOnCode').textContent = net.role === 'host' ? 'Code ' + net.code : '';
  }
  function renderJoin() { $('mpJoinCode').textContent = (joinCode + '····').slice(0, 4).split('').join(''); }
  function openMp(from, view) {
    if (save.mpOff) { say('👪 Mitspielen ist von den Eltern ausgeschaltet', 3000); return; }
    mpFrom = from; mpOpen = true; setStick(0, 0); mpEl.hidden = false; mpSay(''); if (from === 'menu') $('menu').hidden = true;
    const ic = $('mpIcons'); ic.innerHTML = ''; ICONS.forEach(i => { const b = document.createElement('button'); b.className = 'pill' + (save.mpIcon === i ? ' sel' : ''); b.textContent = i; b.setAttribute('aria-label', 'Tier ' + i); b.onclick = () => { save.mpIcon = i; persist(); [...ic.children].forEach(x => x.classList.toggle('sel', x === b)); }; ic.appendChild(b); });
    mpShow(view || (net.role ? 'on' : 'choose'));
  }
  function closeMp() { mpOpen = false; mpEl.hidden = true; if (mpFrom === 'menu' && state === 'menu') $('menu').hidden = false; updateFriends(); updateButtons(true); }
  function mpBack() { if (mpView === 'on' || mpView === 'choose' || (mpView === 'host' && net.role)) closeMp(); else if (net.role && net.connected()) mpShow('on'); else { if (net.role) net.close(true); mpShow('choose'); mpSay(''); } }
  async function mpHost() {
    mpShow('host'); mpSay('Einen Moment … 🌐'); $('mpCode').textContent = '····'; $('mpQr').innerHTML = '';
    try {
      const code = await net.host(); $('mpCode').textContent = code.split('').join(''); mpSay('Warte auf Freunde … 👀'); $('mpStop').hidden = false; $('mpBack').textContent = '▶ Weiter spielen';
      net.loadQR().then(() => { const q = qrcode(0, 'M'); q.addData(net.link()); q.make(); $('mpQr').innerHTML = '<img alt="QR-Code" src="' + q.createDataURL(5, 0) + '" style="image-rendering:pixelated">'; }).catch(() => { });
    } catch (e) { mpShow('choose'); mpErr('Keine Verbindung möglich – ist das Internet an? 🌐'); }
  }
  async function mpJoinGo() {
    if (joinCode.length !== 4) { mpErr('Der Code hat 4 Zeichen 🙂'); return; }
    mpSay('Verbinde … 🔌');
    try { await net.join(joinCode); mpShow('on'); mpSay(''); }
    catch (e) { if (e.message === 'nocode') { mpSay('📺 Das ist ein Fernseher-Code? Dein Handy wird jetzt der Controller …'); setTimeout(() => { location.href = new URL('controller.html?c=' + joinCode, location.href).href; }, 900); return; } mpErr( e.message === 'timeout' ? 'Das hat zu lange gedauert. Nochmal versuchen?' : 'Keine Verbindung möglich 🌐'); }
  }
  const PAD = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'.split('');
  { const pad = $('mpPad'); for (const ch of PAD) { const b = document.createElement('button'); b.textContent = ch; b.onclick = () => { if (joinCode.length < 4) { joinCode += ch; renderJoin(); } }; pad.appendChild(b); }
    const del = document.createElement('button'); del.className = 'wide'; del.textContent = '⌫'; del.onclick = () => { joinCode = joinCode.slice(0, -1); renderJoin(); }; pad.appendChild(del);
    const go = document.createElement('button'); go.className = 'go'; go.textContent = 'Los! ▶'; go.onclick = mpJoinGo; pad.appendChild(go); }
  $('mpHost').addEventListener('click', mpHost); $('mpJoin').addEventListener('click', () => { joinCode = ''; mpSay('📺 Auch Fernseher-Codes gehen: dein Handy wird dann der Controller.'); mpShow('join'); }); $('mpTv').addEventListener('click', () => { closeMp(); tvButton(); });
  $('mpBack').addEventListener('click', mpBack); $('mpStop').addEventListener('click', () => { net.close(); mpShow('choose'); mpSay('Verbindung beendet.'); });
  $('mpCopy').addEventListener('click', () => { try { navigator.clipboard.writeText(net.link()); mpSay('Link kopiert! 📋'); } catch (e) { mpSay(net.link()); } });
  $('bMulti').addEventListener('click', () => openMp('menu')); $('bFriendsP').addEventListener('click', () => openMp('pause')); $('friends').addEventListener('click', () => openMp('play'));
  const net = BI.createNet({
    onMsg: d => {
      if (d.t === 'rm') { if (d.id && d.s && typeof d.s === 'object') { remoteRooms.set(d.id, d.s); refreshRooms(); } return; }
      if (d.t === 'hrt') { if (d.id && d.to === selfId()) gotHeart(d.id); return; }
      if (d.t === 'fb') { d.id && fussball.onNet(d); return; }
      if (d.t === 'fbt') { d.id && fussball.onNetT(d); return; }
      if (d.t === 'full') { net.close(true); mpShow('choose'); mpErr('Das Spiel ist leider voll 😅'); return; }
      if (d.t === 'bye') { remoteRooms.delete(d.id); fussball.peerGone(d.id); const a = remote.get(d.id); if (a) { pack.peerGone(d.id); dropAvatar(a); remote.delete(d.id); say(a.name + ' ist gegangen 👋', 2200); updateFriends(); renderMp(); } return; }
      if (d.t === 'gf' || d.t === 'tr') { pack.onNet(d, d.id); return; }
      if (d.t === 'm') { const a = remote.get(d.id), e = express.EMOTES.find(q => q.k === d.k); if (a && e) showEmoji(e.icon, a); return; }
      if (d.t === 'c') { const a = remote.get(d.id), s = express.PHRASES[d.i | 0]; if (a && s) { showBubble(a, s, 3200); A.pop(); } return; }
      if (d.t === 'e') { const a = remote.get(d.id); if (a && EMOJIS.includes(d.e)) { showEmoji(d.e, a); A.pop(); if (d.e === '🙌') { a.hf = performance.now(); if (a.hf - lastHF < 2600 && Math.hypot(a.x - P.x, a.z - P.z) < 6) highFive(a); } } return; }
      if (d.t === 'p') { const a = remote.get(d.id); if (a && typeof d.x === 'number' && typeof d.z === 'number') startParty(d.x, d.z, a.name, false); return; }
      if (d.t === 'n') { const a = remote.get(d.id); if (a) kids.play(d.i | 0, (d.k | 0) & 7, a); return; }
      if (d.t === 'b') { build.applyRemote(d.o || d.id, d); return; }
      if (d.t === 'g') { applyGame(d.op === 'cnt' ? Object.assign({}, d) : d); return; }
      if (d.t === 'hk') { const a = remote.get(d.id); if (a && Math.hypot(a.x - P.x, a.z - P.z) < 40) honk(); return; }
      if (d.t === 'mi') { const a = remote.get(d.id), m = MTITLE[d.k]; if (a && m && ride === d.id) say(m[0] + ' ' + a.name + ' startet: ' + m[1] + ' – hilf mit! 👀', 3200); return; }
      if (d.t === 'ms') { if (ride === d.id) { const n = Math.max(1, Math.min(6, d.n | 0)); addStars(n); A.star(); if (n > 1) { A.fanfare(); say('🎉 Gemeinsam geschafft! +' + n + ' ⭐', 2800); } } return; }
      if (d.t === 'vp') { if (Array.isArray(d.l)) for (const q of d.l) { const v = vehicles[q[0] | 0]; if (v && v.vi === (q[0] | 0) && v !== P.veh && (!v.netBy || v.netBy === d.id) && [q[1], q[2], q[3]].every(Number.isFinite)) { v.setPose(q[1], q[2], q[3]); v.v = 0; if (v.traffic) { v.ai = false; v.traffic.stopUntil = 0; v.traffic.rejoinAt = t + 20; } const a = remote.get(d.id); if (a && v.netBy === d.id) { a.x = a.tx = q[1]; a.z = a.tz = q[2]; a.h = a.th = q[3]; a.sp = 0; } } } return; }
      if (d.t !== 's') return;
      let a = remote.get(d.id);
      if (a && Number.isFinite(d.sk) && a.sk !== d.sk) { a.sk = d.sk | 0; renderMp(); }
      if (!a) {
        a = { id: d.id, char: null, gv: null, x: d.x, z: d.z, y: d.y || 0, h: d.h || 0, tx: d.x, tz: d.z, ty: d.y || 0, th: d.h || 0, sp: 0, a: 0, v: '', phase: Math.random() * 6, look: '', name: 'Freund' }; remote.set(d.id, a);
        if (net.role === 'guest' && !P.veh) { const q = W.resolve(d.x + 2, d.z + 2, .5, {}); P.x = q.x; P.z = q.z; }
      }
      if (d.l && JSON.stringify(d.l) !== a.look) { a.look = JSON.stringify(d.l); const pk = d.l.pk || 'blitz'; if (a.pet && a.pet.k !== pk) { freeObj(a.pet.d.group); a.pet = null; } if (!a.pet) { a.pet = { k: pk, d: BI.makePet(pk), x: a.x - 1.5, z: a.z - 1, h: 0, ph: 0 }; scene.add(a.pet.d.group); } if (a.char) freeObj(a.char.group); a.char = charFor(d.l); a.char.group.position.set(a.x, a.y, a.z); scene.add(a.char.group); const first = a.name === 'Freund'; a.name = d.l.n || 'Freund'; if (first) { kids.earn('friend'); say(a.name + ' ist dabei! 🎉', 2600); fx.burst(a.x, 2, a.z, 20, [BI.C.gold, BI.C.pink, BI.C.blue], 5, 1, 28, 6); A.fanfare(); } updateFriends(); renderMp(); }
      a.tx = d.x; a.tz = d.z; a.ty = d.y || 0; a.th = d.h || 0; a.sp = d.sp || 0; a.a = d.a || 0; a.v = d.v || ''; a.vy = d.vy || 0; a.rt = performance.now();
      a.vi = typeof d.vi === 'number' && d.vi >= 0 && d.vi < VEH_SYNC ? d.vi : -1;
      /* Beide sind gleichzeitig ins selbe Auto gestiegen: die kleinere ID lenkt, der andere fährt mit */
      if (a.vi >= 0 && P.veh && P.veh.vi === a.vi && P.veh.type === a.v && selfId() > d.id) { leave(true); startRide(d.id); }
      const rd = typeof d.rd === 'string' ? d.rd : '';
      if (rd !== (a.rd || '')) { if (rd && rd === selfId()) { A.pop(); say('🙋 ' + a.name + ' fährt bei dir mit! Du lenkst.', 2600); } else if (a.rd === selfId()) say(a.name + ' ist ausgestiegen 👋', 2000); a.rd = rd; }
    },
    onJoin: id => { lookSig = ''; netT = 0; updateFriends(); shareRoom(); if (net.role === 'host') for (const [rid, s] of remoteRooms) net.sendTo(id, { t: 'rm', id: rid, s }); shareBuild(id); shareVehicles(id); fussball.share(id); if (mpOpen && net.role === 'host' && mpView === 'host') mpShow('on'); if (net.role === 'guest') { say('Verbunden! 🎉', 2000); } },
    onLeave: id => { fussball.peerGone(id); build.dropOwner(id); const a = remote.get(id); if (a) { dropAvatar(a); remote.delete(id); say(a.name + ' ist gegangen 👋', 2200); } updateFriends(); renderMp(); },
    onClosed: () => { fussball.peerGone(null); build.dropOwner(null); for (const a of remote.values()) dropAvatar(a); remote.clear(); updateFriends(); if (mpOpen && mpView === 'on') { mpShow('choose'); mpSay('Verbindung beendet.'); } },
    onStatus: m => mpSay(m)
  });
  { const m = /join=([A-Za-z0-9]{4})/.exec(location.hash || ''); if (m) { joinCode = net.normCode(m[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } setTimeout(() => { openMp('menu', 'join'); mpJoinGo(); }, 400); } }
  function sendNet(dt) {
    if (!net.connected() || state !== 'play') return; const nw = performance.now(); if (nw - netT < (P.veh || ride ? 66 : 100)) return; netT = nw; /* beim Fahren etwas öfter senden: ruckelfrei */
    const v = P.veh && !P.veh.spec.remote ? P.veh : null, tr = v && v.isTrain, o = v && !tr ? v : null, r1 = n => Math.round(n * 100) / 100;
    if (ride) { const hv = rideHost(); if (hv) { const d = { t: 's', x: r1(hv.x), z: r1(hv.z), y: r1(hv.y || 0), h: r1(hv.h), sp: 0, v: '', a: 0, rd: ride }; const sg = JSON.stringify(myLook()); if (sg !== lookSig || ++lookN > 40) { lookSig = sg; lookN = 0; d.l = myLook(); } net.send(d); return; } }
    const d = { t: 's', x: r1(o ? o.x : tr ? train.cars[0].x : P.x), z: r1(o ? o.z : tr ? train.cars[0].z : P.z), y: r1(o ? o.y || 0 : tr ? .6 : P.y), h: r1(o ? o.h : tr ? train.cars[0].h : P.h), sp: r1(o ? o.v : P.speed), v: o ? o.type : '', a: sl.t >= 0 && sl.t > 1.1 && sl.t < 3.7 ? 5 : rs.ui === 'play' ? 3 : fun.dancing ? 1 : P.wave > 0 ? 2 : P.punchT > 0 ? 4 : 0 };
    if (o && o.vi != null) d.vi = o.vi;
    const sg = JSON.stringify(myLook()); if (sg !== lookSig || ++lookN > 40) { lookSig = sg; lookN = 0; d.l = myLook(); d.sk = (save.stk || []).length; } /* Sticker-Zahl zeigt die Mitspieler-Liste */
    net.send(d);
  }
  function updateRemote(dt) {
    for (const a of remote.values()) {
      /* Fahrzeuge: kurz vorausrechnen (Tempo x Zeit seit dem letzten Paket), dann weich nachziehen -> flüssige Fahrt auch bei 10-15 Paketen/s */
      const ex = a.v ? a.sp * Math.min(.15, (performance.now() - (a.rt || 0)) / 1000) : 0, gx = a.tx + Math.sin(a.th) * ex, gz = a.tz + Math.cos(a.th) * ex;
      if (Math.hypot(gx - a.x, gz - a.z) > 25) { a.x = gx; a.z = gz; }
      a.x = BI.damp(a.x, gx, 12, dt); a.z = BI.damp(a.z, gz, 12, dt); a.y = BI.damp(a.y, a.ty, 12, dt); a.h += BI.angDiff(a.h, a.th) * Math.min(1, dt * 10);
      /* Fährt der Freund ein Auto, das es auf jedem Gerät gibt, fährt genau dieses Auto mit (kein doppeltes Auto am Parkplatz) */
      let lv = a.v && a.vi >= 0 ? vehicles[a.vi] : null; if (lv && (lv.type !== a.v || lv === P.veh || (lv.netBy && lv.netBy !== a.id))) lv = null;
      if (a.lv !== lv) { if (a.lv) freeNetVeh(a.lv, a); a.lv = lv; if (lv) { lv.driver = 'net'; lv.netBy = a.id; } }
      if (a.gv && (a.gv.type !== a.v || lv)) { freeObj(a.gv.root); a.gv = null; }
      if (a.v && !lv && !a.gv) { const v = new BI.Vehicle(a.v, a.x, a.z, a.h, {}); v.type = a.v; scene.add(v.root); a.gv = v; }
      if (lv) { lv.setPose(a.x, a.z, a.h); lv.y = a.y; lv.v = a.sp; }
      if (a.pet) { /* Haustier des Freundes folgt ihm (läuft auf jedem Gerät selbst) */
        const pt = a.pet, bx = a.x - Math.sin(a.h) * 2.4 + Math.cos(a.h), bz = a.z - Math.cos(a.h) * 2.4 - Math.sin(a.h), pd = Math.hypot(bx - pt.x, bz - pt.z); let sp = 0;
        if (pd > 45) { pt.x = bx; pt.z = bz; } else if (!a.v) sp = pd > 1 ? Math.min(8.5, 1.5 + pd * 2.4) : 0;
        if (sp > 0) { pt.h += BI.angDiff(pt.h, Math.atan2(bx - pt.x, bz - pt.z)) * Math.min(1, dt * 10); pt.x += Math.sin(pt.h) * sp * dt; pt.z += Math.cos(pt.h) * sp * dt; } else pt.h += BI.angDiff(pt.h, Math.atan2(a.x - pt.x, a.z - pt.z)) * Math.min(1, dt * 4);
        pt.ph += dt * (sp > .3 ? 6 + sp * 1.2 : 2); pt.d.group.position.set(pt.x, W.groundY(pt.x, pt.z), pt.z); pt.d.group.rotation.y = pt.h; pt.d.pose(pt.ph, sp > .3 ? Math.min(.85, sp * .12) : 0, sp === 0);
      }
      const inV = !!a.v && !!a.gv, hv = a.rd ? hostVeh(a.rd) : null; if (a.char) a.char.group.visible = !inV && !a.lv;
      if (hv) { if (a.char) seatOn(a.char, hv, a.id, a.rd); }
      else if (inV) { a.gv.root.visible = true; a.gv.setPose(a.x, a.z, a.h); a.gv.y = a.y; a.gv.v = a.sp; a.gv.visual(dt, t, null); }
      else if (a.char && !a.lv) {
        const c = a.char, g = c.group; g.position.set(a.x, a.y, a.z); g.rotation.set(0, a.h, 0); a.phase += dt * (6 + a.sp * 1.2);
        if (a.a === 1) { c.dance(t, 0); g.position.y += Math.abs(Math.sin(t * 8)) * .18; } else if (a.a === 4) c.punch((t * 2.5) % 1);
        else if (a.a === 3) { c.pose(0, 0, false); c.armR.rotation.set(-1.45, 0, 0); } else if (a.a === 5) { c.pose(0, 0, false); g.rotation.set(-Math.PI / 2, 0, 0); } else c.pose(a.phase, a.sp > .3 ? Math.min(1.1, a.sp * .17) : 0, a.a === 2);
      }
    }
  }

  /* ---- Mitfahren: zu zweit (oder zu viert) in einem Fahrzeug. Der Fahrer lenkt, alle anderen sitzen drin und fahren mit ---- */
  function freeNetVeh(v, a) { v.driver = null; v.netBy = null; v.v = 0; if (v.traffic) { v.ai = false; v.traffic.rejoinAt = t + 20; } if (v.spec.fly) { v.y = 0; v.vy = 0; } }
  /* Fahrzeug, in dem der Fahrer mit dieser ID sitzt (bei mir: mein eigenes) */
  function hostVeh(id) {
    if (id === selfId()) return P.veh && !P.veh.spec.remote && !P.veh.isTrain ? P.veh : null;
    const b = remote.get(id); return b && b.v && !b.rd ? b.lv || b.gv : null;
  }
  const rideHost = () => ride ? hostVeh(ride) : null;
  /* Sitzplatz: offene Fahrzeuge zeigen die Mitfahrer hinter/neben dem Fahrer, geschlossene verstecken sie (sie sitzen drinnen) */
  function seatOn(c, hv, id, host) {
    const s = hv.seat, g = c.group; if (!(hv.spec.open && s)) { g.visible = false; return; }
    let k = 0; if (ride === host && selfId() < id) k++; for (const a of remote.values()) if (a.rd === host && a.id < id) k++; /* feste Reihenfolge auf allen Geräten */
    const wide = hv.r > 1, lx = wide ? (k % 2 ? -.6 : .6) : (k % 2 ? .35 : -.35) * (k > 0 ? 1 : 0), lz = wide ? s[2] - .2 - (k >> 1) * .7 : s[2] - .7 - k * .55, sn = Math.sin(hv.h), cs = Math.cos(hv.h);
    g.visible = true; g.position.set(hv.x + sn * lz + cs * lx, (hv.y || 0) + (hv.tilt ? hv.tilt.position.y : 0) + s[1] - .42, hv.z + cs * lz - sn * lx); g.rotation.set(0, hv.h, 0); c.sit();
  }
  function nearRide() {
    if (P.veh || ride || P.y > 3 || !net.connected()) return null; let best = null, bd = 4.2;
    for (const a of remote.values()) { const hv = hostVeh(a.id); if (!hv || hv.spec.remote) continue; const d = Math.hypot(P.x - hv.x, P.z - hv.z) - hv.interactReach; if (d < bd) { bd = d; best = a; } }
    return best;
  }
  function startRide(id) {
    const a = remote.get(id); if (!a || !hostVeh(id) || P.veh) return; if (build.active) toggleBuild(); fun.setDance(false);
    ride = id; P.speed = 0; P.vy = 0; mission = null; offer = null; clearMissionVisuals(); A.enter(); kids.earn('ride'); meta.note('ride');
    say('🚗 Du fährst bei ' + a.name + ' mit! Mit 📣 hupen, mit 🚪 aussteigen.', 3200); updateHud(); updateButtons(true); netT = 0;
  }
  function endRide(msg) {
    const hv = rideHost(); ride = ''; const g = char.group; g.visible = true; g.rotation.set(0, 0, 0); A.leave();
    if (hv) { const lx = -Math.cos(hv.h), lz = Math.sin(hv.h), rad = (hv.r || 1) + 1.3, q = W.resolve(hv.x + lx * rad, hv.z + lz * rad, .5, {}); P.x = q.x; P.z = q.z; P.h = hv.h; }
    P.y = W.groundY(P.x, P.z, hv ? (hv.y || 0) + 1 : 1); P.vy = 0; if (msg) say(msg, 2400); /* nicht auf hohe Ebenen darüber (z. B. Festung über dem Prüfungsturm) */ updateHud(); updateButtons(true); netT = 0;
  }
  function rideStep() {
    const hv = rideHost(); if (!hv) { const a = remote.get(ride); endRide(a ? a.name + ' ist ausgestiegen – du auch! 🚪' : 'Die Fahrt ist zu Ende 🚪'); return; }
    P.x = hv.x; P.z = hv.z; P.h = hv.h; P.y = hv.y || 0; P.speed = 0; inp.jump = inp.aux = false;
    if (inp.hornEdge) { inp.hornEdge = false; if (P.veh) { honk(); if (net.connected()) net.send({ t: 'hk' }); } else if (state === 'play' && !build.active && !shopOpen && !rs.ui && !wardOpen) { const L = footNow(); if (L[2]) L[2].run(); } }
    if (cam.ego) char.group.visible = false; else seatOn(char, hv, selfId(), ride);
  }
  let honkT = 0;
  function honk() { const n = performance.now(); if (n - honkT < 500) return; honkT = n; A.horn('car', true); setTimeout(() => A.horn('car', false), 380); }
  /* Nachricht an alle, die gerade bei mir mitfahren (Auftrag gestartet / Stern geschafft) */
  function rideSend(d) { if (!net.connected()) return; for (const a of remote.values()) if (a.rd === selfId()) { net.send(d); return; } }
  /* Neuer Mitspieler: ihm sagen, wo Autos inzwischen geparkt sind (sonst stünden sie bei ihm am alten Platz) */
  function shareVehicles(toId) {
    if (net.role !== 'host') return; const l = [], r2 = n => Math.round(n * 100) / 100;
    for (let i = 0; i < VEH_SYNC; i++) { const v = vehicles[i]; if (v.vi !== i || v.netBy || v === P.veh || v.ai) continue; if (Math.abs(v.x - v.sx) + Math.abs(v.z - v.sz) > .8) l.push([i, r2(v.x), r2(v.z), r2(v.h)]); }
    if (l.length) net.sendTo(toId, { t: 'vp', l });
  }

  /* ---------- Mitspiel-Extras: Zurufe, Abklatschen, gemeinsames Bauen, Fangen, Sterne-Wettlauf ---------- */
  const EMOJIS = ['❤️', '😂', '👍', '🎉', '🙌', '🐾'], emoSp = {}, emos = []; let lastHF = 0, gm = null;
  function emoSprite(e) {
    if (!emoSp[e]) { const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'); c.font = '64px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 48, 54); emoSp[e] = BI.labelTexture(cv); }
    return emoSp[e];
  }
  function showEmoji(e, av) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoSprite(e), transparent: true, depthWrite: false })); sp.scale.set(1.3, 1.3, 1); scene.add(sp); emos.push({ sp, av, t: 0 }); }
  function updateEmojis(dt) {
    for (let i = emos.length - 1; i >= 0; i--) { const q = emos[i]; q.t += dt; const a = q.av, x = a ? a.x : P.veh ? P.veh.x : P.x, z = a ? a.z : P.veh ? P.veh.z : P.z, y = (a ? (a.y || 0) + (a.up || 0) : P.veh ? 0 : P.y) + 2.9 + q.t * .5; q.sp.position.set(x, y, z); q.sp.material.opacity = Math.min(1, (2.4 - q.t) * 2); q.sp.scale.setScalar(1.1 + Math.sin(Math.min(q.t, .4) / .4 * Math.PI) * .5); if (q.t > 2.4) { scene.remove(q.sp); q.sp.material.dispose(); emos.splice(i, 1); } }
  }
  /* Sprechblase über dem Kopf (NPC): kurz sichtbar, wächst auf, blendet aus – ersetzt die große Textzeile */
  const bubbles = [];
  function showBubble(n, txt, ms) {
    try { if (window.BunteInselI18n && BunteInselI18n.language === 'en') txt = BunteInselI18n.t(String(txt)); } catch (e) { }
    let b = bubbles.find(q => q.n === n); if (b) { b.sp.material.map.dispose(); b.sp.material.dispose(); scene.remove(b.sp); bubbles.splice(bubbles.indexOf(b), 1); }
    if (bubbles.length > 5) { const o = bubbles.shift(); o.sp.material.map.dispose(); o.sp.material.dispose(); scene.remove(o.sp); }
    const cv = document.createElement('canvas'), W0 = 300, c = cv.getContext('2d'); let fs = txt.length > 70 ? 21 : txt.length > 40 ? 24 : 28, lines;
    const wrap = () => { c.font = '700 ' + fs + 'px system-ui, sans-serif'; const out = []; let cur = ''; for (const w of txt.split(' ')) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > W0 - 36 && cur) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; };
    lines = wrap(); while (lines.length > 4 && fs > 15) { fs -= 2; lines = wrap(); } if (lines.length > 4) { lines = lines.slice(0, 4); lines[3] = lines[3].slice(0, -1) + '…'; }
    const lh = fs * 1.25, H0 = Math.ceil(lines.length * lh + 34); cv.width = W0; cv.height = H0 + 16; c.font = '700 ' + fs + 'px system-ui, sans-serif';
    c.fillStyle = '#fff'; c.strokeStyle = 'rgba(30,60,110,.55)'; c.lineWidth = 3; c.beginPath(); const r = 16; c.moveTo(r + 2, 2); c.arcTo(W0 - 2, 2, W0 - 2, H0, r); c.arcTo(W0 - 2, H0, W0 / 2 + 12, H0, r); c.lineTo(W0 / 2 + 10, H0); c.lineTo(W0 / 2, H0 + 14); c.lineTo(W0 / 2 - 8, H0); c.arcTo(2, H0, 2, 2, r); c.arcTo(2, 2, W0, 2, r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#16335e'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, W0 / 2, 17 + lh * (i + .5)));
    const tex = BI.labelTexture(cv); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); sp.renderOrder = 20;
    const k = 0.0105; sp.scale.set(W0 * k, (H0 + 16) * k, 1); sp.center.set(.5, 0); scene.add(sp); bubbles.push({ n, sp, t: 0, ms: (ms || 3600) / 1000, k, asp: (H0 + 16) / W0 });
  }
  function updateBubbles(dt) {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const q = bubbles[i]; q.t += dt; const n = q.n, e = Math.min(1, q.t / .18), s = 1 + (1 - e) * -.6 + Math.sin(e * Math.PI) * .08;
      q.sp.position.set(n.x, (n.y || 0) + (n.up || 0) + 2.45, n.z); q.sp.scale.set(300 * q.k * s, 300 * q.k * s * q.asp, 1); q.sp.material.opacity = Math.min(1, (q.ms - q.t) * 3);
      if (q.t >= q.ms) { q.sp.material.map.dispose(); q.sp.material.dispose(); scene.remove(q.sp); bubbles.splice(i, 1); }
    }
  }
  function highFive(a) {
    const now = performance.now(); if (now - (a.hfDone || 0) < 6000) return; a.hfDone = now; addStars(1); A.star(); A.fanfare(); const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z;
    fx.burst((px + a.x) / 2, 2.3, (pz + a.z) / 2, 24, [BI.C.gold, BI.C.white, BI.C.pink], 5, 1.2, 30, 6); say('🙌 Abklatschen mit ' + a.name + '! +1 ⭐', 2600);
  }
  /* ---- Zimmer zeigen: Mitspieler sehen dein eingerichtetes Zimmer (und Sammel-Vitrinen) und schenken Herzen ---- */
  const remoteRooms = new Map(); let shareT = 0, roomSig = '', roomSigT = 0, lastHeart = 0;
  const shareRoom = () => { if (net.connected()) net.send({ t: 'rm', s: room.share() }); };
  const shareRoomSoon = () => { shareT = 1.5; };
  function refreshRooms() { room.clearRemote(); const sg = []; for (const [id, s] of remoteRooms) if (remote.has(id)) { room.setRemote(flats[slotOf(id)], s); sg.push(id + slotOf(id)); } roomSig = sg.sort().join() + '|' + mySlot(); room.place(myFlat()); }
  const dayKeyM = () => { const n = new Date(); return n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(); };
  function ownerOf(f) { const ids = [selfId(), ...remote.keys()].sort(), ix = flats.indexOf(f); return ids.find(i => slotOf(i) === ix) || null; }
  function giveHeart(f) {
    const id = ownerOf(f), a = id && remote.get(id); if (!a || !net.connected()) { say('❤️ Hier wohnt gerade niemand – lade Freunde ein (Mitspielen)!', 2600); return; }
    const g = save.hg || (save.hg = {}); if (g[id] === dayKeyM()) { say('❤️ Heute hast du ' + a.name + ' schon ein Herz geschenkt!', 2400); return; }
    g[id] = dayKeyM(); net.send({ t: 'hrt', to: id }); addStars(1); A.star(); fx.burst(P.x, 2, P.z, 16, [BI.C.pink, BI.C.red, BI.C.white], 4, 1.2, 30, 5); say('❤️ Ein Herz für ' + a.name + 's Zimmer! +1 ⭐', 2800); kids.earn('herz'); persist();
  }
  function gotHeart(id) {
    const now = performance.now(); if (now - lastHeart < 4000) return; lastHeart = now; const a = remote.get(id); save.hearts = (save.hearts | 0) + 1; addStars(1); A.fanfare(); fx.burst(P.x, 2, P.z, 18, [BI.C.pink, BI.C.red, BI.C.white], 4, 1.2, 30, 5);
    say('❤️ ' + (a ? a.name : 'Ein Freund') + ' findet dein Zimmer toll! (' + save.hearts + ' ❤️)', 3200); if (save.hearts >= 5) kids.earn('gastgeber'); persist(); shareRoomSoon();
  }
  /* ---- Besuch in der Wohnung eines Freundes + Geburtstagsparty ---- */
  function visitFlat(id) {
    if (P.veh || ride || sl.t >= 0) { say('Steig erst aus 🙂', 1800); return; } const f = flats[slotOf(id)], a = remote.get(id); closeMp(); fx.burst(P.x, 1.2, P.z, 14, [BI.C.white, BI.C.blue], 4, 1, 28, 4);
    P.x = f.door.x; P.z = f.door.z + 1.2; P.y = 0; P.h = Math.PI; cam.yaw = 0; A.fanfare(); say('🏠 Zu Besuch bei ' + (a ? a.name : 'deinem Freund') + '!', 2600); kids.earn('visit');
  }
  const parties = []; let partyCd = 0;
  function startParty(x, z, who, mine) {
    const b = new BI.Batch(); b.cyl(0, 0, 0, .7, .7, .5, 0xffc4dc, 14); b.cyl(0, .5, 0, .5, .5, .4, 0xfff0b0, 14); b.sph(0, .98, 0, .12, 0xff5a5a, 1); for (let k = 0; k < 3; k++) { const a = k * 2.1; b.box(Math.sin(a) * .25, .9, Math.cos(a) * .25, .05, .3, .05, 0x4da3ff); b.sph(Math.sin(a) * .25, 1.25, Math.cos(a) * .25, .06, 0xffd23f, 0); }
    const g = new THREE.Group(), me = b.mesh(BI.mat()); g.add(me); g.position.set(x + 1.2, .6, z); scene.add(g);
    const near = !P.veh && Math.hypot(P.x - x, P.z - z) < 14; parties.push({ g, x, z, t: 14, c: 0, near, own: !!mine });
    A.fanfare(); say('🎂 ' + (mine ? 'Du feierst Geburtstag! Alle kommen zur Party!' : who + ' feiert Geburtstag! Komm zur Party!'), 3600);
    if (near) { addStars(2); kids.earn('party'); fun.setDance(true); }
  }
  function updateParties(dt) {
    partyCd = Math.max(0, partyCd - dt);
    for (let i = parties.length - 1; i >= 0; i--) { const p = parties[i]; p.t -= dt; p.c -= dt; p.g.rotation.y += dt; if (p.c <= 0) { p.c = .7; fx.burst(p.x, 2.6, p.z, 14, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.white], 4, 1.5, 34, 5); }
      if (p.t <= 0) { scene.remove(p.g); freeObj(p.g); if (p.near && !P.veh) fun.setDance(false); parties.splice(i, 1); } }
  }
  function sendParty() {
    if (!net.connected()) return; if (partyCd > 0) { say('🎂 Die nächste Party gibt es gleich wieder!', 2000); return; } partyCd = 30; const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z; startParty(px, pz, '', true); net.send({ t: 'p', x: px, z: pz });
  }
  function sendEmoji(e) {
    if (!net.connected()) return; A.pop(); showEmoji(e, null); net.send({ t: 'e', e });
    if (e === '🙌') { lastHF = performance.now(); for (const a of remote.values()) if (a.hf && lastHF - a.hf < 2600 && Math.hypot(a.x - P.x, a.z - P.z) < 6) highFive(a); }
  }
  { const row = $('emoRow'); EMOJIS.forEach(e => { const b = document.createElement('button'); b.textContent = e; b.onclick = () => { sendEmoji(e); }; row.appendChild(b); }); const pb = document.createElement('button'); pb.textContent = '🎂'; pb.setAttribute('aria-label', 'Geburtstagsparty'); pb.onclick = () => { row.hidden = true; sendParty(); }; row.appendChild(pb); const g = document.createElement('button'); g.textContent = '🎮'; g.setAttribute('aria-label', 'Spiele'); g.onclick = () => { row.hidden = true; openGames(); }; row.appendChild(g);
    $('emoBtn').addEventListener('click', ev => { ev.stopPropagation(); A.resume(); row.hidden = !row.hidden; }); $('emo').addEventListener('pointerdown', ev => ev.stopPropagation()); }
  /* ---- gemeinsames Bauen ---- */
  build.onOp = op => { if (op.op === 'a') kids.earn('build'); if (net.connected()) net.send(Object.assign({ t: 'b' }, op)); };
  function shareBuild(toId) {
    const mine = { t: 'b', op: 'l', o: selfId(), l: build.exportMine() };
    if (net.role === 'host') { if (toId) { net.sendTo(toId, mine); for (const o of build.owners()) net.sendTo(toId, { t: 'b', op: 'l', o, l: build.exportOwner(o) }); } } else net.send(mine);
  }
  /* ---- Spiele (Mini-Spiele 2D, Schatzsuche, Verstecken, Fangen, Sterne-Wettlauf) ---- */
  const mini = BI.createMini({ A }), MG = mini.GAMES, TAUV = Math.PI * 2, QUIZ = ['count', 'colors', 'animals'];
  const GDEF = Object.keys(MG).map(k => Object.assign({ k, solo: true, multi: true, mini: true }, MG[k])).concat([
    { k: 'treasure', icon: '🗺️', name: 'Schatzsuche', help: 'Irgendwo ist ein Schatz vergraben. „Heiß“ heißt nah dran, „kalt“ heißt weit weg!', solo: true, multi: true, dur: 240 },
    { k: 'hide', icon: '🙈', name: 'Verstecken', help: 'Einer sucht, die anderen verstecken sich. Wer nicht gefunden wird, gewinnt!', solo: false, multi: true, dur: 150 },
    { k: 'tag', icon: '🏃', name: 'Fangen', help: 'Wer „dran“ ist, fängt die anderen. Wer am kürzesten dran war, gewinnt!', solo: false, multi: true, dur: 90 },
    { k: 'stars', icon: '⭐', name: 'Sterne-Wettlauf', help: 'Wer sammelt in 100 Sekunden die meisten Sterne?', solo: false, multi: true, dur: 100 }]);
  const gdef = k => GDEF.find(q => q.k === k), gmNames = id => id === selfId() ? 'Du' : (remote.get(id) ? remote.get(id).name : 'Freund');
  let chestM = null, itMark = null, gamesOpen = false, hideShown = false;
  const gamesPanel = $('gamesPanel');
  function renderGames() {
    const box = $('gamesGrid'); box.innerHTML = ''; save.mini = save.mini || {}; const on = net.connected();
    for (const d of GDEF) {
      const c = document.createElement('div'), row = document.createElement('div'); c.className = 'sc gc'; row.className = 'gb';
      c.innerHTML = '<div class="si">' + d.icon + '</div><div class="sn">' + d.name + '</div><div class="gh">' + d.help + '</div>' + (save.mini[d.k] ? '<div class="sp">Rekord ' + save.mini[d.k] + '</div>' : '');
      if (d.solo) { const b = document.createElement('button'); b.textContent = '👤 Allein'; b.onclick = () => { closeGames(); startGame(d.k, true); }; row.appendChild(b); }
      const b2 = document.createElement('button'); b2.textContent = '👥 Mit Freunden'; b2.disabled = !on; b2.onclick = () => { closeGames(); startGame(d.k, false); }; row.appendChild(b2); c.appendChild(row); box.appendChild(c);
    }
    $('gamesHint').textContent = on ? 'Du bist mit ' + (net.count() - 1) + ' Freund(en) verbunden 🎉' : 'Mit Freunden spielen: erst unter 👥 Mitspielen verbinden.';
  }
  function openGames() { if (state !== 'play' || mini.active || gm) return; gamesOpen = true; setStick(0, 0); renderGames(); gamesPanel.hidden = false; }
  function closeGames() { gamesOpen = false; gamesPanel.hidden = true; updateButtons(true); }
  $('gamesClose').addEventListener('click', closeGames); $('mpGames').addEventListener('click', () => { closeMp(); openGames(); });
  function treasureSpot(seed) { const r = BI.rng(seed); for (let k = 0; k < 120; k++) { const a = r() * TAUV, d = 30 + r() * 100, x = Math.sin(a) * d, z = Math.cos(a) * d; if (W.free(x, z, 2.5) && !W.onRoad(x, z) && !(x > FB.x0 - 6 && x < FB.x1 + 6 && z > FB.zB - 6 && z < FB.zF + 8)) return { x, z }; } return { x: 20, z: 60 }; }
  function mkChest() { const b = new BI.Batch(); b.box(0, 0, 0, 1.2, .6, .8, 0x8a5a33); b.box(0, .6, 0, 1.25, .25, .85, 0xb98650); b.box(0, .3, .42, .2, .22, .06, 0xffd23f); b.box(-.5, 0, 0, .1, .8, .9, 0xffd23f); b.box(.5, 0, 0, .1, .8, .9, 0xffd23f); const m = b.mesh(BI.mat()); m.visible = false; scene.add(m); return m; }
  function runMini(g) {
    const multi = !g.solo; mini.others = () => multi ? [...remote.keys()].map(id => gmNames(id).split(' ')[0] + ' ' + (g.cnt[id] || 0)).join('  ·  ') : '';
    mini.onScore = multi ? n => { g.cnt[selfId()] = n; net.send({ t: 'g', op: 'cnt', k: g.k, n }); } : null; mini.onEnd = r => endMini(r); fun.setDance(false); A.stopAll(); closeMp(); $('mgExit').hidden = false;
    mini.start(g.k, g.seed, g.dur / 1000); $('emo').hidden = true;
  }
  function endMini(r) {
    if (!gm) return; const g = gm, me = selfId(); mini.stop(); $('mgExit').hidden = true; updateFriends(); updateButtons(true);
    if (g.solo) { gm = null; soloResult(g.k, r.score); return; }
    g.cnt[me] = r.score; g.fin[me] = true; g.waitUntil = performance.now() + 6000; net.send({ t: 'g', op: 'cnt', k: g.k, n: r.score, fin: true }); say('Warte auf deine Freunde … ⏳', 2500);
  }
  $('mgExit').addEventListener('click', () => { if (!mini.active) return; const r = { score: mini.score }; if (gm && gm.solo) { mini.stop(); gm = null; $('mgExit').hidden = true; updateButtons(true); } else endMini(r); });
  function soloResult(k, score) {
    if (k === 'duell_prisma') prisma.duelDone();
    if (score > 0) { if (k === 'elementar_zotik') (save.zotik || (save.zotik = { q: 0, shards: [], pts: 0, paid: 0, fought: 0, visit: 0, gates: 0, ship: 0, felli: 0, talk: {} })).fought = 1; else if (k === 'frequenz_radio') (save.radio || (save.radio = { visit: 0, heard: [], done: [], all: 0, visual: 0, notes: [], pts: 0, paid: 0, played: 0 })).played = 1; else if (k === 'stroemung_atlantis') (save.atlantis || (save.atlantis = { holo: [0, 0, 0, 0, 0], shards: [], pts: 0, paid: 0, harp: 0, lowg: 0, herz: 0, glider: 0, played: 0, visit: 0 })).played = 1; else if (k === 'bauplan_bauland') (save.bauland || (save.bauland = { placed: 0, ms: 0 })).played = 1; }
    kids.earn('mini'); if (QUIZ.includes(k)) kids.earn('quiz'); const d = gdef(k); save.mini = save.mini || {}; const rec = score > (save.mini[k] || 0); if (rec) save.mini[k] = score; const stars = Math.min(5, 1 + Math.floor(score / (d.goal || 20))); addStars(stars); persist(); A.fanfare();
    $('grTitle').textContent = rec ? '🏆 Neuer Rekord!' : 'Geschafft!'; $('grText').textContent = d.name + ': ' + score + ' Punkte  +' + stars + ' ⭐'; $('grList').innerHTML = ''; $('gameRes').hidden = false; mpOpen = true;
  }
  function startGame(k, solo) {
    if (k === 'ampel_stadt') (save.flags || (save.flags = {})).ampel = 1;
    const def = gdef(k); if (!def) return; if (gm || mini.active) { say('Es läuft schon ein Spiel!', 2000); return; }
    if (!solo && !net.connected()) { say('Dafür brauchst du Mitspieler 👥', 2000); return; } if (P.veh || ride) { say('Steig erst aus 🚪', 1800); return; }
    const ids = [selfId()].concat([...remote.keys()]); const d = { t: 'g', op: 'start', k, seed: (Math.random() * 1e9) | 0, it: ids[(Math.random() * ids.length) | 0], dur: def.dur };
    applyGame(d, !!solo); if (!solo) net.send(d);
  }
  function applyGame(d, solo) {
    if (d.op === 'start') { radio.stop(); autoRadio.stop(); } /* Radio-Stream aus, solange ein Minispiel läuft */
    const now = performance.now(), me = selfId();
    if (d.op === 'start') {
      const def = gdef(d.k); if (gm || !def) return; gm = { k: d.k, solo: !!solo, seed: d.seed, t0: now, dur: (d.dur || def.dur) * 1000, it: d.it, n: 0, since: now, itTime: {}, cnt: {}, fin: {}, imm: {}, found: {}, phase: d.k === 'hide' ? 'count' : '', ph0: now, done: false };
      closeMp(); closeGames(); $('emoRow').hidden = true; A.fanfare();
      if (def.mini) { runMini(gm); return; }
      if (gm.k === 'tag') say(gm.it === me ? '🏃 Du bist dran! Fang einen Freund!' : '🏃 Fangen! ' + gmNames(gm.it) + ' ist dran – lauf weg!', 3600);
      else if (gm.k === 'stars') say('⭐ Sterne-Wettlauf! Sammle die meisten Sterne!', 3600);
      else if (gm.k === 'treasure') { gm.spot = treasureSpot(gm.seed); if (!chestM) chestM = mkChest(); chestM.position.set(gm.spot.x, 0, gm.spot.z); chestM.visible = false; say('🗺️ Schatzsuche! Suche den versteckten Schatz – heiß = nah!', 4000); }
      else if (gm.k === 'hide') { if (gm.it === me) { fadeEl.classList.add('on'); fadeEl.firstElementChild.textContent = '🙈'; say('🙈 Du suchst! Die anderen verstecken sich – ich zähle bis 20 …', 4000); } else say('🙈 Versteck dich! ' + gmNames(gm.it) + ' zählt bis 20 …', 4000); }
      return;
    }
    if (!gm || gm.k !== d.k) return;
    if (d.op === 'tag' && gm.k === 'tag' && d.n > gm.n) { gm.itTime[gm.it] = (gm.itTime[gm.it] || 0) + now - gm.since; gm.it = d.to; gm.since = now; gm.n = d.n; gm.imm[d.from] = now + 3000; gm.imm[d.to] = now + 3000; A.pop(); if (d.to === me) say('😱 ' + gmNames(d.from) + ' hat dich gefangen – jetzt bist du dran!', 2600); else if (d.from === me) say('✅ Gefangen! Lauf weg!', 2000); }
    else if (d.op === 'cnt') { gm.cnt[d.id] = d.n; if (d.fin) gm.fin[d.id] = true; }
    else if (d.op === 'found') { if (gm.k === 'treasure') { gm.winner = d.id; gm.done = true; } else if (gm.k === 'hide') { const w = d.who || d.id; if (!gm.found[w]) { gm.found[w] = now; A.pop(); say(w === me ? '😮 Du wurdest gefunden!' : '✅ ' + gmNames(w) + ' wurde gefunden!', 2200); } } }
  }
  function finishGame() {
    const g = gm; gm = null; $('gameBar').hidden = true; if (chestM) chestM.visible = false; fadeEl.classList.remove('on'); fadeEl.firstElementChild.textContent = '💤'; const now = performance.now(), me = selfId(), def = gdef(g.k);
    const ids = [me].concat([...remote.keys()]); let rows = [], title = 'Geschafft!', sub = def.name, bonus = 1, win = null; kids.earn('mini'); if (g.k === 'frequenz_radio') { (save.radio || (save.radio = { visit: 0, heard: [], done: [], all: 0, visual: 0, notes: [], pts: 0, paid: 0, played: 0 })).played = 1; persist(); } if (g.k === 'elementar_zotik') { (save.zotik || (save.zotik = { q: 0, shards: [], pts: 0, paid: 0, fought: 0, visit: 0, gates: 0, ship: 0, felli: 0, talk: {} })).fought = 1; persist(); } if (g.k === 'stroemung_atlantis') { (save.atlantis || (save.atlantis = { holo: [0, 0, 0, 0, 0], shards: [], pts: 0, paid: 0, harp: 0, lowg: 0, herz: 0, glider: 0, played: 0, visit: 0 })).played = 1; persist(); } if (g.k === 'bauplan_bauland') { (save.bauland || (save.bauland = { placed: 0, ms: 0 })).played = 1; persist(); } if (QUIZ.includes(g.k)) kids.earn('quiz'); if (g.k === 'treasure' && g.winner === me) kids.earn('treasure');
    if (g.k === 'tag') { g.itTime[g.it] = (g.itTime[g.it] || 0) + now - g.since; rows = ids.map(id => ({ id, v: (g.itTime[id] || 0) / 1000, s: ((g.itTime[id] || 0) / 1000).toFixed(1) + ' s' })).sort((a, b) => a.v - b.v); sub = 'Fangen – wer war am kürzesten dran?'; }
    else if (g.k === 'treasure') { if (g.winner) { const w = g.winner; rows = [{ id: w, s: '🗺️ Schatz gefunden!' }].concat(ids.filter(id => id !== w).map(id => ({ id, s: '' }))); sub = (w === me ? 'Du hast' : gmNames(w) + ' hat') + ' den Schatz gefunden!'; } else { rows = ids.map(id => ({ id, s: '' })); sub = 'Der Schatz wurde nicht gefunden – nächstes Mal klappt es!'; } }
    else if (g.k === 'hide') { const hiders = ids.filter(id => id !== g.it), nf = hiders.filter(id => g.found[id]).length, seekStart = g.ph0, surv = id => ((g.found[id] || now) - seekStart) / 1000; rows = [{ id: g.it, s: '🔍 Sucher: ' + nf + ' von ' + hiders.length + ' gefunden', v: nf === hiders.length ? 1e9 : -1 }].concat(hiders.map(id => ({ id, s: g.found[id] ? '🙈 gefunden nach ' + surv(id).toFixed(0) + ' s' : '🏆 nicht gefunden!', v: g.found[id] ? surv(id) : 1e8 }))).sort((a, b) => b.v - a.v); sub = 'Verstecken'; }
    else { rows = ids.map(id => ({ id, v: g.cnt[id] || 0, s: (g.cnt[id] || 0) + (g.k === 'stars' ? ' ⭐' : ' Punkte') })).sort((a, b) => b.v - a.v); }
    if (!g.solo) { win = rows[0]; if (g.k === 'treasure' && !g.winner) win = null; } const mine = rows.findIndex(r => r.id === me); if (win && mine === 0) { bonus = 5; title = '🏆 Gewonnen!'; }
    if (g.k === 'treasure' && g.solo) { bonus = g.winner ? Math.min(5, 3 + Math.floor(Math.max(0, g.dur - (now - g.t0)) / 60000)) : 1; title = g.winner ? '🏆 Schatz gefunden!' : 'Geschafft!'; rows = []; }
    $('grTitle').textContent = title; $('grText').textContent = sub + '  +' + bonus + ' ⭐'; const list = $('grList'); list.innerHTML = '';
    rows.forEach((r, i) => { const d = document.createElement('div'); d.className = 'grr' + (r.id === me ? ' me' : ''); d.innerHTML = '<span>' + ['🥇', '🥈', '🥉', '4️⃣'][i] + '</span><span>' + gmNames(r.id) + '</span><span>' + r.s + '</span>'; list.appendChild(d); });
    addStars(bonus); A.fanfare(); fx.burst(P.x, 2.4, P.z, 26, [BI.C.gold, BI.C.white, BI.C.pink], 5, 1.2, 30, 6); $('gameRes').hidden = false; mpOpen = true;
  }
  $('grOk').addEventListener('click', () => { $('gameRes').hidden = true; mpOpen = false; updateButtons(true); });
  let gmTick = 0;
  function updateGame(dt) {
    if (!itMark) { itMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoSprite('🔴'), transparent: true, depthWrite: false })); itMark.scale.set(1, 1, 1); itMark.visible = false; scene.add(itMark); }
    if (!gm || gm.k !== 'tag') { itMark.visible = false; } else { const a = remote.get(gm.it), mm = gm.it === selfId(); itMark.visible = !!(a || mm); if (a || mm) itMark.position.set(a ? a.x : P.veh ? P.veh.x : P.x, (a ? a.y : P.y) + 3.4 + Math.sin(t * 6) * .12, a ? a.z : P.veh ? P.veh.z : P.z); }
    if (!gm) return; const now = performance.now(), me = selfId(), def = gdef(gm.k);
    if (!gm.solo && !net.connected()) { if (mini.active) mini.stop(); gm = null; $('gameBar').hidden = true; $('mgExit').hidden = true; fadeEl.classList.remove('on'); return; }
    if (def.mini) { if (gm.waitUntil && (now > gm.waitUntil || [...remote.keys(), me].every(id => gm.fin[id]))) finishGame(); return; }
    const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z;
    if (gm.done) { finishGame(); return; }
    if (now >= gm.t0 + gm.dur) { finishGame(); return; }
    let hint = '';
    if (gm.k === 'tag') { if (gm.it === me && !(gm.imm[me] > now)) for (const a of remote.values()) if (!(gm.imm[a.id] > now) && Math.hypot(a.x - px, a.z - pz) < 1.9) { const d = { t: 'g', op: 'tag', k: 'tag', n: gm.n + 1, from: me, to: a.id }; applyGame(d); net.send(d); break; } }
    else if (gm.k === 'treasure') {
      const d = Math.hypot(px - gm.spot.x, pz - gm.spot.z); chestM.visible = d < 20; hint = d > 90 ? '🧊 Eiskalt' : d > 60 ? '❄️ Kalt' : d > 35 ? '😐 Lauwarm' : d > 18 ? '🙂 Warm' : d > 8 ? '🔥 Heiß' : '🔥🔥 Kochend heiß!';
      if (d < 22 && Math.random() < dt * 3) fx.emit(gm.spot.x + (Math.random() - .5) * 1.5, 1.2, gm.spot.z + (Math.random() - .5) * 1.5, 0, 1.6, 0, 1.4, 26, .9, .85, .3, 6, .9);
      if (d < 2.6) { if (!gm.solo) net.send({ t: 'g', op: 'found', k: 'treasure' }); gm.winner = me; gm.done = true; A.coins && A.coins(); fx.burst(gm.spot.x, 1.4, gm.spot.z, 40, [BI.C.gold, BI.C.white, BI.C.orange], 7, 1.6, 30, 9); }
    }
    else if (gm.k === 'hide') {
      const cnt = 20 - (now - gm.ph0) / 1000;
      if (gm.phase === 'count') { hint = '🙈 ' + (gm.it === me ? 'Ich zähle … ' : 'Versteck dich! ') + Math.max(0, Math.ceil(cnt)); if (cnt <= 0) { gm.phase = 'seek'; gm.ph0 = now; fadeEl.classList.remove('on'); say(gm.it === me ? '🔍 Ich komme! Suche die anderen!' : '😬 ' + gmNames(gm.it) + ' sucht jetzt!', 2600); } }
      else {
        const hiders = [...remote.keys(), me].filter(id => id !== gm.it), nf = hiders.filter(id => gm.found[id]).length; hint = '🔍 ' + (gm.it === me ? 'Gefunden ' : gmNames(gm.it).split(' ')[0] + ' sucht · gefunden ') + nf + '/' + hiders.length;
        if (gm.it === me) for (const a of remote.values()) if (!gm.found[a.id] && Math.hypot(a.x - px, a.z - pz) < 3.4) { net.send({ t: 'g', op: 'found', k: 'hide', who: a.id }); applyGame({ op: 'found', k: 'hide', who: a.id }); }
        if (nf >= hiders.length) gm.done = true;
      }
    }
    gmTick -= dt; if (gmTick > 0) return; gmTick = .25; const left = Math.max(0, Math.ceil((gm.t0 + gm.dur - now) / 1000)), bar = $('gameBar');
    bar.hidden = false; bar.classList.toggle('it', gm.k === 'tag' && gm.it === me);
    bar.textContent = (gm.k === 'tag' ? (gm.it === me ? '🔴 DU bist dran! ' : '🏃 ' + gmNames(gm.it) + ' ist dran · ') : gm.k === 'stars' ? '⭐ Du ' + (gm.cnt[me] || 0) + [...remote.keys()].map(id => ' · ' + gmNames(id).split(' ')[0] + ' ' + (gm.cnt[id] || 0)).join('') + ' · ' : hint + ' · ') + ' ⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }
  function photoTargets(k) {
    if (k === 'fountain') return [{ x: 0, y: 2, z: 0 }]; if (k === 'train') return [{ x: trainVeh.x, z: trainVeh.z }];
    const o = farm.animals.filter(a => a.k === k).map(a => ({ x: a.x, z: a.z })); for (const v of vehicles) if (v.type === k) o.push({ x: v.x, y: v.y == null ? 1 : v.y + 1, z: v.z }); return o;
  }
  const kids = BI.createKids({ scene, camera, renderer, A, fx, P, save, persist, say, addStars: n => addStars(n), cam, setStick, updateButtons: f => updateButtons(f), state: () => state, pause: o => pause(o), showEmoji: (e, a) => showEmoji(e, a), send: d => { if (net.connected()) net.send(d); }, pup: () => pup, targets: k => photoTargets(k) });
  let poster = null;
  function drawPoster(img) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240; const c = cv.getContext('2d'); if (img) c.drawImage(img, 0, 0, 320, 240); else { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 320, 240); c.font = '64px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('🖼️', 160, 100); c.fillStyle = '#16335e'; c.font = 'bold 26px system-ui, sans-serif'; c.fillText('Mal ein Bild!', 160, 170); } return cv; }
  function setPoster(img) {
    const tex = BI.labelTexture(drawPoster(img));
    if (!poster) { poster = new THREE.Group(); const fr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, .06), new THREE.MeshLambertMaterial({ color: 0x8a5a33 })), pl = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.08), new THREE.MeshBasicMaterial({ map: tex })); pl.position.z = .04; poster.add(fr, pl); poster.userData.pl = pl; scene.add(poster); }
    else { const m = poster.userData.pl.material; if (m.map) m.map.dispose(); m.map = tex; m.needsUpdate = true; }
    placePoster();
  }
  function placePoster() { if (!poster) return; const f = myFlat(); poster.position.set(f.cx - .6, 1.9, f.zB + .25); }
  kids.onArt = () => kids.loadArt(setPoster); kids.loadArt(setPoster);
  function gameStar() { if (gm && gm.k === 'stars') { const me = selfId(); gm.cnt[me] = (gm.cnt[me] || 0) + 1; net.send({ t: 'g', op: 'cnt', k: 'stars', n: gm.cnt[me] }); } }

  /* ---------- Wohnungen: Zimmer, Eltern, Bett zum Schlafen, Kleiderschrank zum Umziehen ---------- */
  const FB = W.spots.flatBlock, flats = W.spots.flats, wardPanel = $('wardPanel'), fadeEl = $('fade'); let wardOpen = false; const sl = { t: -1, f: null, said: false };
  function textSprite(txt, w, h, fs) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const c = cv.getContext('2d'); c.font = 'bold ' + fs + 'px Fredoka, system-ui, sans-serif'; { const mw = c.measureText(txt).width; if (mw > 470) c.font = 'bold ' + Math.floor(fs * 470 / mw) + 'px Fredoka, system-ui, sans-serif'; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#16335e'; c.strokeText(txt, 256, cv.height / 2 + 3); c.fillStyle = '#fff'; c.fillText(txt, 256, cv.height / 2 + 3);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: BI.labelTexture(cv), transparent: true, depthWrite: false })); sp.scale.set(w, h, 1); return sp;
  }
  const PARENT = [[{ shirt: 0xff6fae, pants: 0x7a5ce0, hair: 0x6b4423, style: 'ponytail', dress: true, name: 'Mama Anna' }, { shirt: 0x4da3ff, pants: 0x3d4a7a, hair: 0x222222, name: 'Papa Tom', hat: 'none' }], [{ shirt: 0xffd23f, pants: 0x3d4a7a, hair: 0xd9a441, style: 'long', dress: true, name: 'Mama Lena', skin: 0xf3c9a0 }, { shirt: 0x4cd07d, pants: 0x5a3d2b, hair: 0x6b4423, name: 'Papa Jonas', skin: 0xf3c9a0 }], [{ shirt: 0xb36bff, pants: 0x3d4a7a, hair: 0x222222, style: 'bun', dress: true, name: 'Mama Amara', skin: 0x8d5a3b }, { shirt: 0xff8a1f, pants: 0x2d6a4f, hair: 0x222222, name: 'Papa Kofi', skin: 0x8d5a3b }], [{ shirt: 0x2fae5a, pants: 0x7a3d6a, hair: 0xa14a2b, style: 'curly', dress: true, name: 'Mama Sophie' }, { shirt: 0xe8453c, pants: 0x3d4a7a, hair: 0x6b4423, name: 'Papa Max' }]];
  function initFlat(f) {
  f.mom = BI.makeChar(Object.assign({ scale: .92, skin: f.i === 2 ? 0x8d5a3b : f.i === 1 ? 0xf3c9a0 : 0xffd2a8 }, PARENT[f.i][0])); f.dad = BI.makeChar(Object.assign({ scale: 1 }, PARENT[f.i][1]));
  f.mom.group.position.set(f.mama.x, 0, f.mama.z); f.dad.group.position.set(f.papa.x, 0, f.papa.z); f.mom.group.rotation.y = 2.2; f.dad.group.rotation.y = -2.4; scene.add(f.mom.group, f.dad.group);
  f.sign = textSprite('Frei', 4.6, 1.0, 66); f.sign.position.set(f.cx, 4.5, f.zF + .8); f.signTxt = 'Frei'; scene.add(f.sign); f.visP = true;
  }
  function dropFlat(f) { if (!f) return; scene.remove(f.mom.group, f.dad.group); if (f.sign) { scene.remove(f.sign); freeObj(f.sign); } }
  for (const f of flats) initFlat(f);
  const selfId = () => net.id || 'me';
  function slotOf(id) { const ids = [selfId()].concat([...remote.keys()]).sort(); return Math.max(0, ids.indexOf(id)) % flats.length; }
  const mySlot = () => slotOf(selfId());
  let homeFlat = null; /* umgezogene Wohnung (Baumenü), sonst die Wohnung im Haus Sonnenschein */
  const myFlat = () => homeFlat || flats[mySlot()];
  function updateFlats() {
    placePoster(); room.place(myFlat());
    const names = flats.map(() => ''); const ids = [selfId()].concat([...remote.keys()]).sort();
    ids.forEach((id, k) => { names[k % flats.length] = id === selfId() ? (homeFlat ? '' : myName()) : remote.get(id).name; });
    if (homeFlat) { const txt = '🏠 ' + myName(); if (txt !== homeFlat.signTxt) { homeFlat.signTxt = txt; const old = homeFlat.sign; homeFlat.sign = textSprite(txt, 4.6, 1.0, 62); homeFlat.sign.position.copy(old.position); freeObj(old); scene.add(homeFlat.sign); } }
    flats.forEach((f, i) => { const txt = names[i] ? '🏠 ' + names[i] : 'Frei'; if (txt !== f.signTxt) { f.signTxt = txt; const old = f.sign; f.sign = textSprite(txt, 4.6, 1.0, 62); f.sign.position.copy(old.position); freeObj(old); scene.add(f.sign); } });
  }
  let homeStatue = null;
  function refreshHomeStatue() {
    const f = myFlat(); if (!f) return;
    if (homeStatue) { scene.remove(homeStatue.group); homeStatue.dispose(); homeStatue = null; }
    const candidates = [];
    /* W.free prüft Gebäude, aber keine Gleise oder Straßen. Suche deshalb rund ums Haus
       einen freien Bauplatz – niemals auf Bahntrasse, Straße oder Wasser. */
    for (const radius of [5, 8, 11, 14, 18, 24, 32]) for (let i = 0; i < 24; i++) {
      const a = i * Math.PI * 2 / 24;
      candidates.push([f.cx + Math.cos(a) * radius, f.zF + 5 + Math.sin(a) * radius]);
    }
    const at = candidates.find(q => W.canBuild(q[0], q[1], 1.6) && W.free(q[0], q[1], 1.2));
    if (!at) { console.warn('Kein sicherer Platz für das Haus-Denkmal gefunden.'); return; }
    homeStatue = BI.makeChar(charOpts({ hero: save.hero, shirt: save.shirt, hat: save.hat, eq: save.equip, cu: save.cu }, heroName()));
    homeStatue.group.name = 'homeStatue'; homeStatue.group.userData.homeStatueHero = save.hero; homeStatue.group.scale.multiplyScalar(1.08);
    const y = W.groundY(at[0], at[1]); homeStatue.group.position.set(at[0], y + .394, at[1]); homeStatue.group.rotation.y = Math.PI;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(.82, 1.0, .5, 16), new THREE.MeshStandardMaterial({ color: 0xd3a83f, roughness: .72, metalness: .18 }));
    plinth.position.set(0, -.25, 0); homeStatue.group.add(plinth);
    const plaque = textSprite('⭐ ' + heroName(), 2.6, .58, 54); plaque.position.set(0, 3.05, 0); homeStatue.group.add(plaque);
    scene.add(homeStatue.group);
  }
  charChangedHook = refreshHomeStatue;
  const PLINES = { mama: ['Hast du schon Hunger, mein Schatz?', 'Du bist mein Sonnenschein! ☀️', 'Räum bitte dein Zimmer auf, ja?', 'Gute Nacht, schlaf schön!', 'Spiel schön mit deinen Freunden!'], papa: ['Na, Abenteurer? Wo warst du heute?', 'Sollen wir später Ball spielen?', 'Pass beim Fahren gut auf!', 'Ich bin stolz auf dich!', 'Willst du mein Pferd… äh, Huckepack? 😄'] };
  let kissCd = 0;
  function flatNear() {
    if (P.veh || P.y > 1 || sl.t >= 0) return null; const x = P.x, z = P.z, hf = homeFlat && x > homeFlat.x0 && x < homeFlat.x1 && z > homeFlat.zB && z < homeFlat.zF ? homeFlat : null; if (!hf && !(x > FB.x0 && x < FB.x1 && z > FB.zB && z < FB.zF)) return null;
    const f = hf || flats[clamp(((x - FB.x0) / 12) | 0, 0, flats.length - 1)], d = p => Math.hypot(x - p.x, z - p.z);
    if (d(f.chest) < 1.9) return { k: 'room', f }; if (d(f.bed) < 2.7) return { k: 'bed', f }; if (d(f.ward) < 2.9) return { k: 'ward', f }; if (d(f.mama) < 2.6) return { k: 'mama', f }; if (d(f.papa) < 2.6) return { k: 'papa', f }; return null;
  }
  function flatAct(n) {
    if (n.k === 'room') { if (n.f === myFlat()) room.show(); else giveHeart(n.f); } else if (n.k === 'bed') startSleep(n.f); else if (n.k === 'ward') openWard();
    else { const l = PLINES[n.k]; say(PARENT[n.f.i][n.k === 'mama' ? 0 : 1].name + ': „' + l[(Math.random() * l.length) | 0] + '“', 3200); (n.k === 'mama' ? n.f.mom : n.f.dad).group.rotation.y = Math.atan2(P.x - (n.k === 'mama' ? n.f.mama.x : n.f.papa.x), P.z - (n.k === 'mama' ? n.f.mama.z : n.f.papa.z)); if (kissCd <= 0 && n.f === myFlat()) { kissCd = 45; addStars(1); A.star(); fx.burst(P.x, 2.2, P.z, 10, [BI.C.pink, BI.C.red], 3, 1.2, 28, -1); say('❤️ ' + PARENT[n.f.i][n.k === 'mama' ? 0 : 1].name + ' drückt dich fest! +1 ⭐', 2400); } }
  }
  function startSleep(f) { sl.t = 0; sl.f = f; sl.said = false; setStick(0, 0); fun.setDance(false); fadeEl.classList.add('on'); A.stopAll(); }
  function updateSleep(dt) {
    if (sl.t < 0) return; sl.t += dt; const f = sl.f, g = char.group;
    if (sl.t > 1.1 && sl.t < 3.6) { P.x = f.bed.x; P.z = f.bed.z - .2; P.y = .78; P.h = Math.PI; g.position.set(P.x, P.y, P.z); g.rotation.set(-Math.PI / 2, 0, 0); char.pose(0, 0, false); if (!sl.said) { sl.said = true; nightT = 0; say('💤 Gute Nacht … Zzz', 1800); } if (Math.random() < dt * 3) fx.emit(P.x, 1.7, P.z - .2, .2, .7, 0, 2, 26, .6, .7, 1, 4, .8); }
    if (sl.t >= 3.6 && sl.t < 3.7) { fadeEl.classList.remove('on'); sl.t = 3.7; P.x = f.bed.x + 2.3; P.z = f.bed.z + 1.2; P.y = 0; g.rotation.set(0, 0, 0); g.position.set(P.x, 0, P.z); say('Guten Morgen, ' + heroName() + '! ☀️', 2600); A.fanfare(); kids.earn('sleep'); }
    if (sl.t > 4.6) sl.t = -1;
  }
  function openWard() { wardOpen = true; setStick(0, 0); wardPanel.hidden = false; renderWard(); wardTabs.showTab(6); BI.Thumb.load($('wardPick')); say('Such dir etwas Schönes aus! 👕', 1800); }
  function closeWard() { wardOpen = false; wardPanel.hidden = true; updateButtons(true); }
  function renderWard() {
    refreshPickers(); const box = $('wardItems'); box.innerHTML = ''; const mine = SHOP.filter(q => save.owned.includes(q.id) && q.slot !== 'kite' && q.slot !== 'rcheli' && q.slot !== 'skate' && q.slot !== 'rollator' && q.slot !== 'deco');
    { const pb = document.createElement('button'); pb.className = 'pill' + (save.papOff ? '' : ' sel'); pb.textContent = '🎈 Pappnase'; pb.onclick = () => { togglePap(); renderWard(); }; box.appendChild(pb);
      if (!save.papOff) { const hb = document.createElement('button'); hb.className = 'pill'; hb.textContent = papHomeOn() ? '🎈 Mitnehmen' : '🏠 Zu Hause lassen'; hb.onclick = () => { setPapHome(!papHomeOn()); renderWard(); }; box.appendChild(hb); } }
    if (!mine.length) { const h = document.createElement('div'); h.textContent = 'Im Spielzeugladen kannst du neue Sachen kaufen 🧸'; box.appendChild(h); return; }
    for (const it of mine) { const b = document.createElement('button'); b.className = 'pill' + (isEq(it) ? ' sel' : ''); b.textContent = it.icon + ' ' + it.name; b.onclick = () => { setEq(it, !isEq(it)); A.pop(); renderWard(); }; box.appendChild(b); }
  }
  $('wardClose').addEventListener('click', closeWard);
  function goHome() {
    if (P.veh || sl.t >= 0) return; const f = myFlat(); fx.burst(P.x, 1.2, P.z, 16, [BI.C.white, BI.C.gold], 4, 1, 28, 4); P.x = f.door.x; P.z = f.door.z + 1.2; P.y = 0; P.h = Math.PI; cam.yaw = 0; A.fanfare(); fx.burst(P.x, 1.2, P.z, 16, [BI.C.white, BI.C.pink], 4, 1, 28, 4); say('🏠 Zuhause! Mama und Papa warten drinnen.', 2800);
  }
  function updateFlatsLife(dt) {
    kissCd -= dt; const q = Math.hypot(P.x - (FB.x0 + FB.x1) / 2, P.z - (FB.zB + FB.zF) / 2) < 70;
    for (const f of flats) { if (f.visP !== q) { f.visP = q; f.mom.group.visible = f.dad.group.visible = f.sign.visible = q; } if (q) { const nm = Math.hypot(P.x - f.mama.x, P.z - f.mama.z) < 5; f.mom.pose(t * 1.3 + f.i, 0, nm); f.dad.pose(t * 1.1 + f.i * 2, 0, Math.hypot(P.x - f.papa.x, P.z - f.papa.z) < 5); } }
    const inB = !P.veh && P.x > FB.x0 && P.x < FB.x1 && P.z > FB.zB - .5 && P.z < FB.zF + .2; if (W.flatRoof.visible === inB) W.flatRoof.visible = !inB;
    if (homeFlat) { const f = homeFlat, q2 = Math.hypot(P.x - f.cx, P.z - f.zB) < 70; if (f.visP !== q2) { f.visP = q2; f.mom.group.visible = f.dad.group.visible = f.sign.visible = q2; } if (q2) { f.mom.pose(t * 1.3 + f.i, 0, Math.hypot(P.x - f.mama.x, P.z - f.mama.z) < 5); f.dad.pose(t * 1.1 + f.i * 2, 0, Math.hypot(P.x - f.papa.x, P.z - f.papa.z) < 5); }
      const insH = !P.veh && P.x > f.x0 && P.x < f.x1 && P.z > f.zB - .5 && P.z < f.zF + .2; if (home.roof() && home.roof().visible === insH) home.roof().visible = !insH; }
  }

  /* ---------- Umziehen (Baumenü): die eigene Wohnung an einen beliebigen Ort stellen; Limousine, Rutschauto und Hubschrauber ziehen mit ---------- */
  const home = BI.createHome({ scene, W, fx, say, save, persist, A, slot: () => mySlot(), vehs: () => homeVeh, riding: () => !!P.veh, initFlat, dropFlat, setHome: f => { homeFlat = f; if (charChangedHook) charChangedHook(); } });
  G.homeValid = (x, z) => home.valid(x, z);
  G.moveHome = (mode, x, z) => { const ok = home.move(mode, x, z); if (ok) { exitBuild(); goHome(); } return ok; };
  home.load(); refreshHomeStatue();
  /* ---------- Garten, Bauernhof, Freibad ---------- */
  const garden = BI.createGarden({ scene, W, A, fx, P, save, persist, say, addStars: n => addStars(n), mySlot: () => mySlot(), earn: id => kids.earn(id), setStick, updateButtons: f => updateButtons(f) });
  const farm = BI.createFarm({ scene, W, A, fx, P, save, persist, say, addStars: n => addStars(n), animals, inv: () => garden.inv(), cropIcon: k => garden.CROPS[k] && garden.CROPS[k].icon, showEmoji: (e, a) => showEmoji(e, a), earn: id => kids.earn(id), setStick, updateButtons: f => updateButtons(f) });
  let weather = null;
  function applySeason() { if (weather) weather.applySeason(); }
  const pool = BI.createPool({ scene, W, A, fx, P, save, persist, say, addStars: n => addStars(n), earn: id => kids.earn(id), char: () => char, openWard: () => openWard() });
  const play = BI.createPlay({ scene, W, A, fx, P, say, addStars: n => addStars(n), earn: id => { kids.earn(id); meta.note(id); }, char: () => char, items: () => build.items });
  const obby = BI.createObby({ scene, W, A, fx, P, save, say, persist, addStars: n => addStars(n), earn: id => { kids.earn(id); meta.note(id); }, char: () => char, cam });
  const express = BI.createExpress({ P, A, fx, say, char: () => char, showEmoji: (e, a) => showEmoji(e, a), bubble: (n, t, ms) => showBubble(n, t, ms), send: d => { if (net.connected()) net.send(d); }, setStick, earn: id => { kids.earn(id); meta.note(id); } });
  const parcours = BI.createParcours({ P, A, fx, save, say, persist, char: () => char, addStars: n => addStars(n), earn: id => { kids.earn(id); meta.note(id); }, items: () => build.items, active: () => !!(build.active || obby.run || play.busy() || state !== 'play') });
  const meta = BI.createMeta({ scene, P, A, fx, save, say, persist, addStars: n => addStars(n), earn: id => kids.earn(id), setStick });
  const pack = BI.createPack({ A, fx, P, save, say, persist, addStars: n => addStars(n), earn: id => kids.earn(id), setStick, inv: () => garden.inv(), shop: () => SHOP, isEq, setEq, spawnRC: (a, b) => spawnRC(a, b), meta, gadgets: { get LIST() { return gadgets.LIST; } }, friends: () => [...remote.values()].map(a => ({ id: a.id, name: a.name || 'Freund', icon: a.icon || '🐶' })), send: d => { if (net.connected()) net.send(d); }, selfId: () => selfId() });
  const acc = BI.createAcc({ scene, P, save, fx, stars, night: () => night });
  const gadgets = BI.createGadgets({ P, A, fx, save, say, persist, setStick, earn: id => kids.earn(id), char: () => char, blocked: () => !!(park.busy() || obby.run || parcours.run || play.busy() || build.active) });
  const kitchen = BI.createKitchen({ W, A, fx, P, say, persist, addStars: n => addStars(n), inv: () => garden.inv(), cropIcon: k => garden.CROPS[k] && garden.CROPS[k].icon, setStick, updateButtons: f => updateButtons(f), earn: id => kids.earn(id) });
  const room = BI.createRoom({ scene, A, fx, P, save, persist, say, setStick, changed: () => shareRoomSoon(), updateButtons: f => updateButtons(f), earn: id => kids.earn(id) });
  let istory = null; let smode = null; /* Story-Modus (weiter unten) */
  let einstieg = null; /* Einstieg für Kinder, Wochen-Ereignis (js/einstieg.js) */
  const story = BI.createStory({ bridge: () => istory && istory.bridge(), talk: (n, i, l) => { if (dlg) dlg.show({ name: n, icon: i, lines: l }); else say(n + ': „' + l.join(' ') + '“', 6000); }, islandGoal: () => { const g = istory ? istory.goal() : null; return g && istory.cur ? Object.assign({ key: istory.cur.d.key }, g) : g; }, mainGoal: (b, t) => istory && istory.mainGoal ? istory.mainGoal(b, t) : null, lights: () => istory && istory.lights ? istory.lights() : null, worldLog: () => smode ? smode.worldLog() : null, A, fx, P, save, say, addStars: n => addStars(n), persist, earn: id => kids.earn(id), setStick, updateButtons: f => updateButtons(f), guideTo: id => { const d = DEST.find(x => x.id === id); if (d) setGuide(d); },
    destLocked: id => { const d = DEST.find(x => x.id === id), q = d && d.at(); return !!(q && smode && smode.lockedAt(q.x, q.z)); },
    farmGoal: () => farm.questText(),
    log: () => ({ extras: [istory.log(), innen.log(), gebiete.log(), themen.log(), bade.log(), mplus.log(), schwamm.log(), raetsel.log(), schluessel.log(), sammeln.log(), museum.log(), basteln.log(), wuensche.log(), dampf.log(), drachen.log(), prisma.log(), bauland.log(), fussball.log(), huepf.log(), taschi.log(), wunsch.log(), maerchen.log(), schatz.log(), atlantis.log(), zotik.log(), radio.log(), wald.log()].filter(Boolean), farm: farm.log(), einsatz: einsatz.log(), tycoon: tycoon.log(), mission: mission ? { icon: (MTITLE[mission.kind] || ['📦'])[0], title: (MTITLE[mission.kind] || [0, 'Auftrag'])[1], i: Math.min(mission.i + 1, mission.steps.length), n: mission.steps.length } : offer ? { icon: (MTITLE[offer.kind] || ['📦'])[0], title: (MTITLE[offer.kind] || [0, 'Auftrag'])[1] + ' (angeboten)', i: 0, n: 0 } : null,
      daily: { today: !!(save.daily && save.daily.d === (d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate())(new Date())), streak: (save.daily && save.daily.s) || 0 }, week: einstieg ? einstieg.weekLine(!!(window.BunteInselI18n && BunteInselI18n.language === 'en')) : '' }) });
  /* Weg der Hauptgeschichte für den Story-Modus: Inselreise geschafft + Inselgeschichte der Welt davor geschafft = Welt offen */
  function storyPath(key) {
    const o = BI.STORY_ISLES.map(q => q.key), i = o.indexOf(key); if (i < 0) return { ok: false, text: '' };
    if (!story.finished()) return { ok: false, text: 'Schaffe zuerst die Inselreise (📋 Kapitel 1–' + BI.STORY.length + ')' };
    for (let j = i - 1; j >= 0; j--) { const d = BI.INSELSTORY.find(q => q.key === o[j]); if (d && BI[d.key]) return istory && istory.isDone(d.key) ? { ok: true, text: '' } : { ok: false, text: 'Hilf zuerst ' + d.icon + ' ' + BI.STORY_ISLES[j].name + ': „' + d.title + '“' }; }
    return { ok: true, text: '' };
  }
  smode = BI.createStoryMode({ path: storyPath, stickerIds: () => kids.all().filter(q => Array.isArray(q) && typeof q[0] === 'string').map(q => q[0]), scene, W, A, fx, P, save, say, persist, goHome, info: id => kids.info(id), speak: t => A.speak && A.speak(t), refresh: () => syncMode() }); smode.apply();
  function syncMode() { const on = smode.on(); for (const [id, v] of [['bModeFree', !on], ['bModeStory', on]]) { const b = $(id); if (b) { b.style.outline = v ? '4px solid #4cd07d' : ''; b.style.fontWeight = v ? '900' : ''; } } { const ss = $('storySub'); if (ss) { const n = (save.storyMode && save.storyMode.unl) ? Object.keys(save.storyMode.unl).length : 0; ss.textContent = save.storyMode && save.storyMode.started ? 'Weiter · ' + n + ' Welten offen' : 'Start zuhause · Welten freispielen'; } } const t = $('bMode'); if (t) t.innerHTML = on ? '🌍 <span>Zur freien Welt</span>' : '📖 <span>Story-Modus</span>'; }
  for (const [id, m] of [['bModeFree', 'free'], ['bModeStory', 'story']]) $(id).addEventListener('click', () => smode.setMode(m)); $('bMode').addEventListener('click', () => { smode.toggle(); closeHudMenus && closeHudMenus(); }); syncMode();
  kids.onEarn = id => { story.onEarn(id); const pt = BI.PETS.find(q => q.unlock === id); if (pt) setTimeout(() => say('🐾 Neuer Begleiter: ' + pt.icon + ' ' + pt.name + '! Wähle ihn unter „Mein Held → 🐾 Haustier“ – er kann auch zu Hause bleiben.', 6500), 2600); }; { const mn = meta.note; meta.note = (k, n) => { mn(k, n); story.note(k); }; }
  const cinema = BI.createCinema({ scene, P, say, A, setStick, updateButtons: f => updateButtons(f), earn: id => kids.earn(id) });
  const camp = BI.createCamp({ scene, W, A, fx, P, say, addStars: n => addStars(n), setStick, updateButtons: f => updateButtons(f), earn: id => kids.earn(id) });
  /* Ausrüstung (Waffen, Schilde, Tränke) und Wald-Insel (RPG-Kampf) */
  const gear = BI.createGear({ save, persist, say, A, fx, P, addStars: n => addStars(n), earn: id => kids.earn(id), inv: () => garden.inv(), setStick, updateButtons: f => updateButtons(f), char: () => char, fightZone: () => combat.active() });
  const combat = BI.createCombat({ scene, camera, W, A, fx, P, save, persist, say, addStars: n => addStars(n), setStick, updateButtons: f => updateButtons(f), earn: id => kids.earn(id), note: k => meta.note(k), sword: () => raetsel.swordMul() * cheats.swordMul(), god: () => cheats.god(), char: () => char, state: () => state, inv: () => garden.inv(), gear, get wald() { return wald; } });
  const wald = BI.createWald({ scene, W, A, fx, P, say, save, persist, earn: id => kids.earn(id), gear, heal: () => combat.heal(), level: () => combat.level(), locked: (x, z) => smode && smode.lockedAt(x, z), reqText: I => smode.reqText(I) });
  const beauty = BI.createBeauty({ scene, camera, W, save, renderer });
  const town = BI.createTown({ scene, W, A, P, fx, save, persist, say, addStars: n => addStars(n), inv: () => garden.inv(), setStick, updateButtons: f => updateButtons(f), earn: id => kids.earn(id), openMusic: () => kids.show('music'), modeItems: () => SHOP.filter(i => i.tab === 4), kitAct: (i, k) => innen.kit(i, k), sleep: (q, it) => startSleep({ bed: { x: it.x, z: it.z } }) });
  let tycoon = null; const takeStar = n => { save.stars -= n; $('starN').textContent = save.stars; persist(); }, earnSt = id => { kids.earn(id); meta.note(id); };
  const park = BI.createPark({ scene, W, A, fx, P, say, save, inv: () => garden.inv(), addStars: n => addStars(n), takeStar, earn: earnSt, char: () => char, onRide: k => { if (tycoon) tycoon.onRide(k); } }); park.people(town.folk);
  tycoon = BI.createTycoon({ scene, W, A, fx, P, say, save, persist, park, playing: () => state === 'play', addStars: n => addStars(n), takeStar, inv: () => garden.inv(), earn: earnSt, setStick, updateButtons: f => updateButtons(f) });
  const rainbow = BI.createRainbow({ flag: f => { (save.flags || (save.flags = {}))[f] = 1; }, dance: () => fun.setDance(true), carry: () => { char.group.position.x = P.x; char.group.position.z = P.z; }, scene, W, A, fx, P, say, addStars: n => addStars(n), earn: id => { kids.earn(id); meta.note(id); } }); rainbow.people(town.folk);
  const pups = BI.createPups({ scene, W, A, fx, P, say, talk: n => talkNpc(n), addStars: n => addStars(n), look: () => charOpts({ hero: save.hero, shirt: save.shirt, hat: save.hat, eq: save.equip, cu: save.cu }, ''), earn: id => { kids.earn(id); meta.note(id); } }); pups.people(town.folk);
  const arcade = BI.createArcade({ scene, W, P, start: k => startGame(k, true), info: k => gdef(k) });
  const dampf = BI.createDampf({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), takeMascot: id => takeMascot(id) }); dampf.people(town.folk);
  const drachen = BI.createDrachen({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), start: k => startGame(k, true), takeMascot: id => takeMascot(id) }); drachen.people(town.folk);
  const prisma = BI.createPrisma({ P, save, persist, say, addStars: n => addStars(n), earn: id => kids.earn(id), fx, scene, W, A, startGame: k => startGame(k, true), punch: () => { fun.setDance(false); P.punchT = .4; P.punchHit = true; } });
  const bauland = BI.createBauland({ scene, W, A, P, say, save, persist, build: () => toggleBuild() }); bauland.people(town.folk);
  dlg = BI.createDialog({ speak: t => A.speak && A.speak(t), pos: () => P });
  const wunsch = BI.createWunsch({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), setStick, addVeh: (t_, x, z, h) => addVeh(t_, x, z, h), getNightT: () => nightT, setNightT: v => { nightT = v; } });
  const taschi = BI.createTaschi({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), fanfare: () => A.fanfare && A.fanfare(), setStick, showLines: (n, i, l) => dlg && dlg.show({ name: n, icon: i, lines: l }), indoors: () => !!(innen && innen.inside), beamHeil: () => { const d = DEST.find(x => x.id === 'ta_heil'); if (d) beamTo(d); } }); taschi.build();
  const freunde = BI.createFreunde({ save, persist, say, addStars: n => addStars(n), earn: id => kids.earn(id) });
  const portale = BI.createPortale({ scene, W, P, say, save, persist, setStick, playing: () => state === 'play', earn: id => kids.earn(id), fanfare: () => A.fanfare && A.fanfare() }); portale.build();
  const flair = BI.createFlair({ scene, W, P, fx, A, say, save, persist, addStars: n => addStars(n) }); flair.build();
  BI.buildDeko({ W, scene, eco: !!save.eco });
  const fussball = BI.createFussball({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), net: () => net, me: () => selfId(), earn: id => kids.earn(id), humansAt: (x, z, r) => 1 + [...remote.values()].filter(a => Math.hypot(a.x - x, a.z - z) < r).length }); fussball.people(town.folk); const huepf = BI.createHuepf({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), vehicles: () => vehicles, setStick }); huepf.people(town.folk);
  const maerchen = BI.createMaerchen({ scene, renderer, W, A, fx, P, say, save, persist, addStars: n => addStars(n), mini: () => mini }); maerchen.people(town.folk);
  const schatz = BI.createSchatz({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), guide: id => { const d = DEST.find(x => x.id === id); if (d) setGuide(d); } }); schatz.people(town.folk);
  function callMobil() { const v = vehicles.find(q => q.type === 'keymobil' && !q.driver), hx = P.x + Math.sin(P.h) * 3.5, hz = P.z + Math.cos(P.h) * 3.5; if (v) { const q = W.resolve(hx, hz, .6, {}); v.setPose(q.x, q.z, P.h + Math.PI / 2); v.v = 0; v.y = 0; v.vy = 0; } else addVeh('keymobil', hx, hz, P.h + Math.PI / 2); }
  const raetsel = BI.createRaetsel({ handBusy: () => gear.handBusy(), petKapsel: () => (save.pet || '').startsWith('kapsel_'), petPos: () => ({ x: pup.x, z: pup.z }), unlockPet: id => { const mm = save.mascots || (save.mascots = []); if (!mm.includes(id)) { mm.push(id); persist(); const d = BI.PETS.find(q => q.id === id); if (d) setTimeout(() => say('🐾 ' + d.icon + ' ' + d.name + ' ist jetzt auch ein Begleiter! Wähle ihn unter „Mein Held → 🐾 Haustier“ – zu Hause oder überall dabei.', 6500), 1800); } }, refreshPet: () => { if ((save.pet || '').startsWith('kapsel_')) setPet(save.pet); }, scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), char: () => char, setStick, updateButtons: f => updateButtons(f), inv: () => garden.inv(), foods: () => pack.FOOD, start: k => startGame(k, true), combat: () => combat }); raetsel.people(town.folk);
  const innen = BI.createInnen({ camera, mood: R => setRoomMood(R), taschiHeal: () => taschi.healVisit(), taschiTeam: () => taschi.openTeam(), taschiShop: () => taschi.openShop(), scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), setStick, updateButtons: f => updateButtons(f), inv: () => garden.inv(), start: k => startGame(k, true), cam }); innen.people(town.folk); raetsel.setInnen && raetsel.setInnen(innen);
  const schwamm = BI.createSchwamm({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), char: () => char, setStick, updateButtons: f => updateButtons(f), inv: () => garden.inv(), start: k => startGame(k, true) }); schwamm.people(town.folk);
  const mplus = BI.createMaerchenPlus({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), char: () => char });
  const bade = BI.createBade({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), char: () => char });
  const themen = BI.createThemen({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), char: () => char, cam }); /* 🎪 Minigolf, Dino-Ausgrabung, Zuckerland, Sternwarte */
  const schluessel = BI.createSchluessel({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), note: k => meta.note(k), char: () => char, setStick, updateButtons: f => updateButtons(f), callMobil }); schluessel.people(town.folk);
  const sammeln = BI.createSammeln({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), note: k => meta.note(k), night: () => night, setStick, updateButtons: f => updateButtons(f), zoo: () => farm.openBook(), room: () => room.build(), share: () => shareRoomSoon(), rainbow: () => weather && weather.rainbow() });
  const gebiete = BI.createGebiete({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), earn: id => { kids.earn(id); meta.note(id); }, char: () => char, cam }); gebiete.people(town.folk); /* neue Gebiete hinter jeder Welt (js/gebiete.js) */
  const bachtal = BI.createBachtal({ scene, W, P, fx, textSprite }); /* Wasserfall-Hügel mit Bach zum See (js/bachtal.js) */
  const museum = BI.createMuseum({ scene, W, P, A, fx, say, save, persist, addStars: n => addStars(n), earn: id => kids.earn(id), textSprite, talk: (n, i, l) => { if (dlg) dlg.show({ name: n, icon: i, lines: l }); else say(n + ': „' + l.join(' ') + '“', 6000); } }); /* Inselmuseum (js/museum.js) */
  const basteln = BI.createBasteln({ scene, W, P, A, fx, say, save, persist, museum, addStars: n => addStars(n), earn: id => kids.earn(id), textSprite, setStick, updateButtons: f => updateButtons(f), hidden: () => atlIn || !!(innen && innen.inside) }); /* Basteln & Deko (js/basteln.js) */
  const wuensche = BI.createWuensche({ save, persist, say, A, fx, folk: () => town.folk, addStars: n => addStars(n), earn: id => kids.earn(id), friend: n => freunde.wish(n) }); /* Bewohner-Wünsche (js/wuensche.js) */
  const pad = BI.createGamepad({ inp, cam, P, say, state: () => state, busy: () => uiBusy(), mini: () => mini.active, miniGame: () => mini.cur(), setStick, build: () => build.active, buildAim: (x, y) => tapGround(x, y), autoRadio: () => autoRadio });
  const feel = BI.createFeel({ P, A, fx, cam, camera, char: () => char, water: (x, z) => pool.inWater(x, z), inside: () => !!(innen && innen.inside), busy: () => !!ride || !!(innen && innen.busy()), dest: () => DEST, state: () => state, night: () => night, wet: () => !!weather && weather.rainy > .3, coast: (x, z) => { let c = Math.abs(Math.hypot(x, z) - (BI.WORLD ? BI.WORLD.R : 190)); for (const I of W.isles || []) c = Math.min(c, Math.abs(Math.hypot(x - I.x, z - I.z) - I.R)); return c; }, quiet: () => !!(dlg && dlg.open) || $('toast').classList.contains('show') || shopOpen || wardOpen }); /* Spielgefühl (js/feel.js) */
  const konsole = BI.createKonsole({ save, pad: () => pad, resume: () => pause(false), pause: () => pause(true), setGfx: k => { save.gfx = k; persist(); setQuality(baseQuality()); } });
  istory = BI.createInselStory({ inside: k => k === 'ATLANTIS' && !!atlantis.inside, folk: () => town.folk, logs: () => ({ dampf: () => dampf.log(), drachen: () => drachen.log(), fussball: () => fussball.log(), zotik: () => zotik.log(), radio: () => radio.log(), atlantis: () => atlantis.log(), taschi: () => taschi.log(), wunsch: () => wunsch.log(), einsatz: () => { const E = save.einsatz || { done: [], cur: null }; return { state: E }; } }), save, say, persist, P, fx, addStars: n => addStars(n), earn: id => kids.earn(id), speak: t => A.speak && A.speak(t), fanfare: () => A.fanfare && A.fanfare(), lockedAt: (x, z) => smode.lockedAt(x, z), talk: (n, i, l) => { if (dlg) dlg.show({ name: n, icon: i, lines: l }); else say(n + ': „' + l.join(' ') + '“', 6000); }, guide: key => guideIsle(key), hero: () => heroName() });
  einstieg = BI.createEinstieg({ scene, save, persist, say, P, story, folk: () => town.folk, dlg: () => dlg, weather: () => weather, earn: id => kids.earn(id), addStars: n => addStars(n), speak: t => A.speak && A.speak(t) });
  const kb = BI.createKeys({ say, pad }); $('bKeys').addEventListener('click', () => kb.open());
  /* Geheimcodes, Handbuch/Lösungsbuch, Fehler melden */
  const cheats = BI.createCheats({ save, say, persist, P, fx, A, setStick, taschiAll: () => taschi.cheatAll(), huepfAll: () => huepf.cheatAll(), wunschAll: () => { wunsch.cheatAll(); gear.unlockAll(); wald.cheatAll(); themen.cheatAll(); gebiete.cheatAll(); }, addStars: n => addStars(n), char: () => char, goHome, daily: () => kids.daily(), stickerIds: () => kids.all().map(q => q[0]), shopIds: () => SHOP.map(q => q.id), unlockPets: () => { const mm = save.mascots || (save.mascots = []); for (const q of BI.PETS) if (q.mascot && !mm.includes(q.id)) mm.push(q.id); }, finishStory: () => story.finish(), applyStory: () => smode.apply(), refreshStars: () => { $('starN').textContent = save.stars; } });
  const bugs = BI.createBugs({ save, say, P, setStick });
  const buch = BI.createBuch({ keys: kb, smode, info: id => kids.info(id), stickers: () => kids.all(), cheats, chapters: () => story.data(), setStick, updateButtons: f => updateButtons(f),
    destGroups: () => GTABS.map(([k, ic, nm]) => [ic + ' ' + nm, guideItems(k).map(d => d.icon + ' ' + d.name)]),
    worldLogs: () => [freunde, themen, bade, mplus, schwamm, raetsel, schluessel, wunsch, sammeln, dampf, drachen, bauland, fussball, huepf, taschi, maerchen, schatz, atlantis, zotik, radio, wald, innen, gebiete, istory].map(x => { try { return x.log(); } catch (e) { return null; } }).filter(Boolean) });
  const hudClose = () => { try { closeHudMenus(); } catch (e) { } };
  for (const [id, f] of [['bBuch', () => buch.show('handbuch')], ['bLoes', () => buch.show('loesung')], ['bCode', () => cheats.openPanel()], ['bBug', () => bugs.show()]]) for (const sfx of ['', 'P', 'M']) { const b = $(id + sfx); if (b) b.addEventListener('click', () => { hudClose(); f(); }); }
  const tv = BI.createTv({ scene, camera, renderer, W, P, inp, cam, A, fx, say, state: () => state, uiBusy, setStick, stars: () => save.stars, heroName, startGame: () => beginGame(save.mode === 'story' ? 'story' : 'free'), groundAt: (x, z, y) => Math.max(W.groundY(x, z), W.floorAt ? W.floorAt(x, z, y) : 0),
    makeMate: (i, name) => { const c = BI.makeChar(charOpts({ hero: 'custom', shirt: (i * 3 + 2) % BI.SHIRTS.length, hat: 0, eq: {}, cu: { skin: i % BI.SKINS.length, hair: (i * 2 + 1) % BI.HAIRS.length, pants: i, shoe: i, eye: i, mouth: 1 } }, name)); scene.add(c.group); return c; }, dragHold: on => { if (on) drag.id = -99; else if (drag.id === -99) drag.id = null; } });
  function tvButton() { if (tv.isPhone()) tv.openController(); else tv.start().catch(() => { }); } /* Handy: Controller öffnet sich direkt; Computer/Fernseher: Code + QR */
  // Ein einziger Einstieg für TV/Handy: auf dem Smartphone direkt Controller,
  // am Fernseher/Desktop das Gastgeber-Panel öffnen. Fehler zeigt tv.js selbst an.
  $('bTv').addEventListener('click', tvButton);
  $('bMenuMore').addEventListener('click', () => { const b = $('menuMore'), on = b.hidden; b.hidden = !on; $('bMenuMore').setAttribute('aria-expanded', String(on)); }); /* Eltern-Bereich im Hauptmenü auf-/zuklappen */
  $('bCtl').addEventListener('click', () => tv.openController());
  if (tv.isTvDevice()) { $('bCtl').hidden = true; tv.start().catch(() => { }); } /* am Fernseher ergibt „Handy-Controller öffnen“ keinen Sinn */
  $('albumBook').addEventListener('click', () => { kids.close(); sammeln.show(); });
  const tafeln = BI.createTafeln({ scene, W, A, P, say });
  const atlantis = BI.createAtlantis({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), cam, fade: cb => { fadeEl.firstElementChild.textContent = '🔱'; fadeEl.classList.add('on'); setTimeout(() => { cb(); fadeEl.classList.remove('on'); fadeEl.firstElementChild.textContent = '💤'; }, 900); }, mood: on => setAtlMood(on) }); atlantis.people(town.folk);
  const radio = BI.createRadio({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n), cam, setStick, updateButtons: f => updateButtons(f) });
  const autoRadio = BI.createAutoRadio({ P, A, say, save, persist, radio, setStick, playing: () => state === 'play' }); /* Autoradio mit Senderrad (js/autoradio.js) */
  const wasch = BI.createWasch({ scene, W, P, A, fx, say, save, persist, addStars: n => addStars(n), textSprite, banner: (a, b) => autoRadio.banner(a, b) }); /* Farb-Waschanlage (js/waschanlage.js) */
  const life = BI.createLife({ scene, W, P, say });
  { const q = BI.GAESTE_TREFF, sg = textSprite('🎮 easygames-Treff', 5.6, 1.1, 60); sg.position.set(q.x, 3.6, q.z - 6); scene.add(sg); } /* Schild über dem Treffpunkt der Gäste */
  const zotik = BI.createZotik({ gear, scene, W, A, fx, P, say, save, persist, playing: () => state === 'play', addStars: n => addStars(n), cam, takeMascot: id => takeMascot(id), start: k => startGame(k, true), go: id => { const d = DEST.find(x => x.id === id); if (d) beamTo(d); } });
  const vox = BI.createVoxels({ scene, W, A, fx, P, say, save, persist, addStars: n => addStars(n) });
  const einsatz = BI.createEinsatz({ scene, W, A, fx, P, say, save, persist, cam, addStars: n => addStars(n), playing: () => state === 'play', lockedAt: (x, z) => smode ? smode.lockedAt(x, z) : null });
  { const a = BI.PARK.arena; [[a.x0 + 3, a.z0 + 3], [a.x1 - 4, a.z0 + 3], [a.x0 + 3, a.z1 - 3], [a.x1 - 5, a.z1 - 3]].forEach((q, k) => addVeh('bumper', q[0], q[1], k * 1.5, { color: BI.PAINT[k] })); }
  for (const q of W.interiors) if (q.sign && q.sign.text) { const sp = textSprite(q.sign.text, 3.4, .72, 54); sp.position.set(q.sign.x, q.sign.y + 1.3, q.sign.z); scene.add(sp); }
  { const g = W.spots.cityGate; if (g) { const sp = textSprite('🏙️ Willkommen in der Stadt!', 6.4, 1.1, 54); sp.position.set(g.x, g.y + 1.6, g.z + .4); scene.add(sp); } }
  { const C = W.city; for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, d = 8 + Math.random() * 36, x = C.x + Math.sin(a) * d, z = -266 + (Math.random() < .5 ? -3 : 4) + Math.cos(a) * 3; mkNpc(x, z, { kid: i % 5 === 0, roam: { x, z, r: 10 } }); } for (let f = 0; f < 3; f++) { const x = -30 + f * 30, lead = mkNpc(x, -262, { roam: { x, z: -262, r: 10 } }); lead.spd = lead.spd0 = 1.3; for (let k = 0; k < 2; k++) mkNpc(x + 1, -262, { kid: true, lead, fd: 1.6 + k * .9, fs: (k % 2 ? 1 : -1) * .8 }); } }
  weather = BI.createWeather({ scene, camera, W, A, P, save, say, stars, fx, garden });
  function nearStation() { if (P.veh) return -1; for (let i = 0; i < W.stations.length; i++) { const p = W.stations[i].plat; if (P.x > p[0] - 1.5 && P.x < p[2] + 1.5 && P.z > p[1] - 1.5 && P.z < p[3] + 1.5) return i; } return -1; }
  /* Am Bahnsteig: „Zug fahren“ – der Zug wird an diesen Bahnhof gezaubert und man steigt als Lokführer ein */
  function boardTrain(i) {
    if (P.veh) return; const st = W.stations[i], d = Math.hypot(trainVeh.x - st.x, trainVeh.z - st.z);
    if (d > 7 || train.v > 1.5) { fx.burst(trainVeh.x, 2, trainVeh.z, 20, [BI.C.white, BI.C.blue], 5, 1, 30, 2); train.s = st.s; train.v = 0; train.mode = 'wait'; train.timer = 40; train.stationIdx = i; train.update(0, null, fx); fx.burst(st.x, 2, st.z, 24, [BI.C.gold, BI.C.white, BI.C.pink], 5, 1.2, 30, 4); A.fanfare(); say('🚂 Der Zug fährt für dich vor! Alles einsteigen!', 3000); }
    enter(trainVeh);
  }
  function npcNear() { let best = null, bd = 2.3 * 2.3; if (P.veh) return null; const scan = group => { for (const n of group) { if (!n.c.group.visible || !n.p) continue; const dx = P.x - n.x, dz = P.z - n.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = n; } } }; scan(npcs); scan(town.folk); scan(life.talkers); return best; }
  /* Satz für das Gespräch: beim ersten Mal persönliche Begrüßung, danach bunt gemischt (eigene Sätze, Plausch, Tageszeit/Wetter/Sterne) – ohne Wiederholung hintereinander */
  const localizeNpc = s => window.BunteInselI18n && window.BunteInselI18n.t ? window.BunteInselI18n.t(s) : s;
  function npcLine(p, gid) {
    if (gid ? !(save.guests || []).includes(gid) : !(save.talked || []).includes(p.name)) { p.last = 0; const l0 = localizeNpc(p.lines[0]); return localizeNpc('Hallo') + ' ' + heroName() + '! ' + l0.charAt(0).toUpperCase() + l0.slice(1); } /* nach „!“ groß weiter */
    const r = Math.random(); if (r < .2) return localizeNpc(BI.TALK.ctx({ night: night > .5, kind: weather && weather.kind, stars: save.stars }));
    if (r < .4) { const c = BI.TALK.chat; return localizeNpc(c[(Math.random() * c.length) | 0]); }
    let k = 0; if (p.lines.length > 1) do { k = (Math.random() * p.lines.length) | 0; } while (k === p.last); p.last = k; return localizeNpc(p.lines[k]);
  }
  function talkNpc(n) {
    meta.note('talk');
    const p = n.p, line = npcLine(p, n.guest); n.wait = 5; n.h = Math.atan2(P.x - n.x, P.z - n.z); n.c.group.rotation.y = n.h; n.hop = .4;
    { const h = !n.guest && Math.random() < .4 && Math.hypot(n.x, n.z) < 175 && story.hintLine ? story.hintLine() : null, fr = n.guest ? null : freunde.talk(p.name), wl = n.guest ? null : wuensche.talk(p.name, n);
      dlg.show({ name: p.name, badge: n.guest ? '' : freunde.heartText(p.name), icon: n.kid ? '🧒' : '🙂', look: n.c && n.c.group.userData.opts, lines: wl ? [fr, wl].filter(Boolean) : [fr, line, h].filter(Boolean) });
      /* gleich danach: Geschenk-Knopf für ein paar Sekunden (einmal am Tag je Bewohner) */
      if (!n.guest && freunde.canGift(p.name)) { n.giftOk = 1; clearTimeout(n.giftT); n.giftT = setTimeout(() => { n.giftOk = 0; }, 9000); } }
    { const iv = garden.inv(); if ((iv.bouquet || 0) > 0) { iv.bouquet--; addStars(3); A.fanfare(); fx.burst(n.x, 2, n.z, 16, [BI.C.pink, BI.C.red, BI.C.white], 4, 1.2, 28, 4); say('💐 ' + p.name + ': „Oh, danke für die Blumen!“ +3 ⭐', 3200); kids.earn('bouquet'); if (!n.guest) freunde.bouquet(p.name); } }
    const T = save.talked || (save.talked = []); if (!T.includes(p.name)) { T.push(p.name); persist(); if (T.length >= 5) kids.earn('chat'); }
    if (n.guest) { const GS = save.guests || (save.guests = []); /* Gäste nach ID zählen, nicht nach Name (z. B. Kiko im Schlüsselreich) */
      if (!GS.includes(n.guest)) { GS.push(n.guest); persist(); addStars(1); say('🎮 Gast getroffen: ' + p.name + ' (' + GS.length + ' von ' + BI.GAESTE.length + ') +1 ⭐', 3200); if (GS.length >= 8) kids.earn('gaeste'); } }
  }
  function placeNear() {
    { const iv = innen.near(); if (iv) return { src: 'innen', n: iv }; if (innen.inside) return null; }
    if (state === 'play' && sammeln.busy()) return { src: 'sammeln', n: sammeln.near() };
    if (play.busy() && state === 'play') return { src: 'play', n: { k: 'stop' } };
    if (park.busy() && state === 'play') return { src: 'park', n: { k: 'stop' } };
    if (obby.run && state === 'play' && !P.veh) return { src: 'obby', n: { k: 'quit' } };
    if (P.veh || sl.t >= 0 || rs.ui || mpOpen || wardOpen) return null;
    { const tz = themen.near(); if (tz) return { src: 'themen', n: tz }; }
    { const pn = prisma.near(); if (pn) return { src: 'prisma', n: pn }; }
    { const tn = tycoon.near(); if (tn) return { src: 'tycoon', n: tn }; }
    const g = garden.near(); if (g) return { src: 'garden', n: g };
    if (pup.mode === 'home' && pup.d.group.visible && Math.hypot(P.x - pup.x, P.z - pup.z) < 2.6) return { src: 'pethome', n: { k: 'pethome' } };
    if (combat.nearKai()) return { src: 'arena' };
    { const tn = town.near(); if (tn) return { src: 'furn', n: tn }; }
    { const si = nearStation(); if (si >= 0) return { src: 'station', i: si }; }
    if (kitchen.near()) return { src: 'kitchen' };
    if (camp.near()) return { src: 'camp' };
    { const cn = cinema.near(); if (cn) return { src: 'cinema', n: cn }; }
    if (farm.nearFarmer()) return { src: 'farmer' };
    const pn = pool.near(); if (pn) return { src: 'pool', n: pn };
    { const bn = bade.near(); if (bn) return { src: 'bade', n: bn }; }
    { const sw = schwamm.near(); if (sw) return { src: 'schwamm', n: sw }; }
    { const rz = raetsel.near(); if (rz) return { src: 'raetsel', n: rz }; }
    { const wz = wald.near(); if (wz) return { src: 'wald', n: wz }; }
    { const mp = mplus.near(); if (mp) return { src: 'mplus', n: mp }; }
    { const ln = play.near(); if (ln) return { src: 'play', n: ln }; }
    { const kn = park.near(); if (kn) return { src: 'park', n: kn }; }
    { const rn = rainbow.near(); if (rn) return { src: 'rainbow', n: rn }; }
    { const en = einsatz.near(); if (en) return { src: 'einsatz', n: en }; }
    { const an = arcade.near(); if (an) return { src: 'arcade', n: an }; }
    { const dn = dampf.near(); if (dn) return { src: 'dampf', n: dn }; }
    { const rn2 = drachen.near(); if (rn2) return { src: 'drachen', n: rn2 }; }
    { const bn = bauland.near(); if (bn) return { src: 'bauland', n: bn }; }
    { const fn = fussball.near(); if (fn) return { src: 'fussball', n: fn }; }
    { const hn = huepf.near(); if (hn) return { src: 'huepf', n: hn }; }
    { const tn = taschi.near(); if (tn) return { src: 'taschi', n: tn }; }
    { const pn = portale.near(); if (pn) return { src: 'portale', n: pn }; }
    { const gb = gebiete.near(); if (gb) return { src: 'gebiet', n: gb }; }
    { const fl = flair.near(); if (fl) return { src: 'flair', n: fl }; }
    { const wn = wunsch.near(); if (wn) return { src: 'wunsch', n: wn }; }
    { const mn = maerchen.near(); if (mn) return { src: 'maerchen', n: mn }; }
    { const sn0 = schluessel.near(); if (sn0) return { src: 'schluessel', n: sn0 }; }
    { const sn = schatz.near(); if (sn) return { src: 'schatz', n: sn }; }
    { const tn = tafeln.near(); if (tn) return { src: 'tafel', n: tn }; }
    { const an = atlantis.near(); if (an) return { src: 'atlantis', n: an }; }
    { const zn = zotik.near(); if (zn) return { src: 'zotik', n: zn }; }
    { const rn3 = radio.near(); if (rn3) return { src: 'radio', n: rn3 }; }
    { const sn = pups.near(); if (sn) return { src: 'pups', n: sn }; }
    { const on = obby.near(); if (on) return { src: 'obby', n: on }; }
    { const nn = npcNear(); if (nn) return { src: 'npc', npc: nn }; }
    const an = farm.animalNear(); if (an) return { src: 'animal', a: an };
    if (papHomeOn() && pap.group.visible) { const a = papAnchor(); if (Math.hypot(P.x - a.x, P.z - a.z) < 2.8) return { src: 'paphome', n: { k: 'paphome' } }; }
    { const hd = myFlat().door; if (!save.papOff && !papHomeOn() && pup.mode === 'home' && Math.hypot(P.x - hd.x, P.z - hd.z) < 4.5) return { src: 'paphome', n: { k: 'paphome' } }; }
    { const hd = myFlat().door; if (pup.mode !== 'home' && Math.hypot(P.x - hd.x, P.z - hd.z) < 4.5) return { src: 'pethome', n: { k: 'pethome' } }; }
    { const mn = museum.near(); if (mn) return { src: 'museum', n: mn }; }
    { const bn = basteln.near(); if (bn) return { src: 'basteln', n: bn }; }
    { const sn = sammeln.near(); if (sn) return { src: 'sammeln', n: sn }; }
    return null;
  }
  const PLN = { schatz: ['🧰', 'Kiste öffnen'], schatzstart: ['🗺️', 'Schatzsuche starten'], schatzclue: ['🔊', 'Rätsel nochmal hören'], fcup: ['🏆', 'Turnier'], mwish: ['⭐', 'Wunsch tun'], tafel: ['🔊', 'Vorlesen'], fkick: ['⚽', 'Schießen'], atlin: ['🔱', 'Nach Atlantis hinabsteigen'], atlout: ['⬆️', 'Zurück zur Oberfläche'], aholo: ['📜', 'Hologramm ansehen'], aharp: ['🎶', 'Kristall anschlagen'], aherz: ['💠', 'Herz von Atlantis berühren'], bwerk: ['🏗️', 'Bauen starten'], plant: ['🌱', 'Pflanzen'], water: ['💧', 'Gießen'], harvest: ['🧺', 'Ernten'], slide: ['🛝', 'Rutschen'], dive: ['🤿', 'Springen'], ice: ['🍦', 'Eis holen'], cabin: ['🚪', 'Umziehen'], swing: ['🪢', 'Schaukeln'], seesaw: ['⚖️', 'Wippen'], sand: ['🏖️', 'Buddeln'], hammock: ['🛌', 'Ausruhen'], lounger: ['☀️', 'Sonnenbaden'], wish: ['⛲', 'Wünschen'], rbow: ['🌈', 'Freude teilen'], statue: ['🏆', 'Statue bewundern'], ebrett: ['🚨', 'Einsatz-Tafel'], arcade: ['🕹️', 'Spielen'], pup: ['🐾', 'Mit Hund spielen'], wwilli: ['🐭', 'Mit Willi spielen'], wbucket: ['🎨', 'Farbe holen'], winst: ['🎵', 'Spielen'], wboat: ['📯', 'Pfeife ziehen'], wkino: ['🎬', 'Film ansehen'], wstatue: ['📸', 'Statue ansehen'], dzuendel: ['🐲', 'Mit Zündel spielen'], dfackel: ['🔥', 'Fackel anzünden'], dfreund: ['💎', 'Freund befreien'], dtor: ['🌀', 'Himmelstor'], dfluegel: ['🪽', 'Flügel'], dstatue: ['📸', 'Statue ansehen'], ehilfe: ['🆘', 'Helfen'], stop: ['⬇️', 'Absteigen'], ferris: ['🎡', 'Riesenrad'], carousel: ['🎠', 'Karussell'], chain: ['🪢', 'Kettenkarussell'], coaster: ['🎢', 'Achterbahn'], office: ['🏢', 'Park-Büro'], bplace: ['🔨', 'Bauen'], bmove: ['↔️', 'Aufnehmen'], bput: ['📍', 'Hier abstellen'], bsell: ['🗑️', 'Verkaufen'], lemonade: ['🥤', 'Limo 1⭐'], cotton: ['🍥', 'Zuckerwatte 1⭐'], popcorn: ['🍿', 'Popcorn 1⭐'], icecream: ['🍦', 'Eis 1⭐'], start: ['🏁', 'Parcours'], quit: ['↩️', 'Abbrechen'] };
  function placeLabel(n) { if ((n.src === 'zotik' || n.src === 'radio' || n.src === 'fussball' || n.src === 'huepf' || n.src === 'taschi' || n.src === 'portale' || n.src === 'flair' || n.src === 'wunsch' || n.src === 'maerchen' || n.src === 'sammeln' || n.src === 'museum' || n.src === 'basteln' || n.src === 'schluessel' || n.src === 'bade' || n.src === 'mplus' || n.src === 'schwamm' || n.src === 'raetsel' || n.src === 'wald' || n.src === 'innen' || n.src === 'prisma' || n.src === 'rainbow' || n.src === 'gebiet' || n.src === 'themen') && n.n.label) { const L = n.n.label; if (typeof L !== 'string') return L; const m = L.match(/^(\S+)\s+(.+)$/u); return m ? [m[1], m[2]] : ['✨', L]; } /* Text-Label „🎴 Kartenpack ziehen“ → [Bild, Text] (sonst zeigte der Knopf ein halbes Emoji „?“) */ if (n.src === 'paphome') return papHomeOn() ? ['🎈', 'Pappnase mitnehmen'] : ['🏠', 'Pappnase zu Hause lassen']; if (n.src === 'pethome') return pup.mode === 'home' ? ['🐾', pup.name + ' mitnehmen'] : ['🏠', pup.name + ' zu Hause lassen']; if (n.src === 'furn') return town.label(n.n);  if (n.src === 'station') return ['🚂', 'Zug fahren'];  if (n.src === 'arena') return ['🥊', 'Arena'];  if (n.src === 'npc') return n.npc.giftOk ? ['🎁', n.npc.p.name.split(' ')[0] + ': Geschenk (3 ⭐)'] : ['💬', n.npc.p.name.split(' ')[0]];  if (n.src === 'cinema') return n.n.k === 'kino' ? ['🎬', 'Kino'] : ['🚗', 'Autokino']; if (n.src === 'camp') return ['📖', 'Geschichten']; if (n.src === 'kitchen') return ['🍳', 'Kochen']; if (n.src === 'animal' && n.a.k === 'cow') return ['🥛', 'Melken']; if (n.src === 'farmer') return ['💬', 'Bauer Heinz']; if (n.src === 'animal') return ['🤗', farm.SP[n.a.k].name]; return PLN[n.n.k]; }
  function placeAct(n) {
    if (n.src === 'museum') { museum.act(n.n); return; }
    if (n.src === 'basteln') { basteln.act(n.n); return; }
    if (n.src === 'themen') themen.act(n.n); else if (n.src === 'cinema') cinema.show(n.n.k); else if (n.src === 'garden') garden.act(n.n); else if (n.src === 'farmer') farm.talk(); else if (n.src === 'pool') pool.act(n.n); else if (n.src === 'bade') bade.act(n.n); else if (n.src === 'mplus') mplus.act(n.n); else if (n.src === 'schwamm') schwamm.act(n.n); else if (n.src === 'taschi') taschi.act(n.n); else if (n.src === 'portale') portale.act(n.n); else if (n.src === 'flair') flair.act(n.n); else if (n.src === 'gebiet') gebiete.act(n.n); else if (n.src === 'wunsch') wunsch.act(n.n); else if (n.src === 'innen') innen.act(n.n); else if (n.src === 'prisma') prisma.act(n.n); else if (n.src === 'raetsel') raetsel.act(n.n); else if (n.src === 'wald') wald.act(n.n); else if (n.src === 'play') play.act(n.n); else if (n.src === 'fussball') fussball.act(n.n); else if (n.src === 'huepf') huepf.act(n.n); else if (n.src === 'maerchen') maerchen.act(n.n); else if (n.src === 'schluessel') schluessel.act(n.n); else if (n.src === 'sammeln') sammeln.act(n.n); else if (n.src === 'schatz') schatz.act(n.n); else if (n.src === 'tafel') tafeln.act(n.n); else if (n.src === 'park') park.act(n.n); else if (n.src === 'tycoon') tycoon.act(n.n); else if (n.src === 'rainbow') rainbow.act(n.n); else if (n.src === 'pups') pups.act(n.n); else if (n.src === 'einsatz') einsatz.act(n.n); else if (n.src === 'arcade') arcade.act(n.n); else if (n.src === 'dampf') dampf.act(n.n); else if (n.src === 'drachen') drachen.act(n.n); else if (n.src === 'bauland') bauland.act(n.n); else if (n.src === 'atlantis') atlantis.act(n.n); else if (n.src === 'zotik') zotik.act(n.n); else if (n.src === 'radio') radio.act(n.n); else if (n.src === 'pethome') setPetHome(pup.mode !== 'home'); else if (n.src === 'paphome') setPapHome(!papHomeOn()); else if (n.src === 'obby') obby.act(n.n); else if (n.src === 'npc') { if (n.npc.giftOk) { n.npc.giftOk = 0; freunde.gift(n.npc.p.name); updateHud(); } else talkNpc(n.npc); } else if (n.src === 'kitchen') kitchen.show(); else if (n.src === 'camp') camp.show(); else if (n.src === 'arena') combat.openPanel(); else if (n.src === 'furn') town.act(n.n); else if (n.src === 'station') boardTrain(n.i); else if (n.src === 'animal') { if (!farm.milk(n.a)) farm.care('stroke'); }
  }
  /* Schwimmen: Körper im Wasser, Schwimmbewegung */
  function swimPose(sw, dt) {
    const g = char.group, ph = t * (4.8 + Math.min(1.4, P.speed * .18));
    if (sw === 2) {
      /* Ruhige Wasserlage: Oberkörper nach vorn, abwechselnde Armzüge und kleiner Beinschlag. */
      g.rotation.x = 1.18 + Math.sin(ph * .5) * .035;
      g.position.y = P.y - .3 + Math.sin(ph * 1.15) * .045;
      const stroke = Math.sin(ph);
      char.armL.rotation.set(-2.65 + Math.max(0, stroke) * .85, 0, .38 + Math.max(0, -stroke) * .18);
      char.armR.rotation.set(-2.65 + Math.max(0, -stroke) * .85, 0, -.38 - Math.max(0, stroke) * .18);
      char.legL.rotation.x = Math.sin(ph * 2) * .22;
      char.legR.rotation.x = -Math.sin(ph * 2 + .7) * .22;
      if (P.speed > .35 && Math.random() < dt * 4.5) fx.emit(P.x - Math.sin(P.h) * .65, -.02, P.z - Math.cos(P.h) * .65, (Math.random() - .5) * .35, .28, (Math.random() - .5) * .35, .28, 12, .35, .7, .6, 3, .8);
    } else {
      g.position.y = P.y - .12 + Math.sin(t * 2.2) * .025;
      g.rotation.x = .03;
      char.armL.rotation.x = char.armR.rotation.x = 0;
      char.legL.rotation.x = char.legR.rotation.x = 0;
    }
  }

  /* ---------- Orientierung (🧭 Wohin?) und Eltern-Bereich ---------- */
  const SPOT = W.spots, DEST = [
    { id: 'home', icon: '🏠', name: 'Meine Wohnung', at: () => myFlat().door }, { id: 'garden', icon: '🌻', name: 'Mein Garten', at: () => { const c = SPOT.gardens[mySlot()].cells[0]; return { x: c.x + 3.2, z: c.z - 1 }; } },
    { id: 'shop', icon: '🧸', name: 'Spielzeugladen', at: () => ({ x: SPOT.shop.x, z: SPOT.shop.z + 8 }) }, { id: 'range', icon: '🎯', name: 'Schießbude', at: () => ({ x: SPOT.range.x, z: SPOT.range.z }) },
    { id: 'hof', icon: '🥕', name: 'Hofladen', at: () => SPOT.farm.customer }, { id: 'fields', icon: '🌾', name: 'Felder & Maschinen', at: () => ({ x: -100, z: 56 }) },
    { id: 'city', icon: '🏙️', name: 'Stadt', at: () => ({ x: 0, z: -236 }) }, { id: 'shops', icon: '🛒', name: 'Einkaufsstraße', at: () => ({ x: 0, z: -265 }) },
    { id: 'arena', icon: '🥊', name: 'Kampfarena', at: () => ({ x: SPOT.arena.kai.x, z: SPOT.arena.kai.z + 3 }) }, { id: 'forest', icon: '🌀', name: 'Alter Wald & Waldtor (zur Wald-Insel)', at: () => ({ x: SPOT.forest.gx, z: SPOT.forest.gz }) },
    { id: 'obby', icon: '🏁', name: 'Himmels-Parcours', at: () => obby.pad },
    ...(museum.at ? [{ id: 'museum', icon: '🏛️', name: 'Inselmuseum (Igel-Forscherin Ida)', at: () => museum.at() }] : []),
    ...(bachtal.dest ? [{ id: 'bachtal', icon: '🏞️', name: 'Wasserfall-Hügel', at: () => bachtal.dest() }] : []),
    ...(basteln.at() ? [{ id: 'bastel', icon: '🛠️', name: 'Bastelbank (Biber Benno)', at: () => basteln.at() }] : []),
    ...(wasch.at ? [{ id: 'wasch', icon: '🫧', name: 'Farb-Waschanlage (Auto neu lackieren)', at: () => wasch.at() }] : []),
    { id: 'park', icon: '🎡', name: 'Freizeitpark', at: () => ({ x: BI.PARK.bridge.x1 + 6, z: BI.PARK.z }) },
    { id: 'gaeste', icon: '🎮', name: 'easygames-Treff (Gäste aus anderen Spielen)', at: () => ({ x: BI.GAESTE_TREFF.x, z: BI.GAESTE_TREFF.z - 9 }) },
    { id: 'lighthouse', icon: '💡', name: 'Leuchtturm (Hauptinsel)', at: () => ({ x: SPOT.lighthouse.x, z: SPOT.lighthouse.z + 5 }) },
    { id: 'dampf', icon: '🎬', name: 'Dampfer-Hafen', at: () => ({ x: BI.DAMPF.x + 34, z: BI.DAMPF.z }) },
    { id: 'drachen', icon: '🐉', name: 'Drachenhöhen', at: () => ({ x: BI.DRACHEN.x, z: BI.DRACHEN.z - 38 }) },
    { id: 'prisma', icon: '🌀', name: 'Prisma-Archipel', at: () => BI.PRISMA.entry },
    { id: 'atlantis', icon: '🔱', name: 'Atlantis (Treppe an der Küste)', at: () => { const q = W.spots.atlPortal; return { x: q.x + Math.sin(q.ry) * 5.8, z: q.z + Math.cos(q.ry) * 5.8 }; } },
    { id: 'zotik', icon: '🌙', name: 'Zotik – Lunaris, Dorf am Mondblick (Insel im Süden)', at: () => ({ x: BI.ZOTIK.x, z: BI.ZOTIK.z - BI.ZOTIK.R + 16 }) },
    { id: 'radio', icon: '📻', name: 'Funkwelle – 13 Radiosender (Insel im Südosten)', at: () => { const R = BI.RADIO; return { x: R.x + Math.sin(R.rot) * (R.R - 14), z: R.z + Math.cos(R.rot) * (R.R - 14) }; } },
    { id: 'maerchen', icon: '🏰', name: 'Märchenland (Insel im Nordwesten)', at: () => ({ x: BI.MAERCHEN.entry.x, z: BI.MAERCHEN.entry.z }) },
    { id: 'bade', icon: '🏖️', name: 'Badestrand & Wasserpark', at: () => W.bade.at(176, 4) },
    { id: 'raetsel', icon: '🗿', name: 'Rätsel-Insel der Uralten (Insel im Süden)', at: () => ({ x: BI.RAETSEL.entry.x, z: BI.RAETSEL.entry.z }) },
    { id: 'waldinsel', icon: '🌲', name: 'Wald-Insel (Kampf, hinter der Rätsel-Insel)', at: () => W.spots.waldinsel },
    { id: 'schwamm', icon: '🧽', name: 'Schwammi-Bucht (Insel im hohen Norden)', at: () => ({ x: BI.SCHWAMM.entry.x, z: BI.SCHWAMM.entry.z }) },
    { id: 'schluessel', icon: '🗝️', name: 'Schlüsselreich (Insel im Westen)', at: () => ({ x: BI.SCHLUESSEL.entry.x, z: BI.SCHLUESSEL.entry.z }) },
    { id: 'fussball', icon: '⚽', name: 'Fußball-Arena (Insel im Südwesten)', at: () => ({ x: BI.FUSSBALL.entry.x, z: BI.FUSSBALL.entry.z }) },
    { id: 'huepf', icon: '🍄', name: 'Hüpfland (Insel im Westen)', at: () => ({ x: BI.HUEPF.entry.x, z: BI.HUEPF.entry.z }) },
    { id: 'taschi', icon: '🌀', name: 'Taschi-Land mit Portal (Insel im Osten)', at: () => ({ x: BI.TASCHI.entry.x, z: BI.TASCHI.entry.z }) },
    { id: 'wunschinsel', icon: '🌠', name: 'Wunsch-Insel (hinter dem Schlüsselreich)', at: () => ({ x: BI.WUNSCH.entry.x, z: BI.WUNSCH.entry.z }) },
    { id: 'bauland', icon: '🏗️', name: 'Bauland', at: () => ({ x: BI.BAULAND.entry.x, z: BI.BAULAND.entry.z }) },
    { id: 'pups', icon: '🐶', name: 'Fellretter-Bucht', at: () => ({ x: BI.PUPS.x, z: BI.PUPS.z - 40 }) },
    { id: 'rainbow', icon: '🌈', name: 'Regenbogenwelt', at: () => ({ x: BI.RAINBOW.bridge.x0 - 6, z: BI.RAINBOW.z }) },
    { id: 'camp', icon: '⛺', name: 'Camp', at: () => ({ x: SPOT.camp.x, z: SPOT.camp.z + 5 }) },
    { id: 'zoo', icon: '🐮', name: 'Streichelzoo', at: () => ({ x: SPOT.pens[0].gate.x + 3, z: SPOT.pens[0].gate.z + 3 }) }, { id: 'pool', icon: '🏊', name: 'Freibad', at: () => ({ x: SPOT.pool.gate.x, z: SPOT.pool.gate.z - 4 }) },
    { id: 'station', icon: '🚂', name: 'Bahnhof', at: () => SPOT.station }, { id: 'hospital', icon: '🏥', name: 'Krankenhaus', at: () => SPOT.hospital },
    { id: 'heli', icon: '🚁', name: 'Hubschrauber', at: () => SPOT.helipad }, { id: 'pier', icon: '⛵', name: 'Boot am Steg', at: () => ({ x: 4.5, z: 170 }) },
    { id: 'ship', icon: '🏴‍☠️', name: 'Piratenschiff', at: () => ({ x: W.ship.cx - 6, z: W.ship.cz + 2 }) }, { id: 'playground', icon: '🛝', name: 'Spielplatz', at: () => SPOT.park }, { id: 'cinema', icon: '🎬', name: 'Kino & Autokino', at: () => ({ x: BI.CINEMA.door.x, z: BI.CINEMA.door.z + 1.5 }) }
  ];
  /* Weitere Ziele in den Welten (Orte, Figuren, Spiele) + Einteilung für das 🧭-Menü */
  { const ZS = BI.ZOTIK.S, zp = (u, v) => ({ x: BI.ZOTIK.x + u * ZS, z: BI.ZOTIK.z + v * ZS }), M = BI.MAERCHEN, F = BI.FUSSBALL.pitch, R = BI.RADIO, PK = BI.PARK, sp = W.spots;
    const more = [
      ['wunsch_hoehle', '🕳️', 'Geheime Schlucht (Wunsch-Insel)', () => BI.WUNSCH.at(-8, 30.5), 'orte'], ['wunsch_turm', '🗼', 'Aussichtsturm (Wunsch-Insel)', () => BI.WUNSCH.at(24, 26), 'orte'], ['wunsch_arena', '🏟️', 'Schattenarena (Wunsch-Insel)', () => BI.WUNSCH.at(6, -4), 'orte'],
      ...BI.GAME_PORTALS.map(D => ['portal_' + D.game, D.icon, 'Portal zu ' + D.name + ' (' + ({ RAINBOW: 'Regenbogenwelt', DRACHEN: 'Drachenwelt', RADIO: 'Radiowelt', CITY: 'Stadt' })[D.key] + ')', () => portale.at(D.game) || { x: BI[D.key].x, z: BI[D.key].z }, 'spiele']),
      ['ta_labor', '🔬', 'Professor Ulme (Taschi-Labor)', () => BI.TASCHI.at(-31, 14), 'orte'], ['ta_arena', '🌀', 'Taschi-Portal (zum Taschi-Spiel)', () => BI.TASCHI.at(-4, 0), 'orte'], ['ta_heil', '💖', 'Taschi-Heilhaus', () => BI.TASCHI.at(-32, -15), 'orte'], ['ta_statue', '🗿', 'Statue von Professor Ulme', () => BI.TASCHI.at(-34, -9), 'orte'], ['ta_funke', '🎈', 'Heißluftballon', () => BI.TASCHI.at(54, -4), 'orte'],
      ['schatz', '🗺️', 'Schatzmeister Piet – Schatzsuche', () => ({ x: schatz.piet.x - 2.6, z: schatz.piet.z }), 'spiele'],
      ['minigolf', '⛳', 'Minigolf (Fußball-Insel)', () => W.spots.golf, 'spiele'], ['dino', '🦕', 'Dino-Ausgrabung (Rätsel-Insel)', () => W.spots.dino, 'spiele'], ['zucker', '🍭', 'Zuckerland (Regenbogeninsel)', () => W.spots.zucker, 'spiele'], ['sterne', '🔭', 'Sternwarte (Hauptinsel)', () => W.spots.stern, 'spiele'],
      ['turnier', '🏆', 'Fußball-Turnier (Pokal)', () => ({ x: sp.fcup.x, z: sp.fcup.z + 3 }), 'spiele'],
      ['fplatz', '⚽', 'Fußballplatz (Eingang)', () => ({ x: F.x + 16.5, z: F.z - F.HZ - 2 }), 'orte'],
      ['wunsch', '⭐', 'Wunschbrunnen (Märchenland)', () => M.at(-42, 8), 'orte'],
      ['schloss', '🏰', 'Schloss Sternenglanz', () => M.at(22, 0), 'orte'],
      ['frost', '❄️', 'Eispalast Frostgipfel (Eisberg)', () => M.at(-10, -34), 'orte'],
      ['fels', '🦁', 'Königsfels (Savanne)', () => M.at(-10, 34), 'orte'],
      ['maerchschiff', '🏴‍☠️', 'Piratenschiff „Salzige Möwe“', () => M.at(-44, -30), 'orte'],
      ['lagune', '🧜', 'Perlenlagune', () => M.at(-46, 27), 'orte'],
      ['basar', '🪔', 'Wüsten-Basar (Wunschgeist)', () => M.at(12, -33), 'orte'],
      ['drachenhoehle', '🐉', 'Drachenhöhle (Drachenei)', () => ({ x: BI.DRACHEN.x - 20, z: BI.DRACHEN.z + 2 }), 'orte'],
      ['statue_s', '🗽', 'Statue des Lichtwanderers Lio', () => BI.SCHLUESSEL.at(-22, 0), 'orte'], ['strand_s', '🌴', 'Strand der Freunde (Sternfrüchte)', () => BI.SCHLUESSEL.at(-58, -6), 'orte'], ['stadt_s', '🕰️', 'Dämmerstadt & Uhrturm', () => BI.SCHLUESSEL.at(30, -28), 'orte'], ['burg_s', '🏰', 'Kristall-Burg (Licht-Rätsel)', () => BI.SCHLUESSEL.at(40, 14), 'orte'],
      ['wald_s', '🌲', 'Wald der Schatten', () => BI.SCHLUESSEL.at(-24, 38), 'orte'], ['turm_s', '🗼', 'Schleier-Turm', () => BI.SCHLUESSEL.at(46, -38), 'orte'], ['hafen_s', '🚀', 'Sternen-Hafen & Schlüsselschwert-Mobil', () => BI.SCHLUESSEL.at(-4, 30), 'orte'], ['wuschel_s', '🍄', 'Wuschel-Dorf & Laden', () => BI.SCHLUESSEL.at(-38, -38), 'orte'],
      ['krabbe_s', '🦀', 'Die Knusper-Krabbe (Restaurant & Burger braten)', () => BI.SCHWAMM.at(-12, -14), 'orte'], ['frucht_s', '🍍', 'Schwammis Fruchthaus, Sternchen & Sunny', () => BI.SCHWAMM.at(20, -14), 'orte'], ['quallen_s', '🪼', 'Quallenfeld (Quallenfischen)', () => BI.SCHWAMM.at(34, 24), 'orte'], ['held_s', '🛁', 'Heldenheim & Wannen-Mobil', () => BI.SCHWAMM.at(-44, 24), 'orte'],
      ['wald_lager', '🏕️', 'Waldlager & Händlerin Fenja (Wald-Insel)', () => ({ x: W.spots.waldCamp.x, z: W.spots.waldCamp.z + 3 }), 'orte'], ...BI.WALD.ZONES.map(Z => ['wald_' + Z.id, Z.icon, Z.name + ' (Wald-Insel)', () => W.spots['wald_' + Z.id], 'orte']),
      ['turm_r', '🏯', 'Prüfungsturm (Rätsel-Verlies)', () => BI.RAETSEL.at(-4, 0), 'orte'], ['schrein_r', '🥚', 'Kapsel-Schrein (Kapselmonster)', () => BI.RAETSEL.at(-20, 28), 'orte'], ['schmiede_r', '⚒️', 'Schmiede (Schwert verbessern)', () => BI.RAETSEL.at(-20, -29), 'orte'], ['hoehle_r', '🕳️', 'Uralte Höhle (Mini-Spiel)', () => BI.RAETSEL.at(-40, 46), 'orte'],
      ['nimmer', '🌙', 'Nimmerland (Fee Glimmer, Fliegen)', () => M.at(31, -17), 'orte'],
      ['greifer', '🕹️', 'Greifer-Automat (Spielzeug-Land)', () => M.at(50, -15), 'spiele'],
      ['dschungel', '🌴', 'Dschungel & Honigwald', () => M.at(12, 33), 'orte'],
      ['spielzeug', '🧸', 'Spielzeug-Land', () => M.at(44, -26), 'orte'],
      ['grusel', '🎃', 'Gruselhügel', () => M.at(44, 22), 'orte'],
      ['strand', '🏖️', 'Strand der Träume', () => M.at(58, -14), 'orte'],
      ['roboter', '🤖', 'Roboter-Ecke', () => M.at(58, 8), 'orte'],
      ['pbuero', '🏢', 'Park-Büro (Park-Tycoon)', () => ({ x: PK.office.x, z: PK.office.z + 4.2 }), 'orte'],
      ['scooter', '🚗', 'Autoscooter', () => ({ x: (PK.arena.x0 + PK.arena.x1) / 2, z: PK.arena.z1 + 3 }), 'orte'],
      ['funkturm', '📡', 'Funkturm (13 Sender)', () => ({ x: R.x, z: R.z + 7 }), 'orte'],
      ['zmarkt', '💧', 'Lunaris: Kristallbrunnen & Markt', () => zp(0, -14), 'orte'],
      ['ztaverne', '⚒️', 'Lunaris: Boros Schmiede', () => zp(26, -6), 'orte'],
      ['zakademie', '⚙️', 'Lunaris: Professoriums Werkstatt (Nautilux)', () => zp(-48, 4), 'orte'],
      ['zburg', '🗼', 'Lunaris: Mondblick-Hügel', () => zp(50, -12), 'orte'],
      ['zhafen', '🌲', 'Lunaris: Mondwald & Mondtor', () => zp(0, 32), 'orte'],
      ['zcamp', '🔥', 'Lunaris: Camp der Weltenreisenden', () => zp(-46, -34), 'orte'],
      ['zriss', '🐺', 'Lunaris: Risstor (Mondwolf)', () => zp(0, 86), 'orte'],
      ['ztore', '🌀', 'Lunaris: Weltentore', () => ({ x: BI.ZOTIK.gateC.x, z: BI.ZOTIK.gateC.z }), 'orte'],
      ['zspiel', '💠', 'Tor zum Zotik-Spiel (Schwesterspiel)', () => ({ x: BI.ZOTIK.zportal.x, z: BI.ZOTIK.zportal.z + 5 }), 'spiele'],
      ['zstatue', '🦊', 'Lunaris: Zotik-Statue', () => ({ x: BI.ZOTIK.statue.x, z: BI.ZOTIK.statue.z + 7 }), 'orte']
    ];
    for (const [id, icon, name, at, cat] of more) DEST.push({ id, icon, name, at, cat });
    DEST.push(...gebiete.ziele());
    const CATS = { inseln: ['park', 'dampf', 'drachen', 'prisma', 'atlantis', 'zotik', 'radio', 'maerchen', 'schluessel', 'schwamm', 'raetsel', 'waldinsel', 'fussball', 'huepf', 'taschi', 'wunschinsel', 'bauland', 'pups', 'rainbow', 'city'], haupt: ['bade', 'home', 'garden', 'shop', 'range', 'hof', 'fields', 'arena', 'forest', 'obby', 'lighthouse', 'camp', 'zoo', 'pool', 'station', 'hospital', 'playground', 'cinema', 'shops'], fahr: ['heli', 'pier', 'ship'] };
    for (const [c, ids] of Object.entries(CATS)) for (const id of ids) { const d = DEST.find(x => x.id === id); if (d) d.cat = c; }
    for (const d of DEST) if (!d.cat) d.cat = 'haupt'; /* nichts geht im Menü verloren */
  }
  let guide = null; const guideEl = $('guidePanel');
  let guideTab = 'inseln';
  const GTABS = [['inseln', '🏝️', 'Inseln'], ['haupt', '🏠', 'Hauptinsel'], ['spiele', '🕹️', 'Spiele'], ['orte', '📍', 'Orte'], ['fahr', '🚗', 'Fahrzeuge']];
  /* ---------- Fahrzeug-Menü: ALLE Fahrzeuge des Spiels sehen, herholen oder hingehen ---------- */
  const VEH_FREE = new Set(['car', 'taxi', 'bumper', 'bike', 'police', 'ambulance', 'fire', 'bus', 'tractor', 'combine', 'bicycle', 'scooter', 'rollator', 'skate', 'mower', 'rc', 'rcheli', 'heli', 'limo', 'bobby', 'ice']); /* diese kann man zu sich holen; die anderen gehören zu ihrer Welt (Weg zeigen / hinzaubern) */
  const VEH_WORLD = { kart: 'HUEPF', dino: 'HUEPF', keymobil: 'SCHLUESSEL', pupmobil: 'PUPS', funkenballon: 'TASCHI', floss: 'SCHLUESSEL', wannenmobil: 'SCHWAMM', gleiter: 'ATLANTIS', nautilux: 'ZOTIK', drake: 'DRACHEN', wolke: 'PRISMA' };
  const nearestVeh = type => { let b = null, bd = 1e12; for (const v of vehicles) { if (v.type !== type || v === P.veh) continue; const d = Math.hypot(v.x - P.x, v.z - P.z); if (d < bd) { bd = d; b = v; } } return b; };
  function vehicleList() { return Object.keys(BI.VEH).map(type => { const sp = BI.VEH[type], inst = nearestVeh(type), toy = BI.TOYVEH.includes(type), owned = !toy || save.owned.includes(type), lk = inst && smode && smode.lockedAt(inst.x, inst.z), item = SHOP.find(q => q.id === type);
    return { type, icon: sp.icon, name: sp.name, inst, toy, owned, lk, price: item ? item.price : 0, free: VEH_FREE.has(type), world: VEH_WORLD[type] }; }); }
  function callVeh(type) {
    if (P.veh) leave(); const info = vehicleList().find(q => q.type === type); if (!info) return;
    if (info.lk) { say(smode.reqText(info.lk), 6000); return; } if (!info.owned) { say('🔒 ' + info.name + ' gibt es im Spielzeugladen 🧸 (' + info.price + ' ⭐).', 4200); return; }
    if (type === 'keymobil') { callMobil(); return; }
    if (!info.free) { const d = { id: 'veh_' + type, icon: info.icon, name: info.name, at: () => { const v = nearestVeh(type); return v ? { x: v.x, z: v.z } : { x: P.x, z: P.z }; } }; setGuide(d); return; }
    if (BI.TOYVEH.includes(type) || type === 'rc') { spawnRC(false, type); return; }
    /* Verkehr und Festplätze bleiben, wo sie sind: du bekommst dein eigenes Exemplar neben dich gestellt */
    const hx = P.x + Math.sin(P.h) * 3.4, hz = P.z + Math.cos(P.h) * 3.4; let v = vehicles.find(q => q.type === type && q.toy);
    if (v) { const q = W.resolve(hx, hz, v.r + .3, {}); v.setPose(q.x, q.z, P.h + Math.PI / 2); v.v = 0; if (v.spec.fly) { v.y = 0; v.vy = 0; } } else { v = addVeh(type, hx, hz, P.h + Math.PI / 2); if (v) v.toy = true; }
    fx.burst(hx, 1, hz, 14, [BI.C.white, BI.C.gold], 3, .8, 26, 3); A.pop && A.pop(); say(info.icon + ' ' + info.name + ' steht bereit!', 2200);
  }
  function renderVehMenu(g) {
    const list = vehicleList(); for (const q of list) {
      const c = document.createElement('div'); c.className = 'grow'; const sub = q.lk ? '🔒 ' + q.lk.name + ' gesperrt' : !q.owned ? '🔒 Spielzeugladen · ' + q.price + ' ⭐' : q.free ? (q.toy && !q.inst ? 'gehört dir' : 'zum Herholen') : q.world ? 'steht in ' + (BI[q.world] && smode ? (smode.islands().find(I => I.key === q.world) || { name: q.world }).name : q.world) : 'steht an ihrem Platz'; if (q.lk) c.style.background = 'rgba(255,225,150,.55)';
      c.innerHTML = '<b>' + q.icon + '</b><span>' + q.name + '<small style="display:block;font-weight:600;opacity:.8">' + sub + '</small></span><div class="gbtn"></div>'; const gb = c.querySelector('.gbtn');
      const mk = (txt, ttl, f) => { const b = document.createElement('button'); b.textContent = txt; b.title = ttl; b.setAttribute('aria-label', ttl + ': ' + q.name); b.onclick = f; gb.appendChild(b); };
      const loc = () => ({ id: 'veh_' + q.type, icon: q.icon, name: q.name, at: () => { const v = nearestVeh(q.type); return v ? { x: v.x, z: v.z } : { x: P.x, z: P.z }; } });
      if (q.free && q.owned && !q.lk) mk('🚗', 'Herholen', () => { closeGuide(); callVeh(q.type); });
      if (!q.owned && !q.lk) mk('🧸', 'Zum Spielzeugladen', () => { const d = DEST.find(x => x.id === 'shop'); if (d) { setGuide(d); closeGuide(); } });
      if (q.type === 'floss' && !q.inst) { c.querySelector('small').textContent = 'wird auf der Wunsch-Insel gebaut 🛠️'; mk('👣', 'Weg zeigen', () => { const d = DEST.find(x => x.id === 'wunschinsel'); if (d) { setGuide(d); closeGuide(); } }); }
      if (q.inst && !q.lk) { mk('👣', 'Weg zeigen', () => { setGuide(loc()); closeGuide(); }); if (!q.free) mk('✨', 'Hinzaubern', () => { closeGuide(); beamTo(loc()); }); }
      else if (q.lk) mk('ℹ️', 'Was fehlt noch?', () => say(smode.reqText(q.lk), 6000));
      g.appendChild(c);
    }
    /* Fahrzeuge der Welt, die keine eigene Art sind (Boot am Steg, Piratenschiff …) */
    for (const d of DEST.filter(x => x.cat === 'fahr' && !Object.values(BI.VEH).some(v => x.name.includes(v.name)))) { const c = document.createElement('div'); c.className = 'grow'; c.innerHTML = '<b>' + d.icon + '</b><span>' + d.name + '</span><div class="gbtn"></div>'; const gb = c.querySelector('.gbtn'); const b1 = document.createElement('button'); b1.textContent = '👣'; b1.title = 'Weg zeigen'; b1.onclick = () => { setGuide(d); closeGuide(); }; const b2 = document.createElement('button'); b2.textContent = '✨'; b2.title = 'Hinzaubern'; b2.onclick = () => { closeGuide(); beamTo(d); }; gb.append(b1, b2); g.appendChild(c); }
  }
  function guideItems(cat) {
    if (cat === 'fahr') return Object.keys(BI.VEH).map(t => ({ id: 'veh_' + t, icon: BI.VEH[t].icon, name: BI.VEH[t].name, cat: 'fahr', at: () => ({ x: P.x, z: P.z }) }));
    const L = DEST.filter(d => d.cat === cat);
    if (cat === 'spiele') { const seen = new Set(); for (const a of W.spots.arcades || []) { if (seen.has(a.kind)) continue; seen.add(a.kind); const g = gdef(a.kind); if (!g) continue; L.push({ id: 'arc_' + a.kind, icon: g.icon, name: g.name + ' (Spielautomat)', at: () => ({ x: a.fx, z: a.fz }), cat }); } }
    return L; }
  function renderGuide() {
    const g = $('guideGrid'), tabs = $('guideTabs'); g.innerHTML = ''; tabs.innerHTML = '';
    for (const [k, ic, nm] of GTABS) { const n = guideItems(k).length, b = document.createElement('button'); b.className = 'gtab' + (k === guideTab ? ' on' : ''); b.innerHTML = '<span>' + ic + '</span><small>' + nm + ' · ' + n + '</small>'; b.onclick = () => { guideTab = k; renderGuide(); }; tabs.appendChild(b); }
    if (guideTab === 'fahr') { renderVehMenu(g); return; }
    for (const d of guideItems(guideTab)) { const c = document.createElement('div'); c.className = 'grow'; const pl = d.at(), lk = smode && smode.lockedAt(pl.x, pl.z);
      if (lk) { /* Story-Modus: gesperrte Welt – Schloss und Aufgaben statt Weg/Hinzaubern */ c.style.background = 'rgba(255,225,150,.55)'; c.innerHTML = '<b>🔒</b><span>' + d.name + '<small style="display:block;font-weight:600;opacity:.85">' + lk.icon + ' ' + lk.name + ' gesperrt · ' + smode.reqLines(lk).filter(r => !r.ok).map(r => r.icon + ' ' + r.text.split(':')[0]).join(' · ') + '</small></span><div class="gbtn"></div>'; const bi = document.createElement('button'); bi.textContent = 'ℹ️'; bi.title = 'Was fehlt noch?'; bi.setAttribute('aria-label', 'Was fehlt noch: ' + d.name); bi.onclick = () => { say(smode.reqText(lk), 6000); }; c.querySelector('.gbtn').appendChild(bi); g.appendChild(c); continue; }
      c.innerHTML = '<b>' + d.icon + '</b><span>' + d.name + '</span><div class="gbtn"></div>'; const gb = c.querySelector('.gbtn');
      const b1 = document.createElement('button'); b1.textContent = '👣'; b1.title = 'Weg zeigen'; b1.setAttribute('aria-label', 'Weg zeigen: ' + d.name); b1.onclick = () => { setGuide(d); closeGuide(); };
      const b2 = document.createElement('button'); b2.textContent = '✨'; b2.title = 'Hinzaubern'; b2.setAttribute('aria-label', 'Hinzaubern: ' + d.name); b2.onclick = () => { closeGuide(); beamTo(d); }; gb.append(b1, b2); g.appendChild(c); }
  }
  function openGuide() { if (state !== 'play' || mini.active || gm || kids.busy()) return; guideOpen = true; setStick(0, 0); renderGuide(); guideEl.hidden = false; }
  let guideOpen = false; function closeGuide() { guideOpen = false; guideEl.hidden = true; updateButtons(true); }
  /* Weg zu einer Welt (Inselgeschichte): passendes Ziel aus „Wohin?“ nahe der Insel, sonst die Inselmitte */
  function guideIsle(key) { const O = BI[key]; if (!O) return; let best = null, bd = 1e9; for (const d of DEST) { let q; try { q = d.at(); } catch (e) { continue; } if (!q) continue; const dd = Math.hypot(q.x - O.x, q.z - O.z); if (dd < bd) { bd = dd; best = d; } } if (!best || bd > (O.R || 40) + 30) best = { id: 'isle_' + key, icon: '🌟', name: key, at: () => ({ x: O.x, z: O.z }) }; setGuide(best); }
  function setGuide(d) { { const q = d.at(), lk = smode && smode.lockedAt(q.x, q.z); if (lk) { say(smode.reqText(lk), 6000); return; } } guide = { d, t: 0 }; const p = d.at(); say('🧭 Ich zeige dir den Weg: ' + d.icon + ' ' + d.name, 2600); updateHud(); }
  /* Blickziel pro Ziel: nach dem Hinzaubern schaut man direkt auf die Welt / das Gebäude (Standard: zur Inselmitte) */
  tafeln.placeAll(DEST);
  const LOOK = { shop: () => SPOT.shop, range: () => SPOT.range, hof: () => SPOT.farm.shop, arena: () => SPOT.arena.kai, forest: () => SPOT.forest, camp: () => SPOT.camp, lighthouse: () => SPOT.lighthouse, pool: () => ({ x: (SPOT.pool.x0 + SPOT.pool.x1) / 2, z: (SPOT.pool.z0 + SPOT.pool.z1) / 2 }), zoo: () => SPOT.pens[0], ship: () => ({ x: W.ship.cx, z: W.ship.cz }), cinema: () => BI.CINEMA.kino && { x: BI.CINEMA.kino.cx, z: BI.CINEMA.kino.cz }, city: () => ({ x: 0, z: -290 }), shops: () => ({ x: 0, z: -290 }), park: () => BI.PARK, rainbow: () => BI.RAINBOW, dampf: () => BI.DAMPF, drachen: () => BI.DRACHEN, bauland: () => BI.BAULAND, atlantis: () => W.spots.atlPortal, zotik: () => BI.ZOTIK, radio: () => BI.RADIO, pups: () => BI.PUPS };
  function beamTo(d) {
    { const q = d.at(), lk = smode && smode.lockedAt(q.x, q.z); if (lk) { say(smode.reqText(lk), 6000); return; } }
    if (P.veh) leave(); feel.travel(); const p = d.at(); fx.burst(P.x, 1.2, P.z, 18, [BI.C.white, BI.C.gold, BI.C.pink], 4, 1, 28, 4); const q = W.resolve(p.x, p.z, .6, {}); P.x = q.x; P.z = q.z; P.y = 0; P.vy = 0;
    { let lk = (LOOK[d.id] && LOOK[d.id]()) || (d.look && d.look()) || null;
      if (!lk || !Number.isFinite(lk.x) || !Number.isFinite(lk.z) || Math.hypot(lk.x-P.x,lk.z-P.z)<3) {
        let best=null,bd=Infinity; for (const fn of Object.values(LOOK)) { try { const c=fn(); if (!c || !Number.isFinite(c.x) || !Number.isFinite(c.z)) continue; const dist=Math.hypot(c.x-P.x,c.z-P.z); if(dist>3&&dist<bd&&dist<180){best=c;bd=dist;} } catch(e){} }
        lk=best || {x:P.x+Math.sin(cam.yaw)*12,z:P.z+Math.cos(cam.yaw)*12};
      }
      P.h=Math.atan2(lk.x-P.x,lk.z-P.z); cam.yaw=P.h+Math.PI;
    }
    A.fanfare(); fx.burst(P.x, 1.2, P.z, 18, [BI.C.white, BI.C.pink], 4, 1, 28, 4); say('✨ Zack! Du bist da: ' + d.icon + ' ' + d.name, 2600); guide = null; kids.earn('guide'); updateHud();
  }
  function updateGuide(dt) { if (!guide) return; const p = guide.d.at(), px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z; if (Math.hypot(p.x - px, p.z - pz) < 7) { say('🎉 Angekommen: ' + guide.d.icon + ' ' + guide.d.name + '!', 3000); A.star(); kids.earn('guide'); guide = null; updateHud(); } }
  $('bStory').addEventListener('click', () => { closeGuide(); if (state === 'play') story.show(); });
  $('bLog').addEventListener('click', () => { if (state === 'play' && !mini.active && !gm && !kids.busy()) story.show(); });
  $('bGuide').addEventListener('click', openGuide); $('guideClose').addEventListener('click', closeGuide);
  /* Eltern-Bereich: Lautstärke, Mitspielen, Sparmodus, Vorlesen, Jahreszeit, Pausen-Erinnerung */
  let parentOpen = false, pHold = 0, pHolding = false; const par = $('parentPanel');
  const SEASONS = [['auto', 'Auto'], ['spring', '🌸 Frühling'], ['summer', '☀️ Sommer'], ['autumn', '🍂 Herbst'], ['winter', '❄️ Winter']];
  const ecoOn = () => !!save.eco;
  function applyVolume() { A.setVolume(save.vol == null ? 1 : save.vol); }
  function applyEco() { setQuality(baseQuality()); }
  function renderParent() {
    $('parVol').value = Math.round((save.vol == null ? 1 : save.vol) * 100); $('parMp').classList.toggle('sel', !save.mpOff); $('parMp').textContent = save.mpOff ? '👥 Mitspielen gesperrt' : '👥 Mitspielen erlaubt'; $('parEco').classList.toggle('sel', ecoOn()); $('parVoice').classList.toggle('sel', A.voiceOn);
    const sb = $('parSeason'); sb.innerHTML = ''; SEASONS.forEach(([k, n]) => { const b = document.createElement('button'); b.className = 'pill' + ((save.season || 'auto') === k ? ' sel' : ''); b.textContent = n; b.onclick = () => { save.season = k; persist(); if (typeof applySeason === 'function') applySeason(); renderParent(); }; sb.appendChild(b); });
    const gb = $('parGfx'); gb.innerHTML = ''; [['auto', '⚖️ Automatisch'], ['sharp', '✨ Scharf'], ['eco', '🔋 Sparsam']].forEach(([k, n]) => { const b = document.createElement('button'); b.className = 'pill' + ((save.gfx || 'auto') === k ? ' sel' : ''); b.textContent = n; b.onclick = () => { save.gfx = k; persist(); setQuality(baseQuality()); renderParent(); }; gb.appendChild(b); });
    const bb = $('parBreak'); bb.innerHTML = ''; kids.breakOpts.forEach(m => { const b = document.createElement('button'); b.className = 'pill' + ((save.breakMin || 0) === m ? ' sel' : ''); b.textContent = m ? m + ' Min' : 'Aus'; b.onclick = () => { save.breakMin = m; persist(); kids.refreshBreak(); renderParent(); }; bb.appendChild(b); });
  }
  function renderYt() { $('parYtInfo').textContent = cinema.hasKey() ? '✅ Kino-Suche ist an (nur kindersichere, einbettbare Videos). Der Schlüssel bleibt nur auf diesem Gerät.' : 'Ohne Schlüssel ist die Suche im Kino aus. Einen kostenlosen Schlüssel gibt es in der Google Cloud Console („YouTube Data API v3“ aktivieren → API-Schlüssel erstellen). Pro Suche werden die Suchwörter an YouTube gesendet.'; $('parYtDel').hidden = !cinema.hasKey(); }
  $('parYtSave').addEventListener('click', () => { const k = $('parYt').value.trim(); if (!cinema.keyOk(k)) { $('parYtInfo').textContent = '⚠️ Das sieht nicht wie ein YouTube-Schlüssel aus (20–64 Zeichen, Buchstaben/Zahlen/-/_).'; return; } cinema.setKey(k); $('parYt').value = ''; renderYt(); });
  $('parYtDel').addEventListener('click', () => { cinema.setKey(''); renderYt(); }); for (const ev of ['keydown', 'keyup']) $('parYt').addEventListener(ev, e => e.stopPropagation());
  function openParent() { parentOpen = true; setStick(0, 0); renderParent(); renderYt(); par.hidden = false; }
  function closeParent() { parentOpen = false; par.hidden = true; persist(); }
  $('parClose').addEventListener('click', closeParent); $('parVol').addEventListener('input', e => { save.vol = e.target.value / 100; applyVolume(); persist(); });
  $('parMp').addEventListener('click', () => { save.mpOff = !save.mpOff; if (save.mpOff && net.role) { net.close(); } persist(); renderParent(); });
  $('parEco').addEventListener('click', () => { save.eco = !save.eco; persist(); applyEco(); renderParent(); });
  $('parVoice').addEventListener('click', () => { toggleVoice(); renderParent(); });
  const pb = $('bParent'); pb.addEventListener('pointerdown', e => { e.preventDefault(); pHolding = true; pHold = 0; }); const pbu = () => { pHolding = false; pHold = 0; pb.style.setProperty('--p', '0%'); }; pb.addEventListener('pointerup', pbu); pb.addEventListener('pointerleave', pbu); pb.addEventListener('pointercancel', pbu);
  function updateParent(dt) { if (pHolding) { pHold += dt; pb.style.setProperty('--p', Math.min(100, pHold / 1.5 * 100) + '%'); if (pHold >= 1.5) { pHolding = false; pHold = 0; pb.style.setProperty('--p', '0%'); openParent(); } } }
  applyVolume();

  /* ---------- Spaß, Bauen, Ego-Kamera, Held ---------- */
  const SHIP = W.ship; let chestCd = 0, wasOnDeck = false;
  const onDeck = () => !P.veh && P.y > 1.5 && W.onDeck(P.x, P.z);
  const nearChest = () => onDeck() && Math.hypot(P.x - SHIP.chest.x, P.z - SHIP.chest.z) < 3;
  function openChest() {
    if (chestCd > 0) { say('🏴‍☠️ Die Truhe ist leer – komm später wieder!', 2000); return; }
    chestCd = 90; A.coins(); A.fanfare(); addStars(3); say('💰 Schatz gefunden! +3 ⭐', 2600); fx.burst(SHIP.chest.x, 3.4, SHIP.chest.z, 40, [BI.C.gold, BI.C.white, BI.C.orange], 7, 1.6, 30, 9);
  }
  const TRICKS = [['sit', 'Sitz', 1.7], ['paw', 'Pfötchen', 1.9], ['roll', 'Rolle', 1.1], ['beg', 'Männchen', 1.9], ['flip', 'Salto', 1.0]];
  function doPunch() {
    if (state !== 'play' || P.veh || build.active || shopOpen || rs.ui || wardOpen || sl.t >= 0 || P.punchT > 0) return;
    fun.setDance(false); const T = fun.nearTree(); if (T) P.h = Math.atan2(T.x - P.x, T.z - P.z); P.punchT = .4; P.punchHit = false;
  }
  function toggleEgo() {
    if (!P.veh) { say('📷 Ego-Kamera gibt es im Fahrzeug', 1600); return; }
    cam.ego = !cam.ego; cam.egoOff = 0; $('bCam').classList.toggle('on', cam.ego); if (!cam.ego && P.veh.spec.open) char.group.visible = true;
  }
  function doFun(k) {
    if (state !== 'play' || rs.ui || sl.t >= 0 || wardOpen || kids.busy() || parentOpen) return;
    if (k === 'home') { goHome(); return; }
    if (k === 'schluessel') { schluessel.fun(k); return; }
    if (k === 'angeln' || k === 'kescher' || k === 'buddeln' || k === 'sammelbuch') { sammeln.fun(k); return; }
    if (k === 'deko') { basteln.show(); return; }
    if (k === 'games') { openGames(); return; }
    if (k === 'pap') { togglePap(); return; } if (k === 'photo') { kids.photo(); return; } if (k === 'music' || k === 'paint') { kids.show(k); return; } if (k === 'album') { kids.show('album'); return; } if (k === 'fotos') { kids.show('photos'); return; } if (k === 'feed' || k === 'stroke') { if (!farm.care(k)) kids.care(k); return; } if (k === 'tierbuch') { farm.openBook(); return; } if (k === 'guide') { openGuide(); return; }
    save.use = save.use || {}; save.use[k] = (save.use[k] || 0) + 1; saveT = 1.5; { const SK = { dance: 'dance', bubbles: 'bubble', xxl: 'bubble' }; if (SK[k]) kids.earn(SK[k]); }
    if (k === 'rcfetch') { for (const q of vehicles) if (q.spec.remote && Math.hypot(P.x - q.x, P.z - q.z) > 12) spawnRC(false, q.type); }
    else if (k === 'cannon') { if (onDeck()) { SHIP.cannons.forEach((c, i) => fun.cannon(c, i * .18)); say('💥 Feuer frei!', 1200); } }
    else if (k === 'ahoi') { A.arr(); P.wave = 1.6; pap.wiggle = 1; say('🏴‍☠️ Ahoi, Käpt\'n ' + heroName() + '!', 1800); fx.burst(P.x, 2.6, P.z, 10, [BI.C.gold, BI.C.white, BI.C.red], 3, 1.2, 30, -1); }
    else if (k === 'trick') {
      if (pup.mode === 'home') setPetHome(false); /* Tier-Aktion holt das Tier automatisch aus dem Zuhause */ if (pup.trick && pup.trick.idle) { pup.trick = null; pup.d.reset(); } if (pup.trick || pup.mode === 'fetch') return; const T = TRICKS[pup.trickIdx % TRICKS.length]; pup.trickIdx++; pup.mode = 'follow'; pup.trick = { name: T[0], t: 0, dur: T[2] }; A.bark(); say('🐶 ' + pup.name + ' macht ' + T[1] + '!', 1600); fx.burst(pup.x, 1.4, pup.z, 6, [BI.C.pink, BI.C.gold], 2, 1, 30, -1);
      if (++pup.tricksDone % TRICKS.length === 0) { addStars(2); A.star(); say('🏅 Trick-Meister! Alle Tricks geschafft! +2 ⭐', 2600); }
    }
    else if (k === 'fetch') {
      if (pup.mode === 'home') setPetHome(false); /* Tier-Aktion holt das Tier automatisch aus dem Zuhause */ if (pup.trick && pup.trick.idle) { pup.trick = null; pup.d.reset(); } if (pup.mode === 'fetch' || pup.trick) return; let bl = fun.balls[fun.balls.length - 1]; if (!bl) { fun.ball(); bl = fun.balls[fun.balls.length - 1]; }
      bl.vx = Math.sin(P.h) * 11; bl.vz = Math.cos(P.h) * 11; bl.vy = 5; bl.cd = .5; pup.fetch = { ball: bl, phase: 'go', t: 0 }; pup.mode = 'fetch'; A.kick(); say('🎾 Hol den Ball, ' + pup.name + '!', 1800);
    }
    else if (k === 'dance') { if (P.veh) { say('🕺 Zum Tanzen erst aussteigen', 1600); return; } if (build.active) return; fun.setDance(!fun.dancing); }
    else if (k === 'punch') doPunch();
    else if (k === 'bubbles') fun.bubbles();
    else if (k === 'xxl') fun.xxl();
    else if (k === 'bark') { pup.bark = .6; A.bark(); say('🐶 Wuff!', 900); fx.burst(pup.x, 1.4, pup.z, 5, [BI.C.pink, BI.C.gold], 2, 1, 32, -1); for (const n of npcs) if (Math.hypot(n.x - pup.x, n.z - pup.z) < 12) { n.hop = .6; n.wave = 2; } }
    else if (k === 'search') {
      if (pup.mode === 'home') setPetHome(false); /* Tier-Aktion holt das Tier automatisch aus dem Zuhause */ if (pup.trick && pup.trick.idle) { pup.trick = null; pup.d.reset(); } if (pup.trick || pup.mode === 'fetch') return;
      if (pup.cd > 0) { say('🐶 ' + pup.name + ' verschnauft kurz …', 1200); return; }
      const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z; let best = null, bd = 1e9; for (const s of stars) if (s.on) { const d = Math.hypot(s.x - px, s.z - pz); if (d < bd) { bd = d; best = s; } }
      if (best) { pup.star = best; pup.mode = 'search'; A.bark(); pup.bark = .3; say('🐶 ' + pup.name + ', such den Stern! 🔎', 1800); }
    }
    else if (k === 'express') express.show(); else if (k === 'gadgets') gadgets.show(); else if (k === 'meta') meta.show(); else if (k === 'pack') pack.show(); else if (k === 'gum') fun.gum(); else if (k === 'ball') fun.ball(); else if (k === 'fireworks') fun.fireworks(); else if (k === 'balloons') fun.balloons();
  }
  /* Schnellmenü: zeigt nur die 6 passendsten Aktionen (je nach Lage + was oft benutzt wird), „Mehr“ zeigt alle */
  const ACTIONS = [
    { k: 'schluessel', icon: '🗝️', name: 'Lichtzauber (Laternen)', key: '' },
    { k: 'angeln', icon: '🎣', name: 'Angeln', key: '' }, { k: 'kescher', icon: '🥅', name: 'Käfer fangen', key: '' }, { k: 'buddeln', icon: '⛏️', name: 'Buddeln', key: '' }, { k: 'sammelbuch', icon: '📖', name: 'Sammelbuch', key: '' }, { k: 'deko', icon: '🛠️', name: 'Basteln & Deko', key: '' },
    { k: 'punch', icon: '👊', name: 'Baum hauen', key: '6' }, { k: 'rcfetch', icon: '🏎️', name: 'RC-Auto holen', key: '' }, { k: 'dance', icon: '🕺', name: 'Tanzen', key: '1' },
    { k: 'express', icon: '🎭', name: 'Emotes & Chat', key: '' }, { k: 'gadgets', icon: '🚀', name: 'Gadgets', key: '' }, { k: 'pack', icon: '🎒', name: 'Rucksack', key: '' }, { k: 'meta', icon: '📅', name: 'Aufgaben & Haustiere', key: '' }, { k: 'bubbles', icon: '🫧', name: 'Blasen', key: '9' }, { k: 'balloons', icon: '🎈', name: 'Ballons', key: '5' }, { k: 'gum', icon: '🍬', name: 'Kaugummi', key: '2' },
    { k: 'fireworks', icon: '🎆', name: 'Feuerwerk', key: '4' }, { k: 'ball', icon: '⚽', name: 'Ball', key: '3' }, { k: 'search', icon: '🔎', name: 'Such!', key: '8' },
    { k: 'xxl', icon: '🔮', name: 'XXL-Blase', key: '0' }, { k: 'bark', icon: '🐶', name: 'Wuff!', key: '7' },
    { k: 'home', icon: '🏠', name: 'Nach Hause', key: '' }, { k: 'pap', icon: '🎈', name: 'Pappnase an/aus', key: '' }, { k: 'games', icon: '🎮', name: 'Spiele', key: '' }, { k: 'photo', icon: '📸', name: 'Foto', key: '' }, { k: 'music', icon: '🎹', name: 'Musik', key: '' }, { k: 'paint', icon: '🎨', name: 'Malen', key: '' }, { k: 'feed', icon: '🦴', name: 'Füttern', key: '' }, { k: 'stroke', icon: '🤗', name: 'Streicheln', key: '' }, { k: 'album', icon: '🏅', name: 'Album', key: '' }, { k: 'guide', icon: '🧭', name: 'Wohin?', key: '' }, { k: 'tierbuch', icon: '📖', name: 'Tierbuch', key: '' }, { k: 'fotos', icon: '🖼️', name: 'Fotoalbum', key: '' }, { k: 'cannon', icon: '💥', name: 'Kanone', key: '' }, { k: 'ahoi', icon: '🏴‍☠️', name: 'Ahoi!', key: '' }, { k: 'trick', icon: '🐾', name: 'Trick', key: '' }, { k: 'fetch', icon: '🎾', name: 'Apport', key: '' }
  ];
  const QUICK_TABS = [['suggested', 'Für dich'], ['play', 'Spielen'], ['create', 'Kreativ'], ['travel', 'Unterwegs'], ['pets', 'Tiere']];
  const QUICK_GROUPS = {
    play: new Set(['schluessel', 'angeln', 'kescher', 'buddeln', 'dance', 'bubbles', 'balloons', 'gum', 'fireworks', 'ball', 'xxl', 'games', 'cannon', 'pap']),
    create: new Set(['sammelbuch', 'deko', 'express', 'gadgets', 'photo', 'music', 'paint', 'album', 'fotos']),
    travel: new Set(['punch', 'rcfetch', 'pack', 'meta', 'home', 'guide', 'ahoi']),
    pets: new Set(['search', 'bark', 'feed', 'stroke', 'tierbuch', 'trick', 'fetch'])
  };
  let quickGroup = 'suggested';
  const onFoot = () => !P.veh || P.veh.spec.remote;
  function avail(a) {
    if (a.k === 'punch') return onFoot() && !!fun.nearTree();
    if (a.k === 'dance' || a.k === 'xxl') return onFoot();
    if (a.k === 'rcfetch') return !(P.veh && P.veh.spec.remote) && vehicles.some(q => q.spec.remote && Math.hypot(P.x - q.x, P.z - q.z) > 12);
    if (a.k === 'cannon') return onFoot() && onDeck();
    if (a.k === 'schluessel') return onFoot() && Math.hypot(P.x - BI.SCHLUESSEL.x, P.z - BI.SCHLUESSEL.z) < BI.SCHLUESSEL.R + 6;
    if (a.k === 'angeln') return onFoot() && sammeln.canFish(); if (a.k === 'buddeln') return onFoot() && sammeln.canDig(); if (a.k === 'kescher') return onFoot();
    if (a.k === 'ahoi' || a.k === 'fetch' || a.k === 'deko') return onFoot();
    if (a.k === 'home') return !P.veh;
    if (a.k === 'music' || a.k === 'paint' || a.k === 'feed' || a.k === 'stroke') return onFoot();
    return true;
  }
  const Hm = () => (Math.hypot(P.x - (FB.x0 + FB.x1) / 2, P.z - FB.zB) > 40 ? 9 : 0) + (night > .6 ? 30 : 0);
  function score(a) {
    const base = { schluessel: Math.hypot(P.x - BI.SCHLUESSEL.x, P.z - BI.SCHLUESSEL.z) < BI.SCHLUESSEL.R + 6 ? 90 : 0, angeln: sammeln.canFish() ? 70 : 0, kescher: 24, buddeln: sammeln.canDig() ? 60 : 0, sammelbuch: 21, deko: 16 + (basteln.bagN() ? 30 : 0), pack: 27, meta: 26, express: 28, gadgets: 22, punch: 0, rcfetch: 120, dance: 30, bubbles: 26, balloons: 22, gum: 20, fireworks: 20 + (night > .5 ? 25 : 0), ball: 18, search: 14 + (mission ? 0 : 25), xxl: 12, bark: 10, home: Hm(), games: 24, photo: 17, music: 15, paint: 12, feed: 13, stroke: 9, album: 6, fotos: 5, guide: 8, tierbuch: 7, cannon: 160, ahoi: 11 + (onDeck() ? 90 : 0), trick: 15, fetch: 13 + (fun.balls.length ? 25 : 0) };
    return (base[a.k] || 0) + (a.k === 'punch' ? 200 : 0) + Math.min((save.use || {})[a.k] || 0, 15) * 1.5;
  }
  function renderQuick() {
    const bar = $('funBar'), available = ACTIONS.filter(avail);
    const shown = quickGroup === 'suggested' ? available.sort((a, b) => score(b) - score(a)).slice(0, 6) : available.filter(a => QUICK_GROUPS[quickGroup].has(a.k));
    const title = document.createElement('div'); title.className = 'quick-title'; title.textContent = '🎉 Schnellaktionen';
    const tabs = document.createElement('div'); tabs.className = 'quick-tabs'; tabs.setAttribute('aria-label', 'Aktionen wählen');
    for (const [key, label] of QUICK_TABS) {
      const tab = document.createElement('button'); tab.type = 'button'; tab.dataset.group = key; tab.textContent = label;
      tab.className = key === quickGroup ? 'sel' : ''; tab.setAttribute('aria-pressed', String(key === quickGroup));
      tab.onclick = () => { quickGroup = key; renderQuick(); bar.querySelector('[data-group="' + key + '"]').focus({ preventScroll: true }); };
      tabs.appendChild(tab);
    }
    const grid = document.createElement('div'); grid.className = 'quick-grid';
    for (const a of shown) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fb'; b.dataset.k = a.k; b.setAttribute('aria-label', a.name);
      b.innerHTML = '<span class="fun-icon">' + a.icon + '</span><small>' + a.name + '</small>' + (a.key ? '<i class="kbd kb">' + a.key + '</i>' : '');
      b.onclick = () => { doFun(a.k); closeHudMenus(); }; grid.appendChild(b);
    }
    bar.replaceChildren(title, tabs, grid);
  }
  function closeQuick() { $('funBar').hidden = true; $('bFun').classList.remove('on'); $('bFun').setAttribute('aria-expanded', 'false'); }
  function closeHudMenus() {
    closeQuick(); $('toolPanel').hidden = true; $('leftExtra').hidden = true;
    for (const id of ['bTools', 'bMore']) { $(id).classList.remove('on'); $(id).setAttribute('aria-expanded', 'false'); }
    document.body.classList.remove('hud-tools-open');
  }
  $('bTools').addEventListener('click', () => {
    const open = $('toolPanel').hidden; closeHudMenus(); if (!open) return;
    $('toolPanel').hidden = false; $('bTools').classList.add('on'); $('bTools').setAttribute('aria-expanded', 'true'); document.body.classList.add('hud-tools-open');
  });
  $('bMore').addEventListener('click', () => {
    const open = $('leftExtra').hidden; closeHudMenus(); if (!open) return;
    $('leftExtra').hidden = false; $('bMore').classList.add('on'); $('bMore').setAttribute('aria-expanded', 'true');
  });
  $('toolPanel').addEventListener('click', e => { if (e.target.closest('button')) closeHudMenus(); });
  $('leftExtra').addEventListener('click', e => { if (e.target.closest('button')) closeHudMenus(); });
  $('bLog').addEventListener('click', closeHudMenus);
  $('bPack').addEventListener('click', ev => { ev.stopPropagation(); closeHudMenus(); A.resume(); pack.toggle(); });
  $('bFun').addEventListener('click', () => {
    const open = $('funBar').hidden; closeHudMenus(); if (!open) return;
    quickGroup = 'suggested'; renderQuick(); $('funBar').hidden = false; $('bFun').classList.add('on'); $('bFun').setAttribute('aria-expanded', 'true');
  });
  $('bCam').addEventListener('click', toggleEgo);
  let preBuild = null, tab = 0, clearT = 0, voxTab = null, lastVC = -1;
  const tabList = () => { const L = []; if (vox.inBauland()) for (const g of BI.VOX_GROUPS) L.push({ icon: g.icon, name: g.name, vox: g.id }); build.TABS.forEach((tb, i) => L.push({ icon: tb.icon, name: tb.name, part: i })); return L; };
  const buildPlace = () => voxTab ? vox.place() : build.place(), buildRemove = () => voxTab ? vox.remove() : build.remove(), buildUndo = () => voxTab ? vox.undo() : build.undo();
  function updateBuildCount() { const e = $('bCount'); if (e) e.textContent = voxTab ? '🧱 ' + vox.count + ' / ' + vox.MAXV : '🏠 ' + build.count + ' Teile'; }
  function renderBuild() {
    const L = tabList(); if (tab >= L.length || tab < 0) tab = 0; const cur = L[tab]; voxTab = cur.vox || null;
    if (voxTab && !vox.active) vox.enter(P.x, P.z, P.h); else if (!voxTab && vox.active) vox.exit(); build.hidden = !!voxTab; $('buildPanel').classList.toggle('vox', !!voxTab);
    const tabs = $('bTabs'); tabs.innerHTML = '';
    L.forEach((tb, i) => { const b = document.createElement('button'); b.className = 'bt' + (i === tab ? ' sel' : ''); b.textContent = tb.icon + ' ' + tb.name; b.onclick = () => { tab = i; renderBuild(); }; tabs.appendChild(b); });
    const items = $('bItems'); items.innerHTML = '';
    if (voxTab) vox.TYPES.forEach((ty, i) => { if (ty.g !== voxTab) return; const b = BI.Thumb.button('bi' + (i === vox.sel ? ' sel' : ''), ty.icon, ty.name); BI.Thumb.attach(b, 'v|' + i, () => BI.Thumb.render(vox.thumbMesh(i), null, .62, .4)); b.onclick = () => { vox.setType(i); A.pop(); renderBuild(); }; items.appendChild(b); });
    else Object.entries(build.CAT).forEach(([id, c]) => { if (c.tab !== cur.part) return; const b = BI.Thumb.button('bi' + (id === build.sel ? ' sel' : ''), c.icon, c.name); BI.Thumb.attach(b, 'b|' + id, () => BI.Thumb.render(build.thumbMesh(id), null, .55, .42)); b.onclick = () => { build.setType(id); renderBuild(); }; items.appendChild(b); });
    BI.Thumb.load(items);
    const cols = $('bColors'); cols.innerHTML = '';
    if (!voxTab) build.PAL.forEach((c, i) => { const b = document.createElement('button'); b.className = 'sw sm' + (i === build.color ? ' sel' : ''); b.style.background = hexc(c); b.setAttribute('aria-label', 'Farbe ' + (i + 1)); b.onclick = () => { build.color = i; renderBuild(); }; cols.appendChild(b); });
    updateBuildCount();
  }
  const hexc = c => '#' + c.toString(16).padStart(6, '0');
  function toggleBuild() {
    if (state !== 'play' || rs.ui || sl.t >= 0 || wardOpen) return;
    if (build.active) { exitBuild(); return; }
    if (P.veh) { say('🏗️ Zum Bauen erst aussteigen', 1600); return; }
    fun.setDance(false); build.enter(P.x, P.z, P.h); preBuild = { pitch: cam.pitch, zoom: cam.zoom }; cam.pitch = .95; cam.zoom = 1.8; tab = 0;
    document.body.classList.add('building'); $('buildPanel').hidden = false; $('bBuild').classList.add('on'); renderBuild(); updateButtons(true);
    say(vox.inBauland() ? '🏗️ Tippe auf den Boden oder einen Block, wähle oben einen Block und drücke ✔ Bauen' : (isTouch() ? '🏗️ Tippe auf den Boden, wähle ein Teil und drücke ✔ Bauen' : '🏗️ Klicke auf den Boden, wähle ein Teil und drücke G oder ✔ Bauen'), 4600);
  }
  function exitBuild() {
    build.exit(); vox.exit(); voxTab = null; build.hidden = false; document.body.classList.remove('building'); $('buildPanel').hidden = true; $('bBuild').classList.remove('on');
    if (preBuild) { cam.pitch = preBuild.pitch; cam.zoom = preBuild.zoom; } updateButtons(true);
  }
  $('bBuild').addEventListener('click', toggleBuild); $('bClose').addEventListener('click', exitBuild);
  $('bRot').addEventListener('click', () => { if (!voxTab) { build.rotate(); A.pop(); } }); $('bPlace').addEventListener('click', () => buildPlace()); $('bDel').addEventListener('click', () => buildRemove()); $('bUndo').addEventListener('click', () => buildUndo());
  $('bUp').addEventListener('click', () => vox.shift(1)); $('bDn').addEventListener('click', () => vox.shift(-1));
  $('bClear').addEventListener('click', () => { if (performance.now() - clearT < 3000) { if (voxTab) vox.clearAll(); else build.clearAll(); clearT = 0; say('🧹 Alles weggeräumt', 1600); updateBuildCount(); } else { clearT = performance.now(); say(voxTab ? 'Nochmal drücken: ALLE Blöcke wegräumen?' : 'Nochmal drücken: ALLES wegräumen?', 2800); } });
  document.addEventListener('bunteinsel:languagechange', () => { try { refreshPickers(); } catch (e) { } });
  const pickers = [], refreshPickers = () => { for (const f of pickers) f(); $('hello').textContent = 'Hallo ' + heroName() + '! ♥'; { /* Lust aufs Wiederkommen: Tagesgeschenk und Serie direkt im Menü zeigen */
    const dk = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), D = save.daily || {}, today = D.d === dk(new Date()), live = today || D.d === dk(new Date(Date.now() - 864e5)), n = live ? D.s | 0 : 0, sm = document.createElement('small');
    sm.style.cssText = 'display:block;font-size:.78em;margin-top:2px'; const en = window.BunteInselI18n && BunteInselI18n.language === 'en'; sm.setAttribute('data-bi-i18n-skip', '');
    sm.textContent = en ? (!today ? '🎁 Your daily gift is waiting' + (n ? ' · 🔥 ' + n + ' days in a row!' : '!') : '🔥 ' + n + (n === 1 ? ' day' : ' days') + ' in a row · another gift tomorrow!') : !today ? '🎁 Heute wartet dein Tagesgeschenk' + (n ? ' · 🔥 ' + n + ' Tage in Folge!' : '!') : '🔥 ' + n + (n === 1 ? ' Tag' : ' Tage') + ' in Folge · morgen wartet das nächste Geschenk!'; $('hello').appendChild(sm); } for (const i of document.querySelectorAll('.pn')) if (i !== document.activeElement) i.value = save.pname || ''; };
  function setPet(kind) {
    const def = BI.PETS.find(q => q.id === kind) || BI.PETS[0], g = pup.d.group, was = g.parent; freeObj(g); pup.d = BI.makePet(def.id); pup.name = def.name; pup.trick = null; if (was) scene.add(pup.d.group); pup.d.group.position.set(pup.x, 0, pup.z);
    save.pet = def.id; persist();
  }
  /* ---------- Charakter-Studio (wie bei den Sims): Figuren-Plätze, Vorlagen, Körper, Gesicht, Augen, Haare, Bart, Kleidung, Schuhe, Zubehör, Hüte ---------- */
  const clone = o => JSON.parse(JSON.stringify(o || {})), MAXCH = 6;
  function snapChar(n) { return { n: n != null ? n : (save.pname || ''), hero: save.hero, cu: clone(save.cu), shirt: save.shirt | 0, hat: save.hat | 0, eq: clone(save.equip) }; }
  function ensureChars() { if (!Array.isArray(save.chars) || !save.chars.length) { save.chars = [snapChar(save.pname || '')]; save.cur = 0; } if (save.cur == null || !save.chars[save.cur]) save.cur = 0; return save.chars; }
  function syncChar() { if (Array.isArray(save.chars) && save.chars[save.cur]) { const c = save.chars[save.cur]; c.n = save.pname || ''; c.hero = save.hero; c.cu = clone(save.cu); c.shirt = save.shirt | 0; c.hat = save.hat | 0; c.eq = clone(save.equip); } }
  function applyChar(i) { const c = ensureChars()[i]; if (!c) return; syncChar(); save.cur = i; save.hero = c.hero || 'custom'; save.cu = clone(c.cu); save.shirt = c.shirt | 0; save.hat = c.hat | 0; save.equip = Object.assign({ hat: 'none', glasses: false, pack: false, teddy: false }, clone(c.eq)); save.pname = c.n || ''; persist(); buildChar(); refreshPickers(); }
  function buildHeroPicker(box) {
    box.innerHTML = '<div class="lab">Wie heißt du?</div><input class="pn" maxlength="12" placeholder="Dein Name" autocomplete="off"><div class="heroPreview"><img alt="Vorschau deines Charakters"><span>Dein Charakter</span></div><div class="ctabs"></div><div class="cbody"></div><div class="cact"></div>';
    const pnI = box.querySelector('.pn'), tabsEl = box.querySelector('.ctabs'), body = box.querySelector('.cbody'), actEl = box.querySelector('.cact'), previewImg = box.querySelector('.heroPreview img'), syncs = [], panels = [];
    const updateHeroPreview = () => { if (!previewImg || !BI.Thumb) return; const o = charOpts({ hero: save.hero || 'custom', cu: save.cu || {}, shirt: save.shirt | 0, hat: save.hat | 0, eq: save.equip || {} }, ''); /* gleiche Sachen wie die echte Figur (gekauftes Zubehör) */ const url = BI.Thumb.render(BI.makeChar(o).group, [-.05, 2.0], .38, .12); if (url) previewImg.src = url; };
    pnI.value = save.pname || ''; updateHeroPreview(); pnI.addEventListener('change', () => { save.pname = pnI.value.replace(/[<>&]/g, '').trim().slice(0, 12); persist(); buildChar(); refreshPickers(); A.pop(); });
    const hex = c => '#' + c.toString(16).padStart(6, '0'), cu = () => save.cu || (save.cu = {}), CO = BI.CUO;
    const edit = fn => { if (save.hero !== 'custom') { const r = BI.presetToCu(BI.heroById(save.hero).o); save.hero = 'custom'; save.cu = r.cu; save.shirt = r.shirt; save.hat = r.hat; } fn(); persist(); buildChar(); refreshPickers(); updateHeroPreview(); A.pop(); if (state === 'play') kids.earn('studio'); };
    const panel = () => { const d = document.createElement('div'); d.hidden = true; body.appendChild(d); panels.push(d); return d; };
    const lab = (p, t) => { const d = document.createElement('div'); d.className = 'lab'; d.textContent = t; p.appendChild(d); };
    /* eine Reihe Knöpfe: n Stück, mk(i) baut den Knopf, get() = aktuelle Wahl, set(i) ändert */
    const row = (p, title, n, mk, get, set) => { lab(p, title); const r = document.createElement('div'); r.className = 'row'; p.appendChild(r); const bs = []; for (let i = 0; i < n; i++) { const b = mk(i); b.onclick = () => edit(() => set(i)); r.appendChild(b); bs.push(b); } syncs.push(() => bs.forEach((b, i) => b.classList.toggle('sel', save.hero === 'custom' && i === get()))); };
    const sw = arr => i => { const b = document.createElement('button'); b.className = 'sw'; if (!arr[i]) { b.style.background = '#fff'; b.textContent = '✖'; } else b.style.background = hex(arr[i]); b.setAttribute('aria-label', 'Farbe ' + (i + 1)); return b; };
    const ic = arr => i => { const b = document.createElement('button'); b.className = 'hat'; b.textContent = arr[i]; return b; };
    const lb = arr => i => { const b = document.createElement('button'); b.className = 'hat lbl'; const e = document.createElement('b'), s = document.createElement('small'); e.textContent = arr[i][0]; s.textContent = arr[i][1]; b.append(e, s); return b; };
    const num = (k, d) => () => cu()[k] == null ? d : cu()[k] | 0;
    /* Vorschaubilder statt Emoji: kleine 3D-Bilder (js/thumbs.js), neutrale Figur, nur das jeweilige Teil ändert sich */
    const bustEl = ico => { const w = document.createElement('span'), im = document.createElement('img'); w.className = 'tw'; w.textContent = ico; im.alt = ''; w.appendChild(im); return w; };
    const bustThumb = (hero, cuv, shirt, hat, eq) => () => BI.Thumb.render(BI.makeChar(charOpts({ hero, cu: cuv || {}, shirt: shirt | 0, hat: hat | 0, eq: eq || {} }, '')).group, [.95, 1.95]);
    const TH_BASE = { skin: 1, hair: 2, style: 11, eye: 0, mouth: 1, pants: 0, hgt: 2, age: 2, build: 1, shoe: 0 }, REG = { full: [-.05, 2.0], head: [1.3, 1.95], hat: [1.3, 2.25], torso: [.55, 1.45], legs: [-.05, .98], feet: [-.05, .42] };
    const thumb = (over, reg, extra, az) => () => { const l = Object.assign({ hero: 'custom', cu: Object.assign({}, TH_BASE, over), shirt: 4, hat: 0, eq: {} }, extra); return BI.Thumb.render(BI.makeChar(charOpts(l, '')).group, REG[reg], az); };
    const tb = (key, arr, reg) => i => { const b = BI.Thumb.button('hat lbl', arr[i][0], arr[i][1]); BI.Thumb.attach(b, 'c|' + key + '|' + i, thumb({ [key]: i }, reg)); return b; };
    const ti = (key, arr, reg) => i => { const b = BI.Thumb.button('hat', arr[i]); BI.Thumb.attach(b, 'c|' + key + '|' + i, thumb({ [key]: i }, reg)); return b; };
    const t2 = (key, icons, reg) => i => { const b = BI.Thumb.button('hat', icons[i]); BI.Thumb.attach(b, 'c|' + key + '|' + i, thumb({ [key]: i }, reg)); return b; };
    // Reiter 0: Meine Figuren + Vorlagen
    const slotsPanel = panel(); let armDel = -1;
    function renderSlots() {
      slotsPanel.innerHTML = ''; const ch = ensureChars(); lab(slotsPanel, '🧑‍🤝‍🧑 Meine Figuren (bis zu ' + MAXCH + ') – tippe eine an, um mit ihr zu spielen:'); const g = document.createElement('div'); g.className = 'hgrid'; slotsPanel.appendChild(g);
      ch.forEach((c, i) => { const h = BI.heroById(c.hero), ico = c.hero === 'custom' ? (BI.STYLE_ICONS[(c.cu && c.cu.style) | 0] || '🙂') : h.icon, b = document.createElement('button'); b.className = 'hc' + (i === save.cur ? ' sel' : ''); const e = bustEl(ico), s = document.createElement('span'); BI.Thumb.attach(b, 's|' + JSON.stringify([c.hero, c.cu, c.shirt, c.hat, c.eq]), bustThumb(c.hero, c.cu, c.shirt, c.hat, c.eq)); b.classList.add('th'); s.textContent = (i === save.cur ? '✔ ' : '') + (c.n || (c.hero === 'custom' ? 'Figur ' + (i + 1) : h.name)); b.append(e, s); b.onclick = () => { applyChar(i); A.pop(); renderSlots(); }; g.appendChild(b); });
      const bar = document.createElement('div'); bar.className = 'row'; slotsPanel.appendChild(bar); const mk = (t, fn, cls) => { const b = document.createElement('button'); b.className = 'pill' + (cls ? ' ' + cls : ''); b.textContent = t; b.onclick = fn; bar.appendChild(b); return b; };
      if (ch.length < MAXCH) { mk('➕ Neue Figur', () => { syncChar(); ch.push({ n: '', hero: 'custom', cu: Object.assign(BI.randomCu(), { acc: {} }), shirt: (Math.random() * BI.SHIRTS.length) | 0, hat: 0, eq: { hat: 'none', glasses: false, pack: false, teddy: false } }); applyChar(ch.length - 1); A.pop(); showTab(1); renderSlots(); }); mk('📄 Kopieren', () => { syncChar(); ch.push(Object.assign(clone(ch[save.cur]), { n: '' })); applyChar(ch.length - 1); A.pop(); renderSlots(); }); }
      if (ch.length > 1) mk(armDel === save.cur ? '❓ Wirklich löschen?' : '🗑️ Löschen', () => { if (armDel !== save.cur) { armDel = save.cur; renderSlots(); return; } const k = save.cur; armDel = -1; ch.splice(k, 1); applyChar(Math.max(0, k - 1)); A.pop(); renderSlots(); }, armDel === save.cur ? 'warn' : '');
      lab(slotsPanel, '⭐ Vorlagen – such dir eine aus und ändere danach alles, was du willst:'); const g2 = document.createElement('div'); g2.className = 'hgrid'; slotsPanel.appendChild(g2);
      BI.HEROES.forEach(h => { if (h.id === 'custom') return; const b = document.createElement('button'); b.className = 'hc' + (save.hero === h.id ? ' sel' : ''); b.dataset.id = h.id; const e = bustEl(h.icon), s = document.createElement('span'); BI.Thumb.attach(b, 'h|' + h.id, bustThumb(h.id, {}, 0, 0, {})); b.classList.add('th'); s.textContent = h.name; b.append(e, s); b.onclick = () => { save.hero = h.id; persist(); buildChar(); refreshPickers(); A.pop(); if ((h.id === 'oma' || h.id === 'opa') && !vehicles.some(q => q.type === 'rollator' && Math.hypot(q.x - P.x, q.z - P.z) < 12)) spawnRC(true, 'rollator'); renderSlots(); }; g2.appendChild(b); }); BI.Thumb.load(slotsPanel);
    }
    syncs.push(() => { if (!slotsPanel.hidden) renderSlots(); });
    // Reiter 1: Körper
    { const p = panel();
      row(p, '🎂 Alter', 4, tb('age', CO.age, 'full'), num('age', 2), i => cu().age = i);
      row(p, '📏 Größe', 5, tb('hgt', CO.hgt, 'full'), () => cu().hgt != null ? cu().hgt | 0 : [1, 2, 3][cu().size == null ? 1 : cu().size | 0], i => cu().hgt = i);
      row(p, '🏋️ Körperform', 4, tb('build', CO.build, 'full'), num('build', 1), i => cu().build = i);
      row(p, '🎨 Hautfarbe', BI.SKINS.length, sw(BI.SKINS), num('skin', 0), i => cu().skin = i); }
    // Reiter 2: Gesicht
    { const p = panel();
      row(p, '🔵 Gesichtsform', 4, tb('face', CO.face, 'head'), num('face', 0), i => cu().face = i);
      row(p, '👃 Nase', 4, tb('nose', CO.nose, 'head'), num('nose', 0), i => cu().nose = i);
      row(p, '😊 Mund', BI.MOUTHS.length, ti('mouth', BI.MOUTH_ICONS, 'head'), () => cu().mouth == null ? 1 : cu().mouth | 0, i => cu().mouth = i);
      row(p, '💄 Lippenfarbe', CO.lip.length, sw(CO.lip), num('lip', 0), i => cu().lip = i);
      row(p, '🌸 Bäckchen', 2, i => { const b = document.createElement('button'); b.className = 'hat'; b.textContent = i ? '😊' : '😐'; return b; }, () => cu().blush === 0 ? 0 : 1, i => cu().blush = i);
      row(p, '✨ Sommersprossen', 2, t2('fr', ['🚫', '🌟'], 'head'), num('fr', 0), i => cu().fr = i);
      row(p, '⚡ Narbe', 2, t2('scar', ['🚫', '⚡'], 'head'), num('scar', 0), i => cu().scar = i); }
    // Reiter 3: Augen
    { const p = panel();
      row(p, '👁️ Augenform', 5, tb('eyeS', CO.eyeS, 'head'), num('eyeS', 0), i => cu().eyeS = i);
      row(p, '🌈 Augenfarbe', BI.EYES.length, sw(BI.EYES), num('eye', 0), i => cu().eye = i);
      row(p, '🤨 Augenbrauen', 4, tb('brow', CO.brow, 'head'), num('brow', 1), i => cu().brow = i);
      row(p, '👓 Brille', 5, tb('glassT', CO.glassT, 'head'), num('glassT', 0), i => cu().glassT = i);
      row(p, '🎨 Brillenfarbe', CO.glassC.length, sw(CO.glassC), num('glassC', 0), i => cu().glassC = i); }
    // Reiter 4: Haare
    { const p = panel();
      row(p, '💇 Frisur', BI.STYLES.length, ti('style', BI.STYLE_ICONS, 'head'), num('style', 0), i => cu().style = i);
      row(p, '🌈 Haarfarbe', BI.HAIRS.length, sw(BI.HAIRS), num('hair', 0), i => cu().hair = i);
      row(p, '✨ Strähnen', BI.HAIRS.length + 1, i => sw([0].concat(BI.HAIRS))(i), num('hair2', 0), i => cu().hair2 = i); }
    // Reiter 5: Bart
    { const p = panel();
      row(p, '🧔 Bartform', 9, tb('beard', CO.beard, 'head'), num('beard', 0), i => cu().beard = i);
      row(p, '🎨 Bartfarbe (✖ = wie Haare)', CO.beardc.length, sw(CO.beardc), num('beardc', 0), i => cu().beardc = i); }
    // Reiter 6: Kleidung
    { const p = panel();
      row(p, '👕 Oberteil', 6, tb('ctype', CO.ctype, 'torso'), num('ctype', 0), i => cu().ctype = i);
      row(p, '💪 Ärmel', 3, tb('sleeve', CO.sleeve, 'torso'), num('sleeve', 0), i => cu().sleeve = i);
      row(p, '🎨 Oberteil-Farbe', BI.SHIRTS.length, sw(BI.SHIRTS), () => save.shirt | 0, i => save.shirt = i);
      row(p, '🧥 Schnitt', 3, t2('top', ['👕', '👗', '🧑‍🌾'], 'torso'), num('top', 0), i => cu().top = i);
      row(p, '👖 Hose / Rock', 4, tb('bot', CO.bot, 'legs'), num('bot', 0), i => cu().bot = i);
      row(p, '🎨 Hosen-Farbe', BI.PANTS.length, sw(BI.PANTS), num('pants', 0), i => cu().pants = i);
      row(p, '🦓 Streifen', 2, i => { const b = document.createElement('button'); b.className = 'hat'; b.textContent = i ? '〰️' : '🚫'; return b; }, num('stripe', 0), i => cu().stripe = i);
      row(p, '⭐ Aufdruck', BI.LOGOS.length, sw(BI.LOGOS), num('logo', 0), i => cu().logo = i);
      /* Outfits: Kleidung merken und per Tipp wieder anziehen (gelten für alle deine Figuren) */
      const OK = ['ctype', 'sleeve', 'top', 'bot', 'pants', 'stripe', 'logo', 'shoeT', 'shoe', 'ear', 'neck', 'band'], oRow = document.createElement('div'); let oArm = -1;
      lab(p, '👗 Meine Outfits (bis 6) – tippe zum Anziehen'); oRow.className = 'row'; p.appendChild(oRow);
      const renderOutfits = () => { oRow.innerHTML = ''; const L = save.outfits || (save.outfits = []);
        L.forEach((o, i) => { const b = document.createElement('button'); b.className = 'outf'; b.style.background = 'linear-gradient(135deg,' + hex(BI.SHIRTS[o.shirt | 0] || 0xffffff) + ' 50%,' + hex(BI.PANTS[(o.cu && o.cu.pants) | 0] || 0x444444) + ' 50%)'; b.textContent = i + 1; b.setAttribute('aria-label', 'Outfit ' + (i + 1) + ' anziehen');
          b.onclick = () => edit(() => { for (const k of OK) cu()[k] = (o.cu || {})[k] | 0; save.shirt = o.shirt | 0; renderOutfits(); });
          const x = document.createElement('span'); x.className = 'ox'; x.textContent = oArm === i ? '?' : '✖'; x.onclick = e => { e.stopPropagation(); if (oArm !== i) { oArm = i; renderOutfits(); return; } oArm = -1; L.splice(i, 1); persist(); A.pop(); renderOutfits(); }; b.appendChild(x); oRow.appendChild(b); });
        if (L.length < 6) { const a = document.createElement('button'); a.className = 'pill'; a.textContent = '💾 Outfit speichern'; a.onclick = () => { const o = { cu: {}, shirt: save.shirt | 0 }; for (const k of OK) o.cu[k] = cu()[k] | 0; L.push(o); persist(); A.pop(); say('👗 Outfit ' + L.length + ' gespeichert!', 1600); renderOutfits(); }; oRow.appendChild(a); }
        const r = document.createElement('button'); r.className = 'pill'; r.textContent = '🎲 Zufalls-Outfit'; r.onclick = () => edit(() => { const q = BI.randomCu(); for (const k of OK) cu()[k] = q[k] | 0; save.shirt = (Math.random() * BI.SHIRTS.length) | 0; }); oRow.appendChild(r); };
      syncs.push(renderOutfits); renderOutfits(); }
    // Reiter 7: Schuhe
    { const p = panel();
      row(p, '👟 Schuhart', 4, tb('shoeT', CO.shoeT, 'feet'), num('shoeT', 0), i => cu().shoeT = i);
      row(p, '🎨 Schuhfarbe', BI.SHOES.length, sw(BI.SHOES), num('shoe', 0), i => cu().shoe = i); }
    // Reiter 8: Zubehör
    { const p = panel();
      row(p, '👂 Ohrringe', 4, tb('ear', CO.ear, 'head'), num('ear', 0), i => cu().ear = i);
      row(p, '📿 Kette', CO.neck.length, sw(CO.neck), num('neck', 0), i => cu().neck = i);
      row(p, '🎀 Stirnband', CO.band.length, sw(CO.band), num('band', 0), i => cu().band = i);
      row(p, '📎 Haarspange', CO.clip.length, sw(CO.clip), num('clip', 0), i => cu().clip = i);
      row(p, '🦸 Maske', CO.mask.length, sw(CO.mask), num('mask', 0), i => cu().mask = i);
      row(p, '⌚ Uhr', 2, i => { const b = document.createElement('button'); b.className = 'hat'; b.textContent = i ? '⌚' : '🚫'; return b; }, num('watch', 0), i => cu().watch = i);
      lab(p, '🎒 Mehr (antippen = an/aus)'); const r = document.createElement('div'); r.className = 'row'; p.appendChild(r); const AC = [['pack', '🎒'], ['cape', '🦸'], ['wings', '🧚'], ['teddy', '🧸'], ['patch', '🏴‍☠️'], ['fox', '🦊'], ['rainbow', '🏳️‍🌈']], bs = [];
      for (const [k, e] of AC) { const b = BI.Thumb.button('hat', e); BI.Thumb.attach(b, 'c|acc|' + k, thumb({ acc: { [k]: true } }, 'full', null, 2.6)); b.onclick = () => edit(() => { const a = cu().acc || (cu().acc = {}); a[k] = !a[k]; }); r.appendChild(b); bs.push([k, b]); }
      syncs.push(() => bs.forEach(([k, b]) => b.classList.toggle('sel', save.hero === 'custom' && !!(cu().acc && cu().acc[k])))); }
    // Reiter 9: Hüte
    { const p = panel(); row(p, '🎩 Mütze / Hut', BI.HATS.length, i => { const b = BI.Thumb.button('hat', BI.HAT_ICONS[BI.HATS[i]]); BI.Thumb.attach(b, 'c|hat|' + i, thumb({}, 'hat', { hat: i })); return b; }, () => save.hat | 0, i => save.hat = i); }
    // Reiter 10: Haustier
    { const p = panel(); lab(p, '🐾 Mein Haustier'); const r = document.createElement('div'); r.className = 'row pets'; p.appendChild(r); const bs = [];
      BI.PETS.forEach(pt => { const b = BI.Thumb.button('pill', pt.icon, pt.name); BI.Thumb.attach(b, 'p|' + pt.id, () => BI.Thumb.render(BI.makePet(pt.id).group, null, .6)); b.onclick = () => { setPet(pt.id); refreshPickers(); A.pop(); }; r.appendChild(b); bs.push(b); });
      const hb = document.createElement('button'); hb.className = 'pill'; hb.onclick = () => { setPetHome(pup.mode !== 'home'); refreshPickers(); }; r.appendChild(hb);
      syncs.push(() => { bs.forEach((b, i) => { const q = BI.PETS[i]; b.hidden = (!!q.mascot && !(save.mascots || []).includes(q.id)) || (!!q.unlock && !(save.stk || []).includes(q.unlock)); b.classList.toggle('sel', q.id === save.pet); }); hb.textContent = save.petHome !== false ? '🐾 Mitnehmen' : '🏠 Zu Hause lassen'; }); }
    const TABS = ['🧑‍🤝‍🧑 Figuren', '🧍 Körper', '😀 Gesicht', '👀 Augen', '💇 Haare', '🧔 Bart', '👕 Kleidung', '👟 Schuhe', '💍 Zubehör', '🎩 Hüte', '🐾 Haustier'], tbs = []; let cur = 0;
    function showTab(i) { cur = i; box.classList.toggle('t0', i === 0); panels.forEach((d, k) => d.hidden = k !== i); tbs.forEach((b, k) => b.classList.toggle('sel', k === i)); if (i === 0) renderSlots(); BI.Thumb.load(panels[i]); }
    TABS.forEach((t, i) => { const b = document.createElement('button'); b.className = 'ctab'; { const sp = t.indexOf(' '), ti = document.createElement('span'), tl = document.createElement('span'); ti.className = 'ti'; ti.textContent = t.slice(0, sp); tl.textContent = t.slice(sp + 1); b.append(ti, tl); } b.onclick = () => { showTab(i); A.pop(); }; tabsEl.appendChild(b); tbs.push(b); });
    { const mk = (t, fn) => { const b = document.createElement('button'); b.className = 'pill'; b.textContent = t; b.onclick = fn; actEl.appendChild(b); };
      mk('🎲 Zufall', () => edit(() => { const r = BI.randomCu(); save.cu = Object.assign(r, { acc: (save.cu && save.cu.acc) || {} }); save.shirt = (Math.random() * BI.SHIRTS.length) | 0; }));
      mk('⟲', () => { cam.yaw -= .8; A.pop(); }); mk('⏯ Drehen', () => { orbitOff = !orbitOff; A.pop(); }); mk('⟳', () => { cam.yaw += .8; A.pop(); }); }
    showTab(0);
    pickers.push(() => { syncs.forEach(f => f()); });
    return { showTab };
  }
  buildHeroPicker($('heroPick')); const wardTabs = buildHeroPicker($('wardPick'));
  { const TC = ['#ff4f9a', '#ff8a1f', '#ffb800', '#4cd07d', '#2d8cff', '#9b6bff']; let li = 0; $('ttl').innerHTML = 'Bunte Insel'.split(' ').map((w, wi) => '<div class="w">' + [...w].map((ch, i) => '<span style="--i:' + (i + wi * 6) + ';color:' + TC[li++ % 6] + '">' + ch + '</span>').join('') + '</div>').join('<i></i>'); }
  const menuView = v => { for (const e of $('menu').querySelectorAll('[data-v]')) e.hidden = e.dataset.v !== v; $('menu').dataset.v = v; creating = v === 'hero'; $('menu').classList.toggle('creating', creating); if (creating) setTimeout(() => BI.Thumb.load($('heroPick')), 60); };
  /* ---------- Spielstände: 3 Plätze im Browser + Sicherungsdatei ---------- */
  const SLOT = BI.store.slot, slotName = s => { const i = BI.store.info(s); return i.has ? (i.pn || BI.heroById(i.hero).name) : 'Neu'; };
  function slotBarRefresh() { const i = BI.store.info(SLOT); $('slotBar').innerHTML = '<span>💾 Spielstand ' + SLOT + ' · ' + (i.has ? heroName() + ' · ⭐ ' + save.stars : 'Neu') + '</span><span>Wechseln ›</span>'; $('slotLab').textContent = '💾 Spielstand ' + SLOT + (saveOk ? '' : ' ⚠️ Speicher voll'); }
  function flushAll() { persist(); try { build.saveNow(); vox.saveNow(); } catch (e) { } }
  function saveNow(quiet) { flushAll(); slotBarRefresh(); if (!quiet) say(saveOk ? '💾 Gespeichert ✔ (Spielstand ' + SLOT + ')' : '⚠️ Speicher voll – lösche Fotos oder sichere in eine Datei', 2600); }
  function download(name, obj) {
    const txt = JSON.stringify(obj), blob = new Blob([txt], { type: 'application/json' });
    try { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'Bunte Insel Spielstand' }).catch(() => { }); return; } } catch (e) { }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function exportSlot(s) { if (s === SLOT) flushAll(); const d = BI.store.exportSlot(s); if (!d.data.save) return false; download('bunte-insel-spielstand-' + s + '.json', d); return true; }
  function switchSlot(n) { const m = BI.store.meta(); m.last = n; BI.store.setMeta(m); try { sessionStorage.setItem('bi_slot', String(n)); } catch (e) { } flushAll(); location.reload(); }
  let importTo = 0, armDel = 0; const slotMsg = t => { $('slotMsg').textContent = t || ''; };
  function renderSlots() {
    const box = $('slotList'); box.innerHTML = ''; if (SLOT) { /* aktuellen Stand erst sichern, damit die Karten stimmen */ flushAll(); }
    for (let s = 1; s <= 3; s++) {
      const i = BI.store.info(s), h = i.has ? BI.heroById(i.hero) : null, d = document.createElement('div'); d.className = 'slot' + (s === SLOT ? ' cur' : '');
      const when = i.ts ? new Date(i.ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : '';
      d.innerHTML = '<div class="sn">' + s + '</div><div class="sb"><b>' + (i.has ? h.icon + ' ' + h.name : '🆕 Neues Abenteuer') + '</b><small>' + (i.has ? '⭐ ' + i.stars + ' · 🏅 ' + i.stk + (when ? ' · ' + when : '') : 'Leer – hier startest du neu') + (s === SLOT ? ' · aktiv' : '') + '</small></div><div class="sa"></div>';
      const sa = d.querySelector('.sa'), mk = (t, cls, tt, fn) => { const b = document.createElement('button'); b.textContent = t; if (cls) b.className = cls; b.title = tt; b.setAttribute('aria-label', tt); b.onclick = fn; sa.appendChild(b); return b; };
      mk('▶', 'go', 'Spielen', () => { if (s === SLOT) menuView('home'); else switchSlot(s); });
      if (i.has) mk('📤', '', 'Sichern (Datei)', () => { slotMsg(exportSlot(s) ? '📤 Datei „bunte-insel-spielstand-' + s + '.json“ gespeichert' : 'Nichts zu sichern'); });
      mk('📥', '', 'Aus Datei laden', () => { importTo = s; $('slotFile').value = ''; $('slotFile').click(); });
      if (i.has) { const del = mk('🗑️', '', 'Löschen', () => { if (armDel === s) { armDel = 0; if (s === SLOT) BI.store.frozen = true; BI.store.clear(s); if (s === SLOT) { try { sessionStorage.setItem('bi_slot', String(s)); } catch (e) { } location.reload(); return; } slotMsg('🗑️ Spielstand ' + s + ' gelöscht'); renderSlots(); } else { armDel = s; del.classList.add('arm'); del.textContent = '❓'; slotMsg('Nochmal 🗑️ drücken zum Löschen'); setTimeout(() => { if (armDel === s) { armDel = 0; del.classList.remove('arm'); del.textContent = '🗑️'; } }, 3000); } }); }
      box.appendChild(d);
    }
  }
  $('slotFile').addEventListener('change', () => {
    const f = $('slotFile').files[0]; if (!f || !importTo) return; const s = importTo; importTo = 0; const rd = new FileReader();
    rd.onload = () => { let o = null; try { o = JSON.parse(rd.result); } catch (e) { } if (o && BI.store.importSlot(s, o)) { slotMsg('📥 Spielstand ' + s + ' geladen ✔'); if (s === SLOT) { try { sessionStorage.setItem('bi_slot', String(s)); } catch (e) { } setTimeout(() => location.reload(), 600); } else renderSlots(); } else slotMsg('⚠️ Das ist keine Bunte-Insel-Datei'); };
    rd.onerror = () => slotMsg('⚠️ Datei konnte nicht gelesen werden'); rd.readAsText(f);
  });
  $('slotBar').addEventListener('click', () => { slotMsg(''); renderSlots(); menuView('slots'); }); $('slotBack').addEventListener('click', () => menuView('home'));
  $('bSaveNow').addEventListener('click', () => saveNow()); $('bExport').addEventListener('click', () => { say(exportSlot(SLOT) ? '📤 Sicherungsdatei gespeichert' : 'Nichts zu sichern', 2200); });
  setInterval(() => { if (state !== 'menu') flushAll(); }, 20000);
  addEventListener('pagehide', () => { rememberSession(); flushAll(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll(); });
  slotBarRefresh();

  $('bHero').addEventListener('click', () => menuView('hero')); $('bHeroBack').addEventListener('click', () => { save.created = true; persist(); if (creatorFirst) { creatorFirst = false; $('bHeroBack').innerHTML = '<b>✔</b><span>Fertig</span>'; menuView('home'); startPlay(); return; } menuView('home'); slotBarRefresh(); });
  refreshPickers();

  /* ---------- Aktualisierung ---------- */
  const _p = {};
  function vehicleObstacles(x, z, r, self) {
    let hit = false;
    for (const o of vehicles) {
      if (o === self) continue;
      const reach = r + o.collisionReach;
      if (Math.abs(x - o.x) > reach || Math.abs(z - o.z) > reach) continue;
      for (const off of o.cols) {
        const cx = o.x + Math.sin(o.h) * off, cz = o.z + Math.cos(o.h) * off, dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), m = r + o.r;
        if (d < m && d > 1e-6) { x += dx / d * (m - d); z += dz / d * (m - d); hit = true; }
      }
    }
    _p.x = x; _p.z = z; _p.hit = hit; return _p;
  }
  function uiBusy() { return !!(themen.open || buch.open || gear.open || cheats.panelOpen || bugs.open || shopOpen || rs.ui || mpOpen || wardOpen || gamesOpen || guideOpen || parentOpen || kids.busy() || autoRadio.open || radio.open || garden.open || farm.bookOpen || kitchen.open || tycoon.open || room.open || schluessel.open || sammeln.open || basteln.open || camp.open || cinema.open || story.open || town.open || combat.panelOpen || pack.open || pack.tradeOpen() || park.busy() || pool.busy() || gebiete.busy() || bade.busy() || mplus.busy() || schwamm.busy() || raetsel.busy() || taschi.busy() || portale.busy() || innen.busy() || play.busy() || sl.t >= 0 || (gm && gm.k === 'hide' && gm.phase === 'count' && gm.it === selfId())); }
  function axes() {
    let jx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), jy = (keys.u ? 1 : 0) - (keys.d ? 1 : 0);
    jx += inp.sx; jy += inp.sy;
    if (goTo) { if (jx || jy || P.veh || uiBusy()) goTo = null; else { const dx = goTo.x - P.x, dz = goTo.z - P.z, d = Math.hypot(dx, dz), now = performance.now(); if (d < goTo.best - .15) { goTo.best = d; goTo.bt = now; } if (d < .8 || now - goTo.t > 12000 || now - goTo.bt > 1500) goTo = null; else { const fz = -Math.cos(cam.yaw), fx2 = -Math.sin(cam.yaw), wx = dx / d, wz = dz / d; jy = wx * fx2 + wz * fz; jx = wx * -fz + wz * fx2; jx *= .9; jy *= .9; } } }
    const l = Math.hypot(jx, jy); if (l > 1) { jx /= l; jy /= l; }
    if (uiBusy()) return [0, 0];
    if (l < .12) { jx = jy = 0; } return [jx, jy];
  }
  /* Einfache Lenkung 🚗 (Standard für Touch-Stick, Controller, Handy-Controller): Stick zeigt, WOHIN das Fahrzeug fahren soll – wie beim Laufen.
     Die Richtung bezieht sich auf die Kamera beim Antippen (festgehalten, damit die mitdrehende Kamera nicht im Kreis lenkt). Ganz nach hinten = rückwärts.
     Tastatur, Ego-Kamera, Flieger und save.drive === 'classic' lenken wie bisher (links/rechts = drehen, hoch/runter = Gas/Bremse). */
  const drv = { ref: null, rev: false };
  function driveAxes(v, jx, jy) {
    if (save.drive === 'classic' || keys.u || keys.d || keys.l || keys.r || cam.ego || v.spec.fly || v.spec.remote) { drv.ref = null; drv.rev = false; return [jx, jy]; }
    const m = Math.min(1, Math.hypot(jx, jy)); if (m < .12) { drv.ref = null; drv.rev = false; return [0, 0]; }
    if (drv.ref == null) drv.ref = cam.yaw;
    const fx_ = -Math.sin(drv.ref), fz_ = -Math.cos(drv.ref), wx = fx_ * jy - fz_ * jx, wz = fz_ * jy + fx_ * jx, want = Math.atan2(wx, wz);
    const d = BI.angDiff(v.h, want), ad = Math.abs(d);
    if (!drv.rev && ad > 2.55 && v.v > 3) return [0, -m]; /* erst bremsen, dann rückwärts */
    if (!drv.rev && ad > 2.55 && Math.abs(v.v) <= 3) drv.rev = true; else if (drv.rev && ad < 1.9) drv.rev = false;
    if (drv.rev) { const b = BI.angDiff(v.h + Math.PI, want); return [BI.clamp(b * 1.6, -1, 1), -m]; }
    return [BI.clamp(-d * 1.8, -1, 1), m * (ad > 1.3 ? .55 : ad > .6 ? .8 : 1)];
  }
  BI.driveAxes = driveAxes;
  let hitCool = 0, hornActive = false;
  function updatePlayer(dt) {
    const [jx, jy] = axes();
    if (inp.act && ride) { inp.act = false; endRide(); }
    if (inp.act) { inp.act = false; if (build.active) say('Beim Bauen: erst ✖ drücken', 1500); else if (cinema.open) cinema.close(); else if (tycoon.open) tycoon.close(); else if (story.open) story.close(); else if (shopOpen) closeShop(); else if (wardOpen) closeWard(); else if (rs.ui) { if (rs.ui !== 'play') closeRangeUi(); } else if (play.busy()) play.stop(); else if (park.busy()) park.act({ k: 'stop' }); else if (P.veh) { if (cinema.near()) cinema.show('drive'); else leave(); } else { const L = footNow(); if (L[0]) L[0].run(); } }
    if (inp.aux) { inp.aux = false; const v = P.veh; if (v && v.isTrain) trainDoors(); else if (v && v.spec.siren) { v.siren = !v.siren; A.pop(); } else if (!v) { const L = state === 'play' && !build.active && !shopOpen && !rs.ui && !wardOpen ? footNow() : []; if (L[1]) L[1].run(); } }
    if (rs.ui) { inp.jump = inp.aux = inp.hornEdge = false; return; }
    if (pool.busy() || gebiete.busy() || bade.busy() || mplus.busy() || schwamm.busy() || raetsel.busy() || innen.busy() || themen.busy()) { inp.jump = inp.aux = inp.hornEdge = false; return; }
    if (park.busy()) { if (inp.jump || inp.aux) park.stop(); inp.jump = inp.aux = inp.hornEdge = false; return; }
    if (play.busy()) { if (inp.jump || inp.aux) play.stop(); inp.jump = inp.aux = inp.hornEdge = false; return; }
    if (ride) { rideStep(); hitCool -= dt; return; }
    if (fun.dancing && (jx || jy || inp.jump || P.veh)) fun.setDance(false);
    if (P.veh) {
      const v = P.veh;
      if (v.isTrain) { train.update(dt, { thr: jy, turbo: inp.turbo }, fx); }
      else {
        const [sx_, sy_] = driveAxes(v, jx, jy, dt), sp = v.step(dt, { steer: sx_, thr: sy_, turbo: inp.turbo, climb: (inp.up ? 1 : 0) - (inp.down ? 1 : 0) }, W, fx);
        if (v.spec.stand) { v.walk = (v.walk || 0) + Math.abs(v.v) * dt * 1.6; char.pose(v.walk, Math.min(.9, Math.abs(v.v) / 9), false); char.armL.rotation.x = char.armR.rotation.x = -1.2; if (inp.turbo && v.turbo && Math.abs(v.v) > 12 && v.type === 'rollator') kids.earn('rollator'); }
        const o = v.spec.fly && v.y > 3 ? { hit: false } : vehicleObstacles(v.x, v.z, v.r * .9, v); if (o.hit) { const d = Math.hypot(o.x - v.x, o.z - v.z); v.x = o.x; v.z = o.z; v.v *= .7; if (d > .1 && hitCool <= 0) { hitCool = .4; A.bump(); } }
        if (sp > 6 && hitCool <= 0) { hitCool = .4; A.bump(); cam.shake = .4; }
        if (v.spec.mow) farm.mow(v, dt);
      }
      // Hupe
      const sp = v.spec;
      if (inp.horn && sp.water && !v.isTrain) { v.spray(dt, fx); A.water(true); } else A.water(false);
      if (inp.horn && sp.drake) v.breathe(dt, fx);
      if (inp.horn && !(sp.water) && !sp.bark && !sp.dino) { if (sp.horn === 'melody') { A.melody(); } else A.horn(sp.horn, true); hornActive = true; } else if (hornActive) { A.horn('car', false); hornActive = false; }
      if (inp.hornEdge) { inp.hornEdge = false; if (sp.dino && v.hop(fx)) A.boing && A.boing(); if (sp.bark) A.bark(); if (sp.horn !== 'melody' && !sp.water) fx.burst(v.x, 2.4, v.z, 4, [BI.C.white], 2, .5, 18, 0); }
      A.engine(sp.kind, clamp(Math.abs(v.v) / sp.max + (sp.fly && v.y > .5 ? .25 : 0), 0, 1.2), true);
      if (!v.isTrain && sp.siren) A.siren(sp.siren, v.siren); else A.siren('police', false);
      if (v.spec.remote) { // Jannis bleibt stehen und lenkt mit der Fernsteuerung
        P.speed = 0; P.h += BI.angDiff(P.h, Math.atan2(v.x - P.x, v.z - P.z)) * Math.min(1, dt * 6); const g = char.group; g.position.set(P.x, P.y, P.z); g.rotation.set(0, P.h, 0);
        char.pose(t * 1.5, 0, false); char.armR.rotation.x = -1.2 + Math.sin(t * 3) * .05; char.armR.rotation.z = -.1;
      } else { P.x = v.x; P.z = v.z; P.h = v.h; }
    } else {
      A.engine('car', 0, false); A.siren('police', false); A.water(false); if (hornActive) { A.horn('car', false); hornActive = false; }
      const sw = pool.inWater(P.x, P.z), sm = Math.hypot(inp.sx, inp.sy), kbd = keys.u || keys.d || keys.l || keys.r, running = !sw && (jx || jy) && (inp.turbo || (!kbd && sm > .92)), spd = (running ? 8.8 : 4.6) * (sw === 2 ? .55 : sw === 1 ? .8 : 1) * acc.swimMul(sw) * acc.speedMul() * gadgets.speedMul() * cheats.speedMul();
      let dx = 0, dz = 0;
      if (jx || jy) {
        const fx_ = -Math.sin(cam.yaw), fz_ = -Math.cos(cam.yaw), rx = -fz_, rz = fx_; // Blick- und rechte Richtung
        dx = fx_ * jy + rx * jx; dz = fz_ * jy + rz * jx; const l = Math.hypot(dx, dz) || 1; const m = Math.min(1, Math.hypot(jx, jy));
        P.h += BI.angDiff(P.h, Math.atan2(dx, dz)) * Math.min(1, dt * 14); dx = dx / l * spd * m; dz = dz / l * spd * m;
      }
      { const k = 1 - Math.exp(-(jx || jy ? 28 : 24) * dt); P.gx = (P.gx || 0) + (dx - (P.gx || 0)) * k; P.gz = (P.gz || 0) + (dz - (P.gz || 0)) * k; if (!jx && !jy && Math.hypot(P.gx, P.gz) < .25) P.gx = P.gz = 0; dx = P.gx; dz = P.gz; } /* weich anlaufen und auslaufen statt ruckartig */
      /* Bewegung in kurzen Schritten auflösen: so kann auch ein langer Frame keine Wand überspringen.
         Sprünge gehen weiter über niedrige Hindernisse, aber nicht durch Haus- oder Weltwände. */
      const moveX = dx * dt, moveZ = dz * dt, moveSteps = Math.max(1, Math.ceil(Math.hypot(moveX, moveZ) / .22));
      const moveAlt = P.y > .8 ? Math.min(P.y, 1.8) : undefined;
      for (let step = 0; step < moveSteps; step++) {
        const q = W.resolve(P.x + moveX / moveSteps, P.z + moveZ / moveSteps, .45, {}, moveAlt, false, true);
        if (W.stepWall(q.x, q.z, P.y) && !W.stepWall(P.x, P.z, P.y)) { if (!W.stepWall(q.x, P.z, P.y)) P.x = q.x; else if (!W.stepWall(P.x, q.z, P.y)) P.z = q.z; } /* zu hohe Stufe: nicht hineinlaufen, daran entlang gleiten */
        else { P.x = q.x; P.z = q.z; }
      }
      P.speed = Math.hypot(dx, dz); P.running = !!running;
      if (running && P.y < .1 && Math.random() < dt * 12) fx.burst(P.x - Math.sin(P.h) * .3, .12, P.z - Math.cos(P.h) * .3, 1, [BI.C.dust], 1.2, .4, 22, 2);
      const o = vehicleObstacles(P.x, P.z, .45, null); P.x = o.x; P.z = o.z;
      const vf = Math.max(vox.floorAt(P.x, P.z, P.y), atlantis.floor(P.x, P.z), W.floorAt(P.x, P.z, P.y), rainbow.floorAt(P.x, P.z, P.y)), pf = W.atlPit ? W.atlPit.floor(P.x, P.z) : null, gy = pf !== null ? pf : Math.max(W.groundY(P.x, P.z, P.y), obby.floorAt(P.x, P.z, P.y), vf);
      if (P.y <= gy + .05) { P.dj = false; P.coy = P.vy > .5 ? 0 : .12; } else if (P.coy > 0) P.coy -= dt; // Sprung kurz nach der Kante + vorgemerkter Sprung kurz vor der Landung
      if (P.jbuf > 0) P.jbuf -= dt;
      if (inp.jump) { inp.jump = false; P.jbuf = .14; }
      if (P.jbuf > 0) {
        if (cheats.fly()) { P.jbuf = 0; P.vy = 8.5; P.dj = false; A.jump(); }
        else if (P.coy > 0) { P.jbuf = P.coy = 0; P.vy = 7 * cheats.jumpMul() * (atlantis.gScale(P.x, P.z) < 1 ? 1.75 : 1); A.jump(); fx.burst(P.x, .2, P.z, 5, [BI.C.dust], 2, .5, 26, 3); }
        else if (!P.dj && P.y > gy + .05) { P.jbuf = 0; P.dj = true; gadgets.doubleJump(); if (atlantis.gScale(P.x, P.z) < 1) P.vy *= 1.75; } // Doppelsprung für alle: zweimal Springen drücken (auch im Lauf)
      }
      if (fun.ride) P.vy = P.y < 6 ? 2.2 : 0; else P.vy = Math.max(P.vy - 20 * dt * cheats.gravMul() * atlantis.gScale(P.x, P.z), P.softFall > 0 ? -5 : -14);
      gadgets.thrust(dt, inp.held || inp.up, gy);
      if (acc.glide() && P.vy < -2.6 && P.y > gy + .4 && !fun.ride) P.vy = -2.6; /* ☂️ Regenschirm: sanft herunterschweben */
      if (P.softFall > 0) P.softFall -= dt;
      P.y += P.vy * dt;
      if (P.y < gy) { if (vf === gy && gy - P.y > .05 && gy - P.y <= 1.1 && P.vy <= .5) { P.y = Math.min(gy, P.y + 11 * dt); P.vy = 0; } else P.y = gy; P.vy = 0; if (build.nearType(P.x, P.z, 'tramp', 1.7) || play.trampAt(P.x, P.z)) { P.vy = 11.5; A.boing(); fx.burst(P.x, .3, P.z, 6, [BI.C.blue, BI.C.white], 3, .6, 24, 6); } else { const bv = W.bade ? W.bade.bounce(P.x, P.z) : 0; if (bv) { P.vy = bv; bade.onBounce(bv); } else { const gs = gebiete.sprung(); if (gs) P.vy = gs; } }  }
      if (P.y <= gy + .02 && P.speed > .5 && Math.random() < dt * 10 && build.nearType(P.x, P.z, 'pool', 1.9)) { fx.burst(P.x, .3, P.z, 3, [BI.C.water], 2, .5, 24, 6); if (Math.random() < .2) A.splash(); }
      P.phase += dt * (6 + P.speed * 1.2); P.wave = Math.max(0, P.wave - dt);
      if (inp.hornEdge) {
        inp.hornEdge = false; P.wave = 1.4; A.hello(); pap.wiggle = 1; A.giggle(); fx.burst(P.x, 2.6, P.z, 6, [BI.C.pink, BI.C.gold], 2.2, 1.2, 36, -1.5);
        for (const n of npcs) if (Math.hypot(n.x - P.x, n.z - P.z) < 12) { n.hop = .6; n.wave = 2; }
        for (const a of animals) if (Math.hypot(a.x - P.x, a.z - P.z) < 12) { a.hop = .6; (a.k === 'cow' ? A.moo : A.baa)(); }
      }
      const g = char.group; g.position.set(P.x, P.y, P.z); g.rotation.y = P.h; g.rotation.x = running && P.y < .1 ? .14 : 0;
      if (P.punchT > 0) {
        P.punchT -= dt; const k = 1 - P.punchT / .4; if (!P.punchHit && k > .45) { P.punchHit = true; const T = fun.nearTree(); if (T) { fun.hitTree(T, P.x, P.z); kids.earn('tree'); meta.note('tree'); } else A.whoosh(); }
        char.punch(k); g.rotation.x = .25 * Math.sin(Math.min(1, k) * Math.PI);
      } else if (fun.dancing) { char.dance(t, fun.style); g.position.y += Math.abs(Math.sin(t * 8)) * .18; g.rotation.y = P.h + Math.sin(t * 2) * .7; }
      else char.pose(P.phase, P.speed > .3 && P.y - gy < .15 ? Math.min(1.1, P.speed * .17 + (running ? .2 : 0)) : (P.y - gy > .15 ? .6 : 0), P.wave > 0); /* auch auf Hügeln und Decks laufen statt schweben */
      if (innen.inside && innen.pose) { const q = innen.pose; if (q.k === 'lie') { g.position.y = (q.y || .72) + .08; g.rotation.set(-Math.PI / 2, 0, 0); char.pose(0, 0, false); g.position.z += .5; } else { char.sit(); char.armL.rotation.x = char.armR.rotation.x = -.45 + Math.sin(t * 2) * .05; g.position.y = q.y != null ? q.y - .1 : -.12; } if (q.t > .35 && (P.speed > .4 || Math.hypot(inp.kx, inp.ky) > .3 || Math.hypot(inp.sx, inp.sy) > .3)) innen.steh(); }
      if (sw) swimPose(sw, dt);
    }
    hitCool -= dt;
  }
  /* Haustier-Zuhause: das Tier wartet standardmäßig an der eigenen Wohnung; mitnehmen (E am Tier) ist freiwillig. Maskottchen anderer Welten lassen sich als festen Partner mitnehmen. */
  const petHomeSpot = () => { const f = myFlat(); return { x: f.door.x + 1.8, z: f.door.z + 2.6 }; };
  function setPetHome(on) {
    fx.burst(pup.x, .8, pup.z, 10, [BI.C.white, BI.C.gold], 3, .8, 30, 2); save.petHome = on; persist(); A.pop();
    if (!on) { pup.mode = 'follow'; pup.x = P.x + 1.5; pup.z = P.z + 1; fx.burst(pup.x, .8, pup.z, 10, [BI.C.white, BI.C.pink], 3, .8, 30, 2); }
    say(on ? '🏠 ' + pup.name + ' bleibt zu Hause und wartet auf dich.' : '🐾 ' + pup.name + ' kommt mit dir!', 2400);
  }
  function takeMascot(id) {
    const def = BI.PETS.find(q => q.id === id); if (!def) return; const m = save.mascots || (save.mascots = []); if (!m.includes(id)) m.push(id);
    const old = pup.name; setPet(id); save.petHome = false; pup.mode = 'follow'; pup.x = P.x + 1.5; pup.z = P.z + 1; persist(); A.star(); fx.burst(pup.x, 1, pup.z, 16, [BI.C.gold, BI.C.white, BI.C.pink], 4, 1, 28, 2);
    say('🎒 ' + def.name + ' ist jetzt dein Partner und kommt überall mit! ' + old + ' wartet in der Garderobe (🐾 Haustier).', 5200);
  }
  function updatePup(dt) {
    const dv = P.veh && !P.veh.spec.remote ? P.veh : null;
    const px = dv ? dv.x : P.x, pz = dv ? dv.z : P.z, ph = dv ? dv.h : P.h; let tx, tz, sp = 0;
    pup.cd = Math.max(0, pup.cd - dt); pup.bark = Math.max(0, pup.bark - dt);
    const hs = save.petHome !== false ? petHomeSpot() : null;
    if (hs) { if (pup.mode !== 'home') { pup.mode = 'home'; pup.fetch = null; pup.star = null; pup.trick = null; pup.x = hs.x; pup.z = hs.z; } if (Math.hypot(P.x - hs.x, P.z - hs.z) > 90) { pup.d.group.visible = false; return; } }
    else if (pup.mode === 'home') pup.mode = 'follow';
    /* im Fahrzeug fährt das Tier mit (unsichtbar) und springt beim Aussteigen neben dir heraus – statt allein am Straßenrand zu warten */
    if (dv && !pup.trick && pup.mode === 'follow') { pup.d.group.visible = false; pup.inCar = true; return; }
    if (pup.inCar) { pup.inCar = false; pup.x = px + Math.cos(ph) * 1.4; pup.z = pz - Math.sin(ph) * 1.4; pup.stuck = 0; fx.burst(pup.x, .6, pup.z, 8, [BI.C.white, BI.C.pink], 3, .6, 30, 2); }
    pup.d.group.visible = true;
    if (pup.trick && pup.trick.idle && Math.hypot(px - pup.x, pz - pup.z) > 3) { pup.trick = null; pup.d.reset(); } /* Sitzen beenden, sobald du losläufst */
    if (pup.trick) {
      pup.trick.t += dt; pup.h += BI.angDiff(pup.h, Math.atan2(px - pup.x, pz - pup.z)) * Math.min(1, dt * 5);
      if (pup.trick.t >= pup.trick.dur) { pup.trick = null; pup.d.reset(); }
    } else if (pup.mode === 'fetch') {
      const Fe = pup.fetch;
      if (!Fe || !fun.balls.includes(Fe.ball) || (Fe.t += dt) > 40) { if (Fe && Fe.ball) Fe.ball.held = false; pup.mode = 'follow'; pup.fetch = null; }
      else {
        const bl = Fe.ball;
        if (Fe.phase === 'go') { tx = bl.x; tz = bl.z; sp = 10; if (Math.hypot(tx - pup.x, tz - pup.z) < 1.1) { Fe.phase = 'bring'; bl.held = true; A.bark(); pup.bark = .3; } }
        else {
          tx = px; tz = pz; sp = 8.5; bl.x = pup.x + Math.sin(pup.h) * .7; bl.z = pup.z + Math.cos(pup.h) * .7; bl.y = .55; bl.vx = bl.vz = bl.vy = 0;
          if (Math.hypot(tx - pup.x, tz - pup.z) < 2.4) { bl.held = false; bl.vx = Math.sin(pup.h) * 2; bl.vz = Math.cos(pup.h) * 2; bl.vy = 2.5; pup.mode = 'follow'; pup.fetch = null; pup.cd = 3; A.star(); addStars(1); pup.bark = .5; say('🐶 Brav, ' + pup.name + '! Ball gebracht! +1 ⭐', 2200); }
        }
      }
    }
    if (!pup.trick && pup.mode === 'search') {
      const s = pup.star; if (!s || !s.on) { pup.mode = 'follow'; }
      else {
        tx = s.x; tz = s.z; const d = Math.hypot(tx - pup.x, tz - pup.z);
        if (d < 1.3) { s.on = false; s.bow = false; s.t = 45; A.star(); addStars(1); A.bark(); pup.bark = .5; pup.mode = 'follow'; pup.cd = 4; say('🐾 ' + pup.name + ' hat einen Stern gefunden! +1 ⭐', 2200); fx.burst(s.x, 1.2, s.z, 18, [BI.C.gold, BI.C.white, BI.C.dust], 5, .9, 26, 8); }
        else sp = 9.5;
      }
    }
    if (!pup.trick && pup.mode === 'follow') {
      const bx = -Math.sin(ph) * 2.4 + Math.cos(ph) * 1.0, bz = -Math.cos(ph) * 2.4 - Math.sin(ph) * 1.0; tx = px + bx; tz = pz + bz;
      const d = Math.hypot(tx - pup.x, tz - pup.z);
      /* Tempo passt sich deinem an (Flitzeschuhe, Hoverboard …), damit es nie zurückfällt; wer feststeckt (Zaun, Wand, Wasser), hüpft nach 2 s zu dir */
      const top = Math.max(8.5, (P.speed || 0) * 1.15 + 1.5);
      if (d > 45) { pup.x = tx; pup.z = tz; pup.stuck = 0; fx.burst(pup.x, .6, pup.z, 8, [BI.C.white, BI.C.dust], 3, .6, 30, 2); }
      else sp = d > 1.0 ? Math.min(top, 1.5 + d * 2.4) : 0;
      if (d > 6 && d >= (pup.lastD || 0) - .05) pup.stuck = (pup.stuck || 0) + dt; else pup.stuck = 0; pup.lastD = d;
      if (pup.stuck > 2) { pup.x = tx; pup.z = tz; pup.stuck = 0; fx.burst(pup.x, .6, pup.z, 8, [BI.C.white, BI.C.dust], 3, .6, 30, 2); }
      /* steht ihr still, setzt es sich nach ein paar Sekunden gemütlich hin */
      pup.idle = sp === 0 && (P.speed || 0) < .2 ? (pup.idle || 0) + dt : 0;
      if (pup.idle > 5) { pup.idle = -6; pup.trick = { name: 'sit', t: 0, dur: 5, idle: true }; }
    }
    if (sp > 0) { const dx = tx - pup.x, dz = tz - pup.z; pup.h += BI.angDiff(pup.h, Math.atan2(dx, dz)) * Math.min(1, dt * 10); pup.x += Math.sin(pup.h) * sp * dt; pup.z += Math.cos(pup.h) * sp * dt; }
    else pup.h += BI.angDiff(pup.h, Math.atan2(px - pup.x, pz - pup.z)) * Math.min(1, dt * 4);
    const q = W.resolve(pup.x, pup.z, .35, {}); pup.x = q.x; pup.z = q.z; pup.speed = sp; pup.phase += dt * (sp > .3 ? 6 + sp * 1.2 : 2);
    const g = pup.d.group; let y = W.groundY(pup.x, pup.z);
    if (pup.bark > 0) y += Math.abs(Math.sin(pup.bark * 14)) * .18; if (fun.dancing) y += Math.abs(Math.sin(t * 8)) * .2;
    g.position.set(pup.x, y, pup.z); g.rotation.y = pup.h + (fun.dancing ? Math.sin(t * 3) * 1.2 : 0); pup.d.pose(pup.phase, sp > .3 ? Math.min(.85, sp * .12) : 0, pup.bark > 0 || fun.dancing || sp === 0);
    if (pup.trick) pup.d.trick(pup.trick.name, pup.trick.t / pup.trick.dur);
  }
  /* Pappnase-Zuhause: schwebt standardmäßig an der eigenen Wohnung; mitnehmen/dalassen wie beim Haustier, abwählen = Pappnase ablegen */
  const papAnchor = () => { const f = myFlat(); return { x: f.door.x - 1.8, z: f.door.z + 2.6 }; };
  const papHomeOn = () => !save.papOff && save.papHome !== false;
  function setPapHome(on) { save.papHome = on; save.papOff = false; persist(); A.pop(); const a = papAnchor(); fx.burst(on ? P.x : a.x, 1.6, on ? P.z : a.z, 10, [BI.C.red, BI.C.gold, BI.C.white], 3, .8, 30, 2); say(on ? '🏠 Pappnase schwebt zu Hause und wartet auf dich.' : '🎈 Pappnase kommt mit dir!', 2400); }
  function togglePap() { save.papOff = !save.papOff; persist(); A.pop(); say(save.papOff ? '🎈 Pappnase abgelegt' : '🎈 Pappnase ist wieder da!', 1800); }
  function updatePap(dt) {
    const hm = papHomeOn() ? papAnchor() : null; pap.group.visible = str.visible = !save.papOff && !(hm && Math.hypot(P.x - hm.x, P.z - hm.z) > 90);
    const dv = hm ? null : P.veh && !P.veh.spec.remote ? P.veh : null;
    const v = dv; let hx, hy, hz;
    if (hm) { hx = hm.x; hy = .3; hz = hm.z; } else if (v) { hx = v.x; hy = (v.y || 0) + (v.isTrain ? 3.4 : 1.7); hz = v.z; }
    else { const ph = P.h; hx = P.x + Math.cos(ph) * .42 + Math.sin(ph) * .1; hy = P.y + .75; hz = P.z - Math.sin(ph) * .42 + Math.cos(ph) * .1; }
    const bob = Math.sin(t * 1.6) * .08 + (fun.dancing ? Math.abs(Math.sin(t * 8)) * .25 : 0), side = v || hm ? 0 : .5, tx = hx + Math.cos(P.h) * side + Math.sin(t * .9) * .18, ty = hy + (hm ? 2.1 : 1.0) + bob, tz = hz - Math.sin(P.h) * side + Math.cos(t * .7) * .15;
    if (pap.k == null) pap.k = { x: tx, y: ty, z: tz };
    pap.k.x = BI.damp(pap.k.x, tx, 6, dt); pap.k.y = BI.damp(pap.k.y, ty, 6, dt); pap.k.z = BI.damp(pap.k.z, tz, 6, dt);
    if (Math.hypot(pap.k.x - tx, pap.k.z - tz) > 25) { pap.k.x = tx; pap.k.y = ty; pap.k.z = tz; }
    pap.wiggle = Math.max(0, pap.wiggle - dt * 1.2); const g = pap.group; g.position.set(pap.k.x, pap.k.y, pap.k.z);
    g.rotation.y = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z); g.rotation.z = Math.sin(t * 1.1) * .07 + Math.sin(t * 28) * .35 * pap.wiggle;
    const a = strGeo.attributes.position; a.setXYZ(0, hx, hy, hz); a.setXYZ(1, pap.k.x, pap.k.y, pap.k.z); a.needsUpdate = true;
    const sg = shopPap.group; sg.position.y = 2.6 + Math.sin(t * 1.3) * .12; sg.rotation.y = Math.atan2(camera.position.x - sg.position.x, camera.position.z - sg.position.z); sg.rotation.z = Math.sin(t * .9) * .06;
    keeper.pose(t * 1.5, 0, Math.sin(t * .6) > .5);
  }
  function updateKite(dt) {
    const on = !!(save.equip && save.equip.kite); kiteC.group.visible = kiteLine.visible = on; if (!on) return;
    const dv = P.veh && !P.veh.spec.remote ? P.veh : null, ph = dv ? dv.h : P.h, bx = dv ? dv.x : P.x, bz = dv ? dv.z : P.z, by = dv ? (dv.y || 0) + 1.7 : P.y + .75;
    const hx = bx - Math.cos(ph) * .42 + Math.sin(ph) * .1, hz = bz + Math.sin(ph) * .42 + Math.cos(ph) * .1;
    const tx = hx - Math.cos(ph) * 1.3 + Math.sin(t * .8) * .9, ty = by + 5.2 + Math.sin(t * 1.1) * .5, tz = hz + Math.sin(ph) * 1.3 + Math.cos(t * .9) * .9;
    if (!kiteC.k) kiteC.k = { x: tx, y: ty, z: tz }; kiteC.k.x = BI.damp(kiteC.k.x, tx, 3, dt); kiteC.k.y = BI.damp(kiteC.k.y, ty, 3, dt); kiteC.k.z = BI.damp(kiteC.k.z, tz, 3, dt);
    const g = kiteC.group; g.position.set(kiteC.k.x, kiteC.k.y, kiteC.k.z); g.rotation.y = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z); g.rotation.z = Math.sin(t * 1.7) * .25;
    const a = kiteLine.geometry.attributes.position; a.setXYZ(0, hx, by, hz); a.setXYZ(1, kiteC.k.x, kiteC.k.y - .3, kiteC.k.z); a.needsUpdate = true;
  }
  let railT = 3;
  function updateWorldActors(dt) {
    updatePup(dt); updatePap(dt); updateKite(dt); chestCd = Math.max(0, chestCd - dt);
    { const od = onDeck(); if (od && !wasOnDeck && state === 'play') say('🏴‍☠️ Ahoi! Kanone 💥 im Schnellmenü, Schatztruhe vorn', 3600); wasOnDeck = od; }
    { const ins = inShop(); if (ins && !wasInShop && state === 'play') say('🧸 Willkommen im Spielzeugladen! An der Theke 🛒 drücken', 3500); wasInShop = ins; }
    const qx = P.veh ? P.veh.x : P.x, qz = P.veh ? P.veh.z : P.z;
    // Fahrzeuge, die auf den Gleisen stehen bleiben, werden freundlich neben die Strecke gesetzt (nie auf den Schienen parken)
    railT -= dt; if (railT <= 0) { railT = 1.5; for (const v of vehicles) { if (v.ai || v.driver || v === P.veh || v.spec.fly || v.spec.boat) continue; const d = W.railSdf(v.x, v.z); if (d < 3.2 && Math.hypot(v.x - qx, v.z - qz) > 8) { const e = 1.5, gx = W.railSdf(v.x + e, v.z) - W.railSdf(v.x - e, v.z), gz = W.railSdf(v.x, v.z + e) - W.railSdf(v.x, v.z - e), gl = Math.hypot(gx, gz) || 1, s = 8; const nx = v.x + gx / gl * s, nz = v.z + gz / gl * s; if (W.railSdf(nx, nz) > 5.5 && W.free(nx, nz, 1.5)) v.setPose(nx, nz, v.h); else v.setPose(v.x - gx / gl * s, v.z - gz / gl * s, v.h); v.v = 0; } } }
    // Parkende Fahrzeuge rollen aus
    updateHomeVeh(dt);
    for (const v of vehicles) if (!v.driver && !v.ai && Math.abs(v.v) > .05) { v.step(dt, { steer: 0, thr: 0 }, W, fx); }
    // Verkehr
    for (const tr of traffic) {
      const v = tr.v;
      if (!v.ai) {
        if (tr.rejoinAt && t >= tr.rejoinAt && !v.driver && !v.netBy && P.veh !== v && Math.hypot(P.x - v.x, P.z - v.z) > 18) {
          tr.a = Math.atan2(v.x, v.z); v.ai = true; tr.rejoinAt = 0; v.v = 0;
          v.setPose(Math.sin(tr.a) * tr.lane, Math.cos(tr.a) * tr.lane, Math.atan2(Math.cos(tr.a) * tr.dir, -Math.sin(tr.a) * tr.dir));
        }
        continue;
      }
      if (v.driver || v.netBy || P.veh === v) continue;
      const waiting = tr.stopUntil > t; let sp = waiting ? 0 : tr.sp;
      if (!waiting) tr.stopUntil = 0;
      const sn = Math.sin(v.h), cs = Math.cos(v.h);
      const ahead = (ox, oz) => { const dx = ox - v.x, dz = oz - v.z, f = dx * sn + dz * cs; return f > 0 && f < 12 && Math.abs(dx * cs - dz * sn) < 3.2; };
      if (ahead(P.veh ? P.veh.x : P.x, P.veh ? P.veh.z : P.z)) sp = 0;
      for (const o of vehicles) if (o !== v && ahead(o.x, o.z)) sp = 0;
      const oldV = v.v;
      v.v = waiting ? Math.max(0, v.v - 18 * dt) : BI.damp(v.v, sp, 2.5, dt);
      v.acc = (v.v - oldV) / dt; tr.a += tr.dir * v.v / tr.lane * dt;
      const x = Math.sin(tr.a) * tr.lane, z = Math.cos(tr.a) * tr.lane; v.setPose(x, z, Math.atan2(Math.cos(tr.a) * tr.dir, -Math.sin(tr.a) * tr.dir));
    }
    for (const v of vehicles) {
      if (v.driver || v === P.veh) { v.root.visible = true; v.visual(dt, t, fx); continue; }
      const far = Math.abs(v.x - qx) + Math.abs(v.z - qz) > 150; if (far === v.root.visible) v.root.visible = !far; if (!far) v.visual(dt, t, null);
    }
    if (P.veh !== trainVeh) train.update(dt, null, fx);
    life.update(dt, t, !!save.eco, night);
    // Menschen
    for (const n of npcs) {
      if (n.dancer <= 0 && Math.abs(n.x - qx) + Math.abs(n.z - qz) > (save.eco ? 70 : 95)) { if (n.c.group.visible) n.c.group.visible = false; if (n.lead && Math.abs(n.lead.x - n.x) + Math.abs(n.lead.z - n.z) > 14) { n.x = n.lead.x; n.z = n.lead.z; } continue; }
      if (!n.c.group.visible) n.c.group.visible = true;
      n.wait -= dt; n.hop = Math.max(0, n.hop - dt); let moving = false, dancing = false;
      const fl = P.veh && Math.abs(P.veh.v) > 3 && Math.hypot(n.x - P.veh.x, n.z - P.veh.z) < 7;
      if (fl) { const d = Math.hypot(n.x - P.veh.x, n.z - P.veh.z) || 1; n.x += (n.x - P.veh.x) / d * 5 * dt; n.z += (n.z - P.veh.z) / d * 5 * dt; n.h = Math.atan2(n.x - P.veh.x, n.z - P.veh.z); moving = true; }
      else if (n.lead && n.dancer <= 0) { /* Familie: Platz hinter dem Elternteil halten */
        const L = n.lead, sx = L.x - Math.sin(L.h) * n.fd + Math.cos(L.h) * n.fs, sz = L.z - Math.cos(L.h) * n.fd - Math.sin(L.h) * n.fs, dx = sx - n.x, dz = sz - n.z, d = Math.hypot(dx, dz);
        if (d > 16) { n.x = sx; n.z = sz; } else if (d > .5) { n.h += BI.angDiff(n.h, Math.atan2(dx, dz)) * Math.min(1, dt * 8); const sp = Math.min(5, n.spd + d * 1.1); n.x += Math.sin(n.h) * sp * dt; n.z += Math.cos(n.h) * sp * dt; moving = true; }
        else { n.h += BI.angDiff(n.h, L.h) * Math.min(1, dt * 3); if (n.kid && Math.random() < dt * .25) n.hop = .6; }
      }
      else if (n.wait <= 0) {
        const dx = n.tx - n.x, dz = n.tz - n.z, d = Math.hypot(dx, dz);
        if (d < .6 && n.dancer > 0) { dancing = true; n.h += BI.angDiff(n.h, Math.atan2(P.x - n.x, P.z - n.z)) * Math.min(1, dt * 6); }
        else if (d < .6) {
          n.wait = n.kid ? .2 + Math.random() * 1.6 : 1 + Math.random() * 4;
          if (n.kid && Math.random() < .4) n.hop = .6;
          if (n.roam) {
            for (let j = 0; j < 12; j++) {
              const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * n.roam.r, x = n.roam.x + Math.sin(a) * r, z = n.roam.z + Math.cos(a) * r;
              if (W.free(x, z, .6)) { n.tx = x; n.tz = z; break; }
            }
          } else { const a = Math.random() * TAU, r = n.kid ? 4 + Math.random() * 9 : 6 + Math.random() * 16; n.tx = clamp(n.x + Math.sin(a) * r, -150, 150); n.tz = clamp(n.z + Math.cos(a) * r, -150, 150); }
        }
        else { n.h += BI.angDiff(n.h, Math.atan2(dx, dz)) * Math.min(1, dt * 8); n.x += Math.sin(n.h) * n.spd * dt; n.z += Math.cos(n.h) * n.spd * dt; moving = true; }
      }
      const ox = n.x, oz = n.z, q = W.resolve(n.x, n.z, .4, {}); if (q.hit && Math.hypot(q.x - ox, q.z - oz) > .02) { n.x = q.x; n.z = q.z; n.wait = 0; let rerouted = false; for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, r = 4 + Math.random() * (n.roam ? n.roam.r : 14), x = n.roam ? n.roam.x + Math.sin(a) * Math.min(r, n.roam.r) : n.x + Math.sin(a) * r, z = n.roam ? n.roam.z + Math.cos(a) * Math.min(r, n.roam.r) : n.z + Math.cos(a) * r; if (W.free(x, z, .45)) { n.tx = x; n.tz = z; rerouted = true; break; } } if (!rerouted) { n.tx = n.x; n.tz = n.z; n.wait = .6; } } else { n.x = q.x; n.z = q.z; }
      if (n.roam && !moving && n.wave <= 0 && Math.abs(n.x - P.x) + Math.abs(n.z - P.z) < 6 && Math.random() < dt * .08) n.wave = 1.3;
      n.phase += dt * (moving ? 7 : 0); const g = n.c.group; if (moving || n.gy === undefined || (n.gyT = (n.gyT || 0) - dt) < 0) { n.gy = W.groundY(n.x, n.z); n.gyT = 1.5; } /* Hügel/Decks: Figuren stehen auf dem Boden statt darin zu versinken */ g.position.set(n.x, n.gy + (n.hop > 0 ? Math.sin(n.hop / .6 * Math.PI) * .6 : 0), n.z); g.rotation.y = n.h;
      if (dancing) { n.c.dance(t + n.phase, n.style); g.position.y += Math.abs(Math.sin((t + n.phase) * 8)) * .15; } else n.c.pose(n.phase, moving ? .7 : 0, n.wave > 0 && (n.wave -= dt) > 0);
    }
    // Bahnsteig-Leute: steigen ein, kommen wieder, wenn der Zug weg ist
    platPeople.forEach((arr, idx) => {
      const stn = W.stations[idx], far = Math.hypot(train.cars[0].x - stn.x, train.cars[0].z - stn.z) > 90;
      for (const p of arr) {
        if (p.vis && p.leaveAt && t >= p.leaveAt) { p.vis = false; p.c.group.visible = false; pax++; A.pop(); fx.burst(p.x, 1.8, p.z, 5, [BI.C.pink], 2, 1, 30, -1); }
        else if (!p.vis && far) { p.vis = true; p.leaveAt = 0; p.c.group.visible = true; }
        if (p.vis) p.c.pose(t * 2 + p.ph, 0, Math.sin(t * .7 + p.ph) > .2);
      }
    });
    // Brunnen und Pools aus eigenen Bauten
    for (const it of build.items) if (build.CAT[it.t].fountain && Math.random() < dt * 25 && Math.hypot(it.gx * 4 - P.x, it.gz * 4 - P.z) < 70) { const a = Math.random() * TAU; fx.emit(it.gx * 4 + Math.sin(a) * .3, 2.6, it.gz * 4 + Math.cos(a) * .3, Math.sin(a) * 1.2, 4.5 + Math.random(), Math.cos(a) * 1.2, 1.2, 22, .6, .85, 1, 9, .85); }
    // Tiere
    for (const a of animals) {
      a.wait -= dt; a.hop = Math.max(0, a.hop - dt); let moving = false;
      if (a.wait <= 0) {
        const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
        if (d < .5) { a.wait = 1 + Math.random() * 5; a.tx = FR.x0 + Math.random() * (FR.x1 - FR.x0); a.tz = FR.z0 + Math.random() * (FR.z1 - FR.z0); }
        else { a.h += BI.angDiff(a.h, Math.atan2(dx, dz)) * Math.min(1, dt * 4); a.x += Math.sin(a.h) * .9 * dt; a.z += Math.cos(a.h) * .9 * dt; moving = true; }
      }
      a.ph += dt * (moving ? 6 : 1); a.m.position.set(a.x, (moving ? Math.abs(Math.sin(a.ph)) * .05 : 0) + (a.hop > 0 ? Math.sin(a.hop / .6 * Math.PI) * .7 : 0), a.z); a.m.rotation.y = a.h;
    }
    for (const d of ducks) { d.a += dt * .3; const L = W.lake; d.m.position.set(L.x + Math.sin(d.a) * d.r, .1 + Math.sin(t * 3 + d.a) * .03, L.z + Math.cos(d.a) * d.r); d.m.rotation.y = d.a + Math.PI / 2; }
    // Fontäne
    if (Math.random() < dt * 40) { const a = Math.random() * TAU; fx.emit(Math.sin(a) * .4, 3.6, Math.cos(a) * .4, Math.sin(a) * 1.4, 5 + Math.random() * 2, Math.cos(a) * 1.4, 1.5, 24, .6, .85, 1, 9, .85); }
    // Sterne
    const px = P.veh ? P.veh.x : P.x, pz = P.veh ? P.veh.z : P.z, R = P.veh ? 3.6 : 2.3, low = !P.veh || (P.veh.y || 0) < 5;
    for (let k = 0; k < 6; k++) bowMesh.setMatrixAt(k, ZERO);
    for (let i = 0; i < NSTAR; i++) {
      const s = stars[i]; let bowOn = false;
      if (!s.on) { s.t -= dt; if (s.t <= 0) { const p = starSpot(false); s.x = p.x; s.z = p.z; s.on = true; } dummy.scale.setScalar(0); }
      else {
        const MR = P.veh ? 0 : acc.magnetR(); if (MR && state === 'play') { const ddx = px - s.x, ddz = pz - s.z, dd = Math.hypot(ddx, ddz); if (dd < MR && dd > .01) { const k = Math.min(dd, dt * (6 + (MR - dd) * 2)) / dd; s.x += ddx * k; s.z += ddz * k; } } /* 🧲 Sternen-Magnet */
        if (Math.abs(s.x - px) < R && Math.abs(s.z - pz) < R && Math.hypot(s.x - px, s.z - pz) < R && low && state === 'play') { s.on = false; s.bow = false; s.t = 45; A.star(); addStars(1); meta.note('star'); { const ex = meta.starBonus(); if (ex) addStars(ex); } gameStar(); fx.burst(s.x, 1.8, s.z, 14, [BI.C.gold, BI.C.white], 5, .9, 24, 8); }
        dummy.position.set(s.x, 1.3 + Math.sin(t * 2 + s.ph) * .15, s.z); dummy.rotation.set(0, t * 1.8 + s.ph, 0); dummy.scale.setScalar((s.bow && s.on ? .62 : .42) * acc.starBoost(s)); bowOn = !!(s.bow && s.on);
      }
      dummy.updateMatrix(); if (bowOn) { bowMesh.setMatrixAt(s.bi, dummy.matrix); dummy.scale.setScalar(0); dummy.updateMatrix(); }
      starMesh.setMatrixAt(i, dummy.matrix);
    }
    starMesh.instanceMatrix.needsUpdate = true; bowMesh.instanceMatrix.needsUpdate = true; { const sh = (t * 3) | 0; for (let k = 0; k < 6; k++) { bowCol.setHex(RBCOL[(k + sh) % 6]); bowMesh.setColorAt(k, bowCol); } bowMesh.instanceColor.needsUpdate = true; }
  }

  /* ---------- Kamera ---------- */
  const camT = new THREE.Vector3();
  const camProbe = {};
  function blockedByBuilding(x, z, y) {
    /* W.resolve nutzt das Kollisionsraster und erkennt auch runde Hindernisse wie Baumstämme. air=true: Meer und Brücken-Ränder sind für die Kamera kein Hindernis
       (sonst zog sie über Wasser – etwa beim Fliegen oder Bootfahren – bis ins Fahrzeug bzw. in die Figur hinein). */
    const hit = W.resolve(x, z, .28, camProbe, y, true, false);
    return !!hit.hit && Math.hypot(hit.x - x, hit.z - z) > .02;
  }
  const EYE = { rc: [0, .45, .2], car: [0, 1.2, .3], police: [0, 1.2, .3], ambulance: [0, 1.9, 1.7], fire: [0, 2.5, 2.9], bus: [0, 2.4, 3.4], tractor: [0, 2.3, -.6], ice: [0, 1.5, 1.0], bike: [0, 1.8, -.1], heli: [0, 1.55, -.25], train: [0, 3.0, -1.7] };
  const EGO_HIDE = new Set(['ambulance', 'bus', 'fire', 'dino', 'heli', 'ice', 'funkenballon', 'keymobil', 'skate', 'rollator', 'rc', 'rcheli', 'wannenmobil', 'wolke']);
  function updateCamera(dt) {
    const v = P.veh || (ride ? rideHost() : null); let tx, ty, tz, dist, pitch = cam.pitch;
    if (rs.ui === 'play' && state === 'play') { camera.position.set(RG.x + .9, 2.25, RG.z + 2.7); camera.lookAt(RG.x, 1.75, -88); cam.x = RG.x; cam.y = 2.25; cam.z = RG.z + 2.7; NG.on || sun.position.set(RG.x + 60, 100, RG.z + 40); NG.on || sun.target.position.set(RG.x, 0, RG.z); sky.position.set(RG.x, 0, RG.z); return; }
    if (state === 'menu') { if (creating) { if (!orbitOff) cam.yaw += dt * .5; } else cam.yaw = P.h + .32 + Math.sin(t * .16) * .3; tx = P.x; ty = creating ? (innerHeight > innerWidth ? -1.05 : .7) : 1.1; tz = P.z; dist = creating ? 5.2 : 4.8; pitch = creating ? .1 : .22; }
    else if (wardOpen && !v) { cam.yaw += dt * (orbitOff ? 0 : .5); tx = P.x; ty = P.y + (innerHeight > innerWidth ? -1.05 : .7); tz = P.z; dist = 5.2; pitch = .1; }
    else if (v) {
      if (cam.ego && state === 'play') {
        const e = EYE[v.isTrain ? 'train' : v.type] || [0, 1.4, .4], ex = v.x + Math.sin(v.h) * e[2], ez = v.z + Math.cos(v.h) * e[2], ey = (v.y || 0) + e[1], yaw = v.h + cam.egoOff;
        if (drag.id == null) cam.egoOff = BI.damp(cam.egoOff, 0, 2.5, dt); if (v.spec.open) char.group.visible = false; if (EGO_HIDE.has(v.type)) v.root.visible = false; /* Kamera säße sonst im Modell (graue/bunte Flächen statt Aussicht) */
        camera.position.set(ex, ey, ez); camera.lookAt(ex + Math.sin(yaw) * 10, ey - .9 + (v.isTrain ? 0 : 0), ez + Math.cos(yaw) * 10); cam.x = ex; cam.y = ey; cam.z = ez; cam.dist = 3; NG.on || sun.position.set(ex + 60, 100, ez + 40); NG.on || sun.target.position.set(ex, 0, ez); sky.position.set(ex, 0, ez); return;
      }
      if (v.spec.open) char.group.visible = true;
      tx = v.x; tz = v.z; ty = (v.y || 0) + (v.isTrain ? 3 : 1.3); dist = Math.max(v.type === 'heli' ? 20 : v.type === 'keymobil' ? 16 : v.type === 'drake' ? 17 : v.spec.remote ? 7 : v.isTrain ? 15 : v.r > 2 ? 13 : Math.max(7, v.r * 4), (v.spec.cam || 9) * cam.zoom); if (v.isTrain) pitch = Math.max(pitch, .4);
      if (drag.id == null) { cam.idle += dt; if (cam.idle > (Math.abs(v.v) > 2 ? .9 : 3.2)) { const want = v.h + Math.PI, speed = Math.abs(v.v) > .5 ? (v.spec.fly ? 1.25 : 2.4) : .72; cam.yaw += BI.angDiff(cam.yaw, want) * Math.min(1, dt * speed); } }
      pitch = BI.lerp(pitch, Math.abs(v.v) > 12 ? .3 : .42, .02);
    } else { tx = P.x; ty = P.y + 1.3; tz = P.z; dist = 7.2 * cam.zoom; const sh = Math.max(build.shelter(P.x, P.z), W.shelter ? W.shelter(P.x, P.z) : 0); cam.sp = BI.damp(cam.sp || 0, sh === 2 ? 1.12 : sh === 1 ? .85 : 0, 3, dt); if (cam.sp > .04 && !build.active) pitch = Math.max(pitch, cam.sp); if (town.cur && !(innen && innen.inside)) pitch = Math.max(pitch, town.cur.h > 6.5 ? .5 : .72); if (innen && innen.inside) { /* Puppenstube: Raum (fast) ganz im Bild – Blick auf die Raummitte, Abstand passend zu Bildschirmbreite und Raumgröße */
        const R0 = innen.inside, rc = R0.cur, R = rc ? { hw: rc.w / 2, hd: rc.d / 2, X0: rc.cx, Z0: rc.cz } : R0, k = innerWidth < innerHeight ? .3 : R.hw > 8 ? .3 : .55, asp = Math.max(.3, innerWidth / Math.max(1, innerHeight)), tv = Math.tan(camera.fov * Math.PI / 360), th = tv * asp;
        tx = BI.lerp(P.x, R.X0, k); tz = BI.lerp(P.z, R.Z0 + .6, k); ty = .8; dist = Math.min(13.5, Math.max(7.2, (Math.min(R.hw, 6.5) + .6) / th * (asp < 1 ? .58 : .84), (Math.min(R.hd, 6) + .8) / tv * .74)) * clamp(cam.zoom, .55, 1.3); pitch = clamp(pitch, .62, 1.15); if (dist < 7) pitch = Math.max(.42, pitch - .15); cam.rx = BI.damp(cam.rx == null ? tx : cam.rx, tx, 5, dt); cam.rz = BI.damp(cam.rz == null ? tz : cam.rz, tz, 5, dt); if (Math.hypot(cam.rx - tx, cam.rz - tz) > 20) { cam.rx = tx; cam.rz = tz; } tx = cam.rx; tz = cam.rz; } }
    { const L = !v && combat.lock(); if (L) { tx = L.x; tz = L.z; ty = 1.3; dist = 9; pitch = .3; cam.yaw += BI.angDiff(cam.yaw, L.yaw) * Math.min(1, dt * 3); } }
    cam.fwp = BI.damp(cam.fwp || 0, cam.fw > 0 ? 1 : 0, 2.5, dt); if (cam.fw > 0) cam.fw -= dt; if (cam.fwp > .01) pitch = BI.lerp(pitch, Math.min(pitch, .08), cam.fwp);
    if (keys.q) cam.yaw += dt * 1.6; if (keys.r) cam.yaw -= dt * 1.6;
    // Gebäude zwischen Kamera und Ziel -> näher heranholen
    /* Nahebene: im Fahrzeug weiter weg für genaueren Tiefenpuffer, aber nie so weit, dass sie Fahrzeug oder Figur anschneidet (sonst wirkt die Figur nach dem Aussteigen „durchsichtig“) */
    { const nn = v ? Math.round(clamp(cam.dist * .18, .45, 1.4) * 10) / 10 : .45; if (camera.near !== nn) { camera.near = nn; camera.updateProjectionMatrix(); } }
    if (state === 'play') [dist, pitch] = feel.camMod(dist, pitch);
    let d = dist; const cp = Math.cos(pitch), sx = Math.sin(cam.yaw) * cp, sz = Math.cos(cam.yaw) * cp;
    /* Drinnen: Puppenstuben-Blick von schräg oben – die Wände sieht man von außen nicht, also Kamera nicht an die Wand heranziehen */
    const hq = !v && town.cur; /* hohe Häuser (Büro, Hotel, Kino …): Kamera bleibt im Raum, sonst sieht man nur die Wand */
    if (hq && hq.h > 6.5) { for (let i = 1; i <= 16; i++) { const f = i / 16, X = tx + sx * dist * f, Z = tz + sz * dist * f; if (X < hq.x0 + .3 || X > hq.x1 - .3 || Z < hq.z0 + .3 || Z > hq.z1 - .3) { d = Math.max(2.4, dist * (f - 1 / 16)); break; } } }
    else if (!(innen && innen.inside && !v)) for (let i = 1; i <= 12; i++) { const f = i / 12; if (blockedByBuilding(tx + sx * dist * f, tz + sz * dist * f, Math.sin(pitch) * dist * f + ty)) { d = Math.max(1.7, dist * (f - 1 / 12)); break; } }
    cam.dist = BI.damp(cam.dist, d, d < cam.dist ? 12 : 3, dt);
    const gx = tx + sx * cam.dist, gz = tz + sz * cam.dist, gy = ty + Math.sin(pitch) * cam.dist;
    cam.x = BI.damp(cam.x, gx, 14, dt); cam.y = BI.damp(cam.y, gy, 14, dt); cam.z = BI.damp(cam.z, gz, 14, dt);
    camera.position.set(cam.x, Math.max(.8, cam.y, gebiete.boden(cam.x, cam.z) + .9), cam.z);
    if (cam.shake > 0) { cam.shake -= dt; camera.position.x += (Math.random() - .5) * .25; camera.position.y += (Math.random() - .5) * .25; }
    if (state === 'menu' && (innerWidth > 860 || (!creating && innerWidth > 640 && innerWidth > innerHeight * 1.3))) { const o = creating ? 1.5 : innerHeight < 470 ? -2.3 : -1.25; camera.lookAt(tx + Math.cos(cam.yaw) * o, ty + .2, tz - Math.sin(cam.yaw) * o); } else camera.lookAt(tx, ty + (state === 'menu' && !creating && innerHeight > innerWidth ? -.75 : .4), tz);
    NG.on || sun.position.set(tx + 60, 100, tz + 40); NG.on || sun.target.position.set(tx, 0, tz);
    sky.position.set(tx, 0, tz);
  }

  /* Weiche Bodenschatten in einem Draw-Call: Figuren und Autos wirken auch ohne teure Echtzeit-Schatten geerdet. */
  const shadowCanvas = document.createElement('canvas'); shadowCanvas.width = shadowCanvas.height = 64;
  { const c = shadowCanvas.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.55, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas); shadowTexture.minFilter = THREE.LinearFilter; shadowTexture.generateMipmaps = false;
  const shadowGeo = new THREE.PlaneGeometry(1, 1); shadowGeo.rotateX(-Math.PI / 2);
  const contactShadows = new THREE.InstancedMesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTexture, color: 0x273e56, transparent: true, opacity: .75, depthWrite: false, polygonOffset: false }), 192);
  contactShadows.count = 0; contactShadows.frustumCulled = false; contactShadows.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(contactShadows);
  const shadowMatrix = new THREE.Matrix4(), shadowPos = new THREE.Vector3(), shadowScale = new THREE.Vector3(), shadowQuat = new THREE.Quaternion(), shadowAxis = new THREE.Vector3(0, 1, 0);
  function updateContactShadows() {
    const cx = P.veh ? P.veh.x : P.x, cz = P.veh ? P.veh.z : P.z; let count = 0;
    const add = (x, z, w, d, h) => {
      if (count >= 192 || !Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x - cx) + Math.abs(z - cz) > 105) return;
      shadowPos.set(x, W.groundY(x, z) + .075, z); shadowScale.set(w, 1, d); shadowQuat.setFromAxisAngle(shadowAxis, h || 0);
      shadowMatrix.compose(shadowPos, shadowQuat, shadowScale); contactShadows.setMatrixAt(count++, shadowMatrix);
    };
    if (!P.veh && char.group.visible) add(P.x, P.z, 1.2, .8, P.h);
    if (pup.d.group.visible) add(pup.x, pup.z, .9, .65, pup.h);
    const seen = g => g.visible && !g.userData.far; /* weit entfernte (ausgeblendete) Figuren ohne Schatten */
    for (const n of npcs) if (seen(n.c.group)) add(n.x, n.z, n.kid ? .75 : 1.1, n.kid ? .55 : .7, n.h);
    for (const n of town.folk) if (seen(n.c.group)) add(n.x, n.z, n.kid ? .75 : 1.1, n.kid ? .55 : .7, n.h);
    for (const n of life.talkers) if (seen(n.c.group)) add(n.x, n.z, n.kid ? .75 : 1.1, n.kid ? .55 : .7, n.h);
    for (const a of animals) if (a.m.visible) add(a.x, a.z, a.k === 'cow' ? 1.8 : 1.1, a.k === 'cow' ? 2.2 : 1.3, a.h);
    for (const v of vehicles) if (v.root.visible && !v.spec.fly && !v.spec.boat && !v.shadow) {
      const cycle = v.spec.kind === 'cycle', large = ['bus', 'fire', 'ambulance', 'limo', 'combine'].includes(v.type);
      add(v.x, v.z, cycle ? .7 : large ? 2.4 : 1.9, cycle ? 1.7 : large ? 5.7 : 3.6, v.h);
    }
    contactShadows.count = count; if (count) contactShadows.instanceMatrix.needsUpdate = true;
  }

  /* ---------- Hauptschleife ---------- */
  const qDrop = [0, 0, 0, 0, 0]; let qWarm = 0;
  function setQuality(q) { quality = q; if (NG.on) { NG.setTier(NG_TIER[q]); NG.shadowEvery = q < 1 ? 1 : q < 2 ? 2 : 3; } resize(); }
  function resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight); renderer.setPixelRatio(pixelRatioFor(w, h)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .8 ? 74 : w / h < 1.2 ? 66 : 58; camera.updateProjectionMatrix(); if (rs.ui === 'play') rangeFov();
  }
  addEventListener('resize', resize); resize(); graphicsReady = true;
  let last = performance.now(), fpsAcc = 0, fpsN = 0, lowCount = 0, fastCount = 0, hudTick = 0, miniTick = 0;
  P.veh = null; cam.x = 0; cam.z = 40; cam.y = 7; cam.shake = 0;
  /* Figuren, die beim Aufbau fest auf Höhe 0 gestellt wurden (Mama/Papa, Ladenbesitzer, Bademeister …), einmal auf den Bodenbelag stellen.
     Bewegte Figuren rechnen ihre Höhe selbst über W.groundY; wer später wieder auf 0 gesetzt wird, bleibt einfach wie bisher. */
  let snapT = 0; const _sp = new THREE.Vector3();
  function snapFigures() {
    scene.traverse(g => { const u = g.userData; if (!u || !u.opts || u.gSnap) return; u.gSnap = true; const pa = g.parent; if (!pa) return;
      g.getWorldPosition(_sp); if (Math.abs(_sp.y) > .002 || Math.abs(pa.matrixWorld.elements[5] - 1) > 1e-3) return; const gy = W.groundY(_sp.x, _sp.z); if (gy > .005 && gy < .25) g.position.y += gy; });
  }
  /* Figuren weit weg (über 90 m von der Kamera) werden nicht gezeichnet: jede Figur hat rund 5000 Dreiecke, und über 450 Figuren stehen auf den Inseln.
     Nahe Figuren bleiben unverändert; geteilter TV-Bildschirm zeigt immer alle. Über die Ebenen-Maske, damit Spiel-Code, der visible setzt, unberührt bleibt. */
  const charList = []; let charScanT = 0, charCullT = 0;
  function cullChars(dt) {
    if ((charScanT -= dt) <= 0) { charScanT = 3; for (let i = charList.length - 1; i >= 0; i--) if (!charList[i].g.parent) { charList[i].g.userData.cullReg = charList[i].g.userData.far = false; for (const m of charList[i].ms) m.layers.mask = 1; charList.splice(i, 1); } scene.traverse(g => { const u = g.userData; if (u && u.opts && !u.cullReg) { u.cullReg = true; const ms = []; g.traverse(m => { if (m.isMesh || m.isSprite) ms.push(m); }); /* Namensschilder mit ausblenden */ charList.push({ g, ms, far: false }); } }); }
    if ((charCullT -= dt) > 0) return; charCullT = .25;
    const all = tv.splitOn && tv.splitOn(), cx = camera.position.x, cz = camera.position.z;
    for (const c of charList) { const e = c.g.matrixWorld.elements, dx = e[12] - cx, dz = e[14] - cz, far = !all && dx * dx + dz * dz > 8100; if (far !== c.far) { c.far = c.g.userData.far = far; for (const m of c.ms) m.layers.mask = far ? 0 : 1; } }
  }
  /* Kleine Details (BI.DETAIL, siehe BI.layerMeshes) weit weg nicht zeichnen – Entfernung je nach Grafikstufe; geteilter TV-Bildschirm zeigt alles */
  const DET_D = [[150, 360], [115, 240], [95, 200], [85, 180], [70, 150]]; let detT = 0;
  function cullDetail(dt) {
    if ((detT -= dt) > 0 || !BI.DETAIL) return; detT = .3;
    const all = tv.splitOn && tv.splitOn(), cp = camera.position, lim = DET_D[quality] || DET_D[1];
    for (const m of BI.DETAIL) { const s = m.geometry.boundingSphere; if (!s) continue; const on = all || cp.distanceTo(s.center) - s.radius < lim[m.userData.detail === 2 ? 1 : 0]; m.layers.mask = on ? 1 : 0; }
  }
  /* Ferne Einzelobjekte (Häuser, Buden, Fahrzeuge, Deko anderer Inseln – keine Detail-Kacheln, keine großen Inselteile) im Nebel nicht zeichnen.
     Am Handy (niedrigere Grafikstufe) früher: spart viele Dreiecke. Liste alle 20 s neu (Gebautes, neue Objekte). ?far=0 schaltet es aus. */
  const FAR_D = [520, 400, 340, 290, 240], FAR_ON = !/[?&]far=0/.test(location.search), farV = new THREE.Vector3(); let farList = null, farT = 0, farAge = 0;
  function cullFar(dt) {
    if (!FAR_ON || (farT -= dt) > 0) return; farT = .5; farAge -= .5;
    if (!farList || farAge <= 0) { farAge = 20; farList = []; scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.detail || !o.frustumCulled) return; const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return; if ((g.index ? g.index.count : g.attributes.position.count) < 600) return; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 50) return; farList.push(o); }); }
    const all = tv.splitOn && tv.splitOn(), cp = camera.position, lim = Math.min(FAR_D[quality] || FAR_D[1], scene.fog ? scene.fog.far : 1e9);
    for (const o of farList) { const s = o.geometry.boundingSphere; if (!s) continue; farV.copy(s.center).applyMatrix4(o.matrixWorld); const far = !all && cp.distanceTo(farV) - s.radius * o.matrixWorld.getMaxScaleOnAxis() > lim;
      if (far) { if (o.layers.mask === 1) { o.layers.mask = 0; o.userData.fc = 1; } } else if (o.userData.fc) { o.userData.fc = 0; if (o.layers.mask === 0) o.layers.mask = 1; } }
  }
  /* Stabil: ein Fehler in einem einzelnen Spielteil hält das Bild nicht mehr an – das Bild wird trotzdem gezeichnet, der Fehler einmal gemeldet */
  function draw(dt) {
    const c = camera.position; if (dt && NG.on) { const v = P.veh, far = Math.min(16, cam.dist * 1.6), fx0 = (v ? v.x : P.x), fz0 = (v ? v.z : P.z); NG.frame(dt, t, fx0 - Math.sin(cam.yaw) * far, fz0 - Math.cos(cam.yaw) * far, roomIn ? 0 : night, roomIn ? 0 : wxK, atlIn || !!(roomIn && roomIn.mood === 'hoehle')); }
    if (NG.on) renderer.info.reset(); if (tv.render()) return; if (NG.render) NG.render(scene, camera); else renderer.render(scene, camera);
  }
  const frameErr = new Set();
  function frame(now) {
    try { frameStep(now); } catch (e) {
      const k = String(e && e.message); if (!frameErr.has(k)) { frameErr.add(k); setTimeout(() => { throw e; }, 0); }
      try { if (!graphicsLost) renderer.render(scene, camera); } catch (e2) { }
    }
  }
  function frameStep(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now; if (dt > .1) dt = .1; if (dt <= 0) return;
    if (graphicsLost) return;
    pad.update(dt); /* Controller (Gamepad) */
    if (state !== 'play' || dt >= .1) { if (state !== 'play') { fpsAcc = fpsN = 0; qWarm = 0; } } else if (qWarm < 8) { qWarm += dt; fpsAcc = fpsN = 0; } else { fpsAcc += dt; fpsN++; } /* Laden, Menü und einzelne Hänger zählen nicht mit */
    if (fpsN >= 45) {
      const avg = fpsAcc / fpsN; fpsAcc = fpsN = 0;
      if (save.gfx !== 'sharp') {
        /* unter ~25 Bildern/s eine Stufe einfacher, ab ~38 Bildern/s wieder eine Stufe schöner. Eine Stufe, die zweimal zu schwer war, bleibt für diese Runde aus */
        if (avg > (quality > 2 ? .055 : .040)) { fastCount = 0; if (++lowCount >= 3 && quality < 4) { qDrop[quality]++; lowCount = 0; setQuality(quality + 1); } }
        else if (avg < .026 && quality > baseQuality() && qDrop[quality - 1] < 2) { lowCount = 0; if (++fastCount >= 4) { fastCount = 0; setQuality(quality - 1); } }
        else { lowCount = 0; fastCount = 0; }
      }
    }
    if (state === 'pause') { updateParent(dt); tv.update(dt, t); draw(); return; } // Eltern-Knopf (gedrückt halten) liegt im Pause-Menü
    t += dt;
    if (mini.active) { mini.update(dt); updateGame(dt); kids.update(dt); sendNet(dt); if (state !== 'menu') A.music(dt, night > .5, (() => { const mg = mini.GAMES[mini.kind]; return mg && 'zone' in mg ? mg.zone : 'insel'; })()); return; }
    if (Math.abs(nightT - night) > .002) { night += clamp(nightT - night, -dt * .8, dt * .8); applyNight(); }
    if (state === 'play') { updatePlayer(dt); updateMission(dt); }
    else if (state === 'menu') { char.group.position.set(P.x, 0, P.z); char.group.rotation.y = P.h; char.pose(t * 2, 0, Math.sin(t) > .6); }
    updateWorldActors(dt); updateRange(dt); updateRemote(dt); innen.update(dt); cheats.update(dt, t); acc.update(dt, t, char); istory.update(dt); museum.update(dt, t); basteln.update(dt, t); bachtal.update(dt, t); gebiete.update(dt, t); wuensche.update(dt, t); einstieg.update(dt, state === 'play'); if (cheats.inf() && save.stars < 999999) { save.stars = 999999; $('starN').textContent = save.stars; } smode.update(dt, t); fussball.update(dt, performance.now() / 1000); huepf.update(dt, t); taschi.update(dt, performance.now() / 1000); portale.update(dt, performance.now() / 1000); flair.update(dt, performance.now() / 1000); wunsch.update(dt, performance.now() / 1000); dlg.update(); maerchen.update(dt, performance.now() / 1000); schluessel.update(dt, performance.now() / 1000); sammeln.update(dt, performance.now() / 1000); if (shareT > 0 && (shareT -= dt) <= 0) shareRoom(); if ((roomSigT -= dt) <= 0) { roomSigT = 1.2; const sg = []; for (const [id] of remoteRooms) if (remote.has(id)) sg.push(id + slotOf(id)); if (sg.sort().join() + '|' + mySlot() !== roomSig) refreshRooms(); } schatz.update(dt, performance.now() / 1000); tafeln.update(dt); updateEmojis(dt); updateBubbles(dt); updateGame(dt); kids.update(dt); cinema.update(); story.update(dt, state === 'play', { hud: $('mission').hidden, idle: !P.veh && !mission && !shopOpen && !guideOpen && !parentOpen && !kids.busy() && !cinema.open }); updateGuide(dt); updateParent(dt); garden.update(dt, t); farm.update(dt, t); weather.update(dt, t); town.update(dt, t); beauty.update(dt, t, night, weather.wx); updateParties(dt); camp.update(dt, t, night); { const kk = Math.max(weather.wx, combat.dim); if (Math.abs(kk - wxK) > .004) { wxK = kk; applyWx(); } } pool.update(dt, t); bade.update(dt, t); mplus.update(dt, t); themen.update(dt, t); schwamm.update(dt, t); raetsel.update(dt, t); play.update(dt, t); obby.update(dt, t); park.update(dt, t); tycoon.update(dt, t); rainbow.update(dt, t); pups.update(dt, t); dampf.update(dt, t); drachen.update(dt, t); prisma.update(dt, t); einsatz.update(dt, t); express.update(dt, t); parcours.update(dt); gadgets.update(dt, t); meta.update(dt, t); sendNet(dt); updateFlatsLife(dt); updateSleep(dt);
    if (state === 'play') { feel.update(dt, t); fun.update(dt, t); combat.update(dt, t); } build.update(dt, t); vox.update(dt, t); atlantis.update(dt, t); zotik.update(dt, t); wald.update(dt); gear.update(); radio.update(dt, t); autoRadio.update(dt); wasch.update(dt); if (build.active && vox.count !== lastVC) { lastVC = vox.count; updateBuildCount(); }
    W.update(t, dt, night); cozy.update(dt, t, P.x, P.z, P.y, atlIn || !!(innen && innen.inside)); bewuchs.update(dt, P.x, P.z, atlIn || !!(innen && innen.inside)); fx.update(dt, renderer.domElement.height);
    tv.update(dt, t); updateCamera(dt);
    if (state === 'play') { hudTick -= dt; if (hudTick <= 0) { hudTick = .1; updateButtons(false); updateArrow(); updateGauge(); } }
    if (state !== 'menu') A.music(dt, night > .5, BI.zoneAt(P.x, P.z, { cinema: cinema.open, obby: obby.run }));
    if (toastT > 0) { toastT -= dt * 1000; if (toastT <= 0) $('toast').classList.remove('show'); }
    if (saveT > 0) { saveT -= dt; if (saveT <= 0) persist(); }
    if (state === 'play') { miniTick -= dt; if (miniTick <= 0) { miniTick = .08; drawMini(); } }
    if ((snapT -= dt) <= 0) { snapT = 2; snapFigures(); }
    feel.after(); cullChars(dt); cullDetail(dt); cullFar(dt); updateContactShadows(); draw(dt);
  }
  spawnRC(true); for (const tv of BI.TOYVEH) if (save.owned.includes(tv)) spawnRC(true, tv);
  { const L = $('loading'); L.hidden = true; if (!navigator.webdriver) { L.classList.add('out'); setTimeout(() => L.classList.remove('out'), 720); } } $('menu').hidden = false; if (!document.body.classList.contains('touch')) $('bStart').focus({ preventScroll: true });
  const resume = takeRecentSession();
  if (resume) {
    if (resume.mode === 'story' || resume.mode === 'free') { smode.setMode(resume.mode, true); syncMode(); }
    startPlay(); { const onI = Number.isFinite(resume.x) && Number.isFinite(resume.z) && (W.isles || []).some(I => Math.hypot(resume.x - I.x, resume.z - I.z) < I.R + 4); /* Inseln weit draußen (Wald-Insel, Wunsch-Insel …) behalten ihre Position */ P.x = onI ? resume.x : clamp(resume.x, -420, 420); P.z = onI ? resume.z : clamp(resume.z, -420, 420); } P.h = resume.h; P.y = 0; P.vy = 0; cam.yaw = P.h + Math.PI; updateHud(); say('🌈 Du bist wieder da!', 2200);
  }
  /* Konsolen-Steuerung im Startmenü: Pfeiltasten / Steuerkreuz wählen, Enter / A öffnet, Esc / B geht zurück */
  { const btns = () => [...$('menu').querySelectorAll('[data-v]:not([hidden]) button')].filter(b => !b.disabled && b.offsetParent), live = () => state === 'menu' && !$('menu').hidden && !mpOpen && !creating && !tv.open; /* Fernseher-Fenster offen: Pfeile gehören dem Fenster */
    const move = d => { const l = btns(); if (!l.length) return; const i = l.indexOf(document.activeElement); l[(i < 0 ? 0 : (i + d + l.length) % l.length)].focus({ preventScroll: true }); A.pop && A.pop(); };
    const back = () => { const v = $('menu').dataset.v; if (v === 'slots') menuView('home'); };
    addEventListener('keydown', e => { if (tv.open && state === 'menu') { const k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code]; if (k) { tv.panelNav(k); e.preventDefault(); } return; }
      if (!live() || (e.target && e.target.tagName === 'INPUT')) return; const k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.code]; if (k) { A.resume(); move(k); e.preventDefault(); } else if (e.code === 'Escape') { back(); e.preventDefault(); } });
    const pad = {}; setInterval(() => {
      const tvo = tv.open && state === 'menu'; if ((!live() && !tvo) || !navigator.getGamepads) return; const gp = [...navigator.getGamepads()].find(Boolean); if (!gp) return;
      const on = (n, v) => { const was = pad[n]; pad[n] = v; return v && !was; }, b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (tvo) { if (on('l', b(14) || b(12) || ax < -.6 || ay < -.6)) tv.panelNav(-1); if (on('r', b(15) || b(13) || ax > .6 || ay > .6)) tv.panelNav(1); if (on('a', b(0))) tv.panelPress(); return; }
      if (on('l', b(14) || b(12) || ax < -.6 || ay < -.6)) move(-1); if (on('r', b(15) || b(13) || ax > .6 || ay > .6)) move(1);
      if (on('a', b(0))) { const f = document.activeElement; if (f && f.closest('#menu')) f.click(); } if (on('b', b(1))) back();
    }, 100); }
  requestAnimationFrame(frame);
  // Test-/Debug-Zugriff
  /* In der App eingebettet und im Vollbild liegt oben rechts deren Schließen-Knopf über unseren Knöpfen → Leiste etwas nach unten */
  { const hostFix = () => { let emb = false; try { emb = window.parent !== window; } catch (e) { emb = true; } document.body.classList.toggle('hostfs', emb && innerHeight > (screen.height || 0) * .88); }; hostFix(); addEventListener('resize', hostFix); }
  const bewuchs = BI.createBewuchs({ scene, W, P, ziele: () => DEST, leute: () => town.folk, lite: !!save.eco || coarse || BI.NG.soft && BI.NG.force !== '1' }); /* Bäume, Blumen, Gras auf freien Wiesen aller Inseln (js/bewuchs.js) */
  const cozy = BI.Cozy ? BI.Cozy.build({ W, scene, coarse, eco: !!save.eco }) : { update() {} }; /* Gras im Wind + Blumenwiesen (js/gemuetlich.js) – nach allen Bauten, damit nichts in Häusern wächst */
  window.__bi = { gebiete, bewuchs, feel, acc, museum, basteln, bachtal, wuensche, einstieg, konsole, themen, gear, wald, taschi, portale, flair, freunde, wunsch, huepf, dlg: () => dlg, openShop, shopItems: () => SHOP, buyItem, setEq, callVeh, vehicleList, kids, istory, setPet, pup, setPetHome, cheats, buch, bugs, kb, pad, smode, footNow, innen, tv, bade, mplus, schwamm, raetsel, schluessel, sammeln, gotHeart, giveHeart, remoteRooms, remote, get ride() { return ride; }, startRide, endRide, nearRide, life, home, radio, autoRadio, wasch, zotik, atlantis, vox, bauland, fussball, maerchen, schatz, DEST, tafeln, drachen, prisma, dampf, arcade, einsatz, pups, rainbow, story, cinema, charOpts, park, tycoon, pack, meta, gadgets, parcours, obby, express, answerOffer, get offer() { return offer; }, fun, fx, starMesh, play, npcLine, talkNpc, get bubbles() { return bubbles; }, W, scene, buildChar, npcs, sendParty, visitFlat, parties, weather: () => weather, kitchen, town, camp, combat, boardTrain, nearStation, room, flatNear, flatAct, flats, kids, cam, openGuide, setGuide, beamTo, get guide() { return guide; }, openParent, closeParent, applyEco, DEST, garden, farm, pool, placeNear, placeAct, saveNow, switchSlot, exportSlot, SLOT, get t() { return t; }, kids, mini, openGames, closeGames, startGame, get gamesOpen() { return gamesOpen; }, get emosN() { return emos.length; }, sendEmoji, startGame, get gm() { return gm; }, showEmoji, flats, FB, flatNear, flatAct, startSleep, goHome, openWard, closeWard, get sl() { return sl; }, get wardOpen() { return wardOpen; }, mySlot, setPet, pup, refreshPickers, net, remote, openMp, mpShow, say, range, rs, RG, nearRange, openRange, beginRange, exitRange, rangeShoot, hannes, SHIP, onDeck, nearChest, openChest, chestCd: () => chestCd, boat: boatV, renderQuick, closeQuick, pap, SHOP, buyItem, openShop, closeShop, get shopOpen() { return shopOpen; }, nearCounter, inShop, spawnRC, pup, fun, build, doPunch, platPeople, trainDoors, get pax() { return pax; }, toggleBuild: () => toggleBuild(), toggleEgo: () => toggleEgo(), doFun: k => doFun(k), P, W, cam, inp, keys, vehicles, train, trainVeh, stars, npcs, animals, get state() { return state; }, get mission() { return mission; }, get save() { return save; }, enter, leave, nearVehicle, startPlay, pause, setNight: n => { nightT = n; }, get quality() { return quality; }, renderer, camera, rainbow }; window.__biInitializing = false;
  if (/[?&]dbg=1\b/.test(location.search)) { const sc = document.createElement('script'); sc.src = 'js/dbg.js?v=1'; document.head.appendChild(sc); }
})();

