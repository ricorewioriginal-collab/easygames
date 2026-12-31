// Groove Arena – Show-Arena (Grundlage: show-me-your-voice/js/arena3d.js): spiegelnde Bühne, LED-Wand, Traversen, Moving Heads, Lichtstrahlen und Publikum.
// Bewegung und Leuchten rechnet die Grafikkarte (Shader), damit das Handy trotz voller Halle flüssig bleibt.
import * as THREE from '../vendor/three/three.module.min.js';
import { Reflector } from '../vendor/three/addons/objects/Reflector.js';

const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;

export function buildArena({ s, r, mobile, FLOOR, loader }) {   // base = Bühne mit Spiegelboden und Hauptlicht (in jeder Welt), root = Halle
  const U = { t: { value: 0 }, e: { value: 0.4 }, beat: { value: 0 }, hue: { value: 0.88 }, dim: { value: 1 }, led: { value: 0 } };   // gemeinsame Werte aller Shader
  const root = new THREE.Group(), base = new THREE.Group(); s.add(root, base);
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.6, roughness: 0.42, envMapIntensity: 0.4 });
  const alu = new THREE.MeshStandardMaterial({ color: 0x5c5f6b, metalness: 1, roughness: 0.38 });
  const M = (g, m, x, y, z, par) => { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); (par || root).add(o); return o; };
  const glow = (k) => new THREE.ShaderMaterial({ uniforms: Object.assign({ k: { value: k || 1 } }, U), vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: NOISE + 'uniform float t,e,beat,hue,dim,k;varying vec3 w;void main(){float a=atan(w.x,w.z);vec3 c=mix(hue_(0.),vec3(1.),.12);c=mix(c,hue_(.16),.5+.5*sin(a*3.+t*.8));float run=.55+.45*sin(a*14.-t*4.);gl_FragColor=vec4(c*k*dim*(.9+run*(.5+e)+beat*e),1.);}'.replace(/hue_\(([^)]*)\)/g, 'clamp(abs(mod((hue+$1)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.)') });

  // ---------- Bühne: drei Stufen, Lichtkanten, spiegelnder Boden ----------
  [[5.3, 5.36, 0.16, 0.34], [5.85, 5.9, 0.15, 0.185], [6.4, 6.45, 0.11, 0.055]].forEach(([a, b, h, y], i) => { M(new THREE.CylinderGeometry(a, b, h, 128), black, 0, y, 0, base).receiveShadow = true; const ed = M(new THREE.TorusGeometry(a + 0.012, 0.018, 8, 200), glow(i ? 0.9 : 1.7), 0, y + h / 2 - 0.02, 0, base); ed.rotation.x = Math.PI / 2; });
  const RS = mobile ? 384 : 1024;
  const deck = new Reflector(new THREE.CircleGeometry(5.29, 128), { textureWidth: RS, textureHeight: RS, clipBias: 0.003, multisample: mobile ? 0 : 4, shader: {
    name: 'Buehnenboden', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, mir: { value: 1 }, px: { value: 1 / RS } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 w;varying vec2 p2;void main(){vUv=textureMatrix*vec4(position,1.);p2=position.xy;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: NOISE + `uniform sampler2D tDiffuse;uniform float t,e,beat,hue,dim,mir,px,led;varying vec4 vUv;varying vec3 w;varying vec2 p2;
      void main(){float r=length(p2),a=atan(p2.x,p2.y);vec3 V=normalize(cameraPosition-w);float fr=.1+.75*pow(1.-max(V.y,0.),3.);
        float scratch=fbm(p2*vec2(9.,9.));vec2 uv=vUv.xy/vUv.w+(vec2(vn(p2*38.),vn(p2*38.+7.))-.5)*.004;vec3 c=vec3(0.);float ws=0.;
        for(int i=-3;i<=3;i++){float g=exp(-float(i*i)*.18);c+=texture2D(tDiffuse,uv+vec2(float(i)*px*1.3,float(i)*px*3.4)).rgb*g;c+=texture2D(tDiffuse,uv+vec2(float(i)*px*2.2,-float(i)*px*2.6)).rgb*g;ws+=2.*g;}
        c=min(c/ws,vec3(4.))*fr*(.75+.35*scratch)*mir;
        vec3 base=vec3(.012,.011,.02)*(0.8+.5*scratch);
        float seg=abs(fract(a/6.28318*24.)-.5)*r;float seam=smoothstep(.018,.0,abs(seg-.5*r)*.26)*step(1.7,r);
        base*=1.-.6*seam;
        vec3 h1=hue_(0.),h2=hue_(.14);float L=0.;
        L+=smoothstep(.025,.0,abs(r-1.62))*1.2;L+=smoothstep(.02,.0,abs(r-3.5))*.7;L+=smoothstep(.03,.0,abs(r-5.12))*1.3;
        float puls=smoothstep(.35,.0,abs(r-fract(t*.35)*6.))*.10*e;
        float pool=exp(-r*r*.42);
        vec3 col=base+c+mix(h1,h2,.5+.5*sin(a*2.+t*.5))*(L*(.5+.7*e+.5*beat*e)+puls)*dim+vec3(1.,.86,.72)*pool*.075*dim;
        if(led>.01){vec2 g=p2*1.15,id=floor(g),f=abs(fract(g)-.5);float k=h21(id+floor(t*1.05)*vec2(3.1,1.7)),on=smoothstep(.52,.6,k);float wave=smoothstep(1.1,.0,abs(length(id+.5)/1.15-(1.-beat)*5.));
          vec3 tc=clamp(abs(mod((hue+floor(k*7.)*.09)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);float edge=smoothstep(.47,.43,max(f.x,f.y)),in2=.55+.45*smoothstep(.5,.0,length(f));
          col=mix(col,vec3(.008)+c*1.15+mix(tc,vec3(1.),.15)*edge*in2*(on*.62+.05+wave*.4*e)*dim,led*smoothstep(5.1,5.0,r));}
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace(/hue_\(([^)]*)\)/g, 'clamp(abs(mod((hue+$1)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.)') } });
  Object.assign(deck.material.uniforms, U); deck.rotation.x = -Math.PI / 2; deck.position.y = FLOOR + 0.002; base.add(deck);
  const mirRender = deck.onBeforeRender; let mirOn = true, nth = 0; deck.onBeforeRender = function (...a) { if (mirOn && (!mobile || (nth++ & 1) === 0)) mirRender.apply(deck, a); };   // Handy: Spiegelung nur jedes zweite Bild
  const sh = M(new THREE.CircleGeometry(5.29, 64), new THREE.ShadowMaterial({ opacity: 0.55 }), 0, FLOOR + 0.006, 0, base); sh.rotation.x = -Math.PI / 2; sh.receiveShadow = true;
  const floor = M(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x050508, roughness: 0.3, metalness: 0.4, envMapIntensity: 0.12 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  for (let i = 0; i < 3; i++) M(new THREE.BoxGeometry(2.6, 0.14, 0.34), black, 0, 0.07 + i * 0.12, 7.1 - i * 0.34 - 0.2);

  // ---------- LED-Wand: gebogen, Bild kommt aus dem Shader, Titel aus einer Textur ----------
  const tc = document.createElement('canvas'); tc.width = mobile ? 1024 : 2048; tc.height = tc.width / 4; const tg = tc.getContext('2d'), tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
  let cur = null;
  function text(x) { if (x === cur) return; cur = x; const W = tc.width, H = tc.height; tg.clearRect(0, 0, W, H); if (x) {
      const words = x.split(' '), half = Math.ceil(words.length / 2), two = words.length > 2 || x.length > 14 && words.length > 1, ls = two ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [x];
      let fs = H * (two ? 0.4 : 0.6); tg.textAlign = 'center'; tg.textBaseline = 'middle'; const F = () => { tg.font = `900 ${fs}px "Red Hat Display", system-ui, sans-serif`; }; F(); const wd = Math.max(...ls.map(l => tg.measureText(l).width)); if (wd > W * 0.94) { fs *= W * 0.94 / wd; F(); }
      tg.fillStyle = '#fff'; ls.forEach((l, i) => tg.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * fs * 1.04)); }
    tt.needsUpdate = true; ledM.uniforms.has.value = x ? 1 : 0; }
  const ledM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: Object.assign({ map: { value: tt }, has: { value: 0 }, part: { value: 0 }, res: { value: new THREE.Vector2(620, 220) } }, U),
    vertexShader: 'varying vec2 u;varying float d;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: NOISE + `uniform sampler2D map;uniform float t,e,beat,hue,dim,has,part;uniform vec2 res;varying vec2 u;varying float d;
      void main(){vec2 px=floor(u*res)/res,p=(px-.5)*vec2(res.x/res.y,1.);float R=length(p),A=atan(p.y,p.x);
        vec3 a=hue_(0.),b=hue_(.13),c2=hue_(-.16);
        float n=fbm(p*2.2+vec2(t*.12,-t*.08)),n2=fbm(p*4.+n*2.2-t*.15);
        vec3 col=mix(c2*.10,a*.34,smoothstep(.25,.8,n));col+=b*.30*pow(n2,3.)*2.;
        float rays=pow(max(0.,sin(A*9.+t*.5+n*1.4)),6.)*smoothstep(.12,.7,R)*smoothstep(1.9,.5,R);col+=mix(a,b,.5)*rays*(.22+.4*e);
        float rg=0.;for(int i=0;i<3;i++){float q=fract(t*.16+float(i)/3.);rg+=smoothstep(.03,.0,abs(R-q*1.8))*(1.-q);}col+=mix(b,vec3(1.),.4)*rg*(.2+.5*e);
        float bar=floor((px.x)*64.);float hh=(.10+.34*(.35+e))*(.35+.65*vn(vec2(bar*.9,t*2.6)))*(.75+.4*beat);float cell=step(.18,fract(px.x*64.))*step(.25,fract(px.y*34.));col+=mix(a,vec3(1.,.78,.3),px.y*2.2)*step(px.y,hh)*cell*.55*(1.-has*.45);
        vec2 sp=px*vec2(90.,34.);float st=h21(floor(sp));col+=vec3(1.)*step(.985,st)*smoothstep(.45,.0,length(fract(sp)-.5))*(.4+.6*sin(t*3.+st*90.));
        if(has>.5){vec2 q=(px-vec2(.5,.56))*vec2(2.35,1.95*(res.x/res.y)/4.*1.02*2.05)+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float m=texture2D(map,q).a,g=texture2D(map,q,3.8).a+texture2D(map,q,5.2).a;col*=1.-.55*min(1.,g);col+=mix(a,b,q.y)*g*.55*(1.-m);col=mix(col,mix(vec3(1.),mix(b,vec3(1.),.72),q.y)*1.25,m);}}
        vec2 f=fract(u*res)-.5;float dots=mix(smoothstep(.55,.2,length(f))*1.5,1.,smoothstep(7.,13.,d));   // nah dran sieht man die einzelnen LEDs
        vec2 pn=abs(fract(u*vec2(16.,6.))-.5);float gap=1.-.35*smoothstep(.494,.499,max(pn.x,pn.y));
        gl_FragColor=vec4(col*dots*gap*dim*.62,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace(/hue_\(([^)]*)\)/g, 'clamp(abs(mod((hue+$1)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.)') });
  const WR = 13, arc = (r0, h, a) => new THREE.CylinderGeometry(r0, r0, h, 96, 1, true, Math.PI - a / 2, a), wy = 4.75;
  const flip = g => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); return g; };
  const wall = M(flip(arc(WR, 6.6, 1.42)), ledM, 0, wy, 4.6);
  const sideM = ledM.clone(); Object.assign(sideM.uniforms, U, { has: { value: 0 } }); sideM.uniforms.res.value = new THREE.Vector2(60, 220);
  for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) { const a = Math.PI + sg * (0.80 + i * 0.13), x = Math.sin(a) * (WR - 0.5 - i * 0.25), z = 4.6 + Math.cos(a) * (WR - 0.5 - i * 0.25), hh = 7.4 - i * 0.7; const p = M(new THREE.PlaneGeometry(0.95, hh), sideM, x, hh / 2 + 0.5, z); p.lookAt(0, hh / 2 + 0.5, 4.6); const bk = M(new THREE.BoxGeometry(1.08, hh + 0.14, 0.2), black, x * 1.012, hh / 2 + 0.5, z - 0.14); bk.rotation.copy(p.rotation); }
  // Rahmen der Wand mit Lichtkante
  [wy - 3.42, wy + 3.42].forEach((y, i) => { M(arc(WR - 0.02, 0.22, 1.46), new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide }), 0, y, 4.6); M(arc(WR - 0.05, 0.035, 1.46), Object.assign(glow(1.3), { side: THREE.DoubleSide }), 0, y + (i ? -0.1 : 0.1), 4.6); });

  // ---------- Traversen: echtes Gitter, eine Instanz je Rohr ----------
  const tubes = []; const tube = (a, b, rr) => tubes.push([a.clone(), b.clone(), rr]);
  function truss(a, b, w) { const d = b.clone().sub(a), L = d.length(), n = Math.max(2, Math.round(L / (w * 1.5))); d.normalize(); const up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), sx = up.clone().cross(d).normalize(), sy = d.clone().cross(sx);
    const c = (k, i) => a.clone().addScaledVector(d, L * i / n).addScaledVector(sx, (k & 1 ? 1 : -1) * w / 2).addScaledVector(sy, (k & 2 ? 1 : -1) * w / 2);
    for (let k = 0; k < 4; k++) tube(c(k, 0), c(k, n), 0.032);
    for (let i = 0; i < n; i++) [[0, 1], [1, 3], [3, 2], [2, 0]].forEach(([p, q], f) => tube(c(i + f & 1 ? q : p, i), c(i + f & 1 ? p : q, i + 1), 0.015)); }
  const P3 = (x, y, z) => new THREE.Vector3(x, y, z), TY = 8.7, TR = 5.4, CZ = 0.4;
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28318, b = (i + 1) / 16 * 6.28318; truss(P3(Math.sin(a) * TR, TY, CZ + Math.cos(a) * TR), P3(Math.sin(b) * TR, TY, CZ + Math.cos(b) * TR), 0.32); }
  for (const x of [-10.4, 10.4]) { truss(P3(x, 0, -2.6), P3(x, 10.4, -2.6), 0.42); truss(P3(x * 0.98, 10.2, -2.6), P3(x * 0.98, 10.2, 8), 0.36); }
  truss(P3(-10.4, 10.2, -2.6), P3(10.4, 10.2, -2.6), 0.42); truss(P3(-10.2, 10.2, 7.5), P3(10.2, 10.2, 7.5), 0.36);
  const tI = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), alu, tubes.length), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), Y = P3(0, 1, 0);
  tubes.forEach(([a, b, rr], i) => { const d = b.clone().sub(a), l = d.length(); qt.setFromUnitVectors(Y, d.normalize()); m4.compose(a.clone().add(b).multiplyScalar(0.5), qt, P3(rr, l, rr)); tI.setMatrixAt(i, m4); }); root.add(tI);

  // ---------- Moving Heads mit Lichtstrahl im Dunst ----------
  const beamV = 'varying vec3 n,v;varying float y;varying vec3 w;void main(){y=.5-uv.y;y=1.-uv.y;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w);gl_Position=projectionMatrix*viewMatrix*p;}';
  const beamF = NOISE + 'uniform float t,dim,k;uniform vec3 c;varying vec3 n,v;varying float y;varying vec3 w;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.4);float d=pow(1.-y,1.3)*1.5+.12*(1.-y);float hz=.55+.75*fbm(w.xy*.55+vec2(t*.12,w.z*.4-t*.05));gl_FragColor=vec4(c*f*d*hz*k*dim,1.);}';
  const coneG = new THREE.CylinderGeometry(0.07, 1, 1, 40, 1, true); coneG.translate(0, -0.5, 0);
  const heads = [], hBody = new THREE.CapsuleGeometry(0.15, 0.2, 4, 16), hYoke = new THREE.TorusGeometry(0.22, 0.035, 8, 20, Math.PI), hBase = new THREE.BoxGeometry(0.34, 0.12, 0.3), lensG = new THREE.CircleGeometry(0.115, 24);
  function mover(x, y, z, col, opt) { const par = opt.key ? base : root, g = new THREE.Group(); g.position.set(x, y, z); root.add(g); M(hBase, black, 0, 0.36, 0, g); const yk = M(hYoke, black, 0, 0.06, 0, g); yk.scale.y = 1.2; const hd = new THREE.Group(); g.add(hd); M(hBody, black, 0, 0, 0, hd);
    const c = new THREE.Color(col), lens = M(lensG, new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(5), toneMapped: false }), 0, -0.262, 0, hd); lens.rotation.x = Math.PI / 2;
    const bm = new THREE.Mesh(coneG, new THREE.ShaderMaterial({ uniforms: { t: U.t, dim: U.dim, c: { value: c }, k: { value: 1 } }, vertexShader: beamV, fragmentShader: beamF, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); bm.position.y = -0.27; hd.add(bm);
    let L = null; if (opt.light) { L = new THREE.SpotLight(c, opt.light, 30, opt.ang * 1.25, 0.7, 1.15); L.position.set(x, y, z); par.add(L, L.target); if (opt.shadow && r.shadowMap.enabled) { L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -0.0004; L.shadow.normalBias = 0.03; L.shadow.radius = 5; } }
    heads.push(Object.assign({ g, hd, bm, L, c, lens, at: P3(x, y, z), ph: heads.length * 1.7, ang: 0.1, len: 13, str: 1 }, opt)); }
  const HC = [0xff2aa0, 0x7a4cff, 0x2ab4ff, 0xffb040];
  mover(0, TY - 0.5, CZ + TR, 0xfff0dc, { light: 62, ang: 0.26, key: true, shadow: true, str: 0.34 });
  for (let i = 1; i < 12; i++) { const a = i / 12 * 6.28318; mover(Math.sin(a) * TR, TY - 0.5, CZ + Math.cos(a) * TR, HC[i % 4], { ang: 0.055, str: 0.75, ring: a, light: i === 4 ? 210 : i === 8 ? 210 : 0 }); }
  for (let i = 0; i < 6; i++) mover(-7.5 + i * 3, 9.7, -2.6, HC[(i + 1) % 4], { ang: 0.05, str: 0.7, back: i });
  for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) mover(sg * (6.6 + i * 0.75), 0.35, -3.2 + i * 0.9, HC[(i + (sg > 0 ? 2 : 0)) % 4], { ang: 0.04, str: 0.9, up: sg, len: 15 });
  const tmp = P3(), dn = P3(0, -1, 0), aimT = P3();
  function aim(h, x, y, z) { aimT.set(x, y, z); tmp.copy(aimT).sub(h.at).normalize(); h.hd.quaternion.setFromUnitVectors(dn, tmp); const R = Math.tan(h.ang) * h.len; h.bm.scale.set(R, h.len, R); if (h.L) h.L.target.position.copy(aimT); }

  // ---------- Lautsprecher-Türme ----------
  const grille = new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: 0.4, roughness: 0.75 });
  for (const sg of [-1, 1]) { for (let i = 0; i < 8; i++) { const b = M(new THREE.BoxGeometry(1.25, 0.36, 0.7), black, sg * 8.3, 8.6 - i * 0.39, 1.2 + i * i * 0.012), f = M(new THREE.BoxGeometry(1.15, 0.29, 0.02), grille, 0, 0, 0.36, b); f.receiveShadow = true; b.rotation.x = i * 0.045; b.rotation.y = -sg * 0.2; }
    for (let i = 0; i < 2; i++) { M(new THREE.BoxGeometry(1.5, 0.85, 0.9), black, sg * 7.9, 0.43 + i * 0.87, 0.9); for (const q of [-0.36, 0.36]) { const c = M(new THREE.CylinderGeometry(0.3, 0.2, 0.06, 28), grille, sg * 7.9 + q, 0.43 + i * 0.87, 1.36); c.rotation.x = Math.PI / 2; } } }

  // ---------- Publikum: Menschen-Umrisse mit Lichtsaum, springen im Shader ----------
  const ppl = [], rows = mobile ? 7 : 11; for (let q = 0; q < rows; q++) for (const sg of [-1, 1]) { const R = 9.4 + q * 1.05, st = 0.62 / R; for (let a = 0.62; a < 2.15; a += st) if (Math.random() < (mobile ? 0.62 : 0.9)) ppl.push([sg * Math.sin(a + (Math.random() - 0.5) * st * 0.5) * R, q * 0.42, Math.cos(a) * R + 0.5, Math.random(), 0.92 + Math.random() * 0.16]); }
  const cM = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'attribute float ph;uniform float t,e;varying vec3 n,v,w;varying float q,k;void main(){q=ph;k=uv.x;vec3 p=position;float j=pow(max(0.,sin(t*(5.5+ph)+ph*30.)),2.);float up=smoothstep(1.15,1.7,p.y);p.y+=j*.15*e;p.x+=sin(t*1.8+ph*6.)*.045*p.y+up*sin(t*5.+ph*20.)*.05*(.3+e);vec4 m=modelMatrix*instanceMatrix*vec4(p,1.);w=m.xyz;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);v=normalize(cameraPosition-w);gl_Position=projectionMatrix*viewMatrix*m;}',
    fragmentShader: NOISE + 'uniform float t,e,beat,hue,dim;varying vec3 n,v,w;varying float q,k;float h1(float x){return fract(sin(x*91.7)*4375.5);}void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;vec3 L=normalize(vec3(-w.x,5.-w.y,-w.z-3.));float rim=pow(1.-max(dot(N,V),0.),2.);float l=max(dot(N,L),0.);vec3 a=HU(0.),b=HU(.14);vec3 skin=mix(vec3(.62,.4,.3),vec3(.2,.11,.07),step(.7,h1(q)));vec3 top=mix(vec3(.05,.05,.07),.45*clamp(abs(mod(h1(q+3.)*6.+vec3(0,4,2),6.)-3.)-1.,.12,1.),step(.45,h1(q+5.)));vec3 al=k<.15?skin:k<.5?top:k<.8?mix(vec3(.03,.02,.02),vec3(.3,.2,.1),h1(q+8.)*h1(q+8.)):vec3(.04,.045,.07);float fall=7./(7.+max(length(w.xz)-8.,0.)*2.);vec3 c=al*(.05+l*.5*fall*(.7+.5*e))+al*mix(a,b,fract(q*5.))*l*.7*fall+mix(a,b,fract(q*5.))*rim*l*.55*fall*(.6+.6*e+.4*beat*e);gl_FragColor=vec4(c*dim,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace(/HU\(([^)]*)\)/g, 'clamp(abs(mod((hue+$1)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.)') });
  // sechs echte Körperhaltungen (assets3d/cast/crowd.glb), zufällig verteilt
  if (loader) loader.loadAsync('assets3d/cast/crowd.glb').then(gl => { const G = []; gl.scene.traverse(o => { if (o.isMesh) G.push(o.geometry); });
    G.forEach((g, k) => { const L = ppl.filter((p, i) => (i * 7 + (i >> 3)) % G.length === k), im = new THREE.InstancedMesh(g, cM, L.length), ph = new Float32Array(L.length); L.forEach((p, i) => { qt.setFromAxisAngle(Y, Math.atan2(-p[0], -p[2]) + (p[3] - 0.5) * 0.5); m4.compose(P3(p[0], p[1], p[2]), qt, P3(p[4], p[4], p[4])); im.setMatrixAt(i, m4); ph[i] = p[3]; }); g.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 1)); im.frustumCulled = false; root.add(im); }); }).catch(() => {});
  for (let q = 1; q < rows; q++) for (const sg of [-1, 1]) { const g = new THREE.CylinderGeometry(8.9 + q * 1.05, 8.9 + q * 1.05, q * 0.42, 48, 1, true, sg > 0 ? 0.55 : -2.25, 1.7); M(g, new THREE.MeshStandardMaterial({ color: 0x08080d, roughness: 0.8, side: THREE.DoubleSide }), 0, q * 0.21, 0.5); }
  // Handylichter und Leuchtstäbe
  const lp = ppl.filter(() => Math.random() < 0.4), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lp.flatMap(p => [p[0] * 0.985, p[1] + 2.02 + Math.random() * 0.12, p[2]])), 3)); lg.setAttribute('ph', new THREE.BufferAttribute(new Float32Array(lp.map(p => p[3])), 1));
  const lights = new THREE.Points(lg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float ph;uniform float t,e;varying float q,a;void main(){q=ph;vec3 p=position;p.x+=sin(t*1.5+ph*5.)*.13;p.y+=pow(max(0.,sin(t*(5.5+ph)+ph*30.)),2.)*.17*e;vec4 m=modelViewMatrix*vec4(p,1.);a=.55+.45*sin(t*2.+ph*40.);gl_PointSize=min(26.,' + (mobile ? '95.' : '120.') + '/-m.z);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float hue,dim;varying float q,a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(.28,.0,d)*2.2+pow(max(0.,1.-d),3.)*.5;vec3 c=q<.55?vec3(.85,.92,1.):clamp(abs(mod((hue+q*.3)*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);gl_FragColor=vec4(c*k*a*dim,1.);}' })); lights.frustumCulled = false; root.add(lights);
  // Ränge im Hintergrund: Lichtbänder geben der Halle Tiefe
  [[24, 7.2], [26, 10.6], [28, 14]].forEach(([R, y], i) => { const b = M(new THREE.CylinderGeometry(R, R, 0.16, 128, 1, true), Object.assign(glow(0.34 - i * 0.08), { side: THREE.BackSide }), 0, y); b.renderOrder = -1; });

  // ---------- Umgebungslicht: gebautes Lichtstudio statt Standardraum, gibt Haut und Metall echte Glanzlichter ----------
  const es = new THREE.Scene(), box = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  es.background = new THREE.Color(0x0a0812); box(0xfff0e0, 9, 2, 6, 6, 5, 3); box(0xff3aa8, 7, -8, 2, -3, 3, 7); box(0x4a7cff, 7, 8, 2, -3, 3, 7); box(0xb060ff, 2.6, 0, 3, -9, 14, 5); box(0xffd9b0, 1.2, 0, 1, 9, 9, 3); box(0x201828, 1, 0, -5, 0, 20, 20);
  const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(es, 0.03).texture; s.environmentIntensity = 0.55; pm.dispose();
  const hemi = new THREE.HemisphereLight(0x5a4080, 0x08060c, 0.35); s.add(hemi);

  return {
    U, text, heads, wall, root, base, hemi, NOISE,
    low() { mirOn = false; deck.material.uniforms.mir.value = 0; heads.forEach((h, i) => { if (!h.key && i % 2) h.bm.visible = false; }); },   // langsames Gerät
    visible(v) { root.visible = v; },
    update(t, e, beat, hueDeg, dim) {
      U.t.value = t; U.e.value = e; U.beat.value = beat; U.hue.value = ((hueDeg % 360) + 360) % 360 / 360; U.dim.value = dim;
      heads.forEach((h, i) => { const sw = Math.sin(t * 0.6 + h.ph) * (0.7 + e), cw = Math.cos(t * 0.47 + h.ph);
        if (h.key) aim(h, 0, FLOOR + 0.4, 0.1); else if (h.ring != null) aim(h, Math.sin(h.ring + sw * 0.5) * (1.2 + 2.6 * (0.5 + 0.5 * cw)), 0, 0.4 + Math.cos(h.ring + sw * 0.5) * (1.2 + 2.6 * (0.5 + 0.5 * cw)));
        else if (h.back != null) aim(h, h.at.x * 1.5 + sw * 3, 0, 9 + cw * 3); else aim(h, h.at.x + h.up * (1.5 + sw * 2.5), 12, 2 + cw * 4);
        const k = h.key ? 1 : 0.45 + 0.55 * e + 0.5 * beat * e; h.bm.material.uniforms.k.value = h.str * k; if (h.L) h.L.intensity = h.light * dim * k; });
    }
  };
}
