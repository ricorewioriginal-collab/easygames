// Umgebung: Himmel, Meer, Gelände, Berge und der alte Leuchtturm auf seiner Insel.
import * as THREE from 'three';
import { isBeach, isWater, MAP } from '../core/city';
import { CLOUD_SHADE, NOISE, type CityUniforms } from './materials';
import { Parts, shade } from './parts';
import type { Season } from './season';

/** Mittelpunkt der Leuchtturm-Insel. */
export const LIGHT_POS = new THREE.Vector3(-4.6, 0, 20.5);

/** Weiche Uferlinie passend zu den Wasserfeldern der Spielregeln (x < 4, Buchten bis 5). */
export function shoreX(z: number): number {
  const m = ((z % 7) + 7) % 7;
  const s = (a: number, b: number, v: number): number => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  return 4 + s(1.5, 2.1, m) * (1 - s(4.9, 5.5, m)) * 0.98;
}
function n2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (n2(xi, yi) * (1 - u) + n2(xi + 1, yi) * u) * (1 - v) + (n2(xi, yi + 1) * (1 - u) + n2(xi + 1, yi + 1) * u) * v;
}
const fbm = (x: number, y: number): number => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.28 + noise(x * 4.3, y * 4.3) * 0.17;

export function outerHeight(x: number, z: number): number {
  const dx = Math.max(0, x - MAP), dz = Math.max(-z, z - MAP, 0);
  const d = Math.hypot(dx, dz);
  if (d < 0.01) return x < shoreX(z) + 1.5 ? -1.6 : -0.09;
  const ramp = Math.min(1, Math.max(0, (d - 5) / 34));
  let h = -0.09 + ramp * ramp * (fbm(x * 0.045 + 5, z * 0.045) * 15 - 1.5) + Math.min(1, d / 6) * noise(x * 0.3, z * 0.3) * 0.25;
  h += Math.max(0, (d - 46) / 40) ** 1.4 * (8 + fbm(x * 0.03, z * 0.03 + 9) * 26);
  const c = shoreX(z) + (noise(z * 0.15, 3) - 0.5) * 3 * Math.min(1, dz / 8);
  if (x < c + 9) { const k = Math.max(0, Math.min(1, (x - c) / 9)); h = h * k * k - (1 - Math.min(1, Math.max(0, (x - c + 2) / 2))) * 1.4; }
  return h;
}

const PAL: Record<Season, { grass: [string, string]; wild: [string, string]; hill: string; forest: string; rock: string; top: string }> = {
  spring: { grass: ['#76b549', '#8bc558'], wild: ['#6fa748', '#7eb452'], hill: '#77b04c', forest: '#4f8a3f', rock: '#8d8a83', top: '#f4f7f9' },
  summer: { grass: ['#6fae42', '#82bb4e'], wild: ['#5f933d', '#6f9f45'], hill: '#73a747', forest: '#48803a', rock: '#8d8a83', top: '#eef2f4' },
  autumn: { grass: ['#a3b34c', '#b6bd59'], wild: ['#938f3f', '#a59a48'], hill: '#a69a48', forest: '#a5662e', rock: '#8f867a', top: '#f0f1f0' },
  winter: { grass: ['#b4c6d6', '#c9d7e3'], wild: ['#9db3b4', '#b9cbd3'], hill: '#c4d3de', forest: '#9db3ad', rock: '#9aa4ab', top: '#ffffff' },
};

