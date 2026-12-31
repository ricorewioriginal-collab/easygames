// Figuren, Welten, Arenen, Power-ups, Regeln und der Kronenweg von WUCHTKRONE. Alles erfunden, keine echten Marken.
export const FIGUREN = [
  { id: 'baer', n: 'Borok', art: 'Der Bergbär', f: '#c8202e', akz: '#ffb84d', spd: 1.02, mass: 1.12, dash: 1.0, sp: 'beben', spn: 'Bebenhieb', spd_: 'Schlägt auf den Boden: starke Druckwelle ringsum, alle taumeln.', spruch: 'Ein Berg weicht nicht.' },
  { id: 'hase', n: 'Miru', art: 'Die Mondhäsin', f: '#2a66e0', akz: '#a9c8ff', spd: 1.18, mass: 1.03, dash: 1.16, sp: 'mond', spn: 'Mondsprung', spd_: 'Springt hoch in die Luft, lässt sich steuern und landet mit Wucht.', spruch: 'Zu schnell für dich!' },
  { id: 'frosch', n: 'Gammo', art: 'Der Teichmeister', f: '#6b2fb3', akz: '#b8e34a', spd: 1.06, mass: 1.1, dash: 1.08, sp: 'zunge', spn: 'Zungenschlag', spd_: 'Schnappt den nächsten Gegner und schleudert ihn hinter sich.', spruch: 'Quak. Und weg.' },
  { id: 'tiger', n: 'Rajko', art: 'Der Streifensturm', f: '#1c2b45', akz: '#ff9a2e', spd: 1.09, mass: 1.12, dash: 1.18, sp: 'sturm', spn: 'Tigersturm', spd_: 'Drei gewaltige Schubser hintereinander, zielt von selbst.', spruch: 'Dreimal, dann liegst du.' },
  { id: 'walross', n: 'Olgrun', art: 'Die Eisrammerin', f: '#0f7f8c', akz: '#d8f2ff', spd: .88, mass: 1.1, dash: 0.95, sp: 'rutsch', spn: 'Eisbahn', spd_: 'Rutscht zwei Sekunden lang unaufhaltsam durch alles hindurch.', spruch: 'Platz da, Kleiner.' },
  { id: 'rpanda', n: 'Pako', art: 'Der Blattwirbler', f: '#1f8a4c', akz: '#ff7a4a', spd: 1.1, mass: .95, dash: 1.04, sp: 'wirbel', spn: 'Blattwirbel', spd_: 'Dreht sich zwei Sekunden und schlägt alle weg, die er berührt.', spruch: 'Dreh dich nicht um!' },
  { id: 'hirsch', n: 'Sakuro', art: 'Hüter der Blüten', f: '#c2447e', akz: '#ffc3d6', spd: 1.04, mass: 1.12, dash: 1.14, sp: 'kranz', spn: 'Blütensog', spd_: 'Zieht alle zu sich heran und stößt sie dann explosionsartig weg.', spruch: 'Jede Blüte fällt einmal.', boss: 0 },
  { id: 'yeti', n: 'Hrimdal', art: 'Herr der Lawinen', f: '#27408b', akz: '#8ff0ff', spd: .94, mass: 1.0, dash: 0.92, sp: 'frost', spn: 'Frosthauch', spd_: 'Friert alle vor sich ein. Gefrorene rutschen wie auf Eis.', spruch: 'Hier oben friert dein Mut.', boss: 1 },
  { id: 'golem', n: 'Vulkar', art: 'Das Herz der Glut', f: '#7a1010', akz: '#ff6a14', spd: .9, mass: 1.27, dash: .96, sp: 'eruption', spn: 'Eruption', spd_: 'Glutbrocken regnen auf die Gegner herab.', spruch: 'STEIN. KENNT. KEINE. EILE.', boss: 2 },
  { id: 'kroete', n: 'Testudor', art: 'Der alte Panzer', f: '#8a5a12', akz: '#6fe0c8', spd: .92, mass: 1.09, dash: 0.96, sp: 'kreisel', spn: 'Panzerkreisel', spd_: 'Wirbelt im Panzer umher und prallt vom Rand ab, ohne zu fallen.', spruch: 'Dreihundert Jahre. Nie gestürzt.', boss: 3 },
  { id: 'robot', n: 'Kawumm-9', art: 'Die Ringmaschine', f: '#111827', akz: '#22e0ff', spd: 1.05, mass: 1.06, dash: 1.06, sp: 'emp', spn: 'Überladung', spd_: 'Entlädt sich: Gegner sind betäubt, Kawumm-9 läuft auf Turbo.', spruch: 'BERECHNE STURZ: 99,8 PROZENT.', boss: 4 },
  { id: 'loewe', n: 'Leonar', art: 'Der Kronenträger', f: '#4a1f7a', akz: '#ffc940', spd: 1.05, mass: 1.16, dash: 1.14, sp: 'bruellen', spn: 'Kronengebrüll', spd_: 'Ein Brüllen fegt alle Gegner auf der ganzen Plattform nach außen.', spruch: 'Die Krone wiegt schwer. Trag sie.', boss: 5 }
];
export const figur = id => FIGUREN.find(f => f.id === id) || FIGUREN[0];
export const STARTER = FIGUREN.filter(f => f.boss == null).map(f => f.id);
export const WELTEN = [
  { id: 'kirsch', n: 'Kirschblütental', kurz: 'Kirschtal', d: 'Alte Tempel über einem Tal aus Blüten.' },
  { id: 'frost', n: 'Frostkamm', kurz: 'Frostkamm', d: 'Der höchste Grat, wo das Polarlicht wohnt.' },
  { id: 'glut', n: 'Glutschlund', kurz: 'Glutschlund', d: 'Ein Ring über kochender Lava.' },
  { id: 'riff', n: 'Sturmriff', kurz: 'Sturmriff', d: 'Klippen im tosenden Meer.' },
  { id: 'neon', n: 'Neonhimmel', kurz: 'Neonhimmel', d: 'Dächer einer Stadt, die nie schläft.' },
  { id: 'stern', n: 'Sternenthron', kurz: 'Sternenthron', d: 'Die Arena zwischen den Welten.' }
];
export const ARENEN = [
  { id: 'tempel', w: 0, n: 'Tempelring', d: 'Klassisch und ehrlich: Der Ring bröckelt Stück für Stück.', fric: 2.8, haz: null },
  { id: 'gong', w: 0, n: 'Gongplatz', d: 'Drei schwere Gongsäulen schleudern jeden zurück, der dagegenprallt.', fric: 2.8, haz: 'poller' },
  { id: 'eis', w: 1, n: 'Eisspiegel', d: 'Spiegelglatt. Wer zu schnell ist, rutscht ins Leere.', fric: .85, haz: null },
  { id: 'lawine', w: 1, n: 'Lawinenpass', d: 'Riesige Schneekugeln rollen quer über den Ring. Weg aus der Spur!', fric: 2.5, haz: 'lawine' },
  { id: 'kessel', w: 2, n: 'Glutkessel', d: 'Lavafontänen brechen durch den Boden. Raus aus dem glühenden Kreis!', fric: 2.7, haz: 'geysir' },
  { id: 'schmiede', w: 2, n: 'Schmiedering', d: 'Ein Riesenhammer kreist über den Ring. Drüberspringen oder ausweichen!', fric: 2.7, haz: 'hammer' },
  { id: 'klippe', w: 3, n: 'Böenklippe', d: 'Sturmböen schieben alle in eine Richtung. Gegenhalten!', fric: 2.5, haz: 'wind' },
  { id: 'gezeiten', w: 3, n: 'Gezeitenring', d: 'Flutwellen rollen über den Ring. Mit dem Stampfer springst du drüber.', fric: 2.4, haz: 'welle' },
  { id: 'spannung', w: 4, n: 'Hochspannung', d: 'Blitze schlagen in schneller Folge ein. Bleib in Bewegung!', fric: 2.7, haz: 'blitz' },
  { id: 'scheibe', w: 4, n: 'Drehscheibe', d: 'Der Boden dreht sich, immer schneller und mal andersherum.', fric: 2.6, haz: 'dreh' },
  { id: 'mond', w: 5, n: 'Wiegender Mond', d: 'Die Plattform kippt hin und her. Nicht abrutschen!', fric: 2.6, haz: 'tilt' },
  { id: 'kronen', w: 5, n: 'Kronenring', d: 'Die Schwerkraft zieht und stößt im Wechsel, dazu fallen Sterne.', fric: 2.6, haz: 'puls' }
];
export const PU = { mega: { n: 'Mega', dur: 7, ic: '🍙' }, turbo: { n: 'Turbo', dur: 6, ic: '⚡' }, schild: { n: 'Schild', dur: 5, ic: '🛡️' }, welle: { n: 'Druckwelle', dur: 0, ic: '💥' }, wucht: { n: 'Volle Wucht', dur: 0, ic: '👑' } };
export const STUFEN = [{ n: 'Locker', react: .6, aim: .5, agg: .26, edge: 2.3, spd: .7, rett: .25, grab: .04 }, { n: 'Normal', react: .32, aim: .25, agg: .48, edge: 1.9, spd: .85, rett: .55, grab: .12 }, { n: 'Profi', react: .16, aim: .1, agg: .8, edge: 1.6, spd: 1, rett: .8, grab: .35 }, { n: 'Meister', react: .10, aim: .05, agg: 1, edge: 1.45, spd: 1.04, rett: .95, grab: .6 }];
export const REGELN = [
  { id: 'riesen', ic: '🗿', n: 'Riesen', d: 'Alle sind groß und schwer.' }, { id: 'zwerge', ic: '🐜', n: 'Zwerge', d: 'Alle sind klein, leicht und flink.' }, { id: 'turbo', ic: '⚡', n: 'Dauerturbo', d: 'Schubser laden fast sofort.' },
  { id: 'glatt', ic: '🧊', n: 'Glatteis', d: 'Jede Arena ist rutschig.' }, { id: 'wucht', ic: '👑', n: 'Wuchtfieber', d: 'Die Spezialkraft lädt dreimal so schnell.' }, { id: 'regen', ic: '🎁', n: 'Gabenregen', d: 'Ständig neue Power-ups.' }, { id: 'eng', ic: '⭕', n: 'Kleiner Ring', d: 'Der Kampf beginnt ohne die zwei äußeren Ringe.' }
];
/* Kronenweg: 6 Welten mit je 5 Kaempfen. typ: ffa | duell | team | ansturm | boss.
   z2/z3 = Ziele fuer Stern 2 und 3: ohne (keine Runde verlieren), zeit (Sekunden Kampfzeit gesamt), ko, wurf, spezial, stampf, rettung, leben (Boss: hoechstens n Stuerze) */
