"""Bausatz für Astralis (Hafen über den Wolken): weißer Marmor, Messing-Astrolabien, Sternglas, Himmelssegel und Wolkenpolster.
   python3 tools/zotik-welten/astralis.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle astralis."""
from bausatz import *
klein_ab(.31); rr = random.Random(41); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y'); SK = lambda s: Matrix.Scale(s, 4); I4 = Matrix()
def reif(t, M, r, b, d, m, n=32):
    """Flacher Ring um die Achse z von M; b = Breite radial, d = Höhe"""
    t.dreh([(r, -d / 2), (r + b, -d / 2), (r + b, d / 2), (r, d / 2), (r, -d / 2)], m, n, M, False)
def stern(t, M, r, m='gold', z=8, tief=.16, innen=.42):
    """Plastischer Stern in der xz-Ebene"""
    n = 2 * z; v = [(0, -tief * r, 0), (0, tief * r, 0)] + [(sin(pi * i / z) * q, 0, cos(pi * i / z) * q) for i in range(n) for q in [r * (1 if i % (2 if z < 8 else 4) == 0 else .66 if i % 2 == 0 else innen * (.62 if z >= 8 else 1))]]; t.add(v, [f for i in range(n) for f in ((0, 2 + i, 2 + (i + 1) % n), (1, 2 + (i + 1) % n, 2 + i))], m, False, M)
def wolke(t, x, y, z, w, h, n=7, m='wolke', tiefe=.6):
    for k in range(n): u = (k + .5) / n * 2 - 1; q = (1 - u * u) ** .5; r = h * (.42 + .5 * q) * rr.uniform(.85, 1.1); t.kugel(x + u * w * .8, y + rr.uniform(-.3, .3) * w * tiefe, z + r * .35, r * 1.15, r, r * .8, m, 9, 6)
def saeule(t, x, y, z, r, h, M=I4, m='marmor'):
    N = M @ T3(x, y, z); t.kasten(0, 0, 0, r * 3, r * 3, h * .05, m, .02, N); t.dreh([(r * 1.35, h * .05), (r * 1.35, h * .08), (r * 1.05, h * .11), (r, h * .14), (r * .84, h * .86), (r * 1.0, h * .88)], m, 12, N); t.dreh([(r * 1.02, h * .87), (r * 1.25, h * .9), (r * 1.3, h * .93)], 'gold', 12, N); t.kasten(0, 0, h * .93, r * 2.9, r * 2.6, h * .07, m, .02, N)
def armillar(t, x, y, z, r, kern='stern', M=I4, dick=.045):
    """Armillarsphäre: vier Messingringe um einen leuchtenden Kern"""
    N = M @ T3(x, y, z); b = r * dick
    for q, m, k in ((RX, 'gold', 1.0), (KX(pi / 2) @ KY(pi / 2), 'gold', .97), (KX(.41), 'azur', .92), (KX(-.5) @ KY(.5), 'gold', .86), (KY(.9), 'silber', .74)): reif(t, N @ q, r * k - b, b * 1.3, b * 2.2, m, 28)
    t.kugel(*(N @ Vector((0, 0, 0))), r * .26, r * .26, r * .26, kern, 12, 8); [t.kugel(*(N @ Vector((cos(a) * r * q, sin(a) * r * q, r * h))), r * s, r * s, r * s, m, 8, 6) for a, q, h, s, m in ((.6, .55, .1, .08, 'azur'), (2.9, .66, -.12, .1, 'rosa'), (4.6, .5, .2, .06, 'gold'))]; t.rohr([tuple(N @ Vector((0, 0, -r * 1.12))), tuple(N @ Vector((0, 0, r * 1.12)))], b * .5, 'gold', 5)
def segel(t, M, b, h, m='segel', bauch=.25, n=6):
    """Gewölbtes Segel (xz), wölbt sich nach -y, unten spitz"""
    v = [((i / n - .5) * b * (1 - .35 * (1 - j / n)), -bauch * b * sin(pi * i / n) * sin(pi * (.12 + .8 * j / n)), h * j / n + (.12 * h * abs(2 * i / n - 1) * (1 - j / n))) for j in range(n + 1) for i in range(n + 1)]; t.add(v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], m, True, M)
