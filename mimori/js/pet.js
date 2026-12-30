// Plapperpfoten – die Figur: Fell in Schichten, Augen, Maul, Knochen, Federn für Ohren und Schwanz, alle Bewegungen.
import { T, lerp, clamp, ease, rnd, pick } from './engine.js';
import { COLORS, EYES } from './look.js';

const FILES = ['fluffi', 'nubbi', 'foxi', 'drachi'], cache = {};
const TYPES = { i16: Int16Array, i8: Int8Array, u8: Uint8Array, u16: Uint16Array, u32: Uint32Array, f32: Float32Array };
export async function loadPet(species) {
  const n = FILES[species]; if (cache[n]) return cache[n];
  return cache[n] = fetch(new URL(`../assets/pets/${n}.bin`, import.meta.url)).then(r => { if (!r.ok) throw new Error('Figur fehlt: ' + n); return r.arrayBuffer(); }).then(buf => {
    const L = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, L))), base = 4 + L, A = {};
    for (const a of head.attrs) A[a.n] = { d: new TYPES[a.t](buf, base + a.o, a.l), ...a };
    return { ...head, A };
  }).catch(e => { delete cache[n]; throw e; });
}

let strandTex = null;
function strands() {   // Haarquerschnitte: R = Abstand zur Haarmitte, G = Haarlänge, B = Helligkeit
  if (strandTex) return strandTex;
  const S = 256, N = 44, c = S / N, px = [], d = new Uint8Array(S * S * 4); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N * N; i++) px.push([R(), R(), .45 + .55 * R(), R()]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const gx = Math.floor(x / c), gy = Math.floor(y / c); let b = 9, k = null;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = px[((gy + j + N) % N) * N + (gx + i + N) % N], dx = (gx + i + p[0]) - x / c, dy = (gy + j + p[1]) - y / c, q = dx * dx + dy * dy; if (q < b) { b = q; k = p; } }
    const o = (y * S + x) * 4; d[o] = Math.min(255, Math.sqrt(b) * 255); d[o + 1] = k[2] * 255; d[o + 2] = k[3] * 255; d[o + 3] = 255;
  }
  strandTex = new T.DataTexture(d, S, S); strandTex.wrapS = strandTex.wrapT = T.RepeatWrapping; strandTex.magFilter = T.LinearFilter; strandTex.minFilter = T.LinearMipmapLinearFilter; strandTex.generateMipmaps = true; strandTex.anisotropy = 4; strandTex.needsUpdate = true; return strandTex;
}

const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

function furMaterial(U, shell) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .82, metalness: 0 });
  if (shell) { m.alphaTest = .5; m.alphaToCoverage = true; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 zone;attribute vec4 fur;${shell ? 'attribute float aShell;' : 'const float aShell=0.;'}
      uniform float uLen,uWet;uniform vec3 uComb;varying vec4 vZone;varying vec3 vRoot;varying vec2 vF;varying float vH,vL;`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
      vZone=zone;vRoot=position;vF=uv;vH=aShell;float fl=fur.x*2.*uLen*(1.-.55*uWet);vL=fl;
      vec3 fd=normalize(objectNormal+(uComb+vec3(0.,-.55-uWet*.5,-.12))*aShell*aShell*.85);transformed+=fd*fl*aShell;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=position;vAo=fur.y;').replace('varying vec4 vZone;', 'varying vec4 vZone;varying float vAo;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vZone;varying vec3 vRoot;varying vec2 vF;varying float vH,vL,vAo;uniform sampler2D uStr;
      uniform vec3 cBase,cBelly,cAcc,cDark,cHorn,uCheek;uniform float uWet,uDirt,uSick,uBlush,uTime,uGlow,uHueShift;uniform int uPat;${NOISE}
      vec3 hsv(float h,float s,float v){return v*mix(vec3(1.),clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.),s);}vec3 glowC;`)
      .replace('#include <color_fragment>', `
      vec4 st=texture2D(uStr,vF*1.15);float al=1.;
      ${shell ? `if(vL<.006)discard;float rr=mix(.62,.12,pow(vH,.8))*(1.+uWet*.35);al=clamp((rr-st.r)*7.+.5,0.,1.)*step(vH,st.g);if(al<.02)discard;` : ''}
      vec3 b=cBase;glowC=vec3(0.);
      if(uPat==1){float w=sin(vRoot.y*17.+n3(vRoot*3.)*5.+abs(vRoot.x)*4.);b=mix(b,cDark,.75*smoothstep(.35,.7,w)*smoothstep(.1,-.25,vRoot.z-.35));}
      else if(uPat==2){float w=n3(vRoot*vec3(6.5));b=mix(b,cDark,.7*smoothstep(.62,.70,w));}
      else if(uPat==3){b=mix(cAcc,b,smoothstep(.2,2.2,vRoot.y));}
      else if(uPat==4){b=hsv(vRoot.y*.42+uTime*.03,.55,.95);b*=b;}
      else if(uPat==5){float n=n3(vRoot*2.4+uTime*.05);b=mix(vec3(.03,.02,.12),vec3(.32,.06,.45),n);b=mix(b,vec3(.02,.25,.45),smoothstep(.5,.9,n3(vRoot*3.1-4.)));float st2=step(.988,h3(floor(vRoot*44.)));glowC+=st2*vec3(1.4,1.5,2.)*(.5+.5*sin(uTime*3.+vRoot.x*40.));}
      b=mix(b,cBelly,vZone.r);b=mix(b,cAcc,vZone.g);b=mix(b,cDark,vZone.b);b=mix(b,cHorn,vZone.a);
      vec3 ck=vec3(abs(vRoot.x),vRoot.yz)-uCheek;b=mix(b,vec3(.95,.22,.30),uBlush*.55*exp(-dot(ck,ck)*60.));
      b=mix(b,vec3(.35,.62,.18),uSick*.45*smoothstep(1.,2.2,vRoot.y));
      float dn=n3(vRoot*5.)*.6+n3(vRoot*11.)*.4;b=mix(b,vec3(.12,.065,.03),uDirt*smoothstep(.62-uDirt*.22,.72-uDirt*.1,dn)*.85);
      b*=mix(1.,.62,uWet);b*=.86+.28*st.b;
      float occ=${shell ? 'mix(.42,1.12,vH)' : 'mix(1.,.5,smoothstep(.0,.06,vL))'};b*=occ*mix(.45,1.05,vAo);
      diffuseColor=vec4(b,al);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.86,.38,vZone.a),.35,uWet*.7);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*fr*(${shell ? '.9' : '.35'})*irradianceRim;}`)
      .replace('#include <lights_fragment_begin>', 'vec3 irradianceRim=vec3(1.1,1.05,1.15)*uGlow;\n#include <lights_fragment_begin>')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glowC;');
  };
  m.customProgramCacheKey = () => 'fur' + (shell ? 1 : 0); return m;
}

