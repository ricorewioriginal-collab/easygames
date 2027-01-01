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
precision highp float;
#include <common>
uniform vec3 top;
uniform vec3 horizon;
uniform vec3 bottom;
uniform vec3 sunDir;
uniform vec3 sunColor;
uniform float stars;
uniform float time;
uniform sampler2D uNoise;
varying vec3 vDir;
uniform float cloudCover;
uniform vec3 cloudColor;
// Wolkendichte aus der Rauschtextur (R = große Formen, G = Ballen, B = Feines) – überall gleich fein, keine Zahlenfehler auf Handys
float puff(vec2 q) {
  vec4 a = texture2D(uNoise, q);
  vec4 b = texture2D(uNoise, q * 2.0 + 0.37);
  return a.r * 0.62 + b.g * 0.28 + texture2D(uNoise, q * 5.0).b * 0.1;
}
float hash(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = h > 0.0 ? mix(horizon, top, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(horizon, bottom, clamp(-h * 3.0, 0.0, 1.0));
  vec3 sd = normalize(sunDir);
  float s = max(0.0, dot(d, sd));
  col += sunColor * (smoothstep(0.9988, 0.9994, s) * 5.0 + pow(s, 180.0) * 0.55 + pow(s, 10.0) * 0.22);
  if (h > -0.02) {
    float az = atan(d.x, d.z) / 6.2831853;
    float saz = atan(sd.x, sd.z) / 6.2831853;
    // Haufenwolken in zwei Reihen rund um den Horizont: flache Unterseite, runde Köpfe
    for (int i = 0; i < 2; i++) {
      float f = float(i);
      vec2 q = vec2(az * (5.0 - f) + time * (0.0007 + f * 0.0005) + f * 0.31, h * (0.95 - f * 0.2) + f * 0.45);
      // Höhe der Wolkenberge ändert sich weich rund um den Horizont
      float form = texture2D(uNoise, vec2(az * (1.0 + f) + time * 0.0002, 0.13 + f * 0.4)).a;
      float base = 0.035 + f * 0.17;
      float topH = base + (0.06 + form * form * (0.5 + f * 0.2)) * (0.6 + cloudCover * 0.8);
      float n = puff(q);
      float body = smoothstep(-0.03 - f * 0.05, 0.03 + f * 0.05, h - base) * (1.0 - smoothstep(base, topH, h));
      float th = 0.98 - cloudCover * 0.25;
      float dens = body * 0.85 + (n - 0.5) * 1.5 * smoothstep(0.0, 0.25, body) + 0.05;
      float c = smoothstep(th - 0.3, th - 0.2, dens);
      vec2 toSun = vec2(clamp((fract(saz - az + 0.5) - 0.5) * 0.4, -0.02, 0.02), 0.03);
      float n2 = puff(q + toSun);
      float hh = clamp((h - base) / max(0.05, topH - base), 0.0, 1.0);
      float lit = clamp(0.35 + (n - n2) * 2.4 + hh * 0.75, 0.0, 1.0);
      vec3 cc = mix(cloudColor * vec3(0.6, 0.71, 0.92), cloudColor * 1.08, lit) + sunColor * pow(s, 6.0) * 0.3 * lit;
      cc = mix(cc, horizon, (1.0 - f * 0.4) * 0.35 * (1.0 - smoothstep(0.0, 0.25, h)));
      col = mix(col, cc, c * 0.96);
    }
    // hohe Federwolken
    vec2 cp = d.xz / (h + 0.35);
    float w = texture2D(uNoise, cp * vec2(0.22, 0.09) + time * 0.0004).r * 0.6 + texture2D(uNoise, cp * vec2(0.6, 0.2)).g * 0.4;
    col = mix(col, cloudColor, smoothstep(0.56, 0.86, w) * smoothstep(0.25, 0.6, h) * 0.45);
  }
  if (stars > 0.0 && h > 0.0) {
    vec3 q = floor(d * 190.0);
    col += vec3(step(0.9972, hash(q + 200.0))) * stars * smoothstep(0.0, 0.3, h);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Kachelbare Rauschtextur für Wolken */
function cloudNoise(): THREE.DataTexture {
  const n = 256;
  const d = new Uint8Array(n * n * 4);
  const rnd = (x: number, y: number, s: number): number => {
    let v = Math.imul(x ^ (s * 7919), 0x27d4eb2d) ^ Math.imul(y + s * 131, 0x165667b1);
    v = Math.imul(v ^ (v >>> 15), 0x85ebca6b);
    return ((v ^ (v >>> 13)) >>> 0) / 4294967296;
  };
  const val = (x: number, y: number, f: number, s: number): number => {
    const px = (x / n) * f,
      py = (y / n) * f;
    const i = Math.floor(px),
      j = Math.floor(py);
    let u = px - i,
      v = py - j;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const g = (a: number, b: number): number => rnd(a % f, b % f, s);
    return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v;
  };
  // runde Ballen: Abstand zum nächsten Punkt
  const worley = (x: number, y: number, f: number, s: number): number => {
    const px = (x / n) * f,
      py = (y / n) * f;
    let m = 9;
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        const i = Math.floor(px) + a,
          j = Math.floor(py) + b;
        const wi = (i + f) % f,
          wj = (j + f) % f;
        m = Math.min(m, Math.hypot(i + rnd(wi, wj, s) - px, j + rnd(wi, wj, s + 1) - py));
      }
    return 1 - Math.min(1, m);
  };
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const o = (y * n + x) * 4;
      d[o] = 255 * (val(x, y, 6, 1) * 0.4 + val(x, y, 14, 2) * 0.2 + worley(x, y, 9, 3) * 0.4);
      d[o + 1] = 255 * (worley(x, y, 14, 5) * 0.75 + val(x, y, 28, 6) * 0.25);
      d[o + 2] = 255 * (worley(x, y, 26, 8) * 0.6 + val(x, y, 50, 9) * 0.4);
      d[o + 3] = 255 * val(x, y, 7, 12);
    }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Richtung zur Sonne (nachts zum Mond) für eine Uhrzeit; nie flacher als etwa 17°, damit Schatten lesbar bleiben */
export function sunDirection(hour: number, out = new THREE.Vector3()): THREE.Vector3 {
  const h = ((hour % 24) + 24) % 24;
  const day = (h - 6) / 14;
  const ang = day >= 0 && day <= 1 ? day * Math.PI : (((h < 6 ? h + 24 : h) - 20) / 10) * Math.PI;
  return out.set(Math.cos(ang), Math.max(0.3, Math.sin(ang)), 0.45).normalize();
}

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
  { t: 0, top: 0x0a1236, horizon: 0x2a3a78, sun: 0x8fa6ff, sunI: 1.0, amb: 0.95, ground: 0x1c2444 },
  { t: 5.5, top: 0x1b2457, horizon: 0xff9a6b, sun: 0xffb27a, sunI: 1.6, amb: 0.95, ground: 0x2a2440 },
  { t: 8, top: 0x2470e4, horizon: 0xa8d8ff, sun: 0xffe9c4, sunI: 2.6, amb: 1.15, ground: 0x5a6a48 },
  { t: 13, top: 0x1463e0, horizon: 0x9bd2ff, sun: 0xfff0d2, sunI: 3.0, amb: 1.25, ground: 0x5e6e4a },
  { t: 17.5, top: 0x3a62d6, horizon: 0xffc89a, sun: 0xffd296, sunI: 2.6, amb: 1.1, ground: 0x544e3e },
  { t: 19.5, top: 0x2a2a6a, horizon: 0xff7a5a, sun: 0xff9a62, sunI: 1.9, amb: 0.95, ground: 0x2a2440 },
  { t: 21.5, top: 0x0e1642, horizon: 0x3a3f86, sun: 0x8fa6ff, sunI: 1.15, amb: 1.0, ground: 0x1c2444 },
  { t: 24, top: 0x0a1236, horizon: 0x2a3a78, sun: 0x8fa6ff, sunI: 1.0, amb: 0.95, ground: 0x1c2444 },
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
  /** Sonnenstand bleibt je Match fest (gebackene Schatten passen immer); nur Farben und Helligkeit laufen weiter */
  sunHour = 16;
  weather = 0;
  private rain: THREE.LineSegments | null = null;
  private snow: THREE.Points | null = null;
  private snowPos: Float32Array | null = null;
  private snowT = 0;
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
        uNoise: { value: cloudNoise() },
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

  get sunDir(): THREE.Vector3 {
    return this.mat.uniforms.sunDir!.value as THREE.Vector3;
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

  /** Schneefall (Winterinsel): leise treibende Flocken um die Kamera, dicht = stärkerer Fall */
  setSnow(on: boolean, dense = false): void {
    if (!on) {
      if (this.snow) this.snow.visible = false;
      return;
    }
    if (!this.snow) {
      const n = 2600;
      this.snowPos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) this.snowPos.set([(Math.random() - 0.5) * 60, Math.random() * 36, (Math.random() - 0.5) * 60], i * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(this.snowPos, 3));
      this.snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.85, depthWrite: false }));
      this.snow.frustumCulled = false;
      this.group.add(this.snow);
    }
    this.snow.visible = true;
    this.snow.geometry.setDrawRange(0, dense ? 2600 : 1300);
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
    const dir = sunDirection(this.sunHour, u.sunDir!.value as THREE.Vector3);
    const sx = dir.x,
      sy = dir.y,
      sz = dir.z;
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
    u.cloudCover!.value = this.weather === 1 ? 0.95 : this.weather === 2 ? 0.8 : 0.55;
    (u.cloudColor!.value as THREE.Color).copy(this.horC).lerp(cB.setHex(0xffffff), 0.75 * (1 - this.night)).multiplyScalar(0.28 + 0.72 * (1 - this.night));
    this.hemi.color.copy(this.topC).lerp(new THREE.Color(0xffffff), 0.5);
    mixHex(a.ground, b.ground, t, this.hemi.groundColor);
    this.fog.color.copy(this.horC);
    const fogMul = this.weather === 2 ? 0.35 : this.weather === 1 ? 0.7 : 1;
    // In großer Höhe (Fähre, Gleiter) weiter sehen
    this.fog.far = this.viewDistance * fogMul + Math.max(0, cam.y - 40) * 1.8;
    this.fog.near = Math.min(this.fog.far * 0.3, 120 * fogMul);
    this.dome.position.copy(cam);
    if (this.snow?.visible && this.snowPos) {
      this.snow.position.set(Math.floor(cam.x / 60) * 60, cam.y - 14, Math.floor(cam.z / 60) * 60);
      const p = this.snowPos;
      this.snowT += dt;
      const fall = dt * 2.2,
        ox = this.snow.position.x,
        oz = this.snow.position.z;
      for (let k = 0; k < p.length; k += 3) {
        p[k]! += Math.sin(this.snowT * 0.7 + k) * dt * 0.6;
        p[k + 1]! -= fall * (0.7 + ((k * 7) % 10) / 16);
        if (p[k + 1]! < 0) p[k + 1]! += 36;
        // Flocken um die Kamera halten (Block wandert in 60-m-Schritten mit)
        const wx = ox + p[k]! - cam.x,
          wz = oz + p[k + 2]! - cam.z;
        if (wx > 30) p[k]! -= 60;
        else if (wx < -30) p[k]! += 60;
        if (wz > 30) p[k + 2]! -= 60;
        else if (wz < -30) p[k + 2]! += 60;
      }
      (this.snow.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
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
