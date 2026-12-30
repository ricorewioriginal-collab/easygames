import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { glow, toon } from '../render/materials';
import { Figure, model } from '../render/packs';
import { label } from '../render/fx';

export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh => {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = shadow;
  o.receiveShadow = true;
  return o;
};
export const GOLD = (): THREE.MeshStandardMaterial => toon(0xffc93a, { rough: 0.24, metal: 0.4, emissive: 0xff9500, emissiveIntensity: 0.32 });
export const box = (w: number, h: number, d: number, r = 0.08): THREE.BufferGeometry => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));

/** Die Krone: fünf Zacken mit Kugeln, Edelsteinen und Samtkissen */
export function crownMesh(): THREE.Group {
  const g = new THREE.Group(), gold = GOLD();
  const s: THREE.Vector2[] = [];
  for (let i = 0; i <= 4; i++) s.push(new THREE.Vector2(0.62 + (i === 0 || i === 4 ? 0.0 : 0.05), i * 0.055));
  g.add(mesh(new THREE.LatheGeometry([...s, ...s.slice().reverse().map((v) => new THREE.Vector2(v.x - 0.1, v.y))], 40), gold));
  const N = 5, sh = new THREE.CylinderGeometry(0.78, 0.64, 0.62, 80, 6, true), p = sh.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i) + 0.31;
    const w = Math.abs(((((a / (Math.PI * 2)) * N) % 1) + 1.5) % 1 - 0.5) * 2;
    p.setY(i, 0.2 + y * (0.28 + 0.95 * (1 - w) ** 1.1));
  }
  sh.computeVertexNormals();
  const gd = gold.clone();
  gd.side = THREE.DoubleSide;
  g.add(mesh(sh, gd));
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.0) / N) * Math.PI * 2;
    const X = Math.sin(a), Z = Math.cos(a);
    g.add(mesh(new THREE.SphereGeometry(0.105, 16, 12), gold, X * 0.79, 1.0, Z * 0.79));
    const b = a + Math.PI / N;
    g.add(mesh(new THREE.OctahedronGeometry(0.1, 1), toon([0xff2e63, 0x2de2e6, 0x7c5cff, 0x35e07a, 0xff9f1c][i]!, { rough: 0.1, emissive: [0xff2e63, 0x2de2e6, 0x7c5cff, 0x35e07a, 0xff9f1c][i]!, emissiveIntensity: 0.5 }), Math.sin(b) * 0.68, 0.13, Math.cos(b) * 0.68));
  }
  g.add(mesh(new THREE.SphereGeometry(0.58, 24, 12, 0, 7, 0, 1.5), toon(0xc2185b, { rough: 0.8 }), 0, 0.08, 0));
  return g;
}
/** Moderatorin Melodia: Mikrofonkopf, Glitzerkleid, Fliege */
export class Host {
  readonly root = new THREE.Group();
  private body = new THREE.Group();
  private armR = new THREE.Group();
  private armL = new THREE.Group();
  private mouth: THREE.Mesh;
  private t = 0;
  talk = 0;
  constructor() {
    const pink = toon(0xff4f8b), white = toon(0xffffff), dark = toon(0x2a1a4a), steel = toon(0xdfe6f5, { rough: 0.28, metal: 0.55 });
    const b = this.body;
    b.add(mesh(new THREE.LatheGeometry([[0, 0], [0.5, 0.0], [0.56, 0.1], [0.36, 0.55], [0.24, 0.85], [0.26, 1.02], [0.16, 1.14], [0, 1.16]].map(([x, y]) => new THREE.Vector2(x, y)), 32), pink));
    for (let i = 0; i < 3; i++) b.add(mesh(new THREE.TorusGeometry(0.5 - i * 0.11, 0.035, 8, 32).rotateX(Math.PI / 2), GOLD(), 0, 0.2 + i * 0.22, 0));
    const h = new THREE.Group();
    h.position.y = 1.16;
    h.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 24), dark, 0, 0.06, 0));
    h.add(mesh(new THREE.TorusGeometry(0.36, 0.06, 10, 32).rotateX(Math.PI / 2), GOLD(), 0, 0.36, 0));
    h.add(mesh(new THREE.SphereGeometry(0.42, 28, 20), steel, 0, 0.46, 0));
    const wire = new THREE.Mesh(new THREE.SphereGeometry(0.428, 16, 11), new THREE.MeshBasicMaterial({ color: 0x8492b8, wireframe: true, transparent: true, opacity: 0.5 }));
    wire.position.y = 0.46;
    h.add(wire);
    for (const s of [-1, 1]) {
      const e = mesh(new THREE.SphereGeometry(0.085, 16, 12), dark, s * 0.15, 0.52, 0.37);
      e.scale.set(0.85, 1.35, 0.5);
      const g = mesh(new THREE.SphereGeometry(0.03, 8, 8), white, s * 0.15 + 0.025, 0.57, 0.42, false);
      const c = mesh(new THREE.SphereGeometry(0.07, 12, 8), toon(0xff8fb1), s * 0.27, 0.39, 0.32, false);
      c.scale.set(1, 0.6, 0.4);
      h.add(e, g, c);
    }
    this.mouth = mesh(new THREE.SphereGeometry(0.08, 16, 10), toon(0xb3123f), 0, 0.36, 0.385, false);
    this.mouth.scale.set(1.1, 0.4, 0.4);
    const bow = new THREE.Group();
    for (const s of [-1, 1]) { const c = mesh(new THREE.SphereGeometry(0.14, 14, 10), toon(0xffd23f), s * 0.14, 0, 0); c.scale.set(1.1, 0.75, 0.5); bow.add(c); }
    bow.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), toon(0xff9f1c)));
    bow.position.set(0.12, 0.92, 0.05);
    h.add(this.mouth, bow);
    b.add(h);
    for (const [a, s] of [[this.armL, -1], [this.armR, 1]] as const) {
      a.position.set(s * 0.26, 0.96, 0);
      a.add(mesh(new THREE.CapsuleGeometry(0.06, 0.34, 4, 10), white, 0, -0.2, 0), mesh(new THREE.SphereGeometry(0.1, 14, 10), white, 0, -0.44, 0));
      b.add(a);
    }
    this.root.add(b);
  }
  update(dt: number): void {
    this.t += dt;
    const t = this.t;
    this.talk = Math.max(0, this.talk - dt);
    this.body.rotation.z = Math.sin(t * 2.2) * 0.05;
    this.body.scale.y = 1 + Math.sin(t * 4.4) * 0.015;
    this.mouth.scale.y = this.talk > 0 ? 0.35 + Math.abs(Math.sin(t * 16)) * 0.9 : 0.4;
    this.armR.rotation.z = this.talk > 0 ? 1.4 + Math.sin(t * 7) * 0.5 : 0.5 + Math.sin(t * 2) * 0.1;
    this.armL.rotation.z = this.talk > 0 ? -0.9 + Math.sin(t * 5) * 0.3 : -0.5;
  }
}
/** Lichtsäule über Zielen */
export function beam(color: number, h = 14, r = 0.9): THREE.Mesh {
  const g = new THREE.CylinderGeometry(r, r, h, 32, 1, true).translate(0, h / 2, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, t: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float t;void main(){float a=pow(1.-u.y,1.7)*.5*(.75+.25*sin(u.x*38.+t*2.)*sin(u.y*14.-t*3.));gl_FragColor=vec4(c*a,a);}',
  });
  const o = new THREE.Mesh(g, m);
  o.onBeforeRender = () => { m.uniforms['t']!.value = performance.now() / 1000; };
  o.renderOrder = 5;
  return o;
}
/** Bude mit Markise */
export function stall(c1: number, c2: number, sign: string): THREE.Group {
  const g = new THREE.Group(), wood = toon(0xc68a4e, { rough: 0.8 });
  g.add(mesh(box(2.3, 0.85, 0.8, 0.1), wood, 0, 0.42, 0.35), mesh(box(2.5, 0.12, 1, 0.05), toon(0xffe2b0), 0, 0.88, 0.35), mesh(box(2.3, 2, 0.14, 0.05), toon(c2), 0, 1, -0.75));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 10), toon(0xffffff), s * 1.1, 1.1, 0.75));
  for (let i = 0; i < 8; i++) {
    const p = mesh(box(0.33, 0.07, 1.95, 0.03), toon(i % 2 ? 0xffffff : c1), -1.155 + i * 0.33, 2.2, 0.05);
    p.rotation.x = 0.3;
    const e = mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.07, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2), toon(i % 2 ? 0xffffff : c1), -1.155 + i * 0.33, 1.9, 1.0);
    g.add(p, e);
  }
  if (!sign) return g;
  const l = label(sign, '#ffe27a', 0.85);
  l.position.set(0, 2.95, 0.3);
  g.add(l);
  return g;
}
export function shopStand(): { root: THREE.Group; update(dt: number): void } {
  const g = stall(0x2fc26b, 0x7ad6a0, 'LADEN');
  const f = new Figure('frog', 1.25);
  f.root.position.set(0, 0.12, -0.35);
  g.add(f.root);
  const b = model('common/crate-large', 0.5);
  b.position.set(1.5, 0, 0.7);
  const s = model('common/gems-sack', 0.8);
  s.position.set(-1.6, 0, 0.5);
  g.add(b, s);
  return { root: g, update: (dt) => f.update(dt) };
}
export function ghostHouse(): { root: THREE.Group; update(dt: number): void } {
  const g = new THREE.Group(), st = toon(0x7f78a8, { rough: 0.9 }), roof = toon(0x47307e);
  g.add(mesh(box(2, 1.7, 1.5, 0.1), st, 0, 0.85, -0.5));
  const r = mesh(new THREE.ConeGeometry(1.75, 1.5, 4), roof, 0, 2.4, -0.5);
  r.rotation.y = Math.PI / 4;
  r.scale.z = 0.8;
  g.add(r, mesh(box(0.62, 1.05, 0.1, 0.05), toon(0x2a1a4a), 0, 0.55, 0.26));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 20).rotateX(Math.PI / 2), glow(0xffd76a), s * 0.62, 1.05, 0.24, false));
  const f = new Figure('ghost', 1.25);
  f.root.position.set(0, 0.6, 1);
  g.add(f.root);
  let t = 0;
  return { root: g, update: (dt) => { t += dt; f.update(dt); f.root.position.y = 0.55 + Math.sin(t * 2) * 0.16; f.root.position.x = Math.sin(t * 0.9) * 0.5; } };
}
export function stationSign(text = 'U'): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 12), toon(0xd8def0, { metal: 0.6, rough: 0.3 }), 0, 1.2, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 32).rotateX(Math.PI / 2), toon(0x1f6bff, { emissive: 0x1f6bff, emissiveIntensity: 0.6 }), 0, 2.7, 0), mesh(new THREE.TorusGeometry(0.62, 0.07, 10, 36), glow(0x8ff6ff), 0, 2.7, 0, false));
  const l = label(text, '#fff', 1, '#1f6bff');
  l.position.set(0, 2.7, 0.2);
  g.add(l);
  return g;
}
export function gateArch(): { root: THREE.Group; open(): void; update(dt: number): void } {
  const g = new THREE.Group(), ice = toon(0x8fb7ff, { rough: 0.25 });
  for (const s of [-1, 1]) g.add(mesh(box(0.55, 2.7, 0.6, 0.12), ice, s * 1.45, 1.35, 0), mesh(new THREE.OctahedronGeometry(0.34, 0), toon(0x5ff0ff, { emissive: 0x39c9ff, emissiveIntensity: 0.8, rough: 0.1 }), s * 1.45, 3.05, 0));
  g.add(mesh(new THREE.TorusGeometry(1.45, 0.26, 12, 32, Math.PI), ice, 0, 2.6, 0));
  const door = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 1.2, 0, 0); const m = mesh(box(1.18, 2.3, 0.16, 0.05), toon(0x5a74c9), -s * 0.6, 1.2, 0); p.add(m, mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16), GOLD(), -s * 0.98, 1.1, 0.12)); g.add(p); return p; });
  const l = label('5 Glimmer', '#ffe27a', 0.6);
  l.position.set(0, 4.5, 0);
  g.add(l);
  let t = 9;
  return { root: g, open: () => { t = 0; }, update: (dt) => { t += dt; const k = t < 2.4 ? Math.sin(Math.min(1, t / 0.4) * 1.57) * (t > 1.9 ? 1 - (t - 1.9) * 2 : 1) : 0; door[0]!.rotation.y = -1.7 * k; door[1]!.rotation.y = 1.7 * k; } };
}
export function bankHouse(): THREE.Group {
  const g = new THREE.Group(), w = toon(0xfff3d6), gold = GOLD();
  g.add(mesh(box(2.4, 0.3, 1.8, 0.06), w, 0, 0.15, 0), mesh(box(2, 1.6, 1.2, 0.05), toon(0xf4d9a0), 0, 1.1, -0.2));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.5, 14), w, -0.9 + i * 0.6, 1.05, 0.65));
  const r = mesh(new THREE.CylinderGeometry(1.45, 1.45, 1.8, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), toon(0xe08a3c), 0, 2.25, 0);
  r.scale.y = 0.5;
  g.add(r, mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24).rotateX(Math.PI / 2), gold, 0, 2.25, 0.93));
  const s = model('common/gems-chest', 0.9);
  s.position.set(1.5, 0, 0.6);
  g.add(s);
  return g;
}
export function tent(): THREE.Group {
  const g = new THREE.Group();
  const N = 12, R = 1.9;
  for (let i = 0; i < N; i++) {
    const c = toon(i % 2 ? 0xffffff : 0xe8354f, { rough: 0.7 }), a = (i / N) * Math.PI * 2, d = (Math.PI * 2) / N;
    if (i !== 0 && i !== N - 1) g.add(mesh(new THREE.CylinderGeometry(R, R * 1.04, 1.7, 4, 1, true, a, d), c, 0, 0.85, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.06, R * 1.15, 1.5, 4, 1, false, a, d), c, 0, 2.45, 0));
  }
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = (m.material as THREE.Material).clone(); (m.material as THREE.Material).side = THREE.DoubleSide; } });
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), toon(0xffffff), 0, 3.5, 0), mesh(new THREE.ConeGeometry(0.16, 0.6, 3).rotateZ(-Math.PI / 2), toon(0xffd23f), 0.33, 3.75, 0));
  const q = label('?', '#ffe27a', 1.5);
  q.position.set(0, 1.1, R + 0.1);
  g.add(q);
  g.userData['mark'] = q;
  return g;
}
