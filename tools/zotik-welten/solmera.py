"""Bausatz für Solmera (das goldene Reich unter der Sonne): warmer Sandstein, türkise und blaue Kacheln, Gold, Seide, Palmen und Fuchsstatuen der Alten.
   python3 tools/zotik-welten/solmera.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle solmera."""
from bausatz import *
klein_ab(.31); rr = random.Random(41); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z')
def sonne(t, M, r, n=16, m='gold', kern='kachel', d=.06, nur=False):
    """Sonnenscheibe mit Strahlen in der xz-Ebene, beide Seiten"""
    t.dreh([(.001, -d * 1.6), (r * .3, -d * 1.3), (r * .34, -d)], kern, 20, M @ RX); nur or t.dreh([(.001, d * 1.6), (r * .3, d * 1.3), (r * .34, d)], kern, 20, M @ RX)
    t.dreh([(r * .34, -d * 1.5), (r * .6, -d), (r * .64, 0)] + ([] if nur else [(r * .6, d), (r * .34, d * 1.5)]), m, 16 if nur else 24, M @ RX)
    for i in range(n):
        l = r * (1 if i % 2 == 0 else .82); w = r * (.1 if i % 2 == 0 else .07); N = M @ Matrix.Rotation(2 * pi * i / n, 4, 'Y'); t.add([(-w, 0, r * .6), (0, -d * .8, r * .62), (w, 0, r * .6), (0, d * .8, r * .62), (0, 0, l)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m, False, N)
def kachelring(t, r, z, h, n, a='kachel', b='lapis', M=None):
    """Kacheln rund um einen Sockel, abwechselnd zwei Farben, mit Rautenstern"""
    for i in range(n):
        N = (M or Matrix()) @ RZ(2 * pi * i / n); w = 2 * r * sin(pi / n) * .92; t.kasten(r, 0, z, .05, w, h, a if i % 2 else b, .01, N)
        t.add([(r + .035, 0, z + h * .15), (r + .035, w * .32, z + h / 2), (r + .035, 0, z + h * .85), (r + .035, -w * .32, z + h / 2)], [(0, 1, 2, 3)], 'gold', False, N)
def kachelband(t, x0, x1, y, z, h, n, M=None):
    w = (x1 - x0) / n
    for i in range(n): x = x0 + w * (i + .5); t.kasten(x, y, z, w * .94, .05, h, 'kachel' if i % 2 else 'lapis', .01, M); t.add([(x, y - .035, z + h * .15), (x + w * .3, y - .035, z + h / 2), (x, y - .035, z + h * .85), (x - w * .3, y - .035, z + h / 2)], [(0, 1, 2, 3)], 'gold', False, M)
def kuppel(t, r, z, M=None, m='kachel', n=16, spitz=True):
    t.dreh([(r * .92, z), (r * 1.05, z + r * .2), (r * 1.08, z + r * .5), (r * .95, z + r * .9), (r * .6, z + r * 1.3), (r * .22, z + r * 1.62), (.001, z + r * 1.85)], m, n, M)
    if spitz: t.dreh([(r * .1, z + r * 1.7), (r * .05, z + r * 1.95), (r * .11, z + r * 2.05), (r * .03, z + r * 2.2), (.001, z + r * 2.5)], 'gold', 8, M)
def ampel(t, x, y, z, r):
    """Filigranlampe: glühender Kern in goldenen Rippen"""
    M = T3(x, y, z); P = [(.02, 1.5), (.3, 1.15), (.85, .6), (1.0, .1), (.8, -.45), (.35, -.9), (.05, -1.15)]; t.dreh([(a * r * .86, b * r * .92) for a, b in P[1:-1]], 'glas', 10, M)
    for k in range(8): N = M @ RZ(k * pi / 4); t.rohr([tuple(N @ Vector((a * r, 0, b * r))) for a, b in P], r * .06, 'gold', 4)
    for zz, q in ((.6, .87), (.1, 1.02), (-.45, .82)): t.dreh([(q * r, (zz - .06) * r), (q * r * 1.05, zz * r), (q * r, (zz + .06) * r)], 'gold', 12, M)
    t.kugel(x, y, z - r * 1.25, r * .1, r * .1, r * .16, 'gold', 6, 5)
def palme(t, x, y, z, h, s=1.0, a0=0.0, neig=.15):
    P = [(x + h * neig * (i / 8) ** 2, y, z + h * i / 8) for i in range(9)]; t.rohr(P, [.17 * s * (1.25 - .5 * i / 8) for i in range(9)], 'rinde', 8); K = Vector(P[-1])
    for i in range(1, 8): t.dreh([(.17 * s * (1.32 - .5 * i / 8), -.04), (.17 * s * (1.42 - .5 * i / 8), .05), (.15 * s, .07)], 'rinde', 8, T3(*P[i]))
    for k in range(11):
        a = a0 + k * 2 * pi / 11; l = s * (1.5 + .3 * (k % 3)); heb = .55 if k % 2 else .2; v = []; n = 6
        for i in range(n + 1): u = i / n; q = K + Vector((cos(a) * l * u, sin(a) * l * u, heb * l * u - .95 * l * u * u)); w = s * .3 * sin(pi * min(1, u * .9 + .12)) ** .8; sd = Vector((-sin(a), cos(a), 0)); v += [tuple(q + sd * w - Vector((0, 0, w * .55))), tuple(q), tuple(q - sd * w - Vector((0, 0, w * .55)))]
        t.add(v, [f for i in range(n) for f in ((3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4))], 'laub', True, None, .85 + .15 * (k % 2))
    for k in range(5): b = k * 1.3; t.kugel(K.x + cos(b) * .17 * s, K.y + sin(b) * .17 * s, K.z - .14 * s, .09 * s, .09 * s, .11 * s, 'dattel', 6, 5)
def krug(t, x, y, z, s, m='terra', band='kachel'):
    M = T3(x, y, z) @ Matrix.Scale(s, 4); t.dreh([(.2, 0), (.22, .03), (.36, .3), (.4, .52), (.34, .74), (.16, .88), (.14, .96), (.2, 1.02), (.17, 1.03), (.12, .97), (.001, .9)], m, 16, M); t.dreh([(.385, .4), (.41, .42), (.415, .58), (.385, .61)], band, 16, M); t.dreh([(.412, .47), (.425, .5), (.412, .53)], 'gold', 16, M)
    for sx in (-1, 1): t.rohr([tuple(M @ Vector(q)) for q in bogen((sx * .15, 0, .93), (sx * .4, 0, 1.0), (sx * .42, 0, .8), (sx * .33, 0, .72), 6)], .03 * s, m, 5)
def obelisk(t, x, y, z, w, h, M=None, gold=True):
    N = (M or Matrix()) @ T3(x, y, z); t.dreh([(w * .72, 0), (w * .54, h - w * .8)], 'sand', 4, N, False, pi / 4); t.dreh([(w * .56, h - w * .8), (.001, h)], 'gold' if gold else 'sand', 4, N, False, pi / 4)
def zinne(t, x, y, z, s, M=None, m='sand'): [t.kasten(x, y, z + k * s * .3, s * (1 - .32 * k), s * .5, s * .3, m, .01, M) for k in range(3)]
def fuchs(t, M, s=1.0):
    """Sitzende Fuchsstatue der Alten, blickt nach -y, 5,6 hoch"""
    M = M @ Matrix.Scale(s, 4); K = lambda x, y, z, a, b, c, m='sand', n=12, k=8: t.add(*kug(x, y, z, a, b, c, n if s > .6 else 7, k if s > .6 else 5), m, True, M)
    K(0, .45, 1.15, 1.05, 1.25, 1.25); K(0, -.1, 2.3, .82, .78, 1.35); K(0, -.25, 4.1, .72, .68, .62); K(0, -.95, 3.92, .3, .55, .26); K(0, -1.47, 3.98, .1, .09, .08, 'lapis', 8, 6)
    for sx in (-1, 1):
        K(sx * .95, -.1, .7, .5, .95, .75); K(sx * .85, -.95, .2, .32, .5, .22); t.rohr([tuple(M @ Vector(q)) for q in ((sx * .45, -.55, 2.5), (sx * .45, -.95, 1.3), (sx * .43, -1.0, .3))], [.34 * s, .27 * s, .26 * s], 'sand', 9); K(sx * .43, -1.2, .17, .28, .42, .18)
        t.add([(sx * .15, -.35, 4.5), (sx * .72, -.2, 4.35), (sx * .45, .08, 4.4), (sx * .62, -.15, 5.65)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], 'sand', False, M); t.add([(sx * .26, -.38, 4.62), (sx * .64, -.28, 4.52), (sx * .58, -.24, 5.35)], [(0, 1, 2)], 'lapis', False, M); K(sx * .33, -.85, 4.2, .13, .06, .07, 'kachel', 8, 6)
    t.dreh([(.62, 3.3), (.9, 3.05), (1.0, 2.85), (.8, 2.95)], 'gold', 18, M @ T3(0, -.12, 0)); t.dreh([(.93, 3.02), (1.02, 2.9), (.98, 2.86)], 'kachel', 18, M @ T3(0, -.12, 0)); s > .6 and sonne(t, M @ T3(0, -1.08, 2.75), .3, 12)
    P = bogen((.7, 1.2, .6), (1.9, 1.5, .4), (1.9, -.3, .3), (1.35, -1.1, .35), 10); t.rohr([tuple(M @ Vector(q)) for q in P], [s * (.2 + .26 * sin(pi * i / 10)) for i in range(11)], 'sand', 8)
def kug(x, y, z, a, b, c, n, k):
    v = [(x + a * sin(pi * i / k) * cos(2 * pi * j / n), y + b * sin(pi * i / k) * sin(2 * pi * j / n), z + c * cos(pi * i / k)) for i in range(k + 1) for j in range(n)]; return v, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(k) for j in range(n)]
