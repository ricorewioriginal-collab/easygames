"""Bausatz für Aqualis (die Stadt unter dem Meer): Muscheln, Schneckentürme, Perlmutt, Korallen, Quallenlicht und Tang.
   python3 tools/zotik-welten/aqualis.py [ziel.glb]   (pip install bpy)   Materialien: siehe weltkit.js, Tabelle aqualis."""
from bausatz import *
klein_ab(.31); rr = random.Random(57); RX = Matrix.Rotation(pi / 2, 4, 'X'); T3 = lambda x, y, z: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); KX = lambda a: Matrix.Rotation(a, 4, 'X'); KY = lambda a: Matrix.Rotation(a, 4, 'Y')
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

# ---------- Riesenmuschel mit Perle: Becken, Blasensäule, Korallenkranz ----------
t = Teil('brunnen'); n = 48
t.dreh([(3.2, -.2), (3.2, .1), (3.05, .16)], 'riff', 32, None, False); PR = [(2.95, .1), (2.85, .45), (2.95, .8), (2.8, .92), (2.6, .86), (2.45, .6), (2.4, .4)]; v = [(r * (1 + .035 * (j > 1) * cos(12 * 2 * pi * i / n)) * cos(2 * pi * i / n), r * (1 + .035 * (j > 1) * cos(12 * 2 * pi * i / n)) * sin(2 * pi * i / n), z + .07 * (1 < j < 5) * cos(12 * 2 * pi * i / n)) for j, (r, z) in enumerate(PR) for i in range(n)]
t.add(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(PR) - 1) for i in range(n)], 'perlmutt', True); t.dreh([(2.5, .74), (.001, .74)], 'wasser', 32)
muschel(t, T3(0, .55, .75) @ KX(-.38) , 2.5, 'perlmutt', 1.25, 9, .3, 'rosa'); muschel(t, T3(0, .5, .72) @ KX(1.75) @ RZ(pi) @ KX(0), 1.75, 'perlmutt', 1.25, 9, .16, 'rosa'); t.kugel(0, -.35, .92, 1.0, .7, .2, 'zunge', 16, 7); perle(t, 0, -.3, 1.62, .62, 22)
for k in range(7): a = .5 + k * .9; x, y = cos(a) * 2.95, sin(a) * 2.95; [koralle, lambda t, x, y, z, h, m: roehren(t, x, y, z, h * .8, 'schwamm', 5), lambda t, x, y, z, h, m: anemone(t, x, y, z, h * .75, 'koralle3')][k % 3](t, x * 1.02, y * 1.02, .1, .85, ('koralle', 'koralle2')[k % 2])
for x, y in ((-1.5, -.9), (1.55, -.8), (-1.3, 1.3)): blasen(t, x, y, .8, 1.7, 9, 1)
t.fertig(.75, .9)

# ---------- Quallenlaterne am Korallenast (Lampe bei x .66, z 2) ----------
t = Teil('laterne'); t.kugel(0, 0, .02, .38, .36, .2, 'riff', 10, 6); t.rohr(bogen((0, 0, 0), (-.12, 0, 1.3), (-.05, 0, 3.0), (.66, 0, 2.75), 14), [.12 - .0065 * i for i in range(15)], 'koralle', 9); t.rohr(bogen((-.06, 0, 1.2), (.2, .1, 1.35), (.3, .12, 1.6), (.28, .1, 1.85), 6), [.06, .055, .05, .045, .04, .036, .03], 'koralle', 7); t.kugel(.28, .1, 1.87, .045, .045, .045, 'spitzen', 7, 5); t.rohr(bogen((-.07, 0, 1.6), (-.3, -.05, 1.8), (-.38, -.05, 2.05), (-.36, -.04, 2.3), 6), [.055, .05, .045, .04, .036, .03, .026], 'koralle', 7); t.kugel(-.36, -.04, 2.32, .04, .04, .04, 'spitzen', 7, 5)
t.rohr([(.66, 0, 2.76), (.66, 0, 2.3)], .014, 'perle', 4); qualle(t, .66, 0, 2.02, .27, 8); seestern(t, T3(.02, -.17, .75) @ KY(.4), .14, 'koralle3'); tang(t, .22, .12, 0, .8, a0=1); tang(t, -.24, .1, 0, .6, a0=3); t.fertig(.8, 1)

