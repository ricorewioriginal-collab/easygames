/* Aetherion – Bewegungen (Grundlage aus Tausend Banner). Angriffe werden aus kurzen Schlag-Beschreibungen per Inverser Kinematik berechnet,
   Laufen/Rollen/Springen kommen aus ../figuren/anim.glb (Quaternius, CC0) und bekommen die passende Waffenhaltung. */
import * as T from 'three';
import { BONES, NB, B, PARENT, bodies, animSrc } from './rig.js';
const V3 = T.Vector3, Q4 = T.Quaternion, D2R = Math.PI / 180, FPS = 30;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const dirOf = (a, e, o = new V3()) => o.set(Math.sin(a * D2R) * Math.cos(e * D2R), Math.sin(e * D2R), Math.cos(a * D2R) * Math.cos(e * D2R));

// ---------- Posenparameter
const DEF = { px: 0, py: -0.06, pz: 0, pr: 0, pp: 0, pl: 0, cr: 0, cp: 4, cl: 0, ha: -35, he: -28, hx: 0.42, wa: 12, we: 18, la: 45, le: -25, lx: 0.4, wa2: -10, we2: 20,
  lfx: 0.14, lfy: 0, lfz: 0.2, lfr: 8, lfp: 0, rfx: -0.16, rfy: 0, rfz: -0.24, rfr: -42, rfp: 0, spin: 0, hd: 0.75, rel: 0, slide: 0.42 };
const KEYS = Object.keys(DEF);

