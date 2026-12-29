// Taschis als glaubwürdige Tiere: durchgehende Körper (sdf.js) mit Fell in Schichten, Federn, Schuppen,
// Fels oder feuchter Haut, dazu echte Augen, Ohrmuscheln, Schwingen und Flossen. Die Bewegungen kommen
// weiter aus creatures.js › Creature: die Drehpunkte (Beine, Kopf, Schweif …) sind hier Knochen im Netz.
import { THREE } from './three.js';
import { Body } from './sdf.js';
import { lodGeometry } from './lod.js';
import { globalUniforms } from './materials.js';
import { createRng } from '../core/rng.js';
import { TYPES } from '../data/types.js';

const C = (c) => new THREE.Color(c), arr = (c) => { const o = C(c); return [o.r, o.g, o.b]; };
const mix = (a, b, t) => C(a).lerp(C(b), t).getHex(), shade = (c, f) => C(c).multiplyScalar(f).getHex();
const hsl = (c) => { const h = {}; C(c).getHSL(h); return h; };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let quality = 'high';
export function setCreatureQuality(q) { quality = q; }
const SHELLS = { high: 18, medium: 10, low: 0 };

// ------------------------------------------------------------------ Texturen
let furTex = null, featherTex = null;
function strands() {
  if (furTex) return furTex;
  const n = 256, d = new Uint8Array(n * n * 4), r = createRng('strands'), H = new Float32Array(n * n);
  for (let i = 0; i < 7200; i++) { const x = r.next() * n, y = r.next() * n, h = 0.25 + 0.75 * Math.pow(r.next(), 0.7), R = 1.5 + r.next() * 0.9; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const px = ((Math.floor(x) + u) % n + n) % n, py = ((Math.floor(y) + v) % n + n) % n, q = Math.hypot(Math.floor(x) + u - x + 0.5, Math.floor(y) + v - y + 0.5) / R; if (q < 1) H[py * n + px] = Math.max(H[py * n + px], h * (1 - q * q)); } }
  const soft = (x, y, f) => { let s = 0, a = 1, w = 0; for (let o = 0; o < 4; o++) { const k = f * 2 ** o, X = x / n * k, Y = y / n * k, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, h = (a, b) => { const q = Math.sin(((a % k + k) % k) * 127.1 + ((b % k + k) % k) * 311.7 + o) * 43758.5; return q - Math.floor(q); }, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); s += a * lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); w += a; a *= 0.5; } return s / w; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = H[y * n + x] * 255; d[i + 1] = soft(x, y, 4) * 255; d[i + 2] = soft(x, y, 16) * 255; d[i + 3] = 255; }
  furTex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); furTex.wrapS = furTex.wrapT = THREE.RepeatWrapping; furTex.magFilter = THREE.LinearFilter; furTex.minFilter = THREE.LinearMipmapLinearFilter; furTex.generateMipmaps = true; furTex.anisotropy = 4; furTex.needsUpdate = true;
  return furTex;
}
function feather() {
  if (featherTex) return featherTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'), r = createRng('feather');
  g.beginPath(); g.moveTo(64, 508); g.bezierCurveTo(8, 440, 6, 120, 58, 8); g.quadraticCurveTo(66, 0, 74, 10); g.bezierCurveTo(118, 130, 118, 430, 66, 508); g.closePath(); g.clip();
  const l = g.createLinearGradient(0, 0, 128, 0); l.addColorStop(0, '#ffffff'); l.addColorStop(0.48, '#d8d8d8'); l.addColorStop(0.55, '#f0f0f0'); l.addColorStop(1, '#bcbcbc'); g.fillStyle = l; g.fillRect(0, 0, 128, 512);
  for (let y = -40; y < 520; y += 2.4) { for (const s of [-1, 1]) { g.strokeStyle = r.next() < 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.24)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(64, y + 34); g.quadraticCurveTo(64 + s * 30, y + 14, 64 + s * 62, y - 14 + r.next() * 3); g.stroke(); } }
  g.strokeStyle = '#f0ece2'; g.lineWidth = 4; g.beginPath(); g.moveTo(66, 512); g.quadraticCurveTo(60, 260, 65, 8); g.stroke();
  featherTex = new THREE.CanvasTexture(c); featherTex.anisotropy = 4; return featherTex;
}

// ------------------------------------------------------------------ Haut, Fell, Schuppen
const TRI = `tw = pow(abs(normalize(vRN)), vec3(6.0)); tw /= (tw.x + tw.y + tw.z);`;
const SURF = {
  fur: '', wool: '', plume: '',
  scale: `{ vec2 sp = tw.x > tw.y ? (tw.x > tw.z ? vRest.zy : vRest.xy) : (tw.y > tw.z ? vRest.xz : vRest.xy); sp *= uScl; sp.y += 0.0; float row = floor(sp.y); sp.x += mod(row, 2.0) * 0.5; vec2 f = vec2(fract(sp.x) - 0.5, fract(sp.y)); float a = length(vec2(f.x * 1.15, f.y * 0.95)); float e = smoothstep(0.62, 0.46, a); float idn = fract(sin(dot(vec2(floor(sp.x), row), vec2(12.98, 78.2))) * 437.5);
    float vis = 1.0 - smoothstep(6.0, 16.0, vDist); diffuseColor.rgb *= mix(1.0, (0.62 + 0.5 * e) * (0.92 + 0.16 * idn) * (0.86 + 0.24 * f.y), vis * vHard); bumpN = vec2(f.x * 1.1, f.y - 0.45) * e * 0.55 * vis * vHard; }`,
  rock: `{ float a = n3.y, b = tri(tSt, vRest * 2.6).z; float cr = smoothstep(0.03, 0.0, abs(tri(tSt, vRest * 0.9).y - 0.5)); diffuseColor.rgb *= (0.72 + a * 0.6 + b * 0.5) * (1.0 - cr * 0.5); float moss = smoothstep(0.45, 0.75, vRN.y * 0.6 + a * 0.6) * uMoss; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.36, 0.14) * (0.6 + b), moss * 0.8); totalGlow += uGlow * cr * 1.6; }`,
  skin: `{ float a = n3.y, b = tri(tSt, vRest * 3.4).z; diffuseColor.rgb *= 0.84 + a * 0.22 + b * 0.12; }`,
  slime: `{ float a = tri(tSt, vRest * 0.5 + vec3(0.0, -uTime * 0.02, 0.0)).y; diffuseColor.rgb *= 0.72 + a * 0.55; }`,
  spirit: `{ float a = tri(tSt, vRest * 0.6 + vec3(0.0, -uTime * 0.05, 0.0)).y; diffuseColor.rgb *= 0.7 + a * 0.7; totalGlow += diffuseColor.rgb * a * 0.35; }`
};
function skinMaterial(surf, { shell = false, glow = [0, 0, 0], moss = 0, lite = false, scl = 26 } = {}) {
  const o = { vertexColors: true, skinning: true }, rough = { fur: 0.95, wool: 1, plume: 0.85, scale: 0.42, rock: 0.92, skin: 0.5, slime: 0.24, spirit: 0.6 }[surf];
  const m = lite ? new THREE.MeshPhongMaterial({ ...o, shininess: rough < 0.6 ? 26 : 2, specular: rough < 0.6 ? 0x2a2a2a : 0x000000 }) : new THREE.MeshStandardMaterial({ ...o, roughness: rough, metalness: 0 });
  const clear = surf === 'slime' || surf === 'spirit'; if (clear) { m.transparent = true; m.opacity = surf === 'slime' ? 0.86 : 0.8; }
  const furry = surf === 'fur' || surf === 'wool' || surf === 'plume';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tSt: { value: strands() }, uTime: globalUniforms.uTime, uWind: globalUniforms.uWind, uSkyRim: globalUniforms.uSkyBottom, uNightR: globalUniforms.uNight, uGlow: { value: new THREE.Vector3(...glow) }, uMoss: { value: moss }, uScl: { value: scl } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aFur; varying vec3 vRest; varying vec3 vRN; varying float vFur; varying float vHard; varying float vDist; ${shell ? 'attribute float aShell; varying float vShell; uniform float uTime; uniform float uWind;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vRest = position; vRN = normal; vFur = aFur; vHard = clamp(aFur * 20.0, 0.0, 1.0);
      ${shell ? `vShell = aShell; vec3 fd = normalize(normal + vec3(0.0, -0.42, -0.5) * (0.35 + aShell));
      fd.x += sin(uTime * 2.1 + position.z * 9.0 + position.y * 5.0) * 0.07 * uWind * aShell; transformed += fd * aFur * aShell;` : ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDist = -mvPosition.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest; varying vec3 vRN; varying float vFur; varying float vHard; varying float vDist; uniform sampler2D tSt; uniform float uTime; uniform vec3 uSkyRim; uniform float uNightR; uniform vec3 uGlow; uniform float uMoss; uniform float uScl; ${shell ? 'varying float vShell;' : ''}
      vec3 tw; vec3 totalGlow = vec3(0.0); vec2 bumpN = vec2(0.0);
      vec3 tri(sampler2D t, vec3 p) { return texture2D(t, p.zy).rgb * tw.x + texture2D(t, p.xz).rgb * tw.y + texture2D(t, p.xy).rgb * tw.z; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${TRI} vec3 n3 = tri(tSt, vRest * 0.8);
      ${furry ? `float st = tri(tSt, vRest * ${surf === 'wool' ? '1.0' : surf === 'plume' ? '1.15' : '1.6'}).r;
        ${shell ? `if (vFur < 0.004) discard; float lod = smoothstep(5.0, 13.0, vDist); if (mix(st, 0.62, lod * 0.55) < vShell * ${surf === 'wool' ? '0.8' : '0.96'} + 0.02) discard;
        diffuseColor.rgb *= mix(0.62, 1.12, vShell) * (0.86 + 0.22 * st);` : `diffuseColor.rgb *= mix(1.0, 0.55 + 0.6 * st, vHard * 0.8);`}
        diffuseColor.rgb *= 0.82 + n3.y * 0.36;` : ''}
      ${SURF[surf] || ''}`);
    if (!lite) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(bumpN, 0.0));');
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += totalGlow;')
      .replace('#include <tonemapping_fragment>', `{ vec3 pn = normalize(normal), pv = normalize(vViewPosition); float r = 1.0 - clamp(dot(pn, pv), 0.0, 1.0);
        gl_FragColor.rgb += (uSkyRim * 0.7 + diffuseColor.rgb * 0.6) * pow(r, ${furry ? '2.2' : '3.2'}) * clamp(pn.y * 0.5 + 0.55, 0.0, 1.0) * ${furry ? '0.26' : '0.34'} * (1.0 - uNightR * 0.5);
        ${surf === 'slime' ? 'gl_FragColor.a = mix(0.7, 0.98, r); gl_FragColor.rgb += diffuseColor.rgb * (0.18 + 0.3 * r);' : ''}
        ${surf === 'spirit' ? 'gl_FragColor.a = clamp(0.35 + 0.65 * pow(r, 1.4) + 0.25 * vHard, 0.0, 0.96); gl_FragColor.rgb += diffuseColor.rgb * (0.25 + 0.5 * r);' : ''} }
        #include <tonemapping_fragment>`);
  };
  m.customProgramCacheKey = () => 'organisch1' + surf + shell + lite;
  return m;
}
// Hörner, Schnäbel, Krallen, Nase, Kristalle: feste Teile mit Eckpunktfarben
function hardMaterial(lite, glow = 0) { const m = lite ? new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, skinning: true, roughness: 0.32, metalness: 0 }); m.userData.g = glow; return m; }
function thinMaterial(kind, lite) { // Federn, Flughaut, Flossen, Blätter, Insektenflügel
  const o = { vertexColors: true, skinning: true, side: THREE.DoubleSide }; if (kind === 'feather') { o.map = feather(); o.alphaTest = 0.4; }
  const m = lite || kind === 'feather' ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial({ ...o, roughness: kind === 'leaf' ? 0.7 : 0.4, metalness: 0 });
  if (kind === 'glass') { m.transparent = true; m.opacity = 0.42; m.depthWrite = false; } if (kind === 'fin') { m.transparent = true; m.opacity = 0.93; }
  m.onBeforeCompile = (s) => {
    s.uniforms.uSkyRim = globalUniforms.uSkyBottom;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aUv; varying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = aUv;');
    const P = { fin: 'float ray = abs(fract(vQ.x) - 0.5) * 2.0; diffuseColor.rgb *= 0.7 + 0.45 * smoothstep(0.1, 0.5, 1.0 - ray) + 0.12 * sin(vQ.y * 40.0) * ray; diffuseColor.a *= mix(1.0, 0.72, vQ.y);', bat: 'float ray = abs(fract(vQ.x) - 0.5) * 2.0; diffuseColor.rgb *= 0.78 + 0.3 * vQ.y + 0.35 * smoothstep(0.82, 1.0, ray) - 0.12 * sin(vQ.y * 23.0 + vQ.x * 5.0) * 0.5;',
      glass: 'float v1 = smoothstep(0.86, 1.0, abs(sin(vQ.x * 9.0 + sin(vQ.y * 6.0)))) + smoothstep(0.93, 1.0, abs(sin(vQ.y * 17.0 + vQ.x * 3.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.1, 0.08), min(1.0, v1) * 0.75); diffuseColor.a = 0.34 + 0.5 * min(1.0, v1);',
      leaf: 'float mid = abs(vQ.x - 0.5) * 2.0; diffuseColor.rgb *= 0.78 + 0.25 * vQ.y + 0.3 * smoothstep(0.1, 0.0, mid) - 0.16 * smoothstep(0.75, 1.0, abs(sin((vQ.y * 9.0 - mid * 2.2) * 3.14159)));' }[kind] || '';
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; uniform vec3 uSkyRim;').replace('#include <color_fragment>', '#include <color_fragment>\n' + P)
      .replace('( gl_FrontFacing ) ? vLightFront : vLightBack', kind === 'feather' ? 'mix(vLightFront, vLightBack, 0.35)' : '( gl_FrontFacing ) ? vLightFront : vLightBack')
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb += diffuseColor.rgb * uSkyRim * ' + (kind === 'fin' || kind === 'bat' ? '0.16' : '0.07') + ';\n#include <tonemapping_fragment>');
  };
  m.customProgramCacheKey = () => 'duenn1' + kind + lite; return m;
}
// Augapfel: Iris mit Fasern, runde oder geschlitzte Pupille, Glanzpunkte und Lid
function eyeMaterial(iris, lid, { slit = 0, tilt = 0, open = 1, glow = 0, sclera = 0x4a382c } = {}) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff }), U = { uIris: { value: C(iris) }, uLid: { value: C(lid) }, uScl: { value: C(sclera) }, uSlit: { value: slit }, uTilt: { value: tilt }, uOpen: { value: open }, uBlink: { value: 0 }, uGlow: { value: glow }, uLight: globalUniforms.uSkyBottom, uNightR: globalUniforms.uNight };
  m.userData.U = U; m.userData.open = open;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSide; varying vec3 vE; varying float vSide; varying vec3 vVn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE = normal; vSide = aSide; vVn = normalize(normalMatrix * mat3(1.0) * normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vE; varying float vSide; varying vec3 vVn; uniform vec3 uIris, uLid, uScl, uLight; uniform float uSlit, uTilt, uOpen, uBlink, uGlow, uNightR;')
      .replace('#include <color_fragment>', `vec3 e = normalize(vE); vec2 q = e.xy / max(0.25, 0.5 + 0.5 * e.z); float r = length(q), a = atan(q.y, q.x); float back = step(e.z, 0.0);
        float fib = 0.5 + 0.5 * sin(a * 34.0 + sin(a * 11.0) * 2.0) * sin(a * 21.0 + 1.3); float ir = 0.84;
        vec3 irc = uIris * (0.55 + 0.75 * smoothstep(0.1, 0.62, r)) * (0.78 + 0.4 * fib) + uIris * 0.5 * smoothstep(0.1, -0.7, q.y) * smoothstep(0.7, 0.3, r); irc *= smoothstep(ir + 0.02, ir - 0.13, r) * 0.88 + 0.12;
        vec2 pq = vec2(q.x * mix(1.0, 3.4, uSlit), q.y * mix(1.0, 0.78, uSlit)); float pr = smoothstep(0.45, 0.4, length(pq));
        vec3 c = mix(uScl * (1.0 - 0.45 * smoothstep(0.7, 1.05, r)), irc, smoothstep(ir + 0.03, ir - 0.01, r)); c = mix(c, vec3(0.012, 0.01, 0.014), pr);
        c *= 0.5 + 0.5 * smoothstep(0.95, 0.1, q.y); c *= mix(1.0, 0.55, uNightR); c += uIris * uGlow * (1.0 - pr) * smoothstep(ir + 0.1, 0.2, r);
        c += vec3(1.0) * smoothstep(0.17, 0.1, length(q - vec2(-0.26, 0.34))) * (0.95 - 0.2 * uNightR) + vec3(0.6) * smoothstep(0.09, 0.04, length(q - vec2(0.27, -0.24))) + uLight * 0.12 * smoothstep(0.2, 0.9, q.y);
        float op = uOpen * (1.0 - uBlink), top = mix(-0.55, 0.66, op) + vSide * q.x * uTilt, bot = mix(-0.55, -0.8, op); float lidW = max(smoothstep(top - 0.03, top + 0.03, q.y), smoothstep(bot + 0.03, bot - 0.03, q.y)); lidW = max(lidW, back);
        vec3 lc = uLid * (0.5 + 0.5 * clamp(vVn.y * 0.6 + 0.6, 0.0, 1.0)) * mix(vec3(1.0), uLight, 0.4) * mix(1.0, 0.45, uNightR); float rim = smoothstep(0.1, 0.02, abs(q.y - top + 0.02)); lc *= 1.0 - rim * 0.75;
        diffuseColor.rgb = mix(c, lc, lidW);`);
  };
  m.customProgramCacheKey = () => 'auge1'; return m;
}
const flameGeoCache = {};
function flameMaterial(col) { // züngelnde Flamme auf gekreuzten Karten
  const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.uniforms.uTime = globalUniforms.uTime; s.uniforms.tSt = { value: strands() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = uv;').replace('#include <uv_vertex>', '');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; uniform float uTime; uniform sampler2D tSt;').replace('#include <color_fragment>', `float n1 = texture2D(tSt, vec2(vQ.x * 0.32, vQ.y * 0.3 - uTime * 0.42)).g, n2 = texture2D(tSt, vec2(vQ.x * 0.7 + 0.3, vQ.y * 0.55 - uTime * 0.71)).b; float x = (vQ.x - 0.5) * 2.0 + (n1 - 0.5) * vQ.y * 1.5; float w = mix(0.75, 0.0, pow(vQ.y, 0.8)) * smoothstep(0.0, 0.14, vQ.y + 0.05); float f = smoothstep(0.0, 0.42, w - abs(x) * 0.8 + (n2 - 0.45) * 0.5 * vQ.y); f *= smoothstep(1.0, 0.75, vQ.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.8, 0.32), smoothstep(0.45, 1.0, f * (1.2 - vQ.y))) * (1.0 + 0.5 * f); diffuseColor.a = f * 0.9;`); };
  m.customProgramCacheKey = () => 'flamme1'; return m;
}
function flameGeo() { if (flameGeoCache.g) return flameGeoCache.g; const p = [], uv = [], ix = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, b = p.length / 3; p.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g.userData.shared = true; return (flameGeoCache.g = g); }

// ------------------------------------------------------------------ Netz-Sammler für feste und dünne Teile
class Parts {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.q = []; this.b = []; this.i = []; }
  get empty() { return !this.i.length; }
  // f(u, v) → [x, y, z]; col(u, v) → Farbe; q(u, v) → Muster-UV
  grid(nu, nv, f, col, bone, { q = (u, v) => [u, v], flip = false } = {}) {
    const b = this.p.length / 3, c = new THREE.Color(), e = 0.004;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, P = f(u, v), A = f(Math.min(1, u + e), v), A0 = f(Math.max(0, u - e), v), B = f(u, Math.min(1, v + e)), B0 = f(u, Math.max(0, v - e)), x = [A[0] - A0[0], A[1] - A0[1], A[2] - A0[2]], y = [B[0] - B0[0], B[1] - B0[1], B[2] - B0[2]]; const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], len = Math.hypot(...n), l = (len || 1) * (flip ? -1 : 1); if (len < 1e-12) { n[1] = flip ? -1 : 1; } this.p.push(...P); this.n.push(n[0] / l, n[1] / l, n[2] / l); c.set(typeof col === 'function' ? col(u, v) : col); this.c.push(c.r, c.g, c.b); this.uv.push(u, v); this.q.push(...q(u, v)); this.b.push(typeof bone === 'function' ? bone(u, v) : bone); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + nu + 1; flip ? this.i.push(a, d, a + 1, a + 1, d, d + 1) : this.i.push(a, a + 1, d, a + 1, d + 1, d); }
  }
  ball(x, y, z, rx, ry, rz, col, bone, w = 14) { this.grid(w, w / 2 | 0, (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI; return [x + Math.sin(a) * Math.cos(b) * rx, y + Math.sin(b) * ry, z + Math.cos(a) * Math.cos(b) * rz]; }, col, bone); }
  // Horn/Zahn/Kralle: gebogener Kegel mit Rillen
  horn(o, d, len, r, col, bone, { curve = [0, 0, 0], ridge = 0, seg = 9, tip = null } = {}) {
    const l = Math.hypot(...d) || 1, D = d.map(v => v / l), up = Math.abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = [up[1] * D[2] - up[2] * D[1], up[2] * D[0] - up[0] * D[2], up[0] * D[1] - up[1] * D[0]], xl = Math.hypot(...X), U = X.map(v => v / xl), V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]];
    this.grid(12, ridge ? 22 : seg, (u, v) => { const a = u * Math.PI * 2, R = r * Math.pow(1 - v, 0.8) * (1 + ridge * 0.12 * Math.sin(v * 46)), t = v * len; return [0, 1, 2].map(k => o[k] + D[k] * t + curve[k] * v * v * len + (U[k] * Math.cos(a) + V[k] * Math.sin(a)) * R); }, tip == null ? col : (u, v) => mix(col, tip, sm(0.35, 0.95, v)), bone);
  }
  crystal(o, d, len, r, col, bone) { const n = 6, base = this.p.length / 3, l = Math.hypot(...d), D = d.map(v => v / l), up = Math.abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = [up[1] * D[2] - up[2] * D[1], up[2] * D[0] - up[0] * D[2], up[0] * D[1] - up[1] * D[0]], xl = Math.hypot(...X), U = X.map(v => v / xl), V = [D[1] * U[2] - D[2] * U[1], D[2] * U[0] - D[0] * U[2], D[0] * U[1] - D[1] * U[0]]; void base;
    const pt = (a, t, R) => [0, 1, 2].map(k => o[k] + D[k] * t + (U[k] * Math.cos(a) + V[k] * Math.sin(a)) * R), tri = (A, B, Cc, f) => { const x = B.map((v, k) => v - A[k]), y = Cc.map((v, k) => v - A[k]), N = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], L = Math.hypot(...N) || 1, c = C(col).multiplyScalar(f); for (const Q of [A, B, Cc]) { this.i.push(this.p.length / 3); this.p.push(...Q); this.n.push(...N.map(v => v / L)); this.c.push(c.r, c.g, c.b); this.uv.push(0, 0); this.q.push(0, 0); this.b.push(bone); } };
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, f = 0.8 + 0.4 * ((i * 7) % 5) / 5; tri(pt(a, -0.02, r * 0.8), pt(b, -0.02, r * 0.8), pt(b, len * 0.72, r), f); tri(pt(a, -0.02, r * 0.8), pt(b, len * 0.72, r), pt(a, len * 0.72, r), f); tri(pt(a, len * 0.72, r), pt(b, len * 0.72, r), pt(0, len, 0), f * 1.15); } }
  build() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const b = this.b[i]; if (typeof b === 'number') { si[i * 4] = b; sw[i * 4] = 1; } else b.forEach(([k, w], q) => { si[i * 4 + q] = k; sw[i * 4 + q] = w; }); }
    for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.uv, 2], ['aUv', this.q, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(this.i); g.userData.shared = true; return g;
  }
}

