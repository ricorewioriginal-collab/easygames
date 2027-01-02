"""Marktrausch: 3D-Modelle aller Waren (Verpackungs-Grundformen mit Etikett-UV + Obst, Gemüse, Backwaren mit Eckpunktfarben). Maße in Metern, Unterkante y=0."""
import sys, math, pathlib, numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from netz import *
OUT = pathlib.Path(__file__).resolve().parents[2] / 'anmacha-markthalle/assets/models'; pi = math.pi; rng = np.random.default_rng(4)
# Etikett-UV: Bild oben (v .125–1), darunter 8 Farbfelder: 0 Körper, 1 Deckel, 2 Metall, 3 Papier/Seite, 4 Inhalt, 5 Weiß, 6 Akzent, 7 Dunkel
SW = lambda i: ((i + .5) / 8, .0625); LB = lambda u, v: (min(max(u, .004), .996), .129 + .867 * min(max(v, 0), 1)); K = 'druck'; M = {}
half = lambda t: (t + .25) % .5 * 2          # Motiv vorne und hinten je einmal (t=0 ist vorne)
def dreh(rows, n=24, sq=None, mod=None):
    """rows: (radius, höhe, feld) – feld = Farbfeld-Nr. oder ('L', v) fürs Etikett; Wechsel bekommt eigene Ringe"""
    N = Netz(); i = 0
    while i < len(rows) - 1:
        a, b = rows[i], rows[i + 1]; L = isinstance(b[2], tuple)
        for h in ((.25, .75), (.75, 1.25)) if L else ((0, 1),):
            q = n // 2 if L else n; V = []; U = []
            for rr, yy, ff in (a, b):
                for j in range(q + 1):
                    t = h[0] + (h[1] - h[0]) * j / q; an = t * 2 * pi; sf = (1 / (abs(math.cos(an)) ** sq + abs(math.sin(an)) ** sq) ** (1 / sq)) if sq else 1; R = rr * sf * (mod(an, yy) if mod else 1)
                    V.append((math.sin(an) * R, yy, math.cos(an) * R)); U.append(LB(j / q, (ff if isinstance(ff, tuple) else ('L', 0 if (yy, rr) == (a[1], a[0]) else 1))[1]) if L else SW(b[2]))
            N.add(V, [(j, j + 1, q + 2 + j, q + 1 + j) for j in range(q)], k=K, uv=U)
        i += 1
    return N
def karton(w, h, d, b=.003, side=3, top=3):
    N = Netz(); N.box(w, h, d, 0, h / 2, 0, k=K, b=b); V = N.v[0]; F = []; U = []; W = []; n = 0
    for f in N.f:
        P = V[list(f)]; nn = np.cross(P[1] - P[0], P[2] - P[0]); nn /= np.linalg.norm(nn) + 1e-12
        for p in P: W.append(p); U.append(LB((p[0] / w + .5) if nn[2] > 0 else (.5 - p[0] / w), p[1] / h) if abs(nn[2]) > .9 else SW(side if abs(nn[0]) > .5 else top))
        F.append(tuple(range(n, n + len(f)))); n += len(f)
    return Netz().add(W, F, k=K, uv=U)
def beutel(w, h, d, nx=12, ny=14, kn=.004, seal=.07, base=False):
    """Kissenbeutel mit Siegelnaht oben (und unten) und Knitterfalten"""
    N = Netz(); ph = rng.uniform(0, 6, 8)
    for s in (1, -1):
        V = []; U = []
        for j in range(ny + 1):
            v = j / ny; e = min(1, v / (seal if not base else 1e-6) * .5 + (.35 if base else 0)) if v < .3 else 1; t = min(1, (1 - v) / seal); puff = (math.sin(pi * min(1, max(0, (v - (0 if base else seal * .6)) / (1 - seal * 1.4 if not base else 1 - seal)))) ** .42 if not base else min(1, (1 - v) / .55) ** .6)
            for i in range(nx + 1):
                u = i / nx * 2 - 1; prof = max(0, 1 - abs(u) ** 2.6) ** .6; cr = kn * (math.sin(u * 9 + v * 7 + ph[0]) * math.sin(v * 17 + ph[1] + u * 3) + .7 * math.sin(u * 21 + ph[2]) * (1 - min(1, abs(v - .5) * 1.0)) * (1 - t + .2)); z = d / 2 * prof * puff + cr * prof * puff
                x = u * w / 2 * (1 - .07 * puff * (1 - abs(u)) * 0 - .05 * math.sin(pi * v)); V.append((x, v * h, s * max(z, .0012))); U.append(LB(i / nx if s > 0 else 1 - i / nx, v))
        N.add(V, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i)[::s] for j in range(ny) for i in range(nx)], k=K, uv=U)
    return N
def sw(N0, i):   # Netz-Teil in Farbfeld i einfärben
    N0.uv = [np.tile(SW(i), (len(v), 1)) for v in N0.v]; N0.k = [K] * len(N0.k); return N0
