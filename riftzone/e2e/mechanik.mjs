#!/usr/bin/env node
// Browser-Test: Buggy einsteigen und mit Touch bzw. Tastatur fahren, Seilrutsche, Versteck, Schnellchat.
//   node e2e/mechanik.mjs [--mobile] [--shots <ordner>]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { startServer } from '../scripts/serve.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const mobile = args.includes('--mobile');
const dir = resolve(args.includes('--shots') ? args[args.indexOf('--shots') + 1] : 'test-results');
mkdirSync(dir, { recursive: true });
const port = 4300 + Math.floor(Math.random() * 500);
const server = await startServer(port);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext(mobile ? { ...devices['Pixel 7 landscape'], deviceScaleFactor: 1 } : { viewport: { width: 960, height: 540 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && !/404|net::ERR/.test(m.text()) && errors.push(m.text()));
const shot = (n) => page.screenshot({ path: join(dir, `mechanik-${mobile ? 'mobil' : 'pc'}-${n}.png`), timeout: 60000 });
const check = (ok, text) => {
  console.log(`${ok ? '✓' : '✗'} ${text}`);
  if (!ok) errors.push(text);
};
const st = () => page.evaluate(() => {
  const g = window.riftzone.game, s = g.session, v = s.predVehicle;
  return { mode: s.self.body.mode, x: s.self.body.x, z: s.self.body.z, seat: s.self.seat, vid: s.self.vehicle, interact: s.self.interact, speed: v?.speed ?? 0, vyaw: v?.yaw ?? 0, cam: g.camera.yaw };
});
const go = async (at) => {
  await page.evaluate((a) => window.riftzone.game.session.transport.worker.postMessage({ type: 'test', at: a }), at);
  await page.waitForTimeout(1200);
};
// Software-Grafik ist langsam: auf den Zustand warten statt auf feste Zeiten
const until = (mode, not = false) =>
  page.waitForFunction(([m, n]) => (window.riftzone.game.session.self.body.mode === m) !== n, [mode, not], { timeout: 12000 }).then(() => true, () => false);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const cdp = await ctx.newCDPSession(page);
const interact = async () => {
  if (mobile) {
    const b = await page.locator('.t-interact').boundingBox();
    await touch('touchStart', b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(120);
    await touch('touchEnd');
  } else await page.keyboard.press('KeyE');
  await page.waitForTimeout(900);
};
try {
  await page.goto(`http://localhost:${port}/?seed=1`);
  await page.waitForSelector('text=Starten', { timeout: 60000 });
  await page.click('text=Starten');
  await page.waitForSelector('.prow .btn.primary', { timeout: 20000 });
  await page.evaluate(() => (window.riftzone.mode = { ...window.riftzone.mode, kind: 'offline', players: 4, zone: 'normal', time: 'day', weather: 'clear' }));
  await page.waitForTimeout(500);
  await page.click('.prow .btn.primary');
  await page.waitForFunction(() => window.riftzone.game?.warmed && window.riftzone.game.session.latest, null, { timeout: 90000 });
  // Spielfeld: freies Fahrzeug, Seilrutsche, Heuballen aus der Welt lesen
  await page.waitForTimeout(1000);
  const zip = await page.evaluate(() => window.riftzone.game.session.world.zips[0]);
  await go([zip.x0 + 1.5, zip.z0]);
  check((await st()).interact === 10, 'Seilrutsche wird angeboten');
  await shot('1-seilrutsche');
  await interact();
  check(await until(11), 'hängt an der Seilrutsche');
  await shot('2-fahrt');
  const hay = await page.evaluate(() => {
    const p = window.riftzone.game.session.world.pieces.find((q) => q.alive && q.style === 52 && q.group >= 0 && q.y - q.hy - window.riftzone.game.session.world.terrain.height(q.x, q.z) < 0.3 && !window.riftzone.game.session.content.buildings.some((b) => Math.hypot(b.x - q.x, b.z - q.z) < 12));
    return p && [p.x + p.hx + 0.8, p.z];
  });
  await go(hay);
  check((await st()).interact === 11, 'Versteck wird angeboten');
  await interact();
  check(await until(12), 'im Versteck');
  await shot('3-versteck');
  await interact();
  check(await until(12, true), 'wieder draußen');
  const car = await page.evaluate(() => {
    const g = window.riftzone.game;
    return g.session.content.vehicles.map((v) => [v.x, v.z]);
  });
  let s, v;
  for (const [x, z] of car) {
    await go([x + 2.6, z]);
    s = await st();
    if (s.interact === 5) {
      v = [x, z];
      break;
    }
  }
  check(!!v, 'Buggy gefunden');
  await interact();
  await until(9);
  s = await st();
  check(s.mode === 9 && s.seat === 0 && Math.hypot(s.x - v[0], s.z - v[1]) < 4, 'sitzt am Steuer des Wagens, vor dem er stand');
  await shot('4-buggy');
  if (mobile) {
    // Stick nur zur Seite: muss trotzdem Gas geben
    await touch('touchStart', 150, 280);
    for (let i = 1; i <= 5; i++) await touch('touchMove', 150 + i * 11, 280 - i * 5);
  } else {
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(300);
    await page.keyboard.down('KeyD');
  }
  let top = 0;
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(500);
    s = await st();
    if (process.env.DEBUG) console.log(JSON.stringify(s));
    top = Math.max(top, s.speed);
  }
  await shot('5-fahren');
  const moved = Math.hypot(s.x - v[0], s.z - v[1]);
  check(top > 4 && moved > 3, `fährt (bis ${top.toFixed(1)} m/s, ${moved.toFixed(0)} m vom Start)`);
  if (mobile) await touch('touchEnd');
  else {
    await page.keyboard.up('KeyW');
    await page.keyboard.up('KeyD');
  }
  await interact();
  check(await until(9, true), 'ausgestiegen');
  if (mobile) {
    await page.waitForSelector('.t-emote', { timeout: 5000 });
    const b = await page.locator('.t-emote').boundingBox();
    await touch('touchStart', b.x + b.width / 2, b.y + b.height / 2);
    await touch('touchEnd');
    await page.waitForTimeout(400);
    await page.locator('.wheel .mid').click();
  } else await page.keyboard.press('KeyN');
  await page.waitForTimeout(400);
  await shot('6-schnellchat');
  check((await page.locator('.wheel .w').count()) === 9, 'Schnellchat offen');
  await page.locator('.wheel .w', { hasText: 'Folgt mir' }).click();
  await page.waitForTimeout(900);
  check((await page.evaluate(() => window.riftzone.game.says.size)) === 1, 'Spruch erscheint');
  await shot('7-spruch');
} catch (e) {
  errors.push(e.message);
  await shot('fehler').catch(() => {});
}
await browser.close();
server.close();
if (errors.length) console.error('Fehler:\n  ' + errors.join('\n  '));
process.exit(errors.length ? 1 : 0);
