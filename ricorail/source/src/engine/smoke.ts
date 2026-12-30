// Dampf und Abgas: weiche, vom Wind verwehte Wolken in Weltkoordinaten (eine Zeichnung für alle Züge).
import * as THREE from 'three';

const VS = `attribute vec4 a; attribute vec3 b; varying vec2 vUv; varying vec3 vC; varying float vF;
void main(){ vUv = position.xy; float s = sin(b.y), c = cos(b.y); vec2 q = mat2(c, s, -s, c) * position.xy * b.x; vec4 mv = viewMatrix * vec4(a.xyz, 1.0); mv.xy += q; vC = vec3(a.w, b.z, 0.0); vF = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FS = `varying vec2 vUv; varying vec3 vC; varying float vF; uniform vec3 light; uniform float fogFar;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float r = length(vUv); if (r > 1.0) discard; float k = n(vUv * 2.6 + vC.x * 40.0) * 0.6 + n(vUv * 6.0 + 9.0) * 0.4; float a = smoothstep(1.0, 0.15, r + (k - 0.5) * 0.7) * vC.x * clamp(vF / 6.0, 0.0, 1.0) * (1.0 - smoothstep(fogFar * 0.5, fogFar, vF));
  gl_FragColor = vec4(light * vC.y * (0.72 + 0.4 * k + 0.16 * vUv.y), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Smoke {
  private geo = new THREE.InstancedBufferGeometry(); private A: THREE.InstancedBufferAttribute; private B: THREE.InstancedBufferAttribute;
  private mat: THREE.ShaderMaterial; readonly mesh: THREE.Mesh;
  private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; s: number; r: number; c: number; o: number }[] = [];
  private acc = new Map<string, number>();
  constructor(private cap: number) {
    this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); this.geo.setIndex([0, 1, 2, 0, 2, 3]);
    this.A = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    this.A.setUsage(THREE.DynamicDrawUsage); this.B.setUsage(THREE.DynamicDrawUsage); this.geo.setAttribute('a', this.A); this.geo.setAttribute('b', this.B);
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { light: { value: new THREE.Color(1, 1, 1) }, fogFar: { value: 3000 } }, transparent: true, depthWrite: false });
    this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; this.mesh.name = 'smoke'; this.mesh.visible = false;
  }
  /** Ausstoß an einem Schornstein: amount 0..1, steam = weißer Dampf, sonst dunkles Abgas */
  emit(id: string, at: THREE.Vector3, vel: THREE.Vector3, amount: number, steam: boolean, dt: number) {
    if (amount < 0.05) return;
    let n = (this.acc.get(id) ?? 0) + dt * (steam ? 7 + amount * 16 : amount * 9);
    while (n >= 1) {
      n--; if (this.p.length >= this.cap) this.p.shift();
      const j = () => Math.random() - 0.5;
      this.p.push({ x: at.x + j() * 0.2, y: at.y, z: at.z + j() * 0.2, vx: vel.x * 0.35 + j() * 0.6, vy: (steam ? 5.5 : 2.6) * (0.7 + amount * 0.6), vz: vel.z * 0.35 + j() * 0.6, t: 0, T: steam ? 3.2 + Math.random() * 2.4 : 1.4 + Math.random(), s: steam ? 0.45 : 0.22, r: Math.random() * 6.3, c: steam ? 0.92 : 0.16, o: steam ? 0.34 + amount * 0.3 : 0.1 + amount * 0.18 });
    }
    this.acc.set(id, n);
  }
  update(dt: number, light: THREE.Color, wind: number) {
    const A = this.A.array as Float32Array, B = this.B.array as Float32Array; let k = 0;
    this.p = this.p.filter((q) => (q.t += dt) < q.T);
    for (const q of this.p) {
      const d = Math.exp(-dt * 1.5); q.vx = q.vx * d + wind * 0.4 * (1 - d); q.vz *= d; q.vy = q.vy * d + 0.7 * (1 - d); q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += dt * 0.25;
      const f = q.t / q.T;
      A[k * 4] = q.x; A[k * 4 + 1] = q.y; A[k * 4 + 2] = q.z; A[k * 4 + 3] = q.o * Math.min(1, f * 12) * (1 - f) * (1 - f * 0.3); B[k * 3] = q.s + q.t * (q.c > 0.5 ? 1.15 : 0.7); B[k * 3 + 1] = q.r; B[k * 3 + 2] = q.c; k++;
    }
    (this.mat.uniforms.light.value as THREE.Color).copy(light); this.geo.instanceCount = k; this.mesh.visible = k > 0; this.A.needsUpdate = this.B.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
