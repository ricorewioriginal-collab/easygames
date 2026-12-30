"""Bausatz für Noctaris (die Stadt, die sich erinnert): gotische Spitzbögen aus Mondstein, Buntglas, Uhren, Bücher, Kerzen und Raben.
   python3 tools/zotik-welten/noctaris.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle noctaris."""
from bausatz import *
klein_ab(.31); rr = random.Random(29); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y'); SK = lambda s: Matrix.Scale(s, 4); I4 = Matrix()
def spitz(w, z0, zs, n=5):
    """Spitzbogen-Umriss (x, z): Breite 2w, Kämpferhöhe zs, zwei Kreise mit Radius 2w"""
    R = 2 * w; L = [(-w, z0), (-w, zs)] + [(w - R * cos(a), zs + R * sin(a)) for a in [pi / 3 * k / n for k in range(1, n + 1)]]; return L + [(-x, z) for x, z in L[-2::-1]]
def rahmen(t, w, z0, zs, b, d, m, M=I4, n=5):
    """Spitzbogenrahmen, außen um b breiter"""
    A = spitz(w, z0, zs, n); B = spitz(w + b, z0, zs, n); k = len(A); v = [(x, y, z) for y in (-d / 2, d / 2) for x, z in A + B]
    t.add(v, [q for i in range(k - 1) for q in ((i, i + 1, k + i + 1, k + i), (2 * k + i, 3 * k + i, 3 * k + i + 1, 2 * k + i + 1), (k + i, k + i + 1, 3 * k + i + 1, 3 * k + i), (i, 2 * k + i, 2 * k + i + 1, i + 1))], m, False, M)
FARBE = ('glasr', 'glasb', 'glasg', 'glasv')
def buntglas(t, w, z0, zs, M=I4, reihen=4, k0=0):
    """Fenster aus farbigen Rauten mit Bleiruten"""
    P = spitz(w, z0, zs, 5); top = max(z for _, z in P); br = lambda z: w if z <= zs else max(.0, ((4 * w * w - (z - zs) ** 2) ** .5 - w)); H = [z0 + (zs - z0) * i / reihen for i in range(reihen + 1)] + [zs + (top - zs) * q for q in (.4, .72, 1)]
    for i in range(len(H) - 1):
        a, b = H[i], H[i + 1]; wa, wb = br(a), br(b)
        for s in (-1, 1): m = (a + b) / 2; wm = br(m); t.add([(0, 0, a), (s * wa, 0, a), (s * wm, 0, m), (s * wb, 0, b), (0, 0, b), (s * wm * .42, 0, m)], [(0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 4, 5), (4, 0, 5)][:0] or [(0, 1, 5)], FARBE[(i + k0) % 4], False, M); t.add([(s * wa, 0, a), (s * wm, 0, m), (s * wm * .42, 0, m)], [(0, 1, 2)], FARBE[(i + k0 + 1) % 4], False, M); t.add([(s * wm, 0, m), (s * wb, 0, b), (s * wm * .42, 0, m)], [(0, 1, 2)], FARBE[(i + k0 + 2) % 4], False, M); t.add([(s * wb, 0, b), (0, 0, b), (s * wm * .42, 0, m)], [(0, 1, 2)], FARBE[(i + k0) % 4], False, M); t.add([(0, 0, b), (0, 0, a), (s * wm * .42, 0, m)], [(0, 1, 2)], FARBE[(i + k0 + 3) % 4], False, M)
    e = w * .035 + .008; t.kasten(0, 0, z0, e * 2, e * 2.4, top - z0, 'blei', .001, M); [t.kasten(0, 0, z - e, br(z) * 2, e * 2.4, e * 2, 'blei', .001, M) for z in H[1:-1]]
def fiale(t, x, y, z, r, h, m='stein', M=I4): t.dreh([(r, z), (r, z + h * .3), (r * 1.35, z + h * .33), (r * 1.1, z + h * .4), (.001, z + h)], m, 4, M @ T3(x, y, 0), False, pi / 4); t.kugel(*(M @ Vector((x, y, z + h))), r * .28, r * .28, r * .4, 'silber', 6, 4)
def pfeiler(t, x, y, z, r, h, m='stein', M=I4):
    N = M @ T3(x, y, z); t.dreh([(r * 1.5, 0), (r * 1.5, h * .05), (r * 1.15, h * .09), (r, h * .11), (r, h * .88), (r * 1.3, h * .92), (r * 1.45, h * .96), (r * 1.45, h)], m, 8, N, False, pi / 8)
