"""Pestwacht · Kleidung und Rüstung: Hüllen um den Körper, Röcke, Umhänge, Platten, Waffen. Alles eigene Formen."""
import numpy as np
from koerper import *

rng = np.random.default_rng(7)
def kr(a, b): return a[0] * b[1] - a[1] * b[0]
def nrm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def tris(q): return np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]) if q.shape[1] == 4 else q
def vnormals(V, T):
    n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
    for k in range(3): np.add.at(n, T[:, k], f)
    return nrm(n)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

class Part:
    """V Punkte, T Dreiecke, U UV je Punkt (0..1), W Gewichte, mat Werkstoff, size Kantenlänge im Atlas (Anteil)"""
    def __init__(s, V, T, U, W, mat, area=1.0, N=None, **o): s.V, s.T, s.U, s.W, s.mat, s.area, s.N, s.o = np.asarray(V, float), np.asarray(T, int), np.asarray(U, float), W, mat, area, N, o

def bw(n, **k):
    w = np.zeros((n, len(BONES)))
    for b, v in k.items(): w[:, BI[b.replace('_L', '.L').replace('_R', '.R')]] = v
    return w / np.maximum(w.sum(1, keepdims=True), 1e-9)

class Koerper:
    def __init__(s, **kw):
        s.P = shape(**kw); s.J = joints(s.P); s.F = FV; s.N = vnormals(s.P, tris(FV)); s.g = kw.get('g', 'male')
        # Nachbarn für Glättung
        e = np.concatenate([FV[:, [0, 1]], FV[:, [1, 2]], FV[:, [2, 3]], FV[:, [3, 0]]]); s.E = np.unique(np.sort(e, 1), axis=0)
        s.dom = W.argmax(1)
    def along(s, a, b):
        A, B = s.J[a], s.J[b]; d = B - A; return ((s.P - A) @ d) / (d @ d)
    def smooth(s, V, mask, it):
        E = s.E[mask[s.E].all(1)]; V = V.copy(); c = np.zeros(NV); np.add.at(c, E[:, 0], 1); np.add.at(c, E[:, 1], 1); k = c > 0
        for _ in range(it):
            q = np.zeros_like(V); np.add.at(q, E[:, 0], V[E[:, 1]]); np.add.at(q, E[:, 1], V[E[:, 0]]); V[k] = V[k] * .4 + q[k] / c[k, None] * .6
        return V

    def shell(s, mask, off, mat, smooth=0, lip=.12, noise=None, area=1.0, uvbox=None, minoff=None, **o):
        """Hülle aus Körperflächen: mask je Punkt, off Abstand (dm; Zahl oder je Punkt)"""
        off = np.broadcast_to(np.asarray(off, float), (NV,)); V = s.P + s.N * off[:, None]
        if smooth: V = s.smooth(V, mask, smooth)
        # nie unter die Haut
        mo = off * .55 if minoff is None else np.broadcast_to(np.asarray(minoff, float), (NV,)); d = ((V - s.P) * s.N).sum(1); V = V + s.N * np.maximum(0, mo - d)[:, None]
        if smooth > 9: V = s.smooth(V, mask, 4); d = ((V - s.P) * s.N).sum(1); V = V + s.N * np.maximum(0, .06 - d)[:, None]
        if noise is not None: V = V + s.N * noise[:, None]
        sel = mask[FV].all(1); return s._cut(V, sel, mat, lip, area, **o)

    def _cut(s, V, sel, mat, lip, area, **o):
        fv, fu = FV[sel], FU[sel]
        # Ecken nach (Punkt, UV) trennen
        key, inv = np.unique(np.stack([fv.ravel(), fu.ravel()], 1), axis=0, return_inverse=True); q = inv.reshape(-1, 4)
        v, u = V[key[:, 0]], UV[key[:, 1]].copy(); w = W[key[:, 0]]; N = vnormals(V, tris(fv))[key[:, 0]]; T = tris(q)
        if lip:
            e = np.concatenate([fv[:, [0, 1]], fv[:, [1, 2]], fv[:, [2, 3]], fv[:, [3, 0]]]); ei = np.concatenate([q[:, [0, 1]], q[:, [1, 2]], q[:, [2, 3]], q[:, [3, 0]]])
            _, i, c = np.unique(np.sort(e, 1), axis=0, return_index=True, return_counts=True); b = ei[i[c == 1]]; bv = e[i[c == 1]]
            n0 = len(v); a = V[bv[:, 0]]; bb = V[bv[:, 1]]; ia = a - s.N[bv[:, 0]] * lip; ib = bb - s.N[bv[:, 1]] * lip; m = len(b)
            v = np.concatenate([v, a, bb, ib, ia]); u = np.concatenate([u, u[b[:, 0]], u[b[:, 1]], u[b[:, 1]], u[b[:, 0]]]); w = np.concatenate([w, W[bv[:, 0]], W[bv[:, 1]], W[bv[:, 1]], W[bv[:, 0]]])
            r = np.arange(m); T = np.concatenate([T, np.stack([n0 + r + m, n0 + r, n0 + r + 2 * m], 1), np.stack([n0 + r, n0 + r + 3 * m, n0 + r + 2 * m], 1)])
            f = nrm(np.cross(ib - a, bb - a)); f = -f; N = np.concatenate([N, f, f, f, f])
        lo, hi = u.min(0), u.max(0); u = (u - lo) / (hi - lo); return Part(v, T, u, w, mat, area, N, asp=(hi - lo)[0] / (hi - lo)[1], **o)

    def skirt(s, y0, y1, mat, ease=.18, flare=.25, folds=9, amp=.1, seg=48, rows=9, open=0, area=1.0, thick=.1, hem=0, **o):
        """Rock/Tunika-Schoß: Ringe um Becken und Beine; open = halber Winkel des vorderen Schlitzes"""
        body = np.where((W[:, [BI[b] for b in ('hips', 'spine', 'chest', 'upleg.L', 'upleg.R', 'loleg.L', 'loleg.R')]].sum(1) > .6))[0]; Q = s.P[body]
        th = np.linspace(np.pi / 2 + open, np.pi / 2 + 2 * np.pi - open, seg + 1); dirs = np.stack([np.cos(th), np.sin(th)], 1)
        ys = np.linspace(y0, y1, rows); cz = s.J['hips'][2]; rad = []
        for y in ys:
            k = abs(Q[:, 1] - y) < .35; p = Q[k][:, [0, 2]] - [0, cz]; h = (p @ dirs.T).max(0) if k.any() else rad[-1]
            # Radius der konvexen Hülle in Richtung θ
            c = dirs @ dirs.T; rr = np.where(c > .2, h[None, :] / np.maximum(c, .2), 99).min(1); rad.append(rr)
        rad = np.array(rad); rad = np.maximum.accumulate(rad * np.linspace(1, .9, rows)[:, None], 0)
        t = np.linspace(0, 1, rows)[:, None]; ph = np.cumsum(rng.uniform(.6, 1.4, seg + 1)); ph = ph / ph[-1] * 2 * np.pi * folds
        r = rad + ease + flare * t + amp * sm(.05, .8, t) * (np.sin(ph)[None] + .4 * np.sin(ph * 1.7 + 1)[None])
        yy = np.broadcast_to(ys[:, None], r.shape) - (hem * np.abs(np.sin(ph * .37 + 2))[None] * sm(.6, 1, t))
        V = np.stack([dirs[:, 0] * r, yy, dirs[:, 1] * r + cz], -1)
        k = np.clip((V[..., 1] - s.J['loleg.L'][1]) / (s.J['hips'][1] - s.J['loleg.L'][1]), -.6, 1); L = sm(-.9, .9, V[..., 0]); hp = sm(.45, 1, k); kn = sm(0, -.6, k) * .5
        w = np.zeros(V.shape[:2] + (len(BONES),)); w[..., BI['hips']] = hp; w[..., BI['upleg.L']] = (1 - hp) * L * (1 - kn); w[..., BI['upleg.R']] = (1 - hp) * (1 - L) * (1 - kn); w[..., BI['loleg.L']] = (1 - hp) * L * kn; w[..., BI['loleg.R']] = (1 - hp) * (1 - L) * kn
        up = np.clip((y0 - s.J['hips'][1]) / 1.5, 0, 1) * (1 - t); w[..., BI['spine']] = up * hp; w[..., BI['hips']] = hp * (1 - up)
        return grid(V, w, mat, area, thick=thick, asp=2.2, flip=True, closed=open == 0, **o)

    def tube(s, a, b, t0, t1, mat, off=.12, seg=18, rows=8, prof=None, area=.4, lip=.1, **o):
        """Röhre um ein Glied, z. B. Armschiene: Radius aus dem Körper, prof(t) zusätzlicher Abstand"""
        A, B = s.J[a], s.J[b]; ax = nrm(B - A); L = np.linalg.norm(B - A); u = nrm(np.cross(ax, [0, 0, 1.0])); v = np.cross(ax, u)
        k = W[:, BI[a]] > .45; Q = s.P[k] - A; tq = Q @ ax / L; th = np.linspace(0, 2 * np.pi, seg + 1); dirs = np.cos(th)[:, None] * u + np.sin(th)[:, None] * v; R = []
        for t in np.linspace(t0, t1, rows):
            m = abs(tq - t) < .09; q = Q[m]; q = q - np.outer(q @ ax, ax); R.append((q @ dirs.T).max(0) if m.any() else R[-1])
        R = np.array(R); tt = np.linspace(0, 1, rows)[:, None]; R = R + off + (prof(tt) if prof else 0)
        V = A + ax * (np.linspace(t0, t1, rows)[:, None, None] * L) + dirs[None] * R[..., None]
        return grid(V, np.broadcast_to(bw(1, **{a.replace('.', '_'): 1})[0], V.shape[:2] + (len(BONES),)), mat, area, thick=lip, asp=1.2, flip=True, closed=True, **o)