// ------------------------------------------------------------------ Baupläne
// Jeder Plan füllt W = { B: Körper, hard, thin: {feather, fin, bat, glass, leaf}, bones: [{name, parent, at}], head: {...}, surf, fur }
const TAU = Math.PI * 2;
function world() {
  const W = { B: new Body(), hard: new Parts(), thin: {}, soft: [], bones: [{ name: 'body', parent: -1, at: [0, 0, 0] }], legs: [], flames: [], surf: 'fur', fur: 0.045, eyes: [], mark: [] };
  W.bone = (name, parent, at) => { W.bones.push({ name, parent, at }); return W.bones.length - 1; };
  W.thinOf = (k) => W.thin[k] || (W.thin[k] = new Parts());
  return W;
}
const LEG = (W, side, front, hip, foot, r, o) => { // Bein mit Knie: Knochen leg → knee
  const b = W.bone('leg' + W.legs.length, 0, hip), mid = o.mid, kn = W.bone('knee' + W.legs.length, b, mid); W.legs.push([b, kn]);
  W.B.limb(hip, mid, r * (o.th || 1.5), r * 1.02, { k: 0.09, bone: b, col: o.col, fur: 0.75, zone: 'leg' }).limb(mid, o.ank || [foot[0], foot[1] + (o.hoof ? r * 1.5 : 0), foot[2]], r * 0.98, r * 0.72, { k: 0.03, bone: kn, col: o.col, fur: 0.45, zone: 'shin' });
  if (o.ank) W.B.limb(o.ank, [foot[0], foot[1] + r * (o.hoof ? 1.5 : 0.4), foot[2]], r * 0.72, r * 0.78, { k: 0.03, bone: kn, col: o.paw, fur: 0.35, zone: 'shin' });
  if (o.hoof) { for (const e of [-1, 1]) W.hard.grid(10, 5, (u, v) => { const a = u * TAU, R = r * lerp(0.72, 0.5, v); return [foot[0] + e * r * 0.4 + Math.sin(a) * R * 0.72, v * r * 1.7, foot[2] + r * lerp(0.35, 0.05, v) + Math.cos(a) * R * 1.35]; }, 0x2a2420, kn); return; }
  W.B.ball(foot[0], foot[1] + r * 0.45, foot[2] + r * 0.45, r * 1.12, r * 0.62, r * 1.5, { k: 0.035, bone: kn, col: o.paw, fur: 0.25, zone: 'paw' });
  for (let t = -1; t <= 1; t++) { W.B.ball(foot[0] + t * r * 0.62, foot[1] + r * 0.36, foot[2] + r * (1.75 - Math.abs(t) * 0.3), r * 0.42, r * 0.42, r * 0.6, { k: 0.012, bone: kn, col: o.paw, fur: 0.14, zone: 'paw' }); if (o.claw) W.hard.horn([foot[0] + t * r * 0.62, foot[1] + r * 0.4, foot[2] + r * (2.15 - Math.abs(t) * 0.3)], [t * 0.12, -0.15, 1], r * 0.62, r * 0.15, o.claw, kn, { curve: [0, -0.5, 0], seg: 4 }); }
};
const TAIL = (W, pts, o, n = 3) => { const ids = []; let par = 0; const seg = Math.max(1, Math.floor((pts.length - 1) / n)); for (let i = 0; i < pts.length - 1; i++) { if (i % seg === 0 && ids.length < n) { par = W.bone(ids.length ? 'tail' + (ids.length + 1) : 'tail', ids.length ? ids[ids.length - 1] : 0, pts[i].slice(0, 3)); ids.push(par); } W.B.limb(pts[i], pts[i + 1], pts[i][3], pts[i + 1][3], { k: i ? 0.03 : 0.07, bone: ids[ids.length - 1], zone: 'tail', fur: o.fur?.[i] ?? 1, ...o, ...(o.fur ? { fur: o.fur[i] ?? 1 } : {}) }); } return ids; };
// Ohrmuschel: Außenseite trägt Fell, innen helle Haut. Breite nach Profil, zur Mitte gewölbt.
const EAR = (W, side, base, dir, len, wid, type, colO, colI, head) => {
  const b = W.bone(side > 0 ? 'earL' : 'earR', head, base), l = Math.hypot(...dir), D = dir.map(v => v / l), F = [side * 0.42, 0.08, 0.9], S = [D[1] * F[2] - D[2] * F[1], D[2] * F[0] - D[0] * F[2], D[0] * F[1] - D[1] * F[0]], sl = Math.hypot(...S), X = S.map(v => v / sl), N = [X[1] * D[2] - X[2] * D[1], X[2] * D[0] - X[0] * D[2], X[0] * D[1] - X[1] * D[0]];
  const prof = type === 'round' ? (v) => Math.sqrt(Math.max(0, 1 - Math.pow(v * 1.62 - 0.62, 2))) : type === 'long' ? (v) => (0.52 + 0.5 * Math.sin(Math.min(1, v * 1.08) * Math.PI * 0.86)) * Math.pow(1 - v, 0.32) * 1.05 : (v) => Math.pow(1 - v, 0.78) * (0.92 + 0.35 * Math.sin(v * Math.PI));
  const at = (u, v, off) => { const x = (u - 0.5) * 2, w = wid * prof(v), cup = -(1 - x * x) * w * 0.55 * (1 - v * 0.4) + off, bend = type === 'long' ? -v * v * len * 0.18 : 0; return [0, 1, 2].map(k => base[k] + D[k] * len * (v - 0.12) + X[k] * x * w + N[k] * (cup + bend)); };
  W.soft.push({ nu: 10, nv: 12, f: (u, v) => at(u, v, -0.006), col: colO, bone: b, fur: type === 'long' ? 0.35 : 0.4, flip: true }, { nu: 10, nv: 12, f: (u, v) => at(u, v, 0.004), col: (u, v) => mix(colI, colO, sm(0.55, 1, Math.abs(u - 0.5) * 2) * 0.8 + 0.15 * v), bone: b, fur: 0.1, flip: false });
  if (type === 'tuft') for (let k = 0; k < 5; k++) W.hard.horn(at(0.5, 0.96, 0), [D[0] + (k - 2) * 0.05, D[1], D[2] - 0.1 * (k % 2)], len * 0.42, 0.006, 0x1c1614, b, { seg: 4 });
  return b;
};
// Schwinge aus einzelnen Federn (rest: ausgebreitet zur Seite)
const WING = (W, side, at, span, cols, parent = 0, chord = 0.42) => {
  const b = W.bone(side > 0 ? 'wingL' : 'wingR', parent, at), T = W.thinOf('feather'), P = (t) => [at[0] + side * span * t * 0.62, at[1] + span * (0.2 * Math.sin(t * 2.2)), at[2] + span * (0.1 - 0.12 * t * t)];
  W.B.limb(at, P(0.5), 0.034 * span / 0.7, 0.022 * span / 0.7, { k: 0.06, bone: b, col: arr(cols[0]), fur: 0.5, zone: 'wing' }).limb(P(0.5), P(1), 0.022 * span / 0.7, 0.01, { k: 0.03, bone: b, col: arr(cols[0]), fur: 0.4, zone: 'wing' });
  const put = (o, d, len, wid, col, lift, tip) => { const l = Math.hypot(...d), D = d.map(v => v / l), S = [D[2], 0, -D[0]], sl = Math.hypot(...S) || 1; T.grid(2, 6, (u, v) => { const x = (u - 0.5) * wid, c = -Math.abs(u - 0.5) * wid * 0.25; return [o[0] + D[0] * len * v + S[0] / sl * x, o[1] + D[1] * len * v + c + lift - v * v * len * 0.1, o[2] + D[2] * len * v + S[2] / sl * x]; }, (u, v) => mix(col, tip, sm(0.55, 0.95, v)), b, { q: (u, v) => [u, v] }); };
  const n1 = 9, n2 = 8; for (let i = 0; i < n1; i++) { const t = i / (n1 - 1), a = lerp(0.15, 1.3, t); put(P(0.62 + 0.38 * t), [side * Math.sin(a), 0.02, -Math.cos(a)], span * lerp(chord * 1.15, 0.66, sm(0, 0.8, t)), span * 0.185, cols[1], -0.004 * i, cols[2]); }
  for (let i = 0; i < n2; i++) { const t = i / (n2 - 1); put(P(0.08 + 0.58 * t), [side * 0.16 * t, 0, -1], span * chord * lerp(0.86, 1.1, t), span * 0.2, cols[1], 0.004 + 0.002 * i, mix(cols[1], cols[2], 0.6)); }
  for (const [row, f, len] of [[0, 14, 0.62], [1, 15, 0.4], [2, 15, 0.22]]) for (let i = 0; i < f; i++) { const t = i / (f - 1); put(P(0.02 + 0.96 * t).map((q, k) => q + (k === 2 ? 0.035 * span * (row + 0.6) : 0)), [side * (0.1 + 0.75 * t * t), 0, -1], span * chord * len * (1 - 0.25 * t), span * 0.17, row === 0 ? mix(cols[0], cols[1], 0.5) : cols[0], 0.02 + row * 0.014, shade(cols[0], row ? 0.86 : 0.75)); }
  return b;
};
const BAT = (W, side, at, span, col, bone0 = 0) => { // Drachenflügel: Arm, Finger, durchscheinende Haut
  const b = W.bone(side > 0 ? 'wingL' : 'wingR', bone0, at), wr = [at[0] + side * span * 0.42, at[1] + span * 0.5, at[2] + span * 0.04], ex = (x, y, z) => [at[0] + side * span * x, at[1] + span * y, at[2] + span * z];
  const tips = [ex(1.18, 0.5, -0.12), ex(1.02, 0.04, -0.34), ex(0.7, -0.16, -0.44), ex(0.32, -0.16, -0.4), ex(0.02, -0.08, -0.26)], dk = arr(shade(col, 0.55));
  W.B.limb(at, wr, 0.036 * span, 0.026 * span, { k: 0.05, bone: b, col: dk, fur: 0.3, zone: 'wing' });
  const arc = (t, s) => { const p = tips[t]; return [0, 1, 2].map(k => { const l = lerp(wr[k], p[k], s); return l + (k === 1 ? Math.sin(s * Math.PI) * span * 0.05 : 0); }); };
  for (let t = 0; t < 4; t++) for (let i = 0; i < 4; i++) W.B.limb(arc(t, i / 4), arc(t, (i + 1) / 4), span * lerp(0.017, 0.007, i / 4), span * lerp(0.017, 0.007, (i + 1) / 4), { k: 0.008, bone: b, col: dk, fur: 0.2, zone: 'wing' });
  const T = W.thinOf('bat'); for (let t = 0; t < 4; t++) T.grid(8, 10, (u, v) => { const A = arc(t, v), Bq = t === 3 ? [0, 1, 2].map(k => lerp(lerp(wr[k], at[k], Math.min(1, v * 1.4)), tips[4][k], sm(0.4, 1, v))) : arc(t + 1, v), sag = Math.sin(u * Math.PI) * v * span * 0.09; return [0, 1, 2].map(k => { let p = lerp(A[k], Bq[k], u); const c = lerp(wr[k], p, 1 - Math.sin(u * Math.PI) * 0.16 * v); return c + (k === 2 ? -sag * 0.6 : k === 1 ? sag * 0.3 : 0); }); }, (u, v) => mix(shade(col, 0.72), mix(col, 0xffb080, 0.25), v), b, { q: (u, v) => [u, v] });
  W.hard.horn(wr, [side * 0.15, 1, 0.3], span * 0.11, span * 0.017, 0x2a2420, b, { curve: [0, 0, 0.4], seg: 5 });
  return b;
};
// Flosse/Kamm aus Strahlen: Basislinie a→b, Richtung d, Höhe h(u)
const FIN = (W, a, b, d, h, col, bone, { rays = 7, kind = 'fin', tip = null, curl = 0.12 } = {}) => W.thinOf(kind).grid(rays * 2, 6, (u, v) => { const H = h(u) * (1 - 0.1 * Math.abs(Math.sin(u * rays * Math.PI)) * v); return [0, 1, 2].map(k => lerp(a[k], b[k], u) + d[k] * H * v + (k === 2 ? -curl * H * v * v : 0) + (k === 0 ? Math.sin(u * rays * TAU) * 0.004 * v : 0)); }, (u, v) => mix(shade(col, 0.75), tip ?? mix(col, 0xffffff, 0.28), v), bone, { q: (u, v) => [u * rays, v] });
const LEAF = (W, o, d, len, wid, col, bone, bend = 0.35, tip = null) => { const l = Math.hypot(...d), D = d.map(v => v / l), S = Math.abs(D[1]) > 0.95 ? [1, 0, 0] : [D[2], 0, -D[0]], sl = Math.hypot(...S), X = S.map(v => v / sl), N = [X[1] * D[2] - X[2] * D[1], X[2] * D[0] - X[0] * D[2], X[0] * D[1] - X[1] * D[0]], s = N[1] < 0 ? -1 : 1; W.thinOf('leaf').grid(6, 9, (u, v) => { const x = (u - 0.5) * 2, w = wid * Math.sin(Math.pow(v, 0.72) * Math.PI) * 0.5 + 0.004; return [0, 1, 2].map(k => o[k] + D[k] * len * v + X[k] * x * w + N[k] * s * (Math.abs(x) * w * 0.42 - 0) + (k === 1 ? -bend * len * v * v : 0)); }, (u, v) => mix(shade(col, 0.8), tip ?? mix(col, 0xd8e08a, 0.22), v), bone); };

