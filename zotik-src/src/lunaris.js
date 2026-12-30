// Lunaris nach Master-Sheet 2.0 (Tafel 9 und 11): Mondbrunnen, Laternen, Weltentore, Marktstände, Mondbanner, Bänke, Blumenkübel, Mondschloss.
// Formen: models/welt/lunaris.glb (tools/zotik-welten/lunaris.py), Oberflächen von hier. Nur Optik; bis zum Laden und als Ersatz bleibt die einfache Form stehen.
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
export function createLunaris({ T, TX, M, hgt }) {
  const std = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, vertexColors: true, roughness: .7 }, o)), D = T.DoubleSide;
  const basic = (c, o = {}) => new T.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o));
  const MAT = {
    stein: () => TX.tri('stone', 0xb9c2dc, { vc: 1, s: .55, gain: 1.75, r: .85 }), sims: () => TX.tri('marble', 0xd6def4, { vc: 1, s: .6, gain: 1.25, r: .55 }), holz: () => TX.tri('wood', 0xb98a5c, { vc: 1, s: .9, gain: 1.7, r: .8, obj: 1 }),
    eisen: () => std(0x39405a, { metalness: .65, roughness: .42 }), gold: () => std(0xe8b850, { metalness: .8, roughness: .28, emissive: 0x3a2404 }), stoff: () => std(0x2c50c0, { side: D, roughness: .9, emissive: 0x060c26 }), stoff2: () => std(0xf0e6cf, { side: D, roughness: .9, emissive: 0x14110a }),
    putz: () => TX.tri('plaster', 0xe6dccb, { vc: 1, s: .5, gain: 1.35, r: .85 }), fels: () => TX.tri('rock', 0x8c8cb4, { vc: 1, s: .4, gain: 1.7, r: .9 }), inselfels: () => TX.tri('rock', 0xb4b2dc, { vc: 1, s: 1.6, gain: 2.2, r: .9, obj: 1, e: 0x14163a, ei: 1 }), rasen: () => std(0x3f8f6c, { roughness: .95 }), tanne: () => std(0x2a7a6c, { roughness: .9, emissive: 0x06201c }), dunkel: () => new T.MeshBasicMaterial({ color: 0x05050c }),
    kupfer: () => std(0xb8703c, { metalness: .6, roughness: .42, emissive: 0x1c0c04 }), huelle: () => std(0xe9e0cc, { side: D, roughness: .8, emissive: 0x18150e }), glas3: () => std(0x7fe0ff, { emissive: 0x2ab8f0, emissiveIntensity: 1.2, roughness: .1 }),
    glas: () => std(0xffd9a0, { emissive: 0xffb45a, emissiveIntensity: 1.15 }), glas2: () => std(0x54d0a0, { emissive: 0x0f5a40, roughness: .15 }), rot: () => std(0xd8403c, { roughness: .4 }), gruen: () => std(0x86c04a, { roughness: .45 }),
    wasser: () => std(0x0e4c86, { vertexColors: false, roughness: .12, metalness: .25, emissive: 0x06305c, emissiveIntensity: .5 }), strahl: () => new T.MeshBasicMaterial({ color: 0xbfe2ff, transparent: true, opacity: .42, depthWrite: false }),
    kristall: () => std(0x7cc4ff, { vertexColors: false, emissive: 0x2a86ff, emissiveIntensity: 1.1, roughness: .15 }), laub: () => std(0x3f8f5c, { side: D, roughness: .8 }), bluete: () => std(0xc9b6ff, { side: D, emissive: 0x4a3aa0, emissiveIntensity: .55 }),
    ferne: () => basic(0x4a5a9c, { vertexColors: true }), dach: () => basic(0x2a3a80, { vertexColors: true }), licht: () => basic(0xffd690) }, mats = {};
  const mat = n => { if (mats[n]) return mats[n]; const m = mats[n] = (MAT[n] || MAT.stein)(); m.side = D; return m; };   /* offene Drehkörper: beide Seiten zeigen */
  let pack = null;
  const load = () => pack || (pack = new Promise((res, rej) => new GLTFLoader().load('models/welt/lunaris.glb', res, null, rej)).then(g => { const P = {};
    for (const o of g.scene.children) { const G = P[o.name] = new T.Group(); o.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.color;
      if (a) { const c = new Float32Array(a.count * 3), k = a.normalized ? (a.array instanceof Uint8Array ? 255 : 65535) : 1; for (let i = 0; i < a.count; i++) for (let j = 0; j < 3; j++) c[i * 3 + j] = a.array[i * a.itemSize + j] / k; m.geometry.setAttribute('color', new T.BufferAttribute(c, 3)); }
      const n = m.material.name, q = new T.Mesh(m.geometry, mat(n)), fern = o.name === 'schloss'; q.name = n; q.castShadow = !fern && !/wasser|strahl|kristall|glas$/.test(n); q.receiveShadow = !fern && !/strahl/.test(n); G.add(q); }); }
    return P; }));
  /* Teil in die Gruppe g setzen; o: hide = Ersatzformen, die dann verschwinden, y, s, ry, mat = { name: Material } */
  function fit(g, name, o = {}) { load().then(P => { const q = P[name] && P[name].clone(); if (!q) return; q.position.set(o.x || 0, o.y || 0, o.z || 0); q.rotation.y = o.ry || 0; q.scale.setScalar(o.s || 1);
    if (o.mat) q.traverse(m => { if (m.isMesh && o.mat[m.name]) m.material = o.mat[m.name]; }); for (const m of o.hide || []) m.visible = false; g.add(q); }).catch(() => { }); return g; }
  /* Dorfplatz aus Pflastersteinen, folgt dem Gelände, mit Randstein */
  function platz(scene, x, z, r0, r1) { const N = 72, R = 9, p = [], c = [], ix = [];
    for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = r0 + (r1 - r0) * j / R, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, rand = j === R; p.push(px, hgt(px, pz) + (rand ? -.12 : .07), pz); const k = (.8 + .2 * Math.sin(a * 9 + j * 2.1) * Math.cos(j * 1.7 + a * 5)) * (j === R - 1 ? .7 : 1); c.push(k, k, k * 1.04); }
    for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new T.Mesh(g, TX.tri('cobble', 0xc2cae6, { vc: 1, s: .32, gain: 1.7, r: .8 })); m.receiveShadow = true; scene.add(m); return m; }
  /* Pflasterweg entlang einer Linie x = fx(z), Rand unregelmäßig und im Boden versenkt */
  function weg(scene, fx, z0, z1, hw) { const n = Math.ceil((z1 - z0) / .7), Q = [-1, -.86, -.4, 0, .4, .86, 1], p = [], c = [], ix = [];
    for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, w = hw * (1 + .1 * Math.sin(z * 1.9) + .06 * Math.sin(z * 4.3)); for (const q of Q) { const x = fx(z) + q * w, r = Math.abs(q) === 1; p.push(x, hgt(x, z) + (r ? -.14 : .06), z); const k = (.82 + .18 * Math.sin(z * 1.3 + q * 4)) * (Math.abs(q) > .8 ? .7 : 1); c.push(k, k, k * 1.04); } }
    const K = Q.length; for (let i = 0; i < n; i++) for (let j = 0; j < K - 1; j++) { const a = i * K + j, b = a + K; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    const m = new T.Mesh(g, TX.tri('cobble', 0xc2cae6, { vc: 1, s: .32, gain: 1.7, r: .8 })); m.receiveShadow = true; scene.add(m); return m; }
  return { load, fit, platz, weg, mat, std };
}
