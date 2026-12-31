"""Kleiner SDF-Modellierer: weich verschmolzene Koerper -> Netz mit Farben, AO und Knochengewichten.

Jedes Modell besteht aus Teilen (Part). In einem Teil verschmelzen Grundkoerper weich miteinander,
Malflaechen (paint) faerben nur um. Ausgabe: Positionen, Normalen, Farbe+Material, Knochen.
"""
import numpy as np

def hexc(c):
    if isinstance(c, str):
        c = c.lstrip('#'); return np.array([int(c[i:i+2], 16) for i in (0, 2, 4)], float) / 255
    return np.asarray(c, float)

def rot(rx=0, ry=0, rz=0):
    rx, ry, rz = np.radians([rx, ry, rz]); cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    X = np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]); Y = np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); Z = np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return Z @ Y @ X

ln = lambda v: np.sqrt((v * v).sum(-1))

# --- Grundkoerper, lokal um den Ursprung ---
def sphere(r): return lambda p: ln(p) - r
def ell(a, b, c):
    s = np.array([a, b, c])
    def f(p):
        k0 = ln(p / s); k1 = ln(p / (s * s)); return np.where(k0 < 1e-5, -min(a, b, c), k0 * (k0 - 1) / np.maximum(k1, 1e-9))
    return f
def box(x, y, z, r=.05):
    b = np.array([x, y, z]) - r
    def f(p):
        q = np.abs(p) - b; return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
    return f