def teleskop(t, M, s):
    N = M @ SK(s); [t.rohr([tuple(N @ Vector((0, 0, 1.0))), tuple(N @ Vector((cos(a) * .5, sin(a) * .5, 0)))], .035 * s, 'holz', 5) for a in (.5, 2.6, 4.7)]; Q = N @ T3(0, 0, 1.1) @ KX(-.95); t.dreh([(.001, -.72), (.07, -.72), (.07, -.35), (.1, -.35), (.1, .3), (.14, .3), (.14, .95), (.17, .95), (.17, 1.05), (.13, 1.05)], 'gold', 10, Q, False); t.dreh([(.135, 1.02), (.001, 1.04)], 'sternglas', 10, Q); [t.dreh([(r, z), (r + .025, z + .03), (r, z + .06)], 'azur', 10, Q) for r, z in ((.1, -.2), (.1, .12), (.14, .6))]
def boden(t, r, z, n=32):
    """Marmorstufen mit eingelegtem Sternkreis"""
    t.dreh([(r, z - .35), (r, z - .05), (r - .06, z), (.001, z)], 'marmor', n, None, False); reif(t, T3(0, 0, z + .01), r * .84, r * .05, .03, 'gold', n); reif(t, T3(0, 0, z + .01), r * .6, r * .03, .03, 'azur', n)

# ---------- Himmelsbrunnen: Becken voller Sternenwasser, große Armillarsphäre auf Wolken ----------
t = Teil('brunnen'); t.dreh([(3.2, -.2), (3.2, .15), (3.0, .2)], 'marmor', 32); t.dreh([(2.95, .15), (2.75, .3), (2.9, .75), (3.05, .82), (3.05, .95), (2.65, .95), (2.55, .8), (2.4, .45)], 'marmor', 32); reif(t, T3(0, 0, .6), 2.8, .08, .1, 'gold'); t.dreh([(2.62, .74), (.001, .74)], 'wasser', 28)
for k in range(8): N = RZ(k * pi / 4) @ T3(0, -2.9, .52); stern(t, N, .24, 'gold', 4, .2); t.kugel(*(RZ(k * pi / 4 + pi / 8) @ Vector((0, -2.86, 1.05))), .13, .13, .13, 'azur' if k % 2 else 'sternglas', 9, 6)
t.dreh([(.9, .5), (.8, .85), (.42, 1.0), (.36, 1.6), (.62, 1.75), (.6, 1.85), (.001, 1.9)], 'marmor', 16); wolke(t, 0, 0, .78, 1.15, .42, 8, tiefe=.9); armillar(t, 0, 0, 3.05, 1.15); [t.rohr(bogen((cos(a) * .5, sin(a) * .5, 1.8), (cos(a) * 1.2, sin(a) * 1.2, 2.3), (cos(a) * 1.8, sin(a) * 1.8, 1.9), (cos(a) * 2.0, sin(a) * 2.0, .74), 8), [.03, .04, .05, .05, .055, .06, .06, .07, .08], 'strahl', 5) for a in [k * pi / 3 + .3 for k in range(6)]]
t.fertig(.75, .9)
# ---------- Laterne: Marmorsäule mit Mondarm und Sternlampe ----------
t = Teil('laterne'); t.dreh([(.24, -.05), (.24, .1), (.14, .18), (.09, .3), (.07, 1.2), (.05, 2.5)], 'marmor', 10); [reif(t, T3(0, 0, z), .05, .05, .06, 'gold', 10) for z in (.35, 1.25, 2.3)]; t.rohr(bogen((0, 0, 2.45), (-.15, 0, 3.0), (.5, 0, 3.25), (.66, 0, 2.62), 10), [.045, .05, .055, .055, .055, .05, .045, .04, .035, .03, .02], 'gold', 6); stern(t, T3(0, 0, 3.0) @ KY(-.3), .2, 'gold', 4, .25); t.rohr([(.66, 0, 2.62), (.66, 0, 2.35)], .012, 'gold', 4); reif(t, T3(.66, 0, 2.05) @ RX, .28, .03, .05, 'gold', 18); reif(t, T3(.66, 0, 2.05) @ KX(.4), .25, .025, .04, 'azur', 18); stern(t, T3(.66, 0, 2.05), .2, 'lampe', 4, .7, .5); stern(t, T3(.66, 0, 2.05) @ RZ(pi / 2), .2, 'lampe', 4, .7, .5); t.fertig(.85, 1)

