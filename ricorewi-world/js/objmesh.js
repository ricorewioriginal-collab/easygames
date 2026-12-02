/* RicoReWi World – Möbel und Objekte aus Bauteilen (Quader, Zylinder, Ellipsoide), übernommen aus RicoLife 3D.
 * Ein Objekt (data/life.json → objects) wird einmal je Farbvariante gebaut und danach geklont.
 * Ursprung = Mitte der Grundfläche am Boden, Vorderseite = +z, Maße in Metern. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE;
  const DEG = Math.PI / 180;
  const cache = new Map();
  let solidM, glassM, emisM;
  function mats() {
    if (solidM) return;
    solidM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.02 });
    glassM = new T.MeshStandardMaterial({ color: '#cfe6f2', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, depthWrite: false });
    emisM = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  }
  const _c = new T.Color();
  function colorOf(def, p, ca, cb) {
    if (p.c === 'A') return (def.colorsA && (def.colorsA[ca] || def.colorsA[0])) || '#cfc8bc';
    if (p.c === 'B') return (def.colorsB && (def.colorsB[cb] || def.colorsB[0])) || (def.colorsA && (def.colorsA[ca] || def.colorsA[0])) || '#9a9288';
    return p.c;
  }
  function partGeo(p) {
    const [dx, dy, dz] = p.d;
    let g;
    if (p.s === 'box') g = new T.BoxGeometry(1, 1, 1);
    else if (p.s === 'cyl') { const r = Math.max(dx, dz) / 2, n = r < 0.05 ? 6 : r < 0.2 ? 10 : r < 0.6 ? 14 : 18; g = new T.CylinderGeometry(0.5 * (p.t == null ? 1 : p.t), 0.5, 1, n); }
    else { const r = Math.max(dx, dy, dz) / 2; g = new T.SphereGeometry(0.5, r < 0.1 ? 8 : r < 0.4 ? 12 : 16, r < 0.1 ? 6 : r < 0.4 ? 8 : 10); }
    g = g.index ? g.toNonIndexed() : g;
    const m = new T.Matrix4().compose(new T.Vector3(p.p[0], p.p[1], p.p[2]), new T.Quaternion().setFromEuler(new T.Euler((p.r ? p.r[0] : 0) * DEG, (p.r ? p.r[1] : 0) * DEG, (p.r ? p.r[2] : 0) * DEG)), new T.Vector3(Math.max(1e-3, dx), Math.max(1e-3, dy), Math.max(1e-3, dz)));
    g.applyMatrix4(m);
    return g;
  }
  function merge(list) {
    let n = 0; for (const it of list) n += it.g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let o = 0;
    for (const it of list) {
      const P = it.g.attributes.position.array, N = it.g.attributes.normal.array, c = it.c, k = P.length / 3;
      pos.set(P, o * 3); nor.set(N, o * 3);
      for (let i = 0; i < k; i++) { const y = P[i * 3 + 1]; const sh = it.shade ? 0.9 + 0.1 * Math.min(1, Math.max(0, N[i * 3 + 1] + 0.5)) : 1; col[(o + i) * 3] = c.r * sh; col[(o + i) * 3 + 1] = c.g * sh; col[(o + i) * 3 + 2] = c.b * sh; void y; }
      o += k; it.g.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.computeBoundingSphere();
    return g;
  }
  /** Objekt bauen (gecacht); Rückgabe: Group (Klon) */
  function build(def, ca, cb, on) {
    mats();
    const key = def.id + '|' + (ca | 0) + '|' + (cb | 0) + '|' + (on ? 1 : 0);
    let proto = cache.get(key);
    if (!proto) {
      const solid = [], glass = [], emis = [];
      for (const p of def.parts) {
        const g = partGeo(p);
        if (p.c === 'glass') { glass.push({ g, c: _c.set('#ffffff').clone() }); continue; }
        const c = new T.Color(colorOf(def, p, ca | 0, cb | 0)).convertSRGBToLinear();
        if (p.e && (on || def.light)) emis.push({ g, c: c.clone().multiplyScalar(0.6 + p.e * 0.8) });
        else solid.push({ g, c, shade: true });
      }
      proto = new T.Group();
      if (solid.length) { const m = new T.Mesh(merge(solid), solidM); m.castShadow = true; m.receiveShadow = true; proto.add(m); }
      if (glass.length) proto.add(new T.Mesh(merge(glass), glassM));
      if (emis.length) proto.add(new T.Mesh(merge(emis), emisM));
      cache.set(key, proto);
    }
    const g = proto.clone();
    g.userData.def = def.id;
    return g;
  }
  /** kleines Vorschaubild (Kaufkatalog) – einmal je Objekt mit eigenem Renderer gezeichnet */
  let thumbR, thumbS, thumbC;
  const thumbs = new Map();
  function thumb(def) {
    if (thumbs.has(def.id)) return thumbs.get(def.id);
    try {
      if (!thumbR) {
        thumbR = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(96, 96); thumbR.outputEncoding = T.sRGBEncoding;
        thumbS = new T.Scene(); thumbS.add(new T.HemisphereLight('#ffffff', '#8a7f70', 1.1)); const dl = new T.DirectionalLight('#ffffff', 0.9); dl.position.set(2, 4, 3); thumbS.add(dl);
        thumbC = new T.PerspectiveCamera(30, 1, 0.05, 50);
      }
      const o = build(def, 0, 0, true); thumbS.add(o);
      const b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), r = Math.max(s.x, s.y, s.z) || 1;
      thumbC.position.set(c.x + r * 1.5, c.y + r * 1.1, c.z + r * 2.1); thumbC.lookAt(c);
      thumbR.render(thumbS, thumbC); thumbS.remove(o);
      const url = thumbR.domElement.toDataURL('image/png'); thumbs.set(def.id, url); return url;
    } catch (e) { thumbs.set(def.id, ''); return ''; }
  }
  RW.ObjMesh = { build, thumb };
})(typeof window !== 'undefined' ? window : globalThis);
