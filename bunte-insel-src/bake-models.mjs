// Backt die freien 3D-Modelle (CC0) aus models-src/ in EINE kleine Binärdatei bunte-insel/models/deko.bin.
// Kenney Nature Kit (Bäume, Büsche, Blumen, Felsen, Stumpf, Stamm – *.glb) und KayKit Dungeon Pack (Säulen, Fackel, Truhe, Banner, Fass … – *.gltf + Textur).
// Im Spiel braucht es dadurch keinen GLTFLoader und keine Textur: je Vertex Position (16 Bit), Normale (8 Bit) und Farbe (sRGB, 8 Bit).
// Aufruf (einmal nach Änderung der Modelle, Ergebnis wird eingecheckt): cd bunte-insel-src && npm install && node bake-models.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { MeshoptDecoder } from 'meshoptimizer';
const require = createRequire(import.meta.url);
const THREE = require('../vendor/three-r128.min.js');
const root = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(root, 'models-src');
const OUT = path.join(root, '..', 'bunte-insel', 'models', 'deko.bin');

// ---------- PNG (8 Bit, RGB/RGBA/Palette, ohne Interlace) ----------
function decodePng(buf) {
  let o = 8, w = 0, h = 0, ct = 0, bd = 0, pal = null, trns = null;
  const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; if (d[12]) throw new Error('PNG interlace'); }
    else if (type === 'PLTE') pal = d;
    else if (type === 'tRNS') trns = d;
    else if (type === 'IDAT') idat.push(d);
    o += 12 + len;
  }
  if (bd !== 8) throw new Error(`PNG Bittiefe ${bd}`);
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : ct === 3 ? 1 : ct === 4 ? 2 : 1;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch, px = new Uint8Array(w * h * ch);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? px[y * stride + x - ch] : 0, b = y ? px[(y - 1) * stride + x] : 0, c = x >= ch && y ? px[(y - 1) * stride + x - ch] : 0;
      let v = src[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[y * stride + x] = v & 255;
    }
  }
  const rgb = (x, y) => {
    const i = (y * w + x) * ch;
    if (ct === 3) { const k = px[i] * 3; return [pal[k], pal[k + 1], pal[k + 2]]; }
    if (ct === 0 || ct === 4) return [px[i], px[i], px[i]];
    return [px[i], px[i + 1], px[i + 2]];
  };
  void trns;
  return { w, h, rgb };
}

const linToSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

