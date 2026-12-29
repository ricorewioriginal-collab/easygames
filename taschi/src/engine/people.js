// Echte Menschen für Spieler, Trainer und Bewohner: Figuren und Motion-Capture-Bewegungen aus der
// Microsoft Rocketbox Avatar Library (MIT), aufbereitet mit tools/menschen.py. Kleidung wird im Shader
// umgefärbt (Falten und Nähte bleiben), Cap, Rucksack und Kapselgürtel passen sich jeder Figur an.
// Person hat dieselbe Schnittstelle wie die gebauten Figuren (root, setLocomotion, setTalking, play, hold, update).
import { THREE } from './three.js';
import { globalUniforms } from './materials.js';
import { globalCam } from './cam.js';
import { lodGeometry } from './lod.js';

// Skelett samt Haut klonen (ohne SkeletonUtils)
function cloneRig(src) {
  const c = src.clone(true), bones = {};
  c.traverse(o => { if (o.isBone) bones[o.name] = o; });
  c.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const sk = o.skeleton;
    o.bind(new THREE.Skeleton(sk.bones.map(b => bones[b.name] || b), sk.boneInverses.map(m => m.clone())), o.bindMatrix.clone());
    o.frustumCulled = false;
  });
  return c;
}


const BASE = new URL('../../assets/menschen/', import.meta.url).href;
const files = new Map();
function load(name) {
  if (!files.has(name)) {
    const p = new Promise((ok, no) => { if (!THREE.GLTFLoader) return no(new Error('GLTFLoader fehlt')); new THREE.GLTFLoader().load(BASE + name + '.glb', ok, undefined, no); });
    p.catch(() => files.delete(name)); files.set(name, p);
  }
  return files.get(name);
}

// id: [Geschlecht, Name im Editor, Merkmale]. mütze: trägt schon eine Kopfbedeckung
export const PEOPLE = {
  r12: ['m', 'Malik', 'Trainingsjacke', { hat: true }], r03: ['m', 'Finn', 'Shirt & Jeans', {}], r09: ['m', 'Theo', 'Zip-Hoodie', { hat: true }], r22: ['m', 'Dima', 'Hoodie', {}], r05: ['m', 'Lukas', 'Longsleeve', {}], r23: ['m', 'Samuel', 'Jeansjacke', {}], r29: ['m', 'Ben', 'Sport', {}],
  r28: ['m', 'Erik', 'Kurzarmhemd', {}], r21: ['m', 'Emre', 'Sakko', {}], r11: ['m', 'Jonas', 'Hemd', {}], r25: ['m', 'Yusuf', 'Kurta', { hat: true }], r30: ['m', 'Paul', 'Kittel', {}], r01: ['m', 'Viktor', 'Anzug', {}],
  r20: ['w', 'Aylin', 'Top & Cargohose', {}], r17: ['w', 'Sofia', 'Shirt & Jeans', {}], r00: ['w', 'Mia', 'Shirt & Jeans', { hat: true }], r15: ['w', 'Kasia', 'Hemdbluse', {}], r18: ['w', 'Clara', 'Jacke & Stiefel', {}], r10: ['w', 'Nora', 'Weste', {}], r08: ['w', 'Kim', 'Tunika', {}],
  r13: ['w', 'Elif', 'Blazer', { keep: true }], r19: ['w', 'Naomi', 'Hosenanzug', {}], r02: ['w', 'Samira', 'Strickkleid', {}], r14: ['w', 'Amira', 'Kaftan', { hat: true }],
  k01: ['w', 'Kind', '', { child: true }], k02: ['w', 'Kind', '', { child: true, hat: true }], k03: ['m', 'Kind', '', { child: true }], k04: ['m', 'Kind', '', { child: true }]
};
// Kennungen aus älteren Spielständen (KayKit-Figuren) → Mensch
export const OLD_IDS = { Knight: 'r03', Barbarian: 'r28', Ranger: 'r09', Mage: 'r10', Rogue: 'r20', Rogue_Hooded: 'r17' };
export const personId = (id) => PEOPLE[id] ? id : OLD_IDS[id] || 'r03';

const CLIP = { idle: 'idle', walk: 'walk', run: 'run', talk: 'talk', wave: 'wave', cheer: 'cheer' };
let quality = 'high';
export function setPeopleQuality(q) { quality = q; }

