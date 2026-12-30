"""Bausatz für Valdoria (die Stadt, die niemals schläft): Backstein, Messing, Gaslicht, Uhren, Dampf und Kanäle.
   python3 tools/zotik-welten/valdoria.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle valdoria."""
from bausatz import *
klein_ab(.31); rr = random.Random(23); RX = Matrix.Rotation(pi / 2, 4, 'X')
def uhr(t, M, r, z=0):
    """Zifferblatt, zeigt nach -y"""
    t.dreh([(r * 1.14, -.08), (r * 1.18, 0), (r * 1.14, .09), (r * 1.0, .1), (r * 1.0, .04)], 'messing', 24, M @ RX); t.dreh([(r, .04), (.001, .045)], 'blatt', 24, M @ RX)
    for i in range(12): a = i * pi / 6; t.kasten(0, 0, r * .78, r * (.09 if i % 3 == 0 else .045), .03, r * .16, 'eisen', .004, M @ Matrix.Translation((0, -.07, 0)) @ Matrix.Rotation(a, 4, 'Y'))
    for a, l, w in ((.9, .7, .05), (-1.05, .48, .08)): t.kasten(0, 0, -r * .1, r * w, .03, r * l, 'eisen', .004, M @ Matrix.Translation((0, -.1, 0)) @ Matrix.Rotation(a, 4, 'Y'))
def rad(t, x, y, z, r, M=None):
    M = (M or Matrix()) @ Matrix.Translation((x, y, z)); t.rohr([tuple(M @ Vector((cos(a) * r, 0, sin(a) * r))) for a in [2 * pi * k / 18 for k in range(19)]], r * .1, 'rot', 6)
    for k in range(5): a = k * 2 * pi / 5; t.rohr([tuple(M @ Vector((0, 0, 0))), tuple(M @ Vector((cos(a) * r, 0, sin(a) * r)))], r * .06, 'rot', 5)
def rohrleitung(t, P, r, m='kupfer'):
    t.rohr(P, r, m, 10)
    for p, q in ((P[0], P[1]), (P[-1], P[-2])): d = (Vector(q) - Vector(p)).normalized(); c = Vector(p) + d * .06; t.rohr([tuple(c - d * .05), tuple(c + d * .05)], r * 1.45, 'messing', 10)
def gaslicht(t, x, y, z, s=1.0):
    M = Matrix.Translation((x, y, z)) @ Matrix.Scale(s, 4); t.dreh([(.02, .52), (.05, .46), (.2, .36), (.22, .32), (.17, .31)], 'eisen', 4, M, False, pi / 4); t.dreh([(.17, .31), (.12, -.02)], 'glas', 4, M, False, pi / 4); t.dreh([(.13, 0), (.13, -.04), (.04, -.1), (.001, -.12)], 'eisen', 4, M, False, pi / 4)
    for i in range(4): a = pi / 4 + i * pi / 2; t.rohr([tuple(M @ Vector((cos(a) * .17, sin(a) * .17, .32))), tuple(M @ Vector((cos(a) * .125, sin(a) * .125, -.02)))], .014 * s, 'eisen', 4)
def kiste(t, x, y, z, s, a=0.0, m='holz'):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'); t.kasten(0, 0, 0, s, s, s, m, .02, M, .8)
    for sx in (-1, 1):
        for sy in (-1, 1): t.kasten(sx * s * .46, sy * s * .46, 0, s * .13, s * .13, s * 1.01, m, .01, M, 1.1)
    for zz in (.02, .84): t.kasten(0, 0, zz * s, s * 1.05, s * 1.05, s * .13, m, .01, M, 1.05)
    for k in range(4): N = M @ Matrix.Rotation(k * pi / 2, 4, 'Z'); t.add([(-s * .42, -s * .515, s * .16), (-s * .3, -s * .515, s * .14), (s * .42, -s * .515, s * .82), (s * .3, -s * .515, s * .85)], [(0, 1, 2, 3)], m, False, N, 1.05)
def fass(t, x, y, z, r, h):
    t.dreh([(r * .82, 0), (r * .95, h * .22), (r, h * .5), (r * .95, h * .78), (r * .82, h), (r * .74, h), (r * .74, h * .95), (.001, h * .95)], 'holz', 14, Matrix.Translation((x, y, z)))
    for u, k in ((.1, .9), (.3, 1.0), (.7, 1.0), (.9, .9)): t.dreh([(r * k * 1.0, h * u - .03), (r * k * 1.035, h * u - .02), (r * k * 1.035, h * u + .02), (r * k, h * u + .03)], 'eisen', 14, Matrix.Translation((x, y, z)))