def saeule(t, x, y, z, h, r, kapitell=True, M=None):
    N = (M or Matrix()) @ T3(x, y, z); t.dreh([(r * 1.45, 0), (r * 1.45, r * .4), (r * 1.1, r * .55), (r, r * .8), (r * 1.06, h * .4), (r * .9, h - r * 1.6)], 'sand', 14, N)
    for q in (.22, .8): t.dreh([(r * 1.06, h * q), (r * 1.12, h * q + .05), (r * 1.12, h * q + .25), (r * 1.04, h * q + .3)], 'kachel', 14, N)
    if kapitell: t.dreh([(r * .9, h - r * 1.7), (r * 1.0, h - r * 1.5), (r * 1.15, h - r * .8), (r * 1.65, h - r * .2), (r * 1.6, h - r * .1), (r * .9, h - r * .1)], 'sand', 14, N); t.dreh([(r * .95, h - r * 1.75), (r * 1.02, h - r * 1.68), (r * .95, h - r * 1.6)], 'gold', 14, N)

# ---------- Oasenbecken: Achteckbecken mit Kachelband, Stufensockel, Sonnenscheibe, Schilf ----------
t = Teil('brunnen')
t.dreh([(3.2, -.2), (3.2, .1), (3.0, .13)], 'sand', 8, None, False, pi / 8); t.dreh([(2.8, .1), (2.8, .7), (2.95, .74), (2.95, .86), (2.45, .88), (2.42, .8), (2.42, .4)], 'sand', 8, None, False, pi / 8); t.dreh([(2.45, .72), (.001, .72)], 'wasser', 8, None, False, pi / 8)
for k in range(8): N = RZ(k * pi / 4 - pi / 2); kachelband(t, -1.0, 1.0, -2.62, .28, .32, 6, N); t.dreh([(.17, .85), (.13, .95), (.2, 1.08), (.22, 1.2), (.17, 1.22), (.001, 1.12)], 'gold', 10, RZ(k * pi / 4 + pi / 8) @ T3(2.72, 0, 0)); t.dreh([(.15, 1.18), (.1, 1.36), (.001, 1.52)], 'glut', 7, RZ(k * pi / 4 + pi / 8) @ T3(2.72, 0, 0))
for w, z, h in ((1.9, .3, .65), (1.45, .95, .4), (1.05, 1.35, .35)): t.kasten(0, 0, z, w, w, h, 'sand', .05)
for k in range(4):
    N = RZ(k * pi / 2); kachelband(t, -.62, .62, -.74, 1.02, .24, 5, N); p = lambda *q: tuple(N @ Vector(q)); t.kugel(*p(0, -.95, .92), .17, .17, .17, 'gold', 10, 7); t.rohr([p(0, -1.05 - .6 * u, .95 + .28 * u - .55 * u * u) for u in [i / 6 for i in range(7)]], [.05 + .005 * i for i in range(7)], 'strahl', 6)
