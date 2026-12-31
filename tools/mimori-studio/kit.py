"""Baukasten für Räume, Möbel, Essen: runde Grundkörper mit Farbe, Oberflächen-Lage und Leuchten. Reines numpy, y zeigt nach oben."""
import numpy as np, json, struct, os
from contextlib import contextmanager
V = np.array
LAYERS = ['plain', 'planks', 'wood', 'fabric', 'carpet', 'tiles', 'plaster', 'dots', 'brick', 'grass', 'leaf', 'terrazzo', 'cloud', 'metal', 'stars', 'stone']
def hexc(h):
    if not isinstance(h, str): return V(h, float)
    h = h.lstrip('#'); h = ''.join(q * 2 for q in h) if len(h) == 3 else h; c = V([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
class Kit:
    def __init__(s): s.parts = []; s.M = [np.eye(4)]; s.lamps = []; s.meta = {}
    @contextmanager
    def at(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, k=1, sx=1):
        def R(a, i):
            c, n = np.cos(a), np.sin(a); m = np.eye(4); j, l = [(1, 2), (2, 0), (0, 1)][i]; m[j, j] = m[l, l] = c; m[j, l] = -n; m[l, j] = n; return m
        T = np.eye(4); T[:3, 3] = x, y, z; S = np.diag([k * sx, k, k, 1.]); s.M.append(s.M[-1] @ T @ R(ry, 1) @ R(rx, 0) @ R(rz, 2) @ S)
        try: yield s
        finally: s.M.pop()
    def add(s, v, n, f, c, mat='plain', rough=.7, em=0, emn=None, uv=1., uvs=None):
        M = s.M[-1]; v = V(v, float); n = V(n, float); f = V(f, int); a = np.abs(n).argmax(1)
        if uvs is None: uv = uv * (2.6 if mat == "fabric" else 1); uvs = np.where((a == 0)[:, None], v[:, [2, 1]], np.where((a == 1)[:, None], v[:, [0, 2]], v[:, [0, 1]])) * uv * .5
        N = n @ np.linalg.inv(M[:3, :3]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); P = v @ M[:3, :3].T + M[:3, 3]
        t = np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]); bad = (t * N[f].mean(1)).sum(1) < 0; f[bad] = f[bad][:, ::-1]; f = f[np.linalg.norm(t, axis=1) > 1e-9]
        col = hexc(c); col = np.tile(col, (len(v), 1)) if col.ndim == 1 else col
        s.parts.append(dict(v=P, n=N, f=f, c=col, uv=uvs, p=np.tile([LAYERS.index(mat), rough, em, em if emn is None else emn], (len(v), 1))))
    # ---- Grundkörper (Ursprung unten in der Mitte) ----
    def box(s, w, h, d, c, r=.05, x=0, y=0, z=0, seg=None, **k):
        seg = seg or (1 if r < .08 else 2 if r < .16 else 3)
        r = min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); vs, ns, fs = [], [], []; o = 0
        hx = V([w / 2, h / 2, d / 2]); g = np.concatenate([np.linspace(-1, -.0001, seg + 1), np.linspace(.0001, 1, seg + 1)])
        for ax in range(3):
            for sg in (1, -1):
                U, W = np.meshgrid(g, g, indexing='ij'); q = np.zeros((U.size, 3)); i, j = (ax + 1) % 3, (ax + 2) % 3; q[:, ax] = sg; q[:, i] = U.ravel(); q[:, j] = W.ravel()
                inner = np.sign(q) * (hx - r); inner[:, ax] = sg * (hx[ax] - r); lo = np.zeros_like(q); lo[:, ax] = sg
                for m in (i, j): lo[:, m] = np.sign(q[:, m]) * np.maximum(np.abs(np.where(np.abs(q[:, m]) < .001, 0, q[:, m])), 0)
                nn = np.tan(lo * np.pi / 4) ; nn[:, ax] = sg; nn /= np.linalg.norm(nn, axis=1, keepdims=True); vs.append(inner + nn * r); ns.append(nn); m = len(g)
                a = (np.arange(m - 1)[:, None] * m + np.arange(m - 1)).ravel() + o; fs.append(np.concatenate([np.stack([a, a + m, a + 1], 1), np.stack([a + 1, a + m, a + m + 1], 1)])); o += m * m
        v = np.concatenate(vs) + V([x, y + h / 2, z]); return s.add(v, np.concatenate(ns), np.concatenate(fs), c, **k)
    def lathe(s, prof, c, x=0, y=0, z=0, seg=28, arc=1, sm=True, **k):
        seg = seg if seg < 9 else min(seg, max(8, int(10 + 24 * max(p[0] for p in prof))))
        P = V(prof, float); d = np.gradient(P, axis=0) if sm else np.gradient(P, axis=0); nr = np.stack([d[:, 1], -d[:, 0]], 1); nr /= np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9)
        a = np.linspace(0, 2 * np.pi * arc, seg + 1); m = len(P); ca, sa = np.cos(a), np.sin(a)
        v = np.stack([np.outer(ca, P[:, 0]), np.tile(P[:, 1], (seg + 1, 1)), np.outer(sa, P[:, 0])], -1).reshape(-1, 3); n = np.stack([np.outer(ca, nr[:, 0]), np.tile(nr[:, 1], (seg + 1, 1)), np.outer(sa, nr[:, 0])], -1).reshape(-1, 3)
        q = (np.arange(seg)[:, None] * m + np.arange(m - 1)).ravel(); f = np.concatenate([np.stack([q, q + 1, q + m], 1), np.stack([q + 1, q + m + 1, q + m], 1)])
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; uv = np.stack([np.repeat(a / (2 * np.pi), m) * max(.5, round(2 * np.pi * P[:, 0].max())), np.tile(L, seg + 1)], 1) * .5 * k.pop('uv', 1)
        return s.add(v + V([x, y, z]), n, f, c, uvs=uv, **k)
    def cyl(s, r, h, c, r2=None, b=.03, x=0, y=0, z=0, **k):
        r2 = r if r2 is None else r2; b = min(b, r * .9, r2 * .9, h * .49); t = np.linspace(0, np.pi / 2, 3)
        p = [(1e-4, 0)] + [(r - b + b * np.sin(a), b - b * np.cos(a)) for a in t] + [(r2 - b + b * np.cos(a), h - b + b * np.sin(a)) for a in t] + [(1e-4, h)]
        # Deckflächen mit eigener Normale
        q = []; [q.extend([a]) for a in p]; return s.lathe([(1e-4, 0), (max(r - b, 1e-3) * .98, 0)] + p[1:-1] + [(max(r2 - b, 1e-3) * .98, h), (1e-4, h)], c, x, y, z, **k)
    def ball(s, r, c, x=0, y=0, z=0, seg=None, top=1., **k):
        r = V([r, r, r] if np.isscalar(r) else r, float); seg = min(seg or 24, max(6, int(7 + 26 * np.abs(r).max()))); t = np.linspace(-np.pi / 2, np.pi / 2 * top, seg // 2 + 1); a = np.linspace(0, 2 * np.pi, seg + 1); T, A = np.meshgrid(t, a); u = np.stack([np.cos(T) * np.cos(A), np.sin(T), np.cos(T) * np.sin(A)], -1).reshape(-1, 3)
        m = len(t); q = (np.arange(seg)[:, None] * m + np.arange(m - 1)).ravel(); f = np.concatenate([np.stack([q, q + 1, q + m], 1), np.stack([q + 1, q + m + 1, q + m], 1)]); n = u / r; n /= np.linalg.norm(n, axis=1, keepdims=True); return s.add(u * r + V([x, y, z]), n, f, c, **k)
    def pillow(s, w, h, d, c, x=0, y=0, z=0, e=.35, **k):   # Kissen: Superellipsoid
        t = np.linspace(-np.pi / 2, np.pi / 2, 11); a = np.linspace(0, 2 * np.pi, 25); T, A = np.meshgrid(t, a); p = lambda q, e: np.sign(q) * np.abs(q) ** e
        u = np.stack([p(np.cos(T), .8) * p(np.cos(A), e), p(np.sin(T), .8), p(np.cos(T), .8) * p(np.sin(A), e)], -1).reshape(-1, 3); q = lambda q, e: np.sign(q) * np.abs(q) ** (2 - e); n = np.stack([q(np.cos(T), .8) * q(np.cos(A), e) / w, q(np.sin(T), .8) / h, q(np.cos(T), .8) * q(np.sin(A), e) / d], -1).reshape(-1, 3); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        m = 11; g = (np.arange(24)[:, None] * m + np.arange(m - 1)).ravel(); f = np.concatenate([np.stack([g, g + 1, g + m], 1), np.stack([g + 1, g + m + 1, g + m], 1)]); return s.add(u * V([w, h, d]) / 2 + V([x, y + h / 2, z]), n, f, c, **k)
    def tube(s, pts, r, c, seg=10, sub=8, closed=False, **k):   # Rohr entlang weicher Kurve; r darf Liste sein
        P = V(pts, float)
        if len(P) > 2 and sub > 1:
            Q = np.vstack([P[-1], P, P[0], P[1]]) if closed else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); out = []
            for i in range(1, len(Q) - 2):
                t = np.linspace(0, 1, sub, endpoint=False)[:, None]; a, b, d, e = Q[i - 1:i + 3]; out.append(.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
            P = np.vstack(out + [Q[-2][None]])
        n = len(P); R = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(r)) if np.size(r) > 1 else [0, 1], r if np.size(r) > 1 else [r, r]); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); up = V([0, 1, 0]) if abs(T[0, 1]) < .9 else V([1, 0, 0]); vs, ns = [], []; a = np.linspace(0, 2 * np.pi, seg + 1)
        for i in range(n):
            x = np.cross(up, T[i]); x /= np.linalg.norm(x); y = np.cross(T[i], x); up = y; q = np.outer(np.cos(a), x) + np.outer(np.sin(a), y); vs.append(P[i] + q * R[i]); ns.append(q)
        m = seg + 1; g = (np.arange(n - 1)[:, None] * m + np.arange(seg)).ravel(); f = np.concatenate([np.stack([g, g + 1, g + m], 1), np.stack([g + 1, g + m + 1, g + m], 1)]); s.add(np.vstack(vs), np.vstack(ns), f, c, **k)
        if not closed:
            for i in (0, -1):
                if R[i] > .004: s.ball(R[i], c, *P[i], seg=10, **k)
    def quad(s, w, h, c, x=0, y=0, z=0, face='z', nx=1, ny=1, bump=0, seed=1, **k):   # Fläche; face z = Wand, y = Boden, x/-x = Seitenwand
        a, b = np.meshgrid(np.linspace(-w / 2, w / 2, nx + 1), np.linspace(-h / 2, h / 2, ny + 1), indexing='ij'); a, b = a.ravel(), b.ravel(); o = np.zeros_like(a)
        if bump: R = np.random.default_rng(seed); o = sum(bump / (i + 1) * np.sin(a * R.uniform(.5, 1.6) * (i + 1) + R.uniform(0, 6)) * np.cos(b * R.uniform(.5, 1.6) * (i + 1) + R.uniform(0, 6)) for i in range(3))
        v = {'z': np.stack([a, b, o], 1), 'y': np.stack([a, o, b], 1), 'x': np.stack([o, b, a], 1), '-x': np.stack([o, b, -a], 1)}[face]; n = {'z': [0, 0, 1], 'y': [0, 1, 0], 'x': [1, 0, 0], '-x': [-1, 0, 0]}[face]; m = ny + 1; g = (np.arange(nx)[:, None] * m + np.arange(ny)).ravel(); f = np.concatenate([np.stack([g, g + 1, g + m], 1), np.stack([g + 1, g + m + 1, g + m], 1)])
        N = np.tile(V(n, float), (len(v), 1))
        if bump and face == 'y': G = o.reshape(nx + 1, ny + 1); gx, gz = np.gradient(G, w / nx, h / ny); N = np.stack([-gx.ravel(), np.ones(len(v)), -gz.ravel()], 1); N /= np.linalg.norm(N, axis=1, keepdims=True)
        return s.add(v + V([x, y, z]), N, f, c, **k)
    def torus(s, R, r, c, x=0, y=0, z=0, face='y', arc=1, **k):
        a = np.linspace(0, 2 * np.pi * arc, max(5, int(26 * arc)), endpoint=arc < 1); p = np.stack([np.cos(a) * R, 0 * a, np.sin(a) * R], 1) if face == 'y' else np.stack([np.cos(a) * R, np.sin(a) * R, 0 * a], 1) if face == 'z' else np.stack([0 * a, np.cos(a) * R, np.sin(a) * R], 1)
        return s.tube(p + V([x, y, z]), r, c, sub=2, closed=arc >= 1, **k)
    def lamp(s, x, y, z, c='#ffd9a0', p=40, day=.12, r=.15): q = s.M[-1] @ V([x, y, z, 1.]); s.lamps.append((q[:3].tolist(), hexc(c).tolist(), p, day, r)); return s
    def spot(s, name, x, y, z, **k): q = s.M[-1] @ V([x, y, z, 1.]); s.meta.setdefault('spots', {})[name] = [round(float(i), 3) for i in q[:3]]; return s
    def merge(s):
        o = 0; F = []
        for p in s.parts: F.append(p['f'] + o); o += len(p['v'])
        return {k: np.concatenate([p[k] for p in s.parts]) for k in ('v', 'n', 'c', 'uv', 'p')} | {'f': np.concatenate(F)}