// Gesicht: Augen, Nase, Maul auf der fertigen Oberfläche
function face(W, h, o) { // h: {c:[x,y,z], r, bone}, o: {eye:[dx,dy,dz], er, muzzle:[x,y,z,r], nose, iris, lid …}
  const B = W.B, c = h.c;
  for (const s of [-1, 1]) { const d = [s * o.eye[0], o.eye[1], o.eye[2]], p = B.hit(c, d, h.r * 3), n = B.normal(...p), er = o.er; W.eyes.push({ s, p: [0, 1, 2].map(k => p[k] - n[k] * er * (o.sink ?? 0.55)), n: [n[0] * 0.75 + s * 0.05, n[1] * 0.35 - 0.02, Math.max(0.35, n[2])], r: er }); }
  if (o.muzzle && o.nose !== false) {
    const m = o.muzzle, p = B.hit([m[0], m[1] + m[3] * 0.25, m[2]], [0, 0.26, 1], m[3] * 3.4), nr = m[3] * (o.noseR ?? 0.42); W.noseAt = p; const nc = o.noseCol ?? 0x1d1618; W.hard.ball(p[0], p[1], p[2] - nr * 0.22, nr, nr * 0.72, nr * 0.62, nc, h.bone); for (const s of [-1, 1]) W.hard.ball(p[0] + s * nr * 0.45, p[1] - nr * 0.1, p[2] + nr * 0.3, nr * 0.2, nr * 0.15, nr * 0.12, 0x050304, h.bone, 8);
    // Maullinie: von der Nase abwärts, dann beidseitig nach hinten
    const y0 = p[1] - m[3] * (o.mouthY ?? 0.75), line = (s) => { const q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = s * t * (o.mouthW ?? 1.25); q.push(B.hit([m[0], y0 + m[3] * (0.05 * Math.sin(t * Math.PI * 2) * -1 + 0.34 * t * t), m[2] - m[3] * 0.5], [Math.sin(a), 0, Math.cos(a)], m[3] * 4)); } return q; };
    for (const s of [-1, 1]) { const q = line(s); W.hard.grid(5, 12, (u, v) => { const i = Math.min(11, Math.floor(v * 12)), f = v * 12 - i, a = u * TAU, r = m[3] * 0.045 * (1 - 0.6 * v); return [0, 1, 2].map(k => lerp(q[i][k], q[i + 1][k], f) + (k === 1 ? Math.sin(a) * r : k === 2 ? Math.cos(a) * r : s * Math.cos(a) * r * 0.5)); }, 0x1a1012, h.bone); }
    if (o.fangs) for (const s of [-1, 1]) { const q = line(s)[4]; W.hard.horn([q[0], q[1] + 0.004, q[2]], [0, -1, 0.05], m[3] * 0.55, m[3] * 0.11, 0xf2ead6, h.bone, { seg: 4 }); }
    if (o.whisk) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) W.hard.horn([p[0] + s * m[3] * 0.62, p[1] - m[3] * (0.3 + i * 0.13), p[2] - m[3] * 0.35], [s, 0.18 - i * 0.12, 0.1], m[3] * 2.1, 0.0022, 0xe8e2d6, h.bone, { curve: [0, -0.18, -0.2], seg: 4 });
  }
}

const quadKind = (F, type, D, name) => {
  if (F.wings === 'bat' || (F.horns >= 2 && (F.tail === 'spike' || type === 'feuer')) || /drach/i.test(name)) return 'drache';
  if (type === 'wasser' || F.gills) return 'molch'; if (type === 'gestein' || F.shell) return 'panzer';
  if (F.longArms || F.eyes === 'sleepy') return 'baer'; if (F.ears === 'long') return 'hase'; if (F.horns >= 4) return 'hirsch'; if (F.mane && F.ears === 'round') return 'schaf'; if (F.fangs) return 'wolf';
  if (F.mask || F.tail === 'ringed') return 'marder'; if (F.ears === 'tuft') return 'luchs'; if (F.ears === 'pointy' && F.mane) return type === 'feuer' ? 'fuchs' : 'wolf'; if (F.ears === 'pointy') return ['fuchs', 'katze'][D.int(0, 1)];
  return ['marder', 'katze', 'hirsch', 'eber', 'baer'][D.int(0, 4)];
};
// Maße je Vierbeiner-Art: Länge, Brust, Bauch, Becken, Bein, Beindicke, Hals (hoch, vor, dick), Kopf, Schnauze (Länge, Radius), Augen
const Q = {
  fuchs: { len: 0.56, ch: 0.165, be: 0.135, hi: 0.15, leg: 0.44, lr: 0.042, nk: [0.16, 0.2, 0.1], hd: 0.142, mz: [0.17, 0.052], ear: ['pointy', 0.23, 0.085], tail: 'busch', fur: 0.055, whisk: true, slit: 0.7 },
  wolf: { len: 0.62, ch: 0.19, be: 0.145, hi: 0.165, leg: 0.5, lr: 0.05, nk: [0.13, 0.22, 0.12], hd: 0.155, mz: [0.17, 0.07], ear: ['pointy', 0.17, 0.07], tail: 'busch', fur: 0.065, slit: 0 },
  katze: { len: 0.56, ch: 0.15, be: 0.135, hi: 0.15, leg: 0.4, lr: 0.044, nk: [0.13, 0.18, 0.095], hd: 0.15, mz: [0.085, 0.066], ear: ['pointy', 0.15, 0.078], tail: 'lang', fur: 0.036, whisk: true, slit: 1 },
  luchs: { len: 0.54, ch: 0.175, be: 0.15, hi: 0.17, leg: 0.46, lr: 0.056, nk: [0.13, 0.18, 0.12], hd: 0.162, mz: [0.09, 0.074], ear: ['tuft', 0.18, 0.075], tail: 'kurz', fur: 0.055, whisk: true, slit: 0.8, ruff: true },
  marder: { len: 0.66, ch: 0.13, be: 0.13, hi: 0.145, leg: 0.27, lr: 0.044, nk: [0.13, 0.17, 0.1], hd: 0.135, mz: [0.11, 0.055], ear: ['round', 0.1, 0.06], tail: 'busch', fur: 0.045, whisk: true, slit: 0 },
  hase: { len: 0.42, ch: 0.145, be: 0.17, hi: 0.2, leg: 0.32, lr: 0.044, nk: [0.13, 0.13, 0.1], hd: 0.145, mz: [0.085, 0.066], ear: ['long', 0.4, 0.068], tail: 'puschel', fur: 0.045, whisk: true, slit: 0, haunch: 1.35 },
  baer: { len: 0.58, ch: 0.25, be: 0.25, hi: 0.24, leg: 0.4, lr: 0.078, nk: [0.09, 0.22, 0.17], hd: 0.195, mz: [0.13, 0.085], ear: ['round', 0.1, 0.07], tail: 'stummel', fur: 0.07, slit: 0, claw: 0x2a2420 },
  schaf: { len: 0.5, ch: 0.23, be: 0.24, hi: 0.23, leg: 0.38, lr: 0.04, nk: [0.14, 0.2, 0.12], hd: 0.135, mz: [0.13, 0.066], ear: ['round', 0.13, 0.045], tail: 'puschel', fur: 0.09, wool: true, slit: 0, hoof: true },
  hirsch: { len: 0.6, ch: 0.175, be: 0.15, hi: 0.17, leg: 0.6, lr: 0.036, nk: [0.32, 0.2, 0.085], hd: 0.125, mz: [0.15, 0.056], ear: ['pointy', 0.17, 0.06], tail: 'kurz', fur: 0.03, slit: 0, hoof: true },
  eber: { len: 0.6, ch: 0.22, be: 0.19, hi: 0.18, leg: 0.33, lr: 0.048, nk: [0.03, 0.22, 0.17], hd: 0.165, mz: [0.2, 0.07], ear: ['pointy', 0.13, 0.06], tail: 'schnur', fur: 0.055, slit: 0, hoof: true, tusk: true },
  drache: { len: 0.66, ch: 0.21, be: 0.17, hi: 0.175, leg: 0.46, lr: 0.062, nk: [0.34, 0.24, 0.095], hd: 0.135, mz: [0.19, 0.068], ear: null, tail: 'drache', fur: 0.03, scale: true, slit: 1, claw: 0x1e1a18 },
  molch: { len: 0.66, ch: 0.155, be: 0.165, hi: 0.15, leg: 0.24, lr: 0.05, nk: [0.09, 0.17, 0.125], hd: 0.175, mz: [0.08, 0.1], ear: null, tail: 'flosse', fur: 0.03, skin: true, slit: 0, splay: 0.09 },
  panzer: { len: 0.58, ch: 0.22, be: 0.23, hi: 0.21, leg: 0.27, lr: 0.075, nk: [0.02, 0.24, 0.13], hd: 0.155, mz: [0.11, 0.08], ear: null, tail: 'dorn', fur: 0.03, scale: true, slit: 0, claw: 0x3a332c, splay: 0.05 }
};
const BI = {
  maus: { h: 0.62, ch: 0.135, be: 0.185, leg: 0.17, lr: 0.05, hd: 0.175, mz: [0.09, 0.06], ear: ['long', 0.3, 0.07], tail: 'lang', fur: 0.04, whisk: true, slit: 0, arm: 0.2 },
  affe: { h: 0.58, ch: 0.165, be: 0.165, leg: 0.27, lr: 0.052, hd: 0.165, mz: [0.06, 0.085], ear: ['round', 0.1, 0.08], tail: 'lang', fur: 0.045, slit: 0, arm: 0.4, face: true },
  kobold: { h: 0.56, ch: 0.155, be: 0.15, leg: 0.27, lr: 0.05, hd: 0.165, mz: [0.09, 0.066], ear: ['pointy', 0.26, 0.075], tail: 'busch', fur: 0.04, slit: 1, arm: 0.33, claw: 0x241c1a },
  yeti: { h: 0.68, ch: 0.27, be: 0.25, leg: 0.24, lr: 0.09, hd: 0.2, mz: [0.07, 0.1], ear: null, tail: null, fur: 0.115, slit: 0, arm: 0.52, armR: 1.5, claw: 0x4a5058, face: true },
  ork: { h: 0.6, ch: 0.23, be: 0.2, leg: 0.25, lr: 0.075, hd: 0.165, mz: [0.07, 0.095], ear: ['pointy', 0.17, 0.06], tail: null, fur: 0.012, skin: true, slit: 0, arm: 0.44, armR: 1.35, tusk: true, claw: 0x2a2420 },
  dino: { h: 0.4, ch: 0.16, be: 0.2, leg: 0.42, lr: 0.07, hd: 0.165, mz: [0.17, 0.095], ear: null, tail: 'drache', fur: 0.03, scale: true, slit: 1, arm: 0.2, claw: 0x1e1a18, lean: 0.3, fangs: true },
  eule: { h: 0.6, ch: 0.2, be: 0.21, leg: 0.12, lr: 0.05, hd: 0.2, mz: [0.02, 0.05], ear: ['tuft', 0.12, 0.045], tail: null, fur: 0.055, slit: 0, arm: 0.36, plume: true },
  alien: { h: 0.55, ch: 0.12, be: 0.12, leg: 0.3, lr: 0.045, hd: 0.21, mz: [0.02, 0.06], ear: null, tail: 'lang', fur: 0.006, skin: true, slit: 0, arm: 0.42, big: 1.5, claw: null }
};

