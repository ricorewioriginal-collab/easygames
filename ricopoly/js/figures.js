/*! RicoPoly 3D – Spielfiguren der RicoReWi Edition: Rico, Zotik und Figuren aus den easygames als Sammelfiguren aus Metall auf rundem Sockel.
 * Modelle: assets/*.glb (Rico, Zotik, Taschi) und die gemeinsamen easygames-Figuren (../figuren/roster.js + model.js).
 * Hängt sich in RicoChars ein und hat dieselbe Schnittstelle wie die Figuren in characters.js (play, update, dispose, group, def, look). */
(function (root) {
  'use strict';
  var T = root.THREE, C = root.RicoChars, EC = root.ECModel, ROSTER = root.EC_ROSTER || [];
  if (!T || !C) return;

  // glb: eigenes Modell · ec: Kennung im gemeinsamen Figuren-Verzeichnis · h: Höhe über dem Sockel
  var LIST = [
    { id: 'rico', glb: 'rico', de: 'Rico', en: 'Rico', c1: '#2fd3a6', c2: '#8645e0', h: 1.0, yaw: 0 },
    { id: 'zotik', glb: 'zotik', de: 'Zotik', en: 'Zotik', c1: '#1b2350', c2: '#ff8a2b', h: 0.98, yaw: 0, clips: { idle: 'Idle', walk: 'Walk', run: 'Run', wave: 'Hello' } },
    { id: 'taschi', glb: 'taschi', de: 'Taschi', en: 'Taschi', c1: '#26406e', c2: '#7af0ff', h: 0.82, yaw: 0, clips: { idle: '|Idle', walk: '|Walk', run: '|Run', wave: '|Wave' } },
    { id: 'einhorn', ec: 'hs-einhorn', de: 'Einhorn', en: 'Unicorn', c1: '#ff80ab', c2: '#ffd54f', h: 0.98 },
    { id: 'panda', ec: 'hs-panda', de: 'Panda', en: 'Panda', c1: '#2f7d4a', c2: '#9be37a', h: 0.94 },
    { id: 'pingu', ec: 'hs-pingu', de: 'Pingu', en: 'Pingu', c1: '#2b5fd9', c2: '#9bf6ff', h: 0.82 },
    { id: 'hoppel', ec: 'kart-hoppel', de: 'Hoppel', en: 'Hoppel', c1: '#d6489b', c2: '#ffffff', h: 1.0 },
    { id: 'auraflamme', ec: 'ta-auraflamme', de: 'Auraflamme', en: 'Aura Flame', c1: '#a3221d', c2: '#ffcc80', h: 0.98 },
    { id: 'rauschi', ec: 'rm-rauschi', de: 'Rauschi', en: 'Rauschi', c1: '#20242e', c2: '#ff5252', h: 0.78 },
    { id: 'toni', ec: 'sumo-toni', de: 'Toni Tornado', en: 'Toni Tornado', c1: '#ff5a4e', c2: '#ffd166', h: 1.0 },
    { id: 'robo', ec: 'hs-robo', de: 'Robo', en: 'Robo', c1: '#33465c', c2: '#00e5ff', h: 0.98 },
    { id: 'zorp', ec: 'kart-zorp', de: 'Zorp', en: 'Zorp', c1: '#4b2c8a', c2: '#9be37a', h: 0.98 },
    { id: 'gurke', ec: 'ulk-gurke', de: 'Box-Gurke', en: 'Boxing Pickle', c1: '#2e7d32', c2: '#e53935', h: 1.0 },
    { id: 'fuchs', ec: 'hs-fuchs', de: 'Flinker Fuchs', en: 'Quick Fox', c1: '#7a3b12', c2: '#ffb066', h: 0.96 }
  ].filter(function (d) { return d.glb || (EC && ROSTER.some(function (r) { return r.id === d.ec; })); });
  var BASE = 'assets/', FINISH = ['color', 'silver', 'gold'], BH = 0.13;   // BH = Sockelhöhe
  LIST.forEach(function (d) { d.kind = 'mini'; d.group = 'rrw'; d.skin = d.c1; d.hair = d.c2; C.BY[d.id] = d; });
  C.LIST.unshift.apply(C.LIST, LIST);
  if (EC) EC.setup({ low: true });

  function lin(c) { return new T.Color(c).convertSRGBToLinear(); }
  // ---------- Metall-Oberflächen (je Farbe/Textur und Ausführung nur ein Material) ----------
  var MC = {};
  function metal(key, src, fin) {
    var k = key + '|' + fin; if (MC[k]) return MC[k];
    var m = new T.MeshStandardMaterial({ color: src.color ? src.color.clone() : new T.Color(0xffffff), map: src.map || null, metalness: fin ? 0.95 : 0.35, roughness: fin ? 0.28 : 0.36, skinning: !!src.skinning, vertexColors: !!src.vertexColors, side: src.side == null ? T.FrontSide : src.side, transparent: false, alphaTest: src.transparent || src.alphaTest ? 0.4 : 0 });
    if (src.normalMap) { m.normalMap = src.normalMap; if (src.normalScale) m.normalScale.copy(src.normalScale); }
    if (fin) {   // Zinn bzw. Gold: Farben werden zu Helligkeit, Zeichnung bleibt als Relief sichtbar
      m.onBeforeCompile = function (sh) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float rpG = dot(diffuseColor.rgb, vec3(.3,.59,.11));\n diffuseColor.rgb = ' + (fin === 1 ? 'vec3(.80,.83,.88)' : 'vec3(1.0,.70,.24)') + ' * (.16 + .84 * sqrt(rpG));');
      };
      m.customProgramCacheKey = function () { return 'rp' + fin; };
    }
    return (MC[k] = m);
  }

  // ---------- Sockel ----------
  var baseGeo = null, ringGeo = null, pawnGeo = null;
  function pedestal(L) {
    if (!baseGeo) {
      baseGeo = new T.LatheGeometry([[0, 0], [0.19, 0], [0.205, 0.012], [0.205, 0.04], [0.182, 0.06], [0.172, 0.085], [0.18, 0.105], [0.168, 0.125], [0, 0.13]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 36);
      ringGeo = new T.TorusGeometry(0.194, 0.01, 8, 40);
    }
    var g = new T.Group(), fin = L.outfit;
    var b = new T.Mesh(baseGeo, metal('b' + L.c1, { color: lin(L.c1) }, fin)); b.castShadow = b.receiveShadow = true; g.add(b);
    var r = new T.Mesh(ringGeo, metal('r' + L.c2, { color: lin(L.c2) }, fin)); r.rotation.x = Math.PI / 2; r.position.y = 0.05; g.add(r);
    return g;
  }
  function pawn(L) {   // Platzhalter, bis das Modell geladen ist
    if (!pawnGeo) pawnGeo = new T.LatheGeometry([[0, 0], [0.16, 0], [0.09, 0.18], [0.06, 0.42], [0.1, 0.46], [0.06, 0.5], [0.12, 0.6], [0.12, 0.68], [0.07, 0.76], [0, 0.78]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 24);
    var m = new T.Mesh(pawnGeo, metal('b' + L.c1, { color: lin(L.c1) }, L.outfit)); m.castShadow = true; return m;
  }

  // ---------- Modelle laden ----------
  var cache = {};
  function load(id, cb) {
    var c = cache[id];
    if (!c) {
      c = cache[id] = { cbs: [], g: null, bad: false };
      if (!T.GLTFLoader) c.bad = true;
      else new T.GLTFLoader().load(BASE + id + '.glb', function (g) { c.g = g; c.cbs.splice(0).forEach(function (f) { f(g); }); }, null, function () { c.bad = true; c.cbs.length = 0; delete cache[id]; });
    }
    if (c.g) cb(c.g); else if (!c.bad) c.cbs.push(cb);
  }
  function cloneSkinned(src) {   // wie SkeletonUtils.clone (nicht Teil des Bundles)
    var out = src.clone(true), a = [], b = [], map = new Map();
    src.traverse(function (o) { a.push(o); }); out.traverse(function (o) { b.push(o); });
    a.forEach(function (o, i) { map.set(o, b[i]); });
    a.forEach(function (o, i) { if (o.isSkinnedMesh) { var s = o.skeleton; b[i].skeleton = new T.Skeleton(s.bones.map(function (x) { return map.get(x); }), s.boneInverses); b[i].bindMatrix.copy(o.bindMatrix); b[i].bindMatrixInverse.copy(o.bindMatrixInverse); } });
    return out;
  }
  var GET = ['getX', 'getY', 'getZ', 'getW'];
  function bounds(obj) {   // Maße in der aktuellen Haltung
    obj.updateMatrixWorld(true); var bx = new T.Box3(), v = new T.Vector3(), q = new T.Vector3(), b0 = new T.Vector3(), mt = new T.Matrix4();
    var nz = function (a) { return a.normalized ? (a.array instanceof Int16Array ? 32767 : a.array instanceof Uint16Array ? 65535 : a.array instanceof Int8Array ? 127 : 255) : 1; };   // quantisierte Modelle: Rohwerte umrechnen
    obj.traverse(function (o) {
      if (!o.isMesh) return; var p = o.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 700));
      var k = nz(p), sk = o.isSkinnedMesh, si = sk && o.geometry.attributes.skinIndex, sw = sk && o.geometry.attributes.skinWeight, kw = sk && nz(sw);
      for (var i = 0; i < p.count; i += st) {
        v.fromBufferAttribute(p, i).divideScalar(k);
        if (sk) {
          b0.copy(v).applyMatrix4(o.bindMatrix); v.set(0, 0, 0);
          for (var j = 0; j < 4; j++) { var g4 = GET[j], wt = sw[g4](i) / kw; if (!wt) continue; var n = si[g4](i); mt.multiplyMatrices(o.skeleton.bones[n].matrixWorld, o.skeleton.boneInverses[n]); v.addScaledVector(q.copy(b0).applyMatrix4(mt), wt); }
          v.applyMatrix4(o.bindMatrixInverse);
        }
        v.applyMatrix4(o.matrixWorld); bx.expandByPoint(v);
      }
    });
    return bx;
  }
  function fit(obj, holder, h) {
    var gp = holder.parent; if (gp) gp.remove(holder); holder.position.set(0, 0, 0); holder.scale.setScalar(1); holder.updateMatrixWorld(true);   // unabhängig davon messen, wo die Figur gerade steht
    var b = bounds(obj), s = h / Math.max(0.001, b.max.y - b.min.y), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * s;
    if (w > 0.62) s *= 0.62 / w;
    holder.scale.setScalar(s); holder.position.set(-(b.min.x + b.max.x) / 2 * s, BH - b.min.y * s - 0.004, -(b.min.z + b.max.z) / 2 * s);
    if (gp) gp.add(holder);
  }
  // Rico hat keine Animationen: Arme aus der T-Haltung nach unten nehmen, lockerer Stand
  function poseRico(o) {
    var find = function (re) { var r = null; o.traverse(function (x) { if (!r && re.test(x.name)) r = x; }); return r; };
    o.updateMatrixWorld(true);
    [['L', 1], ['R', -1]].forEach(function (d) {
      var up = find(new RegExp('Bip01_?' + d[0] + '_?UpperArm$', 'i')), fo = find(new RegExp('Bip01_?' + d[0] + '_?Forearm$', 'i')), ha = find(new RegExp('Bip01_?' + d[0] + '_?Hand$', 'i'));
      if (!up || !fo || !ha) return;
      aim(up, fo, new T.Vector3(d[1] * 0.26, -1, 0.04)); o.updateMatrixWorld(true); aim(fo, ha, new T.Vector3(d[1] * 0.06, -1, 0.34)); o.updateMatrixWorld(true);
    });
  }
  function aim(bone, child, dir) {   // Knochen so drehen, dass das Kind in Richtung dir (Weltkoordinaten) liegt
    var a = bone.getWorldPosition(new T.Vector3()), b = child.getWorldPosition(new T.Vector3()).sub(a).normalize(), q = new T.Quaternion().setFromUnitVectors(b, dir.clone().normalize());
    var w = bone.getWorldQuaternion(new T.Quaternion()), p = bone.parent.getWorldQuaternion(new T.Quaternion()); bone.quaternion.copy(p.invert().multiply(q.multiply(w)));
  }

  // ---------- Figur ----------
  function Mini(id, look) {
    var def = C.BY[id], self = this;
    this.def = def; this.look = C.lookOf(id, look); this.group = new T.Group(); this.body = new T.Group(); this.group.add(this.body);
    this.t = Math.random() * 10; this.st = 0; this.state = 'idle'; this.dur = 0; this.once = null; this.reduced = false; this.speed = 1; this.gone = false;
    this.rig = { root: this.body, j: {} };
    this.body.add(pedestal(this.look));
    this.holder = new T.Group(); this.body.add(this.holder);
    var ph = pawn(this.look); ph.position.y = BH;
    if (def.ec) this.buildEC(); else { this.body.add(ph); load(def.glb, function (g) { if (!self.gone) { self.body.remove(ph); self.buildGLB(g); } }); }
  }
  Mini.prototype.buildEC = function () {
    var ch = ROSTER.filter(function (r) { return r.id === this.def.ec; }, this)[0], m = EC.build(ch), fin = this.look.outfit;
    m.traverse(function (o) { if (o.isMesh) { var s = o.material; o.material = metal('e' + s.color.getHexString() + (s.side || 0), { color: s.color.clone().convertSRGBToLinear(), map: s.map, side: s.side }, fin); if (!fin && s.emissive && s.emissive.getHex()) { o.material = o.material.clone(); o.material.emissive = s.emissive.clone(); } o.castShadow = true; } });
    var hd = m.userData.J.head; if (hd) { hd.scale.setScalar(1.55); hd.position.y -= 0.07; }   // Sammelfiguren-Proportionen: großer Kopf
    this.ec = m; this.holder.add(m); poseEC(m, 'idle', 1, 0); fit(m, this.holder, this.def.h);
  };
  Mini.prototype.buildGLB = function (g) {
    var o = cloneSkinned(g.scene), fin = this.look.outfit, def = this.def, self = this;
    o.traverse(function (x) { if (x.isMesh) { x.material = Array.isArray(x.material) ? x.material.map(conv) : conv(x.material); x.castShadow = true; x.frustumCulled = false; } });
    function conv(m) { return metal(def.id + m.uuid, m, fin); }
    this.holder.add(o);
    if (def.clips) {
      this.mix = new T.AnimationMixer(o); this.acts = {};
      Object.keys(def.clips).forEach(function (k) { var c = g.animations.filter(function (a) { return a.name.slice(-def.clips[k].length) === def.clips[k]; })[0]; if (c) self.acts[k] = self.mix.clipAction(c); });
      this.clip('idle'); this.mix.update(0.01);
    } else poseRico(o);
    fit(o, this.holder, def.h); if (def.yaw) this.holder.rotation.y = def.yaw;
  };
  Mini.prototype.clip = function (k) {
    if (!this.acts) return; var a = this.acts[k] || this.acts.idle; if (!a || a === this.cur) return;
    a.reset().play(); if (this.cur) { a.crossFadeFrom(this.cur, 0.2, false); } this.cur = a;
  };
  Mini.prototype.play = function (state, opt) {
    if (state === this.state && !(opt && opt.restart)) return;
    this.state = state; this.st = 0; this.once = opt && opt.then || null; this.dur = opt && opt.dur || 0;
    this.clip(/^(walk|run)$/.test(state) ? state : /cheer|wave|victory|laugh|jailReturn|buy/.test(state) ? 'wave' : 'idle');
  };
  Mini.prototype.dispose = function () { this.gone = true; if (this.mix) this.mix.stopAllAction(); if (this.group.parent) this.group.parent.remove(this.group); };   // Geometrien und Materialien bleiben im Cache
  // Haltung der easygames-Figuren: lockerer Stand auf dem Sockel, Arme hoch beim Jubeln, angewinkelte Beine beim Hüpfen
  function poseEC(m, state, k, t) {
    var J = m.userData.J, joy = /cheer|victory|buy|jailReturn|laugh|dance/.test(state), hop = /walk|run|jump/.test(state), low = /lose|jail$/.test(state), br = Math.sin(t * 1.7) * 0.03;
    var set = function (n, x, z) { var o = J[n]; if (!o || (/El$/.test(n) && !o.children.length)) return; o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += ((z || 0) - o.rotation.z) * k; };
    set('lSh', joy ? -2.7 : hop ? -0.7 : 0.05, joy ? -0.35 : -0.22 - br); set('rSh', joy || state === 'wave' ? -2.7 : hop ? 0.5 : 0.05, joy ? 0.35 : 0.22 + br);
    set('lEl', joy ? -0.3 : -0.35); set('rEl', state === 'wave' ? -0.4 + Math.sin(t * 9) * 0.4 : -0.35);
    set('lHip', hop ? -0.5 : 0, -0.04); set('rHip', hop ? 0.35 : 0, 0.04); set('lKnee', hop ? 0.7 : 0); set('rKnee', hop ? 0.5 : 0);
    if (J.spine) J.spine.rotation.x += ((low ? 0.25 : 0) + br * 0.6 - J.spine.rotation.x) * k; if (J.head) { J.head.rotation.x += ((low ? 0.4 : joy ? -0.2 : 0) - J.head.rotation.x) * k; J.head.rotation.y = low ? 0 : Math.sin(t * 0.6) * 0.3; }
    if (J.tail) J.tail.rotation.z = Math.sin(t * 4) * 0.25; if (J.mouth) J.mouth.scale.y = joy ? 0.9 : 0.35;
  }
  // Bewegung der ganzen Spielfigur: hüpfen, kippen, drehen – wie von Hand gezogen
  Mini.prototype.update = function (dt) {
    dt = Math.min(dt, 0.1) * this.speed; this.t += dt; this.st += dt;
    var t = this.t, s = this.st, y = 0, rx = 0, rz = 0, ry = 0, sc = 1, quiet = this.reduced;
    switch (this.state) {
      case 'walk': case 'run': rx = quiet ? 0 : 0.16; break;
      case 'cheer': case 'buy': case 'jailReturn': case 'jump': y = Math.abs(Math.sin(s * 7)) * 0.2; ry = Math.sin(s * 3.5) * 0.5; break;
      case 'victory': y = Math.abs(Math.sin(s * 5)) * 0.24; ry = this.look.pose === 1 ? s * 4 : Math.sin(s * 2.5) * 0.4; if (this.look.pose === 2) rz = Math.sin(s * 10) * 0.18; break;
      case 'dance': ry = Math.sin(s * 6) * 0.7; rz = Math.sin(s * 12) * 0.13; y = Math.abs(Math.sin(s * 6)) * 0.08; break;
      case 'lose': rz = Math.min(1, s * 1.6) * 1.35; y = 0.12 * Math.min(1, s * 1.6); break;
      case 'bow': rx = Math.sin(Math.min(1, s / 0.9) * Math.PI) * 0.5; break;
      case 'laugh': rz = Math.sin(s * 22) * 0.06; break;
      case 'shrug': case 'think': ry = Math.sin(s * 2.4) * 0.4; break;
      case 'angry': case 'surprised': rz = Math.sin(s * 34) * 0.07 * Math.max(0, 1 - s); y = this.state === 'surprised' ? Math.sin(Math.min(1, s * 2.5) * Math.PI) * 0.2 : 0; break;
      case 'roll': rx = -0.2 * Math.sin(Math.min(1, s * 1.5) * Math.PI); break;
      case 'pay': rx = 0.22 * Math.sin(Math.min(1, s * 1.4) * Math.PI); break;
      case 'jail': ry = Math.sin(t * 0.7) * 0.5; break;
      case 'wave': rz = Math.sin(s * 6) * 0.1; break;
    }
    if (quiet) { ry *= 0.3; rz *= this.state === 'lose' ? 1 : 0.3; y *= 0.4; }
    var b = this.body, a = 1 - Math.exp(-dt * 14);
    b.position.y += (y - b.position.y) * a; b.rotation.x += (rx - b.rotation.x) * a; b.rotation.z += (rz - b.rotation.z) * a; b.rotation.y += (ry - b.rotation.y) * a; b.scale.setScalar(sc);
    if (this.mix && !(quiet && this.state === 'idle')) this.mix.update(dt * (this.state === 'idle' ? 0.8 : 1));
    if (this.ec) poseEC(this.ec, this.state, a, quiet ? 0 : t);
    if (this.dur && s >= this.dur) { var n = this.once; this.dur = 0; this.once = null; this.play(n || 'idle'); }
  };

  var create = C.create;
  C.create = function (id, look) { var d = C.BY[id]; return d && d.kind === 'mini' ? new Mini(id, look) : create(C.BY[id] ? id : 'rico', look); };
  C.FINISH = FINISH; C.MINIS = LIST.map(function (d) { return d.id; });
  C.preload = function () { LIST.forEach(function (d) { if (d.glb) load(d.glb, function () {}); }); };
})(typeof self !== 'undefined' ? self : this);
