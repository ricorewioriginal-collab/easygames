/* RicoReWi World – Echtwelt: natürliche Oberflächen für alles, was zur Umgebung gehört. Ein gemeinsamer Zusatz im Standard-Shader gibt Wänden
 *  Putzkörnung, Regenläufer und Schmutz am Sockel, Böden Flecken, und nimmt knalligen Farben die Sättigung. Leuchtschilder und Figuren bleiben, wie sie sind. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE, K = T.ShaderLib.physical;
  K.fragmentShader = K.fragmentShader.replace('void main() {', `#ifdef ALT
    float ewH( vec2 p ){ p = fract( p * vec2( 0.1031, 0.1137 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x * 7.13 + p.y * 3.7 ); }
    float ewN( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( ewH( i ), ewH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( ewH( i + vec2( 0.0, 1.0 ) ), ewH( i + 1.0 ), f.x ), f.y ); }
    #endif
    void main() {`).replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
    #if defined( ALT ) && ! defined( FLAT_SHADED )
    { vec3 ewN3 = inverseTransformDirection( normalize( vNormal ), viewMatrix ), ewP = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition; float ewD = length( vViewPosition );
      float ewL = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ); float ewS = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ); ewS = ( ewS - min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) / max( ewS, 0.02 ); diffuseColor.rgb = mix( vec3( ewL ), diffuseColor.rgb, ALT * ( 1.0 - 0.42 * ewS ) );
      if ( abs( ewN3.y ) < 0.5 ) { float h = abs( ewN3.z ) > abs( ewN3.x ) ? ewP.x : ewP.z + 37.0, gr = ewN( vec2( h * 0.31, ewP.y * 0.23 ) );
        diffuseColor.rgb *= ( 0.80 + 0.30 * gr ) * mix( vec3( 1.0 ), vec3( 1.02, 0.97, 0.89 ), gr );
        #ifndef SPARSAM
        diffuseColor.rgb *= 1.0 - 0.26 * smoothstep( 0.55, 0.95, ewN( vec2( h * 2.6, ewP.y * 0.11 ) ) ) * smoothstep( 0.35, 0.75, gr );
        if ( ewD < 46.0 ) diffuseColor.rgb *= 1.0 + ( ewN( vec2( h, ewP.y ) * 11.0 ) * 0.5 + ewN( vec2( h, ewP.y ) * 31.0 ) * 0.5 - 0.5 ) * 0.22 * ( 1.0 - ewD / 46.0 );
        #endif
        diffuseColor.rgb *= mix( 0.68, 1.0, smoothstep( -0.1, 1.5 + gr, ewP.y ) );
      } else if ( ewN3.y > 0.5 ) diffuseColor.rgb *= ( 0.82 + 0.24 * ewN( ewP.xz * 0.37 ) ) * mix( 1.0, 0.46, smoothstep( 0.1, 0.5, ewL ) ); }
    #endif`);
  /** nach dem Aufbau: alle Umgebungsmaterialien markieren (Figuren, Autolack, Glas und Leuchtendes nicht) */
  function build(A) {
    const E = RW.Engine, M = new Set(), nein = new Set(), autos = new Set((A.cars || []).map(c => c.m)); (function lauf(o) { if (autos.has(o)) return; if (o.isMesh && o.material) for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial) (o.isSkinnedMesh ? nein : M).add(m); o.children.forEach(lauf); })(A.group);
    const sp = E.handy || !E.q; let n = 0; for (const m of M) { if (nein.has(m) || m.transparent || m.metalness > .45 || m.roughness < .3 || m === E.laub || m.userData.keinAlt || !sp && m.map && m.map.image && /grass/.test(m.map.image.src || '') || m.emissiveMap && !m.userData.nightMax) continue; m.defines = Object.assign({ STANDARD: '' }, m.defines, { ALT: m.map ? '0.86' : '0.7' }, sp ? { SPARSAM: 1 } : {}); m.needsUpdate = true; n++; }
    // Leuchtkanten und Lichterketten: bei Tageslicht nur ein Schimmer, nachts volle Kraft
    const L = new Set(); A.group.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.isMeshBasicMaterial && m.toneMapped === false && !m.map && !m.transparent && Math.max(m.color.r, m.color.g, m.color.b) > 1.2) L.add(m); });
    const D = [...L].map(m => ({ m, c: m.color.clone(), z: m.color.clone() })); let an = 1; A.nightMats.push({ userData: { nightMax: 1, nightMin: .26 }, set emissiveIntensity(v) { an = v; for (const d of D) if (d.m.color.equals(d.z)) { d.m.color.copy(d.c).multiplyScalar(v); d.z.copy(d.m.color); } }, get emissiveIntensity() { return an; } });
    return n;
  }
  /** echte Tannenzweige rund um einen Weihnachtsbaum: R unten, H Höhe, y0 unterster Kranz – eine Instanzengruppe */
  let zm = null, pg = null; function tanne(g, R0, H, y0) {
    const E = RW.Engine; if (!zm) { const lt = E.texLoader.load('assets/tex/leaf_pine.webp'); lt.encoding = T.sRGBEncoding; zm = new T.MeshStandardMaterial({ map: lt, alphaTest: .35, side: T.DoubleSide, roughness: .85, color: '#c4d2b4' }); zm.userData.keinAlt = 1; pg = new T.PlaneGeometry(1.9, 2.3); pg.translate(0, 1, 0); const nr = pg.attributes.normal; for (let k = 0; k < nr.count; k++) nr.setXYZ(k, 0, .75, .66); pg.boundingSphere = new T.Sphere(new T.Vector3(0, 6, 0), 9); }
    const n = [150, 230, 380][E.q], k = H / 12, im = new T.InstancedMesh(pg, zm, n), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ');
    for (let i = 0; i < n; i++) { const t = 1 - Math.sqrt(1 - i / n * .985), R = R0 * (1 - t) + .2, an = i * 2.39996, sc = (.62 + .62 * (1 - t)) * (.35 + .65 * k), ri = Math.max(0, R - 1.75 * sc); e.set(1.75 + Math.sin(i * 7.1) * .2, an, Math.sin(i * 3.3) * .2); m4.compose(new T.Vector3(Math.sin(an) * ri, y0 + t * (H - y0) + Math.sin(i * 5.7) * .22 * k, Math.cos(an) * ri), q.setFromEuler(e), new T.Vector3(sc, sc, sc)); im.setMatrixAt(i, m4); }
    im.castShadow = E.q > 1; g.add(im); return im;
  }
  RW.Echtwelt = { build, tanne };
})(typeof window !== 'undefined' ? window : globalThis);
