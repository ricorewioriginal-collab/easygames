"""Bausatz für Camelot: kreideweiße Ritterburg mit königsblauen Kegeldächern, Goldspitzen, Wimpeln, Turnierfarben und uralten Steinen im Morgenlicht.
   python3 tools/zotik-welten/camelot.py [ziel.glb]   Materialien: siehe weltkit.js, Tabelle camelot."""
from formen import *
def zinnen(t, r, z, n, M=I4, h=.75, m='kreide', d=.38):
    for k in range(n): a = 2 * pi * (k + .5) / n; t.kasten(0, 0, z, d, 2 * pi * r / n * .56, h, m, .03, M @ RZ(a) @ T3(r, 0, 0))
def zinnenreihe(t, x0, x1, y, z, M=I4, h=.8, m='kreide', d=.39):
    n = max(2, round(abs(x1 - x0) / 1.5))
    for i in range(n): t.kasten(x0 + (x1 - x0) * (i + .5) / n, y, z, abs(x1 - x0) / n * .58, d, h, m, .03, M)
def wimpel(t, M, h, l=1.5, m='rot', s=1):
    """Fahnenstange mit zweispitzigem Wimpel, weht nach +x"""
    t.rohr([pt(M, 0, 0, 0), pt(M, 0, 0, h)], .05, 'balken', 5); t.kugel(*pt(M, 0, 0, h + .08), .1, .1, .12, 'gold', 6, 4); v = []; n = 5
    for i in range(n + 1): u = i / n; w = .34 * (1 - .35 * u); y = .16 * sin(u * 5) * s; v += [(l * u, y, h - .42 - w), (l * u * (1 if i < n else .78), y, h - .42), (l * u, y, h - .42 + w)]
    t.add(v, [(3 * i + a, 3 * i + 3 + a, 3 * i + 4 + a, 3 * i + 1 + a) for i in range(n) for a in (0, 1)], m, False, M)
def dach(t, M, r, h, n=14, m='blaudach', fahne=None):
    """Geschwungenes Kegeldach mit goldenem Saum und Knauf"""
    t.dreh([(r * 1.2, -.25), (r * 1.22, 0), (r * .92, h * .16), (r * .55, h * .45), (r * .22, h * .78), (.04, h)], m, n, M, False); t.dreh([(r * 1.16, -.34), (r * 1.25, -.26), (r * 1.25, -.04), (r * 1.2, .02)], 'gold', n, M, False); t.kugel(*pt(M, 0, 0, h + .05), .17, .17, .2, 'gold', 7, 5)
    if fahne: wimpel(t, M @ T3(0, 0, h), 1.9, 1.7, fahne)
def rundturm(t, x, y, r, h, hd, n=14, fen=2, fahne=None, z=0, dachm='blaudach'):
    """Weißer Rundturm mit Kragenkranz, Zinnen und Kegeldach dahinter"""
    N = T3(x, y, z); t.dreh([(r * 1.18, -.6), (r * 1.14, .5), (r, 1.3), (r * .97, h - 1.1), (r * 1.16, h - .35), (r * 1.18, h)], 'kreide', n, N, False)
    for q in (.36, .7): t.dreh([(r * .98, h * q), (r * 1.05, h * q + .08), (r * 1.05, h * q + .3), (r * .98, h * q + .38)], 'sims', n, N, False)
    t.dreh([(r * 1.2, h - .36), (r * 1.25, h - .28), (r * 1.25, h - .04), (r * 1.18, h)], 'sims', n, N, False); zinnen(t, r * 1.08, h, max(6, int(r * 5)), N); dach(t, N @ T3(0, 0, h + .55), r * .86, hd, n, dachm, fahne); t.dreh([(r * .9, h - .05), (r * .9, h + .6)], 'kreide', n, N, False)
    for k in range(fen):
        for a in (0, 1.35 * (-1 if x < 0 else 1)): fenster(t, N @ RZ(a) @ T3(0, -r * .985, h * (.47 + .3 * k)), min(.34, r * .15), 0, min(1.1, r * .5), 'fenster', .1, .14, 3)
def wappen(t, M, s, m='blau', z='krone'):
    """Schild mit goldenem Rand, Blick nach -y"""
    K = [(-.5, .55), (.5, .55), (.5, 0), (.32, -.4), (0, -.68), (-.32, -.4), (-.5, 0)]; t.add([(x * s * 1.14, 0, q * s * 1.14) for x, q in K] + [(x * s * 1.14, -.1, q * s * 1.14) for x, q in K], [tuple(range(7, 14))] + [(i, (i + 1) % 7, (i + 1) % 7 + 7, i + 7) for i in range(7)], 'gold', False, M); t.add([(x * s, -.13, q * s) for x, q in K], [tuple(range(7))], m, False, M)
    if z == 'krone': t.add([(x * s, -.16, q * s) for x, q in ((-.3, -.18), (.3, -.18), (.34, .28), (.16, .02), (0, .36), (-.16, .02), (-.34, .28))], [(0, 1, 3, 5), (1, 2, 3), (5, 3, 4), (0, 5, 6)], 'gold', False, M)
    else: [t.add([(x * s, -.16, q * s) for x, q in Q], [(0, 1, 2, 3)], 'papier', False, M) for Q in (((-.08, .5), (.08, .5), (.08, -.55), (-.08, -.55)), ((-.44, .16), (.44, .16), (.44, 0), (-.44, 0)))]
