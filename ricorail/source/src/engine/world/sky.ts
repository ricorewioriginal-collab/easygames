// Himmel (Verlauf, Sonne/Mond, Sterne), Licht, Nebel je Tageszeit und Wetter; Niederschlag um die Kamera.
import * as THREE from 'three';
import type { WorldEnv } from './index';
import { smooth01 } from './noise';
import type { WorldU } from './materials';

// Der Himmel (Streuung, zwei Wolkenschichten mit Selbstschatten) wird selten in eine Panorama-Textur gerechnet; je Bild kostet er
// nur einen Texturzugriff. Dieselbe Funktion liefert die Spiegelungsumgebung (PMREM) für Lack, Glas und Nässe.
const SKY_FN = `uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uGnd; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uLit; uniform vec3 uShade; uniform float uCov; uniform float uOff; uniform float uCirrus;
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p, int o){ float s = 0.0, a = 0.5; for (int i = 0; i < 7; i++) { if (i >= o) break; s += a * vn(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p + 17.3; a *= 0.5; } return s; }
float dens(vec2 p, int o){ float b = fb(p * 0.55 + 3.0, 3); float n = fb(p, o) * 0.72 + b * 0.36; return smoothstep(uCov, uCov + 0.2, n); }
vec3 sky(vec3 d){
  float h = max(d.y, 0.0), sd = max(dot(d, uSunDir), 0.0);
  vec3 col = mix(uHor, uZen, 1.0 - exp(-h * 3.4)); col = mix(col, uZen * 0.82, smoothstep(0.35, 1.0, h));
  col += uSunCol * (pow(sd, 8.0) * 0.10 + pow(sd, 90.0) * 0.35 + pow(sd, 900.0) * 1.2);
  if (d.y > 0.004) {
    // Schleierwolken
    vec2 q = d.xz / (d.y + 0.25) * 1.1 + uOff * 0.3; float ci = smoothstep(0.45, 0.95, fb(q * vec2(0.9, 2.8), 5) + 0.18 * fb(q * 6.0, 3)) * uCirrus * smoothstep(0.02, 0.3, d.y);
    col = mix(col, uLit * 0.95, ci * 0.55);
    // Haufenwolken: Dichte zur Sonne hin abgetastet
    vec2 p = d.xz / (d.y + 0.09) * 1.25 + uOff; int oc = d.y < 0.08 ? 4 : 6; float c = dens(p, oc);
    if (c > 0.003) {
      vec2 sdir = normalize(uSunDir.xz + 1e-4) * 0.16; float l = c * 0.55 + dens(p + sdir, 4) * 0.5 + dens(p + sdir * 2.4, 3) * 0.35;
      float lit = exp(-l * 1.55), edge = pow(sd, 10.0) * (1.0 - c) * 1.3;
      vec3 cc = mix(uShade, uLit, clamp(lit * 1.55 + 0.05, 0.0, 1.0)) + uSunCol * edge * 0.35;
      cc = mix(cc, uHor, exp(-d.y * 13.0) * 0.8); col = mix(col, cc, c * smoothstep(0.0, 0.05, d.y));
    }
  } else col = mix(uHor, uGnd, clamp(-d.y * 6.0, 0.0, 1.0));
  return col;
}`;
const BAKE_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// Halbkugel-Abbildung (viel Auflösung am Horizont) bzw. gewöhnliches Panorama
const DOME_BAKE = `varying vec2 vUv; ${SKY_FN} void main(){ float a = (vUv.x - 0.5) * 6.2831853, e = vUv.y * 1.06 - 0.06; float el = sign(e) * e * e * 1.5707963; gl_FragColor = vec4(sky(vec3(cos(el) * sin(a), sin(el), cos(el) * cos(a))), 1.0); }`;
const ENV_BAKE = `varying vec2 vUv; ${SKY_FN} void main(){ float a = (vUv.x - 0.5) * 6.2831853, el = (vUv.y - 0.5) * 3.14159265; vec3 c = sky(vec3(cos(el) * cos(a), sin(el), cos(el) * sin(a))); gl_FragColor = vec4(min(c, vec3(12.0)), 1.0); }`;
const SKY_VS = `varying vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.99999, p.w); }`;
const SKY_FS = `uniform sampler2D tSky; uniform float uDrift; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform vec3 uFlash; varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir); float el = asin(clamp(d.y, -1.0, 1.0)) / 1.5707963, e = sign(el) * sqrt(abs(el));
  vec3 col = textureGrad(tSky, vec2(atan(d.x, d.z) / 6.2831853 + 0.5, (max(e, -0.055) + 0.06) / 1.06), vec2(0.0), vec2(0.0)).rgb;
  float sd = dot(d, uSunDir); col += uSunCol * smoothstep(0.99985, 0.99996, sd) * 14.0;
  float md = dot(d, uMoonDir); if (md > 0.9994) { vec3 r = normalize(cross(uMoonDir, vec3(0, 1, 0))), u = cross(r, uMoonDir); vec2 m = vec2(dot(d, r), dot(d, u)) * 90.0; col += uMoonCol * smoothstep(0.99990, 0.99992, md) * (0.75 + 0.25 * sin(m.x * 5.0 + sin(m.y * 7.0) * 1.6)); }
  col += uFlash;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const STAR_VS = `attribute float aB; uniform float uOp; varying float vB;
