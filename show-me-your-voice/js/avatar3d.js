// SHOW ME YOUR VOICE – eigene Figur aus Einzelteilen (assets3d/ava): Körper + Outfit, Frisur, Bart, Accessoire, Piercing.
// Alle Teile sind auf demselben Körper erzeugt (tools/smyv-cast) und hängen am selben Skelett. Farben kommen erst hier dazu.
import * as THREE from 'three';
import * as SU from 'three/addons/utils/SkeletonUtils.js';

const SKIN = [[1, 0.9, 0.86], [1, 0.8, 0.68], [0.82, 0.55, 0.4], [0.6, 0.36, 0.24], [1.75, 1.6, 1.5], [0.95, 0.88, 0.85]];   // Faktor auf die Hautvorlage je Hautton
const DARK = 4;   // ab diesem Hautton die dunkle Hautvorlage nehmen
const HAIR_CUT = { cap: 0.075, hut: 0.06 };   // Haare unter Kappe/Hut: so weit über der Kopfmitte abschneiden (Meter)

// Bart aus Haarschichten: die gemalte Bartfläche wird in dünnen Lagen übereinander gelegt, jede Lage lässt nur einzelne Haare stehen
export function furBeard(root, len, layers, color) {
  let src = null, eye = null; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isSkinnedMesh) return; if (o.material.name === 'Eyes') eye = o; if (o.material.name === 'Skin details') src = o; }); if (!src || !eye) return;
  const at = (o, i, v) => o.applyBoneTransform(i, v.fromBufferAttribute(o.geometry.attributes.position, i)), v = new THREE.Vector3(), E = new THREE.Vector3(), n = eye.geometry.attributes.position.count; for (let i = 0; i < n; i++) E.add(at(eye, i, v)); E.divideScalar(n);
  const g = src.geometry, ix = g.index.array, P = g.attributes.position, W = []; for (let i = 0; i < P.count; i++) W.push(at(src, i, new THREE.Vector3()).clone());
  const keep = []; for (let i = 0; i < ix.length; i += 3) { v.copy(W[ix[i]]).add(W[ix[i + 1]]).add(W[ix[i + 2]]).divideScalar(3); if (Math.abs(v.x) < 0.05 && Math.abs(v.y - E.y) < 0.04 && v.z > E.z - 0.06) continue; keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  if (keep.length < 300) return; const a = ix[0], b = ix[1], raw = new THREE.Vector3().fromBufferAttribute(P, a).distanceTo(v.fromBufferAttribute(P, b)), k = raw / Math.max(1e-6, W[a].distanceTo(W[b]));
  const g2 = new THREE.BufferGeometry(); for (const s in g.attributes) g2.setAttribute(s, g.attributes[s]); g2.morphAttributes = g.morphAttributes; g2.morphTargetsRelative = g.morphTargetsRelative; g2.setIndex(keep);
  for (let i = 1; i <= layers; i++) { const t = i / layers, m = new THREE.MeshStandardMaterial({ name: 'Bartlage', map: src.material.map, color: color || src.material.color, roughness: 0.62, side: 2 });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { fo: { value: t * len * k }, ft: { value: t } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float fo,ft;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=objectNormal*fo;transformed.y-=fo*ft*.9;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ft;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}').replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=vMapUv*vec2(420.,420.);vec2 c=floor(q),f=fract(q)-.5;float h=fh(c);float cov=smoothstep(.12,.75,diffuseColor.a);if(h*cov<ft*.92+.03||dot(f,f)>.25*(1.15-ft*.75))discard;diffuseColor.a=1.;diffuseColor.rgb*=(.6+1.*ft)*(.75+.6*fh(c+7.));}'); };
    m.customProgramCacheKey = () => 'smyv-fur'; const o = new THREE.SkinnedMesh(g2, m); o.name = 'bart'; o.frustumCulled = false; if (src.morphTargetDictionary) { o.morphTargetDictionary = src.morphTargetDictionary; o.morphTargetInfluences = src.morphTargetInfluences.slice(); } src.parent.add(o); o.position.copy(src.position); o.quaternion.copy(src.quaternion); o.scale.copy(src.scale); o.bind(src.skeleton, src.bindMatrix); }
}

