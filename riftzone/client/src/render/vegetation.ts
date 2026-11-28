// Gras und Blumen rund um die Kamera (nur Darstellung, keine Kollision). Kacheln werden wiederverwendet.
import * as THREE from 'three';
import { WATER_LEVEL } from '../../../shared/src/constants';
import { Biome, type Terrain } from '../../../shared/src/terrain';
import { Rng } from '../../../shared/src/math';
import type { World } from '../../../shared/src/world';

const TILE = 24;
const RADIUS = 2; // Kacheln um die Kamera

function grassGeometry(): THREE.BufferGeometry {
  // dichtes Büschel aus 9 breiten, gebogenen Halmen (je 3 Dreiecke): dunkel am Boden, hell an der Spitze
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k < 9; k++) {
    const a = k * 2.399 + 0.3;
    const r = 0.06 + ((k * 37) % 10) * 0.018;
    const ox = Math.cos(a) * r,
      oz = Math.sin(a) * r;
    const fa = a + 1.3 + (k % 3) * 0.4; // Blattebene
    const wx = Math.cos(fa) * 0.03,
      wz = Math.sin(fa) * 0.03;
    const h = 0.24 + ((k * 53) % 7) * 0.028;
    const lx = Math.cos(a) * (0.06 + (k % 4) * 0.03),
      lz = Math.sin(a) * (0.06 + (k % 4) * 0.03);
    const base = pos.length / 3;
    pos.push(ox - wx, 0, oz - wz, ox + wx, 0, oz + wz);
    pos.push(ox - wx * 0.7 + lx * 0.35, h * 0.55, oz - wz * 0.7 + lz * 0.35, ox + wx * 0.7 + lx * 0.35, h * 0.55, oz + wz * 0.7 + lz * 0.35);
    pos.push(ox + lx, h, oz + lz);
    col.push(0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.85, 0.85, 0.85, 0.85, 0.85, 0.85, 1.3, 1.3, 1.3);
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
  private readonly geo = grassGeometry();
  private readonly tiles = new Map<string, THREE.InstancedMesh>();
  private readonly pool: THREE.InstancedMesh[] = [];
  private readonly uniforms = { time: { value: 0 } };
  density = 0.8;
  private readonly perTile = 2200;

  constructor(private readonly terrain: Terrain, private readonly world: World) {
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.mat.onBeforeCompile = (sh) => {
      sh.uniforms.time = this.uniforms.time;
      sh.vertexShader = 'uniform float time;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0);
         // zur Ferne hin kleiner werden lassen (keine sichtbaren Kachelkanten)
         float fade = 1.0 - smoothstep(34.0, 52.0, distance(wp.xz, cameraPosition.xz));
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
      const h = this.terrain.height(x, z);
      if (h < WATER_LEVEL + 0.3) continue;
      const b = this.terrain.biome(x, z, h, 0);
      if (b !== Biome.Meadow && b !== Biome.Forest && b !== Biome.Farm) continue;
      // nicht in Gebäuden
      const g = this.world.groundAt(x, z, 0.1, h + 0.3);
      if (g.piece >= 0) continue;
      const s = 0.75 + rng.next() * 0.7;
      q.setFromAxisAngle(yAxis, rng.next() * Math.PI);
      const flower = rng.chance(0.025);
      const sy = s * (0.8 + rng.next() * 0.45) * (flower ? 0.7 : 1);
      m.compose(new THREE.Vector3(x, h - 0.05, z), q, new THREE.Vector3(flower ? s * 0.6 : s, sy, flower ? s * 0.6 : s));
      mesh.setMatrixAt(n, m);
      if (flower) c.setHex(rng.pick([0xff6b9a, 0xffe14a, 0xffffff, 0x9a7bff]));
      else if (b === Biome.Farm) c.setRGB(0.4, 0.42, 0.1);
      else c.setRGB(0.12 + rng.next() * 0.06, 0.34 + rng.next() * 0.1, 0.045);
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
    const want = new Set<string>();
    for (let dz = -RADIUS; dz <= RADIUS; dz++) for (let dx = -RADIUS; dx <= RADIUS; dx++) want.add(`${ctx + dx},${ctz + dz}`);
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
      this.fill(m, x, z);
      m.visible = true;
      this.tiles.set(k, m);
      built++;
    }
  }

  private newMesh(): THREE.InstancedMesh {
    const m = new THREE.InstancedMesh(this.geo, this.mat, this.perTile);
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