// ------------------------------------------------------------------ Material: Umfärben, Haut, Randlicht
const V3 = (c, d) => { const o = new THREE.Color(c ?? 0x808080); return new THREE.Vector3(o.r, o.g, o.b).multiplyScalar(d ?? 1); };
function material(src, look, info, keep) {
  const name = src.name, head = /_head$/.test(name), hair = /_(hair|hat|opacity)$/.test(name), lite = quality === 'low';
  const map = src.map; if (map && map.encoding !== THREE.LinearEncoding) { map.encoding = THREE.LinearEncoding; map.needsUpdate = true; }
  if (map) map.anisotropy = 4;
  const o = { map, skinning: true, name };
  const m = lite ? new THREE.MeshPhongMaterial({ ...o, shininess: 1, specular: 0x000000 }) : new THREE.MeshStandardMaterial({ ...o, roughness: head ? 0.62 : hair ? 0.55 : 0.86, metalness: 0, normalMap: src.normalMap || null, normalScale: src.normalScale ? src.normalScale.clone() : undefined });
  if (hair) { m.alphaTest = 0.42; m.side = THREE.DoubleSide; }
  const U = { uTop: { value: V3(look.outfit) }, uBot: { value: V3(look.pants) }, uSho: { value: V3(look.shoes) }, uOn: { value: new THREE.Vector3(look.outfit != null && !info.keep ? 1 : 0, look.pants != null ? 1 : 0, look.shoes != null ? 1 : 0) },
    aTop: { value: new THREE.Vector3(...(info.top || [.5, .5, .5])) }, aBot: { value: new THREE.Vector3(...(info.bottom || [.4, .4, .4])) }, aSho: { value: new THREE.Vector3(...(info.shoes || [.3, .3, .3])) }, aSkin: { value: new THREE.Vector3(...(info.skin || [.8, .6, .5])) },
    uSkyRim: globalUniforms.uSkyBottom, uNightR: globalUniforms.uNight };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    if (!head && !hair) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPart; varying vec3 vPart;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart = aPart.rgb;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vPart; uniform vec3 uTop, uBot, uSho, uOn, aTop, aBot, aSho, aSkin;
        float gBare = 0.0;
        float lm(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
        vec3 dye(vec3 c, vec3 avg, vec3 to) {
          float la = max(0.09, lm(avg)), l = lm(c), sat = (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)));
          float satA = max(avg.r, max(avg.g, avg.b)) - min(avg.r, min(avg.g, avg.b));
          float white = smoothstep(la * 1.7, la * 2.3, l) * (1.0 - smoothstep(0.1, 0.22, sat)) * step(la, 0.42);   // weiße Einsätze und Shirts bleiben
          return mix(to * clamp(0.35 + 0.65 * l / la, 0.18, 1.7), c, white);
        }`).replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; vec3 nc = c / max(0.05, c.r + c.g + c.b), ns = aSkin / (aSkin.r + aSkin.g + aSkin.b);
          float bare = (1.0 - smoothstep(0.045, 0.075, distance(nc, ns))) * smoothstep(0.5, 0.65, lm(c) / lm(aSkin));
          gBare = bare; vec3 t = c; vec3 w = step(vPart.gbr, vPart.rgb) * step(vPart.brg, vPart.rgb);
          t = mix(t, dye(c, aTop, uTop), w.r * uOn.r); t = mix(t, dye(c, aBot, uBot), w.g * uOn.g * (1.0 - w.r)); t = mix(t, dye(c, aSho, uSho), w.b * uOn.b * (1.0 - w.r) * (1.0 - w.g));
          diffuseColor.rgb = mix(t, c, bare * (1.0 - w.b)); }`);
    }
    // Himmelslicht am Rand, Haut lässt Licht leicht durchscheinen
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSkyRim; uniform float uNightR;').replace('#include <tonemapping_fragment>', `{
      vec3 pn = normalize(normal), pv = normalize(vViewPosition); float r = 1.0 - clamp(dot(pn, pv), 0.0, 1.0);
      gl_FragColor.rgb += uSkyRim * pow(r, 3.0) * clamp(pn.y * 0.6 + 0.5, 0.0, 1.0) * ${lite ? '0.12' : '0.22'} * (1.0 - uNightR * 0.5);
      ${hair ? '' : 'gl_FragColor.rgb += diffuseColor.rgb * vec3(0.10, 0.045, 0.03)' + (head ? ';' : ' * gBare;')}
    }
    #include <tonemapping_fragment>`);
  };
  m.customProgramCacheKey = () => 'mensch1' + (head ? 'h' : hair ? 'a' : 'b') + lite;
  keep.push(m); return m;
}

