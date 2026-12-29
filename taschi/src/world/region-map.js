// Builds the 3D representation of a region layout. Construction is split
// into async steps (yielding to the browser between them) so loading a
// region never freezes the page; a progress callback drives the load screen.
import { THREE } from '../engine/three.js';
import { REGIONS } from '../data/regions.js';
import { TYPES } from '../data/types.js';
import { buildTerrain } from '../engine/terrain.js';
import { heightAt, HALF, CELL, CELLS, grassAt } from '../logic/layout.js';
import { buildWalkGrid } from '../logic/walkgrid.js';
import { InstanceField, vegetationGeometry, rockGeometry, tallGrassGeometry, tuftGeometry, flowerGeometry, carpetGeometry, decorGeometry, MATERIALS } from '../engine/vegetation.js';
import { SIZE } from '../logic/layout.js';
import * as BLD from '../engine/buildings.js';
import * as TS from '../engine/townstyle.js';
import { townOf } from '../data/towns.js';
import { Builder, matrix } from '../engine/geometry.js';
import { lookOf, natural } from '../engine/look.js';
import { leafMesh } from '../engine/flora.js';
import { envMaterial, waterMaterial, iceMaterial, lavaMaterial, glowMaterial, foliageMaterial } from '../engine/materials.js';
import { createRng } from '../core/rng.js';
import { distToPolyline } from '../core/noise.js';
import { particleTexture } from '../engine/textures.js';

const frame = () => new Promise(r => requestAnimationFrame(() => r()));

export const SUMMIT_PALETTE = { grass: 0xb8b4d0, grass2: 0x9a98c0, dirt: 0xd8d0e8, rock: 0x8a88a8, sky: [0x2a3a8a, 0xf0c8e8], fog: 0xd8c8e8, water: 0xffffff, roof: 0x3c5fa8, wall: 0xf1eef8, trim: 0xd8b04a, accent: 0xffd27a };

export function paletteFor(r) {
  if (r === 16) return { ...SUMMIT_PALETTE, stone: 0xc8c4d8 };
  const R = { ...REGIONS[r].palette }; for (const k of ['grass', 'grass2', 'dirt', 'rock', 'roof', 'wall', 'trim', 'accent']) R[k] = natural(R[k], k === 'accent' ? 0.8 : 0.64);
  const p = { cobble: townOf(r).cobble, ...R, ...lookOf(r).pal };
  return { ...p, stone: { volcanic: 0x5a5050, snow: 0xb8c4cc, crystal: 0x8a88a0, mesa: 0xc89a6a }[REGIONS[r].biome] || 0xa8a296, leaf: p.leaf, blossom: REGIONS[r].biome === 'grove' ? 0xf7b3cc : 0xf5a9c6 };
}

const HOUSE_STYLE = { valley: 'timber', coast: 'plaster', plains: 'timber', grove: 'plaster', forest: 'timber', cliffs: 'stone', volcanic: 'stone', 'meadow-night': 'plaster', swamp: 'stilts', snow: 'snow', canopy: 'timber', savanna: 'adobe', crystal: 'stone', 'bay-night': 'plaster', mesa: 'adobe', sky: 'dome' };