// ---------- Löser: Parameter → Drehungen (relativ zur Ruhepose) je Knochen
class Solver {
  constructor(key) {
    this.I = bodies[key]; this.J = this.I.J; this.rq = this.I.rest.map(m => new Q4().setFromRotationMatrix(m)); this.rqi = this.rq.map(q => q.clone().invert());
    this.D = BONES.map(() => new Q4()); this.P = BONES.map(() => new V3()); this.scale = this.J[B.pelvis].y / 0.949;
    const L = (a, b) => this.J[a].distanceTo(this.J[b]); this.a1 = L(B.upperarm_l, B.lowerarm_l); this.a2 = L(B.lowerarm_l, B.hand_l); this.l1 = L(B.thigh_l, B.calf_l); this.l2 = L(B.calf_l, B.foot_l);
  }
  fk(i) { const p = PARENT[i]; this.P[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(this.D[p]).add(this.P[p]); }
  basis(out, d, h, d0, h0) { const a = new T.Matrix4().makeBasis(d, h, new V3().crossVectors(d, h)), b = new T.Matrix4().makeBasis(d0, h0, new V3().crossVectors(d0, h0)); return out.setFromRotationMatrix(a.multiply(b.transpose())); }
  limb(root, mid, end, target, pole, l1, l2, d0, h0) {
    const S = this.P[root], d = new V3().subVectors(target, S), max = (l1 + l2) * 0.995, len = clamp(d.length(), Math.abs(l1 - l2) + 0.05, max); d.normalize();
    const pl = pole.clone().addScaledVector(d, -pole.dot(d)); if (pl.lengthSq() < 1e-5) pl.set(0, 0, 1).addScaledVector(d, -d.z); pl.normalize();
    const c = (l1 * l1 + len * len - l2 * l2) / (2 * l1 * len), s = Math.sqrt(Math.max(0, 1 - c * c)), u = d.clone().multiplyScalar(c).addScaledVector(pl, s).normalize();
    const E = S.clone().addScaledVector(u, l1), F = S.clone().addScaledVector(d, len), f = F.clone().sub(E).normalize(), h = new V3().crossVectors(u, f); if (h.lengthSq() < 1e-6) h.crossVectors(pl, d).negate(); h.normalize();
    this.basis(this.D[root], u, h, d0, h0); this.basis(this.D[mid], f, h, d0, h0); this.P[mid].copy(E); this.P[end].copy(F); return f;
  }
  // beide Arme nach Parametern (ab fertigem Oberkörper)
  arms(p, two, dual, spinQ) {
    const { D, P } = this, chest = D[B.spine_03], rel = p.rel > 0.5, frame = rel ? chest : spinQ, k = this.a1 + this.a2 < 0.48 ? 0.97 : 1;
    const C = P[B.spine_03].clone().add(new V3(0, 0.05, 0).applyQuaternion(chest)), w = dirOf(p.wa, p.we).applyQuaternion(frame).normalize();
    const hand = C.clone().add(new V3(-0.07, 0, 0.02).applyQuaternion(chest)).add(dirOf(p.ha, p.he).multiplyScalar(p.hx * k).applyQuaternion(frame));
    for (const s of ['l', 'r']) { D[B['clavicle_' + s]].copy(chest); this.fk(B['clavicle_' + s]); this.fk(B['upperarm_' + s]); }
    const arm = (s, target, wd) => {
      const sg = s === 'l' ? 1 : -1, d0 = new V3(sg, 0, 0), h0 = new V3(0, -sg, 0), pole = new V3(sg * 0.55, -0.75, -0.45).applyQuaternion(chest);
      const f = this.limb(B['upperarm_' + s], B['lowerarm_' + s], B['hand_' + s], target, pole, this.a1, this.a2, d0, h0), h = B['hand_' + s];
      if (!wd) { D[h].copy(D[B['lowerarm_' + s]]); return; }
      const y = f.clone().addScaledVector(wd, -f.dot(wd)); if (y.lengthSq() < 0.02) y.set(0, -1, 0).addScaledVector(wd, wd.y).add(new V3(0, 0, 0.3)).addScaledVector(wd, 0); y.addScaledVector(wd, -y.dot(wd)).normalize();
      this.basis(D[h], y, wd, d0, new V3(0, 0, 1));
    };
    // Handgelenk so setzen, dass die Faust (nicht das Gelenk) am Ziel liegt
    arm('r', hand, w);
    if (two) { // linke Hand greift den Schaft dort, wo sie ihn bequem erreicht
      const S = P[B.upperarm_l], R = this.a1 + this.a2, base = P[B.hand_r]; let best = p.slide, bd = 9; for (let i = 0; i <= 12; i++) { const q = p.slide - i * 0.065; if (Math.abs(q) < 0.12) continue; const dd = Math.max(0, base.clone().addScaledVector(w, q).distanceTo(S) - R * 0.97) + i * 0.012; if (dd < bd) { bd = dd; best = q; } }
      arm('l', base.clone().addScaledVector(w, best), w);
    } else { const lh = C.clone().add(new V3(0.07, 0, 0.02).applyQuaternion(chest)).add(dirOf(p.la, p.le).multiplyScalar(p.lx * k).applyQuaternion(frame)); arm('l', lh, dual ? dirOf(p.wa2, p.we2).applyQuaternion(frame).normalize() : null); }
  }
  solve(p, two, dual) {
    const { D, P, J } = this, e = (y, x, z) => new Q4().setFromEuler(new T.Euler(x * D2R, y * D2R, z * D2R, 'YXZ')), sp = e(p.spin, 0, 0);
    D[0].copy(sp); P[0].set(0, 0, 0);
    const Dp = sp.clone().multiply(e(p.pr, p.pp, p.pl)), Dc = sp.clone().multiply(e(p.cr, p.cp, p.cl)); D[B.pelvis].copy(Dp);
    P[B.pelvis].copy(J[B.pelvis]).add(new V3(p.px, p.py, p.pz)).applyQuaternion(sp); P[B.pelvis].y = J[B.pelvis].y + p.py * this.scale;
    [B.spine_01, B.spine_02, B.spine_03].forEach((b, i) => { this.fk(b); D[b].copy(Dp).slerp(Dc, [0.35, 0.72, 1][i]); });
    this.fk(B.neck_01); D[B.neck_01].copy(Dc).slerp(p.rel > 0.5 ? Dc : sp, p.hd * 0.5); this.fk(B.Head); D[B.Head].copy(Dc).slerp(p.rel > 0.5 ? Dc : sp, p.hd);
    this.arms(p, two, dual, sp);
    for (const s of ['l', 'r']) {
      const L = s === 'l', th = B['thigh_' + s], ft = B['foot_' + s]; this.fk(th); const x = L ? p.lfx : p.rfx, y = L ? p.lfy : p.rfy, z = L ? p.lfz : p.rfz, yaw = L ? p.lfr : p.rfr, pit = L ? p.lfp : p.rfp;
      const fr = p.rel > 0.5 ? Dp : sp, foot = fr.clone().multiply(e(yaw, pit, 0)); let t;
      if (p.rel > 0.5) t = P[th].clone().add(new V3(x, y - 0.8 * this.scale, z).applyQuaternion(Dp)); else { t = new V3(x, J[ft].y + y, z + J[ft].z).applyQuaternion(sp); if (pit > 0) t.y += Math.sin(pit * D2R) * 0.16; }
      const pole = new V3(Math.sin(yaw * D2R * 0.8) + (L ? 0.12 : -0.12), 0, 1).applyQuaternion(fr);
      this.limb(th, B['calf_' + s], ft, t, pole, this.l1, this.l2, new V3(0, -1, 0), new V3(1, 0, 0)); D[ft].copy(foot); this.fk(B['ball_' + s]); D[B['ball_' + s]].copy(fr).multiply(e(yaw, pit > 0 ? pit * 0.35 : pit, 0));
    }
  }
  // Ergebnis als lokale Drehungen ablegen
  write(clip, f) {
    const o = f * NB * 4, q = new Q4(), pq = new Q4();
    for (let i = 0; i < NB; i++) { q.copy(this.D[i]).multiply(this.rq[i]); if (i) { pq.copy(this.D[PARENT[i]]).multiply(this.rq[PARENT[i]]).invert(); q.premultiply(pq); }
      if (f) { const k = o - NB * 4 + i * 4; if (q.x * clip.q[k] + q.y * clip.q[k + 1] + q.z * clip.q[k + 2] + q.w * clip.q[k + 3] < 0) q.set(-q.x, -q.y, -q.z, -q.w); } q.toArray(clip.q, o + i * 4); }
    const p = this.P[B.pelvis].clone().applyQuaternion(new Q4().copy(this.D[0]).multiply(this.rq[0]).invert()); p.toArray(clip.p, f * 3);
  }
}
const newClip = (name, dur, loop) => { const n = Math.max(2, Math.round(dur * FPS) + 1); return { name, dur, n, loop: !!loop, q: new Float32Array(n * NB * 4), p: new Float32Array(n * 3) }; };

// ---------- Schlüsselbilder → Clip
const EASE = { io: t => t * t * (3 - 2 * t), in: t => t * t, out: t => 1 - (1 - t) * (1 - t), lin: t => t, snap: t => 1 - Math.pow(1 - t, 3) };
function bake(sol, name, def, base, two, dual) {
  const ks = []; let cur = { ...DEF, ...base }; for (const [t, o, e] of def.k) { cur = { ...cur, ...o }; ks.push({ t, p: cur, e: e || 'io' }); }
  const c = newClip(name, def.dur, def.loop), p = {};
  for (let f = 0; f < c.n; f++) {
    const t = f / (c.n - 1) * def.dur; let i = 0; while (i < ks.length - 2 && t > ks[i + 1].t) i++; const a = ks[i], b = ks[i + 1] || a, u = b === a ? 0 : clamp((t - a.t) / (b.t - a.t)), g = EASE[b.e](u);
    for (const k of KEYS) p[k] = a.p[k] + (b.p[k] - a.p[k]) * g;
    // Schritte: Fuß anheben, wenn er versetzt wird
    if (!def.air && b !== a) for (const s of ['l', 'r']) { const d = Math.hypot(b.p[s + 'fx'] - a.p[s + 'fx'], b.p[s + 'fz'] - a.p[s + 'fz']); if (d > 0.08) p[s + 'fy'] += Math.sin(u * Math.PI) * Math.min(0.13, d * 0.3); }
    sol.solve(p, two && !def.one, dual); sol.write(c, f);
  }
  return c;
}

// ---------- Bewegungen aus anim.glb übernehmen (Waffenarm optional überschreiben)
const srcCache = {};
function fromSrc(sol, name, src, o = {}) {
  const cl = animSrc.find(a => a.name === src), I = sol.I, dur = cl.duration / (o.speed || 1), t0 = (o.from || 0) * cl.duration, t1 = (o.to || 1) * cl.duration, c = newClip(name, (t1 - t0) / (o.speed || 1), o.loop);
  const S = srcCache[src] || (srcCache[src] = (() => { const m = {}; for (const t of cl.tracks) { const [b, k] = t.name.split('.'); if (B[b] != null) (m[b] || (m[b] = {}))[k] = t.createInterpolant(new Float32Array(t.getValueSize())); } return m; })());
  const q = new Q4(), W = BONES.map(() => new Q4());
  for (let f = 0; f < c.n; f++) {
    const t = t0 + (t1 - t0) * f / (c.n - 1);
    for (let i = 0; i < NB; i++) { const s = S[BONES[i]]; if (s && s.quaternion && i) q.fromArray(s.quaternion.evaluate(t)); else q.copy(I.local[i].q); W[i].copy(q); if (i) W[i].premultiply(W[PARENT[i]]); sol.D[i].copy(W[i]).multiply(sol.rqi[i]).normalize(); }
    const pp = S.pelvis && S.pelvis.position ? new V3().fromArray(S.pelvis.position.evaluate(t)) : I.local[1].p.clone(); pp.applyQuaternion(sol.rq[0]); if (!o.keepXZ) { pp.x *= 0.5; pp.z = pp.z * 0.2 + sol.J[1].z * 0.8; } pp.y *= pp.y > 0.3 ? sol.scale : 1;
    sol.P[0].set(0, 0, 0); sol.P[B.pelvis].copy(pp); for (let i = 2; i < NB; i++) sol.fk(i);
    if (o.arm) { const p = { ...DEF, ...o.arm }, ph = f / (c.n - 1) * Math.PI * 2; if (o.sway) { p.ha += Math.sin(ph) * o.sway; p.we += Math.sin(ph * 2) * 2; } sol.arms(p, o.two, o.dual, new Q4()); }
    sol.write(c, f);
  }
  return c;
}

/* ---------- Angriffs-Generator
   sl = Hieb von (Azimut, Höhe) nach (Azimut, Höhe); th = Stich; sp = Drehung mit ausgestreckter Waffe; j = Zusätze
   Rückgabe: { dur, k, hit:[von,bis], cancel, step } */
const P = o => o;
function sl(a0, e0, a1, e1, o = {}) {
  const w = o.w ?? 0.16, s = o.s ?? 0.13, r = o.r ?? 0.3, h = o.hold ?? 0.06, x = o.hx ?? 0.5, f = o.f ?? 1, st = o.st ?? 0.3, low = o.low ?? 0.12, am = (a0 + a1) / 2, em = (e0 + e1) / 2, sp = o.spin || 0, c = v => clamp(v, -72, 72), over = Math.sign(a1 - a0) * 14;
  const feet = f > 0 ? { lfz: 0.2 + st, lfx: 0.13, lfr: 6, rfz: -0.26, rfx: -0.16, rfr: -44, rfp: 22 } : { rfz: 0.2 + st, rfx: -0.13, rfr: -6, lfz: -0.26, lfx: 0.16, lfr: 44, lfp: 22 }, pre = f > 0 ? { lfz: 0.12, rfz: -0.24, rfr: -44, rfx: -0.17 } : { rfz: 0.12, lfz: -0.24, lfr: 44, lfx: 0.17 };
  const left = o.dual ? null : { la: 70, le: -10, lx: 0.42 };
  const k = [
    [0, P({ wa: a0 * 0.55 + 6, we: e0 * 0.6 + 8, ha: c(a0 * 0.5), he: e0 * 0.35 - 8, hx: 0.4, cr: a0 * 0.2, spin: 0, ...left, ...pre })],
    [w, P({ wa: a0, we: e0, ha: clamp(a0 * 0.72, -125, 85), he: clamp(e0 * 0.55, -45, 70), hx: x * 0.86, cr: c(a0 * 0.5), pr: c(a0 * 0.25), cp: 2 - e0 * 0.1, py: -0.05, pz: -0.05, ...(left && { la: 60, le: 5, lx: 0.45 }) }), 'out'],
    [w + s * 0.55, P({ wa: am, we: em, ha: am * 0.6, he: clamp(em * 0.4 - 4, -40, 60), hx: x * 1.12, cr: c(am * 0.45 + (a1 - a0) * 0.06), pr: c(am * 0.2), cp: 10, py: -low, pz: 0.1 + st * 0.3, spin: sp * 0.6, ...feet }), 'in'],
    [w + s, P({ wa: a1, we: e1, ha: clamp(a1 * 0.62, -110, 78), he: clamp(e1 * 0.5 - 4, -48, 72), hx: x, cr: c(a1 * 0.52), pr: c(a1 * 0.28), cp: 12 - e1 * 0.16, py: -low - 0.02, pz: 0.12 + st * 0.35, spin: sp, ...(left && { la: 95, le: -20, lx: 0.48 }) }), 'lin'],
    [w + s + h + 0.05, P({ wa: a1 + over, we: e1 + (e1 - e0) * 0.08, cr: c(a1 * 0.58) })],
    [w + s + h + r, P({ wa: a1 * 0.35 + 8, we: 14 + e1 * 0.25, ha: c(a1 * 0.3 - 16), he: -20, hx: 0.42, cr: a1 * 0.12, pr: 0, cp: 5, py: -0.07, pz: 0.04, spin: sp, lfz: 0.2, rfz: -0.24, lfx: 0.14, rfx: -0.16, lfr: 8, rfr: -42, lfp: 0, rfp: 0, la: 45, le: -25, lx: 0.4 })]];
  if (o.dual) dualize(k, o.dual, a0, e0, a1, e1, w, s, x);
  return { dur: w + s + h + r, k, hit: [w * 0.9, w + s + 0.03], cancel: w + s + h, step: o.go ?? 1, ...o.x };
}
function dualize(k, mode, a0, e0, a1, e1, w, s, x) { // zweite Waffe: gespiegelt, gegenläufig oder nur mitgeführt
  const m = mode === 'mirror' ? -1 : 1; k.forEach((q, i) => { const o = q[1]; if (o.wa == null) return; if (mode === 'hold') Object.assign(o, { la: 60, le: -30, lx: 0.36, wa2: 20, we2: 25 }); else { const lag = mode === 'follow' ? -30 * Math.sign(a1 - a0) : 0; Object.assign(o, { wa2: m * o.wa + lag, we2: o.we, la: clamp((m * (o.ha ?? 0)) + lag * 0.4, -78, 125), le: (o.he ?? -10) - (mode === 'follow' ? 14 : 0), lx: o.hx ?? x }); } });
}
function th(a, e, o = {}) {
  const w = o.w ?? 0.15, s = o.s ?? 0.09, h = o.hold ?? 0.07, r = o.r ?? 0.26, st = o.st ?? 0.4, n = o.n ?? 1, k = [[0, P({ wa: a, we: e, ha: -60, he: -24, hx: 0.36, cr: -15, spin: 0 })]]; let t = 0; const L = o.dual ? { wa2: a, we2: e, la: 60, le: -24, lx: 0.36 } : {};
  const back = P({ wa: a, we: e, ha: -112, he: -16, hx: 0.36, cr: -46, pr: -24, cp: 2, py: -0.07, pz: -0.08, lfz: 0.16, rfz: -0.26, ...L }), out = i => P({ wa: a + (i % 2 ? 5 : -5) * (n > 1), we: e + (i % 3 - 1) * 5 * (n > 1), ha: 8, he: clamp(e * 0.7 + 2, -40, 60), hx: 0.6, cr: 34, pr: 16, cp: 14, py: -0.17, pz: 0.16 + st * 0.35, lfz: 0.2 + st, rfz: -0.3, rfp: 24, ...(o.dual && { la: 0, le: -4, lx: 0.55 }) }); const hits = [];
  for (let i = 0; i < n; i++) { t += i ? w * 0.42 : w; k.push([t, i ? { ...back, ha: -80, hx: 0.4, cr: -14, pr: 0, lfz: 0.2 + st, pz: 0.1 + st * 0.3 } : back, 'out']); hits.push(t); t += s; k.push([t, out(i), 'in']); }
  k.push([t + h, {}]); k.push([t + h + r, P({ wa: 10, we: 16, ha: -35, he: -26, hx: 0.42, cr: 0, pr: 0, cp: 5, py: -0.06, pz: 0, lfz: 0.2, rfz: -0.24, rfp: 0, ...(o.dual && { la: 45, le: -25, lx: 0.4, wa2: -10, we2: 20 }) })]);
  return { dur: t + h + r, k, hit: [hits[0], t + 0.02], multi: n > 1 ? n : 0, cancel: t + h, step: o.go ?? 1.4, thrust: true, ...o.x };
}
function sp(turns, e, o = {}) {
  const w = o.w ?? 0.2, s = o.s ?? 0.24 * turns, r = o.r ?? 0.36, dir = o.dir ?? 1, k = [
    [0, P({ wa: -60 * dir, we: e + 10, ha: -50 * dir, he: -10, hx: 0.42, spin: 0 })], [w, P({ wa: -95 * dir, we: e + 6, ha: -70 * dir, he: -6, hx: 0.42, cr: -30 * dir, py: -0.12, lfz: 0.12, rfz: -0.14, la: 80, le: 0, lx: 0.5 }), 'out'],
    [w + s, P({ wa: -20 * dir, we: e, ha: -30 * dir, he: e * 0.6 - 4, hx: 0.56, cr: 10 * dir, spin: 360 * turns * dir, py: -0.14, lfz: 0.18, rfz: -0.18 }), 'lin'],
    [w + s + 0.08, P({ wa: 60 * dir, cr: 30 * dir, lfz: 0.4, rfz: -0.3, pz: 0.12 }), 'out'], [w + s + 0.08 + r, P({ wa: 12, we: 16, ha: -35, he: -26, hx: 0.42, cr: 0, cp: 5, py: -0.06, pz: 0, lfz: 0.2, rfz: -0.24, la: 45, le: -25, lx: 0.4 })]];
  if (o.dual) k.forEach(q => Object.assign(q[1], { wa2: q[1].wa * -1, we2: (q[1].we ?? e), la: -1 * (q[1].ha ?? -35), le: q[1].he ?? -10, lx: q[1].hx ?? 0.5 }));
  return { dur: w + s + 0.08 + r, k, hit: [w, w + s + 0.05], multi: Math.max(1, Math.round(turns * 1.6)), cancel: w + s + 0.12, step: o.go ?? 0.8, around: true, spin: 1, ...o.x };
}
const slam = (o = {}) => sl(o.a0 ?? -14, o.e0 ?? 118, o.a1 ?? 6, o.e1 ?? -26, { w: 0.26, s: 0.12, r: 0.42, hold: 0.16, low: 0.26, st: 0.42, ...o });
const rise = (o = {}) => sl(o.a0 ?? -88, o.e0 ?? -34, o.a1 ?? 24, o.e1 ?? 72, { w: 0.18, s: 0.14, r: 0.36, hold: 0.12, low: 0.04, ...o });
const seq = (...parts) => { const k = [], hits = []; let t = 0, sum = 0; parts.forEach((p, i) => { const last = i === parts.length - 1, end = last ? p.dur : p.cancel - 0.02; p.k.forEach((q, j) => { if (q[0] > end || (i && j === 0)) return; const o = { ...q[1] }; if (o.spin != null) o.spin += sum; k.push([t + q[0], o, q[2]]); }); if (!last) k.push([t + end, {}]); hits.push([t + p.hit[0], t + p.hit[1], p.multi || 1]); const sps = p.k.map(q => q[1].spin).filter(v => v != null); if (sps.length) sum += sps[sps.length - 1]; t += end; }); k.sort((a, b) => a[0] - b[0]); const n = hits.reduce((a, h) => a + h[2], 0); return { dur: t, k, hits, hit: [hits[0][0], hits[hits.length - 1][1]], multi: n, cancel: t - 0.2, step: parts[0].step }; };
const mk = (d, x) => ({ ...d, ...x });

/* ---------- Bewegungssätze: L1–L6 leichte Kette, H1–H6 Wuchtangriff nach n leichten, J/JH Sprung, D Sturmangriff, M Drachenzorn */
const air = d => { d.air = true; d.k.forEach(q => { Object.assign(q[1], { lfz: 0.1, rfz: -0.22, lfy: 0.24, rfy: 0.34, lfp: 25, rfp: 50, pz: 0, py: 0 }); }); d.step = 0; return d; };
function set(R, S, o = {}) { // R: Reichweite, S: Zeitfaktor
  const scale = d => { const f = q => q * S; d.k.forEach(q => { q[0] = f(q[0]); }); d.dur = f(d.dur); d.cancel = f(d.cancel); d.hit = d.hit.map(f); if (d.hits) d.hits = d.hits.map(h => [f(h[0]), f(h[1]), h[2]]); return d; };
  const out = {}; for (const k in o.moves) out[k] = scale(o.moves[k]); return { range: R, two: !!o.two, dual: !!o.dual, base: o.base || {}, run: o.run, moves: out };
}
const du = (m, o = {}) => ({ ...o, dual: m });
export const MOVES = {
  sword: () => set(2.5, 1, { base: { wa: 8, we: 26, ha: -28, he: -22, hx: 0.42 }, run: { ha: -128, he: -42, hx: 0.42, wa: -160, we: -8 }, moves: {
    L1: sl(-105, 28, 78, -12), L2: sl(95, 8, -80, 6, { f: -1 }), L3: sl(-70, -30, 40, 58, { low: 0.06 }), L4: sl(70, 50, -72, -24, { f: -1 }), L5: th(0, 2, {}), L6: sp(1, 4, { dir: 1 }),
    H1: mk(th(0, 0, { w: 0.3, st: 0.62, go: 4, s: 0.1, hold: 0.2 }), { fx: 'wave' }), H2: rise(), H3: th(0, 4, { n: 5 }), H4: sp(1, 0, { w: 0.24, dir: -1 }), H5: seq(rise({ r: 0.2 }), slam({ w: 0.3 })), H6: seq(sp(1, 2), slam({ w: 0.24 })),
    J: air(sl(-60, 70, 40, -40, { w: 0.1 })), JH: slam({ w: 0.16 }), D: sl(-110, 4, 80, 2, { w: 0.1, st: 0.5, go: 3 }), M: seq(sl(-105, 20, 80, -8, { w: 0.1, r: 0.1 }), sl(95, 8, -85, 6, { f: -1, w: 0.08 }), sl(-80, -25, 60, 40, { w: 0.08 }), sp(1, 4, { w: 0.08, s: 0.2 }), sl(-105, 20, 80, -8, { w: 0.08 }), sl(95, 8, -85, 6, { f: -1, w: 0.08 }), sp(2, 4, { w: 0.08, s: 0.4 }), slam({ w: 0.3 })) } }),
  twin: () => set(2.2, 0.82, { dual: 1, base: { wa: 20, we: 30, ha: -30, he: -26, hx: 0.42, wa2: -20, we2: 25, la: 40, le: -20, lx: 0.44 }, run: { ha: -120, he: -44, hx: 0.42, wa: -165, we: -4, la: 120, le: -44, lx: 0.42, wa2: 165, we2: -4 }, moves: {
    L1: sl(-100, 20, 70, -8, du('hold')), L2: sl(95, 8, -80, 0, du('follow', { f: -1 })), L3: sl(-85, 25, 30, -20, du('mirror')), L4: sl(80, -20, -70, 40, du('follow', { f: -1 })), L5: sl(-20, -30, -95, 30, du('mirror')), L6: sp(1, 4, { dual: 1 }),
    H1: mk(th(0, 0, { w: 0.24, st: 0.6, go: 5, dual: 1 }), { fx: 'wave' }), H2: rise(du('mirror', { a0: -70, a1: -8 })), H3: th(0, 0, { n: 7, dual: 1, w: 0.14, s: 0.06 }), H4: sp(2, 0, { dual: 1 }), H5: seq(rise(du('mirror', { a0: -70, a1: -8, r: 0.2 })), sp(1, 20, { dual: 1 })), H6: seq(sp(2, 2, { dual: 1 }), slam(du('mirror', { a0: -30, a1: -8 }))),
    J: air(sl(-70, 60, 30, -40, du('mirror', { w: 0.1 }))), JH: slam(du('mirror', { a0: -25, a1: -8, w: 0.16 })), D: sl(-100, 0, 40, 0, du('mirror', { w: 0.08, st: 0.5, go: 4 })), M: seq(sl(-100, 20, 70, -8, du('follow', { w: 0.08 })), sl(95, 8, -80, 0, du('follow', { f: -1, w: 0.07 })), sp(1, 4, { dual: 1, w: 0.07, s: 0.18 }), sl(-85, 25, 30, -20, du('mirror', { w: 0.08 })), sl(-20, -30, -95, 30, du('mirror', { w: 0.07 })), sp(3, 4, { dual: 1, w: 0.08, s: 0.5 }), slam(du('mirror', { a0: -30, a1: -8, w: 0.26 }))) } }),
  fan: () => set(2.3, 0.88, { dual: 1, base: { wa: 40, we: 45, ha: -40, he: -20, hx: 0.4, wa2: -40, we2: 45, la: 40, le: -8, lx: 0.46 }, run: { ha: -110, he: -30, hx: 0.46, wa: -140, we: 10, la: 110, le: -30, lx: 0.46, wa2: 140, we2: 10 }, moves: {
    L1: sl(-100, 30, 60, 0, du('hold')), L2: sl(80, 0, -80, 20, du('follow', { f: -1 })), L3: sp(1, 20, { dual: 1, w: 0.14, s: 0.22 }), L4: sl(-20, -20, -100, 40, du('mirror')), L5: sl(-95, 30, 20, 0, du('mirror', { f: -1 })), L6: sp(1, -5, { dual: 1, dir: -1 }),
    H1: mk(sl(-70, 40, 0, 0, du('mirror', { w: 0.3 })), { fx: 'gust' }), H2: rise(du('mirror', { a0: -60, a1: -20 })), H3: seq(sl(-90, 10, 70, 0, du('follow', { w: 0.1 })), sl(80, 0, -80, 10, du('follow', { w: 0.08, f: -1 })), sl(-90, 10, 70, 0, du('follow', { w: 0.08 }))), H4: mk(sp(1, 5, { dual: 1 }), { fx: 'ring' }), H5: seq(rise(du('mirror', { a0: -60, a1: -20, r: 0.2 })), rise(du('mirror', { a0: -80, a1: -10 }))), H6: mk(seq(sp(2, 10, { dual: 1 }), sl(-60, 50, 0, 0, du('mirror', { w: 0.2 }))), { fx: 'tornado' }),
    J: air(sl(-70, 60, 30, -30, du('mirror', { w: 0.1 }))), JH: slam(du('mirror', { a0: -40, a1: -20, w: 0.16 })), D: sp(1, 0, { dual: 1, w: 0.08, go: 4 }), M: seq(sp(1, 10, { dual: 1, w: 0.08 }), sl(-20, -20, -100, 40, du('mirror', { w: 0.08 })), sp(1, 0, { dual: 1, dir: -1, w: 0.08 }), sl(-95, 30, 20, 0, du('mirror', { w: 0.08 })), sp(3, 12, { dual: 1, w: 0.08, s: 0.55 }), sl(-80, 60, 0, 0, du('mirror', { w: 0.24 }))) } }),
  spear: () => set(3.2, 0.92, { two: 1, base: { wa: 14, we: 6, ha: -75, he: -34, hx: 0.36 }, run: { ha: -125, he: -46, hx: 0.42, wa: -8, we: 6 }, moves: {
    L1: th(0, 0, { w: 0.12 }), L2: sl(-95, 0, 70, 6), L3: th(0, 6, { w: 0.12 }), L4: sl(90, 20, -70, -10, { f: -1 }), L5: th(0, -4, { n: 2, w: 0.13 }), L6: sp(1, 0),
    H1: mk(th(0, 0, { w: 0.32, st: 0.7, go: 6, hold: 0.2 }), { fx: 'pierce' }), H2: rise({ a0: -60, a1: 10 }), H3: th(0, 2, { n: 7, w: 0.14, s: 0.055 }), H4: sp(1, -4, { dir: -1 }), H5: seq(rise({ a0: -60, a1: 10, r: 0.2 }), th(0, 32, { n: 3 })), H6: seq(sp(2, 4), mk(th(0, 0, { w: 0.2, st: 0.7 }), {})),
    J: air(sl(-70, 40, 60, -30, { w: 0.1 })), JH: slam({ w: 0.16 }), D: th(0, 0, { w: 0.08, st: 0.6, go: 5 }), M: seq(th(0, 2, { n: 4, w: 0.1, s: 0.05 }), sl(-95, 0, 80, 6, { w: 0.08 }), sl(90, 10, -80, 0, { f: -1, w: 0.08 }), sp(2, 0, { w: 0.08, s: 0.42 }), th(0, 2, { n: 4, w: 0.1, s: 0.05 }), sp(1, 6, { w: 0.08 }), slam({ w: 0.26 })) } }),
  glaive: () => set(3.1, 1.08, { two: 1, base: { wa: 20, we: 34, ha: -60, he: -34, hx: 0.38 }, run: { ha: -125, he: -44, hx: 0.42, wa: -170, we: 4 }, moves: {
    L1: sl(-115, 14, 85, -4), L2: sl(105, 4, -85, 8, { f: -1 }), L3: slam({ w: 0.2, r: 0.3, hold: 0.08 }), L4: sl(-110, -20, 85, 36), L5: sl(100, 26, -95, -8, { f: -1 }), L6: sp(1, 0),
    H1: mk(sl(-125, 6, 95, 0, { w: 0.34, st: 0.6, go: 3 }), { fx: 'wave' }), H2: rise(), H3: seq(sl(-100, 6, 80, 0, { w: 0.14 }), sl(95, 4, -85, 0, { f: -1, w: 0.12 }), sl(-100, 6, 80, 0, { w: 0.12 })), H4: sp(1, -2, { w: 0.26, dir: -1 }), H5: seq(rise({ r: 0.2 }), slam({ w: 0.3 })), H6: seq(sp(2, 0, { w: 0.24 }), slam({ w: 0.26, st: 0.6 })),
    J: air(sl(-80, 50, 60, -30, { w: 0.12 })), JH: slam({ w: 0.18 }), D: sl(-125, 0, 95, 4, { w: 0.12, st: 0.55, go: 3.5 }), M: seq(sl(-115, 14, 90, -4, { w: 0.1 }), sl(105, 4, -90, 8, { f: -1, w: 0.1 }), sp(1, 0, { w: 0.08, s: 0.24 }), sl(-110, -20, 85, 36, { w: 0.1 }), sp(2, 2, { w: 0.08, s: 0.46 }), slam({ w: 0.32, st: 0.6 })) } }),
  great: () => set(2.9, 1.12, { two: 1, base: { wa: 24, we: 48, ha: -40, he: -34, hx: 0.36, slide: -0.18 }, run: { ha: -110, he: -36, hx: 0.4, wa: -160, we: 24 }, moves: {
    L1: sl(-110, 36, 75, -14), L2: sl(100, 10, -80, 0, { f: -1 }), L3: sl(-95, -16, 60, 44), L4: slam({ w: 0.22, r: 0.3 }), L5: sl(-115, 4, 85, 4), L6: sp(1, 2),
    H1: mk(slam({ w: 0.36, st: 0.6, go: 2.5 }), { fx: 'wave' }), H2: rise({ w: 0.24 }), H3: seq(sl(-100, 10, 70, 0, { w: 0.14 }), sl(90, 10, -75, 0, { f: -1, w: 0.12 }), sl(-60, 60, 30, -20, { w: 0.14 })), H4: sp(1, 0, { w: 0.28 }), H5: seq(rise({ r: 0.2 }), slam({ w: 0.32 })), H6: seq(sp(1, 0, { w: 0.24 }), slam({ w: 0.3, st: 0.6 })),
    J: air(sl(-50, 80, 30, -40, { w: 0.12 })), JH: slam({ w: 0.18 }), D: sl(-120, 10, 90, 0, { w: 0.12, st: 0.55, go: 3 }), M: seq(sl(-110, 30, 80, -10, { w: 0.1 }), sl(100, 10, -85, 0, { f: -1, w: 0.1 }), slam({ w: 0.2 }), sp(2, 2, { w: 0.1, s: 0.5 }), rise({ w: 0.1 }), slam({ w: 0.36, st: 0.6 })) } }),
  hammer: () => set(2.7, 1.24, { two: 1, base: { wa: 40, we: 58, ha: -46, he: -36, hx: 0.36, slide: -0.3 }, run: { ha: -100, he: -30, hx: 0.38, wa: -150, we: 40 }, moves: {
    L1: sl(-110, 18, 80, -6), L2: sl(100, 0, -85, 8, { f: -1 }), L3: slam({ w: 0.24, r: 0.3 }), L4: sl(-100, -24, 70, 40), L5: sp(1, 0), L6: slam({ w: 0.28 }),
    H1: mk(slam({ w: 0.4, st: 0.5 }), { fx: 'quake' }), H2: rise({ w: 0.26 }), H3: seq(slam({ w: 0.2, hold: 0.04 }), slam({ w: 0.18, hold: 0.04 }), slam({ w: 0.2 })), H4: sp(1, 0, { w: 0.3 }), H5: seq(rise({ r: 0.2 }), slam({ w: 0.34 })), H6: mk(seq(sp(2, 2, { w: 0.26 }), slam({ w: 0.34, st: 0.6 })), { fx: 'quake' }),
    J: air(slam({ w: 0.14, r: 0.2, hold: 0.04 })), JH: mk(slam({ w: 0.2 }), { fx: 'quake' }), D: sl(-120, 6, 90, 0, { w: 0.14, st: 0.5, go: 3 }), M: seq(sp(2, 0, { w: 0.14, s: 0.5 }), slam({ w: 0.18 }), sl(-110, 10, 85, 0, { w: 0.1 }), sl(100, 0, -85, 6, { f: -1, w: 0.1 }), sp(2, 2, { w: 0.1, s: 0.44 }), slam({ w: 0.4, st: 0.6 })) } }),
  bow: () => { const shot = (x = {}) => ({ dur: 1.0, one: 1, hit: [0.62, 0.68], cancel: 0.8, step: 0, k: [[0, {}], [0.24, { cr: 62, pr: 34, ha: 4, he: 4, hx: 0.52, wa: 0, we: 86, la: -2, le: 6, lx: 0.4 }, 'out'], [0.58, { la: 58, le: 10, lx: 0.3, cr: 66 }], [0.64, { la: 84, lx: 0.4 }, 'out'], [1.0, { cr: 0, pr: 0, ha: -50, he: -40, hx: 0.42, wa: 10, we: 60, la: 60, le: -40, lx: 0.42 }]], ...x }); const M = {}; for (const k of ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'J', 'JH', 'D', 'M']) M[k] = shot(); return set(9, 1, { base: { wa: 10, we: 60, ha: -50, he: -40, hx: 0.42, la: 60, le: -40, lx: 0.42 }, run: { ha: -110, he: -40, hx: 0.42, wa: -30, we: 40 }, moves: M }); },
  staff: () => set(2.9, 0.9, { two: 1, base: { wa: 50, we: 30, ha: -55, he: -24, hx: 0.36, slide: 0.36 }, run: { ha: -125, he: -46, hx: 0.42, wa: -170, we: 14 }, moves: {
    L1: sl(-105, 10, 80, 0), L2: sl(95, -6, -80, 12, { f: -1 }), L3: th(0, 4, {}), L4: sl(-85, -30, 40, 50), L5: slam({ w: 0.18, r: 0.26, hold: 0.06 }), L6: sp(1, 4),
    H1: mk(sl(-100, 30, 20, 0, { w: 0.3 }), { fx: 'gust' }), H2: rise({}), H3: seq(sp(1, 40, { w: 0.1, s: 0.2 }), th(0, 0, { n: 3 })), H4: mk(sp(2, 0), { fx: 'ring' }), H5: seq(rise({ r: 0.2 }), sp(1, 30, { w: 0.12 })), H6: mk(seq(sp(2, 4), slam({ w: 0.26 })), { fx: 'tornado' }),
    J: air(sl(-60, 60, 40, -40, { w: 0.1 })), JH: slam({ w: 0.16 }), D: sp(1, 0, { w: 0.08, go: 4 }), M: seq(sp(2, 2, { w: 0.1, s: 0.4 }), th(0, 2, { n: 3, w: 0.1 }), sl(-105, 10, 85, 0, { w: 0.08 }), sl(95, -6, -85, 10, { f: -1, w: 0.08 }), sp(3, 6, { w: 0.08, s: 0.55 }), slam({ w: 0.3 })) } })
};

