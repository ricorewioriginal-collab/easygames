'use strict';
/* Bunte Insel – Grundlagen: Mathe, Zufall, Geometrie-Bündelung (Batch), Spielfigur, Partikel */
const BI = window.BI = {};
BI.NG = { on: false }; /* neue Grafik: nextgen.js ersetzt diesen Platzhalter; ohne die Datei (Tests) bleibt alles bei der einfachen Darstellung */
BI.TAU = Math.PI * 2;
BI.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
BI.lerp = (a, b, t) => a + (b - a) * t;
BI.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
BI.angDiff = (a, b) => { let d = (b - a) % BI.TAU; if (d > Math.PI) d -= BI.TAU; if (d < -Math.PI) d += BI.TAU; return d; };
/* Flüssiger: unsichtbare Teilbäume (Innenräume, andere Welten, ausgeblendete Figuren – meist ~3/4 der Szene) nicht jedes Bild neu durchrechnen.
   Das Objekt merkt sich „muss neu“ und wird im ersten sichtbaren Bild samt Kindern frisch berechnet – vor dem Zeichnen, das Bild bleibt gleich.
   ?mw=0 schaltet es zum Vergleichen ab. */
if (THREE.Object3D && THREE.REVISION === '128' && !(typeof location !== 'undefined' && /[?&]mw=0/.test(location.search))) (function () {
  /* wie three r128 Object3D.updateMatrixWorld, nur dass unsichtbare Kinder gar nicht erst aufgerufen werden */
  THREE.Object3D.prototype.updateMatrixWorld = function (force) {
    if (this.matrixAutoUpdate) this.updateMatrix();
    if (this.matrixWorldNeedsUpdate || force) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; force = true; }
    const ch = this.children; for (let i = 0, l = ch.length; i < l; i++) { const c = ch[i]; if (c.visible) c.updateMatrixWorld(force); else c.matrixWorldNeedsUpdate = true; }
  };
})();
/* Bäume der Nebeninseln (statisch gebaut): zum Schütteln/Hauen wie auf der Hauptinsel (fun.js nearTree) */
BI.ISLE_TREES = []; BI.isleTree = (x, z, top) => { BI.ISLE_TREES.push({ x, z, top: top || 4, hp: 5, cd: 0, still: true }); };
BI.rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/* Schriftbilder brauchen auf WebGL 1 bei nicht-zweierpotenten Canvasgrößen lineare Filter ohne Mipmaps. */
BI.labelTexture = function (canvas) {
  const t = new THREE.CanvasTexture(canvas), pot = v => v > 0 && (v & (v - 1)) === 0;
  t.generateMipmaps = pot(canvas.width) && pot(canvas.height);
  t.minFilter = t.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
};
/* Speicher: 3 Spielstände im Browser (localStorage). Spielstand 1 nutzt die alten Namen (bunteInsel.save …), 2 und 3 eigene Namen. */
BI.store = {
  KEYS: ['save', 'build', 'photos', 'art'], slot: 1,
  key(k, s) { s = s || this.slot; return 'bunteInsel.' + (s === 1 ? '' : 's' + s + '.') + k; },
  get(k, d) { try { const v = localStorage.getItem(this.key(k)); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { if (this.frozen) return true; try { localStorage.setItem(this.key(k), JSON.stringify(v)); return true; } catch (e) { return false; /* ohne Speicher spielen */ } },
  meta() { try { return JSON.parse(localStorage.getItem('bunteInsel.meta')) || {}; } catch (e) { return {}; } },
  setMeta(m) { try { localStorage.setItem('bunteInsel.meta', JSON.stringify(m)); } catch (e) { } },
  /* Kurzinfo für die Spielstand-Karten */
  info(s) { try { const v = JSON.parse(localStorage.getItem(this.key('save', s))); if (!v || typeof v !== 'object') return { has: false }; return { has: true, stars: v.stars | 0, hero: v.hero || 'jannis', pn: v.pname || '', pet: v.pet || 'blitz', stk: Array.isArray(v.stk) ? v.stk.length : 0, ts: v.ts || 0 }; } catch (e) { return { has: false }; } },
  clear(s) { for (const k of this.KEYS) { try { localStorage.removeItem(this.key(k, s)); } catch (e) { } } },
  /* Sicherungsdatei: alles eines Spielstands als JSON */
  exportSlot(s) { const data = {}; for (const k of this.KEYS) { try { const v = localStorage.getItem(this.key(k, s)); if (v != null) data[k] = JSON.parse(v); } catch (e) { } } return { game: 'bunte-insel', v: 1, slot: s, saved: Date.now(), data }; },
  importSlot(s, o) {
    if (!o || o.game !== 'bunte-insel' || !o.data || typeof o.data.save !== 'object' || o.data.save === null) return false;
    this.clear(s); try { for (const k of this.KEYS) if (o.data[k] != null) localStorage.setItem(this.key(k, s), JSON.stringify(o.data[k])); } catch (e) { return false; } return true;
  }
};
(function () { let s = 0; try { s = parseInt(sessionStorage.getItem('bi_slot'), 10); } catch (e) { } if (!(s >= 1 && s <= 3)) s = (BI.store.meta().last | 0); BI.store.slot = s >= 1 && s <= 3 ? s : 1; })();

/* ---- Batch: viele einfache Körper zu EINEM Mesh bündeln (Vertexfarben). Runde Körper (Kugel, Zylinder/Kegel ab 6 Ecken) bekommen weiche Normalen
   aus ihrer Vorlage – gleiche Dreiecke, aber rund schattiert statt kantig (kein Low-Poly-Look). Kisten/Dächer bleiben scharfkantig. ?soft=0 = alt. ---- */
(function () {
  const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const _t = new Float32Array(9), cache = {};
  const SOFT = !(typeof location !== 'undefined' && /[?&]soft=0/.test(location.search));
  const nonIdx = (g, soft) => { const n = g.index ? g.toNonIndexed() : g; return { p: n.attributes.position.array, n: soft && SOFT && n.attributes.normal ? n.attributes.normal.array : null }; };
  function prismBase() {
    const a = [-.5, 0, -.5], b = [.5, 0, -.5], c = [0, 1, -.5], d = [-.5, 0, .5], e = [.5, 0, .5], f = [0, 1, .5];
    return { p: new Float32Array([].concat(a, c, b, d, e, f, a, d, f, a, f, c, b, c, f, b, f, e)), n: null };
  }
  /* ---- Next-Gen-Formen ---- */
  const SOFTBOX = !(typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches);
  const isGreen = c => { _c.set(c); return _c.g > Math.max(_c.r, _c.b) + .1; };
  /* Laub: kräftige Grüntöne sowie Blüten-Rosa der Kirschbäume */
  const LEAFX = new Set([0xffb7d5, 0xffc8e0, 0xe8b84a, 0xff9ecb]), isLeaf = c => LEAFX.has(c) || isGreen(c) && _c.g < .88 && _c.g - _c.b > .15 && _c.r < _c.g - .06;
  function leafBall(seed, n) {
    const p = [], nn = [], k = [], g = new THREE.IcosahedronGeometry(.80, 1), q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, rn = BI.rng(311 + seed * 17), dir = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { dir.fromBufferAttribute(P, i); const u = dir.y / .80, f = 1 + Math.sin(dir.x * 5 + seed) * Math.cos(dir.z * 4.3 + seed * 2) * .07; p.push(dir.x * f, dir.y * f, dir.z * f); dir.normalize(); nn.push(dir.x, dir.y, dir.z); k.push(.60 + .30 * (u * .5 + .5)); }
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, rr = Math.sqrt(1 - y * y), a = i * 2.39996; dir.set(Math.sin(a) * rr, y, Math.cos(a) * rr); up.set(rn() - .5, rn() - .1, rn() - .5); t.copy(up).addScaledVector(dir, -up.dot(dir)).normalize(); b.crossVectors(dir, t);
      const gs = Math.min(1.6, Math.max(1, Math.sqrt(120 / n))), L = (.34 + rn() * .16) * gs, W = (.13 + rn() * .06) * gs, lift = .06 + rn() * .20, R0 = .82 + rn() * .16, f = (.70 + .42 * (y * .5 + .5)) * (.80 + rn() * .42), pt = (u, v, h) => [dir.x * (R0 + h) + t.x * u + b.x * v, dir.y * (R0 + h) + t.y * u + b.y * v, dir.z * (R0 + h) + t.z * u + b.z * v];
      const A = pt(-L * .5, 0, 0), B = pt(0, W, lift * .7), C = pt(L * .62, 0, lift), D = pt(0, -W, lift * .7);
      for (const [q3, f3] of [[A, f * .82], [C, f * 1.12], [B, f], [A, f * .82], [D, f], [C, f * 1.12]]) { p.push(...q3); k.push(f3); const nx = dir.x + (q3 === B ? b.x : q3 === D ? -b.x : 0) * .35, ny = dir.y + .15, nz = dir.z + (q3 === B ? b.z : q3 === D ? -b.z : 0) * .35, l = Math.hypot(nx, ny, nz); nn.push(nx / l, ny / l, nz / l); }
    }
    return { p: new Float32Array(p), n: new Float32Array(nn), k };
  }
  BI.leafBall = leafBall;
  function frondBase() {
    const p = [], n = [], k = [], N = 9, arc = t => .42 - 1.7 * (t - .42) * (t - .42), seg = (a, b, c, f) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const l = Math.hypot(x, y, z) || 1, s = y < 0 ? -1 : 1; x *= s / l; y *= s / l; z *= s / l; for (const o of [[a, b, c], [a, c, b]]) for (const v of o) { p.push(...v); n.push(x, y, z); k.push(f); } };
    for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, z0 = t0 - .5, z1 = t1 - .5, w = Math.sin(Math.min(1, .16 + t0 * .95) * Math.PI) * .5 + .05, y0 = arc(t0), y1 = arc(t1); for (const s of [-1, 1]) seg([0, y0, z0], [s * w, y0 - .13 - w * .12, z1 + .03], [0, y1, z1], i & 1 ? 1.06 : .9); }
    return { p: new Float32Array(p), n: new Float32Array(n), k };
  }
  /* Kiste mit gefasten Kanten und weich verlaufenden Normalen (44 Dreiecke) */
  function roundBox(w, h, d, q) {
    const p = [], n = [], H = [w / 2, h / 2, d / 2], tri = (a, b, c, na, nb, nc) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2], f = (uy * wz - uz * wy) * (na[0] + nb[0] + nc[0]) + (uz * wx - ux * wz) * (na[1] + nb[1] + nc[1]) + (ux * wy - uy * wx) * (na[2] + nb[2] + nc[2]); if (f < 0) { [b, c, nb, nc] = [c, b, nc, nb]; } p.push(...a, ...b, ...c); n.push(...na, ...nb, ...nc); };
    const pt = (ax, s) => s.map((v, i) => v * (i === ax ? H[i] : H[i] - q)), ns = (ax, s) => { const o = [0, 0, 0]; o[ax] = s[ax]; return o; };
    for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, v = (ax + 2) % 3; for (const s of [-1, 1]) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const o = [0, 0, 0]; o[ax] = s; o[u] = a; o[v] = b; return o; }), P = c.map(o => pt(ax, o)), N = ns(ax, c[0]); tri(P[0], P[1], P[2], N, N, N); tri(P[0], P[2], P[3], N, N, N); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) { const mk = t => { const o = [0, 0, 0]; o[ax] = t; o[u] = a; o[v] = b; return o; }, o0 = mk(-1), o1 = mk(1), A = pt(u, o0), B = pt(u, o1), C = pt(v, o1), D = pt(v, o0), NU = ns(u, o0), NV = ns(v, o0); tri(A, B, C, NU, NU, NV); tri(A, C, D, NU, NV, NV); } }
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) { const o = [a, b, c]; tri(pt(0, o), pt(1, o), pt(2, o), ns(0, o), ns(1, o), ns(2, o)); }
    return { p: new Float32Array(p), n: new Float32Array(n) };
  }
  function base(key, make) { return cache[key] || (cache[key] = make()); }

  /* ---- Oberflächen: jede Kiste, Wand, Säule, jedes Dach und jeder Boden bekommt beim Bauen eine passende Oberfläche (Ziegel, Holz, Putz, Fels, Pflaster …).
     Die Nummer (1–16, Reihenfolge wie tools/make-oberflaechen.py) steckt als +4·Nummer im Rot-Wert der Vertexfarbe; js/nextgen.js liest sie wieder aus.
     Von Hand: BI.TEX.<name> vor dem Zeichnen über b.mt = BI.TEX.fels festlegen, b.mt = -1 = glatt lassen, b.mt = 0 = automatisch. new BI.Batch(1) = ganz ohne. ---- */
  const TX = BI.TEX = { gras: 1, sand: 2, asphalt: 3, pflaster: 4, platten: 5, putz: 6, ziegel: 7, holz: 8, schindeln: 9, fels: 10, rinde: 11, laub: 12, metall: 13, stoff: 14, quader: 15, schnee: 16 };
  const hsl = c => { _c.set(c); const r = _c.r, g = _c.g, b = _c.b, hi = Math.max(r, g, b), lo = Math.min(r, g, b); return { r, g, b, hi, sat: hi ? (hi - lo) / hi : 0, green: g > Math.max(r, b) + .04, brown: r > g + .05 && g > b + .015 && hi < .78 && (hi - lo) / hi > .3, warm: r > g && g > b }; };
  const cC = new Map(), cls = c => { let q = typeof c === 'number' ? cC.get(c) : null; if (!q) { q = hsl(c); if (typeof c === 'number') cC.set(c, q); } return q; };
  /* Boden: Wiese, Straße, Pflaster, Platten, Sand, Holzboden */
  const floorTex = (c, size) => { const q = cls(c); if (q.green) return q.sat > .22 ? TX.gras : 0; if (q.b > q.r + .12 && q.sat > .4) return q.hi > .6 ? 0 : TX.platten; if (q.hi < .55 && q.sat < .35) return TX.asphalt; if (q.brown) return TX.holz; if (q.sat < .10 && q.hi > .93) return size > 6 ? TX.platten : 0; if (q.warm && q.sat > .16) return size > 7 ? TX.sand : TX.pflaster; return size > 2.5 ? (q.hi > .72 ? TX.pflaster : TX.platten) : 0; };
  /* Wand: Holz, Ziegel, Steinquader, Putz */
  const wallTex = (c, a, h) => { const q = cls(c); if (q.brown) return TX.holz; if (a > 2 && h > .4 && q.sat < .2 && q.hi > .2 && q.hi < .84) return TX.quader; if (a < 1.4 || h < 1.2) return 0; if (q.green && q.sat > .45) return 0; if (q.sat < .2) return q.hi < .2 ? TX.metall : q.hi < .84 ? TX.quader : TX.putz; if (q.r > q.g * 1.7 && q.r > q.b * 1.7 && a > 3) return TX.ziegel; return a > 2.4 && h > 1.8 ? TX.putz : 0; };
  const roofTex = c => { const q = cls(c); return q.green && q.sat > .3 && q.g < .72 ? TX.laub : TX.schindeln; };
  BI.floorTex = floorTex;

  BI.Batch = class Batch {
    constructor(plain) { this.p = []; this.n = []; this.c = []; this.plain = plain === 1 || !BI.NG.on; this.tx = 0; }
    _push(base, px, py, pz, rx, ry, rz, sx, sy, sz, color, jit) {
      _m.compose(_v.set(px, py, pz), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
      const e = _m.elements, src = base.p; _c.set(color);
      const tx = this.tx; let r = _c.r, g = _c.g, b = _c.b;
      if (jit) { const k = 1 + (Math.random() - .5) * jit; r *= k; g *= k; b *= k; }
      /* weiche Normalen: Normalenmatrix = Drehung · Skalierung⁻¹ → Spalte k von e geteilt durch s_k² */
      const SN = base.n && Math.abs(sx) > 1e-6 && Math.abs(sy) > 1e-6 && Math.abs(sz) > 1e-6 ? base.n : null, ix = 1 / (sx * sx), iy = 1 / (sy * sy), iz = 1 / (sz * sz);
      for (let i = 0; i < src.length; i += 9) {
        for (let k = 0; k < 3; k++) {
          const x = src[i + k * 3], y = src[i + k * 3 + 1], z = src[i + k * 3 + 2];
          _t[k * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
          _t[k * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          _t[k * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        }
        const ux = _t[3] - _t[0], uy = _t[4] - _t[1], uz = _t[5] - _t[2], wx = _t[6] - _t[0], wy = _t[7] - _t[1], wz = _t[8] - _t[2];
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        const l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue;
        nx /= l; ny /= l; nz /= l;
        for (let k = 0; k < 3; k++) {
          this.p.push(_t[k * 3], _t[k * 3 + 1], _t[k * 3 + 2]); if (base.k) { const f = base.k[(i / 3) + k]; this.c.push(Math.min(1, r * f) + tx, Math.min(1, g * f), Math.min(1, b * f)); } else this.c.push(r + tx, g, b);
          if (SN) {
            const ax = SN[i + k * 3] * ix, ay = SN[i + k * 3 + 1] * iy, az = SN[i + k * 3 + 2] * iz;
            let mx = e[0] * ax + e[4] * ay + e[8] * az, my = e[1] * ax + e[5] * ay + e[9] * az, mz = e[2] * ax + e[6] * ay + e[10] * az; const ml = Math.hypot(mx, my, mz);
            if (ml > 1e-9 && (mx * nx + my * ny + mz * nz) / ml > -.2) { this.n.push(mx / ml, my / ml, mz / ml); continue; }
          }
          this.n.push(nx, ny, nz);
        }
      }
    }
    _tex(f) { if (this.plain || this.constructor !== BI.Batch) { this.tx = 0; return; } const m = this.mt | 0; this.tx = m < 0 ? 0 : 4 * (m || f()); }
    /* alle Körper stehen mit der Unterkante auf y (Kugel: y = Mitte) */
    box(x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0, jit = 0) {
      this._tex(() => { const a = Math.max(w, d), c = Math.min(w, d), tilt = Math.abs(rx) + Math.abs(rz); if (tilt > .22 && tilt < 1.2 && a > 2 && c > 1 && h < .6) return roofTex(color); if (h < .5 && c > 1.1 && a > 1.8) return floorTex(color, a); return wallTex(color, a, h); });
      /* Next-Gen: flache grüne Latten hoch oben sind Palmwedel → gefiederte, gebogene Wedel; mittelgroße Kisten bekommen weiche, abgerundete Kanten */
      if (BI.NG.on && this.constructor === BI.Batch) {
        const a = Math.max(w, d), c = Math.min(w, d), m = Math.min(w, h, d);
        if (h <= .13 && y > 2.2 && a >= 2 && a <= 4.2 && c <= .95 && (rx || rz || h <= .1) && isGreen(color)) { const al = d >= w; this._push(base('frond', frondBase), x, y - a * .10, z, rx, ry + (al ? 0 : Math.PI / 2), rz, Math.max(c, .5) * 1.9, a * .55, a * 1.16, color, jit); return; }
        if (SOFTBOX && m >= .45 && a <= 9 && h <= 6) { const q = Math.min(.07, m * .16), key = 'rb' + Math.round(w * 20) + '|' + Math.round(h * 20) + '|' + Math.round(d * 20); this._push(base(key, () => roundBox(w, h, d, q)), x, y + h / 2, z, rx, ry, rz, 1, 1, 1, color, jit); return; }
      }
      this._push(base('box', () => nonIdx(new THREE.BoxGeometry(1, 1, 1))), x, y + h / 2, z, rx, ry, rz, w, h, d, color, jit);
    }
    cyl(x, y, z, rt, rb, h, color, seg = 8, rx = 0, ry = 0, rz = 0, jit = 0) {
      this._tex(() => { const q = cls(color), R = Math.max(rt, rb); if (rt < .3 * rb && rb > 1 && h > 1) return q.green ? TX.laub : q.sat < .15 && q.hi < .85 ? TX.fels : TX.schindeln; if (q.brown) return seg <= 9 && h > R * 2 ? TX.rinde : TX.holz; if (h < .5 && R > 1.4) return floorTex(color, R * 2); return R > .9 && h > 1.2 ? (q.sat < .2 && q.hi < .84 ? TX.quader : q.green ? 0 : TX.putz) : q.sat < .15 && q.hi < .75 && q.hi > .3 && R > .3 && h > 1.4 ? TX.quader : 0; });
      if (BI.NG.on && this.constructor === BI.Batch && seg >= 6) { const R = Math.max(rt, rb); seg = Math.max(seg, R > 2 ? 28 : R > .8 ? 18 : R > .25 ? 12 : 8); }
      const key = 'cyl' + seg + '|' + rt + '|' + rb;
      this._push(base(key, () => nonIdx(new THREE.CylinderGeometry(rt, rb, 1, seg), seg >= 6)), x, y + h / 2, z, rx, ry, rz, 1, h, 1, color, jit);
    }
    cone(x, y, z, r, h, color, seg = 6, jit = 0) { this.cyl(x, y, z, 0, r, h, color, seg, 0, 0, 0, jit); }
    sph(x, y, z, r, color, detail = 1, sx = 1, sy = 1, sz = 1, jit = 0) {
      this._tex(() => { const q = cls(color); return r > .35 && q.sat < .2 && q.hi < .8 ? TX.fels : q.green && q.sat > .3 && r > .9 ? (y > 1.2 ? TX.laub : TX.gras) : 0; });
      if (BI.NG.on && this.constructor === BI.Batch) {
        if (this.mt === TX.laub && r >= .2 || r >= .5 && (r < 3.4 && sy >= .55 && sx < 1.7 && isLeaf(color))) { /* mt = laub: immer Blätterkrone */ const v = Math.abs(Math.round(x * 3 + z * 5)) % 3, big = r > 2 && this.mt === TX.laub ? 2 : r > 1.05; if (!this.plain) this.tx = 4 * TX.laub; this._push(base('leaf' + v + big, () => leafBall(v, (big === 2 ? 120 : big ? 64 : 36) * (SOFTBOX ? 1 : .5) | 0)), x, y, z, 0, (x * 7 + z * 3) % 6.28, 0, r * sx * .95, r * sy * .95, r * sz * .95, color, jit); return; }
        if (r >= 1.6) detail = Math.max(detail, 3); else if (r >= .4) detail = Math.max(detail, 2);
      }
      this._push(base('sphere' + detail, () => nonIdx(new THREE.SphereGeometry(1, Math.max(8, 8 + detail * 4), Math.max(6, 6 + detail * 2)), true)), x, y, z, 0, 0, 0, r * sx, r * sy, r * sz, color, jit);
    }
    /* Dachprisma: Breite w (x), Höhe h, Länge len (z); ry=π/2 dreht den First */
    prism(x, y, z, w, h, len, color, ry = 0, jit = 0) {
      this._tex(() => w > 1.2 && len > 1.2 ? roofTex(color) : 0);
      this._push(base('prism', prismBase), x, y, z, 0, ry, 0, w, h, len, color, jit);
    }
    /* flache Dreiecke/Vierecke von oben (Straßen, Boden) */
    tri(ax, az, bx, bz, cx, cz, y, color) {
      if (!this._in) this._tex(() => { const L = Math.max(Math.hypot(bx - ax, bz - az), Math.hypot(cx - ax, cz - az), Math.hypot(cx - bx, cz - bz)), w = Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / (L || 1); return w < .75 ? 0 : floorTex(color, L); }); _c.set(color); const r = _c.r + this.tx, g = _c.g, b = _c.b;
      if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 0) { let t = bx; bx = cx; cx = t; t = bz; bz = cz; cz = t; }
      for (const [x, z] of [[ax, az], [bx, bz], [cx, cz]]) { this.p.push(x, y, z); this.n.push(0, 1, 0); this.c.push(r, g, b); }
    }
    quad(ax, az, bx, bz, cx, cz, dx, dz, y, color) { this.tri(ax, az, bx, bz, cx, cz, y, color); this.tri(ax, az, cx, cz, dx, dz, y, color); }
    rect(x0, z0, x1, z1, y, color) { this.quad(x0, z0, x1, z0, x1, z1, x0, z1, y, color); }
    /* Rechteck mit beliebiger Drehung um (cx,cz); l entlang der Richtung ry */
    strip(cx, cz, w, l, ry, y, color) {
      const sx = Math.sin(ry), sz = Math.cos(ry), rx = -sz, rz = sx, hw = w / 2, hl = l / 2;
      this.quad(cx - sx * hl - rx * hw, cz - sz * hl - rz * hw, cx + sx * hl - rx * hw, cz + sz * hl - rz * hw,
        cx + sx * hl + rx * hw, cz + sz * hl + rz * hw, cx - sx * hl + rx * hw, cz - sz * hl + rz * hw, y, color);
    }
    ring(cx, cz, r0, r1, y, color, segs = 48, a0 = 0, a1 = BI.TAU) {
      this._tex(() => r1 - r0 < .75 ? 0 : floorTex(color, r1)); this._in = 1; try { this._ring(cx, cz, r0, r1, y, color, segs, a0, a1); } finally { this._in = 0; }
    }
    _ring(cx, cz, r0, r1, y, color, segs, a0, a1) {
      for (let i = 0; i < segs; i++) {
        const t0 = a0 + (a1 - a0) * i / segs, t1 = a0 + (a1 - a0) * (i + 1) / segs, s0 = Math.sin(t0), c0 = Math.cos(t0), s1 = Math.sin(t1), c1 = Math.cos(t1);
        this.quad(cx + s0 * r0, cz + c0 * r0, cx + s0 * r1, cz + c0 * r1, cx + s1 * r1, cz + c1 * r1, cx + s1 * r0, cz + c1 * r0, y, color);
      }
    }
    disc(cx, cz, r, y, color, segs = 24) {
      this._tex(() => floorTex(color, r * 2)); this._in = 1;
      for (let i = 0; i < segs; i++) {
        const t0 = BI.TAU * i / segs, t1 = BI.TAU * (i + 1) / segs;
        this.tri(cx, cz, cx + Math.sin(t0) * r, cz + Math.cos(t0) * r, cx + Math.sin(t1) * r, cz + Math.cos(t1) * r, y, color);
      } this._in = 0;
    }
    get empty() { return !this.p.length; }
    mesh(mat, klein) { /* klein = 1: Normalen in 4 statt 12 Byte je Ecke (große Welt, spart Speicher auf Handys) */
      if (mat && !mat.isMeshLambertMaterial && !mat.isMeshPhongMaterial) for (let i = 0; i < this.c.length; i += 3) this.c[i] %= 4; /* Oberflächen-Nummer kennt nur der Next-Gen-Shader */
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      if (klein) { const n = this.n, k = n.length / 3, N8 = new Int8Array(k * 4); for (let i = 0; i < k; i++) { N8[i * 4] = Math.round(n[i * 3] * 127); N8[i * 4 + 1] = Math.round(n[i * 3 + 1] * 127); N8[i * 4 + 2] = Math.round(n[i * 3 + 2] * 127); } g.setAttribute('normal', new THREE.BufferAttribute(N8, 4, true)); }
      else g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.computeBoundingSphere();
      return new THREE.Mesh(g, mat || BI.mat());
    }
  };
  let shared = null;
  BI.mat = () => shared || (shared = new THREE.MeshLambertMaterial({ vertexColors: true }));
  /* Bodenschichten (Wiese, Sand, Wege, Markierungen liegen nur Millimeter übereinander) trennen: jede Höhenstufe bekommt ein eigenes Mesh mit eigenem
     polygonOffset, damit nichts flackert – auch bei kleiner Tiefenpuffer-Genauigkeit (Handys). Gibt die Meshes zurück; der Rest bleibt im Haupt-Mesh. */
  /* Großes Batch in Kacheln (cell × cell Meter, nach Dreiecks-Mittelpunkt) teilen: jede Kachel ist ein eigenes Mesh mit eigener Hülle,
     so zeichnet die Grafikkarte nur, was die Kamera sieht. Gleiche Dreiecke, gleiches Material – das Bild bleibt identisch. Kleine Batches bleiben ein Mesh. */
  BI.chunkMeshes = (b, mat, cell = 64, minTris = 12000, minCell = 3000) => {
    const p = b.p, n = b.n, c = b.c;
    if (p.length / 9 < minTris) { const m = b.mesh(mat); m.frustumCulled = true; return [m]; }
    const cells = new Map();
    for (let i = 0; i < p.length; i += 9) {
      const key = Math.floor((p[i] + p[i + 3] + p[i + 6]) / 3 / cell) + ',' + Math.floor((p[i + 2] + p[i + 5] + p[i + 8]) / 3 / cell);
      let d = cells.get(key); if (!d) cells.set(key, d = new BI.Batch());
      for (let j = 0; j < 9; j++) { d.p.push(p[i + j]); d.n.push(n[i + j]); d.c.push(c[i + j]); }
    }
    /* Kacheln mit wenig Inhalt landen in einer 4× gröberen Nachbar-Kachel (nicht in einem Insel-weiten Rest, der nie weggelassen werden könnte) –
       so bleiben die Zeichenaufrufe wenige und trotzdem fällt alles hinter der Kamera weg */
    const out = [], big = new Map();
    for (const [key, d] of cells) {
      if (d.p.length / 9 >= minCell) { const m = d.mesh(mat, 1); d.p = d.n = d.c = null; m.frustumCulled = true; out.push(m); continue; }
      const [cx, cz] = key.split(',').map(Number), bk = Math.floor(cx / 4) + ',' + Math.floor(cz / 4);
      let r = big.get(bk); if (!r) big.set(bk, r = new BI.Batch());
      for (let j = 0; j < d.p.length; j++) { r.p.push(d.p[j]); r.n.push(d.n[j]); r.c.push(d.c[j]); }
    }
    for (const r of big.values()) { const m = r.mesh(mat, 1); r.p = r.n = r.c = null; m.frustumCulled = true; out.push(m); }
    return out;
  };
  const LAYERS = [.0005, .006, .016, .021, .0255, .0265, .0275, .0285, .035, .055, .065, .071, .075, .08, .09, .11, .2], lmats = [], pmats = [];
  const PAINT = !(typeof location !== 'undefined' && /[?&]zl=0/.test(location.search));
  const LOD = !(typeof location !== 'undefined' && /[?&]lod=0/.test(location.search)); BI.DETAIL = []; /* ?zl=0 = alte Schichten mit Polygon-Offset (zum Vergleichen) */
  /* Höhenkarte der dünnen Bodenbeläge (Gehwege, Plätze, Straßen, Böden bis 20 cm): 0,5-m-Raster in 32×32-Kacheln, Höhe in mm (0–255).
     W.groundY kannte bisher nur den Grundboden (0) – Figuren, Autos und Spieler standen auf Gehwegen mit den Schuhen im Belag. */
  BI.HeightMap = class {
    constructor(cell = .5) { this.s = cell; this.t = new Map(); }
    tri(ax, ay, az, bx, bz, cx, cz) {
      const h = Math.round(ay * 1000); if (h <= 0) return; const v = Math.min(255, h), s = this.s;
      const det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(det) < 1e-9) return;
      const i0 = Math.ceil(Math.min(ax, bx, cx) / s - .5), i1 = Math.floor(Math.max(ax, bx, cx) / s - .5), j0 = Math.ceil(Math.min(az, bz, cz) / s - .5), j1 = Math.floor(Math.max(az, bz, cz) / s - .5);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const px = (i + .5) * s, pz = (j + .5) * s, w0 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / det, w1 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / det;
        if (w0 < -1e-6 || w1 < -1e-6 || w0 + w1 > 1 + 1e-6) continue;
        const k = (i >> 5) * 65536 + (j >> 5); let T = this.t.get(k); if (!T) this.t.set(k, T = new Uint8Array(1024)); const q = (i & 31) * 32 + (j & 31); if (v > T[q]) T[q] = v;
      }
    }
    get(x, z) { const i = Math.floor(x / this.s), j = Math.floor(z / this.s), T = this.t.get((i >> 5) * 65536 + (j >> 5)); return T ? T[(i & 31) * 32 + (j & 31)] / 1000 : 0; }
  };
  /* Bodenfarben (1-m-Raster): oberste Fläche je Punkt – daran erkennt das Gras auf ALLEN Inseln, wo Wiese ist und welche Farbe sie hat */
  BI.GroundMap = class {
    constructor() { this.t = new Map(); }
    tri(p, c, i) {
      const ax = p[i], y = p[i + 1], az = p[i + 2], bx = p[i + 3], bz = p[i + 5], cx = p[i + 6], cz = p[i + 8], det = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(det) < .02) return;
      const col = ((c[i] % 4 * 255 & 255) << 16) | ((c[i + 1] * 255 & 255) << 8) | (c[i + 2] * 255 & 255), i0 = Math.ceil(Math.min(ax, bx, cx) - .5), i1 = Math.floor(Math.max(ax, bx, cx) - .5), j0 = Math.ceil(Math.min(az, bz, cz) - .5), j1 = Math.floor(Math.max(az, bz, cz) - .5);
      for (let a = i0; a <= i1; a++) for (let j = j0; j <= j1; j++) { const px = a + .5, pz = j + .5, w0 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / det, w1 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / det; if (w0 < -1e-6 || w1 < -1e-6 || w0 + w1 > 1 + 1e-6) continue;
        const k = (a >> 5) * 65536 + (j >> 5); let T = this.t.get(k); if (!T) this.t.set(k, T = { y: new Float32Array(1024).fill(-9), c: new Uint32Array(1024) }); const q = (a & 31) * 32 + (j & 31); if (y >= T.y[q]) { T.y[q] = y; T.c[q] = col; } }
    }
    get(x, z) { const i = Math.floor(x), j = Math.floor(z), T = this.t.get((i >> 5) * 65536 + (j >> 5)); if (!T) return null; const q = (i & 31) * 32 + (j & 31); return T.y[q] < -5 ? null : T.c[q]; }
  };
  BI.groundMap = new BI.GroundMap();
  BI.layerMeshes = (b, chunk, hmap) => {
    let p = b.p, n = b.n, c = b.c; const L = LAYERS.map(() => new BI.Batch()), M = new BI.Batch();
    for (let i = 0; i < p.length; i += 9) {
      const y0 = p[i + 1]; let d = M;
      if (n[i + 1] > .9 && y0 < .2 && Math.abs(p[i + 4] - y0) < 1e-4 && Math.abs(p[i + 7] - y0) < 1e-4) { for (let k = 0; k < LAYERS.length; k++) if (y0 <= LAYERS[k]) { d = L[k]; break; } if (hmap && BI.NG.on) BI.groundMap.tri(p, c, i); if (hmap) hmap.tri(p[i], y0, p[i + 2], p[i + 3], p[i + 5], p[i + 6], p[i + 8]); }
      for (let j = 0; j < 9; j++) { d.p.push(p[i + j]); d.n.push(n[i + j]); d.c.push(c[i + j]); }
    }
    if (hmap) { b.p = []; b.n = []; b.c = []; p = n = c = null; } /* große Welt: Rohdaten sofort freigeben, sonst liegt beim Laden alles mehrfach im Speicher */
    const mk = (bb, mt) => chunk ? BI.chunkMeshes(bb, mt, chunk) : [bb.mesh(mt)];
    /* Detail-Ebene (nur große Welt mit Kacheln): winzige Dreiecke (< 0,03 m² – Blumen, Schrauben, kleine Kugeln, ~55 % aller Dreiecke) kommen in eigene,
       feinere Kacheln, die main.js ab einer Entfernung ausblendet (BI.DETAIL, je nach Grafikstufe 70–150 m); kleine Teile (< 0,3 m²) erst ab 150–360 m. Nah sieht alles gleich aus. ?lod=0 = aus. */
    let out;
    if (chunk && LOD) {
      const big = new BI.Batch(), det = new BI.Batch(), mid = new BI.Batch(), q = M.p;
      for (let i = 0; i < q.length; i += 9) {
        const ux = q[i + 3] - q[i], uy = q[i + 4] - q[i + 1], uz = q[i + 5] - q[i + 2], wx = q[i + 6] - q[i], wy = q[i + 7] - q[i + 1], wz = q[i + 8] - q[i + 2];
        const ar = .5 * Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx), d = ar < .03 ? det : ar < .3 ? mid : big;
        for (let j = 0; j < 9; j++) { d.p.push(q[i + j]); d.n.push(M.n[i + j]); d.c.push(M.c[i + j]); }
      }
      if (hmap) { M.p = []; M.n = []; M.c = []; }
      out = mk(big, BI.mat());
      /* Stufe 1 = winzige Teile (verschwinden zuerst), Stufe 2 = kleine Teile (erst weit draußen, z. B. Häuser-Details auf fernen Inseln) */
      for (const [bb, tier] of [[det, 1], [mid, 2]]) if (!bb.empty) for (const m of BI.chunkMeshes(bb, BI.mat(), 56, 0, 0)) { m.userData.detail = tier; BI.DETAIL.push(m); out.push(m); }
    } else out = mk(M, BI.mat());
    if (PAINT) {
      /* Gegen Flackern: Bodenflächen werden wie von einem Maler von unten nach oben aufgetragen (zuerst gezeichnet, Tiefentest „immer“, nach Höhe sortiert).
         Vorher lagen in einer Schicht Wege/Plätze/Markierungen 0–4 mm übereinander und kämpften um jedes Pixel. Das ist sicher, weil die Kamera
         immer über dem Boden ist: ein Sehstrahl nach unten trifft die höhere Fläche zuerst – also gewinnt immer die zuletzt gemalte, höhere Fläche.
         Die geschriebene Tiefe ist die der obersten Fläche, darum verdecken Boden und Wege weiterhin alles darunter (Wasser, Hänge). */
      L.forEach((lb, k) => {
        if (lb.empty) return; const q = lb.p, ord = []; for (let i = 0; i < q.length; i += 9) ord.push(i); ord.sort((x, y) => q[x + 1] - q[y + 1] || x - y);
        const sb = new BI.Batch(); for (const i of ord) for (let j = 0; j < 9; j++) { sb.p.push(q[i + j]); sb.n.push(lb.n[i + j]); sb.c.push(lb.c[i + j]); }
        const m = pmats[k] || (pmats[k] = new THREE.MeshLambertMaterial({ vertexColors: true, depthFunc: THREE.AlwaysDepth }));
        for (const ms of mk(sb, m)) { ms.renderOrder = -100 + k; out.push(ms); }
      });
      return out;
    }
    L.forEach((lb, k) => { if (lb.empty) return; if (!k) { out.push(...mk(lb, BI.mat())); return; } const m = lmats[k] || (lmats[k] = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 * k, polygonOffsetUnits: -2 * k })); out.push(...mk(lb, m)); });
    return out;
  };
})();

