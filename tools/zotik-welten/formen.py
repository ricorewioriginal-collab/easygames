"""Gemeinsame Formen der Märchenwelt-Bausätze: Äste, Rahmen, Kronen, Blüten, Türme, Laub, Wedel. Farben und Zusammenstellung gehören in die Dateien der Welten."""
from bausatz import *
klein_ab(.4); rr = random.Random(21); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y'); I4 = Matrix(); PO = lambda a, r, z: (cos(a) * r, sin(a) * r, z)
def dornast(t, P, r0, r1, n=6, dornen=.5, M=I4, m='dorn'):
    """Gewundener Ast mit Dornen"""
    Q = [M @ Vector(p) for p in P]; k = len(Q); t.rohr([tuple(q) for q in Q], [r0 + (r1 - r0) * (i / (k - 1)) for i in range(k)], m, n)
    for i in range(1, k - 1):
        if rr.random() > dornen: continue
        d = (Q[i + 1] - Q[i - 1]).normalized(); s = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-.2, 1))); s = (s - d * s.dot(d)).normalized(); r = r0 + (r1 - r0) * i / (k - 1); t.rohr([tuple(Q[i] + s * r * .6), tuple(Q[i] + s * (r + .1 + r * .9) + d * r * .5)], [r * .45 + .012, .002], m, 4)
def ovalrahmen(t, M, w, h, b=.16, d=.18, n=28, glas='spiegel', ring='silber', zier=True):
    """Ovaler Spiegel in der xz-Ebene, Mitte im Ursprung, Halbachsen w, h"""
    v = []; f = []; PR = ((0, -.5), (.35, -1), (.8, -.7), (1, 0), (.8, .7), (.35, 1), (0, .5)); m = len(PR)
    for i in range(n):
        a = 2 * pi * i / n; k = 1 + (.12 if i % 2 else 0)
        for q, y in PR: v.append((cos(a) * (w + b * q * k), y * d / 2, sin(a) * (h + b * q * k)))
    for i in range(n):
        j = (i + 1) % n
        for q in range(m - 1): f.append((i * m + q, i * m + q + 1, j * m + q + 1, j * m + q))
    t.add(v, f, ring, True, M); t.add([(cos(2 * pi * i / n) * w * 1.01, 0, sin(2 * pi * i / n) * h * 1.01) for i in range(n)], [tuple(range(n))], glas, False, M)
    if zier:
        krone(t, M @ T3(0, 0, h + b * .8), w * .34, ring)
        for a in (.0, pi, -pi / 2): t.kugel(*(M @ Vector((cos(a) * (w + b * .8), -d * .3, sin(a) * (h + b * .8)))), b * .55, b * .4, b * .55, 'rubin', 8, 5)
def krone(t, M, r, m='gold'):
    t.dreh([(r * .8, 0), (r * .92, r * .12), (r * .84, r * .3)], m, 10, M, False)
    for k in range(5): a = k * 2 * pi / 5 - pi / 2; t.dreh([(r * .17, 0), (r * .09, r * .5), (.001, r * (1.0 if k == 0 else .8))], m, 4, M @ T3(*PO(a, r * .84, r * .22))); t.kugel(*(M @ Vector(PO(a, r * .86, r * (1.25 if k == 0 else 1.05)))), r * .1, r * .1, r * .1, 'rubin', 5, 4)
