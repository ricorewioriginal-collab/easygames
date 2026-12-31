// Aussehen der Vorhallen (Welten 2–10) und Märchenverliese (21–27): je Welt eigener Stein, Boden, Licht und Deko aus dem Bausatz der Welt (weltkit.js).
//  w Wand / f Boden [Textur, Farbe, Helligkeit, Maßstab]   glatt gemauert statt Fels   c Lichtfarbe   s Stein der Statuen und des Gerölls   ban Farben der KayKit-Wandbanner
//  kit [Bausatzteil, Maß, Anzahl]: erstes Teil steht zusätzlich in den Ecken der Halle   rug Läufer   win Fensterfarben   tuch Farbe der Wandbehänge   hell Lichtstärke
const DSTIL = {
  2: { w: ['bark', 0x9ab878, 2.2, .3], f: ['forest', 0x70c080, 2.4, .35], c: 0x8affb0, s: 0x8aa07a, ban: ['banner_shield_green'], kit: [['laterne', .85, 7], ['pilz', .6, 7], ['kuebel', .9, 3]] },
  3: { w: ['brick', 0xd8a890, 9, .35], f: ['cobble', 0x9098b0, 2.6, .35], glatt: 1, c: 0xffb868, s: 0xa89890, ban: ['banner_patternB_blue'], kit: [['laterne', .9, 9], ['kuebel', 1, 4]] },
  4: { w: ['sand', 0xffc880, 2.2, .3], f: ['stone', 0xffd8a0, 2.2, .3], glatt: 1, c: 0xffd890, s: 0xe0b880, ban: ['banner_thin_yellow'], kit: [['laterne', .9, 8], ['kuebel', 1, 4]] },
  5: { w: ['coral', 0x58d0d8, 2.4, .3], f: ['sand', 0x58b8d8, 2.2, .3], c: 0x5affe0, s: 0x70b8c8, ban: ['banner_patternB_blue'], kit: [['laterne', .85, 8], ['kuebel', 1.1, 6]] },
  6: { w: ['snow', 0x90c8ff, 1.1, .25], f: ['marble', 0x60a8ff, 1.9, .25], c: 0xa8e4ff, s: 0xb8d8f0, ban: ['banner_triple_white'], kit: [['laterne', .8, 8], ['kuebel', 1, 4]] },
  7: { w: ['rock', 0xa07068, 2, .35], f: ['rock', 0xc86850, 2, .3], c: 0xff8a4a, s: 0x8a6860, ban: ['banner_patternA_red'], kit: [['laterne', .8, 8], ['kuebel', 1, 4]] },
  8: { w: ['stone', 0x9070e8, 2, .3], f: ['cobble', 0x9070d0, 2.6, .35], glatt: 1, c: 0xc890ff, s: 0x9888c0, ban: ['banner_patternB_blue'], kit: [['laterne', .85, 9], ['kuebel', 1, 4]] },
  9: { w: ['marble', 0xb8c0ff, 1.7, .25], f: ['marble', 0x5060e0, 1.7, .3], glatt: 1, c: 0xe8e0ff, s: 0xd0d4f8, ban: ['banner_thin_yellow'], kit: [['laterne', .85, 9], ['kuebel', 1, 4]] },
  10: { w: ['stone', 0x78a8c8, 2.2, .3], f: ['marble', 0x4078c0, 1.8, .25], glatt: 1, c: 0xd8e8ff, s: 0xa8c0d8, ban: ['banner_triple_white'], kit: [['laterne', .8, 9], ['kuebel', 1, 4]] },
  21: { w: ['stone', 0x8078e0, 1.9, .3], f: ['marble', 0x6c60a8, 1.5, .25], glatt: 1, c: 0xc8a8ff, s: 0xa8a0d8, rug: 0x4c0610, win: [0xa050ff, 0xd0c8ff, 0xe02040], tuch: 0x6a2ac0, kit: [['laterne', 1, 8], ['zauberspiegel', .36, 6], ['splitter', .3, 4]] },
  22: { w: ['stone', 0xb0b888, 2.1, .3], f: ['cobble', 0xa0b070, 2.6, .3], c: 0xe8e090, s: 0xb0b090, tuch: 0, kit: [['laterne', 1, 8], ['saeule', .62, 7], ['kobra', .55, 3], ['schatz', .7, 3]] },
  23: { w: ['coral', 0x7a90e0, 2, .3], f: ['sand', 0x6898d0, 2, .3], c: 0x80d8ff, s: 0x90b0d8, tuch: 0, kit: [['laterne', 1, 7], ['koralle', .6, 7], ['kelp', .62, 5], ['statue', .75, 3]] },
  24: { w: ['marble', 0xd8ccb8, 1.5, .25], f: ['marble', 0xb0a490, 1.4, .3], glatt: 1, c: 0xffe8c0, s: 0xc8c0b0, win: [0x4a6aff, 0xd83a4a, 0xffc040, 0x4ac0a0, 0x9a5aff], tuch: 0x4a3a90, kit: [['laterne', 1, 8], ['quader', .6, 3]] },
  25: { w: ['stone', 0x90a0b8, 2, .3], f: ['stone', 0x90a4d0, 2, .3], glatt: 1, c: 0xd0e0ff, s: 0xa8b0c0, rug: 0x0a1848, win: [0x3a6ae0, 0xd8b040, 0x8ab8ff], tuch: 0x2450c8, kit: [['laterne', 1, 8], ['banner', .7, 6], ['puppe', .85, 3]] },
  26: { w: ['sand', 0xffd0a0, 2.3, .3], f: ['marble', 0xe8c090, 1.6, .25], glatt: 1, c: 0xffe0b0, s: 0xe8d0a8, rug: 0x5c1a0a, win: [0xff9a40, 0xffd880], tuch: 0xb83a1c, kit: [['laterne', 1.1, 8], ['saeule', 1.2, 7], ['amphoren', .7, 4]] },
  27: { w: ['brick', 0xd8a088, 9, .35], f: ['wood', 0xa87850, 1.9, .5], glatt: 1, c: 0xffc090, s: 0xb09080, tuch: 0xc02418, kit: [['laterne', 1, 9], ['heerfahne', .65, 6], ['trommel', .75, 3]] },
};
export function dunStil({ T, TX }) {
  const tief = (c, k) => new T.Color(c).multiplyScalar(k).getHex(), mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k).getHex(), rgb = (c, k) => { const q = new T.Color(c); return [q.r * k, q.g * k, q.b * k]; };
  const mat = (q, c) => TX.tri(q[0], q[1], { s: q[3], gain: q[2], n: 1, r: .88, e: tief(c, .035), ei: 1, fresh: 1 });
  function get(n) { const S = DSTIL[n]; if (!S) return null; const c = S.c;
    return Object.assign({ wand: () => mat(S.w, c), boden: () => mat(S.f, c), platte: () => TX.tri('stone', S.s, { s: 1.2, gain: 2.1, r: .85, obj: 1 }), himmel: { top: rgb(c, .03), mid: rgb(c, .06), hor: rgb(c, .12), aur: rgb(c, .4), ms: rgb(c, .18), gr: rgb(c, .04), moon: tief(c, .5), mg: [tief(c, .18), tief(c, .18)], fog: tief(c, .13), fd: .02, hemi: [mix(0xb0b0c0, c, .6), tief(c, .18), .95], lite: [mix(0xffffff, c, .45), .8], stars: 0, expo: 1.05 } }, S); }
  /* Bausatzteile an die Wände: Plätze aus gridSpots, je Feld höchstens eines; liefert die belegten Felder und Standorte */
  function deko(S, K, par, plaetze, ecken, R) { const zu = new Set(), ort = []; if (!K || !S.kit) return { zu, ort };
    const P = plaetze.slice(); for (let i = P.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [P[i], P[j]] = [P[j], P[i]]; }
    S.kit.forEach(([name, s, k], q) => { const L = []; if (!q) for (const [x, z, a] of ecken) { L.push([x, 0, z, s, a]); ort.push([x, z]); }
      while (k > 0 && P.length) { const [x, z, a, i, j] = P.pop(), id = i + ',' + j; if (zu.has(id)) continue; zu.add(id); k--; L.push([x + Math.cos(a) * .15, 0, z + Math.sin(a) * .15, s * (.94 + R() * .12), Math.atan2(-Math.cos(a), -Math.sin(a))]); ort.push([x, z]); }
      if (L.length) K.viele(par, name, L); });
    return { zu, ort }; }
  return { get, deko };
}
