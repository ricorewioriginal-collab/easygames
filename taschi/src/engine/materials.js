// Shared materials. Environment uses Lambert (cheap, mobile friendly) with a
// world-space detail texture; characters and creatures use toon shading.
import { THREE } from './three.js';
import { detailTexture, toonGradient, photoDetail, leafAtlas, rippleTexture, groundPack } from './textures.js';

export const globalUniforms = {
  uTime: { value: 0 }, uWind: { value: 1 },
  uPush: { value: new THREE.Vector4(0, -999, 0, 1.25) },       // Spielfigur: hohes Gras weicht aus (xyz, Radius)
  uSkyTop: { value: new THREE.Color(0x7fc4ec) }, uSkyBottom: { value: new THREE.Color(0xe7f6ff) },
  uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.2) }, uSunCol: { value: new THREE.Color(0xfff2c0) },
  uNight: { value: 0 }, uClouds: { value: 0.3 }                // Stärke der wandernden Wolkenschatten
};
const cache = new Map();
function shared(key, make) { if (!cache.has(key)) { const m = make(); m.userData.shared = true; cache.set(key, m); } return cache.get(key); }

// Detail auf der Oberfläche, in Weltkoordinaten (keine UVs nötig). kind:
//  'noise'   – gemaltes Rauschen (Gebäude, Requisiten)
//  'terrain' – Fototexturen Gras / Erde / Pflaster, gewählt nach der Bodenfarbe
//  'rock'    – Felstextur, von oben und von der Seite
//  'foliage' – Rinde an braunen Stämmen, sonst Rauschen
const PHOTO = { terrain: ['grass', 'ground', 'paving'], rock: ['rock'], foliage: ['bark'] };
const DETAIL_GLSL = {
  noise: 'float dtl = texture2D(tDetail, vWorldPosD.xz * uDetailScale).r * 0.6 + texture2D(tDetail, vWorldPosD.xz * uDetailScale * 0.23 + vWorldPosD.y * 0.05).r * 0.4;\ndiffuseColor.rgb *= mix(1.0, dtl * 1.28, uDetailStrength);',
  // Gebäude: Ziegelreihen auf schrägen Dächern, Putz mit Schmutzkante an Wänden
  house: `vec3 hn = normalize(cross(dFdx(vWorldPosD), dFdy(vWorldPosD))); float hy = abs(hn.y);
float dtl = texture2D(tDetail, vec2(vWorldPosD.x + vWorldPosD.z, vWorldPosD.y) * 0.5).r * 0.55 + texture2D(tDetail, vWorldPosD.xz * 0.11 + vWorldPosD.y * 0.07).g * 0.45;
float roofW = smoothstep(0.22, 0.3, hy) * (1.0 - smoothstep(0.9, 0.96, hy)) * uRoof;
vec2 hd = normalize(hn.xz + vec2(1e-4)); float hu = dot(vWorldPosD.xz, vec2(-hd.y, hd.x)) * 2.4, hv = vWorldPosD.y / max(0.2, sqrt(1.0 - hy * hy)) * 2.9, row = floor(hv); hu += mod(row, 2.0) * 0.5;
vec2 tf = vec2(fract(hu), fract(hv)); float fadeT = 1.0 - smoothstep(18.0, 46.0, length(vWorldPosD - cameraPosition));
float tile = mix(0.72, 1.12, smoothstep(0.0, 0.35, tf.y)) * mix(0.84, 1.0, smoothstep(0.0, 0.12, min(tf.x, 1.0 - tf.x))) * (0.93 + 0.14 * fract(sin(dot(vec2(floor(hu), row), vec2(12.98, 78.2))) * 437.5));
diffuseColor.rgb *= mix(mix(0.8, 1.06, dtl), mix(0.94, tile, fadeT), roofW);
// Holz (Braun): Bretter mit Maserung; helle Wände: rauer Putz mit Wetterspuren; Sockel (Grau): Bruchstein
vec3 hc = diffuseColor.rgb; float hmx = max(hc.r, max(hc.g, hc.b)), hmn = min(hc.r, min(hc.g, hc.b)), hs = (hmx - hmn) / max(hmx, 0.05), wallW = 1.0 - smoothstep(0.3, 0.6, hy);
float brown = smoothstep(1.12, 1.4, hc.r / max(hc.g, 0.02)) * smoothstep(1.1, 1.5, hc.g / max(hc.b, 0.02)) * (1.0 - smoothstep(0.55, 0.75, hmx)); float hw = dot(vWorldPosD.xz, vec2(-hd.y, hd.x));
float grain = texture2D(tDetail, vec2(hw * 2.6, vWorldPosD.y * 0.21)).r * 0.7 + texture2D(tDetail, vec2(hw * 7.0, vWorldPosD.y * 0.5)).g * 0.3; diffuseColor.rgb *= mix(1.0, 0.62 + 0.66 * grain, brown * 0.9);
float bright = smoothstep(0.38, 0.6, hmx) * (1.0 - smoothstep(0.35, 0.6, hs)) * wallW * (1.0 - brown); float fineP = texture2D(tDetail, vec2(hw, vWorldPosD.y) * 1.9).r * 0.5 + texture2D(tDetail, vec2(hw, vWorldPosD.y) * 5.3).g * 0.5; float run = texture2D(tDetail, vec2(hw * 0.7, vWorldPosD.y * 0.06)).g;
diffuseColor.rgb *= mix(1.0, (0.88 + 0.22 * fineP) * (0.95 + 0.08 * run), bright * uRoof); 
float gray = (1.0 - smoothstep(0.12, 0.25, hs)) * (1.0 - smoothstep(0.62, 0.72, hmx)) * wallW; vec2 sq = vec2(hw * 1.7, vWorldPosD.y * 2.6); float sr = floor(sq.y); sq.x += mod(sr, 2.0) * 0.5 + sin(sr * 3.1) * 0.2; vec2 sfr = fract(sq); float joint = smoothstep(0.0, 0.07, min(min(sfr.x, 1.0 - sfr.x) * 0.8, min(sfr.y, 1.0 - sfr.y))); diffuseColor.rgb *= mix(1.0, (0.62 + 0.38 * joint) * (0.82 + 0.34 * fract(sin(dot(vec2(floor(sq.x), sr), vec2(12.98, 78.2))) * 437.5)), gray * uRoof * fadeT);`,
  terrain: `vec3 pc = diffuseColor.rgb; float pmx = max(pc.r, max(pc.g, pc.b)), pmn = min(pc.r, min(pc.g, pc.b));
float wG = smoothstep(0.0, 0.05, pc.g - max(pc.r, pc.b));
float wP = (1.0 - wG) * (1.0 - smoothstep(0.1, 0.24, (pmx - pmn) / max(pmx, 0.02))) * (1.0 - smoothstep(0.8, 0.88, pmx));   // Schnee ist kein Pflaster
float wD = max(0.0, 1.0 - wG - wP);
vec2 wq = vWorldPosD.xz;
float ph = texture2D(tPhoto0, wq * 0.42).r * wG + texture2D(tPhoto1, wq * 0.3).r * wD + texture2D(tPhoto2, wq * 0.36).r * wP;
float macro = texture2D(tDetail, wq * uDetailScale * 0.23).r;
diffuseColor.rgb *= mix(1.0, ph * 2.0, uDetailStrength * mix(0.85, 1.3, wP)) * mix(1.0, macro * 1.28, 0.35);`,
  ground2: '/*GROUND*/',
  rock: `float ra = texture2D(tPhoto0, vWorldPosD.xz * 0.35).r, rb = texture2D(tPhoto0, vec2(vWorldPosD.x + vWorldPosD.z, vWorldPosD.y) * 0.35).r;
diffuseColor.rgb *= mix(1.0, (ra * 0.5 + rb * 0.5) * 2.0, uDetailStrength * 1.6);`,
  foliage: `vec3 fc = diffuseColor.rgb;
float wB = smoothstep(1.08, 1.3, fc.r / max(fc.g, 0.02)) * smoothstep(1.1, 1.4, fc.r / max(fc.b, 0.02));
float bk = texture2D(tPhoto0, vec2((vWorldPosD.x + vWorldPosD.z) * 1.1, vWorldPosD.y * 0.5)).r;
diffuseColor.rgb *= mix(1.0, bk * 2.0, 0.75 * wB);`
};
function addDetail(shader, scale = 0.35, strength = 0.55, kind = 'noise') {
  shader.uniforms.tDetail = { value: detailTexture() };
  shader.uniforms.uDetailScale = { value: scale };
  shader.uniforms.uDetailStrength = { value: strength };
  const photos = PHOTO[kind] || [];
  photos.forEach((n, i) => { shader.uniforms['tPhoto' + i] = photoDetail(n); });
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPosD;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvec4 wpd = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwpd = instanceMatrix * wpd;\n#endif\nvWorldPosD = (modelMatrix * wpd).xyz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWorldPosD;\nuniform sampler2D tDetail;\nuniform float uDetailScale;\nuniform float uDetailStrength;' + photos.map((_, i) => '\nuniform sampler2D tPhoto' + i + ';').join(''))
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + DETAIL_GLSL[kind]);
}