def P(i): return lambda: None
def teil(N, i, fn): q = Netz(); fn(q); N.merge(sw(q, i)); return N
def hose(h0, h1, r, n=4): return [(r, h0 + (h1 - h0) * i / n) for i in range(n + 1)]
# ---------- Flaschen, Gläser, Dosen ----------
rip = lambda a, y: 1 + .012 * math.sin(a * 10) * (1 if y < .07 else 0)
M['pet'] = dreh([(0, .006, 0), (.030, 0, 0), (.043, .012, 0), (.044, .05, 0), (.041, .06, 0), (.044, .07, 0), (.041, .08, 0), (.044, .09, 0), (.0445, .095, 0), (.0445, .096, 0), (.0445, .176, ('L', 1)), (.0445, .177, 0), (.042, .187, 0), (.044, .2, 0), (.040, .225, 0), (.026, .255, 0), (.0145, .272, 0), (.0135, .285, 0), (.0165, .286, 1), (.0165, .303, 1), (.0145, .306, 1), (0, .306, 1)], 24, mod=rip)
M['bier'] = dreh([(0, .006, 4), (.026, 0, 4), (.0305, .006, 4), (.0305, .035, 4), (.0308, .036, 4), (.0308, .118, ('L', 1)), (.0305, .119, 4), (.0305, .135, 4), (.027, .155, 4), (.0165, .18, 4), (.0135, .2, 4), (.0135, .222, 4), (.0155, .224, 4), (.0155, .228, 1), (.0165, .229, 1), (.0155, .235, 1), (0, .236, 1)], 22)
M['wein'] = dreh([(0, .02, 4), (.03, 0, 4), (.037, .006, 4), (.0375, .05, 4), (.0378, .051, 4), (.0378, .145, ('L', 1)), (.0375, .146, 4), (.0375, .185, 4), (.034, .205, 4), (.018, .228, 4), (.0145, .245, 4), (.0148, .246, 6), (.0148, .3, 6), (.0135, .303, 6), (0, .303, 6)], 24)
M['sekt'] = dreh([(0, .02, 4), (.036, 0, 4), (.0435, .008, 4), (.044, .05, 4), (.0443, .051, 4), (.0443, .13, ('L', 1)), (.044, .131, 4), (.0425, .165, 4), (.03, .205, 4), (.02, .235, 6), (.0165, .27, 6), (.0175, .285, 6), (.019, .292, 6), (.0185, .31, 6), (.012, .318, 6), (0, .319, 6)], 24)
M['spiri'] = dreh([(0, .004, 4), (.036, 0, 4), (.042, .006, 4), (.042, .03, 4), (.0424, .031, 4), (.0424, .135, ('L', 1)), (.042, .136, 4), (.042, .17, 4), (.034, .188, 4), (.015, .198, 4), (.0145, .215, 4), (.019, .216, 1), (.019, .245, 1), (.017, .248, 1), (0, .248, 1)], 28, sq=5)
M['glas'] = dreh([(0, .004, 4), (.032, 0, 4), (.0385, .006, 4), (.0392, .016, 4), (.0396, .017, 4), (.0396, .085, ('L', 1)), (.039, .086, 4), (.038, .1, 4), (.033, .108, 4), (.036, .109, 1), (.0365, .124, 1), (.034, .127, 1), (0, .127, 1)], 24)
M['dose'] = dreh([(0, .003, 2), (.034, .003, 2), (.035, 0, 2), (.0375, .002, 2), (.0372, .006, 2), (.0368, .0065, 2), (.0368, .1035, ('L', 1)), (.0372, .104, 2), (.0375, .108, 2), (.035, .11, 2), (.034, .106, 2), (.022, .1065, 2), (0, .1065, 2)], 24)
M['flach'] = dreh([(0, .003, 2), (.039, .003, 2), (.0425, 0, 2), (.0428, .004, 2), (.0428, .0045, 2), (.0428, .0335, ('L', 1)), (.0432, .034, 2), (.0428, .038, 2), (.04, .038, 2), (.0385, .034, 2), (0, .0345, 2)], 24)
def _(): # Deckelbild der flachen Dose
    N = Netz(); n = 24; N.add([(0, .0348, 0)] + [(math.sin(i / n * 2 * pi) * .037, .0348, math.cos(i / n * 2 * pi) * .037) for i in range(n)], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], k=K, uv=[LB(.5, .5)] + [LB(.5 + math.sin(i / n * 2 * pi) * .3, .5 - math.cos(i / n * 2 * pi) * .5) for i in range(n)]); return N
