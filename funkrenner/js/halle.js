/* Funkrenner – Halle: der lebende Hintergrund im Menü. Der gewählte Held steht in der gewählten Welt. */
import * as T from '../vendor/three.js';
import { Welt } from './szene.js';
import { Figur } from './figur.js';
import { Pfad, neueLage } from './pfad.js';
import { WELTEN } from './inhalt.js';
import { HF } from './buehne.js';
const A = new T.Vector3(), B = new T.Vector3(), M = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
export class Halle {
  constructor(bild, w, held) { this.b = bild; this.w = w; const P = this.P = new Pfad(); P.w = 3.65; P.gerade(56).kurve(24, 90).huegel(3, 44).kurve(-38, 80).gerade(40).kurve(30, 80).gerade(120); this.W = new Welt(bild, WELTEN[w].id, P, { lauf: 1 }); this.l = neueLage(); this.k = neueLage(); this.t = 0; this.held(held); this.pos = null; this.update(0, 1 / 60, 'start', true); }
  held(id) { if (this.f && this.f.id === id) return; const neu = !!this.f; this.f?.frei(); this.f = new Figur(this.b.netze.helden, id); this.id = id; this.W.S.add(this.f.o); this.freu = neu ? 1.25 : 0; this.P.lage(26, 0, 0, this.l); const L = this.l; M.makeBasis(X.set(...L.r), Y.set(...L.u), Z.set(...L.t).negate()); this.f.o.quaternion.setFromRotationMatrix(M); this.f.o.position.set(...L.p); this.f.o.scale.setScalar(1.12); }
  /* blick: start | helden | andere */
  update(t, dt, blick, sofort) {
    this.t += dt; const L = this.l, b = this.b, hoch = b.w < b.h * 1.05, gr = blick === 'helden'; if (this.freu > 0) this.freu -= dt; this.f.bewege(dt || 1 / 60, this.freu > 0 ? 'jubel' : 'steht', 0, { pose: this.id !== 'taps', farbe: HF[this.id] }); this.P.lage(26, 0, 0, L);
    const d = hoch ? (gr ? 5.4 : 7) : gr ? 4.3 : 4.7, h = hoch ? 1.35 : 1.15, sx = hoch ? 0 : gr ? 1.15 : 1.55, sy = hoch ? (gr ? -.1 : -.5) : 0, sch = Math.sin(this.t * .22) * .28; A.set(...L.p).addScaledVector(Z.set(...L.t), -d).addScaledVector(X.set(...L.r), sch - sx * .2).addScaledVector(Y.set(...L.u), h + Math.sin(this.t * .31) * .05); B.set(...L.p).addScaledVector(X, -sx).addScaledVector(Y, .92 + sy);
    if (!this.pos || sofort) { this.pos = A.clone(); this.ziel = B.clone(); } else { const k = 1 - Math.exp(-dt * 4); this.pos.lerp(A, k); this.ziel.lerp(B, k); } const K = b.kam; if (K.fov !== 46) { K.fov = 46; K.updateProjectionMatrix(); } K.position.copy(this.pos); K.up.set(0, 1, 0); K.lookAt(this.ziel); K.updateMatrixWorld(); b.tempo = 0; b.blitz = 0; b.end.uniforms.schlag.value = 0; this.W.update(26, K, dt, L, sofort);
  }
  frei() { this.f.frei(); this.W.frei(); }
}
