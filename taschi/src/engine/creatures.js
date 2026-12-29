// Taschi creature builder: nine body plans (biped, quad, sprout, bird, fish,
// serpent, golem, insect, wisp) combined with feature parts (ears, crests,
// tails, wings, horns, shells, manes, patterns …). Every species also gets
// seeded proportions, so related forms share a design language but no two
// species are identical. Parts are pivots that the animator moves.
import { THREE as T3 } from './three.js';
import { Builder, matrix, lumpy, fineThree, fineCapsule, fineLathe } from './geometry.js';
// feinere Rundungen (siehe geometry.js › fineThree)
const THREE = fineThree(T3), capsule = fineCapsule, lathe = fineLathe;
import { outlineMaterial, glowMaterial, modernToon } from './materials.js';
import { toonGradient } from './textures.js';
import { SPECIES } from '../data/species.js';
import { TYPES } from '../data/types.js';
import { createRng } from '../core/rng.js';
import { buildZotikRig } from './zotik.js';
import { globalCam } from './cam.js';
import { organicCreature, modelPlan } from './organic.js';

const C = (c) => new THREE.Color(c);
const shade = (c, f) => C(c).multiplyScalar(f).getHex();
const mix = (a, b, t) => C(a).lerp(C(b), t).getHex();

const FLYERS = new Set(['bird', 'wisp', 'fish']);
// evolution stage (1 = basic) – later stages get modern energy effects
let STAGE = null, ROOT = null;
function evoIndex() {
  if (STAGE) return;
  const from = {}; for (const [k, v] of Object.entries(SPECIES)) if (v.evo && v.evo.to) from[v.evo.to] = k;
  STAGE = {}; ROOT = {}; for (const k in SPECIES) { let n = 1, c = k; while (from[c] && n < 4) { c = from[c]; n++; } STAGE[k] = n; ROOT[k] = c; }
}
export function stageOf(id) { evoIndex(); return STAGE[id] || 1; }
// base form of an evolution line – the whole line shares one design
function rootOf(id) { evoIndex(); return ROOT[id] || id; }
const pick = (r, a) => a[r.int(0, a.length - 1)];
const TYPE_CREST = { feuer: 'flame', pflanze: 'leaf', elektro: 'spark', wasser: 'fin', eis: 'crystal', gestein: 'crystal', flug: 'feather', geist: 'halo', erde: 'horn', normal: 'tuft' };
const TYPE_TAIL = { feuer: 'flame', pflanze: 'leaf', elektro: 'spike', wasser: 'fin', eis: 'spike', gestein: 'spike', flug: 'feather', geist: 'wisp', erde: 'bushy', normal: 'bushy' };
// Generated lines (form_*) used to share 16 designs across 12 lineages. Each line now
// gets its own signature (colours from its type, ears, tail, crest, markings), so
// every Taschi family is recognisable – original designs, no copied creatures.
function signature(id, sp, look) {
  const root = rootOf(id), r = createRng('sig:' + root), st = stageOf(id);
  const th = {}; C(parseInt(((TYPES[sp.type] || {}).color || '#c7b98f').slice(1), 16)).getHSL(th);
  const hue = th.h + (r.next() - 0.5) * 0.16, split = pick(r, [0.5, 0.42, 0.58, 0.12, -0.12]);
  const main = new THREE.Color().setHSL((hue + 1) % 1, 0.46 + r.next() * 0.2 + st * 0.04, 0.6 - st * 0.06 + (r.next() - 0.5) * 0.12).getHex();
  const acc = new THREE.Color().setHSL((hue + split + 1) % 1, 0.55 + r.next() * 0.2, 0.42 + r.next() * 0.12).getHex();
  const belly = new THREE.Color().setHSL((hue + 0.05 + 1) % 1, 0.35, 0.86).getHex();
  const F = { ...(look.features || {}) }, plan = look.plan;
  if (!['fish', 'serpent', 'wisp', 'golem'].includes(plan)) F.ears = pick(r, sp.type === 'elektro' ? ['pointy', 'round', 'tuft', null] : ['pointy', 'round', 'long', 'tuft', 'pointy', null]) || undefined;
  const yellow = ((hue % 1) + 1) % 1 > 0.07 && ((hue % 1) + 1) % 1 < 0.21;
  if (yellow && F.ears === 'long') F.ears = 'round';
  if (!['fish', 'bird'].includes(plan)) F.tail = pick(r, [TYPE_TAIL[sp.type] || 'bushy', 'bushy', 'thin', 'ringed', 'spike', 'fin']);
  if (!F.crest || r.next() < 0.5) F.crest = r.next() < 0.6 ? TYPE_CREST[sp.type] || 'tuft' : pick(r, ['tuft', 'horn', 'star', 'feather', 'spark']);
  F.pattern = pick(r, ['stripes', 'spots', undefined, undefined]);
  if (st >= 2 && r.next() < 0.5) F.mane = true;
  if (st >= 3 && !F.horns && r.next() < 0.5) F.horns = 2;
  return { colors: [main, acc, belly], F };
}