# ---------- Perlentor: gerippter Muschelring zwischen zwei Schneckentürmen ----------
t = Teil('tor'); t.dreh([(3.6, -.1), (3.55, .12), (3.3, .18), (.001, .2)], 'riff', 24, None, False); t.dreh([(2.6, .19), (2.55, .24), (2.3, .24), (2.25, .2)], 'perlmutt', 32)
n = 72; v = []; QR = [(2.03, 0), (2.1, -.26), (2.34, -.4), (2.6, -.26), (2.68, 0), (2.6, .26), (2.34, .4), (2.1, .26)]   # Ring mit gedrehten Rippen
for i in range(n): a = 2 * pi * i / n; v += [(cos(a) * (2.03 + (r - 2.03) * (1 + .16 * sin(24 * a + j * .8))), y * (1 + .1 * sin(24 * a + j * .8)), 2.95 + sin(a) * (2.03 + (r - 2.03) * (1 + .16 * sin(24 * a + j * .8)))) for j, (r, y) in enumerate(QR)]
t.add(v, [(i * 8 + k, i * 8 + (k + 1) % 8, ((i + 1) % n) * 8 + (k + 1) % 8, ((i + 1) % n) * 8 + k) for i in range(n) for k in range(8)], 'perlmutt', True)
for k in range(16): a = k * pi / 8 + .1; [perle(t, cos(a) * 2.36, y, 2.95 + sin(a) * 2.36, .095, 7) for y in (-.42, .42)]
for sx in (-1, 1):
    schnecke(t, T3(sx * 3.02, 0, .15) @ Matrix.Scale(1, 4), .78, 4.6, 'perlmutt', 'rosa', 5.5); koralle(t, sx * 3.35, -.65, .1, 1.7, 'koralle' if sx < 0 else 'koralle2'); anemone(t, sx * 2.55, -.85, .1, .7, 'koralle3'); koralle(t, sx * 3.3, .7, .1, 1.4, 'koralle2' if sx < 0 else 'koralle'); [tang(t, sx * (3.4 + .1 * k), .1 * k - .3, .1, 1.5 + .3 * k, a0=k * 1.7) for k in range(3)]
[muschel(t, T3(0, sy * .16, 5.35) @ (Matrix() if sy < 0 else RZ(pi)), 1.35, 'perlmutt', 1.2, 9, .16, 'rosa') for sy in (-1, 1)]; perle(t, 0, -.36, 5.62, .24, 14); perle(t, 0, .36, 5.62, .24, 14); seestern(t, T3(-1.85, -.4, 4.75), .3, 'koralle3'); seestern(t, T3(1.95, -.38, 4.6) @ KY(.5), .24, 'koralle')
t.fertig(.7, 1.2)

