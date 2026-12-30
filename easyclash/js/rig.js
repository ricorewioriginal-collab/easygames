/* EASYCLASH – gemeinsames Kampf-Skelett: Jede Figur (Rocketbox, Quaternius, VRoid, Mixamo, KayKit, eigene Bauteile) wird auf dieselben
 * 20 Gelenke abgebildet. Eine Haltung (Pose) ist eine Zahlenreihe aus Hüfte, Brust, Kopf, Hand- und Fußzielen; Arme und Beine löst
 * eine Zwei-Knochen-IK in den echten Längen der Figur. So passen alle Schläge, Tritte, Würfe und Verwandlungen auf jede Figur. */
import * as T from 'three';
const V = T.Vector3, Q = T.Quaternion, M4 = T.Matrix4;
export const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR', 'toeL', 'toeR'];
const S = (l, r) => ({ l, r });
/* Knochennamen je Skelett-Art (nach dem Bereinigen durch den GLTFLoader) */
const KITS = [
  { t: /^Bip01_Pelvis/, hips: 'Bip01_Pelvis', spine: 'Bip01_Spine', chest: 'Bip01_Spine2', neck: 'Bip01_Neck', head: 'Bip01_Head', clav: S('Bip01_L_Clavicle', 'Bip01_R_Clavicle'), arm: S('Bip01_L_UpperArm', 'Bip01_R_UpperArm'), fore: S('Bip01_L_Forearm', 'Bip01_R_Forearm'), hand: S('Bip01_L_Hand', 'Bip01_R_Hand'), thigh: S('Bip01_L_Thigh', 'Bip01_R_Thigh'), shin: S('Bip01_L_Calf', 'Bip01_R_Calf'), foot: S('Bip01_L_Foot', 'Bip01_R_Foot'), toe: S('Bip01_L_Toe0', 'Bip01_R_Toe0'), fing: /^Bip01_([LR])_Finger(\d)(\d?)$/ },
  { t: /^pelvis$/, hips: 'pelvis', spine: 'spine_01', chest: 'spine_03', neck: 'neck_01', head: 'Head', clav: S('clavicle_l', 'clavicle_r'), arm: S('upperarm_l', 'upperarm_r'), fore: S('lowerarm_l', 'lowerarm_r'), hand: S('hand_l', 'hand_r'), thigh: S('thigh_l', 'thigh_r'), shin: S('calf_l', 'calf_r'), foot: S('foot_l', 'foot_r'), toe: S('ball_l', 'ball_r'), fing: /^(index|middle|ring|pinky|thumb)_0(\d)_([lr])$/ },
  { t: /^mixamorigHips/, hips: 'mixamorigHips', spine: 'mixamorigSpine', chest: 'mixamorigSpine2', neck: 'mixamorigNeck', head: 'mixamorigHead', clav: S('mixamorigLeftShoulder', 'mixamorigRightShoulder'), arm: S('mixamorigLeftArm', 'mixamorigRightArm'), fore: S('mixamorigLeftForeArm', 'mixamorigRightForeArm'), hand: S('mixamorigLeftHand', 'mixamorigRightHand'), thigh: S('mixamorigLeftUpLeg', 'mixamorigRightUpLeg'), shin: S('mixamorigLeftLeg', 'mixamorigRightLeg'), foot: S('mixamorigLeftFoot', 'mixamorigRightFoot'), toe: S('mixamorigLeftToeBase', 'mixamorigRightToeBase'), fing: /^mixamorig(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)(\d)/ },
  { t: /^LeftUpLeg$/, hips: 'Hips', spine: 'Spine', chest: 'Spine2', neck: 'Neck', head: 'Head', clav: S('LeftShoulder', 'RightShoulder'), arm: S('LeftArm', 'RightArm'), fore: S('LeftForeArm', 'RightForeArm'), hand: S('LeftHand', 'RightHand'), thigh: S('LeftUpLeg', 'RightUpLeg'), shin: S('LeftLeg', 'RightLeg'), foot: S('LeftFoot', 'RightFoot'), toe: S('LeftToeBase', 'RightToeBase') },
  { t: /^Hips/, hips: 'Hips', spine: 'Spine', chest: 'Chest', neck: 'Neck', head: 'Head', clav: S('Left_shoulder', 'Right_shoulder'), arm: S('Left_arm', 'Right_arm'), fore: S('Left_elbow', 'Right_elbow'), hand: S('Left_wrist', 'Right_wrist'), thigh: S('Left_leg', 'Right_leg'), shin: S('Left_knee', 'Right_knee'), foot: S('Left_ankle', 'Right_ankle'), toe: S('Left_toe', 'Right_toe'), fing: /^(Thumb|IndexFinger|MiddleFinger|RingFinger|LittleFinger)(\d)_([LR])/ },
  { t: /^upperlegl$/, hips: 'hips', spine: 'spine', chest: 'chest', head: 'head', arm: S('upperarml', 'upperarmr'), fore: S('lowerarml', 'lowerarmr'), hand: S('wristl', 'wristr'), thigh: S('upperlegl', 'upperlegr'), shin: S('lowerlegl', 'lowerlegr'), foot: S('footl', 'footr'), toe: S('toesl', 'toesr') },
  { t: /^cave_troll_Hub001/, hips: 'cave_troll_Hub001', spine: 'cave_troll_Spine1', chest: 'cave_troll_Hub002', head: 'cave_troll_Hub003Bone001', clav: S('cave_troll_LArmCollarbone', 'cave_troll_RArmCollarbone'), arm: S('cave_troll_LArm1', 'cave_troll_RArm1'), fore: S('cave_troll_LArm22', 'cave_troll_RArm22'), hand: S('cave_troll_LArmPalm', 'cave_troll_RArmPalm'), thigh: S('cave_troll_LLeg1', 'cave_troll_RLeg1'), shin: S('cave_troll_LLeg2', 'cave_troll_RLeg2'), foot: S('cave_troll_LLegAnkle', 'cave_troll_RLegAnkle') },
  { t: /^Root_M/, hips: 'Root_M', spine: 'Spine1_M', chest: 'Chest_M', neck: 'Neck_M', head: 'Head_M', clav: S('Scapula_L', 'Scapula_R'), arm: S('Shoulder_L', 'Shoulder_R'), fore: S('Elbow_L', 'Elbow_R'), hand: S('Wrist_L', 'Wrist_R'), thigh: S('Hip_L', 'Hip_R'), shin: S('Knee_L', 'Knee_R'), foot: S('Ankle_L', 'Ankle_R'), toe: S('Toes_L', 'Toes_R') },
  { t: /^Legupl/, hips: 'ROOT', chest: 'Torso', head: 'Head', arm: S('Shoulderl', 'Shoulderr'), fore: S('Frontarml', 'Boulderr'), hand: S('Fingermiddel', null), thigh: S('Legupl', 'Legupr'), shin: S('Leglowl', 'Leglowr') },
];
/* ---------- Haltung als Zahlenreihe ---------- */
/* h Hüfte (x,y,z in Beinlängen, y = 0 aufrecht) · hr Hüfte drehen (yaw,pitch,roll) · s Brust gegenüber Hüfte · n Kopf (absolut)
   la/ra Handziel ab Schulter in Armlängen · le/re Richtung des Ellbogens · lf/rf Fußziel (Beinlängen, y über Boden) · lk/rk Knie-/Fußdrehung, Fußneigung, frei (1 = Fuß hängt an der Hüfte)
   b ganzer Körper (yaw,pitch,roll) · bo Versatz des Körpers (x, z in Metern × Größe, y in Hüfthöhen) · f Fäuste (l,r) */
