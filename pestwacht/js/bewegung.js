/* Pestwacht · Bewegungen: eigene Animationen über Ziele für Hände und Füße (Zwei-Knochen-Rechnung), für jeden Körper passend.
 * PW.Bew.pose(rig, clip, t, opt) stellt das Skelett; t in Sekunden. Knochen haben in Ruhe keine Drehung, +z ist vorn, +x ist links. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {}, B = PW.Bew = {}; let T, v, q, m;
  const rad = Math.PI / 180, S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function init() { T = root.THREE; v = Array.from({ length: 16 }, () => new T.Vector3()); q = Array.from({ length: 8 }, () => new T.Quaternion()); m = new T.Matrix4(); }

  /* Skelett vorbereiten: Ruhepunkte, Längen, Griffe */
  B.rig = function (scene, extra) {
    if (!T) init(); const b = {}; scene.traverse(o => { if (o.isBone || (o.name && !o.isMesh)) b[o.name.replace('.', '')] = o; });
    const w = {}; const wp = n => { let o = b[n], p = new T.Vector3(); while (o && o !== scene) { p.add(o.position); o = o.parent; } return p; };
    Object.keys(b).forEach(n => { w[n] = wp(n); }); const r = { b, w, rest: {}, s: 1, hip: w.hips.clone(), base: b.hips.position.clone() };
    ['L', 'R'].forEach(s => {
      ['upleg', 'loleg', 'uparm', 'loarm'].forEach(k => { const c = { upleg: 'loleg', loleg: 'foot', uparm: 'loarm', loarm: 'hand' }[k]; r.rest[k + s] = w[c + s].clone().sub(w[k + s]); });
      r['bein' + s] = [r.rest['upleg' + s].length(), r.rest['loleg' + s].length()]; r['arm' + s] = [r.rest['uparm' + s].length(), r.rest['loarm' + s].length()];
      const g = extra && extra['griff' + s]; r['griff' + s] = g ? { d: new T.Vector3().fromArray(g.d), y: new T.Vector3().fromArray(g.y) } : { d: w['fa' + s].clone().sub(w['hand' + s]).normalize(), y: new T.Vector3(0, 0, 1) };
      const e = r.rest['uparm' + s], f = r.rest['loarm' + s]; r['nA' + s] = new T.Vector3().crossVectors(e, f).normalize(); r['nB' + s] = new T.Vector3(1, 0, 0);
    });
    r.sohle = w.footL.y - (extra && extra.boden != null ? extra.boden : 0); r.s = (w.hips.y - (extra && extra.boden || 0)) / 0.98; r.boden = extra && extra.boden || 0; r.wq = {}; r.wpos = {}; return r;
  };
  const basis = (d, n, out) => { v[12].copy(d).normalize(); v[13].copy(n).addScaledVector(v[12], -n.dot(v[12])).normalize(); v[14].crossVectors(v[12], v[13]); m.makeBasis(v[12], v[13], v[14]); return out.setFromRotationMatrix(m); };
  function setW(r, n, Q, par) { const o = r.b[n], p = r.wq[par]; o.quaternion.copy(p).invert().multiply(Q); r.wq[n] = (r.wq[n] || new T.Quaternion()).copy(Q); }
  function pos(r, n, par, out) { return out.copy(r.w[n]).sub(r.w[par]).applyQuaternion(r.wq[par]).add(r.wpos[par]); }
  /* A fester Anfang, Z Ziel, pole Richtung des Gelenks */
  function ik(r, up, lo, end, parQ, A, Z, pole, L, n0, flip) {
    const d = v[4].copy(Z).sub(A); let l = d.length(); const mx = (L[0] + L[1]) * .998, mn = Math.abs(L[0] - L[1]) * 1.05 + .02; if (l > mx) { d.multiplyScalar(mx / l); l = mx; } else if (l < mn) { d.multiplyScalar(mn / Math.max(l, 1e-5)); l = mn; }
    const a = (L[0] * L[0] - L[1] * L[1] + l * l) / (2 * l), h = Math.sqrt(Math.max(0, L[0] * L[0] - a * a)), u = v[5].copy(d).normalize(), p = v[6].copy(pole).addScaledVector(u, -pole.dot(u)).normalize();
    const K = v[7].copy(A).addScaledVector(u, a).addScaledVector(p, h), d1 = v[8].copy(K).sub(A), d2 = v[9].copy(A).add(d).sub(K), n = v[10].crossVectors(p, u); if (flip) n.negate();
    basis(r.rest[up], n0, q[4]).invert(); basis(d1, n, q[5]).multiply(q[4]); setW(r, up, q[5], parQ); r.wpos[lo] = (r.wpos[lo] || new T.Vector3()).copy(K);
    basis(r.rest[lo], n0, q[4]).invert(); basis(d2, n, q[5]).multiply(q[4]); setW(r, lo, q[5], up); r.wpos[end] = (r.wpos[end] || new T.Vector3()).copy(A).add(d);
  }
  const eu = (x, y, z, o) => o.setFromEuler(new T.Euler((x || 0) * rad, (y || 0) * rad, (z || 0) * rad, 'YXZ'));

  /* Haltung anwenden. p: hip[x,y,z,rx,ry,rz] sp ch hd [rx,ry,rz]; fL fR [x,y,z,nicken,drehen]; hL hR [x,y,z] ab Hüfte; wL wR Griffrichtung; eL eR Ellbogenrichtung */
  B.apply = function (r, p) {
    const s = r.s, h = p.hip || [0, 0, 0, 0, 0, 0]; r.wq.hips = eu(h[3], h[4], h[5], r.wq.hips || new T.Quaternion()); r.b.hips.quaternion.copy(r.wq.hips);
    r.wpos.hips = (r.wpos.hips || new T.Vector3()).set(r.hip.x + h[0] * s, r.hip.y + h[1] * s, r.hip.z + h[2] * s); r.b.hips.position.copy(r.base).add(v[0].set(h[0] * s, h[1] * s, h[2] * s));
    const kette = (n, par, a) => { const Q = eu(a[0], a[1], a[2], q[6]); r.b[n].quaternion.copy(Q); r.wq[n] = (r.wq[n] || new T.Quaternion()).copy(r.wq[par]).multiply(Q); r.wpos[n] = pos(r, n, par, r.wpos[n] || new T.Vector3()); };
    kette('spine', 'hips', p.sp || [0, 0, 0]); kette('chest', 'spine', p.ch || [0, 0, 0]); kette('neck', 'chest', p.nk || [0, 0, 0]); kette('head', 'neck', p.hd || [0, 0, 0]);
    for (const [S_, sd] of [['L', 1], ['R', -1]]) {
      const f = p['f' + S_] || [.11 * sd, 0, 0, 0, 8 * sd], A = pos(r, 'upleg' + S_, 'hips', v[1]); const liegt = p.liegt;
      const Z = v[2].set(f[0] * s, r.boden + r.sohle + f[1] * s, f[2] * s + r.hip.z); if (liegt) Z.set(f[0] * s, f[1] * s, f[2] * s).applyQuaternion(r.wq.hips).add(r.wpos.hips);
      const pole = v[3].set(S((f[4] || 0) * rad) + .12 * sd, 0, 1); if (liegt) pole.set(.1 * sd, 0, 1).applyQuaternion(r.wq.hips);
      ik(r, 'upleg' + S_, 'loleg' + S_, 'foot' + S_, 'hips', A, Z, pole, r['bein' + S_], r['nB' + S_], false);
      const Q = eu(f[3], f[4], 0, q[6]); if (liegt) Q.premultiply(r.wq.hips); setW(r, 'foot' + S_, Q, 'loleg' + S_); r.b['toe' + S_].quaternion.copy(eu(Math.min(0, -(f[5] || 0)), 0, 0, q[7]));
      const cl = p['c' + S_] || [0, 0, 0]; kette('clav' + S_, 'chest', cl); const AA = pos(r, 'uparm' + S_, 'clav' + S_, v[1]), hh = p['h' + S_] || [.24 * sd, -.12, .10];
      const Zh = v[2].set(hh[0] * s, hh[1] * s, hh[2] * s); if (p.brust !== false) Zh.applyQuaternion(r.wq.spine).add(r.wpos.hips); else Zh.applyQuaternion(r.wq.hips).add(r.wpos.hips);
      const e = p['e' + S_] || [.55 * sd, -.5, -.7]; v[3].set(e[0], e[1], e[2]).applyQuaternion(r.wq.chest); ik(r, 'uparm' + S_, 'loarm' + S_, 'hand' + S_, 'clav' + S_, AA, Zh, v[3], r['arm' + S_], r['nA' + S_], true);
      const g = r['griff' + S_], w = p['w' + S_], fo = v[11].copy(r.rest['loarm' + S_]).applyQuaternion(r.wq['loarm' + S_]).normalize();
      if (w) { const y = v[15].set(w[0], w[1], w[2]).normalize().applyQuaternion(r.wq[p.waffeWelt ? 'hips' : 'chest']); const dd = p['d' + S_]; if (dd) fo.set(dd[0], dd[1], dd[2]).applyQuaternion(r.wq.chest); basis(g.y, g.d, q[4]).invert(); basis(y, fo, q[5]).multiply(q[4]); setW(r, 'hand' + S_, q[5], 'loarm' + S_); } else r.b['hand' + S_].quaternion.identity();
    }
    const c0 = p.cape || [0, 0], kipp = p.liegt ? 0 : (h[3] || 0) + ((p.sp || [0])[0] || 0) + ((p.ch || [0])[0] || 0), cp = [Math.min(46, c0[0]) - Math.max(-6, kipp * .85), c0[1] * .8, c0[2]]; if (r.b.cape1) { r.b.cape1.quaternion.copy(eu(cp[0], 0, cp[2] || 0, q[6])); r.b.cape2.quaternion.copy(eu(cp[1], 0, (cp[2] || 0) * .6, q[6])); }
  };

  // ---------- Schlüsselbilder ----------
  const lerpA = (a, b, k) => a.map((x, i) => x + ((b[i] || 0) - x) * k);
  function keys(list, u, loop) {
    let i = 0; while (i < list.length - 1 && list[i + 1][0] <= u) i++; const a = list[i], b = list[i + 1] || (loop ? list[0] : a), t1 = b === list[0] ? 1 : b[0], k = b === a ? 0 : sm(0, 1, (u - a[0]) / Math.max(1e-4, t1 - a[0])), o = {};
    const P = a[1], R = b[1]; for (const n of new Set([...Object.keys(P), ...Object.keys(R)])) { const x = P[n], y = R[n]; if (Array.isArray(x) && Array.isArray(y)) o[n] = lerpA(x, y, k); else if (Array.isArray(x) || Array.isArray(y)) o[n] = x || y; else o[n] = k < .5 ? x : y; }
    return o;
  }
  /* Gang: phase 0..1, len Schrittlänge, lift Fußhöhe */
  function gang(u, o) {
    const L = o.len, f = (ph, sd) => { ph = ((ph % 1) + 1) % 1; const st = o.stand; let z, y, n, toe = 0; if (ph < st) { const k = ph / st; z = L * (.5 - k); y = 0; n = -18 * (1 - sm(0, .16, k)) * o.roll + 0; const ab = sm(.68, 1, k); n += 42 * ab * o.roll; y = .085 * ab * o.roll; toe = 34 * ab * o.roll; } else { const k = (ph - st) / (1 - st); z = L * (-.5 + sm(0, 1, k)); y = o.lift * S(Math.PI * Math.pow(k, .8)) + .085 * (1 - sm(0, .35, k)) * o.roll; n = 42 * (1 - sm(0, .45, k)) * o.roll - 18 * sm(.6, 1, k) * o.roll; } return [sd * o.breit, y, z + o.vor, n, 6 * sd, toe]; };
    const a = u * TAU; return { hip: [S(a) * .018 * -1, -o.sink + C(a * 2 + .6) * o.wipp, 0, o.neig, S(a + 1.2) * o.dreh * -1, C(a) * 2.2], sp: [o.neig * .4, S(a + 1.2) * o.dreh * .8, -C(a) * 1.4], ch: [o.neig * .3 - 2, S(a + 1.2) * o.dreh * 1.1, 0], nk: [-o.neig * .8, -S(a + 1.2) * o.dreh * .5, 0], hd: [-o.neig * .6, -S(a + 1.2) * o.dreh * .5, 0], fL: f(u, 1), fR: f(u + .5, -1), cape: [o.cape + C(a * 2) * 2.5, o.cape * .5 + S(a * 2) * 4, S(a) * 2] };
  }
  const GEHEN = { len: .74, stand: .62, lift: .07, roll: 1, breit: .095, vor: .02, sink: .035, wipp: .018, neig: 3, dreh: 6, cape: 9 }, LAUFEN = { len: 1.02, stand: .38, lift: .22, roll: 1, breit: .08, vor: -.06, sink: .07, wipp: .045, neig: 12, dreh: 10, cape: 32 };
  const arme = (p, u, a, lift) => { const x = S(u * TAU + 1.9); p.hL = [.27, -.10 + lift * .5 + lift * x * .4, .05 + a * x]; p.hR = [-.27, -.10 + lift * .5 - lift * x * .4, .05 - a * x]; return p; };
  const atm = t => S(t * 1.7);

  const CL = B.CLIPS = {
    steh: { d: 3.7, f: (u, t) => { const a = S(u * TAU), b = S(u * TAU + 1); return { hip: [.015 * a, -.012 - .004 * b, 0, 0, 3, 1.2 * a], sp: [1 + b * .7, 2, -a], ch: [-1 - b * 1.4, 3 + a, 0], hd: [2 + b, 6 * S(u * TAU + 2), 0], fL: [.13, 0, .04, 0, 14], fR: [-.12, 0, -.03, 0, -10], hL: [.27, -.10, .06 + .01 * a], hR: [-.27, -.10, .07 - .01 * a], cape: [1 + a, 1 + b * 1.5, 0] }; } },
    wacht: { d: 3.2, f: u => { const a = S(u * TAU), b = S(u * TAU + 1.1); return { hip: [0, -.055 - .008 * b, 0, 2, -24, 0], sp: [4 + b, 6, 0], ch: [2 - b * 1.5, 6, 0], nk: [0, 6, 0], hd: [-2, 8 + a * 2, 0], fL: [.17, 0, .19, 0, 12], fR: [-.19, 0, -.20, 0, -48], hR: [-.27, .13 + .012 * b, .27], wR: [.34, .80, .46], hL: [.24, .16 + .01 * b, .28], wL: [0, 1, .1], cape: [5 + a * 2, 4 + b * 3, 0] }; } },
    gehen: { d: 1.06, v: 1.4, f: u => arme(gang(u, GEHEN), u, .19, .02) }, laufen: { d: .66, v: 4.0, f: u => { const p = arme(gang(u, LAUFEN), u, .26, .34); p.eL = [.4, -.3, -1]; p.eR = [-.4, -.3, -1]; return p; } },
    gehenW: { d: 1.06, v: 1.4, f: u => { const p = arme(gang(u, GEHEN), u, .13, .04); p.wR = [.12, .42, .9]; p.hR = [-.30, -.03 + .02 * S(u * TAU * 2), .10 - .05 * S(u * TAU + 1.9)]; return p; } }, laufenW: { d: .66, v: 4.0, f: u => { const p = arme(gang(u, LAUFEN), u, .2, .3); p.wR = [-.25, .75, -.35]; p.hR = [-.33, .12 + .03 * S(u * TAU * 2), .16]; p.eL = [.4, -.3, -1]; return p; } },
    tragen: { d: 1.12, v: 1.25, f: u => { const p = gang(u, Object.assign({}, GEHEN, { neig: -3, len: .66 })); p.hL = [.19, .16 + .01 * S(u * TAU * 2), .34]; p.hR = [-.19, .16 + .01 * S(u * TAU * 2), .34]; p.wL = [-1, .1, .15]; p.wR = [1, .1, .15]; p.eL = [.8, -.6, -.2]; p.eR = [-.8, -.6, -.2]; return p; } },
    schleppen: { d: 1.5, v: .7, f: u => { const p = gang(u, Object.assign({}, GEHEN, { neig: 13, len: .45, roll: .5, lift: .035, sink: .07 })); p.hL = [.10, .17, .22]; p.hR = [-.2, -.02 + .02 * S(u * TAU), .2]; p.hd = [14 + 4 * S(u * TAU), 0, 5 * S(u * TAU)]; return p; } },
    hieb: { d: .92, hit: .46, k: [[0, { hip: [0, -.06, 0, 2, -30, 0], sp: [4, 0, 0], ch: [0, 4, 0], hd: [0, 24, 0], fL: [.16, 0, .22, 0, 8], fR: [-.2, 0, -.2, 0, -45], hR: [-.28, .15, .26], wR: [.3, .8, .4], hL: [.24, .1, .24], cape: [4, 4, 0] }], [.30, { hip: [-.03, -.05, -.05, -4, -52, 0], sp: [-6, -16, 4], ch: [-8, -18, 4], hd: [0, 62, 0], fL: [.15, .02, .24, -6, 8], fR: [-.2, 0, -.22, 0, -52], hR: [-.36, .62, -.06], wR: [-.35, .55, -.75], hL: [.3, .26, .3], eR: [-1, .3, -.3], cape: [2, 2, 0] }], [.50, { hip: [.05, -.15, .14, 12, 22, 0], sp: [14, 18, -4], ch: [12, 22, -4], hd: [-18, -42, 0], fL: [.17, 0, .46, 0, 6], fR: [-.2, .04, -.28, 26, -40, 20], hR: [.10, .05, .52], wR: [.55, -.35, .75], hL: [.38, .02, -.12], eR: [-.6, -.3, -.2], cape: [26, 14, 0] }], [.66, { hip: [.05, -.16, .14, 14, 32, 0], sp: [15, 22, -4], ch: [12, 26, -4], hd: [-18, -52, 0], fL: [.17, 0, .46, 0, 6], fR: [-.2, .05, -.28, 30, -36, 22], hR: [.32, -.12, .36], wR: [.85, -.45, -.1], hL: [.4, -.02, -.16], cape: [16, 12, 0] }], [1, { hip: [0, -.06, 0, 2, -30, 0], sp: [4, 0, 0], ch: [0, 4, 0], hd: [0, 24, 0], fL: [.16, 0, .22, 0, 8], fR: [-.2, 0, -.2, 0, -45], hR: [-.28, .15, .26], wR: [.3, .8, .4], hL: [.24, .1, .24], cape: [6, 4, 0] }]] },
    stoss: { d: .85, hit: .42, k: [[0, { hip: [0, -.07, 0, 2, -40, 0], hd: [0, 38, 0], fL: [.14, 0, .24, 0, 8], fR: [-.2, 0, -.22, 0, -50], hR: [-.24, .1, -.06], wR: [.3, .15, .95], hL: [.10, .12, .36], wL: [.3, .15, .95] }], [.28, { hip: [-.02, -.09, -.08, -2, -50, 0], hd: [0, 48, 0], fL: [.14, 0, .24, 0, 8], fR: [-.2, 0, -.24, 0, -52], hR: [-.28, .12, -.22], wR: [.35, .12, .93], hL: [.06, .14, .26], wL: [.3, .15, .95] }], [.46, { hip: [.03, -.17, .2, 10, -8, 0], sp: [8, 6, 0], hd: [-12, 6, 0], fL: [.15, 0, .55, 0, 5], fR: [-.2, .04, -.28, 26, -45, 20], hR: [-.12, .14, .34], wR: [.1, .06, 1], hL: [.10, .2, .58], wL: [.1, .06, 1], cape: [24, 10, 0] }], [1, { hip: [0, -.07, 0, 2, -40, 0], hd: [0, 38, 0], fL: [.14, 0, .24, 0, 8], fR: [-.2, 0, -.22, 0, -50], hR: [-.24, .1, -.06], wR: [.3, .15, .95], hL: [.10, .12, .36], wL: [.3, .15, .95] }]] },
    schuss: { d: 1.3, hit: .5, k: [[0, { hip: [0, -.04, 0, 0, -62, 0], ch: [0, -8, 0], hd: [0, 60, 0], fL: [.12, 0, .2, 0, 0], fR: [-.16, 0, -.16, 0, -70], hL: [.34, .34, .3], wL: [0, 1, 0], hR: [.0, .3, .28], wR: [0, .9, .2] }], [.42, { hip: [0, -.05, 0, 0, -72, 0], ch: [0, -10, 0], hd: [0, 74, 0], fL: [.12, 0, .22, 0, 0], fR: [-.16, 0, -.18, 0, -78], hL: [.62, .5, .06], wL: [0, 1, 0], hR: [-.12, .5, .1], wR: [0, 1, 0], eR: [-1, .3, -.2] }], [.54, { hip: [0, -.05, 0, 0, -72, 0], ch: [0, -14, 0], hd: [0, 76, 0], fL: [.12, 0, .22, 0, 0], fR: [-.16, 0, -.18, 0, -78], hL: [.62, .5, .06], wL: [0, 1, .15], hR: [-.34, .48, -.02], wR: [0, 1, 0], eR: [-1, .3, -.2] }], [1, { hip: [0, -.04, 0, 0, -62, 0], ch: [0, -8, 0], hd: [0, 60, 0], fL: [.12, 0, .2, 0, 0], fR: [-.16, 0, -.16, 0, -70], hL: [.34, .34, .3], wL: [0, 1, 0], hR: [.0, .3, .28], wR: [0, .9, .2] }]] },
    zauber: { d: 1.4, hit: .5, k: [[0, { hip: [0, -.03, 0, 0, -8, 0], fL: [.14, 0, .1, 0, 10], fR: [-.15, 0, -.08, 0, -20], hR: [-.28, .14, .26], wR: [.05, 1, .1], hL: [.24, .05, .22] }], [.4, { hip: [0, 0, -.03, -8, -14, 0], sp: [-6, 0, 0], ch: [-10, 0, 0], hd: [-14, 6, 0], fL: [.14, 0, .12, 0, 10], fR: [-.15, 0, -.12, 0, -20], hR: [-.3, .66, .12], wR: [.05, 1, -.1], hL: [.34, .62, .1], eR: [-1, -.2, -.3], eL: [1, -.2, -.3], cape: [14, 10, 0] }], [.56, { hip: [0, -.12, .08, 10, 6, 0], sp: [10, 0, 0], ch: [8, 0, 0], hd: [-10, 0, 0], fL: [.15, 0, .3, 0, 8], fR: [-.16, .03, -.18, 20, -25, 14], hR: [-.2, .24, .48], wR: [.05, .8, .6], hL: [.2, .3, .56], cape: [24, 12, 0] }], [1, { hip: [0, -.03, 0, 0, -8, 0], fL: [.14, 0, .1, 0, 10], fR: [-.15, 0, -.08, 0, -20], hR: [-.28, .14, .26], wR: [.05, 1, .1], hL: [.24, .05, .22] }]] },
    haemmern: { d: 1.05, hit: .5, k: [[0, { hip: [0, -.05, 0, 14, -10, 0], sp: [8, 0, 0], hd: [6, 6, 0], fL: [.16, 0, .16, 0, 8], fR: [-.17, 0, -.1, 0, -25], hR: [-.2, .1, .42], wR: [.1, .3, .95], hL: [.16, .02, .42] }], [.34, { hip: [0, -.03, 0, 2, -22, 0], sp: [-4, -8, 0], ch: [-4, -10, 0], hd: [10, 24, 0], fL: [.16, 0, .16, 0, 8], fR: [-.17, 0, -.1, 0, -25], hR: [-.34, .56, .08], wR: [-.1, .8, -.5], hL: [.16, .06, .4], eR: [-1, 0, -.3] }], [.5, { hip: [0, -.07, 0, 18, 0, 0], sp: [12, 4, 0], hd: [8, 0, 0], fL: [.16, 0, .16, 0, 8], fR: [-.17, 0, -.1, 0, -25], hR: [-.14, .02, .5], wR: [.1, .05, 1], hL: [.16, 0, .42] }], [1, { hip: [0, -.05, 0, 14, -10, 0], sp: [8, 0, 0], hd: [6, 6, 0], fL: [.16, 0, .16, 0, 8], fR: [-.17, 0, -.1, 0, -25], hR: [-.2, .1, .42], wR: [.1, .3, .95], hL: [.16, .02, .42] }]] },
    pflegen: { d: 2.6, f: u => { const a = S(u * TAU), b = C(u * TAU); return { hip: [0, -.20, -.1, 34, 0, 0], sp: [12, a * 3, 0], ch: [8, 0, 0], hd: [6, 5 * a, 0], fL: [.16, 0, .2, 0, 8], fR: [-.17, .03, -.22, 20, -14, 14], hL: [.12 + .03 * a, .08, .52], hR: [-.12 + .05 * b, .06 + .03 * a, .54], cape: [20, 8, 0] }; } },
    beugen: { d: .9, k: [[0, { hip: [0, 0, 0, 0, 0, 0], hL: [.26, -.1, .06], hR: [-.26, -.1, .06] }], [.45, { hip: [0, -.42, -.12, 44, 0, 0], sp: [14, 0, 0], hd: [-10, 0, 0], fL: [.16, 0, .16, 0, 12], fR: [-.17, .05, -.16, 30, -12, 22], hL: [.1, -.06, .58], hR: [-.12, -.08, .58] }], [1, { hip: [0, 0, 0, 0, 0, 0], hL: [.26, -.1, .06], hR: [-.26, -.1, .06] }]] },
    treffer: { d: .5, k: [[0, { hip: [0, -.04, 0, 0, -20, 0], hR: [-.27, .1, .26], wR: [.3, .8, .4], hL: [.26, .1, .24] }], [.3, { hip: [0, -.09, -.12, -10, -34, 4], sp: [-6, 0, 6], ch: [14, -10, 0], hd: [16, 0, 8], fL: [.15, 0, .16, 0, 8], fR: [-.18, 0, -.3, 0, -40], hR: [-.36, .1, .1], wR: [-.3, .7, .3], hL: [.3, .2, .26] }], [1, { hip: [0, -.04, 0, 0, -20, 0], hR: [-.27, .1, .26], wR: [.3, .8, .4], hL: [.26, .1, .24] }]] },
    fallen: { d: 1.3, once: true, k: [[0, { hip: [0, -.04, 0, 0, 0, 0], fL: [.13, 0, .1, 0, 8], fR: [-.14, 0, -.08, 0, -12], hR: [-.27, 0, .2], hL: [.27, 0, .2] }], [.35, { hip: [0, -.46, -.06, -8, 12, 6], sp: [16, 0, 6], ch: [12, 0, 0], hd: [24, 0, 8], fL: [.16, 0, .14, 0, 10], fR: [-.16, .08, -.34, 60, -10, 20], hR: [-.3, -.16, .2], hL: [.1, .12, .26] }], [.75, { hip: [.05, -.80, .1, 78, 16, 8], sp: [6, 0, 0], ch: [4, 0, 0], hd: [-10, 40, 0], fL: [.16, .05, -.72, 78, 20], fR: [-.16, .05, -.76, 80, -20], hR: [-.42, .4, .06], hL: [.4, .5, .04], cape: [-4, -2, 0] }], [1, { hip: [.05, -.83, .1, 84, 16, 4], sp: [2, 0, 0], ch: [2, 0, 0], hd: [-6, 50, 0], fL: [.18, .05, -.76, 80, 24], fR: [-.18, .05, -.8, 82, -24], hR: [-.46, .4, .04], hL: [.44, .5, .04], cape: [-4, -2, 0] }]] },
    husten: { d: 2.4, f: u => { const k = Math.max(0, S(u * TAU * 3)) * sm(0, .1, u) * (1 - sm(.45, .6, u)), a = S(u * TAU); return { hip: [0, -.05 - .02 * k, 0, 8 + 6 * k, 0, 2 * a], sp: [10 + 8 * k, 0, 0], ch: [8 + 8 * k, 0, 0], hd: [12 + 10 * k, 6 * a, 0], fL: [.12, 0, .05, 0, 10], fR: [-.12, 0, -.05, 0, -12], hR: [-.02, .42, .24], wR: [.4, .8, .2], hL: [.10, .1, .22] }; } },
    reden: { d: 3, f: u => { const a = S(u * TAU), b = S(u * TAU * 2 + .5); return { hip: [.01 * a, -.01, 0, 0, 4 * a, 0], ch: [0, 5 * a, 0], hd: [3 * b, 5 * a, 3 * a], fL: [.13, 0, .06, 0, 14], fR: [-.12, 0, -.04, 0, -12], hR: [-.24 + .05 * a, .16 + .08 * b, .32], hL: [.26, .0 + .07 * Math.max(0, a), .18] }; } },
    liegen: { d: 4, f: u => { const b = S(u * TAU); return { liegt: true, hip: [0, -.86, 0, -90, 0, 0], sp: [0, 0, 0], ch: [-1.5 - b * 1.5, 0, 0], hd: [6, 14 + 4 * b, 0], fL: [.12, -.86, .02, 0, 8], fR: [-.12, -.80, .10, 0, -8], hL: [.12, .12, .15], hR: [-.3, -.08, .06], cape: [0, 0, 0] }; } },
    sitzen: { d: 4, f: u => { const b = S(u * TAU); return { hip: [0, -.46, -.12, -4, 0, 0], sp: [6 + b, 0, 0], ch: [4 + b, 0, 0], hd: [8, 5 * b, 0], fL: [.16, 0, .32, 0, 8], fR: [-.15, 0, .28, 0, -8], hL: [.16, .02, .28], hR: [-.16, .02, .28] }; } }
  };
  CL.stab = CL.zauber;
  B.dauer = c => (CL[c] || CL.steh).d;
  B.sample = function (clip, t) { const c = CL[clip] || CL.steh; let u = t / c.d; u = c.once ? Math.min(.9999, u) : ((u % 1) + 1) % 1; return c.f ? c.f(u, t) : keys(c.k, u, false); };
  B.mix = function (a, b, k) { return keys([[0, a], [1, b]], k); };
  B.pose = function (rig, clip, t) { B.apply(rig, B.sample(clip, t)); };
})(typeof window !== 'undefined' ? window : globalThis);
