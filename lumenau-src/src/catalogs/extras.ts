// Zusätzliche Inhalte von Lumenau: Sammlungen, Leuchtturm-Projekt, Tagesbonus, Stadtmomente, Kundenaufträge.
import type { Category } from '../core/types';

// ---------------------------------------------------------------- Sammlungen
export interface CollectionDef {
  id: string;
  name: string;
  icon: string;
  /** Fünf Fundstücke: [Symbol, Name]. Kennung eines Stücks = "<sammlung>.<0-4>". */
  items: [string, string][];
  /** Woher die Stücke kommen: Gebäudekategorie, Gebäude-ID, Pflanze oder Station. */
  from: string[];
  reward: { coins: number; xp: number; energy?: number; items?: Record<string, number>; unlock?: string };
}
export const COLLECTIONS: CollectionDef[] = [
  { id: 'feld', name: 'Feldschätze', icon: '🌾', from: ['weizen', 'salat', 'mais'], items: [['🐞', 'Marienkäfer'], ['🪶', 'Lerchenfeder'], ['🍀', 'Vierklee'], ['🐌', 'Schneckenhaus'], ['🌾', 'Goldähre']], reward: { coins: 300, xp: 40, energy: 5 } },
  { id: 'obst', name: 'Süße Früchtchen', icon: '🍓', from: ['erdbeere', 'traube', 'tomate'], items: [['🍓', 'Riesenbeere'], ['🐝', 'Zahme Biene'], ['🦋', 'Zitronenfalter'], ['🫙', 'Omas Marmelade'], ['🧺', 'Weidenkorb']], reward: { coins: 380, xp: 45, items: { saft: 4 } } },
  { id: 'wurzel', name: 'Tief im Boden', icon: '🥕', from: ['karotte', 'kartoffel', 'zuckerruebe'], items: [['🪨', 'Glitzerstein'], ['🦴', 'Alter Knochen'], ['🪙', 'Taler von 1791'], ['🐚', 'Urmuschel'], ['🗝️', 'Rostiger Schlüssel']], reward: { coins: 520, xp: 55, energy: 5 } },
  { id: 'exot', name: 'Ferne Ernte', icon: '🫘', from: ['kaffee', 'kakao', 'baumwolle', 'sonnenblume', 'kuerbis'], items: [['🦜', 'Papageienfeder'], ['🌺', 'Tropenblüte'], ['🥥', 'Kokosschale'], ['🪘', 'Kleine Trommel'], ['🗿', 'Steingesicht']], reward: { coins: 1200, xp: 120, items: { schokolade: 3 } } },
  { id: 'heim', name: 'Trautes Heim', icon: '🏠', from: ['residential'], items: [['🧦', 'Einzelne Socke'], ['🖼️', 'Familienfoto'], ['🫖', 'Teekanne'], ['🧸', 'Einaugenbär'], ['🕰️', 'Kuckucksuhr']], reward: { coins: 450, xp: 60, energy: 6, unlock: 'gartenzwerg' } },
  { id: 'kasse', name: 'Kassenklingeln', icon: '🏪', from: ['business'], items: [['🧾', 'Endloser Bon'], ['🏷️', 'Goldenes Preisschild'], ['🛎️', 'Tresenglocke'], ['👛', 'Glücksbörse'], ['💎', 'Funkelknopf']], reward: { coins: 700, xp: 70 } },
  { id: 'kueche', name: 'Geheimrezepte', icon: '🍳', from: ['baeckerei', 'pizzeria', 'fruehstueck', 'cafe', 'fischrest'], items: [['🥐', 'Perfektes Hörnchen'], ['🧄', 'Knoblauchzopf'], ['🍴', 'Silbergabel'], ['📔', 'Rezeptheft'], ['👨‍🍳', 'Kochmütze']], reward: { coins: 800, xp: 85, items: { kuchen: 3 } } },
  { id: 'werk', name: 'Werkstattfund', icon: '⚙️', from: ['production'], items: [['🔩', 'Winzige Schraube'], ['⚙️', 'Zahnrad'], ['🧲', 'Hufeisenmagnet'], ['🔧', 'Lieblingsschlüssel'], ['💡', 'Geistesblitz']], reward: { coins: 600, xp: 75, items: { bretter: 4 } } },
  { id: 'tier', name: 'Tierfreunde', icon: '🐮', from: ['huehnerhof', 'kuhweide', 'schafweide', 'bienenhaus'], items: [['🥚', 'Buntes Ei'], ['🔔', 'Kuhglocke'], ['🧶', 'Wollknäuel'], ['🍯', 'Honigwabe'], ['🏅', 'Zuchtmedaille']], reward: { coins: 750, xp: 80, energy: 5, unlock: 'heuballen' } },
  { id: 'bahn', name: 'Auf Schienen', icon: '🚂', from: ['rail'], items: [['🎫', 'Alte Fahrkarte'], ['🧳', 'Vergessener Koffer'], ['🚩', 'Signalflagge'], ['🕶️', 'Lokführerbrille'], ['🎺', 'Pfeife']], reward: { coins: 900, xp: 100, items: { holz: 8 } } },
  { id: 'meer', name: 'Strandgut', icon: '🌊', from: ['sea', 'hafen'], items: [['🐚', 'Perlmuschel'], ['🧭', 'Kompass'], ['🍾', 'Flaschenpost'], ['⚓', 'Miniaturanker'], ['🦀', 'Freche Krabbe']], reward: { coins: 1400, xp: 140, items: { glas: 5 }, unlock: 'ruderboot' } },
  { id: 'luft', name: 'Über den Wolken', icon: '✈️', from: ['air'], items: [['🪂', 'Fallschirm'], ['🛩️', 'Modellflieger'], ['🌍', 'Reiseglobus'], ['📮', 'Luftpostbrief'], ['☁️', 'Wolke im Glas']], reward: { coins: 2200, xp: 220, items: { stahl: 5 } } },
  { id: 'gemein', name: 'Bürgerstolz', icon: '🏛️', from: ['community'], items: [['🎖️', 'Ehrennadel'], ['📯', 'Posthorn'], ['🔑', 'Stadtschlüssel'], ['📜', 'Gründungsurkunde'], ['🎩', 'Zylinder']], reward: { coins: 1000, xp: 110, energy: 8 } },
  { id: 'freund', name: 'Freundschaftsbande', icon: '🤝', from: ['friend'], items: [['💌', 'Liebe Karte'], ['🍪', 'Selbstgebackenes'], ['🎁', 'Schleifenpaket'], ['📷', 'Schnappschuss'], ['🫶', 'Armband']], reward: { coins: 900, xp: 120, energy: 10, unlock: 'freundebank' } },
  { id: 'moment', name: 'Stadtgeschichten', icon: '✨', from: ['moment'], items: [['🎈', 'Roter Ballon'], ['🐈', 'Katzenhaar'], ['🌠', 'Sternensplitter'], ['🎨', 'Farbklecks'], ['🎻', 'Straßenlied']], reward: { coins: 1100, xp: 130, energy: 5 } },
  { id: 'licht', name: 'Lichtsplitter', icon: '🔆', from: ['light'], items: [['🔴', 'Roter Splitter'], ['🟠', 'Oranger Splitter'], ['🟡', 'Goldener Splitter'], ['🟢', 'Grüner Splitter'], ['🔵', 'Blauer Splitter']], reward: { coins: 2500, xp: 250, unlock: 'lichtbaum' } },
];
export const COLLECTION = new Map(COLLECTIONS.map((c) => [c.id, c]));
export function pieceInfo(piece: string): { icon: string; name: string; col: CollectionDef } | null {
  const [cid, i] = piece.split('.');
  const col = COLLECTION.get(cid ?? '');
  const it = col?.items[Number(i)];
  return col && it ? { icon: it[0], name: it[1], col } : null;
}