def schuh(K, s, mat='leather', area=.05, off=.12, **o):
    """Stiefelfuß: Querschnitte von der Ferse bis zur Spitze, flache Sohle"""
    k = (W[:, [BI['foot' + s], BI['toe' + s]]].sum(1) > .5); Q = K.P[k]; A, B = K.J['foot' + s], K.J['toe' + s]; ax = nrm((B - A) * [1, 0, 1]); sd = np.array([ax[2], 0, -ax[0]]); y0 = Q[:, 1].min(); q = (Q - A) @ ax; lo, hi = q.min(), q.max(); R = []; n = 13; th = np.linspace(0, 2 * np.pi, 17); knoch = A[1] + .35
    for i, t in enumerate(np.linspace(0, 1, n)):
        a = lo + (hi - lo) * t; m = abs(q - a) < .3; p = Q[m]; x = (p - A) @ sd; top = min(p[:, 1].max(), knoch); cx = (x.min() + x.max()) / 2; hw = (x.max() - x.min()) / 2 + off; e = np.sqrt(np.clip(1 - max(0, (abs(t - .5) * 2 - .72) / .30) ** 2, .02, 1)); h = (top - y0) * (.55 + .45 * e) + off * 1.1; hw *= .45 + .55 * e; aa = a + (off * 1.6 if t > .5 else -off * 1.4) * sm(.7, 1, abs(t - .5) * 2)
        c, si = np.cos(th), np.sin(th); X = cx + hw * np.sign(c) * abs(c) ** .75; Y = y0 - .10 + np.where(si > 0, h * abs(si) ** .85, .06 * si); R.append(A * [1, 0, 1] + ax * aa + sd * X[:, None] + np.stack([0 * Y, Y, 0 * Y], 1))
    R = [np.broadcast_to(R[0].mean(0), R[0].shape)] + R + [np.broadcast_to(R[-1].mean(0), R[-1].shape)]
    V = np.array(R); w = np.zeros(V.shape[:2] + (len(BONES),)); t = sm(-.25, .35, (V - B) @ ax); w[..., BI['toe' + s]] = t; w[..., BI['foot' + s]] = 1 - t
    return grid(V, w, mat, area, closed=True, asp=1.4, flip=False, **o)

