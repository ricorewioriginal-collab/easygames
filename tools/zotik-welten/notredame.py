"""Bausatz für Notre-Dame von Paris (1482): goldener Kalkstein, Buntglas, Schieferdächer, Fachwerkgassen, Gauklerfarben im Abendlicht.
   python3 tools/zotik-welten/notredame.py [ziel.glb]   Materialien: siehe weltkit.js, Tabelle notredame."""
from formen import *
GL = ('glasb', 'glasr', 'glasg')
def lanzett(t, M, w, z0, zs, m='glasb', b=.12, d=.16): fenster(t, M, w, z0, zs, m, b, d, 3)
def rosette(t, M, r, n=12):
    """Fensterrose in der xz-Ebene, Blick nach -y"""
    t.add([(cos(a) * q, 0, sin(a) * q) for q in (r * 1.0, r * 1.22) for a, _, _ in kreis(32)] + [(cos(a) * q, -.45, sin(a) * q) for q in (r * 1.0, r * 1.22) for a, _, _ in kreis(32)], [f for i in range(32) for j in [(i + 1) % 32] for f in ((64 + i, 96 + i, 96 + j, 64 + j), (32 + i, 32 + j, 96 + j, 96 + i), (i, 64 + i, 64 + j, j))], 'stein2', False, M)
    for i in range(n):
        a = 2 * pi * i / n; h = pi / n
        for q0, q1, m in ((.24, .56, GL[i % 3]), (.6, .97, GL[(i + 1) % 3])): t.add([(cos(a + s * h * .86) * r * q, -.08, sin(a + s * h * .86) * r * q) for q, s in ((q0, -1), (q1, -1), (q1, 0), (q1, 1), (q0, 1))], [(0, 1, 2, 3, 4)], m, False, M)
        t.rohr([pt(M, cos(a + h) * r * .2, -.16, sin(a + h) * r * .2), pt(M, cos(a + h) * r, -.16, sin(a + h) * r)], .05, 'stein2', 4); t.dreh([(r * .13, 0), (r * .1, .1), (.001, .1)], GL[(i + 2) % 3], 6, M @ T3(cos(a) * r * .84, -.1, sin(a) * r * .84) @ RX, False)
    for q in (.22, .58): t.rohr([pt(M, cos(a) * r * q, -.16, sin(a) * r * q) for a, _, _ in kreis(24)] + [pt(M, r * q, -.16, 0)], .06, 'stein2', 4)
    t.dreh([(r * .2, 0), (.001, .12)], 'glasg', 10, M @ RX, False)
def portal(t, M, w, h):
    """Stufenportal mit Spitzbogen, Tür und Ziergiebel"""
    for k in range(4): A = spitz(w - .16 * k, 0, h * .56 - .12 * k, 5); B = spitz(w - .16 * k - .16, 0, h * .56 - .12 * k, 5); n = len(A); y = -.75 + .2 * k; t.add([(x, y, z) for x, z in A + B] + [(x, y + .22, z) for x, z in B], [f for i in range(n - 1) for f in ((i, i + 1, n + i + 1, n + i), (n + i, n + i + 1, 2 * n + i + 1, 2 * n + i))], 'stein2' if k % 2 else 'stein', False, M)
    C = spitz(w - .64, 0, h * .56 - .4, 5); t.add([(x, -.0, z) for x, z in C], [tuple(range(len(C)))], 'tuer', False, M); [t.kasten(s * (w - .64) * .5, -.06, 0, .06, .05, h * .5, 'eisen', .01, M) for s in (-1, 1)]; [t.kasten(0, -.06, z, (w - .7) * 1.8, .05, .12, 'eisen', .01, M) for z in (h * .15, h * .4)]
    t.add([(-w * 1.15, -.8, h * .56), (0, -.8, h * 1.3), (w * 1.15, -.8, h * .56), (-w * 1.0, -.8, h * .5), (0, -.8, h * 1.16), (w * 1.0, -.8, h * .5)], [(0, 1, 4, 3), (1, 2, 5, 4)], 'stein2', False, M); [t.kasten(s * w * 1.12, -.55, 0, .34, .5, h * .62, 'stein', .04, M) for s in (-1, 1)]; [t.dreh([(.3, h * .62), (.03, h * .95)], 'stein2', 4, M @ T3(s * w * 1.12, -.55, 0), False) for s in (-1, 1)]
