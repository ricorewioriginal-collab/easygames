import * as THREE from 'three';
import type { Engine } from './engine';

/** Himmel, Licht, Nebel, Wasser – je Welt ein eigenes Farbklima */
export interface Theme {
  top: number; mid: number; low: number;
  sun: number; sunI: number; dir: [number, number, number];
  sky: number; ground: number; hemi: number;
  fog: number; near: number; far: number;
  clouds: number; cloud: number;
  stars?: number;
  aurora?: number;
}
export const THEMES: Record<string, Theme> = {
  wurzelwild: { top: 0x2f86e0, mid: 0x8fd3ff, low: 0xf4ffe0, sun: 0xfff0cc, sunI: 2.5, dir: [-0.5, 0.9, 0.55], sky: 0xbfe6ff, ground: 0x6fae4a, hemi: 0.75, fog: 0xc9f0e0, near: 55, far: 150, clouds: 0.5, cloud: 0xffffff },
  funkinsel: { top: 0x1173d6, mid: 0x5fd0f5, low: 0xfff2c4, sun: 0xfff3d0, sunI: 2.7, dir: [0.5, 1, 0.45], sky: 0xaee8ff, ground: 0xe8cf90, hemi: 0.75, fog: 0xb8ecf7, near: 60, far: 190, clouds: 0.38, cloud: 0xffffff },
  prismara: { top: 0x1f3f94, mid: 0x6fa8ec, low: 0xe6f0ff, sun: 0xffeedd, sunI: 1.9, dir: [0.55, 0.8, 0.5], sky: 0xc4dcff, ground: 0xb5c8ee, hemi: 0.6, fog: 0xc6dbf7, near: 50, far: 150, clouds: 0.3, cloud: 0xffffff, aurora: 0.8 },
  nova: { top: 0x05061c, mid: 0x1b1550, low: 0x5b2a86, sun: 0xdfe6ff, sunI: 2.0, dir: [-0.5, 0.9, 0.5], sky: 0x8f9bff, ground: 0x46307a, hemi: 0.7, fog: 0x1c1650, near: 80, far: 240, clouds: 0, cloud: 0x6a4fd0, stars: 1 },
  paradox: { top: 0x0b0f33, mid: 0x3b2270, low: 0xe0559a, sun: 0xb9c4ff, sunI: 2.0, dir: [0.45, 1, 0.4], sky: 0xa9a2ff, ground: 0x7a55b0, hemi: 1.5, fog: 0x6a3f9e, near: 60, far: 170, clouds: 0.15, cloud: 0x9a5cc0, stars: 0.6 },
  carnival: { top: 0x3a4bb0, mid: 0xf0859a, low: 0xffdf9e, sun: 0xffc98a, sunI: 2.3, dir: [-0.65, 0.7, 0.5], sky: 0xffc7d2, ground: 0xc98a6a, hemi: 0.75, fog: 0xffc3a6, near: 60, far: 170, clouds: 0.42, cloud: 0xffe3d0 },
};
const HASH = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+17.;a*=.5;}return v;}`;

export class Sky {
  readonly mesh: THREE.Mesh;
  readonly mat: THREE.ShaderMaterial;
  constructor(t: Theme) {
    this.mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        t: { value: 0 }, top: { value: new THREE.Color(t.top) }, mid: { value: new THREE.Color(t.mid) }, low: { value: new THREE.Color(t.low) }, sunC: { value: new THREE.Color(t.sun) }, cloudC: { value: new THREE.Color(t.cloud) },
        sun: { value: new THREE.Vector3(...t.dir).normalize() }, cl: { value: t.clouds }, st: { value: t.stars ?? 0 }, au: { value: t.aurora ?? 0 },
      },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform float t,cl,st,au;uniform vec3 top,mid,low,sunC,cloudC,sun;${HASH}
void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(low,mid,smoothstep(-.12,.2,y));c=mix(c,top,smoothstep(.15,.75,st>.8?abs(y+.1):y));
y=st>0.?abs(y):y;if(y>.0){vec2 u=n.xz/(y+.18);
if(cl>0.){float f=fbm(u*1.5+vec2(t*.012,0.));float m=smoothstep(1.-cl-.12,1.-cl+.22,f);c=mix(c,cloudC*(.86+.14*fbm(u*3.)),m*smoothstep(.02,.25,y)*.9);}
if(st>0.){vec2 g=u*26.;vec2 id=floor(g);float r=h21(id);vec2 q=fract(g)-.5-(vec2(h21(id+3.),h21(id+7.))-.5)*.7;float s=smoothstep(.09*r,.0,length(q))*step(.72,r);c+=s*st*(.6+.4*sin(t*2.+r*60.));c+=vec3(.45,.2,.7)*pow(fbm(u*.8+5.),3.)*st*1.3;}
if(au>0.){float a=fbm(vec2(u.x*1.1+t*.03,t*.04))*fbm(vec2(u.x*5.,u.y*.35+t*.05));c+=vec3(.2,1.,.75)*smoothstep(.16,.42,a)*au*smoothstep(.12,.4,y)*.55;}}
float s=max(dot(n,sun),0.);c+=sunC*(pow(s,700.)*2.2+pow(s,24.)*.16)*(1.-st*.8);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), this.mat);
    this.mesh.scale.setScalar(300);
    this.mesh.renderOrder = -10;
    this.mesh.frustumCulled = false;
  }
}
/** Umgebungslicht aus dem Himmel (für Glanz auf Vinyl und Metall) */
const envCache = new Map<string, THREE.Texture>();
function envMap(e: Engine, key: string, t: Theme): THREE.Texture {
  let x = envCache.get(key);
  if (!x) {
    const s = new THREE.Scene();
    const g = new THREE.SphereGeometry(10, 24, 16), c = new Float32Array(g.attributes.position!.count * 3), p = g.attributes.position!;
    const a = new THREE.Color(t.top).lerp(new THREE.Color(0xffffff), 0.35), b = new THREE.Color(t.mid).lerp(new THREE.Color(0xffffff), 0.4), d = new THREE.Color(t.ground).multiplyScalar(0.7);
    const k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; if (y > 0) k.copy(b).lerp(a, y); else k.copy(b).lerp(d, Math.min(1, -y * 3)); k.toArray(c, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.6), new THREE.MeshBasicMaterial({ color: new THREE.Color(t.sun).multiplyScalar(14) }));
    lamp.position.set(...t.dir).normalize().multiplyScalar(8);
    s.add(lamp);
    const pm = new THREE.PMREMGenerator(e.renderer);
    x = pm.fromScene(s, 0.03).texture;
    x.userData.shared = true;
    pm.dispose();
    envCache.set(key, x);
  }
  return x;
}
export class World {
  readonly scene = new THREE.Scene();
  readonly sun: THREE.DirectionalLight;
  readonly sky: Sky;
  readonly hemi: THREE.HemisphereLight;
  private dir: THREE.Vector3;
  time = 0;
  constructor(e: Engine, readonly key: string, reach = 16) {
    const t = THEMES[key]!;
    this.sky = new Sky(t);
    this.scene.add(this.sky.mesh);
    this.scene.fog = new THREE.Fog(t.fog, t.near, t.far);
    this.scene.environment = envMap(e, key, t);
    this.scene.environmentIntensity = 0.42;
    this.hemi = new THREE.HemisphereLight(t.sky, t.ground, t.hemi);
    this.scene.add(this.hemi);
    const s = (this.sun = new THREE.DirectionalLight(t.sun, t.sunI));
    this.dir = new THREE.Vector3(...t.dir).normalize();
    s.castShadow = true;
    s.shadow.mapSize.setScalar(e.shadowSize());
    const c = s.shadow.camera;
    c.left = c.bottom = -reach; c.right = c.top = reach; c.near = 1; c.far = 120;
    s.shadow.bias = -0.0006;
    s.shadow.normalBias = 0.045;
    s.shadow.radius = 3;
    this.scene.add(s, s.target);
    this.focus(0, 0, 0);
  }
  /** Schattenbereich folgt dem Geschehen (gerastet, damit nichts flimmert) */
  focus(x: number, y: number, z: number): void {
    x = Math.round(x * 2) / 2; z = Math.round(z * 2) / 2;
    this.sun.target.position.set(x, y, z);
    this.sun.position.set(x, y, z).addScaledVector(this.dir, 60);
  }
  shadowReach(r: number): void {
    const c = this.sun.shadow.camera;
    if (Math.abs(c.right - r) < 0.5) return;
    c.left = c.bottom = -r; c.right = c.top = r;
    c.updateProjectionMatrix();
  }
  update(dt: number): void {
    this.time += dt;
    this.sky.mat.uniforms['t']!.value = this.time;
  }
}

/** Stilisiertes Wasser: zwei Töne, wandernde Lichtlinien, Schaumkante aus der Landkarte (mask: 0 = Land … 1 = weit draußen) */
export function water(opts: { size: number; deep: number; shallow: number; foam?: number; mask?: THREE.Texture; maskSize?: number; glow?: number; scale?: number }): THREE.Mesh {
  const u = {
    t: { value: 0 }, deep: { value: new THREE.Color(opts.deep) }, sh: { value: new THREE.Color(opts.shallow) }, foam: { value: new THREE.Color(opts.foam ?? 0xffffff) },
    map: { value: opts.mask ?? null }, ms: { value: opts.maskSize ?? 1 }, gl: { value: opts.glow ?? 0 }, sc: { value: opts.scale ?? 1 },
  };
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]), fog: true, defines: opts.mask ? { MASK: 1 } : {},
    vertexShader: `varying vec3 w;
