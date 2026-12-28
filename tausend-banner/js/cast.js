/* Tausend Banner – Figuren: Helden, Offiziere, Truppen (eigene Welt, eigene Namen). */
export const HOUSES = {
  kranich: { name: 'Kranichhof', color: '#2fb7b0', dark: '#0f4a52', motto: 'Klarheit vor Kraft', sign: '鶴' },
  tiger: { name: 'Tigerhof', color: '#f08a24', dark: '#5a2408', motto: 'Der erste Schlag zählt', sign: '虎' },
  lotus: { name: 'Lotushof', color: '#d0509e', dark: '#4a1540', motto: 'Schönheit mit Dornen', sign: '蓮' },
  asche: { name: 'Aschenbund', color: '#c22b2b', dark: '#2a0b0e', motto: 'Alles wird Asche', sign: '灰' },
  frei: { name: 'Freie Klingen', color: '#d8b64a', dark: '#4a3a10', motto: 'Kein Herr, kein Banner', sign: '自' }
};
// Werte: at Angriff, df Abwehr, hp Leben, sp Tempo (1 = Durchschnitt)
export const HEROES = [
  { id: 'linyao', name: 'Lin Yao', house: 'kranich', title: 'Die ruhige Klinge', weapon: 'sword', move: 'sword', elem: 'ice', st: { at: 1, df: 1, hp: 1, sp: 1.05 }, h: 1.02,
    text: 'Junger Hauptmann des Kranichhofs. Ausgewogen, schnell zu lernen, stark in langen Ketten.',
    look: { body: 'm', style: 'medium', cloth: '#1f8f92', cloth2: '#e9e4d6', armor: '#cfd8dc', trim: '#d8ab4e', hair: 'tied', tail: 1, helm: 'guan', skin: '#ffe2c6', cape: '#e8f3f1', scarf: '#f4f1e6', gem: '#38e0d8', sash: '#e8e2cf' } },
  { id: 'baiqing', name: 'Bai Qing', house: 'kranich', title: 'Speer des Morgens', weapon: 'spear', move: 'spear', elem: 'light', st: { at: 0.95, df: 0.92, hp: 0.92, sp: 1.14 }, h: 0.98,
    text: 'Reiterin und Schwester des Fürsten. Große Reichweite, schnelle Stiche, stark zu Pferd.',
    look: { body: 'w', style: 'medium', cloth: '#f1f5f4', cloth2: '#17686d', armor: '#a9c3c6', trim: '#e0b65c', hair: 'long', helm: 'phoenix', skin: '#ffe9d6', cape: '#1c8d90', scarf: '#1c8d90', gem: '#4af0e2', sash: '#1c8d90', plume: '#fff', shaft: '#e8ece8' } },
  { id: 'shu', name: 'Meister Shu', house: 'kranich', title: 'Der Windstab', weapon: 'staff', move: 'staff', elem: 'wind', st: { at: 0.92, df: 1.05, hp: 0.95, sp: 1.02 }, h: 1.0,
    text: 'Stratege, der Schlachten zählt wie andere Schritte. Wirbelnder Stab, riesige Flächen, starker Wind.',
    look: { body: 'm', style: 'robe', cloth: '#dfe9ea', cloth2: '#2a7f86', trim: '#c9a552', hair: 'tied', helm: 'guan', hairColor: '#d8d8d4', beard: 'long', beardColor: '#e6e6e2', skin: '#ffd9bb', cape: null, gem: '#9ff', shaft: '#23464a', sash: '#2a7f86' } },
  { id: 'huolei', name: 'Huo Lei', house: 'tiger', title: 'Donner der Westberge', weapon: 'hammer', move: 'hammer', elem: 'thunder', st: { at: 1.25, df: 1.2, hp: 1.25, sp: 0.88 }, h: 1.14, bulk: 1.16,
    text: 'Heerführer des Tigerhofs. Langsam, aber jeder Treffer räumt eine ganze Reihe.',
    look: { body: 'm', style: 'heavy', cloth: '#c25a12', cloth2: '#2a1c14', armor: '#3a3230', trim: '#d99a35', hair: 'tied', helm: 'horn', beard: 'short', skin: '#e8b48c', cape: '#d96a14', scarf: '#3a2016', plume: '#ff7a1c', gem: '#ff8a20', blade: '#4d5159' } },
  { id: 'yanzhi', name: 'Yan Zhi', house: 'tiger', title: 'Der Funkentanz', weapon: 'twin', move: 'twin', elem: 'fire', st: { at: 0.9, df: 0.86, hp: 0.9, sp: 1.2 }, h: 0.97,
    text: 'Kundschafterin mit zwei Säbeln. Die schnellste Figur, zündet Gegner in langen Serien an.',
    look: { body: 'w', style: 'light', cloth: '#e0761c', cloth2: '#33211a', armor: '#5a3420', leather: '#4a2a18', trim: '#e0a840', hair: 'tied', tail: 1, helm: 'band', band: '#ffcc55', skin: '#f6cba4', cape: null, scarf: '#ffb52e', gem: '#ffb020', sash: '#ffb52e', sleeve: 0.4 } },
  { id: 'kangwu', name: 'Kang Wu', house: 'tiger', title: 'Die Bergglefe', weapon: 'glaive', move: 'glaive', elem: 'fire', st: { at: 1.12, df: 1.08, hp: 1.08, sp: 0.97 }, h: 1.07, bulk: 1.06,
    text: 'Schwertbruder von Huo Lei. Weite Schwünge mit der Glefe, sicher gegen Massen und Offiziere.',
    look: { body: 'm', style: 'heavy', cloth: '#3f2a1c', cloth2: '#8a3d10', armor: '#8a4a1c', trim: '#e6b04c', hair: 'tied', helm: 'helm', beard: 'long', skin: '#d99f78', cape: '#3a241a', scarf: '#f08a24', plume: '#ffb347', gem: '#ffa030', shaft: '#2a1a12' } },
  { id: 'meilian', name: 'Mei Lian', house: 'lotus', title: 'Blüte im Sturm', weapon: 'fan', move: 'fan', elem: 'wind', st: { at: 0.93, df: 0.9, hp: 0.9, sp: 1.15 }, h: 0.96,
    text: 'Diplomatin mit eisernen Fächern. Hebt Gegner leicht in die Luft und hält sie dort.',
    look: { body: 'w', style: 'robe', cloth: '#c23f8c', cloth2: '#f6dfe9', trim: '#e6bd6a', hair: 'long', helm: 'phoenix', skin: '#ffe6d8', cape: null, gem: '#ff6fb5', fan: '#f3a0cc', sash: '#f6dfe9' } },
  { id: 'zhaofeng', name: 'Zhao Feng', house: 'lotus', title: 'Der letzte Schwur', weapon: 'great', move: 'great', elem: 'ice', st: { at: 1.18, df: 1, hp: 1.05, sp: 0.95 }, h: 1.05,
    text: 'Leibwächter des Lotushofs mit einer Klinge, die größer ist als sein Schild war.',
    look: { body: 'm', style: 'medium', cloth: '#5a1c50', cloth2: '#1d1622', armor: '#4a4358', trim: '#d9a6c8', hair: 'long', helm: 'band', band: '#d0509e', skin: '#f6d0b2', cape: '#8c2a72', scarf: '#1d1622', gem: '#ff66c4', blade: '#e6dcf0', sash: '#d0509e' } },
  { id: 'xialan', name: 'Xia Lan', house: 'lotus', title: 'Die Lotusfürstin', weapon: 'sword', move: 'sword', elem: 'light', st: { at: 1.02, df: 0.95, hp: 0.95, sp: 1.1 }, h: 0.99,
    text: 'Junge Herrscherin. Führt ihr Langschwert selbst an der Spitze und lässt niemanden zurück.',
    look: { body: 'w', style: 'medium', cloth: '#f2d7e6', cloth2: '#7a2a66', armor: '#e2a9cb', trim: '#eec467', hair: 'long', helm: 'crown', skin: '#ffe8da', cape: '#b03a86', scarf: '#fff', gem: '#ff8fd0', sash: '#b03a86' } },
  { id: 'mojue', name: 'Mo Jue', house: 'asche', title: 'Der Aschenkanzler', weapon: 'glaive', move: 'glaive', elem: 'fire', st: { at: 1.3, df: 1.15, hp: 1.2, sp: 1.02 }, h: 1.16, bulk: 1.1, unlock: 'final',
    text: 'Er hat den Kaiser gestürzt und das Land angezündet. Spielbar, sobald ein Hof den Aschenthron erobert hat.',
    look: { body: 'm', style: 'heavy', cloth: '#6d0f16', cloth2: '#0e0a0c', armor: '#1c181d', trim: '#c4342c', hair: 'long', helm: 'dread', skin: '#d9b8a4', eyes: '#ff3a1a', cape: '#4a0a10', scarf: '#0e0a0c', plume: '#d8201c', gem: '#ff3a20', blade: '#ffb8a0', shaft: '#120c0e' } },
  { id: 'wukong', name: 'Affenkönig Wukong', house: 'frei', title: 'Der Himmelsstürmer', weapon: 'staff', move: 'staff', elem: 'thunder', st: { at: 1.15, df: 1, hp: 1.1, sp: 1.18 }, h: 1.0, unlock: 'ko10000',
    text: 'Die Sagenfigur aus der „Reise nach Westen“. Spielbar ab 10.000 besiegten Gegnern insgesamt.',
    look: { body: 'm', style: 'light', cloth: '#d1a01c', cloth2: '#7c1f16', armor: '#b98a24', leather: '#7a3a16', trim: '#ffd75a', hair: 'short', hairColor: '#b06a2a', helm: 'phoenix', beard: 'short', beardColor: '#c8823c', skin: '#e2a06a', cape: '#a3201a', scarf: '#a3201a', gem: '#ffd020', shaft: '#1f1a14', sash: '#a3201a' } }
];
export const HERO = Object.fromEntries(HEROES.map(h => [h.id, h]));
// Offiziere ohne Spielbarkeit: Name → [Hof, Bewegung/Waffe, Aussehen-Variante, Stufe]
const V = {
  a: { body: 'm', style: 'medium', hair: 'tied', helm: 'helm', skin: '#e6b48e' }, b: { body: 'm', style: 'heavy', hair: 'tied', helm: 'horn', beard: 'short', skin: '#d8a27a' },
  c: { body: 'm', style: 'light', hair: 'tied', helm: 'bandana', beard: 'short', skin: '#cf976c' }, d: { body: 'w', style: 'medium', hair: 'long', helm: 'guan', skin: '#ffe0c8' }, e: { body: 'm', style: 'robe', hair: 'tied', helm: 'guan', beard: 'long', skin: '#eec7a2' }, f: { body: 'm', style: 'medium', hair: 'tied', helm: 'crane', skin: '#eec09a' }
};
export function officerLook(house, variant, n = 0) {
  const P = { kranich: ['#1a7f84', '#d9e2df', '#8fa9ad', '#cfa24a'], tiger: ['#c4600f', '#2c1d15', '#5a4032', '#d99a35'], lotus: ['#a83a80', '#2a1a2c', '#7d5f78', '#deb060'], asche: ['#7d1a1c', '#17110f', '#332a2b', '#a8803a'], frei: ['#8c7a2a', '#2a2418', '#5a5038', '#c9a040'] }[house];
  return { ...V[variant], cloth: P[0], cloth2: P[1], armor: P[2], trim: P[3], plume: P[0], cape: variant === 'c' ? null : P[0], scarf: P[1], sash: P[0], gem: P[0] };
}
// Truppen: team-Farbe kommt je Instanz
export const TROOPS = {
  sword: { weapon: 's_sword', look: { body: 'm', style: 'medium', cloth: '#ffffff', cloth2: '#4a4038', armor: '#6a6560', trim: '#a07a3a', hair: 'none', helm: 'soldier', plume: '#ffffff', skin: '#d9a880', tint: 1, brocade: false } },
  spear: { weapon: 's_spear', look: { body: 'm', style: 'medium', cloth: '#ffffff', cloth2: '#544a3c', armor: '#5a4a3a', trim: '#8a6a3a', hair: 'none', helm: 'soldier', plume: '#ffffff', skin: '#cf9c74', tint: 1, brocade: false } },
  archer: { weapon: 's_bow', look: { body: 'm', style: 'light', cloth: '#ffffff', cloth2: '#4a4438', armor: '#5a4030', leather: '#5a3a22', trim: '#8a6a3a', hair: 'none', helm: 'bandana', band: '#ffffff', skin: '#d9a47c', tint: 1, brocade: false } },
  guard: { weapon: 's_axe', look: { body: 'm', style: 'heavy', cloth: '#ffffff', cloth2: '#2a2420', armor: '#4a4a50', trim: '#c09a4a', hair: 'none', helm: 'horn', plume: '#ffffff', skin: '#cf9c74', shield: '#ffffff', tint: 1, brocade: false } }
};
