/* Funkhaus Reality – echte Menschen (Microsoft Rocketbox, MIT) mit Mimik, Lidschlag, Lippenbewegung, Blick, Badekleidung (MakeHuman, CC0) und weich gemischten Bewegungen.
   Das Licht kommt aus den Lichtproben des Hauses (lichtFigur), damit niemand aus dem Raum herausleuchtet. */
import * as T from './drei.js';
const BASE = 'assets/', loader = new T.GLTFLoader(), files = {}, clips = { m: null, f: null }, TL = new T.TextureLoader(); loader.setMeshoptDecoder(T.MeshoptDecoder);
export const MODELS = { r00: 'f', r02: 'f', r04: 'f', r06: 'f', r08: 'f', r14: 'f', r16: 'f', r19: 'f', r03: 'm', r05: 'm', r07: 'm', r09: 'm', r12: 'm', r21: 'm', r23: 'm', r28: 'm', rico: 'm' };
const load = f => files[f] || (files[f] = loader.loadAsync(BASE + f + '.glb').catch(() => { delete files[f]; throw new Error('Figur ' + f + ' konnte nicht geladen werden'); }));
/** Badesachen nacheinander im Hintergrund holen, damit am Pool niemand kurz in Alltagskleidung steht. */
export const badeVorladen = async liste => { for (const m of new Set(liste)) if (MODELS[m] && m !== 'rico') await load('kleid/' + m + '_b').catch(() => {}); };
/** Bewegungen: alte Aufnahmen (Drift herausgerechnet) und die neuen (Schwimmen, Hinsetzen, Schlafen, Training …) */
const EINMAL = new Set(['hinsetzen', 'aufstehen', 'hinlegen', 'sprung', 'raus', 'aufheben', 'abstellen', 'druecken', 'tuer', 'handschlag', 'verbeugen', 'stolpern', 'daumen', 'zeigen']);
async function clipSet(g) {
  if (clips[g]) return clips[g]; const [a, b] = await Promise.all([load('people/anim_' + g), load('people/anim2_' + g)]), o = {};
  for (const c of a.animations) { for (const t of c.tracks) if (/^Bip01\.position$/.test(t.name)) { const v = t.values, n = v.length / 3, d = [0, 1, 2].map(k => v[(n - 1) * 3 + k] - v[k]); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] -= d[k] * i / Math.max(1, n - 1); } o[c.name] = c; }
  for (const c of b.animations) if (!o[c.name]) o[c.name] = c; return (clips[g] = o);
}
const low = { v: false }; export const setLow = v => { low.v = v; };
// ---------------------------------------------------------------- Licht: sechs Richtungen aus den Lichtproben, dazu weiche Haut
const skin = m => /head|haut/i.test(m.name), haar = m => /hair/i.test(m.name);
function material(src, licht) {
  const m = src.clone(), sk = skin(m), ha = haar(m); m.metalness = 0; m.roughness = sk ? 0.52 : ha ? 0.78 : 0.84; m.envMapIntensity = sk ? 0.55 : ha ? 0.25 : 0.35; if (m.map) m.map.anisotropy = 4; if (m.normalMap) { if (low.v) m.normalMap = null; else m.normalScale.setScalar(sk ? 0.85 : 1); } if (ha) { m.alphaTest = 0.22; m.side = T.DoubleSide; m.transparent = false; m.alphaToCoverage = false; }
  m.onBeforeCompile = s => { s.uniforms.fhL = { value: licht }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float fhY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfhY = (modelMatrix * vec4(0.,0.,0.,1.)).y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 fhL[6]; varying float fhY;')
    .replace('#include <lights_fragment_maps>', `{ vec3 wn = inverseTransformDirection(geometryNormal, viewMatrix), q = wn * wn; vec3 l = q.x * (wn.x > 0. ? fhL[0] : fhL[1]) + q.y * (wn.y > 0. ? fhL[2] : fhL[3]) + q.z * (wn.z > 0. ? fhL[4] : fhL[5]); vec3 mi = (fhL[0] + fhL[1] + fhL[2] + fhL[3] + fhL[4] + fhL[5]) / 6.; l = mix(l, mi, ${sk ? '.34' : '.16'}); irradiance = l * PI * 1.12; float fl = clamp(dot(mi, vec3(.33)) * 2.4, .05, 1.5);
      #ifdef USE_ENVMAP
        radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * fl;
      #endif
      ${sk ? 'float ra = pow(1. - clamp(dot(geometryNormal, geometryViewDir), 0., 1.), 3.); reflectedLight.indirectDiffuse += diffuseColor.rgb * mi * ra * vec3(1.1, .55, .4); reflectedLight.directDiffuse *= vec3(1.04, .99, .96);' : ha ? 'reflectedLight.indirectDiffuse += diffuseColor.rgb * mi * .35;' : ''} }`); };
  m.customProgramCacheKey = () => 'mensch' + (sk ? 's' : ha ? 'h' : ''); return m;
}
export function lichtFigur(f, l) { if (l !== f.licht) for (let i = 0; i < 6; i++) f.licht[i].copy(l[i]); }
function rigOf(src, licht) {
  const c = T.skelettKopie(src), bones = {}; c.traverse(o => { if (o.isBone) bones[o.name] = o; }); const teile = { koerper: [], kopf: [] };
  c.traverse(o => { if (!o.isSkinnedMesh) return; o.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.9); o.boundingSphere = o.geometry.boundingSphere; o.frustumCulled = true; o.castShadow = !haar(o.material); o.receiveShadow = !low.v; (/body/i.test(o.material.name) ? teile.koerper : teile.kopf).push(o); o.material = material(o.material, licht); });
  return { scene: c, bones, teile };
}
const foot = {}, haut = {};
function measure(k, rig, c0) {
  if (foot[k]) return foot[k]; const mx = new T.AnimationMixer(rig.scene); mx.clipAction(c0).play(); mx.update(0.001); rig.scene.updateMatrixWorld(true); let lo = 1e9, hi = -1e9; const v = new T.Vector3();
  rig.scene.traverse(o => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const p = o.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 1800)); for (let i = 0; i < p.count; i += st) { v.fromBufferAttribute(p, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } });
  mx.stopAllAction(); mx.uncacheRoot(rig.scene); return (foot[k] = { lo, h: hi - lo });
}
// ---------------------------------------------------------------- Mimik: Verschiebungen der Gesichtsknochen in Metern (x hoch, y vor, z seitlich)
const MIENEN = { froh: { smile: 0.85 }, lachen: { smile: 1, jaw: 0.35, lid: 0.25 }, traurig: { sad: 1 }, wut: { angry: 1 }, staun: { jaw: 0.5, brow: 1 }, skeptisch: { angry: 0.45, brow: 0.25 }, verliebt: { smile: 0.6, lid: 0.2, brow: 0.25 }, ekel: { angry: 0.6, sad: 0.4 }, schlaf: { lid: 1 }, neutral: {} };
const NACH = { laugh: 'lachen', lachen2: 'lachen', cheer: 'lachen', dance1: 'froh', dance3: 'froh', dance4: 'froh', dance5: 'froh', wave: 'froh', clap: 'froh', sonnen: 'froh', traurig: 'traurig', weinen: 'traurig', schlaf: 'schlaf', lie: 'schlaf' };
const KN = ['LEyeBlinkTop', 'REyeBlinkTop', 'LEyeBlinkBottom', 'REyeBlinkBottom', 'LMouthCorner', 'RMouthCorner', 'LCheek', 'RCheek', 'LInnerEyebrow', 'RInnerEyebrow', 'LOuterEyebrow', 'ROuterEyebrow', 'LUpperlip', 'RUpperlip', 'LCaninus', 'RCaninus', 'MMiddleEyebrow', 'MJaw'];
function gesicht(bones) {
  const G = {}; for (const k of KN) { const b = bones['Bip01_' + k]; if (b) G[k] = { b, p: b.position.clone(), q: b.quaternion.clone() }; } const z = { lid: 0, jaw: 0, smile: 0, sad: 0, angry: 0, brow: 0 }; let naechst = 1 + Math.random() * 3, blink = 0; const s0 = Math.random() * 10;
  const mv = (k, x, y, zz) => { const g = G[k]; if (g) g.b.position.set(g.p.x + x, g.p.y + y, g.p.z + zz); };
  return (dt, t, miene, spricht, nah) => {
    const Z = MIENEN[miene] || {}; for (const k in z) z[k] += ((Z[k] || 0) - z[k]) * Math.min(1, dt * 7); if (!nah) return; naechst -= dt; if (naechst < 0) { naechst = 1.6 + Math.random() * 4.2; blink = 1; } blink = Math.max(0, blink - dt * 7.5); const lid = Math.max(z.lid, Math.sin(Math.min(1, blink) * Math.PI)), sp = spricht ? Math.max(0, Math.sin(t * 13 + s0) * 0.5 + Math.sin(t * 7.7 + s0 * 2) * 0.45 + 0.18) : 0, jaw = Math.max(z.jaw, sp * 0.75), sm = z.smile * (1 - sp * 0.2), br = z.brow + (spricht ? Math.max(0, Math.sin(t * 1.7 + s0)) * 0.3 : 0);
    for (const [S, d] of [['L', 1], ['R', -1]]) { mv(S + 'EyeBlinkTop', -0.0085 * lid - 0.002 * sm - 0.002 * z.sad, 0.001 * lid, 0); mv(S + 'EyeBlinkBottom', 0.002 * lid + 0.0025 * sm, 0, 0); mv(S + 'MouthCorner', 0.007 * sm - 0.006 * z.sad - 0.004 * z.angry, -0.003 * sm, d * (0.006 * sm - 0.003 * sp)); mv(S + 'Cheek', 0.004 * sm, 0.002 * sm, 0); mv(S + 'InnerEyebrow', 0.006 * z.sad - 0.006 * z.angry + 0.007 * br, 0, -d * 0.003 * z.angry); mv(S + 'OuterEyebrow', -0.002 * z.sad + 0.002 * z.angry + 0.007 * br, 0, 0); mv(S + 'Upperlip', 0.0015 * sm + 0.001 * z.angry + 0.001 * sp, 0, 0); mv(S + 'Caninus', 0.003 * sm + 0.003 * z.angry, 0, 0); }
    mv('MMiddleEyebrow', 0.003 * z.sad - 0.005 * z.angry + 0.006 * br, 0, 0); const j = G.MJaw; if (j) { j.b.quaternion.copy(j.q); j.b.rotateZ(0.2 * jaw); }
  };
}
const SPEED = { walk: 1.35, run: 3.4, traggang: 1.2 }, LIEGT = new Set(['lie', 'sonnen']);
export async function makeMensch(model, height) {
  const g = MODELS[model] || 'm', id = MODELS[model] ? model : 'r03', [gl, set] = await Promise.all([load('people/' + id), clipSet(g)]), licht = Array.from({ length: 6 }, () => new T.Vector3(0.4, 0.4, 0.4)), rig = rigOf(gl.scene, licht), M = measure(model, rig, set.idle), s = (height || (g === 'f' ? 1.68 : 1.8)) / M.h;
  const inner = new T.Group(); inner.add(rig.scene); inner.scale.setScalar(s); inner.position.y = -M.lo * s; const body = new T.Group(); body.add(inner); const root = new T.Group(); root.add(body);
  const mixer = new T.AnimationMixer(rig.scene), acts = {}, mimik = gesicht(rig.bones); let cur = null, name = '', kleid = '', anzug = null; const phase = Math.random();
  const F = { root, body, bones: rig.bones, model, g, licht, height: M.h * s, look: 0, lookT: null, miene: '', spricht: false, get anim() { return name; },
    /** Kleidung: '' Alltag, 'b' Badesachen (werden beim ersten Mal nachgeladen) */
    outfit(o) {
      if (o === kleid) return; kleid = o; const zeig = () => { rig.teile.koerper.forEach(m => { m.visible = !(kleid === 'b' && anzug); }); if (anzug) anzug.forEach(m => { m.visible = kleid === 'b'; }); }; if (o !== 'b' || anzug || id === 'rico') return zeig(); anzug = null;
      load('kleid/' + id + '_b').then(async k => { if (anzug) return; const l = [], src = []; k.scene.traverse(q => { if (q.isSkinnedMesh) src.push(q); }); for (const q of src) { const h = q.material.userData.haut; let m = q.material; if (h) { m = m.clone(); m.name = 'haut'; m.map = await (haut[h] || (haut[h] = TL.loadAsync(BASE + 'kleid/haut-' + h + '.webp').then(t => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; return t; }))); m.color.setRGB(...q.material.userData.ton); } const n = new T.SkinnedMesh(q.geometry, material(m, licht)); n.bind(new T.Skeleton(q.skeleton.bones.map(b => rig.bones[b.name]), q.skeleton.boneInverses), q.bindMatrix); n.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.9); n.castShadow = true; n.receiveShadow = !low.v; l.push(n); } const eltern = rig.teile.kopf[0].parent; l.forEach(n => eltern.add(n)); anzug = l; zeig(); }).catch(() => { /* ohne Badesachen weiter */ });
    },
    play(n, sp = 1) {
      const key = LIEGT.has(n) || n === 'traurig' || n === 'balance' ? 'idle' : n === 'jump' ? 'run' : n, c = set[key] || set.idle; if (name !== n) {
        const a = acts[key] || (acts[key] = mixer.clipAction(c)); if (a !== cur) { a.reset(); a.enabled = true; a.setEffectiveWeight(1); if (EINMAL.has(key)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.time = 0; } else a.time = key === 'walk' || key === 'run' ? 0 : Math.random() * c.duration; if (cur) a.crossFadeFrom(cur, EINMAL.has(key) ? 0.22 : 0.32, false); a.play(); cur = a; } name = n; }
      cur.timeScale = n === 'jump' ? 0.15 : SPEED[n] ? sp / SPEED[n] : 0.94 + phase * 0.12;
    },
    dauer(n) { return set[n] ? set[n].duration : 1; },
    update(dt, time, nah = true) {
      mixer.update(dt); const lie = LIEGT.has(name); body.rotation.x += ((lie ? -Math.PI / 2 : 0) - body.rotation.x) * Math.min(1, dt * 7); body.position.z = lie ? 0.85 : 0; const b = rig.bones;
      if (name === 'sonnen') { b.Bip01_Spine && b.Bip01_Spine.rotateZ(0.34); b.Bip01_Neck && b.Bip01_Neck.rotateZ(0.12); }
      if (name === 'traurig' && b.Bip01_Head) { b.Bip01_Head.rotateZ(-0.35); b.Bip01_Neck && b.Bip01_Neck.rotateZ(-0.25); }
      if (name === 'balance') { const w = Math.sin(time * 5) * 0.2; for (const [k, r] of [['Bip01_L_UpperArm', -1], ['Bip01_R_UpperArm', 1]]) if (b[k]) b[k].rotateY(r * (1.05 + w)); }
      if (F.lookT != null && !lie && b.Bip01_Head) { F.look += (Math.max(-0.95, Math.min(0.95, F.lookT)) - F.look) * Math.min(1, dt * 5); } else F.look *= 1 - Math.min(1, dt * 4);
      if (Math.abs(F.look) > 0.01) { b.Bip01_Neck && b.Bip01_Neck.rotateX(F.look * 0.4); b.Bip01_Head && b.Bip01_Head.rotateX(F.look * 0.6); }
      if (F.spricht && b.Bip01_Head) b.Bip01_Head.rotateZ(Math.sin(time * 3.1 + phase * 9) * 0.045);
      mimik(dt, time, F.miene || NACH[name] || 'neutral', F.spricht, nah);
    },
    headPos(v) { return rig.bones.Bip01_Head ? rig.bones.Bip01_Head.getWorldPosition(v) : root.getWorldPosition(v).setY(1.6); },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(rig.scene); rig.scene.traverse(o => { if (o.isSkinnedMesh) { o.material.dispose(); if (o.skeleton.boneTexture) { o.skeleton.boneTexture.dispose(); o.skeleton.boneTexture = null; } } }); if (F.kof && F.kof.parent) F.kof.parent.remove(F.kof); if (root.parent) root.parent.remove(root); } };
  F.play('idle'); return F;
}
/** Porträts der Figuren als kleine Bilder (eigener Renderer, danach freigegeben) */
export async function portraits(models, out, size = 192) {
  const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size, false); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  const s = new T.Scene(), k = new T.DirectionalLight(0xfff0dd, 2.7), e = new T.DirectionalLight(0xbfd8ff, 2.2), p = new T.DirectionalLight(0xffd9b0, 1.6); s.add(new T.HemisphereLight(0xe8eefc, 0x6a5a50, 0.9)); k.position.set(1.5, 1.6, 3); e.position.set(-3, 1, -1.5); p.position.set(3, 1, -2); s.add(k, e, p); const cam = new T.PerspectiveCamera(24, 1, 0.05, 10), v = new T.Vector3();
  for (const m of models) { try { const f = await makeMensch(m); f.miene = 'froh'; s.add(f.root); for (let i = 0; i < 12; i++) f.update(0.05, 0.2); f.root.updateMatrixWorld(true); f.headPos(v); cam.position.set(0.16, v.y + 0.06, 1.35); cam.lookAt(0, v.y + 0.02, 0); r.render(s, cam); out[m] = c.toDataURL('image/webp', 0.9); f.dispose(); } catch (x) { /* Anfangsbuchstabe statt Bild */ } }
  r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); return out;
}
