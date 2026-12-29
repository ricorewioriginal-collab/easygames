// Spielmodi und ihre Regeln (eine Stelle für Simulation, Lobby und Menü).
import type { TeamSize } from './types';

export type ModeId = 'br' | 'zero' | 'reload' | 'blitz' | 'ranked' | 'live' | 'meet';

export interface ModeRules {
  id: ModeId;
  name: string;
  /** kurzer Werbesatz auf der Modus-Kachel */
  tag: string;
  text: string;
  /** Teilnehmer: Vorgabe und Obergrenze */
  players: number;
  maxPlayers: number;
  sizes: readonly TeamSize[];
  build: boolean;
  zoneScale: number;
  /** Rückkehr nach dem Ausscheiden: nie, solange ein Teammitglied lebt, immer */
  respawn: 'none' | 'team' | 'always';
  respawnDelay: number;
  /** ab dieser Sturmphase kehrt niemand mehr zurück */
  respawnUntil: number;
  /** regenerierender Überschild (Modi ohne Bauen) */
  overshield: boolean;
  /** Startradius des Spielfelds in Metern (0 = ganze Insel) */
  area: number;
  /** Start mit Waffen */
  gear: boolean;
  /** Rundenzeit in Sekunden (0 = bis zum letzten Team) */
  roundTime: number;
  /** niemand nimmt Schaden durch andere Spieler */
  peace: boolean;
  /** Wächter mit mythischer Beute */
  bosses: boolean;
}

const base: Omit<ModeRules, 'id' | 'name' | 'tag' | 'text'> = {
  players: 60,
  maxPlayers: 100,
  sizes: [1, 2, 4],
  build: true,
  zoneScale: 1,
  respawn: 'none',
  respawnDelay: 0,
  respawnUntil: 0,
  overshield: false,
  area: 0,
  gear: false,
  roundTime: 0,
  peace: false,
  bosses: true,
};

export const MODES: Record<ModeId, ModeRules> = {
  br: { ...base, id: 'br', name: 'Battle Royale', tag: 'Das Original', text: 'Abspringen, plündern, bauen. Das letzte Team gewinnt.' },
  zero: { ...base, id: 'zero', name: 'Ohne Bauen', tag: 'Reines Zielen', text: 'Kein Bauen, dafür ein Überschild, der sich in Kampfpausen auflädt.', build: false, overshield: true },
  reload: { ...base, id: 'reload', name: 'Neustart', tag: 'Du kommst zurück', text: 'Kleine Zone, volles Tempo: Solange jemand aus deinem Team lebt, kehrst du zurück.', players: 40, maxPlayers: 40, sizes: [2, 4], zoneScale: 0.6, respawn: 'team', respawnDelay: 18, respawnUntil: 3, area: 330 },
  blitz: { ...base, id: 'blitz', name: 'Blitz', tag: '5 Minuten', text: 'Start mit Waffen, der Sturm rast. 32 Rifter, eine schnelle Runde.', players: 32, maxPlayers: 32, zoneScale: 0.34, area: 300, gear: true, bosses: false },
  ranked: { ...base, id: 'ranked', name: 'Rangliste', tag: 'Bronze bis Riftlegende', text: 'Punkte für Platzierung und Ausschaltungen. Die Gegner wachsen mit deinem Rang.', players: 80, maxPlayers: 80 },
  live: { ...base, id: 'live', name: 'Live-Insel', tag: 'Alle live auf einer Insel', text: 'Ein Klick und du landest mitten bei allen, die gerade spielen. Du kehrst nach jedem Aus sofort zurück.', players: 24, maxPlayers: 24, sizes: [1], respawn: 'always', respawnDelay: 4, respawnUntil: 99, area: 230, gear: true, roundTime: 600, bosses: false },
  meet: { ...base, id: 'meet', name: 'Live-Treffpunkt', tag: 'Friedlich zusammen', text: 'Alle live auf einer Insel, ohne Kampf: bauen, Buggy fahren, tanzen, reden.', players: 12, maxPlayers: 16, sizes: [1], respawn: 'always', respawnDelay: 2, respawnUntil: 99, area: 260, roundTime: 1800, peace: true, bosses: false },
};

export const isLive = (id: ModeId): boolean => id === 'live' || id === 'meet';
export const rulesOf = (c: { mode?: ModeId }): ModeRules => MODES[c.mode ?? 'br'] ?? MODES.br;

/** Live-Inseln: so viele Menschen passen auf eine Insel (Gastgeber-Handy rechnet und sendet für alle) */
export const LIVE_HUMANS = 12;

// ---------------- Rangliste ----------------
export const RANKS = ['Bronze', 'Silber', 'Gold', 'Platin', 'Diamant', 'Elite', 'Meister', 'Riftlegende'] as const;
export const RANK_COLORS = [0xc07a48, 0xc3ccd8, 0xffc53a, 0x5fe0d0, 0x6fa8ff, 0xb64bff, 0xff4a6a, 0xffe9a8] as const;
/** Bronze bis Diamant haben drei Stufen zu je 100 Punkten, Elite und Meister je 300; danach zählt die Punktzahl. */
export function rankOf(points: number): { rank: number; division: number; into: number; need: number; label: string } {
  const p = Math.max(0, Math.floor(points));
  if (p < 1500) {
    const rank = Math.floor(p / 300);
    const division = Math.floor((p % 300) / 100) + 1;
    return { rank, division, into: p % 100, need: 100, label: `${RANKS[rank]} ${['I', 'II', 'III'][division - 1]}` };
  }
  if (p < 2100) {
    const rank = 5 + Math.floor((p - 1500) / 300);
    return { rank, division: 0, into: (p - 1500) % 300, need: 300, label: RANKS[rank]! };
  }
  return { rank: 7, division: 0, into: p - 2100, need: 0, label: `Riftlegende · ${p - 2100}` };
}
/** Rangpunkte aus einem Match: Einsatz steigt mit dem Rang, Platz und Ausschaltungen bringen Punkte. */
export function rankDelta(points: number, place: number, teams: number, kills: number): number {
  const r = rankOf(points).rank;
  const cost = [0, 8, 16, 24, 32, 42, 52, 62][r]!;
  const rel = 1 - (place - 1) / Math.max(1, teams);
  const top = place === 1 ? 60 : place <= 3 ? 36 : place <= 10 ? 22 : rel > 0.5 ? 10 : 0;
  return Math.max(-points, top + Math.min(10, kills) * 7 - cost);
}
/** Bot-Stärke passend zum Rang */
export const rankSkill = (points: number): number => Math.min(2, Math.floor(rankOf(points).rank / 2.5));
