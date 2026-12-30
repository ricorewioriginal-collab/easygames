/* FABELKICK 3D – Teams, Arenen und Einstellungen */
'use strict';
window.FK = window.FK || {};

FK.TEAMS = [
  { id: 'affen', name: 'Urwald-Affen', short: 'AFF', species: 'ape', icon: '🐒',
    kit: { shirt: '#f4c430', shorts: '#1f6b3a', socks: '#f4c430', trim: '#1f6b3a' },
    stats: { tempo: 90, schuss: 72, pass: 82, abwehr: 64, tw: 70 },
    special: { id: 'sprint', name: 'Lianen-Sprint', desc: 'Das ganze Team rennt 6 Sekunden lang viel schneller.' },
    schuss: { id: 'schlange', name: 'Bananenschuss', desc: 'Der Ball schlängelt sich wie eine Liane durch die Abwehr.', kurve: 0, farbe: '#ffe14a' }, jubel: 'salto',
    motto: 'Flink, frech und immer am Ball.',
    names: ['Bobo', 'Kiki', 'Banu', 'Momo', 'Tiko', 'Lumi', 'Pako', 'Chico', 'Mango', 'Bongo', 'Jojo'] },
  { id: 'gorillas', name: 'Silberrücken', short: 'SIL', species: 'gorilla', icon: '🦍',
    kit: { shirt: '#20232b', shorts: '#c9ced8', socks: '#20232b', trim: '#c9ced8' },
    stats: { tempo: 70, schuss: 84, pass: 70, abwehr: 86, tw: 78 },
    special: { id: 'roar', name: 'Brustklopfen', desc: 'Lautes Trommeln: Die Gegner werden 4 Sekunden lang langsamer.' },
    schuss: { id: 'wucht', name: 'Silberfaust', desc: 'Ein Schuss wie ein Faustschlag. Er schiebt sogar den Torwart ins Netz.', kurve: 0, farbe: '#cfd6e6' }, jubel: 'trommeln',
    motto: 'Stark wie ein Baum, ruhig wie ein Berg.',
    names: ['Brutus', 'Koba', 'Magnus', 'Grom', 'Bruno', 'Titan', 'Odo', 'Rokko', 'Ural', 'Bastus', 'Gonzo'] },
  { id: 'orks', name: 'Ork-Brecher', short: 'ORK', species: 'orc', icon: '👹',
    kit: { shirt: '#b3201c', shorts: '#151515', socks: '#151515', trim: '#ffb000' },
    stats: { tempo: 74, schuss: 90, pass: 64, abwehr: 80, tw: 68 },
    special: { id: 'thunder', name: 'Donnerschuss', desc: 'Der nächste Schuss ist blitzschnell und kaum zu halten.' },
    schuss: { id: 'blitz', name: 'Donnerhammer', desc: 'Schneller als der eigene Knall.', kurve: 0, farbe: '#ffb000' }, jubel: 'faust',
    motto: 'Erst schießen, dann fragen.',
    names: ['Grushnak', 'Murzog', 'Brakk', 'Zogg', 'Krashna', 'Thrak', 'Dragnok', 'Urzul', 'Skarr', 'Bolgrim', 'Hrumm'] },
  { id: 'elfen', name: 'Elfenhain', short: 'ELF', species: 'elf', icon: '🧝',
    kit: { shirt: '#f2f6f4', shorts: '#16877a', socks: '#16877a', trim: '#d4af37' },
    stats: { tempo: 84, schuss: 76, pass: 92, abwehr: 62, tw: 74 },
    special: { id: 'magic', name: 'Zauberschuss', desc: 'Der nächste Schuss fliegt im Bogen um den Torwart herum.' },
    schuss: { id: 'magie', name: 'Mondbogen', desc: 'Der Ball zeichnet einen Halbmond um jeden Torwart.', kurve: 0.62, farbe: '#7dffb2' }, jubel: 'flieger',
    motto: 'Der Ball gehorcht dem Lied des Waldes.',
    names: ['Aelion', 'Sylvar', 'Miravel', 'Faelith', 'Ilyra', 'Caelum', 'Nimwe', 'Arion', 'Liora', 'Vaelis', 'Thessa'] },
  { id: 'zwerge', name: 'Zwergenhammer', short: 'ZWG', species: 'dwarf', icon: '⛏️',
    kit: { shirt: '#2b4fa8', shorts: '#8a4b20', socks: '#2b4fa8', trim: '#ffd25a' },
    stats: { tempo: 62, schuss: 80, pass: 74, abwehr: 88, tw: 90 },
    special: { id: 'wall', name: 'Steinwall', desc: 'Der Torwart wird 12 Sekunden lang zum Felsen und hält fast alles.' },
    schuss: { id: 'hammer', name: 'Ambossschlag', desc: 'Glühender Stahl direkt aus der Schmiede.', kurve: 0, farbe: '#ffd25a' }, jubel: 'kasatschok',
    motto: 'Klein, zäh und unverrückbar.',
    names: ['Borin', 'Thrudi', 'Grimbart', 'Dwalor', 'Balgrim', 'Hamrik', 'Brundo', 'Torvi', 'Ognar', 'Fendrik', 'Rurik'] },
  { id: 'trolle', name: 'Trollbrücke', short: 'TRL', species: 'troll', icon: '🪨',
    kit: { shirt: '#6a3fa0', shorts: '#2e2440', socks: '#6a3fa0', trim: '#9be15d' },
    stats: { tempo: 70, schuss: 84, pass: 70, abwehr: 84, tw: 76 },
    special: { id: 'stone', name: 'Steinhaut', desc: '8 Sekunden lang kann dem Team niemand den Ball abnehmen.' },
    schuss: { id: 'fels', name: 'Brückenbrecher', desc: 'Ein Felsbrocken von einem Schuss.', kurve: 0, farbe: '#9be15d' }, jubel: 'tanz2',
    motto: 'Wer über die Brücke will, muss an uns vorbei.',
    names: ['Grumpel', 'Moosbart', 'Knorz', 'Brocken', 'Felsgrim', 'Klotz', 'Wurzel', 'Rumpel', 'Granitz', 'Bröselbert', 'Stumpf'] },
  { id: 'drachen', name: 'Drachenbrut', short: 'DRA', species: 'lizard', icon: '🐉',
    kit: { shirt: '#ff7a00', shorts: '#3a1006', socks: '#ff7a00', trim: '#ffe066' },
    stats: { tempo: 82, schuss: 86, pass: 72, abwehr: 70, tw: 72 },
    special: { id: 'fire', name: 'Feuerball', desc: 'Der nächste Schuss brennt: Der Torwart kann ihn nicht festhalten.' },
    schuss: { id: 'feuer', name: 'Feuerdrache', desc: 'Der Drache fliegt mit, bis ins Netz.', kurve: 0, farbe: '#ff6a00' }, jubel: 'rad',
    motto: 'Heiß auf jeden Ball.',
    names: ['Zyrax', 'Skarlo', 'Vexa', 'Pyros', 'Ignis', 'Rhazz', 'Kyra', 'Draxo', 'Ember', 'Tirak', 'Sazz'] },
  { id: 'yetis', name: 'Frostpranken', short: 'YET', species: 'yeti', icon: '❄️',
    kit: { shirt: '#3fa9f5', shorts: '#ffffff', socks: '#3fa9f5', trim: '#0b3b66' },
    stats: { tempo: 76, schuss: 83, pass: 77, abwehr: 82, tw: 84 },
    special: { id: 'freeze', name: 'Eiszeit', desc: 'Die Gegner frieren 2,5 Sekunden lang fast ein.' },
    schuss: { id: 'eis', name: 'Blizzardkanone', desc: 'Hinterlässt eine Spur aus Eis und kalten Fingern.', kurve: 0.25, farbe: '#9fe4ff' }, jubel: 'knierutsch',
    motto: 'Cool bleiben, auch im Endspiel.',
    names: ['Yuki', 'Blizz', 'Frosto', 'Nanuk', 'Kalle', 'Sturmi', 'Eisbert', 'Polar', 'Flocke', 'Gletscha', 'Tundro'] }
];

