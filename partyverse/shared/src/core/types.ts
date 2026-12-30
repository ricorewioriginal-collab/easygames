import type { CharacterId } from '../characters';

/** Feldarten. „pass“-Felder (shop, ghost, station, gate) zählen beim Laufen nicht mit, sie wirken im Vorbeigehen. */
export type SpaceKind = 'start' | 'blue' | 'red' | 'item' | 'event' | 'lucky' | 'unlucky' | 'vs' | 'villain' | 'bank' | 'chaos' | 'shop' | 'ghost' | 'station' | 'gate';
export const PASS_KINDS: ReadonlySet<SpaceKind> = new Set<SpaceKind>(['shop', 'ghost', 'station', 'gate']);

export type Difficulty = 'easy' | 'normal' | 'hard';
export type ItemId = 'brause' | 'doppel' | 'dreifach' | 'wunsch' | 'kleber' | 'portal' | 'tausch' | 'falle' | 'handschuh' | 'glocke' | 'schluessel' | 'magnet' | 'schild';
export type BuddyId = 'summi' | 'frosti' | 'funki' | 'morchel' | 'blechi';

export interface PlayerSetup {
  id: string;
  name: string;
  character: CharacterId;
  kind: 'human' | 'bot';
  difficulty?: Difficulty;
}
export interface GameConfig {
  boardId: string;
  rounds: number;
  bonus: boolean;
  players: PlayerSetup[];
}
export interface PlayerStats {
  miniWins: number;
  miniCoins: number;
  events: number;
  steps: number;
  items: number;
  spent: number;
  bad: number;
  maxCoins: number;
}
export interface PlayerState {
  id: string;
  name: string;
  character: CharacterId;
  kind: 'human' | 'bot';
  difficulty: Difficulty;
  pos: number;
  coins: number;
  crowns: number;
  items: ItemId[];
  /** Farbe des letzten Felds: bestimmt die Minispiel-Teams */
  color: 'none' | 'blue' | 'red' | 'green';
  buddy: { id: BuddyId; turns: number } | null;
  shield: boolean;
  /** nächster Wurf: Klebewürfel (1–3) */
  glued: boolean;
  stats: PlayerStats;
}
export interface GameState {
  boardId: string;
  round: number;
  rounds: number;
  bonus: boolean;
  order: string[];
  cur: string;
  players: Record<string, PlayerState>;
  /** Feld mit der Krone (bei Zelten: null) */
  crown: number | null;
  price: number;
  /** Zelte (Infinity Carnival): Feld → offen/leer */
  tents: Array<{ node: number; empty: boolean }>;
  traps: Array<{ node: number; owner: string }>;
  buddyAt: { node: number; id: BuddyId } | null;
  /** Überschriebene Feldarten (z. B. Lava, Störfunk) */
  kinds: Record<number, SpaceKind>;
  bank: number;
  /** Zustand der Brett-Besonderheit (öffentlich) */
  g: { a: number; b: number };
  final: boolean;
  /** Effekt des Endspurt-Rads */
  finalFx: '' | 'doppelt' | 'stoer' | 'rabatt' | 'segen';
  lastRounds: number;
}

/** Was ein Spieler gerade entscheiden muss */
export type Ask =
  | { k: 'turn'; p: string; die: number[] }
  | { k: 'path'; p: string; options: number[]; left: number; cost: number[] }
  | { k: 'crown'; p: string; price: number }
  | { k: 'shop'; p: string; offers: Array<{ item: ItemId; price: number }> }
  | { k: 'ghost'; p: string; targets: string[]; crownCost: number }
  | { k: 'target'; p: string; why: ItemId | 'duell'; targets: string[] }
  | { k: 'number'; p: string }
  | { k: 'station'; p: string; to: number[]; cost: number };
export type Answer =
  | { k: 'roll'; own: boolean }
  | { k: 'item'; i: number }
  | { k: 'pick'; i: number }
  | { k: 'ghost'; crown: boolean; target: string }
  | null;

export type Ev =
  | { t: 'intro' }
  | { t: 'order'; rolls: Record<string, number> }
  | { t: 'round' }
  | { t: 'turn'; p: string }
  | { t: 'dice'; p: string; dice: number[]; plus: number; total: number; own: boolean; note?: string }
  | { t: 'walk'; p: string; path: number[]; left: number }
  | { t: 'land'; p: string; node: number; kind: SpaceKind }
  | { t: 'coins'; p: string; d: number; why?: string }
  | { t: 'steal'; from: string; to: string; n: number; why: string }
  | { t: 'crown'; p: string; d: number; why: string }
  | { t: 'crownSteal'; from: string; to: string; why: string }
  | { t: 'crownMove'; node: number }
  | { t: 'tent'; p: string; node: number; real: boolean }
  | { t: 'item'; p: string; item: ItemId; why: string }
  | { t: 'use'; p: string; item: ItemId; target?: string }
  | { t: 'port'; p: string; to: number; how: string; path?: number[] }
  | { t: 'swap'; a: string; b: string }
  | { t: 'wheel'; p: string; title: string; opts: string[]; hit: number; tone: 'gut' | 'schlecht' | 'chaos' | 'stoer' }
  | { t: 'chaos'; from: string; what: string; to: string }
  | { t: 'trap'; p: string; owner: string; node: number }
  | { t: 'buddyNew'; node: number; id: BuddyId }
  | { t: 'buddyGet'; p: string; id: BuddyId }
  | { t: 'buddyBye'; p: string; id: BuddyId }
  | { t: 'board'; id: string; p?: string; text: string; nodes?: number[] }
  | { t: 'ghost'; p: string }
  | { t: 'final'; p: string }
  | { t: 'say'; who: 'host' | 'stoer' | 'geist'; text: string }
  | { t: 'miniResult'; kind: MiniKind; ids: string[]; places: number[]; gain: number[] }
  | { t: 'bonus'; name: string; why: string; ids: string[] }
  | { t: 'end'; rank: string[] };

export type MiniKind = 'round' | 'vs' | 'duel' | 'buddy' | 'boss';
export interface MiniReq {
  id: string;
  kind: MiniKind;
  /** Spieler in Platz-Reihenfolge; bei 1 gegen 3 ist der Erste allein, bei 2 gegen 2 sind 0+1 und 2+3 ein Team */
  ids: string[];
  teams: number[][] | null;
  seed: number;
  stake: number;
}
export type Step = { ev: Ev } | { ask: Ask } | { mini: MiniReq };

export const MAX_ITEMS = 3;
export const START_COINS = 10;
export const CROWN_PRICE = 20;
export const GHOST_CROWN = 50;
export const ROUND_CHOICES = [5, 10, 15, 20, 30] as const;
