/* Titanparcours – Athleten: echte Menschen-Modelle (Microsoft Rocketbox, MIT) aus Sportkörper + Kopf in Teamfarbe, mit Bewegungsaufnahmen,
   Gelenk-Steuerung (IK) für Hände und Füße, Griffhand, Blinzeln, nassen Sachen und Trikotnummer. Assets: assets/fig (tools/titan-figuren.py).
   make(look) → Athlet { root, bones, play, speed, update, ik, … }.  Rohbewegungen: assets/fig/moves.bin (Int16, 22 Knochen). */
const T = window.THREE, DIR = new URL('./assets/fig/', import.meta.url).href;
export const BONES = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L Clavicle', 'L UpperArm', 'L Forearm', 'L Hand', 'R Clavicle', 'R UpperArm', 'R Forearm', 'R Hand', 'L Thigh', 'L Calf', 'L Foot', 'L Toe0', 'R Thigh', 'R Calf', 'R Foot', 'R Toe0'];
/** Hauttöne der Köpfe (sRGB), gemessen in tools/titan-figuren.py */
const TONE = { m01: [211, 153, 125], m03: [218, 166, 137], m05: [212, 161, 129], m07: [180, 127, 90], m09: [139, 97, 66], m11: [208, 151, 117], m12: [162, 111, 68], m21: [195, 137, 100], m22: [197, 142, 119], m23: [122, 80, 57], m27: [193, 135, 92], m28: [231, 167, 136], m29: [212, 150, 119], m40: [178, 119, 90], rico: [199, 153, 125], andrew: [218, 166, 137], marco: [207, 150, 117], andy: [232, 167, 136], yukoo: [178, 119, 90],
  w00: [210, 143, 108], w02: [209, 149, 108], w04: [206, 145, 113], w06: [203, 141, 104], w08: [195, 132, 105], w10: [209, 139, 106], w13: [206, 143, 109], w15: [206, 150, 119], w16: [209, 136, 89], w17: [180, 120, 85], w18: [213, 157, 124], w19: [187, 131, 84], w20: [200, 147, 111], teresa: [206, 145, 112] };
export const isWoman = h => /^w|^teresa/.test(h);
const lin = c => new T.Color(c).convertSRGBToLinear();
const V = () => new T.Vector3(), Q = () => new T.Quaternion();
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), q1 = Q(), q2 = Q(), q3 = Q();
let loader = null; const files = {};
const load = n => files[n] || (files[n] = new Promise((ok, no) => { loader = loader || new (T.GLTFLoader || window.GLTFLoader)(); loader.load(DIR + n + '.glb', ok, undefined, e => { delete files[n]; no(e); }); }));

// ---------------------------------------------------------------- Bewegungen
let movesP = null; const CLIP = {};
const san = n => T.PropertyBinding.sanitizeNodeName('Bip01 ' + n);
export function moves() {
  return movesP || (movesP = Promise.all([fetch(DIR + 'moves.json').then(r => r.json()), fetch(DIR + 'moves.bin').then(r => r.arrayBuffer())]).then(([idx, buf]) => {
    const A = new Int16Array(buf);
    for (const k in idx) {
      const [off, n, fps] = idx[k], t = Float32Array.from({ length: n }, (_, i) => i / fps), tr = [], W = 22 * 4 + 3;
      BONES.forEach((b, j) => { const q = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) q[i * 4 + c] = A[off + i * W + j * 4 + c] / 32767; tr.push(new T.QuaternionKeyframeTrack(san(b) + '.quaternion', t, q)); });
      const hip = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) hip[i] = A[off + ((i / 3) | 0) * W + 88 + (i % 3)] / 10000;
      CLIP[k] = { clip: new T.AnimationClip(k, n / fps, tr), hip, n, fps };
    }
    return CLIP;
  }).catch(e => { movesP = null; throw e; }));
}
/** Geschwindigkeit (m/s), zu der ein Lauf-Clip in Originaltempo passt */
export const PACE = { walk: 1.35, jog: 2.9, run: 3.7, sprint: 6.2 };

