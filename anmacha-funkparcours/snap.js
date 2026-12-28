/* Titanparcours – Momentaufnahme eines Läufers als kurze Zahlenliste (für Computer-Gegner aus dem Worker und für Online-Mitspieler)
   und zurück in ein Objekt, das die Figur (scene.js pose) wie einen echten Lauf darstellen kann. */
export const STS = ['idle', 'run', 'air', 'fall', 'stun', 'win', 'chim', 'ladder', 'glide', 'wall', 'hang', 'pull', 'ledge', 'bars', 'slant', 'ring', 'rope', 'duck', 'slide'];
export function stateOf(sim) {
  const o = sim.c.o; if (sim.dead) return sim.dead === 'water' ? 'fall' : 'stun'; if (sim.finished) return 'win'; if (sim.stun > 0) return 'stun'; if (sim.chim) return 'chim'; if (sim.ladder) return 'ladder'; if (sim.glide) return 'glide'; if (sim.wall) return sim.wall.m === 'run' ? 'wall' : sim.wall.m;
  if (sim.hang) return o[sim.hang.bar].ledge ? 'ledge' : o[sim.hang.bar].slant ? 'slant' : 'bars'; if (sim.rope) return o[sim.rope.i].ring ? 'ring' : 'rope'; if (!sim.onGround) return 'air'; if (sim.duck) return sim.slide ? 'slide' : 'duck'; return Math.abs(sim.vx) < 0.3 ? 'idle' : 'run';
}
const r2 = v => Math.round((v || 0) * 100) / 100;
/** [t, x, y, vx, vy, Blick, Zustand, Bauteil, a, b] */
export function pack(s) {
  const st = stateOf(s); let i = -1, a = 0, b = 0; if (s.hang) i = s.hang.bar; else if (s.rope) { i = s.rope.i; a = s.rope.a; b = s.rope.da; } else if (s.ladder) { i = s.ladder.i; a = s.ladder.k; b = s.ladder.cool; } else if (s.chim) { i = s.chim.i; a = s.chim.cool; } else if (s.glide) { i = s.glide.i; a = s.glide.x; } else if (s.wall) { i = s.wi; a = st === 'pull' ? s.wall.p : s.wall.v; b = s.wall.tilt; }
  return [r2(s.t), r2(s.x), r2(s.y), r2(s.vx), r2(s.vy), s.face || 1, STS.indexOf(st), i, r2(a), r2(b)];
}
/** Zwei Aufnahmen A→B mit Anteil k mischen und in out (Pseudo-Lauf) schreiben */
export function unpack(A, B, k, c, out) {
  const L = i => A[i] + (B[i] - A[i]) * k, st = STS[k < 0.5 ? A[6] : B[6]] || 'idle', S = k < 0.5 ? A : B, i = S[7]; out.c = c; out.t = L(0); out.x = L(1); out.y = Math.abs(A[2] - B[2]) > 3 ? S[2] : L(2); out.vx = L(3); out.vy = L(4); out.face = S[5]; out.st = st; out.dead = st === 'fall' ? 'water' : null; out.finished = st === 'win'; out.stun = st === 'stun' ? 1 : 0; out.onGround = 'idle run duck slide'.includes(st); out.duck = st === 'duck' || st === 'slide'; out.slide = st === 'slide'; out.wi = c.o.findIndex(o => o.k === 'wall');
  out.hang = 'bars ledge slant'.includes(st) ? { bar: i } : null; out.rope = st === 'rope' || st === 'ring' ? { i, a: S[8], da: S[9] } : null; out.ladder = st === 'ladder' ? { i, k: S[8], cool: S[9] } : null; out.chim = st === 'chim' ? { i, cool: S[8] } : null; out.glide = st === 'glide' ? { i, x: S[8] } : null; out.wall = st === 'wall' ? { m: 'run', v: S[8], tilt: S[9] } : st === 'pull' ? { m: 'pull', p: S[8] } : st === 'hang' ? { m: 'hang' } : null; if ((out.hang && !c.o[i]) || (out.rope && !c.o[i]) || (out.ladder && !c.o[i]) || (out.glide && !c.o[i])) { out.hang = out.rope = out.ladder = out.glide = null; out.st = 'air'; }
  return out;
}
/** Wiedergabe: Bilder [t,…] zur Zeit t */
export class Track {
  constructor(c) { this.c = c; this.f = []; this.i = 0; this.out = {}; this.done = false; }
  add(...fr) { for (const a of fr) { const n = this.f.length; if (!n || a[0] > this.f[n - 1][0]) this.f.push(a); } }
  at(t) { const f = this.f; if (!f.length) return null; while (this.i < f.length - 2 && f[this.i + 1][0] <= t) this.i++; while (this.i > 0 && f[this.i][0] > t) this.i--; const A = f[this.i], B = f[Math.min(f.length - 1, this.i + 1)], d = B[0] - A[0]; return unpack(A, B, d > 0 ? Math.max(0, Math.min(1, (t - A[0]) / d)) : 1, this.c, this.out); }
  get last() { return this.f[this.f.length - 1]; }
}
