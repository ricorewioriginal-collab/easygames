import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

/* eslint-disable @typescript-eslint/no-explicit-any */

test('Geschichte: jede Filmszene läuft von Anfang bis Ende durch', async ({ page }) => {
  test.skip(test.info().project.name === 'mobile-landscape', 'Desktop und Handy hochkant reichen');
  test.setTimeout(900_000);
  const errs = watchErrors(page);
  await page.addInitScript(() => { if (!localStorage.getItem('lumenau.settings')) localStorage.setItem('lumenau.settings', JSON.stringify({ music: 0, fx: 0, amb: 0, muted: true, quality: 'low', dayNight: false, weather: false, bubbles: false, anim: true, voice: false, autoOnline: false })); });
  await page.goto('/lumenau/?e2e=1&fast=1');
  await expect(page.locator('#boot')).toHaveCount(0, { timeout: 60_000 });
  await page.click('#btn-new');
  await page.click('#btn-found');
  await expect(page.locator('#cinema')).toBeVisible();
  // Überspringen: Entscheidungen stellt das Spiel trotzdem
  await page.click('#cine-skip');
  const pick = page.locator('#cinema [data-choice]').first();
  if (await pick.isVisible({ timeout: 4000 }).catch(() => false)) await pick.click();
  await expect(page.locator('#cinema')).toHaveCount(0);
  const ids = (await page.evaluate(() => (window as any).__rv.scenes.map((x: any) => x.id))) as string[];
  expect(ids.length).toBeGreaterThanOrEqual(17);
  for (const id of ids) {
    await page.evaluate((i) => { const a = (window as any).__rv.app; a.closePanel(); void a.cinema.play((window as any).__rv.scenes.find((x: any) => x.id === i)); }, id);
    await expect(page.locator('#cinema'), id).toBeVisible();
    // Wie ein Spieler tippen, Entscheidungen treffen, bis die Szene vorbei ist
    await expect.poll(async () => page.evaluate(() => {
      const c = document.querySelector('#cinema') as HTMLElement | null;
      if (!c) return 'aus';
      const ch = c.querySelector('[data-choice]') as HTMLElement | null;
      (ch ?? c).click();
      return 'läuft';
    }), { timeout: 90_000, intervals: [120], message: id }).toBe('aus');
  }
  expect(await page.evaluate(() => !(window as any).__rv.world.cine)).toBe(true);
  expect(errs).toEqual([]);
});
