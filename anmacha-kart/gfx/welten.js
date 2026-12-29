/* Kart Rush: Welten. Jede Strecke bekommt Himmel, Licht, Boden, Belag, Banden, Pflanzen und eigene Wahrzeichen (wahrzeichen.js). */
import * as T from 'three';
import { Bau, bauMat } from './bau.js';
import { pflanze, blattMat, zufall, uWind } from './natur.js';
import { gelaende, bodenNetz, baueStrecke, tex, texWarten, uZeit, luecke } from './strecke.js';
import { baueHimmel, umgebung } from './himmel.js';
import { ladeFahrer } from './fahrer.js';
import { weniger, wenigerK } from './lod.js';
import { ZIEL, ZIEL_ASSETS } from './wahrzeichen.js';
const url = p => new URL('../assets/' + p, import.meta.url).href, C = c => new T.Color(c), PI2 = Math.PI * 2;
export const leinwand = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
/* ================================================================ Einstellungen je Strecke */
const GRUEN = ['#4c8f2c', '#5fa334', '#3f7f2a', '#77ad3a'];
const laub = (f, a = 1, s = [0.8, 1.5]) => GRUEN.map((c, i) => ['laub', [f && f[i % f.length] || c, i + 1, i % 2], a / 4, s]);
const tannen = (f = '#2f6a34', schnee = 0, a = 1, s = [0.8, 1.7]) => [1, 2].map(i => ['tanne', [f, i, schnee], a / 2, s]);
const palmen = (a = 1, s = [0.8, 1.35]) => [1, 2].map(i => ['palme', ['#5da03a', i], a / 2, s]);
const TAG = { sonneStaerke: 3.3, umgebung: 0.85, richtung: [0.55, 0.62, 0.42], belichtung: 1.0 };
const ABEND = { sonneStaerke: 3.4, umgebung: 0.8, richtung: [0.62, 0.26, 0.5], belichtung: 1.04 };
const NACHT = { nacht: 1, sonneStaerke: 0.9, umgebung: 0.95, richtung: [-0.4, 0.7, 0.35], belichtung: 1.15, sterne: 1, wolken: 0.3, wolkeHell: '#6a6e98', wolkeDunkel: '#2c2a4c' };
export const WELT = {
  wiese: { ...TAG, boden: ['#5b9a32', '#7fb440'], huegel: 16, berge: 95, gipfel: 74, belag: 'asphalt', bande: 'beton', baeume: laub(0, 0.8).concat(tannen('#2f6e36', 0, 0.3)), dichte: 520, blumen: ['#ff5a7a', '#ffd23a', '#ffffff', '#c06aff'], ziele: ['funkturm', 'windraeder', 'ballons', 'felsen', 'zeppelin'] },
  strand: { ...TAG, richtung: [0.4, 0.7, -0.45], boden: ['#7fb648', '#a7c95a'], ufer: '#f1dda2', bodenTex: 'sand', insel: true, wasser: '#0fa6c8', huegel: 7, belag: 'asphalt', bande: 'planke', bahn: { schulter: '#ecd69a', schulterTex: 'sand' }, baeume: palmen(1), dichte: 260, blumen: ['#ff6aa0', '#ffb03a'], ziele: ['schirme', 'segelboote', 'leuchtturm', 'strandhaeuser', 'moewen', 'felsen'] },
  gruft: { ...NACHT, boden: ['#2f3a32', '#3a3648'], fels: '#5a5668', bodenTex: 'wald', huegel: 14, berge: 60, belag: 'pflaster', bahn: { farbe: '#6a6680' }, bande: 'stein', stein: '#8a86a0', baeume: [['kulisse', ['gruselbaum'], 0.5, [7, 13]], ['kulisse', ['kahl1'], 0.5, [7, 12]]], dichte: 230, laternen: '#8affc8', ziele: ['graeber', 'spukhaeuser', 'kuerbisse', 'fledermaeuse', 'irrlichter', 'mondgross'] },
  fantasia: { ...TAG, belichtung: 0.86, hell: 0.45, boden: ['#3fae58', '#66c45e'], huegel: 14, berge: 60, belag: 'platten', bahn: { farbe: '#8a5cc0', linie: '#fff0b0' }, bande: 'weich', weich2: '#fff6fb', curb: ['#ff6ac8', '#ffffff'], baeume: [['laub', ['#ff8ac8', 1, 0], 0.3, [0.8, 1.4]], ['laub', ['#8ad8ff', 2, 1], 0.2, [0.8, 1.4]], ['laub', ['#8ae07a', 3, 0], 0.4, [0.8, 1.5]], ['laub', ['#ffd86a', 4, 1], 0.2, [0.8, 1.3]]], dichte: 330, blumen: ['#ff6ac8', '#ffd24a', '#8ad8ff'], ziele: ['schloss', 'riesenrad', 'achterbahn', 'ballons', 'regenbogen'] },
  neon: { bruecken: 1, ...NACHT, sterne: 0.35, wolken: 0.5, wolkeHell: '#7a3aa0', wolkeDunkel: '#241048', boden: ['#22242e', '#2a2c38'], bodenTex: 'asphalt', huegel: 0, belag: 'nacht', bahn: { farbe: '#4a4c5c' }, bande: 'neon', laternen: '#66e8ff', dichte: 0, ziele: ['stadtnacht', 'leuchtreklame', 'fliegeautos', 'scheinwerfer'] },
  vulkan: { ...ABEND, hell: 1.5, wolkeHell: '#7a4a40', wolkeDunkel: '#2a1412', richtung: [-0.5, 0.35, -0.5], sonneStaerke: 2.4, boden: ['#3a2c2a', '#4a342c'], fels: '#5a4038', bodenTex: 'fels', glut: '#ff4a10', huegel: 26, berge: 120, lavasee: 1, insel: 60, ufer: '#2a2020', belag: 'basalt', bahn: { farbe: '#4c4444', linie: '#ffb050' }, bande: 'beton', bandenFarbe: ['#ff6a1a', '#2a2426'], baeume: [['kulisse', ['kahl2'], 1, [6, 11]]], dichte: 120, funken: '#ff8a2a', ziele: ['vulkan', 'basaltsaeulen', 'felsen'] },
  eis: { ...TAG, belichtung: 0.74, hell: 0.35, sonneStaerke: 2.6, richtung: [0.5, 0.42, 0.55], aurora: 0.35, boden: ['#b8d2ea', '#dcebf8'], fels: '#8aa4c0', bodenTex: 'schnee', huegel: 18, berge: 130, gipfel: 10, belag: 'eis', bahn: { farbe: '#7fb2dc', schulter: '#e6f2fc', schulterTex: 'schnee', linie: '#ffffff' }, bande: 'beton', bandenFarbe: ['#3aa8ff', '#ffffff'], curb: ['#3aa8ff', '#ffffff'], baeume: tannen('#3a6a58', 1, 1), dichte: 420, schnee: 1, ziele: ['eiskristalle', 'schneehaeuser', 'eisberge', 'iglus'] },
  dschungel: { ...TAG, richtung: [0.3, 0.8, 0.3], sonneStaerke: 3.2, boden: ['#3f7a2a', '#5a8a30'], bodenTex: 'wald', huegel: 22, berge: 90, belag: 'erde', bahn: { farbe: '#a07a52', schulter: '#6a7a3a', schulterTex: 'wald' }, bande: 'holz', baeume: palmen(0.45, [0.9, 1.6]).concat(laub(['#3a7a24', '#4d8f2a', '#2f6a22', '#5a9a2e'], 0.55, [1.1, 2.0])), dichte: 620, unterholz: 1, ziele: ['tempel', 'wasserfall', 'felsen', 'voegel'] },
  kosmos: { ...NACHT, sterne: 1.4, wolken: 0, nebel: 0.9, wolkeHell: '#7a3aff', wolkeDunkel: '#0a6aa0', himmelswelt: 1, boden: ['#2a2f52', '#343a66'], belag: 'neon', bahn: { farbe: '#3a3470', neon: '#40e8ff', neon2: '#c04aff' }, bande: 'glas', unterbau: '#2c3158', unterbau2: '#3a4070', dichte: 0, ziele: ['planeten', 'asteroiden', 'raumstation', 'ringtore'] },
  wueste: { ...TAG, richtung: [0.6, 0.5, -0.35], sonneStaerke: 3.7, boden: ['#d99a58', '#e8b070'], fels: '#c07040', bodenTex: 'sand', huegel: 9, canyon: 24, berge: 60, belag: 'asphalt', bahn: { farbe: '#8a7a6c', linie: '#ffcf4a', schulter: '#dda66a', schulterTex: 'sand' }, bande: 'planke', baeume: [['kulisse', ['kaktus1'], 0.6, [4, 8]], ['kulisse', ['kaktus2'], 0.2, [3, 6]], ['kulisse', ['wuestenfels'], 0.3, [1.5, 4]]], dichte: 260, ziele: ['tafelberge', 'felsboegen', 'wuestendorf', 'geier'] },
  regenbogen: { ...NACHT, sterne: 0.9, nebel: 0.55, wolkeHell: '#ff6ac8', wolkeDunkel: '#5a6aff', wolken: 0, himmelswelt: 1, boden: ['#5a4a9a', '#7a5ab8'], belag: 'regenbogen', bahn: { farbe: '#ffffff', neon: '#ffffff', neon2: '#ffe08a' }, bande: 'glas', unterbau: '#5a4a9a', unterbau2: '#8a5ac0', kante: '#ffb0f0', dichte: 0, ziele: ['wolkenmeer', 'regenbogen', 'sterne', 'inseln', 'ballons'] },
  herzportal: { ...ABEND, hell: 0.5, boden: ['#7a5ab0', '#9a6ac0'], huegel: 14, berge: 70, wolkeHell: '#ffd8f0', wolkeDunkel: '#b07ad0', sterne: 0.3, belag: 'platten', bahn: { farbe: '#7e78a8', linie: '#ffe0f8' }, bande: 'neon', baeume: [['kulisse', ['uraltrosa'], 0.35, [8, 15]], ['laub', ['#ff9ad8', 1, 0], 0.4, [0.8, 1.4]], ['laub', ['#c89aff', 2, 1], 0.3, [0.8, 1.4]]], dichte: 320, blumen: ['#ff8ad8', '#ffffff'], laternen: '#ff9ae8', ziele: ['herzen', 'schloss', 'kristalltuerme', 'ballons'] },
  kristallsturm: { ...ABEND, richtung: [0.4, 0.45, -0.5], aurora: 0.9, boden: ['#6a86b0', '#8aa4d0'], fels: '#5a6a94', bodenTex: 'schnee', huegel: 20, berge: 130, gipfel: 40, belag: 'eis', bahn: { farbe: '#7a92bc', schulter: '#8aa6d4', schulterTex: 'schnee' }, bande: 'neon', baeume: tannen('#3a5a78', 0.7, 1), dichte: 260, schnee: 0.6, ziele: ['eiskristalle', 'kristalltuerme', 'eisberge'] },
  monsterfreunde: { ...TAG, boden: ['#74b846', '#94c950'], huegel: 18, berge: 60, belag: 'erde', bahn: { farbe: '#a87c4c', schulter: '#84b850', schulterTex: 'gras' }, bande: 'holz', baeume: laub(['#5aa83a', '#8ac04a', '#4a9a3a', '#a8c84a'], 0.6).concat([['kulisse', ['pilz'], 0.4, [3, 9]]]), dichte: 460, blumen: ['#ff7a5a', '#ffe05a', '#ffffff'], ziele: ['pilzhaeuser', 'riesenpilze', 'ballons', 'felsen'] },
  ahnenruinen: { ...ABEND, belichtung: 0.86, hell: 0.4, richtung: [0.55, 0.4, 0.4], boden: ['#6a7a4a', '#8a8a5a'], fels: '#8a7e6a', bodenTex: 'wald', huegel: 16, berge: 80, belag: 'platten', bahn: { farbe: '#94866c', linien: 0 }, bande: 'stein', stein: '#d0c4a8', baeume: laub(['#5a7a34', '#6a8a3a', '#4a6a2c', '#7a8a3a'], 0.7), dichte: 330, unterholz: 1, ziele: ['tempel', 'saeulen', 'uraltbaeume', 'felsen'] },
  drachenflug: { ...TAG, richtung: [-0.5, 0.5, 0.5], boden: ['#62945a', '#86ac62'], fels: '#7c7a84', huegel: 26, berge: 170, gipfel: 95, belag: 'platten', bahn: { farbe: '#8a86a0' }, bande: 'stein', stein: '#b0b0bc', baeume: tannen('#35684a', 0, 0.8).concat(laub(0, 0.3)), dichte: 460, ziele: ['drache', 'burgtuerme', 'wasserfall', 'felsen'] },
  splitterwelten: { ...ABEND, sterne: 0.6, nebel: 0.5, wolkeHell: '#ff9a5a', wolkeDunkel: '#8a4ad0', wolken: 0.35, himmelswelt: 1, boden: ['#5a3a7a', '#7a4a8a'], belag: 'neon', bahn: { farbe: '#4a3a68', neon: '#ffa03a', neon2: '#8af0ff' }, bande: 'neon', unterbau: '#4a3460', unterbau2: '#6a4a80', dichte: 0, ziele: ['wolkenmeer', 'inseln', 'splitter'] },
  farbeninsel: { ...TAG, belichtung: 0.8, hell: 0.45, richtung: [-0.4, 0.7, 0.4], boden: ['#74c85a', '#a0d86a'], ufer: '#ffe8b8', bodenTex: 'sand', insel: true, wasser: '#16b8c8', huegel: 10, belag: 'platten', bahn: { farbe: '#e8b8a8', schulter: '#ffe4b0', schulterTex: 'sand' }, bande: 'weich', curb: ['#ff8ac0', '#fff4c8'], baeume: palmen(0.7).concat([['laub', ['#ff9ac8', 1, 1], 0.15, [0.7, 1.1]], ['laub', ['#ffd86a', 2, 1], 0.15, [0.7, 1.1]]]), dichte: 300, blumen: ['#ff7ab8', '#ffd24a', '#6ad8ff', '#ff8a4a'], ziele: ['bunthaeuser', 'segelboote', 'ballons', 'schirme', 'moewen'] },
  zotik: { ...TAG, richtung: [0.5, 0.45, 0.4], boden: ['#4a8a34', '#6a9a3a'], bodenTex: 'wald', huegel: 20, berge: 100, belag: 'erde', bahn: { farbe: '#a8845a', schulter: '#6a8a40', schulterTex: 'gras' }, bande: 'holz', baeume: laub(['#4a8a2a', '#63a033', '#3a7a28', '#d89a34'], 0.6, [1, 1.9]).concat(tannen('#2a5f34', 0, 0.35)), dichte: 680, unterholz: 1, blumen: ['#ff8a3a', '#ffffff', '#8a6aff'], laternen: '#ffb84a', ziele: ['fachwerk', 'elfen', 'riesenpilze', 'burgtuerme', 'gluehwuermchen'] },
  taschi: { ...ABEND, richtung: [0.65, 0.16, 0.45], sterne: 0.5, sonneStaerke: 3, boden: ['#5a8040', '#7a9048'], huegel: 20, berge: 110, wolkeHell: '#ffc09a', wolkeDunkel: '#7a4a90', belag: 'pflaster', bahn: { farbe: '#8a7e94' }, bande: 'holz', baeume: laub(['#c86a3a', '#d89a3a', '#8a8a34', '#b84a34'], 0.8).concat([['kulisse', ['uralt'], 0.2, [8, 14]]]), dichte: 460, laternen: '#ffc84a', ziele: ['lampions', 'pilzhaeuser', 'fachwerk', 'gluehwuermchen', 'taschis'] },
  aeru: { ...ABEND, richtung: [0.5, 0.3, -0.5], sterne: 0.6, wolken: 0.4, wolkeHell: '#ffd0e0', wolkeDunkel: '#6a7ac8', himmelswelt: 1, boden: ['#5a8ac0', '#7aa0d8'], belag: 'platten', bahn: { farbe: '#a89ad0', linie: '#ffe08a' }, bande: 'glas', kante: '#ffe08a', unterbau: '#6a6aa0', unterbau2: '#8a84b8', dichte: 0, ziele: ['wolkenmeer', 'inseln', 'drache', 'sterne'] },
  bunte: { ...TAG, belichtung: 0.86, richtung: [0.45, 0.65, 0.45], boden: ['#66bc48', '#8cd05a'], ufer: '#ffe6a8', bodenTex: 'gras', insel: true, wasser: '#18aed0', huegel: 9, belag: 'holz', bahn: { farbe: '#d8a870', schulter: '#e8c890', schulterTex: 'sand' }, bande: 'planke', curb: ['#ff5a8a', '#ffe14a'], baeume: palmen(0.5).concat(laub(0, 0.4, [0.7, 1.2])), dichte: 280, blumen: ['#ff5a8a', '#ffd24a', '#4ac8ff'], ziele: ['leuchtturm', 'hafen', 'bunthaeuser', 'segelboote', 'seifenblasen', 'moewen'] },
  leuchtfeuer: { ...ABEND, richtung: [0.75, 0.14, 0.35], sonneStaerke: 3.2, boden: ['#8a9a58', '#b0a868'], ufer: '#ecd0a0', bodenTex: 'sand', insel: true, wasser: '#2a7a98', huegel: 12, wolkeHell: '#ffc89a', wolkeDunkel: '#8a6a90', belag: 'asphalt', bahn: { farbe: '#74727a', schulter: '#dcc090', schulterTex: 'sand' }, bande: 'planke', baeume: [['busch', ['#8a9a4a', 1], 0.6, [1.4, 2.6]], ['gras', ['#c8b468', 1], 0.4, [1.6, 2.6]]], dichte: 420, laternen: '#ffd890', ziele: ['leuchtturm', 'schirme', 'strandhaeuser', 'segelboote', 'moewen'] },
  sonnenhof: { ...TAG, richtung: [0.55, 0.55, -0.4], boden: ['#86b440', '#a8c24a'], huegel: 13, berge: 45, belag: 'erde', bahn: { farbe: '#b8905e', schulter: '#9aae4a', schulterTex: 'gras' }, bande: 'holz', holz: '#f0e8d8', holz2: '#e4dac6', baeume: laub(0, 1), dichte: 230, blumen: ['#ffffff', '#ff5a4a', '#ffd24a'], ziele: ['kornfelder', 'sonnenblumen', 'windmuehle', 'scheunen', 'heuballen', 'ballons'] },
  ricopoly: { bruecken: 1, ...NACHT, sterne: 0.4, boden: ['#2c2e38', '#343640'], bodenTex: 'platten', huegel: 0, belag: 'nacht', bahn: { farbe: '#54545e', linie: '#ffd24a' }, bande: 'beton', bandenFarbe: ['#ffd24a', '#22242c'], laternen: '#ffcf80', dichte: 0, ziele: ['stadtnacht', 'leuchtreklame', 'scheinwerfer', 'verkehr'] },
  wolken: { ...TAG, belichtung: 0.7, hell: 0.4, richtung: [0.4, 0.6, 0.5], wolken: 0.55, himmelswelt: 1, boden: ['#f0f6ff', '#dce8ff'], belag: 'wolke', bahn: { farbe: '#cfe0ff', neon: '#ffffff', neon2: '#ffd24a', linie: '#ff9ad0' }, bande: 'weich', bandenFarbe: ['#ff9ad0', '#ffd24a'], curb: ['#ffd24a', '#ffffff'], kante: '#ffd24a', unterbau: '#c8d8f8', unterbau2: '#e0eaff', dichte: 0, ziele: ['wolkenmeer', 'inseln', 'ballons', 'regenbogen', 'zeppelin'] },
  huepf: { ...TAG, richtung: [0.5, 0.6, 0.35], boden: ['#62b03c', '#82c04a'], bodenTex: 'gras', huegel: 4, belag: 'asphalt', bande: 'beton', bandenFarbe: ['#ff4a4a', '#ffffff'], baeume: laub(0, 1, [0.7, 1.1]), dichte: 170, ziele: ['stadttag', 'verkehr', 'ballons', 'zeppelin'] },
  omamarkt: { ...TAG, belichtung: 0.9, richtung: [0.5, 0.5, 0.45], boden: ['#a89c84', '#b8ac94'], bodenTex: 'pflaster', huegel: 3, berge: 45, belag: 'pflaster', bahn: { farbe: '#a09488' }, bande: 'stein', stein: '#c8bca4', baeume: laub(0, 1, [0.7, 1.1]), dichte: 110, blumen: ['#ff5a6a', '#ffd24a'], laternen: '#ffe8b0', ziele: ['fachwerkstadt', 'marktstaende', 'brunnen', 'wimpel'] },
  omapark: { ...TAG, belichtung: 0.92, boden: ['#5aa838', '#7cbc48'], huegel: 9, berge: 40, belag: 'sand', bahn: { farbe: '#d8bf94', schulter: '#74b044', schulterTex: 'gras' }, bande: 'holz', baeume: laub(0, 1, [0.9, 1.6]), dichte: 430, blumen: ['#ff5a8a', '#ffd24a', '#b06aff', '#ffffff', '#ff8a3a'], laternen: '#fff0c8', ziele: ['pavillon', 'brunnen', 'seerosen', 'ballons'] },
  omamall: { bruecken: 1, ...ABEND, richtung: [0.4, 0.4, 0.5], boden: ['#cfc6d8', '#ded6e6'], bodenTex: 'platten', huegel: 0, belag: 'platten', bahn: { farbe: '#c4bad4', linie: '#ff2d95' }, bande: 'neon', curb: ['#ff2d95', '#ffffff'], baeume: palmen(1, [0.7, 0.95]), dichte: 60, laternen: '#ffd8f8', ziele: ['stadttag', 'leuchtreklame', 'brunnen', 'wimpel'] },
  omastrand: { ...ABEND, richtung: [0.7, 0.18, -0.45], boden: ['#9aac58', '#c0b468'], ufer: '#f4d8a0', bodenTex: 'sand', insel: true, wasser: '#2a8ab0', huegel: 7, wolkeHell: '#ffd0a0', wolkeDunkel: '#b07a90', belag: 'platten', bahn: { farbe: '#c0ac94', schulter: '#ecd09a', schulterTex: 'sand' }, bande: 'planke', baeume: palmen(1), dichte: 250, laternen: '#ffe0a8', ziele: ['schirme', 'strandhaeuser', 'segelboote', 'riesenrad', 'moewen'] },
  omaxmas: { ...NACHT, hell: 1.3, sterne: 0.8, wolken: 0.35, sonneStaerke: 1.3, boden: ['#dfe8f8', '#f2f6ff'], bodenTex: 'schnee', huegel: 8, berge: 70, gipfel: 0, belag: 'pflaster', bahn: { farbe: '#8c94ac', schulter: '#e8effc', schulterTex: 'schnee' }, bande: 'stein', stein: '#b0b0c0', baeume: tannen('#2f5f48', 0.8, 1), dichte: 330, schnee: 1, laternen: '#ffcf80', ziele: ['weihnachtsdorf', 'weihnachtsbaeume', 'marktstaende', 'lichterketten', 'schneemaenner'] },
  omagrusel: { ...NACHT, boden: ['#3a3650', '#443a58'], bodenTex: 'wald', huegel: 10, berge: 50, belag: 'pflaster', bahn: { farbe: '#6e6684' }, bande: 'stein', stein: '#807a98', baeume: [['kulisse', ['gruselbaum'], 0.5, [7, 13]], ['kulisse', ['kahl2'], 0.5, [6, 11]]], dichte: 220, laternen: '#ff9a3a', ziele: ['spukhaeuser', 'kuerbisse', 'graeber', 'fledermaeuse', 'mondgross', 'irrlichter'] },
  // Neu: Schauplätze aus RicoReWi World
  futurecity: { bruecken: 1, ...NACHT, sterne: 0.5, wolken: 0.45, wolkeHell: '#ff6ab0', wolkeDunkel: '#2a1a5a', boden: ['#20263a', '#2a3048'], bodenTex: 'platten', huegel: 0, belag: 'neon', bahn: { farbe: '#4a5270', neon: '#29e6ff', neon2: '#ff3ad0', tex: 'platten', normal: 0.25, rau: 0.25, glut: 0.8 }, bande: 'neon', laternen: '#9af0ff', dichte: 0, ziele: ['zukunftsstadt', 'hologramme', 'fliegeautos', 'ringtore', 'scheinwerfer'] },
  sunsetdrive: { ...ABEND, richtung: [0.7, 0.15, 0.4], sterne: 0.25, sonneGr: 3.4, sonneStaerke: 3.3, boden: ['#6a9a4a', '#8aa852'], ufer: '#f6d0a0', bodenTex: 'gras', insel: true, wasser: '#2a7ab0', huegel: 5, wolkeHell: '#ffb0a0', wolkeDunkel: '#a04a98', belag: 'nacht', bahn: { farbe: '#5e5868', linie: '#ffe08a', nass: 0.6, schulter: '#e8c8a0', schulterTex: 'platten' }, bande: 'beton', bandenFarbe: ['#ff5aa8', '#3ad8e8'], baeume: palmen(1, [0.9, 1.4]), dichte: 210, palmenallee: 1, laternen: '#ffd0a0', ziele: ['strandhotels', 'leuchtreklame', 'segelboote', 'verkehr', 'moewen'] },
  regenbogenviertel: { ...TAG, richtung: [0.45, 0.55, 0.45], boden: ['#5fae3e', '#86c04c'], huegel: 6, belag: 'asphalt', bahn: { farbe: '#6e6e78' }, bande: 'beton', bandenFarbe: ['#ff3a5a', '#ffb01e'], curb: ['#ff3ac0', '#3ad0ff'], baeume: laub(['#5aa838', '#ff9ad0', '#6cb044', '#ffd86a'], 1, [0.7, 1.15]), dichte: 190, blumen: ['#ff5a8a', '#ffd24a', '#4ac8ff', '#b06aff'], laternen: '#ffffff', ziele: ['bunthaeuser', 'wimpel', 'regenbogen', 'ballons', 'festwagen', 'riesenrad'] }
};
WELT['arena-funk'] = { ...WELT.wiese, dichte: 260, ziele: ['funkturm', 'ballons', 'zeppelin'] };
WELT['arena-neon'] = { ...WELT.neon };
WELT['arena-sand'] = { ...WELT.strand, dichte: 160 };
WELT['arena-eis'] = { ...WELT.eis, dichte: 220 };
WELT['arena-lava'] = { ...WELT.vulkan };
/* ================================================================ Kulissen laden */
const KC = new Map();
export function kulisse(id) {
  if (!KC.has(id)) KC.set(id, ladeFahrer(url('kulissen/' + id + '.kfh')).then(d => {
    let g = d.geo.clone(); const auto = id.startsWith('auto'); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g = weniger(g, 5200);
    const m = new T.MeshStandardMaterial({ map: d.map, roughness: auto || id === 'boot' ? 0.32 : 0.85, metalness: auto ? 0.35 : 0, alphaTest: d.alpha ? 0.45 : 0, side: d.alpha ? T.DoubleSide : T.FrontSide, envMapIntensity: 0.9 });
    return { geo: g, mat: m, box: d.box };
  }));
  return KC.get(id);
}
/* ================================================================ Weltaufbau */
let publikum = null;
export async function baueWelt(renderer, tr, Q) {
  const d = tr.def, B = Object.assign({}, WELT[d.id] || WELT[d.world] || WELT.wiese), R = zufall([...d.id].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5)), w = new T.Group(), anim = [];
  if (d.mirror) B.richtung = [-B.richtung[0], B.richtung[1], B.richtung[2]];
  const ids = new Set(); (B.baeume || []).forEach(b => { if (b[0] === 'kulisse') ids.add(b[1][0]); }); B.ziele.forEach(z => (ZIEL_ASSETS[z] || []).forEach(i => ids.add(i))); if (B.unterholz) ids.add('farn'); const K = {};
  await Promise.all([...ids].map(async i => { try { K[i] = await kulisse(i); } catch (e) { console.warn('Kulisse fehlt', i); } }));
  if (!publikum) publikum = new T.TextureLoader().loadAsync(url('bilder/publikum.webp')).then(t => { t.colorSpace = T.SRGBColorSpace; return t; }).catch(() => null); const pub = await publikum;
  const st = {}; tr.at(0, 0, st); B.flach = [[st.x, st.z, 46]];
  const F = gelaende(tr, B), sonne = new T.Vector3(...B.richtung).normalize(), sk = d.sky;
  const himmel = baueHimmel({ oben: sk[0], mitte: sk[1], horizont: sk[2], boden: B.himmelswelt ? sk[1] : C(d.fog).lerp(C(B.boden[0]), 0.35), sonne: B.nacht ? '#cfe0ff' : (d.light && d.light[2]) || '#fff2d0', richtung: sonne, wolken: B.wolken, wolkeHell: B.wolkeHell, wolkeDunkel: B.wolkeDunkel, sterne: B.sterne, aurora: B.aurora, nebel: B.nebel, sonneGr: B.nacht ? 1.4 : B.sonneGr }, tex('rauschen', 0)); w.add(himmel);
  const env = umgebung(renderer, himmel), E = baueStrecke(w, tr, B, F); if (!B.himmelswelt) w.add(bodenNetz(F, B, d));
  const A = werkzeug({ w, tr, B, F, R, K, Q, anim, d, sonne, E });
  if (B.insel && !B.lavasee) A.wasser(B.wasser, -0.9); if (B.lavasee) A.lava(-1.4);
  A.start(pub); A.tafeln(); A.pfeile(); if (B.laternen) A.laternen(B.laternen);
  for (const z of B.ziele) try { if (ZIEL[z]) ZIEL[z](A); } catch (e) { console.warn('Wahrzeichen', z, e); }
  if (!B.himmelswelt) {
    if (B.dichte) A.wald(B.baeume, B.dichte * [0.5, 0.9, 1.6, 2][Q]); if (B.blumen) A.bluete(B.blumen, [120, 260, 520, 700][Q]);
    if (['gras', 'wald', undefined].includes(B.bodenTex) && B.huegel) A.gras([0, 1500, 5200, 8000][Q]); if (B.unterholz) A.unterholz([60, 200, 420, 600][Q]); if (B.palmenallee) A.allee();
  }
  if (B.schnee) A.niederschlag('#ffffff', 900 * B.schnee, 0.16, -3); if (B.funken) A.niederschlag(B.funken, 260, 0.2, 2.4, 1);
  A.fertig(); await Promise.race([texWarten(), new Promise(r => setTimeout(r, 9000))]);
  const fr = d.fogR || [200, 800], fog = new T.Fog(C(d.fog).lerp(C(sk[2]), 0.35), fr[0] * (B.himmelswelt ? 1.6 : 1), Math.max(fr[1], 480) * (B.nacht ? 1.15 : 1.35));
  return {
    gruppe: w, himmel, env, fog, B, F, sonne, uP: A.uP, ampel: A.ampel,
    anim(t, dt) { uZeit.value = t; uWind.value = t; himmel.userData.u.uT.value = t; for (const f of anim) f(t, dt); },
    weg() { w.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) for (const k of ['map', 'emissiveMap']) if (m[k] && m[k].isCanvasTexture) m[k].dispose(); }); env.dispose(); }
  };
}
/* ================================================================ Werkzeugkasten */
let glanz = null;
export const glanzTex = () => glanz || (glanz = leinwand(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(0.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }));
const SCHRIFT = '"Fredoka", "Trebuchet MS", sans-serif';
export const passend = (g, s, breite, z, stil = '900') => { do { g.font = `${stil} ${z}px ${SCHRIFT}`; z -= 2; } while (g.measureText(s).width > breite && z > 14); };
function werkzeug(A) {
  const { w, tr, B, F, R, K, Q, d } = A, q = new T.Quaternion(), e = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), lichter = [], pfuetzen = [];
  A.bau = new Bau(); A.uP = { value: 700 }; A.belegt = []; A.ra = (a, b) => a + R() * (b - a); A.pick = l => l[Math.floor(R() * l.length)]; A.y = i => tr.height(i);
  const mat4 = A.mat4 = (x, y, z, s, ry, rx, rz) => new T.Matrix4().compose(V.set(x, y, z), q.setFromEuler(e.set(rx || 0, ry || 0, rz || 0, 'YXZ')), Array.isArray(s) ? S.set(...s) : S.setScalar(s));
  A.rampe = i => tr.ramps.some(r => Math.abs(r - i) < 4);
  A.frei = (x, z, r) => !A.belegt.some(b => (b[0] - x) ** 2 + (b[1] - z) ** 2 < (b[2] + r) ** 2);
  // Kopien in Sichtblöcke aufteilen (nur Sichtbares wird gezeichnet)
  A.kopien = (geo, mat, list, o = {}) => {
    if (!list.length) return; if (geo.index && !geo.attributes.weich && geo.index.count / 3 * list.length > [60e3, 110e3, 220e3, 340e3][Q]) geo = wenigerK(geo, Math.max(420, [60e3, 110e3, 220e3, 340e3][Q] / list.length)); const bl = new Map(), G0 = o.block || 260;
    for (const m of list) { const k = Math.floor(m.elements[12] / G0) + ':' + Math.floor(m.elements[14] / G0); if (!bl.has(k)) bl.set(k, []); bl.get(k).push(m); }
    for (const l of bl.values()) { const im = new T.InstancedMesh(geo, mat, l.length); l.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = o.wirft !== false; im.receiveShadow = o.faengt !== false; im.computeBoundingSphere(); w.add(im); }
  };
  A.setze = (id, list, o) => { if (K[id]) A.kopien(K[id].geo, K[id].mat, list, o); };
  A.streu = (n, min, max, f, o = {}) => {
    let k = 0, v = 0; const nah = o.nah == null ? 0.55 : o.nah;
    while (k < n && v++ < n * 14) {
      let x, z; if (R() < nah) { const i = Math.floor(R() * tr.N), s = R() < 0.5 ? -1 : 1, t = tr.wallD + min + (max - min) * R() ** 1.6; x = tr.P[i * 2] + tr.Nm[i * 2] * s * t; z = tr.P[i * 2 + 1] + tr.Nm[i * 2 + 1] * s * t; } else { x = F.x0 + R() * (F.x1 - F.x0); z = F.z0 + R() * (F.z1 - F.z0); }
      if (!F.innen(x, z)) continue; const fr = F.frei(x, z); if (fr < min || fr > max) continue; const y = F.h(x, z); if (B.insel && y < -0.1) continue; if (!A.frei(x, z, o.r || 0)) continue; f(x, y, z, fr); k++;
    }
  };
  A.platz = (r, min, max, versuche = 60) => {
    for (let v = 0; v < versuche; v++) {
      const i = Math.floor(R() * tr.N), s = R() < 0.5 ? -1 : 1, t = tr.wallD + min + r + R() * (max - min), x = tr.P[i * 2] + tr.Nm[i * 2] * s * t, z = tr.P[i * 2 + 1] + tr.Nm[i * 2 + 1] * s * t;
      if (!F.innen(x, z) || F.frei(x, z) < min + r * 0.8 || !A.frei(x, z, r)) continue; const y = F.h(x, z); if (B.insel && y < -0.2) continue;
      A.belegt.push([x, z, r]); return { x, y, z, i, s, ry: Math.atan2(tr.P[i * 2] - x, tr.P[i * 2 + 1] - z) };
    } return null;
  };
  A.entlang = (schritt, versatz, f, o = {}) => {
    for (const s of [-1, 1]) {
      const lu = luecke(tr, s, tr.wallD + 1), sp = Math.max(1, Math.round(schritt / 3));
      for (let i = (o.ab || 0) + (s < 0 && o.wechsel ? sp >> 1 : 0); i < tr.N; i += sp) {
        if (i < 14 || i > tr.N - 14 || lu(i) || lu((i + 1) % tr.N)) continue; const t = tr.wallD + versatz, x = tr.P[i * 2] + tr.Nm[i * 2] * s * t, z = tr.P[i * 2 + 1] + tr.Nm[i * 2 + 1] * s * t;
        if (F.frei(x, z) < versatz * 0.6 || (o.r && !A.frei(x, z, o.r))) continue;
        f(x, B.himmelswelt ? tr.height(i) : Math.max(F.h(x, z), tr.height(i) - 1.2), z, Math.atan2(-tr.Nm[i * 2] * s, -tr.Nm[i * 2 + 1] * s), i, s);
      }
    }
  };
  A.licht = (x, y, z, c, g = 3) => lichter.push([x, y, z, C(c), g]); A.schein = (x, y, z, c, g = 9) => pfuetzen.push([x, y, z, C(c), g]);
  A.netz = (b, x = 0, y = 0, z = 0, ry = 0) => { const m = new T.Mesh(b.geo(), bauMat()); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; m.userData.eigen = 1; w.add(m); return m; };
  A.wasser = (f, y) => {
    const g = new T.PlaneGeometry(4200, 4200); g.rotateX(-Math.PI / 2); const m = new T.MeshStandardMaterial({ color: f, roughness: 0.07, metalness: 0.12, transparent: true, opacity: 0.9, envMapIntensity: 1.25 }), U = { tN: { value: tex('wasser_n', 0) }, uZeit, tR: { value: tex('rauschen', 0) }, cT: { value: C(f).multiplyScalar(0.35) } };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D tN, tR; uniform float uZeit; uniform vec3 cT;').replace('#include <map_fragment>', 'float rr = texture2D(tR, vW.xz * .0016 + uZeit * .0006).r; diffuseColor.rgb = mix(diffuseColor.rgb, cT, smoothstep(.35, .75, rr) * .7);')
        .replace('#include <normal_fragment_maps>', 'vec3 n1 = texture2D(tN, vW.xz * .045 + vec2(uZeit * .014, uZeit * .009)).xyz * 2. - 1., n2 = texture2D(tN, vW.xz * .013 - vec2(uZeit * .006, -uZeit * .004)).xyz * 2. - 1.; float df = clamp(60. / length(vViewPosition), .12, 1.); vec3 wn = normalize(vec3((n1.x + n2.x) * .34 * df, 1., (n1.y + n2.y) * .34 * df)); normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);');
    }; m.customProgramCacheKey = () => 'wasser'; const n = new T.Mesh(g, m); n.position.set(F.mx, y, F.mz); n.renderOrder = 1; n.userData.eigen = 1; w.add(n);
  };
  A.lava = y => {
    const g = new T.PlaneGeometry(3000, 3000); g.rotateX(-Math.PI / 2);
    const m = new T.ShaderMaterial({ uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uZeit: { value: 0 } }]), fog: true, vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vW = p.xyz; vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}', fragmentShader: '#include <fog_pars_fragment>\nvarying vec3 vW; uniform sampler2D tR; uniform float uZeit; void main(){ vec2 q = vW.xz * .008; float a = texture2D(tR, q + uZeit * .0024).r, b = texture2D(tR, q * 2.6 - uZeit * .0033 + a * .12).g; float k = smoothstep(.36, .62, a * .55 + b * .5); vec3 c = mix(vec3(3.4, 1.25, .16), vec3(1.5, .2, .01), smoothstep(.0, .5, k)); c = mix(c, vec3(.09, .035, .03), smoothstep(.55, 1., k)); gl_FragColor = vec4(c, 1.);\n#include <fog_fragment>\n}' });
    m.uniforms.tR = { value: tex('rauschen', 0) }; m.uniforms.uZeit = uZeit; const n = new T.Mesh(g, m); n.position.set(F.mx, y, F.mz); n.userData.eigen = 1; w.add(n);
  };
  A.wald = (arten, n) => { const L = arten.map(() => []), sum = arten.reduce((a, b) => a + b[2], 0); A.streu(n, 5, 400, (x, y, z) => { let r = R() * sum, k = 0; while (k < arten.length - 1 && (r -= arten[k][2]) > 0) k++; const s = A.ra(...arten[k][3]); L[k].push(mat4(x, y - 0.25, z, [s, s * A.ra(0.9, 1.15), s], R() * PI2)); }, { r: 5, nah: 0.62 }); arten.forEach((a, k) => a[0] === 'kulisse' ? A.setze(a[1][0], L[k]) : A.kopien(pflanze(a[0], ...a[1]), blattMat(), L[k])); };
  const amRand = (min, br, pot = 1) => { const k = Math.floor(R() * tr.N), s = R() < 0.5 ? -1 : 1, t = tr.wallD + min + R() ** pot * br; return [tr.P[k * 2] + tr.Nm[k * 2] * s * t, tr.P[k * 2 + 1] + tr.Nm[k * 2 + 1] * s * t]; };
  A.gras = n => { const l = [[], []]; for (let i = 0; i < n; i++) { const [x, z] = amRand(1.4, 30, 1.8); if (F.frei(x, z) < 1.2) continue; const y = F.h(x, z); if (B.insel && y < -0.1) continue; l[i & 1].push(mat4(x, y - 0.06, z, A.ra(0.8, 1.7), R() * PI2)); } A.kopien(pflanze('gras', B.boden[1], 1), blattMat(), l[0], { block: 130, wirft: false }); A.kopien(pflanze('gras', C(B.boden[0]).offsetHSL(0.015, 0.05, 0.04).getStyle(), 2), blattMat(), l[1], { block: 130, wirft: false }); };
  A.bluete = (fs, n) => fs.forEach(f => { const l = []; for (let k = 0; k < n / fs.length / 7; k++) { const [x, z] = amRand(2.4, 16); for (let m = 0; m < 7; m++) { const X = x + A.ra(-2.2, 2.2), Z = z + A.ra(-2.2, 2.2); if (F.frei(X, Z) < 1.3) continue; const y = F.h(X, Z); if (B.insel && y < 0) continue; l.push(mat4(X, y - 0.05, Z, A.ra(0.9, 1.5), R() * PI2)); } } A.kopien(pflanze('blumen', f), blattMat(), l, { block: 160, wirft: false }); });
  A.unterholz = n => { const l = [[], [], []], o = { wirft: false }; A.streu(n, 2, 26, (x, y, z) => { const k = Math.floor(R() * 3); l[k].push(mat4(x, y - 0.08, z, A.ra(0.7, k === 2 ? 2 : 1.45), R() * 6)); }, { nah: 1 }); A.setze('farn', l[0], o); A.kopien(pflanze('tropen', C(B.boden[0]).offsetHSL(0.02, 0.1, 0.02).getStyle(), 1), blattMat(), l[1], o); A.kopien(pflanze('busch', C(B.boden[0]).offsetHSL(0, 0, -0.03).getStyle(), 1), blattMat(), l[2], o); };
  A.allee = () => { const l = []; A.entlang(17, 3.4, (x, y, z) => l.push(mat4(x, y - 0.3, z, A.ra(1.0, 1.2), R() * 6))); A.kopien(pflanze('palme', '#5da03a', 1), blattMat(), l); };
  /* Start/Ziel: Torbogen mit LED-Band, Ampel, Tribünen mit Publikum */
  A.start = pub => {
    const o = {}; tr.at(0, 0, o); const a = Math.atan2(o.tx, o.tz), y = tr.height(0), W = tr.wallD + 1.6, b = new Bau(), H = 9.6, f = d.wall;
    for (const s of [-1, 1]) {
      for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) b.zyl(0.1, 0.1, H, { x: s * W + dx, y: H / 2, z: dz, c: '#e6ebf4', f: 'chrom', q: 8 });
      for (let k = 0; k < 7; k++) { const u = k % 2 ? 1 : -1, yy = 0.9 + k * 1.35; for (const z of [0.7, -0.7]) b.kante(1.9, 0.06, 0.06, { x: s * W, y: yy, z, rz: 0.8 * u, c: '#aeb6c4', f: 'stahl' }); for (const x of [0.7, -0.7]) b.kante(0.06, 0.06, 1.9, { x: s * W + x, y: yy, rx: 0.8 * u, c: '#aeb6c4', f: 'stahl' }); }
      b.box(2.2, 0.8, 2.2, { x: s * W, y: 0.3, c: f[0], f: 'lack' });
    }
    b.box(W * 2 + 3.4, 2.7, 1.5, { y: H + 0.6, c: '#12141d', f: 'kunst', r: 0.3 }); b.box(W * 2 + 3.6, 0.22, 1.7, { y: H + 2.0, c: f[0], e: 1.3 }); b.box(W * 2 + 3.6, 0.22, 1.7, { y: H - 0.8, c: f[1], e: 0.9 }); b.box(8.4, 1.2, 0.4, { y: H - 1.9, z: -0.55, c: '#22252f', f: 'kunst' });
    for (let i = 0; i < 5; i++) b.zyl(0.42, 0.42, 0.3, { x: (i - 2) * 1.5, y: H - 1.9, z: -0.8, rx: Math.PI / 2, c: '#1a1c24', f: 'kunst', q: 18 }); A.netz(b, o.x, y, o.z, a);
    const lt = leinwand(2048, 160, (g, w2, h) => { g.fillStyle = '#05060d'; g.fillRect(0, 0, w2, h); g.textBaseline = 'middle'; g.textAlign = 'center'; const t = (x, s, c, br, z) => { g.fillStyle = c; passend(g, s, br, z, '900 italic'); g.fillText(s, x, h / 2 + 6); }; t(330, 'KART RUSH', '#ffffff', 600, 118); t(1024, 'WELTENTOUR', '#ff3aa8', 640, 100); t(1710, d.name.toUpperCase(), '#46e6ff', 600, 84); g.fillStyle = 'rgba(0,0,0,.28)'; for (let x = 0; x < w2; x += 6) g.fillRect(x, 0, 1.6, h); for (let z = 0; z < h; z += 6) g.fillRect(0, z, w2, 1.6); });
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(W * 2 + 1.6, 2.1), new T.MeshBasicMaterial({ map: lt, color: C('#ffffff').multiplyScalar(1.5) })); m.position.set(o.x + Math.sin(a) * s * 0.78, y + H + 0.6, o.z + Math.cos(a) * s * 0.78); m.rotation.y = a + (s < 0 ? Math.PI : 0); m.userData.eigen = 1; w.add(m); }
    const am = A.ampel = new T.InstancedMesh(new T.CircleGeometry(0.34, 20), new T.MeshBasicMaterial({ color: 0xffffff }), 5); for (let i = 0; i < 5; i++) { am.setMatrixAt(i, new T.Matrix4().makeTranslation((i - 2) * 1.5, 0, 0)); am.setColorAt(i, C('#200404')); } am.position.set(o.x - Math.sin(a) * 0.98, y + H - 1.9, o.z - Math.cos(a) * 0.98); am.rotation.y = a + Math.PI; am.frustumCulled = false; w.add(am);
    const reihen = 5, len = 26, tb = new Bau(); for (let r = 0; r < reihen; r++) { tb.box(len, 0.5, 1.5, { y: 0.7 + r * 0.85, z: r * 1.35, c: r % 2 ? '#dfe4ee' : '#cfd5e2', f: 'matt' }); tb.box(len, 0.1, 0.6, { y: 1.05 + r * 0.85, z: r * 1.35 + 0.2, c: f[0], f: 'kunst' }); }
    tb.box(len + 0.6, 1.1, 0.3, { y: 0.6, z: -0.85, c: f[0], f: 'lack' }); for (const x of [-len / 2, 0, len / 2]) { tb.zyl(0.16, 0.2, 8.4, { x, y: 4, z: reihen * 1.35 + 0.4, c: '#e6ebf4', f: 'chrom', q: 10 }); tb.box(0.2, 0.2, 7.4, { x, y: 8.0, z: reihen * 1.35 - 3.0, rx: 0.1, c: '#e6ebf4', f: 'chrom' }); }
    for (let i = 0; i < 14; i++) tb.box((len + 1) / 14, 0.18, 7.6, { x: -len / 2 + 0.43 + i * (len + 1) / 14, y: 8.2, z: reihen * 1.35 - 3.1, rx: 0.1, c: f[i % 2], f: 'lack', r: 0.02 }); if (B.himmelswelt) tb.box(len + 1, 1, 9, { y: 0, z: 2.8, c: '#6a7090', f: 'stahl' });
    const tg = tb.geo(), pk = [];
    for (const s of [-1, 1]) for (const f0 of [9, 19, -10]) {
      const p = {}, i0 = ((f0 % tr.N) + tr.N) % tr.N; if (tr.K[i0] > 0.006 || luecke(tr, s, tr.wallD + 5)(i0)) continue; tr.at(f0, s * (tr.wallD + 5.2), p); const yb = tr.height(i0) - 0.4, ry = Math.atan2(tr.Nm[i0 * 2] * s, tr.Nm[i0 * 2 + 1] * s); if (F.frei(p.x + Math.sin(ry) * 7, p.z + Math.cos(ry) * 7) < 8 || !A.frei(p.x, p.z, 0.1)) continue;
      const m = new T.Mesh(tg, bauMat()); m.position.set(p.x, yb, p.z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; w.add(m); A.belegt.push([p.x + Math.sin(ry) * 4, p.z + Math.cos(ry) * 4, 13]);
      for (let r = 0; r < reihen; r++) for (let k = 0; k < 24; k++) { if (R() < 0.1) continue; const lx = -len / 2 + 0.8 + k * (len - 1.6) / 23 + A.ra(-0.12, 0.12), lz = r * 1.35 + 0.1; pk.push([p.x + Math.cos(ry) * lx + Math.sin(ry) * lz, yb + 1.05 + r * 0.85, p.z - Math.sin(ry) * lx + Math.cos(ry) * lz, ry + Math.PI]); }
      if (B.nacht) A.licht(p.x, yb + 7.4, p.z, '#fff0d0', 7);
    }
    if (pub && pk.length) publikumSetzen(pub, pk);
  };
  function publikumSetzen(pub, pk) {
    const g = new T.PlaneGeometry(1.15, 1.5); g.translate(0, 0.72, 0); const m = new T.MeshStandardMaterial({ map: pub, alphaTest: 0.5, roughness: 0.9, side: T.DoubleSide, envMapIntensity: 1.1 });
    m.onBeforeCompile = s => { s.uniforms.uZeit = uZeit; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 wer; uniform float uZeit;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (vec2(wer.x, wer.y) + uv) * vec2(.125, .25);').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hp = max(0., sin(uZeit * (3.4 + fract(wer.z) * 2.6) + wer.z * 6.)); transformed.y += hp * hp * .34; transformed.x += sin(uZeit * 2. + wer.z * 9.) * .05 * uv.y;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(0., .6, .8));'); }; m.customProgramCacheKey = () => 'publikum';
    const im = new T.InstancedMesh(g, m, pk.length), wer = new Float32Array(pk.length * 3); pk.forEach((p, i) => { im.setMatrixAt(i, mat4(p[0], p[1], p[2], A.ra(0.95, 1.12), p[3])); wer.set([Math.floor(R() * 8), Math.floor(R() * 4), R() * 10], i * 3); }); g.setAttribute('wer', new T.InstancedBufferAttribute(wer, 3)); im.computeBoundingSphere(); im.receiveShadow = true; im.userData.eigen = 1; w.add(im);
  }
  /* Werbetafeln mit den Sender-Logos */
  A.tafeln = () => {
    const lg = window.__krLogos; if (!lg || !lg.length) return; const n = lg.length, cw = 512, ch = 170, rows = Math.ceil(n / 2);
    const t = leinwand(cw * 2, ch * rows, g => lg.forEach((l, i) => { const x = (i % 2) * cw, y = (i >> 1) * ch; g.fillStyle = ['#0b1030', '#1a0830', '#02262e', '#2a0c14'][i % 4]; g.fillRect(x, y, cw, ch); g.fillStyle = ['#ff2d95', '#00e5ff', '#ffd24a', '#7cff6a'][i % 4]; g.fillRect(x, y, cw, 8); g.fillRect(x, y + ch - 8, cw, 8); try { g.drawImage(l.im, x + 16, y + 16, ch - 32, ch - 32); } catch (er) { /* Logo fehlt */ } g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; const nm = l.name || 'RicoReWi'; passend(g, nm, cw - ch - 20, 46, '800'); g.fillText(nm, x + ch, y + ch / 2 + 3); }));
    const g = new T.PlaneGeometry(7.2, 2.4); g.translate(0, 1.9, 0); const m = new T.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: B.nacht ? 1.1 : 0.32 });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float nr;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvec2 zz = vec2(mod(nr, 2.), floor(nr / 2.)); vMapUv = vec2((zz.x + uv.x) / 2., 1. - (zz.y + 1. - uv.y) / ${rows}.); vEmissiveMapUv = vMapUv;`); }; m.customProgramCacheKey = () => 'tafel' + rows;
    const list = [], nr = [], b = new Bau(); let k = Math.floor(R() * n);
    A.entlang(54, 1.7, (x, y0, z, ry, i) => { if (tr.K[i] > 0.012 || A.rampe(i)) return; const yy = tr.height(i) - 0.1, px = Math.cos(ry), pz = -Math.sin(ry), bx = Math.sin(ry), bz = Math.cos(ry); list.push(mat4(x, yy, z, 1, ry)); nr.push(k++ % n); for (const u of [-3, 3]) b.box(0.18, 3.2, 0.18, { x: x + px * u - bx * 0.16, y: yy + 1.5, z: z + pz * u - bz * 0.16, ry, c: '#c8ced8', f: 'stahl' }); b.box(7.5, 2.7, 0.14, { x: x - bx * 0.1, y: yy + 1.9, z: z - bz * 0.1, ry, c: '#1a1d28', f: 'kunst' }); if (B.nacht) A.schein(x + bx * 5, tr.height(i) + 0.1, z + bz * 5, '#8ab0ff', 6); }, { ab: 22, wechsel: 1 });
    if (!list.length) return; const im = new T.InstancedMesh(g, m, list.length); list.forEach((u, i) => im.setMatrixAt(i, u)); g.setAttribute('nr', new T.InstancedBufferAttribute(new Float32Array(nr), 1)); im.computeBoundingSphere(); im.userData.eigen = 1; w.add(im); A.netz(b);
  };
  /* Kurvenpfeile auf der Außenseite */
  A.pfeile = () => {
    const b = new Bau(), f = B.bande === 'neon' ? '#ff3ad0' : '#ff2f3a'; let zu = -99;
    for (let i = 6; i < tr.N - 6; i++) {
      if (tr.K[i] < 0.0135 || i - zu < 9) continue; const v = (i + tr.N - 4) % tr.N, n = (i + 4) % tr.N, mx = (tr.P[v * 2] + tr.P[n * 2]) / 2, mz = (tr.P[v * 2 + 1] + tr.P[n * 2 + 1]) / 2, seite = (tr.P[i * 2] - mx) * tr.Nm[i * 2] + (tr.P[i * 2 + 1] - mz) * tr.Nm[i * 2 + 1] > 0 ? 1 : -1, j = (i + 3) % tr.N;
      zu = i; if (luecke(tr, seite)(j)) continue; const o = {}; tr.at(j, seite * (tr.wallD + 1.3), o); const ry = Math.atan2(-tr.Nm[j * 2] * seite, -tr.Nm[j * 2 + 1] * seite), y = tr.height(j), px = Math.cos(ry), pz = -Math.sin(ry), bx = Math.sin(ry), bz = Math.cos(ry), vor = tr.T[j * 2] * px + tr.T[j * 2 + 1] * pz > 0 ? 1 : -1;
      b.box(6.4, 1.7, 0.2, { x: o.x, y: y + 2.4, z: o.z, ry, c: '#f4f6fa', f: 'kunst' }); for (const u of [-2.6, 2.6]) b.box(0.2, 2.4, 0.2, { x: o.x + px * u - bx * 0.12, y: y + 1.1, z: o.z + pz * u - bz * 0.12, ry, c: '#7a828e', f: 'stahl' });
      for (let k = -1; k <= 1; k++) for (const u of [-1, 1]) b.kante(1.1, 0.34, 0.1, { x: o.x + px * k * 1.9 + bx * 0.12, y: y + 2.4 + u * 0.32, z: o.z + pz * k * 1.9 + bz * 0.12, ry, rz: -vor * u * 0.72, c: f, e: B.nacht ? 2.4 : 0.8 });
    } if (b.p.length) A.netz(b);
  };
  A.laternen = f => {
    const b = new Bau(), alt = ['holz', 'stein'].includes(B.bande), an = B.nacht || B.richtung[1] < 0.2; let n = 0;
    A.entlang(34, 1.5, (x, y0, z, ry, i) => {
      const bx = Math.sin(ry), bz = Math.cos(ry), h = tr.height(i); n++;
      if (alt) { b.zyl(0.09, 0.15, 4.4, { x, y: h + 2, z, c: '#2a2c36', f: 'stahl', q: 8 }); b.rohr([[x, h + 4.1, z], [x + bx * 0.5, h + 4.6, z + bz * 0.5], [x + bx * 1.1, h + 4.4, z + bz * 1.1]], 0.05, { c: '#2a2c36', f: 'stahl', q: 8, k: 6 }); b.zyl(0.3, 0.2, 0.55, { x: x + bx * 1.1, y: h + 3.95, z: z + bz * 1.1, ry, c: f, e: B.nacht ? 4 : 1.6, q: 6 }); b.zyl(0, 0.4, 0.3, { x: x + bx * 1.1, y: h + 4.36, z: z + bz * 1.1, ry, c: '#2a2c36', f: 'stahl', q: 6 }); if (an) A.licht(x + bx * 1.1, h + 3.95, z + bz * 1.1, f, 5); if (B.nacht) A.schein(x + bx * 5, h + 0.1, z + bz * 5, f, 8); }
      else { b.zyl(0.1, 0.18, 8, { x, y: h + 4, z, c: '#3a4050', f: 'stahl', q: 10 }); b.box(0.16, 0.12, 3.4, { x: x + bx * 1.6, y: h + 8.1, z: z + bz * 1.6, ry, c: '#3a4050', f: 'stahl' }); b.box(0.4, 0.1, 1.5, { x: x + bx * 2.7, y: h + 8.0, z: z + bz * 2.7, ry, c: f, e: B.nacht ? 5 : 1.2 }); if (an) A.licht(x + bx * 2.7, h + 7.9, z + bz * 2.7, f, 5.5); if (B.nacht) A.schein(x + bx * 7.5, h + 0.1, z + bz * 7.5, f, 11); }
    }, { wechsel: 1, ab: 16 }); if (n) A.netz(b);
  };
  A.niederschlag = (f, n, gr, v, hoch) => {
    n = Math.round(n * [0.3, 0.6, 1, 1.3][Q]); const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([R() * 80, R() * 34, R() * 80], i * 3); s[i] = R(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
    const u = { uZeit, uK: { value: new T.Vector3() }, c: { value: C(f).multiplyScalar(hoch ? 3 : 1) }, g: { value: gr }, v: { value: v }, tG: { value: glanzTex() }, uP: A.uP };
    const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: hoch ? T.AdditiveBlending : T.NormalBlending, vertexShader: 'attribute float s; uniform float uZeit, g, v, uP; uniform vec3 uK; varying float a; void main(){ vec3 p = position; p.y += uZeit * v * (.7 + s * .6); p.x += sin(uZeit * .7 + s * 40.) * 1.4; p.z += cos(uZeit * .5 + s * 60.) * 1.4; p = mod(p - uK + vec3(40., 8., 40.), vec3(80., 34., 80.)) - vec3(40., 8., 40.) + uK; vec4 q = viewMatrix * vec4(p, 1.); a = (1. - smoothstep(26., 40., length(p - uK))) * smoothstep(.6, 3., -q.z); gl_PointSize = g * (.6 + s) * uP / max(.6, -q.z); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform sampler2D tG; uniform vec3 c; varying float a; void main(){ gl_FragColor = vec4(c, texture2D(tG, gl_PointCoord).a * a * .9); }' });
    const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; o.userData.eigen = 1; o.onBeforeRender = (r, sc, cam) => { u.uK.value.setFromMatrixPosition(cam.matrixWorld); m.uniformsNeedUpdate = true; }; w.add(o);
  };
  A.fertig = () => {
    if (A.bau.p.length) A.netz(A.bau);
    if (lichter.length) {
      const n = lichter.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n); lichter.forEach((l, i) => { p.set([l[0], l[1], l[2]], i * 3); c.set([l[3].r, l[3].g, l[3].b], i * 3); s[i] = l[4]; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('farbe', new T.BufferAttribute(c, 3)); g.setAttribute('gr', new T.BufferAttribute(s, 1));
      const m = new T.ShaderMaterial({ uniforms: { tG: { value: glanzTex() }, uP: A.uP }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float gr; attribute vec3 farbe; varying vec3 c; varying float a; uniform float uP; void main(){ c = farbe; vec4 q = modelViewMatrix * vec4(position, 1.); gl_PointSize = min(400., gr * uP / max(1., -q.z)); a = (1. - smoothstep(120., 420., -q.z)); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform sampler2D tG; varying vec3 c; varying float a; void main(){ float t = texture2D(tG, gl_PointCoord).a; gl_FragColor = vec4(c * t * .75 * a, 1.); }' }); const o = new T.Points(g, m); o.renderOrder = 6; o.userData.eigen = 1; o.frustumCulled = false; w.add(o);
    }
    if (pfuetzen.length) { const g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const im = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: glanzTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, opacity: 0.34 }), pfuetzen.length); pfuetzen.forEach((p, i) => { im.setMatrixAt(i, mat4(p[0], p[1] + 0.06, p[2], p[4])); im.setColorAt(i, p[3]); }); im.renderOrder = 2; im.computeBoundingSphere(); im.userData.eigen = 1; w.add(im); }
  };
  return A;
}