# ---------- Tor: Astrolabium zwischen Flügelsäulen ----------
t = Teil('tor'); t.dreh([(4.4, -.6), (4.4, -.2), (4.2, -.12), (4.2, .0), (3.9, .1), (.001, .1)], 'marmor', 36, Matrix.Scale(.42, 4, (0, 1, 0)), False); N = T3(0, 0, 2.95) @ RX; t.dreh([(2.04, -.2), (2.14, -.3), (2.3, -.3), (2.36, -.2), (2.36, .2), (2.3, .3), (2.14, .3), (2.04, .2), (2.04, -.2)], 'marmor', 44, N, False); reif(t, N, 2.36, .1, .34, 'gold', 44); [reif(t, T3(0, sy * .31, 2.95) @ RX, 2.17, .08, .04, 'azur', 44) for sy in (-1, 1)]
reif(t, T3(0, 0, 2.95) @ RX @ KX(.32), 2.62, .09, .14, 'gold', 44); reif(t, T3(0, 0, 2.95) @ RX @ KY(.3), 2.8, .07, .1, 'silber', 44)
for k in range(12): a = k * pi / 6; [stern(t, T3(sin(a) * 2.41, sy * .2, 2.95 + cos(a) * 2.41), .17 if k % 3 else .3, 'gold' if k % 3 else 'stern', 4, .3) for sy in (-1, 1)]
for sx in (-1, 1):
    saeule(t, sx * 3.35, 0, .05, .3, 4.2); armillar(t, sx * 3.35, 0, 4.85, .5); wolke(t, sx * 3.1, -.2, .0, 1.1, .55, 6)
    for k in range(6): a = .15 + .22 * k; L = 2.3 - .24 * k; P = [(sx * 3.3, .1, 2.3 + .3 * k), (sx * (3.3 + cos(a) * L * .5), .15, 2.35 + .3 * k + sin(a) * L * .62), (sx * (3.3 + cos(a) * L), .1, 2.3 + .3 * k + sin(a) * L), (sx * (3.3 + cos(a) * L * .6), .02, 2.05 + .3 * k + sin(a) * L * .42)]; t.add(P + [(x, y - .12, z) for x, y, z in P], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], ('segel', 'marmor')[k % 2], False)
stern(t, T3(0, 0, 5.85), .75, 'stern', 8); t.sichel(0, 0, 5.85, 1.05, .1, 'gold', T3(0, 0, 0)) ; t.fertig(.75, 1.2)

# ---------- Kartenstand: Himmelssegel, Globen, Karten, Fernrohr ----------
t = Teil('stand'); [saeule(t, sx * 1.42, sy * .8, 0, .09, 2.3 + .3 * (sy > 0)) for sx in (-1, 1) for sy in (-1, 1)]; t.kasten(0, -.45, 0, 2.8, .75, .8, 'marmor', .05); t.kasten(0, -.47, .8, 3.0, .95, .09, 'holz', .03); [stern(t, T3(x, -.86, .42), .22, 'gold', 4, .15) for x in (-.9, 0, .9)]; reif(t, T3(0, -.82, .42) @ RX, .29, .03, .04, 'gold', 20)
n = 6
for k in range(n):
    a, b = -1.7 + 3.4 * k / n, -1.7 + 3.4 * (k + 1) / n; m = 'azurstoff' if k % 2 else 'segel'; P = [(-1.25, 2.12), (-.7, 2.3), (0, 2.52), (.9, 2.72)]
    for (y0, z0), (y1, z1) in zip(P, P[1:]): t.add([(a, y0, z0), (b, y0, z0), (b, y1, z1), (a, y1, z1)], [(0, 1, 2, 3)], m, True)
    t.add([(a, -1.25, 2.12), (b, -1.25, 2.12), ((a + b) / 2, -1.32, 1.85)], [(0, 1, 2)], m); t.kugel((a + b) / 2, -1.32, 1.83, .045, .045, .045, 'gold', 6, 4)
