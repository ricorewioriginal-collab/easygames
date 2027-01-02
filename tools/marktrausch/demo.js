/* Voll eingerichteter Vorzeige-Laden für Screenshots und Spielkarte (nur Werkzeug, nicht im Spiel).
   Im Browser nach dem Laden ausführen: demo(anzahlKunden); pose(x, y, drehung, neigung) */
window.pose = (x, y, yaw, pitch) => { const S = __amh.S; S.player.x = x; S.player.y = y; View3D.st.yaw = yaw; View3D.st.pitch = pitch; };
window.demo = n => {
  const b = document.getElementById('boot'); if (b) b.style.display = 'none'; document.body.classList.remove('mm'); const S = __amh.S; S.level = 20; S.money = 9e8; Object.keys(Data.CATS).forEach(c => { S.lic[c] = true; }); Sim.expand(S); Sim.expand(S); S.objs = S.objs.filter(o => o.k === 'ramp' || o.k === 'pc'); S.inv = []; S.player.x = 2.5; S.player.y = S.H - 2.5;
  const P = Data.PRODUCTS, put = (k, x, y, p, rot) => { const o = Sim.place(S, k, x, y, rot); if (!o) { console.log('kein Platz', k, x, y); return; } if (p) { o.p = p; o.qty = Math.round(Sim.cap(S, o) * .97); o.tag = true; o.tagp = Sim.effPrice(S, o); } return o; };
  put('obst', 5, 1, 'apfel'); put('obst', 7, 1, 'banane'); put('obst', 9, 1, 'tomate'); put('obst', 11, 1, 'ananas'); put('kuehl3', 14, 1, 'milch'); put('kuehl3', 17, 1, 'joghurt'); put('kuehl', 20, 1, 'kaese'); put('wand', 22, 1, 'wein');
  put('regal3', 6, 4, 'chips'); put('regal3', 9, 4, 'schoko'); put('regal3', 14, 4, 'wasser'); put('regal3', 17, 4, 'limo'); put('regal3', 6, 7, 'nudeln'); put('regal3', 9, 7, 'sauce'); put('regal3', 14, 7, 'kaffee'); put('regal3', 17, 7, 'honig');
  put('backtheke', 21, 5, 'croissant'); put('ofen', 23, 5, 'brot'); put('frost3', 21, 8, 'pizza'); put('palette', 3, 9, 'bier'); put('presse', 20, 11, 'comic'); put('quengel', 9, 11, 'gummi'); put('quengel', 15, 11, 'kekse'); put('deko', 1, 12); put('deko', 24, 13); put('deko', 20, 13);
  put('kasse', 11, 11); put('kasse', 13, 11); put('kasse', 17, 11); put('radio', 24, 11); S.cardManual = false; ['kasse', 'kasse', 'kasse', 'regal', 'putz'].forEach(k => Sim.hire(S, k)); S.up.tuer = true; S.hints = false; S.rep = 90; Sim.rebuild(S); if (S.phase === 'prep') Sim.openShop(S);
  for (let i = 0; i < 1500 && S.customers.length < (n || 9); i++) { if (i % 20 === 0) Sim.spawn(S); Sim.step(S, .1); } S.messes = []; for (let i = 0; i < 260; i++) { if (i % 60 === 0) Sim.spawn(S); Sim.step(S, .1); }
  S.objs.forEach(o => { if (o.p) o.qty = Math.round(Sim.cap(S, o) * .97); }); S.messes = []; return S.customers.map(c => c.st + ' ' + c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' | ');
};
