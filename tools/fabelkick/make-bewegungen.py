#!/usr/bin/env python3
"""FABELKICK – Bewegungen (assets/fig/anim.bin + anim.json, Int16, 22 Knochen).
Quellen: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, frei nutzbar; BVH-Fassung von B. Hahne/cgspeed über github.com/una-dinosauria/cmu-mocap),
Rocketbox (MIT) und Universal Animation Library (Quaternius, CC0) über anmacha-funkparcours; Grätschen, Paraden, Fallrückzieher, Einwurf usw. selbst gestaltet (Schlüsselposen + IK).
  python3 tools/fabelkick/make-bewegungen.py <Ordner mit *.bvh>"""
import os, sys, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import *; from bvh import lies; from scipy.spatial.transform import Rotation as Ro, Slerp
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); CM = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cmu'; OUT = os.path.join(R, 'fabelkick/assets/fig/'); FIG = os.path.join(R, 'anmacha-funkparcours/assets/fig/')
B = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L Clavicle', 'L UpperArm', 'L Forearm', 'L Hand', 'R Clavicle', 'R UpperArm', 'R Forearm', 'R Hand', 'L Thigh', 'L Calf', 'L Foot', 'L Toe0', 'R Thigh', 'R Calf', 'R Foot', 'R Toe0']
PAR = [-1, 0, 1, 2, 3, 4, 4, 6, 7, 8, 4, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20]; I = {b: i for i, b in enumerate(B)}; HH = .895
SRC = Src(FIG + 'body_m.glb'); W0 = [SRC.W[SRC.name['Bip01 ' + b]] for b in B]; R0 = [Ro.from_matrix(w[:3, :3] / np.linalg.norm(w[:3, :3], axis=0)) for w in W0]; J0 = np.array([w[:3, 3] for w in W0])
nz = lambda v: v / max(np.linalg.norm(v), 1e-9)
def hin(a, b):   # kleinste Drehung a → b
    a, b = nz(a), nz(b); c = np.cross(a, b); s = np.linalg.norm(c); return Ro.from_rotvec(c / s * math.atan2(s, a @ b)) if s > 1e-7 else Ro.identity()
# Ruhehaltung → T-Haltung
D = [Ro.identity()] * 22
for s, x in (('L', 1), ('R', -1)):
    for a, b in (('UpperArm', 'Forearm'), ('Forearm', 'Hand')): D[I[s + ' ' + a]] = hin(J0[I[s + ' ' + b]] - J0[I[s + ' ' + a]], [x, 0, 0])
    D[I[s + ' Hand']] = D[I[s + ' Forearm']] ; D[I[s + ' Clavicle']] = Ro.identity()
    for a, b in (('Thigh', 'Calf'), ('Calf', 'Foot')): D[I[s + ' ' + a]] = hin(J0[I[s + ' ' + b]] - J0[I[s + ' ' + a]], [0, -1, 0])
TP = [D[i] * R0[i] for i in range(22)]
CMU = {'Pelvis': 'Hips', 'Spine': 'LowerBack', 'Spine1': 'Spine', 'Spine2': 'Spine1', 'Neck': 'Neck1', 'Head': 'Head', 'L Clavicle': 'LeftShoulder', 'L UpperArm': 'LeftArm', 'L Forearm': 'LeftForeArm', 'L Hand': 'LeftHand', 'R Clavicle': 'RightShoulder', 'R UpperArm': 'RightArm', 'R Forearm': 'RightForeArm', 'R Hand': 'RightHand', 'L Thigh': 'LeftUpLeg', 'L Calf': 'LeftLeg', 'L Foot': 'LeftFoot', 'L Toe0': 'LeftToeBase', 'R Thigh': 'RightUpLeg', 'R Calf': 'RightLeg', 'R Foot': 'RightFoot', 'R Toe0': 'RightToeBase'}
clips = {}
def fk(G, hip):   # globale Drehungen je Bild (22 × Ro mit n) → Positionen
    P = [hip]
    for i in range(1, 22): p = PAR[i]; P.append(P[p] + (G[p] * R0[p].inv()).apply(J0[i] - J0[p]))
    return np.stack(P, 1)
