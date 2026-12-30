import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { city, newCity, tapTile, watchErrors } from './helpers';

/* eslint-disable @typescript-eslint/no-explicit-any */
// Zwei Spieler auf zwei getrennten Geräten (eigene Browser-Kontexte). Die Vermittlung ersetzt eine kleine Leitung im Test,
// die sich wie cloud/fire-peer.js verhält; alles darüber (Raum, Prüfung, Oberfläche) ist das echte Spiel.

class Wire {
  private peers = new Map<string, Page>();
  async attach(page: Page): Promise<void> {
    await page.exposeFunction('__wire', async (op: string, from: string, to: string, data: string) => {
      if (op === 'reg') { if (this.peers.has(from)) return 'taken'; this.peers.set(from, page); return 'ok'; }
      if (op === 'gone') { this.peers.delete(from); return 'ok'; }
      const p = this.peers.get(to);
      if (!p) return 'nobody';
      await p.evaluate(([o, f, t, d]) => (window as any).__recv(o, f, t, d), [op, from, to, data]).catch(() => undefined);
      return 'ok';
    });
    await page.addInitScript(() => {
      const w = window as any;
      const all = new Map<string, any>();
      class Conn { h: any = {}; open = false; constructor(public me: string, public peer: string) {}
        on(e: string, f: any) { (this.h[e] ??= []).push(f); }
        fire(e: string, d?: unknown) { (this.h[e] ?? []).forEach((f: any) => f(d)); }
        send(d: unknown) { void w.__wire('data', this.me, this.peer, JSON.stringify(d)); }
        close() { if (!this.open) return; this.open = false; void w.__wire('close', this.me, this.peer, ''); this.fire('close'); } }
      class Peer { h: any = {}; c = new Map<string, Conn>(); id: string;
        constructor(id?: string) { this.id = id ?? 'g' + Math.random().toString(36).slice(2); all.set(this.id, this); setTimeout(async () => { const r = await w.__wire('reg', this.id, '', ''); if (r === 'ok') this.fire('open', this.id); else this.fire('error', { type: 'unavailable-id' }); }); }
        on(e: string, f: any) { (this.h[e] ??= []).push(f); }
        fire(e: string, d?: unknown) { (this.h[e] ?? []).forEach((f: any) => f(d)); }
        connect(to: string) { const c = new Conn(this.id, to); this.c.set(to, c); void w.__wire('open', this.id, to, '').then((r: string) => { if (r === 'ok') { c.open = true; c.fire('open'); } else this.fire('error', { type: 'peer-unavailable' }); }); return c; }
        destroy() { this.c.forEach((c) => c.close()); all.delete(this.id); void w.__wire('gone', this.id, '', ''); } }
      w.__recv = (op: string, from: string, to: string, d: string) => {
        const p = all.get(to); if (!p) return;
        if (op === 'open') { const c = new Conn(to, from); c.open = true; p.c.set(from, c); p.fire('connection', c); }
        const c = p.c.get(from); if (!c) return;
        if (op === 'data') c.fire('data', JSON.parse(d));
        if (op === 'close' && c.open) { c.open = false; c.fire('close'); }
      };
      Object.defineProperty(window, 'Peer', { get: () => Peer, set: () => undefined, configurable: false });
    });
  }
}

const app = (p: Page, f: string) => p.evaluate(`(() => { const a = window.__rv.app, rv = window.__rv; return (${f}); })()`) as Promise<any>;
const jsClick = (p: Page, sel: string) => p.locator(sel).first().evaluate((e) => (e as HTMLElement).click());

async function two(ctxA: BrowserContext, ctxB: BrowserContext): Promise<[Page, Page, string[], string[]]> {
  const wire = new Wire();
  const a = await ctxA.newPage(), b = await ctxB.newPage();
  const ea = watchErrors(a), eb = watchErrors(b);
  await wire.attach(a);
  await wire.attach(b);
  await newCity(a, 'Annastadt');
  await newCity(b, 'Benhausen');
  await app(a, `a.profile.name = 'Anna', a.saveProfile()`);
  await app(b, `a.profile.name = 'Ben', a.saveProfile()`);
  return [a, b, ea, eb];
}

