import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, isUnlocked, recordGame, type GameSummary } from './achievements';
import type { SaveData } from './save';

const leer = (): SaveData => ({ achievements: {}, stats: { games: 0, wins: 0, minigamesPlayed: 0, minigamesWon: 0, coinsEarned: 0, steps: 0, onlineGames: 0, playSeconds: 0, perWorld: {} } }) as unknown as SaveData;
const spiel = (o: Partial<GameSummary> = {}): GameSummary => ({ world: 'wurzelwild', won: true, online: false, rounds: 10, players: 4, coinsEarned: 120, steps: 60, minigameWins: 3, minigamesPlayed: 10, seconds: 1800, finalCrowns: 3, rank: 1, ...o });

describe('Erfolge', () => {
  it('schreibt die Statistik fort und vergibt jeden Erfolg nur einmal', () => {
    const s = leer(), neu = recordGame(s, spiel(), 5);
    expect(neu).toEqual(expect.arrayContaining(['erstes-spiel', 'erster-sieg', 'splittersammler', 'glimmersammler', 'allein-gegen-alle']));
    expect(s.stats.wins).toBe(1);
    expect(recordGame(s, spiel(), 6).some((x) => neu.includes(x))).toBe(false);
  });
  it('verlangt alle 6 Welten für den Propellerhut', () => {
    const s = leer();
    ['wurzelwild', 'funkinsel', 'prismara', 'nova', 'paradox'].forEach((world) => recordGame(s, spiel({ world })));
    expect(isUnlocked(s, 'hat', 'propeller')).toBe(false);
    recordGame(s, spiel({ world: 'carnival' }));
    expect(isUnlocked(s, 'hat', 'propeller')).toBe(true);
  });
  it('übersteht kaputte Zahlen', () => {
    const s = leer();
    recordGame(s, spiel({ coinsEarned: NaN, steps: -5, seconds: Infinity }));
    expect([s.stats.coinsEarned, s.stats.steps, s.stats.playSeconds]).toEqual([0, 0, 0]);
  });
  it('behält die 20 Kennungen der easygames-Erfolgsseite', () => expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(20));
});
