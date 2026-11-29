import { describe, it, expect } from 'vitest';
import { planRamps, onRamp, scoreJump, doneJumps, RAMP_NAMES } from '../src/game/sprung';

const save = () => ({ money: 0, rep: 0, flags: {} as Record<string, string | number | boolean> }) as never;

describe('Stuntsprünge', () => {
  it('plant Rampen nur auf freier Fläche, weit auseinander und abseits der Straße', () => {
    const r = planRamps((x) => x > -50, (x) => (Math.abs(x) < 10 ? 0 : 20), { x0: -40, x1: 100, z0: -40, z1: 40 });
    expect(r.length).toBeGreaterThan(1);
    expect(r.length).toBeLessThanOrEqual(RAMP_NAMES.length);
    for (const a of r) { expect(Math.abs(a.x)).toBeGreaterThanOrEqual(10); for (const b of r) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(45); }
  });
  it('erkennt die Rampe nur in Fahrtrichtung', () => {
    const r = { id: 'r0', name: 'Test', x: 0, z: 0, yaw: 0 };
    expect(onRamp(r, 0, 2, 0)).toBeGreaterThan(.8);
    expect(onRamp(r, 0, 2, Math.PI)).toBe(-1);
    expect(onRamp(r, 3, 0, 0)).toBe(-1);
  });
  it('wertet jede Rampe einmal, kurze Hüpfer gar nicht', () => {
    const s = save() as { money: number; rep: number; flags: Record<string, unknown> };
    expect(scoreJump(s as never, 'r0', .3, 3)).toBeNull();
    const a = scoreJump(s as never, 'r0', 1.2, 3)!;
    expect(a.first).toBe(true); expect(s.money).toBe(a.pay);
    const b = scoreJump(s as never, 'r0', 1.2, 3)!;
    expect(b.first).toBe(false); expect(doneJumps(s as never)).toEqual(['r0']);
    scoreJump(s as never, 'r1', 1, 2);
    expect(s.money).toBeGreaterThan(500);
  });
});

import { pickKind, nextGap } from '../src/game/spektakel';
describe('Spektakel', () => {
  it('Rangelei nur nachts, sonst Jagd/Unfall/Brand', () => {
    for (let r = 0; r < 1; r += .05) expect(pickKind(r, false)).not.toBe('rangelei');
    expect(pickKind(.1, true)).toBe('rangelei');
    expect(pickKind(.99, false)).toBe('brand');
    expect(nextGap(0)).toBeGreaterThanOrEqual(70);
  });
});
