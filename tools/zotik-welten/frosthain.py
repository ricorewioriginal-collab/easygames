"""Bausatz für Frosthain (der gefrorene Hain im Norden): geschnitztes Holz, Runensteine, blaues Eis, Felle, Feuerschein und Nordlicht.
   python3 tools/zotik-welten/frosthain.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle frosthain."""
from bausatz import *
klein_ab(.31); rr = random.Random(71); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y')
def schnee(t, x, y, z, rx, ry, rz=.1, n=10, M=None): v, f = halb(x, y, z, rx, ry, rz, n); t.add(v, f, 'schnee', True, M)
def halb(x, y, z, a, b, c, n):
    k = 3; v = [(x + a * cos(pi / 2 * i / k) * cos(2 * pi * j / n) * (1 + .07 * sin(3 * j + i)), y + b * cos(pi / 2 * i / k) * sin(2 * pi * j / n) * (1 + .07 * sin(3 * j + i)), z + c * sin(pi / 2 * i / k)) for i in range(k) for j in range(n)] + [(x, y, z + c)]
    return v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)] + [((k - 1) * n + j, (k - 1) * n + (j + 1) % n, k * n) for j in range(n)]
def zapfen(t, P, q, l, n, M=None):
    """Eiszapfen zwischen zwei Punkten"""
    P, q = Vector(P), Vector(q)
    for i in range(n): p = P.lerp(q, (i + .5) / n); h = l * (.45 + .55 * abs(sin(i * 2.3 + 1))); N = (M or Matrix()) @ T3(*p); r = l * .09; t.dreh([(r, 0), (r * .6, -h * .5), (.001, -h)], 'eis', 5, N)
def flocke(t, M, r, m='silber', d=.05):
    for k in range(6):
        N = M @ KY(k * pi / 3); t.kasten(0, 0, 0, r * .09, d, r, m, .01, N)
        for u, l in ((.45, .32), (.7, .24)): [t.kasten(0, 0, 0, r * .07, d, r * l, m, .01, N @ T3(0, 0, r * u) @ KY(s * .95)) for s in (-1, 1)]
    t.dreh([(.001, -d * .9), (r * .15, -d * .7), (r * .15, d * .7), (.001, d * .9)], m, 6, M @ RX, False)
def rune(t, M, s, art, m='rune'):
    """Leuchtrune in der xz-Ebene, blickt nach -y"""
    L = [((-.0, 0), (0, 1)), ((0, 1), (.35, .7)), ((0, .65), (.35, .35))], [((-.3, 0), (0, .5)), ((0, .5), (.3, 0)), ((0, .5), (0, 1)), ((-.3, 1), (0, .75))], [((-.25, 0), (-.25, 1)), ((.25, 0), (.25, 1)), ((-.25, .75), (.25, .35))], [((0, 0), (0, 1)), ((-.3, .7), (0, 1)), ((.3, .7), (0, 1))], [((-.25, 1), (.2, .72)), ((.2, .72), (-.2, .4)), ((-.2, .4), (.25, 0))]
    for (a, b), (c, d) in L[art % 5]: l = ((c - a) ** 2 + (d - b) ** 2) ** .5; t.kasten(0, 0, -.04, .1, .05, l + .08, m, .005, M @ Matrix.Scale(s, 4) @ T3(a, 0, b) @ KY(math.atan2(c - a, d - b)))
def runenstein(t, x, y, z, w, h, M=None, art=0, n=3):
    N = (M or Matrix()) @ T3(x, y, z); O = [(-w * .5, 0), (w * .52, 0), (w * .47, h * .62), (w * .3, h * .93), (-.05 * w, h), (-w * .38, h * .84), (-w * .5, h * .45)]; d = w * .36; k = len(O); q = .8
    v = [(a, s * d * (1 if i < 2 else .8), b) for s in (-1, 1) for i, (a, b) in enumerate(O)] + [(a * q, s * d * 1.18, b * .93 + h * .03) for s in (-1, 1) for a, b in O]; t.add(v, [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)] + [(i, 2 * k + i, 2 * k + (i + 1) % k, (i + 1) % k) for i in range(k)] + [(k + i, k + (i + 1) % k, 3 * k + (i + 1) % k, 3 * k + i) for i in range(k)] + [tuple(range(2 * k, 3 * k)), tuple(range(4 * k - 1, 3 * k - 1, -1))], 'stein', False, N)
    for i in range(n): u = (i + .4) / n * .82; [rune(t, N @ (Matrix() if s < 0 else RZ(pi)) @ T3(0, -d * 1.22, h * (.06 + u)), h * .62 / n, art + i) for s in (-1, 1)]
    schnee(t, -.02 * w, 0, h * .95, w * .34, d * 1.05, h * .06 + .04, 8, N)
def eis(t, x, y, z, r, h, kipp=0.0, dr=0.0, m='eis', n=6):
    N = T3(x, y, z) @ RZ(dr) @ KY(kipp); t.dreh([(r * .75, -.1), (r, h * .25), (r * .78, h * .72), (.001, h)], m, n, N, False)
