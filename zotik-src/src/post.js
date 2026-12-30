/* Nachbearbeitung: Glühen (Bloom), Kantenglättung, Farbabstimmung.
   Stufen: 0 = alles (MSAA + Bloom), 1 = Bloom in halber Auflösung + FXAA, 2+ = direkt rendern (Handy mit schwacher Bildrate). */
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, sat: { value: 1.08 }, con: { value: 1.07 }, vig: { value: .3 }, shp: { value: .32 }, px: { value: new T.Vector2(1 / 1920, 1 / 1080) }, warm: { value: new T.Vector3(1.02, 1.0, .97) } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float t,sat,con,vig,shp;uniform vec2 px;uniform vec3 warm;varying vec2 vUv;'
    + 'void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;'
    + 'vec3 nb=texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb;'
    + 'vec3 dl=c-nb*.25;c=max(c+dl*shp*(1.-smoothstep(.15,.6,abs(dl))),0.);'   /* Nachschärfen wie bei Aetherion, ohne Halos an starken Kanten */
    + 'float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);'
    + 'c=(c-.5)*con+.5;c*=warm;'
    + 'float lm=dot(c,vec3(.299,.587,.114));c+=(vec3(.012,.022,.034)*(1.-smoothstep(0.,.45,lm))+vec3(.03,.018,-.004)*smoothstep(.55,1.,lm))*.9;'   /* Konsolen-Look: kühle Schatten, warme Lichter */
    + 'c=c*(1.+.16*(1.-smoothstep(0.,.3,lm)));'
    + 'vec2 d=vUv-.5;float v=1.-dot(d,d)*vig*2.2;c*=clamp(v,0.,1.);'
    + 'c+=(fract(sin(dot(vUv*vec2(1731.,911.)+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;'   /* feines Filmkorn gegen Farbstufen im Dunkeln */
    + 'gl_FragColor=vec4(max(c,0.),1.);}'
};


/* ---- Umgebungsverdeckung (SSAO): Tiefenpass in halber Auflösung, 12 Proben mit Normalen aus der Tiefe, 4x4-Weichzeichner; nur Desktop, Stufe 0 ---- */
const PK = 'float unp(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}';
const AO_FRAG = 'uniform sampler2D tD;uniform vec2 px;uniform float nr,fr,p0,p1,asp,R,k;varying vec2 vUv;' + PK
  + 'float vz(float d){return nr*fr/((fr-nr)*d-fr);}'
  + 'vec3 gp(vec2 uv){float z=vz(unp(texture2D(tD,uv)));return vec3((uv.x*2.-1.)*-z/p0,(uv.y*2.-1.)*-z/p1,z);}'
  + 'void main(){float d0=unp(texture2D(tD,vUv));if(d0>.99999){gl_FragColor=vec4(1.);return;}'
  + 'vec3 P=gp(vUv);if(-P.z>70.){gl_FragColor=vec4(1.);return;}'
  + 'vec3 a=gp(vUv+vec2(px.x,0.)),b=gp(vUv-vec2(px.x,0.)),c=gp(vUv+vec2(0.,px.y)),e=gp(vUv-vec2(0.,px.y));'
  + 'vec3 dx=abs(a.z-P.z)<abs(P.z-b.z)?a-P:P-b,dy=abs(c.z-P.z)<abs(P.z-e.z)?c-P:P-e;vec3 N=normalize(cross(dx,dy));if(N.z<0.)N=-N;'
  + 'vec2 ij=floor(mod(gl_FragCoord.xy,4.));float rot=fract((ij.x*4.+ij.y)*.0625*7.+ij.x*.318)*6.2831;'
  + 'float rpx=min(R*p1*.5/-P.z,.09);float occ=0.;'
  + 'for(int i=0;i<12;i++){float an=float(i)*2.39996+rot,fr2=sqrt((float(i)+.5)/12.);vec2 o=vec2(cos(an)/asp,sin(an))*fr2*rpx;'
  + 'vec3 S=gp(vUv+o);vec3 v=S-P;float l=length(v);if(l<.001)continue;occ+=max(dot(N,v/l)-.18,0.)*(1.-smoothstep(R*.5,R,l));}'
  + 'float ao=1.-k*occ/12.*2.2;ao=mix(ao,1.,smoothstep(40.,70.,-P.z));gl_FragColor=vec4(clamp(ao,.3,1.),0.,0.,1.);}';
