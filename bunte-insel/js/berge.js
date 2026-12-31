'use strict';
/* Bunte Insel – natürliche Berge, Hügel, Felsen und Kristalle (ersetzt die alten Stufen-Zylinder und Kegel).
   Begehbare Hügel: BI.BERG.hoehe(h, da, db) ist gleichzeitig der Boden (floor der Insel) UND die Form des gezeichneten Berges – beides passt immer genau zusammen.
   h = { a, b, r0, tiers, step, dr } wie früher: gleicher Fuß (r0), gleiche ebene Kuppe (tiers · step hoch, Radius r0 − dr · (tiers − 1)), dazwischen sanfte Hänge mit Felsbändern. */
BI.BERG = (function () {
  const TAU = Math.PI * 2, B = {};
  const mix = (a, b, k) => a + (b - a) * k, weich = t => t * t * (3 - 2 * t);
  /* kleine, feste Zufallswerte ohne Einfluss auf die Welt-Zufallsreihen */
  const hash = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const rausch = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = weich(x - i), v = weich(y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) * 2 - 1; };
  B.rausch = rausch;
  B.hoehe = function (h, da, db) {
    const d = Math.hypot(da, db); if (d >= h.r0) return 0; const oben = h.r0 - h.dr * (h.tiers - 1), top = h.tiers * h.step; if (d <= oben) return top;
    const w = Math.atan2(da, db), s = h.a * .37 + h.b * .13; let t = (h.r0 - d) / (h.r0 - oben); const f = 4 * t * (1 - t);
    t += f * (.055 * Math.sin(w * 3 + s) + .045 * Math.sin(w * 5 - s * 2) + .02 * Math.sin(w * 11 + s)); /* Grate und Mulden */
    const n = Math.max(1.5, h.tiers / 2.6), q = TAU * n, bd = Math.max(.1, Math.min(.66, 1.05 * (h.r0 - oben) / top - .85)); t += f * bd / q * Math.sin(q * t + Math.sin(w * 2 + s) * 1.3 + Math.sin(w * 3 - s) * .8); /* Felsbänder und Absätze; steile Hügel bekommen flachere Bänder, damit man überall hinaufgehen kann */
    t = Math.max(0, Math.min(1, t)); return top * mix(t, weich(t), .35);
  };
  B.boden = (hs, a, b) => { for (const h of hs) { const da = a - h.a, db = b - h.b; if (da * da + db * db < h.r0 * h.r0) return B.hoehe(h, da, db); } return null; };
  /* Dreiecksnetz aus Ringen: P(i, k) → [x, y, z], weiche Normalen aus den Nachbarn. farbe(x, y, z, ny, out) liefert die Farbe je Ecke (weiche Übergänge) und als Rückgabe die Oberfläche; je Dreieck gilt eine Oberfläche */
  const col0 = new THREE.Color();
  function netz(st, N, K, P, farbe, unten) { /* unten = Unterseite (schwebende Inseln): Dreiecke und Normalen zeigen nach unten */
    const V = [], NR = [], CO = [], on = BI.NG.on; for (let k = 0; k <= K; k++) for (let i = 0; i < N; i++) V.push(P(i, k));
    const at = (i, k) => V[Math.min(K, Math.max(0, k)) * N + (i + N) % N];
    for (let k = 0; k <= K; k++) for (let i = 0; i < N; i++) { let nx = 0, ny = 0, nz = 0; if (k === K) { ny = unten ? -1 : 1; } else { const a = at(i - 1, k), b = at(i + 1, k), c = at(i, k - 1), d = at(i, k + 1), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx; if (unten ? ny > 0 : ny < 0) { nx = -nx; ny = -ny; nz = -nz; } } const l = Math.hypot(nx, ny, nz) || 1, v = at(i, k); NR.push([nx / l, ny / l, nz / l]); farbe(v[0], v[1], v[2], ny / l, col0); CO.push([col0.r, col0.g, col0.b]); }
    const tri = (a, b, c) => { const p = V[a], q = V[b], r = V[c], cr = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); if (Math.abs(cr) < 1e-7) return; const tx = on ? 4 * farbe((p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3, (NR[a][1] + NR[b][1] + NR[c][1]) / 3, col0) : 0;
      for (const j of cr > 0 === !unten ? [a, b, c] : [a, c, b]) { st.p.push(V[j][0], V[j][1], V[j][2]); st.n.push(NR[j][0], NR[j][1], NR[j][2]); st.c.push(Math.min(1, CO[j][0]) + tx, Math.min(1, CO[j][1]), Math.min(1, CO[j][2])); } };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N, c = a + N, d = b + N; if (k === K - 1) tri(a, b, c); else if (hash(i, k, 9) > .5) { tri(a, b, c); tri(b, d, c); } else { tri(a, b, d); tri(a, d, c); } }
  }
  const stufe = (a, b, x) => weich(Math.max(0, Math.min(1, (x - a) / (b - a))));
  /* Begehbaren Hügel zeichnen. L(a, b) → Weltpunkt; look = { boden, oben, fels, fels2, tex, ftex, seg, ringe, grenze, steine } */
  B.huegel = function (st, h, L, look) {
    const T = BI.TEX, oben = h.r0 - h.dr * (h.tiers - 1), top = h.tiers * h.step, N = look.seg || Math.min(76, Math.max(40, Math.round(h.r0 * 4.4))), K1 = look.ringe || Math.max(9, Math.min(26, Math.round((h.r0 - oben) / .55))), K = K1 + 2, s = h.a * .37 + h.b * .13, G = look.grenze || .82;
    const cB = new THREE.Color(look.boden), cO = new THREE.Color(look.oben == null ? look.boden : look.oben), cF = new THREE.Color(look.fels), cG = new THREE.Color(look.fels2 == null ? look.fels : look.fels2), c2 = new THREE.Color(), tb = look.tex == null ? T.gras : look.tex, tf = look.ftex == null ? T.fels : look.ftex;
    netz(st, N, K, (i, k) => { const j = k > 0 && k < K1 ? 1 : 0, w = (i + j * (hash(i, k, s) - .5) * .7) / N * TAU, d = k <= K1 ? h.r0 + .12 - (h.r0 + .12 - oben) * (k + j * (hash(i, k, s + 1) - .5) * .7) / K1 : oben * (K - k) / 2, da = Math.sin(w) * d, db = Math.cos(w) * d, p = L(h.a + da, h.b + db); return [p.x, k === 0 ? -.05 : B.hoehe(h, da, db) + .005, p.z]; },
      (x, y, z, ny, c) => { const r = rausch(x * .5, z * .5, s), m = ny + r * .08, k = (1 - stufe(G - .07, G + .07, m)) * stufe(.05, .5, y) * stufe(0, .3, top - y); c.copy(cB).lerp(cO, y / top).multiplyScalar(.98 + r * .06); if (k > 0) c.lerp(c2.copy(cF).lerp(cG, .5 + .5 * Math.sin(y * 2.6 + r * 1.8)), k); return k > .5 ? tf : tb; });
    /* Felsbrocken an den Hängen und am Fuß (nur Schmuck, halb im Boden) */
    const n = look.steine == null ? Math.round(h.r0 * 1.1) : look.steine; for (let i = 0; i < n; i++) { const w = hash(i, 1, s) * TAU, d = i % 3 ? mix(oben + .8, h.r0 - .3, hash(i, 2, s)) : h.r0 + .1, da = Math.sin(w) * d, db = Math.cos(w) * d, p = L(h.a + da, h.b + db), g = .28 + hash(i, 3, s) * .34; B.fels(st, p.x, B.hoehe(h, da, db) + g * .1, p.z, g, i % 2 ? look.fels : look.fels2 || look.fels, i, 0, tf); }
  };
  /* Runder, natürlicher Felsbrocken */
  const FELS = {}; const felsForm = k => FELS[k] || (FELS[k] = (() => {
    const g = new THREE.SphereGeometry(1, 13, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 + .2 * Math.sin(x * 2.7 + k) * Math.cos(z * 2.3 - k * 2) + .13 * Math.sin(y * 4.1 + k * 3 + x * 2) + .07 * Math.sin(z * 7 + x * 5 + k); p.setXYZ(i, x * r, Math.max(-.7, Math.min(.86, y * r)), z * r); }
    g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j <= 9; j++) { const a = j * 14, b = a + 13, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    const q = g.toNonIndexed(); return { p: q.attributes.position.array, n: q.attributes.normal.array }; })());
  const setz = (st, form, x, y, z, rx, ry, rz, sx, sy, sz, col, tex) => { st.tx = BI.NG.on ? 4 * (tex || 0) : 0; st._push(form, x, y, z, rx, ry, rz, sx, sy, sz, col, 0); st.tx = 0; };
  B.fels = (st, x, y, z, r, col, k, sy, tex) => { k = k || 0; setz(st, felsForm(Math.abs(k) % 4), x, y, z, 0, k * 1.7, 0, r * 1.15, r * (sy || .8), r, col, tex == null ? BI.TEX.fels : tex); };
  /* Echter Kristall: sechseckige Säule mit geschliffener Spitze (Kanten bewusst scharf) */
  const KRI = (() => { const p = [], e = (w, r, y) => [Math.sin(w) * r, y, Math.cos(w) * r]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = (i + 1) / 6 * TAU, u0 = e(a, .72, 0), u1 = e(b, .72, 0), m0 = e(a, 1, .62 + (i % 2) * .07), m1 = e(b, 1, .62 + ((i + 1) % 2) * .07), s = [.12, 1, .06]; p.push(...u0, ...u1, ...m1, ...u0, ...m1, ...m0, ...m0, ...m1, ...s); } return { p }; })();
  B.kristall = (st, x, y, z, r, h, col, rx, rz, ry) => setz(st, KRI, x, y, z, rx || 0, ry || 0, rz || 0, r, h, r, col, 0);
  /* Kristallgruppe: ein großer in der Mitte, kleinere schräg darum */
  B.kristalle = function (st, x, y, z, r, h, cols, k, n) { k = k || 0; B.kristall(st, x, y - .1, z, r, h, cols[k % cols.length], 0, 0, k); for (let i = 0; i < (n == null ? 4 : n); i++) { const w = i * 1.5 + k, f = .4 + hash(i, k, 5) * .28; B.kristall(st, x + Math.sin(w) * r * .8, y - .1, z + Math.cos(w) * r * .8, r * .55, h * f, cols[(i + k + 1) % cols.length], .42, 0, w); } };
  /* Berg-Kulisse: schroffer Gipfel mit Graten, Wiesenfuß und Schneekappe (nicht begehbar) */
  B.gipfel = function (st, x, z, r, h, k, look) {
    const T = BI.TEX, cF = new THREE.Color(look.fels), cG = new THREE.Color(look.fels2 || look.fels), cS = new THREE.Color(look.schnee || 0xffffff), cW = new THREE.Color(look.wiese || look.fels), c2 = new THREE.Color(), N = 34, K = 12;
    const Y = (w, t) => { const g = 1 - Math.abs(Math.sin(w * 2.5 + k)) * .55 - Math.abs(Math.sin(w * 4 - k * 2)) * .3, f = 4 * t * (1 - t); return h * Math.max(0, Math.pow(t, 1.32) + f * (.3 * (g - .45) + .1 * rausch(Math.sin(w) * 3 + k, t * 5 + Math.cos(w) * 3, k))); };
    netz(st, N, K, (i, j) => { const w = i / N * TAU, t = j / K, R = r * (1.12 + .13 * Math.sin(w * 3 + k)) * (1 - t); return [x + Math.sin(w) * R + t * Math.sin(k) * r * .12, j ? Y(w, t) : -.1, z + Math.cos(w) * R + t * Math.cos(k) * r * .12]; },
      (px, y, pz, ny, c) => { const q = rausch(px * .8, pz * .8, k), e = y / h + q * .09, sn = stufe(.52, .64, e) * stufe(.12, .3, ny), wi = look.wiese ? 1 - stufe(.12, .26, e) : 0; c.copy(cF).lerp(c2.copy(cG), .5 + .5 * Math.sin(y * 1.7 + q * 2)); if (wi) c.lerp(c2.copy(cW), wi); if (sn) c.lerp(c2.copy(cS), sn); return sn > .5 ? T.schnee : wi > .5 ? T.gras : T.fels; });
  };
  /* glatte Kugel/Ellipse in feiner Auflösung (Schneehaufen, Statuen) */
  let KU = null; B.kugel = (st, x, y, z, sx, sy, sz, col, tex, ry, rx, rz) => { if (!KU) { const g = new THREE.SphereGeometry(1, 18, 12).toNonIndexed(); KU = { p: g.attributes.position.array, n: g.attributes.normal.array }; } setz(st, KU, x, y, z, rx || 0, ry || 0, rz || 0, sx, sy, sz, col, tex || 0); };
  /* Klippe mit ebener Wiese oben (Wände des Wasserfall-Hügels): R(w) = Rand der begehbaren Fläche, der Fuß steht je nach Richtung verschieden weit vor */
  B.klippe = function (st, cx, cz, R, y0, h, look) {
    const T = BI.TEX, N = 84, K1 = 9, K = K1 + 3, cF = new THREE.Color(look.fels), cG = new THREE.Color(look.fels2), cW = new THREE.Color(look.wiese), cO = new THREE.Color(look.wiese2), c2 = new THREE.Color(), k = look.k || 0;
    netz(st, N, K, (i, j) => { const w = i / N * TAU, r = R(w), n = rausch(Math.sin(w) * 4 + k, Math.cos(w) * 4 - k, k), m = rausch(Math.sin(w) * 9 - k, Math.cos(w) * 9 + k, k + 3), s = Math.min(1, j / K1), vor = (.3 + .22 * n + .16 * m) * Math.pow(1 - s, 1.5 + n * .9) + .05, d = j <= K1 ? r + vor : r * (K - j) / 3 * .98, y = j === 0 ? -.06 : j <= K1 ? h * Math.pow(s, .92) : h; return [cx + Math.sin(w) * d, y0 + y, cz + Math.cos(w) * d]; },
      (x, y, z, ny, c) => { const q = rausch(x * .7, z * .7, k), g = stufe(.72, .9, ny + q * .1); c.copy(cF).lerp(cG, .5 + .5 * Math.sin((y - y0) * 5 + q * 2.4)).multiplyScalar(.95 + .1 * q); if (g > 0) c.lerp(c2.copy(cW).lerp(cO, .5 + .5 * q), g); return g > .5 ? T.gras : T.fels; });
    for (let i = 0; i < 16; i++) { const w = hash(i, k, 21) * TAU, g = .26 + hash(i, k, 22) * .34, r = R(w); if (look.frei && look.frei(w)) continue; B.fels(st, cx + Math.sin(w) * (r + .35), y0 + g * .2, cz + Math.cos(w) * (r + .35), g, i % 2 ? look.fels : look.fels2, i); if (i % 2) B.fels(st, cx + Math.sin(w + .3) * r * .985, y0 + h - .04, cz + Math.cos(w + .3) * r * .985, .3 + g * .3, look.wiese, i, .45, T.gras); }
  };
  /* Schwebende Insel: zerklüfteter Fels nach unten, oben Wiese mit ausgefranstem Rand */
  B.insel = function (st, x, y, z, r, tief, k, look) {
    const T = BI.TEX, cF = new THREE.Color(look.fels), cG = new THREE.Color(look.fels2), cW = new THREE.Color(look.wiese), cO = new THREE.Color(look.wiese2 || look.wiese), rand = w => r * (1.02 + .05 * Math.sin(w * 3 + k) + .035 * Math.sin(w * 7 - k));
    netz(st, 44, 11, (i, j) => { const w = i / 44 * TAU, t = j / 11, n = rausch(Math.sin(w) * 3 + k, Math.cos(w) * 3 + t * 3, k), z2 = .5 + .5 * Math.sin(w * 3 + k + n), d = rand(w) * Math.pow(1 - t, .7 + .2 * z2) * (1 - .16 * Math.sin(t * Math.PI) * (n + .4)); return [x + Math.sin(w) * d + Math.sin(k * 3) * r * .16 * t, y - tief * Math.min(1, Math.pow(t, 1.15 + .25 * z2) * (1 + n * .3 * (1 - t))), z + Math.cos(w) * d + Math.cos(k * 3) * r * .16 * t]; }, (px, py, pz, ny, c) => { const q = rausch(px * .25, pz * .25 + py * .2, k); c.copy(cF).lerp(cG, .5 + .5 * Math.sin(py * .7 + q * 2)); return T.fels; }, true);
    netz(st, 44, 5, (i, j) => { const w = i / 44 * TAU, t = j / 5, d = rand(w) * (1 - t); return [x + Math.sin(w) * d, y + (j ? .02 : -.02), z + Math.cos(w) * d]; }, (px, py, pz, ny, c) => { c.copy(cW).lerp(cO, .5 + .5 * rausch(px * .3, pz * .3, k)); return T.gras; });
  };
  /* Nadelbaum: Stamm und überlappende, gezackte Zweigkränze mit weicher Schattierung (für Bäume, die fest im Welt-Mesh liegen) */
  const TANNE = (() => { const p = [], n = [], N = 22; for (let i = 0; i < N; i++) { const q = j => { const w = j / N * TAU, z = j % 2 ? 1 : .8; return [[Math.sin(w) * .1, 1, Math.cos(w) * .1], [Math.sin(w) * .56 * (z + .1), .42, Math.cos(w) * .56 * (z + .1)], [Math.sin(w) * z, j % 2 ? -.04 : .1, Math.cos(w) * z], [0, .22, 0]]; }, a = q(i), b = q(i + 1), nr = (v, y) => { const l = Math.hypot(v[0], y, v[2]) || 1; return [v[0] / l, y / l, v[2] / l]; };
    const t = (u, v, w, y) => { p.push(...u, ...v, ...w); for (const e of [u, v, w]) n.push(...nr(e, y)); }; t(a[0], a[1], b[1], .55); t(a[0], b[1], b[0], .55); t(a[1], a[2], b[2], .5); t(a[1], b[2], b[1], .5); t(a[2], a[3], b[2], -.8); } return { p, n }; })();
  B.tanne = (st, x, y, z, r, h, cols, k, stamm) => { k = k || 0; if (stamm) st.cyl(x, y, z, r * .1, r * .15, h * .45, stamm, 9); for (let i = 0; i < 4; i++) { const f = 1 - i * .22, H = h * .34; setz(st, TANNE, x, y + h * (.16 + i * .185), z, .03 * Math.sin(k + i * 2), k + i * .7, .03 * Math.cos(k * 2 + i), r * f, H, r * f, cols[i % cols.length], BI.TEX.laub); } };
  B.setz = setz; return B;
})();
