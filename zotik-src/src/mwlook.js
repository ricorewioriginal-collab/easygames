// Aussehen der Märchenwelten: je Welt eigene Farben, Licht, Wegbelag und Bausatz-Teile (models/welt/<welt>.glb, Oberflächen in weltkit.js).
//   w: überschreibt Angaben aus mwdata.js (Boden, Weg, Rand, atm)   boden: [Textur, Helligkeit]   weg: Belag der Wege [Textur, Farbe, Maße], hw halbe Breite
//   platz: [[x, z, r]] gepflasterte Plätze   tor: [x, z, Drehung, Maß] Welttor am Ankunftsplatz   haus: { skin: Hausmodelle der Kapitelwelt (WSK), ton: Farbstich }
//   teile: [[Name, x, z, { ry, s, solid }]] freistehende Bauteile   jp: Stein der Sprungplatten [Textur, Farbe, Helligkeit]
export const LOOK = {
  spiegel: {   /* Nachtwald unter violettem Himmel: Silber, Schwarz, Apfelrot */
    w: { ground: [0x3c5a5c, 0x54786a], path: 0x5c587c, ridge: 0x2c3c50,
      atm: { top: [.03, .025, .15], mid: [.17, .1, .36], hor: [.72, .32, .52], aur: [.5, .22, .8], ms: [.55, .4, .75], gr: [.16, .1, .2], moon: 0xf4e8ff, mg: [0x6a4a9a, 0x4a3a6a], fog: 0x4a3464, fd: .0055, hemi: [0xccc0ff, 0x5c5478, 1.2], lite: [0xf4e6ff, 1.6], stars: 1, expo: 1.15 } },
    boden: ['forest', 3.4, 0x9cc4ff], baum: { laub: [0x5a4aa8, 0x7a4a9c, 0x3c6a9c, 0x94406c], mix: .72, nadel: 0x6a94ff, glow: .1, gain: 1.5 }, fels: ['mondfels', 0xa89ce0], vista: 0x6a5a9c, klippe: 0x8c84c8, licht: 0xff6a58, weg: ['cobble', 0xb0a8dc, { s: .36, gain: 1.9, r: .75 }], hw: 1.9, platz: [[-24, -15, 7], [10, -76, 8], [-58, -100, 7.5], [0, 10, 6.5]], tor: [0, 3.2, 0, 1], haus: { skin: 1 }, jp: ['slate', 0xa898d8, 1.9],
    teile: [['brunnen', -13.5, -19, { solid: 1.7 }], ['splitter', 54, -100, { solid: 1.4 }], ['splitter', 71, -108, { solid: 1.4, ry: 2, s: 1.15 }]] }
};
