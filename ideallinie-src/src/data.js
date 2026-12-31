// Autos, Teile, Lackarten (alle Marken erfunden)
export const FINISH = {
  uni: { n: 'Uni', met: 0, rgh: .45, flk: 0, coat: 1, price: 0 }, metallic: { n: 'Metallic', met: .6, rgh: .36, flk: 1, coat: 1, price: 500 }, pearl: { n: 'Perleffekt', met: .5, rgh: .32, flk: .8, coat: 1, pearl: .9, price: 1500 },
  matt: { n: 'Matt', met: .25, rgh: .62, flk: 0, coat: 0, price: 1200 }, satin: { n: 'Satin', met: .7, rgh: .42, flk: .2, coat: .25, crgh: .35, price: 1600 }, candy: { n: 'Candy', met: .95, rgh: .22, flk: .6, coat: 1, price: 2500 }, chrom: { n: 'Chrom', met: 1, rgh: .06, flk: 0, coat: 1, price: 6000 }
};
const C = (id, marke, name, body, rim, preis, kg, ps, nm, art, drv, red, g, vmax, wd, mu, col, info, x = {}) => ({ id, marke, name, body, rim, preis, kg, ps, nm, art, drv, red, g, vmax, wd, mu, col, info, ...x });
const L = [
  C('pfeil', 'KRANICH', 'Pfeil S', 'hatch', 0, 18000, 1240, 165, 240, 't', 'f', 6600, 6, 226, .61, 1.00, ['#d8dde2', '#101114'], 'Kompakter Alltagssportler. Gutmütig, sparsam, ideal für die ersten Lizenzen.'),
  C('hoshi', 'TENKAI', 'Hoshi 20', 'tuner', 1, 21500, 1230, 200, 205, 's', 'r', 7600, 6, 228, .53, 1.02, ['#c43d1c', '#0d0d0f'], 'Leichtes Heckantriebs-Coupé. Dreht hoch, driftet gern.'),
  C('brisa', 'AURELIO', 'Brisa', 'roadster', 2, 26000, 1080, 184, 205, 's', 'r', 7500, 6, 219, .50, 1.03, ['#0f6b52', '#121212'], 'Offener Zweisitzer mit wenig Gewicht und viel Gefühl.'),
  C('fjell', 'NORDHEIM', 'Fjell 4', 'brake', 4, 34000, 1560, 252, 370, 't', 'a', 6500, 7, 250, .55, 1.03, ['#31465a', '#0c0c0e'], 'Schneller Kombi mit Allradantrieb. Stark bei Regen und Schnee.'),
  C('bronck', 'BRONCKS', 'Bandit 350', 'muscle', 0, 38000, 1690, 355, 480, 'v', 'r', 6400, 6, 255, .54, 1.00, ['#1c1c1f', '#b51f12'], 'Acht Zylinder, langer Radstand, breites Heck.'),
  C('pfeilr', 'KRANICH', 'Pfeil RS', 'hatch', 3, 46000, 1410, 320, 420, 't', 'a', 6900, 7, 262, .58, 1.06, ['#0a56c8', '#0b0b0d'], 'Der scharfe Bruder: Allrad, Sperren, 320 PS.'),
  C('volt3', 'VOLTARA', 'Ampere', 'volt', 8, 52000, 1840, 408, 660, 'e', 'a', 15000, 1, 235, .49, 1.04, ['#e9edf0', '#16181b'], 'Elektrische Limousine mit sofortigem Schub.', { ev: 1 }),
  C('hoshir', 'TENKAI', 'Hoshi R', 'tuner', 5, 58000, 1480, 380, 470, 't', 'a', 7400, 6, 272, .56, 1.08, ['#1f2a78', '#101012'], 'Turbo, Allrad, Kultstatus. Die beste Basis zum Tunen.'),
  C('gipfel', 'NORDHEIM', 'Gipfel X', 'suv', 6, 64000, 2050, 460, 640, 't', 'a', 6600, 8, 265, .53, 1.02, ['#5b5f45', '#0c0c0d'], 'Hoch, schwer, erstaunlich schnell.'),
  C('rallye', 'NORDHEIM', 'Fjell Rallye', 'rally', 3, 78000, 1290, 365, 500, 't', 'a', 7200, 6, 245, .54, 1.10, ['#e8e9ea', '#0a4fb0'], 'Gebaut für Schnee, Schotter und enge Kehren.', { off: 1.35, liv: 2, c3: '#e2231a' }),
  C('regent', 'DUNMORE', 'Regent GT', 'gt', 2, 92000, 1680, 510, 625, 'v', 'r', 7000, 8, 305, .51, 1.09, ['#0f3b2a', '#0c0c0c'], 'Britisch geprägter Gran Turismo für lange Geraden.'),
  C('banditr', 'BRONCKS', 'Bandit Donner', 'muscle', 9, 98000, 1790, 720, 880, 'v', 'r', 6500, 8, 318, .55, 1.05, ['#d96a00', '#0b0b0b'], 'Kompressor-V8. Der König auf dem Dragstrip.', { liv: 1, c3: '#0b0b0b' }),
  C('kranichgt', 'KRANICH', 'Sturm Neun', 'gt', 1, 118000, 1450, 510, 470, 's', 'r', 9000, 7, 312, .42, 1.15, ['#c9ced3', '#0c0c0e'], 'Hochdrehender Sauger, messerscharfe Lenkung.'),
  C('fjellz', 'NORDHEIM', 'Fjell RS', 'brake', 9, 108000, 1730, 610, 800, 't', 'a', 6900, 8, 305, .55, 1.12, ['#6a1020', '#0b0b0c'], 'Familienkombi mit Supersport-Fahrleistungen.'),
  C('tenshi', 'TENKAI', 'Tenshi GT-Z', 'gt', 5, 134000, 1640, 640, 680, 't', 'a', 7300, 6, 322, .53, 1.16, ['#3b3f46', '#c4161c'], 'Technik-Wunder mit unerschütterlicher Traktion.'),
  C('vento', 'AURELIO', 'Vento', 'vael', 1, 168000, 1420, 640, 610, 's', 'r', 8800, 7, 328, .43, 1.18, ['#c4121a', '#0b0b0c'], 'Mittelmotor, zehn Zylinder, reine Emotion.'),
  C('volt9', 'VOLTARA', 'Starkstrom 9', 'volt', 9, 176000, 2090, 1020, 1250, 'e', 'a', 17000, 1, 322, .49, 1.15, ['#12324a', '#0a0a0b'], 'Drei Motoren, 1020 PS, kein Geräusch.', { ev: 1 }),
  C('spider', 'AURELIO', 'Vento Aperta', 'roadster', 9, 182000, 1390, 650, 620, 's', 'r', 8800, 7, 322, .43, 1.18, ['#e3b515', '#0b0b0b'], 'Der offene Bruder des Vento.'),
  C('regents', 'DUNMORE', 'Regent Supersport', 'gt', 9, 215000, 1590, 770, 860, 'v', 'r', 7400, 8, 340, .50, 1.18, ['#1a1c4a', '#0c0c0c'], 'Zwölf Zylinder und Karbon, wohin man blickt.'),
  C('gipfelz', 'NORDHEIM', 'Gipfel Titan', 'suv', 9, 158000, 2120, 710, 900, 't', 'a', 6800, 8, 308, .53, 1.10, ['#101114', '#a8792a'], 'Der schnellste Hochsitz der Welt.'),
  C('vael', 'AURELIO', 'Vael', 'vael', 9, 285000, 1380, 820, 780, 't', 'r', 8500, 7, 348, .42, 1.23, ['#e85a0c', '#0b0b0c'], 'Biturbo-Hypercar mit aktiver Aerodynamik.'),
  C('kage', 'TENKAI', 'Kage Widebody', 'tuner', 3, 149000, 1390, 690, 740, 't', 'r', 8600, 6, 318, .52, 1.20, ['#5a1fb0', '#0b0b0c'], 'Tuning-Legende der Neonhafen-Szene.', { wing: 3, liv: 3, c3: '#19e3ff', low: .03 }),
  C('sturmgt3', 'KRANICH', 'Sturm GT3', 'gt3', 7, 340000, 1260, 590, 540, 's', 'r', 9200, 6, 292, .44, 1.42, ['#f1f2f3', '#0b0b0c'], 'Echter Rennwagen: Slicks, Splitter, großer Flügel.', { wing: 4, race: 1, liv: 3, c3: '#d3141b', dfx: 2.6 }),
  C('ventogt3', 'AURELIO', 'Vento GT3', 'gt3', 7, 355000, 1250, 600, 560, 's', 'r', 9000, 6, 294, .43, 1.43, ['#b50f16', '#0b0b0c'], 'Kundensportfahrzeug für den Kronberg Grand Prix.', { wing: 4, race: 1, liv: 1, c3: '#ffd21f', dfx: 2.6 }),
  C('nachtfalke', 'KRANICH', 'Nachtfalke', 'hyper', 9, 620000, 1320, 1050, 1150, 't', 'a', 8600, 7, 385, .43, 1.28, ['#15171b', '#0a0a0b'], 'Hybrid-Hypercar aus dem Windkanal.', { dfx: 1.5 }),
  C('singular', 'VOLTARA', 'Singularität', 'hyper', 8, 780000, 1790, 1720, 2100, 'e', 'a', 20000, 1, 395, .48, 1.27, ['#0de0d0', '#08090a'], 'Schneller als dein Mut.', { ev: 1, dfx: 1.4 }),
  C('eclipse', 'AURELIO', 'Eclissi LM', 'hyper', 7, 1200000, 1040, 980, 900, 't', 'a', 9000, 7, 348, .45, 1.55, ['#0a3fd0', '#0b0b0c'], 'Langstrecken-Prototyp. Klebt am Asphalt.', { wing: 4, race: 1, liv: 8, c3: '#ff7a00', dfx: 4 }),
  C('titanhc', 'BRONCKS', 'Bandit Speedway', 'gt3', 0, 298000, 1480, 760, 760, 'v', 'r', 9000, 4, 330, .52, 1.36, ['#ffcc00', '#0b0b0b'], 'Oval-Rennwagen mit donnerndem V8.', { wing: 1, race: 1, liv: 4, c3: '#0b3fd0', dfx: 2 })
];
export const CARS = Object.fromEntries(L.map(c => [c.id, c]));
export const CARLIST = L;
CARS.polizei1 = C('polizei1', 'STADTWACHE', 'Einsatzwagen', 'brake', 0, 0, 1650, 420, 620, 't', 'a', 6800, 8, 275, .54, 1.12, ['#0b1a3a', '#e9ecef'], '', { police: 1, liv: 4, c3: '#eef1f4' });
CARS.polizei2 = C('polizei2', 'STADTWACHE', 'Abfangjäger', 'tuner', 5, 0, 1480, 640, 760, 't', 'a', 7400, 7, 322, .52, 1.2, ['#0b1a3a', '#e9ecef'], '', { police: 1, liv: 4, c3: '#eef1f4' });
CARS.polizei3 = C('polizei3', 'STADTWACHE', 'Rammbock', 'suv', 6, 0, 2600, 680, 1000, 't', 'a', 6600, 8, 285, .53, 1.12, ['#07080a', '#e9ecef'], '', { police: 1, liv: 4, c3: '#c9ced3' });
export const PARTS = {
  motor: { n: 'Motor', i: '⚙️', d: 'Mehr Leistung aus dem Block.', s: [['Serie', 0], ['Sportnocken', 4500], ['Schmiedekolben', 12000], ['Rennmotor', 32000]] }, turbo: { n: 'Aufladung', i: '🌀', d: 'Drehmoment und Spitze, mit etwas Verzögerung.', s: [['Serie', 0], ['Lader Stufe 1', 6500], ['Lader Stufe 2', 16000], ['Biturbo Renn', 38000]], nev: 1 },
  ecu: { n: 'Steuergerät', i: '💻', d: 'Kennfeld und Drehzahlgrenze.', s: [['Serie', 0], ['Sportkennfeld', 2500], ['Rennkennfeld', 8000]] }, auspuff: { n: 'Auspuff', i: '💨', d: 'Weniger Gegendruck, mehr Klang.', s: [['Serie', 0], ['Sportanlage', 2200], ['Titan-Anlage', 7500]], nev: 1 },
  getriebe: { n: 'Getriebe', i: '🕹️', d: 'Schnellere Gangwechsel, bessere Abstufung.', s: [['Serie', 0], ['Sportgetriebe', 5000], ['Renngetriebe', 15000]] }, reifen: { n: 'Reifen', i: '🛞', d: 'Der größte Unterschied überhaupt.', s: [['Straße', 0], ['Sport', 4000], ['Semi-Slick', 11000], ['Rennslick', 24000], ['Regenreifen', 6000]] },
  fahrwerk: { n: 'Fahrwerk', i: '🔩', d: 'Weniger Rollen, mehr Rückmeldung.', s: [['Serie', 0], ['Sportfedern', 3500], ['Gewindefahrwerk', 9500], ['Rennfahrwerk', 21000]] }, bremsen: { n: 'Bremsen', i: '🛑', d: 'Kürzere Bremswege.', s: [['Serie', 0], ['Sportbremse', 3000], ['Carbon-Keramik', 14000]] },
  gewicht: { n: 'Gewicht', i: '🪶', d: 'Alles raus, was nicht schneller macht.', s: [['Serie', 0], ['Stufe 1', 5000], ['Stufe 2', 13000], ['Karbon-Karosserie', 30000]] }, nitro: { n: 'Nitro', i: '🔥', d: 'Kurzer Extraschub. Lädt sich durch Drifts, Windschatten und knappe Manöver auf.', s: [['Keins', 0], ['Einzelflasche', 3500], ['Doppelflasche', 9000], ['Direkteinspritzung', 20000]] }
};
export const WINGS = [['Kein Flügel', 0], ['Abrisskante', 900], ['Sportflügel', 2400], ['Rennflügel', 5200], ['Doppelflügel', 9800], ['Heckbügel', 3600]];
export const RIMS = ['Fünfspeiche', 'Zehnspeiche', 'Doppelspeiche', 'Tiefbett 6', 'Turbine', 'Y-Speiche', 'Netz', 'Zentralverschluss', 'Aero-Scheibe', 'Klinge'];
export const LIVERY = ['Ohne', 'Doppelstreifen', 'Seitenschwung', 'Diagonale', 'Versatzstreifen', 'Pixel', 'Fluid', 'Verlauf', 'Winkel'];
export const COLORS = ['#c4121a', '#e85a0c', '#f2a516', '#ffd21f', '#7fbf1f', '#0f6b52', '#0f3b2a', '#0de0d0', '#1890e0', '#0a3fd0', '#1a1c4a', '#5a1fb0', '#b0208a', '#ff5fa8', '#6a1020', '#5a3a24', '#c9a36a', '#f1f2f3', '#c9ced3', '#8a9099', '#3b3f46', '#15171b', '#050506', '#5b5f45'];
export const RIMCOL = ['#b9bcc2', '#6c7076', '#17181a', '#c99a3c', '#a86a3a', '#f0f0ee', '#b01414', '#1250c8', '#19b8a8'];
export const NEONCOL = ['', '#ff2030', '#ff7a10', '#ffe020', '#30ff50', '#10e0ff', '#2050ff', '#a030ff', '#ff30c0', '#ffffff'];
export const KLASSE = [['D', 0, '#7d8791'], ['C', 560, '#3fa35b'], ['B', 620, '#2f7fe0'], ['A', 680, '#8c49e0'], ['S', 750, '#e08a1c'], ['R', 870, '#e02a2a']];
export const klasse = pp => { let k = KLASSE[0]; for (const q of KLASSE) if (pp >= q[1]) k = q; return k; };