void main(){ vB = aB * uOp; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.99998, p.w); gl_PointSize = 1.0 + aB * 1.6; }`;
const STAR_FS = `varying float vB; void main(){ gl_FragColor = vec4(vec3(vB), 1.0); }`;

const CLOUD: Record<WorldEnv['weather'], number> = { clear: 0, cloudy: 0.65, rain: 0.85, storm: 0.95, snow: 0.8, fog: 0.9 };
const lin = (hex: number) => new THREE.Color(hex);
const K = {
  dayZ: lin(0x2a63b8), dayH: lin(0xb4cfe4), nightZ: lin(0x060b1c), nightH: lin(0x1b2842), duskZ: lin(0x3a3f78), duskH: lin(0xf59a5a),
  grey: lin(0x9aa0a8), sunW: lin(0xfff4e0), sunO: lin(0xffa050), moon: lin(0x8fa6d8), gnd: lin(0x4a4a44), hemiG: lin(0x5a5040),
};

export class Sky {
  readonly sun = new THREE.DirectionalLight(0xffffff, 2);
  readonly ambient = new THREE.HemisphereLight(0xbfd8ff, 0x5a5040, 1);
  readonly fog = new THREE.Fog(0xa9cbe8, 500, 2500);
  readonly bg = new THREE.Color();
  /** 0 = Tag, 1 = Nacht */
  night = 0;
  /** Helligkeit 0..1 für Niederschlag */
  light = 1;
  private dome: THREE.Mesh; private stars: THREE.Points;
  private u: Record<string, THREE.IUniform>;
  private starU = { uOp: { value: 0 } };
  private rt: THREE.WebGLRenderTarget | null = null; private envEq: THREE.WebGLRenderTarget | null = null; private envRT: THREE.WebGLRenderTarget | null = null;
  private pm: THREE.PMREMGenerator | null = null; private bakeScene = new THREE.Scene(); private bakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private bakeMat: THREE.ShaderMaterial; private envMat: THREE.ShaderMaterial; private bakeQuad: THREE.Mesh; private bu: Record<string, THREE.IUniform>;
  private lastKey = ''; private lastBake = -1e9; private shadowR = 90;
  /** true: Ausgabe direkt auf den Bildschirm (Nebelfarbe für three-Material entsprechend umrechnen) */
  direct = true;
  private flash = 0; private prevL = false; private time = 0;
  private sd = new THREE.Vector3(); private md = new THREE.Vector3();
  private zen = new THREE.Color(); private hor = new THREE.Color(); private tc = new THREE.Color(); private tv = new THREE.Vector3(); private tr = new THREE.Vector3(); private tu = new THREE.Vector3();

  constructor(private scene: THREE.Scene, private R: THREE.WebGLRenderer | null, private WU: WorldU, level: 'low' | 'mid' | 'high') {
    const V = () => ({ value: new THREE.Color() });
    this.bu = { uZen: V(), uHor: V(), uGnd: V(), uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: V(), uLit: V(), uShade: V(), uCov: { value: 0.6 }, uOff: { value: 0 }, uCirrus: { value: 0.5 } };
    this.u = { tSky: { value: null }, uDrift: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: V(), uMoonDir: { value: new THREE.Vector3(0, -1, 0) }, uMoonCol: V(), uFlash: V() };
    this.bakeMat = new THREE.ShaderMaterial({ uniforms: this.bu, vertexShader: BAKE_VS, fragmentShader: DOME_BAKE, depthTest: false, depthWrite: false });
    this.envMat = new THREE.ShaderMaterial({ uniforms: this.bu, vertexShader: BAKE_VS, fragmentShader: ENV_BAKE, depthTest: false, depthWrite: false });
    this.bakeQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bakeMat); this.bakeQuad.frustumCulled = false; this.bakeScene.add(this.bakeQuad);
    if (R && typeof R.setRenderTarget === 'function') {
      const w = level === 'low' ? 1024 : 2048, o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
      this.rt = new THREE.WebGLRenderTarget(w, w / 2, o); this.rt.texture.wrapS = THREE.RepeatWrapping; this.u.tSky.value = this.rt.texture;
      this.envEq = new THREE.WebGLRenderTarget(256, 128, o); this.envEq.texture.mapping = THREE.EquirectangularReflectionMapping; this.pm = new THREE.PMREMGenerator(R);
    }
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), mat);
    this.dome.name = 'sky'; this.dome.frustumCulled = false; this.dome.renderOrder = -1000;
    // Sterne
    const n = 900, pos = new Float32Array(n * 3), br = new Float32Array(n);
    let s = 12345;
    const r = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296);
    for (let i = 0; i < n; i++) {
      const y = 0.05 + r() * 0.95, a = r() * Math.PI * 2, k = Math.sqrt(1 - y * y);
      pos[i * 3] = Math.cos(a) * k * 90; pos[i * 3 + 1] = y * 90; pos[i * 3 + 2] = Math.sin(a) * k * 90; br[i] = 0.3 + r() * r() * 0.7;
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aB', new THREE.BufferAttribute(br, 1));
    this.stars = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: this.starU, vertexShader: STAR_VS, fragmentShader: STAR_FS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.stars.name = 'stars'; this.stars.frustumCulled = false; this.stars.renderOrder = -999;
    this.sun.name = 'sun'; this.ambient.name = 'ambient';
    this.sun.shadow.mapSize.set(level === 'high' ? 4096 : 2048, level === 'high' ? 4096 : 2048); this.shadowR = level === 'high' ? 110 : 70;
    const sc = this.sun.shadow.camera; sc.left = sc.bottom = -this.shadowR; sc.right = sc.top = this.shadowR; sc.near = 1; sc.far = 1200;
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.04;
    scene.add(this.dome, this.stars, this.sun, this.sun.target, this.ambient);
    scene.fog = this.fog; scene.background = this.bg;
  }

  update(cam: THREE.Vector3, env: WorldEnv, dt: number, viewDist: number, shadows: boolean, fwd?: THREE.Vector3) {
    this.time += dt;
    const season = env.season, off = season === 'summer' ? 0.18 : season === 'winter' ? -0.18 : 0;
    const a = ((env.timeOfDay % 86400) / 86400 - 0.5) * Math.PI * 2;
    const sinE = Math.max(-1, Math.min(1, 0.78 * Math.cos(a) + off)), cosE = Math.sqrt(1 - sinE * sinE);
    let hx = -Math.sin(a), hz = 0.5 * Math.cos(a); const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
    this.sd.set(hx * cosE, sinE, hz * cosE); this.md.copy(this.sd).negate();
    const day = smooth01((sinE + 0.08) / 0.35), dusk = Math.exp(-((sinE / 0.13) ** 2));
    const cloud = CLOUD[env.weather] ?? 0;
    // Blitz: steigende Flanke startet kurzen Lichtblitz
    if (env.lightning && !this.prevL) this.flash = 1;
    this.prevL = !!env.lightning;
    this.flash = Math.max(0, this.flash - dt * 3.5);
    const fl = this.flash > 0 ? this.flash * (0.6 + 0.4 * Math.sin(this.time * 60)) : 0;
    // Himmelsfarben
    const zen = this.zen.copy(K.nightZ).lerp(K.dayZ, day).lerp(K.duskZ, dusk * 0.45 * (1 - cloud));
    const hor = this.hor.copy(K.nightH).lerp(K.dayH, day).lerp(K.duskH, dusk * 0.75 * (1 - cloud));
    const gb = 0.06 + 0.94 * day;
    this.tc.copy(K.grey).multiplyScalar(gb * (env.weather === 'storm' ? 0.55 : 0.85)); zen.lerp(this.tc, cloud);
    this.tc.copy(K.grey).multiplyScalar(gb * (env.weather === 'storm' ? 0.65 : 1)); hor.lerp(this.tc, cloud);
    this.u.uFlash.value.setScalar(fl * 0.6);
    const B = this.bu, clr = 1 - cloud, storm = env.weather === 'storm';
    B.uZen.value.copy(zen); B.uHor.value.copy(hor); B.uGnd.value.copy(K.gnd).multiplyScalar(0.1 + 0.6 * day).lerp(hor, 0.35); B.uSunDir.value.copy(this.sd);
    B.uSunCol.value.copy(K.sunO).lerp(K.sunW, smooth01(sinE / 0.3)).multiplyScalar(sinE > -0.12 ? (1 - cloud * 0.95) * smooth01((sinE + 0.12) / 0.14) : 0);
    // Wolken: Sonnenseite, Schattenseite, Bedeckung
    B.uLit.value.copy(K.sunO).lerp(K.sunW, smooth01(sinE / 0.28)).multiplyScalar(0.02 + day * (storm ? 0.42 : 0.62 + 0.46 * clr)); B.uShade.value.copy(hor).lerp(zen, 0.45).multiplyScalar(storm ? 0.42 : 0.62 + 0.1 * clr).lerp(this.tc.copy(K.duskH).multiplyScalar(0.5 * day + 0.12), dusk * 0.4 * clr);
    B.uCov.value = env.weather === 'clear' ? 0.6 : env.weather === 'cloudy' ? 0.4 : env.weather === 'fog' ? 0.9 : 0.3; B.uCirrus.value = env.weather === 'clear' ? 0.7 : env.weather === 'cloudy' ? 0.4 : 0;
    (this.u.uSunDir.value as THREE.Vector3).copy(this.sd); (this.u.uMoonDir.value as THREE.Vector3).copy(this.md); this.u.uSunCol.value.copy(B.uSunCol.value);
    (this.u.uMoonCol.value as THREE.Color).copy(K.moon).multiplyScalar((1 - day) * (1 - cloud) * 1.6);
    this.bake(env, a);
    this.starU.uOp.value = (1 - smooth01((sinE + 0.15) / 0.15)) * (1 - cloud);
    this.stars.visible = this.starU.uOp.value > 0.01;
    // Licht
    const useSun = sinE > -0.03;
    const dir = useSun ? this.sd : this.md;
    const I = useSun ? 3.6 * smooth01((sinE + 0.03) / 0.25) * (1 - cloud * 0.86) : 1.5 * smooth01((-sinE - 0.03) / 0.15) * (1 - cloud * 0.8);
    this.sun.intensity = I;
    if (useSun) this.sun.color.copy(K.sunO).lerp(K.sunW, smooth01(sinE / 0.3)); else this.sun.color.copy(K.moon);
    // Schattenkarte vor die Kamera legen und auf ganze Texel runden (kein Flimmern)
    const ahead = this.shadowR * 0.62, fx = fwd ? fwd.x : 0, fz = fwd ? fwd.z : 0, tx0 = cam.x + fx * ahead, ty0 = cam.y - 4, tz0 = cam.z + fz * ahead;
    const L = this.tv.set(dir.x, Math.max(0.07, dir.y), dir.z).normalize(), rx = this.tr.set(L.z, 0, -L.x).normalize(), up = this.tu.crossVectors(L, rx), tex = (2 * this.shadowR) / this.sun.shadow.mapSize.x;
    const pr = Math.round((tx0 * rx.x + ty0 * rx.y + tz0 * rx.z) / tex) * tex, pu = Math.round((tx0 * up.x + ty0 * up.y + tz0 * up.z) / tex) * tex, pl = tx0 * L.x + ty0 * L.y + tz0 * L.z;
    this.sun.target.position.set(rx.x * pr + up.x * pu + L.x * pl, rx.y * pr + up.y * pu + L.y * pl, rx.z * pr + up.z * pu + L.z * pl);
    this.sun.position.copy(this.sun.target.position).addScaledVector(L, 500);
    this.sun.castShadow = shadows && I > 0.05;
    this.ambient.intensity = 1.5 + 0.87 * day * (1 - 0.1 * cloud) + fl * 3;
    this.ambient.color.copy(hor).lerp(zen, 0.45).lerp(this.tc.setScalar(this.zen.g * 0.6 + this.hor.g * 0.4), 0.62).addScalar(0.03); this.ambient.color.r += 0.03 * (1 - day); this.ambient.color.g += 0.045 * (1 - day); this.ambient.color.b += 0.085 * (1 - day);
    this.ambient.groundColor.copy(K.hemiG).multiplyScalar(0.34 + 0.78 * day);
    this.night = 1 - day;
    this.light = 0.15 + 0.85 * day;
    // Nebel
    const w = env.weather;
    const far = w === 'fog' ? 230 : viewDist * (w === 'clear' ? 1.0 : w === 'cloudy' ? 0.9 : w === 'rain' ? 0.55 : w === 'storm' ? 0.45 : 0.45);
    this.fog.near = w === 'fog' ? 5 : far * 0.04; this.fog.far = far;
    const U = this.WU, fc = U.uFogCol.value.copy(hor).lerp(zen, w === 'clear' ? 0.12 : 0).addScalar(fl * 0.4);
    if (this.direct) this.fog.color.setRGB(fc.r, fc.g, fc.b, THREE.SRGBColorSpace); else this.fog.color.copy(fc);
    U.uSunDir.value.copy(this.sd); U.uSunFog.value.copy(this.bu.uSunCol.value).multiplyScalar(0.22);
    this.bg.copy(hor);
    this.dome.position.copy(cam); this.stars.position.copy(cam);
  }

  /** Panorama neu rechnen, wenn sich Sonnenstand oder Wetter spürbar geändert haben (Wolkenzug: alle 40 s) */
  private bake(env: WorldEnv, a: number) {
    const R = this.R; if (!R || !this.rt || !this.envEq) return;
    const key = `${env.weather}|${Math.round(a * 90)}`; if (key === this.lastKey && this.time - this.lastBake < 40) return;
    if (this.lastKey && key.split('|')[0] === this.lastKey.split('|')[0] && this.time - this.lastBake < 2) return;
    this.lastKey = key; this.lastBake = this.time; this.bu.uOff.value = this.time * 0.002;
    const prev = R.getRenderTarget(), tm = R.toneMapping, sh = R.shadowMap.autoUpdate; R.toneMapping = THREE.NoToneMapping; R.shadowMap.autoUpdate = false;
    this.bakeQuad.material = this.bakeMat; R.setRenderTarget(this.rt); R.render(this.bakeScene, this.bakeCam);
    this.bakeQuad.material = this.envMat; R.setRenderTarget(this.envEq); R.render(this.bakeScene, this.bakeCam);
    this.envRT = this.pm!.fromEquirectangular(this.envEq.texture, this.envRT); this.scene.environment = this.envRT.texture;
    R.setRenderTarget(prev); R.toneMapping = tm; R.shadowMap.autoUpdate = sh;
  }

  dispose() {
    this.rt?.dispose(); this.envEq?.dispose(); this.envRT?.dispose(); this.pm?.dispose(); this.bakeMat.dispose(); this.envMat.dispose(); this.bakeQuad.geometry.dispose(); this.scene.environment = null;
    this.dome.removeFromParent(); this.stars.removeFromParent();
    this.dome.geometry.dispose(); (this.dome.material as THREE.Material).dispose();
    this.stars.geometry.dispose(); (this.stars.material as THREE.Material).dispose();
    this.sun.removeFromParent(); this.sun.target.removeFromParent(); this.ambient.removeFromParent();
    this.sun.dispose(); this.ambient.dispose();
    if (this.scene.fog === this.fog) this.scene.fog = null;
    if (this.scene.background === this.bg) this.scene.background = null;
  }
}

/** Regen (Striche) und Schnee (Punkte) in einer Box um die Kamera */
export class Precip {
  private rain: THREE.LineSegments; private snow: THREE.Points;
  private rp: Float32Array; private sp: Float32Array;
  private last = new THREE.Vector3(); private hasLast = false; private t = 0;
  constructor(scene: THREE.Scene, private n: number) {
    this.rp = new Float32Array(n * 3); this.sp = new Float32Array(n * 3);
    let s = 777; const r = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296);
    for (let i = 0; i < n * 3; i += 3) { this.rp[i] = (r() - 0.5) * 70; this.rp[i + 1] = r() * 40 - 15; this.rp[i + 2] = (r() - 0.5) * 70; this.sp[i] = (r() - 0.5) * 70; this.sp[i + 1] = r() * 40 - 15; this.sp[i + 2] = (r() - 0.5) * 70; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xaab4c4, transparent: true, opacity: 0.45, depthWrite: false }));
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(this.sp, 3));
    this.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, transparent: true, opacity: 0.9, depthWrite: false }));
    for (const o of [this.rain, this.snow]) { o.frustumCulled = false; o.visible = false; scene.add(o); }
    this.rain.name = 'rain'; this.snow.name = 'snow';
  }
  update(cam: THREE.Vector3, env: WorldEnv, dt: number, hide: boolean, light: number) {
    this.t += dt;
    let ddx = 0, ddy = 0, ddz = 0;
    if (this.hasLast) { ddx = cam.x - this.last.x; ddy = cam.y - this.last.y; ddz = cam.z - this.last.z; if (Math.abs(ddx) + Math.abs(ddz) > 200) { ddx = ddy = ddz = 0; } }
    this.last.copy(cam); this.hasLast = true;
    const w = env.weather, isRain = (w === 'rain' || w === 'storm') && !hide, isSnow = w === 'snow' && !hide;
    this.rain.visible = isRain; this.snow.visible = isSnow;
    if (isRain) {
      const cnt = Math.floor(this.n * (w === 'storm' ? 1 : 0.6)), vx = w === 'storm' ? -5 : -1.5, vy = w === 'storm' ? -16 : -13, vz = w === 'storm' ? 2 : 0.8;
      const p = this.rp, out = (this.rain.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < cnt; i++) {
        const k = i * 3;
        p[k] = wrap(p[k] + vx * dt - ddx, 35); p[k + 1] = wrapY(p[k + 1] + vy * dt - ddy); p[k + 2] = wrap(p[k + 2] + vz * dt - ddz, 35);
        const o = i * 6; out[o] = p[k]; out[o + 1] = p[k + 1]; out[o + 2] = p[k + 2];
        out[o + 3] = p[k] - vx * 0.045; out[o + 4] = p[k + 1] - vy * 0.045; out[o + 5] = p[k + 2] - vz * 0.045;
      }
      this.rain.geometry.setDrawRange(0, cnt * 2); this.rain.geometry.getAttribute('position').needsUpdate = true;
      (this.rain.material as THREE.LineBasicMaterial).color.setScalar(0.25 + 0.5 * light);
      this.rain.position.copy(cam);
    }
    if (isSnow) {
      const p = this.sp, cnt = this.n;
      for (let i = 0; i < cnt; i++) {
        const k = i * 3, wob = Math.sin(this.t * 1.3 + i) * 0.5;
        p[k] = wrap(p[k] + (0.6 + wob) * dt - ddx, 35); p[k + 1] = wrapY(p[k + 1] - 1.4 * dt - ddy); p[k + 2] = wrap(p[k + 2] + (0.3 + wob * 0.5) * dt - ddz, 35);
      }
      this.snow.geometry.getAttribute('position').needsUpdate = true;
      (this.snow.material as THREE.PointsMaterial).color.setScalar(0.3 + 0.7 * light);
      this.snow.position.copy(cam);
    }
  }
  dispose() {
    for (const o of [this.rain, this.snow]) { o.removeFromParent(); o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
  }
}
const wrap = (v: number, h: number) => (v > h ? v - 2 * h : v < -h ? v + 2 * h : v);
const wrapY = (v: number) => (v < -15 ? v + 40 : v > 25 ? v - 40 : v);