// ---------------------------------------------------------------- Das Große Licht (fünf Bauabschnitte)
export interface LightStage {
  title: string;
  text: string;
  coins: number;
  items: Record<string, number>;
  xp: number;
}
export const LIGHT_STAGES: LightStage[] = [
  { title: 'Die Treppe zum Turm', text: 'Bretter für den Steg und die morsche Wendeltreppe.', coins: 250, items: { bretter: 4, holz: 4 }, xp: 60 },
  { title: 'Mauern gegen den Sturm', text: 'Neue Ziegel schließen die Risse im Turm.', coins: 700, items: { ziegel: 10, bretter: 6 }, xp: 120 },
  { title: 'Das Herz der Maschine', text: 'Junos Uhrwerk dreht das Licht. Es braucht Stahl.', coins: 1600, items: { stahl: 10, stoff: 4 }, xp: 220 },
  { title: 'Die große Linse', text: 'Tausend Glasprismen, geschliffen wie vor hundert Jahren.', coins: 3200, items: { glas: 16, stahl: 6 }, xp: 360 },
  { title: 'Das Licht entzünden', text: 'Alles ist bereit. Nur der letzte Funke fehlt.', coins: 6000, items: { glas: 10, stahl: 10, elektronik: 6 }, xp: 700 },
];

