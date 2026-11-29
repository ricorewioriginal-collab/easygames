import { describe, it, expect } from 'vitest';
import { defaults } from '../src/engine/Save';
import { ORIS, likes, matchPool, oriGoal, oriTick, oriPoi, tarekLove, oriArrive } from '../src/game/orient';
import { storyOver, endeGoal, endeTick, endePoi } from '../src/game/ende';
import { PROFILES } from '../src/game/social';
import { goal, type StoryCtx } from '../src/game/story';
import { act } from '../src/game/faden';
import type { Line } from '../src/ui/ui';

function ctx(s = defaults(), hour = 21) {
  const log: { lines: Line[]; finale: number } = { lines: [], finale: 0 };
  const run = (lines: Line[], done?: () => void) => { log.lines.push(...lines); done?.(); };
  const c: StoryCtx = { s, say: run, phone: run, toast: () => {}, reward: (m, r) => { s.money += m; s.rep += r; }, step: () => {}, skipToHour: () => {}, hour: () => hour, dance: () => {},
    chapterDone: () => {}, enterHome: () => {}, barShift: () => {}, credits: () => {}, card: () => Promise.resolve(), mission: () => {}, gigOn: () => false, finale: () => { log.finale++; } };
  return { c, s, log };
}
const done = () => { const s = defaults(); Object.assign(s, { chapter: 6, day: 12, rep: 200 }); Object.assign(s.flags, { saga: 99, nacht: 99, biz_prisma: 1, cl_prisma_nights: 1, nachtParty: 1, fadenEnd: 2, flutEnd: 3, crewEnd: 5 }); return s; };

describe('Orientierung', () => {
  it('ohne Wahl gefällt allen alles (alte Spielstände unverändert)', () => {
    const s = defaults();
    expect(['er', 'sie', 'they'].every((p) => likes(s, p))).toBe(true);
    expect(matchPool(s, PROFILES)).toHaveLength(PROFILES.length);
  });
  it('schwul, lesbisch, hetero filtern die Pronomen', () => {
    const s = defaults();
    s.flags.ori = 'schwul'; expect([likes(s, 'er'), likes(s, 'sie'), likes(s, 'they')]).toEqual([true, false, false]);
    s.flags.ori = 'lesbisch'; expect([likes(s, 'er/ihn'), likes(s, 'sie/ihr')]).toEqual([false, true]);
    s.flags.ori = 'hetero'; s.pronouns = 'he'; expect([likes(s, 'er'), likes(s, 'sie')]).toEqual([false, true]);
    s.pronouns = 'she'; expect([likes(s, 'er'), likes(s, 'sie')]).toEqual([true, false]);
  });
  it('Rainbow Match zeigt jeder Orientierung passende, nicht leere Profile', () => {
    for (const pr of ['he', 'she', 'they']) for (const o of ORIS) {
      const s = defaults(); s.pronouns = pr; s.flags.ori = o.id;
      const pool = matchPool(s, PROFILES);
      expect(pool.length, `${o.id}/${pr}`).toBeGreaterThan(0);
      expect(pool.every((p) => likes(s, p.pron))).toBe(true);
    }
    const s = defaults(); s.pronouns = 'he'; s.flags.ori = 'schwul';
    expect(matchPool(s, PROFILES).some((p) => p.id === 'ella')).toBe(false);
  });
  it('jede Orientierung hat eine Einladung und einen Treff mit Belohnung', () => {
    for (const o of ORIS) {
      const { c, s, log } = ctx();
      s.chapter = 2; s.flags.ori = o.id;
      expect(oriGoal(s)).toBeNull();
      let rang = false; for (let i = 0; i < 40 && !rang; i++) rang = oriTick(c);
      expect(rang, o.id).toBe(true);
      expect(oriGoal(s)?.poi).toBe(o.treff.poi);
      const m = s.money;
      expect(oriPoi(c, o.treff.poi)).toBe(true);
      expect(s.flags['oriTreff_' + o.id]).toBeTruthy();
      expect(s.money).toBe(m + o.treff.reward[0]);
      expect(log.lines.length).toBeGreaterThan(3);
      expect(oriGoal(s)).toBeNull();
    }
  });
  it('Wechsel im Spiel: neue Einladung mit Reaktion, Tarek wird bester Freund, Ankunftssatz', () => {
    const { c, s, log } = ctx(); s.chapter = 3;
    s.flags.ori = 'lesbisch'; s.flags.oriWas = 'schwul'; s.flags.oriCall = 'schwul';
    for (let i = 0; i < 40; i++) if (oriTick(c)) break;
    expect(String(log.lines[0].text)).toMatch(/anvertraust/);
    expect(tarekLove(s)).toBe(false);
    s.flags.ori = 'ace'; expect(tarekLove(s)).toBe(true);
    expect(oriArrive(s)).toMatch(/Kuscheln/);
  });
});

describe('Spielende', () => {
  it('erst nach Akt V (und im Story-Modus nach Tarek)', () => {
    const s = done();
    expect(act(s)).toBe(6); expect(storyOver(s)).toBe(true);
    s.flags.mode = 'story'; expect(storyOver(s)).toBe(false);
    s.flags.tarekEnd = 6; expect(storyOver(s)).toBe(true);
    delete s.flags.crewEnd; expect(storyOver(s)).toBe(false);
  });
  it('Jules lädt ein, die Plaza startet das Finale ab 20 Uhr, danach kein Ziel mehr', () => {
    const { c, s, log } = ctx(done(), 15);
    let rang = false; for (let i = 0; i < 40 && !rang; i++) rang = endeTick(c);
    expect(rang).toBe(true); expect(s.flags.endeCall).toBeTruthy();
    expect(goal(s).poi).toBe('plaza');
    expect(endePoi(c, 'plaza', c.finale!)).toBe(true); expect(log.finale).toBe(0);   // 15 Uhr: warten
    const late = ctx(s, 21);
    expect(endePoi(late.c, 'plaza', () => late.log.finale++)).toBe(true);
    late.log.lines.at(-1)!.choices![0].fn!();
    expect(late.log.finale).toBe(1);
    s.flags.spielEnde = s.day;
    expect(endeGoal(s)).toBeNull(); expect(endePoi(c, 'plaza', c.finale!)).toBe(false);
  });
  it('freie Welt bekommt kein Story-Ende', () => {
    const { c, s } = ctx(done()); s.flags.mode = 'frei';
    for (let i = 0; i < 40; i++) expect(endeTick(c)).toBe(false);
  });
});