def flamme(t, x, y, z, s): t.dreh([(.001, 0), (.22 * s, .12 * s), (.26 * s, .3 * s), (.14 * s, .62 * s), (.001, 1.0 * s)], 'glut', 7, T3(x, y, z)); t.dreh([(.001, .05 * s), (.13 * s, .2 * s), (.001, .6 * s)], 'glas', 6, T3(x + .1 * s, y - .12 * s, z))
def drache(t, M, s):
    """Geschnitzter Drachenkopf, Hals wächst nach +x und oben"""
    N = M @ Matrix.Scale(s, 4); p = lambda *q: tuple(N @ Vector(q)); P = bogen((0, 0, 0), (.5, 0, .1), (.3, 0, .8), (.75, 0, 1.1), 7); t.rohr([p(*q) for q in P], [s * w for w in (.2, .19, .17, .15, .14, .14, .15, .16)], 'holz', 6)
    t.add([(.62, -.15, 1.02), (.62, .15, 1.02), (.62, .15, 1.3), (.62, -.15, 1.3), (1.3, -.06, 1.08), (1.3, .06, 1.08), (1.3, .06, 1.2), (1.3, -.06, 1.2)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (3, 7, 6, 2), (0, 1, 5, 4)], 'holz', False, N); t.add([(.7, -.1, .9), (.7, .1, .9), (1.15, 0, .93), (.7, 0, 1.0)], [(0, 1, 2), (0, 2, 3), (1, 3, 2)], 'holz', False, N)
    for sy in (-1, 1): t.rohr([p(.7, sy * .1, 1.28), p(.5, sy * .2, 1.5), p(.2, sy * .22, 1.52)], [.05 * s, .04 * s, .01 * s], 'horn', 5); t.kugel(*p(.85, sy * .13, 1.22), .04 * s, .04 * s, .04 * s, 'gold', 6, 4)
    [t.add([(q[0] - .17, 0, q[2] - .05), (q[0] - .36, 0, q[2] + .16), (q[0] - .13, 0, q[2] + .14)], [(0, 1, 2)], 'rot', False, N) for q in P[2:]]
def dach(t, x, y, z, w, d, h, ue=.25, M=None, m='schindel', dick=.12, schn=True):
    """Satteldach, First in y-Richtung (Giebel nach -y)"""
    b = w / 2 + ue; e = d / 2 + ue; k = h * ue / (w / 2); N = (M or Matrix()) @ T3(x, y, z)
    for s in (-1, 1):
        for q, mm, o in ((0, m, 0), (dick, 'schnee', .06)) if schn else ((0, m, 0),): v = [(s * (b + o), yy, -k + q) for yy in (-e - o, e + o)] + [(0, yy, h + q * 1.2) for yy in (-e - o, e + o)]; D = dick * (1 if q == 0 else .8); v += [(a, c, zz + D) for a, c, zz in v]; t.add(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (0, 2, 6, 4), (1, 5, 7, 3)], mm, False, N)
def tanne(t, x, y, z, h, M=None):
    N = (M or Matrix()) @ T3(x, y, z); t.dreh([(h * .05, 0), (h * .03, h * .3)], 'holz', 5, N)
    for k in range(4): a, b = h * (.16 + .2 * k), h * (.3 - .062 * k); t.dreh([(b, a), (b * .3, a + h * .24)] if k < 3 else [(b, a), (.001, a + h * .26)], 'nadel', 8, N @ RZ(k * .4), False); t.dreh([(b * .82, a + h * .055), (b * .32, a + h * .25)] if k < 3 else [(b * .8, a + h * .06), (.001, a + h * .27)], 'schnee', 8, N @ RZ(k * .4 + .2), False)
def geweih(t, N, s, m='horn'):
    for sg in (-1, 1): p = lambda *q: tuple(N @ Vector((sg * q[0], q[1], q[2]))); P = bogen((.08, 0, 0), (.5, .15, .3), (.85, .1, .7), (.6, -.1, 1.35), 7); t.rohr([p(*q) for q in P], [s * (.075 - .008 * i) for i in range(8)], m, 6); [t.rohr([p(*P[i]), p(P[i][0] + dx, P[i][1] - .12, P[i][2] + dz)], [s * .045, s * .01], m, 5) for i, dx, dz in ((2, -.02, .42), (3, .3, .32), (4, -.22, .42), (5, .3, .3), (6, -.25, .22))]