const BLUR_FRAG = 'uniform sampler2D tA;uniform sampler2D tD;uniform vec2 px;uniform float nr,fr;varying vec2 vUv;' + PK
  + 'float vz(vec2 uv){float d=unp(texture2D(tD,uv));return d>.99999?-9999.:nr*fr/((fr-nr)*d-fr);}'
  + 'void main(){float z0=vz(vUv);float s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 uv=vUv+(vec2(float(i),float(j))+.5)*px;float wz=exp(-abs(vz(uv)-z0)*2.5);s+=texture2D(tA,uv).r*wz;w+=wz;}gl_FragColor=vec4(s/max(w,1e-4),0.,0.,1.);}';
const APPLY = {
  uniforms: { tDiffuse: { value: null }, tA: { value: null }, tD: { value: null }, px: { value: new T.Vector2(1 / 960, 1 / 540) }, nr: { value: .2 }, fr: { value: 1800 }, ol: { value: 1 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  /* Verdeckung + Konturlinie: Tiefensprünge (Silhouetten) werden zu einer dünnen dunkelblauen Linie – vereinheitlicht Figuren, Gebäude und Natur aus allen Quellen */
  fragmentShader: 'uniform sampler2D tDiffuse,tA,tD;uniform vec2 px;uniform float nr,fr,ol;varying vec2 vUv;' + PK
    + 'float vz(vec2 uv){float d=unp(texture2D(tD,uv));return d>.99999?-fr:nr*fr/((fr-nr)*d-fr);}'
    + 'void main(){vec4 c=texture2D(tDiffuse,vUv);float a=texture2D(tA,vUv).r;float l=dot(c.rgb,vec3(.299,.587,.114));vec3 o=c.rgb*mix(a,1.,smoothstep(.7,1.6,l));'
    + 'float z0=-vz(vUv);if(ol>0.&&z0<90.){float e=0.;'
    + 'float z1=-vz(vUv+vec2(px.x,0.)),z2=-vz(vUv-vec2(px.x,0.)),z3=-vz(vUv+vec2(0.,px.y)),z4=-vz(vUv-vec2(0.,px.y));'
    + 'float th=.045*z0+.12;e=max(max(z1-z0,z2-z0),max(z3-z0,z4-z0));e=smoothstep(th,th*3.,e)*(1.-step(fr*.9,max(max(z1,z2),max(z3,z4))));'   /* nur der Vordergrund bekommt die Linie; gegen den Himmel und in der Ferne keine (halbe Auflösung, wäre zackig) */
    + 'o=mix(o,vec3(.02,.035,.1),e*.4*ol*(1.-smoothstep(12.,32.,z0)));}'
    + 'gl_FragColor=vec4(o,c.a);}'
};
function createAO(renderer, scene, camera) {
  const mk = (w, h, o) => new T.WebGLRenderTarget(w, h, o);
  const nn = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RGBAFormat };
  let rtD = mk(2, 2, nn), rtA = mk(2, 2, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat }), rtB = mk(2, 2, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat });
  const mAO = new T.ShaderMaterial({ uniforms: { tD: { value: null }, px: { value: new T.Vector2() }, nr: { value: .2 }, fr: { value: 1800 }, p0: { value: 1 }, p1: { value: 1 }, asp: { value: 1.78 }, R: { value: 1.3 }, k: { value: .9 } }, vertexShader: APPLY.vertexShader, fragmentShader: AO_FRAG, depthTest: false, depthWrite: false });
  const mBl = new T.ShaderMaterial({ uniforms: { tA: { value: null }, tD: { value: null }, px: { value: new T.Vector2() }, nr: { value: .2 }, fr: { value: 1800 } }, vertexShader: APPLY.vertexShader, fragmentShader: BLUR_FRAG, depthTest: false, depthWrite: false });
  const quad = new FullScreenQuad(mAO), dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  let hide = [], n = 0; const cc = new T.Color();
  function collect() {
    hide = []; scene.traverse(o => { if (!o.visible) return; const m = o.material;
      if (o.isPoints || o.isSprite || o.isLine) hide.push(o);
      else if (m && !Array.isArray(m) && (m.transparent || m.alphaTest > 0 || m.blending === T.AdditiveBlending || m.depthWrite === false)) hide.push(o); });
  }
  return {
    size(w, h) { const a = Math.max(2, w >> 1), b = Math.max(2, h >> 1); rtD.setSize(a, b); rtA.setSize(a, b); rtB.setSize(a, b);
      mAO.uniforms.px.value.set(1 / a, 1 / b); mBl.uniforms.px.value.set(1 / a, 1 / b); mAO.uniforms.asp.value = w / h; if (window.__apply) window.__apply.uniforms.px.value.set(1 / a, 1 / b); },
    tex: () => rtB.texture, depth: () => rtD.texture,
    render() {
      if (n++ % 20 === 0 || scene.userData.neu) { scene.userData.neu = 0; collect(); }   // neu: gerade nachgeladene Teile (weltkit.js)
      if (window.__apply) { const u = window.__apply.uniforms; u.nr.value = camera.near; u.fr.value = camera.far; u.ol.value = window.__noOutline ? 0 : 1 }
      const prev = renderer.getRenderTarget(), ca = renderer.getClearAlpha(), bg = scene.background, fg = scene.fog, ov = scene.overrideMaterial, sh = hide.map(o => o.visible), ae = renderer.shadowMap.autoUpdate;
      renderer.getClearColor(cc); const hex = cc.getHex();
      for (const o of hide) o.visible = false;
      scene.background = null; scene.fog = null; scene.overrideMaterial = dm; renderer.setClearColor(0xffffff, 1);
      renderer.setRenderTarget(rtD); renderer.clear(); renderer.render(scene, camera);
      scene.overrideMaterial = ov; scene.background = bg; scene.fog = fg; renderer.setClearColor(hex, ca);
      hide.forEach((o, i) => { o.visible = sh[i] });
      const u = mAO.uniforms, P = camera.projectionMatrix.elements; u.tD.value = rtD.texture; u.nr.value = camera.near; u.fr.value = camera.far; u.p0.value = P[0]; u.p1.value = P[5];
      quad.material = mAO; renderer.setRenderTarget(rtA); quad.render(renderer);
      const b = mBl.uniforms; b.tA.value = rtA.texture; b.tD.value = rtD.texture; b.nr.value = camera.near; b.fr.value = camera.far;
      quad.material = mBl; renderer.setRenderTarget(rtB); quad.render(renderer);
      renderer.setRenderTarget(prev);
    },
    dispose() { rtD.dispose(); rtA.dispose(); rtB.dispose(); }
  };
}

