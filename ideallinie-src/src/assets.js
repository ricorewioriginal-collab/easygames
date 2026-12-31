// Laden: .ilm-Netze (meshopt), Texturen, HDR-Himmel
import * as THREE from 'three';
import { MeshoptDecoder as MD } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
export const BASE = new URL('./assets/', document.baseURI).href;
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch(e => { cache.delete(k); throw e; })); return cache.get(k); };
async function fetchRetry(u, n = 3) {
  for (let i = 0; ; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); return r; } catch (e) { if (i >= n - 1) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); } }
}
export function loadIlm(path) {
  return once('m:' + path, async () => {
    await MD.ready; const b = await (await fetchRetry(BASE + path + '.ilm')).arrayBuffer();
    const hl = new DataView(b).getUint32(0, true), man = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))), o0 = 4 + hl;
    const sub = ([o, l]) => new Uint8Array(b, o0 + o, l);
    man.parts = man.parts.map(p => {
      const nv = p.nv, pb = new Uint8Array(nv * 8), nb = new Uint8Array(nv * 4), db = new Uint8Array(nv * 4);
      MD.decodeVertexBuffer(pb, nv, 8, sub(p.pos)); MD.decodeVertexBuffer(nb, nv, 4, sub(p.nor)); MD.decodeVertexBuffer(db, nv, 4, sub(p.dat));
      const q = new Int16Array(pb.buffer), pos = new Float32Array(nv * 3), s = p.s / 32767; for (let i = 0; i < nv; i++) { pos[i * 3] = q[i * 4] * s; pos[i * 3 + 1] = q[i * 4 + 1] * s; pos[i * 3 + 2] = q[i * 4 + 2] * s; }
      const A = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(nb.buffer), 4), 3, 0, true), dat: new THREE.BufferAttribute(db, 4) };
      if (p.uv) { const ub = new Uint8Array(nv * 4); MD.decodeVertexBuffer(ub, nv, 4, sub(p.uv)); A.uv = new THREE.BufferAttribute(new Uint16Array(ub.buffer), 2, true); }
      const box = new THREE.Box3().setFromBufferAttribute(A.position), sph = box.getBoundingSphere(new THREE.Sphere());
      const lod = p.lod.map(([o, l, n]) => { const ib = new Uint8Array(n * 4); MD.decodeIndexBuffer(ib, n, 4, sub([o, l])); const u = new Uint32Array(ib.buffer); const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(nv < 65536 ? new Uint16Array(u) : u, 1)); g.boundingBox = box; g.boundingSphere = sph; return g; });
      return { name: p.name, lod };
    });
    return man;
  });
}
let aniso = 4; export const setAniso = v => { aniso = v; };
export function tex(name, o = {}) {
  const k = 't:' + name + JSON.stringify(o);
  return once(k, async () => {
    const bl = await (await fetchRetry(BASE + name + '.webp')).blob();
    let src; try { src = await createImageBitmap(bl, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { src = null; }
    let t;
    if (src) { t = new THREE.Texture(src); t.flipY = false; } else { const im = new Image(); im.src = URL.createObjectURL(bl); await im.decode(); t = new THREE.Texture(im); }
    t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.colorSpace = o.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.anisotropy = o.aniso ?? aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; if (o.near) t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
  });
}
export const hdr = name => once('h:' + name, async () => { const t = await new HDRLoader().loadAsync(BASE + 'hdr/' + name + '.hdr'); t.mapping = THREE.EquirectangularReflectionMapping; return t; });
export const loadMany = async (o, prog) => { const ks = Object.keys(o); let d = 0; const r = await Promise.all(ks.map(k => Promise.resolve(o[k]).then(v => { prog?.(++d / ks.length); return v; }))); return Object.fromEntries(ks.map((k, i) => [k, r[i]])); };
