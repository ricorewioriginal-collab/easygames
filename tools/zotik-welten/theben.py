"""Bausatz für Theben (Herakles-Sage): weißer Marmor mit bemalten Friesen in Rot, Blau und Gold, Terrakotta, Oleander und das Meer der Ägäis.
   python3 tools/zotik-welten/theben.py [ziel.glb]   Materialien: siehe weltkit.js, Tabelle theben."""
from formen import *
def saeule(t, M, r, h, n=12, kap='ionisch', gold=True):
    """Kannelierte Säule mit Basis und Kapitell"""
    t.kasten(0, 0, 0, r * 2.9, r * 2.9, r * .35, 'marmor', .02, M); t.dreh([(r * 1.35, r * .35), (r * 1.4, r * .55), (r * 1.1, r * .75)], 'marmor', n, M); v = []; N = n * 2; Z = (r * .7, h * .4, h - r * 1.0)
    for z, q in zip(Z, (1, .97, .82)): v += [(cos(2 * pi * i / N) * r * q * (1 if i % 2 else .86), sin(2 * pi * i / N) * r * q * (1 if i % 2 else .86), z) for i in range(N)]
    t.add(v, [(k * N + i, k * N + (i + 1) % N, k * N + N + (i + 1) % N, k * N + N + i) for k in range(2) for i in range(N)], 'marmor', False, M)
    if gold: t.dreh([(r * .86, h - r * 1.05), (r * .95, h - r * .95), (r * .86, h - r * .85)], 'gold', n, M)
    if kap == 'dorisch': t.dreh([(r * .82, h - r * .9), (r * 1.3, h - r * .4)], 'marmor', n, M)
    else:
        t.dreh([(r * .82, h - r * .9), (r * 1.05, h - r * .4)], 'marmor', n, M)
        for s in (-1, 1): t.dreh([(r * .5, -r * 1.05), (r * .5, r * 1.05)], 'marmor', 8, M @ T3(s * r * 1.05, 0, h - r * .65) @ RX, False); [t.dreh([(r * .5, 0), (r * .2, .03), (.001, .06)], 'gold', 8, M @ T3(s * r * 1.05, q * r * 1.05, h - r * .65) @ (RX if q < 0 else KX(-pi / 2)), False) for q in (-1, 1)]
    t.kasten(0, 0, h - r * .4, r * 2.9, r * 2.6, r * .4, 'marmor', .02, M)
def maeander(t, M, L, h, m='gold', grund=None):
    """Mäanderband entlang x, Blick nach -y"""
    if grund: t.kasten(0, .02, 0, L, .06, h, grund, .001, M)
    n = max(2, round(L / (h * 1.15))); s = L / n; d = h * .13
    for i in range(n):
        x = -L / 2 + i * s
        for a, b, w, q in ((.02, .82, .08, None), (.0, None, .08, .9), (.62, None, .1, .72), (.28, .42, .3, None), (.28, None, .3, .55)):
            if b: t.add([(x + a * s, -.03, z * h) for z in ()] or [(x + a * s, -.03, w * h), (x + (a + b) * s, -.03, w * h), (x + (a + b) * s, -.03, w * h + d), (x + a * s, -.03, w * h + d)], [(0, 1, 2, 3)], m, False, M)
            else: t.add([(x + a * s, -.03, w * h), (x + a * s + d, -.03, w * h), (x + a * s + d, -.03, q * h), (x + a * s, -.03, q * h)], [(0, 1, 2, 3)], m, False, M)
        t.add([(x, -.03, .84 * h), (x + .75 * s, -.03, .84 * h), (x + .75 * s, -.03, .84 * h + d), (x, -.03, .84 * h + d)], [(0, 1, 2, 3)], m, False, M)
def gebaelk(t, M, L, h, tri=True):
    """Gebälk entlang x: Architrav, blauer Fries mit weißen Triglyphen, Goldkante"""
    t.kasten(0, 0, 0, L, .9, h * .42, 'marmor', .03, M); t.kasten(0, 0, h * .42, L - .06, .84, h * .4, 'blau', .001, M); t.kasten(0, 0, h * .8, L + .3, 1.2, h * .2, 'marmor', .03, M); t.kasten(0, 0, h * .77, L + .1, 1.0, .06, 'gold', .001, M)
    if tri:
        n = max(2, round(L / 1.3))
        for i in range(n + 1): x = -L / 2 + .2 + (L - .4) * i / n; [t.kasten(x + q, -.45, h * .43, .11, .1, h * .37, 'marmor', .001, M) for q in (-.15, 0, .15)]; i < n and t.dreh([(h * .13, 0), (.001, .05)], 'gold', 8, M @ T3(x + (L - .4) / n / 2, -.44, h * .62) @ RX, False)
