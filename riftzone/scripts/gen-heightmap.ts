// Berechnet die Höhenkarten aller Inseln vor (spart dem Browser ~2 s je Insel)
// → client/public/heightmap.bin (Aurelia) und heightmap-<insel>.bin
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_MAP, MAPS, useMap } from '../shared/src/mapdef';
import { Terrain, encodeHeights } from '../shared/src/terrain';

const out = process.argv[2] ?? resolve(dirname(fileURLToPath(import.meta.url)), '../client/public/heightmap.bin');
mkdirSync(dirname(out), { recursive: true });
for (const m of MAPS) {
  const t0 = Date.now();
  useMap(m.id);
  const t = new Terrain();
  const u16 = encodeHeights(t.h);
  const file = m.id === DEFAULT_MAP ? out : join(dirname(out), `heightmap-${m.id}.bin`);
  writeFileSync(file, Buffer.from(u16.buffer));
  console.log(`Höhenkarte ${m.name} ${t.n}×${t.n} geschrieben: ${file} (${(u16.byteLength / 1024).toFixed(0)} KB, ${Date.now() - t0} ms)`);
}
useMap(DEFAULT_MAP);
