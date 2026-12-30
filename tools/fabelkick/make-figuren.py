#!/usr/bin/env python3
"""FABELKICK – baut die Fabelwesen-Fußballer (assets/fig/*.glb).
Körper: Sportkörper aus Microsoft Rocketbox (MIT) mit Trikotärmeln und Stutzen, je Volk neu proportioniert.
Köpfe: „Rigged Monkey Warrior“ (Ar3Designer), „Orc Warrior“ (SamThePie), „Troll“ (SJunior3d) – CC BY 4.0, verändert; Elfen/Zwerge aus Rocketbox-Köpfen (MIT);
Drache eigenes Werk (als Abstandsfeld modelliert). Fell, Schuppen und Warzen werden berechnet.
  pip install bpy opencv-python-headless scipy scikit-image ; python3 tools/fabelkick/make-figuren.py [figur …]"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import *
from scipy.spatial import cKDTree
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); OUT = os.path.join(R, 'fabelkick/assets/fig/'); os.makedirs(OUT, exist_ok=True)
FIG = os.path.join(R, 'anmacha-funkparcours/assets/fig/')
BONES = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L Clavicle', 'L UpperArm', 'L Forearm', 'L Hand', 'R Clavicle', 'R UpperArm', 'R Forearm', 'R Hand', 'L Thigh', 'L Calf', 'L Foot', 'L Toe0', 'R Thigh', 'R Calf', 'R Foot', 'R Toe0', 'Tail0', 'Tail1', 'Tail2', 'Tail3']
PAR = [-1, 0, 1, 2, 3, 4, 4, 6, 7, 8, 4, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20, 0, 22, 23, 24]
PAR[6] = PAR[10] = 4   # Schlüsselbeine hängen wie in Rocketbox am Hals
BI = {b: i for i, b in enumerate(BONES)}
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# ---------------------------------------------------------------- Rauschen
_rng = np.random.default_rng(7); _perm = _rng.random((64, 64, 64)).astype('f4')
def noise(p):
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): r = r + _perm[(i[..., 0] + dx) & 63, (i[..., 1] + dy) & 63, (i[..., 2] + dz) & 63] * np.abs(1 - dx - f[..., 0]) * np.abs(1 - dy - f[..., 1]) * np.abs(1 - dz - f[..., 2])
    return r
def fbm(p, o=4):
    r = 0; a = .5
    for _ in range(o): r = r + a * noise(p); p = p * 2.03 + 17.1; a *= .5
    return r / (1 - .5 ** o)
def fell(P, D, dichte=420, laenge=36):   # Haarsträhnen entlang D
    D = nz(D); h = np.where(np.abs(D[..., 1:2]) < .9, [0, 1, 0], [1, 0, 0]); a = nz(np.cross(D, h)); b = np.cross(D, a); q = np.stack([(P * a).sum(-1), (P * b).sum(-1), (P * D).sum(-1)], -1)
    w = (fbm(P * 24, 2) - .5) * .012; q[..., 0] += w; return .62 * noise(q * [dichte, dichte, laenge]) + .38 * noise(q * [dichte * .4, dichte * .4, laenge * .5] + 9)
def schuppen(P, N, abst, seed=1):   # Voronoi auf der Oberfläche
    v = P.reshape(-1, 3); g = np.random.default_rng(seed); s = v[g.permutation(len(v))[:200000]]; key = np.floor(s / abst).astype(int); _, u = np.unique(key, axis=0, return_index=True); s = s[u]
    for _ in range(4):
        d, i = cKDTree(s).query(v[g.permutation(len(v))[:120000]]); 
        acc = np.zeros_like(s); n = np.zeros(len(s)); w = v[g.permutation(len(v))[:len(i)]]; d, i = cKDTree(s).query(w); np.add.at(acc, i, w); np.add.at(n, i, 1); m = n > 0; s[m] = acc[m] / n[m, None]
    d, i = cKDTree(s).query(v, k=2); e = (d[:, 1] - d[:, 0]) / abst; h = np.clip(e * 1.6, 0, 1) ** .6; return h.reshape(P.shape[:-1]), g.random(len(s))[i[:, 0]].reshape(P.shape[:-1])
def nrm_aus_hoehe(h, st, basis=None):
    gx = cv2.Sobel(h.astype('f4'), -1, 1, 0) * st; gy = cv2.Sobel(h.astype('f4'), -1, 0, 1) * st; n = np.dstack([-gx, gy, np.ones_like(h)]).astype('f4')
    if basis is not None: b = basis[:, :, 2::-1].astype('f4') / 127.5 - 1; n = np.dstack([n[..., 0] + b[..., 0], n[..., 1] + b[..., 1], n[..., 2] * np.maximum(b[..., 2], .2)])
    n = nz(n); return (n * .5 + .5)[:, :, ::-1] * 255
sr = lambda h: np.array([int(h[i:i+2], 16) for i in (5, 3, 1)], 'f4')   # '#rrggbb' → BGR
def mixc(a, b, t): return a + (b - a) * t[..., None]

# ---------------------------------------------------------------- Körper einlesen: 22 Knochen, entspannte Finger, Ärmel, Stutzen
class Koerper: pass
def clip(m, f, thr, above=False):
    """Netz an f = thr abschneiden (saubere Kante)"""
    s = (f - thr) * (1 if above else -1); ks = [k for k, v in m.items() if isinstance(v, np.ndarray) and k != 'idx']; V = {k: list(m[k]) for k in ks}; cache = {}; idx = []
    def cut(a, b):
        key = (min(a, b), max(a, b))
        if key not in cache:
            t = s[a] / (s[a] - s[b])
            for k in ks: V[k].append(m[k][a] if m[k].dtype.kind in 'iu' else m[k][a] * (1 - t) + m[k][b] * t)
            cache[key] = len(V['pos']) - 1
        return cache[key]
    for t in m['idx'].reshape(-1, 3):
        ins = [s[i] >= 0 for i in t]; n = sum(ins)
        if n == 3: idx += list(t)
        elif n in (1, 2):
            k = ins.index(True) if n == 1 else (ins.index(False) + 1) % 3; a, b, c = t[k], t[(k + 1) % 3], t[(k + 2) % 3]
            if n == 1: idx += [a, cut(a, b), cut(a, c)]
            else: x = cut(b, c); y = cut(a, c); idx += [a, b, x, a, x, y]
    r = {k: v for k, v in m.items() if not isinstance(v, np.ndarray)}; r.update({k: np.array(V[k]) for k in ks}); r['idx'] = np.array(idx); return sub(r, np.ones(len(idx) // 3, bool))
def join(ms):
    ks = [k for k in ms[0] if isinstance(ms[0][k], np.ndarray)]; o = 0; r = {k: [] for k in ks}
    for m in ms:
        for k in ks: r[k].append(m[k] + o if k == 'idx' else m[k])
        o += len(m['pos'])
    return {k: np.concatenate(v) for k, v in r.items()}
def lade_koerper():
    K = Koerper(); s = Src(FIG + 'body_m.glb'); p = s.prims()[0]; nm = p['names']; K.rest = [s.W[s.name['Bip01 ' + b]].copy() for b in BONES[:22]]
    # Finger leicht krümmen (Beugung um die lokale Z-Achse der Fingerknochen)
    M = {n: np.eye(4) for n in nm}
    for sd in 'LR':
        for f in range(5):
            for g in ('', '1', '2'):
                n = f'Bip01 {sd} Finger{f}{g}'; W = s.W[s.name[n]]; pn = s.J['nodes'][s.par[s.name[n]]]['name']; a = math.radians((14 if f == 0 else 24) * (1 if g else .8)); r = np.eye(4); r[:2, :2] = [[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]
                M[n] = M.get(pn, np.eye(4)) @ W @ r @ np.linalg.inv(W)
    MM = np.stack([M[n] for n in nm]); m4 = (MM[p['J']] * p['W'][..., None, None]).sum(1); pos = np.einsum('nij,nj->ni', m4[:, :3, :3], p['pos']) + m4[:, :3, 3]
    # Gewichte auf 22 Knochen zusammenfassen
    def ziel(n):
        b = n.replace('Bip01 ', '')
        if 'Finger' in b: return BI[b[0] + ' Hand']
        return BI[b] if b in BI else BI['Pelvis'] if b in ('Bip01', 'Footsteps') else BI['Head']
    z = np.array([ziel(n) for n in nm]); D = np.zeros((len(pos), 26)); 
    for k in range(4): np.add.at(D, (np.arange(len(pos)), z[p['J'][:, k]]), p['W'][:, k])
    K.tex = s.img(p['mat'])[:, :, :3]; K.nrm = s.img(p['mat'], 'n')[:, :, :3]
    b = dict(pos=pos, nor=normals(pos, p['idx']), uv=p['uv'], idx=p['idx'], D=D, org=p['pos'].copy(), part=np.zeros(len(pos)))
    # Armkoordinate u (0 = Schulter, 1 = Ellenbogen), Schuh-Maske über Höhe
    def armu(q): S = K.rest[BI['L UpperArm']][:3, 3]; E = K.rest[BI['L Forearm']][:3, 3]; d = E - S; x = q.copy(); x[:, 0] = np.abs(x[:, 0]); return ((x - S) @ d) / (d @ d)
    u = armu(b['org']); arm = b['D'][:, [7, 11]].sum(1) + b['D'][:, [8, 12]].sum(1) + b['D'][:, [6, 10]].sum(1); L = []
    # Ärmel: Schulter bis u = .78, aufgeweitet
    ar = clip({**b, 'u': np.where(np.abs(b['org'][:, 0]) > .17, u, 5.)}, np.where(np.abs(b['org'][:, 0]) > .165, u, 5.), .80); ar = clip(ar, np.where(ar['D'][:, [7, 11, 6, 10]].sum(1) > .25, 1., 0.), .5, True)
    un = normals(ar['pos'], ar['idx']); w = (.004 + .022 * ss(-.1, .8, ar['u'])) * ss(.165, .215, np.abs(ar['org'][:, 0])) - .0015; ar['pos'] = ar['pos'] + un * w[:, None]; ar['part'][:] = 1; ar['nor'] = normals(ar['pos'], ar['idx']); ar.pop('u')
    # Stutzen: Knöchel bis unter das Knie, mit Schienbeinschoner
    y = b['org'][:, 1]; st = clip(b, y, .425); st = clip(st, st['org'][:, 1], .085, True); un = normals(st['pos'], st['idx']); vorn = ss(.2, .9, un[:, 2]) * ss(.12, .2, st['org'][:, 1]) * (1 - ss(.36, .42, st['org'][:, 1])); st['pos'] = st['pos'] + un * (.006 + .006 * vorn + .004 * ss(.385, .40, st['org'][:, 1]))[:, None]; st['part'][:] = 2; st['nor'] = normals(st['pos'], st['idx'])
    K.m = join([b, ar, st]); K.nb = len(b['idx']) // 3
    # Kragenrand
    e = {}; 
    key = np.round(b['pos'] / 1e-5).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    for t in b['idx'].reshape(-1, 3):
        for i in range(3): a, c = inv[t[i]], inv[t[(i + 1) % 3]]; e[(min(a, c), max(a, c))] = e.get((min(a, c), max(a, c)), 0) + 1
    rv = {i for k, v in e.items() if v == 1 for i in k}; r = np.array([b['pos'][np.nonzero(inv == i)[0][0]] for i in rv]); K.kragen = r[r[:, 1] > 1.40]; return K

# ---------------------------------------------------------------- Proportionen: je Knochen (Länge, Dicke)
def proportion(K, prop, hoehe):
    S = {b: np.array([1., 1., 1.]) for b in BONES}
    for k, v in prop.items():
        for b in BONES:
            if b == k or b[2:] == k: S[b] = np.array([v[0], v[1], v[2] if len(v) > 2 else v[1]])
    RJ = [r[:3, :3] / np.linalg.norm(r[:3, :3], axis=0) for r in K.rest]; J0 = [r[:3, 3] for r in K.rest]; J1 = [None] * 26
    for i in range(22):
        p = PAR[i]
        J1[i] = J0[i].copy() if p < 0 else J1[p] + RJ[p] @ (S[BONES[p]] * (RJ[p].T @ (J0[i] - J0[p])))
    A = np.zeros((26, 3, 4))
    for i in range(22): L = RJ[i] @ np.diag(S[BONES[i]]) @ RJ[i].T; A[i, :, :3] = L; A[i, :, 3] = J1[i] - L @ J0[i]
    def wende(pos, D): m = np.einsum('nb,bij->nij', D, A); return np.einsum('nij,nj->ni', m[:, :, :3], pos) + m[:, :, 3]
    m = {k: v.copy() for k, v in K.m.items()}; m['pos'] = wende(m['pos'], m['D']); boden = m['pos'][:, 1].min(); kr = wende(K.kragen, np.eye(26)[np.full(len(K.kragen), 4)] * .5 + np.eye(26)[np.full(len(K.kragen), 3)] * .5)
    m['pos'][:, 1] -= boden; kr[:, 1] -= boden
    for i in range(22): J1[i] = J1[i] - [0, boden, 0]
    f = hoehe / 1.60 if hoehe else 1.   # Halsansatz auf Sollhöhe
    f = hoehe / J1[5][1]; m['pos'] *= f; kr *= f; J1 = [None if j is None else j * f for j in J1]; m['nor'] = normals(m['pos'], m['idx'])
    return m, J1, RJ, kr, f

# ---------------------------------------------------------------- Köpfe
def hals_passt(m, J, kr, kinn, dicke=1.):
    """Halsteil in den Kragen führen und Gewichte setzen"""
    c = kr.mean(0); rad = np.percentile(np.hypot(kr[:, 0] - c[0], kr[:, 2] - c[2]), 30); p = m['pos']; y0 = c[1] - .03; t = np.clip((kinn - p[:, 1]) / max(kinn - y0, .02), 0, 1.3); cz = J[5][2] + (c[2] - J[5][2]) * np.clip(t, 0, 1); d = np.hypot(p[:, 0], p[:, 2] - cz)
    mx = np.where(t > 0, 9 + (rad * .93 * dicke - 9) * ss(0, 1, np.minimum(t * 1.0, 1)) ** .06, 9.); k = np.minimum(1, mx / np.maximum(d, 1e-6)); hart = m.get('haar', np.zeros(len(p))) < .5; k = np.where(hart, k, 1)
    p[:, 0] *= k; p[:, 2] = cz + (p[:, 2] - cz) * k
    D = np.zeros((len(p), 26)); h = ss(J[4][1] + .3 * (J[5][1] - J[4][1]), J[5][1] + .025, p[:, 1]); vorn = m.get('starr', np.zeros(len(p))); h = np.maximum(h, vorn); n = ss(c[1] - .02, J[4][1] + .04, p[:, 1]); D[:, 5] = h; D[:, 4] = (1 - h) * n; D[:, 3] = (1 - h) * (1 - n); m['D'] = D; return m
def setze(p, von, nach, s, drehx=0.):
    q = (p - von) * s; c, d = math.cos(drehx), math.sin(drehx); q = np.stack([q[:, 0], q[:, 1] * c - q[:, 2] * d, q[:, 1] * d + q[:, 2] * c], 1); return q + nach
class Atlas:
    """mehrere Texturen nebeneinander: Haut links, Haar rechts"""
    def __init__(s, w=2, size=1024): s.c = np.zeros((size, size * w, 4), 'f4'); s.c[..., 3] = 255; s.n = np.zeros((size, size * w, 3), 'f4'); s.n[:] = [255, 127.5, 127.5]; s.k = size; s.w = w
    def put(s, i, m, c, n=None):
        k = s.k; c = cv2.resize(c.astype('f4'), (k, k), interpolation=cv2.INTER_AREA); s.c[:, i*k:(i+1)*k, :c.shape[2]] = c
        if n is not None: s.n[:, i*k:(i+1)*k] = cv2.resize(n.astype('f4')[:, :, :3], (k, k), interpolation=cv2.INTER_AREA)
        m['uv'] = np.clip(m['uv'], 0.001, .999); m['uv'] = np.stack([(m['uv'][:, 0] + i) / s.w, m['uv'][:, 1]], 1)
def haarfarbe(im, farbe, kontrast=1.):   # Haar/Fell umfärben, Zeichnung behalten
    g = im[:, :, :3].astype('f4').mean(2); w = im[:, :, 3] > 60 if im.shape[2] > 3 else np.ones(g.shape, bool); k = (g / max(np.median(g[w]), 1)) ** kontrast; o = im.astype('f4').copy(); o[:, :, :3] = np.clip(sr(farbe) * k[..., None], 0, 255); return o

def kopf_affe(K, J, kr, f, art):
    s = Src(R + '/riftzone/app/assets/figuren/sf/sf_wukong.glb'); q = s.prims()[0]; im = s.img(q['mat']).astype('f4'); nr = s.img(q['mat'], 'n'); m = dict(pos=q['pos'], uv=q['uv'], idx=q['idx']); hj = np.array([-.005, 1.541, .119])
    # ungenutzte Teile unten weg, Kopf leicht nach vorn neigen
    gr = dict(affe=1.02, gorilla=1.2, yeti=1.22)[art]; p = m['pos'] - hj; p[:, 0] += .0
    if art == 'gorilla':   # breiter Nacken, Scheitelkamm, tiefe Brauen, breite Schnauze
        kam = ss(.06, .16, p[:, 1]) * ss(.10, -.04, p[:, 2]) * ss(.07, .0, np.abs(p[:, 0])); p[:, 1] += kam * .045; mz = ss(.05, .1, p[:, 2]) * ss(.09, .02, p[:, 1]); p[:, 0] *= 1 + .22 * mz; p[:, 2] += .012 * mz; br = np.exp(-((p[:, 1] - .098) / .014) ** 2) * ss(.05, .09, p[:, 2]); p[:, 2] += br * .016; nk = ss(.04, -.10, p[:, 1]); p[:, 0] *= 1 + .16 * nk
    if art == 'yeti':
        mz = ss(.05, .1, p[:, 2]) * ss(.09, .02, p[:, 1]); p[:, 0] *= 1 + .16 * mz; wa = ss(.0, -.08, p[:, 1]); p[:, 0] *= 1 + .16 * wa; br = np.exp(-((p[:, 1] - .10) / .016) ** 2) * ss(.05, .09, p[:, 2]); p[:, 2] += br * .02
    if art == 'affe': ohr = ss(.082, .11, np.abs(p[:, 0])) * ss(-.02, .02, p[:, 1]) * ss(.12, .07, p[:, 1]); p[:, 0] += np.sign(p[:, 0]) * ohr * .022; p[:, 1] += ohr * .008
    m['pos'] = setze(p, np.zeros(3), np.array(J[5]) + [0, .004, .012], f * gr, .16)
    # Farbe: Gesichtshaut (rötlich/gesättigt) und Fell (hell, entsättigt) trennen
    h = cv2.cvtColor(im[:, :, :3].astype('u1'), cv2.COLOR_BGR2HSV).astype('f4'); sat = h[..., 1]; auge = ((h[..., 0] > 22) & (h[..., 0] < 45) & (sat > 110)).astype('f4'); auge = cv2.dilate(auge, np.ones((3, 3))); haut = cv2.GaussianBlur(((sat > 48) & (h[..., 0] < 22) | (h[..., 0] > 170) & (sat > 48)).astype('f4'), (0, 0), 1.6); haut = np.clip(haut * 1.3 - .1, 0, 1); g = im[:, :, :3].mean(2)
    fk, hk = dict(affe=('#6b4225', '#d9a277'), gorilla=('#24242a', '#5a5254'), yeti=('#eef4fb', '#7fa6cf'))[art]
    fell_ = sr(fk) * (np.clip(g / 205., .12, 1.35)[..., None] ** (1.0 if art == 'yeti' else 1.7)); hautc = sr(hk) * (np.clip(g / 175., .1, 1.45)[..., None] ** 1.05); c = fell_ * (1 - haut[..., None]) + hautc * haut[..., None]
    ac = dict(affe=im[:, :, :3] * [.35, .62, .95], gorilla=im[:, :, :3] * [.3, .5, .85], yeti=np.dstack([g * 1.35, g * 1.05, g * .35]))[art]; dunkel = (h[..., 2] < 45).astype('f4'); c = c * (1 - auge[..., None]) + ac * auge[..., None]
    a = Atlas(1); a.put(0, m, np.clip(c, 0, 255), nr); return [m], a, J[5][1] + .012 * f
def kopf_ork(K, J, kr, f, art):
    s = Src(R + '/riftzone/app/assets/figuren/sf/sf_ork.glb'); pr = s.prims(); im = s.img(pr[0]['mat']).astype('f4'); nr = s.img(pr[0]['mat'], 'n'); hj = np.array([-.013, 1.708, -.011]); ms = []
    for q in pr:
        if q['node'] in ('Object_44', 'Object_46', 'Object_52', 'Object_62', 'Object_68'): ms.append(dict(pos=q['pos'], uv=q['uv'], idx=q['idx'], fest=np.ones(len(q['pos']))))
        if q['node'] == 'Object_50':
            m = dict(pos=q['pos'], uv=q['uv'], idx=q['idx'], fest=np.zeros(len(q['pos']))); t = q['pos'][q['idx'].reshape(-1, 3)]; ms.append(sub(m, (t[:, :, 1].min(1) > 1.69) & (np.hypot(np.abs(t[:, :, 0]), (t[:, :, 2] - .02) * .9).max(1) < .275 - .10 * (t[:, :, 1].mean(1) < 1.80))))
    gross = simplify(ms[[len(x['idx']) for x in ms].index(max(len(x['idx']) for x in ms))], 4600); ms = [x if len(x['idx']) < 6000 else gross for x in ms]; m = join(ms); p = m['pos'] - [0.0, 1.80, .03]
    m['pos'] = setze(p, np.zeros(3), np.array(J[5]) + [0, .012 * f, .02], f * .74, .06); a = Atlas(1); g = im[:, :, :3]; hsv = cv2.cvtColor(g.astype('u1'), cv2.COLOR_BGR2HSV).astype('f4'); gr = ((hsv[..., 0] > 40) & (hsv[..., 0] < 95)).astype('f4'); gr = cv2.GaussianBlur(gr, (0, 0), 1.2)[..., None]; g2 = g * [.62, .86, .80] * 1.0; a.put(0, m, np.clip(g * (1 - gr) + g2 * gr, 0, 255), nr); return [m], a, J[5][1] - .035 * f
def kopf_troll(K, J, kr, f, art):
    s = Src(R + '/zotik/models/sf/m_troll.glb'); pr = s.prims(); hj = np.array([-.527, 169.7, 32.9]); ms = []; hair = None
    # der Vorlagen-Kopf ist nach vorn geneigt/gedreht: über die Augen ausrichten
    for q in pr:
        if q['mat']['name'] == 'troll_body_mat':
            t = q['pos'][q['idx'].reshape(-1, 3)]; keep = (t[:, :, 1].min(1) > 156) & (t[:, :, 2].min(1) > 12) & (np.abs(t[:, :, 0]).max(1) < 15); 
            if keep.any(): ms.append(sub(dict(pos=q['pos'], uv=q['uv'], idx=q['idx'], haar=np.zeros(len(q['pos'])), starr=np.zeros(len(q['pos']))), keep))
        if q['mat']['name'] == 'hair_mat': hair = dict(pos=q['pos'], uv=q['uv'], idx=q['idx'], haar=np.ones(len(q['pos'])), starr=np.ones(len(q['pos']))); him = s.img(q['mat'])
    m = join(ms); ct = np.array([-.6, 170.5, 33.]); sc = .0086 * f * 1.12; body = next(q for q in pr if q['mat']['name'] == 'troll_body_mat'); a = Atlas(2)
    for x in (m, hair): x['pos'] = setze(x['pos'], ct, np.array(J[5]) + [0, .055 * f, .015], sc, -.10)
    c = s.img(body['mat']).astype('f4')[:, :, :3]; c = np.clip(c * [1.02, 1.06, .98] * 1.15, 0, 255); a.put(0, m, c, s.img(body['mat'], 'n')); a.put(1, hair, haarfarbe(him, '#4d5a2c', 1.1), None); return [m, hair], a, J[5][1] + .02 * f
def rocket(n):
    s = Src(FIG + 'k_%s.glb' % n); q = s.prims(); h = q[0]; hj = s.W[s.name['Bip01 Head']][:3, 3]; r = dict(head=dict(pos=h['pos'] - hj, uv=h['uv'], idx=h['idx']), c=s.img(h['mat']).astype('f4')[:, :, :3], n=s.img(h['mat'], 'n'), hair=None)
    if len(q) > 1: r['hair'] = dict(pos=q[1]['pos'] - hj, uv=np.clip(q[1]['uv'], 0, 1), idx=q[1]['idx']); r['hc'] = s.img(q[1]['mat'])
    return r
def spitzohr(f, uvp, laenge=.125):
    """Elfenohr: gebogenes Blatt mit Mulde, Vorder- und Rückseite"""
    n, k = 14, 9; P = []; U = []; 
    for sd in (0, 1):
        for i in range(n):
            t = i / (n - 1); br = .030 * (math.sin(math.pi * min(1, .28 + t * .72)) ** .75) * (1 - t ** 5) + .001; c = np.array([.006 + .030 * t + .016 * t * t, .052 * t + .040 * t ** 2, -.052 * t - .022 * t * t]) * laenge / .125
            for q in range(k):
                v = q / (k - 1) * 2 - 1; mul = (1 - v * v) * .010 * (1 - t) ** .5; rand = .0025 * abs(v) ** 4; o = c + np.array([.35, .30, .88]) * 0 + np.array([0., -.55, .83]) * 0
                quer = nz(np.array([.10, -.70, -.70])); aus = nz(np.array([.92, .28, .30])); P.append(o + quer * v * br * -1 + aus * ((-mul + rand) if sd == 0 else (-mul * .6 - .0045 * (1 - v * v) - .001))); U.append([uvp[0] + (v * .5) * .03, uvp[1] + (t - .5) * .05])
    idx = []
    for sd in (0, 1):
        for i in range(n - 1):
            for q in range(k - 1): a = sd * n * k + i * k + q; b = a + k; z = [a, b, a + 1, a + 1, b, b + 1]; idx += z if sd == 0 else z[::-1]
    P = np.array(P) * f; idx = np.array(idx); N = normals(P, idx)
    if (N[n * k // 2] @ [1, 0, 0]) < 0: idx = idx.reshape(-1, 3)[:, ::-1].ravel()
    L = P * [-1, 1, 1]; return np.concatenate([P, L]), np.array(U + U), np.concatenate([idx, idx.reshape(-1, 3)[:, ::-1].ravel() + len(P)])
def kopf_elf(K, J, kr, f, art):
    n, haar = art.split(':'); r = rocket(n); a = Atlas(2); h = r['head']; p = h['pos']; sm = ss(.0, -.05, p[:, 1]) * ss(.05, .1, p[:, 2]); p[:, 0] *= 1 - .08 * sm
    band = p[(p[:, 1] > .035) & (p[:, 1] < .06) & (p[:, 2] < .03) & (p[:, 2] > -.03)]; mx = np.percentile(np.abs(band[:, 0]), 85); P, U, ix = spitzohr(1., (.40, .372)); side = np.sign(P[:, :1]); P = P + side * [mx - .017, 0, 0] + [0, .034, -.002]
    h = dict(pos=np.concatenate([p, P]), uv=np.concatenate([h['uv'], U]), idx=np.concatenate([h['idx'], ix + len(p)])); h['pos'] = h['pos'] * f * 1.02 + J[5]; h['haar'] = np.zeros(len(h['pos'])); h['starr'] = np.concatenate([np.zeros(len(p)), np.ones(len(P))]); ms = [h]; a.put(0, h, np.clip(r['c'] * [1.05, 1.03, 1.02], 0, 255), r['n'])
    if r['hair']: x = r['hair']; x['pos'] = x['pos'] * f * 1.02 + J[5]; x['haar'] = np.ones(len(x['pos'])); x['starr'] = ss(-.05, .0, (x['pos'][:, 1] - J[5][1])); a.put(1, x, r['hc'] if haar == '-' else haarfarbe(r['hc'], haar, .8), None); ms.append(x)
    return ms, a, J[5][1] - .01
def kopf_zwerg(K, J, kr, f, art):
    n, haar, bart = art.split(':'); r = rocket(n); a = Atlas(2); s = Src(R + '/zotik/models/sf/m_troll.glb'); hq = [q for q in s.prims() if q['mat']['name'] == 'hair_mat'][0]; ms = []
    g = 1.26 * f; p = r['head']['pos']; na = ss(.055, .1, p[:, 2]) * np.exp(-((p[:, 1] - .045) / .022) ** 2) * ss(.03, .0, np.abs(p[:, 0])); p[:, 2] += na * .016; p[:, 0] *= 1 + .5 * na; p[:, 0] *= 1.08; J = list(J); J[5] = J[5] - np.array([0, .05, -.012]); r['head']['pos'] = p * g + J[5]; ms.append({**r['head'], 'haar': np.zeros(len(p)), 'starr': np.zeros(len(p))}); a.put(0, ms[0], np.clip(r['c'] * [.96, .97, 1.05], 0, 255), r['n'])
    # Bart aus der Troll-Mähne (vorderer, unterer Teil) – vor Kinn und Wangen gesetzt
    q = hq['pos'] - [-.6, 170.5, 33.]; tr = hq['idx'].reshape(-1, 3); T = q[tr].mean(1); keep = (T[:, 1] < 4.5) & (T[:, 2] > 1.0); b = sub(dict(pos=q * .0086, uv=hq['uv'], idx=hq['idx']), keep); b['pos'] = setze(b['pos'], np.zeros(3), np.zeros(3), 1., -.10); bp = b['pos']; bp *= float(bart); bp[:, 0] *= .80; bp[:, 2] *= .92; b['pos'] = (bp + [0, .052, -.016]) * g + J[5]; b['haar'] = np.ones(len(bp)); b['starr'] = np.ones(len(bp)); him = haarfarbe(s.img(hq['mat']), haar, 1.0)
    a.put(1, b, him, None); ms.append(b); return ms, a, J[5][1] - .01
def kopf_drache(K, J, kr, f, art):
    from skimage.measure import marching_cubes
    N = 150; lo = np.array([-.20, -.16, -.26]); hi = np.array([.20, .30, .30]); sp = (hi - lo).max() / N; dim = np.ceil((hi - lo) / sp).astype(int) + 1; G = np.stack(np.meshgrid(*[lo[i] + np.arange(dim[i]) * sp for i in range(3)], indexing='ij'), -1).astype('f4'); X = G.copy(); X[..., 0] = np.abs(X[..., 0])
    def ell(c, r): q = (X - c) / r; k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)
    def cap(a, b, ra, rb): a, b = np.array(a, 'f4'), np.array(b, 'f4'); t = np.clip(((X - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(X - (a + t[..., None] * (b - a)), axis=-1) - (ra + (rb - ra) * t)
    def su(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
    def sd(a, b, k): h = np.clip(.5 - .5 * (a + b) / k, 0, 1); return a * (1 - h) - b * h + k * h * (1 - h)
    d = ell([0, .085, -.02], [.083, .088, .105]); d = su(d, cap([0, .062, .05], [0, .040, .175], .058, .034), .045); d = su(d, cap([.018, .066, .07], [.017, .050, .185], .030, .020), .02)   # Schädel, Schnauze
    d = su(d, cap([0, .008, .0], [0, .004, .150], .042, .024), .02); d = su(d, cap([.052, .035, .0], [.03, .010, .10], .030, .016), .03)   # Unterkiefer, Wangen
    d = su(d, cap([.066, .118, .07], [.074, .150, -.05], .013, .015), .018); d = su(d, cap([.030, .100, .110], [.068, .120, .062], .009, .014), .016)   # Brauen
    d = su(d, cap([0, -.15, -.055], [0, .03, -.03], .092, .072), .04)   # Hals
    maul = cap([0, .0235, .22], [0, .026, .10], .003, .003); q = X.copy(); m1 = np.maximum(np.abs(X[..., 1] - (.0265 - .10 * np.maximum(X[..., 2] - .11, 0) + .16 * np.maximum(X[..., 0] - .028, 0))) - .0028, -(X[..., 2] - .055)); d = sd(d, m1, .007)   # Maulspalte
    d = sd(d, np.linalg.norm((X - [.018, .060, .199]) / [.7, .8, 1.5], axis=-1) - .0062, .006)   # Nüstern
    d = sd(d, np.linalg.norm(X - np.array([.066, .101, .082]), axis=-1) - .0185, .010); auge = np.linalg.norm(X - np.array([.0575, .100, .074]), axis=-1) - .0195; d = np.minimum(d, auge)
    horn = []; 
    P0 = [([.050, .150, -.045], .021), ([.072, .195, -.100], .017), ([.092, .222, -.160], .011), ([.098, .262, -.205], .003)]
    for i in range(3): horn.append(cap(P0[i][0], P0[i + 1][0], P0[i][1], P0[i + 1][1]))
    for a, b, r in [([.075, .06, -.02], [.125, .055, -.075], .012), ([.070, .02, -.02], [.112, -.005, -.075], .010), ([.080, .10, -.04], [.130, .115, -.10], .011)]: horn.append(cap(a, b, r, .0015))
    for i in range(6): z = .035 - i * .032; y = .172 - .0045 * (i - 1.5) ** 2 - .03 * max(0, i - 3); horn.append(cap([0, y - .02, z], [0, y + .024, z - .030], .010, .0015))
    for z in (.10, .135, .165): horn.append(cap([.026 + (.165 - z) * .12, .030, z], [.0275 + (.165 - z) * .12, .012, z + .002], .0042, .0008))   # Zähne
    hz = horn[0]
    for h in horn[1:]: hz = np.minimum(hz, h)
    d = su(d, hz, .006); v, t, _, _ = marching_cubes(d, 0.); 
    from scipy.ndimage import map_coordinates
    smp = lambda F: map_coordinates(F, v.T, order=1); hw = smp(hz) ; aw = smp(auge); v = v * sp + lo; t = t[:, ::-1] if True else t; n = normals(v, t.ravel())
    if (n * (v - v.mean(0))).sum() < 0: t = t[:, ::-1]
    m = dict(pos=v.astype(float), uv=np.zeros((len(v), 2)), idx=t.ravel().astype(int), horn=(hw < .0015).astype(float), auge=(aw < .0012).astype(float)); m = simplify(m, 6400)
    import bpy; me = bpy.data.meshes.new('d'); me.from_pydata(m['pos'].tolist(), [], m['idx'].reshape(-1, 3).tolist()); ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.empty(len(me.loops) * 2, 'f4'); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); lv = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', lv); bpy.data.objects.remove(ob); kk = np.concatenate([lv[:, None], np.round(uv, 5)], 1); _, fi, iv = np.unique(kk, axis=0, return_index=True, return_inverse=True); m = {k: (x[lv[fi]] if k not in ('uv', 'idx') else x) for k, x in m.items() if isinstance(x, np.ndarray)}; m['uv'] = uv[fi].astype(float); m['idx'] = iv.ravel(); m['nor'] = normals(m['pos'], m['idx'])
    S = 1024; I, mk = raster(m['uv'], m['idx'], np.concatenate([m['pos'], m['nor'], m['horn'][:, None], m['auge'][:, None]], 1), S); I = pad(I, mk, 6); P = I[..., :3].astype(float); Nn = nz(I[..., 3:6]); ho = ss(.3, .7, I[..., 6]); au = ss(.4, .6, I[..., 7])
    sh, rnd = schuppen(P[mk], None, .0085); H = np.zeros((S, S)); H[mk] = sh; RR = np.zeros((S, S)); RR[mk] = rnd; bauch = ss(-.15, -.75, Nn[..., 1]); no = fbm(P * 30); c = mixc(np.tile(sr('#2f7d46'), (S, S, 1)), sr('#1c5a3a'), no); c = mixc(c, sr('#d8c98a'), bauch * .85); ruecken = ss(.13, .19, P[..., 1]); c = mixc(c, sr('#c2501c'), ruecken * .55); c *= (.45 + .6 * H + .22 * (RR - .5))[..., None]; c = mixc(c, sr('#5fae5a') * (.6 + .5 * H)[..., None], ss(.10, .20, P[..., 2]) * .35)
    rille = .75 + .35 * noise(P * 260); c = c * (1 - ho[..., None]) + (mixc(np.tile(sr('#3a2c22'), (S, S, 1)), sr('#d9c7a0'), np.clip(np.abs(P[..., 0]) * 7 + (P[..., 1] - .13) * 3, 0, 1)) * rille[..., None]) * ho[..., None]
    e = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1) - [.0575, .100, .074]; ax = nz(np.array([.70, .04, .71])); ei = e @ ax; ez = np.cross(ax, [0, 1, 0]); u = e @ nz(ez); w = e[..., 1]; rr = np.hypot(u, w); iris = ss(.0172, .0155, rr) * (ei > 0); pup = ss(.0032, .0022, np.abs(u) * .8 * (1 + (w / .013) ** 2 * 1.4)) * (ei > 0) * (rr < .0145); ec = mixc(np.tile(sr('#e9e2c8'), (S, S, 1)), sr('#ffb414'), iris); ec = mixc(ec, sr('#c23a06'), iris * ss(.006, .012, rr) * .8); ec = mixc(ec, sr('#100806'), pup); c = c * (1 - au[..., None]) + ec * au[..., None]
    H2 = H * (1 - ho) * (1 - au) + ho * rille; nr = nrm_aus_hoehe(cv2.GaussianBlur(H2.astype('f4'), (0, 0), .8), .42); m = {k: m[k] for k in ('pos', 'uv', 'idx')}
    m['pos'] = m['pos'] * f * 1.16 + np.array(J[5]) + [0, -.005, .0]; a = Atlas(1); a.put(0, m, np.clip(c, 0, 255), nr); return [m], a, J[5][1] - .035 * f

# ---------------------------------------------------------------- Hautbild des Körpers je Volk
def koerperhaut(K, art, farbe):
    b = K.m; S = 1024; n0 = K.nb * 3; ax = np.zeros((len(b['pos']), 3)); 
    for i in range(22): ax += b['D'][:, i:i+1] * (K.rest[i][:3, 0] / np.linalg.norm(K.rest[i][:3, 0]))
    I, mk = raster(b['uv'], b['idx'][:n0], np.concatenate([b['org'], b['nor'], ax], 1), S); I = pad(I, mk, 6); P = I[..., :3].astype(float); g = K.tex.astype('f4').mean(2); basis = K.nrm; basis = cv2.resize(basis, (S, S)); base = K.tex.astype('f4') / 190.
    schuh = P[..., 1] < .10; unten = P[..., 1]; c = None; nr = basis.astype('f4'); D = nz(I[..., 6:9].astype(float))
    if art == 'fell': st = fell(P, D); fl = fbm(P * 14, 3); hand = 0; c = sr(farbe) * (.42 + .95 * st)[..., None] * (.8 + .4 * fl)[..., None]; nr = nrm_aus_hoehe(st, 1.6, basis)
    elif art == 'schuppen': h, rn = schuppen(P[mk], None, .0125, 3); H = np.zeros((S, S)); H[mk] = h; Q = np.zeros((S, S)); Q[mk] = rn; c = mixc(np.tile(sr(farbe), (S, S, 1)), sr('#1c5a3a'), fbm(P * 12)); c = c * (.45 + .6 * H + .22 * (Q - .5))[..., None]; nr = nrm_aus_hoehe(cv2.GaussianBlur(H.astype('f4'), (0, 0), .9), 1.0, basis)
    elif art == 'rau': no = fbm(P * 18, 4); w = np.clip(fbm(P * 95, 2) - .58, 0, 1) * 5; adern = ss(.05, .0, np.abs(fbm(P * 9 + 3, 3) - .5)); c = np.clip(base, .4, 1.5) * sr(farbe) * (.68 + .62 * no)[..., None]; c = c * (1 - .10 * adern)[..., None]; nr = nrm_aus_hoehe((w * .5 + fbm(P * 160, 2) * .5).astype('f4'), 1.3, basis)
    else: c = np.clip(base, .4, 1.6) * sr(farbe)
    X_ = np.abs(P[..., 0]); stoff = np.maximum(np.maximum((X_ < .185) * (P[..., 1] > .93), (P[..., 1] > .555) * (P[..., 1] < .95) * (X_ < .26)), P[..., 1] < .10).astype('f4'); stoff = cv2.GaussianBlur(stoff, (0, 0), 1.)[..., None]; nr = nr * (1 - stoff) + basis.astype('f4') * stoff
    # Stoff und Schuhe behalten ihre Zeichnung als Graustufe (Farbe kommt im Spiel): Alphakanal = Stoff-Faltenbild
    out = np.dstack([np.clip(c, 0, 255), np.clip(g, 0, 255)]); return out, nr

def schwanz(J, RJ, f):
    """Drachenschwanz: vier Knochen, Stacheln oben"""
    pts = [np.array(J[0]) + np.array([0, .02, -.10]) * f]; d = [np.array(x, float) for x in ([0, -.42, -.9], [0, -.40, -.92], [0, -.12, -1.], [0, .22, -.97])]
    for x in d: pts.append(pts[-1] + nz(x) * .19 * f)
    n, k = 25, 12; ring = []; 
    for i in range(n):
        t = i / (n - 1) * 3.999; j = int(t); u = t - j; c = pts[j] * (1 - u) + pts[j + 1] * u; dr = nz(pts[min(j + 1, 4)] - pts[j]); up = nz(np.cross(dr, [1, 0, 0])); up = up if up[1] > 0 else -up; r = (.070 * (1 - t / 4) ** .8 + .006) * f; ring.append([c + (np.array([1, 0, 0]) * math.cos(a) + up * math.sin(a) * (1.35 if math.sin(a) > .95 and i % 2 == 0 else 1)) * r for a in np.arange(k + 1) / k * 2 * math.pi])
    pos = np.array(ring).reshape(-1, 3); idx = []; D = np.zeros((len(pos), 26)); uv = []
    for i in range(n):
        t = i / (n - 1) * 3.999
        for q in range(k + 1):
            v = i * (k + 1) + q; uv.append([q / k, i / (n - 1)]); j = int(t); u = t - j - .5; o = min(max(j + (1 if u > 0 else -1), 0), 3); w = abs(u) * .9; D[v, 22 + j] += 1 - w * .5 * (o != j); D[v, 22 + o] += w * .5 * (o != j)
            if i < n - 1 and q < k: a, b = v, v + k + 1; idx += [a, b, a + 1, a + 1, b, b + 1]
    D /= D.sum(1, keepdims=True); pos = np.array(pos); idx = np.array(idx); N = normals(pos, idx); 
    if (N[k // 4] @ [0, 1, 0]) < 0: idx = idx.reshape(-1, 3)[:, ::-1].ravel()
    S = 1024; I, mk = raster(np.array(uv) * [.5, 1.], idx, pos, S)
    return dict(pos=pos, uv=np.array(uv), idx=idx, D=D), pts

def hals(K, J, kr, f):
    c = kr.mean(0); r0 = np.percentile(np.hypot(kr[:, 0] - c[0], kr[:, 2] - c[2]), 25); a = np.array([0, c[1] - .05, c[2]]); b = np.array([0, J[5][1] + .035 * f, J[5][2] - .012 * f]); n, k = 6, 20; P = []; U = []; D = []
    # Hautstück vom Unterarm als Textur
    m = K.m; w = (m['part'] == 0) & (m['D'][:, BI['L Forearm']] > .8); uvc = np.median(m['uv'][w], 0)
    for i in range(n):
        t = i / (n - 1)
        for q in range(k + 1): w = q / k * 2 * math.pi; r = r0 * (1.0 - .20 * t); P.append(a + (b - a) * t + np.array([math.sin(w), 0, math.cos(w)]) * r); U.append(uvc + np.array([.045 * math.sin(w), .05 * (t - .5)])); d = np.zeros(26); d[3] = max(0, .9 - 1.8 * t); d[5] = max(0, 2 * t - 1); d[4] = 1 - d[3] - d[5]; D.append(d)
    idx = [v for i in range(n - 1) for q in range(k) for v in (lambda x: (x, x + 1, x + k + 1, x + 1, x + k + 2, x + k + 1))(i * (k + 1) + q)]; P = np.array(P); idx = np.array(idx); return dict(pos=P, nor=normals(P, idx), uv=np.array(U), idx=idx, D=np.array(D), zone=np.tile([0, 9., 0, 5.], (len(P), 1)))
def hoerner(J, f):
    P = []; idx = []; Z = []; n, k = 12, 10
    for sd in (-1, 1):
        for i in range(n):
            t = i / (n - 1); w = t * 2.3; c = np.array([sd * (.078 + .075 * math.sin(w)), .135 + .02 * t + .085 * (1 - math.cos(w)) * .8, -.01 - .02 * t]); tn = nz(np.array([sd * math.cos(w), .06 + .7 * math.sin(w), -.05])); e1 = nz(np.cross(tn, [0, 0, 1.])); e2 = np.cross(tn, e1); r = .026 * (1 - t) ** .8 + .0015; r *= 1 + .06 * math.sin(i * 3.1)
            for q in range(k + 1): a = q / k * 2 * math.pi; P.append((c + (e1 * math.cos(a) + e2 * math.sin(a)) * r) * f * 1.2 + J[5]); Z.append([t, 9., 0, 6.])
            if i < n - 1:
                for q in range(k): x = (0 if sd < 0 else n * (k + 1)) + i * (k + 1) + q; idx += [x, x + k + 1, x + 1, x + 1, x + k + 1, x + k + 2]
    P = np.array(P); idx = np.array(idx); N = normals(P, idx); D = np.zeros((len(P), 26)); D[:, 5] = 1
    m = dict(pos=P, nor=N, uv=np.zeros((len(P), 2)) + .5, idx=idx, D=D, zone=np.array(Z)); h = n * (k + 1)
    for o in (0, h):   # Außenseite prüfen
        ce = P[o:o + k].mean(0)
        if (N[o + 1] @ (P[o + 1] - ce)) < 0: t = idx.reshape(-1, 3); w = (t[:, 0] >= o) & (t[:, 0] < o + h); t[w] = t[w][:, ::-1]
    m['nor'] = normals(P, idx); return m

# ---------------------------------------------------------------- Zusammenbau
FIGUREN = {
  'affe':    dict(k=kopf_affe, a='affe', haut=('fell', '#6b4225'), h=1.46, p={'Thigh': (.90, .98), 'Calf': (.90, .95), 'UpperArm': (1.14, 1.0), 'Forearm': (1.18, 1.04), 'Hand': (1.12, 1.08), 'Spine2': (1., 1.06)}, pelz=.020),
  'gorilla': dict(k=kopf_affe, a='gorilla', haut=('fell', '#26262c'), h=1.60, p={'Pelvis': (1., 1.18), 'Spine': (1., 1.22), 'Spine1': (1.05, 1.30), 'Spine2': (1.05, 1.36), 'Neck': (.7, 1.35), 'Thigh': (.80, 1.24), 'Calf': (.80, 1.22), 'Foot': (1., 1.14), 'Clavicle': (1.12, 1.4), 'UpperArm': (1.14, 1.50), 'Forearm': (1.16, 1.52), 'Hand': (1.18, 1.36)}, pelz=.024),
  'yeti':    dict(k=kopf_affe, a='yeti', haut=('fell', '#e8eff8'), h=1.76, p={'Pelvis': (1., 1.20), 'Spine': (1., 1.24), 'Spine1': (1., 1.28), 'Spine2': (1., 1.30), 'Neck': (.8, 1.3), 'Thigh': (.92, 1.26), 'Calf': (.92, 1.32), 'Foot': (1.1, 1.25), 'Clavicle': (1.06, 1.3), 'UpperArm': (1.10, 1.42), 'Forearm': (1.12, 1.48), 'Hand': (1.2, 1.4)}, pelz=.042),
  'ork':     dict(k=kopf_ork, a='ork', haut=('rau', '#5f8a55'), h=1.68, p={'Pelvis': (1., 1.12), 'Spine': (1., 1.12), 'Spine1': (1., 1.20), 'Spine2': (1.02, 1.28), 'Neck': (.8, 1.4), 'Thigh': (.96, 1.20), 'Calf': (.96, 1.20), 'Foot': (1., 1.1), 'Clavicle': (1.10, 1.35), 'UpperArm': (1.02, 1.42), 'Forearm': (1.02, 1.42), 'Hand': (1.1, 1.22)}),
  'troll':   dict(k=kopf_troll, a='troll', haut=('rau', '#7b8474'), h=1.86, p={'Pelvis': (1., 1.24), 'Spine': (1., 1.30), 'Spine1': (1., 1.30), 'Spine2': (1., 1.32), 'Neck': (.8, 1.35), 'Thigh': (.90, 1.24), 'Calf': (.90, 1.26), 'Foot': (1.1, 1.25), 'Clavicle': (1.1, 1.3), 'UpperArm': (1.14, 1.34), 'Forearm': (1.16, 1.42), 'Hand': (1.25, 1.42)}),
  'drache':  dict(k=kopf_drache, a='drache', haut=('schuppen', '#2f7d46'), h=1.60, p={'Spine2': (1., 1.06), 'Neck': (1.1, 1.1), 'Clavicle': (1.04, 1.1), 'UpperArm': (1., 1.08), 'Forearm': (1., 1.10), 'Hand': (1.12, 1.1), 'Thigh': (1., 1.06), 'Calf': (1., 1.04)}, schwanz=True),
}
for i, (h, c, t) in enumerate([('m03', '-', '#f0c4a4'), ('w06', '-', '#e6b794'), ('w04', '-', '#e9bd9b'), ('w15', '-', '#ecc0a0')]): FIGUREN['elf%d' % (i + 1)] = dict(k=kopf_elf, a=h + ':' + c, haut=('haut', t), h=1.70 if h[0] == 'm' else 1.64, p={'Spine': (1.03, .88), 'Spine1': (1.03, .90), 'Spine2': (1.02, .93), 'Pelvis': (1., .92), 'Clavicle': (.95, .95), 'UpperArm': (1.03, .90), 'Forearm': (1.03, .92), 'Hand': (1.06, .95), 'Thigh': (1.05, .92), 'Calf': (1.05, .93)})
for i, (h, c, b, t) in enumerate([('marco', '#8a4a22', '1.22', '#dba486'), ('andy', '#a89f92', '1.34', '#e0aa8c'), ('m29', '#2e211a', '1.26', '#cf987a')]): FIGUREN['zwerg%d' % (i + 1)] = dict(k=kopf_zwerg, a=h + ':' + c + ':' + b, haut=('haut', t), h=1.17, p={'Pelvis': (1., 1.34), 'Spine': (.86, 1.38), 'Spine1': (.86, 1.40), 'Spine2': (.88, 1.40), 'Neck': (.7, 1.3), 'Clavicle': (1.15, 1.35), 'UpperArm': (.90, 1.52), 'Forearm': (.90, 1.52), 'Hand': (1.2, 1.4), 'Thigh': (.62, 1.36), 'Calf': (.62, 1.40), 'Foot': (.9, 1.3)})
FIGUREN['schiri'] = dict(k=lambda *a: kopf_elf(*a) if False else kopf_mensch(*a), a='m23', haut=('haut', '#7a5039'), h=1.60, p={})
def kopf_mensch(K, J, kr, f, art):
    r = rocket(art); a = Atlas(1); m = r['head']; m['pos'] = m['pos'] * f + J[5]; a.put(0, m, r['c'], r['n']); return [m], a, J[5][1] - .01

def baue(K, name):
    F = FIGUREN[name]; body, J, RJ, kr, f = proportion(K, F['p'], F['h']); ms, at, kinn = F['k'](K, J, kr, f, F['a']); o = Out(); teile = []
    n = len(body['pos']); body['zone'] = np.concatenate([body['org'], body['part'][:, None]], 1)   # Lage im Urkörper + Teil (0 Körper, 1 Ärmel, 2 Stutzen)
    for m in ms:
        m.setdefault('haar', np.zeros(len(m['pos']))); hals_passt(m, J, kr, kinn, 1.0); m['nor'] = normals(m['pos'], m['idx']); hr = m['haar'].mean() > .5
        if hr:   # Haarkarten: Normalen rund um den Kopf, beidseitig
            c = np.array(J[5]) + [0, .07 * f, .0]; m['nor'] = nz(nz(m['pos'] - c) * .75 + m['nor'] * .25); r = {k: v.copy() for k, v in m.items() if isinstance(v, np.ndarray)}; r['idx'] = r['idx'].reshape(-1, 3)[:, ::-1].ravel(); m = join([{k: v for k, v in m.items() if isinstance(v, np.ndarray)}, r])
        k = len(m['pos']); teile.append(dict(pos=m['pos'], nor=m['nor'], uv=m['uv'], idx=m['idx'], D=m['D'], zone=np.tile([0, 9., 0, 4. if hr else 3.], (k, 1))))
    if name != 'schiri' and name[:3] != 'elf': teile.append(hals(K, J, kr, f))
    if name == 'yeti': teile.append(hoerner(J, f))
    haut, nr = koerperhaut(K, *F['haut'])
    if F.get('schwanz'):
        t, pts = schwanz(J, RJ, f); t['nor'] = normals(t['pos'], t['idx']); t['uv'] = np.stack([.02 + .03 * t['uv'][:, 0], .2 + .1 * t['uv'][:, 1]], 1); t['zone'] = np.tile([0, 9., 0, 5.], (len(t['pos']), 1)); teile.append(t)
        for i in range(4): J[22 + i] = pts[i]; RJ.append(np.eye(3))
    ks = ('pos', 'nor', 'uv', 'idx', 'D', 'zone'); lod = [join([{k: body[k] for k in ks}] + teile)]
    # Fernstufen: getrennt vereinfacht, damit Trikot-Teile und Haare nicht verkleben
    for q, hq in ((.42, .30), (.14, .11)):
        b = [sub(body, np.arange(len(body['idx']) // 3) < K.nb), sub(body, np.arange(len(body['idx']) // 3) >= K.nb)]; b = [simplify({k: x[k] for k in ks}, int(len(x['idx']) / 3 * q)) for x in b]
        lod.append(join([{k: x[k] for k in ks} for x in b + [simplify(x, max(60, int(len(x['idx']) / 3 * (hq if x['zone'][0, 3] == 3 else max(q, .5))))) if x['zone'][0, 3] != 4 else x for x in teile]]))
    nj = 26 if F.get('schwanz') else 22; o.J['nodes'] = [dict(name=BONES[i].replace(' ', '_')) for i in range(nj)]; ib = []
    for i in range(nj):
        W = np.eye(4); W[:3, :3] = RJ[i]; W[:3, 3] = J[i]; ib.append(np.linalg.inv(W).T.ravel()); p = PAR[i]; L = W if p < 0 else np.linalg.inv(np.block([[RJ[p], np.array(J[p])[:, None]], [np.zeros((1, 3)), np.ones((1, 1))]])) @ W
        from scipy.spatial.transform import Rotation as Ro; o.J['nodes'][i].update(translation=L[:3, 3].tolist(), rotation=Ro.from_matrix(L[:3, :3]).as_quat().tolist())
        if p >= 0: o.J['nodes'][p].setdefault('children', []).append(i)
    o.J['skins'] = [dict(joints=list(range(nj)), inverseBindMatrices=o.acc(np.array(ib, '<f4'), 5126, 'MAT4'))]
    txt = [o.tex(haut, 86), o.tex(nr, 82), o.tex(at.c, 88), o.tex(cv2.resize(at.n, (at.k * at.w // 2, at.k // 2), interpolation=cv2.INTER_AREA), 82)]
    o.J['materials'] = [dict(name='koerper', pbrMetallicRoughness=dict(baseColorTexture=dict(index=txt[0]), metallicFactor=0, roughnessFactor=.7), normalTexture=dict(index=txt[1])), dict(name='kopf', pbrMetallicRoughness=dict(baseColorTexture=dict(index=txt[2]), metallicFactor=0, roughnessFactor=.6), normalTexture=dict(index=txt[3]))]
    for l, m in enumerate(lod):
        D = m['D']; ix = np.argsort(-D, 1)[:, :4]; w = np.take_along_axis(D, ix, 1); m['J'] = ix; m['W'] = w / w.sum(1, keepdims=True); o.J['meshes'].append(dict(name='lod%d' % l, primitives=[o.prim(m, 0)])); o.J['nodes'].append(dict(name='lod%d' % l, mesh=l, skin=0)); o.J['scenes'][0]['nodes'].append(nj + l)
    o.J['meshes'][0]['primitives'][0]['material'] = 0; o.J['nodes'].append(dict(name='kopfmat', mesh=len(o.J['meshes']))); tri = dict(pos=np.zeros((3, 3)), nor=np.zeros((3, 3)) + [0, 1, 0], uv=np.zeros((3, 2)), J=np.zeros((3, 4), int), W=np.tile([1., 0, 0, 0], (3, 1)), idx=np.array([0, 1, 2])); o.J['meshes'].append(dict(name='kopfmat', primitives=[o.prim(tri, 1)])); o.J['scenes'][0]['nodes'].append(len(o.J['nodes']) - 1)
    o.J['scenes'][0]['nodes'].append(0); o.J['nodes'][0]['extras'] = dict(huefte=float(J[0][1]), kopf=float(J[5][1]), pelz=F.get('pelz', 0), f=float(f)); print([len(m['idx']) // 3 for m in lod], end=' '); o.save(OUT + name + '.glb')

if __name__ == '__main__':
    K = lade_koerper()
    for n in (sys.argv[1:] or FIGUREN): baue(K, n)
