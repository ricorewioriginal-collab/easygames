/* Sichtbare Ausrüstung: Kopf, Rüstung, Hände und Schmuck hängen an den Knochen von Zotik und der Gefährten.
   Waffen zeigt weapons.js (Zotik) bzw. das Modell (Gefährten). Alles aus wenigen Grundkörpern mit gemeinsamen Geometrien und Materialien, kein Gameplay.
   Rahmen fr: { p(knochen) Weltlage im Figurenraum, put(knochen, objekt, [x,y,z]) hängt ans Gelenk, s Maße } */
export function createGearVis({ T, M, glow }) {
  const geo = {
    sph: new T.SphereGeometry(1, 14, 10), dome: new T.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), cyl: new T.CylinderGeometry(1, 1, 1, 18, 1, true), cylT: new T.CylinderGeometry(.88, 1, 1, 18, 1, true),
    cylc: new T.CylinderGeometry(1, 1, 1, 14), cone: new T.ConeGeometry(1, 1, 8), oct: new T.OctahedronGeometry(1), tor: new T.TorusGeometry(1, .16, 7, 22), box: new T.BoxGeometry(1, 1, 1),
  };
  const mat = (c, o) => M(c, Object.assign({ r: .5, m: .35 }, o || {}));
  const gl = (c, e) => mat(c, { e: e ?? c, ei: 1.6, r: .25 });
  const part = (g, m, x, y, z, sx, sy, sz, rx, ry, rz) => { const o = new T.Mesh(geo[g], m); o.position.set(x || 0, y || 0, z || 0); o.scale.set(sx, sy ?? sx, sz ?? sx); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = false; return o; };
  const V = new T.Vector3(), V2 = new T.Vector3();

  /* ---------- Stile je Ausrüstung: Farben und Besonderheiten ---------- */
  const HEAD = {
    k_kappe: ['cap', 0x6a8a3a, 0xd8c060], k_rinde: ['bark', 0x6a4a28, 0x6ac04a], k_koralle: ['coral', 0xff8a7a, 0xfff0e0],
    k_frost: ['frost', 0xbfe8ff, 0x7ad0ff], k_stern: ['star', 0xf0cc60, 0xfff2b0], k_ur: ['crown', 0xd8b858, 0x5affd8],
  };
  const BODY = {
    a_wander: ['wander', 0x7a5a34, 0xc8a460], a_rinde: ['bark', 0x5a4024, 0x6ac04a], a_koralle: ['coral', 0xff8a7a, 0xfff0e0],
    a_frost: ['frost', 0xa8dcf4, 0x7ad0ff], a_stern: ['star', 0x1c2a6a, 0xf0cc60], a_ur: ['ur', 0x8a8a92, 0x5affd8],
  };
  const HAND = {
    h_leder: ['leder', 0x7a5a34, 0xc8a460], h_dorn: ['dorn', 0x4a6e2a, 0x9ac860], h_glut: ['glut', 0x3a2420, 0xff7a2a],
    h_stern: ['star', 0x1c2a6a, 0xf0cc60], h_ur: ['ur', 0x8a8a92, 0x5affd8],
  };
  const JEW = {
    c_mond: ['mond', 0xcfe3ff, 0x9fd0ff], c_amul: ['fuchs', 0xf0b040, 0xff8a2a], c_glocke: ['glocke', 0xf0cc60, 0xffe27a],
    c_glueck: ['klee', 0x5ac05a, 0x9aff8a], c_ur: ['ur', 0x5affd8, 0x5affd8],
  };
  /* Gefährten: Stufe (tier) der Teile aus CG bestimmt den Stil */
  const tierKey = t => t >= 9 ? 'a_stern' : t >= 6 ? 'a_koralle' : t >= 3 ? 'a_rinde' : 'a_wander';
  const CGW = { 3: 0x9fd0ff, 6: 0xff7a2a, 9: 0xffe27a };

  /* ---------- Bauteile ---------- */
  function helm(s, st, [kind, c1, c2]) {
    const g = new T.Group(), r = s.headR, m1 = mat(c1), m2 = mat(c2, { m: .6 }), mg = gl(c2);
    if (kind === 'cap') { g.add(part('dome', m1, 0, r * .16, 0, r * 1.2, r * 1.04, r * 1.2)); g.add(part('tor', m2, 0, r * .1, 0, r * 1.2, r * 1.2, r * .95, Math.PI / 2)); g.add(part('cone', m2, r * .75, r * .75, -r * .1, r * .12, r * .9, r * .12, 0, 0, -1.1)); }
    else if (kind === 'bark') { g.add(part('dome', m1, 0, r * .17, 0, r * 1.2, r * 1.05, r * 1.2)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(part('cone', mat(c2, { m: 0 }), Math.cos(a) * r * .6, r * 1.0, Math.sin(a) * r * .6, r * .14, r * .45, r * .06, Math.sin(a) * .7, 0, -Math.cos(a) * .7)); } }
    else if (kind === 'coral') { g.add(part('tor', m1, 0, r * .42, 0, r * .98, r * .98, r * .98, Math.PI / 2 - .1)); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; g.add(part('cone', m1, Math.cos(a) * r * .95, r * .8, Math.sin(a) * r * .95, r * .09, r * .4 * (1 + (i % 2) * .5), r * .09)); } g.add(part('sph', m2, 0, r * .6, r * .98, r * .1)); }
    else if (kind === 'frost') { g.add(part('dome', mat(c1, { m: .1, r: .15 }), 0, r * .17, 0, r * 1.2, r * 1.05, r * 1.2)); for (const [x, z, h] of [[0, -.3, .85], [-.55, 0, .6], [.55, 0, .6], [0, .5, .5]]) g.add(part('cone', mat(c2, { e: c2, ei: .6, r: .1, m: 0 }), x * r, r * 1.0, z * r, r * .16, r * h, r * .16)); }
    else if (kind === 'star') { g.add(part('tor', m1, 0, r * .42, 0, r * .98, r * .98, r * .98, Math.PI / 2 - .1)); g.add(part('oct', mg, 0, r * .6, r * .98, r * .14, r * .22, r * .08)); for (const x of [-1, 1]) g.add(part('cone', m1, x * r * .9, r * .85, r * .1, r * .09, r * .5, r * .05, 0, 0, -x * .6)); g.add(glow(0xffe27a, r * 1.6, 0, r * .6, r * 1.0, .5)); }
    else { g.add(part('tor', m1, 0, r * .42, 0, r * .98, r * .98, r * .98, Math.PI / 2 - .1)); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + Math.PI / 2; g.add(part('cone', m1, Math.cos(a) * r * .95, r * .95, Math.sin(a) * r * .95, r * .1, r * .55, r * .06)); } g.add(part('oct', mg, 0, r * .6, r * .98, r * .12, r * .18, r * .08)); g.add(glow(c2, r * 1.5, 0, r * .6, r * 1.0, .45)); }
    st.root = g; s.fr.put('head', g, [0, s.headC, -s.headR * .08], 'head');
  }

  function body(s, st, [kind, c1, c2], full) {
    const R = s.chR, m1 = mat(c1, { m: kind === 'wander' ? .05 : .35, r: kind === 'wander' ? .8 : .45 }), m2 = mat(c2, { m: .55 }), mg = gl(c2);
    const ch = new T.Group();
    ch.add(part('cylT', m1, 0, 0, 0, R * 1.04, R * 1.15, R * .86)); ch.add(part('cyl', m2, 0, -R * .62, 0, R * 1.06, R * .16, R * .88));   // Brust und Gürtel
    ch.add(part('tor', m2, 0, R * .55, 0, R * 1.02, R * 1.02, R * .86, Math.PI / 2));
    if (kind === 'star') { for (let i = 0; i < 3; i++) ch.add(part('oct', mg, (i - 1) * R * .45, (i % 2 ? .1 : .25) * R, R * .9, R * .09, R * .09, R * .04)); ch.add(glow(0xffe27a, R * 2, 0, 0, R * .9, .35)); }
    if (kind === 'ur') ch.add(part('oct', mg, 0, 0, R * .86, R * .12, R * .2, R * .05));
    if (kind === 'frost' || kind === 'coral') for (const x of [-.4, 0, .4]) ch.add(part('cone', mat(c2, { r: .2, m: .1 }), x * R, R * .1, R * .86, R * .08, R * .3, R * .08, Math.PI / 2));
    st.chest = ch; s.fr.put('chest', ch, [0, s.chY, 0], 'chest');
    if (kind === 'wander' && !full) return;
    for (const sd of [-1, 1]) {   // Schulterstücke
      const pd = new T.Group(); pd.add(part('dome', m1, 0, 0, 0, R * .62, R * .45, R * .62));
      if (kind === 'bark') for (let i = 0; i < 3; i++) pd.add(part('cone', mat(c2, { m: 0, r: .7 }), (i - 1) * R * .22, R * .3, 0, R * .1, R * .34, R * .05, 0, 0, (1 - i) * .35));
      else if (kind === 'coral') for (let i = 0; i < 3; i++) pd.add(part('cone', m1, (i - 1) * R * .2, R * .28, 0, R * .08, R * .38 * (i === 1 ? 1.3 : 1), R * .08));
      else if (kind === 'frost') for (let i = 0; i < 3; i++) pd.add(part('cone', mat(c2, { e: c2, ei: .5, m: 0, r: .1 }), (i - 1) * R * .2, R * .26, 0, R * .09, R * .45 * (i === 1 ? 1.3 : 1), R * .09, 0, 0, (1 - i) * .3));
      else if (kind === 'star') { pd.add(part('tor', m2, 0, -R * .04, 0, R * .5, R * .5, R * .5, Math.PI / 2)); pd.add(part('oct', mg, 0, R * .3, 0, R * .1)); }
      else if (kind === 'ur') { pd.add(part('tor', m2, 0, 0, 0, R * .5, R * .5, R * .5, Math.PI / 2)); pd.add(part('oct', mg, 0, R * .28, 0, R * .09)); }
      (st.pads = st.pads || []).push(pd); s.fr.put(sd > 0 ? 'lsh' : 'rsh', pd, [sd * s.padX, s.padY, 0], 'sh');
    }
  }

  function hands(s, st, [kind, c1, c2]) {
    const m1 = mat(c1, { m: kind === 'leder' ? .05 : .35, r: kind === 'leder' ? .8 : .45 }), m2 = mat(c2, { m: .5 }), mg = gl(c2);
    for (const sd of [-1, 1]) {
      const g = new T.Group(), w = s.wrist;
      g.add(part('cyl', m1, 0, 0, 0, w * 1.2, w * 1.5, w * 1.2)); g.add(part('tor', m2, 0, w * .85, 0, w * 1.25, w * 1.25, w * 1.25, Math.PI / 2));
      g.add(part('sph', m1, 0, -w * 1.4, 0, w * 1.15, w * .85, w * 1.1));
      if (kind === 'dorn') for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; g.add(part('cone', mat(c2, { m: 0 }), Math.cos(a) * w * 1.1, 0, Math.sin(a) * w * 1.1, w * .22, w * .8, w * .22, Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2)); }
      if (kind === 'glut') { g.add(part('oct', mg, 0, -w * 1.4, w * 1.0, w * .3)); g.add(glow(c2, w * 5, 0, -w * 1.4, 0, .45)); }
      if (kind === 'star' || kind === 'ur') { g.add(part('oct', mg, 0, w * .1, w * 1.25, w * .28)); g.add(glow(c2, w * 4, 0, -w * 1.2, 0, .35)); }
      (st.hands = st.hands || []).push(g); s.fr.put(sd > 0 ? 'lh' : 'rh', g, [0, 0, 0], 'hand');
    }
  }

  function jewel(s, st, [kind, c1, c2], second) {
    const m1 = mat(c1, { m: .7, r: .3 }), mg = gl(c2), u = s.chR;
    if (second) {   // zweiter Platz: Armreif am freien Handgelenk
      const g = new T.Group(), w = s.wrist;
      g.add(part('tor', m1, 0, 0, 0, w * 1.55, w * 1.55, w * 1.55, Math.PI / 2)); g.add(part('oct', mg, 0, 0, w * 1.6, w * .32));
      g.add(glow(c2, w * 4, 0, 0, w * 1.4, .3)); (st.arm = st.arm || []).push(g); s.fr.put('rh', g, [0, w * 2.4, 0], 'wr'); return;
    }
    const g = new T.Group();   // Anhänger an einer Kette vorn auf der Brust
    g.add(part('tor', mat(0x3a2a1c, { m: 0, r: .8 }), 0, u * .52, -u * .12, u * .78, u * .78, u * .7, Math.PI / 2 - .5));
    const pd = new T.Group(); pd.position.set(0, -u * .12, u * .9);
    if (kind === 'mond') { pd.add(part('tor', m1, 0, 0, 0, u * .2, u * .2, u * .2)); pd.children[0].scale.set(u * .2, u * .2, u * .2); pd.children[0].rotation.z = .2; pd.add(part('sph', mg, u * .05, 0, 0, u * .06)); }
    else if (kind === 'fuchs') { pd.add(part('sph', m1, 0, 0, 0, u * .16, u * .13, u * .06)); for (const x of [-1, 1]) pd.add(part('cone', m1, x * u * .1, u * .15, 0, u * .06, u * .12, u * .03, 0, 0, -x * .3)); pd.add(part('sph', mg, 0, -u * .02, u * .05, u * .04)); }
    else if (kind === 'glocke') { pd.add(part('cone', m1, 0, u * .02, 0, u * .15, -u * .2, u * .15)); pd.add(part('sph', mg, 0, -u * .14, 0, u * .05)); }
    else if (kind === 'klee') { for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) pd.add(part('sph', mat(c1, { e: c2, ei: .5, m: 0 }), x * u * .08, y * u * .08, 0, u * .07, u * .07, u * .03)); }
    else { pd.add(part('oct', mg, 0, 0, 0, u * .1, u * .16, u * .06)); }
    pd.add(glow(c2, u * .9, 0, 0, u * .06, .5)); g.add(pd); st.pend = g; s.fr.put('chest', g, [0, s.chY, 0], 'chest');
  }

  /* ---------- Anwenden ---------- */
  function clear(st) { for (const k of ['root', 'chest', 'pend']) if (st[k]) { st[k].parent && st[k].parent.remove(st[k]); st[k] = null; } for (const k of ['pads', 'hands', 'arm']) if (st[k]) { for (const o of st[k]) o.parent && o.parent.remove(o); st[k] = null; } }
  /* items: { k, a, h, c, d } Ausrüstungs-Ids von Zotik */
  function zotik(s, st, it) {
    const sig = [it.k, it.a, it.h, it.c, it.d].join('|'); if (st.sig === sig) return false; st.sig = sig; clear(st);
    if (HEAD[it.k]) helm(s, st, HEAD[it.k]); if (BODY[it.a]) body(s, st, BODY[it.a], true); if (HAND[it.h]) hands(s, st, HAND[it.h]);
    if (JEW[it.c]) jewel(s, st, JEW[it.c], false); if (JEW[it.d]) jewel(s, st, JEW[it.d], true); return true;
  }
  /* Gefährten: g = { w, a, c } aus CG, cg = CG-Tabelle; Waffe erhält einen Stufenschimmer an der Waffenhand */
  function gefaehrte(s, st, g, cg) {
    const sig = [g.w, g.a, g.c].join('|'); if (st.sig === sig) return false; st.sig = sig; clear(st);
    const a = cg[g.a], w = cg[g.w], c = cg[g.c];
    if (a) body(s, st, BODY[tierKey(a.tier)], false);
    if (c) { const k = ['c_mond', 'c_amul', 'c_glocke', 'c_glueck', 'c_ur'][Math.min(4, Math.max(0, Math.floor((c.tier - 1) / 2)))]; jewel(s, st, JEW[k], false); }
    if (w && w.tier >= 3) { const col = CGW[w.tier] || 0xffffff, h = new T.Group(); h.add(glow(col, s.wrist * 7, 0, 0, 0, .55)); h.add(part('oct', gl(col), 0, 0, 0, s.wrist * .7)); (st.arm = st.arm || []).push(h); s.fr.put('rh', h, [0, -s.wrist * 3, 0], 'wr'); }
    return true;
  }
  return { zotik, gefaehrte, clear, V, V2 };
}
