import * as THREE from 'three';
import { FONT } from './materials';

/** Teilchen und schwebende Schriften – ein einziger Zeichenaufruf für alle Teilchen */
const MAX = 700;
export type Shape = 0 | 1 | 2 | 3; // 0 Punkt, 1 Stern, 2 Ring, 3 Konfetti
interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; life: number; s0: number; s1: number; g: number; shape: Shape; c: THREE.Color; r: number; vr: number }

export class Fx {
  readonly root = new THREE.Group();
  private list: P[] = [];
  private geo = new THREE.InstancedBufferGeometry();
  private pos: THREE.InstancedBufferAttribute;
  private col: THREE.InstancedBufferAttribute;
  private inf: THREE.InstancedBufferAttribute;
  private texts: Array<{ s: THREE.Sprite; t: number; life: number; v: number }> = [];
  constructor() {
    const q = new THREE.PlaneGeometry(1, 1);
    this.geo.index = q.index;
    this.geo.setAttribute('position', q.attributes.position!);
    this.geo.setAttribute('uv', q.attributes.uv!);
    this.pos = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.col = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.inf = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute('ip', this.pos);
    this.geo.setAttribute('ic', this.col);
    this.geo.setAttribute('ii', this.inf);
    this.geo.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: 'attribute vec4 ip,ic;attribute vec2 ii;varying vec4 c;varying vec2 u;varying float s;void main(){c=ic;s=ii.x;u=uv*2.-1.;float a=ii.y;vec2 q=position.xy*ip.w;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;if(s>2.5)q.x*=abs(cos(a*2.3));vec4 v=viewMatrix*vec4(ip.xyz,1.);v.xy+=q;gl_Position=projectionMatrix*v;}',
      fragmentShader: `varying vec4 c;varying vec2 u;varying float s;void main(){float r=length(u),a;
if(s<.5)a=smoothstep(1.,.55,r);else if(s<1.5){float g=atan(u.y,u.x);float k=.52+.36*cos(g*5.);a=smoothstep(k+.08,k-.05,r);}else if(s<2.5)a=smoothstep(1.,.88,r)*smoothstep(.62,.78,r);else a=step(abs(u.x),.6)*step(abs(u.y),.9);
if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    });
    const mesh = new THREE.Mesh(this.geo, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 15;
    this.root.add(mesh);
  }
  add(o: Partial<P> & { x: number; y: number; z: number; color: number }): void {
    if (this.list.length >= MAX) this.list.shift();
    const life = o.life ?? 0.7;
    this.list.push({ vx: 0, vy: 0, vz: 0, t: 0, s0: 0.3, s1: 0, g: 0, shape: 0, r: Math.random() * 6, vr: 0, ...o, life, c: new THREE.Color(o.color) });
  }
  burst(x: number, y: number, z: number, color: number | number[], n = 14, o: { v?: number; size?: number; life?: number; shape?: Shape; g?: number; up?: number } = {}): void {
    const v = o.v ?? 4;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, e = Math.random() * 1.6 - 0.3, k = v * (0.5 + Math.random() * 0.6);
      this.add({ x, y, z, vx: Math.cos(a) * Math.cos(e) * k, vy: Math.sin(e) * k + (o.up ?? 1.5), vz: Math.sin(a) * Math.cos(e) * k, g: o.g ?? 7, life: (o.life ?? 0.7) * (0.6 + Math.random() * 0.6), s0: (o.size ?? 0.35) * (0.6 + Math.random() * 0.7), s1: 0, shape: o.shape ?? 0, vr: (Math.random() - 0.5) * 9, color: Array.isArray(color) ? color[i % color.length]! : color });
    }
  }
  ring(x: number, y: number, z: number, color: number, size = 3, life = 0.45): void {
    this.add({ x, y, z, color, s0: size * 0.2, s1: size, life, shape: 2 });
  }
  confetti(x: number, y: number, z: number, n = 60, spread = 6): void {
    const C = [0xff4d6d, 0xffd23f, 0x3ddc84, 0x3fa9ff, 0xb86bff, 0xff9f1c];
    for (let i = 0; i < n; i++) this.add({ x: x + (Math.random() - 0.5) * spread, y: y + Math.random() * 2, z: z + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, vz: (Math.random() - 0.5) * 3, g: 4.5, life: 2 + Math.random(), s0: 0.26, s1: 0.2, shape: 3, vr: (Math.random() - 0.5) * 12, color: C[i % 6]! });
  }
  text(txt: string, x: number, y: number, z: number, color = '#fff', size = 1, life = 1.2): void {
    const s = label(txt, color, size);
    s.position.set(x, y, z);
    s.material.depthTest = false;
    this.root.add(s);
    this.texts.push({ s, t: 0, life, v: 1.4 });
  }
  update(dt: number): void {
    let n = 0;
    this.list = this.list.filter((p) => (p.t += dt) < p.life);
    for (const p of this.list) {
      p.vy -= p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt;
      const k = p.t / p.life;
      this.pos.setXYZW(n, p.x, p.y, p.z, p.s0 + (p.s1 - p.s0) * (p.shape === 2 ? 1 - (1 - k) ** 3 : k));
      this.col.setXYZW(n, p.c.r, p.c.g, p.c.b, Math.min(1, (1 - k) * 2.5));
      this.inf.setXY(n++, p.shape, p.r);
    }
    this.geo.instanceCount = n;
    this.pos.needsUpdate = this.col.needsUpdate = this.inf.needsUpdate = true;
    this.texts = this.texts.filter((q) => {
      q.t += dt;
      q.s.position.y += q.v * dt * (1 - q.t / q.life);
      q.s.material.opacity = Math.min(1, (1 - q.t / q.life) * 3);
      if (q.t < q.life) return true;
      q.s.removeFromParent();
      q.s.material.dispose();
      return false;
    });
  }
}

/** Schrift mit dicker Kontur (Bilder werden zwischengespeichert) */
const labels = new Map<string, THREE.CanvasTexture>();
export function label(txt: string, color = '#fff', size = 1, stroke = '#23104a'): THREE.Sprite {
  const key = txt + '|' + color + '|' + stroke;
  let t = labels.get(key);
  if (!t) {
    const c = document.createElement('canvas'), g = c.getContext('2d')!, f = 72;
    g.font = `700 ${f}px ${FONT}`;
    c.width = Math.ceil(g.measureText(txt).width) + 36;
    c.height = f * 1.45;
    g.font = `700 ${f}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.strokeStyle = stroke;
    g.strokeText(txt, c.width / 2, c.height / 2 + 4);
    g.fillStyle = color;
    g.fillText(txt, c.width / 2, c.height / 2 + 4);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.userData.shared = true;
    if (labels.size > 250) { const k = labels.keys().next().value!; labels.get(k)!.dispose(); labels.delete(k); }
    labels.set(key, t);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  const im = t.image as HTMLCanvasElement;
  s.scale.set((im.width / im.height) * size, size, 1);
  s.renderOrder = 25;
  return s;
}