def kerze(t, x, y, z, h, r=.05): t.dreh([(r * 1.15, 0), (r, h * .3), (r, h), (.001, h)], 'wachs', 7, T3(x, y, z)); t.dreh([(.001, 0), (r * .55, r * .9), (r * .4, r * 1.8), (.001, r * 3.6)], 'flamme', 5, T3(x, y, z + h))
def buch(t, M, w=.5, d=.36, h=.12, f='leder', auf=None):
    """Geschlossenes Buch liegend; auf = Öffnungswinkel: aufgeschlagen mit gewölbten Seiten"""
    if auf is None: t.kasten(0, 0, 0, w, d, h * .14, f, .01, M); t.kasten(0, 0, h * .86, w, d, h * .14, f, .01, M); t.kasten(.012, 0, h * .14, w * .93, d * .92, h * .72, 'seiten', .01, M); t.kasten(-w * .49, 0, 0, w * .05, d, h, f, .005, M); t.kasten(w * .3, 0, -.004, w * .05, d * 1.02, h + .01, 'silber', .003, M); return
    for s in (-1, 1): N = M @ KY(-s * auf); t.kasten(s * w * .5, 0, 0, w, d, h * .12, f, .01, N); n = 5; v = [(s * w * .95 * i / n, y, h * .14 + h * .62 * sin(pi * (.12 + .88 * i / n)) ** .7 * (1 - .55 * i / n)) for i in range(n + 1) for y in (-d * .46, d * .46)] + [(s * w * .95 * i / n, y, h * .1) for i in range(n + 1) for y in (-d * .46, d * .46)]; q = 2 * (n + 1); t.add(v, [f2 for i in range(n) for f2 in ((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1), (2 * i, q + 2 * i, q + 2 * i + 2, 2 * i + 2), (2 * i + 1, 2 * i + 3, q + 2 * i + 3, q + 2 * i + 1))] + [(2 * n, q + 2 * n, q + 2 * n + 1, 2 * n + 1)], 'seiten', False, N); [t.kasten(s * w * .5, y, h * .72, w * .55, d * .03, .006, 'tinte', .001, N) for y in (-d * .25, -d * .1, d * .05, d * .2)]
def uhr(t, M, r, vor=1, ring='silber'):
    """Zifferblatt nach -y"""
    N = M @ RX; t.dreh([(r * .9, .0), (r * 1.1, .02 * r), (r * 1.1, .14 * r), (r * .92, .18 * r)], ring, 24, N, False); t.dreh([(r * .93, .08 * r), (.001, .08 * r)], 'blatt', 24, N)
    for k in range(12): a = k * pi / 6; t.kasten(0, -.1 * r, r * .72, r * (.09 if k % 3 == 0 else .045), .03 * r, r * .16, 'tinte', .001, M @ KY(a))
    for a, l, b in ((.52, .5, .075), (-1.1, .7, .05)): Q = M @ KY(a); t.add([(-b * r, -.13 * r, 0), (0, -.13 * r, -r * .14), (b * r, -.13 * r, 0), (b * 1.5 * r, -.13 * r, r * l * .62), (0, -.13 * r, r * l), (-b * 1.5 * r, -.13 * r, r * l * .62)], [(0, 1, 2, 3, 4, 5)], 'tinte', False, Q)
    t.kugel(*(M @ Vector((0, -.13 * r, 0))), .07 * r, .05 * r, .07 * r, ring, 8, 5)
def rabe(t, M, s):
    N = M @ SK(s); p = lambda *q: tuple(N @ Vector(q)); t.rohr([p(0, .5, .1), p(0, .3, .2), p(0, .05, .28), p(0, -.18, .46), p(0, -.26, .58), p(0, -.36, .6)], [.03 * s, .1 * s, .17 * s, .14 * s, .1 * s, .06 * s], 'rabe', 7); t.rohr([p(0, -.34, .61), p(0, -.52, .54)], [.045 * s, .004 * s], 'blei', 5); [t.kugel(*p(sx * .075, -.32, .64), .022 * s, .022 * s, .022 * s, 'glasr', 5, 4) for sx in (-1, 1)]; [t.add([(sx * .13, -.1, .4), (sx * .2, .1, .3), (sx * .12, .55, .08), (sx * .08, .2, .22)], [(0, 1, 2, 3)], 'rabe', False, N) for sx in (-1, 1)]; [t.rohr([p(sx * .06, 0, .16), p(sx * .06, 0, 0)], .015 * s, 'blei', 4) for sx in (-1, 1)]
def mauer(t, w, d, z, h, m='stein', M=I4): t.kasten(0, 0, z, w, d, h, m, .06, M); t.kasten(0, 0, z + h - .02, w + .24, d + .24, .16, 'stein2', .05, M)

