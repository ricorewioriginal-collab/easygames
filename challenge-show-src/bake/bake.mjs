// Backt alle Modelle nach ../challenge-show/assets/models.bin (node bake/bake.mjs [Modell …] – ohne Argument alles, parallel).
// Format: u32 Kopflänge, JSON-Kopf, danach meshopt-gepackte Puffer. Punkt = 24 Byte (Position i16×3+Pad, Normale i16×3 + Verdeckung u16, Farbe u8×4, Parameter u8×4), Figuren + Gelenke u8×4, Gewichte u8×4.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads'; import fs from 'node:fs'; import os from 'node:os';
import { MeshoptSimplifier as MS, MeshoptEncoder as ME } from 'meshoptimizer'; import { meshSdf, ao, uni, hex } from './sdf.mjs'; import { M } from './props.mjs'; import { figure, weights } from './figur.mjs';
await MS.ready; await ME.ready; const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
function bake(id) {
  const fig = id.startsWith('fig') ? figure(+id.slice(3)) : null, m = fig || M[id], h = fig ? .0165 : m.h, all = uni(...m.parts.map(p => p.f)), G = []; let base = 0; const pos = [], nor = [], col = [], prm = [], jw = [], idx = [];
  const ext = Math.max(m.b[3] - m.b[0], m.b[4] - m.b[1], m.b[5] - m.b[2]);
  for (const p of m.parts) {
    const g = meshSdf(p.f, m.b, h), n = g.P.length / 3; if (!n) { console.log('LEER', id, m.parts.indexOf(p)); continue; }
    const cf = p.c && (typeof p.c === 'string' ? (c => () => c)(hex(p.c)) : p.c);
    for (let i = 0; i < n; i++) {
      const x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2], nx = g.N[i * 3], ny = g.N[i * 3 + 1], nz = g.N[i * 3 + 2]; pos.push(x, y, z); nor.push(nx, ny, nz, ao(all, x, y, z, nx, ny, nz, Math.max(ext * .045, .09)));
      if (fig) { col.push(p.reg / 3, 0, 0, 1); prm.push(0, 0, 0, 0); jw.push(weights(fig, x, y, z, p.reg)); } else { let c = cf(x, y, z, nx, ny, nz); if (typeof c === 'string') c = hex(c); col.push(Math.sqrt(lin(c[0])), Math.sqrt(lin(c[1])), Math.sqrt(lin(c[2])), 1); prm.push(p.r, p.m, p.e, 0); }
    }
    for (const i of g.I) idx.push(i + base); base += n;
  }
  const P = new Float32Array(pos), I = new Uint32Array(idx), n = base, A = new Float32Array(n * 7); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { A[i * 7 + k] = nor[i * 4 + k]; A[i * 7 + 3 + k] = col[i * 4 + k]; } A[i * 7 + 6] = nor[i * 4 + 3]; }
  const want = fig ? [[.17, .0016], [.05, .008], [.0095, .06]] : [[clampN(9000 / (I.length / 3) * (m.k || 1), .06, .4), .003], [clampN(1800 / (I.length / 3), .012, .12), .02]], lods = want.map(([r, e]) => MS.simplifyWithAttributes(I, P, 3, A, 7, [.35, .35, .35, .5, .5, .5, .25], null, Math.floor(I.length * r / 3) * 3, e, [])[0]);
  const out = { id, lods: [] }, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); } out.lo = lo.map(v => +v.toFixed(4)); out.s = +Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]).toFixed(4); const bufs = [];
  for (const L of lods) {
    const [re, cnt] = ME.reorderMesh(new Uint32Array(L), true, true), st = fig ? 32 : 24, V = new Uint8Array(cnt * st), D = new DataView(V.buffer);
    for (let i = 0; i < n; i++) { const o = re[i]; if (o === undefined || o === 0xffffffff) continue; const q = o * st; for (let k = 0; k < 3; k++) { D.setInt16(q + k * 2, clampN(Math.round((P[i * 3 + k] - out.lo[k]) / out.s * 32767), 0, 32767), true); D.setInt16(q + 8 + k * 2, Math.round(nor[i * 4 + k] * 32767), true); V[q + 16 + k] = Math.round(col[i * 4 + k] * 255); } D.setInt16(q + 14, Math.round(nor[i * 4 + 3] * 32767), true); V[q + 19] = 255; for (let k = 0; k < 3; k++) V[q + 20 + k] = Math.round(prm[i * 4 + k] * 255);
      if (fig) { const w = [...jw[i]].map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = w.reduce((a, b) => a + b[0], 0); let left = 255; w.forEach(([v, k], j) => { const u = j === 3 ? 0 : Math.min(left, Math.round(v / s * 255)); V[q + 24 + j] = k; V[q + 28 + j] = u; left -= u; }); V[q + 28] += left; } }
    const idx32 = new Uint32Array(L); for (let i = 0; i < idx32.length; i++) idx32[i] = re[L[i]]; const vb = ME.encodeVertexBuffer(V, cnt, st), ib = ME.encodeIndexBuffer(new Uint8Array(idx32.buffer), idx32.length, 4); out.lods.push({ n: cnt, i: idx32.length, st, vb: vb.length, ib: ib.length }); bufs.push(vb, ib);
  }
  return { out, bufs, raw: I.length / 3 };
}
if (!isMainThread) { for (const id of workerData) { try { const t = Date.now(), r = bake(id); parentPort.postMessage({ ...r, ms: Date.now() - t }); } catch (e) { parentPort.postMessage({ err: id + ': ' + e.stack }); } } }
else {
  const ids = [...Array(8).keys()].map(i => 'fig' + i).concat(Object.keys(M)), only = process.argv.slice(2), todo = only.length ? ids.filter(i => only.includes(i)) : ids, dst = new URL('../../challenge-show/assets/', import.meta.url), cache = new URL('./.cache/', import.meta.url); fs.mkdirSync(dst, { recursive: true }); fs.mkdirSync(cache, { recursive: true });
  const W = Math.min(4, os.cpus().length); let err = 0; await Promise.all(Array.from({ length: W }, (_, k) => new Promise(res => { const w = new Worker(new URL(import.meta.url), { workerData: todo.filter((_, i) => i % W === k) }); w.on('message', r => { if (r.err) { err++; return console.log('FEHLER', r.err); } fs.writeFileSync(new URL(r.out.id + '.json', cache), JSON.stringify({ out: r.out, bufs: r.bufs.map(b => Buffer.from(b).toString('base64')) })); console.log(r.out.id.padEnd(12), r.raw, '→', r.out.lods.map(l => l.i / 3).join('/'), 'Dreiecke', (r.bufs.reduce((a, b) => a + b.length, 0) / 1024).toFixed(0) + ' KB', r.ms + ' ms'); }); w.on('error', e => { err++; console.log(e); }); w.on('exit', res); })));
  const head = [], bin = []; for (const id of ids) { const f = new URL(id + '.json', cache); if (!fs.existsSync(f)) continue; const j = JSON.parse(fs.readFileSync(f)); head.push(j.out); bin.push(...j.bufs.map(b => Buffer.from(b, 'base64'))); }
  const H = Buffer.from(JSON.stringify(head)), L = Buffer.alloc(4); L.writeUInt32LE(H.length); fs.writeFileSync(new URL('models.bin', dst), Buffer.concat([L, H, ...bin])); console.log('models.bin', (fs.statSync(new URL('models.bin', dst)).size / 1e6).toFixed(2), 'MB,', head.length, 'Modelle,', err, 'Fehler'); process.exit(err ? 1 : 0);
}
