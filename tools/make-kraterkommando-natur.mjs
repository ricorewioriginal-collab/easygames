/* Baut kraterkommando/models/natur.glb: Auswahl echter Pflanzen, Felsen und Requisiten (Poly Haven u. a.)
   aus zotik/models/ph/ph.glb, ohne Meshopt (three r128 braucht keinen Zusatz-Decoder) und mit kleineren Texturen.
   Aufruf: GT=/pfad/node_modules node tools/make-kraterkommando-natur.mjs   (gltf-transform 4, meshoptimizer, sharp) */
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
const req = createRequire(path.join(process.env.GT, 'x.js')), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, dedup, textureCompress } = req('@gltf-transform/functions'), { MeshoptDecoder } = req('meshoptimizer'), sharp = req('sharp');
const KEEP = process.env.KEEP ? process.env.KEEP.split(',') : ['laub1', 'laub4', 'laub5', 'tanne1', 'tanne2', 'kiefer1', 'koecher1', 'totbaum1', 'totbaum2', 'kahl1', 'busch1', 'busch3', 'farn1', 'gras1', 'gras2', 'blume1', 'blume2',
  'tropen1', 'tropen2', 'stumpf1', 'fels1', 'fels4', 'moosfels1', 'wuestenfels1', 'mondfels1', 'mondfels2', 'palme1', 'kaktus1', 'kaktus2', 'pilz2', 'fass', 'kiste'];
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(path.join(ROOT, 'zotik/models/ph/ph.glb')), scene = doc.getRoot().listScenes()[0], seen = [];
for (const n of scene.listChildren()) { const k = n.getName().replace(/^p_/, ''); seen.push(k); if (!KEEP.includes(k)) n.dispose(); }
console.log('vorhanden:', seen.join(' ')); console.log('fehlt:', KEEP.filter(k => !seen.includes(k)).join(' ') || '–');
for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
// Normalkarten nur für Stämme/Felsen; Rauheits-Karten spart sich das Spiel
for (const m of doc.getRoot().listMaterials()) { m.setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(.9); }
await doc.transform(prune(), dedup());
await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 78 }));
await io.write(path.join(ROOT, 'kraterkommando/models/natur.glb'), doc);
