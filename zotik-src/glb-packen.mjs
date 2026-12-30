/* Modelle beim Bauen verlustfrei packen (EXT_meshopt_compression): Geometrie, Knochengewichte und Bewegungen werden rund halb so groß, die Zahlen bleiben Bit für Bit gleich.
   Die Vorlagen in public/models bleiben ungepackt (Werkzeuge in tools/ lesen sie weiter); ausgepackt wird im Spiel mit src/glb.js. */
import { MeshoptEncoder as ENC } from 'meshoptimizer/encoder';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const BYTE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, TEIL = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
export async function glbPacken(datei) {
  await ENC.ready;
  const d = readFileSync(datei), n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), B = d.subarray(28 + n), V = J.bufferViews || [];
  if ((J.extensionsUsed || []).includes('EXT_meshopt_compression') || J.buffers?.length !== 1) return 0;
  const idx = new Set(J.meshes?.flatMap(m => m.primitives.filter(p => (p.mode ?? 4) === 4).map(p => p.indices)) || []), an = V.map(() => []);
  J.accessors.forEach((a, i) => { if (a.bufferView !== undefined) an[a.bufferView].push([a, i]); if (a.sparse) an[a.sparse.indices.bufferView] = an[a.sparse.values.bufferView] = []; });
  const teile = []; let lage = 0, roh = 0, fertig = 0;
  const dazu = u => { const o = lage; teile.push(u); lage += u.length; const p = -lage & 3; if (p) { teile.push(new Uint8Array(p)); lage += p; } return o; };
  V.forEach((v, k) => {
    const o = v.byteOffset || 0, q = new Uint8Array(B.subarray(o, o + v.byteLength)), L = an[k]; let e = null, mode, st, cnt;
    if (L.length && L.every(([a, i]) => idx.has(i) && a.componentType !== 5121 && !(a.count % 3) && a.componentType === L[0][0].componentType)) { mode = 'TRIANGLES'; st = BYTE[L[0][0].componentType]; cnt = q.length / st; }
    else if (L.length && !L.some(([, i]) => idx.has(i))) { mode = 'ATTRIBUTES'; st = v.byteStride || BYTE[L[0][0].componentType] * TEIL[L[0][0].type]; if (!v.byteStride && L.some(([a]) => BYTE[a.componentType] * TEIL[a.type] !== st)) st = 0; cnt = Math.ceil(q.length / st); }
    /* Der letzte Punkt darf in der Vorlage kürzer sein als der Schritt: mit Nullen auffüllen */
    if (mode && st && st <= 256 && (mode === 'TRIANGLES' ? Number.isInteger(cnt) && cnt % 3 === 0 : st % 4 === 0)) { const voll = new Uint8Array(cnt * st); voll.set(q); e = ENC.encodeGltfBuffer(voll, cnt, st, mode, 0); if (e.length > q.length * .92) e = null; }
    v.buffer = 0;
    if (!e) { v.byteOffset = dazu(q); return; }
    v.extensions = { EXT_meshopt_compression: { buffer: 0, byteOffset: dazu(e), byteLength: e.length, byteStride: st, count: cnt, mode } };
    v.buffer = 1; v.byteOffset = roh; v.byteLength = cnt * st; roh += v.byteLength + (-v.byteLength & 3); fertig++;
  });
  if (!fertig) return 0;
  J.buffers = [{ byteLength: lage }, { byteLength: roh, extensions: { EXT_meshopt_compression: { fallback: true } } }];
  for (const s of ['extensionsUsed', 'extensionsRequired']) J[s] = [...new Set([...(J[s] || []), 'EXT_meshopt_compression'])];
  let s = Buffer.from(JSON.stringify(J)); s = Buffer.concat([s, Buffer.alloc(-s.length & 3, 32)]);
  const h = Buffer.alloc(20), b = Buffer.alloc(8); [0x46546C67, 2, 28 + s.length + lage, s.length, 0x4E4F534A].forEach((x, i) => h.writeUInt32LE(x, i * 4)); b.writeUInt32LE(lage, 0); b.writeUInt32LE(0x004E4942, 4);
  const aus = Buffer.concat([h, s, b, ...teile]); if (aus.length >= d.length) return 0; writeFileSync(datei, aus); return d.length - aus.length;
}
export async function ordnerPacken(o) { let g = 0; for (const f of readdirSync(o)) { const p = join(o, f); g += statSync(p).isDirectory() ? await ordnerPacken(p) : p.endsWith('.glb') ? await glbPacken(p) : 0; } return g; }
