// Echte Oberflächen: Fototexturen (Poly Haven / ambientCG, CC0) als ein Texturfeld (sampler2DArray) für Gelände und Gebäude.
// Gelände: Biom-Gewichte aus zwei Splat-Karten, Draufsicht-Projektion + Fels an steilen Hängen.
// Gebäude/Bauteile: Dreiseiten-Projektion in Weltkoordinaten (keine UVs nötig), Ebene je Material.
import * as THREE from 'three';
import { shadeUniforms } from './shade';

export const SURF = {
  grass: 0, forest: 1, sand: 2, rock: 3, snow: 4, mud: 5, asphalt: 6, desert: 7,
  plaster: 8, brick: 9, wood: 10, roof: 11, slate: 12, metal: 13, stone: 14, cobble: 15,
} as const;
const NAMES = Object.keys(SURF);
const LAYERS = NAMES.length;

/** Gemeinsame Texturfelder; Platzhalter, bis die Bilder geladen sind. */
const placeholder = (srgb: boolean, rgba: [number, number, number, number]): THREE.DataArrayTexture => {
  const d = new Uint8Array(4 * LAYERS);
  for (let i = 0; i < LAYERS; i++) d.set(rgba, i * 4);
  const t = new THREE.DataArrayTexture(d, 1, 1, LAYERS);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
};
export const surfUniforms = {
  uSurfMap: { value: placeholder(true, [200, 200, 200, 255]) as THREE.DataArrayTexture },
  uSurfNrm: { value: placeholder(false, [128, 128, 255, 255]) as THREE.DataArrayTexture },
  uSurfOn: { value: 0 },
  /** mittlere Farbe je Ebene (linear) – Texturen liefern nur Struktur, die Farbe kommt aus der Tönung */
  uMean: { value: Array.from({ length: LAYERS }, () => new THREE.Vector3(0.6, 0.6, 0.6)) },
  uNrmOn: { value: 0 },
};