M['flach'].merge(_())
M['muehle'] = dreh([(0, .002, 4), (.022, 0, 4), (.0245, .004, 4), (.0248, .005, 4), (.0248, .068, ('L', 1)), (.0245, .069, 4), (.0235, .076, 4), (.0255, .078, 1), (.026, .1, 1), (.0225, .112, 1), (0, .114, 1)], 20)
M['becher'] = dreh([(0, .002, 0), (.029, 0, 0), (.0305, .003, 0), (.0305, .004, 0), (.0385, .088, ('L', 1)), (.0415, .089, 0), (.0415, .092, 0), (.041, .0925, 1), (0, .0935, 1)], 24)
M['eis'] = dreh([(0, .002, 0), (.046, 0, 0), (.048, .003, 0), (.0482, .004, 0), (.056, .084, ('L', 1)), (.0585, .085, 1), (.0588, .102, 1), (.056, .105, 1), (0, .105, 1)], 28)
M['eimer'] = dreh([(0, .002, 0), (.078, 0, 0), (.082, .005, 0), (.0825, .006, 0), (.095, .175, ('L', 1)), (.0985, .177, 1), (.1, .197, 1), (.096, .2, 1), (.088, .194, 1), (0, .194, 1)], 30); teil(M['eimer'], 2, lambda q: q.tube([(math.cos(a) * .1, .18 - math.sin(a) * .075, math.sin(a) * .035 + .03) for a in np.linspace(0, pi, 15)], .0022, n=5))
def spuel():
    N = dreh([(0, .002, 0), (.032, 0, 0), (.036, .005, 0), (.0365, .03, 0), (.0368, .031, 0), (.0355, .14, ('L', 1)), (.035, .141, 0), (.031, .17, 0), (.018, .19, 0), (.014, .195, 0), (.016, .196, 1), (.0155, .212, 1), (.007, .218, 1), (.005, .232, 1), (0, .233, 1)], 24); N.v = [v * (1.12, 1, .68) for v in N.v]; return N
M['spuel'] = spuel()
def pump():
    N = dreh([(0, .002, 0), (.029, 0, 0), (.033, .005, 0), (.0333, .018, 0), (.0336, .019, 0), (.0336, .135, ('L', 1)), (.0333, .136, 0), (.031, .152, 0), (.015, .163, 0), (.0165, .164, 1), (.0165, .18, 1), (.006, .181, 1), (.005, .2, 1), (0, .2, 1)], 22); return teil(N, 1, lambda q: (q.box(.016, .01, .05, 0, .203, .014, b=.003), q.box(.009, .008, .012, 0, .197, .038, b=.002)))
M['pump'] = pump()
def tube():
    N = Netz(); n = 20; rows = [(.011, 0, 1, .011), (.0175, .002, 1, .0175), (.0175, .026, 1, .0175)] ; N.merge(dreh([(0, 0, 1), (.016, 0, 1), (.0185, .002, 1), (.0185, .027, 1), (.0195, .0275, 0)], n)); V = []; U = []
    for s in (0, 1):
        b = len(V)
        for j in range(9):
            v = j / 8
            for i in range(11): a = (i / 10 - .5) * pi + s * pi; V.append((math.sin(a) * (.0205 + .0085 * v), .028 + .135 * v, math.cos(a) * .0205 * (1 - v) ** .8 + (.0008 if s == 0 else -.0008))); U.append(LB(i / 10, v))
        N.add(V[b:], [(j * 11 + i, j * 11 + i + 1, j * 11 + i + 12, j * 11 + i + 11) for j in range(8) for i in range(10)], k=K, uv=U[b:])
    return N
M['tube'] = tube()
# ---------- Kartons, Tüten, Schalen ----------
M['karton'] = karton(.13, .19, .055); M['klein'] = karton(.075, .12, .045, .002); M['lang'] = karton(.19, .05, .045, .002); M['flachk'] = karton(.27, .27, .034, .002); M['spielk'] = karton(.25, .25, .065); M['block'] = karton(.1, .045, .065, .004); M['seife'] = karton(.085, .055, .035, .004); M['nudel'] = beutel(.085, .25, .038, 8, 14, .0015, .05)
def giebel(w=.072, h=.205):
    N = karton(w, h, w, .0015, 3, 3); g = .045; y = h; a = w / 2 - .001; q = Netz(); t = .004
    q.add([(-a, y, a), (a, y, a), (a, y + g, t), (-a, y + g, t)], [(0, 1, 2, 3)]); q.add([(a, y, -a), (-a, y, -a), (-a, y + g, -t), (a, y + g, -t)], [(0, 1, 2, 3)]); q.add([(a, y, a), (a, y, -a), (a * .2, y + g * .92, 0)], [(0, 1, 2)]); q.add([(-a, y, -a), (-a, y, a), (-a * .2, y + g * .92, 0)], [(0, 1, 2)]); q.box(w - .002, .018, .004, 0, y + g + .008, 0, b=.0008); N.merge(sw(q, 6))
    c = Netz(); c.cyl(.0125, .012, n=18, b=.002, r=(pi * .24, 0, 0), y=y + g * .52, z=w * .29); return N.merge(sw(c, 1))
M['giebel'] = giebel()
M['chips'] = beutel(.19, .27, .085, 14, 16, .0045); M['beutel'] = beutel(.14, .2, .05, 12, 14, .003); M['frostb'] = beutel(.2, .25, .07, 14, 14, .006); M['sack'] = beutel(.26, .4, .13, 14, 16, .006, .08); M['standb'] = beutel(.13, .21, .075, 12, 14, .002, .09, True)
def mehl(w=.1, h=.165, d=.065):
    N = karton(w, h, d, .007, 3, 3); return teil(N, 3, lambda q: q.extr([(-w / 2 + .004, 0), (w / 2 - .004, 0), (w / 2 - .012, .014), (-w / 2 + .012, .014)], .03, at=(0, h - .001, 0)))
