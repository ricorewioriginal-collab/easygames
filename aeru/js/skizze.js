/* AERU – Skizzenwelt (Reich 7): Die Welt ist gezeichnet und wird dort bunt, wo jemand sie ausmalt.
   Farbe = Karte von oben (256 × 256), SkizzenPass = Bildfilter: Tiefe → Weltpunkt → Karte; ohne Farbe bleiben Papier, Striche und Schraffur.
   Vier Arten: 0 Bleistift, 1 Tusche, 2 Tafelkreide, 3 Faltpapier. Läuft auf allen Grafikstufen (ein Durchgang). */
import * as T from 'three';
const { min, max, hypot, round, floor } = Math, N = 256, K = 64;
export class Farbe {
  constructor(S, pr) { this.S = S; this.pr = pr; this.d = new Uint8Array(N * N); this.tex = new T.DataTexture(this.d, N, N, T.RedFormat, T.UnsignedByteType); this.tex.minFilter = this.tex.magFilter = T.LinearFilter; this.tex.unpackAlignment = 1; this.fl = []; this.anteil = 0; this.neu = true; this.lade(); }
  i(v) { return (v / this.S + 0.5) * N; }
  // weicher Tupfen; n < 0 radiert
  tupf(x, z, r, n = 255) { const q = N / this.S, cx = this.i(x), cz = this.i(z), R = r * q, d = this.d; for (let j = max(0, floor(cz - R)); j <= min(N - 1, cz + R); j++) for (let i = max(0, floor(cx - R)); i <= min(N - 1, cx + R); i++) { const f = 1 - hypot(i + 0.5 - cx, j + 0.5 - cz) / R; if (f <= 0) continue; const k = j * N + i, v = min(1, f * 2.4) * n; d[k] = n > 0 ? max(d[k], v) : max(0, d[k] + v); } this.neu = true; }
  // Farbfleck, der sich ausbreitet
  fleck(x, z, r, sofort) { if (sofort) this.tupf(x, z, r); else this.fl.push({ x, z, r, t: 0 }); }
  an(x, z) { const i = floor(this.i(x)), j = floor(this.i(z)); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.d[j * N + i] / 255; }
  // Spielfläche: nur Plätze und Wege zählen für den Anteil
  flaeche(W) { const A = this.zahl = []; for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { const x = ((i + 0.5) / N - 0.5) * this.S, z = ((j + 0.5) / N - 0.5) * this.S; let da = Object.values(W.nodes).some(n => hypot(n.x - x, n.z - z) < n.r * 0.95); if (!da) da = W.links.some(l => { if (l.kind === 'glide' || l.kind === 'none') return false; const dx = l.b.x - l.a.x, dz = l.b.z - l.a.z, t = max(0, min(1, ((x - l.a.x) * dx + (z - l.a.z) * dz) / (dx * dx + dz * dz || 1))); return hypot(l.a.x + dx * t - x, l.a.z + dz * t - z) < l.w / 2; }); if (da) A.push(j * N + i); } this.miss(); }
  miss() { const A = this.zahl; if (!A?.length) return 0; let n = 0; for (const k of A) if (this.d[k] > 90) n++; return (this.anteil = n / A.length); }
  update(dt) { for (const f of this.fl) { f.t = min(1, f.t + dt / 1.5); this.tupf(f.x, f.z, max(1, f.r * (1 - (1 - f.t) ** 3))); } this.fl = this.fl.filter(f => f.t < 1); if (this.neu) { this.tex.needsUpdate = true; this.neu = false; } }
  // Spielstand: 64 × 64 Bits als Text
  sichere() { const b = new Uint8Array(K * K / 8), q = N / K; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { let s = 0; for (let v = 0; v < q; v++) for (let u = 0; u < q; u++) s += this.d[(j * q + v) * N + i * q + u]; if (s > q * q * 110) b[(j * K + i) >> 3] |= 1 << (i & 7); } this.pr.farbe = btoa(String.fromCharCode(...b)); }
  lade() { const t = this.pr?.farbe; if (!t) return; try { const s = atob(t), q = this.S / K; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) if (s.charCodeAt((j * K + i) >> 3) >> (i & 7) & 1) this.tupf((i + 0.5) * q - this.S / 2, (j + 0.5) * q - this.S / 2, q * 1.15); } catch (e) { /* beschädigt: weiß beginnen */ } }
  voll() { this.d.fill(255); this.neu = true; }
  dispose() { this.tex.dispose(); }
}
const FS = `
#include <common>
varying vec2 v; uniform sampler2D tC,tD,tM; uniform mat4 iVP; uniform vec3 cam,cP,cI; uniform vec4 H; uniform vec2 px; uniform float S,uG,uT,roh,art,dpr;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float lin(float d){ return 0.1*900.0/(900.0-d*899.9); }
vec3 ldr(vec2 p){ vec3 k=texture2D(tC,p).rgb;
#ifdef TONE_MAPPING
  if(roh>0.5){ k=toneMapping(k); k=mix(pow(k,vec3(0.41666))*1.055-0.055,k*12.92,vec3(lessThanEqual(k,vec3(0.0031308)))); }
#endif
  return clamp(k,0.0,1.0); }
float lu(vec3 c){ return dot(c,vec3(0.3,0.59,0.11)); }
float linien(float a,float w){ float s=abs(fract(a)-0.5)*2.0; return smoothstep(w,w+0.35,s); }
void main(){
  vec3 k=ldr(v); float d=texture2D(tD,v).r, z=lin(d), himmel=step(0.99995,d); vec4 q=iVP*vec4(v*2.0-1.0,d*2.0-1.0,1.0); vec3 w=q.xyz/q.w; vec2 g=gl_FragCoord.xy/dpr, o=px*max(1.0,dpr*0.75);
  // Farbkarte mit aquarelligem Rand
  float fr=n2(w.xz*0.55)*0.6+n2(w.xz*1.9+4.0)*0.28+n2(w.xz*6.0)*0.12, m=texture2D(tM,w.xz/S+0.5).r; m=max(m,1.0-smoothstep(H.w*0.55,H.w,distance(w,H.xyz)+(fr-0.5)*3.0)); m=smoothstep(0.38,0.56,m+(fr-0.5)*0.42);
  vec3 ri=normalize(w-cam); if(himmel>0.5){ float a=n2(ri.xz*5.0/(abs(ri.y)+0.35)+3.0)*0.65+n2(ri.xz*14.0/(abs(ri.y)+0.35))*0.35; m=smoothstep(a-0.12,a+0.12,uG*1.24-0.12); }
  // Kanten: Knicke in der Tiefe (eben = 0) und Helligkeitssprünge
  float dl=texture2D(tD,v-vec2(o.x,0.0)).r,dr=texture2D(tD,v+vec2(o.x,0.0)).r,du=texture2D(tD,v+vec2(0.0,o.y)).r,dd=texture2D(tD,v-vec2(0.0,o.y)).r, e=(abs(dl+dr-2.0*d)+abs(du+dd-2.0*d))*z*10.0; e=smoothstep(0.02,0.1,e)*(1.0-himmel);
  float l0=lu(k), ll=lu(ldr(v-vec2(o.x,0.0))),lr=lu(ldr(v+vec2(o.x,0.0))),lo=lu(ldr(v+vec2(0.0,o.y))),lh=lu(ldr(v-vec2(0.0,o.y))), ge=smoothstep(0.1,0.34,length(vec2(lr-ll,lo-lh)))*(1.0-himmel);
  float korn=h2(floor(g)), faser=n2(g*0.35)*0.6+n2(g*vec2(0.06,0.5))*0.4, fern=smoothstep(40.0,260.0,z)*(1.0-himmel), sat=max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)), rot=smoothstep(0.25,0.5,k.r-max(k.g,k.b)); vec3 ton=k/max(0.12,max(k.r,max(k.g,k.b)));
  // Schraffur haftet an der Welt, Dichte passt sich der Entfernung an
  vec3 nn=normalize(cross(dFdx(w),dFdy(w))); float oben=step(0.72,abs(nn.y)), fl=log2(46.0/max(z,1.0)), f0=exp2(floor(fl)), hs=oben>0.5?w.x*0.8+w.z*0.6:w.y*0.9+(w.x+w.z)*0.42, hq=oben>0.5?w.x*0.6-w.z*0.8:w.y*0.55-(w.x-w.z)*0.6; float wob=fr*0.35, h1=mix(linien(hs*f0+wob,0.45),linien(hs*f0*2.0+wob,0.45),fract(fl)), hx=mix(linien(hq*f0+wob,0.5),linien(hq*f0*2.0+wob,0.5),fract(fl));
  vec3 pap=cP*(0.965+faser*0.05), s;
  if(art<0.5){ float t=l0, a=h1*smoothstep(0.66,0.42,t)*0.42+hx*smoothstep(0.44,0.24,t)*0.42+smoothstep(0.26,0.06,t)*0.34; a*=(0.72+0.5*korn)*(1.0-fern*0.75)*(1.0-himmel); a=max(a,max(e,ge*0.62)*(0.72+0.3*korn)*(1.0-fern*0.6)); if(himmel>0.5) a=smoothstep(0.62,0.9,l0)*linien((g.x+g.y)*0.045+faser,0.55)*0.1; s=mix(pap,cI,clamp(a,0.0,0.92)); s*=mix(vec3(1.0),ton,0.1+0.75*smoothstep(0.5,0.75,sat)*(1.0-himmel)); }
  else if(art<1.5){ float t=l0+(fr-0.5)*0.24*(1.0-himmel), a=(smoothstep(0.62,0.5,t)*0.2+smoothstep(0.46,0.36,t)*0.28+smoothstep(0.32,0.14,t)*0.42)*(0.86+faser*0.28); a=max(a,max(e,ge*0.5)*0.9); a*=1.0-fern*0.82; if(himmel>0.5) a=smoothstep(0.35,0.9,n2(ri.xz*3.0/(ri.y+0.3)))*0.1; s=mix(pap,cI,clamp(a,0.0,0.95)); s=mix(s,vec3(0.8,0.13,0.12)*(0.75+l0*0.6),rot*(1.0-fern*0.5)*0.92); }
  else if(art<2.5){ float kr=smoothstep(0.25,0.7,korn*0.55+n2(g*0.8)*0.6), a=(h1*smoothstep(0.34,0.62,l0)*0.34+smoothstep(0.66,0.95,l0)*0.28)*kr*(1.0-fern*0.5)*(1.0-himmel); a=max(a,max(e,ge*0.8)*(0.55+0.45*kr)); if(himmel>0.5) a=step(0.985,h2(floor(ri.xz*60.0/(ri.y+0.25))))*0.8*step(0.05,ri.y)+smoothstep(0.55,0.8,n2(ri.xz*4.0/(ri.y+0.3)))*kr*0.13; vec3 kreide=mix(cI,ton,0.3+0.5*smoothstep(0.15,0.45,sat)); s=mix(pap*(0.9+n2(g*0.012)*0.28),kreide,clamp(a,0.0,0.95)); }
  else { float a=smoothstep(0.85,0.15,l0)*0.5*(1.0-himmel), r=max(1.0-smoothstep(0.0,0.05*(1.0+z*0.03),abs(fract(w.x*0.5)-0.5)),1.0-smoothstep(0.0,0.05*(1.0+z*0.03),abs(fract(w.z*0.5)-0.5)))*oben*(1.0-smoothstep(16.0,70.0,z))*(1.0-himmel); s=pap*(1.04-a); s=mix(s,cI,clamp(r*0.3+max(e*0.62,ge*0.35)*(1.0-fern*0.7),0.0,0.9)); s*=mix(vec3(1.0),ton,0.12+0.5*smoothstep(0.45,0.7,sat)*(1.0-himmel)); }
  // gemalte Seite: kräftige Farbe, feine Tuschelinie, Papierkorn
  float gr=lu(k); vec3 b=mix(vec3(gr),k,1.16); b*=0.955+faser*0.09; b=mix(b,b*vec3(0.34,0.3,0.42),e*0.32*(1.0-fern)); float rand=m*(1.0-m)*4.0; b=mix(b,b*b*1.1,rand*0.5);
  gl_FragColor=vec4(mix(s,b,m),1.0); }`;
