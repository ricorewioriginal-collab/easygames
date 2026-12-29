// World runtime: loads region maps and interiors, runs the player controller,
// third-person camera, NPCs with routines, roaming wild Taschis, trainers'
// line of sight, interaction detection, puzzles and encounter zones.
import { THREE } from '../engine/three.js';
import { REGIONS } from '../data/regions.js';
import { SPECIES } from '../data/species.js';
import { TRAINERS } from '../data/trainers.js';
import { buildLayout, grassAt, fishingWater } from '../logic/layout.js';
import { FREE, WATER } from '../logic/walkgrid.js';
import * as Ride from '../logic/ride.js';
import { buildRegionMap, paletteFor } from '../world/region-map.js';
import { buildInterior } from '../world/interiors.js';
import { PuzzleView } from '../world/puzzle-view.js';
import { createCharacter, lookForRole } from '../engine/characters.js';
import { KKCharacter } from '../engine/kaykit.js';
import { adventurersFor } from '../data/towns.js';
import { createCreature, displayScale } from '../engine/creatures.js';
import { disposeTree, disposeActor } from '../engine/renderer.js';
import { regionPool, levelRange } from '../logic/encounters.js';
import { lookOf } from '../engine/look.js';
import { createRng } from '../core/rng.js';
import { makeMonster } from '../logic/monster.js';
import { globalUniforms, glowMaterial } from '../engine/materials.js';
import { regionMarks, MARK_STYLE } from '../logic/marks.js';
import { JUNA } from '../data/adventure.js';
import { HALF } from '../logic/layout.js';
import * as Cheats from '../logic/cheats.js';

// Lichtsäulen über offenen Abenteuer-Zielen: eine geteilte Geometrie mit
// weichem Verlauf nach oben, eine Zeichenoperation je Säule.
let BEACON_GEO = null, BEACON_TEX = null;
const BEACON_MATS = {};
function beaconMat(color) {
  if (!BEACON_TEX) {
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 64;
    const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,1)');
    x.fillStyle = g; x.fillRect(0, 0, 4, 64);
    BEACON_TEX = new THREE.CanvasTexture(cv);
  }
  if (!BEACON_MATS[color]) { const m = glowMaterial(new THREE.Color(color).getHex(), 0.55); m.map = BEACON_TEX; m.side = THREE.DoubleSide; m.blending = THREE.NormalBlending; BEACON_MATS[color] = m; }
  return BEACON_MATS[color];
}

