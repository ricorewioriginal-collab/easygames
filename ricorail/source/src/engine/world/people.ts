// Reisende: ein Modell, per Instanz eingefärbt und im Shader animiert (Stehen, Gehen). Sie warten, steigen ein und aus.
import * as THREE from 'three';
import { CH } from './ctx';
import type { Chunk, PersonSpot } from './chunk';
import { patchWorld, type Materials } from './materials';

export interface DoorSpot { id: string; x: number; y: number; z: number }
const CLOTH = [0x2a3f63, 0x7a2430, 0x2e5a3e, 0x33363b, 0xb58a34, 0x5a3a70, 0xb9bcc0, 0x8a6a4a, 0x1e2a36, 0xa84a2a, 0x3f7f8f, 0xd6cdbb], PANTS = [0x1f2226, 0x2f4668, 0x433629, 0x55585e, 0x1b2436, 0x6a6256], SKIN = [0xe3b995, 0xd2a07a, 0xa87650, 0x6e4a34, 0xeccbb0], HAIR = [0x231912, 0x4d3220, 0xb08a52, 0x86827c, 0x121212, 0x6a3a20];
const LV = { low: { cap: 40, r: 90 }, mid: { cap: 130, r: 170 }, high: { cap: 280, r: 260 } };

interface Man { p: PersonSpot; x: number; y: number; z: number; a: number; tx: number; tz: number; walk: number; mode: 0 | 1 | 2; gone: number; life: number; door: string }