/* ---- Spielfigur ---- */
BI.SHIRTS = [0xff5a5a, 0x3fa0ff, 0xffc933, 0x4cd07d, 0xb36bff, 0xff8fc8, 0xffffff, 0x23262d, 0xff8a1f, 0x7de0d0, 0x16335e, 0x8a5a33, 0xc2453d, 0x9aa5b8, 0xf1d98a, 0x2dc4c4]; // die ersten 6 nutzen auch die Passanten
BI.SKINS = [0xffd2a8, 0xf3c9a0, 0xe0a979, 0xc68a5a, 0x8d5a3b, 0x5a3a28, 0xffe4d1, 0xe8b48a, 0x6f4430, 0x8fd18a, 0x8ec5ff, 0xd9a8ff, 0xffb3c9, 0xe8832a, 0xc9ced6]; // die letzten sechs sind Fantasie-Hautfarben (Fuchs-Orange, Silber)
BI.HAIRS = [0x222222, 0x6b4423, 0xa14a2b, 0xd0642a, 0xd9a441, 0xf3d98a, 0xb36bff, 0x3fa0ff, 0xffffff, 0x9aa0a8, 0xe0382b, 0xff8fc8, 0x4cd07d, 0x2dc4c4, 0x16335e, 0x8a5a33, 0xffd23f, 0x6a3fd0];
BI.STYLES = ['none', 'spiky', 'curly', 'long', 'pig', 'bun', 'ponytail', 'bob', 'mohawk', 'afro', 'braids', 'short', 'side', 'dreads', 'topknot', 'twinbuns', 'fringe', 'wavy', 'shaggy', 'pixie', 'curtain', 'mullet', 'bald'];
BI.STYLE_ICONS = ['🙂', '⚡', '🌀', '💇', '🎀', '🍥', '🐴', '🧒', '🦔', '☁️', '🪢', '✂️', '💈', '🧶', '🍙', '🐼', '🪮', '🌊', '🦁', '🧚', '🎭', '🎸', '🥚'];
BI.EYES = [0x222233, 0x3b6fe0, 0x2e9e5b, 0x7a4a1e, 0x9b4de0, 0x9aa0a8, 0xff8a1f, 0xe0382b, 0x2dc4c4, 0xff8fc8];
BI.MOUTHS = ['none', 'smile', 'open', 'grin', 'pout', 'tongue', 'flat', 'sad'];
BI.MOUTH_ICONS = ['😶', '🙂', '😮', '😁', '😗', '😛', '😐', '🙁'];
/* Sims-artige Auswahllisten (Studio): jeder Eintrag [Symbol, Name] */
BI.CUO = {
  build: [['🧍', 'Schlank'], ['🙂', 'Normal'], ['💪', 'Kräftig'], ['🫃', 'Rund']], hgt: [['🐣', 'Winzig'], ['🧒', 'Klein'], ['🙂', 'Mittel'], ['🧑', 'Groß'], ['🦒', 'Riesig']], age: [['👶', 'Kind'], ['🧒', 'Teenie'], ['🧑', 'Erwachsen'], ['👴', 'Senior']],
  face: [['🔵', 'Rund'], ['🥚', 'Oval'], ['⬜', 'Eckig'], ['💗', 'Zart']], nose: [['·', 'Klein'], ['🔵', 'Rund'], ['🔺', 'Spitz'], ['🐽', 'Groß']], brow: [['🚫', 'Keine'], ['➖', 'Normal'], ['🟰', 'Dick'], ['😠', 'Streng']], eyeS: [['👁️', 'Rund'], ['🤩', 'Groß'], ['😑', 'Schmal'], ['😪', 'Müde'], ['✨', 'Glitzer']],
  lip: [0xc2453d, 0xe0382b, 0xff5a8a, 0xb36bff, 0x7a2a3a], beard: [['🚫', 'Kein'], ['🧔', 'Stoppeln'], ['🥸', 'Schnurrbart'], ['🧐', 'Zwirbel'], ['🐐', 'Ziegenbart'], ['🧔‍♂️', 'Vollbart'], ['🎅', 'Langer Bart'], ['🧑‍🦲', 'Koteletten'], ['📍', 'Fliege']], beardc: [null, 0x222222, 0x6b4423, 0xa14a2b, 0xf3d98a, 0xcccccc],
  ctype: [['👕', 'T-Shirt'], ['🧥', 'Kapuzenpulli'], ['🧶', 'Rollkragen'], ['🧥', 'Jacke'], ['👔', 'Anzug'], ['🦺', 'Weste']], sleeve: [['👕', 'Kurz'], ['🧥', 'Lang'], ['🎽', 'Ärmellos']], bot: [['👖', 'Hose'], ['🩳', 'Shorts'], ['👗', 'Rock'], ['👘', 'Langer Rock']], shoeT: [['👟', 'Turnschuhe'], ['🥾', 'Stiefel'], ['🩴', 'Sandalen'], ['🦶', 'Barfuß']],
  glassT: [['🚫', 'Keine'], ['👓', 'Rund'], ['🕶️', 'Sonnenbrille'], ['🤓', 'Streber'], ['💖', 'Herz']], glassC: [0x1b1b25, 0xe0382b, 0x3fa0ff, 0xff5a8a, 0xffd23f], ear: [['🚫', 'Keine'], ['⚪', 'Stecker'], ['⭕', 'Creolen'], ['🌸', 'Blume']], neck: [0, 0xffd23f, 0xff5a8a, 0x3fa0ff, 0xffffff], band: [0, 0xe0382b, 0xffd23f, 0x3fa0ff, 0xff5a8a, 0x23262d], clip: [0, 0xff5a8a, 0xffd23f, 0x3fa0ff], mask: [0, 0x23262d, 0xe0382b, 0x3fa0ff]
};
BI.HGT = [.84, .92, 1, 1.08, 1.16];
BI.AGEV = [{ s: .68, h: 1.28 }, { s: .9, h: 1.1 }, { s: 1, h: 1 }, { s: .95, h: .98 }];
BI.SHOES = [0x2a2a3a, 0xffffff, 0xe0382b, 0xffd23f, 0x3fa0ff, 0x4cd07d];
BI.SIZES = [.88, 1, 1.12];
BI.LOGOS = [null, 0xffffff, 0xffd23f, 0xff5a8a, 0x3fa0ff];
BI.PANTS = [0x3d4a7a, 0x23262d, 0x5a3d2b, 0x2d6a4f, 0x7a3d6a, 0xffffff, 0x16335e, 0x9aa5b8, 0xe0382b, 0xffd23f, 0x6a3fd0, 0xf1d98a];
BI.HATS = ['none', 'bear', 'cat', 'bunny', 'cap', 'crown', 'pirate', 'wizard', 'chef', 'party', 'cowboy', 'helmet', 'viking', 'tophat', 'flowers', 'headphones', 'santa', 'ninja'];
BI.HAT_ICONS = { none: '🙂', bear: '🐻', cat: '🐱', bunny: '🐰', cap: '🧢', crown: '👑', pirate: '🏴‍☠️', wizard: '🧙', chef: '🧑‍🍳', party: '🥳', cowboy: '🤠', helmet: '⛑️', viking: '🪓', tophat: '🎩', flowers: '🌸', headphones: '🎧', santa: '🎅', ninja: '🥷' };
/* Spielbare Helden (Jannis hat sein eigenes Aussehen); „custom“ = selbst gestalten */
BI.HEROES = [
  { id: 'jannis', name: 'Jannis', icon: '👦', o: { preset: 'jannis' } },
  { id: 'mia', name: 'Mia', icon: '👧', o: { shirt: 0xff6fae, pants: 0x7a5ce0, hair: 0x6b4423, skin: 0xffd2a8, style: 'pig', dress: true, logo: 0xffffff } },
  { id: 'leo', name: 'Leo', icon: '⚽', o: { shirt: 0x2fae5a, pants: 0xffffff, hair: 0xd0642a, skin: 0xf3c9a0, style: 'spiky', logo: 0xffd23f, shoe: 0xffd23f } },
  { id: 'luna', name: 'Fee Luna', icon: '🧚', o: { shirt: 0xb36bff, pants: 0xb36bff, hair: 0x222222, skin: 0x8d5a3b, style: 'long', dress: true, wings: true, hat: 'crown' } },
  { id: 'ben', name: 'Ritter Ben', icon: '🛡️', o: { shirt: 0x9aa5b8, pants: 0x5a3d2b, hair: 0xa14a2b, skin: 0xffd2a8, hat: 'helmet', cape: true } },
  { id: 'emma', name: 'Emma', icon: '🌻', o: { shirt: 0xffd23f, pants: 0x3d9aff, hair: 0xf3d98a, skin: 0xf3c9a0, style: 'curly', logo: 0xff6b6b } },
  { id: 'piet', name: 'Käpt\'n Piet', icon: '🏴‍☠️', o: { shirt: 0xe8453c, pants: 0x23262d, hair: 0x222222, skin: 0xe0a979, hat: 'pirate', patch: true } },
  { id: 'zoe', name: 'Astronautin Zoe', icon: '🚀', o: { shirt: 0xf4f4ff, pants: 0xf4f4ff, hair: 0x6b4423, skin: 0xe0a979, style: 'bun', hat: 'helmet', logo: 0xe0382b, pack: true } },
  { id: 'tom', name: 'Cowboy Tom', icon: '🤠', o: { shirt: 0x4da3ff, pants: 0x6b4423, hair: 0x6b4423, skin: 0xffd2a8, hat: 'cowboy', logo: 0xffd23f } },
  { id: 'max', name: 'Koch Max', icon: '🧑‍🍳', o: { shirt: 0xffffff, pants: 0x3d4a7a, hair: 0x222222, skin: 0x8d5a3b, hat: 'chef' } },
  { id: 'oma', name: 'Oma Gerda', icon: '👵', o: { shirt: 0xc2453d, pants: 0x7a3d6a, hair: 0xcccccc, skin: 0xffe4d1, style: 'bun', dress: true, wrink: 1, glassT: 1, necklace: 0xffffff, hsc: .98, scale: .92, shoe: 0x5a3d2b } },
  { id: 'opa', name: 'Opa Otto', icon: '👴', o: { shirt: 0x8a5a33, pants: 0x3d4a7a, hair: 0xe8e8e8, skin: 0xf3c9a0, style: 'bald', beard: 5, beardc: 0xe8e8e8, ctype: 2, glassT: 3, wrink: 1, hsc: .98, scale: .94 } },
  { id: 'kai', name: 'Ninja Kai', icon: '🥷', o: { shirt: 0x23262d, pants: 0x23262d, hair: 0x222222, skin: 0xe0a979, hat: 'ninja', mask: 0xe0382b, sleeve: 1, shoeT: 1, shoe: 0x23262d } },
  { id: 'lilly', name: 'Prinzessin Lilly', icon: '👸', o: { shirt: 0xff8fc8, pants: 0xff8fc8, hair: 0xd9a441, skin: 0xffd2a8, style: 'wavy', dress: true, hat: 'crown', earring: 2, necklace: 0xffffff, eyeS: 1, lip: 0xff5a8a } },
  { id: 'supermax', name: 'Supermax', icon: '🦸', o: { shirt: 0x3fa0ff, pants: 0xe0382b, hair: 0x222222, skin: 0xf3c9a0, style: 'short', cape: true, mask: 0x23262d, build: 2, logo: 0xffd23f, shoeT: 1, shoe: 0xe0382b } },
  { id: 'rex', name: 'Rockstar Rex', icon: '🎸', o: { shirt: 0x23262d, pants: 0x23262d, hair: 0xe0382b, skin: 0xf3c9a0, style: 'mohawk', ctype: 3, glassT: 2, earring: 1, brow: 3, shoeT: 1, shoe: 0x23262d, sleeve: 2 } },
  { id: 'merlin', name: 'Zauberer Merlin', icon: '🧙‍♂️', o: { shirt: 0x6a3fd0, pants: 0x6a3fd0, hair: 0xe8e8e8, skin: 0xffd2a8, hat: 'wizard', beard: 6, beardc: 0xe8e8e8, ctype: 1, wrink: 1, glassT: 1, sleeve: 1, hsc: .98 } },
  { id: 'olaf', name: 'Wikinger Olaf', icon: '🪓', o: { shirt: 0x8a5a33, pants: 0x5a3d2b, hair: 0xd0642a, skin: 0xffd2a8, hat: 'viking', beard: 5, beardc: 0xd0642a, build: 2, shoeT: 1, shoe: 0x5a3d2b, brow: 2 } },
  { id: 'bea', name: 'Bäckerin Bea', icon: '🥐', o: { shirt: 0xffffff, pants: 0xf1d98a, hair: 0x6b4423, skin: 0xf3c9a0, hat: 'chef', overall: true, blush: true, earring: 1, mouth: 'grin' } },
  { id: 'pippo', name: 'Clown Pippo', icon: '🤡', o: { shirt: 0xff5a5a, pants: 0xffd23f, hair: 0xff8a1f, skin: 0xffe4d1, style: 'curly', hat: 'party', nose: 1, mouth: 'grin', eyeS: 1, lip: 0xe0382b, stripe: true, build: 2, shoe: 0xe0382b, bot: 1 } },
  /* Popstar Kay: eigene Figur im Glam-Rock-Stil (helle Strubbelfrisur, dicke Brauen, Ziegenbart, Septum-Ring, Ketten, oranger Mantel) mit Regenbogen-Pride-Shirt */
  { id: 'kay', name: 'Popstar Kay', icon: '🎤', o: { shirt: 0xe8672a, pants: 0x8d929c, hair: 0xf3d98a, skin: 0xf3c9a0, style: 'mullet', beard: 4, beardc: 0x6b4423, brow: 3, ctype: 3, rainbow: true, earring: 1, necklace: 0xffd23f, nosering: true, lip: 0xb23c35, shoeT: 1, shoe: 0x23262d, scale: 1.03 } },
  /* Zotik, der Weltenhörer: Fuchs-Mensch (eigene Erfindung) mit grünem Schal, Lederriemen, fingerlosen Handschuhen und buschigem Schwanz */
  { id: 'zotik', name: 'Zotik', icon: '🦊', o: { shirt: 0x6b4a2a, pants: 0x3a2a1a, hair: 0xf08a24, skin: 0xe8832a, style: 'shaggy', fox: true, eye: 0x3fb04a, brow: 2, mouth: 'none', sleeve: 2, scarf: 0x3fa04a, harness: 0x5a3a1e, gloves: 0x4a2e18, shoeT: 1, shoe: 0x4a2e18, ctype: 5, blush: false } },
  { id: 'lyra', name: 'Lyra', icon: '✨', o: { shirt: 0x2e2c4a, pants: 0x2a2638, hair: 0xff9ad0, skin: 0xf3c9a0, style: 'wavy', cape: true, necklace: 0xd8a84a, clip: 0xb06cff, shoeT: 1, shoe: 0x7a4a26 } },
  { id: 'rovan', name: 'Rovan', icon: '⚔️', o: { shirt: 0x5a78b0, pants: 0x4a3424, hair: 0x7a4a2a, skin: 0xe0a979, style: 'short', cape: true, ctype: 3, brow: 3, build: 2, shoeT: 1, shoe: 0x3a2a1e, scale: 1.04 } },
  { id: 'nia', name: 'Nia', icon: '🏹', o: { shirt: 0xa8c878, pants: 0x4a6a2a, hair: 0x6ac05a, skin: 0xf3c9a0, style: 'ponytail', eye: 0x3aa04a, shoeT: 1, shoe: 0x5a3a22 } },
  /* Figuren aus den Welten (eigene Erfindungen, inspiriert von den Vorbildern der Inseln) */
  { id: 'muschel', name: 'Käpt’n Muschel', icon: '⚓', world: 'DAMPF', o: { shirt: 0x2a4a8a, pants: 0xffffff, hair: 0xe8e8e8, skin: 0xe0a979, style: 'bald', beard: 5, beardc: 0xe8e8e8, hat: 'cap', build: 2, glassT: 1, wrink: 1, hsc: .98 } },
  { id: 'glimmer', name: 'Fee Glimmer', icon: '🧚‍♀️', world: 'MAERCHEN', o: { shirt: 0x6bff9a, pants: 0x35c870, hair: 0xfff3a0, skin: 0xf6d2b0, style: 'bun', dress: true, wings: true, hat: 'flowers', scale: .95 } },
  { id: 'brisa', name: 'Drachenwächterin Brisa', icon: '🐉', world: 'DRACHEN', o: { shirt: 0xd0642a, pants: 0x5a3d2b, hair: 0xe0382b, skin: 0xc68a5a, style: 'ponytail', cape: true, headband: 0xffd23f, shoeT: 1, shoe: 0x5a3d2b } },
  { id: 'pim', name: 'Kapselmeisterin Pim', icon: '🥚', world: 'RAETSEL', o: { shirt: 0xffd23f, pants: 0x4da3ff, hair: 0xff8fc8, skin: 0xffd2a8, style: 'pig', hat: 'cap', logo: 0xffffff, scale: .92 } },
  { id: 'lio', name: 'Lichtwanderer Lio', icon: '🗝️', world: 'SCHLUESSEL', o: { shirt: 0x4a4aa8, pants: 0x23262d, hair: 0xf3d98a, skin: 0xf3c9a0, style: 'spiky', cape: true, necklace: 0xffd23f, shoeT: 1, shoe: 0x23262d } },
  { id: 'schwammi', name: 'Schwammi', icon: '🧽', world: 'SCHWAMM', o: { shirt: 0xffffff, pants: 0x8a5a2a, hair: 0xffe14a, skin: 0xffe14a, style: 'bald', freckles: true, mouth: 'grin', eyeS: 2, scale: .9, logo: 0xffd23f } },
  { id: 'lena', name: 'Trainerin Lena', icon: '⚽', world: 'FUSSBALL', o: { shirt: 0x2fae5a, pants: 0xffffff, hair: 0x6b4423, skin: 0xf3c9a0, style: 'ponytail', logo: 0xffffff, shoe: 0xffd23f } },
  { id: 'okeana', name: 'Orakel Okeana', icon: '🔱', world: 'ATLANTIS', o: { shirt: 0x2fd0d0, pants: 0x2fd0d0, hair: 0x3fa0ff, skin: 0xe8b48a, style: 'long', dress: true, hat: 'crown', necklace: 0xffffff, earring: 2 } },
  { id: 'mira', name: 'Mira von Lunaris', icon: '🌙', world: 'ZOTIK', o: { shirt: 0xc8d8ff, pants: 0x22336e, hair: 0x4a86f0, skin: 0xf3c9a0, style: 'long', cape: true, dress: true, earring: 1, necklace: 0xb06cff, clip: 0xb06cff, eye: 0x3a8cff } },
  { id: 'frida', name: 'Funkmeisterin Frida', icon: '📻', world: 'RADIO', o: { shirt: 0xff5a8a, pants: 0x3a3a4a, hair: 0x222222, skin: 0x8d5a3b, style: 'curly', hat: 'headphones' } },
  { id: 'bruno', name: 'Parkchef Bruno', icon: '🎡', world: 'PARK', o: { shirt: 0xe8453c, pants: 0x23262d, hair: 0x6b4423, skin: 0xf3c9a0, hat: 'tophat', beard: 4, beardc: 0x6b4423, build: 2, logo: 0xffd23f } },
  { id: 'berta', name: 'Baumeisterin Berta', icon: '🧱', world: 'BAULAND', o: { shirt: 0xffd23f, pants: 0x3d9aff, hair: 0x8a5a33, skin: 0xffd2a8, style: 'bun', hat: 'helmet', overall: true, shoeT: 1, shoe: 0x5a3d2b } },
  { id: 'luna2', name: 'Stadtführerin Luna', icon: '🏙️', world: 'CITY', o: { shirt: 0xb36bff, pants: 0xb36bff, hair: 0x222222, skin: 0xc68a5a, style: 'bob', dress: true, glassT: 3 } },
  { id: 'berti', name: 'Bürgermeister Berti', icon: '🎖️', world: 'PUPS', o: { shirt: 0x3a6ad8, pants: 0x23262d, hair: 0xcccccc, skin: 0xe0a979, hat: 'cap', beard: 4, beardc: 0xcccccc, build: 2, glassT: 1, medal: true } },
  { id: 'romy', name: 'Regenbogen-Romy', icon: '🌈', world: 'RAINBOW', o: { shirt: 0xffffff, pants: 0xff8a1f, hair: 0xff8a1f, skin: 0xe0a979, style: 'curly', dress: true, rainbow: true, earring: 1 } },
  { id: 'pia', name: 'Fellretterin Pia', icon: '🐶', world: 'PUPS', o: { shirt: 0x4da3ff, pants: 0x23262d, hair: 0xd9a441, skin: 0xffd2a8, style: 'ponytail', hat: 'cap', logo: 0xffd23f } },
  { id: 'karl', name: 'Kino-Karl', icon: '🎬', world: 'DAMPF', o: { shirt: 0xffffff, pants: 0x23262d, hair: 0x222222, skin: 0xf3c9a0, style: 'side', glassT: 2, bowtie: true, ctype: 1 } },
  { id: 'perle', name: 'Kapitänin Perle', icon: '🐚', world: 'ATLANTIS', o: { shirt: 0x35d6e0, pants: 0xffffff, hair: 0x4da3ff, skin: 0xffe4d1, style: 'long', hat: 'flowers', dress: true } },
  { id: 'dario', name: 'Detektiv Dario', icon: '🕵️', world: 'CITY', o: { shirt: 0x9aa5b8, pants: 0x3a3a4a, hair: 0x222222, skin: 0xc68a5a, hat: 'cowboy', glassT: 3, brow: 3, scarf: true } },
  { id: 'astrid', name: 'Astronomin Astrid', icon: '🔭', world: 'CITY', o: { shirt: 0x1d2a6a, pants: 0x2a2a3a, hair: 0xe8e8e8, skin: 0xffe4d1, style: 'bun', hat: 'wizard', glassT: 1, wrink: 1, hsc: .98 } },
  { id: 'paolo', name: 'Pizzabäcker Paolo', icon: '🍕', world: 'CITY', o: { shirt: 0xffffff, pants: 0x3d4a7a, hair: 0x222222, skin: 0xe0a979, hat: 'chef', beard: 4, beardc: 0x222222, build: 2, mouth: 'grin' } },
  { id: 'kai_t', name: 'Trainer Kai', icon: '🧢', world: 'TASCHI', o: { shirt: 0x3f6fd8, pants: 0x3a3a4a, hair: 0x222222, skin: 0xf3c9a0, hat: 'cap', style: 'spiky', logo: 0xffffff } },
  { id: 'ulme', name: 'Professor Ulme', icon: '🔬', world: 'TASCHI', o: { shirt: 0xffffff, pants: 0x6a5a4a, hair: 0xc8c8d0, skin: 0xf3c9a0, style: 'short', glassT: 1, wrink: 1, logo: 0xe8453c } },
  { id: 'hanna', name: 'Schwester Hanna', icon: '💖', world: 'TASCHI', o: { shirt: 0xff9ac0, pants: 0xffffff, hair: 0xff9ac0, skin: 0xf3c9a0, style: 'bun' } },
  { id: 'fiete', name: 'Fels-Fiete', icon: '🪨', world: 'TASCHI', o: { shirt: 0x8a8a96, pants: 0x4a4a5a, hair: 0x6b4423, skin: 0xd8a070, style: 'spiky', build: 2 } },
  { id: 'perla', name: 'Perla', icon: '💧', world: 'TASCHI', o: { shirt: 0x3f9cff, pants: 0xffffff, hair: 0xff8a3a, skin: 0xf3c9a0, style: 'ponytail' } },
  { id: 'volt', name: 'Käpt’n Volt', icon: '⚡', world: 'TASCHI', o: { shirt: 0xffd23f, pants: 0x3a3a4a, hair: 0x4a3320, skin: 0xd8a070, style: 'short', hat: 'pirate' } },
  { id: 'aurelia', name: 'Meisterin Aurelia', icon: '👑', world: 'TASCHI', o: { shirt: 0xb36bff, pants: 0xb36bff, hair: 0xf3d98a, skin: 0xf3c9a0, style: 'long', dress: true, hat: 'crown' } },
  { id: 'jette', name: 'Jette (Team Funke)', icon: '🎈', world: 'TASCHI', o: { shirt: 0xffffff, pants: 0xffffff, hair: 0xe8453c, skin: 0xf3c9a0, style: 'long', dress: true, logo: 0xe8453c } },
  { id: 'jim', name: 'Jim (Team Funke)', icon: '🎈', world: 'TASCHI', o: { shirt: 0xffffff, pants: 0xffffff, hair: 0x3f8cff, skin: 0xf3c9a0, style: 'spiky', logo: 0xe8453c } },
  { id: 'custom', name: 'Eigener Held', icon: '🎨', o: {} }
];
BI.TOYVEH = ['rcheli', 'skate', 'rollator', 'scooter', 'bicycle', 'bumper', 'mower', 'bobby', 'bike', 'limo', 'ice', 'taxi']; /* Spielzeug-Fahrzeuge aus dem Spielzeugladen („Holen“) */
BI.heroById = id => BI.HEROES.find(h => h.id === id) || BI.HEROES[0];
/* Studio-Daten (cu) → makeChar-Optionen. Alles optional; ungültige Werte fallen auf Standard zurück (auch bei Daten von Mitspielern). */
BI.cuOpts = function (cu) {
  cu = cu || {}; const C = BI.CUO, n = (v, max, d) => { v = v | 0; return v >= 0 && v < max ? v : d; }, col = (arr, i) => arr[n(i, arr.length, 0)] || 0, o = {};
  const age = n(cu.age, 4, 2), A = BI.AGEV[age], hg = cu.hgt != null ? BI.HGT[n(cu.hgt, 5, 2)] : (BI.SIZES[cu.size == null ? 1 : n(cu.size, 3, 1)] || 1);
  o.scale = hg * A.s; if (A.h !== 1) o.hsc = A.h; if (age === 3) o.wrink = 1;
  if (cu.build != null) o.build = n(cu.build, 4, 1); if (cu.face) o.face = n(cu.face, 4, 0); if (cu.nose) o.nose = n(cu.nose, 4, 0); if (cu.brow != null) o.brow = n(cu.brow, 4, 1); if (cu.eyeS) o.eyeS = n(cu.eyeS, 5, 0);
  if (cu.lip) o.lip = col(C.lip, cu.lip); if (cu.blush === 0) o.blush = false; if (cu.scar) o.scar = 1;
  if (cu.beard) { o.beard = n(cu.beard, 9, 0); const bc = col(C.beardc, cu.beardc); if (bc) o.beardc = bc; }
  if (cu.hair2) o.hair2 = BI.HAIRS[n(cu.hair2, BI.HAIRS.length, 0)];
  if (cu.ctype) o.ctype = n(cu.ctype, 6, 0); if (cu.sleeve) o.sleeve = n(cu.sleeve, 3, 0); if (cu.bot) o.bot = n(cu.bot, 4, 0); if (cu.shoeT) o.shoeT = n(cu.shoeT, 4, 0);
  if (cu.glassT) { o.glassT = n(cu.glassT, 5, 0); o.glassC = col(C.glassC, cu.glassC); } if (cu.ear) o.earring = n(cu.ear, 4, 0); if (cu.neck) o.necklace = col(C.neck, cu.neck) || undefined;
  if (cu.watch) o.watch = 1; if (cu.band) o.headband = col(C.band, cu.band) || undefined; if (cu.clip) o.clip = col(C.clip, cu.clip) || undefined; if (cu.mask) o.mask = col(C.mask, cu.mask) || undefined;
  return o;
};
/* Zufalls-Figur (Würfel-Knopf im Studio) */
BI.randomCu = function () {
  const r = n => (Math.random() * n) | 0, C = BI.CUO, one = (p, a) => Math.random() < p ? a : 0;
  return { skin: r(BI.SKINS.length > 9 ? 9 : BI.SKINS.length), hair: r(BI.HAIRS.length), style: r(BI.STYLES.length), eye: r(BI.EYES.length), mouth: 1 + r(7), pants: r(BI.PANTS.length), shoe: r(BI.SHOES.length), top: 0, build: r(4), hgt: 1 + r(3), age: Math.random() < .5 ? 2 : 1 + r(3), face: r(4), nose: r(4), brow: 1 + r(3), eyeS: r(5), lip: r(5), fr: r(2), beard: Math.random() < .25 ? 1 + r(8) : 0, beardc: r(6), ctype: r(6), sleeve: r(3), bot: r(4), shoeT: r(4), glassT: one(.3, 1 + r(4)), glassC: r(5), ear: r(4), neck: one(.25, 1 + r(4)), band: one(.15, 1 + r(5)), mask: one(.08, 1 + r(3)), watch: one(.2, 1), hair2: one(.25, 1 + r(17)), acc: {} };
};
/* Vorlage (Held) → Studio-Daten: so startet man wie bei den Sims mit einer Vorlage und ändert nur, was man will */
BI.presetToCu = function (po) {
  po = po || {}; const near = (arr, c) => { if (c == null) return 0; let b = 0, bd = 1e12; arr.forEach((v, i) => { const d = ((v >> 16) - (c >> 16)) ** 2 + (((v >> 8) & 255) - ((c >> 8) & 255)) ** 2 + ((v & 255) - (c & 255)) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }, C = BI.CUO;
  const cu = { skin: near(BI.SKINS, po.skin), hair: near(BI.HAIRS, po.hair), style: Math.max(0, BI.STYLES.indexOf(po.style || 'none')), eye: 0, mouth: 1, pants: near(BI.PANTS, po.pants), shoe: near(BI.SHOES, po.shoe != null ? po.shoe : 0x2a2a3a), top: po.dress ? 1 : po.overall ? 2 : 0, stripe: po.stripe ? 1 : 0, logo: po.logo ? near(BI.LOGOS.filter(x => x), po.logo) + 1 : 0, acc: {} };
  for (const k of ['glasses', 'pack', 'cape', 'wings', 'teddy', 'patch', 'fox', 'rainbow']) if (po[k]) cu.acc[k] = true;
  for (const k of ['build', 'face', 'nose', 'brow', 'eyeS', 'beard', 'ctype', 'sleeve', 'bot', 'shoeT', 'glassT']) if (po[k] != null) cu[k] = po[k]; if (po.earring) cu.ear = po.earring; if (po.wrink) cu.age = 3; if (po.beardc != null) cu.beardc = Math.max(0, C.beardc.findIndex(c => c === po.beardc)); if (po.lip != null) cu.lip = Math.max(0, C.lip.indexOf(po.lip));
  if (po.mask) cu.mask = Math.max(0, C.mask.indexOf(po.mask)); if (po.necklace) cu.neck = Math.max(0, C.neck.indexOf(po.necklace)); if (po.mouth) cu.mouth = Math.max(0, BI.MOUTHS.indexOf(po.mouth)); if (po.scale) cu.hgt = po.scale < .9 ? 1 : po.scale > 1.05 ? 3 : 2;
  return { cu, shirt: near(BI.SHIRTS, po.shirt != null ? po.shirt : 0xff5a5a), hat: Math.max(0, BI.HATS.indexOf(po.hat || 'none')) };
};
/* Haustiere: Blitz (Polizeihund) + weitere, gleiche Bedienung (pose/trick/reset) */
BI.PETS = [
  { id: 'blitz', name: 'Blitz', icon: '🐕‍🦺' }, { id: 'bello', name: 'Bello', icon: '🐶' }, { id: 'mieze', name: 'Mieze', icon: '🐱' },
  { id: 'hoppel', name: 'Hoppel', icon: '🐰' }, { id: 'schnuffel', name: 'Schnuffel', icon: '🐷' }, { id: 'rexi', name: 'Rexi', icon: '🦖' },
  { id: 'fuchs', name: 'Funki', icon: '🦊', unlock: 'schluesselreich' }, { id: 'waschbaer', name: 'Räubi', icon: '🦝', unlock: 'schwammi' }, { id: 'einhorn', name: 'Sternenstaub', icon: '🦄', unlock: 'karussell' }, { id: 'baerchen', name: 'Brummi', icon: '🐻', unlock: 'forscher5' },
  { id: 'zuendel', name: 'Zündel', icon: '🐲', mascot: true }, { id: 'willi', name: 'Willi', icon: '🐭', mascot: true }, { id: 'moosling', name: 'Felli', icon: '🌱', mascot: true } // Maskottchen aus anderen Welten: werden dort als Partner freigeschaltet
];
/* Maskottchen-Partner: Figur der Welt (BI.makeDrache / BI.makeWilli) mit der gleichen Haustier-Schnittstelle (pose/trick/reset) */
BI.makeMascotPet = function (def) {
  const dr = def.id === 'zuendel', mo = def.id === 'moosling', rig = dr ? BI.makeDrache({}) : mo ? BI.makeMoosling() : BI.makeWilli(), root = new THREE.Group(); rig.root.scale.setScalar(dr ? 1 : 1.1); root.add(rig.root);
  return { group: root, reset() { rig.root.position.y = 0; },
    trick(nm, k) { rig.set(dr || mo ? 'happy' : 'dance', k * 3, 0); },
    pose(phase, amp, wag) { const mv = amp > .05; if (mo) { rig.set(mv ? 'walk' : 'idle', phase / 8); } else if (dr) { rig.set(mv ? 'walk' : 'idle', phase / 8); rig.root.position.y = 0; } else { rig.set('idle', phase / 2); rig.root.position.y = mv ? Math.abs(Math.sin(phase)) * .09 : 0; } } };
};
BI.makePet = function (kind, name) {
  const def = BI.PETS.find(p => p.id === kind) || BI.PETS[0]; name = name || def.name;
  if (def.kapsel && BI.makeKapselPet) return BI.makeKapselPet(def);
  if (def.mascot) return BI.makeMascotPet(def);
  if (def.id === 'blitz') return BI.makeDog({ name });
  const K = {
    bello: { c: 0xd9a05b, c2: 0xffffff, ear: 'floppy', sn: .1, tail: 'up', sz: .95 },
    mieze: { c: 0x8d93a8, c2: 0xffffff, ear: 'point', sn: -.06, tail: 'long', sz: .8 },
    hoppel: { c: 0xffffff, c2: 0xffc2d4, ear: 'long', sn: -.06, tail: 'puff', sz: .78 },
    schnuffel: { c: 0xffa8c0, c2: 0xff6f9a, ear: 'fsmall', sn: .04, tail: 'curl', sz: .9 },
    rexi: { c: 0x4cd07d, c2: 0xffe27a, ear: 'none', sn: .16, tail: 'thick', sz: 1, spikes: true },
    fuchs: { c: 0xe8742a, c2: 0xffffff, ear: 'point', sn: .1, tail: 'puff', sz: .85 }, waschbaer: { c: 0x8a8d98, c2: 0x3a3a44, ear: 'fsmall', sn: .02, tail: 'long', sz: .8 },
    einhorn: { c: 0xffffff, c2: 0xff9ad8, ear: 'point', sn: .12, tail: 'long', sz: 1.05 }, baerchen: { c: 0x8a5a33, c2: 0xe0b890, ear: 'fsmall', sn: .06, tail: 'puff', sz: 1.05 }
  }[def.id], mat = BI.mat(), C = K.c, C2 = K.c2, DK = 0x2a2a33;
  const root = new THREE.Group(), b = new BI.Batch(1), inner = new THREE.Group(); root.add(inner);
  /* runde, weiche Formen (Kugeln/Kapseln) statt Kisten */
  b.sph(0, .5, 0, 1, C, 2, .23, .21, .46); b.sph(0, .4, .04, 1, C2, 2, .18, .13, .36); b.sph(0, .55, .44, 1, C, 2, .19, .2, .17);
  b.sph(0, .83, .84, .2, C, 2, 1, .95, 1); b.sph(0, .77, 1.02 + K.sn * .5, 1, C2, 2, .11, .08, .1 + K.sn * .5); b.sph(0, .81, 1.12 + K.sn, .045, def.id === 'schnuffel' ? 0xff3a7a : DK, 1);
  for (const sd of [-1, 1]) { b.sph(sd * .085, .9, .98, .05, 0xffffff, 1); b.sph(sd * .085, .9, 1.017, .031, DK, 1); b.sph(sd * .075, .915, 1.04, .011, 0xffffff, 0); }
  if (K.ear === 'floppy') { for (const sd of [-1, 1]) b.sph(sd * .19, .8, .84, 1, 0x8a5a33, 1, .05, .15, .08); }
  else if (K.ear === 'fsmall') { for (const sd of [-1, 1]) b.sph(sd * .14, 1.0, .8, .075, C2, 1); }
  else if (K.ear === 'point') { for (const sd of [-1, 1]) { b.cyl(sd * .12, .95, .8, .006, .07, .2, C, 8, 0, 0, -sd * .25); b.box(sd * .12, .82, 1.1, .2, .01, .01, 0xffffff); b.box(sd * .12, .79, 1.1, .2, .01, .01, 0xffffff); } b.sph(0, .64, -.05, 1, 0x5e6478, 1, .14, .05, .3); }
  else if (K.ear === 'long') { for (const sd of [-1, 1]) { b.cyl(sd * .08, .94, .78, .035, .045, .44, C, 8, 0, 0, -sd * .1); b.cyl(sd * .08, .98, .805, .018, .024, .34, C2, 8, 0, 0, -sd * .1); } }
  if (def.id === 'einhorn') b.cyl(0, 1.0, .95, .005, .05, .28, 0xffd23f, 8, .45);
  if (K.spikes) { for (let i = 0; i < 5; i++) b.cone(0, .66, .35 - i * .22, .08 - i * .008, .2, 0xffb02e, 8); b.sph(0, .8, 1.05, 1, 0xffffff, 1, .1, .03, .03); }
  inner.add(b.mesh(mat));
  function leg(x, z) { const g = new THREE.Group(), l = new BI.Batch(1); l.cyl(0, -.36, 0, .066, .058, .36, C, 10); l.sph(0, -.37, .03, 1, C2, 1, .08, .05, .1); g.add(l.mesh(mat)); g.position.set(x, .38, z); inner.add(g); return g; }
  const fl = leg(-.15, .5), fr = leg(.15, .5), bl = leg(-.15, -.36), br = leg(.15, -.36);
  const tg = new THREE.Group(), t = new BI.Batch(1);
  if (K.tail === 'long') { t.cyl(0, -.22, -.24, .028, .05, .5, C, 8, -.95); t.sph(0, .2, -.43, .05, def.id === 'einhorn' ? 0xff9ad8 : 0x5e6478, 1); }
  else if (K.tail === 'puff') t.sph(0, .02, -.14, .17, C2, 2);
  else if (K.tail === 'curl') { t.sph(0, .05, -.1, .07, C2, 1); t.sph(0, .16, -.16, .07, C2, 1); t.sph(0, .2, -.06, .06, C2, 1); }
  else if (K.tail === 'thick') { t.cyl(0, -.32, -.32, .06, .12, .64, C, 10, -1.35); t.sph(0, .07, -.64, .06, C, 1); }
  else { t.cyl(0, -.16, -.2, .03, .055, .42, C, 8, -1.1); t.sph(0, .14, -.39, .05, C2, 1); }
  tg.add(t.mesh(mat)); tg.position.set(0, .62, -.46); inner.add(tg);
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 56; const cx = cv.getContext('2d'); cx.font = 'bold 36px Fredoka, system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 7; cx.strokeStyle = '#16335e'; cx.strokeText(name, 96, 30); cx.fillStyle = '#fff'; cx.fillText(name, 96, 30);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: BI.labelTexture(cv), transparent: true, depthWrite: false })); sp.scale.set(1.1, .32, 1); sp.position.set(0, 1.6 + (K.ear === 'long' ? .2 : 0), .3); root.add(sp);
  root.scale.setScalar(K.sz);
  return {
    group: root,
    trick(nm, k) {
      const e = k < .15 ? k / .15 : k > .85 ? (1 - k) / .15 : 1, kk = Math.min(1, k); inner.rotation.set(0, 0, 0); inner.position.set(0, 0, 0);
      if (nm === 'sit' || nm === 'paw') { inner.rotation.x = -.55 * e; inner.position.y = -.2 * e; bl.rotation.x = br.rotation.x = -1.4 * e; fl.rotation.x = fr.rotation.x = 0; if (nm === 'paw') fl.rotation.x = -(1.2 + Math.sin(k * 28) * .35) * e; }
      else if (nm === 'roll') { inner.rotation.z = kk * BI.TAU; inner.position.y = .3 * Math.sin(kk * Math.PI); }
      else if (nm === 'beg') { inner.rotation.x = -1.1 * e; inner.position.y = .28 * e; fl.rotation.x = fr.rotation.x = -.9 * e; bl.rotation.x = br.rotation.x = 0; }
      else if (nm === 'flip') { inner.rotation.x = -kk * BI.TAU; inner.position.y = 1.1 * Math.sin(kk * Math.PI); }
    },
    reset() { inner.rotation.set(0, 0, 0); inner.position.set(0, 0, 0); },
    pose(phase, amp, wag) { const s = Math.sin(phase) * amp, hop = def.id === 'hoppel'; if (hop) { fl.rotation.x = fr.rotation.x = s; bl.rotation.x = br.rotation.x = s; inner.position.y = Math.abs(s) * .12; } else { fl.rotation.x = s; br.rotation.x = s; fr.rotation.x = -s; bl.rotation.x = -s; } tg.rotation.y = Math.sin(phase * (wag ? 3.2 : 1.4)) * (wag ? .7 : .25); }
  };
};
BI.HEAD_K = 1.08;
BI.makeChar = function (o) {
  o = o || {}; if (o.buddy && BI.makeBuddy) return BI.makeBuddy(o); /* Tier-/Fantasie-Gäste (js/gaeste.js) */ const o0 = o;
  const J = o.preset === 'jannis'; // Jannis: blonder Pilzkopf, dunkles Marvel-Shirt, braune Hose, Fernsteuerung
  if (J) o = Object.assign({ shirt: 0x1d2342, pants: 0x7a5230, skin: 0xffd6b3, hair: 0xf3d98a, hat: 'none', shoe: 0x1d2a44 }, o);
  const shirt = o.shirt != null ? o.shirt : 0xff5a5a, pants = o.pants != null ? o.pants : 0x3d4a7a, skin = o.skin != null ? o.skin : 0xffd2a8, hair = o.hair != null ? o.hair : 0x6b4423, hat = o.hat || 'none';
  const root = new THREE.Group(), body = new BI.CharacterBatch(); root.userData.opts = o0;
  /* Modell-Körper (js/figuren.js, Kenney Mini Characters): Rumpf, Arme, Beine aus echten Modellen, umgefärbt; Kopf, Gesicht, Frisur und Hut bleiben (Wiedererkennung) */
  const FG = BI.Figuren, KK = FG && FG.use(o) ? FG.variant(o) : null, kkB = !!KK && FG.body(body, o, KK, shirt, pants, skin);
  if (J) { const dz = kkB ? .03 : 0; // bunter Aufdruck wie beim Marvel-Shirt
    body.sph(0, 1.085, .152 + dz, .17, 0xffffff, 3, 1, .2, .1); body.sph(0, .975, .156 + dz, .11, 0x3fd18a, 3, 1, .45, .12); body.sph(0, .86, .16 + dz, .1, 0x9a5be0, 3, 1, 1, .12); body.sph(0, .86, .168 + dz, .045, 0xe8eaff, 3, 1, 1, .1); body.sph(0, .75, .156 + dz, .14, 0xff5fa8, 3, 1, .36, .12); /* runde, weiche Aufdruck-Formen */
  }
  if (!kkB && BI.NG.on) BI.bodyHull(body, o, shirt, pants, skin); else if (!kkB) {
  body.profile(0,.5,0,[[0,0],[.21,0],[.225,.035],[.225,.2],[.20,.22],[0,.22]],.62,pants);
  body.profile(0,.66,0,[[0,0],[.238,0],[.25,.035],[.245,.16],[.245,.37],[.228,.47],[.15,.50],[0,.50]],.66,shirt);
  if (o.rainbow) { const RB = [0x9b4de0, 0x3f8cff, 0x4cd07d, 0xffd23f, 0xff8a1f, 0xe8453c], coat = (o.ctype | 0) === 3; for (let k = 0; k < 6; k++) { if (coat) body.box(0, .70 + k * .052, .165, .27, .052, .02, RB[k]); else body.profile(0, .71 + k * .052, 0, [[.2535, 0], [.2535, .052]], .66, RB[k]); } } // Regenbogen-Pride-Shirt (Mantel offen: Streifen in der Mitte)
  body.arc(0,1.17,.15,.105,.055,.015,new THREE.Color(shirt).multiplyScalar(.72).getHex(),Math.PI,BI.TAU,10);
  body.profile(0,.665,0,[[.242,0],[.247,.02]],.66,new THREE.Color(shirt).multiplyScalar(.86).getHex());
  if(!J&&!o.overall&&o.logo==null) body.sph(-.12,.98,.143,.034,new THREE.Color(shirt).lerp(new THREE.Color(0xffffff),.45).getHex(),3,1,1,.35); /* kleiner runder Anstecker statt eckiger Brusttasche */
  }
  const BLD = [[.86, .9], [1, 1], [1.14, 1.1], [1.3, 1.3]][o.build != null ? Math.max(0, Math.min(3, o.build | 0)) : 1], hd = new BI.CharacterBatch();
  const FS = [[1, 1.05, 1], [.93, 1.14, .97], [1.06, .98, 1.02], [.98, 1.08, 1]][(o.face | 0) & 3];
  hd.sph(0, 1.42, 0, .285, skin, 2, FS[0], FS[1], FS[2]);
  if (((o.face | 0) & 3) === 2) hd.sph(0, 1.325, .008, .20, skin, 1, 1.12, .65, 1.1); // eckiger Kiefer
  const mz = (o.beard | 0) >= 5 ? .285 : .255, dz = mz - .255, lip = o.lip != null ? o.lip : 0xc2453d;
  { const sk2 = new THREE.Color(skin).multiplyScalar(.86).getHex(), hc = new THREE.Color(hair).multiplyScalar(.8).getHex(), ey = o.eye != null ? o.eye : 0x3a2a1a, bc = o.beardc != null ? o.beardc : hair;
    if (!BI.NG.on || kkB) body.cyl(0, 1.1, 0, .085, .095, .12, skin, 8); // Hals
    for (const sd of [-1, 1]) { if (!kkB && !BI.NG.on) body.sph(sd * .27, 1.1, 0, .105, shirt, 1, 1, 1, 1); hd.sph(sd * .262, 1.42, 0, .05, skin, 0, .55, 1, .9); } // Schultern + Ohren
    BI.characterFace(hd, o, skin, hair, FS, J);
    const bd = o.beard | 0; // Bart
    if (bd === 1) hd.sph(0, 1.3, 0, .28, new THREE.Color(skin).lerp(new THREE.Color(bc), .2).getHex(), 1, .95, .42, 1); /* Bartstoppeln: weicher Schatten am Kinn, Mund liegt davor */
    else if (bd >= 2 && bd <= 4 || bd === 7) { for (const sd of [-1, 1]) hd.sph(sd * .047, 1.372, .262, .052, bc, 3, 1.15, .42, .5); if (bd === 3) for (const sd of [-1, 1]) hd.sph(sd * .11, 1.39, .248, .036, bc, 3, 1.2, .5, .5); if (bd === 4) hd.sph(0, 1.262, .222, .05, bc, 3, .9, 1.25, .6); } /* runder Schnurrbart, Zwirbel, Kinnbart */
    if (bd === 5 || bd === 6) { hd.sph(0,1.25,.10,.235,bc,1,1,.72,.84); for (const sd of [-1, 1]) hd.sph(sd*.232,1.33,.08,.06,bc,0,.65,1.4,1.3); for (const sd of [-1, 1]) hd.sph(sd * .047, 1.372, .272, .052, bc, 3, 1.15, .42, .5); if (bd === 6) { hd.cone(0, .98, .17, .22, .34, bc, 6, 0); } }
    if (bd === 7) for (const sd of [-1, 1]) hd.sph(sd * .255, 1.38, .07, .06, bc, 3, .5, 1.6, 1);
    if (bd === 8) hd.sph(0, 1.268, .25, .025, bc, 3, 1, 1, .6);
    const gt = o.glassT | 0, gc = o.glassC != null ? o.glassC : 0x1b1b25; // Brillen-Typen
    if (gt === 1) { for (const sd of [-1,1]) { hd.arc(sd*.105,1.458,.321,.067,.066,.009,gc,0,BI.TAU,16);hd.box(sd*.185,1.45,.23,.015,.014,.17,gc); }hd.arc(0,1.461,.319,.038,.012,.007,gc,0,Math.PI,6); }
    else if (gt === 2) { for (const sd of [-1, 1]) hd.sph(sd * .108, 1.458, .3, .072, gc, 3, 1.1, .82, .25); hd.box(0, 1.46, .308, .06, .02, .03, gc); for (const sd of [-1, 1]) hd.box(sd * .19, 1.46, .22, .03, .03, .1, gc); } /* Sonnenbrille mit runden Gläsern */
    else if (gt === 3) { for (const sd of [-1, 1]) { hd.box(sd * .095, 1.5, .308, .16, .025, .025, gc); hd.box(sd * .095, 1.4, .308, .16, .025, .025, gc); hd.box(sd * .095 - .08, 1.45, .308, .025, .1, .025, gc); hd.box(sd * .095 + .08, 1.45, .308, .025, .1, .025, gc); } hd.box(0, 1.46, .308, .06, .025, .025, gc); }
    else if (gt === 4) for (const sd of [-1, 1]) { hd.box(sd * .095, 1.46, .308, .15, .05, .03, 0xff5a8a); hd.box(sd * .095, 1.42, .308, .1, .05, .03, 0xff5a8a); hd.box(sd * .095, 1.485, .308, .06, .04, .03, 0xff5a8a); }
    if (o.mask) { for (const sd of [-1,1]) hd.arc(sd*.105,1.458,.311,.067,.068,.015,o.mask,0,BI.TAU,12); hd.box(0,1.45,.31,.065,.025,.018,o.mask); }
    const er = o.earring | 0; if (er) for (const sd of [-1, 1]) { if (er === 1) hd.sph(sd * .308, 1.36, 0, .03, 0xffd23f, 0); else if (er === 2) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; hd.sph(sd * .277, 1.33 + Math.cos(a) * .05, Math.sin(a) * .05, .014, 0xffd23f, 0); } else hd.sph(sd * .308, 1.35, 0, .05, 0xff5a8a, 0, .6, 1, 1); }
    if (o.nosering) { hd.arc(0, 1.386, .322, .024, .024, .005, 0xffd23f, Math.PI, BI.TAU, 8); hd.sph(.032, 1.322, .292, .012, 0xc9ced6, 0); hd.sph(-.032, 1.322, .292, .012, 0xc9ced6, 0); } // Septum- und Lippen-Piercing
    if (o.fox) { const F = skin, C = 0xfff0d8; // Fuchs: spitze Ohren, helle Schnauze mit Nase, Wangenfell
      for (const sd of [-1, 1]) { hd.cone(sd * .15, 1.6, -.02, .105, .3, F, 4); hd.cone(sd * .15, 1.6, .02, .06, .2, C, 4); hd.sph(sd * .252, 1.335, .1, .07, C, 0, .8, 1, 1.1); hd.cone(sd * .27, 1.27, .08, .055, .12, C, 4); }
      hd.sph(0, 1.365, .3, .085, C, 1, 1, .8, 1.25); hd.sph(0, 1.39, .395, .032, 0x2a1a14, 0, 1, .8, .9); }
    if (o.headband) { hd.box(0, 1.55, 0, .6, .06, .56, o.headband); }
    if (o.clip) hd.box(.2, 1.6, .12, .12, .04, .04, o.clip, 0, 0, .4);
  }
  BI.characterHair(hd, o, hair, J);
  if (hat === 'bear') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .6, 1.02); hd.sph(-.2, 1.68, 0, .1, 0x8a5a33, 1); hd.sph(.2, 1.68, 0, .1, 0x8a5a33, 1); hd.sph(-.2, 1.68, .04, .05, 0xffc9a0, 0); hd.sph(.2, 1.68, .04, .05, 0xffc9a0, 0); }
  if (hat === 'cat') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .6, 1.02); hd.cone(-.16, 1.62, 0, .1, .22, 0x555566, 4); hd.cone(.16, 1.62, 0, .1, .22, 0x555566, 4); }
  if (hat === 'bunny') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .6, 1.02); for (const sd of [-1, 1]) { hd.ell(sd * .12, 1.88, 0, .1, 0xffffff, .62, 2.3, .45, 0, 0, sd * -.12); hd.ell(sd * .12, 1.88, .025, .1, 0xffb0c8, .32, 1.8, .25, 0, 0, sd * -.12); } }
  if (hat === 'cap') { hd.sph(0, 1.55, -.02, .29, 0xe83c3c, 1, 1, .62, 1.02); hd.box(0, 1.5, .27, .3, .04, .22, 0xe83c3c); }
  if (hat === 'crown') { hd.cyl(0, 1.64, 0, .17, .16, .1, 0xffcf2e, 16); hd.sph(0, 1.69, .17, .025, 0xff5a8a, 3); for (let i = 0; i < 4; i++) hd.cone(Math.cos(i * 1.5708) * .13, 1.74, Math.sin(i * 1.5708) * .13, .06, .14, 0xffcf2e, 4); }
  if (hat === 'pirate') { hd.sph(0, 1.6, -.02, .3, 0x1b1b25, 1, 1.05, .55, 1.02); hd.sph(0, 1.72, .02, .3, 0x1b1b25, 1, 1.45, .55, .5); hd.sph(0, 1.69, .17, .21, 0x1b1b25, 1, 1.2, .62, .28); hd.cyl(0, 1.6, .02, .31, .31, .03, 0xc9a43a, 16); hd.sph(0, 1.72, .232, .045, 0xffffff, 3, 1, 1, .35); for (const sd of [-1, 1]) hd.sph(sd * .016, 1.725, .245, .011, 0x111111, 0, 1, 1, .5); } /* runder Dreispitz mit Goldrand und Totenkopf-Knopf */
  if (hat === 'wizard') { hd.cone(0, 1.6, 0, .3, .72, 0x6a3fd0, 8); hd.ell(0, 1.6, 0, .4, 0x5a2fc0, 1, .06, 1); hd.box(.1, 1.9, .2, .07, .07, .02, 0xffd23f, 0, 0, .8); hd.box(-.12, 1.78, .22, .06, .06, .02, 0xffd23f, 0, 0, .8); }
  if (hat === 'chef') { hd.cyl(0, 1.58, 0, .22, .22, .24, 0xffffff, 10); hd.sph(0, 1.9, 0, .28, 0xffffff, 1, 1, .8, 1); }
  if (hat === 'party') { hd.cone(0, 1.62, 0, .2, .56, 0xff5ab0, 8); hd.cyl(0, 1.78, 0, .145, .145, .05, 0xffd23f, 16); hd.sph(0, 2.2, 0, .07, 0xffd23f, 0); }
  if (hat === 'cowboy') { hd.ell(0, 1.62, 0, .45, 0xa8703a, 1, .07, .9); for (const sd of [-1, 1]) hd.ell(sd * .4, 1.66, 0, .1, 0xa8703a, .5, .55, 3.4, 0, 0, sd * .5); hd.cyl(0, 1.62, 0, .22, .25, .22, 0xb98650, 16); hd.sph(0, 1.84, 0, .22, 0xb98650, 1, 1, .3, 1); hd.cyl(0, 1.64, 0, .255, .255, .05, 0x6b4423, 16); } /* runder Cowboyhut mit hochgerollter Krempe */
  if (hat === 'helmet') { hd.sph(0, 1.56, -.02, .33, 0xffd23f, 1, 1, .7, 1.05); hd.box(0, 1.73, 0, .07, .04, .56, 0xffffff); hd.box(0, 1.52, .3, .34, .05, .1, 0x1c3f9e); }
  if (hat === 'viking') { hd.sph(0, 1.55, -.02, .31, 0xa8a8b4, 1, 1, .7, 1.05); for (const sd of [-1, 1]) { hd.cone(sd * .3, 1.62, 0, .07, .3, 0xf4e6c8, 5, 0, 0, sd * -.5); } hd.box(0, 1.5, .3, .3, .05, .08, 0x7a7a86); }
  if (hat === 'tophat') { hd.cyl(0, 1.58, 0, .34, .34, .05, 0x1b1b25, 12); hd.cyl(0, 1.62, 0, .22, .22, .4, 0x1b1b25, 12); hd.cyl(0, 1.68, 0, .225, .225, .07, 0xc2453d, 12); }
  if (hat === 'flowers') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .62, 1.02); for (let i = 0; i < 7; i++) { const a = i * .9; hd.sph(Math.sin(a) * .26, 1.62, Math.cos(a) * .24 - .03, .07, [0xff5a8a, 0xffd23f, 0xffffff][i % 3], 0); } }
  if (hat === 'headphones') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .62, 1.02); hd.arc(0, 1.36, 0, .3, .37, .028, 0x2b2f3a, 0, Math.PI, 14); for (const sd of [-1, 1]) hd.cyl(sd * .29, 1.34, 0, .12, .12, .1, 0xe0382b, 10, 0, 0, Math.PI / 2); }
  if (hat === 'santa') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .62, 1.02); hd.cone(-.02, 1.6, -.02, .27, .55, 0xe0382b, 8, 0, 0, .25); hd.cyl(0, 1.56, -.01, .3, .3, .1, 0xffffff, 12); hd.sph(.12, 2.05, -.06, .08, 0xffffff, 0); }
  if (hat === 'ninja') { hd.sph(0, 1.55, -.03, .27, hair, 1, 1, .62, 1.02); hd.box(0, 1.5, 0, .58, .09, .54, 0x23262d); hd.box(0, 1.5, -.3, .1, .3, .08, 0x23262d, 0, 0, .3); }
  { const ct = o.ctype | 0, shd = new THREE.Color(shirt).multiplyScalar(.8).getHex(), bot = o.bot | 0; // Kleidungs-Details
    if (ct === 1) { body.sph(0, 1.12, -.15, .2, shd, 1, 1.3, .8, .8); body.sph(0, .7, .15, .15, shd, 1, 1.1, .5, .22); for (const sd of [-1, 1]) { body.cyl(sd * .05, .9, .158, .009, .009, .14, 0xffffff, 12); body.sph(sd * .05, .9, .158, .016, 0xffffff, 3); } /* Kängurutasche und Kordeln */ }
    else if (ct === 2) { body.cyl(0, 1.06, 0, .15, .16, .16, shd, 10); }
    else if (ct === 3) { body.box(0, .66, .158, .03, .5, .02, 0x8a8f9a); for (const sd of [-1, 1]) { body.box(sd * .1, 1.04, .15, .12, .08, .05, shd, 0, 0, sd * .5); } body.box(0, .52, .158, .5, .04, .02, shd); }
    else if (ct === 4) { body.box(0, .9, .156, .18, .3, .02, 0xffffff); body.box(0, .86, .163, .06, .3, .02, 0xe0382b); for (const sd of [-1, 1]) body.box(sd * .15, .95, .158, .14, .26, .02, shd, 0, 0, sd * .12); }
    else if (ct === 5) { body.box(0, .66, .158, .34, .46, .02, shd); }
    if (!o.dress && bot === 2) body.profile(0,.3,0,[[0,0],[.35,0],[.35,.03],[.24,.3],[0,.3]],.7,pants);
    else if (!o.dress && bot === 3) body.profile(0,.14,0,[[0,0],[.38,0],[.38,.035],[.24,.48],[0,.48]],.7,pants);
    if (o.necklace) { for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; body.sph(Math.sin(a) * .13, 1.04, Math.cos(a) * .12, .022, o.necklace, 0); } body.sph(0, .98, .13, .045, 0xffd23f, 0); } }
  if (o.dress) { body.profile(0,.32,0,[[0,0],[.345,0],[.345,.035],[.235,.37],[0,.37]],.72,shirt);body.profile(0,.32,0,[[.347,0],[.347,.028]],.72,pants); }
  if (o.overall) { body.box(0, .66, .156, .34, .36, .02, pants); for (const sd of [-1, 1]) body.box(sd * .13, .98, .156, .06, .26, .02, pants); body.sph(-.13, .86, .165, .035, 0xffd23f, 0); body.sph(.13, .86, .165, .035, 0xffd23f, 0); }
  if (o.stripe) for (let i = 0; i < 3; i++) body.profile(0, .52 + i * .2, 0, [[i ? .2535 : .231, 0], [i ? .2535 : .231, .07]], i ? .66 : .62, 0xffffff); /* Ringel um den Körper */
  if (o.logo != null) { body.sph(0, .9, .158, .085, o.logo, 3, 1, 1, .2); body.sph(0, .9, .168, .045, shirt, 3, 1, 1, .2); body.sph(0, .9, .176, .018, o.logo, 0, 1, 1, .3); } /* runder Aufdruck (Kreis im Kreis) */
  if (o.patch) { hd.sph(-.108, 1.458, .292, .078, 0x111111, 3, 1, .95, .3); hd.box(0, 1.47, .265, .58, .03, .02, 0x111111, 0, 0, .18); } /* runde Augenklappe */
  if (o.cape) { body.box(0, .45, -.2, .54, .8, .05, 0xd8283a); body.box(0, 1.08, -.12, .42, .12, .2, 0xd8283a); body.sph(0, 1.08, .0, .05, 0xffd23f, 0); }
  if (o.wings) { for (const sd of [-1, 1]) { body.ell(sd * .34, 1.06, -.2, .3, 0xbfe8ff, .75, 1, .06, 0, 0, sd * .65); body.ell(sd * .3, .74, -.2, .2, 0xffc8ee, .7, 1, .07, 0, 0, sd * -.5 + sd * 1.4); } } /* Feenflügel: weiche Tropfenform */
  if (o.glasses) { for (const sd of [-1, 1]) hd.sph(sd * .108, 1.458, .3, .072, 0x1b1b25, 3, 1.1, .82, .25); hd.box(0, 1.46, .308, .06, .02, .03, 0x1b1b25); for (const sd of [-1, 1]) hd.box(sd * .19, 1.46, .22, .03, .03, .1, 0x1b1b25); }
  if (o.scarf) { const sc = typeof o.scarf === 'number' && o.scarf > 1 ? o.scarf : 0xe0382b; body.box(0, 1.1, 0, .54, .13, .34, sc); body.box(.18, .75, .17, .12, .4, .05, sc); if (sc === 0xe0382b) body.box(.18, .85, .17, .12, .05, .05, 0xffffff); }
  if (o.bowtie) { body.box(-.07, 1.11, .17, .1, .08, .04, 0xe0382b, 0, 0, .2); body.box(.07, 1.11, .17, .1, .08, .04, 0xe0382b, 0, 0, -.2); body.sph(0, 1.11, .18, .035, 0x8a1a1a, 0); }
  if (o.medal) { body.box(0, 1.1, .16, .05, .35, .02, 0x3fa0ff, 0, 0, .1); body.cyl(.04, .85, .17, .08, .08, .03, 0xffd23f, 10, Math.PI / 2); }
  if (o.fox) { const F = skin, C = 0xfff0d8; body.sph(0, .5, -.28, .11, F, 1, 1, 1, 1.2); body.sph(0, .56, -.46, .15, F, 1); body.sph(0, .66, -.64, .17, F, 1); body.sph(0, .78, -.78, .15, F, 1); body.sph(0, .9, -.88, .1, C, 1); body.sph(0, .92, .12, .13, C, 1, 1, 1.5, .3); } // buschiger Fuchsschwanz mit heller Spitze, helle Brust
  if (o.harness) { const B = o.harness; body.box(0, .93, .158, .05, .56, .02, B, 0, 0, .6); body.box(0, .93, .162, .05, .56, .02, B, 0, 0, -.6); body.profile(0, .66, 0, [[.252, 0], [.252, .07]], .66, B); body.box(0, .64, .165, .08, .07, .02, 0xd8b04a); for (const sd of [-1, 1]) body.box(sd * .2, .56, .09, .1, .13, .09, B); body.sph(-.27, 1.12, 0, .12, B, 1, 1, .7, 1); body.box(0, .62, -.23, .34, .5, .13, B); body.box(0, .9, -.24, .24, .08, .11, 0x3a2410); } // Lederriemen, Gürtel, Taschen, Schulterschutz, Rucksack
  if (o.pack) { body.box(0, .52, -.23, .42, .55, .16, 0x3fa8e8); body.box(0, .98, -.23, .32, .12, .13, 0x2d80c0); body.box(-.15, .55, .155, .05, .5, .02, 0x2d80c0); body.box(.15, .55, .155, .05, .5, .02, 0x2d80c0); }
  if (o.teddy) { body.sph(-.34, 1.3, .03, .11, 0xc8a27a, 1); body.sph(-.34, 1.46, .03, .08, 0xc8a27a, 1); body.sph(-.4, 1.53, .03, .035, 0xc8a27a, 0); body.sph(-.28, 1.53, .03, .035, 0xc8a27a, 0); body.sph(-.34, 1.44, .1, .035, 0xe8d0b0, 0); }
  const hsc = o.hsc && o.hsc !== 1 ? o.hsc : 1, sepHead = hsc !== 1 || BLD[0] !== 1 || BLD[1] !== 1, lx = 1 + (BLD[0] - 1) * .9;
  const HK = BI.HEAD_K; /* etwas größerer Kopf (moderner Trickfilm-Look), skaliert um den Hals – Hüte, Haare und Gesicht wachsen mit */
  if (!sepHead) { const hp = hd.p; for (let i = 0; i < hp.length; i += 3) { hp[i] *= HK; hp[i + 1] = 1.2 + (hp[i + 1] - 1.2) * HK; hp[i + 2] *= HK; } for (const k of ['p', 'n', 'c']) { const a = hd[k], b = body[k]; for (let i = 0; i < a.length; i++) b.push(a[i]); } }
  const mat = BI.charMat ? BI.charMat() : BI.mat(), bm = body.mesh(mat); bm.position.y = .1; bm.scale.set(BLD[0], 1, BLD[1]); root.add(bm);
  let hg = null; if (sepHead) { const hm = hd.mesh(mat); hg = new THREE.Group(); hg.position.set(0, 1.3, 0); hm.position.set(0, -1.2, 0); hg.scale.setScalar(hsc * HK); hg.add(hm); root.add(hg); }
  function arm(sleeve, hand, x, y) { // Ärmel bis zum Ellbogen (lang = ganzer Arm, ohne = Haut), Unterarm in Hautfarbe, runde Hand
    const sl = o.sleeve | 0, g = new THREE.Group(), b = new BI.CharacterBatch();
    if (BI.NG.on && !kkB) BI.armHull(b, o, sleeve, hand, x < 0 ? -1 : 1); else if (!(kkB && FG.arm(b, o, KK, x, sleeve, hand))) { b.cyl(0, -.25, 0, .082, .07, .25, sl === 2 ? hand : sleeve, 6); b.sph(0, -.25, 0, .07, sl === 1 ? sleeve : hand, 3); b.cyl(0, -.44, 0, .062, .052, .2, sl === 1 ? sleeve : hand, 6); b.sph(0, -.47, .01, .072, hand, 1, .95, 1.1, .9); b.sph(x<0?.051:-.051,-.445,.036,.027,hand,0,.8,1.1,1);
    if (o.gloves) { b.cyl(0, -.44, 0, .068, .064, .09, o.gloves, 8); b.cyl(0, -.5, 0, .06, .06, .035, o.gloves, 8); } } // fingerlose Handschuhe
    if (o.watch && x < 0) { b.box(0, -.4, 0, .13, .055, .13, 0x23262d); b.box(0, -.4, .068, .07, .045, .012, 0xffd23f); }
    g.add(b.mesh(mat)); g.position.set(x * BLD[0], y, 0); g.scale.set(lx, 1, lx); root.add(g); return g;
  }
  function leg(pant, shoeC, x, y) { // Oberschenkel, Wade, Schuh (Turnschuh / Stiefel / Sandale / barfuß)
    const bt = o.bot | 0, st = o.shoeT | 0, lc = bt >= 2 ? skin : pant, lo = bt === 1 || bt >= 2 ? skin : pant, g = new THREE.Group(), b = new BI.CharacterBatch();
    if (BI.NG.on && !kkB) BI.legHull(b, o, pant, shoeC, skin); else if (!(kkB && FG.leg(b, o, KK, x, pant, shoeC, skin))) { b.cyl(0, -.34, 0, .105, .088, .34, lc, 6); b.sph(0, -.34, 0, .088, lo, 3); b.cyl(0, -.58, 0, .088, .07, .26, lo, 6);
    if (st === 2 || st === 3) { b.box(0, -.62, .045, .17, .06, .3, skin); b.sph(0, -.6, .17, .087, skin, 3, 1, .6, 1.1); if (st === 2) { b.box(0, -.56, .08, .18, .03, .05, shoeC); b.box(0, -.56, -.02, .18, .03, .05, shoeC); } }
    else { b.box(0, -.62, .045, .17, .09, .3, shoeC); b.sph(0, -.6, .17, .087, shoeC, 3, 1, .75, 1.1); b.box(0,-.615,.047,.176,.032,.31,0xfff6e5); b.box(0, -.55, -.02, .15, .03, .12, 0xffffff); for(const zz of [.05,.095])b.box(0,-.54,zz,.105,.009,.012,0xfff6e5); if (st === 1) b.cyl(0, -.52, 0, .098, .098, .2, shoeC, 6); } }
    g.add(b.mesh(mat)); g.position.set(x * BLD[0], y, 0); g.scale.set(lx, 1, lx); root.add(g); return g;
  }
  const shoe = o.shoe != null ? o.shoe : 0x2a2a3a, legL = leg(pants, shoe, -.13, .62), legR = leg(pants, shoe, .13, .62);
  const armL = arm(shirt, skin, -.34, 1.22), armR = arm(shirt, skin, .34, 1.22);
  if (o.name) {
    const cv0 = document.createElement('canvas'); cv0.width = 512; cv0.height = 128; const cx0 = cv0.getContext('2d'); cx0.scale(2,2); cx0.font = 'bold 40px Fredoka, system-ui, sans-serif'; cx0.textAlign = 'center'; cx0.textBaseline = 'middle'; cx0.lineWidth = 8; cx0.strokeStyle = '#16335e'; cx0.strokeText(o.name, 128, 34); cx0.fillStyle = '#fff'; cx0.fillText(o.name, 128, 34);
    const sp0 = new THREE.Sprite(new THREE.SpriteMaterial({ map: BI.labelTexture(cv0), transparent: true, depthWrite: false })); sp0.scale.set(1.5, .38, 1); sp0.position.y = 2.25; root.add(sp0);
  }
  let remoteMesh = null;
  if (J) { // Fernsteuerung mit Lenkrad und Antenne in der rechten Hand
    const rb = new BI.CharacterBatch(); rb.cyl(0, -.04, 0, .15, .15, .06, 0x23262d, 12, Math.PI / 2); rb.cyl(0, -.03, .02, .09, .09, .07, 0x3a3f4a, 10, Math.PI / 2); rb.box(.02, 0, 0, .025, .6, .025, 0xffffff, 0, 0, -.12); rb.box(.09, .58, 0, .035, .08, .035, 0xff5a3a, 0, 0, -.12);
    const rm = remoteMesh = rb.mesh(mat); rm.position.set(0, -.55, .13); armR.add(rm);
  }
  root.scale.setScalar(o.scale || .95);
  const ch = {
    group: root, legL, legR, armL, armR, remote: remoteMesh, _own: { root: hg ? [bm, hg] : [bm], legL: legL.children[0], legR: legR.children[0], armL: armL.children[0], armR: armR.children[0] },
    dispose() { root.traverse(m => { if(m.geometry)m.geometry.dispose(); if(m.isSprite){if(m.material.map)m.material.map.dispose();m.material.dispose();} }); if(root.parent)root.parent.remove(root); },
    pose(phase, amp, wave) {
      const s = Math.sin(phase) * amp;
      legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s * .9; armR.rotation.x = s * .9;
      armL.rotation.z = 0; armR.rotation.z = wave ? -2.6 + Math.sin(phase * 2) * .4 : 0;
    },
    /* Hauen: Arm schlägt nach vorn (k 0..1) */
    punch(k) { const w = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI); armR.rotation.set(-1.75 * w, 0, -.15 * w); armL.rotation.set(.7 * w, 0, .2 * w); legL.rotation.x = .35 * w; legR.rotation.x = -.35 * w; },
    /* Tanzen: 3 Stile (Arme hoch, Disco, Hüpfer) */
    dance(t, style) {
      const s = Math.sin(t * 8), st = style % 3;
      if (st === 0) { armL.rotation.set(0, 0, 2.4 + s * .35); armR.rotation.set(0, 0, -2.4 - s * .35); legL.rotation.x = s * .55; legR.rotation.x = -s * .55; }
      else if (st === 1) { armR.rotation.set(0, 0, -2.6 + s * .25); armL.rotation.set(s * .7, 0, .15); legL.rotation.x = s * .7; legR.rotation.x = 0; }
      else { armL.rotation.set(-1.5 + s * .5, 0, 0); armR.rotation.set(-1.5 - s * .5, 0, 0); legL.rotation.x = Math.abs(s) * .5; legR.rotation.x = Math.abs(s) * .5; }
    },
    sit() { legL.rotation.x = legR.rotation.x = -1.35; armL.rotation.x = armR.rotation.x = -1.0; armR.rotation.z = 0; }
  };
  if (!KK && FG && !FG.ready) FG.later(ch);
  return ch;
};

