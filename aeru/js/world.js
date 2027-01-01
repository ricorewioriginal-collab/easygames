/* AERU – Welt: Gelände aus Hochflächen, Rampen und Wegen (Höhenfeld), Oberflächen, Wasser, Pflanzen, Kollision.
   Ein Level beschreibt nur Knoten (Hochflächen) und Verbindungen; alles Sichtbare und Begehbare entsteht hier. */
import * as T from 'three';
import { tex, uTime, plant, tufts, fluid, rng, noise2, fbm, sicht } from './kit.js';
const { min, max, abs, sqrt, hypot, floor, PI, sin, cos, atan2 } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
// Abstand Punkt–Strecke, t = Lage auf der Strecke (0..1), s = Seite
function seg(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((px - ax) * dx + (pz - az) * dz) / L2), qx = ax + dx * t - px, qz = az + dz * t - pz; return [sqrt(qx * qx + qz * qz), t]; }

export class World {
  constructor(L, Q, theme) {
    this.L = L; this.Q = Q; this.th = theme; this.g = new T.Group(); this.col = []; this.solids = []; this.r = rng(L.seed || 7);
    const S = this.S = L.size || 240; this.res = S > 300 ? 1.25 : 1; this.N = Math.round(S / this.res) + 1; this.o = -S / 2;
    this.nodes = {}; for (const [k, n] of Object.entries(L.nodes || {})) this.nodes[k] = { id: k, x: n[0], z: n[1], h: n[2], r: n[3], ...(n[4] || {}) };
    this.links = (L.links || []).map(l => ({ a: this.nodes[l[0]], b: this.nodes[l[1]], kind: l[2] || 'ramp', w: l[3]?.w || (l[2] === 'path' ? 5 : 4.6), ...(l[3] || {}) }));
    this.waterY = L.water ?? -99; this.killY = L.kill ?? (this.waterY > -90 ? this.waterY - 0.6 : (L.base?.h ?? 0) - 30);
    this.heights(); this.mesh(); this.water(); this.bridges();
  }
  /* ---------- Höhen */
  hAt(x, z) { // rohe Formel (für Gitter)
    const B = this.L.base || {}, R = this.S / 2; let h = (B.h ?? 0) + (B.amp ?? 1.2) * (fbm(x * (B.f ?? 0.025) + 11, z * (B.f ?? 0.025) - 4) - 0.45) * 2;
    if (B.bowl) { const d = hypot(x - (B.cx || 0), z - (B.cz || 0)) / (B.bowl * R); h -= (1 - min(1, d * d)) * (B.dip || 0); }
    // Bergring am Rand (Weltgrenze)
    const er = max(abs(x), abs(z)) * 0.6 + hypot(x, z) * 0.4, edge = (B.edge ?? 0.82) * R; if (er > edge && B.ring !== 0) { h += this.ringH(x, z, er, edge, R, B); }
    for (const n of Object.values(this.nodes)) {
      const dx = x - n.x, dz = z - n.z, c = cos(n.rot || 0), s = sin(n.rot || 0), u = (dx * c - dz * s) / (n.rx || 1), v = (dx * s + dz * c) / (n.rz || 1), d = hypot(u, v) + (fbm(x * 0.09 + n.x, z * 0.09 + n.z) - 0.5) * (n.wob ?? 3.2);
      const f = d < n.r ? n.h + (n.dome || 0) * (1 - (d / n.r) ** 2) : n.h - (d - n.r) * (n.cliff ?? 2.4) - (n.cliff2 ? max(0, d - n.r - 2) * n.cliff2 : 0);
      h = n.sink ? min(h, d < n.r ? n.h : h) : smax(h, f, n.k ?? 1.6);
    }
    for (const l of this.links) { if (l.kind === 'glide' || l.kind === 'bridge' || l.kind === 'none') continue; const [d, t] = seg(x, z, l.a.x, l.a.z, l.b.x, l.b.z), e = l.kind === 'path' ? t : t * t * (3 - 2 * t), hy = l.a.h + (l.b.h - l.a.h) * e, w = l.w / 2 + (fbm(x * 0.1, z * 0.1) - 0.5) * 1.6; const f = d < w ? hy : hy - (d - w) * (l.side ?? 1.6); h = smax(h, f, 1.2); }
    for (const p of this.L.pits || []) { const d = hypot(x - p[0], z - p[1]); if (d < p[2]) h = min(h, p[3] + (d / p[2]) ** 4 * 2); }
    return h;
  }
  /* Bergring: gezackte Gipfel, Felsstufen mit Simsen (dort wachsen Bäume und Gras), kein glatter Wall */
  ringH(x, z, er, edge, R, B) {
    const q0 = (er - edge) / (R - edge), q = q0 < 1 ? q0 : 1 + (1 - 1 / (1 + (q0 - 1) * 2)) * 0.35, a = atan2(z, x), rg = B.ring ?? 38, vary = 0.75 + 0.5 * fbm(a * 3 + 5, er * 0.03);
    const rid = 1 - abs(fbm(a * 7.5 + 2, q * 1.6 + 9) * 2 - 1), rid2 = 1 - abs(fbm(a * 19 + 7, q * 3 + 1) * 2 - 1);
    const hill = rg * 0.26 * ss(0, 0.62, q) * vary, c = max(0, (q - 0.5) / 0.5);
    let raw = rg * vary * 0.72 * c ** 1.6 + rg * c ** 2 * (rid * rid * 0.42 + rid2 * 0.12);
    if (B.terr === 0) return hill + raw;
    const st = (B.terr ?? 6) * (0.8 + 0.4 * fbm(a * 2 + 1, 3)), w = raw / st + (fbm(x * 0.045 + 4, z * 0.045 - 2) - 0.5) * 0.7, i = floor(w), f = w - i;
    return hill + max(0, (i + ss(0.55, 0.95, f)) * st);
  }
  heights() {
    const N = this.N, H = this.H = new Float32Array(N * N), W = this.W = new Float32Array(N * N * 4), r = this.res, o = this.o;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = this.hAt(o + i * r, o + j * r);
    // Bemalung: Weg, Fels, Zweitboden, Schatten
    const paths = this.links.filter(l => l.kind === 'path' || l.road).map(l => [l.a.x, l.a.z, l.b.x, l.b.z, l.w * 0.42]);
    for (const rd of this.L.roads || []) { const w = rd.w || 2.4; for (let i = 0; i + 1 < rd.p.length; i++) paths.push([rd.p[i][0], rd.p[i][1], rd.p[i + 1][0], rd.p[i + 1][1], w]); }
    this.paths = paths; const th = this.th;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, x = o + i * r, z = o + j * r, hx = H[j * N + min(N - 1, i + 1)] - H[j * N + max(0, i - 1)], hz = H[min(N - 1, j + 1) * N + i] - H[max(0, j - 1) * N + i], sl = hypot(hx, hz) / (2 * r);
      let p = 0; for (const s of paths) { const [d] = seg(x, z, s[0], s[1], s[2], s[3]); if (d < s[4] + 1) p = max(p, 1 - ss(s[4] - 0.6, s[4] + 0.9, d + (noise2(x * 0.7, z * 0.7) - 0.5) * 0.9)); }
      const h = H[k], rock = ss(0.62, 1.0, sl + (noise2(x * 0.2, z * 0.2) - 0.5) * 0.25), sand = this.waterY > -90 ? 1 - ss(this.waterY + 0.3, this.waterY + 1.4, h) : 0, alt = clamp(ss(0.52, 0.72, fbm(x * (th.altF || 0.035) + 3, z * (th.altF || 0.035))) * (th.alt ?? 0.6) + sand);
      W[k * 4] = p * (1 - rock); W[k * 4 + 1] = rock; W[k * 4 + 2] = alt; W[k * 4 + 3] = 0;
    }
    // Schatten in Mulden (einfache Höhlung)
    for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) { const k = j * N + i, a = (H[k - 2] + H[k + 2] + H[k - 2 * N] + H[k + 2 * N]) / 4 - H[k]; W[k * 4 + 3] = clamp(a * 0.45); }
  }
  // Boden unter (x, z) – mit Plattformen, deren Oberkante unter y + Stufe liegt
  ground(x, z, y = 1e9, step = 0.55) { let g = this.terrain(x, z); for (const c of this.col) { if (c.top > y + step || c.top < g) continue; if (this.inside(c, x, z, 0)) g = c.top; } return g; }
  terrain(x, z) { const N = this.N, r = this.res, fx = clamp((x - this.o) / r, 0, N - 1.001), fz = clamp((z - this.o) / r, 0, N - 1.001), i = floor(fx), j = floor(fz), u = fx - i, v = fz - j, H = this.H, k = j * N + i; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + N] * (1 - u) + H[k + N + 1] * u) * v; }
  normal(x, z, out) { const e = 0.6; return out.set(this.terrain(x - e, z) - this.terrain(x + e, z), 2 * e, this.terrain(x, z - e) - this.terrain(x, z + e)).normalize(); }
  inside(c, x, z, rad) { const dx = x - c.x, dz = z - c.z; if (c.r) return dx * dx + dz * dz < (c.r + rad) ** 2; const cs = cos(c.rot || 0), sn = sin(c.rot || 0), u = dx * cs - dz * sn, v = dx * sn + dz * cs; return abs(u) < c.hw + rad && abs(v) < c.hd + rad; }
  // Hindernis: Körper bei (x, z) mit Füßen auf y stößt an Felsen/Mauer/Säule
  blocked(x, z, y, rad = 0.35, step = 0.55) { const B = this.S / 2 - 3; if (abs(x) > B || abs(z) > B) return true; if (this.terrain(x, z) > y + step) return true; for (const c of this.solids) if (c.top > y + step && (c.bot ?? -1e9) < y + 1.1 && this.inside(c, x, z, rad)) return true; for (const c of this.col) if (c.top > y + step && c.top - (c.th || 0.6) < y + 1.1 && this.inside(c, x, z, rad)) return true; return false; }
  addBox(x, z, hw, hd, top, rot = 0, o = {}) { const c = { x, z, hw, hd, top, rot, ...o }; (o.solid ? this.solids : this.col).push(c); return c; }
  addCyl(x, z, r, top, o = {}) { const c = { x, z, r, top, ...o }; (o.solid === false ? this.col : this.solids).push(c); return c; }
  /* ---------- Netz */
  mesh() {
    const N = this.N, r = this.res, o = this.o, H = this.H, P = new Float32Array(N * N * 3), Nn = new Float32Array(N * N * 3), C = new Float32Array(N * N * 3), th = this.th, tint = new T.Color(th.ground || '#ffffff'), c = new T.Color();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = o + i * r, z = o + j * r; P[k * 3] = x; P[k * 3 + 1] = H[k]; P[k * 3 + 2] = z; const hx = H[j * N + min(N - 1, i + 1)] - H[j * N + max(0, i - 1)], hz = H[min(N - 1, j + 1) * N + i] - H[max(0, j - 1) * N + i], l = hypot(hx, 2 * r, hz); Nn[k * 3] = -hx / l; Nn[k * 3 + 1] = 2 * r / l; Nn[k * 3 + 2] = -hz / l; const m = 0.86 + fbm(x * 0.012, z * 0.012) * 0.3; c.copy(tint).multiplyScalar(m); c.toArray(C, k * 3); }
    const ix = new Uint32Array((N - 1) * (N - 1) * 6); let q = 0; for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, d = a + N, e = d + 1; ix[q++] = a; ix[q++] = d; ix[q++] = b; ix[q++] = b; ix[q++] = d; ix[q++] = e; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aW', new T.BufferAttribute(this.W, 4)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere();
    const me = this.ground3d = new T.Mesh(g, terrainMat(th)); me.receiveShadow = true; me.userData.own = 1; this.g.add(me);
  }
  water() { if (this.waterY < -90) { if (this.L.sea) { const f = fluid(this.L.sea, 1600, 1600, 0, this.L.seaY ?? -14, 0, this.th.seaC || {}); this.g.add(f); } return; } const f = fluid(this.th.waterK || 'wasser', this.S * 1.6, this.S * 1.6, 0, this.waterY, 0, this.th.waterC || {}); f.material.transparent = true; this.g.add(f); this.waterMesh = f; }
  /* ---------- Brücken: Holzplanken mit Seilen; begehbar */
  bridges() {
    const wood = new T.MeshStandardMaterial({ map: tex('wood_d'), normalMap: tex('wood_n', false), color: '#c89a6a', roughness: 0.85 }), rope = new T.MeshStandardMaterial({ color: '#8a6a44', roughness: 1 }), G = new T.Group(), plank = new T.BoxGeometry(1, 0.12, 0.5), post = new T.CylinderGeometry(0.08, 0.1, 1.2, 6);
    const pl = [], po = []; for (const l of this.links.filter(l => l.kind === 'bridge')) { const ax = l.a.x, az = l.a.z, bx = l.b.x, bz = l.b.z, len = hypot(bx - ax, bz - az), n = Math.ceil(len / 0.55), ang = atan2(bx - ax, bz - az), w = l.w || 3.2;
      for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = l.a.h + (l.b.h - l.a.h) * t - sin(t * PI) * (l.sag ?? 0.5); pl.push([x, y - 0.06, z, ang, w, (i * 7 % 5) * 0.02]); if (i % 4 === 0) for (const s of [-1, 1]) po.push([x + cos(ang) * s * w * 0.5, y + 0.5, z - sin(ang) * s * w * 0.5]); }
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = l.a.h + (l.b.h - l.a.h) * t - sin(t * PI) * (l.sag ?? 0.5); this.addBox(ax + (bx - ax) * t, az + (bz - az) * t, w * 0.5, len / n * 0.5 + 0.06, y, ang, { th: 0.4, bridge: 1 }); } }
    if (!pl.length) return; const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), I = new T.InstancedMesh(plank, wood, pl.length); pl.forEach((p, i) => { M.compose(v.set(p[0], p[1], p[2]), q.setFromEuler(e.set(p[5], p[3], 0)), s.set(p[4], 1, 1)); I.setMatrixAt(i, M); }); I.castShadow = I.receiveShadow = true; G.add(I);
    const J = new T.InstancedMesh(post, wood, po.length); po.forEach((p, i) => { M.compose(v.set(p[0], p[1], p[2]), q.identity(), s.set(1, 1, 1)); J.setMatrixAt(i, M); }); J.castShadow = true; G.add(J); this.g.add(G); this.ropeMat = rope;
  }
  /* ---------- Pflanzen: Bäume, Büsche, Felsen, Gras */
  plants(avoid) {
    const L = this.L, th = this.th, Q = this.Q, r = this.r, R = this.S / 2, N = this.N, lists = { laub1: [], laub3: [], tanne1: [], tanne2: [], busch1: [], fels1: [] }, gras = [], blume = [];
    const free = (x, z, d) => { for (const a of avoid) if (hypot(x - a[0], z - a[1]) < (a[2] || 3) + d) return false; for (const p of this.paths) if (seg(x, z, p[0], p[1], p[2], p[3])[0] < p[4] + d) return false; return true; };
    const kinds = th.trees || ['laub1', 'laub3', 'busch1'], dens = (L.trees ?? 1) * (Q.trees || 1);
    // Waldrand am Bergring + Streuung im Inneren
    const tries = Math.round(R * R * 0.012 * dens); for (let i = 0; i < tries; i++) { const x = (r() * 2 - 1) * R * 0.92, z = (r() * 2 - 1) * R * 0.92, h = this.terrain(x, z), n = this.normal(x, z, V); if (n.y < 0.86 || h < this.waterY + 0.6) continue; const rim = max(abs(x), abs(z)) > R * 0.62, clump = fbm(x * 0.03 + 9, z * 0.03) > 0.52; if (!rim && !clump && r() > 0.25) continue; if (!free(x, z, 2.4)) continue; const k = kinds[(r() * kinds.length) | 0]; lists[k].push([x, z, r(), 0.8 + r() * 0.6, h]); }
    // Bergsimse: Wald auf den Felsstufen des Rings
    const edge = (L.base?.edge ?? 0.82) * R; if (L.base?.ring !== 0) for (let i = 0; i < tries * 0.9; i++) { const a = r() * PI * 2, d = edge + r() * (R - edge) * 0.85, x = cos(a) * d * 1.08, z = sin(a) * d * 1.08; if (max(abs(x), abs(z)) > R * 0.96) continue; const h = this.terrain(x, z), n = this.normal(x, z, V); if (n.y < 0.9 || h < this.waterY + 0.6) continue; const k = kinds[(r() * kinds.length) | 0]; lists[k].push([x, z, r(), 0.9 + r() * 0.7, h]); }
    for (let i = 0; i < tries * 0.35; i++) { const x = (r() * 2 - 1) * R * 0.95, z = (r() * 2 - 1) * R * 0.95, h = this.terrain(x, z), n = this.normal(x, z, V); if (n.y > 0.9 || n.y < 0.5) continue; lists.fels1.push([x, z, r(), 0.6 + r() * 1.4, h - 0.3]); }
    for (const [k, l] of Object.entries(L.plant || {})) for (const p of l) lists[k].push([p[0], p[1], r(), p[2] || 1, this.terrain(p[0], p[1])]);
    const G = this.g, sn = th.snow || 0; for (const [k, l] of Object.entries(lists)) { if (!l.length) continue; const sc = { laub1: 1.6, laub3: 2.0, tanne1: 1.15, tanne2: 1.1, busch1: 1.1, fels1: 1.0 }[k]; G.add(plant(k, l, k === 'busch1' ? (th.bush || th.leaf) : k === 'fels1' ? th.rockTint : th.leaf, sc, { snow: sn })); if (k !== 'busch1' && k !== 'fels1') for (const t of l) this.addCyl(t[0], t[1], 0.45 * t[3], t[4] + 6); else if (k === 'fels1') for (const t of l) if (t[3] > 1.2) this.addCyl(t[0], t[1], 0.6 * t[3], t[4] + t[3] * 0.9); }
    // Gras: dicht auf flachem, grünem Boden
    if (th.grass && Q.grass) { const n = Math.round((L.grass ?? 1) * Q.grass * 26000 * (this.S / 240) ** 2); for (let i = 0; i < n; i++) { const x = (r() * 2 - 1) * R * 0.9, z = (r() * 2 - 1) * R * 0.9, gi = clamp(floor((x - this.o) / this.res), 0, N - 1) + clamp(floor((z - this.o) / this.res), 0, N - 1) * N, W = this.W; if (W[gi * 4] > 0.25 || W[gi * 4 + 1] > 0.3 || W[gi * 4 + 2] > 0.6) continue; const h = this.terrain(x, z); if (h < this.waterY + 0.25) continue; (r() < (th.flowers ?? 0.06) ? blume : gras).push([x, z, r(), 1, h - 0.03]); } G.add(tufts('gras', gras, th.grass, th.grassH || 0.8)); if (blume.length) G.add(tufts(th.flowerK || 'blume', blume, th.grass, 0.7)); }
  }
}
const V = new T.Vector3();