// ---------- gemeinsame Zustände (Haltung aus dem Bewegungssatz)
const body = {
  idle: { dur: 2.4, loop: true, k: [[0, {}], [1.2, { py: -0.075, cp: 6, he: -30, we: 22 }], [2.4, {}]] },
  guard: { dur: 0.6, loop: true, k: [[0, { py: -0.16, cp: 10, cr: -18, pr: -12, wa: 85, we: 38, ha: 0, he: 2, hx: 0.42, wa2: -85, we2: 38, la: 5, le: 6, lx: 0.4, lfz: 0.26, rfz: -0.3 }], [0.3, { py: -0.17 }], [0.6, { py: -0.16 }]] },
  gHit: { dur: 0.3, k: [[0, { py: -0.16, cp: 10, cr: -18, pr: -12, wa: 85, we: 38, ha: 0, he: 2, hx: 0.42, wa2: -85, we2: 38, la: 5, le: 6, lx: 0.4, lfz: 0.26, rfz: -0.3 }], [0.06, { pz: -0.12, cp: -4, hx: 0.3 }, 'out'], [0.3, { pz: 0, cp: 10, hx: 0.42 }]] },
  hit1: { dur: 0.42, one: 1, k: [[0, {}], [0.07, { cp: -20, cr: 34, pr: 14, pz: -0.1, py: -0.1, ha: -80, he: -10, hx: 0.44, la: 70, le: 5, hd: 0.2, cl: 8 }, 'out'], [0.42, { cp: 6, cr: 6, pr: 0, pz: 0, py: -0.07 }]] },
  hit2: { dur: 0.42, one: 1, k: [[0, {}], [0.07, { cp: 24, cr: -34, pr: -16, pz: -0.08, py: -0.14, ha: -70, he: -30, la: 40, le: -30, hd: 0.2, cl: -10 }, 'out'], [0.42, { cp: 6, cr: -6, pr: 0, pz: 0, py: -0.07 }]] },
  stun: { dur: 1.2, loop: true, one: 1, k: [[0, { cp: 26, cl: 8, py: -0.14, hd: 0, ha: -60, he: -62, hx: 0.4, la: 50, le: -62, lx: 0.4, wa: -20, we: -50 }], [0.6, { cl: -8, cr: 10, cp: 30 }], [1.2, { cl: 8, cr: 0, cp: 26 }]] },
  air: { dur: 0.9, loop: true, air: 1, one: 1, k: [[0, { rel: 1, hd: 0, pp: -78, cp: -92, py: -0.1, lfx: 0.06, lfy: 0.12, lfz: 0.24, rfx: -0.06, rfy: 0.05, rfz: 0.05, lfr: 0, rfr: 0, lfp: 30, rfp: 40, ha: -80, he: 30, hx: 0.42, la: 80, le: 40, lx: 0.44, wa: -60, we: 40, wa2: 60, we2: 40 }], [0.45, { cp: -100, lfz: 0.1, rfz: 0.26, he: 50, le: 20 }], [0.9, { cp: -92, lfz: 0.24, rfz: 0.05, he: 30, le: 40 }]] },
  down: { dur: 0.4, air: 1, one: 1, k: [[0, { rel: 1, hd: 0, pp: -86, cp: -80, py: -0.68, lfx: 0.08, lfy: 0.2, lfz: 0.3, rfx: -0.08, rfy: 0.05, rfz: 0.1, lfr: 10, rfr: -10, lfp: 30, rfp: 40, ha: -80, he: 20, hx: 0.42, la: 80, le: 24, lx: 0.44, wa: -80, we: 40, wa2: 80, we2: 40 }], [0.12, { py: -0.8, cp: -90, pp: -90, lfz: 0.02, lfy: 0, rfz: 0, rfy: 0, ha: -88, he: 8, la: 88, le: 10 }, 'out'], [0.2, { py: -0.77 }], [0.4, { py: -0.81 }]] },
  getup: { dur: 0.75, air: 1, one: 1, k: [[0, { rel: 1, hd: 0, pp: -90, cp: -90, py: -0.81, lfx: 0.06, lfy: 0, lfz: 0.02, rfx: -0.06, rfy: 0, rfz: 0, ha: -88, he: 8, hx: 0.42, la: 88, le: 10, lx: 0.44, wa: -80, we: 40 }], [0.3, { pp: -30, cp: 10, py: -0.62, lfz: 0.3, lfy: 0.3, rfz: 0.34, rfy: 0.36, ha: -110, he: -50, la: 110, le: -50 }], [0.75, { pp: 0, cp: 20, py: -0.2, lfy: 0.06, rfy: 0.06, lfz: 0.12, rfz: -0.1, ha: -40, he: -40, la: 40, le: -40, hd: 0.5 }]] },
  die: { dur: 1.1, air: 1, one: 1, k: [[0, { rel: 1, hd: 0, pp: 0, cp: -20, py: -0.08, lfx: 0.04, lfz: 0.1, rfx: -0.04, rfz: -0.1, ha: -80, he: 0, hx: 0.42, la: 70, le: 10, lx: 0.42, wa: -60, we: 20 }], [0.3, { pp: 14, cp: 26, py: -0.42, lfz: -0.2, lfy: 0.34, rfz: -0.24, rfy: 0.36, lfp: 60, rfp: 60, he: -50, le: -50 }], [0.62, { cp: 34, cr: 14 }], [0.95, { pp: -84, cp: -86, py: -0.8, lfz: 0.1, lfy: 0.12, rfz: 0, rfy: 0, lfp: 20, rfp: 20, ha: -86, he: 10, la: 86, le: 14 }, 'in'], [1.1, { py: -0.81, cp: -90, pp: -90 }]] },
  jumpA: { dur: 0.5, air: 1, k: [[0, { py: -0.2, cp: 16 }], [0.12, { py: 0, cp: 2, lfz: 0.16, rfz: -0.16, lfy: 0.1, rfy: 0.05, lfp: 30, rfp: 50 }], [0.5, { py: 0, cp: 8, lfy: 0.32, rfy: 0.22, lfz: 0.16, rfz: -0.2 }]] },
  fall: { dur: 0.6, loop: true, air: 1, k: [[0, { py: 0, cp: 10, lfy: 0.24, rfy: 0.14, lfz: 0.14, rfz: -0.2, lfp: 30, rfp: 40 }], [0.3, { lfy: 0.2, rfy: 0.18 }], [0.6, { lfy: 0.24, rfy: 0.14 }]] },
  land: { dur: 0.32, k: [[0, { py: -0.1 }], [0.07, { py: -0.34, cp: 26, lfz: 0.2, rfz: -0.24 }, 'out'], [0.32, { py: -0.07, cp: 5 }]] },
  charge: { dur: 0.8, loop: true, k: [[0, { py: -0.24, cp: 10, wa: -20, we: 84, ha: -30, he: 0, hx: 0.36, la: 60, le: 20, lx: 0.44, wa2: 20, we2: 84, lfx: 0.24, rfx: -0.24, lfz: 0.12, rfz: -0.12, lfr: 24, rfr: -24 }], [0.4, { py: -0.26 }], [0.8, { py: -0.24 }]] },
  win: { dur: 2.2, k: [[0, {}], [0.4, { spin: 0, wa: -90, we: 10, ha: -80, he: 0, hx: 0.5, cr: -30 }], [0.85, { spin: 360, wa: 40, we: 20, ha: 0, cr: 20 }, 'lin'], [1.2, { wa: -14, we: 84, ha: -28, he: 40, hx: 0.5, cr: -8, cp: -6, py: -0.02, lfz: 0.1, rfz: -0.08, lfx: 0.14, rfx: -0.14, la: 60, le: -50, lx: 0.4, wa2: 30, we2: 10 }, 'out'], [2.2, { we: 80, cp: -7 }]] },
  relax: { dur: 3, loop: true, one: 1, k: [[0, { py: -0.01, cp: 0, cr: 6, pr: -6, lfx: 0.13, lfz: 0.07, lfr: 14, rfx: -0.13, rfz: -0.06, rfr: -28, ha: -72, he: -52, hx: 0.42, wa: -26, we: 72, la: 78, le: -58, lx: 0.46, wa2: 20, we2: -60, hd: 0.9 }], [1.5, { cp: 2, he: -53, le: -59 }], [3, { cp: 0, he: -52, le: -58 }]] },
  ride: { dur: 0.6, loop: true, air: 1, one: 1, k: [[0, { rel: 1, hd: 0, py: 0, cp: 4, lfx: 0.22, lfy: 0.24, lfz: 0.2, rfx: -0.22, rfy: 0.24, rfz: 0.2, lfr: 24, rfr: -24, lfp: 0, rfp: 0, ha: -70, he: -30, hx: 0.42, wa: -20, we: 30, la: 14, le: -40, lx: 0.38, wa2: 0, we2: 10 }], [0.3, { py: 0.03, cp: 8 }], [0.6, { py: 0, cp: 4 }]] },
  cheer: { dur: 1.2, loop: true, one: 1, k: [[0, { ha: -30, he: 40, hx: 0.44, wa: 0, we: 80, py: -0.05, la: 60, le: -30 }], [0.3, { he: 62, hx: 0.52, py: 0.01, cp: -8 }, 'out'], [0.6, { he: 40, hx: 0.44, py: -0.05, cp: 0 }], [0.9, { he: 62, hx: 0.52, py: 0.01, cp: -8 }, 'out'], [1.2, { he: 40, hx: 0.44, py: -0.05, cp: 0 }]] }
};
const seat = { rel: 1, hd: 0, py: 0.01, lfx: 0.22, lfy: 0.24, lfz: 0.2, rfx: -0.22, rfy: 0.24, rfz: 0.2, lfr: 24, rfr: -24, lfp: 0, rfp: 0, la: 14, le: -40, lx: 0.38, pp: 0 };
const mount = side => ({ dur: 0.55, air: 1, one: 1, k: [[0, { ...seat, wa: side * -100, we: 30, ha: side * -80, he: 20, hx: 0.42, cr: side * -30 }], [0.14, { ...seat, wa: side * -130, we: 30, ha: side * -90, he: 24, cr: side * -44 }, 'out'], [0.3, { ...seat, wa: side * 40 - 40, we: -14, ha: side * 10 - 40, he: -20, hx: 0.56, cr: side * 30, cp: 16 }, 'in'], [0.55, { ...seat, wa: -20, we: 30, ha: -70, he: -30, hx: 0.42, cr: 0, cp: 4 }]], hit: [0.14, 0.34], cancel: 0.36, step: 0 });