t.dreh([(.42, 1.7), (.3, 1.85), (.24, 2.3), (.34, 2.45), (.2, 2.55)], 'sand', 12); t.dreh([(.32, 2.0), (.29, 2.1)], 'kachel', 12); sonne(t, T3(0, 0, 3.5), 1.05, 24, d=.09)
for k in range(14): a = k * 2.4; r = 1.55 + .5 * (k * 7 % 5) / 5; x, y = cos(a) * r, sin(a) * r; h = .5 + .12 * (k % 4); t.rohr([(x, y, .6), (x + .05 * cos(a), y + .05 * sin(a), .72 + h)], .018, 'laub', 4); t.kugel(x + .05 * cos(a), y + .05 * sin(a), .72 + h, .04, .04, .12, 'dattel', 6, 4)
t.fertig(.75, .9)

# ---------- Filigranlaterne am Goldbogen (Lampe bei x .66, z 2) ----------
t = Teil('laterne'); t.kasten(0, 0, -.05, .46, .46, .3, 'sand', .04); kachelring(t, .2, .27, .22, 8); t.dreh([(.17, .25), (.17, .5), (.22, .54), (.22, .6), (.08, .68), (.06, .9), (.09, .94), (.055, 1.0), (.045, 2.3)], 'gold', 10)
t.rohr(bogen((0, 0, 2.28), (.0, 0, 2.95), (.62, 0, 3.0), (.66, 0, 2.45), 12), .035, 'gold', 7); t.rohr([(.66, 0, 2.46), (.66, 0, 2.3)], .014, 'gold', 4); t.rohr([(.02 + .16 * (1 - k / 16) * cos(k * .55 + 2.4) + .2, 0, 2.35 + .16 * (1 - k / 16) * sin(k * .55 + 2.4)) for k in range(16)], .018, 'gold', 4)
ampel(t, .66, 0, 2.0, .24); t.fertig(.8, 1)