export const KEYS = { h: 0, hr: 3, s: 6, n: 9, la: 12, le: 15, ra: 18, re: 21, lf: 24, lk: 27, rf: 30, rk: 33, b: 36, bo: 39, f: 42 }, N = 44;
export function pose(o, base) { const p = base ? Float32Array.from(base) : new Float32Array(N); for (const k in o) p.set(o[k], KEYS[k]); return p; }
export const lerpPose = (out, a, b, k) => { for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; };
export function mirror(p) {   // links ↔ rechts
  const o = new Float32Array(N), sw = [['la', 'ra'], ['le', 're'], ['lf', 'rf']];
  const c3 = (k, a) => { const i = KEYS[k]; o[i] = p[i] * a[0]; o[i + 1] = p[i + 1] * a[1]; o[i + 2] = p[i + 2] * a[2]; };
  c3('h', [-1, 1, 1]); c3('hr', [-1, 1, -1]); c3('s', [-1, 1, -1]); c3('n', [-1, 1, -1]); c3('b', [-1, 1, -1]); c3('bo', [-1, 1, 1]);
  for (const [a, b] of sw) for (const [x, y] of [[a, b], [b, a]]) { const i = KEYS[x], j = KEYS[y]; o[i] = -p[j]; o[i + 1] = p[j + 1]; o[i + 2] = p[j + 2]; }
  for (const [x, y] of [['lk', 'rk'], ['rk', 'lk']]) { const i = KEYS[x], j = KEYS[y]; o[i] = -p[j]; o[i + 1] = p[j + 1]; o[i + 2] = p[j + 2]; }
  o[42] = p[43]; o[43] = p[42]; return o;
}
const R = Math.PI / 180, eul = new T.Euler(0, 0, 0, 'YXZ');
const setYPR = (q, p, i) => q.setFromEuler(eul.set(p[i + 1] * R, p[i] * R, p[i + 2] * R, 'YXZ'));
const X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1);
const v1 = new V(), v2 = new V(), v3 = new V(), v4 = new V(), v5 = new V(), v6 = new V(), m1 = new M4(), m2 = new M4(), q1 = new Q(), q2 = new Q(), q3 = new Q();
// Drehung, die (a0 → a, b0 → b) abbildet; Paare sind je senkrecht
function basis(q, a, b, inv) { v6.crossVectors(a, b); m1.makeBasis(a, b, v6); return q.setFromRotationMatrix(m1).multiply(inv); }
const mkInv = (a, b) => new Q().setFromRotationMatrix(m1.makeBasis(a, b, new V().crossVectors(a, b))).invert();
const INV = { armL: mkInv(X, Z), armR: mkInv(X.clone().negate(), Z), leg: mkInv(Y.clone().negate(), Z.clone().negate()) };

