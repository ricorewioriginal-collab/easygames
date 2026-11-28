// Schritt 3 (Sketchfab): höchstens ~24k Dreiecke, WebP-Texturen (1024 px, bei vielen Texturen 512 px), Quantisierung → riftzone/client/public/assets/figuren/sf/
//   GT=<node_modules mit @gltf-transform/*, meshoptimizer und sharp> node 3-verkleinern.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire(process.env.GT + '/x.js');
const { NodeIO } = req('@gltf-transform/core'); const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, dedup, textureCompress, quantize, weld, simplify } = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer'); const sharp = req('sharp');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const here = path.dirname(new URL(import.meta.url).pathname);
const inDir = path.join(here, '../tmp/sf-baked'), outDir = path.join(here, '../../../riftzone/client/public/assets/figuren/sf'); fs.mkdirSync(outDir, { recursive: true });
const MAX = 24000;
const tris = (doc) => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3; return t; };
for (const f of fs.readdirSync(inDir).filter((f) => f.endsWith('.glb'))) {
  const doc = await io.read(path.join(inDir, f));
  for (const m of doc.getRoot().listMaterials()) if (m.getAlphaMode() === 'BLEND' && m.getBaseColorTexture()) m.setAlphaMode('MASK').setAlphaCutoff(0.45);
  await doc.transform(dedup(), weld());
  const t0 = tris(doc);
  if (t0 > MAX) { await MeshoptSimplifier.ready; await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: MAX / t0, error: 0.002, lockBorder: true })); }
  await doc.transform(prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: doc.getRoot().listTextures().length > 8 ? [512, 512] : [1024, 1024], quality: 80 }), quantize({ quantizeSkin: false }));
  await io.write(path.join(outDir, f), doc);
  console.log(f, Math.round(t0), '→', Math.round(tris(doc)), 'Dreiecke', (fs.statSync(path.join(outDir, f)).size / 1e6).toFixed(2), 'MB');
}