let loading: Promise<void> | null = null;
async function loadLayer(url: string, size: number, ctx: CanvasRenderingContext2D, out: Uint8Array, layer: number, mean: THREE.Vector3 | null): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' ' + res.status);
  const bmp = await createImageBitmap(await res.blob());
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(bmp, 0, 0, size, size);
  bmp.close?.();
  const px = ctx.getImageData(0, 0, size, size).data;
  out.set(px, layer * size * size * 4);
  if (mean) {
    const lin = (c: number): number => Math.pow(c / 255, 2.2);
    let r = 0,
      g = 0,
      b = 0,
      k = 0;
    for (let i = 0; i < px.length; i += 4 * 37) {
      r += lin(px[i]!);
      g += lin(px[i + 1]!);
      b += lin(px[i + 2]!);
      k++;
    }
    mean.set(r / k, g / k, b / k);
  }
}
async function buildArray(kind: 'd' | 'n', size: number): Promise<THREE.DataArrayTexture> {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  const data = new Uint8Array(size * size * 4 * LAYERS);
  const means = Array.from({ length: LAYERS }, () => new THREE.Vector3());
  for (let i = 0; i < LAYERS; i++) await loadLayer(`assets/tex/${NAMES[i]}_${kind}.webp`, size, ctx, data, i, kind === 'd' ? means[i]! : null);
  if (kind === 'd') surfUniforms.uMean.value = means;
  const t = new THREE.DataArrayTexture(data, size, size, LAYERS);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  if (kind === 'd') t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Texturen laden (Größe je Grafikprofil). Mehrfacher Aufruf lädt nur einmal. */
export function loadSurfaces(hi: boolean, normals: boolean): Promise<void> {
  if (loading) return loading;
  loading = (async () => {
    try {
      surfUniforms.uSurfMap.value = await buildArray('d', hi ? 1024 : 512);
      surfUniforms.uSurfOn.value = 1;
      if (normals) {
        surfUniforms.uSurfNrm.value = await buildArray('n', 512);
        surfUniforms.uNrmOn.value = 1;
      }
    } catch (e) {
      console.warn('Oberflächen nicht geladen', e);
    }
  })();
  return loading;
}

const COMMON = /* glsl */ `

uniform highp sampler2DArray uSurfMap;
uniform highp sampler2DArray uSurfNrm;
uniform float uSurfOn, uNrmOn;
uniform vec3 uMean[${LAYERS}];
vec3 detail(vec3 c, int l, float k) { return mix(vec3(1.0), c / max(uMean[l], vec3(0.004)), k); }
varying vec3 vWPos;
varying vec3 vWNrm;
vec3 nrmSample(vec2 uv, float l) { return texture(uSurfNrm, vec3(uv, l)).xyz * 2.0 - 1.0; }
`;

// ------------------------------------------------------------------ Gelände
export function patchTerrain(mat: THREE.MeshStandardMaterial, splatA: THREE.Texture, splatB: THREE.Texture, size: number): void {
  const u = { uSplatA: { value: splatA }, uSplatB: { value: splatB }, uMapSize: { value: size } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, surfUniforms, shadeUniforms, u);
    sh.vertexShader = 'varying vec3 vWPos; varying vec3 vWNrm;\n' + sh.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vWNrm = normalize(mat3(modelMatrix) * objectNormal);`,
    );
    sh.fragmentShader =
      COMMON +
      `uniform sampler2D uSplatA, uSplatB, uShade, uPaint; uniform float uMapSize, uNearShadow;
float gW[8]; float gRough;
vec3 gNrm;
` +
      sh.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
  {
    vec2 st = (vWPos.xz / 4.0 + 0.5) / (uMapSize / 4.0 + 1.0);
    vec4 a = texture2D(uSplatA, st), b = texture2D(uSplatB, st);
    gW[0] = a.r; gW[1] = a.g; gW[2] = a.b; gW[3] = a.a; gW[4] = b.r; gW[5] = b.g; gW[6] = b.b; gW[7] = b.a;
    // Straßen und Plätze kommen aus dem Bodenbild (scharfe Kanten): Straßenbiom → Schotterrand, Ortsbiom → Rasen
    vec2 su = vWPos.xz / uMapSize;
    vec4 pt = texture2D(uPaint, su);
    gW[1] += gW[6]; gW[6] = 0.0; gW[0] += gW[7]; gW[7] = 0.0;
    // Hangneigung: steile Flächen werden Fels (seitlich projiziert)
    vec3 N = normalize(vWNrm);
    float steep = smoothstep(0.62, 0.42, N.y);
    float sum = 0.0;
    for (int i = 0; i < 8; i++) { gW[i] *= (1.0 - steep); sum += gW[i]; }
    gW[3] += steep; sum += steep;
    vec2 uvT = vWPos.xz / 3.2;
    vec2 dx = dFdx(uvT), dy = dFdy(uvT);
    const float L[8] = float[8](0.0, 1.0, 2.0, 3.0, 4.0, 7.0, 6.0, 15.0);
    const float R[8] = float[8](0.95, 0.95, 0.9, 0.85, 0.55, 0.9, 0.8, 0.85);
    vec3 TINT[8] = vec3[8](vec3(0.12, 0.27, 0.045), vec3(0.11, 0.17, 0.04), vec3(0.6, 0.45, 0.26), vec3(0.3, 0.27, 0.24), vec3(0.8, 0.86, 0.95), vec3(0.6, 0.32, 0.13), vec3(0.075, 0.075, 0.08), vec3(0.36, 0.27, 0.16));
    vec3 col = vec3(0.0); vec3 nn = vec3(0.0); gRough = 0.0;
    for (int i = 0; i < 8; i++) {
      float w = gW[i] / max(sum, 1e-4);
      if (w < 0.02) continue;
      vec2 uv = i == 3 ? (abs(N.x) > abs(N.z) ? vWPos.zy : vWPos.xy) / 5.0 : uvT;
      vec2 ddx = i == 3 ? dFdx(uv) : dx, ddy = i == 3 ? dFdy(uv) : dy;
      if (i == 3 && steep < 0.5) { uv = vWPos.xz / 5.0; ddx = dx * 0.64; ddy = dy * 0.64; }
      col += w * TINT[i] * detail(textureGrad(uSurfMap, vec3(uv, L[i]), ddx, ddy).rgb, int(L[i]), i < 2 ? 0.45 : 0.65);
      if (uNrmOn > 0.5) nn += w * (textureGrad(uSurfNrm, vec3(uv, L[i]), ddx, ddy).xyz * 2.0 - 1.0);
      gRough += w * R[i];
    }
    // großflächige Helligkeitsunterschiede gegen sichtbare Kachelung
    float macro = texture2D(map, vWPos.xz / 61.0).r * 0.55 + texture2D(map, vWPos.xz / 17.0).r * 0.45;
    col *= 0.78 + 0.32 * macro;
    // Biomfarbe (Ackerstreifen, Krater, Schatten an Hängen) leicht einmischen
    vec3 vc = vColor.rgb / max(0.25, dot(vColor.rgb, vec3(0.333)));
    col *= mix(vec3(1.0), vc, 0.18) * mix(1.0, dot(vColor.rgb, vec3(0.333)) * 1.6, 0.25);
    {
      float aa = max(fwidth(vWPos.x) + fwidth(vWPos.z), 0.02);
      float far = clamp(1.2 - aa * 2.0, 0.0, 1.0);
      float plaza = smoothstep(0.42, 0.62, pt.a) * (1.0 - steep);
      if (plaza > 0.01) {
        vec2 sl = vWPos.xz / 1.7; float row = floor(sl.y); sl.x += mod(row, 2.0) * 0.5;
        vec2 fr = abs(fract(sl) - 0.5);
        float joint = smoothstep(0.468, 0.488, max(fr.x, fr.y)) * far;
        float vary = fract(sin(dot(floor(sl), vec2(12.99, 78.23))) * 437.5) * 0.14 * far;
        vec3 pc = vec3(0.35, 0.33, 0.3) * (0.92 + vary) * detail(textureGrad(uSurfMap, vec3(uvT, 14.0), dx, dy).rgb, 14, 0.6);
        pc *= mix(1.0, 0.55, joint);
        col = mix(col, pc, plaza);
      }
      float road = smoothstep(0.33, 0.352, pt.g) * (1.0 - steep);
      float curb = smoothstep(0.285, 0.3, pt.g) * (1.0 - road) * plaza;
      col = mix(col, vec3(0.48, 0.47, 0.44), curb);
      if (road > 0.01) {
        float lat = (pt.r - 0.5) * 2.0 * 5.2;
        vec3 rc = vec3(0.105, 0.108, 0.125) * detail(textureGrad(uSurfMap, vec3(uvT, 6.0), dx, dy).rgb, 6, 0.6);
        // Fahrspuren leicht heller
        rc *= 1.0 + 0.16 * (1.0 - smoothstep(0.2, 0.75, abs(abs(lat) - 1.6)));
        float w = 0.075 + aa * 0.35;
        float ed = 1.0 - smoothstep(w, w + aa * 0.6 + 0.03, abs(abs(lat) - 2.95));
        float mid = (1.0 - smoothstep(w, w + aa * 0.6 + 0.03, abs(lat))) * smoothstep(0.42, 0.5, pt.b) * step(0.8, pt.g);
        rc = mix(rc, vec3(0.6, 0.59, 0.55), ed * 0.8 * far);
        rc = mix(rc, vec3(0.85, 0.6, 0.12), mid * 0.9 * far);
        col = mix(col, rc, road);
        gRough = mix(gRough, 0.82, road);
      }
      vec2 shd = texture2D(uShade, su).rg;
      float vd = length(vWPos - cameraPosition);
      float sunl = mix(1.0, shd.r, uNearShadow > 0.5 ? smoothstep(52.0, 66.0, vd) : 1.0);
      col *= mix(vec3(0.36, 0.43, 0.62), vec3(1.0), sunl) * mix(0.55, 1.0, shd.g);
    }
    diffuseColor.rgb = col;
    gNrm = nn;
  }`,
        )
        .replace('#include <color_fragment>', '')
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n  roughnessFactor = gRough;',
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
  if (uNrmOn > 0.5) {
    vec3 N0 = normalize(vWNrm);
    vec3 wn = normalize(N0 + vec3(gNrm.x, 0.0, -gNrm.y) * 0.9);
    normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
  }`,
        );
  };
  mat.customProgramCacheKey = () => 'rz-terrain2';
}

// ------------------------------------------------------------------ Gebäude, Bauteile (instanziert)
const surfMats = new Map<string, THREE.MeshStandardMaterial>();
/** Material mit Fototextur-Ebene layer; scale = Meter je Kachel. */
export function surfMaterial(layer: number, scale: number, opts: { roughness?: number; metalness?: number; transparent?: boolean; opacity?: number; gray?: boolean } = {}): THREE.MeshStandardMaterial {
  const key = `${layer}:${scale}:${JSON.stringify(opts)}`;
  let m = surfMats.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0, transparent: !!opts.transparent, opacity: opts.opacity ?? 1 });
  const u = { uLayer: { value: layer }, uScale: { value: 1 / scale }, uGray: { value: opts.gray ? 1 : 0 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, surfUniforms, u);
    sh.vertexShader = 'varying vec3 vWPos; varying vec3 vWNrm;\n' + sh.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
  {
    mat4 mm = modelMatrix;
  #ifdef USE_INSTANCING
    mm = modelMatrix * instanceMatrix;
  #endif
    vWPos = (mm * vec4(transformed, 1.0)).xyz;
    vWNrm = normalize(mat3(mm) * objectNormal);
    // Kanten-Schattierung: Lage im Einheitskörper und Größe der Instanz in Metern
    vLocal = position;
  #ifdef USE_INSTANCING
    vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  #else
    vSize = vec3(1.0);
  #endif
  }`,
    );
    sh.vertexShader = 'varying vec3 vLocal; varying vec3 vSize;\n' + sh.vertexShader;
    sh.fragmentShader =
      COMMON +
      `uniform float uLayer, uScale, uGray; vec3 gTN; varying vec3 vLocal; varying vec3 vSize;\n` +
      sh.fragmentShader
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
  {
    vec3 N = normalize(vWNrm);
    vec3 bw = pow(abs(N), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
    vec3 p = vWPos * uScale;
    vec3 cx = texture(uSurfMap, vec3(p.zy, uLayer)).rgb, cy = texture(uSurfMap, vec3(p.xz, uLayer)).rgb, cz = texture(uSurfMap, vec3(p.xy, uLayer)).rgb;
    vec3 col = detail(cx * bw.x + cy * bw.y + cz * bw.z, int(uLayer), 0.72);
    col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))), uGray);
    diffuseColor.rgb *= mix(vec3(1.0), col, uSurfOn);
    // gemalte Kanten: heller Grat an der Kante, weicher Schatten nach innen (wirkt gebaut statt klotzig)
    vec3 e = (0.5 - abs(vLocal)) * vSize;
    float e1 = min(e.x, min(e.y, e.z)), e3 = max(e.x, max(e.y, e.z));
    float ed = e.x + e.y + e.z - e1 - e3;
    if (vSize.x * vSize.y * vSize.z > 0.02 && ed < 3.0) {
      diffuseColor.rgb *= mix(1.32, 1.0, smoothstep(0.02, 0.07, ed)) * mix(0.8, 1.0, smoothstep(0.05, 0.7, ed));
    }
    // Umgebungsverdunkelung: zum Boden hin und an Unterseiten
    diffuseColor.rgb *= mix(1.0, 0.72, step(0.5, -N.y));
    gTN = vec3(0.0);
    if (uNrmOn > 0.5) {
      vec3 nx = nrmSample(p.zy, uLayer), ny = nrmSample(p.xz, uLayer), nz = nrmSample(p.xy, uLayer);
      // Whiteout-Mischung der drei Projektionen in Weltrichtung
      vec3 wx = vec3(0.0, nx.y, nx.x) * sign(N.x), wy = vec3(ny.x, 0.0, ny.y) * sign(N.y), wz = vec3(nz.x, nz.y, 0.0) * sign(N.z);
      gTN = wx * bw.x + wy * bw.y + wz * bw.z;
    }
  }`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
  if (uNrmOn > 0.5) normal = normalize((viewMatrix * vec4(normalize(normalize(vWNrm) + gTN * 0.8), 0.0)).xyz);`,
        );
  };
  m.customProgramCacheKey = () => 'rz-surf';
  surfMats.set(key, m);
  return m;
}