# ---------- Sonnentor: Hufeisenbogen aus zweifarbigen Steinen, Kachelrahmen, Türmchen ----------
t = Teil('tor'); t.dreh([(3.6, -.1), (3.6, .12), (3.4, .16), (.001, .2)], 'sand', 8, None, False, pi / 8); t.dreh([(2.2, .2), (2.2, .24), (1.9, .25), (1.9, .21)], 'kachel', 32, None, False)
steinbogen(t, 2.06, 2.62, .62, 2.95, 'sand', 26, 0, 2 * pi, wechsel='kachel'); t.dreh([(2.04, -.36), (2.12, -.4), (2.12, -.3)], 'gold', 40, T3(0, 0, 2.95) @ RX); t.dreh([(2.12, .3), (2.12, .4), (2.04, .36)], 'gold', 40, T3(0, 0, 2.95) @ RX)
for sx in (-1, 1):
    x = sx * 3.0; t.kasten(x, 0, .1, .85, .95, .5, 'sand', .05); t.kasten(x, 0, .6, .68, .78, 4.7, 'sand', .03); [zinne(t, sx * (2.45 - .52 * k), 0, 6.42, .42) for k in range(3)]
    for sy in (-1, 1): N = Matrix() if sy < 0 else RZ(pi); [kachelband(t, sx * sy * -1 * 3.0 - .28, sx * sy * -1 * 3.0 + .28, -.41, z, .28, 2, N) for z in (.95, 1.5, 4.2, 4.75)]; flaeche(t, [(sx * 2.68, 4.9), (sx * 2.68, 5.6), (sx * .9, 5.6), (sx * 1.7, 5.15)], .06, 'sand', T3(0, sy * .22, 0))
    t.kasten(x, 0, 5.3, .9, 1.0, .18, 'gold', .03); t.dreh([(.42, 5.48), (.38, 5.6), (.36, 6.3), (.46, 6.38)], 'sand', 10, T3(x, 0, 0)); kuppel(t, .42, 6.38, T3(x, 0, 0)); [t.add([(cos(a) * .385, sin(a) * .385, 5.7), (cos(a + .3) * .385, sin(a + .3) * .385, 5.7), (cos(a + .3) * .385, sin(a + .3) * .385, 6.05), (cos(a + .15) * .39, sin(a + .15) * .39, 6.2), (cos(a) * .385, sin(a) * .385, 6.05)], [(0, 1, 2, 3, 4)], 'glas', False, T3(x, 0, 0)) for a in [k * pi / 3 for k in range(6)]]
    ampel(t, sx * 3.0, -.75, 3.3, .2); t.rohr([(sx * 3.0, -.4, 3.75), (sx * 3.0, -.75, 3.8), (sx * 3.0, -.75, 3.55)], .02, 'gold', 4)
t.kasten(0, 0, 5.6, 5.4, .7, .3, 'sand', .04); [kachelband(t, -2.6, 2.6, -.36, 5.92, .36, 14, N) for N in (Matrix(), RZ(pi))]; t.kasten(0, 0, 5.9, 5.3, .66, .4, 'sand', .02); t.kasten(0, 0, 6.3, 5.5, .8, .12, 'gold', .02); sonne(t, T3(0, 0, 7.0), .8, 20, d=.1); t.fertig(.7, 1.2)

# ---------- Seidenzelt des Händlers: Baldachin mit Zacken, Teppiche, Gewürze, Melonen ----------
t = Teil('stand'); N = 20
def rand(a, r): q = max(abs(cos(a)), abs(sin(a))); return cos(a) / q ** .7 * r * 1.75, sin(a) / q ** .7 * r * 1.15
for i in range(N):
    m = 'stoff' if i % 2 else 'stoff2'; A = [2 * pi * i / N, 2 * pi * (i + .5) / N, 2 * pi * (i + 1) / N]; v = []
    for r, z in ((.04, 3.45), (.25, 2.98), (.6, 2.55), (1.0, 2.28)): v += [(*rand(a, r), z) for a in A]
    v += [(*rand(A[0], 1.02), 2.12), (*rand(A[1], 1.04), 1.92), (*rand(A[2], 1.02), 2.12)]; t.add(v, [f for j in range(4) for f in ((3 * j, 3 * j + 1, 3 * j + 4, 3 * j + 3), (3 * j + 1, 3 * j + 2, 3 * j + 5, 3 * j + 4))], m, True); t.kugel(*rand(A[1], 1.04), 1.89, .035, .035, .05, 'gold', 6, 4)
t.dreh([(.1, 3.4), (.05, 3.55), (.1, 3.65), (.001, 3.95)], 'gold', 8)
for sx in (-1, 1):
    for sy in (-1, 1): t.rohr([(sx * 1.5, sy * .95, 0), (sx * 1.45, sy * .93, 2.35)], .05, 'gold', 7); t.dreh([(.12, 0), (.12, .1), (.05, .16)], 'gold', 8, T3(sx * 1.5, sy * .95, 0))
t.kasten(0, 0, 0, 2.7, 1.05, .75, 'holz', .03); t.add([(-1.38, -.56, .1), (1.38, -.56, .1), (1.38, -.55, .8), (1.38, .5, .8), (-1.38, .5, .8), (-1.38, -.55, .8)], [(0, 1, 2, 5), (5, 2, 3, 4)], 'teppich'); [t.kasten(0, -.575, z, 2.7, .02, h, m, .005) for z, h, m in ((.16, .05, 'gold'), (.26, .12, 'kachel'), (.62, .05, 'gold'))]; [t.add([(x, -.59, .4), (x + .1, -.59, .5), (x, -.59, .6), (x - .1, -.59, .5)], [(0, 1, 2, 3)], 'gold') for x in [-1.2 + k * .3 for k in range(9)]]
for k, m in enumerate(('gewuerz1', 'gewuerz2', 'gewuerz3')): x = -1.05 + k * .46; t.dreh([(.2, .8), (.2, .92), (.17, .92)], 'holz', 12, T3(x, -.22, 0)); t.dreh([(.18, .9), (.08, 1.08), (.001, 1.16)], m, 12, T3(x, -.22, 0))
for x, y, z in ((.5, -.25, .94), (.82, -.22, .94), (1.1, -.28, .94), (.66, -.02, .95), (.97, 0, .95), (.72, -.2, 1.17)): t.kugel(x, y, z, .16, .16, .145, 'melone', 10, 7)
for k in range(3): t.rohr([(-1.75 + .23 * k, .3, .02), (-1.75 + .23 * k, .42, 1.15 - .1 * k)], .1, ('teppich', 'kachel', 'stoff3')[k], 9); krug(t, -.9 + k * .4, .28, .8, .38 + .06 * k, 'gold' if k == 1 else 'terra')
for sx in (-1, 1): ampel(t, sx * 1.0, -.95, 1.75, .13); t.rohr([(sx * 1.0, -.95, 1.95), (sx * 1.0, -.95, 2.25)], .01, 'gold', 4)
krug(t, 1.95, .1, 0, .75); krug(t, 1.75, -.55, 0, .5, 'terra', 'lapis'); t.fertig(.75, 1)

