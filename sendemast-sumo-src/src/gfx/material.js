// Ein physikalisch basiertes Material fuer alles: Farbe, Rauheit, Metall, Leuchten und Oberflaechenart kommen je Punkt aus dem Modell.
import * as THREE from 'three';
const C = (r, g, b) => new THREE.Color(r, g, b);
export const U = { uZeit: { value: 0 }, uSonne: { value: new THREE.Vector3(.4, .8, .4).normalize() }, uSonneF: { value: C(3, 2.8, 2.4) }, uOben: { value: C(.5, .65, .9) }, uUnten: { value: C(.3, .25, .2) }, uRand: { value: C(1, .9, .8) }, uNebel: { value: C(.7, .8, .9) }, uNebelT: { value: C(.8, .85, .9) }, uNebelR: { value: new THREE.Vector4(30, 160, -30, -6) }, uNass: { value: 0 }, uSchnee: { value: 0 }, uDetail: { value: null }, uStrich: { value: null }, uWind: { value: new THREE.Vector3(1, 0, 0) }, uLicht: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 0, 0)) }, uLichtF: { value: Array.from({ length: 4 }, () => C(0, 0, 0)) } };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function tex(N, f, srgb) { const d = new Uint8Array(N * N * 4); f(d, N); const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
function rausch(n, R) { const g = Float32Array.from({ length: n * n }, R); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g[(j % n) * n + i % n], b = g[(j % n) * n + (i + 1) % n], c = g[((j + 1) % n) * n + i % n], e = g[((j + 1) % n) * n + (i + 1) % n]; return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v; }; }
/** Gitter mit verwackelten Punkten: liefert Abstand zum naechsten und zweitnaechsten Punkt und dessen Zufallszahl */
function zellen(n, R, wack = 1) { const p = Array.from({ length: n * n }, () => [(R() - .5) * wack + .5, (R() - .5) * wack + .5, R()]); return (x, y) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, r = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const q = p[((j + v + n) % n) * n + (i + u + n) % n], d = Math.hypot(i + u + q[0] - x, j + v + q[1] - y); if (d < a) { b = a; a = d; r = q[2]; } else if (d < b) b = d; } return [a, b, r]; }; }
export function baueTexturen() {
  if (U.uDetail.value) return; const R = rng(77), a = [16, 32, 64, 128].map(n => rausch(n, R)), po = zellen(56, R), sc = (x, y) => { const n = 20; let m = 0, r = 0; for (let j = 2; j >= -1; j--) { const J = Math.floor(y * n) + j, o = ((J % 2) + 2) % 2 * .5, I = Math.floor(x * n - o + .5), u = x * n - o - I, v = y * n - J, d = Math.hypot(u, (v - .75) * .62) / .66; if (v < .78 && d < 1) { m = (1 - d) ** .5 * .75 + .25; r = ((I * 7 + J * 13) % 5 + 5) % 5 / 5; break; } } return [m, r]; }, st = [6, 12, 24, 48, 96].map(n => rausch(n, R)), strand = zellen(60, R, .9), kl = rausch(9, R), kl2 = rausch(21, R);
  // R Haut (Poren, Faeltchen) · G Gewebe · B Schuppen · A Stein
  U.uDetail.value = tex(512, (d, N) => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, k = (j * N + i) * 4, p = po(x, y), s = sc(x, y); d[k] = 255 * Math.min(1, .35 + .45 * Math.min(1, p[0] * 1.3) + .2 * a[2](x, y)); const u = Math.sin(x * N * Math.PI / 8), v = Math.sin(y * N * Math.PI / 8), ch = ((i >> 3) + (j >> 3)) & 1; d[k + 1] = 255 * (.35 + .5 * Math.abs(ch ? u : v) + .15 * a[3](x, y)); d[k + 2] = 255 * Math.min(1, s[0] * (.8 + .2 * s[1])); d[k + 3] = 255 * (st[0](x, y) * .3 + st[1](x, y) * .25 + st[2](x, y) * .2 + st[3](x, y) * .15 + st[4](x, y) * .1); } });
  U.uStrich.value = tex(512, (d, N) => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, k = (j * N + i) * 4, s = strand(x, y); d[k] = 255 * Math.max(0, 1 - s[0] * 1.45); d[k + 1] = 255 * s[2]; d[k + 2] = 255 * (kl(x, y) * .65 + kl2(x, y) * .35); d[k + 3] = 255; } });
}
export const GEM = `
uniform float uZeit;uniform vec3 uSonne,uSonneF,uOben,uUnten,uRand,uNebel,uNebelT;uniform vec4 uNebelR;uniform vec4 uLicht[4];uniform vec3 uLichtF[4];
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 hsv(vec3 c,float h,float s,float v){const vec3 k=vec3(.57735);float a=cos(h*6.2832),b=sin(h*6.2832);c=c*a+cross(k,c)*b+k*dot(k,c)*(1.-a);float l=dot(c,vec3(.3,.59,.11));return max(mix(vec3(l),c,s)*v,0.);}
vec3 nebel(vec3 c,vec3 p){float d=distance(cameraPosition,p);float f=smoothstep(uNebelR.x,uNebelR.y,d);vec3 v=normalize(p-cameraPosition);float s=pow(max(dot(v,uSonne),0.),6.);vec3 n=uNebel+uSonneF*.10*s;float l=1.-smoothstep(uNebelR.z,uNebelR.w,p.y);return mix(mix(c,uNebelT,l*.9),n,f*.94);}
vec3 punkte(vec3 p,vec3 N){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 d=uLicht[i].xyz-p;float r=length(d);float a=max(0.,1.-r/max(uLicht[i].w,.01));s+=uLichtF[i]*a*a*max(0.,dot(N,d/max(r,.01))*.7+.3);}return s;}
`;
const FIGP = `uniform vec3 uStoff,uGlueh;uniform vec4 uFarb,uBlitz;uniform float uEis,uPuls;
vec3 faerb(vec3 c,float w){vec3 q=hsv(c,uFarb.x,uFarb.y,uFarb.z);if(uFarb.w>.5){float l=dot(c,vec3(.35,.55,.1));q=vec3(1.,.62,.17)*(.12+1.2*l);}return mix(c,q,w);}
`;
/** o: figur (Uniforms), instanz (Farbe je Instanz), wind (Staerke), seite, eigen {pars, farbe, uniforms, key, vpars, vert} */
export function stoffMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ side: o.seite ?? THREE.FrontSide, transparent: !!o.klar, depthWrite: !o.klar }), F = o.figur, X = o.eigen || {}; m.defines = { STANDARD: '' }; if (F) m.defines.FIGUR = 1; if (o.instanz) m.defines.INST = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, F || {}, X.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aC,aM;attribute float aK;varying vec4 vC,vM;flat varying float vK;varying float vT;varying vec3 vO,vOn,vW;uniform float uZeit;uniform vec3 uWind;
#ifdef INST
attribute vec3 aF;varying vec3 vF;
#endif
${X.vpars || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
vC=aC;vM=aM;vK=aK;vT=step(7.5,aK);vO=position;vOn=normal;
#ifdef INST
vF=aF;
#endif
${o.wind ? `{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float k=${o.wind.toFixed(3)}*transformed.y*transformed.y;transformed.xz+=uWind.xz*k*(.6+.4*sin(uZeit*2.1+ip.x*.7+ip.z*.5))+vec2(sin(uZeit*1.3+ip.x),cos(uZeit*1.6+ip.z))*k*.35;}` : ''}
${X.vert || ''}`).replace('#include <project_vertex>', `#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vW=(modelMatrix*q).xyz;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vC,vM;flat varying float vK;varying float vT;varying vec3 vO,vOn,vW;uniform sampler2D uDetail;uniform float uNass,uSchnee;
#ifdef INST
varying vec3 vF;
#endif
${GEM}${F ? FIGP : ''}${X.pars || ''}
vec4 tri(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(uDetail,p.zy*s)*w.x+texture2D(uDetail,p.xz*s)*w.y+texture2D(uDetail,p.xy*s)*w.z;}
`).replace('#include <color_fragment>', `
float art=mod(vK+.5,8.);art=floor(art);vec3 grund=lin(vC.rgb);float ao=vC.a,rau=vM.x,met=vM.y,emi=vM.z;float hoehe=0.;vec3 gN=normalize(vOn);
#ifdef FIGUR
if(vT>.004)grund*=mix(vec3(1.),uStoff,vT);else{float mx=max(grund.r,max(grund.g,grund.b)),mn=min(grund.r,min(grund.g,grund.b));grund=faerb(grund,step(met,.5)*step(emi,.5)*(uFarb.w>.5?step(.5,art)*step(art,5.5):smoothstep(.2,.5,(mx-mn)/(mx+.001))*step(.5,art)));}
#endif
#ifdef INST
grund*=vF;
#endif
if(art==1.){vec4 t=tri(vO,gN,2.6);hoehe=t.r*.0045;grund*=.86+.24*t.r;rau=clamp(rau+.18*(t.r-.6),.1,1.);}
else if(art==2.){vec4 t=tri(vO,gN,6.5);hoehe=t.g*.0032;grund*=.74+.36*t.g;}
else if(art==3.){vec4 t=tri(vO,gN,3.5);hoehe=t.g*.005+t.a*.004;grund*=.62+.5*t.g*t.a+.15;}
else if(art==4.){vec4 t=tri(vO,gN,1.35);hoehe=t.b*.012;grund*=.5+.62*t.b;rau=mix(.75,rau,t.b);}
else if(art==5.){vec4 t=tri(vO,gN,.9),q=tri(vO,gN,3.1);hoehe=t.a*.05+q.a*.018;grund*=.55+.85*t.a*(.6+.8*q.a);rau=clamp(rau-.2*q.a+.1,.3,1.);}
else if(art==6.){vec4 t=tri(vO*vec3(1.,.25,1.),gN,5.);hoehe=t.a*.006;grund*=.7+.55*t.a;rau+=.2*(t.a-.4);}
else if(art==7.){vec4 t=tri(vO,gN,1.7);hoehe=t.r*.005+t.a*.006;grund*=.8+.35*t.a;}
${X.farbe || ''}
diffuseColor=vec4(grund,opacity);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(rau,rau*.35,uNass*step(met,.5)*.6),.03,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(hoehe!=0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float lm=(length(sx)+length(sy))*.6;float hx=clamp(dFdx(hoehe),-lm,lm),hy=clamp(dFdy(hoehe),-lm,lm);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*(gl_FrontFacing?1.:-1.);float nah=1.-smoothstep(6.,26.,length(vViewPosition));vec3 g=sign(dt)*(hx*r1+hy*r2)*nah;normal=normalize(abs(dt)*normal-g);}
vec3 wN=normalize((vec4(normal,0.)*viewMatrix).xyz);${X.normal || ''}`)
      .replace('#include <aomap_fragment>', `float aoD=mix(.35,1.,ao);reflectedLight.indirectDiffuse*=mix(vec3(ao),pow(vec3(ao),vec3(1.)-.5*material.diffuseColor),.7);reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=aoD;reflectedLight.directSpecular*=aoD;
{vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(wN,V),0.),3.5);reflectedLight.indirectSpecular+=uRand*fr*ao*(.35+.65*max(0.,wN.y*.5+.5))*${F ? '.55' : '.12'};reflectedLight.indirectDiffuse+=material.diffuseColor*punkte(vW,wN)*ao;}`)
      .replace('#include <opaque_fragment>', `
