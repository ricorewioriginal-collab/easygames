'use strict';
/* Bunte Insel – Inselmuseum 🏛️ (Hauptinsel): ein offener, runder Pavillon. Igel-Forscherin Ida nimmt Spenden aus dem Sammelbuch an
   (Fische, Käfer, Funde aus js/sammeln.js) und stellt sie aus: Fische schwimmen im Aquarium, Käfer flattern im Glas-Garten, Funde liegen in der Vitrine.
   Jede neue Spende +1 ⭐ (selten +3 ⭐), volle Abteilung +10 ⭐; Ida erzählt zu jedem Stück etwas und gibt Tipps, was noch fehlt.
   Eigene Figur und eigener Name. Spielstand: save.museum = { fish: {id:1}, bug: {}, dig: {} } (nur ergänzt). Test: tests/museum.mjs */
BI.createMuseum = function (G) {
  const { scene, W, P, A, fx, say, save, persist } = G, K = {}, TAU = Math.PI * 2, D = BI.SAMMEL, GR = ['fish', 'bug', 'dig'];
  const S = () => { const s = save.museum || (save.museum = {}); for (const k of GR) s[k] = s[k] || {}; return s; };
  const have = () => { const s = save.sammel || {}; return { fish: s.fish || {}, bug: s.bug || {}, dig: s.dig || {} }; };
  /* Platz: frei, nicht auf Wegen, auf der Hauptinsel (feste Winkel-Liste, sonst Suche) */
  const ok = (x, z) => W.free(x, z, 9.5) && !W.onRoad(x, z) && W.groundY(x, z) < .15 && [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]].every(([a, b]) => W.free(x + a, z + b, 2.5) && !W.onRoad(x + a, z + b));
  let at = null;
  for (const r of [58, 72, 86, 100, 114]) { for (let a = .35; a < TAU && !at; a += .09) { const x = Math.sin(a) * r, z = Math.cos(a) * r; if (ok(x, z)) at = { x, z, a }; } if (at) break; }
  if (!at) { K.update = () => { }; K.near = () => null; K.log = () => null; return K; }
  K.x = at.x; K.z = at.z; const face = Math.atan2(-at.x, -at.z); /* Eingang zur Inselmitte */
  const R = 7.5, b = new BI.Batch(), STONE = 0xf1e6cf, COL = 0xffffff, ROOF = 0x7cc7c0, TRIM = 0xffd27a;
  b.cyl(at.x, 0, at.z, R + .8, R + 1.1, .35, 0xd9cbb0, 40); b.cyl(at.x, .35, at.z, R + .2, R + .5, .12, STONE, 40);
  for (let k = 0; k < 10; k++) { const g = face + Math.PI / 10 + k * TAU / 10; if (Math.abs(BI.angDiff(g, face)) < .4) continue; const x = at.x + Math.sin(g) * R, z = at.z + Math.cos(g) * R; b.cyl(x, .45, z, .32, .38, 4.6, COL, 12); b.cyl(x, .45, z, .5, .5, .3, STONE, 12); b.cyl(x, 4.85, z, .5, .42, .3, STONE, 12); W.addCircle(x, z, .45, false, 5); }
  b.cyl(at.x, 5.1, at.z, R + .6, R + .6, .55, TRIM, 40); b.sph(at.x, 9.25, at.z, .55, TRIM, 1);
  const P0 = (u, w) => ({ x: at.x + Math.sin(face) * w + Math.cos(face) * u, z: at.z + Math.cos(face) * w - Math.sin(face) * u });
  /* Ausstellungsstücke: Aquarium (links), Glas-Garten (hinten), Vitrine (rechts) */
  const AQ = P0(-4, -1), BG = P0(0, -4.2), VT = P0(4, -1);
  b.box(AQ.x, .45, AQ.z, 3.2, .6, 1.6, 0x8a5a33, face); b.box(VT.x, .45, VT.z, 3.2, .9, 1.4, 0x8a5a33, face); b.cyl(BG.x, .45, BG.z, 1.5, 1.6, .5, 0x8a5a33, 20); b.cyl(BG.x, .95, BG.z, 1.3, 1.3, .15, 0x6fbf55, 20);
  for (const q of [AQ, VT]) W.addCircle(q.x, q.z, 1.5, false, 2); W.addCircle(BG.x, BG.z, 1.6, false, 2);
  scene.add(b.mesh(BI.mat()));
  { const g = new THREE.SphereGeometry(R + .5, 36, 10, 0, TAU, 0, Math.PI / 2); g.scale(1, .5, 1); const roof = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: ROOF })); roof.position.set(at.x, 5.35, at.z); scene.add(roof); } /* Kuppel: nur die obere Hälfte */
  (W.noGrass = W.noGrass || []).push({ x: at.x, z: at.z, r: R + 1.4 }); /* kein Gras auf dem Museumsboden */
  const glassM = new THREE.MeshLambertMaterial({ color: 0x9fdcff, transparent: true, opacity: .32, depthWrite: false });
  const aqW = new THREE.Mesh(new THREE.BoxGeometry(3, 1.6, 1.4), new THREE.MeshLambertMaterial({ color: 0x3fa8e8, transparent: true, opacity: .5, depthWrite: false })); aqW.position.set(AQ.x, 1.55, AQ.z); aqW.rotation.y = face; scene.add(aqW);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 12, 0, TAU, 0, Math.PI / 2), glassM); dome.position.set(BG.x, 1.02, BG.z); scene.add(dome);
  const vit = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 1.2), glassM); vit.position.set(VT.x, 1.4, VT.z); vit.rotation.y = face; scene.add(vit);
  if (G.textSprite) { const s = G.textSprite('🏛️ Inselmuseum', 6.4, 1.25, 60), c = P0(0, R + .8); s.position.set(c.x, 6.6, c.z); scene.add(s); }
  /* Ida, die Igel-Forscherin (eigene Figur aus Kugeln und Stacheln) */
  const ida = new THREE.Group(), ib = new BI.Batch(1);
  ib.sph(0, .75, 0, .62, 0xc99a6a, 1, 1, 1.05, 1); ib.sph(0, .8, .42, .38, 0xf3d9b8, 1); ib.sph(0, .72, .82, .1, 0x3a2a20, 1); ib.sph(-.17, .98, .66, .07, 0x22252e, 0); ib.sph(.17, .98, .66, .07, 0x22252e, 0); ib.sph(-.26, .85, .6, .08, 0xff9ab0, 0); ib.sph(.26, .85, .6, .08, 0xff9ab0, 0);
  for (let k = 0; k < 22; k++) { const a = k * 2.4, e = .1 + (k % 5) * .28; ib.sph(Math.sin(a) * .5 * Math.cos(e), .85 + Math.sin(e) * .5, -.12 + Math.cos(a) * .45 * Math.cos(e) - .1, .16, 0x7a5236, 0, 1, 1, 1.6); }
  ib.box(0, 1.33, .05, .5, .1, .5, 0x3f6fbf); ib.box(0, 1.45, .05, .34, .2, .34, 0x3f6fbf); ib.sph(-.22, .08, .15, .14, 0x7a5236, 0); ib.sph(.22, .08, .15, .14, 0x7a5236, 0);
  ida.add(ib.mesh(BI.mat())); const IP = P0(0, 1.2); ida.position.set(IP.x, .45, IP.z); ida.rotation.y = face; scene.add(ida); W.addCircle(IP.x, IP.z, .7, false, 2);
  K.ida = ida;
  /* Emoji-Bilder für die Stücke (eine Textur je Emoji, geteilt) */
  const texC = {}; const tex = e => texC[e] || (texC[e] = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = '78px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 48, 54); const t = new THREE.CanvasTexture(c); return t; })());
  const shown = { fish: [], bug: [], dig: [] };
  function show() {
    const s = S();
    for (const k of GR) {
      const ids = Object.keys(s[k]); for (const id of ids) {
        if (shown[k].some(q => q.id === id)) continue; const e = (D[k].find(q => q[0] === id) || [0, '❔'])[1], sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(e), depthWrite: false })), n = shown[k].length;
        sp.scale.setScalar(k === 'dig' ? .42 : .5); scene.add(sp); shown[k].push({ id, sp, ph: n * 1.7, n });
      }
    }
  }
  K.update = function (dt, t) {
    if (Math.hypot(P.x - at.x, P.z - at.z) > 90) return;
    for (const q of shown.fish) { const u = Math.sin(t * .6 + q.ph) * 1.2, h = 1.05 + (q.n % 4) * .3 + Math.sin(t * 1.3 + q.ph) * .08, c = P0(-4 + u, -1 + Math.cos(t * .5 + q.ph) * .35); q.sp.position.set(c.x, h, c.z); }
    for (const q of shown.bug) { const a = t * .9 + q.ph, r = .55 + (q.n % 3) * .22; q.sp.position.set(BG.x + Math.sin(a) * r, 1.35 + (q.n % 4) * .18 + Math.sin(t * 2 + q.ph) * .1, BG.z + Math.cos(a) * r); }
    for (const q of shown.dig) { const c = P0(4 - 1.25 + (q.n % 6) * .5, -1 + (q.n < 6 ? .25 : -.25) + Math.floor(q.n / 12) * .1); q.sp.position.set(c.x, 1.18 + Math.floor((q.n % 12) / 6) * 0 + Math.sin(t * 1.5 + q.ph) * .03, c.z); }
    ida.rotation.y = face + Math.sin(t * .7) * .25; ida.position.y = .45 + Math.abs(Math.sin(t * 2.2)) * .03;
  };
  const near = () => !P.veh && Math.hypot(P.x - IP.x, P.z - IP.z) < 3.2;
  K.near = () => near() ? { k: 'museum', label: ['🏛️', 'Mit Ida reden'] } : null;
  const FACT = { 0: 'Ein schönes Stück – das bekommt einen Ehrenplatz!', 1: 'Oh, das sieht man nicht alle Tage!', 2: 'Wow, so etwas Seltenes! Darüber schreibe ich in mein Forscherbuch.', 3: 'Unglaublich! Das ist der Star des Museums!' };
  const TIP = { night: 'nachts', fly: 'fliegt herum', sea: 'im Meer', lake: 'im See', rainbow: 'am Regenbogen-Tag' };
  function missing() { const s = S(), out = []; for (const k of GR) for (const q of D[k]) if (!s[k][q[0]]) out.push([k, q]); return out; }
  K.act = function () {
    const s = S(), H = have(); let n = 0, stars = 0, best = null;
    for (const k of GR) for (const id of Object.keys(H[k])) { if (s[k][id]) continue; const q = D[k].find(x => x[0] === id); if (!q) continue; s[k][id] = 1; n++; stars += q[3] >= 2 ? 3 : 1; if (!best || q[3] > best[3]) best = q; }
    let full = 0; for (const k of GR) { const all = D[k].every(q => s[k][q[0]]); s.full = s.full || {}; if (all && !s.full[k]) { s.full[k] = 1; full++; stars += 10; } }
    if (n) {
      persist(); show(); G.addStars(stars); A.fanfare && A.fanfare(); fx.burst(IP.x, 2, IP.z, 40, [BI.C.gold, BI.C.pink, BI.C.blue], 7, 1.2, 26, 5);
      const line = 'Danke! ' + (n === 1 ? best[1] + ' ' + best[2] + ' kommt ins Museum. ' : n + ' neue Stücke für das Museum, zum Beispiel ' + best[1] + ' ' + best[2] + '. ') + FACT[best[3]] + (full ? ' Eine ganze Abteilung ist voll – du bist ein echter Forscher!' : '');
      if (G.talk) G.talk('Igel-Forscherin Ida', '🦔', [line + ' +' + stars + ' ⭐']); else say('🦔 ' + line + ' +' + stars + ' ⭐', 6000);
      if (G.earn && K.count() >= 10) G.earn('museum');
    } else {
      const m = missing(); let line;
      if (!m.length) line = 'Das Museum ist komplett! Alle Fische, Käfer und Funde der Inseln sind hier. Du bist die beste Forscherin, der beste Forscher, den ich kenne!';
      else { const [k, q] = m[(Math.floor(Date.now() / 60000)) % m.length], tip = (q[4] || '').split(' ').map(w => TIP[w] || (w.startsWith('region:') ? 'auf einer anderen Insel' : '')).filter(Boolean).join(', ');
        line = 'Hallo! Bring mir, was du fängst, findest und ausbuddelst – ich stelle alles aus. Mir fehlen noch ' + m.length + ' Stücke. Tipp: Kennst du schon ' + q[1] + ' ' + q[2] + '?' + (tip ? ' Das gibt es ' + tip + '.' : '') + (k === 'fish' ? ' 🎣 Angeln am Wasser.' : k === 'bug' ? ' 🥅 Im Gras mit dem Kescher.' : ' ⛏️ An glitzernden Stellen am Strand.'); }
      if (G.talk) G.talk('Igel-Forscherin Ida', '🦔', [line]); else say('🦔 ' + line, 7000);
    }
  };
  K.count = () => { const s = S(); return GR.reduce((a, k) => a + Object.keys(s[k]).length, 0); };
  K.total = () => GR.reduce((a, k) => a + D[k].length, 0);
  K.at = () => P0(0, R + 3);
  K.log = function () { const s = S(); return { title: '🏛️ Inselmuseum (Igel-Forscherin Ida)', count: K.count() + ' von ' + K.total() + ' Stücken', rows: D.groups.map(g => ({ ok: D[g[0]].every(q => s[g[0]][q[0]]), icon: g[1], text: g[2] + ': ' + Object.keys(s[g[0]]).length + ' von ' + D[g[0]].length + ' ausgestellt', dest: 'museum' })) }; };
  S(); show(); K.dbg = { at, IP, shown };
  return K;
};
