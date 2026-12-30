"""Bausatz für den Spiegelwald (Schneewittchen): schwarze Dornäste, Silberspiegel, rubinrote Äpfel, Nachtschloss mit Schieferhelmen.
   python3 tools/zotik-welten/spiegel.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle spiegel."""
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

# ---------- Schloss der Königin (Mitte x 0, y 0; Fassade nach -y, Türme bei ±9/-7 und ±5/+6) ----------
t = Teil('burg'); t.kasten(0, 0, -.5, 14.6, 10.6, 1.2, 'silberstein', .15); t.kasten(0, 0, .6, 14, 10, 11.0, 'nachtstein', .1); t.kasten(0, 0, 11.5, 14.8, 10.8, .5, 'silberstein', .12)
for s in (-1, 1):
    for k in range(6): t.kasten((k - 2.5) * 2.45, s * 5.1, 11.95, 1.1, .5, .95, 'nachtstein', .06)
    for k in range(4): t.kasten(s * 7.1, (k - 1.5) * 2.5, 11.95, .5, 1.1, .95, 'nachtstein', .06)
    turm(t, s * 9, -7, 2.4, 16.8, 9.0); turm(t, s * 5, 6, 2.0, 21.0 if s < 0 else 19.4, 9.5, 8)
    t.kasten(s * 5.6, -7, -.3, 4.6, 1.5, 6.9, 'nachtstein', .08); t.kasten(s * 5.6, -7, 6.5, 4.8, 1.9, .35, 'silberstein', .06); [t.kasten(s * (4.0 + 1.6 * k), -7 + q * .7, 6.8, .8, .35, .8, 'nachtstein', .05) for k in range(3) for q in (-1, 1)]
    t.dreh([(.95, -.4), (.95, .5), (.75, .7), (.7, 12.6), (.95, 13.0), (.95, 13.3)], 'silberstein', 6, T3(s * 4.0, -5.1, 0), False); helm(t, s * 4.0, -5.1, 13.4, .75, 3.6, 6); fenster(t, T3(s * 5.6, -5.02, 0), .5, 7.6, 9.4)
    [fenster(t, T3(s * 7.02, y, 0) @ RZ(s * pi / 2), .5, 5.0, 7.4) for y in (-2.4, 0, 2.4)]
    dornast(t, [(s * (3.0 + .5 * sin(k * 1.3)), -7.95 - .15 * cos(k * 2), k * .9) for k in range(8)] + [(s * 2.2, -7.9, 7.2), (s * 1.2, -7.9, 7.9)], .24, .06, 6, .8); dornast(t, [(s * (7.0 + .7 * sin(k * 1.1 + 1)), -7.95, k * .8) for k in range(8)], .2, .04, 5, .8); [rose(t, T3(s * x, -8.2, z) @ RX, .32) for x, z in ((3.4, 2.9), (2.6, 5.4), (7.6, 2.2), (6.4, 4.7), (1.5, 7.9))]
fenster(t, T3(0, -5.03, 0), 1.7, .3, 3.0, 'dunkel', .4, .6, 6); [t.kasten(0, -5.6 - .5 * k, -.3 + .0 * k, 5.6 + .8 * k, 1.0, .75 - .22 * k, 'silberstein', .05) for k in range(3)]
ovalrahmen(t, T3(0, -5.25, 8.7), 1.55, 2.0, .34, .5, 28); t.kasten(0, 1.5, 12, 6.2, 5.2, 6.0, 'nachtstein', .1); t.kasten(0, 1.5, 17.9, 6.8, 5.8, .4, 'silberstein', .08); [fenster(t, T3(x, -1.12, 0), .5, 13.2, 15.4) for x in (-1.7, 0, 1.7)]; t.dreh([(4.9, 18.2), (4.0, 18.9), (2.4, 21.4), (1.0, 25.4), (.05, 31)], 'schiefer', 4, T3(0, 1.5, 0), False, pi / 4); krone(t, T3(0, 1.5, 30.2), 1.0)
t.fertig(.55, 3)