# ---------- Gefrorener Brunnen: Runensteinrand, erstarrte Wasserbögen, Eisblüte ----------
t = Teil('brunnen'); t.dreh([(3.2, -.2), (3.2, .1), (3.0, .16)], 'stein', 20, None, False); t.dreh([(2.75, .1), (2.75, .72), (2.9, .76), (2.9, .9), (2.45, .92), (2.42, .4)], 'stein', 20, None, False); t.dreh([(2.45, .74), (1.2, .78), (.001, .8)], 'eisflaeche', 24)
for k in range(10): a = k * pi / 5; rune(t, RZ(a) @ T3(0, -2.79, .24), .4, k); schnee(t, 2.68, 0, .9, .28, .55 + .2 * (k % 2), .13, 9, RZ(a + .3))
for k in range(8): a = k * pi / 4 + .2; q = 1 if k % 2 else .78; P = [(cos(a) * r, sin(a) * r, z) for r, z in ((.25, 1.7), (.6, 2.3 * q + .3), (1.1, 2.55 * q + .1), (1.55, 2.1 * q), (1.85, 1.3 * q), (2.0, .75))]; t.rohr(P, [.13, .12, .11, .1, .09, .14], 'eis', 6); zapfen(t, P[2], P[4], .5, 4)
for k in range(9): a = k * 2.4; eis(t, cos(a) * .3, sin(a) * .3, .7, .2 + .03 * (k % 3), 1.7 + .3 * (k % 4), .35 + .06 * (k % 3), a)
eis(t, 0, 0, .7, .34, 3.4, 0, 0, 'eis2'); flocke(t, T3(0, 0, 4.35), .55, 'silber', .06); t.dreh([(.7, .75), (.55, .95), (.001, 1.0)], 'schnee', 12); t.fertig(.75, .9)

# ---------- Eislaterne am Schnitzbalken (Lampe bei x .66, z 2) ----------
t = Teil('laterne'); schnee(t, 0, 0, 0, .42, .4, .18); t.kasten(0, 0, -.05, .24, .24, 2.75, 'holz', .03); [t.kasten(0, 0, z, .3, .3, .09, m, .01) for z, m in ((.55, 'rot'), (.7, 'gold'), (2.2, 'rot'))]; t.kasten(.36, 0, 2.52, 1.0, .16, .16, 'holz', .02); t.rohr([(.1, 0, 2.05), (.5, 0, 2.52)], .055, 'holz', 5); drache(t, T3(-.05, 0, 2.6), .45); schnee(t, .45, 0, 2.67, .42, .13, .1)
t.rohr([(.66, 0, 2.52), (.66, 0, 2.33)], .02, 'eisen', 4); t.dreh([(.02, 2.36), (.26, 2.2), (.27, 2.16)], 'eisen', 6, T3(.66, 0, 0), False); t.dreh([(.19, 2.18), (.23, 1.95), (.17, 1.74)], 'glas', 6, T3(.66, 0, 0), False); t.dreh([(.22, 1.76), (.2, 1.68), (.001, 1.6)], 'eisen', 6, T3(.66, 0, 0), False); schnee(t, .66, 0, 2.24, .22, .22, .11, 8); [t.rohr([(.66 + cos(a) * .25, sin(a) * .25, 2.17), (.66 + cos(a) * .2, sin(a) * .2, 1.74)], .014, 'eisen', 4) for a in [k * pi / 3 for k in range(6)]]; zapfen(t, (.0, -.03, 2.5), (.85, -.03, 2.5), .28, 7); t.fertig(.8, 1)

# ---------- Mammuttor: Eisring zwischen zwei gewaltigen Stoßzähnen ----------
t = Teil('tor'); t.dreh([(3.6, -.1), (3.5, .14), (3.2, .2), (.001, .22)], 'stein', 14, None, False); n = 36; v = []; QR = [(2.04, -.2), (2.3, -.34), (2.5, -.12), (2.5, .12), (2.3, .34), (2.04, .2)]
for i in range(n): a = 2 * pi * i / n; w = 1 + .05 * (i % 2) + .03 * sin(i * 2.1); v += [(cos(a) * (2.04 + (r - 2.04) * w * 1.1), y * w, 2.95 + sin(a) * (2.04 + (r - 2.04) * w * 1.1)) for r, y in QR]
t.add(v, [(i * 6 + k, i * 6 + (k + 1) % 6, ((i + 1) % n) * 6 + (k + 1) % 6, ((i + 1) % n) * 6 + k) for i in range(n) for k in range(6)], 'eis', False); t.dreh([(2.5, -.05), (2.62, 0), (2.5, .05)], 'silber', 36, T3(0, 0, 2.95) @ RX)
for k in range(12): a = k * pi / 6 + .26; k in (8, 9) or t.dreh([(.12, 0), (.09, .25), (.001, .3 + .25 * (k % 3))], 'eis2', 5, T3(cos(a) * 2.5, 0, 2.95 + sin(a) * 2.5) @ KY(pi / 2 - a), False)
for sx in (-1, 1):
    P = bogen((sx * 2.7, 0, 0), (sx * 4.4, 0, 1.6), (sx * 4.0, 0, 5.6), (sx * 1.1, 0, 6.7), 18); t.rohr(P, [.42 * (1 - (i / 18) ** 2.2) + .03 for i in range(19)], 'horn', 11); [t.rohr([P[i], tuple(Vector(P[i]).lerp(Vector(P[i + 1]), .55))], .42 * (1 - (i / 18) ** 2.2) + .07, m, 11) for i, m in ((2, 'gold'), (4, 'rot'), (9, 'gold'), (14, 'gold'))]
    runenstein(t, sx * 3.2, -.75, 0, 1.0, 2.0, None, 1 + sx, 2); schnee(t, sx * 2.9, .1, .1, .9, .9, .4, 12); [schnee(t, P[i][0], 0, P[i][2] + .3 - .012 * i, .3, .26, .12, 8) for i in (11, 13, 15)]; t.rohr([(sx * 3.75, -.1, 3.3), (sx * 3.75, -.35, 3.0)], .02, 'eisen', 4); t.kasten(sx * 3.75, -.35, 2.0, .5, .04, 1.0, 'stoff', .01); flocke(t, T3(sx * 3.75, -.4, 2.55), .2, 'silber', .02)
