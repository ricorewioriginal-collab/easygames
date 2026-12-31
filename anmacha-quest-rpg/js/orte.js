/* Aetherion – Orte: Städte und Innenräume als Zeichenkarten.
   Stadt: . Wiese  p Pflaster  ~ Wasser/Abgrund  # Rand  T Baum  L Laterne  F/G Zaun  o Fass  k Kisten  W Brunnen  A Statue  h Bank  u Krug  s Stumpf  x Kristall  M Schneemann  Z Feuer  S Quelle  = Steg  1–9 Truhen
   haus: [x, y, Breite, Tiefe, Stockwerke, Ziel (Innenraum) , Schild, Farben] – (x, y) ist das Feld VOR der Tür */
import { haeuser, schmuck, zuFelder, TEILE } from './insel.js';
const R = s => s.trim().split('\n').map(l => l.trim());
export const ORT = {
  hafenau: { n: 'Hafenau', th: 'hafen', mus: 'hafenau', sub: 'Die Stadt am ersten Ton', start: [15, 21], see: 'N', r: R(`
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~=~~~~~~~~~~=~~~~~~~~~
~~~~~~~~~=~~~~~~~~~~=~~~~~~~~~
~~~~~~~~~=~~~~~~~~~~=~~~~~~~~~
#~~..ko.p=pppLppppppp=ok...~~#
#...ppppppppppppppppppppp...~#
#T..p.....pp......pp....p...T#
#..L......pp......pp.....L...#
#.........pp......pp.........#
#T........pp......pp......T..#
#..ppppppppppLppLppppppppp...#
#..pp....ppppppppppppp....p..#
#..p......ppppWpppp.......p..#
#T.p...h..ppppppppp..h....p.T#
#..p.......pppppp.........p..#
#1.p......L.pppp.L........p..#
#..p........pppp..........p..#
#T.p........pppp..........p.T#
#..pppppppppppppppppppppppp..#
#.........T.pppp.T...........#
#T.F.F.F....LppL....F.F.F..T.#
############.pp.##############`),
    haus: [[6, 9, 6, 3, 1, 'h_mira', 'item'], [14, 9, 6, 3, 2, 'h_gasthof', 'inn'], [23, 9, 6, 3, 1, 'h_waffen', 'waffe'], [7, 17, 6, 4, 1, 'h_aren'], [22, 17, 6, 4, 2, 'h_rat']], deko: [['boot', 5.5, 1.6, 0.5, '#8a4a3a', '#f4e8d0'], ['boot', 14.5, 1.8, 1.9, '#3a5a7a', '#e8b050'], ['boot', 25, 2.2, -0.4, '#5a7a4a', null], ['muehle', 27.6, 7], ['stand', 11.6, 14.6, 0], ['stand', 17.6, 14.6, 1]], ziel: 'welt' },
  lindmark: { n: 'Lindmark', th: 'lind', mus: 'lindmark', sub: 'Stadt der tausend Laternen', start: [16, 25], r: R(`
#################################
#T....T...T.........T....T....T.#
#..............pp..............T#
#.........L.pppppppp.L..........#
#T..........pppAAppp..........T.#
#...........pppppppp............#
#..pppppppppppppppppppppppppppp.#
#..pL...........pp............p.#
#..p............pp............p.#
#T.p............pp............pT#
#..p............pp............p.#
#..ppppppppLppppppppppLpppppppp.#
#..p......ppppppppppppp.......p.#
#..p..h..pppp.......pppp..h...p.#
#T.p.....ppp...pWp...ppp......pT#
#..p.....pppp.......pppp......p.#
#..p..h...ppppppppppppp...h...p.#
#..ppppppppLppppppppppLpppppppp.#
#..p...........ppp............p.#
#1.p...........ppp............p.#
#T.p...........ppp...........2pT#
#..p...........ppp............p.#
#..pppppppppppppppppppppppppppp.#
#..........T...ppp...T..........#
#T.F.F.F.F.F..LpppL..F.F.F.F.F..#
###############.pp.##############`.replace('###############.pp.##############','###############.pp.##############')),
    haus: [[8, 10, 6, 3, 2, 'l_gasthof', 'inn'], [24, 10, 6, 3, 1, 'l_waffen', 'waffe'], [8, 21, 6, 3, 1, 'l_item', 'item'], [24, 21, 6, 3, 2, 'l_magie', 'magie'], [6, 5, 5, 3, 1, 'l_spiel', 'bier'], [26, 5, 5, 3, 2, 'l_werft'], [16, 2, 0, 0, 0, 'l_schloss']], deko: [['stand', 11.4, 14, 0], ['stand', 21.6, 14, 1], ['burg', 16, 0.4]], ziel: 'welt' },
  jubelhafen: { n: 'Jubelhafen', th: 'hafen', mus: 'hafenau', sub: 'Wo das Glück Urlaub macht', start: [11, 10], see: 'N', r: R(`
~~~~~~~~~~~~~~~~~~~~~
~~~~~=~~~~~~~~~=~~~~~
#~...=ppppLpppp=...~#
#..ppppppppppppppp..#
#T.................T#
#...................#
#..pppppppAppppppp..#
#T.p......pp.....p.T#
#..p..h...pp..h..p..#
#..ppppppppppppppp1.#
#T...L....pp....L..T#
##########.pp.#######`),
    haus: [[5, 6, 5, 2, 1, 'j_gasthof', 'inn'], [10, 6, 0, 0, 0, null], [15, 6, 5, 2, 2, 'j_halle', 'bier']].filter(h => h[2]), deko: [['boot', 6.5, 1.6, 0.5, '#c84a6a', '#ffe8a0']], ziel: 'welt' },
  muschelruh: { n: 'Muschelruh', th: 'hafen', mus: 'hafenau', sub: 'Das Dorf am Rand der Karte', start: [13, 12], see: 'N', r: R(`
~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~=~~~~~~~~~~~~~=~~~~~
~~~~~=~~~~~~~~~~~~~=~~~~~
#~.ko=ppppppLpppppp=ok.~#
#..ppppppppppppppppppp..#
#T.....................T#
#.......................#
#..ppppppppppWppppppppp.#
#T.p..h......pp...h...pT#
#..p.........pp.......p.#
#..p.........pp.......p1#
#T.p.........pp.......pT#
#..ppppppppppppppppppppp#
#T...L......pp.....L...T#
############.pp.#########`),
    haus: [[5, 7, 5, 2, 1, 'm_gasthof', 'inn'], [11, 7, 5, 2, 1, 'm_laden', 'item'], [18, 7, 5, 2, 1, 'm_waffen', 'waffe'], [6, 12, 4, 2, 1, 'm_haus1']], deko: [['boot', 8.5, 1.6, 0.5, '#5a7a8a', '#e8d8b0']], ziel: 'welt' },
  neuklang: { n: 'Neuklang', th: 'hafen', mus: 'hafenau', sub: 'Eure eigene Insel', start: [13, 21], see: 'N', r: R(`
~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~=~~~~~~~~~~~~~=~~~~~~
~~~~~~=~~~~~~~~~~~~~=~~~~~~
#~..ko=pppppLpppppp.=ok..~#
#..ppppppppppppppppppppp..#
#T.......................T#
#.........................#
#.........................#
#T.......................T#
#..pppppppppppppppppppppp.#
#............pp...........#
#T..........pppp.........T#
#..........pppppp.........#
#..........pppppp.........#
#..pppppppppppppppppppppp.#
#.....p.....pppp......p...#
#..pppppL...pppp...L..p..T#
#.pppppppp..pppp.......T..#
#.pppppppp..pppp..T..T....#
#.pppppppp..pppp..........#
#.pppppppp..pppp.........T#
#..........LppppL.........#
############pppp###########`),
    get haus() { return haeuser(); }, get deko() { return schmuck(); }, get zu() { return zuFelder(); }, ziel: 'welt' },
  rosenweiler: { n: 'Rosenweiler', th: 'rosen', mus: 'hafenau', sub: 'Dorf unter den Dornen', start: [13, 18], r: R(`
###########################
#T...T......TT.......T...T#
#.........................#
#T........................#
#......L..........L.......#
#..ppppppppppppppppppppp..#
#..p.........pp.......p...#
#T.p.........pp.......p..T#
#..p.....h...pp...h...p...#
#..p.......ppppp......p...#
#~~~~~~~~~~=ppp=~~~~~~~~~~#
#~~~~~~~~~~=ppp=~~~~~~~~~~#
#..p.......ppppp......p...#
#..pppppppppppppppppppp..T#
#T.p....L....pp...L...p...#
#..p.........pp.......p1..#
#..pp........pp......pp...#
#T....T......pp.....T....T#
############.pp.###########`),
    haus: [[6, 4, 5, 3, 1, 'r_gasthof', 'inn'], [13, 4, 5, 3, 1, 'r_laden', 'item'], [20, 4, 5, 3, 1, 'r_waffen', 'waffe'], [7, 12, 0, 0, 0, null], [19, 12, 0, 0, 0, null], [6, 17, 0, 0, 0, null]].filter(h => h[2]).concat([[7, 9, 4, 2, 1, 'r_haus1'], [19, 9, 4, 2, 1, 'r_haus2']]), deko: [], ziel: 'welt' },
  hohenfrost: { n: 'Hohenfrost', th: 'schneeort', mus: 'frost', sub: 'Letztes Feuer vor dem Gipfel', start: [13, 17], r: R(`
###########################
#T.T....T.......T...T...T.#
#.........................#
#......................M..#
#T.....................T..#
#..ppppppppppppppppppppp..#
#..p....L...pp...L....p...#
#T.p........pp........p..T#
#..p......ppppppp.....p...#
#..p.....pppZZppp.....p...#
#..p......pppppp......p...#
#T.pppppppppppppppppppp..T#
#..p.L......pp...L....p...#
#..p........pp........p...#
#..p........pp........p1..#
#T.p........pp...M....p..T#
#...........pp............#
############.pp.###########`.replace('#..p.....pppZZppp.....p...#','#..p.....ppppZppp.....p...#')),
    haus: [[6, 4, 5, 3, 1, 'f_gasthof', 'inn'], [13, 4, 5, 3, 1, 'f_waffen', 'waffe'], [20, 4, 5, 3, 1, 'f_laden', 'item'], [6, 10, 4, 2, 1, 'f_haus1'], [20, 10, 4, 2, 1, 'f_haus2'], [7, 16, 6, 3, 2, 'f_halle']], deko: [], ziel: 'welt' },
  aschgrund: { n: 'Aschgrund', th: 'asche', mus: 'glut', sub: 'Wo der Boden atmet', start: [13, 17], r: R(`
###########################
##.........................
#..........................
#.........................#
#...L................L....#
#..ppppppppppppppppppppp..#
#..p.........pp.......p...#
#..p.....u...pp...u...p...#
#..p.......pppppp.....p...#
#..p......pppWppp.....p.x.#
#..p.......pppppp.....p...#
#..pppppppppppppppppppp...#
#..p.........pp.......p...#
#x.pL........pp....L..p...#
#..p.........pp.......p1..#
#..p.........pp...ko..p...#
#............pp...........#
############.pp.###########`.replace('##.........................','##.......................##').replace('#..........................','#.........................#')),
    haus: [[6, 4, 5, 3, 1, 'g_gasthof', 'inn'], [13, 4, 5, 3, 1, 'g_waffen', 'waffe'], [20, 4, 5, 3, 1, 'g_laden', 'item'], [6, 10, 4, 2, 1, 'g_haus1'], [20, 10, 4, 2, 1, 'g_magie', 'magie'], [7, 16, 6, 3, 2, 'g_palast']], deko: [['stand', 9.6, 13, 2], ['stand', 17.4, 13, 0]], ziel: 'welt' },
  wolkenheim: { n: 'Wolkenheim', th: 'wolke', mus: 'flug', sub: 'Die Stadt, die nicht fiel', start: [12, 16], r: R(`
~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~........~........~~~
~~~...................~~~
~~T...................T~~
~~...L..pppppppp..L....~~
~...pppppppppppppppp....~
~...p.......pp.....p....~
~T..p..x....pp..x..p...T~
~...p.....pppppp...p....~
~...ppppppppAppppppp....~
~...p.....pppppp...p....~
~...p..x....pp..x..p...1~
~T..p.......pp.....p...T~
~~..ppppppppppppppppp..~~
~~~...L.....pp...L....~~~
~~~~~.......pp......~~~~~
~~~~~~~~~~~.pp.~~~~~~~~~~`),
    haus: [[7, 3, 5, 3, 1, 'w_laden', 'magie'], [16, 3, 5, 3, 1, 'w_gasthof', 'inn'], [7, 8, 4, 2, 1, 'w_haus1'], [17, 8, 4, 2, 1, 'w_waffen', 'waffe']].map(h => h), deko: [], ziel: 'welt' }
};
/* Innenräume: Vorlagen */
const V = {
  laden: { r: R(`
...........
...........
...........
...........
...........
...........
...........`), bau: [['regal', 1, 1, 'trank'], ['regal', 3, 1, 'trank'], ['regal', 9, 1, 'trank'], ['regal', 11, 1, 'trank'], ['theke', 6, 3, 4.2], ['teppich', 6, 5.7, 5.4, 3.8, '#2f5c70'], ['fass', 1, 6.6], ['kiste', 11, 6.5], ['kiste', 10.1, 6.9, 0.7], ['pflanze', 11, 4], ['tisch', 2.1, 4.2], ['krug', 1, 5.5, 1.1], ['krug', 1.7, 5.7, 0.8, '#5a7a8a'], ['pflanze', 1, 2.7], ['regal', 6, 0.8, 'buch']], zu: [[1, 3], [1, 4], [2, 4], [3, 4], [1, 5], [2, 6], [1, 6], [10, 7], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [1, 1], [2, 1], [3, 1], [4, 1], [8, 1], [9, 1], [10, 1], [11, 1], [1, 7], [11, 6], [11, 7], [11, 4]], npc: [6, 2] },
  waffen: { r: R(`
...........
...........
...........
...........
...........
...........
...........`), bau: [['regal', 1, 1, 'waffe'], ['regal', 3, 1, 'waffe'], ['regal', 9, 1, 'waffe'], ['regal', 11, 1, 'waffe'], ['theke', 6, 3, 4.2], ['amboss', 10, 5], ['kamin', 6, 0.7], ['teppich', 6, 5.8, 5.4, 3.6, '#7a3a2a'], ['tisch', 2.4, 6], ['fass', 11, 6.8], ['fass', 10.2, 7, 0.85], ['kiste', 11, 3.4], ['fass', 1, 6.6], ['kiste', 1.1, 4.4]], zu: [[2, 6], [3, 6], [1, 6], [11, 7], [10, 7], [11, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [1, 1], [2, 1], [3, 1], [4, 1], [8, 1], [9, 1], [10, 1], [11, 1], [1, 7], [10, 5], [1, 4]], npc: [6, 2] },
  labor: { r: R(`
...............
...............
...............
...............
...............
...............
...............
...............
...............`), bau: [['regal', 1, 1, 'buch'], ['regal', 3, 1, 'trank'], ['kamin', 6, 0.7], ['regal', 8.4, 1, 'buch'], ['tisch', 2.6, 4.2], ['stuhl', 1.4, 4.2, 1.57], ['amboss', 6, 4], ['teppich', 12, 4.6, 5.6, 7.4, '#3a4048'], ['fass', 1, 8.6], ['kiste', 2.1, 8.7, 0.8], ['kiste', 14.6, 8.6], ['fass', 14.6, 1, 0.9], ['krug', 3.6, 4.4, 0.9, '#5a7a8a'], ['pflanze', 9.8, 8.6], ['kiste', 5.2, 8.7, 0.7], ['tisch', 6, 7]], zu: [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [2, 4], [3, 4], [1, 4], [6, 4], [1, 8], [2, 8], [15, 8], [15, 1], [5, 8], [10, 8], [6, 7], [5, 7], [7, 7], [11, 2], [12, 2], [13, 2], [11, 3], [12, 3], [13, 3], [11, 4], [12, 4], [13, 4], [11, 5], [12, 5], [13, 5], [11, 6], [12, 6], [13, 6]], npc: [4, 6], feuer: [[6, 1]] },
  gasthof: { r: R(`
.............
.............
.............
.............
.............
.............
.............
.............`), bau: [['bett', 1.2, 1.4, '#b84a4a'], ['bett', 3.0, 1.4, '#4a6ab8'], ['bett', 4.8, 1.4, '#4a8a5a'], ['kamin', 8, 0.7], ['theke', 11, 3, 3.6], ['tisch', 3, 6], ['stuhl', 1.8, 6, 1.57], ['stuhl', 4.2, 6, -1.57], ['tisch', 11, 6.4], ['stuhl', 12.2, 6.4, -1.57], ['teppich', 7, 5.2, 4.6, 5, '#8a3444'], ['stuhl', 9.8, 6.4, 1.57], ['pflanze', 1, 7.8], ['fass', 13, 7.7], ['fass', 12.2, 8, 0.85], ['kiste', 1.1, 4.2], ['krug', 1, 3.4], ['regal', 10.8, 0.9, 'buch'], ['regal', 13, 1, 'trank'], ['fass', 13, 4.4]], zu: [[10, 6], [1, 8], [13, 8], [12, 8], [1, 4], [1, 3], [10, 1], [11, 1], [1, 1], [1, 2], [3, 1], [3, 2], [5, 1], [5, 2], [7, 1], [8, 1], [9, 1], [10, 3], [11, 3], [12, 3], [3, 6], [2, 6], [4, 6], [11, 6], [12, 6], [13, 1], [12, 1], [13, 4]], npc: [11, 2], feuer: [[8, 1]] },
  thron: { r: R(`
................
................
................
................
................
................
................
................
................
................`.replace(/\.{16}/g, '...............')), bau: [['thron', 6.7, 2.1, '#a8323a'], ['thron', 9.3, 2.1, '#3a4a8a', 1], ['teppich', 8, 7, 3.4, 9.6, '#8a2434'], ['teppich', 8, 3, 9, 2.2, '#8a2434'], ['saeule', 3, 3.4], ['saeule', 13, 3.4], ['saeule', 3, 6.4], ['saeule', 13, 6.4], ['saeule', 3, 9.2], ['saeule', 13, 9.2], ['fahne', 4.6, 0.62, '#a8323a'], ['fahne', 11.4, 0.62, '#a8323a'], ['fahne', 8, 0.62, '#2a3a7a'], ['fahne', 2, 0.62, '#2a3a7a'], ['fahne', 14, 0.62, '#2a3a7a'], ['leuchter', 5, 4.6], ['leuchter', 11, 4.6], ['leuchter', 5, 8], ['leuchter', 11, 8], ['pflanze', 1, 1.2], ['pflanze', 15, 1.2], ['regal', 1, 5, 'buch'], ['kamin', 1000, 0.7]].filter(b => b[1] < 100), zu: [[6, 1], [7, 1], [6, 2], [7, 2], [9, 1], [10, 1], [9, 2], [10, 2], [3, 3], [13, 3], [3, 6], [13, 6], [3, 9], [13, 9], [5, 5], [11, 5], [5, 8], [11, 8], [1, 1], [15, 1], [1, 5]], feuer: [[8, 3], [5, 6], [11, 6]] },
  casino: { r: R(`
.................
.................
.................
.................
.................
.................
.................
.................
.................
.................
.................`), bau: [['walze', 2, 1.1, '#8a2a5a'], ['walze', 3.2, 1.1, '#2a4a8a'], ['walze', 4.4, 1.1, '#2a7a5a'], ['walze', 5.6, 1.1, '#8a5a2a'], ['rad', 9, 1.1], ['theke', 14.6, 3, 4.2], ['regal', 13.6, 0.9, 'trank'], ['regal', 15.6, 0.9, 'trank'], ['filz', 3.4, 5.4], ['stuhl', 2.2, 6.5, 2.6], ['stuhl', 4.6, 6.5, -2.6], ['filz', 3.4, 9, '#6a2a3a'], ['stuhl', 5, 9, -1.57], ['rennbahn', 13.4, 7.2], ['teppich', 9, 6.6, 5, 9.4, '#5a2a6a'], ['teppich', 3.8, 2.6, 8.6, 1.8, '#5a2a6a'], ['leuchter', 7, 3.4], ['leuchter', 11, 3.4], ['leuchter', 7, 9.6], ['leuchter', 11, 9.8], ['pflanze', 1, 10.8], ['pflanze', 17, 10.8], ['fahne', 7.2, 0.62, '#7a2a6a'], ['fahne', 11, 0.62, '#7a2a6a'], ['fass', 17, 5], ['stuhl', 11.6, 9.2, 3.1], ['stuhl', 13.4, 9.2, 3.1], ['stuhl', 15.2, 9.2, 3.1]], zu: [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [9, 1], [10, 1], [13, 3], [14, 3], [15, 3], [16, 3], [13, 1], [14, 1], [15, 1], [16, 1], [3, 5], [4, 5], [3, 9], [4, 9], [2, 6], [5, 6], [5, 9], [12, 7], [13, 7], [14, 7], [15, 7], [12, 8], [13, 8], [14, 8], [15, 8], [12, 6], [13, 6], [14, 6], [15, 6], [7, 3], [11, 3], [7, 10], [11, 10], [1, 11], [17, 11], [17, 5], [12, 9], [13, 9], [15, 9]], feuer: [[4, 3], [14, 5], [4, 7]] },
  haus: { r: R(`
.........
.........
.........
.........
.........
.........`), bau: [['bett', 1.2, 1.4, '#6a5aa8'], ['kamin', 5, 0.7], ['regal', 8.6, 1, 'buch'], ['tisch', 7, 4], ['stuhl', 5.8, 4, 1.57], ['stuhl', 8.2, 4, -1.57], ['teppich', 4.2, 4.2, 4.2, 3.2, '#4a6a4a'], ['pflanze', 9, 2.4], ['kiste', 1.1, 3.8, 0.8], ['krug', 2.7, 1], ['pflanze', 1, 5.8]], zu: [[9, 2], [1, 4], [3, 1], [1, 1], [1, 2], [4, 1], [5, 1], [6, 1], [8, 1], [9, 1], [7, 4], [6, 4], [8, 4], [1, 6]], npc: [3, 3], feuer: [[5, 1]] }
};
const I = (v, th, x = {}) => ({ v, th, ...x });
export const INNEN = {
  h_mira: I('laden', 'innen', { n: 'Miras Glasladen', ort: 'hafenau' }), h_gasthof: I('gasthof', 'innen', { n: 'Zum schlafenden Anker', ort: 'hafenau' }), h_waffen: I('waffen', 'innen', { n: 'Holms Schmiede', ort: 'hafenau' }), h_aren: I('haus', 'innen', { n: 'Arens Haus', ort: 'hafenau', truhe: { 1: { i: 'trank', n: 3 } }, tr: [[8, 6]] }), h_rat: I('haus', 'innen', { n: 'Haus der Ältesten', ort: 'hafenau' }),
  l_gasthof: I('gasthof', 'innen', { n: 'Gasthof Tausendlicht', ort: 'lindmark' }), l_waffen: I('waffen', 'innen', { n: 'Zunfthaus der Klingen', ort: 'lindmark' }), l_item: I('laden', 'innen', { n: 'Kräuter und Kram', ort: 'lindmark' }), l_magie: I('laden', 'wolkeinnen', { n: 'Akademie der Töne', ort: 'lindmark' }), l_spiel: I('casino', 'innen', { n: 'Zum Sphärenrad', ort: 'lindmark' }), l_schloss: I('thron', 'wolkeinnen', { n: 'Schloss Lindmark', ort: 'lindmark' }), l_werft: I('labor', 'innen', { n: 'Silas’ Labor', ort: 'lindmark', truhe: { 1: { i: 'wein2', n: 1 } }, tr: [[3, 8]], fz: [12, 4.2] }),
  j_gasthof: I('gasthof', 'innen', { n: 'Zum lachenden Wal', ort: 'jubelhafen' }), j_halle: I('casino', 'innen', { n: 'Jubelhalle', ort: 'jubelhafen' }),
  i_gasthof: I('gasthof', 'innen', { n: 'Zum sicheren Hafen', ort: 'neuklang' }), i_laden: I('laden', 'innen', { n: 'Krämerei Treibgut', ort: 'neuklang' }), i_schmiede: I('waffen', 'innen', { n: 'Hammer und Welle', ort: 'neuklang' }), i_geist: I('haus', 'innen', { n: 'Haus der Kapselgeister', ort: 'neuklang' }), i_hafen: I('haus', 'innen', { n: 'Seefahrerhaus', ort: 'neuklang' }),
  m_gasthof: I('gasthof', 'innen', { n: 'Zur Muschel', ort: 'muschelruh' }), m_laden: I('laden', 'innen', { n: 'Strandgut', ort: 'muschelruh' }), m_waffen: I('waffen', 'innen', { n: 'Harpunenmacherin', ort: 'muschelruh' }), m_haus1: I('haus', 'innen', { n: 'Haus des Leuchtturmwärters', ort: 'muschelruh', truhe: { 1: { i: 'sfrucht', n: 2 } }, tr: [[8, 6]] }),
  r_gasthof: I('gasthof', 'innen', { n: 'Zur letzten Rose', ort: 'rosenweiler' }), r_laden: I('laden', 'innen', { n: 'Blütenladen', ort: 'rosenweiler' }), r_waffen: I('waffen', 'innen', { n: 'Bogenmacher', ort: 'rosenweiler' }), r_haus1: I('haus', 'innen', { n: 'Bauernhaus', ort: 'rosenweiler', truhe: { 1: { er: 1 } }, tr: [[8, 6]] }), r_haus2: I('haus', 'innen', { n: 'Haus der Weberin', ort: 'rosenweiler' }),
  f_gasthof: I('gasthof', 'schneeinnen', { n: 'Die warme Stube', ort: 'hohenfrost' }), f_waffen: I('waffen', 'schneeinnen', { n: 'Eisenherz', ort: 'hohenfrost' }), f_laden: I('laden', 'schneeinnen', { n: 'Pelze und Proviant', ort: 'hohenfrost' }), f_haus1: I('haus', 'schneeinnen', { n: 'Jägerhütte', ort: 'hohenfrost', truhe: { 1: { i: 'zelt', n: 2 } }, tr: [[8, 6]] }), f_halle: I('thron', 'schneeinnen', { n: 'Halle der Jarle', ort: 'hohenfrost' }), f_haus2: I('haus', 'schneeinnen', { n: 'Haus der Wartenden', ort: 'hohenfrost' }),
  g_gasthof: I('gasthof', 'ascheinnen', { n: 'Oase', ort: 'aschgrund' }), g_waffen: I('waffen', 'ascheinnen', { n: 'Glutschmiede', ort: 'aschgrund' }), g_laden: I('laden', 'ascheinnen', { n: 'Karawanserei', ort: 'aschgrund' }), g_haus1: I('haus', 'ascheinnen', { n: 'Haus der Bergleute', ort: 'aschgrund', truhe: { 1: { er: 1 } }, tr: [[8, 6]] }), g_palast: I('thron', 'ascheinnen', { n: 'Palast der Emira', ort: 'aschgrund' }), g_magie: I('laden', 'ascheinnen', { n: 'Feuerlesen', ort: 'aschgrund' }),
  w_laden: I('laden', 'wolkeinnen', { n: 'Sternwarte', ort: 'wolkenheim' }), w_gasthof: I('gasthof', 'wolkeinnen', { n: 'Zum weichen Bett', ort: 'wolkenheim' }), w_haus1: I('haus', 'wolkeinnen', { n: 'Haus des Alten', ort: 'wolkenheim', truhe: { 1: { i: 'elixier', n: 1 } }, tr: [[8, 6]] }), w_waffen: I('waffen', 'wolkeinnen', { n: 'Himmelsesse', ort: 'wolkenheim' })
};
export function ortKarte(id) { const O = ORT[id], c = O.r.map(l => [...l]), w = c[0].length, h = c.length, block = new Set(), tuer = {}; for (const [x, y, b, d, , ziel] of O.haus) { if (!b) { if (ziel) for (const i of [x, x - 1]) { tuer[i + ',' + (y - 1)] = ziel; block.add(i + ',' + (y - 1)); } continue; } for (let j = y - d; j < y; j++) for (let i = x - Math.floor(b / 2); i <= x + Math.ceil(b / 2) - 1; i++) block.add(i + ',' + j); if (ziel) tuer[x + ',' + (y - 1)] = ziel; } for (const p of O.zu || []) block.add(p.join()); return { w, h, c, door: {}, block, tuer, em: [] }; }
export function innenKarte(id) { const D = INNEN[id], t = V[D.v], iw = t.r[0].length, w = iw + 2, c = [Array(w).fill('#'), ...t.r.map(l => ['#', ...l, '#']), Array(w).fill('#')], h = c.length, dx = (w - 1) / 2 | 0; c[h - 1][dx] = 'D'; const block = new Set(t.zu.map(p => p.join())); (D.tr || []).forEach(([x, y], i) => { c[y][x] = String(i + 1); }); return { w, h, c, door: { S: [dx, h - 1] }, block, tuer: {}, em: [], v: t }; }
/* Häuser und Schmuck eines Orts in den Baumeister geben */
export function ortBau(id, { haus, P }, C) { const O = ORT[id]; return (L, A) => { O.haus.forEach(([x, y, b, d, fl, ziel, schild], i) => { if (!b) return; const w = b * C - 1.3, t = d * C - 1.1, cx = (x - (b % 2 ? 0 : 0.5)) * C, cz = (y - 0.5) * C - 0.35 - t / 2; A.at(cx, 0, cz); haus(A, L.th.stil, w, t, { fl, schild, seed: i + 3 }); A.end(); L.lights.push([cx, 2.4, cz + t / 2 + 1, L.th.licht, 3.5, 0]); }); for (const [k, x, y, ...a] of O.deko) if (P[k] || TEILE[k]) (P[k] || TEILE[k])(A, x * C, y * C, ...a); else if (k === 'burg') burg(A, x * C, y * C); }; }
function burg(A, x, z) { A.at(x, 0, z); const s = '#d8c8ac', r = '#b8503a'; A.box('stone', 20, 5.5, 3, 0, 2.7, -2, s, 0, 0, 0, 0.35); A.box('stone', 20.6, 0.4, 3.4, 0, 5.5, -2, '#b8a88c'); for (let i = 0; i < 14; i++) A.box('stone', 0.8, 0.8, 0.6, -9.6 + i * 1.48, 6.0, -0.6, s); for (const k of [-9.5, -4.2, 4.2, 9.5]) { const h = Math.abs(k) > 5 ? 8.5 : 7.4; A.cyl('stone', 1.6, 1.5, h, k, h / 2, -1.2, s, 14); A.cyl('stone', 1.8, 1.8, 0.5, k, h, -1.2, '#b8a88c', 14); A.cone('roof', 1.95, 3.0, k, h + 1.7, -1.2, r, 14); A.box('glut', 0.5, 1.0, 0.1, k, h * 0.62, 0.36, '#ffd890'); A.cyl('metall', 0.03, 0.03, 1.2, k, h + 3.7, -1.2, '#5a5040', 5); A.box('stoff', 0.8, 0.45, 0.03, k + 0.42, h + 4.0, -1.2, '#e8b83a'); } A.box('wood', 2.6, 3.6, 0.3, 0, 1.8, -0.45, '#6a4028'); A.tor('stone', 1.6, 0.3, 0, 3.0, -0.4, '#b8a88c', 0, 0, 16, Math.PI); for (const k of [-2.4, 2.4]) { A.box('stoff', 1.2, 3.0, 0.05, k, 3.4, -0.42, '#8a2f3a'); A.box('gold', 1.3, 0.1, 0.1, k, 4.9, -0.42, '#d8a840'); } A.end(); }
