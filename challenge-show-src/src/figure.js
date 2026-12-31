// Die Wummel: Skelett, Haut-Material (Muster, Gesicht, Bauch im Shader), Augen mit Lidern, Hut und alle Bewegungen (prozedural, mit Feder-Ohren).
import * as T from 'three'; import { geo, propMat, SHARED, AO_FRAG } from './models.js'; import { BONES } from '../bake/figur.mjs';
export const ARTEN = ['Wummel', 'Bär', 'Hase', 'Katze', 'Drache', 'Axolotl', 'Fuchs', 'Einhorn'];
export const HUETE = ['Ohne Hut', 'Kappe', 'Partyhut', 'Schleife', 'Bommelmütze', 'Antenne', 'Zylinder', 'Krönchen', 'Kochmütze', 'Piratenhut', 'Wikingerhelm', 'Blumenkranz', 'Kopfhörer', 'Cowboyhut', 'Zauberhut', 'Propellerkappe', 'Heiligenschein', 'Astronautenhelm'];
export const MUSTER = ['Uni', 'Ringel', 'Punkte', 'Flecken', 'Verlauf', 'Sterne', 'Blitze', 'Galaxie'];
export const GESICHTER = ['Fröhlich', 'Frech', 'Müde', 'Mutig', 'Verträumt'];
const lin = c => new T.Color(c), HATY = [1.41, 1.41, 1.42, 1.41, 1.41, 1.41, 1.41, 1.41], FLOP = { 12: 0, 17: 0 };
// Gesicht und Muster im Ruhe-Raum (vR): bleibt in jeder Pose scharf
export const SKIN_FN = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float el(vec2 p, vec2 r){ float k0 = length(p/r), k1 = length(p/(r*r)); return k1 < 1e-4 ? -1. : k0*(k0-1.)/k1; }
float aas(float d){ return 1. - smoothstep(-1., 1., d / max(fwidth(d), 1e-4)); }
vec3 skinCol(vec3 p, float reg, vec3 c1, vec3 c2, vec3 c3, float pat, float mouth, float smile, float fk, out float rough, out float glow) {
  glow = 0.; rough = .5; if (reg > .84) { rough = .55; return c2; } if (reg > .5) { rough = .6; return c3 * .25; } if (reg > .17) { rough = .28; return c3; }
  vec3 c = c1; float an = atan(p.x, p.z), y = p.y; vec3 dk = c1 * c1 * .75 + c1 * .1, lt = mix(c1, vec3(1.), .55);
  if (pat > .5 && pat < 1.5) c = mix(c1, c2, aas(abs(fract(y * 4.2 + .25) - .5) - .2));
  else if (pat < 2.5 && pat > 1.5) { vec2 q = vec2(an * 2.6, y * 5.); vec2 g = floor(q); q.x += mod(g.y, 2.) * .5; q = fract(q) - .5; c = mix(c1, c2, aas(length(q) - .24)); }
  else if (pat < 3.5 && pat > 2.5) { float n = n2(vec2(an * 1.7 + 3., y * 3.1)) * .65 + n2(vec2(an * 4., y * 7.)) * .35; c = mix(c1, c2, aas(.56 - n)); }
  else if (pat < 4.5 && pat > 3.5) c = mix(c2, c1, smoothstep(.15, 1.25, y));
  else if (pat < 5.5 && pat > 4.5) { vec2 q = vec2(an * 2., y * 3.8); vec2 g = floor(q); q.x += mod(g.y, 2.) * .5; q = fract(q) - .5; float a = atan(q.x, q.y), s = 6.2832 / 5., b = abs(a - s * floor(a / s + .5)); float d = length(q) * cos(b) * .81 + length(q) * sin(b) * .59 - .16; c = mix(c1, c2, aas(d)); }
  else if (pat < 6.5 && pat > 5.5) { float z = abs(fract(an * 1.6 + abs(fract(y * 2.4) - .5) * .9) - .5) - .13; c = mix(c1, c2, aas(z)); }
  else if (pat > 6.5) { float n = n2(vec2(an * 1.5, y * 2.)) * .6 + n2(vec2(an * 4. + 7., y * 5.)) * .4; c = mix(c1 * .35, c2, smoothstep(.35, .8, n)); vec2 q = vec2(an * 9., y * 16.); float s = h21(floor(q)); float st = step(.86, s) * smoothstep(.22, .0, length(fract(q) - .5)); c += st; glow = st * .8; }
  if (p.z > 0. && abs(p.x) < .5) {
    float face = el(p.xy - vec2(0., 1.075), vec2(.33, .225)), belly = el(p.xy - vec2(0., .62), vec2(.27, .27)); vec3 fc = mix(vec3(.96, .78, .62), c1, .1);
    c = mix(c, fc, aas(belly) * .92); c = mix(c, fc, aas(face));
    vec2 q = p.xy; q.x = abs(q.x); float ck = el(q - vec2(.235, .99), vec2(.06, .036)); c = mix(c, mix(fc, vec3(.95, .28, .28), .55), aas(ck));
    if (fk > .5) { float sd = sign(p.x), tl = fk < 1.5 ? (sd > 0. ? .25 : -.42) : fk < 2.5 ? -.34 : fk < 3.5 ? .5 : -.22, hy = fk < 1.5 ? (sd > 0. ? 1.232 : 1.262) : fk < 2.5 ? 1.222 : fk < 3.5 ? 1.225 : 1.258; vec2 b = q - vec2(.128, hy); b.y -= b.x * tl - b.x * b.x * 3.; float bd = length(vec2(max(abs(b.x) - .042, 0.), b.y)) - (fk > 3.5 ? .009 : .0135); c = mix(c, c1 * c1 * .42 + vec3(.05, .02, .03), aas(bd)); }
    vec2 m = p.xy - vec2(0., .965); if (fk > .5 && fk < 1.5) m.y -= m.x * .28; float o = mouth; m.y -= smile * m.x * m.x * 6. ; float w = .062 + .02 * o; vec2 mm = m + vec2(0., .035 * o);
    float md = o > .06 ? el(mm, vec2(w, .012 + .062 * o)) : max(abs(m.y) - .008, abs(m.x) - w); float mk = aas(md); vec3 mc = vec3(.16, .02, .05); if (o > .06) mc = mix(mc, vec3(.95, .3, .36), aas(el(mm + vec2(0., .04 * o), vec2(w * .7, .032 * o + .004)))); c = mix(c, mc, mk); rough = mix(rough, .25, mk * step(.06, o));
  }
  return c;
}`;
export function skinMat(phys) {
  const m = phys ? new T.MeshPhysicalMaterial({ roughness: 1, metalness: 0, sheen: .55, sheenRoughness: .45, sheenColor: new T.Color('#ffffff'), clearcoat: .22, clearcoatRoughness: .42 }) : new T.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  const u = m.userData.u = { c1: { value: new T.Color() }, c2: { value: new T.Color() }, c3: { value: new T.Color() }, pat: { value: 0 }, mouth: { value: .3 }, fkd: { value: 0 }, smile: { value: 1 }, rim: { value: .5 }, flash: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao; attribute vec4 col; varying float vAo, vReg; varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vAo = ao; vReg = col.r; vR = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo, vReg; varying vec3 vR; uniform vec3 c1, c2, c3; uniform float fkd, pat, mouth, smile, rim, flash; float sR, sG;' + SKIN_FN)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = skinCol(vR, vReg, c1, c2, c3, pat, mouth, smile, fkd, sR, sG);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sR;')
      .replace('#include <emissivemap_fragment>', '{ float f = pow(1. - saturate(dot(normalize(normal), normalize(vViewPosition))), 3.); totalEmissiveRadiance += (c1 * .5 + .12) * f * rim * vAo + diffuseColor.rgb * sG + flash; }')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vReg < .17) { vec3 q = vR * 230.; float a = sin(q.x + sin(q.y * .5)) * sin(q.y) * sin(q.z * 1.1); float k = .05 * smoothstep(9., 3., length(vViewPosition)); normal = normalize(normal + vec3(dFdx(a), dFdy(a), 0.) * -k); }`)
      .replace('#include <aomap_fragment>', AO_FRAG);
  }; m.customProgramCacheKey = () => 'skin' + (phys ? 'P' : 'S'); return m;
}
/* Augen: glänzende Kugeln mit gemalter Iris, Lider in Hautfarbe */
let eyeTex = null, eyeG, lidG, eyeM; const lidMs = new Map();
function eyeParts() {
  if (eyeTex) return; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); const E = (cx, cy, r, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(cx, cy, r, r * 1.05, 0, 0, 7); x.fill(); };
  const g = x.createRadialGradient(128, 150, 10, 128, 132, 78); g.addColorStop(0, '#6a4a34'); g.addColorStop(.75, '#2a1a1c'); g.addColorStop(1, '#150c10'); E(128, 132, 78, g); E(128, 130, 46, '#08060a'); E(103, 98, 23, '#fff'); E(154, 164, 11, 'rgba(255,255,255,.75)');
  eyeTex = new T.CanvasTexture(c); eyeTex.colorSpace = T.SRGBColorSpace; eyeTex.anisotropy = 8;
  eyeG = new T.SphereGeometry(1, 28, 20); const p = eyeG.attributes.position, uv = eyeG.attributes.uv; for (let i = 0; i < p.count; i++) p.getZ(i) > -.05 ? uv.setXY(i, .5 + p.getX(i) * .5, .5 + p.getY(i) * .5) : uv.setXY(i, 0, 0);
  lidG = new T.SphereGeometry(1.07, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2); eyeM = new T.MeshPhysicalMaterial({ map: eyeTex, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, emissive: '#ffffff', emissiveMap: eyeTex, emissiveIntensity: .12 });
}
let hatM; const hatMat = () => hatM || (hatM = propMat());
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class Figure {
  constructor(o = {}) {
    eyeParts(); this.g = new T.Group(); this.root = new T.Group(); this.g.add(this.root); this.mat = skinMat(o.phys !== false); this.lidMat = new T.MeshStandardMaterial({ roughness: .5 }); this.lod = o.lod || 0; this.shadow = o.shadow !== false; this.t = Math.random() * 20; this.run = 0; this.spin = 0; this.sq = 1; this.sqV = 0; this.blink = 1 + Math.random() * 3; this.lean = 0; this.ear = [0, 0]; this.earV = [0, 0]; this.air = 0; this.pose = {}; this.lx = this.lz = null; this.tail = 0; this.k = {};
    this.B = BONES.map(([n]) => { const b = new T.Bone(); b.name = n; return b; }); BONES.forEach(([, p, q], i) => { const a = p >= 0 ? BONES[p][2] : [0, 0, 0]; this.B[i].position.set(q[0] - a[0], q[1] - a[1], q[2] - a[2]); this.B[i].userData.r = this.B[i].position.clone(); (p >= 0 ? this.B[p] : this.root).add(this.B[i]); }); this.root.updateMatrixWorld(true); this.skel = new T.Skeleton(this.B);
    this.head = new T.Group(); this.head.position.y = -.86; this.B[1].add(this.head); this.eyes = []; for (const s of [1, -1]) { const e = new T.Group(); e.position.set(s * .142, 1.115, .338); e.rotation.y = s * .32; e.rotation.x = -.1; const b = new T.Mesh(eyeG, eyeM); b.scale.set(.078, .098, .05); const l = new T.Mesh(lidG, this.lidMat); l.scale.copy(b.scale); e.add(b, l); e.userData = { b, l, s }; this.head.add(e); this.eyes.push(e); }
    this.set(o.look || {}, o.col || '#ff4a5e');
  }
  set(k, col) {
    const a = (k.art | 0) % 8; if (!this.mesh || this.art !== a) { if (this.mesh) this.root.remove(this.mesh); this.art = a; const m = this.mesh = new T.SkinnedMesh(geo('fig' + a, this.lod), this.mat); m.castShadow = this.shadow; m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); m.bind(this.skel, new T.Matrix4()); }
    const u = this.mat.userData.u, c = lin(col), hsl = {}; c.getHSL(hsl); u.c1.value.copy(c); const pale = hsl.l > .8; u.c2.value.setHSL((hsl.h + (pale ? .55 : .06)) % 1, pale ? .55 : Math.min(1, hsl.s * .9), pale ? .62 : clamp(hsl.l + .27, .5, .86)); u.c3.value.setHSL((hsl.h + .5) % 1, pale ? .7 : .55, .52); if (k.acc) u.c3.value.set(k.acc); u.pat.value = k.pat | 0; if (this.mat.sheenColor) this.mat.sheenColor.copy(c).lerp(new T.Color('#fff'), .5); this.lidMat.color.set('#ffe9d2').lerp(c, .16); this.faceK = k.face | 0;
    if (this.hat) { this.head.remove(this.hat); this.hat = null; } const h = (k.hat | 0) % 18; if (h) { const m = this.hat = new T.Mesh(geo('hat' + h, this.lod ? 1 : 0), hatMat()); m.castShadow = this.shadow; m.position.set(0, HATY[a], 0); m.rotation.x = -.05; if (h === 2 || h === 6 || h === 3) { m.rotation.z = h === 3 ? -.35 : -.12; if (h === 3) m.position.x = .16; } this.head.add(m); } this.look = Object.assign({}, k); this.col = col; return this;
  }
  setLod(l) { if (l === this.lod) return; this.lod = l; this.mesh.geometry = geo('fig' + this.art, l); if (this.hat) this.hat.geometry = geo('hat' + this.look.hat, l ? 1 : 0); }
  crown(on) { if (on && !this.cr) { this.cr = new T.Mesh(geo('crown', 0), hatMat()); this.cr.scale.setScalar(.36); this.cr.position.set(0, 1.36, 0); this.head.add(this.cr); if (this.hat) this.hat.visible = false; } if (this.cr) this.cr.visible = !!on; if (this.hat) this.hat.visible = !on; }
  /* s: { sp Tempo, on, vy, stun, dash, act, mood, turn } – act: '', pull, sit, sew, cheer0–5, wave, fly, sad, think */
  update(dt, s) {  dt = Math.max(dt, .001); 
    dt = Math.min(dt, .05); this.t += dt; const t = this.t, B = this.B, sp = s.sp || 0, act = s.act || '', D = (k, v, r = 14) => (this.k[k] = damp(this.k[k] || 0, v, r, dt)); const mv = D('mv', act && act !== 'think' ? 0 : clamp(sp / 5.5, 0, 1.15), 12); this.run += dt * (3 + sp * 2.05) * (mv > .03 ? 1 : 0); const ph = this.run, S = Math.sin(ph), C2 = Math.sin(ph * 2);
    const air = D('air', !s.on && act !== 'fly' && !s.stun ? 1 : 0, 18), stun = D('stun', s.stun ? 1 : 0, 16), dash = D('dash', s.dash ? 1 : 0, 20), fly = D('fly', act === 'fly' ? 1 : 0, 20);
    // Feder: Landen staucht, Springen streckt
    if (s.on && this.wasAir > .12) this.sqV -= Math.min(5, 2 + this.wasAir * 5); if (!s.on && this.wasOn && s.vy > 2) this.sqV += 3.5; this.wasOn = s.on; this.wasAir = s.on ? 0 : (this.wasAir || 0) + dt; this.sqV += ((1 - this.sq) * 210 - this.sqV * 15) * dt; this.sq = clamp(this.sq + this.sqV * dt, .66, 1.3); const w = 1 / Math.sqrt(this.sq);
    this.root.scale.set(w, this.sq, w); const br = Math.sin(t * 2.2) * .5 + .5;
    let bx = mv * .16 + dash * 1.05, by = 0, bz = S * .07 * mv, py = Math.abs(S) * .085 * mv + br * .008, tx = -mv * .06 - dash * .5, ty = -S * .1 * mv, tz = -S * .04 * mv, alx = -S * .95 * mv, arx = S * .95 * mv, alz = -.05 - mv * .15, arz = .05 + mv * .15, el = -mv * .8, er = -mv * .8, llx = S * .95 * mv, lrx = -S * .95 * mv, llz = 0, lrz = 0, pz = 0, mouth = .22 + br * .05 + mv * .2, smile = 1, lid = 0, rx = 0, rz = 0, rry = 0;
    if (air > .01) { const f = Math.sin(t * 17), up = clamp((s.vy || 0) * .1, -1, 1); alz += air * (1.5 + f * .18 - up * .5); arz -= air * (1.5 - f * .18 - up * .5); alx *= 1 - air; arx *= 1 - air; llx = llx * (1 - air) + air * (-.5 + f * .2); lrx = lrx * (1 - air) + air * (.45 - f * .2); mouth += air * .5; bx -= air * up * .15; }
    if (dash > .01) { alx = alx * (1 - dash) - 2.6 * dash; arx = arx * (1 - dash) - 2.6 * dash; el *= 1 - dash; er *= 1 - dash; llx = llx * (1 - dash) + .9 * dash; lrx = lrx * (1 - dash) + .7 * dash; mouth += .3 * dash; }
    if (stun > .01) { rx += stun * -1.1; alz += stun * 1.2; arz -= stun * 1.2; llx += stun * -.7; lrx += stun * -.3; mouth = Math.max(mouth, .9 * stun); lid = Math.max(lid, .0); rry = Math.sin(t * 9) * .35 * stun; py += stun * .1; }
    if (fly > .01) { this.spin += dt * 9; rx = this.spin; rz = this.spin * .4; alz += 1.4 * fly; arz -= 1.4 * fly; mouth = 1; } else this.spin = 0;
    const P = (n, f) => { const k = D(n, act === n ? 1 : 0, 12); if (k > .01) f(k); }, L = (a, b, k) => a + (b - a) * k;
    P('pull', k => { const q = s.pow || 0; bx = L(bx, -.38 - q * .22, k); alx = L(alx, -1.35, k); arx = L(arx, -1.35, k); alz = L(alz, -.62, k); arz = L(arz, .62, k); el = L(el, -.35 + q * .1, k); er = L(er, -.35 + q * .1, k); llx = L(llx, -.55, k); lrx = L(lrx, .35 - q * .2, k); py -= .06 * k; mouth = L(mouth, .1 + q * .4, k); smile = L(smile, -.6, k); lid = Math.max(lid, .3 * k); tz += Math.sin(t * 24) * .03 * q; });
    P('sit', k => { llx = L(llx, -1.35, k); lrx = L(lrx, -1.35, k); bx = L(bx, -.05, k); alx = L(alx, -.6, k); arx = L(arx, -.6, k); py -= .24 * k; ty += Math.sin(t * 2.6) * .1 * k; mouth = L(mouth, .6, k); });
    P('sew', k => { bx = L(bx, .24, k); tx += .18 * k; arx = L(arx, -1.25 + Math.sin(t * 5) * .1, k); arz = L(arz, .35 + Math.cos(t * 4) * .12, k); alx = L(alx, -.95, k); alz = L(alz, -.35, k); mouth = L(mouth, .0, k); smile = L(smile, -.2, k); ty += Math.sin(t * 1.4) * .06 * k; });
    P('wave', k => { arz = L(arz, -2.45 + Math.sin(t * 9) * .28, k); er = L(er, -.2, k); bz += Math.sin(t * 2) * .04 * k; mouth = L(mouth, .75, k); });
    P('sad', k => { bx = L(bx, .24, k); tx += .3 * k; alx = L(alx, .1, k); arx = L(arx, .1, k); lid = Math.max(lid, .42 * k); smile = L(smile, -1.1, k); mouth = L(mouth, .0, k); });
    for (let i = 0; i < 6; i++) P('cheer' + i, k => {
      const b = t * 7.2, j = Math.abs(Math.sin(b)), z = Math.sin(b); mouth = L(mouth, .85, k); lid = Math.max(lid, i === 2 ? .2 * k : 0);
      if (i === 0) { py += j * .3 * k; alz = L(alz, 2.4 + z * .2, k); arz = L(arz, -2.4 + z * .2, k); llz += .1 * k; lrz -= .1 * k; }
      if (i === 1) { bz = L(bz, z * .28, k); tz = L(tz, -z * .3, k); alz = L(alz, 1.5 + z * .9, k); arz = L(arz, -1.5 + z * .9, k); py += Math.abs(z) * .06 * k; }
      if (i === 2) { rry += t * 7 * (k > .5 ? 1 : 0); alz = L(alz, 1.5, k); arz = L(arz, -1.5, k); py += .04 * k; }
      if (i === 3) { alx = L(alx, -1.6 + z * .9, k); arx = L(arx, -1.6 - z * .9, k); el = L(el, -.9, k); er = L(er, -.9, k); llx = L(llx, z * .7, k); lrx = L(lrx, -z * .7, k); py += j * .1 * k; bx = L(bx, -.1, k); }
      if (i === 4) { arz = L(arz, -2.6, k); arx = L(arx, -.2, k); alz = L(alz, .9, k); el = L(el, -1.6, k); bz = L(bz, .1 + z * .06, k); tx -= .18 * k; py += j * .05 * k; }
      if (i === 5) { const q = (t * .85) % 1; if (q < .55) { rx -= q / .55 * Math.PI * 2 * k; py += Math.sin(q / .55 * Math.PI) * .95 * k; } alz = L(alz, 2.2, k); arz = L(arz, -2.2, k); }
    });
    if (act === 'think') { arx = -1.9; arz = .35; er = -1.4; tx -= .1; tz += .12; }
    B[0].position.y = B[0].userData.r.y + py; B[0].rotation.set(bx, by, bz); B[1].rotation.set(tx + (this.lookX || 0), ty + (this.lookY || 0), tz); B[2].rotation.set(alx, 0, alz); B[3].rotation.set(el, 0, 0); B[4].rotation.set(arx, 0, arz); B[5].rotation.set(er, 0, 0); B[6].rotation.set(llx - bx, 0, llz - bz); B[7].rotation.set(lrx - bx, 0, lrz - bz);
    const cy = .62; this.root.rotation.set(0, 0, 0); this.root.position.set(0, 0, 0); if (rx || rz || rry) { this.root.rotation.set(rx, rry, rz); this.root.position.set(0, cy, 0).sub(new T.Vector3(0, cy, 0).applyEuler(this.root.rotation)); }
    const acc = (py - (this.pyL || 0)) / dt; this.pyL = py; for (let i = 0; i < 2; i++) { this.earV[i] += ((-acc * .16 - mv * .18 + (s.on ? 0 : clamp((s.vy || 0) * -.05, -.6, .6)) - this.ear[i]) * 130 - this.earV[i] * 9) * dt; this.ear[i] = clamp(this.ear[i] + this.earV[i] * dt, -.9, .9); } B[8].rotation.set(this.ear[0] * .7, 0, -this.ear[0] * .35); B[9].rotation.set(this.ear[1] * .7, 0, this.ear[1] * .35); B[10].rotation.set(this.ear[0] * .4, Math.sin(t * (3 + mv * 9)) * (.16 + mv * .22), 0);
    // Gesicht
    this.blink -= dt; if (this.blink < 0) this.blink = 2 + Math.random() * 3.5; const fk = this.faceK, base = [0, .84, 1.03, .84, .74][fk] || 0, bl = this.blink < .13 ? 1 : 0; const open = 1 - Math.max(bl * 1.35, Math.min(1.15, base * (1 - air) + lid)); const lo = D('lid', open, bl ? 60 : 30); this.eyes.forEach(e => { const u = e.userData; u.l.rotation.x = -2.0 + (1 - lo) * 2.05; u.l.rotation.z = (fk === 3 ? -u.s * .42 : fk === 1 ? -u.s * .12 : fk === 4 ? u.s * .2 : 0) * (1 - air); const big = 1 + stun * .16 + air * .08; u.b.scale.set(.078 * big, .098 * big, .05); });
    const U = this.mat.userData.u; U.mouth.value = clamp(mouth, 0, 1); U.smile.value = smile * [1, .9, .2, .6, 1.3][fk]; U.fkd.value = fk; if (this.cr && this.cr.visible) this.cr.rotation.y += dt * .6; if (this.hat && this.look.hat === 15) this.hat.rotation.y = 0;
  }
  dispose() { this.mat.dispose(); this.lidMat.dispose(); this.skel.dispose(); }
}
// Zuschauer: eine Zeichnung je Art, Hüpfen und Jubel im Vertex-Shader
export function crowd(pos, cheerU) {
  const g = new T.Group(), by = {}; pos.forEach((p, i) => { const a = i % 6; (by[a] = by[a] || []).push(p); }); const cols = ['#ff4a5e', '#ff9a1f', '#2f9bff', '#2fce74', '#9a5cff', '#ff6fc4', '#14c4b4', '#ffd21f', '#f4f1ea'], O = new T.Object3D();
  for (const a in by) {
    const L = by[a], m = new T.MeshStandardMaterial({ roughness: .6 }), u = { uT: SHARED.uT, cheer: cheerU }; m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao; attribute vec4 col; varying float vAo, vReg; varying vec3 vR; uniform float uT, cheer;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vAo = ao; vReg = col.r; vR = position; float ph = dot(instanceMatrix[3].xyz, vec3(3.1, 1.7, 2.3)), e = fract(ph * 7.13), j = abs(sin(uT * (3. + e * 2. + cheer * 4.) + ph)); transformed.y += j * (.06 + cheer * .5 * (.4 + e)); float up = smoothstep(.36, .5, abs(position.x)) * step(position.y, 1.05) * (cheer * .9 + .1 * step(.8, e)); vec2 pv = vec2(sign(position.x) * .38, .85); vec2 q = transformed.xy - pv; float an = sign(position.x) * up * (2.2 + sin(uT * 9. + ph) * .3); transformed.xy = mix(transformed.xy, pv + vec2(q.x * cos(an) - q.y * sin(an), q.x * sin(an) + q.y * cos(an)), step(.001, up)); transformed.x += sin(uT * 2. + ph) * .06 * position.y;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo, vReg; varying vec3 vR; uniform float cheer; float sR, sG;' + SKIN_FN).replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 c1 = diffuseColor.rgb; diffuseColor.rgb = skinCol(vR, vReg, c1, mix(c1, vec3(1.), .5), vec3(1.) - c1 * .7, 0., .3 + cheer * .6, 1., 0., sR, sG); if (vReg < .17 && vR.z > .1) { vec2 q = vec2(abs(vR.x), vR.y); float d = el(q - vec2(.14, 1.12), vec2(.06, .08)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02), aas(d)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), aas(length(q - vec2(.125, 1.155)) - .02)); } }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sR;').replace('#include <aomap_fragment>', AO_FRAG); }; m.customProgramCacheKey = () => 'crowd';
    const I = new T.InstancedMesh(geo('fig' + a, 2), m, L.length); L.forEach((p, i) => { O.position.set(p[0], p[1], p[2]); O.rotation.set(0, p[3], 0); O.scale.setScalar(p[4] || 1); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.setColorAt(i, new T.Color(cols[(i * 7 + (a | 0) * 3) % cols.length])); }); I.frustumCulled = false; g.add(I);
  } return g;
}