/* ---- Pappnase: orangefarbener Ballon mit aufgemaltem Gesicht (Filzstift-Look) ---- */
BI.makePappnase = function () {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
  const g = c.createRadialGradient(400, 150, 20, 512, 256, 420); g.addColorStop(0, '#ffb04a'); g.addColorStop(.6, '#f39a1e'); g.addColorStop(1, '#d97f0c'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  c.translate(512, 262); c.strokeStyle = '#17121f'; c.fillStyle = '#17121f'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 11;
  [[-118, -170, -104, -132], [-56, -180, -50, -140], [8, -184, 8, -146], [70, -176, 60, -140], [124, -162, 108, -128]].forEach(h => { c.beginPath(); c.moveTo(h[0], h[1]); c.quadraticCurveTo((h[0] + h[2]) / 2 - 10, (h[1] + h[3]) / 2, h[2], h[3]); c.stroke(); });
  const eye = (x, y, r, px, py) => { c.lineWidth = 11; c.beginPath(); c.arc(x, y, r, 0, BI.TAU); c.stroke(); c.beginPath(); c.ellipse(px, py, r * .42, r * .48, 0, 0, BI.TAU); c.fill(); };
  eye(-86, -42, 48, -78, -34); eye(72, -60, 50, 64, -48);
  c.lineWidth = 10; c.beginPath(); c.moveTo(20, 20); c.lineTo(0, 30); c.lineTo(-20, 62); c.lineTo(34, 68); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(-132, 92); c.quadraticCurveTo(-30, 168, 150, 100); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(-140, 86); c.lineTo(-124, 100); c.moveTo(150, 100); c.quadraticCurveTo(170, 90, 190, 96); c.stroke();
  [[40, 138, 70, 152], [70, 130, 100, 148], [100, 120, 128, 140], [10, 140, 36, 156]].forEach(h => { c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(h[2], h[3]); c.stroke(); });
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
  const mat = new THREE.MeshPhongMaterial({ map: tex, shininess: 90, specular: 0x886644 }), root = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.55, 28, 20), mat); ball.scale.set(1, 1.1, 1); ball.rotation.y = -Math.PI / 2; ball.position.y = .62; root.add(ball);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(.07, .13, 8), new THREE.MeshPhongMaterial({ color: 0xe88a14, shininess: 60 })); knot.rotation.x = Math.PI; knot.position.y = -.02; root.add(knot);
  return { group: root, ball };
};

