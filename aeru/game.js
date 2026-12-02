/* AERU — Die Sterneninseln. Eigene Figuren, Modelle, Welt, Dialoge und Musik.
   Statisches Three.js-Abenteuer ohne Netzwerkzugriffe, Tracking oder Konto.
   Abschnitte: Einstellungen · Renderer/Qualität · Modelle · Spielstand · Audio · Welt · Quest-Anbindung · Spieler ·
   Kampf · Bosse · Kamera · Oberfläche · Eingabe · Hauptschleife · 2D-Rückfall · Testschnittstelle. */
'use strict';
(() => {
const $ = id => document.getElementById(id);
if (!window.THREE || !window.AERU_STORY || !window.AERU_QUESTS) { $('error').hidden = false; $('errorText').textContent = 'Die Spieldateien konnten nicht vollständig geladen werden. Bitte lade die Seite erneut.'; return; }
const T = THREE, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const levels = window.AERU_LEVELS, story = window.AERU_STORY, Q = window.AERU_QUESTS;
const LEVEL_COUNT = levels.length, TOTAL_GEMS = LEVEL_COUNT * 24, SAVE_KEY = 'aeru-save-v1', TICK = 1 / 60;
const TEST = new URLSearchParams(location.search).has('test');
const store = {get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }};

// ───────── Einstellungen ─────────
const SETTINGS_KEY = 'aeru-settings';
const DEFAULTS = {volume: .8, music: true, quality: 'auto', camSens: 1, touchSens: 1, camAssist: true, flightAssist: false, guide: true, voice: true,
  reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, textSpeed: 'normal', uiSize: 'normal', perf: false, postFx: true};
const settings = (() => {
  const s = {...DEFAULTS};
  try {
    const raw = JSON.parse(store.get(SETTINGS_KEY));
    if (raw && typeof raw === 'object') for (const k of Object.keys(DEFAULTS)) if (typeof raw[k] === typeof DEFAULTS[k]) s[k] = raw[k];
    else if (store.get('aeru-low') === '1') s.quality = 'sparsam';
  } catch {}
  if (!['auto', 'sparsam', 'ausgewogen', 'hoch'].includes(s.quality)) s.quality = 'auto';
  s.volume = clamp(s.volume, 0, 1); s.camSens = clamp(s.camSens, .3, 2.5); s.touchSens = clamp(s.touchSens, .3, 2.5);
  if (!['normal', 'sofort'].includes(s.textSpeed)) s.textSpeed = 'normal';
  if (!['normal', 'gross'].includes(s.uiSize)) s.uiSize = 'normal';
  return s;
})();
const saveSettings = () => store.set(SETTINGS_KEY, JSON.stringify(settings));

// ───────── Renderer und Qualitätsstufen ─────────
let renderer, canvasMode = false;
try { renderer = new T.WebGLRenderer({canvas: $('world'), antialias: true, alpha: false, powerPreference: 'high-performance'}); }
catch (firstError) {
  try { renderer = new T.WebGLRenderer({canvas: $('world'), antialias: false, alpha: false, powerPreference: 'low-power'}); }
  catch (secondError) {
   try { renderer = new T.WebGLRenderer({canvas: $('world'), antialias: false, alpha: false, stencil: false, depth: true, precision: 'mediump', failIfMajorPerformanceCaveat: false}); }
   catch (thirdError) {
    // Manche WebViews bieten weder WebGL 2 noch WebGL 1. Dieselbe Spiellogik bleibt in 2D spielbar.
    let canvas = $('world'), ctx = canvas.getContext('2d');
    if (!ctx) { const fresh = canvas.cloneNode(false); canvas.replaceWith(fresh); canvas = fresh; ctx = canvas.getContext('2d'); }
    if (!ctx) { $('error').hidden = false; $('errorText').textContent = 'Diese App sperrt auch die 2D-Zeichenfläche. Bitte öffne Aeru im Browser.'; return; }
    canvasMode = true; $('graphicsNotice').hidden = false;
    let pixelRatio = 1;
    renderer = {shadowMap: {}, info: {render: {calls: 0, triangles: 0}}, setPixelRatio(n) { pixelRatio = Math.min(n, 1.5); }, getPixelRatio: () => pixelRatio,
      setSize(w, h) { canvas.width = Math.max(1, Math.round(w * pixelRatio)); canvas.height = Math.max(1, Math.round(h * pixelRatio)); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0); },
      render() { drawCanvasFallback(ctx, canvas.width / pixelRatio, canvas.height / pixelRatio); }};
   }
  }
}
const QUALITY = {
  sparsam:    {label: 'Sparsam', pr: .8, cap: 1, shadows: false, shadowSize: 512, particles: .4, clouds: 6, birds: 0},
  ausgewogen: {label: 'Ausgewogen', pr: 1, cap: 1.25, shadows: true, shadowSize: 512, particles: .7, clouds: 10, birds: 4},
  hoch:       {label: 'Hoch', pr: 1, cap: 2, shadows: true, shadowSize: 1024, particles: 1, clouds: 14, birds: 8}
};
const QUALITY_ORDER = ['sparsam', 'ausgewogen', 'hoch'];
let autoLevel = matchMedia('(pointer:coarse)').matches ? 'ausgewogen' : 'hoch', renderScale = 1, preset = QUALITY.ausgewogen;
renderer.setSize(innerWidth, innerHeight);
if (Number(T.REVISION) < 150) renderer.outputEncoding = T.sRGBEncoding; else renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(innerHeight > innerWidth ? 58 : 52, innerWidth / innerHeight, .1, 320);
// Physikalische Lichteinheiten ab r155: alte Intensitäten mal π behalten den ursprünglichen Look.
const lightScale = Number(T.REVISION) < 150 ? 1 : Math.PI;
const hemi = new T.HemisphereLight(0xeaf2ff, 0x5a5236, .7 * lightScale); scene.add(hemi);
const sun = new T.DirectionalLight(0xffefd5, 1.05 * lightScale); sun.position.set(-22, 45, 28); sun.castShadow = true;
Object.assign(sun.shadow.camera, {left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 110}); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0007; scene.add(sun);
// Himmel: Verlauf, Sonne mit Hof, Dunst am Horizont und ziehende Schleierwolken (prozedural, ein Draw Call).
// Rechnet linear und gibt über die Ausgabekodierung aus, damit er mit und ohne Nachbearbeitung gleich aussieht.
const skyU = {top: {value: new T.Color('#397f95')}, bottom: {value: new T.Color('#d5d9bf')}, dim: {value: 0}, sunDir: {value: new T.Vector3(-.4, .6, .5)}, sunCol: {value: new T.Color('#fff1d6')}, t: {value: 0}, clouds: {value: 1}};
const sky = new T.Mesh(new T.SphereGeometry(280, 32, 20), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 v;uniform vec3 top,bottom,sunCol,sunDir;uniform float dim,t,clouds;
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){vec3 d=normalize(v);float h=clamp(d.y*.9+.3,0.,1.);vec3 lo=lin(bottom),hi=lin(top),sc=lin(sunCol);
vec3 c=mix(lo,hi,pow(h,.85));float sd=max(dot(d,normalize(sunDir)),0.);
c+=sc*(pow(sd,6.)*.18+pow(sd,48.)*.45)+sc*smoothstep(.9975,.9992,sd)*2.2;
c=mix(c,lo*1.1,pow(1.-abs(d.y),8.)*.45);
if(d.y>0.&&clouds>0.){vec2 uv=d.xz/(d.y+.22)*1.4+vec2(t*.010,t*.004);float n=fbm(uv);float cl=smoothstep(.5,.82,n)*smoothstep(0.,.22,d.y);
vec3 cc=mix(lo*1.2+vec3(.05),sc*1.1,.45+.4*pow(sd,4.));c=mix(c,cc,cl*.6*clouds);}
gl_FragColor=vec4(c*(1.-dim*.55),1.);
#include <encodings_fragment>
}`}));
sky.renderOrder = -10; sky.frustumCulled = false;
scene.add(sky);

// ───────── Nachbearbeitung (Next-Gen-Look) ─────────
// Szene in ein Zielbild (mit Kantenglättung), helle Stellen weichgezeichnet als Glanz (Bloom), dann Farbstimmung je Welt,
// Vignette und feines Rauschen gegen Farbstufen in einem Durchgang. Nur mit echtem WebGL und ab Grafikstufe „Ausgewogen“.
const post = (() => {
  if (canvasMode || typeof renderer.setRenderTarget !== 'function' || !renderer.capabilities) return null;
  try {
    const gl2 = renderer.capabilities.isWebGL2, half = gl2 && !!renderer.extensions.get('EXT_color_buffer_float');
    const type = half ? T.HalfFloatType : T.UnsignedByteType;
    const main = gl2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(4, 4, {type}) : new T.WebGLRenderTarget(4, 4, {type});
    if (main.samples !== undefined) main.samples = 4;
    const a = new T.WebGLRenderTarget(4, 4, {type, depthBuffer: false}), b = new T.WebGLRenderTarget(4, 4, {type, depthBuffer: false});
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc.add(quad);
    const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', base = {vertexShader: vs, depthTest: false, depthWrite: false};
    const bright = new T.ShaderMaterial({...base, uniforms: {src: {value: null}, th: {value: .62}},
      fragmentShader: 'uniform sampler2D src;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(src,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th+.3,l),1.);}'});
    const blur = new T.ShaderMaterial({...base, uniforms: {src: {value: null}, dir: {value: new T.Vector2()}},
      fragmentShader: 'uniform sampler2D src;uniform vec2 dir;varying vec2 vUv;void main(){vec3 c=texture2D(src,vUv).rgb*.227;c+=(texture2D(src,vUv+dir*1.385).rgb+texture2D(src,vUv-dir*1.385).rgb)*.316;c+=(texture2D(src,vUv+dir*3.231).rgb+texture2D(src,vUv-dir*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}'});
    const comp = new T.ShaderMaterial({...base, uniforms: {src: {value: null}, glow: {value: null}, strength: {value: .5}, tint: {value: new T.Color(1, 1, 1)}, sat: {value: 1.1}, contrast: {value: 1.04}, vig: {value: .32}, t: {value: 0}, flash: {value: 0}},
      fragmentShader: `uniform sampler2D src,glow;uniform float strength,sat,contrast,vig,t,flash;uniform vec3 tint;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 srgb(vec3 c){c=max(c,0.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec3 c=texture2D(src,vUv).rgb+texture2D(glow,vUv).rgb*strength;
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat)*tint;c=srgb(c);c=(c-.5)*contrast+.5;
vec2 d=vUv-.5;c*=1.-dot(d,d)*vig*1.8;c=mix(c,vec3(1.),flash);c+=(h(vUv*913.+t)-.5)/200.;gl_FragColor=vec4(c,1.);}`});
    let w = 4, hgt = 4;
    const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(sc, cam); };
    return {
      grade: comp.uniforms,
      resize() { const v = renderer.getDrawingBufferSize(new T.Vector2()); w = Math.max(4, v.x); hgt = Math.max(4, v.y); main.setSize(w, hgt); const q = Math.max(2, Math.round(w / 4)), r = Math.max(2, Math.round(hgt / 4)); a.setSize(q, r); b.setSize(q, r); },
      render() {
        if (main.width !== Math.max(4, renderer.getDrawingBufferSize(tmpV2).x)) this.resize();
        renderer.setRenderTarget(main); renderer.render(scene, camera); const ri = renderer.info.render, calls = ri.calls, tris = ri.triangles;
        bright.uniforms.src.value = main.texture; pass(bright, a);
        for (const k of [1, 2]) { blur.uniforms.src.value = a.texture; blur.uniforms.dir.value.set(k / a.width, 0); pass(blur, b); blur.uniforms.src.value = b.texture; blur.uniforms.dir.value.set(0, k / a.height); pass(blur, a); }
        comp.uniforms.src.value = main.texture; comp.uniforms.glow.value = a.texture; comp.uniforms.t.value = time % 100; pass(comp, null); ri.calls = calls + 6; ri.triangles = tris + 12;   // Leistungsanzeige: Szene plus Nachbearbeitung
      }
    };
  } catch (e) { console.warn('AERU: Nachbearbeitung aus', e); return null; }
})();
const tmpV2 = new T.Vector2();
// Schwebende Lichtteilchen (Pollen am Tag, Glühwürmchen in der Nacht): ein Punktwolken-Draw-Call, die Teilchen wandern im
// Shader mit und umhüllen immer die Kamera – keine Arbeit auf der CPU.
const motesU = {camPos: {value: new T.Vector3()}, t: {value: 0}, color: {value: new T.Color('#fff3c4')}, size: {value: .14}, scale: {value: 400}, glow: {value: .7}};
const motes = (() => {
  const n = 700, p = new Float32Array(n * 3); let seed = 4242; for (let i = 0; i < p.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; p[i] = seed / 4294967296; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, new T.ShaderMaterial({uniforms: motesU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform vec3 camPos;uniform float t,size,scale;varying float vA;
void main(){vec3 box=vec3(44.,16.,44.);vec3 p=position*box;p.x+=sin(t*.35+position.y*21.)*1.6;p.z+=cos(t*.27+position.x*17.)*1.6;p.y+=t*.3*(.25+position.z);
vec3 rel=mod(p-camPos+box*.5,box)-box*.5;vec4 mv=modelViewMatrix*vec4(camPos+rel,1.);
gl_PointSize=clamp(size*scale/max(-mv.z,.5),1.,24.);gl_Position=projectionMatrix*mv;
vA=smoothstep(22.,5.,length(rel))*smoothstep(.4,2.5,-mv.z)*(.45+.55*sin(t*2.3+position.x*40.));}`,
    fragmentShader: 'uniform vec3 color;uniform float glow;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(color*glow,vA*smoothstep(.5,.05,d));}'}));
  m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m;
})();
const MOTE_STYLE = [['#fff3c4', .55], ['#ffd08a', .7], ['#cfe2ff', .8], ['#e8fff6', .5], ['#e5ccff', .85], ['#ffd9a8', .7], ['#c9a2ff', 1.2]];
function applyMotes(index) { const [c, g] = MOTE_STYLE[index] || MOTE_STYLE[0]; motesU.color.value.set(c); if (motesU.color.value.convertSRGBToLinear) motesU.color.value.convertSRGBToLinear(); motesU.glow.value = g; motes.geometry.setDrawRange(0, preset === QUALITY.hoch ? 700 : preset === QUALITY.ausgewogen ? 360 : 0); }
const usePost = () => !!post && preset !== QUALITY.sparsam && settings.postFx;
// Farbstimmung je Welt: Tönung, Sättigung, Glanzstärke (Nachtgarten und Sternenwarte leuchten stärker).
const GRADE = [{tint: '#fff6ea', sat: 1.12, glow: .45}, {tint: '#fff0dd', sat: 1.1, glow: .5}, {tint: '#e9f0ff', sat: 1.05, glow: .7}, {tint: '#f2fbff', sat: 1.12, glow: .45}, {tint: '#f4ecff', sat: 1.08, glow: .65}, {tint: '#fff0e2', sat: 1.1, glow: .55}, {tint: '#efe6ff', sat: 1.15, glow: .85}];
function applyGrade(index) { if (!post) return; const g = GRADE[index] || GRADE[0]; post.grade.tint.value.set(g.tint); post.grade.sat.value = g.sat; post.grade.strength.value = g.glow; }
function applyQuality() {
  const name = settings.quality === 'auto' ? autoLevel : settings.quality;
  preset = QUALITY[name];
  const scale = settings.quality === 'auto' ? renderScale : 1;
  renderer.setPixelRatio(Math.max(.5, Math.min(devicePixelRatio || 1, preset.cap) * preset.pr * scale));
  renderer.setSize(innerWidth, innerHeight);
  const shadows = !canvasMode && preset.shadows;
  if (sun.shadow.mapSize.x !== preset.shadowSize) { sun.shadow.mapSize.set(preset.shadowSize, preset.shadowSize); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  if (renderer.shadowMap.enabled !== shadows) { renderer.shadowMap.enabled = shadows; scene.traverse(o => { if (o.isMesh && o.material) o.material.needsUpdate = true; }); }
  clouds.forEach((c, i) => c.visible = i < preset.clouds);
  if (birds) birds.count = preset.birds;
  const label = settings.quality === 'auto' ? `Automatisch (${QUALITY[autoLevel].label}${renderScale < 1 ? ', ' + Math.round(renderScale * 100) + ' %' : ''})` : preset.label;
  setText('qualityValue', label);
}

// ───────── Materialien, Geometrien, Modelle ─────────
let world = new T.Group(); scene.add(world);
const linearColor = c => Number(T.REVISION) < 150 ? new T.Color(c).convertSRGBToLinear() : new T.Color(c);
const mats = new Map();
function mat(c, emissive = false, double = false) {
  const k = c + ':' + emissive + ':' + double;
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({color: linearColor(c), roughness: .82, flatShading: true, side: double ? T.DoubleSide : T.FrontSide, ...(emissive ? {emissive: linearColor(c), emissiveIntensity: .55} : {})}));
  return mats.get(k);
}
const geos = {ball: new T.IcosahedronGeometry(1, 1), rock: new T.IcosahedronGeometry(1, 0), box: new T.BoxGeometry(1, 1, 1), cone: new T.ConeGeometry(1, 1, 7), cylinder: new T.CylinderGeometry(1, 1, 1, 10), gem: new T.OctahedronGeometry(1), disc: new T.CircleGeometry(1, 24), sphere: new T.SphereGeometry(1, 16, 12)};
const shared = new Set(Object.values(geos));
const ringGeos = new Map();
function ringGeo(r) { const k = r.toFixed(2); if (!ringGeos.has(k)) { const g = new T.TorusGeometry(r, .12, 6, 40); ringGeos.set(k, g); shared.add(g); } return ringGeos.get(k); }
let disposables = [];
const own = x => { disposables.push(x); return x; };
function mesh(shape, c, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, parent = world, glow = false) {
  const m = new T.Mesh(geos[shape], mat(c, glow)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function ring(x, y, z, r, c, parent = world) { const m = new T.Mesh(ringGeo(r), mat(c, true)); m.position.set(x, y, z); parent.add(m); return m; }
// Flügel wie Fledermaus-/Drachenschwingen: Membran zwischen vier Fingern mit gewölbtem Rand, innen dunkler (Farbverlauf über Eckenfarben).
const WING_EDGE = [[1.0, .78, -.42, .9], [1.95, .62, -.36, 1], [1.5, .46, -.02, .82], [2.0, .46, .32, 1], [1.38, .3, .58, .82], [1.55, .24, .98, 1], [.95, .14, .86, .82], [.76, .05, 1.16, .95], [.12, 0, .52, .75]];
const wingGeos = [-1, 1].map(s => { const pos = [], col = [];
  for (let i = 0; i < WING_EDGE.length - 1; i++) { const a = WING_EDGE[i], b = WING_EDGE[i + 1]; pos.push(0, 0, 0, s * a[0], a[1], a[2], s * b[0], b[1], b[2]); col.push(.62, .62, .62, a[3], a[3], a[3], b[3], b[3], b[3]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); shared.add(g); return g; });
const wingMats = new Map();
function wingMat(c) { if (!wingMats.has(c)) wingMats.set(c, new T.MeshStandardMaterial({color: linearColor(c), vertexColors: true, side: T.DoubleSide, roughness: .55, emissive: linearColor(c), emissiveIntensity: .12})); return wingMats.get(c); }
// Drachen (Aeru, Mira, Statuen, Vesper): weich schattierte Rundformen statt Facetten, Gelenke als Gruppen für den Laufzyklus.
// Vorne ist −z. Der Körper hängt in userData.rig (Wippen beim Laufen), Beine drehen um die Hüfte, der Schwanz schwingt in drei Gliedern.
const smoothMats = new Map(), orbGeo = new T.SphereGeometry(1, 16, 11), hornGeo = new T.ConeGeometry(1, 1, 12); shared.add(orbGeo); shared.add(hornGeo);
function smat(c, gloss = .55) { const k = c + gloss; if (!smoothMats.has(k)) smoothMats.set(k, new T.MeshStandardMaterial({color: linearColor(c), roughness: gloss, metalness: 0})); return smoothMats.get(k); }
function part(parent, geo, c, x, y, z, sx, sy, sz, rx = 0, rz = 0, gloss) { const m = new T.Mesh(geo, smat(c, gloss)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); m.castShadow = true; parent.add(m); return m; }
function dragon(c = '#46b6ad', accent = '#e8b875', scale = 1) {
  const g = new T.Group(), rig = new T.Group(); g.add(rig);
  const belly = '#f1e6c4', dark = '#18242e', light = new T.Color(c).lerp(new T.Color('#ffffff'), .25).getStyle();
  // Rumpf, Bauch, Hals
  part(rig, orbGeo, c, 0, .9, .05, .6, .58, .86, -.12); part(rig, orbGeo, belly, 0, .76, -.18, .46, .42, .62, -.2, 0, .7);
  part(rig, orbGeo, c, 0, 1.22, -.52, .3, .38, .3, .55);
  // Kopf: groß und rund, kurze Schnauze, große Augen, zurückgeschwungene Hörner, Ohrflossen
  const head = new T.Group(); head.position.set(0, 1.58, -.78); rig.add(head);
  part(head, orbGeo, c, 0, 0, 0, .46, .42, .48); part(head, orbGeo, light, 0, -.11, -.36, .32, .24, .34); part(head, orbGeo, belly, 0, -.2, -.3, .27, .12, .3, 0, 0, .7);
  for (const s of [-1, 1]) {
    part(head, orbGeo, dark, s * .1, -.06, -.66, .035, .03, .02);
    part(head, orbGeo, '#fffaf0', s * .22, .07, -.3, .15, .18, .11, 0, 0, .25); part(head, orbGeo, dark, s * .24, .06, -.38, .085, .11, .05, 0, 0, .2); part(head, orbGeo, '#ffffff', s * .21, .11, -.42, .025, .03, .015, 0, 0, .1);
    part(head, orbGeo, c, s * .22, .21, -.3, .15, .05, .1, 0, s * -.25);
    part(head, hornGeo, accent, s * .2, .33, .14, .085, .52, .085, -1.05, s * -.2, .45);
    part(head, hornGeo, c, s * .43, .02, .1, .2, .42, .06, -.3, s * -1.25);
  }
  // Rückenkamm
  for (let i = 0; i < 6; i++) part(rig, hornGeo, accent, 0, 1.48 - i * .1 - (i > 2 ? (i - 2) * .04 : 0), -.32 + i * .26, .07, .22 - i * .015, .12, -.35 - i * .08);
  // Beine: Gruppe dreht um die Hüfte (vorne links, vorne rechts, hinten links, hinten rechts)
  const legs = [];
  for (const [x, z, k] of [[-.34, -.42, .9], [.34, -.42, .9], [-.38, .48, 1.05], [.38, .48, 1.05]]) {
    const L = new T.Group(); L.position.set(x, .62, z); rig.add(L);
    part(L, orbGeo, c, 0, -.12, 0, .2 * k, .28 * k, .22 * k); part(L, orbGeo, c, 0, -.38, .02, .13, .2, .14); part(L, orbGeo, accent, 0, -.55, -.09, .17, .09, .23, 0, 0, .6);
    legs.push(L);
  }
  // Schwanz: drei Glieder, Spitze als Windblatt
  const tail = new T.Group(); tail.position.set(0, .85, .78); rig.add(tail); let seg = tail; const tailSegs = [];
  for (let i = 0; i < 3; i++) { const t = new T.Group(); t.position.set(0, i ? -.04 : 0, i ? .42 - i * .05 : 0); seg.add(t); part(t, orbGeo, c, 0, 0, .22, .24 - i * .06, .22 - i * .055, .32); tailSegs.push(t); seg = t; }
  part(seg, hornGeo, accent, 0, .08, .62, .16, .42, .05, Math.PI / 2 + .35); part(seg, hornGeo, accent, 0, -.02, .58, .05, .3, .12, Math.PI / 2 - .2);
  // Flügel: Haut plus Knochen
  const wings = [];
  [-1, 1].forEach((s, i) => { const w = new T.Group(); w.position.set(s * .42, 1.12, .02); const wm = new T.Mesh(wingGeos[i], wingMat(accent)); wm.castShadow = true; w.add(wm); for (const k of [1, 3, 5]) { const e = WING_EDGE[k], f = part(w, hornGeo, c, s * e[0] / 2, e[1] / 2 + .02, e[2] / 2, .035, Math.hypot(e[0], e[1], e[2]), .035); f.lookAt(w.localToWorld(new T.Vector3(s * e[0], e[1] + .02, e[2]))); f.rotateX(Math.PI / 2); } part(w, hornGeo, c, s * .75, .25, .08, .06, 1.65, .06, 0, s * -1.18); part(w, orbGeo, c, 0, 0, 0, .1, .1, .1); rig.add(w); wings.push(w); });
  g.scale.setScalar(scale); g.userData = {wings, legs, tail, tailSegs, head, rig}; return g;
}
const player = dragon(); scene.add(player);
const shadow = new T.Mesh(new T.CircleGeometry(.75, 24), new T.MeshBasicMaterial({color: 0x183940, transparent: true, opacity: .28, depthWrite: false})); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
// Zielmarkierung: ein dünner Lichtstrahl über dem aktuellen Ziel.
const beam = new T.Mesh(new T.CylinderGeometry(.18, .18, 30, 8, 1, true), new T.MeshBasicMaterial({color: 0xffe39a, transparent: true, opacity: .35, depthWrite: false, toneMapped: false})); beam.visible = false; scene.add(beam); shared.add(beam.geometry);
// Wind- und Effektgeometrie, einmal erzeugt und geteilt.
const windRingGeo = new T.TorusGeometry(.6, .07, 5, 28), windStreakGeo = new T.BoxGeometry(.075, .075, .8);
const windMat = new T.MeshBasicMaterial({color: 0x53eedb, transparent: true, opacity: .85, depthWrite: false, toneMapped: false});
const windEdgeMat = new T.MeshBasicMaterial({color: 0x156a86, transparent: true, opacity: .72, depthWrite: false, toneMapped: false});
const windWhiteMat = new T.MeshBasicMaterial({color: 0xf6ffe5, transparent: true, opacity: .95, depthWrite: false, toneMapped: false});
const warnMat = new T.MeshBasicMaterial({color: 0xff6a4d, transparent: true, opacity: .45, depthWrite: false, side: T.DoubleSide, toneMapped: false});
const waveMat = new T.MeshBasicMaterial({color: 0xf5baa1, toneMapped: false});
const shieldMat = new T.MeshBasicMaterial({color: 0x9fe8ff, transparent: true, opacity: .18, depthWrite: false, toneMapped: false});
const orbMat = new T.MeshBasicMaterial({color: 0xff8a6a, toneMapped: false});
const flightTrail = new T.Group(); scene.add(flightTrail);
const glowStreakMat = new T.MeshBasicMaterial({color: 0xffd36a, transparent: true, opacity: .95, depthWrite: false, toneMapped: false});
for (const sign of [-1, 1]) for (let i = 0; i < 4; i++) { const m = new T.Mesh(windStreakGeo, windWhiteMat); m.position.set(sign * (1.45 + i * .12), 1.1, 1 + i * .55); flightTrail.add(m); }

// ───────── Spielstand ─────────
let save = null, quests = null, loadProblem = null;
function readSave() {
  const raw = store.get(SAVE_KEY);
  if (!raw) return null;
  try { const parsed = JSON.parse(raw), result = Q.migrate(parsed, story); if (!result) loadProblem = 'unlesbar'; else if (parsed.version !== Q.SAVE_VERSION && !store.get('aeru-save-backup')) store.set('aeru-save-backup', raw); return result; }
  catch { loadProblem = 'unlesbar'; return null; }
}
let persistWarned = false;
function persist() {
  if (!save || mode === 'title' && !save.__live) return;
  save.elapsed = elapsed;
  const {__live, ...data} = save;
  if (!store.set(SAVE_KEY, JSON.stringify(data)) && !persistWarned) { persistWarned = true; toast('Speichern ist in diesem Browser gesperrt. Die Reise läuft weiter.'); }
}
const totalGems = () => save.collected.reduce((n, a) => n + a.length, 0);
const upgrade = id => totalGems() >= story.upgrades.find(u => u.id === id).gems;
const totalChests = () => save.chests.reduce((n, a) => n + a.length, 0), TOTAL_CHESTS = LEVEL_COUNT * 3;
const chestUpgrade = id => totalChests() >= story.chestUpgrades.find(u => u.id === id).chests;
const maxHp = () => 5 + (upgrade('heart1') ? 1 : 0) + (upgrade('heart2') ? 1 : 0) + (chestUpgrade('chestHeart') ? 1 : 0);
const maxStamina = () => 100 + (upgrade('stamina') ? 25 : 0) + (chestUpgrade('chestWings') ? 25 : 0);
const attackRange = () => upgrade('range') ? 8.5 : 7;
// Sternenglanz (alle 144 Splitter): Flügelkraft verbraucht sich nicht mehr, Aeru zieht eine goldene Spur.
let starGlow = false;
function refreshGlow() { starGlow = upgrade('glow'); for (const m of flightTrail.children) m.material = starGlow ? glowStreakMat : windWhiteMat; }

// ───────── Audio ─────────
// Ein einziger AudioContext, erst nach einer Interaktion. Musik, Effekte und Wind laufen über eigene Lautstärken.
let audio = null, master = null, musicGain = null, sfxGain = null, windGain = null, windFilter = null, noiseBuffer = null, musicTimer = 0, musicStep = 0;
function audioStart() {
  try {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      audio = new AC(); master = audio.createGain(); master.connect(audio.destination);
      musicGain = audio.createGain(); musicGain.connect(master); sfxGain = audio.createGain(); sfxGain.connect(master);
      noiseBuffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate); const data = noiseBuffer.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = audio.createBufferSource(); src.buffer = noiseBuffer; src.loop = true; windFilter = audio.createBiquadFilter(); windFilter.type = 'lowpass'; windFilter.frequency.value = 700; windGain = audio.createGain(); windGain.gain.value = 0;
      src.connect(windFilter); windFilter.connect(windGain); windGain.connect(master); src.start();
      applyVolume();
    }
    if (audio.state === 'suspended' && !document.hidden) audio.resume();
  } catch {}
}
function applyVolume() { if (!audio) return; master.gain.value = settings.volume; musicGain.gain.value = settings.music ? 1 : 0; setText('volumeValue', Math.round(settings.volume * 100) + ' %'); }
function note(freq, duration = .14, vol = .04, type = 'sine', target = sfxGain) {
  if (!audio || document.hidden || audio.state !== 'running') return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + duration);
  o.connect(g); g.connect(target); o.start(t); o.stop(t + duration + .02);
}
function whoosh(duration = .25, vol = .05, freq = 1200) {
  if (!audio || audio.state !== 'running' || document.hidden) return;
  const t = audio.currentTime, s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = noiseBuffer; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq * .4, t + duration);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + duration); s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t, Math.random()); s.stop(t + duration);
}
const chord = (list, d = .5, v = .05) => list.forEach((f, i) => setTimeout(() => note(f, d, v), i * 95));
const sfx = {
  jump: () => note(350, .18, .025), flap: () => { whoosh(.2, .05, 900); note(520, .2, .02); }, land: () => note(110, .15, .05, 'triangle'),
  step: () => note(90 + Math.random() * 20, .05, .01, 'triangle'), gem: n => note(620 + n * 45, .25, .045),
  attack: () => { whoosh(.34, .08, 700); whoosh(.22, .04, 2600); note(95, .28, .03, 'sawtooth'); }, hit: () => note(300, .1, .04, 'square'), hurt: () => note(110, .3, .08, 'triangle'),
  right: () => chord([523, 659, 784]), wrong: () => chord([330, 277, 220], .35, .05), portal: () => { note(300, .7, .04); setTimeout(() => note(600, .6, .04), 120); setTimeout(() => note(900, .6, .035), 240); },
  story: () => chord([392, 494, 587, 784], .9, .035), checkpoint: () => note(880, .35, .025), boss: () => note(85, .6, .07, 'triangle'), warn: () => note(220, .35, .03, 'sawtooth'),
  crate: () => { whoosh(.18, .07, 380); note(140, .16, .05, 'square'); setTimeout(() => note(95, .12, .04, 'triangle'), 60); },
  flutter: () => { note(1320, .08, .015); setTimeout(() => note(1560, .08, .015), 70); }, falter: () => chord([784, 988, 1175], .3, .03),
  charge: () => { whoosh(.32, .05, 520); note(130, .25, .02, 'triangle'); },
  jewel: (v, n) => { const f = 560 + n * 45 + (v >= 10 ? 220 : v >= 5 ? 120 : v >= 2 ? 60 : 0); note(f, .22, .04); if (v >= 5) setTimeout(() => note(f * 1.5, .25, .03), 70); if (v >= 25) setTimeout(() => note(f * 2, .4, .03), 150); }
};