function tailOf(W, kind, base, L, r, cols, st) {
  const [x, y, z] = base, m = arr(cols[0]), a = arr(cols[1]), b = arr(cols[2]);
  const P = (l) => l.map(([dy, dz, rr]) => [x, y + dy * L, z - dz * L, rr * r]);
  switch (kind) {
    case 'busch': return TAIL(W, P([[0, -0.02, 0.5], [0.04, 0.14, 0.66], [0.1, 0.3, 0.95], [0.2, 0.44, 0.92], [0.33, 0.54, 0.62], [0.44, 0.58, 0.18]]), { col: m, fur: [0.6, 1.1, 1.6, 1.7, 1.4], tip: b });
    case 'lang': return TAIL(W, P([[0, 0, 0.34], [-0.02, 0.16, 0.28], [0.03, 0.32, 0.25], [0.16, 0.44, 0.24], [0.32, 0.48, 0.24], [0.45, 0.43, 0.2]]), { col: m, fur: [0.7, 0.6, 0.6, 0.7, 0.9], tip: a });
    case 'schnur': return TAIL(W, P([[0, 0, 0.16], [-0.02, 0.1, 0.12], [-0.1, 0.15, 0.1], [-0.18, 0.15, 0.12]]), { col: m, fur: [0.3, 0.3, 1.2] }, 2);
    case 'kurz': return TAIL(W, P([[0, 0, 0.42], [0.04, 0.1, 0.42], [0.06, 0.18, 0.2]]), { col: m, fur: [0.8, 1], tip: a }, 1);
    case 'puschel': case 'stummel': W.bone('tail', 0, base); W.B.ball(x, y + 0.02, z - 0.03, r * 0.6, r * 0.6, r * 0.55, { k: 0.04, bone: W.bones.length - 1, col: kind === 'puschel' ? b : m, fur: 1.5, zone: 'tail' }); return [W.bones.length - 1];
    case 'drache': case 'dorn': { const pts = P(kind === 'dorn' ? [[0, 0, 0.85], [-0.05, 0.16, 0.6], [-0.08, 0.32, 0.42], [-0.06, 0.46, 0.22]] : [[0, 0, 0.8], [-0.07, 0.17, 0.6], [-0.12, 0.35, 0.43], [-0.1, 0.52, 0.31], [-0.03, 0.68, 0.21], [0.09, 0.8, 0.11]]), id = TAIL(W, pts, { col: m, fur: [1, 1, 0.9, 0.8, 0.7] }), e = pts[pts.length - 1], lb = id[id.length - 1]; if (kind === 'dorn') for (const s of [-1, 1]) for (let i = 0; i < 2; i++) W.hard.horn([e[0], e[1], e[2] + 0.05 * i], [s, 0.6, -0.4], 0.13, 0.022, cols[3], lb); else { W.hard.horn(e.slice(0, 3), [0, 0.5, -0.8], 0.16, 0.03, cols[3], lb); for (const s of [-1, 1]) W.hard.horn(e.slice(0, 3), [s * 0.7, 0.25, -0.6], 0.1, 0.02, cols[3], lb); } return id; }
    case 'flosse': { const pts = P([[0, 0, 0.7], [-0.02, 0.2, 0.46], [0, 0.4, 0.3], [0.02, 0.6, 0.17], [0.05, 0.76, 0.06]]), id = TAIL(W, pts, { col: m, fur: [1, 1, 1, 1] }); const a0 = pts[1], b0 = pts[4]; const bn = (u) => id[Math.min(id.length - 1, Math.floor(u * id.length))]; FIN(W, [x, a0[1] + 0.03, a0[2]], [x, b0[1], b0[2] - 0.1], [0, 1, -0.2], (u) => 0.17 * L * Math.sin(Math.pow(u, 0.8) * Math.PI * 0.92 + 0.15), cols[1], bn, { rays: 9 }); FIN(W, [x, a0[1] - 0.05, a0[2] - 0.1], [x, b0[1], b0[2] - 0.1], [0, -1, -0.2], (u) => 0.11 * L * Math.sin(Math.pow(u, 0.8) * Math.PI * 0.92 + 0.15), cols[1], bn, { rays: 7 }); return id; }
    case 'feder': { const b0 = W.bone('tail', 0, base), T = W.thinOf('feather'); for (let i = 0; i < 7; i++) { const s = (i - 3) / 3, a1 = s * 0.42, len = L * (0.62 - 0.1 * Math.abs(s)); T.grid(2, 6, (u, v) => [x + Math.sin(a1) * len * v + (u - 0.5) * 0.17 * L * Math.cos(a1), y + 0.02 - Math.abs(s) * 0.02 - v * len * 0.16 + v * v * len * 0.12, z - Math.cos(a1) * len * v + (u - 0.5) * 0.17 * L * Math.sin(a1)], (u, v) => mix(cols[1], cols[3], sm(0.6, 0.9, v)), b0, { q: (u, v) => [u, v] }); } return [b0]; }
  }
  void st; return [];
}
function crestOf(W, F, h, cols, top, st, type) { // Kopfschmuck als natürliche Entsprechung
  const [x, y, z] = top, b = h.bone, r = h.r, acc = cols[1];
  switch (F.crest) {
    case 'flame': W.flames.push({ bone: b, at: [x, y - r * 0.25, z - r * 0.2], s: r * (1.7 + st * 0.35), col: 0xff6a1c }); break;
    case 'leaf': LEAF(W, [x, y - 0.01, z], [0.35, 1, 0.1], r * 1.9, r * 1.1, 0x4f8a35, b, 0.3); LEAF(W, [x, y - 0.01, z], [-0.5, 0.8, -0.35], r * 1.4, r * 0.85, 0x5d9a3e, b, 0.4); break;
    case 'fin': FIN(W, [x, y - r * 0.12, z + r * 0.45], [x, y - r * 0.55, z - r * 1.15], [0, 1, -0.45], (u) => r * (1.1 + st * 0.2) * Math.sin(clamp(u * 1.05 + 0.08) * Math.PI) + 0.01, acc, b, { rays: 8 }); break;
    case 'spark': case 'feather': case 'tuft': W.crestFur = { c: [x, y, z - r * 0.15], r: r * 0.55, f: F.crest === 'tuft' ? 2.2 : 3, col: F.crest === 'tuft' ? cols[0] : acc }; W.B.ball(x, y - r * 0.12, z - r * 0.1, r * 0.3, r * 0.24, r * 0.5, { k: 0.05, bone: b, col: arr(F.crest === 'tuft' ? cols[0] : acc), fur: F.crest === 'tuft' ? 2.2 : 3.2, zone: 'crest', w: 1.6 }); break;
    case 'crystal': for (const [dx, l, a] of [[0, 1.5, 0], [-0.25, 1, -0.3], [0.26, 0.85, 0.35]]) W.hard.crystal([x + dx * r, y - 0.02, z - r * 0.1], [a, 1, -0.15], r * l, r * 0.17, mix(acc, 0xbfeaff, 0.6), b); break;
    case 'horn': W.hard.horn([x, y - r * 0.12, z + r * 0.35], [0, 1, 0.45], r * (1.2 + st * 0.3), r * 0.15, 0xd8c8a4, b, { ridge: 1, curve: [0, 0.1, -0.2], tip: 0x5a4632 }); break;
    case 'crown': if (type === 'pflanze') for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; LEAF(W, [x, y - r * 0.05, z], [Math.sin(a) * 0.9, 0.75, Math.cos(a) * 0.9], r * 1.35, r * 0.75, cols[2] === undefined ? acc : mix(cols[2], 0xe07a96, 0.4), b, 0.35, 0xf6dfe0); } else W.hard.horn([x, y - r * 0.1, z], [0, 1, -0.4], r * 1.3, r * 0.16, 0xc9a24a, b, { ridge: 1, curve: [0, 0, -0.5] }), [-1, 1].forEach(s => W.hard.horn([x + s * r * 0.35, y - r * 0.18, z], [s * 0.5, 1, -0.4], r * 1.05, r * 0.13, 0xc9a24a, b, { ridge: 1, curve: [s * -0.2, 0, -0.5] })); break;
    case 'star': case 'halo': W.starMark = true; for (const s of [-1, 1]) W.hard.horn([x + s * r * 0.4, y - r * 0.15, z - r * 0.1], [s * 0.6, 1, -0.5], r * 1.25, r * 0.09, 0xe6dcc0, b, { curve: [s * -0.9, 0.2, 0.2], tip: 0xf8efc8 }); break;
  }
}
function hornsOf(W, F, h, cols, top) {
  const n = Math.ceil((F.horns || 0) / 2), r = h.r, [x, y, z] = top, col = mix(cols[1], 0xcbb890, 0.65), tip = 0x2a211b;
  if (F.kind === 'hirsch') { for (const s of [-1, 1]) { const o = [x + s * r * 0.4, y - r * 0.12, z - r * 0.15], P = (t) => [o[0] + s * r * (1.5 * Math.sin(t * 1.5)), o[1] + r * 2.6 * t, o[2] - r * 0.9 * Math.sin(t * 2.6)]; W.hard.grid(8, 16, (u, v) => { const p = P(v), a = u * TAU, R = r * 0.11 * (1 - v * 0.75); return [p[0] + Math.cos(a) * R, p[1], p[2] + Math.sin(a) * R]; }, (u, v) => mix(0x7a624a, 0xd9c7a2, v), h.bone, { flip: true }); for (const [t, l] of [[0.14, 0.9], [0.42, 1.0], [0.66, 0.8], [0.84, 0.55]]) W.hard.horn(P(t), [s * 0.15, 0.75, 0.85], r * l, r * 0.075 * (1.2 - t * 0.5), 0x8a7050, h.bone, { curve: [0, 0.35, 0], tip: 0xe0d0ae }); } return; }
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) W.hard.horn([x + s * r * (0.42 + k * 0.28), y - r * (0.16 + k * 0.28), z - r * (0.2 + k * 0.25)], [s * (0.4 + k * 0.35), 0.9 - k * 0.35, -0.75], r * (1.55 - k * 0.45), r * (0.17 - k * 0.03), col, h.bone, { ridge: 1, curve: [s * 0.1, 0.45, -0.3], tip });
}
const scaleP = (o, k) => { const r = { ...o }; for (const q of ['len', 'ch', 'be', 'hi', 'leg', 'lr', 'hd', 'h', 'arm', 'fur', 'splay']) if (typeof r[q] === 'number') r[q] *= k; for (const q of ['nk', 'mz']) if (r[q]) r[q] = r[q].map(v => v * k); if (r.ear) r.ear = [r.ear[0], r.ear[1] * k, r.ear[2] * k]; return r; };

function quad(W, F, X) {
  const { cols, st, D, type } = X, kind = quadKind(F, type, D, X.name); F.kind = kind; let q = scaleP(Q[kind], 1.32);
  const age = [[1.14, 0.84, 0.9], [1.0, 1, 1], [0.9, 1.08, 1.08]][st - 1], v = (a) => 1 + (D.next() - 0.5) * a; // Jungtier → ausgewachsen
  q.hd *= age[0] * v(0.12); q.leg *= age[1] * v(0.16); q.ch *= age[2] * v(0.1); q.len *= v(0.16); q.mz[0] *= lerp(0.8, 1.1, (st - 1) / 2) * v(0.25); if (q.ear) { q.ear[1] *= v(0.35); q.ear[2] *= v(0.2); }
  W.surf = q.scale ? 'scale' : q.skin ? 'skin' : q.wool ? 'wool' : 'fur'; W.fur = q.fur; W.eyeP = q; const m = arr(cols[0]), paw = X.socks ? arr(X.socks) : m, B = W.B, H = q.leg + q.ch * 0.75, zf = q.len * 0.48, zb = -q.len * 0.5, hY = H + (kind === 'hase' ? 0.02 : 0);
  B.ball(0, H, zf, q.ch * 0.92, q.ch * 1.08, q.ch * 1.15, { k: 0.12, col: m }).limb([0, H + 0.01, zf], [0, hY, zb], q.ch * 0.84, q.hi * 0.92, { k: 0.12, col: m, zone: 'body' }).ball(0, H - q.be * 0.22, 0, q.be * 0.95, q.be * 0.95, q.len * 0.42, { k: 0.12, col: m }).ball(0, hY, zb, q.hi * 0.95, q.hi * 1.05, q.hi * 1.12, { k: 0.12, col: m });
  const hc = [0, H + q.nk[0] + q.ch * 0.4, zf + q.nk[1] + q.ch * 0.42], hb = W.bone('head', 0, [0, H + q.ch * 0.45, zf + q.ch * 0.3]);
  B.limb([0, H + q.ch * 0.2, zf + q.ch * 0.15], [0, hc[1] - q.hd * 0.25, hc[2] - q.hd * 0.35], q.nk[2] * 1.45, q.nk[2] * 0.95, { k: 0.12, col: m, bone: hb, zone: 'neck', fur: F.mane ? 2.3 : 1.25, ...(F.mane && !q.wool ? { col: arr(cols[1]) } : {}) });
  if (F.mane && !q.wool) B.ball(0, H + q.ch * 0.35, zf + q.ch * 0.45, q.ch * 0.85, q.ch * 0.95, q.ch * 0.7, { k: 0.1, col: arr(mix(cols[1], cols[0], 0.3)), fur: 2.5, zone: 'mane' });
  // Schädel, Wangen, Schnauze
  const lt = arr(cols[2]), hr = q.hd; B.ball(...hc, hr * 0.96, hr * 0.92, hr * 1.05, { k: 0.06, col: m, bone: hb, fur: 0.75, zone: 'head' });
  for (const s of [-1, 1]) B.ball(hc[0] + s * hr * 0.42, hc[1] - hr * 0.3, hc[2] + hr * 0.28, hr * 0.5, hr * 0.48, hr * 0.55, { k: 0.05, col: q.ruff || kind === 'fuchs' || kind === 'wolf' ? lt : m, bone: hb, fur: q.ruff ? 2 : 1.1, zone: 'cheek' });
  const mr = q.mz[1], mb = [0, hc[1] - hr * 0.3, hc[2] + hr * 0.55], me = [0, hc[1] - hr * (kind === 'eber' ? 0.42 : 0.46), hc[2] + hr * 0.7 + q.mz[0]];
  B.limb(mb, me, mr * 1.45, mr * (kind === 'drache' ? 0.95 : 1), { k: 0.055, col: kind === 'drache' || kind === 'panzer' ? m : lt, bone: hb, fur: 0.22, zone: 'muzzle' }).limb([0, mb[1] - mr * 0.55, mb[2]], [0, me[1] - mr * 0.75, me[2] - mr * 0.5], mr * 0.95, mr * 0.62, { k: 0.03, col: lt, bone: hb, fur: 0.25, zone: 'muzzle' });
  if (kind === 'katze' || kind === 'luchs' || kind === 'hase') for (const s of [-1, 1]) B.ball(s * mr * 0.55, me[1] - mr * 0.18, me[2] + mr * 0.2, mr * 0.62, mr * 0.5, mr * 0.6, { k: 0.015, col: lt, bone: hb, fur: 0.25, zone: 'muzzle' });
  for (const s of [-1, 1]) B.ball(s * hr * 0.46, hc[1] + hr * 0.34, hc[2] + hr * 0.62, hr * 0.3, hr * 0.16, hr * 0.3, { k: 0.05, col: m, bone: hb, fur: 0.4, zone: 'head' }); // Brauenbogen
  if (kind === 'eber') B.ball(0, me[1], me[2] + mr * 0.2, mr * 1.05, mr * 1.0, mr * 0.35, { k: 0.02, col: arr(0x7a5148), bone: hb, fur: 0.02, zone: 'nose' });
  const top = [0, hc[1] + hr * 0.9, hc[2] - hr * 0.05]; W.head = { c: hc, r: hr, bone: hb, top };
  // Beine: vorn gerade, hinten mit Sprunggelenk
  const spl = q.splay || 0;
  for (const [s, f] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) { const x = s * (f ? q.ch * 0.62 : q.hi * 0.62), z = f ? zf : zb, hh = q.haunch && !f ? q.haunch : 1, foot = [x + s * spl, 0.004, z + (f ? 0.02 : -0.05)], hip = [x, f ? H - q.ch * 0.25 : hY - q.hi * 0.15, z];
    LEG(W, s, f, hip, foot, q.lr * (f ? 1 : 1.06), { mid: f ? [x + s * spl * 0.8, q.leg * 0.52, z - 0.03] : [x + s * spl * 0.8 + s * 0.01, q.leg * 0.6, z + 0.09 * hh], ank: f ? null : [x + s * spl, q.leg * 0.27, z - 0.1], th: f ? 1.75 : 2.35 * hh, col: m, paw, hoof: q.hoof, claw: q.claw ?? (kind === 'wolf' ? 0x2a2420 : null) }); }
  const tk = { fin: 'flosse', spike: q.scale ? q.tail : 'busch', leaf: 'busch' }[F.tail] || q.tail; tailOf(W, tk === 'busch' && F.tail === 'thin' ? 'lang' : tk, [0, hY + q.hi * 0.35, zb - q.hi * 0.75], 1.05 + st * 0.06, q.hi * 0.95, [cols[0], cols[1], cols[2], 0x3a2f28], st);
  if (F.tail === 'flame') W.flames.push({ bone: W.bones.length - 1, at: [0, hY + 0.45, zb - 0.62], s: 0.3, col: 0xff6a1c });
  if (q.ear) for (const s of [-1, 1]) EAR(W, s, B.hit(hc, [s * (q.ear[0] === 'round' ? 0.75 : 0.5), 0.85, -0.15], hr * 2), [s * (q.ear[0] === 'long' ? 0.22 : q.ear[0] === 'round' ? 0.5 : 0.36), 1, q.ear[0] === 'long' ? -0.3 : -0.08], q.ear[1], q.ear[2], q.ear[0], shade(cols[0], 0.9), 0xc99a8c, hb);
  if (F.gills) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const o = B.hit(hc, [s, 0.45 - k * 0.42, -0.45], hr * 2); W.hard.horn(o, [s, 0.55 - k * 0.45, -0.55], hr * 0.95, 0.017, cols[1], hb, { curve: [0, 0.25, -0.2], seg: 8 }); for (let i = 1; i < 6; i++) for (const e of [-1, 1]) { const t = i / 6; W.hard.horn([0, 1, 2].map(j => o[j] + [s, 0.55 - k * 0.45, -0.55][j] * hr * 0.8 * t), [s * 0.3, e, -0.35], hr * 0.3 * (1.1 - t), 0.006, mix(cols[1], 0xffd0d0, 0.3), hb, { seg: 3 }); } }
  if (kind === 'eber' || q.tusk) for (const s of [-1, 1]) W.hard.horn([s * mr * 0.85, me[1] - mr * 0.45, me[2] - mr * 0.6], [s * 0.65, 0.5, 0.5], mr * 1.6, mr * 0.2, 0xe9dcc0, hb, { curve: [0, 0.8, -0.2] });
  if (kind === 'panzer' || F.shell) { const n = 6, pr = kind === 'panzer' ? q.be * 1.12 : q.be * 1.16; for (let i = 0; i < n; i++) { const t0 = i / n, z0 = lerp(zf + q.ch * 0.5, zb - q.hi * 0.7, t0), l = (q.len + q.ch * 1.2) / n * 1.25, e = Math.sin((0.12 + t0 * 0.8) * Math.PI); W.hard.grid(20, 5, (u, w) => { const a = (u - 0.5) * 2.5, R = pr * (0.78 + 0.36 * e) + 0.02 + 0.022 * w + 0.008 * Math.pow(Math.abs(Math.sin(u * 5 * Math.PI)), 0.4); return [Math.sin(a) * R, H - q.be * 0.1 + Math.cos(a) * R * 1.02, z0 - w * l]; }, (u, w) => mix(shade(cols[1], 0.62), mix(cols[1], 0xd8c8a8, 0.35), 0.25 + 0.6 * w * Math.abs(Math.sin(u * 5 * Math.PI))), 0, { flip: true }); } }
  if (F.spikes) for (let i = 0; i < F.spikes + 3; i++) { const t = (i + 0.5) / (F.spikes + 3), z = lerp(zf + q.ch * 0.3, zb - q.hi * 0.4, t), p = B.hit([0, H, z], [0, 1, 0], 0.6), s = 0.09 + 0.09 * Math.sin(t * Math.PI); if (W.surf === 'fur') continue; W.hard.horn([0, p[1] - 0.015, z], [0, 1, -0.55], s * (0.8 + st * 0.18), 0.026, shade(cols[1], 0.8), 0, { curve: [0, 0, -0.4], tip: 0x2a211b, seg: 6 }); }
  if (F.spikes && W.surf === 'fur') W.B.limb([0, H + q.ch * 0.92, zf + 0.05], [0, hY + q.hi * 0.9, zb], 0.05, 0.035, { k: 0.06, col: arr(shade(cols[1], 0.85)), fur: 2.4, zone: 'mane', w: 1.3 });
  if (F.crystal) for (let i = 0; i < 6; i++) { const z = lerp(zf * 0.8, zb, i / 5), p = B.hit([0, H, z], [(i % 2 ? 0.35 : -0.3), 1, 0], 0.6); W.hard.crystal(p, [i % 2 ? 0.35 : -0.3, 1, -0.25], 0.13 + 0.07 * ((i * 3) % 4) / 3, 0.032, mix(cols[1], 0xbfeaff, 0.65), 0); }
  if (F.wings) for (const s of [-1, 1]) { const at = [s * q.ch * 0.55, H + q.ch * 0.65, zf * 0.55]; F.wings === 'bat' ? BAT(W, s, at, 0.78 + st * 0.08, cols[1]) : WING(W, s, at, 1.0 + st * 0.08, [cols[0], mix(cols[0], cols[2], 0.5), cols[1]]); }
  W.top = H + q.ch; W.mid = H; W.belly = H - q.be * 0.35;
  return { eye: [0.62, 0.16, kind === 'hase' || kind === 'hirsch' || kind === 'schaf' ? 0.72 : 1.05], er: hr * (kind === 'molch' ? 0.2 : 0.215) * (st === 1 ? 1.16 : 1), muzzle: [0, me[1], me[2], mr], noseR: kind === 'eber' ? 0.75 : kind === 'molch' || kind === 'drache' || kind === 'panzer' ? 0.0001 : 0.46, noseCol: kind === 'hase' ? 0xb57a74 : 0x1b1517, whisk: q.whisk, fangs: F.fangs || kind === 'drache', mouthW: kind === 'molch' ? 1.5 : 1.15, slit: q.slit };
}

