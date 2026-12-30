/* FABELKICK – Figuren: Laden, Trikot-Shader (Farben, Muster, Nummer), Fernstufen, Fell */
import * as T from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const DIR = new URL('../assets/fig/', import.meta.url).href;
export const BONES = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L_Clavicle', 'L_UpperArm', 'L_Forearm', 'L_Hand', 'R_Clavicle', 'R_UpperArm', 'R_Forearm', 'R_Hand', 'L_Thigh', 'L_Calf', 'L_Foot', 'L_Toe0', 'R_Thigh', 'R_Calf', 'R_Foot', 'R_Toe0', 'Tail0', 'Tail1', 'Tail2', 'Tail3'];
const files = {}; let loader = null;
/** Modell laden (einmal je Datei): { geo:[lod0..2], maps, bones-Vorlage, inv } */
export function ladeFigur(name) {
  return files[name] || (files[name] = new Promise((ok, no) => {
    loader = loader || new GLTFLoader();
    loader.load(DIR + name + '.glb', g => {
      const r = { name, geo: [] }; let koerper = null, kopf = null;
      g.scene.traverse(o => { if (!o.isMesh) return; if (o.name === 'kopfmat') { kopf = o.material; return; } const i = +o.name.slice(3); r.geo[i] = o.geometry; koerper = o.material; if (o.isSkinnedMesh && !r.skel) r.skel = o.skeleton; });
      r.geo.forEach(q => { q.setAttribute('zone', q.getAttribute('_zone') || q.getAttribute('_ZONE')); q.deleteAttribute('_zone'); q.deleteAttribute('_ZONE'); q.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 3); });
      r.map = koerper.map; r.nrm = koerper.normalMap; r.kmap = kopf.map; r.knrm = kopf.normalMap;
      [r.map, r.nrm, r.kmap, r.knrm].forEach(t => { t.anisotropy = 4; });
      r.root = g.scene.getObjectByName('Pelvis'); r.info = r.root.userData; r.inv = r.skel.boneInverses; ok(r);
    }, undefined, e => { delete files[name]; no(e); });
  }));
}
const col = h => new T.Color(h);
const VS_KOPF = 'attribute vec4 zone; varying vec4 vZone; varying vec3 vRN;\n';
const FS_KOPF = `varying vec4 vZone; varying vec3 vRN; uniform sampler2D uKopf, uKopfN, uDruck; uniform vec3 uC1, uC2, uC3, uC4, uHaut, uHaar, uSchuh; uniform vec4 uArt; uniform float uGlut; uniform vec3 uGlutF; uniform float uEis;
float gStoff, gKopf, gHaar, gFein;
float kante(float d, float w){ return smoothstep(-w, w, d); }
`;
// uArt: x Muster, y Torwart, z Straße, w Schmutz
const FS_MAP = `
  gKopf = step(2.5, vZone.w) * step(vZone.w, 4.5); gHaar = step(3.5, vZone.w) * step(vZone.w, 4.5);
  vec4 tK = texture2D(uKopf, vMapUv), tB = texture2D(map, vMapUv);
  float fw = length(fwidth(vZone.xyz)) + 1e-5; float w = fw * 0.75;
  vec3 r = vZone.xyz; float ax = abs(r.x);
  vec3 hautF = tB.rgb * uHaut; float falt = clamp(tB.a / 0.36, 0.55, 1.5);
  gStoff = 0.0; vec3 c = hautF; gFein = clamp(1.0 - fw * 220.0, 0.0, 1.0);
  if (gKopf > 0.5) { c = gHaar > 0.5 ? tK.rgb * uHaar : tK.rgb * uHaut; }
  else if (vZone.w > 5.5) { c = mix(vec3(0.075, 0.06, 0.05), vec3(0.42, 0.36, 0.28), pow(vZone.x, 0.7)) * (0.75 + 0.35 * sin(vZone.x * 90.0)); }
  else if (vZone.w < 2.5) {
    // Armkoordinate im Urkörper: 0 Schulter … 1 Ellenbogen … 2 Handgelenk
    vec3 a0 = vec3(0.210, 1.428, -0.025), a1 = vec3(0.416, 1.230, -0.019); vec3 p = vec3(ax, r.y, r.z); vec3 ad = a1 - a0; float u = dot(p - a0, ad) / dot(ad, ad); bool arm = ax > 0.17 && u > -0.4 && r.y > 0.80 && ax > 0.24 - (r.y - 1.35) * 0.3;
    vec3 s1 = uC1; float m = uArt.x;
    vec2 q = vec2(r.x, r.y); float st = 0.0;
    if (m < 0.5) st = 0.0;
    else if (m < 1.5) st = kante(sin(r.x * 62.8 + 1.5708), w * 62.8);                       // Längsstreifen
    else if (m < 2.5) st = kante(sin(r.y * 52.0), w * 52.0);                                 // Querringe
    else if (m < 3.5) st = kante(0.045 - abs(r.x * 0.75 + (r.y - 1.22) * 0.66), w);         // Schärpe
    else if (m < 4.5) st = kante(r.x, w);                                                   // geteilt
    else if (m < 5.5) st = smoothstep(0.98, 1.42, r.y + 0.03 * sin(r.x * 70.0) * sin(r.y * 55.0));  // Verlauf
    else if (m < 6.5) { vec2 z = vec2(r.x * 9.0, r.y * 9.0); st = kante(0.5 - abs(fract(z.y - abs(fract(z.x) - 0.5) * 1.2) - 0.5) - 0.27, w * 9.0) * smoothstep(1.02, 1.3, r.y); } // Zacken
    else { vec2 z = r.xy * 42.0; z.x += step(1.0, mod(z.y, 2.0)) * 0.5; float hx = length(fract(z) - 0.5); st = (1.0 - smoothstep(0.32, 0.36 + w * 42.0, hx)) * 0.55 * smoothstep(1.35, 1.05, r.y); } // Schuppen/Punkte
    s1 = mix(uC1, uC4, st * (m > 4.5 ? 0.55 : 1.0));
    if (vZone.w > 1.5) { // Stutzen
      c = uC3; float ring = kante(0.007 - abs(abs(r.y - 0.392) - 0.013), w); c = mix(c, uC4, ring); c = mix(c, uC3 * 0.72, kante(0.018 - r.y + 0.09, w)); gStoff = 1.0;
    } else if (vZone.w > 0.5) { // Ärmel
      c = uC1; if (m > 3.5 && m < 4.5) c = r.x > 0.0 ? uC4 : uC1; if (m > 1.5 && m < 2.5) c = s1;
      c = mix(c, uC4, kante(u - 0.735, w * 3.4)); c = mix(c, uC4, kante(0.010 - abs(abs(r.z + 0.022) - 0.017), w) * step(0.3, vRN.y) * step(u, 0.66)); gStoff = 1.0;
    } else if (arm) {
      float ha = kante(ax - 0.575, w); // Handschuhe des Torwarts
      if (uArt.y > 0.5) { vec3 hs = mix(uC4, vec3(0.92), 0.55); if (u < 1.9 && ax < 0.575) { c = uC1; gStoff = 1.0; } else { c = mix(hs, uC1 * 0.6, kante(0.012 - abs(ax - 0.602), w)); gStoff = 1.0; } }
      else if (u < 0.55) { c = uC1; gStoff = 1.0; }
    } else if (r.y > 0.945) { // Trikot
      c = s1; vec2 kr = vec2(length(vec2(r.x, (r.z + 0.018) * 0.95)), r.y); c = mix(c, uC4, kante(0.092 - kr.x, w) * step(1.40, r.y));
      float seite = kante(0.024 - abs(r.z - 0.005), w) * step(0.10, ax) * step(r.y, 1.30); c = mix(c, uC4, seite * step(m, 3.5));
      float hint = step(vRN.z, 0.0); vec2 d = vec2((hint > 0.5 ? -r.x : r.x) / 0.34 + 0.5, (r.y - 1.0) / 0.44);
      if (d.x > 0.0 && d.x < 1.0 && d.y > 0.0 && d.y < 1.0 && abs(vRN.z) > 0.18 && ax < 0.175 && (hint > 0.5 || d.y > 0.3)) { vec4 z = texture2D(uDruck, vec2(d.x * 0.5 + hint * 0.5, d.y)); c = mix(c, z.rgb, z.a); }
      gStoff = 1.0;
    } else if (r.y > 0.565) { // Hose
      c = uC2; float s = kante(0.016 - abs(r.z - 0.012), w) * step(0.09, ax); c = mix(c, uC4, s); c = mix(c, uC4, kante(0.585 - r.y, w)); gStoff = 1.0;
      if (r.x > 0.045 && r.x < 0.125 && r.y > 0.63 && r.y < 0.72 && vRN.z > 0.2) { vec4 z = texture2D(uDruck, vec2(0.03 + (r.x - 0.045) / 0.08 * 0.10, 0.02 + (r.y - 0.63) / 0.09 * 0.16)); c = mix(c, z.rgb, z.a); }
    } else if (r.y < 0.105) { // Schuhe
      c = uSchuh; c = mix(c, vec3(0.03), kante(0.022 - r.y, w)); c = mix(c, vec3(0.93), kante(0.007 - abs(abs(r.z - 0.015 - r.y * 0.35) - 0.016), w) * step(0.03, r.y) * step(r.y, 0.08)); gStoff = 0.6; falt = mix(falt, 1.0, 0.6);
    }
    if (gStoff > 0.5 && gStoff < 1.5 && r.y > 0.105) { float web = sin(r.y * 2600.0) * sin((r.x + r.z) * 2600.0); if (vZone.w > 0.5) falt = 0.94; c *= falt * (1.0 + 0.10 * web * gFein); }
    float dr = uArt.w * smoothstep(1.0, 0.0, r.y) * smoothstep(0.35, 0.75, fract(sin(dot(floor(r * 46.0), vec3(12.9, 78.2, 37.7))) * 43758.5)); c = mix(c, vec3(0.10, 0.075, 0.035), dr * 0.35);
  }
  c = mix(c, vec3(0.62, 0.86, 1.0) * (0.55 + 0.6 * dot(c, vec3(0.33))), uEis * 0.75);
  diffuseColor.rgb = c; diffuseColor.a = gHaar > 0.5 ? tK.a : 1.0;`;
