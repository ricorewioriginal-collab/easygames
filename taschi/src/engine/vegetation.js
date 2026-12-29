// Pflanzenarten je Gebiet (Formen in flora.js) und ein in Kacheln geteiltes
// Instanzfeld mit eigener Sichtprüfung und Detailstufen nach Entfernung.
import { THREE } from './three.js';
import { treeGeometry, rockGeometry as rockShape, tallGrassGeometry, tuftGeometry, flowerGeometry, carpetGeometry, decorGeometry } from './flora.js';
import { foliageMaterial, foliageDepthMaterial, envMaterial, grassMaterial } from './materials.js';
import { lookOf } from './look.js';
export { tallGrassGeometry, tuftGeometry, flowerGeometry, carpetGeometry, decorGeometry };

// Baum- oder Buschtyp des Layouts → Aussehen im Gebiet (look.js); liefert { high, low }
export function vegetationGeometry(type, pal, region = 0) {
  const k = lookOf(region);
  return treeGeometry(type === 'bush' ? k.bush : k.trees[type] || type, { ...pal, leaf: k.leaf, leaf2: k.leaf2, blossom: k.blossom || pal.blossom });
}
export const rockGeometry = (kind, color, region = 0) => rockShape(kind, color, lookOf(region).rock);

// ---------------------------------------------------------------------------
// Chunked instancing with LOD and manual frustum culling
// ---------------------------------------------------------------------------
export class InstanceField {
  constructor({ chunk = 40, lodDistance = 45, drawDistance = 140 } = {}) {
    this.chunk = chunk; this.lodDistance = lodDistance; this.drawDistance = drawDistance;
    this.items = new Map(); // type -> list
    this.groups = []; // { center, radius, high, low }
    this.root = new THREE.Group();
    this.root.name = 'instances';
    this._frustum = new THREE.Frustum(); this._m = new THREE.Matrix4(); this._s = new THREE.Sphere();
  }
  add(type, x, y, z, s = 1, ry = 0, color = null) {
    if (!this.items.has(type)) this.items.set(type, []);
    this.items.get(type).push({ x, y, z, s, ry, color });
  }
  // geos: type -> { high, low, material, castShadow }
  build(geos) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
    for (const [type, list] of this.items) {
      const def = geos[type];
      if (!def) continue;
      const chunks = new Map();
      for (const it of list) {
        const k = Math.floor(it.x / this.chunk) + ':' + Math.floor(it.z / this.chunk);
        if (!chunks.has(k)) chunks.set(k, []);
        chunks.get(k).push(it);
      }
      for (const arr of chunks.values()) {
        const mk = (geo) => {
          if (!geo) return null;
          const mesh = new THREE.InstancedMesh(geo, def.material, arr.length);
          arr.forEach((it, i) => {
            e.set(0, it.ry, 0); q.setFromEuler(e); v.set(it.x, it.y, it.z); sc.set(it.s, it.s, it.s);
            m.compose(v, q, sc); mesh.setMatrixAt(i, m);
            if (def.tint !== false) { c.set(it.color ?? 0xffffff); mesh.setColorAt(i, c); }
          });
          mesh.instanceMatrix.needsUpdate = true;
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
          mesh.frustumCulled = false; // culled per chunk below
          mesh.castShadow = !!def.castShadow; mesh.receiveShadow = !!def.receiveShadow;
          if (def.depth && def.castShadow) mesh.customDepthMaterial = def.depth;   // ausgestanzte Blätter im Schatten
          this.root.add(mesh);
          return mesh;
        };
        let cx = 0, cz = 0, cy = 0;
        for (const it of arr) { cx += it.x; cz += it.z; cy += it.y; }
        cx /= arr.length; cz /= arr.length; cy /= arr.length;
        let radius = 0;
        for (const it of arr) radius = Math.max(radius, Math.hypot(it.x - cx, it.z - cz) + 6 * it.s + (def.extent || 0));
        // without a separate low-detail model one mesh serves both distances
        // (it used to be built twice: double instance buffers for nothing)
        const high = mk(def.high), low = def.low ? mk(def.low) : high;
        this.groups.push({ center: new THREE.Vector3(cx, cy + 3, cz), radius, high, low, lod: !!def.low && low !== high, far: def.far ?? 1 });
      }
    }
    return this.root;
  }
  update(camera, focus) {
    this._m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this._frustum.setFromProjectionMatrix(this._m);
    let visible = 0;
    for (const g of this.groups) {
      this._s.set(g.center, g.radius);
      const d = Math.max(0, g.center.distanceTo(focus) - g.radius);
      const inView = d < this.drawDistance * g.far && this._frustum.intersectsSphere(this._s);
      const useHigh = d < this.lodDistance || !g.lod;
      if (g.high) g.high.visible = inView && useHigh;
      if (g.low && g.low !== g.high) g.low.visible = inView && !useHigh;
      if (inView) visible++;
    }
    return visible;
  }
  dispose() {
    for (const g of this.groups) { g.high?.dispose?.(); if (g.low !== g.high) g.low?.dispose?.(); }
  }
}

export const MATERIALS = {
  foliage: () => foliageMaterial({ sway: 1 }),
  foliageLite: () => foliageMaterial({ sway: 1, detail: false }),
  foliageDepth: () => foliageDepthMaterial(1),
  decor: () => foliageMaterial({ sway: 0.4, detail: false }),
  stiff: () => foliageMaterial({ sway: 0.25 }),
  rock: () => envMaterial({ detail: true, scale: 0.8, strength: 0.4, kind: 'rock' }),
  grass: () => grassMaterial(),
  carpet: () => grassMaterial({ carpet: true })
};