// ───────── Freie 3D-Modelle (GLB) ─────────
// CC0-Modelle aus models/ (Herkunft: models/LIZENZ.md). Sie ersetzen nur das Aussehen: Kollision, Gegnerverhalten und Erreichbarkeit
// bleiben exakt wie bei den eigenen Formen. Fehlt der Loader, das Netz oder WebGL, oder steht die Grafik auf „Sparsam“, bleiben die eigenen Formen.
const MODEL_FILES = {scenery: 'models/scenery.glb', castle: 'models/castle.glb', kaefer: 'models/armabee.glb', funke: 'models/hywirl.glb', schatten: 'models/ghost.glb', motte: 'models/glub.glb', wurzel: 'models/goleling.glb'};
const ENEMY_MODEL = {kaefer: {h: 1.5, y: .15}, funke: {h: 1.7, y: .2}, schatten: {h: 1.9, y: 0}, motte: {h: 1.5, y: .3}, wurzel: {h: 2.1, y: 0}};
// Bäume, Felsen und Gras je Welt (Teilnamen aus scenery.glb)
const LEVEL_TREES = [['garden_tree_green', 'garden_tree_yellow'], ['garden_tree_yellow', 'ancient_tree_yellow_1'], ['garden_tree_green', 'garden_tree_green'], ['garden_tree_green', 'garden_tree_yellow'], ['garden_tree_pink', 'ancient_tree_pink_1'], ['garden_tree_yellow', 'garden_tree_pink'], ['garden_tree_pink', 'ancient_tree_pink_1']];
const LEVEL_GRASS = ['grass_green_group', 'grass_green_group', 'grass_purple_group', 'grass_green_group', 'grass_purple_group', 'grass_green_group', 'grass_purple_group'];
const models = {}, sceneryParts = new Map();
let modelsReady = false, sceneryPlan = [];
const useSceneryModels = () => modelsReady && !!models.scenery && !canvasMode && preset !== QUALITY.sparsam;
// Bauwerke (Burgen, Türme) und Kulisse (Berge) aus castle.glb. Die Kollision gilt immer – auch ohne Modelle bleibt das Spiel gleich.
function prop(name, x, z, h, yaw = 0, r = 0, y = 0) {
  if (r) treeColliders.push({x, z, trunk: r, trunkTop: y + h, crown: Math.max(.2, (r - .35) / .55), cy: -100, ch: 0, rock: true, prop: name});
  if (modelsReady && models.castle && !canvasMode) sceneryPlan.push({kind: 'prop', name, x, z, y, s: h, yaw});
}
function loadModels() {
  if (canvasMode || !T.GLTFLoader || typeof fetch !== 'function') return Promise.resolve(false);
  const loader = new T.GLTFLoader();
  const one = (key, url) => new Promise(done => { try { loader.load(url + '?v=1', g => { models[key] = g; done(); }, undefined, () => done()); } catch { done(); } });
  return Promise.all(Object.entries(MODEL_FILES).map(([k, u]) => one(k, u))).then(() => {
    for (const g of Object.values(models)) g.scene.traverse(o => { if (o.isMesh) shared.add(o.geometry); });   // Modelle überleben den Weltwechsel
    // Teile heißen in der Datei „p:<name>“; der Loader entfernt den Doppelpunkt aus Knotennamen.
    for (const key of ['scenery', 'castle']) if (models[key]) for (const o of models[key].scene.children) if (/^p:?/.test(o.name)) sceneryParts.set(o.name.replace(/^p:?/, ''), o);
    modelsReady = Object.keys(models).length > 0; return modelsReady;
  });
}
// Begrenzungsbox, die quantisierte (normalisierte) Positionen richtig umrechnet – r128 rechnet dort sonst mit Rohwerten.
const NORM_DIV = [[Int8Array, 127], [Uint8Array, 255], [Int16Array, 32767], [Uint16Array, 65535]];
function geometryBox(geo) {
  const a = geo.attributes.position, box = new T.Box3(), v = new T.Vector3(), div = a.normalized ? (NORM_DIV.find(([C]) => a.array instanceof C)?.[1] || 1) : 1;
  for (let i = 0; i < a.count; i++) box.expandByPoint(v.set(a.getX(i) / div, a.getY(i) / div, a.getZ(i) / div));
  return box;
}
function objectBox(root) {
  root.updateMatrixWorld(true); const box = new T.Box3();
  root.traverse(o => { if (o.isMesh) box.union(geometryBox(o.geometry).applyMatrix4(o.matrixWorld)); });
  return box;
}
// Einheitsgröße je Teil: Fuß auf y=0, Mitte im Ursprung, Höhe 1 (für Bäume zusätzlich die Kronenbreite begrenzen, damit sie zur Kollision passt).
const partCache = new Map();
function sceneryPart(name) {
  if (partCache.has(name)) return partCache.get(name);
  const root = sceneryParts.get(name); if (!root) { partCache.set(name, null); return null; }
  root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert(), box = new T.Box3(), pieces = [];
  root.traverse(o => { if (!o.isMesh) return; const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); pieces.push({geometry: o.geometry, material: o.material, m}); box.union(geometryBox(o.geometry).applyMatrix4(m)); });
  const size = box.getSize(new T.Vector3()), h = Math.max(size.y, .01), norm = new T.Matrix4().makeScale(1 / h, 1 / h, 1 / h).multiply(new T.Matrix4().makeTranslation(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2));
  const part = {pieces, width: Math.max(size.x, size.z) / h, norm}; partCache.set(name, part);
  for (const pc of pieces) { shared.add(pc.geometry); }
  return part;
}
const tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3(), tmpP = new T.Vector3(), upY = new T.Vector3(0, 1, 0);
function placeSceneryModels(index) {
  if (!sceneryPlan.length) return;
  const trees = LEVEL_TREES[index] || LEVEL_TREES[0], groups = new Map(), add = (name, matrix) => { if (!groups.has(name)) groups.set(name, []); groups.get(name).push(matrix); };
  sceneryPlan.forEach((p, i) => {
    let name, height, sx = 1;
    if (p.kind === 'prop') { name = p.name; height = p.s; }
    else if (p.kind === 'tree') { name = trees[i % 2]; height = 6.4 * p.s; const part = sceneryPart(name); if (part) sx = Math.min(1, 4.6 * p.s / (part.width * height)); }
    else if (p.kind === 'rock') { name = i % 2 ? 'rock_big_1' : 'rock_big_2'; height = 3 * p.s; sx = 1.5 / height; }
    else { name = LEVEL_GRASS[index] || LEVEL_GRASS[0]; height = .55 * p.s; }
    const part = sceneryPart(name); if (!part) return;
    tmpQ.setFromAxisAngle(upY, p.yaw ?? (p.x * 7.3 + p.z * 3.1)); tmpS.set(height * sx, height, height * sx); tmpP.set(p.x, p.kind === 'grass' ? Math.max(0, floorAt(p.x, p.z, 1)) : p.y || 0, p.z);   // Bäume und Felsen stehen wie ihre Kollision auf Höhe 0
    add(name, new T.Matrix4().compose(tmpP, tmpQ, tmpS).multiply(part.norm));
  });
  for (const [name, list] of groups) for (const pc of sceneryPart(name).pieces) {
    const inst = new T.InstancedMesh(pc.geometry, /tree|pine|birch|bush|spooky/i.test(name) ? swayMat(pc.material) : pc.material, list.length); inst.castShadow = !name.startsWith('grass') && !name.startsWith('mountain'); inst.receiveShadow = true;
    list.forEach((m, i) => inst.setMatrixAt(i, tmpM.multiplyMatrices(m, pc.m))); inst.instanceMatrix.needsUpdate = true; inst.frustumCulled = false; world.add(inst);
  }
}
// Bäume wiegen im Wind: Ausschlag wächst mit der Höhe über dem Stammfuß (quadratisch), Phase je Baum aus seiner Lage.
// Eigene Materialkopie, damit Felsen mit derselben Palette still stehen.
const swayMats = new Map();
function swayMat(src) {
  if (swayMats.has(src)) return swayMats.get(src);
  const m = src.clone();
  m.onBeforeCompile = sh => { sh.uniforms.uWind = windUniform; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <project_vertex>',
    'vec4 mvPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nmvPosition = instanceMatrix * mvPosition; float hgt = max(mvPosition.y - instanceMatrix[3].y, 0.); float ph = instanceMatrix[3].x * .21 + instanceMatrix[3].z * .17;\nmvPosition.x += (sin(uWind * 1.3 + ph) + .4 * sin(uWind * 3.1 + ph * 2.)) * hgt * hgt * .0055; mvPosition.z += cos(uWind * 1.1 + ph) * hgt * hgt * .003;\n#endif\nmvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;'); };
  swayMats.set(src, m); return m;
}
// Skelett-Kopie (wie SkeletonUtils.clone): jede Figur bekommt eigene Knochen, damit Bewegungen unabhängig laufen.
function cloneSkinned(src) {
  const copy = src.clone(true), bones = new Map();
  copy.traverse(o => { if (o.isBone) bones.set(o.name, o); });
  const orig = new Map(); src.traverse(o => { if (o.isSkinnedMesh) orig.set(o.name, o); });
  copy.traverse(o => { if (!o.isSkinnedMesh) return; const s = orig.get(o.name); if (!s) return; o.skeleton = new T.Skeleton(s.skeleton.bones.map(b => bones.get(b.name)), s.skeleton.boneInverses); o.bind(o.skeleton, s.bindMatrix); o.frustumCulled = false; });
  return copy;
}
function enemyModel(kind, body) {
  const g = models[kind], spec = ENEMY_MODEL[kind]; if (!g || !spec || canvasMode) return null;
  const m = cloneSkinned(g.scene); m.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  const box = objectBox(m), size = box.getSize(new T.Vector3()), k = spec.h / Math.max(size.y, .01);
  m.scale.setScalar(k); m.position.set(-(box.min.x + box.max.x) / 2 * k, spec.y - box.min.y * k, -(box.min.z + box.max.z) / 2 * k); m.rotation.y = Math.PI;
  const wrap = new T.Group(); wrap.add(m); body.clear(); body.add(wrap);
  const mixer = new T.AnimationMixer(m), clips = {}; for (const c of g.animations) clips[c.name.split('|').pop()] = c;
  const anim = {mixer, clips, cur: null, name: ''}; playClip(anim, 'Flying_Idle'); return anim;
}
function playClip(anim, name, once = false) {
  if (!anim || anim.name === name || !anim.clips[name]) return;
  const next = anim.mixer.clipAction(anim.clips[name]); next.reset(); next.setLoop(once ? T.LoopOnce : T.LoopRepeat, Infinity); next.clampWhenFinished = once;
  if (anim.cur) next.crossFadeFrom(anim.cur, .18, false); next.play(); anim.cur = next; anim.name = name;
}
function animateEnemies(dt) {
  for (const e of enemies) {
    const a = e.anim; if (!a || !e.g.visible) continue;
    const want = e.pulse > 0 ? 'HitReact' : e.state === 'dash' ? 'Headbutt' : e.state === 'windup' ? 'Fast_Flying' : 'Flying_Idle';
    playClip(a, want, want === 'HitReact' || want === 'Headbutt');
    if (a.name === 'HitReact' && e.pulse <= 0 && !a.cur.isRunning()) playClip(a, 'Flying_Idle');
    a.mixer.update(dt);
  }
}

// ───────── Weltzustand ─────────
let chests = [], boostRings = [];
let state, treeColliders = [], solids = [], gems = [], torches = [], enemies = [], npcs = new Map(), items = [], fallbackTrees = [], particles = [], clouds = [], checkpoints = [], updrafts = [], flightRings = [], gusts = [], waves = [], markers = [], anchors = [];
let portal, core, boss = null, birds = null, pond = null;
let time = 0, last = 0, mode = 'title', pausedFrom = 'play', elapsed = 0, lastSave = 0, accumulator = 0, dirty = false;
let camYaw = 0, camPitch = .43, camDist = innerHeight > innerWidth ? 13 : 10, camManualUntil = 0, near = null, toastUntil = 0;
let attackTime = 0, attackCooldown = 0, invulnerable = 0, attackHeld = false, jumpHeld = false, diveHeld = false, jumpHeldTime = 0, moveX = 0, moveY = 0;
const keys = new Set();
const visualPosition = new T.Vector3(), cameraTarget = new T.Vector3(), cameraGoal = new T.Vector3(), tmpVec = new T.Vector3();

