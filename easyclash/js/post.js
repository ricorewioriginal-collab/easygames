/* EASYCLASH – Bildausgabe: HDR-Bild, Leuchten (Bloom), Filmfarben, Treffer-Verzerrung, Geschwindigkeitslinien; passt die Auflösung an die Bildrate an. */
import * as T from 'three';
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Post {
  constructor(canvas, q) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.outputColorSpace = T.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false; this.q = q; this.sc = 1; this.dyn = 1; this.ms = 16; this.n = 0;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new T.Scene(); this.qs.add(this.quad);
    this.down = new T.ShaderMaterial({ vertexShader: VS, uniforms: { t: { value: null }, p: { value: new T.Vector2() }, th: { value: 0 } }, depthTest: false, depthWrite: false, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 p; uniform float th; void main(){ vec3 c=texture2D(t,u).rgb*4.; c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u-vec2(p.x,-p.y)).rgb; c*=.125; if(th>0.){ c=min(c,vec3(24.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(th,th+.9,l); } gl_FragColor=vec4(c,1.); }' });
    this.up = new T.ShaderMaterial({ vertexShader: VS, uniforms: { t: { value: null }, p: { value: new T.Vector2() } }, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, transparent: true, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,u+vec2(-p.x*2.,0.)).rgb+texture2D(t,u+vec2(p.x*2.,0.)).rgb+texture2D(t,u+vec2(0.,p.y*2.)).rgb+texture2D(t,u-vec2(0.,p.y*2.)).rgb; c+=(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u-vec2(p.x,-p.y)).rgb)*2.; gl_FragColor=vec4(c/12.*.85,1.); }' });
    this.fin = new T.ShaderMaterial({ vertexShader: VS, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, b: { value: null }, bk: { value: .5 }, ex: { value: 1 }, ab: { value: 0 }, rad: { value: 0 }, c: { value: new T.Vector2(.5, .5) }, fl: { value: 0 }, fc: { value: new T.Color('#fff') }, neg: { value: 0 }, vig: { value: .32 }, sat: { value: 1.08 }, dk: { value: 0 }, T: { value: 0 }, asp: { value: 1.7 }, sl: { value: 0 }, px: { value: new T.Vector2() } },
      fragmentShader: `varying vec2 u; uniform sampler2D t,b; uniform float bk,ex,ab,rad,fl,neg,vig,sat,dk,T,asp,sl; uniform vec2 c,px; uniform vec3 fc; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 d=u-c; vec3 k; if(ab>.0005){ float a=ab*dot(d,d)*2.+ab*.1; k=vec3(texture2D(t,u+d*a).r,texture2D(t,u).g,texture2D(t,u-d*a).b); }
        #ifdef FXAA
        else { vec3 m=texture2D(t,u).rgb,n1=texture2D(t,u+vec2(px.x,px.y)*.5).rgb,n2=texture2D(t,u+vec2(-px.x,px.y)*.5).rgb,n3=texture2D(t,u+vec2(px.x,-px.y)*.5).rgb,n4=texture2D(t,u-px*.5).rgb; k=(m*2.+n1+n2+n3+n4)/6.; }
        #else
        else k=texture2D(t,u).rgb;
        #endif
        if(rad>.001){ float s=1.; for(int i=1;i<6;i++){ k+=texture2D(t,u-d*rad*float(i)*.022).rgb; s+=1.; } k/=s; }
        k+=texture2D(b,u).rgb*bk; k*=ex*(1.-dk); k*=.92; float mx=max(k.r,max(k.g,k.b)); vec3 o=aces(k); { float tm=aces(vec3(mx)).r; vec3 hu=k/max(mx,1e-4)*tm; hu=mix(hu,vec3(tm),smoothstep(4.,22.,mx)*.75); o=mix(o,hu,.85*smoothstep(.75,1.5,mx)); } float l=dot(o,vec3(.2126,.7152,.0722)); o=mix(vec3(l),o,sat); o=mix(o,o*o*(3.-2.*o),.22);
        vec2 e=(u-.5)*vec2(1.,.92); o*=1.-vig*smoothstep(.18,.62,dot(e,e)*1.7);
        if(sl>.01){ vec2 q=(u-c)*vec2(asp,1.); float an=atan(q.y,q.x)*22.; float r=length(q); float n=h(vec2(floor(an),floor(T*24.))); o+=vec3(.9,.95,1.)*step(1.-.32*sl,n)*smoothstep(.32,.95,r)*sl*.45*smoothstep(.5,.1,abs(fract(an)-.5)); }
        if(neg>.01){ float g=smoothstep(.22,.5,l); o=mix(o,vec3(1.-g)*mix(vec3(1.),fc,.25),neg); }
        o=mix(o,fc,fl); o=pow(o,vec3(1./2.2)); o+=(h(u*917.+T)-.5)/255.*1.5; gl_FragColor=vec4(o,1.); }` });
    this.setQ(q);
  }
  setQ(q) { this.q = q; this.r.shadowMap.enabled = q > 0; this.fin.defines = q === 0 || q === 1 ? { FXAA: 1 } : {}; this.fin.needsUpdate = true; this.dyn = 1; if (this.w) this.size(this.w, this.h, this.dpr); }
  size(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; const cap = [1, 1.35, 2][this.q], P = Math.min(dpr, cap), mp = [0.75e6, 1.5e6, 3.1e6][this.q]; let k = P; if (w * h * k * k > mp) k = Math.sqrt(mp / (w * h)); this.r.setPixelRatio(1); this.r.setSize(Math.max(2, Math.round(w * P)), Math.max(2, Math.round(h * P)), false); this.pw = Math.max(2, Math.round(w * k * this.dyn)); this.ph = Math.max(2, Math.round(h * k * this.dyn)); this.free(); const o = { type: T.HalfFloatType, magFilter: T.LinearFilter, minFilter: T.LinearFilter }; this.rt = new T.WebGLRenderTarget(this.pw, this.ph, { ...o, samples: this.q > 1 ? 4 : this.q ? 2 : 0 }); this.m = []; let a = this.pw >> 1, b = this.ph >> 1; for (let i = 0; i < (this.q ? 5 : 4); i++) { this.m.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { ...o, depthBuffer: false })); a >>= 1; b >>= 1; } this.fin.uniforms.asp.value = w / h; this.fin.uniforms.px.value.set(1 / this.pw, 1 / this.ph); }
  free() { if (this.rt) { this.rt.dispose(); this.m.forEach(x => x.dispose()); } }
  pass(mat, to) { this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.qs, this.cam); }
  /* weiche Anpassung: zu langsam → weniger Bildpunkte, flüssig → wieder schärfer */
  adapt(ms) { if (ms > 200) return; this.ms += (ms - this.ms) * .06; if (++this.n < 75) return; const d = this.dyn; if (this.ms > 21 && d > .55) this.dyn = Math.max(.55, d - .12); else if (this.ms < 17.4 && d < 1 && this.n > 420) this.dyn = Math.min(1, d + .08); else { if (this.n > 420) this.n = 75; return; } this.n = 0; this.size(this.w, this.h, this.dpr); }
  render(scene, cam, o) {
    const r = this.r, U = this.fin.uniforms; r.info.reset(); r.setRenderTarget(this.rt); r.autoClear = true; r.render(scene, cam); const m = this.m, D = this.down.uniforms; r.autoClear = false; let src = this.rt; D.th.value = .82; for (const t of m) { D.t.value = src.texture; D.p.value.set(.5 / t.width, .5 / t.height); this.pass(this.down, t); D.th.value = 0; src = t; } for (let i = m.length - 1; i > 0; i--) { this.up.uniforms.t.value = m[i].texture; this.up.uniforms.p.value.set(.5 / m[i].width, .5 / m[i].height); this.pass(this.up, m[i - 1]); }
    U.t.value = this.rt.texture; U.b.value = m[0].texture; for (const k of ['bk', 'ex', 'ab', 'rad', 'fl', 'neg', 'dk', 'sl', 'sat', 'vig']) if (o[k] !== undefined) U[k].value = o[k]; if (o.fc) U.fc.value.set(o.fc); if (o.c) U.c.value.copy(o.c); U.T.value = o.T || 0; this.pass(this.fin, null); r.autoClear = true;
  }
}