const eyeVS = 'varying vec3 vP,vN,vV;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;gl_Position=projectionMatrix*m;}';
const eyeFS = `varying vec3 vP,vN,vV;uniform vec2 uLook;uniform float uPupil,uShade,uStar,uLight,uTime;uniform vec3 cA,cB;
void main(){vec3 p=normalize(vP),g=normalize(vec3(uLook,1.));float a=acos(clamp(dot(p,g),-1.,1.));vec3 q=p-g*dot(p,g);float an=atan(q.y,q.x);
 vec3 c=vec3(.93,.93,.96);float R=.80;float t=a/R;
 vec3 ir=mix(cA,cB,smoothstep(.95,.35,t)*.55+.55*smoothstep(.1,-.7,q.y/R));ir*=.86+.22*sin(an*22.+sin(an*7.)*2.)*smoothstep(.3,.7,t);ir=mix(ir,cA*.25,smoothstep(.82,1.,t));
 c=mix(c,ir,smoothstep(1.03,.98,t));c=mix(c,vec3(.012,.01,.03),smoothstep(uPupil+.04,uPupil-.02,t));
 c*=mix(.35,1.,smoothstep(1.02,.3,p.y+uShade*.8));c*=uLight;
 vec3 n=normalize(vN),v=normalize(vV);vec2 h=n.xy;
 float s1=smoothstep(.20,.17,length((h-vec2(-.26,.34))*vec2(1.,.86))),s2=smoothstep(.09,.07,length(h-vec2(.28,-.22)));
 float star=0.;if(uStar>.01){vec2 k=q.xy/R*1.6;float r=length(k),w=cos(5.*atan(k.x,k.y))*.13+.36;star=smoothstep(w+.04,w,r)*uStar;}
 c=mix(c,vec3(1.6,1.25,.4),star);c+=(s1*1.7+s2*.75)*max(.25,uLight);c+=pow(1.-max(dot(n,v),0.),4.)*.25*uLight;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const mouthFS = `varying vec2 vUv;uniform float uOpen,uSmile,uWide,uTongue,uLight;uniform int uTeeth;
