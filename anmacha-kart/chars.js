/* Kart Rush: Fahrer und Karts (reine Daten; Modelle in assets/fahrer/, Karts in gfx/karts.js).
   acc = Hauptlack des Karts, body = Zweitlack, sp = Spezial-Item im Tandem. */
const CHARS = [
  // Echte Leute: RicoReWi und das AnMaCha-Team
  { id: 'rico', name: 'RicoReWi', emoji: '🎙️', kind: 'RicoReWi World', gr: 'real', acc: '#0a84ff', body: '#ffffff', sp: 'comet', text: 'Der Chef am Mikro – und am Lenkrad.' },
  { id: 'marco', name: 'Marco', emoji: '🎧', kind: 'AnMaCha-Team', gr: 'real', acc: '#ff7a1a', body: '#1c1e28', sp: 'giga', text: 'Bärenruhig, bis die Ampel grün wird.' },
  { id: 'andrew', name: 'Andrew', emoji: '🎚️', kind: 'AnMaCha-Team', gr: 'real', acc: '#1fb86a', body: '#ffe14a', sp: 'fire', text: 'Mischt jedes Feld auf.' },
  { id: 'andy', name: 'Andy', emoji: '📋', kind: 'AnMaCha-Team', gr: 'real', acc: '#e8242a', body: '#ffffff', sp: 'giga', text: 'Hemd gebügelt, Gegner auch.' },
  { id: 'teresa', name: 'Teresa', emoji: '🌺', kind: 'AnMaCha-Team', gr: 'real', acc: '#ff2d95', body: '#ffe8f4', sp: 'heart', text: 'Lächelt – und zieht innen vorbei.' },
  // Zotik in beiden Fassungen
  { id: 'zotik', name: 'Zotik', emoji: '🦊', kind: 'ZOTIK · neu', gr: 'fantasie', acc: '#ff6a1a', body: '#3a2a6a', sp: 'fire', text: 'Der Fuchsheld in neuer Rüstung.' },
  { id: 'zotik-classic', name: 'Zotik Classic', emoji: '🦊', kind: 'ZOTIK · Original', gr: 'fantasie', acc: '#2f9a45', body: '#ffb04a', sp: 'heart', text: 'Das Original mit grünem Schal.' },
  // Leute aus RicoReWi World
  { id: 'valentina', name: 'Valentina', emoji: '🌹', kind: 'RicoReWi World', gr: 'real', acc: '#8a2be2', body: '#ffd24a', sp: 'comet', text: 'Kennt jede Kurve der Stadt.' },
  { id: 'malik', name: 'Malik', emoji: '🏙️', kind: 'RicoReWi World', gr: 'real', acc: '#1a5ae8', body: '#ffffff', sp: 'fire', text: 'Kapuze auf, Vollgas.' },
  { id: 'nala', name: 'Nala', emoji: '✨', kind: 'RicoReWi World', gr: 'real', acc: '#ffb01e', body: '#4a1a5a', sp: 'heart', text: 'Locken, Lachen, Ladedruck.' },
  { id: 'leo', name: 'Leo', emoji: '⚽', kind: 'RicoReWi World', gr: 'real', acc: '#f4f6fa', body: '#16181f', sp: 'giga', text: 'Schießt am liebsten von hinten.' },
  { id: 'dex', name: 'Dex', emoji: '🎤', kind: 'RicoReWi World', gr: 'real', acc: '#20c8b8', body: '#20222c', sp: 'comet', text: 'Beats im Ohr, Podium im Blick.' },
  { id: 'amira', name: 'Amira', emoji: '🌙', kind: 'RicoReWi World', gr: 'real', acc: '#5a7a2a', body: '#fff4d8', sp: 'heart', text: 'Fährt so sauber wie sonst keine.' },
  { id: 'tarek', name: 'Tarek', emoji: '🏜️', kind: 'RicoReWi World', gr: 'real', acc: '#c8102e', body: '#fff6e8', sp: 'giga', text: 'Wüstensand ist sein Asphalt.' },
  { id: 'amara', name: 'Käpt’n Amara', emoji: '⚓', kind: 'RicoReWi World', gr: 'real', acc: '#0a2a6a', body: '#ffd24a', sp: 'comet', text: 'Volle Kraft voraus!' },
  { id: 'flo', name: 'Feuer-Flo', emoji: '🚒', kind: 'RicoReWi World', gr: 'real', acc: '#d81e1e', body: '#ffe01e', sp: 'fire', text: 'Löscht Brände. Und Vorsprünge.' },
  { id: 'palme', name: 'Palme', emoji: '🌴', kind: 'RicoReWi World', gr: 'real', acc: '#12b0a0', body: '#ff6ab0', sp: 'giga', text: 'Niemand kennt sein Gesicht.' },
  // Oma-Welt
  { id: 'erna', name: 'Oma Erna', emoji: '👵', kind: 'Oma-Welt', gr: 'real', ac: 'oma', acc: '#ff8ac0', body: '#fff4e0', sp: 'giga', text: 'Kaffee um drei, Pokal um halb vier.' },
  { id: 'kalle', name: 'Opa Kalle', emoji: '👴', kind: 'Oma-Welt', gr: 'real', ac: 'oma', acc: '#4a7a5a', body: '#e8d8b0', sp: 'fire', text: 'Früher war mehr Hubraum.' },
  // Fantasie
  { id: 'mira', name: 'Mira', emoji: '💧', kind: 'ZOTIK-Gefährtin', gr: 'fantasie', acc: '#2a7ae8', body: '#c8f0ff', sp: 'heart', text: 'Wasser findet immer die Ideallinie.' },
  { id: 'nia', name: 'Nia', emoji: '🏹', kind: 'ZOTIK-Gefährtin', gr: 'fantasie', acc: '#3a9a3a', body: '#e8ffd0', sp: 'comet', text: 'Zielt genau – auch mit Raketen.' },
  { id: 'rovan', name: 'Rovan', emoji: '🛡️', kind: 'ZOTIK-Gefährte', gr: 'fantasie', acc: '#1a4a9a', body: '#c8a060', sp: 'giga', text: 'Stellt sich vor jeden Turbo.' },
  { id: 'prof', name: 'Professorium', emoji: '🔬', kind: 'ZOTIK-Gefährte', gr: 'fantasie', acc: '#e8dcb8', body: '#6a4a30', sp: 'comet', text: 'Hat das Rennen schon berechnet.' },
  { id: 'aurelia', name: 'Aurelia', emoji: '⚔️', kind: 'Kriegerin', gr: 'fantasie', acc: '#ffc21e', body: '#7a3a2a', sp: 'fire', text: 'Goldenes Haar, eiserner Wille.' },
  { id: 'ritter', name: 'Sir Blech', emoji: '🏰', kind: 'Ritter', gr: 'fantasie', acc: '#2a5a8a', body: '#d8dce4', sp: 'giga', text: 'Quietscht nur in den Kurven.' },
  { id: 'raven', name: 'Raven', emoji: '🦅', kind: 'Schattenkrieger', gr: 'fantasie', acc: '#20222c', body: '#8a2be2', sp: 'comet', text: 'Schon vorbei, bevor du ihn siehst.' },
  { id: 'magier', name: 'Merlox', emoji: '🔮', kind: 'Magier', gr: 'fantasie', acc: '#b01828', body: '#2a3ae0', sp: 'comet', text: 'Bremsen? Weggezaubert.' },
  { id: 'taschi', name: 'Taschi', emoji: '🐰', kind: 'TASCHI', gr: 'fantasie', acc: '#b08ae8', body: '#ffffff', sp: 'heart', text: 'Müde Augen, hellwacher Fuß.' },
  { id: 'koko', name: 'Koko', emoji: '🐵', kind: 'Dschungel', gr: 'fantasie', acc: '#ffd21e', body: '#5a8a2a', sp: 'fire', text: 'Wirft Bananen nur mit Absicht.' },
  { id: 'sporo', name: 'Sporo', emoji: '🍄', kind: 'Pilzkrieger', gr: 'fantasie', acc: '#8a1e24', body: '#2a7a78', sp: 'heart', text: 'Klein, rund, unaufhaltsam.' },
  { id: 'magmo', name: 'Magmo', emoji: '🌋', kind: 'Lava-Golem', gr: 'fantasie', acc: '#ff5a14', body: '#1c3a6a', sp: 'giga', text: 'Kalt außen, 1200 Grad innen.' },
  { id: 'krax', name: 'Krax', emoji: '😈', kind: 'Kobold', gr: 'fantasie', acc: '#a81e34', body: '#ff9a3a', sp: 'fire', text: 'Hält sich an keine Regel.' },
  { id: 'puggo', name: 'Puggo', emoji: '👹', kind: 'Sumpfwesen', gr: 'fantasie', acc: '#6a8a1e', body: '#c89a4a', sp: 'giga', text: 'Große Ohren, großer Rammschutz.' },
  { id: 'buhu', name: 'Buhu', emoji: '👻', kind: 'Gespenst', gr: 'fantasie', acc: '#e8ecff', body: '#7a5ae8', sp: 'heart', text: 'Fährt durch jede Lücke.' }
];
/* Kart-Typen (Werte als Faktoren): mv Tempo, ma Beschleunigung, mt Lenken, mr Gelände (Tempo neben der Strecke), md Drift-Aufladung, mw Gewicht */
const KARTS = [
  { id: 'allrounder', name: 'Rush GT', emoji: '🏎️', mv: 1, ma: 1, mt: 1, mr: 0.55, md: 1, mw: 1, desc: 'Ausgewogen – gut für den Einstieg' },
  { id: 'flitzer', name: 'Volt F1', emoji: '⚡', mv: 1.07, ma: 0.92, mt: 0.9, mr: 0.5, md: 1, mw: 0.9, desc: 'Höchstes Tempo, träge in Kurven' },
  { id: 'buggy', name: 'Dünenfuchs', emoji: '🚙', mv: 0.97, ma: 1.02, mt: 1.08, mr: 0.82, md: 1, mw: 1, desc: 'Fährt auch neben der Strecke fast voll' },
  { id: 'cruiser', name: 'Big Block', emoji: '🚛', mv: 1, ma: 0.88, mt: 0.94, mr: 0.55, md: 1, mw: 1.4, desc: 'Schwer – rammt Gegner einfach weg' },
  { id: 'dragster', name: 'Nitro-Dragster', emoji: '🚀', mv: 1.03, ma: 1.22, mt: 0.84, mr: 0.5, md: 0.9, mw: 1, desc: 'Brutale Beschleunigung' },
  { id: 'wolke', name: 'Nimbus', emoji: '☁️', mv: 0.94, ma: 1.05, mt: 1.16, mr: 0.6, md: 1.3, mw: 0.8, desc: 'Wendig, lädt Drift-Turbos schnell auf' },
  { id: 'monster', name: 'Monster-Truck', emoji: '🛻', mv: 0.97, ma: 0.95, mt: 0.95, mr: 0.9, md: 0.95, mw: 1.35, desc: 'Riesenräder: Gelände egal, schwer und robust' },
  { id: 'retro', name: 'Roadster 58', emoji: '🚗', mv: 1.02, ma: 0.97, mt: 1.05, mr: 0.55, md: 1.12, mw: 1.1, desc: 'Klassiker mit gutem Drift und solidem Tempo' },
  { id: 'gleiter', name: 'Sternengleiter', emoji: '🛸', mv: 1.05, ma: 1.0, mt: 0.96, mr: 0.65, md: 1.15, mw: 0.85, desc: 'Schwebt flink, starke Mini-Turbos, leicht' },
  { id: 'funkbus', name: 'Funk-Bus', emoji: '🚌', mv: 0.98, ma: 0.9, mt: 0.92, mr: 0.6, md: 0.92, mw: 1.5, desc: 'Der Schwerste im Feld – schiebt alle beiseite' },
  { id: 'rollator', name: 'Raketen-Rollator', emoji: '🦼', mv: 1.0, ma: 1.06, mt: 1.06, mr: 0.62, md: 1.08, mw: 0.95, desc: 'Gehwagen mit Raketenantrieb und Einkaufskorb' }
];
if (typeof module !== 'undefined') module.exports = { CHARS, KARTS };
