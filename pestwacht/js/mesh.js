/* Pestwacht · Formenbaukasten: setzt Gebäude, Bäume und Gegenstände aus abgekanteten Grundformen zu einer Geometrie zusammen.
 * Farben liegen je Eckpunkt vor; leuchtende Teile (Fenster, Laternen) kommen in eine zweite Geometrie. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {};
  const M = PW.Mesh = {};
  let T; const cache = {};
  function g(key, f) { return cache[key] || (cache[key] = (b => (b.index ? b.toNonIndexed() : b))(f())); }
  // Quader mit gebrochenen Kanten
  function bevel(sx, sy, sz, b) {
    b = Math.min(b, sx * 0.24, sy * 0.24, sz * 0.24);
    const s = new T.Shape(), x = sx / 2 - b, z = sz / 2 - b; s.moveTo(-x - b, -z); s.lineTo(-x, -z - b); s.lineTo(x, -z - b); s.lineTo(x + b, -z); s.lineTo(x + b, z); s.lineTo(x, z + b); s.lineTo(-x, z + b); s.lineTo(-x - b, z); s.closePath();
    const e = new T.ExtrudeGeometry(s, { depth: sy - b, bevelEnabled: false }); e.rotateX(-Math.PI / 2);
    const top = new T.Shape(), a = 0.55 * b; top.moveTo(-x, -z); top.lineTo(x, -z); top.lineTo(x, z); top.lineTo(-x, z); top.closePath();
    const p = e.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > sy - b - 1e-4) p.setY(i, sy - b);
    // Oberkante als flacher Pyramidenstumpf
    const v = [], lo = [[-x - b, z], [-x, z + b], [x, z + b], [x + b, z], [x + b, -z], [x, -z - b], [-x, -z - b], [-x - b, -z]], hi = lo.map(q => [Math.max(-x, Math.min(x, q[0])), Math.max(-z, Math.min(z, q[1]))]);
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; v.push(lo[i][0], sy - b, lo[i][1], lo[j][0], sy - b, lo[j][1], hi[j][0], sy, hi[j][1], lo[i][0], sy - b, lo[i][1], hi[j][0], sy, hi[j][1], hi[i][0], sy, hi[i][1]); }
    v.push(-x, sy, z, x, sy, z, x, sy, -z, -x, sy, z, x, sy, -z, -x, sy, -z);
    const base = (e.index ? e.toNonIndexed() : e).attributes.position.array, all = new Float32Array(base.length + v.length); all.set(base); all.set(v, base.length);
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(all, 3)); r.computeVertexNormals(); return r;
  }
  M.make = function () {
    T = root.THREE; const parts = [], glow = [], st = [new T.Matrix4()];
    const col = {}, C = c => col[c] || (col[c] = new T.Color(c).convertSRGBToLinear());
    const push = (geo, m, c, gl, dark) => { (gl ? glow : parts).push([geo, st[st.length - 1].clone().multiply(m), C(c), dark || 0]); };
    const mat = (x, y, z, ry, rx, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), new T.Vector3(sx || 1, sy || 1, sz || 1));
    const K = {
      at(x, y, z, ry, s, f) { st.push(st[st.length - 1].clone().multiply(mat(x, y, z, ry, 0, 0, s, s, s))); f(K); st.pop(); return K; },
      box(x, y, z, sx, sy, sz, c, gl, ry, rx, rz) { const k = 'b' + sx.toFixed(2) + ',' + sy.toFixed(2) + ',' + sz.toFixed(2); push(Math.min(sx, sy, sz) < 0.05 ? g('q', () => new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)) : g(k, () => bevel(sx, sy, sz, 0.045)), Math.min(sx, sy, sz) < 0.05 ? mat(x, y, z, ry, rx, rz, sx, sy, sz) : mat(x, y, z, ry, rx, rz), c, gl); return K; },
      cyl(x, y, z, r, h, n, c, gl, rx, rz, r2) { r2 = r2 == null ? 1 : r2; push(g('c' + n + ',' + r2, () => new T.CylinderGeometry(r2, 1, 1, n).translate(0, 0.5, 0)), mat(x, y, z, Math.PI / n, rx, rz, r, h, r), c, gl); return K; },
      cone(x, y, z, r, h, n, c, gl, ry) { push(g('k' + n, () => new T.ConeGeometry(1, 1, n).translate(0, 0.5, 0)), mat(x, y, z, ry == null ? Math.PI / n : ry, 0, 0, r, h, r), c, gl); return K; },
      ball(x, y, z, r, c, sy, gl) { push(g('s', () => new T.IcosahedronGeometry(1, 2)), mat(x, y, z, 0, 0, 0, r, r * (sy || 1), r), c, gl); return K; },
      blob(x, y, z, r, c, sy, seed) { seed = seed || 1; push(g('o' + (seed % 5), () => { const b = new T.IcosahedronGeometry(1, 2), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), d = p.getY(i), e = p.getZ(i), k = 1 + 0.13 * Math.sin(a * 5 + seed) * Math.cos(e * 4 - seed) + 0.09 * Math.sin(d * 7 + seed * 2); p.setXYZ(i, a * k, d * k, e * k); } b.computeVertexNormals(); return b; }), mat(x, y, z, seed, 0, 0, r, r * (sy || 0.85), r), c); return K; },
      ring(x, y, z, r, t, c, gl, rx) { push(g('r' + (t / r).toFixed(2), () => new T.TorusGeometry(1, t / r, 6, 18)), mat(x, y, z, 0, rx || 0, 0, r, r, r), c, gl); return K; },
      // Geschweiftes Satteldach aus Schindelreihen, First entlang x
      roof(x, y, z, w, d, h, c, ry, rows) {
        rows = rows || 5; const c2 = '#' + new T.Color(c).offsetHSL(0.01, 0, -0.045).getHexString();
        K.at(x, y, z, ry || 0, 1, () => {
          for (const s of [-1, 1]) for (let i = 0; i < rows; i++) {
            const t0 = i / rows, t1 = (i + 1.25) / rows, f = t => [d / 2 * (1 - t) * (1 + 0.18 * (1 - t)), h * (0.72 * t + 0.28 * t * t)], a = f(t0), b = f(Math.min(1, t1)), len = Math.hypot(a[0] - b[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], a[0] - b[0]);
            push(g('q', () => new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), mat(0, a[1] - 0.02, s * a[0], s > 0 ? 0 : Math.PI, -Math.PI / 2 + ang, 0, w * (1 + 0.04 * (1 - t0)), len, 0.06), i % 2 ? c : c2);
          }
          const v = []; for (const s of [-1, 1]) { const X = s * w * 0.46; const tri = [[X, 0, -d / 2], [X, 0, d / 2], [X, h * 0.95, 0]]; if (s > 0) tri.reverse(); tri.forEach(p => v.push(...p)); }
          const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); tg.computeVertexNormals(); push(tg, new T.Matrix4(), '#efe0c2');
          K.box(0, h - 0.04, 0, w * 1.06, 0.1, 0.13, '#3a2c3c');
          for (const s of [-1, 1]) { K.ball(s * w * 0.53, h + 0.05, 0, 0.075, '#e8b45c'); }
        }); return K;
      },
      // Spitzhelm mit Schwung
      spire(x, y, z, r, h, c, n) { n = n || 8; K.cyl(x, y, z, r * 1.18, h * 0.2, n, c, 0, 0, 0, 0.7); K.cyl(x, y + h * 0.2, z, r * 0.826, h * 0.32, n, '#' + new T.Color(c).offsetHSL(0, 0, 0.03).getHexString(), 0, 0, 0, 0.55); K.cone(x, y + h * 0.52, z, r * 0.454, h * 0.48, n, c); K.ball(x, y + h, z, 0.07, '#e8b45c'); return K; },
      win(x, y, z, ry, s) { s = s || 1; K.at(x, y, z, ry || 0, s, () => { K.box(0, -0.04, 0, 0.3, 0.42, 0.05, '#4b3646'); K.box(0, 0, 0.025, 0.21, 0.33, 0.04, '#ffc868', 1); K.box(0, 0, 0.05, 0.025, 0.33, 0.02, '#4b3646'); K.box(0, 0.15, 0.05, 0.21, 0.025, 0.02, '#4b3646'); K.box(0, -0.08, 0.05, 0.36, 0.05, 0.1, '#7b5a50'); }); return K; },
      door(x, z, ry, s) { s = s || 1; K.at(x, 0, z, ry || 0, s, () => { K.box(0, 0, 0, 0.46, 0.78, 0.07, '#4b3646'); K.box(0, 0.02, 0.03, 0.34, 0.68, 0.06, '#2f7f82'); K.ball(0.1, 0.36, 0.075, 0.03, '#e8b45c'); K.box(0, 0, 0.17, 0.5, 0.07, 0.24, '#a99f98'); }); return K; },
      lamp(x, z, h) { h = h || 1.1; K.cyl(x, 0, z, 0.035, h, 6, '#3a2c3c'); K.box(x, h, z, 0.17, 0.22, 0.17, '#ffd98a', 1); K.cone(x, h + 0.21, z, 0.15, 0.13, 4, '#2f4f58'); return K; },
      flag(x, z, h, c) { K.cyl(x, 0, z, 0.03, h, 6, '#5b4250'); K.box(x + 0.22, h - 0.42, z, 0.4, 0.34, 0.03, c || '#ef7d5b'); K.box(x + 0.22, h - 0.3, z, 0.4, 0.05, 0.036, '#ffe2a8'); K.ball(x, h, z, 0.05, '#e8b45c'); return K; },
      tree(x, z, s, c, seed) { K.cyl(x, 0, z, 0.09 * s, 0.55 * s, 6, '#6a4a48', 0, 0, 0, 0.6); K.blob(x, 0.8 * s, z, 0.42 * s, c || '#5c9a78', 0.9, seed || 1); K.blob(x + 0.2 * s, 0.62 * s, z + 0.1 * s, 0.27 * s, c || '#4f8c72', 0.9, (seed || 1) + 1); K.blob(x - 0.17 * s, 1.05 * s, z - 0.08 * s, 0.25 * s, c || '#74b188', 0.9, (seed || 1) + 2); return K; },
      done() { return join(parts); }, doneGlow() { return glow.length ? join(glow) : null; }, all() { return join(parts.concat(glow)); }
    };
    function join(list) {
      let n = 0; list.forEach(p => { n += p[0].attributes.position.count; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), cl = new Float32Array(n * 3), v = new T.Vector3(), nm = new T.Matrix3(); let o = 0;
      list.forEach(([geo, m, c]) => {
        const a = geo.attributes.position, b = geo.attributes.normal, cnt = a.count; nm.getNormalMatrix(m);
        for (let i = 0; i < cnt; i++, o++) {
          v.fromBufferAttribute(a, i).applyMatrix4(m); pos[o * 3] = v.x; pos[o * 3 + 1] = v.y; pos[o * 3 + 2] = v.z; const ao = 0.72 + 0.28 * Math.min(1, Math.max(0, v.y) / 0.7);
          v.fromBufferAttribute(b, i).applyMatrix3(nm).normalize(); nor[o * 3] = v.x; nor[o * 3 + 1] = v.y; nor[o * 3 + 2] = v.z; const k = list === glow ? 1 : ao;
          cl[o * 3] = c.r * k; cl[o * 3 + 1] = c.g * k; cl[o * 3 + 2] = c.b * k;
        }
      });
      const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(pos, 3)); r.setAttribute('normal', new T.BufferAttribute(nor, 3)); r.setAttribute('color', new T.BufferAttribute(cl, 3)); r.computeBoundingSphere(); return r;
    }
    return K;
  };
})(typeof window !== 'undefined' ? window : globalThis);