// ---------- GLB ----------
async function readGlb(file, pick, joint) {
  let json = null, bin = null;
  if (file.endsWith('.gltf')) { json = JSON.parse(fs.readFileSync(file, 'utf8')); bin = fs.readFileSync(path.join(path.dirname(file), json.buffers[0].uri)); }
  else {
    const b = fs.readFileSync(file);
    if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('kein GLB');
    let o = 12;
    while (o < b.length) {
      const len = b.readUInt32LE(o), type = b.readUInt32LE(o + 4);
      if (type === 0x4e4f534a) json = JSON.parse(b.subarray(o + 8, o + 8 + len).toString());
      else if (type === 0x004e4942) bin = b.subarray(o + 8, o + 8 + len);
      o += 8 + len;
    }
  }
  const views = [];
  for (const bv of json.bufferViews) {
    const ext = bv.extensions?.EXT_meshopt_compression;
    if (ext) {
      const src = new Uint8Array(bin.buffer, bin.byteOffset + (ext.byteOffset ?? 0), ext.byteLength);
      const dst = new Uint8Array(ext.count * ext.byteStride);
      MeshoptDecoder.decodeGltfBuffer(dst, ext.count, ext.byteStride, src, ext.mode, ext.filter ?? 'NONE');
      views.push({ data: dst, stride: ext.byteStride });
    } else views.push({ data: new Uint8Array(bin.buffer, bin.byteOffset + (bv.byteOffset ?? 0), bv.byteLength), stride: bv.byteStride });
  }
  const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const accessor = (i) => {
    const a = json.accessors[i], v = views[a.bufferView], n = SIZE[a.type], out = new Float32Array(a.count * n);
    const ct = a.componentType, cs = ct === 5126 || ct === 5125 ? 4 : ct === 5122 || ct === 5123 ? 2 : 1;
    const stride = v.stride || n * cs, dv = new DataView(v.data.buffer, v.data.byteOffset, v.data.byteLength), base = a.byteOffset ?? 0;
    for (let k = 0; k < a.count; k++)
      for (let c = 0; c < n; c++) {
        const p = base + k * stride + c * cs;
        let x;
        switch (ct) {
          case 5126: x = dv.getFloat32(p, true); break;
          case 5125: x = dv.getUint32(p, true); break;
          case 5123: x = dv.getUint16(p, true); if (a.normalized) x /= 65535; break;
          case 5122: x = dv.getInt16(p, true); if (a.normalized) x = Math.max(x / 32767, -1); break;
          case 5121: x = dv.getUint8(p); if (a.normalized) x /= 255; break;
          default: x = dv.getInt8(p); if (a.normalized) x = Math.max(x / 127, -1);
        }
        out[k * n + c] = x;
      }
    return out;
  };
  const imgs = (json.images ?? []).map((im) => decodePng(im.uri ? fs.readFileSync(path.join(path.dirname(file), im.uri)) : Buffer.from(views[im.bufferView].data)));
  const texOf = (ti) => (ti === undefined ? null : imgs[json.textures?.[ti]?.source ?? ti] ?? null);
  // Knoten-Hierarchie
  const prims = [];
  const visit = (ni, parent) => {
    const nd = json.nodes[ni], m = new THREE.Matrix4();
    if (nd.matrix) m.fromArray(nd.matrix);
    else m.compose(new THREE.Vector3(...(nd.translation ?? [0, 0, 0])), new THREE.Quaternion(...(nd.rotation ?? [0, 0, 0, 1])), new THREE.Vector3(...(nd.scale ?? [1, 1, 1])));
    const wm = parent.clone().multiply(m);
    if (nd.mesh !== undefined) for (const p of json.meshes[nd.mesh].primitives) prims.push({ p, m: wm });
    for (const c of nd.children ?? []) visit(c, wm);
  };
  // Gelenk-Auswahl (Kenney Mini Characters: ein gehäutetes Mesh je Figur): nur die Dreiecke, deren Ecken am Gelenk `joint` hängen, in Ruhehaltung (Gelenk-Welt × inverse Bindematrix)
  let skinM = null;
  if (joint) {
    const nd = json.nodes.find((n) => n.name === pick), sk = json.skins[nd.skin], ibm = accessor(sk.inverseBindMatrices), world = new Map();
    const walk = (ni, parent) => { const n = json.nodes[ni], m = new THREE.Matrix4().compose(new THREE.Vector3(...(n.translation ?? [0, 0, 0])), new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new THREE.Vector3(...(n.scale ?? [1, 1, 1]))), w = parent.clone().multiply(m); world.set(ni, w); for (const c of n.children ?? []) walk(c, w); };
    for (const n of json.scenes[json.scene ?? 0].nodes) walk(n, new THREE.Matrix4());
    skinM = { want: sk.joints.findIndex((ji) => json.nodes[ji].name === joint), mats: sk.joints.map((ji, k) => world.get(ji).clone().multiply(new THREE.Matrix4().fromArray(ibm.slice(k * 16, k * 16 + 16)))) };
    if (skinM.want < 0) throw new Error(`${file}: Gelenk ${joint} fehlt`);
  }
  if (pick) { const ni = json.nodes.findIndex((n) => n.name === pick); if (ni < 0) throw new Error(`${file}: Knoten ${pick} fehlt`); const nd = json.nodes[ni]; for (const c of nd.children ?? []) visit(c, new THREE.Matrix4()); if (nd.mesh !== undefined) for (const p of json.meshes[nd.mesh].primitives) prims.push({ p, m: new THREE.Matrix4() }); }
  else for (const n of json.scenes[json.scene ?? 0].nodes) visit(n, new THREE.Matrix4());

  const P = [], N = [], C = [], T = [], I = [];
  for (const { p, m } of prims) {
    if ((p.mode ?? 4) !== 4) continue;
    const pos = accessor(p.attributes.POSITION), nor = p.attributes.NORMAL !== undefined ? accessor(p.attributes.NORMAL) : null;
    const uv = p.attributes.TEXCOORD_0 !== undefined ? accessor(p.attributes.TEXCOORD_0) : null;
    const mat = json.materials?.[p.material] ?? { name: '' };
    const pbr = mat.pbrMetallicRoughness ?? {};
    const tt = pbr.baseColorTexture?.extensions?.KHR_texture_transform ?? {};
    const fc = pbr.baseColorFactor ?? [1, 1, 1, 1];
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const base = P.length / 3, v = new THREE.Vector3();
    let jt = null;
    if (skinM) { const J = accessor(p.attributes.JOINTS_0), Wt = accessor(p.attributes.WEIGHTS_0); jt = new Int16Array(pos.length / 3); for (let k = 0; k < jt.length; k++) { let b = 0; for (let c = 1; c < 4; c++) if (Wt[k * 4 + c] > Wt[k * 4 + b]) b = c; jt[k] = J[k * 4 + b]; } }
    for (let k = 0; k < pos.length / 3; k++) {
      const mk = jt ? skinM.mats[jt[k]] : m, nmk = jt ? new THREE.Matrix3().getNormalMatrix(mk) : nm;
      v.set(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]).applyMatrix4(mk);
      P.push(v.x, v.y, v.z);
      if (nor) v.set(nor[k * 3], nor[k * 3 + 1], nor[k * 3 + 2]).applyMatrix3(nmk).normalize();
      else v.set(0, 1, 0);
      N.push(v.x, v.y, v.z);
      let col = [linToSrgb(fc[0]), linToSrgb(fc[1]), linToSrgb(fc[2])];
      const tex = texOf(pbr.baseColorTexture?.index);
      if (tex && uv) {
        const off = tt.offset ?? [0, 0], sc = tt.scale ?? [1, 1];
        let u = uv[k * 2] * sc[0] + off[0], w = uv[k * 2 + 1] * sc[1] + off[1];
        u -= Math.floor(u); w -= Math.floor(w);
        const [r, g, b] = tex.rgb(Math.min(tex.w - 1, Math.floor(u * tex.w)), Math.min(tex.h - 1, Math.floor(w * tex.h)));
        col = [r / 255 * linToSrgb(fc[0]), g / 255 * linToSrgb(fc[1]), b / 255 * linToSrgb(fc[2])];
      }
      C.push(...col);
    }
    const idx = p.indices !== undefined ? accessor(p.indices) : Float32Array.from({ length: pos.length / 3 }, (_, i) => i);
    const flip = m.determinant() < 0;
    for (let k = 0; k < idx.length; k += 3) {
      if (jt && (jt[idx[k]] !== skinM.want || jt[idx[k + 1]] !== skinM.want || jt[idx[k + 2]] !== skinM.want)) continue;
      if (flip) I.push(base + idx[k], base + idx[k + 2], base + idx[k + 1]);
      else I.push(base + idx[k], base + idx[k + 1], base + idx[k + 2]);
    }
  }
  return { P, N, C, T, I };
}

