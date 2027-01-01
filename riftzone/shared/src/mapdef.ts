// Die von Hand entworfenen Inseln (Aurelia, Frostmark, Sandmeer): Orte, Flüsse, Seen, Straßen und Höhenzüge.
// Koordinaten in Metern, x nach Osten, z nach Süden (Norden = kleines z).

export type PoiKind =
  | 'lighthouse'
  | 'peak'
  | 'mill'
  | 'city'
  | 'forest'
  | 'crater'
  | 'farm'
  | 'dam'
  | 'harbor'
  | 'mine'
  | 'canyon'
  | 'motel'
  | 'radio'
  | 'resort';

export interface Poi {
  id: number;
  name: string;
  kind: PoiKind;
  x: number;
  z: number;
  /** Radius des Ortes (Beschriftung, Bots, Absprungziele). */
  r: number;
  /** Radius, in dem das Gelände eingeebnet wird (0 = gar nicht). */
  flat: number;
  /** Zielhöhe beim Einebnen (null = Höhe des Geländes in der Mitte). */
  level: number | null;
  /** Wie viel Beute der Ort hat (Bots und Kartenlegende). */
  loot: 1 | 2 | 3;
}

export type Line = readonly (readonly [number, number])[];

export type MapTheme = 'green' | 'frost' | 'desert';

/** Eine Insel: Orte, Gewässer, Straßen, Höhenzüge und alles, was Gelände und Bebauung daraus machen. */
export interface MapDef {
  id: string;
  name: string;
  /** Kurzer Untertitel für die Kartenwahl */
  tag: string;
  text: string;
  theme: MapTheme;
  /** Zufall für Küstenlinie und Geländerauschen */
  seed: number;
  islandRadius: number;
  pois: readonly Poi[];
  river: Line;
  lakes: readonly { x: number; z: number; r: number }[];
  roads: readonly Line[];
  mountains: readonly { x: number; z: number; h: number; r: number }[];
  crater: { x: number; z: number; r: number; rim: number; floor: number; rimH: number };
  /** Wüstenregion mit Tafelbergen (r = 0: keine) */
  desert: { x: number; z: number; r: number };
  /** Ab dieser Höhe liegt Schnee */
  snowLine: number;
  /** Zusätzliche Waldflecken: Mitte, innerer/äußerer Radius, Gewicht */
  woods: readonly (readonly [number, number, number, number, number])[];
  /** Einzelgehöfte: x, z, Drehung (0–3) */
  homesteads: readonly (readonly [number, number, number])[];
  /** Sprungpads */
  pads: readonly (readonly [number, number])[];
  /** Wächter: Ort, Name, Outfit, Waffe */
  bosses: readonly { poi: number; name: string; outfit: number; w: number }[];
}

