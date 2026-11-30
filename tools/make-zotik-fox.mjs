/* Zotik als animiertes Modell: „KAI – The Little Fox Warrior (Animated)“ von Realidad Aumentada Empezando Desde Cero (Sketchfab, CC BY 4.0),
   nach dem Zotik-Master-Sheet umgefärbt → zotik-src/public/models/zf/zotik.glb
   - Textur: tools/zotik-fox-recolor.py (Augen grün, Weste braunes Leder, Hüfte dunkel) – Ergebnis als TEX übergeben
   - Beine/Hüfte dunkle Hose über Vertexfarben (die Beinfläche teilt sich in der Textur den Platz mit der Schwanzspitze)
   - Clips: Idle, Walk, Run, Hello (Rest entfernt), Mesh vereinfacht, Textur 1024 px
   Aufruf: GT=/pfad/node_modules SRC=/pfad/zum/sketchfab-ordner (scene.gltf) TEX=/pfad/zotik_base.jpg node tools/make-zotik-fox.mjs */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const req = createRequire(path.join(process.env.GT || './node_modules', 'x.js'));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, dedup, weld, simplify, resample } = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer');
const sharp = req('sharp');
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../zotik-src/public/models/zf');
fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
const d = await io.read(path.join(process.env.SRC, 'scene.gltf')), root = d.getRoot();
for (const a of root.listAnimations()) if (!['Idle', 'Walk', 'Run', 'Hello'].includes(a.getName())) a.dispose();
const skin = root.listSkins()[0], joints = skin.listJoints().map(j => j.getName().split(':').pop().replace(/_\d+$/, ''));
for (const mesh of root.listMeshes()) for (const pr of mesh.listPrimitives()) {
  /* Hose: alles unterhalb der Hüfte (Bindepose: y hoch, +x vorn), Schwanz hinten (x < -0,35) bleibt hell */
  const P = pr.getAttribute('POSITION'), n = P.getCount(), col = new Float32Array(n * 4), v = [];
  for (let i = 0; i < n; i++) { P.getElement(i, v); const t = (v[0] > -.35 ? 1 : 0) * Math.min(1, Math.max(0, (.95 - v[1]) / .08));
    col.set([1 - t * .93, 1 - t * .93, 1 - t * .9, 1], i * 4); }   /* linear: 0,07 ≈ dunkles Anthrazit */
  pr.setAttribute('COLOR_0', d.createAccessor().setType('VEC4').setArray(col).setBuffer(root.listBuffers()[0]));
}
const img = await sharp(process.env.TEX).resize(1024, 1024, { fit: 'inside' }).jpeg({ quality: 85 }).toBuffer();
for (const t of root.listTextures()) t.setImage(new Uint8Array(img)).setMimeType('image/jpeg').setURI('');
for (const m of root.listMaterials()) m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(.7);
await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .5, error: .0015 }), resample(), dedup(), prune());
await io.write(path.join(OUT, 'zotik.glb'), d);
console.log('zotik.glb', (fs.statSync(path.join(OUT, 'zotik.glb')).size / 1024).toFixed(0) + ' KB', root.listAnimations().map(a => a.getName()).join(','),
  root.listMeshes().map(m => m.listPrimitives().map(p => p.getIndices().getCount() / 3).join('+')).join(' '));
