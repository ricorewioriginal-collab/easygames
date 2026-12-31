'use strict';
/* Bunte Insel – Basteln & Deko 🛠️: Unter den Bäumen liegen Äste 🪵 und Steine 🪨 (Aktionsknopf „aufheben“; wer an einen Baum haut, schüttelt manchmal einen Ast herunter).
   An der Bastelbank von Biber Benno (Hauptinsel, neben dem Inselmuseum) bastelt man daraus Deko: Bank, Laterne, Vogelhaus, Blumenkübel, Lagerfeuer, Brunnen, Pilzlampe, Schild, Mäuerchen.
   Gebastelte Deko kommt in die Deko-Tasche und lässt sich überall draußen hinstellen (Spaß-Menü „Basteln & Deko“) und wieder einpacken. Erstes Basteln je Sache +2 ⭐, 5 verschiedene = Sticker „Bastelprofi“.
   Eigene Figur und eigene Namen. Spielstand: save.bastel = { res: {holz, stein}, inv: {id: n}, made: {id: 1}, placed: [{ id, x, z, r }] } (nur ergänzt). Test: tests/basteln.mjs */
BI.BASTEL = [
  ['bank', '🪑', 'Holzbank', { holz: 4 }], ['laterne', '🏮', 'Laterne', { holz: 2, stein: 1 }], ['vogel', '🐦', 'Vogelhaus', { holz: 3 }],
  ['kuebel', '🌷', 'Blumenkübel', { stein: 2, holz: 1 }], ['feuer', '🔥', 'Lagerfeuer', { holz: 3, stein: 2 }], ['brunnen', '⛲', 'Steinbrunnen', { stein: 5 }],
  ['pilz', '🍄', 'Pilzlampe', { holz: 1, stein: 2 }], ['schild', '🪧', 'Holzschild', { holz: 2 }], ['mauer', '🧱', 'Steinmäuerchen', { stein: 3 }]
];
BI.createBasteln = function (G) {
  const { scene, W, P, A, fx, say, save, persist } = G, K = { open: false }, TAU = Math.PI * 2, RC = BI.BASTEL, RES = { holz: ['🪵', 'Ast', 'Äste'], stein: ['🪨', 'Stein', 'Steine'] }, MAXP = 40;
  const S = () => { const s = save.bastel || (save.bastel = {}); s.res = s.res || {}; s.res.holz = s.res.holz || 0; s.res.stein = s.res.stein || 0; s.inv = s.inv || {}; s.made = s.made || {}; s.placed = s.placed || []; return s; };
  const hidden = () => !!(G.hidden && G.hidden());
  const onFoot = () => !P.veh && !hidden();
  const rec = id => RC.find(q => q[0] === id);
  const costTxt = c => Object.keys(c).map(k => RES[k][0] + '×' + c[k]).join(' ');
  /* ---------- Modelle (lokal, Vorderseite +z) ---------- */
  const WOOD = 0xb07a45, WOOD2 = 0x8a5a33, STONE = 0xb9b4aa, STONE2 = 0xd8d2c4;
  const glowM = new THREE.MeshBasicMaterial({ color: 0xffd77a }), fireM = new THREE.MeshBasicMaterial({ color: 0xff9a2e }), waterM = new THREE.MeshLambertMaterial({ color: 0x5cc2f0 });
  function model(id) {
    const g = new THREE.Group(), b = new BI.Batch(); let anim = null;
    if (id === 'bank') { b.box(0, .42, 0, 1.7, .12, .55, WOOD); for (const x of [-.7, .7]) for (const z of [-.2, .2]) b.box(x, 0, z, .12, .42, .12, WOOD2); b.box(0, .62, -.24, 1.7, .4, .1, WOOD); for (const x of [-.7, .7]) b.box(x, .42, -.24, .1, .3, .1, WOOD2); }
    else if (id === 'laterne') { b.cyl(0, 0, 0, .2, .26, .14, STONE, 10); b.cyl(0, .14, 0, .06, .07, 1.7, 0x3a3f4a, 8); b.box(0, 1.84, 0, .42, .06, .42, 0x3a3f4a); b.cone(0, 2.32, 0, .34, .3, 0x3a3f4a, 4); const l = new THREE.Mesh(new THREE.BoxGeometry(.32, .42, .32), glowM); l.position.y = 2.11; g.add(l); }
    else if (id === 'vogel') { b.cyl(0, 0, 0, .06, .08, 1.5, WOOD2, 8); b.box(0, 1.5, 0, .55, .5, .5, 0xffe2a8); b.prism(0, 2, 0, .7, .32, .62, 0xd8604a); b.cyl(0, 1.73, .25, .1, .1, .02, 0x3a2a20, 12, Math.PI / 2); b.box(0, 1.56, .3, .2, .04, .12, WOOD2); }
    else if (id === 'kuebel') { b.cyl(0, 0, 0, .48, .36, .5, 0xc98a6a, 14); b.cyl(0, .5, 0, .52, .52, .08, 0xd9a07f, 14); b.cyl(0, .5, 0, .42, .42, .06, 0x6b4a2a, 14); const fl = [0xff6b9a, 0xffd23f, 0xb36bff, 0xff8f3f, 0xffffff]; for (let k = 0; k < 6; k++) { const a = k * TAU / 6, r = k ? .24 : 0, x = Math.sin(a) * r, z = Math.cos(a) * r; b.cyl(x, .54, z, .02, .02, .35, 0x4c9c4a, 5); b.sph(x, .93, z, .11, fl[k % 5], 1, 1, .7, 1); b.sph(x, .96, z, .04, 0xfff2a0, 0); } }
    else if (id === 'feuer') { for (let k = 0; k < 9; k++) { const a = k * TAU / 9; b.sph(Math.sin(a) * .62, .1, Math.cos(a) * .62, .18, k % 2 ? STONE : STONE2, 1, 1, .7, 1); } for (let k = 0; k < 3; k++) b.cyl(0, -.3, 0, .07, .07, .9, WOOD2, 6, Math.PI / 2, k * 1.05, 0); const f = new THREE.Mesh(new THREE.ConeGeometry(.3, .8, 7), fireM); f.position.y = .5; g.add(f); const f2 = new THREE.Mesh(new THREE.ConeGeometry(.17, .5, 6), glowM); f2.position.y = .45; g.add(f2); anim = t => { const s = 1 + Math.sin(t * 9) * .12 + Math.sin(t * 13.7) * .06; f.scale.set(1, s, 1); f2.scale.set(1, 2 - s, 1); f.rotation.y = t * 2; }; }
    else if (id === 'brunnen') { b.cyl(0, 0, 0, 1.15, 1.25, .55, STONE, 18); b.cyl(0, .55, 0, 1.2, 1.2, .08, STONE2, 18); b.cyl(0, .4, 0, .32, .42, .9, STONE, 12); b.cyl(0, 1.3, 0, .55, .3, .22, STONE2, 14); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, .06, 18), waterM); w.position.y = .5; g.add(w); const w2 = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), waterM); w2.position.y = 1.62; g.add(w2); anim = t => { w2.position.y = 1.6 + Math.abs(Math.sin(t * 3)) * .16; }; }
    else if (id === 'pilz') { b.cyl(0, 0, 0, .14, .2, .7, 0xfff4e0, 10); b.sph(0, .78, 0, .5, 0xe8463c, 1, 1, .55, 1); for (let k = 0; k < 6; k++) { const a = k * 1.1, r = k ? .3 : 0; b.sph(Math.sin(a) * r, .98 - r * .35, Math.cos(a) * r, .07, 0xffffff, 0); } const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), glowM); l.position.set(0, .62, 0); g.add(l); }
    else if (id === 'schild') { for (const x of [-.55, .55]) b.cyl(x, 0, 0, .06, .07, 1.3, WOOD2, 8); b.box(0, .75, .04, 1.4, .6, .08, WOOD); b.box(0, .87, .09, 1, .1, .02, 0xffffff); b.box(0, .68, .09, .7, .1, .02, 0xffffff); }
    else if (id === 'mauer') { for (let k = 0; k < 5; k++) b.sph(-1 + k * .5, .2, 0, .3, k % 2 ? STONE : STONE2, 1, 1, .68, .85); for (let k = 0; k < 4; k++) b.sph(-.75 + k * .5, .55, 0, .27, k % 2 ? STONE2 : STONE, 1, 1, .66, .8); }
    g.add(b.mesh(BI.mat())); g.userData.anim = anim; return g;
  }
  /* ---------- Äste und Steine unter den Bäumen ---------- */
  const stickG = (() => { const b = new BI.Batch(); b.cyl(0, -.39, 0, .05, .06, .9, 0x7a5233, 6, Math.PI / 2, .3, 0); b.cyl(.1, -.175, .05, .035, .04, .55, 0x8a5a33, 5, Math.PI / 2, -.6, 0); b.sph(.32, .1, .12, .07, 0x6fbf55, 0); return b.mesh(BI.mat()).geometry; })();
  const stoneG = (() => { const b = new BI.Batch(); b.sph(0, .14, 0, .26, 0xa8a49b, 1, 1, .62, .9); b.sph(.22, .1, .12, .16, 0xc4beb2, 1, 1, .7, 1); b.sph(-.18, .08, .1, .12, 0x9c988f, 1); return b.mesh(BI.mat()).geometry; })();
  const nodes = [];
  for (let i = 0; i < 6; i++) { const k = i < 4 ? 'holz' : 'stein', m = new THREE.Mesh(k === 'holz' ? stickG : stoneG, BI.mat()); m.visible = false; scene.add(m); nodes.push({ k, m, on: false, t: i * 1.5, x: 0, z: 0 }); }
  const trees = () => W.trees || [];
  function spot(T, lo, hi) {
    for (let n = 0; n < 6; n++) { const a = Math.random() * TAU, d = lo + Math.random() * (hi - lo), x = T.x + Math.sin(a) * d, z = T.z + Math.cos(a) * d; if (!W.free(x, z, .45) || W.onRoad(x, z)) continue; if (nodes.some(q => q.on && Math.hypot(q.x - x, q.z - z) < 3)) continue; return { x, z }; } return null;
  }
  function put(q, x, z) { q.x = x; q.z = z; q.on = true; q.m.visible = true; q.m.position.set(x, W.groundY(x, z), z); q.m.rotation.y = Math.random() * TAU; }
  function spawn(q) {
    const L = trees(); if (!L.length) return;
    for (let n = 0; n < 24; n++) { const T = L[(Math.random() * L.length) | 0], d = Math.hypot(T.x - P.x, T.z - P.z); if (d < 7 || d > 46) continue; const s = q.k === 'holz' ? spot(T, 1.5, 2.6) : spot(T, 2.8, 5); if (s) { put(q, s.x, s.z); return; } }
  }
  /* Baum hauen: manchmal fällt ein Ast herunter (fun.js ruft W.onTreeHit) */
  W.onTreeHit = T => { if (Math.random() > .45) return; const q = nodes.find(n => n.k === 'holz' && !n.on) || nodes.filter(n => n.k === 'holz').sort((a, b) => Math.hypot(b.x - P.x, b.z - P.z) - Math.hypot(a.x - P.x, a.z - P.z))[0]; const s = spot(T, 1.3, 2.2); if (q && s) { put(q, s.x, s.z); fx.burst(s.x, .6, s.z, 8, [BI.C.green, BI.C.dust], 2, .5, 22, 6); } };
  const nearNode = () => { if (!onFoot()) return null; let best = null, bd = 1.9; for (const q of nodes) { if (!q.on) continue; const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; best = q; } } return best; };
  function pick(q) {
    const s = S(), n = q.k === 'holz' && Math.random() < .3 ? 2 : 1; s.res[q.k] += n; q.on = false; q.m.visible = false; q.t = 10 + Math.random() * 10; persist();
    A.pop && A.pop(); fx.burst(q.x, .5, q.z, 10, [BI.C.gold, BI.C.white], 3, .6, 22, 5);
    const r = RES[q.k]; say(r[0] + ' +' + n + ' ' + (n > 1 ? r[2] : r[1]) + '  (🪵 ' + s.res.holz + '  🪨 ' + s.res.stein + ')' + (!s.hint ? ' – bring sie zu Biber Benno an die Bastelbank!' : ''), 2600); s.hint = 1;
    if (K.open) render();
  }
  /* ---------- Bastelbank mit Biber Benno (neben dem Museum) ---------- */
  const ok = (x, z) => W.free(x, z, 4) && !W.onRoad(x, z) && W.groundY(x, z) < .15 && [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].every(([a, b]) => W.free(x + a, z + b, 1.2) && !W.onRoad(x + a, z + b));
  let at = null;
  { const M = G.museum; if (M && M.x != null) for (const r of [15, 19, 24, 30]) { for (let a = 0; a < TAU && !at; a += .2) { const x = M.x + Math.sin(a) * r, z = M.z + Math.cos(a) * r; if (Math.hypot(x, z) < 140 && ok(x, z)) at = { x, z }; } if (at) break; } }
  if (!at) for (const r of [40, 55, 70, 85, 100]) { for (let a = .2; a < TAU && !at; a += .1) { const x = Math.sin(a) * r, z = Math.cos(a) * r; if (ok(x, z)) at = { x, z }; } if (at) break; }
  const face = at ? Math.atan2(-at.x, -at.z) : 0, P0 = (u, w) => ({ x: at.x + Math.sin(face) * w + Math.cos(face) * u, z: at.z + Math.cos(face) * w - Math.sin(face) * u });
  let BP = null;
  if (at) {
    const g = new THREE.Group(), b = new BI.Batch();
    b.box(0, 0, 0, 2.6, .85, 1.1, WOOD2); b.box(0, .85, 0, 2.8, .12, 1.25, WOOD); b.box(-.8, .97, .1, .5, .18, .3, 0x6a7380); b.box(.6, .97, -.1, .14, .1, .7, 0xc8c8d0, .5); b.box(.95, .97, .2, .5, .1, .12, WOOD2, -.3); b.box(1.1, .97, .2, .14, .16, .2, 0x6a7380, -.3);
    for (const x of [-1.5, 1.5]) for (const z of [-.75, .75]) b.cyl(x, 0, z, .08, .09, 2.6, WOOD2, 8);
    for (let k = 0; k < 6; k++) b.box(-1.45 + k * .58, 2.6, 0, .58, .1, 1.9, k % 2 ? 0xffffff : 0x7cc7c0, 0, 0, 0);
    b.box(0, 1.7, -.6, 2.6, .9, .06, 0xd9b98a); for (let k = 0; k < 4; k++) b.box(-.9 + k * .6, 1.85, -.55, .1, .5, .04, 0x6a7380);
    b.box(1.9, 0, 0, .9, .45, .9, 0x9a6a3a); b.cyl(1.9, .34, 0, .14, .14, .5, 0x7a5233, 6, Math.PI / 2, .4, 0); b.cyl(-1.95, 0, .1, .35, .35, .4, STONE, 10);
    g.add(b.mesh(BI.mat())); g.position.set(at.x, 0, at.z); g.rotation.y = face; scene.add(g);
    W.addCircle(P0(0, 0).x, P0(0, 0).z, 1.5, false, 2);
    if (G.textSprite) { const s = G.textSprite('🛠️ Bastelbank', 5, 1.1, 60); s.position.set(at.x, 3.5, at.z); scene.add(s); }
    /* Biber Benno: eigene Figur aus Kugeln, mit Latzhose und flachem Schwanz */
    const ben = new THREE.Group(), bb = new BI.Batch(1);
    bb.sph(0, .62, 0, .5, 0x9a6438, 1, 1, 1.15, .95); bb.sph(0, .5, .2, .38, 0x3f6fbf, 1, 1, .9, .8); bb.sph(0, 1.25, .08, .36, 0xa86f40, 1); bb.sph(0, 1.16, .38, .2, 0xe8c8a0, 1); bb.sph(0, 1.24, .55, .07, 0x3a2a20, 0); bb.box(0, .97, .5, .14, .12, .04, 0xffffff);
    bb.sph(-.14, 1.37, .36, .06, 0x22252e, 0); bb.sph(.14, 1.37, .36, .06, 0x22252e, 0); bb.sph(-.26, 1.56, .02, .1, 0x8a5430, 0); bb.sph(.26, 1.56, .02, .1, 0x8a5430, 0);
    bb.sph(0, .25, -.55, .32, 0x5a3a22, 1, 1.2, .25, 1.6); bb.sph(-.2, .06, .12, .13, 0x7a4a2a, 0); bb.sph(.2, .06, .12, .13, 0x7a4a2a, 0); bb.box(0, 1.55, .08, .5, .09, .5, 0xffd23f); bb.box(0, 1.62, .02, .36, .18, .36, 0xffd23f);
    ben.add(bb.mesh(BI.mat())); BP = P0(-.2, 1.55); ben.position.set(BP.x, 0, BP.z); ben.rotation.y = face; scene.add(ben); W.addCircle(BP.x, BP.z, .55, false, 2); K.benno = ben;
    (W.noGrass = W.noGrass || []).push({ x: at.x, z: at.z, r: 3.4 });
  }
  K.x = at && at.x; K.z = at && at.z;
  /* ---------- Gestellte Deko ---------- */
  const placed = [];
  function addPlaced(o) { const m = model(o.id); m.position.set(o.x, W.groundY(o.x, o.z), o.z); m.rotation.y = o.r || 0; scene.add(m); placed.push({ o, m }); }
  for (const o of S().placed) if (rec(o.id)) addPlaced(o);
  const nearPlaced = () => { if (!onFoot()) return null; let best = null, bd = 1.7; for (const q of placed) { const d = Math.hypot(q.o.x - P.x, q.o.z - P.z) - (q.o.id === 'brunnen' ? 1 : q.o.id === 'bank' || q.o.id === 'mauer' ? .5 : 0); if (d < bd) { bd = d; best = q; } } return best; };
  function canPlace(x, z) { if (!W.free(x, z, .7) || W.onRoad(x, z)) return false; if (placed.some(q => Math.hypot(q.o.x - x, q.o.z - z) < 1.4)) return false; if (BP && Math.hypot(at.x - x, at.z - z) < 3.5) return false; return true; }
  K.place = function (id) {
    const s = S(); if (!(s.inv[id] > 0)) return false; const r = rec(id); if (!onFoot()) { say('🚶 Zum Hinstellen erst aussteigen.', 2200); return false; }
    if (s.placed.length >= MAXP) { say('🎒 Schon ' + MAXP + ' Deko-Sachen draußen – pack erst etwas ein.', 3000); return false; }
    let spotXZ = null; for (const d of [1.9, 2.6, 3.3]) for (const da of [0, .5, -.5, 1, -1]) { if (spotXZ) break; const x = P.x + Math.sin(P.h + da) * d, z = P.z + Math.cos(P.h + da) * d; if (canPlace(x, z)) spotXZ = { x, z }; }
    if (!spotXZ) { say('🙈 Hier ist kein Platz – such dir eine freie Wiese.', 2600); return false; }
    const o = { id, x: +spotXZ.x.toFixed(2), z: +spotXZ.z.toFixed(2), r: +((P.h + Math.PI) % TAU).toFixed(2) }; s.inv[id]--; s.placed.push(o); addPlaced(o); persist();
    A.pop && A.pop(); fx.burst(o.x, .6, o.z, 18, [BI.C.gold, BI.C.pink, BI.C.white], 3.5, .7, 24, 5); say(r[1] + ' ' + r[2] + ' steht! Mit dem Aktionsknopf packst du es wieder ein.', 2800);
    if (s.placed.length >= 3 && G.earn) G.earn('dekorateur'); return true;
  };
  function packUp(q) { const s = S(), i = s.placed.indexOf(q.o); if (i >= 0) s.placed.splice(i, 1); scene.remove(q.m); placed.splice(placed.indexOf(q), 1); s.inv[q.o.id] = (s.inv[q.o.id] || 0) + 1; persist(); A.pop && A.pop(); const r = rec(q.o.id); say('🎒 ' + r[1] + ' ' + r[2] + ' ist wieder in der Deko-Tasche.', 2200); }
  /* ---------- Basteln ---------- */
  const atBench = () => BP && !P.veh && Math.hypot(P.x - BP.x, P.z - BP.z) < 3.4;
  K.craft = function (id) {
    const s = S(), r = rec(id); if (!r) return false;
    if (!atBench()) { say('🛠️ Basteln geht an Bennos Bastelbank neben dem Inselmuseum.', 2800); return false; }
    const miss = Object.keys(r[3]).filter(k => s.res[k] < r[3][k]);
    if (miss.length) { say('🦫 Benno: „Für ' + r[2] + ' fehlen dir noch ' + miss.map(k => (r[3][k] - s.res[k]) + ' ' + RES[k][0]).join(' und ') + '. Schau unter den Bäumen!“', 3400); return false; }
    for (const k of Object.keys(r[3])) s.res[k] -= r[3][k]; s.inv[id] = (s.inv[id] || 0) + 1; const first = !s.made[id]; s.made[id] = 1; persist();
    A.fanfare && A.fanfare(); if (BP) fx.burst(BP.x, 1.6, BP.z, 30, [BI.C.gold, BI.C.pink, BI.C.blue], 6, 1, 24, 5);
    if (first) G.addStars(2); say('🦫 Benno: „Toll gebastelt! ' + r[1] + ' ' + r[2] + ' ist in deiner Deko-Tasche.“' + (first ? ' +2 ⭐' : ''), 3200);
    if (G.earn && Object.keys(s.made).length >= 5) G.earn('bastler'); if (K.open) render(); return true;
  };
  /* ---------- Fenster ---------- */
  const sec = document.createElement('section'); sec.id = 'bastelPanel'; sec.className = 'screen'; sec.hidden = true; sec.innerHTML = '<div class="card shop" id="bastelBox"></div>'; document.body.appendChild(sec);
  const el = (t, h, css) => { const e = document.createElement(t); if (h != null) e.innerHTML = h; if (css) e.style.cssText = css; return e; };
  function render() {
    const s = S(), box = document.getElementById('bastelBox'), bench = atBench(); box.innerHTML = '';
    box.appendChild(el('div', '🛠️ Basteln & Deko', 'font-size:28px;font-weight:900;margin-bottom:4px'));
    box.appendChild(el('div', '🪵 <b>' + s.res.holz + '</b> &nbsp; 🪨 <b>' + s.res.stein + '</b>', 'font-size:26px;margin:2px 0 6px'));
    box.appendChild(el('div', bench ? '🦫 Benno: „Was wollen wir heute basteln?“' : '🛠️ Basteln geht an Bennos Bastelbank (🧭 Wohin? → Bastelbank). Äste und Steine liegen unter den Bäumen.', 'font-size:15px;font-weight:700;background:#fff6d6;border-radius:14px;padding:6px 10px;margin:0 4px 8px'));
    const grid = el('div', null, 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 4px');
    for (const r of RC) {
      const can = Object.keys(r[3]).every(k => s.res[k] >= r[3][k]), c = el('button', '<div style="font-size:34px;line-height:1.1">' + r[1] + '</div><div style="font-size:13px;font-weight:800">' + r[2] + '</div><div style="font-size:13px">' + costTxt(r[3]) + '</div>' + (s.made[r[0]] ? '' : '<div style="font-size:11px;color:#b07a00;font-weight:800">neu · +2 ⭐</div>'));
      c.type = 'button'; c.dataset.craft = r[0]; c.style.cssText = 'border-radius:16px;padding:6px 2px;cursor:pointer;font-family:inherit;border:4px solid ' + (bench && can ? '#4cd07d' : '#d5deea') + ';background:' + (bench && can ? '#effbf2' : '#f3f6fb') + ';opacity:' + (bench ? 1 : .75);
      c.onclick = () => K.craft(r[0]); grid.appendChild(c);
    }
    box.appendChild(grid);
    box.appendChild(el('div', '🎒 Deko-Tasche', 'font-size:20px;font-weight:900;margin:12px 0 4px'));
    const ids = RC.filter(r => s.inv[r[0]] > 0);
    if (!ids.length) box.appendChild(el('div', 'Noch leer – bastle etwas, dann kannst du es überall draußen hinstellen.', 'font-size:15px;opacity:.8;margin:0 6px'));
    else { const bag = el('div', null, 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 4px'); for (const r of ids) { const c = el('button', r[1] + ' ' + r[2] + ' ×' + s.inv[r[0]] + '<br><small>📍 Hinstellen</small>'); c.type = 'button'; c.dataset.place = r[0]; c.style.cssText = 'font-size:16px;font-weight:800;padding:8px 12px;border-radius:16px;border:3px solid #ffb300;background:#fff3c4;cursor:pointer;font-family:inherit'; c.onclick = () => { K.close(); K.place(r[0]); }; bag.appendChild(c); } box.appendChild(bag); }
    box.appendChild(el('div', 'Draußen stehen: ' + s.placed.length + ' von ' + MAXP, 'font-size:13px;opacity:.7;margin-top:6px'));
    const done = el('button', '✔ Fertig'); done.type = 'button'; done.className = 'big'; done.style.cssText = 'margin-top:10px;font-size:20px;padding:10px 28px'; done.onclick = () => K.close(); box.appendChild(done);
  }
  K.show = function () { if (K.open) return; K.open = true; G.setStick && G.setStick(0, 0); render(); sec.hidden = false; };
  K.close = function () { if (!K.open) return; K.open = false; sec.hidden = true; G.updateButtons && G.updateButtons(true); };
  addEventListener('keydown', e => { if (K.open && e.code === 'Escape') { K.close(); e.preventDefault(); } });
  /* ---------- Aktionsknopf ---------- */
  K.near = function () {
    if (K.open) return null;
    const q = nearNode(); if (q) return { k: 'pick', q, label: q.k === 'holz' ? ['🪵', 'Ast aufheben'] : ['🪨', 'Stein aufheben'] };
    if (atBench() && BP && Math.hypot(P.x - BP.x, P.z - BP.z) < 3) return { k: 'bench', label: ['🛠️', 'Basteln mit Benno'] };
    const d = nearPlaced(); if (d) { const r = rec(d.o.id); return { k: 'pack', d, label: ['🎒', r[2] + ' einpacken'] }; }
    return null;
  };
  K.act = n => { if (!n) return; if (n.k === 'pick') pick(n.q); else if (n.k === 'bench') K.show(); else if (n.k === 'pack') packUp(n.d); };
  K.update = function (dt, t) {
    const hid = hidden();
    for (const q of nodes) {
      if (hid) { q.m.visible = false; continue; }
      if (q.on) { q.m.visible = true; if (Math.hypot(q.x - P.x, q.z - P.z) > 75) { q.on = false; q.t = 0; } else { q.m.position.y = W.groundY(q.x, q.z) + Math.abs(Math.sin(t * 2.2 + q.x)) * .05; continue; } }
      q.m.visible = false; if ((q.t -= dt) <= 0) { q.t = 3; if (!P.veh) spawn(q); }
    }
    for (const q of placed) { const f = q.m.userData.anim; if (f && Math.abs(q.o.x - P.x) < 60 && Math.abs(q.o.z - P.z) < 60) f(t); }
    if (K.benno && Math.abs(BP.x - P.x) < 70 && Math.abs(BP.z - P.z) < 70) { K.benno.rotation.y = face + Math.sin(t * .8) * .3; K.benno.position.y = Math.abs(Math.sin(t * 2.6)) * .04; }
  };
  K.at = () => at ? P0(0, 3.4) : null;
  K.counts = () => { const s = S(); return { holz: s.res.holz, stein: s.res.stein, inv: RC.reduce((a, r) => a + (s.inv[r[0]] || 0), 0), made: Object.keys(s.made).length, placed: s.placed.length }; };
  K.bagN = () => { const s = S(); return RC.reduce((a, r) => a + (s.inv[r[0]] || 0), 0); };
  K.log = function () { const s = S(); return { title: '🛠️ Bastelbank (Biber Benno)', count: Object.keys(s.made).length + ' von ' + RC.length + ' Sachen gebastelt', rows: RC.map(r => ({ ok: !!s.made[r[0]], icon: r[1], text: r[2] + ' (' + costTxt(r[3]) + ')', dest: 'bastel' })) }; };
  K.dbg = { nodes, placed, get BP() { return BP; }, spawn, put };
  return K;
};