M['mehl'] = mehl()
def schale(w=.19, h=.045, d=.135):
    N = Netz(); q = Netz(); R = lambda ww, dd, y: [(-ww / 2, y, -dd / 2), (ww / 2, y, -dd / 2), (ww / 2, y, dd / 2), (-ww / 2, y, dd / 2)]; r = R(w - .03, d - .03, 0) + R(w, d, h) + R(w + .008, d + .008, h) + R(w + .008, d + .008, h - .003)
    q.add(r, [(0, 1, 2, 3)] + [(a * 4 + i, a * 4 + i + 4, a * 4 + (i + 1) % 4 + 4, a * 4 + (i + 1) % 4) for a in range(3) for i in range(4)]); N.merge(sw(q, 7)); n = 10; V = []; U = []
    for j in range(n + 1):
        for i in range(n + 1): x, z = i / n, j / n; V.append(((x - .5) * w, h + .010 * (math.sin(pi * x) * math.sin(pi * z)) ** .5 + .001, (.5 - z) * d)); U.append(LB(x, z))
    N.add(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], k=K, uv=U); N.v = [rot(v - (0, 0, d / 2 * 0), pi / 2 - .22, 0, 0) for v in N.v]; m = min(v[:, 1].min() for v in N.v); N.v = [v - (0, m, 0) for v in N.v]; return N   # schräg aufgestellt: Motiv nach vorne
M['schale'] = schale(); M['packung'] = schale(.15, .018, .11)
def eier(w=.25, d=.105):
    N = Netz(); q = Netz(); q.box(w, .035, d, 0, .0175, 0, b=.012)
    for i in range(5):
        for j in (-1, 1): q.sph(.024, .026, .024, -.1 + i * .05, .046, j * .025, n=12, m=6)
    N.merge(sw(q, 0)); l = karton(.17, .03, .003, .0006); l.v = [rot(v - (0, .015, 0), -.35) + (0, .036, d / 2 + .003) for v in l.v]; return N.merge(l)
M['eier'] = eier()
def rollen():
    N = Netz(); q = Netz()
    for y in range(2):
        for x in range(2):
            for z in range(2): q.lathe([(.02, .002), (.05, .0), (.054, .006), (.054, .092), (.05, .098), (.02, .096), (.02, .06)], 18, at=(-.054 + x * .108, y * .1, -.054 + z * .108))
    N.merge(sw(q, 5)); b = karton(.2, .12, .222, .004, 3, 3); b.v = [v + (0, .04, 0) for v in b.v]; return N.merge(b)
M['rollen'] = rollen()
def heft(w=.2, h=.27, t=.006):
    N = Netz(); n = 8; V = []; U = []
    for z in (t, 0):
        for v in (0, 1):
            for i in range(n + 1): x = i / n; V.append(((x - .5) * w, v * h, z + .008 * math.sin(pi * x))); U.append(LB(x if z else 1 - x, v))
    q = n + 1; N.add(V[:2 * q], [(i, i + 1, q + i + 1, q + i) for i in range(n)], k=K, uv=U[:2 * q]); N.add(V[2 * q:], [(i + 1, i, q + i, q + i + 1) for i in range(n)], k=K, uv=U[2 * q:]); return teil(N, 5, lambda p: (p.box(.001, h, t, w / 2, h / 2, t / 2, b=0.0002), p.box(w * .98, .001, t, 0, h, t / 2 + .005, b=.0002)))
M['heft'] = heft(); M['zeitung'] = heft(.24, .17, .018)
def blister(w=.1, h=.16):
    N = karton(w, h, .002, .0004); V = []; n = 8; q = Netz()
    for j in range(n + 1):
        for i in range(n + 1): u, v = i / n * 2 - 1, j / n * 2 - 1; V.append((u * w * .36, h * .36 + v * h * .24, .002 + .024 * (max(0, 1 - u ** 6) * max(0, 1 - v ** 6)) ** .5))
    U = [LB(.5 + (i / n - .5) * .72, .12 + j / n * .48) for j in range(n + 1) for i in range(n + 1)]; return N.add(V, [(j * 9 + i, j * 9 + i + 1, j * 9 + i + 10, j * 9 + i + 9) for j in range(n) for i in range(n)], k=K, uv=U)
M['blister'] = blister()
M['kerze'] = dreh([(0, .002, 4), (.034, 0, 4), (.037, .004, 4), (.0372, .012, 4), (.0375, .013, 4), (.0375, .07, ('L', 1)), (.037, .071, 4), (.037, .088, 4), (.034, .088, 4), (.034, .075, 5), (.003, .077, 5), (.0012, .09, 7), (0, .0905, 7)], 24)
def schirm():
    N = dreh([(0, 0, 2), (.004, 0, 2), (.005, .05, 2), (.014, .06, 6), (.0300, .30, 6), (.0303, .302, 6), (.0303, .42, ('L', 1)), (.03, .421, 6), (.022, .5, 6), (.01, .53, 7), (0, .53, 7)], 16, mod=lambda a, y: 1 + .09 * math.cos(a * 8) * (.06 < y < .5)); return teil(N, 7, lambda q: q.tube([(0, .52, 0), (0, .6, 0)] + [(.03 - math.cos(a) * .03, .6 + math.sin(a) * .03, 0) for a in np.linspace(0, pi, 9)] + [(.06, .575, 0)], .0085, n=8))
