"""Bausatz für das Camp (Lagerfeuer der Weltenreisenden, Welt 13): Zelte, Feuerstelle mit Kessel, Sitzstämme, Vorräte, Laternenpfahl, Wimpel, Weltenstein, Holztor.
   python3 tools/zotik-welten/lager.py [ziel.glb]   (pip install bpy)
   Materialnamen (stoff, stoff2, holz, rinde, seil, eisen, kupfer, stein, glut, glas, kristall, dunkel, rot, gruen, leder) ersetzt das Spiel durch seine Oberflächen (weltkit.js, EIGEN.lager).
   Front der Zelte zeigt nach +x. Maße in Metern, z oben."""
from bausatz import *
ZIEL = ziel('lager')
def quad(t, a, b, c, d, m, col=1.0): t.add([a, b, c, d], [(0, 1, 2, 3)], m, False, None, col)
def lerp(a, b, u): return tuple(a[i] + (b[i] - a[i]) * u for i in range(3))
def band(t, a, b, c, d, v0, v1, m):   # Teilstück einer schrägen Bahn (a-b unten, d-c oben)
    quad(t, lerp(a, d, v0), lerp(b, c, v0), lerp(b, c, v1), lerp(a, d, v1), m)

# ---------- Zelt: Spitzzelt mit Firstbalken, Saumstreifen, offenem Eingang, Abspannseilen und Heringen ----------
def zelt(name, L, W, H, f):
    t = Teil(name); l, w = L / 2, W / 2; ol = .14
    A = (-l, -w, 0); B = (l, -w, 0); C = (l, w, 0); D = (-l, w, 0); RA = (-l - ol, 0, H); RB = (l + ol, 0, H)
    t.kasten(0, 0, 0, L + .3, W + .3, .05, 'stoff2', .01)   # Boden
    for s, (p, q) in ((-1, (A, B)), (1, (D, C))):   # zwei Dachbahnen mit Saumstreifen und Falten
        r0 = (-l - ol, s * .02, H); r1 = (l + ol, s * .02, H)
        for k in range(6):
            u0, u1 = k / 6, (k + 1) / 6; m = 'stoff' if k % 2 == 0 else 'stoff'; sag = .045 if k % 2 else 0
            quad(t, lerp(p, q, u0), lerp(p, q, u1), lerp(r1, r0, 1 - u1 if False else 0) if False else tuple(lerp(p, q, u1)[i] + (lerp(r0, r1, u1)[i] - lerp(p, q, u1)[i]) * .86 for i in range(3)), tuple(lerp(p, q, u0)[i] + (lerp(r0, r1, u0)[i] - lerp(p, q, u0)[i]) * .86 for i in range(3)), m, 1 - sag * 3)
            quad(t, tuple(lerp(p, q, u0)[i] + (lerp(r0, r1, u0)[i] - lerp(p, q, u0)[i]) * .86 for i in range(3)), tuple(lerp(p, q, u1)[i] + (lerp(r0, r1, u1)[i] - lerp(p, q, u1)[i]) * .86 for i in range(3)), lerp(r1, r1, 0) if False else lerp(lerp(p, q, u1), lerp(r0, r1, u1), 1), lerp(lerp(p, q, u0), lerp(r0, r1, u0), 1), 'stoff2' if k % 2 == 0 else 'stoff', 1)
        t.add([lerp(p, q, 0), lerp(p, q, 1), (l, s * (w + .02), .1), (-l, s * (w + .02), .1)], [(0, 1, 2, 3)], 'stoff2', False)
    # Rückwand (Dreieck) und Front mit Eingangsöffnung und zwei zurückgeschlagenen Klappen
    t.add([A, D, RA], [(0, 1, 2)], 'stoff', False)
    t.add([(l, -w, 0), (l, w, 0), RB], [(1, 0, 2)], 'dunkel', False)
    o = w * .52; hh = H * .78
    t.add([(l + .005, -w, 0), (l + .005, -o, 0), (l + .005, -o * .05, hh), RB, (l + .005, 0, H)], [(0, 1, 2, 3)], 'stoff', False)
    t.add([(l + .005, w, 0), (l + .005, o, 0), (l + .005, o * .05, hh), RB], [(1, 0, 2, 3)], 'stoff', False)
    t.add([(l + .02, -o, 0), (l + .02, -o * .05, hh), (l + .3, -o * 1.35, .04)], [(0, 1, 2)], 'stoff2', False)
    t.add([(l + .02, o, 0), (l + .02, o * .05, hh), (l + .3, o * 1.35, .04)], [(1, 0, 2)], 'stoff2', False)
    # Firstbalken und Giebelstangen
    t.rohr([(-l - .35, 0, H + .03), (l + .35, 0, H + .03)], .045, 'holz', 8)
    for s in (-1, 1): t.rohr([(s * (l + .14), 0, 0), (s * (l + .14), 0, H + .1)], .05, 'holz', 8)
    t.kugel(l + .38, 0, H + .03, .07, .07, .07, 'holz', 8, 6); t.kugel(-l - .38, 0, H + .03, .07, .07, .07, 'holz', 8, 6)
    # Abspannseile und Heringe an den Ecken
    for sx in (-1, 1):
        for sy in (-1, 1):
            P = (sx * (l + .55), sy * (w + .85), 0)
            t.rohr([(sx * (l + .14), 0, H * .9), (sx * (l + .3), sy * (w * .9), H * .35), P[:2] + (.1,)], .014, 'seil', 5)
            t.rohr([(P[0], P[1], .03), (P[0] + sx * .05, P[1] + sy * .05, .3)], .025, 'holz', 5)
    if f.get('wimpel'):   # Wimpel an der Spitze
        t.rohr([(-l - .35, 0, H + .1), (-l - .35, 0, H + .75)], .018, 'holz', 5)
        t.add([(-l - .35, .0, H + .72), (-l - .35, .0, H + .5), (-l - .35, -.5, H + .6)], [(0, 1, 2)], f['wimpel'], False)
    if f.get('streifen'):
        for z0 in (.25, .5): pass
    if f.get('lichtband'):   # Laternenband über dem Eingang
        for k in range(5): t.kugel(l + .12, -o + (k + .5) * o * 2 / 5, hh * .86 + .1 * sin(k * 1.4), .05, .05, .05, 'glas', 8, 6)
    t.fertig(.6, H)