def ablegen(name, G, hip, fps, loop=0, wandert=0, **meta):
    """G globale Drehungen, hip Meter; XZ entweder entfernt (auf der Stelle) oder als Wanderung behalten; Boden = tiefster Fuß"""
    n = len(hip); loc = [G[0] if PAR[i] < 0 else G[PAR[i]].inv() * G[i] for i in range(22)]; q = np.stack([l.as_quat() for l in loc], 1)
    for i in range(1, n): f = (q[i] * q[i - 1]).sum(-1) < 0; q[i][f] *= -1
    if loop:   # Schleife weich schließen
        k = min(int(n * .3), 10); f = (q[-1] * q[0]).sum(-1) < 0; e = q[0].copy(); e[f] *= -1; dq = e - q[-1]; dh = hip[0] - hip[-1]; w = (np.arange(k) + 1) / k; q[-k:] += dq[None] * w[:, None, None] ** 2; hy = hip.copy(); hy[-k:, 1] += dh[1] * w ** 2; hip = hy; q /= np.linalg.norm(q, axis=-1, keepdims=True)
    clips[name] = dict(q=q, hip=hip / HH, fps=fps, loop=loop, wandert=wandert, meta=meta); return name
def cmu(name, datei, a, b, loop=0, wandert=0, richtung='weg', fps=30, tempo=1., boden=True, spiegel=False, **meta):
    m = lies(os.path.join(CM, datei + '.bvh')); st = max(1, round(1 / m['dt'] / fps)); fr = np.arange(a, b + 1, st); ix = m['names']; G = []
    for i, bn in enumerate(B): g = m['G'][ix.index(CMU[bn])]; G.append(g[fr] * g[0].inv() * TP[i])
    leg = lambda s: np.linalg.norm(m['off'][ix.index(s + 'Leg')]) + np.linalg.norm(m['off'][ix.index(s + 'Foot')])
    sc = .80 / leg('Left'); hip = m['P'][fr, 0] * sc
    if richtung == 'weg': d = hip[-1] - hip[0]
    elif richtung == 'blick': d = (m['G'][0][fr[:3]] * m['G'][0][0].inv()).apply([0, 0, 1]).mean(0)
    else: d = (m['G'][0][richtung] * m['G'][0][0].inv()).apply([0, 0, 1])
    y = Ro.from_euler('y', -math.atan2(d[0], d[2])); G = [y * g for g in G]; hip = y.apply(hip - hip[0] * [1, 0, 1]); P = fk(G, hip); u = P[:, [I['L Toe0'], I['R Toe0'], I['L Foot'], I['R Foot']], 1] - [.02, .02, .10, .10]; hip[:, 1] -= np.percentile(u.min(1), 12 if boden else 2)
    if not wandert: t = np.linspace(0, 1, len(hip))[:, None]; v = np.linalg.norm((hip[-1] - hip[0])[[0, 2]]) / ((len(fr) - 1) * st * m['dt']); meta.setdefault('tempo', round(float(v), 2)); hip[:, [0, 2]] -= hip[0, [0, 2]] + (hip[-1] - hip[0])[[0, 2]] * t if loop or meta.get('gleich') else 0; 
    if not wandert and not loop and not meta.get('gleich'): hip[:, [0, 2]] = 0
    P = fk(G, hip); return ablegen(name, G, hip, 1 / (m['dt'] * st) * tempo, loop, wandert, **{k: v for k, v in meta.items() if k != 'gleich'}), P, fr
def rocket(name, src, loop, a=0, b=None, wandert=0, **meta):
    J = json.load(open(FIG + 'moves.json'))[src]; A = np.fromfile(FIG + 'moves.bin', '<i2'); o, n, fps, _ = J; x = A[o:o + n * 91].reshape(n, 91).astype(float); q = x[:, :88].reshape(n, 22, 4) / 32767; hip = x[:, 88:91] / 10000; x = slice(a, b or n); q, hip = q[x], hip[x]
    chain = {}   # lokale Drehungen der Rocketbox-Kette (Elternknoten aus der GLB) → global
    G = {}; nd = SRC.J['nodes']
    def welt(bn):
        if bn in G: return G[bn]
        i = SRC.name[bn]; p = SRC.par.get(i); k = bn.replace('Bip01 ', ''); l = Ro.from_quat(q[:, I[k]]) if k in I else Ro.from_quat(nd[i].get('rotation', [0, 0, 0, 1])); pn = nd[p]['name'] if p is not None else None; G[bn] = welt(pn) * l if pn else l; return G[bn]
    g = [welt('Bip01 ' + bn) for bn in B]; g = [x if len(np.atleast_2d(x.as_quat())) == len(q) else Ro.from_quat(np.tile(x.as_quat(), (len(q), 1))) for x in g]; h = np.zeros_like(hip); h[:, 1] = HH; P = fk(g, h); u = P[:, [I['L Toe0'], I['R Toe0'], I['L Foot'], I['R Foot']], 1] - [.02, .02, .10, .10]; hoch = np.zeros(len(q)); print('  ', src, 'hip', hip[0].round(3), hip[-1].round(3))
    h[:, 1] = HH - np.percentile(u.min(1), 10) if meta.get('fest') else HH - u.min(1); 
    if 'hoehe' in meta: h[:, 1] = hip[:, 1] if abs(hip[0, 1]) > .3 else HH + hip[:, 1]
    k = np.ones(5) / 5; h[:, 1] = np.convolve(np.pad(h[:, 1], 2, 'edge'), k, 'valid'); return ablegen(name, g, h, fps, loop, wandert, **{k: v for k, v in meta.items() if k not in ('fest', 'hoehe')})

