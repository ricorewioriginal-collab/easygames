// Baut die echten Fahrzeug-Modelle der Bunten Insel (Sketchfab, CC BY 4.0) zu kleinen GLB-Dateien in bunte-insel/models/autos/.
// Je Fahrzeug: nur das gewünschte Modell aus einem Paket, vorne = +Z, Boden y = 0, Mitte in x/z = 0, Texturen höchstens 512 px (JPEG/PNG),
// zu dichte Netze vereinfacht. Die Größe passt das Spiel zur Laufzeit an das bisherige Fahrzeug an (js/autos.js).
// Herkunft und Lizenzen: bunte-insel/models/autos/LIZENZ.md – bei neuen Modellen dort eintragen.
//
// Aufruf (nur nach Änderung der Auswahl, Ergebnis wird eingecheckt):
//   cd bunte-insel-src && npm i --no-save @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 sharp meshoptimizer
//   SKETCHFAB_TOKEN=<eigener API-Schlüssel> node build-autos.mjs
// Der Schlüssel (sketchfab.com → Einstellungen → Passwort & API) wird nur zum Herunterladen gebraucht und nie gespeichert.
// Heruntergeladene Quellen liegen in .sf-cache/ (nicht eingecheckt).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, weld, simplify, textureCompress, quantize, metalRough } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const root = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(root, '..', 'bunte-insel', 'models', 'autos');
const CACHE = path.join(root, '.sf-cache');

/* id = Fahrzeugtyp im Spiel (BI.VEH); uid = Sketchfab-Modell; keep = Knoten bei Paketen; yaw = Drehung (Grad), damit vorne +Z ist
   (bei Paketen mit Rädern „…_FL/_FR/_BL/_BR“ wird die Richtung aus den Rädern bestimmt); tris = höchstens so viele Dreiecke */
export const AUTOS = [
  { id: 'car', uid: 'cdce7c9c2a17473cadd03ce4746b4f13', keep: 'SHTV_Prefab_Car_Sedan' },
  { id: 'taxi', uid: 'cdce7c9c2a17473cadd03ce4746b4f13', keep: 'SHTV_Prefab_Car_Hatchback' },
  { id: 'police', uid: 'cdce7c9c2a17473cadd03ce4746b4f13', keep: 'SHTV_Prefab_Car_Police' },
  { id: 'ambulance', uid: 'cdce7c9c2a17473cadd03ce4746b4f13', keep: 'SHTV_Prefab_Car_Ambilance' },
  { id: 'bus', uid: '207af6ea41b8421da589b9dafa8e760e' },
  { id: 'ice', uid: 'b8b1294228044e64af8bfbae82c80ac0', tris: 6000 },
  { id: 'fire', uid: '48557913856d48bab083a0fa05019f69' },
  { id: 'tractor', uid: 'eae78b5906ec445aacac098206662ff6', tris: 5000, err: .08, drop: /default-grey/ },
  { id: 'bike', uid: 'e08da745599f48bcbced66faf6c7faa6', tris: 5000 },
  { id: 'heli', uid: '5bbed2de9baa4a13a7faa72653b78b64', yaw: 90 },
  { id: 'limo', uid: '77ea8ca2306d4bacaffe885c95c59b96' },
  { id: 'mower', uid: '97ec916314324ed8a828176f3d310f82' },
  { id: 'scooter', uid: 'bd1bbc60b01a4fbd9b5277264f34e1e8' },
  { id: 'boat', uid: '767f97af37244eed8b777b866f4e2651', yaw: 90, tris: 4000 },
];