zelt('zelt', 3.4, 2.6, 2.1, {'wimpel': 'rot', 'lichtband': 1})
zelt('zelt2', 2.6, 2.2, 1.8, {'wimpel': 'gruen'})

# ---------- Rundzelt: Kuppel mit Mittelmast, Bahnen, Saum, Eingangsklappe und Fahne ----------
t = Teil('zelt3'); R = 1.8; Hm = 2.6; N = 12
for i in range(N):
    a0, a1 = 2 * pi * i / N, 2 * pi * (i + 1) / N; m = 'stoff' if i % 2 == 0 else 'stoff2'
    if i == 0: continue
    pf = lambda r, z, a: (cos(a) * r, sin(a) * r, z)
    t.add([pf(R, .0, a0), pf(R, 0, a1), pf(R * .92, 1.1, a1), pf(R * .92, 1.1, a0)], [(0, 1, 2, 3)], m, False)
    t.add([pf(R * .92, 1.1, a0), pf(R * .92, 1.1, a1), pf(.1, Hm, a1), pf(.1, Hm, a0)], [(0, 1, 2, 3)], m, False)
a0, a1 = 0, 2 * pi / N   # Eingang: dunkle Öffnung
t.add([(R, 0, 0), (R * cos(a1), R * sin(a1), 0), (R * .92 * cos(a1), R * .92 * sin(a1), 1.5), (R * .92, 0, 1.5)], [(0, 1, 2, 3)], 'dunkel', False)
t.dreh([(R + .05, 0), (R + .05, .06), (R * .92 + .03, 1.1), (R * .9, 1.12)], 'stoff2', N, None, False)
t.rohr([(0, 0, 0), (0, 0, Hm + .6)], .06, 'holz', 8); t.kugel(0, 0, Hm + .65, .09, .09, .09, 'gold' if False else 'holz', 8, 6)
t.add([(0, .0, Hm + .55), (0, 0, Hm + .25), (.0, -.7, Hm + .4)], [(0, 1, 2)], 'rot', False)
t.dreh([(R + .5, 0), (R + .5, .02)], 'stoff2', 16, None, False)
for i in range(N):
    a = 2 * pi * (i + .5) / N; t.rohr([(cos(a) * R * .3, sin(a) * R * .3, Hm - .1), (cos(a) * (R + .6), sin(a) * (R + .6), .08)], .012, 'seil', 4)
    t.rohr([(cos(a) * (R + .6), sin(a) * (R + .6), .0), (cos(a) * (R + .64), sin(a) * (R + .64), .26)], .02, 'holz', 5)