# ---------- Brunnen der Erinnerung: Vierpassbecken, Buch, aus dem leuchtende Seiten steigen ----------
t = Teil('brunnen'); t.dreh([(3.2, -.2), (3.2, .12), (3.0, .16)], 'stein2', 24); t.dreh([(3.0, .1), (2.95, .78), (3.1, .82), (3.1, .98), (2.6, .98), (2.55, .8), (2.55, .5)], 'stein', 16, None, False); t.dreh([(2.6, .74), (.001, .74)], 'wasser', 24)
for k in range(8): N = RZ(k * pi / 4) @ T3(0, -2.98, 0); rahmen(t, .42, .16, .34, .09, .16, 'stein2', N, 4); flaeche(t, spitz(.42, .16, .34, 4), .06, FARBE[k % 4], N); fiale(t, 0, 0, .98, .11, .85, 'stein2', RZ(k * pi / 4 + pi / 8) @ T3(0, -2.86, 0))
t.dreh([(1.15, .5), (1.1, .95), (.55, 1.1), (.42, 1.9), (.75, 2.05), (.8, 2.2), (.001, 2.24)], 'stein', 8, None, False); [pfeiler(t, cos(a) * .62, sin(a) * .62, .9, .07, 1.15, 'silber') for a in [k * pi / 2 + pi / 4 for k in range(4)]]; buch(t, T3(0, 0, 2.26) @ KX(.12), 1.15, 1.35, .32, 'leder', .16)
for k in range(9): a = k * 1.15; r = .25 + .1 * k; t.add([(-.17, -.24, 0), (.17, -.24, .03), (.17, .24, -.03), (-.17, .24, .02)], [(0, 1, 2, 3)], 'seitenlicht', False, T3(cos(a) * r, sin(a) * r, 2.85 + k * .27) @ RZ(a) @ KX(.5 + .5 * sin(k)) @ KY(.3 * cos(k * 2)))
for k in range(4): a = k * pi / 2; [kerze(t, cos(a + q) * 1.0, sin(a + q) * 1.0, .85, h, .06) for q, h in ((-.2, .4), (0, .62), (.2, .3))]; rabe(t, RZ(a) @ T3(0, -2.86, .98), .7) if k % 2 else None
t.fertig(.65, .9)

# ---------- Laterne: gebogener Eisenpfahl mit Buntglaslaterne und Rabe (Lampe x .66, z 2) ----------
t = Teil('laterne'); t.dreh([(.24, -.05), (.24, .12), (.14, .2), (.1, .5), (.05, .6), (.045, 2.4)], 'eisen', 8, None, False); [t.dreh([(.055, z), (.085, z + .04), (.055, z + .08)], 'silber', 6) for z in (.9, 1.7, 2.2)]; t.rohr(bogen((0, 0, 2.35), (0, 0, 3.05), (.66, 0, 3.1), (.66, 0, 2.62), 9), .036, 'eisen', 5); t.rohr([(.32 + .16 * cos(a) * (1 - i * .05), 0, 2.52 + .16 * sin(a) * (1 - i * .05)) for i, a in enumerate([k * .6 for k in range(13)])], .018, 'eisen', 4)
t.dreh([(.001, 2.62), (.06, 2.55), (.3, 2.3), (.3, 2.26)], 'eisen', 6, T3(.66, 0, 0), False); t.dreh([(.22, 1.78), (.25, 2.26)], 'lampe', 6, T3(.66, 0, 0), False); [t.rohr([(.66 + cos(a) * .22, sin(a) * .22, 1.78), (.66 + cos(a) * .255, sin(a) * .255, 2.28)], .016, 'blei', 4) for a in [k * pi / 3 for k in range(6)]]; t.dreh([(.26, 1.78), (.26, 1.73), (.1, 1.64), (.001, 1.52)], 'eisen', 6, T3(.66, 0, 0), False); rabe(t, T3(.1, 0, 2.92) @ RZ(-pi / 2 + .3), .42); t.fertig(.8, 1)

# ---------- Tor: gotisches Portal mit Rosette und Uhrwerk-Ring ----------
t = Teil('tor'); [t.kasten(0, 0, z, w, d, .2, 'stein2', .05) for z, w, d in ((-.35, 8.4, 3.0), (-.18, 7.6, 2.4), (0, 7.0, 1.8))]; N = T3(0, 0, 2.95) @ RX; t.dreh([(2.06, -.22), (2.2, -.34), (2.45, -.34), (2.52, -.2), (2.52, .2), (2.45, .34), (2.2, .34), (2.06, .22), (2.06, -.22)], 'silber', 40, N, False)
for k in range(24): a = k * pi / 12; [t.kasten(0, sy * .36, 2.24, .16 if k % 6 == 0 else .07, .05, .17, 'glasr' if k % 6 == 0 else 'tinte', .001, T3(0, 0, 2.95) @ KY(a)) for sy in (-1, 1)]
rahmen(t, 2.62, 0, 2.95, .42, .8, 'stein', I4, 8); rahmen(t, 3.0, 0, 2.95, .18, 1.1, 'stein2', I4, 8)
for sx in (-1, 1):
    pfeiler(t, sx * 3.35, -.5, .1, .22, 4.4); pfeiler(t, sx * 3.35, .5, .1, .22, 4.4); t.kasten(sx * 3.45, 0, 4.5, 1.1, 1.7, .3, 'stein2', .06); fiale(t, sx * 3.45, -.5, 4.8, .3, 2.6); fiale(t, sx * 3.45, .5, 4.8, .3, 2.6); [kerze(t, sx * (2.75 + .22 * k), -1.05, .2, .5 + .25 * (k % 2), .08) for k in range(3)]
    for z in (6.0, 6.75): x = sx * (2.55 - (z - 6.0) * 1.35); t.rohr(bogen((x, 0, z), (x + sx * .25, 0, z + .1), (x + sx * .45, 0, z + .3), (x + sx * .25, 0, z + .5), 5), [.12, .1, .09, .08, .03], 'stein2', 5) if False else t.kugel(x + sx * .42, 0, z + .1, .16, .16, .22, 'stein2', 7, 5)
