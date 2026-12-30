// Einmalige Anpassungen an three.js-Shaderbausteinen, die für alle Materialien gelten.
import * as THREE from 'three';
const S = THREE.ShaderChunk as Record<string, string>;
if (!S.egPatched) {
  S.egPatched = '1';
  // Umgebungskarte nur für Spiegelungen; das Grundlicht liefert das Himmelslicht (gleich für alle Materialarten)
  S.lights_fragment_maps = S.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, '');
  // Nebel vor dem Tonemapping mischen, mit weicherem Verlauf (die Farbe rechnet sky.ts passend um)
  S.opaque_fragment += `
#ifdef USE_FOG
  { float egF = smoothstep(fogNear, fogFar, vFogDepth); egF = 1.0 - exp(-2.6 * egF * egF) * (1.0 - egF); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, egF); }
#endif`;
  S.fog_fragment = '';
}