# ---------- Amphoren mit Aloe ----------
t = Teil('kuebel'); krug(t, -.28, .12, 0, .85); krug(t, .32, .2, 0, .62, 'terra', 'lapis'); t.dreh([(.24, 0), (.32, .26), (.36, .3), (.3, .3), (.001, .26)], 'kachel', 14, T3(.18, -.34, 0))
for k in range(12): a = k * 2.4; l = .32 + .1 * (k % 3); t.rohr(bogen((.18, -.34, .24), (.18 + cos(a) * .08, -.34 + sin(a) * .08, .3 + l), (.18 + cos(a) * l * .7, -.34 + sin(a) * l * .7, .3 + l), (.18 + cos(a) * l, -.34 + sin(a) * l, .22 + l), 6), [.045, .045, .042, .036, .028, .018, .004], 'laub', 5)
t.fertig(.75, .6)
# ---------- Diwan mit Kissen ----------
t = Teil('bank'); t.kasten(0, 0, 0, 2.05, .8, .16, 'sand', .03); t.kasten(0, 0, .16, 1.9, .68, .2, 'holz', .03); kachelband(t, -.92, .92, -.35, .19, .14, 11); t.kugel(0, 0, .42, .98, .37, .12, 'stoff3', 16, 6); t.kasten(0, .4, .16, 2.0, .12, .5, 'holz', .03)
for sx in (-1, 1): t.rohr([(sx * .88, -.32, .56), (sx * .88, .32, .56)], [.12, .12], 'stoff', 10); [t.kugel(sx * .88, y, .56, .12, .05, .12, 'gold', 8, 6) for y in (-.33, .33)]; t.kugel(sx * .5, .24, .66, .24, .1, .2, 'kachel' if sx > 0 else 'stoff', 9, 6)
t.kugel(0, .25, .66, .25, .1, .2, 'stoff2', 9, 6); t.fertig(.8, .7)

# ---------- Seidenfahne: geschwungenes Segel an goldener Stange ----------
t = Teil('banner'); t.dreh([(.42, -.05), (.42, .22), (.3, .3)], 'sand', 8, None, False, pi / 8); kachelring(t, .33, .3, .2, 8); t.dreh([(.28, .28), (.28, .52), (.1, .6), (.06, .7), (.045, 4.4), (.09, 4.46), (.001, 4.6)], 'gold', 9); sonne(t, T3(0, 0, 4.85), .42, 16)
B = bogen((0, -.02, 4.2), (.5, -.05, 4.45), (1.0, -.05, 4.2), (1.2, -.05, 3.55), 10); t.rohr(B, .03, 'gold', 6); n = len(B)
for m, u0, u1, y in (('stoff', 0, 1, -.05), ('stoff3', .0, .13, -.075), ('gold', .13, .17, -.078)):
    v = []
    for i, p in enumerate(B): s = i / (n - 1); zu = 1.0 + 1.0 * abs(s - .45); [v.append((p[0] + .06 * sin(3 * w + 4 * s) , y + .09 * sin(5 * w + 3 * s), p[2] + (zu - p[2]) * w)) for w in ([(j / 8) for j in range(9)] if m == 'stoff' else [1 - u0 - (u1 - u0) * j / 2 for j in range(3)])]
    k = 9 if m == 'stoff' else 3; t.add(v, [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n - 1) for j in range(k - 1)], m, True)
sonne(t, T3(.55, -.1, 3.1), .4, 16, d=.03); t.fertig(.85, 1)
# ---------- Wegweiser: Stele mit Kachelpfeilen ----------
t = Teil('wegweiser'); t.kasten(0, 0, -.05, .6, .5, .25, 'sand', .04); obelisk(t, 0, 0, .2, .42, 2.6)
for z, sg, l in ((1.95, 1, 1.0), (1.45, -1, .85)): flaeche(t, [(-sg * .2, z - .17), (sg * l, z - .17), (sg * (l + .22), z), (sg * l, z + .17), (-sg * .2, z + .17)], .09, 'sand', T3(0, -.24, 0)); flaeche(t, [(-sg * .13, z - .11), (sg * l * .97, z - .11), (sg * (l + .1), z), (sg * l * .97, z + .11), (-sg * .13, z + .11)], .03, 'kachel', T3(0, -.29, 0)); sonne(t, T3(sg * .15, -.31, z), .1, 8, d=.01)
t.fertig(.8, 1)

