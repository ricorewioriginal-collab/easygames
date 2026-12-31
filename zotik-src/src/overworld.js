/* Weltkarte (wie die Oberwelt klassischer JRPGs): ein Kontinent, über den Wegpfade von Welt zu Welt führen.
   Jede Welt steht als Wahrzeichen-Insel am Weg und lässt sich betreten; ringsum liegt das Meer.
   Auch zu den Märchen-Inseln führt ein Pfad über eine Landzunge; an den Stegen ruft man die Nautilux und setzt Kurs auf jede erreichte Welt. */
import { ISLE } from './minis.js';

/* Lage der Welten auf der Karte (Einheiten wie in den Welten: ~6 Schritte je Sekunde) */
export const OWN = { 1: [0, 150], 13: [-34, 178], 2: [-48, 100], 14: [-92, 124], 3: [0, 52], 4: [58, 12], 5: [22, -44], 6: [-42, -82], 7: [8, -132], 8: [66, -166], 9: [22, -216], 10: [-40, -244], 11: [-8, -294] };
const ROUTE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], SIDE = [[1, 13], [2, 14]];
/* Märchen-Inseln draußen im Meer, je neben ihrem Kapitel (link) */
const MWOFF = { 21: [-70, 18], 22: [-72, -14], 24: [-74, 6], 26: [76, -6], 23: [78, 10], 27: [-80, 0], 25: [78, -10], 28: [-76, 8], 29: [76, 6], 30: [-76, -8], 31: [-74, -6], 32: [-76, 4], 33: [74, 4], 35: [74, -6], 34: [-74, -4], 36: [-78, -6], 37: [60, 30], 38: [70, -34], 39: [-72, -30], 40: [70, -34] };
export const OW_WL = -.35;