// ---------------------------------------------------------------- Täglicher Besuchsbonus
export const DAILY: { icon: string; label: string; coins?: number; energy?: number; xp?: number; items?: Record<string, number>; piece?: boolean }[] = [
  { icon: '💰', label: '150 Münzen', coins: 150 },
  { icon: '⚡', label: '6 Energie', energy: 6 },
  { icon: '🪵', label: '4 Bretter', items: { bretter: 4 } },
  { icon: '💰', label: '400 Münzen', coins: 400 },
  { icon: '🧱', label: '4 Ziegel', items: { ziegel: 4 } },
  { icon: '✨', label: 'Fundstück', piece: true },
  { icon: '👑', label: '1.000 Münzen + 10 Energie', coins: 1000, energy: 10, xp: 50 },
];

// ---------------------------------------------------------------- Stadtmomente: kleine Szenen in der lebenden Stadt
export interface MomentDef {
  id: string;
  icon: string;
  title: string;
  text: string;
  /** Zwei Antworten mit Wirkung; beide sind gut, nur anders. */
  choices: [string, { coins?: number; xp?: number; energy?: number; items?: Record<string, number> }, string][];
  at: Category | 'any';
  night?: boolean;
  level?: number;
}
export const MOMENTS: MomentDef[] = [
  { id: 'katze', icon: '🐈', title: 'Katze auf dem Dach', at: 'residential', text: 'Kater Mokka sitzt auf dem First und tut so, als wäre das Absicht.', choices: [['Leiter holen', { coins: 60, xp: 8 }, 'Mokka schnurrt. Du hast jetzt Haare am Ärmel.'], ['Mit Fisch locken', { energy: 3, xp: 5 }, 'Drei Sekunden später sitzt er auf deiner Schulter.']] },
  { id: 'ballon', icon: '🎈', title: 'Der rote Ballon', at: 'any', text: 'Ein Ballon hängt im Baum. Darunter steht ein sehr stilles Kind.', choices: [['Hochklettern', { xp: 14 }, 'Das Kind sagt nichts, aber es winkt dir den ganzen Tag.'], ['Einen neuen kaufen', { coins: 40, energy: 2 }, 'Jetzt gibt es zwei Ballons. Der Baum behält seinen.']] },
  { id: 'musik', icon: '🎻', title: 'Straßenmusik', at: 'business', text: 'Eine Geigerin fragt, ob sie vor dem Laden spielen darf.', choices: [['Natürlich!', { coins: 90, xp: 6 }, 'Der Umsatz tanzt mit.'], ['Mitsingen', { energy: 4, xp: 6 }, 'Drei Leute klatschen. Einer davon freiwillig.']] },
  { id: 'dieb', icon: '🦝', title: 'Diebische Pfoten', at: 'business', text: 'Ein Waschbär räumt die Auslage um. Er hat einen Plan.', choices: [['Verjagen', { coins: 110, xp: 8 }, 'Er lässt die Münzen fallen und behält das Brötchen.'], ['Adoptieren', { xp: 18 }, 'Er heißt jetzt Herr Schmidt und bewacht den Laden.']] },
  { id: 'foto', icon: '📷', title: 'Die Reisebloggerin', at: 'community', text: 'Sie sucht das schönste Motiv der Stadt.', choices: [['Den Hafen zeigen', { coins: 120, xp: 6 }, 'Der Beitrag heißt „Lumenau, wo bist du gewesen?“'], ['Für das Foto posieren', { xp: 16, energy: 1 }, 'Du hattest die Augen zu. Es ist trotzdem ein gutes Bild.']] },
  { id: 'rohr', icon: '🔧', title: 'Rohrbruch!', at: 'residential', text: 'Aus dem Keller kommt ein Geräusch, das Keller nicht machen sollten.', choices: [['Selbst reparieren', { xp: 20 }, 'Du bist nass, aber der Held des Hauses.'], ['Kalle rufen', { coins: 70, xp: 6 }, 'Kalle bringt drei Kollegen und Kuchen mit.']] },
  { id: 'huhn', icon: '🐔', title: 'Huhn auf Abwegen', at: 'farm', text: 'Henne Gertrud überquert die Straße. Niemand weiß, warum.', choices: [['Zurücktragen', { items: { weizen: 3 }, xp: 6 }, 'Sie bezahlt in Körnern.'], ['Nach dem Grund fragen', { xp: 15 }, 'Sie sieht dich lange an. Du verstehst es jetzt.']] },
  { id: 'erfinder', icon: '🤖', title: 'Glimm ist entwischt', at: 'production', text: 'Junos kleiner Roboter Glimm hilft ungefragt in der Fabrik.', choices: [['Machen lassen', { items: { bretter: 2 }, xp: 8 }, 'Er sortiert Bretter nach Gefühl.'], ['Zu Juno bringen', { coins: 100, xp: 8 }, 'Juno: „Er wollte nur nützlich sein.“']] },
  { id: 'stern', icon: '🌠', title: 'Sternschnuppe', at: 'any', night: true, text: 'Sie fällt genau über dem Leuchtturm. Alle bleiben stehen.', choices: [['Etwas wünschen', { energy: 6 }, 'Du verrätst es natürlich nicht.'], ['Professor Nour holen', { xp: 25 }, 'Er weint ein wenig. Vor Freude, sagt er.']] },
  { id: 'eule', icon: '🦉', title: 'Nachtgast', at: 'community', night: true, text: 'Eine Eule sitzt auf dem Schild und hält Sitzung.', choices: [['Leise weitergehen', { xp: 14 }, 'Sie nickt dir zu. Bestimmt.'], ['Zuhören', { coins: 80, xp: 8 }, 'Uhu bedeutet in diesem Fall: Haushaltsplan angenommen.']] },
  { id: 'kutter', icon: '🐟', title: 'Ein großer Fang', at: 'transport', level: 8, text: 'Fischer Hinnerk hat zu viel gefangen und zu wenig Eis.', choices: [['Fisch annehmen', { items: { fisch: 3 }, xp: 6 }, 'Dein Lager riecht jetzt nach Abenteuer.'], ['Eis organisieren', { coins: 160, xp: 10 }, 'Der halbe Hafen isst heute Abend Fischbrötchen.']] },
  { id: 'brief', icon: '💌', title: 'Brief ohne Absender', at: 'residential', text: '„An die, die geblieben sind.“ Darin liegt eine gepresste Blume.', choices: [['Vorlesen lassen', { xp: 18 }, 'Drei Nachbarinnen erkennen die Handschrift. Keine sagt etwas.'], ['Aufbewahren', { energy: 4, xp: 6 }, 'Er liegt jetzt bei Adas Briefen.']] },
];
export const MOMENT = new Map(MOMENTS.map((m) => [m.id, m]));