# ---------------------------------------------------------------- Schlüsselposen mit IK
SL = {s: {k: np.linalg.norm(J0[I[s + ' ' + b]] - J0[I[s + ' ' + a]]) for k, a, b in (('o', 'UpperArm', 'Forearm'), ('u', 'Forearm', 'Hand'), ('t', 'Thigh', 'Calf'), ('c', 'Calf', 'Foot'))} for s in 'LR'}
STAND = dict(hip=[0, .90, 0], rot=[0, 0, 0], brust=[4, 0, 0], kopf=[0, 0, 0], lh=[.30, .88, .10], rh=[-.30, .88, .10], lf=[.12, .10, -.02], rf=[-.12, .10, -.02], lfr=[0, 8, 0], rfr=[0, -8, 0], le=[.4, -.3, -1.], re=[-.4, -.3, -1.], lk=[.25, 0, 1.], rk=[-.25, 0, 1.], welt=1.)
def pose(p):
    """rot/brust/kopf: Grad [nach vorn neigen, nach links drehen, nach links kippen]; Ziele in Metern (z vorn, x links); welt=0: Hand-/Fußziele relativ zum Becken"""
    E = lambda r: Ro.from_euler('YXZ', [r[1], r[0], -r[2]], degrees=True); pel = E(p['rot']); G = [None] * 22; P = [None] * 22; hip = np.array(p['hip'], float); G[0] = pel * R0[0]; P[0] = hip; br = E([x / 3 for x in p['brust']]); c = pel
    def kind(i): q = PAR[i]; P[i] = P[q] + (G[q] * R0[q].inv()).apply(J0[i] - J0[q])
    for i in (1, 2, 3): kind(i); c = c * br; G[i] = c * R0[i]
    ko = E([x / 2 for x in p['kopf']])
    for i in (4, 5): kind(i); c2 = c * (ko if i == 4 else ko * ko); G[i] = c2 * R0[i]
    w = p['welt']; ziel = lambda v: np.array(v, float) * w + (hip + pel.apply(np.array(v, float) - [0, .90, 0])) * (1 - w); rich = lambda v: nz(np.array(v, float) * w + pel.apply(np.array(v, float)) * (1 - w) if w < 1 else np.array(v, float))
    for s, x in (('L', 1), ('R', -1)):
        i = I[s + ' Clavicle']; kind(i); hz = ziel(p[s.lower() + 'h']); sch = P[i] + c.apply(J0[I[s + ' UpperArm']] - J0[i]); heb = np.clip((hz[1] - sch[1]) * 45, -6, 24); G[i] = c * Ro.from_euler('z', heb * x, degrees=True) * R0[i]
        for ob, un, ha, zi, pol, la, lb, n0 in ((s + ' UpperArm', s + ' Forearm', s + ' Hand', hz, c.apply(nz(np.array(p[s.lower() + 'e'], float))), 'o', 'u', None), (s + ' Thigh', s + ' Calf', s + ' Foot', ziel(p[s.lower() + 'f']), rich(p[s.lower() + 'k']), 't', 'c', np.array([1., 0, 0]))):
            a, b_, h = I[ob], I[un], I[ha]; kind(a); A = P[a]; l1, l2 = SL[s][la], SL[s][lb]; d = zi - A; L = min(np.linalg.norm(d), (l1 + l2) * .998); d = nz(d); po = pol - d * (pol @ d); po = nz(po) if np.linalg.norm(po) > 1e-3 else nz(np.cross(d, [x, 0, .1])); ca = np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1); K = A + d * l1 * ca + po * l1 * math.sqrt(1 - ca * ca); H = A + d * L
            for j, von, nach, r1, r2 in ((a, A, K, J0[a], J0[b_]), (b_, K, H, J0[b_], J0[h])):
                r = nz(r2 - r1); g = nz(nach - von); q0 = -np.array([.30, .1, -1.]) * [x, 1, 1] * -1 if n0 is None else np.array([0, 0, 1.])
                if n0 is None: q0 = np.array([x * .15, -.25, -1.])   # Ellenbogen zeigt in Ruhe nach hinten
                e0 = nz(q0 - r * (q0 @ r)); e1 = nz(po - g * (po @ g)); M0 = np.stack([r, e0, np.cross(r, e0)], 1); M1 = np.stack([g, e1, np.cross(g, e1)], 1); G[j] = Ro.from_matrix(M1 @ M0.T) * R0[j]; 
            P[b_] = K; P[h] = H
            if n0 is None: G[h] = (G[b_] * R0[b_].inv()) * R0[h]
            else:
                f = p[s.lower() + 'fr']; q = E([f[0], f[1], f[2] if len(f) > 2 else 0]); q = q if w > .5 else pel * q; G[h] = q * R0[h]; t = I[s + ' Toe0']; G[t] = q * Ro.from_euler('x', -min(0, 0), degrees=True) * R0[t]
    return G, hip