def giebel(t, M, W, h, bild=True):
    """Dreiecksgiebel mit rotem Feld, Sonne, Ranken und Akroterien, Blick nach -y"""
    t.add([(-W / 2, .1, 0), (W / 2, .1, 0), (0, .1, h)], [(0, 1, 2)], 'rot', False, M); [t.rohr([pt(M, s * (W / 2 + .1), -.05, .08), pt(M, 0, -.05, h + .1)], .2, 'marmor', 4) or t.rohr([pt(M, s * (W / 2 - .3), -.16, .12), pt(M, 0, -.16, h - .1)], .05, 'gold', 4) for s in (-1, 1)]
    if bild:
        N = M @ T3(0, .02, h * .4); t.dreh([(h * .22, 0), (h * .18, .12), (.001, .14)], 'gold', 14, N @ RX, False); [t.add([(cos(a - .12) * h * .25, -.04, sin(a - .12) * h * .25), (cos(a + .12) * h * .25, -.04, sin(a + .12) * h * .25), (cos(a) * h * .38, -.04, sin(a) * h * .38)], [(0, 1, 2)], 'gold', False, N) for a, _, _ in kreis(12)]
        for s in (-1, 1): t.rohr([pt(M, s * h * .55, 0, h * .22), pt(M, s * W * .2, 0, h * .3), pt(M, s * W * .3, 0, h * .14), pt(M, s * W * .42, 0, h * .1)], [.1, .09, .07, .02], 'gold', 5); [blatt(t, M @ T3(s * W * q, -.03, h * .2) @ RX @ RZ(pi / 2 - s * .5), .45, 'gold') for q in (.16, .24, .32)]
    for x, z in ((-W / 2, .1), (0, h + .1), (W / 2, .1)): palmette(t, M @ T3(x, 0, z), .62)
def palmette(t, M, s):
    for k in range(5): a = pi * (.12 + .76 * k / 4); t.add([(0, 0, 0), (cos(a - .2) * s * .6, -.04, sin(a - .2) * s * .6), (cos(a) * s, 0, sin(a) * s), (cos(a + .2) * s * .6, -.04, sin(a + .2) * s * .6)], [(0, 1, 2, 3)], 'gold', False, M)
def dachziegel(t, M, W, D, h, m='ziegel'):
    """Satteldach, First entlang y, mit Ziegelrippen"""
    t.add([(-W / 2, -D / 2, 0), (0, -D / 2, h), (W / 2, -D / 2, 0), (-W / 2, D / 2, 0), (0, D / 2, h), (W / 2, D / 2, 0)], [(0, 1, 4, 3), (1, 2, 5, 4), (0, 3, 5, 2)], m, False, M); n = int(D / .85)
    for i in range(n + 1): y = -D / 2 + D * i / n; [t.rohr([pt(M, s * W / 2, y, .03), pt(M, 0, y, h + .03)], .07, m, 4) for s in (-1, 1)]
    t.rohr([pt(M, 0, -D / 2, h + .05), pt(M, 0, D / 2, h + .05)], .14, m, 5)
def amphore(t, M, s, m='ton', b='schwarz'):
    t.dreh([(.001, 0), (.16 * s, .01), (.12 * s, .07 * s), (.32 * s, .4 * s), (.4 * s, .72 * s)], m, 12, M); t.dreh([(.4 * s, .72 * s), (.41 * s, .85 * s), (.36 * s, 1.0 * s)], b, 12, M); t.dreh([(.36 * s, 1.0 * s), (.16 * s, 1.18 * s), (.13 * s, 1.4 * s), (.21 * s, 1.5 * s), (.15 * s, 1.5 * s), (.1 * s, 1.35 * s)], m, 12, M); t.dreh([(.35 * s, .46 * s), (.37 * s, .5 * s), (.37 * s, .54 * s)], b, 12, M); [t.rohr([pt(M, q * .13 * s, 0, 1.4 * s), pt(M, q * .33 * s, 0, 1.38 * s), pt(M, q * .36 * s, 0, 1.0 * s)], .035 * s, b, 5) for q in (-1, 1)]
def oleander(t, x, y, z, s, m='oleander'): laub(t, x, y, z + .5 * s, .6 * s, .6 * s, .5 * s, 'olive', 40, .2 * s, True, 'olive2'); [bluete(t, T3(x + d.x * .62 * s, y + d.y * .62 * s, z + .55 * s + d.z * .5 * s) @ KX(-d.y) @ KY(d.x), .15 * s, m, 5, 'gold', .4, 1) for d in [Vector((cos(k * 2.4) * .8, sin(k * 2.4) * .8, .15 + .1 * (k % 6))) for k in range(11)]]
def feuerschale(t, M, s): t.dreh([(.12 * s, 0), (.55 * s, .22 * s), (.62 * s, .4 * s), (.54 * s, .4 * s), (.4 * s, .28 * s)], 'bronze', 12, M); t.dreh([(.5 * s, .33 * s), (.001, .36 * s)], 'glut', 10, M); [t.dreh([(.14 * s, 0), (.18 * s, .2 * s), (.001, .75 * s * q)], 'flamme', 5, M @ T3(cos(a) * .2 * s, sin(a) * .2 * s, .3 * s), False) for a, q in ((0, 1), (2.1, .75), (4.2, .85))]
def stufen(t, W, D, n, h, m='marmor'): [t.kasten(0, 0, i * h - (.4 if not i else 0), W - i * .9, D - i * .9, h + (.4 if not i else 0), m, .04, None, 1 - .03 * (i % 2)) for i in range(n)]

# ---------- Zeustempel (22 x 12, Säulen ±8.6 x ±4.2, Front nach -y) ----------
t = Teil('tempel'); stufen(t, 22.6, 12.8, 3, .5)
for i in range(7):
    for y in (-4.2, 4.2): saeule(t, T3(-8.6 + i * 2.867, y, 1.5), .52, 6.4, 10)