uhr(t, T3(0, -.45, 6.75), .55); uhr(t, T3(0, .45, 6.75) @ RZ(pi), .55); fiale(t, 0, 0, 7.75, .22, 1.7); [rabe(t, T3(sx * 3.45, -.05, 4.8) @ RZ(sx * .6), .9) for sx in (-1, 1)]
t.fertig(.65, 1.2)

# ---------- Bücherstand: Regal mit Spitzbögen, Samtdach, Kerzen ----------
t = Teil('stand'); [t.kasten(sx * 1.45, sy * .8, 0, .16, .16, 2.35 + .35 * (sy > 0), 'holz', .02) for sx in (-1, 1) for sy in (-1, 1)]; t.kasten(0, -.45, 0, 2.9, .8, .85, 'holz', .04); t.kasten(0, -.47, .85, 3.05, .95, .09, 'holz2', .03)
for x in (-.95, 0, .95): rahmen(t, .3, .1, .42, .07, .08, 'silber', T3(x, -.87, 0), 4); flaeche(t, spitz(.3, .1, .42, 4), .03, FARBE[int(x + 1)], T3(x, -.87, 0))
n = 8
for k in range(n): a, b = -1.7 + 3.4 * k / n, -1.7 + 3.4 * (k + 1) / n; m = 'samt' if k % 2 else 'samt2'; t.add([(a, .95, 2.85), (b, .95, 2.85), (b, -.2, 2.62), (a, -.2, 2.62), (b, -1.2, 2.2), (a, -1.2, 2.2), ((a + b) / 2, -1.22, 1.88)], [(0, 1, 2, 3), (3, 2, 4, 5), (5, 4, 6)], m, False)
t.kasten(0, .78, .85, 2.75, .1, 1.7, 'holz2', .02)
for z in (1.0, 1.5, 2.0):
    t.kasten(0, .62, z - .06, 2.7, .34, .05, 'holz', .01); x = -1.28
    while x < 1.2:
        w = rr.uniform(.07, .13); h = rr.uniform(.27, .4); t.kasten(x + w / 2, .6, z, w * .94, .24, h, rr.choice(('leder', 'leder2', 'leder3', 'samt')), .008); t.kasten(x + w / 2, .475, z + h * .2, w * .7, .012, .025, 'silber', .001); x += w + (.12 if rr.random() < .12 else 0)
buch(t, T3(-.6, -.55, .95) @ KX(-.12), .34, .5, .12, 'leder2', .1); [buch(t, T3(.35, -.45, .94 + .12 * k) @ RZ(.2 * k - .1), .46, .34, .11, ('leder', 'leder3', 'leder2')[k]) for k in range(3)]; [kerze(t, x, y, .94, h) for x, y, h in ((1.0, -.6, .3), (1.16, -.45, .2), (1.24, -.65, .14))]; uhr(t, T3(0, -1.0, 2.6), .22); t.fertig(.7, 1)

# ---------- Kübel: Rosenstock aus Glas in gotischem Topf ----------
t = Teil('kuebel'); t.dreh([(.34, 0), (.4, .06), (.34, .12), (.5, .55), (.56, .6), (.56, .68), (.46, .68), (.44, .6)], 'stein', 8, None, False, pi / 8); t.dreh([(.45, .6), (.001, .63)], 'erde', 8)
for k in range(7):
    a = k * 2.4; r = .18 + .05 * k; h = 1.45 - .1 * k; P = bogen((0, 0, .6), (cos(a) * r * .3, sin(a) * r * .3, .9), (cos(a) * r, sin(a) * r, h - .3), (cos(a) * r * 1.2, sin(a) * r * 1.2, h), 4); t.rohr(P, .018, 'ranke', 4); t.dreh([(.001, 0), (.09, .05), (.13, .13), (.07, .12), (.09, .17), (.001, .15)], ('glasr', 'glasv')[k % 2], 6, T3(*P[-1]), False); [t.add([(0, 0, 0), (.1, -.05, .03), (.18, 0, 0), (.1, .05, .03)], [(0, 1, 2, 3)], 'ranke', False, T3(*P[2]) @ RZ(a + q)) for q in (1, -1)]
