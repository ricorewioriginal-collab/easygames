/* Zotik als animiertes Modell (models/zf/zotik2.glb, tools/zotik-rig).
   Das bisherige Fuchs-Gerüst (fox.js) bleibt unsichtbar bestehen und rechnet weiter alle Posen (Schwerthiebe, Sprung, Klettern, Schwimmen …):
   - Gehen/Rennen/Stehen kommen aus den Animationen des Modells,
   - Sonderhaltungen werden vom Gerüst übertragen (Gelenkdrehung relativ zum Körper → gleiche Drehung am Knochen),
   - Schal, Schwert in der Hand und Schwert am Rücken wandern an die Knochen des Modells.
   Kein Gameplay: Kollision, Trefferzonen und Tempo hängen weiter am Gerüst. */
import { GLTFLoader } from './glb.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';
const skClone = o => SkeletonUtils.clone(o);

const NEW = true;   // neue Figur nach Master Sheet (tools/zotik-rig: TRELLIS.2-Grundform, in Blender geriggt)

export function createZFig({ T }) {
  let file = null;
  const load = () => file || (file = new Promise((res, rej) => new GLTFLoader().load('models/zf/zotik2.glb', res, null, rej)));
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
  /* Ganzkörper-Bewegung der neuen Figur: Wirbelsäule, Ellenbogen, Knie und Schweif arbeiten mit (das Gerüst kennt nur Schultern und Hüften).
     st = { atk, cm, act, air, vy, dash, land, lean, stand } aus main.js. Winkel im Bogenmaß, Achsen im Modellraum (x = links, y = oben, z = vorn). Nur Optik. */
  const X_ = new T.Vector3(1, 0, 0), Y_ = new T.Vector3(0, 1, 0), Z_ = new T.Vector3(0, 0, 1), _ax = new T.Vector3(), _tw = new T.Quaternion(), _dq = new T.Quaternion(), _ax2 = new T.Vector3();
  const io = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
  function turn(Z, name, ax, ang) { const b = Z.bones[name]; if (!b || Math.abs(ang) < .002) return;
    _m.multiplyMatrices(_inv, b.parent.matrixWorld); _m.decompose(_p, _q2, _s); _ax.copy(ax).applyQuaternion(_q2.invert()); b.quaternion.premultiply(_dq.setFromAxisAngle(_ax, ang)); b.updateMatrixWorld(true); }
  /* Ziele je Bild: [Oberkörper vor, Drehung, Neigung, Ellenbogen Schwert, Ellenbogen frei, Knie links, Knie rechts, Hüfte tiefer, Schweif seitlich, Schweif hoch] */
  const HIEB = [ /* Ausholen, Treffer, Nachschwung je Hieb */
    [[-.12, .75, .10, 1.5, 1.0, .35, .25, .05, -.5, .1], [.34, -.85, -.10, .12, 1.3, .95, .2, .13, .8, .2], [.10, -.25, 0, .6, .8, .35, .2, .04, .2, 0]],
    [[-.05, -.95, -.10, 1.3, .9, .3, .35, .05, .6, .1], [.24, .95, .12, .1, 1.2, .9, .25, .12, -.8, .2], [.08, .3, 0, .6, .8, .3, .2, .04, -.2, 0]],
    [[-.10, .5, 0, 1.2, 1.2, .7, .7, .12, -.6, .3], [.16, -.3, 0, .1, 1.0, .5, .9, .04, .9, .5], [.10, 0, 0, .6, .8, .4, .3, .06, .2, .1]],
    [[-.38, 0, 0, 1.7, 1.5, .5, .9, .08, 0, .7], [.62, 0, 0, .08, 1.4, 1.2, .5, .24, 0, -.3], [.25, 0, 0, .5, .8, .6, .3, .10, 0, 0]]];
  const HIEBV = [ /* Variante 1 (Boden): Aufwärtshieb, Überkopfhieb, Stoß; Variante 2 (Luft): Schrägen, Sturzhieb */
    [[[.25, .4, -.1, 1.0, .8, .6, .3, .12, -.4, .1], [-.28, -.7, .1, .15, 1.2, .9, .2, .05, .7, .4], [.05, 0, 0, .6, .8, .3, .2, .04, .2, .1]],
     [[-.3, 0, 0, 1.7, 1, .3, .3, .03, 0, .5], [.55, 0, 0, .1, 1.2, 1, .4, .2, 0, -.2], [.2, 0, 0, .6, .8, .4, .3, .08, 0, 0]],
     [[.05, .9, 0, 1.8, 1, .9, .4, .15, -.5, .3], [.3, -.5, 0, .05, 1, .5, 1.2, .1, .6, .2], [.1, 0, 0, .6, .8, .4, .3, .06, .2, .1]]],
    [[[-.2, .7, .25, 1.5, 1, 1.2, .8, 0, -.5, .2], [.4, -.9, -.25, .1, 1.2, 1, .6, 0, .8, 0], [.1, -.2, 0, .6, .8, .8, .5, 0, .2, 0]],
     [[-.2, -.7, -.25, 1.4, .9, .8, 1.2, 0, .5, .2], [.35, .9, .25, .1, 1.2, .6, 1, 0, -.8, 0], [.1, .2, 0, .6, .8, .5, .8, 0, -.2, 0]],
     [[-.45, 0, 0, 1.8, 1.2, 1.4, 1, 0, 0, .6], [.75, 0, 0, .05, 1.4, .4, .2, 0, 0, -.5], [.3, 0, 0, .6, .8, .5, .3, 0, 0, 0]]]];
  const cur = new Float32Array(10), ziel = new Float32Array(10);
  function soll(st, mv) {
    ziel.fill(0); let k = 9;
    if (st.atk >= 0) { const H = (st.vr && HIEBV[st.vr - 1][st.cm]) || HIEB[st.cm] || HIEB[0], p = st.atk, a = .3, b = .5; k = 34; for (let i = 0; i < 10; i++) ziel[i] = p < a ? mix(H[2][i] * .4, H[0][i], io(p / a)) : p < b ? mix(H[0][i], H[1][i], io((p - a) / (b - a))) : mix(H[1][i], H[2][i], io((p - b) / (1 - b))); }
    else if (st.dash > 0) { k = 26; const c = Math.sin(Math.min(1, st.dash) * Math.PI); ziel.set([.95 * c, 0, 0, 1.9, 1.9, 1.9 * c, 1.9 * c, .12 * c, 0, -.6]); }   // Ausweichrolle: eingerollt, Knie an die Brust
    else if (st.air) { k = 15; const u = Math.max(0, st.vy), d = Math.max(0, -st.vy); const t = u < .9 ? 1 : .6, h = 1 - Math.min(1, u + d); ziel.set([.16 * u + .12 * h + .16 * d, 0, 0, .6 + .5 * h, .7 + .5 * h, 1.7 * u * t + 1.3 * h + .35 * d, .7 * u * t + .9 * h + .65 * d, 0, 0, -.4 * u + .6 * d]) }
    else { const l = st.land || 0, run = Math.min(1, Math.max(0, (mv - .5) / .4)), s = st.stand ? 1 - Math.min(1, mv * 3) : 0; k = l > 0 ? 26 : 11;
      ziel.set([.10 * run + .30 * l + .10 * s, .22 * s, st.lean * .55, .7 * s, .8 * s, .95 * l + .32 * s, .95 * l + .32 * s, .17 * l + .035 * s, -st.lean * 1.4, .25 * run + .3 * l]); }
    return k;
  }

  function tick(f, dt, mv, pose, legs, st) {
    const Z = f.zf; if (!Z || !Z.on) return;
    for (const o of Z.hide) o.visible = false;
    if (f.mats && f.mats.O) setFur(f.mats.O.color);
    const run = Math.min(1, Math.max(0, (mv - .55) / .35)), walk = Math.min(1, mv / .25) * (1 - run), idle = 1 - Math.min(1, mv / .25);
    const A = Z.act; if (A.Idle) A.Idle.setEffectiveWeight(idle); if (A.Walk) A.Walk.setEffectiveWeight(walk); if (A.Run) A.Run.setEffectiveWeight(run);
    if (A.Walk) A.Walk.setEffectiveTimeScale(.75 + mv * .5); if (A.Run) A.Run.setEffectiveTimeScale(.8 + Math.max(0, mv - 1) * .4);
    /* Der Mixer schreibt nur geänderte Werte: Zusatzdrehungen vom letzten Bild vorher zurücknehmen */
    if (!Z.base) Z.base = Object.values(Z.bones).map(b => [b, b.quaternion.clone()]); else for (const [b, q] of Z.base) b.quaternion.copy(q);
    Z.mixer.update(dt); for (const [b, q] of Z.base) q.copy(b.quaternion);
    if (st && st.dash > 0) { pose = legs = true; }
    Z.w += ((pose ? 1 : 0) - Z.w) * (1 - Math.exp(-(pose ? 24 : 9) * dt)); Z.wl += ((legs ? 1 : 0) - Z.wl) * (1 - Math.exp(-(legs ? 20 : 9) * dt));   // schnell in den Hieb, weich zurück in den Lauf
    const G = NEW && st && Z.bones.Spine1; if (G) { const kk = 1 - Math.exp(-soll(st, mv) * dt); for (let i = 0; i < 10; i++) cur[i] += (ziel[i] - cur[i]) * kk; }
    Z.zg.updateMatrixWorld(true); _inv.copy(Z.zg.matrixWorld).invert();
    _tw.identity();
    if (G) {   // erst Hüfte und Rücken, dann folgen Arme und Kopf
      turn(Z, 'Hips', Z_, -cur[2] * .5);
      for (const [n, w] of [['Spine', .3], ['Spine1', .35], ['Spine2', .35]]) { turn(Z, n, Y_, cur[1] * w); turn(Z, n, X_, cur[0] * w); turn(Z, n, Z_, -cur[2] * .5 * w); }
      _tw.setFromAxisAngle(Y_, cur[1]).multiply(_dq.setFromAxisAngle(X_, cur[0] * .8));
    }
    for (const [j, b] of Z.MAP) {
      const head = b === 'Head', leg = /Leg/.test(b), w = head ? 1 : leg ? Z.wl : Z.w; if (w < .01) continue;
      const bone = Z.bones[b];
      /* gewünscht im Modellraum: Gelenkdrehung des Gerüsts (relativ zum Körper) · Ruhelage des Knochens */
      _q.copy(j.quaternion).multiply(Z.ref.get(b)); if (G && !head && !leg) _q.premultiply(_tw);
      _m.multiplyMatrices(_inv, bone.parent.matrixWorld); _m.decompose(_p, _q2, _s);
      _q.premultiply(_q2.invert());
      if (head) _q.copy(bone.quaternion).slerp(_q, .6); else bone.quaternion.slerp(_q, w);
      if (head) bone.quaternion.copy(_q);
      bone.updateMatrixWorld(true);
    }
    if (G) {
      for (const [n, j, a, w, sg] of [['LeftForeArm', f.arms[1], cur[3], Z.w, -1], ['RightForeArm', f.arms[0], cur[4], Z.w, -1], ['LeftLeg', f.legs[1], cur[5], Z.wl, 1], ['RightLeg', f.legs[0], cur[6], Z.wl, 1]]) {
        if (!j) continue; _q.copy(j.quaternion); if (sg < 0) _q.premultiply(_tw); const ax = _ax2.copy(X_).applyQuaternion(_q), lg = sg > 0 ? Math.max(w, 1 - Math.min(1, mv * 3)) : Math.max(w, st.stand ? 1 : 0);
        if (sg > 0) turn(Z, n === 'LeftLeg' ? 'LeftUpLeg' : 'RightUpLeg', ax, -a * .5 * lg); turn(Z, n, ax, sg * a * lg); }
      for (const [n, w] of [['Tail1', .5], ['Tail2', .35], ['Tail3', .25], ['Tail4', .2]]) { turn(Z, n, Y_, cur[8] * w); turn(Z, n, X_, cur[9] * w); }
      Z.zg.position.y = (Z.gy ??= Z.zg.position.y) - cur[7] * (st.dash > 0 ? 0 : 1);
    }
    /* Schaltuch bleibt im Körperraum (das Spiel dreht es selbst), folgt aber dem Hals des Modells */
    if (Z.scOff) { f.body.updateMatrixWorld(true); f.scarf.position.copy(f.body.worldToLocal(Z.bones.Neck.getWorldPosition(_p))).add(Z.scOff); }
  }
  return { load, attach, tick };
}
