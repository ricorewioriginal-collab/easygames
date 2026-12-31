// Renderer, Licht, Himmel, Nachbearbeitung, automatische Qualität
import * as THREE from 'three';
import { hdr, setAniso } from './assets.js';
import { LAMP } from './materials.js';
import { shared } from './carmodel.js';
// Ungueltige oder riesige Farbwerte (Dreieckskanten bei MSAA auf Handy-GPUs) nie in die Nachbearbeitung lassen
THREE.ShaderChunk.opaque_fragment += `\n{ vec3 q=gl_FragColor.rgb; if(any(isnan(q))||any(isinf(q))) q=vec3(0.); gl_FragColor.rgb=clamp(q,0.,60.); }\n`;
export const QUAL = {
  niedrig: { dpr: .8, mp: .62, shadow: 0, sRange: 30, post: false, msaa: 0, bloom: 0, far: 700, props: .45, carHi: false, lod0: 1, refl: 0, near3d: 24, aniso: 2, blur: 0 },
  mittel: { dpr: 1, mp: 1.15, shadow: 1024, sRange: 36, post: true, msaa: 2, bloom: 4, far: 1100, props: .7, carHi: true, lod0: 1, refl: 0, near3d: 38, aniso: 4, blur: 1 },
  hoch: { dpr: 1.25, mp: 1.9, shadow: 2048, sRange: 48, post: true, msaa: 4, bloom: 5, far: 1700, props: 1, carHi: true, lod0: 0, refl: .5, near3d: 62, aniso: 8, blur: 1 },
  ultra: { dpr: 1.75, mp: 3.2, shadow: 4096, sRange: 60, post: true, msaa: 4, bloom: 6, far: 2600, props: 1, carHi: true, lod0: 0, refl: .75, near3d: 95, aniso: 16, blur: 1 }
};
// Tageszeiten: Himmel, Sonne, Nebel, Belichtung
export const ZEIT = {
  morgen: { sky: 'dunst', env: 1.0, sun: [-.55, .32, -.6], sc: '#ffd9ae', si: 2.6, fog: '#cdd3da', fd: .0011, exp: 1.0, sky_i: .95, night: 0, grade: [1.02, 1, .98], sat: 1.05 },
  tag: { sky: 'tag', env: 1.0, sun: [.45, .72, .35], sc: '#fff2df', si: 3.6, fog: '#b9cbdc', fd: .00055, exp: .92, sky_i: 1, night: 0, grade: [1.01, 1, .99], sat: 1.12 },
  abend: { sky: 'abend', env: 1.1, sun: [-.75, .17, .42], sc: '#ffab63', si: 3.4, fog: '#d9a988', fd: .0008, exp: 1.0, sky_i: 1.05, night: .35, grade: [1.06, .99, .93], sat: 1.12 },
  nacht: { sky: 'nacht', env: .16, sun: [.3, .8, -.4], sc: '#8fb0ff', si: .28, fog: '#0b1120', fd: .0016, exp: 1.25, sky_i: .055, night: 1, grade: [.97, 1, 1.07], sat: 1.12 }
};
const FSV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsQuad.frustumCulled = false; const fsScene = new THREE.Scene(); fsScene.add(fsQuad); const fsCam = new THREE.Camera();
const mat = (fs, u, o = {}) => new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...o });
const ACES = `vec3 aces(vec3 v){ mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); v=a*(v/.6); v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081); return clamp(b*v,0.,1.);} vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}`;
export class Gfx {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); this.canvas = canvas;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    this.maxAniso = r.capabilities.getMaxAnisotropy(); this.scene = new THREE.Scene(); this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .04; this.scene.add(this.sun, this.sun.target);
    this.amb = new THREE.HemisphereLight(0xffffff, 0x444444, 0); this.scene.add(this.amb);
    this.pm = new THREE.PMREMGenerator(r); this.envs = {}; this.scale = 1; this.fx = { speed: 0, flash: 0, nitro: 0, fade: 1, dmg: 0 }; this.views = [];
    this.gpu = ''; try { const gl = r.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); this.gpu = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { /* egal */ }
    this._sky(); this.lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.envs = {}; this.onRestore?.(); });
    this.ft = []; this.dyn = true;
  }
  static guess(gpu, mobile, mem) {
    const g = gpu.toLowerCase(); if (/swiftshader|llvmpipe|software/.test(g)) return 'niedrig';
    if (/rtx|radeon rx|apple m[1-9]|arc\(?/.test(g)) return 'ultra';
    if (mobile) { if (/adreno.*(7[3-9]\d|8\d\d)|apple gpu|immortalis|mali-g7[1-9]\d|xclipse/.test(g)) return 'mittel'; return mem && mem <= 4 ? 'niedrig' : 'mittel'; }
    if (/gtx|radeon|iris xe|quadro|geforce/.test(g)) return 'hoch'; return 'mittel';
  }
  quality(name) { const q = this.q = { ...QUAL[name] }; this.qName = name; LAMP.a2c = q.post && q.msaa > 0; setAniso(Math.min(q.aniso, this.maxAniso)); shared.hi = q.carHi; this.r.shadowMap.enabled = q.shadow > 0; this.sun.castShadow = q.shadow > 0; const s = this.sun.shadow; if (q.shadow) { s.mapSize.set(q.shadow, q.shadow); s.map?.dispose(); s.map = null; const c = s.camera; c.left = c.bottom = -q.sRange; c.right = c.top = q.sRange; c.near = 1; c.far = 420; c.updateProjectionMatrix(); s.radius = 2.2; } this.scale = 1; this.resize(true); this.scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); }); }
  _sky() {
    this.skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, toneMapped: false, uniforms: { m: { value: null }, i: { value: 1 }, fogC: { value: new THREE.Color() }, night: { value: 0 }, sunD: { value: new THREE.Vector3() }, sunC: { value: new THREE.Color() }, rot: { value: 0 }, haze: { value: .5 }, uTime: LAMP.uTime, city: { value: new THREE.Color(0, 0, 0) }, tm: { value: 0 }, ex: { value: 1 }, cloud: { value: 0 } },
      vertexShader: `varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: `varying vec3 d; uniform sampler2D m; uniform float i,night,rot,haze,uTime,tm,ex,cloud; uniform vec3 fogC,sunD,sunC,city; ${ACES}
float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){ vec3 n=normalize(d); vec2 u=vec2(atan(n.z,n.x)/6.2831853+.5+rot,asin(clamp(max(n.y,.0),0.,1.))/3.14159265+.5); vec3 c=textureLod(m,u,0.).rgb*i; c=mix(c,vec3(dot(c,vec3(.33)))*mix(vec3(.78,.82,.88),vec3(1.),night),cloud*.85);
 if(night>.5){ vec3 g=n*190.; vec3 f=floor(g); float s=h(f); vec3 q=fract(g)-.5; float b=smoothstep(.9965,1.,s)*smoothstep(.45,.05,length(q)); c+=vec3(.8,.9,1.)*b*(.6+.4*sin(uTime*3.+s*900.))*1.4*smoothstep(.02,.3,n.y)*(1.-cloud); vec3 mo=normalize(sunD); float md=dot(n,mo); c+=vec3(.9,.95,1.)*(smoothstep(.99965,.99985,md)*2.4+pow(max(md,0.),900.)*.25)*(1.-cloud); }
 else { float sd=max(dot(n,sunD),0.); c+=sunC*(pow(sd,2400.)*30.+pow(sd,180.)*.55+pow(sd,14.)*.10)*(1.-cloud*.95); }
 float hz=exp(-max(n.y,0.)*mix(18.,6.,haze)); c=mix(c,fogC,hz*.96); c+=city*exp(-max(n.y,0.)*5.5);
 if(n.y<0.) c=mix(fogC+city,fogC*.8+city,min(1.,-n.y*4.));
 if(tm>.5) c=srgb(aces(c*ex)); gl_FragColor=vec4(c,1.); }` });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), this.skyMat); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.scene.add(this.sky);
  }
  async setTime(zeit, wetter = 'klar', o = {}) {
    const Z = this.Z = { ...ZEIT[zeit], ...o }; const h = await hdr(Z.sky); const cl = this.cloud = { klar: 0, bewoelkt: .75, regen: 1, nebel: .8, schnee: .9 }[wetter] || 0;
    const key = Z.envMap || Z.sky; if (!this.envs[key]) this.envs[key] = this.pm.fromEquirectangular(Z.envMap ? await hdr(Z.envMap) : h).texture;
    const S = this.scene, u = this.skyMat.uniforms; S.environment = this.envs[key]; S.environmentIntensity = Z.env * (cl ? 1 - cl * .12 : 1); u.m.value = h; u.i.value = Z.sky_i * (1 - cl * .35);
    const fc = new THREE.Color(Z.fog); if (cl && !(Z.night > .5)) fc.lerp(new THREE.Color('#9aa3ad'), cl * .8); u.fogC.value.copy(fc); const fd = Z.fd * (wetter === 'nebel' ? 7 : wetter === 'regen' ? 2.4 : wetter === 'schnee' ? 3 : 1) * 1.0; S.fog = new THREE.FogExp2(fc, fd); u.haze.value = Math.min(1, .3 + cl * .6);
    const sd = new THREE.Vector3(...Z.sun).normalize(); this.sunDir = sd; u.sunD.value.copy(sd); u.sunC.value.set(Z.sc).multiplyScalar(Z.si * .5); u.night.value = Z.night; u.cloud.value = cl; u.city.value.set(Z.glow || '#000000');
    this.sun.color.set(Z.sc); this.sun.intensity = Z.si * (1 - cl * .82); this.amb.color.set(Z.night > .5 ? '#5a76b8' : '#dfe8f5'); this.amb.groundColor.set(Z.night > .5 ? '#2a1d14' : '#6a6456'); this.amb.intensity = Z.night > .5 ? .35 : .15 + cl * .5;
    LAMP.uLampOn.value = Z.night > .5 ? 1 : Z.night > .2 ? .45 : 0; LAMP.uWet.value = wetter === 'regen' ? 1 : 0; this.wetter = wetter; this.zeit = zeit;
  }
  resize(force) {
    const w = innerWidth, h = innerHeight; const pr = devicePixelRatio || 1, d = Math.min(pr, Math.max(this.q.dpr, Math.sqrt(this.q.mp * 1e6 / (w * h)))) * this.scale * (this.q.dpr > 1 && pr < 1.1 ? Math.min(1.25, this.q.dpr) : 1);
    if (!force && w === this.w && h === this.h && d === this.d) return; this.w = w; this.h = h; this.d = d; this.r.setPixelRatio(d); this.r.setSize(w, h, false);
    const W = Math.max(2, Math.floor(w * d)), H = Math.max(2, Math.floor(h * d)); this.W = W; this.H = H; this._targets();
  }
  _targets() {
    this.rt?.dispose(); this.bl?.forEach(b => b.dispose()); this.rt = null; this.bl = []; if (!this.q.post) return; const { W, H, q } = this;
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: q.msaa, depthBuffer: true, colorSpace: THREE.LinearSRGBColorSpace });
    let w = W, h = H; for (let i = 0; i < q.bloom; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); this.bl.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false })); }
    if (this.mDown) return;
    this.mDown = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float first,thr; vec3 S(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb; if(first>.5){ if(any(isnan(c))) c=vec3(0.); c=min(c,vec3(24.)); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(thr,thr*2.2,l)/(1.+l*.03);} return c;}
void main(){ vec3 c=S(vec2(0.))*.125; c+=(S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)))*.125; c+=(S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,2.))+S(vec2(0.,-2.)))*.0625; c+=(S(vec2(-2.,-2.))+S(vec2(2.,-2.))+S(vec2(-2.,2.))+S(vec2(2.,2.)))*.03125; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 }, thr: { value: 1 } });
    this.mUp = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,vUv+vec2(float(x),float(y))*px).rgb*w;} gl_FragColor=vec4(c/16.*k,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.mFin = mat(`varying vec2 vUv; uniform sampler2D t,b; uniform float ex,bi,sp,asp,time,fade,flash,nitro,sat,dmg; uniform vec3 gr,sunC; uniform vec4 sun; uniform vec2 px; ${ACES}