armillar(t, -.95, -.5, 1.28, .32); t.dreh([(.12, .89), (.1, .92), (.03, .96), (.03, 1.0)], 'gold', 8, T3(-.2, -.45, 0)); t.kugel(-.2, -.45, 1.17, .18, .18, .18, 'azur', 12, 8); reif(t, T3(-.2, -.45, 1.17) @ KX(.4), .2, .025, .03, 'gold', 18); [t.rohr([(.35, y, .95 + z), (.95, y + .05, .95 + z)], .05, 'karte', 7) for y, z in ((-.6, 0), (-.47, 0), (-.53, .09))]; t.kasten(.7, -.25, .9, .6, .35, .02, 'karte', .002); teleskop(t, T3(1.9, -.3, 0) @ RZ(.5), 1.15); t.fertig(.8, 1)
# ---------- Kübel: Sternblumen in Marmorschale; Bank: Mondschaukel auf Wolken ----------
t = Teil('kuebel'); t.dreh([(.3, 0), (.32, .05), (.14, .12), (.12, .22), (.4, .42), (.54, .62), (.5, .66), (.44, .58)], 'marmor', 14); reif(t, T3(0, 0, .6), .5, .05, .06, 'gold', 16); wolke(t, 0, 0, .56, .42, .22, 6, tiefe=.8)
for k in range(6): a = k * 2.4; r = .1 + .05 * k; h = 1.5 - .12 * k; P = bogen((cos(a) * r * .4, sin(a) * r * .4, .6), (cos(a) * r * .5, sin(a) * r * .5, .9), (cos(a) * r, sin(a) * r, h - .2), (cos(a) * r * 1.5, sin(a) * r * 1.5, h), 4); t.rohr(P, .016, 'stiel', 4); N = T3(*P[-1]) @ RZ(a + pi / 2) @ KX(-.7); stern(t, N, .17, ('rosa', 'segel', 'azur')[k % 3], 5, .15, .5); t.kugel(*(N @ Vector((0, -.03, 0))), .05, .05, .05, 'stern', 6, 4)
t.fertig(.8, .6)
t = Teil('bank'); wolke(t, 0, 0, .1, 1.0, .5, 9, tiefe=.35); t.kasten(0, 0, .38, 1.9, .6, .1, 'marmor', .04); t.kugel(0, -.02, .5, .85, .25, .07, 'azurstoff', 12, 4); t.sichel(0, .3, 0, 1.0, .07, 'gold', T3(0, 0, .95) @ T3(0, .3, 0) @ KY(-pi / 2) @ T3(0, -.3, 0)); stern(t, T3(0, .3, 1.0), .24, 'stern', 4, .3); t.fertig(.85, .7)

# ---------- Banner: Himmelssegel mit Sternbild ----------
t = Teil('banner'); t.dreh([(.4, -.1), (.4, .08), (.2, .2), (.08, .4), (.055, 1.5), (.045, 4.6)], 'marmor', 10); wolke(t, 0, 0, .0, .5, .24, 6, tiefe=.8); stern(t, T3(0, 0, 4.9), .32, 'stern', 8); reif(t, T3(0, 0, 4.9) @ RX, .34, .035, .05, 'gold', 20); t.rohr(bogen((-.95, 0, 4.15), (-.5, 0, 4.4), (.5, 0, 4.4), (.95, 0, 4.15), 6), .04, 'gold', 5); segel(t, T3(0, -.08, 1.75), 1.7, 2.5, 'azurstoff', .12)
S = [(-.35, 2.5), (-.1, 2.95), (.3, 3.1), (.42, 3.55), (-.15, 3.65), (-.1, 2.95)]; Y = lambda x, z: -.13 - .12 * 1.7 * sin(pi * (x / 1.5 + .5)) * sin(pi * (.12 + .8 * (z - 1.75) / 2.5)); [t.rohr([(a[0], Y(*a), a[1]), (b[0], Y(*b), b[1])], .014, 'gold', 4) for a, b in zip(S, S[1:])]; [stern(t, T3(x, Y(x, z) - .02, z), .13, 'gold', 4, .25) for x, z in S[:5]]; t.fertig(.88, 1)
# ---------- Wegweiser: Kompassnadeln an der Marmorsäule ----------
t = Teil('wegweiser'); t.dreh([(.24, -.05), (.24, .1), (.12, .2), (.09, .4), (.07, 2.5)], 'marmor', 10); armillar(t, 0, 0, 2.85, .32)
for z, sg, l in ((1.95, 1, 1.15), (1.45, -1, 1.0)): t.add([(sg * (l + .15), -.12, z), (sg * .15, -.12, z + .17), (-sg * .4, -.12, z), (sg * .15, -.12, z - .17), (sg * .15, -.2, z), (sg * .15, -.06, z)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 5, 1), (1, 5, 2), (2, 5, 3), (3, 5, 0)], 'gold' if sg > 0 else 'azur', False); t.kugel(sg * .15, -.2, z, .07, .05, .07, 'stern', 8, 5); reif(t, T3(0, 0, z), .08, .05, .1, 'gold', 10)
t.fertig(.85, 1)