const AURELIA: MapDef = {
  id: 'aurelia',
  name: 'Aurelia',
  tag: 'Die Ursprungsinsel',
  text: 'Grüne Hügel, Neonviertel, Riftkrater, Schneegipfel und Wüstenschlucht.',
  theme: 'green',
  seed: 7331,
  islandRadius: 690,
  pois: [
    { id: 0, name: 'Leuchtturmspitze', kind: 'lighthouse', x: 262, z: 236, r: 55, flat: 46, level: 15, loot: 1 },
    { id: 1, name: 'Frostgipfel', kind: 'peak', x: 520, z: 300, r: 45, flat: 34, level: null, loot: 2 },
    { id: 2, name: 'Nebelmühle', kind: 'mill', x: 840, z: 330, r: 80, flat: 78, level: 8, loot: 2 },
    { id: 3, name: 'Neonviertel', kind: 'city', x: 1150, z: 400, r: 115, flat: 118, level: null, loot: 3 },
    { id: 4, name: 'Glimmerwald', kind: 'forest', x: 340, z: 720, r: 120, flat: 0, level: null, loot: 2 },
    { id: 5, name: 'Riftkrater', kind: 'crater', x: 768, z: 768, r: 100, flat: 0, level: null, loot: 3 },
    { id: 6, name: 'Sonnenhof', kind: 'farm', x: 1190, z: 770, r: 95, flat: 92, level: null, loot: 2 },
    { id: 7, name: 'Flusswerk', kind: 'dam', x: 1030, z: 545, r: 55, flat: 50, level: 7, loot: 2 },
    { id: 8, name: 'Kobalthafen', kind: 'harbor', x: 372, z: 1128, r: 115, flat: 112, level: 5.2, loot: 3 },
    { id: 9, name: 'Kupfermine', kind: 'mine', x: 1120, z: 1140, r: 90, flat: 70, level: null, loot: 2 },
    { id: 10, name: 'Rostschlucht', kind: 'canyon', x: 760, z: 1250, r: 80, flat: 64, level: null, loot: 2 },
    { id: 11, name: 'Rastplatz Neun', kind: 'motel', x: 560, z: 955, r: 45, flat: 44, level: null, loot: 1 },
    { id: 12, name: 'Funkstation Ost', kind: 'radio', x: 1385, z: 1000, r: 35, flat: 30, level: 11, loot: 1 },
    { id: 13, name: 'Kristallbucht', kind: 'resort', x: 175, z: 950, r: 55, flat: 50, level: 5, loot: 1 },
  ],
  /** Der Fluss Silberlauf: von den Hängen des Frostgipfels nach Osten ins Meer. */
  river: [
    [640, 250],
    [720, 300],
    [790, 360],
    [880, 400],
    [960, 470],
    [1030, 530],
    [1110, 580],
    [1220, 600],
    [1330, 590],
    [1460, 575],
  ],
  lakes: [
    { x: 285, z: 690, r: 48 },
    { x: 930, z: 1010, r: 30 },
  ],
  roads: [
    // Hafen – Rastplatz – Krater – Neonviertel
    [
      [372, 1110],
      [470, 1030],
      [560, 955],
      [660, 860],
      [768, 790],
      [880, 640],
      [1000, 560],
      [1090, 470],
      [1150, 400],
    ],
    // Glimmerwald – Krater – Sonnenhof
    [
      [340, 720],
      [470, 740],
      [620, 760],
      [768, 768],
      [930, 780],
      [1080, 770],
      [1190, 770],
    ],
    // Sonnenhof – Kupfermine – Rostschlucht – Hafen
    [
      [1190, 770],
      [1190, 900],
      [1140, 1040],
      [1120, 1140],
      [980, 1200],
      [860, 1250],
      [760, 1250],
      [620, 1210],
      [480, 1170],
      [372, 1128],
    ],
    // Nebelmühle – Krater
    [
      [840, 330],
      [820, 450],
      [790, 600],
      [768, 768],
    ],
    // Leuchtturm – Glimmerwald
    [
      [262, 236],
      [300, 380],
      [330, 540],
      [340, 720],
    ],
    // Sonnenhof – Funkstation
    [
      [1190, 900],
      [1300, 960],
      [1385, 1000],
    ],
  ],
  mountains: [
    { x: 520, z: 300, h: 96, r: 150 },
    { x: 420, z: 230, h: 40, r: 110 },
    { x: 1130, z: 1160, h: 34, r: 170 },
    { x: 1020, z: 1060, h: 18, r: 120 },
    { x: 600, z: 560, h: 16, r: 140 },
  ],
  crater: { x: 768, z: 768, r: 72, rim: 102, floor: 9, rimH: 12 },
  desert: { x: 760, z: 1240, r: 300 },
  snowLine: 62,
  woods: [
    [650, 470, 60, 240, 0.55],
    [980, 900, 80, 260, 0.35],
    [1300, 300, 60, 200, 0.35],
  ],
  homesteads: [
    [600, 650, 1],
    [470, 860, 0],
    [930, 900, 2],
    [1000, 680, 3],
    [680, 1080, 0],
    [1260, 520, 1],
    [430, 450, 2],
    [960, 300, 0],
    [1290, 880, 3],
    [250, 560, 1],
    [880, 1120, 0],
    [1050, 400, 2],
  ],
  pads: [
    [1150, 470],
    [372, 1060],
    [700, 1180],
  ],
  bosses: [
    { poi: 5, name: 'Riftwächter', outfit: 8, w: 2 },
    { poi: 3, name: 'Neonbaronin', outfit: 5, w: 12 },
    { poi: 8, name: 'Kapitänin Kobalt', outfit: 6, w: 9 },
  ],
};

