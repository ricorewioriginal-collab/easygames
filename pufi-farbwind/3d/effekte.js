/* Pufi 3D – Bildeffekte: Leuchten (Bloom), Farbstimmung, Farbwelle (die Welt bekommt ihre Farben zurück), Umgebungslicht und Höhlenlicht. */
(function (root) {
  'use strict';
  const T = root.THREE, G = root.PufiGrafik;
  const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  G.initPost = function (on) {
    const r = G.renderer, post = { on: false, bloom: true, sat: 1, satNow: 1, wave: -1, waveFrom: 1, wx: 0.5, wy: 0.5 };
    G.post = post;
    post.resize = () => { };
    post.render = () => r.render(G.scene, G.camera);
    post.startWave = (x, y) => { post.wave = 0; post.waveFrom = post.satNow; post.wx = x; post.wy = y; };
    post.update = dt => { if (post.wave >= 0) { post.wave += dt * 1.1; post.satNow = post.sat; if (post.wave > 1.6) post.wave = -1; } else post.satNow += (post.sat - post.satNow) * Math.min(1, dt * 2); };
    if (!on || !r.capabilities.isWebGL2) return post;
    const sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc.add(quad);
    const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
    const main = new T.WebGLMultisampleRenderTarget(4, 4, o); main.samples = 4; main.texture.encoding = T.sRGBEncoding;
    const a = new T.WebGLRenderTarget(4, 4, Object.assign({ depthBuffer: false }, o)), b = new T.WebGLRenderTarget(4, 4, Object.assign({ depthBuffer: false }, o));
    const mat = (fs, uniforms) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    const bright = mat('uniform sampler2D t; varying vec2 u; void main(){ vec3 c = texture2D(t,u).rgb; float l = max(c.r,max(c.g,c.b)), s = l - min(c.r,min(c.g,c.b)); gl_FragColor = vec4(c * smoothstep(.86,1.,l) * (.15 + .85*s), 1.); }', { t: { value: main.texture } });
    const blur = mat('uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec3 c = texture2D(t,u).rgb*.227; c += (texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316; c += (texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703; gl_FragColor = vec4(c,1.); }', { t: { value: null }, d: { value: new T.Vector2() } });
    const comp = mat(`uniform sampler2D t, g; uniform float bl, sat, from, wave, asp; uniform vec2 wc; varying vec2 u;
      void main(){ vec3 c = texture2D(t,u).rgb; c += texture2D(g,u).rgb * bl;
        float s = sat; if (wave >= 0.) { float d = length((u-wc)*vec2(asp,1.)); s = mix(sat, from, smoothstep(wave-.12, wave, d)); float e = smoothstep(.09,0.,abs(d-wave)); c += (.5+.5*cos(6.283*(d*2.+vec3(0.,.33,.67))))*e*.35*max(0.,1.3-wave); }
        float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l)*vec3(.93,.95,1.06), c, s * 1.16);
        c = mix(c, clamp(c,0.,1.)*clamp(c,0.,1.)*(3.-2.*clamp(c,0.,1.)), .3);
        gl_FragColor = vec4(c, 1.); }`, { t: { value: main.texture }, g: { value: a.texture }, bl: { value: 0.6 }, sat: { value: 1 }, from: { value: 1 }, wave: { value: -1 }, asp: { value: 1.7 }, wc: { value: new T.Vector2() } });
    const pass = (m, rt) => { quad.material = m; r.setRenderTarget(rt); r.render(sc, cam); };
    post.on = true;
    post.resize = (w, h) => { main.setSize(w, h); const x = Math.max(1, w >> 2), y = Math.max(1, h >> 2); a.setSize(x, y); b.setSize(x, y); post.w = x; post.h = y; comp.uniforms.asp.value = w / h; };
    post.render = () => {
      if (!post.on) return r.render(G.scene, G.camera);
      const sh = r.shadowMap.autoUpdate; r.setRenderTarget(main); r.render(G.scene, G.camera); r.shadowMap.autoUpdate = false;
      if (post.bloom) { pass(bright, a); for (let i = 1; i < 4; i += 2) { blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(i / post.w, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, i / post.h); pass(blur, a); } }
      const u = comp.uniforms; u.bl.value = post.bloom ? 0.42 : 0; u.sat.value = post.satNow; u.from.value = post.waveFrom; u.wave.value = post.wave; u.wc.value.set(post.wx, post.wy);
      pass(comp, null); r.shadowMap.autoUpdate = sh;
    };
    return post;
  };
  // Umgebungslicht aus dem Himmel (weiche Spiegelungen auf Figuren, Eis, Münzen)
  const envs = {}; let pm = null;
  G.applyEnv = function (name) {
    if (G.quality === 'niedrig') return;
    try {
      if (!envs[name]) { pm = pm || new T.PMREMGenerator(G.renderer); const s = new T.Scene(), k = new T.Mesh(new T.SphereGeometry(50, 24, 12), G.sky.material); s.add(k); envs[name] = pm.fromScene(s, 0.03, 0.1, 200).texture; k.geometry.dispose(); }
      G.scene.environment = envs[name];
    } catch (e) { G.scene.environment = null; }
  };
  // Höhlenlicht: Außenlicht dimmen, Laternenlicht um Pufi
  G.initCave = function () { G.lamp = new T.PointLight('#ffd9a0', 0, 17, 1.6); G.scene.add(G.lamp); G.caveW = 0; };
  const dark = new T.Color(), fogC = new T.Color();
  G.setCave = function (w, pos) {
    const th = G.theme; G.caveW = w; const env = G.scene.environment ? 0.42 : 1;
    G.sun.intensity = th.sunI * (1 - w * 0.88); G.hemi.intensity = th.hemiI * env * (1 - w * 0.45); G.fill.intensity = 0.25 * (1 - w * 0.6);
    dark.setStyle('#1a1838'); fogC.setStyle(th.fog); G.scene.fog.color.copy(fogC).lerp(dark, w); G.scene.fog.near = th.fogN + (12 - th.fogN) * w; G.scene.fog.far = th.fogF + (62 - th.fogF) * w;
    G.lamp.intensity = w * 1.9; if (pos) G.lamp.position.set(pos.x, pos.y + 3.2, pos.z);
  };
})(window);