// Vertex-coloured environment material (buildings, props, rocks).
export function envMaterial({ detail = true, scale = 0.6, strength = 0.35, side = THREE.FrontSide, kind = 'noise', roof = 1 } = {}) {
  return shared('env' + detail + scale + strength + side + kind + roof, () => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side });
    if (detail) m.onBeforeCompile = (s) => { addDetail(s, scale, strength, kind); s.fragmentShader = s.fragmentShader.replace(/uRoof/g, roof.toFixed(1)); };
    if (kind === 'house') m.extensions = { derivatives: true };
    m.customProgramCacheKey = () => 'env' + detail + scale + strength + kind + roof;
    return m;
  });
}

// Textured material with a map (walls, roofs, floors).
export function texturedMaterial(map, { color = 0xffffff, side = THREE.FrontSide } = {}) {
  return new THREE.MeshLambertMaterial({ map, color, side });
}

// Gelände: bemalte Grundfarbe, Maske (R Gras, G Erde/Sand, B Pflaster, A Wasserabstand),
// Fototexturen je Belag, Fels an Hängen, Wolkenschatten und ein Bodenstil je Gebiet.
const GROUND_STYLE = {
  snow: `float sp = texture2D(tDetail, wq * 2.7 + cameraPosition.xz * 0.013).r * texture2D(tDetail, wq * 1.9 - cameraPosition.xz * 0.017).r;
    glint = smoothstep(0.86, 0.98, sp) * 1.4 * (1.0 - msk.b) * (1.0 - msk.g * 0.6);
    diffuseColor.rgb *= mix(vec3(0.86, 0.93, 1.05), vec3(1.0), smoothstep(0.3, 0.75, macro));`,
  sand: `float rp = sin((wq.x * 0.8 + wq.y * 1.9) * 2.6 + sin(wq.x * 0.35) * 2.2 + macro * 9.0);
    diffuseColor.rgb *= 1.0 + rp * 0.045 * msk.g;
    float wet = 1.0 - smoothstep(0.0, 1.6, wdist); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.74, 0.76), wet * msk.g);`,
  redrock: `float band = sin(vWorldPosD.y * 3.2 + macro * 5.0) * 0.5 + 0.5;
    diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.8, 0.62, 0.54), vec3(1.12, 0.98, 0.84), band), slopeW * 0.85 + 0.12);`,
  dry: `float ck = crack(wq * 0.55); diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.07, ck + (1.0 - msk.g) * 0.05));`,
  lava: `float ck = crack(wq * 0.32); float vein = (1.0 - smoothstep(0.0, 0.055, ck)) * smoothstep(0.5, 0.68, macro) * (1.0 - msk.b) * (1.0 - msk.g * 0.85);
    diffuseColor.rgb *= mix(1.0, 0.5, vein); glow = vec3(2.6, 0.72, 0.12) * vein * (0.75 + 0.25 * sin(uTime * 1.7 + wq.x * 0.3));`,
  mud: `float pd = smoothstep(0.6, 0.68, texture2D(tDetail, wq * 0.017).g * 0.6 + texture2D(tDetail, wq * 0.043 + 0.4).g * 0.4) * (1.0 - msk.b) * (1.0 - slopeW);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.6, 0.6) + uSkyBottom * 0.1, pd * 0.85);`,
  moss: `float ms = smoothstep(0.45, 0.7, texture2D(tDetail, wq * 0.05).g); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.78, 1.08, 0.62), ms * msk.r * 0.7);`,
  crystal: `float sp = texture2D(tDetail, wq * 2.1 + cameraPosition.xz * 0.02).r * texture2D(tDetail, wq * 1.4 - cameraPosition.xz * 0.014).r;
    glint = smoothstep(0.88, 0.99, sp) * 1.6 * (1.0 - msk.b * 0.7); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.88, 1.2), smoothstep(0.55, 0.8, macro) * 0.7);`,
  field: `float st = sin((wq.x + wq.y * 0.35) * 1.6) * 0.5 + 0.5; diffuseColor.rgb *= 1.0 + (st - 0.5) * 0.12 * msk.r * smoothstep(0.45, 0.6, texture2D(tDetail, wq * 0.012).g);`,
  heath: `float hs = smoothstep(0.52, 0.72, texture2D(tDetail, wq * 0.036).g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.47, 0.6), hs * msk.r * 0.42);`,
  meadow: ''
};
// lite (Stufe „Leistung“): ohne Hangfels, Wolkenschatten und Bodenstil-Rechnung
export function terrainMaterial(paint, mask, style = 'meadow', lite = false) {
  if (lite && !['lava', 'snow'].includes(style)) style = 'meadow';
  const m = new THREE.MeshLambertMaterial({ map: paint });
  const body = GROUND_STYLE[style] ?? '';
  m.onBeforeCompile = (s) => {
    addDetail(s, 0.45, 0.62, 'ground2');
    Object.assign(s.uniforms, { tMask: { value: mask }, tPack: groundPack(), uTime: globalUniforms.uTime, uClouds: globalUniforms.uClouds, uSkyBottom: globalUniforms.uSkyBottom });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNorD;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNorD = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vNorD; uniform sampler2D tMask; uniform sampler2D tPack; uniform float uTime; uniform float uClouds; uniform vec3 uSkyBottom;
        vec2 ch(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
        float crack(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 r = g + ch(i + g) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
          return sqrt(b) - sqrt(a); }
        vec3 glow = vec3(0.0); float glint = 0.0;`)
      .replace(DETAIL_GLSL.ground2, `vec2 wq = vWorldPosD.xz; vec4 msk = texture2D(tMask, wq / 260.0 + 0.5); float wdist = msk.a * 12.0 - 4.0;
        float slopeW = smoothstep(0.24, 0.5, 1.0 - normalize(vNorD).y);
        float macro = texture2D(tDetail, wq * 0.021).g, fine = texture2D(tDetail, wq * uDetailScale * 0.23).r;
        float ph = dot(texture2D(tPack, wq * 0.36).rgb, msk.rgb);
        ${lite ? '' : `vec3 bw = abs(vNorD); float rk = texture2D(tPack, (bw.x > bw.z ? vWorldPosD.zy : vWorldPosD.xy) * 0.16).a;
        ph = mix(ph, rk, slopeW * (1.0 - msk.b));`}
        diffuseColor.rgb *= mix(1.0, ph * 2.0, uDetailStrength * (0.85 + 0.45 * msk.b + 0.5 * slopeW)) * mix(1.0, fine * 1.28, 0.3) * (0.86 + macro * 0.28);
        ${body}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += glow;')
      .replace('#include <lightmap_fragment>', lite ? '#include <lightmap_fragment>' : `#include <lightmap_fragment>
        float cs = texture2D(tDetail, wq * 0.0031 + uTime * vec2(0.0016, 0.0009)).g ;
        reflectedLight.directDiffuse *= 1.0 - smoothstep(0.48, 0.66, cs) * uClouds;`)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb += glint * max(vec3(0.15), reflectedLight.directDiffuse);\n#include <tonemapping_fragment>');
  };
  m.customProgramCacheKey = () => 'terrain4' + style + lite;
  return m;
}

// Wind für Pflanzen (höhenabhängig), Blätter flattern zusätzlich einzeln.
const SWAY = (k) => `vec3 basePos = vec3(0.0);
  #ifdef USE_INSTANCING
  basePos = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
  #endif
  float swh = max(0.0, transformed.y), swp = basePos.x * 0.37 + basePos.z * 0.29;
  float sw = sin(uTime * 1.7 + swp) * 0.5 + sin(uTime * 3.1 + swp * 1.7) * 0.18;
  transformed.x += sw * min(swh * swh, 40.0) * 0.012 * ${k.toFixed(2)} * uWind;
  transformed.z += cos(uTime * 1.3 + swp) * min(swh * swh, 40.0) * 0.008 * ${k.toFixed(2)} * uWind;
  #ifdef USE_UV
  if (uv.x + uv.y > 0.0) transformed += vec3(sin(uTime * 3.7 + position.x * 5.0 + swp), sin(uTime * 4.3 + position.z * 6.0), cos(uTime * 3.3 + position.y * 5.0)) * 0.022 * ${k.toFixed(2)} * uWind;
  #endif`;
// Blattatlas: R = Helligkeit, G = Deckung. Pflanzenteile ohne UV zeigen auf die weiße Ecke.
const LEAF_MAP = '#ifdef USE_MAP\n vec4 lf = texture2D(map, vUv); if (lf.g < 0.42) discard; diffuseColor.rgb *= 0.35 + lf.r * 0.95;\n#endif';
export function foliageMaterial({ sway = 1, detail = true } = {}) {
  return shared('foliage' + sway + detail, () => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: leafAtlas() });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = globalUniforms.uTime; s.uniforms.uWind = globalUniforms.uWind;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY(sway));
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', LEAF_MAP)
        // Blätter von beiden Seiten gleich beleuchten (die Normalen zeigen aus der Krone heraus)
        .replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront');
      if (detail) {
        addDetail(s, 0.9, 0.3, 'foliage');
        // Laub zwischen Kamera und Spielfigur löst sich in ein feines Raster auf, damit man sich immer sieht
        s.uniforms.uPush = globalUniforms.uPush;
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uPush;').replace('#include <map_fragment>', '#include <map_fragment>').replace('void main() {', `void main() {
          { vec3 pa = vWorldPosD - cameraPosition, ab = uPush.xyz + vec3(0.0, 1.0, 0.0) - cameraPosition; float L2 = dot(ab, ab), t = clamp(dot(pa, ab) / L2, 0.0, 1.0), rd = length(pa - ab * t);
            float k = (1.0 - smoothstep(0.9, 2.1, rd)) * step(0.01, t) * (1.0 - smoothstep(0.86, 0.95, t)) * step(L2, 900.0);
            vec2 dp = mod(gl_FragCoord.xy, 4.0); float th = fract(dot(floor(dp), vec2(0.25, 0.5625)) + 0.09); if (k * 0.88 > th) discard; }`);
      }
    };
    m.customProgramCacheKey = () => 'foliage5' + sway + detail;
    return m;
  });
}
// Schattenbild der Blätter: gleiche Ausstanzung und gleicher Wind wie im Hauptbild
export function foliageDepthMaterial(sway = 1) {
  return shared('foliageDepth' + sway, () => {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafAtlas(), side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = globalUniforms.uTime; s.uniforms.uWind = globalUniforms.uWind;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + SWAY(sway));
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n if (texture2D(map, vUv).g < 0.42) discard;\n#endif');
    };
    m.customProgramCacheKey = () => 'foliageDepth' + sway;
    return m;
  });
}

// Hohes Gras und Grasteppich: Wind mit sichtbaren Böen, Halme weichen der Figur aus.
// carpet: Halme des Grasteppichs werden beidseitig wie der Boden beleuchtet.
export function grassMaterial({ carpet = false } = {}) {
  return shared('grass' + carpet, () => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: leafAtlas() });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTime: globalUniforms.uTime, uWind: globalUniforms.uWind, uPush: globalUniforms.uPush, uClouds: globalUniforms.uClouds });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;\nuniform vec4 uPush;\nvarying float vGust;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 bp = vec3(0.0);
          #ifdef USE_INSTANCING
          bp = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          #endif
          float hh = max(0.0, transformed.y), p2 = bp.x * 0.5 + bp.z * 0.43;
          float gust = sin(uTime * 1.1 + bp.x * 0.11 + bp.z * 0.07) * 0.5 + 0.5; gust *= gust; vGust = gust * min(1.0, hh * ${carpet ? '3.0' : '1.1'});
          vec2 bend = vec2(sin(uTime * 2.3 + p2) * 0.12 + gust * 0.2, cos(uTime * 1.9 + p2 * 1.3) * 0.09) * uWind;
          vec2 away = bp.xz - uPush.xz; float pd = length(away);
          float push = (1.0 - smoothstep(0.25, uPush.w, pd)) * step(abs(bp.y - uPush.y), 2.5);
          bend += away / max(pd, 0.05) * push * ${carpet ? '0.5' : '0.95'};
          #ifdef USE_INSTANCING
          // Versatz in Weltrichtung: Drehung des Büschels herausrechnen
          mat2 gr = mat2(instanceMatrix[0][0], instanceMatrix[0][2], instanceMatrix[2][0], instanceMatrix[2][2]); float gs = max(0.01, length(gr[0]));
          bend = vec2(dot(gr[0], bend), dot(gr[1], bend)) / gs;
          #endif
          transformed.xz += bend * hh; transformed.y -= push * hh * ${carpet ? '0.2' : '0.42'};`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGust;')
        .replace('#include <map_fragment>', LEAF_MAP + '\ndiffuseColor.rgb *= 1.0 + vGust * 0.16;')
        .replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront');
    };
    m.customProgramCacheKey = () => 'grass3' + carpet;
    return m;
  });
}