t.fertig(.6, Hm)

# ---------- Feuerstelle: Steinring, Holzscheite, Glutbett, Aschefleck ----------
t = Teil('feuerstelle')
t.dreh([(1.55, 0), (1.55, .005), (.85, .005)], 'dunkel', 24, None, False)
for i in range(11):
    a = 2 * pi * i / 11 + .1; r = 1.0; s = .26 + .05 * (i % 3)
    t.kugel(cos(a) * r, sin(a) * r, s * .45, s, s * .85, s * .7, 'stein', 8, 6, .75 + .08 * (i % 3))
t.dreh([(.78, .04), (.7, .1), (0.001, .12)], 'glut', 16, None, False)
for i in range(6):
    a = i * 1.05; M = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.28, 0, .16)) @ Matrix.Rotation(.55, 4, 'Y')
    t.dreh([(.07, -.5), (.075, -.45), (.075, .45), (.06, .5)], 'rinde', 7, M, False)
t.fertig(.7, .6)

# ---------- Kochgestell: Dreibein, Kessel, Löffel ----------
t = Teil('kessel')
for i in range(3):
    a = i * 2 * pi / 3 + .4; t.rohr([(cos(a) * 1.0, sin(a) * 1.0, 0), (cos(a) * .12, sin(a) * .12, 2.0)], .035, 'holz', 6)
t.rohr([(-.08, 0, 1.95), (.08, 0, 1.95)], .045, 'eisen', 6)
t.rohr([(0, 0, 1.95), (0, 0, 1.55)], .014, 'eisen', 5); t.rohr([(0, 0, 1.55), (0, 0, 1.2)], .012, 'eisen', 5)
t.dreh([(.0, .72), (.3, .72), (.36, .85), (.4, 1.02), (.36, 1.18), (.3, 1.22), (.34, 1.25), (.3, 1.26), (.26, 1.22)], 'eisen', 14)
t.dreh([(.3, 1.2), (0.001, 1.2)], 'kupfer', 14, None, False)
t.dreh([(.0, 1.16), (.26, 1.16)], 'glut', 12, None, False)
t.rohr(bogen((.32, 0, 1.22), (.32, 0, 1.58), (-.32, 0, 1.58), (-.32, 0, 1.22), 9), .014, 'eisen', 5)
t.fertig(.7, 2)

