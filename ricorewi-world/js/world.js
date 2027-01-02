/* RicoReWi World – Grafik und Welt: Renderer, Licht (Tageszeit), Umgebungskarte, Materialien, Stadt und Innenräume.
   Three.js r128 + GLTFLoader, realistische Figuren aus ../figuren/, CC0-Texturen und -Modelle (Poly Haven, ambientCG) – siehe CREDITS.md. */
(function (root) {
  'use strict';
  const RW = root.RW, D = RW.Data, T = root.THREE;
  const E = RW.Engine = {};
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const A = 'assets/';

  // ---------------------------------------------------------------- Grundgerüst
  E.init = function (canvas, quality) {
    if (RW.Echt) RW.Echt.init(T, quality); E.q = quality;   // 0 niedrig, 1 mittel, 2 hoch
    // Sparsamer Weg für Handy, Tablet, Fernseher: direkt auf den Bildschirm zeichnen statt über große HDR-Zwischenbilder (dort bremst der Speicher, nicht die Rechenleistung)
    E.handy = quality === 0 || quality === 1 && (E.spar || !root.matchMedia || root.matchMedia('(pointer: coarse)').matches || !root.matchMedia('(pointer: fine)').matches);   // auch Fernseher, „Schnell“ und Rechner, die vorher zu langsam waren
    if (E.handy) handyLook();
    // Lampenlicht auf Straßen glänzt, brennt aber nicht mehr zu weißen Flecken aus
    for (const k of ['standard', 'physical']) { const l = T.ShaderLib[k]; if (l && !l.fragmentShader.includes('glanzDeckel')) l.fragmentShader = l.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n float glanzDeckel = mix( 6.0, 0.22, smoothstep( 0.2, 0.5, material.specularRoughness ) ); reflectedLight.directSpecular /= 1.0 + reflectedLight.directSpecular / glanzDeckel;\n #ifdef RUHIG\n reflectedLight.indirectSpecular = min( reflectedLight.indirectSpecular, vec3( 0.2 ) );\n #endif'); }
    const r = E.renderer = new T.WebGLRenderer({ canvas, antialias: quality > 0, powerPreference: 'high-performance', alpha: true });
    r.setClearColor(0x000000, 1);   // deckend; nur „Leinwand-Löcher“ (Kino-Video dahinter) schreiben Alpha 0
    r.setPixelRatio(Math.min(root.devicePixelRatio || 1, [1, 1.5, 2][quality]));
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = E.tm(); r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = quality > 0; r.shadowMap.type = E.handy ? T.PCFShadowMap : T.PCFSoftShadowMap;
    E.scene = new T.Scene();
    E.camera = new T.PerspectiveCamera(55, 1, 0.1, 1900);
    E.texLoader = new T.TextureLoader();
    E.gltf = new T.GLTFLoader();
    E.kit = root.EasyFiguren.create({ THREE: T, GLTFLoader: T.GLTFLoader, base: '../figuren/', srgb: true });
    // Skelett-Texturen beim Entfernen wieder freigeben, sonst wächst der Speicher mit jeder Begegnung
    const frei = f => { if (!f || !f.root || f.frei) return f; f.frei = 1; const d = f.dispose; f.dispose = () => { f.root.traverse(o => { const k = o.isSkinnedMesh && o.skeleton; if (k && k.boneTexture) { k.boneTexture.dispose(); k.boneTexture = undefined; } }); if (d) d.call(f); }; return f; };
    const mk = E.kitRaw = E.kit.make; E.kit.make = async look => frei(await mach(look)); const mach = async look => {
      if (look && look.sport && RW.Sport) { const f = await RW.Sport.make(look, look.sport).catch(e => { console.warn('Sportfigur', e); return null; }); if (f) return f; }
      // Echte Figur (js/people.js): look.people = Modell-Kennung; sonst Baukasten-Figur mit Merch-Aufdrucken und Tattoos
      if (look && look.people != null && look.people !== '' && RW.People) { const f = await RW.People.make(look.people, { size: look.size, look }).catch(() => null); if (f) return f; }
      const kf = await mk(RW.Style ? RW.Style.kit(look) : look); return RW.Tanz ? RW.Tanz.wrap(kf) : kf;
    };
    E.pmrem = new T.PMREMGenerator(r);
    E.aniso = Math.min(E.handy ? 4 : 8, r.capabilities.getMaxAnisotropy());
    E.resize();
    try { FX = fxInit(); } catch (e) { FX = null; }
  };
  // ---------------------------------------------------------------- Leuchten (Bloom): Leuchtschilder, Lampen, Funken glühen nach
  // Eigene kleine Nachbearbeitung ohne Zusatzbibliothek: Szene in ein HDR-Ziel, helle Teile herausfiltern, zweimal weichzeichnen,
  // dann zusammensetzen mit ACES-Filmlook und sRGB. Nur ab mittlerer Qualität und wenn das Gerät Gleitkomma-Ziele kann.
  let FX = null; E.tm = () => E.handy ? T.CustomToneMapping : T.ACESFilmicToneMapping;
  // Farblook des Abschluss-Bildes (ACES, kühle Schatten, warme Lichter, etwas mehr Sättigung) gleich im Material rechnen
  function handyLook() {
    const K = 'tonemapping_pars_fragment', c = T.ShaderChunk[K]; if (!c || c.includes('handyLook')) return;
    T.ShaderChunk[K] = c.replace(/vec3 CustomToneMapping\( vec3 color \) \{[^}]*\}/, `vec3 CustomToneMapping( vec3 color ) { // handyLook – die Belichtung trägt in Vierer-Schritten den Abendton mit
      float ab = floor( toneMappingExposure * 0.25 ), ex = toneMappingExposure - ab * 4.0, rg = floor( ab / 11.0 ); ab = ( ab - rg * 11.0 ) * 0.1; rg *= 0.125; color *= ex / 0.6; color /= 1.0 + 0.8 * max( 0.0, max( color.r, max( color.g, color.b ) ) - 0.5 );   // helle Flächen in der Sonne behalten Zeichnung
     
      const mat3 ein = mat3( 0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777 ); const mat3 aus = mat3( 1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602 );
      vec3 c = clamp( aus * RRTAndODTFit( ein * color ), 0.0, 1.0 ); float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c = max( vec3( 0.0 ), mix( vec3( l ), c, 1.10 - 0.34 * rg ) );
      return c * mix( vec3( 0.95, 0.99, 1.07 ), vec3( 1.05, 0.993, 0.97 ), smoothstep( 0.05, 0.6, l ) ) * mix( vec3( 1.0 ), vec3( 1.06, 0.95, 1.06 ), ab ) + vec3( 0.010, 0.0, 0.018 ) * ab * ( 1.0 - smoothstep( 0.0, 0.32, l ) ); }`);
    // Glanzlichter nur auf Flächen, die wirklich glänzen; Umgebungsglanz ohne die aufwendige Mehrfachstreuung (kaum sichtbar)
    const L = 'lights_physical_pars_fragment'; T.ShaderChunk[L] = T.ShaderChunk[L].replace(/(\t#else\s*)(reflectedLight\.directSpecular \+= \( 1\.0 - clearcoatDHR \) \* irradiance \* BRDF_Specular_GGX)/, '$1if ( material.specularRoughness < 0.68 ) $2')
      .replace(/vec3 singleScattering = vec3\( 0\.0 \);[\s\S]*?reflectedLight\.indirectDiffuse \+= diffuse \* cosineWeightedIrradiance;/, 'vec2 fab = integrateSpecularBRDF( saturate( dot( geometry.normal, geometry.viewDir ) ), material.specularRoughness ); vec3 glanz = material.specularColor * fab.x + fab.y; reflectedLight.indirectSpecular += clearcoatInv * radiance * glanz; reflectedLight.indirectDiffuse += ( 1.0 - glanz ) * material.diffuseColor * irradiance * RECIPROCAL_PI;');
    // Schatten: vier Proben mit weichem Übergang statt siebzehn
    const P = 'shadowmap_pars_fragment', p = T.ShaderChunk[P], i = p.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), j = p.indexOf('#elif', i); if (i > 0 && j > i) T.ShaderChunk[P] = p.slice(0, i) + `#if defined( SHADOWMAP_TYPE_PCF )
      vec2 tx = 1.0 / shadowMapSize, q = shadowCoord.xy * shadowMapSize - 0.5, fq = fract( q ), b0 = ( floor( q ) + 0.5 ) * tx;
      shadow = mix( mix( texture2DCompare( shadowMap, b0, shadowCoord.z ), texture2DCompare( shadowMap, b0 + vec2( tx.x, 0.0 ), shadowCoord.z ), fq.x ), mix( texture2DCompare( shadowMap, b0 + vec2( 0.0, tx.y ), shadowCoord.z ), texture2DCompare( shadowMap, b0 + tx, shadowCoord.z ), fq.x ), fq.y );
    ` + p.slice(j);
  }
  function fxInit() {
    const r = E.renderer, gl2 = r.capabilities.isWebGL2;
    if (E.q < 1 || E.handy || (!gl2 && !r.extensions.get('OES_texture_half_float'))) return null;
    const type = T.HalfFloatType, mk = (w, h) => new T.WebGLRenderTarget(w, h, { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    const scene = gl2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(1, 1, { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: true }) : new T.WebGLRenderTarget(1, 1, { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: true });
    if (scene.samples != null) scene.samples = 4;
    // Tiefe des Bildes: für Schatten in Ecken, Dunst, Sonnenstrahlen und Kino-Unschärfe
    if (gl2 && E.q > 0) { scene.depthTexture = new T.DepthTexture(1, 1); scene.depthTexture.format = T.DepthStencilFormat; scene.depthTexture.type = T.UnsignedInt248Type; }
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); sc.add(quad);
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const bright = new T.ShaderMaterial({ uniforms: { t: { value: null }, th: { value: 1.0 } }, vertexShader: vs, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float h = c.r + c.g + c.b; if (!(h >= 0.0 && h < 1e4)) c = vec3(0.0); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + 0.6, l), 1.0); }' });
    const blur = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: vs, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }' });
    const TIEFE = 'uniform sampler2D d; uniform vec2 nf; float tief(vec2 u){ float z = texture2D(d, u).r * 2.0 - 1.0; return 2.0 * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x)); }';
    // Umgebungsverdeckung in halber Auflösung: dunkelt Ecken, Traufen, Fugen und den Boden unter Autos und Figuren ab
    const ao = new T.ShaderMaterial({ uniforms: { d: { value: null }, nf: { value: new T.Vector2(.1, 900) }, tn: { value: new T.Vector2() }, px: { value: new T.Vector2() } }, vertexShader: vs, depthTest: false, depthWrite: false, defines: { N: E.q > 1 ? 14 : 9 }, extensions: { derivatives: true },
      fragmentShader: TIEFE + `uniform vec2 tn, px; varying vec2 vUv; vec3 ort(vec2 u, float z){ return vec3((u * 2.0 - 1.0) * tn * z, -z); }
        void main(){ float z = tief(vUv); if (z > 120.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; } vec3 p = ort(vUv, z), a = ort(vUv + vec2(px.x, 0.0), tief(vUv + vec2(px.x, 0.0))) - p, a2 = p - ort(vUv - vec2(px.x, 0.0), tief(vUv - vec2(px.x, 0.0))), b = ort(vUv + vec2(0.0, px.y), tief(vUv + vec2(0.0, px.y))) - p, b2 = p - ort(vUv - vec2(0.0, px.y), tief(vUv - vec2(0.0, px.y)));
          vec3 n = normalize(cross(abs(a.z) < abs(a2.z) ? a : a2, abs(b.z) < abs(b2.z) ? b : b2)); float w = fract(52.9829 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) * 6.283, o = 0.0, R = 0.95, rs = min(0.16, R / (z * tn.y) * 0.5);
          for (int i = 0; i < N; i++) { float f = (float(i) + 0.5) / float(N), q = w + float(i) * 2.4; vec2 u = vUv + vec2(cos(q) * tn.y / tn.x, sin(q)) * rs * f; float zz = tief(u); vec3 v = ort(u, zz) - p; float l2 = dot(v, v); o += max(0.0, dot(v, n) - 0.035 - z * 0.004) / (l2 + 0.06) * (1.0 - smoothstep(R * 0.8, R * 1.8, sqrt(l2))); }
          gl_FragColor = vec4(clamp(1.0 - o * 1.15 / float(N) * mix(1.0, 0.0, smoothstep(60.0, 120.0, z)), 0.0, 1.0), z, 0.0, 1.0); }` });
    const aoB = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec2 m = texture2D(t, vUv).rg; float s = m.r, w = 1.0; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec2 q = texture2D(t, vUv + d * float(i)).rg; float g = exp(-abs(q.g - m.g) / (0.05 + m.g * 0.02)) * (1.0 - abs(float(i)) * 0.2); s += q.r * g; w += g; } gl_FragColor = vec4(s / w, m.g, 0.0, 1.0); }' });
    // Sonnenstrahlen: heller Himmel um die Sonne, vom Vordergrund verdeckt, in Viertelauflösung nach außen gezogen
    const str = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: null }, nf: { value: new T.Vector2(.1, 900) }, s: { value: new T.Vector2() } }, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: TIEFE + 'uniform sampler2D t; uniform vec2 s; varying vec2 vUv; void main(){ vec2 st = (s - vUv) / 26.0, u = vUv; float j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))); u += st * j; float o = 0.0, w = 1.0; for (int i = 0; i < 26; i++) { if (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) { float h = step(nf.y * 0.7, tief(u)); vec2 q = (u - s) * vec2(1.7, 1.0); o += h * w * exp(-dot(q, q) * 9.0); } w *= 0.94; u += st; } gl_FragColor = vec4(vec3(o / 15.0), 1.0); }' });
    const comp = new T.ShaderMaterial({ defines: scene.depthTexture ? { TIEF: 1 } : {}, uniforms: { t: { value: null }, b1: { value: null }, b2: { value: null }, ex: { value: 1.05 }, k: { value: 0.75 }, vig: { value: 0.22 }, gr: { value: new T.Vector3(.5, 0, 1.12) }, d: { value: null }, a: { value: null }, r: { value: null }, nf: { value: new T.Vector2(.1, 900) }, ds: { value: new T.Vector4(0, 0, 0, 0) }, dc: { value: new T.Color() }, sc: { value: new T.Color() }, sk: { value: 0 }, fo: { value: new T.Vector3(0, 0, 0) }, asp: { value: 1.7 } }, vertexShader: vs, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D t, b1, b2; uniform float ex, k, vig; uniform vec3 gr; varying vec2 vUv;
        #ifdef TIEF
        ` + TIEFE + ` uniform sampler2D a, r; uniform vec4 ds; uniform vec3 dc, sc, fo; uniform float sk, asp;
        #endif

        vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
        vec3 aces(vec3 c){ const mat3 i = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777); const mat3 o = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602); c *= ex / 0.6; c = i * c; c = RRTAndODTFit(c); c = o * c; return clamp(c, 0.0, 1.0); }
        vec3 srgb(vec3 c){ return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308)))); }
        void main(){ vec4 s = texture2D(t, vUv); float hs = s.r + s.g + s.b; if (!(hs >= 0.0 && hs < 1e4)) s.rgb = vec3(0.3); vec3 c = s.rgb; float al = clamp(s.a * 3.0, 0.0, 1.0);
          #ifdef TIEF
          float z = tief(vUv);
          if (fo.z > 0.01) { float cz = clamp(abs(z - fo.x) / max(z, 0.1) * 2.4 - fo.y, 0.0, 1.0) * fo.z; if (cz > 0.02) { vec3 q = c; float w = 1.0; for (int i = 0; i < 18; i++) { float f = sqrt((float(i) + 0.5) / 18.0) * cz * 0.011, g = float(i) * 2.4; vec2 u = vUv + vec2(cos(g) / asp, sin(g)) * f; float zz = tief(u), m = zz < z - 0.6 && abs(zz - fo.x) < 0.8 ? 0.0 : 1.0; q += min(texture2D(t, u).rgb, vec3(6.0)) * m; w += m; } c = q / w; } }
          if (z < nf.y * 0.7) { c *= mix(1.0, texture2D(a, vUv).r, ds.w); float dn = 1.0 - exp(-max(0.0, z - ds.y) * ds.x); c = mix(c, dc, dn * ds.z); }
          c += sc * texture2D(r, vUv).r * sk;
          #endif
          c += (texture2D(b1, vUv).rgb * 0.6 + texture2D(b2, vUv).rgb) * k;
          c = aces(c);
          { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(vec3(0.0), mix(vec3(l), c, gr.z)); float lo = 1.0 - smoothstep(0.0, 0.32, l), hi = smoothstep(0.18, 0.85, l); c *= mix(vec3(1.0), vec3(0.90, 0.98, 1.14), lo * gr.x); c *= mix(vec3(1.0), vec3(1.10, 0.985, 0.94), hi * gr.x); c = mix(c, c * vec3(1.06, 0.95, 1.06) + vec3(0.010, 0.0, 0.018) * lo, gr.y); }   // Farbabstimmung: kühle Schatten, warme Lichter, abends Magenta
          vec2 q = vUv - 0.5; c *= 1.0 - vig * dot(q, q) * 2.2; c = srgb(c); c += (fract(52.9829 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) - 0.5) * 0.016; gl_FragColor = vec4(c * al, al); }` });
    return { scene, a1: mk(1, 1), a2: mk(1, 1), b1: mk(1, 1), b2: mk(1, 1), quad, sc, cam, bright, blur, comp, ao, aoB, str, o1: mk(1, 1), o2: mk(1, 1), r1: mk(1, 1), w: 0, h: 0 };
  }
  function fxSize() {
    const r = E.renderer, v = r.getDrawingBufferSize(new T.Vector2()), w = Math.max(1, v.x), h = Math.max(1, v.y);
    if (FX.w === w && FX.h === h) return; FX.w = w; FX.h = h;
    FX.scene.setSize(w, h); FX.a1.setSize(w >> 1, h >> 1); FX.a2.setSize(w >> 1, h >> 1); FX.b1.setSize(w >> 2, h >> 2); FX.b2.setSize(w >> 2, h >> 2); FX.o1.setSize(w >> 1, h >> 1); FX.o2.setSize(w >> 1, h >> 1); FX.r1.setSize(w >> 2, h >> 2);
  }
  const pass = (m, target) => { FX.quad.material = m; E.renderer.setRenderTarget(target); E.renderer.render(FX.sc, FX.cam); };
  E.render = function () {
    const r = E.renderer; if (E.scene.autoUpdate) RW.Ruhe.an(E.scene); RW.Ruhe.tick(E.scene);
    if (E.fxOff || !FX) { if (r.toneMapping !== E.tm()) r.toneMapping = E.tm(); r.setRenderTarget(null); const ex = r.toneMappingExposure; if (E.handy) r.toneMappingExposure = E.belichtung(); r.render(E.scene, E.camera); r.toneMappingExposure = ex; return; }
    if (r.toneMapping !== T.NoToneMapping) r.toneMapping = T.NoToneMapping;   // Tonemapping macht der Abschluss-Shader (r128 würde es sonst schon ins HDR-Ziel rechnen)
    fxSize();
    r.setRenderTarget(FX.scene); r.render(E.scene, E.camera);   // ohne Tonemapping (Ziel ≠ Bildschirm), linear in HDR
    FX.bright.uniforms.t.value = FX.scene.texture; FX.bright.uniforms.th.value = E.bloomTh || 0.95; pass(FX.bright, FX.a1);
    const blurTo = (src, dst, w, h, dx, dy) => { FX.blur.uniforms.t.value = src.texture; FX.blur.uniforms.d.value.set(dx / w, dy / h); pass(FX.blur, dst); };
    blurTo(FX.a1, FX.a2, FX.w >> 1, FX.h >> 1, 1, 0); blurTo(FX.a2, FX.a1, FX.w >> 1, FX.h >> 1, 0, 1);
    FX.bright.uniforms.t.value = FX.a1.texture; FX.bright.uniforms.th.value = 0; pass(FX.bright, FX.b1);
    blurTo(FX.b1, FX.b2, FX.w >> 2, FX.h >> 2, 1.6, 0); blurTo(FX.b2, FX.b1, FX.w >> 2, FX.h >> 2, 0, 1.6);
    FX.comp.uniforms.t.value = FX.scene.texture; FX.comp.uniforms.b1.value = FX.a1.texture; FX.comp.uniforms.b2.value = FX.b1.texture; FX.comp.uniforms.ex.value = r.toneMappingExposure; if (E.grade) FX.comp.uniforms.gr.value.copy(E.grade); FX.comp.uniforms.k.value = E.bloomK == null ? 0.75 : E.bloomK;
    if (FX.scene.depthTexture) raum(r);
    pass(FX.comp, null);
  };
  /** Raumtiefe: Verdeckung, Dunst, Sonnenstrahlen, Schärfe (E.fokus = { d: Abstand, k: Stärke } für Zwischensequenzen) */
  const sv = new T.Vector3(), sf = new T.Vector3(); function raum(r) {
    const c = E.camera, u = FX.comp.uniforms, dt = FX.scene.depthTexture, w = FX.w, h = FX.h, ty = Math.tan(c.fov * Math.PI / 360) / (c.zoom || 1), frei = E.frei !== false && E.stimmung, st = E.stimmung || {}; u.d.value = dt; u.nf.value.set(c.near, c.far); u.asp.value = c.aspect;
    FX.ao.uniforms.d.value = dt; FX.ao.uniforms.nf.value.set(c.near, c.far); FX.ao.uniforms.tn.value.set(ty * c.aspect, ty); FX.ao.uniforms.px.value.set(1 / w, 1 / h); const an = !(E.ruhig > 1); if (an) { pass(FX.ao, FX.o1); FX.aoB.uniforms.t.value = FX.o1.texture; FX.aoB.uniforms.d.value.set(2 / w, 0); pass(FX.aoB, FX.o2); FX.aoB.uniforms.t.value = FX.o2.texture; FX.aoB.uniforms.d.value.set(0, 2 / h); pass(FX.aoB, FX.o1); } u.a.value = FX.o1.texture;
    const d = u.ds.value; d.set(st.dichte || 0, 14, frei ? st.dunst || 0 : 0, an ? .92 : 0); if (st.farbe) u.dc.value.copy(st.farbe); let k = 0; if (frei && st.sonne && st.strahl > .01) { c.getWorldDirection(sf); const f = sf.dot(st.sonne); if (f > .12) { sv.copy(st.sonne).multiplyScalar(300).add(c.position).project(c); k = Math.min(1, (f - .12) * 2.4) * st.strahl * Math.max(0, 1 - Math.max(0, Math.max(Math.abs(sv.x), Math.abs(sv.y)) - 1) * 1.1); if (k > .01) { FX.str.uniforms.t.value = FX.scene.texture; FX.str.uniforms.d.value = dt; FX.str.uniforms.nf.value.set(c.near, c.far); FX.str.uniforms.s.value.set(sv.x * .5 + .5, sv.y * .5 + .5); pass(FX.str, FX.r1); u.sc.value.copy(st.licht); } } }
    u.sk.value = k > .01 ? k : 0; u.r.value = FX.r1.texture; const fo = E.fokus; u.fo.value.set(fo ? fo.d : 5, .55, fo ? fo.k : 0);
  }
  /** Belichtung samt Abendton und Regengrau für die Farbrechnung im Material (js/regen.js zeichnet damit auch das Spiegelbild) */
  E.belichtung = () => { const ex = E.renderer.toneMappingExposure; return E.handy ? ex + 4 * (Math.max(0, Math.min(10, Math.round((E.grade ? E.grade.y : 0) * 10))) + 11 * Math.round((RW.Regen ? RW.Regen.k : 0) * 8)) : ex; };
  E.fxReady = () => !!FX;
  E.fxTarget = () => { const r = E.renderer; if (FX && !E.fxOff) { r.toneMapping = T.NoToneMapping; r.setRenderTarget(FX.scene); } };   // gleiche Ausgabe wie beim Zeichnen (für js/tempo.js: Shader vorab übersetzen)
  E.resize = function () {
    const w = root.innerWidth, h = root.innerHeight;
    E.renderer.setSize(w, h, false); E.camera.aspect = w / h; E.camera.fov = w < h ? 68 : 55; E.camera.updateProjectionMatrix();
  };

  // ---------------------------------------------------------------- Texturen und Materialien
  const texCache = {};
  E.tex = function (name, rep, srgb) {
    const key = name + '|' + (rep || 1) + '|' + !!srgb;
    if (texCache[key]) return texCache[key];
    const t = E.texLoader.load(A + 'tex/' + name);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep || 1, rep || 1); t.anisotropy = E.aniso;
    if (srgb) t.encoding = T.sRGBEncoding;
    return (texCache[key] = t);
  };
  E.pbr = function (base, rep, o) {
    o = o || {};
    const m = new T.MeshStandardMaterial({ map: E.tex(base + '_col.jpg', rep, true), roughness: o.rough == null ? 0.85 : o.rough, metalness: o.metal || 0, color: o.color ? new T.Color(o.color) : 0xffffff });
    if (!o.noNormal) { m.normalMap = E.tex(base + '_nor.jpg', rep); m.normalScale.set(o.ns || 1, o.ns || 1); }
    if (o.emi) { m.emissiveMap = E.tex(base + '_emi.jpg', rep, true); m.emissive = new T.Color(o.emi); m.emissiveIntensity = 0; m.userData.night = true; }
    if (o.envI != null) m.envMapIntensity = o.envI;
    if (base === 'asphalt') m.userData.wet = 1;   // glänzt nachts (js/vice.js)
    return m;
  };
  // Leuchtschild / Bildschirm aus einer Zeichenfläche
  E.canvasTex = function (w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = E.aniso; t.userData = { c, g };
    return t;
  };
  const logoImg = {};
  E.logo = slug => logoImg[slug] || (logoImg[slug] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = A + 'logos/' + slug + '.jpg'; }));
  E.font = (px, w) => `${w || 800} ${px}px Fredoka, "Segoe UI", system-ui, sans-serif`;
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  E.roundRect = roundRect;

  // Neon-Schild mit Senderlogo und Namen
  E.neonSign = function (text, color, slug, w, h) {
    w = w || 6; h = h || 1.5;
    const tex = E.canvasTex(1024, 256, (g, W, H) => {
      g.fillStyle = '#07060f'; roundRect(g, 4, 4, W - 8, H - 8, 40); g.fill();
      g.strokeStyle = color; g.lineWidth = 10; g.shadowColor = color; g.shadowBlur = 30; roundRect(g, 14, 14, W - 28, H - 28, 34); g.stroke();
      g.shadowBlur = 24; g.fillStyle = '#fff'; g.font = E.font(text.length > 16 ? 82 : 100); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, slug ? W / 2 + 90 : W / 2, H / 2 + 6, slug ? W - 260 : W - 80);
    });
    if (slug) E.logo(slug).then(img => { if (!img) return; const g = tex.userData.g; g.save(); g.shadowBlur = 0; roundRect(g, 40, 38, 180, 180, 28); g.clip(); g.drawImage(img, 40, 38, 180, 180); g.restore(); tex.needsUpdate = true; });
    const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false });
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), m); mesh.userData.tex = tex; return mesh;
  };

  // ---------------------------------------------------------------- Modelle (GLB) – auf Zielhöhe gebracht, Boden bei y = 0
  const glbCache = {};
  E.glb = function (path) { return glbCache[path] || (glbCache[path] = new Promise((res) => E.gltf.load(A + path, g => res(g.scene), null, () => res(null)))); };
  E.model = async function (path, height, opt) {
    opt = opt || {};
    const src = await E.glb(path); if (!src) return new T.Group();
    const o = src.clone(true), box = new T.Box3().setFromObject(o), size = box.getSize(new T.Vector3());
    const s = height / (opt.by === 'w' ? Math.max(size.x, size.z) : size.y || 1);
    o.scale.setScalar(s); const c = box.getCenter(new T.Vector3());
    o.position.set(-c.x * s, -box.min.y * s, -c.z * s);
    o.traverse(m => { if (m.isMesh) { m.castShadow = opt.shadow !== false && E.q > 0; m.receiveShadow = true; } });
    const g = new T.Group(); g.add(o); return g;
  };

  // ---------------------------------------------------------------- Umgebungskarte aus Radiance-HDR (RGBE, mit/ohne RLE)
  function parseHDR(buf) {
    const b = new Uint8Array(buf); let p = 0, line = '';
    const next = () => { line = ''; while (p < b.length && b[p] !== 10) line += String.fromCharCode(b[p++]); p++; return line; };
    let l; while ((l = next()) !== '' && p < b.length) { /* Kopfzeilen */ }
    const dim = next().match(/-Y (\d+) \+X (\d+)/); const h = +dim[1], w = +dim[2];
    const out = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      if (w >= 8 && w < 32768 && b[p] === 2 && b[p + 1] === 2 && !(b[p + 2] & 0x80)) {
        p += 4; const row = new Uint8Array(w * 4);
        for (let c = 0; c < 4; c++) { let x = 0; while (x < w) { let n = b[p++]; if (n > 128) { n -= 128; const v = b[p++]; while (n--) row[(x++) * 4 + c] = v; } else { while (n--) row[(x++) * 4 + c] = b[p++]; } } }
        out.set(row, y * w * 4);
      } else { out.set(b.subarray(p, p + w * 4), y * w * 4); p += w * 4; }
    }
    return { w, h, data: out };
  }
  /** Handy: Das Umgebungslicht einmal in sechs Richtungen messen und fest in die Shader schreiben (statt 16 Bildzugriffe je Bildpunkt).
   *  Nur glatte Flächen (Lack, Glas, Wasser) spiegeln weiter das echte Umgebungsbild. */
  function handyLicht() {
    const K = 'envmap_physical_pars_fragment', c = T.ShaderChunk[K], r = E.renderer; if (!c || c.includes('handyLicht')) return;
    const m = new T.ShaderMaterial({ uniforms: { envMap: { value: E.envMap } }, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
      fragmentShader: '#define ENVMAP_TYPE_CUBE_UV\nuniform sampler2D envMap; vec4 envMapTexelToLinear( vec4 v ){ return ' + (E.envMap.encoding === T.RGBEEncoding ? 'RGBEToLinear( v )' : 'v') + '; }\n#include <cube_uv_reflection_fragment>\nvoid main(){ float i = floor( gl_FragCoord.x ); vec3 d = i < 1.0 ? vec3( 1.0, 0.0, 0.001 ) : i < 2.0 ? vec3( -1.0, 0.0, 0.001 ) : i < 3.0 ? vec3( 0.0, 1.0, 0.001 ) : i < 4.0 ? vec3( 0.0, -1.0, 0.001 ) : i < 5.0 ? vec3( 0.001, 0.0, 1.0 ) : vec3( 0.001, 0.0, -1.0 ); gl_FragColor = LinearToRGBE( vec4( textureCubeUV( envMap, normalize( d ), 1.0 ).rgb, 1.0 ) ); }' });
    const rt = new T.WebGLRenderTarget(6, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false }), sc = new T.Scene(), qd = new T.Mesh(new T.PlaneGeometry(2, 2), m), b = new Uint8Array(24); qd.frustumCulled = false; sc.add(qd);
    const tm = r.toneMapping; r.toneMapping = T.NoToneMapping; r.setRenderTarget(rt); r.render(sc, new T.Camera()); r.readRenderTargetPixels(rt, 0, 0, 6, 1, b); r.setRenderTarget(null); r.toneMapping = tm; rt.dispose(); m.dispose(); qd.geometry.dispose();
    const V = []; for (let i = 0; i < 6; i++) { const e = Math.pow(2, b[i * 4 + 3] - 128) / 255; V.push('vec3( ' + [0, 1, 2].map(k => (b[i * 4 + k] * e).toFixed(5)).join(', ') + ' )'); } E.licht6 = V; if (!V.some(s => /[1-9]/.test(s))) return;
    T.ShaderChunk[K] = c.replace('vec3 getLightProbeIndirectIrradiance(', `vec3 handyLicht( vec3 n ) { vec3 q = n * n; return q.x * ( n.x > 0.0 ? ${V[0]} : ${V[1]} ) + q.y * ( n.y > 0.0 ? ${V[2]} : ${V[3]} ) + q.z * ( n.z > 0.0 ? ${V[4]} : ${V[5]} ); }\n\tvec3 getLightProbeIndirectIrradiance(`)
      .replace('vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );', 'vec4 envMapColor = vec4( handyLicht( worldNormal ), 1.0 );')
      .replace('vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );', 'vec4 envMapColor = vec4( roughness > 0.42 ? handyLicht( reflectVec ) : bilinearCubeUV( envMap, reflectVec, floor( roughnessToMip( roughness ) + 0.5 ) ), 1.0 );');
  }
  E.loadEnv = async function () {
    try {
      const r = await fetch(A + 'env/tag.hdr'); const hd = parseHDR(await r.arrayBuffer());
      const t = new T.DataTexture(hd.data, hd.w, hd.h, T.RGBAFormat, T.UnsignedByteType);
      t.encoding = T.RGBEEncoding; t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.flipY = true; t.mapping = T.EquirectangularReflectionMapping; t.needsUpdate = true;
      E.envMap = E.pmrem.fromEquirectangular(t).texture; t.dispose(); if (E.handy) try { handyLicht(); } catch (e) { console.warn('Umgebungslicht', e); }
    } catch (e) { E.envMap = null; }
  };

  // ---------------------------------------------------------------- Himmel und Tageszeit
  // Wolken-Rauschen einmal vorrechnen (kachelbar): Im Bild kosten plastische Wolken dann nur wenige Texturzugriffe – auch auf dem Handy
  let wolkT = null; function wolkenTex() {
    if (wolkT) return wolkT; const n = E.handy ? 256 : 512, d = new Uint8Array(n * n * 4), P = []; let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4096; i++) P.push(rnd());
    const val = (x, y, per, o) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), g = (a, b) => P[((a % per + per) % per * 57 + (b % per + per) % per * 131 + o * 719) & 4095]; return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let f = 0, b = 0, am = .5, per = 4; for (let o = 0; o < 6; o++) { const q = val(x / n * per, y / n * per, per, o); f += q * am; b += (1 - Math.abs(q * 2 - 1)) * am; am *= .5; per *= 2; } const i = (y * n + x) * 4; d[i] = f * 259; d[i + 1] = b * 259; d[i + 2] = P[(x * 31 + y * 977) & 4095] * 255; d[i + 3] = 255; }
    wolkT = new T.DataTexture(d, n, n, T.RGBAFormat); wolkT.wrapS = wolkT.wrapT = T.RepeatWrapping; wolkT.minFilter = T.LinearMipmapLinearFilter; wolkT.magFilter = T.LinearFilter; wolkT.generateMipmaps = true; wolkT.needsUpdate = true; return wolkT;
  }
  E.makeSky = function () {
    const u = { top: { value: new T.Color() }, mid: { value: new T.Color() }, bot: { value: new T.Color() }, sunDir: { value: new T.Vector3(0, 0.3, -1) }, sunCol: { value: new T.Color() }, stars: { value: 0 }, time: { value: 0 }, hz: { value: new T.Color() }, sunS: { value: 0 }, grau: { value: 0 }, grauF: { value: new T.Color('#c3cad3') }, wolk: { value: wolkenTex() }, tag: { value: 1 } };
    const m = new T.ShaderMaterial({
      uniforms: u, side: T.BackSide, depthWrite: false, fog: false, defines: E.handy ? { SPAR: 1 } : {},
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w * 0.999999; }',   // immer hinter allem, egal wie weit die Welt reicht
      fragmentShader: `uniform vec3 top, mid, bot, sunCol, sunDir, hz, grauF; uniform float stars, time, sunS, grau, tag; uniform sampler2D wolk; varying vec3 vP;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
        float dichte(vec2 p){ vec2 w = texture2D(wolk, p * 0.021 + time * 0.00012).rg; float d = texture2D(wolk, p * 0.052 + w * 0.05 + time * 0.00035).r * 0.66 + w.r * 0.34;
          #ifndef SPAR
          d += (texture2D(wolk, p * 0.23 - time * 0.0006).g - 0.5) * 0.13;
          #endif
          return d; }
        float bank(vec2 q){ float g = texture2D(wolk, vec2(q.x * 3.0 + 0.3, 0.37 + q.y * 0.25), -9.0).r, m = texture2D(wolk, vec2(q.x * 5.0, q.y * 0.8), -9.0).g, f = texture2D(wolk, vec2(q.x * 13.0 + m * 0.04, q.y * 2.1 + 0.5), -9.0).g;
          return (g - 0.41) * 1.3 + (m - 0.5) * 0.42 + (f - 0.5) * 0.17 - max(q.y, 0.0) * 1.25; }
        void main(){ vec3 D = normalize(vP), L = normalize(sunDir); float y = D.y; vec3 c = y > 0.0 ? mix(mid, top, pow(clamp(y,0.0,1.0), 0.55)) : mix(mid, bot, clamp(-y*3.0,0.0,1.0));
          c = mix(hz, c, smoothstep(-0.02, 0.24, abs(y)));
          vec3 glut = sunCol * mix(sunCol, vec3(1.0), 0.25); float s = max(dot(D, L), 0.0), nah = pow(s, 5.0); c += sunCol * (pow(s, 600.0) * 4.0 * (1.0 - sunS) + pow(s, 12.0) * 0.35 + nah * 0.10);
          if (sunS > 0.01) { float d = acos(clamp(s, 0.0, 1.0)); c = mix(c, vec3(5.5, 3.4, 1.7), sunS * (1.0 - smoothstep(0.026, 0.034, d))); c += vec3(0.95, 0.42, 0.16) * sunS * exp(-d * 4.0) * 0.6; }
          if (stars > 0.0 && y > 0.05) { vec3 q = floor(D * 220.0); float st = step(0.9965, h(q)); c += vec3(st) * stars * (0.6 + 0.4 * sin(time*2.0 + h(q)*30.0)); }
          vec3 hell = mix(mid * 0.5, glut * 1.2, 0.25 + 0.75 * tag) * (0.46 + 0.5 * tag), dunkel = mix(top * 0.5 + mid * 0.24, hz * 0.62, 0.34);
          #ifndef SPAR
          if (y > 0.0) { // feine Schleierwolken weit oben
            vec2 q = D.xz / (y + 0.3); float zi = texture2D(wolk, q * vec2(0.05, 0.22) + time * 0.0002).g * texture2D(wolk, q * 0.07 + 0.4).r; c = mix(c, hell * 1.05, smoothstep(0.26, 0.52, zi) * 0.42 * smoothstep(0.1, 0.4, y)); }
          #endif
          if (y > 0.008) { // Haufenwolken: zur Sonne hin hell, auf der abgewandten Seite dunkel, mit leuchtendem Saum
            vec2 p = D.xz / (y + 0.075) * 2.6; float d = dichte(p), a = smoothstep(0.43, 0.56, d) * smoothstep(0.008, 0.11, y); 
            if (a > 0.004) { vec2 li = normalize(L.xz) * (0.55 + 0.9 * (1.0 - L.y)); float v = dichte(p + li) , li2 = clamp(0.62 + (d - v) * 5.2 - (d - 0.48) * 1.5, 0.0, 1.0); vec3 w = mix(dunkel, hell, li2); w += sunCol * nah * (1.0 - smoothstep(0.43, 0.54, d)) * 1.5; c = mix(c, mix(c, w, 0.55 + 0.45 * smoothstep(0.01, 0.3, y)), a * 0.93); } }
          if (y > -0.02 && y < 0.5) { // Wolkentürme am Horizont, zur Sonne hin angestrahlt
            vec2 q = vec2(atan(D.z, D.x) * 0.15915 + time * 0.00002, y); float b = bank(q), a = smoothstep(0.0, 0.035, b) * smoothstep(-0.02, 0.03, y);
            if (a > 0.004) { float dr = D.x * L.z - D.z * L.x; vec2 zu = normalize(vec2(dr, max(0.12, (L.y - y) * 1.2 + 0.25))); float v = bank(q + zu * vec2(0.0055, 0.032)), v2 = bank(q + zu * vec2(0.014, 0.085)), li = clamp(0.46 + (b - v) * 5.0 + (b - v2) * 1.9 - 0.12 + y * 0.5, 0.0, 1.0); vec3 w = mix(dunkel, hell, li); w += sunCol * nah * 0.7 * (1.0 - smoothstep(0.0, 0.07, b)); c = mix(c, mix(hz, w, smoothstep(-0.03, 0.15, y) * 0.94), a * 0.96); } }
          if (grau > 0.01) { vec2 p = D.xz / (abs(y) + 0.22); float w = texture2D(wolk, p * 0.16 + time * 0.0008).r * 0.6 + texture2D(wolk, p * 0.43).r * 0.4; c = mix(c, grauF * (0.66 + 0.62 * w) * mix(1.12, 0.92, clamp(y * 2.0, 0.0, 1.0)), grau); }   // geschlossene Regendecke
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }`
    });
    const sky = new T.Mesh(new T.SphereGeometry(700, 32, 16), m); sky.renderOrder = -1; sky.userData.u = u; return sky;
  };
  // Tageszeit nach Uhrzeit des Geräts: 0 Nacht … 1 Tag (Dämmerung dazwischen)
  E.dayFactor = function (d) {
    const qh = /[?&]hour=(\d+(?:\.\d+)?)/.exec(location.search), vh = RW.Vice && RW.Vice.hour(), hr = qh ? +qh[1] : vh != null ? vh : d.getHours() + d.getMinutes() / 60;   // ?hour=14 zum Ausprobieren
    if (hr >= 8 && hr < 17) return 1; if (hr >= 21 || hr < 5.5) return 0;
    if (hr >= 17) return 1 - (hr - 17) / 4; return (hr - 5.5) / 2.5;
  };
  const SKY = {   // Farben für Nacht (0), Abend (0.5), Tag (1)
    top: ['#05070f', '#2c4272', '#2d6fb8'], mid: ['#131a30', '#b08a86', '#82b4d8'], bot: ['#0a0c14', '#3a3438', '#8b99a6'], hz: ['#3b3240', '#f59a4e', '#d3e0e8'],
    sun: ['#4a5a86', '#ffa566', '#fff2dc'], hemiS: ['#45527c', '#c3c4d6', '#c4daf0'], hemiG: ['#12121a', '#4a3c38', '#6e6658']
  };
  const lerpH = (arr, f) => { const a = f < 0.5 ? 0 : 1, k = f < 0.5 ? f * 2 : (f - 0.5) * 2; return new T.Color(arr[a]).lerp(new T.Color(arr[a + 1]), k); };
  E.applyDay = function (area, f) {
    const L = area.light; if (!L) return; const satt = 1 + .5 * Math.min(1, f * 2.2), lerpC = (arr, k) => { const c = lerpH(arr, k); if (arr !== SKY.sun && arr !== SKY.hemiS && arr !== SKY.hemiG) c.setRGB(Math.pow(c.r, satt), Math.pow(c.g, satt), Math.pow(c.b, satt)); return c; };   // kräftiger Himmel statt Pastell
    E.bloomTh = 0.9 + f * 2.1; E.bloomK = 0.85 - f * 0.4;   // nachts leuchtet mehr nach, tagsüber nur Lichter und Leuchtschrift
    const u = area.sky.userData.u; u.top.value.copy(lerpC(SKY.top, f)); u.mid.value.copy(lerpC(SKY.mid, f)); u.bot.value.copy(lerpC(SKY.bot, f));
    u.sunCol.value.copy(lerpC(SKY.sun, f)); u.stars.value = Math.max(0, 1 - f * 2.5); u.tag.value = Math.min(1, f * 1.8);
    u.hz.value.copy(lerpC(SKY.hz, f)); u.sunS.value = Math.max(0, 1 - Math.abs(f - .46) * 2.9); E.grade = E.grade || new T.Vector3(); E.grade.set(.28 + (1 - f) * .3, Math.max(0, 1 - Math.abs(f - .36) * 1.9) * .12, .97 + (1 - f) * .02);
    const el = f < .3 ? 0.55 : 0.12 + Math.max(0, f - .42) * 1.4; u.sunDir.value.set(-0.55, el, -0.8).normalize();
    L.sun.position.copy(u.sunDir.value).multiplyScalar(120); L.sunOff = L.sun.position.clone(); L.sun.color.copy(lerpC(SKY.sun, f)); L.sun.intensity = 0.25 + f * 3.25;
    L.hemi.color.copy(lerpC(SKY.hemiS, f)); L.hemi.groundColor.copy(lerpC(SKY.hemiG, f)); L.hemi.intensity = 0.4 + f * 0.02 + (E.handy || !E.q ? (1 - f) * .75 : 0) + Math.max(0, .5 - Math.abs(f - .45)) * .5;
    (E.scene0 || E.scene).fog.color.copy(lerpC(SKY.mid, f)).lerp(lerpC(SKY.hz, f), .5).lerp(new T.Color('#0b0d1c'), 0.42 * (1 - f));
    const night = Math.max(0, 1 - f * 1.3, (RW.Regen ? RW.Regen.k : 0) * .62) * (E.strom === 0 ? 0 : 1);   // bei Regen gehen Laternen und Schilder an
    area.nightMats.forEach(m => { m.emissiveIntensity = Math.max(m.userData.nightMin || 0, night * (m.userData.nightMax || 1.4)); });
    area.lamps.forEach(l => { l.intensity = night * l.userData.max; });
    E.renderer.toneMappingExposure = 1 - f * 0.3;
    // Umgebungslicht (HDR) nachts dämpfen, sonst wirkt die Nacht wie ein trüber Tag
    const envK = 0.18 + f * 0.6;
    // Beim ersten Mal alles auf einmal, danach stückweise im Hintergrund (js/tempo.js) – ein Durchlauf über 30.000 Teile wäre ein Ruckler
    const eins = m => { if (!m || !m.isMeshStandardMaterial) return; if (m.userData.wet) { if (m.userData.r0 == null) m.userData.r0 = m.roughness; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(E.handy || !E.q ? 1.5 - .8 * f : .5 + .2 * f); m.roughness = m.userData.r0 * (.42 + .5 * f); m.envMapIntensity = .1 + .68 * f; return; } if (m.userData.env0 == null) m.userData.env0 = m.envMapIntensity; m.envMapIntensity = m.userData.env0 * envK; }; area.tagMat = m => { if (m._tag !== f) { m._tag = f; eins(m); } };
    if (!area.tagEin || area.id !== 'city' || Math.abs(area.tagEin - f) > .05) area.group.traverse(o => { if (o.material) for (const m of [].concat(o.material)) area.tagMat(m); }); area.tagEin = f;
    { const reg = RW.Regen ? RW.Regen.k : 0, gold = Math.max(0, 1 - Math.abs(f - .5) * 2.2), q = E.stimmung || (E.stimmung = { farbe: new T.Color(), licht: new T.Color(), sonne: new T.Vector3() }); q.farbe.copy(lerpC(SKY.hz, f)).lerp(lerpC(SKY.mid, f), .35).multiplyScalar(.34 + f * .42); q.licht.copy(lerpH(SKY.sun, f)).multiplyScalar(.3 + gold * .3); q.sonne.copy(u.sunDir.value); q.dichte = .0011 + gold * .0008 + reg * .005; q.dunst = .3 - gold * .06; q.strahl = f < .1 ? 0 : (.1 + gold * .08) * (1 - reg); }   // Ferne bleibt lesbar: blauer Dunst statt Milchglas
    area.night = night; if (E.nachTag) E.nachTag(area, f);
  };

  // ---------------------------------------------------------------- Bausteine
  const box = (w, h, d, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.castShadow = b.receiveShadow = E.q > 0; return b; };
  const plane = (w, h, m, rep) => { const g = new T.PlaneGeometry(w, h); if (rep) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rep[0], uv.getY(i) * rep[1]); } const p = new T.Mesh(g, m); p.receiveShadow = true; return p; };
  E.box = box; E.plane = plane;
  // Kollision: achsenparallele Rechtecke (x0, z0, x1, z1)
  const rect = (cx, cz, w, d) => ({ x0: cx - w / 2, z0: cz - d / 2, x1: cx + w / 2, z1: cz + d / 2 });
  E.rect = rect; E.newArea = (id, o) => newArea(id, o);

  // Baum aus Rinde und Laubkarten (Alpha), fertig zum Aufstellen
  let treeParts = null;
  // Geometrien (indiziert, gleiche Attribute) zu einer zusammenfassen – ein Zeichenaufruf statt vieler
  function mergeGeos(list) {
    const out = new T.BufferGeometry(), names = ['position', 'normal', 'uv'].concat(list[0].attributes.color ? ['color'] : []), arrs = {}, idx = [];
    names.forEach(n => { arrs[n] = []; });
    let off = 0;
    for (const g of list) {
      names.forEach(n => { arrs[n].push(...g.attributes[n].array); });
      const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off);
      off += g.attributes.position.count;
    }
    out.setAttribute('position', new T.Float32BufferAttribute(arrs.position, 3)); out.setAttribute('normal', new T.Float32BufferAttribute(arrs.normal, 3)); out.setAttribute('uv', new T.Float32BufferAttribute(arrs.uv, 2));
    if (arrs.color) out.setAttribute('color', new T.Float32BufferAttribute(arrs.color, 3)); out.setIndex(idx); out.computeBoundingSphere(); return out;
  }
  function tree(h) {
    if (!treeParts) {
      const bark = E.pbr('tree_bark', 1, { rough: 0.95 }); bark.map.repeat.set(1, 3); bark.normalMap.repeat.set(1, 3);
      const leafT = E.texLoader.load(A + 'tex/leaf_ash.webp'); leafT.encoding = T.sRGBEncoding;
      const leaf = new T.MeshStandardMaterial({ map: leafT, alphaTest: 0.38, side: T.DoubleSide, roughness: 0.95, envMapIntensity: .35, color: E.q < 1 || E.handy ? new T.Color(.5, .48, .39) : new T.Color(.62, .6, .5), vertexColors: true }); E.laub = leaf;
      // Krone aus Laubkarten (ab Kronenansatz); Normalen nach außen für weiches Licht
      const n = [18, 26, 46][E.q], cards = [], m4 = new T.Matrix4(), d = new T.Vector3(), up = new T.Vector3(), q = new T.Quaternion(), q2 = new T.Quaternion(), Y = new T.Vector3(0, 1, 0); let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      // Zweige mit echten Blättern: wachsen von innen nach außen, innen dunkler (Eigenschatten der Krone)
      for (let i = 0; i < n; i++) {
        const y = 1 - (i + .5) / n * 1.75, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), t = .35 + .65 * Math.sqrt(rnd()), g = new T.PlaneGeometry(1.5, 1.9, 1, 2), sc = .95 + rnd() * .55 + (E.q < 2 ? .35 : 0);
        d.set(Math.cos(a) * r, y, Math.sin(a) * r); up.copy(d).multiplyScalar(.8).add(Y.clone().multiplyScalar(.35)).normalize(); g.translate(0, .55, 0); q.setFromUnitVectors(Y, up); q2.setFromAxisAngle(Y, rnd() * 6.283); q.multiply(q2);
        m4.compose(new T.Vector3(d.x * 1.75 * t, 1.1 + d.y * 1.5 * t, d.z * 1.75 * t), q, new T.Vector3(sc, sc, sc)); g.applyMatrix4(m4);
        const pos = g.attributes.position, nor = g.attributes.normal, col = new Float32Array(pos.count * 3);
        for (let k = 0; k < pos.count; k++) { const v = new T.Vector3(pos.getX(k), pos.getY(k) - .9, pos.getZ(k)), l = v.length(), h = Math.min(1, .3 + l * .22 + Math.max(0, v.y) * .1); col[k * 3] = h; col[k * 3 + 1] = h; col[k * 3 + 2] = h * .92; v.normalize(); nor.setXYZ(k, v.x, v.y * .8 + .25, v.z); }
        g.setAttribute('color', new T.BufferAttribute(col, 3)); cards.push(g);
      }
      treeParts = { bark, leaf, trunk: new T.CylinderGeometry(0.1, 0.27, 1, 9), crown: mergeGeos(cards) };
      cards.forEach(g => g.dispose());
    }
    const g = new T.Group(), tr = new T.Mesh(treeParts.trunk, treeParts.bark); tr.scale.set(1, h * 0.72, 1); tr.position.y = h * 0.36; tr.castShadow = E.q > 0; g.add(tr);
    const c = new T.Mesh(treeParts.crown, treeParts.leaf); c.position.y = h * 0.6; c.castShadow = E.q > 0; g.add(c);
    return g;
  }
  E.tree = tree;

  // ---------------------------------------------------------------- Bereiche
  // area = { id, group, colliders, spawn, inter (Ziele zum Ansprechen), update(dt, t), light, sky, nightMats, lamps, station, bounds, onEnter }
  function newArea(id, o) {
    return Object.assign({ id, group: new T.Group(), colliders: [], inter: [], nightMats: [], lamps: [], updates: [], npcs: [], spots: [], zones: [], bounds: { x0: -12, z0: -12, x1: 12, z1: 12 } }, o || {});
  }

  // ======================================================== STADT
  // Stadtteile außerhalb der Innenstadt [x0, z0, x1, z1]: Neo City (Nordwesten), Freibad (Süden), Festplatz (Westen)
  const DISTRICTS = [[-262, -260, -68, -40], [-40, 72, 40, 134], [-150, -32, -86, 36], [-62, -144, 62, -72], [86, -60, 400, 60], [-206, 70, -20, 222], [62, -154, 156, -62]];
  E.DISTRICTS = DISTRICTS;
  /** Fußwege zu den Stadtteilen: Gasse zwischen den Süd-Clubs zum Freibad, Gasse zwischen Spielhalle und Wohnhaus zum Festplatz */
  function paths(a) {
    const G = a.group, pav = E.pbr('paving', 1, { rough: 0.8, color: '#d8d2c6' }), curb = new T.MeshStandardMaterial({ color: '#9a9ca3', roughness: 0.85 });
    const strip = (cx, cz, w, d) => { const p = plane(w, d, pav, [Math.max(1, w / 3), Math.max(1, d / 3)]); p.rotation.x = -Math.PI / 2; p.position.set(cx, 0.008, cz); G.add(p); };
    strip(0, 60, 4, 28); strip(-75.5, 1.5, 21, 6.5);
    // Wegweiser
    const sign = (x, z, ry, txt, col) => { const s2 = E.neonSign(txt, col, null, 3.4, 0.8); s2.position.set(x, 3.2, z); s2.rotation.y = ry; G.add(s2); addPole(G, x, z, 3); };
    sign(2.6, 40.6, Math.PI, '🏖️ Freibad geradeaus', '#22d3ee'); sign(-41.6, 5.6, Math.PI / 2, '🎡 Festplatz geradeaus', '#ffd45a'); sign(13.6, -40.6, 0, '🌳 Stadtpark geradeaus', '#6cff8a'); sign(70, 37.6, -Math.PI / 2, '🏝️ Strand →', '#22d3ee'); sign(70, -37.6, -Math.PI / 2, '🏝️ Strand →', '#22d3ee');
    // Laternen entlang der Wege
    E.model('props/street_lamp_01.glb', 5.2).then(m => { for (const [x, z, ry] of [[2.6, 66, Math.PI / 2], [-2.6, 66, -Math.PI / 2], [-80, 5.4, Math.PI]]) { const l = m.clone(); l.position.set(x, 0, z); l.rotation.y = ry; G.add(l); } });
    void curb;
    // Wegpunkte der Bewohner bis in die Stadtteile verlängern
    const add = (x, z) => { a.walk.push([x, z]); a.edges.push([]); return a.walk.length - 1; };
    const link = (p, q) => { a.edges[p].push(q); a.edges[q].push(p); };
    const nearest = (x, z) => { let b = 0, bd = 1e9; a.walk.forEach((w, i) => { const d = Math.hypot(w[0] - x, w[1] - z); if (d < bd) { bd = d; b = i; } }); return b; };
    // Süden → Freibad
    const s1 = add(0, 44), s2 = add(0, 62), s3 = add(0, 76); link(nearest(0, 34), s1); link(s1, s2); link(s2, s3);
    if (a.pool) { const pw = a.pool.wi = a.pool.walk.map(w => add(w[0], w[1])); pw.forEach((k, i) => link(k, pw[(i + 1) % pw.length])); let b = pw[0], bd = 1e9; for (const k of pw) { const d = Math.hypot(a.walk[k][0], a.walk[k][1] - 76); if (d < bd) { bd = d; b = k; } } link(s3, b); }
    // Westen → Festplatz
    const w1 = add(-41, 1.5), w2 = add(-70, 1.5), w3 = add(-90, 1.5); link(nearest(-41, 0), w1); link(w1, w2); link(w2, w3);
    if (a.fest && a.fest.walk) { const fw = a.fest.walk.map(w => add(w[0], w[1])); fw.forEach((k, i) => { if (i) link(fw[i - 1], k); }); link(fw[fw.length - 1], fw[3]); link(w3, fw[0]); }
  }
  E.buildCity = async function () {
    const a = newArea('city', { bounds: { x0: -152, z0: -146, x1: 230, z1: 136 }, spawn: { x: 0, z: 20, ry: Math.PI } });
    const G = a.group;
    // Licht
    const hemi = new T.HemisphereLight('#dbeaff', '#5a5a48', 0.8), sun = new T.DirectionalLight('#fff3dc', 2);
    sun.castShadow = E.q > 0; sun.shadow.mapSize.set(E.q > 1 ? 2048 : 1024, E.q > 1 ? 2048 : 1024);
    const sc = sun.shadow.camera; const sw = E.q > 1 ? 70 : E.handy ? 27 : 42; sc.left = sc.bottom = -sw; sc.right = sc.top = sw; sc.near = 10; sc.far = 300; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    G.add(hemi, sun, sun.target); a.light = { hemi, sun }; a.sky = E.makeSky(); G.add(a.sky);
    a.fog = [150, 1050];

    // Boden: Rasen, Straßenring, Gehwege, Platz
    // Rasen mit Aussparung für die Becken des Freibads (Süden)
    { const gm = E.pbr('grass', 1, { rough: 1 }); for (const [x0, z0, x1, z1] of [[-400, -262, 300, 89], [-400, 123, 200, 400], [-400, 89, -30, 123], [30, 89, 300, 123]]) { const gp = plane(x1 - x0, z1 - z0, gm, [(x1 - x0) / 5, (z1 - z0) / 5]); gp.rotation.x = -Math.PI / 2; gp.position.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2); G.add(gp); } }
    const asph = E.pbr('asphalt', 1, { rough: 0.9 }), pav = E.pbr('paving', 1, { rough: 0.85, color: '#c4bdb0' });
    const strip = (cx, cz, w, d, m, rep, y) => { const p = plane(w, d, m, rep); p.rotation.x = -Math.PI / 2; p.position.set(cx, y || 0, cz); G.add(p); return p; };
    strip(0, 0, 180, 150, pav, [36, 30], 0.005);   // Gehwegfläche der Innenstadt
    for (const z of [-34, 34]) strip(0, z, 180, 10, asph, [18, 1], 0.012);
    for (const x of [-34, 34]) strip(x, 0, 10, 58, asph, [1, 6], 0.013);
    // Fahrbahnmarkierungen
    const mark = new T.MeshStandardMaterial({ color: '#e8e4d8', roughness: 0.6 });
    for (const z of [-34, 34]) for (let x = -86; x < 88; x += 6) { if (Math.abs(x) > 30 && Math.abs(x) < 38) continue; const m = plane(3, 0.16, mark); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); G.add(m); }
    for (const x of [-34, 34]) for (let z = -26; z < 28; z += 6) { const m = plane(0.16, 3, mark); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.021, z); G.add(m); }
    // Bordsteine
    const curbM = new T.MeshStandardMaterial({ color: '#9a9ca3', roughness: 0.85 });
    for (const z of [-39.1, -28.9, 28.9, 39.1]) { const c = box(180, 0.16, 0.3, curbM); c.position.set(0, 0.08, z); G.add(c); }
    // Platz: Marmor-Ring und Brunnen
    const marble = E.pbr('marble', 1, { rough: 0.35, envI: 0.8 });
    const ring = new T.Mesh(new T.RingGeometry(6.5, 16, 64, 1), marble); { const uv = ring.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 6); }
    ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.03, 6); ring.receiveShadow = true; G.add(ring);
    buildFountain(a, 0, 6, marble);
    a.colliders.push(rect(0, 6, 12, 12));

    // Funkturm mit Kanzel, Lichtern und Laufschrift
    buildTower(a, 0, -16);
    a.colliders.push(rect(0, -16, 7, 7));

    // Sender-Clubs: Nordreihe 7, Südreihe 6
    const facades = ['fac018', 'fac019', 'fac020'];
    const fm = facades.map(f => { const m = E.pbr(f, 1, { rough: 0.9, emi: '#ffd9a0' }); m.userData.nightMax = 1.6; a.nightMats.push(m); return m; });
    const N = D.STATIONS.slice(0, 7), S = D.STATIONS.slice(7);
    N.forEach((st, i) => buildClub(a, st, -66 + i * 22, -50, 1, fm[i % 3], 14 + (i * 7) % 10));
    S.forEach((st, i) => buildClub(a, st, i === 5 ? 75 : -55 + i * 22, 50, -1, fm[(i + 1) % 3], 13 + (i * 5) % 9));

    // AnMaCha City (Osten): Podcast-Studio und Hochhäuser
    buildPlace(a, { x: 54, z: 0, w: 22, d: 26, h: 18, face: 'w', mat: fm[1], sign: 'AnMaCha Podcast Studio', color: '#ff8a1e', slug: 'anmacha24', door: 'studio', label: 'AnMaCha-Podcast-Studio betreten' });
    buildTower2(a, 72, 20, 12, 36, fm[2]);   // an der Nordseite steht das Music & Media Studio
    buildArena(a);
    { const e = buildPlace(a, { x: 72, z: 20, w: 12, d: 12, h: 0.01, face: 's', mat: fm[2], sign: 'RicoReWi Mall', color: '#ff3d8b', door: 'mall', label: 'RicoReWi Mall betreten (Merch, Friseur, Tattoo)' }); void e; a.colliders.pop(); }
    buildBusStop(a, 40.6, -9.5);
    const cityArch = E.neonSign('AnMaCha City', '#ff8a1e', null, 9, 2.2); cityArch.position.set(40.5, 7.5, 0); cityArch.rotation.y = -Math.PI / 2;
    G.add(cityArch); addPole(G, 40.5, -5, 8.6); addPole(G, 40.5, 5, 8.6); { const bar = box(0.3, 0.3, 10.4, new T.MeshStandardMaterial({ color: '#222', metalness: 0.8, roughness: 0.4 })); bar.position.set(40.5, 8.7, 0); G.add(bar); }
    // Westen: Spielhalle und Wohnhaus
    buildPlace(a, { x: -54, z: -12, w: 22, d: 20, h: 13, face: 'e', mat: fm[2], sign: 'Spielhalle', color: '#22d3ee', door: 'arcade', label: 'Spielhalle betreten' });
    buildPlace(a, { x: -54, z: 14, w: 22, d: 18, h: 20, face: 'e', mat: fm[0], sign: 'Mein Zuhause', color: '#6cff8a', door: 'home', label: 'Deine Wohnung betreten' });
    // Kiosk am Platz
    buildKiosk(a, -12, 18);
    // Homepage-Inhalte als Orte: Charts-Tafel, Hörer-Wand (Chat) und Mach-mit-Säule
    a.chartBoard = buildBoard(a, -21, -10, Math.atan2(21, 16), 'Hörer-Charts der Woche', '#ffd45a', { kind: 'charts', label: 'Charts ansehen & abstimmen' });
    a.wallBoard = buildBoard(a, 21, -10, Math.atan2(-21, 16), 'Hörer-Wand · Chat', '#22d3ee', { kind: 'chat', label: 'Chat öffnen (Hörer-Wand)' });
    buildPillar(a, 17, 17);
    await buildCafe(a, 15, -22);
    a.traffic = await buildTraffic(a);
    buildDrivables(a);
    a.socialBoard = buildBoard(a, -9, 27.5, Math.PI, 'Folge RicoReWi', '#ff3d8b', { kind: 'social', label: 'RicoReWi & Social Media' });
    a.siteBoard = buildBoard(a, 9, 27.5, Math.PI, 'RicoReWi.de & ricorewi-radio.de', '#ffd45a', { kind: 'social', label: 'RicoReWi.de & Webseiten' });

    // Hintergrund-Skyline (nur Fassaden, ohne Kollision)
    for (let i = 0; i < 26; i++) {
      const ang = i / 26 * Math.PI * 2, rr = 120 + (i % 3) * 18, h = 30 + ((i * 37) % 50), w = 18 + (i % 4) * 5;
      { const bx = Math.cos(ang) * rr, bz = Math.sin(ang) * rr; if (DISTRICTS.some(d => bx + w / 2 > d[0] - 6 && bx - w / 2 < d[2] + 6 && bz + w / 2 > d[1] - 6 && bz - w / 2 < d[3] + 6)) continue; }
      const b = box(w, h, w, fm[i % 3]); b.position.set(Math.cos(ang) * rr, h / 2, Math.sin(ang) * rr); b.castShadow = false; G.add(b);
      fitUV(b, w, h);
    }

    // Straßenmöbel: Laternen, Bänke, Pflanzkübel, Bäume
    const lamps = a.lampPos = [];
    for (let x = -77; x <= 77; x += 22) lamps.push([x, -40.2, 0]);   // zwischen den Club-Türen
    for (let x = -66; x <= 66; x += 22) lamps.push([x, 40.2, Math.PI]);
    for (let z = -26; z <= 26; z += 13) for (const x of [-27.8, 27.8]) lamps.push([x, z, x < 0 ? -Math.PI / 2 : Math.PI / 2]);
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + 0.39; lamps.push([Math.cos(an) * 17, 6 + Math.sin(an) * 17, -an + Math.PI / 2]); }
    const lampModel = await E.model('props/street_lamp_01.glb', 5.2);
    const bulb = new T.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
    let li = 0;
    for (const [x, z, ry] of lamps) {
      const l = lampModel.clone(); l.position.set(x, 0, z); l.rotation.y = ry; G.add(l);
      const glow = new T.Mesh(new T.SphereGeometry(0.22, 12, 8), bulb); glow.position.set(x, 5.0, z); G.add(glow);
      if (li++ % 3 === 0 && a.lamps.length < (E.q > 1 ? 12 : 6)) { const pl = new T.PointLight('#ffbf7a', 0, 18, 2); pl.position.set(x, 4.6, z); pl.userData.max = 1.6; G.add(pl); a.lamps.push(pl); }
    }
    const bench = await E.model('props/modular_street_seating.glb', 2.4, { by: 'w' });
    for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2; const b = bench.clone(); b.position.set(Math.cos(an) * 12.5, 0, 6 + Math.sin(an) * 12.5); b.rotation.y = -an + Math.PI / 2; G.add(b); a.colliders.push(rect(b.position.x, b.position.z, 1.6, 1.6)); }
    const planter = await E.model('props/planter_box_02.glb', 1.1, { by: 'w' }), trash = await E.model('props/metal_trash_can.glb', 1.0);
    for (const [x, z] of [[-24, -24], [24, -24], [-24, 24], [24, 24], [-8, -24], [8, -24]]) { const p = planter.clone(); p.position.set(x, 0, z); G.add(p); a.colliders.push(rect(x, z, 1.2, 1.2)); }
    for (const [x, z] of [[-20, 26], [20, 26], [-27, -10], [27, 10]]) { const t = trash.clone(); t.position.set(x, 0, z); G.add(t); }
    const trees = [];
    for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + 0.2; trees.push([Math.cos(an) * 22, 6 + Math.sin(an) * 20]); }
    for (let x = -72; x <= 72; x += 24) trees.push([x, -26], [x, 26]);
    for (const [x, z] of trees) { if (Math.abs(x) < 6 && z > 0) continue; if (Math.abs(x - 0) < 5 && Math.abs(z + 16) < 6) continue; const t = tree(5.5 + ((x * z) % 3 + 3) % 3 * 0.8); t.position.set(x, 0, z); t.rotation.y = x * 0.37; G.add(t); a.colliders.push(rect(x, z, 0.8, 0.8)); }

    // Funken (Sammelobjekte)
    a.sparkSpots = [];
    for (let i = 0; i < 28; i++) {
      const pick = [[-60 + (i * 37) % 120, -30 + (i * 13) % 4], [(i * 29) % 140 - 70, 30 + (i % 3) - 1], [-30 + (i % 2) * 60, -24 + (i * 11) % 48], [Math.cos(i) * 20, 6 + Math.sin(i) * 20]][i % 4];
      a.sparkSpots.push({ x: pick[0], z: pick[1] });
    }
    // Wegpunkte für Bewohner
    // Ring um den Platz (0–7) und Speichen zu Straßen und Gebäuden; edges = Nachbarn
    const wring = [];
    for (let k = 0; k < 8; k++) { const an = Math.PI / 2 + k * Math.PI / 4; wring.push([Math.cos(an) * 19.5, 6 + Math.sin(an) * 19.5]); }
    wring[4] = [0, -24];   // Nordpunkt hinter dem Funkturm
    a.walk = wring.concat([[0, 34], [32, 34], [-32, 34], [0, -34], [32, -34], [-32, -34], [34, 0], [-34, 0], [41, 0], [-41, -12], [-41, 14], [-60, 34], [60, 34], [-60, -34], [60, -34]]);
    a.edges = a.walk.map(() => []);
    const link = (p, q) => { a.edges[p].push(q); a.edges[q].push(p); };
    for (let k = 0; k < 8; k++) link(k, (k + 1) % 8);
    [[0, 8], [8, 9], [8, 10], [9, 14], [10, 15], [9, 20], [10, 19], [4, 11], [11, 12], [11, 13], [12, 14], [13, 15], [12, 22], [13, 21], [14, 16], [14, 6], [15, 2], [15, 17], [15, 18]].forEach(e => link(e[0], e[1]));
    a.station = null;
    buildKinoOut(a); buildKaraokeOut(a); buildMusicOut(a);   // zuletzt: räumt den Bauplatz von Laternen/Bäumen frei
    // Neue Stadtteile zu Fuß: Freibad im Süden, Festplatz (Weihnachtsmarkt, Kirmes, Open-Air-Konzerte) im Westen
    await poolDistrict(a, 0, 103);
    await RW.Fest.build(a, E);
    await RW.Districts.build(a, E);
    paths(a); RW.Districts.link(a); await RW.Future.build(a); await RW.Regenbogen.build(a); await RW.Inseln.build(a); if (RW.Reise) await RW.Reise.build(a); if (RW.Stadt) await RW.Stadt.build(a); if (RW.Nord) await RW.Nord.build(a); if (RW.Vice) RW.Vice.build(a); if (RW.Nord) RW.Nord.spaet(); RW.Disco.build(a); RW.Knast.build(a); RW.Welt.build(a); RW.Leben.build(a); RW.Strasse.build(a); RW.Volk.build(a); RW.Star.build(a); if (RW.Insel) RW.Insel.build(a); RW.Macht.build(a); RW.Schiff.build(a); RW.Rad.build(a); RW.Unter.build(a); await RW.Koll.load(); RW.Koerper.build(a); RW.Stil.build(a); RW.Szene2.build(a); await RW.Districts.crowd(a);
    a.npcCount = [6, 12, 16][E.q];
    return a;
  };
  E.fitUV = (m, w, h) => fitUV(m, w, h);
  /** Stadt-Fassaden (Ziegel, Fenster leuchten nachts) – auch für Wohnung und Innenhof */
  E.facadeMats = a => ['fac018', 'fac019', 'fac020'].map(f => { const m = E.pbr(f, 1, { rough: 0.9, emi: '#ffd9a0' }); m.userData.nightMax = 1.6; a.nightMats.push(m); return m; });
  function fitUV(mesh, w, h) {   // Fassadentextur im Maßstab ~ 10 m je Kachel
    const uv = mesh.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 10, uv.getY(i) * h / 10);
  }
  function addPole(G, x, z, h) { const p = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, h, 10), new T.MeshStandardMaterial({ color: '#222', metalness: 0.8, roughness: 0.35 })); p.position.set(x, h / 2, z); p.castShadow = E.q > 0; G.add(p); }

  function buildFountain(a, x, z, marble) {
    const G = a.group;
    const pts = [[5.6, 0], [5.8, 0.15], [5.8, 0.75], [5.5, 0.8], [5.3, 0.4], [0, 0.4]].map(p => new T.Vector2(p[0], p[1]));
    const basin = new T.Mesh(new T.LatheGeometry(pts, 64), marble); basin.position.set(x, 0, z); basin.castShadow = basin.receiveShadow = E.q > 0; G.add(basin);
    const col = new T.Mesh(new T.CylinderGeometry(0.45, 0.7, 2.6, 24), marble); col.position.set(x, 1.3, z); G.add(col);
    const bowl = new T.Mesh(new T.LatheGeometry([[0, 0], [1.8, 0.05], [2.0, 0.35], [1.85, 0.42], [0, 0.25]].map(p => new T.Vector2(p[0], p[1])), 48), marble); bowl.position.set(x, 2.6, z); G.add(bowl);
    const wn = E.tex('water_nor.jpg', 3);
    const water = new T.MeshStandardMaterial({ color: '#1f6f8f', roughness: 0.08, metalness: 0.1, normalMap: wn, transparent: true, opacity: 0.88, envMapIntensity: 1.6 });
    const ws = new T.Mesh(new T.CircleGeometry(5.3, 48), water); ws.rotation.x = -Math.PI / 2; ws.position.set(x, 0.62, z); G.add(ws);
    const ws2 = new T.Mesh(new T.CircleGeometry(1.8, 32), water); ws2.rotation.x = -Math.PI / 2; ws2.position.set(x, 2.9, z); G.add(ws2);
    // Wasserstrahlen als Partikel
    const n = E.q > 1 ? 1400 : 700, pos = new Float32Array(n * 3), seed = new Float32Array(n), ang0 = new Float32Array(n);
    for (let i = 0; i < n; i++) { seed[i] = Math.random(); ang0[i] = Math.random() * 6.283; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const drop = E.canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 1, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(210,240,255,.6)'); gr.addColorStop(1, 'rgba(210,240,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const pm = new T.PointsMaterial({ color: '#d8f2ff', map: drop, size: 0.22, transparent: true, opacity: 0.7, depthWrite: false });
    const jets = new T.Points(geo, pm); G.add(jets);
    a.updates.push((dt, t) => {
      wn.offset.set(t * 0.03, t * 0.02);
      for (let i = 0; i < n; i++) {
        const k = (t * 0.6 + seed[i]) % 1, top = i % 2 === 0, ang = ang0[i];
        if (top) { const r = k * 1.6, y = 3.3 + k * 2.2 - k * k * 3.4; pos[i * 3] = x + Math.cos(ang) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z + Math.sin(ang) * r; }
        else { const r = 2.0 + k * 2.6, y = 2.95 + k * 0.9 - k * k * 3.3; pos[i * 3] = x + Math.cos(ang) * r; pos[i * 3 + 1] = Math.max(0.62, y); pos[i * 3 + 2] = z + Math.sin(ang) * r; }
      }
      geo.attributes.position.needsUpdate = true;
    });
  }

  function buildTower(a, x, z) {
    const G = a.group, steel = new T.MeshStandardMaterial({ color: '#c9ccd6', metalness: 0.85, roughness: 0.35 }), red = new T.MeshStandardMaterial({ color: '#d33', metalness: 0.5, roughness: 0.4 });
    const conc = E.pbr('marble', 2, { rough: 0.6, color: '#b8b8c0' });
    const base = box(6, 3.2, 6, conc); base.position.set(x, 1.6, z); G.add(base);
    const H = 58, legs = 4;
    for (let i = 0; i < legs; i++) {
      const ang = i / legs * Math.PI * 2 + Math.PI / 4, r0 = 3.4, r1 = 0.6;
      const p0 = new T.Vector3(x + Math.cos(ang) * r0, 3, z + Math.sin(ang) * r0), p1 = new T.Vector3(x + Math.cos(ang) * r1, H, z + Math.sin(ang) * r1);
      const len = p0.distanceTo(p1), leg = new T.Mesh(new T.CylinderGeometry(0.16, 0.24, len, 8), steel);
      leg.position.copy(p0).add(p1).multiplyScalar(0.5); leg.lookAt(p1); leg.rotateX(Math.PI / 2); leg.castShadow = E.q > 0; G.add(leg);
    }
    for (let y = 6; y < H; y += 4) {   // Querstreben
      const r = 3.4 - (y - 3) / (H - 3) * 2.8, ring = new T.Mesh(new T.TorusGeometry(r, 0.07, 6, 4), (y / 4) % 2 ? steel : red);
      ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); G.add(ring);
    }
    // Kanzel mit Laufschrift
    const pod = new T.Mesh(new T.CylinderGeometry(3.2, 2.4, 3, 32), new T.MeshStandardMaterial({ color: '#1b1e2b', metalness: 0.6, roughness: 0.3, envMapIntensity: 1.4 })); pod.position.set(x, 38, z); G.add(pod);
    const marq = E.canvasTex(2048, 128, () => {}), mm = new T.MeshBasicMaterial({ map: marq, toneMapped: false, side: T.DoubleSide });
    marq.wrapS = T.RepeatWrapping; const band = new T.Mesh(new T.CylinderGeometry(3.25, 3.25, 1.1, 48, 1, true), mm); band.position.set(x, 38.4, z); G.add(band);
    a.towerText = text => {
      const g = marq.userData.g, W = 2048; g.fillStyle = '#05060c'; g.fillRect(0, 0, W, 128); g.font = E.font(64); g.textBaseline = 'middle';
      g.fillStyle = '#ffd45a'; g.shadowColor = '#ff3d8b'; g.shadowBlur = 18; g.fillText(text, 30, 66); marq.needsUpdate = true;
    };
    a.towerText('RicoReWi World  •  ricorewi-radio.de  •  RicoReWi.de  •  TikTok @ricorewi  •  Instagram @ricorewi_official  •  ');
    const ant = new T.Mesh(new T.CylinderGeometry(0.08, 0.2, 14, 8), steel); ant.position.set(x, H + 7, z); G.add(ant);
    const blinkM = new T.MeshBasicMaterial({ color: '#ff2222', toneMapped: false }), blinks = [];
    for (const y of [20, 38 + 1.8, H, H + 14]) { const b = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), blinkM); b.position.set(x, y, z + (y === H + 14 ? 0 : 0.01)); G.add(b); blinks.push(b); }
    a.updates.push((dt, t) => { const on = Math.sin(t * 3) > 0.2; blinkM.color.setRGB(on ? 1 : 0.15, 0.05, 0.05); marq.offset.x = -t * 0.04; });
    // LED-Wand am Sockel: „Jetzt läuft“
    const scr = E.canvasTex(1024, 512, () => {}), sm = new T.MeshBasicMaterial({ map: scr, toneMapped: false });
    const screen = new T.Mesh(new T.PlaneGeometry(5.6, 2.8), sm); screen.position.set(x, 5.2, z + 3.1); G.add(screen);
    const frame = box(6, 3.2, 0.3, new T.MeshStandardMaterial({ color: '#111', metalness: 0.6, roughness: 0.4 })); frame.position.set(x, 5.2, z + 2.9); G.add(frame);
    a.screen = scr;
    a.inter.push({ x, z: z + 4.2, r: 2.6, label: 'Radio am Funkturm wählen', kind: 'radio' });
  }

  // Große Anzeigetafel auf Stelzen mit Leuchtrand; Inhalt zeichnet das Spiel (Charts, Wand-Beiträge)
  function buildBoard(a, x, z, ry, title, color, inter) {
    const G = a.group, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
    const steel = new T.MeshStandardMaterial({ color: '#2a2d38', metalness: 0.8, roughness: 0.35 });
    for (const sx of [-3.2, 3.2]) { const leg = box(0.35, 3.2, 0.35, steel); leg.position.set(sx, 1.6, -0.1); g.add(leg); }
    const frame = box(7.6, 4.4, 0.35, steel); frame.position.set(0, 5.2, -0.2); g.add(frame);
    const edge = box(7.7, 0.08, 0.4, new T.MeshBasicMaterial({ color, toneMapped: false })); edge.position.set(0, 7.42, -0.2); g.add(edge);
    const tex = E.canvasTex(1024, 576, (c, W, H) => { c.fillStyle = '#07081a'; c.fillRect(0, 0, W, H); c.fillStyle = color; c.font = E.font(54); c.fillText(title, 40, 80); c.fillStyle = '#9aa3c8'; c.font = E.font(34, 600); c.fillText('Wird geladen …', 40, 160); });
    const scr = new T.Mesh(new T.PlaneGeometry(7.2, 4.05), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, 5.2, 0.0); g.add(scr);
    const pl = new T.PointLight(color, 0, 9, 2); pl.position.set(0, 4.5, 2); pl.userData.max = 0.9; g.add(pl); a.lamps.push(pl);
    a.colliders.push(rect(x, z, 2.2, 2.2));
    const fx = x + Math.sin(ry) * 3.2, fz = z + Math.cos(ry) * 3.2;
    a.inter.push(Object.assign({ x: fx, z: fz, r: 2.6 }, inter));
    return { tex, title, color };
  }
  E.drawBoard = function (b, lines, sub) {
    const c = b.tex.userData.g, W = c.canvas.width, H = c.canvas.height;
    const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0a0c22'); gr.addColorStop(1, '#16102e'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = b.color; c.fillRect(0, 0, W, 8); c.font = E.font(50); c.textBaseline = 'alphabetic'; c.fillText(b.title, 36, 72);
    c.fillStyle = '#8a93b8'; c.font = E.font(28, 600); c.fillText(sub || '', 36, 112, W - 72);
    lines.forEach((l, i) => {
      const y = 170 + i * 80;
      c.fillStyle = 'rgba(255,255,255,.06)'; E.roundRect(c, 28, y - 52, W - 56, 70, 16); c.fill();
      if (l.n != null) { c.fillStyle = i < 3 ? b.color : '#c9cfee'; c.font = E.font(44); c.textAlign = 'center'; c.fillText(String(l.n), 78, y - 2); c.textAlign = 'left'; }
      c.fillStyle = '#ffffff'; c.font = E.font(34, 700); c.fillText(l.a, l.n != null ? 130 : 48, y - 14, W - (l.n != null ? 180 : 100));
      c.fillStyle = '#aab2d8'; c.font = E.font(26, 600); c.fillText(l.b || '', l.n != null ? 130 : 48, y + 14, W - (l.n != null ? 180 : 100));
    });
    b.tex.needsUpdate = true;
  };
  // Mach-mit-Säule: Litfaßsäule mit Leuchtband „MACH MIT“
  function buildPillar(a, x, z) {
    const G = a.group, g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const tex = E.canvasTex(1024, 512, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#ff3d8b'); gr.addColorStop(0.5, '#a46cff'); gr.addColorStop(1, '#22d3ee'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; c.font = E.font(92); c.textAlign = 'center'; for (const ox of [W / 4, W * 3 / 4]) { c.fillText('⚡ MACH MIT', ox, 150); c.font = E.font(44, 700); c.fillText('Frage · Quiz · Duell', ox, 260); c.fillText('Rangliste', ox, 330); c.font = E.font(92); } });
    tex.wrapS = T.RepeatWrapping;
    const col = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 3.6, 40, 1, true), new T.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35 }));
    col.position.y = 2.2; col.castShadow = E.q > 0; g.add(col);
    const capM = new T.MeshStandardMaterial({ color: '#1b1e2b', metalness: 0.6, roughness: 0.3 });
    const cap = new T.Mesh(new T.CylinderGeometry(1.45, 1.3, 0.5, 40), capM); cap.position.y = 4.25; g.add(cap);
    const base = new T.Mesh(new T.CylinderGeometry(1.35, 1.45, 0.4, 40), capM); base.position.y = 0.2; g.add(base);
    const dome = new T.Mesh(new T.SphereGeometry(1.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM); dome.position.y = 4.5; g.add(dome);
    a.updates.push(dt => { col.rotation.y += dt * 0.25; });
    a.colliders.push(rect(x, z, 2.8, 2.8));
    a.inter.push({ x: x - 2.1, z: z - 2.1, r: 2.4, kind: 'mitmach', label: 'Mach mit: Frage, Quiz & Duell' });
  }

  // Café „Funkwelle“: Theke mit Markise, Tische mit Sonnenschirmen und Stühlen
  async function buildCafe(a, x, z) {
    const G = a.group, g = new T.Group(); g.position.set(x, 0, z); G.add(g);
    const wood = E.pbr('wood', 1, { rough: 0.5, color: '#9a7452' }), dark = new T.MeshStandardMaterial({ color: '#1b1e2b', metalness: 0.5, roughness: 0.4 });
    const counter = box(4, 1.1, 1.2, wood); counter.position.set(0, 0.55, -2.4); g.add(counter);
    const top = box(4.2, 0.08, 1.35, new T.MeshStandardMaterial({ color: '#e8e4dc', roughness: 0.25 })); top.position.set(0, 1.12, -2.4); g.add(top);
    const back = box(4.4, 2.8, 0.3, dark); back.position.set(0, 1.4, -3.4); g.add(back);
    // Markise gestreift
    const stripes = E.canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff3d8b'; c.fillRect(i * 32, 0, 32, h); } });
    const aw = new T.Mesh(new T.PlaneGeometry(4.6, 1.6), new T.MeshStandardMaterial({ map: stripes, side: T.DoubleSide, roughness: 0.8 })); aw.position.set(0, 3.1, -2.6); aw.rotation.x = -0.9; g.add(aw);
    const sign = E.neonSign('Café Funkwelle', '#ffd45a', null, 3.6, 0.9); sign.position.set(0, 3.55, -3.2); g.add(sign);
    // Kaffeemaschine und Tassen
    const mach = box(0.7, 0.5, 0.45, new T.MeshStandardMaterial({ color: '#c0c6d8', metalness: 0.9, roughness: 0.25 })); mach.position.set(-1.2, 1.41, -2.6); g.add(mach);
    for (let i = 0; i < 4; i++) { const cup = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.09, 12), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })); cup.position.set(0.4 + i * 0.25, 1.21, -2.2); g.add(cup); }
    const chair = await E.model('furn/dining_chair_02.glb', 0.95), table = await E.model('furn/side_table_01.glb', 0.75);
    const umb = new T.MeshStandardMaterial({ color: '#ff3d8b', roughness: 0.7, side: T.DoubleSide }), pole = new T.MeshStandardMaterial({ color: '#ddd', metalness: 0.8, roughness: 0.3 });
    a.cafeSeats = [];
    for (const [tx, tz] of [[-1.6, 0.6], [1.6, 0.6], [0, 2.8]]) {
      const t = table.clone(); t.position.set(tx, 0, tz); g.add(t);
      const p = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.4, 8), pole); p.position.set(tx, 1.2, tz); g.add(p);
      const u = new T.Mesh(new T.ConeGeometry(1.4, 0.5, 16, 1, true), umb); u.position.set(tx, 2.45, tz); u.castShadow = E.q > 0; g.add(u);
      for (const [cx, cz, ry] of [[0.75, 0, -Math.PI / 2], [-0.75, 0, Math.PI / 2]]) { const c = chair.clone(); c.position.set(tx + cx, 0, tz + cz); c.rotation.y = ry; g.add(c); a.cafeSeats.push({ x: x + tx + cx * 1.6, z: z + tz, ry: ry + Math.PI, sx: x + tx + cx, sz: z + tz, sry: ry }); }
      a.colliders.push(rect(x + tx, z + tz, 2.2, 0.9));
    }
    a.colliders.push(rect(x, z - 2.6, 4.4, 1.8));
    a.inter.push({ x: x, z: z - 1.2, r: 1.8, kind: 'cafe', label: '☕ Kaffee holen im Café Funkwelle' });
  }

  // Straßenverkehr: Autos fahren rechts im Kreis um die Innenstadt (x/z = ±34), halten vor Fußgängern
  async function buildTraffic(a) {
    const kinds = ['sedan', 'hatchback', 'taxi', 'compact'], models = {};
    for (const k of kinds) models[k] = await E.model('cars/' + k + '.glb', 4.3, { by: 'w' });
    E.carModels = models;
    const L = 34, lane = 2.4, cars = [];
    // Rundkurs (gegen den Uhrzeigersinn von oben gesehen), rechte Spur
    const P = [[-L + lane, -L + lane], [L - lane, -L + lane], [L - lane, L - lane], [-L + lane, L - lane]];
    const seg = P.map((p, i) => { const q = P[(i + 1) % 4]; return { p, q, len: Math.hypot(q[0] - p[0], q[1] - p[1]) }; }), total = seg.reduce((s2, x) => s2 + x.len, 0);
    const cols = ['#c62828', '#1565c0', '#ffd45a', '#2e7d32', '#eeeeee', '#222222'];
    const n = E.q === 0 ? 3 : 6;
    for (let i = 0; i < n; i++) {
      const k = kinds[i % kinds.length], m = models[k].clone(true);
      if (k !== 'taxi') m.traverse(o => { if (o.isMesh && o.material && /body|paint|car/i.test(o.material.name || '')) { o.material = o.material.clone(); o.material.color.set(cols[i % cols.length]); } });
      a.group.add(m); cars.push({ m, d: i * total / n, v: 7 + (i % 3) * 1.5, cur: 0 });
    }
    a.updates.push((dt) => {
      const pl = RW.Game && RW.Game.player && RW.Game.player.pos;
      for (const c of cars) {
        // Position vorausberechnen und vor Fußgängern bremsen
        const at = d => { let r = ((d % total) + total) % total; for (const sg of seg) { if (r <= sg.len) { const f = r / sg.len; return { x: sg.p[0] + (sg.q[0] - sg.p[0]) * f, z: sg.p[1] + (sg.q[1] - sg.p[1]) * f, ry: Math.atan2(sg.q[0] - sg.p[0], sg.q[1] - sg.p[1]) }; } r -= sg.len; } return { x: 0, z: 0, ry: 0 }; };
        const ahead = at(c.d + 5), near = q => q && Math.hypot(ahead.x - q.x, ahead.z - q.z) < 3, blocked = near(pl) || a.npcs.some(n => near(n.pos)) || cars.some(o => o !== c && ((o.d - c.d + total) % total) < 7 && ((o.d - c.d + total) % total) > 0.1);
        c.cur += ((blocked ? 0 : c.v) - c.cur) * Math.min(1, dt * (blocked ? 4 : 1.2));
        c.d += c.cur * dt; const p = at(c.d), p2 = at(c.d + 1.5);
        c.m.position.set(p.x, 0, p.z); c.m.rotation.y = Math.atan2(p2.x - p.x, p2.z - p.z);
      }
    });
    return cars;
  }

  // Fahrbare Autos am Straßenrand (RicoReWi-Flotte in Senderfarben): E = einsteigen
  E.carClone = function (kind, color) {
    const m = E.carModels[kind] || E.carModels.sedan, c = m.clone(true);
    if (color) c.traverse(o => { if (o.isMesh && o.material && /body|paint|car/i.test(o.material.name || '')) { o.material = o.material.clone(); o.material.color.set(color); } });
    c.userData.kind = E.carModels[kind] ? kind : 'sedan'; c.userData.farbe = color || null; return c;
  };
  function buildDrivables(a) {
    a.cars = [];
    const spots = [[-14, 37.2, Math.PI / 2, 'sedan', '#ff3d8b'], [10, 37.2, -Math.PI / 2, 'compact', '#22d3ee'], [37.2, 6, Math.PI, 'hatchback', '#ffd45a'], [-37.2, -8, 0, 'sedan', '#2fd3a0']];
    for (const [x, z, ry, kind, col] of spots) {
      const m = E.carClone(kind, col); m.position.set(x, 0, z); m.rotation.y = ry; a.group.add(m);
      const car = { m, kind, color: col, pos: m.position, ry, v: 0, home: { x, z, ry } }; a.cars.push(car);
    }
  }

  // Gastfiguren aus anderen Spielen (eigene GLB mit Animationen, z. B. Zotik, Taschi)
  E.guest = async function (path, height) {
    const src = await new Promise(res => E.gltf.load(A + path, g => res(g), null, () => res(null))); if (!src) return null;
    const g = new T.Group(), sc = src.scene; sc.updateMatrixWorld(true);
    // Höhe aus den Knochen (Skinned-Meshes haben oft eine andere Grundgröße als ihre Geometrie)
    let y0 = Infinity, y1 = -Infinity; const v = new T.Vector3();
    sc.traverse(o => { if (o.isBone) { o.getWorldPosition(v); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
    if (!isFinite(y0) || y1 - y0 < 1e-4) { const b3 = new T.Box3().setFromObject(sc); y0 = b3.min.y; y1 = b3.max.y; }
    const s2 = height / ((y1 - y0) * 1.08 || 1); sc.scale.multiplyScalar(s2); sc.updateMatrixWorld(true);
    let ymin = Infinity; sc.traverse(o => { if (o.isBone) { o.getWorldPosition(v); ymin = Math.min(ymin, v.y); } }); if (isFinite(ymin)) sc.position.y -= ymin; g.add(sc);
    sc.traverse(o => { if (o.isMesh) { o.castShadow = E.q > 0; o.receiveShadow = true; o.frustumCulled = false; } });
    const mixer = new T.AnimationMixer(sc), clips = {}; for (const c of src.animations) clips[c.name.replace(/^.*\|/, '').toLowerCase()] = mixer.clipAction(c);
    let cur = null;
    const fig = { root: g, mixer, curName: '', play(n, o) { o = o || {}; const map = { walk: ['walk'], idle: ['idle'], yes: ['hello', 'wave', 'yes'], jog: ['run', 'walk'], sprint: ['run'], dance: ['wave', 'hello', 'idle'] }; const a2 = (map[n] || [n]).map(k => clips[k]).find(Boolean); if (!a2 || a2 === cur) return; a2.reset(); a2.setLoop(o.once ? T.LoopOnce : T.LoopRepeat, Infinity); a2.clampWhenFinished = !!o.once; if (cur) a2.crossFadeFrom(cur, 0.2, false); a2.play(); cur = a2; fig.curName = n; },
      update: dt => mixer.update(dt), speed: () => { }, dispose: () => { mixer.stopAllAction(); if (g.parent) g.parent.remove(g); } };
    fig.play('idle'); return fig;
  };

  // Bushaltestelle „Linie 24“: fährt zum Freibad (und später zu weiteren Orten)
  function buildBusStop(a, x, z) {
    const G = a.group, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = -Math.PI / 2; G.add(g);
    const steel = new T.MeshStandardMaterial({ color: '#2a2d38', metalness: 0.8, roughness: 0.35 }), glass = new T.MeshStandardMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 });
    for (const sx of [-1.8, 1.8]) { const p = box(0.1, 2.6, 0.1, steel); p.position.set(sx, 1.3, -0.7); g.add(p); }
    const roof = box(4, 0.12, 1.8, steel); roof.position.set(0, 2.65, -0.2); g.add(roof);
    const back = new T.Mesh(new T.PlaneGeometry(3.6, 2.2), glass); back.position.set(0, 1.4, -0.72); g.add(back);
    const bench = box(2.6, 0.08, 0.45, E.pbr('wood', 1, { rough: 0.5 })); bench.position.set(0, 0.5, -0.45); g.add(bench);
    const ad = E.canvasTex(512, 768, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#22d3ee'); gr.addColorStop(1, '#2fd3a0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = E.font(70); c.textAlign = 'center'; c.fillText('🏖️ Freibad', w / 2, 200); c.font = E.font(40, 700); c.fillText('Sommer, Sonne,', w / 2, 330); c.fillText('YourTime-FM', w / 2, 390); c.font = E.font(34, 600); c.fillText('Linie 24 · alle 5 Min.', w / 2, 600); });
    const poster = new T.Mesh(new T.PlaneGeometry(1.1, 1.65), new T.MeshBasicMaterial({ map: ad, toneMapped: false })); poster.position.set(1.4, 1.5, -0.69); g.add(poster);
    const sign = E.neonSign('🚌 Linie 24', '#ffd45a', null, 2.4, 0.6); sign.position.set(-1.9, 3.2, -0.7); g.add(sign);
    a.colliders.push(rect(x + 0.4, z, 1.2, 4));
    a.inter.push({ x: x - 1.2, z, r: 2.2, kind: 'bus', label: '🚌 Bus nehmen (Freibad …)' });
  }

  function buildTower2(a, x, z, w, h, mat) { const b = box(w, h, w, mat); b.position.set(x, h / 2, z); fitUV(b, w, h); a.group.add(b); a.colliders.push(Object.assign(rect(x, z, w, w), { h })); }

  // Gebäude mit Eingang (face: Richtung der Tür n/s/e/w)
  // Douze Points Arena (Song-Contest-Eventhalle) – außen: dunkle Halle mit Leuchtbändern, LED-Fassade und Fahnen
  function buildArena(a) {
    const x = 54, z = -21.2, w = 22, d = 14.6, h = 15, G = a.group;
    const m = new T.MeshStandardMaterial({ color: '#1a1630', metalness: 0.6, roughness: 0.35, envMapIntensity: 1.2 });
    buildPlace(a, { x, z, w, d, h, face: 'w', mat: m, sign: 'Douze Points Arena', color: '#ff3df0', door: 'esc', label: 'Douze Points Arena betreten (Song-Contest-Eventhalle)' });
    const cols = ['#ff3df0', '#22d3ee', '#ffd45a'];
    cols.forEach((c, i) => { const mm = new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(2.2), toneMapped: false }), y = h - 1 - i * 0.7;
      for (const [bw, bd, bx, bz] of [[w + 0.2, 0.12, x, z - d / 2], [w + 0.2, 0.12, x, z + d / 2], [0.12, d + 0.2, x - w / 2, z], [0.12, d + 0.2, x + w / 2, z]]) { const b = box(bw, 0.14, bd, mm); b.castShadow = false; b.position.set(bx, y, bz); G.add(b); } });
    const tex = E.canvasTex(512, 256, (g, cw, ch) => { const gr = g.createLinearGradient(0, 0, cw, ch); gr.addColorStop(0, '#3a0a5a'); gr.addColorStop(0.5, '#a0166e'); gr.addColorStop(1, '#0a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
      g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 40; i++) g.fillRect(i * 13, 0, 2, ch); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = E.font(58, 900); g.fillText('12 POINTS', cw / 2, 110); g.font = E.font(26, 700); g.fillText('Song-Contest-Fanhaus', cw / 2, 160); g.font = E.font(20, 600); g.fillText('RicoReWi Radio · YourTime-FM · AnMaCha24', cw / 2, 205); });
    const scr = new T.Mesh(new T.PlaneGeometry(10, 5), new T.MeshBasicMaterial({ map: tex, toneMapped: false, color: new T.Color(1.4, 1.4, 1.4) })); scr.position.set(x - w / 2 - 0.08, 9.5, z); scr.rotation.y = -Math.PI / 2; G.add(scr);
    const pole = new T.MeshStandardMaterial({ color: '#c8ccd8', metalness: 0.9, roughness: 0.25 });
    ['#dd0000', '#00966e', '#006aa7', '#ffce00', '#ef4135', '#0057b7'].forEach((c, i) => { const pz = z - 6 + i * 2.4; const p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 7, 8), pole); p.position.set(x - w / 2 - 2.6, 3.5, pz); G.add(p);
      const f = new T.Mesh(new T.PlaneGeometry(1.4, 0.9), new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: 0.8 })); f.position.set(x - w / 2 - 2.6, 6.4, pz + 0.72); f.rotation.y = Math.PI / 2; G.add(f);
      a.updates.push((dt, t) => { f.rotation.y = Math.PI / 2 + Math.sin(t * 2 + i) * 0.15; }); });
  }
  E.interior = (id, w, d, h, o) => interior(id, w, d, h, o);
  /** Bauplatz frei räumen: Laternen, Bäume, Bänke usw. innerhalb der Grundfläche (+Rand) entfernen */
  function clearLot(a, x, z, w, d) {
    const x0 = x - w / 2 - 1.5, x1 = x + w / 2 + 1.5, z0 = z - d / 2 - 1.5, z1 = z + d / 2 + 1.5;
    a.colliders = a.colliders.filter(c => !(c.x0 >= x0 && c.x1 <= x1 && c.z0 >= z0 && c.z1 <= z1));
    for (const o of a.group.children.slice()) { const p = o.position; if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 && !o.isLight) a.group.remove(o); }
    a.inter = a.inter.filter(i => !(i.x > x0 && i.x < x1 && i.z > z0 && i.z < z1));
  }
  // RicoReWi Kino (außen): moderne Glasfassade, LED-Band, Programm-Anzeige, Plakate
  function buildKinoOut(a) {
    const x = 54, z = 21.2, w = 22, d = 14, h = 12, G = a.group; clearLot(a, x, z, w, d);
    const m = new T.MeshStandardMaterial({ color: '#141c2c', metalness: 0.7, roughness: 0.2, envMapIntensity: 1.6 });
    buildPlace(a, { x, z, w, d, h, face: 'w', mat: m, sign: 'RicoReWi Kino', color: '#22d3ee', door: 'kino', label: 'RicoReWi Kino betreten (Filme auf der großen Leinwand)' });
    const cy = new T.MeshBasicMaterial({ color: new T.Color('#22d3ee').multiplyScalar(2.2), toneMapped: false });
    for (const y of [h - 0.6, 6.2]) { const b = box(0.14, 0.12, d + 0.2, cy); b.castShadow = false; b.position.set(x - w / 2 - 0.05, y, z); G.add(b); }
    const mq = E.canvasTex(512, 220, (g, cw, ch) => { g.fillStyle = '#050810'; g.fillRect(0, 0, cw, ch); g.textAlign = 'center'; g.fillStyle = '#22d3ee'; g.font = E.font(30, 800); g.fillText('HEUTE IM KINO', cw / 2, 44); g.fillStyle = '#fff'; g.font = E.font(30, 900); g.fillText('Programm wird geladen …', cw / 2, 120); });
    const mqM = new T.Mesh(new T.PlaneGeometry(7, 3), new T.MeshBasicMaterial({ map: mq, toneMapped: false, color: new T.Color(1.3, 1.3, 1.3) })); mqM.position.set(x - w / 2 - 0.1, 8.4, z); mqM.rotation.y = -Math.PI / 2; G.add(mqM);
    a.kinoMarquee = mq; if (RW.Venues) setTimeout(() => RW.Venues.marquee(mq), 3000);
    const tall = E.neonSign('KINO', '#22d3ee', null, 4, 1.4); tall.position.set(x - w / 2 - 0.2, 10.6, z - 5); tall.rotation.y = -Math.PI / 2; G.add(tall);
    ['#ff3df0', '#ffd45a', '#a46cff', '#22d3ee'].forEach((c, i) => { const p = new T.Mesh(new T.PlaneGeometry(1.6, 2.4), new T.MeshBasicMaterial({ map: E.canvasTex(128, 192, (g) => { const gr = g.createLinearGradient(0, 0, 128, 192); gr.addColorStop(0, c); gr.addColorStop(1, '#0a0d18'); g.fillStyle = gr; g.fillRect(0, 0, 128, 192); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = E.font(18, 900); g.fillText(['ACTION', 'KOMÖDIE', 'HORROR', 'FAMILIE'][i], 64, 110); }), toneMapped: false }));
      p.position.set(x - w / 2 - 0.08, 2.2, z + (i < 2 ? -5.5 + i * 2 : 3.5 + (i - 2) * 2)); p.rotation.y = -Math.PI / 2; G.add(p); });
  }
  // Karaoke-Bar „Mic Drop“ (außen)
  // RicoReWi Music & Media Studio (außen): schwarzer Glaskubus mit Gold-LED, Cover-Wand an der Seite, Plattenspieler-Logo
  function buildMusicOut(a) {
    const x = 77, z = -20.2, w = 16, d = 16, h = 14, G = a.group; clearLot(a, x, z, w, d); clearLot(a, x, z - 13, 5, 9);   // auch den Platz vor der Tür (Laterne)
    const m = new T.MeshStandardMaterial({ color: '#0c0b10', metalness: 0.85, roughness: 0.15, envMapIntensity: 2 });
    buildPlace(a, { x, z, w, d, h, face: 'n', mat: m, sign: 'RicoReWi Music & Media', color: '#ffd45a', door: 'musicstudio', label: 'RicoReWi Music & Media Studio betreten (eigene Songs, Release-Wand, Gesangskabine)' });
    const gold = new T.MeshBasicMaterial({ color: new T.Color('#ffd45a').multiplyScalar(2.2), toneMapped: false }), lila = new T.MeshBasicMaterial({ color: new T.Color('#a46cff').multiplyScalar(2.2), toneMapped: false });
    for (const [y, mm] of [[h - 0.4, gold], [h - 1.1, lila], [0.25, gold]]) for (const [bw, bd, bx, bz] of [[w + 0.2, 0.12, x, z - d / 2], [w + 0.2, 0.12, x, z + d / 2], [0.12, d + 0.2, x - w / 2, z], [0.12, d + 0.2, x + w / 2, z]]) { const b = box(bw, 0.12, bd, mm); b.castShadow = false; b.position.set(bx, y, bz); G.add(b); }
    // Glasbänder mit warmem Licht
    for (let k = 0; k < 3; k++) { const gl = new T.Mesh(new T.PlaneGeometry(w - 2, 0.9), new T.MeshBasicMaterial({ color: new T.Color('#ffcf8a').multiplyScalar(0.9), toneMapped: false })); gl.position.set(x, 6 + k * 2.4, z - d / 2 - 0.02); gl.rotation.y = Math.PI; G.add(gl); }
    // Riesige Schallplatte an der Westseite (zur Stadt)
    const disc = new T.Group(); disc.position.set(x - w / 2 - 0.25, 8, z); disc.rotation.y = -Math.PI / 2; G.add(disc);
    const rec = new T.Mesh(new T.CircleGeometry(4.2, 64), new T.MeshStandardMaterial({ color: '#08080b', roughness: 0.25, metalness: 0.4 })); disc.add(rec);
    for (let r = 1.6; r < 4.1; r += 0.35) { const ring = new T.Mesh(new T.RingGeometry(r, r + 0.02, 64), new T.MeshBasicMaterial({ color: '#2a2a33' })); ring.position.z = 0.01; disc.add(ring); }
    const lab = new T.Mesh(new T.CircleGeometry(1.4, 48), new T.MeshBasicMaterial({ map: E.canvasTex(256, 256, (g, cw, ch) => { g.fillStyle = '#ffd45a'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = '#0c0b10'; g.font = E.font(40, 900); g.textAlign = 'center'; g.fillText('RicoReWi', 128, 112); g.font = E.font(26, 700); g.fillText('Music & Media', 128, 150); g.beginPath(); g.arc(128, 128, 8, 0, 7); g.fill(); }), toneMapped: false })); lab.position.z = 0.02; disc.add(lab);
    a.updates.push((dt, t) => { disc.rotation.z = -t * 0.6; });
  }
  function buildKaraokeOut(a) {
    const x = -76, z = -20.4, w = 18, d = 12, h = 9, G = a.group; clearLot(a, x, z, w, d); clearLot(a, x, z - 7.5, 6, 2);
    const m = new T.MeshStandardMaterial({ color: '#2a0f3a', metalness: 0.4, roughness: 0.35, envMapIntensity: 1.2 });
    buildPlace(a, { x, z, w, d, h, face: 'n', mat: m, sign: 'Karaoke Mic Drop', color: '#ff3df0', door: 'karaoke', label: 'Karaoke-Bar „Mic Drop“ betreten (Karaoke & Portal zu SHOW ME YOUR VOICE)' });
    const mc = E.neonSign('🎤 KARAOKE', '#ffd45a', null, 6, 1.3); mc.position.set(x, 8.1, z - d / 2 - 0.15); mc.rotation.y = Math.PI; G.add(mc);
    const pk = new T.MeshBasicMaterial({ color: new T.Color('#ff3df0').multiplyScalar(2.2), toneMapped: false });
    for (const y of [h - 0.5, 5.4]) { const b = box(w + 0.2, 0.12, 0.14, pk); b.castShadow = false; b.position.set(x, y, z - d / 2 - 0.05); G.add(b); }
  }

  function buildPlace(a, o) {
    const G = a.group, b = box(o.w, o.h, o.d, o.mat); b.position.set(o.x, o.h / 2, o.z); fitUV(b, Math.max(o.w, o.d), o.h); G.add(b);
    a.colliders.push(Object.assign(rect(o.x, o.z, o.w, o.d), { h: o.h }));
    const dir = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[o.face], ry = Math.atan2(dir[0], dir[1]);
    const half = (dir[0] ? o.w : o.d) / 2, fx = o.x + dir[0] * (half + 0.06), fz = o.z + dir[1] * (half + 0.06);
    const entry = new T.Group(); entry.position.set(fx, 0, fz); entry.rotation.y = ry; G.add(entry);
    const col = new T.Color(o.color);
    // Türrahmen mit Leuchtkante, Glastür, Vordach
    const frameM = new T.MeshStandardMaterial({ color: '#15161d', metalness: 0.7, roughness: 0.35 });
    const glow = new T.MeshBasicMaterial({ color: col, toneMapped: false });
    const fr = box(4.2, 4, 0.4, frameM); fr.position.set(0, 2, 0.1); entry.add(fr);
    const door = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshStandardMaterial({ color: '#0d1020', metalness: 0.9, roughness: 0.08, envMapIntensity: 2, emissive: col, emissiveIntensity: 0.12 })); door.position.set(0, 1.7, 0.31); entry.add(door);
    for (const sx of [-1.95, 1.95]) { const s = box(0.08, 3.9, 0.08, glow); s.position.set(sx, 1.95, 0.32); entry.add(s); }
    const top = box(4, 0.08, 0.08, glow); top.position.set(0, 3.9, 0.32); entry.add(top);
    const can = box(6, 0.25, 2.2, frameM); can.position.set(0, 4.6, 1.2); entry.add(can);
    const canL = box(6, 0.04, 0.06, glow); canL.position.set(0, 4.47, 2.29); entry.add(canL);
    const sign = E.neonSign(o.sign, o.color, o.slug, 7.2, 1.8); sign.position.set(0, 6.4, 0.45); entry.add(sign);
    const spot = new T.PointLight(col, 0, 10, 2); spot.position.set(0, 3.8, 2.2); spot.userData.max = 1.2; entry.add(spot); a.lamps.push(spot);
    // Teppich vor dem Eingang
    const mat = new T.Mesh(new T.PlaneGeometry(3.2, 2), new T.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.35), roughness: 1 })); mat.rotation.x = -Math.PI / 2; mat.position.set(0, 0.02, 1.4); entry.add(mat);
    a.inter.push({ x: fx + dir[0] * 1.6, z: fz + dir[1] * 1.6, r: 2.2, label: o.label, kind: 'door', to: o.door, station: o.station, color: o.color });
    return entry;
  }

  function buildClub(a, st, x, z, faceDir, mat, h) {
    buildPlace(a, { x, z, w: 18, d: 16, h, face: faceDir > 0 ? 's' : 'n', mat, sign: st.name, color: st.color, slug: st.slug, door: 'club', station: st.slug, label: 'Club ' + st.name + ' betreten' });
    // Dachkante in Senderfarbe
    const edge = box(18.2, 0.35, 16.2, new T.MeshStandardMaterial({ color: st.color, emissive: st.color, emissiveIntensity: 0.25, roughness: 0.5 }));
    edge.position.set(x, h + 0.18, z); a.group.add(edge);
  }

  function buildKiosk(a, x, z) {
    const G = a.group, g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = 0.6; G.add(g);
    const wood = E.pbr('wood', 1, { rough: 0.7 }), roofM = new T.MeshStandardMaterial({ color: '#ff3d8b', roughness: 0.5 });
    const body = box(3.4, 2.4, 2.4, wood); body.position.y = 1.2; g.add(body);
    const roof = new T.Mesh(new T.ConeGeometry(2.9, 1.2, 4), roofM); roof.rotation.y = Math.PI / 4; roof.position.y = 3.1; roof.castShadow = E.q > 0; g.add(roof);
    const sign = E.neonSign('Magazin', '#ff3d8b', null, 3, 0.75); sign.position.set(0, 2.2, 1.22); g.add(sign);
    // Zeitungen in der Auslage
    const cover = E.canvasTex(512, 256, (c, W, H) => {
      const cols = ['#ff3d8b', '#22d3ee', '#ffd45a', '#6cff8a'];
      for (let i = 0; i < 4; i++) { c.fillStyle = '#f7f4ec'; c.fillRect(i * 128 + 6, 10, 116, 236); c.fillStyle = cols[i]; c.fillRect(i * 128 + 6, 10, 116, 44); c.fillStyle = '#111'; c.font = E.font(26); c.fillText('Magazin', i * 128 + 14, 42); c.fillStyle = '#999'; for (let l = 0; l < 7; l++) c.fillRect(i * 128 + 14, 80 + l * 22, 96 - (l % 3) * 14, 8); }
    });
    const disp = new T.Mesh(new T.PlaneGeometry(3, 1.1), new T.MeshStandardMaterial({ map: cover, roughness: 0.8 })); disp.position.set(0, 1.05, 1.22); disp.rotation.x = -0.25; g.add(disp);
    a.colliders.push(rect(x, z, 3.2, 3.2));
    a.inter.push({ x: x + Math.sin(0.6) * 2.4, z: z + Math.cos(0.6) * 2.4, r: 2.2, label: 'Magazin am Kiosk lesen', kind: 'kiosk' });
  }

  // ======================================================== INNENRÄUME
  function interior(id, w, d, h, o) {
    const a = newArea(id, Object.assign({ bounds: { x0: -w / 2 + 0.6, z0: -d / 2 + 0.6, x1: w / 2 - 0.6, z1: d / 2 - 0.6 }, spawn: { x: 0, z: d / 2 - 4, ry: Math.PI } }, o));
    const G = a.group;
    const floor = plane(w, d, o.floor, o.floorRep || [w / 4, d / 4]); floor.rotation.x = -Math.PI / 2; G.add(floor);
    const ceil = plane(w, d, new T.MeshStandardMaterial({ color: o.ceil || '#0b0b12', roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; G.add(ceil);
    const wm = o.wall;
    const walls = [[0, -d / 2, w, 0], [0, d / 2, w, Math.PI], [-w / 2, 0, d, Math.PI / 2], [w / 2, 0, d, -Math.PI / 2]];
    for (const [x, z, len, ry] of walls) { const p = plane(len, h, wm, [len / 4, h / 4]); p.position.set(x, h / 2, z); p.rotation.y = ry; G.add(p); }
    G.add(new T.HemisphereLight(o.hemiS || '#8a8fb0', o.hemiG || '#201a28', o.hemiI || 0.55));
    // Ausgang
    const exitSign = E.neonSign('Ausgang', '#6cff8a', null, 2.2, 0.55); exitSign.position.set(0, 3.4, d / 2 - 0.05); exitSign.rotation.y = Math.PI; G.add(exitSign);
    const door = new T.Mesh(new T.PlaneGeometry(2.4, 3), new T.MeshStandardMaterial({ color: '#15161d', metalness: 0.8, roughness: 0.2, envMapIntensity: 1.5 })); door.position.set(0, 1.5, d / 2 - 0.04); door.rotation.y = Math.PI; G.add(door);
    a.inter.push({ x: 0, z: d / 2 - 1.2, r: 1.8, label: 'Nach draußen', kind: 'exit' });
    return a;
  }
  const spotlight = (G, col, x, y, z, tx, tz, i, ang) => { const s = new T.SpotLight(col, i, 30, ang || 0.5, 0.6, 1.4); s.position.set(x, y, z); s.target.position.set(tx, 0, tz); G.add(s, s.target); return s; };

  // ---- Sender-Club
  E.buildClub = async function (slug) {
    const st = D.station(slug), c1 = new T.Color(st.color), c2 = new T.Color(st.color2);
    const W = 26, Dp = 26, H = 8;
    const floorM = E.pbr('marble', 3, { rough: 0.3, color: '#24242c', envI: 0.55 });
    const wallM = E.pbr('velvet', 1, { rough: 0.95, color: c1.clone().lerp(new T.Color('#16121f'), 0.78) });
    const a = interior('club:' + slug, W, Dp, H, { floor: floorM, wall: wallM, hemiI: 0.4, station: slug });
    const G = a.group; a.fog = [18, 60]; a.bg = '#05040a';
    // Tanzfläche aus Leuchtfliesen
    const n = 8, size = 1.25, tiles = new T.InstancedMesh(new T.BoxGeometry(size * 0.96, 0.12, size * 0.96), new T.MeshBasicMaterial({ toneMapped: false }), n * n);
    const col = new T.Color(), m4 = new T.Matrix4();
    for (let i = 0; i < n * n; i++) { m4.makeTranslation((i % n - n / 2 + 0.5) * size, 0.06, (Math.floor(i / n) - n / 2 + 0.5) * size - 1); tiles.setMatrixAt(i, m4); tiles.setColorAt(i, col.set('#111')); }
    G.add(tiles); a.danceFloor = rect(0, -1, n * size, n * size);
    a.updates.push((dt, t) => {
      const beat = Math.floor(t * 2.1);
      for (let i = 0; i < n * n; i++) { const x = i % n, y = Math.floor(i / n), v = (Math.sin(x * 0.9 + t * 3) + Math.cos(y * 0.8 - t * 2.4) + ((x + y + beat) % 4 === 0 ? 1.4 : 0)) * 0.33; col.copy(c1).lerp(c2, (x + y) / (2 * n)).multiplyScalar(clamp01(0.12 + v * 1.25)); tiles.setColorAt(i, col); }
      tiles.instanceColor.needsUpdate = true;
    });
    // DJ-Pult mit Logo, Lautsprecher, Logo-Wand
    const djM = new T.MeshStandardMaterial({ color: '#111219', metalness: 0.6, roughness: 0.3 });
    const dj = box(6, 1.2, 1.6, djM); dj.position.set(0, 0.6, -10.6); G.add(dj); a.colliders.push(rect(0, -10.6, 6.4, 2));
    const djGlow = box(6.02, 0.08, 1.62, new T.MeshBasicMaterial({ color: c1, toneMapped: false })); djGlow.position.set(0, 1.2, -10.6); G.add(djGlow);
    const decks = box(5, 0.12, 1.2, new T.MeshStandardMaterial({ color: '#2a2c38', metalness: 0.5, roughness: 0.5 })); decks.position.set(0, 1.27, -10.6); G.add(decks);
    const logoWall = E.neonSign(st.name, st.color, st.slug, 10, 2.5); logoWall.position.set(0, 4.5, -12.9); G.add(logoWall);
    const spkM = new T.MeshStandardMaterial({ map: E.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h); for (const [cy, r] of [[120, 90], [330, 110], [470, 36]]) { const gr = g.createRadialGradient(w / 2, cy, 4, w / 2, cy, r); gr.addColorStop(0, '#444'); gr.addColorStop(0.6, '#151515'); gr.addColorStop(1, '#2a2a2a'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, cy, r, 0, 7); g.fill(); } }), roughness: 0.7 });
    for (const sx of [-5.6, 5.6]) { const s = box(1.6, 3.4, 1.4, spkM); s.position.set(sx, 1.7, -10.4); G.add(s); a.colliders.push(rect(sx, -10.4, 1.8, 1.6)); }
    // Lichtkegel (additiv), Spots
    const beamM = new T.MeshBasicMaterial({ color: c1, transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
    const beamM2 = beamM.clone(); beamM2.color = c2; RW.Echt.strahl(beamM); RW.Echt.strahl(beamM2);
    const beams = [];
    for (let i = 0; i < 6; i++) { const geo = new T.ConeGeometry(1.4, 7.5, 24, 1, true); geo.translate(0, -3.75, 0); const b = new T.Mesh(geo, i % 2 ? beamM2 : beamM); b.position.set(-7.5 + i * 3, H - 0.2, -6); G.add(b); beams.push(b); }
    a.updates.push((dt, t) => beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.9 + i) * 0.5; b.rotation.x = Math.cos(t * 0.7 + i * 1.3) * 0.4; }));
    spotlight(G, c1, -6, H - 0.3, -2, 0, -1, 2.2, 0.6); spotlight(G, c2, 6, H - 0.3, -2, 0, -1, 2.2, 0.6); spotlight(G, '#ffffff', 0, H - 0.3, 4, 0, 6, 0.8, 0.8);
    const pl = new T.PointLight(c1, 1.2, 22, 2); pl.position.set(0, 3, -8); G.add(pl);
    // Traversen an der Decke
    const truss = new T.MeshStandardMaterial({ color: '#888', metalness: 0.9, roughness: 0.3 });
    for (const z of [-6, 2]) { const t = box(20, 0.25, 0.25, truss); t.position.set(0, H - 0.6, z); G.add(t); }
    // Bar links
    const wood = E.pbr('wood', 2, { rough: 0.45, color: '#8a6a52' });
    const bar = box(1.4, 1.15, 9, wood); bar.position.set(-11.3, 0.58, 3); G.add(bar); a.colliders.push(rect(-11.3, 3, 1.6, 9.2));
    const barTop = box(1.6, 0.08, 9.2, new T.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.4, roughness: 0.15 })); barTop.position.set(-11.3, 1.2, 3); G.add(barTop);
    const barGlow = box(0.05, 0.06, 9, new T.MeshBasicMaterial({ color: c2, toneMapped: false })); barGlow.position.set(-10.56, 0.1, 3); G.add(barGlow);
    const shelves = box(0.4, 2.6, 7, new T.MeshStandardMaterial({ color: '#111', roughness: 0.6 })); shelves.position.set(-12.75, 2.4, 3); G.add(shelves);
    const bottleM = [c1, c2, new T.Color('#9fe')].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.25 }));
    for (let i = 0; i < 18; i++) { const bt = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 0.42, 10), bottleM[i % 3]); bt.position.set(-12.45, 1.75 + Math.floor(i / 9) * 1.1, 0.2 + (i % 9) * 0.65); G.add(bt); }
    const stool = await E.model('furn/dining_chair_02.glb', 1.0);
    for (let i = 0; i < 4; i++) { const s = stool.clone(); s.position.set(-9.9, 0, -0.3 + i * 2.2); s.rotation.y = -Math.PI / 2; G.add(s); }
    // Lounge rechts
    const sofa = await E.model('furn/sofa_02.glb', 2.6, { by: 'w' }), tbl = await E.model('furn/modern_coffee_table_01.glb', 1.2, { by: 'w' }), plant = await E.model('furn/potted_plant_02.glb', 1.7);
    for (const [z, ry] of [[-1, -Math.PI / 2], [6, -Math.PI / 2]]) { const s = sofa.clone(); s.position.set(11.6, 0, z); s.rotation.y = ry; G.add(s); const t = tbl.clone(); t.position.set(9.8, 0, z); G.add(t); a.colliders.push(rect(11.6, z, 1.6, 2.8), rect(9.8, z, 1.2, 1.2)); }
    for (const [x, z] of [[12, -11.8], [-12, -11.8], [12, 11.8], [-12, 11.8]]) { const p = plant.clone(); p.position.set(x, 0, z); G.add(p); }
    // Deko je Sender
    await clubDeco(a, st, c1, c2, H);
    clubScreens(a, st);
    // Jetzt-läuft-Bildschirm und Wunsch-Terminal
    const scr = E.canvasTex(1024, 512, () => {}), screen = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshBasicMaterial({ map: scr, toneMapped: false }));
    screen.position.set(12.9, 4.6, 2.5); screen.rotation.y = -Math.PI / 2; G.add(screen); a.screen = scr;
    // Visual Radio des Senders auf der Leinwand (echte Seite von ricorewi-radio.de, Ton kommt weiter vom Spiel-Radio)
    if (RW.Screen3D) { screen.visible = false; a.vrScreen = RW.Screen3D.create(a, { x: 12.88, y: 4.4, z: 2.5, w: 7.6, h: 4.275, ry: -Math.PI / 2, poster: scr, px: 1280 }); const vf = box(0.15, 4.6, 7.9, new T.MeshStandardMaterial({ color: '#111', metalness: 0.7 })); vf.position.set(12.95, 4.4, 2.5); G.add(vf); }
    const term = new T.Group(); term.position.set(8, 0, 10.5); G.add(term);
    const tb = box(0.9, 1.3, 0.6, new T.MeshStandardMaterial({ color: '#1b1e2b', metalness: 0.6, roughness: 0.3 })); tb.position.y = 0.65; term.add(tb);
    const ts = E.canvasTex(256, 192, (g, w, h) => { g.fillStyle = st.color; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = E.font(40); g.textAlign = 'center'; g.fillText('💖 Wunsch', w / 2, 80); g.font = E.font(26, 600); g.fillText('Song wünschen', w / 2, 140); });
    const tsm = new T.Mesh(new T.PlaneGeometry(0.8, 0.6), new T.MeshBasicMaterial({ map: ts, toneMapped: false })); tsm.position.set(0, 1.55, 0.05); tsm.rotation.x = -0.35; term.add(tsm);
    a.colliders.push(rect(8, 10.5, 1, 0.8));
    a.inter.push({ x: 8, z: 9.6, r: 1.6, label: 'Song wünschen bei ' + st.name, kind: 'wish', station: slug });
    a.inter.push({ x: 11.2, z: 2.5, r: 2.2, label: 'Charts von ' + st.name + ' & abstimmen', kind: 'charts', station: slug });
    a.inter.push({ x: -9.6, z: 7.5, r: 1.6, label: 'Club-Chat (Hörer-Wand ' + st.name + ')', kind: 'chat', station: slug });
    a.inter.push({ x: 0, z: -9, r: 1.8, label: 'Mit dem DJ reden', kind: 'talk', who: 'dj' });
    a.djSpot = { x: 0, z: -11.4, ry: 0 };
    a.dancers = E.q === 0 ? 3 : 6;
    return a;
  };
  // Ausstattung je Sender (Thema aus data.js „deco“) – jeder Club sieht anders aus
  async function clubDeco(a, st, c1, c2, H) {
    const G = a.group, deco = st.deco, add = (m, x, y, z) => { m.position.set(x, y, z); G.add(m); return m; };
    const glow = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });
    const std = (c, r, m) => new T.MeshStandardMaterial({ color: c, roughness: r == null ? 0.5 : r, metalness: m || 0 });
    const mirrorBall = () => {
      const ball = add(new T.Mesh(new T.IcosahedronGeometry(0.9, 3), new T.MeshStandardMaterial({ color: '#ddd', metalness: 1, roughness: 0.08, flatShading: true, envMapIntensity: 2.5 })), 0, H - 1.6, -1);
      a.updates.push(dt => { ball.rotation.y += dt * 0.6; }); add(box(0.03, 0.8, 0.03, std('#aaa', 0.3, 1)), 0, H - 0.4, -1);
      // Lichtpunkte der Spiegelkugel an den Wänden
      const dots = new T.Group(); G.add(dots); const dm = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.55, toneMapped: false });
      for (let i = 0; i < 60; i++) { const d = new T.Mesh(new T.CircleGeometry(0.07, 8), dm); const ang = i * 0.7, w = i % 4; d.position.set(w === 0 ? -12.9 : w === 1 ? 12.9 : Math.cos(ang) * 11, 1.5 + (i * 37 % 50) / 10, w === 2 ? -12.9 : w === 3 ? 12.9 : Math.sin(ang) * 11); d.lookAt(0, d.position.y, -1); dots.add(d); }
      a.updates.push((dt, t) => { dots.rotation.y = t * 0.08; });
    };
    const posterWall = (items, x, z, ry, w, h) => {   // Bilderwand aus gezeichneten Postern
      const tex = E.canvasTex(1024, 512, (c, W, Hh) => { c.fillStyle = '#0c0b14'; c.fillRect(0, 0, W, Hh); items.forEach((it, i) => { const cx = (i % 4) * 256 + 14, cy = Math.floor(i / 4) * 256 + 14; c.fillStyle = it.bg; E.roundRect(c, cx, cy, 228, 228, 18); c.fill(); c.font = E.font(96); c.textAlign = 'center'; c.fillText(it.icon, cx + 114, cy + 120); c.fillStyle = '#fff'; c.font = E.font(28); c.fillText(it.t, cx + 114, cy + 196, 210); }); });
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 })); m.position.set(x, h / 2 + 1.6, z); m.rotation.y = ry; G.add(m);
    };
    const speakerStack = (x, z) => { for (let k = 0; k < 2; k++) add(box(1.2, 1.2, 1, std('#141418', 0.7)), x, 0.6 + k * 1.25, z); };
    const neonText = (txt, col, x, y, z, ry, w) => { w = Math.min(w || 4, 6.4); y = Math.min(y, 7.05); const s2 = E.neonSign(txt, col, null, w, Math.min(w / 4, 1.4)); s2.position.set(x, y, z); s2.rotation.y = ry || 0; G.add(s2); return s2; };
    const snow = () => {   // fallender Schnee
      const n = 600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 25; pos[i * 3 + 1] = Math.random() * H; pos[i * 3 + 2] = (Math.random() - 0.5) * 25; }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ color: '#ffffff', size: 0.08, transparent: true, opacity: 0.85, depthWrite: false })); G.add(pts);
      a.updates.push(dt => { for (let i = 0; i < n; i++) { pos[i * 3 + 1] -= dt * (0.6 + (i % 5) * 0.12); pos[i * 3] += Math.sin(i + pos[i * 3 + 1]) * dt * 0.1; if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = H; } geo.attributes.position.needsUpdate = true; });
    };
    const lasers = (col) => {
      const lm = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), ls = [];
      for (let i = 0; i < 10; i++) { const l = add(new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 30, 4), lm), 0, H - 0.5, -12.5); ls.push(l); }
      a.updates.push((dt, t) => ls.forEach((l, i) => { l.rotation.set(Math.PI / 2 + Math.sin(t * 1.3 + i) * 0.35, 0, -0.9 + i * 0.2 + Math.sin(t * 0.8) * 0.2); }));
    };
    const ledWall = (x, y, z, w, h, ry, cols) => {   // LED-Videowand mit Muster im Takt
      const tex = E.canvasTex(256, 128, () => {}), c = tex.userData.g, m = add(new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false })), x, y, z); m.rotation.y = ry || 0;
      let acc = 0; a.updates.push((dt, t) => { acc += dt; if (acc < 0.08) return; acc = 0; for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 32; xx++) { const v = Math.sin(xx * 0.4 + t * 3) + Math.cos(yy * 0.5 - t * 2) + Math.sin((xx + yy) * 0.2 + t); c.fillStyle = cols[(Math.floor(v * 1.5) % cols.length + cols.length) % cols.length]; c.globalAlpha = 0.35 + Math.abs(v) / 4; c.fillRect(xx * 8, yy * 8, 7, 7); } c.globalAlpha = 1; tex.needsUpdate = true; });
    };
    if (['ricorewi', 'anmacha', 'charts', 'schlager', 'disco', 'travel', 'art'].includes(deco)) mirrorBall();
    if (deco === 'ricorewi') {   // RicoReWi: Wall of Fame mit Social Media, goldene Akzente
      posterWall([{ icon: '🎵', t: '@ricorewi', bg: '#1d1d22' }, { icon: '📸', t: '@ricorewi_official', bg: '#7b3cff' }, { icon: '🎶', t: 'RicoReWi Musik', bg: '#ff3d8b' }, { icon: '📚', t: 'Bücher', bg: '#2a6fdb' }, { icon: '🎮', t: 'easygames', bg: '#22a06b' }, { icon: '🎤', t: 'Show Me Your Voice', bg: '#e0503a' }, { icon: '📻', t: '13 Sender', bg: '#ffb347' }, { icon: '✳️', t: 'RicoReWi.de', bg: '#161d3a' }], -12.95, -7, Math.PI / 2, 8, 4);
      neonText('KREATIV. ECHT. VIELSEITIG.', '#ffd45a', 0, 7.2, -12.85, 0, 8);
    }
    if (deco === 'anmacha') {   // AnMaCha24: Mikrofone und On-Air-Schild der Radioproduktion
      neonText('ON AIR', '#ff2222', -9, 6.6, -12.85, 0, 3); neonText('Musik, die mich anmacht!', '#ff8a1e', 0, 7.2, -12.85, 0, 7);
      for (const x of [-4.2, 4.2]) { add(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.4, 8), std('#222', 0.3, 0.8)), x, 1.9, -10.4); const mic = add(new T.Mesh(new T.CylinderGeometry(0.11, 0.09, 0.35, 16), std('#888', 0.35, 0.9)), x, 2.75, -10.4); mic.rotation.x = 0.3; }
      posterWall([{ icon: '🎙️', t: 'Andrew', bg: '#ff8a1e' }, { icon: '🎧', t: 'Marco', bg: '#161d3a' }, { icon: '📻', t: 'AnMaCha24', bg: '#ffd45a' }, { icon: '🔥', t: 'Podcast', bg: '#e0503a' }], -12.95, -7, Math.PI / 2, 8, 2);
    }
    if (deco === 'charts') {   // Chartradio24: große Chart-Wand (wird live mit den Top 10 gefüllt)
      a.chartWall = { tex: E.canvasTex(1024, 1024, () => {}), title: 'Chartradio24 · Top 10', color: st.color };
      const m = add(new T.Mesh(new T.PlaneGeometry(7, 7), new T.MeshBasicMaterial({ map: a.chartWall.tex, toneMapped: false })), -12.93, 4.2, -6.5); m.rotation.y = Math.PI / 2;
      for (let i = 0; i < 5; i++) { const s2 = add(new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.25 + i * 0.25, 24), std(['#d4af37', '#c0c0c0', '#b87333', st.color, st.color2][i], 0.3, 0.8)), 9 - i * 1.2, (0.25 + i * 0.25) / 2, -11.6); s2.castShadow = E.q > 0; }
    }
    if (deco === 'schlager') {   // Schlagerpop24: Glitzervorhang, Herzen
      const cur = E.canvasTex(256, 512, (c, W, Hh) => { c.fillStyle = '#2a0f1f'; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 1500; i++) { c.fillStyle = ['#ff6fb0', '#ffd45a', '#ffffff', '#ff9fd0'][i % 4]; c.fillRect(Math.random() * W, Math.random() * Hh, 2, 3); } });
      const cm = add(new T.Mesh(new T.PlaneGeometry(10, 5.5), new T.MeshStandardMaterial({ map: cur, emissive: '#ffffff', emissiveMap: cur, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.6 })), 0, 5.2, -12.8);
      a.updates.push((dt, t) => { cm.material.emissiveIntensity = 0.45 + Math.sin(t * 4) * 0.2; });
      for (const [x, z] of [[-9, -12.85], [9, -12.85]]) neonText('❤', '#ff6fb0', x, 5.6, z, 0, 2);
      neonText('Bester Schlagerpop für dich!', '#ffd45a', 0, 7.4, 12.85, Math.PI, 7);
    }
    if (deco === 'rock') {   // Rockradio24: Bühne mit Schlagzeug, Verstärkerwand, Ziegelwand
      const brick = E.canvasTex(512, 512, (c, W, Hh) => { c.fillStyle = '#3a1a14'; c.fillRect(0, 0, W, Hh); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { c.fillStyle = ['#7a3424', '#8a3c2a', '#6a2c1e'][(x + y) % 3]; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } });
      brick.wrapS = brick.wrapT = T.RepeatWrapping; brick.repeat.set(4, 2);
      add(new T.Mesh(new T.PlaneGeometry(26, 8), new T.MeshStandardMaterial({ map: brick, roughness: 0.95 })), 0, 4, -12.94);
      const stage = add(box(10, 0.5, 3, std('#1a1a1a', 0.6)), 0, 0.25, -11.2); stage.receiveShadow = true;
      const amp = new T.MeshStandardMaterial({ map: E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#333'; for (let i = 0; i < w; i += 8) { c.beginPath(); c.moveTo(i, 40); c.lineTo(i, h); c.stroke(); } c.fillStyle = '#d4af37'; c.font = E.font(30); c.fillText('ROCK 24', 16, 32); }), roughness: 0.8 });
      for (let i = 0; i < 6; i++) add(box(1.6, 1.4, 0.9, amp), -10.5 + (i % 3) * 1.7, 0.7 + Math.floor(i / 3) * 1.4, -12.3);
      const drum = new T.Group(); drum.position.set(7.5, 0.5, -11.6); G.add(drum); const shell = std('#a01c1c', 0.3, 0.4), chrome = std('#ccc', 0.2, 1);
      const kick = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.5, 24), shell); kick.rotation.x = Math.PI / 2; kick.position.y = 0.55; drum.add(kick);
      for (const [x, y, r] of [[-0.6, 0.95, 0.3], [0.6, 0.95, 0.3], [0, 1.05, 0.25]]) { const t2 = new T.Mesh(new T.CylinderGeometry(r, r, 0.25, 20), shell); t2.position.set(x, y, 0.2); drum.add(t2); }
      for (const x of [-1.1, 1.1]) { const cy = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.02, 24), std('#d4af37', 0.25, 1)); cy.position.set(x, 1.6, 0); drum.add(cy); const stand = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.1, 6), chrome); stand.position.set(x, 1.05, 0); drum.add(stand); }
      neonText('WIR ROCKEN DAS!', '#ff6a3a', 0, 7.2, -12.8, 0, 7);
    }
    if (deco === 'street') {   // Rapradio24: Graffiti-Wand, Ghettoblaster, Leucht-Schriftzug
      const gtex = E.canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#3a3a40'; g.fillRect(0, 0, w, h); const cols = [st.color, st.color2, '#22d3ee', '#fff']; for (let i = 0; i < 26; i++) { g.strokeStyle = cols[i % 4]; g.lineWidth = 10 + (i % 5) * 6; g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.bezierCurveTo(Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h); g.stroke(); } g.font = E.font(130); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 12; g.strokeText('RAP 24', 250, 300); g.fillText('RAP 24', 250, 300); });
      const wall = add(new T.Mesh(new T.PlaneGeometry(10, 5), new T.MeshStandardMaterial({ map: gtex, roughness: 0.9 })), -12.95, 3, -6.5); wall.rotation.y = Math.PI / 2;
      const bb = new T.Group(); bb.position.set(8, 0.6, -11.4); G.add(bb); const body = new T.Mesh(new T.BoxGeometry(2.2, 1.2, 0.6), std('#222', 0.4, 0.5)); bb.add(body);
      const cone = std('#111', 0.6); for (const x of [-0.65, 0.65]) { const sp = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 24), cone); sp.rotation.x = Math.PI / 2; sp.position.set(x, -0.05, 0.31); bb.add(sp); const ring = new T.Mesh(new T.TorusGeometry(0.43, 0.04, 8, 24), std('#ccc', 0.2, 1)); ring.position.set(x, -0.05, 0.32); bb.add(ring); }
      a.updates.push((dt, t) => { const k = 1 + Math.max(0, Math.sin(t * 13)) * 0.04; bb.scale.set(k, k, k); });
      neonText('Dein Rapradio.', st.color, 0, 7.2, -12.8, 0, 6);
    }
    if (deco === 'disco') {   // Kultradio24: Kassetten- und Schallplattenwand, Retro-Neon
      const vinyl = E.canvasTex(1024, 512, (c, W, Hh) => { c.fillStyle = '#120a1c'; c.fillRect(0, 0, W, Hh); for (let i = 0; i < 12; i++) { const x = 90 + (i % 6) * 170, y = 130 + Math.floor(i / 6) * 250; c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(x, y, 76, 0, 7); c.fill(); c.strokeStyle = '#222'; for (let r = 30; r < 76; r += 6) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } c.fillStyle = ['#ff9fd0', '#5fd7ff', '#ffd45a', '#a46cff'][i % 4]; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); } });
      const vw = add(new T.Mesh(new T.PlaneGeometry(10, 5), new T.MeshStandardMaterial({ map: vinyl, roughness: 0.4, metalness: 0.2 })), -12.95, 3.6, -6.5); vw.rotation.y = Math.PI / 2;
      neonText('80er · 90er · Kult', '#ff9fd0', 0, 7.2, -12.85, 0, 6); neonText('Lieblingsmusik!', '#5fd7ff', 0, 7.4, 12.85, Math.PI, 5);
    }
    if (deco === 'xmas') {   // Christmasradio24: Tannenbaum, Schnee, Geschenke, Kamin
      const tg = new T.Group(); tg.position.set(9.5, 0, -9.5); G.add(tg);
      const green = std('#1f5a2c', 0.9);
      for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.ConeGeometry(2.2 - i * 0.45, 2, 20), green); c.position.y = 1.2 + i * 1.1; c.castShadow = E.q > 0; tg.add(c); }
      const lightM = [glow('#ffd45a'), glow('#ff4f4f')];
      for (let i = 0; i < 40; i++) { const y = 0.6 + i * 0.12, r = 2.1 - y * 0.42; const l = new T.Mesh(new T.SphereGeometry(0.07, 6, 4), lightM[i % 2]); l.position.set(Math.cos(i * 1.9) * r, y, Math.sin(i * 1.9) * r); tg.add(l); }
      const star = new T.Mesh(new T.OctahedronGeometry(0.35), lightM[0]); star.position.y = 5.4; tg.add(star);
      a.colliders.push(rect(9.5, -9.5, 3, 3));
      for (let i = 0; i < 7; i++) { const g2 = add(box(0.5 + (i % 3) * 0.2, 0.4 + (i % 2) * 0.25, 0.5, std(['#c62828', '#2e7d32', '#f9a825', '#1565c0'][i % 4], 0.6)), 8 + (i % 4) * 0.7, 0.25, -7 + Math.floor(i / 4) * 0.8); g2.rotation.y = i; }
      const fp = add(box(3, 2.4, 0.8, std('#6d4c41', 0.8)), -8, 1.2, -12.5); const fire = add(new T.Mesh(new T.PlaneGeometry(1.6, 1), glow('#ff8a1e')), -8, 0.8, -12.08);
      a.updates.push((dt, t) => { fire.material.color.setHSL(0.07 + Math.sin(t * 9) * 0.02, 1, 0.5 + Math.sin(t * 13) * 0.08); });
      void fp; snow(); neonText('Frohe Weihnachten!', '#ff4f4f', 0, 7.2, -12.85, 0, 6);
    }
    if (deco === 'family') {   // RadioFloh!: Luftballons, Regenbogen, Spielwürfel
      const cols = ['#ff4f6d', '#ffd45a', '#22d3ee', '#6cff8a', '#a46cff'];
      const balloons = [];
      for (let i = 0; i < 16; i++) { const b = add(new T.Mesh(new T.SphereGeometry(0.4, 16, 12), std(cols[i % 5], 0.2, 0.1)), -10 + (i % 8) * 2.9, H - 1 - (i % 3) * 0.4, i < 8 ? -11 : 11); b.scale.y = 1.2; balloons.push(b); }
      a.updates.push((dt, t) => balloons.forEach((b, i) => { b.position.y = H - 1.2 - (i % 3) * 0.4 + Math.sin(t * 1.3 + i) * 0.12; }));
      const rb = new T.Group(); rb.position.set(0, 0, -12.6); G.add(rb);
      ['#ff4f4f', '#ffa94d', '#ffd45a', '#6cff8a', '#22d3ee', '#a46cff'].forEach((c, i) => { const t2 = new T.Mesh(new T.TorusGeometry(5.6 - i * 0.35, 0.17, 8, 40, Math.PI), std(c, 0.5)); rb.add(t2); });
      for (let i = 0; i < 8; i++) { const cube = add(box(0.8, 0.8, 0.8, std(cols[i % 5], 0.5)), -9 + (i % 4) * 1, 0.4 + Math.floor(i / 4) * 0.8, 9.5); cube.rotation.y = i * 0.4; }
      neonText('Dein Kinder- und Familienradio', '#ffa94d', 0, 7.3, 12.85, Math.PI, 8);
    }
    if (deco === 'rave') { lasers(c2); ledWall(0, 7.0, -12.8, 10, 1.6, 0, [st.color, st.color2, '#ffffff']); neonText('… erlebe den Beat!', st.color2, 0, 7.0, 12.85, Math.PI, 5); }
    if (deco === 'gaming') {   // Zocker-FM: Gaming-Plätze mit Monitoren und RGB
      lasers(c1);
      for (let i = 0; i < 3; i++) {
        const gx = -10 + i * 3.3, gz = -11.6;
        add(box(2.6, 0.08, 1.1, std('#111', 0.3, 0.5)), gx, 0.95, gz); add(box(0.08, 0.95, 1, std('#111', 0.3, 0.5)), gx - 1.25, 0.48, gz); add(box(0.08, 0.95, 1, std('#111', 0.3, 0.5)), gx + 1.25, 0.48, gz);
        const scr = E.canvasTex(256, 144, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, ['#22d3ee', '#6cff8a', '#a46cff'][i]); gr.addColorStop(1, '#0b0d1c'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = E.font(26); c.fillText(['GG WP', 'LEVEL UP', 'PRESS START'][i], 16, 80); });
        const mon = add(new T.Mesh(new T.PlaneGeometry(1.5, 0.85), new T.MeshBasicMaterial({ map: scr, toneMapped: false })), gx, 1.65, gz - 0.25);
        void mon; add(box(2.6, 0.03, 0.05, glow(i % 2 ? c1 : c2)), gx, 0.9, gz + 0.56);
      }
      ledWall(0, 7.0, -12.8, 10, 1.6, 0, [st.color, st.color2, '#a46cff']); neonText('Die beste Musik zum Zocken.', st.color, 0, 7.4, 12.85, Math.PI, 7);
    }
    if (deco === 'travel') {   // YourTime-FM: Weltkarte, Koffer, Reiseschilder
      const map = E.canvasTex(1024, 512, (c, W, Hh) => { c.fillStyle = '#0d3b4f'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#2fd3a0'; const blobs = [[200, 170, 120, 80], [260, 330, 60, 110], [520, 160, 90, 70], [560, 300, 80, 120], [760, 190, 160, 90], [840, 380, 70, 50]]; blobs.forEach(([x, y, w, h]) => { c.beginPath(); c.ellipse(x, y, w, h, 0.3, 0, 7); c.fill(); }); c.strokeStyle = '#ffd45a'; c.setLineDash([12, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(200, 170); c.quadraticCurveTo(400, 40, 560, 160); c.quadraticCurveTo(700, 80, 800, 200); c.stroke(); c.font = E.font(60); c.fillText('✈️', 470, 110); });
      const mw = add(new T.Mesh(new T.PlaneGeometry(10, 5), new T.MeshStandardMaterial({ map: map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.2 })), -12.95, 3.8, -6.5); mw.rotation.y = Math.PI / 2;
      for (let i = 0; i < 3; i++) add(box(0.9, 0.65 - i * 0.12, 0.35, std(['#e0503a', '#2a6fdb', '#ffd45a'][i], 0.4, 0.2)), 9 + i * 0.3, 0.33 + i * 0.6, -11.5);
      neonText('Zeit für dein nächstes Abenteuer!', '#2fd3a0', 0, 7.3, 12.85, Math.PI, 8);
    }
    if (deco === 'art') {   // Special-Radio: Galerie mit abstrakten Bildern
      const arts = [0, 1, 2].map(k => E.canvasTex(256, 320, (c, w, h) => { c.fillStyle = ['#f2efe6', '#161d3a', '#5fb8ff'][k]; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = ['#a46cff', '#5fb8ff', '#ff3d8b', '#ffd45a', '#111'][(i + k) % 5]; if (i % 2) { c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 0, 7); c.fill(); } else c.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 120, 10 + Math.random() * 60); } }));
      arts.forEach((t2, k) => { const fr = add(box(0.12, 2.9, 2.4, std('#d4af37', 0.3, 0.9)), -12.9, 3.6, -10 + k * 3.2); void fr; const pic = add(new T.Mesh(new T.PlaneGeometry(2.1, 2.6), new T.MeshStandardMaterial({ map: t2, roughness: 0.8 })), -12.82, 3.6, -10 + k * 3.2); pic.rotation.y = Math.PI / 2; });
      neonText('Zeit für andere Musik!', '#a46cff', 0, 7.3, 12.85, Math.PI, 6);
    }
  }

  // Info-Wände im Club: Inhalte live von laut.fm (Steckbrief, Programm, Top-Künstler, zuletzt gespielt) – gezeichnet von E.drawClubInfo
  function clubScreens(a, st) {
    const G = a.group, mk = (x, y, z, ry, w, h, tw, th) => { const tex = E.canvasTex(tw || 1024, th || 640, (c, W, Hh) => { c.fillStyle = '#07081a'; c.fillRect(0, 0, W, Hh); }); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry; G.add(m); const fr = box(w + 0.2, h + 0.2, 0.08, new T.MeshStandardMaterial({ color: '#111', metalness: 0.6, roughness: 0.4 })); fr.position.copy(m.position); fr.rotation.y = ry; fr.translateZ(-0.06); G.add(fr); return tex; };
    a.info = {
      program: mk(-9.4, 5.2, -12.86, 0, 6, 3.75),           // hinten links: Jetzt im Programm / Danach / Hörer
      artists: mk(9.4, 5.2, -12.86, 0, 6, 3.75),            // hinten rechts: Top-Künstler & Genres
      profile: mk(-7.2, 3.6, 12.86, Math.PI, 6, 3.75),      // vorne links: Steckbrief
      last: mk(7.2, 3.6, 12.86, Math.PI, 6, 3.75)            // vorne rechts: zuletzt gespielt
    };
    a.inter.push({ x: -7.2, z: 10.6, r: 2.4, label: 'Alles über ' + st.name + ' (Programm, Social Media)', kind: 'station', station: st.slug });
  }
  E.drawClubInfo = function (a, st, info) {
    const P = (tex, title, lines, foot) => {
      const c = tex.userData.g, W = 1024, H = 640;
      const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0a0c22'); gr.addColorStop(1, '#170f2c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = st.color; c.fillRect(0, 0, W, 10); c.font = E.font(52); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillText(title, 40, 84, W - 80);
      let y = 160; for (const l of lines) { if (y > H - 70) break; c.fillStyle = l.c || '#ffffff'; c.font = E.font(l.s || 36, l.w || 700); const words = String(l.t).split(' '); let line = '';
        for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (c.measureText(tt).width > W - 80 && line) { c.fillText(line, 40, y); y += (l.s || 36) + 12; line = wd; if (y > H - 70) break; } else line = tt; }
        if (y <= H - 70) { c.fillText(line, 40, y); y += (l.s || 36) + (l.gap || 16); } }
      if (foot) { c.fillStyle = '#8a93b8'; c.font = E.font(28, 600); c.fillText(foot, 40, H - 30, W - 80); }
      tex.needsUpdate = true;
    };
    const d = info.station || {}, hm = s => s ? String(s).padStart(2, '0') + ':00' : '';
    const cur = d.current_playlist, nxt = d.next_playlist;
    P(a.info.program, '📻 Jetzt im Programm', [
      { t: cur ? cur.name : 'Musik nonstop', s: 46, c: st.color },
      { t: cur ? 'bis ' + hm(cur.end_time) + ' Uhr' : '', s: 30, w: 600, c: '#b8c0e0', gap: 30 },
      { t: nxt ? 'Danach: ' + nxt.name : '', s: 36 }, { t: nxt ? 'ab ' + hm(nxt.hour) + ' Uhr' : '', s: 30, w: 600, c: '#b8c0e0', gap: 30 },
      { t: info.listeners != null ? '🎧 ' + info.listeners + ' hören gerade zu' : '', s: 38, c: '#6cff8a' }
    ], 'Sendeplan & mehr: am Steckbrief vorne links');
    P(a.info.artists, '⭐ Top-Künstler', (d.top_artists || []).slice(0, 6).map((n, i) => ({ t: (i + 1) + '. ' + n, s: 38, gap: 10 })).concat([{ t: (d.genres || []).slice(0, 6).join(' · '), s: 28, w: 600, c: st.color2 }]), 'Genres bei ' + st.name);
    P(a.info.profile, st.name, [{ t: d.format || st.desc, s: 40, c: st.color }, { t: d.description || '', s: 28, w: 500, c: '#e8eaff' }], (d.location ? '📍 ' + d.location : '') + (d.djs ? '  ·  🎙️ ' + d.djs : ''));
    P(a.info.last, '🎶 Zuletzt gespielt', (info.last || []).slice(0, 6).map(s2 => ({ t: s2.title + ' – ' + ((s2.artist && s2.artist.name) || ''), s: 32, w: 600, gap: 12 })), 'Hier anschauen: „Aktion“ vorne links');
  };

  // ---- RicoReWi Mall: Merch-Store, Friseur und Tattoo-Studio unter einem Dach
  E.buildMall = async function () {
    const W = 36, Dp = 24, H = 6.5;
    const a = interior('mall', W, Dp, H, { floor: E.pbr('marble', 4, { rough: 0.22, color: '#e8e4dc', envI: 0.8 }), floorRep: [6, 4], wall: new T.MeshStandardMaterial({ color: '#f1ece4', roughness: 0.9 }), ceil: '#ffffff', hemiI: 0.95, hemiS: '#ffffff', hemiG: '#9a8f80' });
    const G = a.group; a.fog = [30, 80]; a.bg = '#e8e4dc';
    for (const x of [-12, 0, 12]) for (const z of [-4, 6]) { const l = new T.PointLight('#fff2dc', 0.6, 18, 2); l.position.set(x, H - 0.4, z); G.add(l); const pan = box(3, 0.05, 1, new T.MeshBasicMaterial({ color: '#fffaf0' })); pan.position.set(x, H - 0.03, z); G.add(pan); }
    const shop = (x, title, color, kind, label) => {
      const fr = box(10.6, 0.5, 0.3, new T.MeshStandardMaterial({ color: '#1b1e2b', metalness: 0.5, roughness: 0.4 })); fr.position.set(x, 4.6, -6.5); G.add(fr);
      const s2 = E.neonSign(title, color, null, 6, 1.5); s2.position.set(x, 5.45, -6.3); G.add(s2);
      for (const sx of [-5.3, 5.3]) { const p = box(0.3, 4.6, 0.3, new T.MeshStandardMaterial({ color: '#1b1e2b' })); p.position.set(x + sx, 2.3, -6.5); G.add(p); }
      const fl = new T.Mesh(new T.PlaneGeometry(10.4, 5.4), new T.MeshStandardMaterial({ color: new T.Color(color).lerp(new T.Color('#ffffff'), 0.75), roughness: 0.8 })); fl.rotation.x = -Math.PI / 2; fl.position.set(x, 0.01, -9.2); G.add(fl);
      a.inter.push({ x, z: -5.2, r: 2.6, kind, label });
    };
    shop(-12, 'Merch Store', '#ff3d8b', 'merch', '👕 Merch Store: Shirts & Hoodies mit Senderlogos');
    shop(0, 'Salon Haarscharf', '#22d3ee', 'salon', '💇 Friseur: Frisur und Haarfarbe');
    shop(12, 'Ink & Radio Tattoo', '#a46cff', 'tattoo', '🖋️ Tattoo-Studio: echte Tattoos stechen lassen');
    // Merch: Kleiderstangen mit Shirts (Senderlogos) und Schaufensterpuppen in Merch
    await RW.Style.preload();
    const rail = new T.MeshStandardMaterial({ color: '#c0c6d8', metalness: 0.9, roughness: 0.25 });
    D.STATIONS.forEach((st, i) => {
      const x = -16.4 + (i % 7) * 1.25, z = -11.3 + Math.floor(i / 7) * 0.02, y = i < 7 ? 2.6 : 1.2;
      const tex = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = st.color; c.beginPath(); c.moveTo(60, 30); c.lineTo(100, 20); c.quadraticCurveTo(128, 50, 156, 20); c.lineTo(196, 30); c.lineTo(250, 80); c.lineTo(215, 115); c.lineTo(196, 100); c.lineTo(196, 240); c.lineTo(60, 240); c.lineTo(60, 100); c.lineTo(41, 115); c.lineTo(6, 80); c.closePath(); c.fill(); const pr = RW.Style.print(st.slug); if (pr) c.drawImage(pr, 88, 70, 80, 80); });
      const m = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.1, roughness: 0.8, side: T.DoubleSide })); m.position.set(x, y, z); G.add(m);
    });
    for (const y of [3.2, 1.8]) { const r = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 9, 8), rail); r.rotation.z = Math.PI / 2; r.position.set(-12.6, y, -11.4); G.add(r); }
    const counterM = E.pbr('wood', 1, { rough: 0.45, color: '#8a6a52' });
    const cnt = box(3, 1, 0.8, counterM); cnt.position.set(-9, 0.5, -8.6); G.add(cnt); a.colliders.push(rect(-9, -8.6, 3.2, 1));
    // Friseur: zwei Stühle vor Spiegeln, Trockenhaube, Regal
    for (const x of [-2.4, 2.4]) {
      const ch = new T.Group(); ch.position.set(x, 0, -9.6); G.add(ch);
      const base = new T.Mesh(new T.CylinderGeometry(0.3, 0.35, 0.1, 20), rail); base.position.y = 0.05; ch.add(base);
      const col = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.45, 10), rail); col.position.y = 0.3; ch.add(col);
      const seat = box(0.6, 0.15, 0.6, new T.MeshStandardMaterial({ color: '#1d1d22', roughness: 0.4 })); seat.position.y = 0.6; ch.add(seat);
      const back = box(0.6, 0.7, 0.12, seat.material); back.position.set(0, 1, -0.28); ch.add(back);
      const mir = new T.Mesh(new T.PlaneGeometry(1.2, 1.6), new T.MeshStandardMaterial({ color: '#dfe8f0', metalness: 1, roughness: 0.03, envMapIntensity: 2.2 })); mir.position.set(x, 1.7, -11.9); G.add(mir);
      const mf = box(1.35, 1.75, 0.05, new T.MeshStandardMaterial({ color: '#d4af37', metalness: 0.8, roughness: 0.3 })); mf.position.set(x, 1.7, -11.95); G.add(mf);
      a.colliders.push(rect(x, -9.6, 0.8, 0.8));
    }
    const hood = new T.Mesh(new T.SphereGeometry(0.35, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: '#f5f5ff', roughness: 0.3 })); hood.rotation.x = Math.PI; hood.position.set(4.4, 1.7, -10.8); G.add(hood);
    // Tattoo: Liege, Motivwand mit echten Motiven, Lampe
    const flash = E.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#f5ecd7'; c.fillRect(0, 0, w, h); RW.Style.TATTOOS.forEach((t, i) => { const x = 20 + (i % 5) * 200, y = 20 + Math.floor(i / 5) * 245; c.drawImage(RW.Style.tattoo(t.id), x, y, 180, 180); c.fillStyle = '#15161c'; c.font = E.font(22, 700); c.textAlign = 'center'; c.fillText(t.name, x + 90, y + 215, 190); }); });
    const fw = new T.Mesh(new T.PlaneGeometry(7, 3.5), new T.MeshStandardMaterial({ map: flash, roughness: 0.8 })); fw.position.set(12, 2.6, -11.9); G.add(fw);
    const bed = box(0.8, 0.6, 2, new T.MeshStandardMaterial({ color: '#1d1d22', roughness: 0.35 })); bed.position.set(14.6, 0.5, -9.4); G.add(bed); a.colliders.push(rect(14.6, -9.4, 1, 2.2));
    const lamp = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 2, 8), rail); lamp.position.set(13.8, 1, -10.6); G.add(lamp);
    const lh = new T.Mesh(new T.ConeGeometry(0.22, 0.25, 16, 1, true), new T.MeshStandardMaterial({ color: '#a46cff', side: T.DoubleSide })); lh.position.set(14.2, 2, -10.2); lh.rotation.z = 0.8; G.add(lh);
    // Mitte: Sitzbänke, Pflanzen, Brunnen-Säule mit Bildschirm
    const plant = await E.model('furn/potted_plant_02.glb', 1.8), sofa = await E.model('furn/sofa_02.glb', 2.4, { by: 'w' });
    for (const [x, z] of [[-15, 4], [15, 4], [-6, 8], [6, 8]]) { const p = plant.clone(); p.position.set(x, 0, z); G.add(p); }
    for (const [x, ry] of [[-10, 0], [10, 0]]) { const s2 = sofa.clone(); s2.position.set(x, 0, 4); s2.rotation.y = ry + Math.PI; G.add(s2); a.colliders.push(rect(x, 4, 2.6, 1.2)); }
    const scr = E.canvasTex(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff3d8b'); gr.addColorStop(1, '#7b3cff'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = E.font(86); c.fillText('RicoReWi Mall', w / 2, 170); c.font = E.font(44, 700); c.fillText('👕 Merch · 💇 Friseur · 🖋️ Tattoo', w / 2, 290); c.fillText('🐾 Pfötchen-Paradies', w / 2, 370); c.font = E.font(32, 600); c.fillText('Shirts und Hoodies mit den Logos aller Sender', w / 2, 450); }), sm = new T.Mesh(new T.PlaneGeometry(5, 2.5), new T.MeshBasicMaterial({ map: scr, toneMapped: false })); sm.position.set(0, 3.2, 11.85); sm.rotation.y = Math.PI; G.add(sm); a.screen = scr;
    { const wc = E.neonSign('🚻 WC', '#2fd3a0', null, 1.6, 0.5); wc.position.set(16.5, 2.6, 11.85); wc.rotation.y = Math.PI; G.add(wc); const dr = box(1.1, 2.2, 0.08, new T.MeshStandardMaterial({ color: '#d8dde6', roughness: 0.5 })); dr.position.set(16.5, 1.1, 11.9); G.add(dr); a.inter.push({ x: 16.5, z: 10.6, r: 1.6, kind: 'wc', label: '🚻 WC benutzen' }); }
    // Pfötchen-Paradies: Tierhandlung in der Mitte der Mall (Haustiere adoptieren)
    { const ctr = box(4.2, 1, 1.2, E.pbr('wood', 1, { rough: 0.5, color: '#c8a27a' })); ctr.position.set(0, 0.5, 6.2); G.add(ctr); a.colliders.push(rect(0, 6.2, 4.4, 1.4));
      const sg = E.neonSign('🐾 Pfötchen-Paradies', '#ffa94d', null, 4.4, 1.1); sg.position.set(0, 2.7, 6.2); G.add(sg);
      const kinds = Object.keys(RW.Pets.KINDS); a.petDisplay = [];
      kinds.forEach((k, i) => { const f = RW.Pets.make(k, i % 2); f.play(k === 'parrot' ? 'sit' : 'sit'); const x = -1.8 + i * 0.6; f.root.position.set(x, 1.0, 6.2); f.root.rotation.y = Math.PI; G.add(f.root); a.petDisplay.push(f); });
      a.updates.push(dt => a.petDisplay.forEach(f => f.update(dt)));
      a.inter.push({ x: 0, z: 4.9, r: 2.2, kind: 'petshop', label: '🐾 Haustier adoptieren' }); }
    a.staff = [{ id: 'merch', x: -9, z: -9.4, ry: 0, name: 'Lina', role: 'Merch Store', look: { body: 'w', skin: '#e8b88a', hair: { style: 'pony', color: '#3a2a1a' }, top: '#ff3d8b', topStyle: 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#f5f5ff', print: 'ricorewi' } },
      { id: 'salon', x: 0.2, z: -8.4, ry: 0.4, name: 'Kemal', role: 'Friseur', look: { body: 'm', skin: '#d39a6a', hair: { style: 'spiky', color: '#1d1612' }, beard: '#1d1612', top: '#22d3ee', topStyle: 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#1d1d22' } },
      { id: 'tattoo', x: 12.6, z: -8.4, ry: -0.3, name: 'Ink-Ivy', role: 'Tätowiererin', look: { body: 'w', skin: '#f3d2b3', hair: { style: 'bun', color: '#7b3cff' }, top: '#1d1d22', topStyle: 'tank', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#1d1d22', tattoos: [{ d: 'rose', p: 'ul' }, { d: 'tribal', p: 'ur' }, { d: 'skull', p: 'll' }, { d: 'star', p: 'lr' }] } }];
    a.mannequins = D.STATIONS.slice(0, 3).map((st, i) => ({ x: -16 + i * 1.4, z: -8.2, look: { body: i === 1 ? 'w' : 'm', skin: '#d8d8d8', hair: { style: 'bald', color: '#ccc' }, top: st.color, topStyle: i === 2 ? 'long' : 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#ffffff', print: st.slug } }));
    a.dancers = 0;
    return a;
  };

  // ---- Freibad: großes Becken zum Schwimmen, Kinderbecken, Sprungturm, Rutsche, Liegewiese, Pool-Bar mit YourTime-FM
  // Freibad liegt jetzt in der Stadt (Süden, zu Fuß erreichbar): Inhalt in lokalen Koordinaten, die Stadt verschiebt und dreht ihn (poolDistrict)
  function poolContent() {
    const a = newArea('pool', { station: 'yourtime-fm' });
    const G = a.group;
    // Becken: Kacheln aus der Zeichenfläche, Wasser mit bewegter Normalenkarte
    const tile = E.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8f6fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fc6e4'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 0) c.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); c.strokeStyle = '#c8e6f2'; c.lineWidth = 2; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } });
    tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(8, 4);
    const tileM = new T.MeshStandardMaterial({ map: tile, roughness: 0.25 });
    const deckM = E.pbr('paving', 1, { rough: 0.85, color: '#bdb5a8' });
    const pools = a.pools = [{ x0: -12, z0: -12, x1: 12, z1: 0, depth: 1.9, swim: true }, { x0: 16, z0: -10, x1: 24, z1: -2, depth: 0.45, swim: false }];
    // Deck um die Becken (aus Platten zusammengesetzt, damit die Becken offen bleiben)
    const deck = (x0, z0, x1, z1) => { const p = plane(x1 - x0, z1 - z0, deckM, [(x1 - x0) / 3, (z1 - z0) / 3]); p.rotation.x = -Math.PI / 2; p.position.set((x0 + x1) / 2, 0.01, (z0 + z1) / 2); G.add(p); };
    deck(-30, -20, 30, -12); deck(-30, 0, 30, 14); deck(-30, -12, -12, 0); deck(12, -12, 16, 0); deck(24, -12, 30, 0); deck(16, -12, 24, -10); deck(16, -2, 24, 0);
    const wn = E.tex('water_nor.jpg', 6);
    const waterM = new T.MeshStandardMaterial({ color: '#2fa8d8', roughness: 0.05, metalness: 0.1, normalMap: wn, transparent: true, opacity: 0.78, envMapIntensity: 1.6 });
    for (const pl of pools) {
      const w = pl.x1 - pl.x0, d = pl.z1 - pl.z0, cx = (pl.x0 + pl.x1) / 2, cz = (pl.z0 + pl.z1) / 2;
      const fl = plane(w, d, tileM); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, -pl.depth, cz); G.add(fl);
      for (const [x, z, len, ry] of [[cx, pl.z0, w, 0], [cx, pl.z1, w, Math.PI], [pl.x0, cz, d, Math.PI / 2], [pl.x1, cz, d, -Math.PI / 2]]) { const wl = plane(len, pl.depth, tileM); wl.position.set(x, -pl.depth / 2, z); wl.rotation.y = ry; G.add(wl); }
      const wa = plane(w, d, waterM); wa.rotation.x = -Math.PI / 2; wa.position.set(cx, -0.25, cz); G.add(wa);
      const rim = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
      for (const [x, z, bw, bd] of [[cx, pl.z0, w + 0.6, 0.3], [cx, pl.z1, w + 0.6, 0.3], [pl.x0, cz, 0.3, d], [pl.x1, cz, 0.3, d]]) { const r = box(bw, 0.12, bd, rim); r.position.set(x, 0.06, z); G.add(r); }
    }
    a.updates.push((dt, t) => { wn.offset.set(t * 0.02, t * 0.015); });
    // Bahnenleinen
    for (let i = 1; i < 4; i++) { const ln = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 24, 6), new T.MeshStandardMaterial({ color: i % 2 ? '#e0503a' : '#ffd45a' })); ln.rotation.z = Math.PI / 2; ln.position.set(0, -0.22, -12 + i * 3); G.add(ln); }
    // Sprungturm am Beckenende
    const st2 = new T.MeshStandardMaterial({ color: '#d8dde6', roughness: 0.5, metalness: 0.3 });
    const tower = box(1.6, 3, 1.6, st2); tower.position.set(-14, 1.5, -6); G.add(tower); a.colliders.push(rect(-14, -6, 1.8, 1.8));
    const board = box(2.8, 0.12, 0.6, new T.MeshStandardMaterial({ color: '#2fa8d8', roughness: 0.4 })); board.position.set(-12, 3.05, -6); G.add(board);
    const lad = box(0.6, 3, 0.1, rail2()); lad.position.set(-14.85, 1.5, -6); G.add(lad);
    a.inter.push({ x: -15.8, z: -6, r: 1.8, kind: 'dive', label: '🤸 Vom Sprungturm springen' });
    // Rutsche (gewundenes Rohr)
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, an = t * Math.PI * 1.6; pts.push(new T.Vector3(10 + Math.cos(an) * 3 * (1 - t * 0.2), 4.2 - t * 4.0, -14 + Math.sin(an) * 3)); }
    const slide = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, 0.55, 12, false), new T.MeshStandardMaterial({ color: '#ff3d8b', roughness: 0.3, side: T.DoubleSide, transparent: true, opacity: 0.92 })); slide.castShadow = E.q > 0; G.add(slide);
    const st3 = box(1.4, 4.2, 1.4, st2); st3.position.set(13, 2.1, -14); G.add(st3); a.colliders.push(rect(13, -14, 1.6, 1.6));
    // Liegewiese: Liegen mit Handtüchern, Sonnenschirme, Bäume
    const towelCols = D.STATIONS.map(x => x.color);
    a.loungers = [];
    for (let i = 0; i < 12; i++) {
      const x = -26 + (i % 6) * 4, z = i < 6 ? 6 : 10;
      const l = box(0.8, 0.3, 2, new T.MeshStandardMaterial({ color: '#f5f5ff', roughness: 0.6 })); l.position.set(x, 0.3, z); G.add(l);
      const tw = box(0.75, 0.04, 1.9, new T.MeshStandardMaterial({ color: towelCols[i % towelCols.length], roughness: 0.9 })); tw.position.set(x, 0.47, z); G.add(tw);
      a.colliders.push(rect(x, z, 0.9, 2.1)); a.loungers.push({ x, z });
      if (i % 2 === 0) { const p = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.4, 8), rail2()); p.position.set(x + 2, 1.2, z); G.add(p); const u = new T.Mesh(new T.ConeGeometry(1.5, 0.5, 16, 1, true), new T.MeshStandardMaterial({ color: towelCols[(i + 3) % towelCols.length], side: T.DoubleSide, roughness: 0.7 })); u.position.set(x + 2, 2.45, z); u.castShadow = E.q > 0; G.add(u); }
    }
    for (const [x, z] of [[-34, -24], [-34, 0], [-34, 20], [34, -24], [34, 0], [34, 20], [0, -26], [-18, -26], [18, -26]]) { const t = tree(6); t.position.set(x, 0, z); G.add(t); a.colliders.push(rect(x, z, 0.8, 0.8)); }
    // Pool-Bar mit Radio (YourTime-FM) und Bildschirm
    const bar = box(5, 1.1, 1.4, E.pbr('wood', 1, { rough: 0.5, color: '#9a7452' })); bar.position.set(20, 0.55, 12); G.add(bar); a.colliders.push(rect(20, 12, 5.2, 1.6));
    const roofB = new T.Mesh(new T.ConeGeometry(4, 1.6, 6), new T.MeshStandardMaterial({ color: '#d9b26a', roughness: 1 })); roofB.position.set(20, 3.6, 12.6); roofB.castShadow = E.q > 0; G.add(roofB);
    for (const [px, pz] of [[17.6, 13.4], [22.4, 13.4]]) { const p = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 3, 8), E.pbr('wood', 1, { color: '#7a5a42' })); p.position.set(px, 1.5, pz); G.add(p); }
    const bsign = E.neonSign('Pool-Bar · YourTime-FM', '#2fd3a0', 'yourtime-fm', 5, 1.25); bsign.position.set(20, 2.4, 11.25); bsign.rotation.y = Math.PI; G.add(bsign);
    a.inter.push({ x: 20, z: 10.6, r: 2, kind: 'cafe', label: '🍹 Erfrischung an der Pool-Bar' });
    // Bademeister-Hochsitz
    const ls = box(0.8, 2, 0.8, new T.MeshStandardMaterial({ color: '#e0503a', roughness: 0.5 })); ls.position.set(-4, 1, 2.6); G.add(ls); a.colliders.push(rect(-4, 2.6, 1, 1));
    // Zaun und Eingang mit Bus
    const fenceM = new T.MeshStandardMaterial({ color: '#2a2d38', metalness: 0.6, roughness: 0.4 });
    for (const [x, z, w, d] of [[0, -30, 76, 0.1], [-38, 0, 0.1, 60], [38, 0, 0.1, 60], [-21, 30, 34, 0.1], [21, 30, 34, 0.1]]) { const f = box(w, 1.4, d, fenceM); f.position.set(x, 0.7, z); f.material = fenceM; G.add(f); }
    const gate = E.neonSign('Freibad RicoReWi City', '#22d3ee', null, 6, 1.5); gate.position.set(0, 3.4, 30.1); G.add(gate);
    for (const gx of [-3.4, 3.4]) { const gp = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 4.2, 10), fenceM); gp.position.set(gx, 2.1, 30); G.add(gp); }
    // Wasser- und Bodenhöhe für Schwimmen und Spieler
    a.groundAt = (x, z) => { for (const pl of pools) if (x > pl.x0 + 0.2 && x < pl.x1 - 0.2 && z > pl.z0 + 0.2 && z < pl.z1 - 0.2) return pl.swim ? -1.3 : -pl.depth; return 0; };
    a.waterAt = (x, z) => pools.some(pl => pl.swim && x > pl.x0 + 0.2 && x < pl.x1 - 0.2 && z > pl.z0 + 0.2 && z < pl.z1 - 0.2);
    a.walk = [[-20, 4], [-10, 3], [0, 3], [10, 3], [20, 4], [27, -6], [20, -16], [0, -16], [-20, -16], [-27, -6]];
    a.edges = a.walk.map((_, i) => [(i + 1) % a.walk.length, (i + a.walk.length - 1) % a.walk.length]);
    return a;
  }
  /** Freibad als Stadtteil: lokale Lage (x, z) → Stadt (Mitte ox/oz, um 180° gedreht, Eingang zeigt zur Stadt) */
  async function poolDistrict(a, ox, oz) {
    const p = poolContent(), g = p.group; g.position.set(ox, 0, oz); g.rotation.y = Math.PI; a.group.add(g);
    const W = (x, z) => [ox - x, oz - z], L = (x, z) => [ox - x, oz - z];
    for (const c of p.colliders) { const [x0, z0] = W(c.x1, c.z1), [x1, z1] = W(c.x0, c.z0); a.colliders.push({ x0, z0, x1, z1 }); }
    for (const it of p.inter) { const [x, z] = W(it.x, it.z); a.inter.push(Object.assign({}, it, { x, z })); }
    a.loungers = p.loungers.map(l => { const [x, z] = W(l.x, l.z); return { x, z }; });
    a.updates.push(...p.updates);
    const gA = p.groundAt, wA = p.waterAt;
    a.groundAt = (x, z) => { if (Math.abs(x - ox) > 40 || Math.abs(z - oz) > 40) return 0; const [lx, lz] = L(x, z); return gA(lx, lz); };
    a.waterAt = (x, z) => { if (Math.abs(x - ox) > 40 || Math.abs(z - oz) > 40) return false; const [lx, lz] = L(x, z); return wA(lx, lz); };
    a.pool = { ox, oz, x0: ox - 38, z0: oz - 30, x1: ox + 38, z1: oz + 30, walk: p.walk.map(w => W(w[0], w[1])), swimX: [ox - 10.5, ox + 10.5], swimZ: oz + 6 };
    a.zones.push({ id: 'pool', name: 'Freibad', icon: '🏖️', hint: 'Pool-Bar mit YourTime-FM', station: 'yourtime-fm', x0: ox - 38, z0: oz - 30, x1: ox + 38, z1: oz + 30 });
  }
  E.poolSpot = () => ({ x: 0, z: 70, ry: 0 });
  E.festSpot = () => ({ x: -84, z: 1.5, ry: -Math.PI / 2 });
  E.parkSpot = () => ({ x: 11, z: -66, ry: Math.PI });
  E.beachSpot = () => ({ x: 92, z: 0, ry: Math.PI / 2 });
  function rail2() { return new T.MeshStandardMaterial({ color: '#c0c6d8', metalness: 0.9, roughness: 0.25 }); }

  // ---- AnMaCha-Podcast-Studio – Look wie im Spiel „AnMaCha – Der Podcast“: dunkle Akustikplatten mit orangen Akzenten,
  // LED-Wand mit AnMaCha-Logo und Equalizer, langer Moderationstisch mit Logo-Front, Mikroarme mit Popschutz, Mischpult, Laptop „AnMaCha24 LIVE“
  const amLogo = (w, h, bg) => E.canvasTex(w, h, (g, W2, H2) => {
    if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W2, H2, H2 * 0.18) : g.rect(0, 0, W2, H2); g.fill(); }
    const r = H2 * 0.32, cx = H2 * 0.5, cy = H2 * 0.5;
    g.fillStyle = '#ff8a1e'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - r * 0.32, cy - r * 0.48); g.lineTo(cx + r * 0.52, cy); g.lineTo(cx - r * 0.32, cy + r * 0.48); g.closePath(); g.fill();
    g.font = E.font(Math.round(H2 * 0.42), 700); g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = '#fff'; g.fillText('AnMa', H2 * 0.95, cy + H2 * 0.02); const mw = g.measureText('AnMa').width; g.fillStyle = '#ff8a1e'; g.fillText('Cha', H2 * 0.95 + mw, cy + H2 * 0.02);
  });
  const signPlane = (G, tex, w, h, x, y, z, ry, back) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = ry || 0; G.add(m);
    if (back) { const b = new T.Mesh(new T.PlaneGeometry(w * 1.04, h * 1.08), new T.MeshStandardMaterial({ color: '#0b0b10', roughness: 0.4 })); b.position.copy(m.position); b.rotation.y = m.rotation.y; b.translateZ(-0.03); G.add(b); }
    return m;
  };
  function studioMic(G, x, y, z, ry) {
    const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: '#1a1b22', roughness: 0.35, metalness: 0.6 }), mesh = new T.MeshStandardMaterial({ color: '#2c2e38', roughness: 0.4, metalness: 0.8 });
    const cyl = (r1, r2, h, m, px, py, pz) => { const c = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 16), m); c.position.set(px, py, pz); c.castShadow = true; g.add(c); return c; };
    cyl(0.05, 0.05, 0.04, dark, 0, 0, 0);
    cyl(0.012, 0.012, 0.42, dark, 0, 0.2, 0).rotation.z = 0.25;
    cyl(0.012, 0.012, 0.42, dark, -0.12, 0.42, 0.14).rotation.x = 1.1;
    cyl(0.045, 0.04, 0.2, mesh, -0.12, 0.52, 0.34).rotation.x = 1.35;
    cyl(0.048, 0.048, 0.02, new T.MeshStandardMaterial({ color: '#ff8a1e', roughness: 0.4, emissive: '#401800' }), -0.12, 0.535, 0.29).rotation.x = 1.35;
    const pop = new T.Mesh(new T.CircleGeometry(0.08, 24), new T.MeshStandardMaterial({ color: '#111', transparent: true, opacity: 0.55, side: T.DoubleSide })); pop.position.set(-0.12, 0.56, 0.47); g.add(pop);
    g.position.set(x, y, z); g.rotation.y = ry || 0; G.add(g); return g;
  }
  E.buildStudio = async function () {
    const W = 18, Dp = 16, H = 6, BZ = -7.9;
    const floor = new T.MeshStandardMaterial({ roughness: 0.55, metalness: 0.1, map: E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,220,180'},${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); } for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y, w, 2); for (let x = (y / 32 % 2) * 64; x < w; x += 128) g.fillRect(x, y, 2, 32); } }) });
    floor.map.wrapS = floor.map.wrapT = T.RepeatWrapping;
    const a = interior('studio', W, Dp, H, { floor, floorRep: [5, 4], wall: new T.MeshStandardMaterial({ color: '#1b1c24', roughness: 0.85 }), ceil: '#121318', hemiI: 0.3, hemiS: '#ffe6d0', hemiG: '#201a30', station: 'anmacha24' });
    const G = a.group; a.fog = [20, 60]; a.bg = '#0c0d14';
    // Akustikplatten (wie im Podcast-Spiel): grau mit vereinzelt orangen Platten, an Rück- und Seitenwänden
    const pA = new T.MeshStandardMaterial({ color: '#191a22', roughness: 0.95, envMapIntensity: 0.2 }), pB = new T.MeshStandardMaterial({ color: '#c85f0c', roughness: 0.9, emissive: '#200a00', envMapIntensity: 0.2 });
    const tiles = [[], []], pg = new T.BoxGeometry(1.05, 1.05, 0.12);
    for (let x = -W / 2 + 1; x <= W / 2 - 1; x += 1.2) for (let y = 0.9; y < H - 0.3; y += 1.2) { if (Math.abs(x) < 3.6 && y > 1.4 && y < 4.9) continue; tiles[(Math.round(x + y * 3) % 5 === 0) ? 1 : 0].push([x, y, BZ, 0]); }
    for (let z = BZ + 1; z <= Dp / 2 - 1; z += 1.2) for (let y = 0.9; y < H - 0.3; y += 1.2) { if (z > 3.5 && y < 3) continue; tiles[(Math.round(z * 2 + y) % 7 === 0) ? 1 : 0].push([-W / 2 + 0.1, y, z, Math.PI / 2]); tiles[0].push([W / 2 - 0.1, y, z, Math.PI / 2]); }
    const dm = new T.Object3D();
    tiles.forEach((list, k) => { const im = new T.InstancedMesh(pg, k ? pB : pA, list.length); list.forEach((p, i) => { dm.position.set(p[0], p[1], p[2]); dm.rotation.set(0, p[3], 0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }); im.receiveShadow = true; G.add(im); });
    // LED-Wand hinter dem Tisch: Logo, „ON AIR“ und Equalizer
    const led = E.canvasTex(1024, 512, () => {}), ledM = new T.Mesh(new T.PlaneGeometry(6.6, 3.3), new T.MeshBasicMaterial({ map: led, toneMapped: false })); ledM.position.set(0, 3.15, BZ + 0.24); G.add(ledM);
    const ledB = box(6.9, 3.6, 0.15, new T.MeshStandardMaterial({ color: '#0b0b10', roughness: 0.3, metalness: 0.5 })); ledB.position.set(0, 3.15, BZ + 0.14); G.add(ledB);
    let hype = 55, ledT = 0;
    const drawLed = t => {
      const g = led.image.getContext('2d'), w = 1024, h = 512, hue = 20 + (100 - hype) * 1.8;
      const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, 'hsl(' + hue + ',90%,' + (12 + hype * 0.12) + '%)'); grd.addColorStop(1, '#07070c'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) { const v = (0.2 + 0.8 * Math.abs(Math.sin(t * (2 + (i % 7)) + i))) * (0.3 + hype / 140); g.fillStyle = 'hsla(' + (hue + i * 2) + ',95%,60%,.55)'; g.fillRect(i * 21.3 + 2, h - v * h * 0.55, 17, v * h * 0.55); }
      const r = 70; g.fillStyle = '#ff8a1e'; g.beginPath(); g.arc(150, 150, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 116); g.lineTo(190, 150); g.lineTo(128, 184); g.fill();
      g.font = E.font(110, 700); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('AnMa', 250, 155); g.fillStyle = '#ff8a1e'; g.fillText('Cha', 250 + g.measureText('AnMa').width, 155);
      g.font = E.font(54, 700); g.fillStyle = Math.sin(t * 4) > -0.2 ? '#ff4040' : '#802020'; g.fillText('● ON AIR', 255, 250);
      g.font = E.font(38, 600); g.fillStyle = '#ffe2c0'; g.fillText('„Seid Ihr bereit, angemacht zu werden?“', 60, 330);
      led.needsUpdate = true;
    };
    drawLed(0);
    // Moderationstisch (wie im Spiel): dunkle Platte, Front mit AnMaCha-Logo, orange Leuchtkante
    const desk = new T.Group(); desk.position.set(0, 0, -4.4); G.add(desk);
    const dTop = box(4.2, 0.08, 1.2, new T.MeshStandardMaterial({ color: '#16171c', roughness: 0.35, metalness: 0.3 })); dTop.position.y = 1.06; dTop.castShadow = dTop.receiveShadow = true; desk.add(dTop);
    const dFront = box(4.1, 1.0, 0.06, new T.MeshStandardMaterial({ color: '#111218', roughness: 0.4 })); dFront.position.set(0, 0.53, 0.55); desk.add(dFront);
    signPlane(desk, amLogo(1024, 256, '#111218'), 2.6, 0.65, 0, 0.6, 0.59);
    const edge = box(4.1, 0.05, 0.05, new T.MeshBasicMaterial({ color: '#ff8a1e', toneMapped: false })); edge.position.set(0, 1.02, 0.6); desk.add(edge);
    studioMic(desk, -0.95, 1.1, -0.15, Math.PI + 0.2); studioMic(desk, 0.95, 1.1, -0.15, Math.PI - 0.2);
    // Mischpult mit Fadern und VU-Metern
    const mix = new T.Group(); mix.position.set(0, 1.14, 0.1); mix.rotation.x = -0.25; desk.add(mix);
    mix.add(box(0.9, 0.08, 0.5, new T.MeshStandardMaterial({ color: '#22242c', metalness: 0.6, roughness: 0.4 })));
    for (let i = 0; i < 8; i++) { const f = box(0.03, 0.05, 0.12, i % 3 ? new T.MeshStandardMaterial({ color: '#dddddd' }) : new T.MeshStandardMaterial({ color: '#ff8a1e', emissive: '#803000' })); f.position.set(-0.36 + i * 0.1, 0.05, 0.05 + (i * 37 % 5) * 0.02); mix.add(f); const k = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.03, 12), new T.MeshStandardMaterial({ color: '#111' })); k.position.set(-0.36 + i * 0.1, 0.05, -0.12); mix.add(k); }
    const vu = [0, 1].map(i => { const v = box(0.04, 0.2, 0.01, new T.MeshBasicMaterial({ color: '#40ff80', toneMapped: false })); v.position.set(0.38 + i * 0.06, 1.25, 0.32); desk.add(v); return v; });
    // Laptop „AnMaCha24 LIVE“
    const lap = new T.Group(); lap.position.set(1.65, 1.1, 0.1); lap.rotation.y = -0.4; desk.add(lap);
    const alu = new T.MeshStandardMaterial({ color: '#b0b4bc', metalness: 0.8, roughness: 0.3 });
    lap.add(box(0.5, 0.02, 0.34, alu)); const scr = box(0.5, 0.32, 0.015, alu); scr.position.set(0, 0.16, -0.17); scr.rotation.x = -0.25; lap.add(scr);
    const sp = new T.Mesh(new T.PlaneGeometry(0.46, 0.28), new T.MeshBasicMaterial({ toneMapped: false, map: E.canvasTex(512, 312, (g, w, h) => { g.fillStyle = '#111218'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff8a1e'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = E.font(90, 700); g.fillText('AnMaCha24', w / 2, 140); g.fillStyle = '#ff8a1e'; g.fillText('LIVE', w / 2, 240); }) }));
    sp.position.set(0, 0.16, -0.16); sp.rotation.x = -0.25; lap.add(sp);
    [-1.5, 1.4].forEach(x => { const hp = new T.Mesh(new T.TorusGeometry(0.1, 0.018, 8, 20, Math.PI), new T.MeshStandardMaterial({ color: '#111', roughness: 0.4 })); hp.position.set(x, 1.12, 0.25); hp.rotation.x = -Math.PI / 2; desk.add(hp); });
    a.colliders.push(rect(0, -4.4, 4.4, 1.4));
    // Schilder: AnMaCha-Logo und „Wir ♥ Medien“
    signPlane(G, amLogo(1024, 320, null), 2.6, 0.8, -5.8, 4.7, BZ + 0.12);
    signPlane(G, E.canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#14161f'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = E.font(70, 700); g.fillText('Wir ♥ Medien', w / 2, h / 2 + 4); }), 2.2, 0.55, 5.6, 4.7, BZ + 0.12);
    const onAir = E.neonSign('ON AIR', '#ff2222', null, 2.4, 0.6); onAir.position.set(0, 5.35, BZ + 0.12); G.add(onAir);
    // Ringlichter auf Stativen
    for (const sx of [-3.4, 3.4]) {
      const rg = new T.Group(); rg.position.set(sx, 0, -2.6); rg.rotation.y = sx < 0 ? -0.5 : 0.5; G.add(rg);
      const pole = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1.9, 8), new T.MeshStandardMaterial({ color: '#1a1b22', metalness: 0.6 })); pole.position.y = 0.95; rg.add(pole);
      for (let i = 0; i < 3; i++) { const leg = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.5, 6), pole.material); const an = i / 3 * Math.PI * 2; leg.position.set(Math.cos(an) * 0.2, 0.1, Math.sin(an) * 0.2); leg.rotation.set(Math.sin(an) * 1.1, 0, -Math.cos(an) * 1.1); rg.add(leg); }
      const ring = new T.Mesh(new T.TorusGeometry(0.32, 0.035, 12, 48), new T.MeshBasicMaterial({ color: '#fff6ea', toneMapped: false })); ring.position.y = 2.15; rg.add(ring);
      const rl = new T.PointLight('#fff2e0', 0.3, 4, 2); rl.position.set(0, 2.15, 0.3); rg.add(rl);
    }
    // Licht wie im Spiel: warmes Key-Light, orange und blaue Rim-Lights
    const key = new T.SpotLight('#ffe2c0', 1.6, 22, 0.6, 0.5); key.position.set(0, 5.5, 0); key.target.position.set(0, 1.2, -4.8); G.add(key, key.target);
    const rimA = new T.PointLight('#ff8a1e', 2.2, 10); rimA.position.set(-3, 3, -6.6); G.add(rimA);
    const rimB = new T.PointLight('#3d7dff', 1.8, 10); rimB.position.set(3, 3, -6.6); G.add(rimB);
    a.updates.push((dt, t) => {
      ledT -= dt; if (ledT <= 0) { ledT = 0.12; hype = 55 + Math.sin(t * 0.2) * 25; drawLed(t); }
      vu.forEach((v, i) => { v.scale.y = 0.3 + Math.abs(Math.sin(t * (7 + i * 2.3))) * 0.7; });
      onAir.material.color.setScalar(Math.sin(t * 2.2) > -0.3 ? 1 : 0.35);
    });
    // Lounge: Sofa, Pflanzen, Lampe
    const sofa = await E.model('furn/sofa_02.glb', 2.6, { by: 'w' }); sofa.position.set(6.8, 0, 2.5); sofa.rotation.y = -Math.PI / 2; G.add(sofa); a.colliders.push(rect(6.8, 2.5, 1.6, 2.8));
    const plant = await E.model('furn/potted_plant_01.glb', 1.4); for (const [x, z] of [[8, -7], [-8, 7], [-8, -7]]) { const p = plant.clone(); p.position.set(x, 0, z); G.add(p); }
    // Konsole: Podcast-Spiel starten
    const con = box(1.2, 1.1, 0.6, new T.MeshStandardMaterial({ color: '#16171c', metalness: 0.6, roughness: 0.3 })); con.position.set(5.5, 0.55, -6); G.add(con); a.colliders.push(rect(5.5, -6, 1.3, 0.8));
    const cEdge = box(1.22, 0.04, 0.62, new T.MeshBasicMaterial({ color: '#ff8a1e', toneMapped: false })); cEdge.position.set(5.5, 1.1, -6); G.add(cEdge);
    const cs = E.canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#ff8a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = E.font(34); g.textAlign = 'center'; g.fillText('🎙️ Regie', w / 2, 84); g.fillText('REC', w / 2, 130); });
    const csm = new T.Mesh(new T.PlaneGeometry(1, 0.75), new T.MeshBasicMaterial({ map: cs, toneMapped: false })); csm.position.set(5.5, 1.35, -5.7); csm.rotation.x = -0.35; G.add(csm);
    a.inter.push({ x: 5.5, z: -5, r: 1.6, label: '🎙️ Regiepult: Podcast', kind: 'podDesk' });
    a.hosts = [{ id: 'marco', x: -0.95, z: -5.5, ry: 0 }, { id: 'andrew', x: 0.95, z: -5.5, ry: 0 }];
    return a;
  };
  function foamTex() {
    const t = E.canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const gr = g.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64); const flip = (x + y) % 2; gr.addColorStop(0, flip ? '#4a4f66' : '#2c3044'); gr.addColorStop(1, flip ? '#2c3044' : '#4a4f66'); g.fillStyle = gr; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  // ---- Spielhalle
  E.buildArcade = async function () {
    const W = 26, Dp = 20, H = 5.5;
    const carpet = new T.MeshStandardMaterial({ map: E.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#120a24'; g.fillRect(0, 0, w, h); const cols = ['#ff3d8b', '#22d3ee', '#ffd45a', '#6cff8a']; for (let i = 0; i < 70; i++) { g.strokeStyle = cols[i % 4]; g.lineWidth = 3; g.beginPath(); const x = (i * 97) % w, y = (i * 61) % h; if (i % 3 === 0) g.arc(x, y, 10 + i % 14, 0, 7); else if (i % 3 === 1) { g.moveTo(x, y); g.lineTo(x + 26, y + 10); g.lineTo(x + 6, y + 30); } else g.strokeRect(x, y, 18, 18); g.stroke(); } }), roughness: 1 });
    carpet.map.wrapS = carpet.map.wrapT = T.RepeatWrapping;
    const a = interior('arcade', W, Dp, H, { floor: carpet, floorRep: [5, 4], wall: new T.MeshStandardMaterial({ color: '#141026', roughness: 0.9 }), hemiI: 0.45, spawn: { x: 0, z: 2.4, ry: Math.PI } });
    const G = a.group; a.fog = [20, 60]; a.bg = '#07050f';
    // Neonleisten an der Decke
    const neon = ['#ff3d8b', '#22d3ee', '#ffd45a'];
    for (let i = 0; i < 3; i++) { const n = box(22, 0.08, 0.12, new T.MeshBasicMaterial({ color: neon[i], toneMapped: false })); n.position.set(0, H - 0.15, -6 + i * 6); G.add(n); const pl = new T.PointLight(neon[i], 0.9, 16, 2); pl.position.set(0, H - 0.8, -6 + i * 6); G.add(pl); }
    const sign = E.neonSign('easygames Spielhalle', '#22d3ee', null, 10, 2.5); sign.position.set(0, 3.6, -9.94); G.add(sign);
    // Automaten
    const bodyM = new T.MeshStandardMaterial({ color: '#191b26', metalness: 0.5, roughness: 0.35 });
    D.ARCADE.forEach((g, i) => {
      const row = i < 6 ? 0 : 1, k = i % 6, x = -9.5 + k * 3.8, z = row ? 4.2 : -4.2, ry = row ? Math.PI : 0;
      const cab = new T.Group(); cab.position.set(x, 0, z); cab.rotation.y = ry; G.add(cab);
      const body = box(1.3, 2.1, 1.0, bodyM); body.position.y = 1.05; cab.add(body);
      const side = new T.MeshBasicMaterial({ color: g.color, toneMapped: false });
      for (const sx of [-0.66, 0.66]) { const s = box(0.03, 2.1, 1.0, side); s.position.set(sx, 1.05, 0); cab.add(s); }
      const panel = box(1.3, 0.12, 0.5, new T.MeshStandardMaterial({ color: '#2a2c38', roughness: 0.4 })); panel.position.set(0, 1.0, 0.65); panel.rotation.x = 0.25; cab.add(panel);
      for (let b = 0; b < 4; b++) { const btn = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.04, 12), new T.MeshBasicMaterial({ color: neon[b % 3], toneMapped: false })); btn.position.set(-0.3 + b * 0.2, 1.08, 0.7); cab.add(btn); }
      const scr = E.canvasTex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, g.color); gr.addColorStop(1, '#120a24'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = E.font(30); c.textAlign = 'center'; c.fillText(g.title, w / 2, h / 2, w - 20); });
      const screen = new T.Mesh(new T.PlaneGeometry(1.05, 0.85), new T.MeshBasicMaterial({ map: scr, toneMapped: false })); screen.position.set(0, 1.65, 0.51); screen.rotation.x = -0.12; cab.add(screen);
      const img = new Image(); img.onload = () => { const c = scr.userData.g; c.drawImage(img, 0, 0, 256, 256); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 200, 256, 56); c.fillStyle = '#fff'; c.font = E.font(26); c.textAlign = 'center'; c.fillText(g.title, 128, 238, 240); scr.needsUpdate = true; };
      const srcs = RW.gameCards ? RW.gameCards(g) : []; img.onerror = () => { if (srcs.length) img.src = srcs.shift(); }; if (srcs.length) img.src = srcs.shift();
      const marq = E.canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#05060c'; c.fillRect(0, 0, w, h); c.fillStyle = g.color; c.shadowColor = g.color; c.shadowBlur = 12; c.font = E.font(32); c.textAlign = 'center'; c.fillText(g.title, w / 2, 44, w - 16); });
      const mq = new T.Mesh(new T.PlaneGeometry(1.25, 0.3), new T.MeshBasicMaterial({ map: marq, toneMapped: false })); mq.position.set(0, 2.25, 0.4); cab.add(mq);
      const top = box(1.3, 0.35, 0.8, bodyM); top.position.set(0, 2.25, 0); cab.add(top);
      a.colliders.push(rect(x, z, 1.4, 1.2));
      a.inter.push({ x, z: z + (row ? -1.3 : 1.3), r: 1.25, label: g.title + ' spielen', kind: 'game', game: g });
    });
    return a;
  };

})(typeof window !== 'undefined' ? window : globalThis);
