/* Gefährten als Anime-Modelle (models/vf/<name>.glb, Sketchfab CC BY, nach dem Master Sheet umgefärbt, tools/make-zotik-vroid.mjs).
   Das Quaternius-Gerüst der Figur (kaykit.js qchar) bleibt unsichtbar und spielt weiter alle Bewegungen (Stehen, Laufen, Angriff, Treffer, Tod …).
   Jedes Bild wird die Drehung jedes Gerüstknochens gegenüber seiner Bindehaltung (beide Modelle stehen in T-Haltung) auf den passenden
   Knochen des Anime-Modells übertragen, die Hüfte auch in der Höhe. Waffen wandern in die Hände des neuen Modells. Kein Gameplay. */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SkeletonUtils } from 'three/examples/jsm/utils/SkeletonUtils.js';

export function createVFig({ T, G, TOUCH }) {
  const files = {}, load = k => files[k] || (files[k] = new Promise((res, rej) => new GLTFLoader().load('models/vf/' + k + '.glb', res, null, rej)));
  const norm = n => n.toLowerCase().replace(/_\d+$/, '').replace(/[^a-z0-9]/g, '');
  /* Gerüst (Quaternius) → Anime-Modell (VRoid) */
  const MAP = { hips: 'hips', abdomen: 'spine', torso: 'chest', neck: 'neck', head: 'head' };
  for (const [s, w] of [['l', 'left'], ['r', 'right']]) Object.assign(MAP, { ['shoulder' + s]: w + 'shoulder', ['upperarm' + s]: w + 'arm', ['lowerarm' + s]: w + 'elbow', ['fist' + s]: w + 'wrist',
    ['upperleg' + s]: w + 'leg', ['lowerleg' + s]: w + 'knee', ['foot' + s]: w + 'ankle' });
  const mats = new Map();
  function toon(s) {
    if (mats.has(s)) return mats.get(s);
    const blend = s.transparent, m = new T.MeshToonMaterial({ map: s.map, color: 0xffffff, gradientMap: G, skinning: true, alphaTest: s.alphaTest || (blend ? 0 : 0), transparent: blend, depthWrite: !blend, side: s.side });
    if (m.map) { m.map.encoding = T.sRGBEncoding; m.map.anisotropy = TOUCH ? 2 : 4; } m.name = s.name; mats.set(s, m); return m;
  }
  const _m = new T.Matrix4(), _m2 = new T.Matrix4(), _ri = new T.Matrix4(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _v = new T.Vector3();

  /** P: Quaternius-Figur aus kaykit.char; name: Modell; o.h Höhe, o.deco(wear, V) hängt Zubehör an (wear(knochen, objekt, [x,y,z]) im Figurenraum) */
  function dress(P, name, o = {}) {
    let V = null, busy = false;
    P.vf = dt => {
      if (V) return step(P, V);
      if (busy || !P.ready || !P.mixer) return; busy = true;
      load(name).then(g => { V = init(P, g, o); }).catch(e => { console.warn('[Zotik] Gefährte', name, e && e.message); P.vf = null; });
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
    m.traverse(x => { if (!x.isMesh) return; x.material = toon(x.material); x.castShadow = !TOUCH; x.receiveShadow = false; x.frustumCulled = false; });
    const db = {}; m.traverse(b => { if (b.isBone) db[norm(b.name)] = b; });
    root.add(m); root.updateMatrixWorld(true);
    let lo = 1e9, hi = -1e9; m.traverse(b => { if (b.isBone) { b.getWorldPosition(_p); root.worldToLocal(_p); lo = Math.min(lo, _p.y); hi = Math.max(hi, _p.y); } });
    const k = (o.h || 1.7) / ((hi - lo) * 1.07); m.scale.multiplyScalar(k); m.position.y = -lo * k; root.updateMatrixWorld(true);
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
    step(P, V);
    return V;
  }

  function step(P, V) {
    for (const x of V.hide) x.visible = false;
    const root = P.root, R = V.R; V.src.updateMatrixWorld(true); root.updateMatrixWorld(false);
    _ri.copy(root.matrixWorld).invert();
    /* Gerüst-Netz im Figurenraum (Drehung) */
    _m.multiplyMatrices(_ri, V.mesh.matrixWorld); _m.decompose(_p, _q2, _s); const mq = _q2.clone(), mqi = _q2.clone().invert();
    const sk = V.sk, mesh = V.mesh, rot = new Map();
    const pq = new Map(); pq.set(V.R.list[0].parent, R.parentQ);
    for (const b of R.list) {
      const r = R.rest.get(b), par = pq.get(b.parent) || R.parentQ, i = R.map.get(b);
      if (i == null) { _q.copy(par).multiply(r.l0); pq.set(b, _q.clone()); b.quaternion.copy(r.l0); continue; }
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
      for (const c of V.keep) { const j = qb.indexOf(c.parent); if (j >= 0 && hs[j]) hs[j].attach(c); }
      if (V.deco) V.deco((bn, obj, off) => { const b = V.db[bn]; if (!b || !obj) return; b.getWorldPosition(_p); root.add(obj); obj.position.copy(root.worldToLocal(_p)); if (off) obj.position.add(_v.fromArray(off)); root.updateMatrixWorld(true); b.attach(obj); }, V);
    }
  }
  return { dress, load };
}
