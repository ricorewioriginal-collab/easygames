// Rauch, Staub und Explosionswolken: weiche, beleuchtete Bällchen als Billboards (ein Instanzfeld, sehr günstig).
import * as THREE from 'three';

const MAX = 260;
interface Puff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  grow: number;
  life: number;
  max: number;
  r: number;
  g: number;
  b: number;
  a: number;
  rot: number;
}

export class SmokeFx {
  readonly mesh: THREE.InstancedMesh;
  private readonly puffs: Puff[] = [];
  private readonly alpha: Float32Array;
  private readonly m = new THREE.Matrix4();
  private readonly c = new THREE.Color();
  private readonly sources: { x: number; y: number; z: number; until: number; acc: number }[] = [];
  private t = 0;

  constructor() {
    const n = 128;
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const g = cv.getContext('2d')!;
    // Wölkchen aus überlappenden Kugeln: oben hell, unten dunkler
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 26) * 36;
      const x = 64 + Math.cos(a) * r,
        y = 64 + Math.sin(a) * r;
      const q = g.createRadialGradient(x - 3, y - 6, 1, x, y, 25);
      const v = Math.round(255 - ((y - 28) / 72) * 95);
      q.addColorStop(0, `rgba(${v},${v},${v},.95)`);
      q.addColorStop(0.7, `rgba(${v - 26},${v - 26},${v - 22},.6)`);
      q.addColorStop(1, `rgba(${v - 40},${v - 40},${v - 34},0)`);
      g.fillStyle = q;
      g.fillRect(0, 0, n, n);
    }
    const geo = new THREE.PlaneGeometry(1, 1);
    this.alpha = new Float32Array(MAX);
    geo.setAttribute('aAlpha', new THREE.InstancedBufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'attribute float aAlpha; varying float vA;\n' + sh.vertexShader.replace(
        '#include <project_vertex>',
        `vA = aAlpha;
  vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
  float sc = length(instanceMatrix[0].xyz);
  float an = atan(instanceMatrix[0].y, instanceMatrix[0].x);
  vec2 q = vec2(position.x * cos(an) - position.y * sin(an), position.x * sin(an) + position.y * cos(an));
  mvPosition.xy += q * sc;
  gl_Position = projectionMatrix * mvPosition;`,
      );
      sh.fragmentShader = 'varying float vA;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.a *= vA;');
    };
    this.mesh = new THREE.InstancedMesh(geo, mat, MAX);
    this.mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    this.mesh.count = 0;
  }

  puff(x: number, y: number, z: number, size: number, color: number, life: number, o: { vx?: number; vy?: number; vz?: number; grow?: number; a?: number } = {}): void {
    if (this.puffs.length >= MAX) this.puffs.shift();
    this.c.setHex(color);
    this.puffs.push({ x, y, z, vx: o.vx ?? 0, vy: o.vy ?? 0.3, vz: o.vz ?? 0, size, grow: o.grow ?? 0.6, life, max: life, r: this.c.r, g: this.c.g, b: this.c.b, a: o.a ?? 0.8, rot: Math.random() * 6.28 });
  }

  /** Staubring (Landen, Stoßwelle, Einschlag) */
  ring(x: number, y: number, z: number, n: number, speed: number, size: number, color: number, life = 0.8): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      this.puff(x, y + 0.2, z, size, color, life * (0.7 + Math.random() * 0.5), { vx: Math.cos(a) * speed, vz: Math.sin(a) * speed, vy: 0.5, grow: 1.6, a: 0.55 });
    }
  }

  /** Explosion: Feuerball, dunkler Rauch */
  blast(x: number, y: number, z: number, r: number): void {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.28,
        q = Math.random();
      this.puff(x + Math.cos(a) * r * 0.25 * q, y + 0.4 + Math.random() * r * 0.3, z + Math.sin(a) * r * 0.25 * q, r * 0.5, i % 2 ? 0xffb347 : 0xff7a2a, 0.35 + Math.random() * 0.2, { vx: Math.cos(a) * r * 0.9, vz: Math.sin(a) * r * 0.9, vy: 2, grow: 2.4, a: 0.95 });
    }
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * 6.28;
      this.puff(x + Math.cos(a) * r * 0.3, y + 0.8, z + Math.sin(a) * r * 0.3, r * 0.45, 0x4a4650, 1.4 + Math.random(), { vx: Math.cos(a) * 1.6, vz: Math.sin(a) * 1.6, vy: 1.8 + Math.random(), grow: 0.9, a: 0.6 });
    }
  }

  /** Rauchkapsel: dichte Wand für dur Sekunden */
  screen(x: number, y: number, z: number, dur: number): void {
    this.sources.push({ x, y, z, until: this.t + dur, acc: 0 });
    for (let i = 0; i < 26; i++) this.wall(x, y, z, dur * 0.35);
  }
  private wall(x: number, y: number, z: number, life: number): void {
    const a = Math.random() * 6.28,
      r = Math.sqrt(Math.random()) * 5;
    this.puff(x + Math.cos(a) * r, y + 0.8 + Math.random() * 2.6, z + Math.sin(a) * r, 4.6, 0xdfe5ee, life + Math.random(), { vy: 0.12, grow: 0.08, a: 0.92 });
  }

  update(dt: number, cam: THREE.Vector3, light: number): void {
    this.t += dt;
    for (let i = this.sources.length - 1; i >= 0; i--) {
      const s = this.sources[i]!;
      if (s.until < this.t) {
        this.sources.splice(i, 1);
        continue;
      }
      s.acc += dt * 7;
      while (s.acc > 1) {
        s.acc -= 1;
        this.wall(s.x, s.y, s.z, Math.min(4, s.until - this.t));
      }
    }
    let w = 0;
    for (const p of this.puffs) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vx *= 1 - dt * 2.4;
      p.vz *= 1 - dt * 2.4;
      p.size *= 1 + p.grow * dt;
      p.rot += dt * 0.15;
      this.puffs[w++] = p;
    }
    this.puffs.length = w;
    // von hinten nach vorn
    this.puffs.sort((a, b) => (b.x - cam.x) ** 2 + (b.z - cam.z) ** 2 - ((a.x - cam.x) ** 2 + (a.z - cam.z) ** 2));
    this.puffs.forEach((p, i) => {
      const t = p.life / p.max;
      this.m.makeRotationZ(p.rot).scale(new THREE.Vector3(p.size, p.size, p.size)).setPosition(p.x, p.y, p.z);
      this.mesh.setMatrixAt(i, this.m);
      this.mesh.setColorAt(i, this.c.setRGB(p.r * light, p.g * light, p.b * light));
      this.alpha[i] = p.a * Math.min(1, t * 2.5) * Math.min(1, (1 - t) * 8 + 0.3);
    });
    this.mesh.count = this.puffs.length;
    if (this.mesh.count) {
      this.mesh.instanceMatrix.needsUpdate = true;
      this.mesh.instanceColor!.needsUpdate = true;
      (this.mesh.geometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    }
  }
}