# ---------- Marktstand unter der Jakobsmuschel ----------
t = Teil('stand'); muschel(t, T3(0, 1.15, 2.35) @ KX(1.32), 2.45, 'perlmutt', 1.0, 9, .2, 'rosa')
for sx in (-1, 1): t.rohr(bogen((sx * 1.4, .9, 0), (sx * 1.6, .95, 1), (sx * 1.2, .8, 1.8), (sx * .8, .85, 2.5), 8), [.12, .11, .1, .1, .09, .09, .08, .08, .07], 'koralle', 8); t.rohr(bogen((sx * 1.4, -.65, 0), (sx * 1.55, -.7, 1), (sx * 1.35, -.6, 1.8), (sx * 1.3, -.7, 2.5), 8), [.11, .1, .1, .09, .09, .08, .08, .07, .06], 'koralle', 8); koralle(t, sx * 1.75, .5, 0, .9, 'koralle2', 2)
t.dreh([(1.45, 0), (1.38, .3), (1.42, .68), (1.55, .76), (1.5, .84), (.001, .84)], 'riff', 20, Matrix.Scale(.42, 4, (0, 1, 0))); t.dreh([(1.5, .83), (1.4, .87), (.001, .88)], 'perlmutt', 20, Matrix.Scale(.42, 4, (0, 1, 0)))
for k in range(3): x = -.95 + k * .62; muschel(t, T3(x, .12, .88) @ KX(1.6) @ RZ(pi) , .5, 'perlmutt', 1.2, 7, .2, nu=5); [perle(t, x + .1 * cos(q * 2.1), -.12 + .1 * sin(q * 2.1), .98 + .05 * (q == 4), .07, 9) for q in range(5)]
for k in range(4): fisch(t, T3(.7 + .13 * k, -.25 + .12 * k, 1.02) @ KY(.2 * k), .42, ('koralle3', 'koralle', 'koralle2', 'koralle3')[k])
seestern(t, T3(-.2, -.63, .45), .2, 'koralle3'); seestern(t, T3(.6, -.62, .4) @ KY(.7), .16, 'koralle2'); qualle(t, 0, -.85, 1.95, .17, 6); t.rohr([(0, -.85, 2.1), (0, -.75, 2.55)], .01, 'perle', 4); schnecke(t, T3(1.95, -.3, 0), .3, .8, 'perlmutt', 'rosa', 4, 8); t.fertig(.75, 1)

# ---------- Korallenbeet ----------
t = Teil('kuebel'); t.kugel(0, 0, .04, .62, .52, .2, 'riff', 12, 6); koralle(t, -.22, .12, .1, 1.05, 'koralle'); roehren(t, .28, .12, .1, .62); anemone(t, .08, -.28, .12, .55, 'koralle3'); faecher(t, T3(-.35, -.1, .12) @ RZ(.4), .5, 'koralle2', 7); t.fertig(.75, .6)
# ---------- Muschelbank mit Schwammpolster ----------
t = Teil('bank'); [t.rohr(bogen((sx * .85, -.25, 0), (sx * .7, -.2, .2), (sx * .7, .1, .3), (sx * .75, .25, 0), 7), .08, 'koralle', 7) for sx in (-1, 1)]; t.dreh([(1.02, .24), (1.05, .32), (.95, .38)], 'perlmutt', 22, Matrix.Scale(.42, 4, (0, 1, 0))); t.kugel(0, 0, .37, .95, .37, .1, 'schwamm', 18, 6)
for k in range(3): muschel(t, T3((k - 1) * .66, .3, .36) @ KX(-.16), .72 if k == 1 else .6, 'perlmutt', .75, 5, .12, 'rosa', 5)
[perle(t, sx * 1.02, -.12, .5, .09, 10) for sx in (-1, 1)]; t.fertig(.8, .7)

# ---------- Banner: Flosse am Dreizack ----------
t = Teil('banner'); t.kugel(0, 0, .05, .4, .4, .28, 'riff', 10, 6); t.dreh([(.07, .2), (.05, 1), (.045, 4.0), (.09, 4.05), (.09, 4.15), (.05, 4.2)], 'gold', 9)
t.rohr([(0, 0, 4.2), (0, 0, 5.0)], [.045, .03], 'gold', 7); [t.rohr(bogen((0, 0, 4.2), (sx * .42, 0, 4.2), (sx * .36, 0, 4.5), (sx * .34, 0, 4.85), 8), .035, 'gold', 6) for sx in (-1, 1)]; [t.dreh([(.001, -.05), (.07, .0), (.001, .24)], 'gold', 4, T3(x, 0, z)) for x, z in ((0, 4.98), (-.34, 4.83), (.34, 4.83))]
N = 14; ST = [(-1.15 + 2.3 * i / N) for i in range(N + 1)]   # Flosse mit Strahlen
for i in range(N):
    v = []
    for a in ST[i:i + 2]:
        for u in [j / 5 for j in range(6)]: l = 1.55 + .3 * cos(2.2 * a) - .12 * (abs(a) > 1); v.append((.05 + cos(a * .8) * l * u, -.05 + .1 * sin(3 * u + 2 * a), 2.95 + sin(a * .8) * l * u * 1.25))
    t.add(v, [(j, 6 + j, 7 + j, 1 + j) for j in range(5)], 'flosse' if i % 2 else 'flosse2', True)
