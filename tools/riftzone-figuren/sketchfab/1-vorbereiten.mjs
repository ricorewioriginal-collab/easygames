// Schritt 1 (Sketchfab): GLB laden, Knochen auf Quaternius-Namen umbenennen (Präfix QQ_), Requisiten entfernen → ../tmp/sf/<id>.glb
//   SKETCHFAB_TOKEN=… GT=<node_modules mit @gltf-transform/*> node 1-vorbereiten.mjs   (Token nie einchecken)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire(process.env.GT + '/x.js');
const { NodeIO } = req('@gltf-transform/core'); const { ALL_EXTENSIONS } = req('@gltf-transform/extensions'); const { prune, metalRough } = req('@gltf-transform/functions');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const here = path.dirname(new URL(import.meta.url).pathname);
const LIST = JSON.parse(fs.readFileSync(path.join(here, 'liste.json'), 'utf8')).filter((e) => !process.argv[2] || process.argv.slice(2).includes(e.id));
const rawDir = path.join(here, '../tmp/sf-raw'), outDir = path.join(here, '../tmp/sf'); fs.mkdirSync(rawDir, { recursive: true }); fs.mkdirSync(outDir, { recursive: true });

async function download(uid, file) {
  if (fs.existsSync(file)) return;
  const tok = process.env.SKETCHFAB_TOKEN; if (!tok) throw new Error('SKETCHFAB_TOKEN fehlt');
  for (let t = 0; t < 5; t++) {
    const r = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, { headers: { Authorization: 'Token ' + tok } });
    const j = await r.json(); if (j.glb?.url) { fs.writeFileSync(file, Buffer.from(await (await fetch(j.glb.url)).arrayBuffer())); return; }
    await new Promise((s) => setTimeout(s, 20000));
  }
  throw new Error('Download fehlgeschlagen: ' + uid);
}

// Name → { side: 'l'|'r'|'', base }
function norm(raw) {
  let s = raw.replace(/_\d+$/, '').replace(/^(GLTF_created_0_)?/, '');
  if (/_end$/i.test(s) || /end$/i.test(s.replace(/[_ ]/g, ''))) return null;
  s = s.replace(/^.*:/, '').replace(/^(mixamorig[:_]?|CC_Base_|Bip01)/i, '').trim();
  let side = '';
  const m1 = s.match(/^(left|right)[ _]?(.*)$/i), m2 = s.match(/^([lr])[ _](.*)$/i), m3 = s.match(/^(.*)[._ ]([lr])$/i);
  if (m1) { side = m1[1][0].toLowerCase(); s = m1[2]; } else if (m2) { side = m2[1].toLowerCase(); s = m2[2]; } else if (m3) { side = m3[2].toLowerCase(); s = m3[1]; }
  s = s.toLowerCase().replace(/[ ._:-]/g, '');
  return { side, base: s };
}
const FING = { thumb: 'thumb', index: 'index', indexfinger: 'index', middle: 'middle', mid: 'middle', middlefinger: 'middle', ring: 'ring', subpinky: 'ring', pinky: 'pinky' };
const SIDE = { clavicle: ['shoulder', 'clavicle'], upperarm: ['arm', 'upperarm'], lowerarm: ['forearm', 'lowerarm', 'elbow'], hand: ['hand', 'wrist'], thigh: ['upleg', 'thigh', 'femur', 'leg'], calf: ['calf', 'lowerleg', 'shin', 'knee', 'leg'], foot: ['foot', 'feet', 'ankle'], ball: ['toebase', 'toe0', 'toes', 'toe'] };

function mapJoints(joints) {
  const info = joints.map((j) => ({ j, n: norm(j.getName()) })).filter((x) => x.n);
  const out = new Map(); const used = new Set();
  const take = (q, x) => { if (!x || used.has(x.j) || [...out.values()].includes(q)) return; out.set(x.j, q); used.add(x.j); };
  const find = (pred) => info.find((x) => !used.has(x.j) && pred(x));
  take('pelvis', find((x) => !x.n.side && ['hips', 'hip', 'pelvis', 'base'].includes(x.n.base)));
  take('Head', find((x) => !x.n.side && x.n.base === 'head'));
  take('neck_01', find((x) => !x.n.side && /^neck(twist)?0?1?$/.test(x.n.base)));
  for (const s of ['l', 'r']) {
    for (const [q, pats] of Object.entries(SIDE)) for (const p of pats) { const x = find((x) => x.n.side === s && x.n.base === p); if (x) { take(`${q}_${s}`, x); break; } }
    for (const x of info) {
      if (x.n.side !== s || used.has(x.j)) continue;
      const m = x.n.base.replace(/^hand/, '').match(/^([a-z]+?)(?:finger)?([0-9])$/); if (!m) continue;
      const f = FING[m[1]]; const k = +m[2]; if (!f || k < 1 || k > 3) continue;
      take(`${f}_0${k}_${s}`, x);
    }
  }
  // Wirbelsäule: Kette zwischen Becken und Hals
  const pel = [...out].find(([, q]) => q === 'pelvis')?.[0], neck = [...out].find(([, q]) => q === 'neck_01')?.[0];
  if (pel && neck) {
    const parentOf = new Map(); for (const j of joints) for (const c of j.listChildren()) parentOf.set(c, j);
    const chain = []; let p = parentOf.get(neck);
    while (p && p !== pel) { chain.unshift(p); p = parentOf.get(p); }
    const pick = chain.length >= 3 ? [chain[0], chain[Math.floor((chain.length - 1) / 2)], chain[chain.length - 1]] : chain.length === 2 ? [chain[0], null, chain[1]] : [chain[0], null, null];
    pick.forEach((b, i) => { if (b && !used.has(b)) take(`spine_0${i + 1}`, { j: b }); });
  }
  return out;
}

for (const e of LIST) {
  const raw = path.join(rawDir, e.uid + '.glb'); await download(e.uid, raw);
  const doc = await io.read(raw); const root = doc.getRoot();
  for (const a of root.listAnimations()) a.dispose();
  const skin = root.listSkins()[0]; const joints = skin.listJoints();
  // Eigene Skelette: feste Zuordnung aus liste.json ("map": { Quaternius-Name: Knochenname ohne _NN }) ergänzt/ersetzt die automatische
  const map = mapJoints(joints);
  for (const [q, n] of Object.entries(e.map ?? {})) {
    const j = joints.find((j) => j.getName().replace(/_\d+$/, '') === n); if (!j) continue;
    for (const [k, v] of map) if (v === q || k === j) map.delete(k);
    map.set(j, q);
  }
  for (const [j, q] of map) j.setName('QQ_' + q);
  if (e.ohne) { const re = new RegExp(e.ohne, 'i'); for (const n of root.listNodes()) { const m = n.getMesh(); if (m && (re.test(n.getName()) || m.listPrimitives().some((p) => re.test(p.getMaterial()?.getName() ?? '')))) { n.setMesh(null); } } }
  // Spec/Gloss-Materialien (z. B. Fuse-Modelle) auf Metal/Rough umstellen, sonst bleiben sie weiß
  await doc.transform(metalRough(), prune());
  const miss = ['pelvis', 'spine_01', 'neck_01', 'Head', 'upperarm_l', 'lowerarm_l', 'hand_l', 'thigh_l', 'calf_l', 'foot_l', 'upperarm_r', 'hand_r', 'thigh_r', 'foot_r'].filter((q) => ![...map.values()].includes(q));
  await io.write(path.join(outDir, e.id + '.glb'), doc);
  console.log(e.id, map.size, 'Knochen', miss.length ? 'FEHLT: ' + miss.join(',') : 'ok');
}