for y in (0,): [saeule(t, T3(s * 8.6, y, 1.5), .52, 6.4, 10) for s in (-1, 1)]
gebaelk(t, T3(0, -4.2, 7.9), 19.2, 1.5); gebaelk(t, T3(0, 4.2, 7.9) @ RZ(pi), 19.2, 1.5); [gebaelk(t, T3(s * 9.1, 0, 7.9) @ RZ(s * pi / 2), 8.6, 1.5) for s in (-1, 1)]; t.kasten(0, 0, 9.1, 18, 8, .3, 'blau', .02); giebel(t, T3(0, -4.9, 9.4), 19.8, 3.6); giebel(t, T3(0, 4.9, 9.4) @ RZ(pi), 19.8, 3.6, False); dachziegel(t, T3(0, 0, 9.35), 20.6, 9.9, 3.65); maeander(t, T3(0, -6.42, .05), 22, .4, 'gold')
t.kasten(0, 2.6, 1.5, 15, .5, 6.4, 'marmor2', .05); maeander(t, T3(0, 2.32, 6.6), 14.6, .8, 'gold', 'rot'); t.kasten(0, 1.4, 1.5, 3.6, 2.2, 1.0, 'marmor', .05); t.kasten(0, 1.9, 2.5, 2.4, .5, 3.4, 'gold', .08); t.kasten(0, 1.3, 2.5, 2.2, 1.2, .9, 'gold', .08)   # Zeus auf dem Thron
t.dreh([(.75, 0), (.62, .5), (.7, 1.2), (.5, 1.7), (.2, 1.9)], 'elfenbein', 10, T3(0, 1.45, 3.3)); t.kugel(0, 1.4, 5.55, .34, .36, .42, 'elfenbein', 10, 7); t.kugel(0, 1.2, 5.3, .28, .26, .34, 'gold', 8, 5); t.dreh([(.38, 0), (.4, .08), (.36, .14)], 'gold', 10, T3(0, 1.4, 5.68)); [t.rohr([(s * .7, 1.4, 4.9), (s * 1.15, 1.0, 4.4), (s * 1.2, .4, 4.3 if s < 0 else 5.0)], .17, 'elfenbein', 6) for s in (-1, 1)]; [t.rohr([(s * .35, 1.1, 3.5), (s * .4, .2, 3.45), (s * .4, .2, 2.4)], .24, 'gold', 7) for s in (-1, 1)]
for a, b in (((1.2, .4, 5.0), (1.5, .3, 5.6)), ((1.5, .3, 5.6), (1.15, .3, 5.7)), ((1.15, .3, 5.7), (1.5, .2, 6.5))): t.rohr([a, b], [.08, .03], 'blitz', 4)
[feuerschale(t, T3(s * 3.2, -1.5, 1.5) , 1.1) for s in (-1, 1)]; t.fertig(.78, 3)

# ---------- Stoa (Wand y .8.., Säulen y -3.2; Mitte bei z -13 -> hier Ursprung zwischen beiden) ----------
t = Teil('stoa'); t.kasten(0, 0, -.4, 24, 6.2, .55, 'marmor', .06); t.kasten(0, 2, 0, 22, .8, 4.7, 'putz', .05); maeander(t, T3(0, 1.58, 3.7), 21.6, .7, 'gold', 'blau'); t.kasten(0, 1.55, .1, 21.8, .1, 1.1, 'rot', .001)
for i in range(9): saeule(t, T3(-10 + i * 2.5, -2, .12), .34, 4.4, 9, 'dorisch', i % 2 == 0)
gebaelk(t, T3(0, -2, 4.5), 23, 1.0); t.add([(-12, -3.0, 5.4), (12, -3.0, 5.4), (12, 2.8, 5.4), (-12, 2.8, 5.4), (-12, .2, 7.0), (12, .2, 7.0)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (0, 3, 2, 1)], 'ziegel', False); [t.rohr([(-12 + i * .8, -3.05, 5.43), (-12 + i * .8, .2, 7.03)], .07, 'ziegel', 4) for i in range(31)]; t.rohr([(-12, .2, 7.05), (12, .2, 7.05)], .15, 'ziegel', 5)
for i in range(4):   # Wandbilder: Helden als schwarze Figuren auf Rot, Statuen davor
    x = -8.25 + i * 5.5; t.kasten(x, 1.56, 1.4, 3.0, .08, 2.0, 'ton', .001); t.dreh([(.28, 0), (.001, .03)], 'schwarz', 8, T3(x, 1.5, 2.95) @ RX, False); t.add([(x + a, 1.48, z) for a, z in ((-.35, 1.5), (-.1, 2.1), (-.3, 2.6), (.3, 2.65), (.15, 2.1), (.5, 1.5), (.3, 1.5), (0, 1.95), (-.15, 1.5))], [(0, 1, 7, 8), (1, 2, 3, 4), (1, 4, 7), (4, 5, 6, 7)], 'schwarz', False); t.rohr([(x - 1.0, 1.48, 1.5), (x + .9, 1.48, 3.1)], .03, 'schwarz', 3); t.dreh([(.42, 0), (.001, .05)], 'gold', 10, T3(x + .75, 1.5, 2.3) @ RX, False)
[amphore(t, T3(x, .9, .15), .85) for x in (-10.4, -5.4, 0, 5.5, 10.4)]; t.fertig(.75, 1.5)

# ---------- Arena (Radius 12,5; Öffnung nach -y), Tor, Statuen ----------
t = Teil('arena'); R = 12.5; A = [a for a in [pi * 2 * k / 40 for k in range(41)]]
def ringstueck(r0, r1, z0, z1, m, a0, a1, n=30, c=1):
    P = [a0 + (a1 - a0) * i / n for i in range(n + 1)]; v = [(cos(a) * r, sin(a) * r, z) for a in P for r, z in ((r0, z0), (r0, z1), (r1, z1), (r1, z0))]; t.add(v, [q for i in range(n) for o in (i * 4,) for q in ((o, o + 4, o + 5, o + 1), (o + 1, o + 5, o + 6, o + 2), (o + 2, o + 6, o + 7, o + 3))] + [(0, 1, 2, 3), (n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4)], m, False, None, c)
