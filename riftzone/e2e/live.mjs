#!/usr/bin/env node
// Live-Insel: drei Browser tippen auf „Live“. Der erste wird Gastgeber, die anderen landen auf derselben Insel; geht der Gastgeber
// oder friert sein Gerät ein, zieht die Insel von selbst um. Läuft mit dem eingebauten Mini-Vermittler (emu.mjs), ohne Firebase.
//   node scripts/build.mjs && node e2e/live.mjs [Bilderordner]    (CHROME=/pfad/zu/chrome für einen eigenen Browser)
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startEmu } from './emu.mjs';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(root, '..');
const { chromium } = (() => {
  for (const p of ['playwright', '/opt/node-tools/node_modules/playwright', '/opt/npm-tools/node_modules/playwright']) {
    try {
      return require(p);
    } catch {
      /* weiter */
    }
  }
  throw new Error('Playwright nicht gefunden');
})();
const shots = resolve(process.argv[2] ?? join(root, 'test-results'));
mkdirSync(shots, { recursive: true });
const emu = await startEmu();
const EMU = { auth: emu.auth, fs: emu.fs };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.bin': 'application/octet-stream', '.webmanifest': 'application/manifest+json' };
// ganzes easygames-Repo ausliefern, damit ../../cloud/fire-peer.js gefunden wird
const web = createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = normalize(join(repo, p));
  if (!f.startsWith(repo) || !existsSync(f) || !statSync(f).isFile()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream' });
  createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((r) => web.once('listening', r));
const url = `http://127.0.0.1:${web.address().port}/riftzone/app/`;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns'],
});
const errors = [];
async function open(name) {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' });
  await ctx.addInitScript((e) => {
    window.FIRE_PEER_EMU = e;
    localStorage.setItem('riftzone.settings', JSON.stringify({ quality: 'low' }));
  }, EMU);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`));
  await page.goto(url);
  await page.waitForFunction(() => !!window.riftzone, null, { timeout: 60000 });
  await page.click('.title .btn');
  // Zeichnen nur für Bilder: ohne Grafikkarte wäre der Verbindungsaufbau sonst sehr langsam
  await page.evaluate(() => {
    const R = window.riftzone.R, d = R.draw.bind(R);
    R.draw = (...a) => void (window.malen && d(...a));
  });
  return page;
}
const inside = (page, n, t = 60000) =>
  page.waitForFunction((k) => { const g = window.riftzone.game; return !!g?.session.latest && [...g.session.roster.values()].filter((r) => !r.bot).length === k; }, n, { timeout: t });
const role = (page) => page.evaluate(() => window.riftzone.p2p?.role);
let ok = true;
try {
  const [a, b, c] = [await open('Anna'), await open('Ben'), await open('Cem')];
  const go = async (p, n) => { const t = Date.now(); await p.click('.livebar'); await inside(p, n); return `${((Date.now() - t) / 1000).toFixed(1)} s`; };
  console.log('• Anna eröffnet die Insel:', await go(a, 1));
  console.log('• Ben landet bei Anna:', await go(b, 2));
  console.log('• Cem landet bei beiden:', await go(c, 3));
  await inside(a, 3);
  if ((await Promise.all([a, b, c].map(role))).join() !== 'host,guest,guest') throw new Error('Rollen stimmen nicht');
  await b.evaluate(() => (window.malen = true));
  await b.waitForTimeout(2500);
  await b.screenshot({ path: join(shots, 'live-1.png'), timeout: 60000 });
  await b.evaluate(() => (window.malen = false));
  // Anna geht: Ben und Cem spielen zusammen weiter
  let t = Date.now();
  await a.evaluate(() => window.riftzone.exitGame());
  await b.waitForFunction(() => !window.riftzone.game, null, { timeout: 30000 });
  await Promise.all([inside(b, 2, 90000), inside(c, 2, 90000)]);
  console.log(`• Gastgeberin weg, Insel umgezogen: ${((Date.now() - t) / 1000).toFixed(1)} s`);
  // Gerät des neuen Gastgebers friert ein (App im Hintergrund)
  const [h, g] = (await role(b)) === 'host' ? [b, c] : [c, b];
  await h.evaluate(() => {
    const p = window.riftzone.p2p.host;
    p.accept = () => {};
    p.peer._ev.connection = [];
    for (const [, o] of p.out) o.send = () => {};
  });
  t = Date.now();
  await g.waitForFunction(() => window.riftzone.p2p?.role === 'host' && !!window.riftzone.game?.session.latest, null, { timeout: 90000 });
  console.log(`• Gastgeber eingefroren, neue Insel: ${((Date.now() - t) / 1000).toFixed(1)} s`);
  await g.waitForTimeout(25000);
  if (!(await g.evaluate(() => !!window.riftzone.game?.session.latest))) throw new Error('Spiel nach dem Umzug abgebrochen');
} catch (e) {
  ok = false;
  console.error('FEHLER:', e.message);
}
await browser.close();
web.close();
emu.close();
if (errors.length) {
  ok = false;
  console.error('Konsolenfehler:\n  ' + errors.slice(0, 8).join('\n  '));
}
console.log(ok ? '✓ Live-Insel bestanden' : '✗ Live-Insel fehlgeschlagen');
process.exit(ok ? 0 : 1);
