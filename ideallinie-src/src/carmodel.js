// Ein Auto zusammensetzen: Karosserie, Räder, Anbauteile, Licht
import * as THREE from 'three';
import { loadIlm } from './assets.js';
import { paintMaterial, trimMaterial, glassMaterial, LICHT, KIND } from './materials.js';
import { CARS, FINISH } from './data.js';
export const shared = { tx: null, hi: true };
const RIMK = KIND.indexOf('rim');
let blobTex;
function blob() { if (blobTex) return blobTex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const dx = Math.max(0, Math.abs(x - 63.5) / 63.5 - .55) / .45, dy = Math.max(0, Math.abs(y - 63.5) / 63.5 - .7) / .3; const d = Math.min(1, Math.hypot(dx, dy)); im.data[(y * 128 + x) * 4 + 3] = 235 * Math.pow(1 - d, 1.7); } g.putImageData(im, 0, 0); blobTex = new THREE.CanvasTexture(c); return blobTex; }
export class CarModel {
  constructor() { this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); this.wheels = []; this.lod = -1; this.steer = 0; this.spin = 0; this.state = { brake: 0, head: 0, rev: 0, turnL: 0, police: 0 }; }
  /** spec: {car, paint:{c1,c2,c3,fin,liv,dec}, rim, rimCol, wing, scoop, low, police, under, tint} */
  static async create(spec, opt = {}) {
    const C = new CarModel(), def = CARS[spec.car]; C.spec = spec; C.def = def; const tx = shared.tx;
    const [m, r, w, s, lb] = await Promise.all([loadIlm('cars/' + def.body), loadIlm('cars/rim' + (spec.rim ?? def.rim)), spec.wing ? loadIlm('cars/wing' + spec.wing) : null, spec.scoop ? loadIlm('cars/scoop' + (spec.scoop - 1)) : null, spec.police ? loadIlm('cars/lightbar') : null]);
    C.meta = m; const hi = opt.hi ?? shared.hi;
    C.mPaint = paintMaterial(tx, hi); C.mTrim = trimMaterial(tx); C.mGlass = glassMaterial(); C.parts = [];
    const add = (part, mat, parent) => { const me = new THREE.Mesh(part.lod[0], mat); me.userData.lod = part.lod; parent.add(me); C.parts.push(me); return me; };
    for (const p of m.parts) { const me = add(p, p.name === 'paint' ? C.mPaint : p.name === 'glass' ? C.mGlass : C.mTrim, C.body); if (p.name === 'glass') me.renderOrder = 5; else { me.castShadow = true; me.receiveShadow = opt.recv !== false; } }
    if (w) { const g = add(w.parts[0], C.mTrim, C.body); g.castShadow = true; const [y, z, W] = m.wing; g.position.set(0, y, z); g.scale.set(W * .95, 1, 1); }
    if (s) { const g = add(s.parts[0], C.mTrim, C.body); g.position.set(0, m.scoop[0], m.scoop[1]); }
    if (lb) { const g = add(lb.parts[0], C.mTrim, C.body); g.position.set(0, m.roof[0], m.roof[1]); }
    const wr = m.wr; C.wr = wr; C.wheelbase = m.fa - m.ra;
    for (let i = 0; i < 4; i++) { const front = i < 2, sx = i % 2 ? -1 : 1; const st = new THREE.Group(), sp = new THREE.Group(); const me = add(r.parts[0], C.mTrim, sp); me.castShadow = true; const wd = (front ? .125 : .145) / .36 * (m.max[0] > 1.05 ? 1.08 : 1); me.scale.set(sx * wd, wr, sx * wr); st.add(sp); st.position.set(sx * (front ? m.tf : m.tr), wr, front ? m.fa : m.ra); C.root.add(st); C.wheels.push({ st, sp, base: st.position.clone(), front }); }
    // sx<0 spiegelt ueber x und z zugleich = Drehung, Flaechen bleiben richtig herum
    const sh = new THREE.Mesh(new THREE.PlaneGeometry((m.max[0]) * 2.5, (m.max[2] - m.min[2]) * 1.16), new THREE.MeshBasicMaterial({ map: blob(), color: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, .025, (m.max[2] + m.min[2]) / 2); sh.renderOrder = 1; C.root.add(sh); C.shadow = sh;
    const u = C.mPaint.userData.u; u.uBox.value.set(m.min[2], m.max[2], .1, m.max[1]); u.uHW.value = m.max[0];
    C.apply(spec); C.setLod(opt.lod ?? 0); C.lights(); return C;
  }
  apply(sp) {
    this.spec = sp; const p = sp.paint, u = this.mPaint.userData.u, k = this.mTrim.userData.u, F = FINISH[p.fin] || FINISH.metallic;
    u.uC1.value.set(p.c1); u.uC2.value.set(p.fin === 'pearl' ? (p.c4 || p.c2) : p.c2); u.uC3.value.set(p.c3 || '#ffffff'); u.uFin.value.set(F.met, F.rgh, F.flk, F.pearl || 0); u.uLiv.value = p.liv || 0; u.uDec.value = p.decTex || shared.tx.blank;
    if (this.mPaint.clearcoat !== undefined) { this.mPaint.clearcoat = F.coat; this.mPaint.clearcoatRoughness = F.crgh ?? .035; }
    const setK = (n, c, r, m) => { const i = KIND.indexOf(n), q = new THREE.Color(c); k.uKC.value[i].set(q.r, q.g, q.b, r); k.uKM.value[i] = m; };
    const rc = sp.rimCol || '#b9bcc2'; setK('rim', rc, .22, 1); setK('accent', p.int || '#7a0c0a', .55, 0); setK('brake', sp.caliper || '#b01210', .3, .1);
    if (sp.wingCol) setK('wing', sp.wingCol, .3, .3); else setK('wing', '#1a1a1c', .28, .2);
    this.mGlass.opacity = [.38, .6, .8, .93][sp.tint || 0];
    u.uUnder.value.set(sp.under || '#000000'); if (sp.under) u.uUnder.value.multiplyScalar(1.6);
    if (sp.under && !this.glow) { const g = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6.6), new THREE.MeshBasicMaterial({ map: blob(), color: sp.under, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); g.material.map = glowTex(); g.rotation.x = -Math.PI / 2; g.position.y = .03; g.renderOrder = 2; this.root.add(g); this.glow = g; }
    if (this.glow) { this.glow.visible = !!sp.under; if (sp.under) this.glow.material.color.set(sp.under).multiplyScalar(1.5); }
    const low = sp.low || 0; this.low = low; this.body.position.y = -low;
  }
  setLod(l) { if (l === this.lod) return; this.lod = l; for (const m of this.parts) m.geometry = m.userData.lod[Math.min(l, m.userData.lod.length - 1)]; }
  lights(t = 0) {
    const E = this.mTrim.userData.u.uKE.value, s = this.state, set = (k, r, g, b, i) => E[LICHT[k]].set(r * i, g * i, b * i);
    set('head', .85, .93, 1, s.head ? 9 : .25); set('drl', .85, .93, 1, s.head ? 3 : 1.4); set('bk', 1, .03, .015, s.brake ? 9 : s.head ? 2.2 : .15); set('rev', 1, 1, 1, s.rev ? 4 : 0); set('turn', 1, .4, .02, .12); set('dash', .1, .7, 1, s.head ? .8 : .2);
    const f = Math.floor(t * 7) % 4; set('red', 1, .02, .02, s.police ? (f < 2 ? 16 : .3) : .05); set('blue', .05, .2, 1, s.police ? (f >= 2 ? 20 : .3) : .05);
  }
  /** Raeder: Lenkwinkel, Drehwinkel, Federweg je Rad */
  pose(steer, spin, comp) { for (let i = 0; i < 4; i++) { const w = this.wheels[i]; if (w.front) w.st.rotation.y = steer; w.sp.rotation.x = spin; w.st.position.y = w.base.y + (comp ? comp[i] : 0); } }
  road(x, z, off, ac) { this.mPaint.userData.u.uRoad.value.set(x, z, off, ac); this.mTrim.userData.u.uRoad.value.set(x, z, off, ac); this.mGlass.userData.u.uRoad.value.set(x, z, off, ac); }
  dirt(v) { this.mPaint.userData.u.uDirt.value = v; this.mTrim.userData.u.uDirt.value = v; }
  dispose() { this.root.removeFromParent(); this.mPaint.dispose(); this.mTrim.dispose(); this.mGlass.dispose(); this.shadow.geometry.dispose(); this.shadow.material.dispose(); if (this.glow) { this.glow.geometry.dispose(); this.glow.material.dispose(); } }
}
let gt; export function glowTex() { if (gt) return gt; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(.6, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace; return gt; }