# ---------- Zerbrich: Sterngeode; Sprung: Wolkenpolster mit Sternkompass (Radius 1,4) ----------
t = Teil('zerbrich'); t.kugel(0, 0, .42, .44, .44, .42, 'azur', 9, 6); [t.kristall(cos(a) * .12, sin(a) * .12, .5, .12, .62, 'sternglas', 5, .35, a) for a in [k * 1.26 for k in range(5)]]; reif(t, T3(0, 0, .42) @ KX(.3), .43, .05, .06, 'gold', 18); [stern(t, T3(0, 0, .42) @ RZ(a) @ T3(0, -.45, 0), .12, 'gold', 4, .3) for a in (0, 1.57, 3.14, 4.7)]; t.fertig(.85, .6)
t = Teil('sprung'); [t.kugel(cos(a) * 1.1, sin(a) * 1.1, .02, .36, .36, .24, 'wolke', 9, 5) for a in [k * pi / 5 for k in range(10)]]; t.dreh([(1.12, .0), (1.12, .16), (1.05, .2), (.001, .21)], 'marmor', 24, None, False); reif(t, T3(0, 0, .22), .92, .07, .03, 'gold', 24); stern(t, T3(0, 0, .22) @ KX(pi / 2), .86, 'stern', 8, .08); t.fertig(.9, .4)

# ---------- Deko: Sternwarte mit Kuppel und Fernrohr auf Felsnadel (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); t.dreh([(2.6, -.6), (2.5, .4), (1.9, 1.6), (1.6, 3.2), (1.9, 4.6), (2.5, 5.3), (2.5, 5.5)], 'fels', 11, None, False); [wolke(t, cos(a) * 1.9, sin(a) * 1.9, z, 1.0, .6, 5, tiefe=.7) for a, z in ((-1.2, .1), (.9, .2), (2.9, .1), (-2.0, 2.9), (.4, 3.5))]; t.dreh([(2.6, 5.4), (2.7, 5.5), (2.7, 5.75), (2.5, 5.8)], 'marmor', 24, None, False); t.dreh([(2.5, 5.8), (.001, 5.82)], 'marmor', 24)
[saeule(t, cos(a) * 2.0, sin(a) * 2.0, 5.8, .16, 2.7) for a in [k * pi / 4 + pi / 8 for k in range(8)]]; t.dreh([(1.55, 5.8), (1.55, 8.5)], 'azur', 20); t.dreh([(2.3, 8.45), (2.35, 8.55), (2.35, 8.8), (2.15, 8.9)], 'marmor', 28); reif(t, T3(0, 0, 8.68), 2.35, .05, .1, 'gold', 28)
t.dreh([(2.15 * cos(a), 8.85 + 2.0 * sin(a)) for a in [pi / 2 * k / 7 for k in range(7)]] + [(.12, 10.85)], 'kuppel', 24); [t.rohr([(cos(b) * 2.17 * cos(a), sin(b) * 2.17 * cos(a), 8.85 + 2.03 * sin(a)) for a in [pi / 2 * k / 6 for k in range(7)]], .045, 'gold', 4) for b in [k * pi / 4 for k in range(8)]]; Q = T3(0, -.7, 9.6) @ KX(.9); t.dreh([(.4, 0), (.4, 1.4), (.5, 1.45), (.5, 2.3), (.42, 2.3)], 'gold', 14, Q, False); t.dreh([(.43, 2.2), (.001, 2.25)], 'sternglas', 14, Q); stern(t, T3(0, 0, 11.35), .5, 'stern', 8); t.rohr([(0, 0, 10.7), (0, 0, 11.2)], .05, 'gold', 5)
for k in range(9): a = -2.4 + k * .42; z = 1.0 + k * .52; q = 2.1 - .3 * sin(pi * k / 9); t.kasten(0, 0, 0, .9, .5, .14, 'marmor', .03, T3(cos(a) * q, sin(a) * q, z) @ RZ(a))
t.fertig(.7, 2)

