"""Bausatz für Elyndra (der Weltenkern): goldenes Wurzelwerk, Opal und Kristallprismen, Spiegel und Weltenfenster aus farbigem Glas.
   python3 tools/zotik-welten/elyndra.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle elyndra."""
from bausatz import *
klein_ab(.31); rr = random.Random(97); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y'); I4 = Matrix(); PO = lambda a, r, z: (cos(a) * r, sin(a) * r, z)
WELT = ('w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9')   # Farben der neun anderen Welten
def wurzel(t, P, r0, r1, m='gold', n=6, M=I4): k = len(P) - 1; t.rohr([tuple(M @ Vector(p)) for p in P], [r0 + (r1 - r0) * i / k for i in range(k + 1)], m, n)
def ranke(t, M, s, seite=1, m='gold', d=.05):
    """Eingerollter Goldtrieb in der xz-Ebene"""
    P = [(0, 0, 0)] + [(seite * s * (.55 - .5 * (1 - i / 14) * cos(i * .62)), 0, s * (.62 + .5 * (1 - i / 14) * sin(i * .62 - .9))) for i in range(13)]; wurzel(t, P, d * s, d * s * .35, m, 5, M)
def prisma(t, x, y, z, r, h, m='opal', kipp=0.0, a=0.0, n=6): t.dreh([(r * .55, 0), (r, h * .18), (r * .86, h * .74), (.001, h)], m, n, T3(x, y, z) @ RZ(a) @ KY(kipp), False)
def gruppe(t, x, y, z, s, n=6, ms=('opal', 'prisma', 'rosa')):
    for k in range(n): a = k * 2.4; q = .0 if k == 0 else .3 + .04 * k; prisma(t, x + cos(a) * q * s, y + sin(a) * q * s, z - .06 * s, (.2 if k == 0 else .13) * s, (1.5 if k == 0 else rr.uniform(.6, 1.0)) * s, ms[k % len(ms)], q * .9, a)
def fenster(t, M, R, teile=9, rand='gold'):
    """Weltenfenster: Rosette aus Glasfeldern in den Farben der neun Welten, Achse z von M"""
    t.dreh([(R, -.03 * R), (R * 1.07, -.03 * R), (R * 1.07, .05 * R), (R, .05 * R)], rand, 36, M, False); g = .012
    for k in range(teile):
        a, b = 2 * pi * k / teile + g, 2 * pi * (k + 1) / teile - g; m = WELT[k % 9]; m2 = WELT[(k + 4) % 9]; c = (a + b) / 2; P = lambda r, w, z=.02: (cos(w) * r * R, sin(w) * r * R, z * R)
        t.add([P(.97, a), P(.97, a * .75 + b * .25), P(.97, c), P(.97, a * .25 + b * .75), P(.97, b), P(.7, b), P(.6, c), P(.7, a)], [(0, 1, 2, 3, 4, 5, 6, 7)], m, False, M); t.add([P(.68, a), P(.58, c), P(.68, b), P(.36, c)], [(0, 1, 2, 3)], 'perl', False, M); t.add([P(.64, a), P(.34, c - pi / teile * .92), P(.34, c)], [(0, 1, 2)], m2, False, M); t.add([P(.64, b), P(.34, c), P(.34, c + pi / teile * .92)], [(0, 1, 2)], m2, False, M)
        t.kasten(.67 * R, 0, .015 * R, .62 * R, .022 * R, .03 * R, rand, .001, M @ RZ(a - g))
    t.dreh([(.33 * R, .0), (.36 * R, .05 * R), (.33 * R, .06 * R)], rand, 24, M, False); t.dreh([(.32 * R, .03 * R), (.001, .035 * R)], 'kern', 18, M); [t.add([(cos(a - .16) * .1 * R, sin(a - .16) * .1 * R, .05 * R), (cos(a) * .3 * R, sin(a) * .3 * R, .05 * R), (cos(a + .16) * .1 * R, sin(a + .16) * .1 * R, .05 * R)], [(0, 1, 2)], rand, False, M) for a in [k * pi / 4 for k in range(8)]]
