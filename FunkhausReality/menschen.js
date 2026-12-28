/* Funkhaus Reality – echte Menschen (Microsoft Rocketbox, MIT): laden, auf den Boden stellen, Bewegungen mischen, sitzen, liegen, blicken. */
const T = window.THREE, BASE = 'assets/people/', loader = new T.GLTFLoader(), files = {}, clips = { m: null, f: null };
export const MODELS = { r00: 'f', r02: 'f', r04: 'f', r06: 'f', r08: 'f', r14: 'f', r16: 'f', r19: 'f', r03: 'm', r05: 'm', r07: 'm', r09: 'm', r12: 'm', r21: 'm', r23: 'm', r28: 'm', rico: 'm' };
const load = f => files[f] || (files[f] = new Promise((res, rej) => loader.load(BASE + f + '.glb', res, null, () => { delete files[f]; rej(new Error('Figur ' + f + ' konnte nicht geladen werden')); })));
async function clipSet(g) {
  if (clips[g]) return clips[g]; const gl = await load('anim_' + g), o = {};
  for (const c of gl.animations) { for (const t of c.tracks) if (/^Bip01\.position$/.test(t.name)) { const v = t.values, n = v.length / 3; const d = [0, 1, 2].map(k => v[(n - 1) * 3 + k] - v[k]); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] -= d[k] * i / Math.max(1, n - 1); } o[c.name] = c; }
  return (clips[g] = o);
}
const low = { v: false }; export const setLow = v => { low.v = v; };
function rigOf(src) {
  const c = src.clone(true), bones = {}; c.traverse(o => { if (o.isBone) bones[o.name] = o; });
  c.traverse(o => { if (!o.isSkinnedMesh) return; const sk = o.skeleton; o.bind(new T.Skeleton(sk.bones.map(b => bones[b.name]), sk.boneInverses), o.bindMatrix.clone()); o.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.9); o.frustumCulled = true; o.castShadow = true; o.receiveShadow = true;
    const m = o.material; if (!m.userData.fh) { m.userData.fh = 1; m.roughness = /head/i.test(m.name) ? 0.62 : 0.82; m.metalness = 0; m.envMapIntensity = 0.55; if (m.map) m.map.anisotropy = 4; if (low.v && m.normalMap) m.normalMap = null; } });
  return { scene: c, bones };
}
const foot = {};
function measure(k, rig, c0) {
  if (foot[k]) return foot[k]; const mx = new T.AnimationMixer(rig.scene); mx.clipAction(c0).play(); mx.update(0.001); rig.scene.updateMatrixWorld(true); let lo = 1e9, hi = -1e9; const v = new T.Vector3();
  rig.scene.traverse(o => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const p = o.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 1800)); for (let i = 0; i < p.count; i += st) { v.fromBufferAttribute(p, i); o.boneTransform(i, v); if (o.geometry.attributes.skinWeight.normalized) v.divideScalar(255); v.applyMatrix4(o.matrixWorld); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } });
  mx.stopAllAction(); mx.uncacheRoot(rig.scene); return (foot[k] = { lo, h: hi - lo });
}
const SPEED = { walk: 1.35, run: 3.4 };   // Schrittlänge der Aufnahme in m/s
export async function makeMensch(model, height) {
  const g = MODELS[model] || 'm', [gl, set] = await Promise.all([load(MODELS[model] ? model : 'r03'), clipSet(g)]), rig = rigOf(gl.scene), M = measure(model, rig, set.idle), s = (height || (g === 'f' ? 1.68 : 1.8)) / M.h;
  const inner = new T.Group(); inner.add(rig.scene); inner.scale.setScalar(s); inner.position.y = -M.lo * s; const body = new T.Group(); body.add(inner); const root = new T.Group(); root.add(body);
  const mixer = new T.AnimationMixer(rig.scene), acts = {}; let cur = null, name = '';
  const F = { root, body, bones: rig.bones, model, g, height: M.h * s, look: 0, lookT: null, get anim() { return name; },
    play(n, sp = 1) {
      const lie = n === 'lie', key = lie || n === 'traurig' || n === 'balance' ? 'idle' : n === 'jump' ? 'run' : n; const c = set[key] || set.idle; if (name !== n) {
        const a = acts[key] || (acts[key] = mixer.clipAction(c)); if (a !== cur) { a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.time = key === 'idle' || key === 'sit' || key === 'talk' ? Math.random() * c.duration : 0; if (cur) a.crossFadeFrom(cur, 0.28, false); a.play(); cur = a; } name = n; }
      cur.timeScale = n === 'jump' ? 0.15 : SPEED[n] ? sp / SPEED[n] : 1;
    },
    update(dt, time) {
      mixer.update(dt); const lie = name === 'lie'; body.rotation.x += ((lie ? -Math.PI / 2 : 0) - body.rotation.x) * Math.min(1, dt * 7); body.position.z = lie ? 0.85 : 0; const b = rig.bones;
      if (name === 'traurig' && b.Bip01_Head) { b.Bip01_Head.rotateZ(-0.35); b.Bip01_Neck && b.Bip01_Neck.rotateZ(-0.25); }
      if (name === 'balance') { const w = Math.sin(time * 5) * 0.2; for (const [k, r] of [['Bip01_L_UpperArm', -1], ['Bip01_R_UpperArm', 1]]) if (b[k]) b[k].rotateY(r * (1.05 + w)); }
      if (F.lookT != null && !lie && b.Bip01_Head) { F.look += (Math.max(-0.9, Math.min(0.9, F.lookT)) - F.look) * Math.min(1, dt * 5); } else F.look *= 1 - Math.min(1, dt * 4);
      if (Math.abs(F.look) > 0.01) { b.Bip01_Neck && b.Bip01_Neck.rotateX(F.look * 0.4); b.Bip01_Head && b.Bip01_Head.rotateX(F.look * 0.6); }
    },
    headPos(v) { return rig.bones.Bip01_Head ? rig.bones.Bip01_Head.getWorldPosition(v) : root.getWorldPosition(v).setY(1.6); },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(rig.scene); rig.scene.traverse(o => { if (o.isSkinnedMesh && o.skeleton.boneTexture) { o.skeleton.boneTexture.dispose(); o.skeleton.boneTexture = undefined; } }); if (root.parent) root.parent.remove(root); } };
  F.play('idle'); return F;
}
/** Porträts der Figuren als kleine Bilder (eigener Renderer, danach freigegeben) */
export async function portraits(models, out, size = 192) {
  const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(size, size, false); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new T.Scene(); s.add(new T.HemisphereLight(0xdfe8ff, 0x57406a, 0.9)); const k = new T.DirectionalLight(0xfff0dd, 1.7), e = new T.DirectionalLight(0x37c8ff, 1.1), p = new T.DirectionalLight(0xff4fa3, 1); k.position.set(1.5, 1.6, 3); e.position.set(-3, 1, -1.5); p.position.set(3, 1, -2); s.add(k, e, p); const cam = new T.PerspectiveCamera(24, 1, 0.05, 10), v = new T.Vector3();
  for (const m of models) { try { const f = await makeMensch(m); s.add(f.root); f.update(0.02, 0); f.root.updateMatrixWorld(true); f.headPos(v); cam.position.set(0.12, v.y + 0.08, 1.35); cam.lookAt(0, v.y + 0.0, 0); r.render(s, cam); out[m] = c.toDataURL('image/webp', 0.86); f.dispose(); } catch (x) { /* Anfangsbuchstabe statt Bild */ } }
  r.dispose(); if (r.forceContextLoss) r.forceContextLoss(); return out;
}
