// Renderer setup, graphics profiles, adaptive resolution, profiling and
// resource disposal for map changes.
import { THREE } from './three.js';
import { globalCam } from './cam.js';
import { setCreatureQuality } from './organic.js';
import { setPeopleQuality } from './people.js';
import { Post, SHOULDER_GLSL } from './post.js';

// Ohne Nachbearbeitung (Stufe „Leistung“) läuft derselbe weiche Lichterauslauf direkt
// in den Materialien. Umgeschaltet wird über die Belichtung, ohne neue Shader zu bauen.
if (!THREE.ShaderChunk.tonemapping_pars_fragment.includes('softShoulder')) {
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
    SHOULDER_GLSL + '\nvec3 CustomToneMapping( vec3 color ) { return toneMappingExposure > 0.5 ? softShoulder(color) : color; }');
}

// Performance budget (documented in docs/ARCHITEKTUR.md):
// mobile target 30–60 fps, ≤ 150 draw calls, ≤ 350k triangles per frame.
export const PROFILES = {
  low: { label: 'Leistung', pixelRatio: 1.0, minScale: 0.6, shadows: 0, drawDistance: 85, lodDistance: 26, vegetation: 0.5, tufts: 0.35, particles: 0.4, outlines: false, terrainRes: 1024, targetFps: 30, post: false, carpet: 0 },
  medium: { label: 'Ausgewogen', pixelRatio: 1.5, minScale: 0.7, shadows: 1024, drawDistance: 120, lodDistance: 40, vegetation: 0.8, tufts: 0.7, particles: 0.7, outlines: true, terrainRes: 1024, targetFps: 45, post: true, carpet: 0.95, carpetDistance: 24 },
  high: { label: 'Qualität', pixelRatio: 2.0, minScale: 0.85, shadows: 2048, drawDistance: 170, lodDistance: 60, vegetation: 1, tufts: 1, particles: 1, outlines: true, terrainRes: 2048, targetFps: 55, post: true, carpet: 0.7, carpetDistance: 34 }
};

// Handys: weniger Pixel, kleinere Schatten, kürzerer Grasteppich und die
// leichte Nachbearbeitung (ohne Mehrfachabtastung, eine Bloom-Stufe).
const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
if (COARSE) {
  Object.assign(PROFILES.medium, { pixelRatio: 1.25, shadows: 512, lodDistance: 26, tufts: 0.55, carpet: 0.45, carpetDistance: 16, postLite: true, targetFps: 40 });
  Object.assign(PROFILES.high, { pixelRatio: 1.6, lodDistance: 40, carpet: 0.5, carpetDistance: 22, postLite: true });
}

export function detectProfile() {
  const coarse = matchMedia('(pointer:coarse)').matches;
  const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  if (coarse && (mem <= 3 || cores <= 4)) return 'low';
  if (coarse) return 'medium';
  return mem >= 8 && cores >= 8 ? 'high' : 'medium';
}

