// cache/*.raw -> ../sendemast-sumo/assets/modelle.{bin,json}: vereinfachen (hoch / nah / fern), quantisieren, mit meshopt packen
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'fs';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
await S.ready; await E.ready; const here = new URL('.', import.meta.url).pathname, dir = here + 'cache/', out = here + '../../sendemast-sumo/assets/'; mkdirSync(out, { recursive: true });
const J = {}, blobs = []; let len = 0; const put = (u8) => { const o = len; blobs.push(Buffer.from(u8)); len += u8.length; const p = (4 - len % 4) % 4; if (p) { blobs.push(Buffer.alloc(p)); len += p; } return [o, u8.length]; };
const only = process.argv.slice(2);
for (const f of readdirSync(dir).filter(x => x.endsWith('.json')).sort()) {
  const n = f.slice(0, -5); if (only.length && !only.includes(n)) continue; const m = JSON.parse(readFileSync(dir + f)), b = readFileSync(dir + n + '.raw'), v = m.v; let o = 0; const take = (T, k) => { const a = new T(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a; };
  const P = take(Float32Array, v * 3), N = take(Int8Array, v * 4), C = take(Uint8Array, v * 4), Mt = take(Uint8Array, v * 4), Ji = take(Uint8Array, v * 4), W = take(Uint8Array, v * 4), I = take(Uint32Array, m.t * 3);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < v * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); } const s = Math.max(...hi.map((x, i) => x - lo[i]));
  const Q = new Float32Array(v * 3); for (let i = 0; i < v * 3; i++) Q[i] = (P[i] - lo[i % 3]) / s;
  const A = new Float32Array(v * 8); for (let i = 0; i < v; i++) { for (let k = 0; k < 3; k++) A[i * 8 + k] = N[i * 4 + k] / 127; for (let k = 0; k < 3; k++) A[i * 8 + 3 + k] = C[i * 4 + k] / 255; A[i * 8 + 6] = Mt[i * 4 + 2] / 255; A[i * 8 + 7] = Mt[i * 4 + 1] / 255; }
  const rig = !!m.b, L = rig ? [['', 44000], ['~', 11000]] : [['', Math.min(m.t, m.t * .22 | 0, 16000)], ['~', Math.min(m.t * .05 | 0, 2500)]]; J[n] = { o: lo.map(x => +x.toFixed(4)), s: +s.toFixed(4), b: m.b || undefined, l: [] };
  for (const [, tgt] of L) {
    const [ix] = S.simplifyWithAttributes(I, Q, 3, A, 8, [.22, .22, .22, .8, .8, .8, .8, .4], null, Math.min(m.t, tgt) * 3, .03, []);
    const [re, un] = E.reorderMesh(ix, true, true), map = new Int32Array(un); for (let i = 0; i < v; i++) if (re[i] !== 0xffffffff) map[re[i]] = i;
    const pv = new Uint16Array(un * 4), nv = new Int8Array(un * 4), cv = new Uint8Array(un * 4), mv = new Uint8Array(un * 4), jv = new Uint8Array(un * 4), wv = new Uint8Array(un * 4);
    for (let i = 0; i < un; i++) { const q = map[i]; for (let k = 0; k < 3; k++) pv[i * 4 + k] = Math.round(Q[q * 3 + k] * 65535); for (let k = 0; k < 4; k++) { nv[i * 4 + k] = N[q * 4 + k]; cv[i * 4 + k] = C[q * 4 + k]; mv[i * 4 + k] = Mt[q * 4 + k]; jv[i * 4 + k] = Ji[q * 4 + k]; wv[i * 4 + k] = W[q * 4 + k]; } }
    const enc = (a, st) => put(E.encodeVertexBuffer(new Uint8Array(a.buffer), un, st)), e = { v: un, t: ix.length / 3, p: enc(pv, 8), n: enc(nv, 4), c: enc(cv, 4), m: enc(mv, 4) }; if (rig) { e.j = enc(jv, 4); e.w = enc(wv, 4); }
    e.i = put(E.encodeIndexBuffer(new Uint8Array(ix.buffer, ix.byteOffset, ix.byteLength), ix.length, 4)); J[n].l.push(e);
  }
  console.log(n.padEnd(14), J[n].l.map(e => e.t).join(' / '));
}
writeFileSync(out + 'modelle.bin', Buffer.concat(blobs)); writeFileSync(out + 'modelle.json', JSON.stringify(J)); console.log(Math.round(len / 1024) + ' KB');