def speier(t, M, s):
    """Wasserspeier: Drachenleib, blickt nach -y"""
    t.rohr([pt(M, 0, y * s, z * s) for y, z in ((.3, 0), (-.3, .05), (-.8, .2), (-1.2, .15))], [.22 * s, .24 * s, .17 * s, .13 * s], 'stein2', 6); t.kugel(*pt(M, 0, -1.35 * s, .18 * s), .16 * s, .24 * s, .14 * s, 'stein2', 7, 5); [t.add([pt(M, q * .12 * s, -.1 * s, .15 * s), pt(M, q * .8 * s, .25 * s, .7 * s), pt(M, q * .55 * s, .4 * s, .1 * s)], [(0, 1, 2)], 'stein2') for q in (-1, 1)]; [t.rohr([pt(M, q * .08 * s, -1.25 * s, .28 * s), pt(M, q * .16 * s, -1.1 * s, .52 * s)], [.05 * s, .005], 'stein2', 4) for q in (-1, 1)]
def fiale(t, x, y, z, s, h): t.kasten(x, y, z, s, s, h * .5, 'stein', .03); t.dreh([(s * .72, z + h * .5), (s * .5, z + h * .56), (.02, z + h)], 'stein2', 4, T3(x, y, 0), False, pi / 4)
def bruestung(t, x0, x1, y, z, n, M=I4):
    for i in range(n): t.kasten(x0 + (x1 - x0) * (i + .5) / n, y, z, abs(x1 - x0) / n * .4, .22, .75, 'stein2', .02, M)
    t.kasten((x0 + x1) / 2, y, z + .75, abs(x1 - x0) + .2, .34, .16, 'stein', .03, M)

# ---------- Kathedrale (Mitte der Westfassade 0/0, Fassade bei y -5, Langhaus nach +y) ----------
t = Teil('burg'); F = T3(0, -5, 0); t.kasten(0, 0, -.8, 35.4, 11, 1.2, 'stein2', .2); t.kasten(0, 0, .3, 34, 10, 17.7, 'stein', .15); [t.kasten(0, 0, z, 34.8, 10.7, .4, 'stein2', .08) for z in (8.6, 11.4 - .4, 17.7)]
for x in (-16.4, -6.6, 6.6, 16.4): t.kasten(x, -5.2, 0, 1.3, 1.1, 17.6, 'stein', .08); fiale(t, x, -5.4, 17.9, .8, 3.0)
for x in (-11.5, 0, 11.5): portal(t, F @ T3(x, -.05, .3), 2.5 if not x else 2.0, 6.8 if not x else 5.8)
for i in range(28):
    x = -15.6 + i * 1.155
    if min(abs(x - q) for q in (-16.4, -6.6, 6.6, 16.4)) < .75: continue
    t.dreh([(.22, 0), (.26, .5), (.14, 1.15), (.001, 1.2)], 'stein2', 6, F @ T3(x, -.3, 9.1), False); t.kugel(x, -5.3, 10.45, .12, .12, .15, 'stein2', 6, 4); A = spitz(.38, 9.05, 10.3, 2); t.rohr([(p, -5.18, z) for p, z in A], .06, 'stein2', 4)
rosette(t, F @ T3(0, -.05, 14.4), 2.75); [lanzett(t, F @ T3(x + d, 0, 0), .62, 12, 14.4, GL[k % 3], .2, .3) for x in (-11.5, 11.5) for k, d in enumerate((-1.9, 0, 1.9))]; bruestung(t, -6, 6, -4.9, 18.0, 16)
for i in range(9): x = -5.6 + i * 1.4; t.kasten(x, -4.2, 18, .22, .3, 2.4, 'stein2', .02); t.rohr([(x + .7 + .7 * cos(a), -4.2, 20.3 + .7 * sin(a)) for a in [pi * k / 5 for k in range(6)]], .09, 'stein2', 4) if i < 8 else None
t.kasten(0, .5, 18, 13.4, 8, 2.2, 'stein', .1)
for x in (-11.5, 11.5):
    t.kasten(x, 0, 18, 9, 9, 13.6, 'stein', .15); [t.kasten(x + sx * 4.2, sy * 4.2, 18, 1.3, 1.3, 14.2, 'stein2', .08) for sx in (-1, 1) for sy in (-1, 1)]; t.kasten(x, 0, 31.4, 9.9, 9.9, .6, 'stein2', .1)
    for a in range(4):
        N = T3(x, 0, 0) @ RZ(a * pi / 2) @ T3(0, -4.5, 0); [lanzett(t, N @ T3(d, 0, 0), .85, 20.4, 26.6, 'dunkel', .28, .4) for d in (-1.75, 1.75)]; [t.kasten(d, -.1, z, 1.5, .3, .22, 'schiefer', .02, N @ T3(0, 0, 0)) for d in (-1.75, 1.75) for z in (21.4, 22.6, 23.8, 25.0)]; bruestung(t, -4.7, 4.7, -.35, 32, 11, N); speier(t, N @ T3(4.3, -.3, 31.2) @ RZ(.78), 1.3)
    [fiale(t, x + sx * 4.6, sy * 4.6, 32, .7, 2.6) for sx in (-1, 1) for sy in (-1, 1)]; t.rohr([(x - 1, 0, 30.2), (x + 1, 0, 30.2)], .15, 'holz', 5)
