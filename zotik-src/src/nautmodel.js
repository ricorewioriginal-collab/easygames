// Nautilux: Schiffsmodell und Bewegung (Gleiter/Segelschiff, U-Boot, Luftschiff, Riss-Form).
// Ein Rumpf, dessen Bauteile sich je nach Umgebung ausklappen: Segel auf dem Wasser, Sehrohr und Tauchtanks unter Wasser,
// Ballonhülle und Flügel in der Luft. Die Übergänge laufen weich (Ausklappen statt Umschalten), dazu Kielwasser,
// Tauchblasen, Gischt beim Eintauchen, Neigung in Kurven und Steigflug.
import * as T from 'three';

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const damp = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt));
let GEO = null;
function geos() {
  if (GEO) return GEO;
  const hullP = [[0, -2.8], [.28, -2.7], [.62, -2.3], [.95, -1.5], [1.14, -.4], [1.16, .6], [.98, 1.5], [.64, 2.15], [.22, 2.55], [0, 2.68]].map(([r, y]) => new T.Vector2(r, y));
  const hull = new T.LatheGeometry(hullP, 22); hull.rotateX(Math.PI / 2);
  const dome = new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  // dreieckiges Segel (Spitze oben), beidseitig sichtbar; Bauch durch Skalieren in z
  const sail = (w, h) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0, 0, w, 0, h, 0], 3)); g.computeVertexNormals(); return g; };
  GEO = {
    hull, dome, sail,
    sph: new T.SphereGeometry(1, 14, 10), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 12), cone: new T.ConeGeometry(1, 1, 12), beam: new T.ConeGeometry(1, 1, 36, 1, true),
    tor: new T.TorusGeometry(1, .07, 6, 24), oct: new T.OctahedronGeometry(1, 0), ring: new T.RingGeometry(.9, 1.3, 28), plane: new T.PlaneGeometry(1, 1),
  };
  return GEO;
}

