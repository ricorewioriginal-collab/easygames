"""Formen der Unterwasserwelten (Qamra-Delta, Archiv der Tiefe, Siedegrund, Spiegelmeer): Säulen, Obelisken, Schilf, Tafeln, Schlote, Kristalle.
   Farben und Zusammenstellung gehören in die Dateien der Welten."""
from formen_meer import *
klein_ab(.35); rt = random.Random(5)
def saeule(t, M, h, r, m='sand', kap='lotus', ring='gold', bruch=0.0):
    """Säule mit Sockel, Schaft (leicht verjüngt, gerillt), Kapitell; bruch>0 kappt oben und legt Trümmer an"""
    top = h * (1 - bruch)
    P = [(r * 1.5, 0), (r * 1.4, h * .03), (r * 1.1, h * .05), (r * 1.0, h * .08), (r * .84, top * .85), (r * .78, top)]
    t.dreh(P, m, 12, M, False)
    for k in range(10): a = k * 2 * pi / 10; t.rohr([pt(M, cos(a) * r * .94, sin(a) * r * .94, h * .1), pt(M, cos(a) * r * .8, sin(a) * r * .8, top * .9)], r * .05, m, 4)
    if bruch > 0:
        for i in range(5): a = i * 1.3; t.kasten(cos(a) * r * 2.4, sin(a) * r * 2.4, 0, r * .9, r * .8, r * (.5 + .3 * (i % 3)), m, .04, M @ RZ(a))
        return
    if ring: t.dreh([(r * .88, h * .84), (r * .98, h * .85), (r * .98, h * .87), (r * .88, h * .88)], ring, 12, M, False)
    if kap == 'lotus':
        for k in range(8): a = k * 2 * pi / 8; t.dreh([(.001, 0), (r * .34, r * .5), (r * .22, r * 1.4), (.001, r * 1.8)], m, 5, M @ T3(cos(a) * r * .86, sin(a) * r * .86, h) @ RZ(a) @ KY(-.16), False)
        t.dreh([(r * .9, h), (r * 1.2, h + r * .8), (r * 1.35, h + r * 1.1)], m, 12, M, False)
    else: t.kasten(0, 0, h, r * 2.6, r * 2.6, r * .6, m, .06, M)
def obelisk(t, M, w, h, m='sand', top='gold', band='gold', n=4):
    t.dreh([(w * .9, 0), (w * .7, h * .05), (w * .52, h * .9), (w * .5, h * .92)], m, n, M @ RZ(pi / 4), False)
    t.dreh([(w * .5, h * .92), (.001, h)], top, n, M @ RZ(pi / 4), False)
    for z in (.2, .4, .6, .8): r = w * (.72 - .22 * z); t.dreh([(r * 1.04, h * z), (r * 1.04, h * z + .1)], band, n, M @ RZ(pi / 4), False)
def amphore(t, M, r, m='ton', m2='ton2', hals=True):
    t.dreh([(.001, 0), (r * .5, r * .05), (r * 1.0, r * .9), (r * .85, r * 1.7), (r * .42, r * 2.2), (r * .5, r * 2.5), (r * .55, r * 2.6)], m, 12, M)
    if hals:
        for s in (-1, 1): t.rohr([pt(M, s * r * .5, 0, r * 2.3), pt(M, s * r * 1.0, 0, r * 2.0), pt(M, s * r * .92, 0, r * 1.2)], r * .1, m2, 5)
def schilf(t, n=9, h=3.2, r=1.0, m='schilf', kolben='kolben'):
    """Büschel Schilfhalme mit Blättern und Kolben"""
    for k in range(n):
        a = k * 2.399; q = rt.uniform(.2, r); hh = h * rt.uniform(.7, 1.15); x, y = cos(a) * q, sin(a) * q; bx, by = cos(a) * .25 * hh * rt.uniform(.3, 1), sin(a) * .25 * hh * rt.uniform(.3, 1)
        P = [(x, y, 0), (x + bx * .3, y + by * .3, hh * .5), (x + bx * .7, y + by * .7, hh * .85), (x + bx, y + by, hh)]; t.rohr(P, [.04, .03, .022, .01], m, 4)
        blatt(t, T3(x + bx * .3, y + by * .3, hh * .5) @ RZ(a + 1.2) @ KY(-.9), hh * .5, m); blatt(t, T3(x, y, hh * .25) @ RZ(a - 1.3) @ KY(-.9), hh * .4, m)
        if k % 3 == 0: t.dreh([(.001, 0), (.07, .1), (.07, .45), (.001, .55)], kolben, 6, T3(x + bx, y + by, hh * .96))
def lotus(t, r=1.0, m='blatt', blute='lotusblute'):
    for k in range(3):
        a = k * 2.1; x, y = cos(a) * r * .6, sin(a) * r * .6; t.dreh([(.001, .02), (r * .55, 0), (r * .5, .05), (.001, .06)], m, 12, T3(x, y, 0), False)
    t.rohr([(0, 0, 0), (.05, .02, .45), (0, 0, .8)], .03, m, 4); bluete(t, T3(0, 0, .8), r * .42, blute, 8, 'gold', .55, 2)
def kristallbuendel(t, n, r, h, m='kristall', streu=1.0):
    for k in range(n): a = k * 2.4 + rt.random(); d = streu * (.2 + .6 * rt.random()); t.kristall(cos(a) * d, sin(a) * d, 0, r * rt.uniform(.5, 1), h * rt.uniform(.45, 1.1), m, 6, rt.uniform(.1, .5), a)
def felsbrocken(t, x, y, r, h, m='fels', n=14, k=7, s=.25):
    """Unregelmäßiger Felsbrocken aus einer verformten Kugel"""
    v = []; f = []
    for i in range(k + 1):
        u = pi * i / k
        for j in range(n): a = 2 * pi * j / n; q = 1 + s * (rt.random() - .5) * (0 < i < k); v.append((x + r * q * sin(u) * cos(a), y + r * q * sin(u) * sin(a), h * (.5 + .5 * cos(u)) * q))
    for i in range(k):
        for j in range(n): q = (j + 1) % n; f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + q, i * n + q))
    t.add(v, f, m, False)
def laterne(t, m_st='stein', glas='lampe', fuss=.35, h=2.6):
    t.dreh([(fuss, 0), (fuss * .8, .12), (.07, .3), (.06, h)], m_st, 8, None, False); t.kugel(0, 0, h + .22, .2, .2, .26, glas, 8, 6)
    t.dreh([(.28, h - .02), (.12, h + .08)], m_st, 8, None, False)