def grid(V, w, mat, area=1.0, thick=0, asp=1.0, flip=False, closed=False, **o):
    """Fläche aus einem Punktgitter (Zeilen × Spalten) mit umgeschlagenem Rand"""
    r, c = V.shape[:2]; i = np.arange(r * c).reshape(r, c); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    if flip: q = q[:, ::-1]
    p = V.reshape(-1, 3); T = tris(q); N = vnormals(p, T)
    if closed: n = N.reshape(r, c, 3); e = nrm(n[:, 0] + n[:, -1]); n[:, 0] = n[:, -1] = e; N = n.reshape(-1, 3)
    U = np.stack(np.meshgrid(np.linspace(0, 1, c), np.linspace(0, 1, r)), -1).reshape(-1, 2); w = np.asarray(w).reshape(-1, len(BONES))
    if thick:
        n = len(p); inner = p - N * thick; bd = [np.stack([i[0, :-1], i[0, 1:]], 1), np.stack([i[-1, 1:], i[-1, :-1]], 1)]
        if not closed: bd += [np.stack([i[1:, 0], i[:-1, 0]], 1), np.stack([i[:-1, -1], i[1:, -1]], 1)]
        bd = np.concatenate(bd); bd = bd[:, ::-1] if flip else bd; m = len(bd); a, b = bd[:, 0], bd[:, 1]; k = np.arange(m)
        P2 = np.concatenate([p, p[a], p[b], inner[b], inner[a]]); U = np.concatenate([U, U[a], U[b], U[b], U[a]]); w = np.concatenate([w, w[a], w[b], w[b], w[a]])
        f = nrm(np.cross(p[b] - p[a], inner[b] - p[a])); T = np.concatenate([T, np.stack([n + k, n + m + k, n + 2 * m + k], 1)[:, ::-1], np.stack([n + k, n + 2 * m + k, n + 3 * m + k], 1)[:, ::-1]]); N = np.concatenate([N, -f, -f, -f, -f]); p = P2
        # Innenseite, damit nichts durchsichtig ist
        if o.get('inner'):
            T = np.concatenate([T, tris(q)[:, ::-1] + len(p)]); p = np.concatenate([p, inner]); N = np.concatenate([N, -N[:n]]); U = np.concatenate([U, U[:n]]); w = np.concatenate([w, w[:n]])
    return Part(p, T, U, w, mat, area, N, asp=asp, **o)