async function source(uid) {
  const f = path.join(CACHE, uid + '.glb');
  if (fs.existsSync(f)) return f;
  const T = process.env.SKETCHFAB_TOKEN; if (!T) throw new Error('SKETCHFAB_TOKEN fehlt (nur zum ersten Herunterladen nötig)');
  const d = await (await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, { headers: { Authorization: 'Token ' + T } })).json();
  if (!d.glb) throw new Error(uid + ': kein GLB zum Herunterladen');
  fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f, Buffer.from(await (await fetch(d.glb.url)).arrayBuffer()));
  return f;
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
for (const A of AUTOS) {
  if (only.length && !only.includes(A.id)) continue;
  const doc = await io.read(await source(A.uid)), R = doc.getRoot(), scene = R.getDefaultScene() || R.listScenes()[0];
  for (const a of R.listAnimations()) a.dispose();
  /* nur das gewünschte Modell behalten */
  if (A.keep) { const keepN = R.listNodes().find((n) => n.getName() === A.keep); if (!keepN) throw new Error(A.id + ': ' + A.keep + ' fehlt');
    const inKeep = new Set(); keepN.traverse((n) => inKeep.add(n));
    for (const n of R.listNodes()) if (n.getMesh() && !inKeep.has(n)) n.setMesh(null); }
  if (A.drop) for (const n of R.listNodes()) if (n.getMesh() && A.drop.test(n.getName())) n.setMesh(null);
  /* Richtung: aus den Rädern (Paket) oder fest */
  let yaw = (A.yaw || 0) * Math.PI / 180;
  const wheel = (s) => R.listNodes().find((n) => n.getMesh() && new RegExp('_' + s + '_').test(n.getName()));
  if (wheel('FL') && wheel('BL')) { const c = (n) => { const b = getBounds(n); return [(b.min[0] + b.max[0]) / 2, (b.min[2] + b.max[2]) / 2]; };
    const f = [c(wheel('FL')), c(wheel('FR'))], bk = [c(wheel('BL')), c(wheel('BR'))], dx = (f[0][0] + f[1][0] - bk[0][0] - bk[1][0]) / 2, dz = (f[0][1] + f[1][1] - bk[0][1] - bk[1][1]) / 2;
    yaw = Math.atan2(-dx, dz) ; }
  /* alles unter einen neuen Knoten „auto“ hängen: drehen, dann Boden auf 0 und mittig */
  const top = doc.createNode('auto'); for (const n of scene.listChildren()) { scene.removeChild(n); top.addChild(n); } scene.addChild(top);
  top.setRotation([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]);
  let b = getBounds(scene); const s = 1 / (b.max[2] - b.min[2]); /* Länge 1 m – das Spiel skaliert auf die bisherige Fahrzeuglänge */
  top.setScale([s, s, s]); b = getBounds(scene);
  top.setTranslation([-(b.min[0] + b.max[0]) / 2, -b.min[1], -(b.min[2] + b.max[2]) / 2]);
  await doc.transform(metalRough());
  /* nur Position, Normale, UV behalten (Tangenten, zweite UV, Vertex-Farben braucht das Spiel nicht) */
  for (const m of R.listMeshes()) for (const p of m.listPrimitives()) for (const s of p.listSemantics()) if (!/^(POSITION|NORMAL|TEXCOORD_0)$/.test(s)) p.setAttribute(s, null);
  await doc.transform(dedup(), weld(), ...(A.tris ? [simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, A.tris / R.listMeshes().reduce((t, m) => t + m.listPrimitives().reduce((u, p) => u + (p.getIndices()?.getCount() ?? 0) / 3, 0), 0)), error: A.err ?? 0.01 })] : []),
    prune(), textureCompress({ encoder: sharp, resize: [512, 512] }));
  /* PNG ohne Transparenz → JPEG (kleiner); Materialien ohne Glanz (passt zum hellen Comic-Stil der Insel) */
  for (const t of R.listTextures()) { const img = sharp(Buffer.from(t.getImage())), st = await img.stats();
    if (t.getMimeType() === 'image/png' && st.isOpaque) { t.setImage(new Uint8Array(await img.jpeg({ quality: 82 }).toBuffer())).setMimeType('image/jpeg'); } }
  for (const m of R.listMaterials()) { m.setMetallicFactor(0).setRoughnessFactor(.85).setMetallicRoughnessTexture(null).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]).setOcclusionTexture(null); }
  await doc.transform(prune(), quantize());
  const file = path.join(OUT, A.id + '.glb'); await io.write(file, doc);
  b = getBounds(scene);
  const tris = R.listMeshes().reduce((t, m) => t + m.listPrimitives().reduce((u, p) => u + (p.getIndices()?.getCount() ?? 0) / 3, 0), 0);
  console.log(`${A.id}: ${(fs.statSync(file).size / 1024).toFixed(0)} KB, ${tris} Dreiecke, Maße ${b.max.map((v, i) => (v - b.min[i]).toFixed(2)).join(' × ')}`);
}