export class Environment {
  readonly group = new THREE.Group();
  readonly sky: THREE.Mesh;
  private skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, night: { value: 0 }, cloud: { value: 0.4 }, uTime: { value: 0 } };
  private waterU: Record<string, { value: unknown }>;
  private ground: THREE.Mesh;
  private tex: THREE.CanvasTexture;
  private outer: THREE.Mesh | null = null;
  private outerMat: THREE.MeshStandardMaterial;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private envKey = -1;
  private envScene = new THREE.Scene();
  // Leuchtturm
  readonly light = new THREE.Group();
  private lightMesh: THREE.Mesh | null = null;
  private lightStage = -1;
  private beam: THREE.Group;
  private beamMat: THREE.ShaderMaterial;
  beamOn = 0;
  private beamK = 0;
  private lampGlow: THREE.Sprite;

  constructor(private u: CityUniforms, private mat: THREE.Material, renderer: THREE.WebGLRenderer) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top, mid, low, sun, sunC; uniform float night, cloud, uTime; varying vec3 vD; ${NOISE}
        void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = mix(mid, top, smoothstep(0.02, 0.55, h)); c = mix(low, c, smoothstep(-0.12, 0.16, h));
          float s = max(dot(d, normalize(sun)), 0.0); c += sunC * (pow(s, 900.0) * 6.0 + pow(s, 24.0) * 0.32 + pow(s, 4.0) * 0.12);
          if (h > 0.01) { vec2 p = d.xz / (h + 0.18); float f = fbm(p * 1.5 + uTime * 0.012); float m = smoothstep(0.62 - cloud * 0.3, 0.92 - cloud * 0.2, f) * smoothstep(0.01, 0.2, h);
            c = mix(c, mix(vec3(1.0), sunC, 0.35) * mix(1.05, 0.11, night), m * 0.8);
            vec2 g = p * 42.0; vec2 id = floor(g); float st = h21(id); vec2 q = fract(g) - 0.5; float tw = 0.6 + 0.4 * sin(uTime * 2.0 + st * 40.0);
            c += night * (1.0 - m) * step(0.955, st) * smoothstep(0.16, 0.0, length(q)) * tw * 1.4;
            float mw = fbm(vec2(p.x * 1.1 + p.y * 0.7, p.y * 0.4 - p.x * 0.6) * 1.6 + 4.0) * exp(-pow((p.x * 0.6 + p.y * 0.8 - 0.4) * 1.3, 2.0)); c += night * (1.0 - m) * mw * vec3(0.16, 0.18, 0.28); }
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20), skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    const envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 14), skyMat);
    this.envScene.add(envSky);

    // Baufläche: Farbkarte je Feld, Details im Shader
    const c = document.createElement('canvas');
    c.width = c.height = MAP * 4;
    this.tex = new THREE.CanvasTexture(c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const g = new THREE.PlaneGeometry(MAP, MAP, MAP * 3, MAP * 3).rotateX(-Math.PI / 2).translate(MAP / 2, 0, MAP / 2);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const d = p.getX(i) - shoreX(p.getZ(i));
      if (d < 0) p.setY(i, -Math.min(1.1, -d * 0.55));
    }
    g.computeVertexNormals();
    const gm = new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.95 });
    gm.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = position;');
      sh.fragmentShader = `uniform float uTime, uSnow, uWet, uCloud; varying vec3 vWP; ${NOISE}` + sh.fragmentShader.replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        float sandy = smoothstep(0.06, 0.2, diffuseColor.r - diffuseColor.g * 0.86) * (1.0 - uSnow);
        float n1 = fbm(vWP.xz * 0.35), n2 = vnoise(vWP.xz * 7.0), n3 = vnoise(vWP.xz * vec2(46.0, 34.0));
        vec3 gr = diffuseColor.rgb * (0.60 + 0.42 * n1 + 0.12 * n2 + 0.22 * n3);
        gr = mix(gr, gr * vec3(1.14, 1.05, 0.72), smoothstep(0.5, 0.72, n1) * 0.55);
        float rip = 0.5 + 0.5 * sin(vWP.x * 16.0 + fbm(vWP.xz * 1.3) * 9.0); vec3 sd = diffuseColor.rgb * (0.86 + 0.09 * rip + 0.1 * n3);
        diffuseColor.rgb = mix(gr, sd, sandy); diffuseColor.rgb *= mix(0.52, 1.0, smoothstep(-0.22, 0.0, vWP.y));
        diffuseColor.rgb *= 1.0 - 0.2 * uWet; ${CLOUD_SHADE}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.95, 0.5, uWet * smoothstep(0.35, 0.7, vnoise(vWP.xz * 1.2)));');
    };
    this.ground = new THREE.Mesh(g, gm);
    this.ground.receiveShadow = true;
    this.group.add(this.ground);
    this.outerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
    this.outerMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = position;');
      sh.fragmentShader = `uniform float uTime, uCloud; varying vec3 vWP; ${NOISE}` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb *= 0.74 + 0.34 * fbm(vWP.xz * 0.5) + 0.16 * vnoise(vWP.xz * 9.0); ${CLOUD_SHADE}`);
    };

    // Meer
    this.waterU = { uTime: u.uTime, uNight: u.uNight, uSky: { value: new THREE.Color('#9fd7f2') }, uDeep: { value: new THREE.Color('#0d5f86') }, uShallow: { value: new THREE.Color('#3cc3cf') }, uSun: this.skyU.sun, uSunC: { value: new THREE.Color('#fff2d2') }, uFogC: { value: new THREE.Color() }, uFog: { value: new THREE.Vector2(60, 220) }, uBeam: { value: 0 } };
    const wm = new THREE.ShaderMaterial({
      uniforms: this.waterU, transparent: true, depthWrite: false,
      vertexShader: `uniform float uTime; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float a = smoothstep(4.5, -6.0, w.x);
        w.y += a * (sin(w.x * 0.55 + uTime * 1.1) * 0.05 + sin(w.z * 0.42 - uTime * 0.9 + w.x * 0.2) * 0.06); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float uTime, uNight, uBeam; uniform vec3 uSky, uDeep, uShallow, uSun, uSunC, uFogC; uniform vec2 uFog; varying vec3 vP; ${NOISE}
        float shore(float z){ float m = mod(z, 7.0); return 4.0 + smoothstep(1.5, 2.1, m) * (1.0 - smoothstep(4.9, 5.5, m)) * 0.98; }
        float wv(vec2 p){ return fbm(p * 0.8 + uTime * vec2(0.16, 0.10)) + 0.55 * fbm(p * 2.1 - uTime * vec2(0.12, 0.2)); }
        void main(){ float inMap = step(-1.0, vP.z) * step(vP.z, ${MAP + 1}.0); float d = mix(shore(vP.z) + 1.0, shore(vP.z), inMap) - vP.x; float isl = length((vP.xz - vec2(${LIGHT_POS.x}, ${LIGHT_POS.z})) * vec2(1.0, 0.92)) - 2.35; float dd = min(d, max(isl, 0.0) * 1.2 + step(isl, 0.0) * 0.0);
          vec2 e = vec2(0.09, 0.0); float h = wv(vP.xz); vec3 N = normalize(vec3((h - wv(vP.xz + e.xy)) * 1.5, 1.0, (h - wv(vP.xz + e.yx)) * 1.5));
          vec3 V = normalize(cameraPosition - vP); float fr = 0.03 + 0.72 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
          vec3 c = mix(uShallow, uDeep, smoothstep(0.0, 7.5, dd + h * 0.8)); c *= mix(1.0, 0.16, uNight); c += h * 0.05 * (1.0 - uNight);
          vec3 R = reflect(-V, N); c = mix(c, uSky, fr); float sp = pow(max(dot(R, normalize(uSun)), 0.0), 260.0); c += uSunC * sp * 2.6; c += uSunC * pow(max(dot(R, normalize(uSun)), 0.0), 26.0) * 0.12;
          float f = dd + (fbm(vP.xz * 1.9 + uTime * 0.1) - 0.5) * 0.7; float w1 = smoothstep(0.34, 0.0, abs(f - 0.42 - 0.3 * sin(uTime * 0.7 + vP.z * 0.25))) + smoothstep(0.3, 0.0, f) + 0.5 * smoothstep(0.12, 0.0, abs(f - 1.35 - 0.35 * sin(uTime * 0.5 + 1.0)));
          float fm = clamp(w1, 0.0, 1.0) * (0.45 + 0.55 * vnoise(vP.xz * 9.0 + uTime * 0.4)); c = mix(c, vec3(0.97) * mix(1.0, 0.3, uNight), fm * 0.85);
          float al = clamp(smoothstep(-0.15, 1.3, dd) * 0.45 + 0.5 + fm * 0.4, 0.0, 0.97); float fog = smoothstep(uFog.x, uFog.y, length(cameraPosition - vP)); c = mix(c, uFogC, fog);
          gl_FragColor = vec4(c, max(al, fog));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const wg = new THREE.PlaneGeometry(310, 520, 90, 150).rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(wg, wm);
    water.position.set(5.6 - 155, -0.13, MAP / 2);
    water.renderOrder = 1;
    this.group.add(water);

    // Leuchtturm-Strahl: weicher Kegel
    this.beamMat = new THREE.ShaderMaterial({
      uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float k; varying vec2 vU; varying vec3 vN, vV; void main(){ float e = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.6); float a = pow(clamp(vU.y, 0.0, 1.0), 1.7) * e * k * 0.5; gl_FragColor = vec4(vec3(1.0, 0.86, 0.55) * a * 2.2, a); }',
    });
    this.beam = new THREE.Group();
    for (const s of [0, 1]) {
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 5.2, 58, 30, 1, true).translate(0, -29, 0).rotateZ(Math.PI / 2).rotateY(s * Math.PI), this.beamMat);
      cone.rotation.z = s ? 0.02 : -0.02;
      this.beam.add(cone);
    }
    this.lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffdf9a', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
    this.lampGlow.scale.setScalar(7);
    this.light.position.copy(LIGHT_POS);
    this.light.add(this.beam, this.lampGlow);
    this.group.add(this.light);
  }

  /** Turm neu bauen, wenn ein Bauabschnitt fertig ist. */
  setLight(stage: number): void {
    if (stage === this.lightStage) return;
    this.lightStage = stage;
    if (this.lightMesh) { this.light.remove(this.lightMesh); this.lightMesh.geometry.dispose(); }
    const p = new Parts();
    const s = stage;
    // Felsen
    p.s('plaster');
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.5 + (i / 26) * 1.7; p.blob(0.42 + (i % 4) * 0.12, ['#8f897e', '#9d968a', '#7f7a71'][i % 3]!, Math.cos(a) * r, -0.12 + (1 - r / 2.4) * 0.28, Math.sin(a) * r, 0.26, 1, 0.15); }
    p.s('lawn').cyl(1.35, 1.7, 0.4, '#86a956', 0, -0.04, 0, 22);
    // Steg zum Strand
    const miss = s === 0;
    for (let i = 0; i < 26; i++) { if (miss && [5, 6, 11, 17, 18].includes(i)) continue; p.s('wood').box(0.24, 0.035, 0.62, i % 2 ? '#a07a52' : '#8f6b46', 1.9 + i * 0.27, 0.2, 0.1, miss ? (p.rnd() - 0.5) * 0.35 : 0); }
    for (let i = 0; i < 8; i++) for (const k of [-1, 1]) { p.cyl(0.04, 0.05, 1.1, '#6d5238', 1.95 + i * 0.96, -0.62, 0.1 + k * 0.3, 7); if (!miss) p.cyl(0.02, 0.02, 0.42, '#6d5238', 1.95 + i * 0.96, 0.2, 0.1 + k * 0.3, 6); }
    if (!miss) for (const k of [-1, 1]) p.box(6.8, 0.03, 0.03, '#a07a52', 5.3, 0.58, 0.1 + k * 0.3);
    // Anlegeplatz vor dem Turm
    if (s >= 1) { for (let i = 0; i < 14; i++) p.s('wood').box(0.24, 0.04, 3.1, i % 2 ? '#b08a5e' : '#9c774f', 1.75 + i * 0.255, 0.19, 0.42); for (const x of [2, 3.4, 4.9]) for (const z of [-1, 0.4, 1.85]) p.cyl(0.05, 0.06, 1.0, '#6d5238', x, -0.8, z, 7); }
    // Turm
    const white = s >= 2 ? '#fbf8f0' : '#cfc7b8', red = s >= 4 ? '#d43d35' : s >= 2 ? '#b9685d' : '#a08479';
    const H = 0.72, y0 = 0.36, R = (i: number): number => 0.78 - i * 0.075;
    const levels = 5;
    for (let i = 0; i < levels; i++) p.s(s >= 2 ? 'plaster' : 'brick').cyl(R(i + 1), R(i), H, i % 2 ? red : white, 0, y0 + i * H, 0, 26);
    if (s < 2) for (let i = 0; i < 9; i++) p.s('brick').add(new THREE.BoxGeometry(0.2, 0.09, 0.05), '#a8543f', Math.sin(i * 2.4) * (R(i * 0.5) - 0.01), y0 + 0.4 + i * 0.36, Math.cos(i * 2.4) * (R(i * 0.5) - 0.01), i * 2.4);
    for (let i = 0; i < 4; i++) { const a = 0.5 + i * 0.5, r = R(i + 0.55); p.add(new Parts().win(0, 0, 0, 0, 0.13, 0.24, { lit: s ? 0.9 : 0 }).build(), '#fff', Math.sin(a) * r, y0 + 0.3 + i * H, Math.cos(a) * r, a); }
    p.s('plain').box(0.36, 0.56, 0.05, '#fbf8f0', 0.74, y0, 0.12, Math.PI / 2).s('wood').box(0.28, 0.5, 0.08, s ? '#3f6f8f' : '#5d4a3a', 0.75, y0, 0.12, Math.PI / 2);
    for (let i = 0; i < 4; i++) p.s('stone').box(0.18, 0.06, 0.6 - i * 0.04, '#bdb5a6', 1.32 - i * 0.14, 0.32 + i * 0.045 - 0.12, 0.12);
    // Galerie und Laterne
    const top = y0 + levels * H;
    p.s('stone').cyl(0.6, 0.42, 0.14, '#e9e2d4', 0, top, 0, 26);
    p.s('metal');
    for (let i = 0; i < 20; i++) if (s || i % 5 !== 2) p.cyl(0.009, 0.009, 0.24, '#3a444b', Math.cos(i * 0.314) * 0.56, top + 0.14, Math.sin(i * 0.314) * 0.56, 5);
    if (s) for (const y of [0.26, 0.38]) p.add(new THREE.TorusGeometry(0.56, 0.01, 5, 32), '#3a444b', 0, top + y, 0, 0, Math.PI / 2);
    for (let i = 0; i < 8; i++) p.s('metal').cyl(0.018, 0.018, 0.62, s >= 3 ? '#c8a24e' : '#5b534b', Math.cos(i * 0.785) * 0.34, top + 0.14, Math.sin(i * 0.785) * 0.34, 6);
    if (s >= 3) p.s('metal').cyl(0.1, 0.16, 0.12, '#c8a24e', 0, top + 0.14, 0, 16).add(new THREE.TorusGeometry(0.17, 0.02, 6, 24), '#c8a24e', 0, top + 0.27, 0, 0, Math.PI / 2);
    if (s >= 4) {
      for (let i = 0; i < 6; i++) { p.glow = s >= 5 ? 1.6 : 0.25; p.s(s >= 5 ? 'plain' : 'glass').cyl(0.13 + Math.sin(((i + 0.5) / 6) * Math.PI) * 0.09, 0.13 + Math.sin(((i + 0.5) / 6) * Math.PI) * 0.08, 0.06, s >= 5 ? '#fff0b8' : '#b9e3ee', 0, top + 0.28 + i * 0.07, 0, 18); }
      p.glow = 0;
      for (let i = 0; i < 8; i++) p.s('glass').box(0.24, 0.56, 0.008, '#a9d3e2', Math.cos(i * 0.785 + 0.39) * 0.315, top + 0.16, Math.sin(i * 0.785 + 0.39) * 0.315, -(i * 0.785 + 0.39) + Math.PI / 2);
    }
    p.s('metal').cone(0.46, 0.36, s >= 4 ? '#d43d35' : '#6b5a50', 0, top + 0.76, 0, 22).ell(0.05, 0.05, 0.05, s >= 4 ? '#ffd76a' : '#6b5a50', 0, top + 1.15, 0, 10).cyl(0.008, 0.012, 0.28, '#6d767d', 0, top + 1.16, 0, 5);
    // Wärterhaus
    p.s('plaster').bev(0.8, 0.5, 0.62, white, -0.1, 0.34, 1.02).win(-0.3, 0.52, 1.33, 0, 0.14, 0.18, { lit: s ? 0.9 : 0 }).win(0.12, 0.52, 1.33, 0, 0.14, 0.18, { lit: s ? 0.9 : 0 });
    p.gable(0.98, 0.84, 0.32, s >= 2 ? '#b9483c' : '#6b5a50', -0.1, 0.82, 1.02);
    // Gerüst während der Arbeiten
    if (s >= 1 && s <= 3) {
      p.s('wood');
      for (let i = 0; i < 6; i++) p.cyl(0.018, 0.018, 3.4, '#d7a86e', Math.cos(i * 1.047) * 0.98, 0.3, Math.sin(i * 1.047) * 0.98, 5);
      for (let l = 0; l < 4; l++) for (let i = 0; i < 6; i++) p.box(0.96, 0.025, 0.16, '#c79a68', Math.cos((i + 0.5) * 1.047) * 0.85, 0.95 + l * 0.72, Math.sin((i + 0.5) * 1.047) * 0.85, -(i + 0.5) * 1.047 + Math.PI / 2);
    }
    this.lightMesh = new THREE.Mesh(p.build(), this.mat);
    this.lightMesh.castShadow = this.lightMesh.receiveShadow = true;
    this.lightMesh.userData.landmark = 'light';
    this.light.add(this.lightMesh);
    this.beam.position.y = this.lampGlow.position.y = top + 0.5;
    if (s >= 5) this.beamOn = 1;
    else this.beamOn = 0;
  }
  get landmark(): THREE.Object3D {
    return this.lightMesh!;
  }

  drawGround(unlocked: (x: number, y: number) => boolean, season: Season): void {
    const P = PAL[season];
    const c = this.tex.image as HTMLCanvasElement;
    const g = c.getContext('2d')!;
    for (let x = 0; x < MAP; x++) for (let y = 0; y < MAP; y++) {
      const beach = isWater(x, y) || isBeach(x, y);
      const u = unlocked(x, y);
      const v = noise(x * 0.4, y * 0.4);
      const col = new THREE.Color(beach ? (season === 'winter' ? '#d3c7ad' : '#f0d9a0') : u ? P.grass[0] : P.wild[0]).lerp(new THREE.Color(beach ? '#e6cb8c' : u ? P.grass[1] : P.wild[1]), v);
      g.fillStyle = '#' + col.getHexString();
      g.fillRect(x * 4, y * 4, 4, 4);
      if (u && !beach) { g.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,30,0,.03)'; g.fillRect(x * 4, y * 4, 4, 4); }
    }
    this.tex.needsUpdate = true;
  }
  buildOuter(season: Season): void {
    const P = PAL[season];
    if (!this.outer) {
      const g = new THREE.PlaneGeometry(330, 330, 150, 150).rotateX(-Math.PI / 2).translate(MAP / 2 + 96, 0, MAP / 2);
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) p.setY(i, outerHeight(p.getX(i), p.getZ(i)));
      g.computeVertexNormals();
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
      this.outer = new THREE.Mesh(g, this.outerMat);
      this.outer.receiveShadow = true;
      this.group.add(this.outer);
    }
    const g = this.outer.geometry, p = g.getAttribute('position'), n = g.getAttribute('normal'), col = g.getAttribute('color') as THREE.BufferAttribute;
    const A = new THREE.Color(P.hill), F = new THREE.Color(P.forest), R = new THREE.Color(P.rock), T = new THREE.Color(P.top), S = new THREE.Color('#ecd69c'), W = new THREE.Color(P.wild[0]), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), x = p.getX(i), z = p.getZ(i), sl = n.getY(i);
      const near = Math.max(0, 1 - Math.hypot(Math.max(0, x - MAP), Math.max(-z, z - MAP, 0)) / 12);
      c.copy(A).lerp(F, Math.min(1, Math.max(0, fbm(x * 0.08, z * 0.08) * 2.2 - 0.75))).lerp(W, near);
      if (sl < 0.82) c.lerp(R, Math.min(1, (0.82 - sl) * 4));
      if (y > 17) c.lerp(R, Math.min(1, (y - 17) / 7));
      if (y > 25) c.lerp(T, Math.min(1, (y - 25) / 6));
      const sh = x - shoreX(z);
      if (sh < 5 && (z < 0 || z > MAP)) c.lerp(S, Math.min(1, Math.max(0, 1 - (sh - 2) / 3)));
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }

  /** Farben und Licht aus Tagesstärke k (0 Nacht … 1 Tag), Abendrot und Nässe. */
  atmosphere(k: number, dusk: number, wet: number, sunDir: THREE.Vector3, winter: boolean, fog: THREE.Color): void {
    const S = this.skyU, t = new THREE.Color();
    S.top.value.set('#060c22').lerp(t.set(winter ? '#5d9bd1' : '#2f83d6'), k).lerp(t.set('#5a5f9e'), dusk * 0.6).lerp(t.set(k > 0.3 ? '#6f7f8c' : '#0a0f1c'), wet * 0.75);
    S.mid.value.set('#14224a').lerp(t.set(winter ? '#b7d7ec' : '#8fcdf2'), k).lerp(t.set('#f79a63'), dusk * 0.68).lerp(t.set(k > 0.3 ? '#9ba8b1' : '#131a29'), wet * 0.7);
    S.low.value.set('#22335c').lerp(t.set(winter ? '#e2edf3' : '#d9eef6'), k).lerp(t.set('#ffc58a'), dusk * 0.75).lerp(t.set(k > 0.3 ? '#b3bcc2' : '#1a2233'), wet * 0.6);
    S.sun.value.copy(sunDir);
    S.sunC.value.set('#aebfff').multiplyScalar(0.35).lerp(t.set('#fff0cf'), k).lerp(t.set('#ff9c52'), dusk * 0.7).multiplyScalar(1 - wet * 0.85);
    S.night.value = Math.max(0, 1 - k * 1.6) * (1 - wet);
    S.cloud.value = 0.35 + wet * 0.65;
    fog.copy(S.low.value).lerp(S.mid.value, 0.45);
    (this.waterU.uSky!.value as THREE.Color).copy(S.mid.value).lerp(S.top.value, 0.25);
    (this.waterU.uFogC!.value as THREE.Color).copy(fog);
    (this.waterU.uSunC!.value as THREE.Color).copy(S.sunC.value);
  }
  setFog(near: number, far: number): void {
    (this.waterU.uFog!.value as THREE.Vector2).set(near, far);
  }
  /** Umgebungslicht aus dem Himmel (nur neu, wenn sich die Stimmung merklich ändert). */
  updateEnv(scene: THREE.Scene, key: number): void {
    if (Math.abs(key - this.envKey) < 0.045 && this.envRT) return;
    this.envKey = key;
    const old = this.envRT;
    this.envRT = this.pmrem.fromScene(this.envScene, 0, 0.1, 100);
    scene.environment = this.envRT.texture;
    old?.dispose();
  }
  frame(dt: number, time: number, camera: THREE.Camera): void {
    this.skyU.uTime.value = time;
    this.sky.position.set(camera.position.x, 0, camera.position.z);
    this.beamK += (this.beamOn - this.beamK) * Math.min(1, dt * 1.2);
    const vis = this.beamK * (0.12 + 0.88 * this.u.uNight.value);
    this.beam.visible = vis > 0.01;
    this.beam.rotation.y = -time * 0.42;
    this.beamMat.uniforms.k!.value = vis;
    const m = this.lampGlow.material;
    m.opacity = this.beamK * (0.25 + 0.75 * this.u.uNight.value) * (0.85 + 0.15 * Math.sin(time * 3));
    this.lampGlow.visible = m.opacity > 0.01;
  }
}

let glowTex: THREE.Texture | null = null;
export function glowTexture(): THREE.Texture {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,.55)');
  gr.addColorStop(0.6, 'rgba(255,255,255,.12)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return (glowTex = new THREE.CanvasTexture(c));
}
export { shade };
