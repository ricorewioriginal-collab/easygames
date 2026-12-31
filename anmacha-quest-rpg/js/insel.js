/* Aetherion – Insel Neuklang: eigene Insel aufbauen. Baustoffe sammeln, Häuser bauen und ausbauen, Bewohner anwerben, Garten, Seereisen, Lieder, Flut und Hafenfest.
   Stand in S.insel: holz, stein, perle · bau { id: Stufe } · beet [{ s, t }] · fahrt { r, t } · lied { k, n } · flut (überstandene Angriffe) · Flaggen: insel, ib_<Bau>, il_<Bau> (Bewohner da), insel_fest */
import { ITEMS, HEROES, GEISTER } from './data.js'; import * as L from './logic.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
export const STOFF = { holz: 'Klangholz', stein: 'Singstein', perle: 'Meerperlen' };
/* Bauplätze: Name, Feld vor der Tür, Haus (Breite, Tiefe, Stockwerke je Stufe), was jede Stufe bringt */
export const BAU = {
  gasthof: { n: 'Gasthof', x: 5, y: 9, h: [[4, 2, 1], [5, 2, 1], [5, 3, 2]], schild: 'inn', innen: 'i_gasthof', bringt: ['Kostenlos übernachten', 'Nach dem Schlafen sind alle IP-Leisten voll', 'Bertas Vorratskorb: ab und zu ein Sphärentau'] },
  laden: { n: 'Kramladen', x: 13, y: 9, h: [[4, 2, 1], [5, 2, 1], [5, 3, 2]], schild: 'item', innen: 'i_laden', bringt: ['Tränke kaufen und Baustoffe tauschen', 'Stärkere Tränke und Wurffrüchte', 'Sphärenfrüchte und Baustoffe für Gold'] },
  schmiede: { n: 'Schmiede', x: 21, y: 9, h: [[4, 2, 1], [5, 2, 1], [5, 3, 2]], schild: 'waffe', innen: 'i_schmiede', bringt: ['Helden dauerhaft stärken, bis zu 3 mal je Held', 'Bis zu 6 mal je Held', 'Bis zu 9 mal je Held'] },
  geist: { n: 'Geisterhaus', x: 5, y: 14, h: [[4, 2, 1], [5, 2, 1], [5, 3, 2]], innen: 'i_geist', bringt: ['Alle Kapselgeister üben, während du unterwegs bist', 'Sie üben doppelt so schnell', 'Sie üben dreimal so schnell'] },
  hafen: { n: 'Seefahrerhaus', x: 21, y: 14, h: [[4, 2, 1], [5, 2, 1], [5, 3, 2]], innen: 'i_hafen', bringt: ['Schickt ein Schiff zum nahen Riff', 'Weitere Fahrt: die Nebelbank', 'Große Fahrt: das Ende der Karte'] },
  garten: { n: 'Garten', x: 7, y: 16, bringt: ['Zwei Beete für Heilkräuter', 'Vier Beete, dazu Sphärenfrüchte', 'Sechs Beete, dazu seltene Kraftfrüchte'] },
  buehne: { n: 'Klangbühne', x: 13, y: 15, bringt: ['Lieder, die 8 Kämpfe lang helfen', 'Lieder für 14 Kämpfe', 'Lieder für 20 Kämpfe'] }
};
export const BAUTEN = Object.keys(BAU), PREIS = [{ holz: 6, stein: 4, perle: 2, gold: 600 }, { holz: 12, stein: 10, perle: 5, gold: 2000 }, { holz: 18, stein: 16, perle: 9, gold: 5000 }];
const MEHR = { gasthof: 'holz', garten: 'holz', schmiede: 'stein', geist: 'stein', hafen: 'perle', laden: 'holz', buehne: 'perle' };
export const preis = (id, st) => { const p = { ...PREIS[st] }; p[MEHR[id]] += 1 + st; return p; };
/* Wer zieht ein? Ort zum Anwerben steht in orte2.js (LEUTE, Kennung i_…) */
export const LEUTCHEN = {
  gasthof: { n: 'Köchin Berta', ort: 'lindmark', wo: 'Lindmark', bitte: 'Eine Insel ohne Küche? Ihr armen Dinger. Ich komme mit. Aber erst will ich sehen, ob ihr angeln könnt. Bringt mir zwei Silberlinge.', ja: 'Zwei Silberlinge, und sie zappeln noch! Ich packe meine Pfannen. Alle neunzehn.', braucht: { item: 'fisch1', n: 2, tipp: 'Angeln kannst du bei den Fischern in Hafenau und Muschelruh.' } },
  laden: { n: 'Krämer Anselm', ort: 'jubelhafen', wo: 'Jubelhafen', bitte: 'Ein Laden ganz ohne Nachbarn, die Rabatt wollen? Das klingt himmlisch. Zahlt meine Schulden bei der Jubelhalle, und ich bin euer Mann. Es sind nur 1500 Gold.', ja: 'Frei! Zum ersten Mal seit dem Glücksrad im Frühling. Ich nehme die nächste Fähre, bevor ich noch einmal drehe.', braucht: { gold: 1500 } },
  schmiede: { n: 'Schmiedin Hedda', ort: 'aschgrund', wo: 'Aschgrund', bitte: 'Seeluft ist Gift für Eisen. Aber gut für mich. Bringt mir sechs Singsteine für einen neuen Amboss, dann reden wir.', ja: 'Hört ihr das? Der Stein singt, wenn man ihn schlägt. Genau der richtige Ton. Ich komme mit.', braucht: { stoff: 'stein', n: 6, tipp: 'Singsteine findest du nach Kämpfen in Höhlen.' } },
  geist: { n: 'Geisterpflegerin Yuna', ort: 'hohenfrost', wo: 'Hohenfrost', bitte: 'Eure Kapselgeister sehen müde aus. Ein eigenes Haus würde ihnen gut tun. Habt ihr drei Geisterkekse? Der Umzug macht sie sonst nervös.', ja: 'Danke. Einer ist für die Geister, einer für die Reise und einer für mich. Sagt es keinem.', braucht: { item: 'keks', n: 3, tipp: 'Geisterkekse gibt es in vielen Läden.' } },
  garten: { n: 'Gärtner Florin', ort: 'rosenweiler', wo: 'Rosenweiler', bitte: 'Nach all den Dornen möchte ich etwas pflanzen, das niemanden festhält. Bringt mir vier Klarkräuter als Setzlinge.', ja: 'Kräftige Wurzeln. Die mögen Salzluft. Und wenn nicht, rede ich ihnen gut zu.', braucht: { item: 'kraut', n: 4, tipp: 'Klarkraut verkaufen fast alle Kräuterläden.' } },
  hafen: { n: 'Kapitänin Jolanda', ort: 'muschelruh', wo: 'Muschelruh', bitte: 'Ein Hafen, und keiner will meine Papiere sehen? Fein. Aber ich fahre nur für Leute, die das Meer kennen. Gewinnt fünf Kämpfe auf See, dann kommt wieder.', ja: 'Fünf Seekämpfe, und ihr habt noch alle Finger. Ich hole meinen Hut.', braucht: { see: 5, tipp: 'Seekämpfe findest du mit dem Boot auf offener See oder beim Tauchen.' } },
  buehne: { n: 'Geiger Fidel', ort: 'hafenau', wo: 'Hafenau', bitte: 'Eine eigene Bühne! Aber ich spiele nicht vor leeren Stühlen. Holt erst vier andere Bewohner auf die Insel, dann bringe ich die Geige mit.', ja: 'Vier Nachbarn! Das ist ein Publikum. In Hafenau waren es zuletzt zwei Möwen und ein Eimer.', braucht: { leute: 4 } }
};
/* ---------- Stand */
let ST = null; export const setze = S => { ST = S; };
export function insel(S) { const I = S.insel || (S.insel = {}); for (const [k, v] of Object.entries({ holz: 0, stein: 0, perle: 0, see: 0, flut: 0 })) I[k] ??= v; I.bau ??= {}; I.beet ??= []; I.kraft ??= {}; return I; }
export const stufe = (S, id) => S?.insel?.bau?.[id] || 0;
export const rang = S => BAUTEN.reduce((s, b) => s + stufe(S, b), 0), leute = S => BAUTEN.filter(b => S.flags['il_' + b]).length;
export const bauten = () => BAUTEN.filter(b => stufe(ST, b)).length;
export const FLUT = [5, 11, 17], flutDa = S => { const i = S.insel?.flut || 0; return i < 3 && rang(S) >= FLUT[i]; };
export const MAX = BAUTEN.length * 3 + BAUTEN.length + 1, punkte = S => S.insel ? rang(S) + leute(S) + (S.flags.insel_fest ? 1 : 0) : 0;
const stoffe = S => Object.entries(STOFF).map(([k, n]) => `${n} ${insel(S)[k]}`).join(' · ');
const text = p => Object.entries(p).map(([k, n]) => `${n.toLocaleString('de-DE')} ${STOFF[k] || 'Gold'}`).join(', '), hat = (S, k) => k === 'gold' ? S.gold : insel(S)[k];
const reicht = (S, p) => Object.keys(p).every(k => hat(S, k) >= p[k]), zahle = (S, p) => { for (const k in p) if (k === 'gold') S.gold -= p[k]; else insel(S)[k] -= p[k]; };
/* Nach jedem Sieg: Holz an Land, Stein in Höhlen, Perlen vom Meer. Gibt den Hinweistext zurück. */
export function baustoff(S, wo, n, boss, r = Math.random) {
  if (!S.flags.insel) return ''; const I = insel(S); if (wo === 'see') I.see++; const doppelt = I.lied?.k === 'stoff'; if (I.lied && --I.lied.n <= 0) delete I.lied;
  const k = { welt: 'holz', raum: 'stein', tiefe: 'stein', see: 'perle' }[wo]; if (!k) return ''; const m = (boss ? 5 : Math.min(4, 1 + Math.ceil(n / 2) + (r() < 0.4 ? 1 : 0))) * (doppelt ? 2 : 1); I[k] += m; return `+${m} ${STOFF[k]} (${I[k]})`;
}
export const liedXp = S => S.insel?.lied?.k === 'xp' ? 1.25 : 1, liedGold = S => S.insel?.lied?.k === 'gold' ? 1.5 : 1;
/* ---------- Garten und Seefahrt: Zeiten in Sekunden Spielzeit */
export const SAAT = [{ n: 'Heilkräuter', z: 480, g: 150, i: ['trank3', 2], st: 1, c: '#7ac04a' }, { n: 'Mondblumen', z: 600, g: 200, i: ['wein2', 3], st: 1, c: '#a8b8ff' }, { n: 'Sphärenfrucht', z: 1200, g: 900, i: ['sfrucht', 1], st: 2, c: '#e08aff' }, { n: 'Kraftfrüchte', z: 1800, g: 1500, i: ['*perm', 1], st: 3, c: '#ffb02a' }];
const beete = S => stufe(S, 'garten') * 2; export const reif = (S, b) => b ? Math.min(1, (S.zeit - b.t) / SAAT[b.s].z) : 0;
export const FAHRT = [{ n: 'Zum nahen Riff', z: 420, st: 1, lohn: { perle: 6, holz: 3, gold: 400 }, i: ['fisch2', 'trank3'] }, { n: 'In die Nebelbank', z: 1080, st: 2, lohn: { perle: 9, holz: 10, stein: 10, gold: 1800 }, i: ['fisch3', 'elixier', 'keks'] }, { n: 'Ans Ende der Karte', z: 2100, st: 3, lohn: { perle: 14, holz: 18, stein: 18, gold: 5000 }, i: ['honig', 'nuss', 'beere', 'samen'] }];
const fahrtDa = S => S.insel?.fahrt && S.zeit - S.insel.fahrt.t >= FAHRT[S.insel.fahrt.r].z, min = s => { const m = Math.max(1, Math.ceil(s / 60)); return m === 1 ? 'eine Minute' : m + ' Minuten'; };
export const LADENWARE = S => { const l = stufe(S, 'laden'); return ['trank2', 'wein', 'kraut', 'feder', 'keks', 'zelt', ...(l > 1 ? ['trank3', 'wein2', 'bombe', 'frostb', 'donnerb', 'rauch'] : []), ...(l > 2 ? ['sfrucht'] : [])]; };
export const inselLaden = () => ST ? LADENWARE(ST) : ['trank2'];
/* ---------- Hinweise für die Zielanzeige, das Wichtigste zuerst */
export function tipps(S) {
  const f = S.flags; if (!f.boot) return []; if (!f.insel) return ['Neuland: Im Nordosten des Meeres liegt eine leere Insel. Fahr mit dem Boot hin.']; const I = insel(S), T = [];
  if (flutDa(S)) T.push('Insel: Die Flut rückt an! Sprich mit Baumeister Ottokar.'); if (fahrtDa(S)) T.push('Insel: Dein Schiff ist zurück. Hol die Ladung ab.');
  const rf = I.beet.filter(b => b && reif(S, b) >= 1).length; if (rf) T.push(`Insel: ${rf === 1 ? 'Ein Beet ist' : rf + ' Beete sind'} reif für die Ernte.`);
  const w = BAUTEN.find(b => stufe(S, b) && !f['il_' + b]); if (w) T.push(`Insel: ${BAU[w].n} sucht Bewohner. Frag ${LEUTCHEN[w].n} in ${LEUTCHEN[w].wo}.`);
  if (!flutDa(S)) { const o = BAUTEN.filter(b => stufe(S, b) < 3).sort((a, b) => stufe(S, a) - stufe(S, b))[0]; if (o) { const p = preis(o, stufe(S, o)), fe = Object.keys(p).filter(k => hat(S, k) < p[k]); T.push(fe.length ? `Insel, ${BAU[o].n} Stufe ${stufe(S, o) + 1}: Es fehlen ${fe.map(k => `${(p[k] - hat(S, k)).toLocaleString('de-DE')} ${STOFF[k] || 'Gold'}`).join(', ')}.` : `Insel: Ottokar kann ${BAU[o].n} Stufe ${stufe(S, o) + 1} bauen.`); } }
  if (festBereit(S)) T.push('Insel: Alles steht. Ottokar wartet mit dem Hafenfest auf dich.'); return T;
}
export const festBereit = S => !S.flags.insel_fest && rang(S) === 21 && leute(S) === 7 && (S.insel.flut || 0) >= 3;
/* ---------- Gestalt des Orts: orte.js fragt Häuser und Schmuck beim Laden ab. Die Reihenfolge der Häuser bleibt gleich. */
export const haeuser = () => BAUTEN.filter(b => BAU[b].h).flatMap(b => { const l = stufe(ST, b), B = BAU[b]; if (!l) return []; const [w, d, fl] = B.h[l - 1]; return [[B.x, B.y, w, d, fl, B.innen, B.schild]]; });
export const BEET = [[3, 18], [5, 18], [7, 18], [3, 20], [5, 20], [7, 20]];
export function schmuck() {
  const D = []; for (const b of BAUTEN) if (!stufe(ST, b)) D.push(['bauplatz', BAU[b].x, BAU[b].y, b === 'buehne' ? 1 : 0, BAU[b].h ? 1 : 0]); if (!ST?.insel) return D; const r = rang(ST), h = stufe(ST, 'hafen');
  for (let i = 0; i < beete(ST); i++) { const b = ST.insel.beet[i], w = reif(ST, b); D.push(['beet', ...BEET[i], b ? 0.25 + w * 0.75 : 0, b ? SAAT[b.s].c : '', w >= 1 ? 1 : 0]); }
  if (stufe(ST, 'buehne')) D.push(['klangbuehne', 13, 13, stufe(ST, 'buehne')]); if (h) D.push(['boot', 17.4, 1.4, 0.4, '#5a7a8a', '#f0e6d0']); if (h > 1) D.push(['boot', 8.2, 1.2, -0.5, '#8a4a3a', '#ffd8a0']); if (h > 2) D.push(['boot', 22.6, 1.0, 0.2, '#3a4a6a', '#c8e8ff', 1.35]);
  if (stufe(ST, 'laden') > 1) D.push(['stand', 9, 10.6, 0]); if (stufe(ST, 'schmiede') > 1) D.push(['amboss', 24, 10]); if (r >= 5) D.push(['bank', 10, 17, 0], ['bank', 16, 17, 0]); if (r >= 8) D.push(['stand', 17, 10.6, 1]); if (r >= 11) D.push(['fahne', 11, 20, '#3a78a0', '#ffe0a0'], ['fahne', 16, 20, '#3a78a0', '#ffe0a0']); if (r >= 15) D.push(['leuchtturm', 24, 5.4]); if (ST.flags.insel_fest) D.push(['girlande', 13, 17]);
  return D;
}
export const zuFelder = () => { const Z = []; if (stufe(ST, 'buehne')) for (let y = 12; y <= 13; y++) for (let x = 11; x <= 15; x++) Z.push([x, y]); if (rang(ST) >= 15) Z.push([24, 5]); if (stufe(ST, 'laden') > 1) Z.push([9, 10], [9, 11]); if (rang(ST) >= 8) Z.push([17, 10], [17, 11]); return Z; };
/* Bauteile, die nur die Insel braucht (A = Baumeister aus kit.js, Meter) */
export const TEILE = {
  bauplatz(A, x, z, flach, haus) { A.at(x, 0, z - (haus ? 3 : 0)); const w = flach ? 3 : 2.6, d = 1.9; for (const [a, b] of [[-w, -d], [w, -d], [-w, d], [w, d], [0, -d]]) { A.cyl('wood', 0.07, 0.06, 0.95, a, 0.45, b, '#a88050', 6); A.box('stoff', 0.16, 0.12, 0.16, a, 0.95, b, '#e8b83a'); } for (const [a, b, c, e] of [[0, -d, w * 2, 0.03], [-w, 0, 0.03, d * 2], [w, 0, 0.03, d * 2]]) A.box('stoff', c, 0.03, e, a, 0.8, b, '#f0e0c0'); for (let i = 0; i < 4; i++) A.box('wood', 2.1, 0.14, 0.24, -0.9, 0.08 + (i >> 1) * 0.15, -0.8 + (i % 2) * 0.3, '#b88a58'); for (let i = 0; i < 5; i++) A.box('stone', 0.5, 0.26, 0.32, 1.1 + (i % 3) * 0.2 - (i > 2 ? 0.1 : 0), 0.13 + (i > 2 ? 0.26 : 0), -0.9 + (i % 3) * 0.38, '#c8bca8'); A.cyl('wood', 0.06, 0.06, 1.3, 1.6, 0.65, d - 0.2, '#7a5230', 6); A.box('wood', 1.0, 0.6, 0.08, 1.6, 1.25, d - 0.2, '#c89a60'); A.end(); },
  beet(A, x, z, w, c, reif) { A.at(x, 0, z); A.box('wood', 2.6, 0.26, 1.9, 0, 0.13, 0, '#8a6238'); A.box('glatt', 2.36, 0.08, 1.66, 0, 0.26, 0, '#4a3020'); if (w) for (let i = 0; i < 6; i++) { const a = -0.8 + (i % 3) * 0.8, b = i < 3 ? -0.4 : 0.4, h = 0.85 * w; A.cyl('glatt', 0.05, 0.03, h, a, 0.28 + h / 2, b, '#4a8a3a', 5); A.ball('glatt', 0.26 * w, a, 0.3 + h * 0.6, b, '#5aa04a', 1.2, 0.6, 1.2, 1, 8); if (w > 0.6) A.ball(reif ? 'glut' : 'glatt', 0.15 * w, a, 0.34 + h, b, c, 1, 1, 1, 1, 8); } A.end(); },
  klangbuehne(A, x, z, st) { A.at(x, 0, z); A.box('wood', 9.4, 0.5, 3.4, 0, 0.25, -0.4, '#a87848'); A.box('wood', 9.6, 0.1, 3.6, 0, 0.52, -0.4, '#c89860'); for (const s of [-1, 1]) { A.cyl('wood', 0.14, 0.12, 3.4, s * 4.3, 2.2, -1.8, '#7a5230', 8); if (st > 1) A.cyl('wood', 0.14, 0.12, 3.4, s * 4.3, 2.2, 0.9, '#7a5230', 8); A.ball('glut', 0.22, s * 4.3, 4.05, -1.8, '#ffd890'); } A.box('stoff', 8.6, 2.6, 0.08, 0, 2.2, -1.9, '#7a2f4a'); A.box('gold', 8.7, 0.1, 0.12, 0, 3.5, -1.9, '#e0b050'); if (st > 1) for (let i = 0; i < 9; i++) A.box('stoff', 1.0, 0.06, 1.3, -4 + i, 3.95, -1.35, i % 2 ? '#f4ead4' : '#3a78a0', 0.12); if (st > 2) { for (let i = 0; i < 7; i++) A.cyl('gold', 0.1, 0.1, 0.9 + i * 0.22, -1.8 + i * 0.3, 1.0 + i * 0.11, -1.5, '#f0c860', 10); A.tor('gold', 0.9, 0.09, 2.6, 1.7, -1.5, '#ffd870', 0, 0, 24); } A.end(); },
  leuchtturm(A, x, z) { A.at(x, 0, z); A.cyl('stone', 1.5, 1.35, 1.0, 0, 0.5, 0, '#a8a098', 14); for (let i = 0; i < 4; i++) A.cyl('plaster', 1.3 - i * 0.12, 1.18 - i * 0.12, 1.7, 0, 1.85 + i * 1.7, 0, i % 2 ? '#d85a4a' : '#f4ecdc', 14); A.cyl('wood', 1.2, 1.2, 0.16, 0, 7.85, 0, '#5a4030', 14); A.cyl('glut', 0.55, 0.55, 1.1, 0, 8.5, 0, '#ffe8a0', 12); A.cone('roof', 1.0, 1.1, 0, 9.6, 0, '#b8403a', 14); A.box('wood', 0.8, 1.5, 0.14, 0, 1.3, 1.38, '#5a4030'); A.end(); },
  girlande(A, x, z) { A.at(x, 0, z); const F = ['#ff6a5a', '#ffd04a', '#5ac8a0', '#6aa8ff', '#e08aff']; for (const s of [-1, 1]) A.cyl('wood', 0.09, 0.08, 4.4, s * 7, 2.2, 0, '#7a5230', 6); for (let i = 0; i <= 20; i++) { const u = i / 20 * 2 - 1, y = 3.3 + u * u; A.box('stoff', 0.36, 0.42, 0.04, u * 7, y, 0, F[i % 5]); if (i % 2) A.ball('glut', 0.1, u * 7, y - 0.35, 0, '#ffe8a0', 1, 1, 1, 1, 6); } A.end(); }
};
/* ---------- Gespräche und Menüs (X = Explore) */
const fragen = (X, t, o) => X.ui.wahl(o, { t, zurueck: o.length - 1 });
const sagt = async (X, n, t) => { await X.ui.talk(n, t); X.ui.talkZu(); };
const gutschrift = (X, i, n = 1) => { L.addItem(X.S, i, n); X.ui.toast(`${ITEMS[i].n} ×${n}`, 'trank', 'gold'); };
async function neuLaden(X) { const at = X.cell(); await X.go('neuklang', { at, yaw: X.yaw, ohneName: 1, stumm: 1 }); }
export async function inselRede(X, n) {
  const x = n.x2.insel, S = X.S; if (x === 'werben') return werben(X, n.x2.bau, n); if (x === 'platz') return bauen(X, n.x2.bau); if (x === 'beet') return beet(X, n.x2.nr);
  return { bau: ottokar, gasthof, laden, schmiede, geist, hafen, garten, buehne }[x](X, S);
}
async function werben(X, b, n) {
  const S = X.S, f = S.flags, W = LEUTCHEN[b], q = W.braucht, I = insel(S);
  if (!stufe(S, b)) return X.ui.toast(`Baue zuerst auf der Insel: ${BAU[b].n}.`, 'karte'); if (!f['iw_' + b]) { f['iw_' + b] = 1; if (q.see) I.see = 0; await sagt(X, W.n, W.bitte); }
  const da = q.item ? S.items[q.item] || 0 : q.gold ? S.gold : q.stoff ? I[q.stoff] : q.see ? I.see : leute(S), soll = q.n || q.gold || q.see || q.leute, was = q.item ? ITEMS[q.item].n : q.gold ? 'Gold' : q.stoff ? STOFF[q.stoff] : q.see ? 'Seekämpfe' : 'Bewohner';
  if (da < soll) return X.ui.toast(`${was}: ${da} von ${soll}. ${q.tipp || ''}`, 'brief'); if ((q.item || q.gold || q.stoff) && !await X.ui.frage(`${soll} ${was} abgeben?`)) return;
  if (q.item) L.addItem(S, q.item, -soll); if (q.gold) S.gold -= soll; if (q.stoff) I[q.stoff] -= soll; await sagt(X, W.n, W.ja); f['il_' + b] = 1; if (b === 'geist') I.gt = S.zeit; X.G.audio.jingle?.('beitritt'); X.ui.toast(`<b>${W.n}</b> zieht auf deine Insel!`, 'stern', 'gold');
  await X.G.fade(1, 300); n.f.dispose(); X.npc.splice(X.npc.indexOf(n), 1); X.G.autosave(); await X.G.fade(0, 300);
}
async function bauen(X, b) {
  const S = X.S, st = stufe(S, b), B = BAU[b]; if (st >= 3) return X.ui.toast(`${B.n} ist fertig ausgebaut.`, 'stern'); if (flutDa(S)) return sagt(X, 'Baumeister Ottokar', 'Erst die Flut, dann der Hammer. Was ich heute baue, spült sie sonst morgen weg.'); const p = preis(b, st);
  if (!reicht(S, p)) { X.snd('falsch'); await X.ui.wahl(['Verstanden'], { t: `${B.n} Stufe ${st + 1}: ${B.bringt[st]}. Kosten: ${text(p)}. Du hast: ${stoffe(S)} · Gold ${S.gold.toLocaleString('de-DE')}. Holz gibt es nach Kämpfen an Land, Stein in Höhlen, Perlen auf See.`, zurueck: 0 }); return; }
  if (!await X.ui.frage(`${B.n} Stufe ${st + 1} für ${text(p)} bauen? ${B.bringt[st]}.`, 'Bauen', 'Noch nicht')) return; zahle(S, p); insel(S).bau[b] = st + 1; S.flags['ib_' + b] = 1;
  await X.G.fade(1, 260); for (let i = 0; i < 4; i++) { X.snd('clash1'); await wait(X.G.fast ? 5 : 260); } await X.go('neuklang', { at: [B.x, B.y + (b === 'buehne' ? 1 : 0)], yaw: Math.PI, ohneName: 1, stumm: 1 });
  X.fx.ring(X.p.x, 0.2, X.p.z - 2, 3.4, '#ffe08a'); X.fx.element('light', X.p.x, 0.5, X.p.z - 3, 2.6, true); X.beben(0.3); X.G.audio.jingle?.('fund'); X.ui.toast(`${B.n} Stufe ${st + 1} steht! ${B.bringt[st]}.`, 'stern', 'gold');
  if (!S.flags['il_' + b]) X.ui.toast(`Jetzt fehlt noch jemand: ${LEUTCHEN[b].n} in ${LEUTCHEN[b].wo}.`, 'geist'); if (flutDa(S)) { await wait(X.G.fast ? 5 : 900); await sagt(X, 'Baumeister Ottokar', 'Hört ihr das? Ich auch nicht. Und genau das ist das Problem. Das Meer ist still. Die Flut kommt. Sagt mir, wenn ihr bereit seid.'); } X.G.autosave();
}
async function ottokar(X, S) {
  for (; ;) {
    const O = [], F = []; if (flutDa(S)) { O.push('*Der Flut entgegentreten*'); F.push(() => flut(X, S)); } if (festBereit(S)) { O.push('*Das Hafenfest feiern*'); F.push(() => fest(X, S)); }
    for (const b of BAUTEN) { const st = stufe(S, b); O.push(`${BAU[b].n} · ${st >= 3 ? 'fertig' : `${st ? 'ausbauen auf Stufe ' + (st + 1) : 'bauen'}${reicht(S, preis(b, st)) ? ' ✓' : ''}`}`); F.push(() => bauen(X, b)); } O.push('Auf Wiedersehen');
    const i = await fragen(X, `Neuklang, Rang ${rang(S)} von 21. ${stoffe(S)}`, O); if (i == null || i >= F.length) return; const r = rang(S), fl = S.insel.flut; await F[i](); if (rang(S) !== r || S.insel.flut !== fl || S.flags.insel_fest) return;
  }
}
/* Die Flut: drei Angriffe, jeder in Wellen. Die Gegner richten sich nach eurer Stufe. */
const WELLEN = S => { const h = L.schnitt(S) >= 30, a = h ? ['sturmkrabbe', 'wetterqualle', 'orkannatter', 'boenmoewe'] : ['riffkrabbe', 'wellenqualle', 'brandungsnatter', 'gischtangler'], b = h ? ['grabenangler', 'tintenqualle', 'grabenaal', 'stroemer', 'ankerwacht'] : ['angler', 'seepferd', 'krabbe3', 'qualle2', 'tiefritter']; return [[[a[0], a[1]], [a[3], a[0], a[3]]], [[a[2], a[1], a[0]], [b[0], b[2]], [b[1], b[4], b[1]]], [[b[4], b[3], b[4]], [b[0], b[2], b[3]], ['b_flut']]][insel(S).flut]; };
export const FLUTWORT = ['Sie zieht sich zurück! Und das Dach ist noch drauf. Beides hatte ich nicht erwartet.', 'Schon wieder gehalten! Ich nenne das ab jetzt nicht mehr Glück. Ich nenne das Mauerwerk.', 'Hört ihr? Wellen. Ganz normale, laute, nasse Wellen. Das Meer hat seine Stimme wieder. Und wir unsere Insel.'];
async function flut(X, S) {
  const k = insel(S).flut, W = WELLEN(S); if (!await X.ui.frage(`Angriff ${k + 1} von 3 mit ${W.length} Wellen.${k === 2 ? ' Am Ende wartet ein Boss, empfohlen ab Stufe 40.' : ''} Seid ihr bereit?`, 'Bereit', 'Noch nicht')) return;
  await X.szene('insel_flut' + (k + 1)); for (let i = 0; i < W.length; i++) { X.ui.toast(`Welle ${i + 1} von ${W.length}`, 'gefahr'); const boss = W[i][0] === 'b_flut', r = await X.kampf(W[i], { noflee: 1, boss }); if (r !== 'sieg') return; if (boss) await X.beute('b_flut'); else for (const id of S.party) { const h = S.heroes[id], s = L.stats(S, id); if (h.hp <= 0) h.hp = 1; h.hp = Math.min(s.hp, Math.round(h.hp + s.hp * 0.35)); h.mp = Math.min(s.mp, Math.round(h.mp + s.mp * 0.35)); } }
  const I = insel(S); I.flut++; const g = [1500, 5000, 15000][k]; S.gold += g; for (const s in STOFF) I[s] += 4 + k * 3; X.G.audio.jingle?.('fund'); await sagt(X, 'Baumeister Ottokar', FLUTWORT[k]);
  X.ui.toast(`Insel verteidigt! +${g.toLocaleString('de-DE')} Gold und je ${4 + k * 3} Baustoffe`, 'gold', 'gold'); X.G.autosave();
}
async function fest(X, S) { await X.szene('insel_fest'); S.flags.insel_fest = 1; L.addGear(S, 'x_heimat'); S.splitter += 20; X.G.audio.jingle?.('fund'); await X.ui.fund('Heimathafen', 'ring', '<em>Der Ring der Insel Neuklang</em><br>Dazu 20 Klangsplitter.'); X.G.autosave(); await neuLaden(X); }
/* ---------- Dienste der Bewohner */
async function gasthof(X, S) {
  if (!await X.ui.frage('Übernachten? Für euch ist es immer umsonst.')) return; const st = stufe(S, 'gasthof'), I = insel(S); await X.schlafen(); if (st > 1) { for (const id of [...S.party, ...S.bank]) S.heroes[id].ip = 100; X.ui.toast('Bertas Frühstück: Alle IP-Leisten sind voll.', 'stern'); }
  if (st > 2 && S.zeit - (I.korb ?? -1e9) > 1500) { I.korb = S.zeit; await sagt(X, 'Köchin Berta', 'Nehmt den Korb mit. Und kommt nicht ohne ihn zurück. Der Korb ist von meiner Mutter.'); gutschrift(X, 'elixier'); }
}
async function laden(X, S) {
  for (; ;) { const O = ['Einkaufen', 'Baustoffe tauschen, 3 gegen 1'], g = stufe(S, 'laden') > 2; if (g) O.push('Baustoffe kaufen, 500 Gold je Stück'); O.push('Auf Wiedersehen'); const i = await fragen(X, stoffe(S), O); if (i == null || i === O.length - 1) return; if (!i) { await X.ui.laden('i_laden', 'Krämerei Treibgut'); continue; }
    const I = insel(S), K = Object.keys(STOFF); if (g && i === 2) { const k = await fragen(X, 'Was möchtest du kaufen?', [...K.map(k => STOFF[k]), 'Zurück']); if (k == null || k > 2) continue; if (S.gold < 500) { X.snd('falsch'); X.ui.toast('Dafür reicht dein Gold nicht.', 'gold'); continue; } S.gold -= 500; I[K[k]]++; X.snd('nimm'); continue; }
    const a = await fragen(X, 'Drei wovon gibst du ab?', [...K.map(k => `${STOFF[k]} (${I[k]})`), 'Zurück']); if (a == null || a > 2) continue; if (I[K[a]] < 3) { X.snd('falsch'); X.ui.toast(`Du hast zu wenig ${STOFF[K[a]]}.`, 'x'); continue; } const R = K.filter((_, j) => j !== a), z = await fragen(X, 'Und was möchtest du dafür?', [...R.map(k => STOFF[k]), 'Zurück']); if (z == null || z > 1) continue; I[K[a]] -= 3; I[R[z]]++; X.snd('nimm'); X.ui.toast(`+1 ${STOFF[R[z]]}`, 'stern'); }
}
const KRAFT = [['Kraft +2', 'str', 2], ['Geist +2', 'mag', 2], ['Abwehr +2', 'vit', 2], ['Tempo +2', 'agi', 2], ['LP +15', 'hp', 15]];
async function schmiede(X, S) {
  for (; ;) { const I = insel(S), H = [...S.party, ...S.bank], max = stufe(S, 'schmiede') * 3, i = await fragen(X, `Wen soll Hedda ausrüsten? Bis zu ${max} mal je Held. ${stoffe(S)}`, [...H.map(h => `${HEROES[h].name} · ${I.kraft[h] || 0} von ${max}`), 'Auf Wiedersehen']); if (i == null || i >= H.length) return; const h = H[i], n = I.kraft[h] || 0; if (n >= max) { X.ui.toast(max < 9 ? 'Mehr geht erst, wenn die Schmiede wächst.' : `${HEROES[h].name} trägt schon das Beste, was Hedda kann.`, 'stern'); continue; }
    const p = { stein: 3 + (n / 3 | 0) * 2, perle: 1 + (n / 3 | 0), gold: 400 * (n + 1) }, k = await fragen(X, `Kosten: ${text(p)}. Was soll dauerhaft steigen?`, [...KRAFT.map(q => q[0]), 'Zurück']); if (k == null || k >= KRAFT.length) continue; if (!reicht(S, p)) { X.snd('falsch'); X.ui.toast('Dafür fehlen dir Baustoffe oder Gold.', 'x'); continue; }
    zahle(S, p); const P = S.heroes[h].perm; P[KRAFT[k][1]] = (P[KRAFT[k][1]] || 0) + KRAFT[k][2]; I.kraft[h] = n + 1; X.snd('clash1'); X.ui.toast(`${HEROES[h].name}: ${KRAFT[k][0]}`, 'stern', 'gold'); X.G.autosave(); }
}
async function geist(X, S) {
  const I = insel(S), G = Object.keys(S.geister); if (!G.length) return sagt(X, 'Geisterpflegerin Yuna', 'Ihr habt noch gar keinen Kapselgeist? Dann sucht einen Schrein. Ich mache solange die Betten.'); const m = Math.min(90, (S.zeit - (I.gt ?? S.zeit)) / 60); if (m < 2) return sagt(X, 'Geisterpflegerin Yuna', 'Sie haben gerade erst angefangen zu üben. Kommt später wieder, dann haben sie etwas zu zeigen.');
  I.gt = S.zeit; const xp = Math.round(m * 45 * stufe(S, 'geist')), T = []; for (const g of G) { const a = S.geister[g], n = L.geistGain(S, g, xp); if (n) T.push(`${GEISTER[g].n[a.form - 1]}: Stufe ${a.lv}`); } await sagt(X, 'Geisterpflegerin Yuna', 'Schaut, wie sie leuchten! Sie haben die ganze Zeit geübt. Und einen Eimer umgeworfen. Drei Eimer.'); X.ui.toast(`Jeder Geist bekommt ${xp} Erfahrung.`, 'geist', 'gold'); for (const t of T.slice(0, 3)) X.ui.toast(t, 'stern'); if (G.some(g => L.canEvolve(S.geister[g]))) X.ui.toast('Ein Geist kann mit einer Sphärenfrucht seine Gestalt wandeln.', 'geist'); X.G.autosave();
}
async function hafen(X, S) {
  const I = insel(S); if (I.fahrt) { const F = FAHRT[I.fahrt.r]; if (!fahrtDa(S)) return X.ui.toast(`Das Schiff ist noch ${min(F.z - (S.zeit - I.fahrt.t))} unterwegs (Spielzeit).`, 'karte'); delete I.fahrt; await sagt(X, 'Kapitänin Jolanda', 'Alle Mann zurück, und mehr Ladung als Lügen. Das ist selten. Greift zu.'); for (const k in F.lohn) if (k === 'gold') S.gold += F.lohn.gold; else I[k] += F.lohn[k]; X.ui.toast('+ ' + text(F.lohn), 'gold', 'gold'); gutschrift(X, F.i[Math.random() * F.i.length | 0]); X.G.autosave(); }
  const A = FAHRT.filter(f => f.st <= stufe(S, 'hafen')), i = await fragen(X, 'Wohin soll das Schiff fahren?', [...A.map(f => `${f.n} · ${min(f.z)}`), 'Heute nicht']); if (i == null || i >= A.length) return; I.fahrt = { r: i, t: S.zeit }; X.snd('splash'); X.ui.toast(`Leinen los! Zurück in ${min(A[i].z)} Spielzeit.`, 'karte', 'gold'); X.G.autosave();
}
async function garten(X, S) { const I = insel(S), n = beete(S), r = I.beet.filter(b => b && reif(S, b) >= 1).length, l = Array.from({ length: n }, (_, i) => I.beet[i]).filter(b => !b).length; X.ui.toast(`${n} Beete: ${r} reif, ${l} leer. Geh zu einem Beet, um zu säen oder zu ernten.`, 'trank'); }
async function beet(X, nr) {
  const S = X.S, I = insel(S), b = I.beet[nr]; if (!S.flags.il_garten) return X.ui.toast(`Das Beet braucht einen Gärtner. Frag ${LEUTCHEN.garten.n} in ${LEUTCHEN.garten.wo}.`, 'geist');
  if (b) { const A = SAAT[b.s], w = reif(S, b); if (w < 1) return X.ui.toast(`${A.n}: noch ${min(A.z * (1 - w))} Spielzeit.`, 'trank'); I.beet[nr] = null; X.snd('nimm'); const i = A.i[0] === '*perm' ? ['honig', 'nuss', 'beere', 'samen'][Math.random() * 4 | 0] : A.i[0]; gutschrift(X, i, A.i[1]); }
  const O = SAAT.filter(a => a.st <= stufe(S, 'garten')), i = await fragen(X, 'Was möchtest du säen?', [...O.map(a => `${a.n} · ${a.g} Gold · ${min(a.z)}`), 'Nichts']); if (i != null && i < O.length) { if (S.gold < O[i].g) { X.snd('falsch'); X.ui.toast('Dafür reicht dein Gold nicht.', 'gold'); } else { S.gold -= O[i].g; I.beet[nr] = { s: i, t: S.zeit }; X.snd('item'); } } X.G.autosave(); if (b || I.beet[nr]) await neuLaden(X);
}
async function buehne(X, S) {
  const I = insel(S), n = [0, 8, 14, 20][stufe(S, 'buehne')], O = [['Marsch der Lernenden: 25 % mehr Erfahrung', 'xp'], ['Tanz der Münzen: 50 % mehr Gold', 'gold'], ['Lied der Zimmerleute: doppelte Baustoffe', 'stoff']]; const i = await fragen(X, `Ein Lied hält ${n} Kämpfe und kostet 2 Meerperlen.${I.lied ? ` Gerade klingt noch eins, ${I.lied.n} Kämpfe lang.` : ''}`, [...O.map(o => o[0]), 'Heute kein Lied']); if (i == null || i > 2) return; if (I.perle < 2) { X.snd('falsch'); return X.ui.toast('Dafür fehlen dir Meerperlen.', 'x'); } I.perle -= 2; I.lied = { k: O[i][1], n }; X.G.audio.jingle?.('fund'); X.fx.ring(X.p.x, 0.2, X.p.z, 3, '#ffe08a'); X.ui.toast(`Das Lied begleitet euch ${n} Kämpfe lang.`, 'stern', 'gold');
}
