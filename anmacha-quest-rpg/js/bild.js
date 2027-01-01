/* Aetherion – Bildaufbau: Leuchten, Farbstimmung und feines Korn in einem schlanken Durchgang, der auch auf dem Handy läuft.
   Szene (HDR, geglättet) → helle Stellen stufenweise verkleinern und weich wieder vergrößern → Tonwert, Farbe, Korn. */
import * as T from 'three';
const VS = 'varying vec2 u; void main(){ u=position.xy*0.5+0.5; gl_Position=vec4(position.xy,0.0,1.0); }';
const mat = (f, un, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false, ...o });
export const STIMMUNG = { schatten: new T.Color(0, 0, 0), licht: new T.Color(1, 1, 1), satt: 1 };
/* Farbstimmung aus Sonne und Nebel eines Ortes ableiten, weich überblendet */
const zs = new T.Color(), zl = new T.Color();
export function stimme(dt, sonne, nebel, k = 1) { if (sonne && nebel) { const m = Math.max(sonne.r, sonne.g, sonne.b, 0.01); zl.setRGB(1, 1, 1).lerp(new T.Color(sonne.r / m, sonne.g / m, sonne.b / m), 0.16 * k); const g = (nebel.r + nebel.g + nebel.b) / 3; zs.setRGB(nebel.r - g, nebel.g - g, nebel.b - g).multiplyScalar(0.09 * k); } else { zl.setRGB(1, 1, 1); zs.setRGB(0, 0, 0); } const q = 1 - Math.exp(-dt * 2); STIMMUNG.licht.lerp(zl, q); STIMMUNG.schatten.lerp(zs, q); }
export class Bild {
  static geht(r) { return r.capabilities.isWebGL2 && !!(r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float')); }
  constructor(r, { proben = 4, stufen = 5, klein = 2 } = {}) {
    this.r = r; this.klein = klein; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.m = new T.Mesh(g, null); this.m.frustumCulled = false; this.sz = new T.Scene(); this.sz.add(this.m);
    const o = { type: T.HalfFloatType, depthBuffer: false }; this.haupt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: proben }); this.rt = Array.from({ length: stufen }, () => new T.WebGLRenderTarget(4, 4, o));
    const tx = () => ({ x: { value: null }, p: { value: new T.Vector2() } });
    this.hell = mat('uniform sampler2D x; uniform vec2 p; varying vec2 u; vec3 s(vec2 o){ vec3 c=texture2D(x,u+o*p).rgb; c=(c.r+c.g+c.b>=0.0&&c.r+c.g+c.b<3000.0)?c:vec3(0.0); float l=max(c.r,max(c.g,c.b)); c*=smoothstep(0.78,1.35,l); return c/(1.0+l*0.35); } void main(){ gl_FragColor=vec4((s(vec2(-1.0,-1.0))+s(vec2(1.0,-1.0))+s(vec2(-1.0,1.0))+s(vec2(1.0,1.0)))*0.25,1.0); }', tx());
    this.ab = mat('uniform sampler2D x; uniform vec2 p; varying vec2 u; void main(){ vec3 c=texture2D(x,u).rgb*4.0; c+=texture2D(x,u+p).rgb+texture2D(x,u-p).rgb+texture2D(x,u+vec2(p.x,-p.y)).rgb+texture2D(x,u+vec2(-p.x,p.y)).rgb; gl_FragColor=vec4(c/8.0,1.0); }', tx());
    this.auf = mat('uniform sampler2D x; uniform vec2 p; varying vec2 u; void main(){ vec3 c=texture2D(x,u+vec2(-p.x*2.0,0.0)).rgb+texture2D(x,u+vec2(p.x*2.0,0.0)).rgb+texture2D(x,u+vec2(0.0,p.y*2.0)).rgb+texture2D(x,u+vec2(0.0,-p.y*2.0)).rgb; c+=2.0*(texture2D(x,u+p).rgb+texture2D(x,u-p).rgb+texture2D(x,u+vec2(p.x,-p.y)).rgb+texture2D(x,u+vec2(-p.x,p.y)).rgb); gl_FragColor=vec4(c/12.0,1.0); }', tx(), { blending: T.AdditiveBlending, transparent: true });
    // Tiefenschärfe: unscharfe Bildteile werden mit ihrer Unschärfe gewichtet, damit scharfe Figuren keinen Saum bekommen
    const TIEF = 'uniform sampler2D dz; uniform vec4 sf; float un(vec2 q){ float z=texture2D(dz,q).r*2.0-1.0; z=2.0*sf.z*sf.w/(sf.w+sf.z-z*(sf.w-sf.z)); return clamp((abs(z-sf.x)-sf.x*0.16)/(sf.x*0.9+z*0.25),0.0,1.0)*sf.y; }\n'; this.sf = { value: new T.Vector4() }; this.dz = { value: null };
    this.weich = mat(TIEF + 'uniform sampler2D x; uniform vec2 p; varying vec2 u; vec4 s(vec2 o){ vec2 q=u+o*p; float w=un(q); return vec4(min(texture2D(x,q).rgb,vec3(6.0))*w,w); } void main(){ gl_FragColor=(s(vec2(-1.0,-1.0))+s(vec2(1.0,-1.0))+s(vec2(-1.0,1.0))+s(vec2(1.0,1.0)))*0.25; }', { ...tx(), dz: this.dz, sf: this.sf });
    this.streu = mat('uniform sampler2D x; uniform vec2 p; uniform float r; varying vec2 u; void main(){ vec4 c=texture2D(x,u); for(int i=0;i<12;i++){ float a=float(i)*2.399963, d=sqrt(float(i)+1.0)*r; c+=texture2D(x,u+vec2(cos(a),sin(a))*d*p); } gl_FragColor=c/13.0; }', { ...tx(), r: { value: 1 } });
    this.ende = mat(TIEF + `uniform sampler2D x,g,w; uniform float gl,t,satt; uniform vec3 sch,li; varying vec2 u;
void main(){ vec3 h=texture2D(x,u).rgb; if(sf.y>0.0){ vec4 b=texture2D(w,u); float k=max(un(u),smoothstep(0.35,0.9,b.a)*0.6); h=mix(h,b.rgb/max(b.a,0.001),smoothstep(0.02,0.5,k)*step(0.004,b.a)); } h+=texture2D(g,u).rgb*gl; gl_FragColor=vec4(h,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
vec3 c=gl_FragColor.rgb; float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,1.12*satt); c=(c-0.5)*1.07+0.5; c+=mix(vec3(-0.012,-0.004,0.02)+sch,vec3(0.025,0.012,-0.018),smoothstep(0.15,0.85,l)); c*=mix(vec3(1.0),li,smoothstep(0.1,0.8,l));
c+=(fract(sin(dot(u*731.7+t,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0; gl_FragColor=vec4(clamp(c,0.0,1.0),1.0); }`, { x: { value: null }, w: { value: null }, dz: this.dz, sf: this.sf, g: { value: null }, gl: { value: 0.5 }, t: { value: 0 }, satt: { value: 1 }, sch: { value: STIMMUNG.schatten }, li: { value: STIMMUNG.licht } }, { toneMapped: true });
  }
  groesse(w, h) { if (w === this.w && h === this.h) return; this.dofWeg(); this.w = w; this.h = h; this.haupt.setSize(w, h); this.rt.forEach((t, i) => t.setSize(Math.max(2, w / this.klein >> i), Math.max(2, h / this.klein >> i))); }
  pass(m, ziel, x) { if (x) { m.uniforms.x.value = x.texture; m.uniforms.p?.value.set(1 / x.width, 1 / x.height); } this.m.material = m; this.r.setRenderTarget(ziel); this.r.render(this.sz, this.cam); }
  // Ziele mit Tiefenbild nur anlegen, solange sie gebraucht werden
  dofAn() { if (this.dof) return; const w = this.w, h = this.h, b = Math.max(2, w / this.klein | 0), c = Math.max(2, h / this.klein | 0), o = { type: T.HalfFloatType, depthBuffer: false }, z = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: this.haupt.samples }); z.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); this.dof = [z, new T.WebGLRenderTarget(b, c, o), new T.WebGLRenderTarget(b, c, o)]; }
  dofWeg() { if (!this.dof) return; this.dof[0].depthTexture.dispose(); this.dof.forEach(t => t.dispose()); this.dof = null; }
  zeichne(scene, cam, glut = 0.5, tiefe = null) {
    const r = this.r, R = this.rt, ac = r.autoClear; if (tiefe) { this.dofAn(); this.ruhe = 0; } else if (this.dof && ++this.ruhe > 240) this.dofWeg(); const H = tiefe ? this.dof[0] : this.haupt; r.setRenderTarget(H); r.render(scene, cam); r.autoClear = false; this.sf.value.set(tiefe ? tiefe[0] : 1, tiefe ? tiefe[1] : 0, cam.near, cam.far); if (tiefe) { const [, a, b] = this.dof; this.dz.value = H.depthTexture; this.pass(this.weich, a, H); this.streu.uniforms.r.value = 4.5 / this.klein * this.h / 540; this.pass(this.streu, b, a); this.streu.uniforms.r.value *= 0.45; this.pass(this.streu, a, b); this.ende.uniforms.w.value = a.texture; } if (glut > 0) { this.pass(this.hell, R[0], H); for (let i = 1; i < R.length; i++) this.pass(this.ab, R[i], R[i - 1]); for (let i = R.length - 1; i > 0; i--) this.pass(this.auf, R[i - 1], R[i]); } const e = this.ende.uniforms; e.g.value = R[0].texture; e.gl.value = glut / R.length; e.satt.value = STIMMUNG.satt; e.t.value = (performance.now() % 1000) / 1000; this.pass(this.ende, null, H); r.autoClear = ac;
  }
  dispose() { this.dofWeg(); this.weich.dispose(); this.streu.dispose(); this.haupt.dispose(); this.rt.forEach(t => t.dispose()); for (const m of [this.hell, this.ab, this.auf, this.ende]) m.dispose(); this.m.geometry.dispose(); }
}