# ---------- Siegel: zwei Astrolabientürme auf Wolken, dazwischen Sternbild-Bogen und Sonne ----------
t = Teil('siegel')
for sg in (-1, 1):
    N = T3(sg * 6.8, 0, 0); wolke(t, sg * 6.8, 0, -.1, 2.6, 1.1, 8, tiefe=.5); t.dreh([(1.7, -.4), (1.7, .5), (1.5, .65)], 'marmor', 20, N, False); t.dreh([(1.5, .65), (.001, .66)], 'marmor', 20, N); [saeule(t, cos(a) * .95, sin(a) * .95, .65, .2, 4.0, N) for a in [k * pi / 2 + pi / 4 for k in range(4)]]; t.dreh([(1.6, 4.65), (1.65, 4.75), (1.65, 5.05), (1.35, 5.15), (.5, 5.7), (.2, 6.0)], 'marmor', 20, N); reif(t, N @ T3(0, 0, 4.9), 1.65, .06, .12, 'gold', 24); armillar(t, sg * 6.8, 0, 7.6, 1.55); t.kristall(sg * 6.8, 0, 1.3, .4, 2.4, 'sternglas')
P = [(-5.6, 8.0), (-4.3, 9.3), (-2.9, 9.0), (-1.7, 10.1)]; Q = P + [(1.7, 10.1), (2.9, 9.0), (4.3, 9.3), (5.6, 8.0)]; [t.rohr([(a[0], 0, a[1]), (b[0], 0, b[1])], .05, 'gold', 5) for a, b in zip(Q, Q[1:]) if a[0] * b[0] > 0]; [stern(t, T3(x, 0, z), .42, 'stern', 4, .35) for x, z in Q]
stern(t, T3(0, 0, 10.0), 1.6, 'gold', 8, .2); [t.dreh([(.62, 0), (.5, -.22), (.001, -.34)], 'stern', 16, T3(0, 0, 10.0) @ (RX if s > 0 else KX(-pi / 2)) @ KX(pi)) for s in (-1, 1)]; reif(t, T3(0, 0, 10.0) @ RX, 1.65, .12, .16, 'azur', 32); t.fertig(.75, 2.5)

# ---------- Wahrzeichen: Sternentempel mit offener Kuppel (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); [t.dreh([(r, z), (r, z + .36), (r - .5, z + .36)], 'marmor', 36, None, False) for r, z in ((4.7, -.4), (4.3, -.04), (3.9, .32))]; t.dreh([(3.5, .68), (.001, .68)], 'marmor', 36); reif(t, T3(0, 0, .7), 2.6, .16, .04, 'gold', 36); stern(t, T3(0, 0, .7) @ KX(pi / 2), 2.3, 'azur', 8, .02); wolke(t, 3.4, -2.9, -.3, 1.6, .8, 6); wolke(t, -3.5, -2.7, -.3, 1.5, .8, 6); wolke(t, 0, 4.2, -.3, 2.0, .9, 6)
[saeule(t, cos(a) * 3.05, sin(a) * 3.05, .68, .28, 5.2) for a in [k * pi / 5 + pi / 10 for k in range(10)]]; t.dreh([(2.65, 5.85), (3.5, 5.85), (3.55, 6.0), (3.55, 6.35), (3.7, 6.45), (3.7, 6.7), (3.3, 6.8), (2.65, 6.8), (2.65, 5.85)], 'marmor', 36, None, False); reif(t, T3(0, 0, 6.18), 3.55, .06, .16, 'gold', 36); [stern(t, RZ(k * pi / 5) @ T3(0, -3.62, 6.18), .24, 'stern', 4, .2) for k in range(10)]
for k in range(10): b = k * pi / 5 + pi / 10; t.rohr([(cos(b) * 3.2 * cos(a), sin(b) * 3.2 * cos(a), 6.75 + 3.3 * sin(a)) for a in [1.18 * q / 7 for q in range(8)]], .12, 'gold', 5)
for k in range(10):
    b0, b1 = k * pi / 5 + pi / 10, (k + 1) * pi / 5 + pi / 10
    if k % 2: t.add([(cos(b) * 3.15 * cos(a), sin(b) * 3.15 * cos(a), 6.75 + 3.25 * sin(a)) for a in [1.18 * q / 6 for q in range(7)] for b in (b0, (b0 + b1) / 2, b1)], [(3 * q + i, 3 * q + i + 1, 3 * q + i + 4, 3 * q + i + 3) for q in range(6) for i in (0, 1)], 'kuppel', True)
