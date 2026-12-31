"""Bausatz für das Archiv der Tiefe (Welt 38): Perlmutt, blau leuchtende Runentafeln, Lichtkristalle, Muschelkuppel.
   python3 tools/zotik-welten/archiv.py [ziel.glb]   Materialien: weltkit.js, Tabelle archiv."""
from formen_tiefe import *
klein_ab(.3)
def runen(t, M, w, h, n, m='runen'):
    for k in range(n): t.kasten(0, -.03, h * (k + .6) / (n + .4), w * (.55 + .3 * ((k * 5) % 3) / 3), .04, h / (n + .4) * .3, m, .01, M)
def tafel(t, w, h, d, glut='runen', n=5, M=I4):
    t.kasten(0, 0, 0, w * 1.3, d * 2.2, .25, 'sockel', .05, M); t.kasten(0, 0, .25, w, d, h, 'tafelstein', .06, M)
    t.dreh([(w * .5, h + .25), (w * .5, h + .25 + .01)], 'perlmutt', 3, M) if False else None
    t.kasten(0, 0, h + .25, w * 1.08, d * 1.2, .16, 'perlmutt', .04, M); runen(t, M @ T3(0, -d * .5, .25), w * .8, h * .85, n, glut)
def kristall(t, n, r, h, s=1.0): kristallbuendel(t, n, r, h, 'lichtkristall', s)

# ---------- Pforte: Perlmuttring, zwei Pfeiler mit Runen ----------
t = Teil('pforte'); t.rohr([(cos(a) * 5.4, -.1, 6.2 + sin(a) * 5.4) for a in [k * 2 * pi / 36 for k in range(37)]], .55, 'perlmutt', 8)
t.rohr([(cos(a) * 4.7, -.1, 6.2 + sin(a) * 4.7) for a in [k * 2 * pi / 36 for k in range(37)]], .12, 'runen', 5)
for k in range(12): a = k * pi / 6; t.kristall(cos(a) * 5.4, -.1, 6.2 + sin(a) * 5.4, .22, .9, 'lichtkristall', 5, pi / 2 - a if False else 0, a)
for s in (-1, 1): saeule(t, T3(s * 5.8, 0, 0), 3.4, .8, 'tafelstein', 'schlicht', 'perlmutt'); runen(t, T3(s * 5.8, -.82, .4), 1.0, 2.4, 4)
t.fertig(.7, 10)

# ---------- Tafeln: stehende Stelen mit Runenzeilen (drei Höhen) ----------
for i, (h, n) in enumerate(((3.2, 4), (3.7, 5), (4.2, 6))): t = Teil('tafel' if i == 0 else 'tafel%d' % (i + 1)); tafel(t, 1.8, h, .3, 'runen', n); t.fertig(.7, h + .5)
# ---------- Tafel der Acht: acht hohe Stelen im Kreis, vier leuchten, vier verwischt ----------
t = Teil('acht'); t.dreh([(7.8, 0), (7.6, .25), (2.4, .3), (2.0, .5)], 'sockel', 24, None, False)
for k in range(8): a = k * pi / 4; M = T3(cos(a) * 6.4, sin(a) * 6.4, .3) @ RZ(a + pi / 2); tafel(t, 1.6, 4.4, .35, 'runen' if k < 4 else 'runen2', 6, M)
t.kugel(0, 0, 1.1, .8, .8, .8, 'lichtkristall', 12, 8); kristall(t, 5, .25, 1.4, .5); t.fertig(.7, 5)
# ---------- Lesekuppel: Muschelkuppel auf sechs Säulen, Leuchtstein ----------
t = Teil('kuppel')
for k in range(6): a = k * pi / 3; saeule(t, T3(cos(a) * 5.2, sin(a) * 5.2, 0), 4.6, .5, 'tafelstein', 'schlicht', 'perlmutt')
for r in range(3):
    for k in range(10 - r * 2): a = (k + .5 * r) * 2 * pi / (10 - r * 2); muschel(t, T3(0, 0, 4.7 + r * 1.2) @ RZ(a) @ T3(0, 0, 0) @ KX(-.6 + r * .1) @ T3(0, 0, 0), 4.2 - r * 1.1, 'perlmutt', .55, 6, .2, 'blaumuschel', 3)
