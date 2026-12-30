/* Pestwacht · Figuren: lädt die Grundfiguren (KayKit, CC0), kleidet sie in eigene Farben und backt Bewegungen in feste Posen.
 * Jede Pose ist eine fertige Geometrie; Menschenmengen werden als Instanzen je Pose gezeichnet – ohne Skelett zur Laufzeit. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {};
  const F = PW.Fig = { ready: false, src: {}, looks: {}, baked: new Map() };
  const CLIPS = { idle: ['Idle_A', 6, 1.6], walk: ['Walking_A', 8, 1.0], run: ['Running_A', 8, 0.7], hit: ['Throw', 7, 0.8], cast: ['Use_Item', 7, 1.1], work: ['Interact', 7, 1.2], die: ['Death_A', 6, 0.9] };
  F.CLIPS = CLIPS;
  let T, clips = {};

  // Aussehen: Grundfigur + Farbwelt (Farbton, Sättigung, Helligkeit, Beimischung) + Größe
  F.LOOKS = {
    buergerA: { m: 'ad_ro', hide: /Cape/, tint: '#c79a6b', mix: 0.42 }, buergerB: { m: 'ad_ra', hide: /Cape|Quiver/, tint: '#7fa08c', mix: 0.45 }, buergerC: { m: 'ad_ba', hide: /BearHat/, tint: '#b98a86', mix: 0.38 },
    krank: { m: 'ad_ro', hide: /Cape/, tint: '#a9b58f', mix: 0.62 }, heiler: { m: 'ad_rh', hide: /Mask/, tint: '#58b08a', mix: 0.58 },
    wache: { m: 'ad_kn', hide: /Cape|Visor/, tint: '#3f8f98', mix: 0.42 }, schuetze: { m: 'ad_ra', tint: '#c98a4a', mix: 0.4 }, reiter: { m: 'ad_kn', tint: '#e0795a', mix: 0.35 }, jaeger: { m: 'ad_rh', tint: '#6f6aa8', mix: 0.5 },
    fremd: { m: 'ad_kn', hide: /Cape/, tint: '#a8433f', mix: 0.5 }, gaenger: { m: 'sk_n', tint: '#8f9aa8', mix: 0.35 }, aschling: { m: 'sk_w', tint: '#7c8596', mix: 0.3 }, raeuber: { m: 'ad_ba', tint: '#7a4a4a', mix: 0.5 },
    nebelwirker: { m: 'sk_m', tint: '#8c7fb0', mix: 0.4 }, schleicher: { m: 'sk_r', tint: '#6d8f96', mix: 0.4 }
  };

  const K = F.LOOKS;
  Object.assign(K, {
    u_spear: Object.assign({}, K.wache, { gear: [['r', 'speer'], ['l', 'schild']] }), u_bow: Object.assign({}, K.schuetze, { gear: [['r', 'armbrust']] }), u_rider: Object.assign({}, K.reiter, { gear: [['r', 'schwert']] }),
    u_medic: Object.assign({}, K.heiler, { gear: [['r', 'laterne']] }), u_hunter: Object.assign({}, K.jaeger, { gear: [['r', 'axt'], ['l', 'dolch']] }), u_ram: K.wache, raeuber: Object.assign({}, K.raeuber, { gear: [['r', 'axt']] }), arbeiter: Object.assign({}, K.buergerC, { gear: [['r', 'hammer']] })
  });
  // Helden: Grundfigur, Farbwelt, Haar und Ausrüstung
  const hero = (id, m, tint, mix, gear, hair, size, hide) => { K['h_' + id] = { m, tint, mix, gear, hair, size: size || 1, hide }; };
  hero('hildrun', 'ad_ma', '#f0dfae', 0.62, [['r', 'stab']], '#e8d6b0', 1, /Hat/); hero('veit', 'ad_kn', '#8fb0d0', 0.45, [['r', 'schwert'], ['l', 'schild']], '', 1.08); hero('mira', 'ad_ra', '#6fb573', 0.5, [['r', 'armbrust']], '#a84f36', 1);
  hero('anselm', 'ad_ma', '#c98f4a', 0.6, [['r', 'laterne']], '#6b4a3a', 1, /Hat/); hero('jorin', 'ad_ro', '#7fc0d8', 0.55, [['r', 'dolch'], ['l', 'dolch']], '#4a4a60', 0.98); hero('ysolde', 'ad_ma', '#b36ad0', 0.6, [['r', 'stab']], '#3a2a48', 1.03);
  hero('brand', 'ad_ba', '#e07a42', 0.5, [['r', 'hammer']], '#c8562e', 1.12, /BearHat/); hero('ottokar', 'ad_kn', '#9a94a8', 0.62, [['r', 'speer'], ['l', 'schild']], '#c8c4cc', 1.12); hero('lene', 'ad_rh', '#6fd0a0', 0.6, [['r', 'laterne']], '#d9a85a', 0.95, /Mask/);
  hero('sera', 'ad_ra', '#e0a060', 0.55, [['r', 'armbrust']], '#5a3a34', 1, /Cape/); hero('kasimir', 'ad_ma', '#5a86d8', 0.6, [['r', 'stab']], '#d8dce8', 1.02); hero('edda', 'ad_ba', '#d8484a', 0.5, [['r', 'axt'], ['l', 'axt']], '#e0c070', 1.05);
  hero('runa', 'ad_rh', '#e8765a', 0.55, [['r', 'schwert']], '#f0e0c8', 1, /Mask/); hero('tamsin', 'ad_ro', '#e6c050', 0.55, [['r', 'dolch'], ['l', 'laterne']], '#a03a4a', 0.94, /Cape/); hero('bo', 'ad_ba', '#7fa87a', 0.55, [['r', 'hammer'], ['l', 'schild']], '#6a4a38', 1.2);
  hero('elke', 'ad_ma', '#58c8c8', 0.62, [['r', 'stab']], '#3a5a68', 0.98); hero('falk', 'ad_ra', '#5a6a9a', 0.6, [['r', 'speer']], '#2a2a38', 1.04); hero('wilma', 'ad_rh', '#c8a0d8', 0.58, [['r', 'stab']], '#d8d0d8', 0.96, /Mask/);
  hero('osric', 'ad_kn', '#e8c060', 0.55, [['r', 'hammer'], ['l', 'schild']], '#8a5a3a', 1.1, /Visor/); hero('nele', 'ad_ro', '#8fd060', 0.55, [['r', 'armbrust']], '#e08a50', 0.92);
  ['spear', 'bow', 'rider', 'medic', 'hunter', 'ram'].forEach(k => { K['x_' + k] = Object.assign({}, K['u_' + k], { tint: '#a8433f', mix: 0.6 }); });
  F.load = function (step) {
    T = root.THREE; if (!T || !T.GLTFLoader) return Promise.reject(new Error('GLTFLoader fehlt'));
    const base = F.base || ''; const names = ['anim', 'ad_ba', 'ad_kn', 'ad_ma', 'ad_ra', 'ad_rh', 'ad_ro', 'sk_m', 'sk_n', 'sk_r', 'sk_w']; let n = 0;
    return Promise.all(names.map(k => new Promise((ok, no) => new T.GLTFLoader().load(base + 'models/' + k + '.glb', g => { if (step) step(++n / names.length); ok([k, g]); }, undefined, no)))).then(l => {
      l.forEach(([k, g]) => { if (k === 'anim') g.animations.forEach(a => { a.tracks.forEach(t => { t.name = t.name.replace(/_\d+(?=\.)/, ''); }); clips[a.name] = a; }); else F.src[k] = prep(g.scene); });
      F.ready = true;
    });
  };
  // Quantisierte Attribute in echte Kommazahlen wandeln; Farbe je Eckpunkt aus der Farbtafel lesen
  function floats(a) {
    const arr = a.array, st = a.isInterleavedBufferAttribute ? a.data.stride : a.itemSize, off = a.isInterleavedBufferAttribute ? a.offset : 0, src = a.isInterleavedBufferAttribute ? a.data.array : arr;
    const div = !a.normalized ? 1 : src instanceof Int16Array ? 32767 : src instanceof Uint16Array ? 65535 : src instanceof Int8Array ? 127 : src instanceof Uint8Array ? 255 : 1;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = src[i * st + off + k] / div;
    return out;
  }
  const texData = new Map();
  function pixels(img) {
    if (texData.has(img)) return texData.get(img);
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    const d = { w: c.width, h: c.height, d: x.getImageData(0, 0, c.width, c.height).data }; texData.set(img, d); return d;
  }
  function prep(scene) {
    const parts = []; scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const g = o.geometry, pos = floats(g.attributes.position), nor = floats(g.attributes.normal), uv = g.attributes.uv ? floats(g.attributes.uv) : null, n = pos.length / 3, col = new Float32Array(n * 3);
      const px = uv && o.material.map && pixels(o.material.map.image);
      for (let i = 0; i < n; i++) {
        if (!px) { const mc = o.material.color; col[i * 3] = mc.r; col[i * 3 + 1] = mc.g; col[i * 3 + 2] = mc.b; continue; }
        const u = Math.min(px.w - 1, Math.max(0, Math.floor((uv[i * 2] % 1) * px.w))), v = Math.min(px.h - 1, Math.max(0, Math.floor((uv[i * 2 + 1] % 1) * px.h))), q = (v * px.w + u) * 4;
        for (let k = 0; k < 3; k++) col[i * 3 + k] = px.d[q + k] / 255;
      }
      const si = g.attributes.skinIndex, sw = floats(g.attributes.skinWeight), idx = new Uint16Array(n * 4);
      for (let i = 0; i < n; i++) { idx[i * 4] = si.getX(i); idx[i * 4 + 1] = si.getY(i); idx[i * 4 + 2] = si.getZ(i); idx[i * 4 + 3] = si.getW(i); }
      parts.push({ name: o.name + ' ' + (o.parent ? o.parent.name : ''), o, pos, nor, col, idx, sw, ix: g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i), mat: o.material });
    });
    return { scene, parts };
  }

  // Waffen und Beigaben, an die Hand gebunden (eigene Formen)
  function gear(kind) {
    if (F._gear && F._gear[kind]) return F._gear[kind];
    const M = PW.Mesh.make(); const st = '#d5dde2', wd = '#6b4a38', br = '#d9a24e';
    if (kind === 'schwert') { M.box(0, 0.12, 0, 0.1, 1.0, 0.035, st); M.cone(0, 1.12, 0, 0.07, 0.16, 4, st); M.box(0, 0.06, 0, 0.34, 0.07, 0.08, br); M.cyl(0, -0.16, 0, 0.035, 0.24, 6, wd); }
    else if (kind === 'speer') { M.cyl(0, -0.75, 0, 0.035, 2.2, 6, wd); M.cone(0, 1.45, 0, 0.09, 0.34, 4, st); }
    else if (kind === 'stab') { M.cyl(0, -0.7, 0, 0.04, 1.75, 6, wd); M.ball(0, 1.18, 0, 0.17, '#ffd98a', 1, 1); M.ring(0, 1.18, 0, 0.23, 0.03, br); }
    else if (kind === 'laterne') { M.cyl(0, -0.7, 0, 0.035, 1.9, 6, wd); M.box(0, 1.0, 0.16, 0.22, 0.28, 0.22, '#ffd98a', 1); M.cone(0, 1.28, 0.16, 0.19, 0.15, 4, '#2f4f58'); M.box(0, 1.18, 0.08, 0.04, 0.04, 0.3, br); }
    else if (kind === 'armbrust') { M.box(0, 0, 0.2, 0.09, 0.1, 0.8, wd); M.box(0, 0.06, 0.52, 0.85, 0.06, 0.08, br); }
    else if (kind === 'hammer') { M.cyl(0, -0.35, 0, 0.045, 1.3, 6, wd); M.box(0, 0.85, 0, 0.3, 0.3, 0.55, '#8d99a3'); M.box(0, 0.88, 0, 0.34, 0.1, 0.6, br); }
    else if (kind === 'axt') { M.cyl(0, -0.35, 0, 0.04, 1.25, 6, wd); M.box(0, 0.62, 0.17, 0.05, 0.42, 0.34, '#9aa3a8'); }
    else if (kind === 'dolch') { M.box(0, 0.08, 0, 0.08, 0.5, 0.03, st); M.box(0, 0.04, 0, 0.22, 0.05, 0.06, br); }
    else if (kind === 'schild') { M.cyl(0, -0.05, 0, 0.46, 0.09, 8, '#f3e3bd', 0, Math.PI / 2); M.cyl(0, -0.02, 0.05, 0.36, 0.06, 8, '#2f7f88', 0, Math.PI / 2); M.ball(0, 0, 0.1, 0.12, br); }
    (F._gear = F._gear || {})[kind] = M.done(); return F._gear[kind];
  }

  // Eine Figur in allen Posen eines Clips backen → Liste von Geometrien (Füße bei 0, Blick +z, Höhe ≈ 1 Mensch)
  F.bake = function (look, clip) {
    const key = look + ':' + clip; if (F.baked.has(key)) return F.baked.get(key);
    if (clip === 'liegen') { const d = F.bake(look, 'die'); if (!d) return null; const o = [d[d.length - 1]]; F.baked.set(key, o); return o; }
    const L = F.looks[look] || F.LOOKS[look] || F.LOOKS.buergerA, S = F.src[L.m], cd = CLIPS[clip], an = clips[cd[0]], out = [];
    if (!S || !an) return null;
    const mixer = new T.AnimationMixer(S.scene), act = mixer.clipAction(an); act.play(); act.setLoop(T.LoopOnce, 1); act.clampWhenFinished = true;
    const parts = S.parts.filter(p => !(L.hide && L.hide.test(p.name))), tint = new T.Color(L.tint || '#ffffff'), th = {}; tint.getHSL(th);
    let nv = 0, ni = 0; parts.forEach(p => { nv += p.pos.length / 3; ni += p.ix.length; });
    const gr = (L.gear || []).map(([slot, kind]) => ({ slot, g: gear(kind), up: /speer|stab|laterne/.test(kind) && (clip === 'idle' || clip === 'walk' || clip === 'run') })); gr.forEach(x => { nv += x.g.attributes.position.count; ni += x.g.attributes.position.count; });
    const col = new Float32Array(nv * 3), index = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), c = new T.Color(), h = {}; let vo = 0, io = 0;
    parts.forEach(p => {
      const n = p.pos.length / 3, skin = /Head|Jaw|Skull|Eyes/.test(p.name);
      for (let i = 0; i < n; i++) {
        c.setRGB(p.col[i * 3], p.col[i * 3 + 1], p.col[i * 3 + 2]); c.getHSL(h);
        const isSkin = h.h > 0.02 && h.h < 0.11 && h.l > 0.55 && h.s > 0.25;
        if (!isSkin) { const m = skin ? (L.hair ? 0.7 : 0.15) : L.mix || 0.4; const tt = skin && L.hair ? new T.Color(L.hair) : tint; const lum = h.l; c.lerp(new T.Color(tt.r * (0.35 + lum * 1.1), tt.g * (0.35 + lum * 1.1), tt.b * (0.35 + lum * 1.1)), m); }
        else if (L.pale) c.lerp(new T.Color('#b9c4a4'), L.pale);
        c.convertSRGBToLinear(); col[(vo + i) * 3] = Math.min(1, c.r); col[(vo + i) * 3 + 1] = Math.min(1, c.g); col[(vo + i) * 3 + 2] = Math.min(1, c.b);
      }
      p.ix.forEach((v, k) => { index[io + k] = v + vo; }); vo += n; io += p.ix.length;
    });
    gr.forEach(x => { const a = x.g.attributes, n = a.position.count; col.set(a.color.array, vo * 3); for (let i = 0; i < n; i++) index[io + i] = vo + i; vo += n; io += n; });
    const v = new T.Vector3(), w = new T.Vector3(), nrm = new T.Vector3(), r = new T.Vector3(), bm = new T.Matrix4(), nm = new T.Matrix4(), SC = 0.46 * (L.size || 1), colA = new T.BufferAttribute(col, 3), idxA = new T.BufferAttribute(index, 1);
    const nF = cd[1], loop = clip === 'idle' || clip === 'walk' || clip === 'run';
    for (let f = 0; f < nF; f++) {
      mixer.setTime(an.duration * (loop ? f / nF : f / (nF - 1)) * 0.999); S.scene.updateMatrixWorld(true);
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3); let o = 0;
      parts.forEach(p => {
        const sk = p.o.skeleton; sk.update(); const n = p.pos.length / 3, B = sk.boneMatrices, bi = p.o.bindMatrix;
        for (let i = 0; i < n; i++) {
          v.set(p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]).applyMatrix4(bi); nrm.set(p.nor[i * 3], p.nor[i * 3 + 1], p.nor[i * 3 + 2]).transformDirection(bi); w.set(0, 0, 0); r.set(0, 0, 0);
          for (let k = 0; k < 4; k++) { const wt = p.sw[i * 4 + k]; if (!wt) continue; bm.fromArray(B, p.idx[i * 4 + k] * 16); w.addScaledVector((F._t = F._t || new T.Vector3()).copy(v).applyMatrix4(bm), wt); r.addScaledVector((F._u = F._u || new T.Vector3()).copy(nrm).transformDirection(bm), wt); }
          pos[o * 3] = w.x * SC; pos[o * 3 + 1] = w.y * SC; pos[o * 3 + 2] = w.z * SC; r.normalize(); nor[o * 3] = r.x; nor[o * 3 + 1] = r.y; nor[o * 3 + 2] = r.z; o++;
        }
      });
      gr.forEach(x => {
        let bone = null; S.scene.traverse(b => { if (b.name.replace(/[._]/g, '') === 'handslot' + x.slot) bone = b; }); const a = x.g.attributes, n = a.position.count, M = bone && (x.up ? new T.Matrix4().makeRotationX(clip === 'idle' ? 0.04 : 0.22).setPosition(new T.Vector3().setFromMatrixPosition(bone.matrixWorld)) : bone.matrixWorld);
        for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i); nrm.fromBufferAttribute(a.normal, i); if (bone) { v.applyMatrix4(M); nrm.transformDirection(M); } pos[o * 3] = v.x * SC; pos[o * 3 + 1] = v.y * SC; pos[o * 3 + 2] = v.z * SC; nor[o * 3] = nrm.x; nor[o * 3 + 1] = nrm.y; nor[o * 3 + 2] = nrm.z; o++; }
      });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', colA); g.setIndex(idxA); g.computeBoundingSphere(); out.push(g);
    }
    act.stop(); mixer.uncacheRoot(S.scene); F.baked.set(key, out); return out;
  };

  // Menge gleicher Figuren: je Pose eine Instanzgruppe. add() je Bild, end() zeigt sie an.
  F.crowd = function (parent, mat, max, shadow) {
    const G = new Map(); let used = new Set();
    return {
      add(look, clip, phase, m4) {
        const B = F.bake(look, clip); if (!B) return; const n = B.length, loop = clip === 'idle' || clip === 'walk' || clip === 'run';
        const f = loop ? Math.floor((((phase % 1) + 1) % 1) * n) : Math.min(n - 1, Math.floor(Math.max(0, phase) * n)), k = look + ':' + clip + ':' + f;
        let im = G.get(k);
        if (!im) { im = new T.InstancedMesh(B[f], mat, max); im.frustumCulled = false; im.castShadow = !!shadow; im.receiveShadow = false; im.count = 0; im.instanceMatrix.setUsage(T.DynamicDrawUsage); im._n = 0; G.set(k, im); parent.add(im); }
        if (im._n < max) im.setMatrixAt(im._n++, m4); used.add(im);
      },
      end() { G.forEach(im => { im.count = im._n; im.visible = im._n > 0; if (im._n) im.instanceMatrix.needsUpdate = true; im._n = 0; }); used.clear(); },
      clear() { G.forEach(im => { parent.remove(im); im.dispose(); }); G.clear(); }
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
