/* RicoReWi World – echte Hunde und Katzen: glatte Körper mit Skelett (assets/pets, gebaut mit tools/tiere.py), Fell aus feinen Schichten im
 *  Grafikchip und Bewegungen mit Gelenkberechnung: Pfoten stehen fest auf dem Boden, Schrittlänge folgt dem Tempo.
 *  RW.Tiere.make(form, fell, größe) hat dieselbe Schnittstelle wie alle Tiere (root, play, update, speed, dispose, curName). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE, BASE = 'assets/pets/', S = Math.sin, cl = (v, a, b) => Math.max(a, Math.min(b, v)), pi = Math.PI;
  /** Form: Fellfarben (Reihenfolge wie in der Datei), Felllänge in Metern, Schichten-Dichte */
  const FORM = {
    hund_gross: { n: ['Schäferhund', 'Husky', 'Schwarzer Schäfer', 'Straßenmix'], fur: .024, d: 380, legV: .47 }, hund_lab: { n: ['Golden Mix', 'Schwarzer Labrador', 'Schoko-Labrador', 'Dalmatiner-Mix'], fur: .010, d: 430, legV: .42 },
    hund_klein: { n: ['Terrier', 'Straßenmix', 'Schnauzer-Mix', 'Fuchsterrier'], fur: .015, d: 430, legV: .235 }, katze: { n: ['Tigerkatze', 'Roter Kater', 'Smoking-Katze', 'Glückskatze', 'Siam-Mix'], fur: .009, d: 640, legV: .205 }
  };
  const files = {}, geos = {}, mats = {};
  const load = f => files[f] || (files[f] = new Promise(res => RW.Engine.gltf.load(BASE + f + '.glb', g => { let m = null; if (g) g.scene.traverse(o => { if (o.isSkinnedMesh) m = o; }); res(m); }, null, () => res(null))));
  const NOISE = 'float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }\nfloat n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }\n';
  /** Fellmaterial; shell = Schichten (halbdurchlässige Haarspitzen über dem Körper) */
  function material(form, shell) {
    const k = form + (shell ? 's' : ''); if (mats[k]) return mats[k]; const F = FORM[form], m = mats[k] = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .92, metalness: 0, skinning: true, envMapIntensity: .55 });
    m.onBeforeCompile = s => {
      s.uniforms.uF = { value: F.fur }; s.uniforms.uD = { value: F.d };
      s.vertexShader = 'attribute vec4 aFell; varying vec4 vFell; varying vec3 vP; varying float vSh; varying float vRim; uniform float uF;\n' + (shell ? 'attribute float aSh;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFell = aFell; vP = position; vSh = 0.;' + (shell ? ' { vec3 nn = normalize(objectNormal); vec3 fl = vec3(0., -.55, -1.); fl = fl - nn * dot(fl, nn); vSh = aSh; vec3 of = (nn * .62 + fl * .75 * aSh) * uF * aFell.a * aSh; transformed += of; vP = position - fl * uF * aFell.a * aSh * .35; }' : '')).replace('#include <project_vertex>', '#include <project_vertex>\n vRim = 0.;');
      s.fragmentShader = 'varying vec4 vFell; varying vec3 vP; varying float vSh; uniform float uD;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { vec3 c = vFell.rgb * vFell.rgb; float fur = smoothstep(.02, .14, vFell.a); vec3 q = vP * uD; float st = n3(vec3(q.x, q.y * .42 + q.z * .1, q.z * .34)); float gr = n3(vP * uD * .13);' + (shell ? ' if (vFell.a < .10) discard; float a = n3(vec3(q.x, q.y * .8, q.z * .7) * 1.25); if (a < .34 + vSh * .42) discard; c *= .72 + vSh * .52 + (st - .5) * .4;' : ' c *= mix(1., .60 + st * .62, fur * .9);') + ' c *= mix(1., .86 + gr * .3, fur); diffuseColor.rgb = c; }').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(.12, .93, smoothstep(.0, .06, vFell.a));');
    };
    m.customProgramCacheKey = () => 'fell' + k; return m;
  }
  function geo(form, src, c, shell) {
    const k = form + c + (shell | 0); if (geos[k]) return geos[k]; const g0 = src.geometry, g = shell ? new T.InstancedBufferGeometry() : new T.BufferGeometry(); for (const n of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(n, g0.attributes[n]); g.setAttribute('aFell', g0.attributes['_c' + c] || g0.attributes._c0); g.setIndex(g0.index);
    if (shell) { g.setAttribute('aSh', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: shell }, (_, i) => (i + 1) / shell)), 1)); g.instanceCount = shell; } g.boundingSphere = new T.Sphere(new T.Vector3(0, .4, 0), 1.1); return (geos[k] = g);
  }
  const ang = d => Math.atan2(Math.sin(d), Math.cos(d));
  function make(form, c, scale) {
    const F = FORM[form] || FORM.hund_lab, g = new T.Group(), s = scale || 1, isCat = form === 'katze'; let B = null, R = null, body = null, hair = null, t = Math.random() * 20, ph = 0, vS = 0, lp = null, sp = 1, roll = 0, blend = 0, prev = 'idle', twitch = 3; const cur = {}, tgt = {};
    const fig = { root: g, curName: 'idle', extra: [], parts: null, tier: form, look: null, wag: 1, bark: 0, ready: false, name: F.n[c % F.n.length],
      play(n) { n = { yes: 'beg', hi: 'beg', wave: 'beg', run: 'jog', sprint: 'jog', talk: 'idle', cheer: 'beg', laugh: 'idle', clap: 'beg' }[n] || n; if (n !== fig.curName) { prev = fig.curName; fig.curName = n; blend = 0; if (n === 'roll') roll = 0; } }, speed(v) { sp = v; }, update, dispose() { fig.dead = true; if (g.parent) g.parent.remove(g); if (body) body.skeleton.dispose && body.skeleton.dispose(); } };
    load(form).then(src => {
      if (!src || fig.dead) return; const map = {}, bones = src.skeleton.bones.map(b => { const q = new T.Bone(); q.name = b.name; q.position.copy(b.position); map[b.name] = q; return q; }); src.skeleton.bones.forEach(b => { if (b.parent && map[b.parent.name]) map[b.parent.name].add(map[b.name]); }); const sk = new T.Skeleton(bones, src.skeleton.boneInverses.map(m => m.clone())), rig = new T.Group(); rig.scale.setScalar(s); rig.add(map.root); g.add(rig);
      body = new T.SkinnedMesh(geo(form, src, c), material(form)); body.bind(sk, new T.Matrix4()); body.castShadow = RW.Engine.q > 0; body.receiveShadow = true; rig.add(body);
      if (RW.Engine.q > 0) { hair = new T.SkinnedMesh(geo(form, src, c, RW.Engine.q > 1 ? 7 : 5), material(form, true)); hair.bind(sk, new T.Matrix4()); hair.receiveShadow = true; rig.add(hair); }
      B = map; R = {}; const w = {}; const wp = n => { if (w[n]) return w[n]; const b = map[n], p = b.parent && map[b.parent.name] ? wp(b.parent.name) : [0, 0]; return (w[n] = [p[0] + b.position.y, p[1] + b.position.z]); }; for (const n in map) { wp(n); R[n] = { y: w[n][0], z: w[n][1], p: map[n].position.clone() }; } fig.rig = rig; fig.bones = map; fig.ready = true; update(.001);
    });
    /** Pose je Bewegung: füllt tgt (Gelenkwinkel, Pfotenziele) */
    function pose(n, o) {
      const L = R.root.y, k = isCat ? .8 : 1; for (const q of ['ry', 'rz', 'yaw', 'ny', 'hx', 'hy', 'hz', 'jaw', 'cx', 'px', 'tx', 'ty', 'tc', 'ear', 'lz']) o[q] = 0; o.y = 0; o.rx = 0; for (const f of ['fL', 'fR', 'hL', 'hR']) { o[f + 'z'] = 0; o[f + 'y'] = 0; o[f + 'p'] = 0; }
      const br = S(t * 2.2), wag = S(t * (9 + fig.wag * 5)) * .42 * fig.wag; o.cx = br * .008; o.ty = isCat ? S(t * 1.6) * .35 : wag; o.tc = isCat ? S(t * 1.1) * .25 : 0;
      if (n === 'walk' || n === 'jog' || n === 'swim') {
        const v = Math.max(.25, vS / s), gal = v > (isCat ? 2.4 : 3.2), st = gal ? L * 1.05 : L * cl(.34 + v * .19, .3, .62), du = gal ? .34 : v > 1.7 ? .48 : .62, P = gal ? { hL: 0, hR: .1, fL: .46, fR: .58 } : v > 1.7 ? { hL: 0, fR: .03, hR: .5, fL: .53 } : { hL: 0, fL: .25, hR: .5, fR: .75 };
        for (const f in P) { const u = (ph + P[f]) % 1; if (u < du) o[f + 'z'] = st * (1 - 2 * u / du) * .5 * (gal ? 1.25 : 1); else { const q = (u - du) / (1 - du), e = q * q * (3 - 2 * q); o[f + 'z'] = st * (-1 + 2 * e) * .5 * (gal ? 1.25 : 1); o[f + 'y'] = S(q * pi) * L * (gal ? .30 : .17); o[f + 'p'] = S(q * pi) * (q < .55 ? .9 : .2); } }
        const w = ph * 2 * pi; if (gal) { o.y = S(w + .6) * L * .07; o.rx = S(w + 2.2) * .09; o.cx = S(w + .8) * .16; o.px = -o.cx; o.ny = -.12; o.hx = .1 - S(w + 2.2) * .1; o.tx = -.9; o.ty = 0; } else { o.y = S(w * 2) * L * .014; o.rz = S(w) * .02; o.yaw = S(w) * .03; o.hx = S(w * 2 + .6) * .035; o.ny = isCat ? .12 : .02; o.tx = isCat ? .15 : -.18; }
      } else if (n === 'sit' || n === 'beg') { o.rx = -.66 * k; o.y = -L * (isCat ? .26 : .30); o.hLz = o.hRz = L * .30; o.fLz = o.fRz = -L * (isCat ? .15 : .06); o.hx = .56 * k + S(t * .9) * .05; o.hy = S(t * .6) * .3; o.tx = -.5; if (n === 'beg') { const q = Math.max(0, S(t * 5)); o.fLy = L * (.55 + q * .16); o.fLz = L * .32; o.fLp = -.5; o.hy = .15; o.hz = .18; o.jaw = .16; } }
      else if (n === 'eat' || n === 'sniff') { o.rx = .13; o.y = -L * .05; o.ny = .95; o.hx = -.15 + S(t * (n === 'eat' ? 9 : 14)) * .05; o.jaw = n === 'eat' ? Math.max(0, S(t * 9)) * .22 : 0; o.hy = n === 'sniff' ? S(t * 1.2) * .4 : 0; }
      else if (n === 'sleep') { o.y = -L * (isCat ? .60 : .66); o.fLz = L * .34; o.fRz = L * .30; o.hLz = L * .28; o.hRz = L * .24; o.ny = .62; o.hx = -.12; o.hy = .35; o.cx = S(t * 1.3) * .02; o.ty = .8; o.tx = -.6; o.ear = .3; }
      else if (n === 'lie') { o.y = -L * .62; o.fLz = L * .40; o.fRz = L * .40; o.hLz = o.hRz = L * .28; o.hy = S(t * .5) * .5; o.tx = -.6; o.jaw = isCat ? 0 : .14 + S(t * 9) * .04; }
      else if (n === 'roll') { o.lz = roll; o.y = -L * .35 * S(cl(roll / (2 * pi), 0, 1) * pi); for (const f of ['fL', 'fR', 'hL', 'hR']) o[f + 'y'] = L * .3 * S(cl(roll / (2 * pi), 0, 1) * pi); }
      else if (n === 'dance') { const w = t * 7; o.y = Math.abs(S(w)) * L * .10; o.ry = S(w * .5) * .5; o.fLy = Math.max(0, S(w)) * L * .32; o.fRy = Math.max(0, -S(w)) * L * .32; o.hx = S(w * 2) * .12; o.hz = S(w) * .22; o.jaw = .14; }
      else if (n === 'bark') { const q = Math.max(0, S(t * 11)); o.rx = -.05 - q * .05; o.fLz = o.fRz = L * .08; o.hx = -.22 - q * .16; o.jaw = q * .5; o.tx = .5; o.ty = S(t * 16) * .2; o.ear = -.25; }
      else if (n === 'buckel') { o.y = L * .10; o.cx = .34; o.px = -.38; o.fLz = o.fRz = -L * .22; o.hLz = o.hRz = L * .22; o.hx = -.2; o.jaw = .4; o.tx = .9; o.tc = .2; o.ear = .8; o.ty = S(t * 20) * .05; }
      else if (n === 'putzen') { o.rx = -.62 * k; o.y = -L * .26; o.hLz = o.hRz = L * .30; o.fRz = -L * .12; o.fLz = L * .30; o.fLy = L * (.62 + S(t * 5) * .05); o.fLp = -1; o.hx = .95 + S(t * 5) * .14; o.hy = .22; o.tx = -.6; }
      else if (n === 'strecken') { o.rx = .30; o.y = -L * .16; o.fLz = o.fRz = L * .50; o.hx = -.42; o.jaw = .38; o.tx = .5; }
      else { o.hy = S(t * .53) * .42 + S(t * .21) * .2; o.hx = S(t * .9) * .06; o.y = br * L * .004; if (!isCat && fig.wag > .5) o.jaw = .12 + Math.max(0, S(t * 7)) * .06; }
      if (fig.bark > 0 && n !== 'jog') { const q = Math.max(0, S(t * 13)); o.jaw = Math.max(o.jaw, q * .5); o.hx -= .12 + q * .12; }
    }
    /** zwei Gelenke + Fuß: Winkel aus dem Pfotenziel (Seitenansicht) */
    function leg(f, o, front) {
      const a = R[f + '0'], b = R[f + '1'], q = R[f + '2'], th = o.rx, L0 = R.root, cy = a.y - L0.y, cz = a.z - L0.z, ax = L0.y + o.y + cy * Math.cos(th) - cz * S(th), az = L0.z + cy * S(th) + cz * Math.cos(th), l1 = Math.hypot(b.y - a.y, b.z - a.z), l2 = Math.hypot(q.y - b.y, q.z - b.z); let dy = q.y + o[f + 'y'] - ax, dz = q.z + o[f + 'z'] - az, d = Math.hypot(dy, dz); const m = (l1 + l2) * .995; if (d > m) { dy *= m / d; dz *= m / d; d = m; } d = Math.max(d, Math.abs(l1 - l2) * 1.05);
      const A = Math.atan2(-dz, -dy), c1 = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), sg = front ? 1 : -1, w1 = A + sg * c1, y1 = -Math.cos(w1) * l1, z1 = -S(w1) * l1, w2 = Math.atan2(-(dz - z1), -(dy - y1)), r1 = Math.atan2(-(b.z - a.z), -(b.y - a.y)), r2 = Math.atan2(-(q.z - b.z), -(q.y - b.y)), t1 = ang(w1 - r1 - th), t2 = ang(w2 - r2 - (w1 - r1)); B[f + '0'].rotation.x = t1; B[f + '1'].rotation.x = t2; B[f + '2'].rotation.x = -(t1 + t2 + th) + o[f + 'p'] * (front ? 1 : .8);
    }
    function update(dt) {
      t += dt; if (fig.bark > 0) fig.bark -= dt; if (!B) return; const n = fig.curName, p = g.position; if (lp && dt > 0) { const d = Math.hypot(p.x - lp.x, p.z - lp.z), v = d > 2 ? 0 : d / dt; vS += ((v > .05 ? Math.min(v, 9) : n === 'jog' ? 4 : n === 'walk' ? 1.1 : 0) - vS) * Math.min(1, dt * 6); } lp = lp || { x: 0, z: 0 }; lp.x = p.x; lp.z = p.z;
      const v = Math.max(.25, vS / s), L = R.root.y, gal = v > (isCat ? 2.4 : 3.2), stl = gal ? L * 1.05 * 1.25 / .34 : L * cl(.34 + v * .19, .3, .62) / (v > 1.7 ? .48 : .62); ph = (ph + dt * v / stl * (n === 'jog' || n === 'walk' || n === 'swim' ? 1 : 0)) % 1; if (n === 'roll') { roll += dt * 6; if (roll > 2 * pi) { roll = 0; fig.play('idle'); } }
      pose(n, tgt); const f = Math.min(1, dt * (n === 'walk' || n === 'jog' ? 16 : 7)); for (const k in tgt) cur[k] = cur[k] == null ? tgt[k] : k === 'lz' ? tgt[k] : cur[k] + (tgt[k] - cur[k]) * f;
      if (fig.look) { const dx = fig.look.x - p.x, dz = fig.look.z - p.z, a = ang(Math.atan2(dx, dz) - g.rotation.y); cur.hy += (cl(a, -1.1, 1.1) - cur.hy) * Math.min(1, dt * 5); cur.hx += (cl(-((fig.look.y || 0) - p.y - R.head.y * s) / Math.max(.6, Math.hypot(dx, dz)) * .8, -.6, .5) - cur.hx) * Math.min(1, dt * 4); }
      twitch -= dt; const tw = twitch < .18 ? S(twitch / .18 * pi) * .5 : 0; if (twitch < 0) twitch = 1.5 + Math.random() * 5;
      const o = cur, b = B; b.root.position.set(0, R.root.p.y + o.y, R.root.p.z); b.root.rotation.set(o.rx, o.ry + o.yaw, o.rz + o.lz); b.chest.rotation.x = o.cx; b.hips.rotation.x = o.px; b.neck.rotation.set(o.ny * .75 + o.hx * .3 - o.rx * .25, o.hy * .4, 0); b.head.rotation.set(o.hx * .7 + o.ny * .15, o.hy * .6, o.hz); b.jaw.rotation.x = o.jaw; b.earL.rotation.set(-o.ear * .8, 0, -o.ear * .3 + tw * .5); b.earR.rotation.set(-o.ear * .8, 0, o.ear * .3); for (let i = 0; i < 3; i++) { b['tail' + i].rotation.set(o.tx * (i ? .35 : .6), o.ty * (i ? .6 : .7), o.tc * .5); }
      leg('fL', o, 1); leg('fR', o, 1); leg('hL', o, 0); leg('hR', o, 0); if (fig.breath !== false) b.chest.scale.setScalar(1 + S(t * (n === 'sleep' ? 1.3 : 2.6)) * .008);
      if (hair) { const c = RW.Engine.camera; hair.visible = !c || c.position.distanceToSquared(p) < 220; }
    }
    void prev; void blend; return fig;
  }
  /** leises Bellen oder Miauen, selbst erzeugt */
  let ac = null; function laut(kind, v) { try { const S0 = RW.Tiere.S; if (S0 && S0.vol === 0) return; ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const vol = (v == null ? 1 : v) * .22 * (S0 && S0.vol != null ? S0.vol : .7); if (vol < .004) return; const t0 = ac.currentTime, tone = (t1, f0, f1, f2, d, ty, q) => { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f0, t1); o.frequency.linearRampToValueAtTime(f1, t1 + d * .35); o.frequency.exponentialRampToValueAtTime(f2, t1 + d); f.type = 'bandpass'; f.frequency.setValueAtTime(q, t1); f.frequency.linearRampToValueAtTime(q * 1.5, t1 + d * .4); f.Q.value = 1.1; g.gain.setValueAtTime(.0001, t1); g.gain.linearRampToValueAtTime(vol, t1 + d * .16); g.gain.exponentialRampToValueAtTime(.0003, t1 + d); o.connect(f); f.connect(g); g.connect(ac.destination); o.start(t1); o.stop(t1 + d + .02); };
    if (kind === 'miau') tone(t0, 480, 760, 420, .55, 'sawtooth', 1100); else if (kind === 'fauch') { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'highpass'; f.frequency.value = 2600; g.gain.value = vol * .7; n.connect(f); f.connect(g); g.connect(ac.destination); n.start(); } else if (kind === 'winsel') tone(t0, 900, 1300, 700, .4, 'sine', 1200); else for (let i = 0; i < 2; i++) { const k = kind === 'klein' ? 1.8 : 1; tone(t0 + i * .27, 330 * k, 430 * k, 150 * k, .17, 'sawtooth', 700 * k); } } catch (e) { /* ohne Ton */ } }
  /** Haustier-Arten aus js/pets.js auf die neuen Körper abbilden (Farbnummer bleibt gleich) */
  const ALLE = ['hund_gross', 'hund_lab', 'hund_klein'].flatMap(f => [0, 1, 2, 3].map(c => [f, c])), PET = { dog: [['hund_lab', 0], ['hund_lab', 2], ['hund_gross', 1], ['hund_gross', 2], ['hund_klein', 0]], cat: [['katze', 0], ['katze', 1], ['katze', 2], ['katze', 3], ['katze', 4]] };
  for (const x of ALLE) if (!PET.dog.some(y => y[0] === x[0] && y[1] === x[1])) PET.dog.push(x);   // Straßenhunde: alle übrigen Felle
  const pet = (kind, ci, s) => { const l = PET[kind], q = l && l[(ci | 0) % l.length]; return q ? make(q[0], q[1], (s || 1) * (kind === 'cat' ? 1.12 : q[0] === 'hund_klein' ? 1.05 : .92)) : null; };
  RW.Tiere = { make, pet, laut, load, FORM, PET };
})(typeof window !== 'undefined' ? window : globalThis);