function biped(W, F, X) {
  const { cols, st, D, type, name } = X; let k = X.bi || (type === 'elektro' ? 'maus' : type === 'feuer' ? 'kobold' : type === 'eis' ? 'yeti' : type === 'flug' ? 'eule' : type === 'erde' ? 'dino' : F.ears === 'round' ? 'affe' : F.ears === 'long' ? 'maus' : ['kobold', 'affe', 'maus'][D.int(0, 2)]); void name; F.kind = k;
  const q = scaleP(BI[k], 1.3), age = [[1.12, 0.86, 0.94], [1, 1, 1], [0.92, 1.1, 1.08]][st - 1], v = (a) => 1 + (D.next() - 0.5) * a; q.hd *= age[0] * v(0.1); q.leg *= age[1] * v(0.14); q.h *= age[2]; q.ch *= age[2] * v(0.12); q.be *= v(0.14); if (q.ear) q.ear[1] *= v(0.3);
  if (k === 'maus' && F.ears === 'tuft') q.ear = ['tuft', q.ear[1] * 0.62, q.ear[2]]; if (k === 'maus' && F.ears === 'pointy') q.ear = ['pointy', q.ear[1] * 0.7, q.ear[2]];
  W.surf = q.scale ? 'scale' : q.skin ? 'skin' : q.plume ? 'plume' : 'fur'; W.fur = q.fur; W.eyeP = q; const B = W.B, m = arr(cols[0]), lt = arr(cols[2]), paw = X.socks ? arr(X.socks) : m, ln = q.lean || 0.06, y0 = q.leg + q.be * 0.55, y1 = y0 + q.h * 0.5, z1 = ln * 0.9;
  B.ball(0, y0, 0, q.be, q.be * 1.05, q.be * 0.95, { k: 0.13, col: m }).limb([0, y0, 0], [0, y1, z1 * 0.7], q.be * 0.92, q.ch * 0.95, { k: 0.14, col: m }).ball(0, y1, z1 * 0.7, q.ch * 1.12, q.ch * 0.95, q.ch * 0.92, { k: 0.12, col: m, fur: F.mane ? 2 : 1, zone: F.mane ? 'mane' : 'body' });
  const hr = q.hd, hc = [0, y1 + q.ch * 0.75 + hr * 0.78, z1 + (q.lean ? 0.12 : 0.03)], hb = W.bone('head', 0, [0, y1 + q.ch * 0.5, z1 * 0.8]);
  B.limb([0, y1 + q.ch * 0.3, z1 * 0.7], [0, hc[1] - hr * 0.4, hc[2] - hr * 0.2], q.ch * 0.72, hr * 0.6, { k: 0.09, col: F.mane ? arr(cols[1]) : m, bone: hb, fur: F.mane ? 2.2 : 1, zone: 'neck' }).ball(...hc, hr * 1.02, hr * 0.94, hr * 0.98, { k: 0.06, col: m, bone: hb, fur: 0.8, zone: 'head' });
  const mr = q.mz[1], mz = [0, hc[1] - hr * 0.32, hc[2] + hr * 0.62 + q.mz[0]], skinF = q.face ? arr(mix(cols[2], k === 'yeti' ? 0x6a86a8 : 0xc08a6a, 0.55)) : k === 'eule' ? lt : q.scale || q.skin ? arr(mix(cols[0], cols[2], 0.35)) : lt;
  if (q.face) B.ball(0, hc[1] - hr * 0.08, hc[2] + hr * 0.42, hr * 0.72, hr * 0.62, hr * 0.62, { k: 0.04, col: skinF, bone: hb, fur: 0.05, zone: 'face', w: 1.4 });
  if (k !== 'eule') B.limb([0, mz[1] + mr * 0.1, hc[2] + hr * 0.5], mz, mr * 1.35, mr, { k: 0.05, col: skinF, bone: hb, fur: 0.18, zone: 'muzzle' }).ball(0, mz[1] - mr * 0.6, mz[2] - mr * 0.35, mr * 0.85, mr * 0.55, mr * 0.8, { k: 0.03, col: skinF, bone: hb, fur: 0.18, zone: 'muzzle' });
  else { for (const s of [-1, 1]) B.ball(s * hr * 0.42, hc[1], hc[2] + hr * 0.62, hr * 0.52, hr * 0.6, hr * 0.32, { k: 0.03, col: lt, bone: hb, fur: 0.35, zone: 'face', w: 1.4 }); W.hard.horn([0, hc[1] - hr * 0.05, hc[2] + hr * 0.86], [0, -0.55, 1], hr * 0.42, hr * 0.12, 0x3a342c, hb, { curve: [0, -0.6, -0.3] }); }
  for (const s of [-1, 1]) { B.ball(s * hr * 0.5, hc[1] - hr * 0.32, hc[2] + hr * 0.3, hr * 0.44, hr * 0.42, hr * 0.5, { k: 0.05, col: X.cheek ? arr(X.cheek) : q.face ? m : skinF, bone: hb, fur: 1, zone: 'cheek' }).ball(s * hr * 0.42, hc[1] + hr * 0.36, hc[2] + hr * 0.62, hr * 0.3, hr * 0.14, hr * 0.26, { k: 0.05, col: m, bone: hb, fur: 0.4, zone: 'head' });
    // Arme mit Hand
    const sh = [s * q.ch * 0.98, y1 + q.ch * 0.3, z1 * 0.7], ab = W.bone(s > 0 ? 'armL' : 'armR', 0, sh), aR = (q.armR || 1) * 0.042 * 1.3, el = [sh[0] + s * q.arm * 0.26, sh[1] - q.arm * 0.5, sh[2] + 0.02], hd = [el[0] + s * 0.01, el[1] - q.arm * 0.46, el[2] + q.arm * 0.3];
    if (k === 'eule') { W.bones.pop(); WING(W, s, sh, 0.72, [cols[0], mix(cols[0], cols[1], 0.5), cols[1]]); }
    else { B.limb(sh, el, aR * 1.35, aR, { k: 0.07, col: m, bone: ab, fur: 0.9, zone: 'arm' }).limb(el, hd, aR, aR * 0.72, { k: 0.03, col: m, bone: ab, fur: 0.8, zone: 'arm' }).ball(hd[0], hd[1] - aR * 0.4, hd[2] + aR * 0.35, aR * 0.85, aR * 0.85, aR * 0.95, { k: 0.03, col: q.face ? skinF : paw, bone: ab, fur: 0.2, zone: 'paw' });
      for (let t = -1; t <= 1; t++) { const f = [hd[0] + t * aR * 0.5, hd[1] - aR * 1.1, hd[2] + aR * 0.85]; B.limb([hd[0] + t * aR * 0.4, hd[1] - aR * 0.5, hd[2] + aR * 0.5], f, aR * 0.32, aR * 0.22, { k: 0.012, col: q.face ? skinF : paw, bone: ab, fur: 0.08, zone: 'paw' }); if (q.claw) W.hard.horn(f, [0, -1, 0.5], aR * 0.6, aR * 0.15, q.claw, ab, { seg: 4 }); } }
    const hip = [s * q.be * 0.6, y0 - q.be * 0.15, 0.0], foot = [s * q.be * 0.72, 0.004, 0.02]; LEG(W, s, 1, hip, foot, q.lr, { mid: [s * q.be * 0.78, q.leg * 0.58, 0.07], ank: [s * q.be * 0.72, q.leg * 0.24, -0.05], th: k === 'dino' ? 2.1 : 1.9, col: m, paw: k === 'eule' ? arr(0xc9a04a) : paw, claw: q.claw ?? null });
    if (q.ear) EAR(W, s, B.hit(hc, [s * (q.ear[0] === 'round' ? 1 : 0.62), q.ear[0] === 'round' ? 0.35 : 0.8, -0.12], hr * 2), [s * (q.ear[0] === 'pointy' && k !== 'maus' ? 1.1 : q.ear[0] === 'round' ? 1 : 0.42), q.ear[0] === 'round' ? 0.4 : 1, -0.15], q.ear[1], q.ear[2], q.ear[0], shade(cols[0], 0.9), 0xc48f80, hb);
    if (q.tusk) W.hard.horn([s * mr * 0.62, mz[1] - mr * 0.5, mz[2] - mr * 0.1], [s * 0.2, 1, 0.35], mr * 0.95, mr * 0.16, 0xe9dcc0, hb, { curve: [0, 0.1, -0.2] }); }
  const T = F.tail === 'thin' || F.tail === undefined ? q.tail : F.tail === 'spike' && q.scale ? 'drache' : q.tail; if (T) tailOf(W, F.tail === 'bushy' && !q.scale ? 'busch' : F.tail === 'ringed' ? 'lang' : T, [0, y0 - q.be * 0.2, -q.be * 0.8], 0.95 + st * 0.08, q.be * 0.62, [cols[0], cols[1], cols[2], 0x3a2f28], st);
  if (F.spikes && W.surf !== 'fur') for (let i = 0; i < 7; i++) { const t = i / 6, y = lerp(hc[1] - hr * 0.2, y0, t), p = B.hit([0, y, 0.0], [0, 0, -1], 0.7); W.hard.horn([0, y, p[2] + 0.015], [0, 0.5, -1], 0.08 + 0.05 * Math.sin(t * 3.1), 0.024, shade(cols[1], 0.8), t < 0.2 ? hb : 0, { curve: [0, -0.4, 0], tip: 0x2a211b, seg: 6 }); }
  if (F.wings) for (const s of [-1, 1]) (F.wings === 'bat' ? BAT : WING)(W, s, [s * q.ch * 0.5, y1 + q.ch * 0.3, -q.ch * 0.5], 0.8, F.wings === 'bat' ? cols[1] : [cols[0], cols[2], cols[1]]);
  W.head = { c: hc, r: hr, bone: hb, top: [0, hc[1] + hr * 0.92, hc[2]] }; W.top = y1 + q.ch; W.mid = y0 + 0.05; W.belly = y0; W.front = true;
  return { eye: [k === 'eule' ? 0.5 : 0.52, 0.12, 1], er: hr * (k === 'eule' ? 0.27 : 0.2) * (q.big || 1) * (st === 1 ? 1.12 : 1), muzzle: k === 'eule' ? null : [mz[0], mz[1], mz[2], mr], noseR: q.scale || q.skin ? 0.0001 : q.face ? 0.34 : 0.46, noseCol: q.face ? 0x5a4a48 : 0x1b1517, whisk: q.whisk, fangs: F.fangs || q.fangs, slit: q.slit, mouthW: 1.1 };
}

function bird(W, F, X) {
  const { cols, st, D, name } = X, hen = X.hen, raptor = st >= 2 && !hen, v = (a) => 1 + (D.next() - 0.5) * a; W.surf = 'plume'; W.fur = 0.042; F.kind = 'vogel'; const m = arr(cols[0]), lt = arr(cols[2]), B = W.B, r = 0.22 * (hen ? 1.15 : v(0.12)), y = hen ? 0.52 : 0.56; void name;
  B.ball(0, y, 0, r * 0.95, r * 0.95, r * 1.35, { k: 0.1, col: m, pitch: 0.42 }).ball(0, y + 0.02, 0.11, r * 0.86, r * 0.95, r * 0.86, { k: 0.12, col: m }).limb([0, y - 0.03, -r * 0.6], [0, y - 0.06, -r * 1.9], r * 0.7, r * 0.25, { k: 0.1, col: m });
  const hr = 0.135 * [1.12, 1, 0.98][st - 1], nk = hen ? 0.2 : raptor ? 0.13 : 0.08, hc = [0, y + r * 0.8 + nk + hr * 0.4, r * 0.9 + 0.03], hb = W.bone('head', 0, [0, y + r * 0.6, r * 0.6]);
  B.limb([0, y + r * 0.35, r * 0.5], [0, hc[1] - hr * 0.3, hc[2] - hr * 0.15], r * 0.72, hr * 0.75, { k: 0.1, col: F.mane ? arr(cols[1]) : m, bone: hb, zone: 'neck' }).ball(...hc, hr * 0.95, hr * 0.95, hr * 1.08, { k: 0.05, col: m, bone: hb, fur: 0.5, zone: 'head' });
  const bk = [0, hc[1] - hr * 0.12, hc[2] + hr * 0.85], bc = raptor ? 0xd9a53a : hen ? 0xd99a3a : mix(cols[1], 0x3a3230, 0.6), bl = hr * (raptor ? 1.05 : 0.95);
  W.hard.grid(14, 10, (u, q) => { const a = u * TAU, R = hr * 0.34 * Math.pow(1 - q, 0.72); return [Math.cos(a) * R * 0.78, bk[1] + Math.sin(a) * R + (raptor ? -q * q * hr * 0.42 : -q * hr * 0.12), bk[2] - hr * 0.12 + q * bl]; }, (u, q) => mix(bc, shade(bc, 0.35), sm(0.55, 1, q)), hb, { flip: false }); W.hard.grid(12, 6, (u, q) => { const a = u * TAU, R = hr * 0.21 * Math.pow(1 - q, 0.7); return [Math.cos(a) * R, bk[1] - hr * 0.21 + Math.sin(a) * R * 0.6, bk[2] - hr * 0.1 + q * bl * 0.72]; }, shade(bc, 0.75), hb);
  if (hen) { for (let i = 0; i < 5; i++) W.hard.ball(0, hc[1] + hr * (0.95 + 0.2 * Math.sin(i * 1.3)), hc[2] + hr * (0.6 - i * 0.3), hr * 0.1, hr * 0.32, hr * 0.2, 0xa8241c, hb, 10); for (const s of [-1, 1]) W.hard.ball(s * hr * 0.22, bk[1] - hr * 0.55, bk[2] - hr * 0.05, hr * 0.13, hr * 0.32, hr * 0.13, 0xa8241c, hb, 10); }
  for (const s of [-1, 1]) { const b = W.bone('leg' + W.legs.length, 0, [s * 0.09, y - r * 0.55, 0.02]), kn = W.bone('knee' + W.legs.length, b, [s * 0.09, 0.26, -0.04]); W.legs.push([b, kn]); const lc = arr(hen || raptor ? 0xc8952f : 0x6a5444); B.limb([s * 0.085, y - r * 0.45, 0.02], [s * 0.09, 0.27, -0.03], 0.075, 0.03, { k: 0.08, col: m, bone: b, zone: 'leg', fur: 0.8 }).limb([s * 0.09, 0.27, -0.03], [s * 0.09, 0.03, 0.03], 0.019, 0.016, { k: 0.01, col: lc, bone: kn, fur: 0, zone: 'shin' }); for (const [ax, l] of [[-0.55, 0.1], [0, 0.125], [0.55, 0.1], [Math.PI, 0.07]]) { const e = [s * 0.09 + Math.sin(ax) * l, 0.012, 0.03 + Math.cos(ax) * l]; B.limb([s * 0.09, 0.024, 0.03], e, 0.016, 0.011, { k: 0.01, col: lc, bone: kn, fur: 0, zone: 'shin' }); W.hard.horn(e, [Math.sin(ax), -0.1, Math.cos(ax)], 0.045, 0.009, 0x1e1a18, kn, { curve: [0, -0.6, 0], seg: 4 }); }
    WING(W, s, [s * r * 0.72, y + r * 0.45, 0.06], (hen ? 0.7 : 0.95) + st * 0.08, [cols[0], mix(cols[0], cols[1], 0.55), cols[1]], 0, hen ? 0.5 : 0.42); }
  tailOf(W, 'feder', [0, y - 0.04, -r * 1.5], 0.95, 0.2, [cols[0], mix(cols[0], cols[1], 0.5), cols[2], cols[1]], st);
  W.head = { c: hc, r: hr, bone: hb, top: [0, hc[1] + hr * 0.92, hc[2] - hr * 0.1] }; W.top = y + r; W.mid = y; W.belly = y - 0.02; if (hen) F.crest = null;
  void lt; return { eye: [0.95, 0.18, 0.62], er: hr * 0.21 * (st === 1 ? 1.15 : 1), nose: false, slit: 0, sclera: raptor ? 0xd8a030 : 0x2a2018 };
}

