/* Kart Rush: Himmel (Verlauf, Sonne/Mond, ziehende Wolken, Sterne, Polarlicht, Nebel, Planeten) und daraus die Umgebungsspiegelung. */
import * as T from 'three';
const VS = `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`;
const FS = `precision highp float; varying vec3 vD; uniform vec3 cT, cM, cH, cB, cS, cW, cW2, sD; uniform float uT, wolken, sterne, aurora, nebel, sGr, uEnv; uniform sampler2D tN;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = y > 0. ? mix(mix(cH, cM, smoothstep(0., .22, y)), cT, smoothstep(.12, .75, y)) : mix(cH, cB, (1. - smoothstep(-.18, 0., y)));
  float sd = max(0., dot(d, sD)); c += cS * (pow(sd, 6.) * .16 + pow(sd, 48.) * .3) * smoothstep(-.25, .1, y);
  if (y > .0) {
    vec2 q = d.xz / (y + .12); float hz = smoothstep(.0, .16, y);
    if (nebel > 0.) { vec3 n = texture2D(tN, q * .06 + vec2(uT * .0004, 0.)).rgb; vec3 m = texture2D(tN, q.yx * .11 - uT * .0003).rgb; float f = smoothstep(.45, .95, n.r * .6 + m.g * .55); c += mix(cW, cW2, m.r) * f * nebel * hz; }
    if (sterne > 0.) { vec3 a = abs(d); vec2 s = (a.x > a.y && a.x > a.z ? d.yz / a.x : a.y > a.z ? d.xz / a.y : d.xy / a.z) * 90.; vec2 i = floor(s), f = fract(s) - .5; float r = h21(i); vec2 o = (vec2(h21(i + 7.), h21(i + 13.)) - .5) * .7; float st = smoothstep(.09 + r * .06, 0., length(f - o)) * step(.78, r); c += st * sterne * (0.7 + .6 * sin(uT * 2. + r * 60.)) * mix(vec3(.75, .85, 1.), vec3(1., .9, .75), h21(i + 3.)) * 1.6 * hz; }
    if (aurora > 0.) { float w = texture2D(tN, vec2(q.x * .05 + uT * .002, .3)).r; float b = q.y * .3 + w * 3.; float v = pow(max(0., sin(b * 2.2 + uT * .05)), 6.) * texture2D(tN, vec2(q.x * .4, uT * .004)).g; c += mix(vec3(.1, 1., .55), vec3(.55, .25, 1.), smoothstep(.15, .6, y)) * v * aurora * smoothstep(.06, .3, y) * (1. - smoothstep(.4, .95, y)); }
    if (wolken > 0.) { vec2 u = q * .07; float w1 = texture2D(tN, u + vec2(uT * .0012, uT * .0004)).r, w2 = texture2D(tN, u * 2.7 - vec2(uT * .0009, 0.)).g; float dn = w1 * .68 + w2 * .36; float a = smoothstep(1. - wolken, 1.16 - wolken, dn);
      vec2 us = u + sD.xz * .012; float sh = texture2D(tN, us + vec2(uT * .0012, uT * .0004)).r * .68 + texture2D(tN, us * 2.7 - vec2(uT * .0009, 0.)).g * .36; float li = clamp(.62 + (dn - sh) * 3.2 , 0., 1.); vec3 wc = mix(cW2, cW, li) + cS * pow(sd, 10.) * .35; c = mix(c, wc, a * smoothstep(.015, .14, y) * .94); }
  }
  float disk = smoothstep(cos(.028 * sGr), cos(.022 * sGr), dot(d, sD)); c += cS * disk * mix(5., 26., uEnv) * step(-.02, y);
  gl_FragColor = vec4(c, 1.); }`;
export function baueHimmel(o, tN) {
  const u = { cT: { value: new T.Color(o.oben) }, cM: { value: new T.Color(o.mitte) }, cH: { value: new T.Color(o.horizont) }, cB: { value: new T.Color(o.boden) }, cS: { value: new T.Color(o.sonne || '#fff2d0') }, cW: { value: new T.Color(o.wolkeHell || '#ffffff') }, cW2: { value: new T.Color(o.wolkeDunkel || '#d2def2') }, sD: { value: o.richtung.clone().normalize() }, uT: { value: 0 }, wolken: { value: o.wolken == null ? 0.33 : o.wolken }, sterne: { value: o.sterne || 0 }, aurora: { value: o.aurora || 0 }, nebel: { value: o.nebel || 0 }, sGr: { value: o.sonneGr == null ? 1 : o.sonneGr }, uEnv: { value: 0 }, tN: { value: tN } };
  const m = new T.Mesh(new T.SphereGeometry(10, 40, 24), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 1000; m.userData.u = u; return m;
}
export function umgebung(renderer, himmel) {   // Spiegelung/Umgebungslicht aus genau diesem Himmel
  const s = new T.Scene(), m = himmel.clone(); s.add(m); himmel.userData.u.uEnv.value = 1; const g = new T.PMREMGenerator(renderer), al = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; const rt = g.fromScene(s, 0.02, 0.1, 100); renderer.toneMapping = al; himmel.userData.u.uEnv.value = 0; g.dispose(); return rt;
}