export async function buildRegionMap(L, { quality, onProgress = () => {}, save }) {
  const r = L.region, pal = paletteFor(r);
  const region = REGIONS[r];
  const look = lookOf(r);
  const root = new THREE.Group(); root.name = 'region:' + r;
  const animators = [], interact = [], dynamic = [];
  const H = (x, z) => heightAt(L, x, z);
  const place = (obj, x, z, yaw = 0, yOff = 0) => { obj.position.set(x, H(x, z) + yOff, z); obj.rotation.y = yaw; root.add(obj); return obj; };
  const typeColor = r === 16 ? 0x3c5fa8 : new THREE.Color(TYPES[region.types[0]].color).getHex();

  onProgress(0.05, 'Gelände formen …');
  await frame();
  const terrain = buildTerrain(L, pal, quality.terrainRes > 1024 ? 'high' : 'medium', !quality.post);
  root.add(terrain);
  const mask = terrain.userData.mask;
  onProgress(0.25, 'Wasser und Wege …');
  await frame();

  // ---------------------------------------------------------------- water
  const surfaces = [];   // Wasseroberflächen (Surfen: Höhe per Strahl)
  for (const w of L.water) {
    if (w.kind === 'lake' || w.kind === 'ice') {
      const geo = new THREE.CircleGeometry(1, 48);
      const mat = w.kind === 'ice' ? iceMaterial(mask) : waterMaterial(w.swamp ? 0x4f7a5a : pal.water, { mask, ...(w.swamp ? { opacity: 0.92, deep: 0x1f3a30 } : {}) });
      const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.scale.set(w.rx + 0.6, w.rz + 0.6, 1);
      m.position.set(w.cx, w.kind === 'ice' ? -0.25 : L.waterLevel, w.cz); m.receiveShadow = true; root.add(m); if (w.kind === 'lake') surfaces.push(m);
    } else if (w.kind === 'river' || w.kind === 'lava') {
      const pts = w.pts, pos = [], idx = [];
      for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i], [nx, nz] = pts[Math.min(pts.length - 1, i + 1)], [px, pz] = pts[Math.max(0, i - 1)];
        const dx = nx - px, dz = nz - pz, len = Math.hypot(dx, dz) || 1, ox = -dz / len * (w.width / 2 + 1.4), oz = dx / len * (w.width / 2 + 1.4);
        const bank = Math.min(H(x + ox * 1.3, z + oz * 1.3), H(x - ox * 1.3, z - oz * 1.3));
        const y = Math.max(bank - 0.45, H(x, z) + 0.6);
        pos.push(x + ox, y, z + oz, x - ox, y, z - oz);
        if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }   // gegen den Uhrzeigersinn von oben: Flussoberfläche zeigt nach oben
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const mat = w.kind === 'lava' ? lavaMaterial() : waterMaterial(pal.water, { mask });
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m); if (w.kind === 'river') surfaces.push(m);
    } else if (w.kind === 'sea' || w.kind === 'bay') {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 1, 1), waterMaterial(pal.water, { opacity: 0.93, mask }));
      m.rotation.x = -Math.PI / 2; m.position.y = L.waterLevel - (w.cliff ? 6 : 0); root.add(m); surfaces.push(m);
    } else if (w.kind === 'clouds') {
      const cm = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: 0xfaf4ff, emissive: 0x6a6080, emissiveIntensity: 0.25 }));
      cm.rotation.x = -Math.PI / 2; cm.position.y = -26; root.add(cm);
      const puffs = new THREE.Group(), pm = new THREE.SpriteMaterial({ map: particleTexture('soft'), color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = 95 + (i % 5) * 18; const s = new THREE.Sprite(pm); s.scale.set(40, 22, 1); s.position.set(Math.cos(a) * d, -14 + (i % 3) * 4, Math.sin(a) * d); puffs.add(s); }
      root.add(puffs);
      animators.push((t) => { puffs.rotation.y = t * 0.01; });
    }
  }
  // waterfall decoration where rivers leave the map edge (cliffs/forest)
  for (const w of L.water.filter(w => w.kind === 'river')) {
    const end = w.pts[w.pts.length - 1];
    if (Math.abs(end[1]) > HALF - 8) {
      const wf = new THREE.Mesh(new THREE.PlaneGeometry(w.width, 12), waterMaterial(0xdff4ff, { opacity: 0.7 }));
      wf.position.set(end[0], H(end[0], end[1] - Math.sign(end[1]) * 8) + 4, end[1] - Math.sign(end[1]) * 3); root.add(wf);
    }
  }

  // ---------------------------------------------------------------- bridges & boardwalks
  for (const br of L.bridges) { const b = BLD.bridge(br.len, br.width); b.rotation.y = br.yaw; b.position.set(br.x, Math.max(H(br.x, br.z), L.waterLevel) - 0.05 + 0.35, br.z); root.add(b); }
  for (const rd of L.roads.filter(r => r.kind === 'boardwalk')) {
    for (let i = 1; i < rd.pts.length; i += 2) {
      const [ax, az] = rd.pts[i - 1], [bx, bz] = rd.pts[Math.min(rd.pts.length - 1, i + 1)];
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, len = Math.hypot(bx - ax, bz - az);
      if (len < 0.5) continue;
      const m = new THREE.Mesh(BLD.boardwalkSegment(len + 0.4, rd.width), envMaterial());
      m.position.set(mx, Math.max(H(mx, mz), L.waterLevel + 0.15), mz); m.rotation.y = Math.atan2(bx - ax, bz - az); m.receiveShadow = true; root.add(m);
    }
  }
  onProgress(0.4, 'Gebäude errichten …');
  await frame();

  // ---------------------------------------------------------------- buildings
  const style = (r !== 16 && townOf(r).house) || HOUSE_STYLE[L.biome] || 'timber';
  let houseVariant = 0;
  for (const b of L.buildings) {
    let obj;
    if (b.kind === 'house') obj = BLD.house(pal, style, houseVariant++);
    else if (b.kind === 'heal') obj = BLD.healCenter(pal);
    else if (b.kind === 'shop') obj = BLD.shop(pal);
    else if (b.kind === 'lab') obj = BLD.lab(pal);
    else if (b.kind === 'arena') obj = BLD.arena(pal, typeColor, TYPES[region.types[0]].icon);
    else if (b.kind === 'pavilion') { obj = TS.venue(b.venue, pal, typeColor); if (obj.userData.animate) animators.push(obj.userData.animate); }
    else if (b.kind === 'station') obj = BLD.station();
    else if (b.kind === 'league') obj = BLD.leagueHall();
    if (!obj) continue;
    place(obj, b.x, b.z, b.yaw);
    if (b.enter) interact.push({ id: 'door:' + b.id, kind: 'door', x: b.door.x, z: b.door.z, r: 1.9, label: b.label, target: b.enter, building: b, prompt: 'Betreten' });
    if (b.kind === 'house' && !b.enter) interact.push({ id: 'knock:' + b.id, kind: 'knock', x: b.door.x, z: b.door.z, r: 1.6, label: b.label, prompt: 'Klopfen' });
    if (b.kind === 'pavilion') interact.push({ id: 'champion', kind: 'champion', x: b.x, z: b.z, r: 3.5, label: region?.champion?.name, prompt: 'Champion' });
  }
  if (r !== 16) arenaArmory(root, L, H, r);
  if (L.dome) {
    const d = BLD.glassDome(L.dome.r);
    place(d, L.dome.x, L.dome.z, L.dome.yaw, 0.05);
    const pod = BLD.podium();
    place(pod, L.dome.podium.x, L.dome.podium.z, L.dome.yaw, 0.25);
    const balls = [];
    ['glutzahn', 'plaetscher', 'samenling'].forEach((id, i) => {
      const ball = BLD.ballModel([0xf1845b, 0x64b7e4, 0x79be88][i], 0.26);
      const lx = (i - 1) * 0.8;
      const wx = L.dome.podium.x + Math.cos(L.dome.yaw) * lx, wz = L.dome.podium.z - Math.sin(L.dome.yaw) * lx;
      ball.position.set(wx, H(L.dome.podium.x, L.dome.podium.z) + 1.35, wz);
      ball.rotation.y = L.dome.yaw;
      root.add(ball); balls.push(ball);
      // interaction points fan out around the podium so each ball has its own spot
      const fa = L.dome.yaw + (i - 1) * 0.75;
      interact.push({ id: 'starter:' + i, kind: 'starter', idx: i, species: id, x: L.dome.podium.x + Math.sin(fa) * 2.3, z: L.dome.podium.z + Math.cos(fa) * 2.3, r: 0.9, label: ['Roter', 'Blauer', 'Grüner'][i] + ' Taschi-Kapsel', prompt: 'Untersuchen' });
    });
    dynamic.push({ kind: 'starterBalls', balls });
    animators.push((t) => balls.forEach((b, i) => { b.visible = !(save?.flags?.starterChosen && save.flags.starter === ['glutzahn', 'plaetscher', 'samenling'][i]); b.position.y = H(L.dome.podium.x, L.dome.podium.z) + 1.35 + Math.sin(t * 2 + i) * 0.04; }));
  }
  onProgress(0.55, 'Stadt gestalten …');
  await frame();

  // ---------------------------------------------------------------- town props
  if (L.plaza && r !== 16) {
    const town = townOf(r);
    const centre = place(TS.centrepiece(town.centre, pal, BLD.fountain), L.plaza.x, L.plaza.z);
    if (centre.userData.animate) animators.push(centre.userData.animate);
    interact.push({ id: 'fountain', kind: 'look', x: L.plaza.x, z: L.plaza.z, r: 4.2, label: town.centreName, text: (town.centre === 'fountain' ? 'Das Wasser des Brunnens glitzert im Licht.' : town.centreName + ' – das Wahrzeichen von ' + region.town + '.') + ' Eine Inschrift: „' + region.town + ' – gegründet von Menschen und Taschis.“' });
    const benches = new Builder(), lampB = new Builder(), lampGlow = new Builder();
    const lamp = TS.townLamp(town.lamp, BLD.streetLamp);
    let decorIdx = 0;
    // positions come from L.props (addProps in layout.js), which also makes them solid
    for (const p of L.props) {
      const x = p.x, z = p.z, a = p.a;
      if (p.kind === 'lamp') { lampB.add(lamp.geo.clone(), null, matrix(x, H(x, z), z)); lampGlow.add(lamp.glow.clone(), null, matrix(x, H(x, z), z)); }
      else if (p.kind === 'bench') benches.add(BLD.bench(), null, matrix(x, H(x, z), z, 0, -a + Math.PI / 2 + Math.PI, 0));
      else if (p.kind === 'flowerbed') TS.townDecor(town.decor, decorIdx++, benches, lampGlow, x, H(x, z), z, a);
    }
    // Wimpelketten zwischen benachbarten Laternen
    if (town.bunting) {
      const lamps = L.props.filter(p => p.kind === 'lamp');
      lamps.forEach((p, i) => { const q = lamps[(i + 1) % lamps.length]; TS.bunting(benches, town.bunting, p.x, H(p.x, p.z) + 3.3, p.z, q.x, H(q.x, q.z) + 3.3, q.z, 0.9); });
    }
    const bm = new THREE.Mesh(benches.build(), envMaterial()); bm.castShadow = true; bm.receiveShadow = true; root.add(bm);
    if (benches.leaves) root.add(leafMesh(benches.leaves));
    const lm = new THREE.Mesh(lampB.build(), envMaterial()); lm.castShadow = true; root.add(lm);
    root.add(new THREE.Mesh(lampGlow.build(), BLD.windowMaterial));
  }
  for (const s of L.signs) { const sp = BLD.signpost(s.text); place(sp, s.x, s.z, Math.atan2(-s.x, 16 - s.z)); interact.push({ id: 'sign:' + s.text, kind: s.hint ? 'pzhint' : 'look', x: s.x, z: s.z, r: 1.6, label: s.hint ? 'Hinweistafel' : 'Wegweiser', text: s.text, prompt: s.hint ? 'Tipp lesen' : 'Lesen' }); }
  for (const g of L.gates) {
    const gt = BLD.gate(pal, g.label, true);
    place(gt, g.x, g.z, g.yaw);
    interact.push({ id: 'gate:' + g.id, kind: 'gate', x: g.x, z: g.z + (g.id === 'south' ? -2 : 2), r: 3.4, label: g.label, to: g.to, gate: g.id, prompt: 'Reisen' });
    const barrier = new THREE.Group();
    const bb = new Builder();
    for (let i = -3; i <= 3; i++) bb.box(0.16, 4.6, 0.16, 0x5a4636, i * 0.9, 2.3, 0);
    bb.box(6.4, 0.2, 0.2, 0x5a4636, 0, 3.8, 0); bb.box(6.4, 0.2, 0.2, 0x5a4636, 0, 1.2, 0);
    barrier.add(new THREE.Mesh(bb.build(), envMaterial()));
    place(barrier, g.x, g.z, g.yaw);
    dynamic.push({ kind: 'gateBarrier', gate: g.id, mesh: barrier, to: g.to });
  }

  // landmark
  if (L.landmark) {
    const lm = BLD.landmark(L.landmark.kind, pal);
    const yOff = L.landmark.kind === 'volcano' ? 0 : 0;
    place(lm, L.landmark.x, L.landmark.z, Math.atan2(-L.landmark.x, 16 - L.landmark.z), yOff);
    if (L.landmark.kind === 'volcano') lm.position.y = 0;
    if (lm.userData.animate) animators.push(lm.userData.animate);
    interact.push({ id: 'landmark', kind: 'landmark', x: L.landmark.x, z: L.landmark.z, r: landmarkReach(L.landmark.kind), label: L.landmark.name, prompt: 'Ansehen' });
  }
  // chest, items
  if (L.chest) {
    const opened = !!save?.chests?.['region:' + r];
    const ch = BLD.chestModel(opened);
    place(ch, L.chest.x, L.chest.z, Math.atan2(-L.chest.x, 10 - L.chest.z));
    interact.push({ id: 'chest', kind: 'chest', x: L.chest.x, z: L.chest.z, r: 1.8, label: 'Truhe', prompt: 'Öffnen', mesh: ch });
  }
  // Aussichtspunkt: Holzplattform mit Fernrohr und Wimpel in der Gebietsfarbe
  if (L.vista) {
    const v = new Builder(), brass = 0xd8a84a;
    v.cyl(1.5, 1.6, 0.16, 0x9a744c, 0, 0.06, 0, 16); for (let i = -4; i <= 4; i++) v.box(0.03, 0.02, 2.9 * Math.sqrt(1 - (i / 5) ** 2), 0x7a5a3a, i * 0.3, 0.15, 0);
    for (let k = 0; k < 3; k++) { const a = k * 2.094; v.add(new THREE.CylinderGeometry(0.035, 0.045, 1.25, 6), 0x5a4030, matrix(Math.cos(a) * 0.24, 0.72, Math.sin(a) * 0.24, -Math.sin(a) * 0.38, 0, Math.cos(a) * 0.38)); }
    v.sphere(0.1, brass, 0, 1.3, 0, 1, 1, 1, 10);
    for (const [r0, r1, l, z, c] of [[0.13, 0.15, 0.5, 0.36, 0x3a5a7a], [0.1, 0.12, 0.42, -0.04, brass], [0.07, 0.09, 0.34, -0.38, 0x3a5a7a], [0.165, 0.165, 0.06, 0.62, brass], [0.1, 0.075, 0.07, -0.57, brass]]) v.add(new THREE.CylinderGeometry(r1, r0, l, 14), c, matrix(0, 1.42 + z * 0.12, z, Math.PI / 2 - 0.12, 0, 0));
    v.cyl(0.04, 0.05, 3, 0x7a5a3a, -1.25, 1.5, -0.5, 7); v.sphere(0.08, brass, -1.25, 3.04, -0.5, 1, 1, 1, 8);
    const vm = new THREE.Mesh(v.build(), envMaterial()); vm.castShadow = true; vm.receiveShadow = true;
    const G = new THREE.Group(); G.add(vm);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5, 8, 1).translate(0.48, 0, 0), new THREE.MeshLambertMaterial({ color: typeColor, side: THREE.DoubleSide })); flag.position.set(-1.22, 2.7, -0.5); flag.castShadow = true; G.add(flag);
    const fp = flag.geometry.attributes.position, fx = Array.from({ length: fp.count }, (_, i) => fp.getX(i));
    animators.push((t) => { for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(t * 5 - fx[i] * 5) * 0.11 * fx[i]); fp.needsUpdate = true; });
    place(G, L.vista.x, L.vista.z, L.vista.ry);
    interact.push({ id: 'vista', kind: 'vista', x: L.vista.x, z: L.vista.z, r: 2.3, label: 'Fernrohr', prompt: 'Aussicht' });
  }
  // Sternennest: Kristallkranz mit Lichtsäule (Raid)
  if (L.nest) {
    const nb = new Builder();
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, hgt = 0.9 + (k % 3) * 0.45; nb.add(new THREE.OctahedronGeometry(0.42, 0), 0xb58cff, matrix(Math.cos(a) * 1.25, hgt * 0.5, Math.sin(a) * 1.25, 0.25 * Math.sin(a), a, 0.25 * Math.cos(a), 0.55, hgt * 1.6, 0.55)); }
    nb.add(new THREE.CylinderGeometry(1.5, 1.7, 0.18, 18), 0x6a5a8a, matrix(0, 0.05, 0));
    const nest = new THREE.Group(); nest.add(new THREE.Mesh(nb.build(), envMaterial()));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 9, 14, 1, true), glowMaterial(0xd8b8ff, 0.32)); beam.position.y = 4.4; nest.add(beam);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), glowMaterial(0xfff0ff, 0.9)); core.position.y = 0.9; nest.add(core);
    place(nest, L.nest.x, L.nest.z);
    animators.push((t) => { beam.rotation.y = t * 0.6; core.scale.setScalar(1 + Math.sin(t * 3) * 0.12); });
    interact.push({ id: 'nest', kind: 'raid', x: L.nest.x, z: L.nest.z, r: 2.6, label: 'Sternennest', prompt: 'Raid' });
  }
  const sparkleMat = new THREE.SpriteMaterial({ map: particleTexture('star'), color: 0xfff2a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const it of L.items) {
    const s = new THREE.Sprite(sparkleMat); s.scale.set(0.6, 0.6, 1);
    place(s, it.x, it.z, 0, 0.45);
    const entry = { id: 'item:' + it.id, kind: 'item', x: it.x, z: it.z, r: 1.4, label: it.quest ? it.label : 'Glitzern', prompt: 'Aufheben', item: it, mesh: s };
    interact.push(entry);
  }
  animators.push((t) => { sparkleMat.opacity = 0.55 + Math.sin(t * 4) * 0.35; sparkleMat.rotation = t; });

  // obstacle (needs a Taschi ability)
  if (L.obstacle) {
    const o = L.obstacle;
    const ob = new Builder();
    if (o.kind === 'boulder') ob.add(new THREE.DodecahedronGeometry(1.4, 1), pal.rock || 0x8a8a8a, matrix(0, 1.1, 0), { shade: 0.3 });
    else for (let i = 0; i < 9; i++) ob.add(new THREE.ConeGeometry(0.25, 1.6, 5), 0x5a6a3a, matrix(Math.cos(i * 0.7) * 0.9, 0.8, Math.sin(i * 0.7) * 0.9, Math.sin(i) * 0.4, i, Math.cos(i) * 0.4));
    const om = new THREE.Mesh(ob.build(), envMaterial()); om.castShadow = true;
    place(om, o.x, o.z);
    interact.push({ id: 'obstacle', kind: 'obstacle', x: o.x, z: o.z, r: 2.6, label: o.kind === 'boulder' ? 'Großer Felsbrocken' : 'Dorniges Gestrüpp', prompt: 'Untersuchen', obstacle: o, mesh: om });
    const rewardBall = BLD.ballModel(0xf0c040, 0.22);
    place(rewardBall, o.reward.x, o.reward.z, 0, 0.25);
    interact.push({ id: 'gatedItem', kind: 'gatedItem', x: o.reward.x, z: o.reward.z, r: 1.4, label: 'Gegenstand', prompt: 'Aufheben', reward: o.reward, mesh: rewardBall });
  }
  // cave entrance
  if (L.cave) {
    const cb = new Builder();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); cb.add(new THREE.DodecahedronGeometry(1.8 + (i % 3) * 0.4, 0), pal.rock || 0x7a7a7a, matrix(Math.cos(a) * 3.4, Math.sin(a) * 3.6, 0, i, i * 0.7, 0), { shade: 0.3 }); }
    cb.add(new THREE.CircleGeometry(3, 18, 0, Math.PI), 0x0d0d12, matrix(0, 0, 0.6));
    const cm = new THREE.Mesh(cb.build(), envMaterial()); cm.castShadow = true;
    const yaw = Math.atan2(-L.cave.x, -L.cave.z) ;
    place(cm, L.cave.x, L.cave.z, yaw);
    interact.push({ id: 'cave', kind: 'door', target: 'cave', x: L.cave.x + Math.sin(yaw) * 2.5, z: L.cave.z + Math.cos(yaw) * 2.5, r: 2.4, label: L.cave.name, prompt: 'Betreten' });
  }
  // legend shrine
  if (L.legend) {
    const sm = new THREE.Mesh(BLD.shrineStone(0xd8d0f0), envMaterial()); sm.castShadow = true;
    place(sm, L.legend.x, L.legend.z);
    interact.push({ id: 'legend', kind: 'legend', x: L.legend.x, z: L.legend.z + 1, r: 3.2, label: 'Uralter Schrein', prompt: 'Untersuchen' });
  }
  // guild camp
  if (L.guild) {
    const camp = new THREE.Group();
    const balloon = BLD.guildBalloon(); balloon.position.set(0, 0, -4); camp.add(balloon);
    // the balloon flies off when the guild is driven out; keep it gone later
    balloon.visible = save?.guild?.[region.guild] !== 'done';
    const tb = new Builder();
    const tg = BLD.tent(); tb.add(tg, null, matrix(-5, 0, 2)); tb.add(BLD.tent(0xf0974f), null, matrix(5, 0, 1, 0, 0.6, 0));
    const cages = [];
    for (let i = 0; i < 3; i++) { tb.add(BLD.cage(), null, matrix(-3 + i * 3, 0, 5.5)); cages.push([-3 + i * 3, 5.5]); }
    for (let i = 0; i < 4; i++) tb.box(0.9, 0.9, 0.9, 0x6a4a3a, 6 + (i % 2) * 1.1, 0.45 + Math.floor(i / 2) * 0.9, -2 - (i % 2) * 0.3, i * 0.3);
    const tm = new THREE.Mesh(tb.build(), envMaterial({ side: THREE.DoubleSide })); tm.castShadow = true; camp.add(tm);
    const dev = BLD.captureDevice(); dev.position.set(-6, 0, -3); camp.add(dev);
    place(camp, L.guild.x, L.guild.z);
    const bl = balloon.userData.balloon;
    animators.push((t) => { bl.position.y = Math.sin(t * 0.8) * 0.3; bl.rotation.y = Math.sin(t * 0.3) * 0.1; bl.userData.flame.scale.setScalar(0.8 + Math.random() * 0.4); dev.userData.light.material.opacity = 0.5 + Math.sin(t * 6) * 0.4; });
    dynamic.push({ kind: 'guildCamp', group: camp, cages, device: dev });
    interact.push({ id: 'guild', kind: 'guild', x: L.guild.x, z: L.guild.z + 2, r: 7, label: 'Schattengilde', prompt: 'Eingreifen', site: region.guild });
  }
  if (r === 16) {
    const lm = root.children.find(c => c.userData.core);
    void lm;
    interact.push({ id: 'summitHeal', kind: 'heal', x: L.healStation.x, z: L.healStation.z, r: 2.2, label: 'Heilquelle', prompt: 'Heilen' });
    const hs = new THREE.Mesh(BLD.shrineStone(0xffd27a), envMaterial()); place(hs, L.healStation.x, L.healStation.z);
    interact.push({ id: 'summitMachine', kind: 'guild', x: 0, z: -12, r: 7, label: 'Vargas Maschine', prompt: 'Eingreifen', site: 7 });
  }
  onProgress(0.7, 'Pflanzen wachsen lassen …');
  await frame();

  // ---------------------------------------------------------------- vegetation (instanced)
  const field = new InstanceField({ chunk: 40, lodDistance: quality.lodDistance, drawDistance: quality.drawDistance });
  const rng = createRng('veg:' + r);
  const types = new Set();
  const densityKeep = quality.vegetation;
  for (const t of L.trees) { t.hidden = rng.next() > densityKeep && t.type !== 'giant'; if (t.hidden) continue; const tint = new THREE.Color(1, 1, 1).offsetHSL((rng.next() - 0.5) * 0.04, 0, (rng.next() - 0.5) * 0.14).getHex(); field.add(t.type, t.x, t.y - 0.1, t.z, t.s, t.ry, tint); types.add(t.type); }
  for (const b of L.bushes) { if (rng.next() > densityKeep) continue; field.add('bush', b.x, b.y - 0.05, b.z, b.s, b.ry, new THREE.Color(1, 1, 1).offsetHSL(0, 0, (rng.next() - 0.5) * 0.15).getHex()); types.add('bush'); }
  for (const k of L.rocks) { field.add('rock_' + k.kind, k.x, k.y - 0.15, k.z, k.s, k.ry, new THREE.Color(1, 1, 1).offsetHSL(0, 0, (rng.next() - 0.5) * 0.15).getHex()); types.add('rock_' + k.kind); }
  // tall grass patches
  // meadows: clumps only where grassAt() says so, so the visible grass and the
  // encounter zone always match (roads and water stay free). Density follows
  // the quality preset to keep phones fast.
  const grassDensity = 0.62 * Math.max(0.45, quality.vegetation);
  const tint = new THREE.Color();
  for (const g of L.grass) {
    const n = Math.round(Math.PI * g.rx * g.rz * grassDensity * 1.25);
    for (let i = 0; i < n; i++) {
      const x = g.x + (rng.next() - 0.5) * g.w * 1.12, z = g.z + (rng.next() - 0.5) * g.d * 1.12;
      const s = 0.8 + rng.next() * 0.45, ry = rng.next() * 6, l = (rng.next() - 0.5) * 0.12;
      if (grassAt(L, x, z) !== g) continue;
      field.add('tallgrass', x, H(x, z) - 0.05, z, s, ry, tint.setRGB(1, 1, 1).offsetHSL(0, 0, l).getHex());
    }
  }
  types.add('tallgrass');
  // tufts and flowers scattered on open ground
  const tuftCount = Math.round(3600 * quality.tufts * (L.cfg.ground === 'snow' ? 0.2 : 1));
  const flowerCount = Math.round(950 * quality.tufts * L.cfg.flowers);
  const flowerCols = [0xffd75a, 0xf47a8a, 0xffffff, 0xc58af0, 0xff9a5a, 0x7ab8ff];
  const okGround = (x, z) => L.waterDist[0] !== undefined && Math.abs(x) < HALF - 4 && Math.abs(z) < HALF - 4 && !L.roads.some(rd => Math.abs(rd.pts[0][0] - x) < 400 && distToPolyline(x, z, rd.pts) < rd.width / 2 + 0.4) && Math.hypot(x - L.plaza.x, z - L.plaza.z) > L.plaza.r + 0.5;
  for (let i = 0, tries = 0; i < tuftCount && tries < tuftCount * 3; tries++) {
    const x = (rng.next() - 0.5) * 2 * (HALF - 4), z = (rng.next() - 0.5) * 2 * (HALF - 4);
    if (!okGround(x, z) || insideBuilding(L, x, z) || waterNear(L, x, z)) continue;
    field.add('tuft', x, H(x, z), z, 0.8 + rng.next() * 0.8, rng.next() * 6, new THREE.Color(1, 1, 1).offsetHSL(0, 0, (rng.next() - 0.5) * 0.2).getHex()); i++;
  }
  for (let i = 0, tries = 0; i < flowerCount && tries < flowerCount * 3; tries++) {
    const cx = (rng.next() - 0.5) * 2 * (HALF - 8), cz = (rng.next() - 0.5) * 2 * (HALF - 8);
    const col = flowerCols[Math.floor(rng.next() * flowerCols.length)];
    for (let k = 0; k < 6; k++) { const x = cx + (rng.next() - 0.5) * 3, z = cz + (rng.next() - 0.5) * 3; if (!okGround(x, z) || insideBuilding(L, x, z) || waterNear(L, x, z)) continue; field.add('flower', x, H(x, z), z, 0.8 + rng.next() * 0.5, rng.next() * 6, col); i++; }
  }
  types.add('tuft'); types.add('flower');
  // Kleinteile des Gebiets (Muscheln, Pilze, Heuballen, Laternen …), locker gestreut
  for (const [kind, count] of quality.post ? look.decor : look.decor.slice(0, 2)) {
    const n = Math.round(count * Math.max(0.3, quality.tufts)), solo = count < 80;   // große Teile stehen einzeln und abseits der Wege
    for (let i = 0, tries = 0; i < n && tries < n * 6; tries++) {
      const x = (rng.next() - 0.5) * 2 * (HALF - 14), z = (rng.next() - 0.5) * 2 * (HALF - 14);
      if (!okGround(x, z) || insideBuilding(L, x, z) || waterNear(L, x, z)) continue;
      if (solo && (grassAt(L, x, z) || L.roads.some(rd => distToPolyline(x, z, rd.pts) < rd.width / 2 + 1.6) || Math.hypot(x - L.landmark.x, z - L.landmark.z) < 9)) continue;
      field.add('decor_' + kind, x, H(x, z) - 0.02, z, (solo ? 0.9 : 0.85) + rng.next() * 0.55, rng.next() * 6.28, new THREE.Color(1, 1, 1).offsetHSL(0, 0, (rng.next() - 0.5) * 0.1).getHex()); types.add('decor_' + kind); i++;
    }
  }
  const leafPal = { ...pal, leaf: look.leaf, leaf2: look.leaf2, blossom: look.blossom || pal.blossom };
  const geos = {};
  for (const t of types) {
    if (t.startsWith('rock_')) { const g = rockGeometry(t.slice(5), t.slice(5) === 'crystal' ? (pal.accent || 0xbff4ff) : pal.rock, r); geos[t] = { ...g, material: MATERIALS.rock(), castShadow: quality.shadows > 0, receiveShadow: true }; }
    else if (t === 'tallgrass') geos[t] = { high: tallGrassGeometry(new THREE.Color(pal.grass).multiplyScalar(0.8).getHex(), look.tip, look.grass), material: MATERIALS.grass(), castShadow: false, far: 0.6 };
    else if (t === 'tuft') geos[t] = { high: tuftGeometry(new THREE.Color(pal.grass2 || pal.grass).multiplyScalar(0.8).getHex(), look.tip), material: MATERIALS.grass(), far: 0.35 };
    else if (t === 'flower') geos[t] = { high: flowerGeometry(), material: foliageMaterial({ sway: 0.5, detail: false }), far: 0.4 };
    else if (t.startsWith('decor_')) geos[t] = { high: decorGeometry(t.slice(6), leafPal), material: MATERIALS.decor(), castShadow: quality.shadows > 1024, receiveShadow: true, far: 0.42 };
    else { const g = vegetationGeometry(t, leafPal, r); geos[t] = { ...g, material: quality.post ? MATERIALS.foliage() : MATERIALS.foliageLite(), depth: MATERIALS.foliageDepth(), castShadow: quality.shadows > 0, receiveShadow: true, extent: t === 'giant' ? 12 : 0 }; }
  }
  root.add(field.build(geos));
  // dichter Grasteppich in der Nähe der Kamera (nur auf grünem Boden; Farbe vom bemalten Boden)
  const carpet = quality.carpet ? buildCarpet(L, terrain, quality, rng, H) : null;
  if (carpet) root.add(carpet.root);
  onProgress(0.85, 'Kollisionen berechnen …');
  await frame();
  const grid = buildWalkGrid(L);
  onProgress(0.95, 'Bereit');
  return {
    root, layout: L, grid, surfaces, interact, animators, dynamic, field, palette: pal, region: r,
    height: (x, z) => H(x, z),
    update(t, dt, camera, focus) { for (const a of animators) a(t, this.night || 0); this.visibleChunks = field.update(camera, focus); if (carpet) carpet.update(camera, focus); }
  };
}

