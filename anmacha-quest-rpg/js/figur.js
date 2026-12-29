/* Aetherion – eine Figur in der Welt: Geometrie aus gear.js, Skelett, Bewegung, Umhang, Waffenspur. Waffe und Rüstung folgen der Ausrüstung. */
import * as T from 'three';
import { bodies, figMaterial, B as BN } from './rig.js'; import { buildFigure, WLEN } from './gear.js'; import { moveset, makeBones, Player } from './anims.js'; import { Trail, Cape } from './fx.js'; import { CAST } from './cast.js'; import { GEAR, HEROES } from './data.js';
const V3 = T.Vector3, cache = new Map(); let detail = 1; export const setDetail = d => { detail = d; };
export function geo(look, d = detail) { const k = JSON.stringify(look) + d; let g = cache.get(k); if (!g) { g = buildFigure(look, { detail: d }); cache.set(k, g); if (cache.size > 70) { const f = cache.keys().next().value; const o = cache.get(f); if (!o.uses) { o.dispose(); cache.delete(f); } } } return g; }
/* Aussehen eines Helden mit seiner Ausrüstung; mode: 'kampf' Waffe in der Hand, 'feld' Waffe auf dem Rücken */
export function heldLook(id, eq = {}, mode = 'feld') {
  const D = CAST[id], L = { ...D.look }, w = GEAR[eq.waffe], r = GEAR[eq.ruestung], k = GEAR[eq.kopf], a = GEAR[eq.arm]; if (w) { L.tier = w.tier; if (w.blade) L.blade = w.blade; L.glow = w.glow; L.wtrim = w.wtrim; if (w.cls === 'staff') L.gears = w.tier < 6 ? 1 : 0; }
  if (r) { const t = r.tier; L.metal = r.metal; if (r.cls === 'schwer') { L.plate = 3; L.pauldron = 2; } else if (r.cls === 'mittel') { L.plate = t >= 4 ? Math.max(2, L.plate || 0) : Math.max(1, L.plate || 0); if (t >= 2) L.pauldron = 2; } else if (r.cls === 'leicht' && t >= 3 && !L.pauldron) { L.pauldron = 'l'; L.pauldronL = 1; } if (t >= 6) L.trim = t === 8 ? '#fff0b8' : '#f0d070'; if (t >= 3) L.gem = w?.glow || L.gem; }
  if (k) { if (k.tier === 2 || k.tier === 3 || k.tier >= 7) { L.circlet = 1; L.gem = k.tier === 2 ? '#ff7ab0' : L.gem || '#8af0ff'; } else if (id === 'borin' && k.tier) L.helm = 'open', L.horns = k.tier === 5 ? 1 : 0; } if (a && id === 'aren') { L.shield = a.metal || ['#8a5a34', '#7a7a88', '#6a8a4a', '#8a9ad8', '#b8e4ff', '#a84a34', '#e8f0ff', '#ffe8a0', '#fff4d8'][a.tier]; L.shieldT = a.tier; }
  if (mode === 'feld') L.back = L.weapon; L.weaponIn = mode === 'kampf' ? L.weapon : 'none'; if (mode === 'feld' || mode === 'nackt') { L.weapon = 'none'; if (mode === 'nackt') delete L.shield; } delete L.weaponIn; return L;
}
export class Figur {
  constructor(par, look, o = {}) {
    this.par = par; this.look = look; this.key = look.body || 'm'; this.h = (o.h || 1) * (o.scale || 1); this.w = o.w || 1; const g = this.geo = geo(look, o.detail); g.uses = (g.uses || 0) + 1; this.mat = figMaterial({ skinTex: bodies[this.key].skinTex, gold: look.trim || '#c9a25a' }); this.bones = makeBones(this.key); const m = this.mesh = new T.SkinnedMesh(g, this.mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.add(this.bones[0]); m.scale.set(this.h * this.w, this.h, this.h * this.w); m.updateMatrixWorld(true); m.bind(new T.Skeleton(this.bones, bodies[this.key].inv), new T.Matrix4()); par.add(m); if (o.h < 0.8) this.bones[BN.Head].scale.setScalar(1.28);
    this.M = moveset(this.key, o.move || 'sword'); this.pl = new Player(this.bones); this.pl.play(this.M.C[o.anim || 'stehen'], { fade: 0 }); this.pos = m.position; this.yaw = 0; this.ty = null; if (look.cape && o.cape !== 0) this.cape = new Cape(par, look.cape, look.trimC || look.trim || '#c9973a', this.h); if (o.trail) { this.tr = [new Trail(par, o.trail)]; if (this.M.dual) this.tr.push(new Trail(par, o.trail)); this.wl = WLEN[look.weapon] || 0.8; } this.p = [0, 1, 2, 3, 4].map(() => new V3()); this.vis = true;
  }
  play(n, o = {}) { const c = this.M.C[n]; if (c) { this.pl.play(c, c.loop ? o : { restart: 1, ...o }); this.an = n; } } get done() { return this.pl.done; } get visible() { return this.vis; } set visible(v) { this.vis = v; this.mesh.visible = v; if (this.cape) this.cape.visible = v; }
  bone(n, out = new V3()) { return this.bones[BN[n]].getWorldPosition(out); }
  flash(v) { this.mat.userData.u.uFlash.value = v; }
  update(dt, trail) {
    if (!this.vis) return; if (this.ty != null) { let d = ((this.ty - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; this.yaw += d * Math.min(1, dt * 12); } this.mesh.rotation.y = this.yaw; this.pl.update(dt); const u = this.mat.userData.u.uFlash; if (u.value > 0) u.value = Math.max(0, u.value - dt * 5);
    if (this.cape || this.tr) this.mesh.updateMatrixWorld(true); if (this.cape) { const P = this.p, L = this.bone('upperarm_l', P[0]), R = this.bone('upperarm_r', P[1]), hip = this.bone('pelvis', P[2]), b = P[3].set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); L.lerp(R, 0.18); R.lerp(L, 0.18); L.y += 0.04 * this.h; R.y += 0.04 * this.h; this.cape.update(dt, L, R, b, hip, Figur.wind, this.mesh.position.y); }
    if (this.tr) this.tr.forEach((t, i) => { const hb = this.bones[BN[i ? 'hand_l' : 'hand_r']], a = this.p[0].set((i ? 1 : -1) * 0.088, -0.028, 0), e = this.p[1]; hb.getWorldQuaternion(Figur.q); hb.getWorldPosition(a); const rq = this.rq || (this.rq = {}), k = i ? 'l' : 'r'; if (!rq[k]) rq[k] = new T.Quaternion().setFromRotationMatrix(bodies[this.key].rest[BN['hand_' + k]]).invert(); e.set(0, 0, 1).applyQuaternion(rq[k]).applyQuaternion(Figur.q).multiplyScalar(this.wl * this.h).add(a); t.update(!!trail, a.clone().lerp(e, 0.35), e, dt); });
  }
  dispose() { this.geo.uses--; this.par.remove(this.mesh); this.mat.dispose(); this.mesh.skeleton.dispose(); this.cape?.dispose(); this.tr?.forEach(t => t.dispose()); }
}
Figur.wind = new V3(0.6, 0, 0.4); Figur.q = new T.Quaternion();
export const held = (par, id, eq, mode, o = {}) => new Figur(par, heldLook(id, eq, mode), { h: CAST[id].h, w: CAST[id].w, move: CAST[id].move, ...o });
