// Funken, Staub, Ringe: ein einziger Zeichenaufruf fuer alle Teilchen.
import * as THREE from 'three';
import { U } from './material.js';
const c0 = new THREE.Color(); const cc = {}; const col = h => cc[h] || (cc[h] = new THREE.Color(h));
export class Fx {
  constructor(max = 420) {
    this.n = max; this.P = Array.from({ length: max }, () => ({ l: 0 })); this.i = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage); this.c = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('a', this.a); g.setAttribute('b', this.b); g.setAttribute('c', this.c); g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: {}, vertexShader: 'attribute vec4 a,b;attribute vec3 c;varying vec2 q;varying vec3 vc;varying vec4 vb;void main(){q=position.xy;vc=c;vb=b;vec4 p=viewMatrix*vec4(a.xyz,1.);float s=sin(b.x),k=cos(b.x);p.xy+=mat2(k,s,-s,k)*position.xy*a.w;gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying vec2 q;varying vec3 vc;varying vec4 vb;void main(){float r=length(q),a=0.;int s=int(vb.y+.5);vec3 c=vc;if(s==0)a=smoothstep(1.,.75,r);else if(s==1){a=exp(-r*r*4.)-.018;}else if(s==2){float t=abs(mod(atan(q.x,q.y)+.62832,1.256637)-.62832);a=1.-smoothstep(-.1,0.,dot(r*vec2(cos(t),sin(t))-vec2(1.,0.),vec2(.4667,.8844)));c=mix(c,vec3(1.),.4*(1.-r));}else if(s==3){a=smoothstep(1.,.93,r)*smoothstep(.72,.84,r);}else if(s==4){a=smoothstep(1.,.6,length(q*vec2(1.,2.1)));}else if(s==5){a=smoothstep(1.,.0,abs(q.x)*9.)*smoothstep(1.,.2,abs(q.y));}else{a=smoothstep(1.,.92,r)*(.16+.8*smoothstep(.55,1.,r));a+=.8*smoothstep(.22,.1,length(q-vec2(-.4,.42)));}a=clamp(a,0.,1.)*vb.z;if(a<.004)discard;gl_FragColor=vec4(c*a,a*vb.w);
#include <colorspace_fragment>
}` })); this.m.frustumCulled = false; this.m.renderOrder = 8;
  }
  /** sh: 0 Ball 1 Schimmer 2 Stern 3 Ring 4 Blatt 5 Strich 6 Blase; add: 1 = leuchtend */
  add(o) { const p = this.P[this.i = (this.i + 1) % this.n]; p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.g = o.g || 0; p.dr = o.dr ?? 1; p.s0 = o.s ?? .2; p.s1 = o.s1 ?? 0; p.L = p.l = o.l ?? .7; p.c = col(o.c || '#ffffff'); p.sh = o.sh ?? 1; p.r = o.r ?? Math.random() * 6; p.vr = o.vr || 0; p.al = o.al ?? 1; p.ad = o.add ? 0 : 1; p.sw = o.sw || 0; p.k = o.k || 1; p.to = o.to; }
  burst(n, o, sp, up = 0, sprd = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u) * sp * (.5 + Math.random() * .6); this.add({ ...o, vx: Math.cos(a) * r * sprd, vz: Math.sin(a) * r * sprd, vy: u * sp * .6 + up, s: (o.s || .2) * (.6 + Math.random() * .7), vr: (Math.random() - .5) * 8, l: (o.l || .7) * (.7 + Math.random() * .5), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c }); } }
  step(dt, t) {
    let n = 0; const A = this.a.array, B = this.b.array, C = this.c.array; for (const p of this.P) {
      if (p.l <= 0) continue; p.l -= dt; if (p.l <= 0) continue; const d = Math.exp(-p.dr * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; if (p.to) { const q = p.to, k = 1 - p.l / p.L; p.vx += (q.x - p.x) * k * 60 * dt; p.vy += (q.y + .6 - p.y) * k * 60 * dt; p.vz += (q.z - p.z) * k * 60 * dt; } p.x += p.vx * dt + (p.sw ? Math.sin(t * 2 + p.r) * p.sw * dt : 0); p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt; const k = 1 - p.l / p.L, i = n * 4; A[i] = p.x; A[i + 1] = p.y; A[i + 2] = p.z; A[i + 3] = p.s0 + (p.s1 - p.s0) * k; B[i] = p.r; B[i + 1] = p.sh; B[i + 2] = p.al * Math.min(1, k * 12) * Math.min(1, (1 - k) * 3); B[i + 3] = p.ad; const e = p.ad ? 1 : 1.5; C[n * 3] = p.c.r * e; C[n * 3 + 1] = p.c.g * e; C[n * 3 + 2] = p.c.b * e; n++;
    }
    this.m.geometry.instanceCount = n; this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true; this.m.visible = n > 0;
  }
  clear() { for (const p of this.P) p.l = 0; }
}
/** flache Bodenzeichen: Schatten, Warnkreise, Puls- und Druckwellen */
export function decal(kind, c = '#ffffff') {
  const F = { shadow: 'float a=.42*(1.-smoothstep(.55,1.,r));gl_FragColor=vec4(0.02,0.03,.12,a*k);', mark: 'float p=fract(t*2.);float a=.28+.5*step(r,k)+smoothstep(.86,.9,r)*.9;a*=1.-smoothstep(.97,1.,r);gl_FragColor=vec4(c,min(a,.95));', wave: 'float a=smoothstep(.6,.96,r)*(1.-smoothstep(.96,1.,r));gl_FragColor=vec4(c*1.5,a*k);', target: 'float a=smoothstep(.72,.8,r)*(1.-smoothstep(.93,1.,r));gl_FragColor=vec4(c,a*k);', glow: 'float a=pow(max(0.,1.-r),2.);gl_FragColor=vec4(c*1.4,a*k);' }[kind];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { c: { value: new THREE.Color(c) }, k: { value: 1 }, t: U.uZeit }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform vec3 c;uniform float k,t;void main(){float r=length(q);${F}\n#include <colorspace_fragment>\n}` })); m.renderOrder = 3; m.k = m.material.uniforms.k; return m;
}
