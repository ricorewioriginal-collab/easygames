/* Bereitet Sketchfab-Häuser und die Kirche (CC BY 4.0, Credits in zotik-src/public/models/LIZENZ.md) im Lunaris-Stil (Master Sheet 2.0, Nr. 9: Fachwerk, blaue Dächer)
   für Zotik auf → zotik-src/public/models/hs/hs.glb: je Haus ein Knoten "p_<name>", Tür nach +z gedreht, Grundfläche mittig, Fuß auf 0,
   Größe in extras.size (Meter-unabhängig, das Spiel skaliert auf die Hausmaße). Texturen ≤ 1024 px (JPEG, Leuchtfenster als eigene Karte), Geometrie quantisiert.
   Aufruf: GT=/pfad/node_modules SRC=/pfad/mit/sketchfab-downloads (je Modell ein Ordner <uid>/scene.gltf) node tools/make-zotik-houses.mjs */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const req = createRequire(path.join(process.env.GT || './node_modules', 'x.js'));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, quantize, dedup, mergeDocuments, unpartition, weld, simplify, getBounds } = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer');
const sharp = req('sharp');
const SRC = process.env.SRC, OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../zotik-src/public/models/hs');
fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
/* name: Teilname · uid: Sketchfab-Modell · rot: Drehung um y (Tür nach +z) · simplify: Anteil der Dreiecke */
const PICK = [
  { name: 'hs1', uid: 'ed9c83a3f88a4b5682a40e1180ab91e0', rot: 0 },                    // Fantasy House – LowlyPoly
  { name: 'hs2', uid: 'a89396566b6f43f7a1796ff8cf45c1b7', rot: 0, simplify: .6 },      // Stylized House – FireWolf
  { name: 'hs3', uid: '1f640845afe94c5096ff052d952d7fd1', rot: Math.PI / 2 },          // House (WIP) – Michael Stöter
  { name: 'hs4', uid: '529528833b694171aca96cd83251c7dc', rot: -Math.PI / 2 }          // Church – Rakshaan (Lunaris-Kirche)
];
await MeshoptSimplifier.ready;
async function prep(o) {
  const d = await io.read(path.join(SRC, o.uid, 'scene.gltf')), root = d.getRoot(), sc = root.listScenes()[0];
  if (o.simplify) await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: o.simplify, error: .002 }));
  const w = d.createNode('p_' + o.name), rot = d.createNode(o.name + '_rot'), off = d.createNode(o.name + '_off');
  rot.setRotation([0, Math.sin(o.rot / 2), 0, Math.cos(o.rot / 2)]); w.addChild(off); off.addChild(rot);   // off (Versatz, Maßstab) außen, damit die Mitte im Raum von w stimmt
  for (const n of sc.listChildren()) { const m = n.getWorldMatrix(); sc.removeChild(n); n.setMatrix(m); rot.addChild(n); }
  sc.addChild(w);
  let b = getBounds(w);
  const s = 1 / Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]); off.setScale([s, s, s]);   // größte Grundseite = 1
  b = getBounds(w); const t = off.getTranslation();
  off.setTranslation([t[0] - (b.min[0] + b.max[0]) / 2, t[1] - b.min[1], t[2] - (b.min[2] + b.max[2]) / 2]);
  b = getBounds(w); w.setExtras({ size: [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]] });
  for (const m of root.listMaterials()) {
    if (m.getAlphaMode() === 'BLEND') m.setAlphaMode('MASK').setAlphaCutoff(.5);
    m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(.85);
  }
  for (const e of root.listExtensionsUsed()) e.dispose();
  await d.transform(prune());
  return d;
}
let W = null;
for (const o of PICK) { const d = await prep(o); if (!W) W = d; else mergeDocuments(W, d); }
const s0 = W.getRoot().listScenes()[0];
for (const s of W.getRoot().listScenes().slice(1)) { for (const c of s.listChildren()) { s.removeChild(c); s0.addChild(c); } s.dispose(); }
W.getRoot().setDefaultScene(s0);
for (const t of W.getRoot().listTextures()) {
  const img = sharp(Buffer.from(t.getImage())), meta = await img.metadata(), alpha = meta.hasAlpha && (await img.stats()).channels[3].min < 250;
  const r = img.resize(1024, 1024, { fit: 'inside', withoutEnlargement: true });
  if (alpha) t.setImage(new Uint8Array(await r.png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer())).setMimeType('image/png').setURI('');
  else t.setImage(new Uint8Array(await r.removeAlpha().jpeg({ quality: 82 }).toBuffer())).setMimeType('image/jpeg').setURI('');
}
await W.transform(unpartition(), dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
await io.write(path.join(OUT, 'hs.glb'), W);
console.log('hs.glb', (fs.statSync(path.join(OUT, 'hs.glb')).size / 1024).toFixed(0) + ' KB', s0.listChildren().map(c => c.getName() + JSON.stringify(c.getExtras())).join(' '));