for i in range(6): speier(t, T3(-6.6 + 2.64 * i, -5.3, 17.6), .8)
t.kasten(0, 14, 0, 18, 18, 19.6, 'stein', .15); t.add([(-9.6, 4, 19.4), (9.6, 4, 19.4), (9.6, 23.6, 19.4), (-9.6, 23.6, 19.4), (0, 4, 27.5), (0, 22, 27.5)], [(0, 3, 5, 4), (1, 4, 5, 2), (3, 2, 5), (0, 4, 1)], 'schiefer', False); t.dreh([(9.4, -.5), (9.3, 13), (9.6, 13.5)], 'stein', 12, T3(0, 23, 0), False); t.dreh([(9.8, 13.4), (4, 19.5), (.1, 20.5)], 'schiefer', 12, T3(0, 23, 0), False)
t.dreh([(1.4, 24), (1.2, 29), (1.7, 29.5), (.9, 34), (.03, 46)], 'schiefer', 8, T3(0, 13, 0), False); t.kasten(0, 13, 45.6, .12, .12, 1.8, 'gold', .01); t.kasten(0, 13, 46.4, .9, .12, .12, 'gold', .01)
for s in (-1, 1):
    for i in range(3):
        y = 10 + i * 5; t.kasten(s * 15, y, 0, 1.5, 1.6, 12.5, 'stein', .08); fiale(t, s * 15, y, 12.5, 1.1, 4); P = [(s * (15 - 5.8 * u), y, 11.4 + 4.6 * sin(u * 1.5)) for u in [k / 6 for k in range(7)]]
        for a, c in zip(P, P[1:]): t.add([(p[0], p[1] + q, p[2] + d) for p in (a, c) for q in (-.45, .45) for d in (0, .75)], [(0, 1, 5, 4), (2, 6, 7, 3), (1, 3, 7, 5), (0, 4, 6, 2)], 'stein2', False)
        lanzett(t, T3(s * 9, y - 2.5 + (4.9 if i == 2 else 0) * 0, 0) @ RZ(s * pi / 2), 1.0, 5, 14.5, GL[i % 3], .25, .3)
t.fertig(.55, 4)

# ---------- Stadttor mit Glocke und Speiern (Durchgang 6 m) ----------
t = Teil('tor')
for s in (-1, 1):
    t.dreh([(1.35, -.4), (1.3, .4), (1.05, .7), (1.0, 6.4), (1.3, 7.0), (1.32, 7.7)], 'stein', 8, T3(s * 4.0, 0, 0), False); t.dreh([(1.55, 7.6), (1.2, 8.3), (.5, 10.2), (.03, 12.4)], 'schiefer', 8, T3(s * 4.0, 0, 0), False); t.kugel(s * 4, 0, 12.4, .12, .12, .2, 'gold', 6, 4); [t.dreh([(1.04, z), (1.12, z + .06), (1.12, z + .24), (1.04, z + .3)], 'stein2', 8, T3(s * 4, 0, 0), False) for z in (2.6, 5.0)]
    lanzett(t, T3(s * 4, -.96, 0), .26, 3.4, 4.3, 'glasg'); speier(t, T3(s * 4, -1.1, 6.6), .8); t.kasten(s * 2.5, -1.35, 2.2, .08, 1.0, .08, 'eisen', .01); v = [(s * 2.5 + d, -1.35 - .42 + .84 * q / 3 , 2.2 - 0 * q) for d in (0,) for q in range(4)]
    t.add([(s * 2.92, -1.2, 5.6), (s * 2.92, -2.1, 5.6), (s * 2.92, -2.1, 3.6), (s * 2.92, -1.65, 3.2), (s * 2.92, -1.2, 3.6)], [(0, 1, 2, 3, 4)], 'rot' if s < 0 else 'blau', False); t.rohr([(s * 2.92, -.9, 5.6), (s * 2.92, -2.25, 5.6)], .05, 'eisen', 5); t.add([(s * 2.9, -1.65 + .22 * cos(a) , 4.6 + .22 * sin(a)) for a, _, _ in kreis(8)], [tuple(range(8))], 'gold', False); t.add([(s * 2.94, -1.65 + .22 * cos(a) , 4.6 + .22 * sin(a)) for a, _, _ in kreis(8)], [tuple(range(8))], 'gold', False)