def tuch(t, M, w, h, m='blau'):
    """Langes Banner an einer Wand, unten geschwungen"""
    t.rohr([pt(M, -w * .62, -.12, 0), pt(M, w * .62, -.12, 0)], .06, 'gold', 5); t.add([(-w / 2, -.1, 0), (w / 2, -.1, 0), (w / 2, -.16, -h * .84), (0, -.16, -h), (-w / 2, -.16, -h * .84)], [(0, 1, 2, 3, 4)], m, False, M); [t.add([(s * w / 2, -.17, 0), (s * w * .4, -.17, 0), (s * w * .4, -.2, -h * .86), (s * w / 2, -.2, -h * .82)], [(0, 1, 2, 3)], 'gold', False, M) for s in (-1, 1)]; wappen(t, M @ T3(0, -.1, -h * .4), w * .5, 'papier' if m != 'papier' else 'blau')
def tor_bogen(t, M, w, h, d, m='sims', n=8):
    """Rundbogen aus Keilsteinen über einer Öffnung (halbe Breite w, Kämpfer h)"""
    for k in range(n):
        a0, a1 = pi * k / n + .015, pi * (k + 1) / n - .015; t.add([(cos(a) * q, y, h + sin(a) * q) for a in (a0, a1) for q in (w, w + d) for y in (-.5, .5)], [(0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5), (0, 2, 3, 1), (4, 5, 7, 6)], m, False, M, .92 + .08 * (k % 2))
def eichentor(t, M, w, h):
    A = [(-w, 0)] + [(cos(pi - pi * k / 8) * w, h + sin(pi * k / 8) * w) for k in range(9)] + [(w, 0)]; t.add([(x, 0, z) for x, z in A], [tuple(range(len(A)))], 'tuer', False, M); [t.kasten(x, -.04, 0, .05, .06, h + (w * w - x * x) ** .5 - .05, 'eisen', .001, M) for x in (-w * .5, 0, w * .5)]; [t.kasten(0, -.06, z, w * 1.9, .06, .16, 'eisen', .001, M) for z in (h * .3, h * .85)]; [t.kugel(*pt(M, s * w * .16, -.12, h * .55), .09, .06, .09, 'gold', 6, 4) for s in (-1, 1)]

# ---------- Burg Camelot (Ringmauer auf y 0: x -20..-4.5 und 4.5..20; Tortürme ±4; Ecktürme ±20; Bergfried bei y 10) ----------
t = Teil('burg')
for s in (-1, 1):
    t.kasten(s * 12.2, 0, -.6, 15.6, 2.4, 8.6, 'kreide', .1); t.kasten(s * 12.2, 0, -.6, 15.8, 3.0, 1.5, 'sims', .2); t.kasten(s * 12.2, 0, 7.5, 15.6, 3.0, .5, 'sims', .08); zinnenreihe(t, s * 5.6, s * 18, -1.2, 8.0); zinnenreihe(t, s * 5.6, s * 18, 1.2, 8.0)
    for k in range(8): t.kasten(s * (6.3 + k * 1.6), -1.4, 6.8, .3, .5, .75, 'sims', .04)
    for x, m in ((8.4, 'blau'), (12.2, 'rot'), (16, 'blau')): tuch(t, T3(s * x, -1.2, 6.5), 1.7, 4.4, m)
    rundturm(t, s * 4, -.4, 2.3, 11, 6.2, 14, 2, 'rot'); rundturm(t, s * 20, 0, 3, 13, 8.2, 16, 2, 'blau')
    rundturm(t, s * 6, 10, 2, 20, 7.4, 14, 3, 'gelb'); rundturm(t, s * 13.5, 9, 2.4, 15, 7, 14, 2, 'rot'); rundturm(t, s * 10.4, 19, 2.2, 23, 8, 14, 2)
    t.kasten(s * 9.8, 9.6, 0, 7, 5, 11, 'kreide', .1); t.add([(s * 6.3, 6.8, 11), (s * 13.3, 6.8, 11), (s * 13.3, 12.4, 11), (s * 6.3, 12.4, 11), (s * 6.3, 9.6, 14.6), (s * 13.3, 9.6, 14.6)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], 'blaudach', False); [fenster(t, T3(s * x, 7.1, 0), .5, 7.2, 8.8, 'fenster', .16, .2, 3) for x in (8.6, 10.6)]
    [t.kasten(s * 20, y, -.6, 2.2, 12, 8.2, 'kreide', .1) for y in (8.5,)]; zinnenreihe(t, 3.5, 14, -s * 20, 7.6, RZ(pi / 2))
