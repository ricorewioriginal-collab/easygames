/* Baut die Trupp-Figuren für Kraterkommando → kraterkommando/models/fig/*.glb
   Quelle: die RIFTZONE-Helden (Sketchfab, CC BY 4.0, schon auf das Quaternius-Skelett umgebaut) und deren Bewegungen (CC0).
   Netze ausgedünnt, Positionen als Float (three r128: Hüllbox), Texturen als WebP.
   Aufruf: GT=/pfad/node_modules node tools/make-kraterkommando-figuren.mjs   (gltf-transform 4, meshoptimizer, sharp) */
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
const req = createRequire(path.join(process.env.GT, 'x.js')), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, dedup, weld, simplify, join, textureCompress, dequantize, quantize, resample, unpartition, joinPrimitives } = req('@gltf-transform/functions'), { MeshoptSimplifier } = req('meshoptimizer'), sharp = req('sharp');
const SRC = path.join(ROOT, 'riftzone/client/public/assets/figuren'), OUT = path.join(ROOT, 'kraterkommando/models/fig');
const FIG = ['supersoldier', 'technikerin', 'wukong', 'raumfahrerin', 'robin', 'neonlaeufer', 'artus', 'beowulf', 'zugriff', 'ork', 'minotaurus', 'samurai', 'anubis', 'schattenmagier', 'dracula', 'speerwache'];
const CLIPS = { idle: 'idle', jog: 'walk', jump: 'jump', down: 'death', knock: 'hit', dance: 'dance', punch: 'throw', yes: 'yes' };
const mul = (a, b) => Array.from({ length: 16 }, (_, i) => { const c = i >> 2, r = i & 3; return a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; });
// Ruhematrizen: Drehung · gleichmäßige Skalierung + Verschiebung
const invert = m => { const s2 = m[0] ** 2 + m[1] ** 2 + m[2] ** 2, o = Array(16).fill(0); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[c * 4 + r] = m[r * 4 + c] / s2; o[12 + r] = -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]) / s2; } o[15] = 1; return o; };
fs.mkdirSync(OUT, { recursive: true });
await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const id of FIG) {
  const doc = await io.read(path.join(SRC, 'sf', 'sf_' + id + '.glb')), root = doc.getRoot();
  let tris = 0;
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { tris += (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3; p.setAttribute('TANGENT', null); }
  for (const m of root.listMaterials()) { m.setOcclusionTexture(null); for (const e of m.listExtensions()) if (!/emissive/.test(e.extensionName)) m.setExtension(e.extensionName, null); }
  await doc.transform(dequantize({ pattern: /^(POSITION|TEXCOORD|NORMAL|WEIGHTS)/ }), dedup());
  // Alle Teile hängen am selben Skelett: je Material zu einem Netz vereinen (sonst bis zu 35 Zeichenaufrufe je Figur)
  // Die Quell-Netze sind einzeln quantisiert, das steckt in ihren Ruhematrizen: erst auf die Matrizen des ersten Netzes umrechnen.
  const nodes = root.listNodes().filter(n => n.getSkin() && n.getMesh()), groups = new Map(), skins = new Map(), old = new Set();
  const ibm = (n, i) => n.getSkin().getInverseBindMatrices().getElement(i, []), names = n => n.getSkin().listJoints().map(j => j.getName()).join();
  for (const n of nodes) {
    const j = names(n); if (!skins.has(j)) skins.set(j, n);
    const first = skins.get(j), D = mul(invert(ibm(first, 0)), ibm(n, 0)), last = n.getSkin().listJoints().length - 1, D2 = mul(invert(ibm(first, last)), ibm(n, last));
    const same = D.every((v, i) => Math.abs(v - D2[i]) < 2e-3), owner = same ? first : n; if (!same) console.warn(id, n.getName(), 'eigene Ruhepose bleibt getrennt');
    old.add(n.getMesh());
    for (const q of n.getMesh().listPrimitives()) {
      if (same && first !== n) { const a = q.getAttribute('POSITION').clone(), v = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); a.setElement(i, [0, 1, 2].map(r => D[r] * v[0] + D[4 + r] * v[1] + D[8 + r] * v[2] + D[12 + r])); } q.setAttribute('POSITION', a); }
      for (const k of q.listSemantics()) if (/_[1-9]$|COLOR/.test(k)) q.setAttribute(k, null);
      const k = names(n) + (same ? '' : n.getName()) + '|' + root.listMaterials().indexOf(q.getMaterial()) + '|' + q.listSemantics().sort(); if (!groups.has(k)) groups.set(k, { skin: owner.getSkin(), list: [] }); groups.get(k).list.push(q);
    }
  }
  const made = [];
  for (const { skin, list } of groups.values()) {
    for (const q of list) { if (!q.getIndices()) q.setIndices(doc.createAccessor().setType('SCALAR').setArray(Uint32Array.from({ length: q.getAttribute('POSITION').getCount() }, (_, i) => i)).setBuffer(root.listBuffers()[0])); const a = q.getAttribute('JOINTS_0'); if (!(a.getArray() instanceof Uint16Array)) a.setArray(Uint16Array.from(a.getArray())); }
    made.push(doc.createNode('teil').setMesh(doc.createMesh().addPrimitive(list.length > 1 ? joinPrimitives(list) : list[0].clone())).setSkin(skin));
  }
  for (const n of nodes) { n.setMesh(null); n.setSkin(null); }
  for (const m of old) m.dispose();
  for (const n of made) root.listScenes()[0].addChild(n);
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, 10000 / tris), error: id === 'zugriff' ? .03 : .01 }), join(), prune());
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 80, slots: /baseColor|emissive/ }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [256, 256], quality: 74, slots: /normal|metallic/ }));
  await doc.transform(quantize({ pattern: /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS)/, quantizeNormal: 8 }), unpartition());
  await io.write(path.join(OUT, id + '.glb'), doc);
  let t2 = 0, n = 0; for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { n++; t2 += p.getIndices().getCount() / 3; }
  console.log(id, Math.round(tris), '→', Math.round(t2), 'Dreiecke,', n, 'Teile,', (fs.statSync(path.join(OUT, id + '.glb')).size / 1024).toFixed(0) + ' KB');
}
const anim = await io.read(path.join(SRC, 'anim.glb'));
for (const a of anim.getRoot().listAnimations()) {
  const k = CLIPS[a.getName()]; if (!k) { a.dispose(); continue; }
  a.setName(k);
  for (const c of a.listChannels()) if (c.getTargetPath() !== 'rotation' && c.getTargetNode().getName() !== 'pelvis' || /leaf/.test(c.getTargetNode().getName())) c.dispose();
}
await anim.transform(resample({ tolerance: 1e-3 }), dedup(), prune({ keepLeaves: true }), unpartition());
await io.write(path.join(OUT, 'bewegung.glb'), anim);
console.log('bewegung', (fs.statSync(path.join(OUT, 'bewegung.glb')).size / 1024).toFixed(0) + ' KB');