function find(by, n) { if (!n) return null; if (by[n]) return by[n]; const re = new RegExp('^' + n + '_\\d+$'); for (const k in by) if (re.test(k)) return by[k]; return null; }

export class Rig {
  /* root: Szene der Figur (Blick +Z), wird auf Körpergröße h gebracht */
  constructor(root, o = {}) {
    this.root = root; const by = {}; root.traverse(x => { if (x.isBone || x.userData.joint) by[x.name] = by[x.name] || x; });
    const names = Object.keys(by), kit = o.kit || KITS.find(k => names.some(n => k.t.test(n))); if (!kit) throw new Error('Skelett unbekannt: ' + names.slice(0, 6));
    const J = this.J = {}; for (const k of ['hips', 'spine', 'chest', 'neck', 'head']) J[k] = find(by, kit[k]);
    for (const k of ['clav', 'arm', 'fore', 'hand', 'thigh', 'shin', 'foot', 'toe']) if (kit[k]) { J[k + 'L'] = find(by, kit[k].l); J[k + 'R'] = find(by, kit[k].r); }
    for (const k in J) if (!J[k]) delete J[k];
    // Größe: Szene messen, Füße auf 0
    const wrap = this.wrap = new T.Group(); wrap.add(root); root.updateMatrixWorld(true);
    if (o.yaw) { root.rotation.y += o.yaw; root.updateMatrixWorld(true); }
    root.traverse(m => { if (m.isSkinnedMesh) { m.frustumCulled = false; m.skeleton.update(); } });
    const box = new T.Box3(); root.traverse(m => { if (m.isMesh && m.visible && !m.userData.noSize) box.expandByObject(m, true); });
    const headY = J.head.getWorldPosition(v1).y; let top = box.max.y; if (o.headTop) top = headY + (headY - box.min.y) * o.headTop;
    const sc = this.scale = (o.h || 1.8) / Math.max(.01, top - box.min.y); root.scale.multiplyScalar(sc); if (o.wide) { root.scale.x *= o.wide; root.scale.z *= o.wide; }
    const hx = J.hips.getWorldPosition(v1).x * sc, hz = J.hips.getWorldPosition(v1).z * sc; root.position.set(root.position.x * sc - hx, root.position.y * sc - box.min.y * sc, root.position.z * sc - hz); wrap.updateMatrixWorld(true);
    this.h = o.h || 1.8;
    // Ruhelage je Gelenk
    const P = this.P = {}, RQ = this.RQ = {}; for (const k in J) { P[k] = J[k].getWorldPosition(new V()); RQ[k] = J[k].getWorldQuaternion(new Q()); }
    // fehlende Gelenke schätzen
    if (!P.spine) P.spine = P.hips.clone().lerp(P.chest || P.head, .25); if (!P.chest) P.chest = P.hips.clone().lerp(P.head, .55); if (!P.neck) P.neck = P.chest.clone().lerp(P.head, .75);
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1; if (!P['clav' + s]) P['clav' + s] = P.chest.clone().lerp(P['arm' + s], .4);
      if (!P['hand' + s]) P['hand' + s] = P['fore' + s].clone().add(v1.subVectors(P['fore' + s], P['arm' + s]).multiplyScalar(.9));
      if (!P['foot' + s]) { P['foot' + s] = P['shin' + s].clone(); P['foot' + s].y = Math.min(.08, P['shin' + s].y * .3); }
      if (!P['toe' + s]) P['toe' + s] = P['foot' + s].clone().add(v1.set(0, -P['foot' + s].y * .7, .16 * this.h / 1.8)); void sg;
    }
    this.A = {}; const al = (k, a, b, t) => { this.A[k] = new Q().setFromUnitVectors(v1.subVectors(P[b], P[a]).normalize(), t); };
    al('armL', 'armL', 'foreL', X); al('foreL', 'foreL', 'handL', X); al('armR', 'armR', 'foreR', X.clone().negate()); al('foreR', 'foreR', 'handR', X.clone().negate()); this.A.handL = this.A.foreL; this.A.handR = this.A.foreR;
    const D = Y.clone().negate(); al('thighL', 'thighL', 'shinL', D); al('shinL', 'shinL', 'footL', D); al('thighR', 'thighR', 'shinR', D); al('shinR', 'shinR', 'footR', D);
    this.len = { ua: (P.armL.distanceTo(P.foreL) + P.armR.distanceTo(P.foreR)) / 2, fa: (P.foreL.distanceTo(P.handL) + P.foreR.distanceTo(P.handR)) / 2, th: (P.thighL.distanceTo(P.shinL) + P.thighR.distanceTo(P.shinR)) / 2, sh: (P.shinL.distanceTo(P.footL) + P.shinR.distanceTo(P.footR)) / 2, foot: (P.footL.y + P.footR.y) / 2 };
    this.arm = this.len.ua + this.len.fa; this.leg = this.len.th + this.len.sh;
    this.stand = P.hips.y; this.hipDrop = P.hips.y - (P.thighL.y + P.thighR.y) / 2;
    // feste Zwischenknochen: Drehung vom nächsten Kampf-Gelenk zum Elternknochen
    const inv = new Map(Object.entries(J).map(([k, b]) => [b, k])); this.L = [];
    for (const k of JOINTS) { const b = J[k]; if (!b) continue; let a = b.parent; while (a && a !== wrap && !inv.has(a)) a = a.parent; const ak = a && inv.get(a), pq = b.parent.getWorldQuaternion(new Q()); this.L.push({ k, b, ak, rel: ak ? RQ[ak].clone().invert().multiply(pq) : pq }); }
    this.hipPar = J.hips.parent.matrixWorld.clone().invert();
    // Fingerknochen: Beugeachse aus der Ruhelage
    this.F = []; if (kit.fing) for (const n in by) {
      const m = kit.fing.exec(n); if (!m) continue; const side = m.slice(1).find(x => /^(L|R|l|r|Left|Right)$/.test(x)), s = side[0].toUpperCase(), b = by[n], ch = b.children.find(c => c.isBone), th = /thumb|Finger0/i.test(n); if (!ch) continue;
      const d = v1.subVectors(ch.getWorldPosition(v2), b.getWorldPosition(v3)).normalize(), ax = th ? new V().crossVectors(d, v2.set(0, 0, -1)) : new V().crossVectors(d, v2.copy(D).applyQuaternion(q1.copy(this.A['hand' + s]).invert())); if (ax.lengthSq() < 1e-4) continue;
      ax.normalize().applyQuaternion(b.getWorldQuaternion(q1).invert()); this.F.push({ b, r: b.quaternion.clone(), ax: ax.clone(), s: s === 'L' ? 0 : 1, a: (th ? .55 : 1.25) });
    }
    this.G = {}; this.W = {}; for (const k of JOINTS) { this.G[k] = new Q(); this.W[k] = new V(); } this.f = [-1, -1]; this.sec = [];
    // lose Teile (Schwanz, Umhang, Haare, Schal, Rock) federn nach
    const loose = /^(Tail|Scarf|cloak|HairJoint|J_Sec|b_Tail|cape|.*Skirt|LeftEar|RightEar)/i; root.traverse(b => { if ((b.isBone) && loose.test(b.name) && !inv.has(b)) this.sec.push({ b, r: b.quaternion.clone(), x: 0, z: 0, vx: 0, vz: 0, k: /Tail/i.test(b.name) ? 1 : .55 }); });
    this.lp = new V(); this.vel = new V(); this.first = true;
  }
  /* Haltung p anwenden. Ergebnis: Weltlage aller Gelenke relativ zur Figur in this.W */
  apply(p, dt = 0) {
    const G = this.G, W = this.W, P = this.P, L = this.leg, A = this.arm, hs = this.h / 1.8, qb = q3; setYPR(qb, p, KEYS.b);
    // Rumpf
    setYPR(G.hips, p, KEYS.hr); setYPR(q1, p, KEYS.s); G.chest.copy(G.hips).multiply(q1); G.spine.copy(G.hips).slerp(G.chest, .5); setYPR(G.head, p, KEYS.n); G.neck.copy(G.chest).slerp(G.head, .5);
    W.hips.set(p[0] * L, this.stand + p[1] * L, p[2] * L);
    const fk = (k, par, q) => W[k].subVectors(P[k], P[par]).applyQuaternion(q).add(W[par]);
    fk('spine', 'hips', G.hips); fk('chest', 'spine', G.spine); fk('neck', 'chest', G.chest); fk('head', 'neck', G.neck);
    for (const s of [0, 1]) {
      const c = s ? 'R' : 'L', sg = s ? -1 : 1;
      // Arm
      const cl = 'clav' + c, ar = 'arm' + c, fo = 'fore' + c, ha = 'hand' + c, ki = s ? KEYS.ra : KEYS.la, ei = s ? KEYS.re : KEYS.le; fk(cl, 'chest', G.chest);
      const reach = v1.set(p[ki], p[ki + 1], p[ki + 2]), fw = Math.max(-.2, Math.min(1, reach.z)) * .22, up = Math.max(0, reach.y) * .35;
      G[cl].copy(G.chest).premultiply(q1.setFromAxisAngle(Y, -sg * fw)).premultiply(q2.setFromAxisAngle(Z, sg * up)); fk(ar, cl, G[cl]);
      const tgt = v1.multiplyScalar(A).add(W[ar]); this.limb(ar, fo, ha, W[ar], tgt, this.len.ua, this.len.fa, v2.set(p[ei], p[ei + 1], p[ei + 2]), s ? INV.armR : INV.armL, -1); G[ha].copy(G[fo]);
      // Bein
      const th = 'thigh' + c, sh = 'shin' + c, ft = 'foot' + c, fi = s ? KEYS.rf : KEYS.lf, kk = s ? KEYS.rk : KEYS.lk; fk(th, 'hips', G.hips);
      const free = p[kk + 2]; v1.set(p[fi] * L, p[fi + 1] * L + this.len.foot, p[fi + 2] * L); if (free > 0) { v2.set(p[fi], p[fi + 1], p[fi + 2]).multiplyScalar(L).add(W.hips); v1.lerp(v2, Math.min(1, free)); }
      const ky = p[kk] * R + p[KEYS.hr] * R * .5; this.limb(th, sh, ft, W[th], v1, this.len.th, this.len.sh, v2.set(Math.sin(ky), .12, Math.cos(ky)), INV.leg, 1);
      const fq = q1.setFromEuler(eul.set(p[kk + 1] * R, p[kk] * R + p[KEYS.hr] * R * .5, 0, 'YXZ')); G[ft].copy(fq); if (free > 0) { v3.subVectors(W[ft], W[sh]).normalize(); q2.setFromUnitVectors(v4.set(0, -1, 0), v3).multiply(q1.setFromAxisAngle(X, p[kk + 1] * R)); G[ft].slerp(q2, Math.min(1, free)); }
      W['toe' + c].subVectors(P['toe' + c], P[ft]).applyQuaternion(G[ft]).add(W[ft]); G['toe' + c].copy(G[ft]);
    }
    // ganzer Körper: um die Hüfte drehen und versetzen
    const piv = v5.set(0, this.stand, 0), off = v4.set(p[39] * hs, p[40] * this.stand, p[41] * hs), full = Math.abs(p[36]) + Math.abs(p[37]) + Math.abs(p[38]) + Math.abs(p[39]) + Math.abs(p[40]) + Math.abs(p[41]) > 1e-3;
    if (full) for (const k of JOINTS) { W[k].sub(piv).applyQuaternion(qb).add(piv).add(off); G[k].premultiply(qb); }
    // auf die Knochen schreiben
    const D = this.Dq || (this.Dq = {});
    for (const { k, b, ak, rel } of this.L) { const d = D[k] || (D[k] = new Q()); d.copy(G[k]); if (this.A[k]) d.multiply(this.A[k]); d.multiply(this.RQ[k]); q1.copy(ak ? D[ak] : rel); if (ak) q1.multiply(rel); b.quaternion.copy(q1.invert().multiply(d)); }
    this.J.hips.position.copy(W.hips).applyMatrix4(this.hipPar);
    for (const i of [0, 1]) { const f = p[42 + i]; if (Math.abs(f - this.f[i]) > .02) { this.f[i] = f; for (const x of this.F) if (x.s === i) x.b.quaternion.copy(x.r).multiply(q1.setFromAxisAngle(x.ax, x.a * f)); } }
    if (dt && this.sec.length) this.loose(dt);
  }
  // Zwei-Knochen-IK; pole = Richtung, in die Ellbogen/Knie zeigt
  limb(a, b, c, S0, tg, l1, l2, pole, inv, sg) {
    const W = this.W, d = v3.subVectors(tg, S0); let L = d.length(); const mx = (l1 + l2) * .995; if (L < 1e-4) { d.set(0, -1, 0); L = 1e-3; } d.divideScalar(L); L = Math.max(Math.abs(l1 - l2) + .01, Math.min(mx, L));
    const pl = v4.copy(pole).addScaledVector(d, -pole.dot(d)); if (pl.lengthSq() < 1e-6) pl.set(0, 0, sg).addScaledVector(d, -d.z * sg); pl.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    W[b].copy(S0).addScaledVector(d, x).addScaledVector(pl, y); W[c].copy(S0).addScaledVector(d, L);
    // Beugerichtung f = −Pol, je Knochen senkrecht zur Knochenachse
    for (const [k, p0, p1] of [[a, S0, W[b]], [b, W[b], W[c]]]) { v1.subVectors(p1, p0).normalize(); v2.copy(pl).negate().addScaledVector(v1, pl.dot(v1)).normalize(); basis(this.G[k], v1, v2, inv); }
  }
  loose(dt) {
    const w = this.wrap.getWorldPosition(v1); if (this.first) { this.lp.copy(w); this.first = false; } v2.subVectors(w, this.lp).divideScalar(Math.max(dt, .001)); this.lp.copy(w); if (v2.length() > 40) v2.setLength(4); this.vel.lerp(v2, .3);
    const q = this.wrap.getWorldQuaternion(q1).invert(); v2.copy(this.vel).applyQuaternion(q); const t = (this.tm = (this.tm || 0) + dt), n = this.sec.length;
    this.sec.forEach((s, i) => { const tx = Math.max(-.6, Math.min(.6, -v2.z * .05 - v2.y * .06 + Math.sin(t * 2.4 + i * .7) * .05)) * s.k, tz = Math.max(-.6, Math.min(.6, v2.x * .05 + Math.sin(t * 1.7 + i) * .05)) * s.k; s.vx += ((tx - s.x) * 90 - s.vx * 9) * dt; s.vz += ((tz - s.z) * 90 - s.vz * 9) * dt; s.x += s.vx * dt; s.z += s.vz * dt; s.b.quaternion.copy(s.r).multiply(q2.setFromEuler(eul.set(s.x, 0, s.z, 'YXZ'))); }); void n;
  }
  /* Weltposition eines Gelenks */
  world(k, out) { return out.copy(this.W[k]).applyMatrix4(this.wrap.matrixWorld); }
}
