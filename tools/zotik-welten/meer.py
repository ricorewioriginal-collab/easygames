"""Bausatz für das Meerkönigreich (Die kleine Meerjungfrau): blutrote Koralle, Bernsteinfenster, blaue Muscheldächer, Walknochen, Wracks in tiefem Ultramarin.
   python3 tools/zotik-welten/meer.py [ziel.glb]   Materialien: siehe weltkit.js, Tabelle meer."""
from formen_meer import *
klein_ab(.35)
def bern(t, M, w, z0, zs, b=.14): fenster(t, M, w, z0, zs, 'bernstein', b, .22, 4)
def stamm(t, P, r0, r1, m='rotkoralle', n=6, knubbel=4):
    k = len(P); t.rohr(P, [r0 + (r1 - r0) * i / (k - 1) + r0 * .08 * (i % 2) for i in range(k)], m, n)
    for i in range(knubbel): p = Vector(P[1 + (i * 3) % (k - 2)]); a = i * 2.4; q = r0 * (.75 + .3 * rr.random()); e = p + Vector((cos(a), sin(a), .5)).normalized() * q * 2.4; t.rohr([tuple(p), tuple(p.lerp(e, .6)), tuple(e)], [q * .5, q * .4, q * .3], m, 5); t.kugel(*e, q * .4, q * .4, q * .4, 'spitzen', 4, 3)
def muscheldach(t, x, y, z, r, h, n=3, m='blaumuschel'):
    """Turmhelm aus übereinanderliegenden Muschelkränzen"""
    for k in range(n):
        u = k / n; q = r * (1 - u * .72); [muschel(t, T3(x, y, z + h * u * .8) @ RZ(a) @ T3(0, -q * .35, h * .36) @ KX(pi + .55), h * .56, m, .62, 4, .22, 'perlmutt', 2) for a in [2 * pi * (i + .5 * (k % 2)) / (8 - k * 2) for i in range(8 - k * 2)]]
    t.dreh([(r * .8, z), (r * .3, z + h * .7), (.03, z + h * 1.05)], m, 8, T3(x, y, 0)); t.kugel(x, y, z + h * 1.08, r * .16, r * .16, r * .16, 'bernstein', 8, 6)

# ---------- Schloss des Meerkönigs (Mitte 0/0, 26 x 5, Türme bei ±15) ----------
t = Teil('burg'); t.kasten(0, 0, -.8, 27, 6, 1.4, 'riffstein', .2); t.kasten(0, 0, .5, 25.6, 4.6, 8.3, 'korallwand', .3); t.kasten(0, 0, 8.7, 26.6, 5.4, .5, 'perlstein', .1)
for x in (-10.5, -7, 7, 10.5): bern(t, T3(x, -2.32, 0), .72, 2.0, 5.2, .2); [stamm(t, bogen((x + s * 1.6, -2.4, -.2), (x + s * 1.9, -2.9, 3), (x + s * 1.3, -2.7, 6), (x + s * .4, -2.6, 8.4), 7), .3, .14, 'rotkoralle', 6, 3) for s in ((-1,) if x < 0 else (1,))]
for x in (-3.5, 3.5): bern(t, T3(x, -2.32, 0), .6, 5.0, 6.8, .18)
fenster(t, T3(0, -2.36, 0), 1.9, .2, 3.4, 'dunkel', .5, .7, 6); muschel(t, T3(0, -2.9, 5.6), 2.6, 'perlmutt', 1.25, 8, .25, 'rosagold', 4); perle(t, 0, -3.5, 6.0, .45); [t.kasten(0, -3.0 - .55 * k, -.5, 5.4 + .8 * k, 1.1, .8 - .22 * k, 'perlstein', .05) for k in range(3)]
for s in (-1, 1):
    stamm(t, bogen((s * 2.6, -3.0, -.3), (s * 3.4, -3.4, 2.4), (s * 2.8, -3.2, 5), (s * 1.4, -3.1, 6.2), 8), .42, .2, 'rotkoralle', 7, 6); faecher(t, T3(s * 5.4, -3.4, .0), 2.5, 'violettfaecher', 9); koralle(t, s * 8.6, -3.6, -.1, 1.9, 'goldkoralle', 2)
    t.dreh([(2.6, -.8), (2.5, .6), (2.1, 1.0), (1.95, 5.0), (2.15, 5.3), (1.95, 5.7), (1.85, 11.0), (2.4, 12.0), (2.45, 12.6)], 'korallwand', 14, T3(s * 15, -.5, 0), False); [bern(t, T3(s * 15, -.5, 0) @ RZ(a) @ T3(0, -1.9, 0), .42, z, z + 1.4) for z in (2.4, 7.4) for a in (0, .95 * s, -.95 * s)]; muscheldach(t, s * 15, -.5, 12.4, 2.9, 4.8)
    t.dreh([(1.5, 8.8), (1.4, 14.5), (1.8, 15.2), (1.8, 15.6)], 'korallwand', 10, T3(s * 6.2, .4, 0), False); bern(t, T3(s * 6.2, -.95, 0), .4, 11, 12.6); muscheldach(t, s * 6.2, .4, 15.4, 2.1, 3.6)
