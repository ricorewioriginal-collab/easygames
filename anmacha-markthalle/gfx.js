'use strict';
/* Grafik-Schicht von Marktrausch (Three.js r128): lineares Licht mit sRGB-Ausgabe, echte Materialien (assets/tex), Modelle (assets/models),
   Innen-/Außenlicht getrennt (Sonne fällt nur durch die Fensterfront), spiegelnder Boden, Himmel und Nachbearbeitung (SSAO, Bloom, Farblook, Kantenglättung).
   Stufen: 0 = Einfach, 1 = Schön (Schatten, Figuren), 2 = Next-Gen (Spiegelungen + Nachbearbeitung). */
const Gfx = typeof THREE === 'undefined' ? null : (() => {
  const T3 = THREE, BASE = 'assets/', CP = T3.Color.prototype, hex0 = CP.setHex, sty0 = CP.setStyle; let inS = 0;
  // Alle Farben im Code sind sRGB (#rrggbb) → für das Licht linear umrechnen
  CP.setHex = function (h) { hex0.call(this, h); return inS ? this : this.convertSRGBToLinear(); };
  CP.setStyle = function (s) { inS++; try { sty0.call(this, s); } finally { inS--; } return this.convertSRGBToLinear(); };
  class RawColor extends T3.Color { setHex(h) { return hex0.call(this, h); } setStyle(s) { return sty0.call(this, s); } }
  const RAW = Object.assign({}, T3, { Color: RawColor });   // für EasyFiguren (rechnet selbst um)
  const V4 = (a, b, c, d) => new T3.Vector4(a, b, c, d);
  const U = { uStreet: { value: V4(1, 0, 0, 0) }, uRoom: { value: V4(0, 0, 0, 0) }, uHall: { value: V4(0, 0, 0, 0) }, uLampC: { value: new T3.Color(1, 1, 1) }, uSunD: { value: new T3.Vector3(0, 1, 0) }, uSunC: { value: new T3.Color(1, 1, 1) }, uEnvI: { value: new T3.Vector2(1, 1) }, uSky: { value: new T3.Color(.5, .6, .8) }, uMir: { value: null }, uMirM: { value: new T3.Matrix4() }, uMirOn: { value: 0 } };
  const LB = T3.ShaderChunk.lights_fragment_begin.replace('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );', 'getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );\n\t\tdirectLight.color *= egDm[ i ];');
  function patch(sh) {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 egW = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\negW = instanceMatrix * egW;\n#endif\nvWP = ( modelMatrix * egW ).xyz; }');
    sh.fragmentShader = `varying vec3 vWP; uniform vec4 uRoom, uHall, uStreet; uniform vec3 uLampC, uSunD, uSky; uniform vec2 uEnvI; uniform sampler2D uMir; uniform mat4 uMirM; uniform float uMirOn;
float egBox( vec4 r, vec3 p, float h ) { return step( r.x, p.x ) * step( r.y, p.z ) * step( p.x, r.z ) * step( p.z, r.w ) * step( p.y, h ); }
` + sh.fragmentShader.replace('#include <lights_fragment_begin>', `
  float egR = egBox( uRoom, vWP, 2.12 ), egH = egBox( uHall, vWP, 2.42 ), egIn = max( egR, egH ); float egDm[ 4 ]; egDm[ 2 ] = 1.0; egDm[ 3 ] = 1.0;
  { float win = 0.0; if ( uSunD.z > 0.01 ) { vec3 q = vWP + uSunD * ( uRoom.w - vWP.z ) / uSunD.z; win = smoothstep( 0.58, 0.64, q.y ) * ( 1.0 - smoothstep( 2.02, 2.1, q.y ) ) * step( uRoom.x, q.x ) * step( q.x, uRoom.z ) * smoothstep( 0.02, 0.06, abs( fract( q.x / 1.5 + 0.5 ) - 0.5 ) * 1.5 ); }
    egDm[ 0 ] = mix( 1.0, win * egR, egIn ); egDm[ 1 ] = egIn; }
` + LB + `
  #if defined( RE_IndirectDiffuse )
  { vec3 wn = inverseTransformDirection( normal, viewMatrix ); float day = exp( -max( 0.0, uRoom.w - vWP.z ) * 0.42 ) * ( 0.35 + 0.65 * max( 0.0, wn.z * 0.6 + 0.4 ) );
    irradiance = mix( irradiance, uLampC * ( 0.20 + 0.27 * ( wn.y * 0.5 + 0.5 ) + 0.07 * abs( wn.x ) ) * ( 0.86 + 0.16 * cos( ( vWP.x - 2.5 ) * 2.0944 ) * smoothstep( 0.0, 1.6, vWP.y + 0.5 ) ) * 3.1416 + uSky * day * egR * 1.5, egIn );
    if ( uStreet.w > 0.0 ) { vec2 la = vec2( mod( vWP.x - uStreet.x + 2.75, 5.5 ) - 2.75, vWP.z - uStreet.z ), lb = vec2( mod( vWP.x - uStreet.y + 2.6, 5.2 ) - 2.6, vWP.z - uStreet.z - 7.7 ); float po = exp( -dot( la, la ) * 0.16 ) + exp( -dot( lb, lb ) * 0.16 ); irradiance += vec3( 1.0, 0.74, 0.42 ) * po * uStreet.w * ( 1.0 - egIn ) * ( 0.35 + 0.65 * max( 0.0, wn.y ) ) * exp( -max( 0.0, vWP.y - 1.2 ) * 0.5 ); } }
  #endif
`).replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
  #if defined( USE_ENVMAP )
  float egE = mix( uEnvI.y, uEnvI.x, egIn );
  #if defined( RE_IndirectDiffuse )
  iblIrradiance *= egE * 0.35;
  #endif
  radiance *= egE;
  #ifdef EG_MIRROR
  { vec4 mp = uMirM * vec4( vWP, 1.0 ); vec3 wn2 = inverseTransformDirection( normal, viewMatrix ); vec3 mr = texture2D( uMir, mp.xy / mp.w + wn2.xz * 0.035, 0.6 + material.specularRoughness * 4.5 ).rgb; radiance = mix( radiance, mr * 1.25, uMirOn ); }
  #endif
  #endif`);
  }
  T3.MeshStandardMaterial.prototype.onBeforeCompile = patch;
  // Kleidung der Figuren: fällt lockerer als die Haut, Stofffalten statt Muskelrelief
  function cloth(s) {
    // runder Kragen mit Bündchen statt eckigem Ausschnitt, kaum Körperzeichnung unter dem Stoff
    const F = (x, y) => { if (s.fragmentShader.includes(x)) s.fragmentShader = s.fragmentShader.replace(x, y); };
    F('(1.0 - smoothstep(0.835 - e, 0.835 + e, h)) * (1.0 - smoothstep(0.2', '(1.0 - smoothstep(0.868 - e, 0.868 + e, h)) * (1.0 - smoothstep(0.2');
    F('torso *= 1.0 - step(ax, 0.072) * smoothstep(neckH - e, neckH + e, h);', 'float nk = length(vec2(ax / 0.062, max(0.0, 0.862 - h) / mix(0.03, 0.05, smoothstep(-0.085, -0.03, vRest.z)))); torso *= smoothstep(0.97, 1.03, nk); float rib = (1.0 - smoothstep(1.2, 1.24, nk)) * smoothstep(0.95, 1.0, nk);');
    F('figPat(uPat.x, vRest)) * mix(1.0, sh, 0.45)', 'figPat(uPat.x, vRest) * (1.0 - rib)) * mix(1.0, sh, 0.12) * (1.0 - 0.3 * rib)');
    s.vertexShader = 'uniform float uH; uniform vec4 uSt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 rp = ( uD * vec4( transformed, 1.0 ) ).xyz; float h = rp.y / uH, ax = abs( rp.x ), sc = 1.0 / length( uD[ 1 ].xyz ); float waist = smoothstep( .545, .585, h );
  float leg = uSt.y > .5 ? smoothstep( uSt.y > 1.5 ? .05 : .30, uSt.y > 1.5 ? .075 : .33, h ) * ( 1. - waist ) * step( ax, .3 ) : 0.; float tr = uSt.x > .5 ? waist * ( 1. - smoothstep( .76, .815, h ) ) * ( 1. - smoothstep( .2, .25, ax ) ) : 0.; float sl = uSt.x > 1.5 ? step( .74, h ) * smoothstep( .15, .2, ax ) * ( 1. - smoothstep( uSt.x > 2.5 ? .64 : .33, uSt.x > 2.5 ? .67 : .345, ax ) ) : 0.;
  float be = exp( -pow( ( h - .62 ) / .055, 2. ) ); transformed += normal * sc * ( leg * ( .010 + .010 * smoothstep( .35, .08, h ) ) + tr * ( .012 + .016 * be ) + sl * .011 ); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `vec3 egN0 = normal;
#include <normal_fragment_maps>
{ vec3 q = vRest * vec3( 26., 17., 26. ); float f = sin( q.x + sin( q.y * 1.7 + q.z ) * 1.6 ) * cos( q.y * .8 + sin( q.z * 1.3 + q.x * .6 ) * 1.4 ); vec3 fo = vec3( dFdx( f ), dFdy( f ), 0. ); normal = normalize( mix( normal, normalize( egN0 - fo * .9 ), clothM * .88 ) ); }`);
  }
  function wrap(m) { if (m.userData.eg || !m.isMeshStandardMaterial) return m; m.userData.eg = 1; const o = m.onBeforeCompile, k = m.customProgramCacheKey; if (o === patch) return m; m.onBeforeCompile = (s, r) => { o.call(m, s, r); if (s.fragmentShader.includes('clothM')) cloth(s); patch(s); }; m.customProgramCacheKey = () => 'eg' + k.call(m); return m; }

  // ---------- Texturen ----------
  let R = null, maxAni = 4, pend = 0, total = 0, cbs = []; const tl = new T3.TextureLoader(), tc = {};
  const begin = () => { pend++; total++; }, end = () => { if (--pend <= 0) { const l = cbs; cbs = []; l.forEach(f => f()); } };
  function tex(url, srgb, fn, flip) {
    let e = tc[url]; if (!e) { e = tc[url] = { t: null, q: [] }; begin(); tl.load(BASE + url, t => { t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = maxAni; if (srgb) t.encoding = T3.sRGBEncoding; if (flip === false) t.flipY = false; e.t = t; e.q.forEach(f => f(t)); e.q = []; end(); }, undefined, () => { e.bad = 1; end(); }); }
    if (e.t) fn(e.t); else if (!e.bad) e.q.push(fn);
  }
  const pc = {};
  function pbr(name, o) {   // Material aus assets/tex/<name>_{c,n,r}.webp; bis zum Laden einfarbig
    const k = name + JSON.stringify(o || {}); if (pc[k]) return pc[k]; const c = Object.assign({}, o), ns = c.ns || 1, mir = c.mir, noc = c.noc; delete c.ns; delete c.mir; delete c.noc;
    const m = pc[k] = new T3.MeshStandardMaterial(Object.assign({ roughness: 1, metalness: 1 }, c)); m.metalness = 0; if (mir) m.defines = Object.assign({ EG_MIRROR: '' }, m.defines);
    if (!noc) tex('tex/' + name + '_c.webp', true, t => { m.map = t; m.needsUpdate = true; });
    tex('tex/' + name + '_n.webp', false, t => { m.normalMap = t; m.normalScale.set(ns, ns); m.needsUpdate = true; });
    tex('tex/' + name + '_r.webp', false, t => { m.roughnessMap = m.metalnessMap = t; m.metalness = o && o.metalness != null ? o.metalness : 1; m.needsUpdate = true; });
    return m;
  }
  const plane = (w, d, tile) => { const g = new T3.PlaneGeometry(w, d), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / tile, u.getY(i) * d / tile); return g; };
  function box(w, h, d, tile) {   // Quader mit Textur in echten Maßen
    const g = new T3.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < u.count; i++) { const s = S[i >> 2]; u.setXY(i, u.getX(i) * s[0] / tile, u.getY(i) * s[1] / tile); } return g;
  }
  // ---------- Modelle ----------
  const std = o => new T3.MeshStandardMaterial(Object.assign({ vertexColors: true }, o)), lib = {};
  function cls(n) {
    if (lib[n]) return lib[n]; let m;
    if (n === 'matt') m = std({ roughness: .82 }); else if (n === 'satin') m = std({ roughness: .38 }); else if (n === 'metall') m = std({ roughness: .28, metalness: .9 });
    else if (n === 'glas') m = new T3.MeshStandardMaterial({ color: '#1a2429', roughness: .04, metalness: 0, transparent: true, opacity: .13, depthWrite: false, side: T3.DoubleSide });
    else if (n === 'licht') { m = new T3.MeshBasicMaterial({ vertexColors: true }); m.color.setRGB(1.9, 1.9, 1.9); }
    else if (n === 'loch') { m = std({ roughness: .5, metalness: .3 }); tex('tex/lochblech_c.webp', true, t => { m.map = t; m.needsUpdate = true; }); tex('tex/lochblech_n.webp', false, t => { m.normalMap = t; m.needsUpdate = true; }); }
    else if (n === 'holz') { m = std({ roughness: .55 }); tex('tex/holz_c.webp', true, t => { m.map = t; m.color.setRGB(1.5, 1.5, 1.5); m.needsUpdate = true; }); tex('tex/holz_n.webp', false, t => { m.normalMap = t; m.normalScale.set(.6, .6); m.needsUpdate = true; }); }
    else if (n === 'lack') m = std({ roughness: .2, metalness: .25 });
    else if (n === 'scheibe') m = new T3.MeshStandardMaterial({ color: '#0e151c', roughness: .05, metalness: .6 });
    else if (n === 'fenster') m = new T3.MeshStandardMaterial({ color: '#26333f', roughness: .06, metalness: .55, emissive: '#ffcf8a', emissiveIntensity: 0 });
    else if (n === 'blatt') m = std({ roughness: .6, side: T3.DoubleSide });
    else if (n === 'laub') m = std({ roughness: .75, side: T3.DoubleSide, map: leaf(), alphaTest: .45 });
    else if (n === 'putzw') { m = std({ roughness: .9 }); tex('tex/fassade_n.webp', false, t => { m.normalMap = t; m.needsUpdate = true; }); }
    else if (n === 'ziegel') { m = std({ roughness: .85 }); tex('tex/ziegel_n.webp', false, t => { m.normalMap = t; m.needsUpdate = true; }); }
    else m = std({ roughness: .5 });
    m.name = n; return lib[n] = m;
  }
  function leaf() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.clearRect(0, 0, 128, 128); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const x = 14 + r() * 100, y = 14 + r() * 100, a = r() * 6.3, l = 11 + r() * 9, v = 190 + r() * 65 | 0; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .62, l, 0); g.quadraticCurveTo(0, l * .62, -l, 0); g.fill(); g.restore(); } const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; return t; }
  const M = {}, tint = {};
  function loadGlb(file, done) {
    if (!T3.GLTFLoader) return; begin(); new T3.GLTFLoader().load(BASE + 'models/' + file + '.glb', gl => {
      gl.scene.updateMatrixWorld(true); gl.scene.children.slice().forEach(top => { const parts = []; top.traverse(o => { if (!o.isMesh) return; const g = o.geometry; if (!g.userData.keep) { g.applyMatrix4(o.matrixWorld); g.userData.keep = true; } parts.push({ g, c: o.material.name }); }); const bb = new T3.Box3(); parts.forEach(p => { p.g.computeBoundingBox(); bb.union(p.g.boundingBox); }); M[top.name] = { parts, dim: bb.getSize(new T3.Vector3()), min: bb.min }; });
      done && done(); end();
    }, undefined, end);
  }
  const mate = (c, o) => { if (o && o[c]) { const k = c + o[c]; if (!tint[k]) { tint[k] = cls(c).clone(); tint[k].color.set(o[c]); } return tint[k]; } return cls(c); };
  function inst(name, o) { const m = M[name]; if (!m) return null; const g = new T3.Group(); m.parts.forEach(p => { const q = new T3.Mesh(p.g, mate(p.c, o)), gl = p.c === 'glas'; q.castShadow = !gl && p.c !== 'licht'; q.receiveShadow = !gl; if (gl) q.renderOrder = 3; g.add(q); }); return g; }
  // Waren: Modell + gedrucktes Etikett
  let orm = null; const lab = {};
  function ormT() { if (orm) return orm; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgb(255,105,0)'; g.fillRect(0, 0, 64, 56); [[90, 0], [95, 0], [70, 255], [190, 0], [60, 0], [110, 0], [90, 0], [110, 0]].forEach(([r, m], i) => { g.fillStyle = `rgb(255,${r},${m})`; g.fillRect(i * 8, 56, 8, 8); }); orm = new T3.CanvasTexture(c); orm.flipY = false; return orm; }
  function labelMat(pid) { if (lab[pid]) return lab[pid]; const m = lab[pid] = new T3.MeshStandardMaterial({ color: '#d8d8d8', roughness: 1, metalness: 1, roughnessMap: ormT(), metalnessMap: ormT() }); if (!(W[pid] && W[pid][1])) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 256, 256); g.drawImage(i, 44, 24, 168, 168); m.map = new T3.CanvasTexture(c); m.map.flipY = false; m.map.encoding = T3.sRGBEncoding; m.color.setRGB(1, 1, 1); m.needsUpdate = true; }; i.src = 'assets/bilder/w_' + pid + '.webp'; } else tex('waren/' + pid + '.webp', true, t => { m.map = t; m.color.setRGB(1, 1, 1); m.needsUpdate = true; }, false); return m; }
  const W = typeof WAREN === 'undefined' ? {} : WAREN;
  function item(pid, low) { const w = W[pid]; if (!w) return null; const m = low && M[w[0] + '_l'] || M[w[0]]; if (!m) return null; return { dim: M[w[0]].dim, kind: w[0], parts: m.parts.map(p => ({ g: p.g, m: p.c === 'druck' ? labelMat(pid) : cls(p.c) })) }; }
  const IS = .84;   // Waren leicht vergrößert (1/1,6 × 1,35), damit man sie auf dem Handy erkennt
  function itemObj(pid, k) { const it = item(pid, false); if (!it) return null; const g = new T3.Group(), s = IS * (k || 1); it.parts.forEach(p => { const m = new T3.Mesh(p.g, p.m); m.castShadow = m.receiveShadow = true; g.add(m); }); g.scale.setScalar(s); return g; }

  // ---------- Umgebung für Spiegelungen: Supermarkthalle mit Lichtbändern ----------
  function makeEnv() {
    const s = new T3.Scene(), b = (w, h, d, x, y, z, r, g, bl) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ side: T3.DoubleSide })); m.material.color.setRGB(r, g, bl); m.position.set(x, y, z); s.add(m); };
    b(30, 12, 30, 0, 2, 0, .42, .43, .45); b(29, .1, 29, 0, -3.6, 0, .34, .34, .34); for (let i = -2; i <= 2; i++) for (let k = -1; k <= 1; k++) b(1.2, .1, 6.4, i * 5, 7.6, k * 9, 9, 8.8, 8.2);
    b(28, 5, .1, 0, 1.6, 14.6, 1.7, 2.1, 2.7); [[.7, .16, .12], [.14, .32, .6], [.75, .5, .1], [.16, .5, .24]].forEach((c, i) => { b(.3, 4.5, 6, -14.4, -.8, -9 + i * 6.4, c[0], c[1], c[2]); b(.3, 4.5, 6, 14.4, -.8, 9 - i * 6.4, c[0], c[1], c[2]); }); b(22, 4, .3, 0, -1, -14.4, .5, .36, .22);
    const pm = new T3.PMREMGenerator(R), t = pm.fromScene(s, .02, .1, 100).texture; pm.dispose(); return t;
  }
  // ---------- Himmel ----------
  const skyU = { uTop: { value: new T3.Color() }, uHor: { value: new T3.Color() }, uSunD: U.uSunD, uSunC: { value: new T3.Color() }, uT: { value: 0 }, uCl: { value: .4 }, uNight: { value: 0 } };
  const sky = new T3.Mesh(new T3.SphereGeometry(110, 32, 20), new T3.ShaderMaterial({ uniforms: skyU, side: T3.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uTop, uHor, uSunD, uSunC; uniform float uT, uCl, uNight;
float h2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); } float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }
float fb( vec2 p ) { float a = .5, s = 0.; for ( int i = 0; i < 5; i ++ ) { s += a * n2( p ); p = p * 2.03 + 7.1; a *= .5; } return s; }
void main() { vec3 d = normalize( vD ); float y = max( d.y, 0.0 ); vec3 c = mix( uHor, uTop, pow( y, .55 ) ); float sd = max( dot( d, normalize( uSunD ) ), 0.0 ); c += uSunC * ( pow( sd, 900.0 ) * 14.0 + pow( sd, 24.0 ) * .22 );
  if ( d.y > 0.02 ) { vec2 p = d.xz / ( d.y + .12 ) * 1.1 + uT * .006; float f = smoothstep( 1. - uCl, 1.25 - uCl * .6, fb( p ) + .22 ), l = fb( p + .35 ); c = mix( c, mix( uHor * .75, vec3( 1. ) * dot( uHor, vec3( .45 ) ) + uSunC * .45, smoothstep( .2, .8, l ) ), f * smoothstep( .02, .2, d.y ) * .88 ); if ( uNight > 0. ) c += step( .9975, h2( floor( d.xz / ( d.y + .3 ) * 190. ) ) ) * uNight * ( 1. - f ) * .6; }
  gl_FragColor = vec4( c, 1. );
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}` })); sky.frustumCulled = false; sky.renderOrder = -10;

  // ---------- Nachbearbeitung ----------
  let q = 1, post = false, pw = 0, ph = 0, rt = null, rtA, rtA2, rtB = [], rtL, mir = null; const fsC = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsG = new T3.BufferGeometry(); fsG.setAttribute('position', new T3.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const fsM = new T3.Mesh(fsG), fsS = new T3.Scene(); fsM.frustumCulled = false; fsS.add(fsM);
  const fs = (u, f) => new T3.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader: 'varying vec2 vUv;\n' + f });
  const un = o => { const r = {}; for (const k in o) r[k] = { value: o[k] }; return r; };
  const mAO = fs(un({ tD: null, uP: new T3.Matrix4(), uPi: new T3.Matrix4(), uPx: new T3.Vector2(), uRad: .34 }), `uniform sampler2D tD; uniform mat4 uP, uPi; uniform vec2 uPx; uniform float uRad;