def write(path, m, meta, uv1=None, local=False):   # local: Eckennummern zählen je Ding von 0, dann reichen 16 Bit
    n = len(m['v']); S = max(1., np.abs(m['v']).max()) / 32767; c = np.clip(m['c'], 0, 1) ** (1 / 2.2)
    A = [('position', 'i16', 3, (m['v'] / S).round().astype('<i2'), S), ('normal', 'i8', 4, np.c_[(m['n'] * 127).round(), np.zeros(n)].astype('i1'), 1), ('color', 'u8', 4, np.c_[c * 255, np.zeros(n)].round().astype('u1'), 1), ('uv', 'f16', 2, m['uv'].astype('<f2'), 1),
         ('prop', 'u8', 4, np.c_[m['p'][:, 0], np.clip(m['p'][:, 1:], 0, 4) * [255, 63, 63]].round().clip(0, 255).astype('u1'), 1)]
    if uv1 is not None: A.append(('uv1', 'u16', 2, (uv1.clip(0, 1) * 65535).round().astype('<u2'), 1))
    A.append(('index', 'u32' if n > 65535 and not local else 'u16', 1, m['f'].astype('<u4' if n > 65535 and not local else '<u2').ravel(), 1)); blob, at = b'', []
    for nm, t, k, a, sc in A: b = a.tobytes(); at.append(dict(n=nm, t=t, c=k, o=len(blob), l=a.size, s=sc)); blob += b + b'\0' * (-len(b) % 4)
    h = json.dumps(dict(meta, attrs=at)).encode(); h += b' ' * (-len(h) % 4); os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'wb').write(struct.pack('<I', len(h)) + h + blob); return len(h) + len(blob)