t.dreh([(2.6, 8.8), (2.4, 17.5), (3.0, 18.4), (3.0, 19)], 'korallwand', 12, T3(0, .6, 0), False); [bern(t, T3(x, .6 - 2.38 + abs(x) * .25, 0), .45, 12.4, 15.0) for x in (-1.2, 0, 1.2)]; muscheldach(t, 0, .6, 18.8, 3.5, 6.2, 4); [koralle(t, x, 0, 9.1, 1.3, m, 2) for x, m in ((-11.8, 'rotkoralle'), (11.8, 'goldkoralle'))]; t.fertig(.5, 3)
t = Teil('dachmuschel'); [muschel(t, T3(0, .9, 0) @ KX(q), 1.7, m, 1.2, 8, .3, m2, 5) for q, m, m2 in ((1.25, 'blaumuschel', 'perlmutt'), (1.95, 'perlmutt', None))]; perle(t, 0, -.1, .25, .3, 10); t.fertig(.8, 1)

# ---------- Tor: zwei verwachsene Korallenstämme, Bernsteintropfen, Riesenmuschel als Schlussstein (Durchgang 6 m) ----------
t = Teil('tor')
for s in (-1, 1):
    [stamm(t, [(s * 3.9 + cos(a + i * .5) * (.5 - .03 * i), sin(a + i * .5) * (.45 - .02 * i), i * .7 - .3) for i in range(9)], .36, .2, m, 7, 6) for a, m in ((0, 'rotkoralle'), (2.1, 'rotkoralle'), (4.2, 'goldkoralle'))]
    stamm(t, bogen((s * 3.9, 0, 5.0), (s * 3.6, 0, 7.0), (s * 1.9, 0, 7.6), (s * .5, 0, 7.4), 9), .34, .2, 'rotkoralle', 7, 9); stamm(t, bogen((s * 3.9, 0, 4.8), (s * 4.8, .2, 6.4), (s * 5.2, 0, 7.4), (s * 6.0, -.2, 8.4), 7), .24, .08, 'rotkoralle', 6, 8); stamm(t, bogen((s * 3.7, 0, 5.4), (s * 3.4, 0, 7.4), (s * 3.0, 0, 8.4), (s * 3.3, 0, 9.4), 7), .2, .07, 'goldkoralle', 6, 7)
    t.dreh([(1.5, -.3), (1.35, .15), (.9, .5), (.4, .7)], 'riffstein', 9, T3(s * 3.9, 0, 0), False); anemone(t, s * 5.0, -.7, -.05, 1.0, 'violettfaecher', 'spitzen', 16); faecher(t, T3(s * 4.9, .5, 0), 1.8, 'violettfaecher', 8); [tang(t, s * 3.9 + cos(a), sin(a), 0, 2.4 + a % 1, 'tang', 6, .16, a) for a in (1, 2.4, 4.6)]
    for x, z in ((2.7, 5.9), (1.6, 6.2)): t.rohr([(s * x, 0, 7.3), (s * x, 0, z)], .02, 'gold', 4); t.dreh([(.001, z - .5), (.17, z - .36), (.13, z - .1), (.03, z + .06)], 'bernstein', 8, T3(s * x, 0, 0))
