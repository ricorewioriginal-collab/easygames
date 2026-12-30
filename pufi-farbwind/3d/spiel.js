/* Pufi & der Farbwind 3D – Spiellogik: Level, Physik, Pufi, Gegner, Boss, Kamera, Eingabe (Tastatur, Maus, Touch, Controller), Menüs.
 * Eigene Figuren und Welten; Bosse, Minispiele, Hindernisse und Szenen liegen in eigenen Dateien (bosse.js, hexe.js, hindernisse.js, szenen.js). */
(function () {
  'use strict';
  const T = window.THREE, G = window.PufiGrafik, K = window.PufiKlang, W = window.PufiWelten;
  const $ = id => document.getElementById(id);
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, f) => a + (b - a) * f;
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const IS_TOUCH = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  // ---------- Speicher ----------
  const SKEY = 'easygames.pufi-farbwind.3d', OKEY = 'easygames.pufi-farbwind.3d-opt';
  const load = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch (e) { return d; } };
  const save = load(SKEY, { unlocked: 1, best: {}, coins: 0 });
  ['mini', 'beutel', 'szenen', 'fund', 'best'].forEach(k => { if (!save[k] || typeof save[k] !== 'object') save[k] = {}; });
  const opt = load(OKEY, { music: 0.7, sfx: 0.85, quality: 'auto', invX: false, invY: false, sens: 1, autoCam: true, vib: true, sound: true, leicht: false, wackel: true, skin: 'rosa' });
  const store = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); localStorage.setItem(OKEY, JSON.stringify(opt)); } catch (e) { } };
  Object.assign(K.opt, { music: opt.music, sfx: opt.sfx, on: opt.sound });
  const quality = opt.quality === 'auto' ? (IS_TOUCH || (navigator.deviceMemory || 8) < 4 ? 'mittel' : 'hoch') : opt.quality;

  // ---------- Physik-Konstanten ----------
  const RUN = 8, GRAV = 32, JUMP = 12, RAD = 0.42, STEP = 0.55, HGT = 1.5, MAXEGG = 6;
  const SPRING = 19.5, SPRING_P = 24, ROLL = 13.5, maxHp = () => opt.leicht ? 6 : 4;

  // ---------- Szene ----------
  const canvas = $('gl');
  G.init(canvas, quality); G.initPost(quality !== 'niedrig' && !/nopost/.test(location.search)); G.initCave();
  const scene = G.scene, camera = G.camera;
  let prBase = Math.min(window.devicePixelRatio || 1, quality === 'hoch' ? 2 : quality === 'mittel' ? 1.5 : 1), prScale = 1;
  function resize() { G.resize(innerWidth, innerHeight, prBase * prScale * (S.retro ? 0.34 : 1)); }
  const pufi = G.makePufi(opt.skin); scene.add(pufi);
  const shadowBlob = G.makeShadow(); scene.add(shadowBlob);
  const trail = G.makeTrail(16); scene.add(trail);
  const clouds = G.cloudLayer(18, 20, 150); scene.add(clouds);
  let H, B, M, Z;   // Hindernisse, Bosse, Hexen-Minispiele, Szenen (eigene Dateien, siehe unten)
  const PU = pufi.userData; scene.add(PU.tongue, PU.tip);   // Zunge in Weltkoordinaten (nicht als Kind von Pufi)

  // ---------- Zustand ----------
  const S = { mode: 'boot', view: '', li: 0, L: null, time: 0, lives: 5, retro: false, attract: true, banner: 0, grau: null, caveW: 0, mini: null, hudText: '', wechsel: 0, stop: 0 };
  const P = {
    pos: new T.Vector3(), vel: new T.Vector3(), face: 0, ground: null, wasGround: false, coyote: 0, jumpBuf: 0, flutter: 1, fluttering: false, pound: 0, poundT: 0,
    tongue: null, mouth: null, eggs: [], aim: false, aimT: 0, inv: 0, hp: 4, funken: 0, el: 0, roll: 0, rollCd: 0, rollAir: false, zug: null, treffer: 0, phase: 0, squash: 0, dead: 0, airT: 0, hist: [], cheer: 0, lastSafe: null, feder: 0, magnet: 0, rainbow: 0
  };
  // ---------- Level-Aufbau ----------
  const SHARED_GEO = new Set([G.coinGeo, G.starGeo, G.eggGeo]);
  const SHARED_MAT = new Set(Object.values(G.mats).flat());
  function disposeGroup(g) {
    g.traverse(o => {
      if (o.geometry && !SHARED_GEO.has(o.geometry)) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!SHARED_MAT.has(m)) m.dispose(); });
    });
  }
  function solidBox(x, y, z, w, h, d, kind, ref) { return { t: 'box', x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y, z0: z - d / 2, z1: z + d / 2, kind, ref, on: true, dx: 0, dy: 0, dz: 0 }; }
  function solidCyl(x, y, z, r, h, kind, ref) { return { t: 'cyl', x, z, r, y0: y - h, y1: y, kind, ref, on: true, dx: 0, dy: 0, dz: 0 }; }
  function moveSolid(s, dx, dy, dz) { s.dx = dx; s.dy = dy; s.dz = dz; if (s.t === 'box') { s.x0 += dx; s.x1 += dx; s.z0 += dz; s.z1 += dz; } else { s.x += dx; s.z += dz; } s.y0 += dy; s.y1 += dy; }
  // Inseln laufen nach unten spitz zu: Radius in der Tiefe dy unter der Oberkante (wie G.island)
  function rAt(s, y) {
    if (!s.taper) return s.r; const dy = s.y1 - y; if (dy <= 0.35) return s.r;
    const f = Math.min(1, (dy - 0.35) / Math.max(0.5, s.taper - 0.35)); return Math.max(0.15, s.r * (1.02 - 0.15 * f) * (1 - Math.pow(f, 2.2) * 0.92));
  }
  function inFoot(s, x, z, m) { return s.t === 'box' ? x >= s.x0 - m && x <= s.x1 + m && z >= s.z0 - m && z <= s.z1 + m : Math.hypot(x - s.x, z - s.z) <= s.r + m; }
  function pushOut(s, p, rad) {
    if (s.t === 'cyl') { const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), R = rAt(s, Math.min(s.y1, p.y + HGT)) + rad; if (d >= R) return null; const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0; p.x = s.x + nx * R; p.z = s.z + nz * R; return [nx, nz]; }
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
    if (d >= rad) return null;
    if (d > 1e-4) { p.x = cx + dx / d * rad; p.z = cz + dz / d * rad; return [dx / d, dz / d]; }
    const pen = [[p.x - s.x0, -1, 0], [s.x1 - p.x, 1, 0], [p.z - s.z0, 0, -1], [s.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
    if (pen[1]) p.x = pen[1] < 0 ? s.x0 - rad : s.x1 + rad; else p.z = pen[2] < 0 ? s.z0 - rad : s.z1 + rad; return [pen[1], pen[2]];
  }
  function topBelow(x, y, z, m = 0) { let best = null; if (!S.L) return null; for (const s of S.L.solids) if (s.on && s.y1 <= y + 0.05 && inFoot(s, x, z, m) && (!best || s.y1 > best.y1)) best = s; return best; }

  function buildLevel(i) {
    if (S.L) { scene.remove(S.L.group); disposeGroup(S.L.group); S.L = null; }
    const def = typeof i === 'object' ? i : W.LEVELS[i], th = def.theme, grp = new T.Group(); scene.add(grp); if (typeof i === 'object') i = -1;
    G.setTheme(th); G.applyEnv(th); G.setCave(0); S.caveW = 0; S.wechsel = 0; P.zug = null; P.eggs = [];
    const L = { def, i, group: grp, solids: [], items: [], enemies: [], lifts: [], crumbles: [], fblocks: [], winds: [], clouds: [], eggs: [], deco: [], eblocks: [], zone: null, boss: null, goal: null, greifs: [], haz: [], zauber: [], tueren: [], hoehlen: [], falls: [], marks: [], schollen: [], drops: [],
      signs: [], shots: [], counts: { red: 0, flowers: 0, coins: 0 }, totals: W.totals(def), switchT: 0, time: 0, done: false, bubble: null, check: new T.Vector3(...def.start), checkYaw: def.startYaw ?? Math.PI, rings: [] };
    S.L = L;
    const add = (o, x, y, z) => { o.position.set(x, y, z); grp.add(o); return o; };
    const grassSpots = [];
    const mkPlat = (o, hidden) => {
      const mat = o.mat === 'retro' ? G.mats.retro[o.tile || 0] : G.mats[o.mat] || G.mats.holz;   // holz, stein, honig, wolke, eis, kristall, moos …
      const geo = o.mat === 'retro' ? G.boxUV(o.w, o.h, o.d, 1.5) : G.roundBox(o.w, o.h, o.d, o.mat === 'wolke' ? 0.35 : 0.16);
      const mesh = new T.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; add(mesh, o.x, o.y, o.z);
      const s = solidBox(o.x, o.y, o.z, o.w, o.h, o.d, o.k, { o, mesh }); L.solids.push(s);
      if (o.mat === 'wolke') { const puff = new T.Group(); for (let k = 0; k < 4; k++) { const b = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), G.mats.wolke); b.position.set((Math.random() - 0.5) * o.w, -o.h * 0.6, (Math.random() - 0.5) * o.d); b.scale.set(1.4, 0.7, 1.2); puff.add(b); } mesh.add(puff); }
      if (hidden) { s.on = false; mesh.visible = false; }
      return s;
    };
    L.mkPlat = mkPlat; const fund = save.fund[def.id] || (save.fund[def.id] = { b: [], r: [] }), nr = { bluete: 0, rot: 0 };
    const def2 = def.items;
    def2.forEach(o => {
      if (H.build(o, L, add)) return;
      switch (o.k) {
        case 'insel': {
          const g = G.island(o.r, o.h, th); add(g, o.x, o.y, o.z); { const sc = solidCyl(o.x, o.y, o.z, o.r, o.h, 'insel', { o }); sc.taper = o.h; L.solids.push(sc); } if (G.theme.grassOn) grassSpots.push(o);
          break;
        }
        case 'plat': mkPlat(o); break;
        case 'broeckel': { const s = mkPlat(Object.assign({}, o, { mat: 'broeckel' })); s.kind = 'broeckel'; L.crumbles.push({ s, o, t: -1, back: 0, mesh: s.ref.mesh, home: s.ref.mesh.position.clone() }); break; }
        case 'farbblock': { const s = mkPlat(Object.assign({}, o, { mat: 'farb' })); s.on = false; s.ref.mesh.material = G.mats.farb; s.ref.mesh.castShadow = false; L.fblocks.push(s); break; }
        case 'lift': { const s = mkPlat(o); s.kind = 'lift'; L.lifts.push({ s, o, mesh: s.ref.mesh, last: new T.Vector3(o.x, o.y, o.z) }); break; }
        case 'pilz': { const m = G.makePilz(); add(m, o.x, o.y, o.z); L.solids.push(solidCyl(o.x, o.y + 0.95, o.z, 0.95, 0.95, 'pilz', { o, mesh: m })); break; }
        case 'eiblock': { const m = G.makeEiblock(o.el); add(m, o.x, o.y, o.z); L.solids.push(solidBox(o.x, o.y + 0.5, o.z, 1, 1, 1, 'eiblock', { o, mesh: m, bump: 0 })); L.eblocks.push(m); break; }
        case 'wolke': {
          const m = G.makeWolke(); add(m, o.x, o.y, o.z); const c = { o, mesh: m, done: false, extra: [] };
          if (o.gibt === 'bluete' && fund.b.includes(90)) { c.done = true; m.visible = false; L.counts.flowers++; }
          if (o.gibt === 'bruecke') o.extra.forEach(e => c.extra.push(mkPlat(e, true)));
          L.clouds.push(c); break;
        }
        case 'wind': { const m = G.makeWindColumn(o.r, o.h); add(m, o.x, o.y, o.z); const w = Object.assign({}, o, { mesh: m, on: !o.aus }); if (o.aus) m.visible = false; L.winds.push(w); break; }
        case 'schalter': { const m = G.makeSchalter(); add(m, o.x, o.y, o.z); L.solids.push(solidCyl(o.x, o.y + 0.6, o.z, 0.85, 0.6, 'schalter', { o, mesh: m })); L.switchObj = m; break; }
        case 'retrozone': {
          const dx = o.bx - o.ax, dz = o.bz - o.az, len = Math.hypot(dx, dz); L.zone = Object.assign({}, o, { dx: dx / len, dz: dz / len, len, yaw: Math.atan2(-dz / len, dx / len) });
          const t = topBelow(o.ax, 50, o.az, 0.5); const gate = G.makePortal(); add(gate, o.ax + L.zone.dx * 0.6, t ? t.y1 : 0, o.az + L.zone.dz * 0.6); gate.rotation.y = Math.atan2(L.zone.dx, L.zone.dz) + Math.PI / 2; break;
        }
        case 'muenze': case 'rot': case 'stern': case 'bluete': {
          let id = -1; if (o.k === 'bluete' || o.k === 'rot') { id = nr[o.k]++; if (fund[o.k === 'bluete' ? 'b' : 'r'].includes(id)) { L.counts[o.k === 'bluete' ? 'flowers' : 'red']++; break; } }
          const m = o.k === 'muenze' ? G.makeCoin(false) : o.k === 'rot' ? G.makePerle() : o.k === 'stern' ? G.makeStar() : G.makeFlower();
          add(m, o.x, o.y, o.z); L.items.push({ k: o.k, id, mesh: m, pos: m.position, taken: false, ph: Math.random() * TAU }); break;
        }
        case 'ring': { const m = G.makeRing(); add(m, o.x, o.y, o.z); L.rings.push({ o, mesh: m, used: false }); break; }
        case 'ziel': { const m = G.makeGoal(); add(m, o.x, o.y, o.z); L.goal = { o, mesh: m, on: !def.boss }; m.visible = !def.boss; break; }
        case 'muffel': case 'flatter': case 'igel': case 'schnapp': case 'hupfer': case 'spucker': case 'wirbel': case 'nebli': case 'rutscher': case 'funki': spawnEnemy(o.k, o); break;
        case 'boss': L.boss = B.make(o, add); break;
        case 'herz': case 'feder': case 'magnet': case 'regen': {
          const m = o.k === 'herz' ? G.makeHerz() : o.k === 'feder' ? G.makeFeder() : o.k === 'magnet' ? G.makeMagnet() : G.makeRegenbogen();
          add(m, o.x, o.y, o.z); L.items.push({ k: o.k, mesh: m, pos: m.position, taken: false, ph: Math.random() * TAU }); break;
        }
        case 'tafel': { const m = G.makeTafel(); add(m, o.x, o.y, o.z); m.rotation.y = 0.25; L.solids.push(solidCyl(o.x, o.y + 1.2, o.z, 0.15, 1.2, 'deko', {})); L.signs.push({ o, mesh: m, cool: 0 }); break; }
        case 'deko': {
          const t = o.typ, sc = o.s || 1, mk = { baum: () => G.makeTree(sc, th), busch: () => G.makeBush(sc, th), fels: () => G.makeRock(sc, th), tanne: () => G.makeTanne(sc), palme: () => G.makePalme(sc), kristall: () => G.makeKristall(sc, th === 'glut' ? '#ff8a4a' : th === 'eis' ? '#9fe6ff' : '#9a8aff'),
            riesenpilz: () => G.makeRiesenpilz(sc, ['#ff7a5a', '#7ab8ff', '#ffb84a'][Math.abs(Math.round(o.x)) % 3]), laterne: () => G.makeLaterne(sc), blumen: () => G.makeBlumen(sc), schneemann: () => G.makeSchneemann(sc), saeule: () => G.makeSaeule(sc, th), leuchtpilz: () => G.makeRiesenpilz(sc * 0.55, ['#4ad0c0', '#a86aff', '#5a9aff'][Math.abs(Math.round(o.x)) % 3]) }[t];
          if (!mk) break; add(mk(), o.x, o.y, o.z).rotation.y = o.x * 1.3 + o.z;
          const col = { baum: [0.35, 2.2], tanne: [0.3, 1.2], palme: [0.28, 3], riesenpilz: [0.4, 2.2], laterne: [0.12, 2.2], schneemann: [0.55, 1.6], saeule: [0.45, 3.2], fels: [0.85, 1], kristall: [0.5, 1.6] }[t];
          if (col) L.solids.push(solidCyl(o.x, o.y + col[1] * sc, o.z, col[0] * sc, col[1] * sc, t === 'fels' ? 'fels' : 'deko', {}));
          if (t === 'riesenpilz') L.solids.push(solidCyl(o.x, o.y + 2.85 * sc, o.z, 1.35 * sc, 0.5 * sc, 'plat', { o }));
          break;
        }
        case 'baum': add(G.makeTree(o.s, th), o.x, o.y, o.z).rotation.y = o.x * 1.7; L.solids.push(solidCyl(o.x, o.y + 2.2 * o.s, o.z, 0.35 * o.s, 2.2 * o.s, 'deko', {})); break;
        case 'busch': add(G.makeBush(o.s, th), o.x, o.y, o.z).rotation.y = o.z; break;
        case 'fels': add(G.makeRock(o.s, th), o.x, o.y, o.z).rotation.y = o.x; L.solids.push(solidCyl(o.x, o.y + 0.9 * o.s, o.z, 0.85 * o.s, 1, 'fels', {})); break;
      }
    });
    const gc = quality === 'hoch' ? 9000 : quality === 'mittel' ? 3500 : 0;
    if (gc && grassSpots.length) { const gf = G.grassField(grassSpots, gc); if (gf) grp.add(gf); }
    // Ferne Inseln als Kulisse
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + i, r = 140 + (k % 3) * 40, isl = G.island(14 + (k % 3) * 8, 18, th); isl.position.set(Math.cos(a) * r, -4 + (k % 4) * 6, Math.sin(a) * r - 40); grp.add(isl); }
    // Spieler an den Start
    resetPlayer(L.check, def.startYaw ?? Math.PI, true);
    S.retro = false; document.body.classList.remove('retro'); K.setRetro(false);
    return L;
  }
  // Gegnerwerte: Radius, Höhe, essbar (Zunge), Draufspringen besiegt
  const ENEMY = {
    muffel: { r: 0.55, h: 1.1, edible: true, stomp: true }, flatter: { r: 0.55, h: 0.7, edible: true, stomp: true }, igel: { r: 0.75, h: 1.1, edible: false, stomp: false },
    schnapp: { r: 0.6, h: 1.8, edible: false, stomp: false }, hupfer: { r: 0.55, h: 1.1, edible: true, stomp: true }, spucker: { r: 0.6, h: 1.6, edible: false, stomp: true },
    wirbel: { r: 0.65, h: 1.3, edible: false, stomp: false }, nebli: { r: 0.5, h: 1.0, edible: true, stomp: true }, rutscher: { r: 0.55, h: 1.1, edible: true, stomp: true }, funki: { r: 0.5, h: 1.0, edible: true, stomp: true }
  };
  const EI_VON = { flatter: 'wind', nebli: 'frost', rutscher: 'frost', funki: 'glut' };
  function enemyMesh(k, i = 0) {
    return k === 'muffel' ? G.makeMuffel(i) : k === 'flatter' ? G.makeFlatter() : k === 'igel' ? G.makeIgel() : k === 'schnapp' ? G.makeSchnapp() : k === 'hupfer' ? G.makeHupfer() :
      k === 'spucker' ? G.makeSpucker() : k === 'wirbel' ? G.makeWirbel() : k === 'nebli' ? G.makeNebli() : k === 'funki' ? G.makeFunki() : G.makeRutscher();
  }
  function spawnEnemy(k, o) {
    const L = S.L; let m;
    m = enemyMesh(k, L.enemies.length);
    m.position.set(o.x, o.y, o.z); L.group.add(m);
    const D = ENEMY[k];
    const e = { k, o, mesh: m, pos: m.position, base: new T.Vector3(o.x, o.y, o.z), alive: true, t: Math.random() * 10, r: D.r, h: D.h,
      edible: D.edible, stomp: D.stomp, ang: Math.random() * TAU, state: 'walk', squash: 0, face: 0, cd: 1 + Math.random() * 2, hop: null, stun: 0 };
    L.enemies.push(e); return e;
  }
  function resetPlayer(pos, yaw, full) {
    P.pos.copy(pos); P.vel.set(0, 0, 0); P.face = yaw; P.ground = null; P.pound = 0; P.tongue = null; P.aim = false; P.inv = full ? 0 : 1.5; P.flutter = 1; P.dead = 0; P.feder = P.magnet = P.rainbow = 0; P.roll = 0; P.rollAir = false; P.zug = null; P.hp = maxHp(); PU.tongue.visible = PU.tip.visible = false;
    P.hist = []; if (full) { P.mouth = null; P.funken = 0; P.treffer = 0; } P.lastSafe = P.pos.clone();
    cam.yaw = yaw + Math.PI; cam.pitch = 0.32; cam.ty = pos.y + 1.3; cam.tx = pos.x; cam.tz = pos.z; cam.manual = 0;
  }

  // ---------- Eingabe ----------
  const keys = new Set();
  const IN = { mx: 0, my: 0, lx: 0, ly: 0, jump: false, tongue: false, throw: false, pound: false, cam: false, pause: false, music: false, zoom: 0 };
  const prev = {}; const edge = {};
  const touch = { mx: 0, my: 0, lx: 0, ly: 0, btn: {} };
  const mouse = { lx: 0, ly: 0 };
  const forced = {};   // Testschnittstelle
  let lastDevice = IS_TOUCH ? 'touch' : 'keys';
  addEventListener('keydown', e => {
    if (e.target && e.target.matches && e.target.matches('input[type=text],textarea')) return;
    K.init();
    if (S.mode === 'boot') { e.preventDefault(); bootStart(); return; }
    if (S.mode === 'szene') { e.preventDefault(); if (!e.repeat) { if (e.code === 'Escape' || e.code === 'KeyB') Z.stop(); else Z.weiter(); } return; }
    if (!$('screen').hidden) { menuKey(e); return; }
    keys.add(e.code); lastDevice = 'keys'; setTouchUI();
    if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault();
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat && S.mode === 'play') openPause();
    if (e.code === 'KeyM' && !e.repeat) toggleSound();
    if (e.code === 'KeyF' && !e.repeat) toggleFull();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => { keys.clear(); touch.btn = {}; touch.mx = touch.my = 0; if (S.mode === 'play') openPause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.mode === 'play') openPause(); });
  // Maus: ziehen = Kamera, Rad = Zoom
  let drag = null;
  canvas.addEventListener('pointerdown', e => {
    K.init();
    if (S.mode === 'boot') { bootStart(); return; }
    if (S.mode === 'szene') { Z.weiter(); return; }
    if (e.pointerType === 'touch') { if (e.clientX < innerWidth * 0.42) return; lastDevice = 'touch'; setTouchUI(); }
    if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
  });
  canvas.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const k = e.pointerType === 'touch' ? 0.009 : 0.005; mouse.lx += (e.clientX - drag.x) * k; mouse.ly += (e.clientY - drag.y) * k; drag.x = e.clientX; drag.y = e.clientY; });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => canvas.addEventListener(t, e => { if (drag && drag.id === e.pointerId) drag = null; }));
  canvas.addEventListener('wheel', e => { cam.zoom = clamp(cam.zoom + Math.sign(e.deltaY) * 0.08, 0.65, 1.5); }, { passive: true });
  $('boot').addEventListener('pointerdown', () => { K.init(); bootStart(); });
  $('cine').addEventListener('pointerdown', e => { if (e.target.id === 'cineSkip') return; lastDevice = e.pointerType === 'touch' ? 'touch' : lastDevice; Z.weiter(); }); $('cineSkip').addEventListener('click', () => { K.sfx('back'); Z.stop(); });
  // Touch: Stick links, Knöpfe rechts
  const stickZone = $('stickZone'), stickBase = $('stickBase'), knob = $('stickKnob'); let stickId = null, sx = 0, sy = 0;
  stickZone.addEventListener('pointerdown', e => { e.preventDefault(); K.init(); lastDevice = 'touch'; if (stickId !== null) return; stickId = e.pointerId; stickZone.setPointerCapture(e.pointerId); const r = stickZone.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; stickBase.style.left = (sx - r.left) + 'px'; stickBase.style.top = (sy - r.top) + 'px'; stickBase.classList.add('active'); });
  stickZone.addEventListener('pointermove', e => { if (e.pointerId !== stickId) return; let dx = (e.clientX - sx) / 45, dy = (e.clientY - sy) / 45; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } touch.mx = dx; touch.my = dy; knob.style.transform = `translate(${dx * 32}px,${dy * 32}px)`; });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => stickZone.addEventListener(t, e => { if (e.pointerId !== stickId) return; stickId = null; touch.mx = touch.my = 0; knob.style.transform = ''; stickBase.classList.remove('active'); }));
  document.querySelectorAll('#touch [data-act]').forEach(b => {
    const act = b.dataset.act; let id = null;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); K.init(); id = e.pointerId; try { b.setPointerCapture(id); } catch (x) { } touch.btn[act] = true; b.classList.add('pressed'); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, e => { if (e.pointerId !== id) return; id = null; touch.btn[act] = false; b.classList.remove('pressed'); }));
  });
  function setTouchUI() { const on = lastDevice === 'touch' && S.mode === 'play'; $('touch').hidden = !on; document.body.classList.toggle('touch', lastDevice === 'touch'); }
  let padPrev = [];
  function readPad() {
    let pads = []; try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { }
    for (const p of pads) if (p && p.connected !== false && p.buttons && p.buttons.length >= 4) return p;
    return null;
  }
  function sample(dt) {
    const pad = readPad(), b = i => !!(pad && pad.buttons[i] && pad.buttons[i].pressed), ax = i => { const v = pad && pad.axes[i] || 0; return Math.abs(v) > 0.18 ? (v - Math.sign(v) * 0.18) / 0.82 : 0; };
    const k = c => keys.has(c);
    if (pad && pad.buttons.some(x => x.pressed)) { if (lastDevice !== 'pad') { lastDevice = 'pad'; setTouchUI(); } }
    let mx = (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0) + touch.mx + ax(0) + (b(15) ? 1 : 0) - (b(14) ? 1 : 0);
    let my = (k('KeyS') || k('ArrowDown') ? 1 : 0) - (k('KeyW') || k('ArrowUp') ? 1 : 0) + touch.my + ax(1) + (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
    IN.mx = forced.mx !== undefined ? forced.mx : mx; IN.my = forced.my !== undefined ? forced.my : my;
    const sens = opt.sens * (opt.invX ? -1 : 1), sensY = opt.sens * (opt.invY ? -1 : 1);
    IN.lx = (ax(2) * 2.6 + ((k('KeyE') ? 1 : 0) - (k('KeyQ') ? 1 : 0)) * 2.2) * dt * sens + mouse.lx * sens;
    IN.ly = ax(3) * 1.6 * dt * sensY + mouse.ly * sensY; mouse.lx = mouse.ly = 0;
    const H = {
      jump: k('Space') || k('KeyK') && false || touch.btn.jump || b(0),
      tongue: k('KeyX') || k('KeyJ') || touch.btn.tongue || b(2),
      throw: k('KeyC') || k('KeyK') || touch.btn.throw || b(1) || b(5) || b(7),
      pound: k('KeyV') || k('KeyL') || k('ShiftLeft') || k('ShiftRight') || touch.btn.pound || b(3) || b(4),
      cam: k('KeyR') || touch.btn.cam || b(6) || b(10),
      pause: b(9), music: b(8)
    };
    for (const n in H) { const v = forced[n] !== undefined ? forced[n] : H[n]; edge[n] = v && !prev[n]; IN[n] = v; prev[n] = v; }
    if (S.mode === 'szene' && pad) { if (edge.jump) Z.weiter(); if (edge.throw || edge.pause) Z.stop(); }
    if (edge.pause && S.mode === 'play') openPause();
    if (edge.music) toggleSound();
    padPrev = pad ? pad.buttons.map(x => x.pressed) : [];
    return pad;
  }
  function rumble(ms, strong = 0.5) {
    if (!opt.vib) return;
    const pad = readPad(); try { if (pad && pad.vibrationActuator) pad.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * 0.6 }); } catch (e) { }
    if (lastDevice === 'touch') K.vibrate(Math.min(60, ms));
  }

  // ---------- Kamera ----------
  const cam = { yaw: Math.PI, pitch: 0.32, dist: 8.5, zoom: 1, tx: 0, ty: 0, tz: 0, manual: 9, snap: 0, zoneW: 0 };
  function updateCam(dt) {
    const L = S.L; if (!L) return;
    if (Math.abs(IN.lx) > 1e-4 || Math.abs(IN.ly) > 1e-4) cam.manual = 0; else cam.manual += dt;
    cam.yaw -= IN.lx; cam.pitch = clamp(cam.pitch + IN.ly, -0.15, 1.2);
    if (edge.cam) cam.snap = 0.35;
    const behind = P.face + Math.PI, sp = Math.hypot(P.vel.x, P.vel.z) / RUN;
    if (cam.snap > 0) { cam.snap -= dt; cam.yaw += angDiff(cam.yaw, behind) * Math.min(1, dt * 12); }
    else if (opt.autoCam && cam.manual > 1.4 && sp > 0.3 && !P.aim) { const d = angDiff(cam.yaw, behind); if (Math.abs(d) < 2.3) cam.yaw += d * Math.min(1, dt * 0.9 * sp); }
    // Retro-Zone: feste Seitenansicht
    const inZ = zoneInfo(); cam.zoneW = lerp(cam.zoneW, inZ ? 1 : 0, Math.min(1, dt * 3));
    let yaw = cam.yaw, pitch = cam.pitch, dist = cam.dist * cam.zoom;
    if (L.zone && cam.zoneW > 0.01) { yaw = cam.yaw + angDiff(cam.yaw, L.zone.yaw) * cam.zoneW; pitch = lerp(pitch, 0.12, cam.zoneW); dist = lerp(dist, 12.5, cam.zoneW); if (cam.zoneW > 0.98) cam.yaw = L.zone.yaw; }
    if (L.boss && L.boss.state !== 'wait' && L.boss.state !== 'gone') dist = Math.max(dist, 11.5);
    if (S.mini) dist = Math.max(dist, S.mini.art === 'besen' ? 8.5 : 11.5);
    // Ziel: Spieler, vertikal ruhiger (folgt beim Springen erst später)
    cam.tx = lerp(cam.tx, P.pos.x, Math.min(1, dt * 9)); cam.tz = lerp(cam.tz, P.pos.z, Math.min(1, dt * 9));
    const wantY = P.pos.y + 1.3, grounded = P.ground || P.pos.y + 1.3 < cam.ty - 1.2 || P.pos.y + 1.3 > cam.ty + 3.5 || inZ || (S.mini && S.mini.art === 'besen');
    if (grounded) cam.ty = lerp(cam.ty, wantY, Math.min(1, dt * (P.pos.y + 1.3 < cam.ty ? 7 : 4)));
    const cy = Math.cos(pitch);
    // Kamera-Kollision: nicht durch Inseln, Plattformen oder Wände schauen
    if (!inZ) { const free = camFree(cam.tx, cam.ty + 0.4, cam.tz, Math.sin(yaw) * cy, (Math.sin(pitch) * dist + 0.2) / dist, Math.cos(yaw) * cy, dist); cam.cd = free < (cam.cd ?? dist) ? free : lerp(cam.cd ?? dist, free, Math.min(1, dt * 2.5)); dist = Math.min(dist, cam.cd); } else cam.cd = dist;
    camera.position.set(cam.tx + Math.sin(yaw) * cy * dist, cam.ty + Math.sin(pitch) * dist + 0.6, cam.tz + Math.cos(yaw) * cy * dist);
    const minY = (G.theme ? G.theme.fluidY : -2) + 0.8; if (camera.position.y < minY) camera.position.y = minY;
    camera.lookAt(cam.tx, cam.ty + 0.4, cam.tz);
    // Bosseinzug: Kamera schwenkt zum Wächter
    if (L.boss && L.boss.state === 'intro') { const b = L.boss, f = clamp(b.t / 0.7, 0, 1) * clamp((3.1 - b.t) / 0.5, 0, 1), e = f * f * (3 - 2 * f), a = Math.atan2(P.pos.x - b.pos.x, P.pos.z - b.pos.z) + (b.t - 1.5) * 0.22; const v = new T.Vector3(b.pos.x + Math.sin(a) * 9, b.pos.y + 3.4, b.pos.z + Math.cos(a) * 9); camera.position.lerp(v, e); camera.lookAt(lerp(cam.tx, b.pos.x, e), lerp(cam.ty + 0.4, b.pos.y + 2.4, e), lerp(cam.tz, b.pos.z, e)); }
    S.camYaw = yaw;
  }
  function camHit(x, y, z) {
    for (const s of S.L.solids) {
      if (!s.on || s.kind === 'deko' || s.kind === 'fels' || s.kind === 'eiblock' || s.kind === 'pilz' || s.kind === 'schalter' || s.kind === 'kiste' || s.kind === 'dornen' || y > s.y1 + 0.3 || y < s.y0 - 0.3) continue;
      if (s.t === 'box') { if (x > s.x0 - 0.3 && x < s.x1 + 0.3 && z > s.z0 - 0.3 && z < s.z1 + 0.3) return true; }
      else if (Math.hypot(x - s.x, z - s.z) < rAt(s, y) + 0.3) return true;
    }
    return false;
  }
  function camFree(x, y, z, dx, dy, dz, dist) {
    for (let k = 1; k <= 10; k++) { const f = k / 10 * dist; if (camHit(x + dx * f, y + dy * f, z + dz * f)) return Math.max(2.2, (k - 1) / 10 * dist); }
    return dist;
  }
  function zoneInfo() {
    const z = S.L && S.L.zone; if (!z) return null;
    const px = P.pos.x - z.ax, pz = P.pos.z - z.az, f = (px * z.dx + pz * z.dz), perp = -px * z.dz + pz * z.dx;
    if (f < 0.3 || f > z.len - 0.3 || Math.abs(perp) > z.w + 0.6) return null;
    return { f, perp };
  }

  // ---------- Spieler ----------
  function update(dt) {
    const L = S.L; if (!L) return;
    L.time += dt; S.time += dt;
    G.timeU.value += dt;
    updateWorld(dt);
    H.update(dt); updateDrops(dt); const cw = H.inCave(P.pos) ? 1 : 0; S.caveW = lerp(S.caveW, cw, Math.min(1, dt * 3)); if (Math.abs(S.caveW - (G.caveW || 0)) > 0.002 || S.caveW > 0.01) G.setCave(S.caveW, P.pos);
    if (S.mode === 'play' && L.boss && L.boss.state === 'intro') { P.vel.x = P.vel.z = 0; P.inv = Math.max(P.inv, 0.3); physics(dt); }
    else if (S.mode === 'play' && S.mini && M.control(dt)) { /* Besenritt */ }
    else if (S.mode === 'play') updatePlayer(dt);
    else if (S.mode === 'clearAnim') { P.cheer += dt; P.vel.set(0, P.vel.y, 0); physics(dt); }
    updateEnemies(dt); updateShots(dt);
    updateEggs(dt);
    if (L.boss) B.update(dt); if (S.mini) M.update(dt);
    updatePufiMesh(dt);
  }
  function updatePlayer(dt) {
    const L = S.L;
    if (P.dead > 0) { P.dead -= dt; P.vel.y -= GRAV * dt * 0.4; P.pos.addScaledVector(P.vel, dt); if (P.dead <= 0) loseLife(); return; }
    P.inv = Math.max(0, P.inv - dt);
    // Bewegung relativ zur Kamera
    const yaw = S.camYaw || cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let wx = rx * IN.mx - fx * IN.my, wz = rz * IN.mx - fz * IN.my;
    const zi = zoneInfo();
    if (zi) { const z = L.zone, d = wx * z.dx + wz * z.dz; wx = z.dx * d; wz = z.dz * d; P.pos.x -= -z.dz * zi.perp * Math.min(1, dt * 8); P.pos.z -= z.dx * zi.perp * Math.min(1, dt * 8); }
    if (!!zi !== S.retro) setRetro(!!zi);
    const mag = Math.min(1, Math.hypot(wx, wz));
    if (P.zug) { updateZug(dt); return; }
    P.rollCd = Math.max(0, P.rollCd - dt); if (P.roll > 0) { P.roll -= dt; if (Math.random() < 0.6) G.dust(P.pos.x, P.pos.y, P.pos.z, 1); if (P.roll <= 0) P.rollCd = 0.18; }
    if (P.ground && P.roll <= 0) P.rollAir = false;
    let top = (P.rollAir && !P.ground ? 11 : RUN) * mag * (P.aim ? 0.45 : 1) * (P.pound ? 0 : 1) * (P.rainbow > 0 ? 1.25 : 1);
    const tvx = mag > 0.01 ? wx / Math.max(mag, 1e-3) * top : 0, tvz = mag > 0.01 ? wz / Math.max(mag, 1e-3) * top : 0;
    const icy = P.ground && P.ground.ref && P.ground.ref.o && P.ground.ref.o.mat === 'eis';
    const acc = P.ground ? (icy ? (mag > 0.01 ? 9 : 3.5) : mag > 0.01 ? 42 : 34) : 16;
    P.vel.x += clamp(tvx - P.vel.x, -acc * dt, acc * dt); P.vel.z += clamp(tvz - P.vel.z, -acc * dt, acc * dt);
    if (P.roll > 0) { P.vel.x = Math.sin(P.face) * ROLL; P.vel.z = Math.cos(P.face) * ROLL; if (mag > 0.1) P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 5); }
    else if (P.aim) P.face += angDiff(P.face, Math.atan2(fx, fz)) * Math.min(1, dt * 12);
    else if (mag > 0.1) P.face += angDiff(P.face, Math.atan2(wx, wz)) * Math.min(1, dt * 14);
    // Springen, Flattern, Stampfen
    if (edge.jump) P.jumpBuf = 0.14; else P.jumpBuf = Math.max(0, P.jumpBuf - dt);
    if (P.ground) { P.coyote = 0.11; P.flutter = 1; } else P.coyote = Math.max(0, P.coyote - dt);
    if (P.jumpBuf > 0 && P.coyote > 0 && !P.pound) { P.vel.y = JUMP; P.ground = null; P.coyote = 0; P.jumpBuf = 0; P.squash = -0.25; if (P.roll > 0) { P.roll = 0; P.rollAir = true; } K.sfx('jump'); G.dust(P.pos.x, P.pos.y, P.pos.z, 6); }
    P.fluttering = false;
    if (!P.ground && P.flutter < 1) P.flutter = Math.max(0, P.flutter - dt * (P.feder > 0 ? 0.35 : 1));
    if (!P.ground && IN.jump && !P.pound && P.vel.y < 1 && P.flutter > 0 && P.airT > 0.12) {
      if (P.flutter >= 1) P.flutter = 0.999;
      P.fluttering = true; P.vel.y = Math.min(P.feder > 0 ? 2 : 1.2, P.vel.y + (GRAV * 0.9 + 22 * P.flutter) * dt);
      if (Math.floor(L.time * 9) !== Math.floor((L.time - dt) * 9)) { K.sfx('flutter'); G.dust(P.pos.x, P.pos.y + 0.2, P.pos.z, 2, '#ffffff', 1.2); }
    }
    // Gleiten: Tamo pustet sich zum Ballon auf, wenn der Auftrieb verbraucht ist
    P.gleit = !P.ground && IN.jump && !P.pound && P.flutter <= 0 && P.vel.y < -3.2 && (P.gleitT = (P.gleitT || 0) + dt) < 1.6; if (P.gleit) P.vel.y = Math.max(P.vel.y, -3.4); if (P.ground) P.gleitT = 0;
    if (edge.pound) {
      if (!P.ground && !P.pound) { P.pound = 1; P.poundT = 0.22; P.vel.set(0, 0, 0); K.sfx('pound'); }
      else if (P.ground && P.mouth) layEgg();
      else if (P.ground && P.roll <= 0 && P.rollCd <= 0 && !P.aim) { P.roll = 0.5; K.sfx('roll'); P.squash = 0.2; }
    }
    if (P.pound === 1) { P.poundT -= dt; P.vel.set(0, 0, 0); if (P.poundT <= 0) { P.pound = 2; P.vel.y = -28; } }
    // Zunge
    if (edge.tongue && P.aim) { P.el++; waehle(); } else if (edge.tongue && !P.tongue && !P.pound) { if (P.mouth) spit(); else startTongue(); if (P.zug) return; }
    if (P.tongue) updateTongue(dt);
    // Eier zielen und werfen
    if (edge.throw) {
      if (P.aim) throwEgg();
      else if (P.eggs.length) { P.aim = true; P.aimT = 0; }
      else toast(P.mouth ? 'Mit Y wird aus dem Gefangenen ein Farbei!' : 'Keine Eier! Fang Muffel mit der Blattranke (X) oder stoß ein Nest an.', 2.4);
    }
    if (P.aim) { P.aimT += dt; if (!IN.throw && P.aimT > 0.28) throwEgg(); }
    physics(dt);
    // Wasser/Lava
    if (P.pos.y < G.theme.fluidY - 0.5 && !(S.mini)) { K.sfx('splash'); G.burst(P.pos.x, G.theme.fluidY, P.pos.z, 20, G.theme.fluid === 'lava' ? '#ffb040' : '#ffffff', 6, 0.6); sturz(); if (S.mode !== 'play') return; }
    // Ei-Spur
    const h = P.hist; if (!h.length || h[0].distanceTo(P.pos) > 0.14) { h.unshift(P.pos.clone()); if (h.length > 80) h.pop(); }
    // Einsammeln
    const cx = P.pos.x, cy = P.pos.y + 0.75, cz = P.pos.z;
    for (const it of L.items) if (!it.taken && Math.hypot(it.pos.x - cx, it.pos.y - cy, it.pos.z - cz) < (BIG_ITEM.has(it.k) ? 1.4 : 1.1)) collect(it);
    for (const r of L.rings) if (!r.used && Math.hypot(r.mesh.position.x - cx, r.mesh.position.y - cy, r.mesh.position.z - cz) < 1.8) useRing(r);
    if (L.goal && L.goal.on && !L.done && Math.hypot(L.goal.mesh.position.x - cx, L.goal.mesh.position.z - cz) < 1.9 && Math.abs(L.goal.mesh.position.y - P.pos.y) < 2.5) finishLevel();
    // Windsäulen
    let windNear = 0;
    for (const w of L.winds) { if (w.on === false) continue; const d = Math.hypot(P.pos.x - w.x, P.pos.z - w.z); windNear = Math.max(windNear, 1 - d / 12); if (d < w.r + 0.2 && P.pos.y > w.y - 1 && P.pos.y < w.y + w.h) { P.vel.y = Math.min(10, P.vel.y + 58 * dt); P.flutter = 1; P.pound = 0; if (Math.random() < 0.4) G.particles.emit(P.pos.x + (Math.random() - 0.5) * 2, P.pos.y, P.pos.z + (Math.random() - 0.5) * 2, 0, 6, 0, 0.5, 0.4, 1, 1, 1, 0.8, 0); } }
    K.wind(windNear);
    // Hilfen: Zeitwerte, Magnet, Regenbogen, Hinweistafeln
    if (P.feder > 0) { P.feder -= dt; if (Math.random() < 0.3) G.particles.emit(P.pos.x, P.pos.y + 0.8, P.pos.z, 0, 0.5, 0, 0.6, 0.3, 0.6, 0.9, 1, 0.9, 0); }
    if (P.magnet > 0) { P.magnet -= dt; for (const it of L.items) if (!it.taken && (it.k === 'muenze' || it.k === 'rot' || it.k === 'stern')) { const d = Math.hypot(it.pos.x - cx, it.pos.y - cy, it.pos.z - cz); if (d < 7) it.pos.lerp(new T.Vector3(cx, cy, cz), Math.min(1, dt * 6 / Math.max(0.5, d * 0.4))); } }
    if (P.rainbow > 0) { P.rainbow -= dt; P.inv = Math.max(P.inv, 0); if (Math.random() < 0.8) { const c = new T.Color().setHSL((S.time * 2) % 1, 1, 0.65); G.particles.emit(P.pos.x, P.pos.y + 0.7, P.pos.z, 0, 0.6, 0, 0.6, 0.45, c.r, c.g, c.b, 1, 0); } if (P.rainbow <= 0) K.playMusic(G.theme.music); }
    for (const sg of L.signs) { sg.cool -= dt; if (sg.cool <= 0 && Math.hypot(sg.o.x - P.pos.x, sg.o.z - P.pos.z) < 2.4 && Math.abs(sg.o.y - P.pos.y) < 2) { sg.cool = 9; toast('💡 ' + sg.o.text, 3.6); K.sfx('select'); } }
    // Spürnase: Tamo schnuppert die nächste Farbblüte (Funkenspur)
    L.nase = (L.nase || 0) - dt; if (L.nase <= 0) { L.nase = 0.5; let n = null, nd = 16; for (const it of L.items) if (!it.taken && it.k === 'bluete') { const d = it.pos.distanceTo(P.pos); if (d < nd) { nd = d; n = it; } } L.riecht = n; if (n && nd > 3) for (let q = 0; q < 5; q++) { const f = 0.12 + q * 0.05; G.particles.emit(lerp(P.pos.x, n.pos.x, f), lerp(P.pos.y + 1.6, n.pos.y, f), lerp(P.pos.z, n.pos.z, f), (n.pos.x - P.pos.x) / nd * 2, (n.pos.y - P.pos.y) / nd * 2, (n.pos.z - P.pos.z) / nd * 2, 0.8, 0.28, 1, 0.6, 0.85, 0.9, 0); } }
  }
  function physics(dt) {
    const L = S.L, steps = Math.max(1, Math.ceil(Math.hypot(P.vel.x, P.vel.y, P.vel.z) * dt / 0.25));
    const h = dt / steps, wasAir = !P.ground;
    // Mitfahren auf Lift/Bröckel
    if (P.ground && P.ground.on) { P.pos.x += P.ground.dx; P.pos.y += P.ground.dy; P.pos.z += P.ground.dz; }
    if (P.ground && !P.ground.on) P.ground = null;
    let landed = null, bonked = null;
    for (let s = 0; s < steps; s++) {
      if (!P.ground || P.vel.y > 0) P.vel.y = Math.max(-30, P.vel.y - (P.pound === 1 ? 0 : GRAV) * h);
      const prevY = P.pos.y;
      P.pos.x += P.vel.x * h; P.pos.z += P.vel.z * h;
      for (const sd of L.solids) {
        if (!sd.on || P.pos.y >= sd.y1 - 0.08 || P.pos.y + HGT <= sd.y0 + 0.02) continue;
        const rise = sd.y1 - P.pos.y;
        if (rise <= STEP && (P.ground || P.vel.y <= 0) && sd.kind !== 'eiblock') {   // kleine Stufe: hochsteigen
          if (inFoot(sd, P.pos.x, P.pos.z, RAD * 0.55)) { P.pos.y = sd.y1; P.vel.y = Math.max(0, P.vel.y); if (!P.ground) landed = sd; P.ground = sd; }
          continue;
        }
        if (sd.kind === 'kiste' && (P.roll > 0 || P.pound === 2) && inFoot(sd, P.pos.x, P.pos.z, RAD)) { H.brich(sd); continue; }
        pushOut(sd, P.pos, RAD);
      }
      P.pos.y += P.vel.y * h;
      if (P.vel.y <= 0) {
        let best = null;
        for (const sd of L.solids) if (sd.on && inFoot(sd, P.pos.x, P.pos.z, RAD * 0.55) && P.pos.y <= sd.y1 + 0.02 && prevY >= sd.y1 - 0.3 - Math.abs(P.vel.y * h) && (!best || sd.y1 > best.y1)) best = sd;
        if (best) { P.pos.y = best.y1; if (!P.ground) landed = best; P.ground = best; P.vel.y = 0; }
        else if (P.ground) {   // Kante verlassen?
          if (!(P.ground.on && inFoot(P.ground, P.pos.x, P.pos.z, RAD * 0.55) && Math.abs(P.pos.y - P.ground.y1) < 0.3)) P.ground = null; else { P.pos.y = P.ground.y1; P.vel.y = 0; }
        }
      } else {
        P.ground = null;
        for (const sd of L.solids) if (sd.on && inFoot(sd, P.pos.x, P.pos.z, RAD * 0.3) && P.pos.y + HGT > sd.y0 && prevY + HGT <= sd.y0 + 0.05) { P.pos.y = sd.y0 - HGT; P.vel.y = -1; bonked = sd; break; }
      }
    }
    if (P.ground) { P.airT = 0; if ((P.ground.kind === 'insel' || P.ground.kind === 'plat') && !(P.ground.ref && P.ground.ref.o && P.ground.ref.o.mat === 'wolke' && P.ground.ref.grow !== undefined) && inFoot(P.ground, P.pos.x, P.pos.z, -0.5)) P.lastSafe = P.pos.clone(); } else P.airT += dt;
    if (landed && wasAir) onLand(landed);
    if (bonked) onBonk(bonked);
  }
  function onLand(s) {
    const L = S.L, v = P.pound === 2;
    P.squash = v ? 0.45 : 0.25;
    if (s.kind === 'pilz') { P.vel.y = v ? SPRING_P : SPRING; P.ground = null; P.pound = 0; P.flutter = 1; K.sfx('spring'); s.ref.mesh.userData.cap.scale.y = 0.25; rumble(80, 0.3); G.burst(P.pos.x, P.pos.y, P.pos.z, 14, '#ff9cc7', 5, 0.5); return; }
    if (s.kind === 'schalter') pressSwitch(s);
    if (s.kind === 'broeckel') { const c = L.crumbles.find(c => c.s === s); if (c && c.t < 0) { c.t = 0.75; K.sfx('crumble'); } }
    if (v) {
      P.pound = 0; K.sfx('poundland'); rumble(140, 0.8); shake(0.35); G.ringWave(P.pos.x, P.pos.y, P.pos.z, 7, '#ffffff'); G.dust(P.pos.x, P.pos.y, P.pos.z, 16, '#f0e4d0', 4);
      for (const sd of L.solids) if (sd.kind === 'kiste' && sd.on && inFoot(sd, P.pos.x, P.pos.z, 1.3) && Math.abs(sd.y1 - P.pos.y) < 1.6) H.brich(sd);
      for (const e of L.enemies) if (e.alive && Math.hypot(e.pos.x - P.pos.x, e.pos.z - P.pos.z) < 2.8 && Math.abs(e.pos.y - P.pos.y) < 1.5 && e.k !== 'schnapp') killEnemy(e, true);
      for (const sd of L.solids) if (sd.kind === 'eiblock' && inFoot(sd, P.pos.x, P.pos.z, 1.2) && sd.y0 > P.pos.y && sd.y0 - P.pos.y < 3) hitEiblock(sd);
      const b = L.boss; if (b && b.state === 'dazed' && Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) < 3.4) B.hurt();
    } else { K.sfx('land'); G.dust(P.pos.x, P.pos.y, P.pos.z, 5); }
  }
  function onBonk(s) { if (s.kind === 'eiblock') hitEiblock(s); else K.sfx('bounce'); }
  function hitEiblock(s) {
    const r = s.ref; if (r.bump > 0) return; r.bump = 0.25; K.sfx('block');
    const el = r.o.el || 'normal'; if (P.eggs.length >= MAXEGG && el !== 'normal' && !P.eggs.some(e => e.el === el)) { const q = P.eggs.shift(); L_weg(q); } if (P.eggs.length < MAXEGG) { addEgg(el); toast('🥚 ' + G.EIER[el].n + '!', 0.9); } else { G.burst(r.o.x, r.o.y + 1.2, r.o.z, 8, '#ffe27a', 3, 0.4); }
  }
  function L_weg(e) { if (S.L) S.L.group.remove(e.mesh); disposeGroup(e.mesh); }
  function addEgg(el = 'normal') { const m = G.makeEgg(P.eggs.length + Math.floor(Math.random() * 6), el); m.position.copy(P.pos); S.L.group.add(m); P.eggs.push({ mesh: m, el }); K.sfx('egg'); updHud(); }
  function layEgg() {
    const el = EI_VON[P.mouth] || 'normal'; if (P.eggs.length >= MAXEGG) { if (el === 'normal') { spit(); return; } L_weg(P.eggs.shift()); }
    P.mouth = null; addEgg(el); P.squash = 0.35; G.dust(P.pos.x, P.pos.y, P.pos.z, 6, '#ffd0ea'); if (el !== 'normal') toast(G.EIER[el].n + ': ' + { glut: 'verbrennt Dornen und schmilzt Eis', frost: 'friert Gegner und Wasser ein', wind: 'macht eine Windsäule' }[el], 2);
  }
  // Beim Zielen mit X durch die Eiersorten wechseln: gewählte Sorte ans Ende (wird zuerst geworfen)
  function waehle() { const l = P.eggs; if (l.length < 2) return; const alt = l[l.length - 1].el; for (let i = l.length - 2; i >= 0; i--) if (l[i].el !== alt) { const same = l.filter(e => e.el === alt), rest = l.filter(e => e.el !== alt), nx = l[i].el; P.eggs = same.concat(rest.filter(e => e.el !== nx), rest.filter(e => e.el === nx)); K.sfx('select'); toast('Gewählt: ' + G.EIER[nx].n, 0.9); updHud(); return; } }
  // ---------- Greifblüten: Ranke zieht Pufi hin und schleudert ihn weiter ----------
  const GREIF = 8.6;
  function naheGreif() {
    let best = null, bs = 9; for (const g of S.L.greifs) { if (g.cd > 0) continue; const dx = g.pos.x - P.pos.x, dz = g.pos.z - P.pos.z, d = Math.hypot(dx, g.pos.y - P.pos.y - 1, dz), a = Math.abs(angDiff(P.face, Math.atan2(dx, dz))); if (d > GREIF || (a > 1.15 && Math.hypot(dx, dz) > 1.6)) continue; const sc = d * 0.12 + a; if (sc < bs) { bs = sc; best = g; } } return best;
  }
  function startZug(g) { P.zug = { g, t: 0 }; P.pound = 0; P.aim = false; P.ground = null; P.roll = 0; K.sfx('ranke'); rumble(60, 0.3); const dx = g.pos.x - P.pos.x, dz = g.pos.z - P.pos.z; if (Math.hypot(dx, dz) > 0.5) P.face = Math.atan2(dx, dz); P.zug.dir = P.face; }
  function updateZug(dt) {
    const z = P.zug, g = z.g.pos; z.t += dt; const v = new T.Vector3(g.x - P.pos.x, g.y - 1.2 - P.pos.y, g.z - P.pos.z), d = v.length(), tip = z.t < 0.09 ? new T.Vector3(P.pos.x, P.pos.y + 1, P.pos.z).lerp(g, z.t / 0.09) : g;
    ranke(new T.Vector3(P.pos.x, P.pos.y + 1.05, P.pos.z), tip);
    if (z.t > 0.09) { const st = Math.min(d, 19 * dt); P.pos.addScaledVector(v.multiplyScalar(1 / (d || 1)), st); }
    if (d < 0.7 || z.t > 1.1) { P.zug = null; PU.tongue.visible = PU.tip.visible = false; z.g.cd = 0.9; P.vel.set(Math.sin(z.dir) * 8.5, 11, Math.cos(z.dir) * 8.5); P.flutter = 1; P.gleitT = 0; P.airT = 0.2; P.rollAir = true; K.sfx('spring'); G.rainbow(g.x, g.y, g.z, 12, 4); }
    const h = P.hist; if (!h.length || h[0].distanceTo(P.pos) > 0.14) { h.unshift(P.pos.clone()); if (h.length > 80) h.pop(); }
  }
  function ranke(org, tip) { PU.tongue.visible = PU.tip.visible = true; const ext = org.distanceTo(tip); PU.tongue.position.copy(org).lerp(tip, 0.5); PU.tongue.scale.set(1, Math.max(0.01, ext), 1); PU.tongue.lookAt(tip); PU.tongue.rotateX(Math.PI / 2); PU.tip.position.copy(tip); PU.tip.rotation.z += 0.4; }
  // Blattranke: zielt automatisch auf den nächsten Gegner im Blickkegel, trifft entlang der ganzen Strecke
  const TONGUE = 4.4;
  function startTongue() {
    const L = S.L, ox = P.pos.x, oy = P.pos.y + 1.05, oz = P.pos.z; let best = null; const gr = naheGreif(); if (gr && !P.ground) { startZug(gr); return; }
    for (const e of L.enemies) {
      if (!e.alive || e.state === 'caught') continue;
      const dx = e.pos.x - ox, dz = e.pos.z - oz, dy = e.pos.y + e.h * 0.5 - oy, d = Math.hypot(dx, dz);
      if (d > TONGUE + e.r || Math.abs(dy) > 2.4) continue;
      const a = Math.abs(angDiff(P.face, Math.atan2(dx, dz))), sc = a + d * 0.08;
      if ((a < 0.8 || d < 1.4) && (!best || sc < best.sc)) best = { e, sc };
    }
    if (!best && gr) { startZug(gr); return; }
    let dir;
    if (best) { const e = best.e; dir = new T.Vector3(e.pos.x - ox, e.pos.y + e.h * 0.5 - oy, e.pos.z - oz).normalize(); P.face = Math.atan2(dir.x, dir.z); }
    else dir = new T.Vector3(Math.sin(P.face), 0.06, Math.cos(P.face)).normalize();
    P.tongue = { t: 0, hit: null, dir }; K.sfx('tongue');
  }
  function segDist(p, a, b) { const ab = b.clone().sub(a), l2 = ab.lengthSq() || 1e-6, f = clamp(p.clone().sub(a).dot(ab) / l2, 0, 1); return p.distanceTo(a.addScaledVector(ab, f)); }
  function updateTongue(dt) {
    const L = S.L, t = P.tongue; t.t += dt; const D = 0.36, ext = Math.sin(clamp(t.t / D, 0, 1) * Math.PI) * TONGUE;
    const ox = P.pos.x + t.dir.x * 0.5, oy = P.pos.y + 1.05, oz = P.pos.z + t.dir.z * 0.5, org = new T.Vector3(ox, oy, oz);
    const tip = new T.Vector3(ox + t.dir.x * ext, oy + t.dir.y * ext, oz + t.dir.z * ext);
    if (t.hit) t.hit.pos.copy(tip).y -= t.hit.h * 0.4;
    else if (t.t < D * 0.55) {
      for (const e of L.enemies) {
        if (!e.alive || e.state === 'caught') continue;
        const c = new T.Vector3(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z);
        if (segDist(c, org.clone(), tip) < e.r + 0.5) {
          if (e.edible) { t.hit = e; e.state = 'caught'; K.sfx('gulp'); }
          else { t.t = Math.max(t.t, D - t.t); K.sfx('bounce'); G.burst(tip.x, tip.y, tip.z, 6, '#ffffff', 2, 0.3); if (e.k === 'wirbel') e.stun = 1; }
          break;
        }
      }
      if (L.boss && L.boss.art === 'spore' && L.boss.state === 'hoch' && segDist(new T.Vector3(L.boss.pos.x, clamp(tip.y, L.boss.pos.y, L.boss.pos.y + 4), L.boss.pos.z), org.clone(), tip) < 2.4) B.kappe(L.boss);
      for (const it of L.items) if (!it.taken && it.k !== 'bluete' && segDist(it.pos, org.clone(), tip) < 0.8) collect(it);
    }
    if (ext > 0.05) ranke(org, tip); else PU.tongue.visible = PU.tip.visible = false;
    if (t.t >= D) {
      PU.tongue.visible = PU.tip.visible = false;
      if (t.hit) { const e = t.hit; e.alive = false; e.mesh.visible = false; P.mouth = e.k; K.sfx('gulp'); rumble(40, 0.2); toast('Eingerollt! Y = Ei daraus machen · X = wegwerfen', 1.4); }
      P.tongue = null;
    }
  }
  function spit() {
    const L = S.L, k = P.mouth; P.mouth = null; K.sfx('throw');
    const m = enemyMesh(k || 'muffel', 0); m.scale.setScalar(0.7); L.group.add(m);
    const dir = new T.Vector3(Math.sin(P.face), 0.15, Math.cos(P.face)).normalize();
    L.eggs.push({ mesh: m, pos: m.position.set(P.pos.x + dir.x, P.pos.y + 1, P.pos.z + dir.z), vel: dir.multiplyScalar(18), bounces: 0, life: 1.2, spit: true });
  }
  // Zielhilfe: nächstes Ziel im Blickkegel
  function aimDir() {
    const L = S.L, yaw = S.camYaw || cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const from = new T.Vector3(P.pos.x, P.pos.y + 1.1, P.pos.z);
    const targets = [];
    L.enemies.forEach(e => { if (e.alive && e.state !== 'caught') targets.push(new T.Vector3(e.pos.x, e.pos.y + e.h * 0.5, e.pos.z)); });
    L.clouds.forEach(c => { if (!c.done) targets.push(c.mesh.position); });
    L.zauber.forEach(z => { if (!z.done) targets.push(z.pos); }); L.tueren.forEach(t => { if (t.zu) targets.push(new T.Vector3(t.pos.x, t.pos.y + 1.4, t.pos.z + 0.5)); }); if (S.mini) S.mini.o.forEach(o => { if (S.mini.art === 'blasen') targets.push(o.m.position); });
    if (L.boss && L.boss.hp > 0 && !['wait', 'wuehl', 'warn', 'ab'].includes(L.boss.state)) { const cp = new T.Vector3(); L.boss.mesh.userData.core.getWorldPosition(cp); targets.push(cp); }
    let best = null, bs = 0.42;
    for (const t of targets) { const dx = t.x - from.x, dz = t.z - from.z, d = Math.hypot(dx, dz); if (d < 1 || d > 24) continue; const a = Math.acos(clamp((dx * fx + dz * fz) / d, -1, 1)); if (a < bs) { bs = a; best = t; } }
    const speed = 21, g = 10;
    if (best) { const d = from.distanceTo(best), tt = d / speed; return { v: new T.Vector3((best.x - from.x) / tt, (best.y - from.y) / tt + 0.5 * g * tt, (best.z - from.z) / tt), from, target: best, g }; }
    const elev = clamp(0.5 - (cam.pitch - 0.32) * 1.1, -0.15, 1.0);
    return { v: new T.Vector3(fx * Math.cos(elev) * speed, Math.sin(elev) * speed, fz * Math.cos(elev) * speed), from, target: null, g };
  }
  function throwEgg() {
    P.aim = false; const e = P.eggs.pop(); if (!e) return; const a = aimDir();
    e.mesh.position.copy(a.from); S.L.eggs.push({ mesh: e.mesh, el: e.el, pos: e.mesh.position, vel: a.v, bounces: e.el === 'normal' ? 2 : 0, life: 3.2, g: a.g });
    K.sfx('throw'); P.squash = -0.2; rumble(50, 0.3); updHud();
  }
  function updateEggs(dt) {
    const L = S.L;
    // folgende Eier
    P.eggs.forEach((e, i) => {
      const idx = Math.min(P.hist.length - 1, (i + 1) * 6), p = P.hist[idx] || P.pos;
      e.mesh.position.lerp(new T.Vector3(p.x, p.y + 0.35 + Math.abs(Math.sin(S.time * 8 + i)) * 0.15, p.z), Math.min(1, dt * 14));
      e.mesh.rotation.y += dt * 2;
    });
    // geworfene Eier
    for (let i = L.eggs.length - 1; i >= 0; i--) {
      const e = L.eggs[i], prevY = e.pos.y; e.life -= dt; e.vel.y -= (e.g || 10) * dt * (e.spit ? 0.3 : 1); e.pos.addScaledVector(e.vel, dt); e.mesh.rotation.x += dt * 12;
      if (Math.random() < 0.6) G.particles.emit(e.pos.x, e.pos.y, e.pos.z, 0, 0, 0, 0.35, 0.35, 1, 0.85, 0.95, 0.8);
      let gone = e.life <= 0 || e.pos.y < G.theme.fluidY; if (!gone && H.eiTrifft(e, e.pos)) gone = true;
      for (const s of L.solids) {
        if (gone || !s.on || !inFoot(s, e.pos.x, e.pos.z, 0.2) || e.pos.y > s.y1 + 0.2 || e.pos.y < s.y0 - 0.2) continue;
        if (s.kind === 'eiblock') hitEiblock(s);
        if (e.spit || --e.bounces < 0) { gone = true; break; }
        K.sfx('bounce');
        if (prevY >= s.y1 - 0.05) { e.pos.y = s.y1 + 0.25; e.vel.y = Math.abs(e.vel.y) * 0.65; }
        else { const n = pushOut(s, e.pos, 0.3) || [-Math.sign(e.vel.x), 0]; const dot = e.vel.x * n[0] + e.vel.z * n[1]; e.vel.x -= 2 * dot * n[0]; e.vel.z -= 2 * dot * n[1]; e.vel.multiplyScalar(0.85); }
      }
      for (const en of L.enemies) if (!gone && en.alive && en.state !== 'caught' && Math.hypot(en.pos.x - e.pos.x, en.pos.y + en.h * 0.5 - e.pos.y, en.pos.z - e.pos.z) < en.r + 0.45) { killEnemy(en); if (!e.spit) gone = true; }
      for (const c of L.clouds) if (!gone && !c.done && c.mesh.position.distanceTo(e.pos) < 1.4) { openCloud(c); gone = true; }
      for (const it of L.items) if (!it.taken && it.pos.distanceTo(e.pos) < 0.9) collect(it);
      if (!gone && L.boss) { const r = B.ei(e); if (r === 'treffer') gone = true; else if (r === 'ab') { e.vel.multiplyScalar(-0.5); e.vel.y = 5; if (--e.bounces < 0) gone = true; } }
      if (gone && !e.spit) H.wirkung(e);
      if (gone) { G.burst(e.pos.x, e.pos.y, e.pos.z, 12, '#fff6e8', 3, 0.45); K.sfx('poof'); L.group.remove(e.mesh); disposeGroup(e.mesh); L.eggs.splice(i, 1); }
    }
    // Zielspur
    if (P.aim && P.eggs.length) {
      const a = aimDir(), m4 = new T.Matrix4(); let n = 0; const p = a.from.clone(), v = a.v.clone();
      for (let k = 0; k < 16; k++) { for (let s = 0; s < 3; s++) { v.y -= a.g * 0.02; p.addScaledVector(v, 0.02); } m4.makeTranslation(p.x, p.y, p.z); trail.setMatrixAt(n++, m4); }
      trail.count = n; trail.instanceMatrix.needsUpdate = true; trail.material.color.setHSL((S.time * 0.5) % 1, 0.8, a.target ? 0.6 : 0.85);
    } else trail.count = 0;
  }
  function collect(it) {
    const L = S.L; it.taken = true; it.mesh.visible = false; const p = it.pos;
    if (it.k === 'muenze') { L.counts.coins++; addCoins(1); K.sfx('coin'); G.burst(p.x, p.y, p.z, 8, '#ffd84a', 3, 0.35, 0.5); }
    else if (it.k === 'rot') { L.counts.red++; addCoins(1); K.sfx('red'); G.burst(p.x, p.y, p.z, 14, '#ff5f7f', 4, 0.45); merke(it); toast('◎ Farbperle ' + L.counts.red + '/' + L.totals.red, 1.2); }
    else if (it.k === 'bluete') { L.counts.flowers++; merke(it); K.sfx('flower'); G.rainbow(p.x, p.y, p.z, 30, 6); flash(); toast('✿ Farbblüte ' + L.counts.flowers + '/' + L.totals.flowers, 1.6); rumble(80, 0.3); }
    else if (it.k === 'stern') { if (++P.funken >= 8) { P.funken = 0; if (P.hp < maxHp()) { P.hp++; K.sfx('ring'); toast('🎨 Farbkraft zurück!', 1.2); } else addCoins(5); } K.sfx('star'); G.burst(p.x, p.y, p.z, 10, '#fff07a', 3, 0.4); }
    else if (it.k === 'herz') { S.lives++; P.hp = maxHp(); K.sfx('oneup'); G.burst(p.x, p.y, p.z, 16, '#ff6a9a', 4, 0.5); toast('♥ Herzfrucht: +1 Leben und volle Farbkraft', 1.8); }
    else if (it.k === 'feder') { P.feder = 15; P.flutter = 1; K.sfx('ring'); G.burst(p.x, p.y, p.z, 14, '#8fe8ff', 4, 0.5); toast('🪶 Flatterfeder: 15 s länger und höher flattern', 2); }
    else if (it.k === 'magnet') { P.magnet = 15; K.sfx('ring'); G.burst(p.x, p.y, p.z, 14, '#ff6a6a', 4, 0.5); toast('🧲 Münzmagnet: 15 s lang fliegen Münzen und Sterne zu dir', 2); }
    else if (it.k === 'funke') { L.funkeN = (L.funkeN || 0) + 1; K.sfx('combo', L.funkeN); if (L.funkeN >= 3 && P.hp < maxHp()) { L.funkeN = 0; P.hp++; toast('🎨 Farbe zurückgeholt!', 1.2); } }
    else if (it.k === 'regen') { P.rainbow = 9; K.sfx('flower'); G.rainbow(p.x, p.y, p.z, 30, 6); flash(); toast('🌈 Regenbogenstern: 9 s unbesiegbar!', 2); K.playMusic('wolken'); }
    updHud();
  }
  function merke(it) { if (it.id === undefined || it.id < 0 || S.L.i < 0) return; const f = save.fund[S.L.def.id], l = f[it.k === 'bluete' ? 'b' : 'r']; if (!l.includes(it.id)) { l.push(it.id); store(); } }
  function addCoins(n) { save.coins = (save.coins || 0) + n; S.coins = (S.coins || 0) + n; if (Math.floor(S.coins / 100) > Math.floor((S.coins - n) / 100)) { S.lives++; K.sfx('oneup'); toast('♥ Extraleben!', 1.6); } }
  function useRing(r) {
    r.used = true; const L = S.L; P.hp = maxHp(); K.sfx('ring'); farbwelle(); G.rainbow(r.mesh.position.x, r.mesh.position.y, r.mesh.position.z, 40, 7); flash();
    const t = topBelow(r.mesh.position.x, r.mesh.position.y, r.mesh.position.z, 0.5); L.check.set(r.mesh.position.x, t ? t.y1 : P.pos.y, r.mesh.position.z + 1.9); L.checkYaw = P.face;
    r.mesh.userData.m.emissive.set('#ff6ac0'); r.mesh.userData.m.color.set('#ffd0f0'); toast('Farbbrunnen: volle Farbkraft und Rücksetzpunkt', 1.8); updHud();
  }
  function openCloud(c) {
    const L = S.L; c.done = true; K.sfx('cloud'); G.burst(c.mesh.position.x, c.mesh.position.y, c.mesh.position.z, 24, '#ffffff', 5, 0.7); c.mesh.visible = false;
    const p = c.mesh.position;
    if (c.o.gibt === 'sterne') for (let k = 0; k < 5; k++) { const m = G.makeStar(), a = k / 5 * TAU; const t = topBelow(p.x + Math.cos(a) * 1.6, p.y, p.z + Math.sin(a) * 1.6, 0.3); m.position.set(p.x + Math.cos(a) * 1.6, (t ? t.y1 : p.y - 2) + 1.1, p.z + Math.sin(a) * 1.6); L.group.add(m); L.items.push({ k: 'stern', mesh: m, pos: m.position, taken: false, ph: k }); }
    if (c.o.gibt === 'bluete') { const m = G.makeFlower(); const t = topBelow(p.x, p.y, p.z, 0.5); m.position.set(p.x, Math.max((t ? t.y1 : p.y - 3) + 1.3, p.y - 3), p.z); L.group.add(m); L.items.push({ k: 'bluete', id: 90, mesh: m, pos: m.position, taken: false, ph: 0 }); }
    if (c.o.gibt === 'bruecke') c.extra.forEach((s, k) => { s.on = true; s.ref.mesh.visible = true; s.ref.mesh.scale.setScalar(0.01); s.ref.grow = -k * 0.15; G.burst(s.ref.o.x, s.ref.o.y, s.ref.o.z, 14, '#ffd6f2', 4, 0.6); });
    toast(c.o.gibt === 'bruecke' ? 'Eine Wolkenbrücke erscheint!' : c.o.gibt === 'bluete' ? 'Eine Farbblüte!' : 'Sterne!', 1.4);
  }
  function pressSwitch(s) {
    const L = S.L; if (L.switchT > 0) return; L.switchT = 12; K.sfx('switch'); rumble(60, 0.4);
    L.fblocks.forEach(b => { b.on = true; b.ref.mesh.material = G.mats.lift; b.ref.mesh.castShadow = true; G.burst(b.ref.o.x, b.ref.o.y, b.ref.o.z, 10, '#ff7ac0', 3, 0.5); });
    s.ref.mesh.userData.top.scale.y = 0.3; toast('Farbblöcke für 12 Sekunden!', 1.6);
  }
  // ---------- Treffer, Leben ----------
  function hurt(from) {
    if (P.inv > 0 || P.rainbow > 0 || P.dead > 0 || S.mode !== 'play') return;
    const L = S.L; P.inv = 1.7; P.hp--; P.treffer++; K.sfx('hurt'); rumble(220, 0.9); shake(0.3); hitstop(0.06); L.funkeN = 0;
    const dx = P.pos.x - from.x, dz = P.pos.z - from.z, d = Math.hypot(dx, dz) || 1; P.vel.set(dx / d * 7, 8, dz / d * 7); P.ground = null; P.pound = 0; P.aim = false; P.roll = 0; P.zug = null; PU.tongue.visible = PU.tip.visible = false; P.tongue = null;
    G.rainbow(P.pos.x, P.pos.y + 1, P.pos.z, 14, 6); updHud(); if (S.mini) { P.hp = maxHp(); return; }
    if (P.hp <= 0) { die(); return; }
    for (let i = 0; i < 3; i++) drop('funke', P.pos.x, P.pos.y + 1, P.pos.z, i * 2.1 + Math.random());   // drei Farbfunken springen heraus: schnell einsammeln!
    if (P.treffer === 1) toast('Deine Farbe springt davon! Hol die drei Funken zurück.', 2.2);
  }
  function drop(k, x, y, z, a = Math.random() * TAU) {
    const m = k === 'muenze' ? G.makeCoin(false) : G.makeStar(); if (k === 'funke') { m.material.color.setHSL(a / 7 % 1, 0.95, 0.65); m.material.emissive.setHSL(a / 7 % 1, 0.95, 0.5); }
    m.position.set(x, y, z); S.L.group.add(m); const it = { k, mesh: m, pos: m.position, taken: true, ph: a }; S.L.items.push(it); S.L.drops.push({ it, v: new T.Vector3(Math.cos(a) * 3.4, 6.5, Math.sin(a) * 3.4), t: k === 'funke' ? 6 : 14, f: 0.35 });
  }
  function updateDrops(dt) {
    const L = S.L; for (let i = L.drops.length - 1; i >= 0; i--) {
      const d = L.drops[i], p = d.it.pos; if (d.f > 0) { d.f -= dt; if (d.f <= 0) d.it.taken = false; } else if (d.it.taken) { L.drops.splice(i, 1); continue; }
      d.t -= dt; d.v.y -= 18 * dt; const nx = p.x + d.v.x * dt, nz = p.z + d.v.z * dt; if (topBelow(nx, p.y, nz, -0.3)) { p.x = nx; p.z = nz; } else { d.v.x *= -0.5; d.v.z *= -0.5; } p.y += d.v.y * dt; const g = topBelow(p.x, p.y + 0.6, p.z, 0.1); if (g && p.y < g.y1 + 0.6) { p.y = g.y1 + 0.6; d.v.y = Math.abs(d.v.y) > 2 ? -d.v.y * 0.5 : 0; d.v.x *= 0.7; d.v.z *= 0.7; }
      if (d.t < 2) d.it.mesh.visible = Math.floor(d.t * 10) % 2 === 0; if (d.t <= 0) { d.it.taken = true; d.it.mesh.visible = false; L.drops.splice(i, 1); }
    }
  }
  // Sturz ins Wasser: kostet eine Farbkraft, zurück zum letzten sicheren Stand (Entdecker-Modus: ohne Verlust)
  function sturz() {
    if (P.dead > 0) return; if (!opt.leicht) { P.hp--; P.treffer++; } updHud(); if (P.hp <= 0) { die(); return; }
    const p = P.lastSafe || S.L.check; P.pos.copy(p); P.pos.y += 0.4; P.vel.set(0, 0, 0); P.ground = null; P.pound = 0; P.aim = false; P.zug = null; P.roll = 0; P.flutter = 1; P.inv = 2; P.hist = []; cam.tx = P.pos.x; cam.tz = P.pos.z; cam.ty = P.pos.y + 1.3; cam.cd = undefined; G.burst(P.pos.x, P.pos.y + 0.6, P.pos.z, 20, '#bfe8ff', 4, 0.6); toast('Tamo hat dich herausgefischt!', 1.4);
  }
  function durchTuer(o) {
    S.wechsel = 1; K.sfx('tuer'); P.inv = 2; const L = S.L; wisch(() => { if (S.L !== L) return; P.pos.set(o.to[0], o.to[1] + 0.1, o.to[2]); P.vel.set(0, 0, 0); P.ground = null; P.face = o.toYaw; P.zug = null; P.tongue = null; P.lastSafe = P.pos.clone(); P.hist = []; cam.yaw = o.toYaw + Math.PI; cam.tx = P.pos.x; cam.tz = P.pos.z; cam.ty = P.pos.y + 1.3; cam.cd = undefined; S.caveW = H.inCave(P.pos) ? 1 : 0; G.setCave(S.caveW, P.pos); if (S.caveW) { L.check.copy(P.pos); L.checkYaw = o.toYaw; banner('HÖHLE', L.def.name); } K.hall(S.caveW ? 1 : 0); }, 260, () => { S.wechsel = 0; });
  }
  function farbwelle() { const v = new T.Vector3(P.pos.x, P.pos.y + 1, P.pos.z).project(camera); G.post.startWave(clamp(v.x / 2 + 0.5, 0, 1), clamp(v.y / 2 + 0.5, 0, 1)); }
  function hitstop(t) { S.stop = Math.max(S.stop, t); }
  // Wie farbig die Welt gerade ist: Brunnen und Ziel bringen Farbe, fehlende Farbkraft nimmt sie
  function farbigkeit() {
    if (S.grau !== null) return S.grau; const L = S.L; if (!L || S.mode === 'menu' || S.mode === 'boot' || S.mini || L.i < 0) return 1.08;
    if (L.done) return 1.15; const n = L.rings.length || 1, u = L.rings.filter(r => r.used).length; return (L.boss ? (L.boss.state === 'gone' ? 1.12 : 0.72 + 0.2 * u / n) : 0.74 + 0.34 * u / n) - (maxHp() - P.hp) * 0.1;
  }
  function die() { if (P.dead > 0) return; P.dead = 1.3; P.zug = null; P.roll = 0; P.vel.set(0, 6, 0); K.stopMusic(); K.sfx('lose'); rumble(300, 1); trail.count = 0; P.aim = false; }
  function loseLife() {
    const L = S.L; if (!opt.leicht) S.lives--;
    if (S.lives <= 0) { S.mode = 'over'; showOver(); return; }
    P.eggs.forEach(e => { L.group.remove(e.mesh); disposeGroup(e.mesh); }); P.eggs = [];
    resetPlayer(L.check, L.checkYaw, false);
    K.playMusic(G.theme.music); updHud(); toast(opt.leicht ? 'Gleich noch mal!' : '♥ ' + S.lives + ' Leben übrig', 1.6);
    if (L.boss) B.reset(L.boss);
  }
  // ---------- Gegner ----------
  const BIG_ITEM = new Set(['bluete', 'herz', 'feder', 'magnet', 'regen']);
  function groundAt(x, y, z) { const g = topBelow(x, y + 0.6, z, -0.25); return !!g && Math.abs(g.y1 - y) < 0.7; }
  function shoot(e) {
    const L = S.L, m = G.makeKern(), from = new T.Vector3(e.pos.x, e.pos.y + 1.15, e.pos.z), to = new T.Vector3(P.pos.x, P.pos.y + 0.8, P.pos.z), v = to.sub(from).normalize().multiplyScalar(8);
    m.position.copy(from).addScaledVector(v, 0.09); L.group.add(m); L.shots.push({ mesh: m, pos: m.position, vel: v, life: 3 }); K.sfx('throw');
  }
  function schuss(x, y, z, vx, vy, vz) { const m = G.makeKern(); m.scale.setScalar(1.5); m.position.set(x, y, z); S.L.group.add(m); S.L.shots.push({ mesh: m, pos: m.position, vel: new T.Vector3(vx, vy, vz), life: 3.2 }); }
  function frier(e, t) { e.frost = t; if (!e.eis) { e.eis = new T.Mesh(new T.BoxGeometry(e.r * 2.3, e.h * 1.15, e.r * 2.3), G.mats.lift.clone()); e.eis.material.transparent = true; e.eis.material.opacity = 0.55; e.eis.position.y = e.h * 0.55; e.mesh.add(e.eis); } e.eis.visible = true; }
  function updateShots(dt) {
    const L = S.L;
    for (let i = L.shots.length - 1; i >= 0; i--) {
      const s = L.shots[i]; s.life -= dt; s.pos.addScaledVector(s.vel, dt); s.mesh.rotation.x += dt * 9;
      let gone = s.life <= 0;
      if (!gone) for (const sd of L.solids) if (sd.on && sd.kind !== 'deko' && s.pos.y < sd.y1 && s.pos.y > sd.y0 && inFoot(sd, s.pos.x, s.pos.z, 0.1)) { gone = true; break; }
      if (!gone && S.mode === 'play' && P.dead <= 0 && Math.hypot(s.pos.x - P.pos.x, s.pos.y - P.pos.y - 0.8, s.pos.z - P.pos.z) < 0.75) { if (P.rainbow <= 0) hurt(s.pos); gone = true; }
      if (gone) { G.burst(s.pos.x, s.pos.y, s.pos.z, 6, '#ffd36a', 2, 0.3); L.group.remove(s.mesh); disposeGroup(s.mesh); L.shots.splice(i, 1); }
    }
  }
  function killEnemy(e, big) {
    e.alive = false; S.combo = S.time - (S.comboT || -9) < 1.6 ? (S.combo || 0) + 1 : 1; S.comboT = S.time; K.sfx('stomp'); if (S.combo > 1) { K.sfx('combo', S.combo); toast(S.combo + 'er-Kombo! +' + S.combo + ' ●', 1); addCoins(S.combo); } G.burst(e.pos.x, e.pos.y + 0.5, e.pos.z, 16, '#ffffff', 4, 0.6); e.mesh.visible = false;
    if (Math.random() < 0.5 || big) { const m = G.makeStar(); m.position.set(e.pos.x, e.pos.y + 1, e.pos.z); S.L.group.add(m); S.L.items.push({ k: 'stern', mesh: m, pos: m.position, taken: false, ph: 0 }); }
  }
  function updateEnemies(dt) {
    const L = S.L, px = P.pos.x, py = P.pos.y, pz = P.pos.z, play = S.mode === 'play' && P.dead <= 0;
    for (const e of L.enemies) {
      if (!e.alive || e.state === 'caught') continue;
      if (e.frost > 0) { e.frost -= dt; if (e.frost <= 0) e.eis.visible = false; const d = Math.hypot(px - e.pos.x, pz - e.pos.z); if (play && d < e.r + RAD + 0.15 && py < e.pos.y + e.h + 0.2 && py + HGT > e.pos.y && (P.roll > 0 || P.vel.y < -2)) { killEnemy(e, true); K.sfx('glas'); if (P.vel.y < 0) P.vel.y = 10; } continue; }
      e.t += dt; const m = e.mesh;
      if (e.k === 'muffel' || e.k === 'funki') {
        const dx = px - e.pos.x, dz = pz - e.pos.z, d = Math.hypot(dx, dz);
        let tx, tz;
        if (play && d < 7 && Math.abs(py - e.pos.y) < 2) { tx = dx / d; tz = dz / d; e.state = 'chase'; }
        else { e.ang += dt * 0.6; const gx = e.base.x + Math.cos(e.ang) * e.o.r, gz = e.base.z + Math.sin(e.ang) * e.o.r, gd = Math.hypot(gx - e.pos.x, gz - e.pos.z) || 1; tx = (gx - e.pos.x) / gd; tz = (gz - e.pos.z) / gd; e.state = 'walk'; }
        const sp = e.state === 'chase' ? 2.4 : 1.6; const nx = e.pos.x + tx * sp * dt, nz = e.pos.z + tz * sp * dt;
        if (Math.hypot(nx - e.base.x, nz - e.base.z) < e.o.r + 2.5 && groundAt(nx, e.pos.y, nz)) { e.pos.x = nx; e.pos.z = nz; }
        e.face += angDiff(e.face, Math.atan2(tx, tz)) * Math.min(1, dt * 6); m.rotation.y = e.face;
        const hop = Math.abs(Math.sin(e.t * 7)); m.userData.body.position.y = 0.55 + hop * 0.12; m.userData.f1.position.z = 0.1 + Math.sin(e.t * 7) * 0.15; m.userData.f2.position.z = 0.1 - Math.sin(e.t * 7) * 0.15;
        m.scale.set(1 + (1 - hop) * 0.06, 1 - (1 - hop) * 0.06, 1);
      } else if (e.k === 'flatter') {
        const f = Math.sin(e.t * TAU / e.o.per); e.pos.set(e.base.x + e.o.ax[0] * f, e.base.y + e.o.ax[1] * f + Math.sin(e.t * 3) * 0.3, e.base.z + e.o.ax[2] * f);
        m.rotation.y = Math.atan2(e.o.ax[0] * Math.cos(e.t * TAU / e.o.per), e.o.ax[2] * Math.cos(e.t * TAU / e.o.per) + 1e-3); const w = Math.sin(e.t * 22) * 0.9; m.userData.wl.rotation.z = w; m.userData.wr.rotation.z = -w;
      } else if (e.k === 'igel') {
        const f = Math.sin(e.t * TAU / e.o.per), v = Math.cos(e.t * TAU / e.o.per); e.pos.set(e.base.x + e.o.ax[0] * f, e.base.y, e.base.z + e.o.ax[2] * f);
        m.userData.core.rotation.z -= v * e.o.ax[0] * dt * 2.5; m.userData.core.rotation.x += v * e.o.ax[2] * dt * 2.5;
      } else if (e.k === 'hupfer') {   // springt in Bögen auf Pufi zu, bleibt auf seiner Insel
        const u = m.userData, dx = px - e.pos.x, dz = pz - e.pos.z, d = Math.hypot(dx, dz) || 1;
        if (e.hop) {
          e.hop.t += dt / 0.6; const f = Math.min(1, e.hop.t); e.pos.x = lerp(e.hop.ax, e.hop.bx, f); e.pos.z = lerp(e.hop.az, e.hop.bz, f); e.pos.y = e.base.y + Math.sin(f * Math.PI) * 1.4;
          u.legL.rotation.x = u.legR.rotation.x = -0.8; if (f >= 1) { e.hop = null; e.cd = play && d < 8 ? 0.7 : 1.6; u.body.scale.set(1.15, 0.8, 1.15); }
        } else {
          e.cd -= dt; u.body.scale.lerp(new T.Vector3(1, 1, 1), Math.min(1, dt * 8)); u.legL.rotation.x = u.legR.rotation.x = 0;
          if (e.cd <= 0) {
            let tx, tz; if (play && d < 8 && Math.abs(py - e.pos.y) < 2.5) { tx = dx / d; tz = dz / d; } else { e.ang += 1.9; tx = Math.cos(e.ang); tz = Math.sin(e.ang); }
            let bx = e.pos.x + tx * 2.2, bz = e.pos.z + tz * 2.2;
            if (Math.hypot(bx - e.base.x, bz - e.base.z) > (e.o.r || 3) + 1 || !groundAt(bx, e.base.y, bz)) { bx = e.base.x; bz = e.base.z; }
            e.hop = { t: 0, ax: e.pos.x, az: e.pos.z, bx, bz }; e.face = Math.atan2(bx - e.pos.x, bz - e.pos.z) || e.face; if (d < 14) K.sfx('jump');
          }
        }
        m.rotation.y += angDiff(m.rotation.y, e.face) * Math.min(1, dt * 10);
      } else if (e.k === 'spucker') {   // dreht sich zu Pufi und spuckt Kerne
        const u = m.userData, dx = px - e.pos.x, dz = pz - e.pos.z, d = Math.hypot(dx, dz);
        m.rotation.y += angDiff(m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 3);
        e.cd -= dt; u.head.scale.setScalar(1 + Math.max(0, 0.4 - e.cd) * 0.5);
        if (e.cd <= 0) { e.cd = 2.6; if (play && d < 15 && Math.abs(py - e.pos.y) < 5) shoot(e); }
      } else if (e.k === 'wirbel') {   // flitzt auf einer Bahn, nur Eier helfen – oben drauf federt
        if (e.stun > 0) e.stun -= dt; else { e.t2 = (e.t2 || 0) + dt; const f = Math.sin(e.t2 * TAU / e.o.per); e.pos.set(e.base.x + e.o.ax[0] * f, e.base.y, e.base.z + e.o.ax[2] * f); }
        m.userData.spin.rotation.y += dt * (e.stun > 0 ? 3 : 18); m.userData.face.rotation.y = Math.atan2(px - e.pos.x, pz - e.pos.z);
      } else if (e.k === 'nebli') {   // schwebt Pufi hinterher, kehrt heim, wenn er zu weit weg ist
        const dx = px - e.pos.x, dz = pz - e.pos.z, d = Math.hypot(dx, dz) || 1, hb = Math.hypot(px - e.base.x, pz - e.base.z);
        let tx = e.base.x, tz = e.base.z, ty = e.base.y + 0.6 + Math.sin(e.t * 2) * 0.35;
        if (play && hb < (e.o.r || 5) + 4 && Math.abs(py - e.base.y) < 4) { tx = px; tz = pz; ty = py + 0.4 + Math.sin(e.t * 2) * 0.3; }
        const sp = 1.7 * dt, vx = tx - e.pos.x, vz = tz - e.pos.z, vd = Math.hypot(vx, vz);
        if (vd > 0.05) { e.pos.x += vx / vd * Math.min(sp, vd); e.pos.z += vz / vd * Math.min(sp, vd); }
        e.pos.y = lerp(e.pos.y, ty, Math.min(1, dt * 2)); m.rotation.y += angDiff(m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 4);
        m.userData.body.scale.set(1 + Math.sin(e.t * 3) * 0.05, 1 - Math.sin(e.t * 3) * 0.05, 1); m.userData.body.children[0].material.opacity = 0.7 + Math.sin(e.t * 2) * 0.15; void d;
      } else if (e.k === 'rutscher') {   // saust übers Eis hin und her
        e.t2 = (e.t2 || 0) + dt; const ph = e.t2 * TAU / e.o.per, f = Math.sin(ph); e.pos.set(e.base.x + e.o.ax[0] * f, e.base.y, e.base.z + e.o.ax[2] * f);
        m.rotation.y = Math.atan2(e.o.ax[0] * Math.cos(ph), e.o.ax[2] * Math.cos(ph) + 1e-3); m.userData.body.rotation.x = 0.35 * Math.abs(Math.cos(ph));
        if (Math.random() < 0.2) G.particles.emit(e.pos.x, e.pos.y + 0.1, e.pos.z, 0, 1, 0, 0.4, 0.25, 0.9, 0.97, 1, 0.8, 0);
      } else if (e.k === 'schnapp') {
        const dx = px - e.pos.x, dz = pz - e.pos.z, d = Math.hypot(dx, dz); m.rotation.y += angDiff(m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 4);
        const near = play && d < 3.4; e.bite = near ? (e.bite || 0) + dt : 0; const open = near ? Math.abs(Math.sin(e.bite * 5)) : 0.15 + Math.sin(e.t * 2) * 0.1;
        m.userData.top.rotation.x = -open * 0.7; m.userData.bot.rotation.x = open * 0.4; m.userData.h.position.z = near ? Math.min(0.8, d - 0.6) * open : 0; m.userData.h.position.y = 1.35 + Math.sin(e.t * 2) * 0.08;
      }
      // Berührung mit Pufi
      if (!play) continue;
      const hx = px - e.pos.x, hz = pz - e.pos.z, hd = Math.hypot(hx, hz), reach = e.k === 'schnapp' ? (e.bite ? 1.5 : 0.9) : e.r + RAD;
      if (hd < reach && py < e.pos.y + e.h && py + HGT > e.pos.y) {
        if (P.rainbow > 0) { killEnemy(e, true); continue; }
        if (P.roll > 0 && e.stomp) { killEnemy(e, true); hitstop(0.04); continue; }
        if (e.k === 'wirbel' && P.vel.y < 0 && py > e.pos.y + e.h * 0.45) { P.vel.y = 16; P.pound = 0; P.flutter = 1; P.ground = null; K.sfx('spring'); e.stun = 0.8; G.burst(e.pos.x, e.pos.y + 1.3, e.pos.z, 10, '#ffe27a', 4, 0.4); continue; }
        if (P.vel.y < 0 && py > e.pos.y + e.h * 0.45 && (e.stomp || P.pound === 2) && e.k !== 'schnapp') { killEnemy(e); P.vel.y = IN.jump ? 13 : 9; P.pound = 0; P.flutter = 1; }
        else if (P.pound === 2 && e.k !== 'igel' && e.k !== 'schnapp') killEnemy(e, true);
        else hurt(e.pos);
      }
    }
  }
  // ---------- Welt animieren ----------
  function updateWorld(dt) {
    const L = S.L, t = L.time;
    for (const l of L.lifts) { const w = t * TAU / l.o.per + (l.o.ph || 0) * TAU, f = Math.sin(w), nx = l.o.x + (l.o.kreis ? Math.cos(w) * l.o.kreis : l.o.ax[0] * f), ny = l.o.y + l.o.ax[1] * f, nz = l.o.z + (l.o.kreis ? f * l.o.kreis : l.o.ax[2] * f); moveSolid(l.s, nx - l.last.x, ny - l.last.y, nz - l.last.z); l.last.set(nx, ny, nz); l.mesh.position.set(nx, ny, nz); }
    for (const c of L.crumbles) {
      if (c.t > 0) { c.t -= dt; c.mesh.position.x = c.home.x + (Math.random() - 0.5) * 0.12; if (c.t <= 0) { c.s.on = false; c.back = 4; G.dust(c.home.x, c.home.y - 0.3, c.home.z, 10, '#ffc860', 3); } }
      else if (c.back > 0) { c.back -= dt; c.mesh.position.y -= dt * 9; c.mesh.visible = c.mesh.position.y > c.home.y - 12; if (c.back <= 0) { c.s.on = true; c.t = -1; c.mesh.position.copy(c.home); c.mesh.visible = true; c.mesh.scale.setScalar(0.01); } }
      if (c.mesh.scale.x < 1) c.mesh.scale.setScalar(Math.min(1, c.mesh.scale.x + dt * 3));
    }
    if (L.switchT > 0) {
      const before = L.switchT; L.switchT -= dt;
      if (L.switchT < 4 && Math.floor(before * 2) !== Math.floor(L.switchT * 2)) K.sfx('swtick');
      L.fblocks.forEach(b => b.ref.mesh.visible = L.switchT > 3 || Math.floor(L.switchT * 8) % 2 === 0);
      if (L.switchT <= 0) { L.fblocks.forEach(b => { b.on = false; b.ref.mesh.visible = true; b.ref.mesh.material = G.mats.farb; b.ref.mesh.castShadow = false; }); if (L.switchObj) L.switchObj.userData.top.scale.y = 1; }
    }
    for (const s of L.solids) {
      if (s.kind === 'eiblock') { const r = s.ref; if (r.bump > 0) { r.bump -= dt; r.mesh.position.y = r.o.y + Math.sin(r.bump / 0.25 * Math.PI) * 0.35; } r.mesh.rotation.y = Math.sin(t * 1.5 + r.o.x) * 0.06; }
      if (s.kind === 'pilz') { const cp = s.ref.mesh.userData.cap; cp.scale.y = lerp(cp.scale.y, 0.5, dt * 10); }
      if (s.ref && s.ref.grow !== undefined) { s.ref.grow += dt * 3; s.ref.mesh.scale.setScalar(clamp(s.ref.grow, 0.01, 1)); }
    }
    for (const it of L.items) { if (it.taken) continue; it.mesh.rotation.y = t * (it.k === 'bluete' ? 1.2 : 3) + it.ph; if (it.k === 'regen') it.mesh.userData.m.emissive.setHSL((t * 0.6) % 1, 1, 0.5); if (it.k === 'bluete') { it.mesh.userData.petals.rotation.z = t * 0.8; it.mesh.position.y += Math.sin(t * 2 + it.ph) * 0.004; } }
    for (const r of L.rings) { r.mesh.rotation.y = t * 0.15; const p = r.mesh.position; if (Math.random() < (r.used ? 0.8 : 0.25)) { const a = Math.random() * TAU, c = new T.Color().setHSL(r.used ? Math.random() : 0.65, r.used ? 0.9 : 0.1, 0.7); G.particles.emit(p.x, p.y + 0.45, p.z, Math.cos(a) * 1.2, r.used ? 4 : 2, Math.sin(a) * 1.2, 0.9, 0.3, c.r, c.g, c.b, 0.9, 9); } }
    for (const c of L.clouds) if (!c.done) { c.mesh.position.y = c.o.y + Math.sin(t * 1.3 + c.o.x) * 0.25; c.mesh.userData.q.rotation.y = t * 0.6; c.mesh.userData.q.scale.setScalar(1 + Math.sin(t * 3) * 0.04); }
    if (L.goal && L.goal.mesh.visible) { const u = L.goal.mesh.userData; u.petal.forEach((p, k) => p.scale.setScalar(1 + Math.sin(t * 4 + k) * 0.12)); u.swirl.material.opacity = 0.25 + Math.sin(t * 3) * 0.1; if (Math.random() < 0.3) { const a = Math.random() * Math.PI; G.particles.emit(L.goal.mesh.position.x + Math.cos(a) * 2, L.goal.mesh.position.y + 1.2 + Math.sin(a) * 2, L.goal.mesh.position.z, 0, 1, 0, 1, 0.4, 1, 0.8, 0.95, 1, 0); } }
    for (const w of L.winds) if (w.per && !w.aus) { const on = Math.sin(t * TAU / w.per) > -0.15; if (on !== w.on) { w.on = on; if (on && Math.hypot(P.pos.x - w.x, P.pos.z - w.z) < 18) K.sfx('splash'); } w.mesh.scale.y = lerp(w.mesh.scale.y, on ? 1 : 0.05, Math.min(1, dt * 6)); }
    for (const w of L.winds) if (w.on !== false && !w.aus && Math.random() < 0.5) { const a = Math.random() * TAU, r = Math.random() * w.r; G.particles.emit(w.x + Math.cos(a) * r, w.y + Math.random() * 2, w.z + Math.sin(a) * r, 0, 4 + Math.random() * 4, 0, w.h / 6, 0.35, ...new T.Color().setHSL(Math.random(), 0.8, 0.75).toArray(), 0.9, 0); }
    if (G.theme.fluid === 'lava' && Math.random() < 0.3) { const a = Math.random() * TAU, r = 8 + Math.random() * 40; G.particles.emit(P.pos.x + Math.cos(a) * r, G.theme.fluidY + 0.2, P.pos.z + Math.sin(a) * r, 0, 2 + Math.random() * 2, 0, 1.6, 0.5, 1, 0.55, 0.15, 1, 0.5); }
    clouds.children.forEach(s => { s.position.x += dt * s.userData.v; if (s.position.x > 260) s.position.x = -260; });
    G.fluid.material.uniforms.time.value = t; G.fluid.position.x = Math.round(P.pos.x / 10) * 10; G.fluid.position.z = Math.round(P.pos.z / 10) * 10;
    G.particles.update(dt); G.puffs.update(dt);
  }
  // ---------- Pufi animieren ----------
  function updatePufiMesh(dt) {
    const u = PU, sp = Math.hypot(P.vel.x, P.vel.z), run = clamp(sp / RUN, 0, 1);
    pufi.position.copy(P.pos); pufi.rotation.y = P.face;
    P.phase += dt * (6 + sp * 1.6);
    P.squash = lerp(P.squash, 0, Math.min(1, dt * 10));
    const sq = P.squash, air = !P.ground;
    u.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5); u.body.position.y = P.ground ? Math.abs(Math.sin(P.phase)) * 0.08 * run : 0;
    const swing = P.fluttering ? Math.sin(S.time * 40) * 0.9 : air ? 0.4 : Math.sin(P.phase) * 0.7 * run;
    u.footL.position.z = 0.08 + swing * 0.3; u.footR.position.z = 0.08 - swing * 0.3; u.footL.position.y = 0.12 + Math.max(0, swing) * 0.15 * (P.ground ? 1 : 0); u.footR.position.y = 0.12 + Math.max(0, -swing) * 0.15 * (P.ground ? 1 : 0);
    u.armL.rotation.x = -swing * 0.6; u.armR.rotation.x = swing * 0.6;
    u.body.rotation.x = air ? (P.vel.y > 0 ? -0.12 : 0.15) : run * 0.12;
    if (P.roll > 0) { u.body.rotation.x = (0.5 - P.roll) * 26; u.body.scale.set(0.92, 0.82, 0.92); u.body.position.y = 0.12; }
    u.body.rotation.y = P.pound === 1 ? (1 - P.poundT / 0.22) * TAU : 0;
    if (P.cheer > 0) { u.body.rotation.y = P.cheer * 8; u.armL.rotation.z = -1.2 - Math.sin(P.cheer * 12) * 0.3; u.armR.rotation.z = 1.2 + Math.sin(P.cheer * 12) * 0.3; } else { u.armL.rotation.z = 0; u.armR.rotation.z = 0; }
    u.tail.rotation.z = Math.sin(S.time * 4) * 0.3;
    const blink = (S.time % 3.4) < 0.12; u.eL.scale.y = u.eR.scale.y = blink ? 0.1 : 1;
    // Ohren schwingen nach, Tamo schwebt neben Pufi und wird beim Gleiten zum Ballon über ihm
    const oh = air ? clamp(-P.vel.y * 0.07, -0.8, 0.9) : -run * 0.55; u.earX = lerp(u.earX || 0, oh, Math.min(1, dt * 9)); const wk = Math.sin(P.phase * 1.3) * 0.1 * run + Math.sin(S.time * 1.7) * 0.04; u.earL.rotation.x = u.earX + wk; u.earR.rotation.x = u.earX - wk; const fl = P.fluttering || P.gleit ? 0.5 + Math.sin(S.time * (P.gleit ? 9 : 34)) * 0.35 : 0; u.earL.rotation.z = 0.2 + fl; u.earR.rotation.z = -0.2 - fl;
    { const bal = P.fluttering || P.gleit, r = !bal && S.L && S.L.riecht, tx = bal ? 0 : 0.95, ty = bal ? 2.15 : 1.25 + Math.sin(S.time * 2.4) * 0.12, tz = bal ? 0 : -0.45, q = Math.min(1, dt * (bal ? 14 : 5)); u.tamo.position.set(lerp(u.tamo.position.x, tx, q), lerp(u.tamo.position.y, ty, q), lerp(u.tamo.position.z, tz, q)); u.tamo.scale.setScalar(lerp(u.tamo.scale.x, bal ? 0.78 : 0.5, q)); u.tamo.rotation.z = Math.sin(S.time * 2) * 0.08; u.tamo.rotation.y = r ? angDiff(P.face, Math.atan2(r.pos.x - P.pos.x, r.pos.z - P.pos.z)) : 0; u.tamo.userData.puff.scale.y = 1 + Math.sin(S.time * 5) * 0.08; }
    const full = !!P.mouth; u.bundle.visible = full; if (full) { u.bundle.position.set(0, 2.15 + Math.sin(S.time * 7) * 0.05, 0.05); u.bundle.rotation.y += dt * 2; } u.mouth.scale.y = P.cheer > 0 || P.tongue ? 1.6 : 0.8;
    u.crest.rotation.x = air ? -0.3 : Math.sin(S.time * 3) * 0.06;
    pufi.visible = !(P.inv > 0 && Math.floor(S.time * 16) % 2 === 0 && S.mode === 'play');
    // Schattenfleck
    const g = topBelow(P.pos.x, P.pos.y + 0.1, P.pos.z, 0.2);
    if (g) { shadowBlob.visible = true; shadowBlob.position.set(P.pos.x, g.y1 + 0.03, P.pos.z); const h = clamp(1 - (P.pos.y - g.y1) / 10, 0.3, 1); shadowBlob.scale.setScalar(h); shadowBlob.material.opacity = h; } else shadowBlob.visible = false;
    if (S.mini && S.mini.art === 'besen') pufi.rotation.z = -S.mini.vx * 0.04; else pufi.rotation.z = 0;
    // Sonne folgt Pufi (scharfe Schatten)
    const sd = G.theme.sunDir; G.sun.position.set(P.pos.x + sd[0] * 40, P.pos.y + sd[1] * 40, P.pos.z + sd[2] * 40); G.sun.target.position.copy(P.pos);
  }
  // ---------- Effekte ----------
  let shakeT = 0; function shake(s) { if (!opt.wackel) return; shakeT = Math.max(shakeT, s); }
  function flash() { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  let toastT = 0; function toast(msg, sec = 2) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); toastT = sec; }
  function banner(small, big) { const b = $('banner'); b.innerHTML = '<small>' + small + '</small><b>' + big + '</b>'; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
  function setRetro(on) {
    S.retro = on; document.body.classList.toggle('retro', on); K.setRetro(on); resize(); flash();
    if (on) { K.sfx('retro'); toast('🕹️ RETRO-ZONE – wie früher: nur links und rechts!', 2.2); }
  }
  // ---------- HUD ----------
  let hudKey = '';
  function updHud() {
    const L = S.L; if (!L) return;
    const pw = (P.feder > 0 ? ' · 🪶' + Math.ceil(P.feder) : '') + (P.magnet > 0 ? ' · 🧲' + Math.ceil(P.magnet) : '') + (P.rainbow > 0 ? ' · 🌈' + Math.ceil(P.rainbow) : '');
    const k = [P.hp, P.funken, S.lives, P.eggs.map(e => e.el).join(), L.counts.red, L.counts.flowers, S.coins, L.boss && L.boss.hp + L.boss.state, pw, S.hudText, L.i].join();
    if (k === hudKey) return; hudKey = k; const mx = maxHp();
    $('hKraft').innerHTML = Array.from({ length: mx }, (_, i) => `<i class="${i < P.hp ? 'an' : ''}" style="--h:${i * 360 / mx + 330}"></i>`).join(''); $('hKraft').classList.toggle('danger', P.hp <= 1); $('hFunken').style.width = P.funken / 8 * 100 + '%';
    $('hLives').textContent = opt.leicht ? '♥ ∞' : '♥ ' + S.lives; $('hEggs').innerHTML = P.eggs.length ? P.eggs.map(e => `<i class="ei ${e.el}"></i>`).reverse().join('') : '<i class="ei leer"></i>';
    $('hCoins').textContent = '● ' + (S.coins || 0); $('hRed').textContent = '◎ ' + L.counts.red + '/' + L.totals.red; $('hFlowers').textContent = '✿ ' + L.counts.flowers + '/' + L.totals.flowers; $('hRed').hidden = $('hFlowers').hidden = L.i < 0;
    $('hLevel').textContent = S.hudText || (S.mini ? L.def.name : L.def.id + ' · ' + L.def.name + pw);
    const b = L.boss, bo = b && !['wait', 'intro', 'gone'].includes(b.state); $('hBoss').hidden = !bo; if (bo) { $('hBossN').textContent = b.name; $('hBossB').style.width = b.hp / b.max * 100 + '%'; }
  }
  // ---------- Ablauf ----------
  function startLevel(i) {
    if (typeof i !== 'object') S.li = i; buildLevel(i); S.mode = 'play'; S.attract = false; S.mini = null; S.hudText = ''; S.grau = null; closeScreen(); K.hall(0); P.cheer = 0;
    $('hud').hidden = false; setTouchUI(); hudKey = ''; updHud(); G.post.satNow = G.post.sat = farbigkeit();
    if (S.L.i < 0) return; K.playMusic(G.theme.music); K.muffle(false);
    banner(W.LEVELS[i].id + ' · ' + W.WELTEN[W.LEVELS[i].welt].name.toUpperCase(), W.LEVELS[i].name);
    setTimeout(() => S.mode === 'play' && S.L && S.L.i === i && toast(W.LEVELS[i].tipp, 4.5), 2750);
  }
  // ---------- Ladebild zwischen den Szenen: Farbkreis schließt sich, Level baut, Kreis öffnet sich ----------
  const TIPPS = ['Beim Zielen wechselt X die Eiersorte.', 'Aus der Kullerrolle heraus gesprungen kommst du weiter.', 'Tamo schnuppert versteckte Farbblüten: Folge der rosa Funkenspur.', 'Gefundene Blüten und Perlen bleiben gefunden, auch wenn du das Level abbrichst.', 'Drei Farbfunken aufgesammelt heißt: Treffer ungeschehen.', 'Ein Frostei im Wasser wird zur Eisscholle.', 'Ein Windei am Boden macht dir einen eigenen Aufwind.', 'Im Zauberzelt gewinnst du Hilfen für den Zauberbeutel.', 'Zu knifflig? In den Optionen gibt es den Entdecker-Modus.', 'Mit genug Farbblüten schaltest du neue Fellfarben frei.'];
  let wischt = 0;
  function wisch(mitte, ms = 420, fertig, gross) {
    const w = $('wisch'), n = ++wischt; w.hidden = false; w.className = gross ? 'zu gross' : 'zu'; $('wText').innerHTML = gross || ''; $('wTipp').textContent = gross ? '💡 ' + TIPPS[Math.floor(Math.random() * TIPPS.length)] : '';
    setTimeout(() => { try { mitte(); } catch (e) { console.error(e); } setTimeout(() => { w.classList.remove('zu'); w.classList.add('auf'); setTimeout(() => { if (n === wischt) w.hidden = true; }, 450); if (fertig) fertig(); }, gross ? 900 : 60); }, ms);
  }
  function gotoLevel(i) {
    if (S.laedt) return; const L = W.LEVELS[i], los = () => { S.laedt = true; wisch(() => { S.laedt = false; startLevel(i); S.mode = 'laden'; }, 420, () => { if (S.mode === 'laden') { S.mode = 'play'; setTouchUI(); for (const n in prev) prev[n] = true; } }, `<small>Insel ${L.welt + 1} · ${W.WELTEN[L.welt].name}</small><b>${L.id} ${L.name}</b>`); };
    if (i === 0 && !save.szenen.intro) return szene('intro', los); if (L.boss && L.welt === 5 && !save.szenen.finale) return szene('finale', los); los();
  }
  function gotoMini(i) { if (S.laedt) return; S.laedt = true; const d = W.MINIS[i]; S.lives = Math.max(S.lives, 5); wisch(() => { S.laedt = false; M.start(i); }, 420, null, `<small>Malvas Zauberzelt</small><b>${d.name}</b>`); }
  function szene(id, done) { if (S.laedt) return; S.laedt = true; wisch(() => { S.laedt = false; Z.play(id, done); }, 380); }
  // Drei Siegel je Level: alle Farbblüten, alle Farbperlen, ohne Kratzer
  const siegel = b => b ? [b.flowers >= 3, b.red >= 8, !!b.heil] : [false, false, false];
  const siegelZahl = () => W.LEVELS.reduce((n, l) => n + siegel(save.best[l.id]).filter(Boolean).length, 0);
  const bluetenZahl = () => W.LEVELS.reduce((n, l) => n + Math.min(3, (save.best[l.id] || {}).flowers || 0), 0);
  const SKIN_AB = { rosa: 0, himmel: 6, honig: 14, moos: 24, glut: 36, frost: 50, nacht: 66 };
  const zeitText = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function finishLevel() {
    const L = S.L; L.done = true; S.mode = 'clearAnim'; P.cheer = 0.01; P.aim = false; trail.count = 0; K.jingle('clear'); flash(); farbwelle(); G.rainbow(P.pos.x, P.pos.y + 1, P.pos.z, 50, 8); rumble(200, 0.5);
    setRetro(false); cam.snap = 0;
    setTimeout(() => { if (S.mode === 'clearAnim') showClear(); }, 2300);
  }
  function showClear() {
    const L = S.L, id = L.def.id, old = save.best[id] || { score: 0, flowers: 0, red: 0 }, vorher = bluetenZahl(), heil = P.treffer === 0;
    const neu = { flowers: Math.max(Math.min(3, old.flowers || 0), L.counts.flowers), red: Math.max(old.red || 0, L.counts.red), heil: old.heil || heil, zeit: old.zeit ? Math.min(old.zeit, L.time) : L.time }; neu.score = Math.max(old.score || 0, neu.flowers * 15 + neu.red * 5 + (neu.heil ? 15 : 0)); save.best[id] = neu;
    save.unlocked = Math.max(save.unlocked, Math.min(W.COUNT, L.i + 2)); store();
    S.mode = 'clear'; $('touch').hidden = true; const last = L.i >= W.COUNT - 1, si = siegel(neu), n2 = bluetenZahl(), fell = Object.keys(SKIN_AB).filter(k => SKIN_AB[k] > vorher && SKIN_AB[k] <= n2), zelt = L.i % 4 === 1 && !old.zeit;
    const zeige = () => showScreen('clear', `<div class="panel"><h2>${last ? 'Alle Farben sind zurück!' : 'Geschafft!'}</h2><p>${id} · ${L.def.name}</p>
      <div class="siegel"><div class="${si[0] ? 'an' : ''}">✿<small>${neu.flowers}/3 Blüten</small></div><div class="${si[1] ? 'an' : ''}">◎<small>${neu.red}/8 Perlen</small></div><div class="${si[2] ? 'an' : ''}">✦<small>Ohne Kratzer</small></div></div>
      <div class="tally"><span>Zeit</span><b>${zeitText(L.time)}</b><span>Bestzeit</span><b>${zeitText(neu.zeit)}</b><span>Siegel gesamt</span><b>${siegelZahl()} / 72</b>${old.zeit && L.time < old.zeit ? '<span class="rec">✨ Neue Bestzeit!</span>' : ''}${fell.length ? '<span class="rec">🎨 Neue Fellfarbe: ' + fell.map(k => G.SKINS[k].name).join(', ') + '</span>' : ''}${zelt ? '<span class="rec">🔮 Neues Hexen-Minispiel: ' + W.MINIS[L.def.welt].name + '</span>' : ''}</div>
      <div class="btns two">${last ? '' : '<button class="btn primary" data-a="next" data-pad-first>▶ Nächstes Level</button>'}<button class="btn${last ? ' primary' : ''}" data-a="again">↻ Nochmal</button>${zelt ? '<button class="btn" data-a="zelt">🔮 Zauberzelt</button>' : ''}<button class="btn" data-a="map">🗺️ Inselkarte</button><button class="btn" data-a="title">⌂ Hauptmenü</button></div></div>`,
      { next: () => gotoLevel(L.i + 1), again: () => gotoLevel(L.i), zelt: openZelt, map: openMap, title: toTitle });
    const sz = L.def.boss ? (last ? 'ende' : 'w' + (L.def.welt + 1)) : null; if (sz && !save.szenen[sz]) szene(sz, () => { S.mode = 'clear'; zeige(); }); else zeige();
  }
  function showOver() {
    K.jingle('over'); $('touch').hidden = true;
    showScreen('over', `<div class="panel"><h2>Game Over</h2><p>Keine Leben mehr – aber Pufi gibt nicht auf! Du startest das Level mit 5 Leben neu.</p><div class="btns two"><button class="btn primary" data-a="again" data-pad-first>↻ Nochmal</button><button class="btn" data-a="map">🗺️ Inselkarte</button><button class="btn" data-a="title">⌂ Hauptmenü</button></div></div>`,
      { again: () => { S.lives = 5; gotoLevel(S.li); }, map: () => { S.lives = 5; openMap(); }, title: () => { S.lives = 5; toTitle(); } }, 'title');
  }
  // ---------- Menüs ----------
  let actions = {}, backAct = null;
  function showScreen(view, html, acts, back) {
    const s = $('screen'); s.className = 'screen ' + view; s.innerHTML = html; s.hidden = false; S.view = view; toastT = 0; $('toast').classList.remove('show'); actions = acts || {}; backAct = back || null;
    s.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { K.init(); K.sfx(b.dataset.a === 'back' ? 'back' : 'ok'); const f = actions[b.dataset.a]; if (f) f(b); }));
    s.querySelectorAll('button').forEach(b => b.addEventListener('mouseenter', () => K.sfx('select')));
    $('cloudBox').hidden = view !== 'cloud';
    if (lastDevice !== 'touch') setTimeout(() => { const f = s.querySelector('[data-pad-first]') || s.querySelector('.btn:not(:disabled)'); if (f) f.focus({ preventScroll: true }); }, 30);
    $('touch').hidden = true;
  }
  function closeScreen() {
     $('screen').hidden = true; $('screen').innerHTML = ''; $('cloudBox').hidden = true; S.view = ''; }
  function menuKey(e) {
    const s = $('screen'), list = [...s.querySelectorAll('button:not(:disabled),input')];
    const i = list.indexOf(document.activeElement);
    if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD', 'ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) {
      if (document.activeElement && document.activeElement.type === 'range' && /Left|Right|KeyA|KeyD/.test(e.code)) return;
      e.preventDefault(); const d = /Down|Right|KeyS|KeyD/.test(e.code) ? 1 : -1; const n = list[(i + d + list.length) % list.length]; if (n) { n.focus(); K.sfx('select'); }
    } else if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); goBack(); }
    else if ((e.code === 'Enter' || e.code === 'Space') && i < 0 && list[0]) { e.preventDefault(); list[0].focus(); }
  }
  function goBack() { K.sfx('back'); if (typeof backAct === 'function') backAct(); else if (backAct === 'title') toTitle(); else if (S.mode === 'pause') resume(); }
  function bootStart() { if (!S.bereit) return; toTitle(); }
  function toTitle() {
    if (S.mode === 'boot') { $('boot').classList.add('gone'); setTimeout(() => $('boot').hidden = true, 650); K.init(); K.sfx('start'); }
    S.mode = 'menu'; S.attract = true; S.mini = null; S.hudText = ''; S.grau = null; $('hud').hidden = true; $('touch').hidden = true; $('hBoss').hidden = true; setRetro(false); P.cheer = 0; P.mouth = null; P.inv = 0; K.hall(0);
    const w = Math.min(5, Math.floor((Math.min(save.unlocked, W.COUNT) - 1) / 4)); kulisse(w);
    K.playMusic('titel'); K.muffle(false); const cont = save.unlocked > 1 || save.szenen.intro, nx = W.LEVELS[Math.min(save.unlocked, W.COUNT) - 1];
    showScreen('title', `<div class="menu"><div class="mlogo"><b>PUFI</b><span>&amp; der Farbwind</span></div><div class="btns">
      <button class="btn primary" data-a="play" data-pad-first><span class="ic">▶</span>${cont ? 'Weiterspielen' : 'Abenteuer starten'}<span class="sub">${cont ? 'Level ' + nx.id + ' · ' + nx.name : 'Insel 1 · Blütenbucht'}</span></button>
      <button class="btn" data-a="map"><span class="ic">🗺️</span>Inselkarte<span class="sub">${siegelZahl()} von 72 Siegeln · ${bluetenZahl()} Farbblüten</span></button>
      <button class="btn" data-a="zelt"><span class="ic">🔮</span>Malvas Zauberzelt<span class="sub">sechs Hexen-Minispiele</span></button>
      <button class="btn" data-a="extra"><span class="ic">🎁</span>Extras<span class="sub">Fellfarben, Kino, Wolkenpfad, Klassik 2D</span></button>
      <div class="reihe"><button class="btn" data-a="opts">⚙️ Optionen</button><button class="btn" data-a="help">🎮 Steuerung</button><button class="btn" data-a="cloud" aria-label="Google-Speicher">☁️</button></div>
      </div><p class="info">Controller, Touch und Tastatur · ${IS_TOUCH ? 'Tippe auf die Knöpfe' : 'Pfeiltasten + Enter oder Maus'}</p></div>`,
      { play: () => gotoLevel(Math.min(save.unlocked, W.COUNT) - 1), map: openMap, zelt: openZelt, extra: openExtras, opts: () => openOptions(toTitle), help: () => openHelp(toTitle), cloud: openCloud });
  }
  // Menühintergrund: Startinsel der gewählten Welt
  function ohneTafeln() { S.L.signs.forEach(s => { s.mesh.visible = false; }); S.L.items.forEach(i => { if (i.mesh && Math.hypot(i.pos.x - S.L.check.x, i.pos.z - S.L.check.z) < 9) i.mesh.visible = false; }); }
  function kulisse(w) { if (!S.L || S.L.i !== w * 4 || S.L.time > 600 || S.L.done || S.L.counts.coins) { buildLevel(w * 4); S.L.kul = true; ohneTafeln(); } else resetPlayer(new T.Vector3(...S.L.def.start), Math.PI, true); }
  const offen = i => save.unlocked >= i * 4 + 3;   // Zauberzelt-Spiel i öffnet nach dem zweiten Level der Insel
  function openZelt() {
    S.mode = 'menu'; $('hud').hidden = true; const M3 = ['', '🥉', '🥈', '🥇'], acts = { back: toTitle, map: openMap }; W.MINIS.forEach((d, i) => { acts['m' + i] = () => gotoMini(i); });
    showScreen('zelt', `<div class="panel"><h2>Malvas Zauberzelt</h2><p>Medaillen füllen deinen Zauberbeutel. Benutze ihn im Pausemenü.</p><div class="lvls">${W.MINIS.map((d, i) => { const b = save.mini[d.id] || 0; return `<button class="btn lvl${M.stufe(d, b) === 3 ? ' perfect' : ''}" data-a="m${i}" ${offen(i) ? '' : 'disabled'}><b>${offen(i) ? M3[M.stufe(d, b)] || '🔮' : '🔒'} ${d.name}</b><span class="st">${offen(i) ? d.text + (b ? ' Bestwert: ' + b + d.einheit : ' 🥇 ab ' + d.ziel[2] + d.einheit) : 'Öffnet nach Level ' + (i + 1) + '-2'}</span></button>`; }).join('')}</div><div class="btns two"><button class="btn" data-a="map">🗺️ Inselkarte</button><button class="btn" data-a="back">← Hauptmenü</button></div></div>`, acts, toTitle);
  }
  function openExtras() {
    const n = bluetenZahl(), acts = { back: toTitle, lumo: openLumo, klassik: () => { location.href = './klassik.html'; } };
    Object.keys(G.SKINS).forEach(k => { acts['s_' + k] = () => { opt.skin = k; PU.skin(k); store(); openExtras(); }; }); Z.ORDER.forEach(id => { acts['z_' + id] = () => szene(id, () => { toTitle(); openExtras(); }); });
    showScreen('extras', `<div class="panel"><h2>Extras</h2><h3>🎨 Fellfarben <small>(${n} Farbblüten)</small></h3><div class="felle">${Object.keys(G.SKINS).map(k => { const f = G.SKINS[k], z = n >= SKIN_AB[k]; return `<button class="btn fell${opt.skin === k ? ' on' : ''}" data-a="s_${k}" ${z ? '' : 'disabled'}><i style="background:${f.fell}"></i>${z ? f.name : '🔒 ' + SKIN_AB[k] + ' ✿'}</button>`; }).join('')}</div>
      <h3>🎬 Kino</h3><div class="felle">${Z.ORDER.map(id => `<button class="btn fell" data-a="z_${id}" ${save.szenen[id] ? '' : 'disabled'}>${save.szenen[id] ? '▶ ' + Z.SZ[id].titel : '🔒 noch nicht gesehen'}</button>`).join('')}</div>
      <h3>🕹️ Mehr spielen</h3><div class="btns two"><button class="btn" data-a="lumo">🌤️ Lumo Wolkenpfad<span class="sub">Jump-and-Run · 20 Level</span></button><button class="btn" data-a="klassik">🕹️ Klassik 2D<span class="sub">das erste Abenteuer</span></button></div><div class="btns"><button class="btn primary" data-a="back">← Zurück</button></div></div>`, acts, toTitle);
  }
  let karte = -1;
  function openMap(w) {
    if (typeof w !== 'number') w = karte >= 0 && S.view === 'map' ? karte : Math.min(5, Math.floor(((S.L && S.L.i >= 0 && S.mode !== 'menu' ? S.L.i : Math.min(save.unlocked, W.COUNT) - 1)) / 4)); karte = w;
    S.mode = 'menu'; S.mini = null; $('hud').hidden = true; setRetro(false); K.muffle(false); kulisse(w); K.playMusic(G.theme.music);
    const we = W.WELTEN[w], auf = save.unlocked > w * 4, acts = { back: toTitle, zelt: () => gotoMini(w), links: () => openMap((w + 5) % 6), rechts: () => openMap((w + 1) % 6) }; for (let i = 0; i < 6; i++) acts['w' + i] = () => openMap(i);
    const lv = W.LEVELS.map((l, i) => { if (l.welt !== w) return ''; const b = save.best[l.id], lock = i + 1 > save.unlocked, si = siegel(b); acts['l' + i] = () => { S.lives = Math.max(S.lives, 5); gotoLevel(i); };
      return `<button class="btn lvl knoten${b ? ' done' : ''}${si.every(Boolean) ? ' perfect' : ''}" data-a="l${i}" ${lock ? 'disabled' : ''}${i === Math.min(save.unlocked, W.COUNT) - 1 ? ' data-pad-first' : ''}><b>${lock ? '🔒 ' : ''}${l.id} ${l.name}</b><span class="st">${l.boss ? '👑 ' + l.bossName + ' · ' : ''}${b ? ['✿', '◎', '✦'].map((c, k) => `<em class="${si[k] ? 'an' : ''}">${c}</em>`).join('') + (b.zeit ? ' ' + zeitText(b.zeit) : '') : lock ? 'noch verschlossen' : 'neu'}</span></button>`; }).join('');
    showScreen('map', `<div class="kartenkopf"><button class="btn rund" data-a="links" aria-label="Vorige Insel">‹</button><div><small>INSEL ${w + 1}</small><h2 style="color:${we.farbe}">${auf ? '' : '🔒 '}${we.name}</h2></div><button class="btn rund" data-a="rechts" aria-label="Nächste Insel">›</button></div>
      <div class="kartenfuss"><div class="pfad">${lv}<button class="btn lvl knoten zeltk" data-a="zelt" ${offen(w) ? '' : 'disabled'}><b>${offen(w) ? '🔮' : '🔒'} ${W.MINIS[w].name}</b><span class="st">${offen(w) ? 'Hexen-Minispiel' : 'nach Level ' + (w + 1) + '-2'}</span></button></div><div class="punkte">${W.WELTEN.map((x, i) => `<button class="btn punkt${i === w ? ' on' : ''}" style="--f:${x.farbe}" data-a="w${i}" aria-label="Insel ${i + 1}: ${x.name}">${i + 1}</button>`).join('')}<button class="btn" data-a="back">← Zurück</button></div></div>`, acts, toTitle);
  }
  // Minispiel „Lumo – Wolkenpfad“ (eigene Seite, teilt Speicher-Präfix und Google-Speicher mit Pufi)
  function openLumo() { K.sfx('start'); location.href = './wolkenpfad/'; }
  function openOptions(back) {
    const q = opt.quality, Q = { auto: 'Automatisch', hoch: 'Hoch', mittel: 'Mittel', niedrig: 'Niedrig' };
    const yn = v => v ? 'An' : 'Aus';
    showScreen('options', `<div class="panel"><h2>Optionen</h2><div class="opts">
      <label class="opt">🎵 Musik<input type="range" min="0" max="1" step="0.05" value="${opt.music}" id="oMusic"></label>
      <label class="opt">🔊 Effekte<input type="range" min="0" max="1" step="0.05" value="${opt.sfx}" id="oSfx"></label>
      <div class="opt">♪ Ton<button class="btn" data-a="sound">${yn(opt.sound)}</button></div>
      <div class="opt">✨ Grafik<button class="btn" data-a="q">${Q[q]}</button></div>
      <label class="opt">🎥 Kamera-Tempo<input type="range" min="0.4" max="2" step="0.1" value="${opt.sens}" id="oSens"></label>
      <div class="opt">↔ Kamera X umkehren<button class="btn" data-a="ix">${yn(opt.invX)}</button></div>
      <div class="opt">↕ Kamera Y umkehren<button class="btn" data-a="iy">${yn(opt.invY)}</button></div>
      <div class="opt">🌱 Entdecker-Modus<small>mehr Farbkraft, unendlich Leben</small><button class="btn" data-a="leicht">${yn(opt.leicht)}</button></div>
      <div class="opt">💥 Kamerawackeln<button class="btn" data-a="wackel">${yn(opt.wackel)}</button></div>
      <div class="opt">🧭 Kamera folgt automatisch<button class="btn" data-a="ac">${yn(opt.autoCam)}</button></div>
      <div class="opt">📳 Vibration<button class="btn" data-a="vib">${yn(opt.vib)}</button></div>
      <div class="opt">🎮 Controller-Belegung<button class="btn" data-a="pad">Ändern</button></div>
      </div><p id="qHint" style="font-size:12px;opacity:.8">${opt.quality !== quality && opt.quality !== 'auto' ? 'Die neue Grafikstufe gilt nach dem nächsten Start vollständig.' : 'Grafik „Automatisch“ wählt am Handy „Mittel“ und senkt bei Ruckeln die Auflösung.'}</p>
      <div class="btns"><button class="btn primary" data-a="back">✓ Fertig</button></div></div>`, {
      back: () => { store(); back(); },
      sound: b => { opt.sound = !opt.sound; K.opt.on = opt.sound; K.apply(); b.textContent = yn(opt.sound); store(); },
      q: b => { const l = ['auto', 'hoch', 'mittel', 'niedrig']; opt.quality = l[(l.indexOf(opt.quality) + 1) % 4]; b.textContent = Q[opt.quality]; $('qHint').textContent = 'Die neue Grafikstufe gilt nach dem nächsten Start vollständig.'; store(); },
      ix: b => { opt.invX = !opt.invX; b.textContent = yn(opt.invX); store(); }, iy: b => { opt.invY = !opt.invY; b.textContent = yn(opt.invY); store(); },
      leicht: b => { opt.leicht = !opt.leicht; P.hp = opt.leicht ? maxHp() : Math.min(P.hp, maxHp()); b.textContent = yn(opt.leicht); hudKey = ''; store(); }, wackel: b => { opt.wackel = !opt.wackel; b.textContent = yn(opt.wackel); store(); },
      ac: b => { opt.autoCam = !opt.autoCam; b.textContent = yn(opt.autoCam); store(); }, vib: b => { opt.vib = !opt.vib; b.textContent = yn(opt.vib); store(); },
      pad: () => { if (window.EasyGamesPad && EasyGamesPad.showLegend) EasyGamesPad.showLegend(6000); toast('Controller-Belegung ändern: Select + Start gleichzeitig drücken.', 3.5); }
    }, () => { store(); back(); });
    const bind = (id, k, f) => { const el = $(id); el.addEventListener('input', () => { opt[k] = +el.value; f && f(); store(); }); };
    bind('oMusic', 'music', () => { K.opt.music = opt.music; K.apply(); }); bind('oSfx', 'sfx', () => { K.opt.sfx = opt.sfx; K.apply(); K.sfx('coin'); }); bind('oSens', 'sens');
  }
  function openHelp(back, tab) {
    tab = tab || (lastDevice === 'pad' ? 'pad' : lastDevice === 'touch' ? 'touch' : 'pc');
    const rows = {
      pc: [['Laufen', 'W A S D / Pfeiltasten'], ['Springen · Flattern', 'Leertaste (halten)'], ['Blattranke · wegwerfen', 'X oder J'], ['Ei zielen + werfen', 'C oder K (antippen = Zielen, nochmal = Wurf; halten + loslassen geht auch)'], ['Stampfen (Luft) · Rolle · Ei machen', 'V, L oder Shift'], ['Kamera', 'Maus ziehen, Q / E drehen, Mausrad Zoom, R hinter Pufi'], ['Pause · Musik · Vollbild', 'Esc / P · M · F']],
      pad: [['Laufen', 'Linker Stick / Steuerkreuz'], ['Kamera', 'Rechter Stick · LT oder L3: hinter Pufi'], ['Springen · Flattern', 'A (halten)'], ['Blattranke · wegwerfen', 'X'], ['Ei zielen + werfen', 'B, RB oder RT (halten, loslassen = Wurf)'], ['Stampfen (Luft) · Rolle · Ei machen', 'Y oder LB'], ['Pause · Musik', 'Start · Select'], ['Belegung ändern', 'Select + Start']],
      touch: [['Laufen', 'Linke Bildschirmhälfte: Daumen-Stick'], ['Kamera', 'Rechts auf freier Fläche wischen · 🎥 hinter Pufi'], ['Springen · Flattern', 'A (halten)'], ['Blattranke', 'X'], ['Ei zielen + werfen', 'B antippen = Zielen, nochmal = Wurf'], ['Stampfen (Luft) · Rolle · Ei machen', 'Y'], ['Pause', 'Ⅱ oben rechts']]
    };
    const tabs = [['pc', '⌨️ PC'], ['pad', '🎮 Controller'], ['touch', '📱 Touch']].map(([k, n]) => `<button class="btn${k === tab ? ' on' : ''}" data-a="t_${k}">${n}</button>`).join('');
    showScreen('help', `<div class="panel"><h2>Steuerung</h2><div class="tabs">${tabs}</div><table class="keys">${rows[tab].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>
      <p style="font-size:13px;text-align:left">💡 <b>Ziel:</b> Bring die Farben zurück! Lauf zum Farbtor am Ende des Levels. Wirst du getroffen, springen drei Farbfunken aus dir heraus: Sammelst du sie schnell ein, ist der Treffer vergessen. <b>Farbbrunnen</b> füllen deine Farbkraft und merken sich deinen Weg.</p>
      <p style="font-size:13px;text-align:left">🌿 <b>Blattranke (X):</b> fängt Gegner und schwingt dich an <b>Greifblüten</b> über Lücken. 🥚 <b>Eier:</b> Funki gibt Gluteier (Dornen, Eis), Nebli und Rutscher Frosteier (Eisschollen, Eisblumen), Flattermotten Windeier (Windräder, Aufwind). Beim Zielen wechselt X die Sorte.</p>
      <p style="font-size:13px;text-align:left">🎁 <b>Hilfen:</b> ♥ Herzfrucht, 🪶 Flatterfeder, 🧲 Münzmagnet, 🌈 Regenbogenstern. Im Zauberzelt gewonnene Hilfen steckst du in den Zauberbeutel (Pausemenü).</p>
      <p style="font-size:11px;opacity:.7;text-align:left">Mitwirkende: Musik, Figuren und Welten eigens für dieses Spiel. Retro-Kacheln: „Retro Platformer Tilesets“ von Jestan. Fünf Klänge: Kenney (CC0), alle anderen im Code erzeugt. Details in LIZENZEN.md.</p>
      <div class="btns"><button class="btn primary" data-a="back">✓ Verstanden</button></div></div>`,
      { back, t_pc: () => openHelp(back, 'pc'), t_pad: () => openHelp(back, 'pad'), t_touch: () => openHelp(back, 'touch') }, back);
  }
  function openCloud() {
    showScreen('cloud', `<div class="panel" style="padding-bottom:180px"><h2>Google-Speicher</h2><p>Melde dich an, um freigeschaltete Level, Bestwerte und Einstellungen auf allen Geräten zu haben.</p><div class="btns" style="margin-top:150px"><button class="btn primary" data-a="back">← Zurück</button></div></div>`, { back: toTitle }, toTitle);
  }
  function openPause() {
    if (S.mode !== 'play') return; S.mode = 'pause'; K.muffle(true); K.wind(0); keys.clear(); touch.btn = {};
    const mi = !!S.mini || S.L.i < 0, bt = [['herz', '♥'], ['feder', '🪶'], ['magnet', '🧲'], ['regen', '🌈']].filter(([k]) => save.beutel[k] > 0), acts = { go: resume, re: () => mi ? gotoMini(W.MINIS.findIndex(d => d.art === S.L.def.mini)) : gotoLevel(S.li), opts: () => openOptions(reopenPause), help: () => openHelp(reopenPause), map: openMap, zelt: openZelt, title: toTitle };
    bt.forEach(([k]) => { acts['b_' + k] = () => { save.beutel[k]--; store(); resume(); collect({ k, mesh: {}, pos: P.pos.clone(), taken: false }); }; });
    showScreen('pause', `<div class="panel"><h2>Pause</h2><p>${mi ? S.L.def.name : S.L.def.id + ' · ' + S.L.def.name + ' · ✿ ' + S.L.counts.flowers + '/' + S.L.totals.flowers + ' · ◎ ' + S.L.counts.red + '/' + S.L.totals.red}</p>${!mi && bt.length ? '<div class="beutel"><span>🎒 Zauberbeutel</span>' + bt.map(([k, c]) => `<button class="btn" data-a="b_${k}">${c} × ${save.beutel[k]}</button>`).join('') + '</div>' : ''}<div class="btns two">
      <button class="btn primary" data-a="go" data-pad-first>▶ Weiterspielen</button><button class="btn" data-a="re">↻ Level neu starten</button>
      <button class="btn" data-a="opts">⚙️ Optionen</button><button class="btn" data-a="help">🎮 Steuerung</button>
      <button class="btn" data-a="${mi ? 'zelt' : 'map'}">${mi ? '🔮 Zauberzelt' : '🗺️ Inselkarte'}</button><button class="btn" data-a="title">⌂ Hauptmenü</button></div></div>`, acts, resume);
  }
  function reopenPause() { S.mode = 'play'; openPause(); }
  function resume() { closeScreen(); S.mode = 'play'; K.muffle(false); setTouchUI(); for (const n in prev) prev[n] = true; }
  function toggleSound() { opt.sound = !opt.sound; K.opt.on = opt.sound; K.init(); K.apply(); store(); $('bSound').textContent = opt.sound ? '♪' : '✕'; }
  function toggleFull() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }); } catch (e) { } }
  $('bPause').addEventListener('click', () => openPause()); $('bSound').addEventListener('click', toggleSound); $('bFull').addEventListener('click', toggleFull);
  $('bSound').textContent = opt.sound ? '♪' : '✕';
  // Controller in Menüs: gamepad.js führt (data-pad="info menu=.screen"); Start/Select im Spiel selbst
  addEventListener('easygames:pad', e => { if (e.detail && e.detail.on) { lastDevice = 'pad'; setTouchUI(); } });
  // Startbildschirm: Controller-Knopf startet
  function bootPad() { if (S.mode !== 'boot') return; const p = readPad(); if (p && p.buttons.some(b => b.pressed)) { lastDevice = 'pad'; for (const n in prev) prev[n] = true; bootStart(); } }

  // ---------- Hauptschleife ----------
  let last = performance.now(), fpsAcc = 0, fpsN = 0, slow = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (S.manual) dt = 0;
    if (S.mode === 'boot') bootPad();
    if (!S.manual) sample(dt || 1 / 60);
    if (S.stop > 0 && dt > 0) { S.stop -= dt; dt *= 0.05; }
    if (dt > 0 && S.L) {
      if (S.mode === 'szene') { S.time += dt; S.L.time += dt; G.timeU.value += dt; updateWorld(dt); updatePufiMesh(dt); Z.update(dt); }
      const run = S.mode === 'play' || S.mode === 'clearAnim' || S.mode === 'menu';
      if (run) { const n = Math.ceil(dt / (1 / 60)); for (let i = 0; i < n; i++) update(dt / n); }
      if (S.mode === 'menu' || S.mode === 'boot') attractCam(dt);
      else if (S.mode !== 'szene') updateCam(dt);
      G.post.sat = farbigkeit(); G.post.update(dt);
    }
    if (shakeT > 0) { shakeT = Math.max(0, shakeT - dt); camera.position.x += (Math.random() - 0.5) * shakeT * 0.8; camera.position.y += (Math.random() - 0.5) * shakeT * 0.8; }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
    if (S.L) updHud();
    if (!S.pausRender) G.post.render();
    // Auflösung bei Ruckeln senken (nur „Automatisch“)
    if (dt > 0 && opt.quality === 'auto' && S.mode === 'play') { fpsAcc += dt; fpsN++; if (fpsAcc > 2) { const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; if (fps < 45 && prScale > 0.6) { prScale -= 0.12; if (prScale < 0.8) G.post.bloom = false; if (prScale < 0.65 && G.post.on) G.post.on = false; resize(); slow++; } else if (fps > 57 && prScale < 1) { prScale = Math.min(1, prScale + 0.06); resize(); } } }
  }
  function attractCam(dt) {
    const t = performance.now() / 1000, L = S.L, c = L ? L.check : new T.Vector3();
    if (S.mode === 'boot' && L) update(dt);
    P.vel.set(0, 0, 0); P.face = Math.sin(t * 0.4) * 0.6 + Math.PI * 0.15; const mp = S.view === 'map' || S.view === 'zelt';
    const a = t * 0.12 + 0.6, r = mp ? 17 : 8, st = innerWidth > innerHeight && S.view === 'title' ? 1.7 : 0; camera.position.set(c.x + Math.sin(a) * r, c.y + (mp ? 8 : 2.6) + Math.sin(t * 0.3) * 0.4, c.z + Math.cos(a) * r); camera.lookAt(c.x - Math.cos(a) * st, c.y + (mp ? 0 : S.mode === 'boot' ? 1.9 : 1.15 + (st ? 0 : -1)), c.z + Math.sin(a) * st);
    if (Math.random() < 0.1) G.particles.emit(c.x + (Math.random() - 0.5) * 12, c.y + Math.random() * 5, c.z + (Math.random() - 0.5) * 12, 0, 0.4, 0, 2.5, 0.3, 1, 0.9, 0.7, 0.9, 0);
  }
  addEventListener('resize', resize);
  // ---------- Start ----------
  const X = { T, G, K, W, S, P, IN, cam, camera, scene, save, opt, store, angDiff, solidBox, solidCyl, mkPlat: (o, h) => S.L.mkPlat(o, h), topBelow: (x, y, z, m) => topBelow(x, y, z, m), disposeGroup, hurt, killEnemy, spawnEnemy, frier, schuss, drop, shake, rumble, toast, banner, flash, farbwelle, hitstop, updHud: () => updHud(), addEgg, startLevel, gotoMini, buildLevel, setRetro, showScreen, closeScreen, openMap, openZelt, toTitle, durchTuer,
    bossIntro: b => { K.sfx('bossroar'); shake(0.6); P.aim = false; P.pound = 0; P.roll = 0; banner('WÄCHTER DER INSEL', b.name); K.playMusic('boss'); } };
  H = X.H = window.PufiHindernisse(X); B = X.B = window.PufiBosse(X); M = X.M = window.PufiHexe(X); Z = X.Z = window.PufiSzenen(X);
  // Ladebildschirm mit echtem Fortschritt: Inseln bauen, Shader übersetzen, Klänge laden
  const schritte = [['Inseln schweben herbei …', () => { buildLevel(Math.min(5, Math.floor((Math.min(save.unlocked, W.COUNT) - 1) / 4)) * 4); ohneTafeln(); resize(); }], ['Farben werden gemischt …', () => { const g = new T.Group(); ['makeIgel', 'makeFunki', 'makeNebli', 'makeKiste', 'makeGreif', 'makeWolke', 'makeRing', 'makePerle', 'makeGoal', 'makeMalva', 'makeStar', 'makeKern'].forEach(n => g.add(G[n]())); scene.add(g); G.renderer.compile(scene, camera); scene.remove(g); disposeGroup(g); }], ['Der Farbwind frischt auf …', () => { G.post.render(); requestAnimationFrame(frame); }], ['Tamo wacht auf …', () => { }]];
  let sch = 0; (function weiter() {
    if (sch < schritte.length) { $('bootPrompt').textContent = schritte[sch][0]; $('bootBar').style.width = (sch + 0.4) / schritte.length * 100 + '%'; setTimeout(() => { schritte[sch][1](); sch++; weiter(); }, 40); return; }
    $('bootBar').style.width = '100%'; S.bereit = true; $('boot').classList.add('ready'); $('bootPrompt').textContent = IS_TOUCH ? 'TIPPEN ZUM STARTEN' : 'TASTE ODER Ⓐ DRÜCKEN';
  })();

  // ---------- Testschnittstelle ----------
  window.Pufi3D = {
    state: () => ({ mode: S.mode, view: S.view, level: S.L && S.L.def.id, li: S.li, lives: S.lives, hp: P.hp, funken: P.funken, zug: !!P.zug, roll: P.roll, mini: S.mini && { art: S.mini.art, st: S.mini.st, score: S.mini.score }, szene: Z.aktiv(), cave: S.caveW, eggs: P.eggs.length, el: P.eggs.map(e => e.el), mouth: P.mouth, aim: P.aim, retro: S.retro,
      P: { x: P.pos.x, y: P.pos.y, z: P.pos.z, vy: P.vel.y, ground: !!P.ground, face: P.face, flutter: P.fluttering, pound: P.pound }, counts: S.L && Object.assign({}, S.L.counts), boss: S.L && S.L.boss && { art: S.L.boss.art, phase: S.L.boss.phase, hp: S.L.boss.hp, state: S.L.boss.state },
      goal: S.L && S.L.goal && S.L.goal.on, camYaw: S.camYaw, switchT: S.L && S.L.switchT, device: lastDevice, quality }),
    start: i => startLevel(i), title: toTitle, map: openMap, options: () => openOptions(toTitle), help: () => openHelp(toTitle), pause: openPause, resume,
    set: (x, y, z) => { P.pos.set(x, y, z); P.vel.set(0, 0, 0); P.ground = null; cam.tx = x; cam.tz = z; cam.ty = y + 1.3; },
    press: (n, v) => { if (v === undefined) delete forced[n]; else forced[n] = v; },
    step: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) { sample(dt); update(dt); updateCam(dt); } },
    manual: on => { S.manual = !!on; }, giveEggs: (n, el) => { for (let i = 0; i < n; i++) addEgg(el); }, hurt: () => hurt(new T.Vector3(P.pos.x + 1, P.pos.y, P.pos.z)),
    level: () => S.L, P, K, finish: finishLevel, hurtBoss: () => B.hurt(), X, G, mini: gotoMini, miniJetzt: i => M.start(i), szene, zelt: openZelt, extras: openExtras, goto: gotoLevel, still: v => { S.pausRender = !!v; },
    tongue: () => ({ vis: PU.tongue.visible, world: PU.tongue.parent === scene, near: PU.tongue.position.distanceTo(P.pos) < 4 })
  };
})();
