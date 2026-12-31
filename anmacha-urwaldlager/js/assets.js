/* Urwaldlager – Figuren, Tiere und Kulissenteile laden und aufbereiten
   Figuren: eigens erzeugte Menschen (tools/urwaldlager, MakeHuman CC0) mit gemeinsamen Bewegungen, Mimik über Morph-Ziele.
   Kulisse: Requisiten aus requisiten.js, Pflanzen aus flora.js, Poly-Haven-Teile (ph_*, CC0). Siehe models/LIZENZ.md. */
(function () {
  'use strict';
  const UL = window.UL, T = THREE;
  const A = UL.A = {};
  const files = new Map();
  A.ready = false;
  const keepAll = g => { g.scene.traverse(o => { if (o.geometry) o.geometry.userData.keep = true; for (const m of [].concat(o.material || [])) { m.userData.keep = true; for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) if (m[k]) { m[k].userData = Object.assign({}, m[k].userData, { keep: true }); m[k].anisotropy = 4; } } }); return g; };
  A.load = url => {
    if (!files.has(url)) files.set(url, new Promise((res, rej) => { const l = new T.GLTFLoader(); l.setMeshoptDecoder(T.MeshoptDecoder); l.load(url, g => res(keepAll(g)), undefined, rej); }));
    return files.get(url);
  };

  // ---------- Kulissenteile ----------
  const parts = A.parts = {};
  A.part = (name) => { const p = parts[name]; if (!p) { console.warn('Teil fehlt', name); return new T.Group(); } return p.clone(true); };
  A.has = n => !!parts[n];
  A.setPart = (n, g) => { g.updateMatrixWorld(true); g.userData.box = partBox(g); parts[n] = g; };
  A.alias = (n, o) => { if (parts[o]) parts[n] = parts[o]; };
  // Teil auf Größe bringen: Höhe h (oder Breite) und Boden auf y=0
  A.sized = (name, h, by = 'y') => {
    const g = new T.Group(), c = A.part(name); g.add(c);
    const info = parts[name] && parts[name].userData.box;
    if (info) {
      const size = by === 'y' ? info.max.y - info.min.y : Math.max(info.max.x - info.min.x, info.max.z - info.min.z);
      const k = h / Math.max(0.001, size);
      c.scale.setScalar(k);
      c.position.set(-(info.min.x + info.max.x) / 2 * k, -info.min.y * k, -(info.min.z + info.max.z) / 2 * k);
    }
    return g;
  };
  // Viele gleiche Teile: je (Geometrie, Material) ein InstancedMesh
  A.instanced = (name, list, h, opts = {}) => {
    const out = new T.Group(), src = parts[name];
    if (!src || !list.length) return out;
    const info = src.userData.box, size = info.max.y - info.min.y, k = h / Math.max(0.001, size);
    const base = new T.Matrix4().compose(new T.Vector3(-(info.min.x + info.max.x) / 2 * k, -info.min.y * k, -(info.min.z + info.max.z) / 2 * k), new T.Quaternion(), new T.Vector3(k, k, k));
    src.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(src.matrixWorld).invert();
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), e = new T.Euler();
    src.traverse(o => {
      if (!o.isMesh) return;
      const local = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      const im = new T.InstancedMesh(o.geometry, o.material, list.length);
      list.forEach((it, i) => {
        e.set(it.rx || 0, it.ry || 0, it.rz || 0); q.setFromEuler(e); const sc = it.s || 1; s.set(sc, sc * (it.sy || 1), sc); p.set(it.x, it.y || 0, it.z);
        m.compose(p, q, s).multiply(base).multiply(local);
        im.setMatrixAt(i, m);
      });
      if (opts.tint) { const c = new T.Color(); list.forEach((it, i) => { const k = it.ton || 1, w = ((it.warm || 0.5) - 0.5) * 0.22; im.setColorAt(i, c.setRGB(k * (1 + w), k, k * (1 - w * 0.8))); }); }
      im.castShadow = !!opts.shadow; im.receiveShadow = !!opts.receive; if (o.customDepthMaterial) im.customDepthMaterial = o.customDepthMaterial;
      out.add(im);
    });
    return out;
  };

  // ---------- Figuren ----------
  const src = {}, warten = {}, fehlt = {}, moves = {};
  A.RB = []; A.hasRb = id => !!src[neu(id)];
  const neu = id => (UL.D && UL.D.RB_ALT && UL.D.RB_ALT[id]) || id;   // alte Spielstände kennen andere Modellnamen
  const FRAU = new Set(['mandy', 'gisela', 'chantal', 'svenja', 'tamara', 'lia', 'anna', 'jule', 'amira', 'lotte']);
  A.istFrau = id => FRAU.has(neu(id));
  // Kurzname → Bewegung
  const CLIP = { idle: 'Idle', idle2: 'Look around', walk: 'Walk', run: 'Run', jump: 'Jump', cheer: 'Cheer', sit: 'Sit idle (chair)', interact: 'Talk with gestures', pickup: 'Pick up (ground)', throw: 'Use / press', use: 'Point', hit: 'Hit from front', faint: 'Knockdown', raise: 'Wave', block: 'Cry', ready: 'Idle',
    schwimm: 'Swim forward (front crawl)', brust: 'Swim breaststroke', tret: 'Tread water', kletter: 'Climb ladder up', haeng: 'Ledge hang', tanz: 'Dance (party bounce)', tanz2: 'Dance (groove)', klatsch: 'Clap', lach: 'Laugh', lach2: 'Laugh hard', wein: 'Cry', daumen: 'Thumbs up', verbeug: 'Bow', schlaf: 'Sleep', lieg: 'Lie down', kehr: 'Sweep', lehn: 'Lean on wall', trag: 'Carry idle', traggeh: 'Carry walk', paddel: 'Paddle canoe', fahr: 'Drive SUV', fall: 'Skydive (free fall)', schirm: 'Use parachute (glide)', schleich: 'Crouch idle', stolper: 'Stumble and recover', stoss: 'Push', rolle: 'Forward roll', luft: 'Jump (in air)' };
  A.CLIP = CLIP; const DAUER = { cheer: 2.8, idle2: 3, interact: 3.2, raise: 2.2, block: 2.6 };
  // Hülle einer gehäuteten Figur in Ruhehaltung; nur = Filter auf Materialnamen
  function skinnedBox(mesh, box = new T.Box3(), cut, top) {
    const pos = mesh.geometry.attributes.position, v = new T.Vector3(); mesh.updateMatrixWorld(true);
    const step = Math.max(1, Math.floor(pos.count / 700));
    for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i); if (mesh.isSkinnedMesh) mesh.applyBoneTransform(i, v); v.applyMatrix4(mesh.matrixWorld); box.expandByPoint(v); if (top && v.y > cut) top.expandByPoint(v); }
    return box;
  }
  A.skinnedBox = skinnedBox;
  function partBox(root) {
    const box = new T.Box3(); root.updateMatrixWorld(true);
    root.traverse(o => { if (o.isMesh) { const b = o.geometry.boundingBox || (o.geometry.computeBoundingBox(), o.geometry.boundingBox); box.union(b.clone().applyMatrix4(o.matrixWorld)); } });
    return box;
  }
  A.partBox = partBox;

  // Bewegungen: Hüftweg ohne Vorwärtsdrift und auf die Beinlänge der Figur gerechnet (je Modell einmal, bei Bedarf)
  function clipFuer(s, name) {
    if (s.clips[name] !== undefined) return s.clips[name];
    const c0 = (moves[s.fem ? 'f' : 'm'] || moves.m || {})[name]; if (!c0) return s.clips[name] = null;
    const c = c0.clone(), k = s.hueft / (c0.hueft || s.hueft);
    c.tracks = c.tracks.filter(t => !/^(Phone|WeaponR)\./.test(t.name)); for (const t of c.tracks) if (/Hips\.position$/.test(t.name)) { const v = t.values = t.values.slice(), n = v.length / 3, L = t.times[n - 1] - t.times[0] || 1; const dx = v[(n - 1) * 3] - v[0], dz = v[(n - 1) * 3 + 2] - v[2]; for (let i = 0; i < n; i++) { const q = (t.times[i] - t.times[0]) / L; v[i * 3] = (v[i * 3] - dx * q) * k; v[i * 3 + 1] *= k; v[i * 3 + 2] = (v[i * 3 + 2] - dz * q) * k; } }
    return s.clips[name] = c;
  }

  // ---------- Kleidung und Zubehör ----------
  const accMat = new Map();
  const am = (c, rough = 0.85, metal = 0) => { const k = c + '/' + rough; if (!accMat.has(k)) { const m = new T.MeshStandardMaterial({ color: new T.Color(c), roughness: rough, metalness: metal }); m.userData.keep = true; accMat.set(k, m); } return accMat.get(k); };
  const stoffC = new Map();
  const stoff = (m, farbe) => { const k = m.uuid + farbe; if (stoffC.has(k)) return stoffC.get(k); const n = m.clone(); n.userData.keep = true; const c = new T.Color(farbe); n.color.setRGB(1, 1, 1); n.onBeforeCompile = sh => { sh.uniforms.sf = { value: c }; sh.fragmentShader = 'uniform vec3 sf;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = sf * clamp(dot(diffuseColor.rgb, vec3(.3,.55,.15)) * 3.4, .25, 1.5);'); }; n.customProgramCacheKey = () => 'stoff'; stoffC.set(k, n); return n; };
  // Haare unter der Kopfbedeckung ausblenden
  function haarSchnitt(o, y) {
    const g = o.geometry.clone(), n = g.attributes.position.count, a = new Float32Array(n), v = new T.Vector3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); a[i] = v.y - y; }
    g.setAttribute('aUp', new T.BufferAttribute(a, 1)); o.geometry = g; const m = o.material = o.material.clone();
    m.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aUp;varying float vUp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp=aUp;'); sh.fragmentShader = 'varying float vUp;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'if(vUp>0.)discard;\n#include <map_fragment>'); }; m.customProgramCacheKey = () => 'ulhut';
  }
  // Bart aus feinen Lagen über der gemalten Bartfläche
  function bart(root, len, lagen, farbe) {
    let s = null, eye = null; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isSkinnedMesh) return; if (o.material.name === 'Eyes') eye = o; if (o.material.name === 'Skin details') s = o; }); if (!s || !eye) return;
    const at = (o, i, v) => o.applyBoneTransform(i, v.fromBufferAttribute(o.geometry.attributes.position, i)).applyMatrix4(o.matrixWorld), v = new T.Vector3(), E = new T.Vector3(), n = eye.geometry.attributes.position.count; for (let i = 0; i < n; i++) E.add(at(eye, i, v)); E.divideScalar(n);
    const g = s.geometry, ix = g.index.array, P = g.attributes.position, W = []; for (let i = 0; i < P.count; i++) W.push(at(s, i, new T.Vector3()).clone());
    const keep = []; for (let i = 0; i < ix.length; i += 3) { v.copy(W[ix[i]]).add(W[ix[i + 1]]).add(W[ix[i + 2]]).divideScalar(3); if (v.y > E.y - 0.022 || v.y < E.y - 0.2) continue; keep.push(ix[i], ix[i + 1], ix[i + 2]); }
    if (keep.length < 200) return; const a = keep[0], b = keep[1], raw = new T.Vector3().fromBufferAttribute(P, a).distanceTo(v.fromBufferAttribute(P, b)), k = raw / Math.max(1e-6, W[a].distanceTo(W[b]));
    const g2 = new T.BufferGeometry(); for (const x in g.attributes) g2.setAttribute(x, g.attributes[x]); g2.morphAttributes = g.morphAttributes; g2.morphTargetsRelative = g.morphTargetsRelative; g2.setIndex(keep); g2.userData.keep = true;
    for (let i = 1; i <= lagen; i++) {
      const t = i / lagen, m = new T.MeshStandardMaterial({ name: 'Bartlage', map: s.material.map, color: farbe, roughness: 0.62, side: T.DoubleSide }); m.userData.keep = true;
      m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { fo: { value: t * len * k }, ft: { value: t } });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float fo,ft;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=objectNormal*fo;transformed.y-=fo*ft*.9;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ft;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}').replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=vMapUv*vec2(420.,420.);vec2 c=floor(q),f=fract(q)-.5;float h=fh(c);float cov=smoothstep(.12,.75,diffuseColor.a);if(h*cov<ft*.92+.03||dot(f,f)>.25*(1.15-ft*.75))discard;diffuseColor.a=1.;diffuseColor.rgb*=(.6+1.*ft)*(.75+.6*fh(c+7.));}'); };
      m.customProgramCacheKey = () => 'ulbart'; const o = new T.SkinnedMesh(g2, m); o.name = 'bart'; if (s.morphTargetDictionary) { o.morphTargetDictionary = s.morphTargetDictionary; o.morphTargetInfluences = s.morphTargetInfluences.slice(); } s.parent.add(o); o.position.copy(s.position); o.quaternion.copy(s.quaternion); o.scale.copy(s.scale); o.bind(s.skeleton, s.bindMatrix);
    }
  }
  const BART = { bodo: [0.007, 0x6a5a4a], dieter: [0.016, 0x8a8278], kalle: [0.02, 0x7a4a2a], can: [0.008, 0x17120f], hanno: [0.012, 0x8a4a22], doc: [0.012, 0xb8b4ae] };

  function gear(inst, look, box, B) {   // Kopfbedeckung, Tuch, Brille: an den Kopf gehängt (Maße in Metern der Figur)
    const lo = box.min, hi = box.max, cx = (lo.x + hi.x) / 2, cz = (lo.z + hi.z) / 2, rx = (hi.x - lo.x) / 2, rz = (hi.z - lo.z) / 2, H = hi.y - lo.y, top = hi.y, r = rx, farbe = look.hatColor;
    const put = (geo, m, bone, x, y, z, rX = 0, ry = 0, rZ = 0, s) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rX, ry, rZ); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; o.userData.gear = 1; inst.add(o); o.updateMatrixWorld(true); bone.attach(o); return o; };
    const L = p => new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a * r, b * r)), 40), sz = rz / rx, filz = am(farbe || 0x9a7a4c, 0.95); filz.side = T.DoubleSide; let schnitt = null; const y0 = top - r * 0.62;
    if (look.hat === 'busch' || look.hat === 'tropen') {
      const t = look.hat === 'tropen'; put(L(t ? [[1.62, -0.2], [1.6, -0.17], [1.12, 0.06], [1.1, 0.3], [0.98, 0.72], [0.62, 1.02], [0.12, 1.12], [0, 1.12]] : [[1.95, 0.02], [1.93, 0.05], [1.5, -0.04], [1.13, 0.02], [1.1, 0.4], [1.02, 0.72], [0.78, 0.86], [0.4, 0.78], [0, 0.74]]), t ? am(farbe || 0xe8dcb4, 0.9) : filz, B.Head, cx, y0, cz, -0.05, 0, 0, [1, 1, sz]).material.side = T.DoubleSide; put(L([[1.14, 0.04], [1.15, 0.2], [1.11, 0.24]]), am(0x3a2412, 0.6), B.Head, cx, y0, cz, -0.05, 0, 0, [1.01, 1, sz * 1.01]).material.side = T.DoubleSide; schnitt = y0 + r * 0.1;
    } else if (look.hat === 'cap') {
      const m = am(farbe || 0xd8402e, 0.8); m.side = T.DoubleSide; put(L([[1.1, 0], [1.12, 0.12], [1.08, 0.42], [0.86, 0.72], [0.5, 0.88], [0.08, 0.94], [0, 0.94]]), m, B.Head, cx, y0, cz, -0.06, 0, 0, [1, 1, sz]); const s = new T.CylinderGeometry(r * 1.05, r * 1.05, r * 0.05, 24, 1, false, -1.05, 2.1); put(s, m, B.Head, cx, y0 + r * 0.06, cz + rz * 0.42, 0.16, 0, 0, [0.92, 1, 1.12]); put(new T.SphereGeometry(r * 0.07, 10, 8), m, B.Head, cx, y0 + r * 0.95, cz - r * 0.04); schnitt = y0 + r * 0.05;
    } else if (look.hat === 'band') {
      const m = am(farbe || 0xff3d6e, 0.8); m.side = T.DoubleSide; put(L([[1.09, -0.02], [1.13, 0.04], [1.13, 0.24], [1.08, 0.3]]), m, B.Head, cx, y0 + r * 0.02, cz, -0.14, 0, 0, [1.01, 1, sz * 1.02]); for (const s of [-1, 1]) put(new T.BoxGeometry(r * 0.14, r * 0.7, r * 0.04), m, B.Head, cx + s * r * 0.12, y0 - r * 0.2, cz - rz * 1.12, -0.25, 0, s * 0.22);
    } else if (look.hat === 'kopftuch') {
      const m = am(farbe || 0x2a8cff, 0.85); m.side = T.DoubleSide; put(L([[1.13, -0.08], [1.14, 0.1], [1.08, 0.46], [0.84, 0.74], [0.45, 0.88], [0, 0.92]]), m, B.Head, cx, y0, cz - r * 0.03, -0.2, 0, 0, [1, 1, sz]); for (const s of [-1, 1]) put(new T.ConeGeometry(r * 0.2, r * 0.75, 12), m, B.Head, cx + s * r * 0.2, y0 - r * 0.42, cz - rz * 1.12, 0.2, 0, s * 0.3, [1, 1, 0.35]); schnitt = y0 + r * 0.02;
    } else if (look.hat === 'krone') {
      const g = am(0xffc233, 0.22, 1); g.side = T.DoubleSide; put(L([[0.86, 0], [0.9, 0.02], [0.92, 0.34], [0.9, 0.36]]), g, B.Head, cx, top - r * 0.28, cz, -0.06, 0, 0, [1, 1, sz]); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; put(new T.ConeGeometry(r * 0.13, r * 0.36, 10), g, B.Head, cx + Math.cos(a) * r * 0.9, top + r * 0.2, cz + Math.sin(a) * rz * 0.9); put(new T.SphereGeometry(r * 0.065, 12, 8), i % 2 ? am(0xd01c34, 0.12) : am(0x1a9a5a, 0.12), B.Head, cx + Math.cos(a) * r * 0.94, top - r * 0.08, cz + Math.sin(a) * rz * 0.94); }
    } else if (look.hat === 'blumen') {
      const FC = [0xff4fa0, 0xffd23a, 0xffffff, 0xff7a2e, farbe || 0xb06aff], pg = new T.SphereGeometry(r * 0.12, 10, 7); put(new T.TorusGeometry(r * 1.08, r * 0.07, 8, 40), am(0x2f6a2a), B.Head, cx, y0 + r * 0.22, cz, Math.PI / 2, 0, 0, [1, sz, 1]);
      for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, x = cx + Math.cos(a) * r * 1.12, z = cz + Math.sin(a) * rz * 1.12, y = y0 + r * (0.22 + (i % 3 - 1) * 0.06); for (let k = 0; k < 5; k++) { const b = k / 5 * 6.283; put(pg, am(FC[i % 5], 0.7), B.Head, x - Math.sin(a) * Math.cos(b) * r * 0.12, y + Math.sin(b) * r * 0.12, z + Math.cos(a) * Math.cos(b) * r * 0.12, 0, -a, 0, [0.35, 1, 1]); } put(pg, am(0xffc020), B.Head, x, y, z, 0, 0, 0, [0.55, 0.55, 0.55]); }
    }
    if (schnitt !== null) { inst.updateMatrixWorld(true); inst.traverse(o => { if (o.isSkinnedMesh && /Hair|Waves|Buzz/.test(o.material.name)) haarSchnitt(o, schnitt); }); }
    if (look.scarf) { const m = am(look.scarf, 0.8), ny = lo.y - r * 0.32; put(new T.TorusGeometry(r * 0.78, r * 0.2, 12, 40), m, B.Neck, cx, ny, cz - r * 0.1, Math.PI / 2 - 0.25, 0, 0, [1, sz * 0.95, 1]); put(new T.ConeGeometry(r * 0.42, r * 0.8, 4), m, B.Neck, cx, ny - r * 0.45, cz + rz * 0.72, Math.PI - 0.3, Math.PI / 4, 0, [1, 1, 0.4]); }
    if (look.glasses) { const g = am(0x0c0e12, 0.12), gy = lo.y + H * 0.56, gz = hi.z - r * 0.16; for (const s of [-1, 1]) { put(new T.SphereGeometry(r * 0.27, 18, 12), g, B.Head, cx + s * r * 0.37, gy, gz, 0.08, s * 0.16, 0, [1, 0.74, 0.16]); put(new T.BoxGeometry(r * 0.04, r * 0.05, r * 1.15), g, B.Head, cx + s * r * 0.9, gy + r * 0.06, gz - r * 0.66, 0, s * 0.1); } put(new T.BoxGeometry(r * 0.2, r * 0.05, r * 0.05), g, B.Head, cx, gy + r * 0.06, gz + r * 0.03); }
  }
  const mikro = (look) => { const g = new T.Group(), s = 0.066, b = new T.Mesh(new T.CylinderGeometry(s * 0.27, s * 0.19, s * 2.5, 16), am(0x14161a, 0.35, 0.4)); b.position.y = s * 0.55; const h = new T.Mesh(new T.SphereGeometry(s * 0.46, 20, 14), am(0x3a3d42, 0.5, 0.8)); h.position.y = s * 2.05; const f = new T.Mesh(new T.CylinderGeometry(s * 0.56, s * 0.5, s * 0.72, 4), am(look.micColor || 0xffb000, 0.4)); f.position.y = s * 1.2; g.add(b, h, f); g.traverse(o => { o.castShadow = true; }); return g; };

  // Hilfen für die Haltung: Knochen in Weltachsen drehen, Zwei-Knochen-IK (Arm/Bein)
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _e = new T.Vector3(), _f = new T.Vector3(), _g = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _q4 = new T.Quaternion();
  const LIMB = [['r', 'RightArm', 'RightForeArm', 'RightHand', 0], ['l', 'LeftArm', 'LeftForeArm', 'LeftHand', 0], ['fr', 'RightUpLeg', 'RightLeg', 'RightFoot', 1], ['fl', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 1]];
  function worldRot(b, dq) { b.parent.getWorldQuaternion(_q3); b.getWorldQuaternion(_q4); _q4.premultiply(dq); b.quaternion.copy(_q3.invert()).multiply(_q4); b.updateMatrixWorld(true); }
  function solve(fig, U, L, E, target, w, leg, side) {
    if (!U || !L || !E) return;
    const a = U.getWorldPosition(_a), b = L.getWorldPosition(_b), c = E.getWorldPosition(_c), t = _d.lerpVectors(c, target, w);
    const l1 = a.distanceTo(b), l2 = b.distanceTo(c), dir = _e.subVectors(t, a); let d = dir.length(); const mx = (l1 + l2) * 0.995; if (d > mx) { d = mx; } dir.normalize(); t.copy(a).addScaledVector(dir, d);
    // Ellbogen nach unten-außen, Knie nach vorn
    fig.root.getWorldQuaternion(_q); const pole = _f.set(leg ? side * 0.25 : side * 0.55, leg ? 0.1 : -0.8, leg ? 1 : -0.25).applyQuaternion(_q); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const ca = UL.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), el = _g.copy(a).addScaledVector(dir, l1 * ca).addScaledVector(pole, l1 * Math.sqrt(1 - ca * ca));
    _q2.setFromUnitVectors(b.sub(a).normalize(), el.sub(a).normalize()); worldRot(U, _q2);
    L.getWorldPosition(_b); E.getWorldPosition(_c); _q2.setFromUnitVectors(_c.sub(_b).normalize(), _f.subVectors(t, _b).normalize()); worldRot(L, _q2);
  }

  // Rechte Hand mit Arm aus dem Figurenmodell (für Prüfungen in Ich-Sicht): Ursprung in der Handfläche, Finger nach -Z, Handrücken oben; curl(0..1) schließt die Finger
  A.arm = (look = {}) => {
    const g = new T.Group(); let id = neu(look.rb); if (!src[id]) id = Object.keys(src)[0]; const s = src[id]; g.userData.curl = () => { }; if (!s) return g;
    const inst = T.skelettKopie(s.scene), B = {}, dreh = new T.Group(); g.add(dreh); dreh.add(inst);
    inst.traverse(o => { if (o.isBone) B[o.name] = o; }); const eigen = (UL.D.RB_PLAYER || []).some(p => p[0] === id);
    inst.traverse(o => {
      if (!o.isSkinnedMesh) return; const g0 = o.geometry, nm = o.skeleton.bones.map(b => /^Right(Arm|ForeArm|Hand)/.test(b.name)), J = g0.attributes.skinIndex, W = g0.attributes.skinWeight, n = J.count, ja = new Uint8Array(n);
      for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (nm[J.getComponent(i, k)]) w += W.getComponent(i, k); ja[i] = w > 0.6 ? 1 : 0; }
      const ix = g0.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) if (ja[ix[i]] && ja[ix[i + 1]] && ja[ix[i + 2]]) keep.push(ix[i], ix[i + 1], ix[i + 2]);
      if (!keep.length) { o.visible = false; return; }
      const g2 = new T.BufferGeometry(); for (const x in g0.attributes) g2.setAttribute(x, g0.attributes[x]); g2.setIndex(keep); g2.userData.keep = true; o.geometry = g2; o.morphTargetInfluences = undefined; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      if (eigen && look.shirt && /uniform shirt|chest pockets|Epaulettes/i.test(o.material.name)) o.material = stoff(o.material, look.shirt);
      if (/shirt|jacket|blazer|sweater|suit|hoodie|top/i.test(o.material.name)) { o.material = o.material.clone(); o.material.side = T.DoubleSide; }
    });
    inst.scale.setScalar(1.75 / Math.max(0.01, s.box.max.y - s.box.min.y)); g.updateMatrixWorld(true);
    const P = n => B[n].getWorldPosition(new T.Vector3()), achsen = () => { const h = P('RightHand'), f = P('RightHandMiddle1').sub(h).normalize(), sd = P('RightHandPinky1').sub(P('RightHandIndex1')); sd.addScaledVector(f, -sd.dot(f)).normalize(); return { f, sd, up: new T.Vector3().crossVectors(sd, f).normalize() }; };
    // Handgelenk abknicken, damit der Arm schräg nach oben zur Kamera zeigt
    let a = achsen(); worldRot(B.RightHand, new T.Quaternion().setFromAxisAngle(a.sd, -0.75)); g.updateMatrixWorld(true); a = achsen();
    dreh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a.sd, a.up, a.f.clone().negate())).invert(); g.updateMatrixWorld(true);
    const m = P('RightHandMiddle1').lerp(P('RightHand'), 0.35); dreh.position.sub(m); g.updateMatrixWorld(true);
    const rest = [], X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), q = new T.Quaternion();
    for (const [f, ax] of [['Index', X], ['Middle', X], ['Ring', X], ['Pinky', X], ['Thumb', Y]]) for (let i = 1; i <= 3; i++) { const b = B['RightHand' + f + i]; if (b) rest.push({ b, q: b.quaternion.clone(), a: ax.clone().applyQuaternion(b.getWorldQuaternion(q).clone().invert()), w: f === 'Thumb' ? [0.1, 0.35, 0.3][i - 1] : [0.95, 1.15, 0.7][i - 1], r: f === 'Thumb' ? 0 : 0.1 }); }
    g.userData.curl = c => { for (const r of rest) r.b.quaternion.copy(r.q).multiply(q.setFromAxisAngle(r.a, -r.r - c * r.w)); };
    g.userData.curl(0); return g;
  };

  A.Figure = class {
    constructor(look = {}, opts = {}) {
      this.look = Object.assign({}, look); this.height = opts.height || 1.75;
      this.root = new T.Group(); this.root.name = 'fig';
      this.mixer = null; this.cur = null; this.base = 'idle'; this.one = null; this.oneT = 0; this.ready = false; this.bones = {}; this.akt = {};
      let id = neu(this.look.rb); if (!id || !(A.RB || []).includes(id)) id = ((UL.D && UL.D.RB_PLAYER) || [['anna']])[0][0]; this.id = id;
      if (src[id] && A.ready) this.build(src[id]);
      else if (!fehlt[id]) (warten[id] = warten[id] || []).push(this);   // lädt noch: erscheint, sobald das Modell da ist
      else { const e = Object.values(src)[0]; if (e && A.ready) this.build(e); }
    }
    build(s) {
      const inst = T.skelettKopie(s.scene), B = this.bones, L = this.look; this.src = s; this.morph = [];
      inst.traverse(o => { if (o.isBone) B[o.name] = o; }); B.head = B.Head; B.handr = B.RightHand; B.handl = B.LeftHand; B['handslot.r'] = B.handr; B['handslot.l'] = B.handl;
      if (BART[this.id] && UL.R.quality() !== 'low') bart(inst, BART[this.id][0], UL.R.quality() === 'high' ? 9 : 5, new T.Color(BART[this.id][1]));
      const eigen = (UL.D.RB_PLAYER || []).some(p => p[0] === this.id);
      inst.traverse(o => {
        if (!o.isMesh) return; o.castShadow = o.name !== 'bart'; o.receiveShadow = true; o.frustumCulled = false;
        if (eigen && L.shirt && /uniform shirt|chest pockets|Epaulettes/i.test(o.material.name)) o.material = stoff(o.material, L.shirt);
        if (/^Tank top$/.test(o.material.name)) o.material = stoff(o.material, 0x5c6636);   // Trägershirt in Lager-Oliv, damit es sich klar von der Haut abhebt
        if (o.morphTargetDictionary) this.morph.push(o);
      });
      inst.updateMatrixWorld(true); gear(inst, L, s.headBox, B);
      const b = s.box, k = this.height / Math.max(0.01, b.max.y - b.min.y); this.k = k;
      inst.scale.setScalar(k); inst.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, 0);
      this.inst = inst; this.rb = true; this.root.add(inst); if (L.mic) { this.mic = mikro(L); this.root.add(this.mic); }
      if (L.cards) { const c = new T.Mesh(new T.BoxGeometry(0.105, 0.15, 0.006), am(0xf4ead0, 0.8)); c.position.set(0, 0.09, 0.035); c.rotation.set(0.3, 0, 0); B.LeftHand.add(c); c.scale.setScalar(1 / Math.max(1e-3, B.LeftHand.getWorldScale(new T.Vector3()).x / (this.root.getWorldScale(new T.Vector3()).x || 1))); c.position.multiplyScalar(c.scale.x); }
      this.initPose();
      this.toes = [B.LeftToeBase, B.RightToeBase].filter(Boolean); { const r0 = this.root, sv = r0.matrix.clone(), sw = r0.matrixWorld.clone(); r0.matrixWorld.identity(); inst.updateMatrixWorld(true); inst.children.forEach(c => c.updateMatrixWorld(true)); this.toeBind = Math.min(...this.toes.map(t => t.matrixWorld.elements[13])); r0.matrix.copy(sv); r0.matrixWorld.copy(sw); this.instY = inst.position.y; this.lift = 0; }
      this.mixer = new T.AnimationMixer(inst); this.mocap = true; this.ready = true;
      const base = this.base; this.base = null; this.set(base || 'idle', 0); this.mixer.update(Math.random() * 2);
    }
    act(name) { const n = CLIP[name] || name; if (this.akt[n] !== undefined) return this.akt[n]; const c = this.src && clipFuer(this.src, n); return this.akt[n] = c ? this.mixer.clipAction(c) : null; }
    set(name, fade = 0.25) { this.base = name; if (this.one || !this.ready) return; this._go(name, fade, true); }
    _go(name, fade, loop) {
      const a = this.act(name); if (!a) return; if (a === this.cur && loop) return;
      a.reset(); a.setLoop(loop ? T.LoopRepeat : T.LoopOnce, Infinity); a.clampWhenFinished = !loop; a.enabled = true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(1);
      if (this.cur && this.cur !== a) a.crossFadeFrom(this.cur, fade, false); a.play(); this.cur = a;
    }
    // einmalige Bewegung, danach zurück (hold = in letzter Pose bleiben)
    play(name, { hold = false, speed = 1 } = {}) {
      if (!this.ready) return 1; const a = this.act(name); if (!a) return 0;
      this.one = name; this._go(name, 0.2, false); a.setEffectiveTimeScale(speed);
      const dur = Math.min(a.getClip().duration, DAUER[name] || Infinity); this.oneT = hold ? Infinity : dur / speed - 0.2; return dur / speed;
    }
    release() { if (this.one) { this.one = null; const b = this.base; this._go(b, 0.3, true); } }
    move(speed) {   // m/s → Bewegung
      if (this.one || !this.ready) return;
      if (this.swim) { const want = speed > 0.2 ? 'schwimm' : 'tret'; if (want !== this.base) this.set(want, 0.35); if (this.cur && want === 'schwimm') this.cur.setEffectiveTimeScale(UL.clamp(0.55 + speed * 0.2, 0.6, 1.25)); return; }
      const want = speed > 2.6 ? 'run' : speed > 0.25 ? 'walk' : (this.base === 'walk' || this.base === 'run' ? 'idle' : this.base);
      if (want !== this.base) this.set(want, 0.22);
      if (this.cur && (want === 'walk' || want === 'run')) this.cur.setEffectiveTimeScale(want === 'run' ? UL.clamp(speed / 3.8, 0.7, 1.4) : UL.clamp(speed / 1.35, 0.6, 1.6));
    }
    update(dt) {
      if (!this.mixer) return;
      if (this.one && this.oneT !== Infinity) { this.oneT -= dt; if (this.oneT <= 0) this.release(); }
      // Blick und Armhaltung liegen über der Bewegung: vor jedem Bild zurücknehmen, sonst addieren sie sich bei stillstehenden Knochen auf
      const mk = this.merk || (this.merk = ['Neck', 'Head', 'Jaw', 'Spine2', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightUpLeg', 'RightLeg', 'LeftUpLeg', 'LeftLeg'].map(n => this.bones[n]).filter(Boolean).map(b => ({ b, q: b.quaternion.clone() })));
      for (const m of mk) m.b.quaternion.copy(m.q); this.mixer.update(dt); for (const m of mk) m.q.copy(m.b.quaternion); this.ground(dt); this.pose(dt);
    }
    ground(dt) {
      if (!this.toes.length || !this.root.parent) return;   // Füße nie im Boden (Messung vom letzten Bild, ohne Zusatzkosten)
      const e = this.root.matrixWorld.elements, sy = Math.hypot(e[4], e[5], e[6]) || 1;
      if (this.swim || this.base === 'sit' || /schwimm|tret|brust|schlaf|lieg|kletter|haeng|fall|schirm|fahr|paddel/.test(this.base) || e[5] / sy < 0.9) { this.lift = 0; this.inst.position.y = this.instY - (this.base === 'sit' && !this.one ? 0.02 : 0); return; }
      let mn = Infinity; for (const t of this.toes) mn = Math.min(mn, (t.matrixWorld.elements[13] - e[13]) / sy);
      if (isFinite(mn)) { const raw = mn - this.lift, want = Math.max(0, this.toeBind - raw); this.lift += (want - this.lift) * Math.min(1, dt * 12); this.inst.position.y = this.instY + this.lift; }
    }
    // ---------- Haltung über der Bewegung: Hände/Füße zu einem Ziel (IK), Blick, Mimik, Blinzeln ----------
    initPose() { this.ik = {}; this.talkT = 0; this.blinkT = 1 + Math.random() * 4; this.gazeY = this.gazeP = 0; this.jawA = 0; this.scream = this.scream || 0; this.mim = {}; this.ziel = {}; this.laune = 0; }
    // Mimik: laune -1 (traurig, genervt) … 1 (froh); Prüfungen und Camp setzen sie, Schrei/Sprechen kommen dazu
    stimmung(k) { this.laune = UL.clamp(k, -1, 1); return this; }
    // side: 'r' | 'l' (Hände) oder 'fr' | 'fl' (Füße); target: Vector3 in Weltkoordinaten oder Funktion(v); null = loslassen
    reach(side, target, k = 9) { if (!this.ik) return this; const o = this.ik[side] = this.ik[side] || { w: 0, v: new T.Vector3() }; o.t = target || null; o.k = k; return this; }
    lookAt(target) { this.gaze = target || null; return this; }
    talk(sec) { this.talkT = Math.max(this.talkT || 0, sec); }
    gesicht(dt) {
      const Z = this.ziel, sp = UL.talkNow && UL.talkNow(this.tag); if (sp) this.talkT = Math.max(this.talkT, 0.12); if (this.talkT > 0) this.talkT -= dt; this.mt = (this.mt || Math.random() * 9) + dt;
      const red = this.talkT > 0 ? Math.max(0, 0.42 + 0.58 * Math.sin(this.mt * 17) * Math.sin(this.mt * 6.3 + 1)) : 0, sch = this.scream > 0 ? 1 : 0; if (this.scream > 0) this.scream -= dt;
      const froh = Math.max(0, this.laune) + (/cheer|lach|tanz|daumen/.test(this.one || this.base) ? 0.8 : 0), trueb = Math.max(0, -this.laune) + (/block|wein|hit|faint/.test(this.one || '') ? 0.8 : 0);
      Z.jawOpen = sch ? 0.95 : red * 0.42 + (froh > 0.7 ? 0.12 : 0); Z.mouthFunnel = sch ? 0.25 : red * 0.35 * (0.5 + 0.5 * Math.sin(this.mt * 4.1)); Z.mouthSmile = sch ? 0 : Math.min(1, 0.1 + froh * 0.8); Z.mouthFrown = Math.min(1, trueb * 0.8); Z.browInnerUp = Math.min(1, sch * 0.9 + trueb * 0.5 + froh * 0.2 + red * 0.15); Z.browDownLeft = Z.browDownRight = this.wut || 0; Z.eyeWideLeft = Z.eyeWideRight = sch * 0.9;
      this.blinkT -= dt; const bl = this.blinkT < 0.14 ? 1 : 0; if (this.blinkT < 0) this.blinkT = 1.8 + Math.random() * 4; Z.eyeBlinkLeft = Z.eyeBlinkRight = Math.max(bl, this.base === 'schlaf' ? 1 : 0, froh > 0.8 ? 0.25 : 0);
      for (const k in Z) { const v = this.mim[k] = UL.damp(this.mim[k] || 0, Z[k], /Blink/.test(k) ? 40 : 18, dt); for (const o of this.morph) { const i = o.morphTargetDictionary[k]; if (i !== undefined) o.morphTargetInfluences[i] = v; } }
      if (this.bones.Jaw && this.mim.jawOpen > 0.02 && !this.morph.length) this.bones.Jaw.rotateX(this.mim.jawOpen * 0.2);
    }
    pose(dt) {
      const B = this.bones, ik = this.ik; if (!ik) return; this.gesicht(dt);
      const act = ik.r || ik.l || ik.fr || ik.fl || this.mic || this.gaze || Math.abs(this.gazeY) > 0.01; if (!act) return;
      this.root.updateWorldMatrix(true, true);
      // Blick: Hals und Kopf drehen sich zum Ziel (höchstens so weit, wie ein Mensch kann)
      if (this.gaze || Math.abs(this.gazeY) + Math.abs(this.gazeP) > 0.01) {
        let wy = 0, wp = 0;
        if (this.gaze) { const t = typeof this.gaze === 'function' ? this.gaze(_a) || _a : _a.copy(this.gaze); B.head.getWorldPosition(_b); t.sub(_b); this.root.getWorldQuaternion(_q).invert(); t.applyQuaternion(_q); wy = Math.atan2(t.x, t.z); if (Math.abs(wy) > 2.2) wy = 0; wy = UL.clamp(wy, -1.05, 1.05); wp = UL.clamp(-Math.atan2(t.y, Math.hypot(t.x, t.z)), -0.5, 0.6); }
        this.gazeY = UL.damp(this.gazeY, wy, 5, dt); this.gazeP = UL.damp(this.gazeP, wp, 5, dt);
        this.root.getWorldQuaternion(_q); const up = _c.set(0, 1, 0).applyQuaternion(_q), rt = _d.set(1, 0, 0).applyQuaternion(_q);
        for (const [b, k] of [[B.Neck, 0.4], [B.head, 0.6]]) { if (!b) continue; _q2.setFromAxisAngle(up, this.gazeY * k); worldRot(b, _q2); _q2.setFromAxisAngle(rt, this.gazeP * k); worldRot(b, _q2); }
      }
      // Moderatoren halten das Mikrofon: beim Sprechen am Mund, sonst vor der Brust
      if (this.mic && !(ik.r && ik.r.t && !ik.r.mic)) {
        const o = ik.r = ik.r || { w: 1, v: new T.Vector3(), mic: true }; o.mic = true; o.k = 7; o.t = o.t || new T.Vector3();
        this.micUp = UL.damp(this.micUp || 0, this.talkT > 0 ? 1 : 0, 6, dt); const h = this.height;
        o.t.set(-0.06 * h + 0.03, h * UL.lerp(0.63, 0.735, this.micUp), h * UL.lerp(0.17, 0.15, this.micUp)); this.root.localToWorld(o.t); if (this.one && this.one !== 'interact' && this.one !== 'use' && this.one !== 'idle2') o.t = null;
      }
      for (const [s, up, lo, en, leg] of LIMB) {
        const o = ik[s]; if (!o) continue; o.w = UL.damp(o.w, o.t ? 1 : 0, o.k || 9, dt); if (o.t) { typeof o.t === 'function' ? o.t(o.v) : o.v.copy(o.t); } if (o.w < 0.01) continue;
        solve(this, B[up], B[lo], B[en], o.v, o.w, leg, s === 'r' || s === 'fr' ? -1 : 1);
      }
      if (this.mic) {   // Mikrofon liegt in der Faust und zeigt zum Mund
        const H = B.handr, F = B.RightHandMiddle2 || H; H.updateWorldMatrix(true, true); H.getWorldPosition(_a); F.getWorldPosition(_b); _a.lerp(_b, 0.75);
        B.head.getWorldPosition(_c); this.root.getWorldQuaternion(_q); _c.y += this.height * 0.03; _c.add(_d.set(0, 0, this.height * 0.085).applyQuaternion(_q)); _c.sub(_a).normalize();
        this.mic.position.copy(this.root.worldToLocal(_a)); _q2.setFromUnitVectors(_d.set(0, 1, 0), _c); this.mic.quaternion.copy(_q.invert()).multiply(_q2);
      }
    }
    // Schmutz: Schlamm, Schleim oder Nässe legt sich fleckig auf Haut und Kleidung (0 bis 1)
    dreck(k, farbe = 0x3a2a18, glanz = 0.35) {
      if (!this.ready) return; if (!this.dU) { this.dU = { dk: { value: 0 }, df: { value: new T.Color() }, dg: { value: 0.4 } }; const U = this.dU, neuM = new Map();
        this.inst.traverse(o => { if (!o.isMesh || /Eye|Teeth|Mouth/.test(o.material.name)) return; const m0 = o.material; if (!neuM.has(m0)) { const m = m0.clone(), alt = m0.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (alt) alt.call(m0, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 dP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n dP = position;');
            sh.fragmentShader = 'uniform float dk, dg; uniform vec3 df; varying vec3 dP; float dA; float dh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);} float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { vec3 q = dP * DSC; float n = dn(q*9.)*.5+dn(q*23.)*.32+dn(q*61.)*.18; dA = smoothstep(1.02-dk*.95, 1.12-dk*.95, n+.12); diffuseColor.rgb = mix(diffuseColor.rgb*(1.-.35*dk), df*(.7+.6*n), dA*.93); }').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, dg, max(dA, dk*.3));').replace(/DSC/g, (this.dSc || (this.dSc = (() => { const p = o.geometry; p.computeBoundingBox(); const y = p.boundingBox.getSize(new T.Vector3()); return (1.5 / Math.max(y.x, y.y, y.z)).toFixed(5); })()))); }; m.customProgramCacheKey = () => 'dreck' + (m0.customProgramCacheKey ? m0.customProgramCacheKey() : '') + this.dSc; neuM.set(m0, m); } o.material = neuM.get(m0); }); }
      this.dU.dk.value = UL.clamp(k, 0, 1); this.dU.df.value.set(farbe); this.dU.dg.value = glanz; this.dreckK = k;
    }
    bonePos(name, out = new T.Vector3()) { const b = this.bones[name]; if (b) b.getWorldPosition(out); else this.root.getWorldPosition(out); return out; }
    headPos(out) { return this.bonePos('head', out).add(new T.Vector3(0, this.height * 0.12, 0)); }
    dispose() { if (this.dead) return; this.dead = true; if (this.root.parent) this.root.parent.remove(this.root); if (this.mixer) this.mixer.stopAllAction(); }
  };

  // ---------- Tiere: siehe tiere.js (A.Animal) ----------

  // ---------- Laden ----------
  A.loadAll = async (onProgress) => {
    A.RB = (UL.D && UL.D.RB_ALL) || [];
    const base = (UL.base || '') + 'models/', L = base + 'leute/';
    const list = [['ph', base + 'ph.glb'], ['mv:m', L + 'moves-m.glb'], ['mv:f', L + 'moves-f.glb']].concat(A.RB_CORE().map(id => ['rb:' + id, L + id + '.glb']));
    let done = 0;
    const take = ([k, url]) => A.load(url).then(g => {
      done++; onProgress && onProgress(done / list.length);
      if (k === 'ph') {
        const sc = g.scene; sc.updateMatrixWorld(true);
        for (const c of sc.children.slice()) { if (!/^p:?/.test(c.name)) continue; c.position.set(0, 0, 0); c.updateMatrixWorld(true); c.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; const m = o.material; m.metalness = 0; m.roughness = Math.max(0.6, m.roughness); if (m.alphaTest || m.transparent) { m.transparent = false; m.alphaTest = 0.4; m.side = T.DoubleSide; } } }); c.userData.box = partBox(c); parts[c.name.replace(/^p:?/, '')] = c; }
      } else if (k.startsWith('mv:')) {
        const M = moves[k.slice(3)] = {}; let h = 1; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.name === 'Hips') h = o.position.length() || 1; });
        for (const c of g.animations) { c.hueft = h; M[c.name] = c; }
      } else { take2(k.slice(3), g); }
    }).catch(e => { done++; console.warn('Modell fehlt', url, e); if (k.startsWith('rb:')) { fehlt[k.slice(3)] = true; los(k.slice(3)); } });
    const take2 = (id, g) => {
      g.scene.updateMatrixWorld(true); const box = new T.Box3(), haut = new T.Box3(), kopf = new T.Box3(); let hips = null, hd = null;
      g.scene.traverse(o => { if (o.name === 'Hips') hips = o; if (o.name === 'Head') hd = o; if (o.isMesh && !/Hat|Cap/.test(o.material.name)) skinnedBox(o, box); if (o.isMesh) { const m = o.material; if (m.transparent) { m.transparent = false; m.alphaTest = m.alphaTest || 0.35; m.alphaToCoverage = false; } if (/Eyelash|Eyebrow|Skin details/.test(m.name)) { m.transparent = true; m.alphaTest = 0.02; m.depthWrite = false; } if (/Hair|Waves|Buzz/.test(m.name)) { m.side = T.DoubleSide; m.roughness = Math.max(0.45, Math.min(m.roughness, 0.7)); m.envMapIntensity = 0.7; } if (m.name === 'Skin') m.roughness = Math.max(0.5, m.roughness * 0.9); if (m.name === 'Eyes') m.roughness = 0.08; } });
      const hy = hd.getWorldPosition(new T.Vector3()).y; g.scene.traverse(o => { if (o.isMesh && o.material.name === 'Skin') skinnedBox(o, haut, hy + 0.015, kopf); });
      src[id] = { scene: g.scene, box, headBox: kopf, clips: {}, fem: FRAU.has(id), hueft: hips.position.length() }; los(id);
    };
    const los = id => { const l = warten[id]; if (!l || !A.ready) return; delete warten[id]; const s = src[id] || Object.values(src)[0]; l.forEach(f => { if (!f.ready && !f.dead && s) f.build(s); }); };
    await Promise.all(list.map(take));
    if (UL.Flora) UL.Flora.install(A); if (UL.Requisiten) UL.Requisiten.install(A);
    A.ready = true; Object.keys(warten).forEach(los);
    // übrige Figuren im Hintergrund nachladen
    const rest = A.RB.filter(id => !src[id]);
    A.rbAll = Promise.all(rest.map(id => take(['rb:' + id, L + id + '.glb']))).then(() => { A.rbAll = null; });
  };
  // zuerst laden: Moderatoren, Crew und die eigene Figur
  A.RB_CORE = () => { const D = UL.D, me = UL.store.get('me', null); return [...new Set([D.HOSTS[0].look.rb, D.HOSTS[1].look.rb, D.DOC.look.rb, D.RANGER.look.rb, me && me.look && me.look.rb].filter(Boolean).map(neu))].filter(id => A.RB.includes(id)); };
})();