muschel(t, T3(0, -.2, 7.0), 1.9, 'blaumuschel', 1.2, 9, .3, 'perlmutt', 5); perle(t, 0, -.75, 7.5, .36, 12); krone(t, T3(0, -.1, 8.95), .5); t.fertig(.65, 1.5)

# ---------- Portal: Nautilusring mit Wasserspiegel ----------
t = Teil('portal'); t.dreh([(1.3, -.15), (1.25, .12), (.9, .2)], 'riffstein', 12, None, False); ammonit(t, T3(.05, .1, 1.75) @ RZ(0), 1.62, 'perlmutt', 1.05, .16); t.add([(cos(a) * 1.02, -.02, 1.75 + sin(a) * 1.02) for a, _, _ in kreis(22)], [tuple(range(22))], 'spiegelsee', False); [t.kugel(cos(a) * 1.18, -.2, 1.75 + sin(a) * 1.18, .1, .1, .1, 'bernstein', 7, 5) for a, _, _ in kreis(9, 1, .3)]; [koralle(t, s * 1.15, -.1, .05, .9, m, 2) for s, m in ((-1, 'rotkoralle'), (1, 'goldkoralle'))]; t.fertig(.75, .8)

# ---------- Tafel: aufgeklappte Muschel mit Perlmuttseite; Laterne: gebogener Tangstiel mit Bernsteintropfen; Zerbrich; Sprung ----------
t = Teil('tafel'); t.dreh([(.8, -.2), (.7, .15), (.35, .4)], 'riffstein', 8, None, False); muschel(t, T3(0, .1, .45) @ KX(-.35), 1.05, 'blaumuschel', 1.2, 8, -.2, 'perlmutt', 4); muschel(t, T3(0, .05, .4) @ KX(1.15), .85, 'perlmutt', 1.2, 8, .12, None, 4); perle(t, .22, -.25, .62, .13, 9); [t.kasten(0, -.02 + .11 * k, .8 + .17 * k, .8 - .12 * k, .03, .05, 'gold', .002) for k in range(3)]; seestern(t, T3(-.6, -.5, .12) @ KX(1.3), .28, 'goldkoralle'); t.fertig(.8, .6)
t = Teil('laterne'); t.dreh([(.42, -.15), (.36, .08), (.12, .25)], 'riffstein', 8, None, False); t.rohr(bogen((0, 0, .1), (-.35, .05, 1.4), (-.1, 0, 3.2), (.72, 0, 2.75), 10), [.1, .095, .09, .085, .08, .07, .06, .05, .04, .035, .03], 'tangstiel', 7); [tang(t, -.1, 0, .2 + .5 * k, .9, 'tang', 4, .1, k * 1.9) for k in range(4)]; t.dreh([(.001, 1.68), (.2, 1.82), (.28, 2.04), (.2, 2.34), (.06, 2.62), (.02, 2.72)], 'lampe', 10, T3(.72, 0, 0)); t.dreh([(.09, 2.52), (.17, 2.44), (.12, 2.6), (.03, 2.72)], 'gold', 8, T3(.72, 0, 0)); [t.rohr([(.72 + cos(a) * r, sin(a) * r, z) for r, z in ((.15, 2.46), (.29, 2.04), (.1, 1.7))], .014, 'gold', 4) for a in (0, 1.57, 3.14, 4.71)]; t.fertig(.85, 1)
t = Teil('zerbrich'); M = T3(0, 0, .0) @ KY(.12); t.dreh([(.001, -.02), (.14, 0), (.36, .34), (.38, .52), (.2, .78), (.13, .9), (.18, 1.0), (.14, 1.0)], 'ton', 12, M); [t.rohr([pt(M, s * .3, 0, .62), pt(M, s * .4, 0, .86), pt(M, s * .14, 0, .93)], .035, 'ton', 5) for s in (-1, 1)]; [t.dreh([(.07, 0), (.03, .07)], 'perlmutt', 6, M @ RZ(a) @ T3(.36, 0, z) @ KY(1.57)) for a, z in ((.4, .4), (1.0, .5), (3.4, .45), (4.0, .35), (5, .52))]; perle(t, .3, -.35, .1, .1, 8); perle(t, .12, -.45, .08, .08, 8); t.fertig(.75, .4)
t = Teil('sprung'); t.dreh([(1.35, -.15), (1.42, .1), (1.3, .2), (1.12, .14)], 'rotkoralle', 20); t.dreh([(1.14, .13), (.6, .2), (.001, .22)], 'spiegelsee', 20); [t.rohr([PO(a, 1.3, .12), PO(a, 1.5, .34), PO(a, 1.46, .56)], [.08, .06, .035], 'violettfaecher', 5) or t.kugel(*PO(a, 1.46, .58), .06, .06, .06, 'bernstein', 5, 4) for a in [k * pi / 7 for k in range(14)]]; t.fertig(.9, .4)