// Locken: kurze Frisur als Grundform, darüber Lagen mit räumlichem Rauschen, das nach außen in einzelne Kringel zerfällt
export function curls(src, len, layers, color) {
  src.parent.updateMatrixWorld(true);
  const g = src.geometry, P = g.attributes.position, a = new Float32Array(P.count * 3), v = new THREE.Vector3(), w = []; for (let i = 0; i < P.count; i++) { src.applyBoneTransform(i, v.fromBufferAttribute(P, i)); a.set([v.x, v.y, v.z], i * 3); if (i < 2) w.push(v.clone()); }
  for (let i = 0; i < a.length; i++) a[i] -= w[0].getComponent(i % 3) - 0.3;   // kleine Werte, sonst wird das Rauschen ungenau
  const k = new THREE.Vector3().fromBufferAttribute(P, 0).distanceTo(v.fromBufferAttribute(P, 1)) / Math.max(1e-6, w[0].distanceTo(w[1])), g2 = new THREE.BufferGeometry(); for (const n in g.attributes) g2.setAttribute(n, g.attributes[n]); g2.setIndex(g.index); g2.setAttribute('aRest', new THREE.BufferAttribute(a, 3)); src.visible = false;
  for (let i = 0; i <= layers; i++) { const t = i / layers, m = new THREE.MeshStandardMaterial({ name: 'Locken', color, roughness: 0.7, side: 2 });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { fo: { value: (0.004 + t * len) * k }, ft: { value: t } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRest;varying vec3 vR;uniform float fo;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=objectNormal*fo;vR=aRest;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;uniform float ft;float ch(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}')
        .replace('#include <map_fragment>', '#include <map_fragment>\n{vec3 q=vR*120.;q+=2.2*vec3(cn(q*.45+ft*2.),cn(q*.45+9.+ft*2.),cn(q*.45+17.-ft*2.));float r=abs(cn(q)-.5)*2.,b=cn(q*2.3);float d=(1.-r)*.75+b*.35;if(ft>0.&&d<.42+ft*.34)discard;diffuseColor.rgb*=(.22+1.25*ft*ft)*(.5+.9*b);}'); };
    m.customProgramCacheKey = () => 'smyv-curl'; const o = new THREE.SkinnedMesh(g2, m); o.name = 'locken'; o.frustumCulled = false; src.parent.add(o); o.bind(src.skeleton, src.bindMatrix); }
}

