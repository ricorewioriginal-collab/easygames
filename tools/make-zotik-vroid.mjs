/* Gefährten als Anime-Modelle (Sketchfab, alex94i60, CC BY 4.0, VRoid-Aufbau) nach dem Zotik-Master-Sheet umgefärbt
   → zotik-src/public/models/vf/<name>.glb (Spiel: zotik-src/src/vfig.js überträgt die Bewegungen des bisherigen Quaternius-Gerüsts)
   Umfärben je Material (Haar, Oberteil, Unterteil, Schuhe, Iris): Helligkeitsverlauf bleibt, Farbton kommt aus dem Steckbrief.
   Aufruf: GT=/pfad/node_modules SRC=/pfad/mit/sketchfab-downloads (je Modell <uid>/scene.gltf) node tools/make-zotik-vroid.mjs [name …] */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const req = createRequire(path.join(process.env.GT || './node_modules', 'x.js'));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const { prune, dedup, weld, simplify, quantize, mergeDocuments, unpartition } = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer');
const sharp = req('sharp');
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../zotik-src/public/models/vf');
fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
/* Regeln: [Material-Muster, Farbe, Auswahl] – Auswahl: all (ganze Textur), dark (dunkle Stoffe), light (helle Stoffe), sat (kräftige Farben) */
const CAST = {
  mira: { uid: '284317925844496994d76ef4ea6024b6', rules: [[/Hair/, 0x3f7ee8, 'all', 1.5], [/Tops/, 0x2c58b8, 'dark'], [/Tops/, 0x5a8ae8, 'sat'], [/Bottoms/, 0x22336e, 'all'], [/Shoes/, 0x6a4428, 'all'], [/EyeIris/, 0x4a8af0, 'sat']] },
  lyra: { uid: '7fd83ee73969460b9c64d6dcedc24f58', hairFrom: '6130164ff23f40a4b6358e11c2c5a3c8', rules: [[/Hair/, 0xff9ad0, 'all', 1.1], [/Tops/, 0xe8e0f4, 'dark', 2.6], [/Tops/, 0x9a5ad8, 'sat'], [/Bottoms/, 0x5a2a98, 'all'], [/Shoes/, 0x5a3a28, 'all'], [/EyeIris/, 0x9a5ad8, 'sat']] },   // Megumi mit den langen Haaren von Latifa, im Spiel mit weißem Mantel
  nia: { uid: 'bc240153cdfb40858317a4ec613cd804', rules: [[/Hair/, 0x6ac05a, 'all'], [/Bottoms/, 0x4a6a2a, 'all'], [/Tops/, 0x3a7a3a, 'sat'], [/Shoes/, 0x6a4428, 'all'], [/EyeIris/, 0x3a9a4a, 'sat']] },
  rovan: { uid: 'fa79710a9b7b4bf79fe4bf63edd8cfd8', rules: [[/Hair/, 0x7a4a2a, 'all'], [/Tops/, 0x2a4a80, 'dark'], [/Bottoms/, 0x4a3424, 'all'], [/Shoes/, 0x3a2818, 'all'], [/EyeIris/, 0x7a5030, 'sat']] },
  prof: { uid: '4aaa6283e29641b2b680b9bd61c8d711', rules: [[/Hair/, 0xf2f2f2, 'all', .9], [/Tops/, 0xefe4c8, 'light'], [/Bottoms/, 0x5a4030, 'all'], [/Shoes/, 0x4a3020, 'all'], [/EyeIris/, 0x5a8ab0, 'sat']] }
};
const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + r] * b[c * 4 + k]; o.push(v); } return o; };
const inv = m => { const [a, b, c, , e, f, g, , i, j, k, , x, y, z] = m, det = a * (f * k - g * j) - e * (b * k - c * j) + i * (b * g - c * f);
  const q = [(f * k - g * j) / det, (c * j - b * k) / det, (b * g - c * f) / det, 0, (g * i - e * k) / det, (a * k - c * i) / det, (c * e - a * g) / det, 0, (e * j - f * i) / det, (b * i - a * j) / det, (a * f - b * e) / det, 0];
  return [...q, -(q[0] * x + q[4] * y + q[8] * z), -(q[1] * x + q[5] * y + q[9] * z), -(q[2] * x + q[6] * y + q[10] * z), 1]; };
