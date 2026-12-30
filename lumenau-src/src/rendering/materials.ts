// Ein Material für die ganze Stadt: physikalisch basiert, mit im Shader berechneten Oberflächen
// (Dachziegel, Backstein, Holz, Pflaster, Glas, Laub), Schnee, Nässe, Wolkenschatten und Nachtlicht.
import * as THREE from 'three';

export const SURF = { plaster: 0, roof: 1, brick: 2, glass: 3, wood: 4, metal: 5, leaf: 6, stone: 7, cloth: 8, plain: 9, lawn: 10 } as const;

export interface CityUniforms {
  uTime: { value: number };
  uNight: { value: number };
  uSnow: { value: number };
  uWet: { value: number };
  uCloud: { value: number };
}
export const newUniforms = (): CityUniforms => ({ uTime: { value: 0 }, uNight: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uCloud: { value: 0.16 } });

export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`;
export const CLOUD_SHADE = /* glsl */ `
  { float cs = fbm(vWP.xz * 0.045 + vec2(uTime * 0.018, uTime * 0.007)); diffuseColor.rgb *= 1.0 - uCloud * smoothstep(0.48, 0.66, cs); }
`;
const BUMP = /* glsl */ `
vec3 egBump(vec3 pos, vec3 N, float h, float k){
  vec3 dx = dFdx(pos), dy = dFdy(pos); vec3 r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1);
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * N - k * g); }
`;

export function patchCity(mat: THREE.MeshStandardMaterial, u: CityUniforms, full = true): void {
  mat.onBeforeCompile = (sh) => {
    const detail = full && !mat.userData.lite;
    Object.assign(sh.uniforms, u);
    sh.vertexShader =
      `attribute float glow; attribute float surf; uniform float uTime; varying float vGlow; varying float vSurf; varying vec3 vLP; varying vec3 vLN; varying vec3 vWN; varying vec3 vWP;\n` +
      sh.vertexShader
        .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
          vGlow = glow; vSurf = surf; vLP = position; vLN = normal;
          mat4 egM = modelMatrix;
          #ifdef USE_INSTANCING
            egM = modelMatrix * instanceMatrix;
          #endif
          vWN = normalize(mat3(egM) * normal);
          vec3 egO = (egM * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          if (surf > 5.5 && surf < 6.5) { float k = clamp(position.y - 0.12, 0.0, 1.4); float w = uTime * 1.5 + egO.x * 0.7 + egO.z * 0.9;
            transformed.x += sin(w + position.y * 2.0) * 0.022 * k; transformed.z += cos(w * 0.83 + position.x * 3.0) * 0.018 * k; }
          vWP = (egM * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader =
      `uniform float uTime, uNight, uSnow, uWet, uCloud; varying float vGlow; varying float vSurf; varying vec3 vLP; varying vec3 vLN; varying vec3 vWN; varying vec3 vWP; float egR, egMt, egH;\n${NOISE}${BUMP}` +
      sh.fragmentShader
        .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
          int sf = int(vSurf + 0.5); vec3 an = abs(vLN); egR = 0.82; egMt = 0.0; egH = 0.0;
          vec2 q = an.y > 0.72 ? vLP.xz : (an.x > an.z ? vLP.zy : vLP.xy);
          ${detail ? /* glsl */ `
          float big = vnoise(vWP.xz * 1.7 + vLP.y * 2.3);
          if (sf == 0) { float n = vnoise(q * 26.0); diffuseColor.rgb *= 0.95 + 0.07 * big + 0.03 * n; diffuseColor.rgb *= mix(0.80, 1.0, smoothstep(0.0, 0.26, vLP.y)); egH = n * 0.0016; egR = 0.88; }
          else if (sf == 1) {
            if (an.y > 0.985) { float n = vnoise(q * 34.0); diffuseColor.rgb *= 0.86 + 0.2 * n; egR = 0.92; }
            else { vec2 s = vec2((an.x > an.z ? vLP.z : vLP.x) * 13.0, vLP.y * 15.0 / max(0.35, sqrt(1.0 - an.y * an.y))); float fw = clamp(1.6 - 2.2 * max(fwidth(s.x), fwidth(s.y)), 0.0, 1.0);
              float row = floor(s.y); s.x += mod(row, 2.0) * 0.5; vec2 c = fract(s); float id = h21(vec2(floor(s.x), row));
              float sh1 = smoothstep(0.0, 0.32, c.y); float gap = smoothstep(0.0, 0.09, c.x) * smoothstep(1.0, 0.91, c.x);
              diffuseColor.rgb *= mix(1.0, (0.80 + 0.30 * id) * mix(0.62, 1.05, sh1) * mix(0.72, 1.0, gap), fw); egH = (sin(c.x * 3.1416) * 0.006 + (1.0 - c.y) * 0.004) * fw; egR = 0.62; } }
          else if (sf == 2) { vec2 s = q * vec2(9.0, 19.0); float fw = clamp(1.5 - 2.4 * max(fwidth(s.x), fwidth(s.y)), 0.0, 1.0); float row = floor(s.y); s.x += mod(row, 2.0) * 0.5; vec2 c = fract(s);
              float m = smoothstep(0.0, 0.07, c.x) * smoothstep(1.0, 0.93, c.x) * smoothstep(0.0, 0.16, c.y) * smoothstep(1.0, 0.84, c.y); float id = h21(vec2(floor(s.x), row));
              diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 0.55 + 0.25, diffuseColor.rgb * (0.78 + 0.4 * id), m), fw); egH = m * 0.004 * fw; egR = 0.9; }
          else if (sf == 3) { egR = 0.07; egMt = 0.0; diffuseColor.rgb *= 0.55 + 0.35 * vnoise(floor(vLP.xy * 3.0) + floor(vLP.z * 3.0)); }
          else if (sf == 4) { float s = (an.y > 0.72 ? q.y : q.y) * 13.0; float fw = clamp(1.5 - 2.5 * fwidth(s), 0.0, 1.0); float id = h21(vec2(floor(s), 3.0)); float c = fract(s); float gr = vnoise(vec2(q.x * 7.0 + id * 9.0, s * 5.0));
              diffuseColor.rgb *= mix(1.0, (0.82 + 0.26 * id) * (0.86 + 0.2 * gr) * mix(0.6, 1.0, smoothstep(0.0, 0.13, c)), fw); egH = smoothstep(0.0, 0.13, c) * 0.003 * fw; egR = 0.78; }
          else if (sf == 5) { egR = 0.34 + 0.12 * big; egMt = 0.65; }
          else if (sf == 6) { float n = vnoise(vLP.xz * 11.0 + vLP.y * 13.0), n2 = vnoise(vWP.xz * 0.9); diffuseColor.rgb *= 0.70 + 0.42 * n + 0.18 * n2; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.10, 0.72), clamp(vWN.y, 0.0, 1.0) * 0.45); diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(-0.05, 0.5, vLP.y)); egH = n * 0.012; egR = 0.9; }
          else if (sf == 7) { vec2 s = q * 5.0; float fw = clamp(1.5 - 2.5 * max(fwidth(s.x), fwidth(s.y)), 0.0, 1.0); vec2 c = fract(s); float m = smoothstep(0.0, 0.06, c.x) * smoothstep(1.0, 0.94, c.x) * smoothstep(0.0, 0.06, c.y) * smoothstep(1.0, 0.94, c.y); float id = h21(floor(s));
              diffuseColor.rgb *= mix(1.0, (0.88 + 0.18 * id) * mix(0.72, 1.0, m), fw); egH = m * 0.003 * fw; egR = 0.85; }
          else if (sf == 8) { egR = 0.96; diffuseColor.rgb *= 0.95 + 0.1 * vnoise(q * 40.0); }
          else if (sf == 9) { egR = 0.55; }
          else { float n = vnoise(vWP.xz * 9.0), f = vnoise(vWP.xz * 38.0); diffuseColor.rgb *= 0.66 + 0.2 * n + 0.2 * f; egR = 0.95; egH = f * 0.006; }
          ` : 'if (sf == 3) egR = 0.2;'}
          float up = smoothstep(0.45, 0.8, vWN.y);
          if (sf != 3 && vGlow < 0.5) { float sn = up * uSnow * smoothstep(0.12, 0.62, 0.2 + vnoise(vWP.xz * 2.2) * 0.7 + 0.2 * vnoise(vWP.xz * 9.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.70, 0.79, 0.89), clamp(sn, 0.0, 0.88)); }
          egR = mix(egR, egR * 0.38, uWet * (0.35 + 0.65 * up)); diffuseColor.rgb *= 1.0 - 0.16 * uWet;
          ${detail ? CLOUD_SHADE : ''}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = egR;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = egMt;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n ${detail ? 'if (egH != 0.0) normal = egBump(-vViewPosition, normal, egH, 1.0);' : ''}`)
        .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
          if (vGlow > 0.01) { float fl = 0.92 + 0.08 * sin(uTime * 2.0 + vLP.x * 9.0 + vLP.y * 5.0); vec3 warm = mix(vec3(1.0, 0.62, 0.26), vec3(1.0, 0.80, 0.52), h21(floor(vLP.xy * 4.0) + 2.0)); totalEmissiveRadiance += warm * vGlow * uNight * 1.65 * fl; }`);
  };
  mat.customProgramCacheKey = () => `eg-city-${full && !mat.userData.lite}`;
}

export function cityMaterial(u: CityUniforms, detail = true, ghost = false): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, transparent: ghost, opacity: ghost ? 0.62 : 1 });
  patchCity(m, u, detail);
  return m;
}
