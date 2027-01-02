'use strict';
/* Casino – alle Spielautomaten als Daten. pay: { Anzahl: Faktor × Einheit } (Einheit = Einsatz / unit),
   Scatter zahlt × Gesamteinsatz. scale wird von tests/logic-tests.js --calibrate ermittelt (Ziel-Auszahlungsquote ca. 95 %).
   Symbol-Zeichnungen: art (sonst id) → symbols.js. */
(function (G) {
  const LET = (w, hi) => [
    { id: 'A', w: w[0], pay: hi ? { 3: 15, 4: 40, 5: 150 } : { 3: 10, 4: 30, 5: 100 } },
    { id: 'K', w: w[1], pay: hi ? { 3: 15, 4: 40, 5: 150 } : { 3: 10, 4: 30, 5: 100 } },
    { id: 'Q', w: w[2], pay: { 3: 5, 4: 25, 5: 100 } },
    { id: 'J', w: w[3], pay: { 3: 5, 4: 25, 5: 100 } },
    { id: 'T', art: '10', w: w[4], pay: { 3: 5, 4: 25, 5: 100 } }
  ];

  const MACHINES = [
    { id: 'gold-reels', title: 'Royal Gold Reels', scale: 0.87526, tag: 'Schatzkammer · 20 Linien · Freispiele', reels: 5, rows: 3, lines: 'l20', cover: ['ring', 'seven', 'chalice'],
      theme: { a: '#ffb11f', b: '#ff2d95', c: '#8b5cf6', bg: '#170a2e', tile: ['#241a46', '#120c26'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 137, 4: 685, 5: 3425 } },
        { id: 'diamond', w: 4, pay: { 3: 103, 4: 411, 5: 1713 } },
        { id: 'crown', w: 5, pay: { 3: 68, 4: 274, 5: 1096 } },
        { id: 'bell', w: 7, pay: { 3: 41, 4: 137, 5: 616 } },
        { id: 'logo1', art: 'ring', w: 9, pay: { 3: 27, 4: 82, 5: 342 } },
        { id: 'logo2', art: 'chalice', w: 10, pay: { 3: 21, 4: 68, 5: 274 } },
        { id: 'logo3', art: 'scepter', w: 11, pay: { 3: 16, 4: 55, 5: 206 } },
        { id: 'logo4', art: 'coinstack', w: 12, pay: { 3: 11, 4: 34, 5: 123 } },
        { id: 'logo5', art: 'clover', w: 12, pay: { 3: 8, 4: 27, 5: 103 } },
        { id: 'wild', w: [0, 3, 3, 3, 0], name: 'Wild' },
        { id: 'scatter', art: 'bonus', w: 2, name: 'Bonus' },
        { id: 'studio', art: 'chest', w: [3.4, 0, 3.4, 0, 3.4], name: 'Schatzkammer-Bonus' }
      ],
      wild: 'wild', scatter: { id: 'scatter', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 10, 5: 10 }, retrigger: 5 }, freeMult: 2,
      bonus: { id: 'studio', type: 'pick', trigger: 3, picks: { 3: 3 }, items: 12, faces: ['ring', 'chalice', 'scepter', 'coinstack', 'crown'],
        prizes: [[30, 2], [25, 3], [18, 5], [12, 8], [8, 10], [4, 15], [2, 25], [0.8, 50], [0.2, 100]] },
      info: 'Wild ersetzt alle Symbole außer Bonus und Schatztruhe. 3 oder mehr Bonus-Symbole lösen 10 Freispiele mit doppeltem Gewinn aus (erneut auslösbar: +5). 3 Schatztruhen auf Walze 1, 3 und 5 öffnen die Schatzkammer: Wähle 3 von 12 Schätzen, jeder verbirgt einen Gewinn.' },

    { id: 'nugget-rush', title: 'Nugget Rush', scale: 1.46694, fix: { 'J:4': 2.5, 'lamp:5': 25 }, tag: '20 Linien · Nugget-Feature · bis zu 3 Felder', reels: 5, rows: 3, lines: 'l20', cover: ['tnt', 'nugget', 'gem:#ffd24a'],
      theme: { a: '#ffc53d', b: '#d9480f', c: '#f59e0b', bg: '#120b04', tile: ['#2b1d0e', '#110a03'] },
      symbols: [
        { id: 'gemGold', art: 'gem:#ffd24a', w: 3, pay: { 3: 50, 4: 200, 5: 1000 } },
        { id: 'gemGreen', art: 'gem:#4ade80', w: 4, pay: { 3: 40, 4: 150, 5: 500 } },
        { id: 'lamp', art: 'emoji:🏮', w: 5, pay: { 3: 30, 4: 100, 5: 300 } },
        { id: 'pick', art: 'emoji:⛏️', w: 6, pay: { 3: 20, 4: 60, 5: 200 } },
        ...LET([9, 9, 10, 10, 10]).slice(0, 4),
        { id: 'wild', art: 'tnt', w: [0, 3, 3, 3, 0], name: 'Dynamit-Wild' },
        { id: 'nugget', art: 'nugget', w: 5.5, name: 'Goldnugget' }
      ],
      wild: 'wild',
      holdwin: { coin: 'nugget', trigger: 5, p: 0.07, respins: 3, windows: 3,
        values: [[40, 0.5], [30, 1], [16, 2], [8, 3], [4, 5], [1.6, 10], [0.7, 'MINI'], [0.3, 'MINOR'], [0.1, 'MAXI'], [0.03, 'SUPER']],
        jackpots: { MINI: 10, MINOR: 25, MAXI: 75, SUPER: 250, GRAND: 1000 } },
      info: '5 oder mehr Goldnuggets starten das Nugget-Feature: Nuggets bleiben liegen, 3 Respins, jedes neue Nugget setzt sie auf 3 zurück. Ist die mittlere Walze voll, öffnet sich ein zweites Feld (DOPPEL), dort genauso ein drittes (DREIFACH). Am Ende zählen alle Nuggets; sind alle drei Felder voll, gibt es den GRAND.' },

    { id: 'fruit-blaze', title: 'Fruit Blaze', scale: 0.87542, fix: { 'seven:5': 500 }, tag: 'Klassik · 10 Linien · Früchte', reels: 5, rows: 3, lines: 'l10',
      theme: { a: '#ff5a1f', b: '#ffd23f', c: '#ff1f4b', bg: '#2a0606', tile: ['#3a0d0d', '#1a0404'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100, 4: 1000, 5: 5000 } },
        { id: 'melon', w: 5, pay: { 3: 50, 4: 125, 5: 500 } },
        { id: 'grapes', w: 5, pay: { 3: 50, 4: 125, 5: 500 } },
        { id: 'plum', w: 7, pay: { 3: 20, 4: 50, 5: 200 } },
        { id: 'orange', w: 7, pay: { 3: 20, 4: 50, 5: 200 } },
        { id: 'lemon', w: 7, pay: { 3: 20, 4: 50, 5: 200 } },
        { id: 'cherry', w: 7, pay: { 2: 5, 3: 20, 4: 50, 5: 200 } },
        { id: 'star', w: 2, name: 'Stern' }
      ],
      scatter: { id: 'star', pay: { 3: 2, 4: 10, 5: 50 } },
      info: 'Klassischer Früchte-Slot ohne Wild: Kirschen zahlen schon ab 2. Sterne zahlen überall auf den Walzen.' },

    { id: 'diamond-7', title: 'Triple Diamond 7', scale: 0.29175, fix: { 'bar2:3': 2 }, tag: '3 Walzen · Diamant-Multiplikator', reels: 3, rows: 3, lines: 'l5x3',
      theme: { a: '#3be0ff', b: '#a855f7', c: '#ff2d55', bg: '#08122e', tile: ['#14214a', '#0a1028'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100 } },
        { id: 'bar3', w: 5, pay: { 3: 40 } },
        { id: 'bar2', w: 6, pay: { 3: 25 } },
        { id: 'bar1', w: 8, pay: { 3: 10 } },
        { id: 'cherry', w: 8, pay: { 2: 3, 3: 10 } },
        { id: 'wild', art: 'diamondWild', w: 2, pay: { 3: 1000 }, name: 'Diamant-Wild' },
        { id: 'blank', w: 4 }
      ],
      wild: 'wild', wildMult: 2, wildMultEach: true,
      info: 'Der Diamant ist Wild und verdoppelt jeden Liniengewinn, an dem er beteiligt ist (zwei Diamanten = ×4). 3 Diamanten zahlen den Höchstgewinn.' },

    { id: 'book-of-funk', title: 'Book of Funk', scale: 0.81270, fix: { 'vinyl:4': 10 }, tag: '10 Linien · Buch-Freispiele', reels: 5, rows: 3, lines: 'l10',
      theme: { a: '#ffcc33', b: '#c2410c', c: '#7c3aed', bg: '#1c1006', tile: ['#2e1d0c', '#140a03'] },
      symbols: [
        { id: 'mic', w: 2, pay: { 2: 10, 3: 100, 4: 1000, 5: 5000 } },
        { id: 'headphones', w: 3, pay: { 2: 5, 3: 40, 4: 400, 5: 2000 } },
        { id: 'vinyl', w: 4, pay: { 3: 30, 4: 100, 5: 750 } },
        { id: 'radio', w: 4, pay: { 3: 30, 4: 100, 5: 750 } },
        ...LET([7, 7, 8, 8, 8], true),
        { id: 'book', w: 1.5, name: 'Buch (Wild + Scatter)' }
      ],
      wild: 'book', book: true, scatter: { id: 'book', pay: { 3: 2, 4: 20, 5: 200 }, free: { 3: 10, 4: 10, 5: 10 }, retrigger: 10 },
      info: 'Das Buch ist Wild und Scatter zugleich. 3 Bücher lösen 10 Freispiele aus: Ein zufälliges Sondersymbol dehnt sich dann über ganze Walzen aus und zahlt auf allen Linien.' },

    { id: 'golden-dragon', title: 'Golden Dragon', scale: 1.80049, fix: { 'A:5': 4 }, tag: '243 Wege · Freispiele ×3', reels: 5, rows: 3, lines: 'ways', unit: 50,
      theme: { a: '#ffd24a', b: '#e11d48', c: '#16a34a', bg: '#2a0508', tile: ['#3d0b10', '#1c0306'] },
      symbols: [
        { id: 'dragon', art: 'emoji:🐉', w: 3, pay: { 3: 50, 4: 150, 5: 500 } },
        { id: 'tiger', art: 'emoji:🐯', w: 4, pay: { 3: 30, 4: 100, 5: 300 } },
        { id: 'koi', art: 'emoji:🐟', w: 5, pay: { 3: 20, 4: 60, 5: 200 } },
        { id: 'lantern', art: 'emoji:🏮', w: 6, pay: { 3: 15, 4: 40, 5: 150 } },
        { id: 'envelope', art: 'emoji:🧧', w: 6, pay: { 3: 10, 4: 30, 5: 100 } },
        ...LET([9, 9, 10, 10, 10]),
        { id: 'wild', w: [0, 3, 3, 3, 0], name: 'Wild' },
        { id: 'gong', art: 'gong', w: 2, name: 'Gong (Scatter)' }
      ],
      wild: 'wild', scatter: { id: 'gong', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 8, 4: 12, 5: 20 }, retrigger: 8 }, freeMult: 3,
      info: '243 Gewinnwege: gleiche Symbole auf benachbarten Walzen ab links zahlen, egal in welcher Reihe. 3 oder mehr Gongs bringen 8 bis 20 Freispiele mit dreifachem Gewinn.' },

    { id: 'gold-mine', title: 'Gold Mine Hold & Win', scale: 1.71901, tag: '25 Linien · Hold & Win · Jackpots', reels: 5, rows: 3, lines: 'l25',
      theme: { a: '#fbbf24', b: '#b45309', c: '#38bdf8', bg: '#140d05', tile: ['#2a1c0c', '#120a03'] },
      symbols: [
        { id: 'gemBlue', art: 'gem:#3be0ff', w: 3, pay: { 3: 50, 4: 200, 5: 1000 } },
        { id: 'gemRed', art: 'gem:#ff3355', w: 4, pay: { 3: 40, 4: 150, 5: 500 } },
        { id: 'gemGreen', art: 'gem:#34d399', w: 5, pay: { 3: 30, 4: 100, 5: 300 } },
        { id: 'pick', art: 'emoji:⛏️', w: 6, pay: { 3: 20, 4: 60, 5: 200 } },
        ...LET([9, 9, 10, 10, 10]).slice(0, 4),
        { id: 'wild', art: 'tnt', w: [0, 3, 3, 3, 0], name: 'Dynamit-Wild' },
        { id: 'coin', w: 6, name: 'Goldmünze' }
      ],
      wild: 'wild',
      holdwin: { coin: 'coin', trigger: 6, p: 0.075, respins: 3,
        values: [[40, 0.5], [30, 1], [16, 2], [8, 3], [4, 5], [1.6, 10], [0.6, 'MINI'], [0.2, 'MINOR'], [0.04, 'MAJOR']],
        jackpots: { MINI: 20, MINOR: 50, MAJOR: 200, GRAND: 1000 } },
      info: '6 oder mehr Goldmünzen starten Hold & Win: Die Münzen bleiben liegen, du hast 3 Respins, jede neue Münze setzt sie auf 3 zurück. Am Ende zählen alle Münzwerte; ein volles Feld bringt den GRAND-Jackpot.' },

    { id: 'neon-40', title: 'Neon 40 Hot', scale: 1.35067, fix: { 'melon:3': 0.6, 'orange:3': 0.3 }, tag: '4 Reihen · 40 Linien · Klassik', reels: 5, rows: 4, lines: 'l40', minBet: 40,
      theme: { a: '#ff2bd6', b: '#22d3ee', c: '#a3e635', bg: '#0b0420', tile: ['#1b0d3a', '#0a041a'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100, 4: 400, 5: 2000 } },
        { id: 'bell', w: 5, pay: { 3: 40, 4: 100, 5: 500 } },
        { id: 'melon', w: 7, pay: { 3: 20, 4: 60, 5: 250 } },
        { id: 'grapes', w: 7, pay: { 3: 20, 4: 60, 5: 250 } },
        { id: 'plum', w: 9, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'orange', w: 9, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'lemon', w: 10, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'cherry', w: 10, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'star', w: 3, name: 'Stern' }
      ],
      scatter: { id: 'star', pay: { 3: 2, 4: 10, 5: 50 } },
      info: '4 Reihen und 40 feste Linien im Neon-Look. Sterne zahlen überall auf den Walzen.' },

    { id: 'lucky-clover', title: 'Lucky Clover', scale: 1.12552, fix: { 'hat:3': 1.2, 'A:3': 0.4, 'K:3': 0.4, 'horseshoe:3': 1.5, 'beer:3': 0.8 }, tag: '25 Linien · Wild ×2 · Freispiele', reels: 5, rows: 3, lines: 'l25',
      theme: { a: '#4ade80', b: '#facc15', c: '#16a34a', bg: '#04180c', tile: ['#0c2e18', '#041409'] },
      symbols: [
        { id: 'clover', w: 3, pay: { 3: 50, 4: 200, 5: 1000 } },
        { id: 'horseshoe', w: 4, pay: { 3: 40, 4: 120, 5: 400 } },
        { id: 'hat', art: 'emoji:🎩', w: 5, pay: { 3: 30, 4: 80, 5: 250 } },
        { id: 'beer', art: 'emoji:🍺', w: 6, pay: { 3: 20, 4: 60, 5: 150 } },
        ...LET([8, 8, 9, 9, 9]),
        { id: 'wild', art: 'rainbowWild', w: [0, 3, 3, 3, 0], name: 'Regenbogen-Wild ×2' },
        { id: 'pot', art: 'emoji:💰', w: 2, name: 'Goldtopf (Scatter)' }
      ],
      wild: 'wild', wildMult: 2, scatter: { id: 'pot', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 15, 5: 20 }, retrigger: 10 },
      info: 'Gewinne mit Regenbogen-Wild zählen doppelt. 3 oder mehr Goldtöpfe bringen 10 bis 20 Freispiele.' },

    { id: 'red-hot-7', title: 'Red Hot Respin', scale: 0.37510, tag: '3 Walzen · Wild-Respin', reels: 3, rows: 3, lines: 'l5x3',
      theme: { a: '#ff3b30', b: '#ff9f0a', c: '#c2410c', bg: '#1f0303', tile: ['#360808', '#180202'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 150 } },
        { id: 'bell', w: 5, pay: { 3: 50 } },
        { id: 'bar3', w: 6, pay: { 3: 30 } },
        { id: 'cherry', w: 9, pay: { 2: 4, 3: 15 } },
        { id: 'lemon', w: 10, pay: { 3: 10 } },
        { id: 'wild', art: 'fireWild', w: [0, 1, 0], name: 'Feuer-Wild' }
      ],
      wild: 'wild', respin: { reel: 1 },
      info: 'Landet das Feuer-Wild auf der mittleren Walze, füllt es die ganze Walze und du bekommst einen Gratis-Respin, bei dem sie stehen bleibt.' },

    { id: 'eye-of-ra', title: 'Eye of Ra', scale: 0.87525, fix: { 'A:3': 1.5, 'K:3': 1.5, 'K:5': 15, 'falcon:5': 500 }, tag: '10 Linien · Freispiele mit Symbol-Upgrade', reels: 5, rows: 3, lines: 'l10',
      theme: { a: '#ffd24a', b: '#1e9bff', c: '#e0a630', bg: '#06142a', tile: ['#0e2346', '#050d1e'] },
      symbols: [
        { id: 'falcon', art: 'emoji:🦅', w: 3, pay: { 2: 10, 3: 100, 4: 1000, 5: 5000 } },
        { id: 'scarab', art: 'emoji:🪲', w: 4, pay: { 2: 5, 3: 40, 4: 400, 5: 2000 } },
        { id: 'vase', art: 'emoji:🏺', w: 5, pay: { 3: 30, 4: 100, 5: 750 } },
        ...LET([8, 8, 9, 9, 9], true),
        { id: 'wild', art: 'ew:👁️', w: [0, 1.5, 1.5, 1.5, 0], name: 'Auge des Ra (Wild)' },
        { id: 'pyramid', w: 1.3, name: 'Pyramide (Scatter)' }
      ],
      wild: 'wild', scatter: { id: 'pyramid', pay: { 3: 2, 4: 20, 5: 200 }, free: { 3: 12, 4: 12, 5: 12 }, retrigger: 12 }, maxFree: 60,
      freeFeature: { type: 'upgrade', order: ['T', 'J', 'Q', 'K'], extra: 1 },
      info: 'Das Auge ist Wild. 3 Pyramiden bringen 12 Freispiele. Jeder Freispiel mit Auge wertet das niedrigste Symbol auf (10 → B → D → K) und bringt einen Freispiel extra.' },

    { id: 'anubis', title: 'Tempel des Anubis', scale: 0.54019, fix: { 'K:5': 5, 'cobra:4': 12 }, tag: '20 Linien · Expanding Wild · Upgrade-Freispiele', reels: 5, rows: 3, lines: 'l20',
      cover: ['emoji:🐈‍⬛', 'pyramid', 'emoji:🐍'],
      theme: { a: '#f5c542', b: '#14b8a6', c: '#b45309', bg: '#0c0a06', tile: ['#2a2010', '#0e0a04'] },
      symbols: [
        { id: 'cat', art: 'emoji:🐈‍⬛', w: 3, pay: { 2: 10, 3: 100, 4: 1000, 5: 5000 } },
        { id: 'cobra', art: 'emoji:🐍', w: 4, pay: { 2: 5, 3: 40, 4: 400, 5: 2000 } },
        { id: 'urn', art: 'emoji:⚱️', w: 5, pay: { 3: 30, 4: 100, 5: 750 } },
        ...LET([7, 7, 8, 8, 8], true),
        { id: 'wild', art: 'ew:🐺', w: [0, 1.2, 1.2, 1.2, 0], name: 'Anubis (Wild, dehnt sich aus)' },
        { id: 'pyramid', w: 1.5, name: 'Pyramide (Scatter)' }
      ],
      wild: 'wild', expandWild: [1, 2, 3], scatter: { id: 'pyramid', pay: { 3: 2, 4: 20, 5: 200 }, free: { 3: 10, 4: 10, 5: 10 }, retrigger: 10 }, maxFree: 60,
      freeFeature: { type: 'upgrade', order: ['T', 'J', 'Q', 'K'] },
      info: 'Anubis ist Wild und dehnt sich auf den Walzen 2 bis 4 über die ganze Walze aus – im Grundspiel und in den Freispielen. 3 Pyramiden bringen 10 Freispiele. Jeder Freispiel mit Anubis wertet die niedrigsten Symbole auf (10 → B → D → K).' },

    { id: 'lady-luna', title: 'Lady Luna', scale: 0.44010, fix: { 'ring:3': 2.5, 'ring:5': 150, 'wild:3': 7.5 }, tag: '20 Linien · 15 Freispiele ×3', reels: 5, rows: 3, lines: 'l20',
      theme: { a: '#f0abfc', b: '#7c3aed', c: '#38bdf8', bg: '#120826', tile: ['#24104a', '#0e061e'] },
      symbols: [
        { id: 'ring', art: 'emoji:💍', w: 3, pay: { 2: 10, 3: 100, 4: 1000, 5: 5000 } },
        { id: 'ladybug', art: 'emoji:🐞', w: 4, pay: { 2: 2, 3: 25, 4: 125, 5: 750 } },
        { id: 'horseshoe', w: 4, pay: { 2: 2, 3: 25, 4: 125, 5: 750 } },
        { id: 'clover', w: 5, pay: { 3: 15, 4: 100, 5: 400 } },
        ...LET([7, 7, 8, 8, 8]),
        { id: 'wild', art: 'ew:🌙', w: [2, 2, 2, 2, 2], pay: { 2: 10, 3: 250, 4: 2500, 5: 9000 }, name: 'Mond (Wild, verdoppelt)' },
        { id: 'crystal', art: 'eb:🔮|BONUS', w: 2, name: 'Kristallkugel (Scatter)' }
      ],
      wild: 'wild', wildMult: 2, scatter: { id: 'crystal', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 15, 4: 15, 5: 15 }, retrigger: 15 }, freeMult: 3, maxFree: 180,
      info: 'Der Mond ist Wild und verdoppelt jeden Gewinn, an dem er beteiligt ist. 3 oder mehr Kristallkugeln bringen 15 Freispiele, in denen alle Gewinne dreifach zählen – erneut auslösbar.' },

    { id: 'pirate-pick', title: 'Pirate Treasure', scale: 1.46723, fix: { 'anchor:3': 3.5, 'gem:3': 2 }, tag: '20 Linien · Schatzkisten-Bonus', reels: 5, rows: 3, lines: 'l20',
      theme: { a: '#fbbf24', b: '#0ea5e9', c: '#dc2626', bg: '#04121c', tile: ['#0b2536', '#030c14'] },
      symbols: [
        { id: 'parrot', art: 'emoji:🦜', w: 3, pay: { 3: 50, 4: 250, 5: 1000 } },
        { id: 'anchor', art: 'emoji:⚓', w: 4, pay: { 3: 40, 4: 150, 5: 500 } },
        { id: 'ship', art: 'emoji:⛵', w: 5, pay: { 3: 30, 4: 100, 5: 300 } },
        { id: 'gem', art: 'gem:#ff3355', w: 6, pay: { 3: 20, 4: 60, 5: 200 } },
        ...LET([8, 8, 9, 9, 9]),
        { id: 'wild', art: 'ew:☠️', w: [0, 3, 3, 3, 0], name: 'Totenkopf (Wild)' },
        { id: 'chest', art: 'eb:💰|BONUS', w: [3, 0, 3, 0, 3], name: 'Schatzkiste (Bonus)' }
      ],
      wild: 'wild',
      bonus: { id: 'chest', type: 'pick', trigger: 3, picks: { 3: 4 }, items: 12, faces: ['emoji:🧰'],
        prizes: [[30, 3], [25, 5], [18, 8], [12, 12], [8, 15], [4, 25], [2, 40], [0.8, 75], [0.2, 200]] },
      info: '3 Schatzkisten auf Walze 1, 3 und 5 starten den Bonus: Wähle 4 von 12 Kisten, jede birgt einen Gewinn von bis zu 200 × Einsatz. Der Totenkopf ersetzt alle Symbole außer der Schatzkiste.' },

    { id: 'fortune-wheel', title: 'Fortune Wheel 7', scale: 0.55024, fix: { 'grapes:3': 0.6, 'bar3:5': 10 }, tag: '20 Linien · Bonusrad · Multiplikator-Freispiele', reels: 5, rows: 3, lines: 'l20',
      theme: { a: '#ffd24a', b: '#ef4444', c: '#22c55e', bg: '#1c0610', tile: ['#38101f', '#16040b'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100, 4: 500, 5: 2500 } },
        { id: 'bell', w: 4, pay: { 3: 50, 4: 200, 5: 750 } },
        { id: 'bar3', w: 5, pay: { 3: 30, 4: 100, 5: 400 } },
        { id: 'melon', w: 6, pay: { 3: 25, 4: 80, 5: 300 } },
        { id: 'grapes', w: 6, pay: { 3: 25, 4: 80, 5: 300 } },
        { id: 'plum', w: 8, pay: { 3: 10, 4: 40, 5: 150 } },
        { id: 'lemon', w: 8, pay: { 3: 10, 4: 40, 5: 150 } },
        { id: 'cherry', w: 8, pay: { 3: 10, 4: 40, 5: 150 } },
        { id: 'wild', w: [0, 3, 3, 3, 0], name: 'Wild' },
        { id: 'wheel', art: 'wheelBonus', w: [3, 0, 3, 0, 3], name: 'Bonusrad' }
      ],
      wild: 'wild',
      bonus: { id: 'wheel', type: 'wheel', trigger: 3,
        segs: [{ x: 10 }, { free: 8 }, { x: 20 }, { x: 5 }, { free: 10 }, { x: 50 }, { x: 10 }, { free: 12 }, { x: 25 }, { x: 5 }, { free: 15 }, { x: 100 }] },
      freeFeature: { type: 'multUp', step: 1, max: 10 },
      info: '3 Bonusräder auf Walze 1, 3 und 5 drehen das Glücksrad: bis zu 100 × Einsatz oder 8 bis 15 Freispiele. In den Freispielen steigt der Multiplikator nach jedem Gewinn um 1, bis ×10.' },

    { id: 'sticky-fire', title: 'Sticky Fire Fruits', scale: 0.67526, fix: { 'seven:4': 12 }, tag: '20 Linien · Freispiele mit klebenden Wilds', reels: 5, rows: 3, lines: 'l20',
      theme: { a: '#ff7a1a', b: '#ffd23f', c: '#e11d48', bg: '#220703', tile: ['#3a1006', '#170402'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100, 4: 400, 5: 2000 } },
        { id: 'star', art: 'diamond', w: 4, pay: { 3: 50, 4: 150, 5: 600 } },
        { id: 'melon', w: 6, pay: { 3: 25, 4: 75, 5: 250 } },
        { id: 'grapes', w: 6, pay: { 3: 25, 4: 75, 5: 250 } },
        { id: 'plum', w: 8, pay: { 3: 10, 4: 30, 5: 120 } },
        { id: 'orange', w: 8, pay: { 3: 10, 4: 30, 5: 120 } },
        { id: 'lemon', w: 9, pay: { 3: 10, 4: 30, 5: 120 } },
        { id: 'cherry', w: 9, pay: { 2: 4, 3: 10, 4: 30, 5: 120 } },
        { id: 'wild', art: 'fireWild', w: [0, 2, 2, 2, 0], name: 'Feuer-Wild' },
        { id: 'scatter', art: 'bonus', w: 2, name: 'Bonus (Scatter)' }
      ],
      wild: 'wild', scatter: { id: 'scatter', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 12, 5: 15 }, retrigger: 5 },
      freeFeature: { type: 'sticky' },
      info: '3 oder mehr Bonus-Symbole bringen 10 bis 15 Freispiele. Jedes Feuer-Wild, das in den Freispielen landet, bleibt bis zum Ende kleben.' },

    { id: 'joker-star', title: 'Joker Star', scale: 0.73344, fix: { 'orange:3': 1.5, 'lemon:5': 8 }, tag: '10 Linien · Joker · Freispiele ×2', reels: 5, rows: 3, lines: 'l10',
      theme: { a: '#c084fc', b: '#f43f5e', c: '#fde047', bg: '#14061f', tile: ['#26103a', '#10051a'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100, 4: 500, 5: 2500 } },
        { id: 'bell', w: 4, pay: { 3: 50, 4: 200, 5: 750 } },
        { id: 'melon', w: 6, pay: { 3: 30, 4: 80, 5: 300 } },
        { id: 'grapes', w: 6, pay: { 3: 30, 4: 80, 5: 300 } },
        { id: 'plum', w: 8, pay: { 3: 15, 4: 40, 5: 150 } },
        { id: 'orange', w: 8, pay: { 3: 15, 4: 40, 5: 150 } },
        { id: 'lemon', w: 9, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'cherry', w: 9, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'wild', art: 'jokerWild', w: [0, 3, 3, 3, 0], name: 'Joker (Wild)' },
        { id: 'star', w: 2, name: 'Stern (Scatter)' }
      ],
      wild: 'wild', scatter: { id: 'star', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 10, 5: 10 }, retrigger: 5 }, freeMult: 2,
      info: 'Der Joker ersetzt alle Früchte. 3 oder mehr Sterne lösen 10 Freispiele mit doppeltem Gewinn aus.' },

    { id: 'star-fruits', title: 'Star Fruits', scale: 0.68766, fix: { 'bell:5': 30 }, tag: '20 Linien · Stern-Scatter · Walking Wilds', reels: 5, rows: 3, lines: 'l20',
      cover: ['cherry', 'star', 'melon'],
      theme: { a: '#facc15', b: '#22c55e', c: '#ef4444', bg: '#04140a', tile: ['#0d2a16', '#041008'] },
      symbols: [
        { id: 'seven', w: 3, pay: { 3: 100, 4: 500, 5: 2500 } },
        { id: 'bell', w: 4, pay: { 3: 50, 4: 200, 5: 750 } },
        { id: 'melon', w: 6, pay: { 3: 30, 4: 80, 5: 300 } },
        { id: 'grapes', w: 6, pay: { 3: 30, 4: 80, 5: 300 } },
        { id: 'plum', w: 8, pay: { 3: 15, 4: 40, 5: 150 } },
        { id: 'orange', w: 8, pay: { 3: 15, 4: 40, 5: 150 } },
        { id: 'lemon', w: 9, pay: { 3: 10, 4: 30, 5: 100 } },
        { id: 'cherry', w: 9, pay: { 2: 5, 3: 10, 4: 30, 5: 100 } },
        { id: 'wild', w: [0, 2, 2, 2, 2], name: 'Wild' },
        { id: 'star', w: 2, name: 'Stern (Scatter)' }
      ],
      wild: 'wild', scatter: { id: 'star', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 12, 5: 15 }, retrigger: 5 }, maxFree: 60,
      freeFeature: { type: 'walk' },
      info: 'Klassische Früchte mit Stern-Scatter: Sterne zahlen überall. 3 Sterne bringen 10 Freispiele (4: 12, 5: 15). In den Freispielen laufen Wilds: Jedes Wild bleibt stehen und wandert bei jedem Freispiel eine Walze nach links, bis es die Walzen verlässt.' },

    { id: 'dragon-hoard', title: 'Dragon Hoard', scale: 1.80007, fix: { 'crown2:3': 1.5, 'K:3': 0.8, 'A:3': 0.8, 'A:4': 2 }, tag: '20 Linien · Drachen-Ei · Freispiele ×3', reels: 5, rows: 3, lines: 'l20', scene: 'night', cover: ['dragblue', 'dragred', 'draggreen'],
      theme: { a: '#ff7a1a', b: '#ffd24a', c: '#b91c1c', bg: '#1a0604', tile: ['#2e0c06', '#140402'] },
      symbols: [
        { id: 'dragred', name: 'Feuerdrache', w: 3, pay: { 3: 100, 4: 400, 5: 2000 } },
        { id: 'dragblue', name: 'Eisdrache', w: 4, pay: { 3: 60, 4: 250, 5: 1000 } },
        { id: 'draggreen', name: 'Walddrache', w: 5, pay: { 3: 40, 4: 150, 5: 600 } },
        { id: 'dragpurple', name: 'Schattendrache', w: 6, pay: { 3: 30, 4: 100, 5: 400 } },
        { id: 'crown2', name: 'Drachenkrone', w: 7, pay: { 3: 20, 4: 60, 5: 200 } },
        ...LET([9, 9, 10, 10, 10]),
        { id: 'wild', w: [0, 3, 3, 3, 0], name: 'Wild' },
        { id: 'egg', w: 2, name: 'Drachen-Ei (Scatter)' }
      ],
      wild: 'wild', scatter: { id: 'egg', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 12, 5: 15 }, retrigger: 5 }, freeMult: 3,
      info: 'Vier Drachen bewachen den Hort. Wild ersetzt alle Symbole außer dem Drachen-Ei. 3 oder mehr Dracheneier zahlen überall und bringen 10 bis 15 Freispiele, in denen jeder Gewinn dreifach zählt (erneut auslösbar: +5).' },

    { id: 'elven-realm', title: 'Elven Realm', scale: 1.37548, fix: { 'K:3': 0.5, 'sorceress:3': 1.5, 'Q:5': 5 }, tag: '25 Linien · Waldgeist-Wild ×2 · Freispiele', reels: 5, rows: 3, lines: 'l25', scene: 'hills', cover: ['wizard', 'icequeen', 'sorceress'],
      theme: { a: '#a78bfa', b: '#34d399', c: '#7c3aed', bg: '#0b0620', tile: ['#1c1240', '#0a0618'] },
      symbols: [
        { id: 'icequeen', name: 'Eiskönigin', w: 3, pay: { 3: 60, 4: 240, 5: 1200 } },
        { id: 'wizard', name: 'Magier', w: 4, pay: { 3: 45, 4: 150, 5: 500 } },
        { id: 'sorceress', name: 'Zauberin', w: 5, pay: { 3: 35, 4: 100, 5: 300 } },
        { id: 'knight', name: 'Ritter', w: 5, pay: { 3: 25, 4: 80, 5: 250 } },
        { id: 'elf', name: 'Elfe', w: 6, pay: { 3: 20, 4: 60, 5: 150 } },
        ...LET([9, 9, 10, 10, 10]),
        { id: 'wild', art: 'ew:treant', w: [0, 3, 3, 3, 0], name: 'Waldgeist-Wild ×2' },
        { id: 'book', art: 'spellbook', w: 2, name: 'Zauberbuch (Scatter)' }
      ],
      wild: 'wild', wildMult: 2, scatter: { id: 'book', pay: { 3: 2, 4: 10, 5: 50 }, free: { 3: 10, 4: 15, 5: 20 }, retrigger: 10 },
      info: 'Helden des Elfenreichs: Der Waldgeist ist Wild und verdoppelt jeden Gewinn, an dem er beteiligt ist. 3 oder mehr Zauberbücher zahlen überall und bringen 10 bis 20 Freispiele (erneut auslösbar: +10).' },
  ];

  const api = { MACHINES };
  G.CasinoMachines = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