def cap(a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb
    def f(p):
        ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return ln(p - a - t[..., None] * ab) - (ra + (rb - ra) * t)
    return f
def cyl(r, h, e=.03, r2=None):
    """h = halbe Hoehe, r unten, r2 oben, e = Rundung"""
    r2 = r if r2 is None else r2
    def f(p):
        t = np.clip((p[..., 1] + h) / (2 * h), 0, 1); rr = r + (r2 - r) * t
        dx = (np.hypot(p[..., 0], p[..., 2]) - rr + e) * (2 * h / np.hypot(2 * h, r - r2)); dy = np.abs(p[..., 1]) - h + e
        return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - e
    return f
def torus(R, r, sy=1): return lambda p: np.hypot(np.hypot(p[..., 0], p[..., 2]) - R, p[..., 1] / sy) - r
def star(R, inner=.5, th=.08, e=.04, n=5):
    """Stern in der XY-Ebene, nach aussen duenner"""
    def f(p):
        x, y = p[..., 0], p[..., 1]; a = np.arctan2(x, y); m = np.pi / n; a = np.abs((a + m) % (2 * m) - m); r = np.hypot(x, y)
        q = np.stack([r * np.sin(a), r * np.cos(a)], -1); A = np.array([0, R - e]); B = (R * inner) * np.array([np.sin(m), np.cos(m)])
        ab = B - A; t = np.clip(((q - A) @ ab) / (ab @ ab), 0, 1); d = np.hypot(*(q - A - t[..., None] * ab).T).T
        s = (ab[0] * (q[..., 1] - A[1]) - ab[1] * (q[..., 0] - A[0])); d2 = np.where(s < 0, -d, d)
        tz = np.maximum(th * (1 - .55 * np.clip(r / R, 0, 1)), .01); dz = np.abs(p[..., 2]) - tz
        return np.minimum(np.maximum(d2, dz), 0) + np.hypot(np.maximum(d2, 0), np.maximum(dz, 0)) - e
    return f
def moon(R, off, r2, th): 
    def f(p):
        a = np.hypot(p[..., 0], p[..., 1]) - R; b = r2 - np.hypot(p[..., 0] - off, p[..., 1] - off * .4); d = np.maximum(a, b); dz = np.abs(p[..., 2]) - th
        return np.minimum(np.maximum(d, dz), 0) + np.hypot(np.maximum(d, 0), np.maximum(dz, 0)) - .012
    return f
def gem(r, h, n=6):
    """facettierter Kristall, unten offen im Boden"""
    def f(p):
        a = np.arctan2(p[..., 0], p[..., 2]); m = np.pi / n; a = (a + m) % (2 * m) - m; q = np.hypot(p[..., 0], p[..., 2]) * np.cos(a)
        return np.maximum(np.maximum(q - r, (q - r) * .75 + (p[..., 1] - h * .62) * .62 * r / (h * .38) * .75), -p[..., 1] - h * .3)
    return f
def noise(p, f):
    q = p * f; return (np.sin(q[..., 0] * 1.7 + np.sin(q[..., 1] * 1.3 + 1.1)) + np.sin(q[..., 1] * 1.9 + np.sin(q[..., 2] * 1.5 + 2.7)) + np.sin(q[..., 2] * 1.6 + np.sin(q[..., 0] * 1.4 + .6))) / 3
def lump(fn, f, a): return lambda p: fn(p) + noise(p, f) * a

# Material: (Rauheit, Metall, Leuchten, Felllaenge, Art). Art: 0 glatt 1 Haut 2 Stoff 3 Seil 4 Schuppen 5 Stein 6 Horn 7 feucht; +8 = faerbbar (Guertel, Stoff)
MAT = {'haut': (.62, 0, 0, 0, 1), 'fell': (.8, 0, 0, .5, 1), 'kurz': (.75, 0, 0, .22, 1), 'lang': (.8, 0, 0, 1, 1), 'stoff': (.72, 0, 0, 0, 10), 'stoffx': (.72, 0, 0, 0, 2), 'gold': (.24, 1, 0, 0, 0), 'metall': (.34, 1, 0, 0, 0), 'lack': (.28, .1, 0, 0, 0), 'horn': (.38, 0, 0, 0, 6),
  'auge': (.04, 0, 0, 0, 0), 'nass': (.22, 0, 0, 0, 7), 'schuppe': (.42, 0, 0, 0, 4), 'stein': (.88, 0, 0, 0, 5), 'seil': (.85, 0, 0, 0, 3), 'glut': (.6, 0, 1, 0, 0), 'neon': (.3, 0, .9, 0, 0), 'eis': (.1, 0, .12, 0, 0), 'matt': (.9, 0, 0, 0, 0), 'gummi': (.55, .2, 0, 0, 0), 'holz': (.7, 0, 0, 0, 6), 'blatt': (.7, 0, 0, 0, 0)}
class Part:
    def __init__(s, k=.06, vox=None, soft=.12, m='haut', wie=None, mott=.05): s.pr = []; s.pt = []; s.cut = []; s.k = k; s.vox = vox; s.soft = soft; s.m = m; s.wie = wie; s.mott = mott; s.post = None; s.flat = False
    def _x(s, fn, at, r, sc):
        R = rot(*r); at = np.array(at, float)
        return lambda p: fn(((p - at) @ R) / sc) * sc
    def add(s, fn, col, at=(0, 0, 0), r=(0, 0, 0), sc=1, bone=0, mir=False, k=None, m=None, bone2=None, top=None):
        m = MAT[m or s.m]; k = s.k if k is None else k
        s.pr.append((s._x(fn, at, r, sc), hexc(col), bone, k, m, top))
        if mir:
            g = s._x(fn, at, r, sc); s.pr.append((lambda p, g=g: g(p * np.array([-1, 1, 1])), hexc(col), bone if bone2 is None else bone2, k, m, top))
        return s
    def paint(s, fn, col, at=(0, 0, 0), r=(0, 0, 0), sc=1, mir=False, m=None, soft=.012, a=1):
        g = s._x(fn, at, r, sc); s.pt.append((g, None if col is None else hexc(col), MAT[m] if m else None, soft, a))
        if mir: s.pt.append((lambda p: g(p * np.array([-1, 1, 1])), None if col is None else hexc(col), MAT[m] if m else None, soft, a))
        return s
    def sub(s, fn, at=(0, 0, 0), r=(0, 0, 0), sc=1, mir=False, k=.03):
        g = s._x(fn, at, r, sc); s.cut.append((g, k))
        if mir: s.cut.append((lambda p: g(p * np.array([-1, 1, 1])), k))
        return s
    def d(s, p):
        o = None
        for f, _, _, k, _, _ in s.pr:
            x = f(p)
            if o is None: o = x; continue
            if k <= 0: o = np.minimum(o, x); continue
            h = np.maximum(k - np.abs(o - x), 0) / k; o = np.minimum(o, x) - h * h * k * .25
        for c, k in s.cut:
            x = -c(p); h = np.maximum(k - np.abs(o - x), 0) / k; o = np.maximum(o, x) + h * h * k * .25
        if s.post: o = o + s.post(p)
        return o

def grad(f, p, e=2e-3):
    g = np.stack([f(p + np.eye(3)[i] * e) - f(p - np.eye(3)[i] * e) for i in range(3)], -1); return g / np.maximum(ln(g), 1e-9)[..., None]

def bounds(part):
    """grob abtasten, damit das Gitter knapp sitzt"""
    lo, hi = np.array([-12.] * 3), np.array([12.] * 3); 
    for n in (50, 50, 60):
        ax = [np.linspace(lo[i], hi[i], n) for i in range(3)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1); step = max((hi - lo) / (n - 1))
        d = part.d(g); m = d < step * 1.3
        if not m.any(): m = d <= d.min() + 1e-6
        q = g[m]; lo, hi = q.min(0) - step, q.max(0) + step
    return lo, hi

def mesh(part, vox):
    f = part.d; lo, hi = bounds(part); lo = lo - vox * 3; hi = hi + vox * 3
    B = 12; nb = np.ceil((hi - lo) / vox / B).astype(int); n = nb * B + 1; ax = [lo[i] + np.arange(n[i]) * vox for i in range(3)]
    # nur Bloecke nahe der Oberflaeche abtasten
    g = np.stack(np.meshgrid(*[lo[i] + (np.arange(nb[i]) + .5) * B * vox for i in range(3)], indexing='ij'), -1); c = f(g)
    D = np.repeat(np.repeat(np.repeat(np.sign(c), B, 0), B, 1), B, 2); D = np.pad(D, ((0, 1),) * 3, mode='edge') * vox * 9; near = np.argwhere(np.abs(c) < B * vox * .87 * 3.2 + .03)
    o = np.stack(np.meshgrid(*[np.arange(B + 1)] * 3, indexing='ij'), -1)
    for i in range(0, len(near), 48):
        q = near[i:i+48]; ix = q[:, None, None, None] * B + o[None]; v = f(lo + ix * vox); D[ix[..., 0], ix[..., 1], ix[..., 2]] = v
    S = D < 0
    c = [S[a:n[0]-1+a, b:n[1]-1+b, e:n[2]-1+e] for a in (0,1) for b in (0,1) for e in (0,1)]
    cnt = sum(x.astype(int) for x in c); act = (cnt > 0) & (cnt < 8); idx = -np.ones(act.shape, int); idx[act] = np.arange(act.sum()); cells = np.argwhere(act)
    acc = np.zeros((len(cells), 3)); w = np.zeros(len(cells)); corners = [(a,b,e) for a in (0,1) for b in (0,1) for e in (0,1)]
    val = {q: D[cells[:,0]+q[0], cells[:,1]+q[1], cells[:,2]+q[2]] for q in corners}
    for q in corners:
        for a in range(3):
            if q[a] == 0:
                r = tuple(q[i] + (i == a) for i in range(3)); v0, v1 = val[q], val[r]; m = (v0 < 0) != (v1 < 0)
                t = np.where(m, v0 / np.where(np.abs(v0 - v1) < 1e-12, 1, v0 - v1), 0); pt = np.repeat(np.array(q, float)[None], len(cells), 0); pt[:, a] += t
                acc += pt * m[:, None]; w += m
    V = lo + (cells + acc / w[:, None]) * vox
    F = []
    for a in range(3):
        b, e = (a + 1) % 3, (a + 2) % 3; s0 = S; sl = [slice(1, -1)] * 3; sl[a] = slice(0, -1); s1 = [slice(1, -1)] * 3; s1[a] = slice(1, None)
        x0, x1 = S[tuple(sl)], S[tuple(s1)]; e0 = np.argwhere(x0 != x1); off = np.array([1, 1, 1]); off[a] = 0; e0 = e0 + off
        B, E_ = np.eye(3, dtype=int)[b], np.eye(3, dtype=int)[e]
        q = [idx[tuple((e0 + o).T)] for o in (-B - E_, -E_, 0 * B, -B)]; ins = S[tuple(e0.T)]
        q = np.stack(q, -1); q[~ins] = q[~ins][:, ::-1]; F.append(q)
    Q = np.concatenate(F); Q = Q[(Q >= 0).all(1)]
    for _ in range(3):
        g = grad(f, V); V = V - g * np.clip(f(V), -vox, vox)[:, None] * .9
    # kuerzere Diagonale
    d1 = ln(V[Q[:, 0]] - V[Q[:, 2]]); d2 = ln(V[Q[:, 1]] - V[Q[:, 3]]); m = d1 <= d2
    T = np.concatenate([Q[m][:, [0,1,2]], Q[m][:, [0,2,3]], Q[~m][:, [0,1,3]], Q[~m][:, [1,2,3]]])
    a = np.cross(V[T[:,1]] - V[T[:,0]], V[T[:,2]] - V[T[:,0]]); T = T[ln(a) > 1e-10]
    return V, T

def shade(part, V, N, nb, allp, floor=None):
    ds = np.stack([p[0](V) for p in part.pr], -1); near = ds.argmin(-1); C = np.stack([p[1] for p in part.pr])[near].copy(); M = np.array([p[4] for p in part.pr], float)[near]
    # Farben an weichen Uebergaengen mischen
    w = np.clip(1 - (ds - ds.min(1, keepdims=True)) / .035, 0, 1) ** 2; w /= w.sum(1, keepdims=True); base = np.stack([p[1] for p in part.pr])
    CC = np.repeat(base[None], len(V), 0)
    for i, p in enumerate(part.pr):
        if p[5]: c, y0, y1 = p[5]; t = np.clip((V[:, 1] - y0) / (y1 - y0), 0, 1)[:, None]; t = t * t * (3 - 2 * t); CC[:, i] = CC[:, i] * (1 - t) + hexc(c) * t
    C = (CC * w[..., None]).sum(1); Mw = (np.array([p[4] for p in part.pr], float)[None] * w[..., None]).sum(1); M[:, :4] = Mw[:, :4]
    for f, c, m, soft, a in part.pt:
        t = np.clip(.5 - f(V) / soft, 0, 1); t = (t * t * (3 - 2 * t) * a)[:, None]
        if c is not None: C = C * (1 - t) + c * t
        if m is not None: M[:, :4] = M[:, :4] * (1 - t) + np.array(m[:4]) * t; M[:, 4] = np.where(t[:, 0] > .5, m[4], M[:, 4])
    n1 = noise(V, 9) * .6 + noise(V, 23) * .4; C = np.clip(C * (1 + n1[:, None] * part.mott * (M[:, 2:3] < .3)), 0, 1)
    occ = np.zeros(len(V))
    for i, h in enumerate((.03, .07, .14, .26)):
        q = V + N * h; d = np.min([x.d(q) for x in allp], 0)
        if floor is not None: d = np.minimum(d, q[:, 1] - floor)
        occ += np.clip((h - d) / h, 0, 1) * (.32, .28, .24, .16)[i]
    ao = np.clip(1 - occ * .9, .15, 1); ao = np.where(M[:, 2] > .5, 1, ao)
    src = part.wie or part
    if src is not part: ds = np.stack([p[0](V) for p in src.pr], -1)
    W = np.full((len(V), nb), 9.)
    for i, p in enumerate(src.pr): W[:, p[2]] = np.minimum(W[:, p[2]], ds[:, i])
    w = np.clip(1 - (W - W.min(1, keepdims=True)) / src.soft, 0, 1) ** 2; o = np.argsort(-w, 1)[:, :4]
    if o.shape[1] < 4: o = np.pad(o, ((0, 0), (0, 4 - o.shape[1])))
    ww = np.take_along_axis(w, np.minimum(o, nb - 1), 1)
    if nb < 4: ww[:, nb:] = 0
    ww /= ww.sum(1, keepdims=True)
    return C, M, ao, o, ww

def build(parts, vox, nb=1, floor=None):
    out = [[] for _ in range(8)]; base = 0
    for p in parts:
        V, T = mesh(p, p.vox or vox); N = grad(p.d, V, 2.5e-3)
        a = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); u = np.unique(T); mp = -np.ones(len(V), int); mp[u] = np.arange(len(u)); V, N, T = V[u], N[u], mp[T]
        C, M, ao, J, W = shade(p, V, N, nb, parts, floor)
        for o, x in zip(out, (V, N, C, M, ao, J, W, T + base)): o.append(x)
        base += len(V)
    return [np.concatenate(o) for o in out]
