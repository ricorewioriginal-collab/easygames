'use strict';
/* Bunte Insel – Bewuchs der alten Inseln: Baumgruppen, Blumenwiesen, hohes Gras, Farne, Steine, Pilze passend zu jeder Welt (Farben/Bäume aus js/gebiete-bau.js).
   Alles entsteht erst in der Nähe des Spielers, Feld für Feld (20 m), immer an denselben Stellen, und nur dort, wo wirklich freie Wiese ist:
   nie auf Wegen, Straßen, Plätzen, in Gebäuden, auf dem Bauplatz (Bauland), im Parkbereich für eigene Bauten stehen nur kleine Pflanzen. Eine Instanz-Gruppe je Pflanzenart. */
BI.createBewuchs = function (o) {
  const { scene, W, P } = o, F = BI.gebForm, TAU = Math.PI * 2, CH = 20, LITE = o.lite, RAD = LITE ? 72 : 105, NAH = LITE ? 42 : 62, CAP = LITE ? 130 : 260, mat = BI.mat(), K = { feld: new Map(), art: {}, n: 0 };
  if (!BI.NG.on || !BI.groundMap || !F) return { update() {}, K };
  const INS = ['PARK', 'CITY', 'PUPS', 'RAINBOW', 'DAMPF', 'DRACHEN', 'BAULAND', 'FUSSBALL', 'MAERCHEN', 'SCHLUESSEL', 'SCHWAMM', 'RAETSEL', 'ZOTIK', 'RADIO', 'WUNSCH', 'TASCHI', 'HUEPF', 'PRISMA', 'WALD'].filter(k => BI[k] && BI[k].R).map(k => ({ k, x: BI[k].x, z: BI[k].z, R: BI[k].R }));
  const HAUPT = { baum: [], busch: 0x55b45a, blume: [0xff6b9a, 0xffd23f, 0xffffff, 0xa98aff] }, DEKO = { eiche: ['tree_oak', 4.6], fett: ['tree_fat', 4.2], herbst: ['tree_autumn', 3.8], kiefer: ['tree_pine_tall', 5], rosa: ['wz_tree_pink', .75] };
  const welt = (x, z) => { for (const q of INS) if (Math.hypot(x - q.x, z - q.z) < q.R - 4) return q; return x * x + z * z < 150 * 150 ? { k: 'MAIN', x: 0, z: 0, R: 150 } : null; };
  let zl = null; const ziele = () => { if (zl) return zl; zl = []; for (const d of o.ziele ? o.ziele() : []) { try { const a = d.at ? d.at() : d; if (a && a.x != null) zl.push({ x: a.x, z: a.z }); } catch (e) { /* Ziel ohne festen Ort */ } } for (const f of o.leute ? o.leute() : []) if (f.fixed) zl.push({ x: f.x, z: f.z }); return zl; }; /* Reiseziele und feste Bewohner bleiben frei */
  /* Grundfarbe der Insel (häufigste Bodenfarbe), damit auch Sand- und Pflasterwelten bewachsen */
  const grund = q => { if (q.g !== undefined) return q.g; const m = new Map(); for (let i = 0; i < 400; i++) { const a = i * 2.4, d = Math.sqrt(i / 400) * q.R * .9, g = BI.groundMap.get(q.x + Math.sin(a) * d, q.z + Math.cos(a) * d); if (g !== null) m.set(g, (m.get(g) || 0) + 1); } let b = null, n = 0; for (const [g, c] of m) if (c > n) { n = c; b = g; } return q.g = b; };
  const wiese = (q, x, z, r) => { const g = BI.groundMap.get(x, z); if (g === null) return false; const R = g >> 16 & 255, G = g >> 8 & 255, B = g & 255; if (!(G > Math.max(R, B) + 22) && g !== grund(q)) return false;
    return Math.abs(W.groundY(x, z)) < .12 && (q.k === 'CITY' || !W.onRoad(x, z)) && (!W.railSdf || W.railSdf(x, z) > 2.5) && !(W.noGrass && W.noGrass.some(e => Math.hypot(x - e.x, z - e.z) < e.r + r)) && !(W.farm && x > W.farm.x0 - 2 && x < W.farm.x1 + 2 && z > W.farm.z0 - 2 && z < W.farm.z1 + 2) && W.free(x, z, r) && !(BI.GEBIETE && BI.GEBIETE.at(x, z, 0)); };
  const rund = (q, x, z, r, frei) => { if (!wiese(q, x, z, frei)) return false; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; if (!wiese(q, x + Math.sin(a) * r, z + Math.cos(a) * r, .3)) return false; } return true; };
  /* ---- Formen: einmal je Art gebaut ---- */
  const zeichner = b => { const lok = (u, v) => ({ x: u, z: v }), D = { st: b, mt: 0, y: () => 0, p: lok, fest() {}, box: (u, v, y, w, h, d, c, yaw, rx, rz) => b.box(u, y, v, w, h, d, c, yaw || 0, rx || 0, rz || 0), cyl: (u, v, y, rt, rb, h, c, s) => b.cyl(u, y, v, rt, rb, h, c, s || 10), cone: (u, v, y, r, h, c, s) => b.cone(u, y, v, r, h, c, s || 10),
    sph: (u, v, y, r, c, sx, sy, sz) => b.sph(u, y, v, r, c, r > .8 ? 2 : 1, sx || 1, sy || 1, sz || 1), form: (g, u, v, y, s, c, yaw, rx, rz) => { const k = Array.isArray(s) ? s : [s, s, s]; b._push(g, u, y, v, rx || 0, yaw || 0, rz || 0, k[0], k[1], k[2], c, 0); },
    rohr: (pts, r, c, seg, rs) => b._push(F.nix(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], q[2]))), seg || 10, r, rs || 6)), 0, 0, 0, 0, 0, 0, 1, 1, 1, c, 0) }; D.licht = D.sph; return D; };
  /* Halme, Blütenblätter, Tupfen: einzelne, von beiden Seiten sichtbare Dreiecke (wenige Dreiecke je Pflanze, damit auch Handys viele zeigen können) */
  const fc = new THREE.Color(), drei = (b, A, B, C, n, c, k0, k1) => { fc.set(c); for (const [T, s] of [[[A, B, C], 1], [[A, C, B], 1]]) for (const q of T) { b.p.push(q[0], q[1], q[2]); b.n.push(n[0] * s, n[1] * s, n[2] * s); const k = q === C ? k1 : k0; b.c.push(fc.r * k, fc.g * k, fc.b * k); } };
  const blatt = (b, x, z, y, h, w, br, neig, c) => { const a = Math.sin(w), d = Math.cos(w); drei(b, [x - d * br, y, z + a * br], [x + d * br, y, z - a * br], [x + a * neig, y + h, z + d * neig], [a * .35, .86, d * .35], c, .68, 1.12); };
  const bluete = (b, x, y, z, r, c, m, n) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, e = TAU / n * .46, A = [x, y, z], B = [x + Math.sin(a - e) * r, y + r * .16, z + Math.cos(a - e) * r], C = [x + Math.sin(a + e) * r, y + r * .16, z + Math.cos(a + e) * r]; drei(b, A, B, C, [0, 1, 0], c, .92, 1.06); } b.cone(x, y, z, r * .34, r * .3, m, 5); };
  const halm = (b, r, n, h, c, br) => { for (let i = 0; i < n; i++) { const w = i * 2.4 + r() * .5, e = br * Math.sqrt((i + .5) / n), hh = h * (.65 + r() * .5); blatt(b, Math.sin(w) * e, Math.cos(w) * e, 0, hh, w, .055, hh * .32, c[i % c.length]); blatt(b, Math.sin(w) * e, Math.cos(w) * e, 0, hh * .8, w + 1.5, .05, hh * .2, c[(i + 1) % c.length]); } };
  const BAU = {
    busch(b, r, Q) { if (Q.kuebel) { b.cyl(0, 0, 0, .82, .7, .42, 0xf0f0f0, 20); b.cyl(0, .4, 0, .9, .9, .08, 0x2a2a2a, 20); b.cone(0, .46, 0, .72, .3, 0x5a5a5a, 16); } b.mt = BI.TEX.laub; for (const [u, v, y, s] of [[0, 0, .5, .66], [.55, .2, .36, .5], [-.5, -.1, .38, .52], [.05, -.5, .33, .46], [0, .5, .3, .44]]) b.sph(u, y, v, s, Q.busch, 1, 1, .85, 1); b.mt = 0; for (let i = 0; i < 6; i++) { const w = i * 1.05 + r(); bluete(b, Math.sin(w) * .6, .62 + r() * .3, Math.cos(w) * .52, .12, Q.blume[i % Q.blume.length], 0xffd86a, 5); } },
    blumen(b, r, Q) { halm(b, r, 9, .42, [0x6cc05a, 0x84cf66], .75); for (let i = 0; i < 9; i++) { const w = i * 2.4, e = .85 * Math.sqrt((i + .5) / 9), x = Math.sin(w) * e, z = Math.cos(w) * e, h = .38 + r() * .3, c = Q.blume[i % Q.blume.length]; blatt(b, x, z, 0, h, w, .02, .01, 0x5cae52); blatt(b, x, z, 0, h, w + 1.57, .02, .01, 0x5cae52); bluete(b, x, h, z, .13, c, 0xffc83a, 6); } },
    gras(b, r, Q) { halm(b, r, 30, .8, [0x7cc858, 0x98d86a, 0x68b850], .6); for (let i = 0; i < 4; i++) { const w = i * 1.7, x = Math.sin(w) * .3, z = Math.cos(w) * .3; blatt(b, x, z, 0, 1, w, .015, .05, 0xa8c468); b.cone(x + Math.sin(w) * .05, .88, z + Math.cos(w) * .05, .055, .3, 0xd8c070, 5); } },
    farn(b, r) { for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, a = Math.sin(w), c = Math.cos(w); for (let k = 0; k < 4; k++) { const t = k / 4, e = .16 + t * .85; b.box(a * e, .16 + Math.sin(t * 2.4 + .4) * .42, c * e, .3 * (1.1 - t), .025, .3, k % 2 ? 0x4aa64c : 0x3f9445, w, -.7 + t * 1.3, 0); } } },
    stein(b, r) { const g = F.C('bwst', () => new THREE.IcosahedronGeometry(1, 1)); for (const [u, v, s] of [[0, 0, .62], [.72, .25, .36], [-.45, .5, .27]]) b._push(g, u, s * .35, v, r() * .4, r() * 6, r() * .3, s * 1.2, s * .72, s, 0x9a9890, .03); b._push(g, .05, .72, 0, 0, 0, 0, .5, .1, .42, 0x6aa85a, 0); },
    pilze(b, r, Q) { for (let i = 0; i < 5; i++) { const w = i * 1.3, e = i ? .32 + r() * .3 : 0, x = Math.sin(w) * e, z = Math.cos(w) * e, s = i ? .5 + r() * .4 : 1; b.cyl(x, 0, z, .06 * s, .09 * s, .34 * s, 0xfff3dc, 8); b.sph(x, .34 * s, z, .2 * s, i % 2 ? 0xd8904a : 0xe8553c, 1, 1, .6, 1); for (let k = 0; k < 3; k++) b.cone(x + Math.sin(k * 2.1) * .11 * s, .43 * s, z + Math.cos(k * 2.1) * .11 * s, .035 * s, .03 * s, 0xffffff, 5); } },
    stamm(b, r) { b.cyl(-1, .34, 0, .34, .36, 2.1, 0x8a6440, 14, 0, 0, -Math.PI / 2); b.cyl(1.08, .34, 0, .29, .29, .06, 0xd8b080, 14, 0, 0, -Math.PI / 2); for (const x of [-.4, .3]) b.sph(x, .66, .08, .26, 0x6ab85a, 2, 1.4, .3, .8); b.sph(.7, .5, .32, .13, 0xe8a04a, 1, 1.3, .5, 1); }
  };
  const FEST = { baum: .42, stamm: .9, stein: .62 };
  function form(key) { /* key = Welt|Art|Spielart */
    const [w, a, n] = key.split('|'), Q = BI.GEB_FARBE[w] || HAUPT; if (DEKO[a]) return BI.Deko && BI.Deko.G[DEKO[a][0]] || null;
    const b = new BI.Batch(1), r = BI.rng(40 + n * 7 + a.length * 31); if (w === 'DAMPF') Q.kuebel = 1; if (BAU[a]) BAU[a](b, r, Q); else BI.GEB_BAUM[a](zeichner(b), 0, 0, 1, r); return b.geo ? b.geo() : b.mesh(mat).geometry;
  }
  function gruppe(key) { let A = K.art[key]; if (A) return A.im ? A : null; const g = form(key); if (!g) return null; A = K.art[key] = {}; const im = A.im = new THREE.InstancedMesh(g, mat, CAP); im.count = 0; im.frustumCulled = false; im.userData.noShadow = LITE; im.castShadow = im.receiveShadow = !LITE; scene.add(im); return A; }
  /* ---- Feld belegen ---- */
  function belegen(ix, iz) {
    const L = [], cx = (ix + .5) * CH, cz = (iz + .5) * CH, q = welt(cx, cz); if (!q) return L; const rn = BI.rng((ix * 73856093 ^ iz * 19349663) >>> 0), Q = BI.GEB_FARBE[q.k] || HAUPT, mitte = Math.hypot(cx - q.x, cz - q.z);
    const FP = BI.FUSSBALL && BI.FUSSBALL.pitch; if (q.k === 'FUSSBALL' && FP && Math.abs(cx - FP.x) < FP.HX + 12 && Math.abs(cz - FP.z) < FP.HZ + 12) return L;
    if (q.k === 'BAULAND' && mitte < q.R - 26) return L; const klein = q.k === 'PARK' || q.k === 'MAIN' || q.k === 'FUSSBALL', kahl = q.k === 'SCHWAMM' || q.k === 'DAMPF' || q.k === 'RADIO';
    const setze = (a, x, z, s) => { const fest = FEST[a] || (BAU[a] ? 0 : FEST.baum), frei = fest ? fest * s + .5 : .45, baum = !BAU[a]; if (!(baum ? rund(q, x, z, 3.4, 2.6) : fest ? rund(q, x, z, 1.8, 1.7) : wiese(q, x, z, frei))) return false; if (fest && P && Math.hypot(P.x - x, P.z - z) < 4 || fest && ziele().some(e => Math.hypot(e.x - x, e.z - z) < 3)) return false; if (L.some(e => Math.hypot(e.x - x, e.z - z) < (baum && !BAU[e.a] ? 3.6 : fest || e.f ? 1.5 : .8))) return false;
      const d = DEKO[a]; L.push({ a, x, z, f: fest, s: d ? s * d[1] : s, w: rn() * TAU, h: .92 + rn() * .16, key: q.k + '|' + a + '|' + (baum && !d ? (rn() * 2 | 0) : 0) }); if (fest) W.addCircle(x, z, fest * s, false, baum ? 4 : 1); return true; };
    const wurf = kahl ? .85 : rn() < .16 ? 0 : 1; if (rn() > wurf) return L; const n = kahl ? 1 : 2;
    for (let c = 0; c < n; c++) { let x = 0, z = 0, ok = false; for (let t = 0; t < 7 && !ok; t++) { x = (ix + rn()) * CH; z = (iz + rn()) * CH; ok = wiese(q, x, z, .6); } if (!ok) continue; const um = r => { const w = rn() * TAU, e = Math.sqrt(rn()) * r; return [x + Math.sin(w) * e, z + Math.cos(w) * e]; }, viele = (a, m, r, s0, s1) => { for (let i = 0; i < m; i++) setze(a, ...um(r), s0 + rn() * (s1 - s0)); }, art = rn();
      if (kahl) { const b = Q.baum[rn() * Q.baum.length | 0]; if (b) setze(b[0], x, z, .8 + rn() * .3); viele('busch', 2, 3, .7, 1); if (q.k === 'SCHWAMM') viele('stein', 2, 5, .6, 1); continue; }
      if (art < .42 && !klein) { const b = Q.baum[rn() * Q.baum.length | 0]; for (let i = 0; i < 3 + rn() * 3; i++) setze(b[0], ...um(7.5), .78 + rn() * .5); viele('farn', 5, 7, .8, 1.3); viele('busch', 3, 7, .8, 1.25); viele('gras', 4, 8, .7, 1.1); if (rn() < .5) viele('pilze', 3, 6, .8, 1.3); if (rn() < .3) viele('stamm', 1, 6, .8, 1.1); }
      else if (art < .74) { viele('blumen', 11, 6, .85, 1.35); viele('gras', 4, 7, .6, .9); }
      else { viele('stein', klein ? 1 : 2, 3.5, .8, 1.5); viele('gras', 7, 5, .7, 1.15); viele('busch', 2, 4.5, .8, 1.2); viele('blumen', 3, 5, .8, 1.1); } }
    return L;
  }
  const m4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); let cx = 1e9, cz = 1e9, warte = [], alt = 0;
  function neu(px, pz) { /* alle nahen Pflanzen in die Instanz-Gruppen schreiben */
    for (const k in K.art) if (K.art[k].im) K.art[k].im.count = 0; let offen = false; K.n = 0;
    const L = []; for (const [, F2] of K.feld) for (const e of F2) { const d = (e.x - px) * (e.x - px) + (e.z - pz) * (e.z - pz); if (d < (e.f ? RAD * RAD : NAH * NAH)) L.push([d, e]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, e] of L) { const A = gruppe(e.key); if (!A) { offen = true; continue; } const im = A.im; if (im.count >= CAP || !e.f && !W.free(e.x, e.z, .1)) continue; m4.compose(v3.set(e.x, 0, e.z), qu.setFromAxisAngle(up, e.w), s3.set(e.s, e.s * e.h, e.s)); im.setMatrixAt(im.count, m4); im.count++; K.n++; }
    for (const k in K.art) { const im = K.art[k].im; im.visible = im.count > 0; if (im.count) { im.instanceMatrix.needsUpdate = true; } }
    alt = offen ? 3 : 0;
  }
  K.belegen = belegen; K.INS = INS; K.RAD = RAD;
  return { K, update(dt, px, pz, innen) {
    if (innen) { if (cx < 1e8) { for (const k in K.art) K.art[k].im.visible = false; cx = cz = 1e9; } return; }
    const weit = Math.hypot(px - cx, pz - cz) > 9; if (weit) { cx = px; cz = pz; warte = []; const r = Math.ceil(RAD / CH), gx = Math.floor(px / CH), gz = Math.floor(pz / CH); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const k = (gx + i) + ',' + (gz + j); if (!K.feld.has(k) && Math.hypot(i, j) <= r + .5) warte.push([Math.hypot(i, j), gx + i, gz + j, k]); } warte.sort((a, b) => b[0] - a[0]); neu(px, pz); }
    if (warte.length) { const t0 = performance.now(); do { const [, i, j, k] = warte.pop(); K.feld.set(k, belegen(i, j)); } while (warte.length && performance.now() - t0 < 3); if (!warte.length || warte.length % 40 === 0) neu(px, pz); }
    else if (alt > 0) { alt -= dt; if (alt <= 0) neu(px, pz); }
  } };
};
