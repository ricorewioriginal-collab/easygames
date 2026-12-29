/* Titanparcours – Grafik-Baukasten für TV-Studio und Chaos-Burg (Three.js r128):
   Farben, Materialien, zusammengefasste Bauteile (Batch: viele Teile = wenige Zeichenaufrufe), Partikel, Publikum, LED-Wand, Lichtkegel, Bildnachbearbeitung. */
export const T = window.THREE;
export const PAL = { steel: 0x1a1d24, steel2: 0x353b47, pad: 0xf4560c, amber: 0xffb11f, blue: 0x1f6dff, cyan: 0x45d4ff, red: 0xe8232b, white: 0xf4f7ff, gold: 0xffc93a, mat: 0x262a35, navy: 0x101a3a, black: 0x0b0c11 };
export const FONT = '"Titan Display","Barlow Condensed","Arial Narrow",Arial,sans-serif';
export const lin = c => new T.Color(c).convertSRGBToLinear();
export const cache = {}, C = (k, f) => cache[k] || (cache[k] = f());
export const Q = { aniso: 4 };   // Qualitäts-Merker
export const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Q.aniso; return t; };
export const std = (c, o) => { const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.5, metalness: 0.15 }, o || {})); m.color = lin(c); if (o && o.emissive != null) m.emissive = lin(o.emissive); return m; };
export const glow = (c, o) => { const m = new T.MeshBasicMaterial(Object.assign({ toneMapped: false }, o || {})); m.color = lin(c); return m; };
export const puff = () => C('puff', () => cvs(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
/** LED-Schild */
export const sign = (txt, w = 1024, h = 192, fg = '#ffffff', edge = '#ff6a1a') => cvs(w, h, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#10131c'); gr.addColorStop(1, '#04050a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? edge : 'transparent'; g.beginPath(); const x = W * 0.86 + i * H * 0.16; g.moveTo(x, 0); g.lineTo(x + H * 0.16, 0); g.lineTo(x - H * 0.24, H); g.lineTo(x - H * 0.4, H); g.fill(); } g.restore();
  g.fillStyle = edge; g.fillRect(0, 0, H * 0.1, H); g.fillRect(0, H * 0.94, W, H * 0.06);
  g.fillStyle = fg; g.shadowColor = edge; g.shadowBlur = H * 0.12; let fs = H * 0.66; const s = txt.toUpperCase(); do { g.font = `italic 800 ${fs}px ${FONT}`; fs -= 4; } while (g.measureText(s).width > W * 0.78 && fs > 20);
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, H * 0.32, H / 2 + H * 0.03);
});

// ---------------------------------------------------------------- Materialien (Farbe je Bauteil über Vertexfarben)
export function materials(base = 'assets/tex/') {
  const L = new T.TextureLoader(), tex = (f, srgb) => { const t = L.load(base + f); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Q.aniso; if (srgb) t.encoding = T.sRGBEncoding; return t; };
  const x = { rubber: tex('rubber_d.jpg', 1), rubberN: tex('rubber_n.jpg'), metal: tex('metal_d.jpg', 1), metalN: tex('metal_n.jpg'), wood: tex('wood_d.jpg', 1), woodN: tex('wood_n.jpg') }, vc = { vertexColors: true };
  const M = {
    tx: x,
    vinyl: std(0xffffff, Object.assign({ roughness: 0.42, metalness: 0, envMapIntensity: 0.75, normalMap: x.rubberN, normalScale: new T.Vector2(0.12, 0.12) }, vc)),
    mat: std(0xffffff, Object.assign({ map: x.rubber, normalMap: x.rubberN, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.86, metalness: 0, envMapIntensity: 0.35 }, vc)),
    steel: std(0xffffff, Object.assign({ roughness: 0.36, metalness: 0.85, envMapIntensity: 1.1 }, vc)),
    plate: std(0xffffff, Object.assign({ map: x.metal, normalMap: x.metalN, roughness: 0.42, metalness: 0.65, envMapIntensity: 1.0 }, vc)),
    chrome: std(0xffffff, Object.assign({ roughness: 0.13, metalness: 1, envMapIntensity: 1.5 }, vc)),
    wood: std(0xffffff, Object.assign({ map: x.wood, normalMap: x.woodN, roughness: 0.58, metalness: 0, envMapIntensity: 0.5 }, vc)),
    rope: std(0xffffff, Object.assign({ roughness: 0.95, metalness: 0, map: cvs(64, 128, (g, w, h) => { g.fillStyle = '#ddd'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = 7; for (let y = -w; y < h + w; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.7); g.stroke(); } }) }, vc)),
    glow: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    glass: new T.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.16, envMapIntensity: 1.6, depthWrite: false, side: T.DoubleSide }),
    lambert: new T.MeshLambertMaterial({ vertexColors: true })
  };
  M.mat.color.setScalar(2.4); M.rope.map.wrapS = M.rope.map.wrapT = T.RepeatWrapping; return M;
}