def keys(name, liste, fps=30, loop=0, wandert=0, **meta):
    """liste: [(Zeit, {Änderungen})]; nicht genannte Werte bleiben wie in der vorigen Pose"""
    T = []; V = []; cur = {k: (np.array(v, float) if not np.isscalar(v) else np.array([v])) for k, v in STAND.items()}
    for t, d in liste:
        cur = {**cur, **{k: np.atleast_1d(np.array(v, float)) for k, v in d.items()}}; T.append(t); V.append(cur)
    from scipy.interpolate import PchipInterpolator as Pc
    n = int(round(T[-1] * fps)) + 1; ts = np.arange(n) / fps; F = {k: (Pc(T, np.stack([np.resize(v[k], len(V[0][k])) if len(v[k]) != len(V[0][k]) else v[k] for v in V]))(np.clip(ts, 0, T[-1]))) for k in V[0]}; gs = []; hs = []
    for i in range(n): g, h = pose({k: (F[k][i] if k != 'welt' else float(F[k][i][0])) for k in F}); gs.append(g); hs.append(h)
    G = [Ro.concatenate([g[i] for g in gs]) for i in range(22)]; return ablegen(name, G, np.array(hs), fps, loop, wandert, **meta)

def spiegel(neu, alt):
    c = clips[alt]; q = c['q']; n = len(q); G = []; loc = [Ro.from_quat(q[:, i]) for i in range(22)]
    for i in range(22): G.append(loc[i] if PAR[i] < 0 else G[PAR[i]] * loc[i])
    De = [G[i] * R0[i].inv() for i in range(22)]; M = np.diag([-1., 1, 1]); tausch = [I[b.replace('L ', '§').replace('R ', 'L ').replace('§', 'R ')] if b[1] == ' ' else i for i, b in enumerate(B)]; N = [Ro.from_matrix(M @ De[tausch[i]].as_matrix() @ M) * R0[i] for i in range(22)]; m = dict(c['meta'])
    return ablegen(neu, N, c['hip'] * HH * [-1, 1, 1], c['fps'], c['loop'], c['wandert'], **m)

def gleichlauf(*ns):   # Laufschleifen auf gleichen Schritt drehen: Bild 0 = linker Fuß am weitesten vorn
    for k in ns:
        c = clips[k]; loc = [Ro.from_quat(c['q'][:, i]) for i in range(22)]; G = []
        for i in range(22): G.append(loc[i] if PAR[i] < 0 else G[PAR[i]] * loc[i])
        P = fk(G, c['hip'] * HH); d = P[:, I['L Foot'], 2] - P[:, I['R Foot'], 2]; o = int(np.argmax(d)); c['q'] = np.concatenate([c['q'][o:], c['q'][:o]]); c['hip'] = np.concatenate([c['hip'][o:], c['hip'][:o]])
        for i in range(1, len(c['q'])): f = (c['q'][i] * c['q'][i-1]).sum(-1) < 0; c['q'][i][f] *= -1
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bewegungen.py')).read())

if __name__ == '__main__':
    idx = {}; data = []; off = 0
    for k, c in clips.items():
        n = len(c['q']); x = np.concatenate([np.round(c['q'].reshape(n, 88) * 32767), np.round(np.clip(c['hip'], -3.2, 3.2) * 10000)], 1).astype('<i2'); data.append(x); idx[k] = dict(o=off, n=n, fps=round(float(c['fps']), 3), loop=c['loop'], w=c['wandert'], **c['meta']); off += x.size
    np.concatenate([d.ravel() for d in data]).tofile(OUT + 'anim.bin'); json.dump(idx, open(OUT + 'anim.json', 'w'), separators=(',', ':')); print(len(idx), 'Bewegungen', off * 2 // 1024, 'KB')