vec3 vp( vec2 uv ) { vec4 p = uPi * vec4( vec3( uv, texture2D( tD, uv ).r ) * 2. - 1., 1. ); return p.xyz / p.w; }
void main() { float dz = texture2D( tD, vUv ).r; if ( dz > .99999 ) { gl_FragColor = vec4( 1. ); return; } vec3 p = vp( vUv ); if ( p.z < -26. ) { gl_FragColor = vec4( 1. ); return; }
 vec3 r = vp( vUv + vec2( uPx.x, 0. ) ) - p, l = p - vp( vUv - vec2( uPx.x, 0. ) ), u = vp( vUv + vec2( 0., uPx.y ) ) - p, d = p - vp( vUv - vec2( 0., uPx.y ) ); vec3 n = normalize( cross( abs( r.z ) < abs( l.z ) ? r : l, abs( u.z ) < abs( d.z ) ? u : d ) );
 float a0 = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2831, o = 0., sr = clamp( uRad * uP[ 1 ][ 1 ] * .5 / -p.z, 0., .22 ); float asp = uPx.y / uPx.x;
 for ( int i = 0; i < 12; i ++ ) { float f = ( float( i ) + .5 ) / 12., a = a0 + float( i ) * 2.39996; vec2 uv = vUv + vec2( cos( a ) / asp, sin( a ) ) * sr * sqrt( f ); vec3 s = vp( uv ) - p; float dd = dot( s, s ); o += max( 0., dot( s, n ) / sqrt( dd + 1e-5 ) - .12 ) * smoothstep( uRad * uRad * 2.2, 0., dd ); }
 gl_FragColor = vec4( clamp( 1. - o / 12. * 2.1, 0., 1. ), 0., 0., 1. ); }`);
  const mBl = fs(un({ tA: null, tD: null, uPx: new T3.Vector2(), uN: new T3.Vector2() }), `uniform sampler2D tA, tD; uniform vec2 uPx, uN; float lz( vec2 u ) { float d = texture2D( tD, u ).r * 2. - 1.; return 2. * uN.x * uN.y / ( uN.y + uN.x - d * ( uN.y - uN.x ) ); }