function buildCarpet(L, terrain, quality, rng, H) {
  const img = terrain.material.map?.image;
  if (!img || !img.getContext || ['snow', 'summit', 'ash'].includes(L.cfg.ground)) return null;
  const mk = terrain.userData.mask.image, dry = ['dry', 'rocky'].includes(L.cfg.ground);
  const res = img.width, data = img.getContext('2d').getImageData(0, 0, res, res).data;
  const field = new InstanceField({ chunk: 12, lodDistance: 1e9, drawDistance: quality.carpetDistance || 30 });
  const sp = quality.carpet, c = new THREE.Color();
  for (let z = -HALF + 2; z < HALF - 2; z += sp) for (let x = -HALF + 2; x < HALF - 2; x += sp) {
    const px = x + (rng.next() - 0.5) * sp * 0.9, pz = z + (rng.next() - 0.5) * sp * 0.9;
    const ix = Math.min(res - 1, Math.max(0, Math.floor((px + HALF) / SIZE * res))), iy = Math.min(res - 1, Math.max(0, Math.floor((pz + HALF) / SIZE * res)));
    const k = (iy * res + ix) * 4, r = data[k], g = data[k + 1], b = data[k + 2];
    const mi = Math.min(mk.height - 1, Math.max(0, Math.floor((pz + HALF) / SIZE * mk.height))) * mk.width + Math.min(mk.width - 1, Math.max(0, Math.floor((px + HALF) / SIZE * mk.width)));
    if (mk.data[mi * 4] < 165 || (dry && rng.next() < 0.35)) continue;          // nur auf Gras (Wege, Sand, Fels, Pflaster bleiben frei)
    if (insideBuilding(L, px, pz) || waterNear(L, px, pz)) continue;
    c.setRGB(r / 255, g / 255, b / 255).multiplyScalar(1.02);
    field.add('carpet', px, H(px, pz) - 0.02, pz, 0.75 + rng.next() * 0.6, rng.next() * 6.28, c.getHex());
  }
  if (!field.items.size) return null;
  field.build({ carpet: { high: carpetGeometry(), material: MATERIALS.carpet(), castShadow: false, receiveShadow: true } });
  return field;
}