export function buildAvatars({ loader, tuneMats, mobile }) {
  const files = {}, tex = {}, looks = {}, tl = new THREE.TextureLoader();
  const part = n => files[n] || (files[n] = loader.loadAsync('assets3d/ava/' + n + '.glb').then(g => g.scene, e => { delete files[n]; throw e; }));
  const skinTex = n => tex[n] || (tex[n] = tl.loadAsync('assets3d/ava/haut-' + n + '.webp').then(t => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, e => { delete tex[n]; throw e; }));
  const A = () => window.SMYVAvatar;
  const norm = look => { const { OPT, DEF } = A(), o = {}; for (const k of ['body', 'skin', 'hair', 'hairColor', 'outfit', 'outfitColor', 'legColor', 'acc', 'beard', 'piercing']) { const v = look && look[k], l = OPT[k]; o[k] = typeof DEF[k] === 'number' ? (Number.isFinite(v) ? ((Math.floor(v) % l.length) + l.length) % l.length : DEF[k]) : l.includes(v) ? v : DEF[k]; } return o; };
  const keyOf = look => 'ava:' + Object.values(norm(look)).join('/');

  // Stoffe des Atlas zur Laufzeit färben: Alpha 0.35 = Oberteil, 0.65 = Hose
  function cloth(m, top, leg, glitter) {
    m.transparent = false; m.alphaTest = 0; const u = { cT: { value: top }, cL: { value: leg } };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 cT,cL;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n{float a=diffuseColor.a;float l=dot(diffuseColor.rgb,vec3(.33))/.6;if(a>.2&&a<.5)diffuseColor.rgb=cT*clamp(l,.25,1.35);else if(a>=.5&&a<.8)diffuseColor.rgb=cL*clamp(l,.25,1.35);diffuseColor.a=1.;}');
      if (glitter) sparkle(sh, 'vMapUv*900.', 'texture2D(map,vMapUv).a>.2&&texture2D(map,vMapUv).a<.5'); };
    m.customProgramCacheKey = () => 'smyv-cloth' + !!glitter;
  }
  function sparkle(sh, uv, when) { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nif(${when}){vec2 q=floor(${uv});vec3 h=fract(sin(vec3(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3)),dot(q,vec2(419.2,371.9))))*43758.5);normal=normalize(normal+(h-.5)*.9);}`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\nif(${when}){metalnessFactor=.75;roughnessFactor=.28;}`); }

  async function build(look) {
    const L = norm(look), O = A().OPT, b = L.body, col = h => new THREE.Color(h);
    const want = [b + '-o-' + L.outfit, b + '-h-' + (L.hair === 'locken' ? 'kurz' : L.hair)];
    if (L.beard !== 'keiner') want.push(b + '-b-' + L.beard);
    if (L.acc !== 'keine') want.push(b + '-a-' + L.acc);
    if (L.piercing === 'ohr' || L.piercing === 'beide') want.push(b + '-a-stud');
    const [skin, ...parts] = await Promise.all([skinTex(b + '-' + (L.skin >= DARK ? 'dunkel' : 'hell')), ...want.map(part)]);
    const root = SU.clone(parts[0]), bones = {};
    root.traverse(o => { if (o.isBone) bones[o.name] = o; }); root.updateMatrixWorld(true);
    const own = m => m.clone();
    root.traverse(o => { if (o.isMesh) o.material = own(o.material); });
    parts.slice(1).forEach((p, i) => p.traverse(o => { if (!o.isSkinnedMesh) return;
      const n = new THREE.SkinnedMesh(o.geometry, own(o.material)); n.name = want[i + 1]; if (o.morphTargetDictionary) { n.morphTargetDictionary = o.morphTargetDictionary; n.morphTargetInfluences = o.morphTargetInfluences.slice(); }
      root.add(n); n.bind(new THREE.Skeleton(o.skeleton.bones.map(x => bones[x.name]), o.skeleton.boneInverses), new THREE.Matrix4()); }));
    tuneMats(root); root.updateMatrixWorld(true);
    // Hautton: Vorlage auf den gewählten Ton ziehen
    const tint = new THREE.Color(...SKIN[L.skin]);
    const hair = col(O.hairColor[L.hairColor]), top = col(O.outfitColor[L.outfitColor]), leg = col(O.legColor[L.legColor]), glit = L.outfit === 'glitzer';
    const headY = bones.Head.getWorldPosition(new THREE.Vector3()).y; let skinMesh = null;
    root.traverse(o => { if (!o.isMesh) return; const m = o.material, n = m.name, isHair = /-h-/.test(o.name);
      if (n === 'Skin') { m.map = skin; m.color.copy(tint); if (!skinMesh || o.geometry.attributes.position.count > skinMesh.geometry.attributes.position.count) skinMesh = o; }
      else if (n === 'Mouth') { m.map = skin; m.color.copy(tint).multiply(col('#e8a59c')); }
      else if (n === 'Eyebrows') m.color.copy(hair).multiplyScalar(0.4);
      else if (n === 'Skin details') { if (/-b-/.test(o.name) && L.beard === 'vollbart') m.color.copy(hair).multiplyScalar(0.9); }
      else if (isHair || n === 'Beard') { m.color.copy(hair).multiplyScalar(isHair ? 1.7 : 1.1); if (isHair && HAIR_CUT[L.acc]) cutHair(o, headY + HAIR_CUT[L.acc]); }
      else if (n === 'Outfit') cloth(m, L.outfit === 'lederjacke' ? col(L.outfitColor === 6 ? '#1b1b20' : '#e9e9ee') : top, leg, glit);
      else if (/^(Suit jacket|Open racing jacket)$/.test(n)) { m.color.copy(top); if (/Open/.test(n)) { m.map = null; m.roughness = 0.36; m.envMapIntensity = 1.3; m.normalScale.set(0.35, 0.35); } }
      else if (/^Suit trousers/.test(n)) m.color.copy(leg);
      else if (/^Racing jacket red/.test(n)) m.color.copy(top).multiplyScalar(0.7);
      else if (/^Racing jacket edge/.test(n)) m.color.copy(top).lerp(new THREE.Color(1, 1, 1), 0.35);
      else if (/^Cocktail/.test(n)) { m.color.copy(top); m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;'); sparkle(sh, 'vec2(atan(vRest.x,vRest.z)*70.,vRest.y*260.)', 'true'); }; m.customProgramCacheKey = () => 'smyv-dress'; }
      else if (/^Cap$/.test(n)) m.color.copy(top); else if (/^Cap under/.test(n)) m.color.copy(top).multiplyScalar(0.6);
      else if (/^Headphone/.test(n)) { m.color.set(/pads/.test(n) ? '#e0245e' : '#1c1c22'); m.metalness = 0.4; m.roughness = 0.35; }
      else if (n === 'Gold' && /stud/.test(o.name)) m.color.set('#b9bcc6');
    });
    if (L.hair === 'locken') { const h = root.children.find(o => /-h-/.test(o.name)); if (h) curls(h, L.acc === 'cap' || L.acc === 'hut' ? 0.02 : 0.15, mobile ? 9 : 16, hair); }
    if (L.beard === 'vollbart') { const p = root.children.find(o => /-b-vollbart/.test(o.name)), rest = []; root.traverse(o => { if (o.isSkinnedMesh && o.material.name === 'Skin details' && o !== p) rest.push(o); }); rest.forEach(o => { o.material.name = 'Details'; }); furBeard(root, 0.012, mobile ? 6 : 10, hair.clone().multiplyScalar(1.1)); }
    if (L.piercing === 'nase' || L.piercing === 'beide') noseRing(root, skinMesh, bones.Head);
    return { scene: root, fem: b === 'f', animations: [] };
  }
  // Haare unter der Kopfbedeckung ausblenden (sonst stechen sie durch)
  function cutHair(o, y) {
    const g = o.geometry.clone(), n = g.attributes.position.count, a = new Float32Array(n), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i); o.applyBoneTransform(i, v); a[i] = v.y - y; }
    g.setAttribute('aUp', new THREE.BufferAttribute(a, 1)); o.geometry = g; const m = o.material;
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aUp;varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp=aUp;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <map_fragment>', 'if(vUp>0.)discard;\n#include <map_fragment>'); };
    m.customProgramCacheKey = () => 'smyv-hat';
  }
  // Nasenring sitzt an der Nasenspitze (vorderster Punkt der Gesichtsmitte)
  function noseRing(root, sk, head) {
    const p = sk.geometry.attributes.position, v = new THREE.Vector3(), best = new THREE.Vector3(0, 0, -9), hy = head.getWorldPosition(new THREE.Vector3()).y;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); sk.applyBoneTransform(i, v); if (Math.abs(v.x) < 0.012 && v.y > hy - 0.03 && v.y < hy + 0.12 && v.z > best.z) best.copy(v); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0011, 8, 24), new THREE.MeshStandardMaterial({ color: 0xd9dce4, metalness: 1, roughness: 0.2 })); ring.name = 'nasenring';
    ring.position.set(0, best.y - 0.0125, best.z - 0.0095); root.add(ring); root.updateMatrixWorld(true); head.attach(ring);
  }
  return { norm, keyOf, load(look) { const k = keyOf(look); return looks[k] || (looks[k] = build(look).catch(e => { delete looks[k]; throw e; })); } };
}