t.kasten(0, 0, 5.4, 5.8, 2.6, 3.4, 'kreide', .1); t.kasten(0, 0, 8.6, 6.0, 3.1, .45, 'sims', .06); zinnenreihe(t, -2.7, 2.7, -1.25, 9.05); tor_bogen(t, T3(0, -1.2, 0), 1.85, 3.3, .55); t.kasten(0, .1, 0, 5, 1.6, 5.6, 'kreide', .05); eichentor(t, T3(0, -1.02, 0), 1.8, 3.3); wappen(t, T3(0, -1.32, 7.2), 1.35)
t.kasten(0, 10, -.6, 12, 8, 17, 'kreide', .15); t.kasten(0, 10, 16.2, 12.6, 8.6, .5, 'sims', .08); zinnenreihe(t, -4.4, 4.4, 5.9, 16.7); t.add([(-5.6, 6.6, 17), (5.6, 6.6, 17), (5.6, 13.6, 17), (-5.6, 13.6, 17), (-3.4, 10, 22.4), (3.4, 10, 22.4)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], 'blaudach', False); t.rohr([(-3.5, 10, 22.4), (3.5, 10, 22.4)], .16, 'gold', 5)
[fenster(t, T3(x, 6.0, 0), .75, 10.4, 13.2, 'fenster', .22, .3, 4) for x in (-2.6, 0, 2.6)]; tuch(t, T3(0, 5.95, 9.9), 2.4, 4.2, 'blau'); [tuch(t, T3(x, 5.95, 9.6), 1.4, 3.2, 'rot') for x in (-3, 3)]
rundturm(t, 0, 16.5, 3.4, 27, 13, 16, 3, 'rot'); [rundturm(t, s * 3.6, 14.6, 1.0, 24.5, 5, 10, 1) for s in (-1, 1)]; t.fertig(.72, 4)

# ---------- Welttor: zwei Lanzentürme, Bogen mit Krone, Schwerter (Durchgang 6 m) ----------
t = Teil('tor')
for s in (-1, 1): rundturm(t, s * 4.05, 0, 1.0, 6.6, 3.6, 12, 0, 'rot' if s < 0 else 'blau'); tuch(t, T3(s * 4.05, -1.0, 5.6), 1.15, 3.0, 'blau' if s < 0 else 'rot'); laub(t, s * 4.6, -1.3, .3, .8, .5, .45, 'hecke', 22, .3); [bluete(t, T3(s * (4.2 + .35 * k), -1.75, .55 + .12 * (k % 2)) @ KX(1), .16, 'papier', 5, 'gelb') for k in range(3)]
A = [(cos(pi - pi * k / 14) * 3.05, 5.0 + sin(pi * k / 14) * 2.5) for k in range(15)]
for i in range(14): (x0, z0), (x1, z1) = A[i], A[i + 1]; t.add([(x * q, y, 5 + (z - 5) * q2) for x, z in (A[i], A[i + 1]) for q, q2 in ((1, 1), (1.18, 1.26)) for y in (-.6, .6)], [(0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)], 'sims' if i % 2 else 'kreide', False)
krone(t, T3(0, 0, 8.1), 1.0); wappen(t, T3(0, -.72, 7.5), .8)
for s in (-1, 1): M = T3(0, -.66, 7.5) @ KY(s * .95); t.kasten(0, 0, .7, .16, .05, 2.4, 'klinge', .001, M); t.kasten(0, 0, .6, .8, .1, .12, 'gold', .01, M)
t.fertig(.72, 1.5)

# ---------- Tafelrunde: offene Säulenhalle (Säulen Radius 4,6, Tisch 2,4) ----------
t = Teil('halle'); t.dreh([(6.4, -.4), (6.3, .02), (5.8, .08), (.001, .1)], 'sims', 24, None, False)
for a, _, _ in kreis(8): N = RZ(a) @ T3(4.6, 0, 0); t.dreh([(.5, 0), (.48, .25), (.3, .4), (.27, 3.0), (.44, 3.35), (.46, 3.6)], 'kreide', 10, N, False); [t.dreh([(.3, z), (.33, z + .05), (.3, z + .1)], 'gold', 10, N) for z in (.5, 2.8)]
for k in range(8): a0, a1 = 2 * pi * k / 8, 2 * pi * (k + 1) / 8; P = [((1 - u) * Vector(PO(a0, 4.6, 0)) + u * Vector(PO(a1, 4.6, 0)), 3.5 + .75 * sin(pi * u)) for u in [i / 6 for i in range(7)]]; t.add([(*(p.normalized() * (p.length + d)).xy, z) for p, z0 in P for d in (-.25, .25) for z in (z0, 4.6)], [q for i in range(6) for o in (i * 4,) for q in ((o, o + 4, o + 5, o + 1), (o + 2, o + 3, o + 7, o + 6), (o, o + 2, o + 6, o + 4))], 'kreide', False)
t.dreh([(5.2, 4.55), (5.3, 4.8), (5.05, 4.95)], 'gold', 24); t.dreh([(5.5, 4.85), (3.9, 6.0), (1.9, 7.3), (.6, 8.8), (.05, 10.2)], 'blaudach', 16, None, False); krone(t, T3(0, 0, 10.0), .6); wimpel(t, T3(0, 0, 10.4), 1.8, 1.6, 'rot')
t.dreh([(.7, .1), (.5, .3), (.5, .7), (2.2, .82), (2.4, .84), (2.42, 1.0), (2.3, 1.03)], 'holz', 20, None, False); t.dreh([(2.32, 1.03), (.9, 1.035)], 'holz', 20); t.dreh([(.9, 1.036), (.001, 1.04)], 'gold', 16)
for k, (a, _, _) in enumerate(kreis(12)): N = RZ(a) @ T3(3.05, 0, 0); t.kasten(0, 0, .1, .55, .55, .5, 'holz', .03, N); t.kasten(.27, 0, .1, .09, .58, 1.6, 'holz', .02, N); t.kasten(-.02, 0, .6, .46, .46, .08, 'rot' if k % 2 else 'blau', .03, N); t.kugel(*pt(N, .27, 0, 1.78), .1, .1, .12, 'gold', 6, 4); t.dreh([(.09, 1.03), (.03, 1.07), (.03, 1.16), (.1, 1.2), (.11, 1.36), (.001, 1.3)], 'gold', 7, N @ T3(-1.2, .2, 0)); t.add([(cos(a + s * .1) * r, sin(a + s * .1) * r, 1.045) for r, s in ((1.0, -1), (1.0, 1), (2.2, 1), (2.2, -1))], [(0, 1, 2, 3)], 'blau' if k % 2 else 'papier', False)
t.fertig(.75, 1)