export class Skizzierer {
  constructor() { this.m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tD: { value: null }, tM: { value: null }, iVP: { value: new T.Matrix4() }, cam: { value: new T.Vector3() }, cP: { value: new T.Color() }, cI: { value: new T.Color() }, H: { value: new T.Vector4(0, 0, 0, 7) }, px: { value: new T.Vector2() }, S: { value: 400 }, uG: { value: 0 }, uT: { value: 0 }, roh: { value: 1 }, art: { value: 0 }, dpr: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader: FS }); this.q = new T.Mesh(new T.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.sz = new T.Scene(); this.sz.add(this.q); this.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.enabled = true; this.needsSwap = false; this.clear = false; this.renderToScreen = true; }
  stelle(G, cam) { const u = this.m.uniforms, F = G.farbe, a = G.th.skizze || {}, f = G.stift; u.tM.value = F.tex; u.S.value = F.S; u.art.value = a.art || 0; u.cP.value.set(a.papier || '#fbf7ee').convertLinearToSRGB(); u.cI.value.set(a.tinte || '#3a3a4e').convertLinearToSRGB(); u.uG.value = f.himmel; cam.updateMatrixWorld(); u.iVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert()).invert(); u.cam.value.setFromMatrixPosition(cam.matrixWorld); const p = f.mitte; u.H.value.set(p.x, p.y + 0.8, p.z, f.hof); u.uT.value = G.t; }
  zeichne(R, tC, tD, roh) { const u = this.m.uniforms; u.tC.value = tC; u.tD.value = tD; u.roh.value = roh; R.getDrawingBufferSize(u.px.value); u.dpr.value = R.getPixelRatio(); u.px.value.set(1 / u.px.value.x, 1 / u.px.value.y); R.setRenderTarget(null); R.render(this.sz, this.c); }
  // Niedrige Stufen: Szene in eine Zwischentafel, dann ein Durchgang auf den Schirm
  direkt(R, scene, cam, G) { const s = R.getDrawingBufferSize(new T.Vector2()); if (!this.rt) { this.rt = new T.WebGLRenderTarget(s.x, s.y, { type: T.HalfFloatType, samples: G.Q.shadow ? 2 : 0 }); this.rt.depthTexture = new T.DepthTexture(s.x, s.y); } if (this.rt.width !== s.x || this.rt.height !== s.y) this.rt.setSize(s.x, s.y); R.setRenderTarget(this.rt); R.render(scene, cam); this.stelle(G, cam); this.zeichne(R, this.rt.texture, this.rt.depthTexture, 1); }
  // Hohe Stufen: letzter Durchgang im EffectComposer (Farbe schon fertig, Tiefe aus dem ersten Durchgang)
  setSize() {} dispose() { this.rt?.dispose(); this.rt = null; }
  render(R, schreib, lies) { const G = window.AERU; this.stelle(G, G.camera); this.zeichne(R, lies.texture, (schreib.depthTexture || lies.depthTexture), 0); }
}
void round;