M['schirm'] = schirm()
# ---------- Obst, Gemüse, Backwaren & Co. (Eckpunktfarben) ----------
def lerpc(a, b, t): t = np.clip(np.asarray(t, float), 0, 1)[:, None]; return lin(a) * (1 - t) + lin(b) * t
def rau(v, f, s=1.0):   # glattes Pseudo-Rauschen auf Punkten
    return (np.sin(v[:, 0] * f * 1.3 + 1.7 * np.sin(v[:, 1] * f) + s) * np.sin(v[:, 2] * f * 1.1 + 2.1 * np.sin(v[:, 0] * f * .8) + s * 2) + np.sin(v[:, 1] * f * 1.7 + s * 3 + 1.3 * np.sin(v[:, 2] * f))) / 2
def faerb(N, i, fn): N.c[i] = np.clip(fn(N.v[i]), 0, 1); return N
def apfel(a='#c3161c', b='#e8b23a'):
    N = Netz(); pr = []; n = 14
    for i in range(n + 1): t = pi * i / n; r = .039 * math.sin(t) ** .82 * (1 + .10 * math.cos(t - pi) * -1); pr.append((r, .036 - math.cos(t) * .034 + (.011 * math.exp(-(r / .012) ** 2) * (1 if t < 1 else -1))))
    N.lathe(pr, 20, mod=lambda th, i: 1 + .025 * math.cos(5 * th) * (1 - i / n)); faerb(N, 0, lambda v: lerpc(a, b, .25 + rau(v, 45) * .35 + np.sin(np.arctan2(v[:, 0], v[:, 2]) * 23) * .12 + (v[:, 1] > .058) * .35)); N.tube([(0, .058, 0), (.002, .07, 0), (.006, .082, .001)], [.0018, .0015, .0022], '#4a3018', n=5); return N
M['apfel'] = apfel()
def banane():
    N = Netz()
    for k in range(4):
        A = []; R = []; C = []
        for i in range(13): t = i / 12; a = -1.15 + 2.3 * t; A.append((-.03 + k * .021 + .004 * math.sin(t * 3), .012 + .075 * (1 - math.cos(a)) + .004 * k, .085 * math.sin(a) + .0)); R.append(.0175 * min(1, (t * 5 + .28)) ** .6 * min(1, ((1 - t) * 4 + .2)) ** .7 * (1 if t < .9 else .7)); C.append(lin('#3b2a14') if i == 0 else lin('#8b9a35') * .5 + lin('#e8bf2b') * .5 if i > 10 else lin('#efc62c') * (1 - .1 * (i % 3 == 1)))
        N.tube(A, R, n=6, cols=C)
    N.sph(.03, .009, .01, 0, .058, .083, '#6b5a22', n=8, m=5); return N
M['banane'] = banane()
def tomate():
    N = Netz(); N.lathe([(.034 * math.sin(pi * i / 12) ** .8, .028 - math.cos(pi * i / 12) * .026 - (.006 if i == 12 else 0)) for i in range(13)], 20, mod=lambda t, i: 1 + .035 * math.cos(6 * t) * (i / 12)); faerb(N, 0, lambda v: lerpc('#c81d10', '#e8502a', .3 + rau(v, 50) * .25))
    for k in range(5): a = k * 2 * pi / 5; N.tube([(0, .051, 0), (math.sin(a) * .011, .054, math.cos(a) * .011), (math.sin(a) * .024, .050, math.cos(a) * .024)], [.0035, .003, .0004], '#3f7a25', n=4, flat=.4)
    N.tube([(0, .05, 0), (.001, .062, .002)], .0018, '#4d7a2a', n=5); return N
M['tomate'] = tomate()
def gurke():
    N = Netz(); N.tube([(-.15 + .3 * i / 18, .021 + .012 * math.sin(pi * i / 18), .012 * math.sin(pi * i / 18)) for i in range(19)], [.0205 * min(1, min(i, 18 - i) * .42 + .22) ** .6 for i in range(19)], n=12, bump=lambda t, a: 1 + .05 * math.sin(t * 60) * math.cos(a * 6)); return faerb(N, 0, lambda v: lerpc('#1d4a1b', '#4f8a33', .3 + rau(v, 40) * .3 + .25 * np.cos(np.arctan2(v[:, 1] - .025, v[:, 2]) * 8)))
M['gurke'] = gurke()
def karotte():
    N = Netz()
    for k, (x, z, y) in enumerate([(-.026, 0, .015), (.026, .004, .015), (0, .0, .04)]):
        A = [(x * (1 - .2 * i / 14), y, -.095 + .17 * i / 14 + z) for i in range(15)]; N.tube(A, [.0165 * (min(1, i / 14 + .07)) ** .6 * (1 + .05 * math.sin(i * 2.7 + k)) for i in range(15)], n=9); faerb(N, len(N.v) - 1, lambda v: lerpc('#e0650f', '#f59a3a', .35 + np.sin(v[:, 2] * 190 + v[:, 0] * 90) * .3))
        for b in range(5): a = b * 1.3 + k; N.tube([(x * .8, y, .075), (x + .01 * math.cos(a), y + .014 + .008 * math.sin(a), .11), (x + .022 * math.cos(a), y + .008 + .02 * math.sin(a), .155)], [.002, .0035, .0006], '#3f8a2a', n=4)
    return N
