/* Licht & Tiefe ohne Nachbearbeitung (läuft auf Handy und PC): Gegenlicht (Rim) aus der Horizontfarbe der Welt und weiche Kontaktschatten unter Zotik und Gegnern. */
import * as T from 'three';
export function createLicht(scene, touch) {
  const rim = new T.DirectionalLight(0xffffff, 0); scene.add(rim, rim.target);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(cv), geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false });
  const N = touch ? 8 : 14, pool = []; for (let i = 0; i < N; i++) { const m = new T.Mesh(geo, mat); m.visible = false; m.renderOrder = 2; m.frustumCulled = false; scene.add(m); pool.push(m); }
  /* Stimmung: Lichtinseln (warmer Schein am Boden unter Lampen, Brunnen, Pilzen), Lichtkegel durch die Baumkronen, Farbflecken im Boden – alles flache, billige Flächen */
  const rtex = (st) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [o, a] of st) q.addColorStop(o, `rgba(255,255,255,${a})`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) };
  const tIs = rtex([[0, .9], [.35, .5], [.7, .16], [1, 0]]), tFl = rtex([[0, .5], [.6, .25], [1, 0]]);
  const sk = document.createElement('canvas'); sk.width = 16; sk.height = 128; { const x = sk.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.25, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 16, 128); const h = x.createLinearGradient(0, 0, 16, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = h; x.fillRect(0, 0, 16, 128) }
  const tSk = new T.CanvasTexture(sk);
  const addM = (tex, col, op) => new T.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -3, side: T.DoubleSide });
  const nI = touch ? 6 : 10, isl = [], nK = touch ? 5 : 9, kg = [], nF = touch ? 18 : 27, fl = [];
  for (let i = 0; i < nI; i++) { const m = new T.Mesh(geo, addM(tIs, 0xffc070, .8)); m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); isl.push(m) }
  const kgeo = new T.PlaneGeometry(1, 1); kgeo.translate(0, .5, 0);
  for (let i = 0; i < nK; i++) { const m = new T.Mesh(kgeo, addM(tSk, 0xfff0c0, .0)); m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); kg.push(m) }
  const fgeo = geo;
  for (let i = 0; i < nF; i++) { const m = new T.Mesh(fgeo, new T.MeshBasicMaterial({ map: tFl, color: 0x000000, transparent: true, opacity: .0, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1.5 })); m.visible = false; m.renderOrder = 1; m.frustumCulled = false; scene.add(m); fl.push(m) }
  let lamps = [], scanT = -9, tm = 0, mood = { warm: 0xffc070, patch: [0x0d3a22, 0x8acb60], k: 1 }; const wp = new T.Vector3();
  const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x) };
  /* Stoffe: Wasser, Metall, Glas und Stein bekommen klar verschiedene Oberflächen (nur Materialwerte, keine zusätzlichen Zeichenaufrufe). Jedes Material wird einmal eingestuft. */
  let hot = false; const done = new WeakSet(), wat = [], hsl = {}; let nSt = { wasser: 0, metall: 0, glas: 0, stein: 0 };
  /* Wasseroberfläche: laufende Wellen (Normalen), Himmelsspiegelung nach Fresnel und Glitzerpunkte – nur Material, keine Nachbearbeitung nötig */
  const WT = { value: 0 }; let wfx = 0;
  function wasserFx(m, c) {
    m.userData.wfx = 1; const WC = { value: c || [0, 0, 0] }; wfx++; const prev = m.onBeforeCompile;
    m.onBeforeCompile = sh => { if (prev) prev(sh); sh.uniforms.wT = WT; sh.uniforms.wC = WC;
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform float wT; uniform vec3 wC; varying vec3 vWP;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `
  vec2 wp = vWP.xz; float w1 = wp.x * 2.6 + wT * 1.5, w2 = wp.y * 2.3 - wT * 1.2, w3 = (wp.x + wp.y) * 4.7 + wT * 2.3, w4 = (wp.x - wp.y) * 7.9 - wT * 3.1;
  vec2 wg = vec2(cos(w1) * 2.6 + cos(w3) * 3.0 + cos(w4) * 2.4, cos(w2) * 2.3 + cos(w3) * 3.0 - cos(w4) * 2.4) * .045;
  float wfo = 0.0;
  if (wC.z > 0.0) for (int i = 0; i < 4; i++) { float an = float(i) * 1.5708; vec2 pc = wC.xy + vec2(cos(an), sin(an)) * wC.z * .34; vec2 dv = wp - pc; float dd = length(dv);   /* Ringe und Spritzer, wo die Strahlen auftreffen */
    float rg = sin(dd * 26.0 - wT * 5.5 + float(i)) * exp(-dd * 2.6) * smoothstep(0.0, .12, dd); wg += normalize(dv + 1e-4) * rg * .55; wfo += exp(-dd * dd * 40.0) * (.55 + .45 * sin(wT * 9.0 + float(i) * 2.0)) + max(rg, 0.0) * .35; }
  normal = normalize(normal + (viewMatrix * vec4(wg.x, 0.0, wg.y, 0.0)).xyz);
  float wfr = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 2.5);
  totalEmissiveRadiance += vec3(.12, .36, .7) * wfr * .4 + vec3(.8, .92, 1.0) * wfo * .45;
  float wsp = smoothstep(.55, 1.0, sin(w1 * 2.1 + w4) * sin(w2 * 2.7 - w3) * .5 + .5); wsp = wsp * wsp * wsp; totalEmissiveRadiance += vec3(1.0, .97, .88) * wsp * .45;   /* weiche, feine Glitzer statt harter Flecken */
  #include <emissivemap_fragment>`) };
    m.customProgramCacheKey = () => 'wfx'; m.needsUpdate = true;
  }
  function stoff(m, isW, o) {
    if (!m || done.has(m) || !m.isMeshStandardMaterial || m.skinning || m.isShaderMaterial || m.userData.eyes) return; if (m.map && !m.map.image) return; done.add(m);
    const c = m.color; if (!c) return;
    if (hot && m.map && /^(House_mat|Scene_-_Root|Fantasy_House|Church|House_detail)/.test(m.name)) { c.multiply(new T.Color(.68, .8, .84)); m.envMapIntensity = Math.min(m.envMapIntensity, .3) }   /* Haus-Modelle mit grellem Rot (Valdoria, Ziegelwände) nicht glühen lassen */
    if (m.map && m.map.name === 'brick') { c.multiply(new T.Color(.74, .64, .58)); m.roughness = Math.max(m.roughness, .9); m.envMapIntensity = Math.min(m.envMapIntensity, .2) }   /* Ziegel-Foto ist grell rot/gelb: abgedunkelt und entsättigt, damit Wände nicht glühen */ c.getHSL(hsl); const op = m.transparent ? m.opacity : 1, blue = c.b >= c.r * 1.15 && c.b > .25;
    if (m.metalness >= .5 && op > .9) { const hi = m.metalness >= .75; m.envMapIntensity = Math.max(m.envMapIntensity, hi ? 2.8 : 2.0); if (hi) { m.metalness = .95; if (m.emissive && m.emissive.getHex() && !m.userData.emD) { m.userData.emD = 1; m.emissiveIntensity *= .2 } }   /* Selbstleuchten würde die Spiegelung zudecken */ m.roughness = Math.min(hi ? .26 : .4, Math.max(.12, m.roughness)); nSt.metall++ }   /* Messing/Silber spiegeln die Umgebung klar */
    else if (m.transparent && op >= .6 && op < .9 && hsl.l < .2 && m.roughness <= .1) { m.envMapIntensity = 2.6; m.metalness = .85; m.opacity = Math.min(op, .72); nSt.glas++ }   /* dunkles Fensterglas: spiegelt den Himmel */
    else if (isW || (m.transparent && op >= .5 && op <= .92 && blue)) { if (!m.userData.wfx && m.name !== 'zotik') { let c = null; if (o && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), sx = bb.max.x - bb.min.x; if (sx > 3 && sx < 8 && bb.max.y - bb.min.y < 3.2) c = [(bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, sx / 2] } wasserFx(m, c) }
      if (isW) { m.roughness = .05; m.metalness = .12; m.envMapIntensity = 1.0; nSt.wasser++ } else { m.roughness = .05; m.metalness = Math.min(m.metalness, .12); m.envMapIntensity = 1.0; if (m.emissiveIntensity > 0) wat.push([m, m.emissiveIntensity]); nSt.wasser++ } }
    else if (m.transparent && op < .6 && !m.map && m.blending === T.NormalBlending && m.depthWrite !== false && m.roughness <= .4) { m.roughness = .04; m.envMapIntensity = 1.7; nSt.glas++ }
    else if (!m.transparent && m.metalness < .2 && m.roughness >= .7 && (m.map || m.vertexColors || (hsl.s < .22 && hsl.l > .25 && hsl.l < .85)) && m.emissive.getHex() === 0) { m.roughness = .96; m.envMapIntensity = Math.min(m.envMapIntensity, .25); nSt.stein++ }
  }
  function scan() { lamps = []; scene.traverse(o => { if (o.isMesh) { const mt = o.material; if (Array.isArray(mt)) mt.forEach(x => stoff(x, o.name === 'wasser', o)); else stoff(mt, o.name === 'wasser', o) } if (!o.isSprite || !o.visible || !o.material || o.material.blending !== T.AdditiveBlending || o.material.opacity < .25) return; const sc = o.scale.x; if (sc < .8 || sc > 7) return; o.getWorldPosition(wp); lamps.push({ x: wp.x, y: wp.y, z: wp.z, c: o.material.color.getHex(), s: sc }) }) }

  /* Bodenleben: Grasbüschel, Blumen und Steine als Instanzen rund um Zotik (3 Zeichenaufrufe), je Welt in deren Farben */
  const LR = 24, LC = 2.4, LN = Math.ceil(LR * 2 / LC) | 0, LT = LN * LN; let lf = null, lfCell = [1e9, 1e9], lfT = 0;
  const tuft = (() => { const P = [], C = []; let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;   /* Büschel aus 9 schmalen, leicht gebogenen Halmen */
    for (let b = 0; b < 9; b++) { const a = R() * 6.283, d = R() * .16, x = Math.cos(a) * d, z = Math.sin(a) * d, ta = R() * 6.283, w = .028 + R() * .014, h = .38 + R() * .5, lean = .05 + R() * .16, ca = Math.cos(R() * 3.14), sa = Math.sin(R() * 3.14), tx = x + Math.cos(ta) * lean, tz = z + Math.sin(ta) * lean;
      P.push(x - ca * w, 0, z - sa * w, x + ca * w, 0, z + sa * w, tx, h, tz); C.push(.4, .4, .4, .4, .4, .4, 1.2, 1.2, 1.2) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeNormals ? 0 : 0; g.computeVertexNormals(); return g })();
  const bloom = (() => { const g = new T.SphereGeometry(.11, 6, 4); g.translate(0, .46, 0); const st = new T.CylinderGeometry(.012, .012, .46, 4); st.translate(0, .23, 0); const P = [], C = [], I = []; let o = 0;
    for (const [q, c] of [[st, [.25, .5, .2]], [g, [1, 1, 1]]]) { const p = q.attributes.position.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); C.push(...c) } const ix = q.index.array; for (let i = 0; i < ix.length; i++) I.push(ix[i] + o); o += p.length / 3 }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('color', new T.Float32BufferAttribute(C, 3)); r.setIndex(I); r.computeVertexNormals(); return r })();
  const rockG = new T.IcosahedronGeometry(.22, 0).scale(1, .6, .85);
  const mkLife = (geo, mat) => { const im = new T.InstancedMesh(geo, mat, LT); im.frustumCulled = false; im.visible = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.castShadow = false; im.receiveShadow = false; scene.add(im); return im };
  const swayU = { value: 0 }, gMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  gMat.onBeforeCompile = sh => { sh.uniforms.uT = swayU; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT * 1.7 + instanceMatrix[3].x * .6 + instanceMatrix[3].z * .4) * .10 * position.y * position.y; transformed.z += cos(uT * 1.3 + instanceMatrix[3].z * .5) * .07 * position.y * position.y;') };
  const lG = mkLife(tuft, gMat), lF = mkLife(bloom, new T.MeshLambertMaterial({ vertexColors: true })), lS = mkLife(rockG, new T.MeshStandardMaterial({ roughness: .95, metalness: 0, color: 0x8a8a8a }));
  const dm = new T.Matrix4(), dq = new T.Quaternion(), dp = new T.Vector3(), ds = new T.Vector3(), up = new T.Vector3(0, 1, 0), cc = new T.Color();
  const h2 = (a, b, c) => { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x) };
  function lifeFill(pl, hgt) {
    const ci = Math.floor(pl.x / LC), ck = Math.floor(pl.z / LC), half = LN / 2 | 0, g0 = new T.Color(lf.grass[0]), g1 = new T.Color(lf.grass[1]), fl = lf.flow.map(c => new T.Color(c));
    for (let dx = -half; dx < half; dx++) for (let dz = -half; dz < half; dz++) {
      const cx = ci + dx, cz = ck + dz, slot = (((cx % LN) + LN) % LN) * LN + (((cz % LN) + LN) % LN), r1 = h2(cx, cz, 1), r2 = h2(cx, cz, 2), r3 = h2(cx, cz, 3), r4 = h2(cx, cz, 4);
      const x = (cx + r1) * LC, z = (cz + r2) * LC, d = Math.hypot(x - pl.x, z - pl.z), fade = d > LR * .55 ? Math.max(0, 1 - (d - LR * .55) / (LR * .45)) : 1, y = hgt(x, z);
      const ok = r3 < lf.dens && fade > 0 && Math.abs(x) + Math.abs(z) > 0;
      dq.setFromAxisAngle(up, r4 * 6.283);
      dp.set(x, y - .02, z); ds.setScalar(ok ? (.7 + r3 * .9 / Math.max(.2, lf.dens)) * fade * lf.k : 0); dm.compose(dp, dq, ds); lG.setMatrixAt(slot, dm); lG.setColorAt(slot, cc.copy(g0).lerp(g1, r4));
      const bf = ok && r4 < lf.bl, rock = !bf && r4 > 1 - lf.st && fade > 0;
      dp.set(x + (r2 - .5) * 1.3, hgt(x + (r2 - .5) * 1.3, z + (r1 - .5) * 1.3) - .01, z + (r1 - .5) * 1.3); ds.setScalar(bf ? (.8 + r1 * .6) * fade : 0); dm.compose(dp, dq, ds); lF.setMatrixAt(slot, dm); lF.setColorAt(slot, cc.copy(fl[(r2 * 7 | 0) % fl.length]).multiplyScalar(1.1));
      dp.set(x - (r2 - .5) * 1.6, hgt(x - (r2 - .5) * 1.6, z - (r1 - .5) * 1.6) + .04, z - (r1 - .5) * 1.6); ds.setScalar(rock ? (.5 + r3 * 1.1) * fade : 0); dm.compose(dp, dq, ds); lS.setMatrixAt(slot, dm); lS.setColorAt(slot, cc.setHex(lf.stone).multiplyScalar(.75 + r1 * .5));
    }
    for (const im of [lG, lF, lS]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true }
  }
  const v = new T.Vector3(); let on = true, rk = .5;
  return {
    pool,
    mood(m) { Object.assign(mood, m) },
    rescan() { scanT = -9 },
    life(c) { lf = c ? Object.assign({ grass: [0x3a6a3a, 0x6a9a4a], flow: [0xffd060, 0xff8aa0], stone: 0x8a8a8a, dens: .9, bl: .22, st: .1, k: 1 }, c) : null; lfCell = [1e9, 1e9]; lG.visible = lF.visible = lS.visible = !!lf },
    stoffe: nSt, wasserTick(t) { WT.value = t; for (let i = 0; i < wat.length; i++) wat[i][0].emissiveIntensity = wat[i][1] * (.88 + .12 * Math.sin(t * 1.4 + i * 1.7)) },
    atmos(a) { const h = a.hor || [.5, .5, .5]; hot = h[0] > h[2] + .25; rim.color.setRGB(Math.min(1, .35 + h[0] * 1.2), Math.min(1, .35 + h[1] * 1.2), Math.min(1, .4 + h[2] * 1.2)); rk = a.rim != null ? a.rim : 1.5; if (a.hemi) { mood.patch = [new T.Color(a.hemi[1]).multiplyScalar(.7).getHex(), new T.Color(a.hemi[0]).lerp(new T.Color(0xcfe890), .5).getHex()] } scanT = -9 },
    set on(x) { on = x; lG.visible = lF.visible = lS.visible = x && !!lf; if (!x) { rim.intensity = 0; pool.concat(isl, kg, fl).forEach(m => m.visible = false) } },
    update(camera, pl, hgt, list) {
      if (!on) return;
      v.set(pl.x - camera.position.x, 0, pl.z - camera.position.z).normalize();
      rim.position.set(pl.x + v.x * 40, pl.y + 26, pl.z + v.z * 40); rim.target.position.set(pl.x, pl.y + 1, pl.z); rim.intensity = rk * (touch ? .9 : 1);
      let i = 0;
      const put = (x, z, r, y0) => { if (i >= N) return; const m = pool[i++], gy = hgt(x, z), h = Math.max(0, (y0 == null ? gy : y0) - gy); m.visible = true; m.position.set(x, gy + .04, z); const s = r * 2.3 * (1 + h * .08); m.scale.set(s, 1, s); m.material.opacity = 1 };
      put(pl.x, pl.z, 1.0, pl.y);
      if (list) { const c = []; for (const e of list) { if (e.dead || !e.m.root.visible) continue; const d = (e.x - pl.x) ** 2 + (e.z - pl.z) ** 2; if (d < 900) c.push([d, e]) } c.sort((a, b) => a[0] - b[0]); for (const [, e] of c) put(e.x, e.z, (e.rad || .6) * (e.d && e.d.sc ? 1 : 1), e.m.root.position.y) }
      for (; i < N; i++) pool[i].visible = false;
      swayU.value = tm; if (lf) { const ci = Math.floor(pl.x / LC), ck = Math.floor(pl.z / LC); if (ci !== lfCell[0] || ck !== lfCell[1]) { lfCell = [ci, ck]; lifeFill(pl, hgt) } }
      tm += .016; if (tm - scanT > 4) { scanT = tm; scan() } if (wat.length || wfx) this.wasserTick(tm)
      /* Lichtinseln: die nächsten Lichtquellen bekommen einen warmen Fleck am Boden */
      const near = lamps.filter(l => (l.x - pl.x) ** 2 + (l.z - pl.z) ** 2 < 1600 && l.y - hgt(l.x, l.z) > .4).sort((a, b) => ((a.x - pl.x) ** 2 + (a.z - pl.z) ** 2) - ((b.x - pl.x) ** 2 + (b.z - pl.z) ** 2));
      for (let j = 0; j < nI; j++) { const m = isl[j], l = near[j]; if (!l) { m.visible = false; continue } m.visible = true; const r = Math.max(3, l.s * 1.5) * mood.k; m.position.set(l.x, hgt(l.x, l.z) + .06, l.z); m.scale.set(r * 2, 1, r * 2); m.material.color.setHex(mood.warm); m.material.opacity = .5 }
      /* Lichtkegel: schräge, ganz zarte Schäfte um Zotik herum, atmen langsam */
      const ld = mood.dir || [-.4, .5, -.7];
      for (let j = 0; j < nK; j++) { const m = kg[j], a = j / nK * 6.283 + Math.floor(pl.x / 40) * .7, r = 9 + rnd(j, 3) * 16, x = pl.x + Math.sin(a) * r, z = pl.z + Math.cos(a) * r; m.visible = true; const gy = hgt(x, z); m.position.set(x, gy, z); const h = 9 + rnd(j, 5) * 6; m.scale.set(1.6 + rnd(j, 7) * 1.4, h, 1); m.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), -ld[0] * .6); m.material.opacity = (.10 + .07 * Math.sin(tm * .6 + j * 2)) * mood.k }
      /* Farbflecken im Boden: tiefes Grün und warme Lichtungen wechseln sich ab, damit die Wiese nicht eine Fläche ist */
      const pc = nF / 9 | 0, ci = Math.floor(pl.x / 20), ck = Math.floor(pl.z / 20);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const cx = ci + dx, cz = ck + dz, slot = (((cx % 3) + 3) % 3) * 3 + (((cz % 3) + 3) % 3);
        for (let k2 = 0; k2 < pc; k2++) { const m = fl[slot * pc + k2]; if (!m) continue; const x = (cx + rnd(cx * 7 + k2, cz)) * 20, z = (cz + rnd(cx, cz * 5 + k2 + 1)) * 20, k = rnd(cx + k2 * 3, cz * 2 - k2); m.visible = true; m.position.set(x, hgt(x, z) + .03, z); const s2 = 6 + k * 9; m.scale.set(s2, 1, s2); m.material.color.setHex(k > .5 ? mood.patch[1] : mood.patch[0]); m.material.opacity = k > .5 ? .13 : .24 } }
    }
  };
}
