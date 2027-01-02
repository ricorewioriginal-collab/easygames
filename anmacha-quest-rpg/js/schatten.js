/* Aetherion – weiche Kontaktschatten: dunkle Flecken direkt unter den Füßen, damit Figuren fest auf dem Boden stehen (auch ohne Schattenkarte). */
import * as T from 'three';
const M = new T.Matrix4(), q = new T.Quaternion(), n = new T.Vector3(), v = new T.Vector3(), s = new T.Vector3(), OBEN = new T.Vector3(0, 1, 0);
export class Schatten {
  constructor(scene, max) { this.max = max; const g = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); this.m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { a: { value: 0.4 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.0-1.0; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.0); }', fragmentShader: 'uniform float a; varying vec2 u; void main(){ float d=1.0-min(1.0,length(u)); gl_FragColor=vec4(0.02,0.015,0.05,d*d*(3.0-2.0*d)*a); }' }); this.o = new T.InstancedMesh(g, this.m, max); this.o.frustumCulled = false; this.o.renderOrder = -1; scene.add(this.o); }
  start() { this.i = 0; }
  an(p, r, X) { if (this.i >= this.max) return; let y = p.y; if (X) { y = X.boden(p.x, p.z); if (!isFinite(y)) y = p.y; if (X.kind === 'welt') { const e = 0.45; n.set(X.boden(p.x - e, p.z) - X.boden(p.x + e, p.z), 2 * e, X.boden(p.x, p.z - e) - X.boden(p.x, p.z + e)).normalize(); q.setFromUnitVectors(OBEN, n); } else q.identity(); } else q.identity(); const h = Math.max(0, p.y - y), k = r * (1 + h * 0.25); if (h > 4) return; M.compose(v.set(p.x, y + 0.03, p.z), q, s.set(k, 1, k)); this.o.setMatrixAt(this.i++, M); }
  ende(a) { this.o.count = this.i; this.o.instanceMatrix.needsUpdate = true; this.m.uniforms.a.value = a; }
  dispose() { this.o.removeFromParent(); this.o.geometry.dispose(); this.m.dispose(); this.o.dispose(); }
}