function fish(W, F, X) {
  const { cols, st, D } = X; F.kind = 'fisch'; W.surf = 'scale'; W.scl = 30; W.fur = 0.05; const m = arr(cols[0]), B = W.B, y = 0.78, L = 1.08, hi = 0.24 * (1 + (D.next() - 0.5) * 0.35), wd = 0.15; const pts = [[0, y, 0.52, 0.6], [0, y + 0.01, 0.3, 0.96], [0, y, 0.05, 1], [0, y, -0.2, 0.72], [0, y, -0.42, 0.36], [0, y, -0.54, 0.24]];
  const tb = W.bone('tail', 0, [0, y, -0.16]), t2 = W.bone('tail2', tb, [0, y, -0.4]), hb = W.bone('head', 0, [0, y, 0.3]);
  pts.forEach((p, i) => B.ball(p[0], p[1], p[2], wd * (0.35 + 0.65 * p[3]), hi * p[3], 0.2, { k: 0.12, col: m, bone: i < 2 ? hb : i < 4 ? 0 : i < 5 ? tb : t2, zone: i < 2 ? 'head' : 'body', fur: i < 1 ? 0.2 : 1 })); B.ball(0, y - 0.05, 0.6, 0.07, 0.07, 0.07, { k: 0.08, col: arr(cols[2]), bone: hb, fur: 0, zone: 'muzzle' });
  FIN(W, [0, y + hi * 0.86, 0.26], [0, y + hi * 0.5, -0.34], [0, 1, -0.55], (u) => 0.24 * Math.sin(Math.pow(u, 0.6) * Math.PI) + 0.015, cols[1], 0, { rays: 12 }); FIN(W, [0, y - hi * 0.8, 0.02], [0, y - hi * 0.42, -0.34], [0, -1, -0.5], (u) => 0.16 * Math.sin(Math.pow(u, 0.6) * Math.PI) + 0.01, cols[1], 0, { rays: 8 });
  for (const s of [-1, 1]) FIN(W, [0, y + s * 0.01, -0.58], [0, y + s * hi * 0.25, -0.52], [0, s * 1.05, -1], (u) => (0.36 + st * 0.03) * (0.55 + 0.45 * u), cols[1], t2, { rays: 9, curl: 0.05 });
  for (const s of [-1, 1]) { const b = W.bone(s > 0 ? 'wingL' : 'wingR', 0, [s * wd * 0.86, y - 0.06, 0.2]); FIN(W, [s * wd * 0.84, y - 0.03, 0.24], [s * wd * 0.8, y - 0.12, 0.12], [s * 0.9, -0.35, -0.5], () => 0.27, cols[1], b, { rays: 7 }); }
  W.head = { c: [0, y + 0.02, 0.4], r: 0.15, bone: hb, top: [0, y + hi * 0.8, 0.3] }; if (F.crest === 'fin') F.crest = null; W.top = y + hi; W.mid = y; W.belly = y - 0.04; void L;
  return { eye: [1, 0.22, 0.52], er: 0.05 * (st === 1 ? 1.2 : 1), muzzle: [0, y - 0.05, 0.6, 0.06], noseR: 0.0001, mouthY: 0.35, mouthW: 1.0, slit: 0, sclera: 0xd8c890, sink: 0.55 };
}

function serpent(W, F, X) {
  const { cols, st, D } = X; F.kind = 'schlange'; const eis = X.type === 'eis' || X.type === 'wasser' || true; void eis; W.surf = 'scale'; W.scl = 24; W.fur = 0.05; const m = arr(cols[0]), B = W.B, n = 15, r0 = 0.15 * (1 + (D.next() - 0.5) * 0.2), P = [];
  for (let i = 0; i <= n; i++) { const t = i / n; const up = t < 0.36 ? 1 - Math.pow(t / 0.36, 1.7) : 0; P.push([Math.sin(t * 7.2 - 0.5) * 0.33 * sm(0.2, 0.55, t), 0.13 + up * 0.92, 0.2 + (1 - t) * 0.1 - sm(0.12, 1, t) * 1.45 + Math.sin(t * 9) * 0.08 * (t < 0.36 ? 1 : 0.2), r0 * (t < 0.12 ? 0.82 + t * 1.5 : 1.02 - Math.pow((t - 0.12) / 0.88, 1.6) * 0.86)]); }
  const hb = W.bone('head', 0, P[1].slice(0, 3)), tb = W.bone('tail', 0, P[9].slice(0, 3)), t2 = W.bone('tail2', tb, P[12].slice(0, 3)); B.chain(P, { k: 0.05, col: m, zone: 'body' }, P.map((_, i) => i < 1 ? hb : i < 9 ? 0 : i < 12 ? tb : t2));
  const hr = 0.155, hc = [P[0][0], P[0][1] + 0.05, P[0][2] + 0.09], mz = [hc[0], hc[1] - hr * 0.3, hc[2] + hr * 1.2]; B.ball(...hc, hr * 0.98, hr * 0.8, hr * 1.1, { k: 0.08, col: m, bone: hb, zone: 'head', fur: 0.7 }).limb([hc[0], hc[1] - hr * 0.2, hc[2] + hr * 0.4], mz, hr * 0.68, hr * 0.46, { k: 0.05, col: m, bone: hb, zone: 'muzzle', fur: 0.45 }).ball(mz[0], mz[1] - hr * 0.3, mz[2] - hr * 0.3, hr * 0.5, hr * 0.25, hr * 0.7, { k: 0.03, col: arr(cols[2]), bone: hb, zone: 'muzzle', fur: 0.3 });
  for (const s of [-1, 1]) { B.ball(hc[0] + s * hr * 0.55, hc[1] + hr * 0.38, hc[2] + hr * 0.5, hr * 0.32, hr * 0.15, hr * 0.42, { k: 0.04, col: m, bone: hb, zone: 'head', fur: 0.6 }); FIN(W, [hc[0] + s * hr * 0.75, hc[1] + hr * 0.4, hc[2] - hr * 0.3], [hc[0] + s * hr * 0.75, hc[1] - hr * 0.5, hc[2] - hr * 0.3], [s * 0.85, 0.15, -0.6], () => hr * (1.5 + st * 0.2), cols[1], hb, { rays: 5 }); }
  for (let i = 2; i < n - 1; i++) { const a = P[i], b = P[i + 1], up = i < 4 ? [0, 0.25, -1] : [0, 1, -0.2], off = (p) => [p[0] + up[0] * p[3] * 0.9, p[1] + up[1] * p[3] * 0.9, p[2] + up[2] * p[3] * 0.9]; FIN(W, off(a), off(b), up, () => 0.09 + 0.06 * Math.sin(i / n * Math.PI), cols[1], i < 9 ? 0 : i < 12 ? tb : t2, { rays: 2 }); }
  const e = P[n]; for (const s of [-1, 1]) FIN(W, [e[0], e[1], e[2] + 0.06], [e[0] + s * 0.02, e[1], e[2]], [s * 0.7, 0.12, -1], () => 0.3, cols[1], t2, { rays: 6 });
  W.head = { c: hc, r: hr, bone: hb, top: [hc[0], hc[1] + hr * 0.78, hc[2]] }; W.top = 1; W.mid = 0.45; W.belly = 0.2; W.serp = P;
  return { eye: [0.85, 0.32, 0.85], er: hr * 0.21, muzzle: [mz[0], mz[1], mz[2], hr * 0.45], noseR: 0.0001, mouthY: 0.45, mouthW: 1.4, fangs: true, slit: 1 };
}

function golem(W, F, X) {
  const { cols, st, D } = X; F.kind = 'golem'; W.surf = 'rock'; W.fur = 0.05; W.B.noise = 0.016; W.moss = X.type === 'pflanze' || D.next() < 0.5 ? 0.9 : 0.25; const m = arr(cols[0]), d = arr(shade(cols[0], 0.78)), B = W.B, s0 = 1 + (st - 1) * 0.05, r = () => (D.next() - 0.5), rock = (x, y, z, a, b, c, o = {}) => { B.ball(x, y, z, a, b, c, { k: 0.035, col: D.next() < 0.5 ? m : d, pitch: r() * 0.8, ...o }); };
  rock(0, 0.72, 0, 0.36 * s0, 0.32, 0.29); rock(0.18, 0.92, -0.1, 0.24, 0.2, 0.22); rock(-0.2, 0.9, -0.06, 0.23, 0.2, 0.22); rock(0.02, 0.5, 0.02, 0.27, 0.18, 0.24); rock(-0.12, 0.72, 0.2, 0.15, 0.13, 0.1); rock(0.15, 0.62, 0.2, 0.13, 0.1, 0.1);
  const hc = [0, 1.14, 0.12], hr = 0.2, hb = W.bone('head', 0, [0, 1.0, 0.05]); rock(...hc, hr, hr * 0.8, hr * 0.92, { bone: hb, zone: 'head' }); rock(0, hc[1] + hr * 0.42, hc[2] + hr * 0.55, hr * 0.95, hr * 0.22, hr * 0.42, { bone: hb, zone: 'head', col: d, pitch: 0 }); rock(0, hc[1] - hr * 0.55, hc[2] + hr * 0.35, hr * 0.72, hr * 0.32, hr * 0.62, { bone: hb, zone: 'head', col: m, pitch: 0 });
  for (const s of [-1, 1]) { const ab = W.bone(s > 0 ? 'armL' : 'armR', 0, [s * 0.38, 0.92, 0]); rock(s * 0.43, 0.94, 0, 0.17, 0.16, 0.17, { bone: ab }); rock(s * 0.5, 0.68, 0.03, 0.115, 0.16, 0.12, { bone: ab }); rock(s * 0.53, 0.41, 0.08, 0.165, 0.19, 0.17, { bone: ab }); for (let t = -1; t <= 1; t++) rock(s * 0.53 + t * 0.09, 0.23, 0.15, 0.055, 0.09, 0.06, { bone: ab });
    const lb = W.bone('leg' + W.legs.length, 0, [s * 0.18, 0.4, 0]); W.legs.push([lb, lb]); rock(s * 0.2, 0.3, 0, 0.14, 0.16, 0.14, { bone: lb }); rock(s * 0.21, 0.1, 0.05, 0.16, 0.1, 0.2, { bone: lb }); }
  for (let i = 0; i < 5 + st * 2; i++) { const a = (D.next() - 0.5) * 2.4, p = B.hit([0, 0.85, -0.05], [Math.sin(a), 0.9, -0.35 - D.next() * 0.7], 0.8); W.hard.crystal(p, [Math.sin(a), 1, -0.5], 0.12 + D.next() * 0.16, 0.03 + D.next() * 0.022, mix(cols[1], F.glow ? 0xffa040 : 0xbfeaff, 0.5), 0); }
  W.head = { c: hc, r: hr, bone: hb, top: [0, hc[1] + hr * 0.75, hc[2]] }; W.top = 1.05; W.mid = 0.7; W.belly = -1; F.spikes = 0; F.shell = false;
  return { eye: [0.42, 0.02, 1], er: hr * 0.155, nose: false, slit: 0, glow: 0.9, iris: F.glow ? 0xffb040 : 0x8fe0f0, sclera: 0x1a1614 };
}

function insect(W, F, X) {
  const { cols, st, D, type } = X, bee = F.wings === 'insect' || X.bee; F.kind = bee ? 'biene' : 'kaefer'; W.surf = bee ? 'fur' : 'skin'; W.fur = bee ? 0.05 : 0.02; const B = W.B, m = arr(cols[0]), d = arr(mix(cols[1], 0x1a1612, 0.78)), y = 0.44; void type;
  if (bee) { B.ball(0, y - 0.02, -0.32, 0.2, 0.19, 0.31, { k: 0.05, col: m, pitch: 0.25, fur: 0.7, zone: 'abdomen' }).ball(0, y + 0.05, 0.02, 0.185, 0.18, 0.18, { k: 0.05, col: m, fur: 1.4, zone: 'body' }); }
  else { B.ball(0, y - 0.03, -0.24, 0.25, 0.16, 0.36, { k: 0.04, col: d, fur: 0, zone: 'abdomen' }).ball(0, y, 0.1, 0.23, 0.165, 0.16, { k: 0.04, col: m, fur: 0.1, zone: 'body' }); for (const s of [-1, 1]) W.hard.grid(14, 16, (u, v) => { const a = u * 1.68, z = 0.1 - v * 0.74, e = Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.42) / 0.6, 2))) || 0.02; return [s * Math.sin(a) * (0.285 * e + 0.004) + s * 0.003, y - 0.02 + Math.cos(a) * (0.235 * e + 0.004), z]; }, (u, v) => { const sp = F.pattern === 'spots' && [[0.35, 0.3], [0.62, 0.5], [0.3, 0.68]].some(([a, b]) => Math.hypot((u - a) * 1.1, (v - b)) < 0.095); return sp ? shade(cols[1], 0.5) : mix(cols[0], shade(cols[0], 0.5), Math.pow(u, 3) * 0.6 + (Math.abs(Math.sin(u * 28)) > 0.96 ? 0.35 : 0)); }, 0, { flip: s < 0 }); }
  const hr = 0.125, hc = [0, y + 0.03, bee ? 0.27 : 0.33], hb = W.bone('head', 0, [0, y, bee ? 0.17 : 0.24]); B.ball(...hc, hr * 1.05, hr * 0.95, hr * 0.85, { k: 0.03, col: bee ? d : m, bone: hb, fur: bee ? 0.4 : 0, zone: 'head' });
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const z = 0.13 - i * 0.14, b = W.bone('leg' + W.legs.length, 0, [s * 0.13, y - 0.1, z]); W.legs.push([b, b]); const k = [s * 0.32, y + 0.02, z + (1 - i) * 0.1], f = [s * 0.43, 0.02, z + (1 - i) * 0.18]; B.chain([[s * 0.12, y - 0.1, z, 0.03], [...k, 0.024], [...f, 0.013], [f[0] + s * 0.05, 0.012, f[2] + 0.02, 0.01]], { k: 0.014, col: d, bone: b, fur: bee ? 0.15 : 0, zone: 'shin' }); }
  for (const s of [-1, 1]) { W.hard.grid(6, 14, (u, v) => { const a = u * TAU, r = 0.0075 * (1 - v * 0.35) + (v > 0.86 ? 0.008 : 0); return [s * (0.05 + v * 0.14) + Math.cos(a) * r, hc[1] + hr * 0.75 + Math.sin(v * 2) * 0.19 + Math.sin(a) * r, hc[2] + 0.04 + v * 0.17]; }, 0x1c1612, hb); W.hard.horn([s * 0.05, hc[1] - hr * 0.55, hc[2] + hr * 0.6], [s * 0.25, -0.35, 1], bee ? 0.05 : 0.11, 0.016, 0x1c1612, hb, { curve: [-s * 0.7, 0, 0], seg: 5 }); }
  if (F.horns) W.hard.horn([0, hc[1] + hr * 0.4, hc[2] + hr * 0.5], [0, 0.75, 1], 0.26 + st * 0.06, 0.035, shade(cols[1], 0.6), hb, { curve: [0, 0.6, -0.1], tip: 0x120e0c });
  if (bee) for (const s of [-1, 1]) { const at = [s * 0.08, y + 0.2, 0.02], b = W.bone(s > 0 ? 'wingL' : 'wingR', 0, at); for (const [l, w, a, yy] of [[0.62, 0.2, 0.35, 0.02], [0.42, 0.15, 0.75, -0.01]]) W.thinOf('glass').grid(8, 12, (u, v) => { const wd = w * Math.pow(Math.sin(Math.pow(v, 0.6) * Math.PI * 0.95 + 0.04), 0.7), dx = Math.cos(a), dz = -Math.sin(a), q = (u - 0.35) * wd; return [at[0] + s * (dx * l * v - dz * q * -1 * 0.6), at[1] + yy + v * 0.14, at[2] + dz * l * v - q]; }, 0xdfeaf0, b, { q: (u, v) => [u, v] }); }
  W.head = { c: hc, r: hr, bone: hb, top: [0, hc[1] + hr * 0.9, hc[2]] }; W.top = y + 0.2; W.mid = y; W.belly = -1; F.spikes = 0; F.crest = null; void D;
  return { eye: [0.85, 0.12, 0.62], er: hr * 0.46, nose: false, slit: 0, iris: mix(cols[1], 0x3a1812, 0.7), sclera: 0x1a0f0c, sink: 0.55, open: 1.3, bug: true };
}

