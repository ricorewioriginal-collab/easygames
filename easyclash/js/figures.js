/* EASYCLASH – Figuren laden, klonen und mit dem gemeinsamen Effekt-Shader versehen (Randlicht, Aura, Treffer-Blitz, Auflösen, Einfrieren) */
import * as T from 'three';
import { GLTFLoader } from '../vendor/addons/loaders/GLTFLoader.js'; import { clone } from '../vendor/addons/utils/SkeletonUtils.js';
import { Rig, KEYS } from './rig.js'; import { buildToy } from './toy.js';
export const BASE = new URL('..', import.meta.url).href;
const loader = new GLTFLoader(), files = new Map(); let kitP = null;
export const loadGLB = f => { if (!files.has(f)) files.set(f, loader.loadAsync(BASE + 'assets/' + f + '.glb').catch(e => { files.delete(f); throw e; })); return files.get(f); };
const script = src => new Promise((r, j) => { const s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = j; document.head.append(s); });
const getKit = () => kitP || (kitP = (async () => { if (!window.EasyFiguren) await script(BASE + '../figuren/figuren.js'); return window.EasyFiguren.create({ THREE: T, GLTFLoader, base: BASE + '../figuren/' }); })());
const FXF = `
uniform vec3 uRim,uTint; uniform float uRimP,uFlash,uTintK,uDis,uTime,uNoise,uStripe,uIce,uAmb; varying vec3 vFxP; varying vec3 vFxB;
float fxH(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fxN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fxH(i),fxH(i+vec3(1,0,0)),f.x),mix(fxH(i+vec3(0,1,0)),fxH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fxH(i+vec3(0,0,1)),fxH(i+vec3(1,0,1)),f.x),mix(fxH(i+vec3(0,1,1)),fxH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function patch(m, U, H) {
  if (m.userData.ec) return m; m.userData.ec = 1;
  const prev = m.onBeforeCompile, key0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '', gl = !!m.userData.gl;
  m.onBeforeCompile = (s, r) => {
    if (prev) prev.call(m, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFxP; varying vec3 vFxB; ' + (gl ? 'attribute float aGl; varying float vGl;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n vFxB=position;' + (gl ? ' vGl=aGl;' : '')).replace('#include <fog_vertex>', '#include <fog_vertex>\n vFxP=(modelMatrix*vec4(transformed,1.)).xyz;');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FXF + (gl ? 'varying float vGl;' : '')).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n float fxD=0.; if(uDis>0.){ fxD=fxN(vFxP*9.+uTime*.6)*.75+fxN(vFxP*24.)*.25; if(fxD<uDis) discard; }');
    if (gl) f = f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.88,.12,min(vGl,1.));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(vGl>1.5) totalEmissiveRadiance+=vColor*2.4;');
    f = f.replace('#include <opaque_fragment>', `{ vec3 fv=normalize(vViewPosition); float nv=1.-saturate(abs(dot(normal,fv))); float rr=pow(nv,2.2);
      outgoingLight=mix(outgoingLight,outgoingLight*uTint*1.6+uTint*.12,uTintK);
      outgoingLight+=diffuseColor.rgb*uAmb+vec3(.55,.62,.75)*pow(nv,3.)*.12;
      if(uStripe>0.){ vec3 lp=vFxB; }
      if(uIce>0.) outgoingLight=mix(outgoingLight,vec3(.45,.8,1.)*(.35+rr*1.6+dot(outgoingLight,vec3(.33))*.7),uIce);
      if(uNoise>0.){ float q=fxH(floor(vec3(gl_FragCoord.xy*.5,floor(uTime*24.)))); outgoingLight=mix(outgoingLight,vec3(q)*1.1,uNoise*(.35+.65*step(.45,fxN(vec3(0.,vFxP.y*7.-uTime*5.,uTime*3.))))); }
      outgoingLight+=uRim*rr*uRimP; outgoingLight=mix(outgoingLight,vec3(1.6),uFlash*(.35+.65*nv)); if(uDis>0.) outgoingLight+=uRim*6.*smoothstep(.12,0.,fxD-uDis); }
    #include <opaque_fragment>`); s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => key0 + '|ec' + (gl ? 1 : 0) + H; m.needsUpdate = true; return m;
}
/* Streifenhemd des Schiedsrichters: Textur im Rumpfbereich überzeichnen */
function stripes(m) { const prev = m.onBeforeCompile, k0 = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { prev(s, r); s.vertexShader = s.vertexShader.replace('#include <skinning_vertex>', 'vRest=position; vRestN=normal;\n#include <skinning_vertex>').replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN;'); s.uniforms.uSt = m.userData.st; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN; uniform mat4 uSt;').replace('#include <map_fragment>', '#include <map_fragment>\n { vec3 q=(uSt*vec4(vRest,1.)).xyz; if(q.y>.56&&q.y<.835&&abs(q.x)<.2){ float w=step(.5,fract(q.x*22.+.25)); diffuseColor.rgb=mix(vec3(.02),vec3(.86),w); } else if(q.y<=.56&&q.y>.05&&abs(q.x)<.14) diffuseColor.rgb*=.16; }'); }; m.customProgramCacheKey = () => k0 + 'st'; }