reif(t, T3(0, 0, 9.82), 1.15, .22, .3, 'marmor', 28); armillar(t, 0, 0, 13.0, 2.7); t.rohr([(0, 0, .7), (0, 0, 3.2)], .3, 'marmor', 10); t.kristall(0, 0, 3.3, .75, 2.6, 'sternglas'); [t.rohr(bogen((cos(a) * 1.3, sin(a) * 1.3, 9.9), (cos(a) * 2.0, sin(a) * 2.0, 10.4), (cos(a) * 1.2, sin(a) * 1.2, 10.7), (0, 0, 10.4), 6), .1, 'gold', 5) for a in [k * pi / 2 for k in range(4)]]; t.fertig(.72, 2)
# ---------- Altar: Mondwiege (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); [t.dreh([(r, z), (r, z + .22), (r - .35, z + .22)], 'marmor', 24, None, False) for r, z in ((1.95, -.2), (1.6, .02))]; t.dreh([(1.25, .24), (.001, .25)], 'marmor', 24); reif(t, T3(0, 0, .26), .95, .08, .03, 'gold', 24); t.dreh([(.5, .24), (.26, .5), (.22, 1.3), (.5, 1.6), (.5, 1.72), (.001, 1.74)], 'marmor', 14); t.sichel(0, 0, 0, 1.35, .16, 'gold', T3(0, 0, 3.1) @ KY(-pi / 2)); [stern(t, T3(cos(a) * 1.65, sin(a) * 1.65, 1.5 + .25 * (k % 2)), .2, 'stern', 4, .35) for k, a in enumerate([q * pi / 3 for q in range(6)])]; [t.rohr([(cos(a) * 1.65, sin(a) * 1.65, .2), (cos(a) * 1.65, sin(a) * 1.65, 1.3 + .25 * (k % 2))], .022, 'gold', 4) for k, a in enumerate([q * pi / 3 for q in range(6)])]; t.fertig(.8, 1)

# ---------- Schwebeinsel (Radius 1): Marmorscholle auf Wolken mit Segel und Säulen ----------
t = Teil('insel'); t.dreh([(1.0, .02), (.98, -.1), (.8, -.3), (.5, -.62), (.25, -.95), (.001, -1.15)], 'inselfels', 11, None, False); t.dreh([(1.02, .0), (1.02, .08), (.96, .1), (.001, .11)], 'inselmarmor', 20, None, False); reif(t, T3(0, 0, .11), .78, .05, .02, 'gold', 20); [t.kugel(cos(a) * .95, sin(a) * .95, -.12 - .08 * (k % 2), .3, .3, .2, 'wolke', 8, 5) for k, a in enumerate([q * pi / 5 for q in range(10)])]
[saeule(t, x, y, .1, .05, h, I4, 'inselmarmor') for x, y, h in ((-.6, .3, .75), (-.3, .5, .75), (.05, .6, .45))]; t.kasten(-.45, .4, .85, .55, .16, .07, 'inselmarmor', .01, T3(-.45, .4, 0) @ RZ(.59) @ T3(.45, -.4, 0)); t.rohr([(.4, .1, .1), (.4, .1, 1.25)], .025, 'gold', 5); segel(t, T3(.4, .06, .35), .8, .8, 'segel', .22, 4); stern(t, T3(.4, .1, 1.33), .1, 'stern', 4, .3); armillar(t, -.1, -.45, .34, .18); t.fertig(1, 1)

