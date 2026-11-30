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
const { prune, dedup, weld, simplify, quantize } = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer');
const sharp = req('sharp');
const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../zotik-src/public/models/vf');
fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
/* Regeln: [Material-Muster, Farbe, Auswahl] – Auswahl: all (ganze Textur), dark (dunkle Stoffe), light (helle Stoffe), sat (kräftige Farben) */
const CAST = {
  mira: { uid: '284317925844496994d76ef4ea6024b6', rules: [[/Hair/, 0x3f7ee8, 'all', 1.5], [/Tops/, 0x2c58b8, 'dark'], [/Tops/, 0x5a8ae8, 'sat'], [/Bottoms/, 0x22336e, 'all'], [/Shoes/, 0x6a4428, 'all'], [/EyeIris/, 0x4a8af0, 'sat']] },
  lyra: { uid: '284317925844496994d76ef4ea6024b6', rules: [[/Hair/, 0xff9ad0, 'all', 1.25], [/Tops/, 0x5a2a98, 'dark'], [/Tops/, 0xb070e0, 'sat'], [/Bottoms/, 0x3a2a5a, 'all'], [/Shoes/, 0x5a3a28, 'all'], [/EyeIris/, 0x9a5ad8, 'sat']] },   // gleiche Grundfigur wie Mira, im Spiel mit weißem Mantel
  nia: { uid: 'bc240153cdfb40858317a4ec613cd804', rules: [[/Hair/, 0x6ac05a, 'all'], [/Bottoms/, 0x4a6a2a, 'all'], [/Tops/, 0x3a7a3a, 'sat'], [/Shoes/, 0x6a4428, 'all'], [/EyeIris/, 0x3a9a4a, 'sat']] },
  rovan: { uid: 'fa79710a9b7b4bf79fe4bf63edd8cfd8', rules: [[/Hair/, 0x7a4a2a, 'all'], [/Tops/, 0x2a4a80, 'dark'], [/Bottoms/, 0x4a3424, 'all'], [/Shoes/, 0x3a2818, 'all'], [/EyeIris/, 0x7a5030, 'sat']] },
  prof: { uid: '4aaa6283e29641b2b680b9bd61c8d711', rules: [[/Hair/, 0xf2f2f2, 'all', .9], [/Tops/, 0xefe4c8, 'light'], [/Bottoms/, 0x5a4030, 'all'], [/Shoes/, 0x4a3020, 'all'], [/EyeIris/, 0x5a8ab0, 'sat']] }
};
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
  await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: .7, error: .001 }), dedup(), prune(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  const f = path.join(OUT, name + '.glb'); await io.write(f, d);
  console.log(name, (fs.statSync(f).size / 1024).toFixed(0) + ' KB', root.listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, p) => a + p.getIndices().getCount() / 3, 0), 0) + ' Dreiecke');
}