const FS_NRM = `
  { vec3 mN = gKopf > 0.5 ? texture2D(uKopfN, vMapUv).xyz * 2.0 - 1.0 : texture2D(normalMap, vMapUv).xyz * 2.0 - 1.0; if (gHaar > 0.5) mN = vec3(0.0, 0.0, 1.0); if (vZone.w > 0.5 && vZone.w < 2.5) mN = mix(mN, vec3(0.0, 0.0, 1.0), 0.85);
    mN.xy *= normalScale; normal = normalize(tbn * mN); }`;

/** Material für eine Figur. k: Trikotfarben, o: Muster, Haut-/Haarton, Aufdruck … */
export function figurMat(f, o) {
  const m = new T.MeshStandardMaterial({ map: f.map, normalMap: f.nrm, roughness: 0.75, metalness: 0, alphaTest: 0.35 });
  const u = m.userData.u = { uKopf: { value: f.kmap }, uKopfN: { value: f.knrm }, uDruck: { value: o.druck || null }, uC1: { value: col(o.shirt) }, uC2: { value: col(o.shorts) }, uC3: { value: col(o.socks) }, uC4: { value: col(o.trim) }, uSchuh: { value: col(o.schuh || '#f2f2f2') },
    uHaut: { value: new T.Color(1, 1, 1) }, uHaar: { value: new T.Color(1, 1, 1) }, uArt: { value: new T.Vector4(o.muster || 0, o.gk ? 1 : 0, o.street ? 1 : 0, 0) }, uGlut: { value: 0 }, uGlutF: { value: new T.Color('#ff7a20') }, uEis: { value: 0 } };
  if (o.haut) u.uHaut.value.copy(o.haut); if (o.haar) u.uHaar.value.copy(o.haar);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VS_KOPF + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vZone = zone; vRN = normal;');
    sh.fragmentShader = FS_KOPF + sh.fragmentShader.replace('#include <map_fragment>', FS_MAP).replace('#include <normal_fragment_maps>', FS_NRM)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gKopf > 0.5 ? (gHaar > 0.5 ? 0.62 : 0.52) : gStoff > 0.9 ? 0.72 : gStoff > 0.3 ? 0.32 : 0.58;')
      .replace('#include <emissivemap_fragment>', `{ float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * fr * 0.22 + uGlutF * uGlut * (0.10 + 1.6 * fr) + vec3(0.25, 0.6, 1.0) * uEis * fr * 0.8; }`);
  };
  m.customProgramCacheKey = () => 'fk-figur-1'; return m;
}
/** Aufdruck: links Brust (Wappen, kleine Nummer), rechts Rücken (Name, Nummer) */
export function druck(name, nr, farbe, wappen, rand) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d'), F = '"FK Display",Impact,"Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const txt = (s, x, y, px, max) => { do { g.font = `800 ${px}px ${F}`; px -= 2; } while (g.measureText(s).width > max && px > 12); if (rand) { g.strokeStyle = rand; g.lineWidth = Math.max(4, px * 0.09); g.strokeText(s, x, y); } g.fillStyle = farbe; g.fillText(s, x, y); };
  if (wappen) { g.save(); g.translate(176, 86); g.scale(0.92, 0.92); wappen(g, 46); g.restore(); }
  txt(String(nr), 84, 92, 46, 60); txt(String(nr), 24, 285, 44, 44); txt('ANMACHA', 128, 158, 40, 168);
  if (name) txt(String(name).toUpperCase(), 384, 62, 44, 196); txt(String(nr), 384, 172, 168, 200);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const TIEFE = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
