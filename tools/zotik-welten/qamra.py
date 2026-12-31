"""Bausatz für Qamra-Delta (Welt 37): Sandstein mit Lotussäulen, Obelisk, Sonnentempel, Schilfboote, Amphoren, Schilf.
   python3 tools/zotik-welten/qamra.py [ziel.glb]   Materialien: weltkit.js, Tabelle qamra. Blender: z oben, Blickrichtung des Teils nach -y (im Spiel +z)."""
from formen_tiefe import *
klein_ab(.3)
def glyphen(t, M, w, h, n, m='hiero'):
    for k in range(n): t.kasten(0, -.02, h * (k + .5) / n, w * (.5 + .3 * ((k * 7) % 3) / 3), .05, h / n * .32, m, .01, M)

# ---------- Das Flutor: zwei Lotussäulen, ein halber Sturz, Sonnenscheibe ----------
t = Teil('flutor'); saeule(t, T3(-4.2, 0, 0), 8.4, 1.0, 'sand', 'lotus', 'gold'); saeule(t, T3(4.2, 0, 0), 8.4, 1.0, 'sand', 'lotus', 'gold', .34)
t.kasten(-2.4, 0, 9.4, 4.6, 2.2, 1.0, 'sand2', .1); t.kasten(-2.4, -1.12, 9.65, 4.2, .1, .4, 'gold', .02); t.kasten(2.7, 1.5, 0, 1.6, 1.2, 1.1, 'sand2', .05, RZ(.5)); t.kasten(3.4, -1.5, 0, 2.2, 1.2, .8, 'sand', .05, RZ(-.3))
t.rohr([(cos(a) * 1.9, -.2, 7.3 + sin(a) * 1.9) for a in [k * pi / 12 for k in range(25)]], .16, 'gold', 6); t.kugel(0, -.2, 7.3, 1.35, .08, 1.35, 'sonne', 14, 8)
for k in range(12): a = k * pi / 6; t.rohr([(cos(a) * 1.5, -.28, 7.3 + sin(a) * 1.5), (cos(a) * 2.3, -.28, 7.3 + sin(a) * 2.3)], .05, 'gold', 4)
t.fertig(.7, 9)

# ---------- Sonnentempel: drei Stufen, sechs Säulen, Nische mit Spiegelsplitter, Stufen zum Wasserlicht ----------
t = Teil('tempel')
for i in range(3): s = 12 - i * 2.6; t.kasten(0, 0, i * .5, s, s, .5, 'sand' if i % 2 else 'sand2', .06)
for k in range(6): a = k * pi / 3; saeule(t, T3(cos(a) * 4.4, sin(a) * 4.4, 1.5), 5.4 if k != 2 else 3.2, .6, 'sand', 'lotus', 'gold', 0 if k != 2 else .1)
t.kasten(0, 3.7, 1.5, 4.4, .8, 4.6, 'sand2', .1); t.kasten(0, 3.28, 2.3, 2.1, .1, 3.2, 'dunkel', .02); t.rohr([(cos(a) * 1.3, 3.2, 3.9 + sin(a) * 1.3) for a in [k * pi / 10 for k in range(21)]], .09, 'gold', 5)
t.kugel(0, 0, 1.9, .5, .5, .5, 'sonne', 10, 7); glyphen(t, T3(0, 4.1, 1.5), 3.6, 4.2, 5)
t.fertig(.7, 7)

# ---------- Rufstein: Obelisk mit leuchtenden Zeichen auf drei Stufen ----------
t = Teil('rufstein'); [t.kasten(0, 0, i * .4, 8 - i * 1.8, 8 - i * 1.8, .4, 'sand2', .05) for i in range(3)]
obelisk(t, T3(0, 0, 1.2), 1.9, 10.8, 'schwarz', 'gold', 'gold')
for a in (0, pi / 2, pi, 3 * pi / 2): glyphen(t, T3(0, 0, 3) @ RZ(a) @ T3(0, -.8, 0), 1.1, 6.6, 7)
for k in range(3): a = k * 2.094 + .5; amphore(t, T3(cos(a) * 6.5, sin(a) * 6.5, 0), .5)
t.fertig(.7, 12)

