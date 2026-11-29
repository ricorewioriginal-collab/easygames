#!/usr/bin/env node
// HUD-Waffensymbole erzeugen: node scripts/weapon-icons/make.mjs → client/public/assets/icons/w<id>.webp
// Braucht Playwright/Chromium (CHROMIUM=/pfad) und ffmpeg (PNG → WebP). Nach Modelländerungen in render/weapons.ts neu ausführen.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const tmp = mkdtempSync(join(tmpdir(), 'rz-icons-'));
await build({ entryPoints: [join(root, 'scripts/weapon-icons/render.ts')], bundle: true, outfile: join(tmp, 'icons.js'), logLevel: 'warning' });
writeFileSync(join(tmp, 'index.html'), '<html><body><script src="icons.js"></script></body></html>');
const out = join(root, 'client/public/assets/icons');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.goto('file://' + join(tmp, 'index.html'));
const icons = await page.waitForFunction(() => window.icons, null, { timeout: 60000 }).then((h) => h.jsonValue());
await browser.close();
for (const [id, url] of Object.entries(icons)) {
  const png = join(tmp, `w${id}.png`);
  writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-lossless', '0', '-q:v', '90', join(out, `w${id}.webp`)]);
}
console.log(Object.keys(icons).length, 'Symbole →', out);