g0, g1 = -pi / 2 + .44, 1.5 * pi - .44
ringstueck(R - .75, R - .1, -.4, 2.0, 'marmor2', g0, g1); ringstueck(R - .85, R - .05, 2.0, 2.2, 'gold', g0, g1); [ringstueck(R - .1 + .62 * k, R + .52 + .62 * k, -.4, 2.35 + .5 * k, 'marmor' if k % 2 else 'marmor2', g0, g1) for k in range(4)]; ringstueck(R + 2.38, R + 3.0, -.4, 5.0, 'marmor2', g0, g1)
for k in range(21):
    a = g0 + (g1 - g0) * (k + .5) / 21; N = RZ(a) @ T3(R + 2.7, 0, 0); t.dreh([(.32, 5.0), (.26, 5.2), (.22, 7.0), (.36, 7.4)], 'marmor', 8, N, False)
    if k % 3 == 1: t.add([pt(RZ(a) @ T3(R - .9, 0, 0), 0, y, z) for y, z in ((-.7, 1.95), (.7, 1.95), (.7, .5), (0, .1), (-.7, .5))], [(0, 1, 2, 3, 4)], 'rot' if k % 2 else 'blau', False)
ringstueck(R + 2.3, R + 3.1, 7.4, 8.0, 'marmor', g0, g1); ringstueck(R + 2.25, R + 3.15, 7.95, 8.1, 'gold', g0, g1)
t.dreh([(R - .7, .02), (R - 1.3, .05), (.001, .06)], 'arenasand', 32, None, False); [t.dreh([(r + .2, .07), (r, .07)], 'rot', 36) for r in (4, 10.4)]; [t.add([(cos(a + d) * r, sin(a + d) * r, .075) for r, d in ((.4, -.3), (3.6, 0), (.4, .3))], [(0, 1, 2)], 'gold', False) for a, _, _ in kreis(8)]
for s in (-1, 1): saeule(t, T3(s * 4.4, -R - .2, 0), .6, 6, 12); t.kasten(s * 5.6, -R + .5, -.3, 1.5, 2.4, 5.4, 'marmor2', .06); feuerschale(t, T3(s * 5.6, -R + .5, 5.1), 1.2)
gebaelk(t, T3(0, -R - .2, 6), 10.4, 1.3); giebel(t, T3(0, -R - .7, 7.3), 10.4, 2.3); giebel(t, T3(0, -R + .3, 7.3) @ RZ(pi), 10.4, 2.3, False); t.fertig(.78, 2)

# ---------- Rundtempel der Artemis (Säulen Radius 5) ----------
t = Teil('rundtempel'); [t.dreh([(6.9 - .5 * k, -.3 if not k else .22 * k), (6.9 - .5 * k, .22 * (k + 1)), (6.3 - .5 * k, .22 * (k + 1))], 'marmor', 24, None, False) for k in range(2)]; t.dreh([(5.9, .44), (.001, .46)], 'marmor2', 24)
for a, _, _ in kreis(8): saeule(t, T3(*PO(a, 5, .42)) @ RZ(a + pi / 2), .42, 4.7, 10)
t.dreh([(4.5, 5.1), (5.6, 5.1), (5.6, 5.5), (5.5, 5.5), (5.5, 5.95), (6.0, 6.0), (6.0, 6.25), (4.4, 6.25), (4.4, 5.1)], 'marmor', 24, None, False); t.dreh([(5.52, 5.52), (5.52, 5.93)], 'blau', 24, None, False); t.dreh([(6.1, 6.25), (4.3, 7.4), (2.0, 8.4), (.05, 8.8)], 'ziegel', 24, None, False); t.dreh([(.3, 8.7), (.5, 9.0), (.2, 9.4), (.35, 9.7), (.001, 10.2)], 'gold', 8); [palmette(t, RZ(a + pi / 2) @ T3(0, -5.95, 6.2), .55) for a, _, _ in kreis(12)]
t.dreh([(.9, .44), (.8, .7), (.7, .75), (.7, 1.3), (.95, 1.4), (.95, 1.55), (.001, 1.56)], 'gold', 12, None, False); t.sichel(0, 0, 2.6, .8, .14, 'blitz'); [oleander(t, *PO(a, 6.9, 0), .9) for a in (.4, 1.6, 2.75, 3.6)]; t.fertig(.78, 1.5)