# ---------- Beete der Prinzessinnen (Radius 2,2) in vier Farben ----------
t = Teil('beet'); t.dreh([(2.15, -.1), (2.1, .22), (.001, .34)], 'sandbeet', 18); [muschel(t, T3(x, y, -.05) @ RZ(a - pi / 2 + pi) @ KX(-.2), .6, 'perlmutt', 1.1, 4, .25, None, 2) for a, x, y in kreis(12, 2.2)]
for k in range(13): a = k * 2.4; r = 1.75 * (k / 13) ** .5; h = .5 + .35 * ((k * 5) % 4) / 3; x, y = cos(a) * r, sin(a) * r; t.rohr([(x, y, .2), (x + .06, y, .2 + h * .6), (x, y, .25 + h)], .03, 'tangstiel', 4); bluete(t, T3(x, y, .25 + h) @ RZ(a), .34, 'beetblume', 6, 'bernstein', .55); blatt(t, T3(x, y, .35 + h * .3) @ RZ(a + 1) @ KY(-.4), .36, 'tang')
t.fertig(.75, .5)

# ---------- Marmorjüngling, rosa Trauerweide ----------
t = Teil('statue'); t.kasten(0, 0, -.3, 1.6, 1.6, .7, 'marmor', .08); t.kasten(0, 0, .4, 1.2, 1.2, .75, 'marmor', .05); t.kasten(0, 0, 1.1, 1.4, 1.4, .16, 'marmor', .04)
t.dreh([(.34, 1.26), (.3, 1.5), (.24, 2.0), (.22, 2.35), (.3, 2.75), (.33, 2.95), (.2, 3.1), (.08, 3.16), (.075, 3.3)], 'marmor', 14); t.kugel(0, -.02, 3.48, .16, .18, .21, 'marmor', 12, 9); t.kugel(0, .03, 3.56, .185, .2, .17, 'marmor', 9, 6); t.kasten(0, -.2, 3.45, .05, .06, .09, 'marmor', .015)
t.rohr([(-.3, 0, 2.92), (-.5, -.1, 2.55), (-.36, -.32, 2.3)], [.09, .075, .055], 'marmor', 7); t.rohr([(.3, 0, 2.92), (.55, -.1, 3.1), (.62, -.25, 3.5)], [.09, .075, .05], 'marmor', 7); [t.rohr([(cos(a) * .24, sin(a) * .24, 2.3), (cos(a) * .33, sin(a) * .33, 1.8), (cos(a + .1) * .4, sin(a + .1) * .4, 1.27)], [.03, .05, .06], 'marmor', 5) for a, _, _ in kreis(11)]; t.rohr(bogen((-.3, -.1, 2.95), (0, -.38, 2.7), (.2, -.3, 2.4), (.28, 0, 2.2), 6), .07, 'marmor', 6); t.fertig(.75, 1)
t = Teil('weide'); dornast(t, bogen((0, 0, -.2), (.35, .1, 1.4), (-.3, 0, 2.6), (.1, 0, 4.0), 8), .34, .16, 7, 0, I4, 'weidenholz')
for k in range(9):
    a = k * .7; q = 1.4 + .5 * (k % 3); e = PO(a, q, 4.4 + .3 * (k % 2)); t.rohr(bogen((.1, 0, 3.4), PO(a, q * .3, 4.8), PO(a, q * .8, 5.1), e, 5), [.1, .08, .06, .05, .04, .03], 'weidenholz', 5)
    for j in range(5): b = a + (j - 2) * .3; u = .55 + .12 * j; p = PO(b, q * u, 4.75 - .1 * j); tang(t, *p, 2.6 + .4 * ((j + k) % 3), 'weidenrosa', 6, .13, b, True)