const ZAUBER = { dur: 1.1, one: 1, k: [[0, { py: -0.06 }], [0.3, { wa: 0, we: 84, ha: -34, he: 30, hx: 0.46, la: 36, le: 30, lx: 0.46, cp: -8, py: -0.02 }, 'out'], [0.62, { he: 36, le: 36, cp: -11 }], [0.78, { wa: 0, we: 30, ha: -8, he: 6, hx: 0.56, la: 8, le: 6, lx: 0.56, cp: 14, pz: 0.12, lfz: 0.32 }, 'out'], [1.1, { ha: -35, he: -28, hx: 0.42, la: 45, le: -25, lx: 0.4, cp: 4, pz: 0, lfz: 0.2 }]] };
const TRAUR = { dur: 3, loop: true, one: 1, k: [[0, { py: -0.02, cp: 14, lfx: 0.11, lfz: 0.04, rfx: -0.11, rfz: -0.02, lfr: 8, rfr: -8, ha: -70, he: -66, hx: 0.44, la: 70, le: -66, lx: 0.44, wa: -10, we: -70, hd: 0.1 }], [1.5, { cp: 17 }], [3, { cp: 14 }]] };
const ZEIG = { dur: 1.6, one: 1, k: [[0, { ha: -70, he: -60, la: 70, le: -60 }], [0.35, { la: 6, le: 10, lx: 0.6, cr: -16, wa: -20, we: -60 }, 'out'], [1.2, {}], [1.6, { la: 70, le: -60, lx: 0.44, cr: 0 }]] };
const cache = {};
/* Alle Clips eines Bewegungssatzes für einen Körper → { idle, run, …, L1 … M } plus Angriffsdaten */
export function moveset(key, name) {
  const id = key + name; if (cache[id]) return cache[id]; const S = MOVES[name](), sol = new Solver(key), two = S.two, dual = S.dual, base = S.base, C = {}, A = {};
  for (const k in body) C[k] = bake(sol, k, body[k], base, two, dual);
  for (const k in S.moves) { const m = S.moves[k]; C[k] = bake(sol, k, m, base, two, dual); const { k: _, ...info } = m; A[k] = info; }
  for (const [n, s] of [['RL', 1], ['RR', -1]]) { const m = mount(s); C[n] = bake(sol, n, m, base, false, dual); A[n] = { dur: m.dur, hit: m.hit, cancel: m.cancel, step: 0 }; }
  const arm = { ...base, ...S.run };
  C.walk = fromSrc(sol, 'walk', 'walk', { loop: 1, arm: { ...base, la: 60, le: -56 }, two, dual }); C.run = fromSrc(sol, 'run', 'jog', { loop: 1, arm, dual, sway: 5 }); C.sprint = fromSrc(sol, 'sprint', 'sprint', { loop: 1, arm, dual, sway: 5 });
  C.roll = fromSrc(sol, 'roll', 'roll', { speed: 2.1, to: 0.86 }); C.stehen = fromSrc(sol, 'stehen', 'idle', { loop: 1 }); C.gehen = fromSrc(sol, 'gehen', 'walk', { loop: 1 }); C.rennen = fromSrc(sol, 'rennen', 'jog', { loop: 1 }); C.schieben = fromSrc(sol, 'schieben', 'push', { loop: 1 }); C.nicken = fromSrc(sol, 'nicken', 'yes', {}); C.tanz = fromSrc(sol, 'tanz', 'dance', { loop: 1 }); C.ducken = fromSrc(sol, 'ducken', 'crouch', { loop: 1 });
  C.zauber = bake(sol, 'zauber', ZAUBER, base, false, dual); C.jubel = C.win; C.traurig = bake(sol, 'traurig', TRAUR, base, false, dual); C.zeigen = bake(sol, 'zeigen', ZEIG, base, false, dual);
  return (cache[id] = { C, A, range: S.range, two, dual });
}
/* Kleiner Satz für Truppen */
export function troopset(weapon) {
  const id = 't' + weapon; if (cache[id]) return cache[id]; const sol = new Solver('m'), two = weapon === 's_spear', C = {}, base = weapon === 's_spear' ? { wa: 14, we: 8, ha: -75, he: -34, hx: 0.36 } : weapon === 's_bow' ? { wa: 80, we: 80, ha: -60, he: -44, hx: 0.42, la: 50, le: -40 } : { wa: 10, we: 40, ha: -36, he: -24, hx: 0.42, la: 30, le: -10, lx: 0.4 };
  const slow = { w: 0.42, r: 0.36 }; for (const k of ['idle', 'guard', 'hit1', 'hit2', 'air', 'down', 'getup', 'die', 'cheer', 'stun']) C[k] = bake(sol, k, body[k], base, two, false);
  C.atk1 = bake(sol, 'atk1', two ? th(0, 0, { w: 0.42 }) : sl(-105, 30, 70, -14, slow), base, two); C.atk2 = bake(sol, 'atk2', two ? sl(-95, 4, 70, 0, slow) : slam({ w: 0.46 }), base, two);
  if (weapon === 's_bow') C.atk1 = C.atk2 = bake(sol, 'bow', { dur: 1.3, one: 1, k: [[0, {}], [0.35, { cr: -70, pr: -40, ha: 10, he: 4, hx: 0.2, wa: 90, we: 88, la: -10, le: 4, lx: 0.3 }], [0.8, { ha: -78, he: 6, hx: 0.36, la: 4, le: 8, lx: 0.56 }, 'out'], [0.86, { ha: -96, hx: 0.42 }, 'out'], [1.3, { cr: 0, pr: 0, ha: -60, he: -44, la: 50, le: -40, lx: 0.4 }]] }, base, false);
  const arm = two ? { ha: -125, he: -46, hx: 0.42, wa: -10, we: 30 } : { ...base, ha: -110, he: -40, wa: -40, we: 50 };
  C.walk = fromSrc(sol, 'walk', 'walk', { loop: 1, arm: { ...arm, la: 80, le: -56 } }); C.run = fromSrc(sol, 'run', 'jog', { loop: 1, arm, sway: 4 });
  return (cache[id] = { C });
}