# ---------- Der Zauberspiegel der Königin (Sockel 5 x 1,4) ----------
t = Teil('zauberspiegel'); [t.kasten(0, 0, z, w, d, .32, 'silberstein', .05) for z, w, d in ((-.1, 6.0, 2.4), (.2, 5.3, 1.9), (.5, 4.6, 1.4))]; ovalrahmen(t, T3(0, 0, 4.3), 1.95, 2.75, .42, .6, 36, 'spiegel', 'gold'); krone(t, T3(0, 0, 7.3), 1.0)
for s in (-1, 1):
    dornast(t, bogen((s * 2.4, 0, .5), (s * 3.6, -.2, 2.4), (s * 2.2, .1, 4.6), (s * 3.0, 0, 7.0), 11), .24, .05, 7, .7); dornast(t, bogen((s * 1.9, -.2, .6), (s * 1.6, -.4, 1.5), (s * 2.9, -.3, 2.4), (s * 2.4, -.3, 4.0), 8), .13, .03, 6, .7); [rose(t, T3(s * x, y, z) @ RX, r) for x, y, z, r in ((2.7, -.35, 2.1, .3), (2.95, -.2, 3.9, .24), (2.5, -.3, 5.6, .28), (1.7, -.6, 1.0, .34), (2.95, -.1, 6.9, .2))]; [blatt(t, T3(s * 2.8, -.2, z) @ RZ(1.57 + s) @ KY(.3), .4) for z in (1.6, 3.1, 4.8, 6.2)]
    [(t.dreh([(.09, 0), (.08, h), (.001, h + .01)], 'perl', 7, T3(s * x, -.6, .5)), t.dreh([(.001, 0), (.05, .09), (.001, .26)], 'lampe', 5, T3(s * x, -.6, .5 + h))) for x, h in ((1.1, .7), (1.35, .45), (.85, .35))]
t.fertig(.7, 1)

# ---------- Portal: Standspiegel aus Dornästen ----------
t = Teil('portal'); t.dreh([(1.25, -.1), (1.2, .1), (.95, .18)], 'silberstein', 14, None, False); ovalrahmen(t, T3(0, 0, 1.95), .82, 1.5, .17, .26, 28)
for s in (-1, 1): dornast(t, bogen((s * .5, 0, .1), (s * 1.6, .1, .8), (s * 1.0, 0, 2.2), (s * 1.35, 0, 3.4), 9), .11, .02, 6, .6); [rose(t, T3(s * x, -.15, z) @ RX, .15) for x, z in ((1.1, .9), (1.15, 2.4))]
t.fertig(.75, .8)

# ---------- Tafel: aufgeschlagenes Märchenbuch auf einem Wurzelpult ----------
t = Teil('tafel'); [dornast(t, bogen(PO(a, .62, -.05), PO(a, .3, .2), PO(a + .8, .1, .5), PO(a + 1.5, .24, .95), 6), .12, .06, 6, .3) for a in [k * 2.1 for k in range(3)]]; N = T3(0, 0, .98) @ KX(.5); t.kasten(0, 0, 0, 1.12, .78, .07, 'leder', .02, N)
for s in (-1, 1):
    n = 5; t.add([(s * .52 * i / n, y, .08 + .11 * sin(pi * (.15 + .85 * i / n)) ** .8) for i in range(n + 1) for y in (-.34, .34)] + [(s * .52 * i / n, y, .06) for i in range(n + 1) for y in (-.34, .34)], [q for i in range(n) for q in ((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1), (2 * i, 12 + 2 * i, 14 + 2 * i, 2 * i + 2))] + [(10, 22, 23, 11)], 'papier', False, N); [t.kasten(s * .28, y, .19, .3, .018, .008, 'dunkel', .001, N) for y in (-.16, -.06, .04)]
apfel(t, .28 * 1, -.02, 1.36, .001) if False else None; t.kasten(-.28, .17, .19, .22, .14, .008, 'rubin', .001, N); t.kasten(0, -.42, .02, .06, .2, .02, 'rubin', .005, N); apfel(t, .72, -.1, .1, .16); t.fertig(.8, .6)

# ---------- Laterne: Dornast mit leuchtendem Glasapfel (Lampe x .7, z 2.05) ----------
t = Teil('laterne'); dornast(t, bogen((0, 0, -.1), (-.35, .05, 1.2), (.1, -.05, 2.2), (-.1, 0, 2.7), 7) + bogen((-.05, 0, 2.85), (.1, 0, 3.15), (.75, 0, 3.15), (.7, 0, 2.6), 5), .13, .03, 6, .6); [dornast(t, bogen((0, 0, .1), PO(a, .2, .15), PO(a, .4, .1), PO(a, .55, -.08), 3), .09, .03, 5, 0) for a in (.5, 2.6, 4.6)]
t.rohr([(.7, 0, 2.62), (.7, 0, 2.3)], .015, 'silber', 4); t.dreh([(.001, 1.76), (.13, 1.74), (.25, 1.88), (.29, 2.06), (.23, 2.22), (.1, 2.28), (.001, 2.2)], 'lampe', 9, T3(.7, 0, 0)); [t.rohr([(.7 + cos(a) * r, sin(a) * r, z) for r, z in ((.1, 1.73), (.27, 1.88), (.31, 2.06), (.25, 2.23), (.06, 2.32))], .014, 'silber', 4) for a in [k * pi / 2 for k in range(4)]]; blatt(t, T3(.72, 0, 2.3) @ KY(-.3), .24); t.fertig(.85, 1)