void main() { float z = lz( vUv ), s = 0., w = 0.; for ( int y = -2; y < 2; y ++ ) for ( int x = -2; x < 2; x ++ ) { vec2 u = vUv + ( vec2( x, y ) + .5 ) * uPx; float k = exp( -abs( lz( u ) - z ) * 14. / ( 1. + z * .3 ) ); s += texture2D( tA, u ).r * k; w += k; } gl_FragColor = vec4( s / max( w, 1e-4 ) ); }`);
  const mDn = fs(un({ tA: null, uPx: new T3.Vector2(), uTh: 0 }), `uniform sampler2D tA; uniform vec2 uPx; uniform float uTh; vec3 s( vec2 o ) { vec3 c = min( texture2D( tA, vUv + o * uPx ).rgb, vec3( 24. ) ); return uTh > 0. ? c * smoothstep( uTh, uTh * 2.2, max( c.r, max( c.g, c.b ) ) ) / ( 1. + max( c.r, max( c.g, c.b ) ) * .08 ) : c; }
void main() { gl_FragColor = vec4( s( vec2( 0. ) ) * .25 + ( s( vec2( -1.5, -1.5 ) ) + s( vec2( 1.5, -1.5 ) ) + s( vec2( -1.5, 1.5 ) ) + s( vec2( 1.5, 1.5 ) ) ) * .125 + ( s( vec2( -2.5, 0. ) ) + s( vec2( 2.5, 0. ) ) + s( vec2( 0., -2.5 ) ) + s( vec2( 0., 2.5 ) ) ) * .0625, 1. ); }`);
  const mCo = fs(un({ tC: null, tA: null, b0: null, b1: null, b2: null, b3: null, uE: 1, uAO: 1, uT: 0, uWarm: new T3.Vector3(1, 1, 1) }), `uniform sampler2D tC, tA, b0, b1, b2, b3; uniform float uE, uAO, uT; uniform vec3 uWarm;