// ------------------------------------------------------------------ Laub (Astkarten aus nature.glb)
const windU = { value: 0 };
export function tickSurfaces(dt: number): void {
  windU.value += dt;
}
/** Blattmaterial: wiegt im Wind, Normalen nach oben gebogen (Karten wirken wie Kronen), nahe Karten lösen sich auf. */
export function leafMaterial(src: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const m = src.clone();
  m.side = THREE.DoubleSide;
  m.alphaTest = Math.max(0.35, m.alphaTest);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = windU;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  {
    vec3 wq = position;
  #ifdef USE_INSTANCING
    wq = (instanceMatrix * vec4(position, 1.0)).xyz;
  #endif
    float sw = sin(uTime * 1.3 + wq.x * 0.31 + wq.z * 0.27) + 0.5 * sin(uTime * 2.1 + wq.z * 0.7 + wq.y);
    transformed.x += sw * 0.006 * position.y; transformed.z += sw * 0.004 * position.y;
  }`,
    );
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `{ float nd = (vViewPosition.z - 2.4) / 2.0; if (nd < 1.0 && nd < fract(dot(floor(gl_FragCoord.xy), vec2(0.7548, 0.5698)))) discard; }
  float faceDirection = 1.0; vec3 normal = normalize(normalize(vNormal) + (viewMatrix * vec4(0.0, 0.65, 0.0, 0.0)).xyz); vec3 nonPerturbedNormal = normal;`,
    );
  };
  m.customProgramCacheKey = () => 'rz-leaf';
  return m;
}
