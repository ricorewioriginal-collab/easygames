/* Urwaldlager – Darstellung: Renderer, Qualität, Kulissen (Dschungel / TV-Studio), Effekte */
(function () {
  'use strict';
  const UL = window.UL, T = THREE;
  const R = UL.R = {};
  const lin = c => new T.Color(c);
  R.lin = lin;

  // ---------- Renderer und Nachbearbeitung (Umgebungsverdeckung, Glühen, Filmfarben, Kantenglättung) ----------
  const Farbe = `uniform vec3 schatten, licht; uniform float satt, kontrast, vign, korn, nass; uniform float zeit;
    void mainImage(const in vec4 c, const in vec2 uv, out vec4 o) {
      vec3 k = c.rgb; float l = dot(k, vec3(.2126, .7152, .0722));
      k = mix(vec3(l), k, satt); k = mix(k, k * k * (3. - 2. * k), kontrast);
      k *= mix(schatten, licht, smoothstep(0.05, .75, l));
      vec2 q = uv - .5; k *= 1. - vign * smoothstep(.12, .72, dot(q, q) * 1.9);
      k += (fract(sin(dot(uv * 913. + zeit, vec2(12.9898, 78.233))) * 43758.5453) - .5) * korn;
      o = vec4(clamp(k, 0., 1.), c.a); }`;
  R.look = { satt: 1.02, kontrast: 0.3, vign: 0.32, korn: 0.008, schatten: [0.95, 0.99, 1.04], licht: [1.03, 1.0, 0.95], bloom: 0.55, belichtung: 1 };
  R.init = () => {
    const cv = document.getElementById('gl');
    const q = R.quality();
    const r = R.renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' });
    r.toneMapping = T.NoToneMapping; r.toneMappingExposure = 1; r.info.autoReset = false;
    r.shadowMap.enabled = q !== 'low';
    r.shadowMap.type = T.PCFShadowMap;
    R.pixel = q === 'low' ? 0.75 : q === 'mid' ? Math.min(1.35, devicePixelRatio) : Math.min(2, devicePixelRatio);
    R.scale = 1;
    const c = R.comp = new T.EffectComposer(r, { frameBufferType: T.HalfFloatType, multisampling: 0 });
    const leer = new T.Scene(), cam = new T.PerspectiveCamera();
    R.pRender = new T.RenderPass(leer, cam); c.addPass(R.pRender);
    if (q === 'high' && UL.query.get('ao') !== '0') {
      const ao = R.pAO = new T.N8AOPostPass(leer, cam, 4, 4), k = ao.configuration; k.aoRadius = 1.1; k.distanceFalloff = 0.8; k.intensity = 2.6; k.color = new T.Color(0x0c0f08); k.halfRes = true; k.gammaCorrection = false; k.aoSamples = 12; k.denoiseSamples = 6; k.denoiseRadius = 10; c.addPass(ao);
    }
    const ton = new T.ToneMappingEffect({ mode: T.ToneMappingMode.ACES_FILMIC }), U = new Map(Object.entries({ schatten: new T.Vector3(1, 1, 1), licht: new T.Vector3(1, 1, 1), satt: 1, kontrast: 0, vign: 0, korn: 0, nass: 0, zeit: 0 }).map(([n, v]) => [n, new T.Uniform(v)]));
    const farbe = R.eFarbe = new T.Effect('Filmfarbe', Farbe, { uniforms: U });
    if (q !== 'low') { R.eBloom = new T.BloomEffect({ luminanceThreshold: 1.1, luminanceSmoothing: 0.35, intensity: R.look.bloom, mipmapBlur: true, radius: 0.72, levels: q === 'high' ? 7 : 5 }); c.addPass(new T.EffectPass(cam, R.eBloom, ton)); }
    else c.addPass(new T.EffectPass(cam, ton));
    c.addPass(new T.EffectPass(cam, farbe));
    if (q !== 'low') c.addPass(new T.EffectPass(cam, new T.SMAAEffect({ preset: q === 'high' ? T.SMAAPreset.HIGH : T.SMAAPreset.MEDIUM })));
    R.resize();
    addEventListener('resize', R.resize);
    addEventListener('orientationchange', () => setTimeout(R.resize, 200));
  };
  R.quality = () => {
    const s = UL.settings.quality;
    if (s !== 'auto') return s;
    return UL.mobile ? 'mid' : 'high';
  };
  R.resize = () => {
    const w = innerWidth, h = innerHeight;
    R.renderer.setPixelRatio(R.pixel * R.scale);
    R.renderer.setSize(w, h, false); R.comp.setSize(w, h, false);
    R.aspect = w / h;
    if (R.stage && R.stage.camera) { R.stage.camera.aspect = R.aspect; R.fitFov(R.stage.camera); R.stage.camera.updateProjectionMatrix(); }
    document.documentElement.classList.toggle('portrait', UL.portrait());
    UL.emit('resize');
  };
  // Hochformat: Blickwinkel weiter, damit genug zu sehen ist
  R.fitFov = (cam) => { const base = cam.userData.fov || 55; cam.userData.fov = base; cam.fov = R.aspect < 1 ? Math.min(85, base * (1 + (1 - R.aspect) * 0.75)) : base; };
  R.camera = (fov = 55, near = 0.1, far = 400) => { const c = new T.PerspectiveCamera(fov, R.aspect || 1.6, near, far); c.userData.fov = fov; R.fitFov(c); c.updateProjectionMatrix(); return c; };

  // Bühne wechseln: { scene, camera, update(dt), dispose() }
  R.set = (stage) => {
    if (R.stage && R.stage.dispose) try { R.stage.dispose(); } catch (e) { console.error(e); }
    R.stage = stage;
    if (UL.Audio && UL.Audio.rain) UL.Audio.rain(stage && stage.rainLvl || 0);
    if (stage && stage.camera) { stage.camera.aspect = R.aspect; R.fitFov(stage.camera); stage.camera.updateProjectionMatrix(); }
  };
  // Bildrate beobachten und Auflösung anpassen
  let acc = 0, frames = 0;
  R.adapt = (dt) => {
    acc += dt; frames++;
    if (acc < 2.5) return;
    const fps = frames / acc; acc = 0; frames = 0;
    if (UL.settings.quality !== 'auto') return;
    if (fps < 26 && R.pAO && R.pAO.enabled) { R.pAO.enabled = false; return; }
    if (fps < 32 && R.scale > 0.6) { R.scale = Math.max(0.6, R.scale - 0.12); R.resize(); }
    else if (fps > 56 && R.scale < 1) { R.scale = Math.min(1, R.scale + 0.08); R.resize(); }
  };
  R.shake = 0;
  R.render = (dt) => {
    const s = R.stage; if (!s || !s.scene || !s.camera) return;
    if (R.shake > 0 && UL.settings.shake) {
      R.shake = Math.max(0, R.shake - dt * 2.5);
      const k = R.shake * 0.12; s.camera.position.x += (Math.random() - 0.5) * k; s.camera.position.y += (Math.random() - 0.5) * k;
    }
    const c = s.camera, L = Object.assign({}, R.look, s.look || {}), u = R.eFarbe.uniforms;
    if (s.leftNear !== c.near && c.near < 0.05) { c.near = 0.05; c.updateProjectionMatrix(); } s.leftNear = c.near;
    R.comp.setMainScene(s.scene); R.comp.setMainCamera(c); if (R.pAO) { R.pAO.scene = s.scene; R.pAO.camera = c; }
    for (const k of ['satt', 'kontrast', 'vign', 'korn']) u.get(k).value = L[k]; u.get('schatten').value.fromArray(L.schatten); u.get('licht').value.fromArray(L.licht); u.get('zeit').value = (s.time || 0) % 7;
    R.renderer.toneMappingExposure = L.belichtung; if (R.eBloom) R.eBloom.intensity = L.bloom;
    const so = s.env && s.env.lights && s.env.lights.sun; if (so && so.castShadow) { so.shadow.autoUpdate = false; s.bildNr = (s.bildNr || 0) + 1; if (s.bildNr < 4 || s.bildNr % (R.quality() === 'high' ? 2 : 3) === 0) so.shadow.needsUpdate = true; }
    R.renderer.info.reset(); R.comp.render(dt);
  };

  // ---------- Grundbausteine ----------
  const matC = new Map();
  // Oberflächen: Fotostruktur (Holz, Fels, Putz, Rinde …) von drei Seiten auf jedes Kulissenteil gelegt, samt Relief und Rauheit
  const MITTE = { rinde: 0.107, wald: 0.115, moosgras: 0.05, schlamm: 0.099, fels: 0.155, sand: 0.18, holz: 0.305, mauer: 0.2, pflaster: 0.146, putz: 0.053 };
  const pbrC = new Map();
  R.pbr = (name, art = 'd') => {
    const k = name + '_' + art; if (pbrC.has(k)) return pbrC.get(k);
    const t = new T.TextureLoader().load((UL.base || '') + 'textures/pbr/' + k + (name === 'wasser' ? '.jpg' : '.webp')); if (art === 'd') t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = R.quality() === 'low' ? 1 : 8; t.userData = { keep: true }; pbrC.set(k, t); return t;
  };
  R.grain = (m, scale = 0.55, art = 'putz', relief = 0.8, staerke = 0.8, fest = false) => {
    m.userData.korn = [scale, art, relief, staerke]; const d = R.pbr(art, 'd'), n = R.pbr(art, 'n'), low = R.quality() === 'low';
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { grT: { value: d }, grB: { value: n } });
      sh.vertexShader = 'varying vec3 grP; varying vec3 grN;\n' + (fest ? 'attribute vec3 gp; attribute vec3 gn;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', fest ? '#include <begin_vertex>\n grP = gp; grN = gn;' : '#include <begin_vertex>\n { vec3 gs = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));\n #ifdef USE_INSTANCING\n gs *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));\n #endif\n grP = position * gs + fract(modelMatrix[3].xyz * vec3(.37,.19,.53)) * 3.; grN = normal; }');
      sh.fragmentShader = 'uniform sampler2D grT, grB; uniform mat3 normalMatrix; varying vec3 grP; varying vec3 grN; float grL;\n' + sh.fragmentShader.replace('uniform mat3 normalMatrix;\nuniform mat3 normalMatrix;', 'uniform mat3 normalMatrix;')
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 grW = pow(abs(normalize(grN)), vec3(6.)); grW /= grW.x + grW.y + grW.z; vec3 grQ = grP * ${scale.toFixed(3)};
        { vec3 q = ${low ? 'texture2D(grT, grW.y > .5 ? grQ.xz : grW.x > .5 ? grQ.zy : grQ.xy).rgb' : 'texture2D(grT, grQ.zy).rgb * grW.x + texture2D(grT, grQ.xz).rgb * grW.y + texture2D(grT, grQ.xy).rgb * grW.z'} / ${MITTE[art].toFixed(3)};
          grL = dot(q, vec3(.3, .55, .15)); diffuseColor.rgb *= mix(vec3(1.), clamp(mix(vec3(grL), q, .35), .12, 2.4), ${staerke.toFixed(2)}); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * (1.18 - .22 * grL), .06, 1.);')
        .replace('#include <normal_fragment_maps>', low ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
        { vec2 a = texture2D(grB, grQ.zy).xy * 2. - 1., b = texture2D(grB, grQ.xz).xy * 2. - 1., c = texture2D(grB, grQ.xy).xy * 2. - 1.;
          vec3 dn = vec3(0., a.y, a.x) * grW.x + vec3(b.x, 0., b.y) * grW.y + vec3(c.x, c.y, 0.) * grW.z; normal = normalize(normal + normalize(normalMatrix * (dn + 1e-5)) * length(dn) * ${relief.toFixed(2)}); }`);
    };
    m.customProgramCacheKey = () => 'ober' + scale + art + relief + staerke + low + fest; return m;
  };
  // Feste Kulissenteile gleichen Materials zu einem Netz bündeln (spart hunderte Zeichenaufrufe). userData.frei = bleibt einzeln
  const festC = new Map();
  R.buendeln = (root) => {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), v = new T.Vector3(), sc = new T.Vector3();
    root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.userData.frei || o.userData.update || o.children.length || o.onBeforeRender !== T.Object3D.prototype.onBeforeRender) return; const m = o.material; if (!m.isMeshStandardMaterial || m.transparent || m.map || m.alphaTest || m.vertexColors || !m.userData.korn) return; for (let p = o.parent; p && p !== root; p = p.parent) if (p.userData.frei) return; const k = m.uuid + (o.castShadow ? 1 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(o); });
    for (const l of by.values()) {
      if (l.length < 2) continue; const m = l[0].material, gs = l.map(o => {
        const g0 = o.geometry, g = new T.BufferGeometry(), M = inv.clone().multiply(o.matrixWorld); g.setAttribute('position', g0.attributes.position.clone()); g.setAttribute('normal', g0.attributes.normal.clone()); if (g0.index) g.setIndex(g0.index.clone()); const n = g.attributes.position.count, gp = new Float32Array(n * 3), e = o.matrixWorld.elements; sc.set(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])); const f = [e[12] * 0.37, e[13] * 0.19, e[14] * 0.53].map(x => (x - Math.floor(x)) * 3);
        for (let i = 0; i < n; i++) { v.fromBufferAttribute(g.attributes.position, i).multiply(sc); gp[i * 3] = v.x + f[0]; gp[i * 3 + 1] = v.y + f[1]; gp[i * 3 + 2] = v.z + f[2]; } g.setAttribute('gp', new T.BufferAttribute(gp, 3)); g.setAttribute('gn', g0.attributes.normal.clone()); g.applyMatrix4(M); if (M.determinant() < 0 && g.index) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } } return g.index ? g.toNonIndexed() : g;
      });
      const G = T.mergeGeometries(gs); if (!G) continue; const q = T.mergeVertices(G, 1e-5); gs.forEach(g => g.dispose()); G.dispose(); if (!festC.has(m)) { const c = R.grain(m.clone(), ...m.userData.korn, true); c.userData.keep = true; festC.set(m, c); }
      const o = new T.Mesh(q, festC.get(m)); o.castShadow = l[0].castShadow; o.receiveShadow = true; root.add(o); l.forEach(x => x.parent.remove(x));
    }
  };
  const muted = c => { const k = lin(c), g = k.r * 0.3 + k.g * 0.55 + k.b * 0.15; return k.lerp(new T.Color(g, g, g), 0.18); };
  // Welche Oberfläche passt zur Farbe? Braun = Holz, Grau = Stein, sehr dunkel oder bunt = lackiert/Stoff
  const artVon = c => { const h = {}; new T.Color(c).getHSL(h, T.SRGBColorSpace); if (h.l < 0.12) return 'lack'; if (h.h > 0.025 && h.h < 0.135 && h.s > 0.18 && h.l < 0.74) return 'holz'; if (h.h > 0.5 && h.h < 0.78 && h.s < 0.2 && h.l > 0.3 && h.l < 0.85) return 'metall'; if (h.s < 0.16 && h.l < 0.72) return 'fels'; return 'lack'; };
  const OBER = { holz: ['holz', 0.62, 0.9, 0.95, 0.74, 0], fels: ['fels', 0.4, 0.9, 0.8, 0.9, 0], lack: ['putz', 0.5, 0.25, 0.35, 0.48, 0], metall: ['putz', 0.7, 0.2, 0.45, 0.36, 0.85], stoff: ['putz', 1.6, 0.5, 0.4, 0.95, 0], erde: ['schlamm', 0.4, 1, 0.9, 0.95, 0], rinde: ['rinde', 0.5, 1.1, 0.95, 0.9, 0], mauer: ['mauer', 0.45, 1.1, 0.95, 0.9, 0], sand: ['sand', 0.4, 0.8, 0.9, 0.95, 0], pflaster: ['pflaster', 0.5, 1.1, 0.95, 0.85, 0] };
  R.mat = (c, opts) => {
    const k = c + JSON.stringify(opts || {});
    if (!matC.has(k)) { const o = Object.assign({}, opts || {}), O = OBER[o.art || artVon(c)]; delete o.art; matC.set(k, R.grain(new T.MeshStandardMaterial(Object.assign({ color: muted(c), roughness: O[4], metalness: O[5] }, o)), O[1], O[0], O[2], O[3])); }
    return matC.get(k);
  };
  // Nasser Schlamm (glänzend, dunkler Rand) und Autolack
  R.schlamm = (c = 0x4a3018) => R.mat(c, { art: 'erde', roughness: 0.22, envMapIntensity: 1.3 });
  const lackC = {}; R.lack = c => { if (!lackC[c]) { const m = lackC[c] = new T.MeshPhysicalMaterial({ color: lin(c), roughness: 0.42, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.12 }); m.userData.keep = true; } return lackC[c]; };
  R.basic = (c, opts) => new T.MeshBasicMaterial(Object.assign({ color: lin(c) }, opts || {}));

  // Stern (Belohnung): flacher, dicker 5-Zack, golden leuchtend
  let starGeo = null;
  R.starGeo = () => {
    if (starGeo) return starGeo;
    const sh = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.2 : 0.5; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    starGeo = new T.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 });
    starGeo.center();
    return starGeo;
  };
  const starMat = new T.MeshStandardMaterial({ color: lin(0xffc52e), metalness: 0.85, roughness: 0.24 });
  // Sterne leuchten: heller Grundton plus Lichthof, der auch hinter Pflanzen und im Schlamm sichtbar bleibt
  starMat.emissive = lin(0x9a6204);
  let glowMat = null;
  R.starGlow = () => {
    if (!glowMat) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,230,120,1)'); g.addColorStop(0.35, 'rgba(255,200,60,.55)'); g.addColorStop(1, 'rgba(255,180,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
      glowMat = new T.SpriteMaterial({ map: new T.CanvasTexture(cv), blending: T.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, opacity: 0.6 });
    }
    return glowMat;
  };
  R.starList = null;   // während einer Prüfung: alle Sterne (für den Wegweiser am Bildrand)
  R.star = (size = 1) => {
    const m = new T.Mesh(R.starGeo(), starMat); m.scale.setScalar(size); m.castShadow = true;
    const h = new T.Sprite(R.starGlow()); h.scale.setScalar(2.4); h.renderOrder = 5; m.add(h);
    if (R.starList) R.starList.push(m);
    return m;
  };

  // Schrift-Tafel (Canvas → Textur)
  R.textTex = (lines, { w = 512, h = 256, bg = '#0b2b1c', fg = '#fff', font = 'bold 64px system-ui', accent = '#ffcf3a' } = {}) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    (Array.isArray(lines) ? lines : [lines]).forEach((l, i, a) => { c.fillStyle = i === 0 ? accent : fg; c.font = i === 0 ? font : font.replace(/\d+px/, m => Math.round(parseInt(m) * 0.6) + 'px'); const tw = c.measureText(l).width; if (tw > w * 0.84) c.font = c.font.replace(/\d+(\.\d+)?px/, m => Math.floor(parseFloat(m) * w * 0.84 / tw) + 'px'); c.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * h / (a.length + 0.6)); });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  R.sign = (lines, w = 2, h = 1, opts) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: R.textTex(lines, opts), transparent: !!(opts && opts.bg === null) }));

  // Feuer: wirbelnde Flammen (immer zur Kamera gedreht), Funken, Rauch und flackerndes Licht
  const flammenMat = () => new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, s: { value: 1 }, ph: { value: Math.random() * 40 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying vec2 v; uniform float s; void main(){ v=uv; vec4 o=modelViewMatrix*vec4(0.,0.,0.,1.); vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec4 p=o+vec4(vec3(1.,0.,0.)*position.x*s+up*position.y*s,0.); p.z+=.12*s; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform float t, ph; varying vec2 v;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 p){ float a=0.,k=.5; for(int i=0;i<4;i++){ a+=n(p)*k; p=p*2.03+7.1; k*=.5; } return a; }
      void main(){ float y=v.y, T=t*1.35+ph; vec2 q=vec2((v.x-.5)*2.,y);
        q.x+=(fb(vec2(q.x*1.6+3.,y*2.2-T*1.5))-.47)*1.25*y; float w=mix(.62,.1,pow(y,.8));
        float d=1.-abs(q.x)/w; float f=fb(vec2(q.x*3.2,y*3.-T*2.6)); float a=smoothstep(.0,.65,d+(f-.55)*1.5-y*.45)*smoothstep(0.,.07,y)*smoothstep(1.,.6,y);
        float he=clamp(a*1.5-y*.65+f*.35,0.,1.); vec3 c=mix(vec3(1.1,.12,.01),vec3(2.6,.85,.1),he); c=mix(c,vec3(4.4,2.7,.9),smoothstep(.62,1.,he)); gl_FragColor=vec4(c*a,a); }` });
  R.fire = (size = 1) => {
    const g = new T.Group(), mat = flammenMat(), geo = new T.PlaneGeometry(1.25, 1.9); geo.translate(0, 0.86, 0);
    mat.uniforms.s.value = size; const p = new T.Mesh(geo, mat); p.frustumCulled = false; p.renderOrder = 6; g.add(p);
    if (size >= 0.8) for (const [x, z] of [[-0.24, 0.1], [0.22, -0.12]]) { const m2 = flammenMat(); m2.uniforms.s.value = size * 0.68; const q = new T.Mesh(geo, m2); q.position.set(x * size, 0, z * size); q.frustumCulled = false; q.renderOrder = 6; g.add(q); }
    const light = new T.PointLight(lin(0xff8a34), 1.6, 12 * size + 3, 1.7); light.position.y = 0.95 * size; g.add(light);
    if (size >= 0.95 && R.quality() === 'high') { light.castShadow = true; g.userData.schatten = light; light.shadow.mapSize.set(512, 512); light.shadow.autoUpdate = false; light.shadow.bias = -0.004; light.shadow.normalBias = 0.05; light.shadow.camera.near = 0.3; light.shadow.radius = 3; }
    // Glutbett und Funkenflug
    const N = Math.round(26 * Math.max(0.4, size)), fp = new Float32Array(N * 3), fs = new Float32Array(N); for (let i = 0; i < N; i++) { fs[i] = Math.random(); fp[i * 3] = Math.random() * 6.28; fp[i * 3 + 1] = Math.random(); fp[i * 3 + 2] = Math.random(); }
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('ph', new T.BufferAttribute(fs, 1));
    const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: mat.uniforms.t, s: { value: size } }, vertexShader: 'attribute float ph; uniform float t,s; varying float a; void main(){ float l=fract(t*(.22+position.z*.3)+ph); vec3 p=vec3(cos(position.x+t*.7)*(.15+l*.55*position.y)+sin(t*1.7+ph*20.)*.12*l, .25+l*2.9, sin(position.x+t*.6)*(.15+l*.55*position.y))*s; a=(1.-l)*smoothstep(0.,.1,l); vec4 q=modelViewMatrix*vec4(p,1.); gl_PointSize=(20.+14.*position.y)*s/max(.6,-q.z); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(5.,1.7,.3)*a,a*smoothstep(.5,.1,d)); }' });
    const pt = new T.Points(fg, fm); pt.frustumCulled = false; g.add(pt);
    if (size >= 0.8) { const glut = new T.Mesh(new T.CircleGeometry(0.42 * size, 24), new T.MeshBasicMaterial({ color: new T.Color(3.2, 0.75, 0.12), map: R.dot(), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); glut.rotation.x = -Math.PI / 2; glut.position.y = 0.07; g.add(glut); R.rauch(g, size); }
    g.userData.update = (dt, time) => { mat.uniforms.t.value = time; g.children.forEach(c => { if (c.material && c.material.uniforms && c.material.uniforms.ph) c.material.uniforms.t.value = time; }); light.intensity = 1.5 + Math.sin(time * 13) * 0.17 + Math.sin(time * 7.3) * 0.15 + Math.sin(time * 23.1) * 0.08; if (g.userData.schatten && (g.userData.bild = (g.userData.bild || 0) + 1) % 4 === 1) light.shadow.needsUpdate = true; if (g.userData.rauch) g.userData.rauch(time); };
    g.userData.light = light;
    return g;
  };
  // Rauchfahne
  R.rauch = (g, size = 1, dicht = 0.1) => {
    const N = 9, m = [], geo = new T.PlaneGeometry(1, 1), tex = R.wolke();
    for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: 0x9a968c, rotation: i * 1.7 })); s.renderOrder = 5; g.add(s); m.push(s); } geo.dispose();
    g.userData.rauch = t => m.forEach((s, i) => { const l = (t * 0.13 + i / N) % 1; s.position.set(Math.sin(t * 0.5 + i) * 0.25 * l + l * 0.9, (0.9 + l * 4.4) * size, Math.cos(i * 2.1) * 0.3 * l); s.scale.setScalar((0.5 + l * 2.5) * size); s.material.opacity = dicht * Math.sin(Math.min(1, l * 1.6) * 3.1416 * 0.62) * (1 - l); s.material.rotation += 0.0012; });
  };
  let wolkeT = null;
  R.wolke = () => {
    if (wolkeT) return wolkeT; const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, d = Math.random() * S * 0.27, r = S * (0.08 + Math.random() * 0.15), x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, S, S); }
    wolkeT = new T.CanvasTexture(c); wolkeT.userData = { keep: true }; return wolkeT;
  };
  let barkMat = null;
  R.barkMat = () => barkMat || (barkMat = R.mat(0x8a6a4c, { art: 'rinde' }));
  // Holzscheite im Feuer
  R.logs = (n = 5, r = 0.45) => {
    const g = new T.Group(), m = R.mat(0x3a2a20, { art: 'rinde' });
    for (let i = 0; i < n; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.06, 0.085, r * 2.1, 12), m); const a = i / n * Math.PI * 2 + 0.2; l.position.set(Math.cos(a) * r * 0.42, 0.15, Math.sin(a) * r * 0.42); l.rotation.set(Math.cos(a) * -0.2, -a, 1.12, 'YXZ'); l.castShadow = l.receiveShadow = true; g.add(l); }
    const st = R.felsGeo(3), fm = R.mat(0x77726a, { art: 'fels' });
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28, s = new T.Mesh(st, fm); s.position.set(Math.cos(a) * r * 1.65, 0.05, Math.sin(a) * r * 1.65); s.scale.set(0.17, 0.13, 0.15); s.rotation.y = i * 2.3; s.castShadow = s.receiveShadow = true; g.add(s); }
    return g;
  };

  // Baumstamm (liegend, Achse = x): Rinde und helle Schnittflächen mit Jahresringen
  const logMats = [];
  let ringT = null;
  const ringe = () => { if (ringT) return ringT; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#c69a66'; g.fillRect(0, 0, S, S); for (let r = 124; r > 2; r -= 3 + Math.random() * 5) { g.strokeStyle = `rgba(90,54,24,${0.18 + Math.random() * 0.4})`; g.lineWidth = 0.8 + Math.random() * 1.8; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.15) g.lineTo(S / 2 + Math.cos(a) * r * (1 + Math.sin(a * 3) * 0.03), S / 2 + Math.sin(a) * r); g.stroke(); } for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28; g.strokeStyle = 'rgba(50,28,12,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + Math.cos(a) * 110, S / 2 + Math.sin(a) * 110); g.stroke(); } ringT = new T.CanvasTexture(c); ringT.colorSpace = T.SRGBColorSpace; ringT.userData = { keep: true }; return ringT; };
  R.log = (len = 1.4, r = 0.16) => {
    if (!logMats.length) { const s = new T.MeshStandardMaterial({ map: ringe(), roughness: 0.85 }); s.userData.keep = true; logMats.push(R.barkMat(), s, s); }
    const geo = new T.CylinderGeometry(r, r * 1.05, len, 20, 6), p = geo.attributes.position, sd = len * 13.7;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.05 * Math.sin(a * 3 + y * 2.2 + sd) + 0.035 * Math.sin(a * 7 - y * 4 + sd); p.setXYZ(i, x * k, y, z * k); } geo.computeVertexNormals();
    const m = new T.Mesh(geo, logMats); m.rotation.z = Math.PI / 2; m.castShadow = true; m.receiveShadow = true;
    const g = new T.Group(); m.position.y = r; g.add(m); return g;
  };

  // Fels: verwitterter Brocken (geteilte Formen, Größe über scale)
  const felsC = {};
  const hash3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const n3 = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = UL.smooth(x - i), g = UL.smooth(y - j), h = UL.smooth(z - k), L = UL.lerp; return L(L(L(hash3(i, j, k), hash3(i + 1, j, k), f), L(hash3(i, j + 1, k), hash3(i + 1, j + 1, k), f), g), L(L(hash3(i, j, k + 1), hash3(i + 1, j, k + 1), f), L(hash3(i, j + 1, k + 1), hash3(i + 1, j + 1, k + 1), f), g), h); };
  R.n3 = n3;
  R.felsGeo = (seed = 1, fein = 18) => {
    const k = seed + '/' + fein; if (felsC[k]) return felsC[k];
    let g = new T.IcosahedronGeometry(1, R.quality() === 'low' ? 5 : Math.min(fein, 14)); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = T.mergeVertices(g, 1e-4);
    const p = g.attributes.position, v = new T.Vector3(), eb = []; for (let i = 0; i < 9; i++) eb.push([new T.Vector3(hash3(seed, i, 1) - 0.5, (hash3(seed, i, 2) - 0.5) * 0.8, hash3(seed, i, 3) - 0.5).normalize(), 0.62 + hash3(seed, i, 4) * 0.25]);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const o = v.clone(); for (const [n, d] of eb) { const q = v.dot(n); if (q > d) v.addScaledVector(n, (d - q) * 0.88); } const s = seed * 9.1; v.multiplyScalar(1 + (n3(o.x * 2.4 + s, o.y * 2.4, o.z * 2.4) - 0.5) * 0.36 + (n3(o.x * 7 + s, o.y * 9, o.z * 7) - 0.5) * 0.12); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); g.userData.keep = true; return felsC[k] = g;
  };
  // Felsfläche (Blick +z): zerklüftete Wand, amp = Tiefe der Vorsprünge
  R.felsflaeche = (w, h, amp = 0.5, farbe = 0x8a7e6c, seed = 1, art = 'fels', dicht = 0.3) => {
    const g = new T.PlaneGeometry(w, h, Math.min(160, Math.round(w / dicht)), Math.min(110, Math.round(h / dicht))), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = n3(x * 0.22 + seed, y * 0.2, seed), b = n3(x * 0.7, y * 0.55 + seed, 3), c = n3(x * 2.2, y * 1.6, seed + 7), st = Math.floor(y * 0.7 + a * 2) * 0.13 % 0.3; p.setZ(i, (a * 1.1 + b * 0.55 + c * 0.2 + st - 1.0) * amp); p.setX(i, x + (c - 0.5) * amp * 0.25); }
    g.computeVertexNormals(); const m = new T.Mesh(g, R.mat(farbe, { art })); m.receiveShadow = true; return m;
  };
  // Einheitswürfel mit rauer Oberfläche für Höhlen- und Tunnelwände (als Instanz skaliert)
  R.rauBox = (amp = 0.1, seed = 1) => { let g = new T.BoxGeometry(1, 1, 1, 9, 7, 9); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = T.mergeVertices(g, 1e-4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (n3(x * 5 + seed, y * 4, z * 5) - 0.35) * amp * 2.2; p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; };
  R.fels = (w = 1, h = w * 0.8, d = w, seed = 1, farbe = 0x8a8678) => { const m = new T.Mesh(R.felsGeo(seed % 7), R.mat(farbe, { art: 'fels' })); m.scale.set(w / 2, h / 2, d / 2); m.castShadow = m.receiveShadow = true; return m; };

  // Wasser: zwei laufende Wellenreliefs, Himmelsspiegelung, dunkle Tiefe, heller Rand
  R.water = (w, h, color = 0x2aa39a, opacity = 0.85, o = {}) => {
    const nT = R.pbr('wasser', 'n'), t = { value: 0 }, fl = new T.Vector2(...(o.fluss || [0.02, 0.05]));
    const mat = new T.MeshStandardMaterial({ color: lin(color).multiplyScalar(0.42), roughness: 0.07, metalness: 0, transparent: true, opacity: Math.min(1, opacity + 0.05), envMapIntensity: 1.25, depthWrite: false });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { wT: { value: nT }, wt: t, wf: { value: fl }, wc: { value: lin(color) } });
      sh.vertexShader = 'uniform float wt; varying vec3 wP; varying vec2 wU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n wP = (modelMatrix * vec4(position, 1.)).xyz; wU = uv; transformed.z += (sin(position.x*1.3+wt*1.4)+sin(position.y*1.7+wt*1.1))*.018;');
      sh.fragmentShader = 'uniform sampler2D wT; uniform float wt; uniform vec2 wf; uniform vec3 wc; varying vec3 wP; varying vec2 wU;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', `
        vec2 q = wP.xz; vec3 a = texture2D(wT, q * .23 + wf * wt).xyz * 2. - 1., b = texture2D(wT, q * .61 - wf.yx * wt * 1.3 + .4).xyz * 2. - 1., c0 = texture2D(wT, q * .07 + wt * .006).xyz * 2. - 1.;
        vec2 wn = (a.xy * .6 + b.xy * .42 + c0.xy * .5) * ${(o.wellen || 0.3).toFixed(2)}; normal = normalize((viewMatrix * vec4(wn.x, 1., wn.y, 0.)).xyz);`)
        .replace('#include <opaque_fragment>', `float fr = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 4.); outgoingLight += wc * .07 * smoothstep(.2, 1.3, a.x * b.y * .5 + c0.x * .6 + .5); diffuseColor.a = mix(diffuseColor.a, 1., fr); float gl = smoothstep(1.3, 1.75, texture2D(wT, q * .9 + wt * .03).x * texture2D(wT, q * 1.3 - wt * .02).y * 2.2) * smoothstep(26., 5., length(vViewPosition)); outgoingLight += gl * .1;
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'wasser' + (o.wellen || 0.3);
    const m = new T.Mesh(o.rund ? new T.CircleGeometry(w / 2, 48) : new T.PlaneGeometry(w, h, 24, 24), mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
    m.userData.update = (dt, time) => { t.value = time; }; m.userData.t = t; m.userData.wasser = true;
    return m;
  };
  // Wasserfall: stürzende Schleier samt Gischt am Fuß (Breite w, Höhe h, Blick +z)
  R.wasserfall = (w = 3, h = 6, farbe = 0xcfe8ee) => {
    const g = new T.Group(), t = { value: 0 }, mk = (z, k, ph) => {
      const geo = new T.PlaneGeometry(w * k, h, 20, 24), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / h + 0.5; p.setZ(i, z + Math.sqrt(Math.max(0, 1 - y)) * 0.75 + Math.sin(x * 3 + ph) * 0.09); } geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t, c: { value: lin(farbe) }, ph: { value: ph }, hell: R.hell }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `uniform float t,ph,hell; uniform vec3 c; varying vec2 v; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){ float fall=pow(1.-v.y,.62); float a=n(vec2(v.x*26.+ph*9.,fall*5.-t*2.2)), b=n(vec2(v.x*58.+ph,fall*9.-t*3.4)), d=n(vec2(v.x*7.+ph*3.,fall*1.3-t*.9)); float k=smoothstep(.25,.95,a*.5+b*.35+d*.45); float rand=smoothstep(0.,.13,v.x+(d-.5)*.12)*smoothstep(1.,.87,v.x+(d-.5)*.12); float al=(.22+.78*k)*rand*(.55+.45*fall); gl_FragColor=vec4(c*(.42+.75*k)*hell,al*.92); }` })); m.position.y = h / 2; m.renderOrder = 3; g.add(m); };
    mk(0, 1, 0); mk(0.16, 0.72, 2.3);
    const N = 12, s = []; for (let i = 0; i < N; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: R.wolke(), transparent: true, opacity: 0.2, depthWrite: false, color: farbe })); sp.position.set((i / (N - 1) - 0.5) * w * 1.1, 0.2, 0.9); sp.renderOrder = 4; g.add(sp); s.push(sp); }
    g.userData.update = (dt, time) => { t.value = time; s.forEach((p, i) => { const l = (time * 0.5 + i * 0.37) % 1; p.position.y = 0.1 + l * 1.1; p.position.z = 0.8 + l * 0.8; p.scale.setScalar(0.9 + l * 1.7); p.material.opacity = 0.24 * (1 - l) * Math.min(1, l * 5) * Math.min(1, R.hell.value); }); };
    return g;
  };
  R.hell = { value: 1 };   // Grundhelligkeit für selbst gezeichnete Teile (Tag 1, Nacht dunkel)

  let dotT = null;
  R.dot = () => { if (dotT) return dotT; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 2, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.6, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); dotT = new T.CanvasTexture(c); dotT.userData = { keep: true }; return dotT; };
  // Partikel (Konfetti, Spritzer, Schleim, Funken)
  R.particles = (scene, { n = 120, colors = [0xff4060, 0xffd23a, 0x3ad0ff, 0x7cff6a, 0xffffff], size = 0.12, gravity = -6, life = 2.5 } = {}) => {
    const geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const pm = new T.PointsMaterial({ size: size * 1.25, map: R.dot(), vertexColors: true, transparent: true, depthWrite: false, fog: false });
    pm.color.setScalar(1.5);
    pm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = min(gl_PointSize, 34.0);\n#include <logdepthbuf_vertex>'); };   // nahe an der Kamera nie bildfüllend
    const pts = new T.Points(geo, pm);
    pts.frustumCulled = false;
    const vel = new Float32Array(n * 3), age = new Float32Array(n).fill(99);
    scene.add(pts);
    let next = 0;
    const api = {
      obj: pts,
      burst(x, y, z, count = 40, speed = 4, up = 4, cols) {
        const cs = cols || colors;
        for (let k = 0; k < count; k++) {
          const i = next; next = (next + 1) % n; age[i] = 0;
          pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
          const a = Math.random() * Math.PI * 2, s = Math.random() * speed;
          vel[i * 3] = Math.cos(a) * s; vel[i * 3 + 1] = up * (0.5 + Math.random()); vel[i * 3 + 2] = Math.sin(a) * s;
          const c = lin(cs[k % cs.length]); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        }
        geo.attributes.color.needsUpdate = true;
      },
      update(dt) {
        for (let i = 0; i < n; i++) {
          if (age[i] > life) { pos[i * 3 + 1] = -999; continue; }
          age[i] += dt; vel[i * 3 + 1] += gravity * dt;
          vel[i * 3] *= 0.985; vel[i * 3 + 2] *= 0.985;
          pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        }
        geo.attributes.position.needsUpdate = true;
      }
    };
    return api;
  };

  // ---------- Himmel ----------
  // Bodenfotos und Rinde (Poly Haven, CC0), siehe textures/LIZENZ.md
  const texC = new Map(), ALT = { 'ground-grass': 'moosgras', 'ground-dirt': 'wald', bark: 'rinde', wood: 'holz', 'studio-floor': 'putz' };
  R.tex = (name, rx = 1, ry = rx, srgb = true) => {
    const k = name + rx + ',' + ry; if (texC.has(k)) return texC.get(k);
    const t = new T.TextureLoader().load((UL.base || '') + 'textures/pbr/' + (ALT[name] || name) + '_d.webp');
    if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = R.quality() === 'low' ? 1 : 6; t.userData = { keep: true };
    texC.set(k, t); return t;
  };
  // Himmelspanorama (HDR) und daraus gerechnetes Umgebungslicht, je Tageszeit einmal
  const HIMMEL = { tag: [0.5947, 48.2], abend: [0.6123, 5], nacht: [0.5986, 17.2], dunst: [0.619, 44.6] }, hdrC = {};
  R.hdr = name => {
    if (hdrC[name]) return hdrC[name];
    const e = hdrC[name] = { tex: null, env: null, warte: [] };
    new T.HDRLoader().load((UL.base || '') + 'textures/hdr/' + name + '.hdr', t => {
      t.mapping = T.EquirectangularReflectionMapping; t.wrapS = T.RepeatWrapping; t.userData = { keep: true }; e.tex = t;
      // Sonne aus dem Umgebungslicht nehmen (sie kommt als eigenes Licht mit Schatten), sonst rauscht es
      const d = t.image.data, H = T.DataUtils; if (d instanceof Uint16Array) { const mx = H.toHalfFloat(9); for (let i = 0; i < d.length; i++) if (d[i] > mx && (i & 3) !== 3) d[i] = mx; }
      const p = new T.PMREMGenerator(R.renderer); e.env = p.fromEquirectangular(t).texture; e.env.userData = { keep: true }; p.dispose();
      e.warte.splice(0).forEach(f => f(e));
    }, undefined, () => { });
    return e;
  };
  R.mitHdr = (name, f) => { const e = R.hdr(name); e.env ? f(e) : e.warte.push(f); };
  // Himmel mit Panorama: P = Tageszeit (Farben, Panorama, Sonnenrichtung)
  R.himmel = (scene, P, dir) => {
    const [su] = HIMMEL[P.hdr], az = Math.atan2(dir.z, dir.x) / (Math.PI * 2) + 0.5, dreh = su - az;
    const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: true, uniforms: { m: { value: null }, k: { value: 0 }, dr: { value: dreh }, ton: { value: lin(P.himmelTon || 0xffffff) }, st: { value: P.himmelI || 1 }, neb: { value: lin(P.fog) }, a: { value: lin(P.top) }, b: { value: lin(P.mid) }, s: { value: dir.clone().normalize() }, sf: { value: lin(P.sun).multiplyScalar(P.scheibe == null ? 14 : P.scheibe) } },
      vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position=p.xyww; }',
      fragmentShader: `uniform sampler2D m; uniform float k,dr,st; uniform vec3 ton,neb,a,b,s,sf; varying vec3 d; void main(){ vec3 q=normalize(d); float h=max(q.y,.004); vec2 uv=vec2(atan(q.z,q.x)*.15915494+.5+dr,asin(h)*.31830989+.5);
        vec3 c=mix(b,a,pow(max(h,0.),.55)); if(k>0.){ vec3 t=textureLod(m,vec2(fract(uv.x),uv.y),0.).rgb; c=mix(c,min(t,vec3(6.))*ton*st,k); } float so=max(0.,dot(q,s)); c+=sf*(smoothstep(.99955,.9998,so)+pow(so,900.)*.09+pow(so,24.)*.012);
        c=mix(neb,c,smoothstep(-.02,.24,q.y)); gl_FragColor=vec4(c,1.); }` });
    const m = new T.Mesh(new T.SphereGeometry(300, 40, 24), mat); m.renderOrder = -10; m.frustumCulled = false; scene.add(m);
    m.onBeforeRender = (r, sc, cam) => { m.position.setFromMatrixPosition(cam.matrixWorld); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
    R.mitHdr(P.hdr, e => { mat.uniforms.m.value = e.tex; mat.uniforms.k.value = 1; scene.environment = e.env; scene.environmentRotation.y = -dreh * Math.PI * 2; scene.environmentIntensity = P.env; });
    m.userData.set = (t, mi) => { mat.uniforms.a.value = lin(t); mat.uniforms.b.value = lin(mi); };
    return m;
  };
  // einfacher Aufruf (Prüfungen ohne Dschungelkulisse)
  R.sky = (top, mid, bottom, sunDir) => { const g = new T.Group(), P = Object.assign({}, UL.Env.TOD.day, { top, mid }); g.userData.sofort = 1; const q = sunDir || new T.Vector3(30, 45, 20); const m = R.himmel(g, P, q); g.onScene = 1; m.userData.P = P; return g; };

  // ---------- Kulisse: Außengelände ----------
  const Env = UL.Env = {};
  // Gelände: in der Mitte flach (Spielfläche), außen hügelig
  Env.noise = (x, z) => Math.sin(x * 0.11 + Math.cos(z * 0.07)) * 0.5 + Math.sin(z * 0.13 + x * 0.05) * 0.5 + Math.sin((x + z) * 0.31) * 0.15;
  Env.groundH = (x, z, flat = 22) => {
    const d = Math.hypot(x, z), k = UL.smooth(UL.clamp((d - flat) / 30, 0, 1)), n = Env.noise(x * 0.5, z * 0.5), b = Env.noise(x, z) * 0.25; if (!k) return b;
    switch (UL.Orte && UL.Orte.aktuell()) {
      case 'savanne': return b + k * (0.7 + n * 1.7 + (d - flat) * 0.015);
      case 'burg': return b + k * (1.2 + n * 3.4 + (d - flat) * 0.1);
      case 'insel': return b + UL.smooth(UL.clamp((d - flat) / 12, 0, 1)) * (0.9 + n * 0.9) - UL.smooth(UL.clamp((d - flat - 12) / 24, 0, 1)) * 7;
      default: return b + k * (2 + n * 3 + (d - flat) * 0.12);
    }
  };

  Env.lights = (scene, { sun = 0xfff0d6, sky = 0xbfe8ff, ground = 0x3a5a2a, sunI = 1.05, hemiI = 0.75, dir = [30, 45, 20], shadowSize = 26, ambient = 0 } = {}) => {
    const hemi = new T.HemisphereLight(lin(sky), lin(ground), hemiI * 1.1); scene.add(hemi);
    const d = new T.DirectionalLight(lin(sun), sunI * 3.1); d.position.set(dir[0], dir[1], dir[2]);
    const q = R.quality();
    if (q !== 'low') {
      d.castShadow = true; const sz = q === 'high' ? 4096 : 1536; d.shadow.mapSize.set(sz, sz);
      const c = d.shadow.camera; c.left = c.bottom = -shadowSize; c.right = c.top = shadowSize; c.near = 1; c.far = 190; d.shadow.bias = -0.0004; d.shadow.normalBias = 0.035; d.shadow.radius = 2.2;
    }
    scene.add(d); scene.add(d.target);
    if (ambient) scene.add(new T.AmbientLight(0xffffff, ambient * 2));
    return { hemi, sun: d, follow(x, z) { d.position.set(x + dir[0], dir[1], z + dir[2]); d.target.position.set(x, 0, z); } };
  };

  // Schwebeteilchen: tags Staub und Pollen im Gegenlicht, nachts Glühwürmchen
  R.motes = (scene, radius, tod, oy = 0) => {
    if (R.quality() === 'low') return;
    const n = tod === 'night' ? 90 : 150, geo = new T.BufferGeometry(), p = [], s = [];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (radius + 4); p.push(Math.cos(a) * d, oy + 0.4 + Math.random() * 5, Math.sin(a) * d); s.push(Math.random() * 6.28); }
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('ph', new T.Float32BufferAttribute(s, 1));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: UL.Flora.t, c: { value: lin(tod === 'night' ? 0xc8ff6a : tod === 'evening' ? 0xffb870 : 0xfff0c0).multiplyScalar(tod === 'night' ? 3 : 0.8) }, k: { value: tod === 'night' ? 1 : 0.35 } },
      vertexShader: 'attribute float ph; uniform float t; varying float a; uniform float k; void main(){ vec3 p=position; p.x+=sin(t*.3+ph)*.8; p.y+=sin(t*.45+ph*2.)*.4; p.z+=cos(t*.25+ph)*.8; a=k*(.5+.5*sin(t*(k>.9?2.2:.7)+ph*3.)); vec4 q=modelViewMatrix*vec4(p,1.); gl_PointSize=(k>.9?64.:26.)/max(1.,-q.z); gl_Position=projectionMatrix*q; }',
      fragmentShader: 'uniform vec3 c; varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c*a,a*smoothstep(.5,.0,d)); }' });
    const o = new T.Points(geo, m); o.frustumCulled = false; scene.add(o);
  };
  // Lichtstrahlen durchs Blätterdach
  R.strahlen = (scene, radius, dir, farbe, k = 1, oy = 0, rng = new UL.RNG(5)) => {
    if (R.quality() === 'low') return; const D = dir.clone().normalize(), geo = new T.PlaneGeometry(1, 1), up = new T.Vector3(0, 1, 0);
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: lin(farbe).multiplyScalar(0.075 * k) }, t: UL.Flora.t },
      vertexShader: 'varying vec2 v; varying float w; varying float z; void main(){ v=uv; vec4 p=modelMatrix*vec4(position,1.); w=p.x*.7+p.z; vec4 q=viewMatrix*p; z=-q.z; gl_Position=projectionMatrix*q; }', fragmentShader: 'uniform vec3 c; uniform float t; varying vec2 v; varying float w; varying float z; void main(){ float a=smoothstep(0.,.5,v.x)*smoothstep(1.,.5,v.x)*smoothstep(0.,.3,v.y)*smoothstep(1.,.65,v.y); a*=.7+.3*sin(t*.35+w)*sin(v.x*19.+w*2.); gl_FragColor=vec4(c*a*smoothstep(1.5,7.,z),1.); }' });
    for (let i = 0; i < 16; i++) { const a = rng.next() * 6.28, r = radius * (0.45 + rng.next() * 0.75), L = 20, m = new T.Mesh(geo, mat); m.position.set(Math.cos(a) * r, oy, Math.sin(a) * r).addScaledVector(D, L * 0.42); m.scale.set(0.8 + rng.next() * 2.4, L, 1); const face = new T.Vector3(-m.position.x, 0, -m.position.z).normalize(), X = new T.Vector3().crossVectors(D, face).normalize(), Z = new T.Vector3().crossVectors(X, D); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, D, Z)); m.renderOrder = 7; m.frustumCulled = true; scene.add(m); } void up;
  };

  // Tageszeiten: Farben, Panorama, Sonnenstand
  const TOD = {
    day: { top: 0x4a8fd0, mid: 0xc4dfe6, bot: 0x7f9a70, fog: 0x8fab93, sun: 0xffe6bc, sunI: 1.5, hemi: 0.34, sky: 0xcfe2ea, ground: 0x46502c, wall: 0xffffff, hdr: 'tag', env: 0.5, himmelI: 0.95, dir: [30, 45, 20], hell: 1, strahl: 1 },
    evening: { top: 0x2b3c78, mid: 0xff9a5a, bot: 0x5a4a3a, fog: 0x7a5a4e, sun: 0xffa056, sunI: 1.5, hemi: 0.3, sky: 0xe8b8a0, ground: 0x3a2a2a, wall: 0xb87a56, hdr: 'abend', env: 0.62, himmelI: 0.95, himmelTon: 0xffc8a8, dir: [38, 23, 14], hell: 0.7, strahl: 0.8, scheibe: 6 },
    night: { top: 0x050b1e, mid: 0x112a3e, bot: 0x0a140e, fog: 0x10283a, sun: 0x86a8ff, sunI: 0.62, hemi: 0.3, sky: 0x4a6aa8, ground: 0x10180e, wall: 0x22384a, hdr: 'nacht', env: 0.85, himmelI: 0.32, himmelTon: 0x9ab8ff, dir: [24, 34, 22], hell: 0.16, strahl: 0.12, scheibe: 3 }
  };
  Env.TOD = TOD;

  // Boden: Mooserde, Laub und Schlamm nach Gelände gemischt, Fels an steilen Hängen; zwei Maßstäbe gegen sichtbare Kacheln
  Env.groundMat = (S, B) => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), q = R.quality() === 'high', U = { gA: R.pbr(B.a), gB: R.pbr(B.b), gC: R.pbr('fels'), nA: R.pbr(B.a, 'n'), nB: R.pbr(B.b, 'n') };
    m.onBeforeCompile = sh => {
      for (const k in U) sh.uniforms[k] = { value: U[k] };
      sh.vertexShader = 'attribute float dirt; attribute float nassk; varying float vDirt; varying float vNass; varying vec3 gP; varying vec3 gN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vDirt = dirt; vNass = nassk; gP = (modelMatrix * vec4(position, 1.)).xyz; gN = normal;');
      sh.fragmentShader = `uniform sampler2D gA, gB, gC, nA, nB; varying float vDirt; varying float vNass; varying vec3 gP; varying vec3 gN; float gW, gH, gF, gR;
        float gh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y); }\n` + sh.fragmentShader
        .replace('#include <color_fragment>', `vec2 p1 = gP.xz * .34, p2 = mat2(.8,.6,-.6,.8) * gP.xz * .083;
        vec3 a1 = texture2D(gA, p1).rgb / ${MITTE[B.a].toFixed(3)}, b1 = texture2D(gB, p1 * 1.15 + .3).rgb / ${MITTE[B.b].toFixed(3)};
        ${q ? `a1 = mix(a1, texture2D(gA, p2).rgb / ${MITTE[B.a].toFixed(3)}, .42); b1 = mix(b1, texture2D(gB, p2 + .2).rgb / ${MITTE[B.b].toFixed(3)}, .38);` : ''}
        float la = dot(a1, vec3(.3,.55,.15)), lb = dot(b1, vec3(.3,.55,.15)); float nz = gn(gP.xz * .9) * .6 + gn(gP.xz * 3.1) * .4;
        gW = smoothstep(.32, .68, vDirt + (nz - .5) * .7 + (lb - la) * .1); vec3 g3 = mix(mix(vec3(la), a1, ${B.sa || '.3'}) * vColor.rgb, mix(vec3(lb), b1, .7) * vec3(${B.farbeB}), gW);
        gF = smoothstep(.80, .62, normalize(gN).y + (nz - .5) * .1); if (gF > .01) { vec3 c1 = texture2D(gC, gP.xy * .22).rgb * abs(gN.z) + texture2D(gC, gP.zy * .22).rgb * abs(gN.x) + texture2D(gC, gP.xz * .22).rgb * gN.y; g3 = mix(g3, c1 * .75, gF); }
        gR = vNass * smoothstep(.75, .25, mix(la, lb, gW) * .5 + nz * .25); g3 *= (.82 + .36 * gn(gP.xz * .17)) * (1. - .42 * vNass); diffuseColor.rgb = clamp(g3, 0., 1.);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .16, gR);')
        .replace('#include <normal_fragment_maps>', q || R.quality() === 'mid' ? `vec2 n1 = (texture2D(nA, p1).xy * 2. - 1.) * (1. - gW) + (texture2D(nB, p1 * 1.15 + .3).xy * 2. - 1.) * gW; normal = normalize(normal + (viewMatrix * vec4(n1.x, 0., -n1.y, 0.)).xyz * 1.1 * (1. - gR));` : '');
    };
    m.customProgramCacheKey = () => 'boden' + B.a + B.b + B.farbeB + R.quality();
    return m;
  };

  Env.jungle = (scene, { tod = 'day', radius = 24, clear = [], density = 1, water = null, seed = 7, ring = true, y: oy = 0, ort = null } = {}) => {
    const O = UL.Orte.get(ort), P = Object.assign({}, TOD[tod] || TOD.day, (O.tod && O.tod[TOD[tod] ? tod : 'day']) || {}), dir = new T.Vector3(...P.dir), low = R.quality() === 'low', mid = R.quality() === 'mid';
    R.hell.value = P.hell; if (UL.Flora.sonne) UL.Flora.sonne(dir, lin(P.sun).multiplyScalar(P.sunI * P.hell));
    const sky = R.himmel(scene, P, dir);
    scene.fog = new T.Fog(lin(P.fog), radius + 14, radius + (O.sicht || 110));
    const L = Env.lights(scene, { sun: P.sun, sunI: P.sunI, hemiI: P.hemi, sky: P.sky, ground: P.ground, shadowSize: radius + 7, dir: P.dir });
    // Boden: feines Netz in der Mitte, außen gröber
    const N = low ? 70 : mid ? 120 : 180, S = 220, H = (x, z) => Env.groundH(x, z, radius);
    const geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), dirt = new Float32Array(pos.count), nass = new Float32Array(pos.count);
    const g1 = lin(O.boden.farben[0]), g2 = lin(O.boden.farben[1]), c = new T.Color(), warp = v => { const t = v / (S / 2); return Math.sign(t) * (0.42 * Math.abs(t) + 0.58 * Math.pow(Math.abs(t), 2.6)) * (S / 2); };
    for (let i = 0; i < pos.count; i++) {
      const x = warp(pos.getX(i)), z = warp(pos.getZ(i)); pos.setX(i, x); pos.setZ(i, z); let gy = H(x, z); if (water) { const wd = Math.hypot(x - water.x, z - water.z) / water.r; if (wd < 1) gy -= 0.8 * UL.smooth(Math.min(1, (1 - wd) * 1.8)); } pos.setY(i, gy);
      const n = Env.noise(x * 1.7, z * 1.7) * 0.5 + 0.5; c.copy(g1).lerp(g2, n);
      let w = O.boden.grund || 0.12;
      for (const cl of clear) { const dd = Math.hypot(x - cl.x, z - cl.z); if (dd < cl.r + 0.6) { const k = UL.smooth(UL.clamp((cl.r + 0.6 - dd) / (cl.r * 0.5), 0, 1)) * (cl.k || 0.85); w = Math.max(w, k); } }
      dirt[i] = w; let nk = (O.boden.nass || 0) * UL.clamp((R.n3(x * 0.33, 1, z * 0.33) - 0.52) * 4, 0, 1); if (water) nk = Math.max(nk, UL.clamp(1 - (Math.hypot(x - water.x, z - water.z) - water.r) / 1.8, 0, 1)); nass[i] = nk;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setAttribute('dirt', new T.BufferAttribute(dirt, 1)); geo.setAttribute('nassk', new T.BufferAttribute(nass, 1)); geo.computeVertexNormals();
    const ground = new T.Mesh(geo, Env.groundMat(S, O.boden)); ground.receiveShadow = true; ground.position.y = oy; scene.add(ground);
    // Pflanzen
    const rng = new UL.RNG(seed), viel = { low: 0.35, mid: 0.6, high: 1 }[R.quality()] || 1;
    const free = (x, z, m = 0) => !clear.some(cl => Math.hypot(x - cl.x, z - cl.z) < cl.r + m) && !(water && Math.hypot(x - water.x, z - water.z) < water.r + 1);
    // Teile streuen; große Mengen in Sektoren, damit nur gezeichnet wird, was im Bild ist
    const put = (name, n, rMin, rMax, hMin, hMax, opts = {}) => {
      if (!UL.A.has(name)) return []; const list = [], N = Math.round(n * density * (opts.immer ? 1 : viel)); rMin = Math.max(0, rMin);
      for (let i = 0, tries = 0; i < N && tries < N * 20; tries++) {
        const a = rng.next() * Math.PI * 2, r = Math.sqrt(rMin * rMin + (rMax * rMax - rMin * rMin) * rng.next());
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (!free(x, z, opts.margin == null ? 0.5 : opts.margin)) continue; if (opts.dicht && list.length && list.some(q => Math.hypot(q.x - x, q.z - z) < opts.dicht)) continue;
        list.push({ x, z, y: H(x, z) - (opts.tief == null ? 0.05 : opts.tief) + oy, ry: rng.next() * 6.28, s: rng.range(hMin, hMax) / hMax, kipp: opts.hang ? 1 : 0, ton: 0.78 + rng.next() * 0.42, warm: rng.next() }); i++;
      }
      const teile = list.length > 10 && rMax > radius * 0.6 ? 6 : 1, sek = Array.from({ length: teile }, () => []); for (const q of list) sek[teile === 1 ? 0 : Math.min(5, Math.floor((Math.atan2(q.z, q.x) / 6.2832 + 0.5) * 6))].push(q);
      for (const s of sek) if (s.length) scene.add(UL.A.instanced(name, s, hMax, { shadow: opts.shadow && !low, receive: !low, tint: opts.tint !== false })); return list;
    };
    O.pflanzen({ put, radius, ring, rng, scene, H: (x, z) => H(x, z) + oy, oy, tod, P, free, density, viel });
    if (O.strahlen !== false && P.strahl) R.strahlen(scene, radius, dir, P.sun, P.strahl * (O.strahlen || 1), oy);
    R.motes(scene, radius, tod, oy);
    return { sky, lights: L, ground, height: (x, z) => H(x, z) + oy, tod: P, ort: O };
  };

  // ---------- Kulisse: TV-Studio ----------
  // ---------- TV-Studio: Hochglanzboden, Holzbühne, gewölbte LED-Wand, Traversen mit bewegten Scheinwerfern, volles Publikum ----------
  Env.studio = (scene, { radius = 16, seed = 3, audience = true, screenText = ['URWALDLAGER', 'LIVE AUS DEM STUDIO'] } = {}) => {
    const q = R.quality(), low = q === 'low', g = new T.Group(), rng = new UL.RNG(seed); scene.add(g);
    scene.background = lin(0x05060c); scene.fog = new T.Fog(lin(0x0a0d1c), 34, 96); R.mitHdr('nacht', e => { scene.environment = e.env; scene.environmentIntensity = 0.55; });
    const hemi = new T.HemisphereLight(lin(0xb8c6ff), lin(0x4a3628), 1.5); scene.add(hemi);
    const key = new T.DirectionalLight(lin(0xffeeda), 2.6); key.position.set(8, 20, 14); scene.add(key, key.target); const rand = new T.DirectionalLight(lin(0x5aa0ff), 1.1); rand.position.set(-12, 10, -12); scene.add(rand);
    if (!low) { key.castShadow = true; const sz = q === 'high' ? 2048 : 1024; key.shadow.mapSize.set(sz, sz); const c = key.shadow.camera; c.left = c.bottom = -radius - 4; c.right = c.top = radius + 4; c.far = 80; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 3; }
    const add = (geo, m, x = 0, y = 0, z = 0, schatten = false) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = schatten; o.receiveShadow = true; g.add(o); return o; };
    const fl = add(new T.CircleGeometry(70, 64), new T.MeshStandardMaterial({ color: lin(0x15161f), roughness: 0.22, metalness: 0.35 }), 0, -0.31, 0); fl.rotation.x = -Math.PI / 2;
    // Bühne: Dielen, Lichtkante, Goldring
    const rand2 = R.mat(0x1c1e28, { art: 'metall' }); add(new T.CylinderGeometry(radius + 0.35, radius + 0.55, 0.3, 96), rand2, 0, -0.16, 0);
    const deck = add(new T.CircleGeometry(radius + 0.1, 96), R.mat(0x9a7350, { art: 'holz' }), 0, 0, 0); deck.rotation.x = -Math.PI / 2;
    const ringMat = new T.MeshBasicMaterial({ color: new T.Color(0.4, 2.6, 1) }), ring = add(new T.TorusGeometry(radius + 0.28, 0.045, 8, 128), ringMat, 0, 0.01, 0); ring.rotation.x = Math.PI / 2;
    const r2 = add(new T.RingGeometry(radius * 0.55, radius * 0.55 + 0.07, 96), new T.MeshBasicMaterial({ color: new T.Color(1.8, 1.0, 0.25) }), 0, 0.012, 0); r2.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 3; i++) { const s = add(new T.CylinderGeometry(radius + 0.9 + i * 0.5, radius + 1.1 + i * 0.5, 0.1, 96, 1, true), new T.MeshBasicMaterial({ color: new T.Color(0.06, 0.32, 0.2).multiplyScalar(1 - i * 0.28) }), 0, -0.26, 0); s.receiveShadow = false; }
    // LED-Wand: Dschungelbild mit Schriftzug, darüber Pixelraster
    const cv = document.createElement('canvas'); cv.width = low ? 1024 : 2048; cv.height = cv.width / 4; const cx = cv.getContext('2d'), S = cv.width / 1024, led = new T.CanvasTexture(cv); led.colorSpace = T.SRGBColorSpace; led.wrapS = T.RepeatWrapping; led.repeat.x = -1; led.anisotropy = 4;
    const bl = Array.from({ length: 46 }, (_, i) => ({ x: rng.range(-60, 1084), h: rng.range(60, 190), b: rng.range(10, 26), k: rng.range(-60, 60), t: i / 46 }));
    const drawLed = t => {
      cx.setTransform(S, 0, 0, S, 0, 0); const gr = cx.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#07253a'); gr.addColorStop(0.45, '#0f6a5c'); gr.addColorStop(0.72, '#e0893a'); gr.addColorStop(1, '#3a1420'); cx.fillStyle = gr; cx.fillRect(0, 0, 1024, 256);
      const so = cx.createRadialGradient(512, 150, 8, 512, 150, 190); so.addColorStop(0, 'rgba(255,236,170,.95)'); so.addColorStop(0.35, 'rgba(255,176,80,.55)'); so.addColorStop(1, 'rgba(255,120,40,0)'); cx.fillStyle = so; cx.fillRect(0, 0, 1024, 256);
      for (const l of [[0.35, 178, 26, '#1b5a55'], [0.6, 204, 20, '#0f3f3a']]) { cx.fillStyle = l[3]; cx.beginPath(); cx.moveTo(0, 256); for (let x = 0; x <= 1024; x += 16) cx.lineTo(x, l[1] - Math.sin(x * 0.011 * (1 + l[0]) + l[0] * 9) * l[2] - Math.sin(x * 0.031) * 7); cx.lineTo(1024, 256); cx.fill(); }
      for (const b of bl) { const w = Math.sin(t * 0.9 + b.x) * 7; cx.fillStyle = `hsl(${148 + b.t * 20} 55% ${5 + b.t * 9}%)`; cx.beginPath(); cx.moveTo(b.x - b.b / 2, 256); cx.quadraticCurveTo(b.x - b.b + b.k * 0.4, 256 - b.h * 0.6, b.x + b.k + w, 256 - b.h); cx.quadraticCurveTo(b.x + b.b + b.k * 0.4, 256 - b.h * 0.5, b.x + b.b / 2, 256); cx.fill(); }
      cx.textAlign = 'center'; cx.lineJoin = 'round'; let px = 92; cx.font = `900 ${px}px "Red Hat Display", system-ui`; const br = cx.measureText(screenText[0]).width; if (br > 900) { px *= 900 / br; cx.font = `900 ${px}px "Red Hat Display", system-ui`; } cx.strokeStyle = '#2a1206'; cx.lineWidth = 14; cx.strokeText(screenText[0], 512, 122); const go = cx.createLinearGradient(0, 50, 0, 124); go.addColorStop(0, '#fff6cf'); go.addColorStop(0.5, '#ffd04a'); go.addColorStop(1, '#f39a1c'); cx.fillStyle = go; cx.fillText(screenText[0], 512, 122);
      cx.font = '800 32px "Red Hat Display", system-ui'; cx.lineWidth = 7; cx.strokeText(screenText[1] || '', 512, 172); cx.fillStyle = '#f2fff4'; cx.fillText(screenText[1] || '', 512, 172); const gl = ((t * 0.16) % 1.6 - 0.3) * 1024, gg = cx.createLinearGradient(gl - 90, 0, gl + 90, 60); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,.16)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gg; cx.fillRect(0, 0, 1024, 256);
      led.needsUpdate = true;
    };
    drawLed(0);
    const lm = new T.MeshBasicMaterial({ map: led, side: T.BackSide, fog: false }); lm.color.setScalar(1.15); if (!low) lm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { vec2 r = abs(fract(vMapUv * vec2(720., 180.)) - .5); float w = clamp(1.5 - length(fwidth(vMapUv * vec2(720., 180.))) * 1.2, 0., 1.); diffuseColor.rgb *= mix(1., smoothstep(.5, .3, max(r.x, r.y)) * 1.35, w * .8); vec2 p = fract(vMapUv * vec2(18., 5.)); diffuseColor.rgb *= 1. - .35 * step(.985, max(p.x, p.y)); }'); };
    const WR = radius + 10, wall = add(new T.CylinderGeometry(WR, WR, 9.6, 96, 1, true, -0.9, 1.8), lm, 0, 5, 4); wall.rotation.y = Math.PI; wall.receiveShadow = false;
    for (const y of [0.1, 9.9]) { const o = add(new T.TorusGeometry(WR - 0.05, 0.16, 10, 96, 1.84), rand2, 0, y, 4); o.rotation.set(Math.PI / 2, 0, Math.PI + Math.PI / 2 - 0.92); }
    for (const s of [-1, 1]) { const a = Math.PI + s * 0.95; add(new T.CylinderGeometry(0.28, 0.28, 10.4, 20), rand2, Math.sin(a) * WR, 4.8, 4 + Math.cos(a) * WR); for (let i = 0; i < 3; i++) { const o = add(new T.BoxGeometry(0.16, 8.6, 0.16), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.2, 0.35).multiplyScalar(1 - i * 0.25) }), Math.sin(a + s * (0.05 + i * 0.045)) * WR, 4.8, 4 + Math.cos(a + s * (0.05 + i * 0.045)) * WR); o.receiveShadow = false; } }
    // Traversen als Gitterträger
    const tr = new T.Group(), alu = R.mat(0xa8adb6, { art: 'metall' }), L = radius * 2.5; g.add(tr); const rohr = (a, b, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 8), alu); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); tr.add(m); };
    for (const z of [-radius * 0.6, radius * 0.3]) { const E = [[0, 0.22], [0, -0.22], [0.4, 0]].map(([y, d]) => [y, d]); E.forEach(([y, d]) => rohr(new T.Vector3(-L / 2, 10 + y, z + d), new T.Vector3(L / 2, 10 + y, z + d), 0.035)); const n = Math.round(L / 0.8); for (let i = 0; i < n; i++) { const x0 = -L / 2 + i * L / n, x1 = x0 + L / n; rohr(new T.Vector3(x0, 10, z + 0.22), new T.Vector3((x0 + x1) / 2, 10.4, z), 0.018); rohr(new T.Vector3((x0 + x1) / 2, 10.4, z), new T.Vector3(x1, 10, z - 0.22), 0.018); } }
    R.buendeln(tr);
    // Bewegte Scheinwerfer mit Lichtkegel
    const beams = [], cols = [0x4ac8ff, 0xffa03a, 0x5aff9a, 0xff5a8a], kegel = c => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: lin(c) } }, vertexShader: 'varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float h; varying vec3 n, v; uniform vec3 c; void main(){ float r = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(c * pow(r, 1.6) * h * h * .3, 1.); }' });
    for (let i = 0; i < 8; i++) { const x = (i - 3.5) * radius * 0.3, z = i % 2 ? -radius * 0.6 : radius * 0.3, h = new T.Group(); h.position.set(x, 9.75, z); g.add(h); const k = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y; h.add(o); }; k(new T.CylinderGeometry(0.2, 0.26, 0.55, 24), rand2, 0); k(new T.CylinderGeometry(0.2, 0.2, 0.03, 24), new T.MeshBasicMaterial({ color: lin(cols[i % 4]).multiplyScalar(5) }), -0.28); if (!low) k(new T.ConeGeometry(2.1, 10, 40, 1, true).translate(0, -5, 0), kegel(cols[i % 4]), -0.2); beams.push(h); }
    // Publikum: echte Figuren als Bilder auf Rängen, klatschen und jubeln
    let crowd = null;
    if (audience) {
      const stufe = R.mat(0x262a3a, { art: 'stoff', side: T.DoubleSide }), leiste = new T.MeshBasicMaterial({ color: new T.Color(0.12, 0.5, 0.34) }), pl = [], ANZ = low ? 5 : 7;
      for (let r = 0; r < ANZ; r++) { const R0 = radius + 3.4 + r * 1.05, y = 0.15 + r * 0.55; for (const [a, b] of [[0.78, 2.32], [-2.32, -0.78]]) { const o = add(new T.CylinderGeometry(R0, R0, 0.55, 48, 1, true, a, b - a), stufe, 0, y - 0.27, 0); o.receiveShadow = false; const t = add(new T.RingGeometry(R0, R0 + 1.05, 48, 1, a - Math.PI / 2, b - a), stufe, 0, y, 0); t.rotation.x = -Math.PI / 2; const li = add(new T.TorusGeometry(R0, 0.018, 5, 48, b - a), leiste, 0, y + 0.01, 0); li.rotation.set(Math.PI / 2, 0, Math.PI / 2 - b); const n = Math.floor((b - a) * R0 / 0.72); for (let i = 0; i < n; i++) { if (rng.next() < 0.06) continue; const w = a + (i + 0.5 + rng.range(-0.18, 0.18)) / n * (b - a); pl.push([Math.sin(w) * (R0 + 0.5), y, Math.cos(w) * (R0 + 0.5)]); } } }
      const tex = new T.TextureLoader().load('textures/publikum.webp'); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const geo = new T.PlaneGeometry(1.24, 1.86).translate(0, 0.62, 0), w = new Float32Array(pl.length * 3); pl.forEach((p, i) => { w[i * 3] = Math.floor(rng.range(0, 12)); w[i * 3 + 1] = rng.next(); w[i * 3 + 2] = rng.range(0.5, 1); }); geo.setAttribute('wer', new T.InstancedBufferAttribute(w, 3));
      const u = { zeit: { value: 0 }, jubel: { value: 0 } }, m = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: T.DoubleSide }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = 'attribute vec3 wer; uniform float zeit, jubel; varying float wL;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n float hoch = step(wer.y, jubel * 1.1); vMapUv = vec2((wer.x + uv.x) / 12., (1. - hoch + uv.y) * .5); wL = wer.z;').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += abs(sin(zeit * (5. + wer.y * 4.) + wer.y * 40.)) * (.025 + jubel * .16); transformed.x += sin(zeit * 1.3 + wer.y * 30.) * .03 * uv.y;'); sh.fragmentShader = 'varying float wL;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= wL * .62;'); };
      const im = new T.InstancedMesh(geo, m, pl.length), M = new T.Object3D(); pl.forEach((p, i) => { M.position.set(...p); M.rotation.y = Math.atan2(-p[0], -p[2]); M.updateMatrix(); im.setMatrixAt(i, M.matrix); }); im.frustumCulled = false; g.add(im); crowd = { im, u, n: pl.length };
    }
    // Fernsehkameras auf Pumpstativen
    const kam = R.mat(0x17181c, { art: 'metall' }), gu = R.mat(0x0e0f12, { art: 'lack' });
    for (const [x, z, ry] of [[-radius * 0.7, radius * 0.75, 0.6], [radius * 0.75, radius * 0.7, -0.6]]) { const c = new T.Group(), k = (geo, m, X, Y, Z, rx = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(X, Y, Z); o.rotation.set(rx, 0, rz); o.castShadow = true; c.add(o); }; c.position.set(x, 0, z); c.rotation.y = ry + Math.PI; k(new T.CylinderGeometry(0.07, 0.11, 1.35, 20), kam, 0, 0.78, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094; k(new T.BoxGeometry(0.1, 0.07, 0.6), kam, Math.sin(a) * 0.3, 0.1, Math.cos(a) * 0.3); c.children[c.children.length - 1].rotation.y = a; k(new T.SphereGeometry(0.07, 14, 10), gu, Math.sin(a) * 0.58, 0.07, Math.cos(a) * 0.58); } k(new T.BoxGeometry(0.34, 0.36, 0.72), kam, 0, 1.68, 0.05); k(new T.CylinderGeometry(0.15, 0.13, 0.52, 28), gu, 0, 1.68, -0.52, Math.PI / 2); k(new T.CylinderGeometry(0.12, 0.12, 0.02, 28), new T.MeshPhysicalMaterial({ color: 0x101a34, roughness: 0.04, clearcoat: 1 }), 0, 1.68, -0.785, Math.PI / 2); k(new T.BoxGeometry(0.32, 0.22, 0.1), kam, 0, 1.98, 0.2); for (const s of [-1, 1]) k(new T.CylinderGeometry(0.014, 0.014, 0.6, 8), kam, s * 0.18, 1.5, 0.6, 1.2); k(new T.SphereGeometry(0.03, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(5, 0.1, 0.1) }), 0, 1.9, -0.34); g.add(c); }
    // Bühnendschungel am hinteren Rand
    const pf = []; for (let i = 0; i < 12; i++) { const a = Math.PI * (1.12 + i * 0.069), r = radius - 0.7; pf.push({ x: Math.cos(a) * r, z: Math.sin(a) * r * 0.94, ry: i * 1.7 }); }
    const pg = new T.Group(); g.add(pg); pf.forEach((p, i) => { const f = R.fels(1.5, 0.8, 1.2, i % 7, 0x6f6a60); f.position.set(p.x, 0.12, p.z); f.rotation.y = i; pg.add(f); }); R.buendeln(pg);
    for (const [n, h, w] of [['tree_palm', 4.2, i => i % 3 === 0], ['fl_banane', 2.7, i => i % 3 === 1], ['fl_ohr', 1.6, i => i % 3 === 2], ['fl_farn', 0.9, () => true], ['fl_monstera', 1.1, i => i % 2]]) scene.add(UL.A.instanced(n, pf.filter((_, i) => w(i)).map((p, i) => ({ x: p.x * (h < 1.3 ? 0.94 : 1), y: 0.2, z: p.z * (h < 1.3 ? 0.94 : 1), ry: p.ry + i, s: 1 })), h, { shadow: true }));
    let time = 0, ledT = 0;
    const api = {
      group: g, key, hemi, beams, ring: ringMat, crowd, cheer: 0,
      update(dt) {
        time += dt; ledT += dt; beams.forEach((b, i) => { b.rotation.z = Math.sin(time * 0.6 + i) * 0.45; b.rotation.x = Math.cos(time * 0.45 + i * 1.7) * 0.3; });
        ringMat.color.setHSL(0.36 + Math.sin(time * 0.3) * 0.2, 0.9, 0.5).multiplyScalar(2.4); if (ledT > (low ? 0.4 : 0.12)) { ledT = 0; drawLed(time); }
        if (crowd) { api.cheer = Math.max(0, api.cheer - dt); crowd.u.zeit.value = time; crowd.u.jubel.value += ((api.cheer > 0 ? 1 : 0) - crowd.u.jubel.value) * Math.min(1, dt * 5); }
      },
      height: () => 0
    };
    return api;
  };

  // Gemeinsame Szene-Hülle: Update-Liste für Effekte
  R.Stage = class {
    constructor() { this.scene = new T.Scene(); this.camera = R.camera(); this.time = 0; this.updaters = []; this.figs = []; }
    add(o) { this.scene.add(o); if (o.userData && o.userData.update) this.updaters.push(o.userData.update); return o; }
    tick(dt) {
      this.time += dt;
      for (const u of this.updaters) u(dt, this.time);
      for (const f of this.figs) f.update(dt);
    }
    // Kulisse freigeben: eigene Geometrien, gemalte Texturen, Schattenkarten – sonst läuft auf dem Handy nach ein paar Szenen der Speicher voll.
    // Geteilte Teile (Modelle, Pflanzen) tragen userData.keep; wird doch etwas Geteiltes erwischt, lädt three.js es einfach neu hoch.
    dispose() {
      const seen = new Set(), cached = new Set(matC.values());
      this.scene.traverse(o => {
        if (o.isInstancedMesh && o.dispose) o.dispose();
        if (o.isSkinnedMesh && o.skeleton && o.skeleton.boneTexture) { o.skeleton.boneTexture.dispose(); o.skeleton.boneTexture = null; }
        if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
        if (o.geometry && !o.geometry.userData.keep && o.geometry !== starGeo && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
        for (const m of [].concat(o.material || [])) {
          if (seen.has(m) || cached.has(m) || m.userData.keep || m === starMat || m === glowMat) continue; seen.add(m);
          if (m.map && m.map.isCanvasTexture && !(m.map.userData && m.map.userData.keep)) m.map.dispose();
          m.dispose();
        }
      });
    }
  };
})();
