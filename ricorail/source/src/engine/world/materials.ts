// Gemeinsame PBR-Materialien der Welt (über alle Kacheln geteilt). Die Texturen kommen aus surfaces.ts (eine Array-Textur).
import * as THREE from 'three';
import { hasDom } from './dom';
import { SURF, TILE, WIN_BASE, surfaceTexture } from './surfaces';
import { atlasTexture } from './decals';
/** Originalbaustein ohne den allgemeinen Nebel aus shaders.ts */
const OPAQUE = `
#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );
`;
export { hasDom };

function canvas(w: number, h: number): HTMLCanvasElement | null {
  if (!hasDom()) return null;
  try { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d') ? c : null; } catch { return null; }
}

/** Schild mit Stationsnamen: weiße Schrift auf dunkelblau (eigene Gestaltung) */
export function signTexture(name: string, maxSize: number): THREE.Texture | null {
  const w = Math.min(1024, maxSize), h = w / 4;
  const c = canvas(w, h); if (!c) return null;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0f2f6e'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.86, w, h * 0.035);
  let fs = h * 0.52; const font = () => { g.font = `600 ${fs}px "Helvetica Neue",Arial,sans-serif`; }; font();
  while (g.measureText(name).width > w * 0.9 && fs > 8) { fs -= 2; font(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h * 0.46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** gemeinsame Uniforms aller Weltmaterialien */
export interface WorldU {
  uSurf: { value: THREE.DataArrayTexture | null };
  /** Nacht 0..1 (Fensterlicht, Lampen) */
  uGlow: { value: number };
  /** Nässe 0..1, Schneedecke 0..1 */
  uWet: { value: number }; uSnow: { value: number };
  uTime: { value: number };
  /** Sonnenrichtung und Streulicht für den Dunst */
  uSunDir: { value: THREE.Vector3 }; uSunFog: { value: THREE.Color }; uFogCol: { value: THREE.Color };
}

const COMMON = `
#define EG_SURF
uniform highp sampler2DArray uSurf;
uniform float uGlow; uniform float uWet; uniform float uSnow; uniform float uTime; uniform vec3 uFogCol;
varying highp vec3 vLP; varying highp vec3 vWP; varying vec3 vGN;
float egTone(float g){ return pow(g * 2.0, 1.7); }
float egHash(vec2 p){ p = mod(p, 289.0); return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
#ifndef EG_LOW
mat3 egFrame(vec3 N, vec2 uv, vec3 vp){
  vec3 q0 = dFdx(-vp), q1 = dFdy(-vp); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 a = cross(q1, N), b = cross(N, q0); vec3 T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
  float d = max(dot(T, T), dot(B, B)); float k = d == 0.0 ? 0.0 : inversesqrt(d); return mat3(T * k, B * k, N);
}
#endif`;
const VTX = `uniform float uTime; varying highp vec3 vLP; varying highp vec3 vWP; varying vec3 vGN;`;
const VTX_MAIN = `#include <begin_vertex>
vLP = position; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vGN = objectNormal;`;

/** Dunst mit Sonnenstreuung, im linearen Farbraum vor dem Tonemapping (statt three-Nebel danach) */
const FOG_PARS = `#include <fog_pars_fragment>\nuniform vec3 uSunDir; uniform vec3 uSunFog;`;
const FOG = `${OPAQUE}
#ifdef USE_FOG
  { float egF = smoothstep(fogNear, fogFar, vFogDepth); egF = 1.0 - exp(-2.6 * egF * egF) * (1.0 - egF);
    float egS = pow(max(dot(normalize(vWP - cameraPosition), uSunDir), 0.0), 6.0);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uFogCol + uSunFog * egS, egF); }
#endif`;

export function patchWorld(m: THREE.Material, u: WorldU, key: string, o: { attrs?: string; vary?: string; vmain?: string; frag?: string; color: string; normal?: string; rough?: string; emissive?: string; low?: boolean }) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${VTX}\n${o.attrs ?? ''}\n${o.vary ?? ''}`)
      .replace('#include <begin_vertex>', `${VTX_MAIN}\n${o.vmain ?? ''}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${o.low ? '#define EG_LOW\n' : ''}${COMMON}\n${o.vary ?? ''}\n${o.frag ?? ''}`)
      .replace('#include <fog_pars_fragment>', FOG_PARS)
      .replace('#include <opaque_fragment>', FOG).replace('#include <fog_fragment>', '')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.color}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.rough ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normal ?? ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emissive ?? ''}`);
  };
  m.customProgramCacheKey = () => key + (o.low ? '-low' : '');
}

export class Materials {
  readonly u: WorldU;
  readonly stat: THREE.MeshStandardMaterial;
  readonly terrain: THREE.MeshStandardMaterial;
  readonly water: THREE.MeshStandardMaterial;
  /** alter Name, von WorldView gesetzt */
  readonly glowU: { value: number };
  readonly decal: THREE.MeshStandardMaterial;
  readonly digit: THREE.MeshBasicMaterial;
  readonly digitGeo = new THREE.PlaneGeometry(0.52, 0.56);
  readonly lamp = new THREE.MeshBasicMaterial({ color: 0xffffff });
  readonly barrier = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
  readonly xOn = new THREE.MeshBasicMaterial({ color: 0xff2010 });
  readonly xOff = new THREE.MeshBasicMaterial({ color: 0x301010 });
  readonly signPlain = new THREE.MeshBasicMaterial({ color: 0x1d4f9c });
  // gemeinsame Geometrien
  readonly lampGeo = new THREE.CircleGeometry(0.105, 14);
  readonly armGeo: THREE.BufferGeometry;
  readonly xLightGeo = new THREE.CircleGeometry(0.14, 14);

  constructor(readonly low = false, season: string = 'summer') {
    this.u = {
      uSurf: { value: surfaceTexture() }, uGlow: { value: 0 }, uWet: { value: 0 }, uSnow: { value: 0 }, uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunFog: { value: new THREE.Color(0) }, uFogCol: { value: new THREE.Color(0) },
    };
    this.glowU = this.u.uGlow;
    const tiles = `const float TILE[${TILE.length}] = float[${TILE.length}](${TILE.map((t) => t.toFixed(3)).join(',')});`;
    this.stat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
    this.stat.name = 'world-static';
    patchWorld(this.stat, this.u, 'eg-static', {
      low,
      attrs: 'attribute vec2 surf; attribute float glow;',
      vary: 'varying float vGlow; varying highp vec2 vSU; flat varying vec2 vSf;',
      vmain: 'vGlow = glow; vSf = surf; vSU = uv;',
      frag: tiles + '\nvec4 egT; vec2 egUV; float egGlass = 0.0; float egLit = 0.0; float egUp;',
      color: `
        int li = int(vSf.x + 0.5), wi = int(vSf.y + 0.5);
        vec3 egN = normalize(vGN); egUp = egN.y;
        if (li == ${SURF.bed}) egUV = vSU;
        else if (abs(egN.y) > 0.75) egUV = vLP.xz / TILE[li];
        else { vec2 h = normalize(vec2(-egN.z, egN.x) + 1e-5); egUV = vec2(dot(vLP.xz, h), li == ${SURF.tiles} ? vLP.y * 1.5 : vLP.y) / TILE[li]; }
        egT = texture(uSurf, vec3(egUV, float(li)));
        float macro = texture(uSurf, vec3(vLP.xz / 50.0 + vLP.y * 0.013, ${SURF.plaster}.0)).r;
        diffuseColor.rgb *= egTone(egT.r) * (0.72 + 0.56 * macro);
        if (wi > 0 && wi < 7) {
          vec4 w = texture(uSurf, vec3(fract(vSU), float(${WIN_BASE - 1} + wi)));
          vec2 cell = floor(vSU) + floor(vLP.xz * 0.05);
          float r1 = egHash(cell + 3.1), fr = smoothstep(0.2, 0.4, w.a);
          egGlass = smoothstep(0.7, 0.85, w.a);
          vec3 frame = mix(vec3(0.62), diffuseColor.rgb, 0.35) * egTone(w.r) * 0.55;
          diffuseColor.rgb = mix(diffuseColor.rgb, frame, fr);
          // Gardinen und dunkler Innenraum
          float cur = step(0.55, r1) * smoothstep(0.2, 0.0, abs(abs(fract(vSU.x) - 0.5) - 0.22) - 0.05);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.018, 0.024, 0.03), vec3(0.32, 0.30, 0.27), cur * 0.6), egGlass);
          egLit = egGlass * step(vSf.y > 2.5 && vSf.y < 3.5 || vSf.y > 5.5 ? 0.62 : 0.45, egHash(cell + 7.7)) * (0.25 + 0.6 * r1) * (0.45 + 0.75 * fract(vSU.y));
          egT.gb = mix(egT.gb, vec2(0.5), fr); egT.a = mix(egT.a, mix(0.6, 0.06, egGlass), fr);
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, color_glow(vColor), vGlow);
        // Naesse und Schnee
        diffuseColor.rgb *= 1.0 - 0.42 * uWet * (1.0 - vGlow) * (1.0 - egGlass) * (0.4 + 0.6 * max(egUp, 0.0));
        float sn = uSnow * smoothstep(0.45, 0.8, egUp + (egT.r - 0.5) * 0.35) * (1.0 - vGlow) * (li == ${SURF.bed} ? 0.35 : 1.0) * (wi == 7 || wi == 8 ? 0.0 : 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.85, 0.92) * (0.85 + 0.3 * macro), sn);`,
      rough: `if (wi == 7) { egT.a = 0.24; } if (wi == 8) { egT.a = 0.08; egT.gb = vec2(0.5); }
        roughnessFactor = mix(clamp(egT.a, 0.05, 1.0), 0.22, uWet * 0.75 * max(egUp, 0.15) * (1.0 - egGlass)); roughnessFactor = mix(roughnessFactor, 0.85, sn);
        if (li == ${SURF.metal}) metalnessFactor = 0.25; if (wi == 7) metalnessFactor = 0.9;`,
      normal: `
        #ifndef EG_LOW
        if (vGlow < 0.5) { vec3 tn; tn.xy = (egT.gb * 2.0 - 1.0) * (1.0 - 0.6 * sn); tn.z = sqrt(max(0.05, 1.0 - dot(tn.xy, tn.xy))); normal = normalize(egFrame(normal, egUV, vViewPosition) * tn); }
        #endif`,
      emissive: `totalEmissiveRadiance += vColor.rgb * vGlow * (0.25 + 5.0 * uGlow) + mix(vec3(1.0, 0.68, 0.34), vec3(0.75, 0.86, 1.0), step(0.86, egHash(floor(vSU) + 1.3))) * egLit * uGlow * 1.15;
        if (wi == 9) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.62) * uGlow * 0.5;
        if (wi == 8) totalEmissiveRadiance += uFogCol * vec3(0.42, 0.46, 0.48);
        diffuseColor.rgb *= 1.0 - 0.7 * vGlow;`,
    });
    const statCompile = this.stat.onBeforeCompile;
    this.stat.onBeforeCompile = (sh, r) => { statCompile.call(this.stat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('vec4 egT;', 'vec3 color_glow(vec3 c){ return c; }\nvec4 egT;').replace('float metalnessFactor = metalness;', 'float metalnessFactor = metalness;'); sh.fragmentShader = moveMetal(sh.fragmentShader); };

    // Gelände: Gras + Erde/Fels/Sand/Wald nach Gewichten, Felder mit Reihen direkt im Shader (scharfe Ränder)
    const F = season === 'spring' ? ['0.56,0.49,0.06', '0.15,0.25,0.07', '0.21,0.28,0.10', '0.17,0.12,0.08'] : season === 'autumn' ? ['0.30,0.20,0.11', '0.21,0.14,0.08', '0.20,0.28,0.07', '0.36,0.26,0.10'] : ['0.62,0.44,0.16', '0.23,0.28,0.09', '0.50,0.38,0.15', '0.14,0.23,0.07'];
    this.terrain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    this.terrain.name = 'world-terrain';
    patchWorld(this.terrain, this.u, `eg-terrain-${season}`, {
      low,
      attrs: 'attribute vec4 splat;', vary: 'varying vec4 vSp;', vmain: 'vSp = splat;',
      frag: tiles + `
        const vec3 FC[4] = vec3[4](${F.map((c) => `vec3(${c})`).join(',')});
        vec4 egT; vec2 egUV; float sn;
        vec4 lay(vec2 p, int l){ return texture(uSurf, vec3(p / TILE[l], float(l))); }`,
      color: `
        vec2 P = vLP.xz; float dist = length(vWP - cameraPosition);
        egUV = P / 4.0;
        float macro = texture(uSurf, vec3(P / 125.0, ${SURF.plaster}.0)).r, macro2 = texture(uSurf, vec3(P / 31.25, ${SURF.rock}.0)).r;
        egT = lay(P, ${SURF.grass});
        float far = smoothstep(60.0, 320.0, dist);
        vec4 egT2 = texture(uSurf, vec3(P / 20.0, ${SURF.grass}.0)); egT.r = mix(egT.r, 0.45 * egT.r + 0.55 * egT2.r, 0.35 + 0.55 * far);
        vec3 base = diffuseColor.rgb * egTone(egT.r);
        base *= mix(vec3(0.78, 0.84, 0.74), vec3(1.28, 1.16, 1.0), smoothstep(0.32, 0.68, macro)) * (0.8 + 0.4 * macro2);
        // Felder: 125 x 100 m, leicht verzogen; Rain (Grasstreifen) dazwischen
        if (vSp.x > 0.02) {
          vec2 w = P + 14.0 * vec2(sin(P.y * 0.0251327), sin(P.x * 0.0251327 + 1.0));
          vec2 fs = vec2(125.0, 100.0), ci = floor(w / fs), f = w - ci * fs; vec2 id = mod(ci + floor(modelMatrixO / 500.0 + 0.5) * vec2(4.0, 5.0), 251.0);
          float r = egHash(id + 0.5), edge = min(min(f.x, fs.x - f.x), min(f.y, fs.y - f.y));
          float k = smoothstep(1.4, 2.4, edge + (egT.r - 0.5) * 2.0) * step(r, 0.74) * smoothstep(0.35, 0.6, vSp.x);
          if (k > 0.0) {
            vec2 q = egHash(id + 9.0) > 0.5 ? P : P.yx;
            vec4 c = lay(q, ${SURF.crop}); c.r = mix(c.r, 0.5, smoothstep(50.0, 260.0, dist));
            int ty = int(r * 5.4); vec3 fc = FC[ty > 3 ? 3 : ty] * egTone(c.r) * (0.75 + 0.5 * macro) * (0.85 + 0.3 * egT2.r);
            // Fahrgassen
            float lane = abs(mod(q.x, 20.0) - 10.0); fc *= 1.0 - 0.35 * smoothstep(0.35, 0.2, abs(lane - 0.9)) * (1.0 - far);
            base = mix(base, fc, k); egT = mix(egT, c, k);
          }
        }
        if (vSp.w > 0.02) { vec4 c = lay(P, ${SURF.forest}); float k = smoothstep(0.25, 0.7, vSp.w + (c.r - egT.r) * 0.5); base = mix(base, vec3(0.115, 0.115, 0.052) * egTone(c.r), k); egT = mix(egT, c, k); }
        if (vSp.z > 0.02) { vec4 c = lay(P, ${SURF.sand}); float k = smoothstep(0.3, 0.7, vSp.z + (c.r - egT.r) * 0.6); base = mix(base, diffuseColor.rgb * egTone(c.r), k); egT = mix(egT, c, k); }
        if (vSp.y > 0.02) {
          // Fels: an Hängen seitlich projiziert
          vec3 a = abs(normalize(vGN)); vec2 q = a.y > 0.72 ? P : a.x > a.z ? vLP.zy : vLP.xy;
          vec4 c = texture(uSurf, vec3(q / 12.5, ${SURF.rock}.0)); c.r = mix(c.r, texture(uSurf, vec3(q / 62.5, ${SURF.rock}.0)).r, 0.5);
          float k = smoothstep(0.3, 0.62, vSp.y + (c.r - 0.5) * 0.7); base = mix(base, vec3(0.30, 0.285, 0.26) * egTone(c.r), k); egT = mix(egT, c, k);
        }
        diffuseColor.rgb = base * (1.0 - 0.38 * uWet);
        sn = uSnow * smoothstep(0.35, 0.62, normalize(vGN).y + (0.5 - egT.r) * 0.5 - vSp.y * 0.18);
        vec4 egSn = lay(P, ${SURF.snow}); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.85, 0.93) * (0.72 + 0.56 * macro) * egTone(egSn.r * 0.5 + 0.25), sn);
        egT = mix(egT, egSn, sn);`,
      rough: 'roughnessFactor = mix(clamp(egT.a + 0.06, 0.3, 1.0), 0.45, uWet * 0.6) - 0.15 * sn;',
      normal: `
        #ifndef EG_LOW
        { vec3 tn; tn.xy = (egT.gb * 2.0 - 1.0) * mix(1.1, 0.35, far); tn.z = sqrt(max(0.05, 1.0 - dot(tn.xy, tn.xy))); vec3 T = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz); vec3 B = normalize(cross(normal, T)); normal = normalize(T * tn.x - B * tn.y + normal * tn.z); }
        #endif`,
    });
    const terCompile = this.terrain.onBeforeCompile;
    this.terrain.onBeforeCompile = (sh, r) => {
      terCompile.call(this.terrain, sh, r);
      sh.vertexShader = sh.vertexShader.replace('varying vec4 vSp;', 'varying vec4 vSp; flat varying highp vec2 modelMatrixO;').replace('vSp = splat;', 'vSp = splat; modelMatrixO = modelMatrix[3].xz;');
      sh.fragmentShader = sh.fragmentShader.replace('varying vec4 vSp;', 'varying vec4 vSp; flat varying highp vec2 modelMatrixO;');
    };

    this.water = new THREE.MeshStandardMaterial({ color: 0x1c3f45, roughness: 0.08, metalness: 0, envMapIntensity: 1.4 });
    this.water.name = 'world-water';
    patchWorld(this.water, this.u, 'eg-water', {
      low, color: 'float wd = length(vWP - cameraPosition); diffuseColor.rgb *= 0.75 + 0.5 * texture(uSurf, vec3(vLP.xz / 250.0, 3.0)).r;',
      rough: 'roughnessFactor = mix(0.07, 0.28, smoothstep(80.0, 1500.0, wd));',
      normal: `
        { vec2 p = vLP.xz; float t = uTime;
          vec2 n = (texture(uSurf, vec3(p / 12.5 + vec2(t * 0.02, t * 0.013), 6.0)).gb + texture(uSurf, vec3(p.yx / 25.0 - vec2(t * 0.011, t * 0.017), 3.0)).gb - 1.0);
          n += 0.05 * vec2(sin(p.x * 0.75398 + t * 1.3) + sin(p.y * 1.0053 + t * 1.7), cos(p.y * 0.62832 - t * 1.1) + sin((p.x + p.y) * 0.50265 + t));
          n *= mix(0.45, 0.07, smoothstep(30.0, 900.0, wd));
          normal = normalize((viewMatrix * vec4(normalize(vec3(n.x, 1.0, n.y)), 0.0)).xyz); }`,
    });
    const atlas = atlasTexture();
    this.decal = new THREE.MeshStandardMaterial({ map: atlas, vertexColors: true, alphaTest: 0.4, roughness: 0.45, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    patchWorld(this.decal, this.u, 'eg-decal', { low, attrs: 'attribute vec2 surf;', vary: 'varying float vLit;', vmain: 'vLit = surf.y;', color: '', emissive: 'totalEmissiveRadiance += diffuseColor.rgb * vLit * (0.35 + 0.9 * uGlow);' });
    this.digit = new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.35, toneMapped: true });
    this.digit.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float digit;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2((max(digit, 0.0) + uv.x) / 16.0, (15.0 + uv.y) / 16.0);').replace('#include <begin_vertex>', '#include <begin_vertex>\nif (digit < 0.0) transformed *= 0.0;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 2.2;');
    };
    this.lamp.onBeforeCompile = (sh) => { // ferne Signale bleiben als Lichtpunkt erkennbar
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec4 ic = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float ld = length(ic.xyz - cameraPosition); float lum = max(instanceColor.r, max(instanceColor.g, instanceColor.b)); transformed *= lum > 0.2 ? clamp(ld / 95.0, 1.0, 5.5) : 1.0; }`);
    };
    this.lamp.name = 'signal-lamp'; this.barrier.name = 'barrier'; this.lamp.toneMapped = false;
    this.xOn.toneMapped = false;
    // Schranke: rot-weiß gestreift, Drehpunkt bei x = 0
    const b = new THREE.BoxGeometry(6.5, 0.12, 0.08, 10, 1, 1); b.translate(3.25, 0, 0);
    const g = b.toNonIndexed(); b.dispose();
    const pos = g.getAttribute('position'), col = new Float32Array(pos.count * 3);
    const red = new THREE.Color(0xc01818), white = new THREE.Color(0xf4f4f4);
    for (let i = 0; i < pos.count; i += 3) {
      const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
      const c = Math.floor(cx / 0.65) % 2 ? red : white;
      for (let k = i; k < i + 3; k++) { col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.armGeo = g;
  }
  /** Ziffern der Geschwindigkeitsanzeiger eines Chunks */
  digitMesh(b: { digPos: number[]; digIds: string[]; ox: number; oz: number }): { mesh: THREE.InstancedMesh; ids: string[]; cache: Int8Array } | null {
    const n = b.digIds.length; if (!n) return null;
    const geo = this.digitGeo.clone(); geo.setAttribute('digit', new THREE.InstancedBufferAttribute(new Float32Array(n).fill(-1), 1));
    const im = new THREE.InstancedMesh(geo, this.digit, n), m = new THREE.Matrix4(); im.name = 'digits'; im.userData.ownGeo = true;
    for (let k = 0; k < n; k++) { m.makeRotationY(b.digPos[k * 4 + 3]); m.setPosition(b.digPos[k * 4] - b.ox, b.digPos[k * 4 + 1], b.digPos[k * 4 + 2] - b.oz); im.setMatrixAt(k, m); }
    im.computeBoundingSphere();
    return { mesh: im, ids: b.digIds, cache: new Int8Array(n).fill(-2) };
  }
  all(): THREE.Material[] { return [this.stat, this.terrain, this.water, this.lamp, this.decal, this.digit, this.barrier, this.xOn, this.xOff, this.signPlain]; }
  dispose() {
    for (const m of this.all()) m.dispose();
    this.lampGeo.dispose(); this.digitGeo.dispose(); this.decal.map?.dispose(); this.armGeo.dispose(); this.xLightGeo.dispose();
  }
}

/** metalnessFactor wird erst nach der Rauheit deklariert – unsere Zuweisung dahinter verschieben */
function moveMetal(fs: string): string {
  const m = /if \(li == \d+\) metalnessFactor = 0\.25; if \(wi == 7\) metalnessFactor = 0\.9;/.exec(fs); if (!m) return fs;
  return fs.replace(m[0], '').replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${m[0]}`);
}