// ---------------------------------------------------------------- Geometrien
function rbox(w, h, d, r, s = 2) {   // abgerundeter Quader
  return C(`rb${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${r}`, () => {
    r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3); if (r <= 0.004) return metr(new T.BoxGeometry(w, h, d)); const n = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nn = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); 
      const ax = Math.abs(x) > 0.499, ay = Math.abs(y) > 0.499; const kx = Math.round((x + 0.5) * n), ky = Math.round((y + 0.5) * n), kz = Math.round((z + 0.5) * n), t = k => k <= s ? -1 + k / s : k >= n - s ? (k - (n - s)) / s : 0;
      const q = new T.Vector3(t(kx), t(ky), t(kz)); if (ax) q.x = Math.sign(x); if (ay) q.y = Math.sign(y); if (Math.abs(z) > 0.499) q.z = Math.sign(z); q.normalize(); c.set(kx <= s ? -hx : hx, ky <= s ? -hy : hy, kz <= s ? -hz : hz); v.copy(c).addScaledVector(q, r); p.setXYZ(i, v.x, v.y, v.z); nn.setXYZ(i, q.x, q.y, q.z); }
    return metr(g);
  });
}
/** Texturkoordinaten in Metern (Kachelung unabhängig von der Bauteilgröße) */
function metr(g, k = 0.5) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); else if (az >= ax) u.setXY(i, p.getX(i) * k, p.getY(i) * k); else u.setXY(i, p.getZ(i) * k, p.getY(i) * k); } return g; }
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _p = new T.Vector3(), _n = new T.Matrix3(), _v = new T.Vector3(), UP = new T.Vector3(0, 1, 0);