const FROSTMARK: MapDef = {
  id: 'frostmark',
  name: 'Frostmark',
  tag: 'Winterinsel im Nordmeer',
  text: 'Tiefer Schnee, Tannenhain, Eishafen und ein Gletscherkrater. Spuren verraten, wer hier läuft.',
  theme: 'frost',
  seed: 4242,
  islandRadius: 660,
  pois: [
    { id: 0, name: 'Eishafen', kind: 'harbor', x: 410, z: 1125, r: 115, flat: 112, level: 5.2, loot: 3 },
    { id: 1, name: 'Polarstadt', kind: 'city', x: 1090, z: 600, r: 115, flat: 118, level: null, loot: 3 },
    { id: 2, name: 'Nordlichtwarte', kind: 'radio', x: 760, z: 235, r: 35, flat: 30, level: 14, loot: 1 },
    { id: 3, name: 'Gletscherkrater', kind: 'crater', x: 700, z: 820, r: 100, flat: 0, level: null, loot: 3 },
    { id: 4, name: 'Tannenhain', kind: 'forest', x: 420, z: 560, r: 120, flat: 0, level: null, loot: 2 },
    { id: 5, name: 'Weißhorn', kind: 'peak', x: 560, z: 330, r: 45, flat: 34, level: null, loot: 2 },
    { id: 6, name: 'Rentierhof', kind: 'farm', x: 1150, z: 910, r: 95, flat: 92, level: null, loot: 2 },
    { id: 7, name: 'Eisdamm', kind: 'dam', x: 900, z: 480, r: 55, flat: 50, level: 7, loot: 2 },
    { id: 8, name: 'Silberstollen', kind: 'mine', x: 1110, z: 1130, r: 90, flat: 70, level: null, loot: 2 },
    { id: 9, name: 'Eisschlucht', kind: 'canyon', x: 770, z: 1250, r: 80, flat: 64, level: null, loot: 2 },
    { id: 10, name: 'Hütte Sieben', kind: 'motel', x: 560, z: 985, r: 45, flat: 44, level: null, loot: 1 },
    { id: 11, name: 'Thermenbucht', kind: 'resort', x: 205, z: 870, r: 55, flat: 50, level: 5, loot: 1 },
    { id: 12, name: 'Leuchtfeuer Nord', kind: 'lighthouse', x: 330, z: 300, r: 55, flat: 46, level: 15, loot: 1 },
    { id: 13, name: 'Sturmmühle', kind: 'mill', x: 880, z: 335, r: 80, flat: 78, level: 8, loot: 2 },
  ],
  /** Der Kaltlauf: vom Weißhorn nach Osten ins Nordmeer */
  river: [
    [640, 380],
    [720, 420],
    [800, 455],
    [900, 480],
    [1000, 440],
    [1100, 400],
    [1220, 350],
    [1400, 300],
  ],
  lakes: [
    { x: 600, z: 560, r: 40 },
    { x: 890, z: 1010, r: 34 },
  ],
  roads: [
    [
      [410, 1105],
      [500, 1040],
      [560, 985],
      [640, 900],
      [700, 820],
      [800, 730],
      [920, 660],
      [1010, 620],
      [1090, 600],
    ],
    [
      [420, 560],
      [520, 660],
      [620, 760],
      [700, 820],
      [850, 860],
      [1000, 890],
      [1150, 910],
    ],
    [
      [1150, 910],
      [1150, 1010],
      [1110, 1130],
      [980, 1210],
      [860, 1250],
      [770, 1250],
      [630, 1215],
      [500, 1170],
      [410, 1125],
    ],
    [
      [880, 335],
      [890, 410],
      [930, 500],
      [1010, 560],
      [1090, 600],
    ],
    [
      [330, 300],
      [370, 420],
      [400, 500],
      [420, 560],
    ],
    [
      [420, 560],
      [340, 690],
      [260, 800],
      [205, 870],
    ],
  ],
  mountains: [
    { x: 560, z: 330, h: 110, r: 160 },
    { x: 430, z: 260, h: 44, r: 110 },
    { x: 1120, z: 1150, h: 40, r: 170 },
    { x: 980, z: 1010, h: 20, r: 120 },
    { x: 640, z: 600, h: 18, r: 140 },
  ],
  crater: { x: 700, z: 820, r: 72, rim: 102, floor: 9, rimH: 14 },
  desert: { x: 0, z: 0, r: 0 },
  snowLine: 0,
  woods: [
    [700, 520, 60, 220, 0.5],
    [960, 860, 70, 240, 0.4],
    [1250, 700, 60, 200, 0.35],
  ],
  homesteads: [
    [620, 690, 1],
    [470, 870, 0],
    [900, 930, 2],
    [990, 760, 3],
    [680, 1100, 0],
    [1240, 560, 1],
    [440, 420, 2],
    [1010, 330, 0],
    [1290, 880, 3],
    [280, 640, 1],
    [880, 1130, 0],
    [780, 600, 2],
  ],
  pads: [
    [1090, 680],
    [410, 1060],
    [760, 1180],
  ],
  bosses: [
    { poi: 3, name: 'Gletscherwächter', outfit: 8, w: 2 },
    { poi: 1, name: 'Frostbaronin', outfit: 5, w: 12 },
    { poi: 0, name: 'Kapitän Graueis', outfit: 6, w: 9 },
  ],
};