def rose(t, M, s, m='rubin'):
    for k, (r, z, n) in enumerate(((1, 0, 5), (.68, .22, 4), (.36, .4, 3))):
        for i in range(n): a = 2 * pi * i / n + k * .7; N = M @ RZ(a); t.add([(0, 0, z * s), (r * s * .55, -r * s * .5, (z + .3) * s), (r * s, 0, (z + .42) * s), (r * s * .55, r * s * .5, (z + .3) * s), (r * s * .5, 0, (z + .12) * s)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m, True, N, 1 - .12 * k)
def blatt(t, M, l, m='blatt'): t.add([(0, 0, 0), (l * .5, -l * .26, l * .1), (l, 0, 0), (l * .5, l * .26, l * .1), (l * .5, 0, -.02)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m, False, M)
def apfel(t, x, y, z, r, m='rubin'):
    t.dreh([(.001, -.78 * r), (.4 * r, -.92 * r), (.85 * r, -.5 * r), (1.0 * r, .1 * r), (.8 * r, .68 * r), (.38 * r, .86 * r), (.001, .62 * r)], m, 10, T3(x, y, z)); t.rohr([(x, y, z + .6 * r), (x + .1 * r, y, z + 1.2 * r)], .07 * r, 'dorn', 4); blatt(t, T3(x + .06 * r, y, z + .95 * r) @ KY(-.3), .75 * r)
def helm(t, x, y, z, r, h, n=8, M=I4):
    """Schieferhelm mit geschwungenem Fuß, Silberspitze"""
    N = M @ T3(x, y, z); t.dreh([(r * 1.28, -.12 * r), (r * 1.3, 0), (r * .98, h * .12), (r * .62, h * .36), (r * .3, h * .68), (.03 * r, h)], 'schiefer', n, N, False); t.dreh([(r * 1.14, -.3 * r), (r * 1.3, -.12 * r)], 'silber', n, N, False); t.rohr([tuple(N @ Vector((0, 0, h * .97))), tuple(N @ Vector((0, 0, h * 1.12)))], [.05 * r + .01, .004], 'silber', 5); t.kugel(*(N @ Vector((0, 0, h * 1.0))), .11 * r, .11 * r, .14 * r, 'silber', 6, 4)
def spitz(w, z0, zs, n=4):
    R = 2 * w; L = [(-w, z0), (-w, zs)] + [(w - R * cos(a), zs + R * sin(a)) for a in [pi / 3 * k / n for k in range(1, n + 1)]]; return L + [(-x, z) for x, z in L[-2::-1]]
def fenster(t, M, w, z0, zs, m='glasv', b=.1, d=.14, n=4):
    """Leuchtendes Spitzbogenfenster mit Rahmen, vor der Wand"""
    A = spitz(w, z0, zs, n); B = spitz(w + b, z0 - b * .5, zs, n); k = len(A); v = [(x, y, z) for y in (0, -d) for x, z in A + B]
    t.add(v, [q for i in range(k - 1) for q in ((2 * k + i, 3 * k + i, 3 * k + i + 1, 2 * k + i + 1), (k + i, k + i + 1, 3 * k + i + 1, 3 * k + i), (i, 2 * k + i, 2 * k + i + 1, i + 1))], 'silber', False, M); t.add([(x, -.03, z) for x, z in A], [tuple(range(k))], m, False, M); t.kasten(0, -d * .35, z0, w * .1, d * .4, (zs - z0) + w * 1.3, 'dunkel', .001, M)
def turm(t, x, y, r, h, hh, n=10, fen=2):
    """Schlanker Rundturm mit Gesims, Kragsteinen, Fenstern, Helm"""
    N = T3(x, y, 0); t.dreh([(r * 1.16, -.5), (r * 1.14, .6), (r, 1.0), (r * .97, h - r * 1.3), (r * 1.16, h - r * .7), (r * 1.18, h)], 'nachtstein', n, N, False); [t.dreh([(r * .98, z), (r * 1.06, z + .1), (r * 1.06, z + .3), (r * .98, z + .4)], 'silberstein', n, N, False) for z in [h * .33, h * .66]]; helm(t, x, y, h + .2, r, hh, n)
    for k in range(fen):
        for a in (-pi / 2, -pi / 2 + 1.25 * (-1 if x < 0 else 1)): fenster(t, N @ RZ(a + pi / 2) @ T3(0, -r * .985, h * (.42 + .3 * k)), r * .17, 0, r * .55)
def pt(M, *p): return tuple(M @ Vector(p))
def wedel(t, M, l, w, m='blatt', n=6, hang=.9, gefiedert=True):
    """Palmwedel oder Farnblatt entlang +x, hängt zur Spitze durch"""
    P = [(l * k / n, l * (.42 * sin(k / n * 1.7) - hang * .5 * (k / n) ** 2)) for k in range(n + 1)]
    if not gefiedert:
        v = [(x, s * w * sin(pi * (.12 + .88 * k / n)) ** .7, z + abs(s) * w * .25) for k, (x, z) in enumerate(P) for s in (-1, 0, 1)]; return t.add(v, [(3 * k + a, 3 * k + 3 + a, 3 * k + 4 + a, 3 * k + 1 + a) for k in range(n) for a in (0, 1)], m, False, M)
    t.rohr([pt(M, x, 0, z) for x, z in P], [.03 * w + .012] * n + [.004], m, 3); v = []; f = []
    for k in range(n * 2):
        u = (k + .6) / (n * 2); x = l * u; z = l * (.42 * sin(u * 1.7) - hang * .5 * u * u); b = w * sin(pi * (.15 + .82 * u)) ** .6
        for s in (-1, 1): o = len(v); v += [(x - l * .02, 0, z), (x + l * .05, 0, z), (x + b * .55, s * b, z - b * .35)]; f.append((o, o + 1, o + 2))
    t.add(v, f, m, False, M)
def laub(t, x, y, z, rx, ry, rz, m, n=40, s=.5, kern=True, m2=None):
    """Laubballen: Kern und nach außen stehende Blätter"""
    if kern: t.kugel(x, y, z, rx * .86, ry * .86, rz * .82, m, 9, 6, .55)
    v = []; f = []; v2 = []; f2 = []
    for i in range(n):
        h = 1 - 2 * (i + .5) / n; a = i * 2.39996; r = (1 - h * h) ** .5; d = Vector((r * cos(a), r * sin(a), h)); c = Vector((x + d.x * rx, y + d.y * ry, z + d.z * rz)); u = d.cross(Vector((.2, .3, 1))).normalized(); w = (d * .9 + Vector((0, 0, -.35)) + u * rr.uniform(-.5, .5)).normalized(); q = s * rr.uniform(.8, 1.3); V, F = (v2, f2) if m2 and i % 3 == 0 else (v, f); o = len(V)
        V += [tuple(c - w * q * .5), tuple(c + u * q * .42 + d * q * .12), tuple(c + w * q), tuple(c - u * q * .42 + d * q * .12)]; F += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
    t.add(v, f, m, True); f2 and t.add(v2, f2, m2, True)
def bluete(t, M, r, m, n=6, kelch=None, hoch=.5, lagen=2):
    """Offene Blüte mit spitzen Blättern"""
    for L in range(lagen):
        q = 1 - .32 * L; v = []; f = []
        for i in range(n):
            a = 2 * pi * (i + .5 * L) / n; b = pi / n * 1.05; o = len(v); zz = r * hoch * (.5 + .6 * L); v += [(.12 * r * cos(a), .12 * r * sin(a), 0), (cos(a - b) * r * q * .6, sin(a - b) * r * q * .6, zz * .5), (cos(a) * r * q, sin(a) * r * q, zz), (cos(a + b) * r * q * .6, sin(a + b) * r * q * .6, zz * .5), (cos(a) * r * q * .55, sin(a) * r * q * .55, zz * .28)]; f += [(o, o + 1, o + 4), (o + 1, o + 2, o + 4), (o + 2, o + 3, o + 4), (o + 3, o, o + 4)]
        t.add(v, f, m, False, M, 1 - .1 * L)
    if kelch: t.kugel(*pt(M, 0, 0, r * .16), r * .2, r * .2, r * .2, kelch, 8, 5)
def ranke(t, P, r=.04, m='ranke', blaetter=6, bm='blatt', l=.3):
    t.rohr(P, r, m, 5)
    for k in range(blaetter): p = P[int((k + .5) / blaetter * (len(P) - 1))]; blatt(t, T3(*p) @ RZ(rr.uniform(0, 6.28)) @ KY(rr.uniform(-.2, .7)), l * rr.uniform(.7, 1.2), bm)
def kreis(n, r=1, a0=0): return [(a0 + 2 * pi * k / n, cos(a0 + 2 * pi * k / n) * r, sin(a0 + 2 * pi * k / n) * r) for k in range(n)]