M['karotte'] = karotte()
def ananas():
    N = Netz(); pr = [(.055 * math.sin(pi * (i + .3) / 26.6) ** .55, .003 + .15 * i / 26) for i in range(27)]; pr = [(0, 0)] + pr + [(0, .153)]; d = lambda t, i: 1 + .075 * abs(math.sin(4 * t + i * .62)) * abs(math.sin(4 * t - i * .62)); N.lathe(pr, 32, mod=d); R = np.hypot(N.v[0][:, 0], N.v[0][:, 2]); th = np.arctan2(N.v[0][:, 0], N.v[0][:, 2]); y = N.v[0][:, 1] / .15 * 26; q = np.abs(np.sin(4 * th + y * .62)) * np.abs(np.sin(4 * th - y * .62)); N.c[0] = lerpc('#7a4a12', '#e0a02a', q * 1.3)
    for l in range(4):
        for k in range(8 - l): a = k * 2 * pi / (8 - l) + l * .5; o = (.05 - l * .012); h = .06 + l * .028; N.tube([(math.sin(a) * .012, .148, math.cos(a) * .012), (math.sin(a) * o * .55, .148 + h * .6, math.cos(a) * o * .55), (math.sin(a) * o * 1.15, .148 + h, math.cos(a) * o * 1.15)], [.008, .0075, .0005], n=4, flat=.25, cols=['#2f5a22', '#4f8a35', '#7aa850'])
    return N
M['ananas'] = ananas()
KR, HE = '#8a4714', '#e8b56a'
def kruste(v, top, f=40, s=0, d=KR, h=HE, flour=0):
    y = v[:, 1] / top; t = .95 - y * .75 + rau(v, f, s) * .18; c = lerpc(d, h, t); return c * (1 - flour) + flour * np.array([.86, .82, .74]) if flour else c
def laib(L=.24, W=.12, H=.1, cuts=3, n=30, m=16, flour=.0, cut='#f0cf94'):
    N = Netz(); V = []
    for i in range(m + 1):
        for j in range(n + 1): a = pi * i / m; t = 2 * pi * j / n; x = math.copysign(abs(math.sin(a) * math.sin(t)) ** .82, math.sin(t)); z = math.copysign(abs(math.sin(a) * math.cos(t)) ** .82, math.cos(t)); y = -math.cos(a); V.append((x * L / 2, (max(y, -.55) + .55) / 1.55 * H, z * W / 2))
    N.add(V, [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(m) for j in range(n)]); v = N.v[0]; c = kruste(v, H, 45, 1)
    for k in range(cuts): x0 = (k - (cuts - 1) / 2) * L / (cuts + .6); d = np.abs(v[:, 0] - x0 - v[:, 2] * .5); g = np.exp(-(d / .0085) ** 2) * (v[:, 1] > H * .55); v[:, 1] += g * .006; c = c * (1 - g[:, None] * .85) + lin(cut) * g[:, None] * .85
    if flour: g = np.clip(rau(v, 70, 5) + .1, 0, 1)[:, None] * flour * (v[:, 1:2] > H * .4); c = c * (1 - g) + g * .85
    N.c[0] = c; return N
M['brot'] = laib(flour=.5); M['broetchen'] = laib(.095, .075, .052, 1, 20, 10)
def croissant():
    N = Netz(); n = 44; A = []; R = []
    for i in range(n + 1): t = i / n; a = -1.25 + 2.5 * t; w = math.sin(pi * t) ** .75; seg = abs(math.sin(t * pi * 7)); A.append((.072 * math.sin(a), .008 + .021 * w, .05 * math.cos(a) - .03)); R.append(.006 + .021 * w * (.80 + .2 * seg ** .6))
    N.tube(A, R, n=12, flat=1.0); t = np.repeat(np.arange(n + 1) / n, 12); return faerb(N, 0, lambda v: lerpc(KR, '#eab765', .2 + .55 * (1 - np.abs(np.sin(t * pi * 7))) + rau(v, 90) * .15 + .2 * (v[:, 1] < .012)))
M['croissant'] = croissant()
def brezel():
    N = Netz(); n = 64; A = []; R = []
    for i in range(n + 1): t = i / n * 2 * pi; u = i / n; x = .068 * math.sin(t) * (1 - .0) if 0 else 0; a = -2.75 + 5.5 * u; x = .062 * math.sin(a * 1.0) * (1 + .28 * math.cos(a)); z = -.045 * math.cos(a) + (.055 * (abs(u - .5) * 2) ** 6); s = (abs(u - .5) * 2); x = x * (1 - s ** 8) + (-1 if u < .5 else 1) * .035 * s ** 8 * (1 if 1 else 0); A.append((x, .011 + .008 * max(0, s - .7) / .3, z)); R.append(.0125 - .0055 * s ** 1.5)
    N.tube(A, R, n=9); faerb(N, 0, lambda v: lerpc('#6e2f0c', '#b8661f', .35 + rau(v, 60) * .3)); q = rng.integers(0, len(N.v[0]), 46)
    for i in q:
        if N.v[0][i][1] > .014: N.box(.0032, .0028, .0032, *(N.v[0][i] + (0, .0008, 0)), '#ffffff', b=.0004)
    return N