// NPC steering: straight ahead first, then gradually wider detours
const STEER = [0, 0.7, -0.7, 1.4, -1.4];
const RING = Array.from({ length: 8 }, (_, i) => [Math.sin(i * Math.PI / 4) * 0.32, Math.cos(i * Math.PI / 4) * 0.32]);
const TMP = new THREE.Vector3();
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export class World {
  constructor(game) {
    this.game = game;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xcfeaf2, 60, 160);
    this.camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.1, 900);
    this.cam = { yaw: Math.PI, pitch: 0.48, dist: 9, target: new THREE.Vector3(), shake: 0 };
    this.current = null; // { type: 'region'|'interior', ... }
    this.npcs = []; this.wild = []; this.puzzles = [];
    this.player = null; this.follower = null; this.mount = null;
    this.vel = new THREE.Vector3(); this.stepAcc = 0; this.encounterCooldown = 3;
    this.mapCache = new Map(); // layouts only (cheap to keep)
    this.near = null; this.paused = false;
  }
  get save() { return this.game.save; }

  // ------------------------------------------------------------------ player
  buildPlayer() {
    const prev = this.player?.root;
    if (prev) { this.scene.remove(prev); disposeTree(prev); }
    this.player = createCharacter(this.save.player.look, { outline: this.game.quality.outlines });
    // rebuilt after changing clothes: stay where the old model stood
    if (prev) { this.player.root.position.copy(prev.position); this.player.root.rotation.y = prev.rotation.y; this.player.root.visible = prev.visible; }
    this.scene.add(this.player.root);
    this.refreshFollower();
  }
  refreshFollower() {
    // the chosen companion walks with you (falls back to the first fit Taschi)
    const s = this.save, pick = s.team.find(m => m.uid === s.companion && m.hp > 0);
    // beim Reiten/Surfen trägt das Reit-Taschi die Spielfigur
    if (this.mount?.mode === 'ride' && !s.team.some(m => m.uid === this.mount.uid && m.hp > 0)) this.mount = null;
    const ridden = this.mount && (s.team.find(m => m.uid === this.mount.uid) || this.mount.m);
    const lead = ridden || pick || s.team.find(m => m.hp > 0) || s.team[0];
    if (this.follower?.id === lead?.id && this.follower?.shiny === !!lead?.shiny) { if (this.mount) this.measureSeat(); return; }
    if (this.follower) { this.scene.remove(this.follower.c.root); this.follower.c.dispose(); disposeActor(this.follower.c.root); this.follower = null; }
    if (!lead) return;
    const c = createCreature(lead.id, { outline: this.game.quality.outlines, shiny: !!lead.shiny });
    c.root.scale.setScalar(displayScale(lead.id, 'world'));
    const p = this.player.root.position;
    c.root.position.set(p.x - 1.2, p.y, p.z + 1.2);
    this.scene.add(c.root);
    this.follower = { id: lead.id, shiny: !!lead.shiny, c };
    if (this.mount) this.measureSeat();
  }
  // Sitzhöhe auf dem Reit-Taschi (Oberkante des Modells)
  measureSeat() {
    const box = new THREE.Box3().setFromObject(this.follower.c.root);
    this.mount.seat = Math.max(0.5, (box.max.y - box.min.y) * 0.72);
  }
  // Auf- und Absteigen: mode 'ride' (Land), 'surf' (Wasser) oder null
  setMount(mode, m = null, shore = null) {
    const p = this.player.root;
    this.mount = mode ? { mode, uid: m.uid, id: m.id, m, shore, seat: 1 } : null;
    this.refreshFollower();
    if (this.follower) { const f = this.follower.c.root; if (mode) { f.position.set(p.position.x, f.position.y, p.position.z); f.rotation.y = p.rotation.y; } else f.position.set(p.position.x - Math.sin(p.rotation.y) * 1.4, p.position.y, p.position.z - Math.cos(p.rotation.y) * 1.4); }
    if (!mode) p.position.y = this.current.height(p.position.x, p.position.z);
  }
  // Boden unter der Spielfigur: beim Surfen die Wasseroberfläche
  groundAt(x, z) {
    const gy = this.current.height(x, z);
    if (this.mount?.mode !== 'surf' || this.current.type !== 'region') return gy;
    const wy = this.waterAt(x, z);
    return Math.max(gy, wy !== null ? wy - 0.25 : this.current.layout.waterLevel + 0.15);
  }
  // Oberfläche von Fluss, See oder Meer per Strahl von oben (Flüsse liegen höher als der Seespiegel); null = kein Wasser
  waterAt(x, z) {
    if (this.current?.type !== 'region') return null;
    const ray = this._waterRay ||= new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), 0, 80);
    ray.ray.origin.set(x, 40, z);
    const hit = ray.intersectObjects(this.current.map.surfaces || [], false)[0];
    return hit ? hit.point.y : null;
  }

  // ------------------------------------------------------------------ loading
  async loadRegion(r, spawnKey = 'start', onProgress = () => {}) {
    // coming back out of a building: reuse the region that was parked on the
    // way in instead of rebuilding terrain, plants and collision from scratch
    const pk = this.parked;
    const reuse = pk && pk.region === r && pk.quality === this.game.quality && pk.save === this.save ? pk.map : null;
    if (reuse) this.parked = null;
    this.unload();
    const L = this.mapCache.get(r) || buildLayout(r);
    this.mapCache.set(r, L);
    const map = reuse || await buildRegionMap(L, { quality: this.game.quality, onProgress, save: this.save });
    this.scene.add(map.root);
    this.current = { type: 'region', region: r, map, layout: L, height: map.height };
    this.applyAtmosphere(paletteFor(r), r === 16 ? false : ['meadow-night', 'bay-night'].includes(L.biome));
    // puzzle area of the region
    if (L.puzzle) this.addPuzzle({ x: L.puzzle.x, z: L.puzzle.z, kind: L.puzzle.kind, key: 'region:' + r }, map.height(L.puzzle.x, L.puzzle.z), Math.floor(r / 4), map.palette);
    // NPCs
    if (r < 16) this.spawnRegionNPCs(r, L);
    else this.spawnSummitNPCs();
    this.spawnWild(r, L);
    this.refreshBeacons();
    const sp = (typeof spawnKey === 'object' ? spawnKey : L.spawn[spawnKey]) || L.spawn.start;
    this.placePlayer(sp.x, sp.z, sp.ry ?? 0);
    this.save.location = { map: 'region:' + r, x: sp.x, z: sp.z, ry: sp.ry ?? 0 };
    this.save.visited[r] = true;
    this.updateGates();
    this.game.renderer.precompile(this.scene, this.camera);
    onProgress(1, 'Bereit');
    return this.current;
  }
  async loadInterior(kind, region, opts = {}) {
    this.unload(true);
    const I = buildInterior(kind, region, this.save);
    this.scene.add(I.group);
    this.current = { type: 'interior', kind, region, interior: I, height: () => 0, returnTo: opts.returnTo };
    const l1 = new THREE.HemisphereLight(0xffffff, 0x8a7a6a, I.dark ? 0.35 : 0.75);
    const l2 = new THREE.PointLight(I.light, I.dark ? 0.6 : 0.8, 60); l2.position.set(0, I.h - 0.6, 0);
    const l3 = new THREE.DirectionalLight(0xffffff, I.dark ? 0.15 : 0.35); l3.position.set(4, 10, 6);
    I.group.add(l1, l2, l3);
    this.game.sky.dome.visible = false; this.game.sky.stars.visible = false; this.game.sky.clouds.visible = false;
    this.game.sky.hemi.visible = false; this.game.sky.sun.visible = false; this.game.sky.setWeather(null);
    this.scene.fog = I.dark ? new THREE.Fog(0x0a0e18, 8, 34) : null;
    this.scene.background = new THREE.Color(I.dark ? 0x0a0e18 : 0x2a2f3a);
    if (I.puzzleArea) this.addPuzzle(I.puzzleArea, 0, Math.floor(region / 4), paletteFor(region));
    for (const n of I.npcs) { if (n.hidden) continue; this.addNPC({ ...n, name: n.name || TRAINERS[n.trainer]?.name, role: n.role, x: n.x, z: n.z, ry: n.ry, interior: true }); }
    this.placePlayer(I.spawn.x, I.spawn.z, I.spawn.ry);
    this.cam.dist = kind === 'arena' || kind === 'league' || kind === 'cave' ? 9 : 7; this.cam.pitch = 0.7;
    this.snapCamera();
    this.game.renderer.precompile(this.scene, this.camera);
    return this.current;
  }
  // park = true keeps a region's map (without NPCs and wild Taschis) for the
  // way back out of a building; anything else frees it.
  unload(park = false) {
    if (this.parked && (!park || this.current?.type === 'region')) this.dropParked();
    for (const n of this.npcs) { this.scene.remove(n.ch.root); n.ch.dispose?.(); disposeActor(n.ch.root); }
    for (const w of this.wild) { this.scene.remove(w.c.root); w.c.dispose(); disposeActor(w.c.root); }
    for (const p of this.puzzles) { this.scene.remove(p.group); disposeTree(p.group); }
    for (const b of this.beacons || []) this.scene.remove(b);
    for (const e of this.extras || []) { this.scene.remove(e.root); e.dispose?.(); }
    this.npcs = []; this.wild = []; this.puzzles = []; this.beacons = []; this.extras = [];
    if (this.current) {
      const root = this.current.type === 'region' ? this.current.map.root : this.current.interior.group;
      this.scene.remove(root);
      if (park && this.current.type === 'region') this.parked = { region: this.current.region, map: this.current.map, quality: this.game.quality, save: this.save };
      else { disposeTree(root); this.current.map?.field?.dispose(); }
    }
    const rode = !!this.mount;
    this.current = null; this.near = null; this.mount = null;
    if (rode && this.player) this.refreshFollower();
    this.game.sky.dome.visible = true; this.game.sky.stars.visible = true; this.game.sky.clouds.visible = true; this.game.sky.hemi.visible = true; this.game.sky.sun.visible = true;
    this.scene.background = null;
  }
  dropParked() {
    const m = this.parked.map; this.parked = null;
    disposeTree(m.root); m.field?.dispose();
  }
  applyAtmosphere(pal, fixedNight) {
    const q = this.game.quality;
    this.scene.fog = new THREE.Fog(pal.fog, q.drawDistance * 0.45, q.drawDistance * 1.15);
    this.camera.far = q.drawDistance * 2.5; this.camera.updateProjectionMatrix();
    this.game.sky.setPalette(pal, fixedNight, lookOf(this.current.region));
    const r = this.current.region;
    const weathers = r === 16 ? ['stars', 'clear'] : REGIONS[r].weather;
    this.setWeather(weathers[Math.floor(Math.random() * weathers.length)]);
  }
  setWeather(w) { this.weather = w; this.game.sky.setWeather(w); }
  placePlayer(x, z, ry) {
    if (!this.player) this.buildPlayer();
    const p = this.player.root;
    p.position.set(x, this.current.height(x, z), z); p.rotation.y = ry;
    this.cam.yaw = ry + Math.PI; this.cam.target.copy(p.position);
    if (this.follower) this.follower.c.root.position.set(x - Math.sin(ry) * 1.4, p.position.y, z - Math.cos(ry) * 1.4);
    this.snapCamera();
  }

  addPuzzle(area, y, difficulty, palette) {
    const solved = !!this.save.puzzles[area.key];
    const pv = new PuzzleView(area, y, { seed: area.key, difficulty, solved, palette });
    pv.key = area.key;
    this.scene.add(pv.group);
    this.puzzles.push(pv);
  }

  // Lichtsäulen über Rätsel, Gildenlager und Hinterhalt (nach Fortschritt neu aufbauen)
  refreshBeacons() {
    for (const b of this.beacons || []) this.scene.remove(b);
    this.beacons = [];
    const c = this.current; if (c?.type !== 'region' || c.region >= 16) return;
    BEACON_GEO ||= new THREE.CylinderGeometry(1.1, 1.1, 30, 14, 1, true).translate(0, 15, 0);
    for (const m of regionMarks(this.save, c.layout, c.region)) {
      if (!m.beacon) continue;
      const b = new THREE.Mesh(BEACON_GEO, beaconMat(MARK_STYLE[m.kind].color));
      b.position.set(m.x, c.height(m.x, m.z) - 0.5, m.z); b.renderOrder = 2; b.frustumCulled = true;
      this.scene.add(b); this.beacons.push(b);
    }
  }

  // ------------------------------------------------------------------ NPCs
  addNPC(def) {
    const look = def.look || lookForRole(def.role === 'leader' || def.role === 'champion' ? def.role : def.role, def.name || def.id);
    const ch = def.kk ? new KKCharacter(def.kk, { outline: this.game.quality.outlines }) : createCharacter(look, { outline: this.game.quality.outlines });
    const y = this.current.height(def.x, def.z);
    ch.root.position.set(def.x, y, def.z); ch.root.rotation.y = def.ry ?? Math.random() * 6;
    this.scene.add(ch.root);
    const n = { ...def, ch, home: new THREE.Vector3(def.x, y, def.z), target: null, wait: Math.random() * 3, ry: ch.root.rotation.y };
    this.npcs.push(n);
    return n;
  }
  spawnRegionNPCs(r, L) {
    const region = REGIONS[r];
    for (const n of L.npcs) this.addNPC({ ...n, id: 'npc' + n.idx, talk: 'resident', data: region.npcs[n.idx] });
    // quest givers not among the residents
    const names = new Set(region.npcs.map(n => n.name));
    let extra = 0;
    for (const q of region.quests || []) {
      if (names.has(q.giver) || /Professor/.test(q.giver)) continue;
      names.add(q.giver);
      const a = 2.2 + extra++ * 0.9;
      this.addNPC({ id: 'giver:' + q.id, role: 'reisender', name: q.giver, x: L.plaza.x + Math.cos(a) * (L.plaza.r + 3), z: L.plaza.z + Math.sin(a) * (L.plaza.r + 3), talk: 'giver', quest: q.id });
    }
    // reisende Abenteurer (KayKit-Figuren) am Rand des Stadtplatzes
    if (r < 16) adventurersFor(r).forEach((a, i) => {
      const ang = [0.95, 3.95][i];
      let ax = L.plaza.x + Math.cos(ang) * (L.plaza.r + 3.5), az = L.plaza.z + Math.sin(ang) * (L.plaza.r + 3.5);
      for (let k = 0; k < 10 && this.blocked(ax, az); k++) { ax += Math.cos(ang) * 0.9; az += Math.sin(ang) * 0.9; }
      this.addNPC({ id: 'adv' + i, role: 'reisender', name: a.name, x: ax, z: az, ry: Math.atan2(L.plaza.x - ax, L.plaza.z - az), talk: 'adventurer', kk: a.model, adv: a });
    });
    // Agentin Juna (Sternenwacht) wartet auf dem Stadtplatz auf Gildennotizen
    if (this.save.flags.firstQuest && !this.save.quests['clue_' + r]?.done) {
      let jx = L.plaza.x + Math.cos(5.4) * (L.plaza.r + 2.5), jz = L.plaza.z + Math.sin(5.4) * (L.plaza.r + 2.5);
      for (let k = 0; k < 10 && this.blocked(jx, jz); k++) { jx += 1.1; jz -= 0.7; }
      this.addNPC({ id: 'juna', role: 'reisender', name: JUNA.name, x: jx, z: jz, ry: Math.atan2(L.plaza.x - jx, L.plaza.z - jz), talk: 'giver', quest: 'clue_' + r,
        look: { body: 'slim', skin: 3, hair: 'ponytail', hairColor: 1, top: 'coat', topColor: 0x24345a, accent: 0xffd27a, bottomColor: 0x1f2433, scarf: 0xffd27a, hat: 'beret', hatColor: 0x24345a, bag: 0x5a4632 } });
    }
    if (r === 0) {
      // Zotik: Klon aus Professor Ulmes missglücktem Experiment, streift vor der Glaskuppel umher, bis man ihn fängt
      const lab = L.buildings.find(b => b.kind === 'lab');
      if (lab && this.save.legends?.zotik !== 'caught') {
        let zx = lab.door.x + (L.plaza.x - lab.door.x) * 0.3, zz = lab.door.z + (L.plaza.z - lab.door.z) * 0.3;
        for (let k = 0; k < 8 && this.blocked(zx, zz); k++) { zx += 1.2; zz += 0.6; }
        this.addNPC({ id: 'zotikKlon', role: 'taschi', name: 'Zotik', x: zx, z: zz, ry: Math.atan2(L.plaza.x - zx, L.plaza.z - zz), talk: 'zotik', look: { zotik: true } });
      }
      if (!this.save.flags.firstQuest) this.addNPC({ id: 'ulme', role: 'professor', name: 'Professor Ulme', x: L.ulme.x, z: L.ulme.z, ry: Math.PI / 2 * L.mirror * -1, talk: 'ulme', look: { body: 'elder', skin: 1, hair: 'short', hairColor: 7, top: 'labcoat', topColor: 0xf2f4f2, accent: 0x5d7f99, bottomColor: 0x5a4a3a, glasses: true, beard: 0xe8e4dc } });
    }
    // route trainers
    for (const t of L.trainers) {
      const tr = TRAINERS[t.id]; if (!tr) continue;
      this.addNPC({ id: t.id, role: 'trainer', name: tr.cls + ' ' + tr.name, x: t.x, z: t.z, ry: t.ry, trainer: t.id, sight: tr.sight || 7, look: tr.format === 'double' ? lookForRole('kind', tr.name) : lookForRole('trainer', tr.name) });
    }
    if (L.pavilion) this.addNPC({ id: 'champ', role: 'champion', name: region.champion.name, x: L.pavilion.x, z: L.pavilion.z - 1.5, ry: 0, trainer: 'champ_' + r, champion: true, look: lookForRole('champion', region.champion.name) });
    if (L.guild && this.save.guild[region.guild] !== 'done') {
      const list = this.game.guildBattlesAt(region.guild).filter(t => t.where !== 'station');
      list.forEach((t, i) => this.addNPC({ id: t.id, role: 'grunt', name: t.name, x: L.guild.x + (i - (list.length - 1) / 2) * 2.2, z: L.guild.z + 3, ry: 0, guild: true, trainer: t.id, look: lookForRole(t.look, t.name) }));
    }
  }
  spawnSummitNPCs() {
    if (!this.save.flags.summitDone) {
      const list = this.game.guildBattlesAt(7);
      list.forEach((t, i) => this.addNPC({ id: t.id, role: 'grunt', name: t.name, x: (i - 1) * 2.4, z: -6, ry: 0, guild: true, trainer: t.id, look: lookForRole(t.look, t.name) }));
    } else {
      this.addNPC({ id: 'brixSummit', role: 'brix', name: 'Brix', x: 5, z: 4, ry: -0.6, talk: 'brix', look: lookForRole('brix', 'Brix') });
      this.addNPC({ id: 'vargaSummit', role: 'varga', name: 'Varga', x: -5, z: -6, ry: 0.4, talk: 'varga', look: lookForRole('varga', 'Varga') });
    }
  }
  // roaming wild Taschis with behaviour (visible encounters)
  spawnWild(r, L) {
    const rng = createRng('wild:' + r + ':' + Date.now());
    const pool = regionPool(r, 'grass');
    if (!pool.length || !L.grass.length) return;
    const n = Math.max(3, Math.round(7 * this.game.quality.vegetation));
    for (let i = 0; i < n; i++) {
      const g = L.grass[i % L.grass.length];
      const total = pool.reduce((a, [, w]) => a + w, 0);
      let v = rng.next() * total, id = pool[0][0];
      for (const [sid, w] of pool) { v -= w; if (v <= 0) { id = sid; break; } }
      const c = createCreature(id, { outline: false });
      c.root.scale.setScalar(displayScale(id, 'world'));
      const x = g.x + (rng.next() - 0.5) * g.w, z = g.z + (rng.next() - 0.5) * g.d;
      c.root.position.set(x, this.current.height(x, z), z);
      this.scene.add(c.root);
      const [lo, hi] = levelRange(Math.min(15, r));
      this.wild.push({ id, c, lv: rng.int(lo, hi), g: rng.next() < 0.5 ? 'w' : 'm', home: { x: g.x, z: g.z, r: Math.max(g.w, g.d) * 0.45 }, target: null, wait: rng.next() * 3, behavior: SPECIES[id].behavior, state: 'idle', cooldown: 0 });
    }
  }

  // Untergrund für Schritte: Pflaster, Weg, Holzsteg, Schnee, Sand oder Gras
  surfaceAt(x, z) {
    const c = this.current; if (c.type !== 'region') return c.kind === 'cave' ? 'stone' : 'wood';
    const L = c.layout, m = c.map.root.getObjectByName('terrain')?.userData.mask?.image; if (!m) return 'grass';
    if (L.bridges.some(b => Math.hypot(b.x - x, b.z - z) < b.len / 2) || L.roads.some(r => r.kind === 'boardwalk' && r.pts.some(([a, b]) => Math.hypot(a - x, b - z) < r.width / 2 + 0.6))) return 'wood';
    const k = (Math.min(m.height - 1, Math.max(0, Math.floor((z + HALF) / (HALF * 2) * m.height))) * m.width + Math.min(m.width - 1, Math.max(0, Math.floor((x + HALF) / (HALF * 2) * m.width)))) * 4;
    if (m.data[k + 2] > 120) return 'stone';
    if (L.cfg.ground === 'snow') return 'snow';
    if (m.data[k + 1] > 120) return ['coast', 'bay-night', 'mesa'].includes(L.biome) ? 'sand' : 'dirt';
    return ['ash', 'rocky', 'dry'].includes(L.cfg.ground) ? 'dirt' : 'grass';
  }

  // ------------------------------------------------------------------ movement & collision
  blocked(x, z, ignore = null) {
    const c = this.current;
    if (!c) return true;
    if (c.type === 'region') { if (c.map.grid.at(x, z) !== FREE) return true; }
    else if (c.interior.grid.at(x, z)) return true;
    for (const p of this.puzzles) if (p.blocked(x, z)) return true;
    for (const n of this.npcs) if (n !== ignore && Math.hypot(n.ch.root.position.x - x, n.ch.root.position.z - z) < 0.65) return true;
    if (c.type === 'region') for (const d of c.map.dynamic) if (d.kind === 'gateBarrier' && d.mesh.visible) { const p = d.mesh.position; if (Math.abs(x - p.x) < 4 && Math.abs(z - p.z) < 1) return true; }
    if (c.type === 'region' && this.obstacleBlocks(x, z)) return true;
    return false;
  }
  obstacleBlocks(x, z) {
    const L = this.current.layout;
    if (!L.obstacle || this.save.found['obstacle:' + this.current.region]) return false;
    // the obstacle seals the path to the hidden reward
    return Math.hypot(x - L.obstacle.x, z - L.obstacle.z) < 2.2;
  }
  movePlayer(dt, input) {
    const p = this.player.root;
    const m = input.move;
    const mag = Math.min(1, Math.hypot(m.x, m.y));
    const running = input.held('run') !== !!this.game.settings.get('autoRun');
    const mount = this.mount?.mode;
    const maxSpeed = (mount === 'ride' ? Ride.RIDE_SPEED : mount === 'surf' ? Ride.SURF_SPEED : running ? 7.2 : 4.0) * this.game.settings.get('walkSpeed') * (Cheats.isOn(this.save, 'turbo') ? 2 : 1);
    let speed = 0;
    if (mag > 0.05) {
      const yaw = this.cam.yaw;
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      // stick up = away from camera
      const dx = rx * m.x - fx * m.y, dz = rz * m.x - fz * m.y;
      const len = Math.hypot(dx, dz) || 1;
      const targetYaw = Math.atan2(dx / len, dz / len);
      p.rotation.y += angDiff(targetYaw, p.rotation.y) * Math.min(1, dt * 12);
      speed = maxSpeed * mag;
      const step = speed * dt;
      let nx = p.position.x + dx / len * step, nz = p.position.z + dz / len * step;
      // slide along obstacles. Outdoors the whole body (a ring around the
      // feet) must stay clear of the collision grid, not just the centre, so
      // the player cannot sink into walls, trees and props. If a saved
      // position already overlaps something, the old lenient test lets the
      // player walk free instead of getting stuck.
      const r = 0.38;
      const lenient = (x, z) => !this.blocked(x + Math.sign(dx) * r * 0.6, z) && !this.blocked(x, z + Math.sign(dz) * r * 0.6) && !this.blocked(x, z);
      const grid = this.current.type === 'region' ? this.current.map.grid : null;
      const body = (x, z) => { for (const [ox, oz] of RING) if (grid.at(x + ox, z + oz) !== FREE) return false; return true; };
      let ok = grid && body(p.position.x, p.position.z) ? (x, z) => body(x, z) && !this.blocked(x, z) : lenient;
      // Cheat Geistmodus: draußen durch alles außer Wasser und den Kartenrand
      if (grid && !mount && Cheats.isOn(this.save, 'ghost')) ok = (x, z) => Math.abs(x) < HALF - 6 && Math.abs(z) < HALF - 6 && grid.at(x, z) !== WATER;
      // Surfen: nur Wasserfelder; wer ans Ufer stößt, geht an Land
      if (mount === 'surf' && grid) {
        ok = (x, z) => grid.at(x, z) === WATER && !this.npcs.some(n => Math.hypot(n.ch.root.position.x - x, n.ch.root.position.z - z) < 0.65);
        const lx = p.position.x + dx / len * 1.2, lz = p.position.z + dz / len * 1.2;
        if (!ok(nx, nz) && grid.at(lx, lz) === FREE && !this.blocked(lx, lz)) { p.position.x = lx; p.position.z = lz; this.setMount(null); this.game.ui.toast('Du gehst an Land.', '🌊'); nx = lx; nz = lz; }
      }
      if (ok(nx, nz)) { p.position.x = nx; p.position.z = nz; }
      else if (ok(nx, p.position.z)) p.position.x = nx;
      else if (ok(p.position.x, nz)) p.position.z = nz;
      else speed = 0;
      if (speed > 0 && !this.lift) {
        // Schrittgeräusch passend zum Untergrund, im hohen Gras raschelt es
        this.stride = (this.stride || 0) + step;
        if (this.stride > (speed > 6 ? 1.9 : 1.35)) { this.stride = 0; const px = p.position.x, pz = p.position.z; if (this.mount?.mode === 'surf') { if (Math.random() < 0.5) this.game.audio.sfx('splash'); } else this.game.audio.sfx('step', { surface: this.surfaceAt(px, pz), run: speed > 6 }); if (this.current.type === 'region' && grassAt(this.current.layout, px, pz)) this.game.audio.sfx('rustle', { v: 1.6 }); }
      }
      if (speed > 0) { this.stepAcc += step; this.game.onSteps?.(step); if (this.game.settings.get('camAuto') && Math.abs(m.y) > 0.3 && m.y < 0) this.cam.yaw += angDiff(p.rotation.y + Math.PI, this.cam.yaw) * dt * 0.8; }
    }
    // im Sattel sitzen die Hüften auf dem Rücken des Reit-Taschis
    const gy = this.groundAt(p.position.x, p.position.z) + (this.mount ? this.mount.seat - this.player.dims.legLen * 0.9 : 0);
    p.position.y += (gy - p.position.y) * Math.min(1, dt * 18);
    if (this.mount) this.player.hold('ride'); else { if (this.player.target === 'ride') this.player.hold('idle'); this.player.setLocomotion(speed); }
    return speed;
  }
  cameraObstruction(t, cx, cy, cz) {
    const L = this.current.layout;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12, x = t.x + (cx - t.x) * u, y = t.y + (cy - t.y) * u, z = t.z + (cz - t.z) * u;
      for (const b of L.buildings) {
        const rot = Math.abs(Math.sin(b.yaw)) > 0.5, hw = (rot ? b.d : b.w) / 2 + 0.6, hd = (rot ? b.w : b.d) / 2 + 0.6;
        const top = b.camTop ??= this.current.height(b.x, b.z) + (b.kind === 'arena' ? 11 : b.kind === 'pavilion' ? 0 : 7);
        if (Math.abs(x - b.x) < hw && Math.abs(z - b.z) < hd && y < top) return Math.max(0.15, u - 1 / 12);
      }
    }
    return 1;
  }
  // Zwischensequenz: Kamera kreist langsam um einen Punkt (weich eingeblendet)
  cineCamera(dt) {
    const k = this.cine; k.t = (k.t || 0) + dt; k.yaw += (k.spin ?? 0.12) * dt;
    const t = k.target, d = k.dist;
    const x = t.x + Math.sin(k.yaw) * Math.cos(k.pitch) * d, z = t.z + Math.cos(k.yaw) * Math.cos(k.pitch) * d;
    let y = t.y + Math.sin(k.pitch) * d;
    if (this.current?.type === 'region') y = Math.max(y, this.current.height(x, z) + 0.6);
    TMP.set(x, y, z);
    this.camera.position.lerp(TMP, Math.min(1, dt * (k.t < 1.2 ? 2.5 : 6)));
    this.cam.target.lerp(t, Math.min(1, dt * 4));
    this.camera.lookAt(this.cam.target);
  }
  // Fotomodus: freie Kamera um die Figur (Drehen, Zoomen, Verschieben in Grenzen)
  photoCamera(look) {
    const ph = this.photo;
    ph.yaw -= look.x; ph.pitch = Math.max(-0.25, Math.min(1.45, ph.pitch + look.y)); ph.dist = Math.max(1.2, Math.min(24, ph.dist * (1 + look.zoom * 0.2)));
    const off = TMP.copy(ph.target).sub(ph.home); off.y = 0;
    if (off.length() > 14) { off.setLength(14); ph.target.x = ph.home.x + off.x; ph.target.z = ph.home.z + off.z; }
    const t = ph.target, d = ph.dist;
    const x = t.x + Math.sin(ph.yaw) * Math.cos(ph.pitch) * d, z = t.z + Math.cos(ph.yaw) * Math.cos(ph.pitch) * d;
    let y = t.y + Math.sin(ph.pitch) * d;
    if (this.current?.type === 'region') y = Math.max(y, this.current.height(x, z) + 0.3);
    else if (this.current?.interior) y = Math.min(y, (this.current.interior.h || 5) - 0.2);
    this.camera.position.set(x, y, z); this.camera.lookAt(t);
  }
  // Hochformat (Handy): weiterer Blickwinkel, damit Horizont und Umgebung zu sehen sind
  fitCamera() {
    const c = this.camera, a = c.aspect, fov = a >= 1 ? 52 : this.current?.type === 'interior' ? 74 : 52 + Math.min(1, (1 - a) * 2) * 14;
    if (Math.abs(c.fov - fov) > 0.1) { c.fov = fov; c.updateProjectionMatrix(); }
  }
  snapCamera() { this.updateCamera(1, { x: 0, y: 0, zoom: 0 }, true); }
  updateCamera(dt, look, snap = false) {
    const c = this.cam, p = this.player.root.position;
    const s = this.game.settings;
    this.fitCamera();
    c.yaw -= look.x; c.pitch = Math.max(0.12, Math.min(1.15, c.pitch + look.y * (s.get('invertY') ? -1 : 1)));
    const base = (this.current?.type === 'interior' ? 7 : 9.5) * s.get('camDistance');
    c.dist = Math.max(4, Math.min(16, (c.dist || base) + look.zoom * 2));
    if (look.zoom === 0 && this.current?.type === 'interior') c.dist += (Math.min(c.dist, base) - c.dist) * dt;
    c.target.lerp(TMP.set(p.x, p.y + 1.3, p.z), snap ? 1 : Math.min(1, dt * 8));
    const d = c.dist;
    const cx = c.target.x + Math.sin(c.yaw) * Math.cos(c.pitch) * d, cz = c.target.z + Math.cos(c.yaw) * Math.cos(c.pitch) * d;
    let cy = c.target.y + Math.sin(c.pitch) * d;
    if (this.current?.type === 'region') cy = Math.max(cy, this.current.height(cx, cz) + 1.2);
    let px = cx, pz = cz;
    if (this.current?.type === 'interior') {
      // keep the camera inside the room; walls behind it are culled anyway
      const I = this.current.interior;
      px = Math.max(-I.w / 2 + 0.5, Math.min(I.w / 2 - 0.5, cx)); pz = Math.max(-I.d / 2 + 0.5, Math.min(I.d / 2 - 0.5, cz));
      cy = Math.min(cy + (Math.hypot(cx - px, cz - pz)) * 0.6, (I.h || 5) - 0.3);
    } else if (this.current?.type === 'region') {
      // pull the camera in front of buildings that would hide the player
      // the raw value jumps in steps of 1/12, so ease it (fast in, slow out)
      // to keep the camera from twitching while walking past houses
      const raw = this.cameraObstruction(c.target, cx, cy, cz);
      c.occ = snap || c.occ === undefined ? raw : c.occ + (raw - c.occ) * Math.min(1, dt * (raw < c.occ ? 14 : 3));
      const d = c.occ;
      if (d < 0.999) { px = c.target.x + (cx - c.target.x) * d; pz = c.target.z + (cz - c.target.z) * d; cy = c.target.y + (cy - c.target.y) * d + (1 - d) * 1.5; }
    }
    this.camera.position.set(px, cy, pz);
    if (c.shake > 0) { c.shake -= dt; this.camera.position.x += (Math.random() - 0.5) * c.shake; this.camera.position.y += (Math.random() - 0.5) * c.shake; }
    // Hochformat: etwas höher zielen, damit statt Boden mehr Landschaft und Himmel im Bild ist
    const lift = this.camera.aspect < 1 && this.current?.type === 'region' ? Math.min(2.6, d * 0.24) * Math.max(0, 1 - c.pitch * 0.7) : 0;
    this.camera.lookAt(c.target.x, c.target.y + lift, c.target.z);
    // drinnen: Begleiter ausblenden, wenn er direkt vor der Kamera steht
    if (this.follower && !this.mount && this.current?.type === 'interior') { const f = this.follower.c.root, close = TMP.copy(f.position).setY(f.position.y + 0.8).distanceTo(this.camera.position) < 3.4; if (close && f.visible) { f.visible = false; f.userData.tooClose = true; } else if (!close && f.userData.tooClose) { f.visible = true; f.userData.tooClose = false; } }
    else if (this.follower?.c.root.userData.tooClose) { this.follower.c.root.visible = true; this.follower.c.root.userData.tooClose = false; }
  }

  // ------------------------------------------------------------------ interactions
  interactables() {
    const c = this.current; if (!c) return [];
    const list = c.type === 'region' ? c.map.interact.slice() : c.interior.interact.slice();
    if (c.type === 'interior') list.push({ id: 'exit', kind: 'exit', x: c.interior.exit.x, z: c.interior.exit.z, r: 1.8, label: 'Ausgang', prompt: 'Hinausgehen' });
    for (const p of this.puzzles) { list.push(...p.interact.filter(e => !e.hidden).map(e => ({ ...e, pv: p }))); list.push(...p.dynamicInteract().map(e => ({ ...e, pv: p }))); }
    // Wilde Taschis direkt ansprechen: Kampf an Ort und Stelle
    if (this.save.flags.firstQuest && this.save.team.some(m => m.hp > 0)) for (const w of this.wild) if (w.c.root.visible) list.push({ id: 'wild', kind: 'wild', wild: w, x: w.c.root.position.x, z: w.c.root.position.z, r: 1.7, label: this.save.dex[w.id] ? SPECIES[w.id].name : 'Wildes Taschi', prompt: 'Kämpfen' });
    for (const n of this.npcs) list.push({ id: 'npc:' + n.id, kind: 'npc', npc: n, x: n.ch.root.position.x, z: n.ch.root.position.z, r: 1.9, label: n.name, prompt: n.trainer && !this.save.trainers[n.trainer] ? 'Herausfordern' : 'Sprechen' });
    return list.filter(e => !this.isConsumed(e));
  }
  isConsumed(e) {
    if (e.kind === 'item') return !!(this.save.found[e.item.id] || (e.item.flag && this.save.flags[e.item.flag]));
    if (e.kind === 'gatedItem') return !!this.save.found[e.reward.id];
    if (e.kind === 'obstacle') return !!this.save.found['obstacle:' + this.current.region];
    return false;
  }
  findNear() {
    const p = this.player.root.position, ry = this.player.root.rotation.y;
    let best = null, bestScore = Infinity;
    for (const e of this.interactables()) {
      const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz);
      if (d > e.r + 0.6) continue;
      const facing = d < 0.8 ? 0 : Math.abs(angDiff(Math.atan2(dx, dz), ry));
      if (facing > 2.0 && d > 1.2) continue;
      const score = d + facing * 0.8;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    // Ufer: vor der Spielfigur liegt Wasser → Angeln
    const c = this.current;
    if (!best && c.type === 'region' && this.save.flags.firstQuest) {
      const ax = p.x + Math.sin(ry) * 2.2, az = p.z + Math.cos(ry) * 2.2;
      if (fishingWater(c.layout, ax, az)) best = this.fishSpot = Object.assign(this.fishSpot || { id: 'fish', kind: 'fish', r: 1, label: 'Wasser' }, { x: ax, z: az, prompt: this.mount?.mode !== 'surf' && Ride.surfMount(this.save) ? 'Surfen / Angeln' : 'Angeln' });
    }
    return best;
  }

  // ------------------------------------------------------------------ per-frame
  update(dt, input, active) {
    if (!this.current || !this.player) return;
    const t = globalUniforms.uTime.value;
    let speed = 0;
    if (active) speed = this.movePlayer(dt, input);
    else if (!this.mount) this.player.setLocomotion(0);
    if (this.lift !== undefined && this.mount) {
      // Fliegen: Figur und Flug-Taschi steigen auf bzw. landen (Höhe kommt aus game.flyTo)
      const pp = this.player.root.position; pp.y = this.groundAt(pp.x, pp.z) + this.lift + this.mount.seat - this.player.dims.legLen * 0.9;
      this.player.hold('ride'); speed = this.lift > 0.2 ? 6 : 0;
    }
    this.player.update(dt);
    this.cheatLook(dt);
    // follower
    if (this.follower && this.mount) {
      // das Reit-Taschi läuft unter der Spielfigur mit
      const f = this.follower.c, pp = this.player.root.position;
      f.root.position.set(pp.x, this.groundAt(pp.x, pp.z) + (this.lift || 0), pp.z);
      f.root.rotation.y = this.player.root.rotation.y;
      f.setMoving(speed * 0.6); f.update(dt);
    } else if (this.follower) {
      const f = this.follower.c, fp = f.root.position, pp = this.player.root.position;
      const dx = pp.x - fp.x, dz = pp.z - fp.z, d = Math.hypot(dx, dz);
      let fs = 0;
      if (d > 1.7) { const k = Math.min(1, (d - 1.5) * dt * 4); fp.x += dx * k; fp.z += dz * k; fs = (d - 1.5) * 4; }
      fp.y += (this.current.height(fp.x, fp.z) - fp.y) * Math.min(1, dt * 10);
      if (d > 0.3) f.root.rotation.y += angDiff(Math.atan2(dx, dz), f.root.rotation.y) * Math.min(1, dt * 6);
      f.setMoving(fs); f.update(dt);
    }
    { const pp = this.player.root.position; globalUniforms.uPush.value.set(pp.x, pp.y, pp.z, this.mount ? 1.9 : 1.15); }   // Gras weicht aus
    this.updateNPCs(dt);
    this.updateWild(dt, active);
    for (const pz of this.puzzles) pz.update(dt);
    for (const e of this.extras || []) e.update(dt);
    if (this.beacons?.length) {
      const k = 0.55 + Math.sin(t * 2.2) * 0.12, pp = this.player.root.position;
      for (const m of Object.values(BEACON_MATS)) m.opacity = k;
      // in Zwischensequenzen und direkt daneben ausblenden, damit die Säule nichts verdeckt
      for (const b of this.beacons) b.visible = !this.cine && Math.hypot(b.position.x - pp.x, b.position.z - pp.z) > 14;
    }
    if (this.current.type === 'region') this.current.map.update(t, dt, this.camera, this.player.root.position);
    else for (const a of this.current.interior.animators) a(t);
    const look = input.takeCamera();
    if (this.photo) this.photoCamera(look);
    else if (this.cine) this.cineCamera(dt);
    else {
      if (!active) { look.x = 0; look.y = 0; look.zoom = 0; }
      this.updateCamera(dt, look);
    }
    if (active) {
      this.near = this.findNear();
      // step plates
      const pp = this.player.root.position;
      for (const pz of this.puzzles) { const r = pz.step(pp.x, pp.z); if (r) this.game.onPuzzleResult(pz, r); }
      if (speed > 0) this.checkEncounters(dt);
      this.checkTrainerSight();
      this.checkAutoTriggers();
    } else this.near = null;
    return speed;
  }
  updateNPCs(dt) {
    const minutes = this.save.worldTime;
    const pp = this.player.root.position;
    for (const n of this.npcs) {
      const r = n.ch.root;
      if (n.facePlayer) { r.rotation.y += angDiff(Math.atan2(pp.x - r.position.x, pp.z - r.position.z), r.rotation.y) * Math.min(1, dt * 8); n.ch.setLocomotion(0); n.ch.update(dt); continue; }
      if (n.walkTo) {
        const dx = n.walkTo.x - r.position.x, dz = n.walkTo.z - r.position.z, d = Math.hypot(dx, dz);
        if (d < 0.3) { const cb = n.walkTo.done; n.walkTo = null; n.ch.setLocomotion(0); cb && cb(); }
        else { const sp = n.walkTo.speed || 3; r.position.x += dx / d * sp * dt; r.position.z += dz / d * sp * dt; r.rotation.y += angDiff(Math.atan2(dx, dz), r.rotation.y) * Math.min(1, dt * 10); n.ch.setLocomotion(sp); }
        r.position.y = this.current.height(r.position.x, r.position.z);
        n.ch.update(dt); continue;
      }
      // daily routine for residents
      if (n.schedule) {
        const slot = n.schedule.find(s => s.from < s.to ? minutes >= s.from && minutes < s.to : minutes >= s.from || minutes < s.to);
        if (slot && (!n.target || n.target.slot !== slot)) n.target = { ...this.freeSpot(slot.at.x + (Math.random() - 0.5) * 2, slot.at.z + (Math.random() - 0.5) * 2, n), slot };
      } else if (!n.trainer && !n.interior && !n.target && (n.wait -= dt) < 0) {
        n.target = { x: n.home.x + (Math.random() - 0.5) * 4, z: n.home.z + (Math.random() - 0.5) * 4 };
      }
      let moving = 0;
      if (n.target) {
        const dx = n.target.x - r.position.x, dz = n.target.z - r.position.z, d = Math.hypot(dx, dz);
        if (d > 0.4) {
          // walk around benches, lamps and corners instead of pushing into
          // them forever; give up (and stay put until the next slot) when
          // there is no way through
          const step = 1.6 * dt;
          if (Math.hypot(r.position.x + dx / d * step - pp.x, r.position.z + dz / d * step - pp.z) <= 1) { /* let the player pass */ }
          else {
            let turn = null;
            for (const a of STEER) {
              const ca = Math.cos(a), sa = Math.sin(a), ux = (dx * ca + dz * sa) / d, uz = (dz * ca - dx * sa) / d;
              if (!this.blocked(r.position.x + ux * step, r.position.z + uz * step, n)) { r.position.x += ux * step; r.position.z += uz * step; r.rotation.y += angDiff(Math.atan2(ux, uz), r.rotation.y) * Math.min(1, dt * 6); moving = 1.6; turn = a; break; }
            }
            n.stuck = turn === 0 ? 0 : (n.stuck || 0) + (turn === null ? dt : dt * 0.4);
            if (!n.schedule && turn === null) { n.target = null; n.wait = 2; n.stuck = 0; }
            else if (n.stuck > 3) { n.target = n.schedule ? { x: r.position.x, z: r.position.z, slot: n.target.slot } : null; n.wait = 2 + Math.random() * 3; n.stuck = 0; moving = 0; }
          }
        } else if (!n.schedule) { n.target = null; n.wait = 2 + Math.random() * 5; }
        r.position.y = this.current.height(r.position.x, r.position.z);
      }
      n.ch.setLocomotion(moving);
      n.ch.update(dt);
    }
  }
  updateWild(dt, active) {
    const pp = this.player.root.position;
    for (const w of this.wild) {
      const r = w.c.root;
      const dx = pp.x - r.position.x, dz = pp.z - r.position.z, d = Math.hypot(dx, dz);
      let sp = 0;
      w.cooldown -= dt;
      if (active && d < 7 && w.cooldown < 0) {
        if (w.behavior === 'shy') { w.state = 'flee'; }
        else if (w.behavior === 'aggressive') w.state = 'charge';
        else if (w.behavior === 'curious' || w.behavior === 'playful') w.state = 'watch';
        else w.state = 'idle';
      } else if (d > 10 && w.state !== 'idle') w.state = 'idle';
      let mx = 0, mz = 0;
      if (w.state === 'flee') { mx = -dx / d; mz = -dz / d; sp = 4.5; }
      else if (w.state === 'charge') { mx = dx / d; mz = dz / d; sp = 3.2; if (d < 1.2 && active && !Cheats.isOn(this.save, 'noenc')) { w.cooldown = 8; this.game.encounterFromWild(w); return; } }
      else if (w.state === 'watch') { r.rotation.y += angDiff(Math.atan2(dx, dz), r.rotation.y) * Math.min(1, dt * 5); if (w.behavior === 'playful' && Math.random() < dt * 0.5) w.c.play('happy', 0.8); }
      else {
        if (!w.target && (w.wait -= dt) < 0) w.target = { x: w.home.x + (Math.random() - 0.5) * w.home.r * 2, z: w.home.z + (Math.random() - 0.5) * w.home.r * 2 };
        if (w.target) { const tx = w.target.x - r.position.x, tz = w.target.z - r.position.z, td = Math.hypot(tx, tz); if (td < 0.5) { w.target = null; w.wait = 2 + Math.random() * 4; } else { mx = tx / td; mz = tz / td; sp = 1.3; } }
        if (w.behavior === 'sleepy' && !w.target && !w.c.action) w.c.play('sleep', 3);
      }
      if (sp) {
        const nx = r.position.x + mx * sp * dt, nz = r.position.z + mz * sp * dt;
        if (!this.blocked(nx, nz) && Math.hypot(nx - w.home.x, nz - w.home.z) < w.home.r * 2.2) { r.position.x = nx; r.position.z = nz; r.rotation.y += angDiff(Math.atan2(mx, mz), r.rotation.y) * Math.min(1, dt * 8); }
        else { w.target = null; if (w.state === 'flee') sp = 0; }
      }
      r.position.y += (this.current.height(r.position.x, r.position.z) - r.position.y) * Math.min(1, dt * 10);
      w.c.setMoving(sp); w.c.update(dt);
      r.visible = d < this.game.quality.drawDistance * 0.6;
    }
  }
  // nearest walkable point (schedule spots can fall on a flowerbed or a wall)
  freeSpot(x, z, ignore) {
    if (!this.blocked(x, z, ignore)) return { x, z };
    for (let d = 0.5; d <= 6; d += 0.5) for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (!this.blocked(px, pz, ignore)) return { x: px, z: pz };
    }
    return { x, z };
  }
  removeWild(w) { const i = this.wild.indexOf(w); if (i >= 0) { this.wild.splice(i, 1); this.scene.remove(w.c.root); w.c.dispose(); disposeActor(w.c.root); } }
  inGrass() {
    const c = this.current, p = this.player.root.position;
    if (c.type === 'interior') return c.interior.encounters ? { habitat: c.interior.encounters.habitat, rate: c.interior.encounters.rate } : null;
    if (this.mount?.mode === 'surf') return { habitat: 'water', rate: 0.07 };
    const g = grassAt(c.layout, p.x, p.z);
    if (g) return { habitat: g.habitat, rate: 0.11 };
    return null;
  }
  // Cheats Riesenmodus/Winzling und Sternen-Aura (nur Darstellung)
  cheatLook(dt) {
    const s = this.save, p = this.player.root;
    const want = Cheats.isOn(s, 'giant') ? 2.6 : Cheats.isOn(s, 'mini') ? 0.4 : 1;
    if (Math.abs(p.scale.x - want) > 0.001) p.scale.setScalar(p.scale.x + (want - p.scale.x) * Math.min(1, dt * 6));
    const aura = Cheats.isOn(s, 'aura');
    if (aura && !this.cheatAura) {
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.75 + i * 0.22, 0.05, 6, 40), glowMaterial([0xffd34d, 0x7fd8ff, 0xff7ad9][i], 0.75)); m.rotation.x = Math.PI / 2; g.add(m); }
      this.cheatAura = g;
    }
    if (this.cheatAura) {
      const g = this.cheatAura;
      if (aura && g.parent !== p) p.add(g); else if (!aura && g.parent) g.parent.remove(g);
      if (aura) { const t = globalUniforms.uTime.value; g.children.forEach((m, i) => { m.position.y = 0.15 + ((t * 0.6 + i / 3) % 1) * 1.9; m.rotation.z = t * (i % 2 ? -1.5 : 1.5); m.material.opacity = 0.8 * (1 - ((t * 0.6 + i / 3) % 1)); }); }
    }
  }
  checkEncounters() {
    if (this.stepAcc < 1.4) return;
    if (Cheats.isOn(this.save, 'noenc')) { this.stepAcc = 0; return; }
    this.stepAcc = 0;
    this.encounterCooldown--;
    const g = this.inGrass();
    if (!g || this.encounterCooldown > 0 || !this.save.flags.firstQuest) return;
    if (Math.random() < g.rate) { this.encounterCooldown = 4; this.game.script(() => this.game.randomEncounter(g.habitat)); }
  }
  checkTrainerSight() {
    const pp = this.player.root.position;
    for (const n of this.npcs) {
      if (!n.trainer || n.champion || n.leader || n.league !== undefined || this.save.trainers[n.trainer] || n.walkTo || n.spotted || n.guild) continue;
      if (!TRAINERS[n.trainer] || TRAINERS[n.trainer].kind === 'gymTrainer') continue;
      const r = n.ch.root, dx = pp.x - r.position.x, dz = pp.z - r.position.z, d = Math.hypot(dx, dz);
      if (d > (n.sight || 7)) continue;
      if (Math.abs(angDiff(Math.atan2(dx, dz), r.rotation.y)) > 0.55) continue;
      n.spotted = true;
      this.game.trainerSpotted(n);
      return;
    }
  }
  checkAutoTriggers() {
    if (!this.game.busy) this.game.storyTriggers?.();
    // story trigger: Ulme calls the player in Sonnenhain
    if (this.current.type === 'region' && this.current.region === 0 && !this.save.flags.metUlme && !this.game.busy) {
      const ulme = this.npcs.find(n => n.id === 'ulme');
      if (ulme && ulme.ch.root.position.distanceTo(this.player.root.position) < 3.2) this.game.script(() => this.game.talkToNPC(ulme));
    }
  }
  updateGates() {
    if (this.current?.type !== 'region') return;
    for (const d of this.current.map.dynamic) {
      if (d.kind !== 'gateBarrier') continue;
      d.mesh.visible = d.gate === 'north' ? !this.game.northOpen() : false;
    }
  }
}
