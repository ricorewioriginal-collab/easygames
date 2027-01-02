/* RicoReWi World – Hauptmenü und Pausenmenü: hinter dem Titel läuft die echte Spielwelt als Kamerafahrt (Abendlicht), das Pausenmenü zeigt Reiter,
 *  Kartenausschnitt und Spielstand. Alle Knöpfe behalten ihre bisherigen Funktionen. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, $ = id => document.getElementById(id), H = document.documentElement; let C, G, S, live = false, uhr = null, i = 0, t = 0, kart = null, stand = null;
  // Kamerafahrten: [Dauer, von, nach, Blick von, Blick nach]
  const FAHRT = [
    [13, [262, 22, -296], [236, 30, -250], [40, 40, -372], [46, 44, -360]],
    [12, [72, 2.6, -284], [72, 4.2, -326], [70, 9, -400], [66, 16, -420]],
    [13, [300, 30, -440], [352, 24, -410], [190, 20, -330], [200, 18, -330]],
    [13, [-96, 118, -610], [-40, 112, -592], [20, 40, -372], [30, 46, -372]],
    [12, [166, 7, 118], [160, 9, 62], [120, 7, 40], [112, 9, 0]]];
  const licht = () => { if (G.area && G.area.light) RW.Engine.applyDay(G.area, RW.Engine.dayFactor(new Date())); };
  function an() {
    if (live || G.started || !G.area || G.area.id !== 'city') return; live = true; kart = document.querySelector('#pTitle .kart'); uhr = RW.Vice.hour; RW.Vice.hour = () => 18.9; RW.LiveCity.neuWetter(); licht(); i = Math.random() * 2 | 0; t = 0; H.classList.add('titel-live');
  }
  function aus() { live = false; RW.Vice.hour = uhr; G.shot = null; H.classList.remove('titel-live'); RW.LiveCity.neuWetter(); licht(); }
  function tick(dt) {
    if (!live) return; if (G.started) return aus(); if (RW.Figur.on) return; const f = FAHRT[i], m = (a, b, u) => a.map((v, k) => v + (b[k] - v) * u), ruhig = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; t += Math.min(dt, .1); const u = ruhig ? .5 : Math.min(1, t / f[0]);
    G.shot = { hold: true, p: m(f[1], f[2], u), l: m(f[3], f[4], u), fov: innerWidth < innerHeight ? 66 : 50 }; kart.classList.toggle('blende', !ruhig && t > f[0] - .55); if (t >= f[0]) { t = 0; if (!ruhig) i = (i + 1) % FAHRT.length; }
  }
  // ---------------------------------------------------------------- Pausenmenü
  const zahl = o => Object.keys(o || {}).length;
  function zeigeStand() {
    const n = RW.Rennen.st(), clubs = (S.visited || []).length, alle = C.D.STATIONS ? C.D.STATIONS.length : 0, L = [['Sender-Clubs', clubs, alle], ['Rennen gewonnen', Object.values(n.rennen).filter(r => r.p === 1).length, RW.Rennen.LISTE.length], ['Master-Tapes', zahl(n.tapes), RW.Rennen.TAPES.length], ['Aussichtspunkte', zahl(n.aus), RW.Nord.AUS.length]];
    stand.innerHTML = '<h3>Dein Stand</h3>' + L.map(([a, b, c]) => '<div><span>' + a + '</span><b>' + b + (c ? ' <small>von ' + c + '</small>' : '') + '</b><s style="--v:' + (c ? Math.min(100, b / c * 100) : 0) + '%"></s></div>').join('');
    const c = $('mKarte'), g = c.getContext('2d'), [mx, mz] = RW.Action.MAP, p = G.area.id === 'city' ? G.player.pos : { x: 0, z: 0 }, w = c.width, h = c.height; g.fillStyle = '#0f4a63'; g.fillRect(0, 0, w, h); g.drawImage(RW.Action.mapBase(), (p.x - mx) * 2 - w / 2, (p.z - mz) * 2 - h / 2, w, h, 0, 0, w, h); g.fillStyle = '#ff3d8b'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, 10, 0, 7); g.fill(); g.stroke();
  }
  function pause() {
    const b = document.querySelector('#pMenu .box'); stand = document.createElement('aside'); stand.className = 'mstand'; b.appendChild(stand); const c = document.createElement('canvas'); c.id = 'mKarte'; c.width = 640; c.height = 420; $('mMap').prepend(c); $('mMap').querySelector('span').textContent = 'Weltkarte & Navi';
    new MutationObserver(() => { if (!$('pMenu').hidden) zeigeStand(); }).observe($('pMenu'), { attributes: true, attributeFilter: ['hidden'] });
  }
  RW.Haupt = { init(ctx) { C = ctx; G = C.G; S = C.S; pause(); }, an, tick, springe(n, s) { i = n; t = s; }, get live() { return live; } };
})(typeof window !== 'undefined' ? window : globalThis);
