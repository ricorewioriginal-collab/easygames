/* Urwaldlager – Optik-Grundlage über three.js: Farbverwaltung, weiche Lampenabnahme, Bodennebel, physikalische Oberflächen,
   gefaste Kanten und runde Rundungen für alle Kulissenteile. Läuft vor allen anderen Spieldateien. */
(function () {
  'use strict';
  const T = THREE, C = T.ShaderChunk;
  // Farben sind in dieser three.js-Version schon beim Anlegen linear
  T.Color.prototype.convertSRGBToLinear = function () { return this; };
  // Lampen: reicht genau bis „distance“, nah heller, weit weich auslaufend (Stärken wie bisher, unabhängig von Candela)
  C.lights_pars_begin = C.lights_pars_begin.replace(/float getDistanceAttenuation\([\s\S]*?\n\s*}\s*\n(?=\s*float getSpotAttenuation|\s*#if NUM_SPOT)/, m => m);
  const own = `float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
    float c = cutoffDistance > 0.0 ? cutoffDistance : 40.0; float s = saturate( 1.0 - lightDistance / c );
    return pow( s, max( decayExponent, 0.6 ) ) * ( 2.0 + 5.0 / ( 1.0 + lightDistance * lightDistance * 1.4 ) );
  }
  float getAltDistanceAttenuation(`;
  for (const k of ['lights_pars_begin', 'lights_physical_pars_fragment', 'bsdfs', 'common']) if (C[k] && C[k].includes('float getDistanceAttenuation(')) C[k] = C[k].replace('float getDistanceAttenuation(', own);
  // Nebel: liegt am Boden dichter, wird nach oben dünner, dahinter leuchtet der Himmel durch
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying float vFogY;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vFogDepth = length( mvPosition.xyz ); vFogY = ( inverse( viewMatrix ) * mvPosition ).y;\n#endif';
  C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying float vFogY;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif\n#endif';
  C.fog_fragment = `#ifdef USE_FOG
    #ifdef FOG_EXP2
      float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
    #else
      float fogQ = max( 0.0, vFogDepth - fogNear * 0.35 ) / max( 1.0, fogFar - fogNear * 0.35 );
      float fogFactor = 1.0 - exp( - fogQ * 2.1 - fogQ * fogQ * 1.4 );
      fogFactor *= mix( 1.0, 0.55, smoothstep( 4.0, 30.0, vFogY ) );
    #endif
    gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, saturate( fogFactor ) );
  #endif`;

  // Physikalische Oberfläche statt der alten matten
  T.MeshLambertMaterial = class extends T.MeshStandardMaterial {
    constructor(p = {}) { const q = Object.assign({ roughness: 0.82, metalness: 0 }, p); delete q.skinning; super(q); }
  };
  Object.defineProperty(T.Texture.prototype, 'encoding', { set(v) { if (v) this.colorSpace = T.SRGBColorSpace; }, get() { return this.colorSpace; }, configurable: true });
  T.sRGBEncoding = 1;

  // Kanten: Kisten bekommen eine kleine Fase, Rundungen genug Segmente
  const low = (() => { try { return JSON.parse(localStorage.getItem('ul_settings') || '{}').quality === 'low'; } catch (e) { return false; } })();
  const Box = T.BoxGeometry, Cyl = T.CylinderGeometry, Sph = T.SphereGeometry, Tor = T.TorusGeometry, Tub = T.TubeGeometry, Con = T.ConeGeometry, Lat = T.LatheGeometry, Cir = T.CircleGeometry, Cap = T.CapsuleGeometry;
  const need = (v, n) => v == null ? n : v < 5 ? v : Math.max(v, low ? Math.min(n, 10) : n);
  T.BoxGeometry = function (w = 1, h = 1, d = 1, a, b, c) {
    const m = Math.min(w, h, d);
    if (a || b || c || low || m < 0.035) return new Box(w, h, d, a, b, c);
    const g = new Box(w, h, d, 3, 3, 3), r = Math.min(0.035, m * 0.16), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, H = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
    // 3×3-Raster je Seite auf Kante minus Fase ziehen, Ecken abrunden
    const snap = (x, k) => { const t = x / H[k]; return Math.abs(t) > 0.99 ? Math.sign(t) * H[k] : Math.sign(t) * (H[k] - r); };
    for (let i = 0; i < p.count; i++) {
      v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i); const N = [n.getX(i), n.getY(i), n.getZ(i)], ax = Math.abs(N[0]) > 0.5 ? 0 : Math.abs(N[1]) > 0.5 ? 1 : 2; let l = 0;
      for (let k = 0; k < 3; k++) v[k] = snap(v[k], k);
      for (let k = 0; k < 3; k++) { const e = Math.sign(v[k]) * (H[k] - r); q[k] = v[k] - e; if (k !== ax && Math.abs(q[k]) < 1e-6) q[k] = 0; l += q[k] * q[k]; }
      l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) { const e = Math.sign(v[k]) * (H[k] - r); q[k] /= l; v[k] = e + q[k] * r; }
      p.setXYZ(i, v[0], v[1], v[2]); n.setXYZ(i, q[0], q[1], q[2]);
      const U = ax === 0 ? 2 : 0, V = ax === 1 ? 2 : 1; const fu = v[U] / (2 * H[U]) + 0.5, fv = v[V] / (2 * H[V]) + 0.5;
      u.setXY(i, (ax === 0 ? N[0] > 0 : ax === 2 && N[2] < 0) ? 1 - fu : fu, ax === 1 && N[1] > 0 ? 1 - fv : fv);
    }
    return g;
  };
  T.BoxGeometry.prototype = Box.prototype;
  const wrap = (K, fn) => { const F = function (...a) { return new K(...fn(a)); }; F.prototype = K.prototype; return F; };
  T.CylinderGeometry = wrap(Cyl, a => { const b = a.slice(); b[3] = need(b[3], Math.max(a[0] || 0, a[1] || 0) < 0.03 ? 8 : 20); return b; });
  T.ConeGeometry = wrap(Con, a => { const b = a.slice(); b[2] = need(b[2], 18); return b; });
  T.SphereGeometry = wrap(Sph, a => { const b = a.slice(), s = (a[0] || 1) < 0.06; b[1] = need(b[1], s ? 12 : 26); b[2] = need(b[2], s ? 8 : 18); return b; });
  T.TorusGeometry = wrap(Tor, a => { const b = a.slice(); b[2] = need(b[2], 12); b[3] = need(b[3], 36); return b; });
  T.CircleGeometry = wrap(Cir, a => { const b = a.slice(); b[1] = need(b[1], 40); return b; });
  T.LatheGeometry = wrap(Lat, a => { const b = a.slice(); b[1] = need(b[1], 28); return b; });
  T.TubeGeometry = wrap(Tub, a => { const b = a.slice(); b[3] = b[3] == null ? 8 : Math.max(b[3], 7); return b; });
  void Cap;
})();