export class Renderer {
  constructor(canvas, profileName) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: profileName !== 'low', powerPreference: 'high-performance', alpha: false });
    // Stylised pipeline: colours are authored in display space, so the
    // renderer outputs linearly without tone mapping (bright, saturated look).
    this.renderer.outputEncoding = THREE.LinearEncoding;
    this.renderer.toneMapping = THREE.CustomToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x87b8d8);
    this.renderer.info.autoReset = false;   // Nachbearbeitung rendert mehrfach pro Bild; gezählt wird das ganze Bild
    this.scale = 1; this.frameTimes = []; this.adaptT = 0; this.adaptive = true; this._bad = 0; this._good = 0; this._fail = 0;
    this.setProfile(profileName);
    this.stats = { fps: 0, ms: 0, calls: 0, tris: 0, geos: 0, tex: 0, scale: 1 };
    this._acc = 0; this._frames = 0;
    addEventListener('resize', () => this.resize());
    screen.orientation?.addEventListener?.('change', () => setTimeout(() => this.resize(), 120));
  }
  setProfile(name) {
    this.profileName = PROFILES[name] ? name : 'medium';
    this.profile = PROFILES[this.profileName];
    setCreatureQuality(COARSE && this.profileName === 'high' ? 'medium' : this.profileName); setPeopleQuality(this.profileName);
    this.scale = 1; this.postOn = undefined;
    this.renderer.shadowMap.enabled = this.profile.shadows > 0;
    this.resize();
  }
  resize() {
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, this.profile.pixelRatio) * this.scale;
    this.renderer.setPixelRatio(Math.max(0.5, dpr));
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
    this.onResize && this.onResize(w, h);
  }
  // Adaptive resolution: lower the render scale when frames take too long.
  adapt(dt) {
    this._acc += dt; this._frames++;
    if (this._acc >= 1) {
      this.stats.fps = Math.round(this._frames / this._acc);
      this.stats.ms = +(this._acc / this._frames * 1000).toFixed(1);
      this._acc = 0; this._frames = 0;
      if (this.adaptive && !document.hidden) {
        const target = this.profile.targetFps;
        // Every resize reallocates the frame buffers and costs a visible
        // hitch, so only react to slow or fast phases that last a while
        // (2 s down, 5 s up) instead of flipping the scale every second.
        const slow = this.stats.fps < target * 0.8, fast = this.stats.fps > target * 1.15;
        this._bad = slow ? this._bad + 1 : 0; this._good = fast ? this._good + 1 : 0;
        // bleibt es trotz kleinster Auflösung zu langsam, fällt die Nachbearbeitung weg
        if (this._bad >= 3 && this.scale <= this.profile.minScale + 0.001 && this.profile.post && this.postOn !== false) { this.postOn = false; this._bad = 0; }
        if (this._bad >= 2 && this.scale > this.profile.minScale) { this.scale = Math.max(this.profile.minScale, this.scale - 0.1); this._bad = 0; this.resize(); }
        else if (this._good >= 5 && this.scale < 1) { this.scale = Math.min(1, this.scale + 0.05); this._good = 0; this.resize(); }
      }
      this.stats.scale = +this.scale.toFixed(2);
    }
  }
  // Builds the shaders of everything in the scene up front (hidden objects
  // included), so they are not compiled mid-game the first time a vegetation
  // chunk or creature comes into view – that caused hitches of up to a
  // second on phones while walking.
  precompile(scene, camera) {
    const hidden = [];
    scene.traverse(o => { if (!o.visible) { hidden.push(o); o.visible = true; } });
    try { this.renderer.compile(scene, camera); } catch (e) { console.warn('TASCHI: precompile', e); }
    for (const o of hidden) o.visible = false;
  }
  // grade: Farbabstimmung der Nachbearbeitung ('day', 'battle', 'indoor')
  // regionGrade: Farbabstimmung des Gebiets (look.js)
  render(scene, camera, grade = 'day', regionGrade = null) {
    globalCam.cam = camera;
    this.renderer.info.reset();
    const post = this.profile.post && this.postOn !== false;
    this.renderer.toneMappingExposure = post ? 0 : 1;
    if (post) {
      try {
        if (this.post && this.post.lite !== !!this.profile.postLite) { this.post.dispose(); this.post = null; }
        this.post ||= new Post(this.renderer, { lite: !!this.profile.postLite });
        if (this.post.gradeName !== grade || this.post.region !== regionGrade) this.post.grade(grade, regionGrade);
        this.post.render(scene, camera);
        this._fail = 0;
      } catch (e) {
        // ein einzelnes Bild darf misslingen (z. B. mitten im Gebietswechsel); erst bei Wiederholung ohne Nachbearbeitung weiter
        console.warn('TASCHI: Bild übersprungen', e?.stack || e); this.renderer.setRenderTarget(null);
        if (++this._fail >= 4) { this.postOn = false; this.renderer.toneMappingExposure = 1; this.renderer.render(scene, camera); }
      }
    } else this.renderer.render(scene, camera);
    const info = this.renderer.info;
    this.stats.calls = info.render.calls; this.stats.tris = info.render.triangles; this.stats.geos = info.memory.geometries; this.stats.tex = info.memory.textures;
  }
}

// Disposes every geometry, material and texture below an object, except
// shared resources (flagged with userData.shared).
export function disposeTree(obj) {
  const mats = new Set(), geos = new Set(), texs = new Set();
  obj.traverse(o => {
    if (o.userData.mask) texs.add(o.userData.mask);   // Geländemaske
    if (o.geometry && !o.geometry.userData?.shared) geos.add(o.geometry);
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of ms) {
      if (m.userData?.shared) continue;
      mats.add(m);
      for (const k of ['map', 'emissiveMap', 'alphaMap', 'normalMap']) if (m[k] && !m[k].userData?.shared) texs.add(m[k]);
    }
    if (o.isInstancedMesh && o.dispose) o.dispose();
  });
  geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); texs.forEach(t => t.dispose());
  return { geometries: geos.size, materials: mats.size, textures: texs.size };
}

// Figuren und Taschis freigeben: Skelett-Texturen, eigene Materialien und Geometrien.
// Bildtexturen bleiben, weil sich viele Figuren dieselbe Palette teilen.
export function disposeActor(root) {
  root.traverse(o => {
    if (o.isSkinnedMesh) o.skeleton?.dispose();
    if (o.geometry && !o.geometry.userData?.shared) o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) if (!m.userData?.shared) m.dispose();
  });
}