t.dreh([(1.0, 0), (.6, .8), (.8, 1.2)], 'sockel', 10, None, False); t.kugel(0, 0, 1.9, .65, .65, .65, 'lichtkristall', 10, 8); perle(t, 0, 0, 7.2, .5)
t.fertig(.7, 8)
# ---------- Lilie (Lichtlilie), Schreibtisch, Schlund, Laterne ----------
t = Teil('lilie'); t.rohr([(0, 0, 0), (.1, 0, .9), (0, 0, 1.6)], .045, 'stiel', 4); bluete(t, T3(0, 0, 1.6), .62, 'lilie', 7, 'lichtkristall', .7, 3); t.fertig(.8, 2)
t = Teil('schreibtisch'); t.kasten(0, 0, 0, 3, 1.5, 1.1, 'holz', .05); t.kasten(0, 0, 1.1, 3.2, 1.6, .1, 'perlmutt', .02); t.kasten(0, .1, 1.2, 1.6, .9, .06, 'papier', .01, RX if False else I4); t.kugel(1.1, 0, 1.45, .28, .28, .28, 'lampe', 8, 6)
for s in (-1, 1): t.kasten(s * 1.4, 0, 0, .2, 1.3, 1.1, 'holz', .03)
t.fertig(.7, 2)
t = Teil('schlund'); t.dreh([(4.6, 0), (4.4, .45), (3.8, .6), (3.6, .1)], 'sockel', 20, None, False); t.dreh([(3.6, .1), (.001, .1)], 'tiefe', 20, None, False); [t.kristall(cos(k * 1.05) * 4.3, sin(k * 1.05) * 4.3, .5, .2, .9, 'lichtkristall', 5, 0, k) for k in range(6)]; t.fertig(.7, 1.5)
t = Teil('laterne'); t.dreh([(.35, 0), (.28, .15), (.08, .3), (.07, 2.7)], 'perlmutt', 8, None, False); t.kugel(0, 0, 2.95, .32, .32, .4, 'lichtkristall', 8, 6); t.fertig(.7, 3.3)
# ---------- Streuteile: Tangwald, Perlkoralle, Perlmuschel, Fels ----------
t = Teil('tang')
for k in range(7): tang(t, cos(k * 2.4) * .5, sin(k * 2.4) * .5, 0, 3.2 + (k % 3), 'tang', 7, .22, k)
perle(t, .2, .2, 2.4, .12); t.fertig(.7, 5)
t = Teil('perlkoralle')
for k in range(4): a = k * 1.6; koralle(t, cos(a) * .5, sin(a) * .5, 0, 1.6 + .5 * (k % 2), 'perlkoralle', 3, None, 'lichtkristall')
t.fertig(.7, 2)
t = Teil('perlmuschel'); muschel(t, T3(0, 0, .15) @ KX(-.7), 1.0, 'perlmutt', 1.2, 8, .3, 'blaumuschel', 4); perle(t, 0, -.3, .5, .2); t.fertig(.7, 1)
t = Teil('fels'); felsbrocken(t, 0, 0, 1.5, 1.9, 'tafelstein', 14, 7, .28); felsbrocken(t, 1.1, .3, .6, .8, 'tafelstein', 10, 5, .3); kristall(t, 3, .18, 1.0, .8); t.fertig(.7, 2.2)
t = Teil('fels2'); felsbrocken(t, 0, 0, 1.0, 1.2, 'tafelstein', 12, 6, .3); t.fertig(.7, 1.4)
schreiben(ziel('archiv'))
