/* Funkrenner – Inhalte: Welten, Level, Helden, Werkstatt, Aufträge, Erfolge. */
export const WELTEN = [
  { id: 'dschungel', name: 'Smaragd-Dschungel', kurz: 'Dschungel', icon: '🌴', col: '#5fd84a', col2: '#0d3b22', boss: 'Donnerfaust', bossArt: 'Blechgorilla', text: 'Moosbedeckte Tempelwege hoch über dem Fluss.',
    lauf: ['Tor der Lianen', 'Moosbrücken', 'Steingesichter', 'Herz des Tempels'], blitz: ['Blätterdach-Raserei', 'Tempelsturz'] },
  { id: 'korallen', name: 'Korallenreich', kurz: 'Unterwasser', icon: '🪸', col: '#2fd8e8', col2: '#06314f', boss: 'Kapitän Achtarm', bossArt: 'Gepanzerter Krake', text: 'Unter den Wellen: Riffe, Wracks und leuchtende Quallen.',
    lauf: ['Sandbank', 'Fächergarten', 'Wrackpassage', 'Leuchtgraben'], blitz: ['Strömungsrausch', 'Riffspirale'] },
  { id: 'himmel', name: 'Wolkenreich', kurz: 'Himmel', icon: '☁️', col: '#7fb8ff', col2: '#2a4aa8', boss: 'Sturmschwinge', bossArt: 'Goldfalke', text: 'Marmorstraßen zwischen schwebenden Inseln.',
    lauf: ['Morgenwolken', 'Säulenallee', 'Ballonhafen', 'Palast der Winde'], blitz: ['Freier Fall', 'Regenbogenkurs'] },
  { id: 'zauber', name: 'Zauberwald', kurz: 'Fantasy', icon: '🍄', col: '#c07aff', col2: '#1f1250', boss: 'Amethyra', bossArt: 'Kristalldrache', text: 'Riesenpilze, Runensteine und ein Schloss im Mondlicht.',
    lauf: ['Pilzlichtung', 'Runenpfad', 'Kristallhain', 'Schloss im Mondlicht'], blitz: ['Mondscheinjagd', 'Kristallwirbel'] },
  { id: 'neon', name: 'Funkstadt Neon', kurz: 'Neonstadt', icon: '📡', col: '#ff3dc8', col2: '#140a34', boss: 'DJ Übersteuert', bossArt: 'Lautsprecher-Koloss', text: 'Regennasse Straßen, Sendemasten und Bässe bis zum Morgen.',
    lauf: ['Antennenviertel', 'Boxenmeile', 'Hochbahn', 'Sendezentrale'], blitz: ['Nachtexpress', 'Frequenzjagd'] },
  { id: 'glut', name: 'Glutkern', kurz: 'Vulkan', icon: '🌋', col: '#ff7a2a', col2: '#3a0a08', boss: 'Graf Rauschenberg', bossArt: 'Herr des Rauschens', text: 'Basalt, Lava und die Festung des Grafen.',
    lauf: ['Aschefelder', 'Schädelpass', 'Lavastraße', 'Festung des Grafen'], blitz: ['Glutstrom', 'Finale Frequenz'] }
];
export const HELDEN = [
  { id: 'zisch', name: 'Zisch', art: 'Funkigel', icon: '🦔', preis: 0, spruch: '„Blinzel nicht. Du verpasst mich sonst.“', tempo: 5, sprung: 3, kraft: 3, v: 1.06, j: 1, perk: 'Blitzstart: 6 % schneller', kr: 'kugel', krName: 'Kugelblitz', krText: 'Rollt 5 Sekunden als Funkenkugel durch alle Hindernisse.' },
  { id: 'fenna', name: 'Fenna', art: 'Fährtenfüchsin', icon: '🦊', preis: 600, spruch: '„Jede Ruine hat einen zweiten Ausgang.“', tempo: 3, sprung: 4, kraft: 3, v: 1, j: 1.03, mag: 1.5, perk: 'Spürnase: Funken aus größerer Entfernung', kr: 'sinn', krName: 'Fuchssinn', krText: 'Verlangsamt die Welt 6 Sekunden und zieht Funken an.' },
  { id: 'ori', name: 'Ori', art: 'Tiefsee-Axolotl', icon: '🌊', preis: 900, spruch: '„Alles wächst nach. Auch Mut.“', tempo: 2, sprung: 3, kraft: 5, v: .98, j: 1, leben: 1, perk: 'Regeneration: ein Herz mehr, behält beim Treffer mehr Funken', kr: 'blase', krName: 'Schutzblase', krText: '9 Sekunden unverwundbar, auch Abgründe tragen dich.' },
  { id: 'taps', name: 'Taps', art: 'Bass-Panda', icon: '🐼', preis: 1400, spruch: '„Ich höre den Beat. Der Boden auch.“', tempo: 2, sprung: 2, kraft: 5, v: .98, j: .98, schild: 1, perk: 'Dickes Fell: startet mit Schild', kr: 'stampf', krName: 'Bassstampfer', krText: 'Fegt 80 Meter Strecke frei und macht kurz unverwundbar.' },
  { id: 'nara', name: 'Nara', art: 'Mondhäsin', icon: '🐰', preis: 2000, spruch: '„Oben ist immer noch Platz.“', tempo: 4, sprung: 5, kraft: 2, v: 1.02, j: 1.1, doppel: 1, perk: 'Doppelsprung im Abenteuerlauf', kr: 'mond', krName: 'Mondlicht', krText: '10 Sekunden doppelte Funken und doppelte Punkte.' },
  { id: 'klonk', name: 'Klonk', art: 'Radio-Roboter', icon: '🤖', preis: 2800, spruch: '„Empfang: hervorragend. Zweifel: 0 Prozent.“', tempo: 4, sprung: 3, kraft: 4, v: 1.03, j: 1, lad: 1.35, perk: 'Starkstrom: lädt Kraft und Boost 35 % schneller', kr: 'flug', krName: 'Düsenflug', krText: 'Fliegt 6 Sekunden über alles hinweg und sammelt Funken.' }
];
export const WERKSTATT = [
  { id: 'magnet', name: 'Magnet', icon: '🧲', text: 'Magnet wirkt länger und weiter', max: 5, preis: [100, 220, 420, 750, 1200] },
  { id: 'schild', name: 'Schild', icon: '🛡️', text: 'Nach einem Schildbruch länger unverwundbar, ab Stufe 3 Start mit Schild', max: 5, preis: [120, 260, 480, 850, 1300] },
  { id: 'doppel', name: 'Doppelfunken', icon: '✖️', text: 'Doppelfunken halten länger', max: 5, preis: [100, 220, 420, 750, 1200] },
  { id: 'kraft', name: 'Heldenkraft', icon: '⚡', text: 'Heldenkraft lädt schneller', max: 5, preis: [150, 320, 600, 1000, 1600] },
  { id: 'boost', name: 'Boosttank', icon: '🔥', text: 'Boost im Blitzlauf hält länger', max: 5, preis: [150, 320, 600, 1000, 1600] }
];
/* ---------- Abenteuerlauf: 4 Level je Welt + Endlos ---------- */
export function laufLevel(w, i) {
  const s = w * .55 + i; return { modus: 'lauf', welt: w, nr: i, name: WELTEN[w].lauf[i], ziel: 750 + i * 170 + w * 45, v0: 12 + s * .75, v1: 15.5 + s * 1.0, stufe: Math.min(5, i + w * .5 + .2), saat: 4100 + w * 131 + i * 17, tag: i === 3 ? 1 : 0 };
}
export const endlos = (w, saat) => ({ modus: 'lauf', endlos: true, welt: w, nr: 9, name: 'Endloslauf', ziel: 1e9, v0: 12.5 + w * .3, v1: 27, stufe: .4, saat, tag: 0 });
/* ---------- Blitzlauf: Baupläne je Akt (Bausteine siehe js/blitz-bau.js) ---------- */
export const AKTE = [
  ['start lauf kurven looping | huegel kette lauf stachel | rampe seite schraube kurven | abfahrt gegner plattform looping | schienen lauf rampe', 'start abfahrt looping kurven kette | seite rampe stachel schraube | spirale gegner plattform doppelloop | schienen huegel kette lauf | feder abfahrt looping kurven'],
  ['start kurven lauf schraube huegel | looping stachel plattform kurven | schienen gegner seite rampe | kette abfahrt doppelloop | lauf feder kurven', 'start spirale kette looping lauf | seite plattform stachel kurven | abfahrt schraube schienen gegner | rampe huegel doppelloop feder | seite2 kette kurven looping'],
  ['start feder lauf looping kette | plattform kurven schienen rampe | abfahrt stachel schraube gegner | seite kette spirale lauf | doppelloop rampe kurven', 'start schraube schienen kette rampe | looping plattform feder kurven | seite2 abfahrt stachel doppelloop | gegner kette schraube spirale | schienen rampe lauf'],
  ['start lauf spirale kette stachel | seite looping schraube huegel | plattform gegner schienen kurven | rampe doppelloop kette abfahrt | feder seite2 looping', 'start doppelloop kette kurven stachel | schienen plattform spirale rampe | gegner schraube seite2 abfahrt | feder looping kette lauf | stachel schienen doppelloop'],
  ['start schienen lauf looping stachel | kurven kette rampe schraube | seite2 gegner abfahrt doppelloop | plattform schienen kette feder | stachel kurven looping', 'start abfahrt doppelloop schienen kette | stachel spirale gegner schraube | seite2 rampe plattform looping | schienen feder stachel kette | abfahrt doppelloop kurven'],
  ['start stachel looping kette rampe | schienen gegner seite2 schraube | plattform abfahrt doppelloop stachel | spirale kette feder schienen | gegner rampe looping kurven', 'start doppelloop stachel kette schienen | abfahrt schraube seite2 plattform | gegner spirale rampe stachel | feder kette schienen doppelloop | stachel abfahrt schraube kette looping']
];
export function blitzLevel(w, i) { return { modus: 'blitz', welt: w, nr: i, name: WELTEN[w].blitz[i], plan: AKTE[w][i], stufe: w + i * .5, saat: 700 + w * 41 + i * 7, tag: i ? 1 : 0 }; }
export const bossLevel = w => ({ modus: 'blitz', boss: true, welt: w, nr: 2, name: WELTEN[w].boss, stufe: w, saat: 990 + w, tag: 1 });
/* ---------- Aufträge (immer drei offen) ---------- */
export const AUFTRAEGE = [
  ['funken', 'Sammle {n} Funken', [150, 400, 900, 2000, 4000]], ['meter', 'Laufe {n} Meter', [1500, 4000, 10000, 25000, 60000]], ['bots', 'Zerstöre {n} Störbots', [15, 40, 100, 220, 500]], ['sprung', 'Springe {n}-mal', [40, 120, 300, 700, 1500]],
  ['kraft', 'Setze die Heldenkraft {n}-mal ein', [3, 8, 20, 45, 100]], ['loop', 'Laufe durch {n} Loopings', [4, 12, 30, 70, 150]], ['ecken', 'Nimm {n} Abzweigungen', [10, 30, 80, 180, 400]], ['sterne', 'Finde {n} Sternkristalle', [3, 8, 18, 36, 60]], ['bosse', 'Besiege {n} Bosse', [1, 3, 6, 12, 25]], ['rutsch', 'Rutsche oder rolle {n}-mal', [25, 80, 200, 450, 1000]], ['ziel', 'Lande {n} Zielsprünge', [15, 50, 130, 300, 700]], ['fehlerfrei', 'Beende {n} Level ohne Treffer', [1, 3, 8, 16, 30]]
];
export const auftragLohn = [80, 180, 350, 650, 1200];
export const TIPPS = ['Drück Springen in der Luft: Im Blitzlauf zielt dein Held automatisch auf den nächsten Gegner.', 'Rollen macht dich bergab schneller, auf gerader Strecke langsamer.', 'An der Abzweigung entscheidest du rechtzeitig: Der Pfeil zeigt die Richtung.', 'Volle Heldenkraft? Die Aktionstaste zündet sie.', 'Drei Sternkristalle stecken in jedem Abenteuer-Level.', 'Rote Stachelbots kannst du nur mit Boost oder Stampfer knacken.', 'Orange Balken: springen. Blaue Balken: rutschen.', 'Ein sauberer Blitzlauf ohne Sturz bringt den S-Rang.', 'Tägliche Strecke: Alle laufen dieselbe – nur der Rekord zählt.'];