def spiegel(t, M, w, h, m='spiegel'):
    """Ovaler Spiegel in Goldranken, Blick nach -y, Unterkante bei 0"""
    n = 20; E = [(sin(2 * pi * k / n) * w / 2, h / 2 - cos(2 * pi * k / n) * h / 2) for k in range(n)]; flaeche(t, E, .05, m, M); t.rohr([tuple(M @ Vector((x, 0, z))) for x, z in E + E[:2]], .045 * (w + h) / 2, 'gold', 6); [ranke(t, M @ T3(sx * w * .1, 0, h * .99), w * .42, sx) for sx in (-1, 1)]; [ranke(t, M @ T3(sx * w * .42, 0, h * .12) @ KY(sx * 1.9), w * .32, sx) for sx in (-1, 1)]; t.kristall(*(M @ Vector((0, 0, h * 1.02))), w * .08, w * .34, 'prisma')
def weltkugel(t, x, y, z, r, k, ring=True):
    t.kugel(x, y, z, r, r, r, WELT[k % 9], 12, 8); [t.kugel(x + cos(a) * r * .82, y + sin(a) * r * .82, z + r * q, r * .3, r * .3, r * .24, 'perl', 7, 5) for a, q in ((k, .3), (k + 2.3, -.2), (k + 4.1, .15))]
    if ring: t.dreh([(r * 1.35, -.03 * r), (r * 1.5, 0), (r * 1.35, .03 * r)], 'gold', 24, T3(x, y, z) @ KX(.5 + .2 * k) @ KY(.3), False)
def stufen(t, R, n=30):
    for r, z in R: t.dreh([(r, z - .3), (r, z - .05), (r - .05, z), (.001, z)], 'opalstein', n, None, False); t.dreh([(r + .005, z - .16), (r + .04, z - .13), (r + .005, z - .1)], 'gold', n, None, False)
