'use strict';
/* Bunte Insel – Einrichtung der begehbaren Häuser 🏠: Wohnhäuser, Läden, Krankenhaus, Polizei, Feuerwehr, Schule, Bahnhof, Rathaus … werden mit dem Möbel-Baukasten
   (js/moebel.js) voll eingerichtet. BI.buildEnterable (js/town.js) ruft BI.EINRICHTEN.plan auf: put(Möbel, u, v, k, o) prüft den Platz, legt die Kollision an und
   merkt sich das Teil in it.furni. Gezeichnet wird erst, wenn man in die Nähe kommt (BI.createEinrichter) – so bleibt die Stadt schnell.
   u = seitlich ab Hausmitte, v = Abstand von der Rückwand, k = Blickrichtung: 0 zur Tür, 1 nach rechts, 2 zur Rückwand, 3 nach links */
BI.EINRICHTEN = (() => {
  const E = {}, KIND = { bed: 'bed', tv: 'tv', shelf: 'books', sit: 'sit', table: 'sit' };
  E.setzer = function (it, X, Z, s, block, LU, RU, V0, V1, gap) {
    const occ = [], fest = [[-gap - .1, V1 - 1.9, gap + .1, V1 + 1]]; /* Eingang bleibt frei */
    const put = (name, u, v, k, o) => {
      const M = BI.MOEBEL[name]; o = o || {}; k = k || 0; const w = o.tw || M.w, d = o.td || (o.tw && M.w === M.d ? o.tw : M.d);
      if (u === 'L') u = k === 1 ? LU : LU + w / 2 + .05; if (u === 'R') u = k === 3 ? RU : RU - w / 2 - .05; if (v === 'H') v = V0;
      const A = k === 0 ? [u - w / 2, v, u + w / 2, v + d] : k === 2 ? [u - w / 2, v - d, u + w / 2, v] : k === 1 ? [u, v - w / 2, u + d, v + w / 2] : [u - d, v - w / 2, u, v + w / 2];
      if (A[0] < LU - .02 || A[2] > RU + .02 || A[1] < V0 - .02 || A[3] > V1 + .02) return false;
      const flach = M.hang || M.boden || M.decke || !M.h; if (!flach && occ.concat(fest).some(q => A[0] < q[2] - .03 && A[2] > q[0] + .03 && A[1] < q[3] - .03 && A[3] > q[1] + .03)) return false;
      if (!flach) { occ.push(A); block((A[0] + A[2]) / 2, (A[1] + A[3]) / 2, A[2] - A[0] - .06, A[3] - A[1] - .06, M.h); }
      it.furni.push({ n: name, x: X(u), z: Z(v), k: s > 0 ? k : [2, 1, 0, 3][k], o });
      const a = M.act; if (a && o.still !== 1 && a[0] !== 'shop') { const t = d + .55 + (M.mitte ? .1 : 0), iu = u + [0, t, 0, -t][k], iv = v + [t, 0, -t, 0][k], kk = o.item || KIND[a[0]] || 'kit'; const e = { k: kk, x: X(Math.max(LU + .3, Math.min(RU - .3, iu))), z: Z(Math.max(V0 + .3, Math.min(V1 - .3, iv))) }; if (kk === 'kit') { e.a = a; e.m = name; } it.items.push(e); }
      return true;
    };
    put.frei = (a, b, c, d) => occ.push([a, b, c, d]); return put;
  };
  /* ---- Wohnhaus: vier Einrichtungs-Stile, je nach Hausgröße mehr oder weniger Möbel ---- */
  E.haus = function (p, q) {
    const { LU, RU, V0, V1, r } = q, n = q.stil % 4, C = [0xd8574a, 0x3f86d0, 0x4a9e58, 0xe0a030][n], T = [0xb8483c, 0x2f6ab0, 0x3a8a6a, 0xc88a3a][n];
    p(n === 1 ? 'doppelbett' : 'bett', 'L', 'H', 0, { c: C }); p('nachttisch', LU + (n === 1 ? 2.4 : 1.7), 'H', 0);
    p('tv', 0, 'H', 0); p('teppich', 0, V0 + 1.5, 0, { c: T }); p('couchtisch', 0, V0 + 1.75, 0); p('sofa', 0, V0 + 4.55, 2, { c: C, still: 1 });
    if (q.piano) p('klavier', 'R', 'H', 0, { item: 'piano' }); else { p('regal', 'R', 'H', 0); p('regal', RU - 2.3, 'H', 0, { still: 1 }); }
    p('kuehlschrank', 'R', V0 + 2.75, 3, { item: 'fridge' }); p('kueche', 'R', V0 + 4.85, 3);
    p(['kamin', 'schrank', 'regal', 'kamin'][n], 'L', V0 + 3.75, 1, { still: n === 2 ? 1 : 0 }); p('esstisch', LU + 1.35, V0 + 5.2, 0, { still: 1 }); p('pflanze', 'R', V1 - .8, 0, { item: 'plant' });
    p('stehlampe', 'L', V1 - .55, 0); p('fenster', LU + 2.6, 'H', 0, { kahl: n > 1 }); p('bild', 0, 'H', 0, { n, y: 1.9 }); p('bild', 'R', V1 - 1.9, 3, { n: n + 2 }); p(['uhr', 'spielkiste', 'globus', 'kaktus'][n] === 'uhr' ? 'wanduhr' : ['', 'spielkiste', 'globus', 'kaktus'][n], RU - .8, V0 + 7, 3);
    if (!q.it.items.some(i => i.k === 'plant')) p('pflanze', 'L', V0 + 2.9, 0, { item: 'plant' });
  };
  /* ---- Läden ---- */
  E.laden = function (p, q, id) {
    const { LU, RU, V0, V1, shop } = q, W = (u, k, v) => p('warenregal', u, v == null ? 'H' : v, k || 0, { still: 1 }), ct = shop.awn[0];
    p({ baeckerei: 'eistheke', cafe: 'eistheke' }[id] || 'theke', -1.1, V0 + 2.7, 0, { c: ct });
    const L = {
      supermarkt: () => { for (const u of [LU + 1, LU + 3, 1.4, 3.4]) W(u); W('L', 1, V0 + 5.2); W('R', 3, V0 + 3); W('R', 3, V0 + 5.2); p('kuehlschrank', 'L', V0 + 3.4, 1, { still: 1 }); p('box', 2.4, V0 + 5.4, 0); p('gewuerze', 2.4, V0 + 3.2, 0); },
      baeckerei: () => { p('ofen', 'L', 'H', 0); p('kueche', LU + 3.1, 'H', 0); W(1.8); W('R'); W('R', 3, V0 + 3.4); p('esstisch', 2.6, V0 + 4.2, 0, { still: 1 }); p('vorrat', 'L', V0 + 5, 1); p('box', 'R', V1 - 1.2, 3); },
      blumen: () => { for (const u of [LU + 1.2, LU + 3.6, 1.6]) p('blumenbeet', u, 'H', 0); p('baum', 'R', 'H', 0); p('blumenbeet', 'L', V0 + 5, 1); p('blumenbeet', 'R', V0 + 3.4, 3); p('blumenbeet', 'R', V0 + 5.8, 3); for (const u of [2, 2.9]) p('pflanze', u, V0 + 3.4, 0); p('kaktus', 1.4, V0 + 5.2, 0); p('springbrunnen', 2.2, V0 + 4.6, 0); },
      apotheke: () => { p('vorrat', 'L', 'H', 0); p('vorrat', LU + 2.8, 'H', 0); p('labortisch', 1.2, 'H', 0); p('vorrat', 'R', 'H', 0); p('vitrine', 'R', V0 + 3.2, 3); p('vitrine', 'L', V0 + 5, 1); W('R', 3, V0 + 5.4); p('sessel', 2.2, V0 + 6, 2); p('kristalle', 2.2, V0 + 3, 0); },
      cafe: () => { p('kueche', LU + 1.8, 'H', 0); W(1, 0); p('kuehlschrank', 'R', 'H', 0, { still: 1 }); p('esstisch', LU + 1.5, V0 + 4.6, 0); p('esstisch', RU - 1.6, V0 + 4.6, 0); p('sofa', 'R', V0 + 2.6, 3); p('klavier', RU - .2, V0 + 8, 2); p('pflanze', 'L', V1 - .8, 0); },
      buecherei: () => { for (const u of [LU + .8, LU + 2.4, LU + 4, 1.4, 3, 4]) p('regal', u, 'H', 0, { still: u !== LU + .8 && u !== 3 ? 1 : 0 }); for (const v of [3.2, 4.8, 6.4]) { p('regal', 'L', V0 + v, 1, { still: 1 }); p('regal', 'R', V0 + v, 3, { still: 1 }); } p('globus', 2.4, V0 + 3.4, 0); p('zauberbuch', 2.6, V0 + 5, 0); p('rundteppich', 2.4, V0 + 3, 0, { c: ct }); p('sessel', 1.6, V0 + 5.8, 0); },
      tiere: () => { p('aquarium', LU + 1, 'H', 0); p('aquarium', LU + 3, 'H', 0); W(1.2); p('heu', 'R', 'H', 0); p('kissen', 'R', V0 + 3.2, 3, { still: 1 }); p('schnecke', 'R', V0 + 5.2, 3); p('vorrat', 'L', V0 + 5, 1); p('box', 2, V0 + 4, 0); p('pflanze', 'L', V1 - .8, 0); },
      mode: () => { for (const u of [LU + .9, LU + 2.5, 1.8]) p('schrank', u, 'H', 0); p('spiegel', 'R', 'H', 0); p('kommode', 'L', V0 + 5, 1); p('spiegel', 'R', V0 + 3.2, 3); p('sofa', 'R', V0 + 5.6, 3); p('rundteppich', 2, V0 + 3.4, 0, { c: ct }); p('webstuhl', 2.2, V0 + 3.6, 0); p('kommode', 'L', V0 + 3.4, 1); }
    }[id]; if (L) L();
    p('stehlampe', 'R', V1 - .55, 0); p('bild', 'L', V1 - 2, 1, { n: 1 }); p('teppich', 0, V1 - 2.6, 0, { c: ct });
  };
  /* ---- Öffentliche Gebäude, erkannt am Titel ---- */
  const C = E.stadt = {
    Krankenhaus(p, { LU, RU, V0, V1 }) { for (let i = 0; i < 4; i++) { const u = -9.5 + i * 3.3; p('bett', u, 'H', 0, { c: 0x5ab0e8 }); p('nachttisch', u + 1.15, 'H', 0); } p('theke', 4.4, 6, 0, { c: 0x4da3ff }); p('labortisch', 5.6, 'H', 0); p('vorrat', 'R', 'H', 0); p('konsole', 'R', 5, 3); p('vitrine', 'R', 8, 3); p('aquarium', 'R', 11, 3); for (const u of [-9, -4, 6]) p('sofa', u, V1 - 1.2, 2, { c: 0x4da3ff }); p('regal', 'L', 8, 1); p('spielkiste', -8, 9.6, 0); p('schaukelpferd', -5.8, 9.4, 0); p('waschbecken', 8, 'H', 0); p('pflanze', 'R', V1 - .9, 0, { item: 'plant' }); p('pflanze', 'L', V1 - .9, 0, { still: 1 }); p('rundteppich', -6.5, 8.4, 0, { c: 0x7dc4e8, tw: 4 }); p('teppich', 0, V1 - 3.4, 0, { c: 0x4da3ff }); p('tafel', 2, 'H', 0); },
    Polizei(p, { LU, RU, V1 }) { p('hochbett', 'L', 'H', 0); p('hochbett', 'R', 'H', 0); p('schreibtisch', -2.6, 'H', 0); p('schreibtisch', 2.6, 'H', 0); p('karteportal', 0, 'H', 0, { still: 1 }); p('theke', 0, 5.2, 0, { c: 0x2f5fd0 }); p('konsole', 'L', 6, 1); p('kartentisch', 5.6, 5.6, 0); p('schrank', 'L', 9.4, 1); p('schrank', 'R', 9.4, 3); p('regal', 'R', 6.4, 3); p('pokal', 'L', 11.4, 1); p('sofa', -5, V1 - .6, 2, { c: 0x2f5fd0 }); p('pflanze', -3, V1 - 1, 0, { item: 'plant' }); p('tafel', -5.2, 'H', 0); p('teppich', 0, V1 - 3.6, 0, { c: 0x2f5fd0 }); },
    Feuerwehr(p, { LU, RU, V1 }) { for (const u of [-9.4, -7.8, -6.2]) p('schrank', u, 'H', 0); p('hochbett', 'R', 'H', 0); p('hochbett', 8.2, 'H', 0); p('kueche', -2.6, 'H', 0); p('langtafel', -3, 4, 0, { still: 1 }); p('werkbank', 'L', 5.6, 1); p('kletterwand', 'R', 6, 3); p('sofa', 'R', 9, 3, { c: 0xe0453c }); p('konsole', 'L', 9, 1); p('tv', 6.4, 'H', 0); p('teppich', 0, V1 - 3.4, 0, { c: 0xd8453a }); p('truhe', 'R', 11.4, 3); p('kuehlschrank', .2, 'H', 0, { item: 'fridge' }); },
    Rathaus(p, { LU, RU, V0, V1 }) { p('banner', LU + 1, 'H', 0, { y: 1.8 }); p('banner', RU - 1, 'H', 0, { y: 1.8, c: 0x3a6ad8 }); p('theke', 0, 3, 0, { c: 0x8a4a3a }); p('schreibtisch', LU + 1.2, 'H', 0); p('schreibtisch', RU - 1.2, 'H', 0); p('regal', 'L', 5.4, 1); p('regal', 'R', 5.4, 3, { still: 1 }); p('wanduhr', 'R', 3.2, 3); p('vitrine', 'L', 7.4, 1); p('globus', RU - .6, 7.6, 3); p('sofa', 'L', 10, 1); p('sofa', 'R', 10, 3); p('laeufer', 0, V1 - 6.6, 0); p('kronleuchter', 0, 6, 0, { y: 4.2 }); p('pflanze', 'L', V1 - .9, 0); p('pflanze', 'R', V1 - .9, 0); p('bild', 0, 'H', 0, { gr: 1, y: 2.2 }); },
    Schule(p, { LU, RU, V1 }) { p('tafel', 0, 'H', 0); p('notenpult', 2.4, 'H', 0); p('schreibtisch', -3.4, 'H', 0); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) p('esstisch', -3.6 + c * 3.4, 4.2 + r * 2.9, 0, { still: 1 }); p('regal', 'R', 2.4, 3); p('regal', 'R', 4.2, 3, { still: 1 }); p('globus', 'R', 6.4, 3); p('staffelei', 'R', 8.4, 3); p('klavier', 'L', 2.6, 1); p('labortisch', 'L', 6.4, 1); p('spielkiste', 'L', 9.4, 1); p('kloetze', 'L', 11.4, 1); p('bild', -4, 'H', 0, { n: 1 }); p('bild', 5.2, 'H', 0, { n: 2 }); p('teppich', 0, V1 - 3, 0, { c: 0xe0a030 }); },
    Eisdiele(p, { LU, RU, V1 }) { p('eistheke', -1.7, 1.9, 0); p('eistheke', 1.7, 1.9, 0); p('kuehlschrank', 'L', 'H', 0, { item: 'fridge' }); p('warenregal', 0, 'H', 0); p('kuehlschrank', 'R', 'H', 0, { still: 1 }); for (const [u, v] of [[-3.6, 4.6], [3.6, 4.6], [-3.6, 8.2], [3.6, 8.2]]) p('esstisch', u, v, 0, { tc: 0xffb0d0 }); p('sofa', 'L', 7, 1, { c: 0xff8fb8 }); p('sofa', 'R', 7, 3, { c: 0x9be0c8 }); p('klavier', 'L', 11.4, 1); p('pflanze', 'R', V1 - .9, 0); p('rundteppich', 0, 6.4, 0, { c: 0xff8fb8, tw: 3.4 }); p('bild', -3.4, 'H', 0, { n: 3 }); p('bild', 3.4, 'H', 0, { n: 0 }); },
    Scheune(p, { LU, RU, V1 }) { p('stall', 'L', 'H', 0); p('stall', LU + 3.5, 'H', 0); p('heu', 0, 'H', 0); p('heu', 'R', 'H', 0); p('fass', RU - 3.6, 'H', 0); p('werkbank', 'R', 4.6, 3); p('vorrat', 'R', 7.4, 3); p('heu', 'L', 5, 1, { still: 1 }); p('box', 'L', 7.6, 1); p('fass', 'L', 9.6, 1); p('truhe', 'R', 9.6, 3); p('schaukelpferd', 3.4, 6.4, 0); p('wandlampe', -2, 'H', 0); },
    Kino(p, { LU, RU, V1 }) { for (let r = 0; r < 3; r++) for (const u of [-3, 3]) p('kinositze', u, 4.4 + r * 1.9, 2, { c: r % 2 ? 0xb03a48 : 0xd83a3a }); p('eistheke', 9.4, 8.4, 0, { c: 0xe0382b }); p('stehlampe', 'L', 1, 0); p('stehlampe', 'R', 1, 0); p('laeufer', 0, V1 - 6.6, 0, { c: 0xa02a3a }); p('sofa', -9.6, 6.4, 0, { c: 0xd83a3a }); p('automat', 'R', 4.4, 3, { still: 1 }); p('pokal', 'L', 4.4, 1); },
    Bahnhof(p, { LU, RU, V1 }) { p('theke', -6, 2.1, 0, { c: 0xe0a030 }); p('regal', LU + .9, 'H', 0, { still: 1 }); p('kartentisch', -1.6, 3.6, 0); for (const u of [2.6, 6.2, 9.6]) p('sofa', u, V1 - .5, 2, { c: 0xc87a3a }); p('koffer', 1.6, 2.4, 0); p('koffer', 4.2, 2.2, 0, { still: 1 }); p('warenregal', 6.6, 'H', 0); p('automat', 8.8, 'H', 0, { still: 1 }); p('wanduhr', 'R', 'H', 0); p('pflanze', 'L', V1 - .9, 0); p('globus', 'R', 4, 3); p('eistheke', -8.6, V1 - .6, 2, { still: 1 }); p('teppich', 0, V1 - 2.8, 0, { c: 0xc84a3a }); },
    'Café'(p, { LU, RU, V1 }) { p('eistheke', -.6, 2.2, 0); p('kueche', 'L', 'H', 0); p('kuehlschrank', 'R', 'H', 0, { item: 'fridge' }); p('warenregal', RU - 2.2, 'H', 0); p('esstisch', LU + 1.5, 4, 0); p('esstisch', RU - 1.5, 4, 0); p('sofa', 'L', V1 - 1.3, 1, { c: 0xff8a3a }); p('klavier', 'R', V1 - 1, 3); p('pflanze', LU + 2, 'H', 0); },
    'Hütte'(p, { LU, RU, V1, stil }) { p('bett', 'L', 'H', 0, { c: [0xff7aa8, 0x4cb87a, 0xe8a030, 0x8a6ad8][stil % 4] }); p('kamin', .2, 'H', 0); p('kueche', 'R', 2.2, 3); p('esstisch', .5, 2.4, 0, { still: 1 }); p('sessel', 'L', V1 - 1.4, 1); p('regal', 'R', V1 - 1.1, 3); p(['kissen', 'staffelei', 'blumenbeet', 'werkbank'][stil % 4], LU + 1.9, V1 - .4, 2); p('teppich', .5, 2.4, 0, { c: 0xd89a4a }); p('bild', LU + 1.9, 'H', 0, { n: stil }); },
    'Büro'(p, q) { C.lobby(p, q); p('konsole', 'L', 4.2, 1); p('schreibtisch', 'R', 5, 3); }, Bank(p, q) { C.lobby(p, q); p('truhe', 'L', 3.8, 1, { gold: 1 }); p('vitrine', 'R', 5, 3); }, Hotel(p, q) { C.lobby(p, q); p('koffer', 'L', 4, 1); p('aquarium', 'R', 5, 3); }, Kaufhaus(p, q) { C.lobby(p, q); p('warenregal', 'L', 4, 1); p('spielkiste', 'R', 4.6, 3); },
    lobby(p, { LU, RU, V1 }) { p('theke', 0, 2.8, 0, { c: 0x6a4a8a }); p('regal', 'L', 'H', 0); p('bild', -1, 'H', 0, { gr: 1, y: 2 }); p('sofa', 'L', V1 - 1.4, 1, { c: 0x3f86d0 }); p('sofa', 'R', V1 - 1.4, 3, { c: 0x3f86d0 }); p('laeufer', 0, V1 - 4.2, 0, { tl: 4 }); p('kronleuchter', 0, 4.4, 0, { y: 3.6 }); p('pflanze', LU + 2.4, 'H', 0); p('wanduhr', LU + 3.6, 'H', 0); }
  };
  const FIND = [['Pfotenhafen', 'lobby'], ['Krankenhaus'], ['Polizei'], ['Feuerwehr'], ['Rathaus'], ['Schule'], ['Eisdiele'], ['Scheune'], ['Kino'], ['Café'], ['Hütte'], ['Büro'], ['Bank'], ['Hotel'], ['Kaufhaus'], ['Bahnhof'], ['Strandbahnhof', 'Bahnhof'], ['Stadtbahnhof', 'Bahnhof'], ['Haltestelle', 'Bahnhof']];
  E.finde = t => { t = t || ''; const f = FIND.find(q => t.includes(q[0])); return f ? f[1] || f[0] : /^(🚉|🏖️|🌲|🗼)/.test(t) ? 'Bahnhof' : null; };
  return E;
})();