FK.rating = t => Math.round((t.stats.tempo + t.stats.schuss + t.stats.pass + t.stats.abwehr + t.stats.tw) / 5);

// Figuren je Volk (Modelle in assets/fig), Trikotmuster und Hüfthöhe für den Spielkern
FK.FIGUREN = { affen: ['affe'], gorillas: ['gorilla'], orks: ['ork'], elfen: ['elf1', 'elf2', 'elf3', 'elf4'], zwerge: ['zwerg1', 'zwerg2', 'zwerg3'], trolle: ['troll'], drachen: ['drache'], yetis: ['yeti'] };
FK.MUSTER = { affen: 6, gorillas: 1, orks: 4, elfen: 3, zwerge: 2, trolle: 5, drachen: 7, yetis: 5 };
FK.TEAMS.forEach(t => { t.figuren = FK.FIGUREN[t.id]; t.muster = FK.MUSTER[t.id]; });

const licht = (azimut, hoehe, farbe, kraft, env, bg, bel, oben, unten, hemi, nebel) => ({ azimut, hoehe, farbe, kraft, env, bg, bel, oben, unten, hemi, nebel });
FK.ARENEN = [
  { id: 'dschungel', feld: 'stadion', name: 'Dschungel-Arena', desc: 'Sonnenschein zwischen Riesenpalmen', nacht: false, hdr: 'tag', licht: licht(0.95, 0.92, '#fff0d8', 4.2, 0.75, 0.9, 0.82, '#cfe4ff', '#4a6a35', 0.5, '#b9d3ea'), rasen: ['#34561f', '#446b2b'], sitze: ['#17452f', '#1f7a4a'], umlauf: 0x8a5a3a, dach: 0xe9ecef, glut: '#ffd23a' },
  { id: 'kristall', feld: 'stadion', name: 'Mondkristall-Stadion', desc: 'Flutlicht unter zwei Monden', nacht: true, hdr: 'nacht', licht: licht(1.2, 1.0, '#eaf1ff', 3.7, 0.55, 0.5, 0.95, '#8fa8ff', '#1c2a40', 0.55, '#0a1026'), rasen: ['#2f5530', '#3f6b3d'], sitze: ['#1a2352', '#31459a'], umlauf: 0x2a3150, dach: 0x2c3452, glut: '#7ef9ff' },
  { id: 'vulkan', feld: 'stadion', name: 'Vulkan-Kessel', desc: 'Abendsonne am Fuß des Feuerbergs', nacht: false, hdr: 'abend', licht: licht(2.35, 0.42, '#ffbe85', 4.6, 0.7, 0.8, 0.86, '#ffd9b8', '#5a3a28', 0.45, '#c79a86'), rasen: ['#42591f', '#536e2a'], sitze: ['#4a1712', '#a33a1e'], umlauf: 0x3a2a26, dach: 0x53413c, glut: '#ff6a2a' }
];
FK.PLAETZE = [
  { id: 'hof', feld: 'strasse', name: 'Hinterhof', desc: 'Käfig zwischen den Häusern, Abendsonne', nacht: false, hdr: 'abend', licht: licht(1.1, 0.85, '#ffd0a0', 3.6, 0.8, 0.8, 0.86, '#ffe2c8', '#5a4a40', 0.6, '#c9a894'), platz: ['#b8432c', '#2f6f9a'], glut: '#ffb35a' },
  { id: 'dach', feld: 'strasse', name: 'Neon-Dach', desc: 'Hoch über der Stadt, mitten in der Nacht', nacht: true, hdr: 'nacht', licht: licht(1.2, 1.05, '#cfdcff', 1.7, 0.5, 0.5, 1.0, '#9ab0ff', '#2a2440', 0.55, '#0c1024'), platz: ['#2b3a8c', '#c02a78'], glut: '#ff4fd8' }
];
FK.ARENAS = FK.ARENEN;

