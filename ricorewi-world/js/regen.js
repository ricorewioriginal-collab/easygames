/* RicoReWi World – Regenwetter wie im Film: nasse, spiegelnde Straßen, grauer Himmel, Regenschirme, gedeckte Farben – und Gespräche, die man im
 *  Vorbeigehen als Untertitel mithört. Spiegelbild: Die Umgebung wird Seite für Seite (je Bild höchstens eine) in einen kleinen Würfel
 *  gezeichnet; Straßen und Gehwege lesen daraus, Pfützen scharf, nasser Asphalt weich. Kein zweites Zeichnen der ganzen Szene je Bild. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, hyp = Math.hypot, pick = l => l[Math.random() * l.length | 0]; let C, T, E, G, A = null, k = 0, ziel = 0, gesetzt = -1;
  const U = { uNass: { value: 0 }, uUmg: { value: null }, uMitte: { value: null }, uZeit: { value: 0 }, uDa: { value: 0 } };
  // ---------------------------------------------------------------- nasse Oberflächen
  function nass(s) {
    s.uniforms.uNass = U.uNass; s.uniforms.uUmg = U.uUmg; s.uniforms.uMitte = U.uMitte; s.uniforms.uZeit = U.uZeit; s.uniforms.uDa = U.uDa; s.uniforms.uDet = RW.Next.U.uDet; s.uniforms.uTagD = RW.Next.U.uTag;
    s.vertexShader = 'varying vec3 vWelt;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vec4 wQ = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\n wQ = instanceMatrix * wQ;\n#endif\n vWelt = ( modelMatrix * wQ ).xyz;');
    s.fragmentShader = `varying vec3 vWelt; uniform sampler2D uDet; uniform float uTagD, uNass, uZeit, uDa; uniform samplerCube uUmg; uniform vec3 uMitte; float gNass, gPf;
      float rH( vec2 p ){ return fract( sin( dot( p, vec2( 41.3, 289.1 ) ) ) * 9137.13 ); }
      float rN( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( rH( i ), rH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( rH( i + vec2( 0.0, 1.0 ) ), rH( i + 1.0 ), f.x ), f.y ); }
    ` + s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      ` + (E.handy || !E.q ? RW.Next.BODEN.replace('vWelt.xz * 0.041 ).rgb, d2 = texture2D( uDet, vWelt.xz * 0.173 + 0.31 ).rgb', 'vWelt.xz * 0.11 ).rgb, d2 = d1') : RW.Next.BODEN) + `
      gNass = 0.0; gPf = 0.0; if ( uNass > 0.01 ) { float oben = inverseTransformDirection( normalize( vNormal ), viewMatrix ).y;
        gNass = smoothstep( 0.8, 0.97, oben ) * ( 1.0 - smoothstep( 0.3, 0.55, abs( vWelt.y ) ) ) * uNass; if ( gNass > 0.01 ) gPf = smoothstep( 0.56, 0.68, rN( vWelt.xz * 0.17 ) * 0.72 + rN( vWelt.xz * 0.71 ) * 0.28 ) * gNass;
        diffuseColor.rgb *= 1.0 - 0.14 * uNass - 0.36 * gNass - 0.12 * gPf; roughnessFactor = mix( roughnessFactor, mix( 0.66, 0.56, gPf ), gNass ); }`)
      .replace('#include <fog_fragment>', `if ( gNass > 0.01 && uDa > 0.01 ) { vec3 bl = normalize( vWelt - cameraPosition ); vec2 wl = vec2( rN( vWelt.xz * 5.0 + uZeit * 1.7 ), rN( vWelt.zx * 5.0 - uZeit * 1.5 ) ) - 0.5;
        vec3 rf = reflect( bl, normalize( vec3( wl.x * mix( 0.07, 0.014, gPf ), 1.0, wl.y * mix( 0.07, 0.014, gPf ) ) ) );
        vec2 q = vWelt.xz - uMitte.xz; float a = max( dot( rf.xz, rf.xz ), 0.0004 ), b = dot( q, rf.xz ), c = dot( q, q ) - 324.0, t = ( -b + sqrt( max( b * b - a * c, 0.0 ) ) ) / a;
        vec3 z = vec3( q.x + rf.x * t, vWelt.y + rf.y * t - uMitte.y, q.y + rf.z * t );
        vec3 sp = gPf > 0.5 ? textureCube( uUmg, z, 0.6 ).rgb : ( textureCube( uUmg, z, 2.0 ).rgb + textureCube( uUmg, z * vec3( 1.0, 1.7, 1.0 ), 2.4 ).rgb + textureCube( uUmg, z * vec3( 1.0, 0.55, 1.0 ), 2.4 ).rgb ) / 3.0;
        float heil = sp.r + sp.g + sp.b; if ( ! ( heil >= 0.0 && heil < 1e4 ) ) sp = gl_FragColor.rgb;
        float fr = 0.07 + 0.90 * pow( clamp( 1.0 + bl.y, 0.0, 1.0 ), 3.2 ); gl_FragColor.rgb = mix( gl_FragColor.rgb, sp, clamp( fr * mix( 0.6, 1.0, gPf ), 0.0, 0.84 ) * gNass * uDa ); }
      #include <fog_fragment>`);
  }
  function boeden() {   // nur Materialien, die auf flachen, bodennahen Flächen liegen
    const M = new Set(), nein = m => !m || !m.isMeshStandardMaterial || m.transparent || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || m.metalness > .6;
    A.group.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const e = o.matrixWorld.elements, b = g.boundingBox; if (!b) return; let lo = 1e9, sx = 0; for (let i = 0; i < 8; i++) { const x = i & 1 ? b.max.x : b.min.x, y = i & 2 ? b.max.y : b.min.y, z = i & 4 ? b.max.z : b.min.z, wy = e[1] * x + e[5] * y + e[9] * z + e[13]; lo = Math.min(lo, wy); } sx = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z); if (lo > .3 || lo < -.6 || sx < 5) return; for (const m of [].concat(o.material)) if (!nein(m)) M.add(m); });
    M.forEach(m => { const gras = m.map && m.map.image && /grass|sand/.test(m.map.image.src || ''); if (gras) return; if (m.userData.wet) m.defines = Object.assign({}, m.defines, { ASPHALT: 1 }); m.onBeforeCompile = nass; m.needsUpdate = true; m.userData.nass = 1; }); return M.size;
  }
  // ---------------------------------------------------------------- Spiegelbild der Umgebung
  const EBENE = 5; let wk = null, wr = null, seite = 0, letzt = 0, ox = 1e9, oz = 1e9, laeuft = 0;
  function spiegel() {
    const n = E.handy ? 128 : 256, fx = E.fxReady() && !E.fxOff; wr = new T.WebGLCubeRenderTarget(n, { type: fx ? T.HalfFloatType : T.UnsignedByteType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, encoding: fx ? T.LinearEncoding : T.sRGBEncoding });
    wk = new T.CubeCamera(.6, E.handy ? 75 : 130, wr); wk.children.forEach(c => { c.layers = new T.Layers(); c.layers.set(EBENE); }); U.uUmg.value = wr.texture; U.uMitte.value = new T.Vector3();
  }
  /** Lichter, Himmel, Palmen und Häuser gehören ins Spiegelbild, Figuren nicht (zu teuer) */
  function ebenen() { const s = E.scene0 || E.scene; s.traverse(o => { if (o.isLight || o.isInstancedMesh || o.userData && o.userData.u) o.layers.enable(EBENE); }); }
  function spiegelTick() {
    const p = G.player.pos, t = performance.now(), weg = hyp(p.x - ox, p.z - oz); if (!laeuft) { if (weg < 5 && t - letzt < 9000) return; laeuft = 1; seite = 0; ox = p.x; oz = p.z; wk.position.set(p.x, 2.2 + Math.max(0, G.player.y), p.z); wk.updateMatrixWorld(true); }
    if (G.fr2 = (G.fr2 | 0) + 1, G.fr2 % (E.handy ? 4 : 2)) return;
    const r = E.renderer, i = seite === 3 ? 4 : seite, tx = wr.texture; if (i > 5) return; const f = E.scene.fog, su = r.shadowMap.needsUpdate, ex = r.toneMappingExposure; r.shadowMap.needsUpdate = false; if (E.belichtung) r.toneMappingExposure = E.belichtung();
    U.uDa.value0 = U.uDa.value; const da = U.uDa.value; U.uDa.value = 0; tx.generateMipmaps = i === 5; r.setRenderTarget(wr, i); r.render(E.scene, wk.children[i]); r.setRenderTarget(null); U.uDa.value = da; r.shadowMap.needsUpdate = su; r.toneMappingExposure = ex; void f;
    seite = i + 1; if (seite > 5) { laeuft = 0; letzt = t; U.uMitte.value.copy(wk.position); if (!U.uDa.value) U.uDa.value = .01; }
  }
  // ---------------------------------------------------------------- Regen: Fäden und Aufschläge, komplett auf der Grafikkarte
  let faeden = null, ringe = null;
  function regen() {
    const n = E.q === 0 ? 500 : E.handy ? 900 : 1800, p = new Float32Array(n * 6), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 26 - 13, y = Math.random() * 14, z = Math.random() * 26 - 13; for (let j = 0; j < 2; j++) { p.set([x, y, z], i * 6 + j * 3); s[i * 2 + j] = j; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(s, 1)); const u = { t: U.uZeit, k: U.uNass, m: { value: new T.Vector3() }, f: { value: new T.Color('#cfd8e6') } };
    faeden = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'attribute float e; uniform float t; uniform vec3 m; varying float a; void main(){ vec3 q = position; float v = 13.0 + fract( position.x * 7.3 ) * 5.0; q.y = mod( position.y - t * v, 14.0 ) - 1.5; q.xz = mod( position.xz - m.xz + 13.0, 26.0 ) - 13.0 + m.xz; q.y += m.y; q += e * vec3( 0.03, 0.42, 0.02 ); vec4 w = viewMatrix * vec4( q, 1.0 ); a = ( 1.0 - e * 0.8 ) * smoothstep( 0.6, 2.2, -w.z ) * ( 1.0 - smoothstep( 9.0, 15.0, -w.z ) ); gl_Position = projectionMatrix * w; }', fragmentShader: 'uniform vec3 f; uniform float k; varying float a; void main(){ gl_FragColor = vec4( f, a * 0.34 * k ); }' }));
    const nr = E.handy ? 160 : 320, gp = new T.PlaneGeometry(1, 1); gp.rotateX(-Math.PI / 2); const ig = new T.InstancedBufferGeometry(); ig.index = gp.index; ig.setAttribute('position', gp.attributes.position); ig.setAttribute('uv', gp.attributes.uv); const o = new Float32Array(nr * 3); for (let i = 0; i < nr; i++) o.set([Math.random() * 20, Math.random() * 20, Math.random()], i * 3); ig.setAttribute('o', new T.InstancedBufferAttribute(o, 3)); ig.instanceCount = nr;
    ringe = new T.Mesh(ig, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'attribute vec3 o; uniform float t; uniform vec3 m; varying vec2 vU; varying float l; void main(){ float q = t * 1.6 + o.z * 9.0, n = floor( q ); l = fract( q ); vec2 h = fract( sin( vec2( n * 12.9 + o.x, n * 78.2 + o.y ) ) * 4375.5 ) * 20.0; vec2 c = mod( h + o.xy - m.xz + 10.0, 20.0 ) - 10.0 + m.xz; vU = uv - 0.5; vec3 w = position * ( 0.05 + l * 0.22 ) + vec3( c.x, 0.07, c.y ); gl_Position = projectionMatrix * viewMatrix * vec4( w, 1.0 ); }', fragmentShader: 'uniform float k; varying vec2 vU; varying float l; void main(){ float d = length( vU ) * 2.0; float a = smoothstep( 0.62, 0.85, d ) * ( 1.0 - smoothstep( 0.85, 1.0, d ) ); gl_FragColor = vec4( vec3( 0.85, 0.9, 1.0 ), a * ( 1.0 - l ) * 0.5 * k ); }' }));
    for (const q of [faeden, ringe]) { q.frustumCulled = false; q.visible = false; q.userData.keep = 1; q.renderOrder = 20; A.group.add(q); } faeden.userData.m = u.m;
  }
  // ---------------------------------------------------------------- Schirme über den Passanten
  let dach = null, stock = null; const NS = 46, FARBE = ['#1b1c22', '#e9ebef', '#23252d', '#dfe3ea', '#2b3350', '#1f2026', '#c9ced8', '#ff5fa2', '#22303a', '#f2f3f6', '#7a1f38', '#2f8f86'], mz = null;
  function schirme() {
    const g = new T.SphereGeometry(.64, 16, 5, 0, 6.2832, 0, 1.12); g.scale(1, .8, 1); g.translate(0, -.3, 0); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = hyp(p.getX(i), p.getZ(i)), a = Math.atan2(p.getZ(i), p.getX(i)); if (r > .3) p.setY(i, p.getY(i) - Math.abs(Math.sin(a * 4)) * -.03 * r); } g.computeVertexNormals(); }
    dach = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .38, side: T.DoubleSide }), NS); const s = new T.CylinderGeometry(.012, .012, .95, 5); s.translate(0, -.42, 0); stock = new T.InstancedMesh(s, new T.MeshStandardMaterial({ color: '#8d929c', roughness: .3, metalness: .5 }), NS);
    for (const q of [dach, stock]) { q.frustumCulled = false; q.count = 0; q.castShadow = q === dach && E.q > 1; q.userData.keep = 1; A.group.add(q); } const c = new T.Color(); for (let i = 0; i < NS; i++) dach.setColorAt(i, c.set(FARBE[i % FARBE.length]).convertSRGBToLinear()); void mz;
  }
  let traeger = [], st = 0; const m4 = [], fest = n => { if (n.schirm == null) n.schirm = Math.random() < .68 ? Math.random() * FARBE.length | 0 : -1; return n.schirm; };
  function schirmTick(dt) {
    if (k < .25 || G.indoor) { dach.count = stock.count = 0; return; } const p = G.player.pos; if (!m4.length) m4.push(new T.Matrix4(), new T.Vector3(), new T.Color());
    if ((st -= dt) <= 0) { st = .5; traeger = G.area.npcs.filter(n => n.fig && n.fig.root && n.fig.root.visible && !n.down && !n.kid && !n.pose && !n.gun && n.kind !== 'gang' && n.kind !== 'cop' && (n.pos.y || 0) < 1 && /^(walker|stand|leute|kreis)$/.test(n.kind || '') && !/dance|t_|run|jog/.test(n.fig.curName || '') && hyp(n.pos.x - p.x, n.pos.z - p.z) < 38 && fest(n) >= 0).slice(0, NS); traeger.forEach((n, i) => dach.setColorAt(i, m4[2].set(FARBE[n.schirm]).convertSRGBToLinear())); if (dach.instanceColor) dach.instanceColor.needsUpdate = true; }
    let i = 0; for (const n of traeger) { const b = n.fig.bones, h = b && (b.Bip01_Head || b.Head || b.head), v = m4[1]; if (!n.fig.root.visible || n.down) continue; if (h && h.getWorldPosition && hyp(n.pos.x - p.x, n.pos.z - p.z) < 16) h.getWorldPosition(v); else { v.set(n.pos.x, (n.pos.y || 0) + 1.62, n.pos.z); } const a = n.fig.root.rotation.y; v.x += Math.cos(a) * .2 + Math.sin(a) * .1; v.z += -Math.sin(a) * .2 + Math.cos(a) * .1; v.y += .33; m4[0].makeRotationY(a); m4[0].scale(n._sk || (n._sk = new T.Vector3(1, 1, 1))); m4[0].setPosition(v); dach.setMatrixAt(i, m4[0]); stock.setMatrixAt(i, m4[0]); i++; }
    dach.count = stock.count = i; dach.instanceMatrix.needsUpdate = stock.instanceMatrix.needsUpdate = true;
  }
  // ---------------------------------------------------------------- mitgehörte Gespräche (Untertitel)
  const REDE = {
    regen: [['Hast du einen Schirm dabei?', 'Nein. Ich habe Hoffnung.', 'Die ist auch schon nass.'], ['Der Bus kommt gleich.', 'Das hast du vor zwanzig Minuten gesagt.', 'Da stimmte es fast.'], ['Meine Schuhe quietschen.', 'Das ist wenigstens im Takt.'], ['Wenn es regnet, klingt die ganze Stadt wie ein Schlagzeug.', 'Du hörst zu viel Radio.', 'Geht das?'], ['Wir hätten zu Hause bleiben können.', 'Und die ganzen Lichter in den Pfützen verpassen?']],
    alle: [['Und die Wohnung?', 'Steht fest. Fünfzehn Minuten vom Bahnhof, aber ruhig.', 'Und die Miete?', 'Darüber reden wir, wenn du sitzt.'], ['Ich fahre jetzt heim. Soll ich was mitbringen?', 'Chips. Und dich.'], ['Hast du gestern die Sendung gehört?', 'Ich war die Anruferin.', 'Die mit der Ziege?', 'Er heißt Holger.'], ['Seit wann joggst du?', 'Seit die Bahn weg ist.'], ['Kennst du den?', 'Klar. Wohnt neben meinem Cousin.', 'Du hast gar keinen Cousin.', 'Deshalb ist es da so ruhig.'], ['Ich hab gekündigt.', 'Endlich! Und jetzt?', 'Jetzt habe ich Hunger.'], ['Sie hat zurückgeschrieben.', 'Und?', '„Falsche Nummer.“', 'Immerhin ein Gespräch.'], ['Schau mal, wie das Schild leuchtet.', 'Das flackert.', 'Das hat Rhythmus.'], ['Wollen wir zum Strand?', 'Erst Kaffee.', 'Dann Strand?', 'Dann noch ein Kaffee.'], ['Ich glaube, ich werde berühmt.', 'Womit?', 'Das klären wir später.'], ['Hier war früher ein Plattenladen.', 'Hier ist immer noch ein Plattenladen.', 'Früher war er besser sortiert.'], ['Mein Chef sagt, ich träume zu viel.', 'Und was sagst du?', 'Fünf Minuten noch.'], ['Weißt du, was ich an der Stadt mag?', 'Was?', 'Dass man nie allein ist. Und nie gefragt wird.']],
    nacht: [['Eine Runde noch, dann nach Hause.', 'Das war die Runde von vorhin.', 'Die zählt nicht, da waren wir sitzend.'], ['Hörst du den Bass?', 'Das ist mein Herz.', 'Das hat aber gutes Tempo.'], ['Um diese Zeit ist alles schöner.', 'Um diese Zeit ist alles zu.']]
  };
  let ut = null, gT = 6, zeilen = null, zi = 0, zT = 0, wer = null, zuletzt = [];
  function sag(t) { if (!ut) { ut = document.createElement('div'); ut.id = 'mithoeren'; ut.setAttribute('aria-live', 'off'); document.body.appendChild(ut); } if (t) ut.textContent = t; ut.classList.toggle('an', !!t); }
  function redeTick(dt) {
    const frei = !G.panel && !G.busy && !G.drive && !G.ride && !RW.Story.talking && !document.documentElement.classList.contains('talk-on') && !(RW.Action.wanted && RW.Action.wanted.stars);
    if (zeilen) { zT -= dt; const weg = !wer || !wer.fig || hyp(wer.pos.x - G.player.pos.x, wer.pos.z - G.player.pos.z) > 15; if (!frei || weg) { zeilen = null; sag(''); gT = 6; return; } if (zT <= 0) { if (zi < zeilen.length) { const z = zeilen[zi++]; sag(z); zT = 1.5 + z.length * .055; } else { zeilen = null; sag(''); gT = 9 + Math.random() * 12; } } return; }
    if (!frei || (gT -= dt) > 0) return; gT = 2.5; const p = G.player.pos, L = G.area.npcs.filter(n => n.fig && n.fig.people && !n.down && !n.talking && !n.gun && /^(walker|stand|leute)$/.test(n.kind || '') && Math.abs((n.pos.y || 0) - G.player.y) < 2 && hyp(n.pos.x - p.x, n.pos.z - p.z) < 7.5); if (!L.length || L.length < 2 && Math.random() < .6) return;
    const q = REDE.alle.concat(k > .5 ? REDE.regen.concat(REDE.regen) : [], A.night > .5 ? REDE.nacht : []).filter(z => !zuletzt.includes(z)); wer = L[0]; zeilen = pick(q); zuletzt = zuletzt.concat([zeilen]).slice(-12); zi = 0; zT = 0;
  }
  // ---------------------------------------------------------------- Himmel und Licht (nach E.applyDay)
  function himmel(a, f) {
    if (!a || !a.light || !a.sky || !a.sky.userData.u.grau) return; const u = a.sky.userData.u, L = a.light, g = new T.Color('#20222c').lerp(new T.Color('#aeb6c0'), Math.min(1, f * 1.2)); u.grau.value = k; u.grauF.value.copy(g); if (E.wolken) { E.wolken.opacity = .8 * (1 - k); E.wolken.color.setScalar(.25 + .75 * Math.min(1, f * 1.6)); } for (const w of E.wasser || []) w.envMapIntensity = (w.userData.env0 || 1.7) * (.18 + f * .6) * (.35 + .65 * f) * (1 - .55 * k); if (k < .01) return;
    L.sun.intensity *= 1 - .8 * k; L.hemi.color.lerp(g, .75 * k); L.hemi.groundColor.lerp(new T.Color('#4c4f56'), .5 * k); L.hemi.intensity *= 1 + k * (.12 * f + .45 * (1 - f)); E.renderer.toneMappingExposure *= 1 - .1 * k; const nb = (E.scene0 || E.scene).fog; if (nb) nb.color.lerp(g, .9 * k);
    if (E.grade) { E.grade.y *= 1 - k; E.grade.z += (.74 - E.grade.z) * k; E.grade.x *= 1 - .45 * k; }
  }
  function tick(dt) {
    if (!A || !G.player) return; const hier = G.area && G.area.id === 'city'; U.uZeit.value = (U.uZeit.value + dt) % 600; ziel = hier && RW.LiveCity.wetter === 'rain' ? 1 : 0; k += Math.sign(ziel - k) * Math.min(Math.abs(ziel - k), dt / (gesetzt < 0 ? .01 : 9)); U.uNass.value = k;
    if (!hier) { if (ut) sag(''); return; } const innen = !!G.indoor || k > .03 && gedeckt(); faeden.visible = ringe.visible = k > .03 && !innen; faeden.userData.m.value.set(E.camera.position.x, Math.max(0, E.camera.position.y - 4), E.camera.position.z);
    if (Math.abs(gesetzt - k) > .06 || k !== gesetzt && (k === 0 || k === 1)) { gesetzt = k; E.applyDay(A, E.dayFactor(new Date())); }
    if (k > .05 && !innen && G.started) spiegelTick(); if (U.uDa.value > 0) U.uDa.value = Math.min(1, U.uDa.value + dt * .8); if (k <= .05) { U.uDa.value = 0; ox = 1e9; }
    schirmTick(dt); if (G.started) redeTick(dt);
  }
  // Unter Dächern von Schiff, Bahnhof und Flughafen regnet es nicht: einmal je Schritt nach oben schauen
  let dx0 = 1e9, dz0 = 1e9, dy0 = 0, dZu = false, dStr = null; function gedeckt() { const p = G.player, z = G.zone && G.zone.id || ''; if (G.ride) return true; if (!/^(airport|bf|schiff|i_|schloss|isla)/.test(z)) { dx0 = 1e9; return false; } if (z === 'schiff') return p.y < RW.Schiff.ort.D[4] - 1.2 && !(p.y > RW.Schiff.ort.D[3] - 1 && p.pos.z - RW.Schiff.ort.Z(0) > 26.4); if (hyp(p.pos.x - dx0, p.pos.z - dz0) < 1.6 && Math.abs(p.y - dy0) < 1.5) return dZu; dx0 = p.pos.x; dz0 = p.pos.z; dy0 = p.y; dStr = dStr || new T.Raycaster(); dStr.far = 24; dStr.camera = E.camera; dStr.set(new T.Vector3(p.pos.x, p.y + 2.1, p.pos.z), new T.Vector3(0, 1, 0)); dZu = dStr.intersectObject(A.group, true).some(h => h.object.isMesh && !h.object.isSkinnedMesh && !h.object.userData.keep && !(h.object.userData && h.object.userData.u)); return dZu; }
  function build(a) { A = a; a.group.updateMatrixWorld(true); spiegel(); regen(); schirme(); RW.Regen.n = boeden(); ebenen(); E.nachTag = himmel; }
  RW.Regen = { kam: p => { if (faeden && faeden.visible) faeden.userData.m.value.set(p.x, Math.max(0, p.y - 4), p.z); }, EBENE, init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; void C; }, build, tick, get k() { return k; }, _: { U, get wr() { return wr; }, REDE } };
})(typeof window !== 'undefined' ? window : globalThis);
