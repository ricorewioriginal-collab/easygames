/* Gefährten nach dem Master Sheet (models/vf/<name>.glb): Figurenbasis von Aetherion/Tausend Banner, Kleidung und Haare aus tools/zotik-figuren (bau.py, leute.py).
   Das Quaternius-Gerüst der Figur (kaykit.js qchar) bleibt unsichtbar und spielt weiter alle Bewegungen (Stehen, Laufen, Angriff, Treffer, Tod …).
   Jedes Bild wird die Drehung jedes Gerüstknochens gegenüber seiner Bindehaltung (beide Modelle stehen in T-Haltung) auf den passenden
   Knochen des Anime-Modells übertragen, die Hüfte auch in der Höhe. Waffen wandern in die Hände des neuen Modells. Kein Gameplay. */
import { GLTFLoader } from './glb.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';

export function createVFig({ T, G, TOUCH }) {
  const files = {}, load = k => files[k] || (files[k] = new Promise((res, rej) => new GLTFLoader().load('models/vf/' + k + '.glb', res, null, rej)));
  const norm = n => n.toLowerCase().replace(/_\d+$/, '').replace(/[^a-z0-9]/g, '');
  /* Gerüst (Quaternius) → Anime-Modell (VRoid) */
  const MAP = { hips: 'hips', abdomen: 'spine', torso: 'chest', neck: 'neck', head: 'head' };
  for (const [s, w] of [['l', 'left'], ['r', 'right']]) Object.assign(MAP, { ['shoulder' + s]: w + 'shoulder', ['upperarm' + s]: w + 'arm', ['lowerarm' + s]: w + 'elbow', ['fist' + s]: w + 'wrist',
    ['upperleg' + s]: w + 'leg', ['lowerleg' + s]: w + 'knee', ['foot' + s]: w + 'ankle' });
  const mats = new Map();
  /* Dorfbewohner (vk_*.glb, tools/zotik-figuren/volk.py): graue Textur + Farbmaske, je Person eingefärbt. pal: { skin, hair, top, top2, pants, trim } */
  const PALK = ['skin', 'hair', 'top', 'top2', 'pants', 'trim'];
  function volk(s, pal) {
    const m = new T.MeshStandardMaterial({ map: s.map, normalMap: TOUCH ? null : s.normalMap, roughness: .8, metalness: 0, skinning: true, side: pal.glut !== undefined ? T.DoubleSide : T.FrontSide });
    m.map.encoding = T.sRGBEncoding; m.map.anisotropy = TOUCH ? 2 : 4; m.name = s.name;
    const mk = s.emissiveMap; mk.encoding = T.LinearEncoding; const cols = [new T.Color(0xffffff), ...PALK.map(k => new T.Color(pal[k] ?? 0xcccccc).convertSRGBToLinear())];
    m.onBeforeCompile = sh => { sh.uniforms.vkM = { value: mk }; sh.uniforms.vkC = { value: cols }; sh.uniforms.vkG = { value: pal.glut || 0 };
      sh.fragmentShader = 'uniform sampler2D vkM; uniform vec3 vkC[7]; uniform float vkG;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float vkH;   // Hautanteil: leuchtet nachts etwas wärmer nach
        { vec3 k = smoothstep(vec3(.25), vec3(.75), texture2D(vkM, vUv).rgb), n = 1. - k;   // Würfelecken der Maske → Farben
          diffuseColor.rgb *= vkC[0] * (n.r * n.g * n.b + k.r * k.g * k.b) + vkC[1] * k.r * n.g * n.b + vkC[2] * n.r * k.g * n.b + vkC[3] * n.r * n.g * k.b + vkC[4] * k.r * k.g * n.b + vkC[5] * n.r * k.g * k.b + vkC[6] * k.r * n.g * k.b; vkH = k.r * n.g * n.b; }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * (.24 + vkH * (vec3(.2, .13, .08) + vkG));'); };
    m.customProgramCacheKey = () => 'zotik-volk'; return m;
  }
  function toon(s, pal) {
    if (s.emissiveMap) return volk(s, pal || {});
    if (mats.has(s)) return mats.get(s);
    if (s.normalMap) {   // eigene Figuren: gemalte Textur mit Normalmap, gleiches Material wie Zotik (zfig.js)
      const m = new T.MeshStandardMaterial({ map: s.map, normalMap: TOUCH ? null : s.normalMap, roughness: .78, metalness: 0, skinning: true, emissive: 0xffffff, emissiveMap: s.map, emissiveIntensity: .24 });
      m.map.encoding = T.sRGBEncoding; m.map.anisotropy = TOUCH ? 2 : 8; m.name = s.name; mats.set(s, m); return m;
    }
    const blend = s.transparent, m = new T.MeshToonMaterial({ map: s.map, color: 0xffffff, gradientMap: G, skinning: true, alphaTest: s.alphaTest || (blend ? 0 : 0), transparent: blend, depthWrite: !blend, side: s.side });
    if (m.map) { m.map.encoding = T.sRGBEncoding; m.map.anisotropy = TOUCH ? 2 : 4; } m.name = s.name; mats.set(s, m); return m;
  }
  const _m = new T.Matrix4(), _m2 = new T.Matrix4(), _ri = new T.Matrix4(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _v = new T.Vector3();

  /** P: Quaternius-Figur aus kaykit.char; name: Modell; o.h Höhe, o.deco(wear, V) hängt Zubehör an (wear(knochen, objekt, [x,y,z]) im Figurenraum) */
  function dress(P, name, o = {}) {
    let V = null, busy = false, fadeT = 2, vm = null, vs = null; P.vfName = name; P.vfWait = true;   /* vfWait: Figur ist noch nicht fertig (unsichtbar, Gegner greifen nicht an und sind nicht treffbar) */
    P.vf = dt => {
      if (V) { if (fadeT < 1 && vm) { fadeT = Math.min(1, fadeT + dt * 3); const e = fadeT * fadeT * (3 - 2 * fadeT); vm.scale.copy(vs).multiplyScalar(.55 + .45 * e); } return step(P, V, dt); }
      if (busy || !P.ready || !P.mixer) return; busy = true;
      /* Gerüstfigur beim Laden verbergen, damit keine fremde Gestalt aufblitzt; lädt das Modell länger als 6 s, steht sie als Ersatz da (nichts darf hängen bleiben) */
      const src = P.root.children.find(c => { let k = false; c.traverse(m => { k = k || !!m.isSkinnedMesh; }); return k; }), auf = () => { if (src) src.visible = true; P.vfWait = false; }, uhr = setTimeout(auf, 6000); if (src) src.visible = false;
      load(name).then(g => { V = init(P, g, o); vm = P.root.getObjectByName('vfig'); if (vm) { vs = vm.scale.clone(); vm.scale.multiplyScalar(.55); fadeT = 0; } }).catch(e => { console.warn('[Zotik] Gefährte', name, e && e.message); P.vf = null; }).finally(() => { clearTimeout(uhr); auf(); });
    };
    return P;
  }

  function init(P, g, o) {
    const root = P.root, src = root.children.find(c => { let s = false; c.traverse(m => { s = s || !!m.isSkinnedMesh; }); return s; });
    const sm = []; src.traverse(m => { if (m.isSkinnedMesh) sm.push(m); });
    const mesh = sm.find(m => m.skeleton.bones.length > 10) || sm[0], sk = mesh.skeleton;
    const sb = {}; sk.bones.forEach((b, i) => { sb[norm(b.name)] = i; });
    /* neues Modell */
    const m = SkeletonUtils.clone(g.scene); m.name = 'vfig';
    m.traverse(x => { if (!x.isMesh) return; x.material = toon(x.material, o.pal); x.castShadow = !TOUCH; x.receiveShadow = false; x.frustumCulled = false; });
    const db = {}; m.traverse(b => { if (b.isBone) db[norm(b.name)] = b; });
    root.add(m); root.updateMatrixWorld(true);
    let lo = 1e9, hi = -1e9; m.traverse(b => { if (b.isBone) { b.getWorldPosition(_p); root.worldToLocal(_p); lo = Math.min(lo, _p.y); hi = Math.max(hi, _p.y); } });
    const k = (o.h || 1.7) / ((hi - lo) * 1.07); m.scale.multiplyScalar(k); if (o.wide) { const b = Math.min(1.22, Math.max(.88, o.wide)); m.scale.x *= b; m.scale.z *= b; } m.position.y = -lo * k; root.updateMatrixWorld(true);
    /* Ruhelage der Zielknochen im Figurenraum, Reihenfolge Eltern vor Kindern */
    _ri.copy(root.matrixWorld).invert();
    const rootQ = b => { _m.multiplyMatrices(_ri, b.matrixWorld); _m.decompose(_p, _q, _s); return _q.clone(); };
    const hipsB = db.hips, list = [];
    hipsB.traverse(b => { if (b.isBone) list.push(b); });
    const R = { list, rest: new Map(), map: new Map(), parentQ: rootQ(hipsB.parent) };
    for (const b of list) R.rest.set(b, { q0: rootQ(b), l0: b.quaternion.clone() });
    for (const s in MAP) if (sb[s] != null && db[MAP[s]]) R.map.set(db[MAP[s]], sb[s]);
    /* Hüfthöhe: Ruhelage beider Hüften im Figurenraum */
    _m.multiplyMatrices(_ri, hipsB.matrixWorld); const hp0 = new T.Vector3().setFromMatrixPosition(_m);
    _m.multiplyMatrices(_ri, hipsB.parent.matrixWorld); const hpi = _m.clone().invert();
    const qh = sk.bones[sb.hips], qhb = new T.Vector3().setFromMatrixPosition(_m2.copy(sk.boneInverses[sb.hips]).invert());
    /* altes Aussehen ausblenden, Waffen in die neuen Hände (beim ersten übertragenen Bild) */
    const hands = [sk.bones[sb.fistr], sk.bones[sb.fistl]].filter(Boolean), keep = [], hide = [];
    for (const h of hands) for (const c of h.children) if (!c.isBone) keep.push(c);
    src.traverse(x => { if ((x.isMesh || x.isPoints) && !keep.some(k => { for (let p = x; p; p = p.parent) if (p === k) return true; return false; })) hide.push(x); });
    const V = { m, sk, mesh, R, hp0, hpi, qh, qhb, k, hide, keep, src, first: true, db, deco: o.deco }; P.vfV = V;
    m.traverse(x => { if (x.isMesh && x.material.normalMap !== undefined && x.material.isMeshStandardMaterial && !o.hand) V.um0 = true; });   // eigene Figur: Waffe steckt im Modell
    if (db.umhang1) V.um = { t: Math.random() * 6, i: new Map([1, 2, 3].map(n => [db['umhang' + n], n - 1])), s: [0, 1, 2].map(() => ({ a: 0, v: 0 })) };
    step(P, V);
    return V;
  }

  /* Umhang/Mantel aus Gliedern, die beim Laufen nach hinten wehen und nachschwingen */
  function cape(V, c1, c2, len = .8, wid = .42, n = 5) {
    const top = new T.Group(), m1 = new T.MeshToonMaterial({ color: c1, gradientMap: G, side: T.DoubleSide }), m2 = new T.MeshToonMaterial({ color: c2 ?? c1, gradientMap: G, side: T.DoubleSide });
    let par = top; const seg = [], L = len / n;
    for (let i = 0; i < n; i++) { const g = new T.Group(), w = wid * (1 + .22 * i / n); g.position.y = i ? -L : 0;
      const a = new T.Mesh(new T.BoxGeometry(w, L * 1.04, .022), m1); a.position.y = -L / 2; a.castShadow = !TOUCH; g.add(a);
      const b = new T.Mesh(new T.BoxGeometry(w * .22, L * 1.04, .024), m2); b.position.y = -L / 2; g.add(b);
      par.add(g); seg.push({ g, a: 0, v: 0 }); par = g; }
    (V.cloth = V.cloth || []).push({ seg, t: Math.random() * 6 }); return top;
  }
  const _w = new T.Vector3();
  function swing(P, V, dt) {
    P.root.getWorldPosition(_w); const sp = V.lp && dt > 0 ? Math.min(8, _w.distanceTo(V.lp) / dt) : 0; V.lp = (V.lp || new T.Vector3()).copy(_w);
    V.sp = (V.sp || 0) + (sp - (V.sp || 0)) * Math.min(1, dt * 6);
    for (const C of V.cloth || []) { C.t += dt * (2.5 + V.sp);
      C.seg.forEach((s, i) => { const tg = (i ? .12 : .1 + Math.min(.9, V.sp * .22)) + Math.sin(C.t * 2.2 - i * .9) * (.03 + .025 * V.sp);
        s.v += ((tg - s.a) * 60 - s.v * 9) * dt; s.a += s.v * dt; s.g.rotation.x = s.a; }); }
  }

  /* Umhang-Knochen (umhang1–3) der eigenen Figuren: wehen beim Laufen nach hinten und schwingen nach */
  const _x = new T.Vector3(1, 0, 0);
  function swingBones(V, dt) {
    V.um.t += dt * (2.2 + V.sp); dt = Math.min(dt, 1 / 30);
    V.um.s.forEach((s, i) => { const tg = Math.min(.62, V.sp * (i ? .1 : .13)) + Math.sin(V.um.t * 2 - i * .9) * (.018 + .02 * V.sp); s.v += ((tg - s.a) * 55 - s.v * 9) * dt; s.a += s.v * dt; });
  }

  function step(P, V, dt = 1 / 60) {
    for (const x of V.hide) x.visible = false;
    if (V.cloth || V.um) swing(P, V, dt); if (V.um) swingBones(V, dt);
    const root = P.root, R = V.R; V.src.updateMatrixWorld(true); root.updateMatrixWorld(false);
    _ri.copy(root.matrixWorld).invert();
    /* Gerüst-Netz im Figurenraum (Drehung) */
    _m.multiplyMatrices(_ri, V.mesh.matrixWorld); _m.decompose(_p, _q2, _s); const mq = _q2.clone(), mqi = _q2.clone().invert();
    const sk = V.sk, mesh = V.mesh, rot = new Map();
    const pq = new Map(); pq.set(V.R.list[0].parent, R.parentQ);
    for (const b of R.list) {
      const r = R.rest.get(b), par = pq.get(b.parent) || R.parentQ, i = R.map.get(b);
      if (i == null) { _q.copy(par).multiply(r.l0); const u = V.um && V.um.i.get(b); if (u != null) { _q.premultiply(_q2.setFromAxisAngle(_x, V.um.s[u].a)); pq.set(b, _q.clone()); b.quaternion.copy(par).invert().multiply(_q); continue; } pq.set(b, _q.clone()); b.quaternion.copy(r.l0); continue; }
      /* Hautmatrix des Gerüstknochens: Drehung gegenüber der Bindehaltung im Netzraum → in den Figurenraum */
      _m2.multiplyMatrices(sk.bones[i].matrixWorld, sk.boneInverses[i]); _m2.premultiply(mesh.bindMatrixInverse); _m2.multiply(mesh.bindMatrix);
      _m2.decompose(_p, _q, _s); _q.premultiply(mq).multiply(mqi);
      const tq = _q.clone().multiply(r.q0); pq.set(b, tq);
      b.quaternion.copy(par).invert().multiply(tq);
    }
    /* Hüfte heben/senken wie das Gerüst */
    _m2.multiplyMatrices(V.qh.matrixWorld, sk.boneInverses[V.R.map.get(V.db.hips)]); _m2.premultiply(mesh.bindMatrixInverse); _m2.multiply(mesh.bindMatrix);
    _v.copy(V.qhb).applyMatrix4(_m2).sub(V.qhb); _m.multiplyMatrices(_ri, mesh.matrixWorld); _m.setPosition(0, 0, 0); _v.applyMatrix4(_m);
    _p.copy(V.hp0).add(_v).applyMatrix4(V.hpi); V.db.hips.position.copy(_p);
    if (V.first) { V.first = false; V.m.updateMatrixWorld(true);
      const hs = [V.db.rightwrist, V.db.leftwrist], qb = [sk.bones.find(b => norm(b.name) === 'fistr'), sk.bones.find(b => norm(b.name) === 'fistl')];
      for (const c of V.keep) { if (V.um0) { c.visible = false; continue; } const j = qb.indexOf(c.parent); if (j >= 0 && hs[j]) hs[j].attach(c); }
      if (V.deco) V.deco((bn, obj, off) => { const b = V.db[bn]; if (!b || !obj) return; b.getWorldPosition(_p); root.add(obj); obj.position.copy(root.worldToLocal(_p)); if (off) obj.position.add(_v.fromArray(off)); root.updateMatrixWorld(true); b.attach(obj); }, V, (c1, c2, len, wid) => cape(V, c1, c2, len, wid));
    }
  }
  return { dress, load };
}
