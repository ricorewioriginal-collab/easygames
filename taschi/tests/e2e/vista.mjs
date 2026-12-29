// Browsertest: Aussichtspunkt mit Kamerafahrt, Stempel, Belohnung und Gebietspass im Menü.
// Run: node tests/e2e/vista.mjs [ordner] [region]
import assert from 'node:assert/strict';
import { startSeeded, G, interactWith, advance } from './helpers.mjs';
const [dir, region = 1] = process.argv.slice(2);
const t = await startSeeded({ width: 960, height: 540 }, (s) => { for (let r = 0; r < 17; r++) s.trainers['amb_' + r] = true; for (const r of [4, 5, 6]) s.found['vista:' + r] = true; s.location = { map: 'region:' + region, x: 0, z: 60, ry: Math.PI }; });
const { page, errors, close } = t; const shot = (n) => dir && page.screenshot({ path: `${dir}/vista-${n}.png` });
try {
  await G(page, () => { const g = window.__taschi; g.world.encounterCooldown = 9999; });
  const c0 = await G(page, () => window.__taschi.save.coins);
  await interactWith(page, "e => e.kind === 'vista'");
  await page.waitForTimeout(1500); await shot(1); await page.waitForTimeout(3000); await shot(2); await page.waitForTimeout(3600); await shot(3);
  await advance(page, { max: 60 });
  const r = await G(page, (k) => { const g = window.__taschi, s = g.save; return { v: !!s.found['vista:' + k], coins: s.coins, p4: !!s.found['pass:4'], honey: s.bag.levelbonbon, cine: !!g.world.cine, body: document.body.className }; }, region);
  assert.ok(r.v && r.coins > c0 && r.p4 && r.honey === 2, JSON.stringify(r)); assert.ok(!r.cine && !/cine/.test(r.body), 'Kamerafahrt nicht beendet');
  await G(page, async () => { const { openPauseMenu } = await import('./src/ui/menus.js'); openPauseMenu(window.__taschi, 'card'); });
  await page.waitForSelector('.stamp.on'); assert.equal(await page.locator('.stamp.on').count(), 4); assert.equal(await page.locator('.stamp').count(), 16);
  await page.locator('.stamps').scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await shot(4);
  assert.deepEqual(errors, []); console.log('vista ok');
} finally { await close(); }
