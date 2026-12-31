"""Bausatz für den Siedegrund (Welt 39): schwarzer Basalt, Glutadern, Schwarze Raucher, Eisen, Tiefenschmiede.
   python3 tools/zotik-welten/siedegrund.py [ziel.glb]   Materialien: weltkit.js, Tabelle siedegrund."""
from formen_tiefe import *
klein_ab(.3)
def adern(t, x, y, z, r, n, m='glut'):
    for k in range(n): a = k * 2.4; t.rohr([(x + cos(a) * r * .3, y + sin(a) * r * .3, z + r * .2), (x + cos(a + .4) * r * .7, y + sin(a + .4) * r * .7, z + r * .5 * (k % 2 + .3)), (x + cos(a + .1) * r * 1.0, y + sin(a + .1) * r * 1.0, z + r * .1)], .05, m, 4)
def basalt(t, x, y, r, h, m='basalt', top='basalt2'):
    t.dreh([(r, 0), (r * .96, h * .9), (r * .8, h)], m, 6, T3(x, y, 0) @ RZ(rt.random()), False)
def schlot(t, h, r):
    t.dreh([(r * 2.2, -.3), (r * 1.6, h * .18), (r * 1.0, h * .6), (r * .7, h * .93), (r * .85, h)], 'schlot', 9, None, False)
    for k in range(7): a = k * .9; t.kasten(cos(a) * r * 1.1, sin(a) * r * 1.1, h * (.2 + .1 * k), r * .5, r * .4, r * .4, 'schlot2', .03, RZ(a))
    t.dreh([(r * .85, h), (r * .72, h + .1), (.001, h - .1)], 'glut', 9, None, False); adern(t, 0, 0, 0, r * 2, 5)