# ---------- Goldener Apfelbaum, Hecke, Toter Baum, Schilf ----------
t = Teil('goldbaum'); dornast(t, [(0, 0, -.4), (.15, .1, 1.2), (-.2, .15, 2.6), (.1, 0, 4.0)], .62, .3, 9, 0, I4, 'rinde'); Q = [(-2.1, .5, 4.6), (2.0, -.4, 4.9), (.2, 1.8, 4.9), (-.3, -1.7, 5.0), (.2, .1, 6.1)]; [dornast(t, [(0, .1, 2.6), (x * .5, y * .5, 3.8), (x, y, z)], .28, .1, 6, 0, I4, 'rinde') for x, y, z in Q]; [dornast(t, [(0, 0, .3), (cos(a) * .8, sin(a) * .8, .05), (cos(a) * 1.5, sin(a) * 1.5, -.2)], .3, .06, 6, 0, I4, 'rinde') for a in (.3, 1.6, 2.9, 4.2, 5.4)]
[laub(t, x, y, z + .3, 1.7, 1.7, 1.25, 'olive', 52, .62, True, 'goldlaub') for x, y, z in Q]
for k, (x, y, z) in enumerate(Q): [t.kugel(x + cos(j * 2.1 + k) * 1.35, y + sin(j * 2.1 + k) * 1.35, z - .55 + .3 * (j % 2), .24, .24, .24, 'goldapfel', 8, 6) for j in range(3)]
[t.kugel(x, y, .16, .2, .2, .2, 'goldapfel', 8, 6) for x, y in ((1.8, .6), (-1.5, 1.3), (.6, -1.9))]; t.fertig(.7, 1.5)
t = Teil('hecke'); laub(t, 0, 0, .65, 1.25, .8, .75, 'olive', 90, .24, True, 'olive2'); [bluete(t, T3(x, y, z) @ KX(a), .2, m, 5, 'gold', .4, 1) for x, y, z, a, m in ((-.6, -.7, .9, .9, 'oleander'), (.3, -.8, .6, 1.1, 'papier'), (.8, -.5, 1.0, .7, 'oleander'), (-.2, .75, .8, -.9, 'oleander'), (0, 0, 1.45, 0, 'papier'), (.6, .6, 1.1, -.6, 'oleander'))]; t.fertig(.65, .7)
t = Teil('totbaum'); P0 = [(0, 0, -.3), (.1, .05, 1.2), (-.12, 0, 2.4), (.25, .1, 3.6)]; dornast(t, P0, .34, .12, 7, 0, I4, 'totholz'); [dornast(t, q, .13, .02, 5, 0, I4, 'totholz') for q in ([(0, 0, 1.7), (.8, .2, 2.5), (1.4, .1, 2.4)], [(-.1, 0, 2.2), (-.8, -.2, 3.0), (-.9, -.1, 3.9)], [(.1, 0, 2.9), (.2, .8, 3.4), (.1, 1.2, 4.1)], [(.2, .1, 3.4), (.7, 0, 4.2), (.5, 0, 4.9)])]; t.fertig(.6, 1)
t = Teil('schilf'); rs = random.Random(4)
for k in range(9): a = k * 2.4; r_ = .1 + .05 * k; x, y = cos(a) * r_, sin(a) * r_; h = rs.uniform(1.1, 1.8); q = rs.uniform(-.2, .2); t.rohr([(x, y, -.1), (x + q * .4, y, h * .6), (x + q, y, h)], [.025, .02, .012], 'olive', 3); (k % 3 == 0) and t.dreh([(.001, h * .92), (.05, h * .95), (.05, h * 1.12), (.001, h * 1.15)], 'rinde', 5, T3(x + q, y, 0))
t.fertig(.6, .5)

# ---------- Augiasstall (18 x 5), Kykladenhaus-Reste, Unterweltstor ----------
t = Teil('stall'); t.kasten(0, 0, -.3, 18, 5, 3.6, 'bruch', .08); t.add([(-9.4, -3.1, 3.2), (9.4, -3.1, 3.2), (9.4, 3.1, 3.2), (-9.4, 3.1, 3.2), (-9.4, 0, 5.0), (9.4, 0, 5.0)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (0, 3, 2, 1)], 'ziegel', False); [t.rohr([(-9.4 + i * .94, s * 3.12, 3.22), (-9.4 + i * .94, 0, 5.03)], .07, 'ziegel', 4) for i in range(21) for s in (-1, 1)]; t.rohr([(-9.4, 0, 5.05), (9.4, 0, 5.05)], .14, 'ziegel', 5)
for s in (-1, 1):
    for i in range(5): x = -7.2 + 3.6 * i; N = (I4 if s < 0 else RZ(pi)) @ T3(x, -2.52, 0); t.add([(-1.1, 0, 0), (1.1, 0, 0), (1.1, 0, 2.4), (-1.1, 0, 2.4)], [(0, 1, 2, 3)], 'dunkel', False, N); [t.kasten(q, -.06, 0, .22, .16, 2.5, 'holz', .02, N) for q in (-1.1, 1.1)]; t.kasten(0, -.06, 2.4, 2.6, .2, .24, 'holz', .02, N); t.kasten(0, -.08, .1, 2.1, .1, .12, 'holz', .01, N); t.kasten(0, -.08, .75, 2.1, .1, .12, 'holz', .01, N); [t.kasten(q, -.08, .1, .1, .1, 1.0, 'holz', .01, N) for q in (-.6, 0, .6)]; (i % 2 == 0) and laub(t, *pt(N, .4, -.4, .15), .5, .35, .2, 'heu', 14, .3)
t.fertig(.65, 1.5)
t = Teil('unterwelt'); ru = random.Random(9)
for s in (-1, 1):
    for k in range(5): z = -.5 + k * 1.25; w = 1.9 - .16 * k; t.kasten(s * 3.0 + ru.uniform(-.15, .15), ru.uniform(-.1, .1), z, w, 1.8, 1.3, 'finster', .12, None, ru.uniform(.8, 1.1))
    t.kugel(s * 3.0, -1.0, 4.4, .5, .4, .6, 'elfenbein', 9, 6); [t.kugel(s * 3.0 + q * .19, -1.36, 4.45, .13, .1, .15, 'glut', 6, 4) for q in (-1, 1)]; t.kasten(s * 3.0, -1.05, 3.85, .5, .5, .25, 'elfenbein', .05); feuerschale(t, T3(s * 4.9, -1.2, 0), 1.3); [t.kristall(s * (4.4 + .5 * k), .6 - .5 * k, -.2, .35, 1.8 + 1.4 * (k % 2), 'finster', 5, s * .2, k) for k in range(3)]
