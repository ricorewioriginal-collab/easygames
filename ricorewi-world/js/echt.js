/* RicoReWi World – echte Oberflächen für die ganze Welt: Putz, Beton und Asphalt bekommen Körnung, Schmutzfahnen, dunkle Sockel und Plattenfugen,
 *  dunkle Fensterflächen spiegeln den Himmel. Läuft als Zusatz in allen Standard-Materialien (kein weiteres Bild, kein weiterer Zeichenaufruf).
 *  Figuren, Haustiere und Leuchtflächen bleiben unberührt; eigene Materialien schalten es mit defines { GLATT: 1 } ab. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; let done = false;
  function init(T, q) {
    if (done) return; done = true; const C = T.ShaderChunk, V = '#if defined(STANDARD) && !defined(GLATT)\n', add = (k, s) => { C[k] += '\n' + V + s + '\n#endif\n'; };
    add('fog_pars_vertex', 'varying vec4 vEcht; varying vec3 vEchtN;');
    add('fog_vertex', `
      #if defined(USE_SKINNING) || defined(USE_MORPHTARGETS)
        vEcht = vec4(0.0); vEchtN = vec3(0.0, 1.0, 0.0);
      #else
        { vec4 eP = vec4(transformed, 1.0); vec3 eN = objectNormal;
        #ifdef USE_INSTANCING
          eP = instanceMatrix * eP; eN = mat3(instanceMatrix) * eN;
        #endif
        vEcht = vec4((modelMatrix * eP).xyz, 1.0); vEchtN = mat3(modelMatrix) * eN; }
      #endif`);
    add('fog_pars_fragment', `varying vec4 vEcht; varying vec3 vEchtN; float eHoehe = 0.0;
      float eH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float eR(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(eH(i), eH(i + vec2(1.0, 0.0)), f.x), mix(eH(i + vec2(0.0, 1.0)), eH(i + vec2(1.0, 1.0)), f.x), f.y); }`);
    // Farbe und Rauheit
    add('roughnessmap_fragment', `if (vEcht.w > 0.5 && opacity > 0.95) {
        vec3 eP = vEcht.xyz, eN = normalize(vEchtN); float eD = length(vViewPosition), nah = 1.0 - smoothstep(12.0, 46.0, eD), wand = 1.0 - smoothstep(0.35, 0.75, abs(eN.y)), eL = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec2 eU = abs(eN.y) > 0.6 ? eP.xz : abs(eN.x) > abs(eN.z) ? eP.zy : eP.xy;
        #ifdef USE_MAP
          float st = 0.55;
        #else
          float st = 1.0;
        #endif
        float gross = ${q > 0 ? 'eR(eU * 0.31 + 3.0) * 0.6 + eR(eU * 1.3) * 0.4' : 'eR(eU * 0.7)'}, korn = ${q > 0 ? 'eR(eU * 19.0) * 0.6 + eR(eU * 47.0) * 0.4' : '0.5'}; vec3 eC = diffuseColor.rgb;
        eC *= 1.0 + st * ((gross - 0.5) * 0.34 + (korn - 0.5) * 0.17 * nah);
        ${q > 0 ? 'float fahne = smoothstep(0.52, 0.9, eR(vec2(eU.x * 2.3, eU.y * 0.16))) * wand; eC *= mix(vec3(1.0), vec3(0.74, 0.70, 0.66), fahne * st * 0.55);' : ''}
        float sockel = exp(-max(eP.y - 0.1, 0.0) * 1.5) * wand * step(-0.6, eP.y); eC *= mix(vec3(1.0), vec3(0.60, 0.57, 0.55), sockel * st * 0.6);
        #ifndef USE_MAP
          float satt = (max(eC.r, max(eC.g, eC.b)) - min(eC.r, min(eC.g, eC.b))) / max(0.02, max(eC.r, max(eC.g, eC.b))), platte = step(0.9, eN.y) * step(eP.y, 1.3) * step(-0.5, eP.y) * smoothstep(0.10, 0.16, eL) * (1.0 - smoothstep(0.45, 0.62, satt)) * (1.0 - smoothstep(20.0, 60.0, eD));
          if (platte > 0.0) { vec2 g = eP.xz / vec2(1.2, 0.8); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 fz = abs(fract(g) - 0.5), fw = fwidth(g) + 0.012; float fu = max(smoothstep(0.5 - fw.x, 0.5, fz.x), smoothstep(0.5 - fw.y, 0.5, fz.y)); eC *= 1.0 - platte * (0.42 * fu + 0.16 * (eH(floor(g)) - 0.5)); eHoehe -= fu * platte * 0.004; }
        #endif
        eC = mix(vec3(dot(eC, vec3(0.3, 0.59, 0.11))), eC, 0.90); roughnessFactor = clamp(roughnessFactor * (0.86 + 0.34 * gross), 0.04, 1.0);
        #ifdef USE_MAP
          float glas = wand * smoothstep(0.004, 0.05, diffuseColor.b - diffuseColor.r) * (1.0 - smoothstep(0.10, 0.22, eL)) * step(2.0, eP.y); roughnessFactor = mix(roughnessFactor, 0.10, glas); eC = mix(eC, diffuseColor.rgb * 0.8, glas);
        #endif
        eHoehe += ((korn - 0.5) * 0.0022 * st + (gross - 0.5) * 0.004) * nah * (0.35 + 0.65 * wand); diffuseColor.rgb = eC; }`);
    // feine Unebenheit
    if (q > 0) add('normal_fragment_maps', `if (vEcht.w > 0.5 && roughnessFactor > 0.3) { vec3 ex = dFdx(vViewPosition), ey = dFdy(vViewPosition), ea = cross(ey, normal), eb = cross(normal, ex); float ed = dot(ex, ea); vec3 eg = sign(ed) * (dFdx(eHoehe) * ea + dFdy(eHoehe) * eb); normal = normalize(abs(ed) * normal + eg); }`);
  }
  /** Lichtstrahl: weiche Ränder und Auslaufen nach unten statt harter Kegelform */
  function strahl(m) { m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vSn, vSp; varying float vSv;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vSn = normalMatrix * normal; vSp = -mvPosition.xyz; vSv = uv.y;'); s.fragmentShader = 'varying vec3 vSn, vSp; varying float vSv;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { float k = abs(dot(normalize(vSn), normalize(vSp))); diffuseColor.a *= pow(k, 2.2) * pow(clamp(vSv, 0., 1.), 1.7) * smoothstep(1.5, 7., length(vSp)) * 1.5; }'); }; m.customProgramCacheKey = () => 'strahl'; return m; }
  RW.Echt = { init, strahl };
})(typeof window !== 'undefined' ? window : globalThis);