# ---------- Kapelle (6 x 9, Front nach -y), Gralskapelle (7 x 8) mit Turm ----------
def kirche(name, W, D, H, dachm, gral):
    t = Teil(name); t.kasten(0, 0, -.5, W + .4, D + .4, .8, 'sims', .08); t.kasten(0, 0, 0, W, D, H, 'kreide', .08); rh = W * .72; t.add([(s * x, y, z) for s in (-1, 1) for y in (-D / 2 - .35, D / 2 + .35) for x, z in ((W / 2 + .5, H - .3), (.001, H + rh))], [(0, 1, 3, 2), (4, 6, 7, 5)], dachm, False); [t.add([(-W / 2, y, H - .05), (W / 2, y, H - .05), (0, y, H + rh - .35)], [(0, 1, 2)], 'kreide', False) for y in (-D / 2, D / 2)]; [t.rohr([(-W / 2 - .5, y, H - .3), (0, y, H + rh), (W / 2 + .5, y, H - .3)], .12, 'gold', 4) for y in (-D / 2 - .35,)]
    for s in (-1, 1):
        for k in range(3): y = -D * .3 + D * .3 * k; fenster(t, RZ(s * pi / 2) @ T3(s * y, -W / 2, 0), .42, 1.4, H * .62, ('glasb', 'glasr', 'glasg')[k], .14, .18, 3); t.kasten(s * (W / 2 + .3), y + D * .15, 0, .7, .5, H * .75, 'sims', .06)
    tor_bogen(t, T3(0, -D / 2 - .05, 0), 1.0, 1.9, .3, 'sims', 7); eichentor(t, T3(0, -D / 2 - .08, 0), 1.0, 1.9); t.dreh([(.95, 0), (.8, .12)], 'gold', 16, T3(0, -D / 2 - .02, H + rh * .3) @ RX, False); t.dreh([(.8, .08), (.001, .1)], 'glasb', 16, T3(0, -D / 2 - .02, H + rh * .3) @ RX, False); [t.rohr([(0, -D / 2 - .14, H + rh * .3), (cos(a) * .8, -D / 2 - .14, H + rh * .3 + sin(a) * .8)], .03, 'gold', 3) for a, _, _ in kreis(8)]
    if gral: rundturm(t, 0, 4, 1.4, 9, 5.4, 10, 1, 'papier', 0, 'golddach'); [rundturm(t, s * W * .52, -D / 2, .6, H + .6, 2.8, 8, 0, None, 0, 'golddach') for s in (-1, 1)]
    else: t.kasten(0, -D / 2 + .8, H + rh * .6, 1.1, 1.1, 2.4, 'kreide', .04); t.dreh([(.95, H + rh * .6 + 2.3), (.4, H + rh * .6 + 3.4), (.03, H + rh * .6 + 4.6)], dachm, 4, T3(0, -D / 2 + .8, 0), False, pi / 4); t.dreh([(.3, 0), (.26, .1), (.16, .5), (.01, .6)], 'gold', 8, T3(0, -D / 2 + .15, H + rh * .6 + 1.0)); [laub(t, x, -D / 2 - .5, .3, .6, .45, .5, 'hecke', 18, .3) for x in (-2.1, 2.1)]
    t.fertig(.7, 1.2)
kirche('kapelle', 6, 9, 5, 'schiefer', 0); kirche('gralskapelle', 7, 8, 5.4, 'golddach', 1)

# ---------- Stein für das Schwert, Grabstein, Steinkreis, Königsthron der Wiese ----------
def findling(t, x, y, z, rx, ry, rz, m='altstein', n=9, k=6, seed=1):
    r = random.Random(seed); v = [(x + rx * sin(pi * i / k) * cos(2 * pi * j / n) * (q := r.uniform(.84, 1.12)), y + ry * sin(pi * i / k) * sin(2 * pi * j / n) * q, z + rz * cos(pi * i / k) * r.uniform(.92, 1.06)) for i in range(k + 1) for j in range(n)]; t.add(v, [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(k) for j in range(n)], m, False)