flocke(t, T3(0, 0, 6.45), .75, 'silber', .1); t.kristall(0, 0, 6.15, .16, .6, 'leucht'); zapfen(t, (-1.3, -.1, 5.0), (1.3, -.1, 5.0), .4, 9); t.fertig(.7, 1.2)

# ---------- Marktbude im Stabbau: Schneedach, Felle, Fisch und Kessel ----------
t = Teil('stand')
for sx in (-1, 1): [t.kasten(sx * 1.4, sy * .85, 0, .16, .16, 2.4, 'holz', .02) for sy in (-1, 1)]; t.kasten(sx * 1.4, 0, 2.25, .14, 2.0, .16, 'holz', .02); t.kasten(sx * 1.4, 0, .1, .08, 1.7, .9, 'holz', .02, None, .85)
t.kasten(0, -.85, 2.25, 3.1, .16, .2, 'rot', .02); t.kasten(0, .85, .1, 2.8, .08, 2.2, 'holz', .02, None, .8); t.kasten(0, -.5, 0, 2.75, .8, .8, 'holz', .03); t.kasten(0, -.55, .8, 2.95, 1.0, .09, 'holz', .02, None, 1.1); dach(t, 0, 0, 2.45, 2.9, 1.9, .95); [drache(t, T3(0, sy * 1.2, 3.3) @ RZ(sy * pi / 2), .5) for sy in (-1, 1)]; zapfen(t, (-1.6, -1.2, 2.2), (-.1, -1.2, 3.1), .32, 7); zapfen(t, (.1, -1.2, 3.1), (1.6, -1.2, 2.2), .32, 7)
flaeche(t, [(-1.35, .78), (-.35, .78), (-.3, .45), (-.55, .1), (-.75, .35), (-.95, .08), (-1.2, .4)], .04, 'fell', T3(0, -.93, 0)); t.kugel(.95, -.55, 1.12, .3, .3, .26, 'eisen', 12, 8); t.dreh([(.29, 1.25), (.33, 1.3), (.29, 1.33), (.25, 1.27), (.001, 1.27)], 'eisen', 12, T3(.95, -.55, 0)); t.dreh([(.25, 1.28), (.001, 1.29)], 'glut', 10, T3(.95, -.55, 0))
for k in range(5): x = -.45 + .24 * k; t.rohr([(x, -.8, 2.2), (x, -.8, 2.05)], .01, 'eisen', 3); t.add([(x, -.8, 2.05), (x - .07, -.8, 1.8), (x, -.83, 1.8), (x + .07, -.8, 1.8), (x, -.8, 1.6), (x - .08, -.8, 1.48), (x + .08, -.8, 1.48)], [(0, 1, 2), (0, 2, 3), (1, 4, 2), (2, 4, 3), (4, 5, 6)], 'silber')
for k in range(6): t.dreh([(.001, .89), (.13, .9), (.14, 1.0), (.09, 1.06), (.001, 1.08)], ('brot', 'kaese', 'brot')[k % 3], 9, T3(-1.05 + .3 * (k % 4), -.68 + .3 * (k // 4), 0))
for k in range(5): t.rohr([(1.62 + .17 * (k % 3) - .08 * (k // 3), -.5, .12 + .16 * (k // 3)), (1.62 + .17 * (k % 3) - .08 * (k // 3), .4, .12 + .16 * (k // 3))], .085, 'holz', 7)
t.kasten(-1.62, -.88, 1.3, .08, .06, .6, 'stoff', .01); t.fertig(.75, 1)

# ---------- Holzstoß mit kleiner Tanne ----------
t = Teil('kuebel'); [t.rohr([(-.5 + .2 * i + .1 * (j % 2), -.32, .1 + .17 * j), (-.5 + .2 * i + .1 * (j % 2), .3, .1 + .17 * j)], .095, 'holz', 7, None, .8 + .25 * ((i * 3 + j) % 3) / 2) for j in range(3) for i in range(4 - j)]; schnee(t, -.2, 0, .5, .5, .36, .14, 11); t.dreh([(.2, 0), (.25, .32), (.21, .32)], 'holz', 9, T3(.5, .1, 0)); tanne(t, .5, .1, .2, 1.15); t.rohr([(.2, -.42, .0), (.28, -.3, .75)], .025, 'holz', 5); t.add([(.24, -.36, .75), (.4, -.38, .82), (.42, -.36, .55), (.27, -.34, .6)], [(0, 1, 2, 3)], 'silber'); t.fertig(.75, .6)
# ---------- Stammbank mit Fell ----------
t = Teil('bank'); [t.rohr([(sx * .7, -.28, .12), (sx * .7, .36, .12)], .13, 'holz', 8) for sx in (-1, 1)]; t.kasten(0, 0, .24, 2.0, .62, .2, 'holz', .05); t.kasten(0, .36, .44, 1.9, .12, .55, 'holz', .04); [t.kasten(sx * .97, .36, .24, .14, .16, .95, 'rot', .02) for sx in (-1, 1)]; [t.dreh([(.001, 1.19), (.09, 1.24), (.09, 1.32), (.001, 1.4)], 'gold', 7, T3(sx * .97, .36, 0)) for sx in (-1, 1)]; t.kugel(-.1, -.02, .44, .72, .36, .09, 'fell', 14, 6); flaeche(t, [(-.75, .98), (.5, .98), (.55, .5), (-.8, .5)], .05, 'fell', T3(0, .28, 0)); schnee(t, .72, .02, .43, .24, .28, .1, 9); schnee(t, 0, .37, .98, .85, .1, .08, 10); flocke(t, T3(.72, .29, .72), .15, 'silber', .02); t.fertig(.8, .7)

# ---------- Clanbanner ----------
t = Teil('banner'); schnee(t, 0, 0, 0, .5, .48, .24); t.kasten(0, 0, -.05, .2, .2, 4.4, 'holz', .03); t.kasten(0, 0, 3.95, 1.9, .14, .16, 'holz', .02); [drache(t, T3(sx * .8, 0, 3.98) @ (Matrix() if sx > 0 else RZ(pi)), .5) for sx in (-1, 1)]; geweih(t, T3(0, -.05, 4.3) @ Matrix.Scale(.62, 4), .62); [t.kasten(0, 0, z, .26, .26, .1, m, .01) for z, m in ((.7, 'gold'), (.85, 'rot'))]
o = [(-.72, 3.9), (.72, 3.9), (.72, 2.0), (.48, 1.62), (.24, 1.95), (0, 1.5), (-.24, 1.95), (-.48, 1.62), (-.72, 2.0)]; flaeche(t, o, .03, 'stoff', T3(0, -.14, 0)); [t.kasten(sx * .66, -.165, 2.02, .07, .02, 1.88, 'silber', .003) for sx in (-1, 1)]; t.rohr([(-.8, -.15, 3.88), (.8, -.15, 3.88)], .12, 'fell', 8); flocke(t, T3(0, -.19, 2.85), .52, 'silber', .03); rune(t, T3(-.45, -.17, 3.3), .28, 0, 'silber'); rune(t, T3(.45, -.17, 3.3), .28, 3, 'silber'); schnee(t, 0, 0, 4.1, .8, .1, .08); t.fertig(.85, 1)
# ---------- Wegweiser mit Geweih ----------
t = Teil('wegweiser'); schnee(t, 0, 0, 0, .38, .36, .2); t.kasten(0, 0, -.05, .2, .18, 2.5, 'holz', .03); geweih(t, T3(0, 0, 2.4) @ Matrix.Scale(.55, 4), .55)
for z, sg, l in ((1.95, 1, 1.1), (1.45, -1, .95)): flaeche(t, [(-sg * .2, z - .16), (sg * l, z - .15), (sg * (l + .24), z), (sg * l, z + .15), (-sg * .2, z + .17), (-sg * .12, z)], .08, 'holz', T3(0, -.13, 0), 1.15); [rune(t, T3(sg * (.2 + .28 * k), -.18, z - .1), .2, k + (sg > 0), 'rot') for k in range(3)]; schnee(t, sg * l * .45, -.12, z + .155, l * .52, .08, .07, 9); zapfen(t, (0, -.13, z - .15), (sg * l, -.13, z - .15), .2, 6)
t.fertig(.8, 1)

# ---------- Eisblock mit Stern zum Zerschlagen, Felltrommel zum Springen (Radius 1,4) ----------
t = Teil('zerbrich'); t.kasten(0, 0, 0, .8, .8, .82, 'eis', .09); t.kristall(0, -.42, .25, .12, .4, 'leucht'); [eis(t, x, y, 0, .13, h, k, a) for x, y, h, k, a in ((.42, .25, .55, .2, .5), (-.45, -.2, .45, .25, 3.4))]; schnee(t, 0, 0, .8, .42, .42, .13); t.fertig(.85, .6)
t = Teil('sprung'); t.dreh([(1.5, -.05), (1.55, .1), (1.48, .22), (1.38, .24)], 'holz', 24); t.dreh([(1.42, .2), (1.3, .25), (.8, .2), (.001, .18)], 'fell', 24); [t.kasten(cos(a) * 1.5, sin(a) * 1.5, .04, .1, .1, .22, 'gold' if k % 2 else 'rot', .01, T3(0, 0, 0)) for k, a in enumerate([k * pi / 8 for k in range(16)])]; flocke(t, T3(0, 0, .22) @ RX, .8, 'rune', .03); t.dreh([(1.05, .235), (.98, .24)], 'rot', 24); t.fertig(.9, .4)

# ---------- Eishirsch auf dem Findling (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); t.dreh([(2.8, -.6), (2.6, .6), (2.1, 1.5), (1.4, 2.0), (.001, 2.1)], 'stein', 9, T3(0, 0, 0), False); schnee(t, .1, .1, 1.75, 1.75, 1.6, .5, 12); H = T3(0, .2, 2.0) @ Matrix.Scale(1.65, 4); hp = lambda *q: tuple(H @ Vector(q)); K = lambda x, y, z, a, b, c, m='eis': t.kugel(*hp(x, y, z), a * 1.65, b * 1.65, c * 1.65, m, 10, 7)
K(0, .35, 1.75, .46, .95, .5); K(0, -.4, 1.95, .42, .5, .55); t.rohr([hp(0, -.6, 2.1), hp(0, -.95, 2.7), hp(0, -1.0, 3.2)], [.62, .42, .34], 'eis', 8); K(0, -1.22, 3.3, .2, .42, .2); K(0, -1.6, 3.24, .1, .13, .1, 'eis2'); K(0, 1.3, 2.0, .12, .16, .22, 'schnee')
for sx in (-1, 1): t.rohr([hp(sx * .24, -.6, 1.7), hp(sx * .26, -.62, .85), hp(sx * .26, -.66, 0)], [.3, .15, .15], 'eis', 7); t.rohr([hp(sx * .26, .95, 1.7), hp(sx * .28, 1.15, .95), hp(sx * .28, 1.0, 0)], [.4, .17, .15], 'eis', 7); t.add([(sx * .15, -1.0, 3.4), (sx * .55, -.9, 3.5), (sx * .2, -.95, 3.22)], [(0, 1, 2)], 'eis', False, H); K(sx * .15, -1.35, 3.38, .04, .05, .04, 'leucht')
geweih(t, H @ T3(0, -1.05, 3.42) @ Matrix.Scale(1.15, 4), 1.9, 'eis2'); [eis(t, cos(a) * 2.2, sin(a) * 2.1, .1, .4, 1.7 + .8 * (k % 3), .3, a) for k, a in enumerate((.3, 1.4, 2.6, 3.7, 5.6))]; runenstein(t, -1.9, -1.9, -.1, 1.5, 3.0, RZ(.2), 2, 3); t.fertig(.7, 2)

# ---------- Runenmonolithen als Siegel (x ±6,8, Höhe 10), darüber Nordlichtbänder ----------
t = Teil('siegel')
for sg in (-1, 1):
    x = sg * 6.8; t.dreh([(2.5, -.5), (2.3, .5), (1.8, .8), (.001, .9)], 'stein', 10, T3(x, 0, 0), False); schnee(t, x, 0, .55, 2.2, 2.1, .5, 14); runenstein(t, x, 0, .4, 3.0, 8.8, None, sg + 1, 4); [eis(t, x + cos(a) * 1.8, sin(a) * 1.6, .1, .42, 2.4 + .9 * (k % 3), .22, a, 'eis' if k % 2 else 'eis2') for k, a in enumerate((-2.4, -1.4, -.5, .7, 1.9, 3.0))]; t.dreh([(1.72, 4.0), (1.78, 4.1), (1.78, 4.35), (1.72, 4.45)], 'gold', 4, T3(x, 0, 0) @ Matrix.Scale(.78, 4, (0, 1, 0)), False, pi / 4)
for j, m in enumerate(('nord', 'nord2', 'nord')):
    n = 26; v = []
    for i in range(n + 1): u = i / n; xx = -6.6 + 13.2 * u; yy = (j - 1) * .5 + .5 * sin(7 * u + j * 1.7); zz = 9.0 + 1.1 * sin(pi * u) + .35 * sin(9 * u + j); h = 1.7 * sin(pi * min(1, .1 + u * .8)) + .4 * sin(11 * u + 2 * j); v += [(xx, yy, zz), (xx, yy + .15, zz + max(.2, h))]
    t.add(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], m, True)
flocke(t, T3(0, 0, 9.7), 1.35, 'silber', .14); eis(t, 0, 0, 9.2, .3, 1.0, 0, 0, 'leucht'); t.fertig(.65, 2.5)

# ---------- Stabkirche (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); t.dreh([(4.8, -.4), (4.6, .2), (4.2, .5), (.001, .55)], 'stein', 12, None, False); schnee(t, 0, 0, .42, 4.3, 4.3, .22, 18)
def stock(w, z, h, dh, M=None): t.kasten(0, 0, z, w, w, h, 'holz', .04); [t.kasten(sx * w / 2, sy * w / 2, z - .05, .3, .3, h + .1, 'rot' if w > 3 else 'holz', .03) for sx in (-1, 1) for sy in (-1, 1)]
stock(5.0, .5, 2.1, 0); D = [(3.4, 2.6, 1.1, 5.4, 3.0), (2.5, 5.2, 1.0, 3.8, 2.3), (1.6, 7.7, 1.2, 2.7, 2.0)]
def pult(w0, z0, w1, z1): t.dreh([(w0 * .707, z0), (w1 * .707, z1)], 'schindel', 4, None, False, pi / 4); t.dreh([(w0 * .707 + .05, z0 + .05), (w0 * .707 + .02, z0 + .2), (w1 * .707 + .06, z1 + .12)], 'schnee', 4, None, False, pi / 4); [zapfen(t, (-w0 / 2, -w0 / 2, z0), (w0 / 2, -w0 / 2, z0), .5, 11, RZ(k * pi / 2)) for k in range(4)]
pult(6.2, 2.5, 3.5, 3.9); stock(3.4, 3.7, 1.5, 0); pult(4.5, 5.1, 2.5, 6.4); stock(2.4, 6.2, 1.5, 0); pult(3.3, 7.6, 1.6, 8.9); stock(1.5, 8.7, 1.5, 0); t.dreh([(1.55, 10.1), (.7, 11.8), (.25, 14.5), (.001, 16.2)], 'schindel', 4, None, False, pi / 4); t.dreh([(1.6, 10.17), (1.58, 10.28), (.74, 11.95), (.6, 12.3)], 'schnee', 4, None, False, pi / 4); t.rohr([(0, 0, 16.0), (0, 0, 17.0)], .05, 'gold', 5); flocke(t, T3(0, 0, 17.2), .55, 'gold', .06)
for k in range(4):
    N = RZ(k * pi / 2); dach(t, 0, 0, 2.55, 2.0, 1.4, 1.5, .25, N @ T3(0, -2.9, 0)); [t.kasten(sx * .85, -3.4, .4, .2, .2, 2.2, 'holz', .02, N) for sx in (-1, 1)]; drache(t, N @ T3(0, -3.75, 4.0) @ RZ(-pi / 2), .75); [drache(t, N @ RZ(pi / 4) @ T3(q, 0, z) , s) for q, z, s in ((2.9, 5.15, .7), (2.1, 7.7, .6))]; t.kasten(0, -2.52, .5, 1.05, .1, 1.7, 'rot', .02, N); rune(t, N @ T3(0, -2.6, .85), 1.0, k, 'gold')
    for z, w, r in ((4.1, 1.7, .32), (6.6, 1.2, .28), (9.1, .75, .22)): t.dreh([(r, -.05), (r * 1.25, -.02), (r * 1.25, .06)], 'gold', 12, N @ T3(0, -w, z + r) @ RX); t.dreh([(r, -.02), (.001, -.02)], 'glas', 12, N @ T3(0, -w, z + r) @ RX)
[(flamme(t, cos(a) * 4.1, sin(a) * 4.1, 1.25, .8), t.dreh([(.1, .4), (.1, 1.0), (.36, 1.25), (.3, 1.25), (.001, 1.15)], 'eisen', 8, T3(cos(a) * 4.1, sin(a) * 4.1, 0))) for a in [pi / 4 + k * pi / 2 for k in range(4)]]; t.fertig(.7, 2)
# ---------- Eisaltar (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); t.dreh([(1.95, -.3), (1.85, .2), (1.7, .28), (.001, .3)], 'stein', 9, None, False); schnee(t, 0, 0, .2, 1.7, 1.7, .2, 14); [runenstein(t, 0, -1.35, .1, .75, 1.35, RZ(k * 2 * pi / 3), k, 2) for k in range(3)]; [eis(t, cos(a) * .55, sin(a) * .55, .2, .26, 2.3 + .35 * (k % 2), .42, a, 'eis' if k % 2 else 'eis2') for k, a in enumerate([k * pi / 4 for k in range(8)])]; t.dreh([(.3, .3), (.45, 1.6), (.5, 2.0), (.001, 2.2)], 'eis', 7, None, False)
for k in range(3): a = k * 2 * pi / 3 + pi / 6; x, y = cos(a) * 1.5, sin(a) * 1.5; t.dreh([(.08, .2), (.08, .85), (.3, 1.05), (.25, 1.05), (.001, .98)], 'eisen', 7, T3(x, y, 0)); flamme(t, x, y, 1.02, .6)
t.fertig(.75, 1)

# ---------- Schwebeinsel (Radius 1): Eisberg mit Hütte, Tannen und Zapfen ----------
t = Teil('insel'); n = 11; v = []; PR = [(.92, .12), (1.03, .02), (.98, -.1), (.78, -.3), (.6, -.45), (.42, -.8), (.03, -1.35)]
for j, (r, z) in enumerate(PR): v += [(r * (1 + .1 * sin(k * 2.3 + j * 1.3)) * cos(2 * pi * k / n), r * (1 + .1 * sin(k * 2.3 + j * 1.3)) * sin(2 * pi * k / n), z + .05 * sin(k * 3.7 + j) * (j > 1)) for k in range(n)]
for j in range(len(PR) - 1): t.add(v[j * n:(j + 2) * n], [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], 'schnee' if j < 2 else 'inseleis', False, None, 1.05 - .04 * j)
t.add(v[:n] + [(0, 0, .22)], [(k, (k + 1) % n, n) for k in range(n)], 'schnee', True); t.kasten(.2, .15, .1, .42, .5, .32, 'holz', .01); dach(t, .2, .15, .42, .42, .5, .24, .07, None, 'schindel', .04); [t.kasten(.2 + sx * .1, -.105, .24, .09, .01, .1, 'glas', .003) for sx in (-1, 1)]; t.kasten(.33, .3, .5, .08, .08, .26, 'stein', .01)
for x, y, h in ((-.45, .3, .8), (-.25, .6, .6), (-.6, -.1, .55), (.62, -.35, .6), (.7, .35, .7)): tanne(t, x, y, .1, h)
for k in range(9): a = k * .7; t.dreh([(.07, 0), (.045, -.25), (.001, -.45 - .3 * (k % 3))], 'eis', 5, T3(cos(a) * .82, sin(a) * .82, -.12), False)
eis(t, -.1, -.6, .08, .1, .5, .2, 1); eis(t, -.25, -.65, .08, .08, .38, .3, 3, 'eis2'); t.fertig(1, 1)

# ---------- Horizont: Eisburg vor schroffen Gipfeln, darüber Nordlicht (Breite 360 m) ----------
t = Teil('landmark')
def gipfel(x, y, r, h, s):
    n = 9; q = [(1.0, -14), (.62, h * .3), (.36, h * .62), (.2, h * .8), (.0, h)]; v = [(x + r * a * (1 + .22 * sin(k * 2.7 + j * 1.9 + s)) * cos(2 * pi * k / n), y + r * a * .6 * (1 + .22 * sin(k * 2.7 + j * 1.9 + s)) * sin(2 * pi * k / n), z + h * .06 * sin(k * 3.1 + s + j) * (0 < j < 4)) for j, (a, z) in enumerate(q) for k in range(n)]
    for j in range(4): t.add(v[j * n:(j + 2) * n], [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], 'ferne' if j < 2 else 'fernschnee', False, None, .9 + .1 * (j % 2))
for x, y, r, h, s in ((-150, 40, 46, 88, 1), (-104, 46, 40, 118, 2), (-66, 50, 36, 86, 3), (150, 40, 48, 96, 4), (108, 46, 42, 128, 5), (70, 50, 34, 92, 6), (0, 60, 60, 74, 7)): gipfel(x, y, r, h, s)
def zinne_eis(x, y, r, h, c=1.0): t.dreh([(r * 1.25, -14), (r, h * .5), (r * .9, h * .78), (r * 1.2, h * .8), (r * 1.2, h * .85), (r * .85, h * .86)], 'ferneis', 7, T3(x, y, 0), False, 0, c); t.dreh([(r * 1.1, h * .86), (r * .35, h * 1.12), (.001, h * 1.42)], 'fernschnee', 7, T3(x, y, 0), False, 0, c); [t.kugel(x + r * .6 * sin(k * 2.2), y - r * .95, h * (.2 + .13 * k), .9, .4, 1.8, 'licht', 6, 4) for k in range(4)]
for x, y, r, h in ((0, 0, 9, 104), (-17, 3, 6.5, 76), (17, 3, 6.5, 76), (-32, 8, 6, 58), (32, 8, 6, 58), (-9, -9, 4.5, 50), (9, -9, 4.5, 50), (-48, 12, 5.5, 42), (48, 12, 5.5, 42)): zinne_eis(x, y, r, h)
t.kasten(0, 6, -12, 96, 12, 36, 'ferneis', .2, None, .85); [t.kasten(-46 + 6.6 * k, 2, 24, 3.6, 6, 5, 'ferneis', .1) for k in range(15)]; [eis(t, x, -8, -10, r, h, k, 0, 'ferneis', 5) for x, r, h, k in ((-58, 5, 40, -.25), (-70, 4, 28, -.3), (58, 5, 42, .25), (72, 4, 30, .3), (-26, 3, 26, -.12), (26, 3, 26, .12))]
for j, (z0, m) in enumerate(((128, 'fernnord'), (150, 'fernnord2'), (112, 'fernnord2'))):
    n = 40; v = []
    for i in range(n + 1): u = i / n; x = -175 + 350 * u; z = z0 + 13 * sin(6 * u + j * 2) + 5 * sin(15 * u + j); h = (22 + 9 * sin(9 * u + 3 * j)) * sin(pi * min(1, max(0, u))) ** .5; v += [(x, 70 + 8 * sin(5 * u + j), z), (x + 4, 72, z + h * .35), (x + 8, 74, z + h)]
    t.add(v, [(3 * i, 3 * i + 3, 3 * i + 4, 3 * i + 1) for i in range(n)], m, True); t.add(v, [(3 * i + 1, 3 * i + 4, 3 * i + 5, 3 * i + 2) for i in range(n)], m + 'b', True)
t.fertig(1, 1)
schreiben(ziel('frosthain'))
