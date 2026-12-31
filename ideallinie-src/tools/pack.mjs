// Rohdaten -> .ilm (LOD-Stufen, quantisiert, meshopt-komprimiert)
import fs from 'fs'; import path from 'path';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
S.useExperimentalFeatures = true; await S.ready; await E.ready;
const RAW = '/tmp/work/raw', OUT = path.resolve(import.meta.dirname, '../../ideallinie/assets/cars');
const pad = b => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]);
export function pack(name, parts, meta, lods, out = OUT) {
  const man = { ...meta, parts: [] }, bufs = []; let off = 0;
  const put = b => { const o = off; b = pad(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); bufs.push(b); off += b.length; return o; };
  for (const g of parts) {
    let { p, n, k, ao, f, uv } = g; const nv = p.length / 3;
    // Groesse
    let m = 0; for (const v of p) m = Math.max(m, Math.abs(v)); const sc = m * 1.0001;
    const at = new Float32Array(nv * 4); for (let i = 0; i < nv; i++) { at[i * 4] = n[i * 3]; at[i * 4 + 1] = n[i * 3 + 1]; at[i * 4 + 2] = n[i * 3 + 2]; at[i * 4 + 3] = ao[i] / 255; }
    const lv = lods.map((r, i) => {
      if (r >= 1) return f;
      const tgt = Math.floor(f.length * r / 3) * 3, err = i < 2 ? .02 : .12;
      let [idx] = S.simplifyWithAttributes(f, p, 3, at, 4, [.5, .5, .5, .1], null, tgt, err, ['Prune']);
      return idx;
    });
    // gemeinsamer Vertexpuffer, nach LOD0-Reihenfolge
    const all = new Uint32Array(lv.reduce((a, b) => a + b.length, 0)); { let o = 0; for (let i = lv.length - 1; i >= 0; i--) { all.set(lv[i], o); o += lv[i].length; } }
    const [remap, cnt] = E.reorderMesh(all.slice(), true, false); // remap: alt->neu
    // reorderMesh aendert Index-Puffer; wir brauchen nur eine Vertex-Reihenfolge
    const pos = new Int16Array(cnt * 4), nor = new Int8Array(cnt * 4), dat = new Uint8Array(cnt * 4), uvs = uv ? new Uint16Array(cnt * 2) : null;
    for (let i = 0; i < nv; i++) { const j = remap[i]; if (j === 0xffffffff) continue;
      for (let c = 0; c < 3; c++) { pos[j * 4 + c] = Math.round(p[i * 3 + c] / sc * 32767); nor[j * 4 + c] = Math.round(Math.max(-1, Math.min(1, n[i * 3 + c])) * 127); }
      dat[j * 4] = ao[i]; dat[j * 4 + 1] = k[i]; if (uvs) { uvs[j * 2] = Math.round(Math.max(0, Math.min(1, uv[i * 2])) * 65535); uvs[j * 2 + 1] = Math.round(Math.max(0, Math.min(1, uv[i * 2 + 1])) * 65535); } }
    const ev = (a, st) => { const e = E.encodeVertexBuffer(new Uint8Array(a.buffer), cnt, st); return [put(e), e.length]; };
    const ent = { name: g.name, nv: cnt, s: sc, pos: ev(pos, 8), nor: ev(nor, 4), dat: ev(dat, 4), lod: [] }; if (uvs) ent.uv = ev(uvs, 4);
    for (const l of lv) { const ix = new Uint32Array(l.length); for (let i = 0; i < l.length; i++) ix[i] = remap[l[i]]; const [rm] = [0]; const e = E.encodeIndexBuffer(new Uint8Array(E.reorderMesh ? opt(ix).buffer : ix.buffer), ix.length, 4); ent.lod.push([put(e), e.length, ix.length]); }
    man.parts.push(ent);
  }
  const h = Buffer.from(JSON.stringify(man)), hd = Buffer.alloc(4); hd.writeUInt32LE(h.length + (4 - h.length % 4) % 4);
  const hh = Buffer.concat([h, Buffer.alloc((4 - h.length % 4) % 4, 32)]);
  const o = Buffer.concat([hd, hh, ...bufs]); fs.writeFileSync(path.join(out, name + '.ilm'), o);
  console.log(name, (o.length / 1024 | 0) + 'kB', man.parts.map(q => q.name + ':' + q.lod.map(l => l[2] / 3 | 0).join('/')).join(' '));
}
function opt(ix) { const c = ix.slice(), [rm] = E.reorderMesh(c, true, false), inv = new Uint32Array(rm.length); for (let i = 0; i < rm.length; i++) if (rm[i] !== 0xffffffff) inv[rm[i]] = i; for (let i = 0; i < c.length; i++) c[i] = inv[c[i]]; return c; }
export function readRaw(name) {
  const man = JSON.parse(fs.readFileSync(`${RAW}/${name}.json`)), b = fs.readFileSync(`${RAW}/${name}.bin`), al = x => x + (4 - x % 4) % 4;
  return [man, man.parts.map(e => { let o = e.off; const take = (T, n) => { const r = new T(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * T.BYTES_PER_ELEMENT)); o += al(n * T.BYTES_PER_ELEMENT); return r; };
    return { name: e.name, p: take(Float32Array, e.nv * 3), n: take(Float32Array, e.nv * 3), k: take(Uint8Array, e.nv), ao: take(Uint8Array, e.nv), f: take(Uint32Array, e.nf * 3), ...(e.uv ? { uv: take(Float32Array, e.nv * 2) } : {}) }; })];
}
if (process.argv[1] === import.meta.filename) {
  const only = process.argv.slice(2);
  for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.json'))) {
    const n = f.slice(0, -5); if (only.length && !only.includes(n)) continue;
    const [man, parts] = readRaw(n); delete man.exhaust;
    pack(n, parts, { ...man, parts: undefined }, /rim/.test(n) ? [1, .22, .06] : /wing|scoop|light/.test(n) ? [1, .3, .15] : /^t_/.test(n) ? [1, .35, .1] : [1, .28, .07]);
  }
}