await MeshoptDecoder.ready;
const files = fs.readdirSync(SRC).filter((f) => /\.(glb|gltf)$/.test(f)).sort();
// Auswahl einzelner Modelle aus Sammel-Dateien (z. B. dieselben CC0-Pakete wie im Zotik-Spiel): models-src/picks.json = { "name": ["pfad/zur.glb", "Knotenname"] }
const PICKS = fs.existsSync(path.join(SRC, 'picks.json')) ? JSON.parse(fs.readFileSync(path.join(SRC, 'picks.json'), 'utf8')) : {};
// deko.bin = Einzeldateien (überall gebraucht, früh geladen); welt.bin = Auswahl aus picks.json (erst in der Nähe der Welt geladen)
const SETS = [[OUT, files.map((f) => [f.replace(/\.(glb|gltf)$/, ''), path.join(SRC, f), null])], [path.join(path.dirname(OUT), 'welt.bin'), Object.entries(PICKS).map(([k, [f, n]]) => [k, path.join(SRC, f), n])],
  ...['taschis', 'figuren'].map((k) => [path.join(path.dirname(OUT), k + '.bin'), Object.entries(JSON.parse(fs.readFileSync(path.join(SRC, k + '.json'), 'utf8'))).map(([n, [f, nd, jn]]) => [n, path.join(SRC, f), nd, jn])])];
