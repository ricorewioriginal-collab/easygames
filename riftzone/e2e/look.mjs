#!/usr/bin/env node
// Bildschirmfotos für die Grafik-Abnahme: Lobby, Absprung, Landung, Laufen, Bauen (Offline gegen Bots).
//   CHROMIUM=… node e2e/look.mjs <ordner> [--gpu]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { startServer } from '../scripts/serve.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = resolve(process.argv[2] || 'test-results/look');
mkdirSync(dir, { recursive: true });
const port = 4300 + Math.floor(Math.random() * 500);
const server = await startServer(port);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
if (process.env.QUALITY) await page.addInitScript((q) => localStorage.setItem('riftzone.settings', JSON.stringify({ quality: q })), process.env.QUALITY);
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text()));
page.on('requestfailed', (r) => console.log('failed:', r.url()));
page.on('response', (r) => r.status() >= 400 && console.log('http', r.status(), r.url()));
page.on('pageerror', (e) => console.log('pageerror:', String(e)));
const shot = (n) => page.screenshot({ path: join(dir, n + '.png'), timeout: 120000 });
const mode = () => page.evaluate(() => window.riftzone.game?.session?.self?.body.mode ?? -1);
await page.goto(`http://localhost:${port}/?seed=1`);
await page.waitForSelector('text=Starten', { timeout: 60000 });
await page.click('text=Starten');
await page.waitForSelector('button:has-text("Spielen")', { timeout: 20000 });
await page.evaluate(() => { const a = window.riftzone; a.mode = { ...a.mode, kind: 'offline', players: 24, zone: 'fast', time: 'day', weather: 'clear' }; });
await page.waitForTimeout(4000);
await shot('1-lobby');
for (const [id, yaw, n] of [[2, Math.PI + 1.1, '1b-rifle'], [0, Math.PI + 0.6, '1c-pistol'], [5, Math.PI + 1.3, '1d-sniper']]) {
  await page.evaluate(([i, y]) => { const st = window.riftzone.stage; st.holding = i; st.yaw = y; }, [id, yaw]);
  await page.waitForTimeout(1200);
  await shot(n);
}
// Outfits (OUTFITS=5,7,8 … für eigene Bilder)
for (const o of (process.env.OUTFITS || '').split(',').filter(Boolean).map(Number)) {
  await page.evaluate((o) => { const st = window.riftzone.stage; st.holding = -1; st.yaw = Math.PI + 0.25; st.setCosmetics({ outfit: o, hat: 0, back: 0, glider: 0, pickaxe: 0, skin: 2, wrap: 0, victory: 0 }); }, o);
  await page.waitForTimeout(3500);
  await shot('1f-outfit' + o);
}
await page.evaluate(() => { const st = window.riftzone.stage; st.holding = -1; st.yaw = Math.PI + 0.35; });
await page.click('button:has-text("Spielen")');
await page.waitForSelector('.hud', { timeout: 90000 });
await page.waitForTimeout(2500);
await shot('1e-airship');
for (let i = 0; i < 60 && (await mode()) === 0; i++) { await page.keyboard.press('Space'); await page.waitForTimeout(500); }
await page.waitForTimeout(1200);
await shot('2-freefall');
await page.keyboard.down('KeyW');
for (let i = 0; i < 120 && (await mode()) !== 2; i++) await page.waitForTimeout(250);
await page.waitForTimeout(1500);
await shot('3-glide');
for (let i = 0; i < 240 && ![3, 4].includes(await mode()); i++) await page.waitForTimeout(250);
await page.waitForTimeout(1500);
await page.keyboard.up('KeyW');
await page.waitForTimeout(1500);
await shot('4-landed');
await page.keyboard.down('KeyW');
await page.waitForTimeout(1200);
await shot('5-run');
await page.keyboard.up('KeyW');
await page.keyboard.press('KeyQ');
await page.waitForTimeout(800);
await shot('6-build');
await page.keyboard.press('KeyQ');
await page.mouse.move(640, 360);
await page.mouse.move(900, 330, { steps: 8 });
await page.waitForTimeout(800);
await shot('7-turn');
// Nahaufnahmen: geparktes Auto und Buggy mit freier Kamera (direkt gerendert, Spielkamera bleibt unberührt)
for (const [kind, n] of [['car', '8-car'], ['buggy', '9-buggy'], ['tree', '8b-trees']]) {
  const url = await page.evaluate((kind) => {
    const g = window.riftzone.game;
    const cam = g.camera.cam.clone();
    let t = null;
    if (kind === 'buggy') {
      const v = [...g.vehicles.values()][0];
      if (v) t = { x: v.position.x, y: v.position.y, z: v.position.z, yaw: v.rotation.y };
    } else {
      const ps = g.session.world.pieces.filter((p) => p && p.alive && p.kind === (kind === 'tree' ? 2 : 6) && (kind !== 'tree' || p.style < 4));
      const me = g.session.self.body;
      ps.sort((a, b) => (a.x - me.x) ** 2 + (a.z - me.z) ** 2 - ((b.x - me.x) ** 2 + (b.z - me.z) ** 2));
      const p = ps[0];
      if (p) t = { x: p.x, y: p.y - p.hy, z: p.z, yaw: 0 };
    }
    if (!t) return null;
    const far = kind === 'tree' ? 3.5 : 1;
    cam.position.set(t.x + 5.5 * far, t.y + 2.6 * (kind === 'tree' ? 1.2 : 1), t.z + 4.5 * far);
    cam.lookAt(t.x, t.y + (kind === 'tree' ? 4 : 0.8), t.z);
    cam.updateMatrixWorld();
    g.R.draw(g.scene, cam);
    return g.R.gl.domElement.toDataURL('image/png');
  }, kind).catch((e) => (console.log(n, String(e)), null));
  if (url) (await import('node:fs')).writeFileSync(join(dir, n + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  else console.log(n, 'nicht gefunden');
}
await browser.close();
server.close();
