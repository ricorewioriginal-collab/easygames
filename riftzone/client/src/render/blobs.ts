// Weiche Bodenschatten unter Figuren für Grafikstufen ohne Echtzeitschatten.
import * as THREE from 'three';

const MAX = 48;
export class BlobShadows {
  readonly mesh: THREE.InstancedMesh;
  private n = 0;
  private readonly m = new THREE.Matrix4();
  constructor() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    r.addColorStop(0, 'rgba(8,12,30,.62)');
    r.addColorStop(0.55, 'rgba(8,12,30,.34)');
    r.addColorStop(1, 'rgba(8,12,30,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }
  begin(): void {
    this.n = 0;
  }
  /** ground = Boden unter der Figur, y = Füße: in der Luft wird der Schatten kleiner */
  add(x: number, ground: number, z: number, y: number): void {
    if (this.n >= MAX) return;
    const s = 1.35 * Math.max(0, 1 - Math.max(0, y - ground) / 14);
    if (s <= 0.05) return;
    this.m.makeScale(s, 1, s).setPosition(x, ground + 0.03, z);
    this.mesh.setMatrixAt(this.n++, this.m);
  }
  end(): void {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