# ---------- Tonkrug zum Zerschlagen, Sonnenplatte zum Springen (Radius 1,4) ----------
t = Teil('zerbrich'); krug(t, 0, 0, 0, .95); t.fertig(.75, .6)
t = Teil('sprung'); t.dreh([(1.55, -.05), (1.5, .14), (1.3, .2), (1.2, .14)], 'sand', 24, None, False); t.dreh([(1.2, .13), (.001, .13)], 'lapis', 24); [t.add([(cos(a - .13) * .62, sin(a - .13) * .62, .15), (cos(a) * 1.15, sin(a) * 1.15, .15), (cos(a + .13) * .62, sin(a + .13) * .62, .15), (cos(a) * .62, sin(a) * .62, .22)], [(0, 1, 3), (1, 2, 3)], 'gold') for a in [k * pi / 8 for k in range(16)]]
t.dreh([(.64, .13), (.62, .24), (.52, .26), (.5, .18)], 'gold', 24); t.dreh([(.5, .19), (.3, .24), (.001, .26)], 'glut', 18); t.fertig(.9, .4)

# ---------- Fuchswächter: Statue auf Sockel, umgestürzte Säulen (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); t.kasten(0, 0, -.5, 4.6, 4.8, 1.6, 'sand', .1); t.kasten(0, 0, 1.1, 4.1, 4.3, .5, 'sand', .06); [kachelband(t, -1.9, 1.9, -2.42, .45, .45, 9, RZ(k * pi) ) for k in (0, 1)]; fuchs(t, T3(0, .2, 1.6), 1.45)
for x, y, h, k in ((-2.9, -1.6, 4.2, 0), (2.9, -1.6, 7.2, 1)): saeule(t, x, y, -.4, h, .5, k); (t.dreh([(.5, h - 1.35), (.3, h - 1.1), (.001, h - 1.2)], 'sand', 7, T3(x, y, -.4), False) if not k else t.kasten(x, y, h - .45, 1.5, 1.5, .35, 'sand', .05))
t.fertig(.7, 2)

# ---------- Zerbrochene Obelisken als Siegel (x ±6,8, Höhe 10): Bruchstücke schweben über Lichtfugen ----------
t = Teil('siegel')
for sg in (-1, 1):
    x = sg * 6.8; t.kasten(x, 0, -.5, 3.4, 3.4, 1.1, 'sand', .08); t.kasten(x, 0, .6, 2.7, 2.7, .7, 'sand', .06); [kachelband(t, -1.2, 1.2, -1.38, .78, .36, 6, T3(x, 0, 0) @ RZ(k * pi / 2)) for k in range(4)]
    for z0, z1, dx, ro in ((1.3, 4.2, 0, 0), (4.75, 7.0, .12, .12), (7.5, 9.2, -.1, -.1)):
        w = lambda z: 1.0 - .045 * z; N = T3(x + sg * dx, 0, 0) @ RZ(ro); t.dreh([(w(z0) * 1.41, z0), (w(z1) * 1.41, z1)], 'sand', 4, N, False, pi / 4); [t.add([(-w(z) * s, -w(z) * s, z) for s in (1,)] + [(w(z) * s, -w(z) * s, z) for s in (1,)] + [(0, 0, z + dz)] + [(w(z), w(z), z), (-w(z), w(z), z)], [(0, 1, 2), (1, 3, 2), (3, 4, 2), (4, 0, 2)], 'sand', False, N) for z, dz in ((z0, -.12), (z1, .12))]
        for k in range(4): Q = N @ RZ(k * pi / 2); ym = -w((z0 + z1) / 2) - .05; t.kasten(0, ym, z0 + .3, w(z1) * 1.1, .06, .14, 'gold', .01, Q); t.kasten(0, ym + .03, z1 - .45, w(z1) * 1.1, .06, .14, 'gold', .01, Q); sonne(t, Q @ T3(0, ym, (z0 + z1) / 2), .5 if z0 < 7 else .35, 12, d=.03, nur=True)
    t.dreh([(.86, 9.55), (.001, 11.3)], 'gold', 4, T3(x, 0, 0), False, pi / 4); [t.kristall(x, 0, z, .45, .5, 'kristall', 6) for z in (4.22, 7.02, 9.15)]
    fuchs(t, T3(x - sg * 1.0, -2.3, 0), .42); fuchs(t, T3(x + sg * 1.0, -2.3, 0), .42)
sonne(t, T3(0, 0, 9.6), 1.6, 32, d=.14)   # geflügelte Sonne über dem Weg
for sg in (-1, 1):
    for j, (l, z) in enumerate(((4.6, 10.3), (4.0, 9.85), (3.2, 9.4), (2.3, 9.0))): P = bogen((sg * 1.1, 0, 9.6 + .2 - .12 * j), (sg * 2, 0, z + .5), (sg * l * .8, 0, z + .6), (sg * (l + .9), 0, z - .1), 10); v = []; [v.extend([(p[0], 0, p[2] + .02), (p[0], -.06, p[2] - .22 * sin(pi * min(1, .15 + i / 11))), (p[0] - sg * .1, 0, p[2] - .46 * sin(pi * min(1, .15 + i / 11)))]) for i, p in enumerate(P)]; t.add(v, [f for i in range(len(P) - 1) for f in ((3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4))], ('gold', 'kachel', 'gold', 'lapis')[j], True)
