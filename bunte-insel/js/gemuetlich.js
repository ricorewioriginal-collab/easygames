'use strict';
/* Bunte Insel – Gemütlich-Optik 🌸: weiche, runde Natur statt kantiger Low-Poly-Klötze (eigener Stil, nur selbst erzeugte Formen).
   1. Bäume, Büsche, Felsen, Blumen: ersetzen die Kenney-Modelle aus deko.bin durch weiche, „wolkige“ Formen (gleiche Größe, gleiche Instanz-Gruppen,
      keine zusätzlichen Zeichenaufrufe). Laubkronen aus Kugelbüscheln mit Farbverlauf, Tannen aus runden Etagen, Felsen rund und bemoost.
   2. Grasbüschel rund um den Spieler (eine Instanz-Gruppe, wiegt sich im Wind) – nur auf Wiese der Hauptinsel, nicht auf Wegen/in Häusern.
   3. Blumenwiesen: kleine bunte Blüten-Gruppen auf der Hauptinsel (eine Instanz-Gruppe).
   Abschalten zum Vergleichen: ?cozy=0 */
BI.Cozy = (function () {
  const C = {}, OFF = typeof location !== 'undefined' && /[?&]cozy=0/.test(location.search);
  C.off = OFF;
  /* kleines, festes Rauschen (gleiches Bild bei jedem Start) */
  const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function noise(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
    const c = (a, b, d) => h3(ix + a, iy + b, iz + d);
    return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w);
  }
  const col = hex => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
  /* Sammler für eine Form: Positionen, Normalen, Farben (ohne Index) */
  /* Sammler für eine Form: gleiche Punkte (Ort + Normale + Farbe) werden zusammengelegt → indiziert, viel weniger Rechenarbeit je Baum */
  function Shape() { this.p = []; this.n = []; this.c = []; this.i = []; this.m = new Map(); }
  Shape.prototype.add = function (g, colorFn) {
    const n = g.index ? g.toNonIndexed() : g, P = n.attributes.position, N = n.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), c = colorFn(x, y, z, nx, ny, nz);
      const key = Math.round(x * 1e3) + ',' + Math.round(y * 1e3) + ',' + Math.round(z * 1e3) + ',' + Math.round(nx * 50) + ',' + Math.round(ny * 50) + ',' + Math.round(nz * 50) + ',' + Math.round(c[0] * 60) + ',' + Math.round(c[1] * 60) + ',' + Math.round(c[2] * 60);
      let k = this.m.get(key); if (k === undefined) { k = this.p.length / 3; this.m.set(key, k); this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); } this.i.push(k);
    }
    return this;
  };
  Shape.prototype.geo = function () {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.i.length) g.setIndex(this.i); g.computeBoundingBox(); return g;
  };
  /* weicher Klecks: Kugel mit sanften Beulen, Normalen bleiben rund (wirkt wolkig-weich) */
  function blob(r, detail, cx, cy, cz, bump, sy) {
    const g = new THREE.IcosahedronGeometry(r, detail), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + (noise(x * 1.7 + cx * 3, y * 1.7 + cy, z * 1.7 + cz * 3) - .5) * (bump || .22);
      P.setXYZ(i, x * k + cx, y * k * (sy || 1) + cy, z * k + cz);
    }
    /* runde Normalen (Kugel-Richtung, leicht von den Beulen gestört) – die Fläche wirkt weich statt facettiert */
    const N = g.attributes.normal, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v.set(P.getX(i) - cx, (P.getY(i) - cy) / ((sy || 1) * (sy || 1)), P.getZ(i) - cz).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    return g;
  }
  /* Laub: dunkel innen/unten, hell oben, leichte Flecken */
  const leafColor = (base, hi, y0, y1) => { const B = col(base), H = col(hi); return (x, y, z, nx, ny) => { const t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) * .55 + Math.max(0, ny) * .45, s = .8 + t * .34; return [lerp(B[0], H[0], t * .8) * s, lerp(B[1], H[1], t * .8) * s, lerp(B[2], H[2], t * .8) * s]; }; };
  const barkColor = hex => { const B = col(hex); return (x, y) => { const s = .72 + Math.min(1, y / 2.2) * .35; return [B[0] * s, B[1] * s, B[2] * s]; }; };
  function trunk(S, h, r0, r1, hex) {
    const g = new THREE.CylinderGeometry(r0, r1, h, 10, 4).translate(0, h / 2, 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), f = y < h * .25 ? 1 + (1 - y / (h * .25)) * .55 : 1; P.setX(i, P.getX(i) * f + Math.sin(y * .9) * .06); P.setZ(i, P.getZ(i) * f); }
    g.computeVertexNormals(); S.add(g, barkColor(hex)); /* Zylinder ist indiziert: Normalen bleiben rund */
  }
  function broadleaf(o) {
    const S = new Shape(); trunk(S, o.th, .26, .4, o.bark);
    const leaf = leafColor(o.base, o.hi, o.th - .6, o.th + o.cr * 2.2), cy = o.th + o.cr * .55;
    S.add(blob(o.cr, 2, 0, cy, 0, .14), leaf);
    for (let k = 0; k < o.n; k++) { const a = k / o.n * Math.PI * 2 + .4, d = o.cr * .78, r = o.cr * (.58 + h3(k, 3, o.n) * .18); S.add(blob(r, 2, Math.sin(a) * d, cy - o.cr * .12 + (k & 1 ? .35 : -.1), Math.cos(a) * d, .14), leaf); }
    S.add(blob(o.cr * .66, 2, .15, cy + o.cr * .72, -.1, .14), leaf);
    if (o.dots) { const D = col(o.dots); for (let k = 0; k < 14; k++) { const a = k * 2.4, e = .2 + h3(k, 1, 2) * 1.1, r = o.cr * 1.12; S.add(new THREE.IcosahedronGeometry(.13, 0).translate(Math.sin(a) * Math.cos(e) * r, cy + Math.sin(e) * r * .85, Math.cos(a) * Math.cos(e) * r), () => D); } }
    return S.geo();
  }
  function pine(o) {
    const S = new Shape(); trunk(S, o.th, .22, .34, 0x8a5a36);
    const leaf = leafColor(o.base, o.hi, o.th - .4, o.th + o.tiers * o.step + 1);
    for (let k = 0; k < o.tiers; k++) {
      const r = o.r * (1 - k / (o.tiers + .6)), hh = o.step * 1.55, y = o.th - .3 + k * o.step, pts = [];
      for (let j = 0; j <= 8; j++) { const t = j / 8; pts.push(new THREE.Vector2(Math.max(.001, r * Math.sin(t * Math.PI * .5) * (1 + Math.sin(t * Math.PI) * .08)), hh * (1 - t) * (1 - t * .15) - (t > .85 ? (t - .85) * 1.2 : 0))); }
      const g = new THREE.LatheGeometry(pts, 14).translate(0, y, 0); g.computeVertexNormals(); S.add(g, leaf);
    }
    return S.geo();
  }
  function bush(o) {
    const S = new Shape(), leaf = leafColor(o.base, o.hi, 0, o.r * 2);
    S.add(blob(o.r, 2, 0, o.r * .75, 0, .25, .85), leaf);
    for (let k = 0; k < 4; k++) { const a = k * 1.7 + .3, d = o.r * .75; S.add(blob(o.r * .62, 1, Math.sin(a) * d, o.r * .5, Math.cos(a) * d, .3, .85), leaf); }
    if (o.dots) { const D = col(o.dots); for (let k = 0; k < 9; k++) { const a = k * 2.4, e = .25 + h3(k, 5, 1) * .9, r = o.r * 1.15; S.add(new THREE.IcosahedronGeometry(.1, 0).translate(Math.sin(a) * Math.cos(e) * r, o.r * .7 + Math.sin(e) * r * .7, Math.cos(a) * Math.cos(e) * r), () => D); } }
    return S.geo();
  }
  function rock(o) {
    const S = new Shape(), B = col(0xb9ae9e), M = col(0x86b866), g = blob(1, 2, 0, .5, 0, .38, .62);
    S.add(g, (x, y, z, nx, ny) => { const m = Math.max(0, (ny - .55) * 2.2) * (noise(x * 2, y, z * 2) > .45 ? 1 : .3), s = .78 + ny * .22 + (noise(x * 3, y * 3, z * 3) - .5) * .15; return [lerp(B[0], M[0], m) * s, lerp(B[1], M[1], m) * s, lerp(B[2], M[2], m) * s]; });
    if (o.two) S.add(blob(.55, 1, .85, .25, .35, .35, .7), (x, y, z, nx, ny) => { const s = .8 + ny * .2; return [B[0] * s, B[1] * s, B[2] * s]; });
    return S.geo();
  }
  function flowers() {
    const S = new Shape(), STEM = col(0x4f9a45), COLS = [0xff7aa8, 0xffd23f, 0xffffff, 0xb98cff, 0xff8a5c], Y = col(0xffd84a);
    for (let k = 0; k < 6; k++) {
      const a = k * 2.1, d = k ? .22 + h3(k, 7, 7) * .2 : 0, x = Math.sin(a) * d, z = Math.cos(a) * d, h = .28 + h3(k, 2, 9) * .16, P = col(COLS[k % COLS.length]);
      S.add(new THREE.CylinderGeometry(.015, .02, h, 3, 1, true).translate(x, h / 2, z), () => STEM);
      /* Blüte: flacher Stern aus 5 runden Blättern (eine Fläche, sparsam) + gelbe Mitte */
      const fl = new THREE.CircleGeometry(.11, 10), FP = fl.attributes.position; for (let v = 1; v < FP.count; v++) { const a = Math.atan2(FP.getY(v), FP.getX(v)), r = .07 + Math.abs(Math.cos(a * 2.5)) * .06; FP.setXY(v, Math.cos(a) * r, Math.sin(a) * r); }
      fl.rotateX(-Math.PI / 2).translate(x, h, z); S.add(fl, () => P);
      S.add(new THREE.CircleGeometry(.035, 6).rotateX(-Math.PI / 2).translate(x, h + .01, z), () => Y);
    }
    return S.geo();
  }
  /* auf die Größe des alten Modells bringen (Fuß bei y=0, Mitte bei x=z=0) */
  function fitTo(g, old) {
    if (!old) return g; if (!old.boundingBox) old.computeBoundingBox(); const a = old.boundingBox, b = g.boundingBox;
    const sx = Math.max(a.max.x - a.min.x, a.max.z - a.min.z) / Math.max(b.max.x - b.min.x, b.max.z - b.min.z), sy = (a.max.y - a.min.y) / (b.max.y - b.min.y), s = Math.min(sx * 1.1, sy);
    g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2); g.scale(s, sy, s); g.computeBoundingBox(); return g;
  }
  /* Deko-Paket: weiche Formen statt Kenney-Ecken */
  C.patchDeko = function (D) {
    if (OFF || !D || !D.G || D.cozy) return; D.cozy = true;
    const make = {
      tree_oak: () => broadleaf({ th: 2.3, cr: 1.55, n: 6, base: 0x3f9f3a, hi: 0xa8e05c, bark: 0x9b6a3e }),
      tree_fat: () => broadleaf({ th: 2.0, cr: 1.75, n: 7, base: 0x52a83c, hi: 0xc8e866, bark: 0x8e5f37, dots: 0xff9f6a }),
      tree_autumn: () => broadleaf({ th: 2.2, cr: 1.6, n: 6, base: 0xf08fb8, hi: 0xffe6f0, bark: 0x8a5a36, dots: 0xffffff }),
      tree_pine: () => pine({ th: 1.1, tiers: 4, step: 1.05, r: 1.9, base: 0x23704f, hi: 0x6fb97a }),
      tree_pine_tall: () => pine({ th: 1.2, tiers: 5, step: 1.1, r: 1.7, base: 0x1f6a4c, hi: 0x63b075 }),
      bush: () => bush({ r: .7, base: 0x3f8f3c, hi: 0x9fd25c }),
      bush_large: () => bush({ r: .9, base: 0x478f3a, hi: 0xb0d860, dots: 0xff86b0 }),
      rock_large: () => rock({ two: true }), rock_small: () => rock({}),
      flower_red: () => flowers()
    };
    for (const k in make) if (D.G[k]) { try { const g = fitTo(make[k](), D.G[k]); D.G[k] = g; if (D.M[k]) { const bb = g.boundingBox; D.M[k].size = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z]; } } catch (e) { console.warn('cozy', k, e); } }
  };
  /* Wind für Gras: wiegt die Halme oben (Shader-Zusatz, kostet fast nichts) */
  const uT = { value: 0 };
  function windMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = sh => { BI.NG.hook(sh); sh.uniforms.uT = uT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);\n#else\nvec3 ip = vec3(0.0);\n#endif\nfloat sw = (sin(uT * 1.6 + ip.x * .31 + ip.z * .23) * .6 + sin(uT * 2.7 + ip.x * .7) * .25) * position.y * .35;\ntransformed.x += sw; transformed.z += sw * .5;'); };
    return m;
  }
  function tuftGeo() {
    /* Halme als Dreiecke von beiden Seiten (eigene Rückseite, damit kein Halm von hinten schwarz wirkt) */
    const S = new Shape(), LO = col(0x5a9f40), HI = col(0xc4e57c), p = [], c = [], n = [];
    for (let k = 0; k < 8; k++) {
      const a = k * 2.4 + .3, rr = .06 + h3(k, 9, 1) * .2, h = .3 + h3(k, 4, 4) * .3, ox = Math.sin(a) * rr, oz = Math.cos(a) * rr, lx = Math.sin(a) * .12, lz = Math.cos(a) * .12, w = .06, px = Math.cos(a) * w, pz = -Math.sin(a) * w;
      const A = [ox - px, 0, oz - pz], B = [ox + px, 0, oz + pz], T = [ox + lx * 1.5, h, oz + lz * 1.5], hi = HI.map(v => v * (.92 + h3(k, 1, 1) * .16));
      p.push(...A, ...B, ...T, ...B, ...A, ...T); c.push(...LO, ...LO, ...hi, ...LO, ...LO, ...hi); for (let j = 0; j < 6; j++) n.push(0, 1, 0);
    }
    S.p = p; S.c = c; S.n = n; return S.geo();
  }
  /* Gras rund um den Spieler + feste Blumenwiesen auf der Hauptinsel */
  C.build = function (o) {
    if (OFF) return { update() {} };
    const { scene, W } = o, eco = !!o.eco, CELL = eco ? 2.2 : 1.6, RAD = eco ? 18 : 24, NX = Math.ceil(RAD * 2 / CELL) + 1, N = NX * NX;
    const ok = new Map(), farm = W.farm;
    const grassAt = (x, z) => {
      const key = Math.round(x * 10) * 100003 + Math.round(z * 10); let v = ok.get(key); if (v !== undefined) return v;
      const d = Math.hypot(x, z); v = d < 152 && !(W.noGrass && W.noGrass.some(q => (x - q.x) * (x - q.x) + (z - q.z) * (z - q.z) < q.r * q.r)) && !(farm && x > farm.x0 - 2 && x < farm.x1 + 2 && z > farm.z0 - 2 && z < farm.z1 + 2) && W.groundY(x, z) < .05 && !W.onRoad(x, z) && (!W.railSdf || W.railSdf(x, z) > 2.2) && W.free(x, z, .35);
      ok.set(key, v); return v;
    };
    const tuft = new THREE.InstancedMesh(tuftGeo(), windMat(), N); tuft.count = 0; tuft.frustumCulled = false; scene.add(tuft);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    let cx = 1e9, cz = 1e9;
    function rebuild(px, pz) {
      cx = px; cz = pz; let n = 0; const gx = Math.floor((px - RAD) / CELL), gz = Math.floor((pz - RAD) / CELL);
      for (let i = 0; i < NX; i++) for (let j = 0; j < NX; j++) {
        const ix = gx + i, iz = gz + j, r = h3(ix, 0, iz); if (r > .86) continue;
        const x = (ix + h3(ix, 1, iz)) * CELL, z = (iz + h3(ix, 2, iz)) * CELL; if ((x - px) * (x - px) + (z - pz) * (z - pz) > RAD * RAD || !grassAt(x, z)) continue;
        const s = .75 + h3(ix, 3, iz) * .7; m4.compose(v3.set(x, 0, z), q.setFromAxisAngle(up, r * 40), s3.set(s, s * (.8 + r * .5), s)); tuft.setMatrixAt(n++, m4);
      }
      tuft.count = n; tuft.instanceMatrix.needsUpdate = true;
    }
    /* Blumenwiesen: feste Gruppen auf der Hauptinsel */
    const fl = new THREE.InstancedMesh(flowers(), BI.mat(), eco ? 260 : 520); let nf = 0; const rn = BI.rng(77);
    for (let t = 0; t < 3000 && nf < fl.count; t++) {
      const a = rn() * Math.PI * 2, d = 20 + Math.sqrt(rn()) * 128, x0 = Math.sin(a) * d, z0 = Math.cos(a) * d; if (!grassAt(x0, z0)) continue;
      for (let k = 0; k < 9 && nf < fl.count; k++) { const x = x0 + (rn() - .5) * 5, z = z0 + (rn() - .5) * 5; if (!grassAt(x, z)) continue; const s = .9 + rn() * .7; m4.compose(v3.set(x, 0, z), q.setFromAxisAngle(up, rn() * 6.3), s3.set(s, s, s)); fl.setMatrixAt(nf++, m4); }
    }
    fl.count = nf; fl.computeBoundingSphere && fl.computeBoundingSphere(); fl.frustumCulled = false; scene.add(fl); W.bigMeshes.push(fl);
    C.grass = tuft; C.flowers = fl;
    return {
      update(dt, t, px, pz, py, hide) {
        uT.value = t; const vis = !hide && py < 25 && Math.hypot(px, pz) < 175; tuft.visible = vis; if (!vis) return;
        if (Math.abs(px - cx) > 3.5 || Math.abs(pz - cz) > 3.5) rebuild(px, pz);
      }
    };
  };
  return C;
})();