# ---------- Schlot (Schwarzer Raucher) ----------
t = Teil('schlot'); schlot(t, 6.5, 1.0); t.fertig(.6, 7)
# ---------- Tiefenschmiede: Esse mit Schlot, Esseglut ----------
t = Teil('esse'); t.kasten(0, 0, 0, 8, 3, 1.2, 'eisenstein', .1); t.kasten(0, 0, 1.2, 7, 2.6, 3.6, 'eisenstein', .12); t.dreh([(1.6, 4.8), (1.1, 6.6), (1.2, 10.5)], 'eisenstein', 8, T3(0, 0, 0), False)
t.kasten(0, -1.4, 1.4, 4.0, .14, 1.6, 'glut', .04); t.kasten(0, -1.45, 1.2, 4.4, .2, 2.0, 'dunkel', .04); t.dreh([(.9, 10.4), (.75, 10.6), (.001, 10.2)], 'glut', 8)
for k in range(5): t.kasten(-2.6 + k * 1.3, -1.45, 3.1, 1.0, .1, .2, 'eisen', .02)
t.fertig(.6, 11)
t = Teil('amboss'); t.kasten(0, 0, 0, 1.2, 1.2, 1.1, 'holzstumpf' if False else 'eisenstein', .08); t.kasten(0, 0, 1.1, 2.4, .9, .6, 'eisen', .06); t.rohr([(1.2, 0, 1.5), (2.2, 0, 1.55)], .22, 'eisen', 6); t.kasten(-.6, 0, 1.7, .8, .5, .12, 'glut', .02); t.fertig(.6, 2.2)
t = Teil('bank'); t.kasten(0, 0, .8, 3, 1.4, .2, 'eisenstein', .03); [t.kasten(sx, sy, 0, .2, .2, .8, 'eisen', .02) for sx in (-1.3, 1.3) for sy in (-.55, .55)]; t.kasten(.4, 0, 1.0, .6, .3, .12, 'glut', .02); t.fertig(.6, 1.2)
# ---------- Siedekessel: Becken mit Rand, Rohren, Glutsee ----------
t = Teil('kessel'); t.dreh([(5.8, 0), (5.6, 1.6), (4.6, 1.8), (4.6, 1.2)], 'eisenstein', 20, None, False); t.dreh([(4.6, 1.2), (.001, 1.3)], 'glutsee', 20, None, False)
for k in range(4): a = k * pi / 2 + .4; t.rohr([(cos(a) * 5.6, sin(a) * 5.6, .6), (cos(a) * 7.0, sin(a) * 7.0, 1.8), (cos(a) * 8.0, sin(a) * 8.0, .2)], .35, 'eisen', 7)
for k in range(8): a = k * .8; t.kugel(cos(a) * 5.7, sin(a) * 5.7, 1.65, .22, .22, .22, 'eisen', 6, 4)
t.fertig(.6, 2)
# ---------- Erz: schwarzer Fels mit Glutadern ----------
t = Teil('erz'); felsbrocken(t, 0, 0, 1.1, 1.6, 'basalt', 12, 6, .3); adern(t, 0, 0, .2, 1.3, 5); [t.kristall(cos(k * 2.1) * .7, sin(k * 2.1) * .7, .5, .2, .7, 'glut', 5, .4, k) for k in range(3)]; t.fertig(.6, 2)
# ---------- Wrack: Eisenschiff, schräg ----------
t = Teil('wrack')
for k in range(9): u = k / 8; w = 1.6 * sin(pi * (.12 + .88 * u)) ** .7 + .2; t.kasten(-7 + 14 * u, 0, 0 + 1.0 * u ** 3, 1.7, w * 2, 3.0, 'eisenrumpf', .08)
t.kasten(0, 0, 3.0, 13, 2.4, .25, 'eisen', .04); t.rohr([(-1, 0, 3), (-1, 0, 11)], .35, 'eisen', 8); t.rohr([(-1, -2.4, 9), (-1, 2.4, 9)], .2, 'eisen', 6); t.kasten(3.5, 0, 3.2, 2.4, 1.6, 1.4, 'eisenrumpf', .06)
for k in range(6): t.kugel(-5 + k * 2, -1.2, 2.3, .38, .3, .38, 'rost', 6, 4)
adern(t, 0, 0, 3.2, 2.5, 4); t.fertig(.6, 12)
# ---------- Kamin: Basaltring um ein glühendes Loch ----------
t = Teil('kamin'); [basalt(t, cos(a) * 5.6, sin(a) * 5.6, 1.15, 4 + (k % 3) * 1.6) for k, a in enumerate([k * 2 * pi / 10 for k in range(10)])]
t.dreh([(5.0, 0), (4.4, .1), (.001, .15)], 'glutsee', 16, None, False); t.dreh([(5.1, .2), (4.5, .3)], 'glut', 16, None, False)
for k in range(8): a = k * .8 + .3; t.rohr([(cos(a) * 4, sin(a) * 4, .2), (cos(a) * 3, sin(a) * 3, 2.6 + (k % 3)), (cos(a) * 2, sin(a) * 2, .4)], .12, 'glut', 4)
t.fertig(.6, 7)
# ---------- Kette (Brücke), Schrott ----------
t = Teil('kette')
for k in range(6): M = T3(-6 + k * 2.4, 0, 0) @ KX(pi / 2 if k % 2 else 0); t.kasten(0, 0, .1, 2, 2.2, .5, 'eisen', .12); t.kasten(0, 0, .6, 1.3, 1.2, .1, 'dunkel', .02)
t.fertig(.6, 1)
t = Teil('schrott'); felsbrocken(t, 0, 0, 1.4, 1.5, 'schlacke', 12, 6, .45); t.kasten(.8, .4, .8, 1.6, .2, 1.2, 'eisen', .04, RZ(.5)); t.rohr([(-.6, -.4, 1.1), (-.2, -.2, 2.2), (.5, -.3, 1.7)], .12, 'eisen', 5); t.fertig(.6, 2.2)
t = Teil('laterne'); t.dreh([(.35, 0), (.28, .15), (.08, .3), (.07, 2.7)], 'eisen', 8, None, False); t.kugel(0, 0, 2.95, .3, .3, .36, 'glut', 8, 6); t.fertig(.6, 3.3)
# ---------- Streuteile: Röhrenwürmer, Glutkoralle, Schlacke, Basalt ----------
t = Teil('roehrenwurm')
for k in range(8): a = k * 2.1; r = .1 + .04 * (k % 3); h = 1.4 + .4 * (k % 4); t.dreh([(r, 0), (r * .9, h * .8), (r * 1.1, h)], 'wurmrohr', 8, T3(cos(a) * .45, sin(a) * .45, 0) @ KY(.14 * (k % 3 - 1)), False); t.kugel(cos(a) * .45, sin(a) * .45, h, r * 1.5, r * 1.5, r * .4, 'wurmrot', 7, 4)
t.fertig(.6, 2)
t = Teil('glutkoralle')
for k in range(4): a = k * 1.6; koralle(t, cos(a) * .5, sin(a) * .5, 0, 1.7 + .4 * (k % 2), 'basalt2', 3, None, 'glut')
t.fertig(.6, 2)
t = Teil('schlacke'); felsbrocken(t, 0, 0, .8, .8, 'schlacke', 10, 5, .45); adern(t, 0, 0, 0, .9, 3); t.fertig(.6, .9)
t = Teil('basaltgruppe')
for k, (x, y, r, h) in enumerate(((0, 0, .7, 3.2), (1.2, .3, .6, 2.2), (-.9, .9, .55, 1.6), (.4, -1.1, .5, 1.1))): basalt(t, x, y, r, h)
t.fertig(.6, 3.5)
t = Teil('fels'); felsbrocken(t, 0, 0, 1.6, 1.9, 'basalt', 14, 7, .3); adern(t, 0, 0, .1, 1.5, 4); t.fertig(.6, 2.2)
t = Teil('fels2'); felsbrocken(t, 0, 0, 1.0, 1.2, 'basalt', 12, 6, .3); t.fertig(.6, 1.4)
schreiben(ziel('siedegrund'))