# ---------- Tor: zwei verwachsene Dornbäume, Krone und Spiegelscherben im Bogen (Durchgang 6 m) ----------
t = Teil('tor')
for s in (-1, 1):
    for k in range(4): a = k * 1.57; dornast(t, [(s * 3.9 + cos(a + i * .55) * (.62 - .035 * i), sin(a + i * .55) * (.5 - .03 * i), i * .62 - .2) for i in range(10)], .34 - .03 * k, .16, 7, .35)
    for k, (z1, y, r) in enumerate(((6.9, 0, .3), (7.7, .3, .2), (6.3, -.35, .16))): dornast(t, bogen((s * 3.8, y, 5.0), (s * 3.4, y, z1 - .3), (s * 1.8, y * .6, z1 + .4), (-s * .5, -y * .5, z1 + .1 * k), 11), r, .05, 7, .7)
    for k in range(5): a = -.4 + k * .75; e = (s * (3.9 + 1.4 * cos(a) + .4), 1.2 * sin(a * 2.1), 7.2 + 1.5 * sin(a)); dornast(t, bogen((s * 3.9, 0, 5.2), (s * 4.0, 0, 6.2), ((s * 3.9 + e[0]) / 2, e[1] * .5, 6.8), e, 6), .15, .015, 5, .5)
    for k in range(5): a = k * 1.3; dornast(t, bogen(PO(a, .45, .3), PO(a, .9, .2), PO(a, 1.2, .1), PO(a, 1.6, -.25), 4), .2, .06, 5, 0, T3(s * 3.9, 0, 0))
    for k in range(9): z = .8 + k * .62; a = k * 2.3; rose(t, T3(s * 3.9 + cos(a) * .72, sin(a) * .62, z) @ RZ(a) @ KY(pi / 2), .22); blatt(t, T3(s * 3.9 + cos(a + .5) * .66, sin(a + .5) * .6, z + .1) @ RZ(a + .5), .4); blatt(t, T3(s * 3.9 + cos(a + 2) * .66, sin(a + 2) * .6, z + .3) @ RZ(a + 2), .34)
krone(t, T3(0, 0, 7.5), .85); ovalrahmen(t, T3(0, -.05, 6.35), .5, .72, .12, .16, 20, zier=False)
for k, x in enumerate((-2.3, -1.6, -.95, .95, 1.6, 2.3)): z = 5.9 - .3 * (k % 3); t.rohr([(x, 0, 6.9), (x, 0, z)], .012, 'silber', 3); flaeche(t, [(-.14, .1), (.03, .22), (.16, .02), (.05, -.36)], .03, 'spiegel', T3(x, 0, z - .2) @ RZ(.5 * k))
[rose(t, T3(x, -.2, z) @ RX, .26) for x, z in ((-2.6, 6.8), (-1.4, 7.2), (1.4, 7.2), (2.6, 6.8), (0, 7.2))]; t.fertig(.7, 1.5)

# ---------- Brunnen: Wunschbrunnen mit Schindeldach ----------
t = Teil('brunnen'); t.dreh([(2.0, -.2), (1.95, .14), (1.6, .2)], 'silberstein', 14, None, False)
for z in range(3):
    for k in range(12): a = (k + z * .5) * pi / 6; t.kasten(0, -1.25, .15 + z * .28, .66, .34, .27, 'nachtstein' if (k + z) % 3 else 'silberstein', .05, RZ(a), .85 + .15 * rr.random())
