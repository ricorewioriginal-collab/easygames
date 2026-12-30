import { describe, expect, it } from 'vitest';
import { City, newCityState } from '../src/core/city';
import { applyRows, Bucket, cityFromMsg, cityMsg, Differ, fromRow, makeCode, normCode, toRow } from '../src/online/protocol';

const T = Date.UTC(2026, 5, 1);
describe('Online-Protokoll', () => {
  it('überträgt eine Stadt vollständig über JSON', () => {
    const c = new City(newCityState('Ahoi', 'relaxed', T), () => T);
    const f = c.s.buildings.find((b) => b.def === 'acker')!;
    c.plant(f.uid, 'weizen');
    const v = cityFromMsg(JSON.parse(JSON.stringify(cityMsg(c.s, T))), T + 5000);
    expect(v.name).toBe('Ahoi');
    expect(v.buildings.length).toBe(c.s.buildings.length);
    expect(v.roads).toEqual(c.s.roads);
    const g = v.buildings.find((b) => b.uid === f.uid)!;
    expect(g.job).toBe('weizen');
    expect(g.t! - (T + 5000)).toBe(f.t! - T);
  });
  it('sendet nur Änderungen', () => {
    const c = new City(newCityState('A', 'relaxed', T), () => T);
    const d = new Differ();
    d.reset(c.s);
    expect(d.diff(c.s, T)).toBeNull();
    c.s.coins = 1e6;
    const r = c.place('eiche', 28, 28, 0);
    const p = d.diff(c.s, T)!;
    expect(p.rows).toHaveLength(1);
    expect(p.meta).toBeUndefined();
    const v = cityFromMsg(cityMsg(newCityState('A', 'relaxed', T), T), T);
    applyRows(v, p.rows, p.gone, T);
    expect(v.buildings.some((b) => b.uid === r.uid)).toBe(true);
    c.demolish(r.uid!);
    expect(d.diff(c.s, T)!.gone).toEqual([r.uid]);
    c.placeRoad(17, 28);
    expect(d.diff(c.s, T)!.meta!.roads).toContain('17,28');
  });
  it('verwirft kaputte und böswillige Daten', () => {
    for (const bad of [null, 5, [], [1, 'gibtsnicht', 1, 1, 0, 2, '', -1, 1, ''], [1, 'eiche', 99, 1, 0, 2, '', -1, 1, ''], [1, 'eiche', 1.5, 1, 0, 2, '', -1, 1, ''], ['x', 'eiche', 1, 1, 0, 2, '', -1, 1, '']]) expect(fromRow(bad, T)).toBeNull();
    const b = fromRow([1, 'eiche', 1, 1, 0, 2, '<script>', NaN, 77, '<b>Eva</b>'], T)!;
    expect(b.job).toBeUndefined();
    expect(b.lvl).toBeUndefined();
    expect(b.fr).toBe('bEva/b');
    const s = cityFromMsg({ name: '<img>', rows: 'x' as never, roads: 5 as never }, T);
    expect(s.buildings).toEqual([]);
    expect(s.name).toBe('img');
    // Überlappende Gebäude: nur das erste bleibt
    applyRows(s, [[1, 'rathaus', 10, 10, 0, 2, '', -1, 1, ''], [2, 'eiche', 11, 11, 0, 2, '', -1, 1, '']], [], T);
    expect(s.buildings.map((x) => x.uid)).toEqual([1]);
  });
  it('Baustellen behalten ihre Restzeit', () => {
    const r = toRow({ uid: 3, def: 'schule', x: 5, y: 5, rot: 0, state: 'building', readyAt: T + 60000 }, T);
    expect(fromRow(r, T + 1000)!.readyAt).toBe(T + 61000);
  });
  it('Codes und Bremse', () => {
    expect(makeCode()).toMatch(/^[A-Z2-9]{6}$/);
    expect(normCode(' ab-c12d9 ')).toBe('ABC12D');
    const b = new Bucket(1, 3);
    expect([b.take(1000), b.take(1000), b.take(1000), b.take(1000)]).toEqual([true, true, true, false]);
    expect(b.take(2100)).toBe(true);
  });
});