M['brezel'] = brezel()
def ring(R=.036, r=.0195, c=None, fl=.8):
    N = Netz(); N.tube([(math.sin(a) * R, r * fl, math.cos(a) * R) for a in np.linspace(0, 2 * pi, 28, endpoint=False)], r, n=14, closed=True); return N
def bagel():
    N = ring(.033, .021); faerb(N, 0, lambda v: kruste(v, .04, 60, 2, '#a35a1c', '#eec07a'))
    for i in rng.integers(0, len(N.v[0]), 110):
        if N.v[0][i][1] > .026: N.sph(.0012, .0008, .0019, *N.v[0][i], '#f3e3c0', n=5, m=3)
    return N
M['bagel'] = bagel()
def donut():
    N = ring(.034, .0185); faerb(N, 0, lambda v: lerpc('#c07a30', '#eab872', .5 + rau(v, 60) * .2)); g = ring(.034, .0198); v = g.v[0]; keep = lambda f: all(v[i][1] > .0158 + .0022 * math.sin(math.atan2(v[i][0], v[i][2]) * 9) for i in f); N.add(v, [f for f in g.f if keep(f)], '#f27aa8', 'satin'); col_ = ['#ffe14d', '#5ad1ff', '#ffffff', '#8cf06a', '#ff5a3c']
    for i in rng.integers(0, len(v), 120):
        if v[i][1] > .029: N.box(.006, .0017, .0017, *(v[i] + (0, .0012, 0)), col_[i % 5], b=.0005, r=(0, float(rng.uniform(0, 6)), 0))
    return N
M['donut'] = donut()
def muffin():
    N = Netz(); N.lathe([(0, 0), (.024, 0), (.034, .042), (.033, .043)], 48, '#f4efe2', mod=lambda t, i: 1 + .035 * math.cos(24 * t) * (i > 0)); N.lathe([(.034, .040)] + [(.0405 * math.cos(a) ** .6 if a < pi / 2 - .01 else 0, .046 + .030 * math.sin(a)) for a in np.linspace(0, pi / 2, 9)], 24, mod=lambda t, i: 1 + .03 * math.sin(5 * t + i)); faerb(N, 1, lambda v: lerpc('#9a5a1c', '#e0a552', .4 + rau(v, 70) * .4))
    for i in range(16): a, r = rng.uniform(0, 6.28), .034 * rng.uniform(.1, .9) ** .5; N.sph(.004, .003, .004, r * math.sin(a), .046 + .030 * math.sqrt(max(0, 1 - (r / .0415) ** 2)), r * math.cos(a), '#3a1c0c', 'satin', n=6, m=4)
    return N
M['muffin'] = muffin()
def waffel():
    N = Netz(); s = .1; n = 24; H = lambda i, j: .007 + .007 * (1 if (i % 6 in (0,) or j % 6 in (0,)) else 0); V = [((i / n - .5) * s, H(i, j), (.5 - j / n) * s) for j in range(n + 1) for i in range(n + 1)]; N.add(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); faerb(N, 0, lambda v: lerpc('#e2a04a', '#a4601c', (v[:, 1] - .007) / .007 * .8 + rau(v, 60) * .2)); N.box(s, .008, s, 0, .004, 0, '#d08c38', b=.002); o = Netz()
    for k in range(3): o.merge(N, (0, k * .0145, 0), (0, k * .2, 0))
    return o
M['waffel'] = waffel()
def fladen(): N = Netz(); N.lathe([(0, 0), (.1, 0), (.112, .008), (.112, .018), (.1, .027), (.06, .024), (.03, .028), (0, .024)], 32, mod=lambda t, i: 1 + .02 * math.sin(3 * t)); faerb(N, 0, lambda v: lerpc('#b06d28', '#f0cf96', .5 + rau(v, 55) * .5)); return N
M['fladen'] = fladen()
def kuchen():
    N = Netz(); k = lambda y0, y1, c, g=0: N.extr([(-.055 + g, y0), (.055 - g, y0), (.055 - g, y1), (-.055 + g, y1)], .11 - g * 2, c, b=.002); k(0, .022, '#e0b064'); k(.022, .034, '#7a1626', .002); k(.034, .05, '#e6bd78')
    for i in range(70): N.sph(*(.0075 * rng.uniform(.6, 1.2) for _ in range(3)), rng.uniform(-.05, .05), .053, rng.uniform(-.05, .05), ['#d9a24e', '#efc98a', '#c98a3a'][i % 3], n=6, m=4)
    return N
M['kuchen'] = kuchen()
def torte():
    N = Netz(); N.cyl(.125, .006, 0, .003, 0, '#e9d7a0', 'metall', 36); N.lathe([(0, .006), (.108, .006), (.11, .01), (.11, .086), (.105, .092), (0, .092)], 40, '#fdf3e7', 'satin'); N.lathe([(.1115, .04), (.1115, .055)], 40, '#f07aa0', 'satin')
    for i in range(12): a = i * pi / 6; x, z = .088 * math.sin(a), .088 * math.cos(a); N.lathe([(.017, 0), (.015, .008), (.009, .016), (.002, .024), (0, .025)], 14, '#ffffff', 'satin', (x, .091, z), mod=lambda t, i: 1 + .14 * math.cos(6 * t + i)); N.sph(.008, .008, .008, x, .12, z, '#b80f22', 'satin', n=10, m=7) if i % 2 == 0 else None
    for i in range(60): a, r = rng.uniform(0, 6.28), .07 * rng.uniform(0, 1) ** .5; N.box(.014, .0015, .003, r * math.sin(a), .0935, r * math.cos(a), '#4a2412', b=.0004, r=(0, float(rng.uniform(0, 6)), 0))
    return N