# ---------- Gezeitengruft: Pylon mit Treppe, zwei Sarkophage, ein Schakal aus Stein ----------
t = Teil('gruft'); t.kasten(0, 6, 0, 10, 3, 5.6, 'sand', .12); [t.kasten(s * 5.6, 6, 0, 2.2, 2.6, 6.8, 'sand2', .1) for s in (-1, 1)]; t.kasten(0, 4.45, 0, 3.4, .1, 3.8, 'dunkel', .02)
for i in range(4): t.kasten(0, 3.7 - i * .5, 0, 3.8, .5, .35 - i * .08, 'sand2', .02)
for s in (-1, 1): t.kasten(s * 3.2, -2, 0, 1.6, 4, 1.2, 'sand2', .08); t.dreh([(.9, 1.2), (.75, 1.45), (.001, 1.5)], 'gold', 10, T3(s * 3.2, -2, 0) @ RX @ T3(0, 0, 0), False) if False else t.kasten(s * 3.2, -2, 1.2, 1.2, 3.4, .3, 'gold', .05)
t.kasten(0, 3.0, 0, .9, 1.3, 1.1, 'schwarz', .05); t.kugel(0, 3.0, 1.5, .34, .5, .45, 'schwarz', 8, 6); [t.kristall(s * .16, 3.0, 1.85, .1, .55, 'schwarz', 4) for s in (-1, 1)]
glyphen(t, T3(0, 4.43, .3), 3.0, 4.6, 5); t.fertig(.7, 7)

# ---------- Schilfboot: gebündelte Halme, hochgezogene Enden, Mast, zerrissenes Segel ----------
t = Teil('boot')
for k in range(9):
    y = (k - 4) * .38 * (1 - .12 * abs(k - 4)); P = [(-4 + 8 * u, y * (1 - .65 * (abs(u - .5) * 2) ** 2.2 * .5), .25 + 1.6 * abs(u * 2 - 1) ** 2.4 + (.2 if abs(k - 4) < 2 else 0) * 0) for u in [i / 9 for i in range(10)]]
    t.rohr(P, .26 - .02 * abs(k - 4), 'schilfbund', 6)
for u in (-2.5, 0, 2.5): t.rohr([(u, -1.55, .3), (u, 0, .9), (u, 1.55, .3)], .06, 'seil', 4)
t.rohr([(.4, 0, .5), (.4, 0, 6.4)], .09, 'holz', 6); t.add([(.5, 0, 6.2), (.5, 0, 2.6), (2.8, 0, 3.3), (2.4, 0, 5.4)], [(0, 1, 2, 3)], 'segel', False); t.add([(.5, 0, 3.0), (-1.4, 0, 3.4), (-1.2, 0, 5.6), (.5, 0, 6.0)], [(0, 1, 2, 3)], 'segel', False)
t.fertig(.7, 6)

# ---------- Stand (Basar): Tisch, Pfosten, Tuch, Krüge ----------
t = Teil('stand'); t.kasten(0, 0, 0, 3, 1.4, 1, 'holz', .05)
for sx in (-1.4, 1.4):
    for sy in (-.65, .65): t.rohr([(sx, sy, 0), (sx, sy, 2.5)], .06, 'holz', 5)
t.add([(-1.8, -1.0, 2.7), (1.8, -1.0, 2.7), (1.8, 1.0, 2.5), (-1.8, 1.0, 2.5)], [(0, 1, 2, 3)], 'plane', False)
for k in range(3): amphore(t, T3(-.9 + k * .9, 0, 1), .22, 'ton', 'ton2', k == 1)
t.fertig(.7, 3)

# ---------- Laterne (Fisch im Glas), Krug, Scherben ----------
t = Teil('laterne'); t.dreh([(.35, 0), (.28, .15), (.08, .3), (.07, 2.7)], 'sand2', 8, None, False); t.rohr([(0, 0, 2.7), (.3, 0, 3.0), (.5, 0, 2.6)], .035, 'gold', 4); t.kugel(.5, 0, 2.3, .22, .22, .3, 'lampe', 8, 6); t.fertig(.7, 3)
t = Teil('krug'); amphore(t, I4, .45); t.fertig(.7, 1.2)
t = Teil('scherbe')
for k in range(5): a = k * 1.4; t.kasten(cos(a) * .45, sin(a) * .45, 0, .5, .35, .12 + .06 * k, 'ton', .02, RZ(a))
t.dreh([(.3, 0), (.34, .2), (.22, .46)], 'ton', 8, T3(.1, .1, 0), False); t.fertig(.7, .5)

# ---------- Streuteile: Schilf, Lotus, Fels ----------
t = Teil('schilf'); schilf(t, 9, 3.6, 1.1, 'schilf', 'kolben'); t.fertig(.6, 3.6)
t = Teil('lotus'); lotus(t, 1.0, 'blatt', 'lotusblute'); t.fertig(.8, 1)
for nm, r, h in (('fels', 1.6, 1.8), ('fels2', 1.0, 1.1)): t = Teil(nm); felsbrocken(t, 0, 0, r, h, 'fels', 14, 7, .3); felsbrocken(t, r * .8, r * .4, r * .5, h * .5, 'fels', 10, 5, .3); t.fertig(.7, 2)
schreiben(ziel('qamra'))
