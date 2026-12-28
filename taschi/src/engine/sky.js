// Sky dome, sun/moon, clouds, stars, day-night lighting and weather particles.
import { THREE } from './three.js';
import { particleTexture } from './textures.js';
import { globalUniforms } from './materials.js';
import { setNightGlow } from './buildings.js';
import { Backdrop } from './backdrop.js';
import { Motes } from './motes.js';

const NIGHT_TOP = new THREE.Color(0x0d1636), NIGHT_BOTTOM = new THREE.Color(0x2a3566), DUSK = new THREE.Color(0xf29a6a);
// reused every frame instead of allocating new objects (less garbage collection)
const C_TOP = new THREE.Color(), C_BOTTOM = new THREE.Color(), C_GREY_TOP = new THREE.Color(0x8a96a6), C_GREY_BOTTOM = new THREE.Color(0xb6bec8), C_HEMI_NIGHT = new THREE.Color(0x8090c8), C_CLOUD_NIGHT = new THREE.Color(0x4a5580), C_FOG = new THREE.Color(), C_MIST = new THREE.Color(0xc8d0d4);
const SUN_DIR = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), AX = new THREE.Vector3(), AY = new THREE.Vector3(), SNAP = new THREE.Vector3();

// Wolken aus dem Himmelsfoto: nur helle, ungesättigte Stellen werden übernommen,
// der Himmel selbst behält die Farben der Region. Auch im Kampf genutzt (battle-scene.js).
export const PANO_GLSL = `vec3 panoClouds(vec3 c, vec3 bottom, vec3 d, float rot, float night, float amount) {
  float el = asin(clamp(d.y, 0.0, 1.0)) / 1.5707963;
  vec3 p = texture2D(tPano, vec2(fract(atan(d.z, d.x) / 6.2831853 + rot), mix(0.016, 1.0, el))).rgb;
  float mx = max(p.r, max(p.g, p.b)), sat = (mx - min(p.r, min(p.g, p.b))) / max(mx, 0.001);
  float a = (1.0 - smoothstep(0.08, 0.42, sat)) * smoothstep(0.35, 0.75, mx) * smoothstep(0.0, 0.08, el) * amount;
  float lum = dot(p, vec3(0.3, 0.5, 0.2));
  vec3 cloud = mix(bottom, vec3(1.0), 0.6) * (0.52 + 0.62 * lum) * (1.0 - night * 0.72);
  return mix(c, cloud, a * 0.92);
}`;

