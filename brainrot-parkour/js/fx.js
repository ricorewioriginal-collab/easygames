/* Brainrot Parkour – Bildeffekte ohne Zusatz-Bibliothek: gemalter Himmel (Verlauf, Sonne, Wolken, Sterne, Polarlicht), Flüssigkeiten
 * (Soße, Limo, Lava, Wolkenmeer) und Nachbearbeitung (Leuchten, ACES, Sättigung, Vignette). Fällt ohne WebGL2 auf direktes Rendern zurück. */
(function () {
  'use strict';
  const T = THREE, lin = c => new T.Color(c).convertSRGBToLinear();
  const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
  const time = { value: 0 };
  /* ---------- Himmel ---------- */
  function sky() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: time, c0: { value: new T.Color() }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, sc: { value: new T.Color() }, sd: { value: new T.Vector3(.4, .35, 1).normalize() }, cl: { value: .6 }, st: { value: 0 }, au: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 c0,c1,c2,sc,sd;uniform float t,cl,st,au;varying vec3 d;${NOISE}
        void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(c1,c0,smoothstep(.02,.65,y));c=mix(c,c2,smoothstep(.02,-.35,y));
          float s=max(dot(v,sd),0.);c+=sc*(pow(s,900.)*7.+pow(s,60.)*.35+pow(s,8.)*.18);
          vec2 q=v.xz/(abs(y)+.22);
          if(st>0.){vec2 g=v.xz/(abs(y)+.6)*46.;vec2 i=floor(g);float h=h21(i);float r=length(fract(g)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.6);c+=st*step(.86,h)*smoothstep(.12,.0,r)*(1.2+sin(t*3.+h*90.))*vec3(1.2,1.15,1.4);}
          if(au>0.){float b=fbm(vec2(q.x*1.4+t*.04,q.y*.35));float w=smoothstep(.42,.72,b)*smoothstep(.04,.3,y)*smoothstep(.95,.4,y);c+=au*w*mix(vec3(.1,1.1,.6),vec3(.9,.2,1.2),fbm(q*.7+t*.03));}
          if(cl>0.){float n=fbm(q*1.15+vec2(t*.012,t*.006));float k=smoothstep(.5,.78,n)*smoothstep(-.02,.2,abs(y))*cl;vec3 cc=mix(c1*1.05,vec3(1.)*(.7+.5*max(c1.r,max(c1.g,c1.b))),smoothstep(.5,.9,n));c=mix(c,cc+sc*pow(s,6.)*.4,k);}
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` });
    const o = new T.Mesh(new T.SphereGeometry(380, 40, 24), m); o.renderOrder = -10; o.frustumCulled = false; return o;
  }
  /* ---------- Flüssigkeit (Weltkoordinaten: alle Flächen passen nahtlos zusammen) ---------- */
  const LIQ = { sauce: ['#b81806', '#ff5a24', '#ffb070', .1, 0], water: ['#0a8ac0', '#38d8e8', '#ffffff', .05, 1], choco: ['#3a1808', '#8a4a24', '#ffc890', .05, 0], smoothie: ['#5a8a10', '#b8e03a', '#fff6a0', .1, 0], limo: ['#1a0850', '#c81aff', '#3af0ff', 1.1, 0], ice: ['#0a4a90', '#4ab8f0', '#ffffff', .1, 1], magma: ['#1c0502', '#c82a04', '#ffb020', 1.6, 2], cloud: ['#7f9ae6', '#f6f4ff', '#fff2d8', .12, 3] };
  function liquid(kind, o) {
    const L = LIQ[kind] || LIQ.sauce; o = o || {};
    return new T.ShaderMaterial({ transparent: !!o.alpha, uniforms: { t: time, a: { value: lin(L[0]) }, b: { value: lin(L[1]) }, h: { value: lin(L[2]) }, g: { value: L[3] }, m: { value: L[4] }, fc: { value: lin(o.fog || '#ffffff') }, al: { value: o.alpha || 1 }, fr: { value: new T.Vector2(o.near || 90, o.far || 330) } },
      vertexShader: 'varying vec3 w;varying vec3 n;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `uniform vec3 a,b,h,fc;uniform float t,g,m,al;uniform vec2 fr;varying vec3 w;varying vec3 n;${NOISE}
        void main(){vec2 p=abs(n.y)>.5?w.xz*.075:vec2(w.x+w.z,w.y)*.075;vec2 f=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));float k=fbm(p*1.4+f*1.7+t*.03);float dist=length(w-cameraPosition);
          vec3 c=mix(a,b,smoothstep(.2,.85,k));float e=smoothstep(.56,.7,k);
          if(m>.5&&m<1.5){float r=abs(fract(k*5.-t*.12)-.5);c=mix(c,h,smoothstep(.455,.5,r)*.3);}
          else if(m>1.5&&m<2.5){float r=1.-abs(k-.5)*9.;c=mix(a*1.2,b,clamp(r,0.,1.));c+=h*g*pow(clamp(r,0.,1.),3.);}
          else if(m>2.5){c=mix(a,b,smoothstep(.3,.6,k));}
          else c+=h*(e*.22+g*smoothstep(.6,.75,k)*.5);
          vec3 vd=normalize(cameraPosition-w);vec3 nn=normalize(vec3((f.x-.5)*1.2,1.,(f.y-.5)*1.2));float sp=pow(max(dot(reflect(-normalize(vec3(.5,.8,.35)),nn),vd),0.),m>2.5?4.:70.);c+=h*sp*(m>2.5?.05:.9);
          c=mix(c,fc,smoothstep(fr.x,fr.y,dist));gl_FragColor=vec4(c,al);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` });
  }
  /* ---------- Nachbearbeitung ---------- */
  function post(R) {
    const gl2 = R.capabilities.isWebGL2, cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc.add(quad);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (fs, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
    const bright = mk('uniform sampler2D s;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 q=min(texture2D(s,u+o*px).rgb,vec3(12.));c+=q;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.35,2.8,l),1.);}', { s: { value: null }, px: { value: new T.Vector2() } });
    const blur = mk('uniform sampler2D s;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(s,u).rgb*.227;c+=(texture2D(s,u+d*1.385).rgb+texture2D(s,u-d*1.385).rgb)*.316;c+=(texture2D(s,u+d*3.231).rgb+texture2D(s,u-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}', { s: { value: null }, d: { value: new T.Vector2() } });
    const comp = mk(`uniform sampler2D s,b1,b2;uniform float ex,bl,sat,vig,fl;uniform vec3 fc;varying vec2 u;
      vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
      void main(){vec3 c=texture2D(s,u).rgb+(texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.75)*bl;c*=ex/.6;
        c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=rrt(c);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;c=clamp(c,0.,1.);
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);vec2 q=u-.5;c*=1.-vig*dot(q,q)*1.5;c=mix(c,fc,fl);c=clamp(c,0.,1.);
        gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`, { s: { value: null }, b1: { value: null }, b2: { value: null }, ex: { value: 1 }, bl: { value: .9 }, sat: { value: 1.24 }, vig: { value: .42 }, fl: { value: 0 }, fc: { value: new T.Color(1, 1, 1) } });
    let main = null, a1, a2, b1, b2, on = false; const opt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
    const P = {
      ok: gl2 && !!(R.extensions.get('EXT_color_buffer_float') || R.extensions.get('EXT_color_buffer_half_float')), flash: comp.uniforms.fl, flashCol: comp.uniforms.fc, bloom: comp.uniforms.bl,
      size(w, h, msaa) { [main, a1, a2, b1, b2].forEach(r => r && r.dispose()); w = Math.max(2, Math.floor(w)); h = Math.max(2, Math.floor(h)); main = msaa ? new T.WebGLMultisampleRenderTarget(w, h, opt) : new T.WebGLRenderTarget(w, h, opt); if (msaa) main.samples = 4; const q = Object.assign({ depthBuffer: false }, opt), rt = k => new T.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), q); a1 = rt(4); a2 = rt(4); b1 = rt(12); b2 = rt(12); bright.uniforms.px.value.set(1.5 / w, 1.5 / h); },
      set on(v) { on = v && P.ok; R.toneMapping = on ? T.NoToneMapping : T.ACESFilmicToneMapping; }, get on() { return on; },
      render(scene, camera, exposure) {
        if (!on) { R.toneMappingExposure = exposure; R.setRenderTarget(null); R.render(scene, camera); return; }
        const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(sc, cam); }, bl = (src, tmp, k) => { blur.uniforms.s.value = src.texture; blur.uniforms.d.value.set(k / src.width, 0); pass(blur, tmp); blur.uniforms.s.value = tmp.texture; blur.uniforms.d.value.set(0, k / src.height); pass(blur, src); };
        R.setRenderTarget(main); R.render(scene, camera); const sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; bright.uniforms.s.value = main.texture; pass(bright, a1); bl(a1, a2, 1); blur.uniforms.s.value = a1.texture; blur.uniforms.d.value.set(1 / a1.width, 0); pass(blur, b1); bl(b1, b2, 1); bl(b1, b2, 1.6);
        comp.uniforms.s.value = main.texture; comp.uniforms.b1.value = a1.texture; comp.uniforms.b2.value = b1.texture; comp.uniforms.ex.value = exposure; pass(comp, null); R.shadowMap.autoUpdate = sh;
      },
    };
    return P;
  }
  window.BRFx = { sky, liquid, post, time, lin };
})();