# ---------- Uhrenbrunnen: Backsteinbecken mit Sandsteinrand, Uhrensäule, Wasser aus Messinghähnen ----------
t = Teil('brunnen')
t.dreh([(3.2, -.2), (3.2, .12), (2.95, .15)], 'stein', 32, None, False); t.dreh([(2.75, .12), (2.75, .72)], 'ziegel', 32); t.dreh([(2.9, .7), (2.95, .76), (2.95, .88), (2.88, .92), (2.45, .92), (2.42, .85), (2.42, .4)], 'stein', 32); t.dreh([(2.43, .74), (.001, .74)], 'wasser', 32)
for i in range(8): a = i * pi / 4; M = Matrix.Rotation(a, 4, 'Z'); t.kasten(2.8, 0, .1, .3, .5, .95, 'stein', .04, M); t.kugel(cos(a) * 2.8, sin(a) * 2.8, 1.16, .13, .13, .13, 'messing', 10, 7)
t.kasten(0, 0, .4, 1.5, 1.5, .75, 'stein', .08); t.kasten(0, 0, 1.12, 1.15, 1.15, 1.2, 'ziegel', .03); t.kasten(0, 0, 2.28, 1.35, 1.35, .16, 'stein', .05); t.kasten(0, 0, 2.44, 1.0, 1.0, 1.05, 'ziegel', .03); t.kasten(0, 0, 3.46, 1.25, 1.25, .14, 'stein', .05)
t.dreh([(.86, 3.58), (.62, 3.85), (.22, 4.3), (.05, 4.75), (.001, 4.9)], 'patina', 4, None, False, pi / 4); t.kugel(0, 0, 4.95, .09, .09, .09, 'messing', 8, 6)
for k in range(4):
    N = Matrix.Rotation(k * pi / 2, 4, 'Z'); uhr(t, N @ Matrix.Translation((0, -.52, 2.98)), .4); p = lambda *q: tuple(N @ Vector(q)); rohrleitung(t, [p(0, -.58, 1.6), p(0, -.8, 1.6), p(0, -.92, 1.56), p(0, -.95, 1.42)], .075, 'messing'); rad(t, 0, -.72, 1.85, .16, N)
    t.rohr([p(0, -.95 - .55 * u, 1.42 + .1 * u - .8 * u * u) for u in [i / 7 for i in range(8)]], [.05 + .004 * i for i in range(8)], 'strahl', 6)
    for sx in (-1, 1): t.kasten(sx * .53, -.53, 1.14, .16, .16, 1.12, 'stein', .02, N)
t.fertig(.7, .9)

# ---------- Gaslaterne mit Ausleger und Ventilrad (Lampe bei x .66, z 2) ----------
t = Teil('laterne')
t.kasten(0, 0, -.05, .42, .42, .32, 'stein', .04); t.dreh([(.15, .27), (.15, .4), (.09, .5), (.07, .6), (.06, 1.2), (.09, 1.24), (.09, 1.3), (.055, 1.35), (.05, 2.45), (.08, 2.5), (.08, 2.58), (.03, 2.66), (.001, 2.8)], 'eisen', 10)
t.rohr([(0, 0, 2.42), (.66, 0, 2.42), (.66, 0, 2.3)], .028, 'messing', 7); t.rohr(bogen((.04, 0, 1.9), (.3, 0, 1.95), (.42, 0, 2.15), (.4, 0, 2.4), 8), .018, 'eisen', 5); t.rohr([(.3 + .1 * cos(a), 0, 2.27 + .1 * sin(a)) for a in [2 * pi * k / 12 for k in range(13)]], .014, 'messing', 4)
gaslicht(t, .66, 0, 1.78, 1.05); rad(t, 0, -.13, 1.27, .12); rohrleitung(t, [(-.12, 0, .1), (-.12, 0, .8), (-.1, 0, 1.0), (-.02, 0, 1.1)], .03); t.fertig(.75, 1)

# ---------- Zahnradtor: Backsteinpfeiler, Ring aus Messing mit Zähnen, Manometer ----------
t = Teil('tor')
t.dreh([(3.5, -.1), (3.5, .14), (3.4, .18), (.001, .2)], 'stein', 32, None, False); t.dreh([(3.0, .2), (3.0, .34), (.001, .36)], 'eisen', 32, None, False)
for a in range(24): b = a * pi / 12; t.kugel(cos(b) * 2.85, sin(b) * 2.85, .36, .05, .05, .04, 'messing', 6, 4)
for sx in (-1, 1):
    x = sx * 2.6; t.kasten(x, 0, .18, 1.05, 1.15, .4, 'stein', .05); t.kasten(x, 0, .58, .85, .95, 1.7, 'ziegel', .02); t.kasten(x, 0, 2.28, 1.0, 1.1, .16, 'stein', .04); t.kasten(x + sx * .12, 0, 2.44, .62, .85, 1.9, 'ziegel', .02); t.kasten(x + sx * .12, 0, 4.34, .85, 1.05, .18, 'stein', .05); gaslicht(t, x + sx * .12, 0, 4.66, 1.2)
    for z in (.95, 1.55): t.kasten(x, 0, z, .89, .99, .1, 'stein', .02)
    for sy in (-1, 1): N = Matrix.Translation((x, sy * .49, 1.95)) @ (Matrix() if sy < 0 else Matrix.Rotation(pi, 4, 'Z')); uhr(t, N, .2); rohrleitung(t, [(x - sx * .25, sy * .56, .3), (x - sx * .25, sy * .56, 1.35), (x - sx * .1, sy * .56, 1.6), (x, sy * .56, 1.72)], .05)
R = 2.2; v = []; f = []; n = 48   # Messingring mit Nut
for i in range(n): a = 2 * pi * i / n; v += [(cos(a) * r, y, 2.95 + sin(a) * r) for r, y in ((2.08, -.28), (2.42, -.28), (2.46, -.2), (2.46, .2), (2.42, .28), (2.08, .28), (2.04, .16), (2.04, -.16))]
for i in range(n):
    for k in range(8): j = (i + 1) % n; q = (k + 1) % 8; f.append((i * 8 + k, i * 8 + q, j * 8 + q, j * 8 + k))