t.fertig(.7, 2)

# ---------- Schiffswrack (13 m lang in y, liegt schräg) ----------
t = Teil('wrack'); K = KY(.32); S = [(-6.4, .5, 3.6), (-5, 1.5, 3.0), (-3, 2.05, 2.7), (0, 2.25, 2.55), (3, 2.1, 2.8), (5.4, 1.75, 3.5), (6.2, 1.6, 3.9)]
def spant(y, w, h, u): return (w * (1 - (1 - u) ** 2.4), y, -.7 + h * u ** 1.5)
for s in (-1, 1):
    for q in range(6):
        for i in range(len(S) - 1):
            if s > 0 and (i, q) in ((2, 2), (2, 3), (3, 2), (3, 3), (3, 1), (1, 5), (4, 5)): continue
            u0, u1 = q / 6, (q + .93) / 6; a, b = S[i], S[i + 1]; P = [spant(*a, u0), spant(*b, u0), spant(*b, u1), spant(*a, u1)]; o = .06 * (q % 2); t.add([(s * (x + o), y, z) for x, y, z in P] + [(s * (x + o - .12), y, z) for x, y, z in P], [(0, 1, 2, 3), (4, 7, 6, 5), (3, 2, 6, 7), (0, 4, 5, 1), (0, 3, 7, 4), (1, 5, 6, 2)], 'planke' if (q + i) % 3 else 'planke2', False, K, rr.uniform(.8, 1))
    for y, w, h in S[:-1]: t.rohr([pt(K, s * (spant(y, w, h, u)[0] - .14), y + .1, spant(y, w, h, u)[2]) for u in [k / 5 for k in range(6)]], .1, 'planke2', 4)
[t.kasten(0, y, 1.55, 2 * 1.75, .5, .1, 'planke', .02, K, rr.uniform(.75, 1)) for y in (-4.2, -3.6, -3, -2.4, -.6, 0, 1.8, 2.4, 3, 3.6, 4.2, 4.8)]; t.kasten(0, 5.7, 2.2, 3.1, 1.2, 1.7, 'planke2', .06, K); [t.kasten(x, 6.34, 2.7, .55, .1, .7, 'bernstein', .02, K) for x in (-.9, 0, .9)]
t.rohr([pt(K, 0, -1.2, 0), pt(K, .2, -1.2, 5), pt(K, .1, -1.0, 9.2)], [.22, .2, .13], 'planke2', 8); t.rohr([pt(K, -2.6, -1.3, 6.8), pt(K, 2.4, -1.1, 7.4)], .1, 'planke2', 6); t.rohr([pt(K, 0, -6.2, 2.8), pt(K, 0, -9.2, 4.2)], [.17, .08], 'planke2', 6)
v = []; n = 6; [v.append(pt(K, -2.4 + 4.6 * i / n, -1.25 - .5 * sin(pi * j / 4), 6.85 + .5 * i / n - 3.4 * j / 4 * (1 - .3 * ((i * 5) % 3) / 2 * (j == 4)))) for j in range(5) for i in range(n + 1)]; t.add(v, [(j * 7 + i, j * 7 + i + 1, j * 7 + 8 + i, j * 7 + 7 + i) for j in range(4) for i in range(n) if (i, j) not in ((3, 2), (3, 3), (0, 3))], 'segel', True)
[t.dreh([(.001, 0), (.2, .05), (.17, 1.2), (.21, 1.3), (.12, 1.3)], 'eisen', 10, T3(x, y, z) @ RZ(a) @ KY(1.5)) for x, y, z, a in ((-3.6, -3.5, .15, 2.8), (3.0, 2.6, .1, .4))]; [koralle(t, x, y, z, h, m, 2) for x, y, z, h, m in ((2.7, -3.4, -.1, 1.1, 'rotkoralle'), (-3.4, 1.6, -.1, 1.3, 'goldkoralle'), (.6, 5.6, 4.0, .8, 'rotkoralle'))]; [tang(t, x, y, z, 1.6, 'tang', 6, .13, x + y) for x, y, z in ((1.9, -5, .3), (-2.8, -2, 0), (2.3, 1, .2), (-2.6, 4, 0), (0, 3, 1.5))]; t.fertig(.6, 2)