export function toonMaterial(color, { emissive = 0x000000, transparent = false, opacity = 1 } = {}) {
  const key = 'toon' + color + '_' + emissive + transparent + opacity;
  return shared(key, () => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), emissive, transparent, opacity }));
}
export function toonVertexMaterial() {
  return shared('toonV', () => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }));
}
// Umriss: Hülle entlang der Normalen, auf jede Entfernung gleich fein, in einem
// dunklen Ton der eigenen Farbe statt hartem Schwarz.
const OUTLINE_VERT = `#include <begin_vertex>
  float olS = max(0.001, length(modelMatrix[0].xyz)), olD = -(modelViewMatrix * vec4(position, 1.0)).z;
  transformed += normalize(normal) * clamp(olD * 0.0019, 0.006, 0.03) / olS;`;
export function outlineMaterial() {
  return shared('outline2', () => {
    const m = new THREE.MeshBasicMaterial({ color: 0x4a3f55, vertexColors: true, side: THREE.BackSide });
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', OUTLINE_VERT); };
    m.customProgramCacheKey = () => 'outline2';
    return m;
  });
}

// Wasser: gekräuselte Oberfläche, Himmel und Sonne spiegeln sich, Tiefe färbt,
// am Ufer läuft Schaum. mask = Geländemaske (Alpha: Abstand zum Ufer), ohne Maske für Brunnen.
export function waterMaterial(color, { opacity = 0.82, deep = null, mask = null, ice = false } = {}) {
  const m = new THREE.MeshPhongMaterial({ color, shininess: 60, specular: 0x000000, transparent: true, opacity, depthWrite: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: globalUniforms.uTime, uSkyTop: globalUniforms.uSkyTop, uSkyBottom: globalUniforms.uSkyBottom, uSunDir: globalUniforms.uSunDir, uSunCol: globalUniforms.uSunCol,
      uDeep: { value: new THREE.Color(deep ?? new THREE.Color(color).multiplyScalar(0.42)) }, tRip: { value: rippleTexture() }, tMask: { value: mask } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vWp;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wq = modelMatrix * vec4(transformed, 1.0);
        ${ice ? '' : 'transformed.y += 0.0;'}
        vWp = wq.xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform vec3 uDeep; uniform vec3 uSkyTop; uniform vec3 uSkyBottom; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform sampler2D tRip; ${mask ? 'uniform sampler2D tMask;' : ''} varying vec3 vWp;
        vec3 wN = vec3(0.0, 1.0, 0.0); float foam = 0.0, shallow = 0.5;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q = vWp.xz; float far = clamp(length(vWp - cameraPosition) / 90.0, 0.0, 1.0);
        ${ice ? `vec2 rn = texture2D(tRip, q * 0.03).rg - 0.5; wN = normalize(vec3(rn.x * 0.12, 1.0, rn.y * 0.12));
        float cr = abs(texture2D(tRip, q * 0.045).b - 0.5) , cr2 = abs(texture2D(tRip, q * 0.11 + 0.37).b - 0.5);
        float line = (1.0 - smoothstep(0.0, 0.018, cr)) * 0.8 + (1.0 - smoothstep(0.0, 0.012, cr2)) * 0.4;
        diffuseColor.rgb = mix(diffuseColor.rgb * 0.86, vec3(1.0), line * 0.55);`
        : `vec2 r1 = texture2D(tRip, q * 0.085 + uTime * vec2(0.018, 0.011)).rg - 0.5, r2 = texture2D(tRip, q * 0.19 - uTime * vec2(0.021, 0.026)).rg - 0.5, r3 = texture2D(tRip, q * 0.031 + uTime * vec2(-0.006, 0.009)).rg - 0.5;
        vec2 rn = (r1 * 0.8 + r2 * 0.55 + r3 * 0.9) * mix(1.0, 0.35, far); wN = normalize(vec3(rn.x, 1.7, rn.y));
        ${mask ? `vec2 muv = q / 260.0 + 0.5; float inside = step(abs(muv.x - 0.5), 0.5) * step(abs(muv.y - 0.5), 0.5);
        float wd = mix(-4.0, texture2D(tMask, muv).a * 12.0 - 4.0, inside);
        shallow = smoothstep(-3.6, 0.2, wd);
        float fw = texture2D(tRip, q * 0.12 + rn * 0.05 + uTime * 0.01).b, ln = sin(wd * 3.4 + uTime * 1.5 + fw * 5.0) * 0.5 + 0.5;
        foam = smoothstep(0.62, 0.9, ln * 0.55 + fw * 0.6) * smoothstep(-2.6, -0.4, wd) + smoothstep(-0.55, 0.15, wd + (fw - 0.5) * 0.9);`
        : 'shallow = 0.6;'}
        foam = clamp(foam, 0.0, 1.0) * 0.85;
        diffuseColor.rgb = mix(uDeep, diffuseColor.rgb * 1.12, 0.22 + shallow * 0.78);
        diffuseColor.rgb += smoothstep(0.55, 0.8, texture2D(tRip, q * 0.16 + rn * 0.12 + uTime * vec2(0.012, -0.01)).b) * 0.1 * shallow;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 1.0), foam);`}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(wN, 0.0)).xyz);')
      .replace('#include <tonemapping_fragment>', `{
        vec3 V = normalize(cameraPosition - vWp), R = reflect(-V, wN); R.y = abs(R.y);
        float fr = 0.03 + 0.97 * pow(1.0 - max(dot(V, wN), 0.0), ${ice ? '4.0' : '5.0'});
        vec3 sky = mix(uSkyBottom, uSkyTop, pow(clamp(R.y * 1.4 + 0.1, 0.0, 1.0), 0.8));
        float sun = pow(max(dot(R, normalize(uSunDir)), 0.0), ${ice ? '260.0' : '420.0'});
        float k = clamp(fr * ${ice ? '0.7' : '0.85'}, 0.0, 0.8) * (1.0 - foam);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, sky, k) + uSunCol * sun * ${ice ? '1.6' : '2.6'} * (1.0 - foam);
        gl_FragColor.a = clamp(mix(gl_FragColor.a * mix(1.0, 0.72, shallow), 1.0, max(k, foam)), 0.0, 1.0);
      }
      #include <tonemapping_fragment>`);
  };
  m.customProgramCacheKey = () => 'water3' + (mask ? 'm' : '') + (ice ? 'i' : '');
  return m;
}
export const iceMaterial = (mask) => waterMaterial(0xcfeaf6, { opacity: 0.94, mask, ice: true });
// Lava: langsam fließende Glut unter dunkler Kruste, leuchtet in den Lichtschein
export function lavaMaterial() {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = globalUniforms.uTime; s.uniforms.tRip = { value: rippleTexture() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D tRip; varying vec3 vWp;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q = vWp.xz; vec2 w = texture2D(tRip, q * 0.05 + uTime * 0.004).rg - 0.5;
        float a = texture2D(tRip, q * 0.07 + w * 0.12 + uTime * vec2(0.006, 0.012)).b, b = texture2D(tRip, q * 0.17 - w * 0.1 + uTime * vec2(-0.008, 0.01)).b;
        float h = smoothstep(0.36, 0.62, a * 0.65 + b * 0.35);
        diffuseColor.rgb = mix(vec3(0.16, 0.05, 0.04), mix(vec3(1.7, 0.32, 0.05), vec3(2.6, 1.45, 0.35), smoothstep(0.5, 0.95, h)), smoothstep(0.05, 0.5, h)) * (0.92 + 0.08 * sin(uTime * 1.3));`);
  };
  m.customProgramCacheKey = () => 'lava2';
  return m;
}

export function glowMaterial(color, opacity = 0.8) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
}

export function disposeSharedMaterials() { for (const m of cache.values()) m.dispose(); cache.clear(); }

// Moderner Konsolen-Look für Taschis und Figuren: weicher Licht-Schatten-Übergang
// mit warmem Saum, Randlicht aus der Himmelsfarbe, seidiger Glanz und feine Haut-/Fellstruktur.
let softGradient = null;
export function softToonGradient() {
  if (softGradient) return softGradient;
  const n = 64, data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1), t = Math.max(0, Math.min(1, (x - 0.38) / 0.3)), k = t * t * (3 - 2 * t);   // Kern des Übergangs um die Schattenkante
    const lit = 0.46 + 0.5 * k + 0.04 * x, warm = Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 0.34) / 0.34))) * 0.07;
    data[i * 4] = Math.min(255, (lit + warm) * 255); data[i * 4 + 1] = Math.min(255, (lit - 0.008) * 255); data[i * 4 + 2] = Math.min(255, (lit + 0.02 * (1 - k)) * 255); data[i * 4 + 3] = 255;
  }
  softGradient = new THREE.DataTexture(data, n, 1, THREE.RGBAFormat);
  softGradient.magFilter = softGradient.minFilter = THREE.LinearFilter; softGradient.generateMipmaps = false; softGradient.needsUpdate = true;
  softGradient.userData = { shared: true };
  return softGradient;
}
// skin: feine Oberflächenstruktur ('fur' Fell, 'scale' Schuppen, 'stone' rau) in Modellkoordinaten
export function modernToon(m, { rim = 0.26, sheen = 0.14, skin = '' } = {}) {
  m.gradientMap = softToonGradient();
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r);
    sh.uniforms.uSkyRim = globalUniforms.uSkyBottom; sh.uniforms.uNightR = globalUniforms.uNight;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSkyRim; uniform float uNightR;' + (skin ? '\nvarying vec3 vSkin; uniform sampler2D tSkin;' : ''));
    if (skin) {
      sh.uniforms.tSkin = { value: detailTexture() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSkin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = position;');
      const S = { fur: 'float sk = texture2D(tSkin, vec2(atan(vSkin.z, vSkin.x) * 1.3, vSkin.y * 0.42)).r * 0.6 + texture2D(tSkin, vSkin.xy * 0.8 + vSkin.z).r * 0.4; diffuseColor.rgb *= 0.78 + sk * 0.3;',
        scale: 'vec2 sp = vec2(atan(vSkin.z, vSkin.x) * 5.0, vSkin.y * 9.0); sp.x += mod(floor(sp.y), 2.0) * 0.5; vec2 sf = fract(sp) - vec2(0.5, 0.0); float sk = smoothstep(0.62, 0.5, length(sf)); diffuseColor.rgb *= 0.93 + sk * 0.09;',
        stone: 'float sk = texture2D(tSkin, vSkin.xy * 0.55 + vSkin.z * 0.3).r * 0.5 + texture2D(tSkin, vSkin.zy * 1.7).r * 0.5; diffuseColor.rgb *= 0.62 + sk * 0.52;' }[skin] || '';
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + S);
    }
    sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', `{
      vec3 mvN = normalize(normal), mvV = normalize(vViewPosition);
      float mRim = 1.0 - clamp(dot(mvN, mvV), 0.0, 1.0);
      float up = clamp(mvN.y * 0.6 + 0.55, 0.0, 1.0);
      gl_FragColor.rgb += (uSkyRim * 0.6 + vec3(0.4, 0.38, 0.34) * (1.0 - uNightR * 0.6)) * smoothstep(0.5, 1.0, mRim) * up * ${rim.toFixed(3)};
      float mSpec = pow(max(dot(mvN, normalize(normalize(vec3(0.35, 0.75, 0.55)) + mvV)), 0.0), 36.0);
      gl_FragColor.rgb += vec3(1.0, 0.98, 0.94) * mSpec * ${sheen.toFixed(3)} * (1.0 - uNightR * 0.5);
    }
    #include <tonemapping_fragment>`);
  };
  m.customProgramCacheKey = () => 'modernToon4' + rim + sheen + skin + (m.skinning ? 's' : '') + (m.vertexColors ? 'v' : '');
  return m;
}
export function characterMaterial() {
  return shared('charModern', () => modernToon(new THREE.MeshToonMaterial({ vertexColors: true }), { rim: 0.2, sheen: 0.07 }));
}
// Einfarbiger Boden mit denselben Fototexturen wie das Gelände (z. B. Kampfplatz)
export function groundMaterial(color) {
  const m = new THREE.MeshLambertMaterial({ color });
  m.onBeforeCompile = (s) => addDetail(s, 0.45, 0.62, 'terrain');
  m.customProgramCacheKey = () => 'terrain';
  return m;
}
