"""Kleiner Modellier-Baukasten für Funkrenner: Formen als Abstandsfunktionen (SDF) -> glatte Netze mit Farbe, Schattierung (AO), Material und Knochen.
Alles eigen gebaut, keine fremden Modelle. Aufruf über bau.py (braucht numpy, scipy, scikit-image, fast-simplification)."""
import json, struct, numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs

F = np.float32
V = lambda *a: np.array(a, F)
def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], F)
def rot(rx=0, ry=0, rz=0):
    a, b, c = np.radians([rx, ry, rz]); X = np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); Y = np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]); Z = np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]])
    return (Z @ Y @ X).astype(F)
ln = lambda a: np.sqrt((a * a).sum(-1))
# ---------- Grundformen ----------
def ell(c, r, R=None):
    c = V(*c); r = V(*r) if np.ndim(r) else V(r, r, r)
    def f(p):
        q = p - c
        if R is not None: q = q @ R
        k0 = ln(q / r); k1 = ln(q / (r * r)); return np.where(k1 > 1e-6, k0 * (k0 - 1) / np.maximum(k1, 1e-6), -r.min())
    return f
def cap(a, b, ra, rb=None):
    a = V(*a); b = V(*b); rb = ra if rb is None else rb; ba = b - a; L = max(1e-9, float(ba @ ba))
    def f(p):
        t = np.clip(((p - a) @ ba) / L, 0, 1); return ln(p - a - t[..., None] * ba) - (ra + (rb - ra) * t)
    return f
def box(c, h, r=0.02, R=None):
    c = V(*c); h = V(*h) - r
    def f(p):
        q = p - c
        if R is not None: q = q @ R
        q = np.abs(q) - h; return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
    return f
def cyl(c, r, h, rd=0.02, R=None, r2=None):
    c = V(*c)
    def f(p):
        q = p - c
        if R is not None: q = q @ R
        rr = r if r2 is None else r + (r2 - r) * np.clip((q[..., 1] + h) / (2 * h), 0, 1)
        dx = np.hypot(q[..., 0], q[..., 2]) - rr + rd; dy = np.abs(q[..., 1]) - h + rd
        return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - rd
    return f
def tor(c, r, s, R=None, sy=1):
    c = V(*c)
    def f(p):
        q = p - c
        if R is not None: q = q @ R
        return np.hypot(np.hypot(q[..., 0], q[..., 2]) - r, q[..., 1] / sy) * min(1, sy) - s
    return f
def path(pts, rs, k=0.0):
    n = len(pts) - 1; rs = rs if np.ndim(rs) else [rs] * (n + 1); return su(k, *[cap(pts[i], pts[i+1], rs[i], rs[i+1]) for i in range(n)])
def plane(n, d):
    n = V(*n); n = n / np.linalg.norm(n); return lambda p: p @ n - d
# ---------- Verknüpfen ----------
def su(k, *fs_):
    def f(p):
        d = fs_[0](p)
        for g in fs_[1:]:
            e = g(p)
            if k <= 0: d = np.minimum(d, e)
            else: h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * .25
        return d
    return f
def sub(a, b, k=0.0):
    def f(p):
        d, e = a(p), -b(p)
        if k <= 0: return np.maximum(d, e)
        h = np.maximum(k - np.abs(d - e), 0) / k; return np.maximum(d, e) + h * h * k * .25
    return f
def inter(a, b, k=0.0): return sub(a, lambda p: -b(p), k)
def mir(f): return lambda p: f(np.concatenate([np.abs(p[..., :1]), p[..., 1:]], -1))
def off(f, r): return lambda p: f(p) - r
def move(f, t, R=None, s=1.0):
    t = V(*t); return lambda p: f((((p - t) if R is None else (p - t) @ R) / s).astype(F)) * s
def shell(f, w): return lambda p: np.abs(f(p)) - w
# ---------- Rauschen ----------
_g = np.random.RandomState(7).rand(32, 32, 32).astype(F)
def noise(p, fr=1.0, o=1):
    out = 0; amp = 1; tot = 0
    for _ in range(o):
        q = p * fr; i = np.floor(q).astype(np.int32); f = q - i; f = f * f * (3 - 2 * f); r = 0
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                    r = r + w * _g[(i[..., 0] + dx) & 31, (i[..., 1] + dy) & 31, (i[..., 2] + dz) & 31]
        out = out + r * amp; tot += amp; amp *= .5; fr = fr * 2.03
    return (out / tot * 2 - 1).astype(F)