# ---------- Haus der Meerhexe: Walschädel, Rippen, Kessel; Polyp; Turm der Meerhexe (Radius 5,4, Eingang vorn) ----------
def rippe(t, M, w, h, r=.2, m='knochen'): [t.rohr([pt(M, s * w * sin(u * 2.0) ** .8 if u else s * .1, .25 * sin(u * 3), h * (1 - cos(u * 1.75)) / 1.18 * 1.0) for u in [1.57 - k * 1.57 / 7 for k in range(8)]], [r * (.45 + .55 * sin(pi * (k + 1) / 9)) for k in range(8)], m, 6) for s in (-1, 1)]
def schaedel(t, M, s):
    t.kugel(*pt(M, 0, .2 * s, 1.25 * s), 1.15 * s, 1.25 * s, .95 * s, 'knochen', 14, 9); t.kasten(0, -.75 * s, .35 * s, 1.35 * s, .8 * s, .75 * s, 'knochen', .2 * s, M)
    for q in (-1, 1): t.kugel(*pt(M, q * .45 * s, -.86 * s, 1.3 * s), .32 * s, .22 * s, .34 * s, 'dunkel', 10, 6); t.kugel(*pt(M, q * .45 * s, -1.0 * s, 1.28 * s), .11 * s, .08 * s, .11 * s, 'hexenlicht', 7, 5); t.rohr([pt(M, q * .9 * s, 0, 1.9 * s), pt(M, q * 1.6 * s, .2 * s, 2.4 * s), pt(M, q * 1.7 * s, .1 * s, 3.1 * s)], [.2 * s, .13 * s, .02], 'knochen', 6)
    t.kasten(0, -1.12 * s, .85 * s, .2 * s, .12 * s, .22 * s, 'dunkel', .02, M); [t.kasten((k - 2.5) * .2 * s, -1.14 * s, .3 * s, .14 * s, .1 * s, .26 * s, 'zahn', .02, M) for k in range(6)]