t = Teil('schwertstein'); t.dreh([(3.0, -.4), (2.9, .06), (2.6, .12), (.001, .14)], 'sims', 16, None, False); t.dreh([(2.35, .13), (2.3, .16), (2.1, .16), (2.05, .13)], 'gold', 24); findling(t, 0, 0, .5, 1.45, 1.25, 1.0, 'altstein', 10, 6, 3); findling(t, .9, .5, .3, .7, .6, .6, 'moos', 8, 5, 5); findling(t, -.9, .3, .25, .6, .6, .5, 'altstein', 8, 5, 8); t.kasten(0, 0, 1.25, .95, .55, .22, 'eisen', .05); t.kasten(0, 0, 1.44, 1.2, .6, .22, 'eisen', .06); t.dreh([(.24, 0), (.001, .7)], 'eisen', 8, T3(.55, 0, 1.56) @ KY(pi / 2))
[t.add([(cos(a) * r, sin(a) * r, z) for r, z in ((2.2, .17), (2.32, .17))] + [(cos(a + .08) * 2.26, sin(a + .08) * 2.26, .17)], [(0, 1, 2)], 'rune') for a, _, _ in kreis(24)]; [bluete(t, T3(cos(a) * 2.7, sin(a) * 2.7, .14), .17, 'papier' if k % 2 else 'blau', 5, 'gelb') for k, (a, _, _) in enumerate(kreis(11, 1, .2))]; t.fertig(.75, .8)
t = Teil('grab'); t.kasten(0, 0, -.3, 1.0, .5, .5, 'sims', .05); t.kasten(0, 0, .1, .75, .22, .9, 'altstein', .04); t.dreh([(.375, -.11), (.375, .11), (.001, .11)], 'altstein', 14, T3(0, 0, 1.0) @ RX, False); t.dreh([(.375, -.11), (.001, -.11)], 'altstein', 14, T3(0, 0, 1.0) @ RX, False); t.kasten(0, -.13, .5, .08, .04, .65, 'sims', .001); t.kasten(0, -.13, .88, .36, .04, .08, 'sims', .001); laub(t, .3, -.2, .12, .3, .2, .15, 'moos', 10, .16); t.fertig(.7, .6)
def menhir(t, x, w, d, h, seed):
    r = random.Random(seed); R = [[(x + sx * w / 2 * (1 - .12 * k) * r.uniform(.88, 1.1), sy * d / 2 * (1 - .1 * k) * r.uniform(.85, 1.12), h * k / 3 * (1 if k < 3 else r.uniform(.95, 1.03)) - (.5 if not k else 0)) for sx, sy in ((-1, -1), (-.2, -1.2), (1, -1), (1.1, 0), (1, 1), (0, 1.15), (-1, 1), (-1.1, 0))] for k in range(4)]; v = [p for q in R for p in q]; t.add(v, [(k * 8 + i, k * 8 + (i + 1) % 8, k * 8 + 8 + (i + 1) % 8, k * 8 + 8 + i) for k in range(3) for i in range(8)] + [tuple(range(24, 32))], 'altstein', False)
def runen(t, x, y, z0, n, s=.2):
    for k in range(n): z = z0 + k * s * 1.9; Z = [(-.5, -.7), (-.5, .7), (.5, .2)] if k % 3 == 0 else [(-.5, .6), (0, -.6), (.5, .6)] if k % 3 == 1 else [(0, .8), (0, -.7), (.45, -.1)]; t.rohr([(x + a * s, y, z + b * s) for a, b in Z], .028, 'rune', 3)
t = Teil('menhir'); menhir(t, 0, 1.5, .95, 3.7, 4); runen(t, 0, -.56, 1.0, 4); laub(t, -.5, -.3, .2, .5, .4, .3, 'moos', 16, .25); findling(t, .9, -.2, .1, .35, .3, .3, 'altstein', 7, 4, 2); t.fertig(.62, 1.2)
t = Teil('trilith'); [menhir(t, x, 1.4, .95, 3.7, s) for x, s in ((0, 7), (2.3, 9))]; v = [(x, y, z) for x in (-.75, 3.05) for y, z in ((-.55, 3.6), (.55, 3.65), (.5, 4.35), (-.5, 4.3))]; t.add(v, [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0), (0, 1, 2, 3), (4, 7, 6, 5)], 'altstein', False); runen(t, 0, -.56, 1.0, 4); runen(t, 2.3, -.56, 1.2, 3); laub(t, 1.0, 0, 4.35, 1.0, .5, .18, 'moos', 20, .25, False); t.fertig(.62, 1.2)

