// Dreiecke verringern (meshoptimizer, MIT): node schlank.mjs <ordner> <zielDreiecke>; liest v.bin i.bin a.bin, schreibt o.bin
import fs from 'fs'; import { pathToFileURL } from 'url';
const { MeshoptSimplifier: S } = await import(pathToFileURL((process.env.MESHOPT || '/tmp/a/mo/package') + '/meshopt_simplifier.js')); await S.ready;
const d = process.argv[2], n = +process.argv[3] * 3, r = (f, T) => { const b = fs.readFileSync(d + '/' + f); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const v = r('v.bin', Float32Array), i = r('i.bin', Uint32Array), a = r('a.bin', Float32Array), k = a.length / (v.length / 3), l = r('l.bin', Uint8Array);
const w = [.35, .35, .35, 1.2, 1.2]; let [o, e] = S.simplifyWithAttributes(i, v, 3, a, k, w.slice(0, k), l, n, .12, []); if (o.length > n * 1.15) { [o, e] = S.simplifyWithAttributes(i, v, 3, a, k, w.map(x => x * .4).slice(0, k), l, n, .5, ['Prune']); }
fs.writeFileSync(d + '/o.bin', Buffer.from(new Uint32Array(o).buffer)); console.log(i.length / 3, '->', o.length / 3, 'Fehler', e.toFixed(4));