t.fertig(.75, .6)
# ---------- Bank: Chorgestühl ----------
t = Teil('bank'); [t.kasten(sx * .95, 0, 0, .12, .66, .8, 'holz', .03) for sx in (-1, 1)]; t.kasten(0, 0, .36, 1.8, .58, .1, 'holz2', .02); t.kugel(0, -.02, .47, .82, .24, .07, 'samt', 12, 4); t.kasten(0, .28, .4, 1.8, .07, .55, 'holz2', .02); [fiale(t, sx * .95, .28, .8, .07, .6, 'holz') for sx in (-1, 1)]
for x in (-.58, 0, .58): rahmen(t, .22, .6, .8, .06, .1, 'holz', T3(x, .27, 0), 4); flaeche(t, spitz(.22, .6, .8, 4), .03, ('glasv', 'glasr', 'glasv')[int(x * 1.8 + 1)], T3(x, .27, 0))
t.fertig(.8, .7)

# ---------- Banner: Samt mit Mondfinsternis und Uhrzeigern ----------
t = Teil('banner'); t.dreh([(.42, -.1), (.42, .1), (.3, .2), (.12, .35), (.06, .5), (.05, 4.5)], 'eisen', 8, None, False); fiale(t, 0, 0, 4.4, .09, .8, 'silber'); t.kasten(0, 0, 3.95, 1.75, .09, .09, 'eisen', .02); [fiale(t, sx * .84, 0, 3.98, .06, .4, 'silber') for sx in (-1, 1)]
flaeche(t, [(-.7, 3.95), (.7, 3.95), (.7, 2.0), (.35, 2.25), (0, 1.55), (-.35, 2.25), (-.7, 2.0)], .03, 'samt', T3(0, -.1, 0)); flaeche(t, [(-.7, 3.95), (.7, 3.95), (.7, 3.78), (-.7, 3.78)], .05, 'silber', T3(0, -.1, 0)); [flaeche(t, [(sx * .7, 3.8), (sx * .62, 3.8), (sx * .62, 2.07), (sx * .7, 2.0)], .045, 'silber', T3(0, -.1, 0)) for sx in (-1, 1)]
t.sichel(0, 0, 0, .42, .05, 'silber', T3(0, -.15, 3.05) @ KY(-.5)); t.kugel(.05, -.14, 3.08, .2, .04, .2, 'glasr', 12, 6); [t.kasten(0, -.14, .48, .035, .03, .13 if k % 3 else .2, 'silber', .001, T3(0, 0, 3.05) @ KY(k * pi / 6)) for k in range(12)]; t.fertig(.85, 1)
# ---------- Wegweiser: Bücherstapel, Schreibfedern als Zeiger, Uhr obenauf ----------
t = Teil('wegweiser'); z = 0
for k, (w, h) in enumerate(((.62, .16), (.54, .13), (.58, .12), (.44, .1))): buch(t, T3(.03 * (-1) ** k, 0, z) @ RZ(.35 * k), w, w * .78, h, ('leder', 'leder2', 'leder3', 'samt')[k]); z += h
t.dreh([(.06, z), (.05, 2.35)], 'eisen', 6)
for z, sg, l in ((1.95, 1, 1.15), (1.45, -1, 1.0)): P = [(-sg * .25, z), (-sg * .05, z + .05)] + [(sg * l * u, z + .13 * sin(pi * min(1, u * 1.02)) + .05) for u in (.2, .45, .7, .9)] + [(sg * (l + .15), z + .02)] + [(sg * l * u, z - .13 * sin(pi * min(1, u * 1.02)) - .02) for u in (.9, .7, .66, .45, .2)] + [(-sg * .05, z - .04)]; flaeche(t, P, .05, 'seiten', T3(0, -.1, 0)); t.kasten(sg * l * .45, -.13, z - .01, l * 1.05, .03, .03, 'silber', .001); t.dreh([(.07, -.02), (.07, .02)], 'silber', 8, T3(0, -.14, z) @ RX)
uhr(t, T3(0, 0, 2.62), .26); uhr(t, T3(0, 0, 2.62) @ RZ(pi), .26); fiale(t, 0, 0, 2.85, .05, .3, 'silber'); t.fertig(.8, 1)