for a in ST[::2]: l = 1.62 + .3 * cos(2.2 * a); t.rohr([(.05 + cos(a * .8) * l * u, -.065 + .1 * sin(3 * u + 2 * a), 2.95 + sin(a * .8) * l * u * 1.25) for u in [j / 5 for j in range(6)]], [.03, .028, .024, .02, .015, .01], 'gold', 5)
ammonit(t, T3(.75, -.13, 2.95), .34, 'perlmutt'); [tang(t, .2 * cos(k), .2 * sin(k), .1, .7 + .1 * k, a0=k) for k in range(4)]; t.fertig(.85, 1)
# ---------- Wegweiser: Fischschilder am Walknochen ----------
t = Teil('wegweiser'); t.kugel(0, 0, .02, .36, .34, .2, 'riff', 9, 5); t.rohr(bogen((0, 0, 0), (.08, 0, .8), (-.08, 0, 1.7), (.02, 0, 2.5), 9), [.1, .085, .075, .07, .07, .07, .075, .085, .1, .12], 'knochen', 8); [t.kugel(sx * .09, 0, 2.55, .11, .1, .1, 'knochen', 8, 6) for sx in (-1, 1)]
for z, sg, l in ((1.95, 1, 1.15), (1.45, -1, 1.0)): flaeche(t, [(-sg * .12, z - .02), (sg * .15, z - .16), (sg * l * .7, z - .18), (sg * (l + .1), z), (sg * l * .7, z + .18), (sg * .15, z + .16), (-sg * .12, z + .02), (-sg * .42, z + .18), (-sg * .34, z), (-sg * .42, z - .18)], .06, 'koralle3' if sg > 0 else 'flosse', T3(0, -.13, 0)); t.kugel(sg * l * .82, -.17, z + .04, .035, .02, .035, 'dunkel', 6, 4); [t.rohr([(sg * (.35 + .17 * k), -.165, z + .1), (sg * (.41 + .17 * k), -.165, z), (sg * (.35 + .17 * k), -.165, z - .1)], .012, 'perlmutt', 4) for k in range(3)]
koralle(t, .2, .12, .05, .7, 'koralle', 2); tang(t, -.2, .08, 0, 1.0, a0=2); t.fertig(.8, 1)

# ---------- Seeschnecke zum Zerschlagen, Quallenschirm zum Springen (Radius 1,4) ----------
t = Teil('zerbrich'); schnecke(t, T3(0, 0, .3), .46, .85, 'perlmutt', 'koralle', 3.5, 10, .66); t.kugel(0, 0, .05, .4, .4, .12, 'riff', 9, 5); t.fertig(.75, .6)
t = Teil('sprung'); t.dreh([(1.55, -.05), (1.45, .1), (1.2, .12)], 'riff', 24, None, False); t.dreh([(1.35, .06), (1.42, .16), (1.25, .26), (.9, .33), (.45, .37), (.001, .38)], 'qualle', 28); t.dreh([(.6, .37), (.5, .4), (.42, .385)], 'leucht', 20)
for k in range(12): a = k * pi / 6; t.rohr([(cos(a) * r, sin(a) * r, z) for r, z in ((.55, .385), (.9, .345), (1.25, .27), (1.4, .17))], [.02, .03, .035, .03], 'leucht', 5); t.kugel(cos(a + .26) * 1.47, sin(a + .26) * 1.47, .12, .1, .1, .1, 'perle', 8, 6)
t.fertig(.9, .4)