function landmarkReach(kind) { return { volcano: 22, bigtree: 8, windmills: 8, observatory: 7.5, suntemple: 9.5, crystalspires: 6, mill: 7, lighthouse: 6, machine: 8 }[kind] || 6; }
function insideBuilding(L, x, z) {
  for (const b of L.buildings) { const rot = Math.abs(Math.sin(b.yaw)) > 0.5, hw = (rot ? b.d : b.w) / 2 + 0.5, hd = (rot ? b.w : b.d) / 2 + 0.5; if (Math.abs(x - b.x) < hw && Math.abs(z - b.z) < hd) return true; }
  if (L.puzzle && Math.abs(x - L.puzzle.x) < L.puzzle.size / 2 + 1 && Math.abs(z - L.puzzle.z) < L.puzzle.size / 2 + 1) return true;
  if (L.dome && Math.hypot(x - L.dome.x, z - L.dome.z) < L.dome.r) return true;
  return false;
}
// looks up the water distance grid of computeHeights() (same size and origin)
function waterNear(L, x, z) {
  const n = CELLS + 1, i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL);
  return (L.waterDist[j * n + i] ?? 10) < 1.2;
}

void glowMaterial;

// Arenavorplatz: hohe Fahnen in den Farben des Gebiets mit dem Lichtzeichen
function arenaArmory(root, L, H, r) {
  const arena = L.buildings.find(b => b.kind === 'arena'); if (!arena) return;
  const col = new THREE.Color(REGIONS[r]?.palette?.accent ?? 0x2b6f94), c = document.createElement('canvas'); c.width = 128; c.height = 384; const g = c.getContext('2d'), hx = '#' + col.getHexString();
  g.fillStyle = hx; g.fillRect(0, 0, 128, 384); const sh = g.createLinearGradient(0, 0, 128, 0); for (let i = 0; i <= 6; i++) sh.addColorStop(i / 6, i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.08)'); g.fillStyle = sh; g.fillRect(0, 0, 128, 384);
  g.strokeStyle = 'rgba(255,240,205,.9)'; g.lineWidth = 5; g.strokeRect(9, 9, 110, 366); g.beginPath(); g.arc(64, 120, 34, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,240,205,.95)';
  for (let k = 0; k < 8; k++) { g.save(); g.translate(64, 120); g.rotate(k * Math.PI / 4); g.beginPath(); g.moveTo(0, -25); g.lineTo(5, -8); g.lineTo(-5, -8); g.fill(); g.restore(); }
  g.beginPath(); g.arc(64, 120, 8, 0, 7); g.fill(); for (let k = 0; k < 3; k++) g.fillRect(40 + k * 4, 200 + k * 18, 48 - k * 8, 6);
  const mat = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), poles = new Builder();
  for (const p of L.props.filter(p => p.kind === 'rack')) for (const dx of [-0.8, 0.8]) {
    const x = p.x + dx, y = H(p.x, p.z); poles.cyl(0.045, 0.06, 5.4, 0x8d9299, x, y + 2.7, p.z, 12); poles.cyl(0.2, 0.26, 0.24, 0x6d7076, x, y + 0.12, p.z, 14); poles.box(0.95, 0.05, 0.05, 0x8d9299, x, y + 5.2, p.z + 0.1);
    const geo = new THREE.PlaneGeometry(0.86, 2.9, 10, 16), P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 9 + P.getY(i) * 1.4) * 0.035 * (1.45 - P.getY(i))); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y + 3.72, p.z + 0.1); m.castShadow = true; root.add(m);
  }
  if (!poles.empty) { const m = new THREE.Mesh(poles.build(), envMaterial()); m.castShadow = true; root.add(m); }
}
