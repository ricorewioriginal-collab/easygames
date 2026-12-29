// Gras und Blumen rund um die Kamera (nur Darstellung, keine Kollision). Kacheln werden wiederverwendet.
import * as THREE from 'three';
import { WATER_LEVEL } from '../../../shared/src/constants';
import { Biome, type Terrain } from '../../../shared/src/terrain';
import { Rng } from '../../../shared/src/math';
import type { GroundShade } from './shade';

const TILE = 24;

function grassGeometry(blades: number): THREE.BufferGeometry {
  // dichtes Büschel aus 9 breiten, gebogenen Halmen (je 3 Dreiecke): dunkel am Boden, hell an der Spitze
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k < blades; k++) {
    const a = k * 2.399 + 0.3;
    const r = 0.06 + ((k * 37) % 10) * 0.018;
    const ox = Math.cos(a) * r,
      oz = Math.sin(a) * r;
    const fa = a + 1.3 + (k % 3) * 0.4; // Blattebene
    const wx = Math.cos(fa) * (blades < 9 ? 0.05 : 0.034),
      wz = Math.sin(fa) * (blades < 9 ? 0.05 : 0.034);
    const h = 0.24 + ((k * 53) % 7) * 0.028;
    const lx = Math.cos(a) * (0.06 + (k % 4) * 0.03),
      lz = Math.sin(a) * (0.06 + (k % 4) * 0.03);
    const base = pos.length / 3;
    pos.push(ox - wx, 0, oz - wz, ox + wx, 0, oz + wz);
    pos.push(ox - wx * 0.7 + lx * 0.35, h * 0.55, oz - wz * 0.7 + lz * 0.35, ox + wx * 0.7 + lx * 0.35, h * 0.55, oz + wz * 0.7 + lz * 0.35);
    pos.push(ox + lx, h, oz + lz);
    col.push(0.62, 0.62, 0.62, 0.62, 0.62, 0.62, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 1.45, 1.45, 1.3);
    idx.push(base, base + 1, base + 3, base, base + 3, base + 2, base + 2, base + 3, base + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  // Normalen nach oben: Gras wirkt wie eine weiche, gleichmäßig beleuchtete Fläche
  const n = new Float32Array(pos.length);
  for (let i = 0; i < n.length; i += 3) n[i + 1] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  return g;
}

export class Vegetation {
  readonly group = new THREE.Group();
  private readonly mat: THREE.MeshLambertMaterial;
  private readonly geoFull = grassGeometry(9);
  private readonly geoLite = grassGeometry(5);
  private readonly tiles = new Map<string, THREE.InstancedMesh>();
  private readonly pool: THREE.InstancedMesh[] = [];
  private readonly uniforms = { time: { value: 0 }, reach: { value: 52 } };
  density = 0.8;
  /** echte Schatten vorhanden? sonst Gras im Schatten abdunkeln */
  shadows = true;
  private readonly perTile = 2800;

  constructor(private readonly terrain: Terrain, private readonly shade: GroundShade) {
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.mat.onBeforeCompile = (sh) => {
      sh.uniforms.time = this.uniforms.time;
      sh.uniforms.reach = this.uniforms.reach;
      sh.vertexShader = 'uniform float time, reach;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0);
         // zur Ferne hin kleiner werden lassen (keine sichtbaren Kachelkanten)
         float fade = 1.0 - smoothstep(reach * 0.62, reach, distance(wp.xz, cameraPosition.xz));
         transformed *= fade;
         float gust = sin(time * 0.6 + wp.x * 0.05 + wp.z * 0.04) * 0.5 + 0.5;
         float sway = (sin(time * 2.1 + wp.x * 0.35 + wp.z * 0.27) * 0.08 + gust * 0.12) * position.y;
         transformed.x += sway; transformed.z += sway * 0.6;`,
      );
      // Rückseiten nicht abdunkeln: Halme immer mit der nach oben zeigenden Normale beleuchten
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n normal = normalize( vNormal );',
      );
    };
  }

  private fill(mesh: THREE.InstancedMesh, tx: number, tz: number): void {
    const rng = new Rng((tx * 73856093) ^ (tz * 19349663));
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    const q = new THREE.Quaternion();
    const yAxis = new THREE.Vector3(0, 1, 0);
    let n = 0;
    const count = Math.floor(this.perTile * this.density);
    for (let i = 0; i < count; i++) {
      const x = tx * TILE + rng.next() * TILE,
        z = tz * TILE + rng.next() * TILE;
      if (this.shade.blocked(x, z)) continue;
      const h = this.terrain.height(x, z);
      if (h < WATER_LEVEL + 0.3) continue;
      const b = this.terrain.biome(x, z, h, 0);
      if (b !== Biome.Meadow && b !== Biome.Forest && b !== Biome.Farm && b !== Biome.Town) continue;
      const s = 0.75 + rng.next() * 0.7;
      q.setFromAxisAngle(yAxis, rng.next() * Math.PI);
      const flower = rng.chance(0.025);
      const sy = s * (0.8 + rng.next() * 0.45) * (flower ? 0.7 : 1);
      m.compose(new THREE.Vector3(x, h - 0.05, z), q, new THREE.Vector3(flower ? s * 0.6 : s, sy, flower ? s * 0.6 : s));
      mesh.setMatrixAt(n, m);
      if (flower) c.setHex(rng.pick([0xff6b9a, 0xffe14a, 0xffffff, 0x9a7bff]));
      else if (b === Biome.Farm) c.setRGB(0.46, 0.4, 0.09);
      else c.setRGB(0.15 + rng.next() * 0.08, 0.37 + rng.next() * 0.1, 0.05);
      if (!this.shadows) {
        const l = 0.42 + 0.58 * this.shade.light(x, z);
        c.setRGB(c.r * l, c.g * l, c.b * (l * 0.7 + 0.3));
      }
      mesh.setColorAt(n, c);
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }

  update(dt: number, cam: THREE.Vector3): void {
    this.uniforms.time.value += dt;
    this.group.visible = this.density > 0;
    if (this.density <= 0) return;
    const ctx = Math.floor(cam.x / TILE),
      ctz = Math.floor(cam.z / TILE);
    const R = this.density < 0.4 ? 1 : 2;
    this.uniforms.reach.value = R === 1 ? 30 : 54;
    const want = new Set<string>();
    for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) want.add(`${ctx + dx},${ctz + dz}`);
    for (const [k, m] of this.tiles) {
      if (!want.has(k)) {
        this.tiles.delete(k);
        m.visible = false;
        this.pool.push(m);
      }
    }
    let built = 0;
    for (const k of want) {
      if (this.tiles.has(k) || built >= 2) continue;
      const [x, z] = k.split(',').map(Number) as [number, number];
      const m = this.pool.pop() ?? this.newMesh();
      m.geometry = this.density < 0.4 ? this.geoLite : this.geoFull;
      this.fill(m, x, z);
      m.visible = true;
      this.tiles.set(k, m);
      built++;
    }
  }

  private newMesh(): THREE.InstancedMesh {
    const m = new THREE.InstancedMesh(this.density < 0.4 ? this.geoLite : this.geoFull, this.mat, this.perTile);
    m.receiveShadow = true;
    this.group.add(m);
    return m;
  }

  reset(): void {
    for (const [k, m] of this.tiles) {
      this.tiles.delete(k);
      m.visible = false;
      this.pool.push(m);
    }
  }
}