t.fertig(.7, 2.5)

# ---------- Sonnenobelisk mit sechs Spiegeln (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); [t.dreh([(r, z0), (r, z1), (r - .1, z1 + .04), (.001, z1 + .05)], 'sand', 6, None, False, pi / 6) for r, z0, z1 in ((4.8, -.4, .2), (4.0, .2, .7), (3.2, .7, 1.2))]; t.kasten(0, 0, 1.2, 3.0, 3.0, 1.3, 'sand', .08); [kachelband(t, -1.35, 1.35, -1.52, 1.6, .5, 6, RZ(k * pi / 2)) for k in range(4)]; t.kasten(0, 0, 2.5, 3.3, 3.3, .25, 'gold', .05); obelisk(t, 0, 0, 2.75, 2.1, 14.2)
for k in range(4): N = RZ(k * pi / 2); [sonne(t, N @ T3(0, -1.03 + .042 * (z - 4) - .32 * 0 - .3, z), r, 16, d=.04) for z, r in ((5.0, .75), (11.6, .45))]; [t.kasten(0, -1.32 + .045 * (z - 3.5), z, 1.5 - .08 * (z - 3.5), .08, .16, 'gold' if j % 2 else 'kachel', .01, N) for j, z in enumerate((3.4, 3.7, 6.3, 6.6, 10.4, 10.7))]
for k in range(6):   # Spiegel auf Goldarmen
    a = k * pi / 3; N = RZ(a); M = N @ T3(0, -3.4, 8.4 + .5 * (k % 2)) @ Matrix.Rotation(.45, 4, 'X'); t.rohr([tuple(N @ Vector(q)) for q in bogen((0, -.6, 7.2), (0, -1.6, 6.6), (0, -3.0, 6.8), (0, -3.3, 7.6 + .5 * (k % 2)), 9)], .1, 'gold', 6); t.dreh([(.95, -.1), (1.08, 0), (.95, .1)], 'gold', 22, M @ RX); t.dreh([(.96, -.03), (.001, -.08)], 'spiegel', 22, M @ RX); t.dreh([(.96, .03), (.5, .16), (.001, .2)], 'gold', 22, M @ RX)
    x, y = cos(a + pi / 6) * 4.1, sin(a + pi / 6) * 4.1; t.dreh([(.32, .2), (.28, .9), (.42, 1.1), (.45, 1.25), (.36, 1.25), (.001, 1.15)], 'gold', 10, T3(x, y, 0)); t.dreh([(.32, 1.2), (.24, 1.5), (.1, 1.8), (.001, 2.05)], 'glut', 8, T3(x, y, 0))
t.fertig(.7, 2)
# ---------- Sonnenaltar (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); [t.kasten(0, 0, z, w, w, h, 'sand', .05) for w, z, h in ((3.6, -.3, .52), (2.7, .22, .45), (1.8, .67, .45))]; [kachelband(t, -.8, .8, -.92, .76, .26, 6, RZ(k * pi / 2)) for k in range(4)]; [t.kasten(0, -1.55 + .25 * j, .22 + .15 * j, .9, .28, .15, 'sand', .02) for j in range(3)]
t.dreh([(.5, 1.12), (.34, 1.3), (.24, 1.8), (.3, 2.0), (.75, 2.35), (.82, 2.5), (.7, 2.5), (.3, 2.25), (.001, 2.2)], 'gold', 18); t.dreh([(.33, 1.36), (.3, 1.5)], 'kachel', 18)
for k in range(4): N = RZ(k * pi / 2 + pi / 4); t.rohr([tuple(N @ Vector(q)) for q in bogen((0, -.7, 2.45), (0, -1.5, 2.7), (0, -1.3, 3.6), (0, -.75, 4.1), 10)], [.09 - .006 * i for i in range(11)], 'gold', 6); t.dreh([(.22, .22), (.18, .8), (.28, .95), (.3, 1.05), (.001, .95)], 'gold', 9, N @ T3(0, -1.75, 0)); t.dreh([(.2, 1.0), (.14, 1.25), (.001, 1.55)], 'glut', 7, N @ T3(0, -1.75, 0))
t.fertig(.75, 1)

# ---------- Schwebeinsel (Radius 1): Sandsteinscholle mit Palmen, Tempelchen und rieselndem Sand ----------
t = Teil('insel'); n = 16; v = []; PR = [(.96, .09), (1.02, .03), (1.0, -.1), (.9, -.13), (.93, -.28), (.74, -.34), (.76, -.5), (.5, -.6), (.48, -.78), (.26, -.9), (.05, -1.2)]
for j, (r, z) in enumerate(PR): v += [(r * (1 + .06 * sin(k * 2.1 + j * .4) + .04 * sin(k * 4.7)) * cos(2 * pi * k / n), r * (1 + .06 * sin(k * 2.1 + j * .4) + .04 * sin(k * 4.7)) * sin(2 * pi * k / n), z) for k in range(n)]
for j in range(len(PR) - 1): t.add(v[j * n:(j + 2) * n], [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], 'inselfels', False, None, 1.05 if j % 2 == 0 else .85)
t.add(v[:n] + [(0, 0, .16)], [(k, (k + 1) % n, n) for k in range(n)], 'inselsand', True, None, 1.1); [t.kasten(.25, .25, .1 + .06 * j, .7 - .14 * j, .6 - .14 * j, .07, 'inselsand', .005) for j in range(3)]
for x in (.08, .42): [t.dreh([(.04, .28), (.032, .55), (.05, .58)], 'inselsand', 8, T3(x, y, 0)) for y in (.1, .4)]
t.kasten(.25, .25, .58, .52, .46, .05, 'inselsand', .005); kuppel(t, .17, .63, T3(.25, .25, 0), n=12); t.dreh([(.3, .125), (.001, .13)], 'wasser', 14, T3(-.3, -.35, .01)); palme(t, -.45, .25, .08, .75, .32, 0, -.15); palme(t, .5, -.45, .08, .55, .26, 1, .2); palme(t, -.7, -.35, .06, .45, .22, 2, -.2)
for a, l in ((.6, .9), (2.7, .7), (4.4, 1.0)): x, y = cos(a) * .98, sin(a) * .98; t.rohr([(x, y, .06), (x * 1.04, y * 1.04, -.05), (x * 1.06, y * 1.06, -l)], [.05, .055, .02], 'sandfall', 6)
t.fertig(1, 1)

