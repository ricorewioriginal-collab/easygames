/* Kart Rush: lädt aufbereitete Fahrer (assets/fahrer/*.kfh, erzeugt mit tools/kart-rush/fahrer.cjs):
   ein Netz, eine Textur, neun Gelenke in Sitzhaltung. */
import * as T from 'three';
export const GELENKE = ['hips', 'chest', 'head', 'shL', 'elL', 'haL', 'shR', 'elR', 'haR'];
const ELTERN = [-1, 0, 1, 1, 3, 4, 1, 6, 7], cache = new Map();
export function ladeFahrer(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer(); }).then(async b => {
    const dv = new DataView(b), hl = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, hl))), at = 8 + hl, o = h.off, g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Uint16Array(b, at + o[0][0], h.nv * 4), 4)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, at + o[1][0], h.nv * 4), 4, true));
    // Positionen entpacken (Float32): Skinning braucht echte Einheiten
    { const q = g.attributes.position.array, f = new Float32Array(h.nv * 3); for (let i = 0; i < h.nv; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = q[i * 4 + k] * h.sc[k] + h.mn[k]; g.setAttribute('position', new T.BufferAttribute(f, 3)); }
    g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b, at + o[2][0], h.nv * 2), 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, at + o[3][0], h.nv * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(b, at + o[4][0], h.nv * 4), 4, true));
    g.setIndex(new T.BufferAttribute(h.i32 ? new Uint32Array(b, at + o[5][0], h.ni) : new Uint16Array(b, at + o[5][0], h.ni), 1)); g.computeBoundingSphere();
    const blob = new Blob([new Uint8Array(b, at + o[6][0], o[6][1])], { type: 'image/webp' });
    const im = await new Promise((res, rej) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = rej; i.src = u; });
    const t = new T.Texture(im); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    return { geo: g, map: t, jp: h.jp, alpha: h.alpha, arms: h.arms, box: h.box };
  });
  cache.set(url, p); p.catch(() => cache.delete(url)); return p;
}
export function baueFahrer(d, mat) {
  const m = new T.SkinnedMesh(d.geo, mat), B = d.jp.map((p, i) => { const b = new T.Bone(); b.name = GELENKE[i]; const e = ELTERN[i], q = e < 0 ? [0, 0, 0] : d.jp[e]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return b; });
  ELTERN.forEach((e, i) => { if (e >= 0) B[e].add(B[i]); }); m.add(B[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(B)); m.frustumCulled = false;
  return { mesh: m, b: Object.fromEntries(GELENKE.map((n, i) => [n, B[i]])), rest: B.map(b => b.position.clone()), arms: d.arms, jp: d.jp };
}
