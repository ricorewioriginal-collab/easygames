// Fahrzeug-Materialien: Mehrschichtlack mit Flakes, Folien, Lichtern, Straßenlampen-Spiegelungen
import * as THREE from 'three';
export const KIND = ['black', 'gloss', 'chrome', 'alu', 'carbon', 'dark', 'leather', 'accent', 'grey', 'floor', 'plate', 'brake', 'disc', 'mirror', 'dash', 'rim', 'tire', 'cap', 'bolt', 'wing', 'scoop', 'head', 'bk', 'turn', 'drl', 'rev', 'red', 'blue'];
const KD = { black: [.014, .014, .015, .55, 0], gloss: [.006, .006, .007, .10, 0], chrome: [.78, .78, .8, .10, 1], alu: [.45, .45, .47, .32, 1], carbon: [.028, .028, .031, .28, .2], dark: [.004, .004, .004, .9, 0], leather: [.02, .019, .019, .6, 0], accent: [.45, .02, .012, .5, 0], grey: [.09, .09, .095, .5, .3], floor: [.01, .01, .01, .95, 0], plate: [.72, .73, .70, .45, 0], brake: [.62, .012, .01, .3, 0], disc: [.34, .34, .35, .35, 1], mirror: [.6, .63, .66, .03, 1], dash: [.02, .06, .08, .3, 0], rim: [.35, .36, .38, .22, 1], tire: [.012, .012, .0125, .82, 0], cap: [.02, .02, .022, .2, .5], bolt: [.5, .5, .52, .3, 1], wing: [.02, .02, .022, .25, .2], scoop: [.02, .02, .022, .3, .2], head: [.7, .75, .8, .15, 0], bk: [.25, .004, .003, .2, 0], turn: [.35, .1, .01, .2, 0], drl: [.7, .75, .8, .15, 0], rev: [.6, .6, .62, .2, 0], red: [.4, .01, .01, .2, 0], blue: [.01, .03, .45, .2, 0] };
// weltweite Lampenreihe (fuer Spiegelungen auf dem Lack und Lichtkegel auf der Strasse)
export const LAMP = { uLampOn: { value: 0 }, uLampH: { value: 9 }, uLampGap: { value: 36 }, uLampCol: { value: new THREE.Color(1, .78, .5) }, uTime: { value: 0 }, uWet: { value: 0 } };
const V_HEAD = `attribute vec4 dat; varying float vAO; flat varying float vK; varying vec3 vO; varying vec3 vON; varying vec3 vW;\n`;
const V_MAIN = `vAO=dat.x/255.; vK=dat.y; vO=position; vON=normal; vW=(modelMatrix*vec4(position,1.)).xyz;\n`;
function hookVS(sh) { sh.vertexShader = V_HEAD + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + V_MAIN); }
const AO_FS = `float ao=mix(.06,1.,pow(clamp(vAO,0.,1.),1.15)); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=mix(.1,1.,smoothstep(.05,.75,vAO)); reflectedLight.directDiffuse*=mix(.35,1.,ao);\n`;
const LAMP_FS = `uniform float uLampOn,uLampH,uLampGap; uniform vec3 uLampCol; uniform vec4 uRoad;
vec3 lampRefl(vec3 P,vec3 R,float sharp){ if(uLampOn<.01||R.y<.06) return vec3(0.); float t=(uLampH-P.y)/R.y; vec2 Q=P.xz+R.xz*t; float al=dot(Q,uRoad.xy)+uRoad.z, ac=Q.x*uRoad.y-Q.y*uRoad.x-uRoad.w;
 float a=abs(fract(al/uLampGap+.5)-.5)*uLampGap, w=mix(2.2,.8,sharp), b=min(abs(ac-6.5),abs(ac+6.5)); float s=smoothstep(w*1.6,w*.4,a)*smoothstep(w*2.2,w*.5,b)*exp(-t*.02); return uLampCol*s*uLampOn; }\n`;
