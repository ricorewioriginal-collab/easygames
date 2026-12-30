// Aussehen der Märchenwelten: je Welt eigene Farben, Licht, Wegbelag und Bausatz-Teile (models/welt/<welt>.glb, Oberflächen in weltkit.js).
//   w: überschreibt Angaben aus mwdata.js (Boden, Weg, Rand, atm)   boden: [Textur, Helligkeit]   weg: Belag der Wege [Textur, Farbe, Maße], hw halbe Breite
//   platz: [[x, z, r]] gepflasterte Plätze   tor: [x, z, Drehung, Maß] Welttor am Ankunftsplatz   haus: { skin: Hausmodelle der Kapitelwelt (WSK), ton: Farbstich }
//   ersatz: { Streuteil: [Bausatzteil, Maß] }   turm: Verlieseingang aus dem Bausatz   fluss: [Farbe, Leuchten]
//   stadt: Häuser der Gassen, mauer: Gartenmauer dazwischen (Bausatzteile)
//   requis: { Requisit aus mwdata: [Bausatzteil, dessen Höhe] }   brocken: [[Teil, Maß]] statt Felsen   frei: Blickachse vom Tor zum Wahrzeichen bleibt frei
//   teile: [[Name, x, z, { ry, s, solid }]] freistehende Bauteile   jp: Stein der Sprungplatten [Textur, Farbe, Helligkeit]
export const LOOK = {
  spiegel: {   /* Nachtwald unter violettem Himmel: Silber, Schwarz, Apfelrot */
    w: { ground: [0x3c5a5c, 0x54786a], path: 0x5c587c, ridge: 0x2c3c50,
      atm: { top: [.03, .025, .15], mid: [.17, .1, .36], hor: [.72, .32, .52], aur: [.5, .22, .8], ms: [.55, .4, .75], gr: [.16, .1, .2], moon: 0xf4e8ff, mg: [0x6a4a9a, 0x4a3a6a], fog: 0x4a3464, fd: .0055, hemi: [0xccc0ff, 0x5c5478, 1.2], lite: [0xf4e6ff, 1.6], stars: 1, expo: 1.15 } },
    boden: ['forest', 3.4, 0x9cc4ff], baum: { laub: [0x5a4aa8, 0x7a4a9c, 0x3c6a9c, 0x94406c], mix: .72, nadel: 0x6a94ff, glow: .1, gain: 1.5 }, fels: ['mondfels', 0xa89ce0], vista: 0x6a5a9c, klippe: 0x8c84c8, licht: 0xff6a58, weg: ['cobble', 0xb0a8dc, { s: .36, gain: 1.9, r: .75 }], hw: 1.9, platz: [[-24, -15, 7], [10, -76, 8], [-58, -100, 7.5], [0, 10, 6.5]], tor: [0, 3.2, 0, 1], haus: { skin: 1 }, jp: ['slate', 0xa898d8, 1.9],
    teile: [['brunnen', -13.5, -19, { solid: 1.7 }], ['splitter', 54, -100, { solid: 1.4 }], ['splitter', 71, -108, { solid: 1.4, ry: 2, s: 1.15 }]] },
  dschungel: {   /* Goldener Spätnachmittag über Ockerruinen, Türkisfluss, rote Blüten */
    w: { ground: [0x3c7428, 0x588a30], path: 0xb08048, ridge: 0x2c6430,
      atm: { top: [.03, .3, .5], mid: [.24, .56, .52], hor: [.94, .66, .3], aur: [.1, .2, .1], ms: [.5, .34, .14], gr: [.14, .22, .08], moon: 0xffe8a0, mg: [0x4a8a4a, 0x2a6a3a], fog: 0x8cb074, fd: .0046, hemi: [0xd8e8a8, 0x4a5a28, .9], lite: [0xffd890, 1.6], stars: 0, expo: .98 } },
    boden: ['forest', 2.5, 0xb8ec90], baum: { laub: [0x2c7c2c, 0x4c942c, 0x207044, 0x6c9c28], mix: .45, glow: .05, gain: 1.35 }, ersatz: { bamboo: ['bambus', 1] }, turm: 1, fluss: [0x043c34, 0x02201c], fels: ['fels1', 0xe0c08c], vista: 0x3c7c4c, klippe: 0xd8b080, licht: 0xff9040, weg: ['sand', 0xdca870, { s: .3, gain: 1.6, r: .95 }], hw: 1.9, platz: [[0, 10, 6.5], [33, -9, 8], [36, -61, 5.5], [66, -92, 6], [0, -64, 6]], tor: [0, 3.2, 0, 1], haus: { skin: 4 }, jp: ['stone', 0xd8c090, 1.8], fernY: 26,
    teile: [['saeule', -9, -66, { solid: .9 }], ['saeule', 9, -66, { solid: .9, ry: 2 }], ['saeule', -92, -14, { solid: .9, ry: 1 }], ['saeule', -8.5, 17, { solid: .9, ry: 1 }], ['saeule', 8.5, 17, { solid: .9, ry: 3 }]] },
  meer: {   /* Tiefes Ultramarin: Bernsteinlicht, blutrote Koralle, blasser Sand */
    w: { ground: [0x7c98b8, 0x5c7ca4], path: 0xc0c0b8, ridge: 0x24486c,
      atm: { top: [.02, .2, .5], mid: [.02, .13, .38], hor: [.03, .2, .44], aur: [.05, .3, .5], ms: [.15, .4, .6], gr: [.05, .12, .24], moon: 0x9ce0ff, mg: [0x0c3c6c, 0x0a2c54], fog: 0x0a3464, fd: .0125, hemi: [0x78b0ff, 0x24305c, 1.05], lite: [0xb0dcff, 1.35], stars: 0, expo: 1.12 } },
    boden: ['sand', 2.1, 0xb4d0ff], ersatz: { kelp: ['kelp', 1.25], coral: ['koralle', 1], shell: ['muschel', 1] }, turm: 1, fels: ['mondfels', 0x5c80b8], klippe: 0x6c94cc, licht: 0xffa030, weg: ['cobble', 0xa8c4e8, { s: .3, gain: 1.7, r: .8 }], hw: 1.9, platz: [[0, 10, 6.5], [-30, -34, 5], [0, -70, 7], [-70, -60, 7.5]], tor: [0, 3.2, 0, 1], jp: ['coral', 0x7c9cd8, 1.9], fern: 1, fernY: 8 },
  notredame: {   /* Paris zur goldenen Stunde: Honigstein, Schieferblau, Buntglas */
    w: { ground: [0xb0a088, 0xc0b094], path: 0xd0b894, ridge: 0x7c5c6c,
      atm: { top: [.08, .16, .42], mid: [.5, .36, .5], hor: [1, .58, .28], aur: [.2, .1, .3], ms: [.7, .4, .2], gr: [.2, .16, .16], moon: 0xffd8a0, mg: [0x5c4c64, 0x3c2c44], fog: 0xb88478, fd: .005, hemi: [0xe8c8d8, 0x54404c, 1], lite: [0xffc888, 1.75], stars: 0, expo: 1.02 } },
    boden: ['cobble', 1.7, 0xe8d8c8], stadt: ['haus1', 'haus2', 'haus3'], mauer: 'mauer', ersatz: { house: ['haus2', 1.35], lamp: ['laterne', 1.15] }, haus: { skin: 3, teile: ['haus1', 'haus2', 'haus3'], mass: [7.2, 5.4] }, brocken: [['quader', .62], ['stapel', .62]], spitze: { f: 0x7090c8, tex: 'slate', to: { s: .5, gain: 1.9 } }, licht: 0xffa848, vista: 0x7c587c, klippe: 0xc8b094, fluss: [0x061420, 0x020a10], jp: ['stone', 0xe8c89c, 1.7], tor: [0, 3.2, 0, 1], fernY: 6 },
  camelot: {   /* Klarer Maimorgen: Smaragdwiesen, Kreideburg, Königsblau und Gold */
    w: { ground: [0x5c9c30, 0x78b040], path: 0xc0a478, ridge: 0x4c8448,
      atm: { top: [.04, .24, .68], mid: [.26, .56, .9], hor: [.86, .93, .96], aur: [.1, .15, .2], ms: [.3, .35, .4], gr: [.2, .32, .16], moon: 0xffffff, mg: [0x5c8c64, 0x3c6c4c], fog: 0xa8c8dc, fd: .0036, hemi: [0xd0e4ff, 0x506038, .95], lite: [0xfff0d0, 1.7], stars: 0, expo: .98 } },
    boden: ['grass', 4.2, 0xb8ff80], frei: 1, ersatz: { flower: ['maiblume', 1.3] }, baum: { laub: [0x3c8820, 0x58a024, 0x2c7828, 0x78a828], mix: .6, glow: .04, gain: 1.05 }, turm: 1, fels: ['fels1', 0xc8d0d8], vista: 0x5c9070, klippe: 0xb8c0c4, licht: 0xffb050, weg: ['cobble', 0xd8ccb8, { s: .33, gain: 1.8, r: .8 }], hw: 2, platz: [[0, 10, 6.5], [0, -70, 8], [12, -40, 4.6]], tor: [0, 3.2, 0, 1], haus: { skin: 3, ton: [1.2, 1.2, 1.3] }, jp: ['marble', 0xd8dcf0, 1.4], fernY: 10,
    teile: [['banner', -4.2, -14, { solid: .4 }], ['banner', 4.2, -14, { solid: .4 }], ['banner', -4.6, -62, { solid: .4 }], ['banner', 4.6, -62, { solid: .4 }], ['puppe', 27, -21, { solid: .5, ry: .5 }], ['puppe', 41, -21, { solid: .5, ry: -.6 }]] },
  theben: {   /* Mittag an der Ägäis: Marmor, Kobaltblau, Terrakotta, Oleander */
    w: { ground: [0xd8b078, 0xb8b060], path: 0xe8dcc0, ridge: 0xb08860,
      atm: { top: [.01, .16, .6], mid: [.1, .46, .86], hor: [.78, .92, .94], aur: [.1, .1, .2], ms: [.3, .3, .3], gr: [.3, .26, .14], moon: 0xffffff, mg: [0x5c90b8, 0x3c6c90], fog: 0xb4d4e0, fd: .0034, hemi: [0xd8ecff, 0x806040, .95], lite: [0xffecc4, 1.75], stars: 0, expo: .95 } },
    boden: ['sand', 1.9, 0xf8dcb4], frei: 1, baum: { laub: [0x587c30, 0x708c3c, 0x48702c, 0x84984c], mix: .55, nadel: 0x3c6838, glow: .04, gain: 1.1 }, ersatz: { column: ['saeule', 1] }, requis: { column: ['saeule', 3], column_1: ['saeule', 3], pillar_decorated: ['saeule', 3], lamp: ['laterne', 2.5], barrel_small_stack: ['amphoren', 1.2] }, turm: 1, fels: ['fels1', 0xf0dcc0], vista: 0xa08c64, klippe: 0xdcc4a0, licht: 0xff9030, weg: ['marble', 0xd0d4e4, { s: .4, gain: 1.35, r: .7 }], hw: 2, platz: [[0, 10, 6.5], [0, -5, 8], [78, -22, 8]], tor: [0, 3.2, 0, 1], jp: ['marble', 0xe0e4f8, 1.5], fernY: 4,
    teile: [['hecke', -6.6, 14, { solid: .9 }], ['hecke', 6.6, 14, { solid: .9 }], ['saeule', -3.2, -66, { solid: .6, s: 1.3 }], ['saeule', 23.2, -66, { solid: .6, s: 1.3 }]] }
};