// ------------------------------------------------------------------ Vermessen und Ausrüstung bauen (einmal je Modell)
const prepared = new Map();
function prepare(id, g) {
  if (prepared.has(id)) return prepared.get(id);
  g.scene.updateMatrixWorld(true);
  const info = g.scene.userData || {}, all = [], headV = [], torso = [], bones = {}, v = new THREE.Vector3();
  g.scene.traverse(o => { if (o.isBone) bones[o.name] = o; });
  let top = -1e9, bot = 1e9;
  g.scene.traverse(o => {
    if (!o.isSkinnedMesh) return;
    const geo = o.geometry; if (geo.attributes.color) { geo.setAttribute('aPart', geo.attributes.color); geo.deleteAttribute('color'); }
    geo.userData.shared = true;
    const P = geo.attributes.position, J = geo.attributes.skinIndex, W = geo.attributes.skinWeight, names = o.skeleton.bones.map(b => b.name);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);   // Ruhepose = Bindepose
      top = Math.max(top, v.y); bot = Math.min(bot, v.y);
      const n = names[J.getX(i)]; if (W.getX(i) < 0.4 * 65535) continue;
      if (/Head|Nose|Eye|Lip|Mouth|Cheek|Jaw/.test(n)) headV.push(v.clone()); else if (/Spine|Clavicle|Pelvis|Neck/.test(n)) torso.push(v.clone());
    }
  });
  void all;
  const wp = (n) => bones[n] ? bones[n].getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
  info.keep = !!PEOPLE[id][3].keep;
  const r = { info, h: top - bot, bot, top, headV, torso, head: wp('Bip01_Head'), chest: wp('Bip01_Spine2'), pelvis: wp('Bip01_Pelvis'), eye: wp('Bip01_LEye'), hipY: wp('Bip01_Pelvis').y - bot, gear: {} };
  prepared.set(id, r); return r;
}
// Einfacher Geometriesammler: Dreiecke mit Farbe
class Kit {
  constructor() { this.p = []; this.c = []; this.i = []; }
  grid(nu, nv, f, col) { const b = this.p.length / 3, q = new THREE.Vector3(), c = new THREE.Color(); for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { f(u / nu, v / nv, q); this.p.push(q.x, q.y, q.z); c.set(typeof col === 'function' ? col(u / nu, v / nv) : col); this.c.push(c.r, c.g, c.b); }
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const a = b + v * (nu + 1) + u; this.i.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
  add(geo, col, m) { const b = this.p.length / 3, g = geo, P = g.attributes.position, c = new THREE.Color(col), q = new THREE.Vector3(); for (let k = 0; k < P.count; k++) { q.fromBufferAttribute(P, k); if (m) q.applyMatrix4(m); this.p.push(q.x, q.y, q.z); this.c.push(c.r, c.g, c.b); } if (g.index) for (const k of g.index.array) this.i.push(b + k); else for (let k = 0; k < P.count; k++) this.i.push(b + k); }
  // abgerundeter Quader (Superellipsoid) – wirkt wie gefüllter Stoff
  puff(w, h, d, col, m, e = 0.42) { const s = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k); this.grid(20, 14, (u, v, q) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI; q.set(s(Math.cos(b), e) * s(Math.sin(a), e) * w / 2, s(Math.sin(b), e) * h / 2, s(Math.cos(b), e) * s(Math.cos(a), e) * d / 2); if (m) q.applyMatrix4(m); }, col); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (!(Math.abs(N.getX(i)) + Math.abs(N.getY(i)) + Math.abs(N.getZ(i)) > 0.01)) N.setXYZ(i, 0, 1, 0); return g; }
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
const dark = (c, f) => new THREE.Color(c).multiplyScalar(f).getHex();