# ---------- Sitzstamm: liegender Baumstamm mit Jahresringen und Astansatz ----------
t = Teil('stamm'); M = Matrix.Rotation(pi / 2, 4, 'X') @ Matrix.Rotation(pi / 2, 4, 'Y')
t.dreh([(.0, -1.2), (.26, -1.2), (.28, -1.16), (.3, -.5), (.3, .5), (.28, 1.16), (.26, 1.2), (.0, 1.2)], 'rinde', 10, Matrix.Translation((0, 0, .3)) @ Matrix.Rotation(pi / 2, 4, 'Y'), False)
for s in (-1, 1): t.dreh([(.0, s * 1.201), (.2, s * 1.201), (.2, s * 1.2)], 'holz', 10, Matrix.Translation((0, 0, .3)) @ Matrix.Rotation(pi / 2, 4, 'Y'), False)
t.rohr([(.2, .22, .52), (.28, .45, .78)], .04, 'rinde', 5); t.kugel(-.6, -.28, .12, .13, .1, .08, 'stein', 7, 5)
t.fertig(.7, .6)

# ---------- Vorräte: Fass, zwei Kisten, Sack, Brotlaib ----------
t = Teil('vorrat')
t.dreh([(.34, 0), (.38, .12), (.42, .46), (.38, .8), (.34, .88), (.0, .88)], 'holz', 14)
for z in (.14, .44, .74): t.dreh([(.37 + .03 * sin(pi * z / .9), z - .02), (.37 + .03 * sin(pi * z / .9), z + .02)], 'eisen', 14, None, False)
t.kasten(.95, .05, 0, .8, .6, .5, 'holz', .02); t.kasten(.95, .05, .5, .86, .66, .06, 'holz', .015); t.kasten(1.0, -.15, .56, .55, .45, .4, 'holz', .02)
t.rohr([(1.0, -.15, .5), (1.12, .01, .62)], .02, 'seil', 4)
t.kugel(-.55, .55, .28, .3, .27, .34, 'leder', 10, 7); t.rohr([(-.55, .55, .55), (-.5, .55, .66)], .05, 'seil', 6)
t.kugel(.0, 0, 0, 0, 0, 0, 'holz', 3, 2) if False else None
t.fertig(.65, .9)

# ---------- Holzstapel mit Beil im Hackklotz ----------
t = Teil('holz')
for k in range(3):
    for i in range(4 - k): t.dreh([(.0, -.55), (.09, -.55), (.09, .55), (.0, .55)], 'rinde', 7, Matrix.Translation(((i - (3 - k) / 2 + .5) * .2, 0, .1 + k * .17)) @ Matrix.Rotation(pi / 2, 4, 'X'), False)
for x in (-.5, .5): t.rohr([(x, -.5, 0), (x, -.5, .8)], .04, 'holz', 6); t.rohr([(x, .5, 0), (x, .5, .8)], .04, 'holz', 6)
t.dreh([(.0, 0), (.3, 0), (.3, .42), (.0, .42)], 'rinde', 12, Matrix.Translation((1.0, .1, 0)), False)
t.rohr([(1.0, .1, .42), (1.05, .1, .92)], .028, 'holz', 5); t.kasten(1.05, .1, .86, .06, .1, .12, 'eisen', .01)
t.fertig(.7, .95)

# ---------- Laternenpfahl mit Haken und Glaslaterne ----------
t = Teil('laterne')
t.dreh([(.12, 0), (.1, .1), (.05, .2), (.05, 2.1), (.07, 2.14), (.001, 2.2)], 'holz', 8)
t.rohr(bogen((0, 0, 2.0), (.15, 0, 2.3), (.5, 0, 2.3), (.55, 0, 2.05), 8), .024, 'eisen', 6)
t.rohr([(.55, 0, 2.05), (.55, 0, 1.92)], .012, 'eisen', 4)
X = Matrix.Translation((.55, 0, 0)); t.dreh([(.0, 1.66), (.12, 1.7), (.14, 1.74), (.16, 1.82), (.0, 1.9)], 'eisen', 6, X, False); t.dreh([(.13, 1.74), (.15, 1.8), (.12, 1.7)], 'glas', 6, X, False)
t.dreh([(.0, 1.66), (.12, 1.68), (.15, 1.78), (.12, 1.9), (.0, 1.92)], 'glas', 6, X, False)
t.fertig(.75, 2.2)