export class Sky {
  constructor(scene, quality) {
    this.scene = scene; this.quality = quality;
    this.uniforms = { top: { value: new THREE.Color(0x7fc4ec) }, bottom: { value: new THREE.Color(0xe7f6ff) }, sunDir: { value: new THREE.Vector3(0.3, 0.8, 0.2) }, sunColor: { value: new THREE.Color(0xfff2c0) }, night: { value: 0 }, tPano: { value: null }, uPano: { value: 0 }, uPanoRot: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 }, uTime: globalUniforms.uTime };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunColor; uniform float night; varying vec3 vDir;
        uniform sampler2D tPano; uniform float uPano; uniform float uPanoRot; uniform float uAurora; uniform float uMoon; uniform float uTime;
        float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
        // Polarlicht: wehende Vorhänge aus Grün und Violett
        vec3 aurora(vec3 d) { if (d.y < 0.04) return vec3(0.0); vec2 p = d.xz / (d.y + 0.28); float t = uTime * 0.05, w = ns(p * 1.3 + t) * 2.0 + ns(p * 3.1 - t * 1.4);
          float a = pow(1.0 - abs(sin(p.x * 1.6 + w * 1.5 + t)), 5.0), b = pow(1.0 - abs(sin(p.y * 1.3 - w * 1.2 + 1.7)), 6.0), ray = 0.65 + 0.35 * ns(vec2(atan(d.z, d.x) * 38.0, t * 6.0));
          return (vec3(0.12, 0.95, 0.55) * a + vec3(0.5, 0.28, 0.95) * b + vec3(0.1, 0.4, 0.8) * a * b) * ray * smoothstep(0.04, 0.34, d.y) * (1.0 - smoothstep(0.72, 1.0, d.y)); }
        ${PANO_GLSL}
        void main(){ float h = clamp(vDir.y * 1.4 + 0.15, 0.0, 1.0); vec3 c = mix(bottom, top, pow(h, 0.8));
          if (uPano > 0.0 && vDir.y > 0.0) c = panoClouds(c, bottom, normalize(vDir), uPanoRot, night, uPano);
          vec3 sd = normalize(sunDir), dn = normalize(vDir); float s = max(dot(dn, sd), 0.0);
          c += sunColor * (smoothstep(0.99935, 0.9996, s) * 5.0 + pow(s, 260.0) * 0.8 + pow(s, 14.0) * 0.2) * (1.0 - smoothstep(0.35, 0.7, night));
          if (night > 0.3) {
            // Mond mit Kratern und Hof
            float r = acos(min(s, 1.0)) / (0.045 + uMoon * 0.035); vec3 mx = normalize(cross(vec3(0.0, 1.0, 0.0), sd)), my = cross(sd, mx); vec2 mq = vec2(dot(dn, mx), dot(dn, my)) / (0.045 + uMoon * 0.035);
            float disc = 1.0 - smoothstep(0.94, 1.0, r), k = smoothstep(0.3, 0.75, night);
            c = mix(c, vec3(1.25, 1.22, 1.1) * (0.78 + 0.3 * ns(mq * 3.0 + 4.0) - 0.14 * smoothstep(0.55, 0.7, ns(mq * 2.2 + 9.0))), disc * k);
            c += vec3(0.55, 0.62, 0.95) * exp(-r * 0.7) * 0.5 * k * (1.0 - disc);
            c += aurora(dn) * uAurora * k;
          }
          gl_FragColor = vec4(c, 1.0); }`
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), mat);
    this.dome.renderOrder = -10; this.dome.frustumCulled = false;
    scene.add(this.dome);
    // stars
    const starGeo = new THREE.BufferGeometry(), n = 700, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, y = Math.abs(u) * 0.95 + 0.05, r = Math.sqrt(1 - y * y); pos[i * 3] = Math.cos(a) * r * 380; pos[i * 3 + 1] = y * 380; pos[i * 3 + 2] = Math.sin(a) * r * 380; }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, map: particleTexture('soft'), transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, opacity: 0, depthWrite: false, depthTest: false, fog: false }));
    this.stars.frustumCulled = false; this.stars.renderOrder = -9.5; scene.add(this.stars);
    // clouds: soft billboards
    this.clouds = new THREE.Group(); scene.add(this.clouds);
    const cmat = new THREE.SpriteMaterial({ map: particleTexture('soft'), color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group();
      for (let k = 0; k < 5; k++) { const s = new THREE.Sprite(cmat); s.scale.set(60 + Math.random() * 40, 30 + Math.random() * 15, 1); s.position.set((k - 2) * 28 + Math.random() * 10, Math.random() * 8, Math.random() * 10); g.add(s); }
      const a = Math.random() * Math.PI * 2, d = 200 + Math.random() * 120;
      g.position.set(Math.cos(a) * d, 90 + Math.random() * 50, Math.sin(a) * d);
      this.clouds.add(g);
    }
    this.cloudMat = cmat;
    // Himmelsfoto (CC0, Poly Haven „Kloofendal 48d Partly Cloudy“), ersetzt nach dem Laden die einfachen Wolken
    new THREE.TextureLoader().load(new URL('../../assets/textures/sky.jpg', import.meta.url).href, (t) => {
      t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.userData = { shared: true };
      this.uniforms.tPano.value = t; this.clouds.visible = false;
    }, undefined, () => {});
    // lights
    this.hemi = new THREE.HemisphereLight(0xe9f6ff, 0x6a7a55, 0.85);
    this.sun = new THREE.DirectionalLight(0xfff0d0, 1.0);
    this.sun.castShadow = quality.shadows > 0;
    if (this.sun.castShadow) {
      this.sun.shadow.mapSize.set(quality.shadows, quality.shadows);
      const c = this.sun.shadow.camera; c.left = -38; c.right = 38; c.top = 38; c.bottom = -38; c.near = 1; c.far = 160;
      this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.04;
    }
    scene.add(this.hemi, this.sun, this.sun.target);
    this.weather = null;
    this.palette = null;
    this.lightning = 0;
  }
  // look: Horizont, Schwebeteilchen, Licht und Polarlicht des Gebiets (look.js)
  setPalette(pal, fixedNight = false, look = null) {
    this.palette = pal; this.fixedNight = fixedNight;
    if (look === this.look) return;
    this.dropLook(); this.look = look;
    if (!look) return;
    this.backdrop = new Backdrop(look); this.motes = new Motes(look, this.quality.particles);
    this.scene.add(this.backdrop.root, this.motes.root);
    this.uniforms.uAurora.value = look.aurora || 0; this.uniforms.uMoon.value = look.moon || 0;
  }
  dropLook() { for (const o of [this.backdrop, this.motes]) if (o) { this.scene.remove(o.root); o.dispose(); } this.backdrop = this.motes = null; this.look = null; }
  // minutes 0..1439
  update(dt, minutes, focus, camera) {
    const pal = this.palette;
    if (!pal) return;
    const hour = minutes / 60;
    // daylight curve: 0 at night, 1 at noon
    let day = Math.max(0, Math.min(1, Math.sin((hour - 6) / 12 * Math.PI) * 1.4 + 0.15));
    if (hour < 5.5 || hour > 20.5) day = 0;
    if (this.fixedNight) day = Math.min(day, 0.25);
    const night = 1 - day;
    const dusk = Math.max(0, 1 - Math.abs(hour - 19) / 1.4) + Math.max(0, 1 - Math.abs(hour - 6.5) / 1.2);
    const top = C_TOP.set(pal.sky[0]).lerp(NIGHT_TOP, night * 0.92);
    const bottom = C_BOTTOM.set(pal.sky[1]).lerp(NIGHT_BOTTOM, night * 0.85).lerp(DUSK, Math.min(0.55, dusk * 0.5) * (1 - night * 0.5));
    if (this.weather && ['rain', 'storm', 'fog', 'snow'].includes(this.weather.kind)) { top.lerp(C_GREY_TOP, 0.45); bottom.lerp(C_GREY_BOTTOM, 0.45); }
    this.uniforms.top.value.copy(top); this.uniforms.bottom.value.copy(bottom);
    const G = globalUniforms, bad = this.weather && ['rain', 'storm', 'fog', 'snow'].includes(this.weather.kind);
    G.uSkyTop.value.copy(top); G.uSkyBottom.value.copy(bottom); G.uNight.value = night; G.uClouds.value = night > 0.6 || bad ? 0 : 0.34 * day;
    this.uniforms.night.value = night;
    const ang = (hour - 6) / 12 * Math.PI;
    const sunDir = SUN_DIR.set(Math.cos(ang) * 0.6, Math.max(0.12, Math.sin(ang)), 0.45).normalize();
    if (night > 0.7) sunDir.set(-0.4, 0.7, 0.3).normalize(); // moonlight
    this.uniforms.sunDir.value.copy(sunDir);
    G.uSunDir.value.copy(sunDir);
    // Sonne im Foto (bei u ≈ 0,6) auf die Sonne des Spiels drehen; Wolken bei schlechtem Wetter dichter
    this.uniforms.uPanoRot.value = 0.6 - Math.atan2(sunDir.z, sunDir.x) / (Math.PI * 2);
    this.uniforms.uPano.value = this.uniforms.tPano.value ? (this.weather && ['rain', 'storm', 'fog', 'snow'].includes(this.weather.kind) ? 0.55 : 1) : 0;
    // snap the shadow camera to whole shadow-map texels (in light space), so
    // shadow edges do not crawl and flicker while the player walks
    let f = focus;
    if (this.sun.castShadow) {
      const sc = this.sun.shadow.camera, texel = (sc.right - sc.left) / this.sun.shadow.mapSize.x;
      AX.crossVectors(UP, sunDir).normalize(); AY.crossVectors(sunDir, AX);
      const a = Math.round(focus.dot(AX) / texel) * texel, b = Math.round(focus.dot(AY) / texel) * texel, c = focus.dot(sunDir);
      f = SNAP.copy(AX).multiplyScalar(a).addScaledVector(AY, b).addScaledVector(sunDir, c);
    }
    this.sun.position.copy(f).addScaledVector(sunDir, 70);
    this.sun.target.position.copy(f);
    // warme Sonne, kühles Himmelslicht: Formen bekommen Tiefe, Schatten bleiben farbig
    const K = this.look, dim = this.weather?.dim ?? 1;
    this.sun.color.set(night > 0.7 ? 0xa6bcff : K?.sun ?? 0xfff0d0).lerp(DUSK, Math.min(0.6, dusk * 0.5));
    this.sun.intensity = (night > 0.7 ? 0.42 : 0.24 + day * 0.68) * dim;
    G.uSunCol.value.copy(this.sun.color).multiplyScalar(Math.min(1, this.sun.intensity * 1.1));
    this.hemi.intensity = (0.44 + day * 0.14) * (0.4 + dim * 0.6);
    this.hemi.color.set(K?.amb ?? 0xe9f6ff).lerp(C_HEMI_NIGHT, night * 0.75);
    this.hemi.groundColor.set(pal.grass).multiplyScalar(0.5 + day * 0.22).lerp(C_HEMI_NIGHT, night * 0.25);
    if (this.lightning > 0) { this.lightning -= dt; this.hemi.intensity += 1.5 * Math.max(0, this.lightning); }
    this.stars.material.opacity = Math.max(0, night - 0.35) * 1.2;
    this.cloudMat.color.set(0xffffff).lerp(C_CLOUD_NIGHT, night * 0.8);
    this.dome.position.copy(camera.position); this.stars.position.copy(camera.position);
    // Kuppel immer innerhalb der Sichtweite halten, sonst fehlen bei kurzer Sichtweite die Bildecken
    const fit = Math.min(1, camera.far * 0.8 / 400); this.dome.scale.setScalar(fit); this.stars.scale.setScalar(fit);
    this.clouds.position.set(camera.position.x, 0, camera.position.z);
    this.clouds.rotation.y += dt * 0.004;
    const out = this.dome.visible;
    if (this.backdrop) { this.backdrop.root.visible = this.motes.root.visible = out; if (out) { this.backdrop.update(camera, night); this.motes.update(camera, focus, innerHeight * this.quality.pixelRatio); } }
    if (this.scene.fog) {
      const fogCol = C_FOG.set(pal.fog).lerp(NIGHT_BOTTOM, night * 0.8).lerp(bottom, 0.55);
      if (this.weather?.fog) fogCol.lerp(C_MIST, 0.5 * (1 - night * 0.7));
      this.scene.fog.color.copy(fogCol);
    }
    setNightGlow(Math.max(0, night - 0.25) * 1.3);
    this.night = night;
    if (this.weather) this.updateWeather(dt, focus);
    return night;
  }
  setWeather(kind) {
    if (this.weather?.points) { this.scene.remove(this.weather.points); this.weather.points.geometry.dispose(); this.weather.points.material.dispose(); }
    this.weather = null;
    if (!kind || kind === 'clear' || kind === 'clouds') { globalUniforms.uWind.value = kind === 'clouds' ? 1.2 : 1; return; }
    const cfg = {
      rain: { n: 1400, color: 0xaecbe8, size: 0.5, speed: 26, tex: 'drop', dim: 0.75, spread: 40 },
      storm: { n: 1800, color: 0xb6c6dc, size: 0.55, speed: 34, tex: 'drop', dim: 0.6, spread: 40, lightning: true },
      snow: { n: 1300, color: 0xffffff, size: 0.35, speed: 2.4, tex: 'soft', dim: 0.85, spread: 36, drift: 1.2 },
      petals: { n: 260, color: 0xf8b4cc, size: 0.32, speed: 1.4, tex: 'petal', spread: 30, drift: 2 },
      leaves: { n: 220, color: 0xb6d46a, size: 0.32, speed: 1.6, tex: 'petal', spread: 30, drift: 2.2 },
      embers: { n: 300, color: 0xffa040, size: 0.22, speed: -1.8, tex: 'soft', spread: 30, drift: 1, additive: true },
      stars: { n: 240, color: 0xfff6c0, size: 0.25, speed: 0.3, tex: 'star', spread: 28, drift: 0.4, additive: true },
      sparkle: { n: 200, color: 0xbff4ff, size: 0.22, speed: 0.4, tex: 'star', spread: 26, drift: 0.3, additive: true },
      fog: { n: 0, fog: true, dim: 0.85 },
      wind: { n: 120, color: 0xe8eef0, size: 0.18, speed: 0.6, tex: 'soft', spread: 30, drift: 6 }
    }[kind];
    if (!cfg) return;
    globalUniforms.uWind.value = kind === 'wind' || kind === 'storm' ? 2.2 : 1;
    const n = Math.round(cfg.n * this.quality.particles);
    this.weather = { kind, ...cfg, t: 0 };
    if (!n) return;
    const pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * cfg.spread * 2; pos[i * 3 + 1] = Math.random() * 22; pos[i * 3 + 2] = (Math.random() - 0.5) * cfg.spread * 2; seed[i] = Math.random(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.userData.seed = seed;
    const m = new THREE.PointsMaterial({ color: cfg.color, size: cfg.size, map: particleTexture(cfg.tex), transparent: true, opacity: 0.85, depthWrite: false, blending: cfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false;
    this.scene.add(pts);
    this.weather.points = pts;
  }
  updateWeather(dt, focus) {
    const w = this.weather;
    w.t += dt;
    if (w.lightning && Math.random() < dt * 0.08) { this.lightning = 0.25; this.onThunder && this.onThunder(); }
    if (!w.points) return;
    const pos = w.points.geometry.attributes.position, seed = w.points.geometry.userData.seed;
    const sp = w.spread;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      y -= w.speed * dt * (0.7 + seed[i] * 0.6);
      if (w.drift) { x += Math.sin(w.t * 0.8 + seed[i] * 20) * w.drift * dt; z += Math.cos(w.t * 0.6 + seed[i] * 13) * w.drift * dt * 0.6; }
      if (y < 0) y += 22; if (y > 22) y -= 22;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    // recentre around the player
    w.points.position.set(focus.x - ((focus.x % (sp * 2)) + sp * 2) % (sp * 2) * 0, 0, 0);
    w.points.position.set(Math.round(focus.x / 4) * 4, focus.y - 4, Math.round(focus.z / 4) * 4);
  }
  dispose() {
    this.setWeather(null); this.dropLook();
    for (const o of [this.dome, this.stars, this.clouds, this.hemi, this.sun, this.sun.target]) this.scene.remove(o);
    this.dome.geometry.dispose(); this.dome.material.dispose(); this.stars.geometry.dispose(); this.stars.material.dispose();
  }
}