/** eine Figur in der Szene */
export class Figur {
  constructor(f, o) {
    this.f = f; this.root = new T.Group(); this.bones = []; const map = {}; const klon = f.root.clone(true); klon.traverse(b => { map[b.name] = b; }); this.root.add(klon);
    const n = f.skel.bones.length; for (let i = 0; i < n; i++) this.bones.push(map[f.skel.bones[i].name]);
    this.skel = new T.Skeleton(this.bones, f.inv); this.idx = {}; f.skel.bones.forEach((b, i) => { this.idx[b.name] = i; }); this.mat = figurMat(f, o); this.u = this.mat.userData.u; this.lod = -1; this.mesh = [];
    f.geo.forEach((g, i) => { const m = new T.SkinnedMesh(g, this.mat); m.bind(this.skel, new T.Matrix4()); m.frustumCulled = false; m.visible = false; m.castShadow = true; m.receiveShadow = i === 0; this.mesh[i] = m; this.root.add(m); });
    this.ruhe = this.bones.map(b => b.quaternion.clone()); this.huefte = f.info.huefte; this.setLod(1);
  }
  setLod(l) { if (l === this.lod) return; this.lod = l; this.mesh.forEach((m, i) => { m.visible = i === l; }); }
  schatten(an) { this.mesh.forEach(m => { m.castShadow = an; }); }
  weg() { this.root.removeFromParent(); this.mat.dispose(); if (this.u.uDruck.value) this.u.uDruck.value.dispose(); this.skel.dispose(); }
}