# ---------- Wimpelstange mit Weltenreise-Flaggen ----------
t = Teil('wimpel')
t.dreh([(.1, 0), (.07, .1), (.04, .3), (.04, 3.6), (.001, 3.7)], 'holz', 8); t.kugel(0, 0, 3.72, .08, .08, .08, 'holz', 8, 6)
for i, m in enumerate(('rot', 'stoff', 'gruen', 'stoff2')):
    z = 3.45 - i * .5; t.add([(0, 0, z), (0, 0, z - .34), (.75 - i * .06, -.02, z - .17)], [(0, 1, 2)], m, False)
t.rohr([(0, 0, 3.55), (.6, 0, 3.45), (.5, 0, 3.0)], .006, 'seil', 4)
t.fertig(.75, 3.7)

# ---------- Schlafrolle mit Decke und Kissen ----------
t = Teil('schlaf')
t.kasten(0, 0, 0, 1.9, .82, .06, 'stoff2', .02); t.kasten(.05, 0, .06, 1.65, .72, .1, 'stoff', .04); t.kugel(-.75, 0, .2, .26, .25, .1, 'stoff2', 10, 6); t.dreh([(.0, 0), (.14, 0), (.14, .8), (.0, .8)], 'stoff', 8, Matrix.Translation((.2, -.42, .18)) @ Matrix.Rotation(pi / 2, 4, 'X'), False)
t.fertig(.7, .3)

# ---------- Weltenstein: Steinsäule mit Kristall, Rundsockel und Runenringen ----------
t = Teil('weltenstein')
t.dreh([(1.4, 0), (1.4, .12), (1.25, .2), (.001, .2)], 'stein', 18); t.dreh([(.85, .2), (.85, .34), (.001, .34)], 'stein', 12, None, False)
for i in range(6):
    a = i * pi / 3; t.kasten(cos(a) * .72, sin(a) * .72, .34, .3, .3, .2 + .08 * (i % 3), 'stein', .04, Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.72, 0, 0)) @ Matrix.Rotation(-a, 4, 'Z') if False else None)
t.kasten(0, 0, .34, .7, .7, 1.4, 'stein', .06); t.kasten(0, 0, 1.74, .56, .56, .12, 'gold' if False else 'eisen', .02)
t.dreh([(.0, 1.86), (.26, 2.1), (.3, 2.5), (.001, 3.0)], 'kristall', 6, None, False, .3)
for i, s in enumerate((.32, .24, .2)): t.kristall(cos(i * 2.1) * .5, sin(i * 2.1) * .5, .34, .09, .5 + .15 * i, 'kristall', 5, .25)
for z in (.7, 1.1): t.dreh([(.37, z), (.37, z + .03)], 'kristall', 4, None, False, pi / 4)
t.fertig(.7, 3.0)

# ---------- Holztor am Pfad: zwei Pfosten mit Querbalken und Schild ----------
t = Teil('tor')
for sx in (-1, 1):
    t.dreh([(.17, 0), (.15, .12), (.12, .3), (.12, 2.4), (.16, 2.46), (.001, 2.55)], 'holz', 8, Matrix.Translation((sx * 1.9, 0, 0)))
t.kasten(0, 0, 2.15, 4.2, .2, .22, 'holz', .03); t.kasten(0, 0, 1.62, 3.8, .14, .14, 'holz', .02)
t.kasten(0, .0, 1.1, 1.4, .06, .46, 'holz', .02, Matrix.Translation((0, .0, 0)))
t.rohr([(-.5, 0, 1.56), (-.5, 0, 1.4)], .012, 'seil', 4); t.rohr([(.5, 0, 1.56), (.5, 0, 1.4)], .012, 'seil', 4)
t.kugel(-1.9, 0, 2.62, .12, .12, .12, 'glas', 8, 6)
for sx in (-1, 1): t.kristall(sx * 1.9, .0, 2.5, .05, .0001, 'eisen', 3)
t.fertig(.7, 2.6)
schreiben(ZIEL)