A = spitz(2.95, 4.2, 4.6, 7)[1:-1]; n = len(A)
for i in range(n - 1): (x0, z0), (x1, z1) = A[i], A[i + 1]; t.add([(x0, y, z0) for y in (-.7, .7)] + [(x1, y, z1) for y in (-.7, .7)] + [(x0 * 1.02, y, z0 + .75) for y in (-.7, .7)] + [(x1 * 1.02, y, z1 + .75) for y in (-.7, .7)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3)], 'stein2' if i % 2 else 'stein', False, None, .9 + .1 * (i % 2))
t.add([(-3, -.55, 7.4), (3, -.55, 7.4), (0, -.55, 11.6), (-3, .55, 7.4), (3, .55, 7.4), (0, .55, 11.6)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], 'stein', False); rosette(t, T3(0, -.6, 8.9) @ Matrix.Scale(.32, 4), 2.75, 8); [t.rohr([(s * u * 3.2, -.0, 11.7 - 4.3 * u) for u in (0, .33, .66, 1)], .14, 'stein2', 5) for s in (-1, 1)]; t.dreh([(.16, 11.6), (.05, 12.8), (.2, 13.0), (.02, 13.4)], 'gold', 6)
t.rohr([(-.7, 0, 7.6), (.7, 0, 7.6)], .1, 'holz', 5); t.dreh([(.62, 6.3), (.55, 6.45), (.4, 6.9), (.34, 7.3), (.12, 7.5), (.1, 7.6)], 'bronze', 14); t.kugel(0, 0, 6.3, .12, .12, .14, 'eisen', 7, 5); t.fertig(.65, 1.5)

# ---------- Fachwerkhäuser für die Gassen (7,4 x 5,6, Giebel zur Gasse = -y) ----------
def haus(name, H, putz, dach, art):
    t = Teil(name); W, D = 7.2, 5.4; t.kasten(0, 0, -.6, W, D, 3.2, 'stein' if art != 1 else 'stein2', .05); U = .35; z0 = 2.6
    for st in range(1 if H < 6 else 2):
        o = U * (st + 1); h = (H - 2.6) / (1 if H < 6 else 2); z = z0 + h * st; w, d = W + .1, D + o; y = -o / 2; t.kasten(0, y, z, w, d, h, putz, .02); fr = y - d / 2 - .03
        t.kasten(0, fr, z, w + .1, .2, .26, 'balken', .03); t.kasten(0, fr, z + h - .2, w + .1, .16, .22, 'balken', .03); [t.kasten(x, fr, z, .22, .14, h, 'balken', .02) for x in (-w / 2 + .1, -w / 6, w / 6, w / 2 - .1)]
        for s in (-1, 1): t.rohr([(s * w * .46, fr, z + .2), (s * w * .2, fr, z + h - .2)], .09, 'balken', 4); [t.kasten(s * (w / 2 + .02), q, z, .12, .2, h, 'balken', .02) for q in (-D * .3, D * .1, D * .45)]
        for x in (-w * .33, 0, w * .33): t.kasten(x, fr - .02, z + h * .3, 1.0, .12, h * .5, 'fenster', .01); t.kasten(x, fr - .08, z + h * .3 - .1, 1.2, .24, .1, 'balken', .02); t.kasten(x, fr - .1, z + h * .3, .05, .05, h * .5, 'balken', .002); [t.kasten(x + s * .68, fr - .06, z + h * .3, .3, .06, h * .5, 'laden', .01) for s in (-1, 1)] if (st + x > 0) == (art != 1) else None
        [t.kasten(x, -D / 2 - o + U * .5, z - .25, .2, .5, .25, 'balken', .02) for x in (-3.2, -1.1, 1.1, 3.2)]
    o = U * (1 if H < 6 else 2); y0 = -D / 2 - o - .35; y1 = D / 2 + .3; R = W / 2 + .55; rh = 4.0 + .5 * art
    for s in (-1, 1): t.add([(s * R, y0, H - .35), (s * R, y1, H - .35), (s * R * .55, y1, H + rh * .4), (s * R * .55, y0, H + rh * .4), (0, y1, H + rh), (0, y0, H + rh)] + [(s * R, y0, H - .6), (s * R, y1, H - .6)], [(0, 1, 2, 3), (3, 2, 4, 5), (0, 6, 7, 1)], dach, False); t.rohr([(s * R, y0, H - .4), (s * R * .55, y0, H + rh * .36), (0, y0, H + rh - .05)], .13, 'balken', 4)
    gz = [(-W / 2, H - .1), (W / 2, H - .1), (R * .5, H + rh * .4), (0, H + rh - .15), (-R * .5, H + rh * .4)]; [t.add([(x, y, z) for x, z in gz], [(0, 1, 2, 3, 4)], putz, False) for y in (y0 + .35, y1 - .3)]; t.kasten(0, y0 + .3, H + rh * .22, .9, .14, 1.1, 'fenster', .01); [t.kasten(x, y0 + .28, H, .16, .1, rh * .5, 'balken', .01) for x in (-1.3, 1.3)]; t.kasten(0, y0 + .28, H + rh * .5, 2.8, .1, .18, 'balken', .01)
    t.kasten(-1.9, -D / 2 - .06, 0, 1.3, .16, 2.1, 'tuer', .02); steinbogen(t, .68, .92, .12, 2.05, 'stein2', 7, 0, pi, .02, T3(-1.9, -D / 2 - .06, 0)); t.kasten(1.5, -D / 2 - .06, .9, 2.0, .14, 1.2, 'fenster', .01); [t.kasten(1.5 + x, -D / 2 - .12, .9, .07, .06, 1.2, 'balken', .002) for x in (-.5, 0, .5)]; t.kasten(1.5, -D / 2 - .25, .72, 2.4, .5, .14, 'balken', .02)
    if art == 0: t.add([(.3, -D / 2 - .1, 2.5), (2.7, -D / 2 - .1, 2.5), (2.9, -D / 2 - 1.3, 2.0), (.1, -D / 2 - 1.3, 2.0)], [(0, 1, 2, 3)], 'rot', False)
    if art == 1: t.rohr([(3.2, -D / 2 - .3, 3.4), (3.2, -D / 2 - 1.5, 3.4)], .05, 'eisen', 5); t.dreh([(.42, -.04), (.42, .04), (.001, .04)], 'gold', 12, T3(3.2, -D / 2 - 1.1, 2.75) @ KY(pi / 2), False)
    if art == 2: [bluete(t, T3(1.5 + x, -D / 2 - .35, .95) @ RZ(x), .2, 'rot' if i % 2 else 'gelb', 5) for i, x in enumerate((-.9, -.45, 0, .45, .9))]
    t.kasten(2.0, .8, H + rh * .3, .8, .8, rh * .75, 'stein2', .04); t.kasten(2.0, .8, H + rh * 1.05, 1.0, 1.0, .18, 'stein', .03); [t.dreh([(.14, 0), (.11, .4)], 'ton', 7, T3(2 + s * .22, .8, H + rh * 1.05 + .18)) for s in (-1, 1)]; t.fertig(.6, 2)