t.kasten(0, 0, 5.5, 8.6, 2.0, 1.3, 'finster', .15); t.add([(-3.8, -1.02, 6.8), (3.8, -1.02, 6.8), (0, -1.02, 9.2), (-3.8, .9, 6.8), (3.8, .9, 6.8), (0, .9, 9.2)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], 'finster', False); maeander(t, T3(0, -1.06, 5.75), 8.2, .75, 'glut')
for q in (-1.4, 0, 1.4): M = T3(q, -1.2, 7.3 + (.5 if not q else 0)); t.kugel(*pt(M, 0, 0, 0), .42, .5, .45, 'finster', 8, 6); t.kugel(*pt(M, 0, -.5, -.12), .22, .35, .2, 'finster', 7, 5); [t.dreh([(.12, 0), (.01, .42)], 'finster', 4, M @ T3(s * .25, 0, .35), False) or t.kugel(*pt(M, s * .17, -.4, .12), .07, .06, .07, 'glut', 5, 4) for s in (-1, 1)]
t.fertig(.6, 2)

t = Teil('hoehle'); rh = random.Random(12)
for k in range(9):
    a = pi * (k + .0) / 8; r = rh.uniform(.55, .85); t.kugel(cos(a) * 1.9, .2 + rh.uniform(-.2, .2), .3 + sin(a) * 2.5, r, r * 1.1, r, 'bruch', 7, 5, rh.uniform(.6, .9))
t.add([(cos(pi * k / 10) * 1.75, 0, .2 + sin(pi * k / 10) * 2.4) for k in range(11)] + [(-1.75, 0, -.3), (1.75, 0, -.3)], [tuple(range(13))], 'dunkel', False); [t.kugel(x, -1.2 + y, .12, .16, .16, .12, 'elfenbein', 7, 5) or t.rohr([(x - .4, -1.5 + y, .08), (x + .4, -1.3 + y, .08)], .05, 'elfenbein', 5) for x, y in ((-1.4, 0), (1.5, .2))]; t.fertig(.6, 1)

# ---------- Welttor (Durchgang 6 m), Verliesburg Tiryns (Radius 8,4, Eingang y -9) ----------
t = Teil('tor')
for s in (-1, 1): t.kasten(s * 4.1, 0, -.4, 2.0, 2.0, 1.4, 'marmor2', .06); maeander(t, T3(s * 4.1, -1.03, .3), 1.8, .5, 'gold', 'rot'); [saeule(t, T3(s * 4.1 + q * .5, -.35 * 0, 1.0), .36, 5.0, 11) for q in (0,)]; [saeule(t, T3(s * 4.1 + q * .72, .6, 1.0), .2, 5.0, 7, 'dorisch', False) for q in (-1, 1)]; oleander(t, s * 5.5, -.6, 0, 1.1); amphore(t, T3(s * 5.5, .7, 0), 1.2); feuerschale(t, T3(s * 4.1, 0, 8.0), .9)
gebaelk(t, T3(0, 0, 6.0), 10.4, 1.4); t.kasten(0, 0, 7.4, 10.0, 1.4, .3, 'marmor', .04); giebel(t, T3(0, -.5, 7.6), 6.6, 2.4); giebel(t, T3(0, .5, 7.6) @ RZ(pi), 6.6, 2.4, False); [t.add([(s * 3.4, -.55, 7.6), (s * 3.4, .55, 7.6), (0, .55, 10.05), (0, -.55, 10.05)], [(0, 1, 2, 3)], 'ziegel', False) for s in (-1, 1)]; t.fertig(.8, 1.5)
t = Teil('turm'); rz_ = random.Random(3)
for lage in range(7):
    z = -.5 + lage * 1.45; n = 20
    for i in range(n):
        a = 2 * pi * (i + .5 * (lage % 2)) / n + .08; d = abs((a + pi / 2 + pi) % (2 * pi) - pi)
        if d < .2 and lage < 3: continue
        t.kasten(0, 0, z, 1.5, 2 * pi * 7.7 / n * .97, 1.42, 'bruch', .13, RZ(a) @ T3(7.35 - lage * .06 + rz_.uniform(-.08, .08), 0, 0), rz_.uniform(.78, 1.08))
