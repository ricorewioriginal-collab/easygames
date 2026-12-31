/* Urwaldlager – Pflanzen: Blattflächen aus dem eigenen Blatt-Atlas (textures/laub*.webp) auf modellierten Stämmen, Wedeln und Ästen.
   Regenwald, Burgwald, Savanne und Insel. Gleiche Teile wirken in allen Kulissen und Prüfungen (Namen siehe install). */
(function () {
  'use strict';
  const UL = window.UL, T = THREE;
  const F = UL.Flora = { t: { value: 0 } };
  const rng = new UL.RNG(4711), rr = (a, b) => rng.range(a, b), V = (x, y, z) => new T.Vector3(x, y, z);
  const Q = () => UL.R.quality(), sonneD = { value: V(0.5, 0.8, 0.3) }, sonneC = { value: new T.Color(1, 1, 1) };
  F.sonne = (d, c) => { sonneD.value.copy(d).normalize(); sonneC.value.copy(c); };
  // Felder im Atlas (x, y, Breite, Höhe von 2048)
  const FELD = { palme: [0, 0, 1024, 512], farn: [1024, 0, 1024, 512], banane: [0, 512, 1024, 512], monstera: [1024, 512, 512, 512], ohr: [1536, 512, 512, 512], faecher: [0, 1024, 512, 512], laub1: [512, 1024, 512, 512], laub2: [1024, 1024, 512, 512], gras: [1536, 1024, 512, 512], ranke: [0, 1536, 512, 512], bluete: [512, 1536, 512, 512], laubboden: [1024, 1536, 512, 512], moos: [1536, 1536, 512, 512] };
  const uvOf = (f, u, v) => { const r = FELD[f], e = 3; return [(r[0] + e + u * (r[2] - 2 * e)) / 2048, 1 - (r[1] + e + (1 - v) * (r[3] - 2 * e)) / 2048]; };

  let atlas = null; const matC = {};
  const tex = () => atlas || (atlas = ['laub', 'laub_n'].map((n, i) => { const t = new T.TextureLoader().load((UL.base || '') + 'textures/' + n + '.webp'); if (!i) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Q() === 'low' ? 2 : 8; t.userData = { keep: true }; return t; }));
  // Blattwerk: beidseitig, durchscheinend im Gegenlicht, wiegt sich im Wind. ton = Farbton-Faktor (z. B. dürr)
  function laub(sway = 0.05, ton = 0xffffff, durch = 0.42) {
    const key = sway + '/' + ton + '/' + durch; if (matC[key]) return matC[key];
    const [map, nm] = tex(), low = Q() === 'low';
    const m = new T.MeshStandardMaterial({ map, normalMap: low ? null : nm, normalScale: new T.Vector2(0.75, 0.75), alphaTest: 0.36, side: T.DoubleSide, roughness: 0.56, metalness: 0, vertexColors: true, envMapIntensity: 0.62, color: new T.Color(ton) });
    const wind = s => s.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float ph = modelMatrix[3].x + modelMatrix[3].z; float gy = position.y;
        #ifdef USE_INSTANCING
          ph += instanceMatrix[3].x * .7 + instanceMatrix[3].z * .9; gy *= length(instanceMatrix[1].xyz);
        #endif
          float k = ${sway.toFixed(3)} * min(gy, 9.); float w = uT * 1.25 + ph; transformed.x += (sin(w + position.y * .6) + .45 * sin(w * 2.3 + position.x * 2.)) * k; transformed.z += (cos(w * .9 + position.x) + .4 * sin(w * 2.7 + position.z * 2.)) * k * .7; transformed.y += sin(uT * 3.1 + ph + position.x * 3. + position.z * 2.) * ${(Math.min(0.02, sway * 0.35)).toFixed(4)}; }`);
    m.onBeforeCompile = sh => {
      sh.uniforms.uT = F.t; sh.uniforms.sD = sonneD; sh.uniforms.sC = sonneC; sh.vertexShader = 'uniform float uT;\n' + wind(sh.vertexShader);
      sh.fragmentShader = 'uniform vec3 sD, sC;\n' + sh.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
        .replace('#include <alphatest_fragment>', 'vec2 mq = fwidth(vMapUv) * 2048.; diffuseColor.a *= 1. + clamp(log2(max(mq.x, mq.y)), 0., 5.) * .16;\n#include <alphatest_fragment>')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { vec3 L = normalize((viewMatrix * vec4(sD, 0.)).xyz); float g = pow(saturate(dot(normalize(vViewPosition), -L) * .5 + .5), 2.5); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.15, 1.2, .55) * sC * ${durch.toFixed(2)} * g * vColor.g; }`);
    };
    m.customProgramCacheKey = () => 'laub' + sway + durch + low; m.userData.keep = true;
    const d = new T.MeshDepthMaterial({ map, alphaTest: 0.36, side: T.DoubleSide }); d.onBeforeCompile = sh => { sh.uniforms.uT = F.t; sh.vertexShader = 'uniform float uT;\n' + wind(sh.vertexShader); }; d.customProgramCacheKey = () => 'laubtiefe' + sway; d.userData.keep = true; m.userData.depth = d;
    return matC[key] = m;
  }
  F.laub = laub;

  // ---------- Geometrie sammeln ----------
  class Geo {
    constructor(f = 'laub1') { this.f = f; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
    v(p, n, u, v, c = 1) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.f ? this.u.push(...uvOf(this.f, u, v)) : this.u.push(u, v); this.c.push(c, c, c); return this.p.length / 3 - 1; }
    quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    build() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.userData.keep = true; return g; }
    // gebogenes Blatt: Ansatz o, Richtung yaw, Anstieg up, Länge L, Breite W, Durchhang sag; Stiel = Anteil ohne Fläche (steckt im Atlas)
    blatt(f, o, yaw, up, L, W, sag, n = 7, fold = 0.22, hell = 1, rolle = 0) {
      this.f = f; const dx = Math.sin(yaw), dz = Math.cos(yaw); let prev = null; const c = o.clone(), st = L / n, S = V(dz, 0, -dx), Tn = V(0, 0, 0), N = V(0, 0, 0), U = V(0, 1, 0);
      for (let k = 0; k <= n; k++) {
        const t = k / n, w = up - sag * t * 1.5; Tn.set(dx * Math.cos(w), Math.sin(w), dz * Math.cos(w)); N.crossVectors(Tn, S).normalize(); if (N.dot(U) < 0 && Math.abs(w) < 1.5) N.negate();
        const s2 = S.clone().applyAxisAngle(Tn, rolle), n2 = N.clone().applyAxisAngle(Tn, rolle), falt = fold * W * (0.35 + 0.65 * Math.sin(Math.min(1, t * 1.2) * Math.PI));
        const row = [-1, 0, 1].map(s => this.v(c.clone().addScaledVector(s2, s * W / 2 * Math.sqrt(1 - fold * fold)).addScaledVector(n2, Math.abs(s) * falt * 0.6), n2.clone().addScaledVector(s2, s * 0.35).addScaledVector(U, 0.35).normalize(), t, (s + 1) / 2, hell * (0.5 + 0.5 * Math.min(1, t * 1.7))));
        if (prev) { this.quad(prev[0], row[0], row[1], prev[1]); this.quad(prev[1], row[1], row[2], prev[2]); } prev = row; c.addScaledVector(Tn, st);
      }
    }
    // Zweigkarte in der Krone: Normale zeigt vom Kronenmittelpunkt weg, innen und unten dunkler; leicht gewölbt
    karte(f, c, s, mitte, rad, flach = 0) {
      this.f = f; const nr = c.clone().sub(mitte), tief = UL.clamp(nr.length() / rad, 0, 1.2); nr.y += rad * 0.3; nr.normalize();
      const aus = nr.clone().add(V(rr(-0.7, 0.7), rr(-0.4, 0.5), rr(-0.7, 0.7))).normalize(), X = new T.Vector3().crossVectors(V(0, 1, 0.01), aus).normalize().applyAxisAngle(aus, rr(0, 6.28)).multiplyScalar(s / 2), Y = new T.Vector3().crossVectors(aus, X).multiplyScalar(1 - flach * 0.3);
      const h = (0.24 + 0.76 * Math.pow(tief, 1.7)) * UL.clamp(0.72 + (c.y - mitte.y) / rad * 0.38, 0.42, 1.08), P = (a, b) => c.clone().addScaledVector(X, a).addScaledVector(Y, b).addScaledVector(aus, -(a * a + b * b) * s * 0.11), I = [];
      const NN = (a, b) => nr.clone().addScaledVector(X, a / s * 0.9).addScaledVector(Y, b / s * 0.9).normalize();
      for (const b of [-1, 0, 1]) for (const a of [-1, 0, 1]) I.push(this.v(P(a, b), NN(a, b), (a + 1) / 2, (b + 1) / 2, h));
      for (const k of [0, 1, 3, 4]) this.quad(I[k], I[k + 1], I[k + 4], I[k + 3]);
    }
    // Stamm entlang einer Kurve; fl = Brettwurzeln, narbe = Ringe (Palme)
    stamm(pts, rad, seg = 12, fl = 0, narbe = 0) {
      this.f = null; const cv = new T.CatmullRomCurve3(pts), n = Math.max(6, pts.length * 3), L = cv.getLength(), fr = cv.computeFrenetFrames(n, false); let prev = null; const p = V(0, 0, 0), ph = rr(0, 6);
      for (let k = 0; k <= n; k++) {
        const t = k / n; cv.getPointAt(t, p); const row = [];
        for (let j = 0; j <= seg; j++) {
          const a = j / seg * Math.PI * 2, w = Math.pow(Math.max(0, 1 - t * L / 3.6), 2.2) * fl, r = rad(t) * (1 + w * (0.25 + 2.6 * Math.pow(Math.abs(Math.sin(a * 2.5 + ph)), 5)) + (narbe ? narbe * (((k * 2) % 2) - 0.5 + Math.sin(t * L * 9) * 0.5) : 0.06 * Math.sin(a * 3 + t * 5 + ph) + 0.035 * Math.sin(a * 7 - t * 9)));
          const nr = fr.normals[k].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[k], Math.sin(a)); row.push(this.v(p.clone().addScaledVector(nr, r), nr, j / seg, t, UL.clamp(0.55 + t * L * 0.3, 0.55, 1)));
        }
        if (prev) for (let j = 0; j < seg; j++) this.quad(prev[j], row[j], row[j + 1], prev[j + 1]); prev = row;
      }
    }
  }
  const nachNormal = g => { const n = g.attributes.normal.array.slice(); g.computeVertexNormals(); void n; return g; };
  let mats = null;
  const M = () => mats || (mats = (() => { const R = UL.R, b = (c, s, r = 1.2) => { const m = R.grain(new T.MeshStandardMaterial({ color: new T.Color(c), roughness: 0.92, vertexColors: true }), s, 'rinde', r, 0.95); m.userData.keep = true; return m; };
    return { rinde: b(0x6e5c48, 0.32), hellR: b(0x8f8470, 0.35), palmR: b(0x8a7a62, 0.7, 0.7), grauR: b(0x6b6860, 0.4), ranke: b(0x4a4a2c, 1.2, 0.6), rot: b(0x8a5a3a, 0.3) }; })());
  const grp = (...ms) => { const g = new T.Group(); ms.forEach(([geo, m]) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; if (m.userData.depth) o.customDepthMaterial = m.userData.depth; g.add(o); }); return g; };

  // ---------- Pflanzen ----------
  function palme(H = 8, bend = 1.2, n = 17, o = {}) {
    const t = new Geo(), f = new Geo(), pts = []; for (let k = 0; k <= 7; k++) { const u = k / 7; pts.push(V(bend * u * u, H * u, bend * 0.3 * Math.sin(u * 3))); }
    t.stamm(pts, u => (0.21 - u * 0.09 + Math.max(0, 0.09 - u) * 1.6) * (o.dick || 1), 12, 0, 0.035); const top = pts[7].clone(); top.y -= 0.05;
    for (let i = 0; i < n; i++) { const u = i / n; f.blatt('palme', top, i * 2.4 + rr(-0.2, 0.2), 1.35 - u * 1.45 + rr(-0.1, 0.1), rr(3.1, 4.1) * (o.w || 1), rr(1.25, 1.6), rr(0.75, 1.05), 9, 0.42, 1.08 - u * 0.35, rr(-0.25, 0.25)); }
    return grp([nachNormal(t.build()), M().palmR], [f.build(), laub(0.007)]);
  }
  // Baum: Stamm mit Brettwurzeln, Ästen, Kronenlappen aus Zweigkarten, Lianen
  function baum(H = 12, seed = 0, o = {}) {
    const t = new Geo(), f = new Geo(), l = new Geo(), hs = H * (o.stamm || 0.6), dick = o.dick || H * 0.03, pts = [];
    for (let k = 0; k <= 5; k++) { const u = k / 5; pts.push(V(Math.sin(u * 3 + seed) * H * 0.028, hs * u, (Math.cos(u * 2.4 + seed) - 1) * H * 0.028)); }
    t.stamm(pts, u => dick * (1 - u * 0.5), 18, o.wurzel == null ? 1 : o.wurzel); const top = pts[5], n = o.lappen || 7, lap = [], br = (o.breit || 0.26) * H;
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + seed + rr(-0.25, 0.25), d = br * rr(0.62, 1.05), e = V(top.x + Math.cos(a) * d, H * rr(o.unten || 0.68, 0.86), top.z + Math.sin(a) * d), q = pts[3 + (i % 3)], m = V(UL.lerp(q.x, e.x, 0.5), UL.lerp(q.y, e.y, 0.66), UL.lerp(q.z, e.z, 0.5)); t.stamm([q.clone(), m, e], u => dick * 0.42 * (1 - u * 0.72), 9); lap.push([e, br * rr(0.42, 0.6)]); }
    lap.push([V(top.x, H * 0.9, top.z), br * 0.62]);
    const mitte = V(top.x, H * 0.72, top.z), feld = o.feld || 'laub1', kn = o.karten || 13;
    if (!o.kahl) for (const [c, r] of lap) for (let i = 0; i < kn; i++) { const a = rr(0, 6.28), b = Math.asin(rr(-0.55, 1)), d = r * rr(0.45, 1.05), q = V(c.x + Math.cos(a) * Math.cos(b) * d, c.y + Math.sin(b) * d * (o.flach || 0.72), c.z + Math.sin(a) * Math.cos(b) * d); f.karte(feld, q, (o.blattgr || 0.105) * H * rr(0.85, 1.25), c.clone().lerp(mitte, 0.35), r * 1.25); }
    else for (const [c, r] of lap) for (let i = 0; i < 5; i++) { const a = rr(0, 6.28), e = V(c.x + Math.cos(a) * r, c.y + rr(0.1, 0.9) * r, c.z + Math.sin(a) * r); t.stamm([c.clone(), c.clone().lerp(e, 0.5).add(V(rr(-0.2, 0.2), 0.1, rr(-0.2, 0.2))), e], u => dick * 0.12 * (1 - u * 0.8), 5); }
    for (let i = 0; i < (o.lianen || 0); i++) { const c = lap[i % lap.length][0], a = rr(0, 6.28), x = c.x + Math.cos(a) * 0.9, z = c.z + Math.sin(a) * 0.9, L = rr(0.35, 0.72) * c.y; if (i % 2) { const vp = []; for (let k = 0; k <= 4; k++) vp.push(V(x + Math.sin(k + i) * 0.14, c.y - k / 4 * L, z + Math.cos(k * 1.3) * 0.14)); l.stamm(vp, () => 0.03, 5); } else { const w = rr(1.0, 1.7); for (const q of [a, a + 1.57]) f.blattHang(x, c.y - 0.4, z, q, w, L * 0.8); } }
    if (o.moos) for (let i = 0; i < o.moos; i++) { const a = rr(0, 6.28), u = rr(0.35, 0.95), q = lap[i % lap.length][0].clone().lerp(top, 1 - u); f.blattHang(q.x, q.y, q.z, a, rr(0.8, 1.3), rr(0.8, 1.7), 'moos'); }
    const g = [[nachNormal(t.build()), M()[o.rinde || 'rinde']]]; if (f.p.length) g.push([f.build(), laub(o.wind || 0.006, o.ton || 0xffffff)]); if (l.p.length) g.push([l.build(), M().ranke]); return grp(...g);
  }
  // hängende Karte (Ranken, Moosbart): oben fest
  Geo.prototype.blattHang = function (x, y, z, a, w, h, f = 'ranke') { this.f = f; const X = V(Math.cos(a) * w / 2, 0, Math.sin(a) * w / 2), n = V(-Math.sin(a), 0.55, Math.cos(a)).normalize(); let p = null; for (let k = 0; k <= 4; k++) { const t = k / 4, c = V(x + Math.sin(t * 3 + a) * 0.12, y - h * t, z + Math.cos(t * 2 + a) * 0.12), r = [this.v(c.clone().sub(X), n, 0, 1 - t, 0.85), this.v(c.clone().add(X), n, 1, 1 - t, 0.85)]; if (p) this.quad(p[0], r[0], r[1], p[1]); p = r; } };
  // ferner Baum: wenige große Karten
  function fern() { const t = new Geo(), f = new Geo(); t.stamm([V(0, 0, 0), V(0.2, 4, 0), V(0, 7.5, 0.1)], u => 0.32 * (1 - u * 0.4), 6); for (const [x, y, z, r] of [[0, 9.6, 0, 2.7], [2.1, 8.2, 0.6, 2.2], [-1.9, 8.5, 0.9, 2.2], [0.3, 8, -2.1, 2.2], [0.2, 7.4, 2, 1.9]]) for (let i = 0; i < 9; i++) { const a = rr(0, 6.28), b = Math.asin(rr(-0.4, 1)), q = V(x + Math.cos(a) * Math.cos(b) * r, y + Math.sin(b) * r * 0.75, z + Math.sin(a) * Math.cos(b) * r); f.karte(i % 2 ? 'laub1' : 'laub2', q, rr(2.2, 3.2), V(0, 7.6, 0), 4.2); } return grp([t.build(), M().hellR], [f.build(), laub(0.002)]); }
  function busch(n = 24, feld = 'laub1', ton, r = 0.8) { const f = new Geo(), t = new Geo(); for (let i = 0; i < n; i++) { const a = i * 2.4, u = (i + 0.5) / n, b = Math.acos(1 - u * 1.05) || 0; f.karte(feld, V(Math.cos(a) * Math.sin(b) * r, 0.18 + Math.cos(b) * r * 0.95, Math.sin(a) * Math.sin(b) * r), rr(0.55, 0.85), V(0, 0.12, 0), r); } for (let i = 0; i < 4; i++) { const a = i * 1.7; t.stamm([V(0, 0, 0), V(Math.cos(a) * 0.15, 0.3, Math.sin(a) * 0.15), V(Math.cos(a) * 0.4, 0.65, Math.sin(a) * 0.4)], u => 0.03 * (1 - u * 0.6), 5); } return grp([f.build(), laub(0.02, ton)], [t.build(), M().rinde]); }
  // Rosette: Blätter an Stielen rund um die Mitte
  function rosette(feld, n, L, W, up, sag, o = {}) {
    const f = new Geo(), t = new Geo();
    for (let i = 0; i < n; i++) {
      const u = i / n, a = i * 2.4 + rr(-0.2, 0.2), e = up[0] + (up[1] - up[0]) * u + rr(-0.08, 0.08), k = rr(0.8, 1.15), st = (o.stiel || 0) * rr(0.7, 1.2), p = V(Math.sin(a) * 0.03, o.y || 0, Math.cos(a) * 0.03);
      if (st) { const q = V(p.x + Math.sin(a) * Math.cos(e) * st, p.y + Math.sin(e) * st, p.z + Math.cos(a) * Math.cos(e) * st); t.stamm([p, p.clone().lerp(q, 0.5).add(V(0, st * 0.07, 0)), q], () => o.stielR || 0.012, 5); f.blatt(feld, q, a, e * (o.nick == null ? 0.25 : o.nick), L * k, W * k, sag, o.seg || 5, o.fold == null ? 0.25 : o.fold, rr(0.85, 1.1), rr(-0.3, 0.3)); }
      else f.blatt(feld, p, a, e, L * k, W * k, sag, o.seg || 7, o.fold == null ? 0.25 : o.fold, rr(0.85, 1.1), rr(-0.25, 0.25));
    }
    if (o.stamm) t.stamm(o.stamm, o.stammR || (u => 0.09 - u * 0.03), 10);
    const g = [[f.build(), laub(o.wind || 0.03, o.ton)]]; if (t.p.length) g.push([t.build(), M()[o.rinde || 'ranke']]); return grp(...g);
  }
  function banane() { const y = 1.5, g = rosette('banane', 11, 2.3, 0.72, [1.35, 0.35], 0.95, { y, stamm: [V(0, 0, 0), V(0.05, 0.7, 0), V(0, y + 0.1, 0.02)], stammR: u => 0.15 - u * 0.06, rinde: 'palmR', seg: 9, wind: 0.02 }); return g; }
  function baumfarn() { return rosette('farn', 17, 2.1, 0.85, [1.15, -0.05], 0.85, { y: 2.4, stamm: [V(0, 0, 0), V(0.1, 1.2, 0.05), V(0, 2.45, 0)], stammR: u => 0.13 - u * 0.03, rinde: 'rinde', wind: 0.012, seg: 8 }); }
  function karten(feld, n, w, h, sway, ton) { const f = new Geo(feld); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + rr(-0.25, 0.25), x = Math.cos(a) * w / 2, z = Math.sin(a) * w / 2, ox = rr(-0.2, 0.2) * w, oz = rr(-0.2, 0.2) * w, k = rr(0.8, 1.1), up = V(rr(-0.2, 0.2), 1, rr(-0.2, 0.2)).normalize(), nx = -z / w * 0.3, nz = x / w * 0.3; f.f = feld; f.quad(f.v(V(ox - x, 0, oz - z), up, 0, 0, 0.42), f.v(V(ox + x, 0, oz + z), up, 1, 0, 0.42), f.v(V(ox + x + nx, h * k, oz + z + nz), up, 1, 1, 1.1), f.v(V(ox - x + nx, h * k, oz - z + nz), up, 0, 1, 1.1)); } return grp([f.build(), laub(sway, ton)]); }
  function laubboden() { const f = new Geo('laubboden'), up = V(0, 1, 0); for (let i = 0; i < 3; i++) { const a = i * 2.1, s = 0.55, ox = Math.cos(a) * 0.4, oz = Math.sin(a) * 0.4, X = V(Math.cos(a) * s, 0, Math.sin(a) * s), Z = V(-Math.sin(a) * s, 0, Math.cos(a) * s), P = (x, z, y) => V(ox, 0.004 * i + y, oz).addScaledVector(X, x).addScaledVector(Z, z); f.quad(f.v(P(-1, 1, 0), up, 0, 0), f.v(P(1, 1, 0.02), up, 1, 0), f.v(P(1, -1, 0), up, 1, 1), f.v(P(-1, -1, 0.02), up, 0, 1)); } f.v(V(0, 0.4, 0), up, 0, 0); return grp([f.build(), laub(0, 0xffffff, 0.05)]); }
  function akazie() { const g = baum(8, 1.3, { stamm: 0.5, wurzel: 0.15, dick: 0.2, lappen: 9, breit: 0.42, unten: 0.8, flach: 0.2, karten: 13, blattgr: 0.135, feld: 'laub2', ton: 0xd8c27a, rinde: 'hellR' }); return g; }
  function affenbrot() { return baum(12, 0.7, { stamm: 0.62, wurzel: 0.25, dick: 1.25, lappen: 9, breit: 0.32, unten: 0.76, karten: 7, blattgr: 0.09, feld: 'laub2', ton: 0xc8b86a, rinde: 'grauR' }); }
  function mangrove() { const g = baum(5.5, 2, { stamm: 0.55, wurzel: 0, dick: 0.14, lappen: 6, breit: 0.32, karten: 11, blattgr: 0.17, rinde: 'hellR' }), t = new Geo(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28, d = rr(0.7, 1.7), h = rr(0.8, 1.7); t.stamm([V(0, h, 0), V(Math.cos(a) * d * 0.6, h * 0.85, Math.sin(a) * d * 0.6), V(Math.cos(a) * d, -0.4, Math.sin(a) * d)], () => 0.045, 6); } g.add(grp([t.build(), M().hellR]).children[0]); return g; }
  function aloe() { return rosette('ohr', 14, 0.8, 0.17, [1.35, 0.25], -0.35, { fold: 0.6, seg: 5, wind: 0.002, ton: 0x9ab8a0 }); }
  const fels = (seed, c, sy = 0.75) => { const m = new T.Mesh(UL.R.felsGeo(seed, 12), UL.R.mat(c, { art: 'fels' })); m.scale.y = sy; m.castShadow = m.receiveShadow = true; const g = new T.Group(); g.add(m); return g; };
  function stamm() { const g = new T.Group(), l = UL.R.log(4.2, 0.36); g.add(l); const f = new Geo(); for (let i = 0; i < 9; i++) f.blatt('farn', V(rr(-1.8, 1.8), 0.62, rr(-0.2, 0.2)), rr(0, 6.28), rr(0.3, 1), rr(0.4, 0.7), 0.24, 0.9, 5); for (let i = 0; i < 6; i++) f.blattHang(rr(-1.9, 1.9), 0.6, (i % 2 ? 1 : -1) * 0.36, 0, 0.7, 0.42, 'moos'); g.add(grp([f.build(), laub(0.02)]).children[0]); return g; }
  function termiten() { const g = fels(4, 0xa8643c, 1.9), h = g.children[0]; h.material = UL.R.mat(0xa05a34, { art: 'erde' }); h.scale.set(0.75, 1.9, 0.75); return g; }

  // Teile anmelden (alte Namen bleiben gültig: wirkt in allen Kulissen und Prüfungen)
  F.install = (A) => {
    const S = A.setPart, P1 = palme(8, 1.4, 18), P2 = palme(8.5, 0.5, 16), P3 = palme(6.5, 2.4, 15), B1 = baum(13, 0, { lianen: 6, moos: 8 }), B2 = baum(12, 2.1, { feld: 'laub2', lappen: 8, lianen: 4, moos: 4, rinde: 'hellR' });
    S('palm2', P1); S('tree_palm', P2); S('coconut1', P3); S('coconut2', P1); S('fl_baum', B1); S('fl_baum2', B2);
    S('fl_riese', baum(24, 0.6, { stamm: 0.66, wurzel: 1.9, dick: 0.72, lappen: 10, breit: 0.27, karten: 17, blattgr: 0.085, lianen: 14, moos: 14 }));
    for (const n of ['ancient_tree_1', 'garden_tree_green']) S(n, B1); for (const n of ['tree_fat', 'tree_dark', 'birch1']) S(n, B2);
    S('fl_fern', fern()); S('fl_baumfarn', baumfarn()); S('bush_large', busch(34, 'laub1')); S('bush', busch(20, 'laub2')); S('plant_bush', busch(18, 'laub1')); S('garden_plant_1', banane()); S('fl_banane', banane());
    S('fl_farn', rosette('farn', 13, 1.15, 0.46, [1.25, 0.35], 1.0, { seg: 7 })); S('fl_monstera', rosette('monstera', 13, 0.62, 0.6, [1.4, 0.35], 0.75, { stiel: 0.75, nick: 0.1 })); S('fl_ohr', rosette('ohr', 10, 0.85, 0.72, [1.45, 0.6], 0.9, { stiel: 1.05, nick: -0.1, stielR: 0.02 })); S('fl_faecher', rosette('faecher', 13, 1.0, 1.0, [1.45, 0.3], 0.55, { stiel: 1.0, nick: 0.35, stielR: 0.014 }));
    S('fl_bluete', (() => { const g = rosette('banane', 7, 0.95, 0.3, [1.4, 0.7], 0.5, { y: 0.1 }), k = karten('bluete', 3, 0.62, 1.2, 0.03); k.children[0].position.y = 0.45; g.add(k.children[0]); return g; })());
    S('fl_gras', karten('gras', 5, 0.95, 0.75, 0.1)); S('grass_green_group', A.parts.fl_gras); S('fl_duerr', karten('gras', 5, 1.0, 1.0, 0.1, 0xffcf7a)); S('fl_heide', karten('gras', 5, 0.8, 0.6, 0.06, 0xd89ab0)); S('fl_laub', laubboden());
    S('fl_eiche', baum(12, 1.1, { stamm: 0.5, wurzel: 0.3, dick: 0.42, lappen: 10, breit: 0.36, unten: 0.5, feld: 'laub2', karten: 13, blattgr: 0.12, ton: 0xc8c08a, rinde: 'grauR', moos: 5 })); S('fl_kahl', baum(10, 3, { kahl: 1, wurzel: 0.3, lappen: 9, breit: 0.34, unten: 0.55, rinde: 'grauR', moos: 10 }));
    S('fl_akazie', akazie()); S('fl_affenbrot', affenbrot()); S('fl_aloe', aloe()); S('fl_duerrbusch', busch(22, 'laub2', 0xe0b868)); S('fl_mangrove', mangrove()); S('fl_termiten', termiten()); S('fl_stamm', stamm());
    S('fl_fels', fels(1, 0x8a8a78)); S('fl_fels2', fels(3, 0x86806f, 0.6)); S('fl_felsrot', fels(2, 0xa8623c, 0.8));
    const R1 = A.parts.fl_fels, R2 = fels(6, 0x86836f, 1.5); for (const n of ['rock_large', 'rock_small', 'rock_big_1', 'rock_big_2', 'rock_medium_1', 'rock_medium_2']) S(n, R1); S('rock_tall', R2);
  };
  F.karten = karten; F.Geo = Geo; F.grp = grp; F.M = M;
})();