t.add(v, f, 'messing', True)
for i in range(20): a = 2 * pi * i / 20; t.kasten(0, 0, 2.43, .34, .42, .26, 'messing', .04, Matrix.Translation((0, 0, 2.95)) @ Matrix.Rotation(a, 4, 'Y'))
for sy in (-1, 1): t.rohr([(cos(2 * pi * k / 40) * 2.25, sy * .3, 2.95 + sin(2 * pi * k / 40) * 2.25) for k in range(41)], .04, 'kristall', 5)
zahnrad(t, 1.55, -.42, 5.05, .5, 12); zahnrad(t, -1.45, -.42, 5.15, .42, 10); t.kasten(0, 0, 5.58, 1.1, .5, .5, 'stein', .06); uhr(t, Matrix.Translation((0, -.27, 5.84)), .3); uhr(t, Matrix.Translation((0, .27, 5.84)) @ Matrix.Rotation(pi, 4, 'Z'), .3); t.dreh([(.5, 6.08), (.3, 6.3), (.04, 6.75), (.001, 6.8)], 'patina', 4, None, False, pi / 4)
t.fertig(.7, 1.2)

# ---------- Marktkarren mit Tonnendach, Brezeln und Laternen ----------
t = Teil('stand')
t.kasten(0, 0, .72, 2.9, 1.25, .12, 'holz', .02); t.kasten(0, -.6, .84, 2.9, .08, .3, 'holz', .02); t.kasten(0, .6, .84, 2.9, .08, .3, 'holz', .02)
for sx in (-1, 1):
    t.kasten(sx * 1.42, 0, .84, .08, 1.25, .3, 'holz', .02)
    for sy in (-1, 1): x, y = sx * .95, sy * .74; zahn = [(x + cos(a) * .46, y, .48 + sin(a) * .46) for a in [2 * pi * k / 20 for k in range(21)]]; t.rohr(zahn, .055, 'eisen', 6); [t.rohr([(x, y, .48), (x + cos(b) * .44, y, .48 + sin(b) * .44)], .03, 'holz', 5) for b in [k * pi / 4 for k in range(8)]]; t.kugel(x, y, .48, .09, .1, .09, 'messing', 8, 5); t.kasten(sx * 1.38, sy * .55, .84, .09, .09, 1.55, 'holz', .015)
    t.rohr([(sx * .95, -.74, .48), (sx * .95, .74, .48)], .045, 'eisen', 6); gaslicht(t, sx * 1.62, -.62, 1.55, .7); t.rohr([(sx * 1.38, -.55, 2.0), (sx * 1.62, -.62, 2.02), (sx * 1.62, -.62, 1.9)], .015, 'eisen', 4)
N = 10
for i in range(N):   # Tonnendach in Bahnen
    a0, a1 = pi * i / N, pi * (i + 1) / N; v = []
    for a in (a0, (a0 + a1) / 2, a1): v += [(-1.65, -cos(a) * .92, 2.34 + sin(a) * .55), (1.65, -cos(a) * .92, 2.34 + sin(a) * .55)]
    t.add(v, [(0, 1, 3, 2), (2, 3, 5, 4)], 'stoff' if i % 2 else 'stoff2', True)