/* ---------- Abspielen am Skelett: weiches Überblenden */
const qa = new Q4(), qb = new Q4();
export class Player {
  constructor(bones) { this.b = bones; this.cur = null; this.t = 0; this.sp = 1; this.pq = new Float32Array(NB * 4); this.pp = new V3(); this.bl = 0; this.bd = 0.1; this.done = false; }
  play(clip, o = {}) { if (!clip || (this.cur === clip && !o.restart)) { this.sp = o.speed ?? this.sp; return; } if (this.cur) { for (let i = 0; i < NB; i++) this.b[i].quaternion.toArray(this.pq, i * 4); this.pp.copy(this.b[1].position); this.bl = this.bd = o.fade ?? 0.09; } this.cur = clip; this.t = o.at || 0; this.sp = o.speed ?? 1; this.done = false; }
  update(dt) {
    const c = this.cur; if (!c) return; this.t += dt * this.sp; if (this.t >= c.dur) { if (c.loop) this.t %= c.dur; else { this.t = c.dur; this.done = true; } }
    const f = Math.min(c.n - 1.0001, Math.max(0, this.t / c.dur * (c.n - 1))), i0 = f | 0, u = f - i0, o0 = i0 * NB * 4, o1 = o0 + NB * 4; this.bl = Math.max(0, this.bl - dt); const w = this.bl > 0 ? this.bl / this.bd : 0, k = w * w * (3 - 2 * w);
    for (let i = 0; i < NB; i++) { const j = i * 4, q = this.b[i].quaternion; qa.set(c.q[o0 + j] + (c.q[o1 + j] - c.q[o0 + j]) * u, c.q[o0 + j + 1] + (c.q[o1 + j + 1] - c.q[o0 + j + 1]) * u, c.q[o0 + j + 2] + (c.q[o1 + j + 2] - c.q[o0 + j + 2]) * u, c.q[o0 + j + 3] + (c.q[o1 + j + 3] - c.q[o0 + j + 3]) * u).normalize(); if (k > 0) { qb.fromArray(this.pq, j); qa.slerp(qb, k); } q.copy(qa); }
    const p = this.b[1].position, a = i0 * 3; p.set(c.p[a] + (c.p[a + 3] - c.p[a]) * u, c.p[a + 1] + (c.p[a + 4] - c.p[a + 1]) * u, c.p[a + 2] + (c.p[a + 5] - c.p[a + 2]) * u); if (k > 0) p.lerp(this.pp, k);
  }
}
export function makeBones(key) { const I = bodies[key]; const bs = BONES.map((n, i) => { const b = new T.Bone(); b.name = n; b.position.copy(I.local[i].p); b.quaternion.copy(I.local[i].q); return b; }); bs.forEach((b, i) => { if (i) bs[PARENT[i]].add(b); }); return bs; }