haus('haus1', 5.6, 'putz1', 'schiefer', 0); haus('haus2', 7.6, 'putz2', 'ziegel', 1); haus('haus3', 7.0, 'putz3', 'schiefer', 2)
t = Teil('mauer'); t.kasten(0, 0, -.3, 2.8, .7, 1.95, 'stein', .06); t.kasten(0, 0, 1.6, 2.95, .95, .22, 'stein2', .05); t.kasten(0, 0, -.3, 2.86, .86, .6, 'stein2', .06); laub(t, .8, -.35, 1.5, .6, .25, .35, 'efeu', 18, .2, False); t.fertig(.7, .8)

# ---------- Portal, Tafel, Laterne, Krug, Gauklertrommel ----------
t = Teil('portal'); t.kasten(0, 0, -.2, 2.9, 1.3, .4, 'stein2', .06); A = spitz(1.02, .2, 1.7, 6); B = spitz(1.32, .2, 1.7, 6); n = len(A); t.add([(x, y, z) for y in (-.25, .25) for x, z in A + B], [f for i in range(n - 1) for f in ((i, i + 1, n + i + 1, n + i), (2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1), (n + i, n + i + 1, 3 * n + i + 1, 3 * n + i), (i, 2 * n + i, 2 * n + i + 1, i + 1))], 'stein', False); t.add([(x, 0, z) for x, z in A], [tuple(range(n))], 'schimmer', False); [t.rohr([(x, -.05, .2), (x, -.05, 1.7 + (1.5 if not x else .95))], .035, 'stein2', 4) for x in (-.5, 0, .5)]; [fiale(t, s * 1.45, 0, .1, .34, 3.4) for s in (-1, 1)]; rosette(t, T3(0, .05, 3.62) @ Matrix.Scale(.12, 4), 2.75, 6); t.fertig(.75, .8)
t = Teil('tafel'); t.dreh([(.5, -.1), (.48, .1), (.16, .22), (.13, .75), (.22, .9)], 'holz', 8, None, False); N = T3(0, 0, .98) @ KX(.5); t.kasten(0, 0, 0, 1.15, .8, .08, 'leder', .02, N)
for s in (-1, 1): t.add([(s * .52 * i / 5, y, .09 + .1 * sin(pi * (.15 + .85 * i / 5)) ** .8) for i in range(6) for y in (-.34, .34)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(5)], 'papier', False, N); [t.kasten(s * .28, y, .185, .3, .02, .01, 'dunkel', .001, N) for y in (-.18, -.08, .02)]
t.kasten(-.28, .17, .185, .2, .16, .012, 'rot', .001, N); t.kasten(.28, .17, .185, .2, .16, .012, 'blau', .001, N); [t.dreh([(.06, 0), (.055, h), (.001, h + .01)], 'papier', 7, T3(s * .72, .1, .82)) or t.dreh([(.001, 0), (.04, .07), (.001, .2)], 'lampe', 5, T3(s * .72, .1, .83 + h)) or t.rohr([(s * .3, .1, .75), (s * .72, .1, .8)], .03, 'eisen', 4) for s, h in ((-1, .3), (1, .2))]; t.fertig(.8, .5)
t = Teil('laterne'); t.dreh([(.32, -.1), (.3, .12), (.12, .3), (.08, .6), (.07, 2.7), (.11, 2.8), (.03, 3.1)], 'eisen', 8, None, False); t.rohr(bogen((0, 0, 2.5), (.2, 0, 3.2), (.75, 0, 3.1), (.7, 0, 2.55), 7), .035, 'eisen', 5); t.rohr([(cos(a) * .16 * (1 - a / 9) + .28, 0, 2.62 + sin(a) * .16 * (1 - a / 9)) for a in [k * .7 for k in range(10)]], .02, 'eisen', 4)
t.dreh([(.12, 1.78), (.22, 2.3), (.001, 2.3)], 'lampe', 6, T3(.7, 0, 0), False); t.dreh([(.001, 1.68), (.15, 1.74), (.13, 1.8)], 'eisen', 6, T3(.7, 0, 0), False); t.dreh([(.28, 2.28), (.24, 2.36), (.06, 2.56), (.03, 2.62)], 'eisen', 6, T3(.7, 0, 0), False); [t.rohr([(.7 + cos(a) * .13, sin(a) * .13, 1.78), (.7 + cos(a) * .23, sin(a) * .23, 2.3)], .015, 'eisen', 4) for a, _, _ in kreis(6)]; t.fertig(.85, 1)
t = Teil('zerbrich'); t.dreh([(.001, 0), (.28, .02), (.4, .25), (.36, .5), (.2, .68), (.18, .78), (.24, .86), (.2, .86)], 'ton', 12); t.rohr(bogen((.2, 0, .8), (.55, 0, .85), (.55, 0, .4), (.36, 0, .35), 5), .04, 'ton', 5); t.dreh([(.41, .22), (.42, .28), (.4, .34)], 'blau', 12); t.fertig(.75, .4)
t = Teil('sprung'); t.dreh([(1.3, -.2), (1.36, .16), (1.24, .24), (1.14, .2)], 'rot', 20); t.dreh([(1.16, .2), (.001, .23)], 'papier', 20); t.dreh([(.46, .232), (.001, .24)], 'gold', 12); [t.rohr([PO(a, 1.36, -.1), PO(a + .16, 1.38, .16)], .03, 'gold', 4) or t.rohr([PO(a + .16, 1.38, .16), PO(a + .32, 1.36, -.1)], .03, 'gold', 4) for a, _, _ in kreis(20)]; t.fertig(.9, .3)

