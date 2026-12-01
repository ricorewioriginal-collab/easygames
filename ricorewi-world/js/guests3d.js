/* RicoReWi World – Gastfiguren ohne figuren-Skelett: AERU (der kleine Winddrache aus „AERU – Die Sterneninseln“)
 * und die Brainrot-Figuren aus „Brainrot Parkour“ (BRChars, js/brainrot-chars.js).
 * Beide liefern ein Objekt mit derselben Schnittstelle wie EasyFiguren-Figuren (root, play, update, speed, dispose, curName),
 * damit Bewohner-Logik, Gespräche und Laufwege unverändert funktionieren. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const mats = new Map();
  const smat = (c, gloss = 0.55, side) => { const k = c + gloss + (side ? 'd' : ''); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: lin(c), roughness: gloss, metalness: 0, side: side ? T.DoubleSide : T.FrontSide })); return mats.get(k); };
  let orbGeo, hornGeo, wingGeos;
  function geos() {
    if (orbGeo) return;
    orbGeo = new T.SphereGeometry(1, 16, 11); hornGeo = new T.ConeGeometry(1, 1, 12);
    wingGeos = [-1, 1].map(s => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, s * 1.8, 0.5, 0.3, s * 1.15, 0, 1.05, 0, 0, 0, s * 1.6, 0.85, -0.3, s * 1.8, 0.5, 0.3], 3)); g.computeVertexNormals(); return g; });
  }
  function part(parent, geo, c, x, y, z, sx, sy, sz, rx = 0, rz = 0, gloss) { const m = new T.Mesh(geo, smat(c, gloss)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); m.castShadow = true; parent.add(m); return m; }

  // AERU: gleicher Aufbau wie dragon() in aeru/game.js (dort ist vorne −z; hier gedreht, damit vorne +z wie bei allen Figuren)
  function aeru(c = '#46b6ad', accent = '#e8b875') {
    geos();
    const g = new T.Group(), body = new T.Group(), rig = new T.Group(); body.rotation.y = Math.PI; g.add(body); body.add(rig);
    const belly = '#f1e6c4', dark = '#18242e', light = new T.Color(c).lerp(new T.Color('#ffffff'), 0.25).getStyle();
    part(rig, orbGeo, c, 0, 0.9, 0.05, 0.6, 0.58, 0.86, -0.12); part(rig, orbGeo, belly, 0, 0.76, -0.18, 0.46, 0.42, 0.62, -0.2, 0, 0.7);
    part(rig, orbGeo, c, 0, 1.22, -0.52, 0.3, 0.38, 0.3, 0.55);
    const head = new T.Group(); head.position.set(0, 1.58, -0.78); rig.add(head);
    part(head, orbGeo, c, 0, 0, 0, 0.46, 0.42, 0.48); part(head, orbGeo, light, 0, -0.11, -0.36, 0.32, 0.24, 0.34); part(head, orbGeo, belly, 0, -0.2, -0.3, 0.27, 0.12, 0.3, 0, 0, 0.7);
    for (const s of [-1, 1]) {
      part(head, orbGeo, dark, s * 0.1, -0.06, -0.66, 0.035, 0.03, 0.02);
      part(head, orbGeo, '#fffaf0', s * 0.22, 0.07, -0.3, 0.15, 0.18, 0.11, 0, 0, 0.25); part(head, orbGeo, dark, s * 0.24, 0.06, -0.38, 0.085, 0.11, 0.05, 0, 0, 0.2); part(head, orbGeo, '#ffffff', s * 0.21, 0.11, -0.42, 0.025, 0.03, 0.015, 0, 0, 0.1);
      part(head, orbGeo, c, s * 0.22, 0.21, -0.3, 0.15, 0.05, 0.1, 0, s * -0.25);
      part(head, hornGeo, accent, s * 0.2, 0.33, 0.14, 0.085, 0.52, 0.085, -1.05, s * -0.2, 0.45);
      part(head, hornGeo, c, s * 0.43, 0.02, 0.1, 0.2, 0.42, 0.06, -0.3, s * -1.25);
    }
    for (let i = 0; i < 6; i++) part(rig, hornGeo, accent, 0, 1.48 - i * 0.1 - (i > 2 ? (i - 2) * 0.04 : 0), -0.32 + i * 0.26, 0.07, 0.22 - i * 0.015, 0.12, -0.35 - i * 0.08);
    const legs = [];
    for (const [x, z, k] of [[-0.34, -0.42, 0.9], [0.34, -0.42, 0.9], [-0.38, 0.48, 1.05], [0.38, 0.48, 1.05]]) {
      const L = new T.Group(); L.position.set(x, 0.62, z); rig.add(L);
      part(L, orbGeo, c, 0, -0.12, 0, 0.2 * k, 0.28 * k, 0.22 * k); part(L, orbGeo, c, 0, -0.38, 0.02, 0.13, 0.2, 0.14); part(L, orbGeo, accent, 0, -0.55, -0.09, 0.17, 0.09, 0.23, 0, 0, 0.6);
      legs.push(L);
    }
    const tail = new T.Group(); tail.position.set(0, 0.85, 0.78); rig.add(tail); let seg = tail; const tailSegs = [];
    for (let i = 0; i < 3; i++) { const t = new T.Group(); t.position.set(0, i ? -0.04 : 0, i ? 0.42 - i * 0.05 : 0); seg.add(t); part(t, orbGeo, c, 0, 0, 0.22, 0.24 - i * 0.06, 0.22 - i * 0.055, 0.32); tailSegs.push(t); seg = t; }
    part(seg, hornGeo, accent, 0, 0.08, 0.62, 0.16, 0.42, 0.05, Math.PI / 2 + 0.35); part(seg, hornGeo, accent, 0, -0.02, 0.58, 0.05, 0.3, 0.12, Math.PI / 2 - 0.2);
    const wings = [];
    [-1, 1].forEach((s, i) => { const w = new T.Group(); w.position.set(s * 0.42, 1.12, 0.02); const wm = new T.Mesh(wingGeos[i], smat(accent, 0.8, true)); wm.castShadow = true; w.add(wm); part(w, hornGeo, c, s * 0.75, 0.25, 0.08, 0.06, 1.65, 0.06, 0, s * -1.18); part(w, orbGeo, c, 0, 0, 0, 0.1, 0.1, 0.1); rig.add(w); wings.push(w); });
    g.scale.setScalar(0.75);
    let t = 0, ph = 0;
    const fig = wrap(g, (dt, run) => {
      t += dt; ph += dt * 6 * run;
      legs.forEach((l, i) => { const step = (i === 0 || i === 3) ? 0 : Math.PI; l.rotation.x = Math.sin(ph + step) * 0.75 * run; });
      rig.position.y = Math.abs(Math.sin(ph)) * 0.09 * run + Math.sin(t * 2.2) * 0.012 * (1 - run);
      head.rotation.x = Math.sin(ph * 2) * 0.05 * run + (fig.curName === 'yes' ? Math.sin(t * 9) * 0.2 : 0);
      tailSegs.forEach((s, i) => { s.rotation.y = Math.sin((run > 0.1 ? ph : t * 2.4) - i * 0.7) * (run > 0.1 ? 0.16 : 0.1) * (1 + i * 0.3); s.rotation.x = 0.05 * i; });
      wings.forEach((w, i) => { const flap = fig.curName === 'dance' || fig.curName === 'arms'; w.rotation.z = (i ? 1 : -1) * (flap ? -0.18 + Math.sin(t * 13) * 0.45 : 0.5 + Math.sin(t * 3) * 0.16); });
    });
    return fig;
  }

  // Brainrot-Figur (BRChars.build) mit deren eigener Animation
  function brainrot(id, height) {
    if (!root.BRChars) return null;
    const r = root.BRChars.build(id), g = new T.Group(); g.add(r.group);
    g.scale.setScalar((height || 1.5) / 1.7);
    r.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    let t = 0;
    return wrap(g, (dt, run) => { t += dt; root.BRChars.animate(r.rig, t, run, false); });
  }

  // Gemeinsame Hülle: verhält sich wie eine EasyFiguren-Figur
  function wrap(g, step) {
    let sp = 1;
    const fig = { root: g, curName: 'idle', extra: [],
      play(n) { fig.curName = n; }, speed(s) { sp = s; },
      update(dt) { const run = { walk: 0.55, jog: 0.9, sprint: 1.2, swim: 0.6 }[fig.curName] || 0; step(dt, run * Math.min(1.4, sp || 1)); },
      dispose() { if (g.parent) g.parent.remove(g); } };
    return fig;
  }

  RW.Guests3D = { aeru, brainrot };
})(typeof window !== 'undefined' ? window : globalThis);