t.dreh([(1.05, .75), (.001, .75)], 'wasser', 14); [t.kasten(sx * 1.25, 0, .3, .2, .24, 2.7, 'holz', .03) for sx in (-1, 1)]; t.rohr([(-1.5, 0, 2.2), (1.5, 0, 2.2)], .1, 'holz', 8); t.rohr([(1.5, 0, 2.2), (1.62, 0, 2.2), (1.62, -.3, 2.05), (1.85, -.3, 2.05)], .03, 'silber', 5); t.rohr([(0, 0, 2.2), (0, 0, 1.5)], .025, 'papier', 4); t.dreh([(.14, 1.18), (.2, 1.5)], 'holz', 8); [t.dreh([(.17, z), (.19, z + .05)], 'silber', 8) for z in (1.22, 1.4)]
for s in (-1, 1):
    for i in range(5): t.kasten(0, s * (1.18 - i * .26), 2.55 + i * .22, 3.2, .36, .07, 'schiefer', .02, T3(0, 0, 0), .8 + .06 * i)
    [rose(t, T3(s * 1.3, -.18, z) @ RX, .15) for z in (1.3, 1.9, 2.6)]
t.rohr([(-1.65, 0, 3.72), (1.65, 0, 3.72)], .08, 'holz', 6); apfel(t, -1.05, -1.2, 1.12, .15); t.fertig(.65, 1)

# ---------- Der gläserne Sarg ----------
t = Teil('sarg'); [t.kasten(0, 0, z, w, d, h, 'silberstein', .06) for z, w, d, h in ((-.1, 5.2, 3.4, .3), (.2, 4.6, 2.8, .25))]; t.kasten(0, 0, .45, 4.0, 2.2, .3, 'nachtstein', .05); t.kasten(0, 0, .75, 3.7, 1.9, .22, 'samt', .08)
P = [(-.95, .97), (-1.0, 1.4), (-.62, 1.95), (.62, 1.95), (1.0, 1.4), (.95, .97)]; v = [(sx * 1.88, y, z) for sx in (-1, 1) for y, z in P]; t.add(v, [(i, i + 1, 7 + i, 6 + i) for i in range(5)] + [(0, 1, 2, 3, 4, 5), (6, 7, 8, 9, 10, 11)], 'glas', False)
for sx in (-1, 0, 1): t.rohr([(sx * 1.88, y, z) for y, z in P], .045, 'gold', 5)
for y, z in P: t.rohr([(-1.88, y, z), (1.88, y, z)], .04, 'gold', 5)
krone(t, T3(0, 0, 1.97), .34); [t.kugel(1.35, 0, 1.05, .3, .5, .12, 'papier', 8, 5)]; [rose(t, T3(x, y, .72) @ RZ(x), .2) for x, y in ((-2.1, -1.2), (-1.2, -1.32), (0, -1.34), (1.2, -1.32), (2.1, -1.2), (-2.15, 1.2), (2.15, 1.2))]; [t.kugel(x, y, 1.03, .09, .09, .06, 'papier', 6, 4) for x, y in ((-.9, .6), (0, .65), (.6, -.6), (-1.5, -.5))]; t.fertig(.8, .6)

# ---------- Giftkessel ----------
t = Teil('kessel'); t.dreh([(.001, .25), (.8, .3), (1.35, .7), (1.5, 1.1), (1.3, 1.5), (1.2, 1.55), (1.45, 1.7), (1.5, 1.6)], 'eisen', 16); t.dreh([(1.24, 1.5), (.001, 1.56)], 'gift', 16); [t.kugel(cos(a) * r, sin(a) * r, 1.56, q, q, q * .8, 'gift', 8, 5) for a, r, q in ((0, .4, .24), (1.7, .7, .16), (3.1, .5, .2), (4.4, .8, .13), (5.3, .3, .12))]
[t.rohr([PO(a, 1.0, .5), PO(a, 1.25, .1), PO(a, 1.4, -.1)], [.12, .1, .14], 'eisen', 6) for a in (.5, 2.6, 4.7)]; [t.dreh([(.16, -.03), (.16, .03), (.1, .03), (.1, -.03), (.16, -.03)], 'silber', 10, T3(s * 1.52, 0, 1.15) @ KY(pi / 2), False) for s in (-1, 1)]; [t.kasten(0, 0, .02, .2, 1.5, .2, 'holz', .04, RZ(k * 1.05)) for k in range(3)]
t.rohr([(-.3, .2, 1.4), (-1.0, .8, 3.0)], .06, 'holz', 6); [apfel(t, x, y, .17, .2, m) for x, y, m in ((1.9, -.6, 'rubin'), (1.7, -1.05, 'gift'), (-1.6, -1.2, 'rubin'))]; t.fertig(.75, .8)

