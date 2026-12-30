// Plapperpfoten – Bildaufbau: HDR-Zwischenbild mit Kantenglättung, Lichtschein, Farbabstimmung, automatische Auflösung.
import * as T from '../vendor/three.module.min.js';
export { T };

const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const TIERS = {
  low: { px: 1, msaa: 0, bloom: false, shells: 7, shadow: 512, tex: 1024, fx: .5 },
  mid: { px: 1.5, msaa: 4, bloom: true, shells: 13, shadow: 1024, tex: 2048, fx: .8 },
  high: { px: 2, msaa: 4, bloom: true, shells: 20, shadow: 2048, tex: 2048, fx: 1 },
};

export class Engine {
  constructor(canvas, wanted) {
    this.canvas = canvas;
    this.gl = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.gl.outputColorSpace = T.SRGBColorSpace; this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = T.PCFSoftShadowMap; this.gl.info.autoReset = false;
    this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(34, 1, .1, 80);
    this.auto = !TIERS[wanted]; this.scale = 1; this.slow = 0; this.fast = 0; this.blur = 0; this.blurTo = 0; this.time = 0;
    this.grade = { warm: 0, sat: 1.08, vig: .32, flash: 0, tint: new T.Color(0, 0, 0) };
    this.setTier(TIERS[wanted] ? wanted : this.guess());
  }
  guess() {
    const gl = this.gl.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '');
    if (/swiftshader|llvmpipe|software/i.test(name)) return 'low';
    const mob = /android|iphone|ipad|mobile/i.test(navigator.userAgent), mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
    if (/mali-(4|t|g3|g5[12])|adreno \(tm\) ([345]\d\d|61\d)|powervr/i.test(name) || mem <= 2 || cores <= 3) return 'low';
    return mob ? (/adreno \(tm\) [78]\d\d|apple|immortalis|xclipse/i.test(name) && mem >= 6 ? 'high' : 'mid') : 'high';
  }
  setTier(name) {
    this.tier = name; this.q = TIERS[name]; this.scale = 1; this.dispose();
    const type = T.HalfFloatType, o = { type, magFilter: T.LinearFilter, minFilter: T.LinearFilter, depthBuffer: false };
    this.main = new T.WebGLRenderTarget(4, 4, { type, samples: this.q.msaa, magFilter: T.LinearFilter, minFilter: T.LinearFilter });
    this.mips = this.q.bloom ? [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(4, 4, o)) : [new T.WebGLRenderTarget(4, 4, o), new T.WebGLRenderTarget(4, 4, o)];
    this.ups = this.mips.map(() => new T.WebGLRenderTarget(4, 4, o));
    if (!this.quad) this.initPost();
    this.w = 0; this.onTier && this.onTier(this.q);
  }
  dispose() { for (const t of [this.main, ...(this.mips || []), ...(this.ups || [])]) t && t.dispose(); }
  initPost() {
    this.pcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.pscene = new T.Scene();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.quad = new T.Mesh(g); this.quad.frustumCulled = false; this.pscene.add(this.quad);
    const M = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.mDown = M(`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float cut;
      vec3 s(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));return c*mix(1.,smoothstep(cut,cut+.9,l),step(.01,cut));}
      void main(){vec3 c=s(vec2(0.))*4.+s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));gl_FragColor=vec4(c/8.,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, cut: { value: 0 } });
    this.mUp = M(`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;
      void main(){vec3 c=vec3(0.);c+=texture2D(t,vUv+px*vec2(-2.,0.)).rgb+texture2D(t,vUv+px*vec2(2.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,2.)).rgb+texture2D(t,vUv+px*vec2(0.,-2.)).rgb;
      c+=2.*(texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,-1.)).rgb);
      gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,c/12.,k),1.);}`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, k: { value: .5 } });
    this.mOut = M(`varying vec2 vUv;uniform sampler2D t,b;uniform float bloom,blur,warm,sat,vig,flash,time,party;uniform vec3 tint;uniform vec2 res;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
      void main(){vec2 d=vUv-.5;float r=dot(d,d);
        vec3 c=texture2D(t,vUv).rgb,g=texture2D(b,vUv).rgb;
        c=mix(c,g,blur);c+=g*bloom*(1.-blur);
        c*=1.+vec3(.06,.01,-.07)*warm;c+=tint;
        c=mix(c,c*(.55+.9*hue(vUv.x*.5+vUv.y*.4+time*.25)),party);
        c=aces(c*.86);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);
        c*=1.-vig*smoothstep(.12,.62,r);c=mix(c,vec3(1.),flash);
        c=pow(max(c,0.),vec3(1./2.2));
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}`,
      { t: { value: null }, b: { value: null }, bloom: { value: .5 }, blur: { value: 0 }, warm: { value: 0 }, sat: { value: 1 }, vig: { value: .3 }, flash: { value: 0 }, time: { value: 0 }, party: { value: 0 }, tint: { value: new T.Color() }, res: { value: new T.Vector2() } });
  }
  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, this.q.px) * this.scale, w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.gl.setPixelRatio(1); this.gl.setSize(w, h, false); this.main.setSize(w, h);
    this.mips.forEach((m, i) => { const k = 2 << i; m.setSize(Math.max(2, w / k | 0), Math.max(2, h / k | 0)); this.ups[i].setSize(m.width, m.height); });
    this.aspect = w / h; this.onResize && this.onResize(this.aspect);
  }
  pass(m, target) { this.quad.material = m; this.gl.setRenderTarget(target); this.gl.render(this.pscene, this.pcam); }
  render(dt) {
    this.resize(); this.time += dt; const gl = this.gl; gl.info.reset();
    this.camera.aspect = this.aspect; this.camera.updateProjectionMatrix();
    gl.setRenderTarget(this.main); gl.render(this.scene, this.camera);
    let src = this.main; const D = this.mDown.uniforms, U = this.mUp.uniforms;
    this.blur += (this.blurTo - this.blur) * Math.min(1, dt * 9);
    const need = this.q.bloom || this.blur > .02;
    if (need) {
      this.mips.forEach((m, i) => { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.cut.value = i === 0 && this.blur < .02 ? 1.0 : 0; this.pass(this.mDown, m); src = m; });
      let up = src; for (let i = this.mips.length - 2; i >= 0; i--) { U.t.value = up.texture; U.b.value = this.mips[i].texture; U.px.value.set(.5 / up.width, .5 / up.height); U.k.value = .6; this.pass(this.mUp, this.ups[i]); up = this.ups[i]; } src = up;
    }
    const O = this.mOut.uniforms, g = this.grade; O.t.value = this.main.texture; O.b.value = src.texture; O.bloom.value = this.q.bloom ? .42 : 0; O.blur.value = this.blur; O.warm.value = g.warm; O.sat.value = g.sat; O.vig.value = g.vig; O.flash.value = g.flash; O.time.value = this.time; O.party.value = g.party || 0; O.tint.value.copy(g.tint);
    g.flash *= Math.exp(-dt * 5);
    this.pass(this.mOut, null); this.watch(dt);
  }
  // Bleibt das Spiel zu langsam, sinkt zuerst die Auflösung und danach die Grafikstufe. Kurze Ruckler zählen nicht.
  watch(dt) {
    if (!this.auto || document.hidden || dt > .4) return;
    this.slow = dt > .024 ? this.slow + dt : Math.max(0, this.slow - dt * 1.5); this.fast = dt < .0175 ? this.fast + dt : 0;
    if (this.slow > 2.2) { this.slow = 0; if (this.scale > .72) this.scale -= .12; else if (this.tier !== 'low') this.setTier(this.tier === 'high' ? 'mid' : 'low'); this.dropped = true; }
    else if (this.fast > 14 && this.scale < 1 && !this.dropped) { this.fast = 0; this.scale = Math.min(1, this.scale + .12); }
  }
  // Umgebungslicht aus dem kleinen Rundumbild eines Raums
  env(tex) { this.pm = this.pm || new T.PMREMGenerator(this.gl); tex.mapping = T.EquirectangularReflectionMapping; tex.colorSpace = T.SRGBColorSpace; const rt = this.pm.fromEquirectangular(tex); return rt.texture; }
  // Standbild (Fotos, Figurenbilder für Karten): rendert eine Szene in eine eigene Leinwand
  shot(scene, camera, w, h, clear = null) {
    const rt = new T.WebGLRenderTarget(w, h, { samples: 4 }), gl = this.gl, old = gl.getClearColor(new T.Color()).clone(), oa = gl.getClearAlpha(); rt.texture.colorSpace = T.SRGBColorSpace;
    const tm = gl.toneMapping, bg = scene.background; gl.toneMapping = T.NoToneMapping; if (clear === null) { scene.background = null; gl.setClearColor(0, 0); }
    gl.setRenderTarget(rt); gl.clear(); gl.render(scene, camera); const px = new Uint8Array(w * h * 4); gl.readRenderTargetPixels(rt, 0, 0, w, h, px); gl.setRenderTarget(null); gl.setClearColor(old, oa); gl.toneMapping = tm; scene.background = bg; rt.dispose();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    x.putImageData(im, 0, 0); return c;
  }
}
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = t => t * t * (3 - 2 * t), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