# ---------- Brunnen, Marktstand, Gauklerzelt, Pranger ----------
t = Teil('brunnen'); t.dreh([(2.5, -.2), (2.45, .15), (2.05, .22)], 'stein2', 8, None, False); t.dreh([(1.9, 0), (1.9, .75), (2.05, .82), (2.05, 1.0), (1.7, 1.0), (1.65, .5)], 'stein', 8, None, False); t.dreh([(1.72, .82), (.001, .84)], 'wasser', 16); t.dreh([(.45, .3), (.4, 1.6), (.62, 1.8), (.3, 1.9), (.26, 2.7), (.5, 2.9)], 'stein', 8, None, False); fiale(t, 0, 0, 2.9, .5, 1.9); [speier(t, RZ(a) @ T3(0, -.3, 1.7), .5) for a in (0, 1.57, 3.14, 4.71)]; [t.rohr(bogen(PO(a - pi / 2, .95, 1.76), PO(a - pi / 2, 1.2, 1.7), PO(a - pi / 2, 1.35, 1.3), PO(a - pi / 2, 1.4, .85), 5), .03, 'schimmer', 4) for a in (0, 1.57, 3.14, 4.71)]; t.fertig(.7, 1)
t = Teil('stand'); t.kasten(0, 0, 0, 2.8, 1.3, .85, 'holz', .04); t.kasten(0, -.05, .85, 3.0, 1.5, .1, 'balken', .02); [t.kasten(x, y, 0, .12, .12, 2.6 + (.4 if y > 0 else 0), 'balken', .02) for x in (-1.45, 1.45) for y in (-.75, .75)]
for k in range(8): x0 = -1.65 + k * .4125; t.add([(x0, .95, 3.05), (x0 + .4125, .95, 3.05), (x0 + .4125, -1.15, 2.45), (x0, -1.15, 2.45), (x0 + .4125, -1.17, 2.15), (x0 + .2, -1.17, 2.02), (x0, -1.17, 2.15)], [(0, 1, 2, 3), (3, 2, 4, 5, 6)], 'plane' if k % 2 else 'papier', False)
[t.kugel(-1.1 + .2 * (k % 5) + .05 * (k // 5), -.4 + .22 * (k // 5), 1.04, .11, .11, .1, ('rot', 'gelb', 'gruen')[k % 3], 6, 4) for k in range(12)]; [t.kasten(.7 + .32 * (k % 2), -.3 + .3 * (k // 2), .95, .26, .2, .18, 'brot', .06) for k in range(4)]; t.fertig(.75, .8)
t = Teil('zelt'); n = 12
for k in range(n): a0, a1 = 2 * pi * k / n, 2 * pi * (k + 1) / n; m = 'plane' if k % 2 else 'papier'; t.add([(cos(a) * r, sin(a) * r, z) for r, z in ((2.55, 0), (2.4, 1.7), (2.75, 1.65), (.08, 3.7)) for a in (a0, a1)], [(0, 1, 3, 2), (4, 5, 7, 6)] if k not in (8, 9) else [(4, 5, 7, 6)], m, False); t.add([PO(a0, 2.75, 1.65), PO(a1, 2.75, 1.65), PO((a0 + a1) / 2, 2.72, 1.3)], [(0, 1, 2)], m, False)
t.rohr([(0, 0, 0), (0, 0, 4.4)], .06, 'balken', 5); t.add([(0, 0, 4.4), (0, 0, 4.0), (.8, .1, 4.15)], [(0, 1, 2)], 'gold', False); t.kasten(.6, .3, 0, 1.2, .7, .4, 'holz', .04); [t.kugel(-1.7 + .3 * k, -2.75, .16, .16, .16, .16, ('rot', 'blau', 'gelb')[k], 8, 5) for k in range(3)]; t.fertig(.7, 1)
t = Teil('pranger'); t.kasten(0, 0, -.2, 3.3, 3.3, 1.2, 'holz', .05); [t.kasten(0, -1.8 - .4 * k, -.2, 1.4, .45, .9 - .3 * k, 'holz', .03) for k in range(3)]; t.kasten(0, 0, 1, .26, .26, 2.5, 'balken', .03); M = T3(0, -.2, 3.4) @ RX; t.dreh([(1.05, -.07), (1.12, 0), (1.05, .07), (.9, .07), (.9, -.07), (1.05, -.07)], 'balken', 18, M, False); [t.rohr([pt(M, 0, 0, 0), pt(M, cos(a) * .95, sin(a) * .95, 0)], .05, 'balken', 4) for a, _, _ in kreis(8)]; t.kugel(0, -.2, 3.4, .18, .18, .18, 'eisen', 7, 5); t.fertig(.7, 1)

# ---------- Steinmetzplatz statt loser Felsen: Quaderstapel, Säulentrommeln, Holz und Fässer (Höhe etwa 1,6) ----------
t = Teil('quader'); [t.kasten(x, y, z, .95, .7, .5, m, .04, None, c) for x, y, z, m, c in ((-.55, -.4, -.05, 'stein2', 1), (.5, -.35, -.05, 'stein', .95), (-.5, .4, -.05, 'stein', 1), (.55, .42, -.05, 'stein2', .9), (0, -.3, .45, 'stein2', 1), (-.2, .4, .45, 'stein', 1.05))]
t.dreh([(.42, .95), (.42, 1.45), (.5, 1.5), (.5, 1.6)], 'stein2', 10); t.dreh([(.32, 0), (.32, .9)], 'stein2', 9, T3(1.3, .5, .3) @ RX); t.rohr([(-1.2, -.6, 0), (-.5, .1, 1.7)], .05, 'balken', 5); t.fertig(.6, .8)
t = Teil('stapel'); [t.rohr([(-1.1, y, z), (1.1, y, z)], .2, 'balken', 7) for y, z in ((-.6, .2), (-.18, .2), (.24, .2), (-.4, .55), (.04, .55), (-.18, .9))]; [t.dreh([(.3, 0), (.38, .3), (.38, .6), (.3, .9), (0, .9)], 'holz', 10, T3(x, y, 0)) for x, y in ((-.9, .9), (-.1, 1.0))]; t.kasten(.8, .95, 0, .8, .7, .7, 'holz', .03); t.kasten(.75, .95, .7, .55, .5, .45, 'holz', .03); t.fertig(.6, .8)

# ---------- Großer Saal (16 x 8 in xy, Höhe 7, Front nach -y), Frollos Turm (Radius 4,2) ----------
t = Teil('saal'); t.kasten(0, 0, -.4, 16, 8, 7.4, 'stein', .1); t.kasten(0, 0, 6.8, 16.8, 8.8, .4, 'stein2', .06); t.add([(-8.6, -4.6, 7.1), (8.6, -4.6, 7.1), (8.6, 4.6, 7.1), (-8.6, 4.6, 7.1), (-6.5, 0, 12.4), (6.5, 0, 12.4)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], 'schiefer', False)
for i in range(5): x = -7.4 + i * 3.7; t.kasten(x, -4.3, -.4, .7, .9, 6.6, 'stein2', .05); fiale(t, x, -4.4, 6.4, .5, 2.4)
for i in range(4):
    x = -5.55 + i * 3.7; portal(t, T3(x, -4.05, 0), 1.35, 3.6) if i in (1, 2) else lanzett(t, T3(x, -4.02, 0), .9, 1.4, 4.0, GL[i % 3], .2, .3); lanzett(t, T3(x, -2.9, 0), .5, 8.0, 9.0, 'fenster', .15, .9); [t.add([(x + s * .8, -3.4, 8.9), (x, -3.4, 10.2), (x, -.6, 10.2), (x + s * .8, -1.6, 8.9)], [(0, 1, 2, 3)], 'schiefer', False) for s in (-1, 1)]
[t.kasten(x, -4.9, 5.0, .9, .06, 1.6, m, .01) for x, m in ((-7.4, 'rot'), (0, 'blau'), (7.4, 'rot'))]; t.fertig(.6, 2)
t = Teil('zelle'); t.dreh([(4.7, -.5), (4.5, .5), (4.2, .9), (4.0, 7.6), (4.6, 8.4), (4.65, 11.8), (4.9, 12.0), (4.9, 12.5)], 'stein3', 12, None, False); t.dreh([(5.2, 12.3), (4.0, 13.8), (1.6, 17), (.05, 22)], 'schiefer', 12, None, False); [lanzett(t, RZ(a) @ T3(0, -r, 0), .42, z, z + 1.3, 'gruenlicht', .16, .3) for a, r, z in ((0, 4.6, 9.2), (1.05, 4.6, 9.2), (-1.05, 4.6, 9.2), (2.1, 4.6, 9.2), (-2.1, 4.6, 9.2), (.5, 4.02, 4.6))]; portal(t, T3(0, -4.15, 0), 1.2, 3.2); [speier(t, RZ(a) @ T3(0, -4.7, 12.0), .9) for a in (.4, 1.6, 2.8, 4, 5.2)]; t.fertig(.55, 2)

# ---------- Ferne: Dächer von Paris, Türme, Hügel im Abendlicht (Breite 360 m) ----------
t = Teil('landmark')
for k in range(12): x = -186 + 34 * k; t.kugel(x, 40, -6, 40, 6, 26 + 14 * (k * 5 % 4) / 3, 'ferne', 10, 6)
for r_, y, m, md in ((0, 18, 'fern2', 'fern3'), (1, 2, 'fernhaus', 'ferndach')):
    for k in range(44):
        x = -182 + k * 8.4 + rr.uniform(-2, 2); w = rr.uniform(3.4, 5.2); h = rr.uniform(9, 17) + (8 if not r_ else 0); t.kasten(x, y, -8, w * 2, 6, h + 8, m, .01); t.add([(x - w * 1.1, y - 3.4, h), (x + w * 1.1, y - 3.4, h), (x, y - 3.4, h + w * 1.5), (x - w * 1.1, y + 3, h), (x + w * 1.1, y + 3, h), (x, y + 3, h + w * 1.5)], [(0, 1, 2), (0, 2, 5, 3), (1, 4, 5, 2)], md, False); [t.kasten(x + d, y - 3.2, h * q, .9, .3, 1.5, 'fernlicht', .01) for d in (-2, 1.4) for q in (.4, .75) if rr.random() < .55]
for x, r, h in ((-128, 5, 44), (-74, 4, 36), (-60, 4, 36), (66, 6, 52), (118, 4.4, 40), (150, 5, 34)): t.dreh([(r, -6), (r * .95, h), (r * 1.2, h + 1)], 'fern2', 8, T3(x, 10, 0), False); t.dreh([(r * 1.35, h + 1), (r * .5, h + r * 2), (.01, h + r * 4.4)], 'fern3', 8, T3(x, 10, 0), False); [t.kasten(x, 10 - r, h * q, 1.2, .5, 2.6, 'fernlicht', .01) for q in (.5, .8)]
t.dreh([(15, 0), (.01, .1)], 'fernsonne', 28, T3(-32, 60, 34) @ RX, False); t.fertig(1, 1)
schreiben(ziel('notredame'))