for sx in (-1, 1): flaeche(t, [(-cos(pi * k / 12) * .9, 2.34 + sin(pi * k / 12) * .53) for k in range(13)], .03, 'stoff', Matrix.Translation((sx * 1.6, 0, 0)) @ Matrix.Rotation(pi / 2, 4, 'Z'))
for sy in (-1, 1): [t.dreh([(.17, 0), (.17, .02), (.001, .02)], 'stoff2' if k % 2 else 'stoff', 10, Matrix.Translation((-1.5 + k * .333, sy * .93, 2.3)) @ RX, False) for k in range(10)]
for k in range(9): x = -1.2 + (k % 5) * .6; y = -.3 + (k // 5) * .4; t.rohr([(x + .13 * sin(a) * (1 + .3 * cos(2 * a)), y + .02 * sin(3 * a), 1.0 + .13 * cos(a) * (1 + .2 * sin(a))) for a in [2 * pi * q / 14 for q in range(15)]], .032, 'brot', 6); t.rohr([(x - .09, y - .03, .92), (x + .05, y - .03, 1.06)], .025, 'brot', 5); t.rohr([(x + .09, y - .03, .92), (x - .05, y - .03, 1.06)], .025, 'brot', 5)
for k in range(5): t.kugel(-1.1 + k * .55, .42, .98, .2, .13, .11, 'brot', 9, 6)
fass(t, 1.95, .3, 0, .3, .8); t.fertig(.75, 1)

# ---------- Frachtstapel ----------
t = Teil('kuebel'); kiste(t, -.2, .1, 0, .62, .2); kiste(t, -.12, .12, .62, .44, -.3); fass(t, .4, -.1, 0, .24, .66); t.rohr([(.1 + .2 * cos(a) * (1 + .02 * a), -.42 + .17 * sin(a) * (1 + .02 * a), .04 + .012 * a) for a in [k * .5 for k in range(38)]], .032, 'seil', 5); t.fertig(.75, .6)
# ---------- Gusseiserne Bank ----------
t = Teil('bank')
for sx in (-.85, 0, .85): t.rohr(bogen((sx, -.32, 0), (sx, -.1, .3), (sx, -.36, .3), (sx, -.3, .46), 7), .03, 'eisen', 6); t.rohr(bogen((sx, .3, 0), (sx, .1, .3), (sx, .28, .45), (sx, .4, 1.02), 9), .03, 'eisen', 6); t.rohr([(sx, -.3, .45), (sx, .27, .45)], .025, 'eisen', 5)
for sx in (-.98, .98): t.rohr(bogen((sx * .87, .32, .72), (sx * .87, 0, .85), (sx * .87, -.35, .8), (sx * .87, -.3, .46), 8), .025, 'messing', 5)
for k in range(5): t.kasten(0, -.27 + k * .13, .47, 1.95, .1, .05, 'holz', .012)
for k in range(3): t.kasten(0, .3 + k * .045, .6 + k * .15, 1.95, .04, .11, 'holz', .012)
t.fertig(.8, .8)

# ---------- Zunftzeichen: Eisenmast, Wappenschild mit Zahnrad, Wimpel ----------
t = Teil('banner'); t.kasten(0, 0, -.05, .55, .55, .4, 'ziegel', .02); t.kasten(0, 0, .35, .62, .62, .1, 'stein', .03); t.dreh([(.1, .45), (.07, .6), (.055, 3.9), (.09, 3.95), (.09, 4.05), (.02, 4.15), (.001, 4.4)], 'eisen', 9); t.rohr([(-.9, 0, 3.75), (.9, 0, 3.75)], .035, 'eisen', 6)
for sx in (-1, 1): t.kugel(sx * .93, 0, 3.75, .07, .07, .07, 'messing', 8, 6); t.rohr(bogen((sx * .05, 0, 3.2), (sx * .3, 0, 3.25), (sx * .5, 0, 3.4), (sx * .55, 0, 3.74), 7), .02, 'eisen', 5)
o = [(-.72, 3.62), (.72, 3.62), (.72, 2.2), (.36, 1.75), (0, 2.05), (-.36, 1.75), (-.72, 2.2)]; flaeche(t, o, .03, 'stoff', Matrix.Translation((0, -.12, 0))); t.rohr([(x, -.14, z) for x, z in o[1:] + o[:1]], .025, 'messing', 5)
for sx in (-.6, 0, .6): t.rohr([(sx, 0, 3.75), (sx, -.12, 3.6)], .02, 'messing', 4)
zahnrad(t, 0, -.17, 2.85, .42, 10); t.fertig(.8, 1)
# ---------- Wegweiser mit Emailschildern ----------
t = Teil('wegweiser'); t.kasten(0, 0, -.05, .32, .32, .25, 'stein', .03); t.dreh([(.07, .2), (.045, .35), (.045, 2.3), (.07, 2.33), (.07, 2.4), (.001, 2.55)], 'eisen', 9)
for z, sg, l in ((1.95, 1, 1.1), (1.5, -1, .95)): flaeche(t, [(0, z - .15), (sg * l, z - .15), (sg * (l + .17), z), (sg * l, z + .15), (0, z + .15)], .035, 'email', Matrix.Translation((0, -.06, 0))); t.rohr([(sg * .12, -.09, z), (sg * l * .85, -.09, z)], .022, 'stoff2', 4); t.rohr([(sg * .05, 0, z + .3), (sg * .6, -.05, z + .16)], .014, 'eisen', 4)
gaslicht(t, 0, 0, 2.62, .6); t.fertig(.8, 1)

# ---------- Frachtkiste zum Zerschlagen, Dampfventil zum Springen (Radius 1,4) ----------
t = Teil('zerbrich'); kiste(t, 0, 0, 0, .82, 0); t.kasten(0, 0, .81, .5, .5, .03, 'stoff', .01); t.fertig(.8, .6)
t = Teil('sprung'); t.dreh([(1.55, -.05), (1.5, .12), (1.35, .2), (1.2, .2), (1.15, .1), (.001, .1)], 'eisen', 28); t.dreh([(1.1, .12), (1.1, .22), (.95, .26), (.92, .12)], 'messing', 28)
for k in range(9): t.kasten(-.88 + k * .22, 0, .12, .07, 2 * (max(.02, 1 - (-.88 + k * .22) ** 2)) ** .5 * .92, .1, 'eisen', .01)
for k in range(8): a = k * pi / 4; t.kugel(cos(a) * 1.35, sin(a) * 1.35, .22, .07, .07, .05, 'messing', 6, 4)
for k in range(2): a = .4 + k * pi; rohrleitung(t, [(cos(a) * 1.5, sin(a) * 1.5, .3), (cos(a) * 1.75, sin(a) * 1.75, .3), (cos(a) * 1.85, sin(a) * 1.85, .1), (cos(a) * 1.85, sin(a) * 1.85, -.2)], .1); 
t.dreh([(.9, .13), (.001, .13)], 'glut', 20); t.fertig(.85, .4)

# ---------- Ladekran am Kanal (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); t.kasten(0, 0, -.4, 4.6, 3.2, 2.6, 'ziegel', .05); t.kasten(0, 0, 2.2, 4.9, 3.5, .25, 'stein', .06); steinbogen(t, .75, 1.05, .1, .9, 'stein', 9, M=Matrix.Translation((0, -1.6, 0))); t.add([(.75 * cos(a), -1.66, .9 + .75 * sin(a)) for a in [pi * k / 8 for k in range(9)]] + [(-.75, -1.66, -.3), (.75, -1.66, -.3)], [tuple(range(11))], 'dunkel')
t.dreh([(1.1, 2.4), (1.1, 2.7), (.9, 2.75)], 'messing', 18); t.kasten(-.2, 0, 2.75, 2.1, 1.7, 1.9, 'holz', .04); t.dreh([(1.75, 4.6), (.9, 5.2), (.001, 5.3)], 'patina', 4, Matrix.Translation((-.2, 0, 0)) @ Matrix.Scale(.86, 4, (0, 1, 0)), False, pi / 4)
for sy in (-1, 1): t.kasten(.2, sy * .87, 3.3, .7, .05, .7, 'glas', .02); [t.rohr([(1.0, sy * .5, z0), (6.2, sy * .22, z1)], .1, 'eisen', 6) for z0, z1 in ((3.0, 10.6), (4.4, 11.0))]
for k in range(9): u, w = k / 9, (k + 1) / 9; [t.rohr([(1.0 + 5.2 * u, sy * (.5 - .28 * u), 3.0 + 7.6 * u), (1.0 + 5.2 * w, sy * (.5 - .28 * w), 4.4 + 6.6 * w)], .05, 'eisen', 4) for sy in (-1, 1)]; t.rohr([(1.0 + 5.2 * u, -(.5 - .28 * u), 3.0 + 7.6 * u), (1.0 + 5.2 * u, .5 - .28 * u, 3.0 + 7.6 * u)], .05, 'eisen', 4)
zahnrad(t, 6.2, 0, 10.8, .45, 12, d=.3); t.rohr([(6.6, 0, 10.8), (6.6, 0, 5.4)], .035, 'seil', 4); t.rohr([(-.2, 0, 5.2), (6.2, 0, 11.2)], .035, 'seil', 4); kiste(t, 6.6, 0, 3.9, 1.0, .4); [t.rohr([(6.6, 0, 5.4), (6.6 + sx * .45, sy * .45, 4.9)], .025, 'seil', 4) for sx in (-1, 1) for sy in (-1, 1)]
zahnrad(t, -.6, -1.0, 3.7, .6, 14); zahnrad(t, .25, -1.0, 4.15, .36, 9); kiste(t, -1.7, -1.0, 2.45, .8, .3); fass(t, 1.8, 1.1, 2.45, .35, .9); gaslicht(t, 2.2, -1.5, 3.4, 1.1); t.rohr([(2.2, -1.5, 2.4), (2.2, -1.5, 3.3)], .05, 'eisen', 6)
t.fertig(.65, 2)

# ---------- Schleusentor als Siegel (x ±6,5, Höhe 10): Backsteintürme, Ketten, Räder ----------
t = Teil('siegel')
for sg in (-1, 1):
    x = sg * 6.8; t.kasten(x, 0, -.5, 3.0, 3.0, 1.6, 'stein', .08); t.kasten(x, 0, 1.1, 2.5, 2.5, 6.0, 'ziegel', .03); t.kasten(x, 0, 7.1, 2.9, 2.9, .3, 'stein', .06); t.kasten(x, 0, 7.4, 2.3, 2.3, 1.3, 'ziegel', .03); t.dreh([(2.0, 8.7), (1.3, 9.6), (.3, 11.2), (.001, 11.6)], 'patina', 4, Matrix.Translation((x, 0, 0)), False, pi / 4); t.kugel(x, 0, 11.7, .14, .14, .14, 'messing', 8, 6)
    for ax in (-1, 1):
        for ay in (-1, 1): [t.kasten(x + ax * 1.2, ay * 1.2, 1.2 + k * .75, .34 - .08 * (k % 2), .34 - .08 * (k % 2), .4, 'stein', .02) for k in range(8)]
    for sy in (-1, 1): N = Matrix.Translation((x, sy * 1.3, 5.9)) @ (Matrix() if sy < 0 else Matrix.Rotation(pi, 4, 'Z')); uhr(t, N, .6); t.kasten(x, sy * 1.17, 7.7, .8, .06, .7, 'glas', .02)
    zahnrad(t, x - sg * 1.0, -1.65, 3.4, 1.2, 16, d=.25); zahnrad(t, x + sg * .75, -1.6, 4.35, .62, 9, d=.25); rad(t, x + sg * .5, -1.6, 2.1, .4)
    P = bogen((x - sg * 1.0, -1.65, 4.5), (x - sg * 2, -1.2, 6), (x - sg * 2.0, -.6, 7), (x - sg * 1.3, -.2, 7.6), 10)
    for a, b in zip(P, P[1:]): t.rohr([a, b], .09, 'eisen', 5)
    rohrleitung(t, [(x + sg * 1.4, .4, 0), (x + sg * 1.55, .4, 4), (x + sg * 1.5, .4, 6.6), (x + sg * 1.1, .4, 7.0)], .16); gaslicht(t, x - sg * 1.5, -1.4, 1.6, 1.2)
t.kasten(0, 0, 9.2, 11.4, .5, .3, 'eisen', .04); t.kasten(0, 0, 8.2, 11.4, .35, .2, 'eisen', .04); [t.rohr([(-5.4 + k * 1.2, 0, 8.3), (-4.8 + k * 1.2 , 0, 9.3), (-4.2 + k * 1.2, 0, 8.3)], .07, 'eisen', 5) for k in range(9)]; uhr(t, Matrix.Translation((0, -.3, 9.6)), 1.0)
t.dreh([(1.2, -.15), (1.2, .15)], 'messing', 28, Matrix.Translation((0, 0, 9.6)) @ RX); t.fertig(.65, 2.5)

# ---------- Glockenturm-Wahrzeichen (Sockel Radius 4,6, Turm 3,2 breit, Höhe 16) ----------
t = Teil('wahrzeichen'); t.dreh([(4.7, -.4), (4.7, .12), (4.5, .2), (.001, .22)], 'stein', 8, None, False, pi / 8); t.kasten(0, 0, .2, 3.7, 3.7, .9, 'stein', .08); t.kasten(0, 0, 1.1, 3.1, 3.1, 7.2, 'ziegel', .03); t.kasten(0, 0, 8.3, 3.6, 3.6, .3, 'stein', .08); t.kasten(0, 0, 8.6, 3.2, 3.2, 2.9, 'ziegel', .03); t.kasten(0, 0, 11.5, 3.8, 3.8, .3, 'stein', .08)
for ax in (-1, 1):
    for ay in (-1, 1): [t.kasten(ax * 1.5, ay * 1.5, 1.15 + k * .72, .42 - .1 * (k % 2), .42 - .1 * (k % 2), .4, 'stein', .02) for k in range(10)]; t.dreh([(.3, 11.8), (.3, 12.6), (.36, 12.65), (.02, 13.8)], 'patina', 6, Matrix.Translation((ax * 1.6, ay * 1.6, 0)), False); t.kasten(ax * 1.0, ay * 1.0, 11.8, .4, .4, 1.6, 'stein', .04)
t.dreh([(.35, 12.1), (.42, 12.25), (.3, 12.6), (.2, 12.95), (.05, 13.05)], 'messing', 14); t.kasten(0, 0, 13.3, 2.7, 2.7, .25, 'stein', .06); t.dreh([(1.95, 13.55), (1.2, 14.3), (.35, 15.8), (.05, 17.3), (.001, 17.5)], 'patina', 4, None, False, pi / 4); t.kugel(0, 0, 17.6, .16, .16, .16, 'messing', 8, 6)
for k in range(4):
    N = Matrix.Rotation(k * pi / 2, 4, 'Z'); uhr(t, N @ Matrix.Translation((0, -1.65, 10.05)), 1.15)
    for z in (3.6, 6.0): t.kasten(0, -1.56, z, .7, .06, 1.2, 'glas', .02, N); steinbogen(t, .35, .52, .06, z + 1.2, 'stein', 5, M=N @ Matrix.Translation((0, -1.6, 0))); t.kasten(0, -1.62, z - .12, 1.0, .2, .12, 'stein', .02, N); t.kasten(0, -1.62, z, .05, .06, 1.25, 'eisen', .01, N)
    for q in range(6): t.kasten(-1.35 + q * .54, -1.62, 8.05, .22, .16, .25, 'stein', .02, N)
t.add([(-.55, -1.95, .22), (.55, -1.95, .22), (.55, -1.95, 1.9)] + [(.55 * cos(a), -1.95, 1.9 + .55 * sin(a)) for a in [pi * k / 8 for k in range(1, 8)]] + [(-.55, -1.95, 1.9)], [tuple(range(11))], 'holz', False, None, .8); steinbogen(t, .55, .85, .12, 1.9, 'stein', 7, M=Matrix.Translation((0, -1.9, 0))); [t.kasten(sx * .7, -1.9, .2, .3, .24, 1.7, 'stein', .03) for sx in (-1, 1)]
for i in range(8): a = pi / 8 + i * pi / 4; t.dreh([(.12, .2), (.09, .3), (.07, .95), (.12, 1.0), (.001, 1.1)], 'eisen', 8, Matrix.Translation((cos(a) * 4.2, sin(a) * 4.2, 0))); b = a + pi / 4; t.rohr(bogen((cos(a) * 4.2, sin(a) * 4.2, .95), (cos(a) * 4.1 * .9 + cos(b) * .4, sin(a) * 4.1 * .9 + sin(b) * .4, .6), (cos(b) * 4.1 * .9 + cos(a) * .4, sin(b) * 4.1 * .9 + sin(a) * .4, .6), (cos(b) * 4.2, sin(b) * 4.2, .95), 6), .035, 'messing', 4) if i != 5 else None
t.fertig(.7, 2)
# ---------- Schleusensteuerung (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); t.dreh([(1.95, -.3), (1.95, .16), (1.85, .22), (.001, .24)], 'stein', 8, None, False, pi / 8); t.dreh([(1.35, .22), (1.35, .85), (1.2, .95), (.7, 1.0)], 'ziegel', 16); t.dreh([(1.42, .8), (1.46, .88), (1.42, .96), (.6, 1.0)], 'messing', 16); t.dreh([(.6, .98), (.5, 1.2), (.42, 2.1), (.62, 2.3), (.66, 2.45), (.5, 2.5), (.45, 2.35), (.001, 2.3)], 'kupfer', 16)
for z in (1.3, 1.95): t.dreh([(.5, z - .05), (.56, z), (.5, z + .05)], 'messing', 16)
for k in range(4): a = k * pi / 2 + pi / 4; N = Matrix.Rotation(k * pi / 2, 4, 'Z'); rohrleitung(t, [(cos(a) * 1.6, sin(a) * 1.6, .2), (cos(a) * 1.6, sin(a) * 1.6, 1.3), (cos(a) * 1.2, sin(a) * 1.2, 1.65), (cos(a) * .5, sin(a) * .5, 1.65)], .11); rad(t, 0, -1.4, .62, .26, N); uhr(t, N @ Matrix.Translation((0, -.52, 1.62)), .2); t.rohr(bogen((cos(a) * .6, sin(a) * .6, 2.42), (cos(a) * 1.1, sin(a) * 1.1, 2.7), (cos(a) * 1.1, sin(a) * 1.1, 3.2), (cos(a) * .85, sin(a) * .85, 3.6), 7), .05, 'messing', 6)
t.fertig(.75, 1)

# ---------- Kampfarena der Gilde (Radius 7, Säulen bei 6,2) ----------
RX = Matrix.Rotation(pi / 2, 4, 'X')
t = Teil('arena'); t.dreh([(7.2, -.6), (7.2, .3)], 'ziegel', 40); t.dreh([(7.4, .28), (7.45, .36), (7.4, .5), (6.9, .6), (5.3, .62)], 'stein', 40); t.dreh([(5.3, .6), (.001, .61)], 'ziegel', 40, c=.85); t.dreh([(5.35, .61), (5.3, .66), (5.1, .66), (5.05, .61)], 'messing', 40)
zahnrad(t, 0, 0, 0, 2.6, 18, 'messing', Matrix.Translation((0, 0, .6)) @ RX, 6, .08); t.dreh([(1.1, .6), (1.1, .67), (.7, .72), (.45, .9), (.3, 1.2), (.35, 1.4), (.85, 1.6), (.9, 1.78), (.8, 1.78), (.001, 1.62)], 'eisen', 24)
for k in range(8):
    a = k * pi / 4; b = a + pi / 4; x, y = cos(a) * 6.2, sin(a) * 6.2; t.kasten(x, y, .5, 1.2, 1.2, .7, 'stein', .05); t.kasten(x, y, 1.2, .8, .8, 2.9, 'ziegel', .03); t.kasten(x, y, 4.1, 1.1, 1.1, .22, 'stein', .05); t.dreh([(.12, 4.3), (.16, 4.5), (.5, 4.72), (.55, 4.9), (.48, 4.9), (.001, 4.8)], 'eisen', 10, Matrix.Translation((x, y, 0))); t.dreh([(.42, 4.85), (.3, 5.15), (.14, 5.5), (.001, 5.85)], 'glut', 8, Matrix.Translation((x, y, 0)))
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a - pi / 2, 4, 'Z'); zahnrad(t, 0, -.45, 2.8, .32, 9, M=M)
    if k not in (1, 2, 5, 6): P = bogen((x, y, 3.7), (x * .7 + cos(b) * 1.86, y * .7 + sin(b) * 1.86, 2.7), (cos(b) * 4.34 + cos(a) * 1.86, sin(b) * 4.34 + sin(a) * 1.86, 2.7), (cos(b) * 6.2, sin(b) * 6.2, 3.7), 9); t.rohr(P, .06, 'eisen', 5)