#include <fog_pars_vertex>
void main(){vec4 worldPosition=modelMatrix*vec4(position,1.);w=worldPosition.xyz;vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `varying vec3 w;uniform float t,ms,gl,sc;uniform vec3 deep,sh,foam;
#ifdef MASK
uniform sampler2D map;
#endif
#include <fog_pars_fragment>
${HASH}
void main(){vec2 p=w.xz*sc;float a=fbm(p*.32+vec2(t*.1,t*.06)),b=fbm(p*.55-vec2(t*.09,t*.04));float l=1.-abs(a-b)*7.;l=smoothstep(.72,1.,l)*smoothstep(.35,.7,vn(p*.12+t*.03));
float dd=.75;
#ifdef MASK
dd=texture2D(map,w.xz/ms+.5).r;
#endif
vec3 c=mix(sh,deep,smoothstep(.05,.8,dd+(a-.5)*.25));c+=l*.14*(1.+gl*3.);
float q=pow(1.-max(dot(normalize(cameraPosition-w),vec3(0.,1.,0.)),0.),3.);c=mix(c,vec3(1.),q*.18);
#ifdef MASK
float e=dd*16.;float f=smoothstep(.55,.9,sin(e*3.2-t*1.6+b*3.))*smoothstep(3.2,.2,e)+smoothstep(.55,.3,e+(b-.5)*.8);c=mix(c,foam,clamp(f,0.,1.)*.85);
#endif
gl_FragColor=vec4(c*(1.+gl),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,
  });
  Object.assign(m.uniforms, u);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(opts.size, opts.size).rotateX(-Math.PI / 2), m);
  mesh.onBeforeRender = () => { u.t.value = performance.now() / 1000; };
  return mesh;
}