const pick = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CAST);
await MeshoptSimplifier.ready;
async function recolor(buf, rules, max) {
  const im = sharp(buf), meta = await im.metadata(), w = Math.min(max, meta.width), h = Math.round(meta.height * w / meta.width);
  const { data, info } = await im.resize(w, h).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const L = i => (data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11) / 255, S = i => (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2])) / 255;
  for (const [, col, sel, gain] of rules) {
    const tr = col >> 16 & 255, tg = col >> 8 & 255, tb = col & 255, test = i => sel === 'all' ? data[i + 3] > 8 : sel === 'dark' ? L(i) < .42 && S(i) < .5 : sel === 'light' ? L(i) > .55 && S(i) < .25 : S(i) > .22;
    let m = 0, n = 0; for (let i = 0; i < data.length; i += 4) if (test(i)) { m += L(i); n++; } if (!n) continue; m /= n;
    for (let i = 0; i < data.length; i += 4) if (test(i)) { const k = Math.pow(L(i) / m, .8) * (gain || 1); data[i] = Math.min(255, tr * k); data[i + 1] = Math.min(255, tg * k); data[i + 2] = Math.min(255, tb * k); }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
}
for (const name of pick) {
  const c = CAST[name], d = await io.read(path.join(process.env.SRC, c.uid, 'scene.gltf')), root = d.getRoot();
  if (c.hairFrom) {   /* Haar einer anderen Figur übernehmen: deren Kopfknochen (mit den Haarknochen) unter den eigenen Kopf hängen */
    for (const n of root.listNodes()) if (n.getMesh() && /Hair/.test(n.getMesh().listPrimitives()[0].getMaterial().getName())) n.dispose();
    const h = await io.read(path.join(process.env.SRC, c.hairFrom, 'scene.gltf')), hr = h.getRoot();
    for (const n of hr.listNodes()) { if (n.getMesh() && !/Hair/.test(n.getMesh().listPrimitives()[0].getMaterial().getName())) n.dispose(); }
    for (const sk of hr.listSkins()) for (const j of sk.listJoints()) j.setName('x_' + j.getName());
    mergeDocuments(d, h);
    const sc = root.listScenes(), s0 = sc[0]; for (const s of sc.slice(1)) { for (const ch of s.listChildren()) { s.removeChild(ch); s0.addChild(ch); } s.dispose(); }
    const head = root.listNodes().find(n => /^Head/.test(n.getName())), xh = root.listNodes().find(n => /^x_Head/.test(n.getName()));
    const wl = xh.getWorldMatrix(), wh = head.getWorldMatrix();
    for (const p of root.listNodes()) if (p.listChildren().includes(xh)) p.removeChild(xh);
    head.addChild(xh); xh.setTranslation([0, 0, 0]).setRotation([0, 0, 0, 1]).setScale([1, 1, 1]);   // beide Köpfe ohne Drehung: Haar sitzt relativ zum Kopf wie vorher
    void wl; void wh;
  }
  for (const a of root.listAnimations()) a.dispose();
  for (const m of root.listMaterials()) {
    m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setMetallicFactor(0).setRoughnessFactor(.8);
    if (m.getAlphaMode() === 'BLEND' && !/Eye|Face/.test(m.getName())) m.setAlphaMode('MASK').setAlphaCutoff(.4);   // Haar/Stoff: Maske statt Mischung (keine Sortierfehler)
  }
  const done = new Map();
  for (const m of root.listMaterials()) {
    const t = m.getBaseColorTexture(); if (!t || done.has(t)) continue;
    const rules = c.rules.filter(r => r[0].test(m.getName())), max = /Body|Tops/.test(m.getName()) ? 1024 : 512;
    const alpha = m.getAlphaMode() !== 'OPAQUE';
    const img = await recolor(Buffer.from(t.getImage()), rules, max);
    t.setImage(new Uint8Array(alpha ? await img.png({ compressionLevel: 9 }).toBuffer() : await img.removeAlpha().jpeg({ quality: 84 }).toBuffer())).setMimeType(alpha ? 'image/png' : 'image/jpeg').setURI('');
    done.set(t, 1);
  }
  for (const e of root.listExtensionsUsed()) if (!/KHR_materials_emissive_strength|KHR_texture_transform/.test(e.extensionName)) e.dispose();
  await d.transform(unpartition(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .7, error: .001 }), dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  const f = path.join(OUT, name + '.glb'); await io.write(f, d);
  console.log(name, (fs.statSync(f).size / 1024).toFixed(0) + ' KB', root.listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, p) => a + p.getIndices().getCount() / 3, 0), 0) + ' Dreiecke');
}