outgoingLight+=grund*emi*${F ? '3.2*uPuls' : '4.5'};
#ifdef FIGUR
{float fr=pow(1.-max(dot(wN,normalize(cameraPosition-vW)),0.),2.);if(uEis>0.){float l=dot(outgoingLight,vec3(.33));outgoingLight=mix(outgoingLight,vec3(.45,.8,1.)*(l*.9+.12)+fr*vec3(.5,.9,1.3),uEis);}outgoingLight+=uGlueh*(.15+1.4*fr);outgoingLight=mix(outgoingLight,uBlitz.rgb,uBlitz.a);}
#endif
${X.licht || ''}
outgoingLight=nebel(min(outgoingLight,vec3(9.)),vW);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'wk' + [!!F, o.wind || 0, !!o.instanz, X.key || ''].join('_'); return m;
}
/** Fell aus durchscheinenden Schalen; jede Schale zeigt die Haare auf ihrer Hoehe */
export function fellMat(F) {
  const m = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: true });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, F);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC,aM;attribute float aS;varying vec4 vC;varying vec3 vO,vOn,vW,vHn;varying float vS,vL;uniform float uLang,uZeit;uniform vec3 uWeh,uWind;')
      .replace('#include <begin_vertex>', `vec3 transformed=position;vC=aC;vS=aS;vL=aM.w;vO=position;vOn=normal;{float L=uLang*aM.w,h=aS;vec3 kamm=vec3(0.,-.75,-.12)+uWeh+uWind*.10*sin(uZeit*2.3+position.x*4.+position.y*5.);kamm-=normal*dot(kamm,normal);transformed+=(normal*h+kamm*h*h*.8)*L;}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vHn=(vec4(transformedNormal,0.)*viewMatrix).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vC;varying vec3 vO,vOn,vW,vHn;varying float vS,vL;uniform sampler2D uStrich;${GEM}${FIGP}`)
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace(/vec3 outgoingLight = [^;]+;/, `
vec3 a=abs(vOn);float dn=max(a.x,max(a.y,a.z));vec2 uv=dn==a.x?vO.zy:(dn==a.y?vO.xz:vO.xy);vec4 t=texture2D(uStrich,uv*2.1);
float hs=mix(.5,1.,t.g)*mix(.62,1.08,t.b);float w=t.r-(vS/hs)*.80;float al=smoothstep(-.06,.16,w)*(1.-.45*vS);if(vL<.03||al<.05)discard;
vec3 N=normalize(vHn),V=normalize(cameraPosition-vW);vec3 g=lin(vC.rgb);{float mx=max(g.r,max(g.g,g.b)),mn=min(g.r,min(g.g,g.b));g=faerb(g,uFarb.w>.5?1.:smoothstep(.2,.5,(mx-mn)/(mx+.001)));}
g*=(.80+.40*t.g)*(.84+.3*t.b)*mix(.40,1.12,vS);float sh=getShadowMask();float nl=dot(N,uSonne);float wr=max(0.,(nl+.35)/1.35);
vec3 T=normalize(vec3(0.,-1.,0.)+N*.8);vec3 H=normalize(uSonne+V);float th=dot(T,H);float sp=pow(sqrt(max(0.,1.-th*th)),34.);float fr=pow(1.-max(dot(N,V),0.),3.);
vec3 outgoingLight=g*(mix(uUnten,uOben,N.y*.5+.5)*vC.a+uSonneF*wr*sh*.3183*mix(.5,1.,vC.a)+punkte(vW,N));outgoingLight+=uSonneF*sp*.05*sh*wr*vS*(.4+g)+uRand*fr*vC.a*(.10+.5*g)*vS*(.4+.6*max(0.,N.y*.5+.5));outgoingLight+=uSonneF*g*pow(max(dot(-V,uSonne),0.),4.)*fr*vS*.35*sh;
if(uEis>0.){float l=dot(outgoingLight,vec3(.33));outgoingLight=mix(outgoingLight,vec3(.45,.8,1.)*(l*.9+.12)+fr*vec3(.5,.9,1.3),uEis);}outgoingLight+=uGlueh*(.15+1.4*fr);outgoingLight=mix(outgoingLight,uBlitz.rgb,uBlitz.a);outgoingLight=nebel(outgoingLight,vW);diffuseColor.a=al;`);
  }; m.customProgramCacheKey = () => 'wkfell'; return m;
}
