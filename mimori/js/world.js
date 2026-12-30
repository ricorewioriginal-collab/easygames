// Plapperpfoten – die Spielwelt: Räume, Tiere, Dinge, Kamera, Wetter. Keine Spielregeln, nur Darstellung und Physik.
import { T, Engine, lerp, clamp, ease, rnd, pick } from './engine.js';
import { loadPet, Pet } from './pet.js';
import { Room } from './room.js';
import { props } from './props.js';
import { Fx } from './fx.js';
import { wear } from './wear.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// Standardplätze der 24 Möbel: x, z (Boden) bzw. x, y (Wand/Decke), Drehung
const WALL = { 1: 1, 2: 1, 21: 1 }, HANG = { 6: 1, 18: 1, 19: 1 };
const HOME = [[-2.5, .5, .3], [-2.3, 4.3, 0], [0, 5.2, 0], [0, .3, 0], [2.6, .5, -.4], [-3.6, -1.7, .25], [1.3, 4.6, 0], [-3.0, 1.2, .5], [3.3, .1, -.4], [2.2, -.7, 0], [3.9, -1.7, -.2], [-3.6, 1.6, .5], [3.4, 1.2, -.7], [-2.2, -.4, .3], [2.0, 1.3, -.4], [-1.9, 1.7, .2], [1.9, 1.8, -.3], [-1.6, 1.9, 0], [-1.7, 4.4, 0], [0, 4.6, 0], [-4.2, .3, .7], [2.4, 4.2, 0], [1.8, .3, -.2], [-3.4, .0, .5]];
const FLOOR = 4.4;
export class World {
  constructor(canvas, quality, on = {}) {
    this.on = on; this.eng = new Engine(canvas, quality); this.scene = this.eng.scene; this.room = new Room(this.eng); this.fx = new Fx(this.scene); this.fx.k = this.eng.q.fx; this.mates = []; this.balls = []; this.decor = new T.Group(); this.mess = new T.Group(); this.green = new T.Group(); this.hand = new T.Group(); this.scene.add(this.decor, this.mess, this.green, this.hand);
    this.cam = { p: V(0, 2.3, 9), l: V(0, 1.6, 0), f: 34 }; this.shake = 0; this.tilt = V(); this.tiltTo = V(); this.view = 'pet'; this.ray = new T.Raycaster(); this.t = 0; this.jobs = []; this.weather = { kind: 'klar', cloud: .35 }; this.mini = null; this.day = 1;
    this.eng.onTier = q => { this.fx && (this.fx.k = q.fx); this.pet?.setShells(q.shells); this.mates.forEach(m => m.setShells(Math.min(8, q.shells))); this.room.key.shadow.mapSize.set(q.shadow, q.shadow); this.room.key.shadow.map?.dispose(); this.room.key.shadow.map = null; };
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(20,8,30,.62)'); g.addColorStop(.5, 'rgba(20,8,30,.34)'); g.addColorStop(1, 'rgba(20,8,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.blobMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }); this.blobGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.foam = null; this.tool = null;
  }
  blob(o, s = 1.9) { const m = new T.Mesh(this.blobGeo, this.blobMat); m.scale.set(s, 1, s * .8); m.renderOrder = 1; m.userData.of = o; this.scene.add(m); (this.blobs = this.blobs || []).push(m); return m; }
  async boot(p, roomId) { await Promise.all([props.load(), this.room.show(roomId), this.setPet(p)]); this.foam = props.many ? this.makeFoam() : null; }
  // ---------- Tiere ----------
  async setPet(p) {
    const sp = p.species; if (!this.pet || this.pet.species !== sp) { const d = await loadPet(sp), n = new Pet(this.eng, d, sp); await props.load(); if (this.pet) { n.group.position.copy(this.pet.group.position); this.drop(this.pet); } this.pet = n; this.scene.add(n.group); n.blob = this.blob(n); n.size = n.sizeTo = 1; }
    this.dress(this.pet, p); return this.pet;
  }
  dress(o, p) { o.setLook({ color: p.color, pattern: p.pattern, eyes: p.eyes, appearance: p.appearance, accessory: p.outfit?.head }); o.setStage(MimoriModel.evolve(p)); wear(o, p.outfit); }
  drop(o) { if (o.blob) { o.blob.removeFromParent(); this.blobs = this.blobs.filter(b => b !== o.blob); } o.dispose(); }
  async setMates(list) {
    const key = JSON.stringify(list.map(m => [m.memberId, m.species, m.color, m.pattern, m.eyes, m.appearance, m.outfit, m.xp > 34])); if (key === this.mateKey) return; this.mateKey = key; const at = [[-1.75, -.55], [1.75, -.55], [0, -1.7]], out = [];
    for (const [i, m] of list.entries()) { const d = await loadPet(m.species), o = new Pet(this.eng, d, m.species, { shells: Math.min(8, this.eng.q.shells) }); this.dress(o, m); o.sizeTo *= .9; o.data_ = m; o.home = at[i]; o.group.position.set(at[i][0], 0, at[i][1]); o.group.rotation.y = -at[i][0] * .22; out.push(o); } if (this.mateKey !== key) { out.forEach(o => o.dispose()); return; }
    this.mates.forEach(m => this.drop(m)); this.mates = out; out.forEach(o => { this.scene.add(o.group); o.blob = this.blob(o); }); this.mates.forEach(m => m.group.visible = !this.mini);
  }
  walk(x, z, o = {}) { return new Promise(r => { this.way = { x, z, run: o.run, v: o.v || (o.run ? 4.2 : 2.1), done: r, face: o.face || 0, y: o.y || 0 }; }); }
  home() { return this.walk(0, 0, { run: true }); }
  // ---------- Räume ----------
  async go(i, dir = 1) {
    if (this.moving) return false; this.moving = true; const E = this.eng; E.blurTo = .9; this.slide = { d: dir, t: 0 }; this.pet.loop('run'); this.pet.group.rotation.y = dir * 1.1;
    const ready = this.room.load(i); await new Promise(r => setTimeout(r, 260)); try { await ready; await this.room.show(i); } catch (e) { E.blurTo = 0; this.moving = false; this.slide = null; this.pet.loop(null); this.pet.group.position.set(0, 0, 0); throw e; }
    this.clearBalls(); this.pet.group.position.set(-dir * 2.6, 0, 0); this.slide = null; E.blurTo = 0; this.way = null; this.moving = false; this.setNight(this.isNight); this.on.room?.(i); await this.walk(0, 0, { run: true }); return true;
  }
  setNight(on, now) { this.isNight = on; this.room.night(on, now); }
  sky(hour) { const d = Math.max(0, 1 - Math.abs(hour - 19.3) / 1.6, 1 - Math.abs(hour - 6.8) / 1.3), u = this.room.sky.material.uniforms; u.uDusk.value = clamp(d) * .9; u.uCloud.value = this.weather.cloud; }
  setWeather(kind) { this.weather = { kind, cloud: { klar: .3, wolkig: .75, regen: 1, gewitter: 1, schnee: .9 }[kind] ?? .3 }; }
  get outdoor() { return this.room.meta?.sky === 1; }
  setDecor(ids, spots = {}) {
    this.decor.clear(); (ids || []).forEach(id => { const n = 'd' + id; if (!props.has(n)) return; const m = props.mesh(n), h = spots[id] || HOME[id]; m.userData.id = id; this.place(m, h); if (id === 3) { m.receiveShadow = true; m.castShadow = false; } this.decor.add(m); });
  }
  place(m, h) { const id = m.userData.id; m.userData.at = [...h]; const [a, b, r] = h; if (WALL[id]) m.position.set(a, b, -2.62), m.rotation.y = 0; else if (HANG[id]) m.position.set(a, b, -.9), m.rotation.y = r; else m.position.set(a, id === 3 ? .015 : 0, b), m.rotation.y = r; }
  setMess(n) { while (this.mess.children.length > n) { const m = this.mess.children.pop(); m.parent = null; } const at = [[-1.45, 1.35], [1.5, 1.5], [-.75, 2.1], [2.2, .7]]; while (this.mess.children.length < n) { const i = this.mess.children.length, m = props.mesh('haufen'); m.position.set(at[i][0], 0, at[i][1]); m.rotation.y = i * 1.7; m.scale.setScalar(.01); m.userData.s = .85 + i * .05; this.mess.add(m); } }
  setGarden(garden, model) {
    this.green.clear(); if (this.room.id !== 4 || !garden) return; const S = this.room.spots; garden.forEach((g, i) => { const s = S['beet' + i]; if (!s) return; if (!g) return; const k = model.growth(g), n = k >= 1 ? 3 : 2; for (let j = 0; j < n; j++) { const x = s[0] + (j - (n - 1) / 2) * .42, m = props.mesh(k >= 1 ? 'f_' + g.c : k > .45 ? 'busch' : k > .12 ? 'trieb' : 'saat'); m.position.set(x, s[1] + (k >= 1 ? .22 : 0), s[2] + (j % 2) * .12); const z = k >= 1 ? .95 : k > .45 ? .45 + k * .35 : .6 + k; m.scale.setScalar(z); m.rotation.y = j * 1.3; m.userData.ripe = k >= 1; m.userData.bed = i; this.green.add(m); } });
  }
  // ---------- Dinge in der Hand, werfen, füttern ----------
  hold(name, s = 1) { this.letGo(); const m = props.mesh(name); m.scale.setScalar(s); m.userData.base = s; this.hand.add(m); this.held = m; m.position.set(0, -3, 3); return m; }
  letGo() { if (this.held) { this.held.removeFromParent(); this.held = null; } }
  // Bildpunkt (−1…1) auf eine Ebene vor dem Tier legen
  onPlane(nx, ny, z = 1.1) { this.ray.setFromCamera(new T.Vector2(nx, ny), this.eng.camera); const r = this.ray.ray, t = (z - r.origin.z) / r.direction.z; return r.at(t, V()); }
  onFloor(nx, ny) { this.ray.setFromCamera(new T.Vector2(nx, ny), this.eng.camera); const r = this.ray.ray; if (r.direction.y > -.02) return null; return r.at(-r.origin.y / r.direction.y, V()); }
  aim(nx, ny) { this.ray.setFromCamera(new T.Vector2(nx, ny), this.eng.camera); return this.ray; }
  moveHeld(nx, ny, z = 1.15) { if (this.held) { this.held.position.copy(this.onPlane(nx, ny, z)); } }
  hitPet(nx, ny) { this.aim(nx, ny); let b = this.pet.hit(this.ray.ray); if (b) b.pet = this.pet; for (const m of this.mates) { const h = m.group.visible && m.hit(this.ray.ray); if (h && (!b || h.z < b.z)) { b = h; b.pet = m; } } return b; }
  hitSpot(nx, ny, max = .12) { let best = null, d0 = max; for (const [n, p] of Object.entries(this.room.spots)) { const s = this.project(V(...p)), d = Math.hypot((s.nx - nx) * Math.min(1.6, this.eng.aspect), s.ny - ny); if (d < d0) { d0 = d; best = n; } } return best; }
  hitIn(group, nx, ny) { this.aim(nx, ny); const h = this.ray.intersectObjects(group.children, true)[0]; return h ? h.object : null; }
  project(v) { const p = v.clone().project(this.eng.camera); return { nx: p.x, ny: p.y, x: (p.x * .5 + .5) * innerWidth, y: (.5 - p.y * .5) * innerHeight, z: p.z }; }
  // Fliegt im Bogen zum Ziel (z. B. Essen zum Maul)
  fly(name, from, to, o = {}) { const m = typeof name === 'string' ? props.mesh(name) : name; this.scene.add(m); m.scale.setScalar(o.s || 1); return new Promise(r => this.job(o.d || .5, k => { const q = typeof to === 'function' ? to() : to; m.position.lerpVectors(from, q, k); m.position.y += Math.sin(k * Math.PI) * (o.h ?? .7); m.rotation.y = k * 5 * (o.spin ?? 1); }, () => { if (!o.keep) m.removeFromParent(); r(m); })); }
  job(d, f, done) { this.jobs.push({ t: 0, d, f, done }); }
  ball(name = 'ball', pos, vel) { const m = props.mesh(name); m.scale.setScalar(.95); m.position.copy(pos || V(1.4, .3, 1)); this.scene.add(m); const b = { m, v: vel || V(), r: .29, name }; this.balls.push(b); b.blob = this.blob({ group: m, ball: 1 }, .8); if (this.balls.length > 3) this.killBall(this.balls[0]); return b; }
  killBall(b) { b.m.removeFromParent(); b.blob.removeFromParent(); this.blobs = this.blobs.filter(x => x !== b.blob); this.balls = this.balls.filter(x => x !== b); }
  clearBalls() { [...this.balls].forEach(b => this.killBall(b)); }
  stepBall(b, dt) {
    const p = b.m.position, v = b.v; v.y -= 11 * dt; p.addScaledVector(v, dt); let hit = 0; if (p.y < b.r) { p.y = b.r; if (v.y < -.8) hit = -v.y; v.y = -v.y * .68; if (Math.abs(v.y) < .5) v.y = 0; v.x *= 1 - 1.1 * dt; v.z *= 1 - 1.1 * dt; } const X = this.eng.aspect < 1 ? 2.1 : 4.6; if (Math.abs(p.x) > X) { p.x = Math.sign(p.x) * X; hit = Math.abs(v.x); v.x *= -.75; } if (p.z < -2.2) { p.z = -2.2; hit = Math.abs(v.z); v.z *= -.7; } if (p.z > 3.4) { p.z = 3.4; v.z *= -.7; } if (p.y > 5.8) { p.y = 5.8; v.y *= -.5; }
    b.m.rotation.x += v.z * dt * 3; b.m.rotation.z -= v.x * dt * 3; if (hit > .8) this.on.bounce?.(b, hit);
    const q = this.pet.group.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d < .75 && p.y < 2.3 && !b.cool) { b.cool = .35; const s = Math.hypot(v.x, v.z, v.y); this.on.ballPet?.(b, s, V(dx, 0, dz).normalize(), p.y); } if (b.cool) b.cool = Math.max(0, b.cool - dt);
  }
  // ---------- Schaum beim Baden ----------
  makeFoam() { const m = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), new T.MeshPhysicalMaterial({ color: '#fbfdff', roughness: .25, clearcoat: .6, emissive: '#9fb4d0', emissiveIntensity: .18 }), 90); m.count = 0; m.frustumCulled = false; this.foamP = []; this.scene.add(m); return m; }
  addFoam(p) { if (this.foamP.length > 88) return; for (let i = 0; i < 2; i++) this.foamP.push({ p: p.clone().add(V(rnd(-.16, .16), rnd(-.14, .14), rnd(-.02, .16))), s: 0, to: rnd(.09, .19) }); }
  washFoam(p, r = .55) { let n = 0; for (const f of this.foamP) if (f.to && f.p.distanceTo(p) < r) { f.to = 0; n++; } return n; }
  drawFoam(dt) { const F = this.foamP; if (!F || (!F.length && !this.foam.count)) return; const M = this._m = this._m || new T.Matrix4(); this.foamP = F.filter(f => f.to || f.s > .01); this.foamP.forEach((f, i) => { f.s += (f.to - f.s) * Math.min(1, dt * (f.to ? 8 : 5)); if (!f.to) f.p.y -= dt * 1.1; M.makeScale(f.s, f.s, f.s).setPosition(f.p); this.foam.setMatrixAt(i, M); }); this.foam.count = this.foamP.length; this.foam.instanceMatrix.needsUpdate = true; }
  // ---------- Kamera ----------
  frame(dt) {
    const c = this.eng.camera, p = this.eng.aspect < 1, q = this.pet.group.position; let P, L, f; const bot = this.sheet || 0, big = Math.max(1, (this.pet.mag || 1) * .72);
    if (this.miniCam) { const m = this.miniCam; P = m.p; L = m.l; f = m.f; } else if (this.view === 'face') { P = V(q.x, 2.0, p ? 5.6 : 5.2); L = V(q.x, 1.72 - bot * .9, 0); f = p ? 34 : 30; } else if (this.view === 'style') { P = V(q.x + .2, 1.9, p ? 8 : 6.6); L = V(q.x + (p ? 0 : 1.1), p ? .55 : 1.25, 0); f = p ? 38 : 32; } else if (this.view === 'wide') { P = V(0, 3.4, p ? 11.5 : 9.8); L = V(0, p ? 1.5 : 1.5, 0); f = p ? 48 : 40; }
    else { P = V(q.x * .45, 2.25 + (big - 1) * .8, (p ? 8.7 : 8.4) * big); L = V(q.x * .5, (p ? 1.22 : 1.42) + (big - 1), 0); f = p ? 41 : 33; }
    const C = this.cam, k = 1 - Math.exp(-dt * (this.miniCam ? this.miniCam.k || 10 : 4.5)); C.p.lerp(P, k); C.l.lerp(L, k); C.f = lerp(C.f, f, k); this.tilt.lerp(this.tiltTo, 1 - Math.exp(-dt * 3)); this.shake *= Math.exp(-dt * 6);
    const s = this.shake, sl = this.slide ? (this.slide.t += dt, -this.slide.d * ease(clamp(this.slide.t / .3)) * 2.4) : 0; c.position.set(C.p.x + this.tilt.x * .35 + rnd(-s, s) + sl * -1, C.p.y + this.tilt.y * .18 + rnd(-s, s), C.p.z); c.lookAt(C.l.x + sl * -.6, C.l.y + rnd(-s, s) * .5, C.l.z); c.fov = C.f; c.updateMatrixWorld();
  }
  update(dt) {
    this.t += dt; const P = this.pet, g = P.group;
    if (this.way && !this.mini) {
      const w = this.way, dx = w.x - g.position.x, dz = w.z - g.position.z, d = Math.hypot(dx, dz); if (d < .06) { g.position.x = w.x; g.position.z = w.z; this.way = null; P.loop(null); this.faceTo = w.face; w.done(true); } else { const s = Math.min(d, w.v * dt); g.position.x += dx / d * s; g.position.z += dz / d * s; P.base_ !== (w.run ? 'run' : 'walk') && P.loop(w.run ? 'run' : 'walk'); this.faceTo = Math.atan2(dx, dz); }
    }
    if (this.faceTo !== undefined && !this.mini) { let r = (this.faceTo - g.rotation.y + Math.PI) % (Math.PI * 2) - Math.PI; if (r < -Math.PI) r += Math.PI * 2; g.rotation.y += r * (1 - Math.exp(-dt * 10)); }
    const jobs = this.jobs; this.jobs = []; const rest = jobs.filter(j => { j.t += dt; const k = clamp(j.t / j.d); j.f && j.f(k, dt); if (k >= 1) { j.done && j.done(); return false; } return true; }); this.jobs = rest.concat(this.jobs);
    P.light = this.room.petLight; P.update(dt); for (const m of this.mates) if (m.group.visible) { m.light = P.light; m.lookTo.copy(P.lookTo).multiplyScalar(.6); m.update(dt); }
    for (const b of this.blobs || []) { const o = b.userData.of, q = o.group.position; b.visible = o.group.visible !== false && !this.noBlob; if (o.ball) { b.position.set(q.x, .066, q.z); const h = clamp(1 - q.y / 3, .15, 1); b.scale.set(.8 * h, 1, .7 * h); } else { const h = clamp(1 - (o.inner.position.y + q.y) * .45, .2, 1), s = 1.75 * o.size * h * (.7 + o.fat * .3); b.position.set(q.x + o.inner.position.x, .064 + (this.groundY || 0), q.z + .06 + o.inner.position.z); b.scale.set(s, 1, s * .8); } }
    for (const b of this.balls) if (!b.free) this.stepBall(b, dt); for (const m of this.mess.children) { const s = m.scale.x; m.scale.setScalar(s + (m.userData.s - s) * Math.min(1, dt * 7)); if (Math.random() < dt * .8) this.fx.emit('puff', m.position.clone().add(V(0, .6, 0)), { c: '#a7c24a', s: .28, up: .5, v: .1, a: .5, life: 1.6, wob: 1 }); }
    for (const m of this.green.children) if (m.userData.ripe) { m.position.y += Math.sin(this.t * 3 + m.position.x * 9) * .0012; if (Math.random() < dt * .4) this.fx.emit('spark', m.position, { c: '#fff1a0', s: .2, up: .3, hot: 1.6, spread: .25 }); }
    for (const m of this.decor.children) { const i = m.userData.id; if (i === 6 || i === 19) m.rotation.y += dt * .5; }
    if (!this.mini) this.weatherFx(dt); this.drawFoam(dt); this.room.update(dt); this.fx.update(dt); this.eng.grade.warm = lerp(.2, .5, this.room.k) + (this.camWarm || 0); this.frame(dt);
  }
  weatherFx(dt) {
    const w = this.weather.kind, r = this.room.meta || {}, fx = this.fx.k; if (this.outdoor || r.snow) { const snow = r.snow || w === 'schnee', rain = this.outdoor && (w === 'regen' || w === 'gewitter'); if (snow && Math.random() < dt * 14 * fx) this.fx.emit('snow', V(rnd(-5, 5), 5.4, rnd(-2, 3)), { s: .12, up: -.8, v: .1, wob: 1.4, life: 6, floor: .08, rot: 0, spin: 1 }); if (rain) for (let i = 0; i < 3; i++) if (Math.random() < dt * 40 * fx) this.fx.emit('rain', V(rnd(-5, 5), 6, rnd(-2, 3)), { s: .5, up: -9, v: 0, life: .7, rot: 0, c: '#bfe0ff', a: .6 }); }
    if (r.disco && Math.random() < dt * 3) this.fx.emit('dot', V(rnd(-4, 4), rnd(1, 5), rnd(-2, 1)), { c: 'party', s: .3, up: .1, v: .1, a: .5, life: 2, hot: 1.5 });
    if (this.room.id === 7 && Math.random() < dt * 2) this.fx.emit('spark', V(rnd(-4, 4), rnd(2, 5.5), -2), { s: .16, up: 0, v: 0, life: 1.4, c: '#fff4c8', hot: 1.6 });
    if (this.room.id === 10 && this.room.spots.kessel && Math.random() < dt * 6) this.fx.emit('bubble', V(...this.room.spots.kessel), { c: '#9dff8a', s: .22, up: .9, v: .2, wob: 1, life: 1.6 });
    if (this.room.spots.fire && Math.random() < dt * 7) this.fx.emit('dot', V(...this.room.spots.fire), { c: '#ff9a3c', s: .2, up: 1.1, v: .15, hot: 2.4, life: .8 });
  }
  render(dt) { this.eng.render(dt); }
  // Foto genau so, wie es auf dem Bildschirm steht
  snap(max = 1080) { this.eng.render(0); const c = this.eng.canvas, k = Math.min(1, max / Math.max(c.width, c.height)), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o; }
  // kleines Porträt für Karten
  async portrait(p, size = 200) { const d = await loadPet(p.species), o = new Pet(this.eng, d, p.species, { shells: Math.min(12, this.eng.q.shells) }), s = new T.Scene(); this.dress(o, p); o.size = o.sizeTo; for (let i = 0; i < 12; i++) o.update(.05); o.look.set(0, 0); o.blink = 0; o.updateFace(.5, { ...o.face, smile: 1, open: .25, wide: .6, low: .1, brow: .3 }); s.add(o.group); s.environment = this.scene.environment; const k = new T.DirectionalLight('#fff', 2.4); k.position.set(-2, 4, 5); s.add(k, new T.HemisphereLight('#fff', '#a08090', .7)); s.updateMatrixWorld(true); const c = new T.PerspectiveCamera(24, 1, .1, 50); c.position.set(.4, 1.75, 6.4); c.lookAt(0, 1.5, 0); const u = this.eng.shot(s, c, size, size); o.dispose(); return u; }
}
export { V, HOME, WALL, HANG };
