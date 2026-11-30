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
  { name: 'hs4', uid: '529528833b694171aca96cd83251c7dc', rot: -Math.PI / 2 },         // Church – Rakshaan (Lunaris-Kirche)
  /* übrige Welten nach WORLDS_MASTER (je Welt eine eigene Datei hs<welt>.glb, lädt erst dort) */
  { file: 'hs2', name: 'e1', uid: '1fa30c7a2b8043a18b1cf53c79d4b9cd', rot: 0 },        // Elaris: RTS Elf House – BitGem
  { file: 'hs2', name: 'e2', uid: '2cb9edf4c11a4d52b4e3b0e8ac0d4fd9', rot: 0 },        // Elaris: Treehouse concept – Piotr Pisiak
  { file: 'hs2', name: 'e3', uid: '4597d460ff1d4ed795563293f83d39a8', rot: 0 },        // Elaris: Mushroom Village House – Ergoni
  { file: 'hs3', name: 'v1', uid: '191a15100a9a487fa39540a208bed857', rot: 0 },        // Valdoria: Stilized house – D.Milekhin
  { file: 'hs3', name: 'v3', uid: 'd93444656b204ddd8270b9a9be0d99ec', rot: 0 },        // Valdoria/Ignara: The Blacksmith's – Aartee
  { file: 'hs4', name: 's1', uid: '04bca46651cd4d2c8fbba51efb960251', rot: 0 },        // Solmera: Stylized desert house – matasfizz
  { file: 'hs4', name: 's2', uid: 'e4069e94d7b64f8da969b2c1adb3e7b3', rot: 0 },        // Solmera: Arabic house 4 – Anatoli Sechenikov
  { file: 'hs6', name: 'f1', uid: '44ed4093f2904361898b9cbc3dcc1aa9', rot: 0 },        // Frosthain: Snowy Chalet Cabin – ARTE
  { file: 'hs6', name: 'f2', uid: 'c3b3e36981c04ae0b35b4a3c86862eee', rot: 0 },        // Frosthain: Building in Christmas – Kayozz
  { file: 'hs7', name: 'i1', uid: 'd93444656b204ddd8270b9a9be0d99ec', rot: 0 },        // Ignara: Schmiede
  { file: 'hs7', name: 'i2', uid: '089b83ea6414475ab765c4c3473de358', rot: 0 },        // Ignara: Temple Langlois – Audrey Langlois
  { file: 'hs7', name: 'i3', uid: 'c5cb72c0bf994317912d45d2b61f7aa6', rot: 0 },        // Ignara: Free Stone Mage Tower – GameAssetsFin
  { file: 'hs8', name: 'n1', uid: 'e79d3a15c51c4b78a47b93852aa4fabb', rot: 0 },        // Noctaris: Decrepit Neo-Gothic House – woutrodev
  { file: 'hs8', name: 'n2', uid: '0149bead014141519fd8a0536c3cd3c7', rot: 0, simplify: .5 },  // Noctaris: Gothic Victorian Mansion – Ham
  { file: 'pl', name: 'k1', uid: '6f19bb29dd034781a3ff5bbc9045ab27', rot: 0 },        // Sprungplatten: Rock platform – manwolf2001
  { file: 'hs9', name: 't1', uid: '46fd1ab3e63d43b89245f0d8ef01a472', rot: -Math.PI / 2 },        // Astralis: Elven tower – Maki
  { file: 'hs9', name: 't2', uid: '5c98a209e3b54912a87ef1d34f7b4be6', rot: 0 },        // Elyndra: Stylized Magic Tower – Alex.Latigun
  { file: 'hs9', name: 't3', uid: '6709e06c25a646e3abb3ec6dc1d7f42a', rot: 0 }         // Welt 11: Tower Fantasy Style with Crystals – dexhort
];
const ONLY = process.argv[2];   // nur eine Datei bauen (z. B. hs3)
await MeshoptSimplifier.ready;
async function prep(o) {
  const d = await io.read(path.join(SRC, o.uid, 'scene.gltf')), root = d.getRoot(), sc = root.listScenes()[0];
  const tri = root.listMeshes().reduce((a, m) => a + m.listPrimitives().reduce((b, p) => b + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0), 0);
  const ratio = o.simplify || (tri > 20000 ? 20000 / tri : 0);   // Handy: höchstens ~20 000 Dreiecke je Haus
  if (ratio) await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio, error: .004 }));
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
for (const file of [...new Set(PICK.map(o => o.file || 'hs'))].filter(f => !ONLY || f === ONLY)) {
let W = null;
for (const o of PICK.filter(o => (o.file || 'hs') === file)) { const d = await prep(o); if (!W) W = d; else mergeDocuments(W, d); }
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
await io.write(path.join(OUT, file + '.glb'), W);
console.log(file + '.glb', (fs.statSync(path.join(OUT, file + '.glb')).size / 1024).toFixed(0) + ' KB', s0.listChildren().map(c => c.getName() + JSON.stringify(c.getExtras())).join(' '));
}