function body(seg: number): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], C: number[] = [], J: number[] = [], I: number[] = [];
  // Rotationskörper: Ringe [y, rx, rz, zMitte], Farbfeld, Gelenk (0 fest, ±1 Beine, ±2 Arme)
  const lathe = (rings: number[][], cx: number, slot: number, joint: number) => {
    const base = P.length / 3;
    rings.forEach((r, i) => { const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)], dy = b[0] - a[0] || 1e-3, dr = (b[1] - a[1]) / dy; for (let k = 0; k <= seg; k++) { const t = (k / seg) * 6.2832, c = Math.cos(t), s = Math.sin(t); P.push((r[3] ?? 0) + s * r[2], r[0], cx + c * r[1]); const l = Math.hypot(1, dr); N.push(s / l, -dr / l, c / l); C.push(slot); J.push(joint); } });
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < seg; k++) { const a = base + i * (seg + 1) + k, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  for (const s of [-1, 1]) {
    lathe([[0, 0, 0, 0.03], [0.0, 0.045, 0.12, 0.05], [0.07, 0.045, 0.11, 0.04], [0.11, 0.04, 0.05, 0]], 0.09 * s, 4, s);
    lathe([[0.08, 0.06, 0.07], [0.45, 0.068, 0.075], [0.8, 0.09, 0.1], [0.92, 0.095, 0.11]], 0.09 * s, 1, s);
    lathe([[0.84, 0.035, 0.045], [1.1, 0.045, 0.05], [1.36, 0.06, 0.065], [1.44, 0.03, 0.03]], 0.235 * s, 0, 2 * s);
    lathe([[0.74, 0.0, 0.0], [0.77, 0.03, 0.04], [0.85, 0.028, 0.035]], 0.235 * s, 2, 2 * s);
  }
  lathe([[0.82, 0.17, 0.12], [1.0, 0.165, 0.115], [1.25, 0.205, 0.13], [1.4, 0.19, 0.115], [1.47, 0.08, 0.07]], 0, 0, 0);
  lathe([[1.44, 0.05, 0.05], [1.53, 0.052, 0.055], [1.56, 0.075, 0.09, 0.012], [1.65, 0.082, 0.1, 0.012], [1.73, 0.06, 0.07, 0.005]], 0, 2, 0);
  lathe([[1.6, 0.088, 0.09, -0.02], [1.69, 0.09, 0.103, -0.008], [1.75, 0.065, 0.075, -0.005], [1.78, 0, 0, -0.005]], 0, 3, 0);
  // Umhängetasche
  lathe([[0.82, 0, 0, -0.04], [0.82, 0.06, 0.15, -0.04], [1.05, 0.06, 0.15, -0.04], [1.05, 0, 0, -0.04]], -0.27, 5, 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('slot', new THREE.Float32BufferAttribute(C, 1)); g.setAttribute('joint', new THREE.Float32BufferAttribute(J, 1)); g.setIndex(I); return g;
}

export class People {
  private mesh: THREE.Mesh; private geo: THREE.InstancedBufferGeometry; private mat: THREE.MeshLambertMaterial;
  private A: THREE.InstancedBufferAttribute; private B: THREE.InstancedBufferAttribute; private Cc: THREE.InstancedBufferAttribute; private D: THREE.InstancedBufferAttribute;
  private men: Man[] = []; private t = 0; private scan = 0; private readonly L: { cap: number; r: number }; private known = new Set<string>(); private lastN = -1; private used = new Map<PersonSpot, Man>();
  constructor(root: THREE.Object3D, M: Materials, level: 'low' | 'mid' | 'high', shadows: boolean) {
    this.L = LV[level]; const b = body(level === 'high' ? 10 : level === 'mid' ? 8 : 6), g = this.geo = new THREE.InstancedBufferGeometry(); g.index = b.index; for (const k of ['position', 'normal', 'slot', 'joint']) g.setAttribute(k, b.getAttribute(k));
    const n = this.L.cap, at = (nm: string, k: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nm, a); return a; };
    this.A = at('iA', 4); this.B = at('iB', 4); this.Cc = at('iC', 4); this.D = at('iD', 4); g.instanceCount = 0;
    this.mat = new THREE.MeshLambertMaterial(); this.mat.name = 'people';
    const VT = `attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec4 iD; attribute float slot; attribute float joint; varying vec3 vCol;
      vec3 unp(float v){ return vec3(floor(v / 65536.0), mod(floor(v / 256.0), 256.0), mod(v, 256.0)) / 255.0; }`;
    patchWorld(this.mat, M.u, 'eg-people', { low: true, vary: 'varying vec3 vCol;', color: 'diffuseColor.rgb *= vCol;' });
    const pc = this.mat.onBeforeCompile;
    this.mat.onBeforeCompile = (sh, r) => {
      pc.call(this.mat, sh, r);
      sh.vertexShader = sh.vertexShader.replace('varying vec3 vCol;', VT)
        .replace('#include <beginnormal_vertex>', `float ph = iB.w + uTime * 7.4, wk = iC.w, sw = 0.0; vec3 lp = position;
          if (abs(joint) > 0.5) { float pv = abs(joint) > 1.5 ? 1.42 : 0.9; sw = sin(ph) * wk * (abs(joint) > 1.5 ? -0.55 : 0.62) * sign(joint); if (abs(joint) > 1.5) sw += (1.0 - wk) * 0.06 * sin(uTime * 0.7 + iB.w); float c = cos(sw), s = sin(sw); vec2 q = vec2(lp.x, lp.y - pv); lp.x = q.x * c - q.y * s; lp.y = q.x * s + q.y * c + pv; }
          lp.y += abs(cos(ph)) * 0.03 * wk; lp.x += (1.0 - wk) * lp.y * 0.012 * sin(uTime * 0.5 + iB.w * 3.0); if (slot > 4.5) lp *= step(0.4, iD.w);
          float ca = cos(iA.w), sa = sin(iA.w); lp *= iD.z; vec3 objectNormal = vec3(normal.x * ca - normal.z * sa, normal.y, normal.x * sa + normal.z * ca);`)
        .replace('#include <begin_vertex>', `vec3 transformed = iA.xyz + vec3(lp.x * ca - lp.z * sa, lp.y, lp.x * sa + lp.z * ca);
          vCol = slot < 0.5 ? unp(iB.x) : slot < 1.5 ? unp(iB.y) : slot < 2.5 ? unp(iC.x) : slot < 3.5 ? unp(iC.y) : slot < 4.5 ? vec3(0.03) : unp(iB.z); vCol *= vCol; vLP = transformed; vWP = transformed; vGN = objectNormal;`);
    };
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.name = 'people'; this.mesh.visible = false; this.mesh.receiveShadow = shadows; root.add(this.mesh);
  }
  private make(p: PersonSpot): Man { return { p, x: p.x, y: p.y, z: p.z, a: p.a, tx: 0, tz: 0, walk: 0, mode: 0, gone: 0, life: 0, door: '' }; }
  update(cam: THREE.Vector3, chunks: Chunk[], dt: number, doors?: DoorSpot[]) {
    this.t += dt; this.scan -= dt; const L = this.L;
    if (this.scan <= 0 || chunks.length !== this.lastN) {
      this.scan = 0.7; this.lastN = chunks.length;
      const cand: { p: PersonSpot; d: number }[] = [];
      for (const c of chunks) { if (!c.people.length || Math.abs(cam.x - (c.cx + 0.5) * CH) > CH / 2 + L.r || Math.abs(cam.z - (c.cz + 0.5) * CH) > CH / 2 + L.r) continue; for (const p of c.people) { const d = (p.x - cam.x) ** 2 + (p.z - cam.z) ** 2; if (d < L.r * L.r) cand.push({ p, d }); } }
      if (cand.length > L.cap - 12) { cand.sort((a, b) => a.d - b.d); cand.length = L.cap - 12; }
      const keep = new Map<PersonSpot, Man>(), out: Man[] = [];
      for (const m of this.men) if (m.mode === 2) out.push(m);
      for (const { p } of cand) { const m = this.used.get(p) ?? this.make(p); keep.set(p, m); out.push(m); }
      this.used = keep; this.men = out.slice(0, L.cap);
    }
    // Türen offen: Wartende gehen zur nächsten Tür, Fahrgäste steigen aus
    if (doors?.length) for (const d of doors) {
      if (this.known.has(d.id)) continue; this.known.add(d.id);
      for (const m of this.men) { if (m.mode !== 0 || m.gone > 0 || Math.abs(m.y - d.y) > 1.2) continue; const dist = Math.hypot(m.x - d.x, m.z - d.z); if (dist > 26 || m.p.r > 0.72) continue; if (m.door && Math.hypot(m.tx - m.x, m.tz - m.z) <= dist) continue; m.door = d.id; m.tx = d.x; m.tz = d.z; }
      const n = Math.floor(Math.random() * 3.4), near = this.men.find((m) => m.mode === 0 && Math.abs(m.y - d.y) < 1.2 && Math.hypot(m.x - d.x, m.z - d.z) < 40);
      if (near) for (let i = 0; i < n && this.men.length < L.cap; i++) { const m = this.make({ ...near.p, x: d.x, y: near.y, z: d.z, r: Math.random() }); m.mode = 2; m.life = -i * 1.1; m.x = d.x; m.z = d.z; m.tx = near.p.x + (near.p.x - d.x) * 0.2; m.tz = near.p.z + (near.p.z - d.z) * 0.2; this.men.push(m); }
    } else if (this.known.size) { this.known.clear(); for (const m of this.men) if (m.mode === 1) { m.mode = 0; m.door = ''; } }
    let k = 0; const A = this.A.array as Float32Array, B = this.B.array as Float32Array, C = this.Cc.array as Float32Array, D = this.D.array as Float32Array;
    for (let i = this.men.length - 1; i >= 0; i--) {
      const m = this.men[i];
      if (m.gone > 0) { m.gone -= dt; if (m.gone <= 0) { if ((m.p.x - cam.x) ** 2 + (m.p.z - cam.z) ** 2 < 3600) m.gone = 5; else { m.x = m.p.x; m.z = m.p.z; m.a = m.p.a; m.door = ''; m.mode = 0; } } continue; }
      if (m.mode === 0 && m.door) { m.life += dt; if (m.life > m.p.r * 3 + 1.2) { m.mode = 1; m.life = 0; } }
      if (m.mode === 2) { m.life += dt; if (m.life < 0) continue; if (m.life > 45) { this.men.splice(i, 1); continue; } }
      if (m.mode) {
        const dx = m.tx - m.x, dz = m.tz - m.z, d = Math.hypot(dx, dz), sp = 1.15 + m.p.r * 0.5;
        if (d < 0.35) { if (m.mode === 1) { m.gone = 90; m.walk = 0; continue; } m.walk = Math.max(0, m.walk - dt * 3); }
        else { m.walk = Math.min(1, m.walk + dt * 3); const s = Math.min(d, sp * dt); m.x += (dx / d) * s; m.z += (dz / d) * s; let da = Math.atan2(dz, dx) - m.a; da = Math.atan2(Math.sin(da), Math.cos(da)); m.a += da * Math.min(1, dt * 6); }
      }
      if (k >= L.cap) continue;
      const r = m.p.r, q = k * 4, h = Math.floor(r * 9973);
      A[q] = m.x; A[q + 1] = m.y; A[q + 2] = m.z; A[q + 3] = m.a;
      B[q] = CLOTH[h % 12]; B[q + 1] = PANTS[(h >> 3) % 6]; B[q + 2] = CLOTH[(h >> 5) % 12]; B[q + 3] = r * 60;
      C[q] = SKIN[(h >> 2) % 5]; C[q + 1] = HAIR[(h >> 4) % 6]; C[q + 3] = m.walk; D[q + 2] = 0.9 + ((h >> 1) % 20) * 0.01 - ((h % 11) === 0 ? 0.32 : 0); D[q + 3] = (h % 100) / 100; k++;
    }
    this.geo.instanceCount = k; this.mesh.visible = k > 0;
    for (const a of [this.A, this.B, this.Cc, this.D]) a.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}