def lathe(prof, mat, bone, M=None, seg=16, area=.2, sq=(1, 1), **o):
    """Drehkörper: prof = [(Radius, Höhe)…]; M = (Ursprung, X, Y, Z)"""
    prof = np.array(prof, float); th = np.linspace(0, 2 * np.pi, seg + 1)
    V = np.stack([prof[:, 0, None] * np.cos(th) * sq[0], np.broadcast_to(prof[:, 1, None], (len(prof), seg + 1)), prof[:, 0, None] * np.sin(th) * sq[1]], -1)
    return place(grid(V, np.broadcast_to(bone, V.shape[:2] + (len(BONES),)), mat, area, closed=True, asp=1.5, flip=False, **o), M)

def place(p, M):
    if M is None: return p
    o, X, Y, Z = M; R = np.stack([X, Y, Z]); p.V = p.V @ R + o; p.N = p.N @ R
    if np.linalg.det(R) < 0: p.T = p.T[:, ::-1]
    return p

def slab(poly, h, mat, bone, M=None, bevel=.04, area=.15, **o):
    """Platte aus einem Umriss (x,y) mit Fase, Dicke 2h entlang z"""
    P = np.array(poly, float); n = len(P); c = P.mean(0); e1 = nrm(np.roll(P, -1, 0) - P); e0 = np.roll(e1, 1, 0); nn = nrm(np.stack([e1[:, 1] + e0[:, 1], -e1[:, 0] - e0[:, 0]], 1))
    if ((nn * (P - c)).sum(1)).mean() < 0: nn = -nn
    I = P - nn * bevel; V, T, N, U = [], [], [], []
    lo, hi = P.min(0), P.max(0); uv = lambda a: (a - lo) / (hi - lo)
    def fan(R, z, s):
        k = len(V); V.extend([[*c, z]] + [[*r, z] for r in R]); U.extend([uv(c)] + [uv(r) for r in R]); N.extend([[0, 0, s]] * (n + 1))
        for i in range(n): t = [k, k + 1 + i, k + 1 + (i + 1) % n]; T.append(t if (kr(R[i] - c, R[(i + 1) % n] - c) > 0) == (s > 0) else t[::-1])
    def band(A, za, B, zb):
        for i in range(n):
            j = (i + 1) % n; k = len(V); q = np.array([[*A[i], za], [*A[j], za], [*B[j], zb], [*B[i], zb]]); f = np.cross(q[1] - q[0], q[2] - q[0]); f = f / max(np.linalg.norm(f), 1e-9)
            m = np.array([*nn[i], 0]); fl = f @ (m + [0, 0, (zb + za)]) < 0; f = -f if fl else f; V.extend(q); U.extend([uv(A[i]), uv(A[j]), uv(B[j]), uv(B[i])]); N.extend([f] * 4); t = [[k, k + 1, k + 2], [k, k + 2, k + 3]]; T.extend([x[::-1] for x in t] if fl else t)
    fan(I, h, 1); fan(I, -h, -1); band(I, h, P, h - bevel); band(P, h - bevel, P, -h + bevel); band(P, -h + bevel, I, -h)
    return place(Part(V, T, U, np.broadcast_to(bone, (len(V), len(BONES))).copy(), mat, area, np.array(N, float), asp=(hi - lo)[0] / (hi - lo)[1], **o), M)