/* ---- Blitz: Polizeihund-Helfer (eigener Entwurf, Schäferhund-Look mit blauer Mütze) ---- */
BI.makeDog = function (o) {
  o = o || {}; const root = new THREE.Group(), b = new BI.Batch(1), TAN = o.fur != null ? o.fur : 0xc9944f, BLK = o.dark != null ? o.dark : 0x2a2a33, BLUE = o.uni != null ? o.uni : 0x2d6be0, GOLD = o.trim != null ? o.trim : 0xffd23f, mat = BI.NG.on && BI.charMat ? BI.charMat() : BI.mat(), hat = o.hat || 'cap';
  /* runde Formen: Körper, Weste, Kopf, Schnauze, große Augen (statt Kisten) */
  const MUZ = new THREE.Color(TAN).lerp(new THREE.Color(0xffffff), .35).getHex();
  b.sph(0, .5, 0, 1, TAN, 2, .24, .22, .46); b.sph(0, .68, .6, 1, TAN, 2, .15, .2, .2); for (const sx of [-1, 1]) { b.sph(sx * .14, .44, -.32, 1, TAN, 2, .11, .16, .16); b.sph(sx * .14, .44, .46, 1, TAN, 2, .1, .15, .12); } b.sph(0, .62, -.06, 1, BLK, 2, .2, .1, .32); b.sph(0, .54, .4, 1, BLUE, 2, .255, .235, .2); b.sph(0, .56, .6, .05, GOLD, 1, 1, 1, .5);
  b.sph(0, .86, .82, .22, TAN, 2, 1, .95, 1); b.sph(0, .79, 1.02, 1, MUZ, 2, .12, .09, .14); b.sph(0, .835, 1.155, .048, 0x111111, 1);
  for (const sd of [-1, 1]) { b.sph(sd * .085, .92, .985, .052, 0xffffff, 1); b.sph(sd * .085, .92, 1.024, .032, 0x111111, 1); b.sph(sd * .074, .936, 1.048, .012, 0xffffff, 0); b.sph(sd * .205, .90, .74, 1, BLK, 2, .045, .15, .085); b.sph(sd * .15, 1.0, .76, 1, BLK, 2, .08, .05, .08); }
  if (hat === 'cap') { b.cyl(0, 1.02, .82, .19, .21, .1, BLUE, 16); b.sph(0, 1.12, .82, 1, BLUE, 2, .19, .08, .19); b.sph(0, 1.035, 1.0, 1, 0x1c3f9e, 1, .16, .02, .12); b.sph(0, 1.14, 1.0, .035, GOLD, 1, 1, 1, .5); }
  else if (hat === 'helmet') { b.sph(0, 1.02, .84, .24, BLUE, 2, 1, .8, 1); b.box(0, 1.2, .84, .07, .05, .34, GOLD); b.box(0, 1.1, 1.05, .22, .04, .08, GOLD); }
  else if (hat === 'hard') { b.sph(0, 1.04, .84, .22, BLUE, 2, 1, .75, 1); b.sph(0, 1.06, 1.0, 1, BLUE, 1, .18, .02, .12); b.box(0, 1.2, .84, .06, .04, .3, GOLD); }
  else if (hat === 'goggles') { b.cyl(0, 1.0, .84, .19, .2, .12, BLK, 16); b.cyl(0, 1.0, .84, .205, .205, .05, BLUE, 16); b.sph(-.1, 1.12, 1.0, .07, GOLD, 1); b.sph(.1, 1.12, 1.0, .07, GOLD, 1); b.box(0, 1.12, 1.0, .12, .03, .03, BLK); }
  const inner = new THREE.Group(); root.add(inner); inner.add(b.mesh(mat));
  function leg(x, z) { const g = new THREE.Group(), l = new BI.Batch(1); l.cyl(0, -.34, 0, .082, .056, .38, TAN, 14); l.sph(0, -.335, .035, 1, MUZ, 2, .078, .05, .105); for (const q of [-.035, 0, .035]) l.sph(q, -.335, .115, 1, MUZ, 1, .024, .03, .03); g.add(l.mesh(mat)); g.position.set(x, .38, z); inner.add(g); return g; }
  const fl = leg(-.15, .5), fr = leg(.15, .5), bl = leg(-.15, -.36), br = leg(.15, -.36);
  const tg = new THREE.Group(), t = new BI.Batch(1); for (let i = 0; i < 6; i++) t.sph(0, -.14 + i * .055 + i * i * .004, -.03 - i * .058, 1, i > 4 ? BLK : TAN, 2, .058 - i * .003, .062, .062); tg.add(t.mesh(mat)); tg.position.set(0, .62, -.46); inner.add(tg);
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 56; const cx = cv.getContext('2d'); cx.font = 'bold 36px Fredoka, system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 7; cx.strokeStyle = '#16335e'; cx.strokeText(o.name || 'Blitz', 96, 30); cx.fillStyle = '#fff'; cx.fillText(o.name || 'Blitz', 96, 30);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: BI.labelTexture(cv), transparent: true, depthWrite: false })); sp.scale.set(1.1, .32, 1); sp.position.set(0, 1.65, .3); if (!o.noName) root.add(sp);
  return {
    group: root,
    /* Tricks: sit, paw (Pfötchen), roll, beg (Männchen), flip (Salto); k = 0..1 */
    trick(name, k) {
      const e = k < .15 ? k / .15 : k > .85 ? (1 - k) / .15 : 1, kk = Math.min(1, k); inner.rotation.set(0, 0, 0); inner.position.set(0, 0, 0);
      if (name === 'sit' || name === 'paw') { inner.rotation.x = -.55 * e; inner.position.y = -.2 * e; bl.rotation.x = br.rotation.x = -1.4 * e; fl.rotation.x = fr.rotation.x = 0; if (name === 'paw') fl.rotation.x = -(1.2 + Math.sin(k * 28) * .35) * e; }
      else if (name === 'roll') { inner.rotation.z = kk * BI.TAU; inner.position.y = .3 * Math.sin(kk * Math.PI); }
      else if (name === 'beg') { inner.rotation.x = -1.1 * e; inner.position.y = .28 * e; fl.rotation.x = fr.rotation.x = -.9 * e; bl.rotation.x = br.rotation.x = 0; }
      else if (name === 'flip') { inner.rotation.x = -kk * BI.TAU; inner.position.y = 1.1 * Math.sin(kk * Math.PI); }
    },
    reset() { inner.rotation.set(0, 0, 0); inner.position.set(0, 0, 0); },
    pose(phase, amp, wag) { const s = Math.sin(phase) * amp; fl.rotation.x = s; br.rotation.x = s; fr.rotation.x = -s; bl.rotation.x = -s; tg.rotation.y = Math.sin(phase * (wag ? 3.2 : 1.4)) * (wag ? .7 : .25); } };
};