# ---------- Tischkorallenbaum mit versunkenem Anker (Sockel Radius 2,6, Höhe 12) ----------
t = Teil('deko'); t.kugel(0, 0, -.2, 2.8, 2.6, 1.3, 'riff', 16, 8); P = bogen((0, 0, .5), (.7, 0, 3.5), (-.8, .2, 6), (.1, 0, 10), 14); t.rohr(P, [.85 - .04 * i for i in range(15)], 'koralle', 11)
for i, (k, r, a) in enumerate(((5, 2.3, .4), (7, 2.7, 2.6), (9, 2.3, 4.6), (11, 2.0, 1.3), (14, 2.6, 0))):
    p = Vector(P[k]); q = p + Vector((cos(a), sin(a), .5)) * (1.7 if k < 14 else .01); k < 14 and t.rohr([tuple(p), tuple((p + q) / 2 + Vector((0, 0, -.15))), tuple(q)], [.4, .3, .26], 'koralle', 8); t.dreh([(.2, -.3), (r * .5, -.05), (r * .95, .15), (r, .27), (r * .9, .33), (r * .4, .28), (.001, .26)], ('koralle', 'koralle2', 'koralle3')[i % 3], 16, T3(*q) @ RZ(i) @ KX(.12)); [t.kugel(q.x + cos(b) * r * .9, q.y + sin(b) * r * .9, q.z + .32, .13, .13, .1, 'spitzen', 6, 4) for b in [j * pi / 5 for j in range(10)]]; [tang(t, q.x + cos(b) * r * .7, q.y + sin(b) * r * .7, q.z + .1, 1.0 + .4 * (j % 2), a0=j + i, haengt=True, w=.1) for j, b in enumerate((.5, 2.2, 4.1))]
M = T3(1.7, -1.9, 1.0) @ KY(.5) @ RZ(.3); t.rohr([tuple(M @ Vector(q)) for q in ((0, 0, -.6), (0, 0, 3.4))], .14, 'eisen', 8); t.rohr([tuple(M @ Vector((sin(a) * 1.3, 0, .7 - cos(a) * 1.3))) for a in [-1.35 + 2.7 * k / 12 for k in range(13)]], [.09 + .07 * sin(pi * k / 12) for k in range(13)], 'eisen', 7); t.rohr([tuple(M @ Vector((x, 0, 2.8))) for x in (-.8, .8)], .1, 'eisen', 7); t.rohr([tuple(M @ Vector((cos(a) * .3, 0, 3.68 + sin(a) * .3))) for a in [2 * pi * k / 12 for k in range(13)]], .06, 'eisen', 5)
anemone(t, -1.6, -1.6, .55, 1.3, 'koralle3'); roehren(t, -2.0, .6, .3, 1.7); koralle(t, 1.7, 1.2, .5, 2.0, 'koralle2'); faecher(t, T3(-.9, -2.0, .4), 1.3, 'koralle2', 9); t.fertig(.65, 2)

# ---------- Siegeltor der Gezeiten (x ±6,8, Höhe 10): Schneckentürme, darüber eine Welle mit Perle ----------
t = Teil('siegel')
for sg in (-1, 1):
    x = sg * 6.8; t.dreh([(2.4, -.5), (2.3, .6), (1.9, .9), (.001, 1.0)], 'riff', 14, T3(x, 0, 0), False); schnecke(t, T3(x, 0, 1.4), 1.75, 8.2, 'perlmutt', 'rosa', 6, 12); [koralle(t, x + cos(a) * 1.9, sin(a) * 1.7, .4, 2.6, ('koralle', 'koralle2', 'koralle3')[k % 3]) for k, a in enumerate((-2.2, -.9, .9, 2.3))]; roehren(t, x - sg * 1.9, -1.2, .1, 1.6); muschel(t, T3(x, -1.7, .7) @ KX(-.25), 1.3, 'perlmutt', 1.2, 9, .2, 'rosa'); perle(t, x, -1.85, 1.15, .3, 14)
    for j in range(5):   # Welle aus Strängen
        P = bogen((x, (j - 2) * .16, 8.8 + .14 * j), (sg * 5.4, (j - 2) * .2, 11.6 - .2 * j), (sg * 2.6, (j - 2) * .2, 11.4 - .32 * j), (sg * .95, 0, 9.9 - .1 * j), 16); t.rohr(P, [.24 * sin(pi * (.12 + .8 * i / 16)) for i in range(17)], 'welle' if j % 2 else 'leucht', 5)
perle(t, 0, 0, 9.7, .95, 22); [muschel(t, T3(0, sy * .3, 8.7) @ (Matrix() if sy < 0 else RZ(pi)) @ KX(.5), 1.2, 'perlmutt', 1.2, 9, .2, 'rosa') for sy in (-1, 1)]; t.fertig(.65, 2.5)

