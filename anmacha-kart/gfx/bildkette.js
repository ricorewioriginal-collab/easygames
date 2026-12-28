/* Kart Rush: Bildkette – HDR-Bild, Leuchten (Bloom), Tonwertkurve, Farbe, Tempo-Unschärfe. */
import * as T from 'three';
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const mat = (fs, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
export function baueBildkette(renderer) {
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), sz = new T.Scene(), kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; sz.add(quad); let rt = null, mips = [], w = 0, h = 0, smp = -1, stufe = -1;
  const mHell = mat('varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); float s = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., mod(float(i), 2.) < .5 ? -1. : 1.) * px; vec3 q = min(texture2D(t, u + o).rgb, vec3(12.)); float l = max(q.r, max(q.g, q.b)); float w = 1. / (1. + l); c += q * w * smoothstep(.95, 1.9, l); s += w; } gl_FragColor = vec4(c / s, 1.); }', { t: { value: null }, px: { value: new T.Vector2() } });
  const mAb = mat('varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = texture2D(t, u).rgb * 4.; c += texture2D(t, u + px).rgb + texture2D(t, u - px).rgb + texture2D(t, u + vec2(px.x, -px.y)).rgb + texture2D(t, u - vec2(px.x, -px.y)).rgb; gl_FragColor = vec4(c / 8., 1.); }', { t: { value: null }, px: { value: new T.Vector2() } });
  const mAuf = mat('varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c = texture2D(t, u + vec2(-px.x * 2., 0.)).rgb + texture2D(t, u + vec2(px.x * 2., 0.)).rgb + texture2D(t, u + vec2(0., px.y * 2.)).rgb + texture2D(t, u + vec2(0., -px.y * 2.)).rgb; c += (texture2D(t, u + px).rgb + texture2D(t, u - px).rgb + texture2D(t, u + vec2(px.x, -px.y)).rgb + texture2D(t, u - vec2(px.x, -px.y)).rgb) * 2.; gl_FragColor = vec4(c / 12. * k, 1.); }', { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }); mAuf.blending = T.AdditiveBlending; mAuf.transparent = true;
  const mEnde = mat(`varying vec2 u; uniform sampler2D t, b; uniform float ub, bel, tempo, zeit, vig, blitz; uniform vec3 toen;
vec3 aces(vec3 x){ const mat3 a = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777); const mat3 c = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); vec3 v = a * x; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081); return clamp(c * v, 0., 1.); }
float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec2 q = u - vec2(.5, .46); float r = length(q * vec2(1.25, 1.)); vec3 c;
 if (tempo > .02) { c = vec3(0.); float w = 0.; float k = tempo * .026 * smoothstep(.16, .75, r); for (int i = 0; i < 6; i++) { float f = 1. - k * float(i); c += texture2D(t, vec2(.5, .46) + q * f).rgb; w += 1.; } c /= w;
  float an = atan(q.y, q.x); float st = h1(vec2(floor(an * 46.), floor(zeit * 24.))); float ln = step(.8, st) * smoothstep(.34, .8, r) * smoothstep(.0, .3, fract(an * 46.)) * (1. - smoothstep(.7, 1., fract(an * 46.))); c += vec3(.75, .85, 1.) * ln * max(0., tempo - .35) * .5; }
 else c = texture2D(t, u).rgb;
 c += texture2D(b, u).rgb * ub; c *= bel * toen; c = aces(c * 1.06); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.14); c = mix(c, c * c * (3. - 2. * c), .16); c *= 1. - vig * smoothstep(.45, 1.05, r); c = mix(c, vec3(1.), blitz);
 c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (h1(gl_FragCoord.xy + zeit) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`, { t: { value: null }, b: { value: null }, ub: { value: 0.5 }, bel: { value: 1 }, tempo: { value: 0 }, zeit: { value: 0 }, vig: { value: 0.3 }, blitz: { value: 0 }, toen: { value: new T.Color(1, 1, 1) } });
  const zug = (m, ziel) => { quad.material = m; renderer.setRenderTarget(ziel); if (ziel) renderer.setViewport(0, 0, ziel.width, ziel.height); renderer.render(sz, kam); };
  return {
    get ziel() { return rt; }, u: mEnde.uniforms,
    groesse(nw, nh, samples, n) {
      nw = Math.max(2, Math.floor(nw)); nh = Math.max(2, Math.floor(nh)); if (nw === w && nh === h && samples === smp && n === stufe) return; w = nw; h = nh; smp = samples; stufe = n; if (rt) rt.dispose(); mips.forEach(m => m.dispose());
      rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples, depthBuffer: true, stencilBuffer: false }); rt.texture.generateMipmaps = false; mips = []; let a = w, b = h; for (let i = 0; i < n; i++) { a = Math.max(2, a >> (i ? 1 : 2)); b = Math.max(2, b >> (i ? 1 : 2)); mips.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); }
    },
    ende() {
      const sc = renderer.getScissorTest(), al = renderer.autoClear; renderer.setScissorTest(false); renderer.autoClear = false;
      if (mips.length) { mHell.uniforms.t.value = rt.texture; mHell.uniforms.px.value.set(1 / w, 1 / h); zug(mHell, mips[0]); for (let i = 1; i < mips.length; i++) { mAb.uniforms.t.value = mips[i - 1].texture; mAb.uniforms.px.value.set(0.5 / mips[i].width, 0.5 / mips[i].height); zug(mAb, mips[i]); } for (let i = mips.length - 1; i > 0; i--) { mAuf.uniforms.t.value = mips[i].texture; mAuf.uniforms.px.value.set(0.5 / mips[i].width, 0.5 / mips[i].height); mAuf.uniforms.k.value = 0.86; zug(mAuf, mips[i - 1]); } mEnde.uniforms.b.value = mips[0].texture; mEnde.uniforms.ub.value = 0.42; } else mEnde.uniforms.ub.value = 0;
      mEnde.uniforms.t.value = rt.texture; quad.material = mEnde; renderer.setRenderTarget(null); renderer.setViewport(0, 0, renderer.domElement.width / renderer.getPixelRatio(), renderer.domElement.height / renderer.getPixelRatio()); renderer.render(sz, kam); renderer.setScissorTest(sc); renderer.autoClear = al;
    }
  };
}
