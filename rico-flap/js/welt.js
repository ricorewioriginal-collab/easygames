/* Flattersturm – Grafik: Bildaufbau (HDR, Leuchten, Filmlook), Himmel, Gelände, Rohre, Wetter und Partikel.
   Three.js r128 aus ../vendor. Alle Farben laufen linear, die Umrechnung für den Bildschirm macht der letzte Schritt. */
(function () {
  'use strict';
  var FS = window.FS = window.FS || {}, T = window.THREE;
  if (!T) return;
  var clamp = FS.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var rand = FS.rand = function (a, b) { return a + Math.random() * (b - a); };
  var mix = FS.mix = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  var C = FS.C = function (hex, k) { var c = new T.Color(hex).convertSRGBToLinear(); return k ? c.multiplyScalar(k) : c; };

  // ---------- Welten ----------
  var WELTEN = FS.WELTEN = [
    { name: 'Morgenküste', top: '#1f6fa8', mid: '#f7a36b', hor: '#ffe0a6', fog: '#f6c48e', far: '#c98a76', sun: [.42, .2, -.88], sunCol: '#ffd9a0', sunI: 1.35, hemi: ['#ffd9b8', '#31586b', .5], cloud: ['#fff0dc', .62], stars: 0, aurora: 0, env: .75, exp: 1.02,
      pipe: '#1d4d78', lip: '#e9563a', stripe: '#f4ead6', glow: '#ffd25a', style: 'turm', tex: 'grass', lo: '#e8cf94', hi: '#5f9d4a', rock: '#8d7766', water: '#0f6f86', wetter: 'moewe', dichte: [26, 118] },
    { name: 'Flüsterwald', top: '#1d7fb0', mid: '#8fd6c8', hor: '#e9f7c4', fog: '#bfe3bd', far: '#5f9f8c', sun: [-.5, .62, -.6], sunCol: '#fff2c4', sunI: 1.5, hemi: ['#d9f5e6', '#3c6a2e', .55], cloud: ['#ffffff', .5], stars: 0, aurora: 0, env: .7, exp: .98,
      pipe: '#efe0c4', lip: '#d0342f', stripe: '#d0342f', glow: '#ffb52e', style: 'moos', tex: 'grass', lo: '#79b548', hi: '#4c9440', rock: '#7c7a6a', wetter: 'pollen', dichte: [24, 110] },
    { name: 'Glutwüste', top: '#2a6f9e', mid: '#ff9a52', hor: '#ffd98c', fog: '#f3a765', far: '#c0603c', sun: [.6, .34, -.72], sunCol: '#ffd08a', sunI: 1.55, hemi: ['#ffe0b0', '#a5522c', .5], cloud: ['#fff0d0', .22], stars: 0, aurora: 0, env: .7, exp: 1,
      pipe: '#1e8c8a', lip: '#f0b252', stripe: '#13625f', glow: '#ff7a3c', style: 'rost', tex: 'sand', lo: '#e9a860', hi: '#c8653a', rock: '#a94a2e', mesa: true, wetter: 'sand', dichte: [28, 118] },
    { name: 'Frostgipfel', top: '#0b2550', mid: '#3f86b8', hor: '#c5ecf2', fog: '#9fcfe2', far: '#6fa3c4', sun: [-.4, .3, -.86], sunCol: '#e4f4ff', sunI: 1.15, hemi: ['#d5efff', '#6c93b5', .55], cloud: ['#e8f7ff', .35], stars: .55, aurora: 1, env: .8, exp: 1,
      pipe: '#1f4fa8', lip: '#eaf8ff', stripe: '#cfeefe', glow: '#7af3ff', style: 'eis', tex: 'snow', lo: '#eef8ff', hi: '#dcefff', rock: '#6e8aa6', wetter: 'schnee', dichte: [24, 112] },
    { name: 'Neonstadt', top: '#03060f', mid: '#0c2434', hor: '#1c5a66', fog: '#0d2b38', far: '#0a2230', sun: [.3, .5, -.7], sunCol: '#7fd8ff', sunI: .5, hemi: ['#3f9fc0', '#0a1018', .5], cloud: ['#1d4654', .55], stars: .7, aurora: 0, env: .9, exp: 1.12,
      pipe: '#141c26', lip: '#222e3c', stripe: '#ff3d6e', glow: '#ff3d6e', glow2: '#2ff3e0', style: 'neon', tex: 'cobble', lo: '#26313c', hi: '#1c2630', rock: '#1d2833', stadt: true, wetter: 'regen', dichte: [20, 108] }
  ];

  // ---------- Renderer ----------
  var W = FS.welt = { view: { w: 16, h: 13, camX: 3, cy: 5, dist: 14, hoch: false }, quality: 2, scroll: 0, id: -1, t: 0 };
  var buehne = document.getElementById('stage');
  var renderer;
  try { renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.FS_FOTO }); }
  catch (e) { FS.keinWebGL = true; return; }
  W.renderer = renderer;
  var gl2 = renderer.capabilities.isWebGL2;
  renderer.outputEncoding = T.sRGBEncoding; renderer.info.autoReset = false;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  buehne.appendChild(renderer.domElement);
  var scene = W.scene = new T.Scene();
  var cam = W.cam = new T.PerspectiveCamera(50, 1, .5, 700);
  scene.fog = new T.Fog('#ffffff', 26, 118);
  var hemi = new T.HemisphereLight('#fff', '#444', .5), sun = new T.DirectionalLight('#fff', 1.2);
  sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  var sc = sun.shadow.camera; sc.left = -15; sc.right = 15; sc.top = 15; sc.bottom = -10; sc.near = 1; sc.far = 70;
  // Gegenlicht von vorn: hält Vogel und Rohre auch in dunklen Welten lesbar
  var front = new T.DirectionalLight('#fff', .55);
  scene.add(hemi, sun, sun.target, front, front.target);

  // ---------- Bildaufbau: HDR-Bild, Leuchten, Filmlook ----------
  var quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), quadScene = new T.Scene(); quad.frustumCulled = false; quadScene.add(quad);
  var VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function pass(fs, uni, extra) { return new T.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: fs, uniforms: uni, depthTest: false, depthWrite: false }, extra || {})); }
  var mDown = pass('uniform sampler2D t;uniform vec2 px;uniform float cut;varying vec2 u;vec3 s(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(24.));if(cut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(cut,cut+1.1,l);}return c;}' +
    'void main(){gl_FragColor=vec4(s(vec2(0.))*.28+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.18,1.);}', { t: { value: null }, px: { value: new T.Vector2() }, cut: { value: 0 } });
  var mUp = pass('uniform sampler2D t;uniform vec2 px;uniform float k;varying vec2 u;vec3 s(float x,float y){return texture2D(t,u+vec2(x,y)*px).rgb;}' +
    'void main(){vec3 c=s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.);gl_FragColor=vec4(c/16.*k,1.);}', { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }, { blending: T.AdditiveBlending, transparent: true });
  var mEnd = pass('uniform sampler2D t,b;uniform float exp_,bloom,vig,ca,grau,fade,rot;uniform vec3 fadeCol;varying vec2 u;' +
    'vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}' +
    'void main(){vec2 d=u-.5;float r2=dot(d,d);vec2 o=d*r2*ca;vec3 c=vec3(texture2D(t,u-o).r,texture2D(t,u).g,texture2D(t,u+o).b);' +
    'c+=texture2D(b,u).rgb*bloom;c*=exp_;c*=1.-vig*r2*1.35;c=mix(c,fadeCol,fade);c+=vec3(1.,.08,.04)*rot*r2*2.2;c=aces(c*.82);' +
    'float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12-grau);c=mix(c,c*c*(3.-2.*c),.22);' +
    'c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));' +
    'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}',
    { t: { value: null }, b: { value: null }, exp_: { value: 1 }, bloom: { value: .55 }, vig: { value: .5 }, ca: { value: 0 }, grau: { value: 0 }, fade: { value: 0 }, rot: { value: 0 }, fadeCol: { value: new T.Color(1, 1, 1) } });
  W.fx = mEnd.uniforms;
  var rt = null, stufen = [], hdr = gl2 && !!renderer.extensions.get('EXT_color_buffer_float');
  function malen(mat, ziel) { quad.material = mat; renderer.setRenderTarget(ziel); renderer.render(quadScene, quadCam); }
  function ziele(w, h) {
    if (rt) rt.dispose(); stufen.forEach(function (s) { s.dispose(); }); stufen = []; rt = null;
    if (!hdr || W.quality < 1) return;
    var o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: false };
    if (W.quality > 1 && T.WebGLMultisampleRenderTarget) { rt = new T.WebGLMultisampleRenderTarget(w, h, o); rt.samples = 4; } else rt = new T.WebGLRenderTarget(w, h, o);
    for (var i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); stufen.push(new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false }, o))); }
  }

  W.resize = function () {
    var w = window.innerWidth || 1, h = window.innerHeight || 1, a = w / h, tan = Math.tan(T.MathUtils.degToRad(25)), v = W.view;
    var breit = a < 1 ? 8.2 : 15, dist = Math.max(12.6 / (2 * tan), breit / (2 * tan * a));
    v.dist = dist; v.h = 2 * dist * tan; v.w = v.h * a; v.hoch = a < 1; v.camX = v.w * (a < 1 ? .16 : .24);
    var ueber = v.h - 12.6; v.cy = -.9 - ueber * .42 + v.h / 2;
    cam.aspect = a; cam.updateProjectionMatrix();
    var cap = W.quality > 1 ? 1.75 : W.quality ? 1.35 : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap)); renderer.setSize(w, h, false);
    var s = renderer.getDrawingBufferSize(new T.Vector2()); ziele(s.x, s.y);
    if (partikel) partikel.uniforms.px.value = s.y / (2 * tan);
  };
  W.setQuality = function (q) {
    W.quality = q; renderer.shadowMap.enabled = q > 1; sun.castShadow = q > 1;
    renderer.toneMapping = (hdr && q > 0) ? T.NoToneMapping : T.ACESFilmicToneMapping;
    scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); });
    W.resize();
  };

  // ---------- Himmel ----------
  var skyU = { top: { value: new T.Color() }, mid: { value: new T.Color() }, hor: { value: new T.Color() }, fogc: { value: new T.Color() }, sunc: { value: new T.Color() }, sd: { value: new T.Vector3(0, 1, 0) }, cc: { value: new T.Color() }, ca: { value: .5 }, st: { value: 0 }, au: { value: 0 }, t: { value: 0 }, sx: { value: 0 } };
  var skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'varying vec3 d;uniform vec3 top,mid,hor,fogc,sunc,sd,cc;uniform float ca,st,au,t,sx;' +
      'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}' +
      'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}' +
      'void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.2,y));c=mix(c,top,smoothstep(.12,.62,y));c=mix(fogc,c,smoothstep(-.01,.07,v.y));' +
      'float s=max(dot(v,normalize(sd)),0.);c+=sunc*(pow(s,900.)*9.+pow(s,48.)*.42+pow(s,7.)*.2);' +
      'if(st>0.){vec2 g=vec2(atan(v.x,-v.z)*60.,v.y*70.);vec2 i=floor(g),f=fract(g)-.5;float r=h(i);float tw=.6+.4*sin(t*2.+r*40.);c+=vec3(.8,.93,1.)*step(.965,r)*smoothstep(.22,.0,length(f+vec2(r-.98,.98-r)*8.))*tw*st*1.7*smoothstep(.08,.35,v.y);}' +
      'if(au>0.){float x=atan(v.x,-v.z);float w=fb(vec2(x*2.2+t*.03,t*.05));float b=v.y-.2-w*.22;float a=smoothstep(0.,.03,b)*exp(-b*7.)*(.55+.45*fb(vec2(x*14.+t*.12,2.)));c+=mix(vec3(.12,1.,.62),vec3(.35,.4,1.),clamp(b*4.,0.,1.))*a*au*.95;}' +
      'if(v.y>.015){vec2 p=v.xz/(v.y+.16)*.95+vec2(sx*.012+t*.012,0.);float q=fb(p*1.25);float m=smoothstep(1.-ca,1.-ca+.34,q+.16);float li=fb(p*1.25+normalize(sd).xz*.22);vec3 k=mix(cc,mix(mid,cc,.35)*.72,clamp((li-q)*2.4+.45,0.,1.));k+=sunc*pow(s,10.)*.45;c=mix(c,k,m*smoothstep(.015,.2,v.y)*.9);}' +
      'gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
  var skyGeo = new T.SphereGeometry(1, 48, 32), sky = new T.Mesh(skyGeo, skyMat); sky.frustumCulled = false; sky.renderOrder = -10; sky.scale.setScalar(300); scene.add(sky);
  var envScene = new T.Scene(), envSky = new T.Mesh(skyGeo, skyMat); envSky.scale.setScalar(50); envScene.add(envSky);
  var pmrem = new T.PMREMGenerator(renderer), envs = [];

  // ---------- Geladenes: Modelle und Texturen ----------
  var modelle = {}, texturen = {};
  var DATEIEN = ['trees_A_large', 'trees_A_medium', 'trees_B_large', 'tree_single_A', 'tree_single_B', 'rock_single_C', 'rock_single_D', 'rock_single_E', 'cloud_big', 'cloud_small', 'building_castle_red', 'building_tower_A_blue', 'building_windmill_yellow', 'building_home_A_red', 'building_home_B_blue', 'building_church_red', 'tent', 'barrel_large'];
  W.laden = function (fortschritt) {
    var tex = ['grass', 'sand', 'snow', 'cobble', 'rock'], n = 0, ges = DATEIEN.length + tex.length * 2, loader = new T.GLTFLoader();
    var eins = function () { n++; fortschritt(n / ges); };
    var jobs = DATEIEN.map(function (f) { return new Promise(function (ok) {
      loader.load('assets/modelle/' + f + '.glb', function (g) { var geos = [], mat = null; g.scene.updateMatrixWorld(true); g.scene.traverse(function (o) { if (o.isMesh) { var q = o.geometry.clone(); q.applyMatrix4(o.matrixWorld); geos.push(q); mat = o.material; } }); mat.envMapIntensity = .42; mat.roughness = .85; mat.metalness = 0; if (mat.map) mat.map.anisotropy = 4; modelle[f] = { geos: geos, mat: mat }; eins(); ok(); }, undefined, function () { eins(); ok(); }); }); });
    tex.forEach(function (t) { ['d', 'n'].forEach(function (a) { jobs.push(new Promise(function (ok) { var i = new Image(); i.onload = function () { texturen[t + '_' + a] = a === 'd' ? detail(i) : normal(i); eins(); ok(); }; i.onerror = function () { eins(); ok(); }; i.src = 'assets/tex/' + t + '_' + a + '.jpg'; })); }); });
    kaktus(); return Promise.all(jobs);
  };
  function normal(img) { var t = new T.Texture(img); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; }
  // Farbtextur → helle Grauzeichnung: nur Struktur, die Farbe kommt aus der Welt
  function detail(img) {
    var c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'); x.drawImage(img, 0, 0, 512, 512);
    var d = x.getImageData(0, 0, 512, 512), p = d.data, s = 0, i; for (i = 0; i < p.length; i += 4) s += p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; s /= p.length / 4;
    for (i = 0; i < p.length; i += 4) { var l = clamp(205 + ((p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) - s) * 1.05, 90, 255); p[i] = p[i + 1] = p[i + 2] = l; }
    x.putImageData(d, 0, 0); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.encoding = T.sRGBEncoding; return t;
  }

  // ---------- Bausatz: viele Teile mit Eckenfarben zu einem Netz ----------
  var Bau = FS.Bau = function () { this.p = []; this.n = []; this.c = []; };
  Bau.prototype.add = function (geo, farbe, o) {
    o = o || {}; var g = geo.index ? geo.toNonIndexed() : geo.clone(), m = new T.Matrix4(), s = o.s == null ? [1, 1, 1] : o.s.length ? o.s : [o.s, o.s, o.s], q = new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.ord || 'XYZ'));
    m.compose(new T.Vector3(o.x || 0, o.y || 0, o.z || 0), q, new T.Vector3(s[0], s[1], s[2])); g.applyMatrix4(m);
    var P = g.attributes.position, N = g.attributes.normal, a = C(farbe), b = o.f2 ? C(o.f2) : null, i, k = o.k || 1, ax = o.ax || 'y', lo = 1e9, hi = -1e9, A = ax === 'x' ? P.getX : ax === 'z' ? P.getZ : P.getY;
    if (b) for (i = 0; i < P.count; i++) { var v = A.call(P, i); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); var t = b ? smooth(o.f2a || 0, o.f2b || 1, (A.call(P, i) - lo) / (hi - lo || 1)) : 0; this.c.push((b ? mix(a.r, b.r, t) : a.r) * k, (b ? mix(a.g, b.g, t) : a.g) * k, (b ? mix(a.b, b.b, t) : a.b) * k); }
    g.dispose(); return this;
  };
  Bau.prototype.fertig = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; };

  // Kaktus aus eigenen Formen
  function kaktus() {
    var b = new Bau(), k = function (x, y, z, h, r) { var g = new T.CylinderGeometry(r, r, h, 16, 1, true), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + .13 * Math.cos(a * 8); p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); b.add(g, '#3c7a3a', { x: x, y: y + h / 2, z: z, f2: '#6fae4e' }); b.add(new T.SphereGeometry(r * 1.02, 14, 8), '#74b553', { x: x, y: y + h, z: z }); };
    k(0, 0, 0, 2.5, .34); k(.85, .95, 0, 1, .22); k(-.8, 1.25, 0, .75, .2); b.add(new T.CylinderGeometry(.2, .2, .85, 12), '#4d8d42', { x: .45, y: .98, rz: 1.57 }).add(new T.CylinderGeometry(.18, .18, .8, 12), '#4d8d42', { x: -.42, y: 1.28, rz: 1.57 });
    b.add(new T.IcosahedronGeometry(.17, 0), '#ff5a7a', { x: 0, y: 2.88 }).add(new T.IcosahedronGeometry(.12, 0), '#ffc53d', { x: .85, y: 2.2 }); modelle.kaktus = { geos: [b.fertig()], mat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .5 }) };
  }

  // ---------- Gelände: ein Stück mit nahtloser Wiederholung, dreimal nebeneinander ----------
  var L = 100, NX = 100, ZV = 9, ZH = -80, NZ = 58, gelaende = [], aktiv = null;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rausch(seed) {
    var r = rng(seed), tab = []; for (var i = 0; i < 4096; i++) tab.push(r());
    var g = function (x, z, per) { x = ((x % per) + per) % per; return tab[(x * 157 + (z & 255) * 613 + per * 31) & 4095]; };
    var n = function (x, z, per) { var a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mix(mix(g(a, b, per), g(a + 1, b, per), u), mix(g(a, b + 1, per), g(a + 1, b + 1, per), u), v); };
    return function (x, z, zellen, okt) { var s = 0, a = .5, per = zellen, f = zellen / L; for (var i = 0; i < okt; i++) { s += a * n(x * f, z * f + i * 17, per); a *= .5; f *= 2; per *= 2; } return s; };
  }
  function hoehe(w, N) {
    var D = WELTEN[w];
    return function (x, z) {
      var d = -z;
      if (D.water) { var i = N(x, z, 6, 4) - .47; return -1.6 + smooth(5, 15, d) * (smooth(0, .16, i) * 2.4 + Math.max(0, i) * 24) - (1 - smooth(5, 15, d)) * .5; }
      if (D.stadt) return -.02;
      var b = smooth(5, 13, d) * (N(x, z, 14, 3) - .38) * 2.4, f = smooth(15, 62, d);
      if (D.mesa) { var m = N(x, z, 7, 4), st = smooth(.5, .54, m) * 5 + smooth(.58, .61, m) * 5; return Math.max(0, b * .8) + f * st * 1.35; }
      var r = N(x, z, 5, 5), g = 1 - Math.abs(r * 2 - 1); return Math.max(d < 6 ? 0 : -.05, b) + f * (w === 3 ? Math.pow(g, 2.2) * 25 - 5 : r * 17 - 3.5);
    };
  }
  // Was wo steht: Modell, Anzahl, Tiefe von/bis, Größe von/bis
  var BEWUCHS = [
    [['tree_single_B', 16, -8, -40, 2.2, 3.6], ['trees_A_medium', 22, -9, -60, 2.6, 4.2], ['rock_single_E', 14, -6, -30, 4, 9], ['building_home_A_red', 5, -14, -42, 2.6, 3.3], ['building_home_B_blue', 4, -14, -40, 2.4, 3], ['building_tower_A_blue', 3, -18, -50, 3, 4], ['building_windmill_yellow', 2, -16, -40, 4.4, 5.4, 1], ['building_church_red', 2, -16, -44, 3, 3.6]],
    [['tree_single_A', 40, -5, -26, 2.4, 4.4], ['tree_single_B', 40, -5.5, -34, 2.6, 5], ['trees_A_large', 26, -14, -72, 4.4, 7.5], ['trees_B_large', 26, -11, -60, 4, 6.4], ['rock_single_E', 16, -4.6, -30, 4, 9], ['rock_single_C', 10, 2.2, 5, 3, 5], ['building_windmill_yellow', 2, -17, -30, 4.4, 5, 1], ['building_castle_red', 1, -40, -46, 5.5, 6.5]],
    [['kaktus', 26, -5, -44, .8, 1.7], ['rock_single_D', 26, -4.5, -50, 5, 15], ['rock_single_E', 12, 2.2, 5, 3, 6], ['tent', 5, -8, -18, 4.5, 6], ['barrel_large', 6, -5.5, -12, .45, .6]],
    [['tree_single_A', 40, -5, -36, 2.2, 4.4], ['trees_A_medium', 22, -10, -60, 3, 5.4], ['rock_single_D', 24, -4.5, -50, 5, 14], ['building_home_B_blue', 4, -9, -20, 2.6, 3.2], ['building_tower_A_blue', 2, -16, -34, 4, 5]],
    []
  ];
  var SCHNEE = { value: new T.Color(1, 1, 1) };
  function schneeMat(m) { var n = m.clone(); n.onBeforeCompile = function (s) { s.uniforms.sn = SCHNEE; s.fragmentShader = 'uniform vec3 sn;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 wN=inverseTransformDirection(normal,viewMatrix);diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.55,.75,.95),sn,smoothstep(.25,.62,wN.y));'); }; n.customProgramCacheKey = function () { return 'schnee'; }; return n; }

  function leinwand(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  FS.leinwand = leinwand;
  function fensterTex(seed) {
    var r = rng(seed), t = new T.CanvasTexture(leinwand(128, 256, function (x, w, h) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (var j = 0; j < 16; j++) for (var i = 0; i < 8; i++) { if (r() < .52) continue; var q = r(); x.fillStyle = q < .5 ? '#ffc878' : q < .75 ? '#8fe9ff' : q < .9 ? '#fff0cf' : '#ff6b8e'; x.globalAlpha = .35 + r() * .65; x.fillRect(i * 16 + 4, j * 16 + 4, 9, 8); } x.globalAlpha = 1; }));
    t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function stadtBauen(gr, r, zahl) {
    var tex = [fensterTex(3), fensterTex(8)];
    for (var k = 0; k < 5; k++) {
      var b = 3 + r() * 2.6, h = [9, 15, 21, 28, 38][k], t = 3 + r() * 2, g = new T.BoxGeometry(b, h, t), uv = g.attributes.uv;
      for (var i = 0; i < uv.count; i++) { var f = Math.floor(i / 4); uv.setXY(i, uv.getX(i) * (f < 2 ? t : b) / 6, f === 2 || f === 3 ? 0 : uv.getY(i) * h / 12); }
      var m = new T.MeshStandardMaterial({ color: C(['#1b2a36', '#22303a', '#152430', '#1f2c3a', '#182733'][k]), roughness: .38, metalness: .35, emissive: '#fff', emissiveMap: tex[k % 2], emissiveIntensity: k > 2 ? .85 : 1.15 });
      var n = [10, 11, 10, 8, 6][k], im = new T.InstancedMesh(g, m, n), kante = new T.InstancedMesh(new T.BoxGeometry(b + .12, .14, t + .12), new T.MeshBasicMaterial({ color: C(['#ff3d6e', '#2ff3e0', '#ffc53d', '#2ff3e0', '#ff3d6e'][k], 2.6) }), n), M = new T.Matrix4();
      for (i = 0; i < n; i++) { var x = (i + r() * .7) * L / n, z = [-10, -17, -28, -42, -62][k] - r() * [4, 8, 10, 14, 14][k]; M.makeTranslation(x, h / 2 - r() * 3, z); im.setMatrixAt(i, M); M.elements[13] += h / 2; kante.setMatrixAt(i, M); }
      gr.add(im, kante);
    }
    // Leuchtreklamen
    [['ON AIR', '#ff3d6e'], ['RICOREWI', '#ffc53d'], ['RADIO', '#2ff3e0'], ['STURM', '#ffc53d'], ['24/7', '#ff3d6e'], ['FLAP', '#2ff3e0']].forEach(function (s, i) {
      var c = leinwand(384, 128, function (x, w, h) { x.lineWidth = 7; x.strokeStyle = s[1]; x.strokeRect(9, 9, w - 18, h - 18); x.fillStyle = s[1]; x.font = '64px Dela,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s[0], w / 2, h / 2 + 4, w - 44); }), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
      var m = new T.Mesh(new T.PlaneGeometry(5.4, 1.8), new T.MeshBasicMaterial({ map: t, color: new T.Color(1.35, 1.35, 1.35), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.position.set(8 + i * 16, 4.5 + r() * 5, -8.6); gr.add(m);
    });
  }

  function weltBauen(w) {
    var D = WELTEN[w], N = rausch(11 + w * 7), H = hoehe(w, N), r = rng(99 + w), g = new T.BufferGeometry(), P = [], U = [], Q = [], F = [], I = [], lo = C(D.lo), hi = C(D.hi), ro = C(D.rock), i, j;
    for (j = 0; j <= NZ; j++) { var q = j / NZ, z = mix(ZV, ZH, q * .55 + q * q * .45);
      for (i = 0; i <= NX; i++) { var x = i / NX * L, y = H(x, z), e = .35, nx = H(x - e, z) - H(x + e, z), nz = H(x, z - e) - H(x, z + e), nn = new T.Vector3(nx, 2 * e, nz).normalize();
        P.push(x, y, z); U.push(x / 5, z / 5); Q.push(nn.x, nn.y, nn.z);
        var steil = D.water ? smooth(.74, .5, nn.y) : smooth(.9, .66, nn.y), v = N(x + 31, z, 20, 2), c = lo.clone().lerp(hi, clamp(D.water ? smooth(.5, 1.5, y) : v * 1.5 - .1, 0, 1)); c.lerp(ro, steil); if (w === 3 && y > 6 && steil < .8) c.lerp(new T.Color(1, 1, 1), .5);
        if (D.mesa && steil > .3) c.multiplyScalar(.8 + .35 * Math.abs(Math.sin(y * 2.4))); c.multiplyScalar(.86 + v * .3); F.push(c.r, c.g, c.b); } }
    for (j = 0; j < NZ; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(F, 3));
    var mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: D.stadt ? .16 : w === 3 ? .62 : .92, metalness: D.stadt ? .35 : 0, map: texturen[D.tex + '_d'] || null, normalMap: texturen[D.tex + '_n'] || null, envMapIntensity: D.stadt ? 1.5 : .42 }); mat.normalScale.set(D.stadt ? .45 : .8, D.stadt ? .45 : .8);
    var W0 = { stueck: [], g: new T.Group(), fern: [], wolken: [], drehen: [] };
    // Bewuchs und Häuser einmal würfeln, alle drei Stücke teilen sich Netze und Plätze
    var inst = [], ganz = [];
    BEWUCHS[w].forEach(function (b) {
      var m = modelle[b[0]]; if (!m) return; var ms = [], M = new T.Matrix4(), q = new T.Quaternion(), auf = new T.Vector3(0, 1, 0), v = 0, dreh = b[6];
      while (ms.length < b[1] && v++ < b[1] * 14) { var x = r() * L, z = mix(b[2], b[3], Math.pow(r(), 1.25)), y = H(x, z); if (D.water && y < .35) continue; if (Math.abs(H(x + .8, z) - H(x - .8, z)) > 1.1 && b[0].indexOf('mountain')) continue; var s = mix(b[4], b[5], r()); q.setFromAxisAngle(auf, dreh ? -.35 : r() * 6.28); M.compose(new T.Vector3(x, y - (b[0].indexOf('building') ? .06 * s : 0) + (dreh ? .48 * s : 0), z), q, new T.Vector3(s, s, s)); ms.push(M.clone()); }
      var stoff = w === 3 ? schneeMat(m.mat) : m.mat; m.geos.forEach(function (geo) { inst.push({ geo: geo, mat: stoff, ms: ms }); });
    });
    for (var k = 0; k < 3; k++) {
      var gr = new T.Group(), erde = new T.Mesh(g, mat); erde.receiveShadow = true; gr.add(erde);
      inst.forEach(function (o) { if (!o.ms.length) return; var im = new T.InstancedMesh(o.geo, o.mat, o.ms.length); o.ms.forEach(function (m, i) { im.setMatrixAt(i, m); }); im.frustumCulled = false; gr.add(im); });
      if (D.stadt) { stadtBauen(gr, rng(5), 1); gr.traverse(function (o) { if (o.isInstancedMesh) o.frustumCulled = false; }); }
      gr.position.x = (k - 1) * L; W0.stueck.push(gr); W0.g.add(gr);
    }
    if (D.water) {
      var wt = wellen(), wm = new T.MeshStandardMaterial({ color: C(D.water), roughness: .2, metalness: .1, normalMap: wt, envMapIntensity: .8 }); wm.normalScale.set(.15, .15);
      var see = new T.Mesh(new T.PlaneGeometry(520, 260), wm); see.rotation.x = -Math.PI / 2; see.position.set(0, -.12, -110); see.receiveShadow = true; wt.repeat.set(104, 52); W0.see = wt; W0.g.add(see);
    }
    // ferne Bergketten
    if (!D.stadt) [[-120, 17, .5], [-168, 27, .28]].forEach(function (f, n) {
      var SP = 420, seg = 140, pp = [], cc = [], ii = [], fc = C(D.far).lerp(C(D.fog), n ? .72 : .5), fu = C(D.fog), rr = rausch(40 + w * 3 + n);
      for (var i = 0; i <= seg; i++) { var x = i / seg * SP, y = Math.pow(rr(x / SP * L, 3, 7, 5) * 1.35, w === 2 ? 1 : 1.7) * f[1]; if (w === 2) y = Math.round(y / 5) * 5 + rr(x / SP * L, 9, 30, 1); if (D.water) y = Math.max(-1, y - f[1] * .42); pp.push(x, y, 0, x, -4, 0); cc.push(fc.r, fc.g, fc.b, fu.r, fu.g, fu.b); if (i < seg) { var o = i * 2; ii.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
      var bg = new T.BufferGeometry(); bg.setIndex(ii); bg.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); bg.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
      var bm = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); for (var k = 0; k < 2; k++) { var m = new T.Mesh(bg, bm); m.position.set(k * SP - SP / 2, 0, f[0]); m.frustumCulled = false; W0.g.add(m); W0.fern.push({ o: m, f: f[2], sp: SP }); }
    });
    if (!D.stadt && w !== 2) for (i = 0; i < 9; i++) { var cl = modelle[i % 2 ? 'cloud_big' : 'cloud_small']; if (!cl) break; var cm = new T.MeshStandardMaterial({ color: C(D.cloud[0]), roughness: 1, emissive: C(D.mid), emissiveIntensity: .22, envMapIntensity: .6 }), cw = new T.Mesh(cl.geos[0], cm), s = rand(1.6, 3.4); cw.scale.set(s * 1.5, s * .8, s); cw.position.set(-70 + i * 17 + rand(-4, 4), rand(9.5, 17), rand(-24, -52)); W0.g.add(cw); W0.wolken.push(cw); }
    W0.g.visible = false; scene.add(W0.g); return W0;
  }
  function wellen() {
    var S = 256, r = rng(4), wl = []; for (var i = 0; i < 26; i++) { var a = r() * 6.28, k = 1 + Math.floor(r() * 9); wl.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), r() * 6.28, 1 / (k + 1.5)]); }
    var c = leinwand(S, S, function (x) { var d = x.createImageData(S, S); for (var j = 0; j < S; j++) for (var i = 0; i < S; i++) { var dx = 0, dy = 0; for (var q = 0; q < wl.length; q++) { var w = wl[q], co = Math.cos((w[0] * i + w[1] * j) / S * 6.2832 + w[2]) * w[3]; dx += co * w[0]; dy += co * w[1]; } var o = (j * S + i) * 4; d.data[o] = clamp(128 + dx * 9, 0, 255); d.data[o + 1] = clamp(128 + dy * 9, 0, 255); d.data[o + 2] = 245; d.data[o + 3] = 255; } x.putImageData(d, 0, 0); });
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }

  // ---------- Rohre ----------
  var POOL = W.POOL = 12, stil = {}, rohrMesh = null, dummy = new T.Object3D();
  function lathe(p, seg) { return new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 36); }
  // Nullpunkt = Kante an der Lücke, das Rohr läuft nach unten; das obere Rohr ist dieselbe Form, gedreht
  function rohrStil(w) {
    if (stil[w]) return stil[w];
    var D = WELTEN[w], body = new Bau(), glow = new Bau(), unten = new Bau(), oben = new Bau(), i, y, box = new T.BoxGeometry(1, 1, 1), kug = new T.IcosahedronGeometry(1, 2), LEN = 16, st = D.style;
    var lippe = lathe([[.5, -.6], [.6, -.02], [.64, 0], [.84, 0], [.89, -.03], [.9, -.08], [.9, -.37], [.89, -.42], [.84, -.45], [.72, -.45]], 40);
    body.add(lippe, D.lip); body.add(new T.CylinderGeometry(.6, .6, .02, 30), '#060a10', { y: -.5 });
    var fuss = function (y0, y1, c) { body.add(new T.CylinderGeometry(.72, .72, y0 - y1, 36, 1, true), c, { y: (y0 + y1) / 2 }); };
    if (st === 'turm') for (i = 0, y = -.45; y > -LEN; i++, y -= 1.5) fuss(y, y - 1.5, i % 2 ? D.stripe : D.pipe); else fuss(-.45, -LEN, D.pipe);
    var ring = lathe([[.72, .11], [.79, .08], [.8, 0], [.79, -.08], [.72, -.11]], 36);
    if (st !== 'turm') for (y = -2.6; y > -LEN; y -= 2.8) { body.add(ring, D.lip, { y: y }); }
    for (i = 0; i < 12; i++) { var a = i / 12 * 6.283; body.add(new T.SphereGeometry(.045, 8, 6), st === 'neon' ? '#5d7487' : D.pipe, { x: Math.cos(a) * .9, y: -.225, z: Math.sin(a) * .9 }); }
    glow.add(new T.TorusGeometry(.735, .045, 8, 40), D.glow, { y: -.52, rx: Math.PI / 2, k: 2.6 });
    if (st === 'neon') { for (y = -1.4; y > -LEN; y -= 1.4) glow.add(new T.TorusGeometry(.73, .028, 6, 36), Math.round(y / 1.4) % 2 ? D.glow2 : D.glow, { y: y, rx: Math.PI / 2, k: 2.4 }); for (i = 0; i < 4; i++) glow.add(box, D.glow2, { x: Math.cos(i * 1.571 + .785) * .72, z: Math.sin(i * 1.571 + .785) * .72, y: -8, s: [.05, 15, .05], k: 1.8 }); }
    else for (i = 0; i < 3; i++) for (var sd = 0; sd < 2; sd++) { var ch = .62 + sd * 0; [-1, 1].forEach(function (s) { glow.add(box, D.glow, { x: s * .13, y: -1.15 - i * .34, z: .735 * (sd ? -1 : 1), rz: s * -.75, s: [.36, .07, .03], k: 1.35 - i * .4 }); }); }   // Pfeile zur Lücke
    var r = rng(7 + w);
    if (st === 'moos') { for (i = 0; i < 9; i++) { a = i / 9 * 6.283; body.add(kug, '#fff4e2', { x: Math.cos(a) * .885, y: -.13 - (i % 2) * .17, z: Math.sin(a) * .885, s: [.03, .075, .085], ry: -a }); } for (i = 0; i < 26; i++) { a = r() * 6.28; unten.add(kug, i % 3 ? '#6fb23f' : '#8fcf4e', { x: Math.cos(a) * .8, y: -.02 - r() * .1, z: Math.sin(a) * .8, s: [.1 + r() * .13, .05 + r() * .05, .1 + r() * .12] }); } [unten, oben].forEach(function (b, q) { for (var i = 0; i < 9; i++) { var a = r() * 6.28, l = .5 + r() * 1.7; for (var k = 0; k < l * 6; k++) b.add(kug, k % 2 ? '#4f9a3a' : '#7cc24a', { x: Math.cos(a + Math.sin(k) * .05) * (k < 2 ? .93 : .8), y: (q ? 1 : -1) * k * .15 - (q ? .45 - 0 : .06), z: Math.sin(a + Math.sin(k) * .05) * (k < 2 ? .93 : .8), s: [.09, .06, .05], ry: -a, rz: r() }); } }); }
    if (st === 'eis') { for (i = 0; i < 18; i++) { a = i / 18 * 6.28; unten.add(kug, '#ffffff', { x: Math.cos(a) * .74, y: .0, z: Math.sin(a) * .74, s: [.2 + r() * .07, .08 + r() * .05, .2] }); var h = .2 + r() * .5; unten.add(new T.ConeGeometry(.055, h, 6), '#d6f5ff', { x: Math.cos(a) * .85, y: -.44 - h / 2, z: Math.sin(a) * .85, rx: Math.PI }); h = .1 + r() * .22; oben.add(new T.ConeGeometry(.05, h, 6), '#d6f5ff', { x: Math.cos(a) * .8, y: h / 2 - .02, z: Math.sin(a) * .8 }); oben.add(kug, '#ffffff', { x: Math.cos(a) * .82, y: -.46, z: Math.sin(a) * .82, s: [.17, .07, .17] }); } }
    if (st === 'rost') [unten, oben].forEach(function (b) { for (var i = 0; i < 4; i++) b.add(new T.TorusGeometry(.75, .035, 6, 30), '#d9b27a', { y: -.62 - i * .06, rx: Math.PI / 2 }); for (i = 0; i < 9; i++) { var a = r() * 6.28, y = -1.2 - r() * 7; b.add(kug, '#b4552d', { x: Math.cos(a) * .69, y: y, z: Math.sin(a) * .69, s: [.1 + r() * .2, .1 + r() * .24, .05], ry: 1.57 - a }); } });
    if (st === 'turm') [unten, oben].forEach(function (b, q) { for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283; b.add(new T.CylinderGeometry(.02, .02, .3, 5), '#27505c', { x: Math.cos(a) * .8, z: Math.sin(a) * .8, y: -.62 }); } b.add(new T.TorusGeometry(.8, .025, 6, 30), '#27505c', { y: -.76, rx: Math.PI / 2 }); });
    var neon = st === 'neon';
    var s = stil[w] = { body: body.fertig(), glow: glow.fertig(), unten: unten.p.length ? unten.fertig() : null, oben: oben.p.length ? oben.fertig() : null,
      mat: new T.MeshPhysicalMaterial({ vertexColors: true, roughness: st === 'rost' ? .5 : .32, metalness: neon ? .75 : st === 'rost' ? .35 : .08, clearcoat: st === 'rost' ? .2 : .9, clearcoatRoughness: .18, envMapIntensity: .62, side: T.DoubleSide }),
      gmat: new T.MeshBasicMaterial({ vertexColors: true }), dmat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .6 }) };
    return s;
  }
  function rohreSetzen(w) {
    var s = rohrStil(w); if (rohrMesh) rohrMesh.alle.forEach(function (m) { scene.remove(m); });
    var mk = function (g, m, n, schatten) { var i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; i.castShadow = i.receiveShadow = !!schatten; i.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(i); return i; };
    rohrMesh = { body: mk(s.body, s.mat, POOL * 2, 1), glow: mk(s.glow, s.gmat, POOL * 2), unten: s.unten && mk(s.unten, s.dmat, POOL, 1), oben: s.oben && mk(s.oben, s.dmat, POOL, 1) };
    rohrMesh.alle = [rohrMesh.body, rohrMesh.glow, rohrMesh.unten, rohrMesh.oben].filter(Boolean);
  }
  W.rohre = function (pipes) {
    for (var i = 0; i < POOL; i++) { var p = pipes[i], an = p && p.active, k = an ? 1 : 0;
      dummy.scale.setScalar(k || .0001); dummy.rotation.set(0, i, 0); dummy.position.set(an ? p.x : 0, an ? p.c - p.gap / 2 : -500, 0); dummy.updateMatrix(); rohrMesh.body.setMatrixAt(i * 2, dummy.matrix); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); rohrMesh.glow.setMatrixAt(i * 2, dummy.matrix); if (rohrMesh.unten) rohrMesh.unten.setMatrixAt(i, dummy.matrix);
      dummy.rotation.set(0, 0, Math.PI); dummy.position.y = an ? p.c + p.gap / 2 : -500; dummy.updateMatrix(); rohrMesh.body.setMatrixAt(i * 2 + 1, dummy.matrix); rohrMesh.glow.setMatrixAt(i * 2 + 1, dummy.matrix); if (rohrMesh.oben) rohrMesh.oben.setMatrixAt(i, dummy.matrix); }
    rohrMesh.alle.forEach(function (m) { m.instanceMatrix.needsUpdate = true; });
  };

  // ---------- Partikel: ein Aufruf für alles ----------
  var PN = 900, partikel = null, pd = [], pi = 0, pg = new T.BufferGeometry();
  var FORM = FS.FORM = { glut: 0, feder: 1, funke: 2, stern: 3, herz: 4, ring: 5, note: 6, rauch: 7 };
  (function () {
    var c = leinwand(512, 256, function (x) {
      var z = function (i, f) { x.save(); x.translate((i % 4) * 128 + 64, (i >> 2) * 128 + 64); f(); x.restore(); }; x.fillStyle = x.strokeStyle = '#fff';
      z(0, function () { var g = x.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); });
      z(1, function () { x.rotate(.6); x.beginPath(); x.moveTo(0, -56); x.quadraticCurveTo(26, -16, 12, 36); x.lineTo(2, 56); x.lineTo(-3, 38); x.quadraticCurveTo(-24, -10, 0, -56); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -40); x.lineTo(0, 40); x.stroke(); });
      z(2, function () { x.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, r = i % 2 ? 7 : 58; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
      z(3, function () { x.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - 1.571, r = i % 2 ? 24 : 56; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
      z(4, function () { x.beginPath(); x.moveTo(0, 46); x.bezierCurveTo(-78, -8, -38, -62, 0, -26); x.bezierCurveTo(38, -62, 78, -8, 0, 46); x.fill(); });
      z(5, function () { x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.stroke(); });
      z(6, function () { x.beginPath(); x.ellipse(-14, 34, 20, 14, -.3, 0, 7); x.fill(); x.fillRect(0, -48, 8, 80); x.beginPath(); x.moveTo(4, -48); x.quadraticCurveTo(44, -30, 30, 6); x.quadraticCurveTo(28, -18, 4, -20); x.fill(); });
      z(7, function () { for (var i = 0; i < 7; i++) { var a = i * .9, g = x.createRadialGradient(Math.cos(a) * 18, Math.sin(a) * 18, 0, Math.cos(a) * 18, Math.sin(a) * 18, 38); g.addColorStop(0, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); } });
    });
    var tx = new T.CanvasTexture(c); tx.flipY = false;
    ['position', 'farbe'].forEach(function (n) { pg.setAttribute(n, new T.BufferAttribute(new Float32Array(PN * 3), 3)); }); pg.setAttribute('d', new T.BufferAttribute(new Float32Array(PN * 4), 4));
    // Vormultipliziert: „add“ 1 = leuchtet auf, 0 = deckt ab
    partikel = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { t: { value: tx }, px: { value: 800 } },
      vertexShader: 'attribute vec3 farbe;attribute vec4 d;uniform float px;varying vec3 c;varying vec4 q;void main(){c=farbe;q=d;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=d.x*px/-p.z;}',
      fragmentShader: 'uniform sampler2D t;varying vec3 c;varying vec4 q;void main(){vec2 p=gl_PointCoord-.5;float s=sin(q.z),k=cos(q.z);p=mat2(k,-s,s,k)*p;if(abs(p.x)>.5||abs(p.y)>.5)discard;float f=floor(q.w),ad=fract(q.w)*2.;vec2 z=vec2(mod(f,4.),floor(f/4.));float a=texture2D(t,(z+p*.98+.5)/vec2(4.,2.)).a*q.y;gl_FragColor=vec4(c*a,a*(1.-ad));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
    var pts = new T.Points(pg, partikel); pts.frustumCulled = false; pts.renderOrder = 20; scene.add(pts);
    for (var i = 0; i < PN; i++) pd.push({ l: 0 });
  })();
  /* o: x y z, vx vy vz, l Lebensdauer, s Größe, s2 Endgröße, c Farbe, k Helligkeit, form, add, g Schwerkraft, zieh Bremsen, dr Drehung, a Deckkraft */
  var P = W.partikel = function (o) { var p = pd[pi]; pi = (pi + 1) % PN; p.x = o.x; p.y = o.y; p.z = o.z || 0; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.l = p.L = o.l || 1; p.s = o.s || .2; p.s2 = o.s2 == null ? p.s : o.s2; p.c = o.c.isColor ? o.c : C(o.c); p.k = o.k || 1; p.f = o.form || 0; p.ad = o.add ? .5 : 0; p.g = o.g || 0; p.zieh = o.zieh || 0; p.r = rand(0, 6.28); p.dr = o.dr || 0; p.a = o.a == null ? 1 : o.a; p.mit = o.mit == null ? 1 : o.mit; };
  W.burst = function (x, y, n, o) { for (var i = 0; i < n; i++) { var a = rand(0, 6.283), v = rand(o.v0 || 1, o.v1 || 5); P(Object.assign({}, o, { x: x, y: y, z: rand(-.3, .5), vx: Math.cos(a) * v + (o.dx || 0), vy: Math.sin(a) * v + (o.dy || 0), vz: rand(-1.5, 2.5), l: (o.l || .8) * rand(.6, 1.2), s: (o.s || .2) * rand(.6, 1.3), c: o.farben ? o.farben[i % o.farben.length] : o.c })); } };
  function partikelSchritt(dt, tempo) {
    var A = pg.attributes.position.array, F = pg.attributes.farbe.array, D = pg.attributes.d.array;
    for (var i = 0; i < PN; i++) { var p = pd[i], a = i * 3, b = i * 4; if (p.l <= 0) { D[b] = 0; A[a + 1] = -999; continue; }
      p.l -= dt; p.vy -= p.g * dt; if (p.zieh) { var z = Math.exp(-p.zieh * dt); p.vx *= z; p.vy *= z; p.vz *= z; } p.x += (p.vx - tempo * p.mit) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.dr * dt;
      var q = clamp(p.l / p.L, 0, 1); A[a] = p.x; A[a + 1] = p.y; A[a + 2] = p.z; F[a] = p.c.r * p.k; F[a + 1] = p.c.g * p.k; F[a + 2] = p.c.b * p.k; D[b] = mix(p.s2, p.s, q); D[b + 1] = Math.min(1, q * 2.4) * Math.min(1, (1 - q) * 12 + .1) * p.a; D[b + 2] = p.r; D[b + 3] = p.f + p.ad * .98; }
    pg.attributes.position.needsUpdate = pg.attributes.farbe.needsUpdate = pg.attributes.d.needsUpdate = true;
  }

  // ---------- Wetter ----------
  var wT = 0, WEISS = C('#ffffff'), POLLEN = C('#ffe9a0'), SAND = C('#ffd9a0'), REGEN = C('#8fd6ff');
  // Regen: eigene Striche, rechnet komplett die Grafikkarte
  var regen = (function () { var n = 700, g = new T.BufferGeometry(), p = [], s = []; for (var i = 0; i < n; i++) { var x = rand(-24, 34), y = rand(0, 26), z = rand(-22, 7), q = Math.random(); p.push(x, y, z, x, y, z); s.push(q, 0, q, 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 2)); var m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'attribute vec2 s;uniform float t;varying float a;void main(){vec3 p=position;float v=20.+s.x*9.;p.y=mod(p.y-t*v,26.)+s.y*.65;p.x=mod(p.x-t*(5.+s.x*2.)+24.,58.)-24.+s.y*.2;a=s.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.45,.75,.95,1.)*a*.34;}' })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; })();
  function wetter(dt, tempo) {
    var D = WELTEN[W.id], v = W.view, art = D.wetter; regen.visible = art === 'regen' && W.quality > 0; regen.material.uniforms.t.value = W.t;
    wT += dt; var takt = art === 'schnee' ? .022 : art === 'pollen' ? .07 : art === 'sand' ? .045 : art === 'regen' ? .05 : .5; if (W.quality < 1) takt *= 3; if (wT < takt) return; wT = 0;
    var x = v.camX + v.w * .5 + rand(-v.w, 4);
    if (art === 'schnee') P({ x: x + 4, y: v.cy + v.h * .55, z: rand(-9, 5), vx: rand(-2, -.4), vy: rand(-2.6, -1.4), l: 6, s: rand(.06, .15), c: WEISS, k: 1.1, form: 0 });
    else if (art === 'pollen') P({ x: x, y: rand(.5, 11), z: rand(-6, 4), vx: rand(-.5, .3), vy: rand(-.15, .4), l: 4, s: rand(.05, .13), c: POLLEN, k: 1.8, form: 0, add: 1 });
    else if (art === 'sand') P({ x: v.camX + v.w * .55 + 2, y: rand(0, 5) * rand(.2, 1), z: rand(-6, 4), vx: rand(-7, -3), vy: rand(-.2, .3), l: 3, s: rand(.2, .7), c: SAND, a: .16, form: 7 });
    else if (art === 'regen') P({ x: x, y: .06, z: rand(-6, 5), l: .3, s: .05, s2: .5, c: REGEN, a: .35, form: 5, add: 1 });
  }

  // ---------- Welt einstellen ----------
  function anwenden(w) {
    var D = WELTEN[w]; if (!gelaende[w]) gelaende[w] = weltBauen(w); if (aktiv) aktiv.g.visible = false; aktiv = gelaende[w]; aktiv.g.visible = true; W.id = w;
    ['top', 'mid', 'hor'].forEach(function (k) { skyU[k].value.copy(C(D[k])); }); skyU.fogc.value.copy(C(D.fog)); skyU.sunc.value.copy(C(D.sunCol)).multiplyScalar(D.stadt ? .25 : 1); skyU.sd.value.set(D.sun[0], D.sun[1], D.sun[2]); skyU.cc.value.copy(C(D.cloud[0])); skyU.ca.value = D.cloud[1]; skyU.st.value = D.stars; skyU.au.value = D.aurora;
    if (!envs[w]) { var tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; envs[w] = pmrem.fromScene(envScene, 0, .1, 100).texture; renderer.toneMapping = tm; }
    scene.environment = envs[w]; scene.fog.color.copy(C(D.fog)); scene.fog.near = D.dichte[0]; scene.fog.far = D.dichte[1];
    hemi.color.copy(C(D.hemi[0])); hemi.groundColor.copy(C(D.hemi[1])); hemi.intensity = D.hemi[2]; sun.color.copy(C(D.sunCol)); sun.intensity = D.sunI * .74; front.color.copy(C(D.stadt ? '#fff1e0' : D.hemi[0])); front.intensity = D.stadt ? .55 : .26; hemi.intensity = D.hemi[2] * .55;
    mEnd.uniforms.exp_.value = D.exp; renderer.toneMappingExposure = D.exp * .9; mEnd.uniforms.bloom.value = D.stadt ? .7 : .34;
    rohreSetzen(w);
  }
  var wechsel = null;
  W.setWelt = function (w, weich) { if (w === W.id && !wechsel) return; if (!weich || W.id < 0) { wechsel = null; mEnd.uniforms.fade.value = 0; anwenden(w); return; } wechsel = { w: w, t: 0, da: false }; mEnd.uniforms.fadeCol.value.copy(C(WELTEN[w].hor)); };

  // ---------- Kamera ----------
  var kam = { menue: 1, wackel: 0, zoom: 0 }, blick = new T.Vector3();
  W.wackeln = function (s) { kam.wackel = Math.max(kam.wackel, s); };
  W.kamera = function (dt, menue, by, nah) {
    var v = W.view, k = 1 - Math.exp(-dt * 3.2); kam.menue += ((menue ? 1 : 0) - kam.menue) * k; kam.zoom += ((nah || 0) - kam.zoom) * (1 - Math.exp(-dt * 4)); kam.wackel = Math.max(0, kam.wackel - dt * 1.9);
    var m = kam.menue * kam.menue * (3 - 2 * kam.menue), z = kam.zoom, wa = kam.wackel * kam.wackel * .55, t = W.t;
    // Menü: nah am Vogel; hochkant sitzt er in der oberen Hälfte, quer rechts
    var mx = v.hoch ? .1 : -1.75, my = v.hoch ? by - .62 : by - .1, md = v.hoch ? 7.5 : 5.4;
    var px = mix(v.camX - 2.2, mx + 1.5, m), py = mix(v.cy + (by - 5.5) * .06, my + .35, m), pz = mix(v.dist, md, m), lx = mix(v.camX, mx, m), ly = mix(v.cy - .2, my, m);
    py = mix(py, by + 1.1, z * .9); pz = mix(pz, v.hoch ? 11 : 7.4, z); lx = mix(lx, v.hoch ? 0 : 1.7, z); px = mix(px, v.hoch ? .3 : 1.9, z * .6); ly = mix(ly, by + (v.hoch ? -1.6 : .7), z);
    cam.position.set(px + Math.sin(t * 47) * wa, py + Math.sin(t * 53 + 1) * wa, pz); blick.set(lx + Math.sin(t * 41) * wa * .5, ly, 0); cam.lookAt(blick); if (wa) cam.rotation.z += Math.sin(t * 38) * wa * .05;
    sky.position.copy(cam.position);
    var D = WELTEN[W.id], s = D.sun; sun.position.set(v.camX + s[0] * 26, Math.max(.45, s[1]) * 30, 14); sun.target.position.set(v.camX, 4, -1); front.position.set(v.camX - 4, 8, 16); front.target.position.set(v.camX, 4, 0);
  };

  W.schritt = function (dt, tempo) {
    W.t += dt; W.scroll += tempo * dt; skyU.t.value = W.t; skyU.sx.value = W.scroll;
    if (wechsel) { wechsel.t += dt; var f = wechsel.t < .3 ? wechsel.t / .3 : 1 - (wechsel.t - .36) / .6; if (wechsel.t >= .3 && !wechsel.da) { wechsel.da = true; anwenden(wechsel.w); f = 1; } mEnd.uniforms.fade.value = clamp(f, 0, 1); if (wechsel.t > 1) { wechsel = null; mEnd.uniforms.fade.value = 0; } }
    if (!aktiv) return; var d = tempo * dt, cx = W.view.camX;
    aktiv.stueck.forEach(function (g) { g.position.x -= d; if (g.position.x + L < cx - L * 1.02) g.position.x += 3 * L; });
    aktiv.fern.forEach(function (o) { o.o.position.x -= d * o.f; if (o.o.position.x + o.sp < cx - o.sp / 2) o.o.position.x += o.sp * 2; });
    aktiv.wolken.forEach(function (o) { o.position.x -= d * .55 + dt * .4; if (o.position.x < cx - 78) o.position.x += 156; });
    if (aktiv.see) aktiv.see.offset.set((W.scroll / 5) % 1, (W.t * .035) % 1);
    wetter(dt, tempo); partikelSchritt(dt, tempo);
  };
  W.zeichnen = function () {
    renderer.info.reset(); if (!rt) { renderer.setRenderTarget(null); renderer.render(scene, cam); return; }
    renderer.setRenderTarget(rt); renderer.render(scene, cam);
    var q = rt, i; for (i = 0; i < stufen.length; i++) { mDown.uniforms.t.value = q.texture; mDown.uniforms.px.value.set(1 / q.width, 1 / q.height); mDown.uniforms.cut.value = i ? 0 : 1.15; malen(mDown, stufen[i]); q = stufen[i]; }
    renderer.autoClear = false; for (i = stufen.length - 1; i > 0; i--) { mUp.uniforms.t.value = stufen[i].texture; mUp.uniforms.px.value.set(1 / stufen[i].width, 1 / stufen[i].height); mUp.uniforms.k.value = .82; malen(mUp, stufen[i - 1]); } renderer.autoClear = true;
    mEnd.uniforms.t.value = rt.texture; mEnd.uniforms.b.value = stufen[0].texture; malen(mEnd, null);
  };
  // Punkt der Spielwelt → Bildschirm (für Namensschilder)
  var pv = new T.Vector3(); W.punkt = function (x, y, z) { pv.set(x, y, z || 0).project(cam); return [(pv.x * .5 + .5) * innerWidth, (-pv.y * .5 + .5) * innerHeight]; };
  W.hdr = hdr; window.addEventListener('resize', W.resize);
})();
