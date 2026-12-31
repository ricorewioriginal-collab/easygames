'use strict';
/* Bunte Insel – Next-Gen-Grafik ✨: neues Licht für ALLE Materialien des Spiels, ohne die Welt neu zu bauen.
   Statt jede Insel einzeln anzufassen, ersetzt diese Datei die Shader hinter MeshLambertMaterial und MeshPhongMaterial (three r128):
   1. Licht pro Bildpunkt in linearem Farbraum mit weicher Filmkurve, Himmels-Spiegelung, Glanz, Randlicht und Bodenverdunkelung.
   2. Oberflächen aus Farbe + Form: Wiese, Asphalt, Pflaster, Sand, Putz, Holz, Dachziegel und kleine Wasserflächen bekommen echte Struktur (eine Rausch-Textur).
   3. Echte weiche Schatten der Sonne rund um den Spieler (Schattenkarte), Himmel mit Wolken, Sonne, Sternen, Meer mit Wellen, Schaum und Spiegelung.
   4. Nachbearbeitung: Leuchten (Bloom), Farbabstimmung, Vignette – nur auf Geräten, die das flüssig schaffen.
   Stufen: BI.NG.tier 0 = alles, 1 = ohne Nachbearbeitung, 2 = auch ohne Schatten, 3 = einfache Optik ohne Oberflächen. main.js regelt bei wenig Bildern nach.
   Adresse: ?ng=0 alte Optik · ?hq=1 volle Stufe erzwingen · ?hq=2 mit Schatten (Handy) · ?hq=3 ohne Schatten · ?hq=0 einfache Stufe */