/* Bodenmaterial: Gras/Zweitboden/Weg/Fels gemischt, Fels dreiseitig projiziert, Muster gegen Kachelwiederholung */
export function terrainMat(th) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0, envMapIntensity: 0.55 });
  const u = { tG: { value: tex((th.tex?.[0] || 'grass') + '_d') }, nG: { value: tex((th.tex?.[0] || 'grass') + '_n', false) }, tR: { value: tex((th.tex?.[1] || 'rock') + '_d') }, nR: { value: tex((th.tex?.[1] || 'rock') + '_n', false) }, tP: { value: tex((th.tex?.[2] || 'cobble') + '_d') }, nP: { value: tex((th.tex?.[2] || 'cobble') + '_n', false) }, tA: { value: tex((th.tex?.[3] || 'forest') + '_d') },
    cG: { value: new T.Color(th.cG || '#9ac85a') }, cR: { value: new T.Color(th.cR || '#c8b8a0') }, cP: { value: new T.Color(th.cP || '#e8dcc8') }, cA: { value: new T.Color(th.cA || '#b8a060') }, uT: uTime };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); sicht(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vP,vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=aW; vP=position; vN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tG,nG,tR,nR,tP,nP,tA; uniform vec3 cG,cR,cP,cA; varying vec4 vW; varying vec3 vP,vN; vec3 bW; float wP,wR,wA;\n' + NGL)
      .replace('#include <map_fragment>', `vec2 q=vP.xz; float mac=fb(q*0.045); float mac2=fb(q*0.21+7.0);
        vec3 G=texture2D(tG,q*0.19).rgb; G=mix(G,texture2D(tG,q*0.047+0.37).rgb,0.45); G*=cG*(0.78+mac*0.5)*(0.9+mac2*0.2);
        vec3 A=texture2D(tA,q*0.16).rgb*cA*(0.85+mac*0.3);
        vec3 Pp=texture2D(tP,q*0.33).rgb*cP;
        bW=pow(abs(normalize(vN)),vec3(4.0)); bW/=(bW.x+bW.y+bW.z); vec3 R=(texture2D(tR,vP.zy*0.12).rgb*bW.x+texture2D(tR,vP.xz*0.12).rgb*bW.y+texture2D(tR,vP.xy*0.12).rgb*bW.z)*cR*(0.85+mac2*0.3);
        vec2 rq=mix(mix(vP.zy,vP.xy,step(bW.x,bW.z)),vP.xz,step(0.5,bW.y)); R=mix(R,texture2D(tR,rq*0.037+0.21).rgb*cR*(0.8+mac*0.4),0.45);
        float strat=n2(vec2(vP.y*0.55+fb(q*0.03)*4.0,mac*2.0)); R*=0.74+strat*0.42; R=mix(R,R*vec3(1.08,0.98,0.86),smoothstep(0.55,0.8,n2(vec2(vP.y*0.18,fb(q*0.02)*3.0))));
        float moss=smoothstep(0.45,0.8,normalize(vN).y+(mac2-0.5)*0.5)*(1.0-smoothstep(0.0,0.3,vW.x)); R=mix(R,G*0.72,moss*0.7);
        wA=smoothstep(0.35,0.75,vW.z+(mac2-0.5)*0.4); wP=smoothstep(0.25,0.6,vW.x+(dot(Pp,vec3(0.33))-0.4)*0.6); wR=smoothstep(0.3,0.7,vW.y+(mac-0.5)*0.3);
        vec3 col=mix(mix(mix(G,A,wA),Pp,wP),R,wR); col*=1.0-vW.w*0.55; diffuseColor.rgb*=col*2.2;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(0.96,0.8,wP)*mix(1.0,0.86,wR);')
      .replace('#include <normal_fragment_maps>', `vec3 ng=texture2D(nG,q*0.19).xyz*2.0-1.0, np=texture2D(nP,q*0.33).xyz*2.0-1.0, nr=texture2D(nR,vP.xz*0.12).xyz*2.0-1.0; vec3 nm=mix(mix(ng*0.7,np*1.2,wP),nr,wR); normal=normalize(normal+(viewMatrix*vec4(nm.x,0.0,-nm.y,0.0)).xyz*0.85);`);
  }; m.customProgramCacheKey = () => 'ae-terrain'; return m;
}
const NGL = 'float h2(vec2 p){vec3 q3=fract(vec3(p.xyx)*0.1031);q3+=dot(q3,q3.yzx+33.33);return fract((q3.x+q3.y)*q3.z);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n2(p)*0.5+n2(p*2.1+3.7)*0.28+n2(p*4.3+1.3)*0.15+n2(p*8.9)*0.07;}';
