#!/usr/bin/env python3
"""Hunde und Katzen fuer RicoReWi World: Koerper aus weich verschmolzenen Muskelformen (Abstandsfeld), mit Knochen, Fellfarben und Felllaenge.
Eigene Arbeit, keine fremden Modelle.  python3 tools/tiere.py ricorewi-world/assets/pets
Attribute je Eckpunkt: _fur (0 = Nase/Augen/Krallen, 1 = volles Fell), _c0.._cN (Fellfarben)."""
import sys, os, json, struct
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter


def cone(p, a, b, ra, rb, sx=1., sz=1.):
    """Kegelstumpf mit runden Enden; sx/sz: Querschnitt stauchen"""
    a, b = np.array(a, float), np.array(b, float); q = p.copy(); q[:, 0] = a[0] + (p[:, 0] - a[0]) / sx if sx != 1 else p[:, 0]; d = b - a; L = d @ d
    t = np.clip(((q - a) @ d) / L, 0, 1); c = a + t[:, None] * d; v = q - c
    if sz != 1: v[:, 2] /= sz
    return (np.linalg.norm(v, axis=1) - (ra + (rb - ra) * t)) * min(1, sx, sz)


def ell(p, c, r, rx=0):
    q = p - np.array(c, float)
    if rx: s, k = np.sin(rx), np.cos(rx); q = np.c_[q[:, 0], q[:, 1] * k + q[:, 2] * s, -q[:, 1] * s + q[:, 2] * k]
    r = np.array(r, float); k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / r ** 2, axis=1) + 1e-9; return k0 * (k0 - 1) / k1


def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25