// ---------------------------------------------------------------- Material: Teamfarben über Maske, Hautton, Nummer und Name, Nässe
function dress(m, o) {
  const u = { uMask: { value: o.mask || null }, uTop: { value: lin(o.top || '#ff6a1a') }, uBot: { value: lin(o.bottom || '#14161f') }, uSkin: { value: new T.Vector3(1, 1, 1) }, uTrim: { value: lin(o.trim || '#ffffff') }, uDec: { value: o.decal || null }, uWet: o.wet, uFem: { value: o.fem ? 1 : 0 }, uHit: o.hit };
  const s = o.tone, f = v => Math.pow(v / 255, 2.2) / Math.pow(190 / 255, 2.2); u.uSkin.value.set(f(s[0]), f(s[1]), f(s[2]));
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vRest; varying vec3 vRN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRest = position; vRN = normal;');
    sh.fragmentShader = 'varying vec3 vRest; varying vec3 vRN; uniform sampler2D uMask, uDec; uniform vec3 uTop, uBot, uSkin, uTrim; uniform float uWet, uFem, uHit; float gCloth;\n' + sh.fragmentShader.replace('#include <map_fragment>', o.body ? `#include <map_fragment>
      vec3 mk = texture2D(uMask, vUv).rgb; vec3 b0 = diffuseColor.rgb; gCloth = clamp(mk.g + mk.b, 0.0, 1.0); float w0 = max(0.0, 1.0 - mk.r - gCloth);
      float H = uFem > 0.5 ? 0.945 : 1.0; vec3 r = vRest / vec3(1.0, H, 1.0); float ax = abs(r.x);
      vec3 top = uTop; float yoke = smoothstep(1.352, 1.356, r.y + ax * 0.35); top = mix(top, uTop * 0.32, yoke);
      float side = smoothstep(0.004, 0.0, abs(r.y + ax * 0.35 - 1.350)) ; top = mix(top, uTrim, side);
      float fl = smoothstep(0.128, 0.132, ax) * step(r.y, 1.30); top = mix(top, uTop * 0.32, fl * 0.85);
      vec3 bot = uBot; float st = smoothstep(0.022, 0.018, abs(vRest.z + 0.012)) * step(0.1, ax) * step(0.35, abs(vRN.x)); bot = mix(bot, uTop, st);
      if (vRest.y > 1.0) { vec2 uv = vec2((vRN.z > 0.0 ? r.x : -r.x) / 0.30 + 0.5, (r.y - 1.02) / 0.30); if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 && abs(vRN.z) > 0.25) { vec4 d = texture2D(uDec, vec2(uv.x * 0.5 + (vRN.z > 0.0 ? 0.0 : 0.5), uv.y)); top = mix(top, d.rgb, d.a); } }
      diffuseColor.rgb = b0 * w0 + b0 / 0.417 * top * mk.g + b0 / 0.352 * bot * mk.b + b0 * uSkin * mk.r; diffuseColor.rgb *= 1.0 - 0.38 * uWet * gCloth;` : `#include <map_fragment>
      gCloth = 0.0;${o.hals ? ' diffuseColor.rgb *= uSkin;' : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, mix(0.24, 0.42, gCloth), uWet);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n { float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * fr * 0.16 + vec3(1.0, 0.25, 0.1) * uHit * (0.15 + fr); }');
  };
  m.customProgramCacheKey = () => 'ath' + (o.body ? 'b' : o.hals ? 'h' : 'k'); m.userData.u = u; return m;
}
/** Trikot-Aufdruck: links Brust (Nummer + TITAN), rechts Rücken (Name + Nummer) */
function decal(name, no, trim) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), F = '"Titan Display","Barlow Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = trim;
  g.font = `italic 800 40px ${F}`; g.fillText('TITAN', 128, 74); g.font = `italic 800 104px ${F}`; g.fillText(no, 128, 150);
  let fs = 46; const n = String(name || '').toUpperCase().slice(0, 12); do { g.font = `italic 800 ${fs}px ${F}`; fs -= 3; } while (g.measureText(n).width > 170 && fs > 16); g.fillText(n, 384, 66); g.font = `italic 800 124px ${F}`; g.fillText(no, 384, 150);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
}
const SRGB = m => { if (m.map) m.map.encoding = T.sRGBEncoding; };

export class Athlete {
  constructor() { this.root = new T.Group(); this.mixer = null; this.act = {}; this.cur = null; this.curName = ''; this.wet = { value: 0 }; this.hit = { value: 0 }; this.mats = []; this.scaleY = 1; this.grip = 0; this.gripV = 0; this.t = Math.random() * 9; this.lean = 0; this.look = {}; this.hipW = 1; this.own = []; }
  async init(o) {
    this.o = o; const fem = o.full ? o.full === 'teresa' : isWoman(o.head), [base, headG] = await Promise.all([load(o.full ? 'v_' + o.full : fem ? 'body_f' : 'body_m'), o.full ? null : load('k_' + o.head), moves()]); this.fem = fem;
    // Szene kopieren und Haut neu an das eigene Skelett binden
    const g = base.scene.clone(true), by = {}, src = []; g.traverse(n => { by[n.name] = by[n.name] || n; }); base.scene.traverse(n => { if (n.isSkinnedMesh) src.push(n); }); const kill = []; g.traverse(n => { if (n.isMesh) kill.push(n); }); const holder = kill[0].parent; kill.forEach(n => n.parent.remove(n));
    const sk0 = src[0].skeleton, skel = new T.Skeleton(sk0.bones.map(b => by[b.name]), sk0.boneInverses); this.skel = skel; this.root.add(g); this.model = g;
    const add = (m, kind) => {
      const mt = m.material.clone(); SRGB(mt); mt.skinning = true; const nm = m.material.name; let k = kind || nm;
      if (o.ghost) { const gm = new T.MeshBasicMaterial({ color: lin(o.ghostColor || '#48d8ff'), transparent: true, opacity: 0.30, depthWrite: false, skinning: true, blending: T.AdditiveBlending }); this.mats.push(gm); const s = new T.SkinnedMesh(m.geometry, gm); s.bind(skel, m.bindMatrix); s.frustumCulled = false; holder.add(s); return; }
      if (k === 'body' || k === 'hals' || k === 'head') { const mask = mt.emissiveMap; mt.emissiveMap = null; mt.emissive.setRGB(0, 0, 0); mt.envMapIntensity = 0.55; dress(mt, { body: k === 'body' && !o.full, hals: k === 'hals', mask, top: o.top, bottom: o.bottom, trim: o.trim, decal: k === 'body' && !o.full ? (this.dec = decal(o.name, o.no || '7', o.trim || '#ffffff')) : null, tone: TONE[o.head] || [200, 150, 120], fem, wet: this.wet, hit: this.hit }); }
      if (mt.alphaTest || mt.alphaMode === 'MASK' || k === 'hair') { mt.alphaTest = 0.4; mt.side = T.DoubleSide; mt.transparent = false; }
      this.mats.push(mt); const s = new T.SkinnedMesh(m.geometry, mt); s.name = k; s.bind(skel, m.bindMatrix); s.castShadow = o.shadow !== false; s.receiveShadow = k === 'body'; s.frustumCulled = false; holder.add(s);
      if (k === 'body') this.bodyMat = mt;
    };
    src.forEach(m => add(m)); if (headG) headG.scene.traverse(n => { if (n.isSkinnedMesh) add(n); });
    this.bones = {}; BONES.forEach(b => { this.bones[b] = by[san(b)] || by['Bip01 ' + b]; }); this.fing = []; skel.bones.forEach(b => { const m = /Finger(\d)(\d?)/.exec(b.name); if (m) this.fing.push({ b, q: b.quaternion.clone(), thumb: m[1] === '0', seg: m[2] ? +m[2] : 0, r: /R_?\s?Finger/.test(b.name) }); });
    this.lids = skel.bones.filter(b => /EyeBlinkTop/.test(b.name)).map(b => ({ b, p: b.position.clone(), q: b.quaternion.clone() })); this.blink = 2;
    g.updateMatrixWorld(true); this.hipY = this.bones.Pelvis.getWorldPosition(V()).y; this.hipRest = this.bones.Pelvis.position.clone(); this.hipParent = this.bones.Pelvis.parent; this.hipInv = this.hipParent.matrixWorld.clone().invert(); // Hüftposition in Modellkoordinaten → Elternraum
    { const S = this.bones['L UpperArm'].getWorldPosition(V()), E = this.bones['L Forearm'].getWorldPosition(V()), H = this.bones['L Hand'].getWorldPosition(V()); this.reachY = S.y + (S.distanceTo(E) + E.distanceTo(H)) * 0.985 + 0.085; }
    this.mixer = new T.AnimationMixer(g); if (o.scale) this.root.scale.setScalar(o.scale); this.play('idle', { fade: 0 }); this.update(0.01); return this;
  }
  has(n) { return !!this.clipKey(n); }
  clipKey(n) { const s = (this.fem ? 'f_' : 'm_') + n; return CLIP[s] ? s : CLIP[n] ? n : CLIP['m_' + n] ? 'm_' + n : ''; }
  /** Bewegung n einblenden. o: { once, fade, from (Sekunden), restart } */
  play(n, o = {}) {
    if (n === this.curName && !o.restart) return this.cur; const k = this.clipKey(n); if (!k) return null; let a = this.act[k];
    if (!a) { a = this.act[k] = this.mixer.clipAction(CLIP[k].clip); a.k = k; a.w = 0; a.setEffectiveWeight(0); }
    a.enabled = true; a.reset(); a.setLoop(o.once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once; if (o.from) a.time = o.from; a.play(); if (this.cur !== a) a.w = this.cur ? 0 : 1; a.setEffectiveWeight(a.w); this.cur = a; this.curName = n; this.fade = o.fade == null ? 0.16 : o.fade; return a;
  }
  speed(s) { if (this.cur) this.cur.timeScale = s; }
  get time() { return this.cur ? this.cur.time : 0; }
  /** Phase 0…1 des aktuellen Clips (für Schritte) */
  get phase() { return this.cur ? this.cur.time / this.cur.getClip().duration : 0; }
  /** Bewegungen weiterrechnen; danach dürfen ik()/turn() die Haltung verändern, zum Schluss finish() */
  update(dt) {
    this.t += dt; const f = this.fade ? Math.min(1, dt / this.fade) : 1; let sum = 0;
    for (const k in this.act) { const a = this.act[k]; if (a === this.cur) a.w = Math.min(1, a.w + f); else if (a.w > 0) { a.w = Math.max(0, a.w - f); if (!a.w) a.stop(); } sum += a.w; }
    for (const k in this.act) { const a = this.act[k]; if (a.w > 0) a.setEffectiveWeight(a.w / sum); }
    if (this.saved) for (let i = 0; i < 22; i++) this.bones[BONES[i]].quaternion.copy(this.saved[i]); else this.saved = BONES.map(() => Q());   // IK-Änderungen vom letzten Bild zurücknehmen (der Mixer schreibt nur geänderte Werte)
    this.mixer.update(dt); for (let i = 0; i < 22; i++) this.saved[i].copy(this.bones[BONES[i]].quaternion);
    // Hüfte: gemischte Position aller aktiven Bewegungen
    let x = 0, y = 0, z = 0; for (const k in this.act) { const a = this.act[k]; if (!(a.w > 0)) continue; const c = CLIP[a.k], fr = Math.max(0, Math.min(c.n - 1, a.time * c.fps)), i = Math.min(c.n - 2, fr | 0), u = fr - i, w = a.w / sum; const h = c.hip, l = j => h[i * 3 + j] + (h[i * 3 + 3 + j] - h[i * 3 + j]) * u; x += l(0) * w; y += l(1) * w; z += l(2) * w; }
    this.hip = this.hip || V(); this.hip.set(x, y, z).multiplyScalar(this.hipY); this.bones.Pelvis.position.copy(this.hip).applyMatrix4(this.hipInv);
    // Hand auf/zu, Blinzeln
    this.gripV += (this.grip - this.gripV) * Math.min(1, dt * 16); for (const h of this.fing) { const a = h.thumb ? this.gripV * 0.45 : 0.16 + this.gripV * (h.seg ? 1.25 : 1.05); h.b.quaternion.copy(h.q); h.b.rotateZ(h.thumb ? a * 0.4 : a); }
    this.blink -= dt; if (this.blink < -0.14) this.blink = 1.6 + Math.random() * 3.5; const bl = this.blink < 0 ? Math.sin(-this.blink / 0.14 * Math.PI) : 0; for (const l of this.lids) l.b.rotation.setFromQuaternion(l.q), bl && l.b.rotateZ(bl * 0.45);
    if (this.hit.value > 0) this.hit.value = Math.max(0, this.hit.value - dt * 3); if (this.wet.value > 0 && !this.soak) this.wet.value = Math.max(0, this.wet.value - dt * 0.03);
  }
  world() { this.root.updateWorldMatrix(true, true); }
  /** Knochen um eine Weltachse drehen (Winkel in rad) – für Oberkörper, Beine, Kopf */
  turn(bone, ax, ay, az, ang) { const b = this.bones[bone]; b.getWorldQuaternion(q1); q2.setFromAxisAngle(v1.set(ax, ay, az), ang).multiply(q1); b.parent.getWorldQuaternion(q3).invert(); b.quaternion.copy(q3.multiply(q2)); b.updateMatrixWorld(true); }
  aim(b, child, want) { b.getWorldPosition(v1); child.getWorldPosition(v2).sub(v1).normalize(); q1.setFromUnitVectors(v2, want); b.getWorldQuaternion(q2); q2.premultiply(q1); b.parent.getWorldQuaternion(q3).invert(); b.quaternion.copy(q3.multiply(q2)); b.updateMatrixWorld(true); }
  /** Zwei-Gelenk-IK. limb: 'L Arm' | 'R Arm' | 'L Leg' | 'R Leg'; p = Ziel (Welt), pole = Richtung des Ellbogens/Knies, w = Anteil 0…1 */
  ik(limb, p, pole, w = 1) {
    if (w <= 0) return; const s = limb[0], arm = limb[2] === 'A', a = this.bones[s + (arm ? ' UpperArm' : ' Thigh')], b = this.bones[s + (arm ? ' Forearm' : ' Calf')], c = this.bones[s + (arm ? ' Hand' : ' Foot')];
    const A = v3, B = v4, C = v5; a.getWorldPosition(A); b.getWorldPosition(B); c.getWorldPosition(C); const l1 = A.distanceTo(B), l2 = B.distanceTo(C); const t = p.clone(); if (w < 1) t.lerpVectors(C, p, w);
    if (arm) { t.addScaledVector(v1.subVectors(t, B).normalize(), -0.085 * w); }   // Ziel = Griff in der Faust, nicht das Handgelenk
    const d = v1.subVectors(t, A), len = Math.min(l1 + l2 - 0.004, Math.max(0.12, d.length())); d.normalize(); const dir = d.clone(), ca = Math.max(-1, Math.min(1, (l1 * l1 + len * len - l2 * l2) / (2 * l1 * len))), sa = Math.sqrt(1 - ca * ca);
    const n = pole.clone().addScaledVector(dir, -pole.dot(dir)); if (n.lengthSq() < 1e-5) n.set(0, 0, 1); n.normalize(); const end = A.clone().addScaledVector(dir, len), mid = dir.clone().multiplyScalar(ca).addScaledVector(n, sa);
    this.aim(a, b, mid); b.getWorldPosition(B); this.aim(b, c, end.sub(B).normalize());
  }
  colors({ top, bottom, trim }) { const u = this.bodyMat && this.bodyMat.userData.u; if (!u) return; if (top) u.uTop.value.copy(lin(top)); if (bottom) u.uBot.value.copy(lin(bottom)); if (trim) u.uTrim.value.copy(lin(trim)); }
  label(name, no) { const u = this.bodyMat && this.bodyMat.userData.u; if (!u || this.o.full) return; if (this.dec) this.dec.dispose(); this.dec = u.uDec.value = decal(name, no || this.o.no || '7', this.o.trim || '#ffffff'); }
  dispose() { if (this.mixer) this.mixer.stopAllAction(); this.mats.forEach(m => m.dispose()); if (this.dec) this.dec.dispose(); if (this.skel && this.skel.dispose) this.skel.dispose(); if (this.root.parent) this.root.parent.remove(this.root); }
}
export const makeAthlete = o => new Athlete().init(o);
