"""Meeresformen: Muscheln, Schnecken, Korallen, Tang, Quallen, Fische (Aqualis und Meerkönigreich)."""
from formen import *
def muschel(t, M, r, m='perlmutt', w=1.25, rip=9, tief=.32, m2=None, nu=6):
    """Jakobsmuschel: Gelenk im Ursprung, Fächer nach +z, Wölbung nach -y; m2 = zweite Farbe auf jeder zweiten Rippe"""
    n = rip * 4 if r < 60 else rip * 4
    for m_, s in ((m, 0), (m2 or m, 1)):
        v = []; f = []
        for i in range(n + 1):
            a = -w + 2 * w * i / n; wel = cos(2 * pi * i / 4); rand = 1 - .05 * (1 - wel) - .06 * (a / w) ** 4
            for j in range(nu + 1): u = j / nu; q = r * u * rand; v.append((sin(a) * q, -r * tief * sin(pi * min(1, .08 + u * .92)) ** .8 - r * .035 * u * wel, cos(a) * q))
        for i in range(n):
            if (((i + 2) // 4) % 2) != s and m2 or (s and not m2): continue
            f += [(i * (nu + 1) + j, (i + 1) * (nu + 1) + j, (i + 1) * (nu + 1) + j + 1, i * (nu + 1) + j + 1) for j in range(nu)]
        if f: t.add(v, f, m_, True, M)
    for sx in (-1, 1): t.add([(0, 0, 0), (sx * r * .3, -.02, -r * .02), (sx * r * .27, -.02, r * .16), (0, -r * .1, r * .1)], [(0, 1, 2, 3)], m, False, M)
def schnecke(t, M, R, h, m='perlmutt', m2='rosa', um=4.5, n=11, dick=.62):
    """Schneckenturm: Rohr auf enger werdender Schraube, dazu Naht in zweiter Farbe"""
    n = max(6, n - 3); N = int(um * 11); P = []; Q = []
    for i in range(N + 1): u = i / N; a = u * um * 2 * pi; k = (1 - u) ** 1.05; r = R * k * .6 + .001; P.append((cos(a) * r, sin(a) * r, h * (1 - k * .93) - 0)); Q.append(max(.012 * R, R * k * dick))
    t.rohr([tuple(M @ Vector(p)) for p in P], [q * M.median_scale for q in Q], m, n); t.rohr([tuple(M @ Vector((p[0] * (1 + q / max(.05, (p[0] ** 2 + p[1] ** 2) ** .5) * .93), p[1] * (1 + q / max(.05, (p[0] ** 2 + p[1] ** 2) ** .5) * .93), p[2] + q * .3))) for p, q in zip(P, Q)], [q * .13 * M.median_scale for q in Q], m2, 3)
def ammonit(t, M, r, m='perlmutt', um=2.6, d=.26):
    """Flache Spirale in der xz-Ebene mit Rippen"""
    n = int(um * 22); P = []; Q = []
    for i in range(n + 1): u = i / n; a = u * um * 2 * pi; k = 2.718 ** (-1.9 * u) ; P.append((cos(a) * r * k * .8, 0, sin(a) * r * k * .8)); Q.append(r * k * d * (1.1 if i % 2 else .93))
    t.rohr([tuple(M @ Vector(p)) for p in P], Q, m, 9)
def ast(t, p, d, l, r, m, tiefe, spitze=None):
    q = [Vector(p) + Vector(d) * l * k / 3 + Vector((rr.uniform(-.06, .06), rr.uniform(-.06, .06), .05 * k)) * l * (k > 0) for k in (0, 1.5, 3)]; t.rohr([tuple(x) for x in q], [r, r * .86, r * .72], m, 5)
    if tiefe == 0: t.kugel(*q[-1], r * .95, r * .95, r * .95, spitze or m, 5, 3); return
    for k in range(2 + (tiefe == 3 or rr.random() < .3)): a = rr.uniform(0, 2 * pi); w = rr.uniform(.45, .8); ast(t, q[-1], (Vector(d) * cos(w) + Vector((cos(a), sin(a), .35)) * sin(w)).normalized(), l * rr.uniform(.65, .85), r * .72, m, tiefe - 1, spitze)
def koralle(t, x, y, z, h, m='koralle', tiefe=3, r=None, spitze='spitzen'): ast(t, (x, y, z), (0, 0, 1), h * .36, r or h * .06, m, tiefe, spitze)
def faecher(t, M, r, m='koralle2', n=9):
    """Fächerkoralle: flaches Netz aus Ästen"""
    for k in range(n): a = -1.15 + 2.3 * k / (n - 1); t.rohr([tuple(M @ Vector((sin(a * u) * r * u, .04 * r * sin(5 * u + k), cos(a * u) * r * u * (1 - .08 * abs(a))))) for u in [i / 6 for i in range(7)]], [r * .045 * (1 - .7 * i / 6) for i in range(7)], m, 5)
    for u in (.45, .65, .85): t.rohr([tuple(M @ Vector((sin(a * u) * r * u, 0, cos(a * u) * r * u * (1 - .08 * abs(a))))) for a in [-1.15 + 2.3 * i / 14 for i in range(15)]], r * .016, m, 4)
def roehren(t, x, y, z, s, m='schwamm', n=6):
    for k in range(n): a = k * 2.4; q = .17 * s * (k > 0) * (1 + .12 * k); h = s * (.9 - .1 * k); M = T3(x + cos(a) * q, y + sin(a) * q, z) @ RZ(a) @ KY(.12 * (k > 0)); t.dreh([(.08 * s, 0), (.1 * s, h * .4), (.13 * s, h * .92), (.12 * s, h), (.085 * s, h * .97), (.07 * s, h * .6), (.001, h * .6)], m, 9, M)
def anemone(t, x, y, z, s, m='koralle3', sp='leucht', n=18):
    t.dreh([(.32 * s, 0), (.26 * s, .12 * s), (.32 * s, .28 * s), (.001, .3 * s)], m, 12, T3(x, y, z))
    for k in range(n): a = k * 2.4; q = .28 * s * (k / n) ** .5; l = s * (.3 + .08 * (k % 3)); P = bogen((x + cos(a) * q, y + sin(a) * q, z + .26 * s), (x + cos(a) * q * 1.1, y + sin(a) * q * 1.1, z + .26 * s + l * .6), (x + cos(a) * q * 1.7, y + sin(a) * q * 1.7, z + .26 * s + l), (x + cos(a) * (q * 1.9 + .06 * s), y + sin(a) * (q * 1.9 + .06 * s), z + .26 * s + l * .95), 4); t.rohr(P, [.035 * s, .033 * s, .03 * s, .026 * s, .022 * s], m, 5); t.kugel(*P[-1], .04 * s, .04 * s, .04 * s, sp, 6, 4)
def tang(t, x, y, z, h, m='tang', n=7, w=.13, a0=0.0, haengt=False):
    v = []; f = []; s = -1 if haengt else 1
    for i in range(n + 1): u = i / n; p = Vector((x + .16 * h * sin(3.4 * u + a0) * u, y + .1 * h * sin(2.6 * u + a0 * 2) * u, z + s * h * u)); b = w * sin(pi * min(1, .15 + .85 * u)) ** .7 + .01; c = a0 + 1.4 * u; sd = Vector((cos(c), sin(c), 0)) * b; v += [tuple(p - sd), tuple(p + Vector((-sd.y, sd.x, 0)) * .35), tuple(p + sd)]
    for i in range(n): f += [(3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4)]
    t.add(v, f, m, True, None, .9 + .1 * sin(a0 * 5))
def qualle(t, x, y, z, r, tent=8, m='qualle'):
    M = T3(x, y, z); t.dreh([(.001, r * .95), (r * .45, r * .86), (r * .82, r * .55), (r, r * .05), (r * .93, -r * .12), (r * .8, -.02 * r)], m, 16, M); t.dreh([(.001, r * .62), (r * .3, r * .5), (r * .38, r * .15), (.001, r * .02)], 'lampe', 10, M)
    for k in range(tent): a = k * 2 * pi / tent; t.rohr([(x + cos(a) * r * .8 * (1 - .25 * u) + .12 * r * sin(5 * u + k), y + sin(a) * r * .8 * (1 - .25 * u) + .12 * r * cos(4 * u + k), z - r * .1 - r * (1.3 + .5 * (k % 2)) * u) for u in [i / 6 for i in range(7)]], [r * .05 * (1 - .7 * i / 6) for i in range(7)], m, 4)
def perle(t, x, y, z, r, n=14): t.kugel(x, y, z, r, r, r, 'perle', n, max(5, n // 2 + 1))
def seestern(t, M, r, m='koralle'):
    v = [(0, -r * .22, 0)]; [v.extend([(sin(a) * r, -r * .04, cos(a) * r), (sin(a + pi / 5) * r * .42, -r * .06, cos(a + pi / 5) * r * .42)]) for a in [k * 2 * pi / 5 for k in range(5)]]; t.add(v, [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], m, False, M)
def blasen(t, x, y, z, h, n, s=1.0):
    for k in range(n): u = k / n; q = s * (.05 + .07 * ((k * 7) % 5) / 5); a = k * 2.4; t.kugel(x + cos(a) * .22 * s, y + sin(a) * .22 * s, z + h * u, q, q, q, 'blase', 8, 6)
def fisch(t, M, l, m='koralle3', m2='perlmutt'):
    t.add([(-l * .5, 0, 0), (-l * .1, -l * .11, .0), (-l * .1, l * .11, 0), (-l * .05, 0, l * .2), (-l * .05, 0, -l * .17), (l * .32, 0, 0), (l * .55, 0, l * .2), (l * .55, 0, -l * .2), (l * .12, 0, l * .3)], [(0, 1, 3), (0, 4, 1), (0, 3, 2), (0, 2, 4), (1, 5, 3), (4, 5, 1), (3, 5, 2), (2, 5, 4), (5, 6, 7), (3, 8, 5)], m, False, M)