test('Online in Echtzeit: Code, Besuch, Helfen, Schenken, Filiale, Chat, Lichterjagd, Heimkehr', async ({ browser }) => {
  test.skip(test.info().project.name !== 'desktop', 'einmal reicht');
  test.setTimeout(420_000);
  const ctxA = await browser.newContext({ viewport: { width: 900, height: 600 } });
  const ctxB = await browser.newContext({ viewport: { width: 900, height: 600 } });
  const [a, b, ea, eb] = await two(ctxA, ctxB);

  // Anna öffnet ihre Stadt, Ben tritt per Code bei
  await a.click('#tb-friends');
  const code = (await a.locator('#live-mycode').innerText()).replace(/\s/g, '');
  expect(code).toMatch(/^[A-Z0-9]{6}$/);
  await a.click('#btn-live-open');
  await expect(a.locator('#livebar')).toContainText(code);
  await jsClick(a, '.panel .x').catch(() => undefined);
  await b.click('#tb-friends');
  await b.fill('#live-code', code.toLowerCase());
  await b.click('#btn-live-join');
  await expect(b.locator('#livebar')).toContainText('Annastadt');
  await expect(a.locator('#livebar')).toContainText('1 zu Besuch');
  await expect(b.locator('#bar')).toBeHidden();
  expect(await app(b, 'a.live.visit.s.buildings.length')).toBe((await city(a)).buildings.length);

  // Anna baut – Ben sieht es sofort
  const n = (await city(a)).buildings.length;
  await app(a, `(() => { const c = rv.city; for (let y = 16; y < 32; y++) for (let x = 16; x < 32; x++) if (c.canPlace('gartenhaus', x, y, 0).ok) return c.place('gartenhaus', x, y, 0).ok; })()`);
  await expect.poll(() => app(b, 'a.live.visit.s.buildings.length')).toBe(n + 1);

  // Ben hilft an einem Haus: beide bekommen etwas
  const house = await app(b, `a.live.visit.s.buildings.find((x) => x.state === 'done' && x.def.startsWith('haus'))`);
  const coinsB = (await city(b)).coins, coinsA = (await city(a)).coins;
  await tapTile(b, house.x, house.y, false);
  await expect.poll(async () => (await city(b)).coins).toBeGreaterThan(coinsB);
  expect((await city(a)).coins).toBeGreaterThanOrEqual(coinsA);
  await expect(b.locator('#livebar')).toContainText('noch 4×');

  // Waren schenken
  await app(b, 'rv.city.s.inv.bretter = 6');
  const wa = (await city(a)).inv.bretter ?? 0, wb = (await city(b)).inv.bretter ?? 0;
  expect(wb).toBeGreaterThan(0);
  await b.click('#live-gift');
  await b.click('[data-send="bretter"]');
  await expect.poll(async () => (await city(a)).inv.bretter ?? 0).toBeGreaterThan(wa);
  expect((await city(b)).inv.bretter ?? 0).toBeLessThan(wb);
  await jsClick(b, '.panel .x');

  // Deko verschenken: Anna wird gefragt und stimmt zu
  await b.click('#live-gift');
  await b.locator('.tab', { hasText: 'Deko' }).click();
  await b.locator('[data-deco]').first().click();
  const spot = await app(b, `(() => { const c = a.live.visit, d = a.live.placing.def; for (let y = 18; y < 30; y++) for (let x = 18; x < 30; x++) if (c.canPlace(d, x, y, 0, undefined, true).ok) return { x, y }; })()`);
  const m = (await city(a)).buildings.length;
  await tapTile(b, spot.x, spot.y, false);
  await a.locator('.askbox .btn.good').click();
  await expect.poll(async () => (await city(a)).buildings.length).toBe(m + 1);
  await expect.poll(() => app(b, 'a.live.visit.s.buildings.length')).toBe(m + 1);

  // Filiale: Ben hat eine Bäckerei und eröffnet bei Anna
  await app(b, `(() => { const s = rv.city.s; s.level = 12; s.coins = 50000; s.buildings.push({ uid: 9001, def: 'baeckerei', x: 0, y: 0, rot: 0, state: 'done', t: 0 }); })()`);
  await b.click('#live-fr');
  await b.click('[data-fr="baeckerei"]');
  const fs = await app(b, `(() => { const c = a.live.visit; for (let y = 16; y < 32; y++) for (let x = 16; x < 32; x++) if (c.canPlace('baeckerei', x, y, 0, undefined, true).ok) return { x, y }; })()`);
  await tapTile(b, fs.x, fs.y, false);
  await a.locator('.askbox .btn.good').click();
  await expect.poll(() => app(a, `rv.city.s.buildings.filter((x) => x.fr === 'Ben').length`)).toBeGreaterThan(0);
  await expect.poll(() => app(b, 'rv.city.s.franchises.length')).toBe(1);

  // Chat mit festen Sätzen, freiem Text und Filter
  await jsClick(b, '#live-chat');
  await jsClick(a, '#live-chat');
  await b.locator('.quick button', { hasText: 'Schöne Stadt!' }).click();
  await expect(a.locator('#chat .lines')).toContainText('Ben: Schöne Stadt!');
  await a.locator('.emo button').first().click();
  await expect(b.locator('.ptag .big')).toBeVisible();

  // Lichterjagd: beide fangen, gemeinsame Zahl, Belohnung für beide
  await jsClick(b, '#live-chat');
  await jsClick(a, '#live-chat');
  await jsClick(b, '#live-hunt');
  await expect(a.locator('#huntbar')).toBeVisible();
  await expect(b.locator('#huntbar')).toBeVisible();
  await app(a, `(() => { const r = a.live.room; [...r.lanterns.keys()].slice(0, 2).forEach((i) => r.catch(i)); })()`);
  await expect(b.locator('#huntbar b')).toHaveText('2');
  const lamp = await app(a, `[...a.live.room.lanterns.entries()][0]`);
  await tapTile(b, lamp[1][0] - 0.5, lamp[1][1] - 0.5, false);
  await app(b, `a.live.room.catch(${lamp[0]})`);
  await expect(a.locator('#huntbar b')).toHaveText('3');
  await expect(b.locator('.panel')).toContainText('3 Laternen gemeinsam', { timeout: 60_000 });
  await jsClick(b, '.panel .btn.good');
  await jsClick(a, '.panel .btn.good');

  // Heim: Bens Stadt ist unverändert wieder da, Anna sieht den Abschied, Anna steht in der Freundesliste
  await jsClick(b, '#live-home');
  await expect(b.locator('#bar')).toBeVisible();
  expect(await app(b, 'rv.city.s.name')).toBe('Benhausen');
  await expect(a.locator('#livebar')).toContainText('Warte auf Freunde');
  expect(await app(b, 'a.profile.friends[0].name')).toBe('Anna');

  // Erneuter Besuch, dann schließt Anna: Ben landet sauber zu Hause
  await app(b, `a.live.join('${code}')`);
  await expect(b.locator('#livebar')).toContainText('Annastadt');
  await jsClick(a, '#live-home');
  await expect(b.locator('.panel')).toContainText('Gastgeber');
  expect(await app(b, 'a.live.visit === null && rv.city.s.name')).toBe('Benhausen');
  // Falscher Code: verständliche Meldung
  await app(b, `(a.closePanel(), a.live.join('ZZZZZZ'))`);
  await expect(b.locator('.panel')).toContainText('nicht online');
  expect(ea).toEqual([]);
  expect(eb).toEqual([]);
  await ctxA.close();
  await ctxB.close();
});
