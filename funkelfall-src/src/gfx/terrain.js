// Inseln und Plattformen: abgerundete Formen werden aus Hoehenringen gezogen, Muster kommen aus dem Shader (aPat).
import * as THREE from 'three';
import { toon } from './material.js';
export const PAT = { none: 0, grass: 1, rock: 2, tile: 3, wood: 4, belt: 5, ice: 6, rain: 7, cap: 8, lava: 9, sand: 10, snow: 11, star: 12, disk: 13, crack: 14, glass: 15, path: 16 };
const C = {}; const rgb = h => C[h] || (C[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)); const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Umriss (lokal, gegen den Uhrzeiger) mit Normalen; n Punkte je Ecke, m je Kante */
function outline(w, d, c, n, mx, mz) {
  const o = [], hx = w / 2 - c, hz = d / 2 - c; const cor = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]];
  cor.forEach(([sx, sz, q], k) => { for (let i = 0; i <= n; i++) { const a = (q + i / n) * Math.PI / 2, x = Math.cos(a), z = Math.sin(a); o.push([sx * hx, sz * hz, x, z, c]); }
    const m = k % 2 ? mz : mx, nx = cor[(k + 1) % 4], a = (q + 1) * Math.PI / 2; for (let i = 1; i < m; i++) { const t = i / m; o.push([sx * hx + (nx[0] - sx) * hx * t, sz * hz + (nx[1] - sz) * hz * t, Math.round(Math.cos(a)), Math.round(Math.sin(a)), c]); } });
  return o;
}
class Buf {
  constructor() { this.p = []; this.c = []; this.a = []; this.t = []; this.i = []; this.n = 0; }
  v(x, y, z, col, m, ao, pat, u, w) { this.p.push(x, y, z); this.c.push(col[0], col[1], col[2], m); this.a.push(ao); this.t.push(pat, u, w); return this.n++; }
  geo() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(this.c, 4)); g.setAttribute('aAo', new THREE.Float32BufferAttribute(this.a, 1)); g.setAttribute('aPat', new THREE.Float32BufferAttribute(this.t, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g;
  }
}
/** Zieht Ringe: jeder {i Einzug, y, col, m, ao, pat, nz Rauschen, cut neue Naht} */
function loft(B, s, O, rings, y0, fr, seed) {
  const N = O.length; let prev = null; const X = [];
  const vert = (r, k) => { const [bx, bz, nx, nz, c] = O[k]; let i = r.i; if (r.nz) { const a = Math.atan2(bz + nz * c, bx + nx * c); i += r.nz * (Math.sin(a * 3 + seed) * .5 + Math.sin(a * 5 + seed * 2.3 + r.y * .9) * .35 + Math.sin(a * 9 + seed * 4.1 + r.y * 1.7) * .3); }
    let x, z; const e = c - i; if (e >= 0) { x = bx + nx * e; z = bz + nz * e; } else { const hx = Math.abs(bx) || 1e-6, hz = Math.abs(bz) || 1e-6, kx = Math.max(.02, 1 + e / hx), kz = Math.max(.02, 1 + e / hz); x = bx * (hx < 1e-3 ? 0 : kx); z = bz * (hz < 1e-3 ? 0 : kz); }
    return [x, r.y + (r.sc ? r.sc * Math.abs(Math.sin(k / N * Math.PI * Math.round(N / 5))) : 0), z]; };
  const slope = (x, z) => s.rise ? s.rise * (Math.min(1, Math.max(0, z / (s.d - .6) + .5)) - 1) : 0;
  for (const r of rings) {
    const id = []; for (let k = 0; k < N; k++) { const [x, y, z] = vert(r, k); id.push(B.v(...fr(x, y0 + y + slope(x, z), z), r.col, r.m || 0, r.ao ?? 1, r.pat || 0, r.pu ? k / N * r.pu : x, r.pu ? y : z)); }
    if (prev && !r.cut) for (let k = 0; k < N; k++) { const a = prev[k], b = prev[(k + 1) % N], c = id[k], d = id[(k + 1) % N]; B.i.push(a, b, c, b, d, c); }
    prev = id; X.push(id); if (r.fan) { const m = vert(r, 0); const q = B.v(...fr(0, y0 + (r.fy ?? m[1]) + slope(0, 0), 0), r.col, r.m || 0, r.ao ?? 1, r.pat || 0, 0, r.pu ? m[1] : 0); for (let k = 0; k < N; k++) { const a = id[k], b = id[(k + 1) % N]; if (r.fan > 0) B.i.push(a, q, b); else B.i.push(a, b, q); } }
  }
}
const TOP = { wiese: 'grass', wald: 'grass', bucht: 'sand', frost: 'snow', glut: 'lava', sterne: 'star' };
/** Fuegt einen Koerper an; fr wandelt lokale in Zielkoordinaten */
export function addSolid(B, s, T, fr, q = 1, sea = -99) {
  const big = s.k === 'isl' || s.k === 'cyl' || s.k === 'belt', c = Math.max(.08, Math.min(s.c ?? 1.1, s.w / 2, s.d / 2)), seed = s.i * 1.37 + 1, m0 = Math.min(s.w, s.d) / 2; const n = c > m0 * .98 ? Math.max(6, Math.round((s.w > 8 ? 14 : 9) * q)) : Math.max(2, Math.round((big ? 7 : 4) * q * Math.min(1.6, .6 + c * .4))), mx = Math.max(1, Math.round((s.w - 2 * c) * (big ? 1.1 : .5) * q)), mz = Math.max(1, Math.round((s.d - 2 * c) * (big ? 1.1 : .5) * q)); const O = outline(s.w, s.d, c, n, mx, mz), R = [], m2 = Math.min(s.w, s.d) / 2;
  const top = T.top.map(rgb), lip = rgb(T.lip), side = T.side.map(rgb), pl = T.plat.map(rgb), trim = rgb(T.trim), P = PAT, tp = s.ice ? P.ice : P[TOP[T.id]], ice = [.56, .8, .95];
  if (big || (s.k === 'ramp')) {
    const tc = s.k === 'belt' ? [.36, .36, .46] : s.ice ? ice : top[0], pt = s.k === 'belt' ? P.belt : tp, lc = s.ice ? [.5, .8, .98] : lip, gl = s.ice ? .42 : T.id === 'sterne' ? .3 : .06;
    R.push({ i: Math.min(1.2, m2 * .6), y: 0, col: tc, pat: pt, m: gl, fan: 1 }, { i: .34, y: 0, col: tc, pat: pt, m: gl }, { i: .1, y: -.02, col: mix(tc, lc, .35), pat: pt, m: gl }, { i: -.02, y: -.1, col: mix(tc, lc, .7), m: gl }, { i: -.07, y: -.24, col: lc, m: gl, ao: .95 }, { i: -.05, y: -.52, sc: .24, col: lc, m: gl, ao: .72 }, { i: .16, y: -.4, col: mix(lc, [0, 0, 0], .5), ao: .2 });
    const D = s.k === 'ramp' ? 1 : T.pillar ? Math.max(2.4, (s.by ?? s.y) - sea + 1.5) : 1.7 + m2 * .75 + hash(seed) * 1.2, L = s.k === 'ramp' ? 3 : 7; R.push({ i: .12, y: -.36, col: side[0], pat: P.rock, ao: .35, cut: 1 });
    for (let k = 1; k <= L; k++) { const t = k / L, col = t < .5 ? mix(side[0], side[1], t * 2) : mix(side[1], side[2], t * 2 - 1); const inn = s.k === 'ramp' ? t * .8 : T.pillar ? .1 + m2 * .32 * Math.sin(Math.min(1, t * 1.25) * Math.PI) - t * .5 : m2 * (.12 * t + .82 * Math.pow(t, 2.1)); R.push({ i: .1 + inn, y: -.36 - t * D, col, pat: P.rock, ao: .55 + .45 * Math.min(1, t * 3), nz: (.16 + t * .5) * Math.min(1, m2 / 3), fan: k === L ? -1 : 0, fy: -.36 - D - (T.pillar ? 0 : .8) }); }
  } else {
    let tc = pl[0], sc = pl[1], pt = P.tile, h = s.h || .45, gl = .22, tr = trim, dome = 0;
    if (s.k === 'bridge') { tc = rgb(T.wood[0]); sc = rgb(T.wood[1]); pt = P.wood; tr = tc; gl = .1; if (s.ice) { tc = ice; pt = P.ice; gl = .45; tr = [1, 1, 1]; } } else if (s.k === 'boat' || s.sink) { tc = rgb(T.wood[0]); sc = rgb(T.wood[1]); pt = P.wood; tr = [1, .97, .9]; }
    else if (s.k === 'rain') { tc = [1, .8, .9]; sc = [1, 1, 1]; pt = P.rain; tr = [1, 1, 1]; gl = .7; } else if (s.k === 'cap') { const H = [['#ff6f8f', '#ffc7d2'], ['#6f8bff', '#cdd6ff'], ['#ffb14a', '#ffe7bf'], ['#b06cf5', '#e6ccff']][s.i % 4].map(rgb); tc = H[0]; tr = tc; sc = H[1]; pt = P.cap; gl = .35; dome = .16; }
    else if (s.k === 'vent') { tc = [.55, .92, 1]; sc = [.35, .62, .85]; pt = P.disk; tr = [1, 1, 1]; gl = .4; } else if (s.k === 'gear') { tc = [.86, .62, .36]; sc = [.55, .36, .26]; tr = [1, .82, .45]; pt = P.disk; gl = .45; } else if (s.k === 'disk') { pt = P.disk; }
    else if (s.k === 'crate') return; else if (s.k === 'wall') { tc = pl[0]; pt = P.tile; }
    else if (s.crumble) { tc = mix(pl[0], [.75, .55, .42], .55); sc = mix(pl[1], [.45, .3, .28], .6); tr = tc; pt = P.crack; gl = .05; } else if (s.timed) { tc = [.62, .95, 1]; sc = [.35, .7, 1]; tr = [1, 1, 1]; pt = P.glass; gl = .62; }
    if (s.ice && s.k === 'plat' && !s.crumble && !s.timed) { tc = ice; sc = [.42, .72, .96]; pt = P.ice; tr = [1, 1, 1]; gl = .45; }
    if (s.mv && s.k !== 'boat' && s.k !== 'cap' && !s.ice) { tc = [.42, .74, 1]; sc = [.2, .42, .86]; tr = [1, .86, .38]; gl = .4; }
    const g = s.k === 'gear', b = Math.min(.12, h * .3); R.push({ i: Math.min(.7, m2 * .5), y: 0, fy: 0, col: tc, m: gl, pat: pt, fan: 1 }, { i: .24, y: 0, col: tc, m: gl, pat: pt }, { i: .24, y: 0, col: tr, m: gl, cut: 1 }, { i: b * .7, y: -.01 - dome * .3, col: tr, m: gl }, { i: 0, y: -b - dome * .4, col: tr, m: gl }, { i: g ? .02 : 0, y: -b - .1 - dome, col: s.k === 'cap' ? tr : mix(tr, sc, .5), m: gl, ao: .9 }, { i: s.k === 'cap' ? .1 : .03, y: -h * .8 - dome, col: sc, m: gl * .5, ao: .75 }, { i: s.k === 'cap' ? .5 : .14, y: -h - (s.k === 'cap' ? .02 : 0), col: sc, ao: .5 });
    if (s.k === 'cap') { const st = [.98, .93, .84]; R.push({ i: s.w / 2 - .42, y: -h - .02, col: mix(sc, [.6, .5, .6], .3), ao: .35 }, { i: s.w / 2 - .34, y: -h - .1, col: st, ao: .4 }, { i: s.w / 2 - .26, y: -h - 1.2, col: st, ao: .9 }, { i: s.w / 2 - .4, y: -h - 2.6, col: mix(st, side[1], .5), fan: -1, fy: -h - 3.1 }); }
    else if (s.k === 'boat') R.push({ i: .5, y: -h - .5, col: sc, ao: .7, fan: -1 }); else R.push({ i: Math.min(.6, m2 * .45), y: -h - .16, col: mix(sc, side[1], .4), ao: .6, fan: -1, fy: -h - .3 });
    if (g || s.k === 'disk') { // Zaehne
      const Z = Math.round(s.w * 2.1); for (let k = 0; k < Z; k++) { const a = k / Z * Math.PI * 2, r0 = s.w / 2 - .06, r1 = s.w / 2 + (g ? .34 : .14), aw = .2 * 3.1 / (s.w / 2) * .8; const id = []; for (const [r, da, y] of [[r0, -aw, -.06], [r1, -aw * .6, -.1], [r1, aw * .6, -.1], [r0, aw, -.06], [r0, -aw, -h], [r1, -aw * .6, -h + .05], [r1, aw * .6, -h + .05], [r0, aw, -h]]) id.push(B.v(...fr(Math.sin(a + da) * r, y, Math.cos(a + da) * r), y > -.2 ? tr : sc, gl, y > -.2 ? 1 : .6, 0, 0, 0)); const [a0, a1, a2, a3, b0, b1, b2, b3] = id; B.i.push(a0, a1, a2, a0, a2, a3, b1, b2, a2, b1, a2, a1, a1, a0, b0, a1, b0, b1, a3, a2, b2, a3, b2, b3); }
    }
  }
  loft(B, s, O, R, 0, fr, seed);
}
let MATS = {};
export function terrainMat(own) {
  if (!own && MATS.std) return MATS.std;
  const m = toon({ transparent: !!own, cut: 1, extra: { key: 'terrain', vpars: 'attribute vec3 aPat;varying vec3 vPat;', vert: 'vPat=aPat;', pars: `varying vec3 vPat;uniform float uFlow;
float ln(float v,float w){float f=fwidth(v)+1e-4;return 1.-smoothstep(w,w+f*1.5,abs(v));}
float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(h13(vec3(i+g,1.3)),h13(vec3(i+g,7.7)));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`,
    frag: `int pt=int(vPat.x+.5);vec2 q=vPat.yz;vec3 wq=vWP;
if(pt==2){float n=vn(wq*vec3(.9,1.6,.9));float st=sin(wq.y*3.1+n*4.+sin(wq.x*.7)*.8);base*=.86+.2*n+.10*smoothstep(-.3,.6,st);base=mix(base,base*1.22,smoothstep(.62,.7,vn(wq*vec3(1.5,3.2,1.5)+7.)));}
else if(pt==1){float ck=mod(floor(q.x/1.5+100.)+floor(q.y/1.5+100.),2.);float e=vn(vec3(q*1.1,3.));base*=mix(.93,1.07,ck);base*=.94+.12*e;base=mix(base,base*vec3(1.18,1.12,.8),smoothstep(.6,.85,vn(vec3(wq.xz*.35,9.)))*.5);}
else if(pt==3){vec2 g=abs(fract(q/1.0+.5)-.5);float l=smoothstep(.0,.05,min(g.x,g.y));base*=mix(.82,1.03,l);float h=h13(vec3(floor(q+.5),2.));base*=.95+.09*h;}
else if(pt==4){float w=fract(q.y/.42);float l=smoothstep(.0,.09,min(w,1.-w));base*=mix(.55,1.,l)*(.88+.2*h13(vec3(floor(q.y/.42),1.,4.)));base*=.94+.08*sin(q.x*9.+h13(vec3(floor(q.y/.42),3.,4.))*20.);}
else if(pt==5){float v=q.y*1.1+abs(q.x)*.7+uTime*uFlow;float w=smoothstep(.42,.5,fract(v))-smoothstep(.92,1.,fract(v));base=mix(base,vec3(1.,.62,.12),w*.85);mt=mix(mt,.62,w);}
else if(pt==6){float v=vor(q*.55);base=mix(vec3(.93,1.,1.),base,smoothstep(.0,.09,v)*.75+.25);base*=.95+.1*vn(vec3(q*2.,1.));float gl2=pow(max(0.,sin(q.x*1.4+q.y*2.1+dot(V,vec3(6.,0.,6.)))),12.);base+=.10*gl2;}
else if(pt==7){float t=fract(q.y*.16-uTime*.22);vec3 r=.55+.45*cos(6.2832*(t+vec3(0.,.67,.33)));base=mix(r*r,vec3(1.),.12+.35*ln(abs(q.x)-1.,.05));mt=.78;}
else if(pt==8){vec2 g=q*.95;vec2 c=floor(g)+.5+.22*(vec2(h13(vec3(floor(g),1.)),h13(vec3(floor(g),5.)))-.5);float r=.2+.14*h13(vec3(floor(g),9.));base=mix(base,vec3(1.,.95,.88),1.-smoothstep(r,r+.05,length(g-c)));}
else if(pt==9){float n=vn(vec3(q*.9,2.));float v=vor(q*.42+n*.35);float g=1.-smoothstep(.015,.07+.03*sin(uTime*1.5+n*8.),v);float hot=smoothstep(.45,.75,vn(vec3(wq.xz*.22,uTime*.05)));base*=.85+.35*n;base=mix(base,vec3(1.,.36,.06),g*hot);mt=mix(mt,.8,g*hot);}
else if(pt==10){float w=sin(q.x*2.3+q.y*5.+3.*vn(vec3(q*.7,1.)));base*=.965+.05*w;base*=.94+.1*vn(vec3(q*6.,3.));}
else if(pt==11){float s=h13(floor(wq*22.));base*=.97+.05*vn(vec3(q*1.3,1.));base+=step(.992,s)*.5*pow(max(0.,sin(uTime*1.5+s*900.+dot(V,vec3(30.)))),4.);}
else if(pt==12){vec2 g=q/2.;vec2 c=fract(g)-.5;float ck=mod(floor(g.x+100.)+floor(g.y+100.),2.);base*=mix(.92,1.1,ck);float a=atan(c.x,c.y);float r=length(c);float st=.2+.085*cos(a*5.);float s=1.-smoothstep(st-.012,st+.012,r);base=mix(base,vec3(1.,.86,.48),s*ck*.7);float l=smoothstep(.0,.025,.5-max(abs(c.x),abs(c.y)));base=mix(base*1.5,base,l);}
else if(pt==13){float a=atan(q.x,q.y);float r=length(q);float s=step(.5,fract(a/1.0472));base*=mix(.82,1.08,s);base=mix(base,base*.65,ln(r-.7,.05)+ln(r-1.9,.04));base=mix(base,vec3(1.,.93,.7),1.-smoothstep(.32,.36,r));}
else if(pt==14){float v=vor(q*1.15+4.);base=mix(base*.45,base,smoothstep(.02,.085,v));base*=.9+.2*vn(vec3(q*3.,1.));}
else if(pt==15){float r=max(abs(q.x),abs(q.y));base=mix(base,vec3(1.),.5*ln(fract(r*1.6-uTime*.4)-.5,.05));}
`, uniforms: { uFlow: { value: .9 } } } });
  if (!own) MATS.std = m; return m;
}
/** feste Koerper eines Levels in ein gemeinsames Netz */
export function mergeStatic(list, T, q, sea) {
  const B = new Buf(); for (const s of list) { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); addSolid(B, s, T, (u, y, v) => [s.x + u * c + v * n, s.y + y, s.z - u * n + v * c], q, sea); }
  const m = new THREE.Mesh(B.geo(), terrainMat()); m.castShadow = m.receiveShadow = true; m.frustumCulled = true; return m;
}
export function soloMesh(s, T, q, sea) { const B = new Buf(); addSolid(B, s, T, (u, y, v) => [u, y, v], q, sea); const g = B.geo(); const m = new THREE.Mesh(g, terrainMat(s.timed || s.need || s.crumble)); m.castShadow = m.receiveShadow = true; return m; }