/* ---- Drachen mit bunter Schleife ---- */
BI.makeKite = function () {
  const b = new BI.Batch(1), root = new THREE.Group(); b.box(0, 0, 0, .9, .9, .03, 0xff5a5a, 0, 0, .785); b.box(0, 0, .02, .42, .42, .03, 0xffd23f, 0, 0, .785); b.box(0, -.6, .02, .03, 1.2, .02, 0x6b4a2a); b.box(0, -.1, .02, 1.1, .03, .02, 0x6b4a2a);
  [0x4da3ff, 0x4cd07d, 0xff8fc8, 0xffd23f, 0xb36bff].forEach((c, i) => b.box(Math.sin(i * 1.3) * .12, -.8 - i * .22, .02, .16, .1, .02, c, 0, 0, i * .3));
  root.add(b.mesh(BI.mat())); return { group: root };
};

/* ---- Partikel (Staub, Konfetti, Funken, Wasser) – ein Draw-Call ---- */
BI.Fx = class Fx {
  constructor(scene, n = 480) {
    this.n = n; this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.siz = new Float32Array(n);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.grav = new Float32Array(n); this.i = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('aSize', new THREE.BufferAttribute(this.siz, 1));
    this.geo = g;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uScale: { value: 400 } },
      vertexShader: 'attribute vec4 aCol; attribute float aSize; uniform float uScale; varying vec4 vC; void main(){ vC=aCol; vec4 mv=modelViewMatrix*vec4(position,1.); vC.a*=smoothstep(.9,2.4,-mv.z); gl_PointSize=min(aSize*uScale/max(-mv.z,.5),uScale*9.); gl_Position=projectionMatrix*mv; }',
      /* Teilchen direkt vor der Kamera blenden aus und werden nie riesig – sonst verdecken bunte Kreise die Sicht (v. a. hochkant am Handy) */
      fragmentShader: 'varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); if(d>.5||vC.a<.01) discard; gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(.5,.35,d)); }'
    });
    this.mat = m; this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; scene.add(this.pts);
    for (let k = 0; k < n; k++) this.pos[k * 3 + 1] = -999;
  }
  emit(x, y, z, vx, vy, vz, life, size, r, g, b, grav = 0, a = 1) {
    const k = this.i; this.i = (this.i + 1) % this.n;
    this.pos[k * 3] = x; this.pos[k * 3 + 1] = y; this.pos[k * 3 + 2] = z; this.vel[k * 3] = vx; this.vel[k * 3 + 1] = vy; this.vel[k * 3 + 2] = vz;
    this.life[k] = this.max[k] = life; this.siz[k] = size; this.grav[k] = grav; this.col[k * 4] = r; this.col[k * 4 + 1] = g; this.col[k * 4 + 2] = b; this.col[k * 4 + 3] = a;
  }
  burst(x, y, z, count, colors, speed = 5, life = 1, size = 20, grav = 9) {
    for (let i = 0; i < count; i++) {
      const c = colors[i % colors.length], a = Math.random() * BI.TAU, s = speed * (.4 + Math.random() * .6), up = Math.random() * speed;
      this.emit(x, y, z, Math.cos(a) * s, up, Math.sin(a) * s, life * (.6 + Math.random() * .6), size * (.7 + Math.random() * .6), c[0], c[1], c[2], grav);
    }
  }
  update(dt, h) {
    this.mat.uniforms.uScale.value = h * .0087; // Größe in 1/100 m
    for (let k = 0; k < this.n; k++) {
      if (this.life[k] <= 0) continue;
      this.life[k] -= dt;
      if (this.life[k] <= 0) { this.pos[k * 3 + 1] = -999; this.col[k * 4 + 3] = 0; continue; }
      this.vel[k * 3 + 1] -= this.grav[k] * dt;
      this.pos[k * 3] += this.vel[k * 3] * dt; this.pos[k * 3 + 1] += this.vel[k * 3 + 1] * dt; this.pos[k * 3 + 2] += this.vel[k * 3 + 2] * dt;
      if (this.pos[k * 3 + 1] < .05 && this.grav[k] > 0) { this.pos[k * 3 + 1] = .05; this.vel[k * 3 + 1] *= -.3; this.vel[k * 3] *= .7; this.vel[k * 3 + 2] *= .7; }
      this.col[k * 4 + 3] = Math.min(1, this.life[k] / this.max[k] * 2);
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.aCol.needsUpdate = true; this.geo.attributes.aSize.needsUpdate = true;
  }
};
BI.C = { // Farben für Partikel (r,g,b 0..1)
  gold: [1, .82, .2], white: [1, 1, 1], pink: [1, .45, .7], blue: [.35, .7, 1], water: [.5, .8, 1], green: [.4, .9, .5], red: [1, .35, .35], dust: [.85, .8, .7], purple: [.7, .45, 1], orange: [1, .6, .2]
};