export function createPost(renderer, scene, camera, opt) {
  opt = opt || {};
  const gl2 = renderer.capabilities.isWebGL2;
  const size = renderer.getDrawingBufferSize(new T.Vector2());
  const msaa = gl2 && !opt.touch;
  const mkRT = (s) => msaa
    ? new T.WebGLMultisampleRenderTarget(s.x, s.y, { format: T.RGBAFormat })
    : new T.WebGLRenderTarget(s.x, s.y, { format: T.RGBAFormat });
  const rt = mkRT(size);
  if (msaa) rt.samples = 4;
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new T.Vector2(size.x / 2, size.y / 2), opt.touch ? .4 : .5, .7, .88);
  composer.addPass(bloom);
  const fxaa = new ShaderPass(FXAAShader);
  composer.addPass(fxaa);
  const ao = opt.touch ? null : createAO(renderer, scene, camera), aoPass = ao ? new ShaderPass(APPLY) : null;
  if (aoPass) { aoPass.enabled = false; composer.insertPass(aoPass, 1); aoPass.uniforms.tA.value = ao.tex(); aoPass.uniforms.tD.value = ao.depth(); window.__apply = aoPass }
  const grade = new ShaderPass(GRADE);
  composer.addPass(grade);
  let level = 0, tm = 0;
  fxaa.enabled = !msaa;
  function aoOn() { return !!ao && level === 0 && !window.__noAO }
  function resize() {
    const pr = renderer.getPixelRatio(), w = innerWidth, h = innerHeight;
    composer.setPixelRatio(pr);
    composer.setSize(w, h);
    bloom.setSize(Math.max(2, w * pr * (level >= 1 ? .35 : .5)), Math.max(2, h * pr * (level >= 1 ? .35 : .5)));
    if (ao) ao.size(w * pr, h * pr);
    fxaa.material.uniforms.resolution.value.set(1 / (w * pr), 1 / (h * pr)); grade.uniforms.px.value.set(1 / (w * pr), 1 / (h * pr));
  }
  return {
    get on() { return level < 2 },
    setLevel(l) { if (l === level) return; level = l; fxaa.enabled = !msaa; resize() },
    get ao() { return aoOn() },
    resize,
    render(dt) { if (level >= 2) { renderer.render(scene, camera); return } const on = aoOn(); if (on) ao.render(); aoPass.enabled = on; grade.uniforms.t.value = (tm += dt || .016) % 100; composer.render(dt) }
  };
}
