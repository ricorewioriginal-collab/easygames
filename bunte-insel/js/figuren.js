'use strict';
/* Bunte Insel – Figuren-Körper 🧍 (Kenney Mini Characters 1.0, CC0 – vorher KayKit Adventurers): Körper, Arme und Beine aller Figuren kommen aus echten
   Modellen (models/figuren.bin, gebacken von bunte-insel-src/bake-models.mjs), aber angepasst: jede Figur bekommt ihre eigenen Farben
   (Hemd, Hose, Schuhe, Haut, Handschuhe, Regenbogen-Streifen) und behält Kopf, Gesicht, Frisur, Hut und Zubehör aus BI.makeChar – so bleiben
   Rosi, Heinz & Co. erkennbar. Acht Schnitte (siehe K.variant) –
   gewählt aus dem Aussehen (Kleid, Statur, Rüstung, Kapuzenpulli …) oder fest mit kk: 'ro' usw.
   Ohne Datei (offline beim ersten Start) bleiben die bisherigen Figuren; kommt die Datei später, werden schon gebaute Figuren an Ort und Stelle umgebaut.
   Abschalten zum Vergleichen: ?kk=0 */
BI.Figuren = (function () {
  const K = { ready: false, failed: false, G: {}, wait: [] }, T = THREE;
  /* neu: Figuren kommen als glatte Hüllen aus characters.js (Next-Gen); ?kk=1 zeigt zum Vergleich die Modell-Körper */
  const off = typeof location === 'undefined' ? false : BI.NG && BI.NG.on ? !/[?&]kk=1/.test(location.search) : /[?&]kk=0/.test(location.search);
  /* gleiche Datei-Art wie deko.bin; hier ohne Index (Figuren-Batches sind Dreieckslisten) und mit den Original-Koordinaten des Modells */
  function parse(buf) {
    const dv = new DataView(buf); if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'BIM1') throw new Error('figuren.bin ungültig');
    const jl = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, jl))), base = 8 + jl + ((4 - ((8 + jl) % 4)) % 4);
    for (const [name, m] of Object.entries(meta.models)) {
      const qp = new Int16Array(buf, base + m.p, m.vc * 3), qn = new Int8Array(buf, base + m.n, m.vc * 3), qc = new Uint8Array(buf, base + m.c, m.vc * 3), ix = new Uint16Array(buf.slice(base + m.i, base + m.i + m.ic * 2));
      const p = new Float32Array(m.ic * 3), n = new Float32Array(m.ic * 3), c = new Float32Array(m.ic * 3), span = [0, 1, 2].map(k => m.max[k] - m.min[k]);
      for (let t = 0; t < m.ic; t++) { const v = ix[t] * 3; for (let a = 0; a < 3; a++) { p[t * 3 + a] = ((qp[v + a] + 32768) / 65535) * span[a] + m.min[a]; n[t * 3 + a] = qn[v + a] / 127; c[t * 3 + a] = qc[v + a] / 255; } }
      K.G[name] = { p, n, c, min: m.min, max: m.max };
    }
  }
  K.load = function () {
    if (off || K.ready || K.loading || K.failed || typeof fetch === 'undefined') { if (off) K.failed = true; return; } K.loading = true;
    fetch('models/figuren.bin?v=kenney1').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { parse(b); K.ready = true; K.loading = false; swapAll(); })
      .catch(e => { console.warn('Figuren-Körper nicht geladen', e); K.loading = false; K.failed = true; K.wait.length = 0; });
  };
  /* Farbklassen wie beim Umfärben im Taschi-Spiel: Haut, Grau/Metall/Stoff (Hauptfarbe), kräftige Farben (Akzent); Braun, Gold, Weiß, Schwarz bleiben,
     außer sie sind die größte Fläche des Teils (dann sind sie das Kleidungsstück selbst). */
  const hsl = {}, col = new T.Color(), lum = (r, g, b) => .3 * r + .59 * g + .11 * b;
  function kindOf(r, g, b) {
    col.setRGB(r, g, b).getHSL(hsl); const h = hsl.h, s = hsl.s, l = hsl.l;
    if (l < .1) return 'dark';
    if (s < .16) return 'g' + (l < .35 ? 0 : l < .7 ? 1 : 2);
    return 'h' + Math.round(h * 12) % 12;
  }
  /* Hautfarben je Figur: die Farben der Hand (äußerstes Viertel des Arms im T-Pose) – so passt es für helle und dunkle Haut, ohne Hemden zu erwischen */
  const hex = (c, i) => ((c[i] * 255 + .5 | 0) << 16) | ((c[i + 1] * 255 + .5 | 0) << 8) | (c[i + 2] * 255 + .5 | 0), skins = new Map();
  function skinOf(v) {
    if (skins.has(v)) return skins.get(v); const g = K.G[v + '_arm'], set = new Set(); let top = .3;
    if (g) { const cut = g.min[0] + (g.max[0] - g.min[0]) * .25; for (let i = 0; i < g.p.length; i += 3) if (g.p[i] < cut) { set.add(hex(g.c, i)); top = Math.max(top, lum(g.c[i], g.c[i + 1], g.c[i + 2])); } }
    const r = { set, top }; skins.set(v, r); return r;
  }
  /* je Teil (einmal): Klasse je Vertex, Rangfolge der Klassen nach Fläche, hellster Wert je Klasse (für den Verlauf).
     Am Rumpf zählt Haut nur oben am Hals – tiefer wird sie Hemd (geschlossene Kleidung statt offener Brust). */
  const info = new Map();
  function classes(name) {
    if (info.has(name)) return info.get(name);
    const g = K.G[name], cnt = {}, top = {}, kinds = [], S = skinOf(name.split('_')[0]), body = /_body$/.test(name), neck = g.min[1] + (g.max[1] - g.min[1]) * .84;
    for (let i = 0; i < g.c.length; i += 3) {
      let k = S.set.has(hex(g.c, i)) ? 'skin' : kindOf(g.c[i], g.c[i + 1], g.c[i + 2]); if (k === 'skin' && body && g.p[i + 1] < neck) k = 'hs';
      const L = lum(g.c[i], g.c[i + 1], g.c[i + 2]); kinds.push(k); cnt[k] = (cnt[k] || 0) + 1; (top[k] || (top[k] = [])).push(L);
    }
    for (const k in top) { const a = top[k].sort((x, y) => x - y); top[k] = Math.max(.08, a[Math.floor(a.length * .9)]); }
    const rank = Object.keys(cnt).filter(k => k !== 'skin' && k !== 'dark').sort((a, b) => cnt[b] - cnt[a]);
    const r = { kinds, rank, top, cnt, skinTop: S.top }; info.set(name, r); return r;
  }
  /* Teil in ein CharacterBatch übernehmen. map(x,y,z) → [x,y,z] in Figuren-Koordinaten (mit Spiegeln), pick(kind, rank, y) → Zielfarbe (Zahl) oder null = Originalfarbe */
  /* weicher Look: Querschnitt (x/z) zum runden Polster ziehen (Quadrat → Kreis, anteilig) und Normalen glätten – passt zu den runden Köpfen */
  const disc = (u, w) => [u * Math.sqrt(Math.max(0, 1 - w * w / 2)), w * Math.sqrt(Math.max(0, 1 - u * u / 2))];
  function put(b, name, map, nmap, pick, skin) {
    const g = K.G[name]; if (!g) return false; const C = classes(name), sk = new T.Color(skin), tc = new T.Color(), N = b.n, CC = b.c;
    const flip = map.flip, Q = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let t = 0; t < g.p.length; t += 9) {
      const order = flip ? [0, 6, 3] : [0, 3, 6];
      for (const o of order) {
        const i = t + o, v = i / 3, x = g.p[i], y = g.p[i + 1], z = g.p[i + 2], q = map(x, y, z);
        Q.push(q[0], q[1], q[2]); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); }
        const r = g.c[i], gg = g.c[i + 1], bb = g.c[i + 2], k = C.kinds[v];
        if (k === 'skin') { const f = Math.min(1.08, Math.max(.7, lum(r, gg, bb) / C.skinTop)); CC.push(Math.min(1, sk.r * f), Math.min(1, sk.g * f), Math.min(1, sk.b * f)); continue; }
        const want = k === 'dark' ? null : pick(k, C.rank.indexOf(k), y);
        if (want == null) { CC.push(r, gg, bb); continue; }
        tc.set(want); const f = Math.min(1.15, Math.max(.35, lum(r, gg, bb) / C.top[k]));
        CC.push(Math.min(1, tc.r * f), Math.min(1, tc.g * f), Math.min(1, tc.b * f));
      }
    }
    const RD = map.round == null ? .6 : map.round, cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2, hx = (hi[0] - lo[0]) / 2 || 1, hz = (hi[2] - lo[2]) / 2 || 1;
    if (RD) for (let i = 0; i < Q.length; i += 3) { const u = (Q[i] - cx) / hx, w = (Q[i + 2] - cz) / hz, d = disc(Math.max(-1, Math.min(1, u)), Math.max(-1, Math.min(1, w))); Q[i] = cx + (u + (d[0] - u) * RD) * hx; Q[i + 2] = cz + (w + (d[1] - w) * RD) * hz; }
    /* geglättete Normalen: Flächennormalen je Position aufsummieren */
    const acc = new Map(), key = i => Math.round(Q[i] * 2e3) + ',' + Math.round(Q[i + 1] * 2e3) + ',' + Math.round(Q[i + 2] * 2e3), fn = [];
    for (let i = 0; i < Q.length; i += 9) {
      const ax = Q[i + 3] - Q[i], ay = Q[i + 4] - Q[i + 1], az = Q[i + 5] - Q[i + 2], bx = Q[i + 6] - Q[i], by = Q[i + 7] - Q[i + 1], bz = Q[i + 8] - Q[i + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; fn.push(nx, ny, nz);
      for (let j = 0; j < 9; j += 3) { const kk = key(i + j), a = acc.get(kk); if (a) { a[0] += nx; a[1] += ny; a[2] += nz; } else acc.set(kk, [nx, ny, nz]); }
    }
    for (let i = 0; i < Q.length; i += 3) {
      const a = acc.get(key(i)), f = fn.slice((i / 9 | 0) * 3, (i / 9 | 0) * 3 + 3), lf = Math.hypot(f[0], f[1], f[2]) || 1, la = Math.hypot(a[0], a[1], a[2]) || 1;
      /* harte Kanten (z. B. Schuhsohle) bleiben, wenn die geglättete Normale zu weit abweicht */
      const dot = (a[0] * f[0] + a[1] * f[1] + a[2] * f[2]) / la / lf, n = dot > .35 ? a : f, l = dot > .35 ? la : lf;
      b.p.push(Q[i], Q[i + 1], Q[i + 2]); N.push(n[0] / l, n[1] / l, n[2] / l);
    }
    return true;
  }
  const dark = (c, k) => new T.Color(c).multiplyScalar(k).getHex(), mix = (a, c, t) => new T.Color(a).lerp(new T.Color(c), t).getHex();
  const RB = [0xe8453c, 0xff8a1f, 0xffd23f, 0x4cd07d, 0x3f8cff, 0x9b4de0];
  /* Schnitte aus den Kenney Mini Characters: ro = T-Shirt mit V-Ausschnitt, ra = Weste mit Rucksack, kn = Uniform mit Abzeichen, ba = Kapuzenpulli (breit),
     ma = Kleid, rh = Pulli, ov = Latzhose, co = Jacke/Mantel. Alte Kürzel (kk: 'ro' …) gelten weiter. */
  K.variant = function (o) {
    if (o.kk && K.G[o.kk + '_body']) return o.kk; const hat = o.hat || 'none', ct = o.ctype | 0;
    if (o.dress) return 'ma'; if (o.overall) return 'ov'; if ((o.build | 0) >= 2) return 'ba'; if (o.harness || o.cape || hat === 'helmet' || hat === 'viking') return 'kn';
    if (ct === 1) return 'rh'; if (ct === 3) return 'co'; if (ct === 5 || o.pack) return 'ra'; return 'ro';
  };
  /* Teil in eine Zielbox einpassen: Mitte x/z bleibt, y von unten (lo) bis oben (hi) */
  const fit = (g, w, d, lo, hi) => { const cx = (g.min[0] + g.max[0]) / 2, cz = (g.min[2] + g.max[2]) / 2, sx = w / (g.max[0] - g.min[0]), sy = (hi - lo) / (g.max[1] - g.min[1]), sz = d / (g.max[2] - g.min[2]);
    return { map: (x, y, z) => [(x - cx) * sx, lo + (y - g.min[1]) * sy, (z - cz) * sz], nmap: (a, c, e) => [a / sx, c / sy, e / sz], sy, g }; };
  /* Körper: voller, runder Rumpf (Hemd bis Hüfte), Figur y .5–1.22, breit genug für Kopf und Arme */
  K.body = function (b, o, v, shirt, pants, skin) {
    const nm = v + '_body', g = K.G[nm]; if (!g) return false;
    const F = fit(g, .6, .42, .5, 1.22);
    const acc = o.logo != null ? o.logo : mix(shirt, 0xffffff, .55);
    const C = classes(nm), tot = C.kinds.length, small = k => (C.cnt[k] || 0) < tot * .12;
    return put(b, nm, F.map, F.nmap, (k, r, y) => {
      const yy = .5 + (y - g.min[1]) * F.sy;
      if (yy < .6 && v !== 'ma') return pants; /* Hosenbund */
      if (o.overall && k[0] === 'g') return pants; /* Latzhosen-Träger */
      if (o.rainbow && !small(k)) return RB[Math.max(0, Math.min(5, Math.floor((1.22 - yy) / .62 * 6)))];
      return small(k) && r > 0 ? acc : shirt;
    }, skin);
  };
  /* Arm: Modell-Arm im T-Pose (entlang −x) wird nach unten gedreht, Schulter = Drehpunkt; rechts gespiegelt */
  K.arm = function (b, o, v, side, shirt, skin) {
    const nm = v + '_arm', g = K.G[nm]; if (!g) return false;
    const L = .56 / (g.max[0] - g.min[0]), W = .2 / Math.max(g.max[1] - g.min[1], g.max[2] - g.min[2]), sh = g.max[0], cy = (g.min[1] + g.max[1]) / 2, cz = (g.min[2] + g.max[2]) / 2, m = side > 0 ? -1 : 1;
    const map = (x, y, z) => [m * -(y - cy) * W, (x - sh) * L + .04, (z - cz) * W], nmap = (a, c, d) => [m * -c / W, a / L, d / W]; map.flip = side > 0;
    const sl = o.sleeve | 0, glove = o.gloves != null ? o.gloves : null;
    return put(b, nm, map, nmap, (k, r) => r === 0 ? (sl === 2 ? skin : shirt) : glove != null ? glove : dark(shirt, .82), skin);
  };
  /* Bein: Hüfte = Drehpunkt (0), Fuß unten bei −.66; unterhalb des Knöchels Schuhfarbe */
  K.leg = function (b, o, v, side, pants, shoe, skin) {
    const nm = v + '_leg', g = K.G[nm]; if (!g) return false;
    const sy = .68 / (g.max[1] - g.min[1]), s = .2 / (g.max[0] - g.min[0]), sz = .3 / (g.max[2] - g.min[2]), cx = (g.min[0] + g.max[0]) / 2, cz = (g.min[2] + g.max[2]) / 2, m = side > 0 ? -1 : 1;
    const map = (x, y, z) => [m * (x - cx) * s, (y - g.max[1]) * sy + .02, (z - cz) * sz + .04], nmap = (a, c, d) => [m * a / s, c / sy, d / sz]; map.flip = side > 0;
    const bt = o.bot | 0, st = o.shoeT | 0, foot = st === 2 || st === 3 ? skin : shoe, knee = bt >= 2 ? skin : pants, h = g.max[1] - g.min[1];
    return put(b, nm, map, nmap, (k, r, y) => { const f = (y - g.min[1]) / h; return f < .3 ? foot : (f < .55 && bt >= 1 ? skin : knee); }, skin);
  };
  K.use = o => !off && !o.classic && !o.buddy && K.ready;
  /* Figuren, die vor dem Laden gebaut wurden, merken – danach an Ort und Stelle auf die Modell-Körper umbauen (gleiche Gruppen, nur neue Meshes) */
  K.later = h => { if (!off && !K.failed && !h.group.userData.opts.classic) K.wait.push(h); };
  function swapAll() {
    const L = K.wait.splice(0);
    for (const h of L) try {
      const o0 = h.group.userData.opts, n = BI.makeChar(Object.assign({}, o0, { name: '' })), a = h._own, b = n._own; if (!a || !b) continue;
      for (const m of a.root) { h.group.remove(m); if (m.geometry) m.geometry.dispose(); }
      for (const m of b.root) h.group.add(m);
      for (const k of ['legL', 'legR', 'armL', 'armR']) { const og = h[k], ng = n[k], om = a[k], nm = b[k]; if (!og || !ng || !om || !nm) continue; og.remove(om); om.geometry.dispose(); og.add(nm); og.position.copy(ng.position); og.scale.copy(ng.scale); }
      h._own = b;
    } catch (e) { console.warn(e); }
  }
  K.parse = b => { parse(b); K.ready = true; swapAll(); }; /* für Tests ohne Netz */
  K.load();
  return K;
})();