// Moderner Toon-Look (materials.js › modernToon): weiche Abstufung, Randlicht, dezenter Glanz
// skin: Fell, Schuppen oder Stein je nach Bauart und Typ
function creatureMaterial(plan, type) {
  const skin = plan === 'golem' || type === 'gestein' ? 'stone' : ['fish', 'serpent'].includes(plan) || (plan === 'quad' && type === 'wasser') ? 'scale' : ['wisp', 'insect'].includes(plan) || type === 'geist' || type === 'eis' ? '' : 'fur';
  return modernToon(new THREE.MeshToonMaterial({ vertexColors: true, emissive: 0x000000 }), { rim: 0.24, sheen: { stone: 0.05, scale: 0.26, fur: 0.07, '': 0.2 }[skin], skin });
}
// Zotik bleibt beim bisherigen Look
function zotikMaterial() {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: creatureGradient(), emissive: 0x000000 });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', `{
      float rim = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
      gl_FragColor.rgb += vec3(1.0, 0.97, 0.9) * smoothstep(0.55, 1.0, rim) * 0.28;
    }
    #include <tonemapping_fragment>`);
  };
  return m;
}
const STAGE_PROPS = [{ head: 1.12, body: 0.92, leg: 0.88, chunky: 0.96 }, { head: 1, body: 1, leg: 1, chunky: 1 }, { head: 0.9, body: 1.1, leg: 1.14, chunky: 1.08 }];
// Merkmale je Stufe: Stufe 2 bekommt einen Rückenkamm, Stufe 3 zusätzlich Hörner, längeren Kamm, schärferen Blick und eine Aura
function evolveFeatures(F, stage, plan) {
  const body = !['wisp', 'fish', 'serpent', 'insect'].includes(plan);
  if (stage >= 2 && body && !F.spikes && !F.shell && !F.crystal) F.spikes = 3;
  if (stage >= 2 && !F.pattern) F.pattern = stage >= 3 ? 'stripes' : 'spots';
  if (stage >= 3) {
    if (body && !F.horns && plan !== 'bird') F.horns = 2;
    if (F.spikes && F.spikes < 5) F.spikes = 5;
    if (!F.eyes || F.eyes === 'big') F.eyes = 'sharp';
    F.aura = true;
  }
  return F;
}
// gemalte Tiefe: Unterseiten etwas dunkler und satter, Oberseiten heller
function softShade(g) {
  const n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < c.count; i++) { const y = n.getY(i), f = 0.93 + y * 0.1; c.setXYZ(i, c.getX(i) * f, c.getY(i) * (f - Math.max(0, -y) * 0.03), c.getZ(i) * (f - Math.max(0, -y) * 0.01)); }
  return g;
}
let gradient = null;
function creatureGradient() {
  if (gradient) return gradient;
  const data = new Uint8Array([120, 120, 120, 255, 175, 175, 175, 255, 225, 225, 225, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  gradient.magFilter = gradient.minFilter = THREE.NearestFilter; gradient.generateMipmaps = false; gradient.needsUpdate = true;
  return gradient;
}

// Farben und Merkmale einer Art (für den Bauplan in organic.js)
function specOf(id, shiny) {
  const sp = SPECIES[id]; let look = sp.look || { plan: 'quad', colors: [sp.color, shade(sp.color, 0.7), 0xf6eee0], features: {} }, extra = {};
  if (look.plan === 'model') { const m = modelPlan(id, look), t = look.tint, c = [...look.colors]; if (m.extra.color) c[0] = m.extra.color; if (t) { const h = {}; C(c[0]).getHSL(h); c[0] = new THREE.Color().setHSL(t.hue / 360, Math.max(0.42, h.s), Math.min(0.62, h.l)).getHex(); } c[1] = mix(shade(c[0], 0.42), 0x2a2018, 0.35); look = { ...look, plan: m.plan, colors: c, features: m.features }; extra = m.extra; }
  const sig = sp.lineage !== undefined ? signature(id, sp, look) : null, stage = stageOf(id), F = evolveFeatures({ ...(sig ? sig.F : look.features || {}) }, stage, look.plan), colors = [...(sig ? sig.colors : look.colors)];
  if (['slime', 'octo', 'frog'].includes(look.plan)) { if (!(MODEL_SPIKES.has(id))) F.spikes = 0; F.horns = 0; }
  if (shiny) { const h = {}; C(colors[0]).getHSL(h); colors[0] = new THREE.Color().setHSL((h.h + 0.46) % 1, Math.max(0.35, h.s), Math.min(0.7, h.l * 1.1 + 0.05)).getHex(); C(colors[1]).getHSL(h); colors[1] = new THREE.Color().setHSL(0.115, 0.7, 0.5).getHex(); }
  return { sp, F, stage: Math.min(3, stage), plan: look.plan, colors, seed: rootOf(id), extra, shiny, size: look.size || 1 };
}
const MODEL_SPIKES = new Set(['stachelschleim']);
export function createCreature(id, { outline = true, shiny = false } = {}) {
  const sp = SPECIES[id];
  if (sp.look?.plan === 'zotik') return createZotikCreature(sp, outline);
  const spec = specOf(id, shiny), o = organicCreature(id, spec), parts = o.parts;
  parts.eyes = new THREE.Object3D();
  const flyer = FLYERS.has(spec.plan) || (!!spec.F.wings && spec.plan !== 'quad' && spec.plan !== 'biped');
  const cr = new OrganicCreature(o.root, parts, { plan: spec.plan, legs: o.legs, flyer, bodyTop: o.bodyTop, behavior: sp.behavior, size: spec.size, mat: o.mat, meshes: o.meshes, org: o });
  o.root.userData.creature = cr; return cr;
}
function createZotikCreature(sp, outline) {
  const mat = zotikMaterial(), meshes = [];
  const root = new THREE.Group(); root.name = 'creature:zotik';
  const body = new THREE.Group(); root.add(body);
  const z = buildZotikRig((b, parent) => {
    const geo = b.build(), m = new THREE.Mesh(geo, mat); m.castShadow = true; parent.add(m); meshes.push(m);
    if (outline) { const o = new THREE.Mesh(geo, outlineMaterial()); m.add(o); }
  }, { scale: 0.62 });
  root.remove(z.fig); body.add(z.fig);
  const B = z.bones;
  { const tw = new THREE.Group(); tw.position.copy(B.tail.position); tw.rotation.x = B.tail.rotation.x; B.hips.add(tw); tw.add(B.tail); B.tail.position.set(0, 0, 0); B.tail.rotation.set(0, 0, 0); }   // Grundneigung bleibt, die Animation wedelt nur
  // Taschi-Haltung: Arme leicht vom Körper, kampfbereit
  B.armL.rotation.z = -0.15; B.armR.rotation.z = 0.15; B.elbowL.rotation.x = -0.4; B.elbowR.rotation.x = -0.4;
  const parts = { root, body, head: B.head, eyes: B.eyes, tail: B.tail, earL: B.earL, earR: B.earR, armL: B.elbowL, armR: B.elbowR };
  const cr = new Creature(root, parts, { plan: 'biped', legs: [B.thighL, B.thighR], flyer: false, bodyTop: 1.2, behavior: sp.behavior, size: sp.look.size || 1, mat, meshes });
  root.userData.creature = cr;
  return cr;
}

export class Creature {
  constructor(root, parts, info) {
    Object.assign(this, info);
    this.root = root; this.parts = parts;
    this.t = Math.random() * 10; this.blink = 2; this.action = null; this.actionT = 0; this.speed = 0; this.flash = 0;
    this.baseY = this.flyer && this.plan !== 'insect' ? 0.35 : 0;
    this.offset = new THREE.Vector3();
  }
  get object() { return this.root; }
  play(action, duration = 0.6, onDone) { this.action = action; this.actionT = 0; this.actionDur = duration; this.onDone = onDone; }
  hitFlash() { this.flash = 1; }
  setMoving(speed) { this.speed = speed; }
  update(dt) {
    this.t += dt;
    const t = this.t, p = this.parts;
    const moving = this.speed > 0.2;
    const ph = t * (moving ? 9 + this.speed : 2);
    let bob = 0, lean = 0, yaw = 0, lunge = 0, scale = 1, roll = 0;
    // idle breathing
    p.body.scale.set(1 + Math.sin(t * 2.1) * 0.015, 1 + Math.sin(t * 2.1 + 1) * 0.025, 1);
    if (this.flyer) bob = Math.sin(t * 2.6) * 0.08 + this.baseY;
    if (moving && !this.flyer) bob = Math.abs(Math.sin(ph)) * (this.plan === 'sprout' || this.plan === 'biped' ? 0.12 : 0.05);
    // legs
    this.legs.forEach((leg, i) => { leg.rotation.x = moving ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i >= 2 ? Math.PI : 0)) * 0.6 : 0; });
    if (p.armL) { p.armL.rotation.z = Math.sin(t * 2) * 0.08 + (moving ? Math.sin(ph) * 0.3 : 0); p.armR.rotation.z = -Math.sin(t * 2) * 0.08 - (moving ? Math.sin(ph) * 0.3 : 0); }
    if (p.wingL) { const f = this.plan === 'bird' || this.flyer ? (moving ? 14 : 7) : 2; const a = Math.sin(t * f) * (this.plan === 'fish' ? 0.35 : 0.55); p.wingL.rotation.z = -a; p.wingR.rotation.z = a; }
    if (p.tail) { p.tail.rotation.y = Math.sin(t * (moving ? 7 : 2.4)) * 0.35; p.tail.rotation.x = Math.sin(t * 1.3) * 0.08; }
    if (p.earL) { const tw = Math.max(0, Math.sin(t * 0.9) - 0.92) * 8; p.earL.rotation.z = tw * 0.3; p.earR.rotation.z = -Math.max(0, Math.sin(t * 0.9 + 2) - 0.92) * 2.4; }
    if (p.head) { p.head.rotation.y = Math.sin(t * 0.6) * 0.18; p.head.rotation.x = Math.sin(t * 1.1) * 0.04; }
    if (p.halo) p.halo.rotation.z = t;
    if (p.aura) { const b = p.aura.userData.base || 0.1; p.aura.material.opacity = b + Math.sin(t * 3) * b * 0.4; }
    if (p.orbit) p.orbit.rotation.y = t * 1.6;
    if (this.plan === 'serpent' || this.plan === 'fish') roll = Math.sin(t * 2) * 0.06;
    // actions
    if (this.action) {
      this.actionT += dt;
      const u = Math.min(1, this.actionT / this.actionDur);
      switch (this.action) {
        case 'attack': lunge = Math.sin(u * Math.PI) * 1.1; lean = Math.sin(u * Math.PI) * 0.3; break;
        case 'special': bob += Math.sin(u * Math.PI) * 0.8; yaw = u * Math.PI * 2; scale = 1 + Math.sin(u * Math.PI) * 0.15; break;
        case 'hit': lunge = -Math.sin(u * Math.PI) * 0.45; lean = -Math.sin(u * Math.PI) * 0.25; roll = Math.sin(u * Math.PI * 4) * 0.12; break;
        case 'faint': lean = -u * 1.4; bob -= u * 0.4; scale = 1 - u * 0.25; break;
        case 'happy': bob += Math.abs(Math.sin(u * Math.PI * 2)) * 0.5; yaw = Math.sin(u * Math.PI * 2) * 0.6; break;
        case 'cry': lean = -Math.sin(u * Math.PI) * 0.35; scale = 1 + Math.sin(u * Math.PI) * 0.12; if (p.head) p.head.rotation.x = -Math.sin(u * Math.PI) * 0.4; break;
        case 'sleep': lean = 0.2; bob -= 0.1; break;
        case 'appear': scale = u; break;
      }
      if (u >= 1 && this.action !== 'faint' && this.action !== 'sleep') { const cb = this.onDone; this.action = null; this.onDone = null; cb && cb(); }
      else if (u >= 1 && this.onDone) { const cb = this.onDone; this.onDone = null; cb(); }
    }
    p.body.position.set(0, bob, lunge);
    p.body.rotation.set(lean, yaw, roll);
    const s = scale;
    p.body.scale.multiplyScalar(s);
    // blink
    this.blink -= dt;
    p.eyes.scale.y = this.blink < 0.1 ? 0.12 : (this.action === 'faint' ? 0.15 : 1);
    if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.5;
    // hit flash
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 3.5); this.mat.emissive.setRGB(this.flash * 0.9, this.flash * 0.25, this.flash * 0.2); }
  }
  setTint(r, g, b) { this.mat.emissive.setRGB(r, g, b); }
  dispose() { this.mat.dispose(); this.root.traverse(o => { if (o.isMesh && o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); }
}

// Display scale for battle/overworld based on species size.
export function displayScale(id, context = 'battle') {
  const look = SPECIES[id]?.look, size = look?.size || 1;
  // gebaute Taschis wachsen mit jeder Entwicklungsstufe sichtbar (Modelle bringen ihre Größe selbst mit)
  const s = Math.min(1.75, (0.75 + size * 0.55) * (look?.plan === 'model' ? 1 : [0.92, 1.03, 1.1][Math.min(3, stageOf(id)) - 1]));
  return context === 'battle' ? s * 1.05 : s * 0.62;
}

// Organische Taschis: gleiche Aktionen, dazu Knie, nachschwingender Schweif, Lidschlag und Fell nach Entfernung
const camP = new THREE.Vector3();
class OrganicCreature extends Creature {
  constructor(...a) { super(...a); if (this.plan === 'bird' || this.plan === 'insect') this.baseY = this.plan === 'bird' ? 0.35 : 0.25; }
  update(dt) {
    super.update(dt);
    const p = this.parts, o = this.org, moving = this.speed > 0.2, t = this.t, ph = t * (moving ? 9 + this.speed : 2);
    if (moving && this.plan === 'quad') this.legs.forEach((l, i) => { const a = ph + [0, Math.PI, Math.PI, 0][i % 4] + (this.speed > 4.5 && i > 1 ? 0.7 : 0); l.rotation.x = Math.sin(a) * 0.52; });
    if (this.plan === 'bird') this.legs.forEach(l => { l.rotation.x = 0.7; });
    o.knees.forEach((k, i) => { if (!k) return; const l = this.legs[i], back = this.plan === 'quad' && i > 1 || this.plan === 'biped'; k.rotation.x = this.plan === 'bird' ? 0.5 : moving ? (back ? 1 : 1) * Math.max(0, Math.cos(ph + (this.plan === 'quad' ? [0, Math.PI, Math.PI, 0][i % 4] : i % 2 ? Math.PI : 0))) * 0.75 : 0; void l; });
    for (const [n, d] of [['tail2', 0.6], ['tail3', 1.2]]) if (p[n]) { p[n].rotation.y = Math.sin(t * (moving ? 7 : 2.4) - d) * 0.3; p[n].rotation.x = Math.sin(t * 1.3 - d) * 0.07; }
    if (this.plan === 'octo') this.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 1.6 + i) * 0.08; l.rotation.z = Math.cos(t * 1.4 + i * 1.7) * 0.08; });
    if (o.eyeU) { const b = 1 - p.eyes.scale.y; o.eyeU.uBlink.value += (Math.max(0, Math.min(1, b * 1.15)) - o.eyeU.uBlink.value) * Math.min(1, dt * 28); }
    if (globalCam.cam) { const d = camP.setFromMatrixPosition(globalCam.cam.matrixWorld).distanceTo(this.root.position) / Math.max(0.3, this.root.scale.x), far = d > 20; if (far !== this.far) { this.far = far; o.setFar(far); } if (!o.shells) return; const m = o.shells.userData.max; o.shells.geometry.instanceCount = d < 7 ? m : d < 16 ? Math.ceil(m * 0.6) : d < 30 ? Math.ceil(m * 0.3) : 0; o.shells.visible = o.shells.geometry.instanceCount > 0; }
  }
  dispose() { if (this.gone) return; this.gone = true; for (const m of this.org.mats) m.dispose(); this.org.release(); }
}