t.dreh([(6.7, -.5), (6.6, 9.6), (.001, 9.7)], 'bruch', 20, None, False, 0, .5); t.dreh([(7.9, 9.55), (7.9, 9.9), (6.5, 9.9)], 'marmor', 24, None, False)
for a, _, _ in kreis(12, 1, .26): saeule(t, T3(*PO(a, 5.6, 9.8)) @ RZ(a), .36, 4.0, 8, 'dorisch', False)
t.dreh([(6.3, 13.7), (6.3, 14.3), (6.6, 14.4), (6.6, 14.7)], 'marmor', 24, None, False); t.dreh([(6.32, 13.9), (6.32, 14.2)], 'rot', 24, None, False); t.dreh([(6.8, 14.7), (4.4, 16.1), (1.8, 17.2), (.05, 17.6)], 'ziegel', 20, None, False); t.dreh([(.4, 17.4), (.6, 17.9), (.2, 18.4), (.001, 19.2)], 'gold', 8); t.dreh([(4.4, 9.8), (4.4, 13.8)], 'putz', 16, None, False)
t.kasten(0, -7.8, 3.7, 4.8, 2.2, 1.0, 'marmor2', .1); [t.kasten(s * 1.85, -7.9, -.4, 1.1, 2.1, 4.2, 'marmor2', .1) for s in (-1, 1)]; t.add([(-1.35, -8.8, 0), (1.35, -8.8, 0), (1.35, -8.8, 3.7), (-1.35, -8.8, 3.7)], [(0, 1, 2, 3)], 'dunkel', False)   # Löwentor: Säule zwischen zwei Löwen
t.add([(-2.2, -8.6, 4.7), (2.2, -8.6, 4.7), (0, -8.6, 8.0), (-2.2, -8.2, 4.7), (2.2, -8.2, 4.7), (0, -8.2, 8.0)], [(0, 1, 2), (0, 2, 5, 3), (1, 4, 5, 2)], 'marmor', False); t.dreh([(.16, 4.7), (.2, 6.6), (.32, 6.8)], 'gold', 8, T3(0, -8.75, 0))
for s in (-1, 1): t.rohr([(s * 1.5, -8.8, 4.95), (s * 1.0, -8.85, 5.6), (s * .55, -8.85, 6.2)], [.3, .3, .24], 'gold', 7); t.kugel(s * .5, -8.95, 6.55, .28, .3, .3, 'gold', 8, 6); t.kugel(s * .56, -8.8, 6.5, .38, .2, .4, 'bronze', 8, 5); [t.rohr([(s * x, -8.85, z), (s * x * .8, -8.95, 4.75)], .09, 'gold', 5) for x, z in ((1.6, 5.2), (.6, 5.9))]; t.rohr([(s * 1.6, -8.8, 5.1), (s * 1.95, -8.8, 5.3), (s * 1.75, -8.8, 5.75)], .05, 'gold', 5); feuerschale(t, T3(s * 3.3, -9, 0), 1.2)
t.fertig(.62, 3)

# ---------- Säule, Brunnen, Stand, Portal, Tafel, Laterne, Krug, Sprungscheibe ----------
t = Teil('saeule'); saeule(t, I4, .42, 3.0, 12); t.dreh([(.62, 3.0), (.62, 3.05), (.001, 3.05)], 'marmor', 10, None, False); ranke(t, [(cos(k * .9) * .46, sin(k * .9) * .46, .3 + k * .28) for k in range(8)], .02, 'olive', 9, 'olive', .26); t.fertig(.7, .8)
t = Teil('brunnen'); [t.dreh([(2.5 - .3 * k, -.2 if not k else .16 * k), (2.5 - .3 * k, .16 * (k + 1)), (2.1 - .3 * k, .16 * (k + 1))], 'marmor', 24, None, False) for k in range(2)]; t.dreh([(1.8, .3), (1.75, .75), (1.95, .85), (1.9, .95), (1.65, .95), (1.6, .5)], 'marmor', 20, None, False); t.dreh([(1.62, .8), (.001, .82)], 'wasser', 18); t.dreh([(1.82, .5), (1.86, .56), (1.8, .62)], 'gold', 20); t.dreh([(.5, .3), (.3, .6), (.24, 1.5), (.9, 1.9), (1.0, 2.05), (.85, 2.05), (.3, 1.95)], 'marmor', 14); t.dreh([(.86, 1.98), (.001, 2.0)], 'wasser', 14); amphore(t, T3(0, 0, 1.95), .85, 'gold', 'blau'); [t.rohr(bogen(PO(a, .95, 2.0), PO(a, 1.15, 2.0), PO(a, 1.3, 1.4), PO(a, 1.32, .82), 5), .035, 'schimmer', 4) for a, _, _ in kreis(8)]; t.fertig(.78, .8)
t = Teil('portal'); [t.kasten(0, 0, -.2 + .15 * k, 3.4 - .4 * k, 1.7 - .3 * k, .35, 'marmor', .04) for k in range(2)]; [saeule(t, T3(s * 1.2, 0, .25), .2, 2.6, 9) for s in (-1, 1)]; t.kasten(0, 0, 2.85, 3.1, .7, .3, 'marmor', .03); giebel(t, T3(0, -.25, 3.15), 3.1, .8, False); t.add([(-1.55, .3, 3.15), (1.55, .3, 3.15), (0, .3, 3.95)], [(0, 1, 2)], 'rot', False); t.add([(-1.02, 0, .3), (1.02, 0, .3), (1.02, 0, 2.85), (-1.02, 0, 2.85)], [(0, 1, 2, 3)], 'schimmer', False); t.fertig(.8, .6)
t = Teil('tafel'); t.kasten(0, .1, -.1, .9, .5, .25, 'marmor', .03); t.kasten(0, .1, .1, .75, .24, 1.55, 'marmor', .03); t.add([(-.45, -.04, 1.65), (.45, -.04, 1.65), (0, -.04, 2.0), (-.45, .24, 1.65), (.45, .24, 1.65), (0, .24, 2.0)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], 'rot', False); [t.kasten(-.02 * (k % 2), -.03, 1.38 - .13 * k, .56 - .08 * (k % 3), .02, .035, 'schwarz', .001) for k in range(7)]; maeander(t, T3(0, -.03, .2), .72, .16, 'gold'); palmette(t, T3(0, .1, 1.95), .25); t.fertig(.8, .5)
t = Teil('laterne'); [t.rohr([(cos(a) * .38, sin(a) * .38, 0), (cos(a) * .1, sin(a) * .1, 1.2), (cos(a) * .3, sin(a) * .3, 2.0)], .035, 'bronze', 5) for a in (0, 2.09, 4.19)]; t.dreh([(.13, 1.15), (.16, 1.2), (.13, 1.25)], 'gold', 8); feuerschale(t, T3(0, 0, 1.9), .62); t.fertig(.85, 1)
t = Teil('zerbrich'); amphore(t, I4, .78); t.fertig(.75, .4)
t = Teil('amphoren'); amphore(t, T3(-.8, 0, 0), .8); amphore(t, T3(0, .15, 0), .95, 'schwarz', 'ton'); amphore(t, T3(.8, -.05, 0), .75); amphore(t, T3(.35, -.75, .3) @ RX @ RZ(.4), .6); t.fertig(.75, .4)
t = Teil('sprung'); t.dreh([(1.38, -.2), (1.4, .1), (1.28, .2), (.001, .24)], 'marmor', 24, None, False); t.dreh([(1.2, .222), (1.12, .23), (1.05, .235)], 'rot', 24); t.dreh([(1.0, .235), (.72, .245)], 'blau', 24); [t.add([(cos(a + d) * r, sin(a + d) * r, .262) for r, d in ((.76, -.1), (.76, .02), (.96, .1), (.96, -.02))], [(0, 1, 2, 3)], 'gold', False) for a, _, _ in kreis(16)]; t.dreh([(.5, .25), (.42, .34), (.001, .38)], 'gold', 12); [t.add([(cos(a - .12) * .5, sin(a - .12) * .5, .262), (cos(a + .12) * .5, sin(a + .12) * .5, .262), (cos(a) * .7, sin(a) * .7, .262)], [(0, 1, 2)], 'gold', False) for a, _, _ in kreis(12)]; t.fertig(.9, .3)