t.fertig(.75, 1)

# ---------- Schwebeinsel (Radius 1): herausgebrochenes Stadtstück mit Turmhaus, Rohren und Kette ----------
t = Teil('insel'); n = 14; v = []; f = []; PR = [(1.0, .1), (1.04, .02), (1.0, -.1), (.86, -.3), (.8, -.32), (.62, -.6), (.42, -.75), (.3, -1.05), (.05, -1.25)]
for j, (r, z) in enumerate(PR): v += [(r * (1 + (.12 * sin(k * 2.3 + j) if j > 2 else .04 * sin(k * 1.7))) * cos(2 * pi * k / n), r * (1 + (.12 * sin(k * 2.3 + j) if j > 2 else .04 * sin(k * 1.7))) * sin(2 * pi * k / n), z + (.06 * sin(k * 3.1 + j) if j > 2 else 0)) for k in range(n)]
for j in range(len(PR) - 1): t.add(v[j * n:(j + 2) * n], [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], 'inselziegel' if j in (2, 3) else 'inselfels')
t.add(v[:n], [tuple(range(n))], 'inselfels', False, None, 1.1)
for x, y, w, h in ((-.35, .3, .42, .7), (.1, .42, .34, .45), (.45, .1, .3, .55)): t.kasten(x, y, .09, w, w, h, 'inselziegel', .01); t.kasten(x, y, .09 + h, w * 1.12, w * 1.12, .04, 'stoff2', .01); t.dreh([(w * .8, .13 + h), (w * .1, .13 + h + w * .9), (.001, .16 + h + w)], 'patina', 4, Matrix.Translation((x, y, 0)), False, pi / 4); [t.kasten(x + sx * w * .22, y - w * .5, .09 + h * q, w * .2, .01, w * .28, 'glas', .003) for sx in (-1, 1) for q in (.25, .6)]
for i in range(5): a = i * 1.3 + .4; rohrleitung(t, [(cos(a) * .7, sin(a) * .7, -.15), (cos(a) * .95, sin(a) * .95, -.35), (cos(a) * .9, sin(a) * .9, -.6), (cos(a) * .85, sin(a) * .85, -.75 - .1 * i)], .035)
t.rohr([(-.7, -.4, .1), (-.7, -.4, .42)], .012, 'eisen', 4); t.kugel(-.7, -.4, .45, .04, .04, .05, 'glut', 6, 5); t.fertig(1, 1)