export function paintMaterial(tx, hi = true) {
  const m = hi ? new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: .035 }) : new THREE.MeshStandardMaterial();
  m.color.set(0xffffff); m.metalness = .6; m.roughness = .38; m.envMapIntensity = 1.1;
  const u = m.userData.u = { uC1: { value: new THREE.Color(.6, .01, .01) }, uC2: { value: new THREE.Color(.02, .02, .022) }, uC3: { value: new THREE.Color(1, 1, 1) }, uFin: { value: new THREE.Vector4(.55, .36, 1, 0) }, uLiv: { value: 0 }, uFl: { value: tx.flakes }, uDec: { value: tx.blank }, uBox: { value: new THREE.Vector4(-2, 2, 0, 1.2) }, uHW: { value: 1 }, uDirt: { value: 0 }, uRoad: { value: new THREE.Vector4(0, 1, 0, 0) }, uNoise: { value: tx.noise }, uUnder: { value: new THREE.Color(0, 0, 0) }, uDmg: { value: 0 }, ...LAMP };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u); hookVS(sh);
    sh.fragmentShader = `varying float vAO; flat varying float vK; varying vec3 vO; varying vec3 vON; varying vec3 vW; uniform vec3 uC1,uC2,uC3,uUnder; uniform vec4 uFin,uBox; uniform float uLiv,uHW,uDirt,uWet,uTime,uDmg; uniform sampler2D uFl,uDec,uNoise;\n` + LAMP_FS + `float gMet,gRgh,gFlk;
float band(float x,float a,float b){float w=fwidth(x)+1e-4;return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
vec4 livery(vec3 o,vec3 n){ float zz=(o.z-uBox.x)/(uBox.y-uBox.x), yy=(o.y-uBox.z)/(uBox.w-uBox.z), xx=o.x/uHW; float k=0.; int L=int(uLiv+.5); float ax=abs(xx);
 if(L==1){k=band(ax,.10,.36)*step(.15,n.y+.55);} else if(L==2){float c=.34+.30*zz+.10*sin(zz*5.);k=band(yy,c,c+.05+.10*zz)*step(.3,abs(n.x)); k=max(k,band(yy,c-.035,c-.02)*step(.3,abs(n.x)));}
 else if(L==3){float d=zz*1.4-yy*.55; float w=fwidth(d);k=smoothstep(.62-w,.62+w,d);k=max(k,band(d,.52,.57));k=max(k,band(d,.46,.48));}
 else if(L==4){k=band(xx,.12,.55); } else if(L==5){vec2 c=floor(vec2(o.z*7.+floor(o.y*7.)*.5,o.y*7.+o.x*3.));float h=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);k=step(h,smoothstep(.95,.1,zz)*.95);}
 else if(L==6){float q=texture2D(uNoise,vec2(o.z*.16+o.x*.07,o.y*.22+o.x*.12)).r; float w=fwidth(q);k=smoothstep(.5-w,.5+w,q);} else if(L==7){k=smoothstep(.15,.85,zz);} else if(L==8){float q=o.z*1.3+abs(o.x)*.9-o.y*.8;float f=abs(fract(q)-.5);float w=fwidth(q);k=smoothstep(.25-w,.25+w,f)*smoothstep(.75,.45,zz);}
 return vec4(uC3,k); }\n` + sh.fragmentShader;
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 vec3 oN=normalize(vON); vec3 c=uC1; gMet=uFin.x; gRgh=uFin.y; gFlk=uFin.x*uFin.z; float z2=step(.5,vK);
 vec3 VV=normalize(vViewPosition); float fz=pow(1.-clamp(dot(normalize(vNormal),VV),0.,1.),2.2);
 if(z2<.5){ vec4 lv=livery(vO,oN); c=mix(c,lv.rgb,lv.a); c=mix(c,uC2,uFin.w*fz); 
  if(abs(oN.x)>.45){ vec2 q=vec2((vO.z-uBox.x)/(uBox.y-uBox.x),(vO.y-uBox.z)/(uBox.w-uBox.z)); if(vO.x>0.)q.x=1.-q.x; vec4 d=texture2D(uDec,vec2(q.x,q.y*.5)); c=mix(c,d.rgb,d.a); gFlk*=1.-d.a; gMet*=1.-d.a*.9; }
  else if(oN.y>.4){ vec2 q=vec2(.5-vO.x/uHW*.5,(vO.z-uBox.x)/(uBox.y-uBox.x)); vec4 d=texture2D(uDec,vec2(q.x,.5+q.y*.5)); c=mix(c,d.rgb,d.a); gFlk*=1.-d.a; gMet*=1.-d.a*.9; } }
 else { c=uC2; vec2 w=vO.xz*vec2(90.,90.)+vO.y*60.; float t=step(.5,fract((floor(w.x)+floor(w.y))*.25)); float cb=(1.-smoothstep(.02,.06,max(c.r,max(c.g,c.b)))); float fd=1.-smoothstep(.3,1.2,max(fwidth(w.x),fwidth(w.y))); c*=1.-cb*.55*(t-.5)*2.*fd; gMet=.35;gRgh=.3;gFlk=0.; }
 float dn=texture2D(uNoise,vO.zy*.35+vO.x*.2).r; float dirt=clamp(uDirt*(1.35-vO.y*1.1)*(.4+dn),0.,1.); c=mix(c,vec3(.075,.06,.045),dirt*.85); gRgh=mix(gRgh,.9,dirt); gMet*=1.-dirt; gFlk*=1.-dirt;
 diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRgh;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMet;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { vec3 a=abs(vON); vec2 fuv=(a.y>a.x&&a.y>a.z)?vO.xz:(a.x>a.z?vO.zy:vO.xy); float ds=length(vViewPosition); float fa=gFlk*(1.-smoothstep(3.,14.,ds)); if(fa>.01){ vec3 f=texture2D(uFl,fuv*2.6).xyz*2.-1.; normal=normalize(normal+(f.x*vec3(1.,0.,0.)+f.y*vec3(0.,1.,0.))*.17*fa);} }`)
      .replace('#include <aomap_fragment>', AO_FS + (hi ? 'clearcoatSpecularIndirect*=mix(.08,1.,smoothstep(.05,.7,vAO))*(1.-dirt);clearcoatSpecularDirect*=1.-dirt;\n' : ''))
      .replace('#include <opaque_fragment>', `vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix), wV=normalize(cameraPosition-vW), wR=reflect(-wV,wN); float fr=.05+.95*pow(1.-clamp(dot(wN,wV),0.,1.),5.);
 vec3 lr=lampRefl(vW,wR,.6); outgoingLight+=lr*(fr*9.+c*gMet*1.6)*smoothstep(.1,.7,vAO)*(1.-dirt); outgoingLight+=uUnder*max(0.,-wN.y+.35)*exp(-max(0.,vO.y-.05)*5.)*1.2;\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'il-paint' + hi; return m;
}
export function trimMaterial(tx) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff }); const kc = [], km = [], ke = [];
  for (let i = 0; i < 32; i++) { const d = KD[KIND[i]] || KD.black; kc.push(new THREE.Vector4(d[0], d[1], d[2], d[3])); km.push(d[4]); ke.push(new THREE.Vector3()); }
  const u = m.userData.u = { uKC: { value: kc }, uKM: { value: km }, uKE: { value: ke }, uDirt: { value: 0 }, uRoad: { value: new THREE.Vector4(0, 1, 0, 0) }, uNoise: { value: tx.noise }, ...LAMP };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u); hookVS(sh);
    sh.fragmentShader = `varying float vAO; flat varying float vK; varying vec3 vO; varying vec3 vON; varying vec3 vW; uniform vec4 uKC[32]; uniform float uKM[32]; uniform vec3 uKE[32]; uniform float uDirt; uniform sampler2D uNoise;\n` + LAMP_FS + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n int K=int(vK+.5); vec4 kc=uKC[K]; float km=uKM[K]; vec3 c=kc.rgb;
 if(K==4||K==19||K==20){ vec2 w=vO.xz*80.+vO.y*50.; float t=step(.5,fract((floor(w.x)+floor(w.y))*.25)); float fd=1.-smoothstep(.3,1.2,max(fwidth(w.x),fwidth(w.y))); c*=1.+.9*(t-.5)*fd; }
 if(K==21||K==22||K==24){ c*=.7+.6*step(.5,fract(vO.x*55.))*(1.-smoothstep(4.,12.,length(vViewPosition))); }
 float dirt=clamp(uDirt*(1.2-vO.y)*(.4+texture2D(uNoise,vO.zy*.35).r),0.,1.)*step(vK,20.5)*step(length(vO),3.5); c=mix(c,vec3(.075,.06,.045),dirt*.8); diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(kc.a,.9,dirt);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=km*(1.-dirt);')
      .replace('#include <aomap_fragment>', AO_FS)
      .replace('#include <opaque_fragment>', `vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix), wV=normalize(cameraPosition-vW); outgoingLight+=lampRefl(vW,reflect(-wV,wN),.4)*(kc.rgb*km*2.+.25*(1.-kc.a))*smoothstep(.1,.7,vAO)*(1.-dirt)+uKE[K];\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'il-trim'; return m;
}
export function glassMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: .03, metalness: 0, transparent: true, opacity: .42, envMapIntensity: 1.6, depthWrite: false, side: THREE.FrontSide });
  const u = m.userData.u = { uRoad: { value: new THREE.Vector4(0, 1, 0, 0) }, ...LAMP };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); hookVS(sh); sh.fragmentShader = `varying float vAO; varying vec3 vW;\n` + LAMP_FS + sh.fragmentShader.replace('#include <opaque_fragment>', `vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix), wV=normalize(cameraPosition-vW), wR=reflect(-wV,wN); float fr=.06+.94*pow(1.-clamp(abs(dot(wN,wV)),0.,1.),5.);
 vec3 sp=totalSpecular*1.4+lampRefl(vW,wR,.8)*(fr*8.+.4); diffuseColor.a=clamp(diffuseColor.a+dot(sp,vec3(.4))+fr*.5,0.,1.); outgoingLight=(totalDiffuse*opacity+sp)/max(diffuseColor.a,.01);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'il-glass'; return m;
}
export const LICHT = { head: 21, bk: 22, turn: 23, drl: 24, rev: 25, red: 26, blue: 27, dash: 14 };
