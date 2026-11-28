// Himmel, Sonne/Mond, Tageszeit, Nebel und Wetter (Regen).
import * as THREE from 'three';
import { clamp, lerp } from '../../../shared/src/math';

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w; // immer ganz hinten
}`;

const skyFrag = /* glsl */ `
uniform vec3 top;
uniform vec3 horizon;
uniform vec3 bottom;
uniform vec3 sunDir;
uniform vec3 sunColor;
uniform float stars;
uniform float time;
varying vec3 vDir;
float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
uniform float cloudCover;
uniform vec3 cloudColor;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = h > 0.0 ? mix(horizon, top, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(horizon, bottom, clamp(-h * 3.0, 0.0, 1.0));
  float s = max(0.0, dot(d, normalize(sunDir)));
  col += sunColor * (pow(s, 900.0) * 6.0 + pow(s, 12.0) * 0.35);
  // Riftschimmer: Bänder am Himmel
  // Wolken: auf eine gedachte Wolkendecke projiziert
  if (h > 0.0) {
    // große, weiche Haufenwolken: Oberseite hell, Unterseite bläulich schattiert
    vec2 cp = d.xz / (h + 0.1) * 0.85 + vec2(time * 0.01, time * 0.003);
    float n = fbm(cp);
    float c = smoothstep(1.0 - cloudCover, 1.0 - cloudCover + 0.14, n) * smoothstep(0.0, 0.12, h);
    float n2 = fbm(cp + normalize(sunDir.xz + 0.001) * 0.09);
    float lit = clamp(0.5 + (n - n2) * 5.0, 0.0, 1.0);
    vec3 cc = mix(cloudColor * vec3(0.68, 0.76, 0.92), cloudColor * 1.06, lit) + sunColor * pow(s, 5.0) * 0.25;
    col = mix(col, cc, c * 0.97);
  }
  float band = sin(d.x * 6.0 + time * 0.05) * sin(d.z * 5.0 - time * 0.04);
  col += vec3(0.45, 0.2, 0.8) * smoothstep(0.85, 1.0, band) * smoothstep(0.25, 0.7, h) * 0.07;
  if (stars > 0.0 && h > 0.0) {
    vec3 q = floor(d * 220.0);
    float st = step(0.9975, hash(q));
    col += vec3(st) * stars * smoothstep(0.0, 0.3, h);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

interface SkyKey {
  t: number;
  top: number;
  horizon: number;
  sun: number;
  sunI: number;
  amb: number;
  ground: number;
}

// Farbverlauf über den Tag (Stunden)
const KEYS: SkyKey[] = [
  { t: 0, top: 0x060a1c, horizon: 0x1a2148, sun: 0x8fa6ff, sunI: 0.45, amb: 0.4, ground: 0x10142a },
  { t: 5.5, top: 0x1b2457, horizon: 0xff9a6b, sun: 0xffb27a, sunI: 1.0, amb: 0.55, ground: 0x2a2440 },
  { t: 8, top: 0x2a74e6, horizon: 0xa8d8ff, sun: 0xfff1d6, sunI: 2.3, amb: 0.95, ground: 0x5a6a48 },
  { t: 13, top: 0x1f6ae8, horizon: 0xa6d6ff, sun: 0xfff4dc, sunI: 2.9, amb: 1.1, ground: 0x5e6e4a },
  { t: 17.5, top: 0x3a62d6, horizon: 0xffc89a, sun: 0xffe0b0, sunI: 2.2, amb: 0.9, ground: 0x544e3e },
  { t: 19.5, top: 0x2a2a6a, horizon: 0xff7a5a, sun: 0xff8a5a, sunI: 1.2, amb: 0.6, ground: 0x2a2440 },
  { t: 21.5, top: 0x0a1030, horizon: 0x2b2a60, sun: 0x8fa6ff, sunI: 0.5, amb: 0.42, ground: 0x10142a },
  { t: 24, top: 0x060a1c, horizon: 0x1a2148, sun: 0x8fa6ff, sunI: 0.45, amb: 0.4, ground: 0x10142a },
];

const cA = new THREE.Color(),
  cB = new THREE.Color();
function mixHex(a: number, b: number, t: number, out: THREE.Color): THREE.Color {
  cA.setHex(a);
  cB.setHex(b);
  return out.copy(cA).lerp(cB, t);
}

export class Sky {
  readonly group = new THREE.Group();
  readonly sun: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly fog: THREE.Fog;
  private readonly mat: THREE.ShaderMaterial;
  private readonly dome: THREE.Mesh;
  hour = 16;
  weather = 0;
  private rain: THREE.LineSegments | null = null;
  private rainPos: Float32Array | null = null;
  shadowSize = 2048;
  private readonly topC = new THREE.Color();
  private readonly horC = new THREE.Color();
  private time = 0;
  /** 0 = Tag, 1 = Nacht (für Leuchteffekte) */
  night = 0;
  viewDistance = 600;

  constructor(private readonly scene: THREE.Scene) {
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        top: { value: new THREE.Color() },
        horizon: { value: new THREE.Color() },
        bottom: { value: new THREE.Color(0x0c3248) },
        sunDir: { value: new THREE.Vector3(0, 1, 0) },
        sunColor: { value: new THREE.Color() },
        stars: { value: 0 },
        time: { value: 0 },
        cloudCover: { value: 0.5 },
        cloudColor: { value: new THREE.Color(0xffffff) },
      },
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), this.mat);
    this.dome.frustumCulled = false;
    this.dome.renderOrder = -10;
    this.group.add(this.dome);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.4);
    this.sun.shadow.camera.left = -70;
    this.sun.shadow.camera.right = 70;
    this.sun.shadow.camera.top = 70;
    this.sun.shadow.camera.bottom = -70;
    this.sun.shadow.camera.near = 10;
    this.sun.shadow.camera.far = 420;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.04;
    this.group.add(this.sun);
    this.group.add(this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xbfdfff, 0x4c6a3c, 0.8);
    this.group.add(this.hemi);
    this.fog = new THREE.Fog(0xbfe9ff, 120, 650);
    scene.fog = this.fog;
    scene.add(this.group);
  }

  setShadows(on: boolean, size: number): void {
    this.sun.castShadow = on;
    if (size !== this.shadowSize) {
      this.shadowSize = size;
      this.sun.shadow.map?.dispose();
      (this.sun.shadow as { map: THREE.WebGLRenderTarget | null }).map = null;
    }
    this.sun.shadow.mapSize.set(size, size);
  }

  setWeather(w: number): void {
    this.weather = w;
    if (w === 1 && !this.rain) {
      const n = 1800;
      this.rainPos = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) {
        const x = (Math.random() - 0.5) * 80,
          y = Math.random() * 40,
          z = (Math.random() - 0.5) * 80;
        this.rainPos.set([x, y, z, x + 0.05, y - 0.9, z], i * 6);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
      this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xa8c8e8, transparent: true, opacity: 0.45 }));
      this.rain.frustumCulled = false;
      this.group.add(this.rain);
    }
  }

  update(dt: number, cam: THREE.Vector3): void {
    this.time += dt;
    const h = ((this.hour % 24) + 24) % 24;
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1]!.t <= h) i++;
    const a = KEYS[i]!,
      b = KEYS[i + 1]!;
    const t = clamp((h - a.t) / (b.t - a.t), 0, 1);
    mixHex(a.top, b.top, t, this.topC);
    mixHex(a.horizon, b.horizon, t, this.horC);
    const sunI = lerp(a.sunI, b.sunI, t);
    const amb = lerp(a.amb, b.amb, t);
    const u = this.mat.uniforms;
    // Regen/Nebel: grauer
    const grey = this.weather === 1 ? 0.45 : this.weather === 2 ? 0.3 : 0;
    if (grey) {
      const gr = new THREE.Color(0x8a96a8);
      this.topC.lerp(gr, grey);
      this.horC.lerp(gr, grey);
    }
    (u.top!.value as THREE.Color).copy(this.topC);
    (u.horizon!.value as THREE.Color).copy(this.horC);
    (u.bottom!.value as THREE.Color).copy(this.horC).multiplyScalar(0.8);
    u.time!.value = this.time;
    // Sonnenstand: Aufgang 6 Uhr im Osten, Untergang 20 Uhr im Westen
    const day = (h - 6) / 14;
    const isDay = day >= 0 && day <= 1;
    const ang = isDay ? day * Math.PI : ((h < 6 ? h + 24 : h) - 20) / 10 * Math.PI;
    const sx = Math.cos(ang),
      sy = Math.max(0.08, Math.sin(ang)),
      sz = 0.35;
    (u.sunDir!.value as THREE.Vector3).set(sx, Math.sin(ang), sz).normalize();
    mixHex(a.sun, b.sun, t, u.sunColor!.value as THREE.Color);
    this.night = isDay ? clamp(1 - Math.sin(ang) * 4, 0, 1) * 0.6 : 1;
    u.stars!.value = this.night * (this.weather ? 0.2 : 1);
    this.sun.color.copy(u.sunColor!.value as THREE.Color);
    this.sun.intensity = sunI * (1 - grey * 0.5);
    this.sun.position.set(cam.x + sx * 200, cam.y + sy * 200, cam.z + sz * 200);
    this.sun.target.position.set(cam.x, cam.y, cam.z);
    // Schattenkamera auf Texel einrasten (kein Flimmern)
    const texel = 140 / this.shadowSize;
    this.sun.target.position.x = Math.round(this.sun.target.position.x / texel) * texel;
    this.sun.target.position.z = Math.round(this.sun.target.position.z / texel) * texel;
    this.sun.position.x = this.sun.target.position.x + sx * 200;
    this.sun.position.z = this.sun.target.position.z + sz * 200;
    this.sun.target.updateMatrixWorld();
    this.hemi.intensity = amb;
    this.scene.environmentIntensity = 0.12 + 0.38 * (1 - this.night) * (1 - grey * 0.5);
    u.cloudCover!.value = this.weather === 1 ? 0.85 : this.weather === 2 ? 0.7 : 0.5;
    (u.cloudColor!.value as THREE.Color).copy(this.horC).lerp(cB.setHex(0xffffff), 0.75 * (1 - this.night)).multiplyScalar(0.35 + 0.65 * (1 - this.night));
    this.hemi.color.copy(this.topC).lerp(new THREE.Color(0xffffff), 0.5);
    mixHex(a.ground, b.ground, t, this.hemi.groundColor);
    this.fog.color.copy(this.horC);
    const fogMul = this.weather === 2 ? 0.35 : this.weather === 1 ? 0.7 : 1;
    // In großer Höhe (Fähre, Gleiter) weiter sehen
    this.fog.far = this.viewDistance * fogMul + Math.max(0, cam.y - 40) * 1.8;
    this.fog.near = Math.min(this.fog.far * 0.3, 120 * fogMul);
    this.dome.position.copy(cam);
    if (this.rain && this.rainPos) {
      this.rain.visible = this.weather === 1;
      this.rain.position.set(cam.x, cam.y - 10, cam.z);
      const p = this.rainPos;
      const fall = dt * 32;
      for (let k = 0; k < p.length; k += 6) {
        p[k + 1]! -= fall;
        p[k + 4]! -= fall;
        if (p[k + 1]! < 0) {
          p[k + 1]! += 40;
          p[k + 4]! += 40;
        }
      }
      (this.rain.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  }
}