function sprout(W, F, X) {
  const { cols, st, D } = X, sort = X.sprout || 'knospe'; F.kind = sort; W.surf = 'skin'; W.fur = 0.02; const m = arr(cols[0]), lt = arr(cols[2]), B = W.B;
  if (sort === 'kaktus') { const h = 0.95 + st * 0.05; B.limb([0, 0.18, 0], [0, h, 0], 0.24, 0.2, { k: 0.05, col: m }); for (const s of [-1, 1]) { const ab = W.bone(s > 0 ? 'armL' : 'armR', 0, [s * 0.2, 0.55, 0]); B.chain([[s * 0.16, 0.55, 0, 0.075], [s * 0.38, 0.57, 0, 0.08], [s * 0.42, 0.82, 0, 0.066]], { k: 0.04, col: m, bone: ab }); const lb = W.bone('leg' + W.legs.length, 0, [s * 0.1, 0.12, 0]); W.legs.push([lb, lb]); B.ball(s * 0.12, 0.07, 0.04, 0.1, 0.075, 0.13, { k: 0.04, col: arr(shade(cols[0], 0.7)), bone: lb }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; for (let j = 0; j < 8; j++) { const y = 0.22 + j * (h - 0.1) / 8 + (i % 2) * 0.05, p = B.hit([0, y, 0], [Math.sin(a), 0, Math.cos(a)], 0.6); if (Math.cos(a) > 0.55 && y > h - 0.42 && y < h - 0.02) continue; for (let k = 0; k < 3; k++) W.hard.horn(p, [Math.sin(a) + (k - 1) * 0.4 * Math.cos(a), 0.35 - k * 0.2, Math.cos(a) - (k - 1) * 0.4 * Math.sin(a)], 0.06, 0.004, 0xe9dfc0, 0, { seg: 3 }); } } for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; LEAF(W, [0, h + 0.17, 0], [Math.sin(a) * 0.8, 0.8, Math.cos(a) * 0.8], 0.17, 0.09, 0xd8567a, 0, 0.3, 0xf4b8c4); }
    const hb = W.bone('head', 0, [0, h - 0.3, 0]); W.head = { c: [0, h - 0.2, 0], r: 0.21, bone: hb, top: [0, h + 0.2, 0] }; F.crest = null; W.top = h; W.mid = 0.5; W.belly = -1; return { eye: [0.42, 0.06, 1], er: 0.045, muzzle: [0, h - 0.29, 0.1, 0.09], noseR: 0.0001, mouthY: 0.2, mouthW: 0.7, slit: 0 }; }
  const pilz = sort === 'pilz' || F.pattern === 'spots', h = pilz ? 0.52 : 0.42, r = 0.235; const skin = pilz ? arr(mix(0xe9dcc2, cols[2], 0.4)) : m;
  B.ball(0, 0.15 + h * 0.4, 0, r, h * 0.62, r * 0.98, { k: 0.12, col: skin }).ball(0, 0.15 + h * 0.3, 0.05, r * 0.85, h * 0.45, r * 0.9, { k: 0.1, col: pilz ? skin : lt });
  const hr = 0.205 * [1.1, 1, 0.95][st - 1], hc = [0, 0.15 + h + hr * 0.45, 0.05], hb = W.bone('head', 0, [0, 0.1 + h, 0]); B.ball(...hc, hr * 1.05, hr * 0.9, hr, { k: 0.08, col: skin, bone: hb, zone: 'head' }).ball(0, hc[1] - hr * 0.3, hc[2] + hr * 0.7, hr * 0.5, hr * 0.36, hr * 0.42, { k: 0.06, col: pilz ? skin : lt, bone: hb, zone: 'muzzle' });
  for (const s of [-1, 1]) { const ab = W.bone(s > 0 ? 'armL' : 'armR', 0, [s * r * 0.85, 0.15 + h * 0.66, 0.05]); B.chain([[s * r * 0.82, 0.15 + h * 0.66, 0.05, 0.05], [s * r * 1.35, 0.15 + h * 0.38, 0.1, 0.038], [s * r * 1.4, 0.15 + h * 0.18, 0.18, 0.045]], { k: 0.04, col: skin, bone: ab, zone: 'arm' }); LEG(W, s, 1, [s * r * 0.5, 0.17, 0.02], [s * r * 0.62, 0.004, 0.05], 0.058, { mid: [s * r * 0.6, 0.1, 0.05], th: 1.3, col: skin, paw: arr(shade(pilz ? 0xbfa682 : cols[0], 0.75)) }); }
  if (pilz) { const cy = hc[1] + hr * 0.55, R = 0.42 + st * 0.05; W.hard.grid(110, 34, (u, v) => { const a = u * TAU, b = v * Math.PI * 0.53, k = 1 + 0.03 * Math.sin(a * 5 + 1); return [Math.sin(a) * Math.sin(b) * R * k, cy + Math.cos(b) * R * 0.72 - 0.03 * v * v, -0.01 + Math.cos(a) * Math.sin(b) * R * k]; }, (u, v) => { for (let i = 0; i < 16; i++) { const uu = (i * 0.618) % 1, vv = 0.14 + ((i * 0.37) % 1) * 0.78, du = Math.min(Math.abs(u - uu), 1 - Math.abs(u - uu)) * Math.max(0.15, v) * 6, dv = (v - vv) * 1.7; if (du * du + dv * dv < 0.012 + 0.008 * (i % 3)) return 0xf0e6d2; } return mix(cols[0], shade(cols[0], 0.55), Math.pow(v, 3)); }, hb, { flip: true }); W.hard.grid(60, 4, (u, v) => { const a = u * TAU, rr = lerp(R * 1.0, hr * 0.7, v); return [Math.sin(a) * rr, cy - 0.055 + 0.1 * v + 0.012 * (Math.round(u * 60) % 2), -0.01 + Math.cos(a) * rr]; }, (u) => (Math.round(u * 60) % 2 ? 0xe6d8bc : 0xb59f7c), hb, { flip: true }); F.crest = null; W.head = { c: hc, r: hr, bone: hb, top: [0, cy + R * 0.7, 0] }; }
  else { W.head = { c: hc, r: hr, bone: hb, top: [0, hc[1] + hr * 0.85, hc[2] - hr * 0.1] }; const n = 12 + st * 4; for (let ring = 0; ring < (F.mane || st > 1 ? 2 : 1); ring++) for (let i = 0; i < n; i++) { const a = (i + ring * 0.5) / n * TAU; LEAF(W, [Math.sin(a) * 0.12, 0.17 + h * 0.86 - ring * 0.05, Math.cos(a) * 0.12], [Math.sin(a), 0.32 - ring * 0.3, Math.cos(a)], 0.3 + ring * 0.06, 0.13, mix(cols[1], 0x5f9a3e, 0.45 + D.next() * 0.3), 0, 0.65); } if (!F.crest || F.crest === 'leaf') F.crest = 'leaf'; }
  if (F.tail) for (let i = -1; i <= 1; i++) LEAF(W, [0, 0.24, -0.2], [i * 0.5, 0.45, -1], 0.42, 0.17, mix(cols[1], 0x5f9a3e, 0.5), 0, 0.3);
  W.top = 0.15 + h; W.mid = 0.3; W.belly = pilz ? -1 : 0.25;
  return { eye: [0.5, 0.08, 1], er: hr * 0.2 * (st === 1 ? 1.15 : 1), muzzle: [0, hc[1] - hr * 0.32, hc[2] + hr * 0.72, hr * 0.38], noseR: 0.0001, mouthY: 0.32, mouthW: 0.9, slit: 0 };
}

function wisp(W, F, X) { // Geistwesen: fließender Leib ohne Beine, der in Schwaden ausläuft
  const { cols, st, D } = X; F.kind = 'geist'; W.surf = 'spirit'; W.fur = 0.05; const m = arr(mix(cols[0], cols[2], 0.25)), B = W.B, y = 0.98; B.noise = 0.004;
  B.ball(0, y - 0.18, -0.02, 0.22, 0.25, 0.2, { k: 0.12, col: m, fur: 0.4 }); const tb = W.bone('tail', 0, [0, y - 0.35, -0.05]), t2 = W.bone('tail2', tb, [0, y - 0.55, -0.18]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, l = 0.4 + D.next() * 0.35; B.chain([[Math.sin(a) * 0.1, y - 0.3, Math.cos(a) * 0.09 - 0.02, 0.1], [Math.sin(a) * 0.17, y - 0.3 - l * 0.5, Math.cos(a) * 0.12 - 0.1, 0.06], [Math.sin(a + 0.4) * 0.2, y - 0.3 - l, Math.cos(a) * 0.12 - 0.26, 0.012]], { k: 0.06, col: arr(mix(cols[0], cols[1], 0.35)), fur: 0, zone: 'veil' }, [tb, t2]); }
  const hr = 0.2, hc = [0, y + 0.13, 0.05], hb = W.bone('head', 0, [0, y, 0]); B.ball(...hc, hr * 1.05, hr * 0.95, hr, { k: 0.09, col: m, bone: hb, zone: 'head', fur: 0.7 });
  if (X.skull) B.ball(0, hc[1] + 0.01, hc[2] + hr * 0.3, hr * 0.86, hr * 0.85, hr * 0.82, { k: 0.02, col: arr(0xe6dfcc), bone: hb, zone: 'face', fur: 1, w: 2 });
  for (const s of [-1, 1]) { const ab = W.bone(s > 0 ? 'armL' : 'armR', 0, [s * 0.2, y - 0.1, 0.03]); B.chain([[s * 0.17, y - 0.1, 0.02, 0.055], [s * 0.35, y - 0.2, 0.09, 0.045], [s * 0.42, y - 0.36, 0.17, 0.014]], { k: 0.05, col: m, bone: ab, fur: 0.2, zone: 'veil' }); if (!X.skull) B.chain([[s * hr * 0.55, hc[1] + hr * 0.6, hc[2], 0.06], [s * hr * 1.0, hc[1] + hr * 1.5, hc[2] - 0.05, 0.035], [s * hr * 1.35, hc[1] + hr * 2.1, hc[2] - 0.16, 0.007]], { k: 0.04, col: m, bone: hb, fur: 0.2, zone: 'veil' }); }
  W.head = { c: hc, r: hr, bone: hb, top: [0, hc[1] + hr * 0.85, hc[2]] }; W.top = y; W.mid = y - 0.2; W.belly = -1; F.spikes = 0; void st;
  return { eye: [0.42, 0.02, 1], er: hr * (X.skull ? 0.24 : 0.21), nose: false, slit: 0.4, glow: 1.1, iris: mix(cols[2], 0xfff0c0, 0.4), sclera: 0x120a1e, lid: shade(cols[0], 0.6) };
}
function octo(W, F, X) { const { cols } = X; F.kind = 'krake'; W.surf = 'skin'; W.fur = 0.02; const B = W.B, m = arr(cols[0]), y = 0.72; B.ball(0, y + 0.2, -0.08, 0.25, 0.3, 0.28, { k: 0.1, col: m, pitch: -0.35 }).ball(0, y - 0.06, 0.03, 0.2, 0.17, 0.2, { k: 0.1, col: m }); const hb = W.bone('head', 0, [0, y - 0.1, 0]);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, b = W.bone('leg' + W.legs.length, 0, [Math.sin(a) * 0.1, y - 0.2, Math.cos(a) * 0.1]); W.legs.push([b, b]); const P = []; for (let j = 0; j <= 8; j++) { const t = j / 8, R = 0.09 + t * 0.52, aa = a + Math.sin(t * 3.4 + i) * 0.32; P.push([Math.sin(aa) * R, Math.max(0.03, (y - 0.17) * Math.pow(1 - t, 1.5)) + (t > 0.75 ? (t - 0.75) * 0.7 * ((i % 2) + 0.3) : 0), Math.cos(aa) * R, 0.062 * (1 - t * 0.86)]); } B.chain(P, { k: 0.03, col: m, bone: b, zone: 'leg' }); for (let j = 1; j < 8; j++) for (const s of [-1, 1]) W.hard.ball(P[j][0] + Math.cos(a) * s * P[j][3] * 0.45, P[j][1] - P[j][3] * 0.78, P[j][2] - Math.sin(a) * s * P[j][3] * 0.45, P[j][3] * 0.34, P[j][3] * 0.2, P[j][3] * 0.34, mix(cols[2], 0xe0a0a8, 0.3), b, 8); }
  W.head = { c: [0, y + 0.02, 0.02], r: 0.2, bone: hb, top: [0, y + 0.5, -0.1] }; W.top = 1; W.mid = 0.6; W.belly = -1; F.spikes = 0; return { eye: [0.8, 0.28, 0.72], er: 0.055, nose: false, slit: 0.1, sink: 0.25, sclera: 0xd8c08a }; }
function slime(W, F, X) { const { cols, D } = X; F.kind = 'schleim'; W.surf = 'slime'; W.fur = 0.01; const B = W.B, m = arr(cols[0]); B.noise = 0.003; B.ball(0, 0.3, 0, 0.42, 0.34, 0.4, { k: 0.14, col: m }).ball(0, 0.52, 0.02, 0.27, 0.27, 0.27, { k: 0.18, col: m }).ball(0, 0.09, 0, 0.52, 0.1, 0.5, { k: 0.12, col: arr(shade(cols[0], 0.8)) }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + D.next(); B.ball(Math.sin(a) * 0.5, 0.05, Math.cos(a) * 0.48, 0.09 + D.next() * 0.05, 0.055, 0.1, { k: 0.1, col: arr(shade(cols[0], 0.8)) }); }
  const hb = W.bone('head', 0, [0, 0.35, 0]); if (F.spikes) for (let i = 0; i < 26; i++) { const a = i * 2.4, e = 0.25 + (i / 26) * 1.15, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; if (d[2] > 0.6 && d[1] < 0.8) continue; W.hard.horn(B.hit([0, 0.35, 0], d, 0.9), d, 0.13, 0.026, mix(cols[0], 0x24381a, 0.5), 0, { tip: 0xd8e0a0, seg: 5 }); } W.head = { c: [0, 0.5, 0], r: 0.27, bone: hb, top: [0, 0.8, 0] }; W.top = 0.8; W.mid = 0.3; W.belly = -1; F.spikes = 0; return { eye: [0.4, 0.05, 1], er: 0.05, muzzle: [0, 0.4, 0.14, 0.12], noseR: 0.0001, mouthY: 0.15, mouthW: 0.7, slit: 0 }; }
function frog(W, F, X) { const { cols, st } = X; F.kind = 'frosch'; W.surf = 'skin'; W.fur = 0.02; const B = W.B, m = arr(cols[0]), lt = arr(cols[2]); B.ball(0, 0.36, -0.06, 0.29, 0.23, 0.34, { k: 0.12, col: m, pitch: 0.5 }).ball(0, 0.3, 0.08, 0.26, 0.19, 0.24, { k: 0.1, col: lt }); const hb = W.bone('head', 0, [0, 0.45, 0.05]), hc = [0, 0.56, 0.17]; B.ball(...hc, 0.275, 0.15, 0.25, { k: 0.08, col: m, bone: hb, zone: 'head' }).ball(0, 0.5, 0.2, 0.26, 0.09, 0.23, { k: 0.04, col: lt, bone: hb, zone: 'muzzle' });
  for (const s of [-1, 1]) { B.ball(s * 0.15, 0.7, 0.16, 0.088, 0.085, 0.09, { k: 0.04, col: m, bone: hb, zone: 'head' }); const l1 = W.bone('leg' + W.legs.length, 0, [s * 0.2, 0.32, 0.12]); W.legs.push([l1, l1]); B.chain([[s * 0.19, 0.33, 0.12, 0.062], [s * 0.3, 0.18, 0.1, 0.045], [s * 0.27, 0.03, 0.2, 0.035]], { k: 0.04, col: m, bone: l1, zone: 'leg' }); const l2 = W.bone('leg' + W.legs.length, 0, [s * 0.22, 0.26, -0.22]); W.legs.push([l2, l2]); B.chain([[s * 0.2, 0.28, -0.24, 0.1], [s * 0.42, 0.34, -0.02, 0.085], [s * 0.36, 0.1, -0.26, 0.05], [s * 0.42, 0.03, -0.08, 0.035]], { k: 0.04, col: m, bone: l2, zone: 'leg' }); for (const [fx, fz, b] of [[s * 0.27, 0.2, l1], [s * 0.42, -0.08, l2]]) for (let t = -1; t <= 1; t++) { B.limb([fx, 0.025, fz], [fx + t * 0.075, 0.016, fz + 0.13], 0.018, 0.012, { k: 0.015, col: m, bone: b, zone: 'paw' }).ball(fx + t * 0.078, 0.018, fz + 0.14, 0.022, 0.014, 0.022, { k: 0.01, col: m, bone: b, zone: 'paw' }); } }
  W.head = { c: hc, r: 0.2, bone: hb, top: [0, 0.71, 0.12] }; W.top = 0.6; W.mid = 0.4; W.belly = 0.3; void st; W.eyeAt = (s) => [s * 0.15, 0.71, 0.16]; F.spikes = 0; return { eye: [0.5, 0.5, 1], er: 0.075, muzzle: [0, 0.5, 0.24, 0.17], noseR: 0.0001, mouthY: -0.02, mouthW: 1.75, slit: 0 }; }

// 3D-Modell-Arten (früher Spielzeugfiguren) → Bauplan und Merkmale
const MODEL = {
  hutzel: ['sprout', { pattern: 'spots' }], hutzelhut: ['sprout', { pattern: 'spots' }], pilzkoenig: ['sprout', { pattern: 'spots', tail: 'leaf' }], alpuff: ['quad', { ears: 'round', mane: true, tail: 'bushy' }], alpakron: ['quad', { ears: 'round', mane: true, horns: 2, wings: 'feather' }],
  brummsel: ['insect', { wings: 'insect', pattern: 'stripes' }], brummritter: ['insect', { wings: 'insect', pattern: 'stripes', horns: 2 }], glubbi: ['quad', { gills: true, tail: 'fin' }], glubbadon: ['quad', { gills: true, tail: 'fin', crest: 'fin', spikes: 5 }], kieselchen: ['golem', { crystal: true }], felsgoliath: ['golem', { crystal: true }],
  drakelino: ['quad', { wings: 'bat', horns: 2, tail: 'spike' }], drakoflamm: ['quad', { wings: 'bat', horns: 4, tail: 'spike', spikes: 6 }], huschel: ['wisp', { glow: true }], schaedelspuk: ['wisp', { glow: true, horns: 2 }, { skull: true }], schleimi: ['slime', {}], stachelschleim: ['slime', { spikes: 5 }], glibber: ['slime', {}], glibberella: ['slime', {}],
  kaktino: ['sprout', {}, { sprout: 'kaktus' }], kaktoron: ['sprout', {}, { sprout: 'kaktus' }], flossi: ['fish', {}], flossbert: ['fish', { pattern: 'stripes' }], zottelchen: ['biped', {}, { bi: 'yeti' }], frostzottel: ['biped', { horns: 2 }, { bi: 'yeti' }], sternling: ['biped', {}, { bi: 'alien' }], kosmolino: ['biped', { crest: 'star' }, { bi: 'alien' }],
  funkobold: ['biped', { horns: 2, crest: 'flame' }, { bi: 'kobold' }], feuerkobold: ['biped', { horns: 2, crest: 'flame', wings: 'bat' }, { bi: 'kobold' }], eiskobold: ['biped', { horns: 2, crest: 'crystal' }, { bi: 'kobold' }], frostkobold: ['biped', { horns: 4, crest: 'crystal', mane: true }, { bi: 'kobold' }],
  ninjo: ['quad', { ears: 'pointy', mask: true, tail: 'thin' }], schattenninjo: ['quad', { ears: 'pointy', mask: true, tail: 'thin', fangs: true, mane: true }], grunzel: ['quad', { fangs: false }, { quad: 'eber', color: 0x7a5a3e }], grunzbrocken: ['biped', { mane: true }, { bi: 'ork', color: 0x6a7048 }],
  gurri: ['bird', {}], piepgurr: ['bird', { crest: 'feather' }], gackel: ['bird', {}, { hen: true }], goldgackel: ['bird', { mane: true }, { hen: true }], miezo: ['quad', { ears: 'pointy', pattern: 'stripes' }, { quad: 'katze' }], mieztiger: ['quad', { ears: 'pointy', pattern: 'stripes', fangs: true }, { quad: 'katze' }], hoppla: ['quad', { ears: 'long' }], hopplord: ['quad', { ears: 'long', horns: 2, mane: true }],
  quakon: ['frog', { pattern: 'spots' }], quakkoenig: ['frog', { pattern: 'stripes', crest: 'horn' }], rexi: ['biped', { pattern: 'stripes' }, { bi: 'dino' }], rexodon: ['biped', { spikes: 5, horns: 2, pattern: 'stripes' }, { bi: 'dino' }], wirbelchen: ['bird', { crest: 'feather', wings: 'feather' }], sturmwirbel: ['bird', { crest: 'feather', mane: true, tail: 'feather' }],
  mungolo: ['biped', { ears: 'round' }, { bi: 'affe' }], mungoroo: ['biped', { ears: 'round', mane: true }, { bi: 'affe' }], tintel: ['octo', {}], tintoktopus: ['octo', {}], maskerl: ['biped', { crest: 'feather', mask: true }, { bi: 'eule' }], maskerado: ['biped', { crest: 'feather', mask: true, mane: true }, { bi: 'eule' }], zauberwicht: ['wisp', { glow: true, crest: 'star' }], erzzauberer: ['wisp', { glow: true, crest: 'crystal', horns: 2 }]
};
export function modelPlan(id, look) { const m = MODEL[id]; return m ? { plan: m[0], features: { ...m[1] }, extra: m[2] || {} } : { plan: 'quad', features: look.features || {}, extra: {} }; }