float lu(vec3 c){ return sqrt(clamp(dot(c,vec3(.299,.587,.114))*ex,0.,1.)); }
vec3 fxaa(vec2 u){ vec3 m=texture2D(t,u).rgb; float M=lu(m),a=lu(texture2D(t,u+px*vec2(-.5,-.5)).rgb),b=lu(texture2D(t,u+px*vec2(.5,-.5)).rgb),c=lu(texture2D(t,u+px*vec2(-.5,.5)).rgb),d=lu(texture2D(t,u+px*vec2(.5,.5)).rgb); float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d))); if(hi-lo<max(.04,hi*.11)) return m;
 vec2 g=vec2((c+d)-(a+b),(a+c)-(b+d)); g/=min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078); g=clamp(g,-6.,6.)*px; vec3 A=.5*(texture2D(t,u-g/6.).rgb+texture2D(t,u+g/6.).rgb),B=A*.5+.25*(texture2D(t,u-g*.5).rgb+texture2D(t,u+g*.5).rgb); float L=lu(B); return L<lo||L>hi?A:B; }
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 u=vUv,c=u-vec2(.5,.52); float r=length(c*vec2(asp,1.)); vec3 col;
 float am=sp*smoothstep(.26,.95,r); if(am>.003){ col=vec3(0.); float j=hh(gl_FragCoord.xy+fract(time)*61.)-.5; for(int i=0;i<8;i++){ float k=(float(i)+j)/8.; vec2 q=u-c*am*k*.16; col+=texture2D(t,q).rgb; } col/=8.; } else col=fxaa(u);
 float ca=.0016*r*(1.+nitro*3.); col.r=mix(col.r,texture2D(t,u+c*ca).r,.6); col.b=mix(col.b,texture2D(t,u-c*ca).b,.6);
 vec3 bl=texture2D(b,u).rgb; col+=bl*bi;
 if(sun.z>0.){ vec2 s=sun.xy; vec2 d=(u-s)*vec2(asp,1.); float vis=sun.w; float g=exp(-length(d)*3.2)*.20+exp(-abs(d.y)*60.)*exp(-abs(d.x)*3.)*.10; vec2 m=vec2(.5)-s; float gh=0.; for(int i=1;i<5;i++){ vec2 p=s+m*float(i)*.52; float q=length((u-p)*vec2(asp,1.)); gh+=smoothstep(.055*float(i)*.6,.0,q)*.03; } col+=sunC*(g+gh)*vis; }
 col*=ex*gr; col+=vec3(.25,.5,1.)*nitro*smoothstep(.45,1.1,r)*.35; col=aces(col); float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,sat); col=srgb(clamp(col,0.,1.));
 col*=1.-smoothstep(.55,1.25,r)*.42; col=mix(col,vec3(.6,.02,.0),dmg*smoothstep(.4,1.1,r)); col+=(hh(gl_FragCoord.xy+fract(time)*17.)-.5)*.018; col=mix(col,vec3(1.),flash); col*=fade; gl_FragColor=vec4(col,1.); }`,
      { t: { value: null }, b: { value: null }, ex: { value: 1 }, bi: { value: .1 }, sp: { value: 0 }, asp: { value: 1 }, px: { value: new THREE.Vector2() }, time: { value: 0 }, fade: { value: 1 }, flash: { value: 0 }, nitro: { value: 0 }, sat: { value: 1 }, dmg: { value: 0 }, gr: { value: new THREE.Vector3(1, 1, 1) }, sunC: { value: new THREE.Color() }, sun: { value: new THREE.Vector4() } });
  }
  _pass(m, rt) { fsQuad.material = m; this.r.setRenderTarget(rt); this.r.render(fsScene, fsCam); }
  follow(p) { const q = this.q; if (!q.shadow) { this.sun.position.copy(p).addScaledVector(this.sunDir, 100); this.sun.target.position.copy(p); return; } const t = 2 * q.sRange / q.shadow, s = this.sun; // Texel-Raster gegen Flimmern
    const f = this.sunDir, r = new THREE.Vector3(0, 1, 0).cross(f).normalize(), u = f.clone().cross(r); const a = Math.round(p.dot(r) / t) * t, b = Math.round(p.dot(u) / t) * t, c = p.dot(f); const P = r.multiplyScalar(a).add(u.multiplyScalar(b)).addScaledVector(f, c); s.target.position.copy(P); s.position.copy(P).addScaledVector(f, 200); }
  /** views: [{cam,x,y,w,h,focus}] in 0..1 */
  render(views, dt) {
    if (this.lost) return; const r = this.r, q = this.q, u = this.skyMat.uniforms; this.resize(); r.info.reset(); LAMP.uTime.value += dt; r.autoClear = false; const ex = this.Z?.exp ?? 1;
    u.tm.value = q.post ? 0 : 1; u.ex.value = ex; r.toneMapping = q.post ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; r.toneMappingExposure = ex;
    this.pre?.(views); r.setRenderTarget(this.rt); r.setScissorTest(false); r.clear();
    views.forEach((v, i) => { if (v.focus) { this.follow(v.focus); } const W = q.post ? this.W : this.w, H = q.post ? this.H : this.h, X = v.x * W, Y = (1 - v.y - v.h) * H, w = v.w * W, h = v.h * H;
      if (q.post) { this.rt.viewport.set(X, Y, w, h); this.rt.scissor.set(X, Y, w, h); this.rt.scissorTest = views.length > 1; r.setRenderTarget(this.rt); } else { r.setViewport(X, Y, w, h); r.setScissor(X, Y, w, h); r.setScissorTest(views.length > 1); }
      const a = w / h; if (v.cam.isPerspectiveCamera && Math.abs(v.cam.aspect - a) > 1e-3) { v.cam.aspect = a; v.cam.updateProjectionMatrix(); } v.before?.(); r.render(this.scene, v.cam); });
    if (!q.post) return this._perf(dt);
    this.rt.viewport.set(0, 0, this.W, this.H); this.rt.scissorTest = false; r.setScissorTest(false);
    const B = this.bl; let src = this.rt.texture, sw = this.W, sh = this.H; const D = this.mDown.uniforms, U = this.mUp.uniforms; D.thr.value = (this.Z?.night > .5 ? .9 : 1.6) / ex;
    B.forEach((b, i) => { D.t.value = src; D.px.value.set(1 / sw, 1 / sh); D.first.value = i ? 0 : 1; this._pass(this.mDown, b); src = b.texture; sw = b.width; sh = b.height; });
    for (let i = B.length - 1; i > 0; i--) { U.t.value = B[i].texture; U.px.value.set(1 / B[i].width, 1 / B[i].height); U.k.value = .85; this._pass(this.mUp, B[i - 1]); }
    const F = this.mFin.uniforms, fx = this.fx, Z = this.Z || {}; F.t.value = this.rt.texture; F.b.value = B[0].texture; F.ex.value = ex; F.bi.value = Z.night > .5 ? .16 : .07; F.sp.value = views.length > 1 ? 0 : fx.speed * q.blur; F.asp.value = this.W / this.H; F.px.value.set(1 / this.W, 1 / this.H); F.time.value = LAMP.uTime.value; F.fade.value = fx.fade; F.flash.value = fx.flash; F.nitro.value = fx.nitro; F.dmg.value = fx.dmg; F.sat.value = Z.sat ?? 1; if (Z.grade) F.gr.value.set(...Z.grade);
    const c = views[0].cam; if (views.length === 1 && this.sunDir && Z.night < .5 && this.cloud < .3) { const s = this.sunDir.clone().transformDirection(c.matrixWorldInverse); if (s.z < 0) { const p = this.sunDir.clone().multiplyScalar(1000).add(c.position).project(c); const vis = this.sunVis ?? 1; F.sun.value.set(p.x * .5 + .5, p.y * .5 + .5, 1, vis * Math.max(0, Math.min(1, 1.25 - Math.max(Math.abs(p.x), Math.abs(p.y))))); F.sunC.value.set(Z.sc).multiplyScalar(1.3); } else F.sun.value.z = 0; } else F.sun.value.z = 0;
    r.setViewport(0, 0, this.w, this.h); this._pass(this.mFin, null); this._perf(dt);
  }
  _perf(dt) { if (!this.dyn || dt > .2) return; const f = this.ft; f.push(dt); if (f.length < 50) return; f.sort((a, b) => a - b); const m = f[35] * 1000; f.length = 0; const goal = this.goal || 16.7; if (this.scale <= .56 && m > goal * 1.3) this.slow = (this.slow || 0) + 1; if (m > goal * 1.22 && this.scale > .55) this.scale = Math.max(.55, this.scale - .1); else if (m < goal * 1.05 && this.scale < 1) { if (++this.okc > 6) { this.scale = Math.min(1, this.scale + .05); this.okc = 0; } } else this.okc = 0; this.fps = 1000 / m; }
  okc = 0;
}