# ---------- Stadtsilhouette am Horizont: Dom, Uhrturm, Schornsteine, Gasometer, Brücken (Breite 360 m) ----------
t = Teil('landmark')
def haus(x, y, w, h, dach, m='ferne', d=None, c=1.0): t.kasten(x, y, -12, w, d or w, h + 12, m, .1, None, c); t.dreh([(w * .76, h), (.05, h + dach)], 'dach', 4, Matrix.Translation((x, y, 0)), False, pi / 4, c)
def fenster(x, y, w, h, n, dx=3.4, dz=5.5):
    for i in range(n):
        if rr.random() < .62: a, b = rr.randrange(int(w / dx)), rr.randrange(max(1, int(h / dz))); t.kasten(x - w / 2 + dx * (a + .75), y - w / 2 - .4, 4 + b * dz, 1.1, .3, 2.2, 'licht', .02)
for i in range(30): x = -178 + i * 12.3; w = rr.uniform(11, 16); h = rr.uniform(16, 44) * (1.25 - abs(x) / 300); y = rr.uniform(-6, 18); haus(x, y, w, h, rr.uniform(8, 16), c=.75 + .25 * rr.random()); fenster(x, y, w, h, 9)
for x, w, h, dc in ((-20, 13, 92, 44), (6, 13, 92, 44)): haus(x, 0, w, h, dc); fenster(x, 0, w, h, 16); [t.dreh([(1.6, h - 2), (1.6, h + 7), (.05, h + 17)], 'dach', 5, Matrix.Translation((x + sx * w * .45, sy * w * .45, 0)), False) for sx in (-1, 1) for sy in (-1, 1)]
t.kasten(-7, 6, -12, 16, 14, 82, 'ferne', .1); t.dreh([(5.2, 0), (5.2, .5), (.001, .6)], 'licht', 20, Matrix.Translation((-7, -1.6, 54)) @ RX); flaeche(t, [(-15, 70), (1, 70), (-7, 84)], 12, 'dach', Matrix.Translation((0, 6, 0)))
haus(78, 4, 17, 104, 46); t.kasten(78, 4, 80, 21, 21, 3, 'ferne', .1); t.kasten(78, 4, 103, 21, 21, 3, 'ferne', .1); t.dreh([(7.4, 0), (7.4, .8), (.001, 1)], 'licht', 24, Matrix.Translation((78, -5.4, 92)) @ RX); [t.kasten(78, -6.8, 92 + (0 if k else -1), .9, .3, 5.8 - 2 * k, 'ferne', .05, Matrix.Translation((78, 0, 92)) @ Matrix.Rotation(1.1 - 2.2 * k, 4, 'Y') @ Matrix.Translation((-78, 0, -92))) for k in (0, 1)]
for x, h, r in ((-86, 78, 3.6), (-98, 66, 3.2), (-74, 60, 3), (120, 74, 3.6), (133, 62, 3.2)):
    t.dreh([(r * 1.4, -12), (r, h * .5), (r * .82, h - 4), (r * 1.15, h - 3), (r * 1.15, h), (r * .8, h)], 'ferne', 10, Matrix.Translation((x, 10, 0)))
    for k in range(7): u = k / 6; q = 2.6 + 7 * u; t.kugel(x + 34 * u ** 1.4 + rr.uniform(-1.5, 1.5), 10, h + 6 + 26 * u ** .8, q * 1.3, q, q * .8, 'rauch', 9, 6)
for x in (-128, -150): t.dreh([(13, -12), (13, 30), (11, 34), (5, 38), (.001, 39)], 'ferne', 18, Matrix.Translation((x, 12, 0)), True, 0, .85); [t.rohr([(x + cos(a) * 14, 12 + sin(a) * 14, -5), (x + cos(a) * 14, 12 + sin(a) * 14, 44)], .45, 'dach', 4) for a in [k * pi / 4 for k in range(8)]]; t.rohr([(x + cos(a) * 14, 12 + sin(a) * 14, 44) for a in [k * pi / 8 for k in range(17)]], .5, 'dach', 4)
for x0, x1, z in ((8, 70, 46), (86, 118, 40)): t.kasten((x0 + x1) / 2, 0, z, x1 - x0, 5, 3, 'ferne', .1); [t.rohr([(x0 + (x1 - x0) * (k + .5 * u) / 3 * 1 + 0, 0, z - 9 * abs(2 * u - 1) ** 2) for u in [q / 8 for q in range(9)]], .8, 'ferne', 5) for k in range(3)]
t.fertig(1, 1)
schreiben(ziel('valdoria'))