# ---------- Perlenleuchtturm (Sockel Radius 4,6, Höhe 17) ----------
t = Teil('wahrzeichen'); t.dreh([(4.8, -.4), (4.6, .15), (4.3, .2), (4.2, .5), (3.4, .6), (3.2, 1.0), (.001, 1.1)], 'riff', 20, None, False); schnecke(t, T3(0, 0, 2.2), 2.7, 12.0, 'perlmutt', 'rosa', 6.5, 14, .6)
for k in range(4): a = k * pi / 2 + pi / 4; muschel(t, RZ(a + pi / 2) @ T3(0, -3.0, .6) @ KX(-.3), 1.9, 'perlmutt', 1.2, 9, .22, 'rosa'); perle(t, cos(a) * 3.3, sin(a) * 3.3, 1.25, .42, 16); b = a + pi / 4; koralle(t, cos(b) * 3.6, sin(b) * 3.6, .4, 2.8, ('koralle', 'koralle2', 'koralle3', 'koralle')[k])
for k in range(3): a = k * 2 * pi / 3; t.rohr(bogen((cos(a) * .5, sin(a) * .5, 12.4), (cos(a) * 2.6, sin(a) * 2.6, 13.4), (cos(a) * 2.2, sin(a) * 2.2, 15.6), (cos(a) * .9, sin(a) * .9, 17.2), 12), [.28 - .018 * i for i in range(13)], 'koralle', 8)
perle(t, 0, 0, 15.2, 1.25, 24); t.dreh([(1.6, 15.1), (1.75, 15.2), (1.6, 15.3)], 'leucht', 28); [t.add([(-.32, 0, 0), (.32, 0, 0), (.32, 0, .5), (.18, 0, .78), (0, 0, .88), (-.18, 0, .78), (-.32, 0, .5)], [tuple(range(7))], 'fenster', False, RZ(a) @ T3(0, -r, z) @ KX(-.15)) for a, r, z in ((0, 2.95, 3.3), (2.1, 2.7, 4.2), (4.0, 2.65, 4.6), (.9, 2.2, 6.3), (3.1, 2.1, 6.9), (5.2, 1.95, 7.5), (0, 1.75, 8.6))]
t.fertig(.7, 2)
# ---------- Austernaltar (Kristall schwebt bei 3,5) ----------
t = Teil('altar'); t.dreh([(1.95, -.3), (1.9, .15), (1.7, .22), (.001, .25)], 'riff', 16, None, False)
for k in range(6): a = k * pi / 3; t.rohr(bogen((cos(a) * 1.5, sin(a) * 1.5, .1), (cos(a) * .5, sin(a) * .5, .8), (cos(a) * .4, sin(a) * .4, 1.3), (cos(a) * 1.05, sin(a) * 1.05, 2.1), 10), [.2 - .011 * i for i in range(11)], 'koralle', 8); muschel(t, RZ(a) @ T3(0, -.25, 1.75) @ KX(1.0), 1.15, 'perlmutt', .5, 3, .22, 'rosa', 6); perle(t, cos(a + .5) * 1.55, sin(a + .5) * 1.55, .36, .16, 12)
t.kugel(0, 0, 2.0, .75, .75, .25, 'zunge', 16, 7); t.dreh([(.55, 2.2), (.5, 2.28), (.42, 2.24)], 'leucht', 20); t.fertig(.75, 1)