vec3 aces( vec3 c ) { mat3 a = mat3( .59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777 ), b = mat3( 1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602 ); c = a * c / .6; c = ( c * ( c + .0245786 ) - .000090537 ) / ( c * ( .983729 * c + .4329510 ) + .238081 ); return clamp( b * c, 0., 1. ); }
void main() { vec3 c = texture2D( tC, vUv ).rgb; float ao = mix( 1., texture2D( tA, vUv ).r, uAO ); float lm = max( c.r, max( c.g, c.b ) ); c *= mix( ao, 1., smoothstep( .9, 2., lm ) );
 vec3 b = texture2D( b0, vUv ).rgb * .34 + texture2D( b1, vUv ).rgb * .3 + texture2D( b2, vUv ).rgb * .24 + texture2D( b3, vUv ).rgb * .2; c += b * .16;
 vec2 v = vUv - .5; c *= 1. - dot( v, v ) * .42; c = aces( c * uE * uWarm ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ), c, 1.12 ); c = mix( c, c * c * ( 3. - 2. * c ), .18 ); c = mix( pow( max( c, 0. ), vec3( .41666 ) ) * 1.055 - .055, c * 12.92, vec3( lessThanEqual( c, vec3( .0031308 ) ) ) );
 c += ( fract( sin( dot( gl_FragCoord.xy + uT, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - .5 ) / 160.; gl_FragColor = vec4( c, dot( c, vec3( .299, .587, .114 ) ) ); }`);
  const mFx = fs(un({ tA: null, uPx: new T3.Vector2() }), `uniform sampler2D tA; uniform vec2 uPx;
void main() { vec4 m = texture2D( tA, vUv ); float a = texture2D( tA, vUv + vec2( -.5, -.5 ) * uPx ).a, b = texture2D( tA, vUv + vec2( .5, -.5 ) * uPx ).a, c = texture2D( tA, vUv + vec2( -.5, .5 ) * uPx ).a, d = texture2D( tA, vUv + vec2( .5, .5 ) * uPx ).a; float mn = min( m.a, min( min( a, b ), min( c, d ) ) ), mx = max( m.a, max( max( a, b ), max( c, d ) ) );
 if ( mx - mn < max( .03, mx * .1 ) ) { vec3 n = ( texture2D( tA, vUv + vec2( uPx.x, 0. ) ).rgb + texture2D( tA, vUv - vec2( uPx.x, 0. ) ).rgb + texture2D( tA, vUv + vec2( 0., uPx.y ) ).rgb + texture2D( tA, vUv - vec2( 0., uPx.y ) ).rgb ) * .25; gl_FragColor = vec4( m.rgb + ( m.rgb - n ) * .28, 1. ); return; }
 vec2 dir = vec2( -( ( a + b ) - ( c + d ) ), ( a + c ) - ( b + d ) ); dir = clamp( dir / ( min( abs( dir.x ), abs( dir.y ) ) + max( ( a + b + c + d ) * .03, .0078 ) ), -8., 8. ) * uPx;
 vec3 r = .5 * ( texture2D( tA, vUv - dir * .1667 ).rgb + texture2D( tA, vUv + dir * .1667 ).rgb ), s = r * .5 + .25 * ( texture2D( tA, vUv - dir * .5 ).rgb + texture2D( tA, vUv + dir * .5 ).rgb ); float l = dot( s, vec3( .299, .587, .114 ) ); gl_FragColor = vec4( l < mn || l > mx ? r : s, 1. ); }`);
  const draw = (m, t) => { fsM.material = m; R.setRenderTarget(t || null); R.render(fsS, fsC); };
  function free() { [rt, rtA, rtA2, rtL].concat(rtB).forEach(t => t && t.dispose()); if (rt && rt.depthTexture) rt.depthTexture.dispose(); rt = null; rtB = []; if (mir) { mir.dispose(); mir = null; U.uMir.value = null; } U.uMirOn.value = 0; }
  function targets() {
    const s = R.getDrawingBufferSize(new T3.Vector2()); if (rt && s.x === pw && s.y === ph) return; free(); pw = Math.max(8, s.x); ph = Math.max(8, s.y); const H = { type: T3.HalfFloatType, format: T3.RGBAFormat, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false, stencilBuffer: false }, mk = (w, h, o) => new T3.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), Object.assign({}, H, o));
    rt = mk(pw, ph, { depthBuffer: true }); rt.depthTexture = new T3.DepthTexture(pw, ph, T3.UnsignedIntType); rtA = mk(pw / 2, ph / 2, { type: T3.UnsignedByteType }); rtA2 = mk(pw / 2, ph / 2, { type: T3.UnsignedByteType }); rtL = mk(pw, ph, { type: T3.UnsignedByteType }); for (let i = 0; i < 4; i++) rtB.push(mk(pw >> (i + 2), ph >> (i + 2)));
    mir = mk(pw / 2, ph / 2, { depthBuffer: true, minFilter: T3.LinearMipmapLinearFilter, generateMipmaps: true }); U.uMir.value = mir.texture;
  }
  const mc = new T3.PerspectiveCamera(), mv = new T3.Vector3(), mt = new T3.Vector3(), mq = new T3.Quaternion(), mu = new T3.Vector3(), BIAS = new T3.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  function mirror(scene, cam) {   // Boden y = 0: gespiegelte Kamera in halber Auflösung
    cam.updateMatrixWorld(); cam.getWorldPosition(mv); if (mv.y < .05) return; cam.getWorldQuaternion(mq); mt.set(0, 0, -1).applyQuaternion(mq).add(mv); mu.set(0, 1, 0).applyQuaternion(mq); mc.position.set(mv.x, -mv.y, mv.z); mt.y = -mt.y; mu.y = -mu.y; mc.up.copy(mu).negate(); mc.up.copy(mu); mc.lookAt(mt); mc.projectionMatrix.copy(cam.projectionMatrix); mc.near = cam.near; mc.far = cam.far; mc.updateMatrixWorld(); mc.matrixWorldInverse.copy(mc.matrixWorld).invert();
    U.uMirM.value.copy(BIAS).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse); const on = U.uMirOn.value, au = R.shadowMap.autoUpdate; U.uMirOn.value = 0; U.uMir.value = null; R.shadowMap.autoUpdate = false; R.setRenderTarget(mir); R.clear(); R.render(scene, mc); R.shadowMap.autoUpdate = au; U.uMir.value = mir.texture; U.uMirOn.value = 1;
  }
  // views: [{ cam, x, w, pre }] (x, w als Anteil der Breite)
  function frame(scene, views, o) {
    const one = views.length === 1;
    if (!post) { R.setRenderTarget(null); const s = R.getSize(new T3.Vector2()); views.forEach(v => { v.pre && v.pre(); if (!one) { R.setScissorTest(true); R.setViewport(s.x * v.x, 0, s.x * v.w, s.y); R.setScissor(s.x * v.x, 0, s.x * v.w, s.y); } R.render(scene, v.cam); }); if (!one) { R.setScissorTest(false); R.setViewport(0, 0, s.x, s.y); } return; }
    targets(); if (one && o.mirror) { mirror(scene, views[0].cam); } else U.uMirOn.value = 0;
    views.forEach(v => { v.pre && v.pre(); rt.viewport.set(pw * v.x, 0, pw * v.w, ph); rt.scissor.copy(rt.viewport); rt.scissorTest = !one; R.setRenderTarget(rt); R.render(scene, v.cam); }); rt.viewport.set(0, 0, pw, ph); rt.scissorTest = false;
    const c = views[0].cam, ao = one ? 1 : 0; if (ao) { const u = mAO.uniforms; u.tD.value = rt.depthTexture; u.uP.value.copy(c.projectionMatrix); u.uPi.value.copy(c.projectionMatrixInverse); u.uPx.value.set(1 / pw, 1 / ph); u.uRad.value = o.top ? .5 : .34; draw(mAO, rtA); const b = mBl.uniforms; b.tA.value = rtA.texture; b.tD.value = rt.depthTexture; b.uPx.value.set(2 / pw, 2 / ph); b.uN.value.set(c.near, c.far); draw(mBl, rtA2); }
    let src = rt.texture, sw = pw, sh = ph; rtB.forEach((t, i) => { const u = mDn.uniforms; u.tA.value = src; u.uPx.value.set(1 / sw, 1 / sh); u.uTh.value = i ? 0 : .95; draw(mDn, t); src = t.texture; sw = t.width; sh = t.height; });
    const u = mCo.uniforms; u.tC.value = rt.texture; u.tA.value = rtA2.texture; rtB.forEach((t, i) => { u['b' + i].value = t.texture; }); u.uE.value = o.exp; u.uAO.value = ao; u.uT.value = (o.now || 0) % 97; draw(mCo, rtL); mFx.uniforms.tA.value = rtL.texture; mFx.uniforms.uPx.value.set(1 / pw, 1 / ph); draw(mFx, null);
  }
  function quality(n) { q = n; const gl2 = R.capabilities.isWebGL2, p = n >= 2 && gl2; if (p !== post) { post = p; R.toneMapping = p ? T3.NoToneMapping : T3.ACESFilmicToneMapping; R.outputEncoding = p ? T3.LinearEncoding : T3.sRGBEncoding; if (!p) free(); return true; } return false; }
  function init(r, v) { R = r; maxAni = Math.min(8, r.capabilities.getMaxAnisotropy()); R.outputEncoding = T3.sRGBEncoding; R.toneMapping = T3.ACESFilmicToneMapping; if (R.capabilities.isWebGL2) R.getContext().getExtension('EXT_color_buffer_float'); let n = 3; const d = () => { if (--n >= 0) v(); }; loadGlb('moebel', d); loadGlb('welt', d); loadGlb('waren', d); return makeEnv(); }
  return { init, quality, frame, U, M, RAW, patch, wrap, pbr, plane, box, inst, item, itemObj, labelMat, cls, IS, sky, skyU, tex, get post() { return post; }, get q() { return q; }, progress: () => total ? 1 - pend / total : 1, ready: f => pend > 0 ? cbs.push(f) : f() };
})();