/* ---------- Laufzeit: Möbel in der Nähe aufbauen, Bewegtes nur im Haus, wieder abräumen, wenn man weit weg ist ---------- */
BI.createEinrichter = function (G) {
  const { scene, W } = G, K = {}, L = W.interiors.filter(q => q.furni && q.furni.length); let pause = 0;
  K.bau = function (q) {
    const V = BI._stuben; if (!V) return; const R = { anims: [] }, C = V.cont(), r = BI.rng(Math.round(Math.abs(q.cx * 7 + q.cz * 13)));
    for (const f of q.furni) { const M = BI.MOEBEL[f.n], g = BI.moebelAt(C, f.x, f.z, f.k + (q.rot ? 1 : 0), q.gy || .06); M.z(g, Object.assign({ rng: r, H: Math.min(4.2, q.h - .4), offen: null }, f.o)); if (M.act && M.act[0] === 'spiel' && f.o.still !== 1) { const p = g.T(0, M.d + .5); C.pools.push([p[0], (q.gy || .06) + .05, p[1], .95, 0xffd23f, .35]); } }
    q.fg = V.finish(C, R, 'insel'); q.fg.matrixAutoUpdate = false; q.fg.updateMatrix(); q.fa = R.anims; scene.add(q.fg);
  };
  K.update = function (t, P, ins) {
    pause--; for (const q of L) { const d = Math.max(Math.abs(P.x - q.cx) - q.w / 2, Math.abs(P.z - q.cz) - q.d / 2);
      if (!q.fg) { if (d < 17 && pause <= 0) { K.bau(q); pause = 4; } continue; }
      const v = d < 19; if (q.fg.visible !== v) q.fg.visible = v; if (d > 80) { scene.remove(q.fg); q.fg.traverse(o => { if (o.geometry && o.geometry.type !== 'PlaneGeometry') o.geometry.dispose(); }); q.fg = q.fa = null; continue; }
      if (ins === q) for (const a of q.fa) a[1](a[0], t); }
  };
  return K;
};