/** Sammelt Bauteile und fasst sie je Material (und je Streckenabschnitt) zu einem Netz zusammen */
export class Batch {
  constructor(M, chunk = 0) { this.M = M; this.chunk = chunk; this.parts = {}; this.col = {}; }
  geo(g, mat, color, m) { const key = mat + (this.chunk ? '|' + Math.floor(m.elements[12] / this.chunk) : ''); (this.parts[key] = this.parts[key] || []).push({ g, m: m.clone(), c: this.col[color] || (this.col[color] = lin(color)) }); return this; }
  at(g, mat, color, p, r, s) { _p.set(p[0], p[1], p[2]); r ? _q.setFromEuler(_e.set(r[0], r[1], r[2])) : _q.identity(); s ? _s.set(s[0], s[1], s[2]) : _s.set(1, 1, 1); return this.geo(g, mat, color, _m.compose(_p, _q, _s)); }
  box(w, h, d, p, color, mat = 'vinyl', rad = 0, r) { return this.at(rad ? rbox(w, h, d, rad) : C(`bx${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`, () => metr(new T.BoxGeometry(w, h, d))), mat, color, p, r); }
  cyl(r1, r2, h, p, color, mat = 'steel', r, seg = 16, open = false) { return this.at(C(`cy${(r1 / r2).toFixed(3)}|${seg}|${open}`, () => new T.CylinderGeometry(r1 / r2, 1, 1, seg, 1, open)), mat, color, p, r, [r2, h, r2]); }
  sph(rad, p, color, mat = 'vinyl', s) { return this.at(rad < 0.12 ? C('sphS', () => new T.SphereGeometry(1, 8, 6)) : C('sph', () => new T.SphereGeometry(1, 28, 18)), mat, color, p, null, s ? [rad * s[0], rad * s[1], rad * s[2]] : [rad, rad, rad]); }
  tor(R, r, p, color, mat = 'chrome', rot, arc) { return this.at(C(`to${(r / R).toFixed(3)}|${arc || 0}`, () => new T.TorusGeometry(1, r / R, 10, 28, arc || Math.PI * 2)), mat, color, p, rot, [R, R, R]); }
  tube(pts, r, color, mat = 'steel', n = 60) { return this.geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new T.Vector3(p[0], p[1], p[2]))), n, r, 8, false), mat, color, _m.identity().clone()); }
  beam(a, b, t, color = PAL.steel, mat = 'steel', seg = 6) { _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _v.length(); if (len < 1e-4) return this; _q.setFromUnitVectors(UP, _v.multiplyScalar(1 / len)); _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return this.geo(C('bm' + seg, () => new T.CylinderGeometry(0.5, 0.5, 1, seg, 1, true)), mat, color, _m.compose(_p, _q, _s.set(t, len, t))); }
  /** Gittermast (achsparallel) */
  truss(a, b, w = 0.45, step = 0.7, color = PAL.steel) {
    const ax = [0, 1, 2].find(i => Math.abs(a[i] - b[i]) > 1e-6), [p, q] = [0, 1, 2].filter(i => i !== ax), h = w / 2, len = Math.abs(b[ax] - a[ax]), cor = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => { const A = a.slice(), B = b.slice(); A[p] += u; A[q] += v; B[p] += u; B[q] += v; return [A, B]; });
    cor.forEach(([A, B]) => this.beam(A, B, 0.07, color, 'steel', 7)); const n = Math.max(1, Math.round(len / step)), at = (c, t) => cor[c][0].map((v, i) => v + (cor[c][1][i] - v) * t);
    for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) { if (f % 2 && this.lite) continue; const c0 = i % 2 ? f : (f + 1) % 4, c1 = i % 2 ? (f + 1) % 4 : f; this.beam(at(c0, i / n), at(c1, (i + 1) / n), 0.034, color, 'steel', 4); } return this;
  }
  build(parent, o = {}) {
    const out = [];
    for (const key in this.parts) {
      const L = this.parts[key], mk = key.split('|')[0]; let nv = 0, ni = 0; for (const p of L) { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), K = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, i = 0;
      for (const p of L) { const a = p.g.attributes.position, n = p.g.attributes.normal, u = p.g.attributes.uv, c = a.count; _n.getNormalMatrix(p.m); for (let k = 0; k < c; k++) { _v.fromBufferAttribute(a, k).applyMatrix4(p.m); P[(v + k) * 3] = _v.x; P[(v + k) * 3 + 1] = _v.y; P[(v + k) * 3 + 2] = _v.z; _v.fromBufferAttribute(n, k).applyMatrix3(_n).normalize(); N[(v + k) * 3] = _v.x; N[(v + k) * 3 + 1] = _v.y; N[(v + k) * 3 + 2] = _v.z; U[(v + k) * 2] = u.getX(k); U[(v + k) * 2 + 1] = u.getY(k); K[(v + k) * 3] = p.c.r; K[(v + k) * 3 + 1] = p.c.g; K[(v + k) * 3 + 2] = p.c.b; } const ix = p.g.index, m = ix ? ix.count : c; for (let k = 0; k < m; k++) I[i + k] = (ix ? ix.getX(k) : k) + v; v += c; i += m; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('color', new T.BufferAttribute(K, 3)); g.setIndex(new T.BufferAttribute(I, 1));
      const me = new T.Mesh(g, this.M[mk]); const sh = mk !== 'glow' && mk !== 'glass'; me.castShadow = sh && o.cast !== false; me.receiveShadow = sh; if (mk === 'glass') me.renderOrder = 3; me.userData.own = true; parent.add(me); out.push(me);
    }
    this.parts = {}; return out;
  }
}
/** Gruppe samt eigener Geometrien freigeben */
export function drop(root) { const keep = new Set(Object.values(cache)); root.traverse(o => { if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); if (o.userData.mat) [].concat(o.material).forEach(m => { if (m.map && !keep.has(m.map)) m.map.dispose(); m.dispose(); }); }); if (root.parent) root.parent.remove(root); }