// ------------------------------------------------------------------ Zusammenbau (Ergebnis wird je Art gemerkt)
const noise3 = (x, y, z) => { const h = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k); return lerp(lerp(lerp(h(i, j, k), h(i + 1, j, k), u), lerp(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), lerp(lerp(h(i, j, k + 1), h(i + 1, j, k + 1), u), lerp(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); };
const PLANS = { quad, biped, bird, fish, serpent, golem, insect, sprout, wisp, octo, slime, frog };
const cache = new Map();
function build(id, spec) {
  const key = id + (spec.shiny ? '*' : '') + quality; if (cache.has(key)) return cache.get(key);
  const { sp, F, stage: st, seed } = spec, D = createRng('bauplan:' + seed), W = world(); W.scl = 26;
  let [c0, c1, c2] = spec.colors; const h0 = hsl(c0), h1 = hsl(c1), soft = (h, smax, lo, hi) => new THREE.Color().setHSL(h.h, Math.min(h.s * 0.86, smax), clamp(h.l * (h.l > 0.8 ? 0.95 : 0.88), lo, h.s < 0.5 || h.l > 0.85 ? 0.88 : hi)).getHex();
  c0 = soft(h0, ['frog', 'slime', 'sprout', 'insect', 'golem', 'biped'].includes(spec.plan) ? 0.46 : 0.56, 0.14, 0.72); c1 = soft(h1, 0.42, 0.1, 0.55); if (Math.abs(((h1.h - h0.h + 1.5) % 1) - 0.5) > 0.2 && h0.s > 0.2 && h1.s > 0.25) c1 = mix(c1, shade(c0, 0.45), 0.45); c2 = mix(c2, mix(c0, 0xefe4d0, 0.72), 0.55); const cols = [c0, c1, c2];
  const X = { cols, st, D, type: sp.type, name: sp.name, socks: D.next() < 0.45 ? mix(c1, 0x2a211c, 0.3) : null, ...(spec.extra || {}) }; if (X.quad) { const k = X.quad, o = quadKind; void o; F.kindFix = k; }
  const plan = PLANS[spec.plan] || quad; let f;
  if (F.kindFix) { const keep = { ...F }; F.ears = { eber: undefined, katze: 'pointy' }[F.kindFix]; X.name = ''; const q0 = Q.fuchs, q1 = Q[F.kindFix]; const saveF = Q.fuchs, saveK = Q.katze; void q0; Q.fuchs = Q.katze = q1; if (F.kindFix === 'eber') { F.ears = 'pointy'; F.fangs = false; F.mane = false; } else { F.fangs = false; } f = plan(W, F, X); Q.fuchs = saveF; Q.katze = saveK; F.kind = F.kindFix; if (keep.fangs) f.fangs = true; }
  else f = plan(W, F, X);
  const Hh = W.head; hornsOf(W, F, Hh, cols, Hh.top); crestOf(W, F, Hh, cols, Hh.top, st, sp.type);
  // Augen und Maul
  if (F.eyes === 'sleepy') f.open = 0.62; face(W, Hh, f); if (W.eyeAt) W.eyes.forEach(e => { const p = W.eyeAt(e.s); e.p = p.map((q, k) => q + [e.s * 0.03, 0.012, 0.035][k]); e.n = [e.s * 0.75, 0.15, 0.7]; });
  // Netz
  const res = { high: 64, medium: 50, low: 40 }[quality], M = W.B.mesh(res), n = M.pos.length / 3, col = [], fur = [], si = [], sw = [], stripe = F.pattern === 'stripes', spots = F.pattern === 'spots', A = arr(c1), L2 = arr(c2), sd = D.next() * 50, fr = 7 + D.next() * 5, dk = arr(mix(c0, 0x120d0b, 0.72)), hasBelly = !['spirit', 'slime', 'rock'].includes(W.surf);
  const paint = (x, y, z, nn, b) => { // Zeichnung: heller Bauch, Streifen, Flecken, dunkle Pfoten – mit ausgefransten Rändern
    let c = b.col.slice(); const Zn = b.zone, n1 = noise3(x * 9 + sd, y * 9, z * 9), n2 = noise3(x * 24, y * 24 + sd, z * 24), to = (t, k) => { c = c.map((v, i) => lerp(v, t[i], clamp(k))); }, bodyish = (Zn.body || 0) + (Zn.mane || 0) * 0.3 + (Zn.neck || 0) * 0.7 + (Zn.leg || 0) * 0.8 + (Zn.tail || 0) + (Zn.head || 0) * 0.5 + (Zn.abdomen || 0) + (Zn.arm || 0) * 0.7;
    if (hasBelly && W.belly > 0) { const under = W.front ? sm(0.35, 0.85, nn[2] + (n1 - 0.5) * 0.5) * (Zn.body || 0) : W.serp ? sm(0.05, 0.6, (z > 0 ? nn[2] * 0.9 : -nn[1]) + (n1 - 0.5) * 0.3) * (Zn.body || 0) : sm(0.1, 0.62, -nn[1] + (n1 - 0.5) * 0.45) * ((Zn.body || 0) + (Zn.neck || 0) + (Zn.leg || 0) * 0.35 + (Zn.head || 0) * 0.6); to(L2, under); }
    if (!W.front) to(arr(shade(c0, 0.62)), sm(0.62, 1.02, nn[1] + (n1 - 0.5) * 0.4) * ((Zn.body || 0) + (Zn.tail || 0) * 0.5) * 0.55);
    if (stripe) { const s = W.serp ? Math.sin((Math.abs(z) * 1 + x) * 22) : Zn.tail > 0.5 ? Math.sin((y * 1.2 - z) * 34) : Zn.leg > 0.5 || Zn.shin > 0.5 || Zn.arm > 0.5 ? Math.sin(y * 48) : (Zn.head || 0) > 0.5 ? Math.sin(Math.abs(x) * 60 + 1.5) * sm(0.2, 0.7, nn[1]) : F.kind === 'biene' ? Math.sin(z * 26 + 1) * 1.6 : W.front ? Math.sin(y * 26) * sm(0.3, -0.3, nn[2]) : Math.sin(z * 25 + Math.sin(y * 9) * 1.2); to(A, sm(0.25, 0.62, s + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.4) * bodyish * 0.88 * (W.front || W.serp || F.kind === 'biene' ? 1 : sm(-0.5, 0.15, nn[1] + 0.2))); }
    if (spots && !['kaefer', 'pilz'].includes(F.kind)) { const s = noise3(x * 11 + sd * 2, y * 11, z * 11 + 4); to(A, sm(0.62, 0.7, s + (n2 - 0.5) * 0.12) * bodyish * 0.85 * sm(-0.35, 0.25, nn[1])); }
    if (X.socks && hasBelly) to(arr(X.socks), clamp((Zn.shin || 0) * sm(0.24, 0.1, y + (n1 - 0.5) * 0.1) + (W.front ? 0 : (Zn.paw || 0))));
    if (F.mask && (Zn.head || Zn.cheek || Zn.face)) { const dy = (y - Hh.c[1] - Hh.r * 0.12) / Hh.r; to([0.05, 0.04, 0.045], sm(0.42, 0.22, Math.abs(dy) + (n2 - 0.5) * 0.12) * sm(-0.1, 0.4, nn[2]) * ((Zn.head || 0) + (Zn.cheek || 0) + (Zn.face || 0))); }
    if (Zn.tail > 0.5 && !stripe && W.surf === 'fur' && F.kind !== 'hase') { const tb = W.bones.find(q => q.name === 'tail3') || W.bones.find(q => q.name === 'tail2'); if (tb) to(F.kind === 'fuchs' || F.kind === 'marder' ? L2 : A, sm(0.02, 0.16, (y - tb.at[1]) + (n1 - 0.5) * 0.12)); }
    if (W.starMark && Zn.head) { const d = Math.hypot(x - Hh.c[0], (y - Hh.c[1] - Hh.r * 0.55) * 0.7); to([1, 0.95, 0.75], sm(0.05, 0.03, d + (n2 - 0.5) * 0.02) * sm(0.2, 0.6, nn[2])); }
    for (const e of W.eyes) { const d = Math.hypot(x - e.p[0], y - e.p[1], z - e.p[2]) / e.r; to(dk, sm(1.5, 1.12, d) * 0.85); }
    if (F.kind === 'kaktus' && nn[1] < 0.9) { const q = Math.sin(Math.atan2(x, z) * 12); c = c.map(k => k * (0.82 + 0.26 * q)); }
    const v = 0.9 + n1 * 0.2; return c.map(q => q * v); };
  for (let i = 0; i < n; i++) { const x = M.pos[i * 3], y = M.pos[i * 3 + 1], z = M.pos[i * 3 + 2], nn = [M.nor[i * 3], M.nor[i * 3 + 1], M.nor[i * 3 + 2]], b = W.B.blend(x, y, z, 0.022, 0.045); col.push(...paint(x, y, z, nn, b)); let fl = b.fur * W.fur; for (const e of W.eyes) fl *= sm(1.0, 1.75, Math.hypot(x - e.p[0], y - e.p[1], z - e.p[2]) / e.r); if (W.noseAt) fl *= sm(0.02, 0.09, Math.hypot(x - W.noseAt[0], y - W.noseAt[1], z - W.noseAt[2])); fur.push(fl); for (let k = 0; k < 4; k++) { si.push(b.bones[k]?.[0] ?? 0); sw.push(b.bones[k]?.[1] ?? 0); } }
  const pos = M.pos.slice(), nor = Array.from(M.nor), idx = M.idx.slice();
  if (W.soft.length) { const S = new Parts(), at = []; for (const e of W.soft) { const a = S.p.length / 3; S.grid(e.nu, e.nv, e.f, e.col, e.bone, { flip: e.flip }); for (let i = a; i < S.p.length / 3; i++) at.push(e.fur * W.fur); } const b0 = pos.length / 3; pos.push(...S.p); nor.push(...S.n); col.push(...S.c); fur.push(...at); for (const b of S.b) { si.push(b, 0, 0, 0); sw.push(1, 0, 0, 0); } for (const i of S.i) idx.push(i + b0); }
  const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aFur', fur, 1], ['skinWeight', sw, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.shared = true;
  // Augen als ein Netz (Normale = Blickraum der Kugel)
  const E = { p: [], n: [], s: [], b: [], i: [] }; for (const e of W.eyes) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...e.n).normalize()), v = new THREE.Vector3(), b0 = E.p.length / 3, NU = 22, NV = 16; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = i / NU * TAU, b = (j / NV - 0.5) * Math.PI, d = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; v.set(...d).multiplyScalar(e.r).applyQuaternion(q); E.p.push(v.x + e.p[0], v.y + e.p[1], v.z + e.p[2]); E.n.push(...d); E.s.push(e.s); E.b.push(Hh.bone, 0, 0, 0); } for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b0 + j * (NU + 1) + i, d = a + NU + 1; E.i.push(a, a + 1, d, a + 1, d + 1, d); } }
  let eg = null; if (E.i.length) { eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(E.p, 3)); eg.setAttribute('normal', new THREE.Float32BufferAttribute(E.n, 3)); eg.setAttribute('aSide', new THREE.Float32BufferAttribute(E.s, 1)); eg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(E.b, 4)); eg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(E.b.map((_, i) => (i % 4 ? 0 : 1)), 4)); eg.setIndex(E.i); eg.userData.shared = true; }
  const iris = f.iris ?? [0xb9802c, 0x7a4e24, 0x6f8a3a, 0x8a6a30, 0xa8621e, 0x4a7a92][D.int(0, 5)], sharp = F.eyes === 'sharp';
  const typeCol = arr(parseInt(((TYPES[sp.type] || {}).color || '#ffffff').slice(1), 16)), out = { W: { surf: W.surf, scl: W.scl, moss: W.moss || 0, bones: W.bones, legs: W.legs, flames: W.flames, bodyTop: W.top }, geo: g, hard: W.hard.empty ? null : W.hard.build(), thin: Object.entries(W.thin).filter(([, p]) => !p.empty).map(([k, p]) => [k, p.build()]), eyeGeo: eg, eye: { iris, lid: f.lid ?? shade(mix(c0, 0x1a1210, 0.45), 1), o: { slit: Math.max(0, f.slit || 0), tilt: sharp ? 0.42 : 0.06, open: (f.open ?? 1) * (sharp ? 0.8 : 1), glow: (f.glow || 0) * 0.6, sclera: f.sclera ?? 0x4a382c } }, glow: F.glow && W.surf === 'rock' ? typeCol : [0, 0, 0], kind: F.kind, verts: n };
  if (cache.size > 70) { const k = cache.keys().next().value, old = cache.get(k); if (!old.users) { cache.delete(k); for (const q of [old.geo, old.hard, old.eyeGeo, ...old.thin.map(t => t[1])]) q?.dispose(); } }
  cache.set(key, out); return out;
}

const shellA = {}, BS = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 1.9);
function shellGeo(g, n) { const i = new THREE.InstancedBufferGeometry(); i.index = g.index; for (const k in g.attributes) i.setAttribute(k, g.attributes[k]); if (!shellA[n]) shellA[n] = new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, k) => (k + 1) / n)), 1); i.setAttribute('aShell', shellA[n]); i.instanceCount = n; i.boundingSphere = g.boundingSphere; i.userData.shared = true; return i; }

// Liefert { root, parts, legs, mat, bodyTop, kind, shells, eyeU }
export function organicCreature(id, spec) {
  const R = build(id, spec), lite = quality === 'low', root = new THREE.Group(), nodes = R.W.bones.map(b => { const o = new THREE.Bone(); o.name = b.name; return o; }); root.name = 'creature:' + id; R.users = (R.users || 0) + 1;
  R.W.bones.forEach((b, i) => { const p = b.parent < 0 ? null : R.W.bones[b.parent].at; nodes[i].position.set(b.at[0] - (p ? p[0] : 0), b.at[1] - (p ? p[1] : 0), b.at[2] - (p ? p[2] : 0)); (b.parent < 0 ? root : nodes[b.parent]).add(nodes[i]); });
  const inv = R.W.bones.map(b => new THREE.Matrix4().makeTranslation(-b.at[0], -b.at[1], -b.at[2])), skel = new THREE.Skeleton(nodes, inv), parts = { root }, meshes = []; nodes.forEach((n, i) => (parts[R.W.bones[i].name] = n));
  const add = (geo, mat, shadow = true) => { const m = new THREE.SkinnedMesh(geo, mat); m.frustumCulled = true; geo.boundingSphere = BS; m.castShadow = shadow; m.userData.sh = shadow; m.bind(skel, new THREE.Matrix4()); root.add(m); meshes.push(m); return m; };
  const s = R.W.surf, mat = skinMaterial(s, { glow: R.glow, moss: R.W.moss, lite, scl: R.W.scl }), mats = [mat]; const skin = add(R.geo, mat); let shells = null; const furry = s === 'fur' || s === 'wool' || s === 'plume', n = furry ? SHELLS[quality] : 0;
  if (n) { const sm2 = skinMaterial(s, { shell: true, lite }); sm2.emissive = mat.emissive; shells = add(shellGeo(R.geo, n), sm2, false); shells.userData.max = n; mats.push(sm2); }
  if (R.hard) { const h = hardMaterial(lite); h.emissive = mat.emissive; add(R.hard, h); mats.push(h); } for (const [k, g] of R.thin) { const t = thinMaterial(k, lite); t.emissive = mat.emissive; add(g, t, k !== 'glass'); mats.push(t); }
  let eyeU = null; if (R.eyeGeo) { const e = eyeMaterial(R.eye.iris, R.eye.lid, R.eye.o); e.skinning = true; eyeU = e.userData.U; add(R.eyeGeo, e, false); mats.push(e); }
  for (const f of R.W.flames) { const m = flameMaterial(f.col), q = new THREE.Mesh(flameGeo(), m), b = R.W.bones[f.bone].at; q.position.set(f.at[0] - b[0], f.at[1] - b[1], f.at[2] - b[2]); q.scale.set(f.s * 0.95, f.s * 1.5, f.s * 0.95); q.renderOrder = 3; nodes[f.bone].add(q); mats.push(m); }
  return { root, parts, meshes, mat, mats, legs: R.W.legs.map(l => nodes[l[0]]), knees: R.W.legs.map(l => (l[1] === l[0] ? null : nodes[l[1]])), bodyTop: R.W.bodyTop, kind: R.kind, shells, eyeU, setFar: (f) => { skin.geometry = f ? lodGeometry(R.geo, 0.06) : R.geo; for (const m of meshes) if (m !== skin && m !== shells && m.userData.sh !== false) m.castShadow = !f; }, release: () => { R.users--; skel.dispose(); } };
}
