/* Zotik als animiertes Modell (models/zf/zotik.glb, Sketchfab CC BY, nach dem Master Sheet umgefärbt).
   Das bisherige Fuchs-Gerüst (fox.js) bleibt unsichtbar bestehen und rechnet weiter alle Posen (Schwerthiebe, Sprung, Klettern, Schwimmen …):
   - Gehen/Rennen/Stehen kommen aus den Animationen des Modells,
   - Sonderhaltungen werden vom Gerüst übertragen (Gelenkdrehung relativ zum Körper → gleiche Drehung am Knochen),
   - Schal, Schwert in der Hand und Schwert am Rücken wandern an die Knochen des Modells.
   Kein Gameplay: Kollision, Trefferzonen und Tempo hängen weiter am Gerüst. */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';
const skClone = o => SkeletonUtils.clone(o);

const NEW = !/[?&]zf1\b/.test(location.search);   // neue Figur nach Master Sheet (tools/zotik-rig: TRELLIS.2-Grundform, in Blender geriggt), ?zf1 = altes Sketchfab-Modell

export function createZFig({ T }) {
  let file = null;
  const load = () => file || (file = new Promise((res, rej) => new GLTFLoader().load(NEW ? 'models/zf/zotik2.glb' : 'models/zf/zotik.glb', res, null, rej)));
  const _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), _inv = new T.Matrix4(), _s = new T.Vector3(), _p = new T.Vector3();

  /* Fellton aus dem Editor: nur kräftig orange Texel (Fell) werden umgefärbt, Weste, Augen und helles Fell bleiben */
  const FUR = { value: new T.Vector3(1, 1, 1) }, FUR0 = new T.Color(0xff8a22).convertSRGBToLinear(), _c = new T.Color();
  function furTint(o) {
    const m = o.material = o.material.clone(); if (NEW) { m.onBeforeCompile = sh => { sh.uniforms.uFur = FUR; sh.fragmentShader = 'uniform vec3 uFur;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  { vec3 c = diffuseColor.rgb; float k = smoothstep(.25, .5, c.r - c.b) * step(c.g, c.r * .6) * step(.3, c.r); c.g = mix(c.g, c.g * 1.3, k); diffuseColor.rgb = mix(c, min(c * uFur, vec3(1.)), k); }'); }; return; }
    m.onBeforeCompile = sh => { sh.uniforms.uFur = FUR; sh.fragmentShader = 'uniform vec3 uFur;\n' + sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n  { vec3 c = diffuseColor.rgb; float k = smoothstep(.25, .5, c.r - c.b) * step(c.g, c.r); diffuseColor.rgb = mix(c, min(c * uFur, vec3(1.)), k);'
      /* Master Sheet: Fell leuchtend orange (nicht rot), helle Partien (Brust, Schnauze, Schweifspitze) warmes Cremeweiß statt Blaugrau */
      + '\n  vec3 d = diffuseColor.rgb; float lu = dot(d, vec3(.299, .587, .114)), sa = max(d.r, max(d.g, d.b)) - min(d.r, min(d.g, d.b));'
      + '\n  float kk = smoothstep(.2, .38, d.r - d.b) * step(d.g, d.r); d.g = mix(d.g, min(d.g * 1.7 + .02, d.r * .5), kk * .9);'
      + '\n  float wh = max(smoothstep(.2, .38, lu) * (1. - smoothstep(.12, .3, sa)), smoothstep(.0, .04, d.b - d.r) * smoothstep(.3, .45, lu)); d = mix(d, vec3(lu * 1.12 + .03) * vec3(1., .9, .72), wh);'
      + '\n  diffuseColor.rgb = min(d, vec3(1.)); }'); };
  }
  function setFur(col) { _c.copy(col).convertSRGBToLinear(); FUR.value.set(_c.r / FUR0.r, _c.g / FUR0.g, _c.b / FUR0.b); }

  /** Modell an das Fuchs-Gerüst f hängen; Promise, fertig wenn sichtbar */
  function attach(f, height) {
    return load().then(g => {
      const zg = new T.Group(), m = skClone(g.scene); zg.add(m); zg.name = 'zfig';
      const bones = {}; m.traverse(o => { if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '').replace(/_\d+$/, '')] = o; if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; if (o.material.map) o.material.map.anisotropy = 8; o.material.envMapIntensity = .55; furTint(o); } });
      const mixer = new T.AnimationMixer(m), act = {};
      for (const c of g.animations) { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(c.name === 'Idle' ? 1 : 0); act[c.name] = a; }
      mixer.update(.4); m.updateMatrixWorld(true);
      /* Größe: Fußsohle auf 0, Kopf auf die Gerüsthöhe */
      let lo = 1e9, hi = -1e9; m.traverse(o => { if (o.isBone && !/Ear|Scarf|Tail/.test(o.name)) { o.getWorldPosition(_p); lo = Math.min(lo, _p.y); hi = Math.max(hi, _p.y); } });
      const k = height / ((hi - lo) * (NEW ? 1.45 : 1.12)); zg.scale.setScalar(k); zg.position.y = -lo * k;
      f.body.add(zg); zg.updateMatrixWorld(true);
      /* Hüfte mittig über das Gerüst (das Modell steht im Original etwas vor seinem Ursprung) */
      if (bones.Hips) { const hp = f.body.worldToLocal(bones.Hips.getWorldPosition(_p)); zg.position.x -= hp.x; zg.position.z -= hp.z - .02; zg.updateMatrixWorld(true); }
      /* altes Fuchs-Aussehen ausblenden (Gerüst bleibt), Schal/Schwerter behalten */
      const keep = new Set(NEW ? [f.handSword, f.backSword] : [f.handSword, f.backSword, f.scarf]), hide = [];
      f.body.traverse(o => { if (o === zg) return; for (let p = o; p; p = p.parent) if (keep.has(p) || p === zg) return; if (o.isMesh || o.isInstancedMesh || o.isPoints) hide.push(o); });
      /* Bezug: Lage jedes Knochens im Modellraum bei Ruhehaltung (Arme hängen, wie das Gerüst bei Drehung 0) */
      const MAP = [[f.arms[1], 'LeftArm'], [f.arms[0], 'RightArm'], [f.legs[1], 'LeftUpLeg'], [f.legs[0], 'RightUpLeg'], [f.head, 'Head']].filter(q => q[0] && bones[q[1]]);
      _inv.copy(zg.matrixWorld).invert();
      const ref = new Map(); for (const [, b] of MAP) { _m.multiplyMatrices(_inv, bones[b].matrixWorld); _m.decompose(_p, _q, _s); ref.set(b, _q.clone()); }
      /* Schwert in die linke Hand (Gerüst: arms[1] liegt auf +x), Rückenschwert an die Brust */
      const pin = (o, b, s) => { if (!o || !bones[b]) return; o.scale.multiplyScalar(s || 1); bones[b].attach(o); };
      f.body.updateMatrixWorld(true);
      /* Schalwulst am Hals (grün wie im Master Sheet), das Tuch hängt hinten */
      if (!NEW && bones.Neck && f.mats && f.mats.GR) { const n = f.body.worldToLocal(bones.Neck.getWorldPosition(_p)), ring = new T.Group();
        const t = new T.Mesh(new T.TorusGeometry(.17, .07, 8, 20), f.mats.GR); t.rotation.x = Math.PI / 2 - .25; t.castShadow = true; ring.add(t);
        const kn = new T.Mesh(new T.SphereGeometry(.075, 10, 8), f.mats.GR); kn.position.set(.06, -.05, .14); kn.scale.set(1, .85, .8); ring.add(kn);
        ring.position.set(n.x, n.y - .07, n.z + .01); f.body.add(ring); f.body.updateMatrixWorld(true); bones.Neck.attach(ring);
      }
      /* neue Figur: Schwerter an die Faust bzw. über den Umhang setzen (das alte Gerüst hat andere Maße) */
      if (NEW && bones.LeftHand && bones.Spine2) { const h = bones.LeftHand.getWorldPosition(new T.Vector3()), e = bones.LeftForeArm.getWorldPosition(new T.Vector3());
        f.handSword.parent.worldToLocal(h.lerp(e, -.45)); f.handSword.position.copy(h);
        const c = f.body.worldToLocal(bones.Spine2.getWorldPosition(new T.Vector3())); f.backSword.position.set(c.x - .2, c.y - .2, c.z - .27); f.body.updateMatrixWorld(true); }
      pin(f.handSword, 'LeftHand'); pin(f.backSword, 'Spine2');
      const Z = { fur: FUR, scOff: !NEW && f.scarf && bones.Neck ? new T.Vector3(-.1, -.02, -.16) : null, zg, mixer, act, bones, MAP, ref, hide, w: 0, wl: 0, spd: 0, on: true };
      f.zf = Z; return Z;
    });
  }

  /** pro Bild: mv = Laufanteil 0..1 (über 1 = Rennen), pose = Sonderhaltung der Arme (Angriff, Sprung, Klettern …), legs = auch Beine vom Gerüst */
  function tick(f, dt, mv, pose, legs) {
    const Z = f.zf; if (!Z || !Z.on) return;
    for (const o of Z.hide) o.visible = false;
    if (f.mats && f.mats.O) setFur(f.mats.O.color);
    const run = Math.min(1, Math.max(0, (mv - .55) / .35)), walk = Math.min(1, mv / .25) * (1 - run), idle = 1 - Math.min(1, mv / .25);
    const A = Z.act; if (A.Idle) A.Idle.setEffectiveWeight(idle); if (A.Walk) A.Walk.setEffectiveWeight(walk); if (A.Run) A.Run.setEffectiveWeight(run);
    if (A.Walk) A.Walk.setEffectiveTimeScale(.75 + mv * .5); if (A.Run) A.Run.setEffectiveTimeScale(.8 + Math.max(0, mv - 1) * .4);
    Z.mixer.update(dt);
    Z.w += ((pose ? 1 : 0) - Z.w) * Math.min(1, dt * 18); Z.wl += ((legs ? 1 : 0) - Z.wl) * Math.min(1, dt * 14);
    Z.zg.updateMatrixWorld(true); _inv.copy(Z.zg.matrixWorld).invert();
    for (const [j, b] of Z.MAP) {
      const head = b === 'Head', leg = /Leg/.test(b), w = head ? 1 : leg ? Z.wl : Z.w; if (w < .01) continue;
      const bone = Z.bones[b];
      /* gewünscht im Modellraum: Gelenkdrehung des Gerüsts (relativ zum Körper) · Ruhelage des Knochens */
      _q.copy(j.quaternion).multiply(Z.ref.get(b));
      _m.multiplyMatrices(_inv, bone.parent.matrixWorld); _m.decompose(_p, _q2, _s);
      _q.premultiply(_q2.invert());
      if (head) _q.copy(bone.quaternion).slerp(_q, .6); else bone.quaternion.slerp(_q, w);
      if (head) bone.quaternion.copy(_q);
      bone.updateMatrixWorld(true);
    }
    /* Schaltuch bleibt im Körperraum (das Spiel dreht es selbst), folgt aber dem Hals des Modells */
    if (Z.scOff) { f.body.updateMatrixWorld(true); f.scarf.position.copy(f.body.worldToLocal(Z.bones.Neck.getWorldPosition(_p))).add(Z.scOff); }
  }
  return { load, attach, tick };
}