/* ---------- Animationstextur für die Truppen */
export function crowdTexture(C) {
  const I = bodies.m, names = Object.keys(C), clips = {}; let h = 0; for (const n of names) { clips[n] = { at: h, n: C[n].n, dur: C[n].dur, loop: C[n].loop }; h += C[n].n + 1; }
  const w = NB * 3, data = new Uint16Array(w * h * 4), hf = T.DataUtils.toHalfFloat, W = BONES.map(() => new T.Matrix4()), L = new T.Matrix4(), q = new Q4(), p = new V3(), one = new V3(1, 1, 1);
  for (const n of names) { const c = C[n], at = clips[n].at; for (let f = 0; f <= c.n; f++) { const g = Math.min(f, c.n - 1), o = g * NB * 4; for (let i = 0; i < NB; i++) { q.fromArray(c.q, o + i * 4); if (i === 1) p.fromArray(c.p, g * 3); else p.copy(I.local[i].p); L.compose(p, q, one); if (i) W[i].multiplyMatrices(W[PARENT[i]], L); else W[i].copy(L); L.multiplyMatrices(W[i], I.inv[i]); const e = L.elements, k = ((at + f) * w + i * 3) * 4; for (let r = 0; r < 3; r++) for (let s = 0; s < 4; s++) data[k + r * 4 + s] = hf(e[s * 4 + r]); } } }
  const tex = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true; return { tex, w, h, clips };
}