t = Teil('hexenhaus'); t.dreh([(4.2, -.4), (3.9, .5), (3.2, 2.6), (2.0, 4.0), (.001, 4.5)], 'hexfels', 10, None, False); fenster(t, T3(0, -3.45, 0) @ KX(-.18), .85, 0, 1.6, 'dunkel', .3, .9, 5); schaedel(t, T3(0, -2.9, 2.9), 1.0); [rippe(t, T3(0, y, -.2), 4.2 - .2 * abs(y), 5.4 - .3 * abs(y), .24) for y in (-1.8, 0, 1.8)]; t.rohr([(0, y, 5.1 - .12 * y * y) for y in (-2.6, -1.3, 0, 1.3, 2.6)], .3, 'knochen', 7)
[fenster(t, RZ(s * .85) @ T3(0, -3.5, 0) @ KX(-.25), .32, 1.2, 1.9, 'hexenlicht', .12, .3, 3) for s in (-1, 1)]; [stamm(t, bogen(PO(a, 3.6, -.2), PO(a, 4.4, 1), PO(a + .2, 4.0, 2.2), PO(a + .3, 4.6, 3.4), 6), .2, .05, 'polyp', 6, 5) for a in (-.5, .6, 2.4, 3.7, 5.3)]; t.kugel(3.4, -3.2, .3, .7, .7, .5, 'eisen', 10, 6); t.dreh([(.6, .5), (.001, .62)], 'hexenlicht', 10, T3(3.4, -3.2, 0)); t.fertig(.55, 2)
t = Teil('polyp'); t.rohr(bogen((0, 0, -.2), (.25, 0, .8), (-.2, .1, 1.6), (0, 0, 2.4), 6), [.3, .22, .18, .17, .18, .2, .22], 'polyp', 7)
for k in range(7): a = k * .9; P = bogen((0, 0, 2.3), PO(a, .5, 2.9), PO(a + .4, 1.0, 2.9 + .3 * (k % 2)), PO(a + .8, 1.2, 2.2 + .7 * (k % 3)), 6); t.rohr(P, [.12, .1, .085, .07, .055, .045, .03], 'polyp', 5); [t.kugel(p[0], p[1], p[2] - .07, .045, .045, .04, 'hexenlicht', 4, 3) for p in P[2:6:2]]
t.kugel(0, 0, 2.45, .3, .3, .24, 'hexfels', 8, 5); t.fertig(.6, 1.2)
t = Teil('turm'); t.dreh([(5.7, -.8), (5.3, .8), (4.6, 2)], 'hexfels', 11, None, False)
for i in range(24): a = i * .52; u = i / 24; r = 4.3 * (1 - u) ** .7 + .5; t.dreh([(r * 1.02, u * 15 + .6), (r * 1.06, u * 15 + 1.0), (r * .93, u * 15 + 1.45)], 'hexfels' if (i + 3) % 6 else 'knochen', 12, T3(cos(a) * .35, sin(a) * .35, 0), False)
[rippe(t, RZ(a) @ T3(0, 0, -.3), 5.9, 11.5, .32) for a in (.52, 1.57, 2.62)]; schaedel(t, T3(0, -3.0, 12.4), 1.5)
for s in (-1, 1): t.rohr(bogen((s * 1.75, -5.7, -.5), (s * 2.3, -6.2, 2.2), (s * 1.8, -6.1, 4.0), (s * .1, -5.9, 4.7), 8), [.42, .4, .36, .32, .28, .24, .2, .16, .12], 'knochen', 7); stamm(t, bogen((s * 3.2, -4.6, -.3), (s * 4.0, -5.6, 1.6), (s * 3.0, -5.2, 3.2), (s * 3.8, -5.8, 4.8), 7), .3, .06, 'polyp', 6, 6)
[t.kasten(0, -5.6, z, w, 1.6, .4, 'hexfels', .06) for z, w in ((3.9, 3.6),)]; [fenster(t, RZ(a) @ T3(0, -r, 0), .34, z, z + .8, 'hexenlicht', .12, .4, 3) for a, r, z in ((.9, 4.0, 4.6), (-.9, 4.0, 4.6), (.4, 3.2, 8.2), (-.6, 3.2, 8.6), (2.6, 3.9, 5.4))]; t.fertig(.55, 3)

