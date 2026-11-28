import { describe, it, expect } from 'vitest';
import { slotAt } from '../src/game/radiowheel';

describe('Senderrad', () => {
  it('Winkel → Platz (0 oben, im Uhrzeigersinn)', () => {
    expect(slotAt(0, 15)).toBe(0);
    expect(slotAt(Math.PI, 16)).toBe(8);
    expect(slotAt(-Math.PI / 2, 16)).toBe(12);
    expect(slotAt(Math.PI * 2 - .05, 15)).toBe(0);
  });
});