/* Meer: hellere Flachwasser-Säume um alle Inseln und sanft wandernde Lichtstreifen (im Shader berechnet, kostet kaum etwas, keine Textur).
   Die Grundfarbe bleibt material.color (Tag/Nacht wie bisher). Inseln = alle BI.<WELT> mit x, z, R plus die Hauptinsel. ?wasser=0 = schlicht. */
BI.dotTex = () => { if (BI._dot) return BI._dot; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return (BI._dot = new THREE.CanvasTexture(c)); }; /* runder, weicher Lichtpunkt für Glitzer-Teilchen */
BI.prettyWater = function (water) {
  if (!water || !water.material || /[?&]wasser=0/.test(location.search)) return;
  const N = 24, isl = [new THREE.Vector3(0, 0, BI.WORLD ? BI.WORLD.R + 6 : 196)];
  for (const k in BI) { const v = BI[k]; if (isl.length < N && v && typeof v === 'object' && typeof v.x === 'number' && typeof v.z === 'number' && v.R > 20 && v.bridge !== undefined) isl.push(new THREE.Vector3(v.x, v.z, v.R + 8)); }
  for (const k in BI) { const v = BI[k]; if (isl.length < N && v && typeof v === 'object' && typeof v.x === 'number' && typeof v.z === 'number' && v.R > 20 && v.bridge === undefined && !isl.some(q => q.x === v.x && q.y === v.z)) isl.push(new THREE.Vector3(v.x, v.z, v.R + 8)); }
  while (isl.length < N) isl.push(new THREE.Vector3(1e5, 1e5, 1));
  if (BI.NG.on) { BI.NG.ocean(water, isl); return; }
  const uT = { value: 0 }, m = water.material;
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = uT; sh.uniforms.uIsl = { value: isl };
    sh.vertexShader = 'varying vec2 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vWp = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'uniform float uT;\nuniform vec3 uIsl[' + N + '];\nvarying vec2 vWp;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float shal = 0.0;
  for (int i = 0; i < ${N}; i++) { float d = distance(vWp, uIsl[i].xy) - uIsl[i].z; shal = max(shal, 1.0 - smoothstep(0.0, 24.0, d)); }
  diffuseColor.rgb = mix(diffuseColor.rgb * 0.9, diffuseColor.rgb * vec3(1.0, 1.16, 1.08) + vec3(0.02, 0.05, 0.04), shal);
  float w1 = sin(vWp.x * 0.071 + uT * 0.55) * sin(vWp.y * 0.083 - uT * 0.47);
  float w2 = sin((vWp.x - vWp.y) * 0.19 + uT * 1.1) * sin((vWp.x + vWp.y) * 0.13 - uT * 0.8);
  diffuseColor.rgb += vec3(0.05, 0.07, 0.08) * smoothstep(0.35, 0.95, w1 * 0.55 + w2 * 0.45);`);
  };
  m.customProgramCacheKey = () => 'biWater' + N;
  water.onBeforeRender = () => { uT.value = (performance.now() / 1000) % 3600; };
};
