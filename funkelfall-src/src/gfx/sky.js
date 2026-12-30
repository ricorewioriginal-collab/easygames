// Himmel wird einmal in eine Wuerfelkarte gemalt (danach fast kostenlos), Meer/Wolken/Lava sind eine Flaeche mit Kacheltextur.
import * as THREE from 'three';
import { U } from './material.js';
const V3 = a => new THREE.Vector3(...a), hex = h => new THREE.Color(h);
const NO = `float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+3.1;a*=.5;}return s;}`;
export function bakeSky(R, T, size = 512, dark = 0) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false, uniforms: { a: { value: hex(T.sky[0]) }, b: { value: hex(T.sky[1]) }, c: { value: hex(T.sky[2]) }, sun: { value: V3(T.sun).normalize() }, sc: { value: V3(T.sunCol) }, cl: { value: T.clouds }, st: { value: T.stars }, au: { value: T.aurora }, dk: { value: 1 - dark * .8 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c,sun,sc;uniform float cl,st,au,dk;${NO}
void main(){vec3 v=normalize(d);float y=v.y;vec3 col=mix(c,b,smoothstep(-.05,.28,y));col=mix(col,a,smoothstep(.2,.95,y));col=mix(col,mix(b,a,.35),smoothstep(-.04,-.5,y));
float sd=max(dot(v,sun),0.);col+=sc*(pow(sd,900.)*2.5+pow(sd,60.)*.28+pow(sd,7.)*.16);
if(st>0.){for(int k=0;k<2;k++){vec3 p=v*(k==0?70.:130.);vec3 i=floor(p);float h=h1(i+float(k)*17.);if(h>.965){vec3 o=vec3(h1(i+1.),h1(i+2.),h1(i+3.))*.5+.25;float r=length(p-i-o);col+=st*smoothstep(-.1,.25,y)*mix(vec3(1.,.85,.75),vec3(.75,.88,1.),h1(i+5.))*smoothstep(.16,0.,r)*(h-.96)*32.;}}
 float mw=exp(-pow(dot(v,normalize(vec3(.6,.5,-.62))),2.)*14.);col+=st*st*mw*fbm(v*5.)*vec3(.55,.35,.85)*smoothstep(0.,.3,y)*.8;}
if(au>0.){vec2 q=v.xz/max(y+.12,.05);for(int k=0;k<2;k++){float f=float(k);float w=abs(q.y*.55+sin(q.x*.9+f*2.)*.6+n3(vec3(q*.7,f))*1.2-.4-f*1.1);float s=exp(-w*3.2)*(.6+.4*n3(vec3(q.x*7.,f,1.)));col+=au*s*mix(vec3(.15,1.,.65),vec3(.55,.35,1.),smoothstep(.2,.8,y+f*.25))*smoothstep(.02,.35,y)*.6;}}
vec2 q=v.xz/(y+.18);if(y>-.02){float n=fbm(vec3(q*1.05,2.))+.22*fbm(vec3(q*4.,7.));float e=smoothstep(.62-cl*.12,.78-cl*.04,n);float l=smoothstep(.5,.95,fbm(vec3((q+sun.xz*.22)*1.05,2.))+.2);col=mix(col,mix(mix(vec3(1.),c,.25)*1.04+sc*.05,mix(b,c,.55),l),e*smoothstep(.0,.2,y)*.88);}
gl_FragColor=vec4(col*dk,1.);}` });
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false }), cam = new THREE.CubeCamera(.1, 10, rt), sc = new THREE.Scene(), box = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), m); sc.add(box); cam.update(R, sc); m.dispose(); box.geometry.dispose(); return rt;
}
let NT = null; function noiseTex() { // R,G = Wellen, B = Wolken, A = Zellen
  if (NT) return NT; const N = 256, d = new Uint8Array(N * N * 4), rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const grid = n => { const g = Float32Array.from({ length: n * n }, rnd); return (x, y) => { const fx = x * n, fy = y * n, i = Math.floor(fx), j = Math.floor(fy); let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g[(j % n) * n + i % n], b = g[(j % n) * n + (i + 1) % n], c = g[((j + 1) % n) * n + i % n], e = g[((j + 1) % n) * n + (i + 1) % n]; return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v; }; };
  const f = n => { const a = [n, n * 2, n * 4, n * 8].map(grid); return (x, y) => a[0](x, y) * .5 + a[1](x, y) * .27 + a[2](x, y) * .15 + a[3](x, y) * .08; }, A = f(8), B = f(6), C = f(4), cells = Array.from({ length: 40 }, () => [rnd(), rnd()]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, k = (j * N + i) * 4; let a = 9, b = 9; for (const c of cells) { let u = Math.abs(c[0] - x), v = Math.abs(c[1] - y); u = Math.min(u, 1 - u); v = Math.min(v, 1 - v); const e = Math.hypot(u, v); if (e < a) { b = a; a = e; } else if (e < b) b = e; } d[k] = A(x, y) * 255; d[k + 1] = B(x, y) * 255; d[k + 2] = C(x, y) * 255; d[k + 3] = Math.min(255, (b - a) * 1500); }
  NT = new THREE.DataTexture(d, N, N); NT.wrapS = NT.wrapT = THREE.RepeatWrapping; NT.magFilter = THREE.LinearFilter; NT.minFilter = THREE.LinearMipmapLinearFilter; NT.generateMipmaps = true; NT.needsUpdate = true; return NT;
}
export function makeSea(T, y) {
  const kind = { cloud: 0, water: 1, lava: 2 }[T.sea];
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: kind > 0, uniforms: { tx: { value: noiseTex() }, uTime: U.uTime, sun: U.uSun, sc: U.uSunCol, a: { value: hex(T.seaC[0]) }, b: { value: hex(T.seaC[1]) }, fog: U.uFog, fr: U.uFogR, hz: { value: hex(T.sky[2]) } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform sampler2D tx;uniform float uTime;uniform vec3 sun,sc,a,b,fog,hz;uniform vec4 fr;
void main(){vec3 V=normalize(cameraPosition-w);float d=distance(cameraPosition.xz,w.xz);vec2 p=w.xz;vec3 c;float al=1.;
${kind === 0 ? `vec4 n=texture2D(tx,p*.0085+vec2(uTime*.0016,0.));vec4 m=texture2D(tx,p*.026-vec2(uTime*.0022,uTime*.001));float h=n.b*.7+m.b*.38;vec4 s=texture2D(tx,(p+sun.xz*9.)*.0085+vec2(uTime*.0016,0.));float l=clamp((h-s.b*.7-m.b*.3)*2.2+.45,0.,1.);c=mix(b,a,l)+sc*l*.05;al=smoothstep(.42,.66,h)*.95;` : ''}
${kind === 1 ? `vec4 n=texture2D(tx,p*.021+vec2(uTime*.009,uTime*.004));vec4 m=texture2D(tx,p*.05-vec2(uTime*.008,-uTime*.006));vec3 N=normalize(vec3((n.r-.5)*.5+(m.g-.5)*.5,1.,(n.g-.5)*.5+(m.r-.5)*.5));float fe=pow(1.-max(dot(N,V),0.),3.);float dp=texture2D(tx,p*.006).b;c=mix(b,a,smoothstep(.3,.65,dp+.12*(n.b-.5)));c=mix(c,hz,fe*.55);vec3 H=normalize(sun+V);c+=sc*pow(max(dot(N,H),0.),180.)*1.6;float ce=texture2D(tx,p*.045+N.xz*.12+vec2(uTime*.004)).a;c+=(1.-smoothstep(.02,.16,ce))*.20*(1.-smoothstep(30.,90.,d));` : ''}
${kind === 2 ? `vec2 o=vec2(texture2D(tx,p*.012+uTime*.002).b)*.25;float ce=texture2D(tx,p*.017+o+vec2(uTime*.0035,0.)).a;float ce2=texture2D(tx,p*.041-o*.7-vec2(uTime*.004)).a;float n=texture2D(tx,p*.02-vec2(uTime*.003)).b;float hot=1.-smoothstep(.05,.5,ce);hot=max(hot,(1.-smoothstep(.03,.3,ce2))*.55);c=mix(b*.38,a*1.05,hot*hot*hot*.95+.06*n);c+=vec3(.16,.03,.0)*(.5+.5*sin(uTime*.7+n*9.));` : ''}
float f=smoothstep(fr.x*1.2,fr.y*1.15,d);c=mix(c,fog,f*.9);${kind ? 'al=1.-smoothstep(fr.y*1.5,fr.y*2.3,d);' : 'al=mix(al,1.,f*.6)*(1.-smoothstep(fr.y*1.4,fr.y*2.2,d));'}
gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}` });
  const g = new THREE.Mesh(new THREE.CircleGeometry(360, 40).rotateX(-Math.PI / 2), m); g.position.y = y; g.frustumCulled = false; g.renderOrder = kind ? -1 : 5; return g;
}
export function applyTheme(T, dark) {
  const k = dark ? .22 : 1; U.uExp.value = T.ex || 1; U.uSun.value.set(...T.sun).normalize(); U.uSunCol.value.set(...T.sunCol).multiplyScalar(dark ? .12 : 1); U.uSky.value.set(...T.amb).multiplyScalar(k); U.uGnd.value.set(...T.gnd).multiplyScalar(k); U.uShade.value.set(...T.shade).multiplyScalar(dark ? .5 : 1); U.uRim.value.set(...T.rim).multiplyScalar(dark ? .35 : 1);
  U.uFog.value.set(T.fogC).multiplyScalar(dark ? .1 : 1); U.uFogLow.value.set(T.fogLow).multiplyScalar(dark ? .12 : 1);
}