void main(){vec2 p=vUv;p.y+=.02;float w=mix(.34,.72,uWide);float x=p.x/w,ax=abs(x);
 float cat=(1.-smoothstep(0.,.5,ax))*.13*(1.-uOpen*.7);
 float yu=uSmile*.42*(x*x-.35)+cat+uOpen*.16;float yl=yu-uOpen*1.05*sqrt(max(0.,1.-x*x))*(1.-.12*uSmile);
 float px=fwidth(p.y)*1.5;float ins=step(ax,1.)*smoothstep(-px,px,yu-p.y)*smoothstep(-px,px,p.y-yl);
 float line=smoothstep(.055,.03,abs(p.y-yu))*smoothstep(1.06,.98,ax);
 float edge=step(ax,1.)*smoothstep(.05,.025,abs(p.y-yl))*step(.03,uOpen);
 float d=clamp((yu-p.y)/max(.02,yu-yl),0.,1.);
 vec3 c=mix(vec3(.10,.012,.03),vec3(.36,.03,.07),d);
 vec2 tq=(p-vec2(0.,mix(yu,-.62,.0)-uOpen*(.98-.18*uTongue)))/vec2(w*.62,.12+uOpen*.40);float tg=smoothstep(1.04,.98,length(tq));
 c=mix(c,mix(vec3(.86,.20,.27),vec3(1.,.42,.46),smoothstep(-.2,.8,tq.y))*(1.-.25*smoothstep(.08,0.,abs(tq.x))),tg*step(.04,uOpen));
 if(uTeeth==1){float t=smoothstep(.19,.17,abs(x))*step(yu-.10-.16*uOpen,p.y)*(1.-.55*smoothstep(.025,.0,abs(x)));c=mix(c,vec3(.98,.96,.9),t);}
 else if(uTeeth==2){float f=1.-smoothstep(0.,.02,abs(ax-.62)-.12*(1.-clamp((yu-p.y)/(.10+.24*uOpen),0.,1.)));c=mix(c,vec3(.98,.96,.9),f*step(yu-.10-.24*uOpen,p.y));}
 vec3 lc=vec3(.10,.03,.05);float a=max(ins,max(line,edge));c=mix(lc,c,ins*(1.-max(line,edge)*.8));
 if(a<.02)discard;gl_FragColor=vec4(c*uLight,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

class Spring { constructor(k = 90, d = 9) { this.x = 0; this.v = 0; this.k = k; this.d = d; } step(to, dt) { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((to - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; } }
const std = (c, r = .5, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

export class Pet {
  constructor(eng, data, species, opt = {}) {
    this.eng = eng; this.data = data; this.species = species; this.opt = opt; this.group = new T.Group(); this.inner = new T.Group(); this.group.add(this.inner);
    this.t = rnd(20); this.act = null; this.queue = []; this.mouthTalk = 0; this.look = new T.Vector2(); this.lookTo = new T.Vector2(); this.nextBlink = 1; this.blink = 0; this.mood = 'happy'; this.face = { open: 0, smile: .8, wide: .5, tongue: 0, lid: 0, low: 0, brow: 0, browT: 0, pupil: .52, star: 0 };
    this.cur = { ...this.face }; this.sp = { earL: new Spring(70, 6), earR: new Spring(66, 6), earX: new Spring(80, 7), tail: new Spring(40, 5), sq: new Spring(190, 11), lean: new Spring(90, 10), nod: new Spring(110, 12) }; this.squash = 0; this.prevY = 0; this.prevX = 0; this.vy = 0;
    this.size = 1; this.sizeTo = 1; this.fat = 1; this.head = 1; this.acc = []; this.light = 1;
    const w = { value: 0 };
    this.U = { uStr: { value: strands() }, uLen: { value: data.face.furl }, uComb: { value: new T.Vector3() }, uWet: { value: 0 }, uDirt: { value: 0 }, uSick: { value: 0 }, uBlush: { value: .8 }, uTime: w, uGlow: { value: .5 }, uPat: { value: 0 }, uHueShift: { value: 0 }, uCheek: { value: new T.Vector3(data.face.eye[0] + .16, data.face.eye[1] - .25, data.face.eye[2] + .02) } };
    for (const k of ['cBase', 'cBelly', 'cAcc', 'cDark', 'cHorn']) this.U[k] = { value: new T.Color() };
    this.build();
  }
  build() {
    const { data } = this, A = data.A, J = data.joints, g = new T.BufferGeometry(), q = new T.BufferAttribute(A.position.d, 3, true), S = 4;
    // Ganzzahlen platzsparend, Maßstab über normalisierte Attribute und Zurückrechnen in Fließzahlen
    const pos = new Float32Array(A.position.l), uv = new Float32Array(A.uv.l); for (let i = 0; i < pos.length; i++) pos[i] = A.position.d[i] * A.position.s; for (let i = 0; i < uv.length; i++) uv[i] = A.uv.d[i] * A.uv.s;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('normal', new T.BufferAttribute(A.normal.d, 4, true)); g.setAttribute('zone', new T.BufferAttribute(A.zone.d, 4, true)); g.setAttribute('fur', new T.BufferAttribute(A.fur.d, 4, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(A.skinIndex.d, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(A.skinWeight.d, 4, true)); g.setIndex(new T.BufferAttribute(A.index.d, 1));
    this.B = {}; this.rest = {}; const bones = data.bones.map((n, i) => { const b = new T.Bone(); b.name = n; const p = data.parent[i], P = p < 0 ? [0, 0, 0] : J[p]; b.position.set(J[i][0] - P[0], J[i][1] - P[1], J[i][2] - P[2]); this.B[n] = b; this.rest[n] = b.position.clone(); return b; });
    data.bones.forEach((n, i) => { if (data.parent[i] >= 0) bones[data.parent[i]].add(bones[i]); });
    const skel = new T.Skeleton(bones, J.map(j => new T.Matrix4().makeTranslation(-j[0], -j[1], -j[2])));
    this.skin = new T.SkinnedMesh(g, furMaterial(this.U, false)); this.skin.castShadow = true; this.skin.frustumCulled = false; this.inner.add(bones[0], this.skin); this.skin.bind(skel, new T.Matrix4());
    this.base = g; this.skel = skel; this.setShells(this.opt.shells ?? this.eng.q.shells); this.buildFace();
  }
  setShells(n) {
    if (this.fur) { this.inner.remove(this.fur); this.fur.geometry.dispose(); this.fur.material.dispose(); this.fur = null; }
    if (this.species === 3) n = Math.min(n, 7);
    if (n < 2) return; const g = new T.InstancedBufferGeometry(); g.index = this.base.index; Object.assign(g.attributes, this.base.attributes); g.instanceCount = n;
    g.setAttribute('aShell', new T.InstancedBufferAttribute(new Float32Array(n).map((_, i) => (i + 1) / n), 1));
    this.fur = new T.SkinnedMesh(g, furMaterial(this.U, true)); this.fur.frustumCulled = false; this.fur.bind(this.skel, new T.Matrix4()); this.inner.add(this.fur);
  }
  buildFace() {
    const F = this.data.face, H = this.B.head, hp = this.data.joints[2], at = (o, p) => { o.position.set(p[0] - hp[0], p[1] - hp[1], p[2] - hp[2]); H.add(o); return o; }, R = F.eyeR, sg = new T.SphereGeometry(1, 40, 28);
    this.eyeU = { uLook: { value: new T.Vector2() }, uPupil: { value: .5 }, uShade: { value: 0 }, uStar: { value: 0 }, uLight: { value: 1 }, uTime: this.U.uTime, cA: { value: new T.Color('#2b2850') }, cB: { value: new T.Color('#6c62c9') } };
    const em = new T.ShaderMaterial({ vertexShader: eyeVS, fragmentShader: eyeFS, uniforms: this.eyeU }); this.lidMat = std('#fff', .85); this.rimMat = std('#3a2233', .8); this.eyes = [];
    const lidG = new T.SphereGeometry(1, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    for (const s of [1, -1]) {
      const e = new T.Group(); at(e, [F.eye[0] * s, F.eye[1], F.eye[2]]); e.rotation.y = s * .20; e.scale.setScalar(R); const ball = new T.Mesh(sg, em); ball.scale.set(1, 1.1, 1); e.add(ball);
      const up = new T.Mesh(lidG, this.lidMat), lo = new T.Mesh(lidG, this.lidMat); up.scale.set(1.07, 1.17, 1.07); lo.scale.set(1.06, 1.16, 1.06); e.add(up, lo);
      const lash = new T.Group(); for (let i = 0; i < 3; i++) { const l = new T.Mesh(new T.ConeGeometry(.075, .55, 6), std('#2a1a33', .6)); l.position.set(s * (.55 + i * .22), .12 - i * .02, 1.0 - i * .24); l.rotation.set(1.25, 0, -s * (.45 + i * .3)); lash.add(l); } up.add(lash); const rim = new T.Mesh(new T.TorusGeometry(1.0, .035, 6, 40), this.rimMat); rim.rotation.x = Math.PI / 2; up.add(rim);
      const brow = new T.Mesh(new T.CapsuleGeometry(.09, .5, 4, 10), std('#444', .9)); brow.position.set(-s * .12, 1.55, .36); brow.rotation.z = Math.PI / 2; e.add(brow);
      this.eyes.push({ g: e, up, lo, brow, lash, s });
    }
    if (F.nose) { this.nose = at(new T.Mesh(sg, new T.MeshPhysicalMaterial({ color: '#7a3347', roughness: .28, clearcoat: 1, clearcoatRoughness: .15 })), F.nose); this.nose.scale.set(...F.noseR); }
    else for (const s of [1, -1]) { const n = at(new T.Mesh(sg, std('#3a2030', .7)), [F.nostril[0] * s, F.nostril[1], F.nostril[2]]); n.scale.set(.03, .022, .02); n.rotation.set(0, s * .5, s * .4); }
    const A = this.data.A, g = new T.BufferGeometry(), mp = new Float32Array(A.mouthPos.d); for (let i = 0; i < mp.length; i += 3) { mp[i] -= hp[0]; mp[i + 1] -= hp[1]; mp[i + 2] -= hp[2]; }
    g.setAttribute('position', new T.BufferAttribute(mp, 3)); g.setAttribute('uv', new T.BufferAttribute(A.mouthUv.d, 2)); g.setIndex(new T.BufferAttribute(A.mouthIdx.d, 1));
    this.mU = { uOpen: { value: 0 }, uSmile: { value: .8 }, uWide: { value: .5 }, uTongue: { value: 0 }, uLight: { value: 1 }, uTeeth: { value: [1, 1, 2, 2][this.species] } };
    this.mouth = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: mouthFS, uniforms: this.mU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.DoubleSide })); this.mouth.renderOrder = 3; H.add(this.mouth);
    // Haarschopf je Erscheinungsvariante
    this.tuft = new T.Group(); this.tuftMat = std('#fff', .85); at(this.tuft, [0, F.top - .10, .16]);
  }
  setLook(p) {
    const c = COLORS[p.color] || COLORS[0], U = this.U; ['cBase', 'cBelly', 'cAcc', 'cDark', 'cHorn'].forEach((k, i) => U[k].value.set(c[i + 1]).convertSRGBToLinear ? U[k].value.set(c[i + 1]) : 0);
    U.uPat.value = p.pattern || 0; const e = EYES[p.eyes || 0] || EYES[0]; this.eyeU.cA.value.set(e[1]); this.eyeU.cB.value.set(e[2]);
    const lid = U.cBase.value.clone().multiplyScalar(.82); if (p.pattern === 4) lid.set('#ff9ed2'); if (p.pattern === 5) lid.set('#2a1650'); this.lidMat.color.copy(lid);
    const ap = p.appearance ?? 2; for (const x of this.eyes) { x.lash.visible = ap === 1; x.brow.material.color.copy(U.cDark.value).multiplyScalar(.7); x.brow.scale.set(ap === 0 ? 1.45 : .9, ap === 0 ? 1.15 : .85, ap === 0 ? 1.3 : .9); }
    this.tuft.clear(); this.tuftMat.color.copy(lid); const lock = (x, y, z, rx, rz, l, r = .055) => { const m = new T.Mesh(new T.ConeGeometry(r, l, 10), this.tuftMat); m.geometry.translate(0, l / 2, 0); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; this.tuft.add(m); };
    if (this.species !== 3) { if (ap === 0) { lock(-.08, 0, 0, .3, .5, .24); lock(0, .02, 0, .35, .05, .3); lock(.08, 0, 0, .3, -.4, .24); } else if (ap === 1) { lock(0, 0, .02, .9, -.3, .24); lock(.05, 0, 0, .8, -.75, .2); } else { lock(-.04, 0, 0, .3, .75, .3); lock(.02, .01, 0, .4, .3, .22); lock(.07, 0, 0, .3, -.95, .16); } }
    if (ap === 1 && !p.accessory) { const fl = new T.Group(), pm = std('#ff8fb8', .6); for (let i = 0; i < 5; i++) { const b = new T.Mesh(new T.SphereGeometry(.055, 14, 10), pm); b.position.set(Math.cos(i * 1.257) * .062, Math.sin(i * 1.257) * .062, 0); b.scale.z = .45; fl.add(b); } const y = new T.Mesh(new T.SphereGeometry(.04, 14, 10), std('#ffd45a', .5)); y.position.z = .02; fl.add(y); fl.position.set(-.34, -.02, .20); fl.rotation.set(-.35, -.35, 0); this.tuft.add(fl); }
  }
  setStage(s) { this.stage = s; this.sizeTo = [.78, .88, .96, 1.04][s]; this.head = [1.16, 1.08, 1.02, 1][s]; }
  setMood(m) { this.mood = m; }
  // ----- Bewegungen: play(name, sekunden) – jede Bewegung ändert nur die Zielhaltung, weiche Übergänge übernimmt update() -----
  play(name, dur = 1.5, opt = {}) { if (!MOVES[name]) return; this.act = { n: name, t: 0, d: dur, o: opt }; return this; }
  loop(name) { this.base_ = name; }
  stop() { this.act = null; }
  talk(level) { this.mouthTalk = level; }
  update(dt) {
    dt = Math.min(dt, .05); this.t += dt; const t = this.t, B = this.B, P = POSE; this.U.uTime.value = t;
    for (const k in P) P[k] = 0; const F = Object.assign(FACE, MOODS[this.mood] || MOODS.happy); P.sy = 1;
    // Atmen und leichtes Wiegen
    P.br = Math.sin(t * 1.9) * .018; P.bz = Math.sin(t * .83) * .025; P.hz = Math.sin(t * .67 + 1) * .035; P.hx = Math.sin(t * 1.1) * .02; P.aLz = .06 + Math.sin(t * 1.9) * .03; P.aRz = -P.aLz; P.tail = Math.sin(t * (this.mood === 'happy' || this.mood === 'love' ? 5 : 1.8)) * (this.mood === 'sad' || this.mood === 'sick' ? .05 : .28);
    if (this.mood === 'sad' || this.mood === 'sick') { P.hx += .16; P.ears = .5; P.bx = .05; } if (this.mood === 'tired') { P.hx += .10 + Math.sin(t * .9) * .05; P.ears = .25; }
    if (this.base_ && MOVES[this.base_]) MOVES[this.base_](P, F, t, 1, this, 1);
    if (this.act) { const a = this.act; a.t += dt; const e = clamp(Math.min(a.t / .16, (a.d - a.t) / .2)); if (a.t >= a.d) { this.act = null; a.o.done && a.o.done(); } else { this.k = e; MOVES[a.n](P, F, a.t, e, this, a.t / a.d); } }
    // Körper
    const k = 1 - Math.exp(-dt * 14), S = this.sp; this.size = lerp(this.size, this.sizeTo * (this.mag || 1), 1 - Math.exp(-dt * 5));
    const sq = S.sq.step(this.squash, dt); this.squash *= Math.exp(-dt * 10); const sy = clamp(P.sy + P.br + sq, .45, 1.6), sx = 1 / Math.sqrt(sy);
    const I = this.inner; I.position.y = lerp(I.position.y, P.y, clamp(dt * 26)); I.position.x = lerp(I.position.x, P.x, k); I.position.z = lerp(I.position.z, P.z || 0, k); I.rotation.z = lerp(I.rotation.z, P.rz, k); I.rotation.x = lerp(I.rotation.x, P.rx, k); I.rotation.y = P.spin ? P.spin : lerp(((I.rotation.y + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI, P.ry, k);
    I.scale.set(this.size * sx, this.size * sy, this.size * sx);
    const R = (b, x, y, z) => { const r = B[b].rotation; r.x = lerp(r.x, x, k); r.y = lerp(r.y, y, k); r.z = lerp(r.z, z, k); };
    this.look.lerp(this.lookTo, 1 - Math.exp(-dt * 9));
    R('body', P.bx, P.by, P.bz + S.lean.x); R('head', P.hx - this.look.y * .28 + S.nod.x, P.hy + this.look.x * .42, P.hz - S.lean.x * .6); B.body.scale.setScalar(this.fat); B.head.scale.setScalar(this.head * (this.bighead || 1) / Math.sqrt(this.fat));
    R('armL1', P.aLx, P.aLy, P.aLz); R('armR1', P.aRx, P.aRy, P.aRz); R('armL2', P.eLx, 0, P.eLz); R('armR2', P.eRx, 0, P.eRz); R('legL', P.lLx, 0, P.lLz); R('legR', P.lRx, 0, P.lRz);
    // Ohren und Schwanz schwingen der Bewegung nach
    const y = I.position.y + this.group.position.y, vy = (y - this.prevY) / Math.max(dt, .001); this.prevY = y; const yaw = B.head.rotation.z + this.group.rotation.y, vr = (yaw - this.prevX) / Math.max(dt, .001); this.prevX = yaw;
    const eL = S.earL.step(-vy * .10 + (P.earL || 0), dt), eR = S.earR.step(-vy * .10 + (P.earR || 0), dt), ex = S.earX.step(clamp(-vr * .10, -.6, .6), dt), dr = P.ears;
    B.earL1.rotation.set(eL * .35 + dr * .2, 0, -dr * .9 + ex); B.earL2.rotation.set(eL * .7 + dr * .3, 0, -dr * .6 + ex * 1.4); B.earR1.rotation.set(eR * .35 + dr * .2, 0, dr * .9 + ex); B.earR2.rotation.set(eR * .7 + dr * .3, 0, dr * .6 + ex * 1.4);
    const tl = S.tail.step(P.tail, dt); B.tail1.rotation.set(P.tx - vy * .02, tl, 0); B.tail2.rotation.set(0, tl * .8, 0); B.tail3.rotation.set(0, tl * .9, 0);
    const wf = P.wing || Math.sin(t * 2.1) * .1; B.wingL.rotation.set(0, wf, wf * .6); B.wingR.rotation.set(0, -wf, -wf * .6);
    S.lean.step(0, dt); S.nod.step(0, dt); this.U.uComb.value.set(-vr * .12 + Math.sin(t * 1.3) * .06, -vy * .08, Math.sin(t * .9) * .05);
    this.updateFace(dt, F);
  }
  updateFace(dt, F) {
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.blink = 1; this.nextBlink = rnd(1.6, 5); if (Math.random() < .2) this.nextBlink = .28; } this.blink = Math.max(0, this.blink - dt * 7);
    const c = this.cur, k = 1 - Math.exp(-dt * 16); for (const n in c) c[n] = lerp(c[n], F[n], k);
    const open = Math.max(c.open, this.mouthTalk), bl = Math.sin(clamp(this.blink) * Math.PI), M = this.mU; M.uOpen.value = clamp(open); M.uSmile.value = c.smile; M.uWide.value = clamp(c.wide - this.mouthTalk * .12); M.uTongue.value = c.tongue;
    const L = this.eyeU; L.uLook.value.set(clamp(this.look.x, -1, 1) * .34, clamp(this.look.y, -1, 1) * .26); L.uPupil.value = c.pupil; L.uShade.value = c.lid * .6; L.uStar.value = c.star; L.uLight.value = this.light; M.uLight.value = this.light;
    const lid = Math.max(c.lid, bl); for (const e of this.eyes) { const w = F.wink && e.s < 0 ? 1 : lid; e.up.rotation.x = lerp(-1.32, .62, w); e.up.rotation.z = -e.s * c.browT * .35; e.lo.rotation.x = Math.PI + lerp(1.05, .62, Math.max(c.low, w)); e.lo.visible = c.low > .03 || w > .1; e.brow.position.y = 1.55 + c.brow * .35 - lid * .12; e.brow.rotation.z = Math.PI / 2 + e.s * c.browT * .5; }
  }
  bump(s = -.22) { this.sp.sq.v += s * 14; }
  // Weltposition eines Merkmals (für Partikel, Futter, Berührung)
  point(name) { const F = this.data.face, hp = this.data.joints[2], v = new T.Vector3(); if (name === 'mouth') v.set(0, F.mouth[1] - hp[1], .9 - hp[2]).applyMatrix4(this.B.head.matrixWorld); else if (name === 'top') v.set(0, F.top - hp[1] + .3, 0).applyMatrix4(this.B.head.matrixWorld); else if (name === 'handR') this.B.armR2.getWorldPosition(v); else if (name === 'handL') this.B.armL2.getWorldPosition(v); else if (name === 'belly') v.set(0, .25, .6).applyMatrix4(this.B.body.matrixWorld); else if (name === 'butt') v.set(0, .05, -.5).applyMatrix4(this.B.body.matrixWorld); else this.group.getWorldPosition(v); return v; }
  // Welcher Körperteil wurde getroffen? Nächster Knochen zum Trefferpunkt auf der bewegten Figur
  hit(ray) {
    const c = new T.Vector3(), best = { d: 9, part: null }, S = this.size; const test = (part, bone, off, r) => { c.set(...off).applyMatrix4(this.B[bone].matrixWorld); const d = ray.distanceToPoint(c) / (r * S), z = ray.origin.distanceTo(c); if (d < 1 && z + d * .4 < best.z) { best.z = z + d * .4; best.d = d; best.part = part; best.p = c.clone(); } }; best.z = 1e9;
    test('head', 'head', [0, .5, .1], .72); test('body', 'body', [0, .22, .1], .58); for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; test('ear' + s, 'ear' + s + '1', [x * .08, .4, 0], .32); test('leg' + s, 'leg' + s, [0, -.24, .15], .28); test('arm' + s, 'arm' + s + '2', [0, -.1, .1], .22); }
    test('tail', 'tail2', [0, 0, 0], .4); const F = this.data.face; if (F.nose) test('nose', 'head', [0, F.nose[1] - this.data.joints[2][1], F.nose[2]], .13); return best.part ? best : null;
  }
  dispose() { this.group.removeFromParent(); this.base.dispose(); this.fur && this.fur.geometry.dispose(); }
}
const POSE = { y: 0, x: 0, z: 0, rx: 0, ry: 0, rz: 0, spin: 0, sy: 1, br: 0, bx: 0, by: 0, bz: 0, hx: 0, hy: 0, hz: 0, aLx: 0, aLy: 0, aLz: 0, aRx: 0, aRy: 0, aRz: 0, eLx: 0, eLz: 0, eRx: 0, eRz: 0, lLx: 0, lLz: 0, lRx: 0, lRz: 0, tail: 0, tx: 0, ears: 0, earL: 0, earR: 0, wing: 0 }, FACE = {};
const face = o => ({ open: 0, smile: .7, wide: .5, tongue: 0, lid: 0, low: 0, brow: 0, browT: 0, pupil: .54, star: 0, wink: 0, ...o });
export const MOODS = { happy: face({ smile: 1, low: .12, brow: .3 }), calm: face({ smile: .55 }), love: face({ smile: 1, wide: .65, low: .25, pupil: .72, brow: .5 }), sad: face({ smile: -.8, lid: .22, browT: .8, brow: .1, pupil: .66 }), hungry: face({ smile: -.25, open: .12, tongue: 1, browT: .5, pupil: .7 }), tired: face({ smile: .1, lid: .48 }), sick: face({ smile: -.6, lid: .42, browT: .7, wide: .35 }), sleep: face({ smile: .35, lid: 1, low: .4 }), angry: face({ smile: -.7, lid: .2, browT: -.9, brow: -.4, pupil: .36 }), urgent: face({ smile: -.4, wide: .75, browT: .8, pupil: .34, brow: .5 }) };
const mix = (P, k, o) => { for (const n in o) P[n] = lerp(P[n], o[n], k); }, s = Math.sin, abs = Math.abs;
// (P Haltung, F Gesicht, t Sekunden, k Stärke 0–1, pet, u Fortschritt 0–1)
export const MOVES = {
  eat(P, F, t, k) { const c = abs(s(t * 11)); mix(P, k, { hx: -.06 + c * .08, aLx: -1.1, aRx: -1.1, aLz: -.5, aRz: .5, sy: 1 + c * .02 }); mix(F, k, { open: c * .32, smile: .8, wide: .55, low: .35, brow: .5 }); },
  gulp(P, F, t, k) { mix(P, k, { hx: -.25, sy: 1.05 }); mix(F, k, { open: 1, wide: .9, brow: .9, pupil: .7 }); },
  yuck(P, F, t, k) { mix(P, k, { hy: s(t * 16) * .35, bz: s(t * 8) * .06, aLx: -1.2, aRx: -1.2 }); mix(F, k, { open: .35, tongue: 1, smile: -1, lid: .5, browT: -.7, wide: .7 }); },
  jump(P, F, t, k) { const u = (t * 1.7) % 1, y = Math.max(0, s(u * Math.PI)); mix(P, k, { y: y * .75, aLz: 2.1, aRz: -2.1, aLx: -.3, aRx: -.3, lLx: y * .5, lRx: -y * .5, sy: 1 + y * .12 - (u < .12 || u > .9 ? .16 : 0), wing: s(t * 30) * .7 }); mix(F, k, { open: .7, smile: 1, wide: .8, brow: .9 }); },
  cheer(P, F, t, k) { mix(P, k, { y: abs(s(t * 7)) * .22, aLz: 2.4 + s(t * 14) * .25, aRz: -2.4 - s(t * 14 + 1) * .25, hz: s(t * 7) * .12 }); mix(F, k, { open: .75, smile: 1, wide: .8, star: 1, brow: .8 }); },
  spin(P, F, t, k, p, u) { P.spin = ease(clamp(u * 1.15)) * Math.PI * 4 * k; mix(P, k, { aLz: 1.4, aRz: -1.4, y: s(u * Math.PI) * .3 }); mix(F, k, { open: .5, smile: 1 }); },
  love(P, F, t, k) { mix(P, k, { hz: s(t * 3) * .16, bz: s(t * 3) * .07, aLx: -1.25, aRx: -1.25, aLz: -.55, aRz: .55, tail: s(t * 11) * .5 }); mix(F, k, { smile: 1, low: .7, lid: .28, wide: .6, brow: .6 }); },
  purr(P, F, t, k) { mix(P, k, { hz: s(t * 1.8) * .13, hx: -.12, br: s(t * 26) * .006, ears: .25 }); mix(F, k, { smile: 1, lid: .92, low: .5, wide: .6 }); },
  laugh(P, F, t, k) { const h = abs(s(t * 10)); mix(P, k, { hx: -.22 + h * .1, bx: -.08, sy: 1 - h * .05, aLx: -.9, aRx: -.9, aLz: -.4, aRz: .4, y: h * .05 }); mix(F, k, { open: .55 + h * .4, smile: 1, wide: .9, lid: h > .5 ? 1 : .2, low: .8, brow: .9 }); },
  poke(P, F, t, k, p) { mix(P, k, { hx: -.18, bx: -.12, aLz: .9, aRz: -.9, sy: .95 }); mix(F, k, { open: .5, wide: .35, smile: 0, pupil: .3, brow: 1 }); },
  ouch(P, F, t, k) { mix(P, k, { y: abs(s(t * 9)) * .24, lLx: -1.1, aLx: -1.2, aRx: -1.2, hz: s(t * 9) * .14, bz: .12 }); mix(F, k, { open: .7, smile: -.9, browT: .9, lid: .35, wide: .7 }); },
  grump(P, F, t, k) { mix(P, k, { hy: -.7, hx: -.08, aLx: -1.1, aRx: -1.1, aLz: -.75, aRz: .75, bz: 0 }); mix(F, k, { smile: -1, lid: .35, browT: -1, brow: -.5, wide: .35 }); },
  dizzy(P, F, t, k) { mix(P, k, { hz: s(t * 5) * .3, hx: Math.cos(t * 5) * .2, bz: s(t * 5 + 1) * .14, aLz: .8, aRz: -.8 }); mix(F, k, { open: .3, tongue: 1, smile: .1, lid: .4, pupil: .24 }); },
  faint(P, F, t, k, p, u) { const d = u < .78 ? ease(clamp(t / .45)) : 1 - ease(clamp((u - .78) / .2)); P.rx = -1.45 * d; P.y = .30 * d; P.z = .35 * d; mix(P, d, { aLz: 1.3, aRz: -1.3, lLx: s(t * 13) * .12 * (u > .5 ? 1 : 0) - .3, lRx: -.3 }); mix(F, d, { open: .3, tongue: 1, lid: 1, smile: 0 }); },
  wave(P, F, t, k) { mix(P, k, { aRz: -2.5, eRz: s(t * 13) * .55, hz: -.12 }); mix(F, k, { open: .5, smile: 1, wide: .7, brow: .7 }); },
  shrug(P, F, t, k) { mix(P, k, { aLx: -.8, aRx: -.8, aLz: .9, aRz: -.9, hz: .22, y: .04 }); mix(F, k, { smile: -.1, brow: 1, wide: .4 }); },
  yes(P, F, t, k) { mix(P, k, { hx: s(t * 10) * .24 }); mix(F, k, { smile: 1, open: .25 }); }, no(P, F, t, k) { mix(P, k, { hy: s(t * 9) * .5 }); mix(F, k, { smile: -.5, browT: -.3 }); },
  think(P, F, t, k) { mix(P, k, { aRx: -1.75, aRz: .35, hz: .17, hx: -.1 }); mix(F, k, { smile: -.1, wide: .3, brow: .8, lid: .12 }); },
  phone(P, F, t, k) { mix(P, k, { aRx: -2.1, aRz: .25, eRx: -.5, hz: -.12 }); }, listen(P, F, t, k) { mix(P, k, { aLx: -2.0, aLz: -.1, hz: .2, hy: .2, earL: -.4, earR: -.4 }); mix(F, k, { smile: .5, brow: .9, pupil: .66 }); },
  yawn(P, F, t, k, p, u) { const o = s(u * Math.PI); mix(P, k, { hx: -.3 * o, aRx: -1.6 * o, aRz: .3, sy: 1 + .05 * o }); mix(F, k, { open: o, wide: .5, smile: 0, lid: .5 + .5 * o }); },
  stretch(P, F, t, k, p, u) { const o = s(u * Math.PI); mix(P, k, { aLz: 2.8 * o, aRz: -2.8 * o, sy: 1 + .13 * o, hx: -.2 * o }); mix(F, k, { lid: .9, open: .35 * o, smile: .8 }); },
  scratch(P, F, t, k) { mix(P, k, { lLx: -1.2 + s(t * 32) * .25, hz: -.35, bz: -.12, earL: s(t * 32) * .6 }); mix(F, k, { lid: .7, smile: .9, low: .4 }); },
  shake(P, F, t, k) { const w = s(t * 34); mix(P, k, { hy: w * .55, by: -w * .4, bz: w * .1, earL: w, earR: -w, tail: w * .8, aLz: .7, aRz: -.7 }); mix(F, k, { lid: 1, smile: .1 }); },
  sneeze(P, F, t, k, p, u) { if (u < .6) { const o = u / .6; mix(P, k, { hx: -.45 * o, bx: -.1 * o, sy: 1 + .06 * o }); mix(F, k, { open: .75 * o, lid: .8 * o, smile: 0, wide: .4, brow: 1 }); } else { mix(P, k, { hx: .55, bx: .25, sy: .9, aLx: -.8, aRx: -.8 }); mix(F, k, { open: .25, lid: 1, wide: .9, smile: -.3 }); } },
  fart(P, F, t, k, p, u) { mix(P, k, u < .45 ? { bx: .35, hx: -.3, rz: .12, lLx: -.35 } : { bx: .28, hx: -.2, y: .05 * abs(s(t * 40)), rz: .1 }); mix(F, k, u < .45 ? { lid: .75, smile: -.2, wide: .3, browT: -.6 } : { lid: .15, smile: 1, open: .25, brow: 1, pupil: .4 }); },
  burp(P, F, t, k, p, u) { mix(P, k, { hx: -.22, sy: 1.05, aRx: -1.2, aRz: .5 }); mix(F, k, { open: u > .25 && u < .75 ? .95 : .1, wide: .55, smile: .4, lid: .5 }); },
  cry(P, F, t, k) { mix(P, k, { aLx: -2, aRx: -2, aLz: -.5, aRz: .5, hx: .15, br: s(t * 18) * .02 }); mix(F, k, { open: .65, smile: -1, lid: .75, browT: 1, wide: .75 }); },
  scare(P, F, t, k) { mix(P, k, { y: t < .3 ? s(t / .3 * Math.PI) * .5 : 0, hx: -.1, bz: s(t * 40) * .02, aLz: 1.6, aRz: -1.6, earL: -1, earR: -1, sy: 1.06 }); mix(F, k, { open: .8, smile: -.6, wide: .45, pupil: .2, brow: 1.2 }); },
  sit(P, F, t, k) { mix(P, k, { y: -.13, lLx: -1.25, lRx: -1.25, lLz: .2, lRz: -.2, bx: .02 }); },
  toilet(P, F, t, k) { MOVES.sit(P, F, t, k); P.y = lerp(P.y, .42, k); P.z = lerp(P.z, -.35, k); mix(P, k, { bx: .16, aLx: -.8, aRx: -.8, br: s(t * 22) * .008 }); mix(F, k, { lid: .7, smile: s(t * 1.7) > .2 ? .7 : -.4, browT: -.5, wide: .35 }); },
  sleep(P, F, t, k) { mix(P, k, { y: -.10, lLx: -1.2, lRx: -1.2, bx: .16, hx: .30 + s(t * 1.3) * .035, hz: .22, aLx: -.75, aRx: -.75, aLz: -.3, aRz: .3, ears: .6, br: s(t * 1.3) * .03, tail: .5 }); Object.assign(F, MOODS.sleep, { open: .06 + .10 * Math.max(0, s(t * 1.3)) }); },
  bath(P, F, t, k) { mix(P, k, { aLz: 1.7 + s(t * 5) * .3, aRz: -1.7 - s(t * 5 + 1) * .3, hz: s(t * 2.5) * .12 }); mix(F, k, { lid: .7, low: .5, smile: 1, open: .25 }); },
  hug(P, F, t, k) { mix(P, k, { aLx: -1.4, aRx: -1.4, aLz: -.9, aRz: .9, hz: .22, bz: s(t * 2.4) * .08 }); mix(F, k, { lid: 1, low: .6, smile: 1, wide: .65 }); },
  run(P, F, t, k, p) { const w = t * (p.runV || 15), c = s(w); mix(P, k, { lLx: c * 1.15, lRx: -c * 1.15, aLx: -c * 1.3 - .3, aRx: c * 1.3 - .3, eLx: -.7, eRx: -.7, y: abs(Math.cos(w)) * .13, bx: .17, hx: -.1, bz: c * .05, tail: c * .4, ears: .25 }); mix(F, k, { smile: 1, open: .3, brow: .4 }); },
  walk(P, F, t, k) { const w = t * 9, c = s(w); mix(P, k, { lLx: c * .7, lRx: -c * .7, aLx: -c * .7, aRx: c * .7, y: abs(Math.cos(w)) * .06, bz: c * .06, hz: -c * .05 }); },
  fly(P, F, t, k) { mix(P, k, { y: .5 + s(t * 2) * .18, aLz: 1.5 + s(t * 6) * .3, aRz: -1.5 - s(t * 6) * .3, lLx: s(t * 4) * .3, lRx: -s(t * 4) * .3, wing: s(t * 22) * .8, rz: s(t * 1.4) * .12 }); mix(F, k, { open: .5, smile: 1, brow: .8 }); },
  dance0(P, F, t, k) { const w = t * Math.PI * 2 * 1.0, c = s(w); mix(P, k, { x: c * .16, bz: c * .14, hz: -c * .16, aLz: 1.1 + c * .9, aRz: -1.1 + c * .9, aLx: -.5, aRx: -.5, y: abs(s(w)) * .12, lLx: c * .4, lRx: -c * .4, tail: c * .7 }); mix(F, k, { open: .35, smile: 1, wide: .7, low: .3, brow: .5 }); },
  dance1(P, F, t, k) { const b = t * 4, i = Math.floor(b) % 4, u = b % 1, e = ease(clamp(u * 3)); mix(P, k, { aLz: [2.6, .2, 1.4, 1.4][i] * e, aRz: -[.2, 2.6, 1.4, 1.4][i] * e, hy: [.4, -.4, 0, 0][i], sy: 1 - .1 * (1 - e), y: i > 1 ? s(u * Math.PI) * .2 : 0, bz: [.16, -.16, .06, -.06][i] }); mix(F, k, { open: i > 1 ? .5 : .1, smile: 1, wide: .7 }); if (i === 3) F.wink = 1; },
  dance2(P, F, t, k) { const w = t * Math.PI * 4, c = s(w); mix(P, k, { by: s(w / 2) * .5, hy: -s(w / 2) * .4, aLx: -1.2 + c * .5, aRx: -1.2 - c * .5, eLx: -.6, eRx: -.6, sy: 1 - abs(c) * .09, lLz: .25, lRz: -.25 }); mix(F, k, { smile: 1, lid: .4, browT: -.4 }); },
  dance3(P, F, t, k) { P.spin = t * 7 * k; mix(P, k, { rx: 0, aLz: 1.7, aRz: -1.7, lLx: .9, y: .1 + abs(s(t * 7)) * .1 }); mix(F, k, { open: .7, smile: 1, star: 1 }); },
  kick(P, F, t, k, p, u) { const o = s(clamp(u * 1.6) * Math.PI); mix(P, k, { lRx: u < .25 ? .9 : -1.5 * o, bx: -.18 * o, aLz: 1.2, aRz: -1.2, by: .3 * o }); mix(F, k, { open: .4, smile: 1, browT: -.5 }); },
  dive(P, F, t, k, p) { const d = p.diveDir || 1; mix(P, k, { x: d * .9, rz: -d * .9, y: .35, aLz: 2.4, aRz: -2.4 }); mix(F, k, { open: .7, brow: 1 }); },
};
