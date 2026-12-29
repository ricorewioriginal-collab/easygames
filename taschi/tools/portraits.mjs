// Porträts aller Taschis neu rendern: node tools/portraits.mjs [id …]  → assets/portraits/<id>.webp
import fs from 'node:fs'; import { launch } from '../tests/e2e/helpers.mjs';
const only = process.argv.slice(2), dir = new URL('../assets/portraits/', import.meta.url); fs.mkdirSync(dir, { recursive: true });
const t = await launch({ width: 400, height: 300 });
try {
  await t.page.goto(t.base); await t.page.waitForFunction(() => window.THREE?.GLTFLoader);
  const ids = await t.page.evaluate(async () => { const { Preview } = await import('/taschi/src/engine/preview.js'), { SPECIES_IDS } = await import('/taschi/src/data/species.js'); window.__p = new Preview(); return SPECIES_IDS; });
  let n = 0; for (const id of ids) { if (only.length && !only.includes(id)) continue; const u = await t.page.evaluate((id) => window.__p.renderPortrait(id), id); fs.writeFileSync(new URL(id + '.webp', dir), Buffer.from(u.split(',')[1], 'base64')); if (++n % 40 === 0) console.log(n, id); }
  console.log(n, 'Porträts', t.errors.slice(0, 5));
} finally { await t.close(); }