const SANDMEER: MapDef = {
  id: 'sandmeer',
  name: 'Sandmeer',
  tag: 'Wüsteninsel mit Oase',
  text: 'Tafelberge, Sonnenstadt, eine Oase im Westen und der Glutkrater. Wenig Deckung, weite Sicht.',
  theme: 'desert',
  seed: 9157,
  islandRadius: 680,
  pois: [
    { id: 0, name: 'Sonnenstadt', kind: 'city', x: 800, z: 480, r: 115, flat: 118, level: null, loot: 3 },
    { id: 1, name: 'Salzhafen', kind: 'harbor', x: 1150, z: 1140, r: 115, flat: 112, level: 5.2, loot: 3 },
    { id: 2, name: 'Oase Miramar', kind: 'resort', x: 420, z: 760, r: 55, flat: 50, level: 5, loot: 1 },
    { id: 3, name: 'Glutkrater', kind: 'crater', x: 900, z: 860, r: 100, flat: 0, level: null, loot: 3 },
    { id: 4, name: 'Palmenhain', kind: 'forest', x: 560, z: 1040, r: 110, flat: 0, level: null, loot: 2 },
    { id: 5, name: 'Tafelberg', kind: 'peak', x: 560, z: 380, r: 45, flat: 34, level: null, loot: 2 },
    { id: 6, name: 'Dattelhof', kind: 'farm', x: 1180, z: 700, r: 95, flat: 92, level: null, loot: 2 },
    { id: 7, name: 'Wüstendamm', kind: 'dam', x: 440, z: 600, r: 55, flat: 50, level: 7, loot: 2 },
    { id: 8, name: 'Achatmine', kind: 'mine', x: 960, z: 1200, r: 90, flat: 70, level: null, loot: 2 },
    { id: 9, name: 'Schlangenschlucht', kind: 'canyon', x: 690, z: 1240, r: 80, flat: 64, level: null, loot: 2 },
    { id: 10, name: 'Motel Fata Morgana', kind: 'motel', x: 650, z: 800, r: 45, flat: 44, level: null, loot: 1 },
    { id: 11, name: 'Funkmast Süd', kind: 'radio', x: 300, z: 1060, r: 35, flat: 30, level: 11, loot: 1 },
    { id: 12, name: 'Kap Sirocco', kind: 'lighthouse', x: 1290, z: 380, r: 55, flat: 46, level: 15, loot: 1 },
    { id: 13, name: 'Sandmühle', kind: 'mill', x: 1060, z: 300, r: 80, flat: 78, level: 8, loot: 2 },
  ],
  /** Der Goldlauf: vom Tafelberg nach Westen ins Meer */
  river: [
    [610, 470],
    [530, 550],
    [440, 600],
    [340, 625],
    [240, 645],
    [40, 665],
  ],
  lakes: [
    { x: 360, z: 800, r: 40 },
    { x: 1000, z: 580, r: 30 },
  ],
  roads: [
    [
      [800, 480],
      [930, 385],
      [1060, 300],
      [1180, 330],
      [1290, 380],
    ],
    [
      [800, 480],
      [840, 600],
      [880, 720],
      [900, 860],
      [1000, 960],
      [1080, 1060],
      [1150, 1120],
    ],
    [
      [1180, 700],
      [1040, 780],
      [900, 860],
      [770, 830],
      [650, 800],
      [530, 785],
      [420, 760],
    ],
    [
      [420, 760],
      [480, 900],
      [560, 1040],
      [620, 1150],
      [690, 1240],
      [820, 1230],
      [960, 1200],
    ],
    [
      [560, 1040],
      [430, 1060],
      [300, 1060],
    ],
    [
      [800, 480],
      [680, 520],
      [560, 560],
      [440, 600],
    ],
  ],
  mountains: [
    { x: 560, z: 380, h: 84, r: 140 },
    { x: 1000, z: 1180, h: 30, r: 150 },
    { x: 290, z: 980, h: 20, r: 120 },
    { x: 1150, z: 440, h: 22, r: 120 },
  ],
  crater: { x: 900, z: 860, r: 72, rim: 102, floor: 9, rimH: 12 },
  desert: { x: 768, z: 800, r: 820 },
  snowLine: 999,
  woods: [
    [380, 780, 40, 160, 0.5],
    [1000, 600, 30, 140, 0.35],
  ],
  homesteads: [
    [700, 680, 1],
    [500, 880, 0],
    [1010, 740, 2],
    [1100, 880, 3],
    [820, 1080, 0],
    [1250, 560, 1],
    [680, 320, 2],
    [920, 300, 0],
    [1300, 820, 3],
    [300, 880, 1],
    [440, 1180, 0],
    [1100, 470, 2],
  ],
  pads: [
    [800, 560],
    [1100, 1020],
    [560, 1120],
  ],
  bosses: [
    { poi: 3, name: 'Glutwächter', outfit: 8, w: 2 },
    { poi: 0, name: 'Sonnenbaronin', outfit: 5, w: 12 },
    { poi: 1, name: 'Kapitänin Salz', outfit: 6, w: 9 },
  ],
};