# ---------- Splitter: geborstene Spiegelsäulen ----------
t = Teil('splitter'); t.dreh([(1.5, -.3), (1.2, .2), (.6, .5), (.001, .6)], 'nachtstein', 7, None, False)
for k, (x, y, h, w, q) in enumerate(((0, 0, 7.4, .85, .06), (.8, .3, 4.8, .5, .3), (-.8, -.1, 5.6, .55, -.24), (.35, -.7, 3.4, .42, .16), (-.45, .65, 3.9, .4, -.1), (1.3, -.4, 2.2, .3, .5), (-1.3, .5, 2.4, .32, -.5))):
    M = T3(x, y, -.2) @ KY(q) @ RZ(.6 * k); A = [(-w, 0), (-w * 1.15, h * .45), (-w * .5, h * .8), (w * .2, h), (w * .95, h * .62), (w * .8, 0)]; flaeche(t, A, w * .32, 'spiegel', M); flaeche(t, [(a * 1.06, z * 1.01) for a, z in A], w * .2, 'silber', M)
t.fertig(.7, 1)

# ---------- Zerbrich: Apfelkorb; Sprung: Handspiegel am Boden ----------
t = Teil('zerbrich'); [t.dreh([(.34 + .03 * k, .1 * k), (.39 + .03 * k, .1 * k + .05), (.36 + .03 * k, .1 * k + .1)], 'holz', 12) for k in range(5)]; t.rohr([(cos(a) * .5, 0, .5 + sin(a) * .5) for a in [pi * k / 8 for k in range(9)]], .03, 'holz', 5); [apfel(t, cos(k * 1.05) * (.26 if k else 0), sin(k * 1.05) * (.26 if k else 0), .56 + (.1 if not k else 0), .17) for k in range(7)]; t.fertig(.8, .4)
t = Teil('sprung'); t.dreh([(1.4, -.15), (1.42, .1), (1.3, .2), (1.16, .16)], 'silber', 24); t.dreh([(1.17, .13), (.001, .15)], 'spiegel', 24); [t.kugel(cos(a) * 1.3, sin(a) * 1.3, .2, .1, .1, .07, 'rubin', 6, 4) for a in [k * pi / 4 for k in range(8)]]; t.fertig(.9, .4)

# ---------- Horizont: die sieben Berge, davor ein Schloss im Mondlicht (Breite 360 m) ----------
t = Teil('landmark')
for k in range(7):
    x = -156 + 52 * k; h = (78, 104, 92, 132, 96, 110, 80)[k]; n = 9
    for z0, z1, m, q in ((0, .58, 'ferne', 1), (.56, 1, 'fernschnee', 1)): f = lambda z: 46 * (1 - z) ** .8 + .01; v = []; fl = []; [v.append((x + cos(2 * pi * i / n) * f(z) * (1 + .16 * sin(i * 2.4 + k)), 20 + sin(2 * pi * i / n) * 16 * (1 - z), -8 + h * z + (6 * (i % 2) - 3 if z in (.58, .56) else 0))) for z in (z0, z1) for i in range(n)]; fl = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; t.add(v, fl, m, False)
for k in range(5): x = (k - 2) * 8.5; h = (34, 48, 66, 52, 38)[k]; r = (3.6, 4, 5.4, 4, 3.4)[k]; t.dreh([(r, -5), (r * .9, h), (r * 1.2, h + 1)], 'fern2', 6, T3(x, -10, 0), False); t.dreh([(r * 1.35, h + 1), (r * .5, h + 13), (.01, h + 27)], 'fern3', 6, T3(x, -10, 0), False); [t.kasten(x, -10 - r, h * q, 1.3, .6, 3, 'fernlicht', .01) for q in (.5, .72, .88)]
t.kasten(0, -9, -6, 44, 8, 26, 'fern2', .3); [t.kasten(x, -13.3, z, 1.3, .6, 3.4, 'fernlicht', .01) for x in (-17, -10, -4, 4, 10, 17) for z in (6, 13)]
for k in range(64): x = -180 + k * 5.7 + rr.uniform(-2, 2); h = rr.uniform(12, 22); [t.dreh([(h * .24 * (1 - .28 * q), h * .26 * q - 6), (.01, h * (.26 * q + .5) - 6)], 'fern2', 5, T3(x, -20 + 5 * (k % 3), 0), False) for q in (0, 1, 2)]
t.fertig(1, 1)
schreiben(ziel('spiegel'))