# ---------- Eisberg, Streuteile: Kelp, Koralle, Muschel ----------
t = Teil('eisberg')
for k, (x, y, r, h, q) in enumerate(((0, 0, 6.2, 12, .06), (4.2, 1.5, 3.6, 8, -.2), (-4.4, .5, 3.8, 7, .24), (1.5, -3.8, 3, 5, .15), (-2.5, 3.5, 3.2, 9, -.1))): t.dreh([(r, -1), (r * .96, h * .25), (r * .7, h * .62), (r * .3, h * .9), (.01, h)], 'eis' if k % 2 else 'eis2', 7, T3(x, y, 0) @ KY(q) @ RZ(k), False)
t.fertig(.7, 3)
t = Teil('kelp'); [t.rohr([(x + .3 * sin(u * 3 + k), y + .2 * cos(u * 2.4 + k), h * u - .15) for u in [i / 6 for i in range(7)]], [.06, .055, .05, .045, .04, .03, .015], 'tangstiel', 4) or [tang(t, x + .3 * sin(u * 3 + k), y + .2 * cos(u * 2.4 + k), h * u, 1.15, 'tang' if j % 2 else 'tang2', 3, .17, j * 2.2 + k) for j, u in enumerate([.12 + .125 * i for i in range(7)])] for k, (x, y, h) in enumerate(((0, 0, 5.2), (.5, .3, 4.0), (-.4, .35, 4.5)))]; t.fertig(.6, 2)
t = Teil('koralle'); ast(t, (0, 0, -.1), (0, 0, 1), .8, .15, 'rotkoralle', 2); [ast(t, (0, 0, .3), (cos(a) * .6, sin(a) * .6, .7), .55, .1, 'rotkoralle', 1) for a in (.4, 2.5, 4.4)]; faecher(t, T3(.7, .35, -.1), 1.7, 'violettfaecher', 5); roehren(t, -.75, .2, -.05, 1.1, 'goldkoralle', 3); t.dreh([(1.05, -.2), (.9, .08), (.3, .22), (.001, .24)], 'riffstein', 8, None, False); t.fertig(.7, .8)
t = Teil('muschel'); muschel(t, T3(0, .2, 0) @ KX(1.2), .5, 'perlmutt', 1.2, 6, .3, 'rosagold', 3); seestern(t, T3(.45, -.2, .05) @ KX(1.45), .26, 'rotkoralle'); t.fertig(.85, .3)

# ---------- Ferne: Korallengebirge, versunkener Palast, Wal, Lichtstrahlen (Breite 360 m) ----------
t = Teil('landmark')
for k in range(9): x = -176 + 44 * k; h = (44, 66, 52, 38, 30, 36, 56, 70, 46)[k]; n = 9; v = [(x + cos(a) * 26 * q * (1 + .2 * sin(i * 2.3 + k)), 26 + sin(a) * 12 * q, z + (3 if i % 2 else 0) * (z > 0)) for q, z in ((1.2, -8), (.95, h * .4), (.55, h * .8), (.2, h)) for i, (a, _, _) in enumerate(kreis(n))]; t.add(v, [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for r in range(3) for i in range(n)], 'ferne', False)
for x, r, h in ((0, 6.5, 46), (-13, 4.4, 32), (13, 4.4, 32), (-25, 3.6, 22), (25, 3.6, 22)): t.dreh([(r * 1.1, -4), (r * .85, h), (r * 1.15, h + 1.5)], 'fernschloss', 9, T3(x, -4, 0), False); t.dreh([(r * 1.4, h + 1.5), (r * .8, h + r * 1.4), (.01, h + r * 3.2)], 'ferndach', 9, T3(x, -4, 0), False); [t.kasten(x, -4 - r * 1.05, h * q, r * .3, .8, r * .8, 'fernlicht', .01) for q in (.35, .6, .82)]
t.kasten(0, -4, -6, 60, 8, 20, 'fernschloss', .3); [t.kasten(x, -8.3, 4, 1.8, .6, 5, 'fernlicht', .01) for x in range(-27, 28, 6)]
W = [(-78 + 34 * u, -30, 62 + 5 * sin(u * 3.1)) for u in [k / 9 for k in range(10)]]; t.rohr(W, [.4, 2.6, 4.4, 5.4, 5.6, 5.0, 3.8, 2.4, 1.2, .5], 'fernwal', 9); t.add([(-44, -30, 62), (-37, -36, 67), (-40, -30, 63.5), (-37, -24, 67)], [(0, 1, 2), (0, 2, 3)], 'fernwal', False); t.add([(-66, -33, 60), (-58, -42, 53), (-61, -34, 60)], [(0, 1, 2)], 'fernwal', False)
[t.add([(x, -34, 96), (x + 9, -34, 96), (x + 27, -34, -6), (x + 6, -34, -6)], [(0, 1, 2, 3)], 'fernstrahl', False) for x in (-120, -62, -8, 48, 104)]
t.fertig(1, 1)
schreiben(ziel('meer'))