# ---------- Ferne: Ägäis, Inseln, Akropolis und der Olymp über den Wolken (Breite 360 m) ----------
t = Teil('landmark'); t.add([(-200, 40, -12), (200, 40, -12), (200, 40, 15), (-200, 40, 15)], [(0, 1, 2, 3)], 'fernmeer', False); [t.add([(x, 39, z), (x + l, 39, z), (x + l * .9, 39, z + .35), (x + l * .1, 39, z + .35)], [(0, 1, 2, 3)], 'schaum', False) for x, z, l in [(rr.uniform(-190, 170), rr.uniform(2, 14), rr.uniform(5, 18)) for _ in range(40)]]
for x, w, h, m in ((-150, 34, 26, 'ferne'), (-96, 22, 15, 'fern2'), (120, 30, 22, 'ferne'), (168, 26, 34, 'fern2'), (62, 16, 11, 'ferne')): P = [(x + w * q, h * k + 12) for q, k in ((-1, -.3), (-.7, .3), (-.45, .42), (-.2, .9), (.05, 1), (.25, .7), (.5, .55), (.8, .2), (1, -.3))]; t.add([(a, 38, z) for a, z in P], [tuple(range(9))], m, False)
P = [(-70, 10), (-52, 40), (-40, 46), (-26, 78), (-14, 84), (0, 104), (12, 88), (24, 92), (38, 58), (54, 44), (74, 10)]; t.add([(x, 60, z) for x, z in P], [tuple(range(11))], 'olymp', False); t.add([(x, 59, z) for x, z in ((-26, 78), (-14, 84), (0, 104), (12, 88), (24, 92), (17, 80), (8, 84), (2, 74), (-6, 82), (-16, 72))], [(0, 1, 8, 9), (1, 2, 7, 8), (2, 3, 6, 7), (3, 4, 5, 6)], 'schnee', False)
for dx, dz, q in ((-52, 36, 1.4), (-24, 42, 1.7), (12, 36, 1.8), (44, 40, 1.5), (-150, 74, 1.3), (128, 80, 1.5), (-92, 92, 1.0)): [t.kugel(dx + a * q, 55 - q, dz + b * q, 9 * q * c, 2, 4.6 * q * c, 'wolke', 10, 6) for a, b, c in ((-11, 0, .8), (-2, 2.2, 1.15), (8, .6, .95))]
def fern_tempel(x, y, z, s): t.kasten(x, y, z, 20 * s, 2, 1.6 * s, 'fernbau', .01); [t.kasten(x - 8.5 * s + 2.43 * s * i, y, z + 1.6 * s, 1.0 * s, 1, 6 * s, 'fernbau', .01) for i in range(8)]; t.kasten(x, y, z + 7.6 * s, 19 * s, 2, 1.4 * s, 'fernbau', .01); t.add([(x - 10 * s, y - 1, z + 9 * s), (x + 10 * s, y - 1, z + 9 * s), (x, y - 1, z + 12.6 * s)], [(0, 1, 2)], 'ferndach', False)
fern_tempel(0, 58, 100, .8); fern_tempel(-104, 30, 26, 1.2); fern_tempel(98, 32, 24, .9); t.add([(-130, 34, 10), (-80, 34, 10), (-86, 34, 26), (-122, 34, 27)], [(0, 1, 2, 3)], 'fern3', False); t.add([(80, 34, 8), (118, 34, 8), (112, 34, 24), (84, 34, 24)], [(0, 1, 2, 3)], 'fern3', False)
for x, s in ((-30, 1), (40, 1.3), (150, .9)): t.add([(x - 5 * s, 37, 6), (x + 5 * s, 37, 6), (x + 6 * s, 37, 8.4), (x - 6.5 * s, 37, 9)], [(0, 1, 2, 3)], 'fern3', False); t.add([(x - 3 * s, 37, 9.5), (x + 3 * s, 37, 9.5), (x + 2.6 * s, 37, 15.5 * s), (x - 2.6 * s, 37, 15.5 * s)], [(0, 1, 2, 3)], 'schnee', False)
t.fertig(1, 1)
schreiben(ziel('theben'))