export function createNautModel({ M, glow, KEEPX, scene }) {
  const g = geos();
  const mesh = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, cast = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = cast; return m; };

  function make() {
    const root = new T.Group(); root.rotation.order = 'YXZ';
    const body = new T.Group(); root.add(body);     // alles, was kippt und schaukelt
    const brass = M(0xe0b25a, { m: .45, r: .32, e: 0x3a2808, ei: .6 }), copper = M(0xa85f34, { m: .45, r: .4 }), dark = M(0x3c3128, { r: .6 }), navy = M(0x23364f, { m: .5, r: .45 });
    const glass = M(0x58c8f0, { e: 0x2090d0, ei: 1.2 }).clone(); glass.transparent = true; glass.opacity = .62;
    const cream = M(0xf1e6c8, { r: .85 }).clone(); cream.side = T.DoubleSide;
    const sailM = M(0xf4ead0, { r: .9, e: 0x2a2418, ei: .25 }).clone(); sailM.side = T.DoubleSide;
    const red = M(0xc8402e, { r: .7 }).clone(); red.side = T.DoubleSide;
    const core = M(0x8af0ff, { e: 0x4ae0ff, ei: 2.2 });

    // Rumpf, Zierringe, Kuppel, Kristallkern
    const hull = mesh(g.hull, brass, 0, .95, 0, 1, 1, 1); body.add(hull);
    for (const [z, r] of [[-1.6, .98], [-.3, 1.16], [1.1, 1.0], [1.9, .72]]) { const t = mesh(g.tor, copper, 0, .95, z, r, r, 1.4, false); body.add(t); }
    body.add(mesh(g.box, navy, 0, .35, .2, .5, .12, 3.4, false));   // dunkler Kielstreifen
    const dome = mesh(g.dome, glass, 0, 1.45, .55, .85, .7, 1.25, false); body.add(dome);
    const crystal = mesh(g.oct, core, 0, 1.4, .55, .3, .42, .3, false); body.add(crystal);
    body.add(glow(0x6ae8ff, 3.4, 0, 1.4, .55, .65));
    // Bug: Scheinwerfer + Bugspitze
    body.add(mesh(g.sph, M(0xfff2c0, { e: 0xffe08a, ei: 1.8 }), 0, .95, 2.62, .22, .22, .22, false)); body.add(glow(0xffe8a0, 2.6, 0, .95, 2.9, .6));
    // Heck: Seiten- und Höhenflosse, Ruder, Propeller im Schutzring
    body.add(mesh(g.box, copper, 0, 1.75, -2.2, .1, 1.1, 1.05));
    const rud = new T.Group(); rud.position.set(0, 1.45, -2.75); rud.add(mesh(g.box, red, 0, .1, -.3, .08, 1.0, .7)); body.add(rud);
    for (const s of [-1, 1]) body.add(mesh(g.box, copper, s * .85, .95, -2.2, 1.0, .08, .8));
    const prop = new T.Group(); prop.position.set(0, .95, -2.95);
    const hub = mesh(g.cone, dark, 0, 0, -.12, .16, .5, .16, false); hub.rotation.x = -Math.PI / 2; prop.add(hub);
    for (let i = 0; i < 4; i++) { const b = mesh(g.box, dark, 0, .55, 0, .17, 1.0, .04, false); const pv = new T.Group(); pv.rotation.z = i * Math.PI / 2; pv.add(b); b.rotation.y = .5; prop.add(pv); }
    const shroud = mesh(g.tor, brass, 0, 0, 0, 1.15, 1.15, 1.5, false); prop.add(shroud); body.add(prop);
    // Seitliche Schwebe-Düsen (leuchten mit der Fahrt)
    const jets = []; for (const s of [-1, 1]) { const arm = mesh(g.box, brass, s * 1.1, .55, -.3, .5, .1, .5); body.add(arm); const j = mesh(g.cyl, dark, s * 1.5, .55, -.3, .26, .8, .26, false); j.rotation.x = Math.PI / 2; body.add(j); const gl = glow(0x6ae8ff, 1.6, s * 1.5, .55, -.8, .7); body.add(gl); jets.push(gl); }

    // --- Form 0: Segel (nur auf dem Wasser ausgeklappt) ---
    const sails = new T.Group(); sails.position.set(0, 1.7, .5); body.add(sails);
    sails.add(mesh(g.cyl, dark, 0, 1.7, 0, .07, 3.4, .07));
    const main = new T.Group(); main.position.set(0, .35, -.05); const mainS = mesh(g.sail(-1.9, 2.9), sailM, 0, 0, 0, 1, 1, 1, false); main.add(mainS);
    sails.add(main); const boom = mesh(g.cyl, dark, 0, .35, -.95, .05, 1.9, .05); boom.rotation.x = Math.PI / 2; sails.add(boom);
    const jib = new T.Group(); jib.position.set(0, .5, .1); const jibS = mesh(g.sail(1.4, 2.5), sailM, 0, 0, 0, 1, 1, 1, false); jib.add(jibS); sails.add(jib);
    const flag = mesh(g.plane, red, .0, 3.55, -.35, .8, .38, 1, false); flag.rotation.y = Math.PI / 2; sails.add(flag);
    // Tragflügel unter dem Rumpf (heben das Schiff bei Tempo aus dem Wasser)
    const foil = new T.Group(); for (const s of [-1, 1]) { const f = mesh(g.box, brass, s * .55, .2, 1.2, .8, .05, .35); f.rotation.z = s * -.3; foil.add(f); } body.add(foil);

    // --- Form 1: U-Boot ---
    const sub = new T.Group(); body.add(sub);
    const peri = new T.Group(); peri.position.set(0, 1.9, -.2); peri.add(mesh(g.cyl, dark, 0, .9, 0, .07, 1.8, .07)); peri.add(mesh(g.box, brass, 0, 1.8, .16, .16, .16, .38)); peri.add(glow(0xaaf0ff, 1.0, 0, 1.8, .38, .9)); sub.add(peri);
    const tanks = []; for (const s of [-1, 1]) { const t = mesh(g.cyl, navy, s * 1.1, .55, .2, .34, 2.6, .34); t.rotation.x = Math.PI / 2; sub.add(t); tanks.push(t); const rg = mesh(g.tor, brass, s * 1.1, .55, .9, .36, .36, 1, false); rg.rotation.y = Math.PI / 2; sub.add(rg); }
    const planes = []; for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 1.0, .9, 1.7); p.add(mesh(g.box, copper, s * .4, 0, 0, .8, .06, .5)); sub.add(p); planes.push(p); }
    const beam = mesh(g.beam, new T.MeshBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), 0, .95, 6.6, 2.6, 7.8, 2.6, false); beam.rotation.x = Math.PI / 2; beam.visible = false; sub.add(beam);
    const ballast = glow(0x6affd8, 1.6, 0, .35, -1.4, .7); sub.add(ballast);

    // --- Form 2: Luftschiff (Ballonhülle, Takelage, Flügel) ---
    const air = new T.Group(); body.add(air);
    const env = new T.Group(); env.position.set(0, 3.7, 0); env.add(mesh(g.sph, cream, 0, 0, 0, 1.5, 1.2, 3.4));
    for (const z of [-2.2, -1.1, 0, 1.1, 2.2]) { const k = Math.sqrt(Math.max(.05, 1 - (z / 3.4) ** 2)); env.add(mesh(g.tor, copper, 0, 0, z, 1.5 * k, 1.2 * k, 1, false)); }
    env.add(mesh(g.box, red, 0, 1.15, -.2, .06, .16, 5.6, false));
    air.add(env);
    const rig = new T.Group(); for (const [x, z] of [[-.9, -1], [.9, -1], [-.9, 1.1], [.9, 1.1]]) { const l = mesh(g.cyl, dark, x * .6, 2.3, z, .025, 2.4, .025, false); l.rotation.z = -x * .22; rig.add(l); } air.add(rig);
    const wings = []; for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(s * 1.0, 1.2, .1); w.add(mesh(g.box, brass, s * 1.5, 0, 0, 3.0, .07, 1.5)); w.add(mesh(g.box, red, s * 2.7, .02, 0, .5, .08, 1.5)); air.add(w); wings.push(w); }
    const tailP = []; for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 1.0, 1.7, -2.4); for (let i = 0; i < 3; i++) { const bl = mesh(g.box, dark, 0, .38, 0, .1, .8, .03, false); const pv = new T.Group(); pv.rotation.z = i * 2.09; pv.add(bl); p.add(pv); } air.add(p); tailP.push(p); }

    // --- Form 3: Riss-Form (kreisende Splitter) ---
    const rf = new T.Group(); body.add(rf); const shards = [];
    for (let k = 0; k < 7; k++) { const a = k * .8976; const o = new T.Group(); o.add(mesh(g.oct, M(0xb06aff, { e: 0xa050ff, ei: 1.7 }), 1.7, 0, 0, .22, .7, .22, false)); o.rotation.y = a; o.position.y = 1.2 + Math.sin(k * 2) * .3; rf.add(o); shards.push(o); }
    rf.add(glow(0xb06aff, 5, 0, 1, 0, .6));

    sails.visible = false; sails.scale.set(1, .001, 1); sub.visible = false; air.visible = false; rf.visible = false;
    const ex = [sails, sub, air, rf];
    root.userData.nm = { body, prop, rud, crystal, jets, sails, main, jib, flag, foil, sub, peri, tanks, planes, beam, ballast, air, env, rig, wings, tailP, rf, shards, k: { sail: 0, peri: 0, env: 0, wing: 0, beam: 0, dive: 0, rf: 0, roll: 0, pitch: 0, foil: 0 }, st: { yaw: 0, y: 0, init: false, swy: 0 } };
    root.userData.nex = ex; root.userData.nspin = prop;
    return root;
  }

  // Schaumring um den Rumpf auf der Wasserfläche
  function makeFoam() {
    const m = new T.Mesh(g.ring, new T.MeshBasicMaterial({ color: 0xeaf8ff, transparent: true, opacity: .0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; m.frustumCulled = false; if (KEEPX) KEEPX.add(m); scene.add(m); return m;
  }

  /* st: { f: Form 0-3, onWater, wl, sub (unter Wasser), spd (Tempo), turn (Drehrate), vy, air, time } */
  function animate(root, s, dt, time) {
    const nm = root.userData.nm; if (!nm) return; const k = nm.k, f = s.f;
    // Teile ausklappen/einfahren (weich)
    const wantSail = f === 0 && s.onWater ? 1 : 0, wantPeri = f === 1 ? 1 : 0, wantEnv = f === 2 ? 1 : 0, wantWing = f === 2 || f === 4 ? 1 : 0, wantRf = f === 3 ? 1 : 0;
    k.sail = damp(k.sail, wantSail, 3.2, dt); k.peri = damp(k.peri, wantPeri, 3.5, dt); k.env = damp(k.env, wantEnv, 2.6, dt); k.wing = damp(k.wing, wantWing, 3, dt); k.rf = damp(k.rf, wantRf, 4, dt);
    k.dive = damp(k.dive, s.sub ? 1 : 0, 3, dt); k.foil = damp(k.foil, f === 0 && s.onWater && s.spd > 9 ? 1 : 0, 2.5, dt);
    nm.sails.visible = k.sail > .02; nm.sails.scale.set(1, Math.max(.001, k.sail), 1);
    nm.sub.visible = f === 1 || k.peri > .02; nm.peri.scale.y = Math.max(.001, k.peri * (s.sub ? .55 : 1)); nm.beam.visible = f === 1 && k.dive > .05; nm.beam.material.opacity = .12 * k.dive;
    nm.air.visible = k.wing > .02 || k.env > .02; nm.env.scale.setScalar(Math.max(.001, k.env)); nm.rig.scale.y = Math.max(.001, k.env); nm.rig.visible = k.env > .05;
    nm.rf.visible = f === 3 || k.rf > .02; nm.rf.scale.setScalar(Math.max(.001, k.rf));
    // Segel: Bauch im Wind, Großbaum folgt der Kurve, Wimpel flattert
    const w = Math.sin(time * 1.7) * .08 + Math.min(.4, s.spd * .03), turn = Math.max(-.7, Math.min(.7, s.turn * .35));
    nm.main.rotation.y = damp(nm.main.rotation.y, .38 - turn * .8, 4, dt); nm.main.scale.z = 1 + w; nm.jib.rotation.y = damp(nm.jib.rotation.y, -.38 + turn * .8, 4, dt); nm.jib.scale.z = 1 + w * .8;
    nm.flag.rotation.y = Math.PI / 2 + Math.sin(time * 9) * .25; nm.flag.rotation.x = Math.sin(time * 7) * .12;
    // Tragflügel / Tauchflossen / Flügel
    nm.foil.scale.set(1, 1, 1); nm.foil.position.y = -.35 + k.foil * .35; nm.foil.visible = k.foil > .02 || f === 0;
    for (const p of nm.planes) p.rotation.x = damp(p.rotation.x, -Math.max(-.7, Math.min(.7, s.vy * .06)), 5, dt);
    const flap = Math.sin(time * 3) * .05 + Math.max(-.35, Math.min(.35, s.vy * .03));
    nm.wings.forEach((wg, i) => { const sd = i ? 1 : -1; wg.rotation.z = (sd * -flap) - sd * (1 - k.wing) * 1.45; wg.scale.x = Math.max(.001, k.wing); });
    for (const p of nm.tailP) { p.visible = k.env > .3; } for (const p of nm.tailP) p.rotation.z += dt * (6 + s.spd * .6);
    nm.env.rotation.z = Math.sin(time * 1.1) * .02; nm.env.position.y = 3.7 + Math.sin(time * 1.6) * .06;
    // Riss-Splitter, Kristall, Düsen, Ruder
    nm.shards.forEach((o, i) => { o.rotation.y += dt * (1.2 + i * .1); o.position.y = 1.2 + Math.sin(time * 2 + i) * .3; });
    nm.crystal.rotation.y += dt * 1.6; nm.crystal.scale.setScalar(.3 * (1 + Math.sin(time * 3) * .07 + Math.min(.4, s.spd * .02)));
    const jp = .6 + Math.min(1.4, s.spd * .09) + Math.sin(time * 14) * .06; for (const j of nm.jets) j.scale.setScalar(1.6 * jp * (s.air || s.onWater ? 1 : .8));
    nm.rud.rotation.y = damp(nm.rud.rotation.y, -turn * .9, 6, dt);
    nm.ballast.material.opacity = .25 + .6 * Math.abs(Math.sin(time * 2)) * k.dive;
    // Lage: Rollen in Kurven, Nicken beim Steigen/Sinken, Wellenschaukeln
    const wave = s.onWater && !s.sub ? Math.sin(time * 2.3) * .035 + Math.sin(time * 1.4 + 1) * .02 : 0;
    k.roll = damp(k.roll, -turn * (s.air ? .75 : .5) + (s.air ? Math.sin(time * 1.3) * .05 : wave), 4, dt);
    k.pitch = damp(k.pitch, -Math.max(-.5, Math.min(.5, s.vy * .045)) + Math.min(.12, s.spd * .006) * (s.onWater ? -1 : 0) + wave * .6, 4, dt);
    nm.body.rotation.z = k.roll; nm.body.rotation.x = k.pitch;
    nm.body.position.y = s.onWater && !s.sub ? Math.sin(time * 3) * .07 : Math.sin(time * 2.2) * .06;
    nm.prop.rotation.z += dt * (8 + s.spd * 1.4);
  }
  return { make, makeFoam, animate };
}
