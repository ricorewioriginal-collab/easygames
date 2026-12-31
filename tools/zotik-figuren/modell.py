"""Weich modellierte Tiere und Wesen aus Rundformen: Kapseln und Ellipsoide verschmelzen zu einer glatten Haut (Abstandsfeld, Marching Cubes), danach ausgedünnt.
Jedes Teil hat einen Drehpunkt (Rumpf b, Kopf k, Beine 0–3, Schwanz s, Flügel f0/f1 …), im Spiel dreht tierfig.js diese Teile. Maße in Metern, y oben, z vorn.
Kleine feste Teile (Augen, Zähne, Streifen, Schmuck: t=0 und k bis .012) werden als eigene scharf begrenzte Körper dazugesetzt.
Punktfarben: feste Farbe, dazu (Anteil der Gegnerfarbe, Leuchten): Aussehen = Farbe + Anteil · Gegnerfarbe. Braucht scikit-image und fast-simplification."""
import json, math, struct, numpy as np
from skimage.measure import marching_cubes
import fast_simplification
def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def dreh(a):
    x, y, z = a; cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
class Teil:
    def __init__(s, pivot, tris, fein): s.p = np.array(pivot, float); s.tris = tris; s.fein = fein; s.L = []; s.X = []
    def _dazu(s, f, lo, hi, col, t, g, k, m, weg):
        s.L.append((f, np.array(lo), np.array(hi), lin(col), t, g, k, weg))
        if m: s.L.append((lambda P, f=f: f(P * [-1, 1, 1]), np.array([-hi[0], lo[1], lo[2]]), np.array([-lo[0], hi[1], hi[2]]), lin(col), t, g, k, weg))
        return s
    def haut(s, a, P, col, g=0, dicke=.012, bogen=.16):
        """Flughaut: Fächer von a zu den Punkten P, Rand zwischen den Fingern eingezogen, beidseitig"""
        a = np.array(a, float)
        for p, q in zip(P, P[1:]):
            p, q = np.array(p, float), np.array(q, float); n = 6; U = np.linspace(0, 1, n + 1); R = np.array([p * (1 - u) + q * u + (a - (p + q) / 2) * bogen * 4 * u * (1 - u) for u in U]); nn = np.cross(p - a, q - a); nn /= np.linalg.norm(nn)
            for v in (1, -1): V = np.concatenate([a[None], R]) + nn * v * dicke; F = np.array([(0, i + 1, i + 2) if v > 0 else (0, i + 2, i + 1) for i in range(n)]); s.X.append((V, np.tile(nn * v, (n + 2, 1)), F, lin(col), g))
        return s
    def _koerper(s, V, N, n, h, col, g, m):
        N = N / np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True)); F = np.array([f for j in range(h - 1) for i in range(n) for f in ((j * n + i, j * n + (i + 1) % n, (j + 1) * n + i), (j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))])
        f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F[(f * f).sum(1) > 1e-20]; f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        if (f * N[F].sum(1)).sum() < 0: F = F[:, ::-1]
        s.X.append((V, N, F, lin(col), g))
        if m: s.X.append((V * [-1, 1, 1], N * [-1, 1, 1], F[:, ::-1], lin(col), g))
        return s
    def kap(s, a, b, r, q=None, col='#ffffff', t=1, g=0, k=.05, m=False, weg=False):   # Kapsel von a nach b, Halbmesser r nach q
        a, b = np.array(a, float), np.array(b, float); q = r if q is None else q; d = b - a; l = max(1e-9, d @ d)
        if t == 0 and k <= .0121 and not weg:
            u = d / math.sqrt(l); e = np.cross(u, [1, 0, 0] if abs(u[0]) < .8 else [0, 0, 1]); e /= np.linalg.norm(e); h = np.cross(u, e); n = 7 if max(r, q) < .05 else 14; w = np.arange(n) * 2 * np.pi / n; ri = e * np.cos(w)[:, None] + h * np.sin(w)[:, None]
            K = [(a - u * r, .0, -u), (a - u * r * .6, r * .8, -u * .8), (a, r, 0 * u), (b, q, 0 * u), (b + u * q * .6, q * .8, u * .8), (b + u * q, .0, u)]; return s._koerper(np.concatenate([p + ri * z for p, z, _ in K]), np.concatenate([ri * .6 + v for _, _, v in K]), n, 6, col, g, m)
        def f(P): h = np.clip((P - a) @ d / l, 0, 1); return np.linalg.norm(P - a - h[:, None] * d, axis=1) - (r + (q - r) * h)
        R = max(r, q); return s._dazu(f, np.minimum(a, b) - R, np.maximum(a, b) + R, col, t, g, k, m, weg)
    def ell(s, c, r, rot=None, **o):   # Ellipsoid
        c = np.array(c, float); r = np.array(r if np.ndim(r) else (r, r, r), float); M = dreh(rot) if rot else np.eye(3); R = np.abs(M) @ r
        if o.get('t', 1) == 0 and o.get('k', .05) <= .0121 and not o.get('weg'):
            n, h = (12, 8) if max(r) < .12 else (12, 7) if max(r) < .2 and min(r) < .05 else (22, 13); w = np.arange(n) * 2 * np.pi / n; E = np.concatenate([np.stack([np.sin(q) * np.cos(w), np.full(n, np.cos(q)), np.sin(q) * np.sin(w)], 1) for q in np.linspace(0, np.pi, h)]); N = E / r; return s._koerper(c + (E * r) @ M.T, N @ M.T, n, h, o.get('col', '#ffffff'), o.get('g', 0), o.get('m', False))
        def f(P): q = (P - c) @ M; a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / r ** 2, axis=1); return a * (a - 1) / np.maximum(b, 1e-6)
        return s._dazu(f, c - R, c + R, o.get('col', '#ffffff'), o.get('t', 1), o.get('g', 0), o.get('k', .05), o.get('m', False), o.get('weg', False))
    def zug(s, P, r0, r1, **o):   # Kette weicher Kapseln (Hals, Schwanz, Geweih, Ranke)
        n = len(P) - 1; [s.kap(P[i], P[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, **o) for i in range(n)]; return s
    def feld(s, P):
        d = np.full(len(P), 9.)
        for f, _, _, _, _, _, k, weg in s.L:
            e = f(P)
            if weg: h = np.clip(.5 - .5 * (d + e) / k, 0, 1); d = d + (-e - d) * h + k * h * (1 - h)
            else: h = np.clip(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h)
        return d
    def farbe(s, P):
        D = np.stack([(np.abs(f(P)) if weg else f(P)) - (.012 if g or not t else 0) for f, _, _, _, t, g, _, weg in s.L], 1); W = np.exp(-(D - D.min(1, keepdims=True)) / .008); W /= W.sum(1, keepdims=True)
        return W @ np.array([q[3] * (1 - q[4]) for q in s.L]), W @ np.array([(q[4] * q[3].mean() ** .7, q[5]) for q in s.L], float)
    def netz(s):
        Q = [s._haut()] if s.L else []; Q += [(V - s.p, N, np.tile(c, (len(V), 1)) * (.8 + .2 * N[:, 1:2]), np.tile([0., g], (len(V), 1)), F) for V, N, F, c, g in s.X]; n = np.cumsum([0] + [len(q[0]) for q in Q]); return [np.concatenate([q[i] for q in Q]) for i in range(4)] + [np.concatenate([q[4] + n[i] for i, q in enumerate(Q)])]
    def _haut(s):
        lo = np.min([q[1] for q in s.L if not q[7]], 0) - .06; hi = np.max([q[2] for q in s.L if not q[7]], 0) + .06; h = max(s.fein, ((hi - lo).prod() / 1.6e6) ** (1 / 3)); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]
        G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = np.concatenate([s.feld(q) for q in np.array_split(G, max(1, len(G) // 300000))]).reshape(n); V, F, _, _ = marching_cubes(D, 0); V = V * h + lo
        if len(F) > s.tris: V, F = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_count=s.tris)
        V = V.astype(float); e = h * .6
        def nrm(V): N = np.stack([s.feld(V + e * np.eye(3)[i]) - s.feld(V - e * np.eye(3)[i]) for i in range(3)], 1); return N / np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))
        N = nrm(V); V = V - N * np.clip(s.feld(V), -h, h)[:, None]; N = nrm(V); C, T = s.farbe(V); ao = np.clip(s.feld(V + N * .11) / .11, 0, 1) * .6 + np.clip(s.feld(V + N * .3) / .3, 0, 1) * .4
        w = np.sin(V[:, 0] * 41 + 2 * np.sin(V[:, 1] * 19)) * np.sin(V[:, 1] * 33 + V[:, 2] * 9) * np.sin(V[:, 2] * 37); ab = ((.52 + .48 * ao) * (1 + .1 * w) * (.93 + .07 * N[:, 1]))[:, None] ** (1 - T[:, 1:]); C = C * ab; T = np.c_[T[:, :1] * ab, T[:, 1:]]; f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        if (f * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
        return V - s.p, N, np.clip(C, 0, 1), np.clip(T, 0, 1), F
class Wesen:
    def __init__(s, name): s.n = name; s.T = {}
    def teil(s, n, pivot=(0, 0, 0), tris=1200, fein=.022): s.T[n] = Teil(pivot, tris, fein); return s.T[n]
def schreiben(W, out):
    B = bytearray(); V = []; A = []; M = []; N = []; ges = 0
    def neu(x, ct, ty, nm=False, idx=False, st=0, **o): V.append({'buffer': 0, 'byteOffset': len(B), 'byteLength': x.nbytes, 'target': 34963 if idx else 34962, **({'byteStride': st} if st else {})}); B.extend(x.tobytes()); B.extend(b'\0' * (-len(B) % 4)); A.append({'bufferView': len(V) - 1, 'componentType': ct, 'count': len(x), 'type': ty, **({'normalized': True} if nm else {}), **o}); return len(A) - 1
    pad = lambda x: np.concatenate([x, np.zeros((len(x), 1), x.dtype)], 1)
    for w in W:
        n0 = 0
        for n, t in w.T.items():
            P, No, C, T, F = t.netz(); S = float(np.abs(P).max()); q = np.round(P / S * 32767).astype(np.int16); n0 += len(F)
            at = {'POSITION': neu(pad(q), 5122, 'VEC3', True, st=8, min=q.min(0).tolist(), max=q.max(0).tolist()), 'NORMAL': neu(pad(np.round(No * 127).astype(np.int8)), 5120, 'VEC3', True, st=4), 'COLOR_0': neu(pad(np.round(np.sqrt(C) * 255).astype(np.uint8)), 5121, 'VEC4', True, st=4), '_TG': neu(np.concatenate([np.round(T * 255), np.zeros((len(T), 2))], 1).astype(np.uint8), 5121, 'VEC4', True, st=4)}
            f = getattr(w, 'f', 1); M.append({'primitives': [{'attributes': at, 'indices': neu(F.astype(np.uint16).reshape(-1, 1), 5123, 'SCALAR', idx=True)}]}); N.append({'mesh': len(M) - 1, 'name': w.n + '|' + n, 'translation': (t.p * f).tolist(), 'scale': [S * f] * 3})
        print(w.n, n0, 'Dreiecke'); ges += n0
    J = {'asset': {'version': '2.0', 'generator': 'zotik modell.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': list(range(len(N)))}], 'nodes': N, 'meshes': M, 'accessors': A, 'bufferViews': V, 'buffers': [{'byteLength': len(B)}]}
    s = json.dumps(J, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4); open(out, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(s) + len(B)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(B), 0x004E4942) + bytes(B)); print(out, ges, 'Dreiecke', (28 + len(s) + len(B)) // 1024, 'KB')