FK.DIFFS = [
  { id: 0, name: 'Amateur', ai: 0.72, react: 0.42, acc: 0.6, gk: 0.62, press: 0.55, tempo: 0.93 },
  { id: 1, name: 'Profi', ai: 0.86, react: 0.28, acc: 0.78, gk: 0.78, press: 0.8, tempo: 0.97 },
  { id: 2, name: 'Weltklasse', ai: 0.97, react: 0.18, acc: 0.9, gk: 0.9, press: 1.0, tempo: 1 },
  { id: 3, name: 'Legende', ai: 1.05, react: 0.1, acc: 1.0, gk: 1.0, press: 1.2, tempo: 1.02 }
];

void [
  'Halte die Schuss-Taste länger gedrückt für mehr Kraft, aber nicht zu lange, sonst fliegt der Ball drüber.',
  'Mit dem Steilpass schickst du deinen Stürmer in den freien Raum.',
  'Die Fabel-Kraft füllt sich mit Pässen und Zweikämpfen. Ist sie voll, löst du die Spezialfähigkeit deines Teams aus.',
  'Grätschen von hinten geben Freistoß, im Strafraum sogar Elfmeter.',
  'Sprinten kostet Ausdauer. Der grüne Balken zeigt, wie viel noch übrig ist.',
  'Flanken (Lupfer) aus dem Halbfeld finden den Kopf deiner Stürmer.',
  'Beim Elfmeter bestimmt der Stick die Ecke. Zu viel Kraft heißt: Ball in den Himmel.',
  'Im Training kannst du alles in Ruhe gegen den Torwart üben.'
];

