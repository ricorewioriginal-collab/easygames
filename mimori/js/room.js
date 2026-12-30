// Plapperpfoten – Räume mit vorberechnetem Licht. Ein Netz und ein Zeichenaufruf je Raum, Tag und Nacht werden überblendet.
import { T, lerp, clamp } from './engine.js';
const TYPES = { i16: Int16Array, i8: Int8Array, u8: Uint8Array, u16: Uint16Array, u32: Uint32Array, f16: Uint16Array, f32: Float32Array };
export const url = p => new URL('../assets/' + p, import.meta.url).href;
export async function readBin(path) {
  const r = await fetch(url(path)); if (!r.ok) throw new Error('Datei fehlt: ' + path); const buf = await r.arrayBuffer(), L = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, L))), A = {};
  for (const a of head.attrs) A[a.n] = { d: new TYPES[a.t](buf, 4 + L + a.o, a.l), ...a }; head.A = A; return head;
}
export function geometry(h) {
  const A = h.A, g = new T.BufferGeometry(), p = new Float32Array(A.position.l); for (let i = 0; i < p.length; i++) p[i] = A.position.d[i] * A.position.s;
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(A.normal.d, 4, true)); g.setAttribute('acol', new T.BufferAttribute(A.color.d, 4, true)); g.setAttribute('uv', new T.Float16BufferAttribute(A.uv.d, 2)); g.setAttribute('prop', new T.BufferAttribute(A.prop.d, 4));
  if (A.uv1) g.setAttribute('uv1', new T.BufferAttribute(A.uv1.d, 2, true)); g.setIndex(new T.BufferAttribute(A.index.d, 1)); return g;
}
const img = async p => { const r = await fetch(url(p)); if (!r.ok) throw new Error('Bild fehlt: ' + p); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
export async function tex(p, flip) { const b = await img(p), t = new T.Texture(b); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; }
let detail = null;
export function detailTex() {   // 16 Oberflächen als Texturstapel
  return detail = detail || (async () => {
    const b = await img('detail.webp'), S = 512, n = b.height / b.width, k = b.width, c = document.createElement('canvas'); c.width = S; c.height = S; const x = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(S * S * 4 * n);
    for (let i = 0; i < n; i++) { x.drawImage(b, 0, i * k, k, k, 0, 0, S, S); d.set(x.getImageData(0, 0, S, S).data, i * S * S * 4); }
    const t = new T.DataArrayTexture(d, S, S, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  })();
}
const COMMON_VS = `attribute vec4 acol,prop;varying vec3 vC,vN,vW;varying vec2 vU;varying vec4 vP;`;
const SURF = `precision highp sampler2DArray;uniform sampler2DArray uDet;varying vec3 vC,vN,vW;varying vec2 vU;varying vec4 vP;
 vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
 vec3 bump(vec3 n,float h,float k){vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g*k);}`;
export function roomMaterial(U) {
  return new T.ShaderMaterial({
    uniforms: U, defines: { USE_UV1: '' }, vertexShader: COMMON_VS + `varying vec2 vL;void main(){vC=acol.rgb;vN=normalize(normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=uv;vL=uv1;vP=prop;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: SURF + `varying vec2 vL;uniform sampler2D uDay,uNight,uEnv;uniform float uK,uTime,uParty,uLamp;uniform vec3 uFlash,uAmb;
    vec3 dec(sampler2D t){vec3 c=texture2D(t,vL).rgb;return pow(c,vec3(2.2))*4.;}
    vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
    void main(){vec4 d=texture(uDet,vec3(vU,floor(vP.x+.5)));vec3 a=lin(vC)*d.r*2.;vec3 v=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,v)<0.&&gl_FrontFacing==false)n=-n;
     vec3 nb=bump(n,d.g,.018);float sh=clamp(1.+dot(nb-n,normalize(vec3(-.35,.9,.55)))*1.5,.55,1.5);
     vec3 L=mix(dec(uDay),dec(uNight)*uLamp,uK);vec3 c=a*L*sh*uAmb;
     float ro=clamp(vP.y/255.+.25-.5*d.b,.03,1.);vec3 r=reflect(-v,nb);vec2 e=vec2(atan(r.x,-r.z)/6.28318+.5,asin(clamp(r.y,-1.,1.))/3.14159+.5);float fr=.04+.96*pow(1.-max(dot(nb,v),0.),5.);
     vec3 s=lin(textureLod(uEnv,vec2(e.x,1.-e.y),ro*5.).rgb)*(1.4-ro);c+=s*fr*(1.-ro)*(1.-ro)*2.2*mix(1.,.8,uK);if(floor(vP.x+.5)==13.)c+=s*a*1.3*(1.-ro);
     float em=mix(vP.z,vP.w*uLamp,uK)/63.;vec3 ec=lin(vC);if(uParty>.01){float b=fract(uTime*2.);vec3 h=hue(floor(vW.x+.5)*.13+floor(vW.z+.5)*.21+floor(uTime*2.)*.17);ec=mix(ec,h*(1.2-b*.7),uParty*step(.05,vP.w/63.));c*=mix(vec3(1.),.45+.9*hue(uTime*.21+vW.x*.09+vW.y*.05),uParty*.7);}
     c+=ec*em*1.35+a*uFlash;gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`, side: T.DoubleSide });
}
// Bewegliche Dinge (Möbel, Essen, Accessoires): gleiche Oberflächen, Licht aus dem Raum
export function propMaterial(det, opt = {}) {
  const m = new T.MeshStandardMaterial({ roughness: .6, metalness: 0, ...opt }); m.onBeforeCompile = s => {
    s.uniforms.uDet = { value: det }; s.uniforms.uNightK = propMaterial.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 acol,prop;varying vec3 vC;varying vec2 vU;varying vec4 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=acol.rgb;vU=uv;vP=prop;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray;uniform sampler2DArray uDet;uniform float uNightK;varying vec3 vC;varying vec2 vU;varying vec4 vP;vec4 dt;')
      .replace('#include <color_fragment>', 'dt=texture(uDet,vec3(vU,floor(vP.x+.5)));vec3 lc=vC*vC*(vC*.305306+.682171)+vC*.012523;diffuseColor.rgb*=lc*dt.r*2.;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vP.y/255.+.2-.4*dt.b,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=floor(vP.x+.5)==13.?.85:0.;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lc*mix(vP.z,vP.w,uNightK)/63.*1.2;');
  }; m.customProgramCacheKey = () => 'prop'; return m;
}
propMaterial.night = { value: 0 };

// Himmel hinter Fenstern und im Freien: Tageszeit, Wolken, Sterne, Regen, Schnee
export const skyMaterial = () => new T.ShaderMaterial({ depthWrite: false, side: T.DoubleSide, uniforms: { uK: { value: 0 }, uTime: { value: 0 }, uDusk: { value: 0 }, uCloud: { value: .4 }, uMode: { value: 0 }, uHill: { value: 1 } },
  vertexShader: 'varying vec3 vD;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vD=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `varying vec3 vD;varying vec2 vUv;uniform float uK,uTime,uDusk,uCloud,uMode,uHill;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;}
  void main(){vec3 d=normalize(vD);float y=clamp(d.y*1.6+.12,0.,1.);vec3 c=mix(vec3(.42,.68,.95),vec3(.06,.24,.72),y);if(uMode>1.5)c=mix(vec3(1.,.55,.72),vec3(.22,.30,.95),y);
   c=mix(c,mix(vec3(1.2,.50,.22),vec3(.30,.18,.50),y),uDusk);vec3 nt=mix(vec3(.05,.06,.20),vec3(.006,.010,.05),y);c=mix(c,nt,uK);
   vec2 q=d.xz/max(.18,d.y+.28)*.9;vec2 sg=(d.xy+d.z*.3)*60.,si=floor(sg),sf=fract(sg)-.5;float sh=h(si),s=step(.90,sh)*smoothstep(.02+.16*fract(sh*77.),.0,length(sf+vec2(fract(sh*13.)-.5,fract(sh*31.)-.5)*.6))*2.;c+=s*uK*(.6+.5*sin(uTime*3.+d.x*90.))*vec3(1.1,1.1,1.4)*smoothstep(.02,.2,d.y);
   vec3 sd=normalize(vec3(-.42,.42,-.8));float sm=dot(d,sd);c+=mix(vec3(1.3,1.05,.6)*(smoothstep(.9955,.9968,sm)*2.+pow(max(sm,0.),60.)*.5),vec3(.95,.97,1.15)*(smoothstep(.9962,.9968,sm)*1.5+pow(max(sm,0.),90.)*.25),uK)*(1.-uCloud*.6);
   float cl=smoothstep(.62-uCloud*.32,.92-uCloud*.2,fb(q*1.3+uTime*.012));c=mix(c,mix(vec3(1.0),mix(vec3(1.3,.7,.55),vec3(.07,.08,.18),uK),max(uK,uDusk)),cl*.85*smoothstep(-.02,.12,d.y));c=mix(c,vec3(.42,.47,.56)*mix(1.,.2,uK),smoothstep(.6,1.,uCloud)*.6);
   if(uHill>.5){float hl=.045*sin(d.x*5.+1.)+.03*sin(d.x*11.)-.03;c=mix(c,mix(vec3(.10,.34,.13),vec3(.012,.035,.06),uK)*(.8+.4*n(d.xy*40.)),smoothstep(hl+.008,hl,d.y));float h2=hl-.05+.02*sin(d.x*17.);c=mix(c,mix(vec3(.17,.46,.12),vec3(.016,.05,.065),uK),smoothstep(h2+.008,h2,d.y));}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }` });
export class Room {
  constructor(eng) { this.eng = eng; this.group = new T.Group(); eng.scene.add(this.group); this.cache = new Map(); this.k = 0; this.kTo = 0; this.lamp = 1; this.lampTo = 1; this.U = { uDet: { value: null }, uDay: { value: null }, uNight: { value: null }, uEnv: { value: null }, uK: { value: 0 }, uTime: { value: 0 }, uParty: { value: 0 }, uLamp: { value: 1 }, uFlash: { value: new T.Color(0, 0, 0) }, uAmb: { value: new T.Color(1, 1, 1) } }; this.mat = roomMaterial(this.U); this.sky = new T.Mesh(new T.SphereGeometry(40, 32, 20), skyMaterial()); this.sky.renderOrder = -5; this.sky.frustumCulled = false; this.group.add(this.sky);
    this.key = new T.DirectionalLight('#ffe9cf', 2.2); this.key.castShadow = true; this.key.shadow.mapSize.set(eng.q.shadow, eng.q.shadow); Object.assign(this.key.shadow.camera, { left: -3.2, right: 3.2, top: 4, bottom: -2, near: 1, far: 18 }); this.key.shadow.bias = -.0008; this.key.shadow.normalBias = .035; this.key.shadow.radius = 5; this.key.position.set(-2.6, 7, 5); eng.scene.add(this.key, this.key.target); this.fill = new T.HemisphereLight('#ffffff', '#a08090', .45); eng.scene.add(this.fill);
    this.catch = new T.Mesh(new T.PlaneGeometry(14, 9), new T.ShadowMaterial({ opacity: .34, color: '#1b0f2e' })); this.catch.rotation.x = -Math.PI / 2; this.catch.position.set(0, .062, 0); this.catch.receiveShadow = true; this.catch.renderOrder = 1; this.group.add(this.catch); }
  async load(i) {
    if (!this.cache.has(i)) this.cache.set(i, (async () => { const [h, d, n, ed, en, det] = await Promise.all([readBin(`rooms/room${i}.bin`), tex(`rooms/room${i}d.webp`), tex(`rooms/room${i}n.webp`), tex(`rooms/env${i}d.webp`), tex(`rooms/env${i}n.webp`), detailTex()]); return { i, h, g: geometry(h), d, n, ed, en, det }; })().catch(e => { this.cache.delete(i); throw e; }));
    const r = await this.cache.get(i); if (this.cache.size > 4) for (const [k, v] of this.cache) if (k !== i && k !== this.id) { this.cache.delete(k); v.then(o => { o.g.dispose(); [o.d, o.n, o.ed, o.en].forEach(t => t.dispose()); o.pd && o.pd.dispose(); o.pn && o.pn.dispose(); }).catch(() => { }); break; } return r;
  }
  async show(i) {
    const r = await this.load(i); this.id = i; this.r = r; const U = this.U; U.uDet.value = r.det; U.uDay.value = r.d; U.uNight.value = r.n;
    if (this.mesh) this.group.remove(this.mesh); this.mesh = new T.Mesh(r.g, this.mat); this.mesh.frustumCulled = false; this.group.add(this.mesh);
    const mk = async s => { const b = await img(`rooms/env${i}${s}.webp`), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); return this.eng.env(new T.CanvasTexture(c)); }; r.pd = r.pd || await mk('d'); r.pn = r.pn || await mk('n');
    this.meta = r.h; const s = this.sky.material.uniforms; s.uMode.value = this.meta.sky || 0; s.uHill.value = this.meta.sky === 2 ? 0 : 1; this.applied = -1; this.light(); return r;
  }
  night(on, now) { this.kTo = on ? 1 : 0; if (now) { this.k = this.kTo; this.light(); } }
  light() {
    const k = this.k, dim = this.lamp; this.U.uK.value = k; this.U.uLamp.value = .16 + .84 * dim; this.sky.material.uniforms.uK.value = this.skyK ?? k; propMaterial.night.value = k * dim;
    const c = new T.Color(this.meta?.tint || '#fff'); this.key.color.set('#fff1dc').lerp(new T.Color('#ffcf9a'), k).multiply(c); this.key.intensity = lerp(2.5, .32 + 1.15 * dim, k); this.fill.intensity = lerp(.55, .10 + .20 * dim, k); this.fill.color.set('#ffffff').lerp(new T.Color('#8f9bff'), k); this.catch.material.opacity = lerp(.36, .22 + .1 * dim, k);
    if (this.r) { this.eng.scene.environment = k > .5 ? this.r.pn : this.r.pd; this.eng.scene.environmentIntensity = (k > .5 ? lerp(.6, 1.25 * (.35 + .65 * dim), (k - .5) * 2) : lerp(1.0, .6, k * 2)); }
    this.petLight = lerp(1, .38 + .42 * dim, k);
  }
  update(dt) { this.U.uTime.value += dt; this.sky.material.uniforms.uTime.value += dt; const a = this.k, b = this.lamp; this.k += (this.kTo - this.k) * Math.min(1, dt * 3.5); this.lamp += (this.lampTo - this.lamp) * Math.min(1, dt * 6); if (Math.abs(a - this.k) > .0005 || Math.abs(b - this.lamp) > .0005) this.light(); }
  get spots() { return this.meta?.spots || {}; }
}