// Effektpools: Partikel, Wellen, Warnkreise und Geschosse werden wiederverwendet statt pro Ereignis neu erzeugt.
const particlePool = Array.from({length: 120}, () => { const m = new T.Mesh(geos.gem, mat('#ffffff', true)); m.visible = false; scene.add(m); return {m, v: new T.Vector3(), life: 0}; });
function spark(x, y, z, c, count = 12) {
  count = Math.max(2, Math.round(count * preset.particles));
  for (const p of particlePool) {
    if (count <= 0) break; if (p.life > 0) continue;
    p.m.material = mat(c, true); p.m.position.set(x, y, z); p.m.scale.setScalar(.07); p.m.visible = true; p.v.set((Math.random() - .5) * 5, Math.random() * 4, (Math.random() - .5) * 5); p.life = .6 + Math.random() * .5; count--;
  }
}
const wavePool = Array.from({length: 6}, () => { const m = new T.Mesh(ringGeo(.5), waveMat); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
const markerPool = Array.from({length: 6}, () => { const m = new T.Mesh(geos.disc, warnMat); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
const orbPool = Array.from({length: 14}, () => { const m = new T.Mesh(geos.ball, orbMat); m.scale.setScalar(.35); m.visible = false; scene.add(m); return {m, vx: 0, vy: 0, vz: 0, life: 0}; });
function fireOrb(x, y, z, tx, ty, tz, speed = 7) {
  const o = orbPool.find(p => p.life <= 0); if (!o) return;
  const dx = tx - x, dy = ty - y, dz = tz - z, d = Math.hypot(dx, dy, dz) || 1;
  o.m.position.set(x, y, z); o.vx = dx / d * speed; o.vy = dy / d * speed; o.vz = dz / d * speed; o.life = 3.2; o.m.visible = true; whoosh(.3, .04, 600);
}
function clearEffects() { waves.forEach(w => w.m.visible = false); waves = []; markers.forEach(m => m.m.visible = false); markers = []; orbPool.forEach(o => { o.life = 0; o.m.visible = false; }); }

// Feueratem: Flammenringe und Funkenstreifen in Orange und Gelb (gleiche Form und Trefferzone wie der frühere Windstoß).
const fireMat = new T.MeshBasicMaterial({color: 0xff7a2e, transparent: true, opacity: .9, depthWrite: false, toneMapped: false});
const fireCoreMat = new T.MeshBasicMaterial({color: 0xffe07a, transparent: true, opacity: .95, depthWrite: false, toneMapped: false});
const fireEdgeMat = new T.MeshBasicMaterial({color: 0xb3261e, transparent: true, opacity: .7, depthWrite: false, toneMapped: false});
function makeGust(x, y, z, yaw) {
  const g = new T.Group(); g.position.set(x, y + 1.2, z); g.rotation.y = yaw;
  for (let i = 0; i < 4; i++) { const r = new T.Mesh(windRingGeo, i % 2 ? fireCoreMat : fireMat); r.userData.offset = i; g.add(r); const border = new T.Mesh(windRingGeo, fireEdgeMat); border.scale.setScalar(1.14); r.add(border); }
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(windStreakGeo, i % 2 ? fireMat : fireCoreMat); m.userData.angle = i / 9 * TAU; m.userData.offset = i / 9; g.add(m); }
  world.add(g); gusts.push({g, age: 0}); return g;
}
function tickGusts(dt) {
  gusts = gusts.filter(effect => {
    effect.age += dt; if (effect.age > .55) { world.remove(effect.g); return false; }
    const progress = effect.age / .55;
    effect.g.children.forEach(m => { if (m.geometry === windRingGeo) { const p = clamp(progress * 1.4 - m.userData.offset * .09, 0, 1); m.position.z = -1 - p * 6; m.rotation.z = progress * 5; const r = (.4 + p * 1.8) * Math.min(1, (1 - progress) * 5); m.scale.set(r, r, r); } else { const a = m.userData.angle + progress * 7, r = .35 + progress * 1.6; m.position.set(Math.cos(a) * r, Math.sin(a) * r, -1 - (progress + m.userData.offset * .15) * 6); m.scale.z = 1.5; } });
    return true;
  });
}
function makeUpdraft(x, z, y = 0, height = 12, temporary = false) {
  const g = new T.Group(); g.position.set(x, y, z);
  const body = new T.Mesh(own(new T.CylinderGeometry(1.7, 2, height, 16, 1, true)), own(new T.MeshBasicMaterial({color: 0x67f5d4, transparent: true, opacity: .14, depthWrite: false, side: T.DoubleSide, toneMapped: false}))); body.position.y = height / 2; g.add(body);
  for (let j = 0; j < 4; j++) { const r = new T.Mesh(windRingGeo, windMat); r.rotation.x = -Math.PI / 2; r.scale.setScalar(2.5); g.add(r); }
  world.add(g); const d = {x, z, y, height, g, temporary}; updrafts.push(d); return d;
}

// ───────── Gelände: ein Höhenfeld pro Welt ─────────
// Die ganze Welt ist ein zusammenhängendes Gelände: Talwiesen mit Hügeln, darauf die Hochflächen (Hauptland, Gebiete, Heimathain)
// mit begehbaren Hängen, Landbrücken als Grate, eine Mulde für den See. Zum Rand steigt das Gelände zu den Bergen an.
// Hochflächen bleiben oben eben auf ihrer alten Höhe – alles, was dort steht, bleibt gültig.
const VALLEY_Y = -6, TERRAIN_HALF = 170, WORLD_R = 150, SLOPE = .85, STEP_UP = .45;
// Charakter je Welt aus content.js `land`: hills (Hügelhöhe), freq (Hügeldichte), deep (tieferes Tal), klamm (Schluchten als Strecken
// [ax, az, bx, bz, Breite]), props/parts (Bewuchs im Tal).
let terrain = {pl: [], ri: [], ba: [], kl: [], ph: 0, amp: 1, fq: 1, base: VALLEY_Y};
function resetTerrain(index) {
  const L = levels[index]?.land || {};
  terrain = {pl: [], ri: [], ba: [], kl: (L.klamm || []).map(([ax, az, bx, bz, w]) => ({ax, az, bx, bz, w})), ph: index * 1.7, amp: L.hills ?? 1, fq: L.freq ?? 1, base: VALLEY_Y - (L.deep ?? 0)};
}
function hills(x, z) {
  const p = terrain.ph; x *= terrain.fq; z *= terrain.fq;
  return terrain.amp * (1.6 * Math.sin(x * .045 + 1.3 + p) * Math.cos(z * .038 - p * .6) + 1.1 * Math.sin(x * .021 - z * .033 + .7 + p * .4) + .55 * Math.sin((x + z) * .09 + p));
}
const segDist = (q, x, z) => { const vx = q.bx - q.ax, vz = q.bz - q.az, t = clamp(((x - q.ax) * vx + (z - q.az) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - q.ax - vx * t, z - q.az - vz * t); };
function heightAt(x, z) {
  const rr = Math.hypot(x, z);
  let h = terrain.base + hills(x, z) + (rr > 128 ? Math.min(rr - 128, 40) * 1.4 : 0);
  // Schluchten: flacher Grund 5,5 m unter dem Tal, Hänge begehbar. Grate und Hochflächen liegen darüber.
  for (const q of terrain.kl) h = Math.min(h, terrain.base - 5.5 + Math.max(0, segDist(q, x, z) - q.w / 2) * 1.1);
  // Erst Seeufer und Seemulde, danach die übrigen Hochflächen: Wo ein Gebiet in den See ragt, liegt sein Ufer obenauf.
  for (const q of terrain.ba) { const d = Math.hypot(x - q.x, z - q.z); h = Math.max(h, d - q.r - 1.6 <= 0 ? 0 : -(d - q.r - 1.6) * SLOPE); if (d < q.r) h = Math.min(h, q.y); }
  for (const q of terrain.pl) { const d = Math.hypot(x - q.x, z - q.z) - q.r; h = Math.max(h, d <= 0 ? q.y : q.y - d * SLOPE); }
  for (const q of terrain.ri) { const d = segDist(q, x, z) - q.w / 2; h = Math.max(h, d <= 0 ? q.y : q.y - d * SLOPE); }
  return h;
}
// Landbrücke als Grat zwischen zwei Hochflächen (die Brückenplatte bleibt als begehbarer Weg darauf).
function ridge(ax, az, bx, bz, w = 4, y = 0) { terrain.ri.push({ax, az, bx, bz, w, y}); }
function buildTerrain(index) {
  const cfg = levels[index], N = preset === QUALITY.sparsam ? 100 : 150, S = TERRAIN_HALF * 2;
  const geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const top = new T.Color(linearColor(cfg.grass)), low = top.clone().multiplyScalar(.78), rock = new T.Color(linearColor(cfg.rock)), c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = heightAt(x, z);
    const slope = Math.max(Math.abs(heightAt(x + 1, z) - heightAt(x - 1, z)), Math.abs(heightAt(x, z + 1) - heightAt(x, z - 1))) / 2;
    // Auf Hochflächen liegt das Gelände knapp unter der Grasplatte, damit nichts flimmert.
    pos.setY(i, h);
    c.copy(h > -1.5 ? top : low).lerp(rock, clamp((slope - .45) / .5, 0, 1)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new T.Mesh(geo, groundMat('terrain', true)); m.receiveShadow = true; world.add(m); grassField(index);
  // Talwiese beleben: Baumgruppen und Felsen auf flachen Stellen (nur mit Modellen, ein InstancedMesh je Teil).
  if (!useSceneryModels() || !models.castle) return;
  let seed = 4021 + index * 97; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const parts = cfg.land?.parts || ['garden_tree_green', 'birch1', 'pine1', 'rock_big_1', 'garden_tree_yellow', 'birch3', 'rock_medium_1', 'pine2'];
  for (let i = 0, n = Math.round((cfg.land?.props || 80) * (preset === QUALITY.hoch ? 1 : .6)); i < n; i++) {
    const a = rand() * TAU, rr = 34 + rand() * 92, x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = heightAt(x, z);
    if (y > -2 || Math.abs(heightAt(x + 2.5, z) - heightAt(x - 2.5, z)) > 1.2 || Math.abs(heightAt(x, z + 2.5) - heightAt(x, z - 2.5)) > 1.2 || solids.some(s => s.r ? Math.hypot(x - s.x, z - s.z) < s.r + 3 : Math.abs(x - s.x) < s.w / 2 + 3 && Math.abs(z - s.z) < s.d / 2 + 3)) continue;
    // Höhe je Teil passend zur Breite (Felsen sind flach, Baumgruppen breit); Kollision wie bei Bäumen, damit auch die Kamera ausweicht.
    const name = parts[i % parts.length], [h, w] = VALLEY_PART[name], k = .85 + rand() * .3, hh = h * k, ww = w * k;
    prop(name, x, z, hh, rand() * TAU, 0, y - .1);
    if (/^(rock|column)/.test(name)) treeColliders.push({x, z, trunk: ww * .4, trunkTop: y + hh, crown: ww * .45, cy: -100, ch: 0, rock: true, prop: name});
    else treeColliders.push({x, z, trunk: .5, trunkTop: y + hh * .4, crown: ww * .42, cy: y + hh * .65, ch: hh * .35, prop: name});
  }
}
// Bodentextur: feine Grashalme und Flecken in Grautönen (einmal erzeugt), in Weltkoordinaten projiziert und mit der Bodenfarbe
// multipliziert. Eine zweite, grobe Abtastung bricht die Wiederholung. Gilt für Gelände, Inselplatten und Plattformoberseiten.
let groundTex = null; const groundMats = new Map(), windUniform = {value: 0};
function groundTexture() {
  if (groundTex !== null) return groundTex;
  let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  groundTex = canvasTexture(256, 256, (x, w, h) => {
    x.fillStyle = 'rgb(222,222,214)'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const cx = rnd() * w, cy = rnd() * h, r = 10 + rnd() * 26, v = 196 + rnd() * 50 | 0; x.fillStyle = `rgba(${v},${v},${v - 8},.35)`; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.beginPath(); x.arc?.(cx + ox, cy + oy, r, 0, TAU); x.fill?.(); } }
    x.lineWidth = 1.3; x.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { const px = rnd() * w, py = rnd() * h, a = rnd() * TAU, l = 3 + rnd() * 6, v = rnd() < .5 ? 150 + rnd() * 50 | 0 : 236 + rnd() * 19 | 0;
      x.strokeStyle = `rgb(${v},${v},${Math.max(0, v - 18)})`; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.beginPath(); x.moveTo?.(px + ox, py + oy); x.lineTo?.(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke?.(); } }
  });
  if (groundTex) { groundTex.wrapS = groundTex.wrapT = T.RepeatWrapping; groundTex.anisotropy = 4; shared.add(groundTex); }
  return groundTex;
}
function worldUv(material, scale = .3) {
  material.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGroundUv;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvGroundUv = (modelMatrix * vec4(position, 1.0)).xz * ${scale.toFixed(3)};`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGroundUv;').replace('#include <map_fragment>',
      'vec4 texelColor = texture2D(map, vGroundUv) * (0.82 + 0.3 * texture2D(map, vGroundUv * 0.11 + 0.37).r);\ntexelColor = mapTexelToLinear(texelColor);\ndiffuseColor *= texelColor;');
  };
  return material;
}
function groundMat(c, vertexColors = false) {
  const k = c + vertexColors; if (groundMats.has(k)) return groundMats.get(k);
  const tex = groundTexture(), m = new T.MeshStandardMaterial({color: vertexColors ? 0xffffff : linearColor(c), roughness: .95, vertexColors, ...(tex ? {map: tex} : {})});
  if (tex) { worldUv(m); m.color.multiplyScalar(1.12); } groundMats.set(k, m); return m;
}
// Dichtes Gras: ein InstancedMesh aus Halmbüscheln (drei gekreuzte Halme, unten dunkel, oben hell), die im Wind wiegen.
// Auf Hochflächen und flachem Talboden, frei von Wegen und Brücken. Sparsam: aus.
function grassField(index) {
  const n = preset === QUALITY.hoch ? 14000 : preset === QUALITY.ausgewogen ? 6000 : 0; if (!n || canvasMode) return;
  const cfg = levels[index], pos = [], col = [], base = new T.Color(linearColor(cfg.grass)).multiplyScalar(.62), tip = new T.Color(linearColor(cfg.grass)).lerp(new T.Color(linearColor('#e8eca0')), .18);
  for (let b = 0; b < 4; b++) { const a = b / 4 * Math.PI + .3, ox = Math.cos(a + 1.6) * .1 * (b % 2 ? 1 : -1), oz = Math.sin(a + 1.6) * .1 * (b % 2 ? 1 : -1), ca = Math.cos(a) * .075, sa = Math.sin(a) * .075, h = b % 2 ? .7 : 1, lean = .18 * (b - 1.5);
    pos.push(ox - ca, 0, oz - sa, ox + ca, 0, oz + sa, ox + lean * Math.cos(a + 1.6), h, oz + lean * Math.sin(a + 1.6)); col.push(base.r, base.g, base.b, base.r, base.g, base.b, tip.r, tip.g, tip.b); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  // Normalen nach oben: Halme werden wie der Boden beleuchtet (kein Flackern von Rück- und Vorderseite).
  const nr = geo.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0);
  const m = new T.MeshStandardMaterial({vertexColors: true, roughness: 1, side: T.DoubleSide});
  m.onBeforeCompile = sh => { sh.uniforms.uWind = windUniform; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvec4 gw = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float sway = sin(uWind * 1.7 + gw.x * .35 + gw.z * .22) * .5 + sin(uWind * 2.9 + gw.x * .9) * .25; transformed.x += sway * position.y * .22; transformed.z += sway * position.y * .12;');
    // Beide Seiten wie die Oberseite beleuchten (sonst wirkt die Rückseite schwarz).
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
  const inst = new T.InstancedMesh(geo, own(m), n); inst.receiveShadow = true; inst.castShadow = false; inst.frustumCulled = false;
  let seed = 911 + index * 13; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const spots = terrain.pl.filter(q => q.y <= 2), dummy = new T.Object3D(); let k = 0;
  const area = spots.reduce((s, q) => s + q.r * q.r, 0);
  for (let tries = 0; k < n && tries < n * 3; tries++) {
    let x, z;
    if (tries % 4 === 3) { const a = rnd() * TAU, r = 30 + rnd() * 70; x = Math.cos(a) * r; z = Math.sin(a) * r; } // Talboden
    else { let pick = rnd() * area, q = spots[0]; for (const s of spots) { pick -= s.r * s.r; if (pick <= 0) { q = s; break; } } const a = rnd() * TAU, r = Math.sqrt(rnd()) * (q.r - .5); x = q.x + Math.cos(a) * r; z = q.z + Math.sin(a) * r; }
    const y = floorAt(x, z, 3);
    if (y < -20 || Math.abs(heightAt(x + 1, z) - heightAt(x - 1, z)) > .9 || (Math.abs(x) < 2.6 && z > -17 && z < 20) || nearBridge(x, z, 2.6) || onPath(x, z) || (lake && Math.hypot(x - lake.x, z - lake.z) < lake.r + .3) || solids.some(s => !s.r && s.y > y + .1 && Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < s.d / 2)) continue;
    const s = .7 + rnd() * .7; dummy.position.set(x, y - .02, z); dummy.rotation.set(0, rnd() * TAU, 0); dummy.scale.set(s, s * (.4 + rnd() * .35), s); dummy.updateMatrix(); inst.setMatrixAt(k++, dummy.matrix);
  }
  inst.count = k; inst.instanceMatrix.needsUpdate = true; world.add(inst); grassCount = k;
}
let grassCount = 0;
// Steinwege mit erhöhten Randsteinen (nur Aussehen): Kurven durch Wegpunkte, dem Boden angeschmiegt. Alle Wege einer Welt
// teilen sich zwei Geometrien (Pflaster, Randsteine), also zwei Draw Calls. pathPts merkt sich die Mittellinie (Gras bleibt frei).
let pathList = [], pathPts = [], cobbleTex = null;
function stonePath(pts, w = 2.6) { if (pts.length > 1) pathList.push({pts, w}); }
function cobbleTexture() {
  if (cobbleTex !== null) return cobbleTex;
  let seed = 31; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  cobbleTex = canvasTexture(128, 128, (x, w, h) => {
    x.fillStyle = 'rgb(150,138,118)'; x.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
      const bw = 30, bh = 16, px = col * 32 + (row % 2) * 16 + rnd() * 3, py = row * 16 + rnd() * 2, v = 196 + rnd() * 44 | 0;
      x.fillStyle = `rgb(${v},${v - 10 | 0},${v - 30 | 0})`; x.beginPath(); x.roundRect ? x.roundRect(px + 1.5, py + 1.5, bw - 3, bh - 3, 5) : x.rect?.(px + 1.5, py + 1.5, bw - 3, bh - 3); x.fill?.();
      x.fillStyle = 'rgba(255,250,235,.25)'; x.fillRect(px + 4, py + 3, bw - 12, 3);
    }
  });
  if (cobbleTex) { cobbleTex.wrapS = cobbleTex.wrapT = T.RepeatWrapping; cobbleTex.anisotropy = 4; shared.add(cobbleTex); }
  return cobbleTex;
}
function buildPaths() {
  pathPts = []; if (!pathList.length) return;
  const P = [], U = [], I = [], C = [], CI = [], lift = .05, curbW = .32, curbH = .16;
  for (const {pts, w} of pathList) {
    const curve = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z))), len = curve.getLength(), n = Math.max(2, Math.ceil(len / .6));
    const base = P.length / 3, cbase = C.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = curve.getPointAt(t), d = curve.getTangentAt(t), nx = -d.z, nz = d.x, hw = w / 2;
      pathPts.push({x: p.x, z: p.z, r: hw + curbW});
      for (const s of [-1, 1]) { const x = p.x + nx * hw * s, z = p.z + nz * hw * s; P.push(x, floorAt(x, z, .6) + lift, z); U.push(s < 0 ? 0 : w / 2.2, t * len / 2.2); }
      for (const s of [-1, 1]) for (const [o, hgt] of [[0, 0], [0, curbH], [curbW, curbH], [curbW, 0]]) {
        const x = p.x + nx * (hw + o) * s, z = p.z + nz * (hw + o) * s; C.push(x, floorAt(x, z, .6) + lift + hgt - (hgt ? 0 : .08), z);
      }
      if (i) {
        const a = base + (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) { const c0 = cbase + (i - 1) * 8 + s * 4 + k, c1 = c0 + 8; s ? CI.push(c0, c0 + 1, c1, c1, c0 + 1, c1 + 1) : CI.push(c0, c1, c0 + 1, c0 + 1, c1, c1 + 1); }
      }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const tex = cobbleTexture(), pm = own(new T.MeshStandardMaterial({color: linearColor('#e4d6b8'), roughness: .9, ...(tex ? {map: tex} : {}), polygonOffset: true, polygonOffsetFactor: -2}));
  const m = new T.Mesh(g, pm); m.receiveShadow = true; world.add(m);
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(C, 3)); cg.setIndex(CI); cg.computeVertexNormals();
  const cm = new T.Mesh(cg, own(new T.MeshStandardMaterial({color: linearColor('#b39f80'), roughness: .85, side: T.DoubleSide}))); cm.receiveShadow = true; cm.castShadow = true; world.add(cm);
}
const onPath = (x, z, m = .3) => pathPts.some(p => Math.abs(p.x - x) < p.r + m && Math.abs(p.z - z) < p.r + m && Math.hypot(p.x - x, p.z - z) < p.r + m);
// Talteile: Höhe und Breite in Metern (aus den Maßen der Modelle).
const VALLEY_PART = {trees_A: [4.5, 6], trees_B: [4.2, 6.5], tree_A: [6, 2.9], tree_B: [5.5, 3.2], rock_A: [.5, 2.2], rock_C: [1.1, 2],
  pine1: [7.4, 4.1], pine2: [9.4, 4.45], birch1: [7, 4.45], birch3: [7.6, 4.8], creepy_tree1: [5.5, 2.8], garden_tree_green: [5.4, 4.1], garden_tree_yellow: [5.4, 4.1], garden_tree_pink: [5.4, 4.1],
  ancient_tree_yellow_1: [6, 6.9], ancient_tree_pink_1: [6, 6.9], rock_big_1: [4.5, 3.7], rock_big_2: [4.6, 3.8], rock_big_3: [6, 4.7], rock_medium_1: [2.2, 1.8], column_1: [5.7, 2.2]};

// ───────── Himmelsinseln, Truhen, Schwung-Ringe ─────────
// Drei kleine Inseln pro Welt weit draußen: Aufwind nehmen, hinausfliegen, landen. Jede trägt eine Himmelstruhe, einen Rastpunkt und eine Ringstraße.
const SKY = [{x: 30, z: -46, r: 6, y: 7, from: [21, 2]}, {x: -32, z: -44, r: 6, y: 9, from: [-21, -5]}, {x: 6, z: 50, r: 6.5, y: 8, from: [21, 2]}];
function buildSky(index) {
  const cfg = levels[index];
  SKY.forEach((sk, id) => {
    island(sk.x, sk.z, sk.r, sk.y);
    tree(sk.x - sk.r * .55, sk.z + sk.r * .3, .7); tree(sk.x + sk.r * .5, sk.z - sk.r * .5, .55);
    const opened = save.chests[index].includes(id), g = new T.Group(); g.position.set(sk.x, sk.y, sk.z); world.add(g);
    mesh('box', '#8a5a34', 0, .45, 0, 1.3, .9, .9, g); const lid = mesh('cylinder', '#e9c46a', 0, .95, 0, .46, 1.3, .46, g); lid.rotation.z = Math.PI / 2; lid.scale.set(.46, 1.3, .46);
    const gem = mesh('gem', '#fff0a6', 0, 2.1, 0, .3, .45, .3, g, true); gem.visible = !opened;
    const halo = ring(sk.x, sk.y + 1.7, sk.z, 1.1, '#ffe9a8'); halo.visible = !opened;
    chests.push({id, x: sk.x, y: sk.y, z: sk.z, g, gem, halo, opened});
    // Ringstraße vom Aufwind zur Insel: Durchfliegen gibt kurz Schwung und füllt die Flügelkraft.
    const [ux, uz] = sk.from, uy = 13;
    for (let k = 1; k <= 3; k++) {
      const t = .12 + k * .24, x = ux + (sk.x - ux) * t, z = uz + (sk.z - uz) * t, y = uy + (sk.y + 4 - uy) * t;
      const m = ring(x, y, z, 1.9, '#7fe9ff'); m.material = own(new T.MeshBasicMaterial({color: 0x7fe9ff, toneMapped: false})); m.rotation.y = Math.atan2(sk.x - ux, sk.z - uz);
      boostRings.push({x, y, z, m, cd: 0});
    }
  });
}
function chestPickup() {
  for (const c of chests) if (!c.opened && Math.hypot(state.x - c.x, state.z - c.z) < 1.9 && Math.abs(state.y - c.y) < 2.4) {
    c.opened = true; c.gem.visible = false; c.halo.visible = false; save.chests[save.level].push(c.id);
    const before = totalChests() - 1, up = story.chestUpgrades.find(u => before < u.chests && totalChests() >= u.chests);
    state.hp = maxHp(); state.stamina = maxStamina(); sfx.story(); spark(c.x, c.y + 1.5, c.z, '#ffe9a8', 36);
    toast(up ? 'Neue Fähigkeit · ' + up.text : `Himmelstruhe ${save.chests[save.level].length} / 3 · Lebensenergie und Flügelkraft aufgefüllt`);
    persist(); updateHUD();
  }
  for (const r of boostRings) {
    if (r.cd > 0) { r.cd -= TICK; r.m.visible = r.cd <= 0; continue; }
    if (Math.hypot(state.x - r.x, state.z - r.z) < 2.4 && Math.abs(state.y + 1 - r.y) < 2.6) { r.cd = 7; r.m.visible = false; state.boost = 2.4; state.stamina = maxStamina(); state.flight = true; state.vy = Math.max(state.vy, 1.5); sfx.right(); spark(r.x, r.y, r.z, '#bff6ff', 18); }
  }
}

// ───────── Drachenkunst: Ansturm, Schatzkörbe, Lichtfalter, Funkel ─────────
// Schatzkörbe stehen in jeder Welt auf festem Boden; Rammstoß, Ansturm oder Feueratem zerbrechen sie. Sie werden nicht gespeichert
// und stehen beim nächsten Besuch wieder. Aus Körben und besiegten Gegnern steigt ein Lichtfalter: Fangen heilt ein Herz.
// Funkel, das Glühwürmchen, begleitet Aeru, zeigt mit seiner Farbe die Lebensenergie und holt Splitter in der Nähe heran.
const CRATE_SPOTS = [[9, 2], [-9, 3], [-16, 10], [16, -12], [-6, -15]];
const FUNKEL_REACH = 2.4, CHARGE_SPEED = 12.5, CHARGE_TIME = 3;
let crates = [], gemCombo = 0, lastGemAt = -9;
const crateSpotFree = (x, z) => !CRATE_SPOTS.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 3.2);
function buildCrates(index) {
  const cfg = levels[index];
  for (const [x, z] of CRATE_SPOTS) {
    const y = floorAt(x, z, 30);
    // Nur auf ebenem Boden und mit Abstand zu Splittern, Laternen, Figuren, Teichen und Portalen.
    if (y < -1 || [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([a, b]) => floorAt(x + a * 1.4, z + b * 1.4, y + .3) !== y)) continue;
    if (gems.some(g => Math.hypot(g.x - x, g.z - z) < 2) || torches.some(t => Math.hypot(t.x - x, t.z - z) < 3) || items.some(i => Math.hypot(i.x - x, i.z - z) < 2.5)
      || [...npcs.values()].some(n => Math.hypot(n.x - x, n.z - z) < 3) || (cfg.pond && Math.hypot(cfg.pond[0] - x, cfg.pond[1] - z) < 4.5) || GAME_PORTALS.some(p => Math.hypot(p.x - x, p.z - z) < 5)
      || treeColliders.some(t => Math.hypot(t.x - x, t.z - z) < t.crown + 1.4)) continue;
    addCrate(x, y, z);
  }
}
// Eisentruhen (steel) öffnet nur ein Kopfstoß von oben – Rammen und Feuer prallen ab.
function addCrate(x, y, z, jewel = null, steel = false) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = x * .37; world.add(g);
  const body = steel ? '#5d6672' : '#a8763f', band = steel ? '#d2a94c' : '#e6c278';
  mesh('box', body, 0, .5, 0, 1.1, 1, 1.1, g); mesh('box', band, 0, .5, 0, 1.18, .16, 1.18, g); mesh('box', band, 0, .5, 0, .16, 1.04, 1.18, g);
  if (steel) mesh('box', band, 0, 1.02, 0, .5, .08, .5, g);
  const col = {x, z, trunk: .7, trunkTop: y + 1.05, crown: 1.1, cy: -100, ch: 0, rock: true, crate: true};
  treeColliders.push(col); crates.push({x, y, z, g, col, broken: false, jewel, steel});
}
function breakCrate(c) {
  c.broken = true; c.g.visible = false; c.col.crown = 0; c.col.trunkTop = -100;
  spark(c.x, c.y + .6, c.z, '#e6c278', 16); spark(c.x, c.y + .6, c.z, '#a8763f', 10); sfx.crate(); rumble(70, .35); juice(.03, .12);
  spawnFalter(c.x, c.y + 1, c.z);
  if (c.jewel && !c.jewel.got) { c.jewel.hidden = false; c.jewel.y = c.y + 1.4; }
  if (!breakCrate.told) { breakCrate.told = true; toast('Schatzkorb zerbrochen · Fang den Lichtfalter, er heilt ein Herz'); }
}
function crateHits(hit, bash = false) {
  for (const c of crates) if (!c.broken && hit(c)) {
    if (!c.steel || bash) breakCrate(c);
    else if (time - (crateHits.clang || -9) > 2) { crateHits.clang = time; sfx.hit(); spark(c.x, c.y + .8, c.z, '#d2a94c', 6); toast('Eisentruhe · zu hart · Spring darauf und drück ' + actionKey('ramm') + ': Kopfstoß'); }
  }
}
// Lichtfalter: kleiner Pool, außerhalb der Welt angelegt (überlebt den Weltwechsel ohne Neuaufbau).
const falterMat = new T.MeshBasicMaterial({color: 0xfff2a8, side: T.DoubleSide, toneMapped: false});
const falterPool = Array.from({length: 6}, () => { const g = new T.Group(); for (const s of [-1, 1]) { const w = new T.Mesh(geos.disc, falterMat); w.scale.set(.28, .2, 1); w.position.x = s * .15; w.rotation.y = s * .4; g.add(w); } g.visible = false; scene.add(g); return {g, x: 0, y: 0, z: 0, life: 0, seed: 0}; });
function spawnFalter(x, y, z) {
  const f = falterPool.find(p => p.life <= 0) || falterPool.reduce((a, b) => a.life < b.life ? a : b);
  Object.assign(f, {x, y, z, life: 12, seed: Math.random() * 9}); f.g.visible = true; f.g.position.set(x, y, z); sfx.flutter();
}
function updateFalter(dt) {
  for (const f of falterPool) {
    if (f.life <= 0) continue;
    f.life -= dt;
    const dx = f.x - state.x, dz = f.z - state.z, d = Math.hypot(dx, dz) || 1, near = d < 4 ? (4 - d) * .5 : 0;
    // Flattert umher und weicht Aeru leicht aus – fangen bleibt leicht, weil Funkel ihn in Reichweite heranholt.
    f.x += (Math.sin(time * 1.3 + f.seed) * .9 + dx / d * near) * dt; f.z += (Math.cos(time * 1.1 + f.seed) * .9 + dz / d * near) * dt;
    const ground = floorAt(f.x, f.z, f.y + 1); if (ground < -50) { f.x -= dx / d * near * dt * 2; f.z -= dz / d * near * dt * 2; }
    f.y = f.life < 1 ? f.y + dt * 4 : approach(f.y, (ground > -50 ? ground : f.y - 1.3) + 1.3 + Math.sin(time * 2 + f.seed) * .3, 2, dt);
    if (Math.hypot(f.x - state.x, f.z - state.z) < FUNKEL_REACH && Math.abs(f.y - state.y - .9) < 2.4) {
      f.life = 0; f.g.visible = false; spark(f.x, f.y, f.z, '#fff2a8', 10);
      if (state.hp < maxHp()) { state.hp++; toast('Lichtfalter · ein Herz zurück'); } else { state.stamina = maxStamina(); }
      sfx.falter(); updateHUD(); continue;
    }
    if (f.life <= 0) { f.g.visible = false; continue; }
    f.g.position.set(f.x, f.y, f.z); f.g.rotation.y = time * .8 + f.seed;
    const flap = Math.sin(time * 18 + f.seed) * .9; f.g.children[0].rotation.y = -.4 - flap; f.g.children[1].rotation.y = .4 + flap;
  }
}
function clearFalter() { for (const f of falterPool) { f.life = 0; f.g.visible = false; } }
// Funkel: ein Leuchtpunkt hinter Aerus Schulter. Gold = gesund, Blau = angeschlagen, Rot und blinkend = nur noch ein Herz.
const funkel = new T.Mesh(geos.ball, new T.MeshBasicMaterial({color: 0xffe27a, toneMapped: false})); funkel.scale.setScalar(.22); scene.add(funkel);
const funkelPos = new T.Vector3();
function funkelColor() { const r = state.hp / maxHp(); return r > .6 ? 0xffe27a : r > .3 ? 0x8fdcff : 0xff8f8f; }
function updateFunkel(dt) {
  if (!state) return;
  const side = Math.sin(state.yaw + 1.2), back = Math.cos(state.yaw + 1.2);
  funkelPos.x = approach(funkelPos.x, state.x + side * .9, 6, dt); funkelPos.z = approach(funkelPos.z, state.z + back * .9, 6, dt);
  funkelPos.y = approach(funkelPos.y, state.y + 2.1 + Math.sin(time * 3) * .15, 6, dt);
  funkel.position.copy(funkelPos); funkel.material.color.setHex(funkelColor());
  funkel.visible = mode !== 'title' && (state.hp > 1 || Math.floor(time * 6) % 2 === 0);
}

// ───────── Weite Welten: vier Gebiete je Welt, Edelsteine, Kristalldrachen, Eierdieb, Weltentore ─────────
// Jede Welt wächst um vier große Gebiete (Nord, Ost, West, Süd), zu Fuß über Brücken erreichbar. Wie in klassischen Drachen-Plattformern
// liegen dort Edelsteine mit Farbwerten, Schatzkörbe mit Edelsteinen, eingefrorene Kristalldrachen und ein Eierdieb. Die Weltentore im
// Nord- und Südgebiet führen ohne Menü direkt in die nächste bzw. vorige Welt (die nächste erst, wenn der Leuchtkern dieser Welt leuchtet).
const JEWEL = {rot: {v: 1, c: '#ff5f6d'}, gruen: {v: 2, c: '#5fe08a'}, blau: {v: 5, c: '#5fa8ff'}, gold: {v: 10, c: '#ffd34f'}, lila: {v: 25, c: '#c57bff'}};
const JEWEL_KINDS = Object.keys(JEWEL), JEWEL_MAX = 200;
const REGION_DEFS = [{id: 'n', name: 'Nordgebiet', x: 0, z: -76, r: 20, axis: 'z', at: 0, side: -1},
  {id: 'o', name: 'Ostgebiet', x: 70, z: -14, r: 19, axis: 'x', at: -14, side: 1},
  {id: 'w', name: 'Westgebiet', x: -70, z: -16, r: 19, axis: 'x', at: -16, side: -1},
  {id: 's', name: 'Südgebiet', x: -22, z: 74, r: 20, axis: 'z', at: -14, side: 1}];
// Eigener Grundriss je Welt: content.js `land.regions` verschiebt und skaliert die Gebiete ({x, z, r, at}); die Tore wandern mit.
const layoutOf = index => REGION_DEFS.map(d => ({...d, ...(levels[index].land?.regions?.[d.id] || {})}));
function gatesOf(index) {
  const [n, , , s] = layoutOf(index), k = s.r / 20;
  return {next: {x: n.x, z: n.z - (n.r - 5)}, prev: {x: s.x, z: s.z + (s.r - 5)}, home: {x: s.x - 14 * k, z: s.z - 4 * k}, arrive: {x: s.x - 9.2 * k, y: 0, z: s.z - 2.6 * k}};
}
let GATE_NEXT = {x: 0, z: -91}, GATE_PREV = {x: -22, z: 89}, HOME_GATE = {x: -36, z: 70}, HOME_ARRIVE = {x: -31.2, y: 0, z: 71.4};
// See am Ostgebiet (Schwimmen) und Rankenwand am Westgebiet (Klettern) – in jeder Welt.
let lake = null, climbWall = null, trial = null;
const TRIAL_TIME = 60;
const waterMat = new T.MeshStandardMaterial({color: linearColor('#4fb6d6'), emissive: linearColor('#1f6f8f'), emissiveIntensity: .25, roughness: .12, transparent: true, opacity: .74});
// Heimathain: die Heimatwelt (in Welt 1, östlich über eine eigene Brücke) mit einem Levelportal je Welt. In jeder anderen Welt führt das Heimtor im Südgebiet zurück.
const HUB = {x: 70, z: 36, r: 22, at: 20};
const hubAngle = i => (-30 + (i - 1) * 36) * Math.PI / 180;
const hubPortal = (i, rr = 14) => ({x: HUB.x + Math.cos(hubAngle(i)) * rr, z: HUB.z + Math.sin(hubAngle(i)) * rr});
const reserved = (x, z, m) => [GATE_NEXT, GATE_PREV, HOME_GATE].some(g => Math.hypot(g.x - x, g.z - z) < m);
// Kristalldrachen: vier je Welt, eigene Namen und Worte (Reihenfolge Nord, Ost, West, Süd).
const RESCUE = [
  [['Ilvar', 'Die Stille hat uns in Kristall gesperrt. Dein Wind hat den Bann gebrochen – flieg weiter, kleiner Bruder.'], ['Mora', 'Ich habe die Wiesen bewacht, bis alles still wurde. Danke, Aeru. Die Körbe hier verstecken Edelsteine.'], ['Tesk', 'Ein Dieb mit einem Ei lief vorbei. Halte die Rammtaste, dann holst du ihn ein!'], ['Nunah', 'Hinter mir öffnet sich das Weltentor, sobald dein Leuchtkern brennt.']],
  [['Bernhal', 'Das Harz hat mich festgehalten wie eine Fliege. Frei! Danke dir.'], ['Sola', 'Die Glocken des Hains singen wieder, wenn du alle Laternen weckst.'], ['Quirin', 'Lila Edelsteine sind selten – sie liegen meist ganz oben.'], ['Elda', 'Ruh dich hier aus. Ich habe einen Rastpunkt für dich bewacht.']],
  [['Asterion', 'Die Sterne haben mich vergessen. Du nicht. Danke.'], ['Vey', 'Funkel leuchtet blau? Dann such Lichtfalter, bevor du weiterkämpfst.'], ['Orrin', 'Vesper hat die Sternenwarte geplündert. Hol dir zurück, was glänzt.'], ['Kaali', 'Gleite von hohen Stufen, dann trägt dich der Wind weiter.']],
  [['Nimbra', 'Die Wolkenriffe sind weit. Folge den roten Edelsteinen über die Brücken.'], ['Faro', 'Ich hörte das Ei weinen. Der Dieb ist schnell – sei schneller.'], ['Sedi', 'Hier oben ist der Wind am stärksten. Danke für die Freiheit.'], ['Tomo', 'Jeder Korb hat einen Schatz. Zerbrich sie alle!']],
  [['Lysa', 'Mein Echo war das Einzige, was blieb. Jetzt habe ich wieder eine Stimme.'], ['Grav', 'Schatten weichen dir aus. Warte, bis sie springen, dann triff sie.'], ['Ithe', 'Die Klamm ist tief. Bleib auf den Brücken, die Kante hält dich.'], ['Run', 'Die Wahrheit klingt wie Kristall. Danke, Aeru.']],
  [['Aurel', 'Der letzte Morgen wartet auf dich. Ich spüre ihn schon.'], ['Ninive', 'Die Ruinen erinnern sich an Drachenflügel. Lass sie wieder rauschen.'], ['Bram', 'Viele Gegner hier – ein Ansturm räumt den Weg frei.'], ['Selu', 'Leuchte, kleiner Drache. Die Stille fürchtet dein Licht.']],
  [['Nachtwind', 'Im Nachtgarten blühen Samen, die nicht hierher gehören. Danke für die Rettung.'], ['Mirr', 'Motten fallen schon beim ersten Feuerstoß.'], ['Daal', 'Aus den Warnkreisen der Wurzeln musst du heraus, sonst trifft es dich.'], ['Veyla', 'Du hast uns alle gefunden? Dann ist der Himmel wieder ganz.']]];
let regions = [], jewels = [], dragonStatues = [], thief = null, worldGates = [], gateTold = 0, jewelBatches = [], hub = null, elderTold = false;
const regionSave = (key, index = save.level) => (save[key] ||= Array.from({length: LEVEL_COUNT}, () => []))[index] ||= [];
const jewelValue = (index = save.level) => jewels.length && index === save.level ? jewels.filter(j => j.got).reduce((n, j) => n + j.v, 0) : 0;
const jewelTotal = () => jewels.reduce((n, j) => n + j.v, 0);
// Brückenbereich samt 7 m Zugang auf dem Hauptland (dort stehen keine Bäume oder Felsen im Weg).
const nearBridge = (x, z, m = 3) => [...regions, hub].some(rg => { if (!rg) return false; if (!rg.bridge) return false; const a = rg.bridge.a - rg.side * 7, b = rg.bridge.b; return rg.axis === 'x' ? Math.abs(z - rg.at) < m && (x - a) * (x - b) <= 0 : Math.abs(x - rg.at) < m && (z - a) * (z - b) <= 0; });
// Statue: ein Drachenkörper als einzige Geometrie (ein Draw Call je Statue), einmal gebaut und geteilt.
let statueGeo = null;
const crystalMat = new T.MeshStandardMaterial({color: linearColor('#c6ecff'), emissive: linearColor('#4f9fd6'), emissiveIntensity: .45, roughness: .15, metalness: .1, flatShading: true, transparent: true, opacity: .82});
const freedMat = new T.MeshStandardMaterial({color: linearColor('#ffd98a'), emissive: linearColor('#d7923e'), emissiveIntensity: .35, roughness: .5, flatShading: true});
function mergedGeometry(group) {
  group.updateMatrixWorld(true); const pos = [], nor = [];
  group.traverse(o => { if (!o.isMesh) return; let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.dispose(); });
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); shared.add(out); return out;
}
function statueGeometry() { if (!statueGeo) { const d = dragon('#ffffff', '#ffffff', 1.25); statueGeo = mergedGeometry(d); } return statueGeo; }
function buildRegions(index) {
  const cfg = levels[index], R = cfg.mainRadius || 27;
  regions = []; jewels = []; dragonStatues = []; thief = null; worldGates = []; hub = null; lake = null; climbWall = null; trial = null; const spawned = [];
  let seed = 9187 + index * 71; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const got = regionSave('jewels', index), freed = regionSave('dragons', index), egg = regionSave('eggs', index);
  const addJewel = (kind, x, z, y = 0, hidden = false) => { const id = jewels.length; jewels.push({id, kind, v: JEWEL[kind].v, x, y: y + 1, z, got: got.includes(id), hidden}); return jewels[id]; };
  ({next: GATE_NEXT, prev: GATE_PREV, home: HOME_GATE, arrive: HOME_ARRIVE} = gatesOf(index));
  for (const def of layoutOf(index)) {
    const rg = {...def}; regions.push(rg);
    island(rg.x, rg.z, rg.r, 0);
    // Brücke vom Hauptland zum Gebiet (achsparallel, Oberkante auf Bodenhöhe, je 1,5 m Überlappung)
    const off = rg.axis === 'x' ? rg.at : rg.at, start = Math.sqrt(R * R - off * off) - 1.5, endIn = (rg.axis === 'x' ? Math.abs(rg.x) : Math.abs(rg.z)) - Math.sqrt(rg.r * rg.r - (rg.axis === 'x' ? rg.z - rg.at : rg.x - rg.at) ** 2) + 1.5;
    const a = rg.side * start, b = rg.side * endIn, mid = (a + b) / 2, len = Math.abs(b - a);
    if (rg.axis === 'x') { platform(mid, rg.at, len, 4, 0); ridge(a, rg.at, b, rg.at); } else { platform(rg.at, mid, 4, len, 0); ridge(rg.at, a, rg.at, b); }
    rg.bridge = {a, b};
    for (let t = 3; t < len - 2; t += 4) { const p = a + rg.side * t; rg.axis === 'x' ? addJewel('rot', p, rg.at) : addJewel('rot', rg.at, p); }
    // Rastpunkt am Gebietsrand
    const ex = rg.axis === 'x' ? b - rg.side * 3 : rg.at, ez = rg.axis === 'x' ? rg.at : b - rg.side * 3;
    // Stufenturm: Gold oben, im Norden zusätzlich Lila
    const tx = rg.x + (rg.axis === 'x' ? rg.side * 9 : 8), tz = rg.z + (rg.axis === 'x' ? -8 : rg.side * 6);
    platform(tx, tz, 5, 5, 1.1); platform(tx + 2.5, tz - 2.5, 3.4, 3.4, 2.2); addJewel('gold', tx + 2.5, tz - 2.5, 2.2);
    if (rg.id === 'n') { platform(tx + 5, tz - 5, 3, 3, 3.3); addJewel('lila', tx + 5, tz - 5, 3.3); }
    // Grüne Ringe und blaue Edelsteine im Gebiet
    const place = (kind, ang, rr) => { let x = rg.x + Math.cos(ang) * rr, z = rg.z + Math.sin(ang) * rr; if (reserved(x, z, 4.5)) { x = rg.x + Math.cos(ang + Math.PI) * rr; z = rg.z + Math.sin(ang + Math.PI) * rr; } addJewel(kind, x, z); };
    for (let i = 0; i < 6; i++) place('gruen', i / 6 * TAU + rand(), rg.r * .55);
    for (let i = 0; i < 2; i++) place('blau', rand() * TAU, rg.r * .3);
    // Kristalldrache gegenüber der Brücke
    const di = regions.length - 1, dx = rg.axis === 'x' ? rg.x + rg.side * rg.r * .45 : rg.x - 7, dz = rg.axis === 'x' ? rg.z + 7 : rg.z + rg.side * rg.r * .4;
    const st = new T.Mesh(statueGeometry(), freed.includes(di) ? freedMat : crystalMat); st.position.set(dx, 0, dz); st.rotation.y = Math.atan2(rg.x - dx, rg.z - dz) + Math.PI; st.castShadow = true; world.add(st);
    mesh('cylinder', cfg.accent, dx, .15, dz, 1.6, .3, 1.6);
    treeColliders.push({x: dx, z: dz, trunk: .9, trunkTop: 2.2, crown: 1.3, cy: -100, ch: 0, rock: true, statue: true});
    const [name, text] = RESCUE[index][di];
    dragonStatues.push({id: di, x: dx, z: dz, m: st, freed: freed.includes(di), name, text});
    // Burgturm am Gebietsrand (frei von Brücke, Weg, Statue, Stufenturm, Toren und Edelsteinen)
    const away = Math.atan2(rg.z - ez, rg.x - ex), tw = index % 2 ? 'red' : 'blue';
    for (const off of [.9, -.9, 1.5, -1.5, 2.2, -2.2, 2.8, -2.8, .4, -.4]) {
      const a = away + off, x = rg.x + Math.cos(a) * rg.r * .74, z = rg.z + Math.sin(a) * rg.r * .74;
      if (nearBridge(x, z, 6) || Math.hypot(x - dx, z - dz) < 6 || Math.hypot(x - tx - 1, z - tz + 1) < 7 || reserved(x, z, 8) || jewels.some(j => Math.hypot(j.x - x, j.z - z) < 4)) continue;
      prop((di % 2 ? 'towerB_' : 'towerA_') + tw, x, z, 10, a + Math.PI / 2, 2.3); rg.keep = {x, z}; break;
    }
    // Burgmauer: ein Bogen am Gebietsrand gegenüber der Brücke, offen an Toren, Turm, Statue, See und Rankenwand; Ecktürme mit Fahne.
    { const RW = rg.r - .9, away0 = Math.atan2(rg.z - ez, rg.x - ex), step = 6 / RW, tw2 = index % 2 ? 'red' : 'blue', ends = [];
      const lakeAt = {x: rg.x + rg.r + 5, z: rg.z}, cliffAt = {x: rg.x - rg.r - 1, z: rg.z}; let run = null;
      for (let a = away0 - 1.3; a <= away0 + 1.3 + 1e-6; a += step) {
        const x = rg.x + Math.cos(a) * RW, z = rg.z + Math.sin(a) * RW;
        const free = !(reserved(x, z, 6.5) || rg.keep && Math.hypot(x - rg.keep.x, z - rg.keep.z) < 6 || Math.hypot(x - dx, z - dz) < 4.5 || (di === 1 && Math.hypot(x - lakeAt.x, z - lakeAt.z) < 12) || (di === 2 && Math.hypot(x - cliffAt.x, z - cliffAt.z) < 7.5) || jewels.some(j => Math.hypot(j.x - x, j.z - z) < 2.5) || nearBridge(x, z, 5));
        if (!free) { if (run) ends.push(run.a1); run = null; continue; }
        prop('wall', x, z, 3.3, -a - Math.PI / 2);
        for (const k of [-2, 0, 2]) treeColliders.push({x: x - Math.sin(a) * k, z: z + Math.cos(a) * k, trunk: 1.05, trunkTop: 3.3, crown: .2, cy: -100, ch: 0, rock: true, prop: 'wall'});
        if (!run) { run = {a0: a}; ends.push(a - step / 2); } run.a1 = a + step / 2;
      }
      if (run) ends.push(run.a1);
      for (const a of ends) { const x = rg.x + Math.cos(a) * RW, z = rg.z + Math.sin(a) * RW; prop('towerA_' + tw2, x, z, 6.5, a, 1.5); prop('flag_' + tw2, x, z, 1.4, a + 1, 0, 6.4); }
    }
    // Steinweg vom Brückenende zur Gebietsmitte und auf dem Hauptland die letzten Meter zur Brücke
    { const bx = rg.axis === 'x' ? b : rg.at, bz = rg.axis === 'x' ? rg.at : b, cx = rg.x + (ex - rg.x) * .25, cz = rg.z + (ez - rg.z) * .25, px = -(cz - ez) * .12, pz = (cx - ex) * .12;
      stonePath([[bx, bz], [ex, ez], [(ex + cx) / 2 + px, (ez + cz) / 2 + pz], [cx, cz]], 2.6);
      const a0 = a - rg.side * 7; stonePath(rg.axis === 'x' ? [[a0, rg.at], [a0 + rg.side * 3.5, rg.at], [a, rg.at]] : [[rg.at, a0], [rg.at, a0 + rg.side * 3.5], [rg.at, a]], 2.6); }
    // Bäume (meiden Brücke, Turm, Statue, Edelsteine)
    for (let i = 0; i < 6; i++) {
      const ang = rand() * TAU, rr = 5 + rand() * (rg.r - 7), x = rg.x + Math.cos(ang) * rr, z = rg.z + Math.sin(ang) * rr;
      // Weg vom Brückenende zur Gebietsmitte bleibt frei.
      const sx = rg.x - ex, sz = rg.z - ez, k = clamp(((x - ex) * sx + (z - ez) * sz) / (sx * sx + sz * sz), 0, 1);
      if (Math.hypot(x - ex - sx * k, z - ez - sz * k) < 3.5 || rg.keep && Math.hypot(x - rg.keep.x, z - rg.keep.z) < 6) continue;
      if (nearBridge(x, z, 5) || Math.hypot(x - tx - 2.5, z - tz + 2.5) < 7 || Math.hypot(x - dx, z - dz) < 5 || Math.hypot(x - ex, z - ez) < 4 || jewels.some(j => Math.hypot(j.x - x, j.z - z) < 3)
        || reserved(x, z, 7)) continue;
      tree(x, z, .7 + rand() * .5);
    }
    // Gegner des Gebiets
    for (let i = 0; i < 2; i++) { const kind = cfg.enemies[(i + di) % cfg.enemies.length], ang = di + i * 2.4, x = rg.x + Math.cos(ang) * rg.r * .5, z = rg.z + Math.sin(ang) * rg.r * .5; const e = makeEnemy(kind, x, z); e.isle = {x: rg.x, z: rg.z, r: rg.r - 2}; spawned.push(e); }
    rg.tower = {x: tx, z: tz}; rg.statue = {x: dx, z: dz}; rg.entry = {x: ex, z: ez};
    // Dichtes Gras (nur Aussehen, ein InstancedMesh je Teil)
    if (useSceneryModels()) for (let i = 0; i < 12; i++) { const ang = i * 2.39996, rr = rg.r * Math.sqrt((i + .5) / 12) * .9; sceneryPlan.push({kind: 'grass', x: rg.x + Math.cos(ang) * rr, z: rg.z + Math.sin(ang) * rr, s: .8 + (i % 4) * .15, yaw: i}); }
  }
  // See: Seegrund 0,9 m unter dem Ufer, Aeru schwimmt mit dem Kopf über Wasser. Ans Ufer steigt er überall von selbst (bis 1 m Stufe).
  {
    const o = regions[1], L = {x: o.x + o.r + 5, z: o.z, r: 8, y: -.9}; lake = L;
    terrain.ba.push({x: L.x, z: L.z, r: L.r, y: L.y}); mesh('cylinder', cfg.grass, L.x, L.y - .6, L.z, L.r, 1.2, L.r);
    const w = mesh('cylinder', '#4fb6d6', L.x, -.16, L.z, L.r - .05, .1, L.r - .05); w.material = waterMat; w.castShadow = false;
    for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3.6; mesh('rock', cfg.rock, L.x + Math.cos(a) * L.r, -.45, L.z + Math.sin(a) * L.r, .9, .7, .9); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; addJewel('gruen', L.x + Math.cos(a) * 4.6, L.z + Math.sin(a) * 4.6, L.y); }
    addJewel('gold', L.x + 1, L.z, L.y);
  }
  // Rankenwand: eine Felsklippe am Westgebiet; wer auf die Ranken zu drückt, klettert hinauf. Oben liegt ein goldener Edelstein.
  {
    const wr = regions[2], C = {x: wr.x - wr.r - 1, z: wr.z, w: 6, d: 8, y: 6};
    mesh('box', cfg.rock, C.x, C.y - 5.5, C.z, C.w, 11, C.d); mesh('box', cfg.grass, C.x, C.y + .015, C.z, C.w + .1, .08, C.d + .1); solids.push({x: C.x, z: C.z, w: C.w, d: C.d, y: C.y, thick: 11});
    const fx = C.x + C.w / 2; mesh('box', '#3f7f37', fx + .06, 2.9, C.z, .1, 5.8, 3.4);
    for (let i = 0; i < 10; i++) mesh('ball', i % 3 ? '#5aa548' : '#8acb5c', fx + .14, .5 + (i * 0.57), C.z + ((i * 7) % 5 - 2) * .6, .5, .45, .5);
    climbWall = {x: fx, z: C.z, nx: 1, nz: 0, half: 1.7, top: C.y};
    addJewel('gold', C.x, C.z, C.y);
  }
  // Flugprüfung: Startring über dem Hauptland. Durchfliegen startet 60 Sekunden für 8 Prüfungsringe und 4 Sturmballons rund um die Welt.
  // Lohn ist ein lila Edelstein (gespeichert wie alle Edelsteine); danach bleibt der Startring grün.
  {
    const pj = addJewel('lila', 0, 0, 0, true), st = {x: -10, y: 10, z: 16};
    const sm = ring(st.x, st.y, st.z, 2.6, '#ffffff'); sm.material = own(new T.MeshBasicMaterial({color: pj.got ? 0x60c4a4 : 0xff9ad0, toneMapped: false}));
    const items = [];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU, rr = 46 + Math.sin(a * 3) * 5, x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = 15 + Math.sin(a * 2 + 1) * 4;
      const m = ring(x, y, z, 2.6, '#ffffff'); m.material = own(new T.MeshBasicMaterial({color: 0xff9ad0, toneMapped: false})); m.rotation.y = -a; m.visible = false; items.push({kind: 'ring', x, y, z, m, got: false});
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4 + 1 / 16) * TAU, x = Math.cos(a) * 38, z = Math.sin(a) * 38, y = 17, g = new T.Group(); g.position.set(x, y, z);
      mesh('ball', '#e0574a', 0, .4, 0, 1.2, 1.4, 1.2, g); mesh('ball', '#ffd27a', 0, .4, 0, 1.22, .25, 1.22, g); mesh('box', '#8a5a33', 0, -1.1, 0, .6, .45, .6, g);
      g.visible = false; world.add(g); items.push({kind: 'ballon', x, y, z, m: g, got: false});
    }
    trial = {start: st, sm, items, jewel: pj, t: 0, active: false, shown: -1};
  }
  // Schatzkörbe im Gebiet mit Edelstein darin (erscheint beim Zerbrechen)
  for (const rg of regions) for (let i = 0; i < 3; i++) {
    const ang = i * 2.1 + 1, rr = rg.r * .72, x = rg.x + Math.cos(ang) * rr, z = rg.z + Math.sin(ang) * rr;
    if (nearBridge(x, z, 4) || reserved(x, z, 5) || rg.keep && Math.hypot(x - rg.keep.x, z - rg.keep.z) < 5 || treeColliders.some(t => Math.hypot(t.x - x, t.z - z) < t.crown + 1.4) || jewels.some(j => Math.hypot(j.x - x, j.z - z) < 2)) continue;
    const j = addJewel(i ? 'blau' : 'gruen', x, z, 0, true); addCrate(x, 0, z, j, i === 2);
  }
  // Wächter im Westgebiet: ein großer Gegner (6 Treffer). Besiegt gibt er einen lila Edelstein frei (gespeichert – danach bleibt er fort).
  const wr = regions[2], gj = addJewel('lila', wr.x, wr.z - 3, 0, true);
  if (!gj.got) {
    const kind = cfg.enemies[0], e = makeEnemy(kind, wr.x, wr.z - 3);
    Object.assign(e, {guard: gj, size: 2.2, hp: 6, isle: {x: wr.x, z: wr.z, r: wr.r - 3}, def: {...e.def, hp: 6, notice: 13, windup: e.def.windup + .25, dash: e.def.dash + 2, label: 'Wächter'}});
    e.g.scale.setScalar(2.2); spawned.push(e);
  }
  // Eierdieb im Ostgebiet
  const o = regions[1];
  if (!egg.length) {
    const g = new T.Group(); mesh('ball', '#6fb04a', 0, .7, 0, .5, .6, .45, g); mesh('ball', '#f4e7c6', 0, 1.35, -.05, .38, .36, .36, g); for (const s of [-1, 1]) mesh('cone', '#6fb04a', s * .3, 1.75, 0, .12, .45, .12, g).rotation.z = s * -.6;
    const e = mesh('ball', '#fff4dc', 0, 1.1, .5, .32, .42, .32, g, true); e.material = mat('#fff1c9', true);
    g.position.set(o.x, 0, o.z); world.add(g); thief = {x: o.x, z: o.z, home: o, g, t: 0, caught: false, fled: 0};
  }
  // Heimathain mit Levelportalen (nur in Welt 1)
  if (index === 0) {
    const H = HUB, start = Math.sqrt(R * R - H.at * H.at) - 1.5, endIn = H.x - Math.sqrt(H.r * H.r - (H.z - H.at) ** 2) + 1.5;
    island(H.x, H.z, H.r, 0); platform((start + endIn) / 2, H.at, endIn - start, 4, 0); ridge(start, H.at, endIn, H.at);
    hub = {...H, id: 'h', axis: 'x', side: 1, bridge: {a: start, b: endIn}, entry: {x: endIn - 3, z: H.at}};
    for (let t = 3; t < endIn - start - 2; t += 4) addJewel('rot', start + t, H.at);
    const plaza = mesh('cylinder', cfg.accent, H.x, .06, H.z, 6, .12, 6); plaza.castShadow = false;
    const st = new T.Mesh(statueGeometry(), freedMat); st.position.set(H.x, .2, H.z); st.scale.setScalar(1.5); st.rotation.y = Math.atan2(H.x - hub.entry.x, H.z - hub.entry.z) + Math.PI; st.castShadow = true; world.add(st);
    treeColliders.push({x: H.x, z: H.z, trunk: 1.3, trunkTop: 3, crown: 1.8, cy: -100, ch: 0, rock: true, statue: true});
    for (let i = 1; i < LEVEL_COUNT; i++) {
      const p = hubPortal(i), open = !!save.cores[i - 1], short = levels[i].name.split(' · ')[1];
      worldGates.push(makeWorldGate({id: 'hub' + i, ...p, rot: Math.atan2(H.x - p.x, H.z - p.z), to: i, need: i - 1, arrive: gatesOf(i).arrive, name: (i + 1) + ' · ' + short, color: open ? levels[i].accent : '#59647b', rim: open ? '#ffe3a4' : '#8b8799'}));
    }
    // Burg des Ältesten im Norden, Türme zwischen den Portalen am Rand
    prop('castle_blue', H.x + 2.6, H.z - 15, 17, 0, 4.4);
    for (let i = 0; i < 5; i++) { const ang = hubAngle(i + 1.5), x = H.x + Math.cos(ang) * 19.3, z = H.z + Math.sin(ang) * 19.3; if (!nearBridge(x, z, 4)) prop(i % 2 ? 'towerB_blue' : 'towerA_blue', x, z, 9, ang, 2.1); }
    for (const [a, h] of [[200, 9], [255, 10]]) { const ang = a * Math.PI / 180, x = H.x + Math.cos(ang) * 19.3, z = H.z + Math.sin(ang) * 19.3; if (!nearBridge(x, z, 5)) prop('towerA_blue', x, z, h, ang, 2.1); }
  }
  // Weltentore
  if (index > 0) worldGates.push(makeWorldGate({id: 'home', ...HOME_GATE, rot: Math.atan2(HOME_ARRIVE.x - HOME_GATE.x, HOME_ARRIVE.z - HOME_GATE.z), to: 0, arrive: {...hubPortal(index, 9.5), y: 0}, name: '⌂ Heimathain', color: '#ffe3a4', rim: '#9ff3d4'}));
  if (index < LEVEL_COUNT - 1) worldGates.push(makeWorldGate({id: 'next', ...GATE_NEXT, to: index + 1, name: '→ ' + levels[index + 1].name.split(' · ')[1], color: '#9ff3d4', rim: '#ffe3a4'}));
  if (index > 0) worldGates.push(makeWorldGate({id: 'prev', ...GATE_PREV, to: index - 1, name: '← ' + levels[index - 1].name.split(' · ')[1], color: '#ffc9a6', rim: '#c7a6ff'}));
  buildJewelMeshes();
  return spawned;
}
function makeWorldGate(p) {
  const {g, disc} = portalGate(p, p.rot ?? Math.atan2(-p.x, -p.z)); return {...p, g, disc};
}
// Edelsteine als InstancedMesh je Farbe (fünf Draw Calls für alle Edelsteine einer Welt).
const jewelM = new T.Matrix4(), jewelQ = new T.Quaternion(), jewelS = new T.Vector3(), jewelP = new T.Vector3(), jewelE = new T.Euler();
function buildJewelMeshes() {
  jewelBatches = [];
  for (const kind of JEWEL_KINDS) {
    const list = jewels.filter(j => j.kind === kind); if (!list.length) continue;
    const m = new T.InstancedMesh(geos.gem, mat(JEWEL[kind].c, true), list.length); m.frustumCulled = false; m.castShadow = false; world.add(m);
    list.forEach((j, i) => { j.batch = m; j.slot = i; }); jewelBatches.push(m);
  }
  updateJewelMeshes();
}
function updateJewelMeshes() {
  for (const j of jewels) {
    if (!j.batch) continue;
    const show = !j.got && !j.hidden, sc = j.kind === 'lila' ? .5 : j.kind === 'gold' ? .42 : .32;
    jewelE.set(0, time * 1.6 + j.id, 0); jewelQ.setFromEuler(jewelE); jewelP.set(j.x, j.y + Math.sin(time * 2 + j.id) * .15, j.z); jewelS.set(show ? sc : 0, show ? sc * 1.6 : 0, show ? sc : 0);
    jewelM.compose(jewelP, jewelQ, jewelS); j.batch.setMatrixAt(j.slot, jewelM);
  }
  for (const m of jewelBatches) m.instanceMatrix.needsUpdate = true;
}
function updateRegions(dt) {
  // Edelsteine: Funkel holt sie heran wie Splitter
  for (const j of jewels) if (!j.got && !j.hidden && Math.hypot(state.x - j.x, state.z - j.z) < FUNKEL_REACH && Math.abs(state.y + .9 - j.y) < 2.2) {
    j.got = true; regionSave('jewels').push(j.id);
    gemCombo = elapsed - lastGemAt < 1.4 ? Math.min(gemCombo + 1, 8) : 0; lastGemAt = elapsed;
    sfx.jewel(j.v, gemCombo); spark(j.x, j.y, j.z, JEWEL[j.kind].c, j.v >= 10 ? 14 : 6);
    if (j.v >= 10) toast((j.kind === 'lila' ? 'Lila Edelstein' : 'Gold-Edelstein') + ` · +${j.v} · Schatz ${jewelValue()} / ${jewelTotal()}`);
    if (jewelValue() === jewelTotal()) { sfx.story(); toast('Alle Edelsteine dieser Welt gefunden ✧'); }
    persist(); updateHUD();
  }
  // Kristalldrachen befreien
  for (const d of dragonStatues) if (!d.freed && Math.hypot(state.x - d.x, state.z - d.z) < 2.6 && state.y < 2.5 && mode === 'play') {
    d.freed = true; d.m.material = freedMat; regionSave('dragons').push(d.id);
    state.checkpoint = {x: d.x + 2.5 * Math.sign(state.x - d.x || 1), y: 0, z: d.z}; save.checkpoint = {level: save.level, ...state.checkpoint};
    spark(d.x, 2, d.z, '#ffe6a6', 30); sfx.story(); rumble(160, .5); persist(); updateHUD();
    const role = 'Kristalldrache · ' + levels[save.level].name.split(' · ')[1];
    openDialog('drache_' + save.level + '_' + d.id, [{name: d.name, role, portrait: '✺', who: 'drache', text: d.text}, {name: d.name, role, portrait: '✺', who: 'drache', text: `Befreit: ${regionSave('dragons').length} von 4 Drachen dieser Welt. Ich bewahre hier deinen Rastpunkt.`}], () => quests.emit({type: 'dragon', level: save.level}));
  }
  // Eierdieb: flieht, sobald Aeru näher kommt; nur der Ansturm ist schnell genug.
  if (thief && !thief.caught) {
    const h = thief.home, d = Math.hypot(state.x - thief.x, state.z - thief.z);
    let vx = 0, vz = 0;
    if (d < 11 && Math.abs(state.y) < 2.5) {
      const ax = (thief.x - state.x) / (d || 1), az = (thief.z - state.z) / (d || 1), cx = thief.x - h.x, cz = thief.z - h.z, cr = Math.hypot(cx, cz) || 1;
      // Weg vom Spieler, am Rand entlang statt hinaus
      vx = ax; vz = az; if (cr > h.r - 5) { const tx = -cz / cr, tz = cx / cr, sgn = Math.sign(tx * ax + tz * az) || 1; vx = tx * sgn - cx / cr * .6; vz = tz * sgn - cz / cr * .6; }
      // Nach 5 s Flucht geht ihm kurz die Puste aus (1,5 s langsamer) – die Gelegenheit für den Ansturm.
      thief.run = (thief.run || 0) + dt; const tired = thief.run % 6.5 > 5, sp = tired ? 5.5 : 9;
      const n = Math.hypot(vx, vz) || 1; vx = vx / n * sp; vz = vz / n * sp;
      if (!thief.fled) { thief.fled = 1; toast('Ein Eierdieb! Halte ' + actionKey('ramm') + ' für den Ansturm und hol ihn ein'); sfx.warn(); }
    } else { vx = (h.x - thief.x) * .3; vz = (h.z - thief.z) * .3; }
    thief.x += vx * dt; thief.z += vz * dt;
    const cx = thief.x - h.x, cz = thief.z - h.z, cr = Math.hypot(cx, cz), lim = h.r - 2.5; if (cr > lim) { thief.x = h.x + cx / cr * lim; thief.z = h.z + cz / cr * lim; }
    thief.t += dt; thief.g.position.set(thief.x, Math.abs(Math.sin(thief.t * 12)) * .25, thief.z); if (Math.hypot(vx, vz) > .5) thief.g.rotation.y = Math.atan2(-vx, -vz);
  }
  // Ormun, der Älteste im Heimathain, erklärt beim ersten Besuch die Levelportale.
  if (hub && !elderTold && mode === 'play' && Math.hypot(state.x - hub.x, state.z - hub.z) < 5.5 && state.y < 2.5) {
    elderTold = true; const role = 'Ältester · Heimathain', open = worldGates.filter(g => g.need != null && save.cores[g.need]).length;
    openDialog('heim_ormun', [{name: 'Ormun', role, portrait: '✺', who: 'drache', text: 'Willkommen im Heimathain, kleiner Bruder. Von hier führt ein Portal in jede Welt, die du befreit hast.'},
      {name: 'Ormun', role, portrait: '✺', who: 'drache', text: `Offen sind ${open} von ${LEVEL_COUNT - 1} Portalen. Jeder Leuchtkern weckt das nächste. Das Heimtor im Süden jeder Welt bringt dich zurück.`},
      {name: 'Ormun', role, portrait: '✺', who: 'drache', text: `Gerettet hast du ${totalDragons()} von ${LEVEL_COUNT * 4} Drachen und ${totalEggs()} von ${LEVEL_COUNT} Eiern. Flieg los!`}], () => {});
  }
  // Weltentore: hineinlaufen genügt
  for (const g of worldGates) if (Math.hypot(state.x - g.x, state.z - g.z) < 2 && state.y < 3 && mode === 'play') {
    const need = g.id === 'next' ? save.level : g.need;
    if (need != null && !save.cores[need]) { if (time > gateTold) { gateTold = time + 4; toast(g.id === 'next' ? 'Das Weltentor erwacht, wenn der Leuchtkern dieser Welt leuchtet' : 'Dieses Portal erwacht, wenn der Leuchtkern von ' + levels[need].name.split(' · ')[1] + ' leuchtet'); sfx.wrong(); } continue; }
    sfx.portal(); retrigger($('fade'), 'on');
    const to = gatesOf(g.to), arrive = g.arrive || (g.id === 'next' ? {x: to.prev.x, y: 0, z: to.prev.z - 5} : {x: to.next.x, y: 0, z: to.next.z + 5});
    travel(g.to, arrive);
    if (g.id === 'home') toast(`Heimathain · Drachen ${totalDragons()} / ${LEVEL_COUNT * 4} · Dracheneier ${totalEggs()} / ${LEVEL_COUNT}`);
    return;
  }
}
function catchThief(hit) {
  if (!thief || thief.caught || !hit(thief)) return;
  thief.caught = true; thief.g.visible = false; regionSave('eggs').push(0); spark(thief.x, 1, thief.z, '#fff1c9', 26); sfx.story(); rumble(200, .6);
  toast('Drachenei zurückgeholt! ' + totalEggs() + ' / ' + LEVEL_COUNT); persist(); updateHUD();
}
const totalEggs = () => (save.eggs || []).reduce((n, a) => n + (a?.length || 0), 0);
const totalDragons = () => (save.dragons || []).reduce((n, a) => n + (a?.length || 0), 0);
const totalJewelsSaved = () => (save.jewels || []).reduce((n, a) => n + (a?.length || 0), 0);

// ───────── Inselbau ─────────
// Inseln am Boden (y ≤ 2) sind Hochflächen im Gelände (Grasplatte oben, Hänge ringsum); hohe Himmelsinseln schweben weiter.
function island(x, z, r, y = 0) { const cfg = levels[save.level];
  // Hochflächen sind Teil des Geländes (dessen Oberfläche liegt hier eben auf y); nur Himmelsinseln bekommen eine eigene Platte.
  if (y <= 2) { terrain.pl.push({x, z, r, y}); return; }
  mesh('cylinder', cfg.grass, x, y - .6, z, r, 1.2, r).material = groundMat(cfg.grass);
  const base = mesh('cone', cfg.rock, x, y - 5.2, z, r * .99, 9, r * .99); base.rotation.z = Math.PI; solids.push({x, z, r, y, thick: 9.7}); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh('rock', cfg.rock, x + Math.cos(a) * r * .7, y - 5.2, z + Math.sin(a) * r * .7, 3, 4, 3); } }
function platform(x, z, w, d, y) { mesh('box', levels[save.level].rock, x, y - .5, z, w, 1, d); mesh('box', levels[save.level].grass, x, y + .015, z, w + .1, .08, d + .1).material = groundMat(levels[save.level].grass); solids.push({x, z, w, d, y, thick: 1}); }
function floorAt(x, z, limit = Infinity) { let y = heightAt(x, z); if (y > limit) y = -100; for (const s of solids) { if (s.y > limit) continue; if (s.r ? Math.hypot(x - s.x, z - s.z) < s.r - .1 : Math.abs(x - s.x) < s.w / 2 + .2 && Math.abs(z - s.z) < s.d / 2 + .2) y = Math.max(y, s.y); } return y; }
function tree(x, z, s = 1) { const cfg = levels[save.level]; fallbackTrees.push({x, z, s}); treeColliders.push({x, z, trunk: .45 * s, trunkTop: 2.6 * s, crown: 2.4 * s, cy: 4.45 * s, ch: 1.7 * s}); if (useSceneryModels()) { sceneryPlan.push({kind: 'tree', x, z, s}); return; } mesh('cone', '#7f7b68', x, 2 * s, z, .4 * s, 4 * s, .4 * s); for (let i = 0; i < 3; i++) mesh('ball', cfg.leaf, x + (i - 1) * .75 * s, (4 + i * .45) * s, z + (i % 2) * .4, 2.5 * s, 1.8 * s, 2 * s); }
function arch(x, z) { const c = levels[save.level].accent; for (const s of [-1, 1]) { mesh('box', c, x + s * 2.5, 2.5, z, .8, 5, .9); mesh('box', c, x + s * 2.5, .3, z, 1.3, .6, 1.4); mesh('box', c, x + s * 2.5, 5, z, 1.25, .4, 1.3); } const r = ring(x, 4.8, z, 2.5, c); r.scale.y = .6; mesh('box', c, x, 6.2, z, 5.5, .4, 1); }
const SLOTS = {keeper: {x: -4, z: 13, y: 0}, side: {x: 12, z: 9, y: 0}, helper: {x: -10, z: -12, y: 0}};
function npcModel(kind, c) {
  const g = new T.Group();
  if (kind === 'dragon') g.add(dragon(c, '#ecd49e', .9));
  else {
    mesh('ball', c, 0, .9, 0, .58, .82, .45, g); mesh('ball', '#ecdfba', 0, 1.8, -.02, .42, .44, .38, g);
    for (const s of [-1, 1]) { mesh('ball', '#243844', s * .15, 1.83, -.36, .055, .08, .04, g); mesh('ball', c, s * .58, 1.05, 0, .19, .43, .2, g); mesh('ball', '#665c57', s * .23, .15, -.03, .2, .2, .28, g); }
    if (kind === 'owl') { for (const s of [-1, 1]) { mesh('ball', '#fff0c4', s * .18, 1.84, -.32, .18, .2, .1, g); mesh('ball', '#203842', s * .18, 1.84, -.41, .075, .09, .025, g); } mesh('cone', '#ecb775', 0, 1.65, -.45, .13, .28, .12, g).rotation.x = -Math.PI / 2; }
    else { mesh('cone', c, 0, 2.32, 0, .68, .8, .65, g); mesh('cylinder', c, 0, 1.98, 0, .7, .1, .65, g); }
    mesh('cone', '#f3d69b', .72, 1.1, 0, .065, 2.2, .065, g); mesh('gem', '#b9f4d1', .72, 2.3, 0, .18, .25, .18, g, true);
  }
  return g;
}
// Figuren erscheinen dort, wo die Geschichte sie gerade braucht, und fliegen bei Ortswechseln sichtbar hinüber.
function syncNpcs(instant = false) {
  for (const [id, def] of Object.entries(story.npcs)) {
    if (!def.kind) continue;
    const place = quests.npcPlacement(id, save.level);
    let n = npcs.get(id);
    if (!place) { if (n) n.g.visible = n.marker.visible = false; if (n) n.present = false; continue; }
    const p = place.slot ? SLOTS[place.slot] : place;
    if (!n) {
      const g = npcModel(def.kind, def.color); world.add(g);
      const marker = new T.Mesh(geos.gem, mat('#ffe4a2', true)); marker.scale.set(.2, .32, .2); world.add(marker);
      n = {id, g, marker, x: p.x, y: p.y || 0, z: p.z, tx: p.x, ty: p.y || 0, tz: p.z, name: def.name, present: true}; npcs.set(id, n); instant = true;
    }
    n.present = true; n.g.visible = true; n.tx = p.x; n.ty = p.y || 0; n.tz = p.z;
    if (instant) { n.x = n.tx; n.y = n.ty; n.z = n.tz; }
  }
}
function npcMarker(id) {
  for (const a of activeSteps()) if (a.step.goal.type === 'talk' && a.step.goal.npc === id) return a.quest.kind === 'main' ? '#ffd56b' : '#9decc8';
  if (story.quests.some(q => q.giver === id && quests.status(q.id) === 'available')) return '#9decc8';
  return null;
}
const activeSteps = () => story.quests.filter(q => save.quests[q.id]?.s === 'active').map(q => ({quest: q, step: q.steps[save.quests[q.id].step], record: save.quests[q.id]}));

function buildLevel(index, titleOnly = false) {
  refreshGlow();
  if (world) scene.remove(world);
  for (const d of disposables) d.dispose(); disposables = [];
  world.traverse(o => { if (o.isMesh && !shared.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose?.(); });
  world = new T.Group(); scene.add(world);
  resetTerrain(0); pathList = []; pathPts = []; sceneryPlan = []; crates = []; clearFalter(); regions = []; jewels = []; jewelBatches = []; dragonStatues = []; thief = null; worldGates = []; chests = []; boostRings = []; gusts = []; updrafts = []; flightRings = []; solids = []; treeColliders = []; gems = []; torches = []; enemies = []; npcs = new Map(); items = []; fallbackTrees = []; clouds = []; checkpoints = []; anchors = []; boss = null; birds = null; pond = null;
  clearEffects(); particlePool.forEach(p => { p.life = 0; p.m.visible = false; });
  clearInput(); accumulator = 0; save.level = index; if (save.__live) save.flags['visit:' + index] = true; resetTerrain(index);
  const cfg = levels[index];
  skyU.top.value.set(cfg.sky); skyU.bottom.value.set(cfg.fog); skyU.dim.value = 0; skyU.sunCol.value.set(cfg.light?.sun || '#fff1d6'); skyU.sunDir.value.copy(sun.position).normalize(); skyU.clouds.value = preset === QUALITY.sparsam ? 0 : 1; applyGrade(index); applyMotes(index); scene.fog = new T.Fog(linearColor(cfg.fog), 85, 215);
  sun.color.set(cfg.light.sun); sun.intensity = cfg.light.sunI * lightScale; hemi.intensity = cfg.light.hemi * lightScale;
  island(0, 0, cfg.mainRadius || 27); island(37, 2, 7, 1); island(-36, -5, 6, 2);
  const regionEnemies = buildRegions(index);
  for (let i = 0; i < 4; i++) platform(0, -11 - i * 2.4, 5.5, 3, .75 * (i + 1)); platform(0, -20, 10, 6, 3);
  for (const [x, z, w, d, y] of cfg.extras) platform(x, z, w, d, y);
  makeUpdraft(21, 2, 0, 12); makeUpdraft(37, 6, 1, 12); makeUpdraft(-21, -5, 0, 12); makeUpdraft(-36, -1.2, 2, 12);
  if (index >= 3) makeUpdraft(0, 5, 0, 13);
  buildSky(index);
  // Bergkulisse rundum (weit draußen, nur zum Ansehen)
  stonePath(Array.from({length: 12}, (_, i) => [Math.sin(i * .6) * 1.4, 21 - i * 2.6]), 2.8); buildPaths();
  buildTerrain(index);
  if (preset !== QUALITY.sparsam) for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU + index * .37, rr = 185 + (i * 37 % 23), h = 75 + (i * 53 % 30); prop(i % 2 ? 'mountain_B' : 'mountain_C', Math.cos(ang) * rr, Math.sin(ang) * rr, h, ang * 3 + i, 0, -48); }
  if (index === 4) { platform(-13, -4, 7, 7, 5); platform(12, -7, 7, 7, 7); makeUpdraft(-13, 1, 0, 14); makeUpdraft(12, -1, 0, 16); for (const [x, z] of [[-13, -4], [12, -7]]) for (let j = 0; j < 5; j++) mesh('gem', cfg.accent, x - 3 + j * 1.5, 1.2, z + 4, .65, 2.8, .65).rotation.z = (j - 2) * .15; }
  if (index === 5) { for (const sign of [-1, 1]) { for (let j = 0; j < 4; j++) platform(sign * (8 + j * 3), -2 - j * 2, 4, 4, .6 + j * .6); makeUpdraft(sign * 16, 2, 0, 14); } }
  (cfg.rings || []).forEach(([x, y, z], id) => { const got = save.rings[index].includes(id); const m = ring(x, y, z, 2.5, '#ffe9a8'); m.material = own(new T.MeshBasicMaterial({color: got ? 0x60c4a4 : 0xffd277, toneMapped: false})); m.rotation.y = id === 1 ? Math.PI / 2 : 0; flightRings.push({x, y, z, id, m, got}); });
  let seed = 5432 + index * 34; const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 38; i++) { const a = rand() * TAU, r = 17 + rand() * 8, x = Math.cos(a) * r, z = Math.sin(a) * r; if (floorAt(x, z) < -.1 || Math.abs(x) < 6 || dist({x, z}, {x: -14, z: -6}) < 4 || dist({x, z}, {x: 14, z: -7}) < 4 || dist({x, z}, {x: 20, z: 12}) < 3.5 || GAME_PORTALS.some(p => dist({x, z}, p) < 5.5) || !crateSpotFree(x, z) || nearBridge(x, z, 4.5)) continue; tree(x, z, .65 + rand() * .6); }
  for (let i = 0; i < 65; i++) { const a = rand() * TAU, r = rand() * 25, x = Math.cos(a) * r, z = Math.sin(a) * r; if (useSceneryModels()) { if (i % 3 === 0 && floorAt(x, z) > -.1) sceneryPlan.push({kind: 'grass', x, z, s: .8 + (i % 5) * .1, yaw: i}); } else mesh('cone', i % 3 ? '#b4ca9d' : cfg.accent, x, .18, z, .08, .36, .08); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (18 + i % 2 * 3), z = -15 + i * 7, h = 2 + rand() * 2; if (nearBridge(x, z, 3.5)) continue; treeColliders.push({x, z, trunk: .8, trunkTop: h, crown: 1.45, cy: -100, ch: 0, rock: true}); if (useSceneryModels()) sceneryPlan.push({kind: 'rock', x, z, s: h / 3, yaw: i * 1.3 + s}); else mesh('box', cfg.rock, x, 1, z, 1.2, h, 1.3).rotation.z = s * .12; }
  if (cfg.pond) { pond = new T.Mesh(geos.disc, own(new T.MeshStandardMaterial({color: linearColor('#7fd6e6'), emissive: linearColor('#3a9fb5'), emissiveIntensity: .35, roughness: .2}))); pond.rotation.x = -Math.PI / 2; pond.scale.setScalar(2.6); pond.position.set(cfg.pond[0], .06, cfg.pond[1]); world.add(pond); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh('rock', cfg.rock, cfg.pond[0] + Math.cos(a) * 2.9, .15, cfg.pond[1] + Math.sin(a) * 2.9, .5, .35, .5); } }
  arch(0, -21); portal = ring(0, 5.5, -21, 1.9, '#ffe3a4'); portal.material = own(new T.MeshStandardMaterial({color: linearColor('#ffe3a4'), emissive: linearColor('#f9c76f'), emissiveIntensity: .5}));
  buildGamePortals();
  core = mesh('gem', '#ffe1a0', 0, 5.2, -20, .65, 1, .65, world, true); core.visible = save.cores[index];
  const torchPos = cfg.torches || [[-14, -6, 0], [14, -7, 0], [0, -16, 2.25]];
  torchPos.forEach(([x, z, y], id) => { const lit = save.lit[index].includes(id); mesh('cylinder', cfg.accent, x, y + .7, z, .5, 1.4, .5); mesh('cone', cfg.accent, x, y + 1.45, z, .85, .5, .85).rotation.z = Math.PI; const light = mesh('gem', lit ? '#a6ffe0' : '#59647b', x, y + 2, z, .42, .7, .42, world, true); const halo = ring(x, y + 2, z, .8, '#b9ffda'); halo.visible = lit; torches.push({x, y, z, id, light, halo, lit}); });
  const gp = []; for (let i = 0; i < 10; i++) gp.push([Math.sin(i * .7) * 4, 16 - i * 2.7, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gp.push([Math.cos(a) * 17, Math.sin(a) * 16, 0]); } gp.push([-12, -6, 0], [12, -7, 0], [0, -18, 3], [37, 0, 1], [39, 3, 1], [-36, -5, 2]);
  if (index === 3) { gp[18] = [34, 2, 1]; gp[19] = [-34, -5, 2]; } if (index === 4) { gp[18] = [-13, -4, 5]; gp[19] = [12, -7, 7]; } if (index === 5) { gp[18] = [-16, -4, 0]; gp[19] = [16, -6, 0]; }
  gp.forEach(([x, z, y], id) => { const m = mesh('gem', id % 3 ? '#b4f9d5' : '#ffe6b0', x, y + 1.1, z, .28, .48, .28, world, true); m.visible = !save.collected[index].includes(id); gems.push({x, y: y + 1.1, z, id, m, got: !m.visible}); });
  for (const it of story.items.filter(it => it.level === index)) { const m = mesh('gem', it.color, it.x, it.y + 1.2, it.z, .42, .62, .42, world, true); const b = new T.Mesh(beam.geometry, own(new T.MeshBasicMaterial({color: linearColor(it.color), transparent: true, opacity: .25, depthWrite: false, toneMapped: false}))); b.scale.set(1.4, .25, 1.4); b.position.set(it.x, it.y + 3.5, it.z); world.add(b); items.push({...it, m, b, y: it.y + 1.2}); }
  cfg.enemies.forEach((kind, i) => { const x = (i % 2 ? 1 : -1) * (7 + (i % 3) * 4), z = 9 - Math.floor(i / 2) * 6; enemies.push(makeEnemy(kind, x, z)); }); enemies.push(...regionEnemies);
  syncNpcs(true); buildCrates(index);
  // Rastpunkte: Inselstart, oberes Tor, beide Außeninseln, inselspezifische Höhen.
  checkpoints = [{x: 0, y: 0, z: 19, start: true}, {x: 0, y: 3, z: -17.6}, {x: 36, y: 1, z: 3}, {x: -35, y: 2, z: -5}, ...SKY.map(sk => ({x: sk.x - sk.r * .45, y: sk.y, z: sk.z - sk.r * .1})), ...cfg.checkpoints.map(([x, y, z]) => ({x, y, z})), ...(hub ? [{x: hub.entry.x, y: 0, z: hub.entry.z}] : []), ...regions.map(rg => ({x: rg.entry.x, y: 0, z: rg.entry.z}))];
  for (const c of checkpoints.slice(1)) { const m = mesh('cylinder', cfg.accent, c.x, c.y + .08, c.z, .55, .16, .55); m.castShadow = false; }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * (120 + rand() * 30), z = Math.sin(a) * (120 + rand() * 30), y = -8 + rand() * 18; const c = new T.Group(); for (let j = 0; j < 4; j++) { const m = new T.Mesh(geos.ball, mat(index === 2 ? '#94abc3' : '#e3e5d4')); m.position.set(j * 3, 0, j % 2); m.scale.set(4.6, 1.6, 2.8); c.add(m); } c.position.set(x, y - 7, z); world.add(c); clouds.push(c); if (i % 2 === 0) { const m = mesh('cone', cfg.rock, x, y - 12, z, 6 + rand() * 7, 18, 8); m.rotation.z = Math.PI; mesh('cylinder', cfg.grass, x, y - 3, z, 8, .8, 8); } }
  for (const s of [-1, 1]) { ring(s * 28, 3, s === 1 ? 2 : -5, 1.3, '#ffe6a5').rotation.y = Math.PI / 2; tree(s === 1 ? 39 : -37, s === 1 ? 5 : -7, .7); }
  birds = new T.InstancedMesh(geos.cone, mat('#f6f0de'), 8); birds.castShadow = false; birds.frustumCulled = false; world.add(birds);
  const bossId = Object.keys(BOSSES).find(id => BOSSES[id].level === index);
  if (bossId) boss = makeBoss(bossId);
  placeSceneryModels(index);
  batchScenery();
  const cp = save.checkpoint && save.checkpoint.level === index ? save.checkpoint : null;
  const sx = cp ? cp.x : 0, sy = cp ? cp.y : 0, sz = cp ? cp.z : 19;
  state = {x: sx, y: sy, z: sz, vy: 0, vx: 0, vz: 0, flight: false, glide: false, stomp: false, draftSuppressed: false, stamina: maxStamina(), coyote: .12, jumpBuffer: 0, flapCooldown: 0, yaw: 0, hp: maxHp(), onGround: true, checkpoint: {x: sx, y: sy, z: sz}, distance: 0, dodge: 0, dodgeCooldown: 0, dodgeX: 0, dodgeZ: 0, charge: 0, chargeHit: 0, landing: 0, jumpCut: true, jumpT: 1, stepDist: 0, cpTimer: 0};
  visualPosition.set(sx, sy, sz); cameraTarget.set(sx, sy + 1.2, sz); player.position.set(sx, sy, sz); player.visible = true; camYaw = 0; attackTime = 0; attackCooldown = 0; invulnerable = 0; near = null;
  camera.position.set(sx, sy + 7, sz + 10); applyQuality(); refreshWorld(); updateHUD();
  if (!titleOnly) { worldCard(index); retrigger($('fade'), 'on'); }
}
// Unbewegliche Landschaft wird nach Geometrie und Material in InstancedMesh-Gruppen gebündelt (weniger Draw Calls).
function batchScenery() {
  const dynamic = new Set([core, ...gems.map(g => g.m), ...torches.map(t => t.light), ...items.map(i => i.m)]), groups = new Map();
  for (const m of [...world.children]) { if (!m.isMesh || m.isInstancedMesh || dynamic.has(m) || !Object.values(geos).includes(m.geometry)) continue; const key = m.geometry.uuid + ':' + m.material.uuid; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(m); }
  for (const objects of groups.values()) { if (objects.length < 3) continue; const batch = new T.InstancedMesh(objects[0].geometry, objects[0].material, objects.length); batch.castShadow = true; batch.receiveShadow = true; objects.forEach((m, i) => { m.updateMatrix(); batch.setMatrixAt(i, m.matrix); world.remove(m); }); batch.instanceMatrix.needsUpdate = true; world.add(batch); }
}

// ───────── Quest-Anbindung ─────────
const worldApi = {
  level: () => save.level,
  playing: () => mode !== 'title',
  count: (type, level) => type === 'lantern' ? save.lit[level].length : type === 'dragon' ? regionSave('dragons', level).length : save.rings[level].length,
  hasGem: (level, id) => save.collected[level].includes(id),
  dialog: (id, lines, done) => openDialog(id, lines, done),
  grantCore(level) { save.cores[level] = true; if (level === save.level && core) { core.visible = true; spark(0, 5, -20, '#ffe6a9', 35); } sfx.story(); toast(level === LEVEL_COUNT - 1 ? 'Horizontkern befreit · Alle sechs Leuchtkerne leuchten' : 'Leuchtkern erhalten · Das Sternentor ist offen'); persist(); },
  heal() { state.hp = maxHp(); toast('Lebensenergie aufgefüllt'); },
  questDone(q) { if (q.kind === 'side') { sfx.right(); toast('Nebenauftrag geschafft · ' + q.title); } persist(); },
  ending: () => { endingPending = true; },
  changed: () => { dirty = true; }
};
let endingPending = false;
function newEngine() { quests = Q.create(story, save, worldApi); }
// Nach jeder Fortschrittsänderung: Figuren, Story-Objekte, Laternenzustand, Anzeigen.
function refreshWorld() {
  syncNpcs();
  const wanted = quests.wantedItems(save.level);
  for (const it of items) { const show = wanted.has(it.id); it.m.visible = show; it.b.visible = show; }
  if (boss) boss.refresh();
}

// ───────── Spieler: Bewegung, Sprung, Gleiten, Flug ─────────
const COYOTE = .12, BUFFER = .14, GRAVITY = 23, JUMP = 11, LEDGE = 1.3;
function jumpPress() {
  if (mode !== 'play') return; audioStart();
  jumpHeldTime = 0;
  if (state.flight) { flap(); return; }
  if (state.onGround || state.coyote > 0) { doJump(); return; }
  // Kurz vor der Landung wird der Druck gepuffert (Sprung bei Bodenkontakt) statt als Flügelschlag gewertet.
  const ground = floorAt(state.x, state.z, state.y + .42);
  if (state.vy < 0 && state.y - ground < .9) state.jumpBuffer = BUFFER;
  // Gleiten wie beim Drachenjungen: zweiter Sprungdruck in der Luft breitet die Flügel aus – ohne Flügelkraft, bis zur Landung.
  else if (!state.glide) { state.glide = true; state.vy = Math.min(state.vy, .4); sfx.flap(); if (!jumpPress.told) { jumpPress.told = true; toast('Gleiten · ' + actionKey('ramm') + ': Kopfstoß · nochmal ' + actionKey('jump') + ': Flügelschlag'); } }
  else if (state.stamina >= 12 && state.flapCooldown <= 0) { state.flight = true; state.draftSuppressed = false; flap(); }
  else state.jumpBuffer = BUFFER;
}
function doJump() { state.vy = JUMP; state.coyote = 0; state.jumpBuffer = 0; state.onGround = false; state.jumpCut = false; state.jumpT = 0; sfx.jump(); }
function flap() { if (state.stamina < 10 || state.flapCooldown > 0) return; state.vy = Math.max(state.vy, 6.5); state.stamina -= 10; state.flapCooldown = .28; sfx.flap(); }
function flight() {
  if (mode !== 'play') return; audioStart();
  if (state.flight) { state.flight = false; state.draftSuppressed = true; toast('Flügel angelegt · Landen'); return; }
  if (state.stamina < 12) { toast('Flügelkraft lädt am Boden oder im Aufwind auf.'); return; }
  state.flight = true; state.glide = false; state.draftSuppressed = false; state.onGround = false; state.vy = Math.max(state.vy, 9); state.stamina -= 8; sfx.flap();
  if (!flight.told) { flight.told = true; toast(matchMedia('(pointer:coarse)').matches ? 'Flug · SPRUNG halten: steigen · ROLLE: sinken' : 'Flug · Leertaste antippen: Flügelschlag · halten: steigen · Umschalt: sinken'); }
}
let rammId = 0;
// Rammstoß: Wer im Ausweichschub (Umschalt / ROLLE) einen Gegner trifft, schlägt ihn – wie der Ansturm eines Drachenjungen.
function rammStrike() {
  const range = chestUpgrade('ramm') ? 3.2 : 1.7;
  for (const e of enemies) if (e.state !== 'dead' && e.rammed !== rammId && Math.abs(state.y - (e.g.position.y || 0)) < 2.4 && Math.hypot(e.x - state.x, e.z - state.z) < range + (e.size ? 1.2 : 0)) { e.rammed = rammId; hitEnemy(e, state.dodgeX, state.dodgeZ); spark(e.x, 1.1, e.z, '#ffe3a3', 12); sfx.hit(); rumble(90, .45); }
  for (const o of orbPool) if (o.life > 0 && Math.hypot(o.m.position.x - state.x, o.m.position.z - state.z) < range && Math.abs(o.m.position.y - state.y - 1) < 2) { o.life = 0; o.m.visible = false; spark(o.m.position.x, o.m.position.y, o.m.position.z, '#ffd9c2', 6); }
  crateHits(c => Math.hypot(c.x - state.x, c.z - state.z) < range + .6 && Math.abs(c.y - state.y) < 1.5);
  catchThief(t => Math.hypot(t.x - state.x, t.z - state.z) < range + .4 && Math.abs(state.y) < 2);
}
// Kopfstoß: In der Luft (Sprung oder Gleiten) stürzt Aeru mit dem Rammknopf senkrecht hinab. Die Landung erschüttert den Boden:
// Gegner und Körbe in der Nähe werden getroffen, Eisentruhen springen auf.
function headbash() {
  if (state.stomp || state.flight || state.y - floorAt(state.x, state.z, state.y + .42) < .8) return;
  state.stomp = true; state.glide = false; state.vx = state.vz = 0; state.vy = Math.min(state.vy, -4); whoosh(.25, .08, 300);
}
function bashLand() {
  state.stomp = false; state.landing = .3; rammId++; rumble(140, .7); sfx.crate();
  spark(state.x, state.y + .2, state.z, '#e9e2c8', 18); spark(state.x, state.y + .4, state.z, '#ffd27a', 8);
  for (const e of enemies) if (e.state !== 'dead' && Math.abs(state.y - (e.g.position.y || 0)) < 2.4 && Math.hypot(e.x - state.x, e.z - state.z) < 3 + (e.size ? 1.2 : 0)) { e.rammed = rammId; const d = Math.hypot(e.x - state.x, e.z - state.z) || 1, fx = (e.x - state.x) / d * .6, fz = (e.z - state.z) / d * .6; hitEnemy(e, fx, fz); if (e.state !== 'dead') hitEnemy(e, fx, fz); }
  crateHits(c => Math.hypot(c.x - state.x, c.z - state.z) < 2.4 && Math.abs(c.y + 1.05 - state.y) < 1.4, true);
  if (!bashLand.told) { bashLand.told = true; toast('Kopfstoß · öffnet Eisentruhen und trifft doppelt'); }
}
function dodge() {
  if (mode !== 'play') return;
  if (!state.onGround && !state.flight && state.charge <= 0) { headbash(); return; }
  if (state.dodgeCooldown > 0 || !state.onGround || state.charge > 0 || state.swim) return;
  const f = inputDirection();
  const dx = f.length > .1 ? f.dx : -Math.sin(state.yaw), dz = f.length > .1 ? f.dz : -Math.cos(state.yaw);
  state.dodge = .24; state.dodgeCooldown = .7; state.dodgeX = dx; state.dodgeZ = dz; invulnerable = Math.max(invulnerable, .3); whoosh(.2, .05, 700); rammId++;
}
// ───────── Controller ─────────
// gamepad.js gibt jedem Pad das Standard-Layout, ahmt die Knöpfe als Tasten nach und zeigt Symbole je Controller-Art (PlayStation, Switch, Xbox).
// Die Sticks liest Aeru selbst: links analog laufen/fliegen, rechts Kamera. Pfeiltasten des Sticks werden dann übergangen.
let padX = 0, padY = 0;
const padOn = () => !!document.documentElement.classList?.contains('eg-pad');
function readPad(dt) {
  padX = padY = 0;
  let list = []; try { list = navigator.getGamepads?.() || []; } catch {}
  for (const gp of list) {
    if (!gp || gp.connected === false || !gp.axes || gp.axes.length < 2) continue;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, rx = gp.axes[2] || 0, ry = gp.axes[3] || 0, m = Math.hypot(ax, ay);
    if (m > .18 && m > Math.hypot(padX, padY)) { const k = Math.min(1, (m - .18) / .72) / m; padX = ax * k; padY = ay * k; }
    const r = Math.hypot(rx, ry);
    if (mode === 'play' && r > .2) { const k = Math.min(1, (r - .2) / .7) / r; camYaw -= rx * k * 2.6 * settings.camSens * dt; camPitch = clamp(camPitch + ry * k * 1.2 * settings.camSens * dt, .08, .85); camManualUntil = time + 3; }
  }
}
function rumble(ms, strong = .5) {
  if (!padOn()) return;
  let list = []; try { list = navigator.getGamepads?.() || []; } catch {}
  for (const gp of list) try { gp?.vibrationActuator?.playEffect?.('dual-rumble', {duration: ms, strongMagnitude: strong, weakMagnitude: strong * .6})?.catch?.(() => {}); } catch {}
}
// Tastenname für Hinweise: Controller-Symbol, Touch-Knopf oder Taste.
const PAD_BUTTON = {talk: 'y', jump: 'a', wind: 'b', ramm: 'x', fly: 'rt', journal: 'select', pause: 'start'};
const KEY_LABEL = {talk: 'R', jump: '␣', wind: 'F', ramm: '⇧', fly: 'G', journal: 'J', pause: 'Esc'};
const TOUCH_LABEL = {talk: 'REDEN', jump: 'SPRUNG', wind: 'FEUER', ramm: 'RAMM', fly: 'FLUG', journal: '☰', pause: 'Ⅱ'};
function actionKey(a) {
  if (padOn() && window.EasyGamesPad?.glyph) return EasyGamesPad.glyph(PAD_BUTTON[a]);
  return matchMedia('(pointer:coarse)').matches ? TOUCH_LABEL[a] : KEY_LABEL[a];
}
function inputDirection() {
  const stick = padX !== 0 || padY !== 0, arrows = !stick;
  let x = moveX + padX + (keys.has('KeyD') || arrows && keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || arrows && keys.has('ArrowLeft') ? 1 : 0), z = moveY + padY + (keys.has('KeyS') || arrows && keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || arrows && keys.has('ArrowUp') ? 1 : 0);
  let length = Math.hypot(x, z); if (length < .12) { x = z = 0; length = 0; } else if (length > 1) { x /= length; z /= length; length = 1; }
  return {x, z, length, dx: x * Math.cos(camYaw) + z * Math.sin(camYaw), dz: -x * Math.sin(camYaw) + z * Math.cos(camYaw)};
}
const approach = (v, target, rate, dt) => v + (target - v) * (1 - Math.exp(-dt * rate));
// Landehilfe (Handy): über einer Insel sinkt Aeru im Flug von selbst, solange er nicht steigt – die Mitte der Insel liegt frei von Aufwinden.
function flightFloor(p) { return floorAt(p.x, p.z, p.y + .42); }
let lastGround = null;
function movePlayer(dt) {
  const input = inputDirection(), {dx, dz, length} = input;
  const jumpDown = jumpHeld || keys.has('Space'), shiftDown = keys.has('ShiftLeft') || keys.has('ShiftRight') || diveHeld;
  if (jumpDown) jumpHeldTime += dt;
  state.flapCooldown = Math.max(0, state.flapCooldown - dt); state.dodgeCooldown = Math.max(0, state.dodgeCooldown - dt); state.jumpBuffer = Math.max(0, state.jumpBuffer - dt); state.landing = Math.max(0, state.landing - dt);
  state.coyote = state.onGround ? COYOTE : Math.max(0, state.coyote - dt); state.boost = Math.max(0, (state.boost || 0) - dt);
  if (state.jumpBuffer > 0 && (state.onGround || state.coyote > 0)) doJump();
  if (state.flight || state.onGround || state.dodge > 0 || state.stomp) state.glide = false;
  if (state.stomp && state.flight) state.stomp = false;
  state.swim = !!lake && state.onGround && state.y < lake.y + .05 && Math.hypot(state.x - lake.x, state.z - lake.z) < lake.r;
  if (state.swim) state.charge = 0;
  const air = !state.onGround, gliding = air && !state.flight && (state.glide || jumpDown && state.stamina > 0 && state.vy < 0);
  const flySpeed = upgrade('speed') ? 1.12 : 1;
  // Horizontale Bewegung: schnelles Anlaufen und Abbremsen am Boden, Trägheit in der Luft.
  if (state.dodge > 0) {
    state.dodge -= dt; state.vx = state.dodgeX * 17; state.vz = state.dodgeZ * 17; rammStrike();
    // Ansturm: Wer den Rammknopf nach dem Stoß gedrückt hält, stürmt lenkbar weiter (höchstens drei Sekunden).
    if (state.dodge <= 0 && shiftDown && !air && !state.flight) { state.charge = CHARGE_TIME; state.chargeHit = 0; rammId++; if (!dodge.told) { dodge.told = true; toast('Ansturm · ' + actionKey('ramm') + ' gedrückt halten und lenken'); } }
  } else if (state.charge > 0) {
    state.charge -= dt; state.chargeHit -= dt;
    if (!shiftDown || air || state.flight) state.charge = 0;
    else {
      if (length > .1) { const a = Math.atan2(state.dodgeX, state.dodgeZ), b = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(b - a), Math.cos(b - a)), na = a + clamp(turn, -3.2 * dt, 3.2 * dt); state.dodgeX = Math.sin(na); state.dodgeZ = Math.cos(na); }
      state.vx = state.dodgeX * CHARGE_SPEED; state.vz = state.dodgeZ * CHARGE_SPEED;
      if (state.chargeHit <= 0) { state.chargeHit = .3; rammId++; sfx.charge(); spark(state.x, state.y + .2, state.z, '#e9e2c8', 4); }
      rammStrike();
      if (state.charge <= 0) state.dodgeCooldown = .5;
    }
  } else if (state.stomp) { state.vx = state.vz = 0; }
  else {
    let speed, rate;
    if (state.flight) { speed = (shiftDown ? 14 : 11) * flySpeed * (state.boost > 0 ? 1.5 : 1); rate = length > .05 ? 3.4 : 1.8; const ff = flightFloor(state); if (ff > -50 && state.y - ff < 12) { speed *= .75; rate = length > .05 ? 5 : 6; } }
    else if (gliding) { speed = state.glide ? 11 : 9; rate = 4; }
    else if (air) { speed = 8; rate = 6; }
    else if (state.swim) { speed = 5.2; rate = 6; }
    else { speed = shiftDown ? 10.5 : 7.4; rate = length > .05 ? 16 : 22; }
    // Beim Gleiten segelt Aeru auch ohne Eingabe weiter geradeaus; der Stick lenkt nur.
    if (state.glide && length < .3) state.vx = approach(state.vx, -Math.sin(state.yaw) * speed * .8, rate, dt), state.vz = approach(state.vz, -Math.cos(state.yaw) * speed * .8, rate, dt);
    else { state.vx = approach(state.vx, dx * speed * length, rate, dt); state.vz = approach(state.vz, dz * speed * length, rate, dt); }
  }
  // Klettern: an der Rankenwand auf sie zu drücken → hinauf; oben zieht die Kantenhilfe Aeru auf die Klippe.
  const cw = climbWall; state.climb = false;
  if (cw && !state.flight && !state.stomp && state.y < cw.top - .1) {
    const out = (state.x - cw.x) * cw.nx + (state.z - cw.z) * cw.nz, side = Math.abs((state.x - cw.x) * cw.nz - (state.z - cw.z) * cw.nx);
    if (out > -.2 && out < 1 && side < cw.half && length > .3 && dx * cw.nx + dz * cw.nz < -.4) {
      state.climb = true; state.glide = false; state.vx = -cw.nx; state.vz = -cw.nz; state.yaw = Math.atan2(cw.nx, cw.nz);
      if (!movePlayer.climbTold) { movePlayer.climbTold = true; toast('Klettern · weiter auf die Ranken zu drücken'); }
    }
  }
  // Vertikal: ein Zustand pro Situation – Boden, Sprung/Fall, Gleiten, Flug.
  if (state.climb) state.vy = 4.2;
  else if (state.stomp) state.vy = approach(state.vy, -26, 10, dt);
  else if (state.flight) {
    const assist = settings.flightAssist ? .5 : 1;
    if (shiftDown) state.vy = approach(state.vy, -7.5, 4, dt);
    else if (jumpDown && jumpHeldTime > .22 && state.stamina > 0) { state.vy = approach(state.vy, 4.2, 3, dt); state.stamina = Math.max(0, state.stamina - 16 * assist * dt); }
    // Ohne Steigen erholen sich die Flügel langsam, damit niemand ohne Kraft unter einer Insel festhängt.
    else if (flightFloor(state) > -50 && state.y - flightFloor(state) < 12) { state.vy = approach(state.vy, -3.2, 3, dt); state.stamina = Math.min(maxStamina(), state.stamina + 8 * dt); }
    else { state.vy = approach(state.vy, state.stamina > 0 ? -1.4 : -2.6, 2.5, dt); state.stamina = Math.min(maxStamina(), state.stamina + 8 * dt); }
  } else if (state.glide) state.vy = Math.max(-2.4, state.vy - 6 * dt);
  else if (gliding) { state.vy = Math.max(-2.2, state.vy - 5 * dt); state.stamina = Math.max(0, state.stamina - 10 * dt); }
  else {
    // Variable Sprunghöhe: früh losgelassen = kleiner Hüpfer (mindestens gut eine Stufe hoch).
    state.jumpT += dt;
    if (!jumpDown && state.vy > 0 && !state.jumpCut && state.jumpT > .08) { state.vy *= .55; state.jumpCut = true; }
    state.vy -= GRAVITY * dt;
  }
  state.vy = Math.max(state.vy, -28);
  if (state.onGround && updrafts.every(d => dist(state, d) > 2.4)) state.draftSuppressed = false;
  for (const d of updrafts) if (!state.draftSuppressed && dist(state, d) < 2.15 && state.y > d.y - .2 && state.y < d.y + d.height) { state.vy = Math.max(state.vy, 8); state.flight = true; state.stamina = Math.min(maxStamina(), state.stamina + dt * 70); }
  // Seitliche Kollision nur mit dem tatsächlichen Körper der Plattform – keine unsichtbaren Wände darunter.
  let nx = state.x + state.vx * dt, nz = state.z + state.vz * dt;
  for (const s of solids) {
    if (!(s.y > state.y + .4 && state.y + 1.6 > s.y - s.thick)) continue;
    // Kantenhilfe: Wer knapp unter der Oberkante gegen eine Insel oder Plattform stößt, zieht sich hinauf statt abzuprallen.
    const ledge = s.y - state.y < LEDGE && state.vy < 6;
    if (s.r) {
      // Der Felskegel unter einer Insel wird nach unten schmaler; die Kollision folgt seiner sichtbaren Form.
      const depth = s.y - (state.y + 1.6), lim = (depth < 1.2 ? s.r : s.r * .99 * Math.max(0, 1 - (depth - .7) / 9)) + .35;
      const d = Math.hypot(nx - s.x, nz - s.z);
      if (d < lim && d > 0) {
        if (ledge && depth < 1.2) { const k = Math.min(1, (s.r - .6) / d); nx = s.x + (nx - s.x) * k; nz = s.z + (nz - s.z) * k; state.y = s.y; state.vy = 0; continue; }
        const ux = (nx - s.x) / d, uz = (nz - s.z) / d; nx = s.x + ux * lim; nz = s.z + uz * lim; const dot = state.vx * ux + state.vz * uz; if (dot < 0) { state.vx -= dot * ux; state.vz -= dot * uz; }
      }
    } else {
      const ex = s.w / 2 + .4, ez = s.d / 2 + .4;
      if (Math.abs(nx - s.x) < ex && Math.abs(nz - s.z) < ez) {
        if (ledge) { nx = clamp(nx, s.x - s.w / 2 + .1, s.x + s.w / 2 - .1); nz = clamp(nz, s.z - s.d / 2 + .1, s.z + s.d / 2 - .1); state.y = s.y; state.vy = 0; continue; }
        if (Math.abs(state.x - s.x) >= ex) { nx = state.x; state.vx = 0; } else if (Math.abs(state.z - s.z) >= ez) { nz = state.z; state.vz = 0; }
      }
    }
  }
  // Kantenschutz: Beim Laufen bleibt Aeru kurz an der Kante stehen; wer weiter drückt, springt bewusst hinunter.
  if (state.onGround && state.dodge <= 0 && floorAt(nx, nz, state.y + .42) < state.y - .6) {
    state.edgeT = (state.edgeT || 0) + dt;
    if (state.edgeT < .45) { nx = state.x; nz = state.z; state.vx = 0; state.vz = 0; state.charge = 0; }
  } else if (state.onGround) state.edgeT = 0;
  // Bäume sind fest: Stamm am Boden, Krone in der Luft. Niemand läuft oder fliegt mehr hinein.
  for (const t of treeColliders) {
    const lim = (state.y + 1.6 > t.cy - t.ch && state.y < t.cy + t.ch ? t.crown : state.y < t.trunkTop ? t.crown * .55 : 0) + .35;
    if (lim <= .35) continue;
    const d = Math.hypot(nx - t.x, nz - t.z);
    if (d < lim && d > 0) { const ux = (nx - t.x) / d, uz = (nz - t.z) / d; nx = t.x + ux * lim; nz = t.z + uz * lim; const dot = state.vx * ux + state.vz * uz; if (dot < 0) { state.vx -= dot * ux; state.vz -= dot * uz; } }
  }
  // Gelände: Hänge sind begehbar; bis 1 m hohe Stufen (Ufer, Grasplatten) nimmt Aeru von selbst, steilere Wände halten auf.
  { const th = heightAt(nx, nz);
    if (th > state.y + STEP_UP) {
      if (th - state.y < 1 && !state.flight && state.vy < 6) { state.y = th; state.vy = Math.max(0, state.vy); }
      else { const tx = heightAt(nx, state.z), tz = heightAt(state.x, nz);
        if (tx <= state.y + STEP_UP) { nz = state.z; state.vz = 0; } else if (tz <= state.y + STEP_UP) { nx = state.x; state.vx = 0; } else { nx = state.x; nz = state.z; state.vx = state.vz = 0; } }
    } }
  { const bd = Math.hypot(nx, nz); if (bd > WORLD_R) { nx *= WORLD_R / bd; nz *= WORLD_R / bd; if (time - (movePlayer.edgeTold || -9) > 6) { movePlayer.edgeTold = time; toast('Die Berge umschließen die Welt · dahinter ist nur Himmel'); } } }
  const px = state.x, pz = state.z; state.x = nx; state.z = nz;
  const rushing = state.dodge > 0 || state.charge > 0;
  if (length > .05 || rushing) { const target = Math.atan2(-(rushing ? state.dodgeX : dx), -(rushing ? state.dodgeZ : dz)); state.yaw += Math.atan2(Math.sin(target - state.yaw), Math.cos(target - state.yaw)) * (1 - Math.exp(-dt * 13)); state.distance += Math.hypot(state.vx, state.vz) * dt; }
  const oldY = state.y, fallSpeed = state.vy, wasGround = state.onGround;
  state.y += state.vy * dt; let floor = floorAt(state.x, state.z, oldY + .42);
  // Durchfallschutz: der ganze Weg dieses Schritts zählt (schneller Fall, Kante, Plattformrand), nicht nur der Endpunkt.
  if (state.vy <= 0) { const f0 = floorAt(px, pz, oldY + .42), f1 = floorAt((px + nx) / 2, (pz + nz) / 2, oldY + .42); if (f0 > floor && f0 <= oldY + .42 && state.y <= f0) floor = f0; if (f1 > floor && f1 <= oldY + .42 && state.y <= f1) floor = f1; }
  // Hangabwärts bleibt Aeru am Boden, statt bei jedem Schritt kurz abzuheben.
  if (wasGround && state.vy <= 0 && !state.flight && state.y > floor && state.y - floor < .5) state.y = floor;
  if (state.y <= floor && state.vy <= 0) {
    state.y = floor; state.vy = 0; state.onGround = true; state.flight = false; state.jumpCut = true;
    state.stamina = Math.min(maxStamina(), state.stamina + dt * 45);
    if (!wasGround && lake && floor === lake.y && Math.hypot(state.x - lake.x, state.z - lake.z) < lake.r) { spark(state.x, -.1, state.z, '#cfefff', 14); whoosh(.3, .06, 500); if (!movePlayer.swimTold) { movePlayer.swimTold = true; toast('Schwimmen · ans Ufer: einfach hinschwimmen oder springen'); } }
    if (state.stomp) bashLand();
    else if (!wasGround) { if (fallSpeed < -9) { state.landing = .2; sfx.land(); juice(0, Math.min(.35, -fallSpeed * .015)); spark(state.x, state.y + .2, state.z, '#e9e2c8', 8); } else if (fallSpeed < -4) sfx.step(); }
  } else state.onGround = false;
  if (state.onGround && length > .1) { state.stepDist += Math.hypot(state.vx, state.vz) * dt; if (state.stepDist > 1.7) { state.stepDist = 0; if (state.swim) { spark(state.x, -.1, state.z, '#cfefff', 4); whoosh(.18, .025, 450); } else sfx.step(); } }
  if (starGlow) state.stamina = maxStamina();
  if (state.onGround) lastGround = {x: state.x, y: state.y, z: state.z};
  if (state.y < -16) { const g = lastGround; respawn('Der Wind fängt dich auf · zurück am letzten Rastpunkt' + (g ? ` · Abgestürzt nach Boden bei x ${g.x.toFixed(0)} z ${g.z.toFixed(0)} y ${g.y.toFixed(1)}, Insel ${save.level + 1}` : '')); }
  // Rastpunkte: Wer sicher steht, wird hier wieder aufgefangen.
  state.cpTimer -= dt;
  if (state.onGround && state.cpTimer <= 0) {
    state.cpTimer = .25;
    for (const c of checkpoints) if (Math.hypot(state.x - c.x, state.z - c.z) < 3 && Math.abs(state.y - c.y) < 1.2 && (state.checkpoint.x !== c.x || state.checkpoint.z !== c.z)) {
      state.checkpoint = {x: c.x, y: c.y, z: c.z}; save.checkpoint = {level: save.level, x: c.x, y: c.y, z: c.z}; persist();
      if (!c.start) { sfx.checkpoint(); toast('Rastpunkt erreicht'); }
    }
  }
  animatePlayer(dt, input, gliding || state.flight);
}
function animatePlayer(dt, input, gliding) {
  const {x, length} = input;
  player.rotation.y = state.yaw; player.rotation.z = gliding ? clamp(-x * .15, -.18, .18) : Math.sin(state.distance * 2) * Math.min(length, .7) * .03;
  player.rotation.x = approach(player.rotation.x, state.dodge > 0 || state.charge > 0 ? -.35 : gliding ? -.08 : 0, 8, dt);
  const squash = state.landing > 0 ? 1 - state.landing * 1.2 : 1; player.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  player.visible = invulnerable <= .3 || Math.floor(time * 12) % 2 === 0;
  player.userData.wings.forEach((w, i) => { const flapping = state.vy > 1 && !state.onGround; const target = (i ? 1 : -1) * (gliding || flapping ? -.18 + Math.sin(time * (flapping ? 13 : 4)) * (flapping ? .45 : .08) : .5 + Math.sin(time * 3) * .16); w.rotation.z = approach(w.rotation.z, target, 12, dt); });
  // Laufzyklus: diagonale Beinpaare, Körper wippt mit jedem Schritt, Kopf nickt, Schwanz schwingt gegen. In der Luft Beine angezogen.
  const ud = player.userData, speed = Math.hypot(state.vx, state.vz), run = state.onGround ? clamp(speed / 7, 0, 1.3) : 0, ph = state.distance * 2.1;
  ud.legs.forEach((l, i) => { const front = i < 2, step = (i === 0 || i === 3) ? 0 : Math.PI;
    l.rotation.x = approach(l.rotation.x, state.onGround ? Math.sin(ph + step) * .75 * run : front ? -.55 : .7, state.onGround ? 30 : 10, dt); });
  ud.rig.position.y = state.onGround ? Math.abs(Math.sin(ph)) * .09 * run + Math.sin(time * 2.2) * .012 * (1 - Math.min(run, 1)) : 0;
  ud.rig.rotation.x = approach(ud.rig.rotation.x, state.onGround ? .05 * run : state.vy > 0 ? -.12 : .1, 6, dt);
  ud.head.rotation.x = Math.sin(ph * 2) * .05 * run + (state.onGround ? 0 : state.vy > 0 ? .15 : -.12);
  ud.head.rotation.y = approach(ud.head.rotation.y, clamp(-input.x * .35, -.35, .35), 6, dt);
  ud.tailSegs.forEach((t, i) => { t.rotation.y = Math.sin((run > .1 ? ph : time * 2.4) - i * .7) * (run > .1 ? .16 : .1) * (1 + i * .3); t.rotation.x = state.onGround ? .05 * i : -.12; });
  flightTrail.visible = (gliding || starGlow && !state.onGround) && Math.hypot(state.vx, state.vz) > 2; flightTrail.position.set(state.x, state.y, state.z); flightTrail.rotation.y = state.yaw;
}
function respawn(message) {
  const max = maxHp();
  Object.assign(state, state.checkpoint, {vy: 0, vx: 0, vz: 0, flight: false, glide: false, stomp: false, draftSuppressed: false, stamina: maxStamina(), onGround: true, hp: state.hp > 0 ? state.hp : max, dodge: 0, charge: 0});
  if (state.hp <= 0) state.hp = max;
  invulnerable = 2; clearEffects(); if (boss) boss.onRespawn();
  visualPosition.set(state.x, state.y, state.z); camera.position.set(state.x, state.y + 7, state.z + 10);
  toast(message || 'Zurück auf sicherem Boden · Fortschritt behalten'); updateHUD();
}

// ───────── Kampf und Gegner ─────────
const ENEMY = {
  kaefer:   {hp: 2, notice: 8.5, windup: .75, dash: 10, color: '#43516a', eye: '#f7a18f', label: 'Nebelkäfer'},
  funke:    {hp: 2, notice: 10, windup: .9, color: '#e9b54e', eye: '#fff4c2', label: 'Sturmfunke'},
  schatten: {hp: 2, notice: 9, windup: .65, dash: 11, color: '#2b2744', eye: '#c8a6ff', label: 'Stille-Schatten'},
  motte:    {hp: 1, notice: 11, windup: .5, dash: 14, color: '#5b4a9a', eye: '#ffe27a', label: 'Nachtmotte', fly: true},
  wurzel:   {hp: 3, notice: 9.5, windup: 1.0, color: '#4b3a2e', eye: '#8cffb0', label: 'Wurzelwächter', slam: true}
};
function makeEnemy(kind, x, z) {
  const def = ENEMY[kind], g = new T.Group(), body = new T.Group(); g.add(body);
  if (kind === 'motte') { mesh('ball', def.color, 0, 1.2, 0, .4, .35, .5, body); for (const sd of [-1, 1]) { const w = mesh('cone', '#b9a3ff', sd * .62, 1.3, 0, .55, .12, .75, body, true); w.rotation.z = sd * 1.2; mesh('gem', def.eye, sd * .16, 1.3, -.42, .09, .09, .06, body, true); } }
  else if (kind === 'wurzel') { mesh('rock', def.color, 0, .9, 0, .95, 1.0, .95, body); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; const r = mesh('cone', '#6b533d', Math.cos(a) * .95, .35, Math.sin(a) * .95, .22, 1.3, .22, body); r.rotation.z = Math.cos(a) * 1.0; r.rotation.x = -Math.sin(a) * 1.0; } for (const sd of [-1, 1]) mesh('gem', def.eye, sd * .3, 1.15, -.78, .13, .11, .08, body, true); }
  else if (kind === 'funke') { mesh('gem', def.color, 0, 1.4, 0, .45, .6, .45, body, true); const r = ring(0, 1.4, 0, .5, '#fff1b8', body); r.rotation.x = Math.PI / 2; for (const s of [-1, 1]) mesh('ball', def.eye, s * .16, 1.5, -.35, .08, .08, .05, body, true); }
  else { mesh('rock', def.color, 0, .65, 0, .75, .7, .65, body); for (const s of [-1, 1]) { mesh('gem', def.eye, s * .24, .8, -.55, .12, .1, .08, body, true); mesh('cone', kind === 'schatten' ? '#4a3f6e' : '#70738d', s * .5, 1.3, .05, .18, .8, .18, body); } }
  const warn = mesh('gem', '#ff6a4d', 0, 2.4, 0, .16, .3, .16, g, true); warn.visible = false;
  g.position.set(x, 0, z); world.add(g);
  const anim = enemyModel(kind, body);
  return {kind, def, g, body, warn, anim, x, z, homeX: x, homeZ: z, hp: def.hp, state: 'patrol', t: 0, cool: 1 + Math.random(), dirX: 0, dirZ: 0, pulse: 0, respawn: 0};
}
// Spielgefühl: kurzer Trefferstopp, Kamerawackeln und heller Blitz bei großen Momenten (reduzierte Bewegung dämpft).
const fx = {shake: 0, stop: 0, flash: 0, fov: 0};
function juice(stop = 0, shake = 0, flash = 0) { if (settings.reducedMotion) { shake *= .25; flash *= .4; } fx.stop = Math.max(fx.stop, stop); fx.shake = Math.max(fx.shake, shake); fx.flash = Math.max(fx.flash, flash); }
function hitEnemy(e, fx, fz) {
  if (e.kind === 'schatten' && e.state !== 'recover' && e.state !== 'dash') {
    // Schatten weichen direkten Angriffen aus und sind erst nach ihrem Sprung verwundbar.
    const side = Math.random() < .5 ? -1 : 1; e.x += -fz * side * 2.4; e.z += fx * side * 2.4; spark(e.x, 1, e.z, '#8e7fc4', 6); whoosh(.15, .03, 500);
    if (!hitEnemy.told) { hitEnemy.told = true; toast('Der Schatten weicht aus · warte, bis er springt'); }
    return;
  }
  e.hp--; e.pulse = .18; e.x += fx * 2; e.z += fz * 2; spark(e.x, 1, e.z, '#e2d4a9'); sfx.hit(); juice(e.hp <= 0 ? .09 : .05, e.hp <= 0 ? .28 : .14);
  if (e.state === 'windup') { e.state = 'recover'; e.t = .8; e.warn.visible = false; }
  if (e.hp <= 0) { e.state = 'dead'; e.g.visible = false; e.respawn = e.guard ? Infinity : 20; note(550, .22, .03); spawnFalter(e.x, (e.g.position.y || 0) + 1.2, e.z);
    if (e.guard) { e.guard.hidden = false; e.guard.x = e.x; e.guard.z = e.z; e.guard.y = 1.2; sfx.story(); spark(e.x, 1.5, e.z, '#c57bff', 30); rumble(260, .8); toast('Wächter besiegt · Ein lila Edelstein liegt frei'); } quests.emit({type: 'enemy', level: save.level, kind: e.kind}); }
}
function updateEnemies(dt) {
  for (const e of enemies) {
    if (e.state === 'dead') { e.respawn -= dt; if (e.respawn <= 0 && Math.hypot(state.x - e.homeX, state.z - e.homeZ) > 14) { Object.assign(e, {state: 'patrol', hp: e.def.hp, x: e.homeX, z: e.homeZ, cool: 2}); e.g.visible = true; } continue; }
    const d = dist(state, e), level = Math.abs(state.y) < 2.2, dx = (state.x - e.x) / Math.max(d, .1), dz = (state.z - e.z) / Math.max(d, .1);
    e.t -= dt; e.cool -= dt; e.pulse = Math.max(0, e.pulse - dt);
    if (e.state === 'patrol') {
      if (e.def.slam && d < e.def.notice && d > 4.5 && level) { e.x += dx * 1.5 * dt; e.z += dz * 1.5 * dt; }
      else if (e.kind === 'funke' && d < e.def.notice && level) { const want = d < 5 ? -1 : d > 8 ? 1 : 0; e.x += dx * want * 2.4 * dt; e.z += dz * want * 2.4 * dt; }
      else { const sp = e.def.fly ? 2.2 : .6, rr = e.def.fly ? 3.4 : 1.7, hx = e.homeX + Math.sin(time * sp + e.homeX) * rr, hz = e.homeZ + Math.cos(time * sp * 1.3 + e.homeX) * rr; e.x = approach(e.x, hx, 1.6, dt); e.z = approach(e.z, hz, 1.6, dt); }
      if (d < e.def.notice && level && e.cool <= 0 && mode === 'play') { e.state = 'windup'; e.t = e.def.windup; e.dirX = dx; e.dirZ = dz; e.warn.visible = true; if (d < 12) sfx.warn(); }
    } else if (e.state === 'windup') {
      if (e.t <= 0) {
        e.warn.visible = false;
        if (e.kind === 'funke') { fireOrb(e.x, 1.4, e.z, state.x, state.y + 1, state.z, 7); e.state = 'recover'; e.t = 1.4; }
        else if (e.def.slam) { for (let k = 0; k < 3; k++) { const m = markerPool.find(q => !q.visible); if (!m) break; const ox = k ? (k === 1 ? 2.2 : -2.2) : 0; m.visible = true; m.position.set(state.x + ox, state.y + .05, state.z + (k ? 1.4 : 0)); m.scale.setScalar(1.6); markers.push({m, x: state.x + ox, y: state.y, z: state.z + (k ? 1.4 : 0), t: 1.0 + k * .25}); } e.state = 'recover'; e.t = 2.0; }
        else { e.state = 'dash'; e.t = .45; }
      }
    } else if (e.state === 'dash') {
      e.x += e.dirX * e.def.dash * dt; e.z += e.dirZ * e.def.dash * dt;
      if (d < 1.15 * (e.size || 1) && state.y < 1.6) hurt(e.dirX, e.dirZ);
      if (e.t <= 0) { e.state = 'recover'; e.t = 1.2; }
    } else if (e.state === 'recover' && e.t <= 0) { e.state = 'patrol'; e.cool = 1.4 + Math.random(); }
    // Auf der Insel bleiben.
    const isle = e.isle || {x: 0, z: 0, r: (levels[save.level].mainRadius || 27) - 2}, ox = e.x - isle.x, oz = e.z - isle.z, r = Math.hypot(ox, oz); if (r > isle.r) { e.x = isle.x + ox * isle.r / r; e.z = isle.z + oz * isle.r / r; }
    if (e.state !== 'dash' && d < 1.1 && state.y < 1.6) { state.vx += dx * 4; state.vz += dz * 4; }
    const hover = e.def.fly ? .9 + Math.sin(time * 5 + e.homeX) * .35 : e.kind === 'funke' ? .4 + Math.sin(time * 3 + e.homeX) * .25 : .1 + Math.sin(time * 4 + e.homeX) * .15;
    e.g.position.set(e.x, hover, e.z); e.g.rotation.y = e.state === 'dash' ? Math.atan2(-e.dirX, -e.dirZ) : Math.atan2(e.x - state.x, e.z - state.z);
    e.body.rotation.z = e.state === 'windup' ? Math.sin(time * 50) * .18 : e.state === 'recover' ? Math.sin(time * 8) * .25 : 0;
    e.body.scale.setScalar(1 + e.pulse * 1.4 + (e.state === 'windup' && e.kind === 'funke' ? (1 - e.t / e.def.windup) * .35 : 0));
  }
  for (const o of orbPool) {
    if (o.life <= 0) continue; o.life -= dt; o.m.position.x += o.vx * dt; o.m.position.y += o.vy * dt; o.m.position.z += o.vz * dt;
    if (o.m.position.distanceTo(tmpVec.set(state.x, state.y + 1, state.z)) < .9) { o.life = 0; hurt(o.vx, o.vz); }
    if (o.life <= 0) o.m.visible = false;
  }
}
function strike() {
  if (mode !== 'play' || attackCooldown > 0) return; audioStart();
  attackCooldown = .45; attackTime = .42; sfx.attack();
  const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw), range = attackRange();
  makeGust(state.x, state.y, state.z, state.yaw); for (let k = 1; k <= 3; k++) spark(state.x + fx * k * 1.6, state.y + 1.2, state.z + fz * k * 1.6, k % 2 ? '#ff9a3c' : '#ffd36e', 7);
  const facing = (x, z, r) => { const dx = x - state.x, dz = z - state.z, d = Math.hypot(dx, dz); return d < r && (d < 1.2 || (dx * fx + dz * fz) / d > .6); };
  for (const t of torches) if (!t.lit && Math.abs(state.y - t.y) < 3 && facing(t.x, t.z, range)) { if (!lightLantern(t)) break; }
  for (const e of enemies) if (e.state !== 'dead' && Math.abs(state.y) < 2.7 && facing(e.x, e.z, range)) hitEnemy(e, fx, fz);
  crateHits(c => Math.abs(c.y - state.y) < 2 && facing(c.x, c.z, range + .6));
  catchThief(t => Math.abs(state.y) < 2.5 && facing(t.x, t.z, range * .6));
  for (const o of orbPool) if (o.life > 0 && facing(o.m.position.x, o.m.position.z, 5) && Math.abs(o.m.position.y - state.y - 1) < 2.5) { o.life = 0; o.m.visible = false; spark(o.m.position.x, o.m.position.y, o.m.position.z, '#ffd9c2', 6); }
  if (boss) boss.strike(facing, range);
  updateHUD();
}
// Laternen: normal, stumm (Rätsel noch nicht dran) oder in fester Reihenfolge. Gibt false zurück, wenn weitere Treffer abbrechen sollen.
function lightLantern(t) {
  const L = save.level, rule = quests.lanternRule(L);
  if (rule.mute) { if (time > (lightLantern.muteUntil || 0)) { lightLantern.muteUntil = time + 3; toast('Die Laterne bleibt stumm. Oru weiß vielleicht, warum.'); } return false; }
  if (rule.order && t.id !== rule.order[save.lit[L].length]) {
    for (const o of torches) setLantern(o, false); save.lit[L] = []; sfx.wrong(); toast('Das Lied bricht ab · Morgen im Osten, Abend im Westen, Nacht oben'); persist(); return false;
  }
  setLantern(t, true); save.lit[L].push(t.id); spark(t.x, t.y + 2, t.z, '#c1ffe7', 22);
  rule.order ? (save.lit[L].length === 3 ? sfx.right() : note(523 + save.lit[L].length * 130, .5, .05)) : sfx.right();
  toast(rule.order ? ['Der Morgen erwacht', 'Der Abend antwortet', 'Die Nacht singt mit'][save.lit[L].length - 1] + ' ✧' : `Windlaterne erwacht ✧ ${save.lit[L].length} / 3`);
  persist(); quests.emit({type: 'lantern', level: L}); return true;
}
function setLantern(t, lit) { t.lit = lit; t.light.material = mat(lit ? '#a6ffe0' : '#59647b', true); t.halo.visible = lit; }
function hurt(kx = 0, kz = 0) {
  if (invulnerable > 0 || mode !== 'play') return;
  state.hp--; invulnerable = 1.3; sfx.hurt(); rumble(220, .7); spark(state.x, state.y + 1, state.z, '#ffb4a2'); juice(.07, .4);
  const k = Math.hypot(kx, kz) || 1; state.vx += kx / k * 7; state.vz += kz / k * 7; if (state.onGround) state.vy = 5;
  retrigger($('vignette'), 'hurt');
  if (state.hp <= 0) { state.hp = 0; respawn('Der Wind fängt dich auf. Versuch es noch einmal.'); }
  updateHUD();
}

// ───────── Bosse ─────────
// Erkennbare Phasen, sichtbare Warnungen, faire Ausweichfenster. Tod setzt nur auf den Beginn der aktuellen Phase zurück.
const BOSSES = {
  vesper: {level: 2, hp: 6, name: 'VESPER · DER SAMMLER', intro: 'c3_vesper_intro', center: {x: 0, y: 3, z: -22},
    phases: [{from: 6, waves: 1, open: 2.6, rest: 1.2}, {from: 4, waves: 1, open: 2.3, rest: 2.2, markers: 3, dialog: 'c3_vesper_phase2'}, {from: 2, waves: 2, open: 2.2, rest: 2.0, markers: 2, dialog: 'c3_vesper_phase3'}]},
  stille: {level: 5, hp: 9, name: 'DIE STILLE', intro: 'c6_stille_intro', center: {x: 0, y: 3, z: -22},
    phases: [{from: 9, waves: 1, open: 2.4, rest: 1.4}, {from: 6, anchors: true, dialog: 'c6_stille_phase2'}, {from: 3, waves: 2, open: 3.2, rest: 1.6, markers: 2, dialog: 'c6_stille_phase3'}]}
};
BOSSES.bluete = {level: 6, hp: 8, name: 'DIE NACHTBLÜTE · DER LETZTE SAME', intro: 'c7_bluete_intro', center: {x: 0, y: 3, z: -22},
  phases: [{from: 8, waves: 1, open: 2.6, rest: 1.2}, {from: 5, orbs: 3, open: 2.4, rest: 2.0, dialog: 'c7_bluete_phase2'}, {from: 3, waves: 2, open: 2.2, rest: 1.8, markers: 3, dialog: 'c7_bluete_phase3'}]};
const ANCHORS = [{x: -8, y: 9, z: -16}, {x: 8, y: 9, z: -16}, {x: 0, y: 10, z: -26}];
const inArena = () => Math.abs(state.x) < 5.4 && state.z < -16.7 && state.z > -23.3 && state.y > 2.4;
function makeBoss(id) {
  const def = BOSSES[id], c = def.center, g = new T.Group(); g.position.set(c.x, c.y, c.z); world.add(g);
  let model;
  if (id === 'vesper') { model = dragon('#514e77', '#b6bedb', 2.1); g.add(model); }
  else if (id === 'bluete') {
    model = new T.Group(); const petal = own(new T.MeshStandardMaterial({color: 0x8a5cc4, emissive: 0x4a2a7a, emissiveIntensity: .7, flatShading: true}));
    const stem = new T.Mesh(geos.cylinder, own(new T.MeshStandardMaterial({color: 0x2f5a46, flatShading: true}))); stem.scale.set(.35, 2.2, .35); stem.position.y = 1.1; model.add(stem);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, p = new T.Mesh(geos.cone, petal); p.scale.set(.8, 2.2, .5); p.position.set(Math.cos(a) * 1.3, 2.9, Math.sin(a) * 1.3); p.rotation.z = -Math.cos(a) * 1.1; p.rotation.x = Math.sin(a) * 1.1; model.add(p); }
    const core = new T.Mesh(geos.gem, own(new T.MeshStandardMaterial({color: 0xffe9a8, emissive: 0xffd36b, emissiveIntensity: 1, flatShading: true}))); core.scale.set(.6, .8, .6); core.position.y = 3; model.add(core); model.userData.wings = []; g.add(model);
  }
  else { model = new T.Group(); const darkMat = own(new T.MeshStandardMaterial({color: 0x1d1830, emissive: 0x2c1f55, emissiveIntensity: .6, transparent: true, opacity: .88, flatShading: true})); for (let i = 0; i < 9; i++) { const m = new T.Mesh(geos.ball, darkMat); const a = i / 9 * TAU; m.position.set(Math.cos(a) * 1.6, 2.4 + Math.sin(i * 1.7) * .8, Math.sin(a) * 1.2); m.scale.setScalar(1.2 + (i % 3) * .35); model.add(m); } const captive = dragon('#6a5f9e', '#c9b8f0', .8); captive.position.set(0, 1.8, 0); model.add(captive); model.userData.wings = []; g.add(model); }
  const shield = new T.Mesh(geos.sphere, shieldMat); shield.scale.setScalar(id === 'vesper' ? 3.4 : 4); shield.position.y = 2.2; g.add(shield);
  const b = {id, def, g, model, shield, hp: Math.max(1, save.boss[id] || def.hp), phase: 0, state: 'idle', t: 0, active: false, hit: 0, introDone: false, phaseStart: def.hp, wavesLeft: 0, waveT: 0, markerLeft: 0, markerT: 0, orbT: 0, rise: 0};
  b.phaseIndex = () => { let p = 0; def.phases.forEach((ph, i) => { if (b.hp <= ph.from) p = i; }); return p; };
  b.done = () => save.flags['boss:' + id] === true;
  b.refresh = () => { g.visible = !b.done(); if (b.done()) { b.active = false; b.state = 'idle'; clearAnchors(); } };
  b.start = () => {
    if (!b.introDone) { const [bn, bt] = def.name.split(' · '); showCard('BOSS', bn, bt || '', 4); juice(0, .3, .25); }
    b.active = true; b.phase = b.phaseIndex(); b.phaseStart = def.phases[b.phase].from; b.hp = Math.min(b.hp, b.phaseStart); b.state = 'rest'; b.t = 1.6;
    state.checkpoint = {x: 0, y: 3, z: -17.6}; save.checkpoint = {level: save.level, x: 0, y: 3, z: -17.6};
    if (def.phases[b.phase].anchors) spawnAnchors();
    if (!b.introDone) { b.introDone = true; openDialog(def.intro, quests.lines(def.intro), () => {}); }
  };
  b.onRespawn = () => { if (!b.active) return; b.hp = b.phaseStart; save.boss[id] = b.hp; b.state = 'rest'; b.t = 2.5; b.hit = 0; if (def.phases[b.phase].anchors) spawnAnchors(); };
  b.strike = (facing, range) => {
    if (b.done()) return;
    const c3 = def.center;
    if (def.phases[b.phase].anchors && b.active) {
      for (const a of anchors) if (!a.broken && Math.abs(state.y - a.y) < 2.6 && Math.hypot(state.x - a.x, state.z - a.z) < range && facing(a.x, a.z, range)) {
        a.broken = true; a.m.visible = false; spark(a.x, a.y, a.z, '#d7c8ff', 26); sfx.hit(); damage(1);
      }
      return;
    }
    if (!facing(c3.x, c3.z, range + 1) || Math.abs(state.y - c3.y) > 3.2) return;
    if (!b.active || b.state !== 'open') { if (time > (b.toldT || 0)) { b.toldT = time + 2.5; toast(b.active ? 'Der Schild ist geschlossen · warte, bis er sich öffnet' : (id === 'vesper' ? 'Vespers Rüstung schluckt den Wind.' : 'Die Stille schluckt den Wind.')); } return; }
    if (b.hit > 0) return;
    b.hit = .5; spark(c3.x, c3.y + 2, c3.z, '#fff0c0', 30); sfx.right(); damage(1);
  };
  function damage(n) {
    b.hp = Math.max(0, b.hp - n); save.boss[id] = b.hp; persist(); juice(.14, .45, b.hp <= 0 ? .6 : .18);
    if (b.hp <= 0) { finish(); return; }
    const p = b.phaseIndex();
    if (p !== b.phase) {
      b.phase = p; b.phaseStart = def.phases[p].from; clearEffects(); clearAnchors();
      const ph = def.phases[p]; b.state = 'rest'; b.t = 2;
      if (ph.anchors) spawnAnchors();
      if (ph.dialog) openDialog(ph.dialog, quests.lines(ph.dialog), () => {});
      toast(`Phase ${p + 1} · ${ph.anchors ? 'Zerstöre die Anker über den Aufwinden' : ph.orbs ? 'Zerstreue die Dornenkugeln mit dem Wind' : ph.markers ? 'Achte auf die roten Kreise am Boden' : 'Wellen überspringen'}`);
    } else if (b.state === 'open' && !def.phases[p].anchors) { b.state = 'rest'; b.t = def.phases[p].rest; }
  }
  function finish() {
    b.active = false; b.state = 'idle'; save.flags['boss:' + id] = true; save.boss[id] = 0; clearEffects(); clearAnchors(); g.visible = false;
    spark(def.center.x, def.center.y + 2, def.center.z, '#ffe6a9', 40); sfx.story(); persist(); quests.emit({type: 'boss', id, level: save.level});
  }
  function spawnAnchors() {
    clearAnchors();
    for (const a of ANCHORS) { const m = mesh('gem', '#9b7fe6', a.x, a.y, a.z, .7, 1.1, .7, world, true); const d = makeUpdraft(a.x, a.z, 0, a.y + 1, true); anchors.push({...a, m, d, broken: false}); }
  }
  function clearAnchors() { for (const a of anchors) { world.remove(a.m); world.remove(a.d.g); updrafts = updrafts.filter(u => u !== a.d); } anchors = []; }
  b.update = dt => {
    const c3 = def.center;
    model.position.y = approach(model.position.y, b.rise, 3, dt);
    if (b.done()) return;
    if (!b.active) {
      model.rotation.y = Math.atan2(c3.x - state.x, c3.z - state.z); shield.visible = true;
      if (quests.wants('boss', id, save.level) && inArena() && mode === 'play') b.start();
      return;
    }
    if (dist(state, c3) > 16 && !anchors.length) { b.active = false; b.state = 'idle'; clearEffects(); b.rise = 0; return; }
    const ph = def.phases[b.phase];
    b.t -= dt; b.hit = Math.max(0, b.hit - dt);
    model.rotation.y = Math.atan2(c3.x - state.x, c3.z - state.z);
    (model.userData.wings || []).forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.5 + Math.sin(time * (b.state === 'windup' ? 9 : 3)) * .3));
    shield.visible = b.state !== 'open';
    if (ph.anchors) {
      b.rise = 7; shield.visible = true;
      b.orbT -= dt; if (b.orbT <= 0) { b.orbT = 3.2; b.warnOrb = .8; sfx.warn(); }
      if (b.warnOrb > 0) { b.warnOrb -= dt; model.scale.setScalar(1 + (.8 - b.warnOrb) * .15); if (b.warnOrb <= 0) { model.scale.setScalar(1); fireOrb(c3.x, c3.y + b.rise + 2.4, c3.z, state.x, state.y + 1, state.z, 6); } }
      for (const a of anchors) if (a.m.visible) { a.m.rotation.y = time * 2; a.m.position.y = a.y + Math.sin(time * 2 + a.x) * .2; }
      return;
    }
    b.rise = b.state === 'windup' ? .6 : 0;
    if (b.state === 'rest' && b.t <= 0) { b.state = 'windup'; b.t = .9; sfx.warn(); }
    else if (b.state === 'windup' && b.t <= 0) { b.state = 'waves'; b.wavesLeft = ph.waves; b.waveT = 0; if (ph.orbs) { b.wavesLeft = 0; sfx.boss(); for (let i = 0; i < ph.orbs; i++) fireOrb(c3.x + (i - 1) * 1.4, c3.y + 3, c3.z, state.x + (i - 1) * 2.6, state.y + 1, state.z, 6.2); } }
    else if (b.state === 'waves') {
      b.waveT -= dt;
      if (b.waveT <= 0 && b.wavesLeft > 0) { const m = wavePool.find(w => !w.visible); if (m) { m.visible = true; m.position.set(c3.x, c3.y + .15, c3.z); m.scale.setScalar(1); waves.push({m, r: .5, hit: false}); } sfx.boss(); b.wavesLeft--; b.waveT = .75; }
      if (b.wavesLeft === 0 && b.waveT <= .4) { b.state = 'open'; b.t = ph.open; note(660, .4, .03); }
    } else if (b.state === 'open' && b.t <= 0) { b.state = 'rest'; b.t = ph.rest; b.markerLeft = ph.markers || 0; b.markerT = .3; }
    if (b.state === 'rest' && b.markerLeft > 0) { b.markerT -= dt; if (b.markerT <= 0) { b.markerLeft--; b.markerT = .55; const m = markerPool.find(k => !k.visible); if (m) { m.visible = true; m.position.set(state.x, state.y + .05, state.z); m.scale.setScalar(1.6); markers.push({m, x: state.x, y: state.y, z: state.z, t: 1.1}); sfx.warn(); } } }
  };
  b.refresh();
  return b;
}
function updateBossEffects(dt) {
  if (boss) boss.update(dt);
  const c3 = boss ? boss.def.center : {x: 0, z: -22};
  for (const w of waves) { w.r += dt * 7; w.m.scale.setScalar(w.r / .5); const d = Math.hypot(state.x - c3.x, state.z - c3.z); if (!w.hit && Math.abs(d - w.r) < .65 && state.y < 4.2 && state.y > 1.8) { w.hit = true; hurt(state.x - c3.x, state.z - c3.z); } }
  waves = waves.filter(w => { if (w.r > 30) { w.m.visible = false; return false; } return true; });
  for (const k of markers) { k.t -= dt; k.m.material.opacity = .25 + Math.sin(time * 18) * .2; if (k.t <= 0) { spark(k.x, k.y + .5, k.z, '#ffb38f', 14); whoosh(.25, .06, 400); if (Math.hypot(state.x - k.x, state.z - k.z) < 1.6 && Math.abs(state.y - k.y) < 2) hurt(state.x - k.x, state.z - k.z); k.m.visible = false; } }
  markers = markers.filter(k => k.t > 0);
}

// ───────── Sammeln, Ringe, Story-Objekte, Interaktion ─────────
function updateTrial(dt) {
  const tr = trial; if (!tr || tr.jewel.got && !tr.active) return;
  const near = (o, r) => Math.hypot(state.x - o.x, state.z - o.z) < r && Math.abs(state.y + 1 - o.y) < r;
  if (!tr.active) {
    if (!near(tr.start, 2.8)) return;
    tr.active = true; tr.t = TRIAL_TIME; tr.shown = -1; for (const o of tr.items) { o.got = false; o.m.visible = true; }
    sfx.story(); state.stamina = maxStamina(); toast(`Flugprüfung · 8 Ringe und 4 Sturmballons in ${TRIAL_TIME} Sekunden`); return;
  }
  tr.t -= dt;
  for (const o of tr.items) if (!o.got && near(o, o.kind === 'ring' ? 2.8 : 2.4)) { o.got = true; o.m.visible = false; spark(o.x, o.y, o.z, o.kind === 'ring' ? '#fff2a7' : '#ff9a7a', 16); sfx.right(); state.stamina = maxStamina(); }
  const left = tr.items.filter(o => !o.got).length, sec = Math.ceil(tr.t);
  if (!left) {
    tr.active = false; tr.sm.material.color.setHex(0x60c4a4); Object.assign(tr.jewel, {hidden: false, x: state.x, y: state.y + 1, z: state.z});
    sfx.story(); rumble(220, .6); spark(state.x, state.y + 1, state.z, '#c57bff', 30); toast(`Flugprüfung bestanden in ${Math.round(TRIAL_TIME - tr.t)} s · ein lila Edelstein`); return;
  }
  if (tr.t <= 0) { tr.active = false; for (const o of tr.items) o.m.visible = false; sfx.hit(); toast('Zeit um · Flieg wieder durch den Startring'); return; }
  if (sec !== tr.shown && (sec % 10 === 0 || sec <= 5)) { tr.shown = sec; toast(`Flugprüfung · noch ${sec} s · ${left} übrig`); }
}
function pickups() {
  for (const r of flightRings) if (!r.got && Math.hypot(state.x - r.x, state.z - r.z) < 2.7 && Math.abs(state.y + 1 - r.y) < 2.6) {
    r.got = true; r.m.material.color.setHex(0x60c4a4); save.rings[save.level].push(r.id); state.stamina = maxStamina(); sfx.right(); spark(r.x, r.y, r.z, '#fff2a7', 20);
    toast(`Himmelsring ${save.rings[save.level].length} / 3 · Flügelkraft aufgefüllt`); persist(); quests.emit({type: 'ring', level: save.level});
  }
  for (const g of gems) if (!g.got && Math.hypot(state.x - g.x, state.z - g.z) < FUNKEL_REACH && Math.abs(state.y + .9 - g.y) < 2.2) {
    // Funkel holt Splitter in Reichweite heran; schnell hintereinander gesammelt steigt der Ton (Kette).
    gemCombo = elapsed - lastGemAt < 1.4 ? Math.min(gemCombo + 1, 8) : 0; lastGemAt = elapsed;
    const before = totalGems(); g.got = true; g.m.visible = false; save.collected[save.level].push(g.id); sfx.gem(gemCombo * 2); spark(g.x, g.y, g.z, '#c9ffdd', 7); spark(funkelPos.x, funkelPos.y, funkelPos.z, '#ffe27a', 4);
    const unlocked = story.upgrades.find(u => before < u.gems && totalGems() >= u.gems);
    if (unlocked) { sfx.story(); toast('Neue Fähigkeit · ' + unlocked.text); state.hp = maxHp(); state.stamina = maxStamina(); refreshGlow(); }
    else if (totalGems() % 6 === 0 && state.hp < maxHp()) { state.hp++; toast('Sechs Splitter · Ein Herz aufgefüllt'); }
    persist(); quests.emit({type: 'gem', level: save.level}); updateHUD();
  }
  for (const it of items) if (it.m.visible && Math.hypot(state.x - it.x, state.z - it.z) < 1.5 && Math.abs(state.y + .9 - it.y) < 2) {
    it.m.visible = false; it.b.visible = false; sfx.story(); spark(it.x, it.y, it.z, it.color, 20); toast('Gefunden · ' + it.label); quests.emit({type: 'item', id: it.id, level: save.level}); persist();
  }
}
const PORTAL = {x: 0, z: -21};
// Spieleportale: In jeder Welt führen zwei Tore neben dem Inselstart zu den Highlight-Spielen der Sammlung (gleicher Tab, Spielstand wird vorher gespeichert).
// Bunte Insel und Zotik zeigen bei ?from=aeru einen Rückweg-Knopf zu AERU.
const GAME_PORTALS = [{id: 'bunte', x: -8, z: 17, name: 'Bunte Insel', url: '../bunte-insel/?from=aeru', color: '#ff9ad5', rim: '#ffd36e'},
  {id: 'zotik', x: 8, z: 17, name: 'Zotik', url: '../zotik/?from=aeru', color: '#8fdcff', rim: '#c7a6ff'}];
let gamePortals = [], portalAsk = null, leaving = false;
let swirlTex = null;
function canvasTexture(w, h, draw) {
  const c = document.createElement?.('canvas'); if (!c) return null; c.width = w; c.height = h; const x = c.getContext?.('2d'); if (!x) return null;
  draw(x, w, h); const t = new T.CanvasTexture(c); if (Number(T.REVISION) < 150) t.encoding = T.sRGBEncoding; else t.colorSpace = T.SRGBColorSpace; return t;
}
function buildGamePortals() {
  gamePortals = []; portalAsk = null;
  for (const p of GAME_PORTALS) { const {g, disc} = portalGate(p, Math.atan2(-p.x, 0) * .35); gamePortals.push({...p, g, disc}); }
}
// Tor mit zwei festen Säulen, Wirbelscheibe und Namensschild (Spieleportale und Weltentore).
function portalGate(p, rot) {
  {
  if (!swirlTex) { swirlTex = canvasTexture(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#d8d8d8'); g.addColorStop(1, '#5a5a5a'); x.fillStyle = g; x.fillRect(0, 0, w, w); x.strokeStyle = '#ffffffaa'; x.lineWidth = 5; for (let i = 0; i < 4; i++) { x.beginPath(); for (let a = 0; a < 7; a += .1) { const r = a * 8.5, q = a + i * Math.PI / 2; x.lineTo(64 + Math.cos(q) * r, 64 + Math.sin(q) * r); } x.stroke(); } }); if (swirlTex) shared.add(swirlTex); }
    const g = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = rot; world.add(g);
    for (const s of [-1, 1]) { mesh('box', p.rim, s * 2.4, 2.6, 0, .7, 5.2, .8, g); mesh('box', '#5c5470', s * 2.4, .3, 0, 1.2, .6, 1.2, g); mesh('gem', p.color, s * 2.4, 5.6, 0, .45, .7, .45, g, true); treeColliders.push({x: p.x + Math.cos(g.rotation.y) * s * 2.4, z: p.z - Math.sin(g.rotation.y) * s * 2.4, trunk: .5, trunkTop: 5.3, crown: 1.1, cy: -100, ch: 0, pillar: true}); }
    const top = ring(0, 2.9, 0, 2.3, p.rim, g); top.scale.y = 1.2;
    const disc = new T.Mesh(new T.CircleGeometry(2.1, 40), own(new T.MeshBasicMaterial({color: linearColor(p.color), map: swirlTex, transparent: true, opacity: .88, side: T.DoubleSide, depthWrite: false, toneMapped: false})));
    disposables.push(disc.geometry); disc.position.y = 2.9; disc.scale.y = 1.2; g.add(disc);
    const labelTex = canvasTexture(256, 64, (x, w, h) => { x.fillStyle = '#0b292dcc'; x.beginPath(); x.roundRect ? x.roundRect(4, 6, w - 8, h - 12, 26) : x.rect(4, 6, w - 8, h - 12); x.fill(); x.font = '900 30px Trebuchet MS, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff3d3'; x.fillText(p.name, w / 2, h / 2 + 1); });
    if (labelTex) { own(labelTex); const sp = new T.Sprite(own(new T.SpriteMaterial({map: labelTex, transparent: true, depthWrite: false, toneMapped: false}))); sp.scale.set(4, 1, 1); sp.position.y = 6.7; g.add(sp); }
    return {g, disc};
  }
}
function findNear() {
  let found = null, nd = 3.7;
  for (const n of npcs.values()) { if (!n.present) continue; const d = dist(state, n); if (d < nd && Math.abs(state.y - n.y) < 2) { found = n; nd = d; } }
  if (!found && dist(state, PORTAL) < 3.8 && state.y > 2) found = 'portal';
  if (!found) for (const p of gamePortals) if (dist(state, p) < 3 && state.y < 3) found = p;
  return found;
}
// Erst nachfragen, beim zweiten Druck reisen – so verlässt niemand AERU aus Versehen.
function enterGamePortal(p) {
  if (leaving) return;
  if (!portalAsk || portalAsk.id !== p.id || time - portalAsk.t > 5) { portalAsk = {id: p.id, t: time}; sfx.portal(); toast(p.name + ' · Nochmal ' + actionKey('talk') + ' drücken zum Reisen. Dein Spielstand wird gespeichert.'); return; }
  leaving = true; portalAsk = null; persist(); sfx.portal(); retrigger($('fade'), 'on'); toast('Auf ins Spiel ' + p.name + ' …');
  const url = TEST ? p.url : new URL(p.url, location.href).href;
  if (TEST) { window.__aeruNavigate = url; leaving = false; return; }
  setTimeout(() => { location.href = url; }, 650);
}
function talk() {
  if (mode === 'dialog') { advance(); return; }
  if (mode !== 'play' || !near) return; audioStart();
  if (near.url) { enterGamePortal(near); return; }
  if (near === 'portal') {
    if (save.cores[save.level]) { sfx.portal(); travel((save.level + 1) % LEVEL_COUNT); }
    else openDialog('gate_closed', quests.lines('gate_closed'), () => {});
    return;
  }
  const n = near; n.g.rotation.y = Math.atan2(n.x - state.x, n.z - state.z);
  quests.talk(n.id);
}
function travel(index, arrive = null) {
  if (index < 0 || index >= LEVEL_COUNT || !(index === 0 || save.cores[index - 1])) return false;
  persist(); resetDialogs(); $('pauseMenu').hidden = true; save.checkpoint = arrive ? {level: index, ...arrive} : null; mode = 'play'; clearInput(); buildLevel(index); persist(); quests.refresh(); return true;
}



// ───────── Trophäen ─────────
// Wie auf der Konsole: Freischalten mit Einblendung, Liste im Tagebuch. Gespeichert als Flag „trophy:<id>“ im Spielstand.
const sideQuests = () => story.quests.filter(q => q.kind === 'side'), sideDone = () => sideQuests().filter(q => quests.status(q.id) === 'done').length;
const coreCount = () => save.cores.filter(Boolean).length, freedCount = () => (save.dragons || []).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
const visitedCount = () => Object.keys(save.flags).filter(k => k.startsWith('visit:')).length;
const TROPHIES = [
  ['funke', 'Erster Funke', 'Den ersten Himmelssplitter gefunden', () => [totalGems(), 1]],
  ['sammler', 'Splittersammler', '50 Himmelssplitter gesammelt', () => [totalGems(), 50]],
  ['splitter', 'Splitterkönig', 'Alle Himmelssplitter gesammelt', () => [totalGems(), TOTAL_GEMS]],
  ['truhe', 'Truhenfinder', 'Die erste Himmelstruhe geöffnet', () => [totalChests(), 1]],
  ['himmel', 'Himmelsherr', 'Alle Himmelstruhen geöffnet', () => [totalChests(), TOTAL_CHESTS]],
  ['juwel', 'Edelsteinjäger', 'Alle Edelsteine einer Welt gefunden', () => [jewelTotal() && jewelValue() >= jewelTotal() ? 1 : 0, 1]],
  ['ring', 'Ringflieger', 'Durch einen Himmelsring geflogen', () => [save.rings.some(r => r.length) ? 1 : 0, 1]],
  ['drachen', 'Kristallretter', 'Zehn Kristalldrachen befreit', () => [freedCount(), 10]],
  ['vesper', 'Zugehört', 'Vesper in der Sternenwarte gestellt', () => [save.flags['boss:vesper'] ? 1 : 0, 1]],
  ['stille', 'Offener Himmel', 'Die Stille befreit', () => [save.flags['boss:stille'] ? 1 : 0, 1]],
  ['bluete', 'Morgenschein', 'Die Nachtblüte zum Blühen gebracht', () => [save.flags['boss:bluete'] ? 1 : 0, 1]],
  ['kerne3', 'Kernkraft', 'Drei Leuchtkerne entfacht', () => [coreCount(), 3]],
  ['kerne', 'Sieben Lichter', 'Alle Leuchtkerne entfacht', () => [coreCount(), LEVEL_COUNT]],
  ['helfer', 'Hilfsbereit', 'Drei Nebenaufträge erledigt', () => [sideDone(), 3]],
  ['herz', 'Herz für alle', 'Alle Nebenaufträge erledigt', () => [sideDone(), sideQuests().length]],
  ['reise', 'Weltenbummler', 'Alle Welten besucht', () => [visitedCount(), LEVEL_COUNT]]
];
let trophyQueue = [], trophyUntil = 0, trophyTimer = 0;
function checkTrophies() {
  if (!save?.__live) return;
  for (const [id, name, text, prog] of TROPHIES) { if (save.flags['trophy:' + id]) continue; const [have, need] = prog(); if (have >= need) { save.flags['trophy:' + id] = true; trophyQueue.push([name, text]); persist(); } }
}
function showTrophies() {
  if (trophyUntil && time > trophyUntil) { trophyUntil = 0; $('trophy').hidden = true; }
  if (trophyUntil || !trophyQueue.length || mode === 'cine') return;
  const [name, text] = trophyQueue.shift(); setText('trophyName', name); setText('trophyText', text);
  const el = $('trophy'); el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  trophyUntil = time + 4.2; chord([660, 880, 1320], .5, .03); rumble(120, .3);
}
function trophyJournal() {
  const got = TROPHIES.filter(([id]) => save.flags['trophy:' + id]).length;
  return `<div class="jChapter"><h3>Trophäen · ${got} / ${TROPHIES.length}</h3><ul class="jTrophies">${TROPHIES.map(([id, name, text, prog]) => { const done = !!save.flags['trophy:' + id], [have, need] = prog(); return `<li class="${done ? 'done' : ''}"><b>${done ? '🏆' : '○'} ${esc(name)}</b>${esc(text)}${!done && need > 1 ? ` · ${Math.min(have, need)}/${need}` : ''}</li>`; }).join('')}</ul></div>`;
}

// ───────── Kino: Prolog, Kapitelkarten, Bossauftritte, Dialogkamera ─────────
// Kinosequenzen fahren die Kamera auf festen Bahnen (weich beschleunigt) und zeigen Erzählertext zwischen Kinobalken.
// Leertaste/Enter/Tippen: nächste Einstellung; Esc oder „Überspringen“: alles überspringen.
let cine = null, cardUntil = 0;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function prologueShots() {
  const sx = state.x, sy = state.y, sz = state.z;
  return [
    {label: 'DIE STERNENINSELN', text: 'Über dem Wolkenmeer schweben die Sterneninseln. Ihr Wind trägt sie, seit es Himmel gibt.', from: [-70, 46, 70], to: [40, 40, 78], look: [0, 0, 0], dur: 7},
    {label: 'DIE LEUCHTKERNE', text: 'Sieben Leuchtkerne nähren diesen Wind – einer für jede Insel. Solange sie leuchten, fliegt jeder Drache frei.', from: [46, 24, -2], to: [18, 15, -40], look: [PORTAL.x, 5, PORTAL.z], dur: 7},
    {label: 'DIE STILLE', text: 'Doch seit drei Nächten wird der Wind leiser. Laternen erlöschen. Die Alten erstarren zu Kristall. Niemand weiß, warum.', from: [-30, 10, 44], to: [-8, 6, 34], look: [sx, sy + 1, sz], dur: 7.5},
    {label: 'AERU', text: 'In den Windwiesen schläft ein junger Drache. Er ist klein, er ist mutig – und er hat noch Flügel.', from: [sx + 6, sy + 3.5, sz + 8], to: [sx + 2.2, sy + 1.8, sz + 4.2], look: [sx, sy + .8, sz], dur: 6.5}
  ];
}
function playCine(shots, done) {
  if (!shots.length) { done?.(); return; }
  cine = {shots, i: 0, t: 0, done}; mode = 'cine'; clearInput(); document.body.classList.add('cine'); $('cine').hidden = false; showHUD(false); showShot();
}
function showShot() { const sh = cine.shots[cine.i]; setText('cineLabel', sh.label || ''); setText('cineText', sh.text); retrigger($('cineText'), 'on'); speakLine({text: sh.text, who: 'erzaehler'}); }
function nextShot() { if (!cine) return; if (++cine.i >= cine.shots.length) { endCine(); return; } cine.t = 0; note(520, .08, .015); showShot(); }
function endCine() {
  if (!cine) return; const c = cine; cine = null; speakLine(null); $('cine').hidden = true; document.body.classList.remove('cine');
  mode = 'play'; showHUD(true); last = performance.now(); c.done?.();
}
function updateCine(dt) {
  const sh = cine.shots[cine.i]; cine.t += dt; const k = ease(Math.min(1, cine.t / sh.dur));
  camera.position.set(sh.from[0] + (sh.to[0] - sh.from[0]) * k, sh.from[1] + (sh.to[1] - sh.from[1]) * k, sh.from[2] + (sh.to[2] - sh.from[2]) * k);
  camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);
  if (cine.t >= sh.dur + 1.2) nextShot();
}
// Karte über dem Spiel (blockiert nichts): Kapitelbeginn, Rückblick beim Fortsetzen, Bossauftritt.
function showCard(label, title, text, seconds = 4.8) {
  setText('ccLabel', label); setText('ccTitle', title); setText('ccText', text || ''); cardUntil = time + seconds;
  const el = $('chapterCard'); el.hidden = false; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}
function chapterCards(o) {
  if (!o || mode !== 'play' || cine) return;
  const c = o.quest.chapter, key = 'card:' + c; if (save.flags[key]) return;
  save.flags[key] = true; persist(); sfx.story();
  showCard('KAPITEL ' + (c + 1), story.chapters[c].title, o.quest.why);
}
function recapCard() {
  let lastDone = -1; story.chapters.forEach((ch, c) => { if (quests.chapterDone(c)) lastDone = c; });
  if (lastDone < 0) return;
  for (let c = 0; c <= lastDone; c++) save.flags['card:' + c] = true;
  showCard('BISHER GESCHAH', story.chapters[lastDone].title, story.chapters[lastDone].summary, 7.5);
}
// Dialogkamera: Über die Schulter des Zuhörers auf den Sprecher, mit Kinobalken. Nur wenn die Figur in der Nähe steht.
let dialogFocus = null; const dialogShot = {key: '', ok: false}, shotRay = new T.Raycaster(), rayDir = new T.Vector3();
function shotClear(from, to, npc) {
  if (typeof shotRay.intersectObjects !== 'function' || !world.children) return true;
  rayDir.subVectors(to, from); const len = rayDir.length(); if (!len) return false; rayDir.divideScalar(len);
  shotRay.set(from, rayDir); shotRay.far = len + .6; shotRay.camera = camera;
  // Gras, Boden und Wege nicht prüfen (das Gelände deckt heightAt ab) – spart auf dem Handy viel Rechenzeit.
  const ground = new Set(groundMats.values()), targets = world.children.filter(o => !(o.isInstancedMesh && o.count > 1500) && !ground.has(o.material) && !o.isPoints);
  const hits = []; for (const t of targets) { if (t.visible === false) continue; try { shotRay.intersectObject(t, true, hits); } catch {} }
  for (const h of hits) { let o = h.object, mine = false; while (o) { if (o === player || o === npc.g) { mine = true; break; } o = o.parent; } if (!mine && h.object.visible !== false) return false; }
  return true;
}
const camFocus = new T.Vector3(), camLook = new T.Vector3();
function dialogCamera(dt) {
  if (mode !== 'dialog' || !dialogCurrent || settings.reducedMotion) { document.body.classList.toggle('talking', false); return false; }
  const line = dialogCurrent.lines[dialogIndex]; if (!line) return false;
  if (line.who !== 'aeru') { const n = npcs.get(line.who); if (n?.present) dialogFocus = n; }
  const n = dialogFocus; if (!n || !n.present || dist(state, n) > 14 || dist(state, n) < .6) { document.body.classList.toggle('talking', false); return false; }
  document.body.classList.toggle('talking', true);
  // Zweier-Einstellung von der Seite: beide im Bild, der Sprecher etwas näher an der Bildmitte. Die Seite wird je Zeile einmal
  // per Strahl geprüft (Bäume, Säulen, Tore, Gelände); ist keine Seite frei, bleibt die normale Kamera.
  const aeruTalks = line.who === 'aeru', dx = n.x - state.x, dz = n.z - state.z, L = Math.max(.6, Math.hypot(dx, dz)), ux = dx / L, uz = dz / L;
  const mx = (state.x + n.x) / 2, mz = (state.z + n.z) / 2, my = Math.max(state.y, n.y), lean = aeruTalks ? -1 : 1;
  const k = .62, tx = aeruTalks ? state.x * k + n.x * (1 - k) : n.x * k + state.x * (1 - k), tz = aeruTalks ? state.z * k + n.z * (1 - k) : n.z * k + state.z * (1 - k);
  camLook.set(tx, my + 1.3, tz);
  const key = dialogCurrent.id + ':' + dialogIndex;
  if (dialogShot.key !== key) {
    dialogShot.key = key; dialogShot.ok = false;
    for (const [side, dd] of [[1, 1], [-1, 1], [1, .7], [-1, .7]]) {
      const dist0 = (4.2 + L * .55) * dd; tmpVec.set(mx - uz * dist0 * side - ux * lean * 1.4, my + 2.2, mz + ux * dist0 * side - uz * lean * 1.4);
      tmpVec.y = Math.max(tmpVec.y, heightAt(tmpVec.x, tmpVec.z) + 1.2, floorAt(tmpVec.x, tmpVec.z, my + 3) + 1.2);
      if (shotClear(camLook, tmpVec, n)) { camFocus.copy(tmpVec); dialogShot.ok = true; break; }
    }
    if (dialogShot.ok && camera.position.distanceTo(camFocus) > 6) camera.position.copy(camFocus);
  }
  if (!dialogShot.ok) { document.body.classList.toggle('talking', false); return false; }
  camera.position.lerp(camFocus, 1 - Math.exp(-dt * 3.5)); camera.lookAt(camLook);
  return true;
}

// ───────── Kamera ─────────
function updateCamera(dt) {
  windUniform.value = time;
  tmpVec.set(state.x, state.y, state.z); visualPosition.lerp(tmpVec, 1 - Math.exp(-dt * 24)); player.position.copy(visualPosition);
  if (dialogCamera(dt)) return;
  // Kamerahilfe: Rückkehr hinter Aeru, wenn der Spieler die Kamera eine Weile nicht bewegt hat.
  if (settings.camAssist && time > camManualUntil && mode === 'play') {
    const input = inputDirection(), moving = Math.hypot(state.vx, state.vz) > 2;
    if (moving && (state.flight || Math.abs(input.x) < .35)) { const diff = Math.atan2(Math.sin(state.yaw - camYaw), Math.cos(state.yaw - camYaw)); camYaw += diff * (1 - Math.exp(-dt * (state.flight ? 1.4 : .7))); }
  }
  const lookY = visualPosition.y + 1.4 + (state.flight ? .6 : 0);
  cameraTarget.x = approach(cameraTarget.x, visualPosition.x, 9, dt); cameraTarget.y = approach(cameraTarget.y, lookY, 6, dt); cameraTarget.z = approach(cameraTarget.z, visualPosition.z, 9, dt);
  const distance = camDist + (state.flight ? 2.5 : 0), pitch = camPitch + (state.flight ? .05 : 0);
  cameraGoal.set(cameraTarget.x + Math.sin(camYaw) * distance * Math.cos(pitch * .5), cameraTarget.y + 1.7 + Math.sin(pitch) * distance, cameraTarget.z + Math.cos(camYaw) * distance * Math.cos(pitch * .5));
  // Hindernisse: Die Kamera bleibt über Boden und Plattformen und kriecht nicht in Inseln.
  // Baumkronen zwischen Aeru und Kamera: Die Kamera rückt davor, statt im Laub zu stecken.
  for (const t of treeColliders) {
    const ox = cameraTarget.x - t.x, oy = cameraTarget.y - t.cy, oz = cameraTarget.z - t.z, R = t.crown + .6;
    const dx = cameraGoal.x - cameraTarget.x, dy = cameraGoal.y - cameraTarget.y, dz = cameraGoal.z - cameraTarget.z;
    const a = dx * dx + dy * dy + dz * dz, b = 2 * (ox * dx + oy * dy + oz * dz), c = ox * ox + oy * oy + oz * oz - R * R, disc = b * b - 4 * a * c;
    if (c > 0 && disc > 0) { const hit = (-b - Math.sqrt(disc)) / (2 * a); if (hit > 0 && hit < 1) { const k = Math.max(.55, hit); cameraGoal.set(cameraTarget.x + dx * k, cameraTarget.y + dy * k, cameraTarget.z + dz * k); if (hit < .55) cameraGoal.y = Math.min(cameraTarget.y + 9, Math.max(cameraGoal.y, t.cy + R + .4)); } }
  }
  // Gelände zwischen Aeru und Kamera (Hang, Hochfläche): Die Kamera hebt sich darüber, statt im Hang zu stecken.
  cameraGoal.y = Math.max(cameraGoal.y, heightAt(cameraGoal.x, cameraGoal.z) + .9, heightAt((cameraGoal.x + cameraTarget.x) / 2, (cameraGoal.z + cameraTarget.z) / 2) + .6);
  const ground = floorAt(cameraGoal.x, cameraGoal.z, cameraTarget.y + 2.5);
  if (cameraGoal.y < ground + .9) cameraGoal.y = ground + .9;
  camera.position.lerp(cameraGoal, 1 - Math.exp(-dt * 9));
  if (camera.position.y < ground + .6) camera.position.y = ground + .6;
  camera.position.y = Math.max(camera.position.y, heightAt(camera.position.x, camera.position.z) + .5);
  for (const t of treeColliders) {
    const ox = camera.position.x - t.x, oy = camera.position.y - t.cy, oz = camera.position.z - t.z, d = Math.hypot(ox, oy, oz), R = t.crown + .4;
    if (d < R && d > 0) camera.position.set(t.x + ox / d * R, t.cy + oy / d * R, t.z + oz / d * R);
  }
  // Tempo-Gefühl: Blickfeld weitet sich beim Ansturm, im Schwung-Ring und bei schnellem Flug; Wackeln nach Treffern.
  const baseFov = innerHeight > innerWidth ? 58 : 52, kick = settings.reducedMotion ? 0 : (state.charge > 0 ? 7 : 0) + (state.boost > 0 ? 9 : 0) + (state.flight ? Math.min(5, Math.hypot(state.vx, state.vz) * .35) : 0);
  fx.fov = approach(fx.fov, kick, 4, dt); if (Math.abs(camera.fov - baseFov - fx.fov) > .02) { camera.fov = baseFov + fx.fov; camera.updateProjectionMatrix(); }
  if (fx.shake > .002) { camera.position.x += (Math.random() - .5) * fx.shake; camera.position.y += (Math.random() - .5) * fx.shake * .7; camera.position.z += (Math.random() - .5) * fx.shake; fx.shake *= Math.exp(-dt * 9); }
  camera.lookAt(cameraTarget);
}

// ───────── Oberfläche ─────────
const uiCache = new Map();
function setText(id, v) { if (uiCache.get(id) !== v) { uiCache.set(id, v); const el = $(id); if (el) el.textContent = v; } }
function retrigger(el, cls) { if (settings.reducedMotion && cls !== 'on') return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function setCount(id, v) { const old = uiCache.get(id); setText(id, v); if (old !== undefined && old !== v) retrigger($(id), 'bump'); }
// Weltkarte beim Betreten einer Insel (ersetzt den Ladehinweis: der Aufbau selbst dauert nur Millisekunden).
function worldCard(index) {
  const cfg = levels[index]; setText('worldNo', 'WELT ' + (index + 1) + ' VON ' + LEVEL_COUNT); setText('worldName', cfg.name.replace(/^\d+ · /, '')); setText('worldTitle', cfg.title);
  const el = $('worldCard'); el.style.setProperty?.('--accent', cfg.accent); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}
function toast(text) { $('toast').textContent = text; $('toast').classList.add('show'); toastUntil = time + 3.6; }
function focusFirst(...ids) { const el = ids.map($).find(e => e && !e.hidden && !e.disabled); el?.focus(); }
let currentTarget = null;
function objectiveTarget(o) {
  if (!o) return null;
  if (o.level !== save.level) return save.cores[save.level] ? {x: PORTAL.x, y: 5, z: PORTAL.z, label: 'Sternentor'} : null;
  const g = o.goal, nearest = list => list.sort((a, b) => dist(state, a) - dist(state, b))[0] || null;
  switch (g.type) {
    case 'talk': { const n = npcs.get(g.npc); return n?.present ? {x: n.x, y: n.y + 2, z: n.z, label: n.name} : null; }
    case 'lantern': { const rule = quests.lanternRule(save.level); const open = torches.filter(t => !t.lit && (!rule.order || t.id === rule.order[save.lit[save.level].length])); const t = nearest(open); return t && {x: t.x, y: t.y + 2, z: t.z, label: 'Windlaterne'}; }
    case 'ring': { const r = nearest(flightRings.filter(r => !r.got)); return r && {x: r.x, y: r.y, z: r.z, label: 'Himmelsring'}; }
    case 'enemy': { const e = nearest(enemies.filter(e => e.state !== 'dead' && (!g.kind || e.kind === g.kind))); return e && {x: e.x, y: 1, z: e.z, label: ENEMY[e.kind].label}; }
    case 'item': { const it = nearest(items.filter(i => i.m.visible)); return it && {x: it.x, y: it.y, z: it.z, label: it.label}; }
    case 'gem': { const gm = nearest(gems.filter(x => !x.got && g.ids.includes(x.id))); return gm && {x: gm.x, y: gm.y, z: gm.z, label: 'Splitter'}; }
    case 'boss': return {x: 0, y: 3, z: -18.5, label: 'Oberes Tor'};
    case 'dragons': { const d = nearest(dragonStatues.filter(d => !d.freed)); return d && {x: d.x, y: 3, z: d.z, label: d.name + ' · Kristalldrache'}; }
    case 'arrive': return save.cores[save.level] ? {x: PORTAL.x, y: 5, z: PORTAL.z, label: 'Sternentor'} : null;
  }
  return null;
}
let hudSig = '', hudChanged = 0, questSig = '', questChanged = 0;
function updateHUD() {
  if (!save || !state) return;
  setCount('gems', totalGems()); setCount('cores', save.cores.filter(Boolean).length); setCount('chests', totalChests());
  setCount('jewels', jewelValue()); setText('jewelMax', '/' + jewelTotal()); setText('gemMax', '/' + TOTAL_GEMS); setText('coreMax', '/' + LEVEL_COUNT); setText('chestMax', '/' + TOTAL_CHESTS);
  const max = maxHp(); setText('health', '♥'.repeat(clamp(state.hp, 0, max)) + '♡'.repeat(max - clamp(state.hp, 0, max)));
  $('health').setAttribute('aria-label', `Lebensenergie ${state.hp} von ${max}`);
  setText('region', levels[save.level].name);
  const o = quests.mainObjective();
  chapterCards(o);
  let label, title, detail, why = '';
  if (o) {
    label = `KAPITEL ${o.quest.chapter + 1} · ${story.chapters[o.quest.chapter].title.toUpperCase()}`;
    title = o.step.text; why = o.quest.why;
    detail = (o.need ? `${o.have} / ${o.need} · ` : '') + (o.level !== save.level ? (save.cores[save.level] ? 'Weiter durch das Sternentor' : 'Reise über die Inselwahl im Pausenmenü') : (o.step.hint || ''));
    if (o.step.goal.type === 'boss' && boss?.active) { title = boss.def.name.split(' · ')[0] + ' · Phase ' + (boss.phase + 1); detail = boss.def.phases[boss.phase].anchors ? 'Flieg in den Aufwinden zu den Ankern und triff sie.' : 'Wellen überspringen · Windstoß bei offenem Schild'; }
  } else if (quests.storyComplete()) {
    label = 'FREIES SPIEL'; title = 'Der Himmel gehört allen';
    detail = `${totalGems()} / ${TOTAL_GEMS} Splitter · Nebenaufträge ${story.quests.filter(q => q.kind === 'side' && quests.status(q.id) === 'done').length} / ${story.quests.filter(q => q.kind === 'side').length}`;
  } else { label = 'REISE'; title = 'Unterwegs'; detail = ''; }
  const side = quests.sideObjectives(save.level)[0];
  // Ruhiges HUD wie auf der Konsole: Zähler blenden sich aus, wenn sich nichts ändert; das Ziel bleibt, Erklärung nur bei Neuem.
  const sig = totalGems() + ':' + totalChests() + ':' + jewelValue() + ':' + coreCount() + ':' + state.hp;
  if (sig !== hudSig) { hudSig = sig; hudChanged = time; } if (title !== questSig) { questSig = title; questChanged = time; }
  $('hud').classList.toggle('idle', mode === 'play' && time - hudChanged > 9 && !boss?.active);
  $('quest').classList.toggle('quiet', time - questChanged > 12);
  setText('questLabel', label); setText('objective', title); setText('detail', detail); setText('why', why);
  setText('sideObjective', side ? '◇ ' + side.quest.title + ': ' + side.step.text + (side.need ? ` (${side.have}/${side.need})` : '') : '');
  currentTarget = settings.guide ? objectiveTarget(o) : null;
  $('compass').hidden = !currentTarget;
  $('bossHud').hidden = !boss?.active;
  if (boss?.active) { $('bossBar').style.width = (boss.hp / boss.def.hp * 100) + '%'; setText('bossName', boss.def.name); const ph = boss.def.phases[boss.phase]; setText('bossHint', ph.anchors ? `ANKER ${anchors.filter(a => !a.broken).length} · in den Aufwinden zerstören` : boss.state === 'open' ? 'SCHILD OFFEN · Windstoß!' : boss.state === 'windup' ? 'ACHTUNG · Welle kommt – springen!' : 'Ausweichen und abwarten'); }
}
function updateCompass() {
  if (!currentTarget) { beam.visible = false; return; }
  const dx = currentTarget.x - state.x, dz = currentTarget.z - state.z, d = Math.hypot(dx, dz), dy = currentTarget.y - state.y;
  // Pfeil relativ zur Blickrichtung der Kamera: oben = geradeaus.
  const rel = Math.atan2(dx, dz) - camYaw - Math.PI;
  $('compassArrow').style.transform = `rotate(${-rel}rad)`;
  setText('compassText', `${currentTarget.label} · ${Math.round(d)} m${dy > 3 ? ' · höher' : dy < -3 ? ' · tiefer' : ''}`);
  beam.visible = d > 4; beam.position.set(currentTarget.x, currentTarget.y + 15, currentTarget.z);
}
function showHUD(on) {
  for (const id of ['hud', 'quest', 'map', 'desktopHelp', 'flightHud']) $(id).hidden = !on;
  const touch = 'ontouchstart' in window || matchMedia('(pointer:coarse)').matches;
  $('touch').hidden = !(on && touch); refreshPadUI();
  if (!on) { $('compass').hidden = true; $('bossHud').hidden = true; $('prompt').hidden = true; beam.visible = false; }
}
let mapTimer = 0;
function drawMap() {
  const c = $('map').getContext('2d'), s = .78; if (!c.translate) return;
  c.clearRect(0, 0, 160, 160); c.save(); c.translate(80, 80);
  c.fillStyle = '#9fc4b333'; c.beginPath(); c.arc(0, 0, (levels[save.level].mainRadius || 27) * s, 0, TAU); c.fill();
  for (const [x, z, r] of [[37, 2, 7], [-36, -5, 6], ...[...regions, hub].filter(Boolean).map(rg => [rg.x, rg.z, rg.r])]) { c.beginPath(); c.arc(x * s, z * s, r * s, 0, TAU); c.fill(); }
  for (const rg of [...regions, hub].filter(Boolean)) { const {a, b} = rg.bridge; rg.axis === 'x' ? c.fillRect(Math.min(a, b) * s, (rg.at - 2) * s, Math.abs(b - a) * s, 4 * s) : c.fillRect((rg.at - 2) * s, Math.min(a, b) * s, 4 * s, Math.abs(b - a) * s); }
  const dot = (x, z, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x * s, z * s, r, 0, TAU); c.fill(); };
  if (trial && (!trial.jewel.got || trial.active)) { dot(trial.start.x, trial.start.z, 2.4, '#ff9ad0'); if (trial.active) trial.items.forEach(o => { if (!o.got) dot(o.x, o.z, 1.8, '#ff9ad0'); }); }
  flightRings.filter(r => !r.got).forEach(r => dot(r.x, r.z, 3, '#ffe188')); gems.filter(g => !g.got).forEach(g => dot(g.x, g.z, 1.6, '#b5f7d1')); jewels.filter(j => !j.got && !j.hidden).forEach(j => dot(j.x, j.z, 1.2, JEWEL[j.kind].c));
  dragonStatues.forEach(d => dot(d.x, d.z, 2.6, d.freed ? '#ffd98a' : '#bfe6ff')); worldGates.forEach(g => dot(g.x, g.z, 3, g.color)); if (thief && !thief.caught) dot(thief.x, thief.z, 2.4, '#8fe06a');
  torches.forEach(t => dot(t.x, t.z, 3, t.lit ? '#c0fadb' : '#eeaa73')); for (const n of npcs.values()) if (n.present) dot(n.x, n.z, 2.6, npcMarker(n.id) || '#fff0b4');
  items.filter(i => i.m.visible).forEach(i => dot(i.x, i.z, 3.4, i.color)); dot(0, -21, 4, save.cores[save.level] ? '#fff0a7' : '#9e9bba');
  if (currentTarget) { c.strokeStyle = '#ffe39a'; c.lineWidth = 2; c.beginPath(); c.arc(currentTarget.x * s, currentTarget.z * s, 6, 0, TAU); c.stroke(); }
  c.translate(state.x * s, state.z * s); c.rotate(-state.yaw); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -6); c.lineTo(-4, 4); c.lineTo(4, 4); c.closePath(); c.fill(); c.restore();
}

// Dialoge: Warteschlange ohne Doppelstarts, Überspringen bei bekannten Gesprächen, Pause-sicher.
let dialogQueue = [], dialogCurrent = null, dialogIndex = 0, typing = null;
function openDialog(id, lines, done) {
  if (dialogCurrent?.id === id || dialogQueue.some(d => d.id === id)) return;
  dialogQueue.push({id, lines, done});
  if (!dialogCurrent) nextDialog();
}
function nextDialog() {
  dialogCurrent = dialogQueue.shift() || null;
  if (!dialogCurrent) return;
  clearInput(); dialogIndex = 0; dialogFocus = null; dialogShot.key = ''; if (mode === 'play') mode = 'dialog';
  $('dialog').hidden = false; $('prompt').hidden = true; $('skip').hidden = !save.seen[dialogCurrent.id];
  showLine(); if (!TEST) $('next').focus();
}
// Sprachausgabe: Dialogzeilen vorlesen (Gerätestimme, Deutsch). Drachen sprechen tiefer, Funkel und Kinder höher. Abschaltbar in den Einstellungen.
const VOICE_PITCH = {drache: .7, vesper: .6, stille: .5, pip: 1.35};
function speakLine(line) {
  const sy = window.speechSynthesis; if (!sy || typeof SpeechSynthesisUtterance !== 'function') return;
  try { sy.cancel(); if (!settings.voice || !line) return; const u = new SpeechSynthesisUtterance(line.text); u.lang = 'de-DE'; u.rate = 1.02; u.pitch = VOICE_PITCH[line.who] || 1; u.volume = settings.volume; const v = sy.getVoices?.().find(x => /^de/i.test(x.lang)); if (v) u.voice = v; sy.speak(u); } catch {}
}
function showLine() {
  const line = dialogCurrent.lines[dialogIndex]; speakLine(line);
  setText('speaker', line.name); setText('role', line.role); $('portrait').textContent = line.portrait;
  $('portrait').dataset.who = line.who;
  typing = settings.reducedMotion || settings.textSpeed === 'sofort' ? null : {text: line.text, t: time, n: -1};
  $('speech').textContent = typing ? '' : line.text;
  $('next').textContent = dialogIndex === dialogCurrent.lines.length - 1 ? 'Weiter ▸' : 'Weiter ▾';
}
function advance() {
  if (mode !== 'dialog' || !dialogCurrent) return;
  if (typing) { $('speech').textContent = typing.text; typing = null; return; }
  note(440, .07, .02);
  if (++dialogIndex < dialogCurrent.lines.length) { showLine(); return; }
  closeDialog();
}
function closeDialog() {
  const d = dialogCurrent; dialogCurrent = null; typing = null; speakLine(null); if (d && story.dialogs[d.id]) save.seen[d.id] = 1;
  $('dialog').hidden = true; document.body.classList.remove('talking'); if (mode === 'dialog') mode = 'play';
  d?.done?.();
  if (dialogQueue.length) nextDialog();
  else if (endingPending && mode === 'play') { endingPending = false; showEnding(); }
  updateHUD();
}
function skipDialog() { if (mode !== 'dialog' || !dialogCurrent || !save.seen[dialogCurrent.id]) return; closeDialog(); }
// Abgebrochene Dialoge (Inselwechsel, Titelbild) geben ihre Questschritte frei, damit nichts dauerhaft blockiert.
function resetDialogs() { dialogQueue = []; dialogCurrent = null; typing = null; $('dialog').hidden = true; endingPending = false; quests?.cancel(); }

// Pausenmenü mit Reiter: Reise · Tagebuch · Einstellungen.
function pause(tab = 'travelTab') {
  if (mode !== 'play' && mode !== 'dialog') return;
  pausedFrom = mode; mode = 'pause'; clearInput(); persist(); hudChanged = questChanged = time;
  $('pauseMenu').hidden = false; $('dialog').hidden = true; showTab(tab);
  for (let i = 0; i < LEVEL_COUNT; i++) { const b = $('travel' + i); b.disabled = !(i === 0 || save.cores[i - 1]); b.textContent = levels[i].name + (save.cores[i] ? ' ✓' : ''); }
  if (!TEST) $('resume').focus();
}
function resume() {
  if (mode !== 'pause') return;
  mode = pausedFrom === 'dialog' && dialogCurrent ? 'dialog' : 'play'; $('pauseMenu').hidden = true; if (mode === 'dialog') $('dialog').hidden = false; last = performance.now();
}
function showTab(id) {
  for (const t of ['travelTab', 'journalTab', 'settingsTab']) { $(t).hidden = t !== id; $(t + 'Button').classList.toggle('sel', t === id); $(t + 'Button').setAttribute('aria-selected', String(t === id)); }
  if (id === 'journalTab') renderJournal();
  if (id === 'settingsTab') renderSettings();
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
function renderJournal() {
  const list = quests.journal(), o = quests.mainObjective();
  let html = o ? `<div class="jNow"><small>JETZT</small><strong>${esc(o.step.text)}</strong><span>${esc(o.quest.why)}</span></div>` : '';
  story.chapters.forEach((ch, c) => {
    const qs = list.filter(q => q.chapter === c && q.status !== 'locked');
    const done = quests.chapterDone(c);
    if (!qs.length && !done) { html += `<div class="jChapter locked"><h3>Kapitel ${c + 1} · ???</h3></div>`; return; }
    html += `<div class="jChapter"><h3>Kapitel ${c + 1} · ${esc(ch.title)} ${done ? '<em>✓ abgeschlossen</em>' : ''}</h3>`;
    if (done) html += `<p class="jSummary">${esc(ch.summary)}</p>`;
    for (const q of qs) html += `<div class="jQuest ${q.kind}"><b>${q.kind === 'side' ? '◇ ' : '◆ '}${esc(q.title)}</b> <i>${esc(q.label)}</i><ul>${q.steps.filter((s, i) => s.done || s.current || q.status === 'available' && i === 0).map(s => `<li class="${s.done ? 'done' : 'cur'}">${s.done ? '✓' : '➤'} ${esc(s.text)}</li>`).join('')}</ul></div>`;
    html += '</div>';
  });
  const n = totalGems();
  html += `<div class="jChapter"><h3>Sammlung · ${n} / ${TOTAL_GEMS} Splitter</h3><ul class="jUpgrades">${story.upgrades.map(u => `<li class="${n >= u.gems ? 'done' : ''}">${n >= u.gems ? '✓' : '○'} ${u.gems} · ${esc(u.text)}</li>`).join('')}</ul><p class="jSummary">Laternen ${save.lit.flat().length} / 18 · Himmelsringe ${save.rings.flat().length} / 9</p><p class="jSummary">Kristalldrachen ${totalDragons()} / ${LEVEL_COUNT * 4} · Dracheneier ${totalEggs()} / ${LEVEL_COUNT} · Edelsteine dieser Welt ${jewelValue()} / ${jewelTotal()}</p></div>`;
  html += trophyJournal();
  $('journalBody').innerHTML = html;
}
const SETTING_ROWS = [
  ['volume', 'Lautstärke', 'range', 0, 1, .1], ['music', 'Musik', 'toggle'], ['voice', 'Sprachausgabe (Dialoge vorlesen)', 'toggle'], ['quality', 'Grafik', 'cycle', ['auto', 'sparsam', 'ausgewogen', 'hoch']],
  ['camSens', 'Kamera-Empfindlichkeit', 'range', .3, 2.5, .1], ['touchSens', 'Touch-Empfindlichkeit', 'range', .3, 2.5, .1], ['camAssist', 'Kamerahilfe', 'toggle'],
  ['flightAssist', 'Flughilfe (weniger Kraftverbrauch)', 'toggle'], ['guide', 'Zielhinweise und Kompass', 'toggle'], ['textSpeed', 'Text', 'cycle', ['normal', 'sofort']],
  ['postFx', 'Kino-Grafik (Glanz, Farbstimmung)', 'toggle'], ['reducedMotion', 'Reduzierte Bewegung', 'toggle'], ['uiSize', 'Bediengröße', 'cycle', ['normal', 'gross']], ['perf', 'Leistungsanzeige', 'toggle']];
const VALUE_LABEL = {auto: 'Automatisch', sparsam: 'Sparsam', ausgewogen: 'Ausgewogen', hoch: 'Hoch', normal: 'Normal', sofort: 'Sofort', gross: 'Groß'};
function settingLabel(row) { const [k, , type] = row, v = settings[k]; if (type === 'toggle') return v ? 'an' : 'aus'; if (type === 'range') return Math.round(v * 100) + ' %'; if (k === 'quality') return uiCache.get('qualityValue') || VALUE_LABEL[v]; return VALUE_LABEL[v] || v; }
function renderSettings() {
  $('settingsBody').innerHTML = SETTING_ROWS.map((row, i) => { const [k, label, type, a, b, step] = row; return `<div class="setRow"><label for="set_${k}">${esc(label)}</label>${type === 'range' ? `<input id="set_${k}" type="range" min="${a}" max="${b}" step="${step}" value="${settings[k]}" data-i="${i}">` : `<button id="set_${k}" class="secondary small" data-i="${i}">${esc(settingLabel(row))}</button>`}<output id="out_${k}">${type === 'range' ? esc(settingLabel(row)) : ''}</output></div>`; }).join('')
    + '<div class="setRow"><span>Vollbild</span><button id="fullscreen" class="secondary small">umschalten</button><output></output></div>';
  for (const el of $('settingsBody').querySelectorAll('[data-i]')) {
    const row = SETTING_ROWS[Number(el.dataset.i)], [k, , type, options] = row;
    if (type === 'range') el.addEventListener('input', () => { settings[k] = Number(el.value); $('out_' + k).textContent = settingLabel(row); applySettings(); });
    else el.addEventListener('click', () => { if (type === 'toggle') settings[k] = !settings[k]; else settings[k] = options[(options.indexOf(settings[k]) + 1) % options.length]; applySettings(); el.textContent = settingLabel(row); });
  }
  $('fullscreen').onclick = toggleFullscreen;
}
function applySettings() {
  saveSettings(); applyVolume(); applyQuality();
  document.body.classList.toggle('reduced', settings.reducedMotion); document.body.classList.toggle('uiLarge', settings.uiSize === 'gross');
  $('perf').hidden = !settings.perf; updateHUD();
  const q = $('set_quality'); if (q) q.textContent = settingLabel(SETTING_ROWS[2]);
}
function toggleFullscreen() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.({navigationUI: 'hide'}); } catch {} }
function showEnding() {
  mode = 'ending'; persist();
  $('ending').hidden = false; showHUD(false);
  setText('endingStats', `${totalGems()} / ${TOTAL_GEMS} Himmelssplitter · Nebenaufträge ${story.quests.filter(q => q.kind === 'side' && quests.status(q.id) === 'done').length} / ${story.quests.filter(q => q.kind === 'side').length} · ${Math.max(1, Math.ceil(elapsed / 60))} Minuten`);
  $('credits').classList.toggle('roll', !settings.reducedMotion); retrigger($('credits'), 'roll');
  if (!TEST) focusFirst('explore');
}
function showNotice(notes, done) {
  $('noticeText').innerHTML = notes.map(n => `<p>${esc(n)}</p>`).join('');
  $('notice').hidden = false; mode = 'notice';
  $('noticeOk').onclick = () => { $('notice').hidden = true; mode = 'play'; done(); };
  if (!TEST) $('noticeOk').focus();
}

// ───────── Spielstart ─────────
function start(resume) {
  audioStart(); resetDialogs();
  const previous = store.get(SAVE_KEY);
  if (resume) save = readSave() || Q.freshSave();
  else { if (previous) store.set('aeru-save-previous', previous); save = Q.freshSave(); }
  save.__live = true; elapsed = save.elapsed; newEngine();
  $('menu').hidden = true; $('ending').hidden = true;
  buildLevel(save.level); mode = 'play'; showHUD(true);
  const begin = () => { quests.refresh(); refreshWorld(); updateHUD(); persist(); };
  if (resume && save.migration?.notes?.length) { const notes = save.migration.notes; save.migration.shown = true; persist(); showNotice(['Dein Spielstand stammt aus einer früheren Version von AERU. Nichts wurde gelöscht; eine Sicherung liegt im Browser.', ...notes], begin); }
  else if (!resume && !TEST && !canvasMode) playCine(prologueShots(), begin);
  else { begin(); if (resume) recapCard(); }
}
function toTitle() {
  persist(); resetDialogs(); mode = 'title'; save.__live = false;
  for (const id of ['pauseMenu', 'ending', 'notice']) $(id).hidden = true;
  $('menu').hidden = false; $('continue').hidden = !store.get(SAVE_KEY); showHUD(false); menuStats(); if (!TEST) focusFirst('continue', 'start');
}
// Fortschritt auf dem Titelbild (nur lesen, nichts wird verändert).
function menuStats() {
  const el = $('menuStats'); let sv = null; try { sv = JSON.parse(store.get(SAVE_KEY)); } catch {}
  if (!sv || typeof sv !== 'object' || !Array.isArray(sv.collected)) { el.hidden = true; return; }
  const gemsGot = sv.collected.reduce((a, l) => a + (Array.isArray(l) ? l.length : 0), 0), coresGot = Array.isArray(sv.cores) ? sv.cores.filter(Boolean).length : 0, lv = clamp(Number(sv.level) || 0, 0, LEVEL_COUNT - 1);
  el.innerHTML = `<span><i>✦</i>${levels[lv].name.replace(/^\d+ · /, '')}</span><span><i>◆</i>${gemsGot}/${TOTAL_GEMS}</span><span><i>✺</i>${coresGot}/${LEVEL_COUNT}</span>`; el.hidden = false;
}
function refreshPadUI() {
  const on = padOn(), G = k => window.EasyGamesPad?.glyph ? EasyGamesPad.glyph(k) : k.toUpperCase(), touch = 'ontouchstart' in window || matchMedia('(pointer:coarse)').matches;
  $('padHelp').innerHTML = on ? [['ls', 'Laufen'], ['rs', 'Kamera'], ['a', 'Sprung'], ['b', 'Wind'], ['x', 'Rammen'], ['rt', 'Flug'], ['y', 'Reden'], ['start', 'Pause']].map(([k, t]) => `<span><kbd>${G(k)}</kbd>${t}</span>`).join('') : '';
  $('promptKey').textContent = on ? G('y') : touch ? '☷' : 'R';
  $('menuHint').innerHTML = on ? `<kbd>✚</kbd> Wählen <kbd>${G('a')}</kbd> Bestätigen` : '<kbd>↑</kbd><kbd>↓</kbd> Wählen <kbd>Enter</kbd> Bestätigen';
}
addEventListener('easygames:pad', refreshPadUI);

// ───────── Eingabe ─────────
let stickId = null, cameraPointer = null;
function clearInput() {
  keys.clear(); moveX = moveY = 0; jumpHeld = false; attackHeld = false; diveHeld = false; stickId = null; cameraPointer = null;
  const knob = $('knob'); if (knob) knob.style.transform = '';
  for (const id of ['jump', 'attack', 'fly', 'talk', 'dodge']) $(id)?.classList.remove('held');
}
function menuNav(dir) {
  const root = ['notice', 'pauseMenu', 'ending', 'menu'].map($).find(el => !el.hidden); if (!root) return;
  const items = [...root.querySelectorAll('button,a,input')].filter(b => !b.disabled && b.offsetParent !== null); if (!items.length) return;
  const i = items.indexOf(document.activeElement); items[i < 0 ? 0 : (i + dir + items.length) % items.length].focus(); note(660, .05, .015);
}
addEventListener('keydown', e => {
  const menuOpen = ['title', 'pause', 'ending', 'notice'].includes(mode);
  if (menuOpen && document.activeElement?.type === 'range' && ['ArrowLeft', 'ArrowRight'].includes(e.code)) return;
  if (menuOpen && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS'].includes(e.code)) { e.preventDefault(); audioStart(); menuNav(['ArrowUp', 'ArrowLeft', 'KeyW'].includes(e.code) ? -1 : 1); return; }
  if (!menuOpen && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (mode === 'play' && document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  if (mode === 'cine') { e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyX') endCine(); else if (['Space', 'Enter', 'KeyR'].includes(e.code)) nextShot(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (mode === 'pause') resume(); else pause(); return; }
  if (e.code === 'KeyJ' && (mode === 'play' || mode === 'dialog')) { pause('journalTab'); return; }
  if (mode === 'dialog') { if (e.code === 'KeyR' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); advance(); } else if (e.code === 'KeyX' || e.code === 'Backspace') skipDialog(); return; }
  if (mode !== 'play') return;
  keys.add(e.code);
  if (e.code === 'Space') jumpPress(); if (e.code === 'KeyF') strike(); if (e.code === 'KeyG') flight(); if (e.code === 'KeyC') camYaw = state.yaw; if (e.code === 'KeyR' || e.code === 'Enter') talk();
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !state.flight) dodge();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { clearInput(); pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput(); pause(); if (audio?.state === 'running') audio.suspend?.(); } else if (audio && mode !== 'title') audio.resume?.(); });
$('world').addEventListener('contextmenu', e => e.preventDefault());
$('world').addEventListener('pointerdown', e => { if (mode !== 'play') return; audioStart(); cameraPointer = {id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch'}; try { $('world').setPointerCapture(e.pointerId); } catch {} });
$('world').addEventListener('pointermove', e => {
  if (cameraPointer?.id !== e.pointerId) return;
  const sens = cameraPointer.touch ? settings.touchSens * 1.2 : settings.camSens;
  camManualUntil = time + 3; camYaw -= (e.clientX - cameraPointer.x) * .007 * sens; camPitch = clamp(camPitch + (e.clientY - cameraPointer.y) * .003 * sens, .08, .85);
  cameraPointer.x = e.clientX; cameraPointer.y = e.clientY;
});
const endCamera = e => { if (cameraPointer?.id === e.pointerId) cameraPointer = null; };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('world').addEventListener(t, endCamera);
$('world').addEventListener('wheel', e => { if (mode === 'play') { camDist = clamp(camDist + Math.sign(e.deltaY) * .8, 7, 18); e.preventDefault(); } }, {passive: false});
// Virtueller Stick mit Totzone und weicher Kennlinie.
function stickMove(e) {
  if (e.pointerId !== stickId) return;
  const r = $('stick').getBoundingClientRect(), radius = r.width / 2, x = e.clientX - r.left - radius, y = e.clientY - r.top - radius, d = Math.hypot(x, y), clampD = Math.min(d, radius * .75);
  const norm = d > 0 ? clampD / (radius * .75) : 0, dead = .15, mag = norm < dead ? 0 : Math.pow((norm - dead) / (1 - dead), 1.2);
  moveX = d > 0 ? x / d * mag : 0; moveY = d > 0 ? y / d * mag : 0;
  $('knob').style.transform = `translate(${d > 0 ? x / d * clampD : 0}px,${d > 0 ? y / d * clampD : 0}px)`;
}
$('stick').addEventListener('pointerdown', e => { e.preventDefault(); audioStart(); stickId = e.pointerId; try { $('stick').setPointerCapture(e.pointerId); } catch {} stickMove(e); });
$('stick').addEventListener('pointermove', stickMove);
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) $('stick').addEventListener(type, e => { if (stickId !== e.pointerId) return; stickId = null; moveX = moveY = 0; $('knob').style.transform = ''; });
const BUTTONS = [['jump', jumpPress, v => jumpHeld = v], ['attack', strike, v => attackHeld = v], ['talk', talk], ['fly', flight], ['dodge', () => { diveHeld = true; if (!state.flight) dodge(); }, v => { if (!v) diveHeld = false; }]];
for (const [id, fn, hold] of BUTTONS) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('held'); hold?.(true); if (mode === 'dialog' && id !== 'talk') return; fn(); });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(event, () => { b.classList.remove('held'); hold?.(false); });
}
$('prompt').addEventListener('pointerdown', e => { e.preventDefault(); talk(); });
$('start').onclick = () => start(false); $('continue').onclick = () => start(true);
$('next').onclick = e => { e.stopPropagation(); advance(); }; $('cine').onclick = () => nextShot(); $('cineSkip').onclick = e => { e.stopPropagation(); endCine(); }; $('skip').onclick = e => { e.stopPropagation(); skipDialog(); };
$('dialog').addEventListener('click', advance);
$('pause').onclick = () => pause(); $('journal').onclick = () => pause('journalTab'); $('resume').onclick = resume;
$('rescue').onclick = () => { resume(); if (mode === 'play') respawn('Zurück am letzten Rastpunkt'); };
$('restart').onclick = () => { resume(); if (mode === 'play') { state.checkpoint = {x: 0, y: 0, z: 19}; respawn('Zurück am Inselstart'); } };
$('toTitle').onclick = toTitle;
$('explore').onclick = () => { $('ending').hidden = true; mode = 'play'; showHUD(true); updateHUD(); if (!TEST) $('world').focus?.(); };
$('endTitle').onclick = toTitle;
for (const t of ['travelTab', 'journalTab', 'settingsTab']) $(t + 'Button').onclick = () => showTab(t);
for (let i = 0; i < LEVEL_COUNT; i++) $('travel' + i).onclick = () => travel(i);
function onResize() { camera.aspect = innerWidth / innerHeight; camera.fov = innerHeight > innerWidth ? 58 : 52; camDist = innerHeight > innerWidth ? 13 : 10; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }
addEventListener('resize', onResize); window.visualViewport?.addEventListener?.('resize', onResize);
addEventListener('pagehide', () => { if (save && mode !== 'title') persist(); });

// ───────── Grafikfehler und Kontextverlust ─────────
let gfxError = '';
function graphicsFailed(reason) {
  console.error('AERU graphics:', reason); gfxError = gfxError || String(reason);
  if (settings.quality !== 'sparsam') { settings.quality = 'sparsam'; applySettings(); toast('Grafik auf sparsam umgestellt'); return; }
  $('error').hidden = false; $('errorText').textContent = 'Dein Gerät konnte die 3D-Welt nicht darstellen. Technischer Hinweis: ' + gfxError.slice(0, 240);
}
if (renderer.debug) renderer.debug.onShaderError = (gl, program, vs, fs) => graphicsFailed('Shader: ' + ((gl.getProgramInfoLog(program) || '') + (gl.getShaderInfoLog(fs) || '') + (gl.getShaderInfoLog(vs) || '')).trim());
$('world').addEventListener('webglcontextlost', e => { e.preventDefault(); persist(); pause(); $('error').hidden = false; $('errorText').textContent = 'Die Grafikkarte hat die 3D-Welt kurz beendet. Dein Fortschritt ist gespeichert. Die Seite lädt neu, sobald die Grafik zurück ist.'; });
$('world').addEventListener('webglcontextrestored', () => location.reload());

// ───────── Hauptschleife ─────────
// Feste 60-Hz-Simulation; Darstellung und Kamera glätten unabhängig von der Bildrate.
function update(dt) {
  elapsed += dt; attackCooldown = Math.max(0, attackCooldown - dt); attackTime = Math.max(0, attackTime - dt); invulnerable = Math.max(0, invulnerable - dt); tickGusts(dt);
  if ((attackHeld || keys.has('KeyF')) && attackCooldown === 0) strike();
  if (keys.has('KeyQ')) { camYaw += dt * 1.7 * settings.camSens; camManualUntil = time + 2; } if (keys.has('KeyE')) { camYaw -= dt * 1.7 * settings.camSens; camManualUntil = time + 2; }
  movePlayer(dt);
  if (mode !== 'play') return;
  pickups(); chestPickup(); updateFalter(dt); updateRegions(dt); if (mode !== 'play') return; updateTrial(dt); updateEnemies(dt); updateBossEffects(dt);
  for (const n of npcs.values()) { if (!n.present) continue; const d = Math.hypot(n.tx - n.x, n.ty - n.y, n.tz - n.z); if (d > .05) { const step = Math.min(d, dt * 8); n.x += (n.tx - n.x) / d * step; n.y += (n.ty - n.y) / d * step; n.z += (n.tz - n.z) / d * step; } }
  near = findNear(); $('prompt').hidden = !near || mode !== 'play';
  setText('promptText', near === 'portal' ? (save.cores[save.level] ? 'Durch das Sternentor' : 'Das Sternentor schläft') : near?.url ? 'Portal: ' + near.name : near ? 'Sprechen mit ' + near.name : '');
  $('talk').classList.toggle('ready', !!near);
  if (dirty) { dirty = false; refreshWorld(); updateHUD(); persist(); }
  if (time - lastSave > 15) { persist(); lastSave = time; }
  trophyTimer -= dt; if (trophyTimer <= 0) { trophyTimer = 1; checkTrophies(); }
}
const birdM = new T.Matrix4(), birdE = new T.Euler(), birdS = new T.Vector3(.18, .5, .18);
let lastPerf = null, hudTimer = 0, perfFrames = 0, perfTime = 0, perfWorst = 0, autoWindow = [], goodWindows = 0;
function measure(dt) {
  perfFrames++; perfTime += dt; perfWorst = Math.max(perfWorst, dt);
  if (perfTime >= .5) {
    const fps = perfFrames / perfTime, ms = perfTime / perfFrames * 1000; lastPerf = {fps, ms, worst: perfWorst * 1000};
    if (settings.perf) { const info = renderer.info?.render || {}; setText('perf', `${fps.toFixed(0)} FPS · ${ms.toFixed(1)} ms (max ${(perfWorst * 1000).toFixed(0)}) · ${info.calls ?? '–'} Draw Calls · ${((info.triangles || 0) / 1000).toFixed(1)}k Dreiecke · Auflösung ×${(renderer.getPixelRatio?.() || 1).toFixed(2)} · ${canvasMode ? '2D' : QUALITY[settings.quality === 'auto' ? autoLevel : settings.quality].label}`); }
    if (settings.quality === 'auto' && (mode === 'play' || mode === 'dialog') && !canvasMode) autoAdjust(ms);
    perfFrames = 0; perfTime = 0; perfWorst = 0;
  }
}
// Automatische Qualität: misst die tatsächliche Bildzeit und passt erst Auflösung, dann Stufe an. Physik bleibt unberührt.
function autoAdjust(ms) {
  autoWindow.push(ms); if (autoWindow.length < 4) return;
  const avg = autoWindow.reduce((a, b) => a + b, 0) / autoWindow.length; autoWindow = [];
  const i = QUALITY_ORDER.indexOf(autoLevel);
  if (avg > 24) { goodWindows = 0; if (renderScale > .7) renderScale = Math.round((renderScale - .15) * 100) / 100; else if (i > 0) { autoLevel = QUALITY_ORDER[i - 1]; renderScale = 1; } else return; applyQuality(); }
  else if (avg < 14.5) { if (++goodWindows >= 3) { goodWindows = 0; if (renderScale < 1) renderScale = Math.min(1, renderScale + .1); else if (i < 2) autoLevel = QUALITY_ORDER[i + 1]; else return; applyQuality(); } }
  else goodWindows = 0;
}
const markerCache = new Map(); let markerTimer = 0;
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(.1, (now - (last || now)) / 1000); last = now; time += dt;
  readPad(dt);
  const simDt = fx.stop > 0 ? (fx.stop -= dt, dt * .1) : dt;
  if (mode === 'play') { accumulator += simDt; while (accumulator >= TICK && mode === 'play') { update(TICK); accumulator -= TICK; } } else accumulator = 0;
  if (post) { post.grade.flash.value = fx.flash; fx.flash = Math.max(0, fx.flash - dt * 2.2); }
  for (const d of updrafts) { const ch = d.g.children; for (let i = 1; i < ch.length; i++) ch[i].position.y = (time * 3 + (i - 1) * d.height / 4) % d.height; }
  if (mode !== 'pause') animateEnemies(dt);
  updateFunkel(dt); updateJewelMeshes();
  for (const r of flightRings) r.m.rotation.z = time * .3;
  for (const c of chests) if (!c.opened) { c.gem.rotation.y = time * 1.4; c.gem.position.y = 2.1 + Math.sin(time * 2 + c.x) * .15; c.halo.rotation.z = time * .5; }
  for (const r of boostRings) if (r.m.visible) r.m.rotation.z = time * .8;
  for (const g of gems) if (!g.got) { g.m.rotation.y = time * 1.2 + g.id; g.m.position.y = g.y + Math.sin(time * 2 + g.id) * .15; }
  for (const it of items) if (it.m.visible) { it.m.rotation.y = time * 1.6; it.m.position.y = it.y + Math.sin(time * 2.4) * .2; }
  for (const t of torches) { t.light.rotation.y = time; t.halo.rotation.y = time * .6; }
  markerTimer -= dt; if (markerTimer <= 0) { markerTimer = .2; markerCache.clear(); }
  if (state) for (const n of npcs.values()) {
    if (!n.present) continue;
    n.g.position.set(n.x, n.y + Math.abs(Math.sin(time * 2.2 + n.x)) * .06, n.z);
    let color = markerCache.get(n.id); if (color === undefined) { color = npcMarker(n.id); markerCache.set(n.id, color); } n.marker.visible = !!color; if (color) { if (n.markerColor !== color) { n.markerColor = color; n.marker.material = mat(color, true); } n.marker.position.set(n.x, n.y + 3.3 + Math.sin(time * 2) * .15, n.z); n.marker.rotation.y = time; }
    if (mode !== 'title' && dist(state, n) < 6) n.g.rotation.y = approach(n.g.rotation.y, Math.atan2(n.x - state.x, n.z - state.z), 6, dt);
  }
  for (const p of gamePortals) { p.disc.rotation.z = -time * 1.3; p.disc.material.opacity = .78 + Math.sin(time * 3) * .1; }
  if (portal) { portal.rotation.z = time * .15; portal.material.emissiveIntensity = save.cores[save.level] ? 1.2 : .15; }
  if (core) { core.rotation.y = time; core.position.y = 5.2 + Math.sin(time * 2) * .2; }
  clouds.forEach((c, i) => c.position.x += Math.sin(time * .05 + i) * dt * .2);
  if (pond) pond.material.emissiveIntensity = .3 + Math.sin(time * 1.5) * .08;
  if (birds && birds.count) { for (let i = 0; i < birds.count; i++) { const a = time * (.25 + i * .03) + i * 1.7, r = 14 + (i % 4) * 4; birdM.makeRotationFromEuler(birdE.set(Math.PI / 2, 0, -a)); birdM.scale(birdS); birdM.setPosition(Math.cos(a) * r, 9 + (i % 3) * 2 + Math.sin(time * 2 + i) * .4, Math.sin(a) * r); birds.setMatrixAt(i, birdM); } birds.instanceMatrix.needsUpdate = true; }
  if (mode === 'play' && state) { hudTimer -= dt; if (hudTimer <= 0) { hudTimer = .25; updateHUD(); } }
  for (const p of particlePool) { if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) { p.m.visible = false; continue; } p.m.position.addScaledVector(p.v, dt); p.v.y -= dt * 4; p.m.scale.multiplyScalar(.985); }
  if (state && audio && windGain) { const speed = Math.hypot(state.vx, state.vy, state.vz), base = mode === 'play' ? (state.onGround ? .012 : .02 + Math.min(.06, speed * .004)) : 0; windGain.gain.value = approach(windGain.gain.value, base, 4, dt); windFilter.frequency.value = levels[save.level].music.wind + speed * 40; }
  if (mode === 'cine' && cine) updateCine(dt);
  else if (mode === 'title') { const a = .35 + Math.sin(time * .08) * .2; camera.position.set(15 + Math.sin(a) * 14, 9, 25); camera.lookAt(0, 2, 1); player.position.set(8, 1.5 + Math.sin(time * 2) * .2, 10); player.rotation.set(0, -.6, 0); player.scale.setScalar(1); player.userData.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.1 + Math.sin(time * 3) * .2)); beam.visible = false; }
  else if (state) { updateCamera(dt); if (mode === 'play' || mode === 'dialog') updateCompass(); }
  if (mode === 'play' && audio && audio.state === 'running') music(dt);
  if (typing) { const speed = 55, n = Math.floor((time - typing.t) * speed); if (n >= typing.text.length) { $('speech').textContent = typing.text; typing = null; } else if (n !== typing.n) { typing.n = n; $('speech').textContent = typing.text.slice(0, n); } }
  if (time > toastUntil) $('toast').classList.remove('show');
  if (state && save) showTrophies();
  if (cardUntil && time > cardUntil) { cardUntil = 0; $('chapterCard').classList.remove('on'); }
  if ((mode === 'play' || mode === 'dialog') && state) { mapTimer -= dt; if (mapTimer <= 0) { mapTimer = 1 / 15; drawMap(); } const fill = Math.round(state.stamina / maxStamina() * 100) + '%'; if (uiCache.get('flightFill') !== fill) { uiCache.set('flightFill', fill); $('flightFill').style.width = fill; } setText('flightState', state.onGround ? 'FLÜGELKRAFT' : state.flight ? 'IM FLUG' : 'IM SPRUNG'); $('flightHud').classList.toggle('low', state.stamina < 20); $('fly').classList.toggle('active', state.flight); $('fly').setAttribute('aria-pressed', String(state.flight)); }
  skyU.t.value = time; sky.position.copy(camera.position); windUniform.value = time; motesU.t.value = time; motesU.camPos.value.copy(camera.position); motesU.scale.value = (renderer.getDrawingBufferSize ? renderer.getDrawingBufferSize(tmpV2).y : 400) * camera.projectionMatrix.elements[5] / 2;
  try { if (usePost()) post.render(); else renderer.render(scene, camera); } catch (e) { if (usePost()) { settings.postFx = false; console.warn('AERU: Nachbearbeitung abgeschaltet', e); } else graphicsFailed(e.message); }
  measure(dt);
}
function music(dt) {
  musicTimer -= dt; if (musicTimer > 0) return;
  const m = levels[save.level].music, fight = boss?.active;
  musicTimer = m.tempo * (fight ? .7 : 1);
  const pattern = [0, 2, 4, 2, 1, 3, 2, 0, 0, 2, 5, 4, 3, 2, 1, 0], deg = m.scale[pattern[musicStep % pattern.length] % m.scale.length];
  note(m.root * Math.pow(2, deg / 12), fight ? .7 : 1.3, .012, fight ? 'triangle' : 'sine', musicGain);
  if (musicStep % 4 === 0) note(m.root / 2, 2.4, .018, 'triangle', musicGain);
  musicStep++;
}

// ───────── 2D-Rückfall (ohne WebGL) ─────────
function drawCanvasFallback(c, w, h) {
  if (!state || !save) return;
  // Schräge Pseudo-3D-Ansicht: Höhe ist sichtbar (Inseln mit Dicke, Schatten am Boden, Höhenlinie), Tiefe sortiert von hinten nach vorn.
  const c_ = c, cfg = levels[save.level], T_ = .52, K = .95, s = Math.min(w, h * .85) / 34, cx = w / 2, cy = h * .64, cs = Math.cos(camYaw), sn = Math.sin(camYaw);
  const P = (x, y, z) => { const dx = x - state.x, dz = z - state.z, rz = dx * sn + dz * cs; return [cx + (dx * cs - dz * sn) * s, cy + rz * s * T_ - (y - state.y) * s * K, rz]; };
  const ell = (px, py, rx, ry, fill, stroke, lw = 1) => { c.beginPath(); c.ellipse(px, py, Math.max(.5, rx), Math.max(.5, ry), 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
  const poly = (pts, fill, stroke) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = 1.5; c.strokeStyle = stroke; c.stroke(); } };
  const label = (text, x, y, color = '#f8f6df') => { c.font = 'bold 11px system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#17313e'; c.strokeText(text, x, y); c.fillStyle = color; c.fillText(text, x, y); };
  const on = (px, py, m = 60) => px > -m && px < w + m && py > -m * 3 && py < h + m * 3;
  const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, cfg.sky); bg.addColorStop(1, cfg.fog); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const px = ((i * 197 + time * (4 + i)) % (w + 240)) - 120, py = h * (.1 + (i % 4) * .09); ell(px, py, 60 + i * 9, 12 + i * 2, '#ffffff38'); }
  // Inseln und Plattformen von hinten nach vorn.
  const solidList = solids.map(o => ({o, d: P(o.x, o.y, o.z)[2]})).sort((a, b) => a.d - b.d);
  const drawIsland = o => {
    const [px, py] = P(o.x, o.y, o.z), rx = o.r * s, ry = rx * T_, side = 1.2 * s * K;
    if (!on(px, py, rx + 40)) return;
    poly([[px - rx, py + side * .6], [px + rx, py + side * .6], [px, py + side * .6 + Math.min(h * .55, 8 * s * K)]], cfg.rock, '#0006');
    ell(px, py + side, rx, ry, '#2b5a4c'); c.fillStyle = '#2b5a4c'; c.fillRect(px - rx, py, rx * 2, side);
    ell(px, py + side, rx, ry, '#2b5a4c'); ell(px, py, rx, ry, cfg.grass, '#e4dfa9aa', 2); ell(px, py, rx * .7, ry * .7, '#ffffff14');
  };
  const drawBox = o => {
    const hw = o.w / 2, hd = o.d / 2, cn = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]];
    const top = cn.map(([a, b]) => P(o.x + a, o.y, o.z + b)), bot = cn.map(([a, b]) => P(o.x + a, o.y - 1, o.z + b)), mid = P(o.x, o.y, o.z)[2];
    if (!on(top[0][0], top[0][1], 200)) return;
    for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; if ((top[i][2] + top[k][2]) / 2 >= mid) poly([top[i], top[k], bot[k], bot[i]], cfg.rock, '#0005'); }
    poly(top, cfg.grass, '#e4dfa9aa');
  };
  // Schatten auf dem Untergrund unter Aeru und allen schwebenden Dingen.
  const shadow = (x, y, z, r = .7) => { const f = floorAt(x, z, y + .4); if (f < -50) return; const [sx, sy] = P(x, f, z); ell(sx, sy, r * s * (1 - Math.min(.5, (y - f) * .03)), r * s * T_ * .8, '#00000040'); };
  for (const {o} of solidList) if (o.r) drawIsland(o);
  for (const {o} of solidList) if (!o.r) drawBox(o);
  // Dinge, nach Tiefe sortiert.
  const list = [];
  const add = (x, y, z, fn) => { const p = P(x, y, z); if (on(p[0], p[1])) list.push({d: p[2], fn, p}); };
  for (const t of fallbackTrees) add(t.x, floorAt(t.x, t.z), t.z, ([px, py]) => { const r = t.s * s * 1.5; c.fillStyle = '#6b6552'; c.fillRect(px - r * .1, py - r * 1.1, r * .2, r * 1.1); ell(px, py - r * 1.5, r * .95, r * .8, cfg.leaf, '#0003', 1.5); });
  for (const u of updrafts) add(u.x, u.y, u.z, ([px, py]) => { const top = P(u.x, u.y + u.height, u.z)[1], r = 2.1 * s; const g = c.createLinearGradient(0, py, 0, top); g.addColorStop(0, '#66e6d655'); g.addColorStop(1, '#66e6d610'); c.fillStyle = g; c.fillRect(px - r, top, r * 2, py - top); ell(px, py, r, r * T_, '#66e6d655', '#9cf8e0', 2); for (let i = 0; i < 4; i++) ell(px, py - ((time * 3 + i * u.height / 4) % u.height) * s * K, r, r * T_, null, '#dcfff3aa', 2); });
  for (const t of torches) add(t.x, t.y, t.z, ([px, py]) => { c.fillStyle = '#c9b88f'; c.fillRect(px - s * .35, py - s * 1.3, s * .7, s * 1.3); ell(px, py - s * 1.9, s * .5, s * .5, t.lit ? '#ffe3a3' : '#59677b', '#fff', 2); });
  for (const g of gems) if (!g.got) add(g.x, g.y + Math.sin(time * 2 + g.id) * .15, g.z, ([px, py]) => { poly([[px, py - s * .5], [px + s * .3, py], [px, py + s * .5], [px - s * .3, py]], '#b9ffe2', '#fff'); });
  for (const it of items) if (it.m.visible) add(it.x, it.y + 1.2, it.z, ([px, py]) => { ell(px, py, s * .7, s * .7, it.color, '#fff', 2); label(it.label, px, py - s * 1.2); });
  for (const r of flightRings) if (!r.got) add(r.x, r.y, r.z, ([px, py]) => { ell(px, py, s * 2.2, s * 2.2, null, '#ffd277', 4); label('Ring', px, py - s * 2.5, '#ffeab3'); });
  for (const c of chests) add(c.x, c.y, c.z, ([px, py]) => { c_.fillStyle = '#8a5a34'; c_.fillRect(px - s * .7, py - s * .9, s * 1.4, s * .9); c_.fillStyle = '#e9c46a'; c_.fillRect(px - s * .7, py - s * 1.05, s * 1.4, s * .25); if (!c.opened) { poly([[px, py - s * 2.2], [px + s * .35, py - s * 1.7], [px, py - s * 1.2], [px - s * .35, py - s * 1.7]], '#fff0a6', '#fff'); label('Truhe', px, py - s * 2.5, '#ffe9a8'); } });
  for (const j of jewels) if (!j.got && !j.hidden) add(j.x, j.y, j.z, ([px, py]) => poly([[px, py - s * .4], [px + s * .25, py], [px, py + s * .4], [px - s * .25, py]], JEWEL[j.kind].c, '#fff'));
  for (const d of dragonStatues) add(d.x, 0, d.z, ([px, py]) => { ell(px, py - s * 1.2, s * .9, s * 1.2, d.freed ? '#ffd98a' : '#bfe6ffcc', '#fff', 2); label(d.name, px, py - s * 2.8, d.freed ? '#ffe4a2' : '#cfeeff'); });
  if (thief && !thief.caught) add(thief.x, 0, thief.z, ([px, py]) => { ell(px, py - s * .6, s * .5, s * .6, '#6fb04a', '#fff1c9', 2); label('DIEB', px, py - s * 1.6, '#c8ff9e'); });
  for (const g of worldGates) add(g.x, 0, g.z, ([px, py]) => { ell(px, py - s * 2.9, s * 2.1, s * 2.5, g.color + '88', g.rim, 4); label(g.name, px, py - s * 6); });
  for (const k of crates) if (!k.broken) add(k.x, k.y, k.z, ([px, py]) => { c.fillStyle = '#a8763f'; c.fillRect(px - s * .55, py - s * 1.1, s * 1.1, s * 1.1); c.strokeStyle = '#e6c278'; c.lineWidth = 2; c.strokeRect(px - s * .55, py - s * 1.1, s * 1.1, s * 1.1); });
  for (const f of falterPool) if (f.life > 0) add(f.x, f.y, f.z, ([px, py]) => ell(px, py, s * .35, s * .2, '#fff2a8', '#fff', 1));
  if (state) add(funkelPos.x, funkelPos.y, funkelPos.z, ([px, py]) => ell(px, py, s * .25, s * .25, '#' + funkelColor().toString(16).padStart(6, '0'), '#fff', 1));
  for (const r of boostRings) if (r.m.visible) add(r.x, r.y, r.z, ([px, py]) => ell(px, py, s * 1.9, s * 1.9, null, '#7fe9ff', 4));
  for (const a of anchors) if (!a.broken) add(a.x, a.y, a.z, ([px, py]) => { ell(px, py, s, s, '#9b7fe6', '#fff', 2); label('ANKER', px, py - s * 1.4); });
  add(0, 3, -21, ([px, py]) => { ell(px, py - s * 3, s * 2.4, s * 3, null, '#ffdda0', 5); label('STERNENTOR', px, py - s * 6.4); });
  for (const n of npcs.values()) if (n.present) add(n.x, n.y, n.z, ([px, py]) => { c.fillStyle = story.npcs[n.id].color; c.fillRect(px - s * .5, py - s * 1.8, s, s * 1.8); ell(px, py - s * 2.1, s * .55, s * .55, '#ecdfba', '#0004'); const mk = npcMarker(n.id); label(n.name + (mk ? ' !' : ''), px, py - s * 3, mk || '#ffe4a2'); });
  for (const e of enemies) if (e.state !== 'dead') { const ey = e.y ?? floorAt(e.x, e.z); add(e.x, ey, e.z, ([px, py]) => { ell(px, py - s * .7, s * .8, s * .7, ENEMY[e.kind].color, e.state === 'windup' ? '#ff5a3d' : '#edb3a4', e.state === 'windup' ? 4 : 2); if (e.state === 'windup') label('!', px, py - s * 2, '#ff8a6a'); }); }
  for (const o of orbPool) if (o.life > 0) add(o.m.position.x, o.m.position.y, o.m.position.z, ([px, py]) => ell(px, py, s * .4, s * .4, '#ff8a6a'));
  for (const k of markers) add(k.x, floorAt(k.x, k.z), k.z, ([px, py]) => ell(px, py, s * 1.6, s * 1.6 * T_, '#ff6a4d55', '#ff6a4d', 2));
  for (const wv of waves) add(boss.def.center.x, floorAt(boss.def.center.x, boss.def.center.z), boss.def.center.z, ([px, py]) => ell(px, py, wv.r * s, wv.r * s * T_, null, '#f5baa1', 3));
  if (boss && boss.g.visible) add(boss.def.center.x, floorAt(boss.def.center.x, boss.def.center.z) + 1.5, boss.def.center.z, ([px, py]) => { ell(px, py, s * 2.2, s * 2.2, '#555173', boss.state === 'open' ? '#ffe39a' : '#f9b9a5', 4); label(boss.def.name.split(' · ')[0], px, py - s * 3); });
  for (const gust of gusts) add(gust.g.position.x, gust.g.position.y, gust.g.position.z, ([px, py]) => ell(px, py, Math.max(.4, 3 - gust.age * 2) * s, Math.max(.4, 3 - gust.age * 2) * s, null, '#a9ffeb', 3));
  // Aeru: Schatten auf dem Boden darunter, Höhenlinie und Landering machen die Höhe lesbar.
  const f = floorAt(state.x, state.z, state.y + .4), air = f > -50 ? state.y - f : 0;
  add(state.x, state.y, state.z, ([px, py]) => {
    if (f > -50) { const [fx, fy] = P(state.x, f, state.z); if (air > .5) { c.setLineDash([4, 4]); c.beginPath(); c.moveTo(fx, fy); c.lineTo(px, py); c.lineWidth = 2; c.strokeStyle = '#ffffff88'; c.stroke(); c.setLineDash([]); ell(fx, fy, s * 1.1, s * 1.1 * T_, '#00000045', state.flight ? '#a9ffeb' : '#ffffff77', 2); } else ell(fx, fy, s * .8, s * .8 * T_, '#00000045'); }
    c.save(); c.translate(px, py - s * .8); c.rotate((state.yaw - camYaw) * .15); c.fillStyle = '#d6bd83'; c.beginPath(); c.moveTo(-s * .4, 0); c.lineTo(-s * 1.4, -s * .5); c.lineTo(-s * .5, s * .5); c.moveTo(s * .4, 0); c.lineTo(s * 1.4, -s * .5); c.lineTo(s * .5, s * .5); c.fill(); ell(0, 0, s * .6, s * .8, '#58cfc4', '#e9ffe9', 2); c.restore();
    if (air > .5) label(air.toFixed(0) + ' m', px, py - s * 2.3); else if (f < -50) label('Über dem Abgrund', px, py - s * 2.3, '#ffb09a');
  });
  list.sort((a, b) => a.d - b.d); for (const l of list) l.fn(l.p);
  if (currentTarget) { const [px, py] = P(currentTarget.x, currentTarget.y ?? 0, currentTarget.z); c.strokeStyle = '#ffe39a'; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 14, 0, TAU); c.stroke(); }
}

// ───────── Testschnittstelle (nur mit ?test) ─────────
if (TEST) window.aeruTest = {
  snapshot: () => ({mode, camera: {x: camera.position.x, y: camera.position.y, z: camera.position.z}, state: {...state, checkpoint: {...state.checkpoint}}, save: JSON.parse(JSON.stringify(save)), objective: (() => { const o = quests.mainObjective(); return o && {quest: o.quest.id, step: o.index, text: o.step.text, have: o.have, need: o.need}; })(),
    quests: Object.fromEntries(story.quests.map(q => [q.id, quests.status(q.id)])), dialog: dialogCurrent ? {id: dialogCurrent.id, line: dialogIndex, queued: dialogQueue.map(d => d.id)} : null,
    boss: boss ? {id: boss.id, hp: boss.hp, active: boss.active, state: boss.state, phase: boss.phase, visible: boss.g.visible} : null, anchors: anchors.map(a => ({x: a.x, y: a.y, z: a.z, broken: a.broken})),
    near: near === 'portal' ? 'portal' : near?.id, target: currentTarget, npcs: [...npcs.values()].filter(n => n.present).map(n => ({id: n.id, x: n.x, y: n.y, z: n.z, marker: npcMarker(n.id)})),
    items: items.map(i => ({id: i.id, x: i.x, y: i.y, z: i.z, visible: i.m.visible})), enemies: enemies.map(e => ({kind: e.kind, x: e.x, z: e.z, state: e.state, hp: e.hp, model: !!e.anim, guard: !!e.guard})),
    waves: waves.map(w => w.r), markers: markers.length, orbs: orbPool.filter(o => o.life > 0).length, gusts: gusts.map(e => ({age: e.age, meshes: e.g.children.length})),
    layout: {trees: treeColliders.map(t => ({...t})), gems: gems.map(g => ({x: g.x, y: g.y, z: g.z, id: g.id})), torches: torches.map(t => ({x: t.x, y: t.y, z: t.z, id: t.id, lit: t.lit})), rings: flightRings.map(r => ({x: r.x, y: r.y, z: r.z})), updrafts: updrafts.map(u => ({x: u.x, y: u.y, z: u.z, height: u.height})), solids: solids.map(s => ({...s})), checkpoints}, settings: {...settings}, quality: {auto: autoLevel, scale: renderScale}}),
  teleport: (x, y, z, yaw = 0) => { Object.assign(state, {x, y, z, yaw, vy: 0, vx: 0, vz: 0, flight: false, dodge: 0, charge: 0}); },
  strike, talk, jump: jumpPress, flight, dodge, travel, pause, resume, advance, skipDialog, frame: animate, step: update, level: buildLevel, floorAt,
  trophies: () => TROPHIES.filter(([id]) => save.flags['trophy:' + id]).map(([id]) => id), checkTrophies,
  playCine: (shots, done) => playCine(shots || prologueShots(), done), nextShot, endCine, cineState: () => cine && {i: cine.i, n: cine.shots.length}, showCard, card: () => ({label: uiCache.get('ccLabel'), title: uiCache.get('ccTitle'), on: cardUntil > time}),
  finishDialog: () => { let guard = 0; while (mode === 'dialog' && guard++ < 500) { typing = null; advance(); } },
  hold: (what, v) => { if (what === 'jump') jumpHeld = v; if (what === 'attack') attackHeld = v; if (what === 'dive') diveHeld = v; },
  lose: () => { state.hp = 1; invulnerable = 0; hurt(); },
  perf: () => { let objects = 0; scene.traverse(() => objects++); const info = renderer.info?.render || {}; return {...lastPerf, calls: info.calls, triangles: info.triangles, pixelRatio: renderer.getPixelRatio?.(), objects, quality: settings.quality === 'auto' ? autoLevel : settings.quality, renderScale, geometries: renderer.info?.memory?.geometries, textures: renderer.info?.memory?.textures}; },
  sky: SKY, rammId: () => rammId,
  trial: () => trial && {active: trial.active, t: trial.t, start: {...trial.start}, got: trial.jewel.got, hidden: trial.jewel.hidden, items: trial.items.map(o => ({kind: o.kind, x: o.x, y: o.y, z: o.z, got: o.got}))}, terrain: () => ({valleyY: terrain.base, klamm: terrain.kl.map(q => ({...q})), worldR: WORLD_R, plateaus: terrain.pl.map(q => ({...q})), ridges: terrain.ri.map(q => ({...q}))}), heightAt, water: () => lake && {...lake}, climbWall: () => climbWall && {...climbWall}, crates: () => crates.map(c => ({x: c.x, y: c.y, z: c.z, broken: c.broken, steel: !!c.steel})), falter: () => falterPool.filter(f => f.life > 0).map(f => ({x: f.x, y: f.y, z: f.z})), funkel: () => ({x: funkelPos.x, y: funkelPos.y, z: funkelPos.z, color: funkelColor()}), spawnFalter, hurt,
  regions: () => regions.map(r => ({id: r.id, x: r.x, z: r.z, r: r.r, bridge: r.bridge, axis: r.axis, at: r.at, entry: r.entry, tower: r.tower})), jewels: () => jewels.map(j => ({id: j.id, kind: j.kind, v: j.v, x: j.x, y: j.y, z: j.z, got: j.got, hidden: j.hidden})),
  statues: () => dragonStatues.map(d => ({id: d.id, x: d.x, z: d.z, freed: d.freed})), thief: () => thief && {x: thief.x, z: thief.z, caught: thief.caught}, gates: () => worldGates.map(g => ({id: g.id, x: g.x, z: g.z, to: g.to, need: g.need, arrive: g.arrive})), hub: () => hub && {x: hub.x, z: hub.z, r: hub.r, bridge: hub.bridge, at: hub.at, entry: hub.entry}, setCore: (i, v = true) => { save.cores[i] = v; }, jewelValue, jewelTotal,
  portals: () => gamePortals.map(p => ({id: p.id, x: p.x, z: p.z, url: p.url})), navigated: () => window.__aeruNavigate || null, cam: () => ({yaw: camYaw, pitch: camPitch}), stick: (x, y) => { moveX = x; moveY = y; }, padInput: () => ({x: padX, y: padY}),
  autoAdjust, setQuality: q => { settings.quality = q; applySettings(); }, applySettings, settings
};
save = readSave(); $('continue').hidden = !save; menuStats();
if (loadProblem && !save) { $('saveNote').hidden = false; $('saveNote').textContent = 'Ein vorhandener Spielstand konnte nicht gelesen werden. Er wird vor einem neuen Abenteuer gesichert und nicht gelöscht.'; }
if (canvasMode) { $('graphicsNotice').textContent = 'Schräge 2D-Ansicht (kein WebGL in dieser App) · Spiel und Spielstand sind identisch'; }
function titleScene() { const titleSave = save; save = save ? JSON.parse(JSON.stringify(save)) : Q.freshSave(); newEngine(); buildLevel(save.level, true); save = titleSave || save; }
titleScene();
// Modelle laden; das Ladebild wartet darauf (höchstens einige Sekunden, siehe index.html). Danach das Titelbild mit Modellen neu aufbauen.
loadModels().then(ok => { if (ok && mode === 'title') titleScene(); window.__aeruReady = true; }, () => { window.__aeruReady = true; });
applySettings(); requestAnimationFrame(animate); if (!TEST) focusFirst('continue', 'start');
})();