export function createOverworld(C) {
  const { T, M, mk, G, glow, scene, MINI, TX } = C;
  /* Inseln im Meer: Klippenrumpf, Grasdecke, Sandstrand, Schaumring und ein paar Felsen statt der flachen Scheibe */
  const IG = {};
  function dressIsland(isl, n, sc) {
    const d = ISLE[n] || ISLE[1]; let wet = 0; for (let a = 0; a < 6; a++) if (H(isl.position.x + Math.sin(a * 1.047) * 1.8 * sc, isl.position.z + Math.cos(a * 1.047) * 1.8 * sc) < OW_WL) wet++; if (wet < 3) return;   // nur Inseln, die wirklich im Meer liegen
    for (const ch of isl.children.slice(0, 4)) ch.visible = false; const n0 = isl.children.length;
    const lathe = IG.l || (IG.l = new T.LatheGeometry([[0, -1.25], [.3, -1.1], [.62, -.78], [.95, -.4], [1.16, -.12], [1.2, -.01], [0, -.01]].map(([r, y]) => new T.Vector2(r, y)), 18));
    const rock = new T.Mesh(lathe, M(d.r, { r: .95, f: 1 })); rock.castShadow = true; isl.add(rock);
    isl.add(mk(G.cyl, M(d.g, { r: .9 }), 0, .015, 0, 1.12, .07, 1.12));
    isl.add(mk(G.cyl, M(0xe6d6a4, { r: 1 }), 0, -.05, 0, 1.55, .05, 1.55, false));
    const ring = new T.Mesh(IG.r || (IG.r = new T.RingGeometry(1.45, 1.95, 28)), new T.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: .32, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = -.03; isl.add(ring);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + n, rr = 1.55 + (i % 2) * .2; isl.add(mk(G.ico || G.sph, M(d.r, { r: 1, f: 1 }), Math.sin(a) * rr, -.02, Math.cos(a) * rr, .14 + (i % 3) * .05, .1, .14)); }
    for (let i = n0; i < isl.children.length; i++) isl.children[i].userData.keep = 1;
  }
  /* Brandung: Schaumsaum entlang der Küstenlinie einer Insel (Küste per Strahlen aus der Mitte gesucht) */
  const foams = [];
  function coast(n, x, z) {
    const N = 72, pos = [], idx = [], R = []; for (let k = 0; k < N; k++) { const a = k / N * 6.2832, sx = Math.sin(a), sz = Math.cos(a); let r = 6; while (r < 40 && H(x + sx * r, z + sz * r) > OW_WL) r += .5; R.push(r); }
    for (let k = 0; k < N; k++) { const a = k / N * 6.2832, sx = Math.sin(a), sz = Math.cos(a), r = R[k]; pos.push(x + sx * (r - 1.2), OW_WL + .05, z + sz * (r - 1.2), x + sx * (r + 3.2), OW_WL + .05, z + sz * (r + 3.2)); const j = (k + 1) % N; idx.push(2 * k, 2 * k + 1, 2 * j, 2 * j, 2 * k + 1, 2 * j + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xf2fcff, transparent: true, opacity: .35, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 2; foams.push(m); scene.add(m); return m;
  }
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const nz = (x, z) => Math.sin(x * .045 + Math.sin(z * .031) * 1.7) * Math.cos(z * .041 - x * .013) + .5 * Math.sin(x * .11 + z * .09);
  const segs = []; const addSeg = (a, b) => segs.push([OWN[a], OWN[b], a, b]);
  for (let i = 0; i < ROUTE.length - 1; i++) addSeg(ROUTE[i], ROUTE[i + 1]); for (const [a, b] of SIDE) addSeg(a, b);
  const dSeg = (x, z, [p, q]) => { const vx = q[0] - p[0], vz = q[1] - p[1], L = vx * vx + vz * vz, t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (z - p[1]) * vz) / L)); return Math.hypot(x - p[0] - vx * t, z - p[1] - vz * t); };
  const dPath = (x, z) => { let d = 1e9; for (const s of segs) d = Math.min(d, dSeg(x, z, s)); return d; };
  const nearest = (x, z) => { let best = 1, bd = 1e9; for (const k in OWN) { const d = Math.hypot(x - OWN[k][0], z - OWN[k][1]); if (d < bd) { bd = d; best = +k; } } return [best, bd]; };
  /* Höhe: Land entlang der Wegpfade (wellige Küste), Buchten, außen tiefes Meer */
  /* Märchen-Inseln liegen frei im Meer: eigene Küstenlinie, Hügel, schmaler Landsteg zum Festland (Pfad bleibt begehbar) */
  const ISLP = [];
  const dPathM = (x, z) => { let d = 1e9; for (const s of segs) if (s[3] < 21) d = Math.min(d, dSeg(x, z, s)); return d; };
  const dPathI = (x, z) => { let d = 1e9; for (const s of segs) if (s[3] >= 21) d = Math.min(d, dSeg(x, z, s)); return d; };
  const islR = (n, x, z, p) => { const a = Math.atan2(z - p[1], x - p[0]); return 19 + 3.5 * Math.sin(a * 3 + n) + 2 * Math.sin(a * 5 + n * 2.3) + 1.5 * Math.sin(a * 2 - n); };
  const H = (x, z) => { const d = dPathM(x, z), w = 30 + nz(x, z) * 9, bay = Math.max(0, Math.sin(x * .07) * Math.cos(z * .05)) * 10;
    const land = sm(w + 8, w - 6 - bay, d); const hill = .8 + nz(x * 1.3, z * 1.3) * .7 + sm(18, 44, d) * (1.4 + nz(z, x) * 1.6);
    let v = land * (4 + hill);
    if (ISLP.length) { v = Math.max(v, sm(7.5, 3.5, dPathI(x, z)) * 5.2);
      for (const [n, p] of ISLP) { const di = Math.hypot(x - p[0], z - p[1]); if (di > 32) continue; const R = islR(n, x, z, p), li = sm(R + 4, R - 4, di); if (li <= 0) continue; v = Math.max(v, li * (4.2 + .8 + nz(x * 1.7, z * 1.7) * .5 + sm(R - 4, 0, di) * (1.8 + nz(z * .8, x * .8) * .7))); } }
    return -4 + v; };
  const water = (x, z) => H(x, z) < OW_WL + .05;

  function build(o) {
    ISLP.length = 0; foams.length = 0;
    const g = new T.Group(); scene.add(g);
    /* Märchen-Inseln: Lage neben ihrem Kapitel, dazu ein Wegpfad (Landzunge) von dort aus */
    const ISL = [];
    for (const k in MWOFF) { const n = +k, w = o.mw(n); if (!w) continue; const b = OWN[w.link] || OWN[1], [ox, oz] = MWOFF[k], p = [b[0] + ox, b[1] + oz + 26]; ISL.push([n, p]); ISLP.push([n, p]); if (!segs.some(s => s[3] === n)) segs.push([b, p, w.link, n]); }
    /* Gelände mit Farbe je Region (Gras der nächsten Welt), Sand an der Küste, Pfade */
    const W = 380, D = 600, cx = 0, cz = -70, nx = 150, nzs = 236, geo = new T.PlaneGeometry(W, D, nx, nzs); geo.rotateX(-Math.PI / 2); geo.translate(cx, 0, cz);
    const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), c2 = new T.Color(), sand = new T.Color(0xe6d49a), path = new T.Color(0xb8945a), deep = new T.Color(0x2a5a6a);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), h = H(x, z); P.setY(i, h);
      let wsum = 0; c.setRGB(0, 0, 0); for (const k in OWN) { const d = Math.hypot(x - OWN[k][0], z - OWN[k][1]), w = 1 / Math.pow(d + 12, 3); c2.setHex((ISLE[k] || ISLE[1]).g); c.r += c2.r * w; c.g += c2.g * w; c.b += c2.b * w; wsum += w; } c.multiplyScalar(1 / wsum);
      c.lerp(c2.setHex(0x4a8a3a), .25); const n = nz(x * 3, z * 3) * .08; c.offsetHSL(0, 0, n);
      for (const [wn, wp] of ISLP) { const di = Math.hypot(x - wp[0], z - wp[1]); if (di < 30) { const gc = new T.Color((ISLE[wn] || ISLE[1]).g); if (gc.r + gc.g + gc.b < 1.6) gc.lerp(c2.setHex(0x5aa050), .45); c.lerp(gc, sm(30, 12, di) * .85); } }
      c.r = Math.min(1, c.r * .8); c.g = Math.min(1, c.g * 1.1); c.b = Math.min(1, c.b * 2.4);   /* die Gras-Textur ist braun: Farbe ausgleichen, damit das Land grün wirkt */
      if (h < 1.1) c.lerp(sand, sm(1.1, .3, h)); if (h < OW_WL - .2) c.lerp(deep, sm(OW_WL - .2, -3, h));
      const dp = dPath(x, z); if (dp < 2.6 && h > .3) c.lerp(path, sm(2.6, 1.2, dp) * .85);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const terr = new T.Mesh(geo, TX ? TX.tri('grass', 0xffffff, { vc: 1, s: .22, gain: 2.1, n: .8, r: .95 }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); terr.receiveShadow = true; scene.add(terr);
    /* Meer */
    const wcv = document.createElement('canvas'); wcv.width = wcv.height = 256; { const x = wcv.getContext('2d'); x.fillStyle = '#2a7ab8'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${190 + Math.random() * 60 | 0},${225 + Math.random() * 30 | 0},255,${.12 + Math.random() * .3})`; x.lineWidth = 1 + Math.random() * 2; const a = Math.random() * 256, b = Math.random() * 256, w = 10 + Math.random() * 26; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + w / 2, b - 4, a + w, b); x.stroke(); } }
    const wtex = new T.CanvasTexture(wcv); wtex.wrapS = wtex.wrapT = T.RepeatWrapping; wtex.repeat.set(70, 90);
    const sea = new T.Mesh(new T.PlaneGeometry(1400, 1800), new T.MeshStandardMaterial({ map: wtex, color: 0xffffff, roughness: .3, metalness: .1, transparent: true, opacity: .9 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, OW_WL, cz); g.add(sea);
    /* Wälder (zwei Instanz-Gruppen, ein Zeichenaufruf je Gruppe) */
    const TR = []; for (let i = 0; i < 900 && TR.length < 420; i++) { const x = cx + (Math.random() - .5) * W, z = cz + (Math.random() - .5) * D, h = H(x, z); if (h < 1 || dPath(x, z) < 5 || nearest(x, z)[1] < 16) continue; TR.push([x, h, z, .8 + Math.random() * .8]); }
    /* echte Bäume (Natur-Modelle), Farbe nach Region bzw. Märchen-Insel; Kampfbühne freiräumen blendet die Bäume im Umkreis aus */
    const NATL = TR.map(([x, h, z, s], i) => { const [k] = nearest(x, z); let w = k; for (const [wn, wp] of ISLP) if (Math.hypot(x - wp[0], z - wp[1]) < 32) w = wn; const I = ISLE[w] || ISLE[1], cold = /pine/.test(I.tree || '') || [6, 9, 10, 11].includes(w), palm = /palm/.test(I.tree || '') || w === 4;
      const kk = palm ? 'palme1' : cold ? ['tanne1', 'tanne2'][i % 2] : ['laub2', 'laub1', 'laub4', 'laub5'][i % 4], hh = (palm ? 6.4 : cold ? 6.2 : 5.4) * s;
      return { k: kk, x, y: h - .08, z, ry: i * 1.7, h: hh, w: hh * (cold ? .7 : 1), tint: palm ? undefined : new T.Color(I.lf).lerp(new T.Color(0x6ab060), .35).getHex(), mix: .75 }; });
    const natG = C.NAT ? C.NAT.place(g, NATL, { mix: .75, glow: .1, gain: 1.3 }) : null;
    const clearTrees = (x, z, r) => natG ? C.NAT.hide(natG, x, z, r) : () => { };
    /* Welten als Wahrzeichen-Inseln am Weg, Märchen-Inseln im Meer */
    const marks = [], sealC = [];
    for (const k in OWN) { const n = +k, [x, z] = OWN[k], isl = MINI.island(n); isl.scale.setScalar(6.5); isl.position.set(x, H(x, z) - .4, z); g.add(isl); dressIsland(isl, n, isl.scale.x); if (C.landmark) C.landmark(isl, n, isl.scale.x, false);
      const open = o.open(n); if (!open) { const dome = mk(G.sph, M(0x6a3aaa, { e: 0x5a2aaa, ei: 1.2, t: .35 }), x, H(x, z), z, 14, 10, 14, false); g.add(dome); sealC.push([x, z, 13]); }
      g.add(glow((ISLE[n] || ISLE[1]).c, 9, x, H(x, z) + 8, z, .16)); marks.push({ n, x, z, open }); }
    for (const [n, [x, z]] of ISL) { const isl = MINI.island(n), open = o.open(n); isl.scale.setScalar(8); isl.position.set(x, Math.max(OW_WL + .2, H(x, z) - .4), z); g.add(isl); dressIsland(isl, n, isl.scale.x); if (C.landmark) C.landmark(isl, n, isl.scale.x, true); coast(n, x, z);
      if (!open) { g.add(mk(G.sph, M(0x6a3aaa, { e: 0x5a2aaa, ei: 1.2, t: .35 }), x, H(x, z), z, 15, 11, 15, false)); sealC.push([x, z, 14]); }
      g.add(glow((ISLE[n] || ISLE[1]).c, 10, x, H(x, z) + 9, z, .16)); marks.push({ n, x, z, open, mw: 1 }); }
    /* Stege: an der Küste nahe jeder Welt, dort steigt man in die Nautilux */
    const docks = [];
    for (const mk0 of marks) { const bx = mk0.x, bz = mk0.z; let best = null;
      for (let a = 0; a < 6.283; a += .2) for (let r = 16; r < 60; r += 2) { const x = bx + Math.cos(a) * r, z = bz + Math.sin(a) * r; if (water(x, z)) { if (!best || r < best[2]) best = [x, z, r, a]; break; } }
      if (!best || docks.some(d => Math.hypot(d.x - best[0], d.z - best[1]) < 26)) continue; const [wx, wz, , a] = best, lx = wx - Math.cos(a) * 3, lz = wz - Math.sin(a) * 3, d = new T.Group(); d.position.set(lx, Math.max(OW_WL + .25, H(lx, lz)), lz); d.rotation.y = -a + Math.PI / 2;
      const wd = M(0x7a5232, { r: .9 }); d.add(mk(G.box, wd, 0, .1, 3, 2.2, .2, 8)); for (const s of [-1, 1]) for (const zz of [0, 3, 6]) d.add(mk(G.cyl0, M(0x4a3020), s * 1, -.6, zz, .14, 1.6, .14));
      d.add(mk(G.cyl0, M(0x4a3020), .9, .8, 6.6, .1, 1.6, .1)); d.add(glow(0x8ad0ff, 2.4, .9, 1.7, 6.6, .7)); g.add(d); docks.push({ x: wx, z: wz, lx, lz, n: mk0.n }); }
    const blk = (x, z) => x < cx - W / 2 + 6 || x > cx + W / 2 - 6 || z < cz - D / 2 + 6 || z > cz + D / 2 - 6 || water(x, z) || sealC.some(([sx, sz, r]) => Math.hypot(x - sx, z - sz) < r);
    let t0 = 0; const anim = t => { for (const f of foams) f.material.opacity = .28 + Math.sin(t * 1.6) * .1; wtex.offset.x = Math.sin(t * .05) * .3; wtex.offset.y = t * .006; t0 = t; };
    /* kleine Karte fürs Menü/Minikarte */
    const mbg = (() => { const cv = document.createElement('canvas'); cv.width = 260; cv.height = 310; const x = cv.getContext('2d'); x.fillStyle = '#1e5a8a'; x.fillRect(0, 0, 260, 310);
      for (let j = 0; j < 310; j += 2) for (let i = 0; i < 260; i += 2) { const wx = (i - 130) * W / 260 + cx, wz = (j - 155) * D / 310 + cz, h = H(wx, wz); if (h > OW_WL) { x.fillStyle = h < .6 ? '#d8c890' : dPath(wx, wz) < 3 ? '#b8945a' : '#4a8a4a'; x.fillRect(i, j, 2, 2); } }
      for (const m of marks) { x.fillStyle = '#' + ((ISLE[m.n] || ISLE[1]).c).toString(16).padStart(6, '0'); x.beginPath(); x.arc((m.x - cx) * 260 / W + 130, (m.z - cz) * 310 / D + 155, m.mw ? 3 : 4, 0, 7); x.fill(); } cv.ow = [cx - W / 2, cz - D / 2, W, D]; return cv; })();
    return { g, terr, H, water, blocked: blk, marks, docks, anim, mbg, nearest, dPath, clearTrees };
  }
  return { build, H, water, OWN, MWOFF };
}