# ---------- Zerbrich: Spiegelurne; Sprung: Zifferblatt am Boden (Radius 1,4) ----------
t = Teil('zerbrich'); t.dreh([(.22, 0), (.26, .05), (.16, .12), (.42, .42), (.44, .55), (.24, .74), (.22, .8), (.32, .86), (.3, .9)], 'stein', 8, None, False); [t.kugel(cos(a) * .4, sin(a) * .4, .48, .1, .1, .13, FARBE[k], 6, 4) for k, a in enumerate([q * pi / 2 + pi / 8 for q in range(4)])]; t.dreh([(.24, .85), (.001, .87)], 'seitenlicht', 8); t.fertig(.8, .6)
t = Teil('sprung'); t.dreh([(1.4, -.15), (1.4, .1), (1.3, .16), (1.16, .16), (1.14, .12)], 'silber', 24, None, False); t.dreh([(1.16, .11), (.001, .13)], 'blatt', 24); [t.kasten(0, .95, .12, .13 if k % 3 == 0 else .06, .24, .04, 'tinte', .005, RZ(k * pi / 6)) for k in range(12)]; [t.add([(-b, 0, .18), (0, -.15, .18), (b, 0, .18), (b * 1.6, l * .6, .18), (0, l, .18), (-b * 1.6, l * .6, .18)], [(0, 1, 2, 3, 4, 5)], 'glasr', False, RZ(a)) for a, l, b in ((.6, .6, .07), (-1.4, .85, .05))]; t.dreh([(.16, .13), (.14, .24), (.001, .28)], 'silber', 10); t.fertig(.85, .4)

# ---------- Deko: verlassener Glockenturm mit Büchern, Treppe und Uhr (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); t.dreh([(2.7, -.6), (2.7, .3), (2.4, .45), (2.4, .5)], 'stein2', 8, None, False, pi / 8)
for z, w, h, q in ((.4, 1.55, 4.0, .32), (4.4, 1.35, 3.0, .12)):
    for k in range(4): N = RZ(k * pi / 2); rahmen(t, w * .52, z, z + h * q, w * .48, .4, 'stein', N @ T3(0, -w, 0)); buntglas(t, w * .52, z + .2, z + h * q, N @ T3(0, -w + .05, 0), 3, k) if k != (1 if z < 1 else 3) else None; flaeche(t, [(-w, z + h * .75), (w, z + h * .75), (w, z + h), (-w, z + h)], .4, 'stein', N @ T3(0, -w, 0)); [flaeche(t, [(sx * w * .55, z + h * .66), (sx * w * 1.0, z + h * .4), (sx * w * 1.0, z + h * .8), (0, z + h * .8), (0, z + h * .78)], .36, 'stein', N @ T3(0, -w, 0)) for sx in (-1, 1)]
    t.kasten(0, 0, z + h - .08, w * 2 + .75, w * 2 + .75, .26, 'stein2', .06); [fiale(t, sx * (w + .18), sy * (w + .18), z + h + .15, .2, 1.6) for sx in (-1, 1) for sy in (-1, 1)]
for k in range(4): N = RZ(k * pi / 2); uhr(t, N @ T3(0, -1.2, 8.4), .8) if k < 3 else None; t.kasten(0, -1.0, 7.4, 2.0, .25, 2.0, 'stein', .05, N)
t.dreh([(1.75, 9.35), (1.55, 9.5), (.9, 10.9), (.001, 13.0)], 'schiefer', 4, None, False, pi / 4); fiale(t, 0, 0, 12.6, .1, 1.0, 'silber'); [buch(t, T3(cos(a) * r, sin(a) * r, .45 + .16 * (k % 3)) @ RZ(a * 3), .7, .5, .16, ('leder', 'leder2', 'leder3')[k % 3]) for k, (a, r) in enumerate(((-1.9, 2.0), (-1.85, 2.05), (-1.95, 2.0), (-1.1, 2.1), (-1.0, 2.05), (.4, 2.05)))]; [kerze(t, cos(a) * 2.2, sin(a) * 2.2, .45, h, .07) for a, h in ((-1.45, .5), (-1.55, .3), (-.75, .4), (.8, .5))]; rabe(t, T3(1.3, -1.7, 4.6) @ RZ(.4), 1.0); t.fertig(.6, 2)

# ---------- Siegel: zwei Strebepfeiler mit Buntglas, dazwischen die schwebende Monduhr ----------
t = Teil('siegel')
for sg in (-1, 1):
    N = T3(sg * 6.8, 0, 0); t.dreh([(2.6, -.6), (2.6, .35), (2.3, .5)], 'stein2', 8, N, False, pi / 8); rahmen(t, .95, .4, 4.6, .55, .9, 'stein', N, 7); buntglas(t, .95, .5, 4.6, N, 5, sg + 1); fiale(t, 0, 0, 7.1, .34, 3.0, 'stein', N); [(pfeiler(t, sx * 1.75, 0, .4, .3, 5.0, 'stein', N), fiale(t, sx * 1.75, 0, 5.4, .3, 2.2, 'stein', N)) for sx in (-1, 1)]; [kerze(t, sg * 6.8 + dx, -1.9 + .2 * abs(dx), .4, .7 + .4 * (k % 2), .1) for k, dx in enumerate((-1.2, -.8, -.4, .4, .8, 1.2))]
    for sy in (-.35, .35): t.rohr(bogen((sg * 6.0, sy, 6.6), (sg * 4.2, sy, 8.4), (sg * 3.0, sy, 9.3), (sg * 1.7, sy, 9.6), 10), [.24, .22, .2, .18, .17, .16, .15, .14, .13, .12, .1], 'stein2', 6)
    [t.kugel(sg * x, 0, z, .2, .5, .2, 'silber', 7, 5) for x, z in ((4.65, 7.95), (3.4, 8.95))]
