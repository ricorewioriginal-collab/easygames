import fs from 'fs'; import path from 'path'; import { pack } from './pack.mjs'; import { MeshoptSimplifier as S } from 'meshoptimizer'; await S.ready;
const OUT = path.resolve(import.meta.dirname, '../../ideallinie/assets/trees'), HT = { eiche: 13, esche: 15, espe: 14, kiefer: 13, fichte: 18, busch: 2.6 };
function emit(k, b, l, H, w, S_, ht, leaf, bark) {
  let bf = Uint32Array.from(b.f), bp = Float32Array.from(b.p); const tgt = 420 * 3; if (bf.length > tgt) [bf] = S.simplify(bf, bp, 3, tgt, .5, ['Prune']);
  const s = ht / H, nb = b.p.length / 3, nl = l.p.length / 3, N = nb + nl, p = new Float32Array(N * 3), n = new Float32Array(N * 3), kk = new Uint8Array(N), ao = new Uint8Array(N), uv = new Float32Array(N * 2), f = new Uint32Array(bf.length + l.f.length);
  let vm = 1; for (let i = 1; i < b.uv.length; i += 2) vm = Math.max(vm, Math.abs(b.uv[i]));
  for (let i = 0; i < nb; i++) { for (let c = 0; c < 3; c++) { p[i * 3 + c] = b.p[i * 3 + c] * s; n[i * 3 + c] = b.n[i * 3 + c]; } uv[i * 2] = b.uv[i * 2]; uv[i * 2 + 1] = Math.abs(b.uv[i * 2 + 1]) / vm; ao[i] = 130; }
  for (let i = 0; i < nl; i++) { const j = nb + i, x = l.p[i * 3], y = l.p[i * 3 + 1], z = l.p[i * 3 + 2]; p[j * 3] = x * s; p[j * 3 + 1] = y * s; p[j * 3 + 2] = z * s;
    // weiche Kugelnormalen fuer ruhiges Laub
    const cy = H * .55; let a = [x, (y - cy) * .8, z], L = Math.hypot(...a) || 1; for (let c = 0; c < 3; c++) n[j * 3 + c] = a[c] / L; kk[j] = 1; ao[j] = Math.round(255 * Math.min(1, .3 + .75 * L / w)); uv[j * 2] = l.uv[i * 2]; uv[j * 2 + 1] = l.uv[i * 2 + 1]; }
  f.set(bf); f.set(l.f.map(i => i + nb), bf.length);
  pack(k, [{ name: 'baum', p, n, k: kk, ao, f, uv }], { h: ht, w: w * s, S: S_ * s, barkRep: vm, leaf, bark }, [1], OUT);
}
const T = { eiche: ['oak', 'oak'], esche: ['ash', 'oak'], espe: ['aspen', 'birch'], kiefer: ['pine', 'pine'], fichte: ['pine', 'pine'], busch: ['ash', 'oak'] };
for (const k of Object.keys(HT)) { const v = JSON.parse(fs.readFileSync(`/tmp/work/tree/${k}.json`)); emit(k, v.b, v.l, v.H, v.w, v.S, HT[k], ...T[k]); }
// Palme
{ const b = { p: [], n: [], uv: [], f: [] }, l = { p: [], n: [], uv: [], f: [] }, H = 9, seg = 8, rows = 9; const cx = t => .9 * t * t, R = t => .24 - .1 * t + .1 * Math.exp(-t * 14);
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= seg; j++) { const t = i / rows, a = j / seg * 6.2832; b.p.push(cx(t) + R(t) * Math.cos(a), t * (H - 1), R(t) * Math.sin(a)); b.n.push(Math.cos(a), 0, Math.sin(a)); b.uv.push(j / seg, t * 6); }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, c = a + seg + 1; b.f.push(a, c, a + 1, a + 1, c, c + 1); }
  for (let q = 0; q < 22; q++) { const az = q * 2.39996, el = .95 - q * .062, L = 3.4, W = .85, o = l.p.length / 3; let x = 0, y = 0, e = el; for (let i = 0; i <= 6; i++) { const t = i / 6; for (const sd of [-1, 0, 1]) { const px = x, py = y - Math.abs(sd) * W * .28; l.p.push(.9 + px * Math.cos(az) - sd * W * .5 * Math.sin(az), H - 1 + py, px * Math.sin(az) + sd * W * .5 * Math.cos(az)); l.n.push(0, 1, 0); l.uv.push(.5 + sd * .5, t); } x += Math.cos(e) * L / 6; y += Math.sin(e) * L / 6; e -= .33; }
    for (let i = 0; i < 6; i++) for (const d of [0, 1]) { const a = o + i * 3 + d; l.f.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
  emit('palme', b, l, H + 1, 3.6, H + 1, 10, 'palm', 'palm'); fs.writeFileSync('/tmp/work/tree/palme.json', JSON.stringify({ b, l, H: H + 1, w: 3.6, S: H + 1 })); }