// ---------------------------------------------------------------- Partikel: alle Teilchen in zwei Zeichenaufrufen
export class Particles {
  constructor(scene, n = 700) {
    this.n = n; this.i = 0; this.p = []; const mk = add => { const g = new T.BufferGeometry(), A = (k, s) => { const a = new T.BufferAttribute(new Float32Array(n * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }; const r = { pos: A('position', 3), col: A('col', 4), siz: A('siz', 1) };
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, uniforms: { map: { value: puff() }, k: { value: 500 } }, vertexShader: 'attribute vec4 col; attribute float siz; varying vec4 vC; uniform float k; void main(){ vC = col; vec4 e = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * e; gl_PointSize = siz > 0.0 ? clamp(siz * k / -e.z, 1.0, 420.0) : 0.0; }', fragmentShader: 'uniform sampler2D map; varying vec4 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); float a = t.a * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC.rgb, a); }' });
      const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; scene.add(o); r.m = m; r.o = o; return r; };
    this.L = [mk(false), mk(true)]; for (let i = 0; i < n; i++) this.p.push({ life: 0 });
  }
  size(h, fov) { const k = h / (2 * Math.tan(fov * Math.PI / 360)); this.L.forEach(l => { l.m.uniforms.k.value = k; }); }
  emit(x, y, z, vx, vy, vz, o) { const p = this.p[this.i]; this.i = (this.i + 1) % this.n; const c = C('pc' + (o.c == null ? 0xffffff : o.c), () => new T.Color(o.c == null ? 0xffffff : o.c)); p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.r = c.r; p.gr = c.g; p.b = c.b; p.s = o.s || 0.3; p.life = p.max = o.life || 0.6; p.g = o.g || 0; p.grow = o.grow || 0; p.a = o.a == null ? 0.8 : o.a; p.add = !!o.add; p.floor = o.floor; p.drag = o.drag || 0; p.flut = o.flut || 0; }
  update(dt) {
    for (let i = 0; i < this.n; i++) { const p = this.p[i], A = this.L[p.add ? 1 : 0], B = this.L[p.add ? 0 : 1]; B.siz.array[i] = 0; if (p.life <= 0) { A.siz.array[i] = 0; continue; } p.life -= dt; p.vy -= p.g * dt; if (p.drag) { const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.x += p.vx * dt + (p.flut ? Math.sin(p.life * 9 + i) * p.flut * dt : 0); p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.grow * dt; if (p.floor != null && p.y < p.floor) p.life = 0; const f = Math.max(0, p.life / p.max); A.pos.setXYZ(i, p.x, p.y, p.z); A.col.setXYZW(i, p.r, p.gr, p.b, p.a * f); A.siz.array[i] = p.life > 0 ? p.s : 0; }
    for (const l of this.L) { l.pos.needsUpdate = l.col.needsUpdate = l.siz.needsUpdate = true; }
  }
}

// ---------------------------------------------------------------- Publikum: echte Menschen als animierte Tafeln (assets/tex/crowd.webp: 16 Personen × 8 Haltungen)
export class Crowd {
  /** seats: [{x,y,z,ry?}], wrap: Breite, mit der die Reihen der Kamera folgen (0 = fest) */
  constructor(scene, seats, { base = 'assets/tex/', wrap = 0, tint = 0x8ea6d8, dim = 0.62, scale = 1 } = {}) {
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1.2, 1.5); q.translate(0, 0.75 - 0.03, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const n = seats.length, a = new Float32Array(n * 4), b = new Float32Array(n * 4); seats.forEach((s, i) => { a.set([s.x, s.y, s.z, s.ry || 0], i * 4); b.set([(Math.random() * 16) | 0, Math.random() * 10, 0.85 + Math.random() * 0.4, 0.75 + Math.random() * 0.35], i * 4); }); g.setAttribute('ip', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('id', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = n;
    const t = new T.TextureLoader().load(base + 'crowd.webp'); t.encoding = T.sRGBEncoding; t.minFilter = T.LinearMipmapLinearFilter;
    this.u = { map: { value: t }, t: { value: 0 }, e: { value: 0.3 }, cx: { value: 0 }, wr: { value: wrap }, tint: { value: lin(tint) }, dim: { value: dim }, sc: { value: scale }, wash: { value: new T.Color(0, 0, 0) }, fc: { value: new T.Color(0, 0, 0) }, fn: { value: 20 }, ff: { value: 90 } };
    this.m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.u, side: T.DoubleSide,
      vertexShader: 'attribute vec4 ip, id; uniform float t, e, cx, wr, sc; varying vec2 vU; varying float vL, vD, vS; void main(){ vec3 b = ip.xyz; if (wr > 0.0) b.x = cx - wr * 0.5 + mod(b.x - cx + wr * 0.5, wr); float ph = id.y; float up = step(0.5 + 0.35 * sin(ph * 3.1), e); float fr = up > 0.5 ? 4.0 + floor(mod(t * 5.0 * id.z + ph, 4.0)) : floor(mod(t * 4.0 * id.z + ph, 4.0)); vU = vec2((id.x + uv.x) / 16.0, 1.0 - (fr + 1.0 - uv.y) / 8.0); vec3 p = position * sc; p.y += abs(sin(t * (3.0 + e * 5.0) * id.z + ph)) * (0.02 + e * 0.17) * sc; float c = cos(ip.w), s = sin(ip.w); vec3 w = b + vec3(p.x * c, p.y, -p.x * s); vL = id.w * (0.55 + 0.45 * uv.y); vS = b.x; vec4 v = viewMatrix * vec4(w, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 tint, wash, fc; uniform float dim, t, fn, ff; varying vec2 vU; varying float vL, vD, vS; void main(){ vec4 c = texture2D(map, vU); if (c.a < 0.45) discard; vec3 l = pow(c.rgb, vec3(2.2)); float sw = 0.5 + 0.5 * sin(vS * 0.22 - t * 1.3); vec3 col = l * dim * vL * mix(tint, vec3(1.0), 0.35) * (0.7 + 0.6 * sw) + l * wash; col = mix(col, fc, smoothstep(fn, ff, vD)); gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0); }' }));
    this.m.frustumCulled = false; scene.add(this.m);
  }
  update(t, e, cx) { this.u.t.value = t; this.u.e.value = e; this.u.cx.value = cx || 0; }
}