uhr(t, T3(0, -.15, 9.7), 1.5); uhr(t, T3(0, .15, 9.7) @ RZ(pi), 1.5); t.sichel(0, 0, 9.7, 2.25, .22, 'silber'); fiale(t, 0, 0, 11.2, .14, 1.0, 'silber'); t.fertig(.65, 2.5)

# ---------- Wahrzeichen: Bibliotheksdom mit Strebebögen (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); [t.dreh([(r, z), (r, z + .4)], 'stein2', 8, None, False, pi / 8) or t.dreh([(r, z + .4), (r - .5, z + .4)], 'stein2', 8, None, False, pi / 8) for r, z in ((4.7, -.4), (4.3, 0), (3.9, .4))]
for k in range(8):
    N = RZ(k * pi / 4); rahmen(t, .72, .8, 3.9, .32, .5, 'stein', N @ T3(0, -2.55, 0), 6); buntglas(t, .72, 1.0, 3.9, N @ T3(0, -2.5, 0), 4, k); flaeche(t, [(-1.1, 5.0), (1.1, 5.0), (1.1, 6.2), (-1.1, 6.2)], .5, 'stein', N @ T3(0, -2.5, 0)); [flaeche(t, [(sx * .6, 4.9), (sx * 1.1, 4.0), (sx * 1.1, 5.1), (0, 5.3)], .45, 'stein', N @ T3(0, -2.5, 0)) for sx in (-1, 1)]
    M = RZ(k * pi / 4 + pi / 8); pfeiler(t, 0, -2.8, .7, .28, 5.6, 'stein', M); fiale(t, 0, -2.8, 6.3, .24, 1.7, 'stein', M); rahmen(t, .36, 7.0, 8.5, .24, .3, 'stein', N @ T3(0, -1.6, 0), 4); flaeche(t, spitz(.36, 7.0, 8.5, 4), .08, FARBE[k % 4], N @ T3(0, -1.55, 0))
    if k % 2: t.kasten(0, -4.0, .5, .5, .7, 3.4, 'stein', .06, M); fiale(t, 0, -4.0, 3.9, .26, 1.6, 'stein', M); t.rohr([tuple(M @ Vector(q)) for q in bogen((0, -4.0, 3.7), (0, -3.7, 5.2), (0, -2.8, 6.2), (0, -1.75, 7.6), 7)], .2, 'stein2', 5)
t.dreh([(2.9, 6.2), (2.9, 6.5), (1.75, 7.1), (1.6, 9.6), (2.0, 9.7), (2.0, 9.95), (1.5, 10.1)], 'stein2', 8, None, False, pi / 8); t.dreh([(1.75, 10.0), (1.2, 11.6), (.55, 14.2), (.001, 17.2)], 'schiefer', 8, None, False, pi / 8); fiale(t, 0, 0, 16.6, .14, 1.4, 'silber'); [uhr(t, RZ(k * pi / 2) @ T3(0, -1.75, 10.6), .78) for k in range(4)]; [buch(t, RZ(k * 1.05) @ T3(0, -3.4, 8.5 + 1.3 * (k % 3)) @ KX(.5) @ RZ(.3), .6, .8, .2, ('leder', 'samt', 'leder3')[k % 3], .5) for k in range(6)]
t.fertig(.65, 2)
# ---------- Altar: Lesepult unter Rabenflügeln (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); [t.dreh([(r, z), (r, z + .22), (r - .3, z + .22)], 'stein2', 8, None, False, pi / 8) for r, z in ((1.95, -.2), (1.6, .02), (1.25, .24))]; t.dreh([(.7, .45), (.4, .7), (.36, 1.5), (.75, 1.8), (.75, 1.95), (.001, 1.95)], 'stein', 8, None, False, pi / 8); buch(t, T3(0, 0, 1.98) @ KX(.18), .62, .85, .2, 'leder', .14)
for sx in (-1, 1): [t.add([(sx * .5, .55, .6), (sx * (1.0 + .2 * k), .5, 1.6 + .28 * k), (sx * (1.55 + .1 * k), .25 - .06 * k, 2.4 + .42 * k), (sx * (1.15 + .1 * k), .35, 1.9 + .35 * k)], [(0, 1, 2, 3)], 'silber' if k % 2 else 'eisen', False) for k in range(5)]; [kerze(t, sx * x, y, z, h, .06) for x, y, z, h in ((1.3, -.7, .24, .6), (1.05, -.95, .24, .4), (1.55, -.4, .24, .35))]
t.fertig(.7, 1)