# ---------- Horizont: Ringplanet mit Sternenbahn, Wolkenpalast und Himmelsschiffe (Breite 360 m) ----------
t = Teil('landmark'); N = T3(-34, 120, 128) @ KX(.38) @ KY(-.42); t.kugel(-34, 120, 128, 34, 30, 34, 'planet', 36, 20); [t.dreh([(r, 0), (r + b, 0)], m, 64, N) for r, b, m in ((43, 5, 'fernring'), (50, 9, 'fernring2'), (61, 3, 'fernring'))]; t.kugel(74, 118, 146, 8, 6, 8, 'fernrosa', 18, 10)
def turm(x, y, z, r, h):
    t.dreh([(r, z), (r * .86, z + h * .8), (r * 1.2, z + h * .85), (r * 1.2, z + h * .9)], 'ferne', 12, T3(x, y, 0)); t.dreh([(r * 1.1 * cos(a), z + h * .9 + r * 1.25 * sin(a)) for a in [pi / 2 * k / 5 for k in range(5)]] + [(.3, z + h * .9 + r * 1.3), (.05, z + h * .9 + r * 2.9)], 'fern2', 12, T3(x, y, 0)); [t.kasten(x + r * .5 * u, y - r * .95, z + h * (.2 + .22 * k), 1.0, .6, 2.4, 'licht', .05) for k, u in enumerate((-.6, .5, -.1))]
for x, z, r, h in ((0, 20, 9, 62), (-15, 18, 6, 42), (16, 18, 6, 48), (-29, 14, 5, 30), (31, 14, 5, 34), (-62, 4, 6, 34), (-73, 2, 4, 22), (66, 6, 6, 38), (78, 4, 4, 24), (-118, -2, 5, 26), (122, 0, 6, 30)): turm(x, 10, z, r, h)
t.kasten(0, 10, 16, 66, 10, 14, 'ferne', .3); [t.rohr(bogen((x0, 8, z0), (x0 * .8 + x1 * .2, 8, z0 + 9), (x0 * .2 + x1 * .8, 8, z1 + 9), (x1, 8, z1), 7), 1.1, 'fern2', 4) for x0, z0, x1, z1 in ((-33, 26, -58, 20), (35, 26, 62, 24), (-78, 14, -114, 10), (82, 16, 117, 14))]
def fernwolke(x, y, z, w, h): [t.kugel(x + u * w, y + rr.uniform(-3, 3), z + rr.uniform(-.15, .2) * h, w * .3 * q, w * .16, h * q, 'fernwolke', 12, 7) for u, q in ((-.75, .55), (-.4, .85), (0, 1.1), (.4, .9), (.78, .5))]
for x, y, z, w, h in ((0, 6, 8, 48, 12), (-68, 6, -2, 34, 10), (72, 6, 0, 32, 10), (-120, 8, -6, 36, 10), (124, 8, -4, 34, 10), (-165, 6, -10, 30, 9), (168, 6, -10, 30, 9), (-30, -2, -6, 40, 9), (34, -2, -7, 42, 9), (-96, 30, 62, 16, 4), (112, 30, 74, 18, 4.5)): fernwolke(x, y, z, w, h)
for x, z, s in ((-104, 78, 1.0), (52, 92, .7), (118, 92, 1.1)):
    M = T3(x, 0, z) @ SK(s); t.add([(-13, 0, 3), (-8, -3, -1), (8, -3, -1), (15, 0, 4), (-8, 3, -1), (8, 3, -1), (-9, 0, -4), (7, 0, -4)], [(0, 1, 2, 3), (0, 3, 5, 4), (0, 6, 1), (1, 6, 7, 2), (2, 7, 3), (3, 7, 5), (5, 7, 6, 4), (4, 6, 0)], 'fern2', False, M); [t.add([(u, 0, 4), (u + 1, -1, 4 + h), (u - w, -2, 6)], [(0, 1, 2)], 'fernsegel', False, M) for u, h, w in ((-3, 17, 9), (6, 21, 10), (12, 13, 6))]; [t.rohr([tuple(M @ Vector((u, 0, 2))), tuple(M @ Vector((u + 1, 0, 5 + h)))], .3, 'fern2', 4) for u, h in ((-3, 17), (6, 21), (12, 13))]
t.fertig(1, 1)
schreiben(ziel('astralis'))