const K = (n, typ, a, o) => Object.assign({ n, typ, a, siege: 2 }, o);
export const WEG = [
  K('Der erste Gong', 'ffa', 0, { g: ['frosch', 'rpanda'], st: 0, siege: 1, z2: ['zeit', 45], z3: ['ko', 1], txt: ['Miru', 'Die Wuchtkrone ist zersprungen! Sechs Wächter haben je einen Splitter.', 'Borok', 'Dann holen wir sie zurück. Ring für Ring.'] }),
  K('Zwei gegen zwei', 'team', 1, { p: 'baer', g: ['tiger', 'walross'], st: 0, z2: ['ohne'], z3: ['stampf', 2] }),
  K('Tempelansturm', 'ansturm', 0, { wellen: 3, st: 0, z2: ['leben', 1], z3: ['ko', 8] }),
  K('Duell am Gong', 'duell', 1, { g: ['tiger'], st: 1, z2: ['ohne'], z3: ['wurf', 1] }),
  K('Sakuro, Hüter der Blüten', 'boss', 0, { g: ['hirsch'], st: 1, herzen: 3, z2: ['leben', 0], z3: ['zeit', 90], txt: ['Sakuro', 'Du willst den Splitter? Dann falle nicht, wenn die Blüten fallen.'] }),
  K('Dünnes Eis', 'ffa', 2, { g: ['hase', 'frosch', 'rpanda'], st: 0, z2: ['zeit', 90], z3: ['ko', 3], txt: ['Olgrun', 'Auf dem Eis bremst nur, wer früh bremst. Merk dir das.'] }),
  K('Lawine!', 'ffa', 3, { g: ['walross', 'baer'], st: 1, z2: ['ohne'], z3: ['spezial', 1] }),
  K('Schneeballschlacht', 'team', 3, { p: 'walross', g: ['hase', 'tiger', 'frosch'], st: 0, z2: ['ohne'], z3: ['ko', 3] }),
  K('Ansturm am Grat', 'ansturm', 2, { wellen: 4, st: 1, z2: ['leben', 1], z3: ['ko', 12] }),
  K('Hrimdal, Herr der Lawinen', 'boss', 3, { g: ['yeti'], st: 1, herzen: 3, z2: ['leben', 1], z3: ['zeit', 100], txt: ['Hrimdal', 'KALT HIER, WAS? Gleich wird dir noch kälter!'] }),
  K('Heißer Boden', 'ffa', 4, { g: ['frosch', 'tiger', 'hase'], st: 1, z2: ['ohne'], z3: ['ko', 4], txt: ['Rajko', 'Wenn der Boden glüht, bist du schon zu spät.'] }),
  K('Hammerschlag', 'duell', 5, { g: ['walross'], st: 1, z2: ['zeit', 80], z3: ['stampf', 3] }),
  K('Schmiedegesellen', 'team', 5, { p: 'tiger', g: ['baer', 'walross'], st: 1, z2: ['ohne'], z3: ['wurf', 2] }),
  K('Glutansturm', 'ansturm', 4, { wellen: 5, st: 1, z2: ['leben', 1], z3: ['ko', 16] }),
  K('Vulkar, das Herz der Glut', 'boss', 4, { g: ['golem'], st: 2, herzen: 3, z2: ['leben', 1], z3: ['zeit', 120], txt: ['Vulkar', 'SPLITTER. IST. WARM. BLEIBT. HIER.'] }),
  K('Gegenwind', 'ffa', 6, { g: ['rpanda', 'hase', 'baer'], st: 1, z2: ['zeit', 100], z3: ['ko', 4], txt: ['Gammo', 'Leichte fliegen, Schwere stehen. Such dir aus, was du bist.'] }),
  K('Springflut', 'ffa', 7, { g: ['frosch', 'walross', 'tiger'], st: 2, z2: ['ohne'], z3: ['stampf', 4] }),
  K('Mannschaft auf Deck', 'team', 6, { p: 'frosch', g: ['baer', 'rpanda', 'hase'], st: 1, z2: ['ohne'], z3: ['rettung', 1] }),
  K('Ansturm der Gezeiten', 'ansturm', 7, { wellen: 5, st: 1, z2: ['leben', 1], z3: ['ko', 18] }),
  K('Testudor, der alte Panzer', 'boss', 7, { g: ['kroete'], st: 2, herzen: 4, z2: ['leben', 1], z3: ['zeit', 130], txt: ['Testudor', 'Junger Freund, ich stand schon hier, da war das Meer noch ein Teich.'] }),
  K('Kurzschluss', 'ffa', 8, { g: ['tiger', 'rpanda', 'frosch'], st: 2, z2: ['ohne'], z3: ['spezial', 2], txt: ['Pako', 'Die Lichter da oben sind schön. Bis eins davon dich trifft.'] }),
  K('Schallplatte', 'ffa', 9, { g: ['hase', 'baer', 'walross'], st: 2, z2: ['zeit', 100], z3: ['ko', 4] }),
  K('Nachtschicht', 'ansturm', 9, { wellen: 6, st: 2, z2: ['leben', 1], z3: ['ko', 22] }),
  K('Dachkantenduell', 'duell', 8, { g: ['hirsch'], st: 2, siege: 3, z2: ['ohne'], z3: ['wurf', 2] }),
  K('Kawumm-9, die Ringmaschine', 'boss', 9, { g: ['robot'], st: 2, herzen: 4, z2: ['leben', 1], z3: ['zeit', 140], txt: ['Kawumm-9', 'GEGNER ERKANNT. MITLEID NICHT INSTALLIERT.'] }),
  K('Schräglage', 'ffa', 10, { g: ['kroete', 'rpanda', 'tiger'], st: 2, z2: ['ohne'], z3: ['ko', 4], txt: ['Sakuro', 'Fünf Splitter. Der letzte sitzt auf seinem Haupt.'] }),
  K('Sternenpaar', 'team', 11, { p: 'hirsch', g: ['yeti', 'golem'], st: 2, z2: ['ohne'], z3: ['spezial', 2] }),
  K('Die alte Garde', 'ffa', 10, { g: ['yeti', 'golem', 'robot'], st: 2, z2: ['zeit', 110], z3: ['rettung', 1] }),
  K('Ansturm der Sterne', 'ansturm', 11, { wellen: 7, st: 2, z2: ['leben', 1], z3: ['ko', 26] }),
  K('Leonar, der Kronenträger', 'boss', 11, { g: ['loewe'], st: 3, herzen: 5, z2: ['leben', 1], z3: ['zeit', 170], txt: ['Leonar', 'Alle wollen die Krone. Keiner fragt, was sie wiegt.', 'Leonar', 'Komm. Zeig mir deine Wucht.'] })
];
export const ZIEL = { ohne: () => 'Gewinne, ohne eine Runde zu verlieren', zeit: n => 'Schaffe es in ' + n + ' Sekunden Kampfzeit', ko: n => n + (n > 1 ? ' Gegner' : ' Gegner') + ' selbst vom Ring stoßen', wurf: n => n + (n > 1 ? ' Gegner werfen' : ' Gegner werfen'), spezial: n => 'Spezialkraft ' + n + '-mal treffen lassen', stampf: n => n + ' Stampfer-Treffer landen', rettung: n => 'Rette dich mit einem Rettungssprung', leben: n => n ? 'Höchstens ' + n + '-mal stürzen' : 'Kein einziges Mal stürzen' };
// Farbvarianten im Dojo: h/s/v verschieben die Fellfarbe, f = Guertel
export const LOOKS = [{ n: 'Original' }, { n: 'Mitternacht', preis: 300, h: .58, s: .55, v: .55, f: '#e0e6ff' }, { n: 'Abendglut', preis: 500, h: -.07, s: 1.35, v: 1.05, f: '#151515' }, { n: 'Jade', preis: 700, h: .32, s: .8, v: .95, f: '#f2e2b0' }, { n: 'Gold', preis: 1500, gold: 1, f: '#8a0f1f' }];