# ---------- Schwebeinsel (Radius 1): Stück Straße mit Turmruine, Buch und Laterne ----------
t = Teil('insel'); t.dreh([(1.0, .1), (1.0, -.05), (.9, -.2), (.72, -.55), (.4, -.95), (.12, -1.4), (.001, -1.5)], 'inselstein', 11, None, False); t.dreh([(1.0, .1), (.001, .11)], 'inselpflaster', 11, None, False); [t.dreh([(.12, 0), (.001, -.6)], 'inselstein', 5, T3(cos(a) * .6, sin(a) * .6, -.45), False) for a in (.5, 2.0, 3.6, 5.0)]
rahmen(t, .2, .1, .42, .1, .14, 'inselstein', T3(-.35, .25, 0), 4); buntglas(t, .2, .12, .42, T3(-.35, .25, 0), 2); fiale(t, -.72, .25, .1, .08, .9, 'inselstein'); fiale(t, .02, .25, .1, .08, .7, 'inselstein'); buch(t, T3(.42, .0, .16) @ RZ(.5), .3, .42, .1, 'leder', .14); t.rohr(bogen((.55, .5, .1), (.55, .5, .8), (.55, .4, 1.0), (.4, .2, .85), 6), .018, 'eisen', 4); t.kugel(.4, .2, .76, .07, .07, .1, 'lampe', 6, 5); [kerze(t, x, y, .1, h, .03) for x, y, h in ((-.1, -.4, .2), (0, -.48, .13), (-.62, -.1, .16))]; t.fertig(1, 1)

# ---------- Horizont: Kathedralenstadt vor der Mondfinsternis (Breite 360 m) ----------
t = Teil('landmark'); N = T3(0, 95, 118) @ RX; t.dreh([(49, 0), (.001, 0)], 'fernmond', 40, N); t.dreh([(43, 2), (.001, 2)], 'fernschatten', 40, T3(5, 0, 3) @ N)
for r, b, k in ((62, 2.2, 0), (76, 1.4, 1)): t.dreh([(r, 0), (r + b, 0)], 'fernring', 48, N); [t.kasten(0, 95, r - 5, 1.6 if q % 3 else 3.2, 1, 5, 'fernring', .1, T3(0, 0, 118) @ KY(q * pi / 6)) for q in range(12)] if k == 0 else None
def turm(x, y, w, h, spitze, m='ferne'):
    t.kasten(x, y, -14, w, w, h + 14, m, .1); t.dreh([(w * .82, h), (w * .3, h + spitze * .4), (.001, h + spitze)], 'fern2', 4, T3(x, y, 0), False, pi / 4); [t.dreh([(w * .13, h - 3), (w * .13, h + 2), (.001, h + spitze * .4)], m, 4, T3(x + sx * w * .5, y - w * .45, 0), False, pi / 4) for sx in (-1, 1)]
    for r in range(int(h / 13)): zz = h - 11 - r * 13; q = w * .1; flaeche(t, [(x + a * w / 10, zz + b * w / 10) for a, b in spitz(1.1, 0, 3, 3)], .4, ('licht', 'licht2')[(r + int(abs(x))) % 2], T3(0, y - w * .5 - .3, 0))
for x, y, w, h, s in ((-16, 14, 13, 66, 40), (16, 14, 13, 66, 40), (-38, 8, 9, 40, 26), (38, 8, 9, 44, 28), (-58, 14, 12, 52, 30), (60, 14, 11, 36, 26), (-80, 8, 9, 30, 22), (80, 8, 10, 48, 32), (-101, 14, 12, 40, 26), (102, 14, 9, 28, 20), (-124, 10, 9, 24, 18), (126, 10, 11, 34, 26), (-148, 14, 8, 18, 14), (150, 14, 8, 20, 16)): turm(x, y, w, h, s)
t.kasten(0, 16, -14, 22, 12, 58, 'ferne', .1); t.add([(-11, 10, 44), (11, 10, 44), (0, 10, 64), (-11, 22, 44), (11, 22, 44), (0, 22, 64)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], 'fern2'); t.dreh([(7, 0), (.001, 0)], 'licht2', 20, T3(0, 9.4, 36) @ RX); [t.kasten(0, 9, 5.6, .7, .4, 3.0, 'fern2', .01, T3(0, 0, 36) @ KY(q * pi / 6)) for q in range(12)]; [t.kasten(0, 9, 0, .8, .4, l, 'fern2', .01, T3(0, 0, 36) @ KY(a)) for a, l in ((.6, 4), (-1.2, 6))]
for sx in (-1, 1): [t.kasten(sx * (27 + 21 * k), 15, -14, 20, 6, 30 - 2.5 * k, 'fern2', .2) for k in range(6)]; [t.rohr(bogen((sx * (22 + 22 * k), 10, 34 - 4 * k), (sx * (26 + 22 * k), 10, 40 - 4 * k), (sx * (30 + 22 * k), 10, 38 - 4 * k), (sx * (35 + 22 * k), 10, 26 - 4 * k), 6), 1.3, 'ferne', 4) for k in range(4)]
t.fertig(1, 1)
schreiben(ziel('noctaris'))
