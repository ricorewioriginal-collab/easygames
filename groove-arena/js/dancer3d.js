// Groove Arena – Tänzerinnen und Tänzer: realistische Menschen (MakeHuman-Daten, CC0) aus assets3d/, von GACore.joints bewegt.
// Oberkörper, Arme und Kopf folgen genau der bewerteten Pose. Die Beine laufen über IK mit Fußkontakt: Füße bleiben stehen, bis ein Schritt nötig ist.
import * as THREE from '../vendor/three/three.module.min.js';
import * as SU from '../vendor/three/addons/utils/SkeletonUtils.js';
import { buildAvatars, furBeard, curls } from './avatar3d.js';

const V3 = THREE.Vector3, Q = THREE.Quaternion, UP = new V3(0, 1, 0), FEM = /^(nina|mira|yuki|fenja|sophie|nova|greta)$/;
const BEARD = { rico: 0.012, david: 0.006, benno: 0.007, tarik: 0.004, ruben: 0.006 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function buildDancers({ loader, mobile, U }) {
  const cast = {};
  const loadCast = id => cast[id] || (cast[id] = loader.loadAsync('assets3d/cast/' + id + '.glb').then(g => {
    tuneMats(g.scene); if (BEARD[id]) furBeard(g.scene, BEARD[id], mobile ? 6 : 10);
    if (id === 'mira') { let h; g.scene.traverse(o => { if (o.isSkinnedMesh && o.material.name === 'Hair') h = o; }); if (h) curls(h, 0.04, mobile ? 9 : 16, new THREE.Color(0x2a1a14)); }
    return g; }, e => { delete cast[id]; throw e; }));
  // Haut, Haare, Augen: Werte für echtes Bühnenlicht
  function tuneMats(root) {
    root.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = !mobile; o.frustumCulled = false; const m = o.material, n = m.name; if (m.map) m.map.anisotropy = 4;
      if (n === 'Skin') { const p = new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(p, m); p.roughness = 0.5; p.sheen = 0.35; p.sheenRoughness = 0.5; p.sheenColor = new THREE.Color(0xff9a80); p.specularIntensity = 0.55; p.name = n; p.color.multiplyScalar(0.84); o.material = p; }
      else if (/leather|midsole|laces/.test(n)) m.color.multiplyScalar(0.55);
      else if (/^Hair|Beard/.test(n)) { m.roughness = 0.42; m.alphaTest = 0.4; m.side = THREE.DoubleSide; }
      else if (/^Eyes/.test(n)) { m.roughness = 0.06; m.envMapIntensity = 1.6; } });
  }
  const avatars = buildAvatars({ loader, loadCast, tuneMats, mobile });

  // Leuchtkante in der Farbe der Figur, Gold-Aufleuchten und Neon-Handschuh (die Hand, die das Handy des Spielers führt)
  function neon(o, u) {
    const m = o.material; if (!m.isMeshStandardMaterial || m.userData.neon) return; m.userData.neon = 1; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey ? m.customProgramCacheKey() : '', glove = m.name === 'Skin';
    if (glove) { const g = o.geometry; if (!g.attributes.aGl) { const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, hand = o.skeleton.bones.map(b => /^LeftHand/.test(b.name)), a = new Float32Array(si.count); for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) if (hand[si.getComponent(i, k)]) a[i] += sw.getComponent(i, k); g.setAttribute('aGl', new THREE.BufferAttribute(a, 1)); } }
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 nC;uniform float nK,nG,nP;' + (glove ? 'varying float vGl;' : ''))
        .replace('#include <opaque_fragment>', '{float fr=pow(1.-clamp(dot(normalize(vNormal)*(gl_FrontFacing?1.:-1.),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=mix(nC,vec3(1.,.72,.15),nG)*fr*(nK+nP*.2+nG*1.6)+vec3(1.,.62,.1)*nG*.14;}\n#include <opaque_fragment>');
      if (glove) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGl;varying float vGl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl=aGl;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat gl=smoothstep(.42,.5,vGl);diffuseColor.rgb=mix(diffuseColor.rgb,nC*.75+.06,gl);roughnessFactor=mix(roughnessFactor,.32,gl);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=nC*gl*(.38+.3*nP);'); } };
    m.customProgramCacheKey = () => 'ga-neon' + glove + '|' + pk;
  }

  // Zotik: Haarreif mit Fuchsohren, buschiger Schwanz und Halstuch
  function fox(root, bone, look) {
    const fur = new THREE.MeshStandardMaterial({ name: 'Fell', color: '#e8731c', roughness: 0.85 }), white = new THREE.MeshStandardMaterial({ name: 'Fell', color: '#fff2e0', roughness: 0.9 }), teal = new THREE.MeshStandardMaterial({ name: 'Tuch', color: look.scarf || '#4be3c8', roughness: 0.7 });
    root.updateMatrixWorld(true); const put = (b, o, x, y, z) => { const p = bone[b].getWorldPosition(new V3()); o.position.set(p.x + x, p.y + y, p.z + z); o.traverse(q => { q.castShadow = true; }); root.add(o); root.updateMatrixWorld(true); bone[b].attach(o); return o; };
    for (const s of [-1, 1]) { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-0.045, 0); sh.quadraticCurveTo(-0.04, 0.07, 0, 0.125); sh.quadraticCurveTo(0.04, 0.07, 0.045, 0); sh.quadraticCurveTo(0, -0.02, -0.045, 0); const ex = { depth: 0.018, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 4, curveSegments: 12 };
      g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, ex), fur)); const inn = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, ex), white); inn.scale.set(0.62, 0.62, 0.7); inn.position.set(0, 0.012, 0.018); g.add(inn); g.rotation.z = -s * 0.32; put('Head', g, s * 0.064, 0.158, -0.005); }
    const pts = [], n = 18; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector2(0.012 + 0.085 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 1.2), t * 0.62)); }
    const tail = new THREE.Group(), body = new THREE.LatheGeometry(pts, 28), pos = body.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, pos.getZ(i) - Math.sin(y * 3.2) * 0.16); } body.computeVertexNormals();
    const cM = fur.clone(); cM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=position.y;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.9,.78),smoothstep(.43,.47,vT));'); }; cM.customProgramCacheKey = () => 'ga-fox';
    tail.add(new THREE.Mesh(body, cM)); tail.rotation.set(-0.95, 0, -0.75); put('Hips', tail, 0.02, 0.02, -0.12);
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.018, 12, 32), teal); sc.rotation.x = Math.PI / 2 - 0.25; sc.scale.set(1, 1.05, 1.3); put('Neck', sc, 0, -0.01, 0.015); return tail;
  }

  // d = Eintrag aus GADancers (cast = fertige Figur) oder eigene Figur (look aus dem Editor)
  async function make(d) {
    const src = d.cast ? await loadCast(d.cast) : await avatars.load(d.look), fem = d.cast ? FEM.test(d.cast) : d.look.body === 'w', base = SU.clone(src.scene), g = new THREE.Group(); g.add(base);
    const bone = {}, face = [], u = { nC: { value: new THREE.Color(d.glow || '#ff3aa8') }, nK: { value: 0.32 }, nG: { value: 0 }, nP: { value: 0 } };
    base.traverse(o => { if (o.isBone) bone[o.name] = o; if (o.isMesh) { o.material = o.material.clone(); if (d.cast && d.tint) for (const k in d.tint) if (new RegExp(k).test(o.material.name)) o.material.color.set(d.tint[k]); if (o.morphTargetDictionary) face.push(o); } });
    // clone() übernimmt onBeforeCompile nicht: aus der Vorlage nachtragen
    { const a = [], b = []; src.scene.traverse(o => { if (o.isMesh) a.push(o.material); }); base.traverse(o => { if (o.isMesh) b.push(o); }); b.forEach((o, i) => { if (a[i] && Object.prototype.hasOwnProperty.call(a[i], 'onBeforeCompile')) { o.material.onBeforeCompile = a[i].onBeforeCompile; o.material.customProgramCacheKey = a[i].customProgramCacheKey; } }); }
    if (!fem) ['LeftArm', 'RightArm'].forEach(n => bone[n].position.multiplyScalar(0.86)); bone.Head.scale.setScalar(fem ? 1.04 : 1.07);
    const L = d.look || {}; if (!d.cast) { base.scale.set(L.bulk || 1, 1, L.bulk || 1); g.scale.setScalar(L.size || 1); }
    const tail = L.extra === 'fox' ? fox(base, bone, L) : null; if (tail) tail.userData.r = tail.rotation.clone(); base.traverse(o => { if (o.isMesh) neon(o, u); });

    g.updateMatrixWorld(true); const wp = b => b.getWorldPosition(new V3()), rest = {}, restW = {}; for (const n in bone) { rest[n] = bone[n].quaternion.clone(); restW[n] = bone[n].getWorldQuaternion(new Q()); }
    const T = ['Left', 'Right'].map((side, i) => { const s = i ? -1 : 1, hp = wp(bone[side + 'UpLeg']), kn = wp(bone[side + 'Leg']), an = wp(bone[side + 'Foot']), H = bone[side + 'Hand'], hw = wp(H);
      const n = wp(bone[side + 'HandMiddle1']).sub(hw).cross(wp(bone[side + 'HandIndex1']).sub(wp(bone[side + 'HandPinky1']))).normalize(); if (n.dot(new V3(-s, -0.6, 0)) < 0) n.negate();
      return { side, s, k: i ? 'R' : 'L', a: hp.distanceTo(kn), b: kn.distanceTo(an), hA: an.y, hipX: hp.x, palm: n.applyQuaternion(H.getWorldQuaternion(new Q()).invert()), fx: 0, fz: 0, st: 0, x0: 0, z0: 0, set: false }; });
    const ratio = (T[0].a + T[0].b) / 0.9 * 0.985, hipY = wp(bone.LeftUpLeg).y, lift = T[0].hA + 0.9 * ratio - hipY;   // Standhöhe der Hüfte zur Beinlänge
    const FING = ['Index', 'Middle', 'Ring', 'Pinky'].flatMap(n => [1, 2, 3].map(i => n + i)), curl = new Q().setFromEuler(new THREE.Euler(0.36, 0, 0)), ph = Math.random() * 9;
    ['Left', 'Right'].forEach(s => FING.forEach(n => { const f = bone[s + 'Hand' + n]; if (f) f.quaternion.multiply(curl); }));

    const a = new V3(), b = new V3(), c = new V3(), dir = new V3(), q = new Q(), q2 = new Q(), yaw = new Q(), ax = new V3();
    const spin = (bn, qw) => { bn.parent.getWorldQuaternion(q2); const inv = q2.clone().invert(); bn.quaternion.premultiply(q2).premultiply(qw).premultiply(inv); bn.updateMatrixWorld(true); };   // Drehung in Weltachsen
    const aim = (bn, ch, d2) => { bn.getWorldPosition(a); ch.getWorldPosition(b); b.sub(a).normalize(); q.setFromUnitVectors(b, dir.copy(d2).normalize()); spin(bn, q.clone()); };
    const vec = (p, r) => new V3(r[0] - p[0], r[1] - p[1], r[2] - p[2]);
    const TR = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['Left', 'Right'].flatMap(s => ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map(n => s + n))].filter(n => bone[n]);

    const me = { g, u, d, bone, tail, x: 0, z: 0, floor: 0,
      reset() { T.forEach(f => { f.set = false; }); },
      pose(J, P, dt, t, beat) {
        for (const n of TR) bone[n].quaternion.copy(rest[n]);
        const nod = Math.pow(1 - beat, 2), air = Math.max(0, P.jump || 0), ry = (P.ry || 0) * Math.PI / 180, k = ratio;
        yaw.setFromAxisAngle(UP, ry); base.quaternion.copy(yaw); g.position.set(me.x + J.pelvis[0] * k, me.floor + lift + (J.pelvis[1] - 1.02) * k - (air ? 0 : 0.014 * nod), me.z + J.pelvis[2] * k); g.updateMatrixWorld(true);
        // Becken kippt mit dem Hüftschwung, Wirbelsäule verteilt die Neigung auf drei Wirbel
        ax.set(0, 0, 1).applyQuaternion(yaw); spin(bone.Hips, q.setFromAxisAngle(ax, clamp((P.hip || 0) * -1.1, -0.2, 0.2)).clone());
        const tor = vec(J.pelvis, J.neck).normalize(), full = new Q().setFromUnitVectors(UP, tor), part = new Q().slerp(full, 0.36); ['Spine', 'Spine1', 'Spine2'].forEach(n => spin(bone[n], part));
        spin(bone.Spine1, q.setFromAxisAngle(ax, clamp((P.hip || 0) * 0.9, -0.17, 0.17)).clone());
        const br = 0.012 * Math.sin(t * 1.7 + ph); bone.Spine2.rotateX(-br);
        // Kopf: Blick bleibt zum Publikum, nickt im Takt
        ax.set(1, 0, 0).applyQuaternion(yaw); const back = new Q().slerp(full.clone().invert(), 0.45), hd = new Q().setFromEuler(new THREE.Euler(0.07 * nod, (P.hy || 0) * Math.PI / 180, (P.ht || 0) * Math.PI / 180)); spin(bone.Neck, back); const hq = yaw.clone().multiply(hd).multiply(yaw.clone().invert()); spin(bone.Head, hq);
        for (const f of T) {
          const S = f.k, B = n => bone[f.side + n], ua = vec(J['sh' + S], J['el' + S]).normalize(), fa = vec(J['el' + S], J['wr' + S]).normalize();
          ax.set(0, 0, 1).applyQuaternion(yaw); spin(B('Shoulder'), q.setFromAxisAngle(ax, f.s * clamp((ua.y + 0.15) * 0.36, 0, 0.36)).clone());
          aim(B('Arm'), B('ForeArm'), ua); aim(B('ForeArm'), B('Hand'), fa);
          // Hände vor der Brust: steckt die Hand im Oberkörper, dreht der Unterarm nach vorn
          { const fw = new V3(0, 0, 1).applyQuaternion(yaw), sd = new V3(1, 0, 0).applyQuaternion(yaw), h = B('Hand').getWorldPosition(new V3()), e = B('ForeArm').getWorldPosition(new V3()), fl = h.distanceTo(e), m = bone.Spine1.getWorldPosition(new V3()), sh = B('Arm').getWorldPosition(new V3());
            h.addScaledVector(fa, 0.09); const r = h.clone().sub(m), in1 = clamp((0.3 - Math.abs(r.dot(sd))) / 0.1, 0, 1) * clamp((sh.y + 0.06 - h.y) / 0.08, 0, 1) * clamp((h.y - m.y + 0.28) / 0.08, 0, 1), need = (0.25 * (L.bulk || 1) - r.dot(fw)) * in1;
            if (need > 0) { const lo = clamp((m.y + 0.12 - h.y) / 0.08, 0, 1), out = Math.max(0, (fem ? 0.17 : 0.2) * (L.bulk || 1) - r.dot(sd) * f.s);   // tief: Hand an die Hüfte statt vor den Bauch
              fa.addScaledVector(fw, need * (1 - lo * 0.75) / (fl + 0.09) * 1.15).addScaledVector(sd, f.s * lo * out / (fl + 0.09) * 1.15).normalize(); aim(B('ForeArm'), B('Hand'), fa); } }
          // Handfläche: hängend zum Körper, waagerecht nach unten, oben zum Publikum
          const upK = clamp((fa.y + 0.1) / 0.8, 0, 1), dn = clamp(-fa.y, 0, 1), want = new V3(-f.s * dn, -(1 - upK) * (1 - dn), upK + 0.15).applyQuaternion(yaw); want.addScaledVector(fa, -want.dot(fa)).normalize();
          const cur = f.palm.clone().applyQuaternion(B('Hand').getWorldQuaternion(q2)); cur.addScaledVector(fa, -cur.dot(fa)).normalize(); let an = Math.atan2(c.copy(cur).cross(want).dot(fa), cur.dot(want)); an = clamp(an, -1.7, 1.7); spin(B('ForeArm'), q.setFromAxisAngle(fa, an * 0.45).clone()); spin(B('Hand'), q.setFromAxisAngle(fa, an * 0.5).clone());
        }
        // Füße: Ziel aus der Pose; am Boden bleibt der Fuß stehen und setzt erst mit einem kleinen Schritt um
        const goal = T.map(f => { const A = J['an' + f.k]; return { x: me.x + A[0] * k, y: Math.max(0, A[1] - 0.08) * k, z: me.z + A[2] * k }; });
        T.forEach((f, i) => { const G = goal[i], o = T[1 - i]; if (!f.set || Math.hypot(G.x - f.fx, G.z - f.fz) > 0.9) { f.set = true; f.fx = G.x; f.fz = G.z; f.st = 0; }
          f.h = 0; if (G.y > 0.045 || air) { const m = 1 - Math.exp(-dt * 26); f.fx += (G.x - f.fx) * m; f.fz += (G.z - f.fz) * m; f.st = 0; }
          else if (f.st > 0) { f.st = Math.max(0, f.st - dt / 0.17); const m = 1 - f.st, e = m * m * (3 - 2 * m); f.fx = f.x0 + (G.x - f.x0) * e; f.fz = f.z0 + (G.z - f.z0) * e; f.h = Math.sin(m * Math.PI) * 0.075; }
          else { const dd = Math.hypot(G.x - f.fx, G.z - f.fz); if (dd > (o.st > 0 ? 0.3 : 0.1)) { f.st = 1; f.x0 = f.fx; f.z0 = f.fz; } } });
        // reicht ein Bein nicht bis zum Fuß, senkt sich die Hüfte
        let low = 0; T.forEach((f, i) => { bone[f.side + 'UpLeg'].getWorldPosition(a); const ty = me.floor + f.hA + goal[i].y + f.h, dh = Math.hypot(a.x - f.fx, a.z - f.fz), R = (f.a + f.b) * 0.997, mx = ty + Math.sqrt(Math.max(0.01, R * R - dh * dh)); if (!air) low = Math.max(low, a.y - mx); });
        if (low > 0) { g.position.y -= Math.min(low, 0.35); g.updateMatrixWorld(true); }
        T.forEach((f, i) => { const U2 = bone[f.side + 'UpLeg'], Lg = bone[f.side + 'Leg'], F = bone[f.side + 'Foot'], S = f.k; U2.getWorldPosition(a); const hip = a.clone(), tg = new V3(f.fx, me.floor + f.hA + goal[i].y + f.h, f.fz), d3 = tg.clone().sub(hip), dl = Math.min(d3.length(), (f.a + f.b) * 0.998); d3.normalize();
          const ca = (f.a * f.a + dl * dl - f.b * f.b) / (2 * f.a * dl), pole = vec(J['hp' + S], J['kn' + S]).addScaledVector(vec(J['an' + S], J['kn' + S]), 0.6).add(new V3(f.s * 0.13, 0, 0.12).applyQuaternion(yaw)); pole.addScaledVector(d3, -pole.dot(d3)).normalize();
          const kd = d3.clone().multiplyScalar(ca).addScaledVector(pole, Math.sqrt(Math.max(0, 1 - ca * ca))); aim(U2, Lg, kd); Lg.getWorldPosition(b); aim(Lg, F, tg.clone().sub(b));
          const pit = clamp((goal[i].y + f.h) * 2.6, 0, 0.85); ax.set(1, 0, 0).applyQuaternion(yaw); const wq = new Q().setFromAxisAngle(ax, pit).multiply(yaw).multiply(restW[f.side + 'Foot']); F.parent.getWorldQuaternion(q2); F.quaternion.copy(q2.invert().multiply(wq)); });
        if (tail) { tail.rotation.copy(tail.userData.r); tail.rotateZ(Math.sin(t * 6) * 0.16); }
        const bt = (t + ph) % 4.3, bl = !window.GA_STILL && bt < 0.16 ? Math.sin(bt / 0.16 * Math.PI) : 0; face.forEach(o => { const D = o.morphTargetDictionary, w = o.morphTargetInfluences, set = (n, v) => { if (D[n] != null) w[D[n]] = v; }; set('eyeBlinkLeft', bl); set('eyeBlinkRight', bl); set('mouthSmile', 0.6); set('browInnerUp', 0.2); set('jawOpen', 0.05 + 0.07 * nod); });
        u.nP.value = nod;
      },
      dispose() { base.traverse(o => { if (o.isMesh) o.material.dispose(); }); } };
    return me;
  }
  return { make, loadCast };
}