/* ---------- Waffen ---------- */
const mt = (c, r = .35, m = .85, e) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e ? { emissive: e, emissiveIntensity: 1.6 } : {}) });
function prop(kind, col) {
  const g = new T.Group(), add = (geo, m, y, o = {}) => { const x = new T.Mesh(geo, m); x.position.set(o.x || 0, y, o.z || 0); if (o.r) x.rotation.set(...o.r); if (o.s) x.scale.set(...o.s); x.castShadow = true; g.add(x); return x; }, steel = mt('#cfd8e6', .22, .95), gold = mt('#d9a93c', .3, .95), grip = mt('#3a2418', .8, 0), glow = mt('#111111', .4, .2, col), wood = mt('#6a4428', .7, 0);
  const blade = (l, w, y0) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(-w * .8, l * .86); s.lineTo(0, l); s.lineTo(w * .8, l * .86); s.lineTo(w, 0); add(new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .008, bevelThickness: .01, bevelSegments: 1 }), steel, y0, { z: -.006 }); add(new T.BoxGeometry(w * .35, l * .78, .038), glow, y0 + l * .42); };
  if (kind === 'sword' || kind === 'great') { const G = kind === 'great' ? 1.45 : 1; add(new T.CylinderGeometry(.017, .02, .24 * G, 10), grip, 0); add(new T.SphereGeometry(.032, 12, 8), gold, -.13 * G); add(new T.CapsuleGeometry(.02, .2 * G, 4, 8), gold, .13 * G, { r: [0, 0, Math.PI / 2] }); blade(.82 * G, .038 * G, .15 * G); }
  if (kind === 'dagger2') { add(new T.CylinderGeometry(.015, .018, .14, 10), grip, 0); add(new T.BoxGeometry(.11, .022, .035), gold, .08); blade(.36, .026, .09); }
  if (kind === 'spear') { add(new T.CylinderGeometry(.016, .016, 1.75, 10), wood, .15); add(new T.CylinderGeometry(.028, .02, .1, 10), gold, 1.02); blade(.34, .05, 1.05); add(new T.ConeGeometry(.022, .12, 8), steel, -.78, { r: [Math.PI, 0, 0] }); }
  if (kind === 'staff') { add(new T.CylinderGeometry(.018, .022, 1.5, 10), wood, .1); add(new T.TorusGeometry(.085, .014, 8, 22, 5), gold, .95); add(new T.IcosahedronGeometry(.05, 1), glow, .95); for (const y of [.8, -.5]) add(new T.CylinderGeometry(.028, .028, .05, 12), gold, y); }
  if (kind === 'hammer') { add(new T.CylinderGeometry(.02, .024, .95, 10), wood, .22); add(new T.BoxGeometry(.36, .2, .2), mt('#8a94a4', .35, .9), .74); for (const x of [-.19, .19]) add(new T.BoxGeometry(.035, .23, .23), gold, .74, { x }); add(new T.BoxGeometry(.12, .1, .215), glow, .74); }
  if (kind === 'bow') { const c = new T.CatmullRomCurve3([[0, -.62, -.12], [.0, -.42, .05], [0, 0, .12], [0, .42, .05], [0, .62, -.12]].map(p => new T.Vector3(...p))); add(new T.TubeGeometry(c, 30, .017, 8), wood, 0); add(new T.CylinderGeometry(.003, .003, 1.24, 4), mt('#ffffff', .5, 0, col), 0, { z: -.12 }); add(new T.CylinderGeometry(.024, .024, .14, 10), gold, 0, { z: .12 }); }
  return g;
}
export const mkUni = () => ({ uRim: { value: new T.Color('#000') }, uTint: { value: new T.Color('#fff') }, uRimP: { value: 0 }, uFlash: { value: 0 }, uTintK: { value: 0 }, uDis: { value: 0 }, uTime: { value: 0 }, uNoise: { value: 0 }, uStripe: { value: 0 }, uIce: { value: 0 }, uAmb: { value: .16 } });
async function body(spec, look, U) {
  let root, kitF = null; if (spec.f) root = clone((await loadGLB('fig/' + spec.f)).scene); else if (spec.kit) { const K = await getKit(); kitF = await K.make(K.fromRoster(look)); root = kitF.root; if (root.parent) root.removeFromParent(); } else root = buildToy(look);
  root.traverse(m => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; const one = x => { if (/weapon_mat/.test(x.name)) { m.visible = false; m.userData.noSize = 1; return x; } let y = x.clone(); if (kitF) { y.onBeforeCompile = x.onBeforeCompile; y.customProgramCacheKey = x.customProgramCacheKey; } if (!y.isMeshStandardMaterial) { const s = new T.MeshStandardMaterial({ color: y.color, map: y.map, transparent: y.transparent, alphaTest: y.alphaTest, side: y.side, vertexColors: y.vertexColors, roughness: .75, metalness: 0 }); s.name = y.name; y = s; } if (/^pc_/.test(y.name)) y.vertexColors = false; y.userData = { ...x.userData, ec: 0 }; if (y.metalness > .6 && !y.metalnessMap && spec.f && !y.vertexColors) y.metalness = .35; if (y.transparent && !/glass|hair|lash|eye|brow/i.test(y.name) && y.map) { y.alphaTest = y.alphaTest || .4; } y.envMapIntensity = .9; patch(y, U, spec.stripes ? 'S' : ''); return y; }; m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); });
  const rig = new Rig(root, { h: spec.h || (spec.toy ? 1.55 : 1.8), wide: spec.wide }); if (spec.stripes) { rig.wrap.updateMatrixWorld(true); root.traverse(m => { if (!m.isMesh) return; const M = new T.Matrix4(); if (m.isSkinnedMesh) M.copy(m.bindMatrix); const b = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position); m.userData.b = b; m.userData.M = M; }); const all = new T.Box3(); root.traverse(m => { if (m.isMesh) all.union(m.userData.b); }); const sz = all.getSize(new T.Vector3()), ax = sz.y >= sz.z ? 'y' : 'z', k = 1 / sz[ax], c = all.getCenter(new T.Vector3()), S = new T.Matrix4(); if (ax === 'y') S.set(k, 0, 0, -c.x * k, 0, k, 0, -all.min.y * k, 0, 0, k, -c.z * k, 0, 0, 0, 1); else S.set(k, 0, 0, -c.x * k, 0, 0, k, -all.min.z * k, 0, k, 0, -c.y * k, 0, 0, 0, 1); root.traverse(m => { if (m.isMesh) for (const x of [].concat(m.material)) { x.userData.st = { value: S }; stripes(x); } }); }
  return rig;
}
/* Figuren, die nicht mehr gebraucht werden, aus dem Grafikspeicher nehmen (die letzten vier bleiben für Revanchen) */
const recent = []; export function trim(keep) { for (const k of keep) { const i = recent.indexOf(k); if (i >= 0) recent.splice(i, 1); recent.push(k); } while (recent.length > Math.max(6, keep.length)) { const k = 'fig/' + recent.shift(), p = files.get(k); files.delete(k); if (p) p.then(g => g.scene.traverse(m => { if (!m.isMesh) return; m.geometry.dispose(); for (const x of [].concat(m.material)) { for (const t in x) if (x[t] && x[t].isTexture) x[t].dispose(); x.dispose(); } })).catch(() => {}); } }
/* Eine spielbare Figur: Körper, Verwandlungen und Waffe */
export class Fig {
  constructor() { this.group = new T.Group(); this.U = mkUni(); this.t = 0; this.rigs = []; this.props = []; this.scale = 1; this.want = 1; this.rim = new T.Color(); }
  static async make(ch, o = {}) {
    const f = new Fig(), specs = [ch.fig]; f.ch = ch; if (!o.plain) for (const x of ch.forms || []) if (x.fig) specs.push(x.fig); f.rigs = await Promise.all(specs.map(s => body(s, ch.look || {}, f.U))); f.specs = specs; f.rigs.forEach((r, i) => { r.wrap.visible = !i; f.group.add(r.wrap); }); f.rig = f.rigs[0]; f.U.uNoise.value = ch.fig.noise ? .8 : 0; f.setTint(ch.fig.tint); f.h = f.rig.h;
    if (ch.fig.prop) { const n = ch.fig.prop === 'dagger2' ? 2 : 1; for (let i = 0; i < n; i++) { const p = prop(ch.fig.prop, ch.col); p.userData.side = i ? 'L' : 'R'; p.userData.kind = ch.fig.prop; p.traverse(m => { if (m.isMesh) patch(m.material, f.U, 'p'); }); f.group.add(p); f.props.push(p); } } return f;
  }
  setTint(c) { this.U.uTintK.value = c ? .75 : 0; if (c) this.U.uTint.value.set(c); }
  setForm(n) { let k = 0, sc = 1, c = null; for (let i = 0; i < n; i++) { const x = this.ch.forms[i]; if (x.fig) { k = 1 + this.ch.forms.slice(0, i).filter(y => y.fig).length; c = x.fig.tint || null; } sc = x.sc || sc; } this.rigs.forEach((r, i) => { r.wrap.visible = i === k; }); this.rig = this.rigs[k]; this.want = sc; this.setTint(c || (k ? null : this.ch.fig.tint)); this.h = this.rig.h * sc; this.props.forEach(p => { p.visible = !k; }); }
  /* p Haltung (44 Zahlen) */
  pose(p, dt) { this.t += dt; this.U.uTime.value = this.t; this.scale += (this.want - this.scale) * Math.min(1, dt * 6); this.group.scale.setScalar(this.scale); this.rig.apply(p, dt); for (const q of this.props) { const s = q.userData.side, a = this.rig.W['hand' + s]; q.position.copy(a); q.quaternion.copy(this.rig.G['hand' + s]); const g = s === 'L' ? 1 : -1; q.translateX(g * .07); q.rotateX(q.userData.kind === 'bow' ? 0 : -.5); q.rotateZ(q.userData.kind === 'spear' || q.userData.kind === 'staff' ? -g * .25 : -g * .75); } }
  joint(k, out) { out.copy(this.rig.W[k]).multiplyScalar(this.scale); out.applyQuaternion(this.group.quaternion); return out.add(this.group.position); }
  dispose() { this.group.removeFromParent(); this.group.traverse(m => { if (m.isMesh) { for (const x of [].concat(m.material)) x.dispose(); if (m.isSkinnedMesh) m.skeleton.dispose(); m.geometry.dispose(); } }); }
}
void KEYS;