M['torte'] = torte()
def teddy():
    N = Netz(); B, H = '#a8703a', '#dcb27c'; N.sph(.068, .075, .058, 0, .072, 0, B, n=18, m=12); N.sph(.045, .052, .02, 0, .07, .046, H, n=14, m=9); N.sph(.06, .055, .055, 0, .178, .004, B, n=18, m=12); N.sph(.027, .021, .024, 0, .164, .05, H, n=12, m=8); N.sph(.009, .007, .006, 0, .174, .073, '#1d130c', 'satin', n=8, m=6)
    for s in (-1, 1): N.sph(.022, .022, .011, s * .047, .226, 0, B, n=12, m=8); N.sph(.013, .013, .006, s * .047, .226, .008, H, n=10, m=6); N.sph(.0065, .0075, .005, s * .023, .19, .053, '#0d0a08', 'satin', n=8, m=6); N.sph(.024, .05, .025, s * .074, .098, .018, B, n=12, m=8, r=(.5, 0, s * .6)); N.sph(.03, .027, .05, s * .048, .03, .055, B, n=12, m=8); N.sph(.02, .02, .006, s * .05, .032, .102, H, n=10, m=6)
    for s in (-1, 1): N.sph(.02, .013, .008, s * .019, .128, .05, '#d0202c', 'satin', n=8, m=6, r=(0, 0, s * .35))
    N.sph(.007, .008, .007, 0, .128, .054, '#8c1019', 'satin', n=8, m=6); i = len(N.v); rs = np.random.default_rng(2)
    for j in range(i): 
        if (N.c[j][0] == lin(B)).all() or (N.c[j][0] == lin(H)).all(): N.c[j] = N.c[j] * (1 + rs.uniform(-.14, .14, (len(N.c[j]), 1)))
    return N
M['teddy'] = teddy()
def ball():
    N = Netz(); N.sph(.11, n=36, m=22, y=.11); v = N.v[0] - (0, .11, 0); v /= np.linalg.norm(v, axis=1, keepdims=True); p = (1 + 5 ** .5) / 2; I = np.array([(0, s, t * p) for s in (-1, 1) for t in (-1, 1)] + [(s, t * p, 0) for s in (-1, 1) for t in (-1, 1)] + [(t * p, 0, s) for s in (-1, 1) for t in (-1, 1)], float); I /= np.linalg.norm(I[0]); d = (v @ I.T).max(1); N.c[0] = np.where(d[:, None] > .935, lin('#15171c'), np.where(d[:, None] > .925, .3, lin('#f3f3f0'))); N.k = ['satin'] * len(N.k); return N
M['ball'] = ball()
def hammer(): N = Netz(); N.tube([(0, 0, 0), (0, .05, 0), (0, .13, 0), (0, .25, 0)], [.0125, .015, .0115, .0105], n=10, cols=['#c8202a', '#c8202a', '#c98f4e', '#d9a766']); N.box(.03, .026, .026, 0, .258, 0, '#9aa2ac', 'metall', .004); N.cyl(.0145, .032, .03, .258, 0, '#b4bcc6', 'metall', 14, (0, 0, pi / 2)); N.extr([(0, -.011), (0, .011), (-.045, -.004), (-.045, -.010)], .024, '#a8b0ba', 'metall', (-.014, .258, 0), b=.001); return N
M['hammer'] = hammer()
def giess(): N = Netz(); N.lathe([(0, .002), (.075, 0), (.08, .004), (.1, .17), (.106, .172), (.106, .18), (.097, .178), (.078, .02), (0, .018)], 30, '#2f8fd0', 'satin'); N.tube([(math.cos(a) * .103, .17 + math.sin(a) * .1, 0) for a in np.linspace(0, pi, 17)], .0035, '#c9ced6', 'metall', n=6); N.tube([(math.cos(a) * .103, .17 + math.sin(a) * .1, 0) for a in np.linspace(1.3, pi - 1.3, 5)], .009, '#ffffff', 'satin', n=8); return N
M['giess'] = giess()
def birne(): N = karton(.07, .1, .07, .002); return N
M['birne'] = birne()
if __name__ == '__main__':
    leer(); OUT.mkdir(parents=True, exist_ok=True); tot = 0
    for k, n in M.items():
        o = n.mesh(k, 42); t = sum(len(p.vertices) - 2 for p in o.data.polygons); tot += t; r = .34 if t > 900 else .5 if t > 380 else None
        if r: o2 = n.mesh(k + '_l', 50, r)
        v = np.vstack(n.v); print(k, t, (v.max(0) - v.min(0)).round(3), v.min(0).round(3)[1])
    print('gesamt', tot); glb(OUT / 'waren.glb')