BI.NG = (function () {
  const Q = typeof location !== 'undefined' ? location.search : '', NG = { on: !/[?&]ng=0/.test(Q), force: (Q.match(/[?&]hq=([0-3])/) || [])[1], tier: 0, soft: false };
  const T = THREE, V3 = T.Vector3, C3 = T.Color;
  if (!T.ShaderLib || !T.ShaderLib.lambert) NG.on = false;

  /* ---------- eine kachelbare Rausch-Textur für alles (R grob, G mittel, B fein, A Höhe) ---------- */
  function noiseTex() {
    const S = 256, d = new Uint8Array(S * S * 4), rn = BI.rng(9001);
    const layer = (cells) => { const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = rn(); const o = new Float32Array(S * S), k = cells / S;
      for (let y = 0; y < S; y++) { const fy = y * k, iy = fy | 0, ty = fy - iy, v = ty * ty * (3 - 2 * ty), a = (iy % cells) * cells, b = ((iy + 1) % cells) * cells;
        for (let x = 0; x < S; x++) { const fx = x * k, ix = fx | 0, tx = fx - ix, u = tx * tx * (3 - 2 * tx), i0 = ix % cells, i1 = (ix + 1) % cells; const p = g[a + i0] + (g[a + i1] - g[a + i0]) * u, q = g[b + i0] + (g[b + i1] - g[b + i0]) * u; o[y * S + x] = p + (q - p) * v; } }
      return o; };
    const l4 = layer(4), l8 = layer(8), l16 = layer(16), l32 = layer(32), l64 = layer(64), l128 = layer(128);
    const st = (v, a, b) => Math.max(0, Math.min(255, (v - a) / (b - a) * 255));
    for (let i = 0; i < S * S; i++) {
      d[i * 4] = st(l4[i] * .5 + l8[i] * .27 + l16[i] * .15 + l32[i] * .08, .22, .78);
      d[i * 4 + 1] = st(l16[i] * .5 + l32[i] * .3 + l64[i] * .2, .2, .8);
      d[i * 4 + 2] = st(l64[i] * .45 + l128[i] * .55, .12, .88);
      d[i * 4 + 3] = st(l8[i] * .35 + l16[i] * .3 + l32[i] * .2 + l64[i] * .15, .2, .8);
    }
    const t = new T.DataTexture(d, S, S, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  /* gemeinsame Werte – ein Objekt für alle Materialien, einmal pro Bild gesetzt */
  const U = NG.U = { biN: { value: null }, biT: { value: 0 }, biSky: { value: new C3(0x3f9dff) }, biHor: { value: new C3(0xd6ecff) }, biGnd: { value: new C3(0x7f9f5a) }, biSun: { value: new V3(.45, .8, .35).normalize() }, biSunC: { value: new C3(0xffe8c2) }, biNight: { value: 0 }, biWx: { value: 0 }, biQ: { value: 1 }, biCave: { value: 0 } };
  if (!NG.on) { NG.hook = () => { }; NG.init = NG.scan = NG.frame = () => { }; NG.render = null; return NG; }
  let R = null, coarse = false;
  U.biN.value = noiseTex();
  /* Oberflächen-Bild laden (texturen/oberflaechen.webp: links Helligkeit, rechts Höhe) und als Stapel in die Grafikkarte legen. R Helligkeit, G/B Neigung, A Höhe */
  const TL = 16, TS = 512, flat = new Uint8Array(TL * 4 * 4 * 4); for (let i = 0; i < flat.length; i += 4) { flat[i] = flat[i + 1] = flat[i + 2] = flat[i + 3] = 128; }
  U.biA = { value: null };
  if (T.DataTexture2DArray) { const t0 = new T.DataTexture2DArray(flat, 4, 4, TL); t0.format = T.RGBAFormat; t0.type = T.UnsignedByteType; t0.wrapS = t0.wrapT = T.RepeatWrapping; t0.minFilter = t0.magFilter = T.LinearFilter; t0.needsUpdate = true; U.biA.value = t0; }
  NG.loadSurfaces = function () {
    if (!T.DataTexture2DArray || NG.surf || !R.capabilities.isWebGL2) return; NG.surf = 1; const im = new Image(); im.onerror = () => { NG.surf = 0; };
    im.onload = () => {
      const D = new Uint8Array(TL * TS * TS * 4), cv = document.createElement('canvas'); cv.width = TS * 2; cv.height = TS; const c = cv.getContext('2d', { willReadFrequently: true }); let k = 0;
      const step = () => {
        c.drawImage(im, 0, k * TS, TS * 2, TS, 0, 0, TS * 2, TS); const s = c.getImageData(0, 0, TS * 2, TS).data, o = k * TS * TS * 4, W2 = TS * 2, m = TS - 1;
        for (let y = 0; y < TS; y++) { const r0 = y * W2 + TS, ru = ((y - 1) & m) * W2 + TS, rd = ((y + 1) & m) * W2 + TS; for (let x = 0; x < TS; x++) { const q = o + (y * TS + x) * 4, dx = s[(r0 + ((x - 1) & m)) * 4] - s[(r0 + ((x + 1) & m)) * 4], dy = s[(ru + x) * 4] - s[(rd + x) * 4]; D[q] = s[(y * W2 + x) * 4]; D[q + 1] = Math.max(0, Math.min(255, 128 + dx * 1.7)); D[q + 2] = Math.max(0, Math.min(255, 128 + dy * 1.7)); D[q + 3] = s[(r0 + x) * 4]; } }
        if (++k < TL) { setTimeout(step, 0); return; }
        const t = new T.DataTexture2DArray(D, TS, TS, TL); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(coarse ? 2 : 6, R.capabilities.getMaxAnisotropy()); t.onUpdate = () => { t.image.data = null; }; t.needsUpdate = true; const old = U.biA.value; U.biA.value = t; NG.surf = 2; if (old) old.dispose();
      }; step();
    }; im.src = 'texturen/oberflaechen.webp?v=1';
  };
  NG.hook = sh => { for (const k in U) sh.uniforms[k] = U[k]; };

  const SKYFN = `
float biP5( float x ) { float y = x * x; return y * y * x; }
#ifdef BI_LOW
vec3 biLin( vec3 c ) { c = max( c, vec3( 0.0 ) ); return c * c; }
vec3 biTone( vec3 c ) { c = ( c * ( 2.51 * c * 0.72 + 0.03 ) ) / ( c * ( 2.43 * c * 0.72 + 0.50 ) + 0.10 ); c = sqrt( clamp( c, 0.0, 1.0 ) ); float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ); return clamp( mix( vec3( l ), c, 1.10 ), 0.0, 1.0 ); }
#else
vec3 biLin( vec3 c ) { return pow( max( c, vec3( 0.0 ) ), vec3( 2.2 ) ); }
vec3 biTone( vec3 c ) { c = ( c * ( 2.51 * c * 0.72 + 0.03 ) ) / ( c * ( 2.43 * c * 0.72 + 0.50 ) + 0.10 ); c = pow( clamp( c, 0.0, 1.0 ), vec3( 0.4545 ) ); float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ); return clamp( mix( vec3( l ), c, 1.10 ), 0.0, 1.0 ); }
#endif
`;
  const PARS = `
uniform sampler2D biN; uniform float biT; uniform vec3 biSky; uniform vec3 biHor; uniform vec3 biGnd; uniform vec3 biSun; uniform vec3 biSunC; uniform float biNight; uniform float biWx; uniform float biQ; uniform float biCave;
varying vec3 vBiL; varying vec3 vBiN; varying vec3 vBiW; varying float vBiK;
#ifdef BI_ARR
uniform sampler2DArray biA;
/* Kachelgröße in Metern, Stärke der Unebenheit – je Oberfläche */
vec2 biSc( float k ) { return k < 1.5 ? vec2( 2.6, 0.5 ) : k < 2.5 ? vec2( 3.4, 0.55 ) : k < 3.5 ? vec2( 3.6, 0.5 ) : k < 4.5 ? vec2( 2.8, 0.9 ) : k < 5.5 ? vec2( 3.6, 0.7 ) : k < 6.5 ? vec2( 3.2, 0.5 ) : k < 7.5 ? vec2( 1.9, 0.9 ) : k < 8.5 ? vec2( 2.2, 0.8 ) : k < 9.5 ? vec2( 2.7, 1.0 ) : k < 10.5 ? vec2( 5.0, 1.5 ) : k < 11.5 ? vec2( 1.5, 1.1 ) : k < 12.5 ? vec2( 1.7, 1.1 ) : k < 13.5 ? vec2( 2.4, 0.6 ) : k < 14.5 ? vec2( 1.2, 0.5 ) : k < 15.5 ? vec2( 3.0, 1.1 ) : vec2( 5.0, 0.5 ); }
#endif
` + SKYFN;

  const VERT = `
varying vec3 vViewPosition; varying vec3 vNormal; varying vec3 vBiL; varying vec3 vBiN; varying vec3 vBiW; varying float vBiK;
#include <common>
#include <uv_pars_vertex>
#include <uv2_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <uv2_vertex>
	vBiK = 0.0;
	#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
		vColor = color; vBiK = floor( vColor.r * 0.25 + 0.0001 ); vColor.r -= vBiK * 4.0;
		#ifdef USE_INSTANCING_COLOR
			vColor.rgb *= instanceColor.xyz;
		#endif
	#else
	#include <color_vertex>
	#endif
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	vNormal = normalize( transformedNormal );
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	vec4 biP = vec4( transformed, 1.0 ); vBiN = objectNormal;
	#ifdef USE_INSTANCING
		biP = instanceMatrix * biP; vBiN = mat3( instanceMatrix ) * objectNormal;
	#endif
	vBiL = biP.xyz; vBiW = ( modelMatrix * biP ).xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;

  const FRAG = PH => `
uniform vec3 diffuse; uniform vec3 emissive; uniform float opacity;
${PH ? 'uniform vec3 specular; uniform float shininess;' : ''}
varying vec3 vViewPosition; varying vec3 vNormal;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <uv2_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <fog_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
${PARS}
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <emissivemap_fragment>
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= gl_FrontFacing ? 1.0 : -1.0;
	#endif
	vec3 V = normalize( vViewPosition );
	vec3 alb = diffuseColor.rgb;
	float gloss = ${PH ? 'clamp( shininess / 90.0, 0.12, 1.0 )' : '0.16'}, wet = 0.0, leaf = 0.0, ao = 1.0;
	float hi = max( alb.r, max( alb.g, alb.b ) ), lo = min( alb.r, min( alb.g, alb.b ) ), sat = ( hi - lo ) / max( hi, 0.001 );
	vec3 LN = normalize( vBiN ); vec3 bump = vec3( 0.0 );
	float green = smoothstep( 0.03, 0.14, alb.g - max( alb.r, alb.b ) );
	#ifndef USE_MAP
	#if defined( USE_COLOR ) && ${PH ? 0 : 1}
	{
		vec3 p = vBiL; float up = LN.y, dist = length( vViewPosition ), nearK = 1.0 - smoothstep( 25.0, 90.0, dist );
		float flatK = 1.0 - smoothstep( 0.004, 0.02, length( fwidth( vBiN ) ) / max( length( fwidth( vBiL ) ), 0.0001 ) ), floorK = smoothstep( 0.86, 0.97, up ) * flatK, k = floor( vBiK + 0.5 );
		gloss *= 1.0 - 0.75 * green;
		/* kleine Wasserflächen: See, Brunnen, Becken */
		float wat = ( k > 0.5 ? 0.0 : 1.0 ) * floorK * smoothstep( 0.985, 0.998, up ) * smoothstep( 0.10, 0.30, alb.b - alb.r ) * smoothstep( 0.62, 0.78, alb.b ) * smoothstep( 0.60, 0.70, alb.g / max( alb.b, 0.01 ) );
		#ifndef BI_LOW
		vec4 a = texture2D( biN, p.xz * 0.019 + p.y * 0.013 );
		#ifdef BI_ARR
		if ( k > 0.5 ) {
			/* Ausrichtung: Boden (x,z) · Wand (waagerecht, Höhe) · Dachschräge (First, Gefälle) */
			vec3 A = abs( LN ), tT, tB; vec2 uv;
			if ( k > 8.5 && k < 9.5 ) { tT = normalize( cross( vec3( 0.0, 1.0, 0.0 ), LN + vec3( 0.0001 ) ) ); tB = normalize( cross( tT, LN ) ); if ( tB.y > 0.0 ) tB = -tB; uv = vec2( dot( p, tT ), dot( p, tB ) ); }
			else if ( A.y > 0.62 ) { tT = vec3( 1.0, 0.0, 0.0 ); tB = vec3( 0.0, 0.0, 1.0 ); uv = p.xz; }
			else if ( flatK > 0.5 ) { tT = normalize( vec3( LN.z, 0.0, -LN.x ) ); tB = vec3( 0.0, -1.0, 0.0 ); uv = vec2( dot( p, tT ), -p.y ); }
			else if ( A.x > A.z ) { tT = vec3( 0.0, 0.0, -1.0 ); tB = vec3( 0.0, -1.0, 0.0 ); uv = vec2( -p.z, -p.y ); }
			else { tT = vec3( 1.0, 0.0, 0.0 ); tB = vec3( 0.0, -1.0, 0.0 ); uv = vec2( p.x, -p.y ); }
			vec2 sc = biSc( k ); vec4 t = texture( biA, vec3( uv / sc.x, k - 1.0 ) ); vec4 t2 = t;
			if ( k < 3.5 || k > 9.5 && k < 10.5 ) { t2 = texture( biA, vec3( uv.yx / ( sc.x * 3.7 ) + 0.31, k - 1.0 ) ); t = mix( t, t2, 0.36 ); }
			float dt = t.r * 2.0; alb *= mix( 1.0, dt, 0.92 ) * ( 0.88 + 0.24 * a.r );
			float isG = 1.0 - step( 1.5, k ), asp = step( 2.5, k ) * step( k, 3.5 ), rock = step( 9.5, k ) * step( k, 10.5 ), stone = max( rock, step( 14.5, k ) * step( k, 15.5 ) );
			alb *= mix( vec3( 1.0 ), mix( vec3( 0.66, 0.80, 0.62 ), vec3( 1.10, 0.98, 0.74 ), clamp( a.r * 0.75 + t.a * 0.35, 0.0, 1.0 ) ), isG ); alb = mix( alb, vec3( dot( alb, vec3( 0.34, 0.42, 0.24 ) ) ) * vec3( 1.02, 1.0, 0.99 ), asp * 0.85 );
			/* Moos auf Fels und Mauer, wo Licht hinkommt */
			alb = mix( alb, vec3( 0.36, 0.50, 0.17 ) * dt * ( 0.6 + 0.4 * hi ), stone * smoothstep( 0.50, 0.72, a.g + max( up, 0.0 ) * 0.55 - 0.12 ) * ( 0.75 - 0.45 * rock * step( 0.3, up ) ) * ( 1.0 - biCave * 0.7 ) * step( vBiW.x, 2500.0 ) );
			bump = ( tT * ( t.g - 0.5 ) + tB * ( t.b - 0.5 ) ) * 2.0 * sc.y * ( 1.0 - smoothstep( 40.0, 140.0, dist ) * 0.7 );
			gloss *= 0.5 + 1.1 * t.a; ao *= 0.80 + 0.20 * t.a; green *= isG;
		} else
		#endif
		{ alb *= 0.96 + 0.08 * a.g; }
		float wall = 1.0 - smoothstep( 0.10, 0.30, abs( up ) );
		ao *= mix( 1.0, 0.62 + 0.38 * smoothstep( 0.0, 1.5, vBiW.y + ( a.g - 0.5 ) * 0.6 ), wall * step( -0.5, vBiW.y ) );
		#endif
		if ( wat > 0.01 ) {
			vec4 r1 = texture2D( biN, p.xz * 0.10 + vec2( biT * 0.018, biT * 0.011 ) ), r2 = texture2D( biN, p.zx * 0.13 - vec2( biT * 0.015, -biT * 0.02 ) );
			bump += vec3( r1.a - r2.g, 0.0, r2.a - r1.g ) * 0.30 * wat; wet = wat; gloss = mix( gloss, 0.95, wat );
			alb = mix( alb, alb * vec3( 0.55, 0.85, 0.95 ), wat ); alb += wat * 0.22 * smoothstep( 0.62, 0.72, r1.g * 0.5 + r2.g * 0.5 );
		}
	}
	#endif
	#endif
	normal = normalize( normal + ( viewMatrix * vec4( bump, 0.0 ) ).xyz );
	alb = biLin( alb );
	/* Haut: rosiger Ton und Licht, das leicht durchscheint */
	float skin = ${PH ? 'smoothstep( 0.12, 0.3, alb.r ) * smoothstep( 0.42, 0.52, alb.g / max( alb.r, 0.01 ) ) * smoothstep( 0.86, 0.72, alb.g / max( alb.r, 0.01 ) ) * smoothstep( 0.20, 0.30, alb.b / max( alb.r, 0.01 ) ) * smoothstep( 0.78, 0.62, alb.b / max( alb.r, 0.01 ) )' : '0.0'}; alb = mix( alb, alb * vec3( 1.08, 1.0, 1.24 ), skin );
	vec3 N = inverseTransformDirection( normal, viewMatrix ), VW = inverseTransformDirection( V, viewMatrix );
	float nv = clamp( dot( normal, V ), 0.0, 1.0 ), fr = ( 1.0 - nv ) * ( 1.0 - nv ); fr *= fr;
	vec3 sky = biLin( biSky ), hor = biLin( biHor ), gnd = biLin( biGnd );
	/* Himmelslicht von oben, warmes Bodenlicht von unten */
	float hw = N.y * 0.5 + 0.5; vec3 amb = vec3( 0.0 );
	#if NUM_HEMI_LIGHTS > 0
		amb = mix( mix( biLin( hemisphereLights[ 0 ].groundColor ), vec3( 0.24 ) * dot( biLin( hemisphereLights[ 0 ].skyColor ), vec3( 0.4 ) ), 0.45 ) * 0.95, biLin( hemisphereLights[ 0 ].skyColor ) * 0.74 + mix( sky, vec3( dot( sky, vec3( 0.333 ) ) ), 0.55 ) * 0.26, hw ) * ${PH ? '1.16' : '1.0'};
	#endif
	#if NUM_HEMI_LIGHTS > 1
		amb += biLin( hemisphereLights[ 1 ].skyColor ) * 0.4;
	#endif
	amb += vec3( 0.082, 0.100, 0.150 ) * biNight * ( 1.0 - biCave ) * ${PH ? '2.1' : '1.0'}; /* Mondlicht: nachts bleibt alles gut erkennbar */
	vec3 lit = amb * mix( 0.80, 1.0, biNight ) * ao * alb, spec = vec3( 0.0 );
	float shadow = 1.0;
	#if NUM_DIR_LIGHTS > 0
	{
		vec3 L = directionalLights[ 0 ].direction, sc = biLin( directionalLights[ 0 ].color / PI ) * mix( 5.4, 4.4, max( biNight, biWx ) ); sc = mix( sc, vec3( dot( sc, vec3( 0.3, 0.6, 0.1 ) ) ), 0.42 ); float nl = dot( normal, L );
		#ifdef USE_SHADOWMAP
			shadow = getShadowMask();
			#if NUM_DIR_LIGHT_SHADOWS > 0
				vec2 es = abs( vDirectionalShadowCoord[ 0 ].xy - 0.5 ) * 2.0; shadow = mix( shadow, 1.0, smoothstep( 0.80, 0.98, max( es.x, es.y ) ) );
			#endif
		#endif
		float dl = ${PH ? 'smoothstep( -0.25, 1.0, nl ) * 1.05' : 'max( nl, 0.0 )'};
		dl = mix( dl, max( nl * 0.7 + 0.3, 0.0 ), leaf * 0.8 );
		lit += alb * sc * dl * shadow * mix( 1.0, ao, 0.4 );
		/* Licht scheint durch Blätter und Halme */
		#ifndef BI_LOW
		lit += alb * sc * leaf * 0.35 * pow( max( dot( -V, L ), 0.0 ), 3.0 ) * shadow;
		#endif
		vec3 H = normalize( L + V ); float se = mix( 12.0, 420.0, gloss * gloss );
		lit += alb * vec3( 1.0, 0.32, 0.20 ) * sc * skin * 0.22 * smoothstep( -0.6, 0.4, nl );
		spec += sc * pow( max( dot( normal, H ), 0.0 ), se ) * gloss * gloss * ( 0.55 + 2.2 * wet ) * shadow * step( 0.0, nl );
	}
	#endif
	#if NUM_POINT_LIGHTS > 0
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) { vec3 lv = pointLights[ i ].position + vViewPosition; float ld = length( lv ); lit += alb * biLin( pointLights[ i ].color / PI ) * max( dot( normal, lv / ld ), 0.0 ) * punctualLightIntensityToIrradianceFactor( ld, pointLights[ i ].distance, pointLights[ i ].decay ) * 2.0; }
	#endif
	/* Spiegelung des Himmels: Fenster, Lack, Wasser */
	vec3 R = reflect( -VW, N ); vec3 env = mix( hor, sky, smoothstep( 0.0, 0.55, R.y ) ); env = mix( gnd * 0.55, env, smoothstep( -0.12, 0.10, R.y ) );
	float refl = gloss * ( 0.035 + 0.75 * fr ); refl = mix( refl, 0.10 + 0.72 * fr, wet );
	lit = mix( lit, env, clamp( refl, 0.0, 0.9 ) * ( 1.0 - biCave * 0.6 ) );
	/* weiches Randlicht */
	lit += ( sky * 0.5 + hor * 0.5 ) * fr * ${PH ? '0.42' : '0.10'} * hw * ( 0.4 + 0.6 * shadow ) * ( 1.0 - wet );
	vec3 outgoingLight = biTone( lit + spec + biLin( totalEmissiveRadiance ) * 1.25 );
	gl_FragColor = vec4( outgoingLight, clamp( diffuseColor.a + wet * fr * 0.3, 0.0, 1.0 ) );
	#ifndef USE_COLOR_ALPHA
	gl_FragColor.a = max( gl_FragColor.a, 0.0 );
	#endif
	#ifdef USE_FOG
		float biF = smoothstep( fogNear, fogFar, fogDepth ); biF *= 1.0 - 0.25 * smoothstep( 4.0, 60.0, vBiW.y );
		vec3 fc = fogColor + vec3( 0.16, 0.10, 0.02 ) * biP5( max( dot( -VW, biSun ), 0.0 ) ) * ( 1.0 - biNight ) * ( 1.0 - biWx );
		gl_FragColor.rgb = mix( gl_FragColor.rgb, fc, biF );
	#endif
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;
  T.ShaderLib.lambert.vertexShader = T.ShaderLib.phong.vertexShader = VERT;
  /* Sparstufe (BI_LOW): eigener, kurzer Shader ohne Oberflächen-Texturen. Ein bloßes if im Shader kostet auf schwachen Grafikchips trotzdem Rechenzeit. */
  let low = null, lowK = null;
  let scene = null;
  function setLow(v) {
    const key = v + '|' + !!R; if (low === key) return; const first = !scene || lowK === null; low = key; lowK = v; const d = v ? '#define BI_LOW\n' : (R && R.capabilities.isWebGL2 ? 'precision highp sampler2DArray;\n#define BI_ARR\n' : '');
    T.ShaderLib.lambert.fragmentShader = d + FRAG(false); T.ShaderLib.phong.fragmentShader = d + FRAG(true);
    if (!first && scene) scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) if (m.isMeshLambertMaterial || m.isMeshPhongMaterial) m.needsUpdate = true; });
  }
  for (const M of [T.MeshLambertMaterial, T.MeshPhongMaterial]) M.prototype.customProgramCacheKey = function () { return (lowK ? 'L' : 'H') + this.onBeforeCompile.toString(); };
  setLow(false);
  T.MeshLambertMaterial.prototype.onBeforeCompile = T.MeshPhongMaterial.prototype.onBeforeCompile = NG.hook;
  /* WebGL 1: fwidth braucht die Erweiterung */
  for (const M of [T.MeshLambertMaterial, T.MeshPhongMaterial]) Object.defineProperty(M.prototype, 'extensions', { value: { derivatives: true }, writable: true });

  /* ---------- Himmel ---------- */
  NG.skyMat = () => new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: Object.assign({}, U),
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `uniform sampler2D biN; uniform float biT, biNight, biWx, biQ; uniform vec3 biSky, biHor, biSun, biSunC; varying vec3 vD;
float dens( vec2 p ) { vec4 a = texture2D( biN, p * 0.055 + biT * 0.0011 ), b = texture2D( biN, p * 0.19 + biT * 0.0019 ), c = texture2D( biN, p * 0.71 - biT * 0.001 ); return a.r * 0.74 + b.a * 0.24 + c.g * 0.05; }
void main() {
	vec3 d = normalize( vD ); float h = max( d.y, 0.0 ); vec3 c = mix( biHor, biSky, 1.0 - pow( 1.0 - h, 2.6 ) ); c *= 1.0 - 0.16 * smoothstep( 0.35, 1.0, h );
	float s = max( dot( d, biSun ), 0.0 ), day = ( 1.0 - biNight ) * ( 1.0 - biWx );
	c += vec3( 1.0, 0.86, 0.58 ) * ( pow( s, 6.0 ) * 0.13 + pow( s, 40.0 ) * 0.22 ) * day; c = mix( c, vec3( 1.0, 0.99, 0.92 ), smoothstep( 0.9985, 0.9991, s ) * day );
	/* Mond und Sterne */
	vec3 m = normalize( vec3( -0.5, 0.55, -0.45 ) ); float ms = dot( d, m ); c += vec3( 0.75, 0.82, 1.0 ) * ( smoothstep( 0.9988, 0.9992, ms ) * 0.9 + pow( max( ms, 0.0 ), 90.0 ) * 0.25 ) * biNight;
	vec3 q = d * 90.0, qi = floor( q ); float r = fract( sin( dot( qi, vec3( 12.98, 78.23, 37.71 ) ) ) * 43758.5 ); float st = step( 0.985, r ) * smoothstep( 0.35, 0.0, length( fract( q ) - 0.5 ) ); c += st * biNight * ( 0.6 + 0.4 * sin( biT * 2.0 + r * 900.0 ) ) * ( 1.0 - biWx );
	/* Wolken: weiche Haufen mit heller Sonnenseite */
	if ( d.y > 0.015 ) {
		vec2 p = d.xz / ( d.y + 0.16 ) * 4.2; float cov = mix( 0.565, 0.47, biWx ), n = dens( p ), a = smoothstep( cov, cov + 0.17, n ) * smoothstep( 0.015, 0.16, d.y );
		if ( a > 0.004 ) { float n2 = dens( p + biSun.xz * 0.55 ), l = clamp( 0.86 + ( n - n2 ) * 1.5 - ( n - cov ) * 0.35, 0.0, 1.0 );
			vec3 cd = mix( biHor * vec3( 0.86, 0.91, 0.98 ), vec3( 1.0, 0.995, 0.98 ), l ); cd = mix( cd, vec3( 0.62, 0.67, 0.74 ) * ( 0.7 + 0.45 * l ), biWx * 0.85 ); cd = mix( cd, mix( biSky, biHor, 0.7 ) * ( 0.9 + 0.7 * l ), biNight * 0.92 ); c = mix( c, cd, a * 0.93 ); }
	}
	gl_FragColor = vec4( c, 1.0 );
}` });

  /* ---------- Meer ---------- */
  NG.ocean = function (water, isl) {
    const N = isl.length; const m = new T.ShaderMaterial({
      fog: true, uniforms: Object.assign({ uIsl: { value: isl }, uCol: { value: water.material.color }, fogColor: { value: new C3() }, fogNear: { value: 1 }, fogFar: { value: 1000 } }, U),
      vertexShader: 'varying vec3 vW; varying float vF; void main(){ vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 mv = viewMatrix * w; vF = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: SKYFN + `uniform sampler2D biN; uniform float biT, biNight, biWx, biQ; uniform vec3 biSky, biHor, biSun, biSunC, uCol, uIsl[${N}], fogColor; uniform float fogNear, fogFar; varying vec3 vW; varying float vF;
void main() {
	vec2 p = vW.xz; float d = 1e5; for ( int i = 0; i < ${N}; i++ ) d = min( d, distance( p, uIsl[ i ].xy ) - uIsl[ i ].z );
	vec3 V = normalize( cameraPosition - vW ); float dist = length( cameraPosition - vW );
	vec4 a = texture2D( biN, p * 0.021 + vec2( biT * 0.0065, biT * 0.0042 ) ), b = texture2D( biN, p.yx * 0.047 - vec2( biT * 0.009, -biT * 0.0052 ) ), c = texture2D( biN, p * 0.16 + vec2( -biT * 0.022, biT * 0.017 ) );
	float am = mix( 0.34, 0.07, smoothstep( 20.0, 260.0, dist ) );
	vec3 n = normalize( vec3( ( a.a - b.g + ( c.g - 0.5 ) * 0.7 ) * am, 1.0, ( b.a - a.g + ( c.a - 0.5 ) * 0.7 ) * am ) );
	float shal = 1.0 - smoothstep( -2.0, 30.0, d + ( a.r - 0.5 ) * 9.0 );
	vec3 deep = biLin( uCol * vec3( 0.42, 0.74, 0.92 ) ), tur = biLin( uCol * vec3( 1.25, 1.18, 0.96 ) + vec3( 0.04, 0.05, 0.0 ) ); vec3 col = mix( deep, tur, shal * shal );
	/* Lichtnetz im flachen Wasser */
	col += tur * 0.5 * shal * pow( 1.0 - abs( a.a - b.a ) * 1.6, 8.0 ) * ( 1.0 - biNight );
	float nv = max( dot( n, V ), 0.0 ), fr = 0.03 + 0.80 * pow( 1.0 - nv, 4.2 ); vec3 R = reflect( -V, n ); vec3 sk = mix( biLin( biHor ), biLin( biSky ), smoothstep( 0.0, 0.5, abs( R.y ) ) ) * ( 1.0 - 0.35 * biWx );
	col = mix( col * ( 1.0 - 0.55 * biNight ), sk, fr );
	vec3 H = normalize( biSun + V ); col += vec3( 1.0, 0.92, 0.74 ) * pow( max( dot( n, H ), 0.0 ), 260.0 ) * 2.4 * ( 1.0 - biWx ) * ( 1.0 - 0.75 * biNight );
	/* Brandung: Schaumsaum und zwei auslaufende Wellen */
	float e = d + ( b.g - 0.5 ) * 5.0, w = 0.0; for ( int k = 0; k < 2; k++ ) { float ph = fract( biT * 0.07 + float( k ) * 0.5 ), pos = mix( 15.0, -1.0, ph ); w += smoothstep( 1.5, 0.0, abs( e - pos ) ) * smoothstep( 0.0, 0.3, ph ) * ( 1.0 - smoothstep( 0.8, 1.0, ph ) ); }
	float foam = clamp( smoothstep( 3.0, -2.5, e ) * 0.85 + w * 0.65, 0.0, 1.0 ) * smoothstep( 0.30, 0.62, c.g * 0.6 + b.a * 0.4 + smoothstep( 2.0, -3.0, e ) * 0.3 );
	foam += smoothstep( 0.80, 0.92, a.a * 0.5 + c.g * 0.5 ) * 0.35 * ( 1.0 - smoothstep( 80.0, 240.0, dist ) );
	col = mix( col, vec3( 0.92 ) * ( 1.0 - 0.72 * biNight ), clamp( foam, 0.0, 0.92 ) );
	col = biTone( col ); col = mix( col, fogColor, smoothstep( fogNear, fogFar * 1.25, vF ) );
	gl_FragColor = vec4( col, 1.0 );
}` });
    m.color = water.material.color; water.material = m; NG.oceanMat = m;
  };

  /* ---------- Schatten der Sonne: Karte folgt dem Spieler, in ganzen Bildpunkten (kein Flimmern) ---------- */
  let sun = null, shK = 0, scanT = 0, shOn = false, frameN = 0;
  const SUN = new V3(60, 82, 40).normalize(), _x = new V3(), _y = new V3(), _c = new V3();
  NG.sunDir = SUN; U.biSun.value.copy(SUN);
  NG.init = function (o) {
    R = o.renderer; scene = o.scene; sun = o.sun; coarse = o.coarse; NG.caps = R.capabilities;
    try { const gl = R.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'); NG.soft = !!ex && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(ex.UNMASKED_RENDERER_WEBGL))); } catch (e) { }
    R.info.autoReset = false; R.shadowMap.enabled = true; R.shadowMap.type = coarse ? T.PCFShadowMap : T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    const s = sun.shadow, k = coarse ? 34 : 46; shK = k; s.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048); s.camera.left = s.camera.bottom = -k; s.camera.right = s.camera.top = k; s.camera.near = 10; s.camera.far = 260; s.bias = -.0006; s.normalBias = .06; s.radius = 1.6;
    _y.set(0, 1, 0).cross(SUN).normalize(); _x.copy(SUN).cross(_y).normalize(); NG.setTier(o.tier); NG.loadSurfaces();
  };
  NG.setTier = function (t) {
    if (NG.force === '1') t = 0; else if (NG.force === '2') t = 1; else if (NG.force === '3') t = 2; else if (NG.force === '0' || NG.soft) t = 3; NG.tier = t; U.biQ.value = t < 3 ? 1 : 0; setLow(t > 2);
    const on = t < 2; if (on !== shOn) { shOn = on; sun.castShadow = on; scanT = 0; } if (NG.onTier) NG.onTier(t);
  };
  NG.shadows = () => shOn;
  /* neue Objekte bekommen Schatten: alles Undurchsichtige mit Licht-Material */
  NG.scan = function () {
    scene.traverse(o => { if (!o.isMesh || o.userData.ngS) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; o.userData.ngS = 1; if (!m || !(m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return; o.receiveShadow = true; if (m.transparent || o.userData.noShadow || o.renderOrder <= -80 || o.userData.detail === 1 && !o.isInstancedMesh) return; o.castShadow = true; });
  };
  /* vor jedem Bild: Sonne zum Ziel schieben, Werte setzen */
  NG.frame = function (dt, t, tx, tz, night, wx, cave) {
    U.biT.value = t % 3600; U.biNight.value = night; U.biWx.value = wx; U.biCave.value = cave ? 1 : 0; frameN++;
    if ((scanT -= dt) <= 0) { scanT = 1.5; if (shOn) NG.scan(); }
    const tex = shK * 2 / sun.shadow.mapSize.x; _c.set(tx, 0, tz); const a = Math.round(_c.dot(_x) / tex) * tex, b = Math.round(_c.dot(_y) / tex) * tex, d = _c.dot(SUN);
    _c.set(0, 0, 0).addScaledVector(_x, a).addScaledVector(_y, b).addScaledVector(SUN, d); sun.target.position.copy(_c); sun.position.copy(_c).addScaledVector(SUN, 120);
    /* Handy: Schattenkarte nur jedes zweite Bild neu zeichnen */
    if (shOn && frameN % (NG.shadowEvery || (coarse ? 2 : 1)) === 0) R.shadowMap.needsUpdate = true;
  };

  /* ---------- Nachbearbeitung ---------- */
  let P = null;
  function quadMat(fs, un) { return new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: un, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: 'varying vec2 vUv;\n' + fs }); }
  function buildPost(w, h) {
    const rt = (x, y) => new T.WebGLRenderTarget(Math.max(1, x | 0), Math.max(1, y | 0), { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: false, stencilBuffer: false });
    P = { w, h, main: R.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(w, h, { format: T.RGBAFormat, stencilBuffer: false }) : new T.WebGLRenderTarget(w, h, { format: T.RGBAFormat, stencilBuffer: false }), a: rt(w / 4, h / 4), b: rt(w / 4, h / 4), c: rt(w / 10, h / 10), d: rt(w / 10, h / 10), cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc: new T.Scene() };
    P.main.texture.minFilter = P.main.texture.magFilter = T.LinearFilter; P.main.texture.generateMipmaps = false; if (P.main.samples) P.main.samples = 4;
    P.bright = quadMat('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3( 0.0 ); for ( int i = 0; i < 4; i++ ) { vec2 o = vec2( i < 2 ? -1.0 : 1.0, ( i == 0 || i == 2 ) ? -1.0 : 1.0 ); c += texture2D( t, vUv + o * px ).rgb; } c *= 0.25; float l = max( c.r, max( c.g, c.b ) ); gl_FragColor = vec4( c * smoothstep( 0.80, 1.0, l ), 1.0 ); }', { t: { value: null }, px: { value: new T.Vector2() } });
    P.blur = quadMat('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = texture2D( t, vUv ).rgb * 0.227; c += ( texture2D( t, vUv + px * 1.385 ).rgb + texture2D( t, vUv - px * 1.385 ).rgb ) * 0.316; c += ( texture2D( t, vUv + px * 3.231 ).rgb + texture2D( t, vUv - px * 3.231 ).rgb ) * 0.0703; gl_FragColor = vec4( c, 1.0 ); }', { t: { value: null }, px: { value: new T.Vector2() } });
    P.out = quadMat(`uniform sampler2D t, g, g2; uniform float asp, vig, pulse; void main(){ vec3 c = texture2D( t, vUv ).rgb; vec3 bl = texture2D( g, vUv ).rgb * 0.16 + texture2D( g2, vUv ).rgb * 0.22; c = 1.0 - ( 1.0 - c ) * ( 1.0 - bl );
	c = mix( c, c * c * ( 3.0 - 2.0 * c ), 0.16 ); float l = dot( c, vec3( 0.3, 0.59, 0.11 ) ); c = mix( vec3( l ), c, 1.16 ); vec2 q = ( vUv - 0.5 ) * vec2( mix( 1.0, asp, 0.35 ), 1.0 ); c *= 1.0 - vig * smoothstep( 0.35, 0.95, length( q ) ); c += pulse; gl_FragColor = vec4( c, 1.0 ); }`, { t: { value: null }, g: { value: null }, g2: { value: null }, asp: { value: 1 }, vig: { value: .2 }, pulse: { value: 0 } });
    P.q = new T.Mesh(new T.PlaneGeometry(2, 2), P.out); P.q.frustumCulled = false; P.sc.add(P.q);
  }
  function freePost() { if (!P) return; for (const k of ['main', 'a', 'b', 'c', 'd']) P[k].dispose(); for (const k of ['bright', 'blur', 'out']) P[k].dispose(); P.q.geometry.dispose(); P = null; }
  const _s = new T.Vector2();
  function pass(mat, src, dst, x, y) { P.q.material = mat; mat.uniforms.t.value = src.texture; if (mat.uniforms.px) mat.uniforms.px.value.set(x, y); R.setRenderTarget(dst); R.render(P.sc, P.cam); }
  NG.render = function (sc, cam) {
    R.info.reset(); if (NG.tier > 0) { if (P) freePost(); R.render(sc, cam); return; }
    R.getDrawingBufferSize(_s); if (!P || P.w !== _s.x || P.h !== _s.y) { freePost(); buildPost(_s.x, _s.y); }
    try {
      R.setRenderTarget(P.main); R.render(sc, cam); const au = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false;
      pass(P.bright, P.main, P.a, 1 / P.w, 1 / P.h); pass(P.blur, P.a, P.b, 1 / P.a.width, 0); pass(P.blur, P.b, P.a, 0, 1 / P.a.height);
      pass(P.blur, P.a, P.c, 1 / P.c.width, 0); pass(P.blur, P.c, P.d, 0, 1.6 / P.c.height); pass(P.blur, P.d, P.c, 1.6 / P.c.width, 0);
      P.out.uniforms.g.value = P.a.texture; P.out.uniforms.g2.value = P.c.texture; P.out.uniforms.asp.value = P.w / P.h; pass(P.out, P.main, null); R.shadowMap.needsUpdate = au;
    } finally { R.setRenderTarget(null); }
  };
  return NG;
})();