// ---------------------------------------------------------------- Lichtkegel (weicher Rand, Instanzen)
export class Beams3D {
  constructor(scene, n, len = 13, r = 1.5) { const c = new T.ConeGeometry(r, len, 24, 1, true); c.translate(0, -len / 2, 0); this.mesh = new T.InstancedMesh(c, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, len: { value: len }, red: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV; varying float vH; varying vec3 vC; uniform float len; void main(){ vH = -position.y / len; vC = instanceColor; mat4 m = modelViewMatrix * instanceMatrix; vec4 p = m * vec4(position, 1.0); vN = normalize(mat3(m) * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 vN, vV; varying float vH; varying vec3 vC; uniform float k, red; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); float a = f * pow(1.0 - vH, 1.6) * 0.42 * k; gl_FragColor = vec4(mix(vC, vec3(1.0, 0.08, 0.05), red), a); }' }), n); this.mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; scene.add(this.mesh); this.n = n; this.d = new T.Object3D(); this.c = new T.Color(); }
  set(i, p, rx, rz, color, s = 1) { const d = this.d; d.position.set(p[0], p[1], p[2]); d.rotation.set(rx, 0, rz); d.scale.set(s, s, s); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix); if (color != null) { this.mesh.instanceColor.setXYZ(i, ...this.c.set(color).toArray()); this.mesh.instanceColor.needsUpdate = true; } this.mesh.instanceMatrix.needsUpdate = true; }
}

// ---------------------------------------------------------------- LED-Wand: laufende Muster + Schrift, reagiert auf das Spielgeschehen
export class LedWall {
  constructor(w, h, tile = 26) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; this.g = cv.getContext('2d'); this.tx = new T.CanvasTexture(cv); this.tx.wrapS = T.RepeatWrapping; this.tx.anisotropy = Q.aniso; this.u = { t: { value: 0 }, map: { value: this.tx }, a: { value: new T.Color(0xff6a1a) }, b: { value: new T.Color(0x1f6dff) }, rep: { value: w / tile }, asp: { value: tile / h }, e: { value: 0.3 }, k: { value: 1 }, dots: { value: 1 } };
    this.mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 vU; varying float vD; uniform float t, rep, asp, e, k, dots; uniform vec3 a, b; uniform sampler2D map;
      float tri(float x){ return abs(fract(x) - 0.5) * 2.0; }
      void main(){ vec2 p = vec2(vU.x * rep, vU.y); vec2 q = vec2(p.x * asp, p.y); vec2 cell = q * 58.0; vec2 c = (floor(cell) + 0.5) / 58.0;
        float w1 = smoothstep(0.42, 0.5, tri(c.x * 0.55 - c.y * 0.55 - t * 0.10)) , w2 = smoothstep(0.80, 0.98, tri(c.x * 1.3 + c.y * 1.3 + t * 0.16));
        float bar = step(c.y, 0.10 + 0.55 * abs(sin(floor(c.x * 7.0) * 1.7 + t * (1.3 + e * 4.0)) * sin(floor(c.x * 7.0) * 0.61 + t * 0.9)) * (0.35 + e * 0.8));
        vec3 col = b * (0.10 + 0.32 * w1) + a * 0.42 * w2 + mix(b, a, c.y * 1.5) * bar * 0.28; col *= 0.75 + 0.35 * sin(c.y * 3.14);
        vec4 m = texture2D(map, vec2(p.x, p.y)); col = mix(col * (1.0 - 0.55 * m.a), m.rgb * 1.15, m.a);
        float d = length(fract(cell) - 0.5), far = smoothstep(18.0, 7.0, vD) * dots; col *= mix(1.0, smoothstep(0.52, 0.30, d) * 1.5, far);
        gl_FragColor = vec4(col * k, 1.0); }` })); this.key = '';
  }
  /** Text auf die Wand (eine Kachel wiederholt sich); lines: [[text, Farbe, Größe 0…1]] */
  text(lines, key) { key = key || JSON.stringify(lines); if (key === this.key) return; this.key = key; const g = this.g; g.clearRect(0, 0, 1024, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach(([s, c, z], i) => { let fs = 256 * (z || 0.5); do { g.font = `italic 800 ${fs}px ${FONT}`; fs -= 4; } while (g.measureText(s).width > 940 && fs > 20); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 14; g.fillText(s, 512, 256 * (n === 1 ? 0.52 : 0.34 + i * 0.36)); }); g.shadowBlur = 0; this.tx.needsUpdate = true; }
}

// ---------------------------------------------------------------- Bildnachbearbeitung: Leuchten (Bloom), Farblook, Vignette
export class Post {
  constructor(r) { this.r = r; this.on = true; this.bloom = 0.85; this.fade = 0; this.look = new T.Vector4(1, 1, 1, 1); const quad = new T.PlaneGeometry(2, 2); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.q = new T.Mesh(quad); this.q.frustumCulled = false; this.sc.add(this.q); const V = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', S = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false });
    this.mB = S({ m: { value: null }, px: { value: new T.Vector2() } }, 'varying vec2 v; uniform sampler2D m; uniform vec2 px; vec3 b(vec2 o){ vec3 c = texture2D(m, v + o * px).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(0.72, 1.0, l); } void main(){ gl_FragColor = vec4((b(vec2(-1.0,-1.0)) + b(vec2(1.0,-1.0)) + b(vec2(-1.0,1.0)) + b(vec2(1.0,1.0))) * 0.25, 1.0); }');
    this.mD = S({ m: { value: null }, d: { value: new T.Vector2() } }, 'varying vec2 v; uniform sampler2D m; uniform vec2 d; void main(){ vec3 c = texture2D(m, v).rgb * 0.227; c += (texture2D(m, v + d * 1.385).rgb + texture2D(m, v - d * 1.385).rgb) * 0.316; c += (texture2D(m, v + d * 3.231).rgb + texture2D(m, v - d * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }');
    this.mC = S({ m: { value: null }, b1: { value: null }, b2: { value: null }, k: { value: 0.8 }, fade: { value: 0 }, t: { value: 0 }, sat: { value: 1.08 }, tint: { value: new T.Color(1, 1, 1) }, vig: { value: 0.55 } }, `varying vec2 v; uniform sampler2D m, b1, b2; uniform float k, fade, t, sat, vig; uniform vec3 tint; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(m, v).rgb; vec3 g = texture2D(b1, v).rgb * 0.55 + texture2D(b2, v).rgb * 0.8; c = 1.0 - (1.0 - c) * (1.0 - clamp(g * k, 0.0, 1.0)); float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat); c = mix(c, c * c * (3.0 - 2.0 * c), 0.28); c *= mix(vec3(0.93, 0.98, 1.08), vec3(1.05, 1.0, 0.94), smoothstep(0.1, 0.8, l)) * tint;
      vec2 q = v - 0.5; c *= 1.0 - vig * smoothstep(0.25, 0.95, dot(q, q) * 2.1); c += (h(v * 811.0 + t) - 0.5) * 0.018; gl_FragColor = vec4(c * (1.0 - fade), 1.0); }`); }
  size(w, h) { [this.a, this.h1, this.h2, this.q1, this.q2].forEach(t => t && t.dispose()); const gl2 = this.r.capabilities.isWebGL2, o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, encoding: T.sRGBEncoding }; this.a = gl2 && this.msaa !== false ? new T.WebGLMultisampleRenderTarget(w, h, o) : new T.WebGLRenderTarget(w, h, o); if (this.a.samples) this.a.samples = 4; const s = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: false }, x = (k) => new T.WebGLRenderTarget(Math.max(2, (w / k) | 0), Math.max(2, (h / k) | 0), s); this.h1 = x(4); this.h2 = x(4); this.q1 = x(12); this.q2 = x(12); }
  pass(mat, to) { this.q.material = mat; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  begin() { this.r.setRenderTarget(this.on ? this.a : null); }
  end(t) {
    if (!this.on) return; const r = this.r, ac = r.autoClear; r.autoClear = false; r.setScissorTest(false); const B = this.mB.uniforms, D = this.mD.uniforms, U = this.mC.uniforms, h1 = this.h1, h2 = this.h2, q1 = this.q1, q2 = this.q2; B.m.value = this.a.texture; B.px.value.set(1 / this.a.width, 1 / this.a.height); this.pass(this.mB, h1); D.m.value = h1.texture; D.d.value.set(1 / h1.width, 0); this.pass(this.mD, h2); D.m.value = h2.texture; D.d.value.set(0, 1 / h1.height); this.pass(this.mD, h1);
    D.m.value = h1.texture; D.d.value.set(1 / q1.width, 0); this.pass(this.mD, q1); D.m.value = q1.texture; D.d.value.set(0, 1 / q1.height); this.pass(this.mD, q2); D.m.value = q2.texture; D.d.value.set(2 / q1.width, 0); this.pass(this.mD, q1); D.m.value = q1.texture; D.d.value.set(0, 2 / q1.height); this.pass(this.mD, q2);
    U.m.value = this.a.texture; U.b1.value = h1.texture; U.b2.value = q2.texture; U.k.value = this.bloom; U.fade.value = this.fade; U.t.value = t % 10; this.pass(this.mC, null); r.autoClear = ac;
  }
}