# ---------- Horizont: Stufenpyramide mit goldener Spitze, Fuchs-Sphinx, Kuppelstadt, Aquädukt (Breite 360 m) ----------
t = Teil('landmark')
for j in range(10): w = 186 - j * 17; t.kasten(0, 60, -14 + (0 if j == 0 else 14 + j * 13), w, w, 28 if j == 0 else 13.2, 'ferne', .3, None, 1 - .1 * (j % 2))
t.dreh([(16, 143), (.001, 172)], 'fern2', 4, T3(0, 60, 0), False, pi / 4); [t.kasten(0, -34 + 8.5 * j, 4 + 13 * j, 20 - j * .9, 9, 8, 'ferne', .2, None, 1.18) for j in range(10)]; t.kasten(0, 8, 98, 9, 2, 16, 'licht', .2)
for x, h, w in ((-60, 84, 6), (60, 84, 6), (-78, 64, 5), (78, 64, 5)): t.dreh([(w * .72, -12), (w * .5, h)], 'ferne', 4, T3(x, -28, 0), False, pi / 4, 1.1); t.dreh([(w * .52, h), (.001, h + w * .9)], 'fern2', 4, T3(x, -28, 0), False, pi / 4)
def fern_fuchs(x, y, s):
    M = T3(x, y, -6) @ RZ(.5 if x < 0 else -.5) @ Matrix.Scale(s, 4)
    for q in ((0, 1.6, 1.0, 1.2, 2.6, 1.1), (0, -.6, 1.9, .85, .9, 1.7), (0, -1.0, 3.9, .75, .75, .65), (0, -1.75, 3.7, .32, .6, .28), (-.6, -2.2, .35, .35, 1.6, .35), (.6, -2.2, .35, .35, 1.6, .35)): t.add(*kug(*q, 12, 8), 'ferne', True, M, 1.05)
    for sx in (-1, 1): t.add([(sx * .15, -1.1, 4.4), (sx * .75, -1.0, 4.2), (sx * .45, -.6, 4.3), (sx * .65, -1.0, 5.6)], [(0, 1, 3), (1, 2, 3), (2, 0, 3)], 'ferne', False, M); t.add(*kug(sx * .32, -1.62, 4.05, .11, .08, .07, 8, 5), 'licht', True, M)
    t.dreh([(.7, 2.95), (1.0, 2.6), (1.05, 2.4), (.8, 2.5)], 'fern2', 16, M @ T3(0, -.7, 0))
fern_fuchs(-112, -10, 13); fern_fuchs(112, -10, 13)
for i in range(26):   # Kuppelstadt
    x = (128 + (i % 13) * 5.2) * (-1 if i < 13 else 1); y = rr.uniform(4, 24); w = rr.uniform(8, 13); h = rr.uniform(18, 46); t.kasten(x, y, -12, w, w, h + 12, 'ferne', .2, None, .82 + .18 * rr.random())
    if i % 3 == 0: kuppel(t, w * .42, h, T3(x, y, 0), 'fern2' if i % 2 else 'fern3', 12, False)
    elif i % 3 == 1: t.dreh([(1.7, h), (1.4, h + 24), (2.2, h + 25), (2.2, h + 27), (1.2, h + 27), (1.2, h + 31)], 'ferne', 9, T3(x, y, 0)); kuppel(t, 1.5, h + 31, T3(x, y, 0), 'fern2', 9, False)
    for k in range(4): t.kasten(x - w / 2 + 1.5 + rr.randrange(3) * w * .3, y - w / 2 - .2, 3 + rr.randrange(max(1, int(h / 6))) * 5, 1.0, .3, 2.0, 'licht', .02)
for sg in (-1, 1): [(t.kasten(sg * (62 + k * 11), 20, -12, 3, 4, 32, 'ferne', .1, None, .9), steinbogen(t, 4.0, 5.4, 3.6, 17, 'ferne', 7, M=T3(sg * (62 + k * 11) + 5.5, 20, 0), fuge=0)) for k in range(5)]; t.kasten(sg * 88, 20, 22, 62, 5, 3, 'ferne', .1)
t.fertig(1, 1)
schreiben(ziel('solmera'))