// Cap: folgt der Kopf- und Haarform (Stützpunkte je Richtung), gebogener Schirm, Nähte
function capGeo(P, color, front) {
  const key = 'cap' + color + '_' + front; if (P.gear[key]) return P.gear[key];
  const E = P.eye, topY = Math.max(...P.headV.map(v => v.y)), cz = P.head.z + 0.01, brow = E.y + 0.036, c = new THREE.Vector3(P.head.x, brow, cz);
  const NU = 40, NV = 10, R = [], d = new THREE.Vector3(), q = new THREE.Vector3(), up = P.headV.filter(v => v.y > brow - 0.03);
  for (let j = 0; j <= NV; j++) for (let i = 0; i < NU; i++) {
    const a = i / NU * Math.PI * 2, b = j / NV * Math.PI / 2; d.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); let r = 0.07;
    for (const v of up) { q.copy(v).sub(c); const l = q.length(); if (l > 0.15) continue; const k = q.dot(d) / l; if (k > 0.985) r = Math.max(r, l); }
    R.push(r);
  }
  const at = (i, j) => R[Math.min(NV, Math.max(0, j)) * NU + ((i % NU) + NU) % NU];
  const S = R.map((_, n) => { const j = Math.floor(n / NU), i = n % NU; let s = 0, w = 0; for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) { s += at(i + x, j + y); w++; } return Math.max(s / w, at(i, j) * 0.96) + 0.004; });
  const K = new Kit(), rad = (u, v) => { const x = u * NU, y = v * NV, i = Math.floor(x), j = Math.min(NV - 1, Math.floor(y)), fx = x - i, fy = y - j, g = (a, b) => S[Math.min(NV, b) * NU + (a % NU)]; return (g(i, j) * (1 - fx) + g(i + 1, j) * fx) * (1 - fy) + (g(i, j + 1) * (1 - fx) + g(i + 1, j + 1) * fx) * fy; };
  const pt = (a, b, r, o) => o.set(c.x + Math.sin(a) * Math.cos(b) * r, c.y + Math.sin(b) * r, c.z + Math.cos(a) * Math.cos(b) * r);
  K.grid(72, 16, (u, v, o) => { const a = u * Math.PI * 2, seam = Math.pow(Math.abs(Math.cos(a * 3)), 40) * 0.0022 * (1 - v * 0.6); pt(a, v * Math.PI / 2, rad(u % 1, v) - seam, o); }, (u) => { const a = u * Math.PI * 2; return Math.cos(a) > 0.52 ? front : color; });
  K.grid(48, 1, (u, v, o) => pt(u * Math.PI * 2, v * 0.1, rad(u % 1, v * 0.1) + 0.0009, o), dark(color, 0.86));   // Schweißband
  K.add(new THREE.SphereGeometry(0.008, 8, 6), dark(color, 0.75), M4(c.x, c.y + S[NV * NU] + 0.002, c.z));
  const rf = rad(0, 0);
  for (const s of [0, 1]) K.grid(24, 6, (u, v, o) => { const a = (u - 0.5) * 2.1; const len = 0.08 * Math.pow(Math.cos(a * 1.45), 0.5); const r = rad(((a / (Math.PI * 2)) + 1) % 1, 0) - 0.004; pt(a, 0, r, o); o.z += v * len; o.y += 0.0075 - Math.pow(Math.abs(a), 2) * 0.011 * (0.35 + v) - v * 0.012 - v * v * 0.01 - s * 0.004; }, s ? dark(color, 0.45) : dark(color, 0.92));
  void topY; void rf;
  return (P.gear[key] = shared(K.build()));
}
const shared = (g) => { g.userData.shared = true; return g; };
// größter Abstand des Oberkörpers in eine Richtung auf einer Höhe
const reach = (P, x, y, dir, w = 0.035) => { let r = null; for (const v of P.torso) if (Math.abs(v.x - x) < w && Math.abs(v.y - y) < w) r = r == null ? v.z * dir : Math.max(r, v.z * dir); return r == null ? null : r * dir; };