/** Alle Inseln in Anzeige-Reihenfolge. */
export const MAPS: readonly MapDef[] = [AURELIA, FROSTMARK, SANDMEER];
export const DEFAULT_MAP = 'aurelia';
export const mapById = (id: string | undefined): MapDef => MAPS.find((m) => m.id === id) ?? AURELIA;

// Aktive Insel. Spiel, Server-Raum und Worker rechnen immer mit genau einer Insel; useMap() schaltet um
// (vor dem Berechnen des Geländes). Die Bindungen sind „live“: Importe sehen die neuen Werte sofort.
export let MAP: MapDef = AURELIA;
export let POIS: readonly Poi[] = AURELIA.pois;
export let RIVER: Line = AURELIA.river;
export let LAKES: MapDef['lakes'] = AURELIA.lakes;
export let ROADS: readonly Line[] = AURELIA.roads;
export let MOUNTAINS: MapDef['mountains'] = AURELIA.mountains;
export let CRATER: MapDef['crater'] = AURELIA.crater;
export let DESERT: MapDef['desert'] = AURELIA.desert;
export let ISLAND_RADIUS = AURELIA.islandRadius;
let version = 0;
/** Zählt Kartenwechsel (für Zwischenspeicher, die von der Karte abhängen) */
export const mapVersion = (): number => version;

/** Insel umschalten. true = es hat sich etwas geändert (Gelände neu berechnen). */
export function useMap(id: string | undefined): boolean {
  const m = mapById(id);
  if (m === MAP) return false;
  MAP = m;
  POIS = m.pois;
  RIVER = m.river;
  LAKES = m.lakes;
  ROADS = m.roads;
  MOUNTAINS = m.mountains;
  CRATER = m.crater;
  DESERT = m.desert;
  ISLAND_RADIUS = m.islandRadius;
  version++;
  return true;
}

export interface Street {
  pts: [number, number][];
  hw: number;
}
/** Ortsstraßen und gepflasterte Flächen (Koordinaten relativ zum Ort; Darstellung und Straßenrequisiten) */
export const TOWN: Record<string, { streets: Street[]; plazas: [number, number, number, number][] }> = {
  city: {
    streets: [
      { pts: [[-98, -34], [98, -34]], hw: 3.6 },
      { pts: [[-98, 35], [98, 35]], hw: 3.6 },
      { pts: [[-40, -80], [-40, 80]], hw: 3.6 },
      { pts: [[43, -80], [43, 80]], hw: 3.6 },
      { pts: [[-98, 0], [-40, 0]], hw: 3 },
    ],
    plazas: [
      [-35, -29, 38, 30],
      [64, -22, 84, 22],
    ],
  },
  harbor: {
    streets: [
      { pts: [[-78, 0], [80, 0]], hw: 3.6 },
      { pts: [[-62, -36], [66, -36]], hw: 3.2 },
      { pts: [[-62, -36], [-62, 60]], hw: 3.2 },
      { pts: [[66, -36], [66, 50]], hw: 3.2 },
    ],
    plazas: [[-57, 14, 60, 74]],
  },
  motel: { streets: [{ pts: [[-30, 0], [34, 0]], hw: 3.4 }], plazas: [[-26, 3, 26, 24], [-24, -9, 12, -4]] },
  farm: { streets: [], plazas: [[-14, -8, 14, 16]] },
  mill: { streets: [], plazas: [[-7, -7, 7, 7]] },
  mine: { streets: [], plazas: [[-38, -12, 24, 20]] },
  dam: { streets: [], plazas: [] },
};

export function poiAt(x: number, z: number): Poi | null {
  let best: Poi | null = null,
    bd = Infinity;
  for (const p of POIS) {
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < p.r && d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
