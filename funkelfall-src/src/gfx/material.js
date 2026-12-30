// Gemeinsames Spielzeug-Shading: weiches Licht, farbige Schatten, Randlicht, Glanz und Nebel aus dem Himmel.
import * as THREE from 'three';
export const U = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(-.45, .8, -.4).normalize() }, uSunCol: { value: new THREE.Color(1, .95, .85) },
  uSky: { value: new THREE.Color(.5, .7, 1) }, uGnd: { value: new THREE.Color(.4, .5, .4) }, uShade: { value: new THREE.Color(.45, .5, .85) },
  uRim: { value: new THREE.Color(1, 1, 1) }, uFog: { value: new THREE.Color(.7, .85, 1) }, uFogLow: { value: new THREE.Color(.8, .9, 1) },
  uFogR: { value: new THREE.Vector4(30, 130, -14, -2) }, uHero: { value: new THREE.Vector3(0, -99, 0) }, uWind: { value: 1 }, uGlow: { value: 1 }, uLamp: { value: new THREE.Vector4(1, .85, .6, 0) }, uCut: { value: 0 }, uExp: { value: 1 },
};
const VP = `
attribute vec4 aCol; attribute float aAo; varying vec4 vCol; varying float vAo; varying vec3 vWP; varying vec3 vWN; varying vec3 vOP;
#ifdef FF_TINT
attribute vec4 aTint; varying vec4 vTint;
#endif
uniform float uTime; uniform vec3 uHero; uniform float uWind;
`;
const FP = `
varying vec4 vCol; varying float vAo; varying vec3 vWP; varying vec3 vWN; varying vec3 vOP;
#ifdef FF_TINT
varying vec4 vTint;
#endif
uniform float uTime, uGlow; uniform vec3 uSun, uSunCol, uSky, uGnd, uShade, uRim, uFog, uFogLow; uniform vec4 uFogR; uniform vec4 uFlash; uniform vec3 uEmi, uHero; uniform vec4 uLamp; uniform float uCut, uExp;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 toonLight(vec3 base,vec3 N,vec3 V,float ao,float mt,float sh){
 float nl=dot(N,uSun);float w=smoothstep(-.18,.62,nl)*sh;
 vec3 amb=mix(uGnd,uSky,N.y*.5+.5);
 vec3 aoc=mix(uShade*.55,vec3(1.),smoothstep(0.,1.,ao));
 vec3 c=base*uExp*(amb*aoc*.74+uSunCol*w*.80*mix(.75,1.,ao));
 c+=base*uShade*(1.-w)*.10;
 float fr=pow(1.-max(dot(N,V),0.),3.);
 c+=uRim*fr*(.10+.24*max(N.y*.5+.5,0.))*ao*mix(.6,1.,sh);
 float gl=clamp(mt*2.,0.,1.)*step(mt,.505);
 vec3 H=normalize(uSun+V);float sp=pow(max(dot(N,H),0.),mix(18.,90.,gl));
 c+=uSunCol*sp*gl*(.25+.55*sh)+uSky*gl*fr*.35;
 float em=clamp((mt-.505)*2.02,0.,1.);
 return c*(1.-.45*em)+base*em*(.35+.75*uGlow);
}
vec3 fogIt(vec3 c,vec3 wp){
 float d=distance(cameraPosition.xz,wp.xz);float f=smoothstep(uFogR.x,uFogR.y,d)*.92;
 float l=1.-smoothstep(uFogR.z,uFogR.w,wp.y);
 return mix(mix(c,uFogLow,l*.85),uFog,f);
}
`;
/** opts: skin, tint (Instanzfarbe), sway (Windbewegung), extra {vert, frag, pars, uniforms}, transparent */
export function toon(opts = {}) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: !!opts.transparent, side: opts.side ?? THREE.FrontSide, depthWrite: opts.depthWrite ?? true });
  m.defines = {}; if (opts.tint) m.defines.FF_TINT = 1; if (opts.sway) m.defines.FF_SWAY = 1; if (opts.cut) m.defines.FF_CUT = 1;
  m.flash = { value: new THREE.Vector4(1, 1, 1, 0) }; m.emi = { value: new THREE.Color(0, 0, 0) };
  const ex = opts.extra || {};
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uFlash: m.flash, uEmi: m.emi }, ex.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP + (ex.vpars || ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
 vCol=aCol;vAo=aAo;vOP=position;
#ifdef FF_TINT
 vTint=aTint;
#endif
 ${opts.sway ? `{vec3 ip=vec3(0.);
 #ifdef USE_INSTANCING
 ip=instanceMatrix[3].xyz;
 #endif
 float k=${opts.sway.toFixed(3)}*transformed.y*transformed.y;transformed.x+=sin(uTime*1.7+ip.x*.6+ip.z*.4)*k*uWind;transformed.z+=cos(uTime*1.3+ip.x*.5)*k*.6*uWind;
 ${opts.push ? 'vec3 dd=ip-uHero;float dl=length(dd.xz);if(dl<1.1&&abs(dd.y)<1.2){vec2 q=dd.xz/max(dl,.05)*(1.1-dl)*transformed.y*.9;transformed.xz+=q;}' : ''}}` : ''}
 ${ex.vert || ''}`)
      .replace('#include <worldpos_vertex>', `vec4 worldPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 worldPosition=instanceMatrix*worldPosition;
#endif
 worldPosition=modelMatrix*worldPosition;vWP=worldPosition.xyz;
 vWN=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FP + (ex.pars || ''))
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace(/vec3 outgoingLight = [^;]+;/, `vec3 N=normalize(vWN);
#ifndef FF_SWAY
if(!gl_FrontFacing)N=-N;
#endif
vec3 V=normalize(cameraPosition-vWP);vec3 base=lin(vCol.rgb);float mt=vCol.a,ao=vAo;float alpha=opacity;
#ifdef FF_CUT
 if(uCut>0.){vec3 A=uHero+vec3(0.,.8,0.)-cameraPosition;float L=length(A);A/=L;vec3 B=vWP-cameraPosition;float t=dot(B,A);float r=length(B-A*t);float nd=length(B);if(nd<2.6){float k2=1.-smoothstep(1.2,2.6,nd);if(k2>fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;}if(t<L-1.2&&vWP.y>uHero.y+.4){float k=(1.-smoothstep(.7,1.9,r))*uCut;float d4=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(k>d4)discard;}}
#endif
#ifdef FF_TINT
 base*=lin(vTint.rgb);
#endif
 ${ex.frag || ''}
 vec3 outgoingLight=toonLight(base,N,V,ao,mt,getShadowMask());float ld=distance(vWP,uHero+vec3(0.,1.,0.));outgoingLight+=base*uLamp.rgb*(uLamp.w*(1.-smoothstep(1.,9.5,ld))*(.55+.45*max(0.,dot(N,normalize(uHero+vec3(0.,1.4,0.)-vWP)))));outgoingLight+=uEmi*(.4+.6*pow(1.-max(dot(N,V),0.),2.));outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
 ${ex.post || ''}
 outgoingLight=fogIt(outgoingLight,vWP);diffuseColor.a=alpha;`);
  };
  m.customProgramCacheKey = () => 'ff' + JSON.stringify([opts.tint, opts.cut, opts.sway, opts.push, ex.key]);
  return m;
}
