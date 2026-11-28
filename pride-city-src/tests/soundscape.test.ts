import { describe, it, expect } from 'vitest';
import { levels, nextFx } from '../src/game/soundscape';

const base = { sea: 0, cars: 0, people: 0, night: false, rain: false, inCar: false, high: false, dogs: 0 };
describe('Stadt-Atmo', () => {
  it('Meer am Wasser, Stimmen bei vielen Leuten, im Auto gedämpft', () => {
    expect(levels({ ...base, sea: .8 }).sea).toBeGreaterThan(.9);
    expect(levels({ ...base, people: 8 }).crowd).toBeGreaterThan(.9);
    expect(levels({ ...base, people: 8, inCar: true }).crowd).toBeLessThan(.5);
  });
  it('tags Vögel, nachts Grillen, Möwen am Wasser, nichts hoch in der Luft', () => {
    expect(nextFx(base, .5, .5).fx?.[0]).toBe('bird');
    expect(nextFx({ ...base, night: true }, .5, .5).fx?.[0]).toBe('cricket');
    expect(nextFx({ ...base, sea: .6 }, .1, .5).fx?.[0]).toBe('gull');
    expect(nextFx({ ...base, high: true }, .1, .5).fx).toBeNull();
  });
});

describe('Viertel klingen verschieden', () => {
  it('Altstadt ruhiger mit mehr Vögeln, Neonkiez laut, nachts voller Stimmen', () => {
    expect(levels({ ...base, cars: 3, quarter: 'altstadt' }).traffic).toBeLessThan(levels({ ...base, cars: 3 }).traffic);
    expect(levels({ ...base, quarter: 'altstadt' }).birds!).toBeGreaterThan(levels(base).birds!);
    expect(levels({ ...base, night: true, quarter: 'kiez' }).crowd).toBeGreaterThan(.4);
  });
  it('Glocke in der Altstadt, Bass im Kiez, Straßenmusik am Boulevard', () => {
    expect(nextFx({ ...base, quarter: 'altstadt' }, .95, .5).fx?.[0]).toBe('bell');
    expect(nextFx({ ...base, night: true, quarter: 'kiez' }, .7, .5).fx?.[0]).toBe('bass');
    expect(nextFx({ ...base, quarter: 'boulevard' }, .95, .5).fx?.[0]).toBe('steel');
    expect(nextFx({ ...base, quarter: 'altstadt', night: true }, .95, .5).fx?.[0]).not.toBe('bell');
  });
});