FK.SETTINGS_KEY = 'easygames.fabelkick.v1.settings';
FK.SAVE_KEY = 'easygames.fabelkick.v1';
FK.defaultSettings = () => ({ half: 3, diff: 1, gfx: 'auto', cam: 'tv', sound: true, music: true, vibe: true, arena: 'dschungel', radar: true, jubel: 'auto', wetter: 'klar', platz: 'hof', replay: true, komm: true });

FK.loadJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? Object.assign(d, v) : d; } catch (e) { return d; } };
FK.saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privat/voll */ } };
FK.settings = FK.loadJSON(FK.SETTINGS_KEY, FK.defaultSettings());
FK.save = FK.loadJSON(FK.SAVE_KEY, { wins: 0, draws: 0, losses: 0, goals: 0, cups: 0, games: 0, best: 0, cup: null });
FK.persist = () => { FK.saveJSON(FK.SAVE_KEY, FK.save); FK.saveJSON(FK.SETTINGS_KEY, FK.settings); };
FK.teamById = id => FK.TEAMS.find(t => t.id === id) || FK.TEAMS[0];
FK.arenaById = id => FK.ARENEN.find(a => a.id === id) || FK.ARENEN[0];
FK.platzById = id => FK.PLAETZE.find(a => a.id === id) || FK.PLAETZE[0];
FK.TIPS = [
  'Halte die Schusstaste für mehr Kraft. Ist der Balken rot, fliegt der Ball gern übers Tor.',
  'Drück Schuss, solange die Flanke noch in der Luft ist. Dein Spieler köpft, schießt volley oder macht einen Fallrückzieher.',
  'Ein Steilpass wirkt am besten, wenn dein Stürmer schon losläuft. Achte auf die Abseitslinie.',
  'Tricks füllen die Fabelkraft. Im Sprint hebst du den Ball mit dem Regenbogen über den Gegner.',
  'Mit voller Fabelkraft und dem Ball vor dem Tor zündest du den Fabelschuss deines Teams.',
  'Grätschen von hinten geben Gelb. Wer zweimal Gelb sieht, muss vom Platz.',
  'Auf der Straße ist die Bande dein Mitspieler. Spiel dir den Ball selbst vor.',
  'Beim Elfmeter gegen dich hältst du den Stick in die Richtung, in die dein Torwart springen soll.',
  'Man erzählt sich, auf der Startseite wirke eine uralte Tastenfolge: hoch, hoch, runter, runter …',
  'Wer sieben Mal auf das Logo tippt, sollte hinterher auf seine Füße achten.'
];