function packGeo(P, color) {
  const key = 'pack' + color; if (P.gear[key]) return P.gear[key];
  const K = new Kit(), s = P.h / 1.78, sh = P.chest.y + 0.1 * s, cy = P.chest.y - 0.1 * s, back = Math.min(...[-0.08, 0, 0.08].map(x => reach(P, P.chest.x + x, cy, -1, 0.06) ?? -0.1)), d2 = dark(color, 0.62), trim = 0x23252c;
  const W = 0.29 * s, H = 0.42 * s, D = 0.15 * s, bz = back - D * 0.46;
  K.puff(W, H, D, color, M4(P.chest.x, cy, bz)); K.puff(W * 0.8, H * 0.42, D * 0.55, d2, M4(P.chest.x, cy - H * 0.2, bz - D * 0.42)); K.puff(W * 0.94, H * 0.2, D * 0.96, d2, M4(P.chest.x, cy + H * 0.42, bz));
  K.puff(W * 0.72, 0.012, 0.012, 0xcfd3da, M4(P.chest.x, cy - H * 0.03, bz - D * 0.66), 0.8); K.puff(0.085 * s, 0.028 * s, 0.03 * s, trim, M4(P.chest.x, cy + H * 0.55, bz));
  for (const sx of [-1, 1]) {
    K.puff(0.055 * s, 0.17 * s, 0.075 * s, 0x2ab0c0, M4(P.chest.x + sx * W * 0.52, cy - H * 0.22, bz), 0.6);
    // Träger: über die Schulter nach vorn und unter dem Arm zurück, auf der Kleidung
    const x0 = P.chest.x + sx * 0.098 * s, pts = [], add = (x, y, z) => pts.push(new THREE.Vector3(x, y, z));
    let sy = -1e9; for (const v of P.torso) if (Math.abs(v.x - x0) < 0.03) sy = Math.max(sy, v.y);
    sy = Math.min(sy, sh + 0.12 * s); add(x0 - sx * 0.01, cy + H * 0.34, back - 0.012);
    for (const y of [sy - 0.1 * s, sy - 0.045 * s]) add(x0, y, (reach(P, x0, y, -1) ?? back) - 0.012);
    add(x0, sy + 0.007, (P.chest.z + 0.0)); 
    for (const f of [0.05, 0.12, 0.2, 0.28]) { const y = sy - f * s; add(x0 + sx * f * 0.1, y, (reach(P, x0 + sx * f * 0.1, y, 1, 0.045) ?? 0.1) + 0.012); }
    let side = 0; for (const v of P.torso) if (Math.abs(v.y - (sy - 0.33 * s)) < 0.04) side = Math.max(side, (v.x - P.chest.x) * sx);
    add(P.chest.x + sx * (side + 0.012), sy - 0.33 * s, P.chest.z + 0.03); add(P.chest.x + sx * W * 0.44, cy - H * 0.32, back - 0.02);
    const cv = new THREE.CatmullRomCurve3(pts), n = new THREE.Vector3(), t = new THREE.Vector3(), o2 = new THREE.Vector3();
    K.grid(36, 6, (u, v, o) => { cv.getPoint(u, o); cv.getTangent(u, t); n.set(o.x - P.chest.x, 0, o.z - P.chest.z).normalize(); if (o.y > sy - 0.05 * s) n.lerp(new THREE.Vector3(0, 1, 0), Math.min(1, (o.y - sy + 0.05 * s) / (0.05 * s))).normalize(); o2.crossVectors(t, n).normalize(); const a = v * Math.PI * 2; o.addScaledVector(o2, Math.cos(a) * 0.022 * s).addScaledVector(n, Math.sin(a) * 0.0045); }, trim);
  }
  return (P.gear[key] = shared(K.build()));
}
// Gürtel mit Taschi-Kapseln, liegt an der Hüfte an
function beltGeo(P) {
  if (P.gear.belt) return P.gear.belt;
  const K = new Kit(), s = P.h / 1.78, y = P.pelvis.y + 0.055 * s, ring = P.torso.filter(v => Math.abs(v.y - y) < 0.035), N = 32, R = new Array(N).fill(0.1);
  let cz = 0, n0 = 0; for (const v of ring) { cz += v.z; n0++; } cz = n0 ? (Math.min(...ring.map(v => v.z)) + Math.max(...ring.map(v => v.z))) / 2 : 0;
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a); for (const v of ring) R[i] = Math.max(R[i], (v.x - P.pelvis.x) * dx + (v.z - cz) * dz); }
  const rr = (a) => { const x = ((a / (Math.PI * 2)) % 1 + 1) % 1 * N, i = Math.floor(x); return R[i % N] * (1 - x + i) + R[(i + 1) % N] * (x - i); }, on = (a, off, o, yy = 0) => { // Hüllform statt Stützfunktion: Punkt aus Radius
    const r = rr(a) * 0.985 + off; return o.set(P.pelvis.x + Math.sin(a) * r, y + yy, cz + Math.cos(a) * r); };
  K.grid(48, 4, (u, v, o) => on(u * Math.PI * 2, 0.006 + Math.sin(v * Math.PI) * 0.005, o, (v - 0.5) * 0.036 * s), 0x3a2c22);
  const q = new THREE.Vector3(); on(0, 0.014, q); K.puff(0.046, 0.034, 0.012, 0xc9ccd2, M4(q.x, q.y, q.z), 0.5);
  for (const a of [0.62, 0.95, -0.62, -0.95, -1.28]) { on(a, 0.024, q); const m = M4(q.x, q.y - 0.004, q.z, 0, a, 0), k = 0.0165 * s; K.add(new THREE.CylinderGeometry(k, k, k * 1.3, 14, 1, true), 0x1c1f27, m); const up = new THREE.SphereGeometry(k, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), dn = new THREE.SphereGeometry(k, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); K.add(up, 0xe9b949, m.clone().multiply(M4(0, k * 0.65, 0))); K.add(dn, 0x1f9fae, m.clone().multiply(M4(0, -k * 0.65, 0))); }
  return (P.gear.belt = shared(K.build()));
}
function apronGeo(P, color) {
  const key = 'apron' + color; if (P.gear[key]) return P.gear[key];
  const K = new Kit(), s = P.h / 1.78, y0 = P.chest.y + 0.02 * s, y1 = P.pelvis.y - 0.02 * s;
  K.grid(14, 14, (u, v, o) => { const y = y0 + (y1 - y0) * v, w = (0.1 + 0.06 * Math.min(1, v * 1.6)) * s, x = P.pelvis.x + (u - 0.5) * 2 * w; let z = null; for (const k of [0.04, 0.07, 0.11]) { z = reach(P, x, y, 1, k); if (z != null) break; } o.set(x, y, (z ?? 0.1) + 0.014); }, (u, v) => v < 0.05 || u < 0.05 || u > 0.95 ? dark(color, 0.7) : color);
  return (P.gear[key] = shared(K.build()));
}
function glassesGeo(P, dim = false) {
  const key = 'gl' + dim; if (P.gear[key]) return P.gear[key];
  const K = new Kit(), e = Math.abs(P.eye.x - P.head.x) || 0.032, cx = P.head.x, y = P.eye.y - 0.004, z = P.eye.z + 0.026, m = 0x17181d;
  for (const sx of [-1, 1]) { K.add(new THREE.TorusGeometry(0.0225, 0.0021, 8, 26), m, new THREE.Matrix4().makeScale(1.08, 0.86, 1).premultiply(M4(cx + sx * e, y, z, 0, sx * 0.12))); K.add(new THREE.CylinderGeometry(0.0016, 0.0016, 0.1, 6), m, M4(cx + sx * (e + 0.031), y + 0.006, z - 0.05, Math.PI / 2, 0, sx * 0.07)); }
  K.add(new THREE.CylinderGeometry(0.0018, 0.0018, 0.019, 6), m, M4(cx, y + 0.005, z + 0.002, 0, 0, Math.PI / 2));
  return (P.gear[key] = shared(K.build()));
}
// Halstuch der Schattengilde über Mund und Nase
function scarfGeo(P, color) {
  const key = 'scarf' + color; if (P.gear[key]) return P.gear[key];
  const K = new Kit(), y1 = P.eye.y - 0.034, y0 = P.head.y - 0.06, cz = P.head.z + 0.01, cx = P.head.x;
  K.grid(40, 10, (u, v, o) => { const a = u * Math.PI * 2, y = y0 + (y1 - 0.02 * (1 - Math.cos(a)) - y0) * v, dx = Math.sin(a), dz = Math.cos(a); let r = 0.07; for (const q of P.headV) { if (Math.abs(q.y - y) > 0.022) continue; const x = q.x - cx, z = q.z - cz, l = Math.hypot(x, z); if (l < 0.13 && (x * dx + z * dz) / Math.max(l, 1e-4) > 0.96) r = Math.max(r, l); } r = Math.min(r, 0.092 + 0.04 * Math.max(0, dz)) + 0.007 + Math.sin(v * 9 + a * 2) * 0.0022 + (1 - v) * 0.012; o.set(cx + dx * r, y, cz + dz * r); }, (u, v) => (v > 0.92 ? dark(color, 0.7) : color));
  return (P.gear[key] = shared(K.build()));
}
const gearMat = new Map();
function clothMaterial() {
  const k = quality === 'low'; if (gearMat.has(k)) return gearMat.get(k);
  const m = k ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, metalness: 0 });
  m.userData.shared = true; gearMat.set(k, m); return m;
}