def dis(f, a, fr, o=2): return lambda p: f(p) + a * noise(p, fr, o)
def facet(c, r, n=14, seed=1, sq=(1, 1, 1)):
    """Kantiger Fels: Schnitt vieler Ebenen"""
    rs = np.random.RandomState(seed); N = rs.normal(size=(n, 3)); N /= np.linalg.norm(N, axis=1)[:, None]; D = r * (0.72 + .28 * rs.rand(n)); c = V(*c); sq = V(*sq)
    return lambda p: np.max(((p - c) / sq) @ N.T.astype(F) - D.astype(F), -1) * float(sq.min())
# ---------- Netz ----------
def ev(f, p):
    out = np.empty(len(p), F)
    for i in range(0, len(p), 400000): out[i:i+400000] = f(p[i:i+400000])
    return out
def grad(f, p, e=.002):
    g = np.stack([ev(f, p + V(*(e * np.eye(3)[i]))) - ev(f, p - V(*(e * np.eye(3)[i]))) for i in range(3)], -1); return g / np.maximum(ln(g), 1e-9)[:, None]
def mesh(f, tris=2000, res=80, B=((-3, -1, -3), (3, 5, 3)), snap=True):
    lo, hi = V(*B[0]), V(*B[1])
    for it in range(3):
        n = 44; ax = [np.linspace(lo[i], hi[i], n, dtype=F) for i in range(3)]; st = max((hi - lo) / (n - 1)); P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
        d = ev(f, P); q = P[d < st * 1.8]
        if len(q) == 0: raise SystemExit('leere Form')
        a, b = q.min(0) - st, q.max(0) + st
        if ((b - a) > (hi - lo) * .85).all(): break
        lo, hi = np.maximum(a, lo), np.minimum(b, hi)
    st = float(max(hi - lo)) / res; n = np.maximum(4, np.ceil((hi - lo) / st).astype(int) + 3); lo = lo - st
    ax = [lo[i] + st * np.arange(n[i], dtype=F) for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(F)
    d = ev(f, P).reshape(n); v, t, _, _ = marching_cubes(d, 0, spacing=(st,) * 3); v = v.astype(F) + lo; t = t.astype(np.int32)
    if len(t) > tris: v, t = fs.simplify(v, t, target_reduction=max(0., 1 - tris / len(t)), agg=4); v = v.astype(F)
    if snap:
        for _ in range(2): d = ev(f, v); v = v - np.clip(d, -st, st)[:, None] * grad(f, v, st * .3)
    N = grad(f, v, st * .5); c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if ((c * N[t[:, 0]]).sum(-1) < 0).mean() > .5: t = t[:, ::-1]
    return v, N, t
def ao(f, v, N, s=.3, k=1.0):
    o = np.zeros(len(v), F)
    for i, h in enumerate((.12, .3, .6, 1.0)): d = ev(f, v + N * h * s); o += np.clip(h * s - d, 0, None) / (h * s) * (.45, .28, .17, .1)[i]
    return np.clip(1 - o * k, .12, 1)
class M:
    """Netz mit Ecken-Farbe (sRGB 0–1), Material (rau, metall, leuchten) und optional Knochen"""
    def __init__(s, v, n, t, c, m, si=None, sw=None): s.v, s.n, s.t, s.c, s.m, s.si, s.sw = v, n, t, c, (m if m.shape[1] == 4 else np.concatenate([m, np.zeros((len(m), 1), F)], 1)), si, sw   # m[3] = Blatt (kein Randlicht, weiche Normale)
def part(f, col, mat=(.7, 0, 0), tris=1500, res=80, B=((-3, -1, -3), (3, 5, 3)), aof=None, aos=.3, aok=1.0, bone=None, snap=True):
    v, n, t = mesh(f, tris, res, B, snap); c = col(v, n) if callable(col) else np.tile(hexc(col), (len(v), 1))
    if aok: a = ao(aof or f, v, n, aos, aok)[:, None]; c = c * (.25 + .75 * a) if True else c
    m = mat(v, n) if callable(mat) else np.tile(V(*mat), (len(v), 1)); r = M(v, n, t, np.clip(c, 0, 1), m)
    if bone is not None: r.si, r.sw = (np.tile(np.array([[bone, 0, 0, 0]], np.uint8), (len(v), 1)), np.tile(V(1, 0, 0, 0), (len(v), 1))) if np.isscalar(bone) else bone(v)
    return r
def mirror(m, bmap=None):
    s = V(-1, 1, 1); return M(m.v * s, m.n * s, m.t[:, ::-1], m.c, m.m, bmap[m.si] if m.si is not None and bmap is not None else m.si, m.sw)
def join(*ms):
    ms = [m for m in ms if m is not None]; o = 0; T = []
    for m in ms: T.append(m.t + o); o += len(m.v)
    c = lambda k: np.concatenate([getattr(m, k) for m in ms]) if getattr(ms[0], k) is not None else None
    return M(c('v'), c('n'), np.concatenate(T), c('c'), c('m'), c('si'), c('sw'))
def put(m, t=(0, 0, 0), R=None, s=1.0):
    v = m.v * (V(*s) if np.ndim(s) else s); n = m.n
    if R is not None: v = v @ R.T; n = n @ R.T
    return M(v + V(*t), n, m.t, m.c, m.m, m.si, m.sw)
def raw(v, t, c, mat=(.7, 0, 0), n=None):
    v = np.array(v, F); t = np.array(t, np.int32)
    if n is None:
        v = v[t].reshape(-1, 3); t = np.arange(len(v)).reshape(-1, 3); g = np.cross(v[1::3] - v[0::3], v[2::3] - v[0::3]); g /= np.maximum(ln(g), 1e-9)[:, None]; n = np.repeat(g, 3, 0)
        c = np.array(c, F); c = np.tile(c, (len(v), 1)) if c.ndim == 1 else np.repeat(c, 3, 0) if len(c) * 3 == len(v) else c
    c = np.array(c, F); c = np.tile(c, (len(v), 1)) if c.ndim == 1 else c
    return M(v, np.array(n, F), t, np.clip(c, 0, 1), np.tile(V(*mat), (len(v), 1)))
# ---------- Datei: [u32 Länge][JSON][Daten] ----------
def save(fn, models, extra=None):
    H = {'m': {}, **(extra or {})}; D = b''
    def add(a):
        nonlocal D; D += b'\0' * (-len(D) % 4); o = len(D); D += a.tobytes(); return o
    for name, m in models.items():
        lo, hi = m.v.min(0), m.v.max(0); c = (lo + hi) / 2; s = float((hi - lo).max() / 2) or 1; q = np.zeros((len(m.v), 4), np.int16); q[:, :3] = np.round((m.v - c) / s * 32767)
        # Reihenfolge für den Ecken-Zwischenspeicher: nach erster Nutzung
        n = np.zeros((len(m.v), 4), np.int8); n[:, :3] = np.round(np.clip(m.n, -1, 1) * 127); col = np.zeros((len(m.v), 4), np.uint8); col[:, :3] = np.round(m.c * 255); mt = np.zeros((len(m.v), 4), np.uint8); mt[:] = np.round(np.clip(m.m, 0, 1) * 255)
        h = {'n': len(m.v), 'i': int(m.t.size), 'c': [round(float(x), 5) for x in c], 's': round(s, 6), 'p': add(q), 'o': add(n), 'f': add(col), 'r': add(mt)}
        if m.si is not None: w = np.round(m.sw / m.sw.sum(1)[:, None] * 255).astype(np.uint8); h['j'] = add(m.si.astype(np.uint8)); h['w'] = add(w)
        h['x'] = add(m.t.astype(np.uint16 if len(m.v) < 65536 else np.uint32)); H['m'][name] = h
    j = json.dumps(H, separators=(',', ':')).encode(); j += b' ' * (-(len(j)) % 4); open(fn, 'wb').write(struct.pack('<I', len(j)) + j + D); print(fn, round((len(j) + len(D)) / 1024), 'KB', {k: m.t.shape[0] for k, m in models.items()})