/** Riss-Ringe (Flaschenrift, Rückkehr, Stoßwelle): wachsende Leuchtscheiben */
export class RiftRings {
  readonly group = new THREE.Group();
  private readonly pool: { m: THREE.Mesh; life: number; max: number; grow: number }[] = [];
  constructor() {
    const g = new THREE.RingGeometry(0.62, 1, 48);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      m.visible = false;
      this.group.add(m);
      this.pool.push({ m, life: 0, max: 1, grow: 1 });
    }
  }
  add(x: number, y: number, z: number, size: number, color: number, life: number, grow: number, flat = true): void {
    const r = this.pool.find((p) => p.life <= 0) ?? this.pool[0]!;
    r.life = r.max = life;
    r.grow = grow;
    r.m.visible = true;
    r.m.position.set(x, y, z);
    r.m.rotation.set(flat ? -Math.PI / 2 : 0, 0, 0);
    r.m.scale.setScalar(size);
    (r.m.material as THREE.MeshBasicMaterial).color.setHex(color);
  }
  update(dt: number): void {
    for (const r of this.pool) {
      if (r.life <= 0) continue;
      r.life -= dt;
      r.m.scale.multiplyScalar(1 + r.grow * dt);
      (r.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, r.life / r.max);
      if (r.life <= 0) r.m.visible = false;
    }
  }
}
