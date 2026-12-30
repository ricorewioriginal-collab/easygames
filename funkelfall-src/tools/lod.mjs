// Haengt vereinfachte Fassungen ("name~") an modelle.bin: fuer Streudeko, ferne Figuren und schwache Handys.
import { readFileSync, writeFileSync } from 'fs';
import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready; const dir = new URL('../../funkelfall/assets/', import.meta.url).pathname;
const J = JSON.parse(readFileSync(dir + 'modelle.json')), src = readFileSync(dir + 'modelle.bin'), B = src.buffer.slice(src.byteOffset, src.byteOffset + src.length);
for (const k in J) if (k.endsWith('~')) { console.log('schon vorhanden'); process.exit(); }
const out = [Buffer.from(B)]; let len = B.byteLength; const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), p = len; out.push(b); len += b.length; const r = (4 - len % 4) % 4; if (r) { out.push(Buffer.alloc(r)); len += r; } return p; };
const RIG = .3, PROP = .2; let t0 = 0, t1 = 0;
for (const n of Object.keys(J)) {
  const e = J[n]; if (e.t < 600) continue; const pos = new Uint16Array(B, e.p, e.v * 4), nor = new Int8Array(B, e.n, e.v * 4), col = new Uint8Array(B, e.c, e.v * 4), idx = e.v < 65536 ? Uint32Array.from(new Uint16Array(B, e.i, e.t * 3)) : new Uint32Array(B, e.i, e.t * 3);
  const P = new Float32Array(e.v * 3), A = new Float32Array(e.v * 7); for (let i = 0; i < e.v; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = pos[i * 4 + k] / 65535; A[i * 7 + k] = nor[i * 4 + k] / 127; } for (let k = 0; k < 4; k++) A[i * 7 + 3 + k] = col[i * 4 + k] / 255; }
  const [ix] = S.simplifyWithAttributes(idx, P, 3, A, 7, [.25, .25, .25, 1, 1, 1, .6], null, Math.floor(e.t * (e.b ? RIG : PROP)) * 3, .02, []);
  const map = new Int32Array(e.v).fill(-1), keep = []; const I = new Uint16Array(ix.length); ix.forEach((v, i) => { if (map[v] < 0) { map[v] = keep.length; keep.push(v); } I[i] = map[v]; });
  const pick = (T, off) => { const s = new T(B, off, e.v * 4), r = new T(keep.length * 4); keep.forEach((v, i) => { for (let k = 0; k < 4; k++) r[i * 4 + k] = s[v * 4 + k]; }); return put(r); };
  const o = { v: keep.length, t: ix.length / 3, o: e.o, s: e.s, p: pick(Uint16Array, e.p), n: pick(Int8Array, e.n), c: pick(Uint8Array, e.c) }; if (e.b) { o.j = pick(Uint8Array, e.j); o.w = pick(Uint8Array, e.w); o.b = e.b; } o.i = put(I); J[n + '~'] = o; t0 += e.t; t1 += o.t;
}
writeFileSync(dir + 'modelle.bin', Buffer.concat(out)); writeFileSync(dir + 'modelle.json', JSON.stringify(J)); console.log('Dreiecke', t0, '->', t1, 'Bytes', len);
