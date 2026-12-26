/* RicoReWi World – Neo City, die Stadt der Zukunft im Nordwesten der offenen Welt (zu Fuß, mit dem Auto oder im Flug erreichbar):
 *  Skyport mit fliegenden Autos (einsteigen, abheben, auf Dächern landen), Nullturm, Holo-Globus, Schwebebahn, Luftverkehr,
 *  Neonmarkt, Skyring-Rennen durch leuchtende Ringe und die Nexus Lounge (Inhalte: js/szene.js).
 * Dazu an der neuen Nordstraße: Polizeiwache, Klinik und die Werkstatt „Lack & Weg“ (genutzt von js/action.js).
 * Alles liegt im Bereich „city“ – andere Spieler sieht man dort live, der Server muss nichts Neues kennen. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E, A = null;
  const CX = -170, CZ = -170;                       // Mitte: Neo Plaza
  const F = { x0: -252, z0: -248, x1: -88, z1: -96 };
  const CITY = { police: { x: -88.5, z: -55, ry: Math.PI / 2 }, clinic: { x: -88.5, z: -78, ry: Math.PI / 2 }, spray: { x: -73.5, z: -72 }, skyport: { x: -190, z: -196, ry: Math.PI }, plaza: { x: -170, z: -148, ry: Math.PI }, nexus: { x: -135, z: -121, ry: Math.PI } };
  const MAXY = 78;
  const glow = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i || 2), toneMapped: false });
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, metalness: 0.4 }, o || {}));
  const merge = list => {   // mehrere Geometrien zu einer (ein Zeichenaufruf)
    const P = [], N = [], U = [];
    for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeBoundingSphere(); return g;
  };
  const at = (g, x, y, z, rx, ry, rz) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };

  // ---------------------------------------------------------------- Fliegende Autos
  const MODELS = {
    comet: { name: 'Komet', color: '#ff3d8b', speed: 30, len: 4.6, w: 2.0 },
    manta: { name: 'Manta', color: '#22d3ee', speed: 25, len: 4.9, w: 2.5 },
    atlas: { name: 'Atlas Taxi', color: '#ffd45a', speed: 22, len: 5.0, w: 2.2 }
  };
  const parts = {};
  function carParts(kind) {
    if (parts[kind]) return parts[kind];
    const d = MODELS[kind], L = d.len / 2, W = d.w, s = new T.Shape();
    // Seitenprofil (x = Länge, y = Höhe), vorne = +x; danach in die Breite gezogen und abgerundet
    const pr = kind === 'atlas' ? [[-L, .42], [-L * .96, .95], [-L * .55, 1.12], [-L * .35, 1.62], [L * .3, 1.62], [L * .62, 1.1], [L * .97, .85], [L, .45], [L * .8, .28], [-L * .8, .28]]
      : kind === 'manta' ? [[-L, .5], [-L * .9, .88], [-L * .3, 1.2], [L * .15, 1.16], [L * .55, .84], [L, .5], [L * .75, .3], [-L * .8, .3]]
        : [[-L, .55], [-L * .92, 1.02], [-L * .5, 1.08], [-L * .2, 1.36], [L * .12, 1.34], [L * .5, .9], [L, .52], [L * .82, .3], [-L * .82, .3]];
    s.moveTo(pr[0][0], pr[0][1]); s.splineThru(pr.slice(1).map(q => new T.Vector2(q[0], q[1]))); s.closePath();
    const body = new T.ExtrudeGeometry(s, { depth: W - .5, bevelEnabled: true, bevelThickness: .25, bevelSize: .12, bevelSegments: 4, curveSegments: 10 }); body.translate(0, 0, -(W - .5) / 2); body.rotateY(-Math.PI / 2);
    // Karosserie formen: Kabine nach oben, Nase und Heck nach außen verjüngen, Flanken leicht einziehen
    { const q = body.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), z = q.getZ(i) / L, up = Math.min(1, Math.max(0, (y - .85) / .8)); q.setX(i, q.getX(i) * (1 - up * .34 - Math.pow(Math.abs(z), 3) * (z > 0 ? .3 : .14) - (y < .45 ? (.45 - y) * .5 : 0))); } body.computeVertexNormals(); }
    const canopy = new T.SphereGeometry(1, 24, 14); canopy.scale(W * (kind === 'atlas' ? .43 : .37), kind === 'atlas' ? .5 : .46, d.len * (kind === 'atlas' ? .3 : .25)); canopy.translate(0, kind === 'atlas' ? 1.24 : kind === 'manta' ? .94 : 1.02, kind === 'atlas' ? 0 : .12);
    const pods = [], discs = [], lights = [], tails = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      pods.push(at(new T.CylinderGeometry(.42, .5, .26, 20), sx * W * .52, .42, sz * L * .62));
      discs.push(at(new T.CylinderGeometry(.34, .34, .03, 20), sx * W * .52, .28, sz * L * .62));
    }
    for (const sx of [-1, 1]) { lights.push(at(new T.BoxGeometry(.5, .07, .08), sx * W * .3, .62, L * .97)); tails.push(at(new T.BoxGeometry(.62, .08, .08), sx * W * .26, .82, -L * .98)); }
    if (kind !== 'atlas') { pods.push(at(new T.BoxGeometry(W * 1.05, .06, .42), 0, 1.42, -L * .86)); for (const sx of [-1, 1]) pods.push(at(new T.BoxGeometry(.06, .4, .3), sx * W * .42, 1.22, -L * .86)); }
    if (kind === 'atlas') lights.push(at(new T.BoxGeometry(.9, .22, .3), 0, 1.78, 0));
    const under = at(new T.BoxGeometry(W * .7, .03, d.len * .72), 0, .24, 0);
    return (parts[kind] = { body, canopy, pods: merge(pods), discs: merge(discs.concat([under])), lights: merge(lights), tails: merge(tails) });
  }
  let shared = null;
  function flyCar(kind, color) {
    const p = carParts(kind), g = new T.Group(), col = color || MODELS[kind].color;
    shared = shared || { glass: M('#0b1326', { metalness: .9, roughness: .08, envMapIntensity: 2 }), dark: M('#14161f', { metalness: .8, roughness: .35 }), disc: glow('#3ae0ff', 2.6), white: glow('#eaf6ff', 2.4), red: glow('#ff2a3a', 2.4) };
    const add = (geo, m, cast) => { const q = new T.Mesh(geo, m); q.castShadow = !!cast && E.q > 0; g.add(q); return q; };
    add(p.body, M(new T.Color(col).convertSRGBToLinear(), { metalness: .65, roughness: .22, envMapIntensity: 1.4 }), true); add(p.canopy, shared.glass); add(p.pods, shared.dark, true); add(p.discs, shared.disc); add(p.lights, shared.white); add(p.tails, shared.red);
    g.rotation.order = 'YXZ'; return g;
  }

  // ---------------------------------------------------------------- Fassaden der Zukunft (leuchtende Fensterbänder)
  function facades(a) {
    const mk = (c1, c2, seed) => {
      let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const lit = [], rows = 16, cols = 8; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) lit.push(r());
      const base = E.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#1a2136'; g.fillRect(0, 0, w, h); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { g.fillStyle = `rgba(${90 + lit[y * cols + x] * 50 | 0},${120 + lit[y * cols + x] * 60 | 0},170,.9)`; g.fillRect(x * 32 + 3, y * 32 + 5, 26, 22); } });
      const em = E.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const v = lit[y * cols + x]; if (v < .5) continue; g.fillStyle = v > .93 ? c2 : v > .84 ? c1 : '#5b7fae'; g.globalAlpha = .35 + (v - .5) * 1.2; g.fillRect(x * 32 + 3, y * 32 + 5, 26, 22); } g.globalAlpha = 1; g.fillStyle = c1; g.fillRect(0, 0, 3, h); });
      for (const t of [base, em]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = E.aniso; }
      const m = new T.MeshStandardMaterial({ map: base, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: 1, metalness: .55, roughness: .28 }); m.userData.nightMax = 1.5; a.nightMats.push(m); return m;
    };
    return [mk('#22d3ee', '#ff3d8b', 71), mk('#a46cff', '#22d3ee', 913), mk('#ff3d8b', '#ffd45a', 4077)];
  }
  function uvBox(w, h, d) {   // Kasten mit gleichmäßigen Fenstern an den Seiten
    const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < u.count; i++) { const side = Math.abs(n.getY(i)) < .5, len = Math.abs(n.getX(i)) > .5 ? d : w; if (side) u.setXY(i, u.getX(i) * Math.max(1, Math.round(len / 14)), u.getY(i) * h / 34); else u.setXY(i, 0.12, 0.999); }   // Dach: dunkle Fuge der Fassadentextur (kein Leuchtstreifen)
    return g;
  }
  const col = (a, x, z, w, d, h) => { const c = E.rect(x, z, w, d); c.h = h; a.colliders.push(c); return c; };

  // ---------------------------------------------------------------- Stadt bauen
  async function build(a) {
    A = a; const G = new T.Group(), D2 = new T.Group(); G.add(D2); a.group.add(G); a.future = { group: G, detail: D2 };
    const facs = facades(a), geos = [[], [], []], edges = { c: [], p: [], v: [] };
    const flat = (x0, z0, x1, z1, m, y, rep) => { const w = x1 - x0, d = z1 - z0, g = new T.PlaneGeometry(w, d); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / rep, u.getY(i) * d / rep); const p = new T.Mesh(g, m); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); p.receiveShadow = true; G.add(p); return p; };
    // Boden: dunkle Platten mit feinen Leuchtlinien
    const tile = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#343a4e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${40 + (i * 7) % 60},${50 + (i * 11) % 60},${80 + (i * 3) % 60},.25)`; g.fillRect((i * 61) % w, (i * 97) % h, 5, 2); } g.strokeStyle = '#2a2f40'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.strokeRect(w / 2, 0, w / 2, h / 2); g.strokeRect(0, h / 2, w / 2, h / 2); });
    const tileE = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#1fb8d6'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); });
    for (const t of [tile, tileE]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = E.aniso; }
    const floor = new T.MeshStandardMaterial({ map: tile, emissiveMap: tileE, emissive: '#ffffff', emissiveIntensity: .8, roughness: .32, metalness: .35 }); floor.userData.nightMax = 1.1; a.nightMats.push(floor);
    flat(F.x0, F.z0, F.x1, F.z1, floor, .012, 9);
    const road = E.pbr('asphalt', 1, { rough: .55, color: '#8a90a8' }), pav = E.pbr('paving', 1, { rough: .8 });
    // Nordstraße von der Innenstadt (x = -82) und Straßennetz der Zukunftsstadt
    flat(-104, -100, -68, -39, pav, .011, 5);
    const roads = [[-87, -115, -77, -39], [-245, -115, -77, -105], [-245, -235, -95, -225], [-245, -225, -235, -115], [-105, -225, -95, -115], [-175, -225, -165, -194], [-175, -146, -165, -115], [-235, -175, -194, -165], [-146, -175, -105, -165]];
    for (const r of roads) flat(r[0], r[1], r[2], r[3], road, .02, 10);
    a.roads = (a.roads || []).concat(roads);
    const lane = [];   // Leuchtstreifen statt Fahrbahnmarkierung
    for (const r of roads) { const w = r[2] - r[0], d = r[3] - r[1]; if (w > d) for (let x = r[0] + 3; x < r[2] - 2; x += 7) lane.push(at(new T.BoxGeometry(3, .02, .16), x, .035, (r[1] + r[3]) / 2)); else for (let z = r[1] + 3; z < r[3] - 2; z += 7) lane.push(at(new T.BoxGeometry(.16, .02, 3), (r[0] + r[2]) / 2, .035, z)); }
    G.add(new T.Mesh(merge(lane), glow('#22d3ee', 1.5)));

    // Türme: [x, z, Breite, Tiefe, Höhe, Fassade] – gestuft, mit Leuchtkanten
    const towers = [
      [-116, -212, 16, 16, 58, 1], [-155, -215, 14, 14, 44, 0], [-155, -186, 12, 12, 36, 2], [-115, -184, 14, 12, 40, 0],
      [-226, -154, 13, 24, 34, 1], [-226, -126, 13, 14, 48, 2], [-181, -125, 10, 12, 30, 0], [-226, -186, 12, 12, 42, 0], [-226, -214, 12, 12, 52, 2],
      [-251, -110, 10, 14, 40, 1], [-251, -150, 10, 18, 62, 0], [-251, -200, 10, 18, 50, 1], [-251, -238, 10, 14, 66, 2],
      [-220, -246, 20, 10, 70, 0], [-190, -246, 16, 10, 48, 1], [-150, -246, 20, 10, 60, 2], [-118, -246, 16, 10, 46, 0], [-86, -210, 10, 18, 44, 1], [-86, -180, 10, 14, 56, 2], [-86, -148, 10, 18, 38, 0]];
    for (const [x, z, w, d, h, f] of towers) {
      geos[f].push(at(uvBox(w, h, d), x, h / 2, z)); geos[f].push(at(uvBox(w * .62, 8, d * .62), x, h + 4, z)); col(a, x, z, w, d, h + 8);
      const e = edges[['c', 'v', 'p'][f]]; for (const sx of [-1, 1]) for (const sz of [-1, 1]) e.push(at(new T.BoxGeometry(.16, h, .16), x + sx * w / 2, h / 2, z + sz * d / 2)); for (const q of [-1, 1]) e.push(at(new T.BoxGeometry(w + .3, .25, .16), x, h, z + q * d / 2), at(new T.BoxGeometry(.16, .25, d + .3), x + q * w / 2, h, z));
    }
    // Nullturm: Wahrzeichen (Kegelstumpf mit Ringen)
    { const nx = -135, nz = -200, g = new T.CylinderGeometry(5.5, 9, 74, 8, 1); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4, u.getY(i) * 2.4); g.translate(nx, 37, nz); geos[1].push(g); col(a, nx, nz, 16, 16, 74); col(a, nx, nz, 11, 11, 76);
      const rm = glow('#a46cff', 2.4); a.future.rings = [18, 38, 58, 78].map((y, i) => { const r = new T.Mesh(new T.TorusGeometry(11.5 - i * 1.4, .22, 8, 64), rm); r.position.set(nx, y, nz); r.rotation.x = Math.PI / 2; G.add(r); return r; });
      const beam = new T.Mesh(new T.CylinderGeometry(.5, 1.1, 90, 14, 1, true), new T.MeshBasicMaterial({ color: new T.Color(1.6, .8, 2.6), transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide, toneMapped: false })); beam.position.set(nx, 119, nz); G.add(beam); a.future.beam = beam;
      const s = E.neonSign('NULLTURM', '#a46cff', null, 9, 2); s.position.set(nx, 9.5, nz + 9.3); G.add(s); a.future.tower = { x: nx, z: nz }; }
    geos.forEach((L, i) => { const m = new T.Mesh(merge(L), facs[i]); m.castShadow = E.q > 0; m.receiveShadow = true; G.add(m); });
    G.add(new T.Mesh(merge(edges.c), glow('#22d3ee', 1.7)), new T.Mesh(merge(edges.v), glow('#a46cff', 1.9)), new T.Mesh(merge(edges.p), glow('#ff3d8b', 1.7)));

    // Neo Plaza: Wasserring, Holo-Globus
    { const ring = new T.Mesh(new T.RingGeometry(8, 20, 72, 1), M('#2b3350', { roughness: .18, metalness: .7 })); ring.rotation.x = -Math.PI / 2; ring.position.set(CX, .03, CZ); ring.receiveShadow = true; G.add(ring);
      const rim = []; for (const r of [8, 20]) rim.push(at(new T.TorusGeometry(r, .09, 6, 72), CX, .08, CZ, 0)); rim.forEach(g => { g.translate(-CX, -.08, -CZ); g.rotateX(Math.PI / 2); g.translate(CX, .08, CZ); }); G.add(new T.Mesh(merge(rim), glow('#22d3ee', 2)));
      const ped = new T.Mesh(new T.CylinderGeometry(4.4, 5.6, 1.1, 36), M('#10131f', { metalness: .8 })); ped.position.set(CX, .55, CZ); G.add(ped); col(a, CX, CZ, 9, 9, 13);
      const globe = new T.Group(); globe.position.set(CX, 7.6, CZ); G.add(globe);
      const map = E.canvasTex(1024, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#7ff'; let s = 5; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let k = 0; k < 15; k++) { const bx = r() * w, by = h * (.22 + r() * .56), R = 40 + r() * 80; for (let i = 0; i < 260; i++) { const q = r() * 6.28, d = Math.sqrt(r()) * R; g.fillRect((bx + Math.cos(q) * d * 1.5) & ~7, (by + Math.sin(q) * d * .8) & ~7, 5, 5); } } });
      const gm = new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false, color: new T.Color(1.3, 1.7, 2) });
      globe.add(new T.Mesh(new T.SphereGeometry(4.2, 40, 24), gm), new T.Mesh(new T.IcosahedronGeometry(4.25, 2), new T.MeshBasicMaterial({ color: new T.Color(.25, .8, 1.1), wireframe: true, transparent: true, opacity: .22, toneMapped: false })));
      const orb = new T.Mesh(new T.TorusGeometry(5.6, .06, 6, 80), glow('#ff3d8b', 2.4)); orb.rotation.x = 1.2; globe.add(orb); const cone = new T.Mesh(new T.CylinderGeometry(4, 1.2, 3.4, 32, 1, true), new T.MeshBasicMaterial({ color: '#2ad8ff', transparent: true, opacity: .14, side: T.DoubleSide, depthWrite: false, toneMapped: false })); cone.position.set(CX, 2.6, CZ); G.add(cone);
      a.updates.push((dt, t) => { if (!G.visible) return; globe.rotation.y = t * .25; orb.rotation.z = t * .8; a.future.rings.forEach((r, i) => { r.position.y += Math.sin(t * .8 + i) * dt * .5; r.rotation.z = t * (i % 2 ? .3 : -.3); }); }); }

    // Eingangstor und Schilder
    const sign = (x, y, z, ry, txt, c, w, h) => { const s = E.neonSign(txt, c, null, w || 5, h || 1.1); s.position.set(x, y, z); s.rotation.y = ry; D2.add(s); return s; };
    { const bar = E.box(16, .5, .6, M('#10131f', { metalness: .8 })); bar.position.set(-82, 8.2, -99); D2.add(bar); for (const x of [-89.6, -74.4]) { const p = E.box(.7, 8.2, .7, M('#10131f', { metalness: .8 })); p.position.set(x, 4.1, -99); D2.add(p); col(a, x, -99, .8, .8, 8.5); }
      const s = E.neonSign('NEO CITY', '#22d3ee', null, 11, 2.6); s.position.set(-82, 9.8, -98.6); D2.add(s); }
    { const s = E.neonSign('🚀 Neo City geradeaus', '#22d3ee', null, 4.6, .9); s.position.set(-75.6, 3.4, -40.4); a.group.add(s); }

    // Skyport: Landeplätze mit fliegenden Autos
    const padM = M('#1a1f30', { metalness: .6, roughness: .3 }), padR = []; let pi = 0;
    a.cars = a.cars || [];
    for (const [x, z, kind, c] of [[-206, -186, 'comet', '#ff3d8b'], [-206, -200, 'manta', '#22d3ee'], [-206, -214, 'atlas', '#ffd45a'], [-190, -186, 'manta', '#a46cff'], [-190, -214, 'comet', '#2fd3a0'], [-30, 37.4, 'comet', '#ff3d8b']]) {
      const home = x < -100, y = .06;
      if (home) { const p = new T.Mesh(new T.CylinderGeometry(4, 4.2, .1, 28), padM); p.position.set(x, .05, z); p.receiveShadow = true; D2.add(p); padR.push(at(new T.TorusGeometry(3.8, .07, 6, 48).rotateX(Math.PI / 2), x, .13, z)); pi++; }
      const m = flyCar(kind, c), ry = home ? Math.PI / 2 : Math.PI / 2; m.position.set(x, y, z); m.rotation.y = ry; a.group.add(m);
      a.cars.push({ m, kind, color: c, pos: m.position, ry, v: 0, vy: 0, fly: true, spec: MODELS[kind], home: { x, z, ry } });
    }
    D2.add(new T.Mesh(merge(padR), glow('#ffd45a', 2))); sign(-198, 5.6, -178.6, Math.PI, 'SKYPORT', '#ffd45a', 7, 1.7); sign(-198, 5.6, -178.4, 0, 'SKYPORT', '#ffd45a', 7, 1.7);
    for (const x of [-202.5, -193.5]) { const p = E.box(.35, 5, .35, padM); p.position.set(x, 2.5, -178.5); D2.add(p); col(a, x, -178.5, .5, .5, 7); }
    // Skyring-Start
    { const r = new T.Mesh(new T.TorusGeometry(1.7, .13, 10, 40), glow('#2fd3a0', 2.4)); r.position.set(-190, 2, -200); D2.add(r); a.inter.push({ x: -190, z: -200, r: 2.6, kind: 'skyring', label: '🏁 Skyring-Rennen: Regeln & Bestzeit' }); }

    // Neonmarkt: Stände mit Nudeln, Getränken und Ausrüstung
    const stall = (x, z, ry, txt, c, it) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; D2.add(g); const b = E.box(4.4, 1.1, 1.2, M('#171b2b')); b.position.y = .55; g.add(b); const bk = E.box(4.4, 3, .2, M('#232942')); bk.position.set(0, 1.5, -1.5); g.add(bk); const rf = E.box(4.8, .14, 3.2, M(c, { roughness: .35 })); rf.position.set(0, 3, -.3); rf.rotation.x = .08; g.add(rf); const l = E.box(4.8, .07, .07, glow(c, 2.4)); l.position.set(0, 2.86, 1.3); g.add(l); const s = E.neonSign(txt, c, null, 4, .95); s.position.set(0, 3.7, .9); g.add(s); col(a, x, z, 4.6, 4, 4); if (it) a.inter.push(Object.assign({ x: x + Math.sin(ry) * 2.8, z: z + Math.cos(ry) * 2.8, r: 2 }, it)); };
    stall(-198, -124, 0, 'Nudel-Nova', '#ff7a3a', { kind: 'snackShop', title: '🍜 Nudel-Nova', kinds: ['hotdog', 'nachos', 'drink'], label: '🍜 Snacks am Neonmarkt' });
    stall(-208, -124, 0, 'Plasma & Co', '#2fd3a0', { kind: 'gunshop', label: '🔫 Plasma & Co: Ausrüstung' });
    stall(-198, -156, Math.PI, 'Chrom-Kaffee', '#ffd45a', { kind: 'snackShop', title: '☕ Chrom-Kaffee', kinds: ['drink', 'icecream', 'crepe'], label: '☕ Drinks im Chrom-Kaffee' });
    // Holo-Tafeln der Sender (wechseln durch)
    { const L = C.D.STATIONS, cv = document.createElement('canvas'); cv.width = 512; cv.height = 288; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; const m = new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: .93, side: T.DoubleSide, toneMapped: false }); let k = -1, nx = 0;
      const draw = () => { k = (k + 1) % L.length; const st = L[k], g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 512, 288); gr.addColorStop(0, st.color); gr.addColorStop(1, '#140a3a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288); g.fillStyle = 'rgba(5,6,20,.45)'; g.fillRect(0, 170, 512, 118); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = E.font(54, 900); g.fillText(st.name, 256, 120, 480); g.font = E.font(26, 600); g.fillText(st.desc, 256, 222, 480); for (let y = 0; y < 288; y += 4) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(0, y, 512, 1); } tx.needsUpdate = true; };
      for (const [x, y, z, ry, w] of [[-219.3, 17, -154, Math.PI / 2, 18], [-155, 24, -207.8, 0, 12.5], [-116, 30, -203.8, 0, 14], [-181, 18, -118.8, 0, 9]]) { const p = new T.Mesh(new T.PlaneGeometry(w, w * .5625), m); p.position.set(x, y, z); p.rotation.y = ry; D2.add(p); }
      a.updates.push((dt, t) => { if (D2.visible && t > nx) { nx = t + 6; draw(); } }); }

    // Schwebebahn auf Stelzen rund um die Stadt
    { const y = 13, pts = [[-240, -110], [-100, -110], [-100, -230], [-240, -230]].map(p => new T.Vector3(p[0], y, p[1])), cv = new T.CatmullRomCurve3(pts, true, 'catmullrom', .12);
      const rail = new T.Mesh(new T.TubeGeometry(cv, 120, .28, 6, true), M('#39415e', { metalness: .8 })); D2.add(rail); const pil = []; for (let i = 0; i < 24; i++) { const p = cv.getPointAt(i / 24); pil.push(at(new T.CylinderGeometry(.25, .4, y, 8), p.x + (Math.abs(p.x + 240) < 9 ? -5.6 : Math.abs(p.x + 100) < 9 ? 5.6 : 0), y / 2, p.z + (Math.abs(p.z + 110) < 5 ? 5.6 : Math.abs(p.z + 230) < 5 ? -5.6 : 0))); } D2.add(new T.Mesh(merge(pil), M('#2a3048')));
      const cab = []; for (let i = 0; i < 4; i++) { const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(2.4, 2.4, 7), M('#e8edf8', { metalness: .5, roughness: .25 })); b.position.y = 1.7; const w = new T.Mesh(new T.BoxGeometry(2.46, .9, 6.3), glow('#9fe8ff', 1.1)); w.position.y = 2; const l = new T.Mesh(new T.BoxGeometry(2.5, .1, 7.05), glow('#ff3d8b', 2)); l.position.y = .8; g.add(b, w, l); D2.add(g); cab.push(g); }
      const LEN = cv.getLength(); a.updates.push((dt, t) => { if (!D2.visible) return; cab.forEach((g, i) => { const u = ((t * 14 - i * 7.6) / LEN % 1 + 1) % 1, p = cv.getPointAt(u), q = cv.getPointAt((u + .004) % 1); g.position.copy(p); g.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); }); }); }

    // Luftverkehr in drei Höhen
    { const n = [8, 14, 20][E.q], cars = []; for (let i = 0; i < n; i++) { const m = flyCar(['comet', 'manta', 'atlas'][i % 3], ['#ff3d8b', '#22d3ee', '#ffd45a', '#a46cff', '#e8edf8', '#2fd3a0'][i % 6]); m.traverse(o => { o.castShadow = false; }); D2.add(m); cars.push({ m, y: 19 + (i % 3) * 7, r: 0, u: i / n, dir: i % 2 ? 1 : -1, k: i % 3 }); }
      const LN = [[-100, -110, -240, -230], [-88, -98, -252, -242], [-170, -110, -100, -170]];
      a.updates.push((dt, t) => { if (!D2.visible) return; for (const c of cars) { const [x0, z0, x1, z1] = LN[c.k], w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), P = 2 * (w + d); c.u = (c.u + dt * 15 * c.dir / P + 1) % 1; let s = c.u * P, x, z, ry; const sx = Math.sign(x1 - x0), sz = Math.sign(z1 - z0);
        if (s < w) { x = x0 + sx * s; z = z0; ry = Math.atan2(sx, 0); } else if ((s -= w) < d) { x = x1; z = z0 + sz * s; ry = Math.atan2(0, sz); } else if ((s -= d) < w) { x = x1 - sx * s; z = z1; ry = Math.atan2(-sx, 0); } else { s -= w; x = x0; z = z1 - sz * s; ry = Math.atan2(0, -sz); }
        if (c.dir < 0) ry += Math.PI; c.m.position.set(x, c.y + Math.sin(t + c.u * 40) * .4, z); let dr = ry - c.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); c.r += dr * Math.min(1, dt * 4); c.m.rotation.y = c.r; c.m.rotation.z = -dr * .3; } }); a.future.traffic = cars; }

    // Straßenlampen (Leuchtstäbe) und Bäume mit Licht
    { const st = [], to = []; for (const [x, z] of [[-90, -112], [-110, -103.6], [-140, -103.6], [-200, -103.6], [-176.6, -140], [-163.4, -140], [-176.6, -200], [-163.4, -200], [-200, -163.6], [-140, -163.6], [-140, -176.4], [-200, -176.4], [-88.6, -46], [-75.6, -64], [-88.6, -92]]) { st.push(at(new T.CylinderGeometry(.07, .12, 4.6, 8), x, 2.3, z)); to.push(at(new T.SphereGeometry(.24, 12, 8), x, 4.7, z)); } D2.add(new T.Mesh(merge(st), M('#1c2133')), new T.Mesh(merge(to), glow('#bfefff', 2.2)));
      for (const [x, z] of [[CX - 14, CZ - 14], [CX + 14, CZ - 14], [CX - 14, CZ + 14], [CX + 14, CZ + 14], [-212, -140], [-186, -140]]) { const t = E.tree(5.4); t.position.set(x, 0, z); D2.add(t); col(a, x, z, .8, .8, 5); }
      const lights = [[CX, 9, CZ, '#4adfff'], [-198, 7, -198, '#ffd45a'], [-135, 8, -186, '#b48aff']].slice(0, E.q ? 3 : 1); for (const [x, y, z, c] of lights) { const p = new T.PointLight(c, 0, 48, 1.6); p.position.set(x, y, z); p.userData.max = 3; D2.add(p); a.lamps.push(p); } }

    // Nordstraße: Polizeiwache, Klinik, Lack & Weg
    const house = (x, z, w, d, h, c, txt, sc) => { const b = E.box(w, h, d, M(c, { roughness: .6, metalness: .15 })); b.position.set(x, h / 2, z); a.group.add(b); col(a, x, z, w, d, h); const win = []; for (let y = 2.2; y < h - 1; y += 3) for (let k = -d / 2 + 2; k < d / 2 - 1; k += 3) win.push(at(new T.BoxGeometry(.08, 1.4, 2), x + w / 2 + .02, y + 2.6 < 5.5 ? y + 3 : y, z + k)); a.group.add(new T.Mesh(merge(win), glow('#cfe6ff', .8))); const dr = E.box(.12, 3, 3.4, M('#0d1428', { metalness: .9, roughness: .1 })); dr.position.set(x + w / 2 + .05, 1.5, z); a.group.add(dr); const s = E.neonSign(txt, sc, null, 7, 1.6); s.position.set(x + w / 2 + .3, h - 1.1, z); s.rotation.y = Math.PI / 2; a.group.add(s); };
    house(-98, -55, 13, 16, 9, '#33456b', 'POLIZEI', '#4a8dff'); house(-98, -78, 13, 16, 11, '#c9d3dc', 'KLINIK', '#ff5a6a');
    { const g = new T.Group(); g.position.set(CITY.spray.x, 0, CITY.spray.z); a.group.add(g); const m = M('#3a2a4a'); for (const z of [-3, 3]) { const w = E.box(6, 4, .4, m); w.position.set(1, 2, z); g.add(w); col(a, CITY.spray.x + 1, CITY.spray.z + z, 6, .5, 4.6); } const b = E.box(.4, 4, 6.4, m); b.position.set(4, 2, 0); g.add(b); col(a, CITY.spray.x + 4, CITY.spray.z, .5, 6.4, 4.6); const r = E.box(6.6, .4, 6.8, m); r.position.set(1, 4.2, 0); g.add(r); const p = E.box(4.4, .04, 4.6, glow('#2fd3a0', .7)); p.position.set(.6, .03, 0); g.add(p); const s = E.neonSign('Lack & Weg', '#2fd3a0', null, 5.4, 1.2); s.position.set(-2.2, 5.1, 0); s.rotation.y = -Math.PI / 2; g.add(s); }
    // Waffenladen „Eisen-Ede“ in der Innenstadt (nur im Action-Modus nutzbar)
    a.gunSpot = [[-60, 26.2], [-70, 26.2], [58, 26.2], [48, 26.2], [-88, -44]].find(([x, z]) => !a.colliders.some(c => x + 2.6 > c.x0 && x - 2.6 < c.x1 && z + 1.8 > c.z0 && z - 1.8 < c.z1)) || [-88, -44];
    stall(a.gunSpot[0], a.gunSpot[1], 0, 'Eisen-Ede', '#ff7a3a', { kind: 'gunshop', label: '🔫 Eisen-Ede: Ausrüstung kaufen' });

    if (RW.Szene) await RW.Szene.build(a, D2, { glow, M, at, merge, col, sign });

    // Wege für Bewohner
    const add = (x, z) => { a.walk.push([x, z]); a.edges.push([]); return a.walk.length - 1; }, L = (p, q) => { a.edges[p].push(q); a.edges[q].push(p); };
    let near = 0, bd = 1e9; a.walk.forEach((w, i) => { const d = Math.hypot(w[0] + 60, w[1] + 34); if (d < bd) { bd = d; near = i; } });
    const N = [[-74, -37], [-75.6, -60], [-76, -92], [-90, -103], [-130, -102.8], [-163, -117], [-163, -147], [-152, -160], [-150, -178], [-162, -190], [-178, -190], [-190, -178], [-190, -162], [-178, -150], [-177, -117], [-212, -117], [-206, -146], [-182, -206], [-198, -207]].map(p => add(p[0], p[1]));
    L(near, N[0]); for (let i = 1; i < 14; i++) L(N[i - 1], N[i]); L(N[13], N[6]); L(N[13], N[14]); L(N[14], N[15]); L(N[15], N[16]); L(N[14], N[5]); L(N[10], N[17]); L(N[17], N[18]);
    a.extraWalk = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 5, 4].map(i => N[i]).slice(0, [6, 10, 14][E.q]);

    a.zones.push({ id: 'neo', name: 'Neo City', icon: '🌃', hint: 'Skyport, Nullturm, Neonmarkt & Nexus Lounge', station: 'chartradio24', x0: F.x0, z0: F.z0, x1: F.x1 + 6, z1: F.z1 });
    a.bounds.x0 = -256; a.bounds.z0 = -252;
    a.updates.push(tick); a.updates.push(ringTick);
  }
  function tick() {
    const p = C.G.player && C.G.player.pos; if (!p) return;
    const d = Math.hypot(Math.max(F.x0 - p.x, 0, p.x - F.x1), Math.max(F.z0 - p.z, 0, p.z - F.z1)), f = A.future;   // fern: nur die Skyline zeichnen
    const v = d < 130; if (f.detail.visible !== v) f.detail.visible = v;
    // andere Spieler im Flug: Flugauto statt Straßenauto zeigen
    for (const r of RW.Online.list()) if (r.car && r.pos.y > .5 && !r.car.userData.fly) { r.fig.root.remove(r.car); r.car = flyCar('comet'); r.car.userData.fly = true; r.fig.root.add(r.car); }
  }

  // ---------------------------------------------------------------- Fliegen
  const held = { up: false, down: false };   // Handy-Knöpfe
  /** Höhe des höchsten Daches unter der Stelle, auf dem man gerade landen kann */
  function floorAt(a, x, z, y) { let h = a.isleY ? a.isleY(x, z) : 0; for (const c of a.colliders) if (c.h && c.h > h && c.h <= y + .6 && x > c.x0 - .6 && x < c.x1 + .6 && z > c.z0 - .6 && z < c.z1 + .6) h = c.h; return h; }
  let measured = false;
  function measure(a) {   // Gebäude ohne bekannte Höhe einmal von oben vermessen (große Gebäude; kleine gelten als 7 m)
    if (measured) return; measured = true; const rc = new T.Raycaster(), list = []; a.group.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && o.geometry.boundingSphere !== undefined && o !== a.sky) list.push(o); });
    const big = a.colliders.filter(c => c.h == null); const boxes = []; for (const o of list) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (b.max.y > 3 && b.max.y < 90 && b.max.x - b.min.x < 80) boxes.push(b); }
    void rc; for (const c of big) { const x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; let h = 1.2; if (c.x1 - c.x0 < 4 && c.z1 - c.z0 < 4) h = 7; else for (const b of boxes) if (x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z) h = Math.max(h, b.max.y); c.h = h; }
  }
  /** Steuerung im Flugauto: Stick lenkt und beschleunigt, Leertaste/X steigt, C/LT sinkt */
  function fly(dt, mx, mz, mag, boost) {
    const G = C.G, car = G.drive, p = G.player, a = G.area, k = G.keys, i = G.inp; measure(a);
    const up = (k.Space || held.up || i.padUp ? 1 : 0) - (k.KeyC || held.down || i.padDown ? 1 : 0);
    let target = 0, turn = 0;
    if (mag > .08) {
      const yaw = G.cam.yaw, dx = Math.cos(yaw) * mx + Math.sin(yaw) * mz, dz = -Math.sin(yaw) * mx + Math.cos(yaw) * mz; let d = Math.atan2(dx, dz) - car.ry; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > 2.4 && car.v < 4) target = -8 * mag; else { target = car.spec.speed * (boost ? 1.45 : .8) * mag * (1 - Math.min(.6, Math.abs(d) / 3)); turn = Math.max(-1, Math.min(1, d)) * 2.1; car.ry += turn * dt * (car.v < -.5 ? -1 : 1); }
    }
    car.v += (target - car.v) * Math.min(1, dt * 1.5); car.vy = (car.vy || 0) + (up * 13 - (car.vy || 0)) * Math.min(1, dt * 2.6);
    const y0 = car.pos.y - .06; let y = Math.max(0, Math.min(MAXY, y0 + car.vy * dt));
    const ox = car.pos.x, oz = car.pos.z; car.pos.x += Math.sin(car.ry) * car.v * dt; car.pos.z += Math.cos(car.ry) * car.v * dt;
    const bx = car.pos.x, bz = car.pos.z; C.collide(a, car.pos, 1.5, y + .7); if (y < 2) G.carPush(a, car.pos, 1);
    const hit = Math.hypot(bx - car.pos.x, bz - car.pos.z) > .02; if (hit) { const imp = Math.abs(car.v); if (imp > 9) RW.Action.crash(car, imp); car.v *= .35; }
    const fl = floorAt(a, car.pos.x, car.pos.z, y0); if (y <= fl) { y = fl; if (car.vy < -9) RW.Action.crash(car, 10); car.vy = Math.max(0, car.vy); }
    if (y < 1.6) RW.Action.carHits(car, ox, oz);
    car.pos.y = y + .06; car.air = y > .3; const hov = car.air ? Math.sin(G.t * 2.2) * .05 : 0;
    car.m.position.y = y + .06; car.m.rotation.y = car.ry; car.m.rotation.x = -car.vy * .012 + car.v * .004; car.m.rotation.z = -turn * .22 * Math.min(1, Math.abs(car.v) / 12) + hov * .3;
    p.pos.set(car.pos.x, 0, car.pos.z); p.y = y; p.ry = car.ry; p.speed = Math.abs(car.v);
    if (y > 40 && !C.S.flew) { C.S.flew = 1; C.save(); }
    hum(Math.abs(car.v) / 30 + (up ? .3 : 0));
  }
  let ac = null, os = null, gn = null;
  function hum(k) { try { if (!os) { ac = new (root.AudioContext || root.webkitAudioContext)(); os = ac.createOscillator(); os.type = 'triangle'; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; gn = ac.createGain(); gn.gain.value = 0; os.connect(f); f.connect(gn); gn.connect(ac.destination); os.start(); } const v = C.S.amb === false ? 0 : (C.S.vol == null ? .7 : C.S.vol); os.frequency.setTargetAtTime(62 + k * 90, ac.currentTime, .1); gn.gain.setTargetAtTime(k < 0 ? 0 : (.025 + k * .035) * v, ac.currentTime, .1); } catch (e) { /* ohne Ton */ } }
  const hush = () => { if (gn) gn.gain.setTargetAtTime(0, ac.currentTime, .1); };

  // ---------------------------------------------------------------- Ringe: Skyring-Rennen (frei) und Story-Flug
  const COURSE = [[-190, 12, -222], [-150, 26, -228], [-104, 34, -224], [-98, 24, -180], [-108, 18, -152], [-150, 30, -146], [-170, 22, -170], [-190, 40, -160], [-236, 34, -172], [-240, 20, -210], [-206, 9, -222]];
  let race = null;
  function ringGate(p, q) { const g = new T.Mesh(new T.TorusGeometry(4.6, .3, 10, 44), glow('#2fd3a0', 2.4)); g.position.set(p[0], p[1], p[2]); if (q) g.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]); A.group.add(g); return g; }
  function rings(list, done, fail, timed) {
    stopRings(); race = { list, i: 0, t: 0, done, fail, timed, gates: [] };
    const show = () => { race.gates.forEach(g => A.group.remove(g)); race.gates = []; for (let k = race.i; k < Math.min(list.length, race.i + 2); k++) { const g = ringGate(list[k], list[k + 1] || list[k - 1]); if (k > race.i) g.material = glow('#22d3ee', .9); race.gates.push(g); } };
    race.show = show; show();
  }
  function stopRings() { if (!race) return; race.gates.forEach(g => A.group.remove(g)); race = null; }
  function ringTick(dt) {
    if (!race) return; race.t += dt; const car = C.G.drive, q = race.list[race.i];
    if (race.timed && !car) { race.off = (race.off || 0) + dt; if (race.off > 8) { const f = race.fail; stopRings(); C.toast('🏁 Rennen abgebrochen – du bist ausgestiegen'); if (f) f(); return; } } else race.off = 0;
    race.gates[0].scale.setScalar(1 + Math.sin(C.G.t * 5) * .06);
    if (car && Math.hypot(car.pos.x - q[0], car.pos.y + .8 - q[1], car.pos.z - q[2]) < 5.4) { race.i++; C.sfx(620 + race.i * 45); if (race.i >= race.list.length) { const d = race.done, t = race.t; stopRings(); d(t); } else { race.show(); C.toast('💫 Ring ' + race.i + '/' + race.list.length, 900); } }
  }
  function skyring() {
    const b = C.S.skyring;
    RW.Life.choice('🏁 Skyring-Rennen', 'Fliege durch 11 leuchtende Ringe rund um Neo City. Steig vorher in ein Flugauto – die Zeit läuft ab dem Start.' + (b ? ' Deine Bestzeit: ' + b.toFixed(1) + ' s.' : ''), [{ icon: '🚀', label: 'Rennen starten', primary: true, run: () => {
      C.openPanel(null); C.toast('🏁 Steig in ein Flugauto und folge den grünen Ringen!', 4000);
      rings(COURSE, t => { const best = !C.S.skyring || t < C.S.skyring; if (best) C.S.skyring = +t.toFixed(1); const day = C.today(), first = C.S.skyDay !== day; C.S.skyDay = day; C.spark(first ? 25 : 5, 'Skyring in ' + t.toFixed(1) + ' s' + (best ? ' – Bestzeit!' : '')); C.save(); if (RW.Szene) RW.Szene.check(); }, null, true); } }]);
  }

  RW.Future = { init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; }, build, fly, flyCar, floorAt, held, hush, rings, stopRings, CITY, F, MODELS, COURSE, act(it) { if (it.kind === 'skyring') { skyring(); return true; } return false; }, get race() { return race; } };
})(typeof window !== 'undefined' ? window : globalThis);