// ---------------------------------------------------------------- Kundenaufträge (Schwarzes Brett)
export const CUSTOMERS: [string, string][] = [
  ['Oma Hedwig', 'Mein Enkel kommt zu Besuch!'], ['Hinnerk', 'Für die lange Fahrt aufs Meer.'], ['Familie Yilmaz', 'Wir feiern Einzug.'], ['Dr. Okafor', 'Für das Wartezimmer.'],
  ['Schulklasse 3b', 'Wir machen einen Ausflug!'], ['Wirtin Rosa', 'Das Haus ist voll heute Abend.'], ['Bruder Anselm', 'Für die Suppenküche.'], ['Tante Mei', 'Nur das Beste, bitte.'],
  ['Trainer Bogdan', 'Die Mannschaft hat Hunger.'], ['Prof. Nour', 'Sterne beobachtet man nicht mit leerem Magen.'], ['Juno', 'Es ist für ein Experiment. Ein kleines.'], ['Marktfrau Ilse', 'Mein Stand ist halb leer!'],
];
/** Grundwert je Ware für Auftragspreise (Münzen). */
export const VALUE: Record<string, number> = {
  erdbeere: 9, weizen: 9, salat: 12, karotte: 13, tomate: 16, mais: 16, kartoffel: 17, sonnenblume: 22, kuerbis: 34, zuckerruebe: 34, baumwolle: 40, traube: 44, kaffee: 58, kakao: 70,
  mehl: 22, popcorn: 28, pommes: 30, saft: 30, sosse: 32, gemuesekiste: 34, zucker: 44, strauss: 44, kuchen: 78, roestkaffee: 84, stoff: 84, schokolade: 130, moebel: 260,
  eier: 24, milch: 32, wolle: 34, honig: 46, kaese: 74, fisch: 46, gewuerze: 64, bretter: 32, ziegel: 38, spielzeug: 60, buecher: 62, elektronik: 95,
};
export const BOARD_SIZE = 3;

/** Filialen: Tagesgewinn = Erlös des Ladens × Faktor, je Freund höchstens eine. */
export const FRANCHISE_FACTOR = 1.5;
export const franchiseSlots = (level: number): number => 2 + Math.floor(level / 4);
/** Herzen (Ruf): Stufe n braucht 5·n·(n+1)/2 Herzen. */
export function heartLevel(hearts: number): { lvl: number; have: number; need: number } {
  let lvl = 0;
  let rest = Math.max(0, hearts);
  while (rest >= 5 * (lvl + 1)) rest -= 5 * ++lvl;
  return { lvl, have: rest, need: 5 * (lvl + 1) };
}
/** Meisterschaft einer Pflanze: 0–3 Sterne, jeder Stern bringt +1 Ertrag. */
export const MASTERY = [40, 160, 480];
export const masteryStars = (n: number): number => MASTERY.filter((m) => n >= m).length;
