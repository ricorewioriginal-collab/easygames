/* Pestwacht · Werkstoffe: 16 Schichten (Stein, Putz, Holz, Matsch …) in einem Bildstapel, Laternenlicht und Bodennebel in einem Zusatz
 * für alle Körper, dazu Menschenmengen mit Skelett auf der Grafikkarte (ein Zeichenaufruf je Figurart). Braucht WebGL 2. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {}, St = PW.Stoff = {}; let T;
  St.L = { mauer: 0, putz: 1, balken: 2, bretter: 3, schindel: 4, stroh: 5, matsch: 6, pflaster: 7, gras: 8, quader: 9, eisen: 10, leinen: 11, dielen: 12, rinde: 13, laub: 14, heu: 15 };
  St.M = [2.3, 3.2, 1.3, 1.5, 2.3, 1.9, 7, 4.2, 6, 2.6, 1.4, 1.6, 2.4, 1.7, 1.6, 1.6];   // Meter je Kachel
  St.LAMPEN = 14;
  const U = St.U = {};
  St.init = function (klein) {
    T = root.THREE; St.klein = !!klein; const n = St.LAMPEN;
    U.uLamp = { value: Array.from({ length: n }, () => new T.Vector4(0, -99, 0, .01)) }; U.uLampC = { value: Array.from({ length: n }, () => new T.Color(0, 0, 0)) };
    U.uNeb = { value: new T.Color('#0e1a20') }; U.uNebK = { value: new T.Vector4(.004, .022, 1.15, .9) }; U.uZeit = { value: 0 }; U.uMitte = { value: new T.Vector3() }; U.uFarbe = { value: null }; U.uRelief = { value: null }; U.uNass = { value: 1 }; U.uMeter = { value: 1 }; U.uHeld = { value: new T.Vector4(0, 0, 0, 0) };
  };
  function streifen(url) {
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => { const s = i.width, d = i.height / s, c = document.createElement('canvas'); c.width = s; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const D = x.getImageData(0, 0, s, i.height).data, t = new T.DataTexture2DArray(new Uint8Array(D.buffer), s, s, d); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = St.klein ? 1 : 4; t.needsUpdate = true; ok(t); }; i.onerror = no; i.src = url; });
  }
  St.load = function (base) { const p = (base || '') + 'tex/welt' + (St.klein ? '-klein' : '') + '-'; return Promise.all([streifen(p + 'farbe.webp'), streifen(p + 'relief.webp')]).then(([a, b]) => { U.uFarbe.value = a; U.uRelief.value = b; }); };

  const LICHT_K = `
uniform vec4 uLamp[${St.LAMPEN}]; uniform vec3 uLampC[${St.LAMPEN}]; uniform vec3 uNeb; uniform vec4 uNebK; uniform float uZeit; varying vec3 vWp;
float pwH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float pwN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pwH(i),pwH(i+vec2(1,0)),f.x),mix(pwH(i+vec2(0,1)),pwH(i+vec2(1,1)),f.x),f.y);}`;
  const LICHT = `
{ vec3 pwS=vec3(0.),pwG=vec3(0.); float gl=mix(90.,6.,material.specularRoughness); for(int i=0;i<${St.LAMPEN};i++){ vec3 L=uLamp[i].xyz-vWp; float r=uLamp[i].w,d2=dot(L,L); if(d2<r*r){ float d=sqrt(d2),w=1.-d2/(r*r); w=w*w/(1.+d2*14./(r*r)); vec3 l=normalize((viewMatrix*vec4(L/d,0.)).xyz); float nl=dot(normal,l); pwS+=uLampC[i]*w*(max(nl,0.)*.86+.14); vec3 h=normalize(l+geometry.viewDir); pwG+=uLampC[i]*w*pow(max(dot(normal,h),0.),gl)*step(0.,nl)*(gl*.035+.1); } }
  reflectedLight.directDiffuse+=pwS*material.diffuseColor; reflectedLight.directSpecular+=pwG*material.specularColor*3.; }`;
  const NEBEL = `
{ float d=length(vWp-cameraPosition),n=pwN(vWp.xz*.35+uZeit*.05)*.6+pwN(vWp.xz*1.1-uZeit*.07)*.4; float hoe=exp(-max(vWp.y,0.)*uNebK.w*1.6); float f=1.-exp(-d*uNebK.x-max(0.,d-uNebK.z*20.)*uNebK.y*(.5+hoe*n)); vec3 nc=uNeb; for(int i=0;i<${St.LAMPEN};i++){ vec3 L=uLamp[i].xyz-vWp; float q=dot(L,L)/(uLamp[i].w*uLamp[i].w); nc+=uLampC[i]*.010*max(0.,1.-q); } gl_FragColor.rgb=mix(gl_FragColor.rgb,nc,clamp(f,0.,1.)); }`;
  /* Zusatz für jeden MeshStandardMaterial: Laternen und Nebel; welt=true mit Schichten */
  function patch(mat, o) {
    o = o || {}; mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, mat.userData.u || {});
      let v = s.vertexShader, f = s.fragmentShader;
      v = v.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + (o.welt ? 'attribute float lay; attribute vec2 uvw; varying vec2 vUw; flat varying float vLay;' : '') + (o.schar ? SCHAR_K : '') + (o.wesen ? WESEN_K : ''));
      if (o.wesen) v = v.replace('#include <begin_vertex>', 'vec3 transformed=pwWesen(position);');
      if (o.schar) v = v.replace('#include <beginnormal_vertex>', 'mat4 pwB=pwBone(); vec3 objectNormal=mat3(pwB)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(pwB*vec4(position,1.)).xyz;').replace('#include <skinbase_vertex>', '').replace('#include <skinnormal_vertex>', '').replace('#include <skinning_vertex>', '');
      v = v.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvWp=(modelMatrix*w).xyz; }' + (o.welt ? 'vUw=uvw; vLay=lay;' : ''));
      f = f.replace('#include <common>', '#include <common>\n' + LICHT_K + (o.rau ? 'precision highp sampler2DArray; uniform sampler2DArray uFarbe; uniform float uMeter;' : '') + (o.welt ? 'precision highp sampler2DArray; uniform sampler2DArray uFarbe; uniform sampler2DArray uRelief; uniform float uNass; varying vec2 vUw; flat varying float vLay; vec3 pwR;' : ''));
      if (o.rau) f = f.replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 n=abs(normalize(cross(dFdx(vWp),dFdy(vWp)))); vec2 q=(n.y>.55?vWp.xz:n.x>n.z?vWp.zy:vWp.xy)*uMeter*.5; vec3 c=diffuseColor.rgb; float hi=max(c.r,max(c.g,c.b)),sa=(hi-min(c.r,min(c.g,c.b)))/max(hi,.001),ly=c.g>=c.r&&c.g>c.b&&sa>.12?8.:uMeter>2.?6.:(c.r>c.b&&sa>.38?3.:0.); vec3 t=texture(uFarbe,vec3(q,ly)).rgb; float l=dot(t,vec3(.333)); float m=pwN(vWp.xz*uMeter*.6+vWp.y)*.6+pwN(vWp.xz*uMeter*.16)*.6; c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.62); diffuseColor.rgb=c*(.12+1.9*l*l+.35*l)*(.55+.6*m); }`);
      if (o.welt && !o.boden && !o.wesen) f = f.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if(uHeld.w>0.){ vec3 ab=uHeld.xyz-cameraPosition; float tt=dot(vWp-cameraPosition,ab)/dot(ab,ab); if(tt>0.&&tt<.95){ float dd=length(vWp-cameraPosition-ab*tt)/uHeld.w; vec2 z=mod(floor(gl_FragCoord.xy),4.); float bay=fract(dot(z,vec2(.0625*9.,.0625*5.))+.03); if(dd<1.&&(1.-dd)*1.6>bay) discard; } }`).replace('varying vec2 vUw;', 'varying vec2 vUw; uniform vec4 uHeld;');
      if (o.welt) {
        if (o.boden) f = f.replace('#include <map_fragment>', `vec2 g0=vWp.xz*uMeter; vec3 w=vColor; float bn=pwN(g0*.9)*.5+pwN(g0*.23+5.)*.5; vec3 a7=texture(uFarbe,vec3(g0/4.2,7.)).rgb,a6=texture(uFarbe,vec3(g0/6.3,6.)).rgb,a8=texture(uFarbe,vec3(g0/5.,8.)).rgb; float hs=max(a7.r,a7.g)*.9; w.g=smoothstep(.0,.5,w.g*1.5-.35+(hs-.35)*1.1+(bn-.5)*.5); w.b=smoothstep(.25,.75,w.b+(bn-.5)*.9);
 vec3 pwT=mix(a6,a7,w.g); pwT=mix(pwT,a8,w.b); pwR=mix(texture(uRelief,vec3(g0/6.3,6.)).rgb,texture(uRelief,vec3(g0/4.2,7.)).rgb,w.g); pwR=mix(pwR,texture(uRelief,vec3(g0/5.,8.)).rgb,w.b); pwT=pow(pwT,vec3(2.2)); diffuseColor.rgb=pwT*(.55+.75*pwN(g0*.16+3.))*1.25;`).replace('#include <color_fragment>', '').replace('varying vec2 vUw;', 'varying vec2 vUw; uniform float uMeter;');
        else f = f.replace('#include <map_fragment>', `vec3 pwT=texture(uFarbe,vec3(vUw,vLay)).rgb; if(vLay>13.5&&vLay<14.5&&max(pwT.r,pwT.g)<.075) discard; pwR=texture(uRelief,vec3(vUw,vLay)).rgb; pwT=pow(pwT,vec3(2.2)); float pwMa=pwN(vWp.xz*1.7+vWp.y)*.6+pwN(vWp.xz*.45+7.)*.7; pwT*=.62+.6*pwMa; diffuseColor.rgb*=pwT;`);
        f = f.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(pwR.b,.34,1.);')
          .replace('#include <normal_fragment_maps>', `{ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 a=dFdx(vUw),b=dFdy(vUw); vec3 N=normal; vec3 q1p=cross(q1,N),q0p=cross(N,q0); vec3 TT=q1p*a.x+q0p*b.x,BB=q1p*a.y+q0p*b.y; float dt=max(dot(TT,TT),dot(BB,BB)); float sc=dt==0.?0.:inversesqrt(dt); vec2 m=(pwR.rg*2.-1.)*1.25; normal=normalize(TT*(m.x*sc)-BB*(m.y*sc)+N*sqrt(max(.05,1.-dot(m,m)*.6))); }`);
      }
      f = f.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + LICHT).replace('#include <tonemapping_fragment>', NEBEL + '\n#include <tonemapping_fragment>');
      s.vertexShader = v; s.fragmentShader = f;
    };
    mat.customProgramCacheKey = () => 'pw' + (o.welt ? 'w' : '') + (o.schar ? 's' : '') + (o.boden ? 'b' : '') + (o.wesen ? 'k' : '') + (o.rau ? 'r' : ''); return mat;
  }
  St.patch = patch;
  St.welt = function (o) { return patch(new T.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 1, envMapIntensity: .5, side: o && o.beide ? T.DoubleSide : T.FrontSide }), { welt: true, boden: !!(o && o.boden), wesen: !!(o && o.wesen) }); };

  // ---------- Menschenmengen ----------
  const SCHAR_K = `attribute vec4 skIdx; attribute vec4 skWgt; attribute vec3 aAn; uniform highp sampler2D uBon;
mat4 pwRow(float r){ int y=int(r); mat4 M=mat4(0.); for(int k=0;k<4;k++){ float w=skWgt[k]; if(w>0.){ int x=int(skIdx[k])*3; vec4 a=texelFetch(uBon,ivec2(x,y),0),b=texelFetch(uBon,ivec2(x+1,y),0),c=texelFetch(uBon,ivec2(x+2,y),0); M+=w*mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); } } return M; }
mat4 pwBone(){ mat4 A=pwRow(aAn.x); return aAn.z>0.?A*(1.-aAn.z)+pwRow(aAn.y)*aAn.z:A; }`;
  /* Nebelwesen: aLa = Phase, Gehstärke, Biss, Zerfall; Beine schwingen gegenläufig, der Leib atmet */
  const WESEN_K = St.WESEN_K = `attribute vec4 aLa; vec3 pwWesen(vec3 p){ float b=1.-smoothstep(.0,.62,p.y); float s=sin(aLa.x+(p.x>0.?0.:3.14)+p.z*2.6); p.z+=b*s*.34*aLa.y; p.y+=b*max(0.,cos(aLa.x+(p.x>0.?0.:3.14)+p.z*2.6))*.16*aLa.y; p.x+=sin(p.z*1.7+aLa.x*.5)*.05*(1.+aLa.y); p.y+=(1.-b)*sin(aLa.x*.7+p.z)*.03; p.z+=(1.-b)*smoothstep(.1,.9,p.z)*aLa.z*.7; p.y+=(1.-b)*smoothstep(.1,.9,p.z)*aLa.z*.25; p.y*=1.-aLa.w*.85; p.xz*=1.+aLa.w*.4; return p; }`;
  const FPS = 20;
  St.CLIPS = ['steh', 'wacht', 'gehen', 'laufen', 'gehenW', 'laufenW', 'tragen', 'schleppen', 'hieb', 'stoss', 'schuss', 'zauber', 'haemmern', 'pflegen', 'beugen', 'treffer', 'fallen', 'husten', 'reden', 'liegen', 'sitzen'];
  function Vorlage(g) {
    const o = null; let mesh = null; g.scene.traverse(m => { if (m.isSkinnedMesh) mesh = m; }); const S = mesh.skeleton, rig = PW.Bew.rig(g.scene, g.asset.extras || {}), names = (o && o.clips) || St.CLIPS; const rows = {}; let n = 0;
    names.forEach(c => { const d = PW.Bew.dauer(c), k = Math.max(2, Math.round(d * FPS)); rows[c] = [n, k, d, !!PW.Bew.CLIPS[c].once]; n += k; });
    const w = S.bones.length * 3, D = new Float32Array(w * n * 4), m = new T.Matrix4(); g.scene.updateMatrixWorld(true);
    names.forEach(c => { const [r0, k, d, once] = rows[c]; for (let i = 0; i < k; i++) { PW.Bew.pose(rig, c, d * i / (once ? k - 1 : k)); g.scene.updateMatrixWorld(true); S.bones.forEach((b, j) => { m.multiplyMatrices(b.matrixWorld, S.boneInverses[j]); const e = m.elements, q = ((r0 + i) * w + j * 3) * 4; for (let a = 0; a < 3; a++) for (let z = 0; z < 4; z++) D[q + a * 4 + z] = e[z * 4 + a]; }); } });
    const tx = new T.DataTexture(D, w, n, T.RGBAFormat, T.FloatType); tx.minFilter = tx.magFilter = T.NearestFilter; tx.generateMipmaps = false; tx.needsUpdate = true;
    const mat = mesh.material; mat.envMapIntensity = .55; mat.userData.u = { uBon: { value: tx } }; if (mat.alphaTest || mat.transparent) { mat.transparent = false; mat.alphaTest = .42; } patch(mat, { schar: true }); return { src: mesh.geometry, mat, tx, rows, rig };
  }
  function Schar(V, parent, max, o) {
    const src = V.src, mat = V.mat, rows = V.rows, rig = V.rig, geo = new T.BufferGeometry(); ['position', 'normal', 'uv'].forEach(k => { if (src.attributes[k]) geo.setAttribute(k, src.attributes[k]); }); geo.setIndex(src.index); if (geo.attributes.uv) geo.setAttribute('uv2', geo.attributes.uv); geo.setAttribute('skIdx', src.attributes.skinIndex); geo.setAttribute('skWgt', src.attributes.skinWeight);
    const an = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3); an.setUsage(T.DynamicDrawUsage); geo.setAttribute('aAn', an);
    const I = new T.InstancedMesh(geo, mat, max); I.instanceMatrix.setUsage(T.DynamicDrawUsage); I.frustumCulled = false; I.count = 0; I.castShadow = !(o && o.ohneSchatten); I.receiveShadow = true;
    const dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: mat.alphaTest ? mat.map : null, alphaTest: mat.alphaTest || 0 }); dep.onBeforeCompile = s => { s.uniforms.uBon = mat.userData.u.uBon; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + SCHAR_K).replace('#include <begin_vertex>', 'vec3 transformed=(pwBone()*vec4(position,1.)).xyz;'); }; I.customDepthMaterial = dep; I.instanceColor = new T.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
    parent.add(I); this.I = I; this.an = an; this.rows = rows; this.max = max; this.n = 0; this.tris = geo.index.count / 3; this.boden = rig.boden; this.rig = rig; this._m = new T.Matrix4(); this._q = new T.Quaternion(); this._p = new T.Vector3(); this._s = new T.Vector3(); this._y = new T.Vector3(0, 1, 0); this._c = new T.Color();
  }
  /* Zeile im Bewegungsbild: Clip und Zeit in Sekunden → [Zeile a, Zeile b, Mischung] */
  Schar.prototype.zeile = function (clip, t, out) { const r = this.rows[clip] || this.rows.steh; let u = t / r[2] * (r[3] ? r[1] - 1 : r[1]); if (r[3]) u = Math.min(u, r[1] - 1.001); else u = ((u % r[1]) + r[1]) % r[1]; const a = Math.floor(u), b = r[3] ? Math.min(r[1] - 1, a + 1) : (a + 1) % r[1]; out[0] = r[0] + a; out[1] = r[0] + b; out[2] = u - a; return out; };
  const _z = [0, 0, 0], _z2 = [0, 0, 0];
  /* zeichnen: Ort (m im Elternraum), Blickrichtung, Größe, Clip+Zeit, optional Übergang aus altem Clip */
  Schar.prototype.put = function (x, y, z, yaw, s, clip, t, tint, alt, altT, k) {
    if (this.n >= this.max) return; const i = this.n++; s = s || 1; this._p.set(x, y - this.boden * s, z); this._q.setFromAxisAngle(this._y, yaw); this._s.set(s, s, s); this.I.setMatrixAt(i, this._m.compose(this._p, this._q, this._s)); this.zeile(clip, t, _z);
    if (alt && k < 1) { this.zeile(alt, altT, _z2); this.an.setXYZ(i, _z2[0], _z[0], k); } else this.an.setXYZ(i, _z[0], _z[1], _z[2]);
    this.I.setColorAt(i, tint ? this._c.set(tint) : this._c.setRGB(1, 1, 1));
  };
  /* wie put, aber mit fertiger Lage (Matrix) und Zusatzmaß; für Ansichten im kleinen Maßstab */
  Schar.prototype.putM = function (m4, clip, t, tint, k) { if (this.n >= this.max) return; const i = this.n++, e = this._m.copy(m4).elements; for (let a = 0; a < 12; a++) e[a] *= k; e[13] -= this.boden * k * Math.hypot(m4.elements[4], m4.elements[5], m4.elements[6]); this.I.setMatrixAt(i, this._m); this.zeile(clip, t, _z); this.an.setXYZ(i, _z[0], _z[1], _z[2]); this.I.setColorAt(i, tint ? this._c.set(tint) : this._c.setRGB(1, 1, 1)); };
  Schar.prototype.dauer = function (c) { return (this.rows[c] || this.rows.steh)[2]; };
  Schar.prototype.weg = function () { if (this.I.parent) this.I.parent.remove(this.I); this.I.dispose(); };
  Schar.prototype.flush = function () { this.I.count = this.n; this.I.visible = this.n > 0; this.I.instanceMatrix.needsUpdate = true; this.an.needsUpdate = true; if (this.I.instanceColor) this.I.instanceColor.needsUpdate = true; this.n = 0; };
  const vor = new Map(); St.vorlage = url => { if (!vor.has(url)) vor.set(url, new Promise((ok, no) => new T.GLTFLoader().load(url, g => ok(Vorlage(g)), undefined, e => { vor.delete(url); no(e); }))); return vor.get(url); };
  St.schar = (url, parent, max, o) => St.vorlage(url).then(v => new Schar(v, parent, max, o));
  /* Laternen einer Bühne setzen (Rest aus): [{x,y,z,r,c,k}] */
  St.lampen = function (L, t) { for (let i = 0; i < St.LAMPEN; i++) { const l = L[i], u = U.uLamp.value[i], c = U.uLampC.value[i]; if (!l) { u.set(0, -99, 0, .01); c.setRGB(0, 0, 0); continue; } const s = l.x * 3.1 + l.z, f = 1 + .13 * Math.sin(t * 9 + s) + .09 * Math.sin(t * 17.3 + s * 2); u.set(l.x, l.y, l.z, l.r); c.set(l.c).convertSRGBToLinear().multiplyScalar(l.k * 4 * f); } };
})(typeof window !== 'undefined' ? window : globalThis);
