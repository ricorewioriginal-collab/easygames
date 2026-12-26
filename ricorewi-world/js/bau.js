/* RicoReWi World – Bauhelfer: sammelt viele Einzelteile je Material und Kachel und macht daraus wenige große Netze (flüssig auch am Handy).
 *  const b = RW.Bau.lot(group); b.box(mat, breite, höhe, tiefe, x, y, z, ry); b.geo(mat, geometrie, x, y, z, ry); b.done(); */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; let T, E; const cache = {};
  const col = (c, k) => new T.Color(c).convertSRGBToLinear().multiplyScalar(k || 1);
  /** Material nach Farbe, einmal je Kombination */
  const mat = (c, o) => { const k = c + JSON.stringify(o || {}); if (cache[k]) return cache[k]; o = o || {}; const q = Object.assign({}, o); delete q.k; return (cache[k] = new T.MeshStandardMaterial(Object.assign({ color: col(c, o.k || .6), roughness: .75 }, q))); };
  const glow = (c, k, o) => { const n = 'g' + c + (k || 1.8) + JSON.stringify(o || {}); return cache[n] || (cache[n] = new T.MeshBasicMaterial(Object.assign({ color: col(c, k || 1.8), toneMapped: false }, o || {}))); };
  const glass = (c, op) => { const n = 'v' + c + op; return cache[n] || (cache[n] = new T.MeshStandardMaterial({ color: col(c || '#9fd0ff'), transparent: true, opacity: op || .28, roughness: .05, metalness: .3, envMapIntensity: 1.8, depthWrite: false, side: T.DoubleSide })); };
  function merge(list) {
    let n = 0, m = 0; for (const g of list) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; }
    const p = new Float32Array(n * 3), nn = new Float32Array(n * 3), u = new Float32Array(n * 2), ix = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let a = 0, b = 0;
    for (const g of list) { const q = g.attributes, c = q.position.count; p.set(q.position.array.subarray(0, c * 3), a * 3); if (q.normal) nn.set(q.normal.array.subarray(0, c * 3), a * 3); if (q.uv) u.set(q.uv.array.subarray(0, c * 2), a * 2); if (g.index) for (let i = 0; i < g.index.count; i++) ix[b++] = g.index.array[i] + a; else for (let i = 0; i < c; i++) ix[b++] = i + a; a += c; }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(p, 3)); r.setAttribute('normal', new T.BufferAttribute(nn, 3)); r.setAttribute('uv', new T.BufferAttribute(u, 2)); r.setIndex(new T.BufferAttribute(ix, 1)); return r;
  }
  const M4 = () => new T.Matrix4();
  function lot(group, o) {
    o = o || {}; const tile = o.tile || 60, L = new Map(); let base = null;
    const api = {
      /** Ursprung für die folgenden Teile (Ort, Drehung) */
      at(x, y, z, ry) { base = x == null ? null : M4().makeRotationY(ry || 0).setPosition(x, y || 0, z); return api; },
      geo(m, g, x, y, z, ry, rx, rz) { const q = M4().makeRotationFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')).setPosition(x || 0, y || 0, z || 0); if (base) q.premultiply(base); g.applyMatrix4(q); const e = q.elements, k = m.uuid + '|' + (tile ? Math.floor(e[12] / tile) + '|' + Math.floor(e[14] / tile) : ''); if (!L.has(k)) L.set(k, { m, l: [] }); L.get(k).l.push(g); return api; },
      box(m, w, h, d, x, y, z, ry, rx, rz) { return api.geo(m, new T.BoxGeometry(w, h, d), x, y, z, ry, rx, rz); },
      /** Kasten mit Textur im Weltmaßstab: uw × uh Meter je Kachel */
      tex(m, w, h, d, x, y, z, ry, uw, uh, off) { const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, s = [d, d, w, w, w, w], t = [h, h, d, d, h, h]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const j = f * 4 + i, top = f === 2 || f === 3; uv.setXY(j, top ? 0 : (uv.getX(j) * Math.max(1, Math.round(s[f] / uw)) + (off || 0)), top ? 0 : uv.getY(j) * Math.max(1, Math.round(t[f] / uh))); } return api.geo(m, g, x, y, z, ry); },
      cyl(m, r0, r1, h, x, y, z, n, rx, rz) { return api.geo(m, new T.CylinderGeometry(r0, r1, h, n || 12), x, y, z, 0, rx, rz); },
      ball(m, r, x, y, z, sy) { const g = new T.SphereGeometry(r, 12, 9); if (sy) g.scale(1, sy, 1); return api.geo(m, g, x, y, z); },
      flat(m, w, d, x, y, z, ry, rep) { const g = new T.PlaneGeometry(w, d); if (rep) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / rep, uv.getY(i) * d / rep); } g.rotateX(-Math.PI / 2); return api.geo(m, g, x, y, z, ry); },
      done() { const out = []; for (const { m, l } of L.values()) { const q = new T.Mesh(l.length === 1 ? l[0] : merge(l), m); q.castShadow = !o.noShadow && E.q > 0 && !m.isMeshBasicMaterial && !m.transparent; q.receiveShadow = true; if (o.keep) q.userData.keep = 1; group.add(q); out.push(q); } L.clear(); return out; }
    }; return api;
  }
  /** Schild aus Text: Fläche mit eigener Zeichnung */
  function sign(txt, w, h, bg, fg, o) { o = o || {}; const t = E.canvasTex(512, Math.max(32, Math.round(512 * h / w)), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = String(txt).split('\n'); let px = H / L.length * .62; g.font = '700 ' + px + 'px Fredoka, sans-serif'; const mw = Math.max(...L.map(l => g.measureText(l).width)); if (mw > W * .9) px *= W * .9 / mw; g.font = '700 ' + px + 'px Fredoka, sans-serif'; L.forEach((l, i) => g.fillText(l, W / 2, H * (i + .53) / L.length)); }), m = new T.Mesh(new T.PlaneGeometry(w, h), o.lit === false ? new T.MeshStandardMaterial({ map: t, roughness: .8 }) : new T.MeshBasicMaterial({ map: t, toneMapped: false })); return m; }
  RW.Bau = { init() { T = root.THREE; E = RW.Engine; }, lot, merge, mat, glow, glass, col, sign, rect: (cx, cz, w, d, x) => Object.assign({ x0: cx - w / 2, z0: cz - d / 2, x1: cx + w / 2, z1: cz + d / 2 }, x || {}) };
})(typeof window !== 'undefined' ? window : globalThis);