def noise(p, s, seed=1):
    """weiches Rauschen im Raum"""
    q = p * s; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); o = 0
    def h(x, y, z): n = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): o = o + h(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz) * (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
    return o


# ---------------------------------------------------------------- Bauplaene (Meter, Blick nach +Z)
def dog(o):
    """o: leg (Beinlaenge), len (Rumpf), fat, muzzle, ears, tail, head, furl"""
    L, B, F, Z, H = o['leg'], o['len'], o['fat'], o['muzzle'], o['head']; y = L; zc, zh = .20 * B, -.25 * B; hz, hy = zc + .225 * o.get('nk', 1), y + .205 * o.get('nk', 1)
    J = {'root': (None, (0, y, 0)), 'hips': ('root', (0, y + .03, zh + .06)), 'chest': ('root', (0, y + .02, .02)), 'neck': ('chest', (0, y + .06, zc + .04)), 'head': ('neck', (0, hy - .02, hz - .035)), 'jaw': ('head', (0, hy - .035 * H, hz + .01))}
    P = [('chest', 'cone', (0, y - .012, zc - .005), (0, y + .005, -.03), .122 * F, .108 * F, .86, 1, .05), ('chest', 'cone', (0, y - .070, zc + .015), (0, y - .068, .02), .075 * F, .062 * F, .9, 1, .05), ('hips', 'cone', (0, y + .008, -.02), (0, y + .02, zh), .100 * F, .098 * F, .88, 1, .06),
         ('neck', 'cone', (0, y + .035, zc + .01), (0, hy - .030, hz - .035), .102 * F, .072 * H, .92, 1, .06),
         ('head', 'ell', (0, hy, hz), (.066 * H, .062 * H, .082 * H), 0, .03), ('head', 'cone', (0, hy - .016 * H, hz + .05 * H), (0, hy - .028 * H, hz + (.075 + Z) * H), .042 * H, .027 * H, 1.05, 1, .035), ('jaw', 'cone', (0, hy - .044 * H, hz + .02 * H), (0, hy - .050 * H, hz + (.055 + Z) * H), .028 * H, .017 * H, 1.2, 1, .012)]
    for s in (-1, 1):
        P += [('head', 'ell', (s * .036 * H, hy - .022 * H, hz + .022 * H), (.032 * H, .036 * H, .045 * H), 0, .03), ('head', 'ell', (s * .027 * H, hy + .028 * H, hz + .052 * H), (.018 * H, .013 * H, .022 * H), 0, .02)]
        n = 'R' if s < 0 else 'L'; e = 'ear' + n; J[e] = ('head', (s * .045 * H, hy + .045 * H, hz - .02 * H))
        if o['ears'] == 'point': P += [(e, 'cone', (s * .042 * H, hy + .042 * H, hz - .018 * H), (s * .060 * H, hy + .135 * H, hz - .022 * H), .032 * H, .006, 1, .42, .014)]
        elif o['ears'] == 'half': P += [(e, 'cone', (s * .045 * H, hy + .040 * H, hz - .015 * H), (s * .062 * H, hy + .085 * H, hz - .012 * H), .030 * H, .022 * H, 1, .4, .014), (e, 'cone', (s * .062 * H, hy + .085 * H, hz - .010 * H), (s * .070 * H, hy + .050 * H, hz + .030 * H), .022 * H, .008 * H, 1, .5, .010)]
        else: P += [(e, 'cone', (s * .056 * H, hy + .036 * H, hz - .008 * H), (s * .080 * H, hy - .045 * H, hz + .012 * H), .028 * H, .026 * H, .42, 1, .012)]
        f, x = 'f' + n, s * .074 * F
        a, b, c = (x, y - .01, zc - .02), (x * 1.02, y * .60, zc - .075), (x * 1.0, y * .235, zc - .055); J[f + '0'] = ('chest', a); J[f + '1'] = (f + '0', b); J[f + '2'] = (f + '1', c)
        P += [(f + '0', 'cone', a, b, .066 * F, .040, .75, 1, .045), (f + '1', 'cone', b, (c[0], c[1] + .01, c[2]), .036, .0215, 1, 1, .02), (f + '2', 'cone', c, (c[0], .035, c[2] + .012), .0215, .021, 1, 1, .012), (f + '2', 'ell', (c[0], .021, c[2] + .036), (.031, .022, .043), 0, .014)]
        for t in (-1.5, -.5, .5, 1.5): P += [(f + '2', 'ell', (c[0] + t * .0135, .017, c[2] + .066 - abs(t) * .006), (.0092, .0145, .019), 0, .005)]
        h, x = 'h' + n, s * .070 * F
        a, b, c = (x, y + .01, zh - .01), (x * 1.2, y * .575, zh + .055), (x * 1.12, y * .285, zh - .085); J[h + '0'] = ('hips', a); J[h + '1'] = (h + '0', b); J[h + '2'] = (h + '1', c)
        P += [(h + '0', 'cone', (x * .9, y - .005, zh - .005), b, .088 * F, .047, .72, 1, .05), (h + '1', 'cone', b, c, .043, .0225, 1, 1, .025), (h + '2', 'cone', c, (c[0], .036, c[2] + .032), .0215, .021, 1, 1, .012), (h + '2', 'ell', (c[0], .021, c[2] + .056), (.030, .022, .043), 0, .014)]
        for t in (-1.5, -.5, .5, 1.5): P += [(h + '2', 'ell', (c[0] + t * .013, .017, c[2] + .086 - abs(t) * .006), (.009, .0145, .019), 0, .005)]
    T = o['tail']; r = o.get('tailr', .024)
    T0 = {'down': [(0, y + .045, zh - .075), (0, y - .06, zh - .155), (0, y - .19, zh - .195), (0, y - .29, zh - .175)], 'up': [(0, y + .055, zh - .07), (0, y + .13, zh - .15), (0, y + .23, zh - .175), (0, y + .32, zh - .14)], 'curl': [(0, y + .06, zh - .065), (0, y + .16, zh - .13), (.02, y + .215, zh - .055), (.05, y + .165, zh + .02)], 'stub': [(0, y + .055, zh - .07), (0, y + .09, zh - .105), (0, y + .12, zh - .13), (0, y + .15, zh - .145)]}[T]
    for i in range(3): J['tail%d' % i] = ('hips' if not i else 'tail%d' % (i - 1), T0[i]); P += [('tail%d' % i, 'cone', T0[i], T0[i + 1], r * (.85, 1.25, 1.1)[i], r * (1.25, 1.1, .35)[i], 1, 1, .02)]
    return J, P, dict(nose=(0, hy - .017 * H, hz + (.099 + Z) * H, .0145 * H), eyes=[(s * .036 * H, hy + .010 * H, hz + .066 * H, .0118 * H) for s in (-1, 1)], hy=hy, hz=hz, y=y, zc=zc, zh=zh, H=H, Z=Z, surf=1)


def cat(o):
    y = .205; zc, zh = .115, -.145; hy, hz = y + .115, zc + .115; F = o['fat']; H = .92
    J = {'root': (None, (0, y, 0)), 'hips': ('root', (0, y + .01, zh + .03)), 'chest': ('root', (0, y + .008, .01)), 'neck': ('chest', (0, y + .025, zc + .02)), 'head': ('neck', (0, hy - .012, hz - .022)), 'jaw': ('head', (0, hy - .022, hz + .008))}
    P = [('chest', 'cone', (0, y - .006, zc - .005), (0, y - .004, -.015), .062 * F, .064 * F, .84, 1, .03), ('hips', 'cone', (0, y - .004, -.02), (0, y + .004, zh), .064 * F, .061 * F, .86, 1, .04), ('neck', 'cone', (0, y + .015, zc), (0, hy - .018, hz - .018), .049, .038, .95, 1, .03),
         ('head', 'ell', (0, hy, hz), (.048 * H, .043 * H, .047 * H), 0, .02), ('head', 'ell', (0, hy - .012, hz + .036), (.022, .016, .018), 0, .016), ('jaw', 'ell', (0, hy - .025, hz + .026), (.017, .010, .020), 0, .010)]
    for s in (-1, 1):
        n = 'R' if s < 0 else 'L'; e = 'ear' + n; J[e] = ('head', (s * .028, hy + .028, hz - .006))
        P += [('head', 'ell', (s * .024, hy - .010, hz + .014), (.022, .020, .024), 0, .015), ('head', 'ell', (s * .0095, hy - .015, hz + .046), (.0105, .0085, .009), 0, .006), (e, 'cone', (s * .027, hy + .026, hz - .006), (s * .040, hy + .074, hz - .004), .0215, .003, 1, .42, .009)]
        f, x = 'f' + n, s * .036
        a, b, c = (x, y - .01, zc - .015), (x, y * .60, zc - .040), (x, y * .23, zc - .026); J[f + '0'] = ('chest', a); J[f + '1'] = (f + '0', b); J[f + '2'] = (f + '1', c)
        P += [(f + '0', 'cone', a, b, .034 * F, .021, .75, 1, .025), (f + '1', 'cone', b, c, .0195, .0135, 1, 1, .012), (f + '2', 'cone', c, (x, .018, c[2] + .004), .0135, .0125, 1, 1, .008), (f + '2', 'ell', (x, .0125, c[2] + .017), (.0165, .0125, .0225), 0, .008)]
        for t in (-1.5, -.5, .5, 1.5): P += [(f + '2', 'ell', (x + t * .0072, .0095, c[2] + .034 - abs(t) * .003), (.0052, .0082, .0088), 0, .003)]
        h, x = 'h' + n, s * .038
        a, b, c = (x, y - .002, zh - .005), (x * 1.2, y * .57, zh + .040), (x * 1.1, y * .27, zh - .042); J[h + '0'] = ('hips', a); J[h + '1'] = (h + '0', b); J[h + '2'] = (h + '1', c)
        P += [(h + '0', 'cone', a, b, .050 * F, .027, .72, 1, .03), (h + '1', 'cone', b, c, .025, .0135, 1, 1, .014), (h + '2', 'cone', c, (c[0], .019, c[2] + .014), .0135, .013, 1, 1, .008), (h + '2', 'ell', (c[0], .0125, c[2] + .030), (.0165, .0125, .024), 0, .008)]
        for t in (-1.5, -.5, .5, 1.5): P += [(h + '2', 'ell', (c[0] + t * .0072, .0095, c[2] + .048 - abs(t) * .003), (.0052, .0082, .0088), 0, .003)]
    T0 = [(0, y + .022, zh - .045), (0, y + .060, zh - .125), (0, y + .135, zh - .175), (0, y + .225, zh - .165)]; r = o['tailr']
    for i in range(3): J['tail%d' % i] = ('hips' if not i else 'tail%d' % (i - 1), T0[i]); P += [('tail%d' % i, 'cone', T0[i], T0[i + 1], r, r * (1, 1, .8)[i], 1, 1, .012)]
    return J, P, dict(nose=(0, hy - .0075, hz + .0535, .0055), eyes=[(s * .0185, hy + .0065, hz + .0345, .0098) for s in (-1, 1)], hy=hy, hz=hz, y=y, zc=zc, zh=zh, H=.6, Z=.02, cat=1)


def field(p, P, each=False):
    d = None; A = []
    for q in P:
        v = cone(p, *q[2:8]) if q[1] == 'cone' else ell(p, q[2], q[3], q[4]); k = q[-1]
        if each: A.append(v)
        d = v if d is None else smin(d, v, k)
    return (d, np.array(A)) if each else d


def axis(lo, hi, dens):
    """Gitterlinien mit veraenderlicher Dichte: dens(x) = Schrittweite"""
    o = [lo]
    while o[-1] < hi: o.append(o[-1] + dens(o[-1]))
    return np.array(o)


def ball(c, r, n=9, m=6, sy=1.):
    V, I = [], []
    for j in range(m + 1):
        for i in range(n + 1): a, b = i / n * 2 * np.pi, j / m * np.pi; V.append((np.sin(b) * np.cos(a), np.cos(b) * sy, np.sin(b) * np.sin(a)))
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; I += [(a, a + 1, a + n + 1), (a + 1, a + n + 2, a + n + 1)]
    V = np.array(V); return V * r + np.array(c[:3]), V / np.linalg.norm(V, axis=1, keepdims=True), np.array(I)


def hexc(h): h = h.lstrip('#'); return (np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.) ** 2.2
mix = lambda a, b, t: a * (1 - t[:, None]) + b * t[:, None]
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def coat(name, V, N, M, legs, foot):
    x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; S = M['H']; n1, n2 = noise(V, 9 / S, 3), noise(V, 26 / S, 5); w = (n1 - .5) * .10 * S * 1.2; top = (y - (M['y'] + w)) / (.10 * S); hd = step(M['hz'] - .06 * S, M['hz'] - .01 * S, z) * step(M['hy'] - .12 * S, M['hy'] - .06 * S, y); mz = step(M['hz'] + .045 * S, M['hz'] + .085 * S, z) * hd; belly = step(.25, -.75, N[:, 1]) * (1 - legs); col = lambda h: np.tile(hexc(h), (len(V), 1)); g = 1 + (n2 - .5)[:, None] * .34
    if name == 'schaefer': c = col('#a8713a'); c = mix(c, hexc('#d9b98a'), np.clip(belly + step(M['y'] * .6, M['y'] * .2, y) * .4, 0, 1)); c = mix(c, hexc('#1c1714'), step(-.35, .25, top) * (1 - hd) * (1 - legs * .8)); c = mix(c, hexc('#1a1513'), mz * .9); c = mix(c, hexc('#33241a'), hd * step(M['hy'] + .03 * S, M['hy'] + .06 * S, y))
    elif name == 'husky': c = col('#5b6068'); wt = np.clip(step(.35, -.25, top) * (1 - hd) + legs + belly, 0, 1); c = mix(c, hexc('#f1efea'), wt); f = hd * np.clip(step(M['hy'] + .034 * S, M['hy'] + .008 * S, y) + step(.014 * S, .004 * S, np.abs(x - .030 * S)) * step(M['hy'] + .055 * S, M['hy'] + .03 * S, y) * step(M['hz'], M['hz'] + .03 * S, z), 0, 1); c = mix(c, hexc('#f4f2ee'), f)
    elif name == 'schwarz': c = col('#17151a'); c = mix(c, hexc('#d9d4cb'), step(.05, .0, x) * step(M['zc'], M['zc'] + .05, z) * step(M['y'] + .04, M['y'] - .04, y) * .9)
    elif name == 'golden': c = col('#c98f4a'); c = mix(c, hexc('#ecd3a2'), np.clip(belly + .55 * step(M['y'], M['y'] * .4, y) + mz * .3, 0, 1))
    elif name == 'schoko': c = col('#4a2a1a'); c = mix(c, hexc('#6b4128'), belly * .6)
    elif name == 'gefleckt': c = col('#f0ebe1'); c = mix(c, hexc('#3a2a22'), step(.60, .66, noise(V, 7 / S, 11))); c = mix(c, hexc('#3a2a22'), hd * step(.012 * S, .022 * S, x) * (1 - mz))
    elif name == 'strasse': c = col('#8b6238'); st = step(.56, .72, noise(V * [1, .35, 1], 34 / S, 8)); c = mix(c, hexc('#3b2717'), st * .75 * (1 - belly)); c = mix(c, hexc('#e9e0d0'), np.clip(step(.055, .01, x) * step(M['zc'] - .02, M['zc'] + .04, z) * step(M['y'] + .05, M['y'] - .02, y) + foot, 0, 1)); c = mix(c, hexc('#2a1d15'), mz * .7)
    elif name == 'terrier': c = col('#f3efe6'); c = mix(c, hexc('#a5602c'), step(.57, .62, noise(V, 6 / S, 21)) * (1 - legs)); c = mix(c, hexc('#a5602c'), hd * step(.010 * S, .020 * S, x) * (1 - mz))
    elif name == 'grau': c = col('#9b9a98'); c = mix(c, hexc('#5a5958'), step(.45, .7, n1) * .6); c = mix(c, hexc('#e6e3dc'), np.clip(mz + foot, 0, 1))
    elif name == 'rot2': c = col('#9a4a20'); c = mix(c, hexc('#f0dcc0'), np.clip(belly + mz * .6 + foot, 0, 1))
    elif name in ('tiger', 'rot'):
        A, B2, W2 = (('#8d8272', '#2f2822', '#d9cfbd') if name == 'tiger' else ('#d28a44', '#96501c', '#f3dfc2')); c = col(A); s = np.sin(z * 128 + np.sin(y * 34) * 1.1 + n1 * 2.4) * .5 + .5; s = np.where(legs > .5, np.sin(y * 150 + n1 * 3) * .5 + .5, s); s = np.where(hd > .5, np.sin(x * 330 + n1 * 2) * .5 + .5, s); tl = z < M['zh'] - .055; s = np.where(tl, np.sin((y - z) * 120) * .5 + .5, s); c = mix(c, hexc(B2), step(.45, .75, s) * (1 - belly) * (1 - mz) * .85); c = mix(c, hexc(W2), np.clip(belly * .8 + mz * .8, 0, 1))
    elif name == 'smoking': c = col('#151317'); wt = np.clip(step(.030, .012, x) * step(M['zc'] - .02, M['zc'] + .03, z) * step(M['y'] + .06, M['y'] + .01, y) + foot + belly * .8 + mz * step(M['hy'] + .002, M['hy'] - .008, y), 0, 1); c = mix(c, hexc('#f3f0ea'), wt)
    elif name == 'gluecks': c = col('#f3eee5'); a = noise(V, 14, 31); b = noise(V, 13, 47); c = mix(c, hexc('#c9742e'), step(.55, .60, a) * (1 - belly)); c = mix(c, hexc('#201a1a'), step(.57, .62, b) * (1 - belly))
    elif name == 'siam': c = col('#e4d3ba'); c = mix(c, hexc('#3a2a24'), np.clip(foot + mz + legs * .5 + step(M['zh'] - .05, M['zh'] - .09, z) + step(M['hy'] + .035, M['hy'] + .05, y) * hd, 0, 1))
    else: raise SystemExit(name)
    return np.clip(c * g, 0, 1)


def build(out, id_, plan, coats, res):
    J, P, M = plan; hz, H = M['hz'], M['H']; cs = M.get('cat'); pts = np.array([q[2] for q in P] + [q[3] for q in P if q[1] == 'cone']); lo, hi = pts.min(0) - (.05 if cs else .13), pts.max(0) + (.05 if cs else .13)
    face = lambda z: hz - .03 * H < z
    ax = axis(0 - 1e-4, hi[0], lambda v: res * (.55 if v < .075 * H else .8)); ax = np.r_[-ax[:0:-1], ax]
    ay = axis(-.012, hi[1], lambda v: res * (.45 if v < .05 * (.55 if cs else 1) else .55 if v > M['hy'] - .075 * H else 1.15)); az = axis(lo[2], hi[2], lambda v: res * (.52 if face(v) else 1.1))
    g = np.stack(np.meshgrid(ax, ay, az, indexing='ij'), -1).reshape(-1, 3); D = np.concatenate([field(q, P) for q in np.array_split(g, 24)]).reshape(len(ax), len(ay), len(az))
    v, f, _, _ = marching_cubes(D.astype(np.float32), 0.)
    V = np.c_[np.interp(v[:, 0], range(len(ax)), ax), np.interp(v[:, 1], range(len(ay)), ay), np.interp(v[:, 2], range(len(az)), az)]
    def grad(V): e = 6e-4; return np.stack([field(V + np.eye(3)[k] * e, P) - field(V - np.eye(3)[k] * e, P) for k in range(3)], -1) / (2 * e)
    for _ in range(2): G = grad(V); V = V - G * (field(V, P) / np.maximum(.2, (G * G).sum(1)))[:, None]
    # Winzige Dreiecke zusammenfassen (Eckpunkte verschmelzen)
    key = np.arange(len(V)); ln = np.linalg.norm(V[f] - V[np.roll(f, 1, 1)], axis=2)
    for a, b in np.c_[f.ravel(), np.roll(f, 1, 1).ravel()][np.argsort(ln.ravel())]:
        if np.linalg.norm(V[a] - V[b]) > res * .34: break
        ra, rb = a, b
        while key[ra] != ra: ra = key[ra]
        while key[rb] != rb: rb = key[rb]
        if ra != rb: key[rb] = ra
    for i in range(len(key)):
        r = i
        while key[r] != r: r = key[r]
        key[i] = r
    f = key[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; u, f = np.unique(f, return_inverse=True); f = f.reshape(-1, 3); V = V[u]
    N = grad(V); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; fn = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]])
    if (fn * N[f[:, 0]]).sum() < 0: f = f[:, ::-1]
    # Knochengewichte
    names = list(J); ji = {n: i for i, n in enumerate(names)}; _, A = field(V, P, True); sg = .016 if not cs else .009; W = np.zeros((len(V), len(names)))
    for q, a in zip(P, A): W[:, ji[q[0]]] = np.maximum(W[:, ji[q[0]]], np.exp(-np.maximum(a - A.min(0), 0) / sg))
    # Uebergaenge an den Gelenken weicher
    bone = lambda *s: W[:, [i for i, n in enumerate(names) if n[0:2] in s or n in s]].sum(1) / W.sum(1); legs = np.clip(bone('fL', 'fR', 'hL', 'hR'), 0, 1) * step(M['y'] * .95, M['y'] * .7, V[:, 1]); foot = legs * step(M['y'] * .28, M['y'] * .16, V[:, 1])
    fur = np.ones(len(V)); fur *= 1 - .55 * legs; hd = step(hz + .02 * H, hz + .07 * H, V[:, 2]); fur *= 1 - .84 * hd; fur *= 1 - .45 * step(hz - .05 * H, hz, V[:, 2]) * step(M['hy'] - .06 * H, M['hy'] - .02 * H, V[:, 1]); fur *= 1 - .75 * step(.03 if not cs else .016, .012 if not cs else .006, V[:, 1]); ears = np.clip(bone('ea'), 0, 1); fur *= 1 - .82 * ears; fur = np.clip(fur, .12, 1)
    C = [coat(c, V, N, M, legs, foot) for c in coats]; inner = ears * step(.2, .8, N[:, 2]) * (0 if any('cone' == q[1] and q[0] == 'earL' and q[6] < .6 for q in P) else 1)
    lid = np.zeros(len(V))
    for e in M['eyes']: lid = np.maximum(lid, step(e[3] * 1.75, e[3] * 1.15, np.linalg.norm(V - np.array([e[0], e[1], e[2] if cs else np.interp(.5, [0, 1], [e[2], e[2]])]), axis=1)))
    C = [mix(c, hexc('#b07a70') * .9, inner * .38) for c in C]
    C = [mix(c, hexc('#17100d'), lid * .7) for c in C]
    # Augen, Nase, Ballen
    X = [V]; NN = [N]; I = [f]; FF = [fur]; WW = [W]; CC = [[c] for c in C]; nv = len(V)
    def extra(c, r, bn, cols, sy=1., n=12, m=8):
        nonlocal nv; v, nn, i = ball(c, r, n, m, sy); w = np.zeros((len(v), len(names))); w[:, ji[bn]] = 1; X.append(v); NN.append(nn); I.append(i + nv); FF.append(np.zeros(len(v))); WW.append(w); nv += len(v)
        for k, q in enumerate(CC): q.append(cols(v, nn, k))
    if M.get('surf'):   # Augen genau auf die Oberflaeche setzen
        E2 = []
        for e in M['eyes']:
            z = np.linspace(e[2] - .06 * H, e[2] + .08 * H, 600); q = np.c_[np.full(600, e[0]), np.full(600, e[1]), z]; i = np.where(field(q, P) < 0)[0]; E2.append((e[0], e[1], z[i[-1]] - e[3] * .42, e[3]))
        M['eyes'] = E2
    for e in M['eyes']: fur[np.linalg.norm(V - np.array(e[:3]), axis=1) < e[3] * 1.9] = .12
    FF[0] = fur
    for e in M['eyes']:
        def ec(v, nn, k, e=e):
            s = np.sign(e[0]); d = np.array([s * (.55 if not cs else .42), .06, .83 if not cs else .9]); d /= np.linalg.norm(d); a = nn @ d; blue = coats[k] in ('husky', 'siam'); iris = hexc('#7fb4e0') if blue else hexc('#4d2a12') if not cs else hexc('#b9b03a' if coats[k] in ('smoking', 'rot') else '#7fa05a'); c = np.tile(hexc('#1a1210') if not cs else iris, (len(v), 1)); c[a > .62] = iris
            if cs: c[(np.abs(v[:, 0] - e[0] - d[0] * e[3] * .9) < e[3] * .26) & (a > .5)] = 0
            else: c[a > .88] = 0
            return c
        extra(e, e[3], 'head', ec, 1., 16, 12)
    ns = M['nose']; dark = lambda v, nn, k: np.tile(hexc('#c98a80') if cs and coats[k] in ('rot', 'gluecks') else hexc('#3a2a26') if coats[k] == 'schoko' else hexc('#0d0b0c'), (len(v), 1)); extra(ns, ns[3], 'head', dark, .72)
    V, N, f, fur, W = np.vstack(X), np.vstack(NN), np.vstack(I), np.hstack(FF), np.vstack(WW)
    o = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, o, 1); w[w < .04 * w[:, :1]] = 0; w /= w.sum(1, keepdims=True); wu = np.round(w * 255).astype(int); wu[:, 0] += 255 - wu.sum(1)
    blob = bytearray(); bv, ac = [], []
    def acc(a, ct, ty, tgt=34962, norm=False, mm=False):
        while len(blob) % 4: blob.append(0)
        bv.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, **({'target': tgt} if tgt else {}), **({'byteStride': a.strides[0]} if tgt == 34962 else {})}); blob.extend(a.tobytes()); x = {'bufferView': len(bv) - 1, 'componentType': ct, 'count': len(a), 'type': ty}
        if norm: x['normalized'] = True
        if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        ac.append(x); return len(ac) - 1
    at = {'POSITION': acc(V.astype('<f4'), 5126, 'VEC3', mm=True), 'NORMAL': acc(np.c_[np.round(N * 127), np.zeros(len(N))].astype('i1'), 5120, 'VEC3', norm=True), 'JOINTS_0': acc(o.astype('u1'), 5121, 'VEC4'), 'WEIGHTS_0': acc(wu.astype('u1'), 5121, 'VEC4', norm=True)}
    for k, q in enumerate(CC): c = np.vstack(q); at['_C%d' % k] = acc(np.c_[np.round(np.sqrt(c) * 255), np.round(fur * 255)].astype('u1'), 5121, 'VEC4', norm=True)
    pr = {'attributes': at, 'indices': acc(f.astype('<u2').reshape(-1), 5123, 'SCALAR', 34963), 'material': 0}
    pos = {n: np.array(J[n][1]) for n in names}; nodes = [{'name': id_, 'children': [1, len(names) + 1]}]
    for n in names:
        p = J[n][0]; q = {'name': n, 'translation': (pos[n] - (pos[p] if p else 0)).tolist()}; k = [ji[m] + 1 for m in names if J[m][0] == n]
        if k: q['children'] = k
        nodes.append(q)
    nodes.append({'name': 'fell', 'mesh': 0, 'skin': 0}); ib = np.array([np.r_[np.eye(4)[:3].T.reshape(-1), 0, 0, 0, 0][:0] if 0 else np.block([[np.eye(3), -pos[n][:, None]], [np.zeros((1, 3)), 1]]).T.reshape(-1) for n in names], '<f4')
    js = {'asset': {'version': '2.0', 'generator': 'easygames tools/tiere.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': nodes, 'meshes': [{'name': id_, 'primitives': [pr]}], 'skins': [{'joints': list(range(1, len(names) + 1)), 'inverseBindMatrices': acc(ib, 5126, 'MAT4', None)}], 'materials': [{'name': 'fell', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .85}}], 'accessors': ac, 'bufferViews': bv}
    while len(blob) % 4: blob.append(0)
    js['buffers'] = [{'byteLength': len(blob)}]; t = json.dumps(js, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); fn = os.path.join(out, id_ + '.glb')
    open(fn, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(blob)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(blob), 0x004E4942) + blob); print(id_, len(V), 'Punkte', len(f), 'Dreiecke', os.path.getsize(fn) // 1024, 'KB')


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    build(out, 'hund_gross', dog(dict(leg=.47, len=1.0, fat=1.0, muzzle=.075, ears='point', tail='down', head=1.24, tailr=.034)), ['schaefer', 'husky', 'schwarz', 'strasse'], .0165)
    build(out, 'hund_lab', dog(dict(leg=.42, len=.98, fat=1.1, muzzle=.062, ears='flop', tail='up', head=1.26, tailr=.024)), ['golden', 'schwarz', 'schoko', 'gefleckt'], .0165)
    build(out, 'hund_klein', dog(dict(leg=.235, len=.70, fat=.80, muzzle=.045, ears='half', tail='stub', head=1.0, tailr=.016, nk=.74)), ['terrier', 'strasse', 'grau', 'rot2'], .0125)
    build(out, 'katze', cat(dict(fat=1.0, tailr=.0125)), ['tiger', 'rot', 'smoking', 'gluecks', 'siam'], .0072)