// taschis.bin = echte Taschis aus dem Taschi-Spiel (Quaternius Ultimate Monsters, CC0); figuren.bin = KayKit-Adventurers-Teile (CC0) für BI.makeChar (js/figuren.js)
for (const [OUTF, jobs] of SETS) {
const meta = { v: 1, models: {} };
const chunks = [];
let off = 0;
const add = (u8) => { const pad = (4 - (off % 4)) % 4; if (pad) { chunks.push(new Uint8Array(pad)); off += pad; } const at = off; chunks.push(u8); off += u8.byteLength; return at; };
let totalV = 0;
for (const [name, file, pick, joint] of jobs) {
  const f = name;
  let { P, N, C, I } = await readGlb(file, pick, joint);
  if (joint) { const re = new Map(), P2 = [], N2 = [], C2 = []; I = I.map((k) => { if (!re.has(k)) { re.set(k, re.size); P2.push(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); N2.push(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]); C2.push(C[k * 3], C[k * 3 + 1], C[k * 3 + 2]); } return re.get(k); }); P = P2; N = N2; C = C2; } // nur benutzte Ecken
  const vc = P.length / 3;
  if (vc > 65535) throw new Error(`${f}: zu viele Vertices`);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < vc; k++) for (let c = 0; c < 3; c++) { min[c] = Math.min(min[c], P[k * 3 + c]); max[c] = Math.max(max[c], P[k * 3 + c]); }
  let qp = new Int16Array(vc * 3), qn = new Int8Array(vc * 3), qc = new Uint8Array(vc * 3);
  for (let k = 0; k < vc; k++) for (let c = 0; c < 3; c++) {
    const span = max[c] - min[c] || 1;
    qp[k * 3 + c] = Math.round(((P[k * 3 + c] - min[c]) / span) * 65535 - 32768);
    qn[k * 3 + c] = Math.round(Math.max(-1, Math.min(1, N[k * 3 + c])) * 127);
    qc[k * 3 + c] = Math.round(Math.max(0, Math.min(1, C[k * 3 + c])) * 255);
  }
  // gleiche Vertices (nach dem Quantisieren) zusammenlegen – spart bei Sammel-Paketen viel Platz
  { const map = new Map(), remap = new Uint32Array(vc), np = [], nn = [], nc = []; let u = 0;
    for (let k = 0; k < vc; k++) { const key = qp[k * 3] + ',' + qp[k * 3 + 1] + ',' + qp[k * 3 + 2] + ',' + qn[k * 3] + ',' + qn[k * 3 + 1] + ',' + qn[k * 3 + 2] + ',' + qc[k * 3] + ',' + qc[k * 3 + 1] + ',' + qc[k * 3 + 2]; let j = map.get(key); if (j === undefined) { j = u++; map.set(key, j); for (let c = 0; c < 3; c++) { np.push(qp[k * 3 + c]); nn.push(qn[k * 3 + c]); nc.push(qc[k * 3 + c]); } } remap[k] = j; }
    const I2 = []; for (let k = 0; k < I.length; k += 3) { const a = remap[I[k]], b = remap[I[k + 1]], c = remap[I[k + 2]]; if (a !== b && b !== c && a !== c) I2.push(a, b, c); }
    I.length = 0; I.push(...I2); qp = Int16Array.from(np); qn = Int8Array.from(nn); qc = Uint8Array.from(nc); }
  const vcq = qp.length / 3;
  meta.models[name] = { vc: vcq, ic: I.length, min: min.map((x) => +x.toFixed(4)), max: max.map((x) => +x.toFixed(4)), p: add(new Uint8Array(qp.buffer)), n: add(new Uint8Array(qn.buffer)), c: add(qc), i: add(new Uint8Array(Uint16Array.from(I).buffer)) };
  totalV += vcq;
}
const js = Buffer.from(JSON.stringify(meta));
const head = Buffer.alloc(8); head.write('BIM1', 0, 'ascii'); head.writeUInt32LE(js.length, 4);
const jpad = Buffer.alloc((4 - ((8 + js.length) % 4)) % 4, 0x20);
fs.mkdirSync(path.dirname(OUTF), { recursive: true });
fs.writeFileSync(OUTF, Buffer.concat([head, js, jpad, ...chunks.map((c) => Buffer.from(c.buffer, c.byteOffset, c.byteLength))]));
console.log(`${jobs.length} Modelle, ${totalV} Vertices → ${path.relative(root, OUTF)} (${(fs.statSync(OUTF).size / 1024).toFixed(1)} KB)`);
for (const [k, m] of Object.entries(meta.models)) console.log(`  ${k}: ${m.vc} V, ${m.ic / 3} T, Größe ${m.max.map((x, i) => (x - m.min[i]).toFixed(2)).join(' × ')}`);
}