def bluete(t, M, r, m='perl', m2='kern', n=7):
    """Lotusblüte"""
    for q, w, k0 in ((1, .55, 0), (.78, 1.0, .5)):
        for k in range(n): N = M @ RZ((k + k0) * 2 * pi / n); L = r * q; c, s = cos(w), sin(w); t.add([(r * .12, 0, 0), (r * .12 + L * .5 * c, L * .24, L * .5 * s), (r * .12 + L * c, 0, L * s * 1.1), (r * .12 + L * .5 * c, -L * .24, L * .5 * s), (r * .12 + L * .5 * c, 0, L * .4 * s)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m, True, N)
    t.kugel(*(M @ Vector((0, 0, r * .2))), r * .2, r * .2, r * .22, m2, 8, 6)

# ---------- Brunnen: Weltenquell – Kristallherz im Wurzelgriff, neun Welten kreisen ----------
t = Teil('brunnen'); stufen(t, ((3.2, .12),)); t.dreh([(2.95, .1), (2.8, .45), (3.05, .85), (3.0, .95), (2.6, .9), (2.4, .5)], 'opalstein', 27); t.dreh([(3.02, .82), (3.1, .88), (3.02, .96)], 'gold', 27, None, False); t.dreh([(2.62, .72), (.001, .72)], 'wasser', 27)
[ranke(t, RZ(k * 2 * pi / 9) @ T3(0, -2.98, .28), .5, 1 if k % 2 else -1, d=.08) for k in range(9)]
for k in range(5): a = k * 2 * pi / 5; wurzel(t, bogen(PO(a, 1.9, .5), PO(a + .3, 1.0, 1.1), PO(a + .9, .25, 1.4), PO(a + 1.5, .55, 2.3), 9) + [PO(a + 1.8, .72, 2.75), PO(a + 2.0, .55, 3.2)], .2, .035)
prisma(t, 0, 0, 1.55, .5, 2.4, 'kern'); [prisma(t, *PO(k * 1.26, .32, 1.5), .16, 1.2, ('prisma', 'rosa')[k % 2], .25, k * 1.26) for k in range(5)]
for k in range(9): a = k * 2 * pi / 9; weltkugel(t, *PO(a, 1.75, 1.75 + .35 * sin(k * 2.1)), .2, k, k % 3 == 0)
bluete(t, T3(1.6, -1.5, .74), .42); bluete(t, T3(-1.8, -1.2, .74), .34); bluete(t, T3(.2, 2.0, .74), .4); t.fertig(.75, .9)
# ---------- Laterne: Goldtrieb mit Lichtprisma (Lampe x .66, z 2) ----------
t = Teil('laterne'); [wurzel(t, bogen(PO(a, .32, -.05), PO(a + .4, .1, .3), PO(a + 1.5, .06, 1.2), PO(a + 3, .035, 2.4), 7), .05, .03, n=5) for a in (0, 2.1, 4.2)]; wurzel(t, bogen((0, 0, 2.3), (-.1, 0, 3.1), (.72, 0, 3.3), (.66, 0, 2.52), 10), .055, .02); ranke(t, T3(0, 0, 2.35), .42, -1); ranke(t, T3(.12, 0, 2.95), .26, 1); t.dreh([(.001, 1.55), (.17, 1.85), (.2, 2.1), (.001, 2.5)], 'lampe', 6, T3(.66, 0, 0), False); [t.rohr(bogen(PO(a, .02, 2.52), PO(a, .3, 2.4), PO(a, .28, 1.8), PO(a, .03, 1.55), 6), .015, 'gold', 4, T3(.66, 0, 0)) for a in (0, 2.1, 4.2)]; gruppe(t, .2, -.12, 0, .34, 4); t.fertig(.85, 1)

# ---------- Tor: geborstener Spiegelring aus schwebenden Prismen, von goldenen Wurzeln gehalten ----------
t = Teil('tor'); K = Matrix.Scale(.42, 4, (0, 1, 0)); [t.dreh([(r, z - .3), (r, z - .05), (r - .06, z), (.001, z)], 'opalstein', 32, K, False) for r, z in ((4.4, -.1), (3.9, .1))]; N = T3(0, 0, 2.95) @ RX; t.dreh([(2.04, -.14), (2.14, -.24), (2.26, -.14), (2.26, .14), (2.14, .24), (2.04, .14), (2.04, -.14)], 'gold', 44, N, False)
for k in range(18): a = k * pi / 9; N = T3(0, 0, 2.95) @ KY(a); L = .55 + .28 * (k % 3 == 0) + .1 * (k % 2); t.add([(-.2, 0, 2.34), (0, -.2, 2.42), (.2, 0, 2.34), (0, .2, 2.42), (-.24, 0, 2.6), (0, -.24, 2.6), (.24, 0, 2.6), (0, .24, 2.6), (.05, 0, 2.5 + L)], [(3, 2, 1, 0), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], WELT[k // 2 % 9] if k % 2 == 0 else 'prisma', False, N)
for sx in (-1, 1):
    for q, (dx, z, r) in enumerate(((3.3, 6.3, .3), (3.75, 5.0, .24), (4.0, 3.2, .18))): wurzel(t, bogen((sx * (3.2 + .25 * q), -.3 + .3 * q, -.1), (sx * (dx + .7), .1, 1.6), (sx * (dx + .3), .2, z - 1.6), (sx * (dx - 1.4 + .5 * q), 0, z), 10), r, .04); ranke(t, T3(sx * (dx - .2), .05, z - 1.0), .85, sx, d=.06)
    gruppe(t, sx * 3.5, -.9, .1, 1.1, 6); bluete(t, T3(sx * 2.6, -1.3, .12), .5)
t.kristall(0, 0, 5.95, .3, 1.3, 'kern'); t.fertig(.75, 1.2)

# ---------- Stand: Prismenhändler – Blütendach auf Goldtrieben ----------
t = Teil('stand'); [wurzel(t, bogen((sx * 1.5, sy * .8, 0), (sx * 1.25, sy * .7, .9), (sx * 1.6, sy * .85, 1.6), (sx * 1.35, sy * .75, 2.4 + .2 * (sy > 0)), 7), .11, .05) for sx in (-1, 1) for sy in (-1, 1)]; t.kasten(0, -.45, 0, 2.7, .7, .82, 'opalstein', .08); t.kasten(0, -.47, .82, 2.95, .95, .08, 'gold', .03); [fenster(t, T3(x, -.82, .42) @ RX, .3) for x in (-.85, 0, .85)]; n = 7
for k in range(n):
    a0, a1 = -1 + 2 * k / n, -1 + 2 * (k + 1) / n; f = lambda u, v: (u * 1.8 * (1 + .08 * v), .95 - 2.25 * v, 2.62 + .32 * sin(pi * (u + 1) / 2) - .42 * v ** 2); V = [0, .35, .7, 1]; c = (a0 + a1) / 2
    for v0, v1 in zip(V, V[1:]): t.add([f(a0, v0), f(a1, v0), f(a1, v1), f(a0, v1)], [(0, 1, 2, 3)], ('seide', 'perl')[k % 2], True)
    x, y, z = f(c, 1); t.add([f(a0, 1), f(a1, 1), (x, y - .08, z - .36)], [(0, 1, 2)], ('seide', 'perl')[k % 2]); t.kristall(x, y - .08, z - .62, .05, .26, WELT[k % 9])
[prisma(t, -1.15 + .3 * k, -.55 + .12 * (k % 2), .9, .1, .32 + .1 * (k % 3), WELT[k % 9], 0, k) for k in range(5)]; [weltkugel(t, .55 + .32 * k, -.5, 1.06, .13, k + 5, False) for k in range(3)]; spiegel(t, T3(-.7, .55, .95), .62, 1.0); spiegel(t, T3(.25, .6, .95), .5, .8); t.fertig(.8, 1)
# ---------- Kübel: Lichtlotus im Kristallkelch; Bank: Blütenliege ----------
t = Teil('kuebel'); [wurzel(t, bogen(PO(a, .36, 0), PO(a, .05, .12), PO(a + .6, .1, .3), PO(a + .8, .46, .55), 6), .05, .03, n=5) for a in [k * 1.257 for k in range(5)]]; t.dreh([(.12, .2), (.42, .42), (.5, .62), (.42, .6), (.001, .5)], 'opalstein', 10, None, False); bluete(t, T3(0, 0, .62), .55); [(wurzel(t, bogen((0, 0, .6), PO(a, .2, .9), PO(a, .3, 1.1), PO(a, .42, h), 4), .02, .014, n=4), t.kristall(*PO(a, .42, h - .05), .07, .26, m)) for a, h, m in ((.5, 1.35, 'prisma'), (2.6, 1.55, 'rosa'), (4.6, 1.2, 'kern'))]; t.fertig(.8, .6)
t = Teil('bank'); [wurzel(t, bogen((sx * .75, .15 * sy, 0), (sx * .95, .3 * sy, .15), (sx * .85, .3 * sy, .3), (sx * .6, .2 * sy, .4), 5), .07, .05, n=5) for sx in (-1, 1) for sy in (-1, 1)]; t.kugel(0, 0, .42, 1.0, .36, .1, 'opalstein', 16, 5); t.kugel(0, -.02, .5, .84, .26, .08, 'seide', 12, 4); [flaeche(t, [(x - .16, .45), (x + .16, .45), (x * 1.18 + .15, .85), (x * 1.3, h), (x * 1.18 - .15, .85)], .06, 'perl' if k % 2 else 'opalstein', T3(0, .3, 0) @ KX(-.12)) for k, (x, h) in enumerate(((-.66, 1.0), (-.34, 1.16), (0, 1.28), (.34, 1.16), (.66, 1.0)))]; [ranke(t, T3(sx * .85, .2, .42), .42, sx) for sx in (-1, 1)]; t.fertig(.85, .7)

# ---------- Banner: Seide mit Weltenfenster ----------
t = Teil('banner'); [wurzel(t, bogen(PO(a, .42, -.05), PO(a + .3, .12, .3), PO(a + 1.6, .07, 1.6), PO(a + 3, .035, 4.3), 8), .06, .035, n=5) for a in (0, 2.1, 4.2)]; [wurzel(t, bogen((0, 0, 4.1), (sx * .4, 0, 4.5), (sx * .8, 0, 4.3), (sx * .92, 0, 3.98), 7), .055, .03) for sx in (-1, 1)]; [ranke(t, T3(sx * .1, 0, 4.2), .45, sx) for sx in (-1, 1)]; t.kristall(0, 0, 4.35, .15, .8, 'kern')
flaeche(t, [(-.78, 4.0), (.78, 4.0), (.7, 3.0), (.76, 2.0), (.4, 1.75), (0, 1.35), (-.4, 1.75), (-.76, 2.0), (-.7, 3.0)], .03, 'seide', T3(0, -.08, 0)); flaeche(t, [(-.78, 4.02), (.78, 4.02), (.77, 3.86), (-.77, 3.86)], .05, 'gold', T3(0, -.08, 0)); fenster(t, T3(0, -.11, 3.0) @ RX, .48); [t.kristall(x, -.08, z - .3, .05, .28, m) for x, z, m in ((0, 1.35, 'kern'), (-.4, 1.75, 'rosa'), (.4, 1.75, 'prisma'))]; t.fertig(.88, 1)
# ---------- Wegweiser: Prismenpfeile am Wurzelstock ----------
t = Teil('wegweiser'); [wurzel(t, bogen(PO(a, .35, -.05), PO(a + .4, .12, .4), PO(a + 1.8, .08, 1.3), PO(a + 3, .04, 2.5), 7), .06, .03, n=5) for a in (.4, 2.5, 4.6)]; weltkugel(t, 0, 0, 2.75, .22, 4)
for z, sg, l, m in ((1.95, 1, 1.15, 'prisma'), (1.45, -1, 1.0, 'rosa')): t.add([(sg * (l + .18), -.14, z), (sg * .75, -.14, z + .2), (-sg * .2, -.14, z + .09), (-sg * .2, -.14, z - .09), (sg * .75, -.14, z - .2), (sg * .5, -.24, z), (sg * .5, -.06, z)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5), (1, 0, 6), (2, 1, 6), (3, 2, 6), (4, 3, 6), (0, 4, 6)], m, False); ranke(t, T3(sg * .05, -.12, z - .05), .34, -sg)
t.fertig(.85, 1)

# ---------- Zerbrich: Kristallknospe; Sprung: Weltenfenster am Boden (Radius 1,4) ----------
t = Teil('zerbrich'); t.kugel(0, 0, .1, .34, .34, .12, 'gold', 9, 4); gruppe(t, 0, 0, .1, .62, 7, ('prisma', 'opal', 'rosa', 'kern')); t.fertig(.85, .6)
t = Teil('sprung'); t.dreh([(1.4, -.2), (1.4, .06), (1.34, .1)], 'opalstein', 36, None, False); fenster(t, T3(0, 0, .1), 1.3); t.fertig(.95, .4)

# ---------- Deko: Spiegelbaum – goldener Stamm mit Kristallkrone (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); gruppe(t, 1.7, -1.2, -.1, 1.6, 6); gruppe(t, -1.6, -1.4, -.1, 1.2, 5)
for k in range(6): a = k * pi / 3; wurzel(t, bogen(PO(a, 2.4, -.4), PO(a + .3, 1.2, .6), PO(a + .9, .4, 2.0), PO(a + 1.6, .42, 4.6), 9), .42, .3); wurzel(t, bogen(PO(a + 1.6, .42, 4.6), PO(a + 1.9, .8, 6.2), PO(a + 1.7, 2.0, 7.2), PO(a + 1.6, 3.0, 8.0 + .5 * (k % 2)), 8), .3, .05)
wurzel(t, bogen((0, 0, 4.0), (.3, .2, 6), (-.3, -.1, 7.6), (0, 0, 9.6), 7), .4, .07)
for k in range(46): u = rr.uniform(0, 1); a = k * 2.4; r = 3.5 * (1 - u ** 1.6) ** .5 * rr.uniform(.7, 1); z = 7.2 + 4.2 * u + (1 - r / 3.6) * .6; prisma(t, *PO(a, r, z), rr.uniform(.22, .4), rr.uniform(1.0, 1.7), ('blatt', 'blatt2', 'opal', 'prisma', 'blatt')[k % 5], .9 * r / 3.6, a, 5)
[spiegel(t, RZ(a) @ T3(0, -1.35, 2.4 + .5 * k), .9, 1.5) for k, a in enumerate((-.5, .7, 2.4))]; fenster(t, T3(0, 0, .02), 1.0); t.fertig(.7, 2)

# ---------- Siegel: Wurzelbögen halten das große Weltenfenster ----------
t = Teil('siegel')
for sg in (-1, 1):
    gruppe(t, sg * 6.8, 0, -.2, 2.6, 7); gruppe(t, sg * 8.0, -1.2, -.2, 1.5, 5)
    for k in range(4): a = k * pi / 2 + .5; wurzel(t, bogen((sg * 6.8 + cos(a) * 1.9, sin(a) * 1.7, -.3), (sg * 7.4 + cos(a) * .9, sin(a) * .9, 2.6), (sg * (7.6 - .3 * k), sin(a) * .5, 6.0), (sg * (4.4 - .7 * k), sin(a) * .2, 9.0 - .35 * k), 11), .42, .1)
    [ranke(t, T3(sg * x, 0, z), s, sg, d=.055) for x, z, s in ((6.6, 7.4, 1.5), (4.6, 8.7, 1.2))]; [weltkugel(t, sg * x, 0, z, .42, k + (4 if sg > 0 else 0), True) for k, (x, z) in enumerate(((5.6, 6.6), (3.9, 8.0), (7.7, 9.6), (2.7, 11.3)))]
fenster(t, T3(0, -.1, 9.8) @ RX, 1.75); fenster(t, T3(0, .1, 9.8) @ KX(-pi / 2), 1.75); t.kristall(0, 0, 11.6, .4, 1.7, 'kern'); [t.kristall(cos(a) * 2.4, 0, 9.4 + sin(a) * 2.4, .18, .9, 'prisma', 6, 0) for a in (.4, .9, 2.24, 2.74)]; t.fertig(.7, 2.5)

# ---------- Wahrzeichen: Weltenkern – Kristallherz in goldener Blüte (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); stufen(t, ((4.7, -.02), (4.2, .3), (3.7, .62)), 36); fenster(t, T3(0, 0, .64), 3.2)
for k in range(9):
    a = k * 2 * pi / 9; M = RZ(a); wurzel(t, bogen((3.6, 0, .5), (4.6, 0, 3.0), (3.6, 0, 6.0), (1.5, 0, 7.4), 9), .3, .16, M=M); wurzel(t, bogen((1.5, 0, 7.4), (.4, 0, 8.2), (1.6, 0, 10.0), (2.7, 0, 12.2), 9), .16, .03, M=M); ranke(t, M @ T3(3.95, 0, 3.9), 1.1, 1, d=.05); weltkugel(t, *(M @ Vector((2.7, 0, 12.6 + .5 * (k % 2)))), .4, k, k % 2 == 0)
    if k % 3 == 0: spiegel(t, RZ(a + pi / 9 + pi / 2) @ T3(0, -3.75, 1.2), 1.3, 2.6)
    N = M @ RZ(pi / 9); L = 3.4; t.add([(.9, 0, 7.2), (2.2, .75, 8.4), (2.5, 0, 10.6), (2.2, -.75, 8.4), (1.9, 0, 8.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], 'perl', True, N)
t.dreh([(.001, 6.4), (1.0, 8.2), (1.25, 10.2), (.75, 14.0), (.001, 17.2)], 'kern', 7, None, False); [prisma(t, *PO(k * 1.047, .95, 7.8), .32, 4.6 + .8 * (k % 2), ('prisma', 'rosa', 'opal')[k % 3], .16, k * 1.047) for k in range(6)]; [t.dreh([(r, -.05), (r + .14, 0), (r, .05)], 'gold', 44, T3(0, 0, z) @ KX(q) @ KY(q * .7), False) for r, z, q in ((2.3, 13.6, .3), (1.8, 15.0, -.35))]; t.fertig(.72, 2)
# ---------- Altar: Lotuskelch (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); stufen(t, ((1.95, .02), (1.55, .24)), 27); fenster(t, T3(0, 0, .25), 1.2); [wurzel(t, bogen(PO(a, .7, .2), PO(a + .4, .15, .7), PO(a + 1.4, .1, 1.3), PO(a + 1.8, .8, 2.0), 7), .12, .05) for a in [k * 1.257 for k in range(5)]]; bluete(t, T3(0, 0, 1.55), 1.25, n=8); [prisma(t, *PO(a, 1.7, .1), .16, 1.2 + .4 * (k % 2), WELT[k], .1, a) for k, a in enumerate([q * 2 * pi / 9 for q in range(9)])]; t.fertig(.8, 1)

# ---------- Schwebeinsel (Radius 1): Splitter einer Welt mit Spiegel und Goldbaum ----------
t = Teil('insel'); t.dreh([(.98, .08), (1.0, -.05), (.75, -.4), (.42, -.8), (.001, -1.5)], 'inselopal', 9, None, False); t.dreh([(.98, .08), (.001, .1)], 'inselboden', 9, None, False); [t.dreh([(.12, 0), (.001, -.75)], ('prisma', 'rosa', 'opal')[k % 3], 5, T3(*PO(a, .62, -.35)), False) for k, a in enumerate((.4, 1.7, 3.0, 4.2, 5.4))]
[wurzel(t, bogen(PO(a, .25, .08), PO(a + .3, .06, .25), PO(a + .8, .04, .5), PO(a + 1.2, .3, .85), 5), .05, .015, n=4, M=T3(-.3, .25, 0)) for a in (0, 2.1, 4.2)]; [prisma(t, -.3 + cos(k * 2.4) * .28, .25 + sin(k * 2.4) * .28, .7 + .06 * (k % 3), .09, .4, ('blatt', 'blatt2')[k % 2], .5, k * 2.4, 5) for k in range(9)]; spiegel(t, T3(.42, .1, .1), .36, .62); gruppe(t, .1, -.5, .08, .34, 4); [weltkugel(t, *PO(a, 1.25, z), .09, k, False) for k, (a, z) in enumerate(((.8, .3), (2.9, -.1), (5.0, .2)))]; t.fertig(1, 1)

# ---------- Horizont: Weltenbaum mit neun Welten in den Ästen, Kristallgebirge (Breite 360 m) ----------
t = Teil('landmark')
for k in range(7): x = (k - 3) * 9; wurzel(t, bogen((x * 2.4, 6 + abs(k - 3), -14), (x * .9, 6, 14), (x * .35 + 5 * sin(k), 6, 38), (x * .3, 6, 74), 9), 7, 5, 'fernstamm', 7)
Z = []
for k in range(9): u = (k - 4) / 4; e = (u * 92, 2, 150 - 74 * abs(u) ** 1.7 + (6 if k % 2 else -4)); wurzel(t, bogen((u * 9, 6, 70), (u * 18, 4, 104), (u * 58, 2, 104 + 14 * (1 - abs(u))), (e[0], e[1], e[2] - 9), 9), 4.6, .8, 'fernstamm', 6); Z.append(e); q = .5; wurzel(t, bogen((u * 40, 5, 102), (u * 50, 5, 116), (u * 66 + 6, 5, 124), (u * 62 + 10 * (1 if k % 2 else -1), 5, 134 - 20 * abs(u)), 6), 1.8, .4, 'fernstamm', 5)
for k, (x, y, z) in enumerate(Z): r = 8.5 + 1.5 * (k % 2); t.kugel(x, y, z, r, r * .8, r, 'f' + str(k + 1), 18, 11); [t.kugel(x + cos(a) * r * .55, y - r * .62, z + sin(a) * r * .5, r * .36, r * .2, r * .22, 'fernperl', 8, 5) for a in (k, k + 2.2, k + 4)]; t.dreh([(r * 1.35, -.2), (r * 1.5, 0), (r * 1.35, .2)], 'ferngold', 32, T3(x, y, z) @ KX(.35 + .12 * k) @ KY(.4 - .1 * k), False)
for k in range(90): a = rr.uniform(-1, 1); r = rr.uniform(.35, 1.02); x = a * 104 * r; z = 104 + 62 * r * (1 - abs(a) ** 1.8) + rr.uniform(-8, 6); t.dreh([(.001, -2.2), (1.6, 0), (.001, 3.6)], ('fernblatt', 'fernblatt2', 'ferngold')[k % 3], 4, T3(x, 8, z) @ KY(a * 1.2), False)
t.dreh([(.001, 58), (5, 74), (6, 84), (.001, 108)], 'fernkern', 7, T3(0, -2, 0), False)
for k in range(34): x = -172 + k * 10.4 + rr.uniform(-3, 3); d = abs(x) / 172; h = (16 + 44 * d ** 1.2) * rr.uniform(.6, 1.25); r = 5 + 4 * d; t.dreh([(r * .8, -14), (r, h * .3), (r * .75, h * .75), (.001, h)], ('ferne', 'fern2')[k % 2], 5, T3(x, 14 + 6 * (k % 2), 0) @ KY(rr.uniform(-.22, .22)), False)
t.fertig(1, 1)
schreiben(ziel('elyndra'))
