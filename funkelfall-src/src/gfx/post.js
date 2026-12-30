// Hohe Qualitaet: HDR-Bild mit weichem Leuchten, Farbkurve und Vignette. Niedrig: direkt auf die Leinwand.
import * as THREE from 'three';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(R) {
    this.R = R; this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.c = new THREE.Camera(); const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.down = M('uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=(texture2D(t,u+p*vec2(-1,-1)).rgb+texture2D(t,u+p*vec2(1,-1)).rgb+texture2D(t,u+p*vec2(-1,1)).rgb+texture2D(t,u+p*vec2(1,1)).rgb)*.25;if(k>0.){c=min(c,vec3(8.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(k,k+.55,l);}gl_FragColor=vec4(c,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() }, k: { value: 0 } });
    this.up = M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=(texture2D(t,u+p*vec2(-1,0)).rgb+texture2D(t,u+p*vec2(1,0)).rgb+texture2D(t,u+p*vec2(0,1)).rgb+texture2D(t,u+p*vec2(0,-1)).rgb)*2.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+p*vec2(1,-1)).rgb+texture2D(t,u+p*vec2(-1,1)).rgb;gl_FragColor=vec4(c/16.,1.);}', { t: { value: null }, p: { value: new THREE.Vector2() } }); this.up.blending = THREE.AdditiveBlending; this.up.transparent = true;
    this.fin = M(`uniform sampler2D t,b;uniform float k,sat,vg,fl;uniform vec3 fc;void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*k;vec3 x=max(c-.8,0.);c=min(c,.8)+.2*(1.-exp(-x/.5));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);vec2 q=u-.5;c*=1.-vg*dot(q,q)*1.1;c=mix(c,fc,fl);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`, { t: { value: null }, b: { value: null }, k: { value: .4 }, sat: { value: 1.06 }, vg: { value: .3 }, fl: { value: 0 }, fc: { value: new THREE.Color(1, 1, 1) } }); this.w = 0;
  }
  size(w, h, ms) { if (this.w === w && this.h === h && this.ms === ms) return; this.dispose(); this.w = w; this.h = h; this.ms = ms; const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: ms }); this.l = []; for (let i = 0; i < 5; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); this.l.push(new THREE.WebGLRenderTarget(w, h, o)); } }
  dispose() { this.rt?.dispose(); this.l?.forEach(x => x.dispose()); this.w = 0; }
  pass(m, to) { this.q.material = m; this.R.setRenderTarget(to); this.R.render(this.s, this.c); }
  render(sc, cam) {
    const R = this.R; R.setRenderTarget(this.rt); R.render(sc, cam); const ac = R.autoClear, sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; let s = this.rt; this.l.forEach((d, i) => { this.down.uniforms.t.value = s.texture; this.down.uniforms.p.value.set(.5 / d.width, .5 / d.height); this.down.uniforms.k.value = i ? 0 : 1.0; this.pass(this.down, d); s = d; });
    R.autoClear = false; for (let i = this.l.length - 1; i > 0; i--) { const a = this.l[i], d = this.l[i - 1]; this.up.uniforms.t.value = a.texture; this.up.uniforms.p.value.set(1 / a.width, 1 / a.height); this.pass(this.up, d); }
    this.fin.uniforms.t.value = this.rt.texture; this.fin.uniforms.b.value = this.l[0].texture; this.pass(this.fin, null); R.autoClear = ac; R.shadowMap.autoUpdate = sh;
  }
}