# ---------- Turnierplatz: Schranke (12 m), Tribüne (16 m), Zelt, Stand, Banner, Palisade (3 m), Übungspuppe ----------
t = Teil('schranke')
for i in range(12): x = -5.5 + i; t.kasten(x, 0, .18, .98, .14, .95, ('rot', 'papier', 'blau', 'papier')[i % 4], .02)
[t.kasten(0, 0, z, 12.3, .26, .14, 'gold', .03) for z in (.12, 1.1)]; [t.rohr([(x, 0, -.3), (x, 0, 1.45)], .1, 'holz', 7) or t.kugel(x, 0, 1.52, .15, .15, .16, 'gold', 7, 5) for x in (-6, -2, 2, 6)]; [wappen(t, T3(x, -.12 , .68), .36, 'blau' if k % 2 else 'rot') for k, x in enumerate((-4, 0, 4))]; t.fertig(.8, .6)
t = Teil('tribuene')
for i in range(3): t.kasten(0, i * 1.1, 0, 16, 1.2, .9 + i * .9, 'holz', .03); t.kasten(0, i * 1.1 - .12, .9 + i * .9, 15.6, .75, .08, 'rot' if i % 2 else 'blau', .02)
for k in range(16): t.add([(-8 + k, -.64, .95), (-7 + k, -.64, .95), (-7 + k, -.66, .5), (-7.5 + k, -.66, .15), (-8 + k, -.66, .5)], [(0, 1, 2, 3, 4)], ('blau', 'papier', 'rot', 'papier')[k % 4], False)
for x in (-8, -4, 4, 8): t.rohr([(x, 2.9, 0), (x, 2.9, 5.6)], .12, 'balken', 6); t.rohr([(x, -.7, 0), (x, -.7, 4.4)], .09, 'gold', 6); t.kugel(x, -.7, 4.5, .15, .15, .17, 'gold', 6, 4)
for k in range(16): t.add([(-8 + k, 3.1, 5.6), (-7 + k, 3.1, 5.6), (-7 + k, 1.2, 5.2), (-8 + k, 1.2, 5.2), (-7 + k, -.9, 4.4), (-8 + k, -.9, 4.4), (-7 + k, -.94, 4.0), (-7.5 + k, -.94, 3.72), (-8 + k, -.94, 4.0)], [(0, 1, 2, 3), (3, 2, 4, 5), (5, 4, 6, 7, 8)], 'blau' if k % 2 else 'papier', False)
t.kasten(0, 2.2, 2.7, 1.5, .8, .2, 'gold', .04); t.kasten(0, 2.65, 2.7, 1.5, .16, 2.0, 'gold', .04); t.kasten(0, 2.2, 2.9, 1.2, .7, .25, 'rot', .06); wappen(t, T3(0, 2.5, 4.1), .55); [wimpel(t, T3(x, 2.9, 5.6), 1.7, 1.4, m) for x, m in ((-8, 'rot'), (-4, 'gelb'), (4, 'gelb'), (8, 'rot'))]; t.fertig(.7, 1)
t = Teil('zelt'); n = 12
for k in range(n): a0, a1 = 2 * pi * k / n, 2 * pi * (k + 1) / n; m = 'plane' if k % 2 else 'papier'; t.add([PO(a, r, z) for r, z in ((2.5, 0), (2.45, 2.1), (2.8, 2.05), (1.2, 3.1), (.08, 4.6)) for a in (a0, a1)], [(0, 1, 3, 2), (4, 5, 7, 6), (6, 7, 9, 8)] if k not in (8, 9) else [(4, 5, 7, 6), (6, 7, 9, 8)], m, False); t.add([PO(a0, 2.8, 2.05), PO(a1, 2.8, 2.05), PO(a1, 2.8, 1.75), PO((a0 + a1) / 2, 2.8, 1.5), PO(a0, 2.8, 1.75)], [(0, 1, 2, 3, 4)], 'papier' if k % 2 else 'plane', False)
t.dreh([(2.78, 2.0), (2.86, 2.06), (2.78, 2.12)], 'gold', 12); wimpel(t, T3(0, 0, 4.4), 1.4, 1.3, 'plane'); wappen(t, T3(-1.9, -2.75, .9) @ KX(-.1), .55); [t.rohr([(1.9 + d, -2.7, 0), (1.9 + d * .3, -2.5, 2.7)], .04, 'balken', 5) or t.dreh([(.07, 2.7), (.001, 3.1)], 'klinge', 5, T3(1.9 + d * .3, -2.5, 0)) for d in (-.35, .35)]; t.fertig(.75, 1)
t = Teil('stand'); t.kasten(0, 0, 0, 2.8, 1.3, .85, 'holz', .04); t.kasten(0, -.05, .85, 3.0, 1.5, .1, 'balken', .02); [t.kasten(x, y, 0, .12, .12, 2.6 + (.4 if y > 0 else 0), 'balken', .02) for x in (-1.45, 1.45) for y in (-.75, .75)]
for k in range(8): x0 = -1.65 + k * .4125; t.add([(x0, .95, 3.05), (x0 + .4125, .95, 3.05), (x0 + .4125, -1.15, 2.45), (x0, -1.15, 2.45), (x0 + .4125, -1.17, 2.15), (x0 + .2, -1.17, 2.02), (x0, -1.17, 2.15)], [(0, 1, 2, 3), (3, 2, 4, 5, 6)], 'plane' if k % 2 else 'papier', False)
[t.kugel(-1.1 + .2 * (k % 5), -.4 + .22 * (k // 5), 1.04, .11, .11, .1, 'rot', 6, 4) for k in range(10)]; t.fertig(.75, .8)
t = Teil('banner'); t.dreh([(.35, -.1), (.3, .15), (.09, .3)], 'sims', 8, None, False); t.rohr([(0, 0, 0), (0, 0, 5.2)], .07, 'balken', 6); t.dreh([(.14, 5.2), (.05, 5.4), (.001, 5.8)], 'gold', 6); t.rohr([(-.75, 0, 4.9), (.75, 0, 4.9)], .05, 'gold', 5); tuch(t, T3(0, .06, 4.85), 1.4, 3.0, 'plane'); t.add([(-.7, .02, 4.85), (.7, .02, 4.85), (.7, .02, 2.3), (0, .02, 1.85), (-.7, .02, 2.3)], [(0, 1, 2, 3, 4)], 'plane', False); t.fertig(.8, .5)
t = Teil('palisade'); r = random.Random(5)
for i in range(6): x = -1.25 + i * .5; h = r.uniform(2.1, 2.6); t.dreh([(.25, -.4), (.24, h), (.02, h + .45)], 'balken', 7, T3(x, r.uniform(-.05, .05), 0), False)
[t.rohr([(-1.55, -.24, z), (1.55, -.24, z + .05)], .07, 'holz', 5) for z in (.7, 1.7)]; [t.dreh([(.09, z), (.09, z + .22)], 'seil', 6, T3(x, -.24, 0)) for x in (-1, .5) for z in (.6, 1.6)]; t.fertig(.6, 1)
t = Teil('puppe'); t.kasten(0, 0, 0, 1.1, 1.1, .14, 'balken', .03); t.rohr([(0, 0, 0), (0, 0, 1.9)], .09, 'balken', 6); t.dreh([(.001, .8), (.26, .85), (.36, 1.3), (.3, 1.7), (.1, 1.8)], 'heu', 9); t.kugel(0, 0, 2.05, .2, .2, .24, 'heu', 8, 6); t.dreh([(.24, 2.0), (.24, 2.2), (.12, 2.36), (.001, 2.4)], 'eisen', 8); t.rohr([(-.8, 0, 1.55), (.8, 0, 1.55)], .07, 'balken', 5); wappen(t, T3(-.75, -.12, 1.45), .4, 'rot', 'kreuz'); t.kasten(.8, -.05, 1.4, .07, .04, 1.3, 'klinge', .001); t.fertig(.7, .8)

t = Teil('maiblume')
for k in range(5): a = k * 2.4; r_ = .1 + .09 * k; x, y = cos(a) * r_, sin(a) * r_; h = .28 + .07 * (k % 3); t.rohr([(x * .6, y * .6, 0), (x, y, h)], .012, 'blatt', 3); bluete(t, T3(x, y, h) @ KX(.35), .11, ('papier', 'gelb', 'blau', 'papier', 'rot')[k], 6, 'gelb', .3, 1); blatt(t, T3(x * .6, y * .6, .02) @ RZ(a) @ KY(-.6), .24)
t.fertig(.8, .2)

# ---------- Verliesburg (Radius 8,4, Eingang bei y -9) ----------
t = Teil('turm'); t.dreh([(8.6, -.8), (8.5, .4), (7.9, .9), (7.6, 9.0), (8.2, 9.6), (8.3, 10.2)], 'altmauer', 16, None, False); t.dreh([(7.75, 4.6), (7.95, 4.7), (7.95, 5.0), (7.7, 5.1)], 'sims', 16, None, False); zinnen(t, 7.9, 10.2, 22, I4, .9, 'altmauer', .39); t.dreh([(7.6, 9.9), (.001, 10)], 'altmauer', 16, None, False); rundturm(t, 0, 1.5, 4.0, 17, 8.5, 14, 2, 'rot')
for a in (-pi / 2 - .75, -pi / 2 + .75, pi / 2 - .7, pi / 2 + .7): rundturm(t, cos(a) * 7.1, sin(a) * 7.1, 1.4, 12.5, 5.2, 10, 1, 'blau')
t.kasten(0, -7.9, -.5, 5.6, 2.0, 6.6, 'altmauer', .1); zinnenreihe(t, -2.7, 2.7, -8.7, 6.1, I4, .7, 'altmauer'); t.add([(-1.3, -8.93, 0), (1.3, -8.93, 0), (1.3, -8.93, 2.4), (.65, -8.93, 3.4), (0, -8.93, 3.65), (-.65, -8.93, 3.4), (-1.3, -8.93, 2.4)], [tuple(range(7))], 'dunkel', False); tor_bogen(t, T3(0, -8.7, 0), 1.3, 2.35, .45); [t.kasten(s * 1.55, -8.9, 0, .5, .7, 2.35, 'sims', .05) for s in (-1, 1)]; wappen(t, T3(0, -8.95, 4.9), .75, 'rot'); [tuch(t, T3(s * 2.25, -8.9, 5.2), .8, 2.6, 'blau') for s in (-1, 1)]; t.fertig(.65, 3)

# ---------- Häuser im Burgdorf, Portal, Tafel, Laterne, Krug, Sprungschild ----------
t = Teil('portal'); t.dreh([(1.8, -.2), (1.7, .12), (1.4, .2)], 'sims', 12, None, False); [t.dreh([(.24, .15), (.17, .35), (.15, 2.2), (.25, 2.45)], 'kreide', 9, T3(s * 1.15, 0, 0), False) or t.dreh([(.17, z), (.2, z + .05), (.17, z + .1)], 'gold', 9, T3(s * 1.15, 0, 0)) or t.kugel(s * 1.15, 0, 2.58, .17, .17, .2, 'gold', 7, 5) for s in (-1, 1) for z in (.5,)]; tor_bogen(t, T3(0, 0, 0) @ Matrix.Diagonal((1, .5, 1, 1)), 1.0, 2.2, .3, 'kreide', 9); A = [(-1, .2)] + [(cos(pi - pi * k / 10), 2.2 + sin(pi * k / 10)) for k in range(11)] + [(1, .2)]; t.add([(x, 0, z) for x, z in A], [tuple(range(13))], 'schimmer', False); krone(t, T3(0, 0, 3.45), .42); t.fertig(.8, .6)
t = Teil('tafel'); t.dreh([(.5, -.1), (.46, .1), (.2, .2), (.17, .8), (.34, 1.0)], 'kreide', 8, None, False); N = T3(0, 0, 1.0) @ KX(.5); t.kasten(0, 0, 0, 1.2, .85, .08, 'blau', .02, N); t.kasten(0, 0, .08, 1.05, .7, .02, 'papier', .01, N); [t.rohr([pt(N, s * .56, -.42, .1), pt(N, s * .56, .42, .1)], .07, 'papier', 7) or [t.kugel(*pt(N, s * .56, q * .46, .1), .06, .06, .06, 'gold', 6, 4) for q in (-1, 1)] for s in (-1, 1)]; [t.kasten(.1, .2 - .11 * k, .1, .62, .025, .006, 'dunkel', .001, N) for k in range(5)]; t.kasten(-.36, .16, .1, .2, .24, .008, 'rot', .001, N); t.dreh([(.09, 0), (.07, .03)], 'rot', 8, N @ T3(.36, -.27, .1)); t.fertig(.8, .5)
t = Teil('laterne'); t.dreh([(.34, -.1), (.3, .15), (.14, .3), (.09, .5), (.08, 2.75), (.14, 2.85), (.02, 3.3)], 'balken', 8, None, False); t.rohr([(0, 0, 2.7), (.8, 0, 2.7)], .045, 'eisen', 5); t.rohr([(0, 0, 2.2), (.5, 0, 2.7)], .03, 'eisen', 4); t.rohr([(.7, 0, 2.7), (.7, 0, 2.4)], .015, 'eisen', 4); [t.dreh([(r, z), (r, z + .05)], 'eisen', 8, T3(.7, 0, 0)) for r, z in ((.2, 1.8), (.2, 2.25))]; [t.rohr([(.7 + cos(a) * .2, sin(a) * .2, 1.8), (.7 + cos(a) * .2, sin(a) * .2, 2.3)], .016, 'eisen', 3) for a, _, _ in kreis(6)]; t.dreh([(.15, 1.84), (.15, 2.22), (.001, 2.24)], 'lampe', 7, T3(.7, 0, 0)); t.dreh([(.26, 2.28), (.06, 2.5), (.001, 2.5)], 'blaudach', 8, T3(.7, 0, 0), False); t.add([(-.05, -.09, 2.6), (-.05, -.75, 2.45), (-.05, -.09, 2.0)], [(0, 1, 2)], 'rot', False); t.fertig(.85, 1)
t = Teil('zerbrich'); t.dreh([(.3, 0), (.4, .22), (.42, .45), (.38, .7), (.3, .88), (.001, .88)], 'holz', 11, None, False); [t.dreh([(r, z), (r + .02, z + .05), (r, z + .1)], 'eisen', 11) for r, z in ((.36, .1), (.42, .4), (.37, .72))]; wappen(t, T3(0, -.41, .47), .2, 'rot'); t.fertig(.75, .4)
t = Teil('sprung'); t.dreh([(1.36, -.2), (1.4, .1), (1.3, .2)], 'gold', 22); t.dreh([(1.3, .2), (.001, .3)], 'blau', 22); t.dreh([(.42, .27), (.36, .36), (.001, .44)], 'gold', 12); [t.add([(cos(a + d) * r, sin(a + d) * r, .215 + .085 * (1 - r / 1.3) + .012) for r, d in ((.45, -.12), (1.22, -.05), (1.22, .05), (.45, .12))], [(0, 1, 2, 3)], 'papier', False) for a, _, _ in kreis(8)]; [t.kugel(*PO(a, 1.3, .21), .06, .06, .05, 'gold', 5, 4) for a, _, _ in kreis(16)]; t.fertig(.9, .3)

# ---------- Ferne: grüne Hügel, See, weiße Vorburgen und Wolkenburg (Breite 360 m) ----------
t = Teil('landmark')
for k in range(14): t.kugel(-185 + 29 * k, 46, -10, 34, 7, 30 + 18 * (k * 5 % 4) / 3, 'ferne', 12, 6)
for k in range(12): t.kugel(-175 + 32 * k, 26, -10, 30, 6, 20 + 9 * (k * 3 % 4) / 3, 'fern2', 12, 6)
for k in range(10): t.kugel(-170 + 38 * k, 8, -10, 30, 6, 13 + 5 * (k * 7 % 3) / 2, 'fern3', 12, 6)
def fernburg(x, y, z, s):
    for dx, r, h in ((-9, 2, 15), (-5, 2.4, 22), (0, 3.2, 33), (5, 2.4, 25), (9, 2, 14), (2.6, 1.4, 38)): t.dreh([(r, -8), (r * .95, h), (r * 1.2, h + .8), (r * 1.2, h + 1.6)], 'fernburg', 8, T3(x + dx * s, y, z) @ Matrix.Scale(s, 4), False); t.dreh([(r * 1.3, h + 1.5), (.05, h + 1.6 + r * 3.4)], 'ferndach', 8, T3(x + dx * s, y, z) @ Matrix.Scale(s, 4), False)
    t.kasten(x, y, z - 8 * s, 19 * s, 3 * s, 16 * s, 'fernburg', .01)
fernburg(-104, 20, 22, 1.0); fernburg(92, 20, 20, .85); fernburg(38, 40, 40, .6)
for x, y, z, s in ((-140, 60, 92, 1.4), (-60, 60, 104, 1.8), (30, 60, 96, 1.5), (110, 60, 108, 1.7), (165, 60, 88, 1.2)): [t.kugel(x + dx * s, y, z + dz * s, 9 * s * q, 3, 5.4 * s * q, 'wolke', 10, 6) for dx, dz, q in ((-11, 0, .8), (-3, 2.4, 1.15), (6, 1, 1), (14, -.6, .7))]
t.fertig(1, 1)
schreiben(ziel('camelot'))