// ------------------------------------------------------------------ Figur
const CP = new THREE.Vector3(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), QC = new THREE.Quaternion();
const ease = (t) => t * t * (3 - 2 * t);
export class Person {
  constructor(id, { height = null, look = {}, fallback = null } = {}) {
    id = personId(id); const [sex, , , F] = PEOPLE[id];
    this.root = new THREE.Group(); this.root.name = 'mensch:' + id; this.model = id; this.sex = sex; this.look = look; this.height = height; this.child = !!F.child; this.hasHat = !!F.hat;
    this.target = 'idle'; this.oneShot = null; this.oneShotT = 0; this.speed = 0; this.talking = false; this.t = Math.random() * 20; this.w = {}; this.blinkT = 1 + Math.random() * 4;
    this.mixer = null; this.actions = {}; this.current = null; this.materials = []; this.skins = []; this.far = 0; this.skip = 0; this.disposed = false; this.dims = { legLen: 0.82 };
    Promise.all([load(id), load('anim_' + (sex === 'w' ? 'f' : 'm'))]).then(([g, a]) => { if (!this.disposed) this.build(g, a.animations); }).catch(e => {
      console.warn('Mensch', id, e); if (this.disposed || !fallback || this.alt) return;
      try { this.root.clear(); this.mixer = null; this.alt = fallback(); this.root.add(this.alt.root); this.dims = this.alt.dims || this.dims; } catch (e2) { console.warn('Ersatzfigur', e2); }
    });
  }
  get object() { return this.root; }
  build(g, clips) {
    const P = prepare(this.model, g), inst = cloneRig(g.scene), L = this.look, H = this.height || P.h, k = H / P.h, B = {};
    const own = new Map();
    inst.traverse(o => { if (o.isBone) B[o.name] = o; if (!o.isMesh) return; const src = o.material; if (!own.has(src)) own.set(src, material(src, L, P.info, this.materials)); o.material = own.get(src); o.castShadow = true; o.receiveShadow = false; o.geometry.boundingSphere = o.geometry.boundingSphere?.fig ? o.geometry.boundingSphere : Object.assign(new THREE.Sphere(new THREE.Vector3(0, P.h * 0.52, 0), P.h * 0.8), { fig: 1 }); o.frustumCulled = true; this.skins.push([o, o.geometry]); });
    inst.updateMatrixWorld(true); this.B = B; this.inst = inst;
    const put = (geo, bone) => { const m = new THREE.Mesh(geo, clothMaterial()); m.castShadow = true; inst.add(m); m.updateMatrixWorld(true); B[bone]?.attach(m); return m; };
    if (L.cap != null && !this.hasHat) put(capGeo(P, L.cap, L.capFront ?? L.cap), 'Bip01_Head');
    if (L.glasses) put(glassesGeo(P), 'Bip01_Head');
    if (L.mask != null) put(scarfGeo(P, L.mask), 'Bip01_Head');
    if (L.backpack != null) put(packGeo(P, L.backpack), 'Bip01_Spine2');
    if (L.belt) put(beltGeo(P), 'Bip01_Pelvis');
    if (L.apron != null) put(apronGeo(P, L.apron), 'Bip01_Spine1');
    inst.scale.setScalar(k); inst.position.y = -P.bot * k; this.k = k; this.root.add(inst); this.dims.legLen = P.hipY * k;
    this.mixer = new THREE.AnimationMixer(inst);
    for (const c of clips) { const id = c.name + (this.child ? '_k' : ''); this.actions[CLIP[c.name] || c.name] = this.mixer.clipAction(fitClip(c, id, P, this.sex)); }
    this.fade(this.clipFor(this.oneShot || this.target), 0); if (this.current) this.current.time = Math.random() * this.current.getClip().duration;
    this.update(0);
  }
  clipFor(n) { return CLIP[n] || 'idle'; }
  fade(name, t = 0.28) {
    const a = this.actions[name] || this.actions.idle; if (!a || a === this.current) return;
    a.reset(); a.setLoop(THREE.LoopRepeat); a.play(); if (this.current) a.crossFadeFrom(this.current, t, false); this.current = a;
  }
  setLocomotion(speed) { if (this.alt) return this.alt.setLocomotion(speed); this.speed = speed; if (!this.oneShot) this.target = speed > 4.2 ? 'run' : speed > 0.25 ? 'walk' : (this.talking ? 'talk' : 'idle'); }
  setTalking(on, mood = 'talk') { if (this.alt) return this.alt.setTalking?.(on, mood); this.talking = on; this.mood = mood; if (!this.oneShot && this.speed < 0.25) this.target = on ? (mood === 'sad' ? 'sad' : 'talk') : 'idle'; }
  play(name, duration = 1.2, onDone) { if (this.alt) return this.alt.play(name, duration, onDone); this.oneShot = name; this.oneShotT = 0; this.oneShotDur = duration; this.oneShotDone = onDone; }
  hold(name) { if (this.alt) { this.alt.hold?.(name); return this; } this.target = name; this.oneShot = null; return this; }
  // Knochen um eine Achse der Figur drehen (unabhängig von der Knochenausrichtung)
  turn(bone, axis, angle) {
    const b = this.B[bone]; if (!b || Math.abs(angle) < 1e-4) return;
    this.inst.getWorldQuaternion(QC); QA.setFromAxisAngle(axis, angle); QA.premultiply(QC).multiply(QC.invert());
    b.parent.getWorldQuaternion(QB); const inv = QB.clone().invert(); b.quaternion.premultiply(inv.multiply(QA).multiply(QB)); b.updateMatrixWorld(true);
  }
  update(dt) {
    if (this.alt) return this.alt.update(dt);
    const cur = this.oneShot || this.target;
    if (this.oneShot) { this.oneShotT += dt; if (this.oneShotT >= this.oneShotDur) { const cb = this.oneShotDone; this.oneShot = null; this.oneShotDone = null; cb && cb(); } }
    if (!this.mixer) return;
    // Entfernte Figuren: einfacheres Netz, kein Schatten, seltener bewegt
    if (globalCam.cam && this.root.parent) { const d = CP.setFromMatrixPosition(globalCam.cam.matrixWorld).distanceTo(this.root.position), f = d > 34 ? 2 : d > (quality === 'high' ? 15 : 9) ? 1 : 0; if (f !== this.far) { this.far = f; for (const [m, g] of this.skins) { m.geometry = f ? lodGeometry(g, 0.045) : g; m.castShadow = f < 2; } }
      if (f && !this.oneShot) { this.acc = (this.acc || 0) + dt; if (++this.skip % (f === 2 ? 4 : 2)) return; dt = this.acc; } this.acc = 0; }
    this.t += dt;
    this.fade(this.clipFor(this.oneShot || this.target));
    const c = this.current; if (c) c.timeScale = c === this.actions.walk ? Math.max(0.55, this.speed / 1.35 / this.k) : c === this.actions.run ? Math.max(0.7, this.speed / 4.3 / this.k) : 1;
    this.mixer.update(dt);
    for (const n of ['throw', 'interact', 'defeat', 'sad', 'look', 'ride']) this.w[n] = (this.w[n] || 0) + ((cur === n ? 1 : 0) - (this.w[n] || 0)) * Math.min(1, dt * 10);
    const W = this.w, u = this.oneShot ? Math.min(1, this.oneShotT / this.oneShotDur) : 1, busy = W.throw + W.interact + W.defeat + W.sad + W.look + W.ride > 0.01;
    if (busy) {
      this.root.updateWorldMatrix(true, false); this.inst.updateMatrixWorld(true);
      if (W.throw > 0.01) { // Ausholen und Kapsel werfen: rechter Arm hinter den Kopf, dann durchziehen
        const a = ease(Math.min(1, u / 0.42)), b = u < 0.42 ? 0 : ease(Math.min(1, (u - 0.42) / 0.2)), e = u < 0.7 ? 0 : ease((u - 0.7) / 0.3), w = W.throw * (1 - e);
        this.turn('Bip01_Spine', AY, (-0.55 * a + 1.0 * b) * w); this.turn('Bip01_Spine1', AX, (-0.12 * a + 0.4 * b) * w);
        this.turn('Bip01_R_UpperArm', AX, (-2.5 * a + 1.25 * b) * w); this.turn('Bip01_R_UpperArm', AZ, -0.35 * a * w); this.turn('Bip01_R_Forearm', AX, (-1.35 * a + 1.25 * b) * w); this.turn('Bip01_L_UpperArm', AX, -0.8 * a * (1 - b) * w);
      }
      if (W.interact > 0.01) { const k = Math.sin(Math.min(1, u * 1.3) * Math.PI) * W.interact; this.turn('Bip01_Spine', AX, 0.18 * k); this.turn('Bip01_R_UpperArm', AX, -1.15 * k); this.turn('Bip01_R_Forearm', AX, -0.35 * k); this.turn('Bip01_Head', AX, 0.18 * k); }
      const d = Math.max(W.defeat, W.sad * 0.75); if (d > 0.01) { this.turn('Bip01_Spine', AX, 0.16 * d); this.turn('Bip01_Spine2', AX, 0.16 * d); this.turn('Bip01_Neck', AX, 0.2 * d); this.turn('Bip01_Head', AX, 0.34 * d); }
      if (W.look > 0.01) this.turn('Bip01_Head', AY, Math.sin(this.t * 1.4) * 0.55 * W.look);
      if (W.ride > 0.01) { const r = W.ride; this.turn('Bip01_Spine', AX, 0.12 * r); for (const [s, q] of [['L', 1], ['R', -1]]) { this.turn('Bip01_' + s + '_Thigh', AX, -1.25 * r); this.turn('Bip01_' + s + '_Thigh', AZ, q * 0.42 * r); this.turn('Bip01_' + s + '_Calf', AX, 1.15 * r); this.turn('Bip01_' + s + '_UpperArm', AX, -0.7 * r); this.turn('Bip01_' + s + '_Forearm', AX, -0.55 * r); } }
    }
    // Sprechen: Kiefer bewegt sich mit
    const jaw = this.B.Bip01_MJaw; if (jaw && quality !== 'low') { this.jaw0 = this.jaw0 || jaw.quaternion.clone(); jaw.quaternion.copy(this.jaw0); if (this.talking) { this.inst.updateMatrixWorld(true); this.turn('Bip01_MJaw', AX, 0.05 + 0.07 * Math.abs(Math.sin(this.t * 11) * Math.sin(this.t * 4.3))); } }
  }
  dispose() { this.alt?.dispose?.(); this.disposed = true; this.mixer?.stopAllAction(); for (const m of this.materials) m.dispose(); }
}
// Bewegung an die Figur anpassen: Vorwärtsdrift heraus, Hüfthöhe nach Beinlänge (Kinder)
const fitted = new Map();
function fitClip(c, id, P, sex) {
  const key = sex + id + (P.info.kid || '') + P.hipY.toFixed(2); if (fitted.has(key)) return fitted.get(key);
  const out = c.clone(); out.tracks = out.tracks.map(t => t.clone()).filter(t => !/^RootNode|Footsteps|MotionExtraction/.test(t.name));
  const hip = c.tracks.find(t => /^Bip01\.position$/.test(t.name));
  if (hip) { const t = out.tracks.find(t => t.name === hip.name), v = t.values, n = v.length / 3; let my = 0; for (let i = 0; i < n; i++) my += v[i * 3 + 1] / n; const k = Math.min(1.1, P.hipY / 0.9), x0 = v[0], z0 = v[2], dx = v[(n - 1) * 3] - x0, dz = v[(n - 1) * 3 + 2] - z0;
    for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0; v[i * 3] = (v[i * 3] - x0 - dx * f) * k; v[i * 3 + 2] = (v[i * 3 + 2] - z0 - dz * f) * k; v[i * 3 + 1] *= k; } }
  fitted.set(key, out); return out;
}