# ---------- Schwebeinsel (Radius 1): Riffstück mit Muschelhaus, Quallen und Wasserfall ----------
t = Teil('insel'); n = 16; v = []; PR = [(.95, .1), (1.03, .02), (.98, -.14), (.8, -.24), (.74, -.42), (.52, -.5), (.44, -.72), (.2, -.85), (.04, -1.1)]
for j, (r, z) in enumerate(PR): v += [(r * (1 + .07 * sin(k * 2.7 + j) + .04 * cos(k * 5.1)) * cos(2 * pi * k / n), r * (1 + .07 * sin(k * 2.7 + j) + .04 * cos(k * 5.1)) * sin(2 * pi * k / n), z + .03 * sin(k * 3 + j) * (j > 1)) for k in range(n)]
for j in range(len(PR) - 1): t.add(v[j * n:(j + 2) * n], [(k, n + k, n + (k + 1) % n, (k + 1) % n) for k in range(n)], 'inselfels', True, None, 1.1 - .05 * j)
t.add(v[:n] + [(0, 0, .17)], [(k, (k + 1) % n, n) for k in range(n)], 'inselsand', True); schnecke(t, T3(.2, .25, .22), .3, .95, 'perlmutt', 'rosa', 4, 9); t.dreh([(.12, .1), (.12, .26), (.06, .33), (.001, .34)], 'fenster', 8, T3(.17, -.07, 0)); koralle(t, -.5, .3, .08, .8, 'koralle', 2, .05); koralle(t, .65, -.35, .08, .6, 'koralle2', 2, .04); koralle(t, -.2, .65, .08, .6, 'koralle3', 2, .04); faecher(t, T3(-.45, -.4, .08), .4, 'koralle2', 7)
for k in range(9): a = k * .72; tang(t, cos(a) * .8, sin(a) * .8, -.2, .5 + .25 * (k % 3), a0=k, haengt=True, w=.05)
for x, y in ((-.72, -.45), (.05, -.92)): t.rohr([(x, y, .1), (x * 1.12, y * 1.12, .0), (x * 1.17, y * 1.17, -1.0)], [.07, .08, .03], 'strahl', 6)
for x, y, z, r in ((-1.05, .2, .5, .13), (.95, .5, .65, .1), (.6, -.9, -.2, .11)): qualle(t, x, y, z, r, 6)
t.fertig(1, 1)

# ---------- Horizont: Muschelpalast mit Schneckentürmen, Kuppelblasen, Korallenwald (Breite 360 m) ----------
t = Teil('landmark'); muschel(t, T3(0, 34, 6), 122, 'ferne', 1.2, 13, .12, 'fern2', 8); t.kugel(0, 6, 34, 21, 12, 21, 'fernperle', 24, 12)
for x, y, R, h in ((-38, 4, 13, 92), (38, 4, 13, 92), (-64, 10, 11, 70), (64, 10, 11, 70), (-88, 16, 9, 52), (88, 16, 9, 52), (-20, -8, 7, 48), (20, -8, 7, 48)): schnecke(t, T3(x, y, 6), R, h, 'ferne', 'fern2', 5, 9); t.dreh([(R * 1.4, -14), (R * 1.15, 8), (R * .8, 12)], 'ferne', 12, T3(x, y, 0)); [t.kugel(x + R * .9 * sin(k * 2.1), y - R * 1.05, 6 + h * .08 * k, 1.1, .5, 1.7, 'licht', 7, 5) for k in range(5)]; t.kugel(x, y, h + 8, 2.6, 2.6, 2.6, 'fernperle', 10, 6)
for x, r in ((-126, 26), (126, 24), (-160, 17), (162, 18)):
    t.dreh([(r, -6), (r * .98, r * .25), (r * .8, r * .62), (r * .45, r * .9), (.001, r)], 'blasenfern', 20, T3(x, 14, 0)); [t.kasten(x - r * .6 + r * .3 * k, 14, -8, r * .2, r * .2, 8 + r * (.35 + .25 * ((k * 3) % 4) / 3) * (1 if 0 < k < 4 else .6), 'ferne', .2) for k in range(5)]; [t.kugel(x - r * .5 + r * .25 * k, 13 - r * .12, 4 + (k * 5) % 9, .8, .4, 1.2, 'licht', 6, 4) for k in range(5)]
rr.seed(8)
for k in range(12): x = (-1 if k % 2 else 1) * (104 + 6.5 * k); ast(t, (x, -4 + (k * 5) % 11, -8), (0, 0, 1), rr.uniform(12, 20), rr.uniform(1.6, 2.4), 'ferne' if k % 3 else 'fern2', 2)
t.fertig(1, 1)
schreiben(ziel('aqualis'))
